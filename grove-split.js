/* The Grove · split views (agreed Dec 11). Real working views side by side, only for these pairs:
     Shot List | Lighting Plan · Shooting Order | Shot List · Shooting Order | Lighting Plan
   (Storyboard | Shot List joins when the Storyboard is built.)
   - Split ▾ in the page header offers only that page's pairs. Each side keeps its own page, buttons and panel;
     ⇄ swaps sides, ✕ closes that side. Both sides are the real pages, so every edit updates both at once.
   - Selecting a shot or a Light ID on one side marks its match on the other; a click on empty space clears it.
   - Drag shots from the Shot List or the Shooting Order onto a Light ID (puts them on it) or onto the Shooting Order
     (adds them to that day where dropped). Drags listen on the document.
   - The divider drags; both sides re-flow. Refresh returns to the same split (kept on this device, per production).
   - Phone (≤ 700 px): one side at a time with a toggle at the top. */
(function(){
  'use strict';
  const PAGES={'Shot List':'Shot List','Lighting Plan':'Lighting Plan','Day Shooting Order':'Shooting Order'};
  const ALL=Object.keys(PAGES);
  const pairsOf=p=>ALL.filter(q=>q!==p);
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const KEY=()=>{const h=H();return 'g.split.'+(h?h.id:'x')};
  let SP=null,menu=false;
  function load(){try{const o=JSON.parse(localStorage.getItem(KEY())||'null');SP=o&&ALL.includes(o.a)&&ALL.includes(o.b)&&o.a!==o.b?o:null}catch(e){SP=null}}
  function save(){try{if(SP)localStorage.setItem(KEY(),JSON.stringify(SP));else localStorage.removeItem(KEY())}catch(e){}}
  let loadedFor=null;const ensure=()=>{const k=KEY();if(loadedFor!==k){loadedFor=k;load()}};
  const phone=()=>window.innerWidth<=700;
  const active=()=>{ensure();return !!(SP&&typeof page!=='undefined'&&(page===SP.a||page===SP.b))};
  const htmlOf=p=>({'Shot List':()=>window.shotListHTML(),'Lighting Plan':()=>window.planHTML(),'Day Shooting Order':()=>window.dayOrderHTML()}[p]());

  // ---- Split ▾ in each page's header
  function btn(p){const open=menu===p;
    return `<span class="spl-w"><button type="button" class="btn spl-b${open?' on':''}" aria-haspopup="true" aria-expanded="${open}" onclick="event.stopPropagation();splMenu('${p}')">Split ▾</button>${open?`<span class="spl-m" role="menu">${pairsOf(p).map(q=>`<button type="button" role="menuitem" onclick="splOpen('${p}','${q}')">${PAGES[p]} | ${PAGES[q]}</button>`).join('')}</span>`:''}</span>`}
  // inside a split: this side's page switch (any page the other side isn't showing), swap, close
  function paneBar(side){const me=SP[side],other=SP[side==='a'?'b':'a'];
    return `<span class="spl-pb"><span class="spl-tabs" role="tablist">${ALL.filter(q=>q!==other).map(q=>`<button type="button" role="tab" aria-selected="${q===me}" class="${q===me?'on':''}" onclick="splSet('${side}','${q}')">${PAGES[q]}</button>`).join('')}</span>
      <button type="button" class="btn" title="Swap sides" aria-label="Swap sides" onclick="splSwap()">⇄</button><button type="button" class="btn" title="Close this side" aria-label="Close this side" onclick="splClose('${side}')">✕</button></span>`}
  for(const p of ALL){const fn={'Shot List':'shotListHTML','Lighting Plan':'planHTML','Day Shooting Order':'dayOrderHTML'}[p];const f=window[fn];if(typeof f!=='function')continue;
    const g=function(){const h=f.apply(this,arguments);if(g._side)return h.replace('</h1>','</h1>'+paneBar(g._side));return h.replace('</h1>','</h1>'+btn(p))};
    window[fn]=g;try{if(fn==='shotListHTML')shotListHTML=g;if(fn==='planHTML')planHTML=g;if(fn==='dayOrderHTML')dayOrderHTML=g}catch(e){}}
  const fnOf=p=>window[{'Shot List':'shotListHTML','Lighting Plan':'planHTML','Day Shooting Order':'dayOrderHTML'}[p]];

  // ---- drawing both sides
  function paneHTML(side){const p=SP[side];const keep=page;const f=fnOf(p);f._side=side;try{page=p;return htmlOf(p)}finally{f._side=null;page=keep}}
  function draw(){const w=Math.min(.8,Math.max(.2,+SP.w||.5));const m=SP.m||'a';
    main.innerHTML=`<div class="spl${phone()?' ph':''}" style="--w:${w}">${phone()?`<div class="spl-t" role="tablist"><button type="button" role="tab" aria-selected="${m==='a'}" class="${m==='a'?'on':''}" onclick="splPhone('a')">${PAGES[SP.a]}</button><button type="button" role="tab" aria-selected="${m==='b'}" class="${m==='b'?'on':''}" onclick="splPhone('b')">${PAGES[SP.b]}</button></div>`:''}
      <section class="spl-p${phone()&&m!=='a'?' off':''}" data-side="a" data-pg="${SP.a}">${paneHTML('a')}</section><div class="spl-d" role="separator" aria-orientation="vertical" aria-label="Drag to resize" tabindex="0"></div><section class="spl-p${phone()&&m!=='b'?' off':''}" data-side="b" data-pg="${SP.b}">${paneHTML('b')}</section></div>`;
    main.querySelectorAll('.spl-p[data-pg="Shot List"] tr[data-cm^="shot:"]').forEach(tr=>tr.setAttribute('draggable','true'));fit();marks()}
  // each side scrolls on its own, filling the window below the header (their scroll positions survive a redraw)
  const scrolls={a:0,b:0};
  function fit(){const el=main.querySelector('.spl');if(!el)return;if(phone()){el.style.height='';return}main.scrollTop=0;const top=el.getBoundingClientRect().top;el.style.height=Math.max(420,innerHeight-top-6)+'px';
    el.querySelectorAll('.spl-p').forEach(p=>{p.scrollTop=scrolls[p.dataset.side]||0;p.addEventListener('scroll',()=>{scrolls[p.dataset.side]=p.scrollTop},{passive:true})})}
  // the match of what's selected on one side, marked on the other
  function marks(){const root=main.querySelector('.spl');if(!root)return;const sel=seqSel&&SEQ.shots[seqSel]?SEQ.shots[seqSel]:null;const L=typeof lpSel!=='undefined'&&lpSel&&SEQ.key[lpSel]?lpSel:null;
    const shotIds=new Set();if(sel)shotIds.add(sel.id);if(L)Object.values(SEQ.shots).forEach(x=>{if(x.light===L)shotIds.add(x.id)});
    const lights=new Set();if(L)lights.add(L);if(sel&&sel.light)lights.add(sel.light);
    const labels=new Set([...shotIds].map(id=>{const x=SEQ.shots[id];return x?String(x.sc)+String(x.sh):''}));
    root.querySelectorAll('tr[data-cm^="shot:"]').forEach(tr=>{if(shotIds.has(tr.dataset.cm.slice(5)))tr.classList.add('spl-hl')});
    root.querySelectorAll('table.so tr').forEach(tr=>{const b=tr.querySelector('b[onclick*="seqSel="]');const m=b&&/seqSel='([^']+)'/.exec(b.getAttribute('onclick'));if(m&&shotIds.has(m[1]))tr.classList.add('spl-hl')});
    root.querySelectorAll('[data-cm^="light:"]').forEach(el=>{if(lights.has(el.dataset.cm.slice(6))){const tb=el.closest('tbody');if(tb)tb.classList.add('spl-hlb')}});
    root.querySelectorAll('.lpsh').forEach(el=>{if(labels.has(el.textContent.trim()))el.classList.add('spl-hc')})}

  const SEQP=['Shot List','Priorities','Lighting Plan','Owed','Day Shooting Order','Scene Totals','Equipment','Timing','Checks','Printouts'];
  // choosing another Sequencer page from the side menu ends the split; leaving the tool keeps it for coming back
  const _r=render;render=function(){if(typeof PROD!=='undefined'&&PROD&&SP&&typeof page!=='undefined'&&SEQP.includes(page)&&page!==SP.a&&page!==SP.b){SP=null;save()}
    _r();if(typeof PROD==='undefined'||!PROD)return;if(!active())return;
    // the side being worked on opens its own panel (shot panel, Light ID panel); the split itself is redrawn here
    draw();if(window.GroveImg)GroveImg.fill(main)};

  // ---- actions
  function openSplit(a,b){SP={a,b,w:.5,m:'a'};menu=false;save();page=a;render()}
  function setSide(side,p){if(!SP)return;const o=side==='a'?'b':'a';if(p===SP[o])return;SP[side]=p;save();page=p;render()}
  function swap(){if(!SP)return;[scrolls.a,scrolls.b]=[scrolls.b,scrolls.a];SP={a:SP.b,b:SP.a,w:1-(+SP.w||.5),m:SP.m==='a'?'b':'a'};save();render()}
  function closeSide(side){if(!SP)return;const keep=SP[side==='a'?'b':'a'];SP=null;save();page=keep;render()}
  Object.assign(window,{
    splMenu(p){menu=menu===p?false:p;render()},splOpen:openSplit,splSet:setSide,splSwap:swap,splClose:closeSide,
    splPhone(m){if(!SP)return;SP.m=m;save();page=SP[m];render()}});
  document.addEventListener('click',ev=>{if(menu&&!ev.target.closest('.spl-w')){menu=false;render()}});
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&menu){menu=false;render()}});

  // working in a side makes it the page the rest of the Sequencer answers to (its panel, its shortcuts)
  const INTER='button,a,input,select,textarea,label,summary,[onclick],[draggable="true"],[contenteditable],.chip,.lpsh,img';
  document.addEventListener('click',ev=>{const pane=ev.target.closest&&ev.target.closest('.spl-p');if(!pane||!active())return;
    const pg=pane.dataset.pg;if(page!==pg){page=pg}
    // a click on empty space clears the selection on both sides
    if(!ev.target.closest(INTER)&&!ev.target.closest('tr[data-cm],table.so tr')&&(seqSel||(typeof lpSel!=='undefined'&&lpSel))){seqSel=null;try{lpSel=null}catch(e){}render()}},true);

  // ---- the divider (listens on the document)
  let dv=null;
  document.addEventListener('pointerdown',ev=>{const d=ev.target.closest&&ev.target.closest('.spl-d');if(!d||!SP)return;ev.preventDefault();const r=d.parentElement.getBoundingClientRect();dv={r,el:d.parentElement};document.body.classList.add('spl-drag')});
  document.addEventListener('pointermove',ev=>{if(!dv)return;const w=Math.min(.8,Math.max(.2,(ev.clientX-dv.r.left)/dv.r.width));SP.w=w;const el=main.querySelector('.spl');if(el)el.style.setProperty('--w',w)});
  document.addEventListener('pointerup',()=>{if(!dv)return;dv=null;document.body.classList.remove('spl-drag');save()});
  document.addEventListener('keydown',ev=>{if(!SP||!ev.target.classList||!ev.target.classList.contains('spl-d'))return;if(ev.key!=='ArrowLeft'&&ev.key!=='ArrowRight')return;ev.preventDefault();
    SP.w=Math.min(.8,Math.max(.2,(+SP.w||.5)+(ev.key==='ArrowLeft'?-.05:.05)));save();const el=main.querySelector('.spl');if(el)el.style.setProperty('--w',SP.w)});

  // ---- drags between the sides (shots → a Light ID, shots → a day)
  let dragShot=null;
  const shotOfRow=tr=>{if(!tr)return null;if(tr.dataset&&tr.dataset.cm&&tr.dataset.cm.startsWith('shot:'))return tr.dataset.cm.slice(5);const b=tr.querySelector&&tr.querySelector('b[onclick*="seqSel="]');const m=b&&/seqSel='([^']+)'/.exec(b.getAttribute('onclick'));return m?m[1]:null};
  document.addEventListener('dragstart',ev=>{if(!active())return;const tr=ev.target.closest&&ev.target.closest('.spl-p tr');const id=shotOfRow(tr);if(!id)return;dragShot={id,from:tr.closest('.spl-p').dataset.pg};
    if(dragShot.from==='Shot List')seqDrag=null;try{ev.dataTransfer.setData('text/x-grove-shot',id);ev.dataTransfer.effectAllowed='move'}catch(e){}});
  function target(ev){const pane=ev.target.closest&&ev.target.closest('.spl-p');if(!pane||!dragShot)return null;const pg=pane.dataset.pg;
    if(pg==='Lighting Plan'){const tb=ev.target.closest('tbody');const lid=tb&&tb.querySelector('[data-cm^="light:"]');return lid?{pg,L:lid.dataset.cm.slice(6),el:tb}:null}
    if(pg==='Day Shooting Order'&&dragShot.from!=='Day Shooting Order'){const tb=pane.querySelector('table.so tbody');if(!tb)return null;const rows=[...tb.children];const tr=ev.target.closest('table.so tbody>tr');return {pg,i:tr?rows.indexOf(tr):-1,el:tr||tb}}
    return null}
  let lastEl=null;const unmark=()=>{if(lastEl)lastEl.classList.remove('spl-drop');lastEl=null};
  document.addEventListener('dragover',ev=>{const t=target(ev);unmark();if(!t)return;ev.preventDefault();t.el.classList.add('spl-drop');lastEl=t.el});
  document.addEventListener('dragend',()=>{unmark();dragShot=null});
  document.addEventListener('drop',ev=>{const t=target(ev);unmark();if(!t){dragShot=null;return}ev.preventDefault();ev.stopPropagation();const x=SEQ.shots[dragShot.id];dragShot=null;if(!x)return;
    if(t.L){if(x.light===t.L)return;x.light=t.L;if(SEQ.noL)delete SEQ.noL[x.sc];seqSel=x.id;render();if(typeof toast==='function')toast(`${x.sc}${x.sh} is on Light ID ${t.L}`);return}
    if(t.pg==='Day Shooting Order'){const d=seqDay;const sd=seqDayOf(d);
      // a shot already on another day moves here (the Sequencer leads once days are sequenced)
      for(const k in SEQ.days){const r=SEQ.days[k]&&SEQ.days[k].rows;if(!r)continue;const j=r.findIndex(o=>o.t==='SHOT'&&o.id===x.id);if(j>=0){if(+k===+d)return;r.splice(j,1)}}
      const C=seqCalc(d);const ri=t.i>=0&&C.rows[t.i]?C.rows[t.i].i:null;
      if(ri==null){seqPut(d,x.id);return}sd.rows.splice(ri,0,{t:'SHOT',id:x.id,ov:{},tot:null});seqSel=x.id;render()}},true);

  addEventListener('resize',()=>{if(active()){clearTimeout(window._splR);window._splR=setTimeout(render,150)}});

  const css=`
.spl-w{position:relative;margin-left:auto;order:9;align-self:center}.ph1{position:relative}
.spl-m{position:absolute;right:0;top:calc(100% + 4px);z-index:40;background:#fff;border:1.5px solid #111;box-shadow:0 10px 24px rgba(0,0,0,.25);min-width:240px;display:flex;flex-direction:column}
.spl-m button{background:#fff;border:0;border-bottom:1px solid #111;text-align:left;padding:9px 12px;font:900 12.5px Lato,sans-serif;color:#111;cursor:pointer}.spl-m button:last-child{border-bottom:0}.spl-m button:hover{background:#f6ece3}
.spl-b.on{background:#111;color:#fff}
.spl{display:grid;grid-template-columns:minmax(0,calc(var(--w) * 100%)) 10px minmax(0,1fr);margin:-14px -10px 0}
.spl-p{min-width:0;overflow:auto;padding:14px 16px 40px}
.spl-p .ph1 h1{font-size:24px}
.spl-d{background:#111;cursor:col-resize;position:relative;touch-action:none}.spl-d:after{content:"";position:absolute;left:3px;top:50%;width:4px;height:40px;margin-top:-20px;border-left:1.5px solid #fff;border-right:1.5px solid #fff}
.spl-d:focus-visible{outline:3px solid #bd5103}
body.spl-drag,body.spl-drag *{cursor:col-resize!important;user-select:none!important}
.spl-pb{margin-left:auto;order:9;display:flex;gap:6px;align-items:center;flex-wrap:wrap;align-self:center}
.spl-tabs{display:inline-flex;border:1.5px solid #111;margin-right:4px}.spl-tabs button{background:#fff;border:0;padding:3px 10px;font:900 12px Lato,sans-serif;color:#111;cursor:pointer}.spl-tabs button+button{border-left:1.5px solid #111}.spl-tabs button.on{background:#111;color:#fff}
.spl tr.spl-hl>td{background:#fbe3d1!important}.spl tr.spl-hl>td:first-child{box-shadow:inset 4px 0 0 #bd5103}
.spl tbody.spl-hlb{outline:3px solid #bd5103;outline-offset:-2px}
.spl .lpsh.spl-hc{outline:2px solid #bd5103;outline-offset:1px}
.spl .spl-drop,.spl tr.spl-drop>td{outline:2px dashed #bd5103;outline-offset:-2px;background:#fdf1e6}
.spl-t{display:none}
.spl.ph{grid-template-columns:1fr}.spl.ph .spl-d{display:none}.spl.ph .spl-p.off{display:none}
.spl.ph .spl-t{display:flex;border:1.5px solid #111;margin:10px 10px 0;position:sticky;top:0;z-index:20;background:#fff}.spl.ph .spl-t button{flex:1;padding:8px;border:0;background:#fff;font:900 12.5px Lato,sans-serif;color:#111}.spl.ph .spl-t button.on{background:#bd5103;color:#fff}
.spl.ph .spl-p{padding:10px}.spl.ph .spl-tabs,.spl.ph .spl-pb button[title="Swap sides"]{display:none}
@media print{.spl-w,.spl-pb,.spl-d,.spl-t{display:none!important}}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  window.GroveSplit={state:()=>SP,open:openSplit,close:()=>{SP=null;save();render()}};
})();
