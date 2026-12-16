/* The Grove · Budget & Books keys (Decisions & Keyboard K54–K61, K67, K68, K73–K84; K60 / K67 selections feed K46–K48).
   Mac keys only, no number keys. Runs before the Budget's own keys (window, capture), so a selection of several
   lines is handled here and a single line falls through to the Budget's own ⌘Return, ⇧⌘D, ⌘Delete and ⌥↑ ⌥↓. */
(function(){
  'use strict';
  if(!window.GroveBB||!window.GroveKeys)return;
  const B=GroveBB,K=GroveKeys;
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const onBudget=()=>{try{return window.GroveBoard&&GroveBoard.tool()==='budget'&&B.tab_==='Budget'}catch(x){return false}};
  const atAcct=()=>onBudget()&&B.lvl_==='acct';
  const rows=()=>(B.LN().A[B.curA_]||[]);
  const can=()=>B.canEdit()&&!B.locked();
  const cellKey=el=>{const k=el&&el.dataset&&el.dataset.k;return k&&el.closest&&el.closest('.bb-t')&&/^[^.~]+\.[a-z]+$/.test(k)?k.split('.'):null};
  const focusCell=(id,f,sel)=>setTimeout(()=>{const el=document.querySelector(`.bb-t [data-k="${id}.${f}"]`)||document.querySelector(`.bb-t [data-k="${id}.d"]`);if(el){el.focus();if(sel!==false&&el.select&&el.tagName==='INPUT')try{el.select()}catch(x){}el.scrollIntoView({block:'nearest'})}},50);
  const toast2=t=>{try{toast(t)}catch(x){}};
  const undoBar=t=>{try{K._g.undoBar(t)}catch(x){}};
  const allSel=el=>el&&el.tagName==='INPUT'&&(el.value===''||(el.selectionStart===0&&el.selectionEnd===el.value.length));

  // ---------- K60 / K67: a selection of lines (⇧↑ ⇧↓, ⇧Space, ⇧⌘Space); K46–K48, ⌘G, T, F and ⌃Return act on all of it
  let S=new Set(),anchor=null,selAcct=null;
  function clearSel(){if(!S.size)return;S=new Set();anchor=null;mark()}
  function mark(){if(!atAcct()||B.curA_!==selAcct){if(S.size){S=new Set();anchor=null}}
    for(const tr of document.querySelectorAll('.bb-t tr.bb-msel'))tr.classList.remove('bb-msel');
    for(const id of S){const el=document.querySelector(`.bb-t [data-k="${id}.d"]`);const tr=el&&el.closest('tr');if(tr)tr.classList.add('bb-msel')}
    const c=document.getElementById('bbSelN');const n=S.size;
    if(n>1){const h=document.querySelector('.bb-one .bb-bar');if(h&&!c){const s=document.createElement('span');s.id='bbSelN';s.className='bb-seln';h.appendChild(s)}const x=document.getElementById('bbSelN');if(x)x.textContent=`${n} lines selected`}else if(c)c.remove()}
  const lineIds=()=>rows().filter(r=>r.k==='line').map(r=>r.id);
  function selRange(a,b){const L=rows().map(r=>r.id);const i=L.indexOf(a),j=L.indexOf(b);if(i<0||j<0)return;const lo=Math.min(i,j),hi=Math.max(i,j);const ok=new Set(lineIds());
    S=new Set(L.slice(lo,hi+1).filter(id=>ok.has(id)));selAcct=B.curA_;mark()}
  // the lines a key acts on: the selection, or the focused line
  function targets(id){if(S.size&&(!id||S.has(id)))return rows().filter(r=>S.has(r.id)).map(r=>r.id);return id?[id]:[]}
  let moTimer=0;const mo=new MutationObserver(()=>{if(moTimer)return;moTimer=requestAnimationFrame(()=>{moTimer=0;if(onBudget())mark()})});
  const startMo=()=>{const m=document.getElementById('main');if(m)mo.observe(m,{childList:true,subtree:true});else setTimeout(startMo,500)};startMo();
  document.addEventListener('mousedown',ev=>{if(!S.size||ev.shiftKey)return;if(ev.target.closest('.bb-ask,.bb-kp'))return;clearSel()},true);

  // ---------- a small list box: type to find, ↑ ↓ to move, Return to pick (or tick), Esc to close
  function listBox(title,items,onPick,opt){opt=opt||{};document.querySelectorAll('.bb-kp').forEach(x=>x.remove());const prev=document.activeElement;
    const w=document.createElement('div');w.className='bb-kp';w.setAttribute('role','dialog');w.setAttribute('aria-label',title);
    w.innerHTML=`<div class="bb-kpb"><b>${e(title)}</b><input type="search" class="bb-fld" autocomplete="off" spellcheck="false" aria-label="${e(title)}" placeholder="${e(opt.ph||'Type to find')}"><div class="bb-kpl" role="listbox"></div>${opt.foot?`<div class="bb-kpf">${e(opt.foot)}</div>`:''}</div>`;
    const i=w.querySelector('input'),box=w.querySelector('.bb-kpl');let at=0,L=[];
    const close=back=>{w.remove();if(back!==false)try{const g=prev&&document.contains(prev)?prev:null;if(g)g.focus()}catch(x){}if(opt.onClose)opt.onClose()};
    const draw=()=>{const q=i.value.trim().toLowerCase();const all=typeof items==='function'?items():items;L=all.filter(x=>!q||(x.l+' '+(x.s||'')+' '+(x.k||'')).toLowerCase().includes(q));
      if(opt.make&&q&&!all.some(x=>x.l.toLowerCase()===q))L.push({l:i.value.trim(),s:opt.make,isNew:true});at=Math.max(0,Math.min(at,L.length-1));
      box.innerHTML=L.map((x,n)=>`<button type="button" role="option" data-n="${n}" class="${n===at?'on':''}${opt.stack?' st':''}" aria-selected="${n===at}">${opt.ticks?`<span class="tk">${x.on?'✓':''}</span>`:''}<b>${e(x.l)}</b>${x.s?`<span>${e(x.s)}</span>`:''}</button>`).join('')||`<div class="none">Nothing matches</div>`;
      const o=box.querySelector('.on');if(o)o.scrollIntoView({block:'nearest'})};
    const pick=()=>{const x=L[at];if(!x)return;const keep=onPick(x,i.value.trim());if(keep===true){i.value='';draw();i.focus()}else close(keep==='stay'?false:true)};
    i.addEventListener('input',()=>{at=0;draw()});
    i.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();at=Math.max(0,Math.min(L.length-1,at+(ev.key==='ArrowDown'?1:-1)));draw()}
      else if(ev.key==='Enter'){ev.preventDefault();pick()}else if(ev.key==='Escape'){ev.preventDefault();close()}
      else if(opt.keys&&opt.keys(ev,L[at],close)){ev.preventDefault()}});
    w.addEventListener('mousedown',ev=>{if(ev.target===w){ev.preventDefault();close();return}const b=ev.target.closest('[data-n]');if(b){ev.preventDefault();at=+b.dataset.n;pick()}});
    document.body.appendChild(w);draw();i.focus();return {redraw:draw,close}}

  // ---------- K54 / then a code or name: jump to an account
  function acctList(){const C=B.chart(),L=B.LN(),out=[];for(const c of Object.keys(C).sort((a,b)=>+a-+b))for(const a of Object.keys(C[c].acc).sort((x,y)=>+x-+y)){const x=C[c].acc[a];
      out.push({l:`${a} ${x.name||''}`,s:C[c].name||'',k:a,code:a,used:(L.A[a]||[]).length>0})}return out.sort((x,y)=>(y.used-x.used)||(+x.code-+y.code))}
  function jump(){listBox('Go To Account',acctList(),x=>{openAcct(x.code,'d');return false},{ph:'Type a code or a name'})}
  function openAcct(code,f){B.lvl('acct',code);const R=rows();if(R.length){const r=R.find(z=>z.k==='line')||R[0];focusCell(r.id,f||'d')}
    else if(can())setTimeout(()=>{try{B.add('line','')}catch(x){}},60)}

  // ---------- K55 [ ] previous or next account, same column
  function usedAccts(){const C=B.chart(),L=B.LN(),out=[];for(const c of Object.keys(C).sort((a,b)=>+a-+b))for(const a of Object.keys(C[c].acc).sort((x,y)=>+x-+y))if((L.A[a]||[]).length)out.push(a);return out}
  function stepAcct(dir,f){const A=usedAccts();const i=A.indexOf(String(B.curA_));const n=A[i+dir];if(!n){toast2(dir>0?'This is the last account with lines':'This is the first account with lines');return}
    const at=document.activeElement;let row=0;const k=cellKey(at);if(k){row=Math.max(0,rows().filter(r=>r.k==='line').findIndex(r=>r.id===k[0]))}
    B.lvl('acct',n);const R=rows().filter(r=>r.k==='line');if(!R.length){const r=rows()[0];if(r)focusCell(r.id,'d');else toast2(`${n} has no lines yet`);return}
    setTimeout(()=>{const has=x=>!!document.querySelector(`.bb-t [data-k="${x.id}.${f||'d'}"]`);const i=Math.min(row,R.length-1);const r=has(R[i])?R[i]:R.slice(i).find(has)||R.slice(0,i).reverse().find(has)||R[i];focusCell(r.id,f||'d')},20)}

  // ---------- K73 ⌘G group the lines (inside whatever they sit under); K74 ⇧⌘G ungroup
  function group(id){const T=targets(id);if(!T.length||!can())return;const R=rows();const first=R.find(r=>r.id===T[0]);const pr=first.pr||'';
    const ids=T.filter(x=>{const r=R.find(z=>z.id===x);return r&&r.k==='line'&&(r.pr||'')===pr});const gid=B.nid();
    B.mutL(L=>{const X=L.A[B.curA_];const pick=X.filter(r=>ids.includes(r.id));const at=X.findIndex(r=>r.id===ids[0]);const rest=X.filter(r=>!ids.includes(r.id));
      // keep the group where its first line was
      let j=0;for(let n=0;n<at;n++)if(!ids.includes(X[n].id))j++;rest.splice(j,0,Object.assign({id:gid,k:'group',d:'',n:ids.length},pr?{pr}:{}),...pick);L.A[B.curA_]=rest},1);
    S=new Set();mark();focusCell(gid,'d')}
  function innerGroup(id){const R=rows();const r=R.find(z=>z.id===id);if(!r)return null;if(r.k==='group')return id;const X=B.calc().rows[id];return X&&X.grp||null}
  function ungroup(id){const gid=innerGroup(id);if(!gid||!can()){toast2('This line isn’t in a group');return}const R=rows();const g=R.find(z=>z.id===gid);const first=R[R.indexOf(g)+1];
    B.mutL(L=>{L.A[B.curA_]=L.A[B.curA_].filter(z=>z.id!==gid)},1);undoBar(`Ungrouped ${g.d||'the group'}`);if(first)focusCell(first.id,'d')}

  // ---------- K46 / K47 on a selection: ⇧⌘D duplicate, ⌘Delete remove, ⌥↑ ⌥↓ move
  function dupSel(f){const T=targets();if(!T.length||!can())return;const R=rows();const src=R.filter(r=>T.includes(r.id));const last=T[T.length-1];const map={};
    const out=src.map(r=>{const n=JSON.parse(JSON.stringify(r));n.id=B.nid();map[r.id]=n.id;delete n.n;return n});
    B.mutL(L=>{const X=L.A[B.curA_];const i=X.findIndex(r=>r.id===last);X.splice(i+1,0,...out)},1);S=new Set(out.map(r=>r.id));selAcct=B.curA_;mark();focusCell(out[0].id,f)}
  function delSel(f){const T=targets();if(!T.length||!can())return;const R=rows();const after=R.slice(R.findIndex(r=>r.id===T[T.length-1])+1).find(r=>!T.includes(r.id))||R.slice().reverse().find(r=>!T.includes(r.id));
    B.mutL(L=>{L.A[B.curA_]=L.A[B.curA_].filter(r=>!T.includes(r.id))},1);S=new Set();mark();undoBar(`${T.length} lines removed`);if(after)focusCell(after.id,f)}
  function moveSel(dir,f,id){const T=targets();if(!T.length||!can())return;const R=rows();const idx=T.map(x=>R.findIndex(r=>r.id===x)).sort((a,b)=>a-b);const pr=(R[idx[0]].pr||'');
    if(idx.some(i=>(R[i].pr||'')!==pr))return;const lo=idx[0],hi=idx[idx.length-1];const n=dir<0?R[lo-1]:R[hi+1];if(!n||n.k!=='line'||(n.pr||'')!==pr)return;
    B.mutL(L=>{const X=L.A[B.curA_];const blk=X.filter(r=>T.includes(r.id));const rest=X.filter(r=>!T.includes(r.id));let j=rest.findIndex(r=>r.id===n.id);if(dir>0)j++;rest.splice(j,0,...blk);L.A[B.curA_]=rest},1);mark();focusCell(id,f,false)}

  // ---------- K76 T tags · K77 F fringes, on the selected lines (or the line whose ⋯ has focus)
  const BASE=['DEFERRED','SAG-AFTRA','OUTSIDE CREW','IN-KIND'];
  const tcase=s=>/^(SAG-AFTRA|IATSE|DGA|NYU|BG|COI|VFX|SFX)$/.test(String(s))?String(s):String(s||'').charAt(0)+String(s||'').slice(1).toLowerCase();
  function tags(ids){if(!ids.length||!can())return;const all=()=>{const b=B.BB();const R=rows().filter(r=>ids.includes(r.id));const set=new Set(BASE.concat(b.tags||[]));
      for(const a in B.LN().A)for(const r of B.LN().A[a])(r.tg||[]).forEach(t=>set.add(t));
      return [...set].map(t=>({l:tcase(t),k:t,t,on:R.every(r=>(r.tg||[]).includes(t))}))};
    const lb=listBox(ids.length>1?`Tags · ${ids.length} Lines`:'Tags',all,(x,typed)=>{const t=(x.isNew?typed:x.t).toUpperCase();if(!t)return true;const on=x.isNew?true:!x.on;
      B.mutL(L=>{for(const r of L.A[B.curA_])if(ids.includes(r.id)){const s=new Set(r.tg||[]);on?s.add(t):s.delete(t);r.tg=[...s]}},1);
      if(x.isNew)B.mutBB(b=>{b.tags=b.tags||[];if(b.tags.includes(t)||BASE.includes(t))return false;b.tags.push(t)},1);return true},
      {ticks:true,make:'New tag',foot:'Return ticks or unticks · Esc closes'})}
  function fringes(ids){ids=ids.filter(x=>{const r=rows().find(z=>z.id===x);return r&&r.k!=='group'});if(!ids.length||!can())return;const R=rows().filter(r=>ids.includes(r.id));
    const one=R.length===1?R[0].f||'':null;const anyPr=R.some(r=>r.k==='line'&&r.pr);
    const L=[{l:anyPr?'Same as person':'None',k:'',on:one===''}].concat(B.pkgs().map(p=>({l:p.name,k:p.id,on:one===p.id})));
    listBox(ids.length>1?`Fringes · ${ids.length} Lines`:'Fringes',L,x=>{B.mutL(Lx=>{for(const r of Lx.A[B.curA_])if(ids.includes(r.id)){if(x.k)r.f=x.k;else delete r.f}},1);return false},{ticks:true})}

  // ---------- K78 the globals list under a cell: ↑ ↓, Return or Tab puts it in, Esc closes it
  const gpEl=()=>document.querySelector('.bb-gp');
  function gpMove(dir){const g=gpEl();const L=[...g.querySelectorAll('button')];let i=L.findIndex(b=>b.classList.contains('on'));i=Math.max(0,Math.min(L.length-1,i+dir));L.forEach((b,n)=>b.classList.toggle('on',n===i));L[i].scrollIntoView({block:'nearest'})}
  function gpPut(t){const g=gpEl();const b=g.querySelector('button.on')||g.querySelector('button');if(!b)return;const k=t.dataset.k;
    b.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true}));
    setTimeout(()=>{const el=document.querySelector(`.bb-t [data-k="${k}"]`);if(el){el.focus();const v=el.dataset.f!=null?el.dataset.f:el.value;el.value=v;try{el.setSelectionRange(v.length,v.length)}catch(x){}}},60)}

  // ---------- K79 ⌥⌘G the Globals panel; Esc goes back to the same cell
  let backTo=null;
  function globalsPanel(){const a=document.activeElement;backTo=a&&a.dataset&&a.dataset.k&&a.closest('.bb-t')?a.dataset.k:null;if(!B.panel_)B.panel();B.ptab('Globals');
    setTimeout(()=>{const s=document.querySelector('.bb-side [data-k="bbps"]');if(s){s.focus();s.select()}},60)}

  // ---------- K81 / K82 where a global is used: Return on it lists every line; [ ] steps through them
  function uses(code){const C=B.chart(),L=B.LN(),out=[];const re=new RegExp('(^|[^A-Z0-9_])'+code.replace(/[^A-Z0-9_]/gi,'')+'($|[^A-Z0-9_])','i');
    for(const c of Object.keys(C).sort((a,b)=>+a-+b))for(const a of Object.keys(C[c].acc).sort((x,y)=>+x-+y)){const R=L.A[a]||[];const per={};R.forEach(r=>{if(r.k==='person')per[r.id]=r.d});
      for(const r of R){if(r.k!=='line')continue;for(const [f,nm] of [['a','Amount'],['x','X'],['r','Rate']]){const v=r[f];if(typeof v==='string'&&re.test(v))out.push({a,id:r.id,f,l:`${r.d||'Line'}${r.pr&&per[r.pr]?' · '+per[r.pr]:''}`,s:`${B.acctText(a)} · ${nm}: ${v}`,k:a})}}}
    return out}
  let useList=null,useAt=0;
  function openUse(u,keep){B.lvl('acct',u.a);focusCell(u.id,u.f);if(keep&&useList)setTimeout(()=>{if(useList)useList.redraw()},80)}
  function showUses(code){const U=uses(code);if(!U.length){toast2(`No line uses ${code} yet`);return}useAt=0;
    useList=listBox(`Lines Using ${code} · ${U.length}`,U,(x)=>{openUse(x);useList=null;return 'stay'},{stack:true,foot:'Return opens · [ ] previous or next use',onClose:()=>{useList=null},
      keys:(ev,x)=>{if(ev.key!=='['&&ev.key!==']')return false;useAt=Math.max(0,Math.min(U.length-1,useAt+(ev.key===']'?1:-1)));const u=U[useAt];
        B.lvl('acct',u.a);setTimeout(()=>{const el=document.querySelector(`.bb-t [data-k="${u.id}.${u.f}"]`);const tr=el&&el.closest('tr');if(tr){tr.scrollIntoView({block:'center'});tr.classList.add('bb-useat');setTimeout(()=>tr.classList.remove('bb-useat'),1400)}
          const i=document.querySelector('.bb-kp input');if(i)i.focus();const lb=document.querySelectorAll('.bb-kp [data-n]');lb.forEach((b,n)=>b.classList.toggle('on',n===useAt))},90);return true}})}

  // ---------- the keys
  window.addEventListener('keydown',ev=>{if(!onBudget()||document.querySelector('.bb-ask,.bb-kp,#gkHelp,#gkAsk'))return;
    const t=ev.target,k=ev.key,cmd=ev.metaKey||ev.ctrlKey,typing=t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName);const lvl=B.lvl_;const ck=cellKey(t);
    const stop=()=>{ev.preventDefault();ev.stopPropagation()};
    // globals list open under a cell (K78)
    if(gpEl()&&ck&&/^(a|x|r)$/.test(ck[1])){if(k==='ArrowDown'||k==='ArrowUp'){stop();gpMove(k==='ArrowDown'?1:-1);return}
      if((k==='Enter'||k==='Tab')&&!cmd&&!ev.altKey&&!ev.shiftKey){stop();gpPut(t);return}if(k==='Escape'){stop();gpEl().remove();return}}
    // Esc in the Globals panel goes back to the cell (K79)
    if(k==='Escape'&&backTo&&t&&t.closest&&t.closest('.bb-side')){stop();const el=document.querySelector(`.bb-t [data-k="${backTo}"]`);backTo=null;if(el){el.focus();if(el.select)el.select()}return}
    // Return on a global's code in the panel (K81)
    if(k==='Enter'&&!cmd&&t&&t.dataset&&t.dataset.g){stop();showUses(t.dataset.g);return}
    // ⌥Return a new line inside a note (K68)
    if(k==='Enter'&&ev.altKey&&!cmd&&t&&t.tagName==='TEXTAREA'){stop();const i=t.selectionStart,j=t.selectionEnd;t.setRangeText('\n',i,j,'end');t.dispatchEvent(new Event('input',{bubbles:true}));return}
    // Esc clears a selection first
    if(k==='Escape'&&S.size){stop();clearSel();return}
    // ⌃` show formulas (K80)
    if(ev.ctrlKey&&!ev.metaKey&&(k==='`'||ev.code==='Backquote')){stop();const a=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.k;B.showF();toast2(B.showF_?'Showing formulas · ⌃` again for results':'Showing results');if(a)setTimeout(()=>{const el=document.querySelector(`[data-k="${a}"]`);if(el)el.focus()},40);return}
    // ⌥⌘G Globals panel (K79)
    if(cmd&&ev.altKey&&(k.toLowerCase()==='g'||ev.code==='KeyG')){stop();globalsPanel();return}
    // ⇧⌘↑ the Topsheet with the row you came from (K84)
    if(cmd&&ev.shiftKey&&k==='ArrowUp'&&lvl!=='top'){stop();const c=B.cur_;B.lvl('top');setTimeout(()=>B.navTo(c),40);return}
    // / then a code or name (K54), outside a field
    if(k==='/'&&!typing&&!cmd){stop();jump();return}
    // the account list: → opens, ← backs up a level (K56)
    if((lvl==='top'||lvl==='cat')&&!typing&&!cmd&&!ev.altKey&&!ev.shiftKey&&(k==='ArrowRight'||k==='ArrowLeft')){stop();
      if(k==='ArrowRight'){const r=document.querySelector('.bb-nav tbody tr.bb-sel a[onclick]');if(r){r.click();setTimeout(()=>{if(B.lvl_==='cat')B.navTo('');if(B.lvl_==='acct'){const R2=rows();if(R2[0])focusCell(R2[0].id,'d')}},60)}}
      else if(lvl==='cat'){const c=B.cur_;B.lvl('top');setTimeout(()=>B.navTo(c),40)}return}
    if(lvl==='acct'&&!typing&&!cmd&&(k==='['||k===']')&&!(t&&t.closest&&t.closest('.bb-drawer'))){stop();stepAcct(k===']'?1:-1,'d');return}
    if(lvl!=='acct')return;
    // inside the account's lines
    if(t&&t.closest&&t.closest('.bb-t')&&(k==='['||k===']')&&!cmd&&ck&&(/^(a|x|r|u)$/.test(ck[1])||allSel(t))){stop();stepAcct(k===']'?1:-1,ck[1]);return}
    const id=ck?ck[0]:(t&&t.closest&&(()=>{const m=/row:([^'"]+)/.exec(t.getAttribute('onclick')||'');return m&&m[1]})());
    // ⇧Space the line, ⇧⌘Space every line (K67)
    if(k===' '&&ev.shiftKey&&ck&&(cmd||allSel(t))){stop();if(cmd){S=new Set(lineIds());selAcct=B.curA_;anchor=ck[0];mark();toast2(`${S.size} lines selected`)}else{const r=rows().find(z=>z.id===ck[0]);if(r&&r.k==='line'){S.has(ck[0])?S.delete(ck[0]):S.add(ck[0]);anchor=ck[0];selAcct=B.curA_;mark()}}return}
    // ⇧↑ ⇧↓ extend the selection (K60)
    if(ck&&ev.shiftKey&&!cmd&&!ev.altKey&&(k==='ArrowUp'||k==='ArrowDown')&&t.tagName!=='SELECT'&&t.tagName!=='TEXTAREA'){stop();const R=rows();const L=R.filter(r=>r.k==='line'||r.id===ck[0]).map(r=>r.id);const i=L.indexOf(ck[0]);const n=L[i+(k==='ArrowDown'?1:-1)];
      if(!anchor||!S.size){anchor=ck[0]}if(!n){selRange(anchor,ck[0]);return}selRange(anchor,n);t.blur();focusCell(n,ck[1]);return}
    // plain ↑ ↓ or Return leave a selection behind
    if(S.size&&!ev.shiftKey&&!cmd&&!ev.altKey&&(k==='ArrowUp'||k==='ArrowDown'))clearSel();
    // ⌃Return the typed value into every selected line (K83)
    if(ev.ctrlKey&&!ev.metaKey&&k==='Enter'&&ck&&S.size>1){stop();const v=t.value;const f=ck[1];if(!can())return;const T=targets(ck[0]);if(!T.includes(ck[0]))T.push(ck[0]);
      for(const x of T)B.cell(x,f,v);B.render2();toast2(`${T.length} lines set`);focusCell(ck[0],f);return}
    // ⌘G group, ⇧⌘G ungroup (K73 K74)
    if(cmd&&!ev.altKey&&(k.toLowerCase()==='g'||ev.code==='KeyG')&&id){stop();t.blur&&t.blur();ev.shiftKey?ungroup(id):group(id);return}
    // ⌥← fold, ⌥→ open a group or person line (K75)
    if(ev.altKey&&!cmd&&(k==='ArrowLeft'||k==='ArrowRight')&&id){const r=rows().find(z=>z.id===id);let h=r&&(r.k==='group'||r.k==='person')?r:null;
      if(!h&&r){const g=innerGroup(id);h=g?rows().find(z=>z.id===g):r.pr?rows().find(z=>z.id===r.pr):null}
      if(h){stop();const shut=new Set(B.BB().shut||[]);if((k==='ArrowLeft')!==shut.has(h.id))B.shut(h.id);focusCell(h.id,'d',false)}return}
    // ⇧⌘Return a heading row below: a person (labor accounts) or a group (K58)
    if(cmd&&ev.shiftKey&&k==='Enter'&&id){stop();if(!can())return;const R=rows();const r=R.find(z=>z.id===id);let ac=null;try{ac=B.acctOf(B.curA_)}catch(x){}
      const labor=ac&&B.isLabor&&B.isLabor(ac);if(labor){t.blur&&t.blur();B.add('line',id);return}
      const gid=B.nid();const pr=r&&(r.k==='person'?r.id:r.pr)||'';
      B.mutL(L=>{const X=L.A[B.curA_];let i=X.findIndex(z=>z.id===id);if(X[i].k==='person'){while(i+1<X.length&&X[i+1].pr===X[i].id)i++}X.splice(i+1,0,Object.assign({id:gid,k:'group',d:''},pr?{pr}:{}))},1);focusCell(gid,'d');return}
    // T tags, F fringes on the selection or the ⋯ in focus (K76 K77)
    if(!cmd&&!ev.altKey&&!ev.shiftKey&&(k==='t'||k==='f'||k==='T'||k==='F')&&(S.size||(t&&t.classList&&t.classList.contains('bb-more')))){const T=targets(id);if(!T.length)return;stop();(k.toLowerCase()==='t'?tags:fringes)(T);return}
    // a selection takes ⇧⌘D, ⌘Delete, ⌥↑ ⌥↓ for all its lines (K46–K48 with K60)
    if(S.size>1&&ck){if(cmd&&ev.shiftKey&&k.toLowerCase()==='d'){stop();t.blur();dupSel(ck[1]);return}
      if(cmd&&!ev.shiftKey&&(k==='Backspace'||k==='Delete')){stop();t.blur();delSel(ck[1]);return}
      if(ev.altKey&&!cmd&&(k==='ArrowUp'||k==='ArrowDown')){stop();t.blur();moveSel(k==='ArrowDown'?1:-1,ck[1],ck[0]);return}}
  },true);

  // ---------- one key list (K61): ? shows these with the site-wide keys; ⌘ Keys opens the same list
  K.add('budget',[
    ['/','Go to an account by code or name',null],['[ · ]','Previous or next account with lines, same column',null],['→ · ←','Open a category or account · back up a level',null],
    ['⇧⌘↑','Back to the Topsheet',null],['Return · ⇧Return','Save and move down · up',null],['⌘Return','New line',null],['⇧⌘Return','A person (cast and crew accounts) or group line below',null],
    ['⇧↑ · ⇧↓','Select several lines',null],['⇧Space · ⇧⌘Space','Select the line · every line in the account',null],
    ['⌘D','Fill down from the line above',null],['⇧⌘D','Duplicate the line or selected lines',null],['⌘Delete','Remove the line or selected lines (Undo brings them back)',null],['⌥↑ · ⌥↓','Move the line or selected lines',null],
    ['⌘G · ⇧⌘G','Group the lines · ungroup',null],['⌥← · ⌥→','Fold or open a group or person',null],['T · F','Tags · fringes of the selected lines',null],
    ['⌃Return','Put the typed value in every selected line',null],['⌘I','Line details',null],['⌘↓ · ⌘↑','Open a line’s items · back to the account',null],['⌘C · ⌘V','Copy and paste a line, or an account’s lines',null],
    ['A global’s name','In Amount, X or Rate: ↑ ↓ pick, Return or Tab puts it in, Esc closes',null],['⌥⌘G','Globals panel (Esc goes back to the cell)',null],
    ['Return on a global','Every line that uses it (in the Globals panel) · [ ] steps through them',null],['⌃`','Show formulas or results',null],['⌥Return','A new line inside a note',null]],true);

  (function(){if(document.getElementById('bbkCss'))return;const s=document.createElement('style');s.id='bbkCss';s.textContent=`
  .bb-t tr.bb-msel>td{background:#fbe3d3!important;box-shadow:inset 0 1px 0 #bd5103,inset 0 -1px 0 #bd5103}.bb-t tr.bb-useat>td{background:#fbe3d3!important}
  .bb-seln{font:900 11.5px Lato,sans-serif;color:#fff;background:#bd5103;padding:3px 8px;align-self:center}
  textarea.bb-note{resize:none;overflow:hidden;font:inherit;width:100%;min-width:140px;box-sizing:border-box;line-height:1.35;vertical-align:top}
  .bb-side td.cd:focus{outline:2px solid #bd5103}
  .bb-kp{position:fixed;inset:0;z-index:620;background:rgba(17,17,17,.35);display:flex;justify-content:center;align-items:flex-start;padding-top:90px}
  .bb-kpb{width:440px;max-width:94%;background:#fff;border:1.5px solid #111;box-shadow:0 18px 50px rgba(0,0,0,.3);padding:14px 16px;font:13px Lato,sans-serif;color:#111;display:flex;flex-direction:column;gap:8px}
  .bb-kpb>b{font:600 21px "EB Garamond",serif}.bb-kpl{max-height:320px;overflow:auto;display:flex;flex-direction:column}
  .bb-kpl button{display:flex;gap:10px;align-items:baseline;text-align:left;border:0;border-top:1px solid #ece6da;background:#fff;padding:6px 8px;font:13px Lato,sans-serif;color:#111;cursor:pointer}
  .bb-kpl button span{color:#111;font-size:12px}.bb-kpl button.on{background:#111;color:#fff}.bb-kpl button.on span{color:#fff}.bb-kpl .tk{width:14px;flex:none;font-weight:900}
  .bb-kpl button.st{flex-direction:column;gap:1px}.bb-kpl .none{padding:8px;font-style:italic}.bb-kpf{font:700 11.5px Lato,sans-serif}.bb-gp button.on{background:#111;color:#fff}.bb-gp button.on span{color:#fff}`;document.head.appendChild(s)})();
  window.GroveBBKeys={sel:()=>[...S],uses,clearSel};
})();
