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
  if(b.k==='bar'){bar=b.h;sub=ch=''}if(b.k==='box')bar=sub=ch='';
  const moved=over&&!(n0<1);if(moved){fresh(false);if(b.k!=='bar'&&bar){const z=add(bar);z.firstChild.textContent+=' · Continued'}
   if(!['bar','ch','free'].includes(b.k)&&ch)add(ch);if((b.k==='row')&&sub){const z=add(sub);z.firstChild.textContent+=' · Continued'}}
  if(b.k==='sub')sub=b.h;if(b.k==='ch')ch=b.again||b.h;if(b.k==='end')sub='';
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
 els(o){const b=[],tail=[],scs=Object.keys(SC).sort(order),all=EL.map(x=>({...x,sc:scs.filter(k=>SC[k].els.includes(x.id))})).map(x=>({...x,days:[...new Set(x.sc.map(k=>SC[k].day).filter(Boolean))].sort((p,q)=>p-q)}));
  const cats=CATS.filter(c=>all.some(x=>x.cat===c[0])).filter(c=>!o.dep||c[0]===o.dep),ds=Object.keys(DAYS).map(Number),dl=n=>`<b>Day ${n}</b> ${wd(DAYS[n])}`;
  const of=c=>all.filter(x=>x.cat===c).sort((p,q)=>p.n.localeCompare(q.n)),yr=n=>DAYS[n].slice(0,4),shoot=`${md(DAYS[ds[0]])}${yr(ds[0])===yr(ds.at(-1))?'':', '+yr(ds[0])} to ${md(DAYS[ds.at(-1)])}, ${DAYS[ds.at(-1)].slice(0,4)}`;
  b.push({h:hd('Elements List',FILM,o.dep?`<b class="fn">${e(deptN(o.dep))}</b>Shooting ${shoot}`:`<b>All Departments</b>Shooting ${shoot}`)});
  if(!o.dep){
   // one block a shoot day: when and where, then what it needs by name, the busiest department first
   {const top=c=>`<div class="snp dh"><h2>Production Summary${c}</h2><span>${plur(all.length,'Element')}, ${plur(ds.length,'Shoot Day')}</span></div>`;b.push({k:'ch',h:top(''),again:top(' · Continued')});
    ds.forEach(d=>{const T=all.filter(x=>x.days.includes(d)),at=[...new Set(scs.filter(k=>SC[k].day===d).map(k=>setN(k).split(' – ')[0]))];
    const G=cats.map(([k,col])=>[k,col,of(k).filter(x=>x.days.includes(d))]).filter(g=>g[2].length).sort((p,q)=>q[2].length-p[2].length);
    b.push({k:'row',h:`<div class="dy"><div><h3>Day ${d}</h3><b>${wd(DAYS[d])}</b>${at.map(p=>`<p>${e(p)}</p>`).join('')}<p class="n">${plur(T.length,'Element')}</p></div><div class="dg">${G.map(([k,col,L])=>`<div><b class="dt"><i style="background:${col}"></i>${e(deptN(k))}</b>${L.map(x=>`<p${L.length>1?' class="bu"':''}>${e(x.n)}${x.q>1?` (${x.q}x)`:''}</p>`).join('')}</div>`).join('')}</div></div>`})})}
    
   const m=all.filter(x=>x.days.length>1).sort((p,q)=>q.days.length-p.days.length||p.n.localeCompare(q.n)),z=all.filter(x=>x.sc.length&&!x.days.length||!x.sc.length);
   const tag=x=>`<span class="dt"><i style="background:${(CATS.find(c=>c[0]===x.cat)||[])[1]||'transparent'}"></i>${e(deptN(x.cat))}</span><span><b>${e(x.n)}</b>${x.q>1?` (${x.q}x)`:''}</span>`;
   // what has to travel: each place it's needed, once. What has to match: its details, by shoot day
   const places=x=>[...new Set(x.sc.filter(k=>SC[k].day).sort((p,q)=>SC[p].day-SC[q].day||order(p,q)).map(k=>setN(k).split(' – ')[0]))],cond=x=>{const D=new Map();x.sc.forEach(k=>{const t=x.per&&x.per[k],d=SC[k].day;if(t&&d){if(!D.has(d))D.set(d,new Set());D.get(d).add(t)}});return [...D].sort((p,q)=>p[0]-q[0]).flatMap(([d,S])=>[...S].map(t=>`<p><b>Day ${d}</b> ${e(t)}</p>`)).join('')};
   const tb=(t,cl,H,L,f)=>{if(!L.length)return;const top=c=>`<div class="wk"><h3>${t}${c}</h3><div class="wr wh ${cl}">${H.map(x=>`<span>${x}</span>`).join('')}</div></div>`;tail.push({k:'page',run:1},{k:'ch',h:top(''),again:top(' · Continued')});L.forEach(x=>tail.push({k:'row',h:`<div class="wr ${cl}">${tag(x)}${f(x)}</div>`}))};
   tb('Multi-Day Elements','md',['Department','Item','Days','Locations','Condition by Day'],m,x=>`<span>${x.days.join(', ')}</span><span>${places(x).map(p=>`<p>${e(p)}</p>`).join('')}</span><span>${cond(x)}</span>`);
   // nothing here has a shoot day, so it waits at the very back, in its own small box
   for(let i=0;i<z.length;i+=20)tail.push({k:'box',h:`<div class="unb"><h3>Unscheduled Elements${i?' · Continued':''}</h3><div class="wr wh"><span>Department</span><span>Item</span><span>Scenes</span></div>${z.slice(i,i+20).map(x=>`<div class="wr">${tag(x)}<span>${x.sc.length?x.sc.join(', '):'Not in a scene yet'}</span></div>`).join('')}</div>`});
   b.push({k:'page',run:1})}
  cats.forEach(([k,col])=>{const L=of(k);
   if(!o.dep)b.push({k:'bar',h:`<div class="dpt"><b>${e(deptN(k))}</b><i style="background:${col}"></i><span>${plur(L.length,'Element')}</span></div>`});
   L.forEach(x=>{/* what it goes with prints only when its details don't already name it */const go=(x.go||[]).filter(g=>!String(x.all||'').toLowerCase().includes(g.toLowerCase()));const nm=c=>`<div class="en"><b>${e(x.n)}${c?' <em>Continued</em>':''}</b>${!c&&x.q>1?` <span class="qn">(${x.q}x)</span>`:''}${c?'':`${x.all?`<p>${e(x.all)}</p>`:''}${(x.f||[]).map(f=>`<p>${e(f[0])}: ${e(f[1])}</p>`).join('')}${go.length?`<p>Goes with: ${go.map(e).join(', ')}</p>`:''}`}</div>`;
    const us=sc=>{const u=x.use&&x.use[sc]||[],r=[['Used By',u[0]],['Action',u[1]],['Details',x.per&&x.per[sc]]].filter(z=>z[1]);return r.length?`<div class="us">${r.map(z=>`<small>${z[0]}</small><span${u[0]&&u[1]&&z[0]!=='Details'?'':' class="fw"'}>${e(z[1])}</span>`).join('')}</div>`:''};
    const R=x.sc.length?x.sc:[null];const ln=sc=>sc==null?'<div class="es"><span class="no">Not in a Scene Yet</span></div>':`<div class="es"><div>Scene ${e(sc)}, ${e(setN(sc))}</div>${SC[sc].day?`<span>${dl(SC[sc].day)}</span>`:'<span class="no">No Shoot Day Yet</span>'}${us(sc)}</div>`;
    // an element stays whole up to six scenes; a longer one carries onto the next page with its name
    for(let i=0;i<R.length;i+=6){const inr=R.slice(i,i+6).map(ln).join('');b.push({k:'row',h:`<div class="er${i?' m':''}">${i?'<div></div>':nm()}<div>${inr}</div></div>`,cont:`<div class="er">${nm(i>0)}<div>${inr}</div></div>`})}})});
  b.push(...tail);
  return {run:o.dep?`Elements List, ${deptN(o.dep)}`:'Elements List',date:'Tue, Dec 22, 2026',b}}
};
