const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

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
function lay(doc,opt){const host=document.getElementById('meas');const out=[];let part=0,pg,pc,bar='',sub='',ch='';
 const fresh=first=>{pg=document.createElement('section');pg.className='pg'+(doc.land?' land':'')+(opt.bw?' bw':'')+(opt.t==='#111111'?' ink':'')+'';pg.style.setProperty('--t',opt.t);pg.innerHTML='<div class="pc"></div>';pc=pg.firstChild;host.appendChild(pg);out.push(pg);if(!first)pc.insertAdjacentHTML('beforeend',`<div class="run"><span>${doc.who?`${doc.run}, ${doc.who[doc.wi||0]}`:doc.run}</span><span>${doc.film||FILM}</span></div>`);pg.dataset.w=doc.wi||0;pg.dataset.p=part};
 const H=()=>pc.lastElementChild?pc.lastElementChild.offsetTop+pc.lastElementChild.offsetHeight:0;
 const add=h=>{pc.insertAdjacentHTML('beforeend',h);return pc.lastElementChild};
 fresh(true);
 doc.b.forEach((b,i)=>{if(b.k==='page'){fresh(!!b.first);if(b.first)part++;pg.dataset.p=part;bar=sub=ch='';return}
  // a heading needs its next rows with it
  let need=0,x=i;const test=[];do{test.push(doc.b[x]);x++}while(x<doc.b.length&&['bar','sub','ch'].includes(doc.b[x-1].k));
  const n0=pc.children.length;test.forEach(z=>add(z.h));const over=H()>(doc.land?678:918);while(pc.children.length>n0)pc.lastElementChild.remove();
  if(b.k==='bar'){bar=b.h;sub=ch=''}if(b.k==='box')bar=sub=ch='';
  const moved=over&&!(n0<1);if(moved){fresh(false);if(b.run)pc.firstElementChild.firstElementChild.textContent=b.run;if(b.k!=='bar'&&bar&&!/zp-h2/.test(bar)){const z=add(bar);z.firstChild.textContent+=' · Continued'}
   if(!['bar','ch','free'].includes(b.k)&&ch)add(ch);if((b.k==='row')&&sub){const z=add(sub);z.firstChild.textContent+=' · Continued'}}
  if(b.k==='sub')sub=b.h;if(b.k==='ch')ch=b.again||b.h;if(b.k==='end')sub='';
  add(moved&&b.cont?b.cont:b.h)});
 if(doc.lines){let k=0;do{add(doc.lines);k++}while(H()<=918&&k<60);if(H()>918&&k>1)pc.lastElementChild.remove()}
 out.forEach((p,i)=>{if(doc.fill)doc.fill(p);p.insertAdjacentHTML('beforeend',`<footer class="pf">${opt.mark?'<span class="mk">Clementine Films • The Grove</span>':''}<span class="nm">${doc.film||FILM} · ${doc.who?`${doc.run}, ${doc.who[p.dataset.w]}`:doc.run}</span><span>${doc.date||'Tue, Dec 22, 2026'}</span><span>Page ${out.slice(0,i+1).filter(q=>q.dataset.p===p.dataset.p).length} of ${out.filter(q=>q.dataset.p===p.dataset.p).length}</span></footer>`);p.remove()});
 return out}
/* A plain list: one table. Column names over one black line; a group is a cream row; a second table on the page gets its own title.
   doc {title, right, land, run, secs:[{t, cols:[[name,width]], g:[[group|'', rows]]}]}; a cell is text, {b,l:[bullets]}, or {st} for a status */
