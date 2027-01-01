/* The Grove · the last of the site-wide keys (Decisions & Keyboard K46, K47, K51, K58, K62, K63, K70, K72 is in grove-lined.js).
   Loaded after grove-bbkeys.js. Mac keys only, no number keys. Each key calls the same thing a click would, so Undo,
   saving and redraws stay exactly as they are with the mouse.
     ⇧⌘Return      a new Light ID (Lighting Plan) · a new scene (Shot List)
     ⌘Return       Expenses: the next expense, carrying the date and account · Needs: add the need, or go to its add box
     ⌥⌘Return      Needs: send the focused need to the Budget
     T             in a date field: today
     ⇧⌘D · ⌥↑ ⌥↓   duplicate / move a line in Needs, Gear, Credits, DPR Overtime (Expenses: duplicate)
     ⌘Delete       remove a need (Undo bar)
     ⌘↓ · ⌘↑       go down to a line's account or panel, and back up to the same line
     Space + drag · ⌘+ ⌘− · ⇧⌘F   move around, zoom and fit on the map, the stripboard and the call sheet (scrolling stays) */
(function(){
  'use strict';
  if(!window.GroveKeys||!GroveKeys._g)return;
  const K=GroveKeys,G=K._g,vis=G.vis;
  const q=(s,r)=>[...(r||document).querySelectorAll(s)].filter(vis);
  const toast2=t=>{try{toast(t)}catch(x){}};
  const pg=()=>{try{return typeof page!=='undefined'?page:''}catch(x){return ''}};
  const tool=()=>{try{return GroveBoard.tool()}catch(x){return ''}};
  const cmdOnly=ev=>(ev.metaKey||ev.ctrlKey)&&!ev.altKey&&!ev.shiftKey;
  const later=(fn,ms)=>setTimeout(fn,ms||0);
  const commitActive=()=>{const a=document.activeElement;if(a&&G.isTyping(a)){G.commit(a)}};

  // ---------- K58 · ⇧⌘Return: a new heading row (Lighting Plan: a Light ID · Shot List: a scene)
  K.add('seq',[['⇧⌘Return','A new Light ID (Lighting Plan) · a new scene (Shot List)',(ev)=>{if(!(ev.metaKey||ev.ctrlKey)||!ev.shiftKey||ev.altKey||ev.key!=='Enter')return false;
    if(pg()==='Lighting Plan'&&typeof lpNew==='function'){commitActive();later(()=>lpNew(),20);return true}
    if(pg()==='Shot List'&&typeof seqAdd==='function'&&window.GroveAsk){commitActive();
      GroveAsk.text('New Scene','','Scene number, like 12 or 12A').then(v=>{v=String(v||'').trim().replace(/^sc\.?\s*/i,'');if(!v)return;seqAdd(v);toast2(`Scene ${v} added with its first shot`)});return true}
    return false}]],true);

  // ---------- K62 · Expenses: ⌘Return adds the next expense with the date and account carried over; ⇧⌘D duplicates
  const onExp=()=>tool()==='budget'&&window.GroveBB&&GroveBB.tab_==='Expenses'&&window.GroveBBX;
  K.add('budget',[
    ['⌘Return','Expenses: the next expense, with the date and account carried over',(ev)=>{if(!cmdOnly(ev)||ev.key!=='Enter'||!onExp())return false;
      const editing=!!GroveBBX.cur();const a=document.activeElement;if(editing&&a&&G.isTyping(a))a.blur();later(()=>editing?GroveBBX.addNext():GroveBBX.add(),40);return true}],
    ['⇧⌘D','Expenses: duplicate the expense being edited',(ev)=>{if(!(ev.metaKey||ev.ctrlKey)||!ev.shiftKey||ev.altKey||ev.key.toLowerCase()!=='d'||!onExp()||!GroveBBX.cur())return false;
      const a=document.activeElement;if(a&&G.isTyping(a))a.blur();later(()=>GroveBBX.dup(),40);return true}],
    ['⌥↑ ⌥↓','Expenses are listed by date: change the date to move one',(ev)=>{if(!ev.altKey||ev.metaKey||ev.ctrlKey||!/^Arrow(Up|Down)$/.test(ev.key)||!onExp()||!GroveBBX.cur())return false;
      toast2('Expenses are listed by date. Change the date to move one.');return true}]],true);

  // ---------- T in a date field: today (beside ⌃;)
  const iso=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
  document.addEventListener('keydown',ev=>{const a=ev.target;if(!a||a.tagName!=='INPUT'||a.type!=='date'||a.disabled||a.readOnly)return;
    if(ev.key.toLowerCase()!=='t'||ev.metaKey||ev.ctrlKey||ev.altKey)return;ev.preventDefault();ev.stopPropagation();a.value=iso();G.commit(a)},true);

  // ---------- K63 + K46 / K47 · Needs and Gear: rows take the keyboard
  // Needs, By Day, To Do and Returns draw .nx-rw rows; Gear's are still table rows
  const ROW='tr.r[onclick^="GroveNeeds.pick"],.nx .nx-rw[tabindex]';
  const ndRows=()=>q(ROW);
  const ndId=tr=>{if(tr&&tr.dataset.nd)return tr.dataset.nd;const m=tr&&/GroveNeeds\.pick\('([^']+)'\)/.exec(tr.getAttribute('onclick')||'');return m?m[1]:null};
  const ndRow=id=>ndRows().find(tr=>ndId(tr)===id);
  const focusNd=id=>{for(const ms of [90,350,800])later(()=>{const a=document.activeElement;if(a&&a!==document.body&&!(a.matches&&a.matches(ROW))&&ms>90)return;const r=ndRow(id);if(r&&document.activeElement!==r){r.focus({preventScroll:true});r.scrollIntoView({block:'nearest'})}},ms)};
  const tabify=()=>{for(const tr of document.querySelectorAll('tr.r[onclick^="GroveNeeds.pick"]:not([tabindex])')){tr.tabIndex=0;tr.setAttribute('role','button')}};
  new MutationObserver(tabify).observe(document.documentElement,{childList:true,subtree:true});
  const focusedNd=()=>{const a=document.activeElement;const tr=a&&a.closest&&a.closest(ROW);if(tr)return ndId(tr);
    const on=ndRows().find(r=>r.classList.contains('on'));const inPanel=a&&a.closest&&a.closest('#pp');return on&&(inPanel||a===document.body)?ndId(on):null};
  const addBoxFor=tr=>{const t=tr&&tr.closest('table,.nx-g');return t&&t.querySelector('input.nd-add')};
  K.add('needs',[
    ['↑ ↓ · Return on a need','Move between needs · open it',(ev,t)=>{if(t||ev.metaKey||ev.ctrlKey||ev.altKey||ev.shiftKey)return false;const a=document.activeElement;
      let tr=a&&a.matches&&a.matches(ROW)?a:null;const on=ndRows().find(r=>r.classList.contains('on'));
      if(!tr&&/^Arrow(Up|Down)$/.test(ev.key)&&(!a||a===document.body||a.closest&&a.closest('.nx-rw')&&a.type==='checkbox')){tr=a&&a!==document.body?a.closest('.nx-rw'):on;if(!tr){const f=q('.nx .nx-rw[tabindex]')[0];if(!f)return false;f.focus();f.scrollIntoView({block:'nearest'});return true}}
      if(!tr)return false;
      if(ev.key==='Enter'){const id=ndId(tr);tr.click();if(id)focusNd(id);return true}
      if(ev.key==='ArrowUp'||ev.key==='ArrowDown'){const R=ndRows();const i=R.indexOf(tr);const n=R[i+(ev.key==='ArrowDown'?1:-1)];
        // with a need open, the next one opens as you move (a gear row opens on Gear, so it is only reached)
        if(n){const id=ndId(n);if(on&&n.matches('.nx-rw')&&id&&/^GroveNeeds\.pick/.test(n.getAttribute('onclick')||'')){GroveNeeds.pick(id);focusNd(id)}else n.focus();n.scrollIntoView({block:'nearest'})}return true}return false}],
    ['Space on a need','Tick Ready (By Day) or Back (Returns)',(ev,t)=>{if(t||ev.key!==' '||ev.metaKey||ev.ctrlKey||ev.altKey)return false;const a=document.activeElement;if(!a||!a.matches||!a.matches('.nx .nx-rw[tabindex]'))return false;const b=a.querySelector('.nx-ckc input');if(!b||b.disabled)return false;const id=ndId(a);b.click();if(id)focusNd(id);return true}],
    ['⌘Return','Add the need (and keep the box open), or go to the add box',(ev)=>{if(!cmdOnly(ev)||ev.key!=='Enter')return false;const a=document.activeElement;
      if(a&&a.matches&&a.matches('input.nd-add')){const v=a.value.trim();const m=/^Add a need to (.+)$/.exec(a.getAttribute('aria-label')||'');if(!v||!m){a.focus();return true}a.value='';GroveNeeds.add(m[1],v);return true}
      const tr=a&&a.closest&&a.closest(ROW);const box=(tr&&addBoxFor(tr))||q('input.nd-add')[0];if(!box){if(pg()!=='Needs')return false;GroveNeeds.newNeed();return true}box.focus();box.scrollIntoView({block:'nearest'});return true}],
    ['⌥⌘Return','Send the need to the Budget',(ev)=>{if(!(ev.metaKey||ev.ctrlKey)||!ev.altKey||ev.shiftKey||ev.key!=='Enter')return false;const id=focusedNd();if(!id)return false;GroveNeeds.send(id);focusNd(id);return true}],
    ['⇧⌘D','Duplicate the need',(ev)=>{if(!(ev.metaKey||ev.ctrlKey)||!ev.shiftKey||ev.altKey||ev.key.toLowerCase()!=='d')return false;const id=focusedNd();if(!id)return false;
      const before=new Set(ndRows().map(ndId));GroveNeeds.dup(id);later(()=>{const n=ndRows().find(tr=>!before.has(ndId(tr)));if(n)n.focus()},120);return true}],
    ['⌥↑ ⌥↓','Move the need up or down',(ev)=>{if(!ev.altKey||ev.metaKey||ev.ctrlKey||!/^Arrow(Up|Down)$/.test(ev.key))return false;const a=document.activeElement;if(a&&G.isTyping(a))return false;
      const id=focusedNd();if(!id)return false;GroveNeeds.mv(id,ev.key==='ArrowUp'?-1:1);focusNd(id);return true}],
    ['⌘Delete','Remove the need (Undo bar)',(ev)=>{if(!cmdOnly(ev)||!(ev.key==='Backspace'||ev.key==='Delete'))return false;const a=document.activeElement;if(a&&G.isTyping(a))return false;
      const id=focusedNd();if(!id)return false;const R=ndRows();const i=R.findIndex(tr=>ndId(tr)===id);const nx=R[i+1]||R[i-1];const nid=nx&&ndId(nx);
      if(GroveNeeds.rm(id)){later(()=>G.undoBar('Need Deleted'),120);if(nid)focusNd(nid)}return true}]],true);

  // ---------- K46 / K47 · Credits lines and DPR Overtime rows (no buttons for these; the keys only)
  const fieldIx=(row,a)=>G.fields(row).indexOf(a);
  K.add('credits',[
    ['⇧⌘D · ⌥↑ ⌥↓','Duplicate a credit line · move it inside its section',(ev)=>{const a=document.activeElement;const tr=a&&a.closest&&a.closest('tr.cr-r[data-id]');if(!tr||!window.GroveCredits)return false;
      const id=tr.dataset.id;const fi=fieldIx(tr,a);
      if((ev.metaKey||ev.ctrlKey)&&ev.shiftKey&&!ev.altKey&&ev.key.toLowerCase()==='d'){if(G.isTyping(a))G.commit(a);later(()=>{const nw=GroveCredits.dup(id);later(()=>{const r=nw&&document.querySelector(`tr.cr-r[data-id="${nw}"]`);const f=r&&G.fields(r)[Math.max(0,fi)];if(f)f.focus()},160)},30);return true}
      if(ev.altKey&&!ev.metaKey&&!ev.ctrlKey&&/^Arrow(Up|Down)$/.test(ev.key)){if(G.isTyping(a))G.commit(a);later(()=>{GroveCredits.mv(id,ev.key==='ArrowUp'?-1:1);later(()=>{const r=document.querySelector(`tr.cr-r[data-id="${id}"]`);const f=r&&G.fields(r)[Math.max(0,fi)];if(f)f.focus();else if(r)r.scrollIntoView({block:'nearest'})},160)},30);return true}
      return false}]],true);
  K.add('dpr',[
    ['⇧⌘D · ⌥↑ ⌥↓','Duplicate an Overtime row · move it',(ev)=>{const a=document.activeElement;const m=a&&a.dataset&&/^ot(\d+):(\w)$/.exec(a.dataset.k||'');if(!m||!window.GroveDPR)return false;const i=+m[1],f=m[2];
      if((ev.metaKey||ev.ctrlKey)&&ev.shiftKey&&!ev.altKey&&ev.key.toLowerCase()==='d'){G.commit(a);later(()=>{GroveDPR.otDup(i);later(()=>{const n=document.querySelector(`[data-k="ot${i+1}:${f}"]`);if(n)n.focus()},200)},30);return true}
      if(ev.altKey&&!ev.metaKey&&!ev.ctrlKey&&/^Arrow(Up|Down)$/.test(ev.key)){const j=i+(ev.key==='ArrowUp'?-1:1);if(j<0||!document.querySelector(`[data-k="ot${j}:${f}"]`))return true;
        G.commit(a);later(()=>{GroveDPR.otMv(i,j-i);later(()=>{const n=document.querySelector(`[data-k="ot${j}:${f}"]`);if(n)n.focus()},200)},30);return true}
      return false}]],true);

  // ---------- K51 · ⌘↓ goes down to a line's account or panel; ⌘↑ comes back up to the same line
  let back=null;
  const rowLabel=tr=>(tr.textContent||'').replace(/\s+/g,' ').trim().slice(0,60);
  function down(ev){if(!cmdOnly(ev)||ev.key!=='ArrowDown')return false;const a=document.activeElement;
    // Expenses: the line's Budget account
    if(onExp()&&GroveBBX.cur()){const ac=document.querySelector('#pp select[data-k^="x."][data-k$=".acct"]');const code=(ac&&ac.value||'').trim().split(/\s/)[0];
      if(!code){toast2('Pick an account first');return true}back={kind:'exp',id:GroveBBX.cur()};if(G.isTyping(a))a.blur();later(()=>GroveBB.go('Budget','acct',code),40);return true}
    const tr=a&&a.closest&&a.closest('tr');if(!tr||tr.closest('.bb-one'))return false;
    const b=[...tr.querySelectorAll('button')].find(x=>vis(x)&&/^(review|open)\b/i.test(x.textContent.trim()));
    if(!b&&!tr.matches('tr[onclick]'))return false;back={kind:'row',tool:tool(),page:pg(),bb:window.GroveBB?GroveBB.tab_:null,label:rowLabel(tr)};if(G.isTyping(a))G.commit(a);(b||tr).click();return true}
  function up(ev){if(!cmdOnly(ev)||ev.key!=='ArrowUp'||!back)return false;if(window.GroveBB&&tool()==='budget'&&GroveBB.tab_==='Budget'&&GroveBB.lvl_==='sub')return false;
    const B=back;back=null;
    if(B.kind==='exp'){GroveBB.go('Expenses');later(()=>GroveBBX.edit(B.id),80);return true}
    const go=()=>{const tr=[...document.querySelectorAll('tr')].filter(vis).find(r=>rowLabel(r)===B.label);if(!tr)return;if(!tr.hasAttribute('tabindex'))tr.tabIndex=-1;
      const f=G.fields(tr)[0];(f||tr).focus({preventScroll:true});tr.scrollIntoView({block:'nearest'})};
    try{if(tool()!==B.tool)GroveShell.tool(B.tool)}catch(x){}
    later(()=>{try{if(B.bb&&window.GroveBB&&GroveBB.tab_!==B.bb)GroveBB.go(B.bb);else if(B.page&&pg()!==B.page){page=B.page;render()}}catch(x){}
      const pp=document.querySelector('#panel.open .pclose');if(pp)pp.click();later(go,120)},60);return true}
  for(const t of ['budget','needs','people','clear','call','dpr','onset','credits','postsch','sched','seq','hat'])K.add(t,[['⌘↓ · ⌘↑','Go down to a line’s account or panel · back up to the same line',ev=>down(ev)||up(ev)]]);

  // ---------- K70 · Space held + drag moves around; ⌘+ ⌘− zoom; ⇧⌘F fits. Map, stripboard, call sheet. Scrolling stays as it was.
  const Z=new Map();
  function view(){const t=tool();
    if(t==='call'&&window.GroveTMap&&GroveTMap.on&&GroveTMap.on())return {key:'map',map:true,el:GroveTMap.host()};
    if(t==='sched'&&pg()==='Schedule'){const el=q('#main table.bd')[0]||q('#main .bd')[0];if(el)return {key:'sb',el}}
    if(t==='call'){const el=q('.cs-sheets .cs-sheet,.cs-sheets')[0];if(el)return {key:'cs',el}}
    return null}
  const scroller=el=>{for(let p=el.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);if(/(auto|scroll)/.test(s.overflow+s.overflowX+s.overflowY)&&(p.scrollHeight>p.clientHeight+2||p.scrollWidth>p.clientWidth+2))return p}return document.scrollingElement};
  const apply=()=>{const v=view();if(!v||v.map)return;const z=Z.get(v.key);if(z==null)return;if(v.el.style.zoom!==String(z))v.el.style.zoom=String(z)};
  new MutationObserver(()=>{if(Z.size)requestAnimationFrame(apply)}).observe(document.documentElement,{childList:true,subtree:true});
  // the stripboard has its own zoom (− 100% + in its bar, GroveBreak): the keys press it so the readout stays true
  const sbZ=()=>{const b=document.querySelector('.bzoom b');return b?parseInt(b.textContent,10)||100:100};
  function zoom(v,d){if(v.key==='sb'&&window.GroveBreak&&GroveBreak.zoom){GroveBreak.zoom(d>0?1:-1);return}const z0=Z.get(v.key)||1;const z=d===0?1:Math.max(.4,Math.min(2.5,Math.round((z0*(d>0?1.15:1/1.15))*100)/100));Z.set(v.key,z);v.el.style.zoom=String(z)}
  function fit(v){if(v.map){GroveTMap.fit();return}
    if(v.key==='sb'&&window.GroveBreak&&GroveBreak.zoom){const sc=scroller(v.el);const W=(sc===document.scrollingElement?innerWidth:sc.clientWidth)-4;
      for(let i=0;i<12;i++){const z0=sbZ();GroveBreak.zoom(1);if(sbZ()===z0)break}
      for(let i=0;i<12;i++){const el=view().el;if(el.getBoundingClientRect().width<=W)break;const z0=sbZ();GroveBreak.zoom(-1);if(sbZ()===z0)break}return}const sc=scroller(v.el);const z0=Z.get(v.key)||1;const w=v.el.scrollWidth*z0,h=v.el.scrollHeight*z0;
    const W=(sc===document.scrollingElement?innerWidth:sc.clientWidth)-8,Hh=(sc===document.scrollingElement?innerHeight:sc.clientHeight)-8;
    const z=Math.max(.4,Math.min(1,Math.min(W/w,v.key==='cs'?Hh/h:9)*z0));Z.set(v.key,Math.round(z*100)/100);v.el.style.zoom=String(Z.get(v.key));sc.scrollLeft=0}
  window.addEventListener('keydown',ev=>{const a=document.activeElement;if(a&&G.isTyping(a))return;if(!(ev.metaKey||ev.ctrlKey)||ev.altKey)return;
    const k=ev.key;const inc=k==='='||k==='+',dec=k==='-'||k==='_',ft=ev.shiftKey&&k.toLowerCase()==='f';if(!inc&&!dec&&!ft)return;const v=view();if(!v)return;
    ev.preventDefault();ev.stopPropagation();if(ft)return fit(v);if(v.map)return GroveTMap.zoomBy(inc?1:-1);zoom(v,inc?1:-1)},true);
  let space=false,drag=null;
  const css=document.createElement('style');css.textContent='body.gk-pan,body.gk-pan *{cursor:grab!important}body.gk-pan.gk-drag,body.gk-pan.gk-drag *{cursor:grabbing!important;user-select:none!important}';document.head.appendChild(css);
  window.addEventListener('keydown',ev=>{if(ev.key!==' '||ev.metaKey||ev.ctrlKey||ev.altKey)return;const a=document.activeElement;if(a&&(G.isTyping(a)||a.tagName==='BUTTON'||a.getAttribute('role')==='button'))return;
    const v=view();if(!v)return;ev.preventDefault();if(!space){space=true;document.body.classList.add('gk-pan')}},true);
  window.addEventListener('keyup',ev=>{if(ev.key!==' '||!space)return;space=false;drag=null;document.body.classList.remove('gk-pan','gk-drag')},true);
  window.addEventListener('blur',()=>{space=false;drag=null;document.body.classList.remove('gk-pan','gk-drag')});
  window.addEventListener('mousedown',ev=>{if(!space||ev.button!==0)return;const v=view();if(!v||v.map)return;const sc=scroller(v.el);
    drag={sc,x:ev.clientX,y:ev.clientY,l:sc.scrollLeft,t:sc.scrollTop};document.body.classList.add('gk-drag');ev.preventDefault();ev.stopPropagation()},true);
  window.addEventListener('mousemove',ev=>{if(!drag)return;drag.sc.scrollLeft=drag.l-(ev.clientX-drag.x);drag.sc.scrollTop=drag.t-(ev.clientY-drag.y);ev.preventDefault()},true);
  window.addEventListener('mouseup',()=>{if(!drag)return;drag=null;document.body.classList.remove('gk-drag')},true);
  window.addEventListener('click',ev=>{if(space){ev.preventDefault();ev.stopPropagation()}},true);
  for(const t of ['sched','call'])K.add(t,[['Space + drag · ⌘+ ⌘− · ⇧⌘F','Move around · zoom in or out · fit it on screen (map, stripboard, call sheet)',null]]);

  // ---------- Budget: the + pop by keyboard (Who? list, then the phase or item checklist), ⌘Return on an empty account,
  //            the line panel (⌘I goes into it, Esc back to the cell, it follows the line you move to, [ ] step lines), ? on a cell
  const onBud=()=>tool()==='budget'&&window.GroveBB&&GroveBB.tab_==='Budget';
  const addPop=()=>[...document.querySelectorAll('.bb-one .bb-pop,.bb-pop')].find(p=>vis(p)&&!p.classList.contains('bb-drawer')&&p.querySelector('[onclick^="GroveBB.addCancel"]'));
  const boxes=p=>[...p.querySelectorAll('input[type=checkbox]')].filter(vis);
  const addBtn=p=>[...p.querySelectorAll('button')].find(b=>/^GroveBB\.addGo/.test(b.getAttribute('onclick')||''));
  let popIx=0,popSig='';
  // keep the cursor in the checklist through its redraws (ticking redraws the pop)
  new MutationObserver(()=>{const p=addPop();if(!p){popSig='';return}const B=boxes(p);const sig=p.querySelector('h4')?p.querySelector('h4').textContent:'';
    const a=document.activeElement;if(a&&p.contains(a))return;
    if(B.length){if(sig!==popSig){popSig=sig;popIx=0}const b=B[Math.min(popIx,B.length-1)];if(b&&(a===document.body||!a||!document.contains(a)))b.focus({preventScroll:true})}}).observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('focusin',ev=>{const p=addPop();if(!p||!p.contains(ev.target))return;const i=boxes(p).indexOf(ev.target);if(i>=0)popIx=i},true);
  K.add('budget',[
    ['↑ ↓ · Space · Return in the + list','Move through the people or items, tick with Space, Return adds what’s ticked',(ev)=>{const p=addPop();if(!p)return false;const a=document.activeElement;const k=ev.key;
      if(ev.metaKey||ev.ctrlKey||ev.altKey)return false;
      const L=[...p.querySelectorAll('.lst button.it')].filter(vis);const qi=p.querySelector('input[data-k="bbpq"]');
      if(qi&&L.length){ // Who?
        if(k==='ArrowDown'||k==='ArrowUp'){const i=L.indexOf(a);const n=k==='ArrowDown'?(i<0?L[0]:L[Math.min(L.length-1,i+1)]):(i<=0?qi:L[i-1]);n.focus();return true}
        if(k==='Enter'&&a===qi){L[0].click();return true}return false}
      const B=boxes(p);if(!B.length)return false;
      if(k==='ArrowDown'||k==='ArrowUp'){const i=B.indexOf(a);const n=B[Math.max(0,Math.min(B.length-1,(i<0?-1:i)+(k==='ArrowDown'?1:-1)))]||B[0];n.focus();return true}
      if(k==='Enter'&&!ev.shiftKey&&(B.includes(a)||a===document.body||!p.contains(a))){const b=addBtn(p);if(b&&!b.disabled){b.click();return true}return false}
      if(k===' '&&B.includes(a)){a.click();return true}
      return false}],
    ['⌘Return on an empty account','Open the + to add the first line',(ev)=>{if(!cmdOnly(ev)||ev.key!=='Enter'||!onBud()||GroveBB.lvl_!=='acct')return false;const a=document.activeElement;
      if(a&&a.closest&&a.closest('.bb-t [data-k]'))return false;const b=[...document.querySelectorAll('#main button')].find(x=>vis(x)&&x.textContent.trim()==='+');if(!b)return false;b.click();setTimeout(()=>{const i=document.querySelector('.bb-pop input[data-k="bbpq"],.bb-pop input[data-k="bbnew"]');const p=addPop();if(i)i.focus();else if(p){const B=boxes(p);if(B[0])B[0].focus()}},80);return true}]],true);

  // the line panel
  let cellK=null;
  const drawer=()=>q('.bb-drawer')[0];
  const firstIn=d=>[...(d.querySelector('.bb-sec')||d).querySelectorAll('button,select,input,textarea,[tabindex="0"],summary')].filter(x=>vis(x)&&!x.disabled&&!/close/i.test(x.getAttribute('aria-label')||x.textContent.trim()))[0];
  const lineSet=()=>{try{return new Set((GroveBB.LN().A[GroveBB.curA_]||[]).filter(r=>r.k==='line').map(r=>r.id))}catch(x){return new Set()}};
  const cellOfKey=k=>document.querySelector(`.bb-t [data-k="${k}"]`);
  window.addEventListener('keydown',ev=>{if(!onBud()||GroveBB.lvl_!=='acct')return;const a=document.activeElement;
    if((ev.metaKey||ev.ctrlKey)&&!ev.shiftKey&&!ev.altKey&&ev.key.toLowerCase()==='i'){const c=a&&a.closest&&a.closest('.bb-t [data-k]');if(c)cellK=c.dataset.k;
      setTimeout(()=>{const d=drawer();if(d){const f=firstIn(d);if(f)f.focus({preventScroll:true})}},120);return}
    const d=drawer();if(!d)return;
    if(ev.key==='Escape'&&cellK){const k=cellK;setTimeout(()=>{if(drawer())return;const c=cellOfKey(k);if(c){c.focus();try{c.select&&c.select()}catch(x){}}},90);return}
    // [ ] in the panel: the line above or below, panel following
    if((ev.key==='['||ev.key===']')&&!ev.metaKey&&!ev.ctrlKey&&!ev.altKey&&a&&d.contains(a)&&!(a.tagName==='INPUT'&&a.type!=='checkbox')&&a.tagName!=='TEXTAREA'){
      ev.preventDefault();ev.stopImmediatePropagation();const lines=lineSet();const R=[...document.querySelectorAll('.bb-t [data-k$=".d"]')].filter(x=>vis(x)&&lines.has(x.dataset.k.split('.')[0]));const ids=R.map(x=>x.dataset.k.split('.')[0]);
      const cur=cellK?cellK.split('.')[0]:null;let i=ids.indexOf(cur);i=Math.max(0,Math.min(ids.length-1,i+(ev.key===']'?1:-1)));const nx=R[i];if(!nx||ids[i]===cur)return;
      openFor(nx,true)}},true);
  function openFor(cell,keepIn){const rid=cell.dataset.k.split('.')[0];cellK=cell.dataset.k;GroveBB.pop('row:'+rid);cell.scrollIntoView({block:'nearest'});
    if(keepIn)setTimeout(()=>{const d=drawer();const a=document.activeElement;if(d&&!(a&&d.contains(a))){const f=firstIn(d);if(f)f.focus({preventScroll:true})}},160);return rid}
  // the panel follows the line you move to (↑ ↓, Return, a click)
  document.addEventListener('focusin',ev=>{if(!onBud())return;const c=ev.target.closest&&ev.target.closest('.bb-t [data-k]');if(!c)return;const d=drawer();if(!d)return;
    const rid=c.dataset.k.split('.')[0];const cur=cellK?cellK.split('.')[0]:null;cellK=c.dataset.k;if(rid===cur)return;
    if(!lineSet().has(rid))return;setTimeout(()=>{if(drawer())GroveBB.pop('row:'+rid)},0)},true);

  // ? on a Budget cell that isn't being typed in (its text all selected, as when you arrive with the arrows): the key list
  window.addEventListener('keydown',ev=>{if(ev.key!=='?'||ev.metaKey||ev.ctrlKey||ev.altKey)return;const a=document.activeElement;
    if(!a||a.tagName!=='INPUT'||!a.closest||!a.closest('.bb-t,.bb-one'))return;const v=a.value||'';let all=false;try{all=v.length>0&&a.selectionStart===0&&a.selectionEnd===v.length}catch(x){}
    if(!all)return;ev.preventDefault();ev.stopImmediatePropagation();K.help()},true);
  window.GroveMoreKeys={view,zoomOf:k=>k==='sb'?sbZ()/100:(Z.get(k)||1)};
})();
