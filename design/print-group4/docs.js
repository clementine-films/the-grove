const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FILM='Orchard Hours';
/* separate things print as a list, one for each line typed */
const list=s=>`<ul class="li">${String(s).split('\n').filter(x=>x.trim()).map(x=>`<li>${e(x.trim())}</li>`).join('')}</ul>`;
const plur=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const D0=s=>new Date(s+'T12:00'),fm=(s,o)=>D0(s).toLocaleDateString('en-US',o),wd=s=>fm(s,{weekday:'short',month:'short',day:'numeric'}),md=s=>fm(s,{month:'short',day:'numeric'});
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const hd=(t,s,r)=>`<header class="hd"><div><h1>${e(t)}</h1><div class="s">${e(s)}</div></div><div class="r">${r}</div></header>`;
const bx='<i class="bx"></i>',bar=(t,i)=>({k:'bar',h:`<div class="bar">${e(t)}<span>${e(i||'')}</span></div>`}),sub=(t,i)=>({k:'sub',h:`<div class="sub"><b>${e(t)}</b><span>${e(i||'')}</span></div>`});
const ch=(c,L,st)=>({k:'ch',h:`<div class="ch ${c}"${st||''}>${L.map(x=>`<span>${e(x)}</span>`).join('')}</div>`});
const by=(L,f)=>{const m=new Map();L.forEach(x=>{const k=f(x);m.has(k)||m.set(k,[]);m.get(k).push(x)});return [...m]};

/* pages: blocks go down the page; a section's bar and group name come along onto the next page */
function lay(doc,opt){const host=document.getElementById('meas');const out=[];let pg,pc,bar='',sub='',ch='';
 const fresh=first=>{pg=document.createElement('section');pg.className='pg'+(doc.land?' land':'')+(opt.bw?' bw':'')+(opt.t==='#111111'?' ink':'')+'';pg.style.setProperty('--t',opt.t);pg.innerHTML='<div class="pc"></div>';pc=pg.firstChild;host.appendChild(pg);out.push(pg);if(!first)pc.insertAdjacentHTML('beforeend',`<div class="run"><span>${doc.run}</span><span>${FILM}</span></div>`)};
 const H=()=>pc.lastElementChild?pc.lastElementChild.offsetTop+pc.lastElementChild.offsetHeight:0;
 const add=h=>{pc.insertAdjacentHTML('beforeend',h);return pc.lastElementChild};
 fresh(true);
 doc.b.forEach((b,i)=>{if(b.k==='page'){fresh(!b.run);bar=sub=ch='';return}
  // a heading needs its next rows with it
  let need=0,x=i;const test=[];do{test.push(doc.b[x]);x++}while(x<doc.b.length&&['bar','sub','ch'].includes(doc.b[x-1].k));
  const n0=pc.children.length;test.forEach(z=>add(z.h));const over=H()>(doc.land?678:918);while(pc.children.length>n0)pc.lastElementChild.remove();
  if(b.k==='bar'){bar=b.h;sub=ch=''}
  if(over&&!(n0<1)){fresh(false);if(b.k!=='bar'&&bar){const z=add(bar);z.firstChild.textContent+=' · Continued'}
   if(b.k!=='bar'&&b.k!=='ch'&&ch)add(ch);if((b.k==='row')&&sub){const z=add(sub);z.firstChild.textContent+=' · Continued'}}
  if(b.k==='sub')sub=b.h;if(b.k==='ch')ch=b.h;if(b.k==='end')sub='';
  add(b.h)});
 out.forEach((p,i)=>{if(doc.fill)doc.fill(p);p.insertAdjacentHTML('beforeend',`<footer class="pf">${opt.mark?'<span class="mk">Clementine Films • The Grove</span>':''}<span class="nm">${FILM} · ${doc.foot||doc.run}</span><span>${doc.date||'Mon, Dec 21, 2026'}</span><span>Page ${i+1} of ${out.length}</span></footer>`);p.remove()});
 return out}



