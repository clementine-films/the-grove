/* Shot List revision and Festival Plans Compared (her ask, Dec 22, 7:55 AM). Shots, festivals and dates are made up. */
const REV={name:'Blue Revision',c:'#a8c8f5',day:2,date:'Sun, Dec 20',by:'Max Reyes, Director',at:'Dec 17',
 sc:[['7','Orchard, Barn','EXT','Dusk','1 4/8 pages',[
  ['7A','Wide',['35mm','50mm'],'Sticks','Static','C','The rows at dusk. June walks in from the left.','June','3'],
  ['7B','Medium','50mm','Sticks','Pan','C','Walt reaches the barn and stops at the door.','Walt',['4','2']],
  ['7C','MCU','50mm','Handheld',['Follow','Static'],'C',['Walt drags the ladder toward the barn door.','Walt picks up the ladder.'],'Walt','3'],
  ['7D','Insert','85mm','Sticks','Static','C','The broken rung, close.','','2','add'],
  ['7E','Two Shot','35mm','Sticks','Static','C','June and Walt look up at the loft.',['June','Walt'],'3','cut']]],
 ['8','Barn','INT','Night','2 1/8 pages',[
  ['8A','Master','21mm','Sticks','Static','A','June lights the lamp. The room comes up around her.',['June','Walt'],'4'],
  ['8B','CU','85mm','Sticks','Static',['B>','A'],'June reads the last page.','June','4'],
  ['8C','OTS','50mm','Sticks','Static','B','Walt over June’s shoulder.',['June','Walt'],'3'],
  ['8D','Insert','85mm','Slider','Push In','B','The signature line on the sale papers.','','2','add']]]]};
