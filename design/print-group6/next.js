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
/* one set of festivals; both plans, the print and the screen all read it. takes = the premiere it asks for, ch = the Reach / Realistic / Safety tag */
const FS={
 hv:{n:'Hudson Valley Shorts',s:'Hudson Valley',dl:'2027-07-16',an:'2027-09-24',sc:'2027-10-14',takes:'New York',ch:'Realistic',ny:1},
 cs:{n:'Cape Shorts Week',s:'Cape Shorts',dl:'2027-07-30',an:'2027-10-08',sc:'2027-11-04',ch:'Safety'},
 fl:{n:'First Light Festival',s:'First Light',dl:'2027-09-10',an:'2027-12-10',sc:'2028-01-20',takes:'World',ch:'Reach',buy:1,osc:1},
 lc:{n:'Low Country Film Festival',s:'Low Country',dl:'2027-09-17',an:'2027-12-03',sc:'2028-02-10',ch:'Realistic'},
 rv:{n:'Riverside International Film Festival',s:'Riverside',dl:'2027-10-01',an:'2027-12-17',sc:'2028-03-09',takes:'World',ch:'Reach',osc:1},
 nl:{n:'Northern Lakes Film Festival',s:'Northern Lakes',dl:'2028-01-14',an:'2028-03-10',sc:'2028-05-04',ch:'Realistic'},
 ms:{n:'Mercer Street Student Showcase',s:'Mercer Street',dl:'2028-02-04',an:'2028-03-03',sc:'2028-04-13',ch:'Safety',ny:1},
 br:{n:'Brooklyn Rooftop Shorts',s:'Brooklyn Rooftop',dl:'2028-03-03',an:'2028-04-07',sc:'2028-06-02',ch:'Safety',ny:1}};
const PLANS={fest:[
 {n:'World Premiere',g:'At a major festival, in Jan 2028',cur:1,f:'$265',last:['Apr 7, 2028','Brooklyn Rooftop Shorts'],on:'Sep 1, 2028',r:[['fl','rv'],['nl','ms'],['br']],
  ready:['Ready, with final sound','Picture lock is Jun 4 and the final mix is Jul 30. Both come before First Light’s deadline on Sep 10.'],
  sw:['Oct 1, 2027','Riverside closes. It’s the last festival here that takes a world premiere.'],
  pr:[['Possible','First Light Festival, a Reach.'],['Possible, with a win','Only the jury award at First Light or Riverside makes the film eligible.'],['Not first','Mercer Street, in Apr 2028, comes after First Light.']],
  pace:['Spread Out','One deadline at a time. Nothing is due for 15 weeks while First Light and Riverside decide.']},
 {n:'Regional Premiere',g:'Close to where it was shot, in Oct 2027',f:'$140',last:['Apr 7, 2028','Brooklyn Rooftop Shorts'],on:'Jul 1, 2028',r:[['hv','cs'],['lc','nl'],['br']],
  ready:['Ready, without final sound','Hudson Valley closes on Jul 16, two weeks before the final mix. Check that it takes a work in progress.'],
  sw:['Jul 30, 2027','Cape Shorts closes. After that, the earliest screening left in this plan is Feb 2028.'],
  pr:[['No','The film screens at Hudson Valley first.'],['No','No festival in this plan can make the film eligible.'],['Likely','Hudson Valley Shorts, a Realistic.']],
  pace:['Front-Loaded','Three of five are due in nine weeks, starting before the film has final sound. Then nothing for 17 weeks.']}],
 prio:['A World Premiere Where Buyers Go','Oscar Eligibility','A New York Audience First'],
 /* if you get in: who answers, what a yes rules out, what stays open, what to do */
 yes:[['hv','Your 1st and 2nd priorities','This is the hardest choice in either plan. First Light won’t answer for another 11 weeks. Ask Hudson Valley how long you have to reply.'],
  ['cs','Your 1st and 2nd priorities','Say yes only if you already said yes to Hudson Valley. On its own, it trades a world premiere for a Safety.'],
  ['lc','A second route to your 2nd priority','Wait one week for First Light. If First Light says yes, you can do both, because it screens first.'],
  ['fl','','Say yes. Withdraw from Riverside before it answers on Dec 17.'],
  ['rv','','Say yes, unless you already said yes to Low Country, which screens four weeks earlier.'],
  [['ms','nl','br'],'','Say yes to all three. They screen in three different months.']],
 no:['First Light and Riverside both say no','You no longer have a world premiere to protect. Say yes to Low Country, and submit to Northern Lakes by Jan 14.']};
