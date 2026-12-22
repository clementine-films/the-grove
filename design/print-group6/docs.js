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
 doc.b.forEach((b,i)=>{if(b.k==='page'){fresh(false);if(typeof b.run==='string')pc.firstElementChild.firstElementChild.textContent=b.run;bar=sub=ch='';return}
  // a heading needs its next rows with it
  let need=0,x=i;const test=[];do{test.push(doc.b[x]);x++}while(x<doc.b.length&&['bar','sub','ch'].includes(doc.b[x-1].k));
  const n0=pc.children.length;test.forEach(z=>add(z.h));const over=H()>(doc.land?678:918);while(pc.children.length>n0)pc.lastElementChild.remove();
  if(b.k==='bar'){bar=b.h;sub=ch=''}if(b.k==='box')bar=sub=ch='';
  const moved=over&&!(n0<1);if(moved){fresh(false);if(b.k!=='bar'&&bar&&!/zp-h2/.test(bar)){const z=add(bar);z.firstChild.textContent+=' · Continued'}
   if(!['bar','ch','free'].includes(b.k)&&ch)add(ch);if((b.k==='row')&&sub){const z=add(sub);z.firstChild.textContent+=' · Continued'}}
  if(b.k==='sub')sub=b.h;if(b.k==='ch')ch=b.again||b.h;if(b.k==='end')sub='';
  add(moved&&b.cont?b.cont:b.h)});
 out.forEach((p,i)=>{if(doc.fill)doc.fill(p);p.insertAdjacentHTML('beforeend',`<footer class="pf">${opt.mark?'<span class="mk">Clementine Films • The Grove</span>':''}<span class="nm">${doc.film||FILM} · ${doc.who?`${doc.run}, ${doc.who[p.dataset.w]}`:doc.run}</span><span>${doc.date||'Tue, Dec 22, 2026'}</span><span>Page ${i+1} of ${out.length}</span></footer>`);p.remove()});
 return out}
/* A plain list: one table. Column names over one black line; a group is a cream row; a second table on the page gets its own title.
   doc {title, right, land, run, secs:[{t, cols:[[name,width]], g:[[group|'', rows]]}]}; a cell is text, {b,l:[bullets]}, or {st} for a status */
const OPEN=/^(Not |Sent$|Planned$|To Do$|Offer$)/; /* what the count at the top right includes */
/* each stage has its own color and its own box, so it still reads in Black & White: empty, dashed outline, hatched, full; a dot needs an answer, a slash is over */
const stage=s=>/^(Not |To Do$)/.test(s)?'s0':s==='Planned'?'s1':/^(Sent|Submitted)$/.test(s)?'s2':s==='Offer'?'sa':/^(Rejected|Withdrawn)$/.test(s)?'sx':'s3';
const cell=x=>x==null||x===''?'':Array.isArray(x)?(x.length>1?`<ul>${x.map(y=>`<li>${e(y)}</li>`).join('')}</ul>`:e(x[0]||'')):typeof x==='object'?(x.st!=null?`<span class="st ${stage(x.st)}"><i></i>${e(x.st)}</span>`:`<b>${e(x.b)}</b>${(x.l||[]).filter(Boolean).map(y=>`<small>${e(y)}</small>`).join('')}`):e(x);
function plain(d){const b=[{h:hd(d.title,FILM,d.right||'')}];
 for(const s of d.secs){const st=` style="--c:${s.cols.map(c=>c[1]).join(' ')}"`;if(s.t)b.push({k:'bar',h:`<div class="lt"><b>${e(s.t)}</b></div>`});
  b.push({k:'ch',h:`<div class="lr lh"${st}>${s.cols.map(c=>`<span>${e(c[0])}</span>`).join('')}</div>`});
  for(const [g,R] of s.g){if(g)b.push({k:'sub',h:`<div class="lg"><b>${e(g.split('|')[0])}</b>${g.includes('|')?`<span>${e(g.split('|')[1])}</span>`:''}</div>`});R.forEach(r=>b.push({k:'row',h:`<div class="lr"${st}>${r.map(x=>`<div>${cell(x)}</div>`).join('')}</div>`}))}}
 return {run:d.title,land:d.land,b}}