const OPEN=/^(Not |Sent$|Planned$|To Do$|Offer$)/; /* what the count at the top right includes */
/* each stage has its own color and its own box, so it still reads in Black & White: empty, dashed outline, hatched, full; a dot needs an answer, a slash is over */
const long=s=>fm(s,{weekday:'short',month:'short',day:'numeric',year:'numeric'}),br=s=>e(s).replace(/\n/g,'<br>');
/* a run of rows with its name in the margin; the name comes back on the next page */
const grp=(name,small,rows,cls)=>rows.map((r,i)=>({k:'row',h:`<div class="qg${cls?' '+cls:''}${i?'':' a'}">${i?'<span></span>':`<h3>${e(name)}${small?`<small>${e(small)}</small>`:''}</h3>`}<div>${r}</div></div>`,cont:`<div class="qg a${cls?' '+cls:''}"><h3>${e(name)}<small>${i?'Continued':e(small||'')}</small></h3><div>${r}</div></div>`}));
const facts=L=>{L=L.filter(x=>x[1]);return L.length?`<div class="qst">${L.map(([a,b])=>`<div><span>${e(a)}</span>${br(b)}</div>`).join('')}</div>`:''};
const box=(t,on)=>`<span class="qb${on?' on':''}"><i></i>${t}</span>`,ymn=a=>`<div class="qy">${box('Yes',a==='y')}${box('Maybe',a==='m')}${box('No',a==='n')}</div>`;
const sides=r=>r&&r.sides?'Sides: Sc '+r.sides:'';const roleN=r=>r?r.n:'';
const crew=()=>[['Director',DIR],['Producers',PROD]];

/* 1. Clearances Log: what to clear next, by the day it shoots; then what's cleared, by kind */
function steps(c){const ask=(what,who,on)=>on?`${who||'The rights holder'} was asked ${md(on)}. Get the signed ${what} back.`:who?`Ask ${who} for ${what==='license'?'the license':'signed permission'}.`:`Find who can give ${what==='license'?'the license':'permission'}.`;const L=[];
 if(c.st===4)L.push(c.then?({Replace:'Replace it'+(c.w?' with '+c.w:''),'Keep out of frame':'Keep it out of frame',Remove:'Remove it','Cut the moment':'Cut the moment'}[c.then]+'.'):'Choose what replaces it.');
 else if(c.lic){if(c.st<3)L.push('Sync: '+ask('license',c.holder,c.asked));if(c.st2<3)L.push('Master: '+ask('license',c.holder2,c.asked2))}
 else L.push({License:ask('license',c.holder,c.asked),Permission:ask('permission',c.holder,c.asked),Replace:'Replace it.','Keep out of frame':'Keep it out of frame.',Remove:'Remove it.',Original:'Finish the original.'}[c.plan]||'Choose a plan.');return L}
const cst=c=>c.lic?(c.st===4||c.st2===4?4:Math.min(c.st,c.st2)):c.st;
const CS={1:['s0','To Do'],2:['s1','Planned'],3:['s3','Cleared'],4:['sx','Not Cleared']};const stt=n=>`<span class="qs ${CS[n][0]}"><i></i>${CS[n][1]}</span>`;
function clear(O){const C=O.list==='empty'?[]:O.list==='long'?[...Array(4)].flatMap((_,i)=>CL.map(c=>({...c,n:i?c.n+', '+['second wall behind the counter in the farmhouse kitchen','porch','barn loft'][i-1]:c.n}))):CL;const A=C.filter(c=>cst(c)!==3),Z=C.filter(c=>cst(c)===3),b=[];
 const first=A.filter(c=>c.d.length).sort((x,y)=>x.d[0]-y.d[0])[0];
 b.push({h:hd('Clearances Log',FILM,`<b>${A.length} Still Open</b>${first?`Day ${first.d[0]} shoots ${wd(DAY[first.d[0]])}`:`${Z.length} Cleared`}`)});
 if(!C.length)b.push({h:'<p class="qn">Nothing to Clear Yet</p>'});
 if(A.length){for(const [d,L] of by(A,c=>c.d[0]||0).sort((x,y)=>(x[0]||99)-(y[0]||99)))b.push(...grp(d?'Day '+d:'No Shoot Day',d?wd(DAY[d]):'',L.map(c=>`<div class="qo"><div><b>${e(c.n)}</b>${e([c.sc?'Sc '+c.sc:'',c.d.length>1?'also Day '+c.d.slice(1).join(', '):''].filter(Boolean).join(', '))}<br>${e(c.k)}</div><div>${steps(c).map(s=>`<div class="do">${e(s)}</div>`).join('')}${c.st!==4&&c.then?`<div>If it doesn’t clear: ${e(c.then.toLowerCase()+(c.w?' with '+c.w:''))}.</div>`:''}${c.note?`<div>${e(c.note)}</div>`:''}</div><div>${stt(cst(c))}<div>${e(c.own||'')}</div>${c.own?'':'<div class="q0">No Owner</div>'}</div></div>`)))}
 if(Z.length){const H='<div class="qg th"><span></span><div><div class="qr1 h"><span>Item</span><span>Where</span><span>Plan</span><span>Signed Copy</span></div></div></div>';
  b.push({k:'bar',h:`<div class="qh"><b style="font-weight:600">Cleared</b></div>`},{k:'ch',h:H});for(const [k,L] of by(Z,c=>c.k))b.push(...grp(k,'',L.map(c=>`<div class="qr1"><div><b>${e(c.n)}</b>${c.holder?`<small>${e([c.holder,c.where].filter(Boolean).join(', '))}</small>`:''}${c.note?`<small>${e(c.note)}</small>`:''}</div><div>Day ${c.d.join(', ')}, Sc ${e(c.sc)}</div><div>${e(c.plan.replace('of frame','of Frame').replace('out','Out'))}</div><div>${['License','Permission'].includes(c.plan)?(c.file?'On File':'<span class="q0">Missing</span>'):''}</div></div>`),'t'))}
 return {run:'Clearances Log',b,date:'Sun, Feb 14, 2027'}}

