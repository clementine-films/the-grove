/* Festival Path: the logic. Agreed Dec 22, 2026 with Arsh Dhillon. No drawing in this file.
   Facts: her doc "Festival Research: Shorts" first, then The Grove's festival library. lc = last cycle's date, because the next one isn't posted.
   The film, its budget and its own dates are the sample's. */
const TODAY='2026-12-22',FILM0={lock:'2027-01-22',rt:24,online:'2028-04-01',student:1},BUDGET=900;
/* an: how the answer date reads. ad: the date used to put answers in order. reg: the regional premiere it recognizes. need: 'intl' | 'reg' | 'world' = closed without it.
   off: 'closes' | 'weakens' when the film is online first. osc: the qualifying prize. rate: [text, share, kind, year]. */
const FEST={
 tr:{n:'Tribeca',st:'NY',reg:'New York',major:1,osc:'Best Narrative Short',an:'Mid-April',ad:'2027-04-16',alc:1,sc:'2027-06-03',se:'2027-06-12',dl:[['2027-02-03','$80']],cap:39.98,rate:['Under 1.1%',.011,'General','2024'],prizeReg:1},
 qz:{n:'Quinzaine',abroad:1,major:1,need:'intl',off:'closes',an:'April',ad:'2027-04-20',alc:1,sc:'2027-05-11',se:'2027-05-22',dl:[['2027-02-28','€35'],['2027-03-05','€42']],cap:29,rate:['0.38%',.0038,'General','2025']},
 ps:{n:'Palm Springs',full:'Palm Springs ShortFest',st:'CA',reg:'California',osc:'one of its five top prizes',an:'May 14',ad:'2027-05-14',sc:'2027-06-22',se:'2027-06-28',dl:[['2027-02-07','']],cap:40,rate:['Under 4.7%',.047,'General','2026']},
 lo:{n:'Locarno',abroad:1,major:1,need:'intl',osc:'Best International Short',an:'Around Jul 1',ad:'2027-07-01',alc:1,sc:'2027-08-05',se:'2027-08-15',slc:1,dl:[['2027-02-18','CHF 40'],['2027-04-08','CHF 60'],['2027-04-22','CHF 80']],cap:59,worldSoft:'all 40 of its 2026 shorts were world premieres'},
 su:{n:'Sundance',st:'CO',major:1,osc:'a jury award',an:'Mid-December',ad:'2027-12-14',alc:1,sc:'2028-01-21',se:'2028-01-31',slc:1,dl:[['2027-07-13','$55'],['2027-08-03','$75'],['2027-08-31','$95']],dlc:1,cap:49.98,rate:['0.62%',.0062,'General','2027']},
 te:{n:'Telluride',st:'CO',major:1,opens:'2027-04-15',off:'closes',an:'',ad:'2027-08-20',sc:'2027-09-04',se:'2027-09-07',slc:1,dl:[['2027-07-01','$35']],cap:59.98},
 sx:{n:'SXSW',st:'TX',reg:'Texas',major:1,osc:'the narrative prize',opens:'2027-07-28',off:'weakens',an:'Mid-January',ad:'2028-01-14',alc:1,sc:'2028-03-15',se:'2028-03-21',slc:1,dl:[['2027-09-15','$70'],['2027-10-01','$90']],dlc:1,cap:39.98},
 dc:{n:'deadCenter',st:'OK',reg:'Oklahoma',osc:'Best Live Action Short',prizeReg:1,an:'May 1',ad:'2027-05-01',sc:'2027-06-09',se:'2027-06-13',dl:[['2027-02-06','$50'],['2027-02-13','$70']],cap:39.98},
 sl:{n:'St. Louis',st:'MO',reg:'St. Louis',need:'reg',osc:'Best Live Action',an:'Sep 1',ad:'2027-09-01',sc:'2027-11-04',se:'2027-11-14',dl:[['2027-03-15','$35'],['2027-05-10','$45'],['2027-07-12','$65'],['2027-08-02','$80']],cap:39.98},
 nh:{n:'New Hampshire',st:'NH',off:'closes',osc:'the live action jury award',an:'Sep 1',ad:'2027-09-01',sc:'2027-10-14',se:'2027-10-17',dl:[['2027-05-01','$35'],['2027-06-01','$45'],['2027-07-01','$55'],['2027-07-15','$65']],stu:['$30','$40','$50','$60']},
 sf:{n:'Santa Fe',st:'NM',reg:'New Mexico',need:'reg',osc:'Best Narrative Short',an:'Sep 9',ad:'2027-09-09',sc:'2027-10-13',se:'2027-10-18',dl:[['2027-03-04','$35'],['2027-05-06','$45'],['2027-06-03','$50'],['2027-07-01','$75']],cap:39.98},
 hm:{n:'Hamptons',st:'NY',reg:'New York',regSoft:1,osc:'Best Narrative Short',an:'Around Sep 10',ad:'2027-09-10',alc:1,sc:'2027-10-02',se:'2027-10-12',slc:1,dl:[['2027-03-16',''],['2027-04-02',''],['2027-04-23',''],['2027-05-14','']],dlc:1},
 rd:{n:'Raindance',abroad:1,osc:'Best Live Action Short',an:'May 16',ad:'2027-05-16',sc:'2027-06-16',se:'2027-06-25',dl:[['2027-03-08','£66']],cap:44.98},
 hs:{n:'HollyShorts',st:'CA',reg:'Los Angeles',need:'reg',osc:'one of its four top prizes',an:'Jul 13',ad:'2027-07-13',sc:'2027-08-12',se:'2027-08-22',dl:[['2027-04-02',''],['2027-05-07',''],['2027-06-01','']],cap:40},
 iy:{n:'Indy Shorts',st:'IN',osc:'the narrative Grand Prize',an:'',ad:'2027-06-10',sc:'2027-07-20',se:'2027-07-25',dl:[['2027-02-14','$48'],['2027-03-07','$60'],['2027-03-21','$76']],cap:40},
 pv:{n:'Provincetown',st:'MA',osc:'Best Narrative Short Film',an:'May 19',ad:'2027-05-19',sc:'2027-06-09',se:'2027-06-13',dl:[['2027-02-12','$95']],cap:39.98},
 no:{n:'New Orleans',st:'LA',osc:'the narrative jury award',an:'',ad:'2027-09-05',sc:'2027-10-21',se:'2027-10-26',dl:[['2027-02-26','$52'],['2027-04-23','$66'],['2027-05-28','$76']],cap:39.98},
 cg:{n:'Calgary',abroad:1,osc:'Best Overall Short',an:'Aug 19',ad:'2027-08-19',sc:'2027-09-23',se:'2027-10-03',dl:[['2027-02-25','CAD 25'],['2027-04-29','CAD 35'],['2027-05-20','CAD 45'],['2027-06-03','CAD 55']],cap:39.98}};
