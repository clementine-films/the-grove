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
const PLANS={fest:[
 {n:'Premiere First',g:'A world premiere at a major festival',cur:1,f:'$265',wait:'11 months',prem:['World at First Light Festival'],award:'2 qualifying festivals',on:'Jun 1, 2028',
  r:[[['First Light Festival','Sep 10, 2027'],['Riverside International Film Festival','Oct 1, 2027']],[['Hudson Valley Shorts','Jan 14, 2028'],['Northern Lakes Film Festival','Feb 4, 2028']],[['Brooklyn Rooftop Shorts','Mar 3, 2028']]],
  best:[['Jan 2028','First Light Festival, world premiere'],['Mar 2028','Riverside International Film Festival'],['Jun 2028','Online release']],worst:[['Dec 2027','No from every Round A festival'],['May 2028','Premiere at Hudson Valley Shorts'],['Jun 2028','Online release']]},
 {n:'Regional First',g:'An early premiere close to where it was shot',f:'$140',wait:'5 months',prem:['New York at Hudson Valley Shorts'],award:'None',on:'Mar 1, 2028',
  r:[[['Hudson Valley Shorts','Jul 16, 2027'],['Mercer Street Student Showcase','Jul 30, 2027']],[['Northern Lakes Film Festival','Sep 3, 2027'],['Low Country Film Festival','Sep 17, 2027']],[['Brooklyn Rooftop Shorts','Nov 5, 2027']]],
  best:[['Oct 2027','Hudson Valley Shorts, New York premiere'],['Nov 2027','Low Country Film Festival'],['Mar 2028','Online release']],worst:[['Oct 2027','No from every Round A festival'],['Dec 2027','Premiere at Northern Lakes Film Festival'],['Mar 2028','Online release']]}]};
{const chg=v=>Array.isArray(v)&&v.length===2;
 D.rev=()=>{const F=['Shot','Type','Lens','Rig','Movement','Light','Action','Cast','Takes'],all=REV.sc.flatMap(s=>s[5]);const LID=v=>`<i class="lid${v[0]==='C'?' nat':''}">${v[0]}</i>${v[1]==='>'?'<svg class="tnr" viewBox="0 0 32 32" aria-label="Turnaround"><path d="M6 28V14a10 10 0 0 1 20 0v14M21 23l5 5 5-5"/></svg>':''}`;const lab=(n,L)=>L.length?`<div><h3>${n}</h3>${L.map(x=>`<span>${x}</span>`).join('')}</div>`:'';
  const add=all.filter(r=>r[9]==='add').map(r=>`<b>${r[0]}</b>`),cut=all.filter(r=>r[9]==='cut').map(r=>`<b>${r[0]}</b>`);
  const ch=all.filter(r=>!r[9]).map(r=>[r[0],F.map((f,i)=>i&&i!==7&&chg(r[i])?f:'').filter(Boolean)]).filter(x=>x[1].length).map(([n,L])=>`<b>${n}</b> ${L.join(', ')}`);
  const b=[{h:hd('Shot List',FILM,`<b>Day ${REV.day}</b>${REV.date}<br>Revised ${REV.at} by ${REV.by}`).replace('</h1>',`<i class="rvc" style="background:${REV.c}">${REV.name}</i></h1>`)},
   {h:`<div class="rvs" style="--r:${REV.c}">${lab('Added',add)}${lab('Omitted',cut)}${lab('Changed',ch)}</div>`},
   {k:'ch',h:`<div class="rvt rvh">${F.map(f=>`<span>${f}</span>`).join('')}<span></span></div>`}];
  for(const [n,set,ie,tod,pg,R] of REV.sc){b.push({k:'sub',h:`<div class="lg rvsc"><b>Scene ${n}, ${e(set)}</b><span>${ie}, ${tod}, ${pg}</span></div>`});
   for(const r of R){const t=r[9]||'',any=t||r.some((v,i)=>i!==7&&chg(v));
    b.push({k:'row',h:`<div class="rvt ${t}" style="--r:${REV.c}">${F.map((f,i)=>{const v=r[i],c=i!==7&&chg(v);return `<div class="${c?'cg':''}">${i===0?`<b>${v}</b>`:i===7?`${Array.isArray(v)?v.map(e).join('<br>'):e(v)}`:c?`<b>${i===5?LID(v[0]):e(v[0])}</b><small>${i===5?LID(v[1]):e(v[1])}</small>`:i===5?LID(v):e(v)}</div>`}).join('')}<div class="as">${any?'*':''}</div></div>`})}}
  return {run:`Shot List, Day ${REV.day}, ${REV.name}`,land:1,b}};
 D.plans=()=>{const P=PLANS.fest,W=`--n:${P.length}`;const names=P.map(p=>new Set(p.r.flat().map(f=>f[0])));const only=(i,n)=>P.length>1&&names.every((s,k)=>k===i||!s.has(n));
  const dif=k=>new Set(P.map(p=>String(p[k]))).size>1;const row=(l,f,c)=>({k:'row',h:`<div class="fcr ${c||''}" style="${W}"><b>${l}</b>${P.map((p,i)=>`<div>${f(p,i)}</div>`).join('')}</div>`});const grp=t=>({k:'sub',h:`<div class="lg"><b>${t}</b></div>`});
  const path=L=>`<ol>${L.map(([d,t])=>`<li><b>${e(d)}</b><span>${e(t)}</span></li>`).join('')}</ol>`;
  return {run:'Festival Plans Compared',land:1,b:[{h:hd('Festival Plans Compared',FILM,`<b>${P.length} Plans</b>`)},
   {h:`<div class="fcr fch" style="${W}"><b></b>${P.map(p=>`<div>${p.cur?'<em>Current Plan</em>':''}<h2>${e(p.n)}</h2><p>${e(p.g)}</p></div>`).join('')}</div>`},
   row('Festivals',p=>`<strong>${p.r.flat().length}</strong>`),row('Entry Fees',p=>`<strong>${p.f}</strong>`),row('Longest Wait for an Answer',p=>`<strong>${p.wait}</strong>`),row('Premiere Used',p=>p.prem.map(e).join('<br>')),row('Award Eligibility',p=>e(p.award)),row('Planned Online Release',p=>p.on),
   grp('Submission Deadlines'),...['Round A','Round B','Round C'].map((t,k)=>row(t,(p,i)=>`<ul class="fl2">${p.r[k].map(([n,d])=>`<li><span>${only(i,n)?`<u>${e(n)}</u>`:e(n)}</span><b>${d}</b></li>`).join('')}</ul>`)),
   grp('How It Could Go'),row('Best Case',p=>path(p.best)),row('Worst Case',p=>path(p.worst))]}}}
