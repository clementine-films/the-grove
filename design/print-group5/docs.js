const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let FILM='Orchard Hours';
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
 const fresh=first=>{pg=document.createElement('section');pg.className='pg'+(doc.land?' land':'')+(opt.bw?' bw':'')+(opt.t==='#111111'?' ink':'')+'';pg.style.setProperty('--t',opt.t);pg.innerHTML='<div class="pc"></div>';pc=pg.firstChild;host.appendChild(pg);out.push(pg);if(!first)pc.insertAdjacentHTML('beforeend',`<div class="run"><span>${doc.who?`${doc.run}, ${doc.who[doc.wi||0]}`:doc.run}</span><span>${FILM}</span></div>`);pg.dataset.w=doc.wi||0};
 const H=()=>pc.lastElementChild?pc.lastElementChild.offsetTop+pc.lastElementChild.offsetHeight:0;
 const add=h=>{pc.insertAdjacentHTML('beforeend',h);return pc.lastElementChild};
 fresh(true);
 doc.b.forEach((b,i)=>{if(b.k==='page'){if(b.wi!=null)doc.wi=b.wi;fresh(!b.run);bar=sub=ch='';return}
  // a heading needs its next rows with it
  let need=0,x=i;const test=[];do{test.push(doc.b[x]);x++}while(x<doc.b.length&&['bar','sub','ch'].includes(doc.b[x-1].k));
  const n0=pc.children.length;test.forEach(z=>add(z.h));const over=H()>(doc.land?678:918);while(pc.children.length>n0)pc.lastElementChild.remove();
  if(b.k==='bar'){bar=b.h;sub=ch=''}
  const moved=over&&!(n0<1);if(moved){fresh(false);if(b.k!=='bar'&&bar){const z=add(bar);z.firstChild.textContent+=' · Continued'}
   if(!['bar','ch','free'].includes(b.k)&&ch)add(ch);if((b.k==='row')&&sub){const z=add(sub);z.firstChild.textContent+=' · Continued'}}
  if(b.k==='sub')sub=b.h;if(b.k==='ch')ch=b.h;if(b.k==='end')sub='';
  add(moved&&b.cont?b.cont:b.h)});
 out.forEach((p,i)=>{if(doc.fill)doc.fill(p);p.insertAdjacentHTML('beforeend',`<footer class="pf">${opt.mark?'<span class="mk">Clementine Films • The Grove</span>':''}<span class="nm">${FILM} · ${doc.who?`${doc.run}, ${doc.who[p.dataset.w]}`:doc.run}</span><span>${doc.date||'Mon, Dec 21, 2026'}</span><span>Page ${i+1} of ${out.length}</span></footer>`);p.remove()});
 return out}




