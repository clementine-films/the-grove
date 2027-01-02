/* The Grove · one keyboard for every tool (Mac keys only; no Home/End, no number keys).
   Letter keys and G sequences work only when you aren't typing in a field; while typing, every letter just types.
   Esc leaves a field first. Each tool adds its own keys with GroveKeys.add(tool,[[keys,does,fn,when]]) and its print
   page with GroveKeys.print(tool,fn); ? lists the keys of the tool you're in.
   Undo: ⌘Z / ⇧⌘Z undo or redo my last change in the tool I'm in (GroveData's record-layer Undo), never a teammate's. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const toolId=()=>{try{return window.GroveBoard&&GroveBoard.tool()||''}catch(x){return ''}};
  const H=()=>{try{return window.GroveShell&&GroveShell.handle()}catch(x){return null}};
  const isTyping=el=>!!el&&(el.tagName==='TEXTAREA'||el.tagName==='SELECT'||el.isContentEditable||(el.tagName==='INPUT'&&!['checkbox','radio','button','submit','range','color','file','reset'].includes(el.type)));
  const vis=el=>!!el&&!el.closest('[hidden]')&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
  const REG={},PRINT={};
  function add(tool,list,first){REG[tool]=first?list.concat(REG[tool]||[]):(REG[tool]||[]).concat(list)}
  function print(tool,fn){PRINT[tool]=fn}

  // ---------- the site-wide keys, as ? lists them
  const EVERY=[['⌘K','Jump To'],['Esc','Leave a field unchanged, or close the topmost menu, panel or box'],['⌘Z · ⇧⌘Z','Undo · Redo in this tool'],['⌘P','Print this tool’s print page'],
    ['?','This list'],['/','Search this page'],['G then H','The Hub'],['G then P','Producer Hat'],['G then B','Back to the tool you were just in'],['⇧C','Open or close comments']];
  const ROWS=[['↑ ↓','Move between rows'],['Return on a row','Open its panel'],['Return in a field','Save and move down to the next row'],['⇧Return','Save and move up one row'],['Tab · ⇧Tab','Save and move across; wraps to the next row'],
    ['⌥Return','A new line inside a notes cell'],['Delete','Remove the focused row (Undo brings it back)'],['Space','Tick or untick the focused box'],['[ · ]','Previous or next item while its panel stays open'],
    ['← →','Previous or next day'],['⌘\'','Copy the value from the cell above'],['⌘D','Fill down from the cell above'],['= at the start','Math in a number cell (=350*3)'],['⌃;','Today’s date in a date cell'],
    ['← → ↑ ↓ in a table','Move between cells (← → at the start or end of the text)'],['⌘Return in a table','Add a line'],['⌘Delete in a table','Remove the line (Undo brings it back)'],['⇧⌘D','Duplicate the line'],['⌥↑ ⌥↓','Move the line up or down'],['⌘V','Paste cells or lines from a spreadsheet'],['⌘I','Open the line’s panel']];
  // G then a letter: the tabs of each tool (first letter where it's free; H, P and B are kept for the Hub, Producer Hat and Back)
  const TABS={sched:{S:['Schedule','Board'],C:['Schedule','Calendar'],D:['Schedule','Day Schedule'],O:['Schedule','DOOD'],M:['Schedule','Schedule Summary'],U:['Schedule','Suggestions'],N:['Scene Data'],Y:null},
    seq:{S:['Shot List'],O:['Day Shooting Order'],L:['Lighting Plan'],Q:['Equipment'],T:['Timing'],K:['Checks'],R:['Revisions']},
    dpr:{F:['tab','Front'],K:['tab','Back']},
    needs:{N:['Needs'],D:['By Day'],T:['To Do'],R:['Returns'],G:['Gear']},
    hat:{D:['The Squeeze','Decide'],S:['The Squeeze','Status'],L:['Decision Log']},
    budget:{U:['tab','Budget'],E:['tab','Expenses'],I:['tab','Incoming'],C:['tab','Cash'],N:['tab','Needs']}};
  function tabKeys(t){const out={};const fixed=TABS[t]||{};const used=new Set(['H','P','B']);
    for(const k in fixed){used.add(k);if(fixed[k])out[k]=fixed[k]}
    // every other page of the tool's side menu, by its first free letter
    const pages=toolPages(t);for(const p of pages){if(Object.values(out).some(v=>v&&v[v.length-1]===p))continue;
      const L=[...p.toUpperCase()].filter(c=>/[A-Z]/.test(c));const k=L.find(c=>!used.has(c));if(!k)continue;used.add(k);out[k]=[p]}
    return out}
  function toolPages(t){try{return [...document.querySelectorAll('.wrap .side .nav a, .wrap .side button[data-pg], .wrap nav:not(.bb-crumb) a')].map(a=>a.textContent.trim()).filter(Boolean)}catch(x){return []}}
  // go to a tab: the page in the side menu, then (when given) the tab inside it, by its words on screen
  function goTab(spec){if(!spec)return;const i=1;if(spec[0]!=='tab'){try{if(typeof page!=='undefined'&&page!==spec[0]&&typeof go==='function')go(spec[0])}catch(x){}}
    const want=spec[i];if(!want)return;setTimeout(()=>{const b=[...document.querySelectorAll('.wrap button, .wrap a, .wrap [role=tab]')].find(x=>vis(x)&&x.textContent.trim().replace(/\s+\d+$/,'')===want);if(b)b.click()},0)}

  // ---------- Esc: a field first (left unchanged), then the topmost thing open
  const focusVal=new WeakMap();
  document.addEventListener('focusin',ev=>{const t=ev.target;if(isTyping(t)&&t.tagName!=='SELECT')focusVal.set(t,t.isContentEditable?t.innerHTML:t.value)},true);
  const ESC=[];// a tool's own closer, newest first: GroveKeys.esc(fn) returns a remover; fn returns true when it closed something
  function esc(fn){ESC.unshift(fn);return ()=>{const i=ESC.indexOf(fn);if(i>=0)ESC.splice(i,1)}}
  const OVER='#gJump:not([hidden]),#gPrompt,.gpr,[role=dialog],dialog[open],.sunov,.bb-pop,.bb-ask,.modal,.ov,.ovl,.cl-mod,.cs-mod,.gp-mod,.lv-dlg,.menu:not([hidden]),.gk-panel,.wrap .panel.open';
  function closeTop(){for(const fn of ESC){try{if(fn())return true}catch(x){}}
    const L=[...document.querySelectorAll(OVER)].filter(vis);if(!L.length)return false;
    const z=el=>{let n=0,x=el;while(x&&x!==document.body){const v=parseInt(getComputedStyle(x).zIndex);if(!isNaN(v))n=Math.max(n,v);x=x.parentElement}return n};
    L.sort((a,b)=>z(b)-z(a)||(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?1:-1));const top=L[0];
    if(top.id==='gJump'){top.hidden=true;return true}
    if(top.id==='gPrompt'&&window.GroveShell){GroveShell.closePrompt();return true}
    // a panel's own ✕ first: the Shot List's and Lighting Plan's is not a button, and Esc then pressed the first chip's ✕ (it took the shot's Type off)
    if(top.matches('.panel')){const pc=top.querySelector('.pclose');if(pc&&vis(pc)){pc.click();return true}}
    const btn=[...top.querySelectorAll('button,a,[role=button]')].find(b=>vis(b)&&(/^(close|cancel)/i.test(b.getAttribute('aria-label')||b.title||'')||/^(✕|×|✖|Close|Cancel|Done)$/.test(b.textContent.trim())||b.matches('[data-cancel],.x,.close,.cls')));
    if(btn){btn.click();return true}
    if(top.classList.contains('menu')||top.hasAttribute('hidden')){top.hidden=true;return true}
    if(top.matches('.panel.open')){top.classList.remove('open');try{selSc=null;selDay=null;selB=null;elSel=null;castSel=null;locSel=null;seqSel=null}catch(x){}try{render()}catch(x){}return true}
    if(top.matches('.gpr,.sunov,.ov,.ovl,.modal')){top.remove();return true}
    return false}

  // ---------- Undo and Redo (the header's ↶ ↷ and ⌘Z / ⇧⌘Z)
  function scope(){return toolId()||'site'}
  function undoGo(dir){const h=H();if(!h||!h.undo)return;
    // an edit still waiting to be saved becomes its own step first
    try{if(h.ownStep)h.ownStep();if(typeof saveNow==='function')(h.joinStep?h.joinStep(()=>saveNow()):saveNow())}catch(x){}h.undoStep&&h.undoStep();
    const ids=dir<0?h.undo(scope()):h.redo(scope());if(!ids){toast2(dir<0?'Nothing to undo':'Nothing to redo');return}
    try{if(window.GroveBoard&&GroveBoard.refresh)GroveBoard.refresh()}catch(x){}
    buttons()}
  function buttons(){const h=H();const u=$('undoB'),r=$('redoB');if(u)u.disabled=!(h&&h.canUndo&&h.canUndo(scope()));if(r)r.disabled=!(h&&h.canRedo&&h.canRedo(scope()))}
  function toast2(t){try{if(typeof toast==='function')toast(t)}catch(x){}}

  // ---------- data entry: Return moves down, Tab moves across (as in Excel)
  const cellOf=el=>el.closest('td,th');
  const fields=row=>[...row.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([disabled]),select:not([disabled]),textarea:not([disabled]),[contenteditable=true]')].filter(vis);
  let startCol=null,startRow=null;
  function colIndex(el){const td=cellOf(el);if(!td)return -1;const row=td.parentElement;let i=0;for(const c of row.children){if(c===td)return i;i+=c.colSpan||1}return -1}
  function inCol(row,ci){let i=0;for(const c of row.children){const w=c.colSpan||1;if(ci>=i&&ci<i+w){const f=fields(c);return f[0]||null}i+=w}return null}
  function vert(el,dir){const td=cellOf(el);if(!td)return false;let row=td.parentElement;const ci=(startRow===row&&startCol!=null)?startCol:colIndex(el);
    let r=row;for(let n=0;n<400;n++){r=dir>0?r.nextElementSibling:r.previousElementSibling;
      if(!r){const tb=(dir>0?row.parentElement.nextElementSibling:row.parentElement.previousElementSibling);if(tb&&/TBODY/.test(tb.tagName)){r=dir>0?tb.firstElementChild:tb.lastElementChild;if(!r)return false}else return false}
      const f=inCol(r,ci);if(f){commit(el);startRow=r;startCol=ci;setTimeout(()=>{const g=document.contains(f)?f:refind(f);if(g){g.focus();if(g.select)try{g.select()}catch(x){}}},0);return true}}
    return false}
  // a redraw after saving may have replaced the field: find its new copy
  function refind(f){try{const s=GroveKeep.sig(f);for(const x of document.getElementsByTagName(f.tagName))if(GroveKeep.sig(x)===s)return x}catch(x){}return null}
  // saving a field the browser's own way (its change fires once, on leaving it), so nothing is added twice
  function commit(el){if(el.tagName==='SELECT')return;const k=window.GroveKeep?GroveKeep.sig(el):null;el.__dirty=false;el.blur();return k}
  const ownsEnter=el=>{const k=el.getAttribute('onkeydown')||'';return /Enter/.test(k)};

  // ---------- = math in number cells, ⌃; for today's date
  function math(v){const m=String(v).trim().match(/^=\s*([-+*/().\d\s,$%]+)$/);if(!m)return null;const x=m[1].replace(/[,$\s]/g,'').replace(/(\d+(?:\.\d+)?)%/g,'($1/100)');
    if(!/^[-+*/().\d]+$/.test(x))return null;try{const r=Function('"use strict";return ('+x+')')();return isFinite(r)?Math.round(r*10000)/10000:null}catch(y){return null}}
  document.addEventListener('change',ev=>{const t=ev.target;if(!t||t.tagName!=='INPUT'||!/^\s*=/.test(t.value))return;const r=math(t.value);if(r!=null)t.value=String(r)},true);
  const todayISO=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};

  // ---------- rows: ↑ ↓ between rows, Return opens, Delete removes, Space ticks
  const ROWSEL='tr[onclick],tr[data-open],[role=row][tabindex],.gk-row';
  function rowOf(el){return el&&el.closest&&el.closest(ROWSEL)}
  // rows that open a panel can be reached with Tab
  const mo=new MutationObserver(()=>{for(const r of document.querySelectorAll('tr[onclick]:not([tabindex]),.gk-row:not([tabindex])'))r.tabIndex=0});
  function startMo(){mo.observe(document.body,{childList:true,subtree:true})}
  if(document.body)startMo();else document.addEventListener('DOMContentLoaded',startMo);

  // ---------- G sequences
  let gAt=0;
  function gKey(k){const t=toolId();k=k.toUpperCase();
    if(k==='H'){if(window.GroveShell)GroveShell.hub();return true}
    if(k==='P'){if(window.GroveShell)GroveShell.tool('hat');return true}
    if(k==='B'){if(window.GroveShell)GroveShell.back();return true}
    const T=tabKeys(t);if(T[k]){goTab(T[k]);return true}
    return false}

  // ---------- ? : the keys of the tool you're in
  function help(){let o=$('gkHelp');if(o){o.remove();return}const t=toolId();const name=t&&window.GroveData?(GroveData.tool(t)||{}).name:'';
    const own=(REG[t]||[]).filter(x=>x[1]);const T=tabKeys(t);const tabs=Object.entries(T).map(([k,v])=>['G then '+k,v[v.length-1]]);
    const sec=(h,L)=>L.length?`<h3>${e(h)}</h3><table><tbody>${L.map(([k,d])=>`<tr><td><b>${e(k)}</b></td><td>${e(d)}</td></tr>`).join('')}</tbody></table>`:'';
    o=document.createElement('div');o.id='gkHelp';o.className='gk-ov';o.onmousedown=ev=>{if(ev.target===o)o.remove()};
    o.innerHTML=`<div class="gk-box" role="dialog" aria-label="Keyboard Shortcuts"><div class="gk-hd"><h2>Keyboard Shortcuts${name?' · '+e(name):''}</h2><button class="x" aria-label="Close" onclick="document.getElementById('gkHelp').remove()">✕</button></div>
      <div class="gk-cols">${sec(name||'This Page',own.map(x=>[x[0],x[1]]))}${sec('Tabs',tabs)}${sec('Everywhere',EVERY)}${sec('Lists, Rows And Fields',ROWS)}</div></div>`;
    document.body.appendChild(o);o.querySelector('.x').focus()}
  const css=`.gk-ov{position:fixed;inset:0;z-index:600;background:rgba(17,17,17,.45);display:flex;justify-content:center;align-items:flex-start;padding-top:70px}
  .gk-box{width:880px;max-width:94%;max-height:calc(100vh - 110px);overflow:auto;background:#fff;border:1.5px solid #111;box-shadow:0 18px 50px rgba(0,0,0,.3);padding:18px 22px;font:13px Lato,sans-serif;color:#111}
  .gk-hd{display:flex;align-items:center;justify-content:space-between}.gk-hd h2{font:600 24px "EB Garamond",serif;margin:0}.gk-hd .x{border:0;background:none;font:900 16px Lato,sans-serif;cursor:pointer;color:#111}
  .gk-cols{columns:2 360px;column-gap:28px}.gk-cols h3{font:900 13px Lato,sans-serif;margin:14px 0 4px;break-after:avoid}.gk-cols table{border-collapse:collapse;width:100%;break-inside:avoid;table-layout:fixed}.gk-cols td{white-space:normal!important}.gk-cols td:last-child{overflow-wrap:anywhere}
  .gk-cols td{padding:3px 8px 3px 0;vertical-align:top;border-top:1px solid #ece6da}.gk-cols td:first-child{white-space:normal;width:38%;font-weight:900}
  :focus-visible{outline:2px solid #bd5103!important;outline-offset:1px}
  .gk-undo{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:650;display:flex;align-items:center;gap:14px;background:#111;color:#fff;padding:9px 12px 9px 16px;font:700 13px Lato,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)}
  .gk-ask{width:420px}.gk-ask h2{font:600 22px "EB Garamond",serif;margin:0 0 10px}.gk-ask p{margin:0 0 10px;white-space:pre-line}.gk-in{width:100%;box-sizing:border-box;font:13px Lato,sans-serif;padding:7px 9px;border:1.5px solid #111;color:#111}
  .gk-bt{display:flex;gap:8px;margin-top:12px}.gk-bt button{font:900 12.5px Lato,sans-serif;padding:6px 14px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer}.gk-bt .gk-ok{background:#bd5103;border-color:#bd5103;color:#fff}
  .gk-undo button{background:none;border:1.5px solid #fff;color:#fff;font:900 12.5px Lato,sans-serif;padding:3px 10px;cursor:pointer}.gk-undo button.x{border:0;padding:3px 4px}`;
  function ensureCss(){if($('gkCss'))return;const s=document.createElement('style');s.id='gkCss';s.textContent=css;document.head.appendChild(s)}

  // ---------- the one listener
  document.addEventListener('keydown',ev=>{ensureCss();const a=document.activeElement;const typing=isTyping(a);const k=ev.key;const cmd=ev.metaKey||ev.ctrlKey;
    // Esc
    // a field's own Esc goes first (it may cancel an edit its own way); if the field is still there and focused after it,
    // it's left unchanged and the cursor leaves it
    if(k==='Escape'){if(typing&&!a.closest('#gJump')){setTimeout(()=>{if(document.activeElement!==a||!document.contains(a))return;const v=focusVal.get(a);
          if(v!=null&&!a.isContentEditable&&a.value!==v){a.value=v;a.__dirty=false;a.dispatchEvent(new Event('input',{bubbles:true}))}a.__escaped=true;a.blur()},0);return}
      if(closeTop()){ev.preventDefault();ev.stopPropagation()}return}
    // ⌘Z / ⇧⌘Z: inside a field the field's own undo; otherwise the tool's
    if(cmd&&!ev.altKey&&k.toLowerCase()==='z'){if(typing&&!(a.tagName==='SELECT'))return;if(!H())return;ev.preventDefault();ev.stopImmediatePropagation();undoGo(ev.shiftKey?1:-1);return}
    // ⌘P: the tool's own print page
    if(cmd&&!ev.shiftKey&&!ev.altKey&&k.toLowerCase()==='p'){const t=toolId();const f=PRINT[t];if(f){ev.preventDefault();ev.stopImmediatePropagation();f();return}
      const b=[...document.querySelectorAll('.wrap button')].find(x=>vis(x)&&/^(Print|⎙ Print|Print…)/.test(x.textContent.trim()));if(b){ev.preventDefault();b.click()}return}
    // the letter after G belongs to G, before any tool's own letter (G then S is Status, S alone is Snooze)
    if(!typing&&!cmd&&!ev.altKey&&gAt&&Date.now()-gAt<1500&&/^[a-z]$/i.test(k)&&!ev.shiftKey){gAt=0;if(gKey(k)){ev.preventDefault();ev.stopImmediatePropagation()}return}
    // tool keys registered by a tool (checked first, so a tool can take a key in its own place)
    const t=toolId();for(const it of REG[t]||[]){const fn=it[2];if(typeof fn!=='function')continue;try{if(fn(ev,typing)===true){ev.preventDefault();return}}catch(x){console.warn(x)}}
    if(typing){
      if(a.tagName==='SELECT')return;
      // ⌃; today's date
      if(ev.ctrlKey&&k===';'&&(a.type==='date'||/date/i.test(a.getAttribute('aria-label')||a.placeholder||''))){ev.preventDefault();a.value=a.type==='date'?todayISO():new Date().toLocaleDateString('en-US');commit(a);return}
      const td=cellOf(a);
      // ⌘' and ⌘D copy the cell above
      if(cmd&&(k==="'"||k.toLowerCase()==='d')&&!ev.shiftKey&&td&&!ev.defaultPrevented){const row=td.parentElement;const up=row.previousElementSibling;const f=up&&inCol(up,colIndex(a));if(f&&f.tagName===a.tagName){ev.preventDefault();a.value=f.value;a.dispatchEvent(new Event('input',{bubbles:true}));commit(a)}return}
      if(k==='Enter'&&!cmd&&!ownsEnter(a)&&td){
        if(a.tagName==='TEXTAREA'&&ev.altKey){return}
        if(a.tagName==='TEXTAREA'&&!td)return;
        if(ev.altKey&&a.tagName==='INPUT')return;
        if(vert(a,ev.shiftKey?-1:1)){ev.preventDefault();return}
        // the last row, or an add box: save, then back in the same field for the next one
        if(a.tagName==='INPUT'){ev.preventDefault();const sg=commit(a);setTimeout(()=>{let f=document.contains(a)?a:null;if(!f&&sg){for(const x of document.getElementsByTagName('INPUT'))if(GroveKeep.sig(x)===sg){f=x;break}}if(f){f.focus();try{f.select()}catch(x){}}},30)}return}
      // a tool that has already moved the focus for this Tab keeps it (the Budget's X went past Rate to the next row)
      if(k==='Tab'&&td&&!ev.defaultPrevented){const row=td.parentElement;if(startRow!==row){startRow=row;startCol=colIndex(a)}
        // at the end of a row Tab wraps to the first column of the next row
        const F=fields(row);const i=F.indexOf(a);if(!ev.shiftKey&&i===F.length-1){let r=row.nextElementSibling;while(r&&!fields(r).length)r=r.nextElementSibling;if(r){ev.preventDefault();const f=fields(r)[0];startRow=r;startCol=colIndex(f);commit(a);setTimeout(()=>{(document.contains(f)?f:refind(f)||f).focus()},0)}}
        // ⇧Tab at the start of a row wraps to the last field of the row above (K43)
        else if(ev.shiftKey&&i===0){let r=row.previousElementSibling;while(r&&!fields(r).length)r=r.previousElementSibling;if(r){ev.preventDefault();commit(a);const L=fields(r);const f=L[L.length-1];startRow=r;startCol=colIndex(f);setTimeout(()=>{const g=document.contains(f)?f:refind(f)||f;g.focus();if(g.select)try{g.select()}catch(x){}},0)}}
        // in the middle of a row of a page that redraws as it saves: the next field is found again in the new row
        else if(a.__dirty&&a.closest('.nx')){const nx=F[i+(ev.shiftKey?-1:1)];if(nx){ev.preventDefault();commit(a);setTimeout(()=>{const g=document.contains(nx)?nx:refind(nx);if(g){g.focus();if(g.select)try{g.select()}catch(x){}}},0)}}
        return}
      return}
    // not typing: letters, G sequences, rows
    if(cmd||ev.altKey&&!/^Arrow/.test(k))return;
    if((k==='g'||k==='G')&&!ev.shiftKey){gAt=Date.now();ev.preventDefault();return}
    if(k==='?'){ev.preventDefault();ev.stopImmediatePropagation();help();return}
    if(k==='/'){const s=[...document.querySelectorAll('input[type=search],input[placeholder*="Search" i],input[placeholder*="Find" i],input[aria-label*="Search" i],input[aria-label*="Find" i]')].find(vis);if(s){ev.preventDefault();s.focus();s.select&&s.select()}return}
    if(k==='C'&&ev.shiftKey&&window.GroveComments&&H()){ev.preventDefault();ev.stopImmediatePropagation();GroveComments.toggle();return}
    const r=rowOf(a);
    if((k==='ArrowDown'||k==='ArrowUp')&&r&&!ev.altKey&&!ev.shiftKey){const L=[...document.querySelectorAll(ROWSEL)].filter(vis);const i=L.indexOf(r);const n=L[i+(k==='ArrowDown'?1:-1)];if(n){ev.preventDefault();n.focus();n.scrollIntoView({block:'nearest'})}return}
    if(k==='Enter'&&r&&a===r){ev.preventDefault();r.click();return}
    if((k==='Backspace'||k==='Delete')&&r&&a===r){const b=[...r.querySelectorAll('button')].find(x=>/remove|delete/i.test(x.getAttribute('aria-label')||x.title||'')||/^(✕|×)$/.test(x.textContent.trim()));if(b){ev.preventDefault();b.click()}return}
    // [ ] previous or next item in an open panel; ← → previous or next day
    const pick=re=>[...document.querySelectorAll('button,a')].find(b=>vis(b)&&re.test(b.getAttribute('aria-label')||b.title||''));
    if(k==='['||k===']'){const b=pick(k===']'?/^next (item|shot|scene|sheet|account)|^next$/i:/^previous (item|shot|scene|sheet|account)|^previous$/i);if(b){ev.preventDefault();b.click()}return}
    if((k==='ArrowLeft'||k==='ArrowRight')&&!ev.altKey&&!ev.shiftKey){const b=pick(k==='ArrowRight'?/^next day/i:/^previous day/i);if(b){ev.preventDefault();b.click()}return}
  },true);

  // the header's Undo and Redo follow the tool you're in
  // a delete happens at once, with an Undo bar (and ⌘Z): no confirm boxes
  let barAt=0;
  function delBar(){const h=H();if(!h||!h.lastStep)return;const s=h.lastStep(scope());if(!s||!s.del||s.at===barAt)return;barAt=s.at;undoBar(s.del===1?'Deleted':s.del+' deleted')}
  // the same bar for a line removed from inside a record (a table line: K46)
  function undoBar(txt){ensureCss();try{const h=H();const s=h&&h.lastStep&&h.lastStep(scope());if(s)barAt=s.at}catch(x){}
    let b=$('gkUndo');if(!b){b=document.createElement('div');b.id='gkUndo';b.className='gk-undo';b.setAttribute('role','status');document.body.appendChild(b)}
    b.innerHTML=`<span>${e(txt)}</span><button type="button" onclick="GroveKeys.undo();this.parentNode.remove()">Undo</button><button type="button" class="x" aria-label="Close" onclick="this.parentNode.remove()">✕</button>`;
    clearTimeout(b._t);b._t=setTimeout(()=>{if(b.parentNode)b.remove()},8000)}
  function watch(){const h=H();if(h&&!h.__gk){h.__gk=1;h.undoScope=()=>scope();h.on(ids=>{if(ids.includes('$undo')){buttons();ensureCss();delBar()}})}buttons()}
  setInterval(watch,700);

  // ---------- the site's own entry box in place of the browser's prompt() and confirm() (P33): Return saves, Esc cancels
  function askBox(title,opt){opt=opt||{};ensureCss();return new Promise(res=>{const prev=document.activeElement;const o=document.createElement('div');o.className='gk-ov';o.id='gkAsk';
    const fin=v=>{if(!o.isConnected)return;o.remove();try{if(prev&&document.contains(prev))prev.focus()}catch(x){}res(v)};
    o.innerHTML=`<div class="gk-box gk-ask" role="dialog" aria-label="${e(title)}"><h2>${e(title)}</h2>${opt.text?`<p>${e(opt.text)}</p>`:''}${opt.yes?'':`<input class="gk-in" aria-label="${e(title)}" value="${e(opt.v||'')}" placeholder="${e(opt.ph||'')}">`}
      <div class="gk-bt"><button type="button" class="gk-ok">${e(opt.ok||(opt.yes?'Yes':'Add'))}</button><button type="button" data-cancel>Cancel</button></div></div>`;
    document.body.appendChild(o);const i=o.querySelector('.gk-in');
    o.querySelector('.gk-ok').onclick=()=>fin(opt.yes?true:(i.value.trim()||null));o.querySelector('[data-cancel]').onclick=()=>fin(opt.yes?false:null);
    o.onmousedown=ev=>{if(ev.target===o)fin(opt.yes?false:null)};
    o.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Escape'){ev.preventDefault();fin(opt.yes?false:null)}else if(ev.key==='Enter'&&(i?document.activeElement===i:true)){ev.preventDefault();o.querySelector('.gk-ok').click()}});
    setTimeout(()=>{(i||o.querySelector('.gk-ok')).focus();if(i)i.select()},0)})}
  // one of a few answers ([[value, label]…], the first is Return's); Esc or a click outside = null
  function pickBox(title,text,opts){ensureCss();return new Promise(res=>{const prev=document.activeElement;const old=document.getElementById('gkAsk');if(old)old.remove();const o=document.createElement('div');o.className='gk-ov';o.id='gkAsk';
    const fin=v=>{if(!o.isConnected)return;o.remove();try{if(prev&&document.contains(prev))prev.focus()}catch(x){}res(v)};
    o.innerHTML=`<div class="gk-box gk-ask" role="dialog" aria-label="${e(title)}"><h2>${e(title)}</h2>${text?`<p>${e(text)}</p>`:''}<div class="gk-bt">${opts.map(([v,l],i)=>`<button type="button" class="${i?'':'gk-ok'}" data-i="${i}">${e(l)}</button>`).join('')}</div></div>`;
    document.body.appendChild(o);o.onmousedown=ev=>{if(ev.target===o)fin(null)};o.addEventListener('click',ev=>{const b=ev.target.closest('[data-i]');if(b)fin(opts[+b.dataset.i][0])});
    o.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Escape'){ev.preventDefault();fin(null)}});setTimeout(()=>o.querySelector('.gk-ok').focus(),0)})}
  window.GroveAsk={pick:pickBox,text:(title,v,ph)=>askBox(title,{v,ph}),yes:(title,text,ok)=>askBox(title,{yes:1,text,ok})};
  window.undo=()=>undoGo(-1);window.redo=()=>undoGo(1);
  window.GroveKeys={add,print,esc,help,undo:()=>undoGo(-1),redo:()=>undoGo(1),buttons,math,closeTop,
    // shared with grove-grid.js (the data-entry tables)
    _g:{undoBar,fields,inCol,colIndex,commit,refind,vert,cellOf,isTyping,vis,ownsEnter,toast:toast2,setStart:(r,c)=>{startRow=r;startCol=c}}};
})();