const day=s=>wd(s).replace(/, /,', '),rng=(a,z)=>!z||a===z?md(a):fm(a,{month:'short'})===fm(z,{month:'short'})?`${md(a)} to ${D0(z).getDate()}`:`${md(a)} to ${md(z)}`;
const num=s=>+String(s).replace(/[^\d.]/g,'')||0;
/* what to say: the first sentence is the line to remember, the rest is the detail behind it */
const lead=s=>{const m=String(s).trim().match(/^(.{12,}?[.!?])\s+(.+)$/s);return `<div class="ld"><p>${e(m?m[1]:s)}</p>${m?`<span>${e(m[2])}</span>`:''}</div>`};
const mins=t=>{const [,h,m,p]=t.match(/(\d+):(\d+) (\w)/);return (h%12+(p==='P'?12:0))*60+ +m};
/* one screening day in time order: arrive, screening, Q&A, and anything that clashes, with what it clashes with */
function dayRows(S,d){const R=[];
 S.slots.filter(x=>x[0]===d).forEach(x=>{if(x[3])R.push([x[3],'Arrival',x[2]]);R.push([x[1],'Screening',x[2],1]);if(x[4])R.push([x[4][0],'Post-Screening Q&A',x[4][1]])});
 S.clash.filter(c=>c[0]===d).forEach(c=>{const s=S.slots.filter(x=>x[0]===d).sort((a,z)=>Math.abs(mins(a[1])-mins(c[1]))-Math.abs(mins(z[1])-mins(c[1])))[0];R.push([c[1],c[2],s?`Schedule Conflict: ${s[3]?`${s[3]} arrival, `:''}${s[1]} screening`:''])});
 // a booking joins the day only when it falls between arrival and the end of the Q&A
 S.ev.filter(c=>c[0]===d).forEach(c=>{const t=mins(c[1]);S.slots.filter(x=>x[0]===d&&t>=mins(x[3]||x[1])&&t<=mins(x[4]?x[4][0]:x[1])).forEach(s=>R.push([c[1],c[2],`Schedule Conflict: ${s[1]} screening${s[4]?`, ${s[4][0]} Q&A`:''}`]))});
 return R.sort((a,z)=>mins(a[0])-mins(z[0])).map(r=>`<div class="it${r[3]?' big':''}"><b>${e(r[0])}</b><div><b>${e(r[1])}</b>${r[2]?`<span>${e(r[2])}</span>`:''}</div></div>`).join('')}
const RD={A:['Round A','Top tier'],B:['Round B','Entered alongside Round A'],C:['Round C','Only if Rounds A and B say no']};
/* the three kinds of conflict, worked out from the targets themselves */
function conflicts(T){const O=[],n=x=>`<b>${e(x[1])}</b>`,L=T.filter(x=>x[0]!=='C');
 L.forEach(x=>{const lvl=x[8].pre;if(!lvl)return;const p=L.filter(y=>y!==x&&y[5]&&x[5]&&y[5]<x[5]);if(p.length)O.push(['Premiere Eligibility',`${n(x)} asks for the ${lvl} premiere. Playing ${p.map(y=>`${n(y)} first, on ${md(y[5])},`).join(' or ')} would use it up.`])});
 // festivals whose days touch are one line, however many there are
 const K=[];L.filter(x=>x[5]).sort((x,y)=>x[5].localeCompare(y[5])).forEach(x=>{const c=K[K.length-1],end=x[6]||x[5];if(c&&x[5]<=c.end){c.L.push(x);if(end>c.end)c.end=end}else K.push({L:[x],end})});
 K.filter(c=>c.L.length>1).forEach(c=>{const N=c.L.map(x=>`${n(x)} (${rng(x[5],x[6])})`);O.push(['Overlapping Dates',`${N.slice(0,-1).join(', ')} and ${N[N.length-1]} share some of the same days.`])});
 T.filter(x=>x[0]==='C'&&x[3]).forEach(x=>{const p=L.filter(y=>y[4]&&y[4]>x[3]);if(p.length)O.push(['Late Notification',`${n(x)} closes ${md(x[3])}, before ${p.length<3?p.map(y=>`${n(y)} notifies on ${md(y[4])}`).join(' and '):`${p.length} Round A and B festivals notify. The last is ${(z=>`${n(z)}, on ${md(z[4])}`)(p.slice().sort((a,b)=>b[4].localeCompare(a[4]))[0])}`}.`])});
 return O}
/* underline what differs from the most common requirement; with no single most common one, underline the difference in all of them */
const toks=s=>s.toLowerCase().match(/\d[\d.]*\w*(?:\s×\s\d+)*(?:[ -][a-z]+)?|[^\s,]+/g)||[];
function differ(V){const G=by(V.filter(x=>x&&x!=='*'),x=>x.toLowerCase()).map(([k,L])=>[k,L.length]);if(G.length<2)return e;
 const m=Math.max(...G.map(g=>g[1])),top=G.filter(g=>g[1]===m),ref=top.length===1?top[0][0]:'',base=ref?toks(ref):toks(G[0][0]).filter(t=>G.every(g=>toks(g[0]).includes(t)));
 const u=s=>`<u>${e(s)}</u>`;
 return v=>{if(v.toLowerCase()===ref)return e(v);let hit=false;
  const h=v.split(', ').map(p=>{const d=toks(p).filter(t=>!base.includes(t));if(!d.length)return e(p);hit=true;if(d.some(t=>!/^\d/.test(t)))return u(p);
   return p.replace(/\d[\d.]*\w*(?:\s×\s\d+)*(?:[ -][a-z]+)?|[^\d]+|\d/gi,t=>d.includes(t.toLowerCase())?u(t):e(t))}).join(', ');
  return hit?h:u(v)}}