const cap=s=>String(s).replace(/(^|[\s(/–-])([a-zà-ÿ])/g,(m,a,b)=>a+b.toUpperCase());
const deptN=cap;
const order=(a,b)=>parseInt(a)-parseInt(b)||String(a).localeCompare(b);
const setN=sc=>SC[sc]?SC[sc].set:'';
const D={
 /* ADR: one session a page. Who it's for, then where and when, then the lines, by scene, each with room to write */
 adr(o){const b=[];const L=ADR.map((x,i)=>[x,i]).filter(([x,i])=>o.who===''||String(i)===o.who);
  L.forEach(([x],n)=>{if(n)b.push({k:'page',wi:n});
   b.push({h:hd('ADR List',FILM,`<b class="fn">${e(x.who)}</b><span class="as">as ${e(x.as)}</span>`)});
   b.push({h:`<div class="ses"><div><span>Recording Session</span>${x.d?`<b>${wd(x.d)}</b><p>${e(x.t)}</p>`:'<i></i>'}</div><div><span>Where</span>${x.at?`<p>${e(x.at)}</p>`:'<i></i>'}</div><div><span>Recorded By</span>${x.by?`<p>${e(x.by)}</p>`:'<i></i>'}</div></div>`});
   by(x.L.slice().sort((p,q)=>order(p.sc,q.sc)),l=>l.sc).forEach(([sc,R])=>R.forEach((l,i)=>{
    const h=(a,c)=>`<div class="al${a?' a':''}"><h3>${a?`Scene ${e(sc)}<small>${e(setN(sc))}${c?', Continued':''}</small>`:''}</h3><div><q>${e(l.l)}</q><div class="wy"><span><b>Why:</b> ${e(l.why)}</span><span><b>In the Cut:</b> ${e(l.at)}</span></div><div class="gt"><span>Good Take</span><span>Notes</span></div></div></div>`;
    b.push({k:'row',h:h(!i),cont:h(1,i)})}))});
  return {run:'ADR List',who:L.map(([x])=>x.who),date:'Mon, Mar 8, 2027',b}},

 /* Elements List: the snapshot first (all departments), then each department's elements, A to Z */
 els(o){const b=[],scs=Object.keys(SC).sort(order),all=EL.map(x=>({...x,sc:scs.filter(k=>SC[k].els.includes(x.id))})).map(x=>({...x,days:[...new Set(x.sc.map(k=>SC[k].day).filter(Boolean))].sort((p,q)=>p-q)}));
  const cats=CATS.filter(c=>all.some(x=>x.cat===c[0])).filter(c=>!o.dep||c[0]===o.dep),ds=Object.keys(DAYS).map(Number),dl=n=>`<b>Day ${n}</b> ${wd(DAYS[n])}`;
  const of=c=>all.filter(x=>x.cat===c).sort((p,q)=>p.n.localeCompare(q.n)),yr=n=>DAYS[n].slice(0,4),shoot=`${md(DAYS[ds[0]])}${yr(ds[0])===yr(ds.at(-1))?'':', '+yr(ds[0])} to ${md(DAYS[ds.at(-1)])}, ${DAYS[ds.at(-1)].slice(0,4)}`;
  b.push({h:hd('Elements List',FILM,o.dep?`<b class="fn">${e(deptN(o.dep))}</b>Shooting ${shoot}`:`<b>All Departments</b>Shooting ${shoot}`)});
  if(!o.dep){
   for(let s=0;s<ds.length;s+=8){const R=ds.slice(s,s+8);const c=`--c:190px 74px repeat(${ds.length>8?8:R.length},minmax(0,1fr))`;
    const cell=L=>R.map(d=>`<span>${L.filter(x=>x.days.includes(d)).length||''}</span>`).join('');
    const tt=cats.length>10?' tt':'';b.push({k:'ch',h:`<div class="snp${s?' nx':''}${tt}">${s?'':'<h2>Across the Production</h2>'}<div class="sg sh1" style="${c}"><span></span><span></span><span style="grid-column:span ${R.length}">Elements Working Each Shoot Day</span></div><div class="sg shd" style="${c}"><span>Department</span><span>${s?'':'Elements'}</span>${R.map(d=>`<span>Day ${d}<small>${md(DAYS[d])}</small></span>`).join('')}</div></div>`});
    cats.forEach(([k])=>b.push({k:'row',h:`<div class="sg${tt}" style="${c}"><b>${e(deptN(k))}</b><span>${s?'':of(k).length}</span>${cell(of(k))}</div>`}));
    b.push({k:'row',h:`<div class="sg tot${tt}" style="${c}"><b>All Departments</b><span>${s?'':all.length}</span>${cell(all)}</div>`})}
   const m=all.filter(x=>x.days.length>1).sort((p,q)=>q.days.length-p.days.length||p.n.localeCompare(q.n)).slice(0,8),z=all.filter(x=>x.sc.length&&!x.days.length||!x.sc.length);
   const days=x=>`Days ${x.days.slice(0,-1).join(', ')} and ${x.days.at(-1)}`,none=x=>x.sc.length?`Scene${x.sc.length>1?'s':''} ${x.sc.join(', ')}`:'Not in a scene yet';
   // the busiest elements run two across, down each column; what has no shoot day sits beside them
   const h=Math.ceil(m.length/2),n=Math.max(h,Math.min(4,z.length)),more=z.length>4?z.length-3:0,it=(x,f)=>x?`<div class="sn2"><b>${e(x.n)}</b><span>${e(deptN(x.cat))}, ${e(f(x))}</span></div>`:'<i></i>';
   if(n){const HD=()=>`<div class="s3 a sna">${m.length?`<h3 class="w2">Working the Most Shoot Days</h3>`:''}${z.length?`<h3>No Shoot Day Yet</h3>`:''}</div>`;
    for(let i=0;i<n;i++){const w=`<div class="s3">${m.length?it(m[i],days)+(i<h?it(m[h+i],days):'<i></i>'):''}${more&&i===3?`<div class="sn2"><b>${more} More</b><span>Marked in red in the list</span></div>`:i<4?it(z[i],none):'<i></i>'}</div>`;b.push({k:'free',h:(i?'':HD())+w,cont:HD()+w})}}
   b.push({k:'page',run:1})}
  cats.forEach(([k,col])=>{const L=of(k);
   if(!o.dep)b.push({k:'bar',h:`<div class="dpt"><b>${e(deptN(k))}</b><i style="background:${col}"></i><span>${plur(L.length,'Element')}</span></div>`});
   L.forEach(x=>{const nm=c=>`<div class="en"><b>${e(x.n)}${c?' <em>Continued</em>':''}</b>${c?'':`${x.all?`<p>${e(x.all)}</p>`:''}${one?`<p>${lab}: ${e(one)}</p>`:''}${(x.f||[]).map(f=>`<p>${e(f[0])}: ${e(f[1])}</p>`).join('')}${x.go?`<p>Goes with: ${x.go.map(e).join(', ')}</p>`:''}`}</div>`;
    const U=x.use||{},who=sc=>(U[sc]||[])[0]||'',one=x.sc.length>0&&who(x.sc[0])&&x.sc.every(k=>who(k)===who(x.sc[0]))?who(x.sc[0]):'',lab=['Wardrobe','Makeup & hair'].includes(x.cat)?'Worn By':'Used By';
    const qn=`<div class="qn">${x.q>1?`<span>Quantity</span><b>${x.q}</b>`:''}</div>`,us=sc=>{const u=x.use&&x.use[sc];return u&&(u[1]||!one)?`<div class="us">${u[0]&&!one?`<span><b>${lab}:</b> ${e(u[0])}</span>`:''}${u[1]?`<span><b>Action:</b> ${e(u[1])}</span>`:''}</div>`:''};
    const R=x.sc.length?x.sc:[null];const ln=sc=>sc==null?'<div class="es"><span class="no">Not in a Scene Yet</span></div>':`<div class="es"><div><b>Scene ${e(sc)}</b> ${e(setN(sc))}${x.per&&x.per[sc]?`<p>${e(x.per[sc])}</p>`:''}${us(sc)}</div>${SC[sc].day?`<span>${dl(SC[sc].day)}</span>`:'<span class="no">No Shoot Day Yet</span>'}</div>`;
    // an element stays whole up to six scenes; a longer one carries onto the next page with its name
    for(let i=0;i<R.length;i+=6){const inr=R.slice(i,i+6).map(ln).join('');b.push({k:'row',h:`<div class="er${i?' m':''}">${i?'<div></div><div></div>':nm()+qn}<div>${inr}</div></div>`,cont:`<div class="er">${nm(i>0)}${i?'<div></div>':qn}<div>${inr}</div></div>`})}})});
  return {run:o.dep?`Elements List, ${deptN(o.dep)}`:'Elements List',date:'Tue, Dec 22, 2026',b}}
};
