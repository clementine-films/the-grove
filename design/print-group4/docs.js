const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FILM='Orchard Hours';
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
/* what each round means, in words */
const RD={A:['Round A','Top tier'],B:['Round B','Entered alongside Round A'],C:['Round C','Only if Rounds A and B say no']};
/* the three kinds of conflict, worked out from the targets themselves */
function conflicts(T){const O=[],n=x=>`<b>${e(x[1])}</b>`,L=T.filter(x=>x[0]!=='C');
 L.forEach(x=>{const lvl=x[8].pre;if(!lvl)return;const p=L.filter(y=>y!==x&&y[5]&&x[5]&&y[5]<x[5]);if(p.length)O.push(['Premiere',`${n(x)} asks for the ${lvl} premiere. Playing ${p.map(y=>`${n(y)} first, on ${md(y[5])},`).join(' or ')} would use it up.`])});
 // festivals whose days touch are one line, however many there are
 const K=[];L.filter(x=>x[5]).sort((x,y)=>x[5].localeCompare(y[5])).forEach(x=>{const c=K[K.length-1],end=x[6]||x[5];if(c&&x[5]<=c.end){c.L.push(x);if(end>c.end)c.end=end}else K.push({L:[x],end})});
 K.filter(c=>c.L.length>1).forEach(c=>{const N=c.L.map(x=>`${n(x)} (${rng(x[5],x[6])})`);O.push(['Dates Overlap',`${N.slice(0,-1).join(', ')} and ${N[N.length-1]} share some of the same days.`])});
 T.filter(x=>x[0]==='C'&&x[3]).forEach(x=>{const p=L.filter(y=>y[4]&&y[4]>x[3]);if(p.length)O.push(['Answer Comes Late',`${n(x)} closes ${md(x[3])}, before ${p.length<3?p.map(y=>`${n(y)} answers on ${md(y[4])}`).join(' and '):`${p.length} Round A and B festivals answer. The last is ${(z=>`${n(z)}, on ${md(z[4])}`)(p.slice().sort((a,b)=>b[4].localeCompare(a[4]))[0])}`}.`])});
 return O}
