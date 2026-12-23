/* The Grove on a phone (P22, Dec 23, 2026). Everything here applies at 700 px and under; a laptop is untouched.
   1. The header is four single rows (name, buttons, stages, tools) that slide sideways, instead of wrapping into twelve.
   2. The side menu is one row of tabs across the top on STRIP tools (Clearances already had this).
   3. A table wider than the phone turns into cards: one row = one card, each value under its column's name (STACK tools).
      Tables of numbers read across (Shot List, Day Shooting Order, Scene Totals) keep their columns and slide inside their own box.
   Screens with an approved mock (Schedule, Squeeze, Budget, People, Call Sheets, Travel, Locations) keep their pages as they are:
   their polish builds redo the phone. They only get the shorter header. */
(function(){
  const MQ=window.matchMedia('(max-width:700px)');
  const STRIP=['seq','onset','dpr','needs'];
  const STACK=['seq','onset','dpr','needs','clear','wrap','postsch','deliv','credits','fest','rights','sb','tl'];
  const KEEP='.slw table,.soscroll table,.stwrap table,.prpage table,.prprev table,.spg table,.sd-pv table,.dq-stage table,.keep-cols,.tl-pw table,.ps-gsc table';
  const css=`@media(max-width:700px){
  html .top.gtop{column-gap:5px;padding:6px 10px}
  html .gtop .mk{font-size:0;gap:0}html .gtop .mk img{width:26px;height:26px}
  html .gtop .gcr{min-width:0;max-width:27vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}html .gtop span.gcr{max-width:37vw}
  html .gtop .gsl{margin:0 -1px}html .gtop .gnyu{padding:0 4px;margin:0}
  html .gtop .r{flex:1 0 100%;margin:0;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;gap:7px}
  html .gtop .r>*{flex:none}html .gtop .jump{min-width:0;padding:6px 10px}html .gtop .jump b{display:none}html .gtop .sv{min-width:0}
  html .gtop .menu{position:fixed;right:8px;top:84px}
  html .gstg,html .gsub{flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding-left:8px;padding-right:8px}
  html .gstg::-webkit-scrollbar,html .gsub::-webkit-scrollbar,html .gtop .r::-webkit-scrollbar,html .wrap.ph-strip .side::-webkit-scrollbar{display:none}
  html .gstg button,html .gsub button.tb{flex:none;white-space:nowrap}html .gstg button{padding:10px 11px}
html .gsub{padding:4px 8px}html .gsub button.tb{padding:8px 10px}
  /* the ▴ closes this row and only a mouse resting on a stage opens it again, so on a phone the row (one line now) stays open */
  html #gStgRow .gsub,html #gStgRow .gsub[hidden]{display:flex;position:relative;top:auto;box-shadow:none}html .gsub button.sx{display:none}
  html #gShell .gstg .hat,html .gstg .hat{margin-left:8px}
  html .wrap.ph-strip{grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto minmax(0,1fr)}
  html .wrap.ph-strip .side{grid-column:1/-1;display:flex;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;gap:2px;padding:4px 8px;border-right:0;border-bottom:1.5px solid #111;max-width:100vw;scrollbar-width:none}
  html .wrap.ph-strip .side .grp{display:none}html .wrap.ph-strip .side .nav{flex:0 0 auto;width:auto;white-space:nowrap;padding:9px 12px}
  html .wrap.ph-strip .side .nav.on{box-shadow:inset 0 -3px 0 #bd5103}
  html .wrap.ph-strip.collapsed .side{display:none}
  html .wrap.ph-strip .main{padding:14px 12px 60px}
  html .wrap.mu-on{grid-template-columns:minmax(0,1fr) auto!important;grid-template-rows:minmax(0,1fr)!important}html .wrap.mu-on .side{display:none!important}
  table.ph-st{display:block;width:100%!important;min-width:0!important}
  .ph-st>colgroup,.ph-st>thead{display:none}.ph-st>tbody{display:block}
  .ph-st>tbody>tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 12px;padding:12px 10px;border-bottom:1.5px solid #ddd6c9;align-items:start;height:auto}
  .ph-st>tbody>tr>td,.ph-st>tbody>tr>th{display:block;width:auto!important;min-width:0;max-width:none;height:auto;border:0!important;padding:0!important;text-align:left!important;white-space:normal!important;overflow-wrap:anywhere;position:static!important}
  .ph-st>tbody>tr>td[data-l]:before{content:attr(data-l);display:block;font:700 11px/1.3 Lato,sans-serif;color:#111;margin-bottom:3px}
  .ph-st>tbody>tr>.ph-w{grid-column:1/-1}.ph-st>tbody>tr{position:relative}.ph-st>tbody>tr>.ph-x{position:absolute!important;top:6px;right:4px;z-index:2}.ph-st>tbody>tr>.ph-x:before{content:none!important}.ph-st>tbody>tr>.ph-x button,.ph-st>tbody>tr>.ph-x b{min-width:34px;min-height:34px;display:inline-flex;align-items:center;justify-content:center}.ph-st>tbody>tr>.ph-mt{display:none}
  .ph-st>tbody>tr>td>input:not([type=checkbox]):not([type=radio]),.ph-st>tbody>tr>td>select,.ph-st>tbody>tr>td>textarea{width:100%!important;max-width:none!important;box-sizing:border-box;font-size:16px!important;min-height:38px}
  .ph-sq td,.ph-sq th{padding-left:5px!important;padding-right:5px!important;font-size:12px;white-space:normal!important}
  .ph-st>tbody>tr.ph-kr{padding-left:44px}.ph-st>tbody>tr>.ph-k{position:absolute!important;left:10px;top:14px}.ph-st>tbody>tr>.ph-k input{width:20px;height:20px}
  html .sp-map{grid-template-columns:minmax(0,1fr)}html .gh-top .gh-mark{white-space:nowrap}html .gh-top .tl,html .gh-top a{white-space:nowrap}html .gh-top{padding-left:10px;padding-right:10px;gap:8px}
  html .nd-g>summary{flex-wrap:wrap;gap:8px}html .nd-g>summary .nd-lead{max-width:168px}
  .ph-sq td.ph-nw{white-space:nowrap!important}
  .ph-st .steps{display:flex;width:100%;min-width:0;flex-wrap:nowrap}.ph-st .steps>*{flex:1 1 auto;min-width:0;padding-left:4px!important;padding-right:4px!important;font-size:11.5px!important;white-space:normal}
  html .sb-add{min-width:0;max-width:100%;width:100%;box-sizing:border-box}
  html .dp-wrap{display:block}html .dp-rail{display:flex;overflow-x:auto;border-top:0;margin-bottom:14px;gap:4px;scrollbar-width:none}html .dp-rail>*{flex:none;width:auto;min-width:122px}
  html .ph-strip .prwrap,html .sb-on .prwrap{grid-template-columns:minmax(0,1fr)}
  html .lv-cat{grid-template-columns:104px minmax(0,1fr) 74px 70px;gap:8px}html .lv-cat .n,html .lv-cat .df{white-space:normal;font-size:12px}
  .soscroll,.stwrap,.slw{max-width:100%;-webkit-overflow-scrolling:touch}
  }`;
  const st=document.createElement('style');st.id='phCss';st.textContent=css;document.head.appendChild(st);
  const tool=()=>{try{return typeof PROD!=='undefined'&&PROD?GroveBoard.tool():''}catch(x){return ''}};
  const clean=t=>String(t||'').replace(/\s+/g,' ').trim();
  // the column names of a table: its last header row, each repeated over the columns it covers
  function heads(T){const r=T.tHead&&T.tHead.rows[T.tHead.rows.length-1];if(!r)return [];const out=[];for(const c of r.cells){const t=clean(c.innerHTML.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;/g,' '));for(let i=0;i<(c.colSpan||1);i++)out.push(t)}return out}
  function stack(T){T.classList.add('ph-st');const H=heads(T);
    // a cell that reaches down over the rows below holds its column there, so the names stay with their values
    for(const b of T.tBodies){const held=[];for(const r of b.rows){let i=0;const n=r.cells.length;
      for(const c of r.cells){while(held[i]>0){held[i]--;i++}const l=H[i]||'';const span=c.colSpan||1;if(c.rowSpan>1)for(let k=0;k<span;k++)held[i+k]=c.rowSpan-1;i+=span;const ctl=c.querySelector('input,select,textarea,button,a,img,svg');const txt=clean(c.textContent);
        const x=n>1&&/^[✕×✗]$/.test(txt)&&c===r.cells[n-1];c.classList.toggle('ph-x',x);const k=!l&&n>1&&c===r.cells[0]&&!txt&&!!ctl&&c.querySelectorAll('input[type=checkbox]').length===1&&c.querySelectorAll('input,select,button').length===1;c.classList.toggle('ph-k',k);if(c===r.cells[0])r.classList.toggle('ph-kr',k);const wide=!x&&!k&&(n===1||span>1||c===r.cells[0]&&!l||txt.length>34||!!c.querySelector('textarea'));
        c.classList.toggle('ph-w',wide);c.classList.toggle('ph-mt',!ctl&&(!txt||txt==='—'));
        if(l&&span===1&&n>1)c.dataset.l=l;else delete c.dataset.l}
      while(i<held.length){if(held[i]>0)held[i]--;i++}}}}
  // too wide for the page, or fitting only by squeezing a box you type in until it can't be read
  function wideFor(T){const p=T.parentElement,c=getComputedStyle(p);const b=p.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight);if(T.getBoundingClientRect().width>b+2||T.scrollWidth>b+2)return true;
    for(const f of T.querySelectorAll('tbody input:not([type=checkbox]):not([type=radio]),tbody select'))if(f.offsetWidth&&f.offsetWidth<56)return true;return false}
  function tables(){const m=document.getElementById('main');if(!m)return;const on=MQ.matches&&STACK.includes(tool());
    for(const T of m.querySelectorAll('table')){if(T.closest('svg'))continue;
      if(!on){T.classList.remove('ph-st','ph-sq');continue}
      if(T.matches(KEEP))continue;
      if(T.classList.contains('ph-st'))stack(T);
      else if(T.offsetParent&&T.tHead&&wideFor(T)){
        // only just too wide: smaller spacing is enough. Anything wider reads better as cards
        if(T.scrollWidth>T.parentElement.clientWidth*1.15){stack(T);continue}T.classList.add('ph-sq');for(const c of T.querySelectorAll('tbody td'))if(/^(\(?\d{3}\)?[ .-]?\d{3}-\d{4}|\d{1,2}:\d\d [AP]M)$/.test(clean(c.textContent)))c.classList.add('ph-nw');
        if(wideFor(T)){T.classList.remove('ph-sq');stack(T)}}}}
  // the row that slides starts with where you are in view; it moves only when that changes, so your own slide stays put
  const at={};
  function show(box,on,k){if(!box||!on)return;const id=k+'|'+clean(on.textContent);if(at[k]===id&&box._ph)return;at[k]=id;box._ph=1;
    // after the redraw has put every scroll box back where it was (grove-keep)
    requestAnimationFrame(()=>setTimeout(()=>{if(!on.isConnected){const n=[...box.querySelectorAll('button,a')].find(b=>clean(b.textContent)===clean(on.textContent));if(!n)return;on=n}
    const x=on.offsetLeft-box.offsetLeft;box.scrollLeft=Math.max(0,x-(box.clientWidth-on.offsetWidth)/2)},60))}
  function strips(){const w=document.querySelector('.wrap');const t=tool();if(w)w.classList.toggle('ph-strip',STRIP.includes(t));if(!MQ.matches)return;
    const row=document.getElementById('gStgRow');if(row&&!row.hidden){show(row.querySelector('.gstg'),row.querySelector('.gstg .cur'),'stg');show(row.querySelector('.gsub'),row.querySelector('.gsub .tb.on'),'sub')}
    show(document.querySelector('.dp-rail'),document.querySelector('.dp-rail>.on'),'day');
    if(w)show(w.querySelector('.side'),w.querySelector('.side .nav.on'),'side')}
  let q=0;const run=()=>{q=0;strips();tables()};
  function start(){const m=document.getElementById('main');if(!m)return;
    // runs before the page is painted, so a table is never seen in its wide form first
    new MutationObserver(()=>{if(!q){q=1;queueMicrotask(run)}}).observe(document.querySelector('.wrap')||m,{childList:true,subtree:true});
    MQ.addEventListener('change',run);run()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  window.GrovePhone={run};
})();
