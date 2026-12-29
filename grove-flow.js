/* The Grove · the Schedule fills the Day Shooting Order (Arsh Dhillon, Dec 18).
   Every time the Schedule or the Sequencer draws, seqFlow(E) brings the shooting orders up to date:
   - a shot on the Shot List goes to the day its scene is scheduled on, next to the scene's other shots, in letter order.
     A scene with no shots yet holds its place as a scene row ({t:'BAN',scn}).
   - every Schedule banner comes over (crew call, meal, company move, hold, reset, note, wrap) and follows later changes there.
   - reordering scenes on a day in the Schedule reorders their shots, as blocks, while the day's shots are in the Schedule's
     order. Once they aren't (Arsh Dhillon, Dec 29: the Schedule stays as built until she updates it), the order is left as it is.
   - a scene moved to another day takes its shots along while they are only where the Schedule put them (row.au). Once a
     shot has been moved by hand in the order, the Accept / Deny card in grove-seqsync.js decides instead.
   What is done by hand stays: a moved shot (no row.au), a shot taken off its day (shot.off), a banner or scene row taken
   out (day.nob / day.nos), a label or time typed on a banner. A day the Day Tracker has started is never changed.
   Banner rows keep what the Schedule last said: bt type, bl label, bm length (or 'u'+until), bp the scene before it.
   day.so = the Schedule's scene order when last seen. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const can=()=>{const h=H();return !!h&&h.canEdit(['seq'])};
  const key=r=>String(r.sc)+(r.pt?'#'+r.pt:'');
  let force=null;   // a tracked day being read as if it weren't (seqFlowDay)
  const started=d=>{if(d===force)return false;const h=H(),r=h&&h.get('live~'+d);return !!(r&&r.d&&Object.keys(r.d.st||{}).length)};
  const isB=r=>r.t==='STRIP'||r.t==='DAY'||r.t==='END'?false:true;
  const lab=b=>b.t==='PREP'?'CREW CALL & SET UP':b.t==='WRAP'?'WRAP':b.t==='MEAL'?'MEAL':(b.label||({MOVE:'COMPANY MOVE'}[b.t]||b.t));
  const len=b=>b.t==='HOLD'&&b.until!=null?'u'+b.until:Math.round(b.end-b.start)||0;
  const setLen=(r,m)=>{if(typeof m==='string'){r.until=+m.slice(1);r.min=0}else{r.min=m;delete r.until}};
  const kind=r=>/^\s*WRAP/i.test(r.label)?'WRAP':/CREW CALL/i.test(r.label)?'PREP':/MEAL|LUNCH/i.test(r.label)?'MEAL':r.move||/MOVE/i.test(r.label)?'MOVE':'';
  const scOf=r=>r.scn?String(r.scn):r.t==='SHOT'&&SEQ.shots[r.id]?String(SEQ.shots[r.id].sc):null;
  // each row's scene, with the part number when the Schedule shows the scene in parts
  function keys(R,L){const parts={};for(const b of L)if(b.t==='STRIP'&&b.pt)for(const id of b.ids||[])parts[id]=key(b);const row={};for(const b of L)if(b.t==='STRIP'&&b.pt)row[String(b.sc)]=key(b);return R.map(r=>r.t==='SHOT'&&parts[r.id]||r.scn&&row[String(r.scn)]||scOf(r))}
  // Schedule banners and the rows that stand for them
  function link(L,R){const B=L.filter(isB),free=R.filter(r=>r.t==='BAN'&&!r.scn),m=new Map();const take=(b,f)=>{const i=free.findIndex(f);if(i>=0){m.set(b,free[i]);free.splice(i,1)}};
    for(const b of B)take(b,r=>r.bt===b.t&&r.bl===lab(b));for(const b of B)if(!m.has(b))take(b,r=>r.bt===b.t);
    for(const b of B)if(!m.has(b))take(b,r=>!r.bt&&kind(r)===b.t);return {B,m,gone:free.filter(r=>r.bt)}}
  const prev=(L,b)=>{for(let i=L.indexOf(b)-1;i>=0;i--)if(L[i].t==='STRIP')return key(L[i]);return ''};
  // the place in R for the Schedule row x: right after the nearest thing before it that is already there, never past the wrap
  function spot(L,R,m,x){const K=keys(R,L);let at=0;for(let i=L.indexOf(x)-1;i>=0;i--){const b=L[i];let k=-1;if(b.t==='STRIP')k=K.lastIndexOf(key(b));else if(m.has(b))k=R.indexOf(m.get(b));if(k>=0){at=k+1;break}}
    if(x.t!=='WRAP'){const w=R.findIndex(r=>r.t==='BAN'&&!r.scn&&kind(r)==='WRAP');if(w>=0&&at>w)at=w}return at}
  const order=L=>L.filter(r=>r.t==='STRIP').map(key);

  // is day R still in the scene order the Schedule last had (so)? A scene in pieces, or in another place, is not
  function inStep(L,R,so){const K=keys(R,L).filter(k=>k!=null&&so.includes(k)),o=[];for(const k of K)if(o[o.length-1]!==k)o.push(k);return o.join('|')===so.filter(k=>o.includes(k)).join('|')}
  function reorder(L,R,so){const now=order(L);const both=now.filter(k=>so.includes(k));if(both.join('|')===so.filter(k=>now.includes(k)).join('|'))return R;
    const K=keys(R,L);const want=now.filter(k=>K.includes(k));const G={},head=[];let cur=null;
    // a scene's rows with whatever follows them until the next scene; a scene in two pieces comes back together
    R.forEach((r,i)=>{if(K[i]!=null)cur=K[i];(cur==null?head:(G[cur]=G[cur]||[])).push(r)});
    const tail=[];for(const k in G)G[k]=G[k].filter(r=>{if(r.t==='BAN'&&!r.scn&&kind(r)==='WRAP'){tail.push(r);return false}return true});
    const rest=Object.keys(G).filter(k=>!want.includes(k));return [...head,...want.flatMap(k=>G[k]),...rest.flatMap(k=>G[k]),...tail]}

  window.seqFlow=function(E){if(!PROD||!SEQ||SCN||!E||(force==null&&!can()))return false;const was=JSON.stringify([SEQ.days,SEQ.base]);
    const ds=Object.keys(BOARD).map(Number).filter(d=>DAYS[d]&&E.L[d]).sort((a,b)=>a-b);const open=ds.filter(d=>!started(d));
    const on={},many=new Set();for(const b of ds)for(const r of BOARD[b])if(r.t==='STRIP'){if(r.pt)many.add(String(r.sc));else on[String(r.sc)]=b}
    // 1 · scenes the Schedule moved, whose shots were only where the Schedule had put them
    const at={};for(const d in SEQ.days)for(const r of SEQ.days[d].rows||[])if(r.t==='SHOT'&&SEQ.shots[r.id]){const sc=String(SEQ.shots[r.id].sc);(at[sc]=at[sc]||[]).push({d:+d,r})}
    const carry={};for(const sc in at){if(many.has(sc)||!S[sc])continue;const A=at[sc],to=on[sc];if(!A.every(x=>x.r.au&&!started(x.d))||A.every(x=>x.d===to)||(to!=null&&started(to)))continue;
      for(const x of A){const sd=SEQ.days[x.d];sd.rows=sd.rows.filter(r=>r!==x.r)}carry[sc]=A.map(x=>x.r);if(SEQ.base)SEQ.base[sc]=to!=null?String(to):'bone'}
    // a part split on the Schedule: its shots follow it, when the Schedule had placed them
    for(const d of ds)for(const b of BOARD[d]){if(b.t!=='STRIP'||!b.pt||!b.jn||started(d))continue;const I=new Set(b.ids||[]),A=(at[String(b.sc)]||[]).filter(x=>I.has(x.r.id));if(!A.length||A.every(x=>x.d===d)||!A.every(x=>x.r.au&&!started(x.d)))continue;
      for(const x of A){const sd=SEQ.days[x.d];sd.rows=sd.rows.filter(r=>r!==x.r)}carry[String(b.sc)]=(carry[String(b.sc)]||[]).concat(A.map(x=>x.r))}
    const placed=new Set();for(const d in SEQ.days)for(const r of SEQ.days[d].rows||[])if(r.t==='SHOT')placed.add(r.id);
    const has={};const wait={};for(const x of seqShots()){const sc=String(x.sc);has[sc]=1;if(!placed.has(x.id)&&!x.off&&!(SEQ.owed&&SEQ.owed[x.id])&&S[sc]&&!S[sc].cut)(wait[sc]=wait[sc]||[]).push(x)}
    const row=x=>{const c=(carry[String(x.sc)]||[]).find(r=>r.id===x.id);return c||{t:'SHOT',id:x.id,ov:{},tot:null,au:1}};
    for(const d of open){const L=E.L[d].rows;if(!L.some(r=>r.t==='STRIP')&&!SEQ.days[d])continue;const sd=seqDayOf(d);
      // 2 · the Schedule's scene order
      if(sd.so&&inStep(L,sd.rows,sd.so))sd.rows=reorder(L,sd.rows,sd.so);const R=sd.rows;
      // a scene moved here by hand before it had shots (GroveSeqSync.moveScene): its first shots come here, not where the Schedule has it
      for(let i=0;i<R.length;i++){const sc=R[i].scn!=null&&R[i].mv!=null?String(R[i].scn):null;if(sc&&wait[sc]){const rows=wait[sc].map(row);rows.forEach(r=>{delete r.au});R.splice(i,1,...rows);delete wait[sc]}}
      // 3 · banners
      const {B,m,gone}=link(L,R);for(const r of gone)R.splice(R.indexOf(r),1);const nob=(sd.nob||[]).slice(),keep=[];
      for(const b of B){const l=lab(b),n=len(b),p=prev(L,b);let r=m.get(b);
        if(!r){const k=nob.findIndex(x=>x.t===b.t);if(k>=0){keep.push(...nob.splice(k,1));continue}
          r={t:'BAN',label:l,min:0,bt:b.t,bl:l,bm:n,bp:p};setLen(r,n);if(b.t==='MOVE')r.move=true;R.splice(spot(L,R,m,b),0,r);m.set(b,r);continue}
        if(!r.bt){r.bt=b.t;r.bl=l;r.bm=n;r.bp=p;continue}
        if(r.bl!==l){r.label=l;r.bl=l;if(/MOVE/i.test(l)||b.t==='MOVE')r.move=true;else delete r.move}
        if(r.bm!==n){setLen(r,n);r.bm=n}
        if(r.bp!==p){r.bp=p;if(b.t!=='PREP'&&b.t!=='WRAP'){R.splice(R.indexOf(r),1);m.delete(b);R.splice(spot(L,R,m,b),0,r);m.set(b,r)}}}
      if(keep.length)sd.nob=keep;else delete sd.nob;
      // 4 · scenes: their shots, or a row holding the scene's place
      const nos=(sd.nos||[]).filter(sc=>on[sc]===d&&!has[sc]);if(nos.length)sd.nos=nos;else delete sd.nos;
      for(const b of L){if(b.t==='STRIP'&&b.pt&&b.jn&&S[b.sc]&&!S[b.sc].cut){const sc=String(b.sc),I=new Set(b.ids||[]),W=(wait[sc]||[]).filter(x=>I.has(x.id));if(W.length){R.splice(spot(L,R,m,b),0,...W.map(row));wait[sc]=wait[sc].filter(x=>!I.has(x.id));if(!wait[sc].length)delete wait[sc]}
          const q=R.find(r=>r.scn&&String(r.scn)===sc),n=Math.round(b.end-b.start)||0;if(q){q.label='Sc '+ptLab(sc,b.pt);if(q.bm!==n){q.min=n;q.bm=n}}
          else if(!W.length&&!has[sc])R.splice(spot(L,R,m,b),0,{t:'BAN',scn:sc,label:'Sc '+ptLab(sc,b.pt),min:Math.round(b.end-b.start)||0,bm:Math.round(b.end-b.start)||0});continue}
        if(b.t!=='STRIP'||b.pt)continue;const sc=String(b.sc);if(!S[sc]||S[sc].cut)continue;const W=wait[sc]||[],n=Math.round(b.end-b.start)||0;const h=R.findIndex(r=>r.scn&&String(r.scn)===sc);
        if(W.length&&!R.some(r=>r.t==='SHOT'&&scOf(r)===sc)&&!elsewhere(sc,d)){const rows=W.map(row);if(h>=0)R.splice(h,1,...rows);else R.splice(spot(L,R,m,b),0,...rows);delete wait[sc];
          if(SEQ.base)SEQ.base[sc]=String(d);if(SEQ.inc)delete SEQ.inc[sc];if(SEQ.wait)delete SEQ.wait[sc];continue}
        if(!has[sc]&&h<0&&!nos.includes(sc))R.splice(spot(L,R,m,b),0,{t:'BAN',scn:sc,label:'Sc '+sc,min:n,bm:n});
        else if(h>=0){if(/^Sc .* pt \d+$/.test(R[h].label||''))R[h].label='Sc '+sc;if(R[h].bm==null)R[h].bm=n;else if(R[h].bm!==n){R[h].min=n;R[h].bm=n}}}
      sd.so=order(L)}
    // 5 · a new shot of a scene already in an order goes beside its neighbors
    for(const sc in wait){const all=seqShots().filter(x=>String(x.sc)===sc);for(const x of wait[sc]){const i=all.indexOf(x);let t=null,after=1;
        const find=id=>{for(const d of open){const j=SEQ.days[d]?SEQ.days[d].rows.findIndex(r=>r.id===id):-1;if(j>=0)return {d,j}}return null};
        for(let k=i-1;k>=0&&!t;k--)t=find(all[k].id);if(!t){after=0;for(let k=i+1;k<all.length&&!t;k++)t=find(all[k].id)}
        if(t){const n=SEQ.days[t.d].rows[t.j];const r=row(x);if(!n.au)delete r.au;SEQ.days[t.d].rows.splice(t.j+after,0,r)}}}
    for(const d of open)if(SEQ.days[d]&&SEQ.days[d].rows.some(r=>r.scn&&seqScStale(d,r)))SEQ.days[d].rows=SEQ.days[d].rows.filter(r=>!(r.scn&&seqScStale(d,r)));
    return JSON.stringify([SEQ.days,SEQ.base])!==was};
  const elsewhere=(sc,d)=>{for(const k in SEQ.days)if(+k!==d&&SEQ.days[k].rows.some(r=>r.t==='SHOT'&&scOf(r)===sc))return true;return false};
  // GS39: what day d's order would be with the Schedule's later changes in it, though the Day Tracker has started that day. Nothing is kept
  window.seqFlowDay=function(d,fn){if(!SEQ||SCN)return fn();const K=['days','base','inc','wait'],was={};for(const k of K){was[k]=SEQ[k];if(SEQ[k])SEQ[k]=JSON.parse(JSON.stringify(SEQ[k]))}
    force=+d;try{seqFlow(schedE());return fn()}finally{force=null;for(const k of K)if(was[k]===undefined)delete SEQ[k];else SEQ[k]=was[k]}};
  /* The shooting orders as the Schedule has them: what Call Sheets and Travel read while the Sequencer's changes wait (Arsh Dhillon,
     Dec 29). Every shot with its scene, on the scene's day and in its place; the Schedule's banners where the Schedule has them. ds = the
     days that differ; a day in skip (being shot, or shot) is left alone. Nothing here is kept */
  window.seqHeld=function(B,ds,skip){const D=JSON.parse(JSON.stringify(SEQ.days)),part={},whole={},first={};
    for(const d in B)for(const b of B[d])if(b.t==='STRIP'){const sc=String(b.sc),t=[+d,key(b)];if(b.pt){for(const id of b.ids||[])part[id]=t;if(!first[sc])first[sc]=t}else whole[sc]=t}
    const to=r=>{const sc=r.t==='SHOT'&&SEQ.shots[r.id]?String(SEQ.shots[r.id].sc):null;return sc?part[r.id]||whole[sc]||first[sc]||null:null};const come={},tk=new Map();
    for(const k in D){if(skip(+k))continue;D[k].rows=(D[k].rows||[]).filter(r=>{if(r.scn!=null&&r.mv!=null){const o=D[r.mv];if(o&&o.nos)o.nos=o.nos.filter(x=>String(x)!==String(r.scn));return false}
        const t=to(r);if(!t)return true;tk.set(r,t[1]);if(t[0]===+k||skip(t[0]))return true;(come[t[0]]=come[t[0]]||[]).push(r);return false})}
    for(const d of new Set([...ds,...Object.keys(come).map(Number)])){if(skip(+d)||!B[d])continue;if(!D[d]){if(!come[d])continue;D[d]=JSON.parse(JSON.stringify(seqSeed(+d)))}
      const L=B[d],R=D[d].rows,{m}=link(L,R),mine=new Map([...m].filter(([b])=>b.t!=='PREP'&&b.t!=='WRAP').map(([b,r])=>[r,b])),G={},head=[],tail=[];let cur=null;
      for(const r of R){if(mine.has(r))continue;if(r.t==='BAN'&&!r.scn&&kind(r)==='WRAP'){tail.push(r);continue}const k=r.scn!=null?String(r.scn):tk.get(r);if(k!=null)cur=k;(cur==null?head:(G[cur]=G[cur]||[])).push(r)}
      for(const r of come[d]||[])(G[tk.get(r)]=G[tk.get(r)]||[]).push(r);
      const out=[...head],done=new Set();for(const b of L){if(b.t==='STRIP'){const k=key(b);if(G[k]&&!done.has(k)){done.add(k);out.push(...G[k])}}else if(mine.has(m.get(b)))out.push(m.get(b))}
      for(const k in G)if(!done.has(k))out.push(...G[k]);D[d].rows=[...out,...tail]}
    return D};
  // the Sequencer just changed the Schedule: what it says now is already in the orders
  window.seqFlowSeen=function(){for(const d in SEQ.days){const L=BOARD[d],sd=SEQ.days[d];if(!L||!sd.so)continue;sd.so=order(L);const {m}=link(L.map(b=>b),sd.rows);for(const [b,r] of m)if(r.bt)r.bp=prev(L,b)}};

  // ---- by hand
  // where shots moved to a day land: in place of their scene's row, beside its other shots there, else before the wrap
  function landing(R,id){const sc=String(SEQ.shots[id].sc);const h=R.findIndex(q=>q.scn===sc);if(h>=0)return h;
    const all=seqShots().map(q=>q.id),me=all.indexOf(id);let at=-1,first=-1;R.forEach((q,i)=>{if(q.t==='SHOT'&&scOf(q)===sc){if(first<0)first=i;if(all.indexOf(q.id)<me)at=i+1}});
    if(at<0)at=first;return at<0?null:at}
  const wrapAt=R=>{const i=R.findIndex(q=>q.t==='BAN'&&!q.scn&&kind(q)==='WRAP');return i<0?R.length:i};
  /* shots with nothing of their scene on day d yet (SP37): before the meal while the time worked before it stays within the meal limit and
     nothing is planned after it, otherwise before the wrap. A block that is too long for the morning is shared out around the meal */
  function byMeal(d,rows){const R=seqDayOf(+d).rows;const mi=R.findIndex(q=>q.t==='BAN'&&!q.scn&&kind(q)==='MEAL');
    if(mi<0||R.slice(mi+1).some(q=>q.t==='SHOT'||q.scn)){R.splice(wrapAt(R),0,...rows);return}
    const lim=(P.meal||6)*60;let k=0;for(const r of rows){R.splice(mi+k,0,r);let t=null;try{const C=seqCalc(+d);t=C.rows[mi+k+1].start-C.call}catch(e){}if(t!=null&&t>lim&&(k||mi>1)){R.splice(mi+k,1);break}k++}
    if(k<rows.length)R.splice(wrapAt(R),0,...rows.slice(k))}
  window.seqByMeal=byMeal;
  // shots to a day as one block in the order given (at = the row they go before), or off their day when there is no d. Draws nothing.
  window.seqPlace=function(ids,d,at){ids=ids.filter(id=>SEQ.shots[id]);const was={};let before=d&&at!==undefined?at:null;
    for(const k in SEQ.days){const sd=SEQ.days[k];if(!(sd.rows||[]).some(r=>r.t==='SHOT'&&ids.includes(r.id)))continue;sd.rows=sd.rows.filter(r=>{if(r.t==='SHOT'&&ids.includes(r.id)){was[r.id]=was[r.id]||r;return false}return true})}
    if(!d){for(const id of ids)SEQ.shots[id].off=1;return}if(!ids.length)return;const sd=seqDayOf(+d),R=sd.rows;
    const nw=ids.map(id=>{const r=was[id]||{t:'SHOT',id,ov:{},tot:null};delete r.au;delete SEQ.shots[id].off;return r});let i=at===undefined?landing(R,ids[0]):before?R.indexOf(before):R.length;
    if(i==null)byMeal(d,nw);else{if(i<0)i=R.length;R.splice(i,0,...nw)}
    const scs=new Set(ids.map(id=>String(SEQ.shots[id].sc)));sd.rows=sd.rows.filter(r=>!(r.scn&&scs.has(String(r.scn))))};
  window.seqMove=function(id,d){if(!SEQ.shots[id])return;seqPlace([id],d);render()};
  window.seqKind=kind;
  window.seqRm=function(d,i){if(i>=1e5){const x=window.GroveRev&&GroveRev.rowAt(d,i);if(x)GroveRev.cut(d,GroveRev.cur1(d),x.k);return}const sd=seqDayOf(d),r=sd.rows[i];if(!r)return;sd.rows.splice(i,1);
    if(r.t==='SHOT'){if(SEQ.shots[r.id])SEQ.shots[r.id].off=1}else if(r.scn)(sd.nos=sd.nos||[]).push(String(r.scn));else if(r.bt)(sd.nob=sd.nob||[]).push({t:r.bt});render()};
  window.seqDaySel=function(x,cls){const ds=seqSched(x.id);if(ds.length>1)return ds.map(d=>'Day '+d).join(', ');
    return `<select class="sqday-s ${cls||''}" aria-label="Day for shot ${esc(x.sc)}${esc(x.sh)}" onclick="event.stopPropagation()" onchange="seqMove('${x.id}',this.value)"><option value="">No day</option>${Object.keys(DAYS).map(Number).sort((a,b)=>a-b).map(d=>`<option value="${d}" ${ds[0]===d?'selected':''}>Day ${d}</option>`).join('')}</select>`};
  window.seqDayTabs=d=>`<div class="sqdays" role="group" aria-label="Day">${Object.keys(DAYS).map(Number).sort((a,b)=>a-b).map(k=>`<button type="button" class="sqday${k===d?' on':''}" aria-pressed="${k===d}" data-day="${k}" onclick="seqDay=${k};render()">Day ${k}${(n=>n?` <b class="sqdn" title="Moves Waiting or Sent">${n}</b>`:'')(window.GroveSeqSync&&GroveSeqSync.count?GroveSeqSync.count(k):0)}</button>`).join('')}</div>`;

  // ---- Featured Extras and Background on a shot: x.dp = role names, with 'BG' for background
  const dpRoles=sc=>String(((S[sc]||{}).d||{})['Featured Extras']||'').split(/\s*[,;\n]\s*/).map(x=>x.trim()).filter(Boolean);
  const bgN=sc=>{const s=S[sc]||{};return +s.bg||+((String((s.d||{}).Background||'').match(/\d+/)||[])[0]||0)};
  const hasBG=sc=>!!(bgN(sc)||String(((S[sc]||{}).d||{}).Background||'').trim());
  window.dpTxt=x=>{const R=dpRoles(x.sc),n=bgN(x.sc);return (x.dp||[]).filter(p=>p==='BG'?hasBG(x.sc):R.includes(p)).map(p=>p==='BG'?'BG'+(n?' '+n:''):p).join(', ')};
  window.dpTog=(id,p,on)=>{const x=SEQ.shots[id];x.dp=(x.dp||[]).filter(q=>q!==p);if(on)x.dp.push(p);render()};
  window.dpSec=x=>{const R=dpRoles(x.sc),b=hasBG(x.sc);if(!R.length&&!b)return '';const n=bgN(x.sc);const c=(p,l)=>`<label class="chk"><input type="checkbox" ${(x.dp||[]).includes(p)?'checked':''} onchange="dpTog('${x.id}',${esc(JSON.stringify(p))},this.checked)"> ${esc(l)}</label>`;
    return `<div class="sec"><h3>Featured Extras &amp; Background</h3>${R.map(p=>c(p,p)).join('')}${b?c('BG','Background'+(n?' · '+n:'')):''}</div>`};
  // what a scene offers: its Featured Extra roles, then Background
  window.dpOpts=sc=>dpRoles(sc).map(p=>({v:p,l:p})).concat(hasBG(sc)?[{v:'BG',l:'BG'+(bgN(sc)?' '+bgN(sc):'')}]:[]);
  window.dpRen=(a,b)=>{for(const x of Object.values(SEQ.shots||{}))if(x.dp&&x.dp.includes(a))x.dp=x.dp.map(p=>p===a?b:p)};

  const st=document.createElement('style');st.textContent=`
.sqdays{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 2px;padding:8px 0;position:sticky;top:-18px;z-index:6;background:#f4f1ea}.sqday{font:700 12.5px Lato,sans-serif;border:1.5px solid #111;background:#fff;color:#111;padding:5px 12px;cursor:pointer}.sqday.on{background:#111;color:#fff}.sqdn{display:inline-block;margin-left:4px;min-width:14px;padding:0 4px;background:#bd5103;color:#fff;font:900 11px/16px Lato,sans-serif;text-align:center;border-radius:8px}.sqday.over{background:#f6e3d4;border-color:#bd5103;color:#111}
.sqday-s{font:inherit;color:#111;background:#fff;border:1px solid transparent;padding:1px 0;max-width:100%}.sqday-s:hover,.sqday-s:focus{border-color:#111}.sqday-s.box{border:1px solid #111;padding:5px 6px;width:100%}
@media(max-width:700px){.sqdays{position:static}.sqday{padding:8px 13px}}`;document.head.appendChild(st);
})();