/* 2. Audition Sign-In */
const LONG='Alexandria Montgomery-Featherstonehaugh';
const sess=O=>{const S=O.ses==='cb'?CB:AUD;if(O.list==='empty')return {...S,sl:[]};if(O.list==='long')return {...S,sl:[...S.sl,...S.sl,...S.sl].map((x,i)=>x[1]&&i%4===0?[x[0],LONG,...x.slice(2)]:x)};return S};
function sign(O){const S=sess(O),run=S.cb?'Callback Sign-In':'Audition Sign-In';const P=new Map();S.sl.forEach((x,i)=>{if(!x[1])return;const a=(n,r)=>{const k=O.list==='long'?n+i:n;if(!P.has(k))P.set(k,[x[0],n,RL[r].n])};a(x[1],x[2]);if(x[3])a(x[3],x[4])});
 const R=[...P.values()],row=(t,n,r)=>({k:'row',h:`<div class="qi"><span>${t}</span><b>${e(n)}</b><span>${e(r)}</span><span></span><span></span><span></span></div>`});
 const b=[{h:hd(run,FILM,`<b>${long(S.date)}</b>${S.from} to ${S.to}`)+facts([['Where',S.place],...crew()])},{k:'ch',h:`<div class="qi h">${['Time','Name','Role','Time In','Time Out','Initials'].map(x=>`<span>${x}</span>`).join('')}</div>`},...R.map(r=>row(...r))];
 return {run,b,date:long(S.asof),lines:row('','','').h}}

/* 3. Self-Tapes */
function tapes(O){const L=O.list==='empty'?[]:O.list==='long'?[...Array(5)].flatMap((_,i)=>TP.L.map(x=>({...x,n:i===1?LONG:x.n}))):TP.L,I=L.filter(x=>x.in),W=L.filter(x=>!x.in);
 const b=[{h:hd('Self-Tapes',FILM,`<b>Due ${long(TP.date)}</b>${I.length} of ${L.length} In`)+facts([['Send To',TP.place],...crew()])}];if(!L.length)b.push({h:'<p class="qn">No Tapes Asked For Yet</p>'});
 for(const [r,G] of by(I,x=>x.r))b.push(...grp(RL[r].n,sides(RL[r]),G.map(x=>`<div class="qt"><div><b class="n">${e(x.n)}</b>${x.u?`<a href="https://${e(x.u)}">${e(x.u)}</a>`:'<span class="q0">No Link to the Tape</span>'}</div><div>${ymn(x.a)}<div class="ql"></div><div class="ql"></div></div></div>`)));
 if(W.length)b.push({k:'bar',h:'<div class="qh"><b style="font-weight:600">Not In Yet</b></div>'},...by(W,x=>x.r).flatMap(([r,G])=>grp(RL[r].n,sides(RL[r]),G.map(x=>`<div class="qt"><div><b class="n">${e(x.n)}</b></div><div style="font-size:14px;font-weight:700;padding-top:2px">${e(x.cell||'')}<div style="font-weight:400;font-size:13px">${x.inv==='Confirmed'?'Said Yes to Taping':x.inv==='Invited'?'Invited, No Answer':'Not Invited Yet'}</div></div></div>`))));
 return {run:'Self-Tapes',b,date:long(TP.asof)}}

