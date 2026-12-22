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
const PLANS={by:['Jul 16, 2027','Hudson Valley Shorts Deadline'],fest:[
 {n:'Premiere First',g:'A world premiere at a major festival',cur:1,f:'$265',last:'Apr 7, 2028',lastN:'10 months after picture lock',prem:['World at First Light Festival'],award:'2 qualifying festivals',on:'Sep 1, 2028',
  r:[[['First Light Festival','Sep 10, 2027'],['Riverside International Film Festival','Oct 1, 2027']],[['Northern Lakes Film Festival','Jan 14, 2028'],['Mercer Street Student Showcase','Feb 4, 2028']],[['Brooklyn Rooftop Shorts','Mar 3, 2028']]],
  dec:[['Sep 10, 2027','First Light Festival closes, and the world premiere with it.'],['An October premiere','The first screening is Jan 2028, three months later, for $125 more. Three Regional First festivals close before First Light answers.'],['Enter Northern Lakes by Jan 14, 2028','The last Round A answer is due Dec 17, four weeks earlier.']]},
 {n:'Regional First',g:'An early premiere close to where it was shot',f:'$140',last:'Apr 7, 2028',lastN:'10 months after picture lock',prem:['New York at Hudson Valley Shorts'],award:'None',on:'Jul 1, 2028',
  r:[[['Hudson Valley Shorts','Jul 16, 2027'],['Cape Shorts Week','Jul 30, 2027']],[['Low Country Film Festival','Sep 17, 2027'],['Northern Lakes Film Festival','Jan 14, 2028']],[['Brooklyn Rooftop Shorts','Mar 3, 2028']]],
  dec:[['Jul 16, 2027','Hudson Valley Shorts closes, and the New York premiere with it.'],['The world premiere','Playing Hudson Valley Shorts in Oct 2027 rules out First Light and Riverside, the only two festivals that qualify for awards.'],['Enter Low Country by Sep 17, 2027, before you hear back','The last Round A answer isn’t due until Oct 8.']]}]};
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
 D.plans=()=>{const P=PLANS.fest,W=`--n:${P.length}`;const row=(l,f,c)=>({k:'row',h:`<div class="fcr ${c||''}" style="${W}"><b>${l}</b>${P.map((p,i)=>`<div>${f(p,i)}</div>`).join('')}</div>`});const grp=t=>({k:'sub',h:`<div class="fcg">${t}</div>`});
  const yr=d=>d.slice(-4),span=R=>{const a=R[0][1],z=R[R.length-1][1];return a===z?a:`${yr(a)===yr(z)?a.replace(/, \d+$/,''):a} to ${z}`};
  const rd=k=>p=>{const R=p.r[k];return R&&R.length?`<strong>${R.length} ${R.length===1?'festival':'festivals'}, ${span(R)}</strong><small>First deadline: ${e(R[0][0])}</small>`:'None'};
  const dec=k=>p=>`<strong>${e(p.dec[k][0])}</strong><small>${e(p.dec[k][1])}</small>`;
  return {run:'Festival Plans Compared',land:1,b:[{h:hd('Festival Plans Compared',FILM,`<b>Choose by ${PLANS.by[0]}</b>${PLANS.by[1]}`).replace('class="hd"','class="hd nl"')},
   {k:'ch',h:`<div class="fcr fch" style="${W}"><b></b>${P.map(p=>`<div class="${p.cur?'cur':''}"><h2>${e(p.n)}</h2><p>${e(p.g)}</p></div>`).join('')}</div>`},
   grp('Decision Points'),row('Commit By',dec(0)),row('What You Give Up',dec(1)),row('If Round A Says No',dec(2)),
   grp('At a Glance'),row('Entry Fees',p=>`${p.f} for ${p.r.flat().length} festivals`),row('Last Answer Expected',p=>`${p.last}, ${p.lastN}`),row('Premiere Used',p=>p.prem.map(e).join('<br>')),row('Award Eligibility',p=>e(p.award)),row('Planned Online Release',p=>p.on),
   grp('Submission Deadlines'),row('Round A',rd(0)),row('Round B',rd(1)),row('Round C',rd(2))]}}}
