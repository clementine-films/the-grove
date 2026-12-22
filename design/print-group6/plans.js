/* Festival Planning Comparison, with real festivals (redrawn Dec 22, afternoon). Facts are from the Claude Doc "Festival Research: Shorts" and The Grove's festival library.
   The film and its own dates are the sample's. p:0 = the 2028 cycle isn't posted, so the last cycle's date stands in and is always marked.
   need = what the festival asks for: 'world', 'intl' (not shown at an international festival abroad), 'ny' (first public screening in New York State), or nothing.
   abroad = a screening there is outside the film's own country. major = on her list of majors. osc = a prize there qualifies. */
const FS={
 tr:{n:'Tribeca',m:'Jun 2027',dl:'2027-02-03',p:1,sc:'2027-06-03',se:'2027-06-12',need:'ny',ch:'Reach',rate:'Under 1.1% in 2024, general',major:1,osc:1,fee:'$80'},
 ps:{n:'Palm Springs ShortFest',m:'Jun 2027',dl:'2027-02-07',p:1,an:'2027-05-14',sc:'2027-06-22',se:'2027-06-28',ch:'Realistic',rate:'Under 4.7% in 2026, general',osc:1,fee:'Fee not read'},
 qz:{n:'Quinzaine',m:'May 2027',dl:'2027-03-05',p:1,sc:'2027-05-11',se:'2027-05-22',need:'intl',abroad:1,ch:'Reach',rate:'0.38% in 2025, general',major:1,fee:'€42, or €35 by Feb 28'},
 lo:{n:'Locarno',m:'Aug 2027',dl:'2027-04-22',p:1,mon:'2027-08',need:'intl',abroad:1,ch:'Reach',rate:'No rate found',major:1,osc:1,fee:'CHF 80'},
 te:{n:'Telluride',m:'Sep 2027',dl:'2027-07-01',p:1,mon:'2027-09',ch:'Reach',rate:'No rate found',major:1,fee:'$35, student'},
 su:{n:'Sundance',m:'Jan 2028',dl:'2027-08-31',p:0,mon:'2028-01',ch:'Reach',rate:'0.62% for 2027, general',major:1,osc:1,fee:'$95'},
 sx:{n:'SXSW',m:'Mar 2028',dl:'2027-10-01',p:0,mon:'2028-03',ch:'Reach',rate:'No rate found',major:1,osc:1,fee:'$90'},
 t8:{n:'Tribeca 2028',m:'Jun 2028',dl:'2028-02-03',p:0,mon:'2028-06',need:'ny',ch:'Reach',rate:'Under 1.1% in 2024, general',major:1,osc:1,fee:'$80'},
 p8:{n:'Palm Springs 2028',m:'Jun 2028',dl:'2028-02-07',p:0,mon:'2028-06',ch:'Realistic',rate:'Under 4.7% in 2026, general',osc:1,fee:'Fee not read'}};
const GOALS=['Premiere at an Indie Darling','Oscar-Qualifying','Screen at More Than One Major'];
const PLANS=[
 {n:'Spring 2027 First',g:'Tribeca leads, in June 2027',cur:1,ids:['tr','ps','qz','lo','te','su','sx'],
  route:[['qz'],['tr','lo'],['ps','te','su','sx']],
  rn:['Shows abroad in May, so New York still hasn’t seen the film.','Tribeca can meet all three goals. Locarno is next in line if Tribeca and Quinzaine say no.','None of these four requires a premiere.'],
  ready:['Picture Locked, Mix Not Done','The final mix is Feb 19. Ask if Tribeca takes a temporary one.'],
  sw:['Feb 3, 2027','Tribeca closes, and this plan loses its lead.'],
  goals:[['Six Majors Can Be First','Quinzaine, Tribeca, Locarno, Telluride, Sundance and SXSW.'],['Five Routes, Each Needs a Win','Tribeca, Palm Springs, Locarno, Sundance and SXSW.'],['Most Room','Tribeca, Telluride and Sundance don’t close each other.']],
  hold:['May 14, 2027','Palm Springs answers. If no major has said yes, take it.'],
  pace:['Hectic, Then Relaxed.','Three due in 30 days, the first before the final mix. After Apr 22, nothing for 10 weeks.']},
 {n:'Hold for Sundance',g:'Sundance leads, in Jan 2028',ids:['te','su','sx','t8','p8'],
  route:[['te'],['su','sx'],['t8','p8']],
  rn:['A premiere at a major by itself, and Sundance doesn’t mind.','SXSW took at least five Sundance shorts in 2026, so a yes to one doesn’t close the other.','New York still hasn’t seen the film, so it can compete at Tribeca.'],
  ready:['Ready, With Final Sound','The mix is done four months before Telluride closes.'],
  sw:['Jul 1, 2027','Telluride closes. Any day works until the film first screens.'],
  goals:[['Four Majors Can Be First','Telluride, Sundance, SXSW and Tribeca 2028.'],['Four Routes, Each Needs a Win','Sundance, SXSW, Tribeca and Palm Springs.'],['Less Room','By May 2028 the film is too old for Quinzaine’s 12-month limit.']],
  hold:['When SXSW Answers, Early 2028','If no major has said yes, send it to every festival that fits.'],
  pace:['Relaxed, With Time Unused.','Nothing is due for 21 weeks after the other plan’s first deadline. One at a time until Feb 2028.']}];