const SAA={n:'Student Academy Award',open:'2027-03-02',by:'2027-04-26',an:'2027-08-06',rate:['0.4%',.004,'Student','2026']};
const GN={d:'Premiere at an Indie Darling',o:'Oscar-Qualifying',m:'Screen at More Than One Major'},GS={d:'the indie darling premiere',o:'an Oscar-qualifying prize',m:'a second major'};
const EXTRA=['Buyers and Sales','Audiences','Home City','School and Grading'];
const PQ=(()=>{
 const dt=x=>new Date(x+'T12:00'),md=x=>dt(x).toLocaleDateString('en-US',{month:'short',day:'numeric'}),mdy=x=>dt(x).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),wmd=x=>dt(x).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
 const and=L=>L.length<2?L.join(''):L.length===2?L.join(' and '):L.slice(0,-1).join(', ')+' and '+L[L.length-1];
 const or=L=>and(L).replace(/ and ([^,]*)$/,' or $1'),clone=o=>JSON.parse(JSON.stringify(o));
 const span=f=>`${md(f.sc)}–${f.sc.slice(5,7)===f.se.slice(5,7)?+f.se.slice(8):md(f.se)}, ${f.sc.slice(0,4)}`;
 const fest=(p,k)=>{const r=(p.rules||{})[k],f={...FEST[k],k};if(!r)return f;if(r.t==='world')f.need='world';if(r.t==='prize')delete f.osc;if(r.t==='online')f.off='closes';if(r.t==='date'){f.ad=r.v;f.an=md(r.v);f.alc=0}return f};
 const listOf=(p,k)=>p.dreams.includes(k)?'First Choice':p.regs.includes(k)?'Second Choice':p.later.includes(k)?'Later':'';
 const KIND={tr:'Major',qz:'Major',lo:'Major',su:'Major',te:'Major',sx:'Major',ps:'Renowned',hm:'Renowned',hs:'Shorts Festival',iy:'Shorts Festival',rd:'Not Rated',cg:'Not Rated'},kind=k=>KIND[k]||'Regional';
 /* process: agreed Dec 22, 2026. Accepted = the festival said yes and is owed a reply. Screening = she confirmed */
 const stage=(p,k)=>{const r=p.res[k];return r==='in'?(p.prize[k]==='won'?['Won Prize (Awards Qualifying)','p5']:p.prize[k]==='other'?['Won Prize','p4']:['Screening','p3']):r==='pass'?['Turned Down','p7']:r==='no'?['Rejected','p6']:r==='yes'?['Accepted','p2']:shut(p,k)?['Closed','p8']:p.sent[k]?['Submitted','p1']:['Not Submitted','p0']};
 const group=(p,k)=>({p2:'move',p0:'move',p1:'wait',p3:'scr',p4:'scr',p5:'scr'})[stage(p,k)[1]]||'out';
 const main=p=>[...p.dreams,...p.regs,...p.later.filter(k=>p.sent[k]||p.res[k])];
 const acc=p=>main(p).filter(k=>p.res[k]==='in').sort((a,b)=>FEST[a].sc.localeCompare(FEST[b].sc));
 /* which premiere festival k would get, given what has been accepted and screens before it */
 function prem(p,k,A){const f=fest(p,k),B=(A||acc(p)).filter(x=>x!==k&&FEST[x].sc<f.sc);if(!B.length)return 'World';
  if(f.abroad)return B.some(x=>FEST[x].abroad)?'':'International';
  if(B.every(x=>FEST[x].abroad))return B.some(x=>x==='cg')?'U.S.':'North American';
  return f.reg&&!B.some(x=>FEST[x].st===f.st&&(f.reg!=='California'||FEST[x].st==='CA'))?f.reg:''}
 const canGet=k=>{const f=FEST[k];return f.abroad?['World','International']:['World','North American',...(f.reg?[f.reg]:[])]};
 /* deadline she'll use */
 const dls=(p,k)=>{const f=fest(p,k);return f.dl.map((d,i)=>[d[0],p.stu[k]&&f.stu?f.stu[i]:d[1]]).filter(d=>d[0]>=p.film.lock)};
 const dlOf=(p,k)=>{const L=dls(p,k),n=now(p);return L.find(d=>d[0]===p.dl[k]&&d[0]>=n)||L.find(d=>d[0]>=n)||null};
 function now(p){let n=TODAY;for(const k in p.res)if(p.res[k]&&fest(p,k).ad>n&&!(p.inv||{})[k])n=fest(p,k).ad;for(const k in p.prize)if(FEST[k].se>n)n=FEST[k].se;if(p.saa==='won'||p.saa==='lost')n=n>SAA.an?n:SAA.an;return n}
 function shut(p,k,A){const f=fest(p,k),B=(A||acc(p)).filter(x=>x!==k&&FEST[x].sc<f.sc);
  if(f.cap&&p.film.rt>f.cap)return `The film is over its ${Math.ceil(f.cap)}-minute limit`;
  if(!dls(p,k).length&&!p.sent[k]&&!p.res[k])return 'It closes before the picture lock';
  if(f.off==='closes'&&p.film.online&&p.film.online<f.sc)return 'The film would already be online';
  if(f.need==='world'&&B.length)return `${FEST[B[0]].n} screens it first`;
  if(f.need==='intl'){const x=B.find(x=>FEST[x].abroad);if(x)return `${FEST[x].n} takes the international premiere`}
  if(f.need==='reg'){const x=B.find(x=>FEST[x].st===f.st);if(x)return `${FEST[x].n} takes the ${f.reg} premiere`}
  return ''}
 function weak(p,k,A){const f=fest(p,k),B=(A||acc(p)).filter(x=>x!==k&&FEST[x].sc<f.sc);
  if(f.worldSoft&&B.length)return f.worldSoft;
  if(f.regSoft){const x=B.find(x=>FEST[x].st===f.st);if(x)return `it prefers a ${f.reg} premiere`}
  if(k==='sx'&&B.length)return 'its premiere status counts';
  if(f.off==='weakens'&&p.film.online<f.sc)return 'it wants films that aren’t online';
  return ''}
 /* can a win here still qualify? */
 function prizeOK(p,k,A){const f=fest(p,k);if(!f.osc||(p.stu[k]&&f.stu))return false;if(f.prizeReg){const L=prem(p,k,A);if(!L)return false}return true}
 const silent=p=>main(p).filter(k=>!p.res[k]&&!shut(p,k)).sort((a,b)=>fest(p,a).ad.localeCompare(fest(p,b).ad));
 const pending=p=>main(p).filter(k=>p.res[k]==='yes').sort((a,b)=>fest(p,a).ad.localeCompare(fest(p,b).ad));
 const saver=p=>p.save==='all'?p.dreams:p.dreams.filter(k=>k===p.save);
 const counts=(p,k,A)=>{const L=prem(p,k,A);return saver(p).includes(k)&&(p.prem[k]||[]).includes(L)?L:''};
 const saaOpen=p=>p.film.student&&p.saa!=='lost'&&(p.saa==='sent'||now(p)<=SAA.by);
 /* where each goal stands */
 function goals(p){const A=acc(p),S=[...pending(p),...silent(p)],G={};
  const hit=A.find(k=>counts(p,k,A)),can=S.filter(k=>counts(p,k,A));
  G.d=hit?{s:'met',t:`${prem(p,hit,A)} Premiere at ${FEST[hit].n}`,k:hit}:can.length?{s:'open',can,t:can.length>2?`${can.length} first choices can still take a premiere you’d count`:and(can.map(k=>`${FEST[k].n} can still take the ${lv(prem(p,k,A))} premiere`))}:{s:'shut',can:[],t:A.length?`${FEST[A[0]].n} has the world premiere, and no first choice can take another you’d count`:'No first choice is left to take the premiere'};
  const won=main(p).find(k=>p.prize[k]==='won'),due=A.filter(k=>prizeOK(p,k,A)&&!p.prize[k]),oc=S.filter(k=>prizeOK(p,k,A)),sa=saaOpen(p);
  G.o=won||p.saa==='won'?{s:'met',t:p.saa==='won'?'Student Academy Award medal':`Won at ${FEST[won].n}`}:due.length||oc.length||sa?{s:'open',can:oc,due,sa,t:[due.length?`Up for a prize at ${and(due.map(k=>FEST[k].n))}`:'',oc.length?`${oc.length} qualifying ${oc.length===1?'festival':'festivals'} still to answer`:'',sa?(p.saa==='sent'?'Student Academy Award entered':'Student Academy Award still open'):''].filter(Boolean).slice(0,2).join('. ')}:{s:'shut',can:[],t:'No qualifying prize is left on this path'};
  const M=A.filter(k=>FEST[k].major),mc=S.filter(k=>FEST[k].major),need=2-M.length;
  G.m=need<=0?{s:'met',t:and(M.map(k=>FEST[k].n))}:mc.length>=need?{s:'open',can:mc,need,t:M.length?`${FEST[M[0]].n} is one. ${mc.length===1?`${FEST[mc[0]].n} is the last chance`:`${mc.length} majors can be the second`}`:mc.length===2?`Needs both ${and(mc.map(k=>FEST[k].n))}`:`Needs 2 of ${mc.length} majors`}:{s:'shut',can:mc,need,t:M.length?`Only ${FEST[M[0]].n}, and no major left`:`Fewer than two majors left`};
  return G}
 const lv=x=>/^(World|International)$/.test(x)?x.toLowerCase():x;
 /* ---- trade-offs. Her answers set the date; what she hasn't answered follows the goal order */
 const regDates=p=>[...new Set(p.regs.filter(k=>!(p.inv||{})[k]&&!shut(p,k,[])).map(k=>fest(p,k).ad))].sort();
 function strategies(p){const R=regDates(p),D=saver(p).map(k=>fest(p,k).ad).sort(),last=D[D.length-1],O=[];
  if(R[0])O.push({id:'a',v:R[0]});const b=R.find(x=>x>R[0]);if(b)O.push({id:'b',v:b});if(last&&!O.some(o=>o.v>=last))O.push({id:'c',v:last});
  return O.map(o=>({...o,...worst(p,o.v),prot:saver(p).filter(k=>(p.prem[k]||[]).includes('World')&&fest(p,k).ad<=o.v)}))}
 /* every dream says no and every regional says yes: what's left if the premiere is saved until v */
 function worst(p,v){const take=p.regs.filter(k=>!(p.inv||{})[k]&&!shut(p,k,[])&&fest(p,k).ad>=v).sort((a,b)=>FEST[a].sc.localeCompare(FEST[b].sc));return {take,lost:p.regs.filter(k=>!(p.inv||{})[k]&&!take.includes(k)),q:take.filter(k=>prizeOK(p,k,[])).length,first:take[0]||''}}
 const Q=p=>{const t=p.goals[0];return {q1:p.q1||{d:'split',o:'oscar',m:'split'}[t],q2:p.q2||(p.save!=='all'?'c':{d:'b',o:'a',m:'a'}[t]),q3:p.q3||{d:'take',o:'take',m:'exit'}[t]}};
 function stop(p){const q=Q(p),S=strategies(p);if(!S.length)return '';let v=(S.find(s=>s.id===q.q2)||{}).v||(/^\d/.test(q.q2)?q.q2:S[S.length-1].v);
  if(q.q1==='oscar'){const f=p.regs.filter(k=>!(p.inv||{})[k]&&prizeOK(p,k,[])).map(k=>fest(p,k).ad).sort()[0];if(f&&f<v)v=f}return v}
 const saving=p=>{const g=goals(p).d;return g.s==='open'&&!acc(p).length&&now(p)<stop(p)};
 const set=(p,k,s)=>{const q=clone(p);if(!q.sent[k]&&!(q.inv||{})[k])q.paid[k]=((dls(p,k).find(z=>z[0]===p.dl[k])||dls(p,k)[0])||[])[1]||'';q.res[k]=s;q.sent[k]=1;q.lastK=k;q.lastS=s;return q};
 const rank=(p,g)=>p.goals.indexOf(g);
 /* a yes has arrived: what accepting costs, and what to do */
 function decide(p,k){const Y=set(p,k,'in'),N=set(p,k,'pass'),gY=goals(Y),gN=goals(N),AY=acc(Y),AN=acc(N),L=prem(Y,k),f=fest(p,k);
  const others=main(p).filter(x=>x!==k&&(!p.res[x]||p.res[x]==='in'||p.res[x]==='yes'));
  const closes=others.filter(x=>!shut(N,x,AN)&&shut(Y,x,AY)),weakens=others.filter(x=>!closes.includes(x)&&!weak(N,x,AN)&&weak(Y,x,AY)&&!(p.res[x]==='in'));
  const breaks=others.filter(x=>p.res[x]==='in'&&(closes.includes(x)||(prizeOK(N,x,AN)&&!prizeOK(Y,x,AY)&&gN.o.s!=='met')||(gN.d.k===x&&gY.d.s!=='met')||(FEST[x].worldSoft&&prem(N,x,AN)==='World'&&prem(Y,x,AY)!=='World'))),shifts=others.filter(x=>p.res[x]==='in'&&!breaks.includes(x)&&prem(N,x,AN)==='World'&&prem(Y,x,AY)!=='World');
  const metD=gN.d.s!=='met'&&gY.d.s==='met',st=stop(p);
  const lost=gN.d.s==='open'&&!metD?others.filter(x=>!p.res[x]&&fest(p,x).ad<=st&&counts(N,x,AN)&&!counts(Y,x,AY)):[];
  const helps=[metD?'d':'',gN.o.s!=='met'&&prizeOK(Y,k,AY)?'o':'',f.major&&gN.m.s!=='met'&&(gY.m.s==='met'||gY.m.s==='open')?'m':''].filter(Boolean).sort((a,b)=>rank(p,a)-rank(p,b));
  const useful=x=>(FEST[x].major&&gN.m.s==='open')||(prizeOK(N,x,AN)&&gN.o.s==='open')||!!counts(N,x,AN);
  const cl=closes.filter(x=>!p.res[x]&&useful(x));const q=Q(p);
  let hurt=[...new Set([...lost,...cl,...(q.q3!=='take'&&(metD||f.major)?weakens.filter(x=>FEST[x].major):[])])].sort((a,b)=>fest(p,a).ad.localeCompare(fest(p,b).ad));
  const D={k,L,helps,shifts,closes,weakens,breaks,lost,hurt,metD,gY,gN,Y,N,ask:hurt.find(x=>fest(p,x).ad>=f.ad)||hurt[0]||''};
  const a0=(p.ask||{})[k]||{},a=a0.f===D.ask?a0:{};D.canTime=!!D.ask&&fest(p,D.ask).ad<f.sc;D.gap=D.ask?Math.round((dt(fest(p,D.ask).ad)-dt(f.ad))/864e5):0;
  /* two yeses that both need the same premiere: the one that moves more, or a higher goal, wins */
  const worth=x=>{const Z=set(p,x,'in'),A=acc(Z);return (gN.d.s!=='met'&&counts(Z,x,A)?1/(1+rank(p,'d')):0)+(gN.o.s!=='met'&&prizeOK(Z,x,A)?1/(1+rank(p,'o')):0)+(gN.m.s!=='met'&&FEST[x].major?1/(1+rank(p,'m')):0)};
  const takes=(x,y)=>gN.d.s!=='met'&&!!counts(p,y)&&!counts(set(p,x,'in'),y);
  D.both=pending(p).filter(x=>x!==k&&(closes.includes(x)||shut(set(p,x,'in'),k)));
  const riv=pending(p).filter(x=>x!==k&&(D.both.includes(x)||takes(k,x)||takes(x,k)));D.riv=riv;const better=riv.find(x=>worth(x)>worth(k)+1e-9||Math.abs(worth(x)-worth(k))<1e-9&&fest(p,x).ad<f.ad);
  D.gone=shut(p,k);
  /* a festival that could take a different premiere if this one is accepted */
  const pairs=L&&gN.d.s!=='met'?others.filter(x=>!p.res[x]&&(p.dreams.includes(x)||FEST[x].major)).map(x=>{const Z=set(Y,x,'in'),A=acc(Z),pk=prem(Z,k,A),px=prem(Z,x,A);return {x,pk,px,ok:!shut(Z,x,A)&&!shut(Z,k,A)&&pk&&px&&pk!==px,c:!!counts(Z,x,A),first:FEST[x].sc<f.sc}}).filter(o=>o.ok&&o.c).sort((a,b)=>fest(p,a.x).ad.localeCompare(fest(p,b.x).ad)):[];
  D.pair=pairs[0]||null;D.oq=[...silent(Y),...pending(Y)].filter(x=>prizeOK(Y,x)).length;
  const free=!D.gone&&!breaks.length,can={split:free&&!riv.length&&!!D.pair,exit:free&&!riv.length&&D.canTime&&D.gap>=0&&D.gap<=45&&a.exit!=='no',bet:free&&!riv.length&&!!hurt.length,trade:free&&!better&&!!L&&a0.trade!=='no'&&(L==='World'||!!(p.inv||{})[k]||!!riv.length),oscar:free&&!riv.length&&gN.o.s!=='met'&&prizeOK(Y,k,AY)&&D.oq>1};
  can.take=free&&!better&&!can.split&&(!can.oscar||!hurt.length);D.can=can;
  const mine=metD||f.major||p.dreams.includes(k),dreamCl=cl.filter(x=>p.dreams.includes(x)||FEST[x].major),wait=()=>can.exit&&D.gap<=14?'exit':'bet',yes=()=>can.split?'split':can.take?'take':'oscar';
  let lead;
  if(D.gone)lead='gone',D.by='gone';
  else if(breaks.length)lead='keep',D.by='breaks';
  else if(better)lead='other',D.by='rival',D.better=better;
  else if(riv.length)lead=can.trade?'trade':'take',D.by='rival';
  else if(!hurt.length){D.by='free';lead=(p.inv||{})[k]&&can.trade?'trade':(gN.d.s!=='open'||p.goals[0]==='o')&&can.oscar&&!metD?'oscar':can.take?'take':yes()}
  else if(a0.exit==='yes'&&a0.f!==D.ask)lead=yes(),D.by='word';
  else{let w;if(mine)w=q.q3,D.by='q3';
   else if(prizeOK(Y,k,AY)&&gN.o.s==='open')w=q.q1,D.by='q1';
   else{const hr=Math.min(...hurt.flatMap(x=>[counts(N,x,AN)&&gN.d.s==='open'&&!counts(Y,x,AY)?rank(p,'d'):9,FEST[x].major&&gN.m.s==='open'&&closes.includes(x)?rank(p,'m'):9,prizeOK(N,x,AN)&&closes.includes(x)?rank(p,'o'):9])),he=helps.length?rank(p,helps[0]):9;w=he<hr?'take':'bet';D.by='rank'}
   if((p.inv||{})[k]&&can.trade&&!dreamCl.length&&w!=='bet')lead='trade';
   else if(w==='split')lead=can.split&&!dreamCl.length?'split':wait();
   else if(w==='oscar')lead=can.oscar?'oscar':yes();
   else if(w==='exit')lead=can.exit?'exit':mine?yes():'bet';
   else if(w==='bet')lead=can.exit&&D.gap<=14&&D.by==='rank'?'exit':'bet';
   else lead=yes()}
  D.lead=lead;D.m={gone:'pass',keep:'pass',other:'pass',bet:'pass',exit:'exit'}[lead]||'in';
  if(free&&!better){if(a.exit==='asked'&&can.exit)D.m='askExit';else if(a.exit==='yes'&&can.exit)D.m='hold';else if(a0.trade==='asked'&&can.trade)D.m='askTrade';else if(a0.trade==='yes')D.m='in',D.lead=can.split?'split':'terms'}
  return D}
 const ansText=(p,k)=>{const f=fest(p,k),y=f.ad.slice(0,4);return !f.an?'Its answer date isn’t posted':/^Mid/.test(f.an)?`It answers in m${f.an.slice(1)} ${y}`:/^Around/.test(f.an)?`It answers a${f.an.slice(1)}, ${y}`:/\d/.test(f.an)?`It answers ${f.an}, ${y}`:`It answers in ${f.an} ${y}`};
 const nm=k=>FEST[k].n,nms=L=>and(L.map(nm));
 /* the plays, each written for this festival and this moment */
 const PN={split:'Split the Premiere',exit:'Accept With an Exit',bet:'Bet on a First Choice',trade:'Trade the Premiere',oscar:'Go All In on the Oscars'};
 const until=(p,x)=>{const f=fest(p,x);return f.an&&!f.alc&&/\d/.test(f.an)?md(f.ad):`${f.n} answers`};
 function costs(p,D){const c=[];
  if(D.breaks.length)c.push(`It would take the premiere ${nms(D.breaks)} is counting on`);
  if(D.both.length)c.push(`${nms(D.both)} can’t take the film too`);else if(D.riv.length)c.push(`${nms(D.riv)} can’t have the same premiere`);
  const c2=D.closes.filter(x=>!D.breaks.includes(x)&&!D.both.includes(x));if(c2.length)c.push(`It closes ${nms(c2)}`);
  const l2=D.lost.filter(x=>!D.closes.includes(x));if(l2.length)c.push(`${nms(l2)} would lose the ${lv(prem(D.N,l2[0]))} premiere`);
  if(D.shifts.length)c.push(...D.shifts.map(x=>`${nm(x)} would ${prem(D.Y,x)?`have the ${lv(prem(D.Y,x))} premiere instead`:'no longer be the premiere'}`));
  const w=D.weakens.filter(x=>!D.lost.includes(x));if(w.length)c.push(`It weakens ${nms(w)}${w.length===1?`: ${weak(D.Y,w[0])}`:''}`);
  return c}
 function playOf(p,D,id){const k=D.k,f=fest(p,k),n=f.n,C=costs(p,D),top=D.helps[0],o=D.helps.includes('o'),tell=D.shifts.length?`Tell ${nms(D.shifts)}, then accept`:'Accept';
  const gain=[D.metD?`Meets your ${['first','second','third'][rank(p,'d')]} goal`:'',D.helps.includes('m')?(D.gY.m.s==='met'?'Your second major':'Your first major'):'',o?`A shot at an Oscar-qualifying prize`:''].filter(Boolean);
  if(!gain.length)gain.push('Another screening');
  if(id==='split'){const s=D.pair,x=s.x,A=s.first?[s.px,nm(x),s.pk,n]:[s.pk,n,s.px,nm(x)],op=silent(D.Y).filter(y=>p.dreams.includes(y)).slice(0,3);
   return {id,h:PN.split,play:`${A[0]} premiere at ${A[1]}, ${lv(A[2])} premiere at ${A[3]}`,wins:[...gain.slice(0,2),op.length?`${nms(op)} ${op.length>1?'stay':'stays'} open`:''].filter(Boolean),costs:C.length?C:['Nothing that’s still open'],first:s.first?`${tell}, and tell ${n} that ${nm(x)} may screen it first`:`${tell}, then tell ${nm(x)} its ${lv(s.px)} premiere is free`,go:'in'}}
  if(id==='exit')return {id,h:PN.exit,play:`Accept, if ${n} lets you withdraw until ${until(p,D.ask)}`,wins:[`${nm(D.ask)}’s answer before you commit`],costs:[`${n} can refuse`,'Withdrawing could hurt the relationship'],first:'Offer the terms with your reply, before anything is announced',go:'exit'};
  if(id==='bet'){const dr=D.hurt.filter(x=>p.dreams.includes(x)),T=dr.length?dr:D.hurt,lose=T.some(x=>D.lost.includes(x)),W=[...p.regs,...p.later.filter(x=>p.sent[x])].filter(x=>!D.N.res[x]&&!shut(D.N,x)&&prizeOK(D.N,x)).sort((a,b)=>FEST[a].sc.localeCompare(FEST[b].sc)),nx=move(settle(clone(D.N)),1);
   return {id,h:dr.length?PN.bet:`Hold Out for ${nm(T[0])}`,play:lose?`Turn ${n} down and save the ${lv(prem(D.N,T[0]))} premiere for ${or(T.map(nm))}`:`Turn ${n} down and keep ${and(T.map(nm))} open`,wins:[`${nms(T)} at full strength`],costs:['A sure screening',dr.length?`If every first choice says no, ${W.length?`${W.length} qualifying ${W.length>1?'festivals are':'festival is'} left, from ${dt(FEST[W[0]].sc).toLocaleDateString('en-US',{month:'long'})}`:'no qualifying festival is left'}`:''].filter(Boolean),first:nx.type==='submit'?`Decline, then ${nx.h[0].toLowerCase()+nx.h.slice(1)}`:`Decline, and tell ${nm(T[0])} the film is still free`,go:'pass'}}
  if(id==='trade')return {id,h:PN.trade,play:`Give ${n} the ${lv(D.L)} premiere in return for better terms`,wins:['A competition slot, a better date, or travel for the director',...gain.slice(0,1)],costs:[`${n} can refuse`,...C.slice(0,2)],first:'Ask for the terms before you confirm',go:'trade'};
  if(id==='oscar')return {id,h:PN.oscar,play:'Stop saving the premiere and play every qualifying festival you can',wins:[`${D.oq+1} festivals with a qualifying prize`],costs:[D.gN.d.s==='open'&&D.gY.d.s!=='met'?`${GN.d} becomes a bonus`:C.length?'':'The money held back for Later'].concat(C).filter(Boolean).slice(0,3),first:p.hold>0&&money(p).held>0?`${tell}, then put the $${money(p).held} held back into qualifying festivals`:tell,go:'in'};
  if(id==='take'||id==='terms')return {id,h:id==='terms'?`Accept ${n} on Your Terms`:D.L?`Take the ${D.L} Premiere`:'Take the Screening',play:`Accept ${n}`,wins:gain,costs:C.length?C:['Nothing that’s still open'],first:D.shifts.length?tell:D.riv.length?`Accept, then turn down ${nms(D.riv)}`:'Confirm in writing, with the premiere it gets',go:'in'};
  if(id==='keep')return {id,h:`Keep Your Word to ${nm(D.breaks[0])}`,play:`Turn ${n} down`,wins:[`${nms(D.breaks)} ${D.breaks.length>1?'keep':'keeps'} the premiere you promised`],costs:[`${n}’s screening`],first:`Decline, and offer ${n} the film later if its rules allow`,go:'pass'};
  if(id==='other')return {id,h:`Choose ${nm(D.better)} Instead`,play:`Turn ${n} down`,wins:[`${nm(D.better)} does more for your goals`],costs:[`${n}’s screening`],first:`Confirm ${nm(D.better)} first, then decline`,go:'pass'};
  return {id,h:`Turn Down ${n}`,play:`${D.gone}`,wins:['You keep every festival you’ve confirmed'],costs:[`${n}’s screening`],first:'Decline',go:'pass'}}
 function decision(p,k){const D=decide(p,k),n=nm(k),L=playOf(p,D,D.lead),ids=['split','exit','bet','oscar','trade','take'].filter(x=>D.can[x]&&x!==D.lead&&!(D.lead==='terms'));
  let h=L.h,alt=ids.map(x=>playOf(p,D,x)),M=L;
  if(D.m==='askExit')M=playOf(p,D,'exit'),h=`Get ${n}’s Answer on the Exit`,alt=[];
  if(D.m==='askTrade')M=playOf(p,D,'trade'),h=`Get ${n}’s Answer on Your Terms`,alt=[];
  if(D.m==='hold')M={id:'hold',h:'',play:`${n} is yours, and you can withdraw until ${until(p,D.ask)}`,wins:[`${nm(D.ask)} is still open`],costs:['Nothing yet'],first:`Tell ${nm(D.ask)} you have an offer and a date`,go:''},h=`Hold ${n} Until ${nm(D.ask)} Answers`,alt=[];
  const C=D.m==='askExit'||D.m==='askTrade'||D.by==='gone'?'':D.m==='hold'?`A no from ${nm(D.ask)}. Then confirm ${n}.`:D.lead==='split'?`${nm(D.pair.x)} saying it needs the ${D.pair.first?`film to itself`:'world premiere'}.`:D.m==='in'?(D.hurt.length?`A yes from ${or(D.hurt.map(nm))} before you reply.`:''):D.better?`${nm(D.better)} withdrawing its yes.`:D.breaks.length?`${nms(D.breaks)} agreeing to share the premiere.`:D.hurt.length?`A no from ${or(D.hurt.map(nm))}.`:'';
  return {type:'yes',k,D,h,play:M.play,wins:M.wins,costs:M.costs,first:M.first,go:M.go,id:M.id,why:[M.play],change:C,date:'',fee:'',alt}}
 const win=f=>`Winning ${f.osc} there qualifies the film for the Oscars`;
 /* money */
 const usd=x=>/^\$/.test(x||'')?+x.slice(1):0;
 function money(p){const L=[...p.dreams,...p.regs].filter(k=>!(p.inv||{})[k]).map(k=>p.paid[k]??((dlOf(p,k)||dls(p,k)[0]||[])[1]));const other=L.filter(x=>x&&!/^\$/.test(x)),none=L.filter(x=>!x).length,fees=L.reduce((s,x)=>s+usd(x),0),spent=p.later.filter(k=>p.sent[k]&&!(p.inv||{})[k]).reduce((s,k)=>s+usd(p.paid[k]),0);return {fees,other,none,hold:+p.hold||0,held:(+p.hold||0)-spent,left:p.budget-(+p.hold||0)-fees}}
 /* before she pays */
 function test(p){const I=[],G=[],ok=[...p.dreams,...p.regs].filter(k=>!shut(p,k,[]));
  const dr=saver(p).filter(k=>ok.includes(k)&&(p.prem[k]||[]).length),R=dr.filter(k=>FEST[k].rate),any=1-R.reduce((s,k)=>s*(1-FEST[k].rate[1]),1);
  G.push({g:'d',v:!dr.length?'cant':'long',t:!dr.length?'No first choice has a premiere you’d count.':R.length?`${R.some(k=>/Under/.test(FEST[k].rate[0]))?'Fewer than':'About'} ${Math.max(1,Math.ceil(any*100))} in 100 average films get into ${R.length===1?nm(R[0]):`any of ${and(R.map(nm))}`}.${dr.length>R.length?` ${nms(dr.filter(k=>!FEST[k].rate))} ${dr.length-R.length===1?'publishes':'publish'} no rate.`:''}`:'None of your first choices publishes a rate.',kind:R.length?'General Rates':''});
  const o=ok.filter(k=>prizeOK(p,k,[]));G.push({g:'o',v:o.length>4?'can':o.length||p.film.student?'long':'cant',t:`${o.length} qualifying ${o.length===1?'festival':'festivals'}${p.film.student?', plus the Student Academy Award':''}. Getting in isn’t enough. The film has to win.`,kind:''});
  const m=ok.filter(k=>FEST[k].major),lm=p.later.filter(k=>FEST[k].major);G.push({g:'m',v:m.length<2?'cant':'long',t:m.length<2?`Needs two majors, and the list has ${m.length}.`:`Needs 2 yeses from ${m.length} majors.${lm.length?` ${nms(lm)} in Later would make ${m.length+lm.length}.`:''}`,kind:''});
  const add=(t,a,l,hard,h)=>I.push({t,a,l,hard,h});
  if(m.length<2&&lm.length)add(`Move ${nm(lm[0])} up from Later, so two majors are possible.`,'up_'+lm[0],`Move ${nm(lm[0])} Up`,1);
  if(p.dreams.length<2)add('Name at least two first choices.','','',1);if(p.dreams.length>5)add('Five first choices is the most. Move one to Second Choice or Later.','','',1);
  if(p.regs.length<5)add(`Add ${5-p.regs.length} more second ${5-p.regs.length===1?'choice':'choices'}.`,'','',1);
  [...p.dreams,...p.regs].forEach(k=>{const s=shut(p,k,[]);if(s)add(`${nm(k)} is out: ${s[0].toLowerCase()+s.slice(1)}.`,'rm_'+k,`Take Off ${nm(k)}`,1);
   else if(p.stu[k]&&FEST[k].stu&&FEST[k].osc){const i=FEST[k].dl.findIndex(d=>d[0]===(dlOf(p,k)||dls(p,k)[0]||[])[0]);const j=i<0?0:i;add(`Pay ${nm(k)}’s general fee: ${FEST[k].dl[j][1]}, not ${FEST[k].stu[j]}. A student entry can’t win its qualifying prize.`,'gen_'+k,`Switch to ${FEST[k].dl[j][1]}`,1,`Pay ${nm(k)}’s General Fee`)}});
  saver(p).forEach(k=>{if(!(p.prem[k]||[]).length)add(`Mark a premiere you’d count at ${nm(k)}, or it can’t help your first goal.`,'','',0)});
  const M=money(p);if(M.left<0)add(`Fees run $${-M.left} over what’s left after the money you hold back.`,'','',1);
  const O=ok.filter(k=>!FEST[k].slc).sort((a,b)=>FEST[a].sc.localeCompare(FEST[b].sc));for(let i=0;i<O.length;i++)for(let j=i+1;j<O.length;j++){const a=FEST[O[i]],b=FEST[O[j]];if(b.sc<=a.se&&p.regs.includes(O[i])&&p.regs.includes(O[j]))add(`${a.n} and ${b.n} overlap ${md(b.sc)}–${(a.se<b.se?a.se:b.se).slice(5,7)===b.sc.slice(5,7)?+(a.se<b.se?a.se:b.se).slice(8):md(a.se<b.se?a.se:b.se)}. If both say yes, send someone to each.`,'','',0)}
  return {G,I}}
 /* what to submit to next: her list, the Student Academy Award, then Later, then the library */
 const goalHelp=(p,k,G)=>[p.dreams.includes(k)&&G.d.s==='open'&&counts(p,k)?'d':'',prizeOK(p,k)&&G.o.s!=='met'?'o':'',FEST[k].major&&G.m.s!=='met'?'m':''].filter(Boolean).sort((a,b)=>rank(p,a)-rank(p,b));
 function submits(p){const n=now(p),G=goals(p),L=[];if(p.nosub)return L;
  [...p.dreams,...p.regs].forEach(k=>{if(p.sent[k]||p.res[k]||shut(p,k))return;const d=dlOf(p,k);if(d)L.push({k,d:p.dl[k]&&d[0]===p.dl[k]?d[0]:d[0],fee:d[1],src:'list'})});
  if(p.film.student&&!p.saa&&G.o.s!=='met'&&n<=SAA.by)L.push({k:'saa',d:SAA.by,fee:'Free',src:'saa'});
  const M=money(p),tried=Object.values(p.res).some(Boolean);
  if(tried)p.later.forEach(k=>{if(p.sent[k]||p.res[k]||shut(p,k))return;const d=dlOf(p,k),h=goalHelp(p,k,G);if(d&&h.length&&usd(d[1])<=M.held)L.push({k,d:d[0],fee:d[1],src:'later',h})});
  return L.sort((a,b)=>a.d.localeCompare(b.d))}
 function library(p,want){const G=goals(p),n=now(p),used=new Set([...p.dreams,...p.regs,...p.later]);
  return Object.keys(FEST).filter(k=>!used.has(k)&&!shut(p,k)&&dlOf(p,k)&&FEST[k].ad>n&&(want==='o'?prizeOK(p,k):want==='m'?FEST[k].major:false)&&!closesUseful(p,k)).sort((a,b)=>dlOf(p,a)[0].localeCompare(dlOf(p,b)[0]))}
 const closesUseful=(p,k)=>{const q=clone(p);q.regs.push(k);return decide(set(q,k,'yes'),k).closes.length>0};
 function move(p,peek){const n=now(p),G=goals(p),P=pending(p);
  if(P.length){const all=P.map(k=>decision(p,k));return all.find(x=>x.D.by==='rival'&&x.D.m==='in')||all.find(x=>x.D.m!=='hold')||all[0]}
  const S=silent(p),A=acc(p),T=p.sent&&Object.values(p.sent).some(Boolean)||Object.keys(p.res).length?null:test(p);
  const due=A.find(k=>prizeOK(p,k)&&!p.prize[k]&&FEST[k].se<=n);
  if(due)return {type:'prize',k:due,h:`Did the Film Win at ${nm(due)}?`,why:[win(FEST[due])],change:'',date:'',fee:''};
  if(p.saa==='sent'&&n>=SAA.an&&G.o.s!=='met')return {type:'saa',h:'Did the Film Get a Student Academy Award?',why:['Any medal qualifies it for the Oscars'],change:'',date:'',fee:''};
  if(T){const i=T.I.find(x=>x.hard);if(i)return {type:'test',h:i.h||i.l||'Fix Your List',why:[i.h?`It’s ${i.l.replace('Switch to ','')}. A student entry can’t win the prize that qualifies for the Oscars`:i.t.replace(/\.$/,'')],change:'',date:'Before You Pay',fee:'',act:i.a,actl:i.l}}
  const nx0=S[0]?fest(p,S[0]).ad:'9999',L=submits(p).filter(x=>x.k==='saa'||((!FEST[x.k].opens||FEST[x.k].opens<=n||!S.length))),lastNo=p.lastS==='no'||p.lastS==='lost';let s=L.find(x=>x.d<=nx0||x.src==='list'&&!S.length||!S.length);
  if(lastNo){const x=L.find(y=>y.src==='later'&&((p.lastS==='no'&&FEST[p.lastK]&&FEST[p.lastK].major&&FEST[y.k].major)||(p.lastS==='lost'&&prizeOK(p,y.k))));if(x)s=x}
  if(s)return submitMove(p,s,G);
  const late=peek?'':S.find(k=>fest(p,k).ad<n);
  if(late)return {type:'late',k:late,h:`Chase ${nm(late)}’s Answer`,why:[`Festivals that answer later have already replied`],change:`A yes or a no from ${nm(late)}.`,date:'',fee:''};
  /* a goal that's closed, or down to its last chance, gets a festival from the library */
  for(const g of p.nosub?[]:p.goals){if(g==='d'||G[g].s==='met'||(G[g].can||[]).length>1&&G[g].s==='open')continue;const x=library(p,g)[0];if(x){const d=dlOf(p,x);return {type:'add',k:x,h:`Add ${nm(x)}`,why:[g==='o'?win(FEST[x]):'It’s one more major','It closes nothing on your list',G[g].s==='shut'?`${GN[g]} has nothing else left`:`${GN[g]} is down to one festival`],change:'',date:`By ${wmd(d[0])}`,lc:FEST[x].dlc,fee:d[1]||'Fee Not Posted'}}}
  const x=S.find(k=>decide(set(p,k,'yes'),k).m!=='pass')||S[0];
  if(x){const f=fest(p,x),h=goalHelp(p,x,G),sv=saving(p)&&counts(p,x)==='World';
   return {type:'wait',k:x,h:sv?`Save the World Premiere for ${f.n}`:h.length?`Say Yes to ${f.n} If It Asks`:`Say Yes to Every Festival`,why:[ansText(p,x),h.length?`It can move ${and(h.map(g=>GS[g]))}`:'It adds a screening and costs nothing'],lcw:f.alc,change:sv?`No yes by ${mdy(stop(p))}. Then the first festival that says yes gets it.`:'',date:'',fee:''}}
  const met=p.goals.filter(g=>G[g].s==='met').length,openPrize=G.o.s==='open'&&(G.o.due||[]).length;
  if(openPrize){const k=G.o.due[0];return {type:'wait',k,h:`Screen at ${nm(k)}`,why:[`${span(FEST[k])}`,win(FEST[k])],change:'',date:'',fee:'',lcw:FEST[k].slc}}
  if(p.saa==='sent'&&G.o.s==='open')return {type:'wait',k:'',h:'Wait for the Student Academy Award',why:[`Winners were named in August last cycle`],change:'',date:'',fee:''};
  if(met===3)return {type:'end',h:'Release the Film Online',why:['All three goals are met, and no festival left needs it offline'],change:'',date:'',fee:''};
  return {type:'end',h:met?'Release the Film Online':'Build a 2028 List',why:met?[`Every festival has answered. ${and(p.goals.filter(g=>G[g].s==='met').map(g=>GN[g]))} ${met===1?'is':'are'} met`]:['Every festival on this list has answered','A premiere abroad or a new qualifying festival is what’s still worth trying'],change:'',date:'',fee:''}}
 function submitMove(p,s,G){if(s.k==='saa')return {type:'submit',k:'saa',h:'Enter the Student Academy Awards',why:['A medal qualifies the film for the Oscars','It uses up no premiere. Festivals and online are both allowed'],change:'Sending the film to the Oscars first. That shuts it out.',date:`${md(SAA.open)} to ${mdy(SAA.by)}`,lc:1,fee:'Free'};
  const k=s.k,f=fest(p,k),h=goalHelp(p,k,G),later=dls(p,k).find(d=>d[0]>s.d);const W=[];
  if(s.src==='later'){const why=p.lastS==='no'&&f.major&&G.m.s!=='met'?`${nm(p.lastK)} rejected the film. ${G.m.t.replace(/\.$/,'')}`:p.lastS==='lost'?`No qualifying prize at ${nm(p.lastK)}. This one qualifies too`:'';if(why)W.push(why);W.push(`It can move ${and(s.h.map(g=>GS[g]))}, and it’s paid from the money you held back`)}
  else W.push(h.length?`It can move ${and(h.map(g=>GS[g]))}`:'It adds a screening');
  return {type:'submit',k,h:`Submit to ${f.n}`,why:W,change:later?(later[1]&&s.fee?`Missing it. The next deadline is ${md(later[0])}, for ${later[1]}.`:`Missing it. The next deadline is ${md(later[0])}.`):'Missing it. This is the last deadline.',date:`By ${wmd(s.d)}`,lc:f.dlc,fee:s.fee||'Fee Not Posted',src:s.src}}
 /* plays for the moments without a yes to answer: before she submits, after a no, once it's screening, after a win */
 const CH={'Likely':3,'Possible':2,'Long Shot':1};
 function other(p,m){if(['yes','test','prize','saa'].includes(m.type))return [];const O=[],G=goals(p),n=now(p),A=acc(p),S=silent(p),held=money(p).held;
  const ans=Object.values(p.res).some(Boolean),un=[...p.dreams,...p.regs].filter(k=>!p.sent[k]&&!p.res[k]&&!shut(p,k)&&dlOf(p,k)),fee=k=>(dlOf(p,k)||[])[1]||'',lib=w=>library(p,w).filter(k=>k!==m.k);
  if(!ans){const T=p.dreams.filter(k=>!shut(p,k)&&counts(p,k)),b=T.slice().sort((x,y)=>(CH[p.tag[y]]||0)-(CH[p.tag[x]]||0)||fest(p,x).ad.localeCompare(fest(p,y).ad))[0];
   if(p.save==='all'&&b&&T.some(k=>(CH[p.tag[k]]||0)<(CH[p.tag[b]]||0)))O.push({id:'fit',k:b,h:'Lead With Your Strongest Fit',play:`Save the first screening for ${nm(b)}, your best chance on the list`,wins:['The premiere goes where it’s likeliest to be used'],costs:[`Your other first choices stop counting toward ${GN.d}`],first:un.includes(b)?`Submit to ${nm(b)} by ${md(dlOf(p,b)[0])}`:`Tell ${nm(b)} its premiere is free`,b:`Save It for ${nm(b)}`});
   const ls=un.filter(k=>p.dreams.includes(k)&&p.tag[k]==='Long Shot'&&usd(fee(k))).sort((x,y)=>usd(fee(y))-usd(fee(x)))[0],two=lib('o').filter(k=>usd(fee(k))).sort((x,y)=>usd(fee(x))-usd(fee(y))).slice(0,2);
   if(ls&&p.dreams.length>2&&two.length===2)O.push({id:'swap',k:ls,two,h:'Trade a Long Shot for Two More Bets',play:`Move ${nm(ls)} to Later and add ${nms(two)}`,wins:['Two more chances at a qualifying prize'],costs:[`${nm(ls)}, for now`,`$${two.reduce((s,k)=>s+usd(fee(k)),0)} in fees instead of ${fee(ls)}`],first:`Submit to ${nm(two.slice().sort((x,y)=>dlOf(p,x)[0].localeCompare(dlOf(p,y)[0]))[0])} by ${md(two.map(k=>dlOf(p,k)[0]).sort()[0])}`,b:'Make the Trade'});
   const y=T.filter(k=>FEST[k].sc>='2028')[0];if(y&&p.save!==y)O.push({id:'skip',k:y,h:'Skip a Cycle',play:`Hold the first screening for ${nm(y)} in ${dt(FEST[y].sc).toLocaleDateString('en-US',{month:'long',year:'numeric'})}`,wins:['More time to finish the film','A world premiere at a major, if it gets in'],costs:['Every 2027 screening that would come first'],first:`Submit to ${nm(y)} by ${md((dlOf(p,y)||[TODAY])[0])}`,b:`Hold It for ${nm(y)}`})}
  else if(p.lastS==='no'){const T=p.dreams.filter(k=>!p.res[k]&&!shut(p,k)&&(p.prem[k]||[]).includes(prem(p,k)))[0]&&p.dreams.filter(k=>!p.res[k]&&!shut(p,k)&&(p.prem[k]||[]).includes(prem(p,k))).sort((x,y)=>fest(p,x).ad.localeCompare(fest(p,y).ad))[0];
   if(T&&p.save!==T&&!A.length)O.push({id:'fit',k:T,h:`Move the Premiere to ${nm(T)}`,play:`Save the first screening for ${nm(T)}, the next first choice to answer`,wins:['One clear target instead of several'],costs:[`Your other first choices stop counting toward ${GN.d}`],first:p.sent[T]?`Tell ${nm(T)} the premiere is free`:`Submit to ${nm(T)} by ${md((dlOf(p,T)||['2027-12-31'])[0])}`,b:`Save It for ${nm(T)}`});
   const g=p.goals.slice(1).concat(p.goals[0]).find(g=>g!=='d'&&G[g].s!=='met'),x=g&&lib(g).find(k=>fee(k)&&(usd(fee(k))?usd(fee(k))<=held:false));
   if(x)O.push({id:'money',k:x,h:g==='o'?'Put the Money on the Oscars':'Put the Money on a Second Major',play:`Spend ${fee(x)} of the money held back on ${nm(x)}`,wins:[g==='o'?'One more qualifying prize to win':'One more major'],costs:[`$${held-usd(fee(x))} left for Later`],first:`Submit to ${nm(x)} by ${md(dlOf(p,x)[0])}`,b:`Add ${nm(x)}`})}
  const nx=un.sort((x,y)=>dlOf(p,x)[0].localeCompare(dlOf(p,y)[0]))[0];
  if(p.lastS==='no'&&nx&&p.film.rt>12)O.push({id:'cut',k:nx,h:'Recut Before the Next Deadline',play:`Send a shorter cut to ${nm(nx)}`,wins:['A shorter film is easier to program'],costs:['Editing time','Festivals already submitted keep the old cut'],first:`Lock the new cut before ${md(dlOf(p,nx)[0])}`,b:'Try a Shorter Runtime'});
  const won=Object.values(p.prize).some(x=>x==='won')||p.saa==='won';
  if(won){if(!p.camp)O.push({id:'camp',k:'',h:'Start the Oscar Campaign',play:'Enter the film with the Academy and plan screenings for its voters',wins:['The qualifying prize gets used'],costs:['Publicity money, and time before the entry deadline'],first:'Get proof of the prize from the festival',b:'Mark Started'});
   if(un.length&&!p.nosub){const $=un.reduce((s,k)=>s+usd(fee(k)),0)+Math.max(0,held);O.push({id:'stop',k:'',h:'Stop Submitting and Save the Money',play:un.length>1?`Take the ${un.length} festivals you haven’t paid for off your list`:`Take ${nm(un[0])} off your list before you pay for it`,wins:[$?`$${$} back for the campaign`:'Fees back for the campaign'],costs:[p.goals.filter(g=>G[g].s==='open').length?`Fewer chances at ${GS[p.goals.find(g=>G[g].s==='open')]}`:'A few more screenings'],first:un.length>1?'Move them to Later':`Move ${nm(un[0])} to Later`,b:'Stop Submitting'})}}
  else if(A.length&&p.lastS!=='no'){const c=lib('o').slice(0,2);if(c.length)O.push({id:'laurel',k:c[0],h:'Use the Laurel to Seek Invitations',play:`Write to ${nms(c)} with the news from ${nm(A[A.length-1])}`,wins:['An invitation, or a waived fee'],costs:['Time, and many festivals won’t answer'],first:'Send the laurel, the premiere it has and a screener link',b:'Add an Invitation'});
   const last=A[A.length-1],mj=S.filter(k=>FEST[k].major&&FEST[k].sc>FEST[last].se).sort((x,y)=>FEST[x].sc.localeCompare(FEST[y].sc))[0],gp=mj&&lib('o').find(k=>FEST[k].sc>FEST[last].se&&FEST[k].se<FEST[mj].sc);
   if(gp)O.push({id:'gap',k:gp,h:`Fill the Gap Before ${nm(mj)}`,play:`Add ${nm(gp)}, between ${nm(last)} and ${nm(mj)}`,wins:['The film keeps screening','One more qualifying prize to win'],costs:[`${fee(gp)||'A fee that isn’t posted'}`],first:`Submit to ${nm(gp)} by ${md(dlOf(p,gp)[0])}`,b:`Add ${nm(gp)}`})}
  return O.slice(0,3)}
 /* what a result changed */
 function diff(a,b){const o=[],k=b.lastK,A=acc(a),B=acc(b),ga=goals(a),gb=goals(b),all=main(b);
  if(k&&b.res[k]==='in'&&a.res[k]!=='in'){const L=prem(b,k);o.push(L?`${nm(k)} has the ${lv(L)} premiere`:`${nm(k)} adds a screening`)}
  const cl=all.filter(x=>x!==k&&!b.res[x]&&!shut(a,x)&&shut(b,x));if(cl.length)o.push(`${nms(cl)} closed`);
  const wk=all.filter(x=>x!==k&&!b.res[x]&&!cl.includes(x)&&!weak(a,x)&&weak(b,x));if(wk.length)o.push(`${nms(wk)} got harder`);
  b.goals.forEach(g=>{if(ga[g].s!==gb[g].s)o.push(`${GN[g]} is ${({met:'met',open:'open again',shut:'closed'})[gb[g].s]}`)});
  if(k&&!o.length)o.push(b.res[k]==='no'?`One chance fewer. Nothing else changed`:b.res[k]==='pass'?'You still have the premiere':b.res[k]==='yes'?`${nm(k)} accepted the film`:'');
  return o.filter(Boolean)}
 /* if yes, if no */
 function look(p,k){const Y=set(p,k,'yes'),D=decision(Y,k),fin=D.D.m==='pass'?set(Y,k,'pass'):set(Y,k,'in'),N=settle(set(p,k,'no')),mn=move(N,1),my=move(settle(fin),1),gn=goals(N),g0=goals(p),X=D.D.m==='exit'?(()=>{const z=clone(Y);z.ask[k]={f:D.D.ask,exit:'no'};return decision(z,k)})():null;
  const chg=p.goals.filter(g=>g0[g].s!==gn[g].s).map(g=>`${GN[g]} closes`);
  const tone=m=>m.type==='yes'&&(m.go==='pass'||m.go==='in'&&!['split','oscar'].includes(m.id))?`${m.go==='pass'?'Turn Down':'Accept'} ${nm(m.k)}`:m.type==='yes'?`${m.h} With ${nm(m.k)}`.replace('Accept With an Exit With','Accept With an Exit:').replace(/^(Hold .*|Get .*) With .*/,'$1'):m.type==='submit'?`${m.h}${m.date?`, ${m.date[0].toLowerCase()+m.date.slice(1)}`:''}`.replace(/, (\w{3}), (\w{3} \d+), \d{4}/,', $1, $2').replace(/by \w{3}, /,'by '):m.h;
  return {k,yes:{h:D.h,w:[D.play],then:X?`If ${nm(k)} refuses, ${X.h[0].toLowerCase()+X.h.slice(1)}`:tone(my)},no:{h:tone(mn),w:chg.length?chg:[mn.src==='later'&&FEST[mn.k].major&&gn.m.s==='open'?gn.m.t:mn.type==='wait'||mn.type==='submit'?(gn.d.s==='open'&&g0.d.s==='open'&&p.dreams.includes(k)?gn.d.t:gn[p.goals[0]].t):mn.why[0]]}}}
 const settle=p=>{const n=now(p);[...p.dreams,...p.regs].forEach(k=>{const L=dls(p,k),d=L.find(z=>z[0]===p.dl[k])||L[0];if(d&&d[0]<n&&!p.sent[k]){p.sent[k]=1;p.paid[k]=d[1]}});return p};
 const premLeft=p=>{if(!acc(p).length)return ['World'];return [...new Set([...silent(p),...pending(p)].map(k=>prem(p,k)).filter(Boolean))]};
 const nextTwo=p=>silent(p).slice(0,2);
 /* sample */
 const base=(n,g)=>({n,goals:g,extra:[],dreams:['tr','qz','ps','lo','su'],regs:['dc','sl','nh','sf','hm'],later:['te','sx'],prem:{tr:['World','New York'],qz:['World','International'],ps:['World'],lo:['World','International'],su:['World']},tag:{tr:'Long Shot',qz:'Long Shot',lo:'Long Shot',su:'Long Shot',ps:'Possible',te:'Long Shot',sx:'Long Shot',hm:'Long Shot'},stu:{nh:1},dl:{},q1:'',q2:'',q3:'',save:'all',hold:250,budget:BUDGET,res:{},sent:{},paid:{},prize:{},ask:{},saa:'',rules:{},inv:{},lastK:'',lastS:'',film:{...FILM0}});
 return {kind,stage,group,other,playOf,dt,md,mdy,wmd,and,or,clone,span,fest,listOf,main,acc,prem,canGet,dls,dlOf,now,shut,weak,prizeOK,silent,pending,goals,strategies,Q,stop,saving,set,decide,decision,money,test,submits,library,move,dead:0,diff,look,settle,nextTwo,premLeft,worst,base,nm,nms,lv,usd,counts,saaOpen,saver,win,goalHelp,ansText,main}})();
if(typeof module!=='undefined')module.exports={PQ,FEST,SAA,GN,TODAY};
