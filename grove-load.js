/* The Grove · tool files loaded when they are first needed (5.x speed, Dec 23).
   The page starts with the files every screen uses. Each tool's own file keeps its place in the line in index.html
   (GroveLoad.at('grove-wrap.js') where its script tag was) but runs only when its tool opens, or the moment anything
   asks for something it defines (window.GroveWrap, or a function it adds to). So nothing has to know what is loaded:
     - names: reading window.GroveX runs its file first, then gives the real thing
     - draw hooks: a file that wraps render, dayOrderHTML… is wrapped in at its own place in the line, whenever it runs
     - page-wide listeners and styles: they take their place in the original order too
   The files' text is fetched in the background as soon as the page is up (from the offline copy when there is one);
   a production opens once they're all here. sw.js still keeps every file for working offline.
   New file, new window.Name, new wrap or page-wide listener in a listed file: run design/harness/loadmap.mjs. */
(function(){
  'use strict';
  /* MAP: written by design/harness/loadmap.mjs, never by hand */
  const MAP={
    'grove-print.js':["GrovePrint","",""],
    'grove-house.js':["GroveHouse","sheetTab elMerge",""],
    'grove-castpr.js':["GrovePages","",""],
    'grove-people.js':["GroveOwner GrovePeople","render",""],
    'grove-travel.js':["GroveTravel","render","d:pointerdown d:pointermove d:pointerup d!:click d!:keydown d:mousedown d:mousemove d:mouseup d!:click"],
    'vendor/leaflet/leaflet.js':["Leaf","","w:testPassiveEventSupport"],
    'grove-tmap.js':["GroveTMap","render",""],
    'grove-weather.js':["GroveWeather","",""],
    'grove-call.js':["GroveCall","render rulesHTML","d:click"],
    'grove-remind.js':["GroveRemind","render",""],
    'grove-sheets.js':["GroveSheets","render",""],
    'grove-csver.js':["GroveCSVer","render",""],
    'grove-onset.js':["GroveOnset","render",""],
    'grove-sides.js':["GroveSides GroveLinedPrint","",""],
    'grove-live.js':["GroveLive","render dayOrderHTML","d!:pointerdown d!:pointerup d!:pointercancel w:blur w:resize"],
    'grove-dpr.js':["GroveDPR","render","d:pointerdown w:resize d!:pointerdown d!:pointerup d!:pointercancel w:blur"],
    'grove-bbinfo.js':["GroveBBInfo","",""],
    'grove-budget.js':["GroveBBMore GroveBB","render","d:focusin d!:mousedown d:focusout d:focusin d:click d:keydown d:keydown d!:keydown d!:keydown d:keydown d:focusin d!:keydown d:input d:focusout d!:scroll"],
    'grove-bbsetup.js':["GroveBBSetup","","d:keydown"],
    'grove-budx.js':["GroveBudX","",""],
    'grove-budhist.js':["GroveHist","","d:visibilitychange"],
    'grove-budfind.js':["GroveBudFind","","w!:keydown"],
    'grove-bbexp.js':["GroveBBX","","d!:keydown"],
    'grove-bbcost.js':["GroveBBCost","",""],
    'grove-bbcash.js':["GroveBBCash","",""],
    'grove-bbcap.js':["GroveBBCap","","w!:keydown w:mouseup w:mousemove w:dragend"],
    'grove-bbanalysis.js':["GroveBBAn","",""],
    'grove-bbprint.js':["GroveBBPrint","","w:resize"],
    'grove-bbnav.js':["GroveBBNav","","d!:focusin d!:mousedown d!:focusout d!:focusin w!:keydown d!:pointerdown d!:click d!:click"],
    'data/nyu-picksheets.js':["GroveNYUGear","",""],
    'grove-needs.js':["GroveNeeds","render",""],
    'grove-forms.js':["GroveForms","",""],
    'data/crew-deal-memo.js':["GroveMemo","",""],
    'data/permit-rules.js':["GROVE_PERMITS","",""],
    'grove-clear.js':["GroveClear","render","d:selectionchange"],
    'grove-place.js':["_plView GrovePlace","",""],
    'grove-nyuforms.js':["GroveNYUF","",""],
    'grove-pbook.js':["GrovePB","render",""],
    'grove-music.js':["GroveMusic","",""],
    'grove-info.js':["GroveInfo","render",""],
    'grove-cast.js':["GROVE_AR GroveLook GroveCast","render",""],
    'grove-castwall.js':["GroveCastWall","","d:click d:change d:dragstart d:dragover d:drop d:dragend"],
    'grove-scout.js':["GroveScout","render",""],
    'grove-timeline.js':["GroveTL","render","d!:pointerdown d:pointermove d:pointerup d:keydown"],
    'grove-slate.js':["GroveSlate","","d!:pointerdown d:pointermove d:pointerup"],
    'grove-sbdraw.js':["GroveSBDraw","","d!:keydown"],
    'grove-sb.js':["GroveSB_cm GroveSB","render","d!:pointerdown d:pointermove d:pointerup d:keydown d:click d!:keydown d:dragstart d:dragend d:drop d:pointerdown d:dragover d:dragleave d!:drop w:pagehide d:visibilitychange"],
    'grove-wrap.js':["GroveWrap","render",""],
    'grove-post.js':["GrovePost","render","d:pointerdown d:pointermove d:pointerup d!:click"],
    'grove-credits.js':["GroveCredits","render","d:pointerdown d:pointermove d:pointerup d:click"],
    'grove-rights.js':["GroveRights","render",""],
    'grove-deliv.js':["GroveDeliv","render",""],
    'grove-festlib.js':["GroveFestLib","",""],
    'grove-fest.js':["GroveFest","render",""],
    'grove-festpath.js':["GroveFestPath","","d:click d:change d!:toggle"],
    'grove-hat.js':["__groveWhy GroveHat","render","d:keydown d:click d!:click"],
    'grove-wbook.js':["GroveWBook","","w:afterprint w!:pointerdown w!:keydown w!:wheel w!:touchmove d:dragstart d:dragover d:drop d:dragend"],
    'grove-scn.js':["GroveScn","render endDrag","d:keydown d:click d:click w:resize"],
    'data/sample-orchard-hours.js':["GroveSample","",""],
    'grove-bbkeys.js':["GroveBBKeys","","d!:mousedown w!:keydown"]};
  /* END MAP */
  // files that go together: the second changes something the first owns, or gives it rows
  const WITH={'grove-budget.js':['grove-bbanalysis.js'],'grove-clear.js':['grove-place.js'],
    'grove-timeline.js':['grove-sb.js','grove-wrap.js','grove-post.js','grove-rights.js','grove-deliv.js','grove-fest.js']};
  // a method one file replaces on another's object
  const METHODS={'grove-nyuforms.js':['GroveSpecial.html','GroveSpecial.schoolsExtra']};
  const BUDGET=['grove-bbinfo.js','grove-budget.js','grove-budx.js','grove-budhist.js','grove-budfind.js','grove-bbsetup.js','grove-bbexp.js','grove-bbcost.js','grove-bbcash.js','grove-bbcap.js','grove-bbanalysis.js','grove-bbprint.js','grove-bbnav.js','grove-bbkeys.js'];
  const TOOLS={budget:BUDGET,people:['grove-people.js','grove-cast.js','grove-castwall.js','grove-info.js'],loc:['grove-people.js','grove-scout.js'],
    clear:['grove-clear.js','grove-pbook.js','grove-music.js'],call:['grove-call.js','grove-travel.js','grove-tmap.js','grove-remind.js','grove-sheets.js','grove-csver.js'],
    live:['grove-live.js'],dpr:['grove-dpr.js'],onset:['grove-onset.js'],needs:['grove-needs.js'],sb:['grove-sb.js'],tl:['grove-timeline.js'],wrap:['grove-wrap.js'],postsch:['grove-post.js'],
    credits:['grove-credits.js'],rights:['grove-rights.js'],deliv:['grove-deliv.js'],fest:['grove-fest.js','grove-festpath.js'],hat:['grove-hat.js']};
  const PROD=['grove-people.js','grove-live.js','grove-scn.js'];   // they add to every tool's page
  const LATER=['grove-hat.js'];                                    // the header's count, a moment after the page is up
  const DONE={'vendor/leaflet/leaflet.js':()=>{window.Leaf=window.L&&window.L.noConflict?window.L.noConflict():window.L}};
  const F={},TXT={},moved=new WeakSet();
  const get=n=>(0,eval)(`typeof ${n}==='undefined'?undefined:${n}`),set=(n,v)=>(0,eval)(`(v=>{${n}=v})`)(v);
  const say=t=>{try{toast(t)}catch(x){}};

  function at(f){
    // the files kept on the device are from before tools loaded on their own: each runs where it stands, as it did then
    if(window.GroveBoard&&!GroveBoard.opened){document.write(`<script src="${f}"></`+'script>'+(DONE[f]?`<script>GroveLoad.done('${f}')</`+'script>':''));return}
    const m=MAP[f]||['','',''];const c=F[f]={f,st:0,w:{},l:[],mark:document.createComment(f)};document.head.appendChild(c.mark);
    m[0].split(' ').filter(Boolean).forEach(g=>{const read=()=>{need(f);const d=Object.getOwnPropertyDescriptor(window,g);return d&&d.get===read?undefined:window[g]};
      Object.defineProperty(window,g,{configurable:true,enumerable:true,get:read,set(v){Object.defineProperty(window,g,{value:v,writable:true,configurable:true,enumerable:true})}})});
    m[1].split(' ').filter(Boolean).forEach(n=>{const base=get(n);if(typeof base!=='function')return;const w=c.w[n]={base,fn:null};
      // a page's own piece (a day panel, a rules list) loads the file that adds to it; the draw itself never does
      set(n,n==='render'?function(){return (w.fn||base).apply(this,arguments)}:function(){need(f);return (w.fn||base).apply(this,arguments)})});
    m[2].split(' ').filter(Boolean).forEach((k,i)=>{const [,t,cap,ty]=/^([dw])(!?):(.+)$/.exec(k);const T=t==='d'?document:window;if(ty==='DOMContentLoaded')return;
      T.addEventListener(ty,function(ev){const h=c.l[i];if(h)return h.call(T,ev)},!!cap)});
    (METHODS[f]||[]).forEach(p=>{const [o,k]=p.split('.');const O=window[o];if(!O)return;const was=O[k];const stub=function(){O[k]=was;need(f);return (O[k]||(()=>{})).apply(O,arguments)};O[k]=stub;(c.undo=c.undo||[]).push(()=>{if(O[k]===stub)O[k]=was})})}

  function text(f){if(TXT[f]!=null)return TXT[f];try{const x=new XMLHttpRequest();x.open('GET',f,false);x.send();if(x.status===200||x.status===0&&x.responseText)return x.responseText}catch(e){}return null}
  function need(f){const c=F[f];if(!c||c.st)return !!c&&c.st===2;const t=text(f);if(t==null)return false;c.st=1;(c.undo||[]).forEach(u=>u());
    const m=MAP[f]||['','',''],keys=m[2].split(' ').filter(Boolean),now={},used=new Set(),ready=[];for(const n in c.w){now[n]=get(n);set(n,c.w[n].base)}
    const had=new Set(document.head.children);
    // listeners the file adds while it runs go to the places kept for them
    const own=[[document,'d'],[window,'w']].map(([T,t])=>{const was=Object.getOwnPropertyDescriptor(T,'addEventListener');T.addEventListener=function(ty,h,op){if(this!==T&&this!==undefined)return EventTarget.prototype.addEventListener.call(this,ty,h,op);
        if(ty==='DOMContentLoaded'&&document.readyState!=='loading'){ready.push(h);return}
        const k=t+((op===true||op&&op.capture)?'!':'')+':'+ty;const i=keys.findIndex((x,j)=>x===k&&!used.has(j));if(i>=0&&typeof h==='function'){used.add(i);c.l[i]=h;return}return EventTarget.prototype.addEventListener.call(T,ty,h,op)};
      return ()=>{if(was)Object.defineProperty(T,'addEventListener',was);else delete T.addEventListener}});
    try{const s=document.createElement('script');s.textContent=t+'\n//# sourceURL='+f;document.body.appendChild(s);s.remove()}
    finally{own.reverse().forEach(u=>u());for(const n in c.w){const v=get(n);if(v!==c.w[n].base)c.w[n].fn=v;set(n,now[n])}}
    [...document.head.children].forEach(x=>{if(!had.has(x)&&!moved.has(x)){moved.add(x);document.head.insertBefore(x,c.mark)}});
    c.st=2;delete TXT[f];if(DONE[f])DONE[f]();ready.forEach(h=>{try{h.call(document,new Event('DOMContentLoaded'))}catch(x){console.error(x)}});
    (WITH[f]||[]).forEach(need);(AFTER[f]||[]).forEach(h=>h());return true}
  // run something as soon as a file is in (now, if it already is)
  const AFTER={};function after(f,h){(AFTER[f]=AFTER[f]||[]).push(h);if(F[f]&&F[f].st===2)h()}

  // the text of every file, fetched together once the page is up
  let P=null;function ready(){if(!P)P=Promise.all(Object.keys(F).filter(f=>!F[f].st&&TXT[f]==null).map(f=>fetch(f).then(r=>r.ok?r.text():null).then(t=>{if(t!=null&&!F[f].st)TXT[f]=t},()=>{P=null})));return P}
  // a tool's files; true when something ran that wasn't there before
  function tool(t){let n=false;for(const f of TOOLS[t]||[])if(F[f]&&F[f].st!==2){if(need(f))n=true;else if(!F[f].st)say('That page couldn’t be opened. Check your connection.')}return n}
  function prod(){PROD.forEach(need);const go=()=>LATER.forEach(f=>{if(need(f)&&window.GroveBoard&&GroveBoard.tool()&&window.GroveShell)GroveShell.toolChrome()});
    if(LATER.some(f=>F[f]&&!F[f].st))setTimeout(()=>window.requestIdleCallback?requestIdleCallback(go,{timeout:1500}):go(),900)}
  // the Hub's own files run one at a time while the Productions page sits idle, so opening a production doesn't wait for them
  const HUB=new Set('people travel weather call live dpr budget bbsetup bbexp bbcash bbanalysis needs clear place music cast castwall scout timeline sb wrap post credits rights deliv festlib fest scn hat'.split(' ').map(x=>'grove-'+x+'.js'));
  const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:1200}):setTimeout(f,60);
  function warm(){const L=Object.keys(F).filter(f=>HUB.has(f)&&!F[f].st);const next=()=>{const f=L.shift();if(!f)return;if(!F[f].st&&TXT[f]!=null)need(f);idle(next)};idle(next)}
  const begin=()=>setTimeout(()=>ready().then(warm),0);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',begin);else begin();
  window.GroveLoad={done:f=>DONE[f](),at,need,after,ready,tool,prod,files:()=>Object.fromEntries(Object.entries(F).map(([f,c])=>[f,c.st===2]))};
})();
