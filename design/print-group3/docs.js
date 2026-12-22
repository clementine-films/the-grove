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


const tod={Dawn:[.2,0],Morning:[.24,.16],Day:[.5,.86],'Magic Hour':[.76,.2],Dusk:[.8,0],Night:[.76,.72]};
/* a vehicle: its windshield.  outside: the sun crosses left to right through the day and is a ring at night. Inside: a window on the side the light comes from, lit by day, only its outline at night */
const frame=(t,ie,car)=>{if(car)return `<div class="fm"><i class="win car${t==='Night'?' off':''}"></i></div>`;const [x,up]=tod[t]||tod.Day,n=t==='Night',d=n?36:62;
 if(ie==='INT'){const w=62,l=Math.round(x*288-w/2);return `<div class="fm in"><i class="win${n?' off':''}" style="left:${l}px"></i>${n||t==='Day'?'':`<i class="fall" style="left:${x<.5?l+34:l-62}px;transform:skewX(${x<.5?48:-48}deg)"></i>`}${t==='Day'?`<i class="fall" style="left:${l-2}px"></i>`:''}</div>`}
 return `<div class="fm"><i class="sun${n?' ring':''}" style="width:${d}px;height:${d}px;left:${x*288-d/2}px;top:${120-up*88-d/2}px"></i><div class="g"></div></div>`};
/* the front: the sun of the brand's first scene, on the edge where the black ends */
const front=t=>{const [x]=tod[t]||tod.Day,mid=x===.5,n=t==='Night',d=n?210:mid?270:520,cx=n?640:mid?596:x<.5?196:620,cy=n?430:mid?452:610;return `<i class="sun${n?' ring':''}" style="width:${d}px;height:${d}px;left:${cx-d/2}px;top:${cy-d/2}px"></i>`};
const setD=s=>`${e(s.set)}`;

