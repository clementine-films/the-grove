/* The Grove · Festival Plan · Festival Path (mock approved Dec 22, 2026, 5:08 PM: design/festival-path)
   Which festival to save the premiere for, until when, and what to do after each answer. The first view on the Plan page, and its one-page print.
   Three parts. engine() is the mock's logic with no drawing in it and no festival typed in: it reads what facts() gives it.
   facts() / build() read the festival library, the film and the plan. The rest draws the page and writes what she marks.
   ONE HOME FOR EACH THING. An answer is the entry in Submissions (st), so it holds in every plan. A prize is the award in Screenings. A choice (First /
   Second / Later) is the target's round, its chances the target's tag, its deadline and answer date the target's. A changed rule is a Yours rule on the
   film's rule sheet. The Student Academy Awards are an entry in Submissions. Kept on the plan (p.fp): the premieres that count, the trade-offs, the first
   screening saved for, the money held back. Goals: p.goals (ranked), p.extra.
   A fact a sheet doesn't have reads as not posted. An answer date that isn't posted is put in order by the festival's opening day and never shown as a date.
   Answers she has recorded are facts and leave the calendar at today; only a tried-out answer (What If, If Accepted, If Rejected) moves it forward. */
(function(){
  'use strict';
  const GN={d:'Premiere at an Indie Darling',o:'Oscar-Qualifying',m:'Screen at More Than One Major'},GS={d:'the indie darling premiere',o:'an Oscar-qualifying prize',m:'a second major'};
  function engine({FEST,SAA,TODAY}){
 const dt=x=>new Date(x+'T12:00'),md=x=>dt(x).toLocaleDateString('en-US',{month:'short',day:'numeric'}),mdy=x=>dt(x).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),wmd=x=>dt(x).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
 const and=L=>L.length<2?L.join(''):L.length===2?L.join(' and '):L.slice(0,-1).join(', ')+' and '+L[L.length-1];
 const or=L=>and(L).replace(/ and ([^,]*)$/,' or $1'),clone=o=>JSON.parse(JSON.stringify(o));
 const mon=x=>dt(x).toLocaleDateString('en-US',{month:'long'}),from=k=>FEST[k]&&!FEST[k].nd?`, from ${mon(FEST[k].sc)}`:'';
 const span=f=>f.nd?'':`${md(f.sc)}–${f.sc.slice(5,7)===f.se.slice(5,7)?+f.se.slice(8):md(f.se)}, ${f.sc.slice(0,4)}`;
 const fest=(p,k)=>FEST[k];
 const listOf=(p,k)=>p.dreams.includes(k)?'First Choice':p.regs.includes(k)?'Second Choice':p.later.includes(k)?'Later':'';
 const kind=k=>FEST[k].kind;
 /* process: agreed Dec 22, 2026. Accepted = the festival said yes and is owed a reply. Screening = she confirmed */
 const stage=(p,k)=>{const r=p.res[k];return r==='in'?(p.prize[k]==='won'?['Won Prize (Awards Qualifying)','p5']:p.prize[k]==='other'?['Won Prize','p4']:['Screening','p3']):r==='pass'?['Turned Down','p7']:r==='wd'?['Withdrawn','p7']:r==='no'?['Rejected','p6']:r==='yes'?['Accepted','p2']:shut(p,k)?['Closed','p8']:p.sent[k]?['Submitted','p1']:['Not Submitted','p0']};
 const group=(p,k)=>({p2:'move',p0:'move',p1:'wait',p3:'scr',p4:'scr',p5:'scr'})[stage(p,k)[1]]||'out';
 const main=p=>[...p.dreams,...p.regs,...p.later.filter(k=>p.sent[k]||p.res[k])];
 const acc=p=>main(p).filter(k=>p.res[k]==='in').sort((a,b)=>FEST[a].sc.localeCompare(FEST[b].sc));
 /* which premiere festival k would get, given what has been accepted, and what has already been shown in public */
 const before=(p,k,A)=>[...(A||acc(p)),...(p.done||[])].filter(x=>x!==k&&FEST[x].sc<FEST[k].sc).sort((a,b)=>FEST[a].sc.localeCompare(FEST[b].sc));
 const same=(f,x)=>{const r=f.regM,q=FEST[x].pl;return !!r&&(r.city?r.city.some(c=>(q.city||'').includes(c)):r.st?new RegExp(', '+r.st+'$').test(q.city||''):r.co?r.co.includes(q.co):false)};
 function prem(p,k,A){const f=FEST[k],B=before(p,k,A);if(!B.length)return 'World';
  if(f.abroad){if(!B.some(x=>FEST[x].abroad))return 'International';if(f.reg&&!B.some(x=>same(f,x)))return f.reg;return f.eu&&!B.some(x=>FEST[x].eu)?'European':''}
  if(B.every(x=>FEST[x].abroad))return B.some(x=>FEST[x].na)?'U.S.':'North American';
  return f.reg&&!B.some(x=>same(f,x))?f.reg:''}
 const canGet=k=>{const f=FEST[k];return [...new Set(f.abroad?['World','International',...(f.eu?['European']:[]),...(f.reg?[f.reg]:[])]:['World','North American',...(f.reg?[f.reg]:[])])]};
 /* deadline she'll use */
 const dls=(p,k)=>{const f=fest(p,k);return (p.stu[k]&&f.dlS?f.dlS:f.dl).filter(d=>d[0]>=p.film.lock||p.dl[k]===d[0])};
 const dlOf=(p,k)=>{const L=dls(p,k),n=now(p);return L.find(d=>d[0]===p.dl[k]&&d[0]>=n)||L.find(d=>d[0]>=n)||null};
 function now(p){const R=p.real||{};let n=TODAY;for(const k in p.res)if(p.res[k]&&p.res[k]!=='wd'&&!R[k]&&FEST[k]&&!FEST[k].na0&&FEST[k].ad>n&&!(p.inv||{})[k])n=FEST[k].ad;for(const k in p.prize)if(!R['z_'+k]&&FEST[k]&&!FEST[k].nd&&FEST[k].se>n)n=FEST[k].se;if((p.saa==='won'||p.saa==='lost')&&!R.saa&&SAA.an)n=n>SAA.an?n:SAA.an;return n}
 const hit=(pr,x)=>{const f=FEST[x];switch(pr){case 'World':return true;case 'International':return f.abroad;case 'European':return f.eu;case 'North American':return f.na||!f.abroad;case 'U.S.':return !f.abroad;default:return false}};
 const taken=(f,B)=>f.need?B.find(x=>f.need==='reg'?same(f,x):hit(f.need,x)):undefined;
 function shut(p,k,A){const f=FEST[k],B=before(p,k,A);
  if(f.no)return f.no;
  const sib=(A||acc(p)).find(x=>x!==k&&FEST[x].fid===f.fid);if(sib)return 'Another section already has the film';
  if(f.cap&&p.film.rt>f.cap)return `The film is over its ${Math.ceil(f.cap)}-minute limit`;
  if(f.dl.length&&!dls(p,k).length&&!p.sent[k]&&!p.res[k])return 'It closes before the picture lock';
  if(f.off==='closes'&&p.film.online&&!f.nd&&p.film.online<f.sc)return 'The film would already be online';
  const x=taken(f,B);if(x)return f.need==='World'?`${FEST[x].n} screens it first`:`${FEST[x].n} takes the ${lv(f.need==='reg'?f.reg:f.need)} premiere`;
  return ''}
 function weak(p,k,A){const f=FEST[k],B=before(p,k,A);
  if(f.worldSoft&&B.length)return f.worldSoft;
  if(f.disc&&B.some(x=>FEST[x].abroad)&&B.some(x=>!FEST[x].abroad))return 'only its own discretion would let the film in';
  if(f.soft&&B.length&&(f.soft==='reg'?B.some(x=>same(f,x)):B.some(x=>hit(f.soft,x))))return `it prefers a ${lv(f.soft==='reg'?f.reg:f.soft)} premiere`;
  if(f.factor&&B.length)return 'its premiere status counts';
  if(f.off==='weakens'&&p.film.online&&!f.nd&&p.film.online<f.sc)return 'it wants films that aren’t online';
  return ''}
 /* can a win here still qualify? */
 function prizeOK(p,k,A){const f=fest(p,k);if(!f.osc||(p.stu[k]&&f.stuNo))return false;if(f.prizeReg){const L=prem(p,k,A);if(!L)return false}return true}
 const silent=p=>main(p).filter(k=>!p.res[k]&&!shut(p,k)).sort((a,b)=>fest(p,a).ad.localeCompare(fest(p,b).ad));
 const pending=p=>main(p).filter(k=>p.res[k]==='yes').sort((a,b)=>fest(p,a).ad.localeCompare(fest(p,b).ad));
 const saver=p=>p.save==='all'?p.dreams:p.dreams.filter(k=>k===p.save);
 const counts=(p,k,A)=>{const L=prem(p,k,A);return saver(p).includes(k)&&(p.prem[k]||[]).includes(L)?L:''};
 const saaOpen=p=>p.film.student&&!!SAA&&p.saa!=='lost'&&(p.saa==='sent'||!!SAA.by&&now(p)<=SAA.by);
 /* where each goal stands */
 function goals(p){const A=acc(p),S=[...pending(p),...silent(p)],G={};
  const hit=A.find(k=>counts(p,k,A)),can=S.filter(k=>counts(p,k,A));
  G.d=hit?{s:'met',t:`${prem(p,hit,A)} Premiere at ${FEST[hit].n}`,k:hit}:can.length?{s:'open',can,t:can.length>2?`${can.length} first choices can still take a premiere you’d count`:can.length===2&&prem(p,can[0],A)===prem(p,can[1],A)?`${FEST[can[0]].n} and ${FEST[can[1]].n} can still take the ${lv(prem(p,can[0],A))} premiere`:and(can.map(k=>`${FEST[k].n} can still take the ${lv(prem(p,k,A))} premiere`))}:{s:'shut',can:[],t:A.length?`${FEST[A[0]].n} has the world premiere, and no first choice can take another you’d count`:'No first choice is left to take the premiere'};
  const won=main(p).find(k=>p.prize[k]==='won'),due=A.filter(k=>prizeOK(p,k,A)&&!p.prize[k]),oc=S.filter(k=>prizeOK(p,k,A)),sa=saaOpen(p);
  G.o=won||p.saa==='won'?{s:'met',t:p.saa==='won'?'Student Academy Award medal':`Won at ${FEST[won].n}`}:due.length||oc.length||sa?{s:'open',can:oc,due,sa,t:[due.length?`Up for a prize at ${and(due.map(k=>FEST[k].n))}`:'',oc.length?`${oc.length} qualifying ${oc.length===1?'festival':'festivals'} still to answer`:'',sa?(p.saa==='sent'?'Student Academy Award entered':'Student Academy Award still open'):''].filter(Boolean).slice(0,2).join('. ')}:{s:'shut',can:[],t:'No qualifying prize is left on this path'};
  const one=L=>L.filter((k,i)=>FEST[k].major&&L.findIndex(x=>FEST[x].fid===FEST[k].fid)===i),M=one(A),mc=one(S).filter(k=>!M.some(x=>FEST[x].fid===FEST[k].fid)),need=2-M.length;
  G.m=need<=0?{s:'met',t:and(M.map(k=>FEST[k].n))}:mc.length>=need?{s:'open',can:mc,need,t:M.length?`${FEST[M[0]].n} is one. ${mc.length===1?`${FEST[mc[0]].n} is the last chance`:`${mc.length} majors can be the second`}`:mc.length===2?`Needs both ${and(mc.map(k=>FEST[k].n))}`:`Needs 2 of ${mc.length} majors`}:{s:'shut',can:mc,need,t:M.length?`Only ${FEST[M[0]].n}, and no major left`:`Fewer than two majors left`};
  return G}
 const lv=x=>/^(World|International)$/.test(x)?x.toLowerCase():x;
 /* ---- trade-offs. Her answers set the date; what she hasn't answered follows the goal order */
 const regDates=p=>[...new Set(p.regs.filter(k=>!(p.inv||{})[k]&&FEST[k].an&&!shut(p,k,[])).map(k=>fest(p,k).ad))].sort();
 function strategies(p){const R=regDates(p),D=saver(p).filter(k=>FEST[k].an).map(k=>fest(p,k).ad).sort(),last=D[D.length-1],O=[];
  if(R[0])O.push({id:'a',v:R[0]});const b=R.find(x=>x>R[0]);if(b)O.push({id:'b',v:b});if(last&&!O.some(o=>o.v>=last))O.push({id:'c',v:last});
  return O.map(o=>({...o,...worst(p,o.v),prot:saver(p).filter(k=>(p.prem[k]||[]).includes('World')&&fest(p,k).ad<=o.v)}))}
 /* every dream says no and every regional says yes: what's left if the premiere is saved until v */
 function worst(p,v){const take=p.regs.filter(k=>!(p.inv||{})[k]&&!shut(p,k,[])&&fest(p,k).ad>=v).sort((a,b)=>FEST[a].sc.localeCompare(FEST[b].sc));return {take,lost:p.regs.filter(k=>!(p.inv||{})[k]&&!take.includes(k)),q:take.filter(k=>prizeOK(p,k,[])).length,first:take[0]||''}}
 const Q=p=>{const t=p.goals[0];return {q1:p.q1||{d:'split',o:'oscar',m:'split'}[t],q2:p.q2||(p.save!=='all'?'c':{d:'b',o:'a',m:'a'}[t]),q3:p.q3||{d:'take',o:'take',m:'exit'}[t]}};
 function stop(p){const q=Q(p),S=strategies(p);if(!S.length)return '';let v=(S.find(s=>s.id===q.q2)||{}).v||(/^\d/.test(q.q2)?q.q2:S[S.length-1].v);
  if(q.q1==='oscar'){const f=p.regs.filter(k=>!(p.inv||{})[k]&&FEST[k].an&&prizeOK(p,k,[])).map(k=>fest(p,k).ad).sort()[0];if(f&&f<v)v=f}return v}
 const saving=p=>{const g=goals(p).d;return g.s==='open'&&!acc(p).length&&!(p.done||[]).length&&now(p)<stop(p)};
 const set=(p,k,s)=>{const q=clone(p);if(!q.sent[k]&&!(q.inv||{})[k])q.paid[k]=((dls(p,k).find(z=>z[0]===p.dl[k])||dls(p,k)[0])||[])[1]||'';q.res[k]=s;q.sent[k]=1;if(q.real)delete q.real[k];q.lastK=k;q.lastS=s;return q};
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
  const a0=(p.ask||{})[k]||{},a=a0.f===D.ask?a0:{};D.canTime=!!D.ask&&!!FEST[D.ask].an&&!!f.an&&fest(p,D.ask).ad<f.sc;D.gap=D.ask?Math.round((dt(fest(p,D.ask).ad)-dt(f.ad))/864e5):0;
  /* two yeses that both need the same premiere: the one that moves more, or a higher goal, wins */
  const worth=x=>{const Z=set(p,x,'in'),A=acc(Z);return (gN.d.s!=='met'&&counts(Z,x,A)?1/(1+rank(p,'d')):0)+(gN.o.s!=='met'&&prizeOK(Z,x,A)?1/(1+rank(p,'o')):0)+(gN.m.s!=='met'&&FEST[x].major?1/(1+rank(p,'m')):0)};
  const takes=(x,y)=>gN.d.s!=='met'&&!!counts(p,y)&&!counts(set(p,x,'in'),y);
  D.both=pending(p).filter(x=>x!==k&&(closes.includes(x)||shut(set(p,x,'in'),k)));
  const riv=pending(p).filter(x=>x!==k&&(D.both.includes(x)||takes(k,x)||takes(x,k)));D.riv=riv;const better=riv.find(x=>worth(x)>worth(k)+1e-9||Math.abs(worth(x)-worth(k))<1e-9&&fest(p,x).ad<f.ad);
  D.gone=shut(p,k);
  /* a festival that could take a different premiere if this one is accepted */
  const pairs=L&&gN.d.s!=='met'?others.filter(x=>!p.res[x]&&(p.dreams.includes(x)||FEST[x].major)).map(x=>{const Z=set(Y,x,'in'),A=acc(Z),pk=prem(Z,k,A),px=prem(Z,x,A);return {x,pk,px,ok:!shut(Y,x,AY)&&!shut(Z,x,A)&&!shut(Z,k,A)&&pk&&px&&pk!==px,c:!!counts(Z,x,A),first:FEST[x].sc<f.sc}}).filter(o=>o.ok&&o.c).sort((a,b)=>fest(p,a.x).ad.localeCompare(fest(p,b.x).ad)):[];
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
 const ansText=(p,k)=>{const f=fest(p,k),y=f.ad.slice(0,4);return !f.an?'Its answer date isn’t posted':/^Mid/.test(f.an)?`It answers in m${f.an.slice(1)} ${y}`:/^Around/.test(f.an)?`It answers a${f.an.slice(1)}, ${y}`:/\d/.test(f.an)?`It answers ${f.an}, ${y}`:`It answers in ${f.an.replace(/^(Early|Late)/,x=>x.toLowerCase())} ${y}`};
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
   return {id,h:dr.length?PN.bet:`Hold Out for ${nm(T[0])}`,play:lose?`Turn ${n} down and save the ${lv(prem(D.N,T[0]))} premiere for ${or(T.map(nm))}`:`Turn ${n} down and keep ${and(T.map(nm))} open`,wins:[`${nms(T)} at full strength`],costs:['A sure screening',dr.length?`If every first choice says no, ${W.length?`${W.length} qualifying ${W.length>1?'festivals are':'festival is'} left${from(W[0])}`:'no qualifying festival is left'}`:''].filter(Boolean),first:nx.type==='submit'?`Decline, then ${nx.h[0].toLowerCase()+nx.h.slice(1)}`:`Decline, and tell ${nm(T[0])} the film is still free`,go:'pass'}}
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
 function money(p){const L=[...p.dreams,...p.regs].filter(k=>!(p.inv||{})[k]&&(p.sent[k]||!shut(p,k))).map(k=>p.paid[k]??((dlOf(p,k)||dls(p,k)[0]||[])[1]));const other=L.filter(x=>x&&!/^\$/.test(x)),none=L.filter(x=>!x).length,fees=L.reduce((s,x)=>s+usd(x),0),spent=p.later.filter(k=>p.sent[k]&&!(p.inv||{})[k]).reduce((s,k)=>s+usd(p.paid[k]),0);return {fees,other,none,hold:+p.hold||0,held:(+p.hold||0)-spent,left:p.budget==null?null:p.budget-(+p.hold||0)-fees}}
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
   else if(p.stu[k]&&FEST[k].stuNo&&FEST[k].osc&&!p.sent[k]){const g=FEST[k].dl.find(d=>d[0]===(dlOf(p,k)||[])[0]),f0=(dlOf(p,k)||[])[1];add(g&&g[1]&&f0&&g[1]!==f0?`Pay ${nm(k)}’s general fee: ${g[1]}, not ${f0}. A student entry can’t win its qualifying prize.`:`Enter ${nm(k)} at the general rate. A student entry can’t win its qualifying prize.`,'gen_'+k,g&&g[1]?`Switch to ${g[1]}`:'Switch to the General Rate',1,`Pay ${nm(k)}’s General Fee`)}});
  saver(p).forEach(k=>{if(!(p.prem[k]||[]).length)add(`Mark a premiere you’d count at ${nm(k)}, or it can’t help your first goal.`,'','',0)});
  const M=money(p);if(M.left!=null&&M.left<0)add(`Fees run $${-M.left} over what’s left after the money you hold back.`,'','',1);
  const O=ok.filter(k=>!FEST[k].slc&&!FEST[k].nd).sort((a,b)=>FEST[a].sc.localeCompare(FEST[b].sc));for(let i=0;i<O.length;i++)for(let j=i+1;j<O.length;j++){const a=FEST[O[i]],b=FEST[O[j]];if(b.sc<=a.se&&p.regs.includes(O[i])&&p.regs.includes(O[j]))add(`${a.n} and ${b.n} overlap ${md(b.sc)}–${(a.se<b.se?a.se:b.se).slice(5,7)===b.sc.slice(5,7)?+(a.se<b.se?a.se:b.se).slice(8):md(a.se<b.se?a.se:b.se)}. If both say yes, send someone to each.`,'','',0)}
  return {G,I}}
 /* what to submit to next: her list, the Student Academy Award, then Later, then the library */
 const goalHelp=(p,k,G)=>[p.dreams.includes(k)&&G.d.s==='open'&&counts(p,k)?'d':'',prizeOK(p,k)&&G.o.s!=='met'?'o':'',FEST[k].major&&G.m.s!=='met'?'m':''].filter(Boolean).sort((a,b)=>rank(p,a)-rank(p,b));
 function submits(p){const n=now(p),G=goals(p),L=[];if(p.nosub)return L;
  [...p.dreams,...p.regs].forEach(k=>{if(p.sent[k]||p.res[k]||shut(p,k))return;const d=dlOf(p,k);if(d)L.push({k,d:p.dl[k]&&d[0]===p.dl[k]?d[0]:d[0],fee:d[1],src:'list'})});
  if(p.film.student&&SAA&&SAA.by&&!p.saa&&G.o.s!=='met'&&n<=SAA.by)L.push({k:'saa',d:SAA.by,fee:SAA.fee,src:'saa'});
  const M=money(p),tried=Object.values(p.res).some(x=>x&&x!=='wd');
  if(tried)p.later.forEach(k=>{if(p.sent[k]||p.res[k]||shut(p,k))return;const d=dlOf(p,k),h=goalHelp(p,k,G);if(d&&h.length&&usd(d[1])<=M.held)L.push({k,d:d[0],fee:d[1],src:'later',h})});
  return L.sort((a,b)=>a.d.localeCompare(b.d))}
 function library(p,want){const G=goals(p),n=now(p),used=new Set([...p.dreams,...p.regs,...p.later]);
  const fids=new Set([...used].map(k=>FEST[k].fid));
  return Object.keys(FEST).filter(k=>FEST[k].lib&&FEST[k].fits&&!FEST[k].nd&&!used.has(k)&&!fids.has(FEST[k].fid)&&(want==='o'?prizeOK(p,k):want==='m'?FEST[k].major:false)&&!shut(p,k)&&dlOf(p,k)&&FEST[k].ad>n&&!closesUseful(p,k)).sort((a,b)=>dlOf(p,a)[0].localeCompare(dlOf(p,b)[0]))}
 const closesUseful=(p,k)=>{const q=clone(p);q.regs.push(k);return decide(set(q,k,'yes'),k).closes.length>0};
 function move(p,peek){const n=now(p),G=goals(p),P=pending(p);
  if(P.length){const all=P.map(k=>decision(p,k));return all.find(x=>x.D.by==='rival'&&x.D.m==='in')||all.find(x=>x.D.m!=='hold')||all[0]}
  const S=silent(p),A=acc(p),T=p.sent&&Object.values(p.sent).some(Boolean)||Object.keys(p.res).length?null:test(p);
  const due=A.find(k=>prizeOK(p,k)&&!p.prize[k]&&!FEST[k].nd&&FEST[k].se<=n);
  if(due)return {type:'prize',k:due,h:`Did the Film Win at ${nm(due)}?`,why:[win(FEST[due])],change:'',date:'',fee:''};
  if(p.saa==='sent'&&SAA&&SAA.an&&n>=SAA.an&&G.o.s!=='met')return {type:'saa',h:'Did the Film Get a Student Academy Award?',why:['Any medal qualifies it for the Oscars'],change:'',date:'',fee:''};
  if(T){const i=T.I.find(x=>x.hard);if(i)return {type:'test',h:i.h||i.l||'Fix Your List',why:[i.h?`${/\d/.test(i.l)?`It’s ${i.l.replace('Switch to ','')}. `:''}A student entry can’t win the prize that qualifies for the Oscars`:i.t.replace(/\.$/,'')],change:'',date:'Before You Pay',fee:'',act:i.a,actl:i.l}}
  const nx0=S[0]?fest(p,S[0]).ad:'9999',L=submits(p).filter(x=>x.k==='saa'||((!FEST[x.k].opens||FEST[x.k].opens<=n||!S.length))),lastNo=p.lastS==='no'||p.lastS==='lost';let s=L.find(x=>x.d<=nx0||x.src==='list'&&!S.length||!S.length);
  if(lastNo){const x=L.find(y=>y.src==='later'&&((p.lastS==='no'&&FEST[p.lastK]&&FEST[p.lastK].major&&FEST[y.k].major)||(p.lastS==='lost'&&prizeOK(p,y.k))));if(x)s=x}
  if(s)return submitMove(p,s,G);
  const late=peek?'':S.find(k=>fest(p,k).ad<n);
  if(late)return {type:'late',k:late,h:`Chase ${nm(late)}’s Answer`,why:[(p.real&&FEST[late].an)?`Its answer date, ${mdy(FEST[late].ad)}, has passed`:p.real?'Its opening day has passed':'Festivals that answer later have already replied'],change:`A yes or a no from ${nm(late)}.`,date:'',fee:''};
  /* a goal that's closed, or down to its last chance, gets a festival from the library */
  for(const g of p.nosub?[]:p.goals){if(g==='d'||G[g].s==='met'||(G[g].can||[]).length>1&&G[g].s==='open')continue;const x=library(p,g)[0];if(x){const d=dlOf(p,x);return {type:'add',k:x,h:`Add ${nm(x)}`,why:[g==='o'?win(FEST[x]):'It’s one more major','It closes nothing on your list',G[g].s==='shut'?`${GN[g]} has nothing else left`:`${GN[g]} is down to one festival`],change:'',date:`By ${wmd(d[0])}`,lc:FEST[x].dlc,fee:d[1]||'Fee Not Posted'}}}
  const x=S.find(k=>decide(set(p,k,'yes'),k).m!=='pass')||S[0];
  if(x){const f=fest(p,x),h=goalHelp(p,x,G),sv=saving(p)&&counts(p,x)==='World';
   return {type:'wait',k:x,h:sv?`Save the World Premiere for ${f.n}`:h.length?`Say Yes to ${f.n} If It Asks`:`Say Yes to Every Festival`,why:[ansText(p,x),h.length?`It can move ${and(h.map(g=>GS[g]))}`:'It adds a screening and costs nothing'],lcw:f.alc,change:sv?`No yes by ${mdy(stop(p))}. Then the first festival that says yes gets it.`:'',date:'',fee:''}}
  const met=p.goals.filter(g=>G[g].s==='met').length,openPrize=G.o.s==='open'&&(G.o.due||[]).length;
  if(openPrize){const k=G.o.due[0];return {type:'wait',k,h:`Screen at ${nm(k)}`,why:[span(FEST[k])||'Its dates aren’t posted',win(FEST[k])],change:'',date:'',fee:'',lcw:FEST[k].slc}}
  if(p.saa==='sent'&&G.o.s==='open')return {type:'wait',k:'',h:'Wait for the Student Academy Award',why:[SAA.an?`Winners were named in ${mon(SAA.an)} last cycle`:'Its answer date isn’t posted'],change:'',date:'',fee:''};
  if(met===3)return {type:'end',h:'Release the Film Online',why:['All three goals are met, and no festival left needs it offline'],change:'',date:'',fee:''};
  return {type:'end',h:met?'Release the Film Online':`Build a ${+(main(p).map(k=>FEST[k].nd?'':FEST[k].se).concat(n).sort().pop().slice(0,4))+1} List`,why:met?[`Every festival has answered. ${and(p.goals.filter(g=>G[g].s==='met').map(g=>GN[g]))} ${met===1?'is':'are'} met`]:['Every festival on this list has answered','A premiere abroad or a new qualifying festival is what’s still worth trying'],change:'',date:'',fee:''}}
 function submitMove(p,s,G){if(s.k==='saa')return {type:'submit',k:'saa',h:'Enter the Student Academy Awards',why:['A medal qualifies the film for the Oscars','It uses up no premiere. Festivals and online are both allowed'],change:'Sending the film to the Oscars first. That shuts it out.',date:SAA.open?`${md(SAA.open)} to ${mdy(SAA.by)}`:`By ${mdy(SAA.by)}`,lc:SAA.lc,fee:SAA.fee||'Fee Not Posted'};
  const k=s.k,f=fest(p,k),h=goalHelp(p,k,G),later=dls(p,k).find(d=>d[0]>s.d);const W=[];
  if(s.src==='later'){const why=p.lastS==='no'&&f.major&&G.m.s!=='met'?`${nm(p.lastK)} rejected the film. ${G.m.t.replace(/\.$/,'')}`:p.lastS==='lost'?`No qualifying prize at ${nm(p.lastK)}. This one qualifies too`:'';if(why)W.push(why);W.push(`It can move ${and(s.h.map(g=>GS[g]))}, and it’s paid from the money you held back`)}
  else W.push(h.length?`It can move ${and(h.map(g=>GS[g]))}`:'It adds a screening');
  return {type:'submit',k,h:`Submit to ${f.n}`,why:W,change:later?(later[1]&&s.fee?`Missing it. The next deadline is ${md(later[0])}, for ${later[1]}.`:`Missing it. The next deadline is ${md(later[0])}.`):'Missing it. This is the last deadline.',date:`By ${wmd(s.d)}`,lc:f.dlc,fee:s.fee||'Fee Not Posted',src:s.src}}
 /* plays for the moments without a yes to answer: before she submits, after a no, once it's screening, after a win */
 const CH={'Likely':3,'Possible':2,'Long Shot':1};
 function other(p,m){if(['yes','test','prize','saa'].includes(m.type))return [];const O=[],G=goals(p),n=now(p),A=acc(p),S=silent(p),held=money(p).held;
  const ans=Object.values(p.res).some(x=>x&&x!=='wd'),un=[...p.dreams,...p.regs].filter(k=>!p.sent[k]&&!p.res[k]&&!shut(p,k)&&dlOf(p,k)),fee=k=>(dlOf(p,k)||[])[1]||'',lib=w=>library(p,w).filter(k=>k!==m.k);
  if(!ans){const l0=(p.film.lock||n),late=l0.slice(5,7)>'06'?`${+l0.slice(0,4)+2}-01-01`:`${+l0.slice(0,4)+1}-01-01`,T=p.dreams.filter(k=>!shut(p,k)&&counts(p,k)),b=T.slice().sort((x,y)=>(CH[p.tag[y]]||0)-(CH[p.tag[x]]||0)||fest(p,x).ad.localeCompare(fest(p,y).ad))[0];
   if(p.save==='all'&&b&&T.some(k=>(CH[p.tag[k]]||0)<(CH[p.tag[b]]||0)))O.push({id:'fit',k:b,h:'Lead With Your Strongest Fit',play:`Save the first screening for ${nm(b)}, your best chance on the list`,wins:['The premiere goes where it’s likeliest to be used'],costs:[`Your other first choices stop counting toward ${GN.d}`],first:un.includes(b)?`Submit to ${nm(b)} by ${md(dlOf(p,b)[0])}`:`Tell ${nm(b)} its premiere is free`,b:`Save It for ${nm(b)}`});
   const ls=un.filter(k=>p.dreams.includes(k)&&p.tag[k]==='Long Shot'&&usd(fee(k))).sort((x,y)=>usd(fee(y))-usd(fee(x)))[0],two=lib('o').filter(k=>usd(fee(k))).sort((x,y)=>usd(fee(x))-usd(fee(y))).slice(0,2);
   if(ls&&p.dreams.length>2&&two.length===2)O.push({id:'swap',k:ls,two,h:'Trade a Long Shot for Two More Bets',play:`Move ${nm(ls)} to Later and add ${nms(two)}`,wins:['Two more chances at a qualifying prize'],costs:[`${nm(ls)}, for now`,`$${two.reduce((s,k)=>s+usd(fee(k)),0)} in fees instead of ${fee(ls)}`],first:`Submit to ${nm(two.slice().sort((x,y)=>dlOf(p,x)[0].localeCompare(dlOf(p,y)[0]))[0])} by ${md(two.map(k=>dlOf(p,k)[0]).sort()[0])}`,b:'Make the Trade'});
   const y=T.filter(k=>FEST[k].major&&!FEST[k].nd&&FEST[k].sc>=late)[0];if(y&&p.save!==y)O.push({id:'skip',k:y,h:'Skip a Cycle',play:`Hold the first screening for ${nm(y)} in ${dt(FEST[y].sc).toLocaleDateString('en-US',{month:'long',year:'numeric'})}`,wins:['More time to finish the film','A world premiere at a major, if it gets in'],costs:[`Every ${+late.slice(0,4)-1} screening that would come first`],first:`Submit to ${nm(y)} by ${md((dlOf(p,y)||[n])[0])}`,b:`Hold It for ${nm(y)}`})}
  else if(p.lastS==='no'){const T=p.dreams.filter(k=>!p.res[k]&&!shut(p,k)&&(p.prem[k]||[]).includes(prem(p,k)))[0]&&p.dreams.filter(k=>!p.res[k]&&!shut(p,k)&&(p.prem[k]||[]).includes(prem(p,k))).sort((x,y)=>fest(p,x).ad.localeCompare(fest(p,y).ad))[0];
   if(T&&p.save!==T&&!A.length)O.push({id:'fit',k:T,h:`Move the Premiere to ${nm(T)}`,play:`Save the first screening for ${nm(T)}, the next first choice to answer`,wins:['One clear target instead of several'],costs:[`Your other first choices stop counting toward ${GN.d}`],first:p.sent[T]?`Tell ${nm(T)} the premiere is free`:`Submit to ${nm(T)} by ${md((dlOf(p,T)||[FEST[T].ad])[0])}`,b:`Save It for ${nm(T)}`});
   const g=p.goals.slice(1).concat(p.goals[0]).find(g=>g!=='d'&&G[g].s!=='met'),x=g&&lib(g).find(k=>fee(k)&&(usd(fee(k))?usd(fee(k))<=held:false));
   if(x)O.push({id:'money',k:x,h:g==='o'?'Put the Money on the Oscars':'Put the Money on a Second Major',play:`Spend ${fee(x)} of the money held back on ${nm(x)}`,wins:[g==='o'?'One more qualifying prize to win':'One more major'],costs:[`$${held-usd(fee(x))} left for Later`],first:`Submit to ${nm(x)} by ${md(dlOf(p,x)[0])}`,b:`Add ${nm(x)}`})}
  const nx=un.sort((x,y)=>dlOf(p,x)[0].localeCompare(dlOf(p,y)[0]))[0];
  if(p.lastS==='no'&&nx&&p.film.rt>12)O.push({id:'cut',k:nx,h:'Recut Before the Next Deadline',play:`Send a shorter cut to ${nm(nx)}`,wins:['A shorter film is easier to program'],costs:['Editing time','Festivals already submitted keep the old cut'],first:`Lock the new cut before ${md(dlOf(p,nx)[0])}`,b:'Try a Shorter Runtime'});
  const won=Object.values(p.prize).some(x=>x==='won')||p.saa==='won';
  if(won){if(!p.camp)O.push({id:'camp',k:'',h:'Start the Oscar Campaign',play:'Enter the film with the Academy and plan screenings for its voters',wins:['The qualifying prize gets used'],costs:['Publicity money, and time before the entry deadline'],first:'Get proof of the prize from the festival',b:'Mark Started'});
   if(un.length&&!p.nosub){const $=un.reduce((s,k)=>s+usd(fee(k)),0)+Math.max(0,held);O.push({id:'stop',k:'',h:'Stop Submitting and Save the Money',play:un.length>1?`Take the ${un.length} festivals you haven’t paid for off your list`:`Take ${nm(un[0])} off your list before you pay for it`,wins:[$?`$${$} back for the campaign`:'Fees back for the campaign'],costs:[p.goals.filter(g=>G[g].s==='open').length?`Fewer chances at ${GS[p.goals.find(g=>G[g].s==='open')]}`:'A few more screenings'],first:un.length>1?'Move them to Later':`Move ${nm(un[0])} to Later`,b:'Stop Submitting'})}}
  else if(A.length&&p.lastS!=='no'){const c=lib('o').slice(0,2);if(c.length)O.push({id:'laurel',k:c[0],h:'Use the Laurel to Seek Invitations',play:`Write to ${nms(c)} with the news from ${nm(A[A.length-1])}`,wins:['An invitation, or a waived fee'],costs:['Time, and many festivals won’t answer'],first:'Send the laurel, the premiere it has and a screener link',b:'Add an Invitation'});
   const last=A[A.length-1],mj=S.filter(k=>FEST[k].major&&!FEST[k].nd&&!FEST[last].nd&&FEST[k].sc>FEST[last].se).sort((x,y)=>FEST[x].sc.localeCompare(FEST[y].sc))[0],gp=mj&&lib('o').find(k=>FEST[k].sc>FEST[last].se&&FEST[k].se<FEST[mj].sc);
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
 const settle=p=>{const n=now(p);[...p.dreams,...p.regs].forEach(k=>{const L=dls(p,k),d=L.find(z=>z[0]===p.dl[k]&&z[0]>=TODAY)||L.find(z=>z[0]>=TODAY)||L[0];if(d&&d[0]<n&&!p.sent[k]&&!shut(p,k)){p.sent[k]=1;p.paid[k]=d[1]}});return p};
 const premLeft=p=>{if(!acc(p).length)return ['World'];return [...new Set([...silent(p),...pending(p)].map(k=>prem(p,k)).filter(Boolean))]};
 const nextTwo=p=>silent(p).slice(0,2);
 return {kind,stage,group,other,playOf,dt,md,mdy,wmd,and,or,clone,span,mon,from,fest,listOf,main,acc,prem,canGet,dls,dlOf,now,shut,weak,prizeOK,silent,pending,goals,strategies,Q,stop,saving,set,decide,decision,money,test,submits,library,move,diff,look,settle,nextTwo,premLeft,worst,nm,nms,lv,usd,counts,saaOpen,saver,win,goalHelp,ansText,FEST,SAA}}

  // ---------- the film, its plan and the library, read into the engine
  const I=()=>GroveFest._in,L=()=>window.GroveFestLib;
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const SAAID='student-academy-awards',AWARDS=[SAAID,'bafta-student-film-awards'];
  // her ten majors and her two renowned (Dec 22). The library's other Elite festivals keep that word (her answer, Dec 22)
  const MAJOR=['sundance-film-festival','toronto-international-film-festival','sxsw-film-tv-festival','berlinale','quinzaine-des-cineastes','venice-film-festival','tribeca-festival','international-film-festival-rotterdam','telluride-film-festival','locarno-film-festival'];
  const RENOWNED=['palm-springs-shortfest','hamptons-international-film-festival'];
  const kindOf=S=>MAJOR.includes(S.id)?'Major':RENOWNED.includes(S.id)?'Renowned':({elite:'Elite',shorts:'Shorts Festival','not rated':'Not Rated'})[S.category]||'Regional';
  const TAG={Reach:'Long Shot',Realistic:'Possible',Safety:'Likely'},GAT={'Long Shot':'Reach',Possible:'Realistic',Likely:'Safety'},RD={dreams:'A',regs:'B',later:'C'},LS={A:'dreams',B:'regs',C:'later'};
  const NA=['USA','Canada','Mexico'];
  // ---- sections: the general one a film enters by default, and the student one beside it
  const local=(n,F,S)=>L().fit(S.id,n,Object.assign({},F,{rt:null}),{}).mark==='no';
  function genSec(S,F){const N=(S.sections||[]).map(x=>x.name).filter(n=>!L().STUDENT_SEC.test(n)&&!L().LOCAL_SEC.some(([re])=>re.test(n)));const f=form(F);
    const w=f==='doc'?/doc|non-?fiction/i:f==='anim'?/anim/i:/narr|live action|fiction|drama/i;return N.find(n=>w.test(n)&&!/non-?fiction/i.test(f==='doc'?'':n))||N.find(n=>/short|international competition|competition/i.test(n)&&!(f!=='doc'&&/^doc/i.test(n)))||N[0]||''}
  const stuSec=(S,F)=>{const N=(S.sections||[]).map(x=>x.name).filter(n=>/student/i.test(n)&&!/high school|nyu/i.test(n)&&!local(n,F,S));return N.find(n=>/fiction|narr|short/i.test(n))||N[0]||''};
  const form=F=>/documentary|non-?fiction/i.test(F.genre||'')?'doc':/anima/i.test(F.genre||'')?'anim':'narr';
  // the prize that qualifies, for this kind of film
  function prizeOf(S,F){const o=S.oscar;if(!o||!o.qualifies)return '';const f=form(F),P=String(o.awards||'').split(/\s*[;,]\s*/).filter(Boolean);if(!P.length)return 'a qualifying prize';
    const doc=/doc|non-?fiction/i,an=/anim/i,ok=P.filter(x=>f==='doc'?doc.test(x)||!an.test(x)&&!/narr|fiction|live/i.test(x):f==='anim'?an.test(x)||!doc.test(x)&&!/narr|fiction|live/i.test(x):!doc.test(x)&&!an.test(x)||/narr|live|fiction/i.test(x));
    if(!ok.length)return '';if(P.length===1)return 'its '+P[0].replace(/\s*[–-]\s*Short Film$/,'').replace(/^(the|its) /i,'');
    const b=ok.find(x=>f==='doc'?doc.test(x):f==='anim'?an.test(x):/narr|live|fiction/i.test(x));
    return b?(f==='doc'?'the documentary prize':f==='anim'?'the animation prize':/narr/i.test(b)?'the narrative prize':/live/i.test(b)?'the live action prize':'the fiction prize'):ok.length>1?'one of its qualifying prizes':'its '+ok[0]}
  const mon2=m=>['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(m.slice(0,3).toLowerCase());
  const MD=x=>new Date(x+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
  // one festival, from its sheet and this film's record. t is the target, or a stand-in for a festival that isn't on the list
  function facts(o,p,F,t,lib){const S=I().sh(t.fid);if(!S)return null;t=Object.assign({},t,{sec:L().secNow(t.fid,t.sec)});const x=L(),w=I().work(o,p,t,null),pr=x.premiere(t.fid,t.sec),pt=x.text(t.fid,'premiere',t.sec),on=x.online(t.fid,t.sec),rt=x.runtime(t.fid,t.sec);
    const f={fid:t.fid,sec:t.sec||'',n:x.short(S.name),full:S.name,kind:kindOf(S),major:MAJOR.includes(t.fid)?1:0,pl:{city:S.city||'',co:S.country||''}};
    const home=/usa|united states/i.test(F.country||'USA')?'USA':F.country;f.abroad=f.pl.co!==home;f.na=NA.includes(f.pl.co);f.eu=I().EU.includes(f.pl.co);
    // premiere: what closes it, what only counts toward a prize, what it likes
    const compete=/to compete\b|for competition \(not for selection\)|compete for awards/i.test(pt)&&!/Rotterdam/.test(pt),reg=(pr&&pr.reg)||x.regionOf(t.fid,t.sec);if(reg){f.regM=reg;f.reg=reg.n}
    if(compete)f.prizeReg=1;else if(pr&&!pr.none&&!pr.unk){const lv=pr.reg?'reg':pr.lvl;if(pr.soft)f.soft=lv;else f.need=lv}
    const all=/all (\d+) in (20\d\d)/.exec(pt);if(all)f.worldSoft=`all ${all[1]} of its ${all[2]} shorts were world premieres`;if(/important factor/i.test(pt))f.factor=1;if(/takes at its discretion/i.test(pt))f.disc=1;
    if(on&&on.no)f.off=on.soft?'weakens':'closes';
    if(rt&&!rt.none)f.cap=rt.under?(rt.max-1)/60:rt.max/60;
    const fit=x.fit(t.fid,t.sec,Object.assign({},F,{rt:null}),{});if(S.status!=='active')f.no='Not running this cycle';else if(fit.mark==='no')f.no=fit.why[0]||'Not eligible';f.fits=['strong','possible'].includes(fit.mark);
    const osc=prizeOf(S,F);if(osc)f.osc=osc;if(S.rate)f.rate=[S.rate.t,S.rate.v,S.rate.k,S.rate.y];
    // deadlines, general and student
    const dl=W=>{const D=(W.dls||[]).map(d=>[d.d,d.fee||'',d.ref?1:0]);if(t.dl&&!D.some(d=>d[0]===t.dl))D.push([t.dl,W.fee||'',0]);return D.sort((a,b)=>a[0].localeCompare(b[0]))};
    f.dl=dl(w);if(F.student){const g=genSec(S,F),s=stuSec(S,F);if(g&&s){const is=t.sec===s||/student/i.test(t.sec||''),W=I().work(o,p,Object.assign({},t,{sec:is?g:s}),null),D=dl(W);
      if(D.some((d,i)=>d[1]&&(f.dl[i]||[])[1]!==d[1])){if(is){f.dlS=f.dl;f.dl=D}else f.dlS=D;f.gen=is?g:t.sec;f.stuS=is?t.sec:s;if(/competes only for|enter at the general rate/i.test(x.text(t.fid,'student',f.stuS)))f.stuNo=1}}}
    const op=x.opens(t.fid,t.sec);if(op&&f.dl.length){const z=f.dl[f.dl.length-1][0];let d=`${op.y||z.slice(0,4)}-${String(op.mo+1).padStart(2,'0')}-${String(op.da).padStart(2,'0')}`;while(d>z)d=I().addY(d,-1);while(I().addY(d,1)<=f.dl[0][0])d=I().addY(d,1);f.opens=d}
    // festival dates. A month the sheet names only sets its place in the order
    const nt=(S.dates||{}).note||'';if(w.fs){f.sc=w.fs;f.se=w.fe||w.fs;f.slc=w.fsRef?1:0}
    else{f.nd=1;const m=/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/.exec(nt)||(/Labor Day/.test(nt)?[0,'September']:null),z=f.dl.length?f.dl[f.dl.length-1][0]:I().today();
      if(m){let y=+z.slice(0,4);const mm=String(mon2(m[1])+1).padStart(2,'0');f.sc=`${y}-${mm}-15`;if(f.sc<z)f.sc=`${y+1}-${mm}-15`}else f.sc=I().addY(z,1)>z?I().addY(z,1):z;f.se=f.sc}
    if(w.nt){f.ad=w.nt;f.an=t.nt?MD(w.nt):w.ntLab||(w.ntAbout?'Around ':'')+MD(w.nt);f.alc=!t.nt&&w.ntRef?1:0;if(w.ntLab||w.ntAbout)f.vague=1}else{f.ad=f.sc;f.an='';f.na0=1}
    f.lib=lib?1:0;f.ey=w.ey;f.by=w.by;f.w=w;return f}
  // the festival she has marked an answer for is the edition still ahead of us, not next year's, when its deadlines passed after the lock
  function edition(f,lock){const w=f.w;if(!w||!f.by||w.ent)return f.ey;const t=I().today(),se=f.se,dl=f.dl.length?f.dl[f.dl.length-1][0]:'';const p1=I().addY(se,-1),d1=dl?I().addY(dl,-1):'';return !f.nd&&p1>=t&&d1&&d1<t&&(!lock||d1>=lock)?f.ey-1:f.ey}
  let C=null;const MEMO={k:'',v:null};
  function build(){const x=I(),o=x.rec(),p=x.plan(o),F=x.film(o),lock=x.plock(p)||'',FEST={},T={},q={n:p.n,dreams:[],regs:[],later:[],prem:{},tag:{},stu:{},dl:{},res:{},sent:{},paid:{},prize:{},ask:{},inv:{},rules:{},real:{},done:[]};
    const fp=p.fp||{},seen={};
    for(const t of p.t){if(AWARDS.includes(t.fid))continue;seen[t.fid]=(seen[t.fid]||0)+1;const k=seen[t.fid]>1?`${t.fid}~${seen[t.fid]}`:t.fid,f=facts(o,p,F,t);if(!f)continue;FEST[k]=f;T[k]=t;q[LS[t.rd]||'regs'].push(k);
      if(fp.prem&&fp.prem[k])q.prem[k]=fp.prem[k].slice();else if(t.rd==='A')q.prem[k]=['World'];if(TAG[t.tag])q.tag[k]=TAG[t.tag];if(f.stuS&&t.sec===f.stuS)q.stu[k]=1;if(t.dl)q.dl[k]=t.dl;
      if(((x.sh(t.fid)||{}).rows||[]).some(r=>r.chg)||t.rc)q.rules[k]=1;
      const s=x.subOf(o,p,t);if(s){const st=s.st||'Planned';if(st!=='Planned'){q.sent[k]=1;q.paid[k]=x.T(s.fee)||''}const r={Offer:'yes',Accepted:'in',Declined:'pass',Rejected:'no',Withdrawn:'wd'}[st];if(r){q.res[k]=r;q.real[k]=1}if(s.kind==='Invitation')q.inv[k]=1;if(s.ask)q.ask[k]=JSON.parse(JSON.stringify(s.ask));
        if(r==='in'){const A=o.aw.filter(a=>a.fid===t.fid);if(A.some(x.qualif))q.prize[k]='won';else if(A.some(a=>!/mention|nomination|selection/i.test(a.kind||'')))q.prize[k]='other';else if(s.np)q.prize[k]='lost';if(q.prize[k])q.real['z_'+k]=1}}}
    // festivals that aren't on the list: read once, until the film, the library or the day changes
    const mk=JSON.stringify([x.today(),F,lock,(L()._data()||{}).built,L().rev()]);if(MEMO.k!==mk||MEMO.D!==L()._data()){MEMO.k=mk;MEMO.D=L()._data();MEMO.v={}}
    const LIB=[];for(const S of L().all()){if(S.status!=='active'||S.removed||AWARDS.includes(S.id)||seen[S.id])continue;let f=MEMO.v[S.id];if(!f){const sec=genSec(S,F)||((S.sections||[]).find(z=>!local(z.name,F,S))||(S.sections||[])[0]||{}).name||'';f=facts({subs:[],film:o.film},Object.assign({},p,{t:[]}),F,{id:'',fid:S.id,sec},1);MEMO.v[S.id]=f}if(f){FEST[S.id]=f;LIB.push(S.id)}}
    // what the public has already seen, outside the festivals on this list
    o.scr.forEach(s=>{if(!s.d||s.pub==='Invite-only'||s.kind==='School'||s.kind==='Online')return;if(s.fid&&Object.keys(T).some(k=>T[k].fid===s.fid&&q.res[k]==='in'))return;const c=s.fid?x.place(s.fid):{city:s.city||s.where||'',co:/,\s*[A-Z]{2}$/.test(s.city||'')?'USA':(s.co||'USA'),n:s.where||s.city||'An earlier screening'};
      const k='scr:'+s.id,home=/usa|united states/i.test(F.country||'USA')?'USA':F.country;FEST[k]={fid:k,n:c.n,pl:{city:c.city,co:c.co},abroad:c.co!==home,na:NA.includes(c.co),eu:x.EU.includes(c.co),sc:s.d,se:s.d,dl:[],an:'',ad:s.d,na0:1,kind:'',done:1};q.done.push(k)});
    // the Student Academy Awards: entered once, on the same submissions list
    let SAA=null;const S=x.sh(SAAID);if(S){const w=x.work({subs:o.subs,film:o.film},Object.assign({},p,{t:[]}),{id:'saa',fid:SAAID,sec:((S.sections||[])[0]||{}).name||''},null),d=(w.dls||[]).slice(-1)[0],op=L().opens(SAAID,'');
      SAA={n:'Student Academy Award',by:d?d.d:'',fee:d&&d.fee||'',lc:d&&d.ref?1:0,an:w.nt||'',alc:w.ntRef?1:0,open:d&&op?`${d.d.slice(0,4)}-${String(op.mo+1).padStart(2,'0')}-${String(op.da).padStart(2,'0')}`:'',rate:S.rate?[S.rate.t,S.rate.v,S.rate.k,S.rate.y]:null,ey:w.ey};
      const s=o.subs.filter(z=>z.fid===SAAID).slice(-1)[0],won=o.aw.some(a=>a.fid===SAAID&&x.qualif(a));q.saa=won?'won':!s||(s.st||'Planned')==='Planned'?'':['Rejected','Declined','Withdrawn'].includes(s.st)?'lost':'sent';if(q.saa)q.real.saa=1}
    if(q.saa==null)q.saa='';
    const G=x.goalsOf(p);q.goals=G.g;q.extra=G.x;q.q1=fp.q1||'';q.q2=fp.q2||'';q.q3=fp.q3||'';q.save=fp.save&&q.dreams.includes(fp.save)?fp.save:'all';q.hold=+fp.hold||0;q.camp=fp.camp?1:0;q.nosub=fp.nosub?1:0;q.budget=x.cap();
    q.film={lock,rt:F.rt?F.rt/60:0,online:p.online||'',student:F.student?1:0};
    const la=o.last||{},lk=la.k&&Object.keys(T).find(k=>T[k].fid===la.k);q.lastK=lk||'';q.lastS=lk&&(q.res[lk]===la.s||/won|lost/.test(la.s))?la.s:'';
    return {o,p,F,q,FEST,T,LIB,SAA,P:engine({FEST,SAA,TODAY:x.today()})}}
  let FQ=null;const cx=()=>{if(!C){C=build();if(FQ)C.q=FQ}return C};

  // ---------- the page
  let tab='path',wi=null,rule=null,before=null;const open={};
  const XN=k=>(I().GX.find(x=>x[0]===k)||['',''])[1];
 const phone=()=>innerWidth<760;
 const nm=k=>k==='saa'?cx().SAA.n:cx().FEST[k].n,lc='<i class="fq-lc">Last Cycle</i>',md=x=>cx().P.md(x),mdy=x=>cx().P.mdy(x);
 const plan=()=>cx().q,ro=()=>!I().canEdit();
 const trial=()=>{const {q,P}=cx(),p=P.clone(q);if(!wi||!wi.v)return p;if(wi.k==='in')return P.settle(P.set(p,wi.v,'yes'));if(wi.k==='no')return P.settle(P.set(p,wi.v,'no'));if(wi.k==='drop'){for(const l of ['dreams','regs','later'])p[l]=p[l].filter(x=>x!==wi.v);if(p.save===wi.v)p.save='all';return p}p.film[wi.k]=wi.k==='rt'?+wi.v:wi.v;return p};
 const btn=(s,t,c,al)=>`<button type="button" data-s="${e(s)}" class="${(c||'').split(' ').filter(Boolean).map(z=>'fz-'+z).join(' ')}"${/\bdis\b/.test(c||'')?' disabled':''}${al?` aria-label="${e(al)}"`:''}>${e(t)}</button>`;
 const sel=(s,O,v,al)=>`<select class="fp-in fq-in" data-s="${e(s)}" aria-label="${e(al)}"${ro()&&!/^(wk|wv|plan)$/.test(s)?' disabled':''}>${O.map(([a,b])=>`<option value="${e(a)}"${String(a)===String(v)?' selected':''}>${e(b)}</option>`).join('')}</select>`;
 const kindH=k=>`<b class="fq-kd">${cx().P.kind(k)}</b>`,CL={'Long Shot':'l3','Possible':'l2','Likely':'l1'},tagT=(t,c)=>`<em class="fq-t fq-${c}">${t}</em>`,oddsH=(p,k)=>p.tag[k]?tagT(p.tag[k],CL[p.tag[k]]):'',procH=(p,k)=>tagT(...cx().P.stage(p,k)),GT={met:['Met','p4'],open:['Open','p1'],shut:['Closed','p8']};
 const rateH=k=>{const r=(k==='saa'?cx().SAA:cx().FEST[k]).rate;return r?`${r[0]} ${r[2]} Rate, ${r[3]||'Year Not Stated'}`:'No Rate Published'};
 const ansH=(p,k)=>{const f=cx().FEST[k];return f.an?`${e(f.an)}${/\d/.test(f.an)?', ':' '}${f.ad.slice(0,4)}${f.alc?lc:''}`:'Answer Date Not Posted'};
 const dueH=(p,k)=>{const {P,FEST:F}=cx();if((p.inv||{})[k])return 'Invitation';if(p.sent[k]||p.res[k])return p.paid[k]?`Paid ${e(p.paid[k])}`:'Fee Not Recorded';const d=P.dlOf(p,k);return d?`Due ${mdy(d[0])} • ${e(d[1]||'Fee Not Posted')}${d[2]?lc:''}`:F[k].dl.length?'No Deadline Left':'Deadline Not Posted'};
 const scrH=k=>{const {P,FEST:F}=cx();return F[k].nd?'Festival Dates Not Posted':`Screens ${P.span(F[k])}${F[k].slc?lc:''}`};
 const ul=L=>L.length>1?`<ul>${L.map(x=>`<li>${e(x)}</li>`).join('')}</ul>`:`<p>${e(L[0]||'')}</p>`;
 /* ---- pieces the screen and the print share */
 const pw=x=>`<div class="fq-w3"><div><h4>Wins</h4>${ul(x.wins)}</div><div><h4>Costs</h4>${ul(x.costs)}</div><div><h4>First Step</h4><p>${e(x.first)}</p></div></div>`;
 const moveH=(p,m,b)=>`<section class="fq-mv"><div class="fq-mt"><div><small>Next Move${m.type==='yes'?` for ${e(nm(m.k))}`:''}</small><h2>${e(m.h)}</h2>${m.play?`<p class="fq-pl">${e(m.play)}</p>`:''}</div>${m.date||m.fee?`<div class="fq-md">${m.date?`<b>${e(m.date)}</b>${m.lc?lc:''}`:''}${m.fee?`<b class="fq-fe">${e(m.fee)}</b>`:''}</div>`:''}</div>${m.play?pw(m)+(m.change?`<p class="fq-chg"><b>What Would Change It</b> ${e(m.change)}</p>`:''):`<div class="fq-mw"><div><h4>Why</h4>${ul(m.why)}</div>${m.change?`<div><h4>What Would Change It</h4><p>${e(m.change)}</p></div>`:''}</div>`}${b||''}</section>`;
 const altsOf=(p,m)=>m.type==='yes'?m.alt.map(a=>({...a,s:`pl-${a.id}_${m.k}`,b:'Choose This Play'})):cx().P.other(p,m).map(a=>({...a,s:`al-${a.id}_${a.k}`}));
 const altsH=(p,m)=>{const L=altsOf(p,m);return L.length?`<section class="fq-alt"><h2 class="fq-h2">Other Plays</h2><div class="fq-ag fz-n${L.length}">${L.map(a=>{const id='alt_'+a.id;return `<details class="fq-a" data-f="${id}"${(id in open?open[id]:!phone())?' open':''}><summary><h3>${e(a.h)}</h3><p>${e(a.play)}</p></summary>${pw(a)}${wi&&wi.v||ro()?'':btn(a.s,a.b,'',`${a.b}: ${a.h}`)}</details>`}).join('')}</div></section>`:''};
 const standH=p=>{const P=cx().P,G=P.goals(p),L=P.premLeft(p),sv=P.saving(p);return `<section class="fq-st">${p.goals.map((g,i)=>`<div><b class="fq-no">${i+1}</b><h3>${GN[g]}</h3>${tagT(...GT[G[g].s])}<p>${e(G[g].t)}</p></div>`).join('')}<div class="fq-pr"><h3>Premieres Left</h3><strong>${L.length?e(L.join(', ')):'None'}</strong>${sv?`<p>Stop saving the world premiere <b>${mdy(P.stop(p))}</b></p>`:''}</div></section>`};
 const lookH=(p,k,b)=>{const L=cx().P.look(p,k);return `<article class="fq-lk"><header><h3>${e(nm(k))}</h3><div class="fz-od">${oddsH(p,k)}${procH(p,k)}</div><p class="fq-ka">${kindH(k)}<b>${cx().FEST[k].an?'Answers ':''}${ansH(p,k)}</b></p><p>${dueH(p,k)}</p><p class="fz-sc">${scrH(k)}</p></header><div class="fz-y"><h4>If Accepted</h4><h5>${e(L.yes.h)}</h5>${ul(L.yes.w)}<p class="fq-th"><b>Then</b> ${e(L.yes.then)}</p></div><div class="fz-n"><h4>If Rejected</h4><h5>${e(L.no.h)}</h5>${ul(L.no.w)}</div>${b||''}</article>`};
 /* ---- screen */
 const actions=(p,m)=>{if(wi&&wi.v||ro())return '';const P=cx().P,k=m.k,B=[];let R='';
  if(m.type==='yes'){const D=m.D;
   if(D.m==='askExit')B.push(btn('ex1_'+k,`${nm(k)} Agreed`,'o'),btn('ex0_'+k,`${nm(k)} Refused`));
   else if(D.m==='askTrade')B.push(btn('tr1_'+k,`${nm(k)} Agreed`,'o'),btn('tr0_'+k,`${nm(k)} Refused`));
   else if(D.m==='hold')B.push(btn('yes_'+D.ask,`${nm(D.ask)} Accepted`),btn('no_'+D.ask,`${nm(D.ask)} Rejected`));
   else B.push(btn(`pl-${m.id}_${k}`,'Choose This Play','o',`Choose ${m.h}`))}
  if(m.type==='submit')B.push(m.k==='saa'?btn('saa_sent','Mark Entered','o'):btn('sent_'+k,'Mark Submitted','o',`Mark ${nm(k)} submitted`));
  if(m.type==='prize')B.push(btn('won_'+k,'Won the Qualifying Prize','o'),btn('other_'+k,'Won Another Prize'),btn('lost_'+k,'No Prize'));
  if(m.type==='saa')B.push(btn('saa_won','It Got a Medal','o'),btn('saa_lost','No Medal'));
  if(m.type==='add')B.push(btn('addr_'+k,`Add ${nm(k)}`,'o'));
  if(m.type==='test')B.push(btn(m.act||'tab_list',m.actl||'Open the List','o'));
  if(m.type==='late')B.push(btn('yes_'+k,`${nm(k)} Accepted`),btn('no_'+k,`${nm(k)} Rejected`));
  if(m.type==='wait'&&k&&P.silent(p).includes(k))B.push(btn('yes_'+k,`${nm(k)} Accepted`),btn('no_'+k,`${nm(k)} Rejected`));
  if(m.type==='wait'&&k&&P.acc(p).includes(k))B.push(btn('won_'+k,'Won the Qualifying Prize'),btn('other_'+k,'Won Another Prize'),btn('lost_'+k,'No Prize'));
  if(m.type==='wait'&&!k)B.push(btn('saa_won','It Got a Medal'),btn('saa_lost','No Medal'));
  return (B.length?`<div class="fq-bt">${B.join('')}</div>`:'')+R};
 const pathTab=p=>{const {P,FEST:F,SAA}=cx();if(!P.main(p).length&&!p.later.length)return `<section class="fq-mv"><div class="fq-mt"><div><small>Next Move</small><h2>Build Your List</h2></div></div>${ro()?'':`<div class="fq-bt">${btn('tab_list','Open the List','o')}${btn('tab_set','Rank Your Goals')}</div>`}</section>${standH(p)}`;
  const m=P.move(p),N=P.nextTwo(p),on=!!(wi&&wi.v),hide=on||ro(),d=on?P.diff(plan(),p):before?safeDiff(P,before,p):[];
  const all=P.main(p).slice().sort((a,b)=>P.fest(p,a).ad.localeCompare(P.fest(p,b).ad)),st=P.stop(p),G=P.goals(p),sv=G.d.s==='open'&&!P.acc(p).length;
  const CAP='<div class="fq-r fq-cap"><span>Festival</span><span>Kind</span><span>Chances</span><span>Process</span><span></span></div>';
  const T_=k=>{const c=cx(),t=c.T[k];return t?I().warns(c.o,c.p,t):[]};
  const row=(k,g)=>{const s=p.res[k],x=P.shut(p,k),w=P.weak(p,k),L=P.prem(p,k),d=P.dlOf(p,k),f=F[k];
   const act=s==='yes'?'<b class="fq-do">Reply Needed</b>':g==='move'?`<b class="fq-do">${d?`Submit by ${mdy(d[0])}`:f.dl.length?'No Deadline Left':'Deadline Not Posted'}</b>${d&&d[2]?lc:''}<small>${e(d&&d[1]||'Fee Not Posted')}</small>`:g==='wait'?`<b>${f.an?'Answers ':''}${ansH(p,k)}</b>`:g==='scr'?`<b>${P.span(f)||'Festival Dates Not Posted'}</b>${f.slc?lc:''}<small>${L?`${L} Premiere`:'No Premiere'}</small>`:!s&&x?`<small>${e(x)}</small>`:'';
   const ws=T_(k),sub=(!s&&!x&&w?`<small>Harder: ${e(w)}</small>`:'')+(x&&!s||['no','pass','wd'].includes(s)?'':ws.map(z=>`<small class="fq-bad">${e(z)}</small>`).join(''));
   const pz=p.prize[k],B=hide?'':s==='in'?sel('pz_'+k,[['','Prize'],...(P.prizeOK(p,k)?[['won','Won Prize (Awards Qualifying)']]:[]),['other','Won Prize'],['lost','No Prize']],pz||'',`Prize at ${nm(k)}`)+btn('clr_'+k,'Clear','q',`Clear ${nm(k)}’s answer`):s==='pass'||s==='wd'?btn('clr_'+k,'Clear','q',`Clear ${nm(k)}’s answer`):x&&!s?'':btn('yes_'+k,'Accepted',s==='yes'?'on':'',`${nm(k)} accepted the film`)+btn('no_'+k,'Rejected',s==='no'?'on':'',`${nm(k)} rejected the film`);
   return `<div class="fq-r fz-g-${g}"><div class="fz-b"><h3>${e(nm(k))}</h3>${p.rules[k]?'<em class="fq-tg">Rule Changed</em>':''}<small>${P.listOf(p,k)}</small></div><div class="fz-k">${kindH(k)}</div><div class="fz-o">${oddsH(p,k)}</div><div class="fz-c">${procH(p,k)}<div>${act}${sub}</div></div><div class="fz-d">${B}</div></div>`};
  const line=`<div class="fq-stop"><b>${mdy(st)}</b><h3>Stop Saving the World Premiere</h3><p>The first festival to say yes gets it.</p></div>`;
  let rows=CAP;const due=k=>p.res[k]==='yes'?'0':(P.dlOf(p,k)||['9'])[0];
  [['move','Your Move'],['wait','Waiting to Hear'],['scr','Screening'],['out','Out']].forEach(([g,t])=>{const X=all.filter(k=>P.group(p,k)===g);if(g==='move')X.sort((a,b)=>due(a).localeCompare(due(b)));if(g==='scr')X.sort((a,b)=>F[a].sc.localeCompare(F[b].sc));if(!X.length)return;rows+=`<h4 class="fq-gp"><span>${t}</span><i>${X.length}</i></h4>`;let put=!(g==='wait'&&sv&&st);X.forEach(k=>{if(!put&&P.fest(p,k).ad>=st){rows+=line;put=1}rows+=row(k,g)});if(!put)rows+=line});
  if(p.film.student&&p.saa&&SAA){rows+=`<h4 class="fq-gp"><span>Award</span></h4><div class="fq-r"><div class="fz-b"><h3>${SAA.n}</h3><small>${e(SAA.fee||'Fee Not Posted')}</small></div><div class="fz-k"></div><div class="fz-o"></div><div class="fz-c">${p.saa==='won'?tagT('Won Medal','p5'):p.saa==='lost'?tagT('No Medal','p6'):tagT('Submitted','p1')}<div>${SAA.an?`<b>Answers ${P.mon(SAA.an)} ${SAA.an.slice(0,4)}</b>${SAA.alc?lc:''}`:'<b>Answer Date Not Posted</b>'}<small>${rateH('saa')}</small></div></div><div class="fz-d">${hide?'':btn('saa_won','Medal',p.saa==='won'?'on':'')+btn('saa_lost','No Medal',p.saa==='lost'?'on':'')}</div></div>`}
  return `${d.length?`<div class="fq-df" role="status"><b>What Changed</b>${d.map(x=>`<span>${e(x)}</span>`).join('')}</div>`:''}${moveH(p,m,actions(p,m))}${altsH(p,m)}${standH(p)}
   ${N.length?`<div class="fq-two">${N.map(k=>lookH(p,k,hide?'':`<div class="fq-lb">${btn('yes_'+k,'Accepted','',`${nm(k)} accepted the film`)}${btn('no_'+k,'Rejected','',`${nm(k)} rejected the film`)}</div>`)).join('')}</div>`:''}
   ${fold('all','Every Festival',`${all.filter(k=>!p.res[k]&&!P.shut(p,k)).length} Still to Answer`,`<div class="fq-all">${rows}</div>`,false)}`};
 const fold=(id,t,n,b,d)=>`<details class="fq-box fq-f" data-f="${id}"${(id in open?open[id]:d)?' open':''}><summary><b>${e(t)}</b><span>${e(n)}</span></summary>${b}</details>`;
 const listTab=p=>{const {P,FEST:F,LIB}=cx(),M=P.money(p),all=LIB,used=[...p.dreams,...p.regs,...p.later],free=all.slice().sort((a,b)=>nm(a).localeCompare(nm(b)));
  const it=(k,l)=>{const L=P.dls(p,k),f=F[k],d=P.dlOf(p,k)||L[0],x=P.shut(p,k,[]);const id='i_'+k,mk=(p.prem[k]||[]);return `<details class="fq-i" data-f="${id}"${open[id]?' open':''}><summary><h3>${e(nm(k))}</h3><span>${p.sent[k]||(p.inv||{})[k]?e(p.paid[k]||''):d?`${md(d[0])} • ${e(d[1]||'Fee Not Posted')}${d[2]?lc:''}`:f.dl.length?'':'Deadline Not Posted'}</span><small class="fq-kp">${procH(p,k)}${oddsH(p,k)}${kindH(k)}</small>${x?`<small class="fq-bad">${e(x)}</small>`:''}</summary>
    <small>${rateH(k)}</small>${l==='dreams'?`<h4>Premieres That Count</h4><div class="fq-pm" role="group" aria-label="Premieres that count at ${e(nm(k))}">${P.canGet(k).map((v,i)=>btn(`pm${i}_${k}`,v,(mk.includes(v)?'on':'')+(ro()?' dis':''),`${v} premiere at ${nm(k)} counts`)).join('')}</div>`:''}
    <div class="fq-ic"><label>Your Choice${sel('mv_'+k,[['dreams','First Choice'],['regs','Second Choice'],['later','Later']],l,`Your choice for ${nm(k)}`)}</label><label>Chances${sel('tg_'+k,[['','Not Set'],['Long Shot','Long Shot'],['Possible','Possible'],['Likely','Likely']],p.tag[k]||'',`Chances at ${nm(k)}`)}</label></div>
    ${L.length>1&&!p.sent[k]?`<label class="fq-dl">Deadline${sel('dl_'+k,L.map(z=>[z[0],`${md(z[0])} • ${z[1]||'Fee Not Posted'}`]),d&&d[0],`Deadline for ${nm(k)}`)}</label>`:''}
    ${f.dlS&&!p.sent[k]&&!ro()?`<div class="fq-pm">${btn('stu_'+k,'Student Fee',p.stu[k]?'on':'')}${btn('gen_'+k,'General Fee',p.stu[k]?'':'on')}</div>`:''}
    ${ro()?'':btn('rm_'+k,'Take Off the List','q',`Take off ${nm(k)}`)}</details>`};
  const col=(l,t,n)=>fold('l_'+l,t,n,`${p[l].map(k=>it(k,l)).join('')}<div class="fq-ad"${ro()?' hidden':''}>${sel('add_'+l,[['','+ Festival'],...free.map(k=>[k,nm(k)])],'',`Add a festival to ${t}`)}</div>`,!phone()||l==='dreams');
  const oth=M.other.length?`, ${P.and(M.other)}`:'';
  return `<div class="fq-box fq-mn"><div><small>Festival Fees in the Budget</small><b>${p.budget==null?'Not Set':'$'+p.budget.toLocaleString('en-US')}</b></div><div><small>First and Second Choices</small><b>$${M.fees}${e(oth)}</b>${M.none?`<small>${M.none} Not Posted</small>`:''}</div><label><small>Held Back for Later</small><span>$<input class="fp-in fq-in" type="number" min="0" ${p.budget==null?'':`max="${p.budget}"`}${ro()?' disabled':''} step="10" inputmode="numeric" data-s="hold" value="${p.hold}" aria-label="Money held back for Later"></span></label><div class="${M.left!=null&&M.left<0?'fq-bad':''}"><small>${M.left!=null&&M.left<0?'Over By':'Left'}</small><b>${M.left==null?'Not Set':'$'+Math.abs(M.left).toLocaleString('en-US')}</b></div></div>
   <div class="fq-3">${col('dreams','First Choice',`${p.dreams.length} of 5`)}${col('regs','Second Choice',`${p.regs.length}`)}${col('later','Later',p.hold?`$${M.held} Held Back`:`${p.later.length}`)}</div>`};
 const setTab=p=>{const P=cx().P,q=P.Q(p),S=P.strategies(p),cust=/^\d/.test(q.q2);
  const opt=(id,O,v)=>`<div class="fq-op">${O.map(([a,t])=>btn(`${id}_${a}`,t,(v===a?'on':'')+(ro()?' dis':''))).join('')}</div>`;
  return `<div class="fq-2"><section class="fq-box"><h2>Goals</h2>${p.goals.map((g,i)=>`<div class="fq-g"><b class="fq-no">${i+1}</b><h3>${GN[g]}</h3>${btn('up'+g+'_g','↑',i&&!ro()?'':'dis',`Move ${GN[g]} up`)}${btn('dn'+g+'_g','↓',i<2&&!ro()?'':'dis',`Move ${GN[g]} down`)}</div>`).join('')}${p.extra.map(k=>[k,XN(k)]).map(([k,x])=>`<div class="fq-g fz-ex"><h3>${x}</h3>${ro()?'':btn('xg_'+k,'×','x',`Take off ${x}`)}</div>`).join('')}${p.extra.length<4&&!ro()?`<div class="fq-ad">${sel('goal',[['','+ Goal'],...I().GX.filter(x=>!p.extra.includes(x[0]))],'','Add a goal')}</div>`:''}</section>
   <section class="fq-box fq-tr"><h2>Trade-Offs</h2>
    <h3>A qualifying second choice says yes before your first choices answer. What’s your play?</h3>${opt('q1',[['split','Split the Premiere'],['exit','Accept With an Exit'],['bet','Bet on a First Choice'],['oscar','Go All In on the Oscars']],q.q1)}
    <h3>How long would you wait with nothing screened?</h3>${S.length?`<div class="fq-sg" role="group" aria-label="How long would you wait"><div class="fz-h"><span>Save It Until</span><span>First Choices That Could Premiere It</span><span>If Every First Choice Says No</span></div>${S.map(s=>`<button type="button"${ro()?' disabled':''} data-s="q2_${s.id}" class="${q.q2===s.id?'fz-on':''}" aria-pressed="${q.q2===s.id}"><b>${mdy(s.v)}</b><span data-l="First Choices That Could Premiere It">${s.prot.length} of ${P.saver(p).length}</span><span data-l="If Every First Choice Says No">${s.take.length?`${s.q} qualifying ${s.q===1?'festival':'festivals'} left${P.from(s.first)}`:'No festival is left'}</span></button>`).join('')}</div>`:'<p class="fq-np">No Answer Dates Posted</p>'}
    <label class="fq-dt">Another Date<input class="fp-in fq-in" type="date" data-s="q2d" value="${cust?q.q2:''}" aria-label="Another date"${ro()?' disabled':''}></label>
    <h3>One first choice says yes, but accepting hurts another that hasn’t answered. What’s your play?</h3>${opt('q3',[['take','Take It'],['exit','Accept With an Exit'],['bet','Bet on the Other']],q.q3)}
    <div class="fq-res"><span>Stop Saving the World Premiere</span><b>${P.stop(p)?mdy(P.stop(p)):'Not Set'}</b></div></section></div>`};
 const testTab=p=>{const P=cx().P,T=P.test(p),V={can:'Can Meet It',long:'Long Odds',cant:'Can’t Meet It'};
  return `<div class="fq-2 fz-even"><section class="fq-box"><h2>Can This List Meet Your Goals?</h2>${p.goals.map((g,i)=>{const x=T.G.find(z=>z.g===g);return `<div class="fq-v"><b class="fq-no">${i+1}</b><div><h3>${GN[g]}</h3><p>${e(x.t)}</p>${x.kind?`<em class="fq-tg">${x.kind}</em>`:''}${g==='o'&&p.film.student&&cx().SAA&&cx().SAA.rate?`<em class="fq-tg">Student Academy Award: ${rateH('saa')}</em>`:''}</div>${tagT(V[x.v],x.v==='can'?'p4':x.v==='long'?'p1':'p8')}</div>`}).join('')}</section>
   <section class="fq-box"><h2>${T.I.some(i=>i.hard)?'Before You Pay':T.I.length?'Plan For':'Nothing to Fix'}</h2>${T.I.map(i=>`<div class="fq-is${i.hard?' fz-hard':''}"><p>${e(i.t)}</p>${i.a&&!ro()?btn(i.a,i.l,'o'):''}</div>`).join('')}</section></div>`};
 const bar=p0=>{const {P,FEST:F,LIB}=cx(),KIND=[['in','You Get Into'],['no','You Don’t Get Into'],['drop','You Drop'],['lock','Picture Lock Is'],['rt','Runtime Is'],['online','It Goes Online']],on=!!(wi&&wi.v),k=wi?wi.k:'in',L=P.main(p0).filter(x=>!p0.res[x]&&!P.shut(p0,x));
  const v=['in','no','drop'].includes(k)?sel('wv',[['','Choose a Festival'],...L.map(x=>[x,nm(x)])],wi?wi.v:'','What if festival'):k==='rt'?`<input class="fp-in fq-in" type="number" min="1" max="60" data-s="wv" aria-label="Minutes" placeholder="Minutes" value="${e(wi.v||'')}">`:`<input class="fp-in fq-in" type="date" data-s="wv" aria-label="What if date" value="${e(wi.v||p0.film[k]||'')}">`;
  const inv=[...p0.later.filter(x=>!p0.res[x]),...LIB].sort((a,b)=>nm(a).localeCompare(nm(b)));
  return `<div class="fq-bar"><div class="fq-box${on?' fq-on':''}"><b>What If</b>${sel('wk',KIND,k,'What if')}${v}${on?(ro()?'':k==='lock'&&I().lockIso()&&!I().lockMine()?btn('post','Open Post Schedule'):btn('keep','Keep It','o'))+btn('disc','Discard'):''}</div>
   <div class="fq-box"${ro()?' hidden':''}><b>Surprises</b>${sel('inv',[['','+ Invitation'],...inv.map(x=>[x,nm(x)])],'','Add an invitation')}${rule?`${sel('rk',L.map(x=>[x,nm(x)]),rule.k,'Festival that changed a rule')}${sel('rt',[['world','Needs the World Premiere'],['online','Can’t Be Online First'],['prize','Prize No Longer Qualifies'],['date','Answers On']],rule.t,'What changed')}${rule.t==='date'?`<input class="fp-in fq-in" type="date" data-s="rv" aria-label="New answer date" value="${rule.v||P.fest(p0,rule.k).ad}">`:''}${window.GroveFestLib.every()?`<span class="fl-seg" role="group" aria-label="Applies to">${[['acct','Every Film'],['film','This Film Only']].map(([k,t])=>`<button type="button" data-s="rw_${k}" class="${rule.w===k?'on':''}" aria-pressed="${rule.w===k}">${t}</button>`).join('')}</span>`:''}${btn('rok','Save Change','o')}${btn('rno','Cancel')}`:btn('rule','+ Rule Change',L.length?'':'dis')}</div></div>`};
 const screen=()=>{const {P}=cx(),p0=plan(),p=trial(),T=P.test(p0),n=P.main(p0).length?T.I.filter(i=>i.hard).length:0,on=!!(wi&&wi.v);
  return `<div class="fq-scr"><div class="fq-tb" role="tablist">${[['path','Path'],['list','List'],['set','Goals and Trade-Offs'],['test','List Test']].map(([k,t])=>`<button type="button" role="tab" aria-selected="${tab===k}" data-s="tab_${k}" class="${tab===k?'fz-on':''}">${t}${k==='test'&&n?`<i>${n}</i>`:''}</button>`).join('')}</div>
   ${tab==='path'?`<div class="fq-pth${on?' fq-try':''}">${pathTab(p)}</div>${P.main(p0).length?bar(p0):''}`:tab==='list'?listTab(p0):tab==='set'?setTab(p0):testTab(p0)}</div>`};

  // ---------- what a click writes. An answer is the entry in Submissions, a prize is the award in Screenings, a choice is the target in Festivals
  const clearC=()=>{C=null};
  function commit(fn){before=null;I().mut(o=>{const p=I().plan(o);p.fp=p.fp||{};return fn(o,p)},true);clearC()}
  const tgt=(p,k)=>{const t0=cx().T[k];return t0?p.t.find(t=>t.id===t0.id):null};
  function addT(o,p,k,rd){const f=cx().FEST[k];let t=tgt(p,k);if(t){t.rd=rd;return t}t={id:I().nid(),fid:f.fid,sec:f.sec,rd,yo:0,dl:'',nt:'',fs:'',fe:'',fee:'',my:'',tag:''};p.t.push(t);setTimeout(()=>{try{L().target(f.fid,GroveShell.handle().id,true)}catch(x){}},0);return t}
  function subFor(o,p,t,f,inv){let s=I().subOf(o,p,t);if(!s){s={id:I().nid(),d:I().today(),tid:t.id,fid:t.fid,sec:t.sec||'',kind:inv?'Invitation':'Entry',cut:(I().cuts().slice(-1)[0]||{}).n||'',fee:'',plat:inv?'Invitation':'FilmFreeway',st:'Planned',by:'',wv:'',last:'',notes:''};o.subs.push(s)}return s}
  const STV={yes:'Offer',in:'Accepted',pass:'Declined',no:'Rejected',sent:'Submitted'};
  function answer(o,p,k,v){const {FEST,P,q}=cx(),t=tgt(p,k)||addT(o,p,k,'B'),f=FEST[k],old=I().subOf(o,p,t),was=old?old.st||'Planned':'Planned',s=subFor(o,p,t,f);
    if(was==='Planned'){s.ey=v==='sent'?f.ey:edition(f,q.film.lock);if(!I().T(s.fee))s.fee=(P.dlOf(q,k)||P.dls(q,k)[0]||[])[1]||''}
    s.st=STV[v];if(v==='in')I().onAccept(o,s);else I().unAccept(o,s);if(v!=='sent')o.last={k:t.fid,s:v};return s}
  function setPrize(o,p,k,v){const t=tgt(p,k),fid=t.fid,f=cx().FEST[k],s=I().subOf(o,p,t);const mine=a=>a.fid===fid&&a.pth;o.aw=o.aw.filter(a=>!mine(a));if(s)delete s.np;
    // an award she typed herself in Screenings is kept: the mark on it changes, not the award
    const typed=o.aw.filter(a=>a.fid===fid&&!/mention|nomination|selection/i.test(a.kind||''));
    if(v==='won'||v==='other'){if(typed.length)typed[0].q=v==='won';else o.aw.push({id:I().nid(),fid,d:f.nd?'':f.se,n:v==='won'?'Qualifying Prize':'Prize',kind:'Jury win',cash:'',laurel:false,q:v==='won',pth:1})}
    else{typed.forEach(a=>a.q=false);if(v==='lost'&&s&&!typed.length)s.np=1}
    if(v)o.last={k:fid,s:v==='won'?'won':'lost'}}
  function setSaa(o,v){let s=o.subs.filter(z=>z.fid===SAAID).slice(-1)[0];const A=cx().SAA;if(!s){s={id:I().nid(),d:I().today(),tid:'',fid:SAAID,sec:'',kind:'Entry',cut:(I().cuts().slice(-1)[0]||{}).n||'',fee:A.fee||'',plat:'Festival site',st:'Planned',by:'',wv:'',last:'',notes:'',ey:A.ey};o.subs.push(s)}
    o.aw=o.aw.filter(a=>!(a.fid===SAAID&&a.pth));s.st=v==='lost'?'Rejected':v==='won'?'Accepted':'Submitted';if(v==='won')o.aw.push({id:I().nid(),fid:SAAID,d:A.an||'',n:'Medal',kind:'Jury win',cash:'',laurel:false,q:true,pth:1})}
  // the same festival, on whichever screen it was marked: one move, one step for Undo
  function act(s){const {q,P,FEST:F}=cx(),i=s.indexOf('_'),a=i<0?s:s.slice(0,i),k=i<0?'':s.slice(i+1);
    if(s==='undo'){before=null;wi=rule=null;if(typeof undo==='function')undo();clearC();return s}
    if(a==='tab'){tab=k;return s}
    if(s==='disc'){wi=null;return 'wk'}if(s==='post'){GroveShell.tool('postsch','Timeline');return ''}
    if(ro())return '';
    if(s==='rule'){const x=P.main(q).find(z=>!q.res[z]&&!P.shut(q,z));rule=x?{k:x,t:'world',v:'',w:'acct'}:null;return 'rk'}if(s==='rno'){rule=null;return 'rule'}
    const old=P.clone(q),done=(f,r)=>{commit(f);return r===undefined?s:r},changed=(f,r)=>{commit(f);before=old;return r===undefined?s:r};
    if(s==='keep'){const w=wi;wi=null;if(!w||!w.v)return 'wk';if(w.k==='in'||w.k==='no')return changed((o,p)=>{answer(o,p,w.v,w.k==='in'?'yes':'no')},'wk');if(w.k==='drop')return done((o,p)=>{const t=tgt(p,w.v);p.t=p.t.filter(z=>z!==t)},'wk');
      if(w.k==='rt')return done(o=>{const m=+w.v;if(!(m>0))return false;o.film=o.film||{};o.film.rt=Math.round(m*60)},'wk');if(w.k==='lock'&&I().lockIso()){GrovePost.lockTo(w.v);C=null;return 'wk'}return done((o,p)=>{p[w.k]=w.v},'wk')}
    if(s==='rw_acct'||s==='rw_film'){rule.w=s.slice(3);return s}if(s==='rok'){const r=rule;rule=null;const ok=L().changeRule(F[r.k].fid,r.t,r.w,F[r.k].sec,r.v||F[r.k].ad);clearC();if(ok)before=old;return 'rule'}
    if(a==='yes'||a==='no'){if(q.res[k]===a)return done((o,p)=>{const x=I().subOf(o,p,tgt(p,k));x.st='Submitted';delete x.ask;delete o.last});return changed((o,p)=>{delete answer(o,p,k,a).ask})}
    if(a==='clr')return done((o,p)=>{const x=I().subOf(o,p,tgt(p,k));if(!x)return false;setPrize(o,p,k,'');I().unAccept(o,x);x.st='Submitted';delete x.ask;delete o.last},'yes_'+k);
    if(a.startsWith('pl-')){const id=a.slice(3),D=P.decide(q,k);
      if(id==='exit'||id==='trade')return done((o,p)=>{const x=I().subOf(o,p,tgt(p,k));x.ask={f:D.ask,[id]:'asked'}},(id==='exit'?'ex1_':'tr1_')+k);
      return changed((o,p)=>{if(id==='oscar'){const G=I().goalsOf(p);p.extra=G.x;p.goals=['o',...G.g.filter(g=>g!=='o')];p.fp.q1='oscar'}answer(o,p,k,['bet','keep','other','gone'].includes(id)?'pass':'in')})}
    if(/^(ex|tr)[01]$/.test(a))return done((o,p)=>{const x=I().subOf(o,p,tgt(p,k)),n=a[0]==='e'?'exit':'trade';x.ask=Object.assign({},x.ask,{[n]:a[2]==='1'?'yes':'no'});if(n==='exit'&&a[2]==='1'&&F[x.ask.f])x.wait=F[x.ask.f].fid});
    if(a.startsWith('al-')){const id=a.slice(3);if(id==='cut'){wi={k:'rt',v:''};return 'wv'}if(id==='laurel')return 'inv';const T2=id==='swap'?P.other(q,P.move(q)).find(x=>x.id==='swap'):null;
      return done((o,p)=>{if(id==='fit'||id==='skip'){p.fp.save=k;if(id==='skip')p.fp.q2='c'}
        if(id==='swap'){if(!T2)return false;tgt(p,k).rd='C';T2.two.forEach(x=>addT(o,p,x,'B'))}
        if(id==='money'||id==='gap')addT(o,p,k,'B');if(id==='camp')p.fp.camp=1;
        if(id==='stop'){p.fp.nosub=1;[...q.dreams,...q.regs].filter(x=>!q.sent[x]&&!q.res[x]).forEach(x=>{const t=tgt(p,x);if(t)t.rd='C'})}})}
    if(a==='sent'){done((o,p)=>{answer(o,p,k,'sent')});const n=cx().P.move(cx().q);return n.type==='submit'?(n.k==='saa'?'saa_sent':'sent_'+n.k):s}
    if(a==='won'||a==='lost'||a==='other')return changed((o,p)=>{setPrize(o,p,k,q.prize[k]===a?'':a)});
    if(a==='saa')return changed(o=>{setSaa(o,q.saa===k&&k!=='sent'?'sent':k)});
    if(a==='addr')return done((o,p)=>{addT(o,p,k,'B')});if(a==='up'&&F[k])return done((o,p)=>{addT(o,p,k,q.dreams.length<5?'A':'B')});
    if(a==='gen'||a==='stu')return done((o,p)=>{const t=tgt(p,k);t.sec=a==='gen'?F[k].gen:F[k].stuS});
    if(a==='rm')return done((o,p)=>{const t=tgt(p,k);p.t=p.t.filter(z=>z!==t)},'hold');
    if(/^pm\d$/.test(a))return done((o,p)=>{const v=P.canGet(k)[+a[2]],M=q.prem[k]||[];p.fp.prem=Object.assign({},p.fp.prem,{[k]:M.includes(v)?M.filter(x=>x!==v):[...M,v]})});
    if(/^q[123]$/.test(a))return done((o,p)=>{p.fp[a]=k});
    if(/^(up|dn)[dom]$/.test(a)){const g=a[2],x=q.goals.indexOf(g),y=x+(a[0]==='u'?-1:1);if(y<0||y>2)return '';return done((o,p)=>{const G=q.goals.slice();[G[x],G[y]]=[G[y],G[x]];p.extra=q.extra;p.goals=G})}
    if(a==='xg')return done((o,p)=>{p.goals=q.goals;p.extra=q.extra.filter(x=>x!==k)});
    return ''}
  function pickd(s,v){const {q,FEST:F}=cx(),i=s.indexOf('_'),a=i<0?s:s.slice(0,i),k=i<0?'':s.slice(i+1);
    if(s==='wk'){wi={k:v,v:''};return s}if(s==='wv'){wi={k:wi?wi.k:'in',v};return s}if(ro())return '';
    if(s==='rk'){rule.k=v;rule.v='';return s}if(s==='rt'){rule.t=v;return s}if(s==='rv'){rule.v=v;return s}
    const old=cx().P.clone(q),done=(f,r)=>{commit(f);return r===undefined?s:r};
    if(s==='hold')return done((o,p)=>{p.fp.hold=Math.max(0,Math.min(q.budget==null?1e6:q.budget,Math.round(+v||0)))});
    if(a==='pz'){done((o,p)=>{setPrize(o,p,k,v)});before=old;return s}
    if(a==='tg')return done((o,p)=>{tgt(p,k).tag=GAT[v]||''});
    if(!v)return '';
    if(s==='save')return done((o,p)=>{p.fp.save=v==='all'?'':v});
    if(s==='goal')return done((o,p)=>{p.goals=q.goals;p.extra=[...q.extra,v]});
    if(s==='q2d')return done((o,p)=>{p.fp.q2=v});if(a==='dl')return done((o,p)=>{tgt(p,k).dl=v});
    if(a==='add')return done((o,p)=>{addT(o,p,v,RD[k])});if(a==='mv')return done((o,p)=>{tgt(p,k).rd=RD[v]});
    if(s==='inv'){done((o,p)=>{const t=addT(o,p,v,'B'),f=F[v],x=subFor(o,p,t,f,1);x.kind='Invitation';x.ey=edition(f,'');x.st='Offer';delete x.ask;o.last={k:t.fid,s:'yes'}});before=old;return s}
    return ''}
  const safeDiff=(P,b,p)=>{try{return [...P.main(b),...(b.done||[])].every(k=>P.FEST[k])?P.diff(b,p):[]}catch(x){return []}};
  const here=()=>typeof GroveBoard!=='undefined'&&GroveBoard.tool&&GroveBoard.tool()==='fest'&&typeof page!=='undefined'&&page==='Plan';
  function redraw(f){render();if(f){const el=[...document.querySelectorAll('.fp [data-s]')].find(x=>x.dataset.s===f);if(el)el.focus({preventScroll:true})}}
  document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('.fp button[data-s]');if(!b||b.disabled||!here())return;const f=act(b.dataset.s);if(f)redraw(f)});
  document.addEventListener('change',ev=>{const x=ev.target;if(!x.dataset||!x.dataset.s||!x.closest('.fp')||!here())return;const f=pickd(x.dataset.s,x.value);if(f)redraw(f);else if(x.tagName==='SELECT')redraw()});
  document.addEventListener('toggle',ev=>{const d=ev.target;if(d.dataset&&d.dataset.f&&d.closest('.fq-scr'))open[d.dataset.f]=d.open},true);

  // ---------- the print: one page, for the plan that's open
  function pageHTML(){const {q:p,P}=cx();if(!P.main(p).length)return '';const m=P.move(p),N=P.nextTwo(p),A=altsOf(p,m);
    return `${moveH(p,m)}${A.length?`<div class="fq-pa"><b>Other Plays</b>${A.map(a=>`<p><strong>${e(a.h)}</strong><span>${e(a.play)}</span></p>`).join('')}</div>`:''}<h2 class="fq-h2">Where You Stand</h2>${standH(p)}${N.length?`<h2 class="fq-h2">${N.length>1?'The Next Two Answers':'The Last Answer'}</h2><div class="fq-two">${N.map(k=>lookH(p,k)).join('')}</div>`:''}`}
  function print(){clearC();const w0=wi;wi=null;let h='';try{h=pageHTML()}finally{wi=w0}if(!h)return '';const {q:p}=cx(),d={t:'Festival Path',r:`<b>${e(p.n)}</b>${p.save==='all'?'':`First Screening Saved for ${e(nm(p.save))}`}`,run:'Festival Path'};
    // measured before it goes out: a long name or a sixth line sets the whole page a little smaller, never onto a second one
    const box=document.createElement('div');box.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden';document.body.appendChild(box);let z=1;
    try{const b=GroveHouse.wrapPage(d,box,false,true,'fqp');const lim=b.c._lim-16;b.c.style.height='auto';b.c.insertAdjacentHTML('beforeend',`<div class="fqp-in">${h}</div>`);const g=b.c.lastElementChild;
      for(let i=0;i<14;i++){g.style.zoom=z;if(b.c.offsetHeight<=lim)break;z=Math.round((z-.02)*100)/100}}catch(x){}finally{box.remove()}
    return GroveHouse.wrap(d,`<div class="fqp-in" style="zoom:${z}">${h}</div>`,'fqp')}

  const css=`.fq-scr{display:flex;flex-direction:column;gap:14px;font:15px/1.4 Lato,sans-serif;color:#111;min-width:0}.fq-scr *{box-sizing:border-box}
.fq-box{background:#fff;border:1.5px solid #111;padding:12px 14px;min-width:0}.fq-box.fq-f{padding:0}.fq-scr h2{font:600 22px/1 "EB Garamond",serif;margin:0 0 6px;color:#111}.fq-scr h3{font:900 13px/1.3 Lato,sans-serif;margin:0 0 4px;color:#111}.fq-scr h4,.fq-scr h5{color:#111}
.fq-scr button{border:1.5px solid #111;background:#fff;color:#111;font:900 13px Lato,sans-serif;padding:6px 11px;cursor:pointer;min-height:34px;border-radius:0}.fq-scr button:disabled{border-color:#ddd6c9;color:#6f685d;cursor:default}.fq-scr button:focus-visible,.fq-scr select:focus-visible,.fq-scr input:focus-visible,.fq-scr summary:focus-visible{outline:3px solid #bd5103;outline-offset:2px}
.fq-scr .fq-in{font:14px Lato,sans-serif;border:1.5px solid #ddd6c9;padding:7px 8px;background:#fff;color:#111;width:auto;max-width:100%;min-width:0}.fq-scr ul{list-style:disc}.fq-scr p{margin:0}.fq-np{font-weight:700}.fp-hd.ph{align-items:start}.fp-hd.ph .fp-fact{padding-top:7px}
.fq-t,.fqp .fq-t{letter-spacing:0;text-transform:none}.fp-ph .fq-t,.fp td .fq-t{font-size:12px;padding:2px 8px 3px}
.fqp .fqp-in{font:400 13px/1.34 Lato,sans-serif;color:#111}.fqp-in *{box-sizing:border-box;letter-spacing:0;text-transform:none}.fqp-in :where(h2,h3,h4,h5,p,header,section,article){background:none;border:0;padding:0;margin:0;color:inherit;box-shadow:none;position:static;height:auto}.fqp .fq-pa{position:relative}.fqp .fq-lk{break-inside:avoid}
.fq-lc{font:700 11px/1 Lato,sans-serif;font-style:normal;border:1px solid #111;padding:1px 5px 2px;margin-left:6px;white-space:nowrap;display:inline-block;vertical-align:1px}
.fq-tg{font:900 11.5px/1 Lato,sans-serif;font-style:normal;padding:4px 7px 5px;display:inline-block;margin-right:5px;white-space:nowrap;background:#f3ead9}

.fq-t{font:900 13px/1.2 Lato,sans-serif;font-style:normal;padding:3px 9px 4px;color:#111;display:inline-block;white-space:nowrap;border:1px solid transparent;justify-self:start;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.fq-p0{background:#fff;border-color:#111}.fq-p1{background:#ffe99a}.fq-p2{background:#dcefd9}.fq-p3{background:#aed8aa}.fq-p4{background:#74b873}.fq-p5{background:#1f6b2a;color:#fff}.fq-p6{background:#d5dbe2}.fq-p7{background:#fff;border-color:#7d8894}.fq-p8{background:#fff;border:1px dashed #111}
.fq-l3{background:#e9aaa8}.fq-l2{background:#f5d3d1}.fq-l1{background:#fdf2f1;border-color:#e9aaa8}
.fq-kd{font-weight:700}.fq-do{color:#a84600}
.fq-gp{border-top:1.5px solid #111;margin:0;padding:15px 14px 6px;font:600 21px/1.1 "EB Garamond",serif;display:flex;gap:9px;align-items:baseline}.fq-gp i{font:900 14px Lato,sans-serif;font-style:normal}.fq-gp+.fq-r,.fq-gp+.fq-stop{border-top:0}.fq-kp{display:flex!important;flex-wrap:wrap;gap:5px 9px;align-items:center}
.fq-no{font:600 30px/1 "EB Garamond",serif;color:#a84600}
.fq-mv{border:2.5px solid #111;background:#fff;padding:13px 18px 15px}.fq-mt{display:flex;justify-content:space-between;gap:8px 26px;align-items:flex-start}.fq-mv small{font:900 13px/1 Lato,sans-serif;color:#a84600}.fq-mv h2{font:600 36px/1.04 "EB Garamond",serif;margin:3px 0 0}.fq-md{text-align:right;flex:none}.fq-md b{font:900 15px/1.35 Lato,sans-serif}.fq-md .fq-fe{display:block;font:600 27px/1.1 "EB Garamond",serif}
.fq-mw{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:8px 34px;margin-top:11px}.fq-mw h4,.fq-lk h4{font:900 12.5px/1.2 Lato,sans-serif;margin:0 0 3px}.fq-mw p,.fq-lk p,.fq-st p{margin:0}.fq-mw ul,.fq-lk ul{margin:0;padding:0 0 0 16px}
.fq-h2{font:600 25px/1.1 "EB Garamond",serif;margin:20px 0 8px}
.fq-st{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1.5px solid #111;background:#fff}.fq-st>div{padding:11px 14px 13px;border-left:1.5px solid #111;display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 10px;align-content:start;align-items:start}.fq-st>div:first-child{border-left:0}.fq-st h3{font:600 19px/1.08 "EB Garamond",serif!important;margin:0!important;min-height:41px;align-self:start}.fq-st .fq-t,.fq-st p{grid-column:1/-1}
.fq-st .fq-pr{display:block;background:#111;color:#fff}.fq-pr strong{display:block;font:600 27px/1.05 "EB Garamond",serif}.fq-pr h3{min-height:0!important;margin-bottom:5px!important}.fq-pr p{margin-top:7px}
.fq-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.fq-lk{border:1.5px solid #111;background:#fff;display:flex;flex-direction:column}.fq-lk header{padding:11px 14px 11px;border-bottom:1.5px solid #111;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 10px;align-items:center}.fq-lk header p{grid-column:1/-1}.fq-lk header h3{font:600 28px/1.05 "EB Garamond",serif!important;margin:0 0 6px!important}.fq-lk header p{margin-top:4px}.fq-lk .fz-y,.fq-lk .fz-n{padding:10px 14px 12px}.fq-lk .fz-n{border-top:1px solid #cfc4b4}.fq-lk h5{font:600 21px/1.12 "EB Garamond",serif;margin:0 0 4px}.fq-lk .fz-y h4{color:#1f6b2a}.fq-lk .fz-n h4{color:#b00012}.fq-th{margin-top:6px!important}.fq-th b{font-weight:900;margin-right:5px}

.fqp .fq-mv{margin-bottom:0}.fqp .fq-mw,.fqp .fq-lk,.fqp .fq-st{font-size:13.5px;line-height:1.4}.fqp .fq-st{grid-template-columns:repeat(4,minmax(0,1fr))}.fqp .fq-st>div{padding:10px 11px 12px}.fqp .fq-st h3{font-size:17.5px!important}.fqp .fq-no{font-size:27px}
.fqp .fq-h2{margin:14px 0 7px;font-size:23px}.fqp .fq-mv{padding:11px 16px 12px}.fqp .fq-mv h2{font-size:34px}.fqp .fq-mw{margin-top:8px}.fqp .fq-lk header{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;align-items:center;padding:8px 13px 9px}.fqp .fq-lk header h3{margin:0!important;font-size:27px!important}.fqp .fq-lk header p{grid-column:1/-1;margin-top:1px}.fqp .fq-lk .fz-y,.fqp .fq-lk .fz-n{padding:8px 13px 10px}.fqp .fq-lk h5{font-size:20px}
.fqp .fq-mw,.fqp .fq-lk,.fqp .fq-st{font-size:13px;line-height:1.34}.fqp .fq-st>div{padding:8px 11px 9px}.fqp .fq-st h3{min-height:38px}.fqp .fq-h2{margin:11px 0 6px}.fqp .fq-lk h5{font-size:19px;margin-bottom:2px}.fqp .fq-th{margin-top:3px!important}.fqp .fq-lk header p.fz-sc{margin-top:0}
.fqp .fq-h2{margin:8px 0 5px}.fqp .fq-lk header{padding:6px 13px 7px}.fqp .fq-lk .fz-y,.fqp .fq-lk .fz-n{padding:6px 13px 7px}.fqp .fq-mv{padding:9px 16px 10px}.fq-scr button.fz-o{background:#bd5103;border-color:#bd5103;color:#fff}.fq-scr button.fz-on{background:#111;color:#fff}
.fq-scr{gap:14px;font-size:15px}.fq-pth>*+*{margin-top:14px}.fq-scr button.fz-dis{border-color:#ddd6c9;color:#6f685d;cursor:default}
.fq-tb{display:flex;gap:4px;border-bottom:2px solid #111;overflow-x:auto}.fq-scr .fq-tb button{border:0;border-bottom:4px solid transparent;background:none;font:900 15px Lato,sans-serif;padding:9px 14px 8px;white-space:nowrap;min-height:44px}.fq-scr .fq-tb button.fz-on{background:#111;color:#fff}.fq-tb i{font-style:normal;background:#bd5103;color:#fff;padding:1px 7px 2px;margin-left:8px;font-size:12.5px}
.fq-df{display:flex;flex-wrap:wrap;gap:4px 20px;background:#111;color:#fff;padding:10px 16px;font-weight:700}.fq-df b{font-weight:900;color:#ffb27a}.fq-df span+span:before{content:"•";margin-right:12px;margin-left:-8px}
.fq-bt{display:flex;flex-wrap:wrap;gap:9px;margin-top:14px}.fq-scr .fq-bt button,.fq-scr .fq-rp button,.fq-scr .fq-op button{min-height:42px;padding:8px 15px;font-size:14px;text-align:left}.fq-rp{display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px solid #cfc4b4;margin-top:12px;padding-top:11px}.fq-rp b{font-weight:900;min-width:150px}
.fq-f{padding:0}.fq-f>summary{display:flex;justify-content:space-between;gap:12px;align-items:baseline;padding:11px 14px;cursor:pointer;list-style:none;min-height:46px}.fq-f>summary::-webkit-details-marker{display:none}.fq-f>summary b{font:600 23px/1.1 "EB Garamond",serif}.fq-f>summary b:before{content:"";display:inline-block;width:8px;height:8px;border:solid #111;border-width:0 2px 2px 0;transform:rotate(-45deg);margin:0 11px 4px 1px}.fq-f[open]>summary b:before{transform:rotate(45deg);margin-bottom:6px}.fq-f>summary span{font-weight:700}
.fq-r{display:grid;grid-template-columns:minmax(0,1.25fr) 112px 98px minmax(0,2.3fr) 216px;gap:4px 16px;padding:10px 14px 11px;border-top:1px solid #cfc4b4;align-items:center}.fq-r h3{font:600 21px/1.15 "EB Garamond",serif!important;margin:0 9px 0 0!important;display:inline-block}.fq-r small{display:block;font-size:13.5px}.fq-r .fz-c{display:grid;grid-template-columns:minmax(118px,auto) minmax(0,1fr);gap:4px 14px;align-items:center}.fq-r .fz-c b{font-weight:900}.fq-r .fz-d{display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap}.fq-r.fz-g-out h3{text-decoration:line-through;text-decoration-thickness:1.5px}.fq-r.fq-cap{border:0;font:900 13px/1.2 Lato,sans-serif;padding-block:9px;border-top:1px solid #111}.fq-cap+.fq-gp{border-top:1.5px solid #111}

.fq-ka{display:flex;flex-wrap:wrap;gap:2px 16px}.fq-r .fz-o:empty{display:none}.fq-r.fq-cap~.fq-r .fz-o{grid-column:3}.fq-r .fz-d .fq-in{width:138px;text-overflow:ellipsis}
.fq-lk .fz-od{display:flex;flex-wrap:wrap;gap:5px 7px;justify-content:flex-end}.fq-ag .fq-w3 h4{line-height:21px}
.fq-pl{font:700 17px/1.35 Lato,sans-serif;margin:5px 0 0}.fq-w3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px 28px;margin-top:12px}.fq-w3 h4{font:900 13px/1.2 Lato,sans-serif;margin:0 0 3px}.fq-w3 p,.fq-chg{margin:0}.fq-w3 ul{margin:0;padding:0 0 0 16px}.fq-chg{margin-top:11px}.fq-chg b{font-weight:900;margin-right:6px}
.fq-alt .fq-h2{margin:4px 0 9px;color:#111}.fq-ag{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.fq-ag.fz-n1{grid-template-columns:minmax(0,1fr)}.fq-ag.fz-n3{grid-template-columns:repeat(3,minmax(0,1fr))}.fq-a{background:#fff;border:1px solid #111;padding:12px 15px 14px}.fq-a[open]{display:flex;flex-direction:column}.fq-a summary{cursor:pointer;list-style:none}.fq-a summary::-webkit-details-marker{display:none}.fq-a h3{font:600 23px/1.12 "EB Garamond",serif!important;margin:0 0 3px!important}.fq-a summary p{margin:0;font-weight:700}.fq-ag .fq-w3{grid-template-columns:78px minmax(0,1fr);gap:7px 10px}.fq-ag .fq-w3>div{display:contents}.fq-a>button{margin-top:13px;min-height:42px;align-self:flex-start}
.fqp .fq-pa p span{font-size:12.5px}.fqp .fq-pl{font-size:14.5px;margin-top:2px}.fqp .fq-w3{margin-top:7px;gap:5px 20px;font-size:13px;line-height:1.34}.fqp .fq-chg{margin-top:6px;font-size:13px}.fq-pa{position:relative}.fqp .fq-t{font-size:12px;padding:2px 8px 3px}.fqp .fq-lk{line-height:1.28}.fqp .fq-lk header{gap:0 8px}.fqp .fq-lk header p{margin-top:0}.fqp .fq-lk .fz-y,.fqp .fq-lk .fz-n{padding-block:5px 6px}.fqp .fq-st>div{padding-block:7px 7px;gap:3px 9px}.fqp .fq-h2{margin:7px 0 4px}.fq-pa{border:1.5px solid #111;border-top:0;background:#fff;padding:6px 16px 7px;font-size:13px;line-height:1.35}.fq-pa>b{font-weight:900;position:absolute;left:16px;top:7px}.fq-pa p{margin:2px 0 0;padding-left:92px;display:grid;grid-template-columns:190px minmax(0,1fr);gap:10px}.fq-pa strong{font:600 16px/1.15 "EB Garamond",serif}
.fq-scr button.fz-q{border-color:transparent;background:none;text-decoration:underline}
.fq-stop{display:grid;grid-template-columns:150px auto minmax(0,1fr);gap:4px 18px;align-items:baseline;padding:8px 14px 9px;border-top:3px solid #bd5103;border-bottom:3px solid #bd5103;margin-bottom:-1px}.fq-stop b{font-weight:900}.fq-stop h3{font:600 21px/1.1 "EB Garamond",serif!important;color:#a84600;margin:0!important}.fq-stop p{margin:0}
.fq-bar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:0!important}.fq-bar .fq-box{display:flex;flex-wrap:wrap;gap:9px;align-items:center}.fq-bar b{font-weight:900;margin-right:4px}.fq-bar .fq-on{border:2px solid #bd5103}.fq-try{outline:3px solid #bd5103;outline-offset:6px}
.fq-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-items:start}.fq-i{border-top:1px solid #cfc4b4;padding:0 14px}.fq-i[open]{padding-bottom:12px;background:#fbf8f2}.fq-i>summary{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:1px 10px;align-items:baseline;padding:9px 0 10px;cursor:pointer;list-style:none}.fq-i>summary::-webkit-details-marker{display:none}.fq-i>summary span{font-weight:700;font-size:14px;text-align:right}.fq-i>summary small{grid-column:1/-1;margin-top:5px}.fq-i small{display:block;font-size:13.5px}.fq-i h3{font:600 21px/1.1 "EB Garamond",serif!important;margin:0!important}.fq-i h4{font:900 12.5px/1.2 Lato,sans-serif;margin:9px 0 0}.fq-i label{font:900 12.5px/1.2 Lato,sans-serif;display:grid;gap:4px}.fq-dl{margin-bottom:8px}.fq-lb{display:grid;grid-template-columns:1fr 1fr;border-top:1.5px solid #111;margin-top:auto}.fq-scr .fq-lb button{border:0;min-height:44px}.fq-scr .fq-lb button+button{border-left:1.5px solid #111}.fq-scr .fq-lb button:hover{background:#f3ead9}.fq-ih{display:flex;justify-content:space-between;align-items:center}.fq-ih h3{font:600 21px/1.1 "EB Garamond",serif!important;margin:0!important}.fq-scr button.fz-x{border-color:transparent;font-size:19px;padding:2px 9px;line-height:1}.fq-pm{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}.fq-ic{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:8px 0 7px}.fq-i>.fq-in{width:100%}.fq-i>.fq-lc{margin:6px 0 0}.fq-ad{padding:10px 14px 13px;border-top:1px solid #cfc4b4}.fq-bad,.fq-bad b{color:#b00012}
.fq-mn{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px 22px}.fq-mn small{display:block;font-weight:700;font-size:13.5px}.fq-mn b{font:600 24px/1.2 "EB Garamond",serif}.fq-mn span{font:600 24px/1.2 "EB Garamond",serif;display:flex;gap:3px;align-items:center}.fq-mn input{width:104px;font:600 22px/1 "EB Garamond",serif!important;padding:4px 8px!important;border-color:#111!important}
.fq-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr);gap:14px;align-items:start}.fq-scr .fq-2 h2{font-size:27px;margin-bottom:9px}.fq-g{display:grid;grid-template-columns:26px minmax(0,1fr) 42px 42px;gap:8px;align-items:center;border-top:1px solid #cfc4b4;padding:9px 0}.fq-g h3,.fq-v h3{font:600 20px/1.12 "EB Garamond",serif!important;margin:0!important}.fq-g button{min-height:40px;padding:0}.fq-g.fz-ex{grid-template-columns:minmax(0,1fr) 42px;padding-left:34px}.fq-box .fq-g+.fq-ad{padding:10px 0 0}
.fq-tr h3{font:700 15.5px/1.35 Lato,sans-serif!important;margin:18px 0 8px!important}.fq-tr h2+h3{margin-top:0!important}.fq-op{display:flex;flex-wrap:wrap;gap:8px}.fq-sg{border:1.5px solid #111}.fq-sg .fz-h,.fq-scr .fq-sg button{display:grid;grid-template-columns:150px minmax(0,1fr) minmax(0,1.5fr);gap:12px;width:100%;text-align:left;padding:10px 12px}.fq-sg .fz-h{font:900 12.5px/1.25 Lato,sans-serif;padding-block:8px;border-bottom:1.5px solid #111}.fq-scr .fq-sg button{border:0;font:400 15px/1.35 Lato,sans-serif}.fq-scr .fq-sg button+button{border-top:1px solid #cfc4b4}.fq-sg button b{font-weight:900}.fq-scr .fq-sg button.fz-on{background:#111;color:#fff}.fq-dt{display:flex;gap:10px;align-items:center;font-weight:700;margin-top:9px}
.fq-res{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 18px;align-items:baseline;border-top:3px solid #bd5103;margin-top:20px;padding-top:10px;font-weight:900}.fq-res b{font:600 27px/1.1 "EB Garamond",serif;color:#a84600}
.fq-v{display:grid;grid-template-columns:26px minmax(0,1fr) auto;gap:6px 10px;border-top:1px solid #cfc4b4;padding:12px 0}.fq-v p{margin:4px 0 6px}.fq-v .fq-tg{white-space:normal;line-height:1.25;margin-bottom:4px}.fq-is{border-top:1px solid #cfc4b4;padding:12px 0;display:flex;gap:10px 18px;justify-content:space-between;align-items:center}.fq-is p{margin:0}.fq-is button{flex:none;min-height:42px}
.fq-2.fz-even{grid-template-columns:repeat(2,minmax(0,1fr))}
@media(max-width:1000px){.fq-r.fq-cap~.fq-r .fz-o{grid-column:auto}.fq-st{grid-template-columns:repeat(2,minmax(0,1fr))}.fq-st>div:nth-child(3){border-left:0}.fq-st>div:nth-child(n+3){border-top:1.5px solid #111}.fqp .fq-st>div:nth-child(3){border-left:1.5px solid #111}.fqp .fq-st>div:nth-child(n+3){border-top:0}.fq-r{grid-template-columns:minmax(0,1fr) auto auto}.fq-r .fz-c,.fq-r .fz-d{grid-column:1/-1;justify-content:flex-start}.fq-r.fq-cap{display:none}.fq-ag.fz-n3{grid-template-columns:repeat(2,minmax(0,1fr))}.fq-3{grid-template-columns:repeat(2,minmax(0,1fr))}.fq-2{grid-template-columns:minmax(0,1fr)!important}}
@media(max-width:760px){.fq-scr .fq-tb button{padding-inline:8px;font-size:14px}.fq-tb{gap:0;justify-content:space-between}.fq-scr button.fz-q{min-height:44px}.fq-scr .fq-mt{flex-direction:column}.fq-scr .fq-md{text-align:left}.fq-scr .fq-md .fq-fe{display:inline-block;margin-left:12px}.fq-scr .fq-mv{padding:12px 14px 14px}.fq-scr .fq-mv h2{font-size:30px}.fq-scr .fq-mw,.fq-scr .fq-two,.fq-bar,.fq-3{grid-template-columns:minmax(0,1fr)}.fq-scr .fq-st{grid-template-columns:minmax(0,1fr)}.fq-scr .fq-st>div{border-left:0;border-top:1.5px solid #111}.fq-scr .fq-st>div:first-child{border-top:0}.fq-scr .fq-st h3{min-height:0}.fq-scr .fq-bt button{flex:1 1 100%}.fq-rp b{flex:1 1 100%}.fq-r{padding-block:12px;gap:7px 10px}.fq-r .fz-c{gap:5px 10px;grid-template-columns:auto minmax(0,1fr)}.fq-scr .fq-w3,.fq-scr .fq-ag{grid-template-columns:minmax(0,1fr)}.fq-scr .fq-ag .fq-w3{grid-template-columns:78px minmax(0,1fr)}.fq-a>button{width:100%;min-height:44px!important}.fq-a summary h3:after{content:"";float:right;width:8px;height:8px;border:solid #111;border-width:0 2px 2px 0;transform:rotate(45deg);margin:6px 3px 0 10px}.fq-a[open] summary h3:after{transform:rotate(225deg);margin-top:10px}.fq-scr .fq-r .fz-d button,.fq-scr .fq-pm button,.fq-scr .fq-rp button{min-height:44px;min-width:64px}.fq-stop{grid-template-columns:minmax(0,1fr)}.fq-mn{grid-template-columns:repeat(2,minmax(0,1fr))}.fq-sg .fz-h{display:none}.fq-scr .fq-sg button{grid-template-columns:minmax(0,1fr);gap:3px}.fq-sg span:before{content:attr(data-l) ": ";font-weight:700}.fq-v{grid-template-columns:26px minmax(0,1fr)}.fq-v>.fq-t{grid-column:2}.fq-is{flex-direction:column;align-items:flex-start}.fq-scr .fq-in{min-height:44px;font-size:16px}.fq-op button{flex:1 1 100%}.fq-scr button.fz-x{min-width:44px;min-height:44px}.fq-scr .fq-g button{min-height:44px}}

.fq-r .fz-c,.fq-r .fz-d{grid-row:auto}@media(min-width:1001px){.fq-r .fz-c{grid-column:4}.fq-r .fz-d{grid-column:5}}
.fq-v>.fq-t{align-self:start;justify-self:start}
.fq-scr .fq-pr h3,.fqp .fq-pr h3{color:#fff!important}
@media(max-width:760px){.fp-hd.ph{grid-template-columns:repeat(2,minmax(0,1fr))}.fp-hd.ph .fp-in,.fp-hd .fp-in{min-height:44px;font-size:16px}.fq-scr .fq-in{min-height:44px;font-size:16px}.fq-scr button{min-height:44px}.fq-scr .fq-bar .fq-in,.fq-scr .fq-ad .fq-in{width:100%}.fq-scr .fq-r .d .fq-in{width:100%}.fq-scr .fq-tb{overflow-x:auto}}
@media(min-width:761px) and (max-width:1100px){.fp-hd.ph{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
  function addCss(){if(document.getElementById('fqCss'))return;const s=document.createElement('style');s.id='fqCss';s.textContent=css;document.head.appendChild(s)}
  addCss();
  if(window.GroveGo&&GroveGo.view)GroveGo.view('fest','festpath',()=>({tab}),o=>{({tab=tab}=o)});
  window.GroveFestPath={
    html(){addCss();clearC();return screen()},print,
    undoBtn(){const h=window.GroveShell&&GroveShell.handle&&GroveShell.handle();const can=!!(h&&h.canUndo&&h.canUndo());return ro()?'':`<button type="button" class="fp-btn" data-s="undo"${can?'':' disabled'}>Undo</button>`},
    saveSel(){clearC();const {q}=cx();return `<label class="fp-f"><span>First Screening Saved For</span>${sel('save',[['all','Any First Choice'],...q.dreams.map(k=>[k,nm(k)])],q.save,'First screening saved for')}</label>`},
    tab(t){tab=t;GroveFest.view('Path')},
    _engine:engine,_cx:()=>{clearC();return cx()},_page:pageHTML,_act:s=>{const f=act(s);redraw(f);return f},_pick:(s,v)=>{const f=pickd(s,v);redraw(f);return f},_st:()=>({tab,wi,rule}),_force(q){FQ=q;clearC()}};
})();