const D={
 fest(){const P=FP,b=[],T=P.T,C=conflicts(T),AB=T.filter(x=>x[0]!=='C'),RC=T.filter(x=>x[0]==='C'),sum=L=>L.reduce((s,x)=>s+num(x[7]),0),np=T.filter(x=>!x[7]).length;
  b.push({h:hd('Festival Plan',FILM,`<b>${plur(T.length,'Festival')}</b>Picture Lock ${wd(P.lock)}`)},
   {h:`<div class="f5"><div><span>Next Deadline</span>${wd(T.filter(x=>!x[8].ent&&x[3]>=P.now).map(x=>x[3]).sort()[0])}</div><div><span>Entry Fees, Rounds A And B</span>$${sum(AB)}${np?`<small>${plur(np,'fee')} not posted</small>`:''}</div><div><span>Round C, If Needed</span>$${sum(RC)} more</div><div><span>Goes Online</span>${wd(P.online)}, ${P.online.slice(0,4)}</div></div>`});
  if(C.length)C.forEach((c,i)=>b.push({k:'row',h:`<section class="cfl${i?'':' a'}${i===C.length-1?' z':''}">${i?'':'<h2>Conflicts To Settle</h2>'}<div><b>${c[0]}</b><span>${c[1]}</span></div></section>`}));
  b.push({k:'ch',h:'<div class="fg fh"><span></span><span>Deadline</span><span>Festival</span><span>Answer By</span><span>Festival Dates</span><span class="f">Fee</span></div>'});
  for(const r of 'ABC'){const L=T.filter(x=>x[0]===r).sort((a,z)=>a[3].localeCompare(z[3]));L.forEach((x,i)=>{const o=x[8];b.push({k:'row',h:`<div class="fg fr${i?'':' a'}${i===L.length-1?' z':''}"><h3>${i?'':`${RD[r][0]}<small>${RD[r][1]}</small>`}</h3><div class="d">${o.ent?`Entered<small>${md(o.ent)}</small>`:`${x[3]?md(x[3]):'Not posted'}${o.ref?'<small>Last year’s</small>':''}`}</div><div><b>${e(x[1])}</b><small>${e(x[2])}</small>${o.why?`<small>${e(o.why)}</small>`:''}</div><div>${x[4]?md(x[4]):'Not posted'}</div><div>${rng(x[5],x[6])}${x[5].slice(0,4)>P.now.slice(0,4)?`<small>${x[5].slice(0,4)}</small>`:''}</div><div class="f">${x[7]?e(x[7]==='Free'?'No fee':x[7]):'Not posted'}</div></div>`})})}
  if(P.out.length)b.push({h:`<div class="out"><b>No longer entering:</b> ${P.out.map(x=>`${e(x[0])} (${e(x[1][0].toLowerCase()+x[1].slice(1))})`).join(', ')}.</div>`});
  return {run:'Festival Plan',date:wd(P.now)+', 2027',b}},

 screen(){const S=SP,b=[];
  b.push({h:hd('Screening Plan',FILM,`<b>${e(S.f)}</b>${e(S.city)}, ${rng(S.fs,S.fe)}`)});
  if(S.label)b.push({h:`<div class="prm">${e(S.label)}</div>`});
  b.push({h:`<div class="sw${S.clash?'':' one'}${S.label?'':' top'}"><div>${S.slots.map(x=>`<div class="sr"><b>${wd(x[0])}</b><b>${e(x[1])}</b><span class="v">${e(x[2])}</span></div>`).join('')}</div>${S.clash?`<section class="cla"><h3>Clashing Events</h3>${e(S.clash)}</section>`:''}</div>`});
  if(S.emb)b.push({h:`<section class="emb"><h3>Don’t Announce Before ${wd(S.emb)}</h3>${e(S.embT)}</section>`});
  S.book.forEach((x,i)=>b.push({k:'row',h:`<div class="js${i?'':' a'}${i===S.book.length-1?' z':''}"><h3>${i?'':'Bookings'}</h3><div>${i?'':'<div class="bk bkh"><span></span><span>Confirmation</span><span>If You Cancel</span></div>'}<div class="bk"><b>${e(x[0])}</b><span>${e(x[1])}</span><span>${e(x[2])}</span></div></div></div>`}));
  if(S.cov)b.push({h:`<div class="js a"><h3>The Festival Covers</h3><p>${e(S.cov)}</p></div>`});
  if(S.talk.length||S.qa.length){b.push({k:'page',run:1});if(S.talk.length)b.push({h:'<h2 class="tkh">Talking Points</h2>'},...S.talk.map(t=>({k:'row',h:`<p class="tk">${e(t)}</p>`})));
   if(S.qa.length)b.push({h:`<h2 class="tkh${S.talk.length?' qh':''}">Questions To Expect</h2>`},...S.qa.map(q=>({k:'row',h:`<div class="qa"><b>${e(q[0])}</b><p>${e(q[1])}</p></div>`})))}
  return {run:`Screening Plan, ${S.f}`,date:wd('2027-08-30')+', 2027',b}},

 deliv(o){const n=+o.n,b=[],all=DL.R.map((r,i)=>[...r,i]).slice(0,n).sort((a,z)=>a[1].localeCompare(z[1])),first=all[0];
  b.push({h:hd('Delivery Requirements',FILM,n===1?`<b>${e(first[0])}</b>Due ${wd(first[1])}`:`<b>${n} Recipients</b>First Due ${wd(first[1])}`)});
  const per=n>4?6:4,land=n>4;for(let s=0;s<n;s+=per){const R=all.slice(s,s+per);if(s)b.push({k:'page'});
   const c=`--c:${n===1?'230px minmax(0,1fr)':`${land?140:152}px repeat(${R.length},minmax(0,1fr))`}`;
   b.push({k:'ch',h:`<div class="dt dth" style="${c}">${n===1?'<span><b>Item</b></span><span><b>Requirement</b></span>':'<span></span>'+R.map(r=>`<span><b>${e(r[0])}</b><small>Due ${md(r[1])}</small></span>`).join('')}</div>`});
   DL.G.forEach(([g,I])=>{const L=I.filter(x=>R.some(r=>x[1][r[2]]));L.forEach(([it,v],i)=>{const sp=new Set(all.map(r=>v[r[2]]).filter(x=>x&&x!=='*').map(x=>x.toLowerCase()));
     b.push({k:'row',h:`${i?'':`<div class="dtg">${g}</div>`}<div class="dt dtr" style="${c}"><span><b>${e(it)}</b>${sp.size>1?'<small>Requirements Differ</small>':''}</span>${R.map(r=>{const x=v[r[2]];return `<span>${x==='*'?'Required':x?e(x):'—'}</span>`}).join('')}</div>`})})})}
  return {land,run:'Delivery Requirements',date:wd(FP.now)+', 2027',b}}
};