const plur=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const D={
 closeout(){const C=CO,now=C.now,soon=iso(new Date(D0(now).getTime()+7*864e5));const hot=[],b=[],ago=d=>Math.round((D0(now)-D0(d))/864e5);
  hot.push([C.ret[2],['Return',C.ret[0],'See Returns','',1]]);
  const row=([j,n,d,s],c)=>({k:'row',h:`<div class="row co ${c||''}">${bx}<span>${j}</span><span class="n">${e(n)}</span><span>${e(d)}</span><span class="rr">${e(s)}</span></div>`});
  // three levels: late is red and large, due this week is a black bar, everything else is a plain heading on a line
  const late=n=>({k:'bar',h:`<div class="bar late">Late<span>${n}</span></div>`}),calm=(t,n)=>({k:'bar',h:`<div class="calm">${e(t)}<span>${n}</span></div>`});
  const due=(x,d)=>{if(d&&d<=soon){hot.push([d,x]);return 1}};
  const dl=C.dl.filter(x=>!due([x[0],x[1],x[2],''],x[4])),mo=C.money.filter(x=>!due([x[0],x[1],x[2]+' · '+x[3],''],x[4]));hot.sort((a,z)=>a[0].localeCompare(z[0]));
  const L=hot.filter(x=>x[0]<now),W=hot.filter(x=>x[0]>=now);
  b.push({h:hd('Close-Out',FILM,`<b>Close By ${wd(C.by)}</b>Wrapped ${wd('2026-12-22')}`)});
  if(L.length)b.push(late(L.length),...L.map(([d,x])=>row([x[0],x[1],x[2],plur(ago(d),'Day')+' Late'],'lt')));
  if(W.length)b.push(bar('Due This Week',W.length),...W.map(([d,x])=>row([x[0],x[1],x[2],d===now?'Today':wd(d)],d===now?'td0':'')));
  if(dl.length)b.push(calm('Deadlines',dl.length),...dl.map(x=>row([x[0],x[1],x[2],wd(x[4])])));
  b.push(calm('Signatures',C.sig.length),...C.sig.map(x=>row([/Not Sent/.test(x[3])?'Send':'Chase',x[1],(x[0]==='Crew Deal Memos'?'Deal Memo · ':'')+x[2],x[3]])));
  b.push(calm('Money',mo.length),...mo.map(x=>row([x[0],x[1],x[2],x[3]])));
  b.push(calm('DPRs And On-Set Paperwork',C.pap.length),...C.pap.map(x=>row(x)));
  b.push(calm('Bought Items: Keep, Return Or Sell',C.bought.length),...C.bought.map(x=>({k:'row',h:`<div class="row bt3"><span class="n">${e(x[0])}</span><span>${x[1]}</span>${['Kept','Returned','Sold'].map(o=>`<span class="o">${bx}${o}</span>`).join('')}</div>`})));
  b.push(calm('Loss, Damage And Incidents',C.ld.length),...C.ld.map(x=>row(x)));
  return {run:'Close-Out',date:wd(now)+', 2026',b}},

 brief(o){const dep=o.who;const ord=o.order||(dep?{dev:'story',pre:'story',phys:'day'}:{dev:'story',pre:'weight',phys:'day'})[o.stage];const od=dep&&ord==='weight'?'story':ord;const dy=n=>`Day ${n}`;
  const b=[],iff=s=>s.ag?`<div class="if"><b class="k">If It Has To Change</b>${e(s.ag)}</div>`:'';
  const pb=x=>x.pb==='n'?'':x.pb[0]==='-'?`None, Accepted<br>${e(x.pb.slice(1))}`:x.pb?e(x.pb):x.t==='Protect'||x.es.length?'<span class="no">None Yet</span>':'';
  if(dep){const mine=SC.filter(s=>s.dp.includes(dep)),E1=EL.filter(x=>x.d===dep);
   b.push({h:hd(DP[dep],`Producer’s Brief · ${FILM}`,`<b>${mine.length} Scene${mine.length===1?'':'s'}</b>Shoots Dec 18 – 22`)});
   const er=x=>({k:'row',h:`<div class="row el" style="grid-template-columns:minmax(0,1fr) minmax(0,1.1fr) minmax(0,1.1fr) 104px"><span class="n">${e(x.n)}${x.sc.length?`<small>Sc ${x.sc.join(', ')}</small>`:''}</span><span>${x.es.map(e).join('<br>')}</span><span>${pb(x)}</span><span>${e(x.cw)}</span></div>`});
   [['Protect','Keep As Is'],['Flex','Has Room To Change'],['','Still Being Decided']].forEach(([t,n])=>{const L=E1.filter(x=>x.t===t);if(L.length)b.push(bar(n),...(L.some(x=>x.es.length||x.pb||x.cw)?[ch('el',['','What It Needs','Plan B','Check With'],' style="grid-template-columns:minmax(0,1fr) minmax(0,1.1fr) minmax(0,1.1fr) 104px"')]:[]),...L.map(er))});
   const sr=s=>({k:'row',h:`<div class="row s3 d"><span class="no5">${s.n}</span><span><b>${setD(s)}</b>${od==='day'?'':`${dy(s.day)}, ${DAYN[s.day]}`}</span><span><b>${s.ml.map(e).join('<br>')}</b>${s.ag?`<span class="if">If it has to change: ${e(s.ag)}</span>`:''}</span></div>`});
   if(mine.length){b.push(bar('What Has To Land In Your Scenes'));if(od==='day')Object.keys(BO).forEach(d=>{const L=BO[d].map(n=>mine.find(s=>s.n===n)).filter(Boolean);if(L.length)b.push(sub(`Day ${d}`,DAYN[d]),...L.map(sr))});else b.push(...mine.map(sr))}
   return {run:'Producer’s Brief · '+DP[dep],date:'Mon, Dec 14, 2026',b}}
  // page 1: the one she can carry alone
  const five=SC.filter(s=>s.w===5),P=EL.filter(x=>x.t==='Protect'),G=EL.filter(x=>x.t==='Gives First'),F=EL.filter(x=>x.t==='Fixed'),U=EL.filter(x=>!x.t),gaps=EL.filter(x=>x.t==='Protect'&&!x.pb),loose=SC.filter(s=>s.w>=4&&!s.ag);
  b.push({h:hd('Producer’s Brief',FILM,`<b>Agreed Fri, Dec 4</b>With ${DIR}`)},
   {h:`<div class="bar" style="margin:0 0 12px">Every Scene By Weight<span>Black Is Essential</span></div><div class="sky">${SC.map(s=>`<div class="w${s.w}"><i style="height:${s.w*28}px"></i></div>`).join('')}</div><div class="skn">${SC.map(s=>`<span>${s.n}</span>`).join('')}</div>`},
   {h:`<div class="two"><div><section><div class="bar">What Has To Land</div>${five.map(s=>`<div class="ml5"><span class="no5">${s.n}</span><div>${s.ml.map(m=>`<b>${e(m)}</b>`).join('')}<small>${setD(s)}, ${dy(s.day)}</small></div></div>`).join('')}</section>
     <section><div class="bar">Protect</div>${P.map(x=>`<div class="ls"><b>${e(x.n)}</b><span>${DP[x.d]}</span></div>`).join('')}</section></div>
    <div><section><div class="bar">Never Moves</div>${F.map(x=>`<div class="ls"><b>${e(x.n)}</b></div>`).join('')}</section>
     <section><div class="bar">Gives First</div>${G.map(x=>`<div class="ls"><b>${e(x.n)}</b></div>`).join('')}${SC.filter(s=>s.w===1).map(s=>`<div class="ls"><b>Scene ${s.n}, ${setD(s)}</b></div>`).join('')}</section>
     <section><div class="bar">Still Undecided</div>${U.map(x=>`<div class="ls"><b>${e(x.n)}</b><span>Not Placed</span></div>`).join('')}${gaps.map(x=>`<div class="ls"><b>${e(x.n)}</b><span class="no">No Plan B</span></div>`).join('')}${loose.map(s=>`<div class="ls"><b>Scene ${s.n}, ${setD(s)}</b><span>No Change Agreed</span></div>`).join('')}</section></div></div>`},{k:'page'});
  const big=s=>({k:'row',h:`<div class="s5"><span class="no5">${s.n}</span><div><h3>${setD(s)}</h3><p>${e(s.why)}</p><div class="dy">${dy(s.day)}, ${DAYN[s.day]}</div></div><div><b class="k">Has To Land</b>${s.ml.map(m=>`<div class="land">${e(m)}</div>`).join('')}${iff(s)}</div></div>`});
  const mid=(s,w)=>({k:'row',h:`<div class="row s3"><span class="no5">${s.n}</span><span><b>${setD(s)}</b>${e(s.why)}</span><span><b>${s.ml.map(e).join('<br>')}</b>${s.ag?`<span class="if">If it has to change: ${e(s.ag)}</span>`:''}</span><span class="wt">${w?s.w:''}</span></div>`});
  const sm=s=>({k:'row',h:`<div class="row s1"><span class="no5">${s.n}</span><b>${setD(s)}</b><span>${s.ml.map(e).join('. ')}</span><span>${dy(s.day)}, ${DAYN[s.day]}</span></div>`});
  if(od==='weight')[5,4,3,2,1].forEach(w=>{const L=SC.filter(s=>s.w===w);if(L.length)b.push(bar(`${w} · ${WM[w][0]}`,WM[w][1]),...L.map(w>3?big:w===3?s=>mid(s):sm))});
  else{const c=ch('s3',['Sc','Why It Matters','Has To Land','Weight']);if(od==='story')b.push(bar('Scenes In Story Order'),c,...SC.map(s=>mid(s,1)));else Object.keys(BO).forEach(d=>b.push(bar(`Day ${d}`,DAYN[d]),c,...BO[d].map(n=>mid(SC.find(s=>s.n===n),1))))}
  [['Protect','Keep It As Is'],['Flex','It Can Change Within What It Needs'],['Gives First','First Place To Find Room']].forEach(([t,q])=>{const L=EL.filter(x=>x.t===t).sort((x,y)=>(y.im||0)-(x.im||0));b.push(bar(t,q),ch('el',['','What It Needs','Plan B','Check With']),...L.map(x=>({k:'row',h:`<div class="row el"><span class="n">${e(x.n)}<small>${DP[x.d]}${x.im?`, ${x.im} of 5`:''}</small></span><span>${x.es.map(e).join('<br>')}</span><span>${pb(x)}</span><span>${e(x.cw)}</span></div>`})))});
  b.push(bar('To Decide Together'),...U.map(x=>[x.n,DP[x.d]+', not placed yet']).concat(gaps.map(x=>[x.n,'Needs a Plan B, or both of you accept none']),loose.map(s=>[`Scene ${s.n}, ${s.set}`,'What could change if it has to?'])).map(([n,q])=>({k:'row',h:`<div class="un"><div><b>${e(n)}</b>${e(q)}</div><i></i></div>`})));
  return {run:'Producer’s Brief',date:'Mon, Dec 14, 2026',b}},

 pitch(o){const B=BR[o.who],sc=B?B.sc:OPEN,t=PS[sc[0][0]][0];const w=FILM.split(' ');
  const b=[{h:`<div class="pf1"><div class="air">${o.pic==='pic'?'<img alt="" src="keyframe.jpg">':front(t)}<h1${o.pic!=='pic'&&tod[t][0]<.5?' class="r"':''}>${w.map(e).join('<br>')}</h1></div>
   <div class="gnd"><div><p class="log">${e(PF.log)}</p>${B?`<p class="to">For ${e(B.to)}, ${e(o.who)}</p><p class="us">${e(B.us)}</p>`:''}</div><dl class="fct">${[['Shoots',PF.shoot],['Where',PF.where],['Tone',PF.tone],['Audience',PF.aud],['Release',PF.rel]].map(([a,v])=>`<div><dt>${a}</dt><dd>${e(v)}</dd></div>`).join('')}</dl></div></div>`},{k:'page'},
   {h:`<h2 class="pt">${B?`${e(o.who)} In The Film`:'Scenes Open To Placement'}</h2>`},
   ...sc.map(([n,h])=>({k:'row',h:`<div class="pc3">${frame(PS[n][0],PS[n][3],/truck|car\b|van\b|moving/i.test(PS[n][1]))}<div><h3>${e(PS[n][1])}, ${PS[n][0]}</h3><p>${e(PS[n][2])}</p><div class="how">${B?'':'Could go here: '}${e(h)}</div></div></div>`}))];
  if(B)b.push({k:'row',h:`<div class="aks"><div class="a"><h2>What We’re Asking For</h2>${B.ask.map(x=>`<p>${e(x)}</p>`).join('')}</div><div class="b"><h2>What You’d Receive</h2>${B.get.map(x=>`<p>${e(x)}</p>`).join('')}</div></div>`});
  b.push({k:'row',h:`<div class="sig"><div><b>${PF.ct[0]}</b><span>${PF.ct[1]}, ${FILM}</span></div><div>${PF.ct[2]}<br>${PF.ct[3]}</div></div>`});
  return {run:'Placement Pitch Sheet'+(B?' · '+o.who:''),foot:B?'For '+o.who:'Placement',date:'Mon, Nov 9, 2026',b}}
};
