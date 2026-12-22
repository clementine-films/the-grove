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
 /* two different questions, two different shapes. When: one closed box, late beside this week. What kind of job: one section each, its name in the margin, laid out the way that job gets done */
 closeout(){const C=CO,now=C.now,soon=iso(new Date(D0(now).getTime()+7*864e5));const D1=[[C.ret[2],'Return',C.ret[0],'See Returns']],b=[],ago=d=>Math.round((D0(now)-D0(d))/864e5);
  C.dl.forEach(x=>D1.push([x[4],x[0],x[1],x[2]]));const mo=C.money.filter(x=>x[4]?(D1.push([x[4],'',x[1],x[0][0]+(x[0]+' '+x[2]).slice(1).toLowerCase()+', '+x[3]]),0):1);D1.sort((a,z)=>a[0].localeCompare(z[0]));
  const L=D1.filter(x=>x[0]<now),W=D1.filter(x=>x[0]>=now&&x[0]<=soon),F=D1.filter(x=>x[0]>soon);
  const it=(n,d,r)=>`<div class="ji">${bx}<div><b>${e(n)}</b>${d?e(d):''}</div>${r?`<span>${e(r)}</span>`:''}</div>`;
  const wk=(R,f)=>by(R,x=>x[0]).map(([d,r])=>`<div class="dg"><h4>${f(d)}</h4>${r.map(x=>it(`${x[1]} ${x[2]}`.trim(),x[3])).join('')}</div>`).join('');
  b.push({h:hd('Close-Out',FILM,`<b>Close By ${wd(C.by)}</b>Wrapped ${wd('2026-12-22')}`)},
   {h:`<div class="clk">${L.length?`<section class="lt"><h2>Late</h2><div>${wk(L,d=>plur(ago(d),'Day')+' Late')}</div></section>`:''}<section><h2>Due This Week</h2><div>${wk(W,d=>d===now?'Today':wd(d))}</div></section>${F.length?`<section><h2>Due Later</h2><div>${wk(F,wd)}</div></section>`:''}</div>`});
  // rows across a section's columns, so a long section can carry onto the next page
  const sec=(t,H,cols)=>{const n=Math.max(...cols.map(c=>c.length));for(let i=0;i<n;i++)b.push({k:'row',h:`<div class="js${i?'':' a'}${i===n-1?' z':''}"><h3>${i?'':t}</h3><div class="jc" style="--c:${cols.length}">${i||!H.length?'':H.map(h=>`<h4>${h}</h4>`).join('')}${cols.map(c=>c[i]||'<div></div>').join('')}</div></div>`})};
  const split=(R,G)=>{const X=G.map(([h,f])=>[h,R.filter(f)]).filter(x=>x[1].length);return [X.map(x=>x[0]),X.map(x=>x[1])]};
  let [h,c]=split(C.sig,[['Not Sent Yet',x=>/Not Sent/.test(x[3])],['Sent, Waiting To Be Signed',x=>!/Not Sent/.test(x[3])]]);sec('Signatures',h,c.map(r=>r.map(x=>it(x[1],x[0]==='Crew Deal Memos'?'Deal Memo, '+x[2]:x[2]))));
  [h,c]=split(mo,[['To Pay',x=>/^Pay/.test(x[0])],['To Get Back',x=>/Get Back/.test(x[0])],['Receipt Missing',x=>/Receipt/.test(x[0])]]);sec('Money',h,c.map(r=>r.map(x=>it(x[1],x[2],x[3]))));
  const dys=[...new Set(C.pap.map(x=>x[0]))].sort();sec('Paperwork',dys.map(d=>`Shoot Day ${d}`),dys.map(d=>C.pap.filter(x=>x[0]===d).map(x=>it(x[1],x[2]))));
  C.bought.forEach((x,i)=>b.push({k:'row',h:`<div class="js${i?'':' a'}${i===C.bought.length-1?' z':''}"><h3>${i?'':'Bought Items'}</h3><div class="bt4">${i?'':'<h4></h4><h4>Kept</h4><h4>Returned</h4><h4>Sold</h4>'}<div><b>${e(x[0])}</b>${x[1]}</div>${bx}${bx}${bx}</div></div>`}));
  sec('Loss And Damage',['To Settle','Incidents To Close'],[C.ld.filter(x=>x[0]==='Settle'),C.ld.filter(x=>x[0]!=='Settle')].map(r=>r.map(x=>it(x[1],x[2]))));
  return {run:'Close-Out',date:wd(now)+', 2026',b}},

 /* one idea runs through every page: the darker the ground, the less it can move */
 brief(o){const dep=o.who;const ord=o.order||(dep?{dev:'story',pre:'story',phys:'day'}:{dev:'story',pre:'weight',phys:'day'})[o.stage];const od=dep&&ord==='weight'?'story':ord;const dy=n=>`Day ${n}`,nm=s=>`Scene ${s.n}`;
  const b=[],head=(t,q)=>({k:'bar',h:`<div class="calm big">${e(t)}<span>${e(q||'')}</span></div>`});
  const pb=x=>x.pb==='n'?'':x.pb[0]==='-'?`None, and that’s agreed. ${e(x.pb.slice(1))}`:x.pb?e(x.pb):x.t==='Protect'||x.es.length?'<b class="no">None Yet</b>':'';
  const dl=(l,v)=>v?`<div class="kv"><b>${l}</b><span>${v}</span></div>`:'';
  // a group of elements: its colored side runs down the page beside its rows
  const tier=(t,q,c,L,f)=>L.map((x,i)=>({k:'row',h:`<div class="tr ${c}${i?'':' a'}${i===L.length-1?' z':''}"><div class="sd">${i?'':`<b>${t}</b>${q}`}</div><div class="bd"><div><b class="n">${e(x.n)}</b>${f(x)}</div><div>${dl('Needs',x.es.map(e).join('<br>'))}${dl('Plan B',pb(x))}${dl('Check With',e(x.cw))}</div></div></div>`}));
  // a scene as a strip
  const strip=(s,w,day)=>({k:'row',h:`<div class="st ${w?'w'+s.w:'w0'}"><div><b>${nm(s)}</b>${w?WM[s.w][0]:''}</div><div><b>${setD(s)}</b>${day?`${dy(s.day)}, ${DAYN[s.day]}`:w?e(s.why):''}</div><div><span class="ld">${s.ml.map(e).join('<br>')}</span>${s.ag?`<small>If it has to change: ${e(s.ag)}</small>`:''}</div></div>`});
  if(dep){const mine=SC.filter(s=>s.dp.includes(dep)),E1=EL.filter(x=>x.d===dep),sc=x=>x.sc.length?`Scene${x.sc.length>1?'s':''} ${x.sc.join(', ')}`:'';
   b.push({h:hd(DP[dep],`Producer’s Brief · ${FILM}`,`<b>${plur(mine.length,'Scene')}</b>Shoots Dec 18 – 22`)});
   [['Protect','Keep As Is','','k'],['Flex','Can Change','As long as it has what it needs','c'],['','Not Decided Yet','','u']].forEach(([t,n,q,c])=>b.push(...tier(n,q,c,E1.filter(x=>x.t===t),sc)));
   if(mine.length){b.push(head('What Has To Land In Your Scenes'));if(od==='day')Object.keys(BO).forEach(d=>{const L=BO[d].map(n=>mine.find(s=>s.n===n)).filter(Boolean);if(L.length)b.push(sub(`Day ${d}`,DAYN[d]),...L.map(s=>strip(s)))});else b.push(...mine.map(s=>strip(s,0,1)))}
   return {run:'Producer’s Brief · '+DP[dep],date:'Mon, Dec 14, 2026',b}}
  const five=SC.filter(s=>s.w===5),T=t=>EL.filter(x=>x.t===t),U=T(''),gaps=EL.filter(x=>x.t==='Protect'&&!x.pb),loose=SC.filter(s=>s.w>=4&&!s.ag);
  const ask=U.map(x=>[x.n,'Protect it, or let it change?']).concat(gaps.map(x=>[x.n,'What’s the Plan B?']),loose.map(s=>[`${nm(s)}, ${s.set}`,'What could change if it has to?']));
  // page 1: what can't move, what has to land, what can give, what's open
  b.push({h:hd('Producer’s Brief',FILM,`<b>Agreed Fri, Dec 4</b>With ${DIR}`)},
   {h:`<div class="nm3"><h2>Never Moves</h2><div>${T('Fixed').map(x=>`<b>${e(x.n)}</b>`).join('')}</div></div>
    <div class="lnd"><h2>What Has To Land</h2><div>${five.map(s=>`<section><b>${nm(s)}</b>${setD(s)}<p>${s.ml.map(e).join('<br>')}</p></section>`).join('')}</div></div>
    <div class="kg"><section class="kp"><h2>Protect</h2>${T('Protect').map(x=>`<div>${e(x.n)}</div>`).join('')}</section><section class="gv"><h2>Gives First</h2>${T('Gives First').map(x=>`<div>${e(x.n)}</div>`).concat(SC.filter(s=>s.w===1).map(s=>`<div>${nm(s)}, ${setD(s)}</div>`)).join('')}</section></div>
    <div class="opn"><h2>Still Open</h2><div>${ask.map(([n,q])=>`<p><b>${e(n)}</b>${q}</p>`).join('')}</div></div>`},{k:'page'});
  const three=L=>{const R=[];for(let i=0;i<L.length;i+=3)R.push(L.slice(i,i+3));return R};
  const card=s=>`<section><b class="sn">${nm(s)}</b><h3>${setD(s)}</h3><p>${s.ml.map(e).join('<br>')}</p>${s.ag?`<small>If it has to change: ${e(s.ag)}</small>`:''}</section>`;
  if(od==='weight'){const W=w=>SC.filter(s=>s.w===w);
   if(W(5).length)b.push(head('Essential','The film doesn’t work without these'),...W(5).map(s=>({k:'row',h:`<div class="es"><div><b class="sn">${nm(s)}</b><h3>${setD(s)}</h3><span>${e(s.why)}</span><span>${dy(s.day)}, ${DAYN[s.day]}</span></div><div><p>${s.ml.map(e).join('<br>')}</p>${s.ag?`<small>If it has to change: ${e(s.ag)}</small>`:'<small>If it has to change: nothing agreed yet</small>'}</div></div>`})));
   [[4,'Major','Clearly weaker without these','c4'],[3,'Supporting','Could be reshaped or shortened','c3']].forEach(([w,n,q,c])=>{if(W(w).length)b.push(head(n,q),...three(W(w)).map(L=>({k:'row',h:`<div class="cds ${c}">${L.map(card).join('')}</div>`})))});
   const lo=[...W(2),...W(1)];if(lo.length)b.push(head('Trim Or Cut First'),...lo.map(s=>({k:'row',h:`<div class="lo"><b>${nm(s)}</b><span>${setD(s)}</span><span>${s.ml.map(e).join('. ')}</span><span>${s.w===2?'Trim Hard':'Could Go'}</span></div>`})))}
  else if(od==='story')b.push(head('Scenes In Story Order','Darker carries more weight'),...SC.map(s=>strip(s,1)));
  else{Object.keys(BO).forEach(d=>b.push(head(`Day ${d}`,DAYN[d]),...BO[d].map(n=>strip(SC.find(s=>s.n===n),1))))}
  b.push(head('Cast, Places And Things'));
  const by5=t=>T(t).sort((x,y)=>(y.im||0)-(x.im||0)),dn=x=>DP[x.d];
  b.push(...tier('Protect','Keep as is','k',by5('Protect'),dn),...tier('Flex','Can change if it has what it needs','c',by5('Flex'),dn),...tier('Gives First','The first place to find room','g',by5('Gives First'),dn));
  b.push(head('To Decide Together'),...ask.map(([n,q])=>({k:'row',h:`<div class="un"><div><b>${e(n)}</b>${e(q)}</div><i></i></div>`})));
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
