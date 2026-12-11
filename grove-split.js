/* The Grove · split views (agreed Dec 11). Real working views side by side, only for these pairs:
     Shot List | Lighting Plan · Shooting Order | Shot List · Shooting Order | Lighting Plan
     Storyboard | Shot List · Shot List | Script · Shooting Order | Call Sheets   (added with the Storyboard, Dec 11)
   - Split ▾ in the page header offers only that page's pairs (and only tools the person can see). Each side keeps its
     own page, buttons and panel; ⇄ swaps sides, ✕ closes that side. Both sides are the real pages, so every edit
     updates both at once. A side from another tool (Storyboard, Call Sheets) makes that tool the open one while it's
     being worked in (its side menu and header), without reopening anything.
   - Selecting a shot, a Light ID or a panel on one side marks its match on the other; a click on empty space clears it.
   - Drag shots from the Shot List or the Shooting Order onto a Light ID (puts them on it) or onto the Shooting Order
     (adds them to that day where dropped); drag panels onto a shot (its boards) or a scene's drop row (a new shot).
   - The Script side is the selected shot's scene as a lined script: brackets pick shots, and lines picked there link
     to the selected shot. The Call Sheets side follows the Shooting Order's day (and the other way round).
   - The divider drags; both sides re-flow. Refresh returns to the same split (kept on this device, per production).
   - Phone (≤ 700 px): one side at a time with a toggle at the top. */
