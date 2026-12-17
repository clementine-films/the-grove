/* The Grove · removing one cell, row or column inside a section's table (agreed Dec 9, 11:18 PM).
   For the DPR and the call sheets. Part of the production's layout, so it applies to every day.
   What can go: a labelled cell (Meals → Substantials), a column (Cast → HMU), a labelled row (Script Progress → Remaining).
   What can't: rows that are people or scenes (they come from the day), and the unlabelled first / action columns.
   Nothing is lost: on a day where something was typed in a removed cell or column, that day still shows it.
   Keys inside a section:  c:<label>            a labelled cell of a grid (.dqk)
                           h:<table>|<header>   a column     (<table> = the table's first header that has words)
                           r:<table>|<label>    a labelled row (first cell .dqu)
   cut = {<section>:{<key>:<label shown in the "bring back" list>}} */
(function(){
  'use strict';
  const txt=n=>{if(!n)return '';const c=n.cloneNode(true);c.querySelectorAll('button,input,select,textarea').forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim()};
  const CFG={
    dpr:{sec:'.dq-cell[data-s]',id:n=>n.dataset.s,grid:'.dqk',lab:'b.dqkl',table:'table.dqt',rowlab:'td.dqu',typed:'.dqf:not(.dqw)'},
    cs:{sec:'.cx-cell[data-k]',id:n=>n.dataset.k,grid:null,lab:null,table:'table.cx-t',rowlab:null,typed:null}};
  // everything removable in one section, as it stands before anything is removed
  function parts(sec,C){const out=[];
    if(C.grid)sec.querySelectorAll(C.grid).forEach(g=>{const seen={};const sig=g.classList.contains('dq-sig');[...g.children].forEach((cell,i)=>{const b=cell.querySelector(':scope>'+C.lab);const l=txt(b);if(!l)return;
      if(sig&&!/signature/i.test(l))return;                                    // a signature's Date goes with its signature
      seen[l]=(seen[l]||0)+1;const key='c:'+l+(seen[l]>1?'#'+seen[l]:'');out.push({key,label:l,kind:'cell',host:b,els:sig&&g.children[i+1]?[cell,g.children[i+1]]:[cell],grid:g,sig})})});
    // two tables in one section with the same first heading are told apart by their order (the first keeps the plain key, so
    // what was removed before stays removed); a list split over two columns (crew, elements) is one table
    const seenT={};
    sec.querySelectorAll(C.table).forEach(t=>{const ths=[...t.querySelectorAll(':scope>thead>tr>th')];const named=ths.map(txt);const tk0=named.find(Boolean)||'';const nNamed=named.filter(Boolean).length;
      const split=t.classList.contains('cx-crew')||t.classList.contains('cx-el');const ord=split?0:(seenT[tk0]=(seenT[tk0]||0)+1)-1;const tk=ord?tk0+'#'+(ord+1):tk0;
      ths.forEach((th,i)=>{const l=named[i];if(!l)return;out.push({key:'h:'+tk+'|'+l,label:l,kind:'col',host:th,table:t,idx:i,only:nNamed<2})});
      if(C.rowlab)t.querySelectorAll(':scope>tbody>tr').forEach(tr=>{const td=tr.querySelector(':scope>'+C.rowlab+':first-child');const l=txt(td);if(!l)return;out.push({key:'r:'+tk+'|'+l,label:l,kind:'row',host:td,els:[tr],table:t})})});
    return out}
  // the cells of one column, row by row (a cell spanning several columns is returned with span > 1)
  function colCells(t,idx){const out=[];t.querySelectorAll(':scope>tbody>tr').forEach(tr=>{let at=0;for(const td of tr.children){const sp=+td.getAttribute('colspan')||1;if(idx>=at&&idx<at+sp){out.push({td,sp});break}at+=sp}});return out}
  const typedIn=(els,C)=>!!C.typed&&els.some(n=>[...n.querySelectorAll(C.typed)].some(f=>f.tagName==='SELECT'?!!f.value:f.tagName==='TEXTAREA'?!!f.value.trim()||!!f.textContent.trim():!!String(f.getAttribute('value')||'').trim())||!!n.querySelector('img.dq-si'));
  function drop(p){
    if(p.kind==='cell'){p.els.forEach(n=>n.remove());const g=p.grid;const kids=[...g.children];
      if(p.sig){g.style.gridTemplateColumns=`repeat(${Math.max(1,kids.length/2)},2.2fr 1fr)`;return}
      const m=/repeat\((\d+)/.exec(g.getAttribute('style')||'');const n=m?+m[1]:0;kids.forEach(k=>k.style.gridColumn='');if(n&&kids.length){const r=kids.length%n;if(kids.length<n)g.style.gridTemplateColumns=`repeat(${kids.length},1fr)`;else if(r)kids[kids.length-1].style.gridColumn='span '+(n-r+1)}
      if(!kids.length)g.remove();return}
    if(p.kind==='row'){p.els.forEach(n=>n.remove());return}
    const t=p.table;colCells(t,p.idx).forEach(({td,sp})=>{if(sp>1)td.setAttribute('colspan',sp-1);else td.remove()});
    const cg=t.querySelector(':scope>colgroup');if(cg&&cg.children[p.idx])cg.children[p.idx].remove();p.host.remove()}
  // html → html with the removed parts gone. o: {tool:'dpr'|'cs', cut, keep:Set of "sec|key" to leave in, edit:bool (adds the × buttons)}
  // Returns {html, typed:Set of "sec|key" that are removed but hold something typed}.
  function apply(html,o){const C=CFG[o.tool];const cut=o.cut||{};const any=Object.keys(cut).some(k=>Object.keys(cut[k]||{}).length);const typed=new Set();
    if(!any&&!o.edit)return {html,typed};
    const T=document.createElement('template');T.innerHTML=html;
    T.content.querySelectorAll(C.sec).forEach(sec=>{const id=C.id(sec);const mine=cut[id]||{};const P=parts(sec,C);
      // columns go right to left so the positions worked out above stay true
      const go=P.filter(p=>mine[p.key]!=null).sort((a,b)=>(b.idx||0)-(a.idx||0));
      for(const p of go){const els=p.kind==='col'?colCells(p.table,p.idx).filter(x=>x.sp===1).map(x=>x.td):p.els;
        if(typedIn(els,C))typed.add(id+'|'+p.key);
        if(typed.has(id+'|'+p.key)||(o.keep&&o.keep.has(id+'|'+p.key)))continue;drop(p)}
      if(o.edit){const left=parts(sec,C);
        left.forEach(p=>{if(mine[p.key]!=null)return;if(p.kind==='col'&&left.filter(q=>q.kind==='col'&&q.table===p.table).length<2)return;
          if(p.kind==='cell'&&left.filter(q=>q.kind==='cell'&&q.grid===p.grid).length<2)return;
          const b=document.createElement('button');b.className='gx';b.type='button';b.tabIndex=0;b.setAttribute('aria-label','Remove '+p.label);b.dataset.gx=o.tool;b.dataset.s=id;b.dataset.key=p.key;b.dataset.label=p.label;p.host.classList.add('gx-h');p.host.appendChild(b)})}});
    return {html:T.innerHTML,typed}}
  // the same, on pages that are already built (the call sheet's layout preview)
  function tools(root,o){const C=CFG[o.tool];const cut=o.cut||{};root.querySelectorAll(C.sec).forEach(sec=>{const id=C.id(sec);const mine=cut[id]||{};const P=parts(sec,C);
      P.forEach(p=>{if(mine[p.key]!=null||p.host.querySelector('.gx'))return;if(p.kind==='col'&&p.only)return;
        const b=document.createElement('button');b.className='gx';b.type='button';b.tabIndex=0;b.setAttribute('aria-label','Remove '+p.label);b.dataset.gx=o.tool;b.dataset.s=id;b.dataset.key=p.key;b.dataset.label=p.label;p.host.classList.add('gx-h');p.host.appendChild(b)})})}
  // the list to bring things back from: [[sec, key, label]]
  const list=cut=>{const out=[];Object.keys(cut||{}).forEach(s=>Object.keys(cut[s]||{}).forEach(k=>out.push([s,k,String(cut[s][k]||k.replace(/^.:/,'').split('|').pop())])));return out};
  const css=`.gx-h{position:relative}table tr th.gx-h,table tr td.gx-h{position:relative!important;top:auto!important;left:auto!important;right:auto!important;bottom:auto!important}
.gx{position:absolute;right:1px;top:50%;transform:translateY(-50%);width:15px;height:15px;line-height:13px;padding:0;border:1px solid #111;background:#fff;color:#111;font:900 11px Lato,sans-serif;cursor:pointer;opacity:0;z-index:6;text-transform:none;letter-spacing:0}
.gx-h:hover>.gx,.gx:focus-visible{opacity:1}
th.gx-h:last-child>.gx{right:14px}
.gx::before{content:'×'}
@media (hover:none){.gx{opacity:1}}
@media print{.gx{display:none!important}}`;
  const st=document.createElement('style');st.id='gxCss';st.textContent=css;document.head.appendChild(st);
  const on={};
  document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('button.gx');if(!b)return;ev.preventDefault();ev.stopPropagation();const fn=on[b.dataset.gx];if(fn)fn(b.dataset.s,b.dataset.key,b.dataset.label)},true);
  window.GroveCut={apply,tools,list,handle(tool,fn){on[tool]=fn}};
})();