/* accepting: only the festivals where a yes or a no changes what to do next, in the order they answer */
const ACC=[
 {k:'qz',an:'Around April',nt:'Answer date not posted',pl:'Spring 2027 First',
  w:['Submit by Feb 28 to skip the 20% late fee','Don’t accept anything abroad','Submit to Locarno by Apr 22 anyway'],
  y:['Goal 1 is met','Closes Locarno, which needs an international premiere','Tribeca, Telluride and Sundance stay open'],
  t:['Only makes sense if Locarno matters more, and Locarno hasn’t answered yet'],
  x:['Nothing closes','Tribeca becomes the first screening']},
 {k:'tr',an:'By Mid-April',nt:'Its 2026 lineup was announced Apr 16',pl:'Spring 2027 First',
  w:['Hold back any public screening in New York State','Ask if First Run counts as one'],
  y:['Goal 1 is met, and goal 2 if it wins','Closes nothing in this plan','Weakens Hamptons, which prefers a New York premiere'],
  t:['Nothing in this plan is worth more. Don’t'],
  x:['Locarno and Telluride are next in line to be first','Don’t say yes to a smaller festival until May 14']},
 {k:'ps',an:'May 14, 2027',nt:'Posted',pl:'Spring 2027 First',hot:1,
  w:['By now Tribeca and Quinzaine have both answered'],
  y:['If a major already said yes, it costs nothing','If none has, goal 1 ends here. You gain the best chance at goal 2','Telluride and Sundance stay open, so goal 3 does too'],
  t:['Keeps goal 1 alive at Locarno, Telluride and Sundance, each a Reach'],
  x:['Keep holding for Locarno and Telluride']},
 {k:'su',an:'December 2027',nt:'Its 2027 lineup was announced Dec 14, 2026',pl:'Both Plans',
  w:['Submit by the first deadline. It’s cheaper, not likelier'],
  y:['Ask to stay out of its online screenings until SXSW replies','Closes nothing in either plan'],
  t:['No reason to in either plan'],
  x:['SXSW is the next major to answer','In Hold for Sundance, SXSW’s answer ends the hold']}];
