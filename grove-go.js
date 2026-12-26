/* The Grove · one home for each fact, and the way to it (fix-1 1.8, agreed with Arsh Dhillon Dec 20).
   Wherever a fact only shows, clicking it opens its home at that exact field; the header's back button returns.
   GroveGo.to(tool, page, sel, o)  opens the tool's page, applies o (the day, a tab, what's picked), then puts the
     cursor in the field `sel` (a CSS selector, tried for 3 s while the page draws) and marks it for a moment.
     o: {day} Call Sheets' day · {tday} Travel's day · {tab} Call Sheets' tab · {selDay} / {selB} / {selSc} the Schedule's
     panel · {seqDay} the Sequencer's day · {run} a function name with its arguments, run after the page opens.
   GroveGo.fact(text, dest)  the HTML for a fact that only shows here: its words as a button that goes to its home.
   The back button: GroveShell's own chip covers a jump to another tool; a jump inside one tool (Days → Travel) is kept
   here, so the same chip appears and brings back the page, the day, the tab and the panel that were open.
   GroveGo.view(tool, name, get, set)  HB10 (Dec 25): each file gives its own inner state here (its open tab, day, what's picked).
     It's kept per production, in this tab and on this device, and put back after a refresh, when the site is opened again and by
     Where You Left Off, with the page's scroll. A day or scene that's gone since is left out; a state that no longer draws is dropped. */
