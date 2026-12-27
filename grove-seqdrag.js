/* The Grove · the Day Shooting Order: picking several shots and dragging (Arsh Dhillon, Dec 18).
   Picking works the way it does on the Schedule: click a row, ⇧click for a run, ⌘click to add or take off one (on a phone, tap
   rows). The bar at the bottom moves what is picked to another day; Escape clears it.
   Dragging is the Schedule's: an orange line where it will land, a label that follows the pointer, scrolling at the edges. Shots,
   scene rows and banners drag within the day or onto a day button; picked rows go together and keep their order. In a split, a
   shot's ⋮⋮ on the Shot List drags onto the order or a day, and shots drag onto a Light ID. Nothing is redrawn during a drag.
   Every move is one Undo step (GroveShots.saved). The moves themselves: seqPlace (grove-flow.js), GroveSeqSync.moveScene.
   A row's key: a shot's id, 'sc:13' for a scene row, 'ban:'+its place for a banner (dragged on its own only). */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const can=()=>{const h=H();return !!h&&h.canEdit(['seq'])&&!document.body.classList.contains('gro')};
  const main=()=>document.getElementById('main');
  const table=()=>{const m=main();return m&&m.querySelector('table.so')};
  const rowsOf=d=>SEQ.days[d]?SEQ.days[d].rows:[];
  const key=(r,i)=>r.t==='SHOT'?r.id:r.scn?'sc:'+r.scn:'ban:'+i;
  const keyAt=tr=>{const r=rowsOf(seqDay)[+tr.dataset.oi];return r?key(r,+tr.dataset.oi):null};
  const isShot=k=>!!SEQ.shots[k],isSc=k=>k.startsWith('sc:'),isBan=k=>k.startsWith('ban:');
  const nm=k=>isShot(k)?shotNm(SEQ.shots[k]):isSc(k)?'Sc '+k.slice(3):'';
  const say=t=>{if(typeof toast==='function')toast(t)};
  const undoTip=()=>matchMedia('(pointer:coarse)').matches?'':' ⌘Z undoes it.';
  const count=K=>{const a=K.filter(isShot).length,b=K.filter(isSc).length;return [a?`${a} shot${a===1?'':'s'}`:'',b?`${b} scene${b===1?'':'s'}`:''].filter(Boolean).join(', ')};

  // ---------- picking rows
  let SEL=[],anchor=null,onDay=null;
  const order=()=>rowsOf(seqDay).map(key).filter(k=>!isBan(k));
  function prune(){if(!table()||onDay!==seqDay){SEL=[];anchor=null;onDay=seqDay}if(SEL.length){const O=order();SEL=O.filter(k=>SEL.includes(k))}}
  function pick(k,ev){if(isBan(k))return;if(window.GroveShots&&GroveShots.unpick)GroveShots.unpick();const O=order();
    if(ev.shiftKey&&anchor&&O.includes(anchor)){let a=O.indexOf(anchor),b=O.indexOf(k);if(a>b)[a,b]=[b,a];SEL=O.filter((x,i)=>SEL.includes(x)||i>=a&&i<=b)}
    else if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.pointerType==='touch'){SEL=SEL.includes(k)?SEL.filter(x=>x!==k):O.filter(x=>x===k||SEL.includes(x));anchor=k}
    else{SEL=SEL.length===1&&SEL[0]===k?[]:[k];anchor=k}
    onDay=seqDay;paint()}
  const clear=()=>{SEL=[];anchor=null;paint()};
  function paint(){const t=table();if(t)for(const tr of t.querySelectorAll('tr[data-oi]'))tr.classList.toggle('ssel',SEL.includes(keyAt(tr)));bar()}
  function bar(){let b=document.getElementById('ssbar');const on=SEL.length&&table()&&can()&&table().getClientRects().length;document.body.classList.toggle('sspk',!!on);if(!SEL.length||!table()||!can()||!table().getClientRects().length){if(b)b.remove();return}
    if(!b){b=document.createElement('div');b.id='ssbar';b.setAttribute('role','group');b.setAttribute('aria-label','Picked shots');document.body.appendChild(b);
      b.addEventListener('change',ev=>{const d=+ev.target.value;if(d)toDay(SEL.slice(),d)});b.addEventListener('click',ev=>{if(ev.target.closest('button'))clear()})}
    const ks=Object.keys(DAYS).map(Number).sort((a,c)=>a-c).filter(k=>k!==seqDay);
    b.innerHTML=`<b>${count(SEL)} selected</b><span>${esc(SEL.map(nm).join(', '))}</span>${ks.length?`<select aria-label="Move to a day"><option value="">Move To…</option>${ks.map(k=>`<option value="${k}">Day ${k}${DAYS[k].date?' · '+esc(DAYS[k].date):''}</option>`).join('')}</select>`:''}<button type="button" class="btn">Clear</button>`}

  // ---------- moving
  const wrapAt=R=>{let w=-1;R.forEach((r,i)=>{if(r.t==='BAN'&&!r.scn&&seqKind(r)==='WRAP')w=i});return w};
  const ends=r=>r.t==='BAN'&&!r.scn&&/^(PREP|WRAP)$/.test(seqKind(r));
  // the places a drop can land: after crew call, before the wrap (crew call and the wrap themselves go anywhere)
  function limits(R,free){if(free)return [0,R.length];let lo=0;const p=R.findIndex(r=>r.t==='BAN'&&!r.scn&&seqKind(r)==='PREP');if(p>=0&&R.slice(0,p).every(r=>r.t==='BAN'&&!r.scn))lo=p+1;
    const w=wrapAt(R);const hi=w>=0&&R.slice(w).every(r=>r.t==='BAN'&&!r.scn)?w:R.length;return [Math.min(lo,hi),hi]}
  const changed=fn=>{GroveShots.saved(()=>{fn();render()})};
  // within the day (or from the Shot List onto it), before row number at
  function within(D,at){const d=seqDay,R=seqDayOf(d).rows;const mine=R.filter((r,i)=>D.ban?r===D.ban:D.keys.includes(key(r,i)));let b=at;while(b<R.length&&mine.includes(R[b]))b++;const before=R[b]||null;
    const ids=D.keys.filter(isShot);
    if(D.from==='order'){const rest=R.filter(r=>!mine.includes(r)),i=before?rest.indexOf(before):rest.length;const out=[...rest.slice(0,i),...mine,...rest.slice(i)];if(out.every((r,n)=>r===R[n]))return;
      changed(()=>{mine.forEach(r=>{delete r.au});seqDayOf(d).rows=out})}
    else changed(()=>seqPlace(ids,d,before))}
  // a banner on another day is hers; the Schedule's own one stays out of the day it left, and is the Schedule's again if it comes back
  function banTo(r,from,d){const A=seqDayOf(from);A.rows=A.rows.filter(x=>x!==r);if(r.bt){(A.nob=A.nob||[]).push({t:r.bt});r.was={d:from,bt:r.bt,bl:r.bl,bm:r.bm,bp:r.bp};delete r.bt;delete r.bl;delete r.bm;delete r.bp}
    const B=seqDayOf(d),w=r.was;if(w&&+w.d===+d){const j=(B.nob||[]).findIndex(x=>x.t===w.bt);if(j>=0){B.nob.splice(j,1);if(!B.nob.length)delete B.nob;r.bt=w.bt;r.bl=w.bl;r.bm=w.bm;r.bp=w.bp}delete r.was}
    const i=wrapAt(B.rows);B.rows.splice(i<0?B.rows.length:i,0,r)}
  function toDay(K,d,ban){const from=seqDay;if(+d===+from&&!K.every(isShot))return;K=K.filter(k=>isShot(k)||isSc(k)&&GroveSeqSync.canMoveScene(k.slice(3)));if(!ban&&!K.length)return;
    changed(()=>{if(ban)banTo(ban,from,d);const ids=K.filter(isShot);if(ids.length)seqPlace(ids,d);for(const k of K)if(isSc(k))GroveSeqSync.moveScene(k.slice(3),d);SEL=[];anchor=null});
    say(`${ban?ban.label:K.length===1?nm(K[0]):count(K)} moved to Day ${d}.${undoTip()}`)}
  function toLight(ids,L){ids=ids.filter(id=>SEQ.shots[id]&&SEQ.shots[id].light!==L);if(!ids.length)return;changed(()=>{for(const id of ids){const x=SEQ.shots[id];x.light=L;if(SEQ.noL)delete SEQ.noL[x.sc]}lpTakeGE(L,ids);if(ids.length===1)seqSel=ids[0]});
    say(ids.length===1?`${nm(ids[0])} is on Light ID ${L}`:`${ids.length} shots are on Light ID ${L}`)}

  // ---------- one drag, mouse or touch
  const INTER='button,a,input,select,textarea,label,b[onclick],.gne,.gcm-m,.sqpk,.sqtot,.sqx';
  let D=null,justDid=0;
  const pane=(el,pg)=>{const p=el&&el.closest&&el.closest('.spl-p');if(p)return p.dataset.pg===pg?p:null;return page===pg&&el&&el.closest&&el.closest('#main')&&!document.querySelector('#main .spl')?main():null};
  document.addEventListener('pointerdown',ev=>{if(D||ev.button!==0||!ev.isPrimary||!ev.target.closest)return;const t=ev.target;if(!can()||t.closest('.gcm-m'))return;
    const g=t.closest('.slgr');if(g){D={from:'list',keys:[g.dataset.shot],grip:1};ev.preventDefault()}
    else{const tr=t.closest('table.so tr[data-oi]');if(!tr)return;const grip=!!t.closest('.hdl');const mod=ev.shiftKey||ev.metaKey||ev.ctrlKey;if(!grip&&t.closest(INTER)&&!(mod&&t.closest('b[onclick]:not(.sqtot):not(.sqx)')))return;
      const k=keyAt(tr);if(!k)return;D={from:'order',keys:[k],grip,mod,tap:k};if(isBan(k))D.ban=rowsOf(seqDay)[+tr.dataset.oi]}
    D.x=D.x0=ev.clientX;D.y=D.y0=ev.clientY;D.touch=ev.pointerType==='touch';D.id=ev.pointerId;if(D.touch&&D.grip)try{t.releasePointerCapture(ev.pointerId)}catch(x){}});
  document.addEventListener('pointermove',ev=>{if(!D||ev.pointerId!==D.id)return;D.x=ev.clientX;D.y=ev.clientY;
    if(!D.on){if(Math.hypot(D.x-D.x0,D.y-D.y0)<(D.touch?7:4))return;if(D.touch&&!D.grip){D=null;return}begin()}aim()});
  document.addEventListener('pointerup',ev=>{if(!D||ev.pointerId!==D.id)return;const d=D;if(d.on){d.x=ev.clientX;d.y=ev.clientY;aim();end(true);return}D=null;if(d.tap){if(d.mod)justDid=Date.now();pick(d.tap,ev)}});
  document.addEventListener('pointercancel',ev=>{if(!D||ev.pointerId!==D.id)return;if(D.on)end(false);else D=null});
  // the click that ends a drag, or that picked a row, does nothing else
  window.addEventListener('click',ev=>{if(justDid&&Date.now()-justDid<80){ev.preventDefault();ev.stopImmediatePropagation()}justDid=0},true);
  document.addEventListener('dragstart',ev=>{if(D)ev.preventDefault()},true);
  window.addEventListener('blur',()=>{if(D&&D.on)end(false)});
  window.addEventListener('keydown',ev=>{if(ev.key!=='Escape')return;const stop=()=>{ev.preventDefault();ev.stopImmediatePropagation()};if(D&&D.on){stop();end(false);return}
    const a=document.activeElement;if(!SEL.length||!table()||a&&(/^(INPUT|TEXTAREA)$/.test(a.tagName))||document.querySelector('#gkHelp,#gkAsk,.modal,#mdl'))return;stop();clear()},true);

  function begin(){const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName))a.blur();
    if(D.from==='order'&&!D.ban){if(SEL.length>1&&SEL.includes(D.tap))D.keys=SEL.slice();else if(SEL.length)clear()}
    D.on=true;document.body.classList.add('sqd-on');try{getSelection().removeAllRanges()}catch(x){}
    const k=D.keys[0];let lab;if(D.ban)lab=D.ban.label;else if(D.keys.length>1)lab=`${count(D.keys)} · ${D.keys.map(nm).join(', ')}`;else if(isShot(k))lab=nm(k)+(SEQ.shots[k].act?' · '+SEQ.shots[k].act:'');else{const s=S[k.slice(3)]||{};lab=`${nm(k)} · ${s.set||''}`}
    const g=D.g=document.createElement('div');g.id='sqdg';g.textContent=lab;document.body.appendChild(g);dim()}
  function dim(){const t=table();if(t)for(const tr of t.querySelectorAll('tr[data-oi]')){const r=rowsOf(seqDay)[+tr.dataset.oi];tr.classList.toggle('sqd-me',D.from==='order'&&(D.ban?r===D.ban:D.keys.includes(keyAt(tr))))}
    if(D.from==='list'){const tr=main().querySelector(`table.sl tr[data-shot="${CSS.escape(D.keys[0])}"]`);if(tr)tr.classList.add('sqd-me')}}
  const unmark=()=>{document.querySelectorAll('.dropline,.sqday.over,.spl-drop').forEach(e=>e.classList.remove('dropline','dropafter','over','spl-drop'))};
  const other=()=>D.ban?!ends(D.ban):D.keys.some(k=>isShot(k)||isSc(k)&&GroveSeqSync.canMoveScene(k.slice(3)));
  // where it would land right now, and the mark that shows it
  function aim(){const g=D.g,w=g.offsetWidth,gh=g.offsetHeight;g.style.transform=`translate(${Math.max(4,Math.min(D.x+14,innerWidth-w-4))}px,${D.touch||D.y+14+gh>innerHeight?D.y-gh-(D.touch?18:8):D.y+10}px)`;
    unmark();D.to=null;const el=document.elementFromPoint(D.x,D.y);scrollAt(el);if(!el)return;
    const b=el.closest('.sqday[data-day]');if(b){const d=+b.dataset.day;if((d!==seqDay||D.from==='list')&&other()){b.classList.add('over');D.to={d}}return}
    const lp=pane(el,'Lighting Plan');if(lp){const tb=el.closest('tbody');const id=tb&&tb.querySelector('[data-cm^="light:"]');if(id&&D.keys.every(isShot)&&!D.ban){tb.classList.add('spl-drop');D.to={L:id.dataset.cm.slice(6)}}return}
    const p=pane(el,'Day Shooting Order');const t=table();if(!p||!t||!p.contains(t))return;const T=[...t.querySelectorAll('tr[data-oi]')];const top=t.getBoundingClientRect().top;if(D.y<top||el.closest('.sqbar,.sqdh,.gsq-upd,.gsq-in'))return;const R=rowsOf(seqDay);
    let at=R.length;for(const tr of T){const q=tr.getBoundingClientRect();if(D.y<q.top+q.height/2){at=+tr.dataset.oi;break}}
    const [lo,hi]=limits(R,D.ban&&ends(D.ban));at=Math.max(lo,Math.min(at,hi));D.to={at};
    const nx=T.find(tr=>+tr.dataset.oi>=at);if(nx)nx.classList.add('dropline');else if(T.length)T[T.length-1].classList.add('dropline','dropafter')}
  // scrolling while the pointer is held near the top or bottom of the side it is over
  function scroller(el){let p=el;while(p&&p!==document.body&&p!==document.documentElement){if(p.scrollHeight>p.clientHeight+1&&/(auto|scroll)/.test(getComputedStyle(p).overflowY))return p;p=p.parentElement}return document.scrollingElement}
  function scrollAt(el){let v=0,p=null;if(!(el&&el.closest('.sqday'))){const near=el&&el.closest('#main')?el:main();p=scroller(near);const r=p===document.scrollingElement?{top:0,bottom:innerHeight}:p.getBoundingClientRect();let a=Math.max(0,r.top);const b=Math.min(innerHeight,r.bottom),dy=p.querySelector('.sqdays');
      // the day buttons stay at the top: the scrolling band starts under them
      if(dy&&getComputedStyle(dy).position==='sticky'){const q=dy.getBoundingClientRect();if(q.top<a+24)a=Math.max(a,q.bottom-10)}v=D.y<a+70?-1:D.y>b-70?1:0;
      // picked up near an edge: nothing scrolls until the pointer heads for that edge or has been away from it
      if(!v)D.free=1;else if(!D.free&&(D.y-D.y0)*v<12)v=0}
    D.v=v;D.p=p;if(v&&!D.raf){let last=performance.now();const tick=now=>{if(!D||!D.on||!D.v){if(D)D.raf=0;return}const dt=Math.min(40,now-last);last=now;const y=D.p.scrollTop;D.p.scrollTop+=D.v*dt;D.raf=requestAnimationFrame(tick);if(D.p.scrollTop!==y)aim()};D.raf=requestAnimationFrame(tick)}}
  document.addEventListener('scroll',()=>{if(D&&D.on&&!D.v)aim()},true);
  function end(drop){const d=D;D=null;cancelAnimationFrame(d.raf);d.g.remove();unmark();document.body.classList.remove('sqd-on');document.querySelectorAll('.sqd-me').forEach(e=>e.classList.remove('sqd-me'));justDid=Date.now();
    const pend=d.pend;const n=draws;
    if(drop&&d.to){const ban=d.ban?rowsOf(seqDay).find(r=>r===d.ban)||rowsOf(seqDay).find(r=>JSON.stringify(r)===JSON.stringify(d.ban)):null;if(d.ban&&!ban){render();return}d.ban=ban;const ks=d.keys.filter(k=>!isBan(k));
      if(d.to.L)toLight(ks,d.to.L);else if(d.to.d)toDay(ks,d.to.d,ban);else within(d,d.to.at)}
    if(pend&&draws===n)render()}
  // a redraw asked for during a drag waits for the drop
  let draws=0;
  {const _r=render;render=function(){if(D&&D.on){D.pend=1;return}draws++;_r.apply(this,arguments);if(typeof PROD==='undefined'||!PROD||!SEQ){const b=document.getElementById('ssbar');if(b)b.remove();return}prune();paint()}}

  const css=`
  .sqt.so td{user-select:none;-webkit-user-select:none}.sqt.so input,.sqt.so textarea{user-select:text;-webkit-user-select:text}.sqt.so tr[data-oi]{cursor:default;scroll-margin:60px 0 24px}
  .hdl{touch-action:none;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;cursor:grab}
  .so tr.ssel td{box-shadow:inset 0 3px 0 #bd5103,inset 0 -3px 0 #bd5103}.so tr.ssel td:first-child{box-shadow:inset 0 3px 0 #bd5103,inset 0 -3px 0 #bd5103,inset 4px 0 0 #bd5103}
  .so tr.dropline td{box-shadow:inset 0 4px 0 #bd5103!important}.so tr.dropline.dropafter td{box-shadow:inset 0 -4px 0 #bd5103!important}
  .sqd-me{opacity:.35}body.sqd-on #ssbar{visibility:hidden}body.sqd-on,body.sqd-on *{cursor:grabbing!important;user-select:none!important;-webkit-user-select:none!important}
  #sqdg{position:fixed;left:0;top:0;z-index:120;pointer-events:none;background:#111;color:#fff;font:700 12px Lato,sans-serif;padding:6px 10px;box-shadow:0 6px 18px rgba(0,0,0,.3);max-width:min(340px,80vw);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;will-change:transform}
  #ssbar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:60;background:#111;color:#fff;display:flex;gap:10px;align-items:center;padding:10px 14px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:13px Lato,sans-serif;max-width:92vw;box-sizing:border-box}#ssbar b{white-space:nowrap}#ssbar span{max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}#ssbar select{font:700 13px Lato,sans-serif;color:#111;background:#fff;border:0;padding:5px 6px}#ssbar .btn{background:#fff;color:#111}
  .soscroll{margin-left:-40px;padding-left:40px}
  @media(pointer:coarse){.sqt.so td.hdl{width:40px;min-width:40px;font-size:18px;text-align:center;vertical-align:middle}}
  @media(max-width:700px){#ssbar{left:8px;right:8px;bottom:8px;transform:none;max-width:none;flex-wrap:wrap}#ssbar span{flex:1 1 100px}#ssbar select{flex:1 1 130px;font-size:16px;padding:8px 6px}#ssbar .btn{padding:8px 14px}body.sspk .main{padding-bottom:130px}.sqt.so tr[data-oi]{scroll-margin:10px 0 110px}}
  @media print{#ssbar,#sqdg{display:none!important}}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  /* the row new shots go after (rec 57): the picked rows' last one, else the row the cursor was last in; nothing = with the scene, or as
     seqPlace decides. Gives the row they go before */
  let curRow=null,curDay=null;document.addEventListener('focusin',ev=>{const tr=ev.target.closest&&ev.target.closest('table.so tr[data-oi]');if(tr){curRow=rowsOf(seqDay)[+tr.dataset.oi];curDay=seqDay}});
  function cursor(d){const R=rowsOf(d);let i=-1;if(+d===+onDay&&SEL.length)R.forEach((r,n)=>{if(SEL.includes(key(r,n)))i=n});if(i<0&&+curDay===+d&&curRow)i=R.indexOf(curRow);if(i<0)return undefined;const [,hi]=limits(R,false);return R[Math.min(i+1,hi)]||null}
  // what a key acts on: the picked rows, else the open shot, else the row the cursor is in
  function target(){if(!table()||!can())return [];if(SEL.length)return SEL.slice();if(typeof seqSel!=='undefined'&&seqSel&&rowsOf(seqDay).some(r=>r.id===seqSel))return [seqSel];const i=curRow&&+curDay===+seqDay?rowsOf(seqDay).indexOf(curRow):-1;const k=i>=0?key(curRow,i):null;return k&&!isBan(k)?[k]:[]}
  function step(dir,week){const K=target();if(!K.length)return false;const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b);const d=week?GroveSun.weekDay(seqDay,dir):ks[ks.indexOf(+seqDay)+dir];if(d==null)return true;toDay(K,d);return true}
  function ask(){const K=target();if(!K.length)return false;if(!SEL.length){SEL=K;anchor=K[0];onDay=seqDay;paint()}const s=document.querySelector('#ssbar select');if(s){s.focus();try{s.showPicker()}catch(x){}}return true}
  window.GroveSeqDrag={picked:()=>SEL.slice(),clear,cursor,step,ask};
})();
