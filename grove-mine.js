/* The Grove · your own view choices on a production (P13, fix-1 2.5, Dec 21).
   Closing a box, hiding a column, picking a layout or a delivery card changes only YOUR view: it is saved in your own
   account for that production (users/{uid}/grove/pl_<production id>, field `v`), so it follows you from laptop to phone
   and never changes a teammate's screen. Shared lists stay with the film.
     v = { sched:{layout,layouts,lyMig1,boneClosed,brkOpen,pr,dayFold,sugX},  seq:{lay,pr,pwrPrint},
           bb:{shut,gopen,sopen,secs,adv},  deliv:{sel},  sug:{<scene>:1 closed} }
   GroveMine.get(pid,k) → the saved value (or undefined); GroveMine.put(pid,k,v) saves it (a moment later, one write).
   Opening a tool writes nothing: a tool only puts a value back when it differs from what it read. */
(function(){
  'use strict';
  const C={},T={},PEND={};
  const clone=o=>o==null?o:JSON.parse(JSON.stringify(o));
  const D=()=>window.GroveData;
  const ready=()=>!D()||!D().personalReady||D().personalReady();
  let waiting=null;
  // the account store isn't read yet (a page refreshed inside a tool): choices made meanwhile wait, then go on top of what's saved
  function whenReady(){if(waiting||!D()||!D().personal)return;waiting=D().personal().then(()=>{waiting=null;
    for(const pid of Object.keys(PEND)){const p=PEND[pid];delete PEND[pid];delete C[pid];const o=all(pid);Object.assign(o,p);if(window.GroveCache)GroveCache.bump();flush(pid)}
    if(window.GroveBoard&&GroveBoard.refresh)try{GroveBoard.refresh()}catch(x){}},()=>{waiting=null})}
  function all(pid){if(!pid)return {};if(C[pid])return C[pid];if(!ready()){whenReady();return PEND[pid]||(PEND[pid]={})}
    let v=null;try{v=(D().getPersonal(pid)||{}).v}catch(x){}C[pid]=v&&typeof v==='object'?clone(v):{};return C[pid]}
  function get(pid,k){const v=all(pid)[k];return v===undefined?undefined:clone(v)}
  function put(pid,k,v){if(!pid)return;const o=all(pid);const j=JSON.stringify(v);if(JSON.stringify(o[k])===j)return;if(v===undefined)delete o[k];else o[k]=JSON.parse(j);if(window.GroveCache)GroveCache.bump();
    clearTimeout(T[pid]);T[pid]=setTimeout(()=>flush(pid),350)}
  function flush(pid){clearTimeout(T[pid]);delete T[pid];if(!ready()||PEND[pid]){whenReady();return}try{if(D()&&D().putPersonal)D().putPersonal(pid,'v',clone(all(pid)))}catch(x){}}
  // the account store arrived after a tool read this production: start again from what's saved
  function reset(pid){if(window.GroveCache)GroveCache.bump();if(pid){if(!PEND[pid])delete C[pid]}else Object.keys(C).forEach(k=>delete C[k])}
  window.addEventListener('pagehide',()=>Object.keys(T).forEach(flush));
  window.GroveMine={get,put,flush,reset,_all:all};
})();
