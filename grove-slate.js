/* The Grove · Production Slate (account level, private; agreed with Arsh Dec 11). Every production she plans, stacked.
   Tabs: Lanes (each production: prep, shoot, post, delivery) · Check (only days with a problem clash / check / minor, who's
   involved, a suggested fix to apply with a tap, or ignore) · Availability (weekly Free / Partial / Class, breaks,
   one-off days) · Cadences (saved templates, counted from the first shoot day T) · Program calendar (the school calendar,
   entered once; every production marked as that school's reads it through its Production Timeline).
   A planned production = title + first shoot day + shoot days + cadence → every date pencilled. Linked to a production
   in The Grove, the pencilled dates wait in its Production Timeline to be accepted one by one.
   Other Projects (e.g. her festival of plays) count in the checks, never become or feed a production.
   What-ifs: drag a shoot, or swap two; the checks update live; Keep or Put back.
   Clash rules from importance: Shoot / Full day clash with class and with other shoots; Meeting only matters on a shoot
   or full day elsewhere; Nice is a note; Desk never.
   Storage (her own account, users/uid/grove): slate {kind:'slate', j: JSON}, and tls_<pid> (each production's dates,
   written by its Production Timeline for its owners). Structure from her Spring Narrative Tracker. */
(function(){
  'use strict';
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const p2=n=>String(n).padStart(2,'0');
  const D0=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const I=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
  const add=(s,n)=>{const d=D0(s);if(!d)return null;d.setDate(d.getDate()+n);return I(d)};
  const diff=(x,y)=>Math.round((D0(y)-D0(x))/864e5);
  const today=()=>I(new Date());
  const fmt=(s,o)=>{const d=D0(s);return d?d.toLocaleDateString('en-US',o||{weekday:'short',month:'short',day:'numeric'}):''};
  const sh=s=>fmt(s,{month:'short',day:'numeric'});
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const $=id=>document.getElementById(id);
  const IMP=[['shoot','Shoot','#bd5103'],['full','Full day','#111111'],['meet','Meeting','#1f3863'],['nice','Nice','#2e5d39'],['desk','Desk','#5b2a4f']];
  const impC=k=>(IMP.find(x=>x[0]===k)||IMP[4])[2];
  const ST=[['free','Free'],['partial','Partial'],['class','Class']];
  const COLS=['#1f3863','#5b2a4f','#2e5d39','#7a1f2b','#1f5f66','#bd5103','#3a3a3a'];
  const TYPES=['Short','Grad film short','Feature','Custom'];
  const WK=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const tOff=n=>n===0?'T':n<0?`T–${-n}`:`T+${n}`;
  const col=()=>window.CFAccount&&CFAccount.collection('grove');
  const roles=()=>(window.GroveData&&GroveData.ROLES||[]).filter(r=>r!=='Other');

  // ---------- starting data: the structure of her Spring Narrative Tracker (Slot Planner event rules, Week-by-Week,
  // Setup's program dates). Director slots in that sheet are guesses, so no planned productions are made from it.
  function seed(){const ev=(name,s,e2,imp,own,o)=>Object.assign({id:nid(),name,s,e:e2,imp,own},o||{});
    return {plans:[],other:[],ign:{},
      avail:{wk:['free','partial','partial','partial','partial','free','free'],br:[],ov:[]},
      cad:[{id:'cad'+nid(),name:'Spring Narrative',type:'Short',ev:[
        ev('Shoot',0,2,'shoot',[],{stage:'phys'}),ev('Casting sessions',-28,-26,'meet',['Director','Producer']),ev('Cast offers out',-21,-21,'desk',['Director']),
        ev('Park check',-21,-21,'desk',['Producer'],{biz:true}),ev('RM paperwork (if Level 3)',-21,-21,'desk',['Producer']),ev('Table read',-14,-14,'nice',['Director']),
        ev('Park app + MOME filed',-14,-14,'desk',['Producer'],{biz:true,firm:true}),ev('Production Review package',-14,-14,'desk',['Producer'],{firm:true}),
        ev('Shot list + lighting review',-11,-10,'meet',['Director','Producer']),ev('Shot list done',-10,-10,'desk',['Director'],{firm:true}),
        ev('Tech scout',-10,-8,'full',['Director','Producer'],{firm:true}),ev('Rehearsal',-7,-5,'nice',['Director']),ev('Rentals ordered + COIs',-7,-7,'desk',['Producer']),
        ev('Permits + COIs in hand',-7,-7,'desk',['Producer'],{firm:true}),ev('Key unit meeting',-4,-4,'meet',['Director','Producer'],{firm:true}),
        ev('Schedule lock',-2,-2,'desk',['1st AD','Producer'],{firm:true}),ev('Call sheet out',-2,-2,'desk',['Producer'],{firm:true})]}],
      prog:{school:'NYU',name:'Spring Narrative 2027',win:[{id:nid(),name:'Production window',from:'2027-03-12',to:'2027-04-11'}],
        hol:[{id:nid(),iso:'2027-01-18',name:'MLK Day'},{id:nid(),iso:'2027-02-15',name:'Presidents’ Day'}],
        fixed:[{id:nid(),name:'Pre-winter-break partnership meeting',d:'2026-12-11',imp:'meet'},{id:nid(),name:'Final crew asks sent',d:'2027-01-08',imp:'desk',firm:true},
          {id:nid(),name:'Script due',d:'2027-02-10',imp:'desk',firm:true},{id:nid(),name:'Structural script lock',d:'2027-02-17',imp:'desk',firm:true},
          {id:nid(),name:'NYU equipment checkout',d:'2027-03-10',d2:'2027-03-11',imp:'desk'}]}}}

  // ---------- storage
  let S=null,loading=null,snaps={},prods=[],saveT=null;
  async function load(force){if(S&&!force)return S;if(loading)return loading;loading=(async()=>{const c=col();if(!c){S=seed();return S}
      try{const d=await c.doc('slate').get();if(d.exists&&d.data().j){S=Object.assign(seed(),JSON.parse(d.data().j))}else{S=seed();await c.doc('slate').set({kind:'slate',j:JSON.stringify(S),at:Date.now()})}}catch(x){S=S||seed()}
      return S})();try{return await loading}finally{loading=null}}
  let VER=1;
  function save(){VER++;clearTimeout(saveT);saveT=setTimeout(()=>{const c=col();if(!c||!S)return;c.doc('slate').set({kind:'slate',j:JSON.stringify(S),at:Date.now()}).catch(()=>{if(typeof toast==='function')toast('Couldn’t save to your account. Check your connection.')})},350)}
  async function loadAll(){await load();const c=col();snaps={};
    try{if(c){const q=await c.where('kind','==','tls').get();q.docs.forEach(d=>{const o=d.data();if(o.pid)snaps[o.pid]=o})}}catch(x){}
    try{prods=(await GroveData.list()).filter(r=>!r.arch)}catch(x){prods=[]}}

  // ---------- lanes: every production she's on, each planned one, each other project
  const cadOf=id=>(S.cad||[]).find(c=>c.id===id)||null;
  const shootLen=c=>{const v=c&&(c.ev||[]).find(x=>x.imp==='shoot');return v?Math.max(1,(+v.e||0)-(+v.s||0)+1):3};
  const holSet=()=>new Set(((S.prog&&S.prog.hol)||[]).map(h=>h.iso));
  function penItems(cad,T,acc,have){if(!cad||!T)return [];const hol=holSet();
    return (cad.ev||[]).filter(v=>v.imp!=='shoot'&&!(acc||{})[v.id]&&!(have||new Set()).has(v.name)).map(v=>{let d=add(T,+v.s||0),d2=v.e!=null&&+v.e!==+v.s?add(T,+v.e):null;
      if(v.biz){const bad=s=>{const w=D0(s).getDay();return w===0||w===6||hol.has(s)};let g=0;while(bad(d)&&g++<14)d=add(d,(+v.s||0)<0?-1:1)}
      return {n:v.name,d,d2,imp:v.imp||'desk',firm:!!v.firm,own:v.own||[],pen:true}})}
  let wi={};
  function lanes(){const out=[];let ci=0;const pick=c=>c||COLS[ci++%COLS.length];
    for(const r of prods){const sn=snaps[r.id];const st=r.settings||{};const p=(S.plans||[]).find(x=>x.pid===r.id);const T0=(sn&&sn.T)||st.first||(p&&p.first)||'';
      const nd=(sn&&sn.days)||+st.days||(p&&p.days)||0;const last0=(sn&&sn.last)||(T0&&nd?add(T0,nd-1):T0);const items=((sn&&sn.items)||[]).map(x=>Object.assign({},x));
      const have=new Set(items.map(x=>x.n));const pen=p?penItems(cadOf(p.cad),T0,p.acc,have):[];
      out.push({id:'p:'+r.id,kind:'prod',title:r.title||'Untitled production',color:pick(p&&p.color),T:T0,last:last0,items:items.concat(pen),plan:p||null,pid:r.id,on:!p||p.on!==false})}
    for(const p of S.plans||[]){if(p.pid&&prods.some(r=>r.id===p.pid))continue;const c=cadOf(p.cad);const T0=p.first||'';const n=+p.days||shootLen(c);
      out.push({id:'n:'+p.id,kind:'plan',title:p.title||'Untitled',color:pick(p.color),T:T0,last:T0?add(T0,n-1):'',items:penItems(c,T0,p.acc),plan:p,on:p.on!==false})}
    for(const o of S.other||[]){const c=cadOf(o.cad);const its=(o.items||[]).filter(x=>x.d).map(x=>({n:x.n,d:x.d,d2:x.d2||null,imp:x.imp||'meet'})).concat(o.cad&&o.first?penItems(c,o.first,{}):[]);
      out.push({id:'o:'+o.id,kind:'other',title:o.title||'Untitled project',color:pick(o.color),T:'',last:'',items:its,other:o,on:o.on!==false})}
    // what-ifs: the shoot and everything counted with it shift together
    for(const L of out){const n=wi[L.id];if(!n)continue;if(L.T){L.T=add(L.T,n);L.last=add(L.last||L.T,n)}L.items=L.items.map(x=>Object.assign({},x,{d:add(x.d,n),d2:x.d2?add(x.d2,n):null}));L.wi=n}
    return out}

  // ---------- checks
  function status(s){const A=S.avail||{};const o=(A.ov||[]).find(x=>x.d===s);if(o)return o.st;const b=(A.br||[]).find(x=>x.from&&x.to&&x.from<=s&&x.to>=s);if(b)return b.st||'free';return (A.wk||[])[D0(s).getDay()]||'free'}
  function events(L){const by={};const put=(s,o)=>{(by[s]=by[s]||[]).push(o)};
    for(const l of L){if(!l.on)continue;if(l.T){for(let s=l.T,g=0;s<=(l.last||l.T)&&g<60;s=add(s,1),g++)put(s,{l,n:'Shoot',imp:'shoot',own:[]})}
      for(const x of l.items){if(!x.d||x.imp==='desk')continue;const end=x.d2||x.d;for(let s=x.d,g=0;s<=end&&g<60;s=add(s,1),g++)put(s,{l,n:x.n,imp:x.imp,own:x.own||[]})}}
    return by}
  function checks(L){L=L||lanes();const by=events(L);const out=[];const big=i=>i==='shoot'||i==='full';
    for(const s of Object.keys(by).sort()){const E=by[s];const st=status(s);const bigs=E.filter(x=>big(x.imp));const ls=[...new Set(bigs.map(x=>x.l))];
      const lbl=x=>`${x.l.title} · ${x.n.toLowerCase()==='shoot'?'shoot':x.n}`;
      if(ls.length>1)out.push({d:s,lv:'x',t:`Clash: ${bigs.map(lbl).join(' and ')}`,ls});
      else if(bigs.length&&st==='class')out.push({d:s,lv:'x',t:`Class day: ${bigs.map(lbl).join(', ')}`,ls});
      else if(bigs.length&&st==='partial')out.push({d:s,lv:'w',t:`Partial day: ${bigs.map(lbl).join(', ')}`,ls});
      for(const m of E.filter(x=>x.imp==='meet')){const o=bigs.filter(x=>x.l!==m.l);if(o.length)out.push({d:s,lv:'w',t:`You’d miss ${m.l.title} · ${m.n} (${o.map(lbl).join(', ')})`,ls:[m.l,...new Set(o.map(x=>x.l))],own:m.own})}
      for(const m of E.filter(x=>x.imp==='nice')){const o=bigs.filter(x=>x.l!==m.l);if(o.length||st==='class')out.push({d:s,lv:'i',t:`${m.l.title} · ${m.n}: ${o.length?o.map(lbl).join(', '):'class day'}`,ls:[m.l,...new Set(o.map(x=>x.l))],own:m.own})}}
    const W=(S.prog&&S.prog.win)||[];if(W.length)for(const l of L){if(!l.on||!l.T||l.kind==='other')continue;const w=W.find(x=>x.from&&x.to&&x.from<=l.T&&x.to>=l.T);
      if(!w)out.push({d:l.T,lv:'w',t:`${l.title} shoots outside the production window`,ls:[l],nd:1});else if((l.last||l.T)>=w.to)out.push({d:l.last||l.T,lv:'w',t:`${l.title}: no backup day · ${w.name||'the window'} closes ${sh(w.to)}`,ls:[l],nd:1})}
    out.forEach(c=>{c.key=c.d+'|'+c.t.replace(/\s+/g,' ')});return out.sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:'xwi'.indexOf(x.lv)-'xwi'.indexOf(y.lv))}
  // the three marks, drawn in the site's own style (flat squares, Lato), never emoji, so they match on every device
  const mk=lv=>`<i class="ps-mk2 ps-m${lv}" aria-label="${lv==='x'?'Clash':lv==='w'?'Check':'Minor'}">${lv==='x'?'×':lv==='w'?'!':'i'}</i>`;
  const movable=l=>l.kind!=='other'&&!!l.T;
  // a suggested fix: the smallest move of one of the productions involved that clears its ⛔ (and adds none)
  function fixFor(c,base){const ord=c.ls.slice().sort((p,q)=>(p.kind==='plan'?0:1)-(q.kind==='plan'?0:1));const n0=base.filter(x=>x.lv==='x').length;const cnt=(lid)=>base.filter(x=>x.lv!=='i'&&x.ls.some(l=>l.id===lid)).length;
    for(const l of ord){if(!movable(l))continue;const mine=cnt(l.id);
      for(const k of [7,-7,1,-1,2,-2,3,-3,14,-14,4,-4,5,-5,6,-6,21,-21]){const keep=wi[l.id]||0;wi[l.id]=keep+k;const C=checks();wi[l.id]=keep;if(!wi[l.id])delete wi[l.id];
        const n1=C.filter(x=>x.lv==='x').length;const m1=C.filter(x=>x.lv!=='i'&&x.ls.some(y=>y.id===l.id)).length;const still=c.nd?C.some(x=>x.t===c.t):C.some(x=>x.key===c.key);
        if(!still&&n1<=n0&&m1<mine)return {l,k,to:add(l.T,k)}}}return null}

  // ---------- page
  const ss=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(x){return null}};
  let tab=ss('g.slTab')||'lanes',zoom=ss('g.slZoom')==='w'?'w':'m',selCad=null,showIgn=false,swap=null,el=null,ready=false;
  const PX=()=>zoom==='w'?20:6;
  async function render(target){el=target||el;if(!el)return;addCss();if(!ready){el.innerHTML='<main>Loading…</main>';await loadAll();ready=true;if(!el.isConnected)return;draw();return}draw();const t0=el;await loadAll();if(t0===el&&el.isConnected)draw()}
  function draw(){if(!el||!el.isConnected||!S)return;const sx=($('psSc')||{}).scrollLeft;const L=lanes();const C=checks(L);const vis=C.filter(c=>!S.ign[c.key]);const n={x:0,w:0,i:0};vis.forEach(c=>n[c.lv]++);
    const tabs=[['lanes','Lanes'],['check','Check'],['avail','Availability'],['cad','Cadences'],['prog','Program calendar']];
    el.innerHTML=`<div class="gh-conf"><b>PRIVATE</b>Only you can see your Production Slate.</div><main class="ps"><div class="ps-top"><h1>Production Slate</h1><nav class="ps-tabs">${tabs.map(([k,l])=>`<button class="${tab===k?'on':''}" onclick="GroveSlate.tab('${k}')">${l}${k==='check'&&(n.x+n.w)?`<i>${n.x+n.w}</i>`:''}</button>`).join('')}</nav></div>
      ${tab==='check'?checkHTML(L,C):tab==='avail'?availHTML():tab==='cad'?cadHTML():tab==='prog'?progHTML():lanesHTML(L,C,n)}</main>`;
    const sc=$('psSc');if(sc){if(sx!=null)sc.scrollLeft=sx;else{const cv=sc.querySelector('.ps-cv');if(cv)sc.scrollLeft=Math.max(0,diff(cv.dataset.s,today())*+cv.dataset.px-160)}}}
  function wiBar(L,C){const ks=Object.keys(wi).filter(k=>wi[k]);if(!ks.length&&!swap)return '';if(swap)return `<div class="ps-wi"><b>Swap two shoots</b><span>${swap.a?`${e((L.find(l=>l.id===swap.a)||{}).title||'')} · now pick the other`:'Pick the first production'}</span><button class="gh-btn" onclick="GroveSlate.swapOff()">Cancel</button></div>`;
    const real=ks.some(k=>!k.startsWith('n:'));return `<div class="ps-wi"><b>What-if</b><span>${ks.map(k=>{const l=L.find(x=>x.id===k);return l?`${e(l.title)} ${wi[k]>0?'+':'−'}${Math.abs(wi[k])} day${Math.abs(wi[k])===1?'':'s'} (shoots ${e(sh(l.T))})`:''}).join(' · ')}</span>
      ${ks.some(k=>k.startsWith('n:'))?`<button class="gh-btn or" onclick="GroveSlate.keep()">Keep${real?' planned dates':''}</button>`:''}<button class="gh-btn" onclick="GroveSlate.putBack()">Put back</button></div>`}
  function lanesHTML(L,C,n){const on=L.filter(l=>l.on);const ds=on.flatMap(l=>[l.T,l.last,...l.items.flatMap(x=>[x.d,x.d2])]).filter(Boolean).concat(((S.prog&&S.prog.win)||[]).flatMap(w=>[w.from,w.to]).filter(Boolean),today()).sort();
    let chart='';if(on.length){let s=add(ds[0],-7);const d0=D0(s);d0.setDate(1);s=I(d0);const t=add(ds[ds.length-1],21);const N=diff(s,t)+1;const px=PX();const W=N*px;
      let ax='';const d=D0(s);while(I(d)<=t){const x=diff(s,I(d))*px;const nn=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();ax+=`<div class="ps-mo" style="left:${x}px;width:${nn*px}px">${e(d.toLocaleDateString('en-US',{month:zoom==='w'?'long':'short',year:'numeric'}))}</div>`;d.setMonth(d.getMonth()+1);d.setDate(1)}
      if(px>=14){const w=D0(s);while(w.getDay()!==1)w.setDate(w.getDate()+1);while(I(w)<=t){ax+=`<div class="ps-wk" style="left:${diff(s,I(w))*px}px">${w.getDate()}</div>`;w.setDate(w.getDate()+7)}}
      const top=46;let y=top+22;let rows='',names='';
      for(const l of on){const its=l.items.filter(x=>x.d).sort((p,q)=>p.d<q.d?-1:1);const lab=its.filter(x=>x.imp==='full'||x.imp==='meet');const R=[];
        // every date is a marker on one row; only Full days and Meetings carry a label (the lane stays a lane)
        lab.forEach(x=>{const x0=diff(s,x.d)*px;const w2=(x.d2?diff(x.d,x.d2)+1:1)*px;const lw=w2+String(x.n).length*6.6+56;let r=R.findIndex(v=>v<x0-8);if(r<0){R.push(0);r=R.length-1}R[r]=x0+lw;x._x=x0;x._w=w2;x._r=r});
        const hh=R.length*21+56;const first=its.length?its[0].d:l.T;const lastI=its.length?its.map(x=>x.d2||x.d).sort().pop():l.last;
        let b='';if(l.T){if(first&&first<l.T)b+=`<div class="ps-prep" style="left:${diff(s,first)*px}px;width:${diff(first,l.T)*px}px;background:${l.color}"></div>`;
          if(lastI&&lastI>(l.last||l.T))b+=`<div class="ps-post" style="left:${diff(s,add(l.last||l.T,1))*px}px;width:${(diff(l.last||l.T,lastI))*px}px;border-color:${l.color}"></div>`;
          b+=`<div class="ps-shoot ${swap?'pick':''} ${swap&&swap.a===l.id?'on':''}" data-lane="${e(l.id)}" style="left:${diff(s,l.T)*px}px;width:${(diff(l.T,l.last||l.T)+1)*px}px;background:${l.color}" title="Shoot ${e(sh(l.T))}${l.last&&l.last!==l.T?' – '+e(sh(l.last)):''}"><span>SHOOT ${e(sh(l.T))}${l.last&&l.last!==l.T?' – '+e(sh(l.last)):''}</span></div>`}
        b+=its.map(x=>`<i class="ps-mk ${x.pen?'pen':''}" style="left:${diff(s,x.d)*px+px/2-4}px;border-color:${impC(x.imp)};${x.pen?'':`background:${impC(x.imp)}`}" title="${e(x.n)} · ${e(fmt(x.d))}${x.d2?' – '+e(fmt(x.d2)):''}${x.pen?' · pencilled':''}"></i>`).join('');
        b+=lab.map(x=>`<div class="ps-it ${x.pen?'pen':''}" style="left:${x._x}px;top:${44+x._r*21}px">${x.d2?`<span class="bar" style="width:${x._w}px;border-color:${impC(x.imp)};${x.pen?'':`background:${impC(x.imp)}`}"></span>`:`<i style="border-color:${impC(x.imp)};${x.pen?'':`background:${impC(x.imp)}`}"></i>`}<span class="lb">${x.firm?'⚑ ':''}${e(x.n)} <small>${e(sh(x.d))}</small></span></div>`).join('');
        rows+=`<div class="ps-lane" style="top:${y}px;height:${hh}px">${b}</div>`;names+=`<div class="ps-ln" style="top:${y}px;height:${hh}px;border-left-color:${l.color}" ${swap?`onclick="GroveSlate.pick(${a(l.id)})"`:''}><b>${e(l.title)}</b><span>${l.kind==='prod'?'In The Grove':l.kind==='plan'?'Planned':'Other project'}${l.wi?' · what-if':''}</span></div>`;y+=hh}
      let bg='';for(const w of (S.prog&&S.prog.win)||[])if(w.from&&w.to)bg+=`<div class="ps-win" style="left:${diff(s,w.from)*px}px;width:${(diff(w.from,w.to)+1)*px}px;top:${top}px;height:${y-top}px"><b>${e(w.name||'Window')}</b></div>`;
      for(const h of (S.prog&&S.prog.hol)||[])if(h.iso)bg+=`<div class="ps-hol" style="left:${diff(s,h.iso)*px}px;top:${top}px;height:${y-top}px" title="${e(h.name||'Holiday')}"></div>`;
      for(const b of (S.avail&&S.avail.br)||[])if(b.from&&b.to)bg+=`<div class="ps-br" style="left:${diff(s,b.from)*px}px;width:${(diff(b.from,b.to)+1)*px}px;top:${top}px;height:${y-top}px" title="${e(b.name||'Break')}"></div>`;
      const td=today();if(td>=s&&td<=t)bg+=`<div class="ps-td" style="left:${diff(s,td)*px}px;top:${top-4}px;height:${y-top+4}px"></div>`;
      const byD={};C.filter(c=>!S.ign[c.key]).forEach(c=>{const z=byD[c.d]=byD[c.d]||{x:0,w:0,i:0};z[c.lv]++});
      const ck=Object.entries(byD).filter(([,z])=>z.x||z.w).map(([dd,z])=>`<button class="ps-ck ${z.x?'x':'w'}" style="left:${diff(s,dd)*px-6}px;top:${top+2}px" onclick="GroveSlate.tab('check')" title="${e(fmt(dd))}">${mk(z.x?'x':'w')}</button>`).join('');
      chart=`<div class="ps-ch"><div class="ps-names" style="height:${y}px">${names}</div><div class="ps-sc" id="psSc"><div class="ps-cv" data-s="${s}" data-px="${px}" style="width:${W}px;height:${y}px">${ax}${bg}${ck}${rows}</div></div></div>`}
    else chart=`<div class="gh-empty">Add a planned production, or open a production’s Production Timeline.</div>`;
    return `<div class="ps-bar"><div class="gh-seg"><button class="gh-btn ${zoom==='m'?'on':''}" onclick="GroveSlate.zoom('m')">Months</button><button class="gh-btn ${zoom==='w'?'on':''}" onclick="GroveSlate.zoom('w')">Weeks</button></div>
      <span class="ps-cnt">${n.x?`<b>${mk('x')}${n.x} clash${n.x===1?'':'es'}</b>`:''}${n.w?`<b>${mk('w')}${n.w} to check</b>`:''}${n.i?`<b>${mk('i')}${n.i} minor</b>`:''}${!n.x&&!n.w&&!n.i?'<b class="ok">No conflicts</b>':''}</span>
      <span class="ps-r"><button class="gh-btn" onclick="GroveSlate.swapOn()">Swap two shoots</button><button class="gh-btn" onclick="GroveSlate.addOther()">+ Other project</button><button class="gh-btn or" onclick="GroveSlate.addPlan()">+ Planned production</button></span></div>
      ${wiBar(L,C)}${chart}${listHTML(L)}`}
  function listHTML(L){const cads=S.cad||[];const cs=(v,f)=>`<select onchange="${f}"><option value="">No cadence</option>${cads.map(c=>`<option value="${e(c.id)}" ${v===c.id?'selected':''}>${e(c.name)}</option>`).join('')}</select>`;
    const linkable=p=>prods.filter(r=>!(S.plans||[]).some(x=>x.pid===r.id&&x!==p));
    const rowP=l=>{if(l.kind==='prod'){const p=l.plan;return `<tr><td><input type="checkbox" ${l.on?'checked':''} onchange="GroveSlate.prodOn(${a(l.pid)},this.checked)" aria-label="Include"></td><td><span class="sw" style="background:${l.color}"></span></td><td><b>${e(l.title)}</b> <a onclick="GroveSlate.openProd(${a(l.pid)})">Open</a></td><td>${l.T?e(fmt(l.T)):'<span>No first shoot day</span>'}</td><td>${l.T&&l.last?diff(l.T,l.last)+1:''}</td><td>${cs(p&&p.cad||'',`GroveSlate.prodCad(${e(JSON.stringify(l.pid))},this.value)`)}</td><td>In The Grove</td><td></td></tr>`}
      const p=l.plan,ID=a(p.id);return `<tr><td><input type="checkbox" ${l.on?'checked':''} onchange="GroveSlate.plan(${ID},'on',this.checked)" aria-label="Include"></td><td><button class="ps-swb" style="background:${l.color}" onclick="GroveSlate.plan(${ID},'color',GroveSlate.nextCol(${a(l.color)}))" aria-label="Change color"></button></td><td><input value="${e(p.title||'')}" onchange="GroveSlate.plan(${ID},'title',this.value)" aria-label="Title"></td><td><input type="date" value="${e(p.first||'')}" onchange="GroveSlate.plan(${ID},'first',this.value)" aria-label="First shoot day"></td><td><input type="number" min="1" value="${e(p.days||shootLen(cadOf(p.cad)))}" style="width:56px" onchange="GroveSlate.plan(${ID},'days',+this.value)" aria-label="Shoot days"></td><td>${cs(p.cad||'',`GroveSlate.plan(${e(JSON.stringify(p.id))},'cad',this.value)`)}</td>
        <td><select onchange="GroveSlate.plan(${ID},'pid',this.value)" aria-label="In The Grove"><option value="">Planned</option>${linkable(p).map(r=>`<option value="${e(r.id)}">${e(r.title||'Untitled')}</option>`).join('')}</select></td><td><button class="gh-btn" onclick="GroveSlate.delPlan(${ID})">Delete</button></td></tr>`};
    const rowO=l=>{const o=l.other,ID=a(o.id);return `<tr><td><input type="checkbox" ${l.on?'checked':''} onchange="GroveSlate.oth(${ID},'on',this.checked)" aria-label="Include"></td><td><button class="ps-swb" style="background:${l.color}" onclick="GroveSlate.oth(${ID},'color',GroveSlate.nextCol(${a(l.color)}))" aria-label="Change color"></button></td><td><input value="${e(o.title||'')}" onchange="GroveSlate.oth(${ID},'title',this.value)" aria-label="Title"></td><td>${(o.items||[]).length} date${(o.items||[]).length===1?'':'s'} <a onclick="GroveSlate.othDates(${ID})">Edit dates</a></td><td>${cs(o.cad||'',`GroveSlate.oth(${e(JSON.stringify(o.id))},'cad',this.value)`)}</td><td>${o.cad?`<input type="date" value="${e(o.first||'')}" onchange="GroveSlate.oth(${ID},'first',this.value)" aria-label="Counted from">`:''}</td><td><button class="gh-btn" onclick="GroveSlate.delOth(${ID})">Delete</button></td></tr>`};
    const P=L.filter(l=>l.kind!=='other'),O=L.filter(l=>l.kind==='other');
    return `<h2 class="ps-h2">Productions</h2><div class="ps-tw"><table class="ps-t"><thead><tr><th>On</th><th></th><th>Title</th><th>First shoot day</th><th>Days</th><th>Cadence</th><th>Status</th><th></th></tr></thead><tbody>${P.map(rowP).join('')||'<tr><td colspan="8">None yet.</td></tr>'}</tbody></table></div>
      ${O.length?`<h2 class="ps-h2">Other projects</h2><div class="ps-tw"><table class="ps-t"><thead><tr><th>On</th><th></th><th>Title</th><th>Dates</th><th>Cadence</th><th>Counted from</th><th></th></tr></thead><tbody>${O.map(rowO).join('')}</tbody></table></div>`:''}`}
  function checkHTML(L,C){const vis=C.filter(c=>showIgn||!S.ign[c.key]);const ig=C.filter(c=>S.ign[c.key]).length;const by={};vis.forEach(c=>(by[c.d]=by[c.d]||[]).push(c));
    const ic={x:mk('x'),w:mk('w'),i:mk('i')};const fixes={};const base=C.filter(c=>!S.ign[c.key]);
    const body=Object.keys(by).sort().map(dd=>`<div class="ps-day"><h3>${e(fmt(dd,{weekday:'long',month:'long',day:'numeric',year:'numeric'}))} <span>${e(WK[D0(dd).getDay()])} · ${e((ST.find(x=>x[0]===status(dd))||ST[0])[1])}</span></h3>${by[dd].map(c=>{let f=null;if(c.lv!=='i'&&!S.ign[c.key]){f=fixFor(c,base)}
      const who=[...new Set(c.ls.map(l=>l.title))].join(' · ')+(c.own&&c.own.length?' · '+c.own.join(', '):'');
      return `<div class="ps-c ps-l${c.lv}"><span class="ic">${ic[c.lv]}</span><div class="tx"><b>${e(c.t)}</b><small>${e(who)}</small></div><div class="fx">${f?`<button class="gh-btn or" onclick="GroveSlate.fix(${a(f.l.id)},${f.k})">Move ${e(f.l.title)} shoot to ${e(sh(f.to))}${f.l.kind==='prod'?' · what-if':''}</button>`:''}<button class="gh-btn" onclick="GroveSlate.ign(${a(c.key)})">${S.ign[c.key]?'Bring back':'Ignore'}</button></div></div>`}).join('')}</div>`).join('');
    return `${wiBar(L,C)}${body||'<div class="gh-empty">No days with a problem.</div>'}${ig?`<button class="gh-btn" style="margin-top:12px" onclick="GroveSlate.showIgn()">${showIgn?'Hide':'Show'} ${ig} ignored</button>`:''}`}
  function availHTML(){const A=S.avail;const seg=(v,f)=>`<div class="gh-seg">${ST.map(([k,l])=>`<button class="gh-btn ${v===k?'on':''}" onclick="${f.replace('$',k)}">${l}</button>`).join('')}</div>`;const sel=(v,f)=>`<select onchange="${f}">${ST.map(([k,l])=>`<option value="${k}" ${v===k?'selected':''}>${l}</option>`).join('')}</select>`;
    return `<div class="ps-card"><h2>Every week</h2><div class="ps-wkg">${WK.map((w,i)=>`<div><b>${w}</b>${seg(A.wk[i]||'free',`GroveSlate.wk(${i},'$')`)}</div>`).join('')}</div></div>
     <div class="ps-card"><h2>Breaks</h2><table class="ps-t"><thead><tr><th>Name</th><th>From</th><th>To</th><th>You are</th><th></th></tr></thead><tbody>${(A.br||[]).map(b=>`<tr><td><input value="${e(b.name||'')}" onchange="GroveSlate.av('br',${a(b.id)},'name',this.value)" aria-label="Name"></td><td><input type="date" value="${e(b.from||'')}" onchange="GroveSlate.av('br',${a(b.id)},'from',this.value)" aria-label="From"></td><td><input type="date" value="${e(b.to||'')}" onchange="GroveSlate.av('br',${a(b.id)},'to',this.value)" aria-label="To"></td><td>${sel(b.st||'free',`GroveSlate.av('br',${e(JSON.stringify(b.id))},'st',this.value)`)}</td><td><button class="gh-btn" onclick="GroveSlate.avDel('br',${a(b.id)})">Remove</button></td></tr>`).join('')||'<tr><td colspan="5">None yet.</td></tr>'}</tbody></table><button class="gh-btn" onclick="GroveSlate.avAdd('br')">+ Break</button></div>
     <div class="ps-card"><h2>One-off days</h2><table class="ps-t"><thead><tr><th>Date</th><th>You are</th><th>Note</th><th></th></tr></thead><tbody>${(A.ov||[]).map(o=>`<tr><td><input type="date" value="${e(o.d||'')}" onchange="GroveSlate.av('ov',${a(o.id)},'d',this.value)" aria-label="Date"></td><td>${sel(o.st||'free',`GroveSlate.av('ov',${e(JSON.stringify(o.id))},'st',this.value)`)}</td><td><input value="${e(o.note||'')}" onchange="GroveSlate.av('ov',${a(o.id)},'note',this.value)" aria-label="Note"></td><td><button class="gh-btn" onclick="GroveSlate.avDel('ov',${a(o.id)})">Remove</button></td></tr>`).join('')||'<tr><td colspan="4">None yet.</td></tr>'}</tbody></table><button class="gh-btn" onclick="GroveSlate.avAdd('ov')">+ Day</button></div>`}
  function cadHTML(){const L=S.cad||[];if(!selCad||!L.some(c=>c.id===selCad))selCad=L.length?L[0].id:null;const c=L.find(x=>x.id===selCad);
    const list=`<div class="ps-cl">${L.map(x=>`<button class="${x.id===selCad?'on':''}" onclick="GroveSlate.selCad(${a(x.id)})"><b>${e(x.name||'Untitled')}</b><span>${(x.ev||[]).length} dates${x.type?' · '+e(x.type):''}</span></button>`).join('')}<button class="gh-btn" onclick="GroveSlate.addCad()">+ Cadence</button></div>`;
    if(!c)return `<div class="ps-cw">${list}<div class="gh-empty">No cadences yet.</div></div>`;const ID=a(c.id);
    const ev=(c.ev||[]).slice().sort((x,y)=>(+x.s)-(+y.s));const R=roles();
    return `<div class="ps-cw">${list}<div class="ps-card"><div class="ps-ch2"><input class="ps-nm" value="${e(c.name||'')}" onchange="GroveSlate.cad(${ID},'name',this.value)" aria-label="Cadence name"><select onchange="GroveSlate.cad(${ID},'type',this.value)" aria-label="Type">${TYPES.map(t=>`<option ${c.type===t?'selected':''}>${t}</option>`).join('')}</select><button class="gh-btn" onclick="GroveSlate.dupCad(${ID})">Duplicate</button><button class="gh-btn" onclick="GroveSlate.delCad(${ID})">Delete</button></div>
      <div class="ps-tw"><table class="ps-t ps-et"><thead><tr><th>Date</th><th>Starts</th><th>Ends</th><th>Importance</th><th>Firm</th><th>Owners</th><th>Business days</th><th></th></tr></thead><tbody>${ev.map(v=>{const V=a(v.id);return `<tr><td><input value="${e(v.name||'')}" onchange="GroveSlate.ev(${ID},${V},'name',this.value)" aria-label="Name"></td><td><input type="number" value="${+v.s||0}" style="width:64px" onchange="GroveSlate.ev(${ID},${V},'s',+this.value)" aria-label="Starts, days from T"> <small>${e(tOff(+v.s||0))}</small></td><td><input type="number" value="${v.e!=null?+v.e:+v.s||0}" style="width:64px" onchange="GroveSlate.ev(${ID},${V},'e',+this.value)" aria-label="Ends, days from T"></td>
        <td><select onchange="GroveSlate.ev(${ID},${V},'imp',this.value)" aria-label="Importance" style="border-left:5px solid ${impC(v.imp)}">${IMP.map(([k,l])=>`<option value="${k}" ${v.imp===k?'selected':''}>${l}</option>`).join('')}</select></td><td><input type="checkbox" ${v.firm?'checked':''} onchange="GroveSlate.ev(${ID},${V},'firm',this.checked)" aria-label="Firm"></td>
        <td><div class="ps-own">${R.map(r=>`<button class="${(v.own||[]).includes(r)?'on':''}" onclick="GroveSlate.evOwn(${ID},${V},${a(r)})">${e(r)}</button>`).join('')}</div></td><td><input type="checkbox" ${v.biz?'checked':''} onchange="GroveSlate.ev(${ID},${V},'biz',this.checked)" aria-label="Business days"></td><td><button class="gh-btn" onclick="GroveSlate.evDel(${ID},${V})">Remove</button></td></tr>`}).join('')}</tbody></table></div><button class="gh-btn" onclick="GroveSlate.evAdd(${ID})">+ Date</button></div></div>`}
  function progHTML(){const P=S.prog;const t=(k,id,f,v,ty)=>`<input ${ty?`type="${ty}"`:''} value="${e(v||'')}" onchange="GroveSlate.pg('${k}',${a(id)},'${f}',this.value)" aria-label="${f}">`;
    return `<div class="ps-card"><div class="ps-ch2"><label>School <input value="${e(P.school||'')}" onchange="GroveSlate.pgSet('school',this.value)" style="width:90px"></label><label>Name <input value="${e(P.name||'')}" onchange="GroveSlate.pgSet('name',this.value)" style="width:260px"></label></div><div class="ps-sm">Every production marked as ${e(P.school||'this school')}’s reads these dates.</div></div>
     <div class="ps-card"><h2>Production windows</h2><table class="ps-t"><thead><tr><th>Name</th><th>Opens</th><th>Closes</th><th></th></tr></thead><tbody>${(P.win||[]).map(w=>`<tr><td>${t('win',w.id,'name',w.name)}</td><td>${t('win',w.id,'from',w.from,'date')}</td><td>${t('win',w.id,'to',w.to,'date')}</td><td><button class="gh-btn" onclick="GroveSlate.pgDel('win',${a(w.id)})">Remove</button></td></tr>`).join('')}</tbody></table><button class="gh-btn" onclick="GroveSlate.pgAdd('win')">+ Window</button></div>
     <div class="ps-card"><h2>Holidays</h2><table class="ps-t"><thead><tr><th>Date</th><th>Name</th><th></th></tr></thead><tbody>${(P.hol||[]).map(h=>`<tr><td>${t('hol',h.id,'iso',h.iso,'date')}</td><td>${t('hol',h.id,'name',h.name)}</td><td><button class="gh-btn" onclick="GroveSlate.pgDel('hol',${a(h.id)})">Remove</button></td></tr>`).join('')}</tbody></table><button class="gh-btn" onclick="GroveSlate.pgAdd('hol')">+ Holiday</button></div>
     <div class="ps-card"><h2>Program dates</h2><table class="ps-t"><thead><tr><th>Date</th><th>On</th><th>Ends</th><th>Importance</th><th>Firm</th><th></th></tr></thead><tbody>${(P.fixed||[]).map(f=>`<tr><td>${t('fixed',f.id,'name',f.name)}</td><td>${t('fixed',f.id,'d',f.d,'date')}</td><td>${t('fixed',f.id,'d2',f.d2,'date')}</td><td><select onchange="GroveSlate.pg('fixed',${a(f.id)},'imp',this.value)" aria-label="Importance">${IMP.map(([k,l])=>`<option value="${k}" ${(f.imp||'desk')===k?'selected':''}>${l}</option>`).join('')}</select></td><td><input type="checkbox" ${f.firm?'checked':''} onchange="GroveSlate.pg('fixed',${a(f.id)},'firm',this.checked)" aria-label="Firm"></td><td><button class="gh-btn" onclick="GroveSlate.pgDel('fixed',${a(f.id)})">Remove</button></td></tr>`).join('')}</tbody></table><button class="gh-btn" onclick="GroveSlate.pgAdd('fixed')">+ Date</button></div>`}

  // ---------- dragging a shoot (what-if); the listeners sit on the document
  let dg=null;
  document.addEventListener('pointerdown',ev=>{const b=ev.target.closest&&ev.target.closest('.ps-shoot[data-lane]');if(!b||ev.button)return;if(swap){pick(b.dataset.lane);return}const cv=b.closest('.ps-cv');dg={id:b.dataset.lane,x0:ev.clientX,px:+cv.dataset.px,left:parseFloat(b.style.left),moved:false}},true);
  document.addEventListener('pointermove',ev=>{if(!dg)return;const dx=ev.clientX-dg.x0;if(!dg.moved&&Math.abs(dx)<5)return;dg.moved=true;const b=document.querySelector(`.ps-shoot[data-lane="${CSS.escape(dg.id)}"]`);if(b){b.classList.add('drag');b.style.left=(dg.left+Math.round(dx/dg.px)*dg.px)+'px'}});
  document.addEventListener('pointerup',ev=>{if(!dg)return;const g=dg;dg=null;if(!g.moved)return;const n=Math.round((ev.clientX-g.x0)/g.px);if(n){wi[g.id]=(wi[g.id]||0)+n;if(!wi[g.id])delete wi[g.id]}draw()});
  function pick(id){if(!swap)return;const L=lanes();const l=L.find(x=>x.id===id);if(!l||!l.T)return;if(!swap.a||swap.a===id){swap.a=swap.a===id?null:id;draw();return}
    const A=L.find(x=>x.id===swap.a);const k=diff(A.T,l.T);wi[A.id]=(wi[A.id]||0)+k;wi[l.id]=(wi[l.id]||0)-k;[A.id,l.id].forEach(i=>{if(!wi[i])delete wi[i]});swap=null;draw()}

  const css=`
  .ps{max-width:1400px}.ps-top{display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-bottom:14px}.ps-top h1{font:600 32px "EB Garamond",serif;margin:0}
  .ps-tabs{display:flex;border-bottom:2px solid #111;flex-wrap:wrap}.ps-tabs button{border:0;background:none;font:700 13.5px Lato,sans-serif;padding:8px 14px;border-bottom:4px solid transparent;margin-bottom:-2px;cursor:pointer;color:#111}.ps-tabs button.on{border-bottom-color:#bd5103}.ps-tabs i{font-style:normal;background:#b00012;color:#fff;font:900 10.5px Lato,sans-serif;padding:0 6px;margin-left:6px}
  #gHome .ps .gh-btn{cursor:pointer}#gHome .ps .gh-btn.on{background:#111;color:#fff;border-color:#111}#gHome .ps .gh-btn.or{background:#bd5103;border-color:#bd5103;color:#fff}.ps a{color:#bd5103;font-weight:900;cursor:pointer;text-decoration:underline;margin-left:6px}
  .ps-bar{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:10px}.ps-r{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}.ps-cnt{display:flex;gap:14px;font:900 13px Lato,sans-serif;color:#111}.ps-cnt b{display:inline-flex;align-items:center}.ps-cnt .ok{color:#1f6b2a}
  .ps-wi{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#111;color:#fff;padding:8px 12px;margin-bottom:10px}.ps-wi b{background:#bd5103;padding:1px 7px;font-size:11.5px;letter-spacing:.06em;text-transform:uppercase}.ps-wi span{flex:1;min-width:200px}.ps-wi .gh-btn{background:#fff}.ps-wi .gh-btn.or{background:#bd5103;color:#fff}
  .ps-ch{display:grid;grid-template-columns:190px minmax(0,1fr);border:1.5px solid #111;background:#fff}.ps-names{position:relative;border-right:1.5px solid #111}
  .ps-ln{position:absolute;left:0;right:0;border-top:1px solid #d9d2c4;border-left:6px solid;padding:8px 10px;box-sizing:border-box;display:flex;flex-direction:column;gap:2px}.ps-ln b{font:600 16px "EB Garamond",serif}.ps-ln span{font:700 11px Lato,sans-serif}
  .ps-sc{overflow-x:auto}.ps-cv{position:relative;min-width:100%}
  .ps-mo{position:absolute;top:0;height:22px;background:#111;color:#fff;border-left:1.5px solid #fff;font:900 11px Lato,sans-serif;padding:3px 6px;box-sizing:border-box;white-space:nowrap;overflow:hidden}.ps-wk{position:absolute;top:22px;height:20px;border-left:1px solid #111;font:700 10px Lato,sans-serif;padding:2px 3px}
  .ps-lane{position:absolute;left:0;right:0;border-top:1px solid #d9d2c4}
  .ps-win{position:absolute;background:rgba(189,81,3,.07);border-left:1.5px dashed #bd5103;border-right:1.5px dashed #bd5103;pointer-events:none}.ps-win b{position:absolute;bottom:3px;left:4px;font:900 10px Lato,sans-serif;color:#bd5103;white-space:nowrap}
  .ps-hol{position:absolute;border-left:2px dotted #5b2a4f;pointer-events:none}.ps-br{position:absolute;background:repeating-linear-gradient(135deg,rgba(0,0,0,0) 0 6px,rgba(17,17,17,.06) 6px 8px);pointer-events:none}.ps-td{position:absolute;border-left:2px solid #b00012;pointer-events:none;z-index:2}
  .ps-ck{position:absolute;width:16px;height:16px;padding:0;border:0;background:none;line-height:1;cursor:pointer;z-index:4}
  .ps-mk2{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;flex:none;font:900 12px/1 Lato,sans-serif;font-style:normal;color:#fff;vertical-align:-2px;margin-right:6px}.ps-ck .ps-mk2{margin:0}.ps-mx{background:#b00012}.ps-mw{background:#bd5103}.ps-mi{background:#1f3863}.ps-c .ic .ps-mk2{width:20px;height:20px;font-size:14px;margin:0}
  .ps-shoot{position:absolute;top:6px;height:20px;color:#fff;display:flex;align-items:center;cursor:grab;z-index:3;touch-action:none;min-width:6px}.ps-shoot span{font:900 10px Lato,sans-serif;white-space:nowrap;padding:0 5px;background:#fff;position:absolute;left:100%;color:#111;letter-spacing:.04em}.ps-shoot.drag{opacity:.7;cursor:grabbing}.ps-shoot.pick{outline:2px dashed #111;cursor:pointer}.ps-shoot.on{outline:3px solid #b00012}
  .ps-mk{position:absolute;top:31px;width:7px;height:7px;transform:rotate(45deg);border:1.5px solid;background:#fff;z-index:2}.ps-mk.pen{border-style:dashed}
  .ps-prep{position:absolute;top:15px;height:3px;opacity:.55}.ps-post{position:absolute;top:15px;height:0;border-top:2px dashed}
  .ps-it{position:absolute;display:flex;align-items:center;gap:4px;white-space:nowrap;font-size:11px;height:18px}.ps-it i{width:8px;height:8px;transform:rotate(45deg);border:1.5px solid;flex:none;margin:0 2px;background:#fff}.ps-it .bar{height:8px;border:1.5px solid;box-sizing:border-box;flex:none;background:#fff}.ps-it.pen .bar,.ps-it.pen i{border-style:dashed}.ps-it .lb{background:rgba(255,255,255,.9);padding:0 3px}.ps-it.pen .lb{font-style:italic}.ps-it small{font-weight:700}
  .ps-h2{font:600 22px "EB Garamond",serif;margin:22px 0 8px}.ps-tw{overflow-x:auto}
  .ps-t{border-collapse:collapse;background:#fff;width:100%}.ps-t th,#gHome .ps-t th{background:#bd5103;color:#fff;font:900 11.5px Lato,sans-serif;text-align:left;padding:6px 8px}.ps-t td{border-bottom:1px solid #d9d2c4;padding:6px 8px;vertical-align:middle}
  .ps-t input:not([type=checkbox]):not([type=color]),.ps-t select,.ps-card input:not([type=checkbox]),.ps-card select{font:13px Lato,sans-serif;border:1.5px solid #111;padding:3px 6px;background:#fff;color:#111;box-sizing:border-box}.ps-t input[type=checkbox]{accent-color:#bd5103;width:16px;height:16px}.ps-t input[type=color]{width:30px;height:24px;border:1.5px solid #111;padding:0;background:#fff}
  .ps-t .sw{display:inline-block;width:22px;height:16px}.ps-swb{width:26px;height:20px;border:1.5px solid #111;cursor:pointer;padding:0}.ps-t td small{font-weight:900;color:#bd5103}
  .ps-card{background:#fff;border:1px solid #d9d2c4;padding:14px 16px;margin-bottom:14px}.ps-card h2{font:600 22px "EB Garamond",serif;margin:0 0 10px}.ps-card .gh-btn{margin-top:10px}.ps-sm{margin-top:8px;font-weight:700}
  .ps-wkg{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px}.ps-wkg>div{display:flex;flex-direction:column;gap:6px}.ps-wkg .gh-seg{flex-wrap:wrap}.ps-wkg .gh-btn{padding:4px 7px;font-size:11.5px}
  .ps-day{background:#fff;border:1px solid #d9d2c4;margin-bottom:10px}.ps-day h3{margin:0;background:#111;color:#fff;font:900 13px Lato,sans-serif;padding:7px 12px}.ps-day h3 span{font-weight:700;margin-left:8px}
  .ps-c{display:flex;gap:12px;align-items:center;padding:9px 12px;border-top:1px solid #d9d2c4;flex-wrap:wrap}.ps-c{font-size:13px}.ps-c.ps-lx{border-left:5px solid #b00012}.ps-c.ps-lw{border-left:5px solid #e0752a}.ps-c.ps-li{border-left:5px solid #1f3863}.ps-c .ic{display:flex}.ps-c .tx{flex:1;min-width:240px}.ps-c .tx small{display:block;font-weight:700}.ps-c .fx{display:flex;gap:8px;flex-wrap:wrap}.ps-c .fx .gh-btn{margin:0}
  .ps-cw{display:grid;grid-template-columns:240px minmax(0,1fr);gap:16px;align-items:start}.ps-cl{display:flex;flex-direction:column;gap:6px}.ps-cl>button:not(.gh-btn){-webkit-appearance:none;appearance:none;border-radius:0;margin:0;text-align:left;border:1.5px solid #111;background:#fff;padding:8px 10px;cursor:pointer;color:#111;font:13px Lato,sans-serif}.ps-cl>button.on{background:#111;color:#fff}.ps-cl b{display:block}.ps-cl span{font-size:11.5px}
  .ps-ch2{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.ps-ch2 label{font-weight:900;display:flex;gap:6px;align-items:center}.ps-ch2 .gh-btn{margin:0}.ps-nm{font:600 22px "EB Garamond",serif!important;min-width:260px}
  .ps-own{display:flex;flex-wrap:wrap;gap:4px;max-width:360px}.ps-own button{border:1.5px solid #111;background:#fff;padding:1px 6px;font:700 11px Lato,sans-serif;cursor:pointer;color:#111}.ps-own button.on{background:#111;color:#fff}
  .ps-mdl input,.ps-mdl select{font:13px Lato,sans-serif;border:1.5px solid #111;padding:3px 6px}
  @media(max-width:700px){.ps-ch{grid-template-columns:110px minmax(0,1fr)}.ps-ln b{font-size:13px}.ps-wkg{grid-template-columns:repeat(2,minmax(0,1fr))}.ps-cw{grid-template-columns:1fr}.ps-r{margin-left:0}}`;
  function addCss(){if($('psCss'))return;const s=document.createElement('style');s.id='psCss';s.textContent=css;document.head.appendChild(s)}

  const mutS=fn=>{if(!S)return;fn(S);save();draw()};
  const plan=id=>(S.plans||[]).find(p=>p.id===id);
  window.GroveSlate={render,nextCol:c=>COLS[(COLS.indexOf(c)+1)%COLS.length],ver:()=>S?VER:0,
    // for the Production Timeline
    async forProd(pid){await load();const p=(S.plans||[]).find(x=>x.pid===pid)||null;return {plan:p?clone(p):null,cad:p?clone(cadOf(p.cad)):null,prog:clone(S.prog||null)}},
    async cads(){await load();return clone(S.cad||[])},
    async mark(pid0,ev,v){await load();const p=plan(pid0);if(!p)return;p.acc=Object.assign({},p.acc||{},{[ev]:v});save();draw()},
    async linkCad(pid,title,cid,T){await load();let p=(S.plans||[]).find(x=>x.pid===pid);if(!p){p={id:nid(),title,pid,first:T||'',days:0,on:true,acc:{}};S.plans.push(p)}p.cad=cid;save();draw()},
    tab(k){tab=k;ss('g.slTab',k);draw()},zoom(z){zoom=z;ss('g.slZoom',z);const sc=$('psSc');if(sc)sc.scrollLeft=0;draw()},
    addPlan(){mutS(s=>{s.plans.push({id:nid(),title:'New production',first:'',days:0,cad:(s.cad[0]||{}).id||'',on:true,acc:{}})})},
    plan(id,k,v){mutS(()=>{const p=plan(id);if(!p)return;if(k==='pid'&&v){const r=prods.find(x=>x.id===v);p.pid=v;if(r&&r.title)p.title=r.title}else p[k]=v;delete wi['n:'+id]})},
    delPlan(id){const p=plan(id);if(!p)return;modal(`<h2>Delete ${e(p.title||'this plan')}?</h2><div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn danger" onclick="closeModal();GroveSlate.delPlanGo(${a(id)})">Delete</button></div>`)},
    delPlanGo(id){mutS(s=>{s.plans=s.plans.filter(p=>p.id!==id);delete wi['n:'+id]})},
    prodOn(pid,v){mutS(s=>{let p=s.plans.find(x=>x.pid===pid);if(!p){const r=prods.find(x=>x.id===pid)||{};p={id:nid(),title:r.title||'',pid,first:'',days:0,on:true,acc:{}};s.plans.push(p)}p.on=v})},
    prodCad(pid,v){mutS(s=>{let p=s.plans.find(x=>x.pid===pid);if(!p){const r=prods.find(x=>x.id===pid)||{};p={id:nid(),title:r.title||'',pid,first:'',days:0,on:true,acc:{}};s.plans.push(p)}p.cad=v})},
    openProd(pid){if(window.GroveHome)GroveHome.hide();GroveShell.open(pid)},
    addOther(){mutS(s=>{s.other.push({id:nid(),title:'New project',items:[],on:true})})},
    oth(id,k,v){mutS(s=>{const o=s.other.find(x=>x.id===id);if(o)o[k]=v})},
    delOth(id){mutS(s=>{s.other=s.other.filter(x=>x.id!==id)})},
    othDates(id){const o=S.other.find(x=>x.id===id);if(!o)return;const ID=a(id);
      modal(`<div class="ps-mdl"><h2>${e(o.title||'Project')} · dates</h2><table class="ps-t"><thead><tr><th>What</th><th>On</th><th>Ends</th><th>Importance</th><th></th></tr></thead><tbody>${(o.items||[]).map((x,i)=>`<tr><td><input value="${e(x.n||'')}" onchange="GroveSlate.othD(${ID},${i},'n',this.value)" aria-label="What"></td><td><input type="date" value="${e(x.d||'')}" onchange="GroveSlate.othD(${ID},${i},'d',this.value)" aria-label="On"></td><td><input type="date" value="${e(x.d2||'')}" onchange="GroveSlate.othD(${ID},${i},'d2',this.value)" aria-label="Ends"></td><td><select onchange="GroveSlate.othD(${ID},${i},'imp',this.value)" aria-label="Importance">${IMP.map(([k,l])=>`<option value="${k}" ${(x.imp||'meet')===k?'selected':''}>${l}</option>`).join('')}</select></td><td><button class="btn" onclick="GroveSlate.othDel(${ID},${i})">Remove</button></td></tr>`).join('')||'<tr><td colspan="5">None yet.</td></tr>'}</tbody></table>
        <div class="mf"><button class="btn" onclick="GroveSlate.othD(${ID},-1)">+ Date</button><button class="btn or" onclick="closeModal()">Done</button></div></div>`)},
    othD(id,i,k,v){const o=S.other.find(x=>x.id===id);if(!o)return;o.items=o.items||[];if(i<0)o.items.push({n:'',d:'',imp:'meet'});else{const x=o.items[i];if(!x)return;if(v)x[k]=v;else delete x[k]}save();draw();if(i<0||k==='imp')GroveSlate.othDates(id)},
    othDel(id,i){const o=S.other.find(x=>x.id===id);if(!o)return;o.items.splice(i,1);save();draw();GroveSlate.othDates(id)},
    swapOn(){swap={a:null};draw()},swapOff(){swap=null;draw()},pick,
    putBack(){wi={};draw()},keep(){mutS(s=>{for(const k of Object.keys(wi)){if(!k.startsWith('n:'))continue;const p=plan(k.slice(2));if(p&&p.first)p.first=add(p.first,wi[k]);delete wi[k]}})},
    fix(lid,k){const L=lanes();const l=L.find(x=>x.id===lid);if(!l)return;if(l.kind==='plan'&&!Object.keys(wi).length){mutS(()=>{const p=l.plan;p.first=add(p.first,k)})}else{wi[lid]=(wi[lid]||0)+k;if(!wi[lid])delete wi[lid];draw()}},
    ign(key){mutS(s=>{if(s.ign[key])delete s.ign[key];else s.ign[key]=1})},showIgn(){showIgn=!showIgn;draw()},
    wk(i,v){mutS(s=>{s.avail.wk[i]=v})},
    av(k,id,f,v){mutS(s=>{const x=(s.avail[k]||[]).find(y=>y.id===id);if(x)x[f]=v})},avAdd(k){mutS(s=>{s.avail[k]=s.avail[k]||[];s.avail[k].push(k==='br'?{id:nid(),name:'',from:'',to:'',st:'free'}:{id:nid(),d:'',st:'class',note:''})})},
    avDel(k,id){mutS(s=>{s.avail[k]=(s.avail[k]||[]).filter(x=>x.id!==id)})},
    selCad(id){selCad=id;draw()},addCad(){const id='cad'+nid();selCad=id;mutS(s=>{s.cad.push({id,name:'New cadence',type:'Short',ev:[{id:nid(),name:'Shoot',s:0,e:2,imp:'shoot',own:[],stage:'phys'}]})})},
    dupCad(id){const c=cadOf(id);if(!c)return;const n=clone(c);n.id='cad'+nid();n.name=c.name+' (copy)';n.ev.forEach(v=>v.id=nid());selCad=n.id;mutS(s=>{s.cad.push(n)})},
    delCad(id){const c=cadOf(id);if(!c)return;const used=S.plans.some(p=>p.cad===id)||S.other.some(o=>o.cad===id);modal(`<h2>Delete ${e(c.name)}?</h2>${used?'<div>Productions using it lose their pencilled dates. Dates already accepted stay.</div>':''}<div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn danger" onclick="closeModal();GroveSlate.delCadGo(${a(id)})">Delete</button></div>`)},
    delCadGo(id){mutS(s=>{s.cad=s.cad.filter(c=>c.id!==id);s.plans.forEach(p=>{if(p.cad===id)p.cad=''});s.other.forEach(o=>{if(o.cad===id)o.cad=''})})},
    cad(id,k,v){mutS(()=>{const c=cadOf(id);if(c)c[k]=v})},
    ev(cid,id,k,v){mutS(()=>{const c=cadOf(cid);const x=c&&c.ev.find(y=>y.id===id);if(!x)return;if(k==='s'&&(x.e==null||+x.e===+x.s||+x.e<v))x.e=v;x[k]=v;if(k==='e'&&+x.e<+x.s)x.e=x.s})},
    evOwn(cid,id,r){mutS(()=>{const c=cadOf(cid);const x=c&&c.ev.find(y=>y.id===id);if(!x)return;x.own=(x.own||[]).includes(r)?x.own.filter(y=>y!==r):(x.own||[]).concat(r)})},
    evAdd(cid){mutS(()=>{const c=cadOf(cid);if(c)c.ev.push({id:nid(),name:'New date',s:-7,e:-7,imp:'desk',own:[]})})},evDel(cid,id){mutS(()=>{const c=cadOf(cid);if(c)c.ev=c.ev.filter(x=>x.id!==id)})},
    pgSet(k,v){mutS(s=>{s.prog[k]=v})},pg(k,id,f,v){mutS(s=>{const x=(s.prog[k]||[]).find(y=>y.id===id);if(x){if(v===''||v==null)delete x[f];else x[f]=v}})},
    pgAdd(k){mutS(s=>{s.prog[k]=s.prog[k]||[];s.prog[k].push(k==='win'?{id:nid(),name:'',from:'',to:''}:k==='hol'?{id:nid(),iso:'',name:''}:{id:nid(),name:'',d:'',imp:'desk'})})},pgDel(k,id){mutS(s=>{s.prog[k]=(s.prog[k]||[]).filter(x=>x.id!==id)})},
    // tests
    _state:()=>S,_lanes:()=>lanes(),_checks:()=>checks(),_wi:()=>wi,reload(){ready=false;S=null;return render()}};
})();
