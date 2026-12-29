/* The Grove · the Sequencer and the Schedule, kept in step.
   Once a scene is sequenced, the Sequencer leads:
   - Schedule → Sequencer: a scene the Schedule moves to another day (or unschedules) waits in the Sequencer with
     Accept · Deny · Ignore · Review Schedule. Accept moves its shots as one block, in their order, to where the Schedule
     put the scene. Deny keeps the shots and puts the scene back on the Schedule. Ignore parks it
     under Waiting (a later change to the same scene updates it). While it waits, the Schedule marks the scene
     "Not in the Sequencer yet".
   - Sequencer → Schedule (Arsh Dhillon, Dec 29; before that it followed every move): the Schedule stays as it was built.
     What differs is worked out from how the two stand now, never kept, so a shot moved out and back leaves nothing: a scene
     on another day, in parts, in one piece again, or in another place that day. Update Schedule takes it, for one day or all of
     them, with Undo. Split View marks the strips. Until then every other tool goes by the Schedule: Call Sheets and Travel
     read the shots in the Schedule's order (held).
   SEQ.base[sc] = the Schedule day both tools last agreed on ('bone' = unscheduled); SEQ.bp['14#2'] = the same for a part. */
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
.gsq-due{margin:0 0 14px;background:#fff;border:1.5px solid #111;padding:10px 14px;font-size:13px;color:#111}.gsq-due .h{display:flex;gap:8px 10px;align-items:center;flex-wrap:wrap}.gsq-due .h b{font-size:14px;margin-right:auto}
.gsq-due ul{list-style:none;margin:0;padding:0}.gsq-due li{padding:6px 0 0;line-height:1.4}.gsq-due .r{display:flex;gap:8px 12px;align-items:center;flex-wrap:wrap;border-top:1px solid #d9d2c4;margin-top:8px;padding-top:8px}.gsq-due .r>b{flex:0 0 52px}.gsq-due .r>ul{flex:1;min-width:200px}.gsq-due .r li:first-child{padding-top:0}
.gsq-due button{font:900 12.5px Lato,sans-serif;padding:6px 12px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer}.gsq-due button.a{background:#bd5103;border-color:#bd5103;color:#fff}
.gsq-mk{display:inline-block;margin:4px 0 0;font:900 11px/1.5 Lato,sans-serif;border:1.5px solid #111;background:#fff;color:#111;padding:0 6px;white-space:nowrap}
@media(max-width:700px){.gsq-due .h b{flex:1 1 100%}.gsq-due button{min-height:44px;flex:1 1 auto}.gsq-due .r>button{flex:0 0 auto}}
@media print{.gsq-in,.gsq-side,.gsq-not,#gsqBack,.gsq-upd,.gsq-due,.gsq-mk{display:none!important}}`;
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
  // the day each shot is in an order on
  const shotDay=()=>{const o={};for(const d in SEQ.days)for(const r of SEQ.days[d].rows||[])if(r.t==='SHOT'&&SEQ.shots[r.id])o[r.id]=String(d);return o};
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
    // a part of a split scene dragged to another day on the Schedule waits here like any other day move. SEQ.bp has the day it was agreed on
    const R=runs(),at=shotDay(),live=new Set(),keys=new Set();
    for(const d in BOARD)for(const r of BOARD[d]){if(r.t!=='STRIP'||!r.pt)continue;const sc=String(r.sc),key=ukey(sc,r.pt);keys.add(key);const mine=(r.ids||[]).filter(id=>at[id]);let from,ids=mine;
      // a part split on the Schedule whose shots are still in another day's order (Split Scene, grove-lightfix.js)
      if(r.jn){const D=[...new Set(mine.map(id=>at[id]))];if(D.length!==1||!BOARD[D[0]]||!DAYS[D[0]])continue;from=D[0]}
      else{const u=(R[sc]||[]).find(u=>u.pt===r.pt);from=SEQ.bp&&SEQ.bp[key];if(from==null){from=SEQ.inc[key]&&u?u.d:String(d);if(write)(SEQ.bp=SEQ.bp||{})[key]=from}
        // its shots went there too, or it has none in an order: agreed
        if(from!==String(d)&&(!mine.length||mine.every(id=>at[id]===String(d)))){if(write)SEQ.bp[key]=String(d);continue}}
      if(from===String(d))continue;
      live.add(key);if(write&&!SEQ.inc[key])SEQ.inc[key]=who(key);
      out.push({sc:key,lab:`Sc ${ptLab(sc,r.pt)}`,scene:sc,part:{sc,pt:r.pt,ids:ids.slice()},from:String(from),to:String(d),n:ids.length,wait:!!SEQ.wait[key],w:SEQ.inc[key]||{}})}
    if(write)for(const k in SEQ.inc)if(k.includes('#')&&!live.has(k)){delete SEQ.inc[k];delete SEQ.wait[k]}
    if(write&&SEQ.bp)for(const k in SEQ.bp)if(!keys.has(k))delete SEQ.bp[k];
    return out}

  // ---------- Schedule → Sequencer
  function acceptPart(I,quiet){const ids=new Set(I.part.ids);const rows=[];
    for(const d in SEQ.days){const sd=SEQ.days[d];sd.rows=sd.rows.filter(r=>{if(r.t!=='BAN'&&ids.has(r.id)){rows.push(r);return false}return true})}
    const sd=seqDayOf(+I.to);const order=(BOARD[I.to]||[]).filter(r=>r.t==='STRIP').map(rkey);const k=order.indexOf(I.sc);const before=order.slice(0,k),after=order.slice(k+1);
    const R=runs();const keyOf=id=>{for(const sc in R)for(const u of R[sc])if(u.ids.includes(id))return ukey(sc,u.pt);return null};let at=-1;
    for(let i=sd.rows.length-1;i>=0;i--)if(sd.rows[i].t!=='BAN'&&before.includes(keyOf(sd.rows[i].id))){at=i+1;break}
    if(at<0)for(let i=0;i<sd.rows.length;i++)if(sd.rows[i].t!=='BAN'&&after.includes(keyOf(sd.rows[i].id))){at=i;break}
    if(at<0)seqByMeal(I.to,rows);else sd.rows.splice(at,0,...rows);(SEQ.bp=SEQ.bp||{})[I.sc]=String(I.to);delete SEQ.wait[I.sc];delete SEQ.inc[I.sc];if(quiet)return;const h=H();if(h)h.note('seq',`Took ${I.lab} on Day ${I.to} from the Schedule`);render()}
  // a moved strip back where the Sequencer still has it (Deny does this to the Board; agreed() to a copy)
  function putBack(k,from,after,gap,keep){if(!k.includes('#'))putStrip(k,from,after,gap);else{const at=Object.keys(BOARD).find(d=>BOARD[d].some(r=>r.t==='STRIP'&&rkey(r)===k));if(at==null)return false;const item=BOARD[at].splice(BOARD[at].findIndex(r=>r.t==='STRIP'&&rkey(r)===k),1)[0];
      const rows=BOARD[from]=BOARD[from]||freshDay();let i=rows.findIndex(r=>r.t==='WRAP');if(i<0)i=rows.findIndex(r=>r.t==='END');if(i<0)i=rows.length;rows.splice(i,0,item)}
    if(from!=='bone'&&!keep&&(k.includes('#')||after==null))settle(k,from);return true}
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
  // the Schedule's strips of a scene, in day order: [[day, strip]]
  const strips=sc=>{const o=[];for(const d of Object.keys(BOARD).map(Number).sort((a,b)=>a-b))for(const r of BOARD[d])if(r.t==='STRIP'&&String(r.sc)===sc)o.push([String(d),r]);return o};
  // each of a split scene's strips with the run that has its shots, when the two tools have the same parts on the same days; else null
  function same(P,U,at){if(P.length!==U.length)return null;const used=new Set(),M=[];for(const [d,r] of P){const ids=(r.ids||[]).filter(id=>at[id]);if(!ids.length)return null;const u=U.find(u=>u.d===d&&!used.has(u)&&ids.every(id=>u.ids.includes(id)));if(!u)return null;used.add(u);M.push(u)}return M}
  /* what the Sequencer has that the Schedule doesn't: [{sc, k: strip keys, kind: 'day' | 'parts' | 'one' | 'order', ds: days it touches,
     t: in words, m: the mark on its strip}]. A scene the Schedule itself has moved is not in it: that waits in the Sequencer (incoming) */
  const due=GroveCache.once(()=>{if(typeof SEQ==='undefined'||!SEQ||!SEQ.days||!SEQ.lastP||SCN)return [];const out=[],R=runs(),at=shotDay(),O={},ord=d=>O[d]=O[d]||seqOrder(d);
    const inc=new Set();if(SEQ.base&&SEQ.wait&&SEQ.inc)for(const I of incoming(false))inc.add(String(I.scene||I.sc));
    const nm=k=>'Scene '+ulabel(k).slice(3),place=(k,d)=>{const L=ord(d),i=L.indexOf(k);return i>0?`After ${nm(L[i-1])}`:'First'},num=k=>ulabel(k).slice(3);
    const add=(sc,kind,ds,t,m)=>out.push({sc,kind,ds:[...new Set(ds.map(String))].sort((a,b)=>a-b),t,m});const any=new Set(Object.values(SEQ.shots||{}).map(x=>String(x.sc)));
    for(const sc of new Set([...Object.keys(R),...Object.keys(BOARD).flatMap(d=>BOARD[d].filter(r=>r.t==='STRIP'&&r.pt).map(r=>String(r.sc)))])){if(!S[sc]||S[sc].cut||inc.has(sc))continue;const U=R[sc]||[],P=strips(sc);
      if(!U.length){if(P.length&&P[0][1].pt&&!any.has(sc)&&!P.some(([,r])=>r.jn||r.lb))add(sc,'one',P.map(p=>p[0]),`${nm(sc)} in One Piece`,'One Piece');continue}
      const split=P.some(([,r])=>r.pt);if(!split&&U.length===1){const b=bday(sc);if(b!==U[0].d)add(sc,'day',b==='bone'?[U[0].d]:[b,U[0].d],`${nm(sc)} on Day ${U[0].d}, ${place(sc,U[0].d)}`,`Day ${U[0].d}`);continue}
      if(split&&same(P,U,at))continue;if(P.some(([,r])=>r.jn))continue;
      if(U.length===1)add(sc,'one',[...P.map(p=>p[0]),U[0].d],`${nm(sc)} in One Piece${P.every(p=>p[0]===U[0].d)?'':` on Day ${U[0].d}`}, ${place(sc,U[0].d)}`,'One Piece');
      else add(sc,'parts',[...P.map(p=>p[0]),...U.map(u=>u.d)],`${nm(sc)} in ${U.length} Parts: ${U.map(u=>`pt ${u.pt}${new Set(U.map(x=>x.d)).size>1?` on Day ${u.d}`:''} ${place(ukey(sc,u.pt),u.d)}`).join(', ')}`,`${U.length} Parts`)}
    for(const d in SEQ.days)for(const r of SEQ.days[d].rows||[])if(r.scn!=null&&r.mv!=null&&!seqScStale(d,r)&&!inc.has(String(r.scn)))add(String(r.scn),'day',[r.mv,d],`${nm(String(r.scn))} on Day ${d}, ${place(String(r.scn),d)}`,`Day ${d}`);
    // the rest of each day: the fewest scenes that have to move to give the Sequencer's order
    const busy=new Set(out.map(x=>x.sc));for(const d in SEQ.days){if(!BOARD[d])continue;const M=keyMap(d,at,R),have=BOARD[d].filter(r=>r.t==='STRIP'&&!busy.has(String(r.sc))&&!inc.has(String(r.sc))).map(r=>M.get(r)),want=ord(d).filter(k=>have.includes(k)),H=have.filter(k=>want.includes(k));
      if(H.join('|')===want.join('|'))continue;const pos=want.map(k=>H.indexOf(k)),len=[],from=[];let best=-1;pos.forEach((v,i)=>{len[i]=1;from[i]=-1;for(let j=0;j<i;j++)if(pos[j]<v&&len[j]+1>len[i]){len[i]=len[j]+1;from[i]=j}if(best<0||len[i]>len[best])best=i});const stay=new Set();for(let i=best;i>=0;i=from[i])stay.add(i);
      want.forEach((k,i)=>{if(!stay.has(i)){const L=ord(d),j=L.indexOf(k),sc=k.split('#')[0];out.push({sc,k,kind:'order',ds:[String(d)],t:`${nm(k)} ${place(k,d)}`,m:j>0?`After ${num(L[j-1])}`:'First'})}})}
    return out});
  // a day's strips under the Sequencer's names for them (a part keeps its shots, its number can have moved on)
  function keyMap(d,at,R){const M=new Map();for(const r of BOARD[d]||[]){if(r.t!=='STRIP')continue;const sc=String(r.sc);let k=rkey(r);if(r.pt){const u=(R[sc]||[]).find(u=>u.d===String(d)&&(r.ids||[]).some(id=>u.ids.includes(id)));if(u)k=ukey(sc,u.pt)}M.set(r,k)}return M}
  // put the strip k where the Sequencer has it among the strips already on day d; the others stay where they are
  function settle(k,d,item){const rows=BOARD[d]=BOARD[d]||freshDay(),at=shotDay(),R=runs();if(!item){const i=rows.findIndex(r=>r.t==='STRIP'&&rkey(r)===k);if(i<0)return;item=rows.splice(i,1)[0]}
    const M=keyMap(d,at,R),L=seqOrder(d),n=L.indexOf(k);let i=-1;const where=q=>rows.findIndex(r=>r.t==='STRIP'&&M.get(r)===q);
    for(let j=n-1;j>=0&&i<0;j--){const w=where(L[j]);if(w<0)continue;i=w+1;const Q=(SEQ.days[d]||{}).rows||[],on=q=>r=>r.scn!=null?ukey(String(r.scn))===q:r.t==='SHOT'&&SEQ.shots[r.id]&&(R[String(SEQ.shots[r.id].sc)]||[]).some(u=>u.ids.includes(r.id)&&ukey(String(SEQ.shots[r.id].sc),u.pt)===q);
        // past a meal or a move that stands between the two in the Sequencer
        const a=Q.map(on(L[j])).lastIndexOf(true),b=Q.findIndex(on(k)),T=a>=0&&b>a?Q.slice(a,b).filter(r=>r.t==='BAN'&&r.scn==null&&r.bt).map(r=>r.bt):[];while(rows[i]&&rows[i].t!=='STRIP'&&!fixedEnd(rows[i])&&T.includes(rows[i].t))i++}
    if(i<0&&n>=0)for(let j=n+1;j<L.length&&i<0;j++){const w=where(L[j]);if(w>=0)i=w}
    if(i<0){i=rows.findIndex(r=>r.t==='WRAP');if(i<0)i=rows.findIndex(r=>r.t==='END');if(i<0)i=rows.length}
    rows.splice(i,0,item)}
  // give the Schedule one scene as the Sequencer has it
  function give(x){const sc=x.sc,at=shotDay(),R=runs(),U=R[sc]||[],P=strips(sc);
    for(const d in SEQ.days)for(const r of SEQ.days[d].rows||[])if(r.scn!=null&&String(r.scn)===sc&&r.mv!=null){const o=SEQ.days[r.mv];if(o&&o.nos){o.nos=o.nos.filter(q=>String(q)!==sc);if(!o.nos.length)delete o.nos}delete r.mv;for(const b in BOARD)BOARD[b]=BOARD[b].filter(q=>!(q.t==='STRIP'&&String(q.sc)===sc));BONE=BONE.filter(q=>String(q)!==sc);settle(sc,d,{t:'STRIP',sc});SEQ.base[sc]=String(d);return}
    if(!U.length){if(P.length>1){const keep=P[0][1];for(const [d,r] of P){const i=BOARD[d].indexOf(r);if(r===keep)BOARD[d][i]={t:'STRIP',sc:r.sc};else BOARD[d].splice(i,1)}SEQ.base[sc]=P[0][0]}return}
    const many=U.length>1,free=P.slice(),out=[];
    // a strip that keeps its day keeps its place; one with the same shots keeps its own pages and number too
    for(const u of U){const n=([d,r])=>d===u.d?1+(r.ids||[]).filter(id=>u.ids.includes(id)).length:0;free.sort((a,b)=>n(b)-n(a));const f=free.length&&n(free[0])?free.shift():null,r=f&&f[1],full=r&&r.pt&&sig(new Set((r.ids||[]).filter(id=>at[id])))===sig(new Set(u.ids));
      const item=many?Object.assign(full?Object.assign({},r):{t:'STRIP',sc:r?r.sc:sc},{pt:u.pt,n:U.length,ids:u.ids.slice()}):{t:'STRIP',sc:r?r.sc:sc};if(many)delete item.jn;out.push([u,item,f])}
    for(const [d,r] of free){const i=BOARD[d].indexOf(r);if(i>=0)BOARD[d].splice(i,1)}BONE=BONE.filter(q=>String(q)!==sc);
    for(const [,item,f] of out)if(f)BOARD[f[0]][BOARD[f[0]].indexOf(f[1])]=item;for(const [u,item,f] of out)if(!f)settle(ukey(sc,u.pt),u.d,item);
    SEQ.base[sc]=U[0].d}
  // the Schedule brought to what the Sequencer has: one day (with every day its scenes touch), or all of them
  function bring(d){const L=due().filter(x=>d==null||x.ds.includes(String(d)));if(!L.length)return null;const scs=new Set();for(const x of L)if(x.kind!=='order'&&!scs.has(x.sc)){scs.add(x.sc);give(x)}GroveCache.gen++;refresh();
    // the scenes that went to another day are in their place there; the rest of that day waits for its own update
    for(const k of d==null?Object.keys(SEQ.days):[String(d)])reorder(k,true);for(const x of L)if(x.kind!=='order')for(const k of x.ds)if(d!=null&&k!==String(d)&&BOARD[k])for(const [b,r] of strips(x.sc))if(b===k)settle(rkey(r),k);GroveCache.gen++;return L}
  // parts that match keep their place; their numbers and shots are brought up to date
  function refresh(){const R=runs(),at=shotDay(),done=new Set();for(const d in BOARD)for(const r of BOARD[d]){const sc=String(r.sc);if(r.t!=='STRIP'||!r.pt||done.has(sc))continue;done.add(sc);const P=strips(sc),U=R[sc]||[],M=same(P,U,at);if(!M)continue;
      M.forEach((u,i)=>{const q=P[i][1];if(q.pt!==u.pt)q.pt=u.pt;if(q.n!==U.length)q.n=U.length;if((q.ids||[]).join()!==u.ids.join())q.ids=u.ids.slice();if(q.jn)delete q.jn;(SEQ.bp=SEQ.bp||{})[ukey(sc,u.pt)]=u.d});SEQ.base[sc]=U[0].d}}
  const isSplit=sc=>{for(const d in BOARD)if(BOARD[d].some(r=>r.t==='STRIP'&&r.pt&&String(r.sc)===String(sc)))return true;return false};
  function reorder(d,quiet){const rows=BOARD[d];if(!rows)return null;const onDay=new Set(rows.filter(r=>r.t==='STRIP').map(rkey));const want=seqOrder(d).filter(k=>onDay.has(k));if(want.length<2)return null;
    const slots=[];rows.forEach((r,i)=>{if(r.t==='STRIP'&&want.includes(rkey(r)))slots.push(i)});const have=slots.map(i=>rkey(rows[i]));
    if(have.length!==want.length||have.join('|')===want.join('|'))return null;const k=have.findIndex((x,i)=>x!==want[i]);const moved=want[k],beforeOf=have[k];
    const items=Object.fromEntries(slots.map(i=>[rkey(rows[i]),rows[i]]));slots.forEach((i,j)=>rows[i]=items[want[j]]);
    return quiet?null:`${ulabel(moved)} moved before ${ulabel(beforeOf)} on Day ${d}`}

  // ---------- Sequencer → Schedule: when she says so
  function update(d){if(!canSched()||!due().length)return;if(window.GroveShots&&GroveShots.saved)GroveShots.saved(()=>update_(d));else update_(d)}
  function update_(d){st();const snap={B:clone(BOARD),O:clone(BONE),base:clone(SEQ.base),bp:clone(SEQ.bp||{})},L=bring(d);if(!L)return;
    log(`${d==null?`Days ${[...new Set(L.flatMap(x=>x.ds))].sort((a,b)=>a-b).join(', ')}`:`Day ${d}`} Updated: ${L.map(x=>x.t).join(' · ')}`,snap,{all:1});seqFlowSeen();render();if(typeof toast==='function')toast('Schedule Updated. ⌘Z undoes it.',2600)}
  // the moves waiting here from the Schedule and the changes waiting for it. d = one day only
  function count(d){if(typeof SEQ==='undefined'||!SEQ||!SEQ.days||SCN||!canSeq())return 0;const I=SEQ.base&&SEQ.wait&&SEQ.inc&&SEQ.sent?incoming(false):[];
    return I.filter(x=>d==null||String(x.from)===String(d)||String(x.to)===String(d)).length+(d==null?0:due().filter(x=>x.ds.includes(String(d))).length)}
  // days the shoot has reached: their call sheets go by what is really being shot
  const past=d=>{try{if(window.GroveFix&&GroveFix.shot(d))return true;const h=H(),r=h&&h.get('live~'+d);return !!(r&&r.d&&Object.keys(r.d.st||{}).length)}catch(x){return false}};
  // Call Sheets and Travel, while changes wait: fn runs with the shots in the Schedule's order
  let inHeld=0;const heldDays=GroveCache.once(()=>{const L=due();if(!L.length||!window.seqHeld)return null;const g=GroveCache.gen;inHeld=1;GroveCache.gen=g+Math.random();/* past() reads a day's call sheet itself */
    try{const ds=[...new Set(L.flatMap(x=>x.ds))].map(Number).filter(d=>!past(d));if(!ds.length)return null;return seqHeld(typeof dayBoard==='function'?dayBoard():BOARD,ds,past)}finally{inHeld=0;GroveCache.gen=g}});
  function held(fn){if(inHeld||typeof SEQ==='undefined'||!SEQ)return fn();let D=null;try{D=heldDays()}catch(x){console.error(x)}if(!D)return fn();const was=SEQ.days,g=GroveCache.gen;inHeld=1;SEQ.days=D;GroveCache.gen=g+Math.random();try{return fn()}finally{inHeld=0;SEQ.days=was;GroveCache.gen=g}}
  /* once per draw: what the two tools have the same is brought up to date. The very first time, the Schedule is brought in line with shots
     that were already there (e.g. the sample). lastP and lastO are still written: a page left open on the version before won't move the
     Schedule for something it has already seen */
  function keep(){if(!canSeq()||!canSched()||SCN)return false;const P=placement(),b=JSON.stringify(BOARD);if(SEQ.lastSplit===undefined){bring(null)}
    SEQ.lastP={};for(const sc in P)SEQ.lastP[sc]=sig(P[sc]);SEQ.lastO={};for(const d in SEQ.days)SEQ.lastO[d]=seqOrder(d).join('|');refresh();
    {const R=runs(),was=new Set();for(const d in BOARD)for(const r of BOARD[d])if(r.t==='STRIP'&&r.pt)was.add(String(r.sc));SEQ.lastSplit=JSON.stringify(Object.keys(R).filter(sc=>R[sc].length>1||was.has(sc)).sort().map(sc=>[sc,R[sc].map(u=>[u.d,u.ids])]))}
    return JSON.stringify(BOARD)!==b}
  function log(text,snap,keep){const h=H();if(h)h.note('base',text+' (from the Sequencer)');SEQ.sent.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),at:Date.now(),text,snap,keep});SEQ.sent=SEQ.sent.slice(0,12)}
  function undo(id){const x=(SEQ.sent||[]).find(y=>y.id===id);if(!x)return;BOARD=x.snap.B;BONE=x.snap.O;
    if(x.keep.all){SEQ.base=x.snap.base;SEQ.bp=x.snap.bp}else if(x.keep.sc)SEQ.base[x.keep.sc]=x.snap.base!=null?x.snap.base:bday(x.keep.sc);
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
  function after(){ensure();const t=tool();const put=()=>{try{if(SEQ&&$('main'))dueUI($('main'))}catch(x){console.error(x)}};if(t!=='call')put();else queueMicrotask(put);/* Call Sheets and Travel draw their page after this */if(t!=='seq'&&t!=='sched'){const b=$('gsqBack');if(b)b.remove();return}
    const main=$('main');if(!main||!SEQ)return;
    if(t==='sched'){drawBack();if(page!=='Schedule'||schTab!=='Board')return;
      // scenes the Sequencer hasn't taken yet
      for(const k of Object.keys(waits())){const r=main.querySelector(`tr.strip[data-sc="${CSS.escape(k)}"] td.scn`);if(r&&!r.querySelector('.gsq-not'))r.insertAdjacentHTML('beforeend','<span class="gsq-not">Not in the Sequencer yet</span>')}
      const L=(SEQ.sent||[]).slice(0,6);if(L.length){const bar=main.querySelector('.boardbar');if(bar&&!main.querySelector('.gsq-upd'))bar.insertAdjacentHTML('afterend',`<details class="gsq-upd"><summary>Updated from the Sequencer · ${L.length}</summary>${L.map(x=>`<div class="u"><span>${e(x.text)} · ${e(when(x.at))}</span>${canSched()?`<button type="button" data-q="undo" data-id="${e(x.id)}">Undo</button>`:''}</div>`).join('')}</details>`)}
      return}
    const write=canSeq();const I=incoming(write);if(write&&keep()){seqFlowSeen();saveSoon()}
    if(!['Shot List','Day Shooting Order','Lighting Plan','Priorities','Scene Totals'].includes(page))return;
    const now=I.filter(x=>!x.wait),wait=I.filter(x=>x.wait);
    const cards=now.map(x=>{let rows=[];try{rows=impact(x)}catch(er){console.error(er);rows=[['SEQUENCER',seqLines(x)]]}
      return GroveChange.card({src:'SCHEDULE · MOVED',who:[x.w.by?String(x.w.by).toUpperCase():'',x.w.at?GroveChange.when(x.w.at).toUpperCase():''].filter(Boolean).join(', '),title:titleOf(x),rows,btns:btnList(x)})}).join('');
    const ph=main.querySelector('.ph1');if(cards){const box=document.createElement('div');box.className='gsq-in';box.innerHTML=cards;if(ph)ph.after(box);else main.prepend(box)}
    {// full-width bars above the table (no side column squeezing the shooting order): Waiting opens, Sent stays folded
      const dso=page==='Day Shooting Order',sent=dso?(SEQ.sent||[]).slice(0,8):[];const bar=dso?main.querySelector('.sqbar'):main.querySelector('.gsq-in')||ph;
      if(bar&&(wait.length||sent.length)){let h='';
        if(wait.length)h+=`<details class="gsq-upd" open><summary>Waiting from the Schedule · ${wait.length}</summary>${wait.map(x=>`<div class="u w"><span><b>${e(x.lab||'Sc '+x.sc)} → ${e(x.to==='bone'?'unscheduled':'Day '+x.to)}</b> · From the Schedule${x.w.by?' · '+e(x.w.by):''}${x.w.at?' · '+e(when(x.w.at)):''}</span>${btns(x,true)}</div>`).join('')}</details>`;
        if(sent.length)h+=`<details class="gsq-upd gsq-sent"><summary>Sent to the Schedule · ${sent.length}</summary>${sent.map(x=>`<div class="u"><span>${e(x.text)} · ${e(when(x.at))}</span>${canSched()?`<button type="button" data-q="undo" data-id="${e(x.id)}">Undo</button>`:''}</div>`).join('')}</details>`;
        bar.insertAdjacentHTML('afterend',h);}}}
  document.addEventListener('click',ev=>{const b=ev.target.closest('[data-q]');if(!b||!b.closest('#main'))return;const q=b.dataset.q,sc=b.dataset.sc;
    if(q==='acc')accept(sc);else if(q==='den')deny(sc);else if(q==='ign')ignore(sc);else if(q==='opn')reopen(sc);else if(q==='rev')review(sc);else if(q==='undo')undo(b.dataset.id);else if(q==='upd')update(b.dataset.d||null);else if(q==='cmp')compare(+b.dataset.d);else if(q==='go'){GroveShell.tool('seq','Day Shooting Order');seqDay=+b.dataset.d;render()}});

  // ---------- what waits for the Schedule: on the shooting order's day, on the Board, on a day's call sheet, and as marks in Split View
  const li=L=>`<ul>${L.map(x=>`<li>${e(x.t)}</li>`).join('')}</ul>`;
  function compare(d){seqDay=d;if(page==='Schedule')selDay=null;splOpen(page==='Schedule'?'Schedule':'Day Shooting Order',page==='Schedule'?'Day Shooting Order':'Schedule');}
  function dueUI(main){const t=tool();if(!['sched','seq','call'].includes(t))return;const sd=canSched(),spl=main.querySelector('.spl'),L=due(),sheet=page==='Days'||spl&&main.querySelector('.spl-p[data-pg="Days"]');
    // a day's call sheet or travel plan with changes waiting says so
    if(!main.querySelector('.gsq-cs')&&L.length){const trv=t==='call'&&page==='Travel',d=trv?(window.GroveTravel&&GroveTravel.getDay?GroveTravel.getDay():null):sheet&&window.GroveCall&&GroveCall.getDay?GroveCall.getDay():null,h=(spl?main.querySelector('.spl-p[data-pg="Days"]')||main:main).querySelector('h1');
      if(h&&d!=null&&!past(d)&&L.some(x=>x.ds.includes(String(d)))&&!(spl&&main.querySelector('.spl-p[data-pg="Day Shooting Order"]')))h.parentElement.insertAdjacentHTML('afterend',`<div class="gsq-due gsq-cs"><div class="h"><b>Day ${d} Has Changes Waiting in the Sequencer</b><button type="button" data-q="go" data-d="${d}">Review</button></div></div>`)}
    if(t==='call'&&!spl)return;
    if(!L.length)return;const days=[...new Set(L.flatMap(x=>x.ds))].filter(d=>DAYS[d]).sort((a,b)=>a-b);
    const dso=page==='Day Shooting Order'||spl&&main.querySelector('.spl-p[data-pg="Day Shooting Order"]'),bar=dso&&(spl?main.querySelector('.spl-p[data-pg="Day Shooting Order"]'):main).querySelector('.sqbar');
    if(bar){const M=L.filter(x=>x.ds.includes(String(seqDay)));if(M.length&&!main.querySelector('.gsq-due:not(.gsq-cs)'))bar.insertAdjacentHTML('afterend',`<div class="gsq-due" role="region" aria-label="Changes for the Schedule"><div class="h"><b>Changes for the Schedule · Day ${seqDay}</b>${spl||!window.splOpen?'':`<button type="button" data-q="cmp" data-d="${seqDay}">Compare</button>`}${sd?`${days.length>1?'<button type="button" data-q="upd">Update All Days</button>':''}<button type="button" class="a" data-q="upd" data-d="${seqDay}">Update Schedule</button>`:''}</div>${li(M)}</div>`)}
    const sp=spl?main.querySelector('.spl-p[data-pg="Schedule"]'):page==='Schedule'?main:null;if(!sp||schTab!=='Board')return;const bb=sp.querySelector('.boardbar');
    if(bb&&!bar&&!sp.querySelector('.gsq-due'))bb.insertAdjacentHTML('afterend',`<div class="gsq-due" role="region" aria-label="Changes in the Sequencer"><div class="h"><b>Changes in the Sequencer</b>${sd&&days.length>1?'<button type="button" data-q="upd">Update All Days</button>':''}</div>${days.map(d=>`<div class="r"><b>Day ${d}</b>${li(L.filter(x=>x.ds.includes(d)))}${spl||!window.splOpen?'':`<button type="button" data-q="cmp" data-d="${d}">Compare</button>`}${sd?`<button type="button" class="a" data-q="upd" data-d="${d}">Update Schedule</button>`:''}</div>`).join('')}</div>`);
    if(spl&&!sp.querySelector('.gsq-mk'))for(const tr of sp.querySelectorAll('tr.strip')){const r=(BOARD[tr.dataset.d]||[])[tr.dataset.i],sc=tr.dataset.sc,x=L.find(x=>x.sc===sc&&(x.kind!=='order'||!r||!x.k.includes('#')||markKey(tr.dataset.d,r)===x.k));if(!x)continue;const c=tr.querySelector('.syn2')||tr.querySelector('.set');if(c)c.insertAdjacentHTML('afterend',`<span class="gsq-mk" title="${e(x.t)}">Sequencer: ${e(x.m)}</span>`)}}
  const markKey=(d,r)=>keyMap(d,shotDay(),runs()).get(r);
  {const _r=render;render=function(){_r();try{after()}catch(x){console.error(x)}}}
  // a scene with no shots yet, dragged to another day in the Shooting Order: the scene moves on the Schedule
  const canMoveScene=sc=>canSeq()&&!!S[sc]&&!isSplit(sc)&&bday(sc)!=='bone';
  // mv on its row = the day the Schedule has it on, until the Schedule is updated
  function moveScene(sc,d){sc=String(sc);d=String(d);if(!canMoveScene(sc))return false;st();const home=bday(sc);let had=null,row=null;for(const k in SEQ.days)SEQ.days[k].rows=(SEQ.days[k].rows||[]).filter(r=>{if(r.scn!=null&&String(r.scn)===sc){had=k;row=r;return false}return true});if(had===d){return false}
    const H=seqDayOf(+home);if(d===home){if(H.nos){H.nos=H.nos.filter(x=>String(x)!==sc);if(!H.nos.length)delete H.nos}return true}
    H.nos=[...new Set([...(H.nos||[]).map(String),sc])];const T=seqDayOf(+d);if(T.nos){T.nos=T.nos.filter(x=>String(x)!==sc);if(!T.nos.length)delete T.nos}
    seqByMeal(+d,[Object.assign({t:'BAN',scn:sc,label:'Sc '+sc,min:0},row||{},{mv:home})]);return true}
  // the Schedule brought in step without drawing the page (typing in the Shot List)
  function sync(){if(!canSeq()||SCN)return;incoming(true);if(keep())seqFlowSeen()}
  window.GroveSeqSync={paint:()=>{ensure();const m=$('main');if(m&&SEQ)try{dueUI(m)}catch(x){console.error(x)}},count,due,update,held,waits,agreed,incoming,accept,deny,ignore,review,undo,impact,moveScene,canMoveScene,sync};
})();