let PR=[0,1,2];const nth=i=>['1st','2nd','3rd','4th'][i];
/* what a yes costs, in the order she ranked: 0 needs First Light, 1 needs First Light or Riverside, 2 is a New York audience first */
const costs=o=>{if(!o.length)return '';const fl=o.includes('fl'),rv=o.includes('rv'),L=[];if(fl)L.push(PR.indexOf(0));if(fl&&rv)L.push(PR.indexOf(1));L.sort();return L.length?`Your ${L.map(nth).join(' and ')} ${L.length>1?'priorities':'priority'}`:rv?`A second route to your ${nth(PR.indexOf(1))} priority`:''};
const outBy=k=>Object.keys(FS).filter(g=>g!==k&&FS[g].takes==='World'&&FS[g].sc>FS[k].sc);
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
 const dt=x=>new Date(x+'T12:00'),mdy=x=>dt(x).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),WK=864e5*7;
 D.plans=()=>{const P=PLANS.fest,W=`--n:${P.length}`,T='Festival Planning Comparison',row=(l,f,c)=>({k:'row',h:`<div class="fcr ${c||''}" style="${W}"><b>${l}</b>${P.map((p,i)=>`<div>${f(p,i)}</div>`).join('')}</div>`}),two=x=>`<strong>${e(x[0])}</strong><small>${e(x[1])}</small>`;
  const wide=(l,x)=>({k:'row',h:`<div class="fcr wd" style="${W}"><b>${l}</b><div>${two(x)}</div></div>`}),grp=(t,c)=>({k:'sub',h:`<div class="fcg ${c||''}">${t}</div>`}),names=L=>L.map(k=>e(FS[k].s)).join(', ');
  const all=P.map(p=>p.r.flatMap((R,k)=>R.map(id=>({id,k,n:FS[id].n,t:dt(FS[id].dl)}))).sort((a,b)=>a.t-b.t)),ts=all.flat().map(x=>x.t).sort((a,b)=>a-b),M=[];for(let d=new Date(ts[0].getFullYear(),ts[0].getMonth(),1);d<=ts[ts.length-1];d=new Date(d.getFullYear(),d.getMonth()+1,1))M.push(d);
  const G=`grid-template-columns:repeat(${M.length},minmax(0,1fr))`,same=(a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth(),mi=t=>M.findIndex(m=>same(t,m));
  /* the footprint: a block for each deadline in the week it falls, one plan above the line and the other below */
  const foot=M.map(m=>`<div class="fm">${[0,1,2,3].map(w=>`<div class="fw">${P.map((p,i)=>`<div class="fs">${all[i].filter(x=>same(x.t,m)&&Math.min(3,Math.floor((x.t.getDate()-1)/7))===w).map(x=>`<i class="k${x.k}"></i>`).join('')}</div>`).join('')}</div>`).join('')}</div>`).join('');
  const cal=(L,m)=>{const mine=L.filter(x=>same(x.t,m)),n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),by={};mine.forEach(x=>{const d=x.t.getDate();by[d]=Math.min(by[d]??9,x.k)});
   return `<div class="cg7${mine.length>1?' bz':''}" style="--z:${Math.min(60,mine.length*14)}%">${'<i></i>'.repeat(m.getDay())}${Array.from({length:n},(_,i)=>`<i class="${by[i+1]!=null?'k'+by[i+1]:''}">${i+1}</i>`).join('')}</div>`};
  const under=L=>{let h='',q=0;while(q<M.length){const mine=L.filter(x=>same(x.t,M[q]));if(mine.length){h+=`<ul>${mine.map(x=>`<li><b>${x.t.getDate()}</b><span>${e(x.n)}</span></li>`).join('')}</ul>`;q++;continue}let z=q;while(z<M.length&&!L.some(x=>same(x.t,M[z])))z++;const a=L.filter(x=>x.t<M[q]).pop(),b=L.find(x=>x.t>M[q]);h+=`<p class="gp" style="grid-column:span ${z-q}">${a&&b?`Nothing due for ${Math.round((b.t-a.t)/WK)} weeks`:b?`Nothing due until ${mdy(FS[b.id].dl).replace(/, \d+$/,'')}`:'Nothing left to submit'}</p>`;q=z}return h};
  const both=P.length>1?all[0].filter(x=>all.every(L=>L.some(y=>y.id===x.id))):[];
  return {run:T,land:1,b:[{h:hd(T,FILM,'<b>First Real Choice: Sep 24, 2027</b>Hudson Valley Shorts Answers').replace('class="hd"','class="hd nl"')},
   {k:'ch',h:`<div class="fcr fch" style="${W}"><b></b>${P.map(p=>`<div class="${p.cur?'cur':''}"><h2>${e(p.n)}</h2><p>${e(p.g)}</p></div>`).join('')}</div>`},
   grp('Decide Now','first'),row('Film Ready by the First Deadline',p=>two(p.ready)),wide('Keep Both Plans Open',['Submit to Hudson Valley Shorts by Jul 16 and First Light Festival by Sep 10','Submitting commits you to neither plan. You choose when one of them says yes.']),row('Last Day to Switch to This Plan',p=>two(p.sw)),
   grp('Your Priorities','cr'),...PR.map((k,i)=>row(`<span class="no">${i+1}</span>${PLANS.prio[k]}`,p=>`<strong>${e(p.pr[k][0])}.</strong> ${e(p.pr[k][1])}`,'pri')),
   grp('At a Glance','cr'),row('Submission Fees',p=>`${p.f} for ${p.r.flat().length} festivals`),row('Final Festival Notification',p=>`${p.last[0]}, from ${e(p.last[1])}`),row('Planned Online Release',p=>p.on),
   {k:'page',run:T},{h:'<div class="cph"><h2>If You Get In</h2></div>'},{k:'ch',h:'<div class="gir gih"><span>Answers</span><span>If This Festival Says Yes</span><span>Saying Yes Rules Out</span><span>Still Open to You</span><span>What to Do</span></div>'},
   ...((Y)=>[...Y.slice(0,-1),{k:'row',h:`<div class="gir gno"><b>Dec 17, 2027</b><div><strong>${e(PLANS.no[0])}</strong></div><div>Nothing</div><div>${names(['lc','ms','nl','br'])}</div><div>${e(PLANS.no[1])}</div></div>`},Y[Y.length-1]])(PLANS.yes.map(([k,,todo])=>{const L=[].concat(k),f=FS[L[0]],o=outBy(L[0]),pr=L[0]==='fl'?'':costs(o),op=Object.keys(FS).filter(g=>!L.includes(g)&&!o.includes(g)&&FS[g].an>f.an);return {k:'row',h:`<div class="gir"><b>${L.length>1?'Mar 3 to Apr 7, 2028':mdy(f.an)}</b><div><strong>${L.map(q=>e(L.length>1?FS[q].s:FS[q].n)).join(L.length>1?'<br>':'')}</strong><small>${L.length>1?'':f.ch}</small></div><div class="${pr?'hot':''}">${o.length?`<strong>${names(o).replace(', ',' and ')}</strong>${pr?`<small>${pr}</small>`:''}`:'Nothing'}</div><div>${op.length?names(op):'Everything you’ve said yes to'}</div><div>${e(todo)}</div></div>`}})),
   {k:'page',run:T},{h:`<div class="cph"><h2>Submission Calendar</h2><p>${[0,1,2].map(k=>`<span><i class="k${k}"></i>“Round ${'ABC'[k]}”</span>`).join('')}</p></div>`},
   {h:`<div class="cmh" style="${G}">${M.map((m,i)=>`<b>${m.toLocaleDateString('en-US',{month:M.length>9?'short':'long'})}${!i||!m.getMonth()?` <em>${m.getFullYear()}</em>`:''}</b>`).join('')}</div>`},
   {h:`<div class="ft"><b>${e(P[0].n)}</b>${P[1]?`<b class="lo">${e(P[1].n)}</b>`:''}<div class="cmr" style="${G}">${foot}</div></div>`},
   ...P.map((p,i)=>({k:'row',h:`<section class="cpr"><header><h3 class="${p.cur?'cur':''}">${e(p.n)}</h3><p><b>${p.pace[0]}.</b> ${e(p.pace[1])}</p></header><div class="cmr" style="${G}">${M.map(m=>cal(all[i],m)).join('')}</div><div class="cmr nm" style="${G}">${under(all[i])}</div></section>`})),
   ...(both.length?[{h:`<div class="cpb"><h3>Worth Submitting to Either Way</h3>${both.map(x=>`<span><b>${mdy(FS[x.id].dl)}</b>${e(x.n)}</span>`).join('')}</div>`}]:[])]}}
 /* ---- on screen: Festival Plan > Plan, in the live page's own look */
 let sp=0,sw='hv';
 const md2=x=>dt(x).toLocaleDateString('en-US',{month:'short',day:'numeric'});
 window.scrHTML=()=>{const p=PLANS.fest[sp],ids=p.r.flat(),other=PLANS.fest.filter((_,i)=>i!==sp),o=sw?outBy(sw):[],f=sw&&FS[sw],rowY=sw&&PLANS.yes.find(y=>[].concat(y[0]).includes(sw)),extra=sw&&!ids.includes(sw),L=(extra?[sw]:[]).concat(ids),still=sw?ids.filter(g=>g!==sw&&!o.includes(g)&&FS[g].an>f.an):[];
  const t0=dt('2027-07-01'),t1=dt('2028-07-01'),X=x=>((dt(x)-t0)/(t1-t0)*100).toFixed(1);
  const sel=(k,opts,v,al)=>`<select class="fin" data-s="${k}" aria-label="${al}">${opts.map(([a,b])=>`<option value="${a}" ${String(a)===String(v)?'selected':''}>${b}</option>`).join('')}</select>`;
  const og=(t,I)=>`<optgroup label="${t}">${I.map(g=>`<option value="${g}" ${g===sw?'selected':''}>${FS[g].n}</option>`).join('')}</optgroup>`;
  const lane=g=>{const x=FS[g],c=o.includes(g)?['Ruled Out','cl']:g===sw?['Accepted','in']:['Open','op'];return `<div class="fln${o.includes(g)?' off':''}"><div><b>${x.n}</b><small>${x.ch}</small><em class="${c[1]}">${c[0]}</em></div><div class="tr"><i class="d" style="left:${X(x.dl)}%" title="Submission deadline ${md2(x.dl)}"></i><i class="a" style="left:${X(x.an)}%" title="Answers ${md2(x.an)}"></i><i class="s" style="left:${X(x.sc)}%" title="Screens ${md2(x.sc)}"></i></div></div>`};
  return `<div class="scr"><h1>Plan</h1>
   <div class="sbox hd2"><label>Goal${sel('goal',[['p','Big Premiere'],['a','Awards'],['b','Buyers and Sales'],['u','Audiences'],['h','Home City'],['s','School and Grading']],sp?'h':'p','Goal')}</label><label>Plan${sel('plan',PLANS.fest.map((q,i)=>[i,q.n]),sp,'Plan')}</label><label>Picture Lock<b class="fx">Jun 4, 2027</b></label><label>Planned Online Release<b class="fx">${p.on}</b></label></div>
   <div class="sbox"><h2>Priorities</h2>${PR.map((k,i)=>`<div class="prr"><b>${i+1}</b><span>${PLANS.prio[k]}</span><button type="button" data-up="${i}" ${i?'':'disabled'} aria-label="Move ${PLANS.prio[k]} up">↑</button><button type="button" data-dn="${i}" ${i<PR.length-1?'':'disabled'} aria-label="Move ${PLANS.prio[k]} down">↓</button></div>`).join('')}</div>
   <div class="sbox wif${sw?' on':''}"><div class="wl"><b>What If</b>${sel('kind',[['in','You Get Into'],['lock','Lock Date'],['rt','Runtime'],['online','Online Date'],['drop','Drop a Festival']],'in','What if')}<select class="fin" data-s="fest" aria-label="Festival"><option value="">Choose a festival</option>${og('In This Plan',ids)}${other.map(q=>og('Only in '+q.n,q.r.flat().filter(g=>!ids.includes(g)))).join('')}</select>${sw?'<button type="button" data-clr="1">Discard</button>':''}</div>
    ${sw?`<div class="wr"><div><h3>Rules Out</h3>${o.filter(g=>ids.includes(g)).length?`<ul>${o.filter(g=>ids.includes(g)).map(g=>`<li>${FS[g].n}</li>`).join('')}</ul>${sw!=='fl'&&costs(o)?`<p>${costs(o)}</p>`:''}`:'<p>Nothing in this plan</p>'}</div><div><h3>Still Open to You</h3>${still.length?`<ul>${still.map(g=>`<li>${FS[g].n}</li>`).join('')}</ul>`:'<p>Everything you’ve said yes to</p>'}</div><div><h3>What to Do</h3><p>${rowY[2]}</p></div></div>`:''}</div>
   <div class="sbox tl2"><div class="fln ax"><div></div><div class="tr">${Array.from({length:12},(_,i)=>`<span style="left:${(i/12*100).toFixed(1)}%">${new Date(2027,6+i,1).toLocaleDateString('en-US',{month:'short'})}</span>`).join('')}</div></div>${L.sort((a,b)=>FS[a].dl.localeCompare(FS[b].dl)).map(lane).join('')}<p class="ky2"><span><i class="d"></i>Submission Deadline</span><span><i class="a"></i>Answers</span><span><i class="s"></i>Screens</span></p></div></div>`};
 window.scrOn=ev=>{const x=ev.target,d=x.dataset||{};if(ev.type==='change'&&d.s){if(d.s==='plan'){sp=+x.value;return d.s}if(d.s==='fest'){sw=x.value;return d.s}return ''}
  if(ev.type==='click'){const b=x.closest('button');if(!b)return '';if(b.dataset.clr){sw='';return 'fest'}const u=b.dataset.up,n=b.dataset.dn;if(u!=null||n!=null){const i=+(u??n),j=u!=null?i-1:i+1;[PR[i],PR[j]]=[PR[j],PR[i]];return 'pr'}}return ''}}