const D={
 fest(){const P=FP,b=[],T=P.T,C=conflicts(T),AB=T.filter(x=>x[0]!=='C'),RC=T.filter(x=>x[0]==='C'),sum=L=>L.reduce((s,x)=>s+num(x[7]),0),np=T.filter(x=>!x[7]).length;
  b.push({h:hd('Festival Plan',FILM,`<b>${plur(T.length,'Festival')}</b>Picture Lock ${wd(P.lock)}`)},
   {h:`<div class="f5"><div><span>Next Deadline</span>${(N=>N.length?`${wd(N[0][3])}<small>${N.filter(x=>x[3]===N[0][3]).map(x=>e(x[1])).join(', ')}</small>`:'None')(T.filter(x=>!x[8].ent&&x[3]>=P.now).sort((a,z)=>a[3].localeCompare(z[3])))}</div><div><span>Entry Fees, Rounds A and B</span>$${sum(AB)}${np?`<small>${plur(np,'fee')} not posted</small>`:''}</div><div><span>Round C, if Needed</span>$${sum(RC)} more</div><div><span>Planned Online Release</span>${wd(P.online)}, ${P.online.slice(0,4)}</div></div>`});
  if(C.length)C.forEach((c,i)=>b.push({k:'row',h:`<section class="cfl${i?'':' a'}${i===C.length-1?' z':''}">${i?'':'<h2>Conflicts to Settle</h2>'}<div><b>${c[0]}</b><span>${c[1]}</span></div></section>`}));
  b.push({k:'ch',h:'<div class="fg fh"><span></span><span>Deadline</span><span>Festival</span><span>Notification</span><span>Festival Dates</span><span class="f">Fee</span></div>'});
  for(const r of 'ABC'){const L=T.filter(x=>x[0]===r).sort((a,z)=>a[3].localeCompare(z[3]));L.forEach((x,i)=>{const o=x[8];b.push({k:'row',h:`<div class="fg fr${i?'':' a'}${i===L.length-1?' z':''}"><h3>${i?'':`${RD[r][0]}<small>${RD[r][1]}</small>`}</h3><div class="d">${o.ent?`Entered<small>${md(o.ent)}</small>`:`${x[3]?md(x[3]):'Not posted'}${o.ref?'<small>Last year’s</small>':''}`}</div><div><b>${e(x[1])}</b><small>${e(x[2])}</small>${o.why?`<small>${e(o.why)}</small>`:''}</div><div>${x[4]?md(x[4]):'Not posted'}</div><div>${rng(x[5],x[6])}${x[5].slice(0,4)>P.now.slice(0,4)?`<small>${x[5].slice(0,4)}</small>`:''}</div><div class="f">${x[7]?e(x[7]==='Free'?'No fee':x[7]):'Not posted'}</div></div>`})})}
  if(P.out.length)b.push({h:`<div class="out"><b>No longer entering:</b> ${P.out.map(x=>`${e(x[0])} (${e(x[1][0].toLowerCase()+x[1].slice(1))})`).join(', ')}.</div>`});
  return {run:'Festival Plan',date:wd(P.now)+', 2027',b}},

 screen(){const S=SP,b=[];
  b.push({h:hd('Screening Plan',FILM,`<b class="fn">${e(S.f)}</b>${e(S.city)}, ${rng(S.fs,S.fe)}`)});
  if(S.label)b.push({h:`<div class="prm">${/^world/i.test(S.label)?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.4" ry="10"/><path d="M2 12h20M3.6 6.8h16.8M3.6 17.2h16.8"/></svg>':''}${e(S.label)}</div>`});
  [...new Set([...S.slots,...S.clash].map(x=>x[0]))].sort().forEach((d,i)=>b.push({k:'row',h:`<div class="js a dy${i||S.label?'':' top'}"><h3>${wd(d)}</h3><div>${dayRows(S,d)}</div></div>`}));
  // three areas across: travel, where you're staying, meals and events; more of one kind stack in its area
  const bk=S.book.filter(a=>a.length);const cov=S.cov?`<div class="cov"><b>Covered Expenses</b>${list(S.cov)}</div>`:'';if(bk.length||cov)b.push({k:'row',h:`<div class="js a z"><div><h3>${bk.length?'Bookings':''}</h3>${cov}</div><div class="bk">${bk.map(a=>`<div>${a.map(x=>`<section><b>${e(x[0])}</b>${x[1]?` <span>(${e(x[1])})</span>`:''}${x.slice(2).map(t=>`<p${/^(Check-in|Check-out|Confirmation):/i.test(t)?' class="sm"':''}>${e(t)}</p>`).join('')}</section>`).join('')}</div>`).join('')}</div></div>`});
  // what else is on: two lists side by side, row by row so a long one carries onto the next page
  const two=[['Screenings to Attend',S.see],['Events to Consider',S.go]].filter(x=>x[1].length).map(([t,L])=>[t,L.slice().sort((p,q)=>p[0].localeCompare(q[0])||mins(p[1])-mins(q[1]))]);
  for(let i=0,n=Math.max(0,...two.map(x=>x[1].length));i<n;i++)b.push({k:'row',h:`<div class="tw${i?'':' a'}">${two.map(([t,L])=>{const x=L[i];return `<section>${i?'':`<h3>${t}</h3>`}${x?`<div class="on"><span>${i&&L[i-1][0]===x[0]?'':`<b>${wd(x[0])}</b>`}</span><span>${e(x[1])}</span><div><b>${e(x[2])}</b>${x[3]?`<span>${e(x[3])}</span>`:''}</div></div>`:''}</section>`}).join('')}</div>`});
  if(S.talk.length||S.qa.length||S.emb){b.push({k:'page',run:1});if(S.talk.length)b.push(...S.talk.map((t,i)=>({k:'row',h:`<div class="say${i?'':' a'}${i===S.talk.length-1?' z':''}">${i?'<span></span>':'<h2 class="tkh">Talking Points</h2>'}${lead(t)}</div>`})));
   if(S.emb)b.push({h:`<section class="emb"><h3>Don’t Share Until ${wd(S.emb)}</h3><p>The festival asks the team to keep this news private until then, even if someone asks in the Q&amp;A:</p>${list(S.embT)}</section>`});
   if(S.qa.length)b.push({h:`<h2 class="tkh${S.talk.length||S.emb?' qh':''}">Anticipated Questions</h2>`},...S.qa.map(q=>({k:'row',h:`<div class="say q"><b>${e(q[0])}</b>${lead(q[1])}</div>`})))}
  return {run:`Screening Plan, ${S.f}`,date:wd('2027-08-30')+', 2027',b}},

 deliv(o){const n=+o.n,b=[],all=DL.R.map((r,i)=>[...r,i]).slice(0,n).sort((a,z)=>a[1].localeCompare(z[1])),first=all[0],up=all.filter(r=>r[1]>=FP.now),yr=s=>s.slice(0,4)===FP.now.slice(0,4)?'':`, ${s.slice(0,4)}`;
  b.push({h:hd('Delivery Requirements',FILM,n===1?`<b>${e(first[0])}</b>Due ${wd(first[1])}${yr(first[1])}`:`<b>${n} Recipients</b>${up.length?`Next Delivery Due:<br>${wd(up[0][1])}${yr(up[0][1])} - ${up.filter(r=>r[1]===up[0][1]).map(r=>e(r[0])).join(', ')}`:''}`)});
  const per=n>4?6:4,land=n>4;for(let s=0;s<n;s+=per){const R=all.slice(s,s+per);if(s)b.push({k:'page'});
   const c=`--c:${n===1?'230px minmax(0,1fr)':`${land?140:152}px repeat(${R.length},minmax(0,1fr))`}`;
   b.push({k:'ch',h:`<div class="dt dth" style="${c}">${n===1?'<span><b>Deliverable</b></span><span><b>Specification</b></span>':'<span><b>Deliverable</b></span>'+R.map(r=>`<span><b>${e(r[0])}</b><small>Due ${md(r[1])}${yr(r[1])}</small></span>`).join('')}</div>`});
   DL.G.forEach(([g,I])=>{const L=I.filter(x=>R.some(r=>x[1][r[2]]));L.forEach(([it,v],i)=>{const mark=differ(all.map(r=>v[r[2]]));
     b.push({k:'row',h:`${i?'':`<div class="dt dtg" style="${c}"><span>${g}</span></div>`}<div class="dt dtr" style="${c}"><span><b>${e(it)}</b></span>${R.map(r=>{const x=v[r[2]];return `<span>${x==='*'?'Required':x?mark(x):'—'}</span>`}).join('')}</div>`})})})}
  return {land,run:'Delivery Requirements',date:wd(FP.now)+', 2027',b}}
};
