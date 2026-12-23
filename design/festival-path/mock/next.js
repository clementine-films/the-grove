/* Shot List revision (her ask, Dec 22, 7:55 AM). The shots are made up. */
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
  return {run:`Shot List, Day ${REV.day}, ${REV.name}`,land:1,b}};}
