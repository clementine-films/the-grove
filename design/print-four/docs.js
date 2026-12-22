const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tc=s=>String(s).toLowerCase().replace(/(^|[\s(/–-])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
const FILM='Orchard Hours';
const DAYN={1:'Fri, Dec 18',2:'Sat, Dec 19',3:'Sun, Dec 20',4:'Mon, Dec 21',5:'Tue, Dec 22'};
const dayOfSc=sc=>+Object.keys(BOARD).find(d=>BOARD[d].map(String).includes(String(sc)));
const locOf=d=>[...new Set(BOARD[d].map(s=>SCENES[s].loc))].join(', ');
const nDays=n=>{if(n.days){const m=n.days.match(/^(\d)-(\d)$/);if(m)return Array.from({length:m[2]-m[1]+1},(_,i)=>+m[1]+i);return n.days.split(',').map(Number)}return [...new Set(n.sc.split(',').map(s=>dayOfSc(s.trim())))].sort()};
const rd=s=>s?new Date(s+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}):'';
const hd=(t,s,r)=>`<header class="hd"><div><h1>${t}</h1><div class="s">${s}</div></div><div class="r">${r}</div></header>`;

/* pages: blocks go down the page; a section's bar and group name come along onto the next page */
function lay(doc,opt){const host=document.getElementById('meas');const out=[];let pg,pc,bar='',sub='',ch='';
 const fresh=first=>{pg=document.createElement('section');pg.className='pg'+(opt.bw?' bw':'')+(opt.t==='#111111'?' ink':'')+(doc.soft?' soft':'');pg.style.setProperty('--t',opt.t);pg.innerHTML='<div class="pc"></div>';pc=pg.firstChild;host.appendChild(pg);out.push(pg);if(!first)pc.insertAdjacentHTML('beforeend',`<div class="run"><span>${doc.run}</span><span>${FILM}</span></div>`)};
 const H=()=>pc.lastElementChild?pc.lastElementChild.offsetTop+pc.lastElementChild.offsetHeight:0;
 const add=h=>{pc.insertAdjacentHTML('beforeend',h);return pc.lastElementChild};
 fresh(true);
 doc.b.forEach((b,i)=>{if(b.k==='page'){fresh(true);bar=sub=ch='';return}
  // a heading needs its next rows with it
  let need=0,x=i;const test=[];do{test.push(doc.b[x]);x++}while(x<doc.b.length&&['bar','sub','ch'].includes(doc.b[x-1].k));
  const n0=pc.children.length;test.forEach(z=>add(z.h));const over=H()>918;while(pc.children.length>n0)pc.lastElementChild.remove();
  if(b.k==='bar'){bar=b.h;sub=ch=''}
  if(over&&!(n0<1)){fresh(false);if(b.k!=='bar'&&bar){const z=add(bar);z.firstChild.textContent+=' · Continued'}
   if(b.k!=='bar'&&b.k!=='ch'&&ch)add(ch);if((b.k==='row')&&sub){const z=add(sub);z.firstChild.textContent+=' · Continued'}}
  if(b.k==='sub')sub=b.h;if(b.k==='ch')ch=b.h;if(b.k==='end')sub='';
  add(b.h)});
 out.forEach((p,i)=>{if(doc.fill)doc.fill(p);p.insertAdjacentHTML('beforeend',`<footer class="pf">${opt.mark?'<span class="mk">Clementine Films • The Grove</span>':''}<span class="nm">${FILM} · ${doc.foot||doc.run}</span><span>${doc.date||'Mon, Dec 21, 2026'}</span><span>Page ${i+1} of ${out.length}</span></footer>`);p.remove()});
 return out}

/* departments as Script Desk's breakdown sheet sets them: the name on top, its items listed under it, three across.
   Each one goes into the shortest column */
function cols(L){const H=[0,0,0],C=['','',''];const m=document.createElement('div');m.className='pg';document.getElementById('meas').appendChild(m);
 L.forEach(x=>{const h=`<section class="dc"><h3>${x.c?`<i style="background:${CAT[x.c]}"></i>`:''}${x.n}</h3>${x.h}</section>`;m.innerHTML=`<div style="width:226px">${h}</div>`;const t=m.firstChild.offsetHeight,i=H.indexOf(Math.min(...H));C[i]+=h;H[i]+=t+16});m.remove();return `<div class="c3">${C.map(c=>`<div>${c}</div>`).join('')}</div>`}

/* the parts of a scene typed by hand, right on the page */
const sn=(k,f)=>(SN[k]||{})[f]||'';
const ty=(k,f,l,ph)=>`<p contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="${l}, Scene ${k}" data-sn="${k}|${f}" data-ph="${ph}">${e(sn(k,f))}</p>`;
const lvl=(k,c)=>`<select class="${c}" aria-label="NYU Special Scene Risk Level, Scene ${k}" data-sn="${k}|lv">${[['','Not Tagged'],['1','L1'],['2','L2'],['3','L3']].map(([v,n])=>`<option value="${v}" ${sn(k,'lv')===v?'selected':''}>${n}</option>`).join('')}</select>`;
const setBox=k=>`<div class="f5${sn(k,'set')||sn(k,'req')?'':' off'}"><div><span>Setting</span>${ty(k,'set','Setting','Describe the setting')}</div><div><span>Key Requirements</span>${ty(k,'req','Key Requirements','What this scene needs')}</div></div>`;
/* level and risk come from the Safety / NYU level tag in Elements; the note is that department's note */
const botBox=k=>{const lv=sn(k,'lv'),big=lv>1;if(!lv)return '';
 const h=(c,n)=>`<h3><i style="background:${CAT[c]}"></i>${n}</h3>`;
 return `<div class="ft"><section class="dc">${h('Safety / NYU level','NYU Special Scene Risk')}<div class="nyu${big?' big':''}"><div><b class="lv">L${lv}</b></div>${big?`<div><span>Risk</span><p>${e(sn(k,'risk'))}</p></div><div><span>Note</span>${ty(k,'note','Risk Note','How it’s handled')}</div>`:''}</div></section></div>`};
/* background reads like any other item: how many, then who */
const bgItem=t=>{const m=t.match(/^(\d+) (.+)$/);return `<div class="it im"><span>${m?m[1]:''}</span><div><b>${e(m?m[2][0].toUpperCase()+m[2].slice(1):t)}</b></div></div>`};

const D={
 chain(o){const dr=o.state==='draft',mk=o[o.state+'Mark']?(dr?'Draft':'Confidential'):'';let no=0;const f=L=>L.filter(x=>!dr||x.ok).map(x=>({...x,no:++no}));const s=f(CHAIN.steps),c=f(CHAIN.crew),r=f(CHAIN.reg),l=dr?[]:CHAIN.lim.map(x=>({...x,no:++no}));
  const col=a=>({k:'ch',h:`<div class="ch cg">${a.map(x=>`<span>${x}</span>`).join('')}</div>`});const row=x=>({k:'row',h:`<div class="row cg"><span class="no">${x.no}</span><span>${x.d}</span><b>${e(x.f)}</b><span>${e(x.t)}</span><span>${x.p}</span><span>${e(x.r)}</span></div>`});
  const b=[{h:hd(FILM,'Chain Of Title',mk?(dr?'<div class="draft">Draft</div>':'<b>Confidential</b>'):'')},
   {h:`<dl class="facts"><dt>Legal Owner</dt><dd class="big">${LLC}</dd><dt>Contact</dt><dd><b>Arsh Dhillon</b>, Producer</dd><dt>Based On</dt><dd>“Windfall,” a short story by Ruth Ames</dd><dt>Phone</dt><dd>(917) 555-0110</dd><dt>Film</dt><dd>Short, narrative${dr?'':', 14 min, 2027'}</dd><dt>Email</dt><dd>arsh.dhillon@example.com</dd></dl>`},
   {k:'bar',h:'<div class="bar">Story And Screenplay</div>'},col(['Paper','Signed','From','To','Signed Paper','Rights']),...s.map(row),
   {k:'bar',h:'<div class="bar">Other Creative Work</div>'},col(['Paper','Signed','From','To','Signed Paper','Rights']),...c.map(row),
   {k:'bar',h:'<div class="bar">Registrations</div>'},col(['Paper','Date','Registered With','Work','Kind','Number']),...r.map(row)];
  if(!dr)b.push({k:'bar',h:'<div class="bar">Limits On Use</div>'},col(['Paper','Ends','What','Limit','Signed Paper','']),...l.map(x=>row({no:x.no,d:x.e,f:x.f,t:x.t,p:x.p,r:''})),{k:'bar',h:'<div class="bar">Clearances</div>'},{h:`<div class="say">${CHAIN.clear}</div>`});
  if(o.papers)[...s,...c,...r,...l].forEach(x=>b.push({k:'page'},{h:`<div style="position:relative;height:900px"><div class="stamp">Paper ${x.no}</div><div class="scan"><h2>${x.p}</h2>${Array.from({length:17},(_,i)=>`<i style="width:${[100,97,100,92,99,61][i%6]}%"></i>`).join('')}<div class="sg"><b>${e(x.f)}</b><b>${e(x.t)}</b></div></div></div>`}));
  return {soft:1,run:'Chain Of Title'+(mk?' · '+mk:''),date:dr?'Mon, Dec 21, 2026':'Mon, May 3, 2027',b}},

 needs(o){const days=o.days,who=n=>n.brings||n.own,me=o.who;const L=NEEDS.map(n=>({...n,D:nDays(n)})).filter(n=>!me||who(n)===me||n.own===me);const every=n=>n.D.length===5;
  const scT=(n,d)=>n.sc?n.sc.split(',').map(s=>s.trim()).filter(s=>!d||dayOfSc(s)===d).join(', '):'';
  const nm=n=>n.n.replace(/ · Day \d$/,'').replace(' · ',': ');
  const row=(n,d)=>({k:'row',h:`<div class="row ng"><i class="bx"></i><span class="q">${n.q}</span><span class="n">${e(nm(n))}</span><span>${scT(n,d)?'Sc '+scT(n,d):''}</span><span>${me?[...(n.D.length>1&&!every(n)?['Also Day '+n.D.filter(x=>x!==d).join(', ')]:[])].join(''):e(who(n))}</span></div>`});
  const where=n=>n.from||{owned:'Already Have',buy:'To Buy',borrow:'To Borrow',rent:'To Rent',bar:'To Buy And Return'}[n.src];const info=w=>{const v=VENDORS.find(x=>x[1]===w);if(v)return v[5]+' · '+v[3];return /Orchard|Farmhouse/.test(w)?'Dale H. · (845) 555-0141':/stand/i.test(w)?'(845) 555-0172':''};
  const verb={buy:'Buy',rent:'Rent',borrow:'Borrow',bar:'Buy And Return',owned:''};
  const groups=(R,d)=>{const key=me?where:o.by==='scene'?(n=>scT(n,d)?'Scene '+scT(n,d).split(', ')[0]:'All Day'):o.by==='person'?(n=>who(n)||'No One Yet'):(n=>n.dept);const m=new Map();R.forEach(n=>{const k=key(n);m.has(k)||m.set(k,[]);m.get(k).push(n)});
   return [...m].flatMap(([k,r])=>[{k:'sub',h:`<div class="sub"><b>${e(tc(k)===k?k:k.replace(/(^| )([a-z])/g,(a,b,c)=>b+c.toUpperCase()))}${me&&n0(r)?' · '+verb[r[0].src]:''}</b><span>${me?e(info(k)):''}</span></div>`},...r.map(n=>row(n,d))])};const n0=r=>r[0].from&&verb[r[0].src]&&new Set(r.map(x=>x.src)).size===1;
  const p=me&&PEOPLE.flatMap(g=>g[2]).find(x=>x[1]===me);
  const dt=days.length===1?`<b>Day ${days[0]} of 5</b>${DAYN[days[0]]}`:`<b>Days ${days[0]} – ${days.at(-1)}</b>${DAYN[days[0]].slice(5)} – ${DAYN[days.at(-1)].slice(5)}`;
  const b=[{h:hd(me?e(me):'Set Needs',me?`Set Needs · ${FILM}`:FILM,dt)}];
  const E1=L.filter(every);if(E1.length)b.push({k:'bar',h:`<div class="bar">Every Day<span></span></div>`},...groups(E1,0));
  const seen=new Set();for(const d of days){let R=L.filter(n=>!every(n)&&n.D.includes(d));if(me)R=R.filter(n=>!seen.has(n)&&seen.add(n));
   const back=L.filter(n=>['rent','borrow','bar'].includes(n.src)&&n.D.at(-1)===d&&(d!==5||!0));if(!R.length&&!back.length)continue;
   b.push({k:'bar',h:`<div class="bar">Day ${d} · ${DAYN[d]}<span>${locOf(d)} · Sc ${BOARD[d].join(', ')}</span></div>`},...groups(R,d));
   if(back.length)b.push({k:'end',h:`<div class="back"><b>Goes Back After Day ${d}</b>${back.map(n=>`<div class="row bg2"><i class="bx"></i><span class="q G" style="font-size:20px;line-height:1;text-align:right">${n.q}</span><span class="n" style="font-weight:700;font-size:14px">${e(nm(n))}</span><span>${[n.from,n.ret?'by '+rd(n.ret):''].filter(Boolean).map(e).join(', ')}${me?'':(who(n)?' · '+e(who(n)):'')}</span></div>`).join('')}</div>`})}
  return {run:'Set Needs'+(me?' · '+me:''),b}},

 contact(o){const b=[{h:hd('Contact List',FILM,(o.mark?'<b>Confidential</b>':'')+'Mon, Dec 21, 2026')}];let last='';const ch={k:'ch',h:'<div class="ch lg"><span>Role</span><span>Name</span><span>Cell</span><span>Email</span></div>'};
  PEOPLE.forEach(([s,g,R])=>{if(s!==last){b.push({k:'bar',h:`<div class="bar">${s}</div>`},ch);last=s}if(g)b.push({k:'sub',h:`<div class="sub"><b>${e(g)}</b></div>`});R.forEach(r=>b.push({k:'row',h:`<div class="row lg"><span class="k">${r[0]}</span><span>${r[1]}</span><span>${r[2]}</span><span>${X(r[1])}</span></div>`}))});
  b.push({k:'bar',h:'<div class="bar">Locations</div>'},{k:'ch',h:ch.h.replace('Role','Location')},...PLACES.map(p=>({k:'row',h:`<div class="row lg"><span class="k">${p[0]}<small style="font-weight:400">${p[1]}</small></span><span>${p[2]}</span><span>${p[3]}</span><span>${p[4]}</span></div>`})));
  b.push({k:'bar',h:'<div class="bar">Vendors</div>'},{k:'ch',h:ch.h.replace('Role','Vendor')},...VENDORS.map(v=>({k:'row',h:`<div class="row lg"><span class="k">${e(v[1])}<small style="font-weight:400">${e(v[0])}</small></span><span>${v[2]}</span><span>${v[3]}</span><span>${v[4]}</span></div>`})));
  return {run:'Contact List'+(o.mark?' · Confidential':''),b}},

 scene(o){const dep=o.kind==='meeting'?'':o.kind;const ord=o.order==='shoot'?Object.keys(BOARD).flatMap(d=>BOARD[d]).map(String):Object.keys(SCENES).sort((a,b)=>a-b);const b=[];
  ord.forEach((k,i)=>{const s=SCENES[k];const tags={...s.d,...(ADDTAG[k]||{})};delete tags.Background;delete tags['Day Players'];const items=c=>(tags[c]||'').split(',').map(x=>x.trim()).filter(Boolean);const Q=(QS[k]||{});
   const pgs=(s.e8>=8?Math.floor(s.e8/8)+' ':'')+(s.e8%8?s.e8%8+'/8':'');const slug=`${s.ie}. ${tc(s.set)} – ${tc(s.dn)}`;
   const cast=s.cast.map(c=>c+' - '+CASTN[c][0].toUpperCase()).concat(s.d['Day Players']?s.d['Day Players'].toUpperCase():[]),bg=s.d.Background||(s.bg?String(s.bg):'');
   if(i)b.push({k:'page'});
   b.push({h:`<div class="tl"><span>${dep?`<i style="background:${CAT[dep]}"></i>`:''}Scene Breakdown${dep?' · '+e(dep.replace(/ (\w)/g,(m,a)=>' '+a.toUpperCase())):''}</span><em>${FILM}</em></div>`},{h:`<header class="sh"><div class="no" style="background:${s.col}">${k}</div><div><h1${slug.length>52?' class="long"':''}>${slug.split(' – ').map((x,j,a)=>`<span>${e(x)}${j<a.length-1?' –':''}</span>`).join(' ')}</h1><div class="s"><span>${pgs.trim()} ${s.e8===8?'pg':'pgs'}</span><span><i>Story Day</i> ${SDAY[k].replace(/\d+/g,m=>(s.dn==='NIGHT'?'N':'D')+m)}</span><span><i>Script Page${s.pg.includes('-')?'s':''}</i> ${s.pg.replace('-',' – ')}</span>${s.set.toLowerCase().includes(s.loc.toLowerCase())?'':`<span><i>Location</i> ${s.loc}</span>`}${o.order==='shoot'?`<span><i>Shoot Day</i> ${dayOfSc(k)}, ${DAYN[dayOfSc(k)].slice(5)}</span>`:''}</div></div><div class="ct${cast.length>4?' two':''}"><span>Cast</span>${cast.map(c=>`<b>${e(c)}</b>`).join('')}</div></header>`});
   b.push({h:`<p class="syn">${e(s.syn)}</p>`});
   if(!dep||sn(k,'set')||sn(k,'req'))b.push({h:setBox(k)});
   const det=(c,n)=>DET[k+'|'+n]||{};const cap=c=>c.replace(/ (\w)/g,(m,a)=>' '+a.toUpperCase());
   if(!dep){const cs=Object.keys(CAT).filter(c=>tags[c]);
    if(cs.length||bg)b.push({h:cols(cs.map(c=>{let wr='';const its=items(c).map(n=>{const x=det(c,n);const look=[x.a,x.c,x.s,x.k].filter(Boolean).map((t,i)=>i?t[0].toLowerCase()+t.slice(1):t).join(', ');const m=c==='Wardrobe'&&n.match(/^(.+?)’s (.+)$/);const hw=m&&m[1]!==wr?`<h4>${e(m[1])}</h4>`:'';wr=m?m[1]:'';const nm=m?m[2][0].toUpperCase()+m[2].slice(1):n;return `${hw}<div class="it im"><span>${x.q||''}</span><div><b>${e(nm)}</b>${look?`<p>${e(look)}</p>`:''}${x.w?`<p>${e(x.w)}</p>`:''}</div></div>`}).join('');const nt=(DN[k]||{})[c]?`<p class="dn">Note: ${e(DN[k][c])}</p>`:'';return {c,n:cap(c),h:its+nt}}).concat(bg?[{c:'Background',n:'Background',h:bgItem(bg)}]:[]))});
    if(s.snote)b.push({h:`<p class="sumline">Scene Note: ${e(s.snote)}</p>`});
    const none=['Props','Wardrobe','Makeup & hair','Set dressing','Vehicles','Special equipment','Sound & music'].filter(c=>!cs.includes(c));
    const bb=o.nyu&&botBox(k);if(bb)b.push({h:bb});
    // holds its room here, then fill() sets it at the foot of the page
    if(none.length)b.push({h:`<p class="sumline nt">Nothing Tagged Yet: ${none.map(cap).join(', ')}</p>`});
    // the heading, the typed questions and at least four blank lines stay together
    const ql=Object.keys(CAT).flatMap(c=>(Q[c]||[]).map((q,j)=>`<div class="qr"><span>${j?'':cap(c)}</span><b>${e(q)}</b><i></i></div>`)).join('');
    b.push({k:'sub',h:`<div class="qs" data-k="${k}"><h2 class="h3">Questions</h2>${ql}</div>`},{h:`<div class="wl">${'<i></i>'.repeat(4)}</div>`});
    }
   else{const it=items(dep);const blank='<div></div>'.repeat(6);
    b.push({h:`<div class="tb">${['Item','Age','Color','Size','Condition','What It Does'].map(x=>`<div class="h">${x}</div>`).join('')}${it.map(n=>{const x=det(dep,n);return `<div class="i">${e(n)}${x.q?`<small>Quantity ${x.q}</small>`:''}</div><div>${e(x.a)}</div><div>${e(x.c)}</div><div>${e(x.s)}</div><div>${e(x.k)}</div><div>${e(x.w)}</div>`}).join('')}${blank.repeat(it.length?2:4)}</div>`});
    if((DN[k]||{})[dep])b.push({h:`<p class="sumline">Note: ${e(DN[k][dep])}</p>`});b.push({k:'sub',h:`<h2 class="h3">Questions</h2>`},{h:`<div>${(Q[dep]||[]).map(q=>`<div class="qq"><b>${e(q)}</b><i></i></div>`).join('')}<div class="wl"><i></i><i></i></div></div>`});
    const ot=Object.keys(CAT).filter(c=>c!==dep&&tags[c]);if(ot.length||s.snote||bg)b.push({k:'sub',h:'<h2 class="h3">Other Departments</h2>'},{h:cols(ot.map(c=>({c,n:cap(c),h:items(c).map(n=>`<div class="it s">${e(n)}</div>`).join('')})).concat(bg?[{c:'Background',n:'Background',h:`<div class="it s">${e(bg)}</div>`}]:[],s.snote?[{n:'Scene Note',h:`<div class="it s">${e(s.snote)}</div>`}]:[]))});
    const bb=o.nyu&&botBox(k);if(bb)b.push({h:bb});
    b.push({k:'sub',h:'<h2 class="h3">Notes</h2>'},{h:'<div class="wl"><i></i></div>'})}});
  return {run:dep?`${dep} Breakdown`:'Scene Breakdown',foot:dep?`Scene Breakdown · ${dep.replace(/ (\w)/g,(m,a)=>' '+a.toUpperCase())}`:'Scene Breakdown',b,
   fill(p){const qs=p.querySelector('.qs'),rn=p.querySelector('.run span');if(qs&&rn)rn.textContent+=' · Scene '+qs.dataset.k;const nt=p.querySelector('.nt'),lim=916-(nt?nt.offsetHeight+10:0);if(nt)nt.remove();const w=p.querySelector('.pc>.wl:last-child');if(w)while(w.offsetTop+w.offsetHeight+27<=lim)w.insertAdjacentHTML('beforeend','<i></i>');if(nt){nt.classList.add('at');p.querySelector('.pc').appendChild(nt)}}}}
};