/* 4. Room Schedule. Open times are one thin row, so the day still adds up */
function room(O){const S=sess(O);const b=[{h:hd('Room Schedule',FILM,`<b>${long(S.date)}</b>${S.cb?'Callbacks':'Auditions'}, ${S.from} to ${S.to}`)+facts([['Where',S.place],['Reader',S.reader],...crew()])}];
 if(!S.sl.length)b.push({h:'<p class="qn">No One Is Scheduled Yet</p>'});let first=1;
 for(let i=0;i<S.sl.length;i++){const x=S.sl[i];if(!x[1]){let j=i;while(S.sl[j+1]&&!S.sl[j+1][1])j++;b.push({k:'row',h:j>i?`<div class="qop l"><b>${x[0]} to ${j+1<S.sl.length?S.sl[j+1][0]:S.to}</b><span>Open</span></div>`:`<div class="qop"><b>${x[0]}</b><span>Open</span></div>`});i=j;first=0;continue}
  const r=RL[x[2]];b.push({k:'row',h:`<div class="qm${first?' a':''}"><div class="t">${x[0]}</div><div><b>${e(x[1])}</b><span class="r">${e(r.n)}</span><span class="r">${e(sides(r))}</span>${x[3]?`<div class="p">With <b style="display:inline;font-size:13.5px">${e(x[3])}</b>, ${e(RL[x[4]].n)}</div>`:''}</div><div>${ymn('')}${x[5]?`<p>${e(x[5])}</p>`:''}<div class="ql"></div><div class="ql"></div></div></div>`});first=0}
 return {run:'Room Schedule',b,date:long(S.asof)}}

/* 5. Audition Form: one for each actor, and a blank one for walk-ins */
function form(O){const S=sess(O);const P=O.list==='long'?S.sl.filter(x=>x[1]).slice(0,3):S.sl.filter(x=>x[1]);const Q=O.list==='long'?[...QS,...QS.filter(q=>q[0]!=='Contact').map(q=>[q[0]+', Second Part',...q.slice(1)])]:QS,b=[];
 [...P,[]].forEach((x,n)=>{const nm=x[1]||'',r=x[2]?RL[x[2]].n:'';const run='Audition Form'+(nm?', '+nm:'');if(n)b.push({k:'page',first:1});
  b.push({h:hd('Audition Form',FILM,`<b>${long(S.date)}</b>${S.cb?'Callbacks':'Auditions'}`)+`<div class="qwho"><div>${nm?`<b${nm.length>26?' class="s"':''}>${e(nm)}</b>`:'<b class="e"></b>'}<span>Name</span></div><div>${r?`<b class="s">${e(r)}</b>`:'<b class="e"></b>'}<span>Role</span></div><div>${x[0]?`<b class="s">${x[0]}</b>`:'<b class="e" style="min-width:100px"></b>'}<span>Time</span></div></div>`,run});
  for(const [sec,L] of by(Q.filter(q=>!q[4]),q=>q[0])){const rows=[];let two=[];const fl=()=>{if(two.length){rows.push(two.join('')+(two.length===1?'<div></div>':''));two=[]}};
   for(const q of L){const lab=e(q[1])+(q[3]?' *':'');if(q[2]==='t'){two.push(`<div>${lab}<i class="l"></i></div>`);if(two.length===2)fl()}else{fl();rows.push(q[2]==='l'?`<div class="x">${lab}<i class="l"></i><i class="l"></i></div>`:`<div class="x">${lab}<div class="qy">${q[5].map(o=>box(e(o))).join('')}</div></div>`)}}fl();
   rows.forEach((h,i)=>b.push({k:'row',run,h:`<div class="qf${i?'':' a'}">${i?'<span></span>':`<h3>${e(sec)}</h3>`}${h}</div>`,cont:`<div class="qf"><h3>${e(sec)}</h3>${h}</div>`}))}});
 return {run:'Audition Form',b,date:long(S.asof)}}

