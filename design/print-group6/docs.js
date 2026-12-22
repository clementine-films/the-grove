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
 out.forEach((p,i)=>{if(doc.fill)doc.fill(p);p.insertAdjacentHTML('beforeend',`<footer class="pf">${opt.mark?'<span class="mk">Clementine Films • The Grove</span>':''}<span class="nm">${FILM} · ${doc.who?`${doc.run}, ${doc.who[p.dataset.w]}`:doc.run}</span><span>${doc.date||'Tue, Dec 22, 2026'}</span><span>Page ${i+1} of ${out.length}</span></footer>`);p.remove()});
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
 time(){const b=[];TL.forEach(([r,h],i)=>{r=r.replace(' – ',' to ').replace(/, (\d{4}) to (.*), \1$/,' to $2, $1');if(i)b.push({k:'page',run:'Production Timeline, '+r});else b.push({h:hd('Production Timeline',FILM,`<b>${r}</b>Page 1 of the Dates`.replace('Page 1 of the Dates',''))});b.push({h})});return {run:'Production Timeline',land:1,b}}
};