let PR=[0,1,2];const nth=i=>['1st','2nd','3rd'][i];
{const dt=x=>new Date(x+'T12:00'),mdy=x=>dt(x).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),mdS=x=>dt(x).toLocaleDateString('en-US',{month:'short',day:'numeric'}),WK=864e5*7;
 const at=k=>FS[k].sc||FS[k].mon+'-15';
 /* what saying yes to k closes among L: a world premiere always, an international one only after a screening abroad, New York only after one there */
 const closes=(k,L)=>L.filter(g=>g!==k&&at(g)>at(k)&&(FS[g].need==='world'||(FS[g].need==='intl'&&FS[k].abroad)));
 const two=x=>`<strong>${e(x[0])}</strong><small>${e(x[1])}</small>`,ul=L=>L.length>1?`<ul>${L.map(x=>`<li>${e(x)}</li>`).join('')}</ul>`:`<p>${e(L[0])}</p>`;
 D.plans=()=>{const P=PLANS,W=`--n:${P.length}`,T='Festival Planning Comparison',row=(l,f,c)=>({k:'row',h:`<div class="fcr ${c||''}" style="${W}"><b>${l}</b>${P.map((p,i)=>`<div>${f(p,i)}</div>`).join('')}</div>`}),grp=t=>({k:'sub',h:`<div class="fcg">${t}</div>`});
  const heads={k:'ch',h:`<div class="fcr fch" style="${W}"><b></b>${P.map(p=>`<div class="${p.cur?'cur':''}"><h2>${e(p.n)}</h2><p>${e(p.g)}</p></div>`).join('')}</div>`};
  const fest=k=>{const f=FS[k];return `<li><strong>${e(f.n)}</strong> <span>${f.m}</span><em class="${f.ch==='Reach'?'':'rl'}">${f.ch}</em><small>${e(f.rate)}</small></li>`};
  const all=P.map(p=>p.ids.map(id=>({id,t:dt(FS[id].dl)})).sort((a,b)=>a.t-b.t)),ts=all.flat().map(x=>x.t).sort((a,b)=>a-b),M=[];
  for(let d=new Date(ts[0].getFullYear(),ts[0].getMonth(),1);d<=ts[ts.length-1];d=new Date(d.getFullYear(),d.getMonth()+1,1)){const has=ts.some(t=>t.getFullYear()===d.getFullYear()&&t.getMonth()===d.getMonth());const l=M[M.length-1];if(has)M.push({d,has});else if(l&&!l.has)l.to=d;else M.push({d,to:d})}
  const G=`grid-template-columns:${M.map(m=>m.has?'minmax(0,1fr)':'52px').join(' ')}`,same=(t,m)=>m.has&&t.getFullYear()===m.d.getFullYear()&&t.getMonth()===m.d.getMonth(),mn=(d,y)=>d.toLocaleDateString('en-US',{month:'short'})+(y?` ${d.getFullYear()}`:'');
  const cal=(L,m)=>{if(!m.has)return '<div></div>';const mine=L.filter(x=>same(x.t,m)),y=m.d.getFullYear(),mo=m.d.getMonth(),n=new Date(y,mo+1,0).getDate(),by={};mine.forEach(x=>by[x.t.getDate()]=FS[x.id].p);
   return `<div class="cg7${mine.length>1?' bz':''}">${'<i></i>'.repeat(m.d.getDay())}${Array.from({length:n},(_,i)=>`<i class="${by[i+1]!=null?(by[i+1]?'k0':'k2'):''}">${i+1}</i>`).join('')}</div>`};
  const names=(L,m)=>{const mine=L.filter(x=>same(x.t,m));return mine.length?`<ul>${mine.map(x=>`<li><b>${x.t.getDate()}</b><span>${e(FS[x.id].n)}<small>${e(FS[x.id].fee)}</small></span></li>`).join('')}</ul>`:'<div></div>'};
  const both=P[0].ids.filter(k=>P.every(p=>p.ids.includes(k)));
  return {run:T,land:1,b:[
   {h:hd(T,FILM,'<b>First Real Choice: May 14, 2027</b>Palm Springs ShortFest Answers').replace('class="hd"','class="hd nl"')},
   {h:'<div class="say"><h2>Start With Spring 2027 First</h2><p>It can still end at Sundance, which takes films that have already screened. Holding for Sundance gives up Quinzaine, and Locarno in 2027.</p></div>'},
   heads,grp('Your Goals, in Order'),...PR.map((k,i)=>row(`<span class="no">${i+1}</span>${GOALS[k]}`,p=>two(p.goals[k]),'pri')),
   grp('Decide Now'),row('Film Ready by the First Deadline',p=>two(p.ready)),row('Last Day to Switch to This Plan',p=>two(p.sw)),row('Stop Holding the First Screening',p=>two(p.hold)),
   {k:'row',h:`<div class="fcr wd" style="${W}"><b>Keep Both Plans Open</b><div>${two(['Submit to Tribeca by Feb 3 and Quinzaine by Mar 5','Submitting uses nothing up. Only a public screening does, so you choose when a festival says yes.'])}</div></div>`},
   {k:'row',h:`<div class="fcr wd" style="${W}"><b>Keep the Film Offline Until</b><div>${two(['After SXSW, Mar 2028','Tribeca lets a film stay online. Most of the others don’t.'])}</div></div>`},
   {k:'page',run:T},{h:'<div class="cph"><h2>The Route</h2><p>Ordered by what each festival closes for the next one</p></div>'},heads,
   ...['Before the Lead','The Lead and Its Backup','After'].map((l,i)=>row(`<h3>${l}</h3>`,p=>`<ul class="rt${i===1?' ld':''}">${p.route[i].map(fest).join('')}</ul><p>${e(p.rn[i])}</p>`,'rte')),
   {h:'<div class="how"><h3>What the Plans Lean On</h3><p>Every major here is a Reach. Plan the money and the calendar around Palm Springs, the only Realistic, and treat a yes from a major as the change of plan. No festival publishes a rate for student films, so each rate covers all shorts.</p></div>'},
   {k:'page',run:T},{h:'<div class="cph"><h2>When a Festival Answers</h2></div>'},{k:'ch',h:'<div class="ac ach"><span>Answers</span><span>While You Wait</span><span>You Get In and Accept</span><span>You Get In and Turn It Down</span><span>You Don’t Get In</span></div>'},
   ...ACC.map(a=>({k:'row',h:`<div class="ac${a.hot?' hot':''}"><div><strong>${e(FS[a.k].n)}</strong><b>${e(a.an)}</b><small>${e(a.nt)}</small><small>${e(a.pl)}</small></div><div>${ul(a.w)}</div><div>${ul(a.y)}</div><div>${ul(a.t)}</div><div>${ul(a.x)}</div></div>`})),
   {h:'<div class="cpb"><h3>Safe to Accept</h3><span><b>Telluride</b>Asks no premiere of shorts</span><span><b>SXSW</b>Weighs a premiere, doesn’t require it</span><span><b>Locarno</b>Once Quinzaine is over</span></div>'},
   {k:'page',run:T},{h:'<div class="cph"><h2>Submission Calendar</h2><p><span><i class="k0"></i>Posted</span><span><i class="k2"></i>Not Posted Yet, Last Cycle’s Date</span></p></div>'},
   {h:`<div class="cmh" style="${G}">${M.map((m,i)=>m.has?`<b>${mn(m.d)}${!i||m.d.getFullYear()!==M[i-1].d.getFullYear()||(m.d.getMonth()<2&&i)?` <em>${m.d.getFullYear()}</em>`:''}</b>`:`<b class="gm">${mn(m.d)}${m.to>m.d?` to ${mn(m.to)}`:''}</b>`).join('')}</div>`},
   ...P.map((p,i)=>({k:'row',h:`<section class="cpr"><header><h3 class="${p.cur?'cur':''}">${e(p.n)}</h3><p><b>${e(p.pace[0])}</b> ${e(p.pace[1])}</p></header><div class="cmr" style="${G}">${M.map(m=>cal(all[i],m)).join('')}</div><div class="cmr nm" style="${G}">${M.map(m=>names(all[i],m)).join('')}</div></section>`})),
   {h:`<div class="cpb"><h3>Worth Submitting to Either Way</h3>${both.map(k=>`<span><b>${mdS(FS[k].dl)}${FS[k].p?'':', last cycle'}</b>${e(FS[k].n)}</span>`).join('')}</div>`}]}}
 /* ---- on screen: Festival Plan > Plan, in the live page's own look */
 let sp=0,sw='qz';
 window.scrHTML=()=>{const p=PLANS[sp],ids=p.ids,other=PLANS.filter((_,i)=>i!==sp),f=sw&&FS[sw],o=sw?closes(sw,ids):[],L=(sw&&!ids.includes(sw)?[sw]:[]).concat(ids),later=sw?ids.filter(g=>g!==sw&&!o.includes(g)&&at(g)>at(sw)):[],A=ACC.find(a=>a.k===sw);
  const t0=dt('2027-02-01'),t1=dt('2028-07-01'),X=x=>(Math.max(0,Math.min(1,(dt(x)-t0)/(t1-t0)))*100).toFixed(1);
  const sel=(k,O,v,al)=>`<select class="fin" data-s="${k}" aria-label="${al}">${O.map(([a,b])=>`<option value="${a}" ${String(a)===String(v)?'selected':''}>${b}</option>`).join('')}</select>`;
  const og=(t,I)=>I.length?`<optgroup label="${t}">${I.map(g=>`<option value="${g}" ${g===sw?'selected':''}>${FS[g].n}</option>`).join('')}</optgroup>`:'';
  const lane=g=>{const x=FS[g],c=o.includes(g)?['Closed','cl']:g===sw?['Accepted','in']:['Open','op'];return `<div class="fln${o.includes(g)?' off':''}"><div><b>${x.n}</b><small>${x.ch}</small><em class="${c[1]}">${c[0]}</em></div><div class="tr"><i class="d${x.p?'':' lc'}" style="left:${X(x.dl)}%" title="Submission deadline ${mdS(x.dl)}${x.p?'':', last cycle’s date'}"></i>${x.an?`<i class="a" style="left:${X(x.an)}%" title="Answers ${mdS(x.an)}"></i>`:''}<i class="s${x.sc?'':' lc'}" style="left:${X(at(g))}%" title="Screens ${x.sc?mdS(x.sc):x.m+', dates not posted'}"></i></div></div>`};
  const met=sw?GOALS.map((n,i)=>[n,i===0?(f.major?'Met, if this is the first screening':'Not met, if this is the first screening'):i===1?(f.osc?'Possible here, with a win':'Not here. No prize qualifies'):(later.filter(g=>FS[g].major).length+(f.major?1:0)>1?`Open: ${later.filter(g=>FS[g].major).map(g=>FS[g].n).join(', ')}`:'Closed')]):[];
  return `<div class="scr"><h1>Plan</h1>
   <div class="sbox hd2"><label>Goal${sel('goal',[['p','Big Premiere'],['a','Awards'],['b','Buyers and Sales'],['u','Audiences'],['h','Home City'],['s','School and Grading']],'p','Goal')}</label><label>Plan${sel('plan',PLANS.map((q,i)=>[i,q.n]),sp,'Plan')}</label><label>Picture Lock<b class="fx">Jan 22, 2027</b></label><label>Planned Online Release<b class="fx">Apr 1, 2028</b></label></div>
   <div class="sbox"><h2>Goals</h2>${PR.map((k,i)=>`<div class="prr"><b>${i+1}</b><span>${GOALS[k]}<small>${e(p.goals[k][0])}</small></span><button type="button" data-up="${i}" ${i?'':'disabled'} aria-label="Move ${GOALS[k]} up">↑</button><button type="button" data-dn="${i}" ${i<PR.length-1?'':'disabled'} aria-label="Move ${GOALS[k]} down">↓</button></div>`).join('')}</div>
   <div class="sbox wif${sw?' on':''}"><div class="wl"><b>What If</b>${sel('kind',[['in','You Get Into'],['lock','Lock Date'],['rt','Runtime'],['online','Online Date'],['drop','Drop a Festival']],'in','What if')}<select class="fin" data-s="fest" aria-label="Festival"><option value="">Choose a festival</option>${og('In This Plan',ids)}${other.map(q=>og('Only in '+q.n,q.ids.filter(g=>!ids.includes(g)))).join('')}</select>${sw?'<button type="button" data-clr="1">Discard</button>':''}</div>
    ${sw?`<div class="wr"><div><h3>If You Accept, It Closes</h3>${o.length?`<ul>${o.map(g=>`<li>${FS[g].n}, which needs an international premiere</li>`).join('')}</ul>`:'<p>Nothing in this plan</p>'}<h3 class="s">Still Open</h3>${later.length?`<ul>${later.map(g=>`<li>${FS[g].n}</li>`).join('')}</ul>`:'<p>Nothing later in this plan</p>'}</div><div><h3>Your Goals</h3><dl>${PR.map(k=>`<dt>${met[k][0]}</dt><dd>${met[k][1]}</dd>`).join('')}</dl></div><div>${A?`<h3>While You Wait</h3>${ul(A.w)}<h3 class="s">If You Turn It Down</h3>${ul(A.t)}`:`<h3>What to Do</h3><p>${sw==='lo'?'Say yes once Quinzaine has answered.':'Say yes. It costs nothing in this plan.'}</p>`}</div></div>`:''}</div>
   <div class="sbox tl2"><div class="fln ax"><div></div><div class="tr">${Array.from({length:9},(_,i)=>{const d=new Date(2027,1+i*2,1);return `<span style="left:${X(iso(d))}%">${d.toLocaleDateString('en-US',{month:'short'})}${i===0||d.getMonth()===1?` ${d.getFullYear()}`:''}</span>`}).join('')}</div></div>${[...L].sort((a,b)=>FS[a].dl.localeCompare(FS[b].dl)).map(lane).join('')}<p class="ky2"><span><i class="d"></i>Submission Deadline</span><span><i class="a"></i>Answers</span><span><i class="s"></i>Screens</span><span><i class="s lc"></i>Dates Not Posted Yet</span></p></div></div>`};
 window.scrOn=ev=>{const x=ev.target,d=x.dataset||{};if(ev.type==='change'&&d.s){if(d.s==='plan'){sp=+x.value;if(sw&&!PLANS[sp].ids.includes(sw))sw='';return d.s}if(d.s==='fest'){sw=x.value;return d.s}return ''}
  if(ev.type==='click'){const b=x.closest('button');if(!b)return '';if(b.dataset.clr){sw='';return 'fest'}const u=b.dataset.up,n=b.dataset.dn;if(u!=null||n!=null){const i=+(u??n),j=u!=null?i-1:i+1;[PR[i],PR[j]]=[PR[j],PR[i]];return 'pr'}}return ''}}