/* 6. Casting Breakdown: the film's own name leads, because it goes to agents and actors */
function brk(O){const D=BD,R=O.list==='empty'?[]:O.list==='long'?[...D.R,...D.R,...D.R].map((r,i)=>i===2?{...r,n:'The Neighbor From Across the Creek',t:r.t+' '+D.R[0].t+' '+D.R[1].t}:r):D.R;
 const b=[{h:hd(FILM,'Casting Breakdown',`<b class="fn">Submit by ${wd(D.by)}</b>`)+`<p class="qlog">${e(D.log)}</p>`+facts([['Film',D.fmt+'\n'+D.genre],['Union Status',D.union],['Pay and Perks',D.pay.replace(/\. /g,'\n').replace(/\.$/,'')]])+facts([['Auditions',wd(D.aud)],['Callbacks',wd(D.cb)],['Shoot',D.shoot+'\n'+D.place],...crew()])}];
 b.push({k:'bar',h:'<div class="qh"><b style="font-weight:600">Roles</b></div>'});if(!R.length)b.push({k:'row',h:'<p class="qn">No Roles Yet</p>'});
 R.forEach((r,i)=>b.push({k:'row',h:`<div class="qro${i?'':' a'}"><h3>${e(r.n)}<small>${e(r.s)}, ${r.p?r.p+' People, ':''}${plur(r.d,'Shoot Day')}</small>${r.g?`<small style="font-weight:400;margin:0">${e(r.g)}</small>`:''}</h3><div>${r.t?`<p>${e(r.t)}</p>`:''}${r.q?`<p><b>Needs:</b> ${e(r.q)}</p>`:''}</div></div>`}));
 b.push({h:`<div class="qsub"><b>Submit by ${long(D.by)}</b>${e(D.how)}</div>`});return {run:'Casting Breakdown',b,date:long(D.asof)}}

/* 7. Background Check-In: a page for each shoot day with background */
function back(O){const L=O.list==='empty'?[]:O.list==='long'?[...Array(7)].flatMap((_,i)=>BG.L.map(x=>({...x,n:i===1?LONG:x.n}))):BG.L,Y=L.filter(x=>x.st==='c'),W=L.filter(x=>x.st==='r');const need=BG.G.reduce((s,g)=>s+g.need,0),gap=Math.max(0,need-Y.length);
 const b=[{h:hd('Background Check-In',FILM,`<b>Day ${BG.day}, ${long(DAY[BG.day])}</b>${Y.length} of ${need} Confirmed`)+facts([['Background Call','9:00 AM'],['Where','Orchard, Farm Stand'],['Scenes','Sc 11'],['Groups',BG.G.map(g=>`${g.n}, ${g.need} Needed`).join('\n')]])},{k:'ch',h:'<div class="qk h"><span></span><span>Name</span><span>Cell</span><span>Release</span><span>Time In</span><span>Time Out</span></div>'}];
 Y.forEach(x=>b.push({k:'row',h:`<div class="qk"><span>${bx}</span><div><b>${e(x.n)}</b>${e(x.g)}${x.free==='n'?'<span class="q0">Conflict That Day</span>':''}${x.minor?`<small><b style="display:inline;font-size:12px">Under 18.</b> ${x.gd?'Guardian: '+e(x.gd):'Guardian: ____________________'}</small>`:''}</div><span>${e(x.cell)}</span><span>${x.rel===3?'Signed':'<span class="q0">Not Signed</span>'}</span><i></i><i></i></div>`}));
 for(let i=0;i<Math.max(gap,3);i++)b.push({k:'row',h:`<div class="qk"><span>${bx}</span><i></i><i></i><i></i><i></i><i></i></div>`});
 const free=x=>x.free==='y'?'Free That Day':x.free==='n'?'Has a Conflict':'Ask If They’re Free';
 if(gap||W.length)b.push({h:`<div class="q2"><div><h3>Still to Fill</h3>${gap?BG.G.map(g=>`<p>${gap} ${e(g.n)}</p>`).join(''):'<p>Every Spot Is Filled</p>'}</div>${W.length?`<div><h3>Waiting on an Answer</h3>${W.map(x=>`<div class="ln"><div><b>${e(x.n)}</b></div><div>${e(x.cell)}</div><div>${free(x)}<br>${e(x.home)}</div></div>`).join('')}</div>`:''}</div>`});
 return {run:`Background Check-In, Day ${BG.day}`,b,date:long(BG.asof)}}