const n=(k,w)=>`<b>${plur(k,w)}</b>`;
/* the Decision Brief's own blocks (live layout) */
const h2=t=>({k:'bar',h:`<h2 class="zp-h2">${t}</h2>`}),ln=(c,t)=>`<span class="zp-ln" style="--c:${c}">${t}</span>`,ul=L=>L.length>1?`<ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul>`:L[0];
const pips=w=>`<span class="zp-pp">${[1,2,3,4,5].map(i=>`<i${i<=w?' class="f"':''}></i>`).join('')}</span>`;
const D={
 index(){const R=DOCIX.flatMap(g=>g[1]),op=R.filter(r=>OPEN.test(r[3])).length;return plain({title:'Document Index',right:n(R.length,'Paper')+(op?`${op} Not Signed or Cleared`:''),secs:[{cols:[['Paper','minmax(0,1.35fr)'],['With','minmax(0,1fr)'],['What It Covers','minmax(0,1.1fr)'],['Status','92px'],['Kept In','112px']],g:DOCIX.map(([g,L])=>[g,L.map(r=>[{b:r[0]},r[1],r[2],{st:r[3]},r[4]])])}]})},
 drives(){const all=DRV.days.flatMap(d=>d[1]),bad=all.filter(c=>c.slice(2).filter(Boolean).length<DRV.copies).length;return plain({title:'Drive Log',right:`<b>${DRV.copies} Copies of Every Card</b>${bad?`${plur(bad,'Card')} Not on ${DRV.copies} Drives Yet`:'Every Card Is on '+DRV.copies+' Drives'}`,secs:[
  {t:'Drives',cols:[['Drive','minmax(0,1.2fr)'],['Who Has It','minmax(0,1fr)'],['Where It Is','minmax(0,1fr)'],['Last Checked','132px']],g:[['',DRV.drives.map(d=>[{b:d[0]},d[1],d[2],{st:d[3]}])]]},
  {t:'Cards',cols:[['Card','110px'],['From','130px'],...DRV.cols.map(c=>[c,'minmax(0,1fr)'])],g:DRV.days.map(([d,L])=>[d,L.map(c=>[{b:c[0]},c[1],...c.slice(2).map(x=>({st:x?'Copied':'Not Copied'}))])])}]})},
 subs(){return plain({title:'Submissions Log',land:1,right:n(SUBS.length,'Entry').replace('Entrys','Entries')+'1 Accepted',secs:[{cols:[['Entry Date','82px'],['Festival','minmax(0,1.6fr)'],['Cut','78px'],['Entry Fee','62px'],['Submitted Through','116px'],['Status','90px'],['Recommended By','102px'],['Notes','minmax(0,1.25fr)']],g:[['',SUBS.map(s=>[s[0],{b:s[1],l:[s[2],s[9]]},s[3],s[4],s[5],{st:s[6]},s[7],s[8]])]]}]})},
 brief(){const rec='A'; /* the option in My Recommendation */const b=[{h:hd('Decision Brief',FILM,'<b>Decide by Tue, Dec 22</b>6:00 PM')},
  {h:'<h2 class="zp-ques">Day 5 Runs 50 Minutes Over the 12-Hour Limit</h2><div class="zp-ft"><div><span>For</span> Max Reyes</div><div><span>From</span> Arsh Dhillon</div></div>'},
  h2('The Problem'),{h:'<p class="zp-p zp-prob">Day 5 is 12 hours 50 minutes, call to wrap. The 12-hour day is a rule: it isn’t traded, only cleared. It touches Marisol (Protect) and the farm stand (Fixed).</p>'},
  h2('If Nothing Is Decided'),{h:'<p class="zp-p">The last scene shoots after dark and the crew’s next call moves past 8:00 AM.</p>'},
  {h:`<div class="zp-tiles"><div class="zp-tile">${ln('#bd5103','Story')}<div class="zp-pr"><b>Scene 12, Truck</b>${pips(5)}</div><div class="zp-pr"><b>Scene 11, Farm Stand</b>${pips(4)}</div><span class="cap">2 scenes it protects</span></div><div class="zp-tile">${ln('#14666b','Schedule')}<div class="zp-du"><span class="lb">Day 5, 12 hr 50 min</span><div class="bar"><i style="width:81%"></i><i class="ov" style="left:81%;width:6%"></i><b style="left:81%"></b></div></div><span class="cap">Over the 12 hr day by 50 min</span></div><div class="zp-tile">${ln('#bd5103','Producer’s Brief')}<div class="zp-chs"><span class="zp-ch done">The Farm Stand, Fixed</span><span class="zp-ch done">Marisol, Protect</span></div></div></div>`},
  h2('The Options'),{h:`<div class="zp-opts" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[['A · Shoot Scene 12 as One Shot','Coverage',['$0','Saves 1 hr 5 min']],['B · Move Scene 11 to Day 4','Schedule',['$140','Day 4 grows to 7 hr 45 min']],['C · Add a Half Day','Schedule',['$1,260','Day 5 ends at 9 hr 10 min']]].map(o=>`<div><b>${o[0]}</b><span class="zp-kd">${o[1]}</span>${ul(o[2])}</div>`).join('')}</div>`},
  h2('Trade-Offs'),{h:`<table class="zp-t zp-tot"><thead><tr><th></th>${['A','B','C'].map(o=>`<th${o===rec?' class="rec"':''}>Option ${o}</th>`).join('')}</tr></thead><tbody>${[[ln('#bd5103','Story'),['Loses the reverse on Walt'],['Nothing lost'],['Nothing lost']],[ln('#14666b','Schedule'),['Day 5: 11 hr 45 min','4 setups fewer'],['Day 5: 10 hr 20 min','One company move on Day 4'],['Day 6 added','Wrap moves to Dec 24']],[ln('#2c5e34','Cost'),['$0'],['$140'],['$1,260']],[ln('#6d2d62','People'),['Kai plans the move'],['Luz is free Day 4'],['Crew asked for a sixth day']],['<b>Ask First</b>',['Kai Moreno'],['Rosa Whitcomb'],['Everyone called Day 5']],['<b>What Has to Be True</b>',['The truck can pull through in one take'],['The stand opens on a Tuesday'],['The insurance covers Dec 24']]].map(([n,...C])=>`<tr><td>${n}</td>${C.map(c=>`<td>${ul(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`},
  {h:'<table class="zp-t zp-mon"><thead><tr><th>Budget Lines Affected</th><th>Account</th><th>Kind</th><th>Amount</th></tr></thead><tbody><tr><td><b>Van rental, extra day</b></td><td>3500 Transportation</td><td>Direct Cost</td><td><b>+$140</b></td></tr><tr><td><b>Catering, half day</b></td><td>2700 Set Operations</td><td>Related Cost</td><td><b>+$310</b></td></tr></tbody></table>'},
  h2('My Recommendation'),{h:'<div class="zp-rec"><b>A · Shoot Scene 12 as One Shot</b><p>It costs nothing and keeps the last scene in daylight. This would change if the truck can’t pull through in one take.</p><span>Arsh Dhillon</span></div>'},
  h2('Max’s Response'),{h:'<div class="zp-resp"><div class="zp-cbx"><span><i></i>A</span><span><i></i>B</span><span><i></i>C</span><span><i></i>Something Else</span></div><div class="zp-lnr"><b>What It Costs Creatively</b><i></i><i></i></div><div class="zp-lnr"><b>Notes</b><i></i><i></i></div><div class="zp-sgl"><span>Max Reyes</span><span>Date</span></div></div>'}];return {run:'Decision Brief',b}},
 time(o){return o&&o.lay==='up'?timeUp():o&&o.lay==='side'?timeSide():timeShort()}
};
/* ---- Production Timeline. Positions come from the dates, so a stage's bar is as long as the stage */
const mo=s=>fm(s,{month:'short'}),rg=(a,z)=>{const y=a.slice(0,4)!==z.slice(0,4),m=!y&&a.slice(0,7)===z.slice(0,7);return `${md(a)}${y?', '+a.slice(0,4):''} to ${m?+z.slice(8):md(z)}, ${z.slice(0,4)}`};
function scale(w){const S=FT.stages,a=S.map(s=>s.a).sort()[0].slice(0,7)+'-01',l=S.map(s=>s.z).sort().at(-1),e1=new Date(+l.slice(0,4),+l.slice(5,7),1,12),d0=D0(a),span=e1-d0;
 const M=[];for(const d=new Date(d0);d<e1;d.setMonth(d.getMonth()+1))M.push([iso(d),(d-d0)/span*w]);return {x:s=>(D0(s)-d0)/span*w,M}}
const axis=(X,wide)=>`<div class="tx">${X.M.map(([d,x],i)=>{const y=!i||d.slice(5,7)==='01';return `<i class="${y?'y':''}" style="left:${x}px"></i><b style="left:${x+5}px">${mo(d)}</b>${y?`<em style="left:${x+5}px">${d.slice(0,4)}</em>`:''}`}).join('')}</div>`;
/* a milestone's mark: its shape is the kind; full = locked date, open = expected date, a check = done */
const MK={lock:'M2 2h12v12H2z',meet:'M8 .8 15.200 8 8 15.200.8 8z',due:'M8 1.200 15.400 14.400H.6z',show:'M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1z',shoot:'M1 4h14v8H1z'},KN=[['lock','Decision or Lock'],['meet','Meeting or Session'],['due','Deadline'],['show','Screening'],['shoot','Shoot']];
const mark=(k,st,c,x)=>`<svg class="mk5" viewBox="0 0 16 16" aria-hidden="true"${x||''}><path d="${MK[k]}" fill="${st==='exp'?'#fff':c}" stroke="${c}" stroke-width="1.800"/>${st==='done'?`<path d="${k==='due'?'M5.200 10.300l2 2 3.700-4.300':'M4.700 8.200l2.300 2.300 4.300-4.900'}" fill="none" stroke="#fff" stroke-width="1.900"/>`:''}</svg>`;
const key=()=>`<div class="ky">${KN.map(([k,n])=>`<span>${mark(k,'set','#111')}${n}</span>`).join('')}<i></i>${[['done','Done'],['set','Locked Date'],['exp','Expected Date']].map(([k,n])=>`<span>${mark('lock',k,'#111')}${n}</span>`).join('')}</div>`;
/* the whole film to scale: what's behind today is full color, what's ahead is a tint */
function strip(X,W,rh){const t=FT.now,S=FT.stages;return `<div class="mn">${axis(X,0)}<div class="rs" style="height:${S.length*rh+20}px"><i class="nw" style="left:${X.x(t)}px"></i><span class="nwl" style="left:${X.x(t)}px">Today</span>${S.map((s,i)=>{const a=X.x(s.a),z=X.x(s.z),y=20+i*rh,p=Math.max(0,Math.min(z,X.x(t))-a),sh=s.m.some(m=>m[2]==='shoot'),f=X.x(FT.shoot[0]),l=X.x(FT.shoot[1]);
 return `<i class="br" style="left:${a}px;width:${z-a}px;top:${y}px;border-color:${s.c};background:color-mix(in srgb,${s.c} 26%,#fff)">${p?`<i style="width:${p}px;background:${s.c}"></i>`:''}${sh?`<i style="left:${f-a}px;width:${Math.max(8,l-f)}px;background:${s.c}"></i>`:''}</i><span class="sn" style="${z<W*.72?`left:${z+11}px`:`right:${W-a+9}px`};top:${y}px">${e(s.n)}${sh?`<em>Shoot ${rg(...FT.shoot)}</em>`:''}</span>`}).join('')}</div></div>`}
const mrow=(s,m)=>`<div class="mr ${m[3]}">${mark(m[2],m[3],s.c)}<b>${md(m[0])}</b><span>${e(m[1])}</span></div>`;
/* team page: one line per piece of work, from its start to the deadline it ends with */
function timeSide(){const S=FT.stages,t=FT.now,all=WK.flatMap(g=>g[1].flatMap(w=>w[1]?[w[1],w[2]]:[])).sort(),W=556,D=x=>Date.parse(x+'T00:00Z');
 const a0=all[0].slice(0,7)+'-01',ze=new Date(D(all.at(-1).slice(0,7)+'-01'));ze.setUTCMonth(ze.getUTCMonth()+1);const z0=ze.toISOString().slice(0,10),x=d=>(D(d)-D(a0))/(D(z0)-D(a0))*W;
 const M=[];for(let d=new Date(D(a0));d<ze;d.setUTCMonth(d.getUTCMonth()+1))M.push(d.toISOString().slice(0,10));
 const mk=(k,st,c,px)=>mark(k==='ev'?'meet':'lock',st,c,px==null?'':` style="left:${px-6}px"`);
 const row=w=>{const [n,a,z,g,end,st,ev]=w;if(!a)return `<div class="wr"><b>${e(n)}</b><span class="nd">No Dates Yet</span><div class="wc"></div></div>`;
  const c=S[g].c,l=x(a),r=x(z),p=Math.max(0,Math.min(r,x(t))-l),lab=`<em>${e(end)}</em>${ev?`<span>${mk('ev',ev[2],c)}${e(ev[0])}, ${md(ev[1])}</span>`:''}`,L=r>W*.6;
  return `<div class="wr"><b>${e(n)}</b><span>${md(a)} to ${md(z)}</span><div class="wc"><i class="br" style="left:${l}px;width:${Math.max(4,r-l)}px;border-color:${c};background:color-mix(in srgb,${c} 26%,#fff)">${p?`<i style="width:${p}px;background:${c}"></i>`:''}</i>${ev?mk('ev',ev[2],c,x(ev[1])):''}${mk('dl',st,c,r)}<div class="wl" style="${L?`right:${W-l+8}px`:`left:${r+11}px`}">${lab}</div></div></div>`};
 const head=`<div class="wh"><b>Work</b><b>Start to Deadline</b><div>${M.map((d,i)=>`<span style="left:${x(d)}px"${i===0||d.slice(5,7)==='01'?' class="y"':''}>${i===0||d.slice(5,7)==='01'?`<em>${d.slice(0,4)}</em>`:''}${mo(d)}</span>`).join('')}</div></div>`;
 return {run:'Production Timeline',land:1,date:wd(t)+', '+t.slice(0,4),b:[{h:hd('Production Timeline',FILM,`<b>Shooting ${rg(...FT.shoot)}</b>${mo(all[0])} ${all[0].slice(0,4)} to ${mo(all.at(-1))} ${all.at(-1).slice(0,4)}`)},
  {h:`<div class="wk">${head}<div class="wg"><div class="gl">${M.slice(1).map(d=>`<i style="left:${x(d)}px"></i>`).join('')}<i class="td" style="left:${x(t)}px"><u>Today</u></i></div>${WK.map(g=>`<section><h3>${e(g[0])}</h3><div>${g[1].map(row).join('')}</div></section>`).join('')}</div></div>`},
  {h:`<div class="ky">${S.map(s=>`<span><s style="background:${s.c}"></s>${e(s.n)}</span>`).join('')}<i></i><span>${mark('lock','set','#111')}Deadline</span><span>${mark('meet','set','#111')}Event</span><i></i>${[['done','Done'],['set','Locked Date'],['exp','Expected Date']].map(([k,n])=>`<span>${mark('lock',k,'#111')}${n}</span>`).join('')}</div>`}]}}
/* a short film: weeks across the page, so every bar is wide enough to hold its own name */
function timeShort(){const F=SF,N=126,K=(960-N)/F.weeks,D=x=>Date.parse(x+'T00:00Z')/864e5,x=(d,o)=>(D(d)-D(F.a)+(o||0))/7*K,H=F.rows.length*59+4,add=(d,n)=>new Date((D(d)+n)*864e5).toISOString().slice(0,10);
 const wk=[...Array(F.weeks)].map((_,i)=>add(F.a,i*7)),sx=x(F.shoot[0]);
 return {run:'Production Timeline',film:F.film,land:1,date:wd(F.now)+', '+F.now.slice(0,4),b:[{h:hd('Production Timeline',F.film,`<b>Shooting ${rg(...F.shoot)}</b>${Math.floor((D(F.shoot[0])-D(F.now))/7)} Weeks to Go`)},
 {h:`<div class="sf"><div class="sa">${wk.map((d,i)=>{const m=i===0||d.slice(5,7)!==wk[i-1].slice(5,7);return `<div style="left:${N+i*K}px">${m?`<b>${fm(d,{month:'long'})}</b>`:''}<span>${+d.slice(8)}</span></div>`}).join('')}</div>
 <div class="sb" style="height:${H}px"><div class="sh" style="left:${N+sx}px;width:${x(F.shoot[1],1)-sx}px"></div><b class="sl" style="right:${960-N-sx+7}px">Shoot</b>
 ${F.gates.map(g=>`<div class="sg" style="left:${N+x(g[0],1)-2}px"><b>${e(g[1])}</b></div>`).join('')}
 ${F.rows.map(([n,W,L],i)=>`<div class="sr" style="top:${i*59+8}px"><h3>${e(n)}</h3><div>${W.map(([t,a,z,c])=>`<i class="c${c}" style="left:${x(a)}px;width:${x(z,1)-x(a)-2}px">${e(t)}</i>`).join('')}${L.map(([t,d,s])=>`<u style="left:${x(d,1)-2}px"></u><em style="right:${960-N-x(d,1)+2}px">${e(t)}</em>`).join('')}</div></div>`).join('')}</div></div>`},{h:`<div class="ky">${[['Development','#8a6f35'],['Pre-Production','#3f6273'],['Physical Production','#8f4a34']].map(([n,c])=>`<span><s style="background:${c}"></s>${n}</span>`).join('')}</div>`}]}}
function timeUp(){const X=scale(720),S=FT.stages,t=FT.now,cur=S.filter(s=>s.a<=t&&s.z>=t);
 return {run:'Production Timeline',date:wd(t)+', '+t.slice(0,4),b:[{h:hd('Production Timeline',FILM,`<b>Now in ${e(cur.map(s=>s.n).join(' and '))}</b>Expected Completion ${mo(FT.done)} ${FT.done.slice(0,4)}`)},
  {h:`<div class="who"><div><span>Director</span>${e(FT.director)}</div><div><span>Producer</span>${e(FT.producer)}</div><div><span>Film</span>${e(FT.kind)}</div><div><span>Shoot Dates</span>${rg(...FT.shoot)}</div></div>`},{h:strip(X,720,20)},
  ...S.map(s=>({k:'row',h:`<section class="gs" style="border-color:${s.c}"><div><h3 style="color:${s.c}">${e(s.n)}</h3><p>${rg(s.a,s.z)}</p>${s.z<t?'<p class="nowp">Complete</p>':s.a<=t?'<p class="nowp">In Progress</p>':''}</div><ul>${s.act.map(x=>`<li>${e(x)}</li>`).join('')}</ul><div>${s.m.filter(m=>m[4]).map(m=>mrow(s,m)).join('')}</div></section>`})),{h:key()}]}}