(function(){
  'use strict';
  const PAGES={'Shot List':'Shot List','Lighting Plan':'Lighting Plan','Day Shooting Order':'Shooting Order','Storyboard':'Storyboard','Script':'Script','Days':'Call Sheets'};
  const ALL=Object.keys(PAGES);
  const PAIRS={'Shot List':['Lighting Plan','Day Shooting Order','Storyboard','Script'],'Lighting Plan':['Shot List','Day Shooting Order'],'Day Shooting Order':['Shot List','Lighting Plan','Days'],
    'Storyboard':['Shot List'],'Script':['Shot List'],'Days':['Day Shooting Order']};
  const TOOL={'Shot List':'seq','Lighting Plan':'seq','Day Shooting Order':'seq','Script':'seq','Storyboard':'sb','Days':'call'};
  // menu labels read the agreed way round ("Storyboard | Shot List", "Shooting Order | Call Sheets")
  const ORDER=['Storyboard','Day Shooting Order','Shot List','Lighting Plan','Script','Days'];
  const pairName=(p,q)=>[p,q].sort((x,y)=>ORDER.indexOf(x)-ORDER.indexOf(y)).map(x=>PAGES[x]).join(' | ');
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const sees=p=>{const h=H();return !!h&&(h.isOwner()||h.canSee(TOOL[p]))};
  const pairsOf=p=>(PAIRS[p]||[]).filter(sees);
  const KEY=()=>{const h=H();return 'g.split.'+(h?h.id:'x')};
  let SP=null,menu=false;
  const okPair=(a,b)=>ALL.includes(a)&&ALL.includes(b)&&a!==b&&(PAIRS[a]||[]).includes(b);
  function load(){try{const o=JSON.parse(localStorage.getItem(KEY())||'null');SP=o&&okPair(o.a,o.b)?o:null}catch(e){SP=null}}
  function save(){try{if(SP)localStorage.setItem(KEY(),JSON.stringify(SP));else localStorage.removeItem(KEY())}catch(e){}}
  let loadedFor=null;const ensure=()=>{const k=KEY();if(loadedFor!==k){loadedFor=k;load()}};
  const phone=()=>window.innerWidth<=700;
  // the Storyboard's panel page is a full page of its own: no split while drawing
  const active=()=>{ensure();return !!(SP&&typeof page!=='undefined'&&(page===SP.a||page===SP.b)&&!(window.GroveSB&&GroveSB.editing())&&sees(SP.a)&&sees(SP.b))};
  const retool=p=>{if(window.GroveBoard&&GroveBoard.retool)GroveBoard.retool(TOOL[p])};

  // ---- Split ▾ in each page's header
  function btn(p){const L=pairsOf(p);if(!L.length)return '';const open=menu===p;
    return `<span class="spl-w"><button type="button" class="btn spl-b${open?' on':''}" aria-haspopup="true" aria-expanded="${open}" onclick="event.stopPropagation();splMenu('${p}')">Split ▾</button>${open?`<span class="spl-m" role="menu">${L.map(q=>`<button type="button" role="menuitem" onclick="splOpen('${p}','${q}')">${pairName(p,q)}</button>`).join('')}</span>`:''}</span>`}
  // inside a split: this side's page switch (pages that pair with the other side), swap, close
  function paneBar(side){const me=SP[side],other=SP[side==='a'?'b':'a'];const L=[me,...pairsOf(other).filter(q=>q!==me)];
    return `<span class="spl-pb">${L.length>1?`<span class="spl-tabs" role="tablist">${L.map(q=>`<button type="button" role="tab" aria-selected="${q===me}" class="${q===me?'on':''}" onclick="splSet('${side}','${q}')">${PAGES[q]}</button>`).join('')}</span>`:''}
      <button type="button" class="btn" title="Swap sides" aria-label="Swap sides" onclick="splSwap()">⇄</button><button type="button" class="btn" title="Close this side" aria-label="Close this side" onclick="splClose('${side}')">✕</button></span>`}
  const head=(p,side)=>side?paneBar(side):btn(p);
  const SEQFN={'Shot List':'shotListHTML','Lighting Plan':'planHTML','Day Shooting Order':'dayOrderHTML'};
  for(const p in SEQFN){const fn=SEQFN[p];const f=window[fn];if(typeof f!=='function')continue;
    const g=function(){const h=f.apply(this,arguments);if(g._side)return h.replace('</h1>','</h1>'+paneBar(g._side));return h.replace('</h1>','</h1>'+btn(p))};
    window[fn]=g;try{if(fn==='shotListHTML')shotListHTML=g;if(fn==='planHTML')planHTML=g;if(fn==='dayOrderHTML')dayOrderHTML=g}catch(e){}}

  // ---- the Script side: the selected shot's scene, lined
  let scrSc=null;
  function scriptHTML(side){const x=typeof seqSel!=='undefined'&&seqSel&&SEQ.shots[seqSel]?SEQ.shots[seqSel]:null;
    const ks=Object.keys(typeof SCRIPTS!=='undefined'?SCRIPTS:{}).filter(k=>String((SCRIPTS[k]||{}).text||'').trim()).sort(typeof scCmp==='function'?scCmp:undefined);
    let sc=x&&ks.includes(String(x.sc))?String(x.sc):scrSc;if(!ks.includes(sc))sc=ks[0]||null;scrSc=sc;
    const top=`<div class="ph1"><h1>Script</h1>${head('Script',side)}</div>`;if(!sc)return top+`<div class="hempty">No script text yet.</div>`;
    const mine=!!(x&&String(x.sc)===sc);
    return top+`<div class="spl-sbar"><select aria-label="Scene" onchange="splScr(this.value)">${ks.map(k=>`<option value="${esc(k)}" ${k===sc?'selected':''}>Sc ${esc(k)}${S[k]&&S[k].set?' · '+esc(S[k].set):''}</option>`).join('')}</select>${mine?`<b>Shot ${esc(x.sc)}${esc(x.sh)}</b><button type="button" class="btn sm or" onclick="lnLink()">Link selected lines</button>`:''}</div>
      <div class="lnsec spl-scr"><div class="lnbox"${mine?' onmousedown="lnDown(event)" onmouseup="lnUp(event)"':''}>${linedHTML(sc,{cur:mine?x.id:null,inter:true})}</div></div>`}
  window.splScr=k=>{scrSc=k;const x=seqSel&&SEQ.shots[seqSel];if(x&&String(x.sc)!==String(k))seqSel=null;render()};

  // ---- drawing both sides
  function paneHTML(side){const p=SP[side];
    if(p==='Storyboard')return window.GroveSB?GroveSB.paneHTML(side):'';
    if(p==='Script')return scriptHTML(side);
    if(p==='Days')return window.GroveCall&&GroveCall.paneHTML?GroveCall.paneHTML(side):'';
    const keep=page;const f=window[SEQFN[p]];f._side=side;try{page=p;return f()}finally{f._side=null;page=keep}}
  function draw(){const w=Math.min(.8,Math.max(.2,+SP.w||.5));const m=SP.m||'a';
    // the Call Sheets side shows the Shooting Order's day; picking a day there moves the Shooting Order with it
    if(SP.a==='Days'||SP.b==='Days'){if(window.GroveCall&&GroveCall.getDay){if(page==='Days'){const d=GroveCall.getDay();if(d!=null)seqDay=d}else if(seqDay!=null)GroveCall.setDay(seqDay)}}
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
    root.querySelectorAll('.lpsh').forEach(el=>{if(labels.has(el.textContent.trim()))el.classList.add('spl-hc')});
    if(window.GroveSB)GroveSB.marks(root)}

  // which pages belong to which tool: picking another page of a split's tool from its side menu ends the split;
  // leaving the tool keeps it for coming back
  const TOOLPAGES={seq:['Shot List','Priorities','Lighting Plan','Owed','Day Shooting Order','Scene Totals','Equipment','Timing','Checks','Printouts'],
    sb:['Moodboard','Storyboard','Animatic','Key Frames','Print'],call:['Days','Reminders','Travel','Sheet Layout','Sent Versions']};
  const _r=render;render=function(){if(typeof PROD!=='undefined'&&PROD&&SP&&typeof page!=='undefined'){const t=window.GroveBoard&&GroveBoard.tool();
      if(TOOLPAGES[t]&&TOOLPAGES[t].includes(page)&&page!==SP.a&&page!==SP.b&&(TOOL[SP.a]===t||TOOL[SP.b]===t)){SP=null;save()}}
    _r();if(typeof PROD==='undefined'||!PROD)return;if(!active())return;
    // the side being worked on opens its own panel (shot panel, Light ID panel); the split itself is redrawn here
    draw();if(window.GroveImg)GroveImg.fill(main);if(window.GroveSB)GroveSB.fill(main)};

  // the outermost redraw: held while a panel, key frame or animatic length is being dragged or a pen stroke is down
  {const _r2=render;render=function(){if(window.GroveSB&&GroveSB.hold&&GroveSB.hold())return;_r2()}}

  // ---- actions
  function openSplit(a,b){if(!okPair(a,b))return;SP={a,b,w:.5,m:'a'};menu=false;save();page=a;retool(a);render()}
  function setSide(side,p){if(!SP)return;const o=side==='a'?'b':'a';if(p===SP[o]||!okPair(p,SP[o]))return;SP[side]=p;save();page=p;retool(p);render()}
  function swap(){if(!SP)return;[scrolls.a,scrolls.b]=[scrolls.b,scrolls.a];SP={a:SP.b,b:SP.a,w:1-(+SP.w||.5),m:SP.m==='a'?'b':'a'};save();render()}
  function closeSide(side){if(!SP)return;const keep=SP[side==='a'?'b':'a'];SP=null;save();page=keep;retool(keep);render()}
  Object.assign(window,{
    splMenu(p){menu=menu===p?false:p;render()},splOpen:openSplit,splSet:setSide,splSwap:swap,splClose:closeSide,
    splPhone(m){if(!SP)return;SP.m=m;save();page=SP[m];retool(page);render()}});
  document.addEventListener('click',ev=>{if(menu&&!ev.target.closest('.spl-w')){menu=false;render()}});
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&menu){menu=false;render()}});

  // working in a side makes it the page (and tool) the rest of the site answers to (its panel, its shortcuts)
  const INTER='button,a,input,select,textarea,label,summary,[onclick],[draggable="true"],[contenteditable],.chip,.lpsh,img,.lnt';
  document.addEventListener('click',ev=>{const pane=ev.target.closest&&ev.target.closest('.spl-p');if(!pane||!active())return;
    const pg=pane.dataset.pg;if(page!==pg){page=pg;retool(pg)}
    // a click on empty space clears the selection on both sides
    if(!ev.target.closest(INTER)&&!ev.target.closest('tr[data-cm],table.so tr,.sb-card')){let ch=false;if(seqSel){seqSel=null;ch=true}try{if(lpSel){lpSel=null;ch=true}}catch(e){}if(window.GroveSB&&GroveSB.clearFocus())ch=true;if(ch)render()}},true);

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
.spl-sbar{display:flex;gap:10px;align-items:center;margin:0 0 10px;font:900 12.5px Lato,sans-serif}.spl-sbar select{border:1.5px solid #111;padding:5px;font:900 12.5px Lato,sans-serif}
.spl-scr .lnbox{max-height:none}.spl-p .cs-wrap{display:block}.spl-p .cs-mid{width:100%}.spl-p .cs-side{display:none!important}.spl-p .cs-tiles{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}.spl-p .cs-trio{grid-template-columns:repeat(auto-fill,minmax(130px,1fr))}.spl-p .cs-depts{grid-template-columns:1fr}.spl-p .sb-h1 h1{font-size:24px}
.spl.ph .spl-p{padding:10px}.spl.ph .spl-tabs,.spl.ph .spl-pb button[title="Swap sides"]{display:none}
@media print{.spl-w,.spl-pb,.spl-d,.spl-t{display:none!important}}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  window.GroveSplit={state:()=>SP,open:openSplit,close:()=>{SP=null;save();render()},head,active,withSB:()=>active()&&(SP.a==='Storyboard'||SP.b==='Storyboard')};
})();
