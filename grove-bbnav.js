/* The Grove · Budget & Books: keys inside the + list, the line panel and the Globals panel (Arsh, Dec 16).
   Loaded before grove-keys.js so it hears a key first: whatever it handles here, no other handler sees.
   Mac keys only, no number keys. The cursor comes back to the same control after every redraw. */
(function(){
  'use strict';
  const B=()=>window.GroveBB;
  const onBud=()=>{try{return window.GroveBoard&&GroveBoard.tool()==='budget'&&B()&&(B().tab_==='Budget'||B().tab_==='Setup')}catch(x){return false}};
  // (rows inside a closed group still report a size in Chrome, so ask the browser whether it's really shown)
  const vis=el=>{if(!el||el.disabled)return false;if(el.checkVisibility)return el.checkVisibility();if(!el.getClientRects().length)return false;const dt=el.closest('details');return !dt||dt.open||el.closest('summary')&&el.closest('summary').parentElement===dt};
  const FOC='button,select,input,textarea,summary,[tabindex]';
  const focusables=root=>[...root.querySelectorAll(FOC)].filter(x=>vis(x)&&x.tabIndex>=0);
  const isText=el=>el&&((el.tagName==='INPUT'&&!/^(checkbox|radio|button)$/.test(el.type))||el.tagName==='TEXTAREA');
  const put=el=>{if(!el)return;note(el);try{el.focus({preventScroll:false})}catch(x){}try{el.scrollIntoView({block:'nearest'})}catch(x){}if(isText(el)&&el.tagName==='INPUT')try{const n=el.value.length;el.setSelectionRange(n,n)}catch(x){}};
  const addPop=()=>[...document.querySelectorAll('.bb-pop')].find(p=>vis(p)&&!p.classList.contains('bb-drawer')&&p.querySelector('[onclick^="GroveBB.addCancel"]'));
  const drawer=()=>document.querySelector('.bb-pop.bb-drawer');
  const side=()=>document.querySelector('.bb-side');
  const blocked=()=>document.querySelector('.bb-ask,.bb-kp,#gkHelp,#gkAsk');

  // ---------- which control the cursor is on, by name, so it can be found again after the page is drawn again
  const idOf=el=>{if(!el||!el.getAttribute)return null;if(el.dataset&&el.dataset.k)return '[data-k="'+CSS.escape(el.dataset.k)+'"]';
    const a=el.getAttribute('aria-label');if(a)return el.tagName.toLowerCase()+'[aria-label="'+CSS.escape(a)+'"]';
    const s=el.getAttribute('data-sec');if(s)return '[data-sec="'+CSS.escape(s)+'"]';return null};
  const boxOf=el=>el&&el.closest&&(el.closest('.bb-pop.bb-drawer')?'drawer':el.closest('.bb-side')?'side':el.closest('.bb-pop')&&addPop()&&addPop().contains(el)?'add':null);
  const boxEl=w=>w==='drawer'?drawer():w==='side'?side():w==='add'?addPop():null;
  let want=null; // {box, sel}
  const note=el=>{const w=boxOf(el);const s=idOf(el);if(w&&s)want={box:w,sel:s};else if(w)want={box:w,sel:null}};
  document.addEventListener('focusin',ev=>{if(onBud())note(ev.target)},true);
  // a click anywhere else lets go of it (clicking the page's blank space must not pull the cursor back)
  document.addEventListener('mousedown',ev=>{const w=boxOf(ev.target);if(!w)want=null;else{const c=ev.target.closest(FOC);if(c)note(c)}},true);
  let raf=0;
  const back=()=>{raf=0;if(!want||!onBud())return;const a=document.activeElement;const root=boxEl(want.box);if(!root){if(want.box!=='side')want=null;return}
    if(a&&a!==document.body&&document.contains(a))return;const el=want.sel&&root.querySelector(want.sel);if(el&&vis(el))try{el.focus({preventScroll:true})}catch(x){}};
  new MutationObserver(()=>{if(want&&!raf)raf=requestAnimationFrame(back)}).observe(document.documentElement,{childList:true,subtree:true});
  // focus leaving to nothing (the control was drawn again): put it back
  document.addEventListener('focusout',()=>{if(want)setTimeout(()=>{if(!raf)raf=requestAnimationFrame(back)},0)},true);

  // the table cell she was on before going into a panel: Esc goes back to it
  let lastCell=null;
  document.addEventListener('focusin',ev=>{const t=ev.target;if(t&&t.closest&&t.closest('.bb-t [data-k]')&&!boxOf(t)&&t.dataset.k)lastCell=t.dataset.k},true);
  const cellBack=(rid)=>{const f=lastCell&&lastCell.split('.')[1]||'d';const el=(rid&&(document.querySelector(`.bb-t [data-k="${rid}.${f}"]`)||document.querySelector(`.bb-t [data-k="${rid}.d"]`)))||(lastCell&&document.querySelector(`.bb-t [data-k="${CSS.escape(lastCell)}"]`));
    const any=el||document.querySelector('.bb-t [data-k$=".d"]')||[...document.querySelectorAll('.bb-t button.bb-plus')].find(vis);
    if(any){any.focus();try{any.select&&any.tagName==='INPUT'&&any.select()}catch(x){}return true}return false};

  // ---------- 1. the + list: ↑ ↓ move between All, each item (or phase) and New item; Space ticks; Return adds what's ticked
  function onAdd(ev,p,a,stop){const k=ev.key;if(ev.metaKey||ev.ctrlKey)return false;
    if(p.querySelector('[data-k="bbpq"]'))return false; // Who? keeps its own keys
    const boxes=[...p.querySelectorAll('input[type=checkbox]')].filter(vis);const nw=p.querySelector('[data-k="bbnew"]');const R=boxes.concat(nw&&vis(nw)?[nw]:[]);
    const inP=a&&p.contains(a);
    if((k==='ArrowDown'||k==='ArrowUp')&&!ev.altKey&&!ev.shiftKey){if(!R.length)return false;stop();let i=R.indexOf(a);
      if(i<0)i=k==='ArrowDown'?-1:R.length;put(R[Math.max(0,Math.min(R.length-1,i+(k==='ArrowDown'?1:-1)))]);return true}
    if(k===' '&&!ev.altKey&&a&&a.type==='checkbox'&&inP){stop();a.click();return true}
    if(k==='Enter'&&!ev.altKey&&!ev.shiftKey&&(!inP||a.tagName!=='BUTTON')){const st=B().addAt_;if(!st)return false;stop();
      if(!st.pick.length&&!(st.q||'').trim()&&a&&a.type==='checkbox'&&inP&&a.dataset.k!=='bbadd.all'){a.click()}
      const S=B().addAt_;if(!S||(!S.pick.length&&!(S.q||'').trim())){return true}
      want=null;const acct=B().curA_;const before=new Set((B().LN().A[acct]||[]).map(r=>r.id));B().addGo();
      setTimeout(()=>{const nr=(B().LN().A[acct]||[]).find(r=>!before.has(r.id)&&r.k==='line')||(B().LN().A[acct]||[]).find(r=>!before.has(r.id));
        if(nr){const el=document.querySelector(`.bb-t [data-k="${nr.id}.d"]`);if(el){el.focus();try{el.select()}catch(x){}}}},80);return true}
    if(k==='Tab'&&!ev.metaKey&&!ev.altKey){const F=focusables(p);if(!F.length)return false;stop();const i=F.indexOf(a);put(F[i<0?0:(i+(ev.shiftKey?-1:1)+F.length)%F.length]);return true}
    if(k==='Escape'){stop();want=null;B().addCancel();setTimeout(()=>cellBack(null),40);return true}
    // a letter on the list starts a new item
    if(k.length===1&&k!==' '&&!ev.altKey&&a&&a.type==='checkbox'&&inP&&nw){nw.focus();return true}
    return false}

  // ---------- 2. the line panel
  const inTab=d=>{const b=d.querySelector('.bb-sec');return b?navList(b):[]};
  const navList=d=>focusables(d).filter(x=>!/^(Close|Color )/.test(x.getAttribute('aria-label')||''));
  function rowIds(){return [...document.querySelectorAll('.bb-t button.bb-more[aria-label="More"]')].filter(vis).map(b=>{const m=/row:([^'"]+)/.exec(b.getAttribute('onclick')||'');return m&&m[1]}).filter(Boolean)}
  function onDrawer(ev,d,a,stop){const k=ev.key;const cmd=ev.metaKey||ev.ctrlKey;if(cmd)return false;
    const head=a.dataset&&a.dataset.sec?a:null;const open=head&&head.getAttribute('aria-expanded')==='true';
    // [ ] the line above or below, from any control; the cursor stays on the same kind of control
    if((k==='['||k===']')&&!ev.altKey){stop();const mk=B().menuK_;const cur=mk&&mk.slice(4);const ids=rowIds();const i=ids.indexOf(cur);const j=i+(k===']'?1:-1);
      if(i<0||j<0||j>=ids.length){try{toast(k===']'?'This is the last line':'This is the first line')}catch(x){}return true}
      note(a);B().popWant_=a.getAttribute('aria-label')||a.getAttribute('data-sec')||null;B().pop('row:'+ids[j]);const id=ids[j];setTimeout(()=>{const f=lastCell&&lastCell.split('.')[1]||'d';const c=document.querySelector(`.bb-t [data-k="${id}.${f}"]`)||document.querySelector(`.bb-t [data-k="${id}.d"]`);if(c)try{c.closest('tr').scrollIntoView({block:'nearest'})}catch(x){}lastCell=c?c.dataset.k:lastCell;
        const dd=drawer();if(dd&&!dd.contains(document.activeElement)){const el=want&&dd.querySelector(want.sel);put(el&&vis(el)?el:navList(dd)[0])}},60);return true}
    if(k==='Tab'&&!ev.altKey){const F=focusables(d);if(!F.length)return false;stop();const i=F.indexOf(a);put(F[i<0?0:(i+(ev.shiftKey?-1:1)+F.length)%F.length]);return true}
    if(k==='Escape'){stop();const mk=B().menuK_;want=null;B().pclose();// came from a cell of this line: back to that cell; came straight to its ⋯: pclose puts focus back on ⋯ (GS48)
      if(!B().popBtn_||came||mk!==openK)setTimeout(()=>cellBack(mk&&mk.slice(4)),60);return true}
    if(ev.altKey||ev.shiftKey)return false;
    // the tabs, Money · Tags · More: ← → between them, ↓ or Return into the open one, ↓ past its last field on to the next tab
    const T=[...d.querySelectorAll('.bu-pt button[data-sec]')],at=T.findIndex(x=>x.classList.contains('on'));
    const toTab=(n,last)=>{const b=T[n];if(!b)return false;const sec=b.dataset.sec;note(b);b.click();setTimeout(()=>{const dd=drawer();if(!dd)return;const N=inTab(dd);put(last==null?dd.querySelector(`.bu-pt [data-sec="${sec}"]`):N[last?N.length-1:0]||dd.querySelector(`.bu-pt [data-sec="${sec}"]`))},50);return true};
    if(head){if(k==='ArrowRight'||k==='ArrowLeft'){stop();toTab(T.indexOf(head)+(!open?0:k==='ArrowRight'?1:-1));return true}
      if(k==='ArrowDown'||k==='Enter'||k===' '){stop();if(!open){toTab(T.indexOf(head),k==='ArrowDown'?false:null);return true}const f=inTab(d)[0];if(f)put(f);return true}
      if(k==='ArrowUp'){stop();return true}}
    if(k==='ArrowDown'||k==='ArrowUp'){if(a.tagName==='TEXTAREA'&&!(k==='ArrowDown'?a.value.indexOf('\n',a.selectionEnd)<0:a.value.lastIndexOf('\n',a.selectionStart-1)<0||!a.selectionStart))return false;const N=inTab(d);if(!N.length)return false;stop();const i=N.indexOf(a);const n=i<0?0:i+(k==='ArrowDown'?1:-1);
      if(n>=N.length){if(!toTab(at+1))put(N[N.length-1])}else if(n<0){note(T[at]);put(T[at])}else put(N[n]);return true}
    if(k==='ArrowLeft'&&!isText(a)&&a.tagName!=='SELECT'&&!head){stop();put(T[at]);return true}
    if(k===' '&&a.type==='checkbox'){stop();a.click();return true}
    if(k==='Enter'&&a.type==='checkbox'){stop();a.click();return true}
    if((k===' '||k==='Enter')&&a.tagName==='SELECT'){stop();try{a.showPicker()}catch(x){}return true}
    return false}

  // ---------- 3. Globals
  const sumOf=el=>{const dt=el&&el.closest&&el.closest('details');return dt&&dt.querySelector(':scope>summary')};
  // one stop per row for ↑ ↓: its field, or its code when the row has no field
  function rowStops(s){const out=[];const srch=s.querySelector('[data-k="bbps"]');if(srch&&vis(srch))out.push(srch);
    for(const el of s.querySelectorAll('summary,tr:not(.gd),.sl input'))if(el.tagName==='SUMMARY'){if(vis(el))out.push(el)}else if(el.tagName==='INPUT'){if(vis(el))out.push(el)}else{if(!vis(el))continue;const f=el.querySelector('input:not([disabled])')||el.querySelector('td.cd');if(f&&vis(f))out.push(f)}
    return out}
  function onSide(ev,s,a,stop){const k=ev.key;const cmd=ev.metaKey||ev.ctrlKey;if(cmd)return false;
    if(k==='Tab'&&!ev.altKey){const F=focusables(s);if(!F.length)return false;stop();const i=F.indexOf(a);put(F[i<0?0:(i+(ev.shiftKey?-1:1)+F.length)%F.length]);return true}
    if(k==='Escape'){stop();want=null;if(!cellBack(null)){const b=document.querySelector('#main [data-k="glB"],#main [data-k="opGl"]');if(b)b.focus()}return true}
    if(ev.altKey||ev.shiftKey)return false;
    if(k==='ArrowDown'||k==='ArrowUp'){const N=rowStops(s);if(!N.length)return false;stop();let i=N.indexOf(a);
      if(i<0){const tr=a.closest('tr');const f=tr&&N.find(x=>tr.contains(x));i=f?N.indexOf(f):(k==='ArrowDown'?-1:0)}
      put(N[Math.max(0,Math.min(N.length-1,i+(k==='ArrowDown'?1:-1)))]);return true}
    // a global's name: → or Return opens its details, ← closes them
    {const tr=a.closest('tr');const nm=tr&&!tr.classList.contains('gd')&&tr.querySelector('.gn');if(nm&&(a===nm&&(k==='ArrowRight'||k==='Enter'||k===' ')||a===nm&&k==='ArrowLeft')){const op=nm.getAttribute('aria-expanded')==='true';stop();if((k==='ArrowLeft')===op||k==='Enter'||k===' '){note(nm);nm.click()}else if(op){const f=tr.nextElementSibling&&focusables(tr.nextElementSibling)[0];if(f)put(f)}return true}}
    if(a.tagName==='SUMMARY'){const dt=a.parentElement;
      if(k==='ArrowRight'||(k==='Enter'&&!dt.open)){stop();if(!dt.open){note(a);dt.open=true}else{const f=rowStops(dt)[0];if(f&&f!==a)put(f)}return true}
      if(k==='ArrowLeft'||(k==='Enter'&&dt.open)){stop();if(dt.open){note(a);dt.open=false}return true}
      if(k===' '){stop();note(a);dt.open=!dt.open;return true}}
    if(k==='ArrowLeft'&&a.classList.contains('cd')){const sm=sumOf(a);if(sm){stop();note(sm);sm.focus();sm.parentElement.open=false;return true}}
    return false}

  window.addEventListener('keydown',ev=>{if(!onBud()||blocked())return;const a=document.activeElement;if(!a)return;
    const stop=()=>{ev.preventDefault();ev.stopImmediatePropagation()};
    const p=addPop();if(p&&(p.contains(a)||a===document.body)&&onAdd(ev,p,a,stop))return;
    const d=drawer();if(d&&d.contains(a)&&onDrawer(ev,d,a,stop))return;
    const s=side();if(s&&s.contains(a)&&onSide(ev,s,a,stop))return},true);

  // ⋯ opens the panel with the cursor in it (a click used to leave the cursor nowhere, so keys went to the page)
  let came=false,openK=null,down=null;const inCell=a=>!!(a&&a.closest&&a.closest('.bb-t [data-k]')&&!boxOf(a));
  document.addEventListener('pointerdown',()=>{down=inCell(document.activeElement)},true);
  document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('.bb-t button.bb-more[aria-label="More"]');if(!b||!onBud())return;
    came=ev.detail>0&&!!down;down=null;{const m=/'(row:[^']+)'/.exec(b.getAttribute('onclick')||'');openK=m&&m[1]}
    const tr=b.closest('tr');const c=tr&&tr.querySelector('[data-k$=".d"]');if(c)lastCell=c.dataset.k;
    setTimeout(()=>{const d=drawer();if(!d||d.contains(document.activeElement))return;const f=inTab(d)[0]||navList(d)[0];if(f){note(f);f.focus()}},90)},true);
  // the Globals button opens the panel with the cursor on its search
  document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('#main [data-k="glB"],#main [data-k="opGl"]');if(!b||!onBud())return;
    setTimeout(()=>{const s=side();if(!s)return;const i=s.querySelector('[data-k="bbps"]');if(i){note(i);i.focus()}},90)},true);

  // the cursor always shows in these panels, also after a mouse click (the browser hides it then by default)
  (function(){if(document.getElementById('bbNavCss'))return;const st=document.createElement('style');st.id='bbNavCss';st.textContent=
    '.bb-pop input[type=checkbox]:focus,.bb-side summary:focus,.bb-side td.cd:focus,.bb-pop .ft button:focus,.bb-pop .bb-row button:focus{outline:2px solid #bd5103!important;outline-offset:2px}'+
    '.bb-side summary:focus{outline-offset:-2px}';document.head.appendChild(st)})();
  // the key list
  const reg=()=>{if(!window.GroveKeys||!GroveKeys.add){setTimeout(reg,300);return}GroveKeys.add('budget',[
    ['↑ ↓ · Space · Return (+ list)','Move through All, the items and New item · tick · add what’s ticked',null],
    ['← → (line panel tabs)','Money, Tags, More',null],['↑ ↓ (line panel)','Field to field, on to the next tab',null],
    ['Space (line panel)','Tick a tag',null],['[ · ] (line panel)','The line above or below, from any field',null],
    ['↑ ↓ (Globals)','Row to row and onto the group headers',null],['→ · ← (Globals)','Open a group or a global’s details · close it',null],
    ['Tab (any panel)','Every control in order: tabs, headers, fields',null],['Esc (any panel)','Back to the cell you came from',null]])};reg();
  window.GroveBBNav={want:()=>want};
})();
