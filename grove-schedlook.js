/* The Grove · the Schedule's look (Stage C 2, Dec 28, 2026), from the approved mock in design/schedule-look.
   The pages are still made by index.html's own functions, which the prints use too. This file dresses what is on screen after each
   draw, so records, keys, comment marks, Undo and every printed page stay as they were. Styles: grove-sched.css, prefix sk-.
   Stored: P.dayFold {day: 1 folded | 0 open}, each person's own (grove-board.js, VIEWP). */
(function(){
  'use strict';
  const MQ=window.matchMedia('(max-width:700px)'),phone=()=>MQ.matches;
  const $=id=>document.getElementById(id),e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const el=(t,c,h)=>{const x=document.createElement(t);if(c)x.className=c;if(h!=null)x.innerHTML=h;return x};
  const on=()=>{try{return typeof PROD!=='undefined'&&!!PROD&&GroveBoard.tool()==='sched'}catch(x){return false}};
  const board=()=>on()&&page==='Schedule'&&schTab==='Board';
  const can=()=>{try{const h=GroveBoard.handle();return !h||h.canEdit(['sched'])}catch(x){return false}};
  const days=()=>Object.keys(DAYS).map(Number).sort((a,b)=>a-b);
  const small=/^(a|an|and|or|of|the|by|to|in|on|for|from|with|at|as)$/i;
  const tc=t=>String(t).replace(/[^\s/(·]+/g,(w,i)=>i&&small.test(w)?w.toLowerCase():/^[A-Z0-9&]{2,}$/.test(w)&&w.length<4?w:w[0].toUpperCase()+w.slice(1));
  const low=t=>{t=String(t||'').toLowerCase();return t?t[0].toUpperCase()+t.slice(1):''};
  const dura=m=>{m=Math.round(m);const h=Math.floor(m/60),n=m%60;return [h?h+' hr':'',n||!h?n+' min':''].filter(Boolean).join(' ')};
  const pgs=n=>`${pages(n)} ${n>8?'pages':'page'}`;

  // ---- pictures for the banners, and the sun
  const G={PREP:'<circle cx="7" cy="5" r="3"/><circle cx="13" cy="5" r="3"/><path d="M4.5 8.5h11V14h-11zM15.5 10.5l4.500-2v5.500l-4.500-2M10 14v7M10 14l-5 7M10 14l5 7"/>',MEAL:'<path d="M6 3v6a2 2 0 0 0 4 0V3M8 3v18M17 21V3c-3 1-4 5-4 9h4"/>',MOVE:'<path d="M2 6h11v10H2zM13 10h4l4 3v3h-8z"/><circle cx="6.500" cy="17.500" r="2" fill="#fff"/><circle cx="17" cy="17.500" r="2" fill="#fff"/>',HOLD:'<path d="M6 3h12M6 21h12M7 3c0 5 4 6 5 9-1 3-5 4-5 9M17 3c0 5-4 6-5 9 1 3 5 4 5 9"/>',RESET:'<path d="M5 8a8 8 0 1 1-1 6M5 3v5h5"/>',WRAP:'<path d="M3 9.500h18V20H3zM3 5h18v4.500H3zM7 5l-2 4.500M12 5l-2 4.500M17 5l-2 4.500"/>',NOTE:'<path d="M5 3h10l4 4v14H5zM8 10h8M8 14h8M8 18h5"/>'};
  const ico=(t,z)=>`<svg class="sk-gi" width="${z||21}" height="${z||21}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${G[t]||G.NOTE}</svg>`;
  const sunI=up=>`<svg width="15" height="11" viewBox="0 0 20 14" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" aria-hidden="true"><path d="M1 13h18M4.500 13a5.500 5.500 0 0 1 11 0" /><path d="${up?'M10 6V1M7.800 3 10 .9 12.200 3':'M10 1v5M7.800 3.900 10 6l2.200-2.100'}"/></svg>`;
  const moon='<svg class="sk-moon" width="13" height="13" viewBox="0 0 16 16" fill="currentColor" role="img" aria-label="Black out the daylight"><path d="M13.500 10.200A6 6 0 0 1 5.800 2.500 6 6 0 1 0 13.500 10.200z"/></svg>';

  // ---- days fold. The day being shot, or the next one, starts open
  const isoNow=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
  function first(){const K=days(),t=isoNow();return K.find(k=>DAYS[k].iso&&DAYS[k].iso>=t)||(DAYS[K[0]]&&DAYS[K[0]].iso?K.at(-1):K[0])}
  const shut=d=>{const f=P.dayFold||{};return f[d]!=null?!!f[d]:+d!==first()};
  const setF=o=>{P.dayFold=Object.assign({},P.dayFold||{},o)};
  function fold(d){setF({[d]:shut(d)?0:1});render()}
  function foldAll(){const s=!days().every(shut),o={};for(const d of days())o[d]=s?1:0;setF(o);render()}
  // whatever is opened, by a key, a link or a click, is never inside a folded day
  let was='';
  function reveal(){const k=selSc!=null&&S[selSc]?'s'+selSc:selB?'b'+selB.d+'.'+selB.i:'';if(k&&k!==was&&board()){const d=selB?+selB.d:dayOf(BOARD,selSc);if(d&&shut(d))setF({[d]:0})}was=k}

  // ---- the Board
  const boards=()=>[...document.querySelectorAll('#main .dayblock')].filter(x=>!x.closest('.prpage,.prprev,.lyscope,.mbwrap')&&x.querySelector('tr.dh[data-day]'));
  const T0=300;let T1=1140;const px=t=>Math.max(0,Math.min(100,(t-T0)/(T1-T0)*100));
  function bar(l,fails){return `<span class="sk-hbar">${l.rows.map((r,i)=>{if(r.t==='DAY'||r.t==='END')return '';const a=px(r.start),w=px(r.end)-a;if(w<=0)return '';
      if(r.t!=='STRIP')return `<span class="b" style="left:${a}%;width:${w}%" title="${e(low(r.t))}, ${dura(r.end-r.start)}">${w>(phone()?5.5:2.2)?ico(r.t,17):''}</span>`;const s=S[r.sc];
      return `<button type="button" class="${fails[r.sc]?'bad':''}" data-sc="${e(r.sc)}" style="left:${a}%;width:${w}%;background:${stripColor(s)};color:${stripFg(s)}" aria-label="Scene ${e(ptLab(r.sc,r.pt))}, ${clock(r.start)} to ${clock(r.end)}">${e(String(ptLab(r.sc,r.pt)).split(' ')[0])}</button>`}).join('')}<span class="lim" style="left:${px(l.call+P.maxDay*60)}%"></span></span><span class="sk-hrs">${[360,540,720,900,1080,1260,1440].filter(t=>t<T1-30).map(t=>`<span style="left:${px(t)}%">${clock(t).replace(':00','')}</span>`).join('')}</span>`}
  const asShot=d=>{try{return !!(window.GroveLive&&GroveLive.asShot&&GroveLive.asShot(d))}catch(x){return false}};
  function dayHead(d,l,fails){const D=DAYS[d]||{},R=l.rows.filter(r=>r.t==='STRIP'),n=nSc(R),sh=shut(d),sn=daySun(d),over=l.wrap-l.call>P.maxDay*60,set=D.sunManual?D.sunset:sn&&sn.set;
    return `<button type="button" class="sk-tw" aria-expanded="${!sh}" aria-label="${sh?'Open':'Fold'} Day ${d}">${sh?'▸':'▾'}</button><span class="t">Day ${d}</span>
     <span class="sk-who"><span class="dt">${e(D.date||'')}</span>${D.iso===isoNow()?'<span class="sk-today">Today</span>':''}${asShot(d)?'<span class="sk-shot">Shot</span>':''}<span class="sk-sub">${n} scene${n===1?'':'s'} · ${phone()?pages(R.reduce((a,r)=>a+pgE8(r),0))+' pgs':pgs(R.reduce((a,r)=>a+pgE8(r),0))}</span></span>
     <span class="sk-sun">${sn&&sn.rise!=null?`<span title="Sunrise">${sunI(1)} ${clock(sn.rise)}</span>`:''}${set!=null&&(D.iso||D.sunManual)?`<span title="Sunset">${sunI(0)} ${clock(set)}</span>`:''}</span>
     <span class="sk-mid">${sh?bar(l,fails):''}</span>
     <span class="sk-fg"><span class="m"><span class="k">Crew Call</span><b>${clock(l.call)}</b></span><span class="m${over?' over':''}"><span class="k">Wrap</span><b>${clock(l.wrap)}</b></span></span>`}
  const COLN={sc:'Scene',ie:'I/E',dn:'D/N',syn:'Set & Synopsis',loc:'Shooting Location',pg:'Pages',cast:'Cast',bg:'BG'};
  // each cell is named by its column before the layout moves the columns about
  function name(root){for(const t of root.querySelectorAll('table.bd'))for(const tr of t.querySelectorAll('tr.strip,tr.ch')){const c=tr.children;if(c.length===COLS.length)COLS.forEach((q,i)=>{c[i].dataset.c=q[0]})}}
  const lay=()=>{const l=curLy()||{cols:[]};return k=>LOCKC.includes(k)||l.cols.some(c=>c.k===k&&c.on)};
  function phoneRow(tr){const sc=tr.dataset.sc,s=S[sc];if(!s||tr.querySelector('.sk-meta'))return;const show=lay(),r=(((window._E||{}).L||{})[tr.dataset.d]||{rows:[]}).rows[+tr.dataset.i]||{sc};
    const c=rowCast(r),b=[];if(show('ie'))b.push(e(s.ie));if(show('dn'))b.push(tr.querySelector('[data-c=dn]').innerHTML);if(show('pg'))b.push(`${pages(rowE8(r))} pgs`);if(show('cast')&&c.length)b.push(`Cast ${castCell(c)}`);if(show('bg')&&s.bg)b.push(`BG ${e(s.bg)}`);
    const td=el('td','sk-meta',b.map(x=>`<span>${x}</span>`).join(''));tr.append(td);const y=tr.querySelector('[data-c=syn]');if(show('loc')&&s.loc)y.append(el('div','sk-loc',e(s.loc)))
    tr.style.background=stripColor(s);tr.style.color=stripFg(s)}
  {const _al=applyLayout;applyLayout=function(root,L){if(!(root===main&&board()))return _al(root,L);name(root);
     if(phone()){bdAvail=0;for(const tr of root.querySelectorAll('.dayblock table.bd tr.strip'))if(!tr.closest('.lyscope'))phoneRow(tr);return}
     L=L||curLy();return _al(root,Object.assign({},L,{cols:L.cols.map(c=>c.k==='sc'&&c.w&&c.w<64?Object.assign({},c,{w:64}):c)}))}}
  // beside a panel the columns pair as the mock draws them: the location under the synopsis, BG under Cast, Adjust under Setups
  Object.assign(BDMIN,{hd:34,sc:54,dn:72,adj:68,es:68});BDPAIR.splice(0,BDPAIR.length,['en','st'],['ie','dn'],['loc','syn'],['adj','es'],['bg','cast']);
  function adjIn(tr){const b=tr.querySelector('button.adjb');if(!b)return;const sc=tr.dataset.sc,i=el('input','cb sk-adj');i.value=S[sc].adj?fmtAdj(S[sc].adj):'';i.placeholder='—';i.setAttribute('aria-label','Adjust, scene '+sc);i.dataset.adj=sc;b.replaceWith(i)}
  // typed on the strip as in its panel: 0:15 or +15 adds, −15 takes away, ×1.2 scales, blank clears
  function adjSet(sc,v){v=String(v).trim().replace(/[−–]/g,'-').replace(/^[×*]/,'x');if(v&&!/^[+\-x]/i.test(v))v='+'+v;if(v&&!parseAdj(v).ok){toast('Type a time to add, like 15 or 0:15, or −15 to take away');render();return}S[sc].adj=v;render()}
  const TWS='<svg width="17" height="12" viewBox="0 0 24 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="8" cy="5" r="3"/><circle cx="16" cy="5" r="3"/><path d="M2 15c0-4 2.500-5.500 6-5.500 1.600 0 3 .4 4 1.200 1-.8 2.400-1.200 4-1.200 3.500 0 6 1.500 6 5.500"/></svg>';
  // a scene the newest draft changed: an asterisk in its revision color (Arsh, Dec 28)
  const chTx=c=>`Changed in ${/draft|rev/i.test(c.name)||!c.name?c.name||'the Newest Draft':c.name+' Draft'}${c.at?', '+new Date(c.at).toLocaleDateString('en-US',{month:'short',day:'numeric'}):''}`;
  function chMk(sc){let c=null;try{c=GroveSides.changed(sc)}catch(x){}return c?`<span class="sk-ast" style="color:${c.c}" title="${e(chTx(c))}" role="img" aria-label="${e(chTx(c))}">*</span>`:''}
  function dress(){const E=window._E;if(!E)return;const fails={};for(const r of E.res)if(r.st==='FAIL'&&r.sc)fails[r.sc]=1;
    T1=Math.max(1140,...Object.values(E.L).map(l=>l.wrap+20));const W=(()=>{try{return GroveSeqSync.waits()}catch(x){return {}}})();
    for(const db of boards()){const tr=db.querySelector('tr.dh[data-day]'),d=+tr.dataset.day,l=E.L[d],h=tr.querySelector('.dhin');if(!l||!h||h.classList.contains('sk-band'))continue;
      const own=[...h.children].filter(x=>!x.matches('.t,.dt,.m'));h.classList.add('sk-band');tr.classList.add('sk-dh');h.innerHTML=dayHead(d,l,fails);for(const x of own)h.querySelector('.sk-who').append(x);db.classList.toggle('sk-shut',shut(d))}
    const root=main;for(const t of root.querySelectorAll('.dayblock tr.ch th[data-c]'))if(COLN[t.dataset.c]&&!t.querySelector('.bd2'))t.textContent=COLN[t.dataset.c];
    for(const th of root.querySelectorAll('.dayblock tr.ch th'))if(/^Set & synopsis/.test(th.textContent)&&th.firstChild&&th.firstChild.nodeType===3)th.firstChild.textContent='Set & Synopsis';
    for(const tr of root.querySelectorAll('.dayblock tr.strip')){const sc=tr.dataset.sc,s=S[sc];if(!s||tr.closest('.lyscope'))continue;if(can())adjIn(tr);
      {const t=twins(sc);if(t.length&&!tr.querySelector('.sk-tw2')){const q=est(sc),n=(q.used.takes2||0)+(q.used.change||0),c=tr.querySelector('.set');if(c)c.insertAdjacentHTML('afterend',`<span class="sk-tw2">${TWS}Twin Scene · +${dura(n)}</span>`)}}
      {const h=chMk(sc),c=tr.querySelector('.scn');if(h&&c&&!c.querySelector('.sk-ast'))c.insertAdjacentHTML('beforeend',h)}
      if(W[sc]||(window.GroveSeqSync&&tr.querySelector('.gsq-not')))tr.classList.add('sk-wait');
      if(/^INT/.test(s.ie)&&s.dn==='NIGHT'&&!tr.querySelector('.sk-moon')){const r=(E.L[tr.dataset.d]||{rows:[]}).rows[+tr.dataset.i],n=daySun(+tr.dataset.d);if(r&&n&&n.rise!=null&&n.set!=null&&r.start<n.set&&r.end>n.rise){const c=tr.querySelector(phone()?'.sk-meta span:nth-child(2)':'[data-c=dn]')||tr.querySelector('.bd2-ie')||tr.querySelector('.set');if(c)c.insertAdjacentHTML('beforeend',' '+moon)}}}
    for(const b of root.querySelectorAll('.dayblock tr.ban .btag')){if(b.previousElementSibling&&b.previousElementSibling.matches('.sk-gi')||b.closest('.lyscope'))continue;b.insertAdjacentHTML('beforebegin',ico(b.textContent.trim()))}
    for(const x of root.querySelectorAll('.dayblock .eod'))if(!x.dataset.sk){x.dataset.sk=1;x.innerHTML=x.innerHTML.split(' · ').map(q=>`<span>${q}</span>`).join('');const b=x.querySelector('b');if(b)b.textContent=b.textContent.replace(/END OF DAY/,'End of Day').replace(/^TOTAL$/,'Total').replace(/ DAYS?$/,m=>m.toLowerCase().replace('day','Day'))}
    // on a phone + sits on each row; dragging needs a mouse, so the handle steps aside there
    for(const h of root.querySelectorAll('#bonebox .bonehd')){const n=BONE.length,t=h.querySelector('.tw'),c=h.querySelector('.bcount');h.replaceChildren(t,document.createTextNode('Boneyard'),c);if(!n)c.textContent='Empty'}
    for(const x of root.querySelectorAll('.legend span'))for(const n of x.childNodes)if(n.nodeType===3)n.textContent=n.textContent.replace(/^(int\/ext|int|ext)\b/i,m=>m.toUpperCase()).replace(/ ([a-z])/g,(m,c)=>' '+c.toUpperCase());
    bar2(E,fails)}
  // the row of tools over the Board, in the mock's order
  function bar2(E){const bb=document.querySelector('#main>.boardbar:not(.brk)')||document.querySelector('#main .boardbar:not(.brk)');if(!bb||bb.querySelector('.sk-sp'))return;bb.hidden=false;
    const F=el('button','btn sk-fold',days().every(shut)?'Open All Days':'Fold All Days');F.type='button';F.onclick=foldAll;bb.append(F);
    const L=[...new Set(E.res.filter(r=>r.st==='FAIL'&&(r.k==='light'||r.rule&&r.rule.type==='Scene between')&&r.sc).map(r=>String(r.sc)))];if(L.length){const b=el('button','btn sk-red',`<span class="gz-tag r">${L.length}</span>Outside ${L.length===1?'Its':'Their'} Light`);b.type='button';b.onclick=()=>{const Y=GroveSched.light;if(Y&&Y.on()){const i=L.indexOf(String(Y.at()));if(selSc!=null)pick(L[(i+1)%L.length]);else Y.show(L[(i+1)%L.length]);return}const i=L.indexOf(String(selSc));sdTab='Rules';pick(L[(i+1)%L.length]);seeRow(selSc)};bb.append(b)}
    const Q=(()=>{try{return Object.keys(GroveSeqSync.waits()).filter(k=>!k.includes('#')&&dayOf(BOARD,k))}catch(x){return []}})();if(Q.length){const b=el('button','btn sk-wq',`<span class="gz-tag k">${Q.length}</span>Waiting on the Sequencer`);b.type='button';b.onclick=()=>{const i=Q.indexOf(String(selSc));pick(Q[(i+1)%Q.length]);seeRow(selSc)};bb.append(b)}
    bb.append(el('span','sk-sp'));const z=document.querySelector('#main .bzoom'),ly=document.querySelector('#main .lysel'),x=document.querySelector('#main .schx');
    if(z)bb.append(z);if(ly){const s=ly.querySelector('select'),ed=ly.querySelector('.lnk');if(s&&ed){s.insertAdjacentHTML('beforeend','<option value="edit">Edit Layouts</option>');s.setAttribute('aria-label','Layout');s.onchange=()=>{if(s.value==='edit'){lyEd=P.layout;go('Layouts');return}P.layout=+s.value;render()};ed.remove()}bb.append(ly)}
    if(x)bb.append(x)}
  function seeRow(sc){requestAnimationFrame(()=>{const r=document.querySelector(`#main tr.strip[data-sc="${CSS.escape(String(sc))}"]`);if(r)r.scrollIntoView({block:'center'})})}
  // the light button is a picture everywhere on the Schedule: a sun half above the horizon
  const SUN='<svg width="19" height="14" viewBox="0 0 22 16" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" aria-hidden="true"><path d="M1 14.500h20M6 14.500a5 5 0 0 1 10 0M11 1.500v4M3.200 5.200l2.400 2.300M18.800 5.200l-2.400 2.300"/></svg>';
  function lightBtn(){const b=[...document.querySelectorAll('#main .schx button')].find(x=>x.textContent.trim()==='Light');if(b){b.innerHTML=SUN;b.title='Light Times (L)';b.setAttribute('aria-label','Light Times')}}
  // the name of the draft beside the title
  function title(){const h=document.querySelector('#main>.ph1 h1');if(!h||h.querySelector('.sk-dr')||page!=='Schedule')return;let n='';try{const L=PROD.sd||{};n=String(L.draft||'').trim();if(n&&/^\w+$/.test(n))n+=' Draft'}catch(x){}if(n)h.append(el('small','sk-dr',e(n)))
    const b=document.querySelector('#main>.ph1 .scbtn');if(b)b.textContent='Try a Scenario'}
  // a finger on the way over a folded day while dragging opens it
  let hov=null;document.addEventListener('mousemove',ev=>{if(typeof dg==='undefined'||!dg||!board())return;const h=ev.target.closest&&(document.elementFromPoint(ev.clientX,ev.clientY)||ev.target).closest('tr.dh[data-day]'),d=h&&+h.dataset.day;
    if(!d||!shut(d)){clearTimeout(hov&&hov.t);hov=null;return}if(hov&&hov.d===d)return;clearTimeout(hov&&hov.t);hov={d,t:setTimeout(()=>{hov=null;if(!dg)return;setF({[d]:0});const db=h.closest('.dayblock');db.classList.remove('sk-shut');const m=h.querySelector('.sk-mid'),t=h.querySelector('.sk-tw');if(m)m.innerHTML='';if(t)t.textContent='▾'},450)}});
  document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('.sk-tw,.sk-hbar button');if(!t)return;ev.stopPropagation();ev.preventDefault();if(t.matches('.sk-tw'))fold(+t.closest('tr').dataset.day);else{pick(t.dataset.sc);seeRow(t.dataset.sc)}},true);
  // a scene's estimate typed on the Board; Scenarios (#gScn) has a field of its own by the same name, and may have redrawn it by now
  const inScn=ev=>ev.composedPath().some(n=>n.id==='gScn');
  document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset&&t.dataset.adj&&!inScn(ev))adjSet(t.dataset.adj,t.value)});
  for(const n of ['click','mousedown'])document.addEventListener(n,ev=>{if(ev.target.dataset&&ev.target.dataset.adj&&!inScn(ev))ev.stopPropagation()},true);

  // ---- the views of the Schedule page as a second picker on a phone, under the Page picker
  function views(){const s=$('side');if(!s)return;const V=[...document.querySelectorAll('#main>.schtabs>button')].map(b=>b.firstChild?b.firstChild.textContent.trim():'');
    if(!phone()||page!=='Schedule'||V.length<2){if(s.dataset.more==='View')delete s.dataset.more;return}
    s.dataset.more='View';const x=el('div','sk-views');for(const t of V){const b=el('button',t===schTab?'on':'',e(t));b.type='button';b.onclick=()=>{schTab=t;render();main.scrollTop=0};x.append(b)}s.append(x)}

  // ---- side panels: the mock's head, Move To, tabs under it, and sections that fold in order of use
  const FO={Special:0,Setting:0,Questions:0,Heading:0};
  const nav='<span class="sk-nv"><button type="button" data-st="-1" aria-label="Go to Previous">‹</button><button type="button" data-st="1" aria-label="Go to Next">›</button></span>';
  function step(n){document.activeElement&&document.activeElement.blur&&document.activeElement.blur();
    if(board()){const v=[];for(const d of days()){v.push({k:'day',d});BOARD[d].forEach((r,i)=>{if(r.t==='STRIP')v.push({k:'sc',d,sc:String(r.sc)});else if(r.t!=='DAY'&&r.t!=='END')v.push({k:'ban',d,i})})}
      const kd=selSc!=null?'sc':selB?'ban':'day';let L=v.filter(x=>x.k===kd);if(kd==='sc'){L=BONE.map(sc=>({k:'sc',sc:String(sc)})).concat(L);L=L.filter((x,i)=>L.findIndex(y=>y.sc===x.sc)===i)}
      const i=L.findIndex(x=>kd==='sc'?x.sc===String(selSc):kd==='ban'?x.d==selB.d&&x.i==selB.i:x.d==selDay),x=L[i+n];if(!x)return;if(kd==='sc'){pick(x.sc);seeRow(x.sc)}else if(kd==='ban')pickBan(x.d,x.i);else pickDay(x.d)}}
  function sec(k,t,v,...nodes){nodes=nodes.filter(Boolean);if(!nodes.length)return null;const o=FO[k]!==0,s=el('section','sk-sec'+(o?'':' shut')),b=el('button','sk-fd',`<i>${o?'▾':'▸'}</i><span>${t}</span><em>${o?'':e(v||'')}</em>`);b.type='button';b.dataset.fd=k;b.setAttribute('aria-expanded',String(o));
    const y=el('div','sk-bd');y.append(...nodes);s.append(b,y);b.onclick=()=>{const w=FO[k]===0;FO[k]=w?1:0;s.classList.toggle('shut',!w);b.setAttribute('aria-expanded',String(w));b.firstChild.textContent=w?'▾':'▸';b.lastChild.textContent=w?'':(v||'')};return s}
  function label(root,m){for(const l of root.querySelectorAll('label,h3,.lb,b')){const t=l.firstChild;if(t&&t.nodeType===3){const k=t.textContent.trim();if(m[k]!=null)t.textContent=t.textContent.replace(k,m[k])}}}
  const WORDS={'MOVE TO':'Move To','Heading tags':'Heading Tags','Area within the set (optional)':'Area','Background · count':'Background','Featured extras · roles':'Featured Extras','Script notes':'Script Notes','Schedule notes':'Schedule Notes','Role notes':'Role Notes','Scene pace':'Scene Pace','Crew pace · this scene':'Crew Pace','Rule of thumb':'Rule of Thumb','Special elements':'Special Elements','Lighting & setups':'Lighting & Setups','Special scenes':'Special Scenes','Crew call (start time)':'Crew Call','Crew pace (blank = production)':'Crew Pace','Safety officer':'Safety Officer','Cover set':'Cover Set','Length (h:mm)':'Length','Hold until':'Hold Until'};
  function phd(pp,big,line,sub,own){const h=pp.querySelector('.phd');if(!h)return null;const x=h.querySelector('.x');h.classList.add('sk-ph');h.classList.toggle('ic',/sk-gi/.test(big));const h2=h.querySelector('h2');h2.innerHTML=big;const mid=el('div','sk-tx',(line||'')+(sub?`<div>${sub}</div>`:''));
    const n=el('span','sk-nv');if(own!==0)n.innerHTML=nav.replace(/^<span[^>]*>|<\/span>$/g,'');n.append(x);for(const b of n.querySelectorAll('[data-st]'))b.onclick=()=>step(+b.dataset.st);x.setAttribute('aria-label','Close');h.replaceChildren(h2,mid,n);return h}
  // a move that is its own Undo step however soon after the last one: what came before is saved into its own step, and this is saved at once
  function own(fn){const h=GroveBoard.handle();try{if(h&&h.joinStep){h.joinStep(()=>saveNow());h.undoStep()}}catch(x){console.error(x)}fn();saveNow()}
  function scenePanel(pp){const sc=selSc,s=S[sc],old=pp.querySelector('.phd'),slug=old.querySelector('.slug').innerHTML,when=old.lastElementChild.textContent.replace(' – ',' to '),at=stripAt(sc),d=at&&at.d,pt=at&&at.r.pt;
    phd(pp,`<span class="sk-sr">Scene </span>${s.pt||pt?e(ptLab(sc,pt)):e(sc)}`,`<div class="slug">${slug}</div>`,e(when)+(c=>c?`<br>${chMk(sc)} ${e(chTx(c))}`:'')((()=>{try{return GroveSides.changed(sc)}catch(x){return null}})()));
    let mv=[...pp.children].find(x=>x.querySelector('#mtD'));if(mv&&!can()){mv.remove();mv=null}/* view only: nothing to move with */if(mv){mv.className='sk-mv';mv.removeAttribute('style');const D=mv.querySelector('#mtD'),un=[...mv.querySelectorAll('.btn')].find(b=>/Unschedule/.test(b.textContent));if(!d)D.insertAdjacentHTML('afterbegin','<option value="" selected>Choose</option>');
      D.setAttribute('aria-label','Move to day');for(const o of D.options)if(DAYS[o.value]&&DAYS[o.value].iso)o.textContent=`Day ${o.value} · ${fmtShort(DAYS[o.value].iso)}`;D.onchange=()=>{if(D.value)own(()=>moveTo(sc,+D.value,'last'))};const sw=el('span','gz-sw');for(const [t,p] of [['Start','first'],['End','last']]){const b=el('button','',t);b.type='button';b.dataset.me=p;b.onclick=()=>{if(D.value)own(()=>moveTo(sc,+D.value,p))};sw.append(b)}const ud=el('span','gz-sw');for(const [t,n] of [['Move Up',-1],['Move Down',1]]){const b=el('button','',t);b.type='button';b.dataset.ms=n;b.disabled=!stepTo(sc,n);b.onclick=()=>own(()=>moveStep(sc,n));ud.append(b)}if(un){un.removeAttribute('onclick');un.onclick=()=>own(()=>moveToBone(sc))}mv.replaceChildren(el('b','','Move To'),D,...(un?[un]:[]),sw,...(d?[ud]:[]))}
    const tabs=pp.querySelector('.shtabs'),body=pp.querySelector('.pbody'),F=pp.querySelector('.g3'),fs=F&&F.closest('.sec'),hs=pp.querySelector('.hdsec'),sf=$('sfSec');if(!tabs||!body||!fs)return;
    const cut=pp.querySelector('.cutsec');(mv||old).after(tabs);if(cut)tabs.after(cut);tabs.classList.add('sk-tabs');{const b=[...tabs.children].find(x=>x.textContent==='Elements');if(b)b.textContent='Breakdown'}
    {const n=(window._E&&_E.res||[]).filter(r=>r.st==='FAIL'&&(r.rule?ruleOnScene(r.rule,sc):r.sc==sc)).length,b=[...tabs.children].find(x=>x.textContent==='Rules');if(n&&b)b.insertAdjacentHTML('beforeend',` <span class="gz-bdg">${n}</span>`)}
    const wait=(()=>{try{return GroveSeqSync.waits()[sc]}catch(x){return null}})();if(wait)tabs.before(el('div','sk-wtp',`<b>Waiting on the Sequencer</b>Day ${e(wait.f)} everywhere else until it is accepted`));
    const sps=board()&&window.GroveFix?GroveFix.panel(sc):null;if(sps)(pp.querySelector(".sk-mv")||old).after(sps);
    const tab=curTab(sc);if(tab==='Rules'&&board()&&GroveSched.light&&(window._E.res||[]).some(r=>r.st==='FAIL'&&(r.k==='light'||r.rule&&r.rule.type==='Scene between')&&r.sc==sc)){const b=el('button','btn','Open in Light');b.type='button';b.style.marginTop='12px';b.onclick=()=>GroveSched.light.open(sc);body.append(b)}if(tab!=='Breakdown'){fs.hidden=true;if(sf)sf.hidden=true;return}
    const B=[...body.children].filter(x=>x.classList.contains('shsec')),has=t=>B.find(x=>x.querySelector('h3')&&x.querySelector('h3').textContent.trim().toLowerCase().startsWith(t)),set=has('set and'),cast=has('cast'),dep=has('departments'),nyu=B.find(x=>[...x.querySelectorAll(':scope>.f>label')].some(l=>l.textContent.trim()==='Setting')),more=B.find(x=>x.classList.contains('hz-sp'));
    const qs=more&&[...more.children].find(x=>x.matches('details')&&/^Questions/.test(x.querySelector('summary').textContent.trim()));for(const x of [set,cast,dep])if(x&&x.querySelector('h3'))x.querySelector('h3').remove();
    const ti=nyu?[...nyu.querySelectorAll('textarea')].filter(t=>t.value.trim()).length:0,sp=sf?sf.querySelectorAll('.ssp-r,.ssp-i,[data-ssp]').length:0,sfT=sf&&sf.querySelector('h3');if(sfT)sfT.remove();if(sf){sf.classList.remove('sec')}
    if(hs){const l=hs.querySelector('label');if(l)l.remove();hs.style.marginTop=''}
    const known=new Set([set,cast,dep,nyu,more]),rest=B.filter(x=>!known.has(x));
    const n=Object.values(s.d||{}).filter(Boolean).length,L=[sec('Scene','Scene','',F,set),sec('Setting','Setting and Key Requirements',ti?ti+(ti===1?' Note':' Notes'):'None',nyu),sec('Cast','Cast',s.cast.map(k=>CAST[k]&&castName(CAST[k].ch)).filter(Boolean).join(', ')+(s.bg?' · BG '+s.bg:''),cast),sec('Elements','Elements',n?String(n):'None',dep,more&&more.children.length?more:null,...rest),sec('Special','Special Scenes',sf&&/\bL[23]\b|Level/.test(sf.textContent)?'Set':'None',sf),qs?sec('Questions','Questions','',qs):null,sec('Heading','Heading Tags',(s.mods||[]).map(low).join(', ')||'None',hs)];
    if(qs){qs.open=true;const m=qs.querySelector('summary');if(m)m.hidden=true}
    body.replaceChildren(...L.filter(Boolean));fs.remove()}
  function dayPan(pp){const d=selDay,l=window._E.L[d],D=DAYS[d],R=l.rows.filter(r=>r.t==='STRIP'),n=nSc(R);phd(pp,`Day ${d}`,`<b>${e(D.date||'')}</b>`,`${n} scene${n===1?'':'s'} · ${pgs(R.reduce((a,r)=>a+pgE8(r),0))}`);
    const S_=[...pp.children].filter(x=>x.classList.contains('sec')),by=t=>S_.find(x=>x.querySelector('h3')&&x.querySelector('h3').textContent.trim().toLowerCase()===t);const a=by('day'),b=by('this day'),c=by('issues on this day'),ld=$('sfDay'),cv=$('cvSec'),del=S_.find(x=>/Delete this day|Confirm: delete/.test(x.textContent)&&x.querySelector('.danger'));
    if(a)a.querySelector('h3').remove();if(b){b.querySelector('h3').remove();b.classList.add('sk-fig');for(const x of b.querySelectorAll('.g2>div')){const t=x.firstChild;if(t&&t.nodeType===3)t.textContent=tc(t.textContent.trim())}const y=[...b.querySelectorAll('.g2>div')].find(x=>/^Day Length/i.test(x.textContent));if(y)y.querySelector('b').textContent=dura(l.wrap-l.call);const p=[...b.querySelectorAll('.g2>div')].find(x=>/^Pages/.test(x.textContent));if(p)p.remove()}
    if(c)c.querySelector('h3').textContent='Issues';const cp=a&&[...a.querySelectorAll('input')].find(x=>/\.crew=/.test(x.getAttribute('onchange')||''));if(cp){cp.classList.toggle('wko',D.crew==null);cp.placeholder=P.crew+'×'+(P.crewName?' · '+P.crewName:'')}
    if(del){const w=del.querySelector('.why');if(w)w.remove()}
    const lo=ld&&window.GroveSafety&&GroveSafety.load?GroveSafety.load(window._E,d):null,lr=ld&&[...ld.querySelectorAll('.sf-ln')].find(x=>/^Load/.test(x.textContent));if(lo&&lr){const mx=Math.max(lo.mine,lo.avg,600);lr.className='sk-load';lr.innerHTML=`<div><h3>Load</h3><span class="gz-tag ${lo.lab==='Heavy'?'a':'ok'}">${lo.lab==='Light'?'Short':lo.lab}</span><span class="z">${dura(lo.mine)} shooting</span></div><div class="lm"><i style="width:${lo.mine/mx*100}%"></i><b style="left:${lo.avg/mx*100}%"></b></div><strong>Average Day ${dura(lo.avg)}</strong>`}
    if(cv){const lb=cv.querySelector('.lb');if(lb){lb.outerHTML='<h3>Cover Set</h3>'}for(const b of cv.querySelectorAll('.cv-a')){b.textContent=tc(b.textContent);b.classList.add('btn')}for(const b of cv.querySelectorAll('.btn.or'))b.textContent=tc(b.textContent)}if(del)for(const b of del.querySelectorAll('.btn'))b.textContent=b.textContent==='Delete this day'?'Delete This Day':b.textContent
    for(const x of [a,b,ld,cv,c,del])if(x)pp.append(x)}
  function banPan(pp){const b=BOARD[selB.d][selB.i],r=window._E.L[selB.d].rows[selB.i];phd(pp,`${ico(b.t,30)}<span>${low(b.t)}<span class="sk-sr"> banner</span></span>`,'',`Day ${selB.d} · ${clock(r.start)} to ${clock(r.end)}`);{const h=pp.querySelector('.phd');h.dataset.own='';h.style.background='var(--b-'+b.t+',#e4e0d7)';h.style.color='var(--f-'+b.t+',#111)'}
    for(const o of pp.querySelectorAll('select option'))if(/^[A-Z]+$/.test(o.textContent)){o.value=o.textContent;o.textContent=low(o.textContent)}
    const h=pp.querySelector('.sec h3');if(h&&h.textContent==='Banner')h.remove();for(const b of pp.querySelectorAll('.btn'))if(b.textContent==='Delete banner')b.textContent='Delete Banner';const i=[...pp.querySelectorAll('input')].find(x=>/setBanner/.test(x.getAttribute('onchange')||''));if(i)i.value=dura(r.dur);const y=[...pp.querySelectorAll('.why')].find(x=>/^Default for/.test(x.textContent.trim()));if(y)y.firstChild.textContent=`Usually ${dura(P.rows[b.t]||0)}. `}
  {const _rp=renderPanel;renderPanel=function(E){_rp(E);if(!on())return;const pp=$('pp');if(!pp||!pp.firstChild)return;try{panels(pp)}catch(x){console.error('schedule panel',x)}}}
  function panels(pp){pp.classList.add('sk-pp');label(pp,WORDS);for(const h of pp.querySelectorAll('.sec h3,.sugbx>b,label')){if(h.querySelector('input,select,textarea')||h.closest('.cv-pk,.castsel,.sk-lfu')||h.textContent.length>48)continue;for(const n of h.childNodes)if(n.nodeType===3&&n.textContent.trim())n.textContent=n.textContent.replace(/\S.*\S|\S/s,tc)}if(page==='Schedule'){if(selB)banPan(pp);else if(selDay)dayPan(pp);else if(selSc!=null&&S[selSc])scenePanel(pp);else if(castKeyOpen)castPan(pp)}}
  // the cast at a glance: who works which day, by kind of role, one row per person
  function castPan(pp){const L=window._E.L,ct=castTimes(L),K=days(),h=pp.querySelector('.phd');h.removeAttribute('style');phd(pp,'Cast','','',0);const G={};for(const k of castKs()){const c=CAST[k];let g='';try{g=GrovePeople.kindOf?GrovePeople.kindOf(k):''}catch(x){}g=g||c.grp||c.kind||'';(G[g]=G[g]||[]).push(k)}
    const row=k=>`<button type="button" class="sk-ck" data-ck="${k}"><b class="n">${castNo(k)}</b><span class="w"><b>${e(CAST[k].ch)}</b>${e(actorOf(k))}</span><span class="d">${K.map(d=>`<i class="${ct[d]&&ct[d][k]?'y':''}" title="Day ${d}">${d}</i>`).join('')}</span></button>`;
    const box=el('div','sk-cast',Object.keys(G).map(g=>(g?`<h3>${e(tc(g))}</h3>`:'')+G[g].map(row).join('')).join(''));for(const x of [...pp.children].slice(1))x.remove();pp.append(box);for(const b of box.querySelectorAll('.sk-ck'))b.onclick=()=>{castKeyOpen=false;page='Elements';elTab='Cast';castSel=b.dataset.ck;render()}}

  // ---- each draw
  const PAGES_={};
  {const _r=render;render=function(){if(on()&&typeof BOARD!=='undefined'&&BOARD)try{reveal()}catch(x){}_r.apply(this,arguments);after()}}
  function after(){const y=on();document.body.classList.toggle('skd',y);if(!y||typeof PROD==='undefined'||!PROD)return;const m=$('main');if(!m)return;m.dataset.sk=page==='Schedule'?schTab:page;
    const run=f=>{try{f()}catch(x){console.error('schedule look',x)}};run(title);run(lightBtn);if(board())run(dress);if(PAGES_[m.dataset.sk])run(()=>PAGES_[m.dataset.sk](m));run(views)}
  // an open panel is marked on the page, so the styles need not look for it
  const wp=()=>{const p=$('panel');if(!p)return;const f=()=>document.body.classList.toggle('skp',p.classList.contains('open'));new MutationObserver(f).observe(p,{attributes:true,attributeFilter:['class']});f()};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wp);else wp();
  MQ.addEventListener('change',()=>{if(on())render()});
  window.GroveSched={own,chMk,shut,fold,foldAll,open:d=>{if(shut(d))setF({[d]:0})},page:(k,f)=>{PAGES_[k]=f},see:seeRow,ico,el,e,tc,low,dura,phone,can,days,step,sec,pgs,SUN};
})();
