/* The Grove · the same keys in every data-entry table (Decisions & Keyboard K41–K53, K39, K71).
   Expenses, Incoming, Needs, Gear, Crowdfund, DPR, Scene Data, Lighting Plan, Credits, People and every other table
   with fields. The Budget's own line keys run first and keep their place. Every key presses the same control a click
   would (the table's own add box or + button, its remove, duplicate and move buttons), so Undo, saving and redraws
   stay exactly as they are with the mouse.
     ← → ↑ ↓      move between cells (← → only at the start or end of the text, so the caret still moves inside a cell)
     ⌘Return      add a line          ⌘Delete   remove the line (Undo bar, ⌘Z)
     ⇧⌘D          duplicate the line  ⌥↑ ⌥↓     move the line
     ⌘V           paste cells or lines copied from a spreadsheet
     ⌘I           open the line's panel
     Delete on an importance or weight pip clears it (K41) */
(function(){
  'use strict';
  if(!window.GroveKeys||!GroveKeys._g)return;
  const G=GroveKeys._g;const vis=G.vis;
  const lab=b=>((b.getAttribute('aria-label')||b.title||'')+' '+b.textContent).trim();
  const NOARROW=/^(date|time|month|week|datetime-local|color|range|file|checkbox|radio|button|submit|reset)$/;
  const FIELD='input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([disabled]),select:not([disabled]),textarea:not([disabled])';
  // the table cell a field sits in (only real data tables: a <td> inside a <table>)
  const cellOf=el=>{const td=el&&el.closest&&el.closest('td');return td&&td.closest('table')?td:null};
  const tables=()=>[...document.querySelectorAll('table')].filter(vis);
  const rowsWith=t=>[...t.querySelectorAll('tr')].filter(r=>r.closest('table')===t&&G.fields(r).length);
  // where a field is, in words that survive a redraw: which table, which row with fields, which field in it
  function where(a){const td=cellOf(a);if(!td)return null;const t=td.closest('table');const row=td.parentElement;const ti=tables().indexOf(t);const R=rowsWith(t);
    return {t,ti,ri:R.indexOf(row),fi:G.fields(row).indexOf(a),ci:G.colIndex(a),n:R.length}}
  function at(w,ri,fi){const t=tables()[w.ti];if(!t)return null;const R=rowsWith(t);const r=R[Math.max(0,Math.min(R.length-1,ri))];if(!r)return null;const F=G.fields(r);
    return fi==null?(G.inCol(r,w.ci)||F[0]):F[Math.max(0,Math.min(F.length-1,fi))]}
  function focusF(f){if(!f)return;const g=document.contains(f)?f:G.refind(f);if(!g)return;g.focus();if(g.select&&g.tagName!=='SELECT')try{g.select()}catch(x){}const td=g.closest('td');if(td)G.setStart(td.parentElement,G.colIndex(g))}
  const later=(fn,ms)=>setTimeout(fn,ms||0);
  const own=ev=>ev.defaultPrevented;
  // a field whose arrows belong to it: a picker list, a suggestion list, a date, a select's ↑ ↓ (they open it on a Mac)
  function arrowsOwned(a,k){if(a.isContentEditable)return true;if(a.tagName==='INPUT'&&NOARROW.test(a.type))return true;
    const vert=k==='ArrowUp'||k==='ArrowDown';
    if(vert&&(a.tagName==='SELECT'||a.tagName==='TEXTAREA'||a.getAttribute('list')&&!(a.closest('.cr-t')&&a.value===a.defaultValue)||a.getAttribute('aria-autocomplete')||a.getAttribute('role')==='combobox'))return true;
    if(vert&&document.querySelector('.bb-ac:not([hidden]),.gacct-pop:not([hidden]),[role=listbox]:not([hidden]):not(#lnbox)'))return true;
    return false}
  // ← and → leave a cell only from its edge, with nothing selected
  function atEdge(a,dir){if(a.tagName==='SELECT')return true;let s,e;try{s=a.selectionStart;e=a.selectionEnd}catch(x){s=null}
    if(s==null)return true;const n=String(a.value||'').length;return s===e&&(dir<0?s===0:s===n)}
  function across(a,dir){const td=cellOf(a);const row=td.parentElement;const F=G.fields(row);const i=F.indexOf(a);let f=F[i+dir];
    if(!f){let r=dir>0?row.nextElementSibling:row.previousElementSibling;while(r&&!G.fields(r).length)r=dir>0?r.nextElementSibling:r.previousElementSibling;if(!r)return false;const L=G.fields(r);f=dir>0?L[0]:L[L.length-1]}
    G.commit(a);later(()=>focusF(f));return true}

  // the table's own way to add a line: an add box in it, or the nearest "+ …" / "Add …" button after it
  function addCtl(t){const box=[...t.querySelectorAll('input.cl-add,input.add,input.wr-add,input[placeholder^="+"],input[placeholder^="Add "]')].find(vis);if(box)return {box};
    for(let up=t,n=0;up&&n<3;up=up.parentElement,n++){const B=[...up.querySelectorAll('button')].filter(b=>vis(b)&&!b.disabled&&(b.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_PRECEDING||t.contains(b))&&/^(\+\s|add\b)/i.test(b.textContent.trim()||b.getAttribute('aria-label')||''));
      if(B.length)return {btn:B[0]}}
    return null}
  const rowBtn=(row,re)=>row&&[...row.querySelectorAll('button,[role=button]')].find(b=>vis(b)&&!b.disabled&&!b.classList.contains('gx')&&re.test(lab(b)));
  const RM=/^(remove|delete)\b|^[✕×]$/i;

  document.addEventListener('keydown',ev=>{if(own(ev))return;const a=document.activeElement;if(!a||a===document.body)return;const k=ev.key;const cmd=ev.metaKey||ev.ctrlKey;
    if(document.getElementById('gkHelp')||document.getElementById('gkAsk'))return;
    // K41: Delete on an importance or weight pip clears it
    if((k==='Delete'||k==='Backspace')&&!cmd&&a.closest&&a.closest('.hb-pip')&&a.tagName==='BUTTON'&&window.GroveHat){const m=/GroveHat\.(imp|w)\((.+?),\s*\d+\)/.exec(a.getAttribute('onclick')||'');if(!m)return;
      let arg;try{arg=Function('"use strict";return ('+m[2]+')')()}catch(x){return}ev.preventDefault();ev.stopPropagation();if(m[1]==='imp')GroveHat.imp(arg,null);else GroveHat.w(arg,0);return}
    const td=cellOf(a);const row=td?td.parentElement:(a.matches&&a.matches('tr')?a:null);if(!row)return;
    const typing=G.isTyping(a);
    // K43: arrows between cells
    if(typing&&/^Arrow/.test(k)&&!cmd&&!ev.altKey&&!ev.shiftKey&&td){if(arrowsOwned(a,k))return;
      if(k==='ArrowUp'||k==='ArrowDown'){if(G.vert(a,k==='ArrowDown'?1:-1))ev.preventDefault();return}
      const dir=k==='ArrowRight'?1:-1;if(!atEdge(a,dir))return;if(across(a,dir)){ev.preventDefault();ev.stopPropagation()}return}
    // K45: ⌘Return adds a line
    if(cmd&&k==='Enter'&&!ev.altKey&&!ev.shiftKey){if(typing&&G.ownsEnter(a))return;const t=row.closest('table');const c=t&&addCtl(t);if(!c)return;ev.preventDefault();ev.stopPropagation();
      if(c.box){if(typing)G.commit(a);later(()=>{const b=document.contains(c.box)?c.box:G.refind(c.box);if(b){b.focus();b.select&&b.select()}});return}
      const w=typing?where(a):{ti:tables().indexOf(t),n:rowsWith(t).length,ci:0};if(typing)G.commit(a);
      later(()=>{c.btn.click();later(()=>{const T=tables()[w.ti];if(!T)return;const R=rowsWith(T);if(R.length>w.n)focusF(G.fields(R[R.length-1])[0])},160)});return}
    // K46: ⌘Delete removes the line · ⇧⌘D duplicates it
    if(cmd&&(k==='Backspace'||k==='Delete')&&!ev.shiftKey&&!ev.altKey){const b=rowBtn(row,RM);if(!b)return;ev.preventDefault();ev.stopPropagation();const w=typing?where(a):null;if(typing)a.blur();
      b.click();later(()=>G.undoBar('Line removed'),120);if(w)later(()=>focusF(at(w,w.ri,w.fi)),160);return}
    if(cmd&&ev.shiftKey&&k.toLowerCase()==='d'&&!ev.altKey){const b=rowBtn(row,/duplicate/i);if(!b)return;ev.preventDefault();ev.stopPropagation();const w=typing?where(a):null;if(typing)G.commit(a);
      b.click();if(w)later(()=>focusF(at(w,w.ri+1,w.fi)),160);return}
    // K47: ⌥↑ ⌥↓ move the line (where the table has Move up / Move down)
    if(ev.altKey&&!cmd&&(k==='ArrowUp'||k==='ArrowDown')){const up=k==='ArrowUp';const b=rowBtn(row,up?/move (it )?up|^↑$|^▲$/i:/move (it )?down|^↓$|^▼$/i);if(!b)return;ev.preventDefault();ev.stopPropagation();
      const w=typing?where(a):null;if(typing)G.commit(a);b.click();if(w)later(()=>focusF(at(w,w.ri+(up?-1:1),w.fi)),160);return}
    // K50: ⌘I opens the line's panel
    if(cmd&&k.toLowerCase()==='i'&&!ev.shiftKey&&!ev.altKey){const b=rowBtn(row,/^(open|details|more)\b/i);const tr=row.matches('tr[onclick],tr[data-open]')?row:null;if(!b&&!tr)return;ev.preventDefault();ev.stopPropagation();
      if(typing)G.commit(a);if(b)b.click();else tr.click();return}
  },true);

  // K48: ⌘V of cells copied from a spreadsheet fills across and down, one field at a time (each saves as if typed)
  document.addEventListener('paste',ev=>{const a=ev.target;if(!a||!/^(INPUT|TEXTAREA)$/.test(a.tagName)||!cellOf(a))return;
    const txt=(ev.clipboardData&&ev.clipboardData.getData('text/plain'))||'';if(!/\t/.test(txt)&&!(a.tagName==='INPUT'&&/\n./.test(txt.replace(/\r/g,''))))return;
    const rows=txt.replace(/\r/g,'').replace(/\n+$/,'').split('\n').map(r=>r.split('\t'));if(rows.length===1&&rows[0].length===1)return;
    ev.preventDefault();ev.stopPropagation();const w=where(a);if(!w)return;let put=0,miss=0;
    const set=(f,v)=>{if(f.tagName==='SELECT'){const o=[...f.options].find(o=>o.value===v||o.textContent.trim().toLowerCase()===String(v).trim().toLowerCase());if(!o)return false;f.value=o.value}else f.value=v;
      f.__dirty=true;f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}));return true};
    (async()=>{for(let r=0;r<rows.length;r++){for(let c=0;c<rows[r].length;c++){const T=tables()[w.ti];if(!T){miss++;continue}const R=rowsWith(T);const row=R[w.ri+r];
          const F=row?G.fields(row):[];const f=F[w.fi+c];if(!f){miss++;continue}if(set(f,rows[r][c]))put++;else miss++;await new Promise(z=>setTimeout(z,40))}}
      G.toast(miss?`Pasted ${put} cells. ${miss} didn’t fit: add lines, then paste the rest.`:`Pasted ${put} cells`)})()},true);

  // K39: Travel. Tab reaches each person on the board; Return opens their panel. On the map, a pin takes Return and arrows.
  const tabify=()=>{for(const p of document.querySelectorAll('.jb-wrap [data-pid]:not([tabindex])')){p.tabIndex=0;p.setAttribute('role','button')}};
  new MutationObserver(tabify).observe(document.documentElement,{childList:true,subtree:true});
  GroveKeys.add('call',[
    ['Return on a person','Open their panel (Travel board)',(ev,t)=>{if(t||ev.key!=='Enter'||ev.metaKey||ev.ctrlKey)return false;const a=document.activeElement;const p=a&&a.matches&&a.matches('.jb-wrap [data-pid]')?a:null;
      if(!p||!window.GroveTravel)return false;GroveTravel.pickP(p.dataset.pid);return true}],
    ['Tab · Return · arrows on the map','Reach a pin, select it, nudge it (⇧ ten times as far)',(ev,t)=>!t&&!!window.GroveTMap&&!!GroveTMap.keyPin&&GroveTMap.keyPin(ev)]],true);
})();