/* 8. Candidates: the top choices side by side, one line for the pick, everyone else under it */
const AN={y:'Yes',m:'Maybe',n:'No'},CHN={1:'First Choice',2:'Second Choice',3:'Third Choice'};
function cand(O){let L=CD.L.map(x=>({...x}));const r=RL[CD.r],cast=O.stage==='cast';if(O.list==='empty')L=[];if(O.list==='long')L=[...L.map((x,i)=>i===1?{...x,n:LONG,pair:x.pair+' '+L[0].priv+' '+L[0].pair}:x),...Array(9)].flatMap((x,i)=>x?[x]:L.slice(3).map(y=>({...y,n:y.n+(i%3?'':' '+LONG)})));if(cast&&L[0])L[0].rd='Confirmed';
 const T=L.filter(x=>x.ch).slice(0,3),E=L.filter(x=>!T.includes(x)),n=T.length,b=[{h:hd('Candidates',FILM,`<b class="fn">${r.id?r.id+' - ':''}${e(r.n)}</b>Day ${r.days.join(', ')}<br>Sc ${e(r.sc)}`)}];
 const C=(lab,f,skip)=>{if(skip||!T.some(x=>f(x)))return;b.push({k:'row',h:`<div class="qc" style="--n:${n}"><span>${lab}</span>${T.map(x=>`<div>${f(x)||''}</div>`).join('')}</div>`})};
 if(!L.length)b.push({h:'<p class="qn">No Candidates Yet</p>'});
 if(cast&&T[0])b.push({h:`<div class="qnx"><b>Cast: ${e(T[0].n)}</b>${T[1]?`If that changes: ${e(T[1].n)} is next, ${r.days.filter(d=>T[1].dy[d]==='no').length?'with a conflict on Day '+r.days.filter(d=>T[1].dy[d]==='no').join(', '):'free on Day '+r.days.join(', ')}.`:'No second choice yet.'}</div>`});
 if(n){b.push({k:'ch',h:`<div class="qc h" style="--n:${n}"><span></span>${T.map(x=>`<div><span>${CHN[x.ch]}</span><b${/\S{14,}/.test(x.n)?' class="s"':''}>${e(x.n)}</b></div>`).join('')}</div>`});
  C('Where It Stands',x=>`<b>${e(x.rd)}</b>`);C('Audition',x=>x.aud?`<b>${AN[x.aud]}</b>, ${e(x.audw)}`:'');C('Callback',x=>x.cb?`<b>${AN[x.cb]}</b>, ${e(x.cbw)}`:'');C('Read With',x=>x.mate?e(x.mate)+(x.pair?`<p>${e(x.pair)}</p>`:''):'');
  C('Shoot Days',x=>r.days.map(d=>x.dy[d]==='no'?`<div class="q0">Day ${d}: Conflict</div>`:`<div>Day ${d}: ${x.dy[d]==='free'?'Free':'<b>Not Asked</b>'}</div>`).join(''));C('Conflicts',x=>e(x.conf||''));C('Union',x=>e(x.un));C('Home Base',x=>e(x.home)+(x.trav?'<br><b>Has to Travel</b>':''));C('Cell',x=>e(x.cell||''));
  C('Links',x=>(x.u||[]).reduce((s,u,i,a)=>i%2?s:s+`<div><a href="https://${e(a[i+1])}">${e(u)}</a></div>`,''));C('Private Notes',x=>e(x.priv||''),!O.priv)}
 if(L.length&&!cast)b.push({h:'<div class="qpk"><span>The Role Goes To</span><span>If They Can’t</span><span>Date</span></div>'});
 if(E.length){b.push({k:'bar',h:`<div class="qh"><b style="font-weight:600">${n?'Everyone Else':'Everyone Being Met'}</b></div>`},{k:'ch',h:'<div class="qe h" style="padding-top:9px"><span>Name</span><span>Where It Stands</span><span>Audition</span><span>Callback</span><span>Union, Home Base</span><span>Cell</span></div>'});E.forEach(x=>b.push({k:'row',h:`<div class="qe"><div><b>${e(x.n)}</b>${x.also?`<small>Also reading for ${e(x.also)}</small>`:''}</div><div>${e(x.rd)}${x.w?', '+e(x.w):''}</div><div>${AN[x.aud]||''}</div><div>${AN[x.cb]||''}</div><div>${e(x.un)}<small>${e(x.home)}</small></div><div>${e(x.cell||'')}</div></div>`}))}
 return {run:`Candidates, ${r.n}`,b,date:long(CD.asof)}}
const D={clear,sign,tapes,room,form,brk,back,cand};
