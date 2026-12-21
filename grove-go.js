/* The Grove · one home for each fact, and the way to it (fix-1 1.8, agreed with Arsh Dhillon Dec 20).
   Wherever a fact only shows, clicking it opens its home at that exact field; the header's back button returns.
   GroveGo.to(tool, page, sel, o)  opens the tool's page, applies o (the day, a tab, what's picked), then puts the
     cursor in the field `sel` (a CSS selector, tried for 3 s while the page draws) and marks it for a moment.
     o: {day} Call Sheets' day · {tday} Travel's day · {tab} Call Sheets' tab · {selDay} / {selB} / {selSc} the Schedule's
     panel · {seqDay} the Sequencer's day · {run} a function name with its arguments, run after the page opens.
   GroveGo.fact(text, dest)  the HTML for a fact that only shows here: its words as a button that goes to its home.
   The back button: GroveShell's own chip covers a jump to another tool; a jump inside one tool (Days → Travel) is kept
   here, so the same chip appears and brings back the page, the day, the tab and the panel that were open. */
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
  window.GroveGo={to,back,fact,ret:live,clear(){ret=null}};
})();
