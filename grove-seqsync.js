/* The Grove · the Sequencer and the Schedule, kept in step.
   Once a scene is sequenced, the Sequencer leads:
   - Schedule → Sequencer: a scene the Schedule moves to another day (or unschedules) waits in the Sequencer with
     Accept · Deny · Ignore · Review Schedule. Accept moves its shots as one block, in their order, to where the Schedule
     put the scene. Deny keeps the shots and puts the scene back on the Schedule. Ignore parks it
     under Waiting (a later change to the same scene updates it). While it waits, the Schedule marks the scene
     "Not in the Sequencer yet".
   - Sequencer → Schedule: moving a scene's shots to another day moves the scene; reordering scenes on a day reorders
     the strips. Each shows under "Sent to the Schedule" with Undo.
   SEQ.base[sc] = the Schedule day both tools last agreed on ('bone' = unscheduled). */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const css=`
.gsq-in{display:flex;flex-direction:column;gap:12px;margin:0 0 18px}.gsq-in .gc{margin:0;max-width:780px}
.gsq-c{display:flex;align-items:center;gap:16px;flex-wrap:wrap;background:#fff;border:1.5px solid #111;border-left:6px solid #bd5103;padding:12px 16px}
.gsq-c .t{flex:1;min-width:260px}.gsq-c .k{color:#bd5103;font:900 11px Lato,sans-serif;letter-spacing:.8px}
.gsq-c .m{font-size:15px;margin-top:2px}.gsq-c .w{font-size:12px;font-weight:700;margin-top:2px}
.gsq-b{display:flex;gap:8px;flex-wrap:wrap}
.gsq-b button{font:900 12.5px Lato,sans-serif;padding:6px 13px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer}
.gsq-b button.a{background:#bd5103;border-color:#bd5103;color:#fff}
.gsq-wrap{display:flex;gap:22px;align-items:flex-start}.gsq-wrap>.gsq-main{flex:1;min-width:0;overflow-x:auto}
.gsq-side{flex:0 0 280px;display:flex;flex-direction:column;gap:16px}
.gsq-box{background:#fff;border:1px solid #d9d2c4;padding:14px 16px}
.gsq-box .h{font:900 11px Lato,sans-serif;letter-spacing:.8px;border-bottom:1px solid #d9d2c4;padding-bottom:6px}
.gsq-box .i{padding:10px 0;border-bottom:1px solid #eee5d6}.gsq-box .i:last-child{border-bottom:0}
.gsq-box .i b{font-size:13.5px}.gsq-box .i .s{font-size:12px;margin:2px 0 6px}
.gsq-box .u{display:flex;gap:10px;align-items:baseline}.gsq-box .u>div{flex:1}
.gsq-box .u button{background:none;border:0;padding:0;color:#bd5103;font:900 12.5px Lato,sans-serif;cursor:pointer}
.gsq-not{display:inline-block;margin-left:6px;font:900 10px Lato,sans-serif;border:1.5px solid #bd5103;color:#bd5103;background:#fff;padding:0 4px;vertical-align:2px;white-space:nowrap}
#gsqBack{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:70;background:#111;color:#fff;display:flex;gap:14px;align-items:center;padding:10px 16px;font:700 13px Lato,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)}
#gsqBack button{background:#bd5103;color:#fff;border:0;font:900 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer}
.gsq-upd{margin:0 0 14px;background:#fff;border:1px solid #d9d2c4;padding:8px 12px;font-size:12.5px}
.gsq-upd summary{font-weight:900;cursor:pointer}.gsq-upd .u{display:flex;gap:12px;padding:6px 0;border-top:1px solid #eee5d6}.gsq-upd .u span{flex:1}
.gsq-upd .u.w{align-items:center}.gsq-upd .u .gsq-b{display:flex;gap:6px}.gsq-upd .u .gsq-b button{border:1.5px solid #111;padding:3px 9px;color:#111;background:#fff}.gsq-upd .u .gsq-b button.a{background:#bd5103;border-color:#bd5103;color:#fff}
.gsq-upd .u button{background:none;border:0;padding:0;color:#bd5103;font:900 12.5px Lato,sans-serif;cursor:pointer}
@media print{.gsq-in,.gsq-side,.gsq-not,#gsqBack,.gsq-upd{display:none!important}}`;
  function ensure(){if($('gsqCss'))return;const s=document.createElement('style');s.id='gsqCss';s.textContent=css;document.head.appendChild(s)}
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const tool=()=>window.GroveBoard&&GroveBoard.tool();
  const st=()=>{SEQ.base=SEQ.base||{};SEQ.wait=SEQ.wait||{};SEQ.inc=SEQ.inc||{};SEQ.sent=SEQ.sent||[];delete SEQ.moved;return SEQ};
  const clone=o=>JSON.parse(JSON.stringify(o));
  const bday=sc=>{const d=dayOf(BOARD,sc);return d==null?'bone':String(d)};
  const dayName=d=>d==='bone'?'unscheduled':'Day '+d;
  // where each sequenced scene's shots are, day by day
  function placement(){const P={};for(const d in SEQ.days)for(const r of SEQ.days[d].rows||[]){if(r.t==='BAN')continue;const sh=SEQ.shots[r.id];if(!sh)continue;
      const k=String(sh.sc);(P[k]=P[k]||new Set()).add(String(d))}return P}
  const sig=s=>[...s].sort().join(',');
  function canSeq(){const h=H();return !!h&&h.canEdit(['seq'])}
  function canSched(){const h=H();return !!h&&h.canEdit(['sched'])}
  function who(sc){const h=H();const r=h&&h.get('board');const m=sc!=null&&r&&r.d&&r.d.MV&&r.d.MV[String(String(sc).split('#')[0])];if(m)return {by:h.nameOf(m.by),at:m.at};return {by:r&&r.by?h.nameOf(r.by):'',at:r&&r.up||Date.now()}}

  // what the Schedule changed that the Sequencer hasn't taken yet
  function incoming(write){st();const P=placement();const out=[];
    // the first time: take what the Sequencer has as agreed, so any difference shows as a change from the Schedule
    if(write&&!SEQ.lastP){SEQ.lastP={};SEQ.lastO={};for(const sc in P){SEQ.lastP[sc]=sig(P[sc]);if(P[sc].size===1&&SEQ.base[sc]==null)SEQ.base[sc]=[...P[sc]][0]}for(const d in SEQ.days)SEQ.lastO[d]=seqOrder(d).join('|')}
    for(const sc in P){if(!S[sc])continue;const cur=bday(sc);if(isSplit(sc)){if(write){SEQ.base[sc]=cur;delete SEQ.inc[sc];delete SEQ.wait[sc]}continue}
      if(SEQ.base[sc]==null){if(write)SEQ.base[sc]=cur;continue}
      // the Schedule took the Sequencer's own move (SP28): both have it on the same day
      if(cur!==SEQ.base[sc]&&P[sc].size===1&&P[sc].has(cur)){if(write){SEQ.base[sc]=cur;delete SEQ.inc[sc];delete SEQ.wait[sc];if(SEQ.lastP)SEQ.lastP[sc]=sig(P[sc])}continue}
      if(cur!==SEQ.base[sc]){if(write&&!SEQ.inc[sc])SEQ.inc[sc]=who(sc);out.push({sc,from:SEQ.base[sc],to:cur,n:[...P[sc]].reduce((a,d)=>a+SEQ.days[d].rows.filter(r=>r.t!=='BAN'&&SEQ.shots[r.id]&&String(SEQ.shots[r.id].sc)===sc).length,0),wait:!!SEQ.wait[sc],w:SEQ.inc[sc]||{}})}
      else if(write){delete SEQ.inc[sc];delete SEQ.wait[sc];
        // where the strip sits, so Deny can put it back in the same place
        if(cur!=='bone'){const rows=BOARD[cur]||[];const k=rows.findIndex(r=>r.t==='STRIP'&&String(r.sc)===sc);let prev='';for(let i=k-1;i>=0;i--)if(rows[i].t==='STRIP'){prev=String(rows[i].sc);break}SEQ.pos=SEQ.pos||{};SEQ.pos[sc]=prev}}}
    if(write)for(const sc in SEQ.base)if(!P[sc]){delete SEQ.base[sc];delete SEQ.inc[sc];delete SEQ.wait[sc]}
    // a part of a split scene dragged to another day on the Schedule waits here like any other day move
    const R=runs();const live=new Set();
    for(const d in BOARD)for(const r of BOARD[d]){if(r.t!=='STRIP'||!r.pt)continue;const sc=String(r.sc);let u=(R[sc]||[]).find(u=>u.pt===r.pt);
      // a part split on the Schedule whose shots are still in another day's order (Split Scene, grove-lightfix.js)
      if(r.jn){const I=new Set(r.ids||[]);const at=[...new Set(Object.keys(SEQ.days).filter(x=>(SEQ.days[x].rows||[]).some(q=>q.t==='SHOT'&&I.has(q.id))))];u=at.length===1&&BOARD[at[0]]&&DAYS[at[0]]?{d:at[0],ids:(r.ids||[]).filter(id=>SEQ.days[at[0]].rows.some(q=>q.id===id))}:null}
      if(!u||u.d===String(d))continue;
      const key=ukey(sc,r.pt);live.add(key);if(write&&!SEQ.inc[key])SEQ.inc[key]=who(key);
      out.push({sc:key,lab:`Sc ${ptLab(sc,r.pt)}`,scene:sc,part:{sc,pt:r.pt,ids:u.ids.slice()},from:u.d,to:String(d),n:u.ids.length,wait:!!SEQ.wait[key],w:SEQ.inc[key]||{}})}
    if(write)for(const k in SEQ.inc)if(k.includes('#')&&!live.has(k)){delete SEQ.inc[k];delete SEQ.wait[k]}
    return out}

  // ---------- Schedule → Sequencer
  function acceptPart(I,quiet){const ids=new Set(I.part.ids);const rows=[];
    for(const d in SEQ.days){const sd=SEQ.days[d];sd.rows=sd.rows.filter(r=>{if(r.t!=='BAN'&&ids.has(r.id)){rows.push(r);return false}return true})}
    const sd=seqDayOf(+I.to);const order=(BOARD[I.to]||[]).filter(r=>r.t==='STRIP').map(rkey);const k=order.indexOf(I.sc);const before=order.slice(0,k),after=order.slice(k+1);
    const R=runs();const keyOf=id=>{for(const sc in R)for(const u of R[sc])if(u.ids.includes(id))return ukey(sc,u.pt);return null};let at=-1;
    for(let i=sd.rows.length-1;i>=0;i--)if(sd.rows[i].t!=='BAN'&&before.includes(keyOf(sd.rows[i].id))){at=i+1;break}
    if(at<0)for(let i=0;i<sd.rows.length;i++)if(sd.rows[i].t!=='BAN'&&after.includes(keyOf(sd.rows[i].id))){at=i;break}
    if(at<0)seqByMeal(I.to,rows);else sd.rows.splice(at,0,...rows);delete SEQ.wait[I.sc];delete SEQ.inc[I.sc];if(quiet)return;const h=H();if(h)h.note('seq',`Took ${I.lab} on Day ${I.to} from the Schedule`);render()}
  // a moved strip back where the Sequencer still has it (Deny does this to the Board; agreed() to a copy)
  function putBack(k,from,after,gap,keep){if(!k.includes('#'))putStrip(k,from,after,gap);else{const at=Object.keys(BOARD).find(d=>BOARD[d].some(r=>r.t==='STRIP'&&rkey(r)===k));if(at==null)return false;const item=BOARD[at].splice(BOARD[at].findIndex(r=>r.t==='STRIP'&&rkey(r)===k),1)[0];
      const rows=BOARD[from]=BOARD[from]||freshDay();let i=rows.findIndex(r=>r.t==='WRAP');if(i<0)i=rows.findIndex(r=>r.t==='END');if(i<0)i=rows.length;rows.splice(i,0,item)}
    if(from!=='bone'&&!keep)reorder(from,true);return true}
  // SH3: what waits, as {key:{f: the day everything else still has it on, a: the scene it followed there}}
  const noSeq=()=>{const h=H();return !!(h&&h.level&&h.level('seq')==='n')};
  // where it stood: from the Board as it was last saved with the scene still on that day, else what the Sequencer noted
  function stood(sc,f,B){const R=B&&B[f];const k=R?R.findIndex(r=>r&&r.t==='STRIP'&&!r.pt&&String(r.sc)===String(sc)):-1;if(k<0)return null;let i=k-1,g=0;for(;i>=0&&R[i].t!=='STRIP';i--)if(R[i].t!=='DAY')g++;return {a:i>=0?String(R[i].sc):'',g}}
  function waits(){const o={};if(typeof SEQ==='undefined'||!SEQ||!SEQ.days)return o;
    const add=(k,f,part)=>{const w=o[k]={f};if(part||f==='bone')return;const had=window.GroveBoardOD&&GroveBoardOD()[k];
      const at=had&&had.f===f&&had.a!=null?had:window.GroveBoardWas&&stood(k,f,GroveBoardWas())||{a:(SEQ.pos||{})[k]};if(at.a!=null)w.a=at.a;if(at.g!=null)w.g=at.g};
    if(SEQ.base&&SEQ.wait&&SEQ.inc&&SEQ.sent)for(const I of incoming(false))if(I.from==='bone'||BOARD[I.from]&&DAYS[I.from])add(I.sc,String(I.from),I.part);
    // the Sequencer hasn't been opened since its shots were placed: where they are is what it will hold as agreed when it is
    if(!SEQ.lastP){const P=placement();for(const sc in P){if(o[sc]||!S[sc]||P[sc].size!==1||(SEQ.base||{})[sc]!=null||isSplit(sc))continue;const f=[...P[sc]][0];if(f!==bday(sc)&&BOARD[f]&&DAYS[f])add(sc,f)}}
    return o}
  // the Board as everything but the Schedule's Board reads it: each waiting move put back on its old day. null = nothing waits
  function agreed(){const blind=noSeq(),W=blind?(window.GroveBoardOD?GroveBoardOD():{}):waits();
    const at=k=>{if(!k.includes('#'))return S[k]?bday(k):null;return Object.keys(BOARD).find(d=>BOARD[d].some(r=>r.t==='STRIP'&&rkey(r)===k))};
    const L=Object.keys(W).filter(k=>{const d=at(k),f=W[k].f;return d!=null&&d!==f&&(f==='bone'||BOARD[f]&&DAYS[f])});if(!L.length)return null;
    const B0=BOARD,N0=BONE;try{BOARD=clone(BOARD);BONE=clone(BONE);
      // a strip that followed another waiting one goes back after it
      const done=new Set();const go=k=>{if(done.has(k))return;done.add(k);const a=W[k].a;if(a&&L.includes(a)&&W[a].f===W[k].f)go(a);putBack(k,W[k].f,a,W[k].g,blind)};L.forEach(go);
      Object.defineProperty(BOARD,'_bone',{value:BONE,enumerable:false});return BOARD}finally{BOARD=B0;BONE=N0}}
  function denyPart(I,quiet){if(!putBack(I.sc,I.from))return;
    delete SEQ.wait[I.sc];delete SEQ.inc[I.sc];if(quiet)return;const h=H();if(h)h.note('base',`${I.lab} put back on Day ${I.from} (the Sequencer kept its shots there)`);render()}
  function accept(sc,quiet){const I=incoming(false).find(x=>x.sc===sc);if(!I||(!quiet&&!canSeq()))return;if(I.part)return acceptPart(I,quiet);const rows=[];
    for(const d in SEQ.days){const sd=SEQ.days[d];const keep=[];for(const r of sd.rows){if(r.t!=='BAN'&&SEQ.shots[r.id]&&String(SEQ.shots[r.id].sc)===sc)rows.push(r);else keep.push(r)}sd.rows=keep}
    if(I.to!=='bone'){const sd=seqDayOf(+I.to);const order=(BOARD[I.to]||[]).filter(r=>r.t==='STRIP').map(r=>String(r.sc));const k=order.indexOf(sc);
      const scOf=r=>r.t!=='BAN'&&SEQ.shots[r.id]?String(SEQ.shots[r.id].sc):null;let at=-1;
      const before=order.slice(0,k),after=order.slice(k+1);
      for(let i=sd.rows.length-1;i>=0;i--)if(before.includes(scOf(sd.rows[i]))){at=i+1;break}
      if(at<0)for(let i=0;i<sd.rows.length;i++)if(after.includes(scOf(sd.rows[i]))){at=i;break}
      if(at<0)seqByMeal(I.to,rows);else sd.rows.splice(at,0,...rows)}
    SEQ.base[sc]=I.to;delete SEQ.wait[sc];delete SEQ.inc[sc];if(quiet)return;const h=H();if(h)h.note('seq',`Took Sc ${sc} on ${dayName(I.to)} from the Schedule`);render()}
  function deny(sc,quiet){const I=incoming(false).find(x=>x.sc===sc);if(!I||(!quiet&&!canSched()))return;if(I.part)return denyPart(I,quiet);{const w=waits()[sc]||{};putBack(sc,I.from,w.a,w.g)}SEQ.base[sc]=I.from;delete SEQ.wait[sc];delete SEQ.inc[sc];
    if(quiet)return;const h=H();if(h)h.note('base',`Sc ${sc} put back on ${dayName(I.from)} (the Sequencer kept its shots there)`);render()}
  function ignore(sc){st().wait[sc]=true;render()}
  function reopen(sc){delete st().wait[sc];render()}
  function review(sc){const I=incoming(false).find(x=>x.sc===sc);back={page,seqDay,sc:I&&I.lab?I.lab.replace(/^Sc /,''):sc};const scn=I&&I.scene?I.scene:sc;GroveShell.tool('sched','Schedule');schTab='Board';selSc=I&&I.to!=='bone'?scn:null;selDay=null;selB=null;render();
    setTimeout(()=>{const r=document.querySelector(`#main tr.strip[data-sc="${CSS.escape(String(scn))}"]`);if(r)r.scrollIntoView({block:'center'})},60);drawBack()}
  let back=null;
  function drawBack(){let b=$('gsqBack');if(!back||tool()!=='sched'){if(b)b.remove();if(tool()!=='sched')back=null;return}
    if(!b){b=document.createElement('div');b.id='gsqBack';document.body.appendChild(b)}b.innerHTML=`<span>Reviewing Sc ${e(back.sc)} from the Sequencer</span><button type="button">Back to Sequencer</button>`;
    b.querySelector('button').onclick=()=>{const k=back;back=null;b.remove();GroveShell.tool('seq',k.page);seqDay=k.seqDay;render()}}

  // move a strip to a day (or the boneyard) without drawing anything
  // gap: how many banners stood between it and the strip it followed (a scene after the meal goes back after the meal)
  const fixedEnd=r=>r.t==='WRAP'||r.t==='END';
  function putStrip(sc,d,after,gap){let item=null;const from=dayOf(BOARD,sc);if(from!=null){const k=BOARD[from].findIndex(r=>r.sc==sc);item=BOARD[from].splice(k,1)[0]}else{BONE=BONE.filter(x=>String(x)!==String(sc));item={t:'STRIP',sc}}
    if(d==='bone'){BONE.push(item.sc);return}const rows=BOARD[d]=BOARD[d]||freshDay();
    if(after!=null){let i=-1;if(after===''){i=rows.findIndex(r=>r.t==='STRIP');if(i<0)i=rows.findIndex(r=>r.t==='WRAP')}else{const k=rows.findIndex(r=>r.t==='STRIP'&&String(r.sc)===after);if(k>=0)i=k+1;}
      if(gap!=null){if(after===''){i=0;if(rows[0]&&rows[0].t==='DAY')i=1}if(i>=0)for(let n=gap;n>0&&rows[i]&&rows[i].t!=='STRIP'&&!fixedEnd(rows[i]);n--)i++}
      if(i>=0){rows.splice(i,0,item);return}}
    let i=rows.findIndex(r=>r.t==='WRAP');if(i<0)i=rows.findIndex(r=>r.t==='END');if(i<0)i=rows.length;rows.splice(i,0,item)}
  // runs: each unbroken run of one scene's shots in a day's shooting order (banners don't break a run), in day order.
  // A scene with more than one run is split on the Schedule into parts (pt 1, pt 2…), one strip per run.
  function runs(){const out={};const ds=Object.keys(SEQ.days).map(Number).sort((a,b)=>a-b);
    for(const d of ds){let cur=null;for(const r of SEQ.days[d].rows||[]){if(r.t==='BAN')continue;const sh=SEQ.shots[r.id];if(!sh)continue;const sc=String(sh.sc);
        if(cur&&cur.sc===sc)cur.ids.push(sh.id);else{cur={sc,d:String(d),ids:[sh.id]};(out[sc]=out[sc]||[]).push(cur)}}}
    for(const sc in out)out[sc].forEach((u,i)=>u.pt=out[sc].length>1?i+1:0);return out}
  const ukey=(sc,pt)=>pt?sc+'#'+pt:String(sc);const rkey=r=>ukey(String(r.sc),r.pt||0);
  const ulabel=k=>{const [sc,pt]=k.split('#');return `Sc ${ptLab(sc,pt?+pt:0)}`};
  // put a day's strips in the Sequencer's scene order (banners keep their places)
  function seqOrder(d){const R=runs(),o=[];for(const sc in R)for(const u of R[sc])if(u.d===String(d))o.push(u);
    const pos=u=>(SEQ.days[d].rows||[]).findIndex(r=>r.id===u.ids[0]);const L=o.map(u=>[pos(u),ukey(u.sc,u.pt)]);(SEQ.days[d].rows||[]).forEach((r,i)=>{if(r.scn&&!seqScStale(d,r))L.push([i,String(r.scn)])});
    return L.sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
  // make the Schedule's strips match the Sequencer's runs for scenes that are (or were) split
  function splitSync(){const R=runs();const was=new Set();for(const d in BOARD)for(const r of BOARD[d])if(r.t==='STRIP'&&r.pt)was.add(String(r.sc));
    const sigNow=JSON.stringify(Object.keys(R).filter(sc=>R[sc].length>1||was.has(sc)).sort().map(sc=>[sc,R[sc].map(u=>[u.d,u.ids])]));
    if(SEQ.lastSplit===sigNow)return null;SEQ.lastSplit=sigNow;const touched=[];
    for(const sc of new Set([...was,...Object.keys(R).filter(sc=>R[sc].length>1)])){if(!S[sc])continue;const U=R[sc]||[];
      // parts joined in Script Desk that sat on two days stay on both until their shots are put in a shooting order
      if(U.length<2&&Object.keys(BOARD).some(d=>BOARD[d].some(r=>r.jn&&r.t==='STRIP'&&String(r.sc)===sc)))continue;
      // the strips are already the runs: only the numbering is brought up to date, and every strip stays where it is
      if(U.length>1){const P=[];for(const d in BOARD)for(const r of BOARD[d])if(r.t==='STRIP'&&String(r.sc)===sc)P.push([String(d),r]);const key=a=>(a||[]).slice().sort().join(',');const M=U.map(u=>P.find(([d,r])=>d===u.d&&key(r.ids)===key(u.ids)));if(P.length===U.length&&M.every(Boolean)&&new Set(M).size===U.length){U.forEach((u,i)=>{const r=M[i][1];r.pt=u.pt;r.n=U.length;r.ids=u.ids.slice();delete r.jn});SEQ.base[sc]=U[0].d;touched.push(...U.map(u=>u.d));continue}
        // some parts still wait on their shots: nothing is put back together under them
        if(P.some(([,r])=>r.jn)&&P.length!==U.length)continue}
      const keep={};for(const d in BOARD)for(const r of BOARD[d])if(r.t==='STRIP'&&String(r.sc)===sc&&r.pt&&r.e8!=null)keep[(r.ids||[]).join(',')]=r.e8;
      const firstDay=(()=>{for(const d of Object.keys(BOARD).map(Number).sort((a,b)=>a-b))if(BOARD[d].some(r=>r.t==='STRIP'&&String(r.sc)===sc))return String(d);return null})();
      for(const d in BOARD)BOARD[d]=BOARD[d].filter(r=>!(r.t==='STRIP'&&String(r.sc)===sc));BONE=BONE.filter(x=>String(x)!==sc);
      if(U.length>1){for(const u of U){const rows=BOARD[u.d]=BOARD[u.d]||freshDay();let i=rows.findIndex(r=>r.t==='WRAP');if(i<0)i=rows.findIndex(r=>r.t==='END');if(i<0)i=rows.length;
          const item={t:'STRIP',sc,pt:u.pt,n:U.length,ids:u.ids.slice()};const k=u.ids.join(',');if(keep[k]!=null)item.e8=keep[k];rows.splice(i,0,item);touched.push(u.d)}
        SEQ.base[sc]=U[0].d}
      else{const d=U.length?U[0].d:(firstDay||'bone');putStrip(sc,d);SEQ.base[sc]=d;if(d!=='bone')touched.push(d)}}
    for(const d of new Set(touched))reorder(d,true);
    return touched.length?'Scenes split where the Sequencer shoots them in parts':null}
  const isSplit=sc=>{for(const d in BOARD)if(BOARD[d].some(r=>r.t==='STRIP'&&r.pt&&String(r.sc)===String(sc)))return true;return false};
  function reorder(d,quiet){const rows=BOARD[d];if(!rows)return null;const onDay=new Set(rows.filter(r=>r.t==='STRIP').map(rkey));const want=seqOrder(d).filter(k=>onDay.has(k));if(want.length<2)return null;
    const slots=[];rows.forEach((r,i)=>{if(r.t==='STRIP'&&want.includes(rkey(r)))slots.push(i)});const have=slots.map(i=>rkey(rows[i]));
    if(have.length!==want.length||have.join('|')===want.join('|'))return null;const k=have.findIndex((x,i)=>x!==want[i]);const moved=want[k],beforeOf=have[k];
    const items=Object.fromEntries(slots.map(i=>[rkey(rows[i]),rows[i]]));slots.forEach((i,j)=>rows[i]=items[want[j]]);
    return quiet?null:`${ulabel(moved)} moved before ${ulabel(beforeOf)} on Day ${d}`}

  // ---------- Sequencer → Schedule (automatic)
  // only what the Sequencer itself changed is sent (SEQ.lastP / lastO = what it last had), so opening it never undoes the Schedule
  /* SP28: someone who can change the Sequencer but not the Schedule moved shots: the Schedule can't follow by itself, so whoever can
     change it is asked on the Board. owed() = those moves [{k, t}]; take() makes them. lastP isn't moved on by the first person, so the
     moves stay owed until they are taken (or a person with both tools opens the Sequencer, which takes them) */
  function owed(){if(typeof SEQ==='undefined'||!SEQ||!SEQ.lastP||!SEQ.days)return [];const P=placement(),R=runs(),inc=new Set(incoming(false).map(x=>x.sc)),out=[];
    for(const sc in P){if(!S[sc]||S[sc].cut||inc.has(sc)||SEQ.lastP[sc]===sig(P[sc]))continue;const u=R[sc]||[];if(u.length>1){const on=new Set();for(const d in BOARD)for(const r of BOARD[d])if(r.t==='STRIP'&&String(r.sc)===sc)on.add(d);if(P[sc].size>1||!on.has([...P[sc]][0])||on.size>1)out.push({k:sc,t:`Sc ${sc} → Days ${[...P[sc]].sort((a,b)=>a-b).join(', ')}`});continue}
      const d=[...P[sc]][0];if(bday(sc)!==d)out.push({k:sc,t:`Sc ${sc}: ${bday(sc)==='bone'?'Unscheduled':'Day '+bday(sc)} → Day ${d}`})}
    return out}
  function take(){if(!canSched())return;st();send(true);const h=H();if(h)h.note('base','Took the Sequencer’s day moves');render()}
  /* moves to show as a count (rec 57, SP31, SP32): what waits here from the Schedule, ignored ones too, and what the Sequencer sent since this
     person last opened the Sent list. d = one day only */
  const seenK=()=>{const h=H();return 'g.sqsent.'+(h?h.id:'')},seenAt=()=>{try{return +localStorage.getItem(seenK())||0}catch(x){return 0}};
  const seen=()=>{try{localStorage.setItem(seenK(),Date.now())}catch(x){}};
  function count(d){if(typeof SEQ==='undefined'||!SEQ||!SEQ.days||SCN||!canSeq())return 0;const at=seenAt();let n=0;const I=SEQ.base&&SEQ.wait&&SEQ.inc&&SEQ.sent?incoming(false):[];
    for(const x of I)if(d==null||String(x.from)===String(d)||String(x.to)===String(d))n++;
    for(const x of SEQ.sent||[])if(x.at>at&&(d==null||new RegExp('\\bDays? (?:\\d+, )*'+d+'\\b').test(x.text)))n++;return n}
  function send(all){if(all?!canSched():!canSeq()||!canSched())return false;const P=placement();const inc=new Set(incoming(false).map(x=>x.sc));let changed=false;
    SEQ.lastP=SEQ.lastP||{};SEQ.lastO=SEQ.lastO||{};
    // the very first sync only brings the Schedule in line with shots that were already there (e.g. the sample): nothing to report
    {const first=SEQ.lastSplit===undefined;const snap={B:clone(BOARD),O:clone(BONE)};const t=splitSync();if(t){if(!first)log(t,snap,{});changed=true}}
    for(const sc in P){if(!S[sc]||inc.has(sc)||isSplit(sc))continue;const s=sig(P[sc]);if(SEQ.lastP[sc]===s)continue;SEQ.lastP[sc]=s;
      const days=[...P[sc]];if(days.length!==1)continue;const d=days[0];if(bday(sc)===d)continue;
      const snap={B:clone(BOARD),O:clone(BONE),base:SEQ.base[sc]};const from=bday(sc);putStrip(sc,d);SEQ.base[sc]=d;
      log(`Sc ${sc} moved from ${dayName(from)} to Day ${d}`,snap,{sc});changed=true}
    for(const sc in SEQ.lastP)if(!P[sc])delete SEQ.lastP[sc];
    for(const d in SEQ.days){const cur=seqOrder(d).join('|');if(SEQ.lastO[d]===cur)continue;SEQ.lastO[d]=cur;if(!BOARD[d])continue;
      const snap={B:clone(BOARD),O:clone(BONE)};const t=reorder(d,false);if(t){log(t,snap,{d});changed=true}}
    return changed}
  function log(text,snap,keep){const h=H();if(h)h.note('base',text+' (from the Sequencer)');SEQ.sent.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),at:Date.now(),text,snap,keep});SEQ.sent=SEQ.sent.slice(0,12)}
  function undo(id){const x=(SEQ.sent||[]).find(y=>y.id===id);if(!x)return;BOARD=x.snap.B;BONE=x.snap.O;
    if(x.keep.sc)SEQ.base[x.keep.sc]=x.snap.base!=null?x.snap.base:bday(x.keep.sc);
    SEQ.sent=SEQ.sent.filter(y=>y.id!==id);const h=H();if(h)h.note('base','Undid: '+x.text);render()}

  // ---------- what a move does (for the change card): shots that move, and where they go
  function shotIds(I){if(I.part)return I.part.ids.slice();const out=[];for(const d of Object.keys(SEQ.days).map(Number).sort((a,b)=>a-b))for(const r of SEQ.days[d].rows||[]){if(r.t==='BAN')continue;const sh=SEQ.shots[r.id];if(sh&&String(sh.sc)===String(I.scene||I.sc))out.push(r.id)}return out}
  function shotNames(ids){const all=seqShots().map(x=>x.id);const mine=ids.filter(id=>SEQ.shots[id]).sort((a,b)=>all.indexOf(a)-all.indexOf(b));const runs=[];
    for(const id of mine){const k=all.indexOf(id),L=runs[runs.length-1];if(L&&all.indexOf(L[L.length-1])===k-1)L.push(id);else runs.push([id])}
    const nm=id=>SEQ.shots[id].sc+SEQ.shots[id].sh;return runs.map(R=>R.length>2?`${nm(R[0])}–${nm(R.at(-1))}`:R.map(nm).join(', ')).join(', ')}
  function placeTxt(I){if(I.to==='bone')return 'unscheduled';const rows=BOARD[I.to]||[];const k=rows.findIndex(r=>r.t==='STRIP'&&rkey(r)===I.sc);
    for(let i=k-1;i>=0;i--)if(rows[i].t==='STRIP')return `Day ${I.to}, after Sc ${ptLab(rows[i].sc,rows[i].pt)}`;return `Day ${I.to}, first`}
  function seqLines(I){const ids=shotIds(I);const n=ids.length?shotNames(ids):'Its shots';
    if(I.to==='bone')return [`${e(n)} come off Day ${e(I.from)} and wait unscheduled`];
    const p=placeTxt(I);const aft=p.replace(/^Day \d+, /,'');
    return [`${e(n)} ${I.from==='bone'?'go':`leave Day ${e(I.from)} and go`} ${aft==='first'?'first':`after ${e(aft.replace(/^after /,''))}’s shots`} on Day ${e(I.to)}`]}
  let memo={k:'',v:{}};
  function impact(I){const snap=dataSnap();if(memo.k!==snap)memo={k:snap,v:{}};if(memo.v[I.sc])return memo.v[I.sc];
    const ds=[I.from,I.to];const lines=seqLines(I);
    const A=GroveChange.sandbox(()=>{deny(I.sc,true);return GroveChange.metrics(ds)});
    const B=GroveChange.sandbox(()=>{accept(I.sc,true);return GroveChange.metrics(ds)});
    return memo.v[I.sc]=GroveChange.effects(A,B,ds,lines)}
  const titleOf=I=>`${e(I.lab?I.lab.replace(/^Sc /,''):I.sc)} → ${e(placeTxt(I))}`;

  // ---------- at the drop on the Schedule: whoever can edit both tools decides right away
  function afterDrop(pre,key){if(!canSeq()||!canSched()||SCN)return;const I=incoming(true).find(x=>x.sc===key);if(!I)return;saveSoon();
    const ds=[I.from,I.to];const lines=seqLines(I);
    const A=GroveChange.sandbox(()=>{setData(JSON.parse(pre));return GroveChange.metrics(ds)});
    const B=GroveChange.sandbox(()=>{accept(I.sc,true);return GroveChange.metrics(ds)});
    GroveChange.modal(GroveChange.card({cls:'lift',src:'SCHEDULE · MOVED',title:titleOf(I),rows:GroveChange.effects(A,B,ds,lines),
      btns:[{l:'Move everywhere',p:1,on:`GroveChange.close();GroveSeqSync.accept('${e(I.sc)}')`},{l:'Send to the Sequencer',on:'GroveChange.close()'},{l:'Cancel',attrs:'data-cancel="1"',on:'GroveChange.close();undo()'}]}))}
  if(typeof endDrag==='function'){const _ed=endDrag;endDrag=function(){let pre=null,key=null;
    try{if(dg&&dg.moved&&dg.target&&tool()==='sched'&&dg.sc!=null){const it=dg.d?BOARD[dg.d][dg.i]:{t:'STRIP',sc:dg.sc};if(it&&it.t==='STRIP'){pre=dataSnap();key=rkey(it)}}}catch(x){pre=null}
    _ed();if(pre)try{afterDrop(pre,key)}catch(x){console.error(x)}}}

  // ---------- drawing
  const when=t=>{const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?'today, '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):d.toLocaleDateString('en-US',{month:'short',day:'numeric'})};
  function btnList(x){const sq=canSeq(),sd=canSched();return [sq&&{l:'Accept',p:1,attrs:`data-q="acc" data-sc="${e(x.sc)}"`},sd&&sq&&{l:'Deny',attrs:`data-q="den" data-sc="${e(x.sc)}"`},!x.wait&&sq&&{l:'Ignore',attrs:`data-q="ign" data-sc="${e(x.sc)}"`},{l:'Review Schedule',attrs:`data-q="rev" data-sc="${e(x.sc)}"`}]}
  function btns(x,short){const sq=canSeq(),sd=canSched();return `<div class="gsq-b">${sq?`<button type="button" class="a" data-q="acc" data-sc="${e(x.sc)}">Accept</button>`:''}${sd&&sq?`<button type="button" data-q="den" data-sc="${e(x.sc)}">Deny</button>`:''}${sq?`<button type="button" data-q="${x.wait?'opn':'ign'}" data-sc="${e(x.sc)}">${x.wait?'Reopen':'Ignore'}</button>`:''}<button type="button" data-q="rev" data-sc="${e(x.sc)}">${short?'Review':'Review Schedule'}</button></div>`}
  function after(){ensure();const t=tool();if(t!=='seq'&&t!=='sched'){const b=$('gsqBack');if(b)b.remove();return}
    const main=$('main');if(!main||!SEQ)return;
    if(t==='sched'){drawBack();if(page!=='Schedule'||schTab!=='Board')return;
      // scenes the Sequencer hasn't taken yet
      for(const k of Object.keys(waits())){const r=main.querySelector(`tr.strip[data-sc="${CSS.escape(k)}"] td.scn`);if(r&&!r.querySelector('.gsq-not'))r.insertAdjacentHTML('beforeend','<span class="gsq-not">Not in the Sequencer yet</span>')}
      if(canSched()&&!main.querySelector('.gsq-owe')){const O=owed(),bar=main.querySelector('.boardbar');if(O.length&&bar){const c=document.createElement('div');c.className='gsq-owe gsq-in';c.innerHTML=GroveChange.card({src:'SEQUENCER · MOVED',title:O.length===1?e(O[0].t):`${O.length} Scenes Moved`,rows:O.length===1?[]:[['SCHEDULE',O.map(x=>e(x.t))]],btns:[{l:'Accept',p:1,attrs:'data-q="take"'}]});bar.after(c)}}
      const L=(SEQ.sent||[]).slice(0,6);if(L.length){const bar=main.querySelector('.boardbar');if(bar&&!main.querySelector('.gsq-upd'))bar.insertAdjacentHTML('afterend',`<details class="gsq-upd"><summary>Updated from the Sequencer · ${L.length}</summary>${L.map(x=>`<div class="u"><span>${e(x.text)} · ${e(when(x.at))}</span>${canSched()?`<button type="button" data-q="undo" data-id="${e(x.id)}">Undo</button>`:''}</div>`).join('')}</details>`)}
      return}
    const write=canSeq();const I=incoming(write);if(write&&send()){seqFlowSeen();saveSoon()}
    if(!['Shot List','Day Shooting Order','Lighting Plan','Priorities','Scene Totals'].includes(page))return;
    const now=I.filter(x=>!x.wait),wait=I.filter(x=>x.wait);
    const cards=now.map(x=>{let rows=[];try{rows=impact(x)}catch(er){console.error(er);rows=[['SEQUENCER',seqLines(x)]]}
      return GroveChange.card({src:'SCHEDULE · MOVED',who:[x.w.by?String(x.w.by).toUpperCase():'',x.w.at?GroveChange.when(x.w.at).toUpperCase():''].filter(Boolean).join(', '),title:titleOf(x),rows,btns:btnList(x)})}).join('');
    const ph=main.querySelector('.ph1');if(cards){const box=document.createElement('div');box.className='gsq-in';box.innerHTML=cards;if(ph)ph.after(box);else main.prepend(box)}
    {// full-width bars above the table (no side column squeezing the shooting order): Waiting opens, Sent stays folded
      const dso=page==='Day Shooting Order',at=seenAt(),sent=(SEQ.sent||[]).slice(0,8).filter(x=>dso||x.at>at);const bar=dso?main.querySelector('.sqbar'):main.querySelector('.gsq-in')||ph;
      if(bar&&(wait.length||sent.length)){let h='';
        if(wait.length)h+=`<details class="gsq-upd" open><summary>Waiting from the Schedule · ${wait.length}</summary>${wait.map(x=>`<div class="u w"><span><b>${e(x.lab||'Sc '+x.sc)} → ${e(x.to==='bone'?'unscheduled':'Day '+x.to)}</b> · From the Schedule${x.w.by?' · '+e(x.w.by):''}${x.w.at?' · '+e(when(x.w.at)):''}</span>${btns(x,true)}</div>`).join('')}</details>`;
        if(sent.length)h+=`<details class="gsq-upd gsq-sent"><summary>Sent to the Schedule · ${sent.length}</summary>${sent.map(x=>`<div class="u"><span>${e(x.text)} · ${e(when(x.at))}</span>${canSched()?`<button type="button" data-q="undo" data-id="${e(x.id)}">Undo</button>`:''}</div>`).join('')}</details>`;
        bar.insertAdjacentHTML('afterend',h);const D=main.querySelector('.gsq-sent');if(D)D.addEventListener('toggle',()=>{if(D.open){seen();document.querySelectorAll('.sqcnt,.sqdn').forEach(x=>{const n=count(x.closest('[data-day]')?+x.closest('[data-day]').dataset.day:null);if(n)x.textContent=n;else x.remove()})}})}}}
  document.addEventListener('click',ev=>{const b=ev.target.closest('[data-q]');if(!b||!b.closest('#main'))return;const q=b.dataset.q,sc=b.dataset.sc;
    if(q==='acc')accept(sc);else if(q==='den')deny(sc);else if(q==='ign')ignore(sc);else if(q==='opn')reopen(sc);else if(q==='rev')review(sc);else if(q==='undo')undo(b.dataset.id);else if(q==='take')take()});

  {const _r=render;render=function(){_r();try{after()}catch(x){console.error(x)}}}
  // a scene with no shots yet, dragged to another day in the Shooting Order: the scene moves on the Schedule
  const canMoveScene=sc=>canSeq()&&canSched()&&!!S[sc]&&!isSplit(sc)&&bday(sc)!=='bone';
  function moveScene(sc,d){sc=String(sc);d=String(d);if(!canMoveScene(sc)||bday(sc)===d)return false;st();const snap={B:clone(BOARD),O:clone(BONE),base:SEQ.base[sc]};const from=bday(sc);putStrip(sc,d);
    const sd=SEQ.days[d];if(sd&&sd.nos)sd.nos=sd.nos.filter(x=>String(x)!==sc);log(`Sc ${sc} moved from ${dayName(from)} to Day ${d}`,snap,{sc});return true}
  // the Schedule brought in step without drawing the page (typing in the Shot List)
  function sync(){if(!canSeq()||SCN)return;incoming(true);if(send())seqFlowSeen()}
  window.GroveSeqSync={count,owed,take,waits,agreed,incoming,accept,deny,ignore,review,undo,impact,moveScene,canMoveScene,sync};
})();