const PLANS={by:['Jul 16, 2027','Hudson Valley Shorts Submission Deadline'],fest:[
 {n:'World Premiere',g:'At a major festival, in Jan 2028',cur:1,f:'$265',last:['Apr 7, 2028','Brooklyn Rooftop Shorts'],prem:'World, at First Light Festival',osc:['First Light Festival','Riverside'],on:'Sep 1, 2028',
  r:[[['First Light Festival','Sep 10, 2027'],['Riverside International Film Festival','Oct 1, 2027']],[['Northern Lakes Film Festival','Jan 14, 2028'],['Mercer Street Student Showcase','Feb 4, 2028']],[['Brooklyn Rooftop Shorts','Mar 3, 2028']]],
  by:['Sep 10, 2027','The submission deadline for First Light Festival. If you don’t submit, this plan has no major premiere.'],
  up:[['An October 2027 premiere','because you don’t submit to Hudson Valley Shorts. The first screening moves to Jan 2028.'],['$125','because these festivals charge more to submit.'],['The option to switch plans','because three Regional Premiere deadlines pass before First Light answers on Dec 10.']],
  no:['Submit to Northern Lakes by Jan 14, 2028','The last “Round A” answer comes Dec 17, four weeks earlier.']},
 {n:'Regional Premiere',g:'Close to where it was shot, in Oct 2027',f:'$140',last:['Apr 7, 2028','Brooklyn Rooftop Shorts'],prem:'New York, at Hudson Valley Shorts',osc:[],on:'Jul 1, 2028',
  r:[[['Hudson Valley Shorts','Jul 16, 2027'],['Cape Shorts Week','Jul 30, 2027']],[['Low Country Film Festival','Sep 17, 2027'],['Northern Lakes Film Festival','Jan 14, 2028']],[['Brooklyn Rooftop Shorts','Mar 3, 2028']]],
  by:['Jul 16, 2027','The submission deadline for Hudson Valley Shorts. If you don’t submit, this plan has no New York premiere.'],
  up:[['The world premiere','once an audience sees the film at Hudson Valley Shorts in Oct 2027. Submitting or getting in doesn’t use it up.'],['First Light and Riverside','because both only take films that haven’t screened anywhere.'],['A route to the Oscars','because winning the jury award at either one makes the film eligible.']],
  no:['Submit to Low Country by Sep 17, 2027, before you hear back','The last “Round A” answer doesn’t come until Oct 8.']}]};
{const chg=v=>Array.isArray(v)&&v.length===2;
 D.rev=()=>{const F=['Shot','Type','Lens','Rig','Movement','Light','Action','Cast','Takes'],all=REV.sc.flatMap(s=>s[5]);const LID=v=>`<i class="lid${v[0]==='C'?' nat':''}">${v[0]}</i>${v[1]==='>'?'<svg class="tnr" viewBox="0 0 32 32" aria-label="Turnaround"><path d="M6 28V14a10 10 0 0 1 20 0v14M21 23l5 5 5-5"/></svg>':''}`;const lab=(n,L)=>L.length?`<h3>${n}</h3><p>${L.map(x=>`<span>${x}</span>`).join(' ')}</p>`:'';
  const add=all.filter(r=>r[9]==='add').map(r=>r[0]),cut=all.filter(r=>r[9]==='cut').map(r=>r[0]);
  const ch=all.filter(r=>!r[9]&&F.some((f,i)=>i&&i!==7&&chg(r[i]))).map(r=>r[0]);
  const b=[{h:hd('Shot List',FILM,`<b>Day ${REV.day}</b>${REV.date}<br>Revised ${REV.at} by ${REV.by}`).replace('</h1>',`<i class="rvc" style="background:${REV.c}">${REV.name}</i></h1>`)},
   {h:`<div class="rvs" style="--r:${REV.c}">${lab('Added',add)}${lab('Omitted',cut)}${lab('Changed',ch)}</div>`},
   {k:'ch',h:`<div class="rvt rvh">${F.map(f=>`<span>${f}</span>`).join('')}<span></span></div>`}];
  for(const [n,set,ie,tod,pg,R] of REV.sc){b.push({k:'sub',h:`<div class="lg rvsc"><b>Scene ${n}, ${e(set)}</b><span>${ie}, ${tod}, ${pg}</span></div>`});
   for(const r of R){const t=r[9]||'',any=t||r.some((v,i)=>i!==7&&chg(v));
    b.push({k:'row',h:`<div class="rvt ${t}" style="--r:${REV.c}">${F.map((f,i)=>{const v=r[i],c=i!==7&&chg(v);return `<div class="${c?'cg':''}">${i===0?`<b>${v}</b>`:i===7?`${Array.isArray(v)?v.map(e).join('<br>'):e(v)}`:c?`<b>${i===5?LID(v[0]):e(v[0])}</b><small>${i===5?LID(v[1]):e(v[1])}</small>`:i===5?LID(v):e(v)}</div>`}).join('')}<div class="as">${any?'*':''}</div></div>`})}}
  return {run:`Shot List, Day ${REV.day}, ${REV.name}`,land:1,b}};
 D.plans=()=>{const P=PLANS.fest,W=`--n:${P.length}`,row=(l,f,c)=>({k:'row',h:`<div class="fcr ${c||''}" style="${W}"><b>${l}</b>${P.map((p,i)=>`<div>${f(p,i)}</div>`).join('')}</div>`});
  const two=k=>p=>`<strong>${e(p[k][0])}</strong><small>${e(p[k][1])}</small>`;
  /* every deadline on a small calendar, a row for each plan, the same month under the same month */
  const all=P.map(p=>p.r.flatMap((R,k)=>R.map(([n,d])=>({n,k,t:new Date(d)}))).sort((a,b)=>a.t-b.t)),ts=all.flat().map(x=>x.t).sort((a,b)=>a-b),M=[];for(let d=new Date(ts[0].getFullYear(),ts[0].getMonth(),1);d<=ts[ts.length-1];d=new Date(d.getFullYear(),d.getMonth()+1,1))M.push(d);
  const G=`grid-template-columns:repeat(${M.length},minmax(0,1fr))`,same=(a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth();
  const nms=mine=>mine.length?`<ul>${mine.map(x=>`<li><b>${x.t.getDate()}</b><span>${e(x.n)}</span></li>`).join('')}</ul>`:'';
  /* a full year of entries: every plan's calendar first, so they still sit one above the other, then the names */
  const big=Math.max(...all.flatMap(L=>M.map(m=>L.filter(x=>same(x.t,m)).length)))>4;const cal=(L,m)=>{const mine=L.filter(x=>same(x.t,m)),n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),by={};mine.forEach(x=>{const d=x.t.getDate();by[d]=Math.min(by[d]??9,x.k)});
   return `<div class="cm"><div class="cg7">${'<i></i>'.repeat(m.getDay())}${Array.from({length:n},(_,i)=>`<i class="${by[i+1]!=null?'k'+by[i+1]:''}">${i+1}</i>`).join('')}</div>${big?'':nms(mine)}</div>`};
  const both=P.length>1?all[0].filter(x=>all.every(L=>L.some(y=>y.n===x.n&&+y.t===+x.t))):[],mdy=t=>t.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
  return {run:'Festival Planning Comparison',land:1,b:[{h:hd('Festival Planning Comparison',FILM,`<b>Choose by ${PLANS.by[0]}</b>${PLANS.by[1]}`).replace('class="hd"','class="hd nl"')},
   {k:'ch',h:`<div class="fcr fch" style="${W}"><b></b>${P.map(p=>`<div class="${p.cur?'cur':''}"><h2>${e(p.n)}</h2><p>${e(p.g)}</p></div>`).join('')}</div>`},
   {k:'sub',h:'<div class="fcg first">Decision Points</div>'},row('Commit By',two('by')),row('What You Give Up by Following This Plan',p=>`<ul>${p.up.map(u=>`<li><strong>${e(u[0])}</strong>, ${e(u[1])}</li>`).join('')}</ul>`),row('If “Round A” Says No',two('no')),
   {k:'sub',h:'<div class="fcg cr">At a Glance</div>'},row('Submission Fees',p=>`${p.f} for ${p.r.flat().length} festivals`),row('Final Festival Notification',p=>`${p.last[0]}, from ${e(p.last[1])}`),row('Premiere Used',p=>e(p.prem)),row('Oscar Eligibility',p=>p.osc.length?`Only by winning the jury award at ${e(p.osc.join(' or '))}`:'No festival in this plan can make the film eligible'),row('Planned Online Release',p=>p.on),
   {k:'page',run:'Festival Planning Comparison'},{h:`<div class="cph"><h2>Submission Calendar</h2><p>${[0,1,2].map(k=>`<span><i class="k${k}"></i>“Round ${'ABC'[k]}”</span>`).join('')}</p></div>`},
   {h:`<div class="cmh" style="${G}">${M.map((m,i)=>`<b>${m.toLocaleDateString('en-US',{month:M.length>9?'short':'long'})}${!i||!m.getMonth()?` <em>${m.getFullYear()}</em>`:''}</b>`).join('')}</div>`},
   ...P.map((p,i)=>({k:'row',h:`<section class="cpr"><h3 class="${p.cur?'cur':''}">${e(p.n)}</h3><div class="cmr" style="${G}">${M.map(m=>cal(all[i],m)).join('')}</div></section>`})),
   ...(big?P.map((p,i)=>({k:'row',h:`<section class="cpr"><h3 class="${p.cur?'cur':''}">${e(p.n)}, ${all[i].length} Festivals</h3><div class="cmr" style="${G}">${M.map(m=>`<div class="cm">${nms(all[i].filter(x=>same(x.t,m)))}</div>`).join('')}</div></section>`})):[]),...(both.length?[{h:`<div class="cpb"><h3>Worth Submitting to Either Way</h3>${both.map(x=>`<span><b>${mdy(x.t)}</b>${e(x.n)}</span>`).join('')}</div>`}]:[])]}}}
