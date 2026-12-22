const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FILM='Orchard Hours';
const D0=s=>new Date(s+'T12:00'),fm=(s,o)=>D0(s).toLocaleDateString('en-US',o),wd=s=>fm(s,{weekday:'short',month:'short',day:'numeric'}),md=s=>fm(s,{month:'short',day:'numeric'});
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const hd=(t,s,r)=>`<header class="hd"><div><h1>${e(t)}</h1><div class="s">${e(s)}</div></div><div class="r">${r}</div></header>`;
const bx='<i class="bx"></i>',bar=(t,i)=>({k:'bar',h:`<div class="bar">${e(t)}<span>${e(i||'')}</span></div>`}),sub=(t,i)=>({k:'sub',h:`<div class="sub"><b>${e(t)}</b><span>${e(i||'')}</span></div>`});
const ch=(c,L,st)=>({k:'ch',h:`<div class="ch ${c}"${st||''}>${L.map(x=>`<span>${e(x)}</span>`).join('')}</div>`});
const by=(L,f)=>{const m=new Map();L.forEach(x=>{const k=f(x);m.has(k)||m.set(k,[]);m.get(k).push(x)});return [...m]};

/* pages: blocks go down the page; a section's bar and group name come along onto the next page */
function lay(doc,opt){const host=document.getElementById('meas');const out=[];let pg,pc,bar='',sub='',ch='';
 const fresh=first=>{pg=document.createElement('section');pg.className='pg'+(opt.bw?' bw':'')+(opt.t==='#111111'?' ink':'')+'';pg.style.setProperty('--t',opt.t);pg.innerHTML='<div class="pc"></div>';pc=pg.firstChild;host.appendChild(pg);out.push(pg);if(!first)pc.insertAdjacentHTML('beforeend',`<div class="run"><span>${doc.run}</span><span>${FILM}</span></div>`)};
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


const D={
 // Everyone = the producer's master list by date; one person = their errands, by date, then by place
 todo(o){const T=TODO[o.when],now=T.now,me=o.who;const L=T.L.filter(x=>!me||x[5]===me);const late=x=>x[0]&&x[0]<now;
  const b=[{h:hd(me||'To Do',me?`To Do · ${FILM}`:FILM,`<b>${wd(now)}</b>`)}];
  const row=x=>({k:'row',h:`<div class="row td${me?' me':''}">${bx}<span>${x[1]}</span><span class="q">${x[2]}</span><span class="n">${e(x[3])}${x[6]?`<small>${e(x[6])}</small>`:''}</span>${me?`<span class="rr">${late(x)?'Was Due '+md(x[0]):''}</span>`:`<span>${e(x[4])}</span><span>${e(x[5]||'No One Yet')}</span>`}</div>`});
  const put=(t,R)=>{if(!R.length)return;b.push(bar(t));if(me)by(R,x=>x[4]||(x[1]==='Find'?'Already Have':'To Buy')).forEach(([p,r])=>b.push(sub(p,VEN[p]),...r.map(row)));else if(t==='Overdue')by(R,x=>x[0]).forEach(([d,r])=>b.push(sub(wd(d)),...r.map(row)));else b.push(...R.map(row))};
  put('Overdue',L.filter(late));by(L.filter(x=>x[0]>=now),x=>x[0]).forEach(([d,r])=>put(d===now?`Today · ${wd(d)}`:wd(d),r));put('No Date Yet',L.filter(x=>!x[0]));
  return {run:'To Do'+(me?' · '+me:''),date:wd(now)+', 2026',b}},
 // one block per place: what goes back there, then one line to sign
 returns(o){const me=o.who;const L=RET.map(([d,p,r])=>[d,p,r.filter(x=>!me||x[2]===me)]).filter(x=>x[2].length);const ds=L.map(x=>x[0]);
  const b=[{h:hd(me||'Returns',me?`Returns · ${FILM}`:FILM,`<b>${ds[0]===ds.at(-1)?md(ds[0]):md(ds[0])+' – '+md(ds.at(-1)).replace(/^\w+ /,md(ds[0]).slice(0,3)===md(ds.at(-1)).slice(0,3)?'':'$&')}</b>`)}];
  by(L,x=>x[0]).forEach(([d,P])=>{b.push(bar(`Return By ${wd(d)}`));P.forEach(([,p,r])=>b.push({k:'row',h:`<section class="stop"><div class="sub"><b>${e(p)}</b><span>${e(VEN[p])}</span></div>${r.map(x=>`<div class="row rt">${bx}<span class="q">${x[0]}</span><span class="n">${e(x[1])}${x[3]?`<small>Lost Or Damaged: ${e(x[3])}</small>`:''}</span><span>${me?'':e(x[2])}</span></div>`).join('')}<div class="sign"><span>Received By</span><span>Date</span></div></section>`}))});
  return {run:'Returns'+(me?' · '+me:''),b}},
 // the milestones on one line down the page: a black square for wrap, picture lock and the final screening, a diamond for a screening, a dot for work that's done, a ring for a step with no length yet
 miles(){const L=KEYD.map(([n,d])=>({n,d,big:1})).concat(STEPS.filter(s=>MS.has(s[0])).map(([n,,w,a,z])=>({n,w,d:z||a,open:!z,scr:/screening/i.test(n)}))).sort((a,b)=>a.d.localeCompare(b.d)||(b.big||0)-(a.big||0));
  const dd=(a,b)=>Math.round((D0(b)-D0(a))/864e5),H=L.map(x=>x.big?46:32),span=dd(L[0].d,L.at(-1).d)||1;const room=800-H.reduce((a,b)=>a+b,0);const G=L.length-1,min=Math.min(9,room/G),ex=Math.max(0,room-min*G);let y=0;
  const h=L.map((x,i)=>{if(i)y+=H[i-1]+min+ex*dd(L[i-1].d,x.d)/span;return `<div class="mi${x.big?' big':''}" style="top:${y.toFixed(1)}px"><span class="d">${wd(x.d)}</span><span class="m"><i class="${x.open?'o':x.scr&&!x.big?'v':''}"></i></span><span class="n">${e(x.n)}${x.open?'<small>Starts</small>':''}</span><span class="p">${e(x.w||'')}</span></div>`}).join('');
  return {run:'Post Milestones',b:[{h:hd('Post Milestones',FILM,`<b>${md(L[0].d)} – ${md(L.at(-1).d)}</b>2026 – 2027`)},{h:`<div class="ml" style="height:${Math.ceil(y+H.at(-1))}px">${h}</div>`}]}},
 hand(){const n=DRV.length,st=` style="--n:${n}"`;const b=[{h:hd('Editor Hand-Off',FILM,`<b>${n} Drives</b>${CARDS.length} Cards`)},
   {h:`<dl class="facts">${SPEC.map(([l,v])=>`<dt>${l}</dt><dd>${e(v)}</dd>`).join('')}</dl>`},
   bar('Drives'),ch('dv',['','Drive','Who Has It','Where','Last Checked']),...DRV.map(d=>({k:'row',h:`<div class="row dv">${bx}<b>${e(d[0])}</b><span>${e(d[1])}</span><span>${e(d[2])}</span><span>${e(d[3])}</span></div>`})),
   bar('Reports'),ch('rp',['','Report','Covers','Sent']),...REPS.map(r=>({k:'row',h:`<div class="row rp">${bx}<b>${r[0]}</b><span>${r[1]}</span>${r[2]?`<span>${r[2]}</span>`:'<span class="no">Not Sent Yet</span>'}</div>`})),
   bar('Cards'),ch('cd',['','Card','From','Shot On',...DRV.map(d=>d[0])],st),...CARDS.map(c=>({k:'row',h:`<div class="row cd"${st}>${bx}<b>${c[0]}</b><span>${c[2]}</span><span>Day ${c[1]}</span>${DRV.map((_,i)=>c[3+i]?'<span>Copied</span>':'<span class="no">Not Copied</span>').join('')}</div>`}))];
  return {run:'Editor Hand-Off',date:'Thu, Dec 24, 2026',b}}
};