(function(){
  'use strict';
  let ret=null;
  const g=n=>{try{return eval(n)}catch(x){return undefined}};
  function snap(){return {schTab:g('schTab'),calSel:g('calSel'),elTab:g('elTab'),locSel:g('locSel'),castSel:g('castSel'),elSel:g('elSel'),t:window.GroveBoard&&GroveBoard.tool(),p:g('page'),selDay:g('selDay'),selB:g('selB'),selSc:g('selSc'),seqDay:g('seqDay'),
    day:window.GroveCall&&GroveCall.getDay?GroveCall.getDay():null,tday:window.GroveTravel&&GroveTravel.getDay?GroveTravel.getDay():null,tab:window.GroveCall&&GroveCall.getTab?GroveCall.getTab():null,os:window.GroveOnset&&GroveOnset.state?GroveOnset.state():null,lvDay:window.GroveLive&&GroveLive.getDay?GroveLive.getDay():null,cst:window.GroveCast&&GroveCast.state?GroveCast.state():null,pps:window.GrovePeople&&GrovePeople.state?GrovePeople.state():null,scs:window.GroveScout&&GroveScout.state?GroveScout.state():null,dside:window.GroveDPR&&GroveDPR.getSide?GroveDPR.getSide():null,dday:window.GroveDPR&&GroveDPR.getDay?GroveDPR.getDay():null,y:scrollY()}}
  const scrollY=()=>{const m=document.scrollingElement;return m?m.scrollTop:0};
  function apply(o){
    if('selDay' in o||'selB' in o||'selSc' in o){try{selDay=o.selDay??null;selB=o.selB??null;selSc=o.selSc??null}catch(x){}}
    if(o.schTab){try{schTab=o.schTab}catch(x){}}
    for(const k of ['elTab','locSel','castSel','elSel','calSel'])if(k in o){try{eval(k+'=o[k]')}catch(x){}}
    if(o.seqDay!=null){try{seqDay=+o.seqDay}catch(x){}}
    if(o.day!=null&&window.GroveCall)GroveCall.setDay(o.day);
    if(o.tab&&window.GroveCall&&GroveCall.setTab)GroveCall.setTab(o.tab);
    if(o.tday!=null&&window.GroveTravel&&GroveTravel.setDay)GroveTravel.setDay(o.tday);
    if(o.lvDay!=null&&window.GroveLive&&GroveLive.getDay)try{GroveLive.day(o.lvDay)}catch(x){}
    if(o.cst&&window.GroveCast&&GroveCast.restore)GroveCast.restore(o.cst);
    if(o.pps&&window.GrovePeople&&GrovePeople.restore)GrovePeople.restore(o.pps);
    if(o.scs&&window.GroveScout&&GroveScout.restore)GroveScout.restore(o.scs);
    if(o.dday!=null&&window.GroveDPR)try{GroveDPR.day(o.dday)}catch(x){}
    if(o.dside&&window.GroveDPR)try{GroveDPR.side(o.dside)}catch(x){}
    if(o.os&&window.GroveOnset&&GroveOnset.restore)GroveOnset.restore(o.os);
    if(o.run){const [f,...a]=o.run;const fn=f.split('.').reduce((x,k)=>x&&x[k],window);if(typeof fn==='function')try{fn(...a)}catch(x){}}}
  // "selector|words": the first match whose row or label holds the words
  function find(sel){if(!sel)return null;const [q,w]=sel.split('|');let L;try{L=[...document.querySelectorAll(q)]}catch(x){return null}
    if(!w)return L.find(x=>x.offsetParent!==null)||L[0]||null;const W=w.toLowerCase();
    return L.find(x=>((x.value||'')+' '+((x.closest('.f,.cs-f,.gp-f,label,tr,.jb-ml')||x).textContent||'')).toLowerCase().includes(W))||null}
  function mark(sel){let n=0;const t=setInterval(()=>{const el=find(sel);if(el||++n>30){clearInterval(t);if(!el)return;
      for(let dt=el.closest('details:not([open])');dt;dt=dt.parentElement&&dt.parentElement.closest('details:not([open])'))dt.open=true;
      el.scrollIntoView({block:'center'});const f=el.matches('input,select,textarea,button')?el:el.querySelector('input,select,textarea,button');
      if(f)f.focus({preventScroll:true});el.classList.add('ggo-on');setTimeout(()=>el.classList.remove('ggo-on'),1600)}},100)}
  // from Settings (not a tool): back reopens Settings at the same place
  const inSettings=()=>!!document.getElementById('gs_days');
  function to(tool,page,sel,o={}){const s=snap();if(!s.t){if(!inSettings())return;s.set=true;s.y=scrollY()}s.to=tool;ret=s;
    if(o.schTab){try{schTab=o.schTab}catch(x){}}GroveShell.tool(tool,page);apply(o);if(typeof render==='function')render();mark(sel)}
  // the shell asks: a jump inside one tool to go back from
  function back(){if(!live())return false;const s=ret;ret=null;if(s.set){GroveTeam.settings();setTimeout(()=>{const m=document.scrollingElement;if(m)m.scrollTop=s.y},120);return true}GroveShell.tool(s.t,s.p);apply(s);if(typeof render==='function')render();
    setTimeout(()=>{const m=document.scrollingElement;if(m)m.scrollTop=s.y},60);return true}
  // a jump only counts while its tool is still open: going elsewhere by hand forgets it
  const live=()=>{if(!ret)return null;if(!window.GroveBoard||!GroveBoard.tool())return null;if(ret.to&&GroveBoard.tool()!==ret.to){ret=null;return null}return ret};
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // a fact that only shows: click it to go to its home
  function fact(text,dest,cls){return `<button type="button" class="ggo ${cls||''}" title="${esc(dest.title||'')}" onclick='GroveGo.to(${esc(JSON.stringify(dest.t))},${esc(JSON.stringify(dest.p))},${esc(JSON.stringify(dest.f||''))},${esc(JSON.stringify(dest.o||{}))})'>${text}</button>`}
  const st=document.createElement('style');st.textContent=`.ggo{background:none;border:0;padding:0;margin:0;font:inherit;color:inherit;text-align:inherit;cursor:pointer;text-decoration:underline;text-decoration-color:#bd5103;text-decoration-thickness:1.5px;text-underline-offset:3px}
.ggo:hover{color:#bd5103}.ggo:focus-visible{outline:2px solid #bd5103;outline-offset:2px}
.ggo-on{outline:3px solid #bd5103!important;outline-offset:2px;transition:outline-color .3s}`;document.head.appendChild(st);

  // ---------- HB10: where every tool was, kept across a refresh and a closed window
  const VW=[],KEY='g.view';let pend=null,saveT=0,dirty=false,moving=0;
  const GLOB={sched:'schTab doodCat calMonth calSel sumGrid dsDay sdView sdSet sdSel sdTab elCat elTab elSel castSel locSel selDay selB selSc',seq:'seqDay seqSel'};
  const shell=()=>window.GroveShell&&GroveShell.view?GroveShell.view():null,tl=()=>window.GroveBoard&&GroveBoard.tool()||null;
  function view(tool,name,get,set){VW.push({tool:tool.split(' '),name,get,set});
    // a file that runs a moment after its tool opened: its part is put back now
    if(pend&&pend.t===tl()&&tool.split(' ').includes(pend.t)&&pend.v&&pend.v[name]){const o=pend.v[name];delete pend.v[name];try{set(fit(o))}catch(x){}}}
  for(const t in GLOB)view(t,'g',()=>Object.fromEntries(GLOB[t].split(' ').map(k=>[k,g(k)])),o=>{for(const k of GLOB[t].split(' '))if(k in o){const v=o[k];try{eval(k+'=v')}catch(x){}}});
  const HAS={sdSel:'S',selSc:'S',castSel:'CAST',elSel:'EL',locSel:'LOCS'};
  function fit(o){const D=g('DAYS')||{},r={};for(const k in o){const v=o[k];if(v!=null&&/^(day|rDay|hday|tday|fday|selDay|seqDay|dsDay|whoD)$/.test(k)&&!(v in D))continue;
      if(v!=null&&HAS[k]&&g(HAS[k])&&typeof v!=='object'&&!(v in g(HAS[k])))continue;r[k]=v}return r}
  const boxes=()=>({s:document.getElementById('gShell'),m:document.getElementById('main'),w:document.scrollingElement});
  function shot(){const h=window.GroveShell&&GroveShell.handle();const v=shell();if(!h||!v||GroveShell.landing()||window.GroveAlone&&GroveAlone.on())return null;const B=boxes();const o={pid:h.id,view:v,y:{}};
    if(v==='tool'){o.t=tl();if(!o.t)return null;o.p=g('page');o.v={};for(const x of VW)if(x.tool.includes(o.t))try{o.v[x.name]=x.get()}catch(e){}}
    else if(v==='stage')o.k=GroveShell.stageOn();else if(v==='team'){const a=window.GroveTeam&&GroveTeam.here();o.k=a?a.tv+(a.who||a.doc||''):''}
    for(const k in B)if(B[k]&&B[k].scrollTop)o.y[k]=Math.round(B[k].scrollTop);return o}
  function read(S){try{return JSON.parse(S.getItem(KEY)||'null')}catch(x){return null}}
  function keep(){clearTimeout(saveT);saveT=0;if(!dirty||moving)return;dirty=false;const o=shot();if(!o)return;const j=JSON.stringify(o);if(j.length>20000)return;
    try{sessionStorage.setItem(KEY,j)}catch(x){}
    try{const L=read(localStorage)||{};o.at=Date.now();L[o.pid]=o;const ks=Object.keys(L).sort((a,b)=>(L[b].at||0)-(L[a].at||0));ks.slice(8).forEach(k=>delete L[k]);localStorage.setItem(KEY,JSON.stringify(L))}catch(x){}}
  const later=()=>{dirty=true;if(!saveT)saveT=setTimeout(keep,500)};
  for(const t of ['click','change','keyup','scroll'])addEventListener(t,later,true);
  addEventListener('pagehide',()=>{dirty=true;keep()});document.addEventListener('visibilitychange',()=>{if(document.hidden){dirty=true;keep()}});
  // what was kept for this production: this tab's own first (two windows can each be somewhere else), then the device's
  const kept=pid=>[read(sessionStorage),(read(localStorage)||{})[pid]].filter(o=>o&&o.pid===pid);
  function last(pid){const o=kept(pid)[0];return o&&o.view==='tool'&&o.t?{tool:o.t,page:o.p}:null}
  function scrollBack(y){if(!y||!Object.keys(y).length)return;moving=1;let n=0,stop=false;const off=()=>{stop=true};const EV=['pointerdown','wheel','keydown','touchstart'];EV.forEach(t=>addEventListener(t,off,{capture:true,once:true}));
    const go=()=>{const B=boxes();let ok=true;if(!stop)for(const k in y){if(!B[k])continue;if(Math.abs(B[k].scrollTop-y[k])>2){B[k].scrollTop=y[k];if(Math.abs(B[k].scrollTop-y[k])>2)ok=false}}
      if(stop||ok&&n>3||++n>16){moving=0;EV.forEach(t=>removeEventListener(t,off,true));return}setTimeout(go,n<4?80:200)};go()}
  // the shell has opened the page it was on: the rest of it is put back
  function land(){const h=window.GroveShell&&GroveShell.handle();const v=shell();if(!h||!v)return;const L=kept(h.id).filter(o=>o.view===v);let o;
    if(v!=='tool'){const a=window.GroveTeam&&GroveTeam.here();const k=v==='stage'?GroveShell.stageOn():v==='team'&&a?a.tv+(a.who||a.doc||''):undefined;o=L.find(o=>o.k===k);if(o)scrollBack(o.y);return}
    o=L.find(o=>o.t===tl()&&o.p===g('page'));if(!o)return;const was=[];pend={t:o.t,v:Object.assign({},o.v)};
    for(const x of VW)if(x.tool.includes(o.t)&&pend.v[x.name]){try{was.push([x,x.get()]);x.set(fit(pend.v[x.name]))}catch(e){}delete pend.v[x.name]}
    try{render()}catch(e){console.warn('where it was',e);for(const [x,w] of was)try{x.set(w)}catch(z){}pend=null;try{render()}catch(z){}}
    scrollBack(o.y);setTimeout(()=>{pend=null},6000)}
  window.GroveGo={to,back,fact,ret:live,clear(){ret=null},view,land,last};
})();
