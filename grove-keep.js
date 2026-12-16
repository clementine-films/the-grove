/* The Grove · pages that hold still.
   Every redraw keeps the page where it was: the page's own scroll, every scroll box's scroll (sideways too), the field
   that has the cursor (with its caret and anything half typed), and the row that was clicked. Opening another page or
   tab starts at its top. A teammate's change arriving redraws the page under you without moving you or wiping what
   you're typing.
   Works on any redraw: the Board program's render() is wrapped here, and any module can run its own redraw through
   GroveKeep.around(fn). Elements are matched across the redraw by what they are (id, name, data-*, their handlers),
   never by their label, so two rows with the same label don't swap. */
(function(){
  'use strict';
  const ATTR=['id','name','data-k','data-id','data-key','data-sc','data-day','data-f','data-col','data-row','onchange','oninput','onblur','onclick','onkeydown','placeholder','aria-label','type','for'];
  function sig(el){if(!el||el.nodeType!==1)return '';if(el.id)return '#'+el.id;
    let s=el.tagName;for(const a of ATTR){const v=el.getAttribute(a);if(v!=null)s+='|'+a+'='+v}
    if(s===el.tagName){s+='.'+(el.className&&el.className.baseVal==null?el.className:'');const p=el.parentElement;if(p)s='('+sig(p)+')>'+s}
    return s}
  // the same kind of element counted in page order, so the third of three alike comes back as the third
  function find(s,n,tag){if(!s)return null;if(s[0]==='#')return document.getElementById(s.slice(1));
    let i=0;for(const el of document.getElementsByTagName(tag||'*')){if(sig(el)===s){if(i===n)return el;i++}}return null}
  function ordinal(el){const s=sig(el);if(s[0]==='#')return 0;let i=0;
    for(const x of document.getElementsByTagName(el.tagName)){if(x===el)return i;if(sig(x)===s)i++}return 0}
  const where=()=>{let t='',p='',v='';try{t=window.GroveBoard&&GroveBoard.tool()||''}catch(e){}try{p=typeof page!=='undefined'?page:''}catch(e){}
    try{v=window.GroveShell&&GroveShell.view?GroveShell.view():''}catch(e){}
    // a tool's own inner tab, when it keeps one on a global (Schedule's Board / Calendar …)
    let tab='';try{tab=typeof schTab!=='undefined'?schTab:''}catch(e){}return t+'|'+p+'|'+v+'|'+tab};
  const typing=el=>el&&(el.tagName==='TEXTAREA'||el.isContentEditable||(el.tagName==='INPUT'&&!['checkbox','radio','button','submit','range','color','file'].includes(el.type)));
  // a field that has been typed in and not yet saved
  document.addEventListener('input',e=>{if(typing(e.target))e.target.__dirty=true},true);
  document.addEventListener('change',e=>{if(e.target)e.target.__dirty=false},true);

  function capture(){const st={at:where(),y:window.scrollY,x:window.scrollX,boxes:[],focus:null};
    const roots=[document.querySelector('.wrap'),document.getElementById('gShell'),document.getElementById('pp'),...document.querySelectorAll('.gk-panel,.side-panel')].filter(Boolean);
    const seen=new Set();
    for(const r of roots)for(const el of [r,...r.querySelectorAll('*')]){if(seen.has(el))continue;seen.add(el);
      if(el.scrollTop||el.scrollLeft){st.boxes.push({s:sig(el),n:ordinal(el),g:el.tagName,t:el.scrollTop,l:el.scrollLeft})}}
    // the Budget's own pops and panels put the cursor back themselves, by name (a position can point at another control
    // when the panel is drawn for a different line)
    const a=document.activeElement;if(a&&a!==document.body&&!(a.closest&&a.closest('.bb-drawer,.bb-side'))){const f={s:sig(a),n:ordinal(a),g:a.tagName};
      if(typing(a)){f.v=a.isContentEditable?null:a.value;f.dirty=!!a.__dirty;try{f.ss=a.selectionStart;f.se=a.selectionEnd}catch(e){}}
      const r=a.getBoundingClientRect();f.top=r.top;st.focus=f}
    return st}
  function restore(st){if(!st)return;
    // another page or tab: start at its top
    if(st.at!==where()){window.scrollTo(0,0);for(const el of document.querySelectorAll('main,.main,#main,.gk-scroll'))el.scrollTop=0;return}
    for(const b of st.boxes){const el=find(b.s,b.n,b.g);if(el){el.scrollTop=b.t;el.scrollLeft=b.l}}
    if(Math.abs(window.scrollY-st.y)>1||Math.abs(window.scrollX-st.x)>1)window.scrollTo(st.x,st.y);
    const f=st.focus;if(!f)return;const el=find(f.s,f.n,f.g);if(!el||el===document.activeElement&&!f.dirty)return;
    if(el.disabled||el.offsetParent===null&&el.getClientRects().length===0)return;
    try{el.focus({preventScroll:true})}catch(e){}
    if(typing(el)&&f.v!=null){if(f.dirty&&el.value!==f.v){el.value=f.v;el.__dirty=true}
      try{if(f.ss!=null)el.setSelectionRange(f.ss,f.se)}catch(e){}}
    // keep the clicked row where it was on screen
    const r=el.getBoundingClientRect();if(f.top!=null&&Math.abs(r.top-f.top)>2&&!st.boxes.length)window.scrollBy(0,r.top-f.top)}
  let depth=0;
  // the page can still grow after a redraw (layouts applied on the next frame): scrolls are put back again then,
  // unless the person has scrolled in between
  function again(st){if(!st||st.at!==where())return;const set=()=>st.boxes.map(b=>{const el=find(b.s,b.n,b.g);return el?[el,b]:null}).filter(Boolean);
    const L=set();const was=L.map(([el])=>[el.scrollTop,el.scrollLeft]);
    const put=()=>L.forEach(([el,b],i)=>{if(!document.contains(el))return;if(Math.abs(el.scrollTop-was[i][0])>2&&Math.abs(el.scrollTop-b.t)>2&&el.scrollTop!==0&&el.scrollTop<el.scrollHeight-el.clientHeight-2)return;
      if(el.scrollTop!==b.t)el.scrollTop=b.t;if(el.scrollLeft!==b.l)el.scrollLeft=b.l;was[i]=[el.scrollTop,el.scrollLeft]});
    requestAnimationFrame(put);setTimeout(put,80);setTimeout(put,250)}
  function around(fn){if(depth)return fn();depth++;const st=capture();try{return fn()}finally{depth--;try{restore(st);again(st)}catch(e){}}}
  // a module that redraws itself later (a timer, a data load) calls GroveKeep.later() around it
  // a redraw asked for while one is running (a field's blur saving as the page is rebuilt) runs right after it
  function wrapGlobal(name){const f=window[name];if(typeof f!=='function'||f.__kept)return;let again=false;
    const w=function(){if(depth){again=true;return}const self=this,args=arguments;const out=around(()=>f.apply(self,args));
      if(again){again=false;setTimeout(()=>w(),0)}return out};w.__kept=true;window[name]=w}
  function install(){wrapGlobal('render')}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
  window.GroveKeep={around,capture,restore,sig,install};
})();
