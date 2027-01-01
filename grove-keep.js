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
      if((el.scrollTop||el.scrollLeft)&&!el._ph){st.boxes.push({s:sig(el),n:ordinal(el),g:el.tagName,t:el.scrollTop,l:el.scrollLeft})}}
    // the Budget's own pops and panels put the cursor back themselves, by name (a position can point at another control
    // when the panel is drawn for a different line)
    const a=document.activeElement;if(a&&a!==document.body&&!(a.closest&&a.closest('.bb-drawer,.bb-side'))){const f={s:sig(a),n:ordinal(a),g:a.tagName};
      if(typing(a)){f.v=a.isContentEditable?null:a.value;f.dirty=!!a.__dirty;try{f.ss=a.selectionStart;f.se=a.selectionEnd}catch(e){}}
      const r=a.getBoundingClientRect();f.top=r.top;st.focus=f}
    return st}
  function restore(st){if(!st)return;
    // another page or tab: start at its top
    if(st.at!==where()){document.querySelectorAll('.gk-prop').forEach(d=>d.remove());window.scrollTo(0,0);for(const el of document.querySelectorAll('main,.main,#main,.gk-scroll'))el.scrollTop=0;return}
    for(const b of st.boxes){const el=find(b.s,b.n,b.g);if(el){el.scrollTop=b.t;if(b.t-el.scrollTop>1)prop(el,b.t);el.scrollLeft=b.l}}
    if(Math.abs(window.scrollY-st.y)>1||Math.abs(window.scrollX-st.x)>1)window.scrollTo(st.x,st.y);
    const f=st.focus;if(!f)return;const el=find(f.s,f.n,f.g);if(!el||el===document.activeElement&&!f.dirty)return;
    if(el.disabled||el.offsetParent===null&&el.getClientRects().length===0)return;
    try{el.focus({preventScroll:true})}catch(e){}
    if(typing(el)&&f.v!=null){if(f.dirty&&el.value!==f.v){el.value=f.v;el.__dirty=true}
      try{if(f.ss!=null)el.setSelectionRange(f.ss,f.se)}catch(e){}}
    // keep the clicked row where it was on screen
    const r=el.getBoundingClientRect();if(f.top!=null&&Math.abs(r.top-f.top)>2&&!st.boxes.length)window.scrollBy(0,r.top-f.top)}
  // a page that fills in a moment after it's drawn (a print preview) is held open at its height until it has, so it can't slip up
  function prop(el,t){if(el.__prop){if(el.__prop.isConnected)return;el.__prop=null}const d=document.createElement('div');d.setAttribute('aria-hidden','true');d.className='gk-prop';d.style.cssText='height:'+(t+el.clientHeight)+'px;width:1px;float:left;margin:0 -1px 0 0;visibility:hidden;pointer-events:none';
    const flex=/flex|grid/.test(getComputedStyle(el).display);if(flex){d.style.position='absolute';d.style.top='0';d.style.float='none';if(getComputedStyle(el).position==='static'){el.style.position='relative';d.__pos=1}}
    el.insertBefore(d,el.firstChild);el.__prop=d;el.scrollTop=t;const t0=Date.now(),at=where();
    const look=()=>{if(!d.isConnected){el.__prop=null;return}const y=el.scrollTop;d.style.display='none';const ok=el.scrollHeight-el.clientHeight>=y-1;if(ok||where()!==at||Date.now()-t0>4000){d.remove();el.__prop=null;if(d.__pos)el.style.position='';if(ok)el.scrollTop=y;return}d.style.display='';el.scrollTop=y;setTimeout(look,60)};setTimeout(look,60)}

  // ---- a click is never lost to a redraw. Leaving a field saves it, and that redraws the page between the press and the
  // release: the button that was pressed is gone, so the browser sends no click. It's sent to the same button here, as long as it
  // is still the same thing in the same row and under the mouse. A teammate's change waits until the mouse is up (free).
  let down=null;const ROW='tr,li,[data-cm],[data-sc],[data-shot],[data-key],[data-id]';
  const said=el=>(el.textContent||'').trim().slice(0,60)+'|'+(el.getAttribute('aria-label')||'');
  const rowName=el=>{const r=el.closest(ROW);if(!r)return '';const c=r.cells&&r.cells[0]||r;return sig(r)+'|'+(c.textContent||'').trim().slice(0,30)};
  // a button that names what it acts on is the same button even when its words changed; one that goes by a place in a list isn't
  const named=s=>(s[0]==='#'||/onclick=[^|]*'[^']+'|\|data-(id|key|sc|shot|day)=/.test(s))&&!/onclick=[^|]*[,(]\s*\d+\s*[,)](?![^|]*\|data-)/.test(s.replace(/\|data-day=\d+\|onclick=[^|]*/,''));
  const act=el=>el.closest('button,a,label,summary,input,select,textarea,[onclick],[role="button"],[role="tab"],[role="option"]')||el;
  window.addEventListener('pointerdown',e=>{if(e.button||!e.target||!e.target.closest){down={p:1};return}const a=act(e.target);down={p:1,m:e.pointerType==='mouse',x:e.clientX,y:e.clientY,el:e.target,a,s:sig(a),n:ordinal(a),g:a.tagName,w:said(a),r:rowName(a)}},true);
  for(const n of ['pointerup','pointercancel','blur'])window.addEventListener(n,e=>{if(n==='blur'&&e.target!==window)return;if(down)down.p=0},true);
  window.addEventListener('pointermove',e=>{if(down&&down.p&&e.pointerType==='mouse'&&!e.buttons)down.p=0},true);
  let got=0;window.addEventListener('click',()=>{got++},true);
  window.addEventListener('mouseup',e=>{const d=down;if(!d||!d.m||e.button||d.el.isConnected||Math.abs(e.clientX-d.x)>5||Math.abs(e.clientY-d.y)>5)return;const g0=got;
    setTimeout(()=>{if(got!==g0)return;const el=find(d.s,d.n,d.g);if(!el||el.disabled||!named(d.s)&&(said(el)!==d.w||rowName(el)!==d.r))return;
      const b=el.getBoundingClientRect();if(d.x<b.left-4||d.x>b.right+4||d.y<b.top-4||d.y>b.bottom+4)return;
      const h=document.elementFromPoint(d.x,d.y),to=h&&el.contains(h)?h:el;if(h&&to===el&&h!==el&&!h.contains(el))return;
      if(typing(el)||el.tagName==='SELECT')el.focus({preventScroll:true});
      to.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,composed:true,view:window,detail:1,clientX:d.x,clientY:d.y,button:0,shiftKey:e.shiftKey,metaKey:e.metaKey,ctrlKey:e.ctrlKey,altKey:e.altKey}))},0)},true);
  const pressed=()=>!!(down&&down.p);
  // run now, or as soon as the mouse is up and its click has been handled; asked for twice, it runs once
  const wait=new Set();function free(fn){if(!pressed()&&!wait.size){fn();return}wait.add(fn);if(wait.size===1){const go=()=>{if(pressed()){setTimeout(go,40);return}const L=[...wait];wait.clear();for(const f of L)try{f()}catch(x){console.error(x)}};setTimeout(go,40)}}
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
    const w=function(){if(depth){again=true;return}const self=this,args=arguments;if(name==='render'){if(holds()){owed=()=>w.apply(self,args);return}owed=null}const out=around(()=>f.apply(self,args));
      if(again){again=false;setTimeout(()=>w(),0)}return out};w.__kept=true;window[name]=w}
  // GS61: on the Schedule, in the Producer Hat, in Production & Set Needs and in Casting, a field that saves because something else was pressed redraws only after that click has landed, by mouse
  // or by finger. The button pressed is never replaced under the press.
  let press=false,owed=null;const pay=()=>{press=false;const f=owed;owed=null;if(f)f()};
  const holds=()=>{if(window.GroveKeep&&GroveKeep.dragging)return true;/* a card held in the hand (the Cap Solver's lanes) is never replaced under it */const t=press&&window.event&&window.event.type;try{return (t==='change'||t==='blur'||t==='focusout')&&window.GroveBoard&&(/^(sched|hat|needs)$/.test(GroveBoard.tool())||GroveBoard.tool()==='people'&&typeof page!=='undefined'&&page==='Casting')}catch(x){return false}};
  window.addEventListener('mousedown',e=>{if(!e.button)press=true},true);window.addEventListener('mouseup',()=>{if(press)setTimeout(pay,0)},true);
  window.addEventListener('click',()=>{press=false},true);window.addEventListener('blur',e=>{if(e.target===window)pay()},true);window.addEventListener('dragend',pay,true);
  function install(){wrapGlobal('render')}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
  // ---- typing in a search box never waits on a redraw: the list follows a moment after the last letter. Return, Tab, Esc and
  // ↑ ↓ use what was typed, so the list catches up first.
  let TP=null;function calm(sel,fn,ms){if(TP)clearTimeout(TP.t);TP={sel,fn,t:setTimeout(()=>free(caught),ms||170)}}
  function caught(){const p=TP;if(!p)return;clearTimeout(p.t);TP=null;const a=document.activeElement;const had=!!(p.sel&&a&&a.matches&&a.matches(p.sel));let ss=null,se=null,v=null;if(had){v=a.value;try{ss=a.selectionStart;se=a.selectionEnd}catch(e){}}
    p.fn();if(!had)return;const i=document.querySelector(p.sel);if(!i)return;if(document.activeElement!==i)i.focus({preventScroll:true});if(i.value!==v)i.value=v;try{if(ss!=null&&(i.selectionStart!==ss||i.selectionEnd!==se))i.setSelectionRange(ss,se)}catch(e){}}
  window.addEventListener('keydown',e=>{if(TP&&e.key&&e.key.length>1&&!/^(Backspace|Delete|Shift|Meta|Alt|Control|CapsLock|ArrowLeft|ArrowRight|Dead|Process|Unidentified)$/.test(e.key))caught()},true);
  window.GroveKeep={calm,caught,pressed,free,around,capture,restore,sig,install};
})();
