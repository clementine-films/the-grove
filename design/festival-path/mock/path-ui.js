/* Festival Path: the screen and the print. The logic is in path-logic.js. */
{const P=PQ,F=FEST,{md,mdy}=P;
 const PLANS=[P.base('Indie Darling First',['d','o','m']),P.base('Oscar First',['o','d','m'])];
 let cur=0,tab='path',undo=[],wi=null,rule=null,before=null;const open={};
 const phone=()=>innerWidth<760;
 const nm=k=>k==='saa'?SAA.n:F[k].n,lc='<i class="q-lc">Last Cycle</i>';
 const plan=()=>PLANS[cur];
 const trial=()=>{const p=P.clone(plan());if(!wi||!wi.v)return p;if(wi.k==='in')return P.set(p,wi.v,'yes');if(wi.k==='no')return P.set(p,wi.v,'no');if(wi.k==='drop'){for(const l of ['dreams','regs','later'])p[l]=p[l].filter(x=>x!==wi.v);if(p.save===wi.v)p.save='all';return p}p.film[wi.k]=wi.k==='rt'?+wi.v:wi.v;return p};
 const btn=(s,t,c,al)=>`<button type="button" data-s="${s}" class="${c||''}"${al?` aria-label="${e(al)}"`:''}>${e(t)}</button>`;
 const sel=(s,O,v,al)=>`<select class="fin" data-s="${s}" aria-label="${e(al)}">${O.map(([a,b])=>`<option value="${a}"${String(a)===String(v)?' selected':''}>${e(b)}</option>`).join('')}</select>`;
 const kindH=k=>`<b class="q-kd">${P.kind(k)}</b>`,CL={'Long Shot':'l3','Possible':'l2','Likely':'l1'},tagT=(t,c)=>`<em class="t ${c}">${t}</em>`,oddsH=(p,k)=>p.tag[k]?tagT(p.tag[k],CL[p.tag[k]]):'',procH=(p,k)=>tagT(...P.stage(p,k)),GT={met:['Met','p4'],open:['Open','p1'],shut:['Closed','p8']};
 const rateH=k=>{const r=(k==='saa'?SAA:F[k]).rate;return r?`${r[0]} ${r[2]} Rate, ${r[3]}`:'No Rate Published'};
 const ansH=(p,k)=>{const f=P.fest(p,k);return f.an?`${e(f.an)}${/\d/.test(f.an)?', ':' '}${f.ad.slice(0,4)}${f.alc?lc:''}`:'Answer Date Not Posted'};
 const dueH=(p,k)=>{if((p.inv||{})[k])return 'Invitation';if(p.sent[k]||p.res[k])return p.paid[k]?`Paid ${p.paid[k]}`:'Fee Not Posted';const d=P.dlOf(p,k);return d?`Due ${mdy(d[0])} • ${d[1]||'Fee Not Posted'}${F[k].dlc?lc:''}`:'No Deadline Left'};
 const scrH=k=>`Screens ${P.span(F[k])}${F[k].slc?lc:''}`;
 const ul=L=>L.length>1?`<ul>${L.map(x=>`<li>${e(x)}</li>`).join('')}</ul>`:`<p>${e(L[0]||'')}</p>`;
 /* ---- pieces the screen and the print share */
 const pw=x=>`<div class="q-w3"><div><h4>Wins</h4>${ul(x.wins)}</div><div><h4>Costs</h4>${ul(x.costs)}</div><div><h4>First Step</h4><p>${e(x.first)}</p></div></div>`;
 const moveH=(p,m,b)=>`<section class="q-mv"><div class="q-mt"><div><small>Next Move${m.type==='yes'?` for ${e(nm(m.k))}`:''}</small><h2>${e(m.h)}</h2>${m.play?`<p class="q-pl">${e(m.play)}</p>`:''}</div>${m.date||m.fee?`<div class="q-md">${m.date?`<b>${e(m.date)}</b>${m.lc?lc:''}`:''}${m.fee?`<b class="q-fe">${e(m.fee)}</b>`:''}</div>`:''}</div>${m.play?pw(m)+(m.change?`<p class="q-chg"><b>What Would Change It</b> ${e(m.change)}</p>`:''):`<div class="q-mw"><div><h4>Why</h4>${ul(m.why)}</div>${m.change?`<div><h4>What Would Change It</h4><p>${e(m.change)}</p></div>`:''}</div>`}${b||''}</section>`;
 const altsOf=(p,m)=>m.type==='yes'?m.alt.map(a=>({...a,s:`pl-${a.id}_${m.k}`,b:'Choose This Play'})):P.other(p,m).map(a=>({...a,s:`al-${a.id}_${a.k}`}));
 const altsH=(p,m)=>{const L=altsOf(p,m);return L.length?`<section class="q-alt"><h2 class="q-h2">Other Plays</h2><div class="q-ag n${L.length}">${L.map(a=>{const id='alt_'+a.id;return `<details class="q-a" data-f="${id}"${(id in open?open[id]:!phone())?' open':''}><summary><h3>${e(a.h)}</h3><p>${e(a.play)}</p></summary>${pw(a)}${wi&&wi.v?'':btn(a.s,a.b,'',`${a.b}: ${a.h}`)}</details>`}).join('')}</div></section>`:''};
 const standH=p=>{const G=P.goals(p),L=P.premLeft(p),sv=P.saving(p);return `<section class="q-st">${p.goals.map((g,i)=>`<div class="${G[g].s}"><b class="q-no">${i+1}</b><h3>${GN[g]}</h3>${tagT(...GT[G[g].s])}<p>${e(G[g].t)}</p></div>`).join('')}<div class="q-pr"><h3>Premieres Left</h3><strong>${L.length?e(L.join(', ')):'None'}</strong>${sv?`<p>Stop saving the world premiere <b>${mdy(P.stop(p))}</b></p>`:''}</div></section>`};
 const lookH=(p,k,b)=>{const L=P.look(p,k);return `<article class="q-lk"><header><h3>${e(nm(k))}</h3><div class="od">${oddsH(p,k)}${procH(p,k)}</div><p class="q-ka">${kindH(k)}<b>Answers ${ansH(p,k)}</b></p><p>${dueH(p,k)}</p><p class="sc">${scrH(k)}</p></header><div class="y"><h4>If Accepted</h4><h5>${e(L.yes.h)}</h5>${ul(L.yes.w)}<p class="q-th"><b>Then</b> ${e(L.yes.then)}</p></div><div class="n"><h4>If Rejected</h4><h5>${e(L.no.h)}</h5>${ul(L.no.w)}</div>${b||''}</article>`};
 /* ---- print, one page */
 D.path=()=>{const p=plan(),m=P.move(p),N=P.nextTwo(p),A=altsOf(p,m);
  return {run:'Festival Path',b:[{h:hd('Festival Path',FILM,`<b>${e(p.n)}</b>${p.save==='all'?'':`First Screening Saved for ${e(nm(p.save))}`}`)},{h:moveH(p,m)},...(A.length?[{h:`<div class="q-pa"><b>Other Plays</b>${A.map(a=>`<p><strong>${e(a.h)}</strong><span>${e(a.play)}</span></p>`).join('')}</div>`}]:[]),{h:`<h2 class="q-h2">Where You Stand</h2>`},{h:standH(p)},...(N.length?[{h:`<h2 class="q-h2">${N.length>1?'The Next Two Answers':'The Last Answer'}</h2>`},{h:`<div class="q-two">${N.map(k=>lookH(p,k)).join('')}</div>`}]:[])]}};
 /* ---- screen */
 const actions=(p,m)=>{if(wi&&wi.v)return '';const k=m.k,B=[];let R='';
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
  return (B.length?`<div class="q-bt">${B.join('')}</div>`:'')+R};
 const pathTab=p=>{const m=P.move(p),N=P.nextTwo(p),on=!!(wi&&wi.v),d=on?P.diff(plan(),p):before?P.diff(before,p):[];
  const all=P.main(p).slice().sort((a,b)=>P.fest(p,a).ad.localeCompare(P.fest(p,b).ad)),st=P.stop(p),G=P.goals(p),sv=G.d.s==='open'&&!P.acc(p).length;
  const CAP='<div class="q-r q-cap"><span>Festival</span><span>Kind</span><span>Chances</span><span>Process</span><span></span></div>';
  const row=(k,g)=>{const s=p.res[k],x=P.shut(p,k),w=P.weak(p,k),L=P.prem(p,k),d=P.dlOf(p,k),f=F[k];
   const act=s==='yes'?'<b class="do">Reply Needed</b>':g==='move'?`<b class="do">${d?`Submit by ${mdy(d[0])}`:'No Deadline Left'}</b>${f.dlc?lc:''}<small>${d&&d[1]||'Fee Not Posted'}</small>`:g==='wait'?`<b>${f.an?'Answers ':''}${ansH(p,k)}</b>`:g==='scr'?`<b>${P.span(f)}</b>${f.slc?lc:''}<small>${L?`${L} Premiere`:'No Premiere'}</small>`:!s&&x?`<small>${e(x)}</small>`:'';
   const sub=!s&&!x&&w?`<small>Harder: ${e(w)}</small>`:'';
   const pz=p.prize[k],B=on?'':s==='in'?sel('pz_'+k,[['','Prize'],...(P.prizeOK(p,k)?[['won','Won Prize (Awards Qualifying)']]:[]),['other','Won Prize'],['lost','No Prize']],pz||'',`Prize at ${nm(k)}`)+btn('clr_'+k,'Clear','q',`Clear ${nm(k)}’s answer`):s==='pass'?btn('clr_'+k,'Clear','q',`Clear ${nm(k)}’s answer`):x&&!s?'':btn('yes_'+k,'Accepted',s==='yes'?'on':'',`${nm(k)} accepted the film`)+btn('no_'+k,'Rejected',s==='no'?'on':'',`${nm(k)} rejected the film`);
   return `<div class="q-r g-${g}"><div class="b"><h3>${e(nm(k))}</h3>${p.rules[k]?'<em class="q-tg">Rule Changed</em>':''}<small>${P.listOf(p,k)}</small></div><div class="k">${kindH(k)}</div><div class="o">${oddsH(p,k)}</div><div class="c">${procH(p,k)}<div>${act}${sub}</div></div><div class="d">${B}</div></div>`};
  const line=`<div class="q-stop"><b>${mdy(st)}</b><h3>Stop Saving the World Premiere</h3><p>The first festival to say yes gets it.</p></div>`;
  let rows=CAP;const due=k=>p.res[k]==='yes'?'0':(P.dlOf(p,k)||['9'])[0];
  [['move','Your Move'],['wait','Waiting to Hear'],['scr','Screening'],['out','Out']].forEach(([g,t])=>{const X=all.filter(k=>P.group(p,k)===g);if(g==='move')X.sort((a,b)=>due(a).localeCompare(due(b)));if(g==='scr')X.sort((a,b)=>F[a].sc.localeCompare(F[b].sc));if(!X.length)return;rows+=`<h4 class="q-gp"><span>${t}</span><i>${X.length}</i></h4>`;let put=!(g==='wait'&&sv&&st);X.forEach(k=>{if(!put&&P.fest(p,k).ad>=st){rows+=line;put=1}rows+=row(k,g)});if(!put)rows+=line});
  if(p.film.student&&p.saa){rows+=`<h4 class="q-gp"><span>Award</span></h4><div class="q-r"><div class="b"><h3>${SAA.n}</h3><small>Free</small></div><div class="k"></div><div class="o"></div><div class="c">${p.saa==='won'?tagT('Won Medal','p5'):p.saa==='lost'?tagT('No Medal','p6'):tagT('Submitted','p1')}<div><b>August 2027</b>${lc}<small>${rateH('saa')}</small></div></div><div class="d">${on?'':btn('saa_won','Medal',p.saa==='won'?'on':'')+btn('saa_lost','No Medal',p.saa==='lost'?'on':'')}</div></div>`}
  return `${d.length?`<div class="q-df" role="status"><b>What Changed</b>${d.map(x=>`<span>${e(x)}</span>`).join('')}</div>`:''}${moveH(p,m,actions(p,m))}${altsH(p,m)}${standH(p)}
   ${N.length?`<div class="q-two">${N.map(k=>lookH(p,k,on?'':`<div class="q-lb">${btn('yes_'+k,'Accepted','',`${nm(k)} accepted the film`)}${btn('no_'+k,'Rejected','',`${nm(k)} rejected the film`)}</div>`)).join('')}</div>`:''}
   ${fold('all','Every Festival',`${all.filter(k=>!p.res[k]&&!P.shut(p,k)).length} Still to Answer`,`<div class="q-all">${rows}</div>`,false)}`};
 const fold=(id,t,n,b,d)=>`<details class="sbox q-f" data-f="${id}"${(id in open?open[id]:d)?' open':''}><summary><b>${e(t)}</b><span>${e(n)}</span></summary>${b}</details>`;
 const listTab=p=>{const M=P.money(p),all=Object.keys(F),used=[...p.dreams,...p.regs,...p.later],free=all.filter(k=>!used.includes(k)).sort((a,b)=>nm(a).localeCompare(nm(b)));
  const it=(k,l)=>{const L=P.dls(p,k),f=F[k],d=P.dlOf(p,k)||L[0],x=P.shut(p,k,[]);const id='i_'+k,mk=(p.prem[k]||[]);return `<details class="q-i" data-f="${id}"${open[id]?' open':''}><summary><h3>${e(nm(k))}</h3><span>${p.sent[k]||(p.inv||{})[k]?(p.paid[k]||''):d?`${md(d[0])} • ${d[1]||'Fee Not Posted'}${f.dlc?lc:''}`:''}</span><small class="kp">${procH(p,k)}${oddsH(p,k)}${kindH(k)}</small>${x?`<small class="q-bad">${e(x)}</small>`:''}</summary>
    <small>${rateH(k)}</small>${l==='dreams'?`<h4>Premieres That Count</h4><div class="q-pm" role="group" aria-label="Premieres that count at ${e(nm(k))}">${P.canGet(k).map((v,i)=>btn(`pm${i}_${k}`,v,mk.includes(v)?'on':'',`${v} premiere at ${nm(k)} counts`)).join('')}</div>`:''}
    <div class="q-ic"><label>Your Choice${sel('mv_'+k,[['dreams','First Choice'],['regs','Second Choice'],['later','Later']],l,`Your choice for ${nm(k)}`)}</label><label>Chances${sel('tg_'+k,[['','Not Set'],['Long Shot','Long Shot'],['Possible','Possible'],['Likely','Likely']],p.tag[k]||'',`Chances at ${nm(k)}`)}</label></div>
    ${L.length>1&&!p.sent[k]?`<label class="q-dl">Deadline${sel('dl_'+k,L.map(z=>[z[0],`${md(z[0])} • ${z[1]||'Fee Not Posted'}`]),d&&d[0],`Deadline for ${nm(k)}`)}</label>`:''}
    ${f.stu&&!p.sent[k]?`<div class="q-pm">${btn('stu_'+k,'Student Fee',p.stu[k]?'on':'')}${btn('gen_'+k,'General Fee',p.stu[k]?'':'on')}</div>`:''}
    ${btn('rm_'+k,'Take Off the List','q',`Take off ${nm(k)}`)}</details>`};
  const col=(l,t,n)=>fold('l_'+l,t,n,`${p[l].map(k=>it(k,l)).join('')}<div class="q-ad">${sel('add_'+l,[['','+ Festival'],...free.map(k=>[k,nm(k)])],'',`Add a festival to ${t}`)}</div>`,!phone()||l==='dreams');
  const oth=M.other.length?`, ${P.and(M.other)}`:'';
  return `<div class="sbox q-mn"><div><small>Festival Fees in the Budget</small><b>$${p.budget}</b></div><div><small>First and Second Choices</small><b>$${M.fees}${e(oth)}</b>${M.none?`<small>${M.none} Not Posted</small>`:''}</div><label><small>Held Back for Later</small><span>$<input class="fin" type="number" min="0" max="${p.budget}" step="10" inputmode="numeric" data-s="hold" value="${p.hold}" aria-label="Money held back for Later"></span></label><div class="${M.left<0?'q-bad':''}"><small>${M.left<0?'Over By':'Left'}</small><b>$${Math.abs(M.left)}</b></div></div>
   <div class="q-3">${col('dreams','First Choice',`${p.dreams.length} of 5`)}${col('regs','Second Choice',`${p.regs.length}`)}${col('later','Later',`$${M.held} Held Back`)}</div>`};
 const setTab=p=>{const q=P.Q(p),S=P.strategies(p),cust=/^\d/.test(q.q2);
  const opt=(id,O,v)=>`<div class="q-op">${O.map(([a,t])=>btn(`${id}_${a}`,t,v===a?'on':'')).join('')}</div>`;
  return `<div class="q-2"><section class="sbox"><h2>Goals</h2>${p.goals.map((g,i)=>`<div class="q-g"><b class="q-no">${i+1}</b><h3>${GN[g]}</h3>${btn('up'+g+'_g','↑',i?'':'dis',`Move ${GN[g]} up`)}${btn('dn'+g+'_g','↓',i<2?'':'dis',`Move ${GN[g]} down`)}</div>`).join('')}${p.extra.map(x=>`<div class="q-g ex"><h3>${x}</h3>${btn('xg_'+EXTRA.indexOf(x),'×','x',`Take off ${x}`)}</div>`).join('')}${p.extra.length<4?`<div class="q-ad">${sel('goal',[['','+ Goal'],...EXTRA.filter(x=>!p.extra.includes(x)).map(x=>[x,x])],'','Add a goal')}</div>`:''}</section>
   <section class="sbox q-tr"><h2>Trade-Offs</h2>
    <h3>A qualifying second choice says yes before your first choices answer. What’s your play?</h3>${opt('q1',[['split','Split the Premiere'],['exit','Accept With an Exit'],['bet','Bet on a First Choice'],['oscar','Go All In on the Oscars']],q.q1)}
    <h3>How long would you wait with nothing screened?</h3><div class="q-sg" role="group" aria-label="How long would you wait"><div class="h"><span>Save It Until</span><span>First Choices That Could Premiere It</span><span>If Every First Choice Says No</span></div>${S.map(s=>`<button type="button" data-s="q2_${s.id}" class="${q.q2===s.id?'on':''}" aria-pressed="${q.q2===s.id}"><b>${mdy(s.v)}</b><span data-l="First Choices That Could Premiere It">${s.prot.length} of ${P.saver(p).length}</span><span data-l="If Every First Choice Says No">${s.take.length?`${s.q} qualifying ${s.q===1?'festival':'festivals'} left, from ${new Date(F[s.first].sc+'T12:00').toLocaleDateString('en-US',{month:'long'})}`:'Nothing screens in 2027'}</span></button>`).join('')}</div>
    <label class="q-dt">Another Date<input class="fin" type="date" data-s="q2d" value="${cust?q.q2:''}" aria-label="Another date"></label>
    <h3>One first choice says yes, but accepting hurts another that hasn’t answered. What’s your play?</h3>${opt('q3',[['take','Take It'],['exit','Accept With an Exit'],['bet','Bet on the Other']],q.q3)}
    <div class="q-res"><span>Stop Saving the World Premiere</span><b>${P.stop(p)?mdy(P.stop(p)):'Not Set'}</b></div></section></div>`};
 const testTab=p=>{const T=P.test(p),V={can:'Can Meet It',long:'Long Odds',cant:'Can’t Meet It'};
  return `<div class="q-2 even"><section class="sbox"><h2>Can This List Meet Your Goals?</h2>${p.goals.map((g,i)=>{const x=T.G.find(z=>z.g===g);return `<div class="q-v ${x.v}"><b class="q-no">${i+1}</b><div><h3>${GN[g]}</h3><p>${e(x.t)}</p>${x.kind?`<em class="q-tg">${x.kind}</em>`:''}${g==='o'&&p.film.student?`<em class="q-tg">Student Academy Award: ${rateH('saa')}</em>`:''}</div>${tagT(V[x.v],x.v==='can'?'p4':x.v==='long'?'p1':'p8')}</div>`}).join('')}</section>
   <section class="sbox"><h2>${T.I.some(i=>i.hard)?'Before You Pay':T.I.length?'Plan For':'Nothing to Fix'}</h2>${T.I.map(i=>`<div class="q-is${i.hard?' hard':''}"><p>${e(i.t)}</p>${i.a?btn(i.a,i.l,'o'):''}</div>`).join('')}</section></div>`};
 const bar=p0=>{const KIND=[['in','You Get Into'],['no','You Don’t Get Into'],['drop','You Drop'],['lock','Picture Lock Is'],['rt','Runtime Is'],['online','It Goes Online']],on=!!(wi&&wi.v),k=wi?wi.k:'in',L=P.main(p0).filter(x=>!p0.res[x]&&!P.shut(p0,x));
  const v=['in','no','drop'].includes(k)?sel('wv',[['','Choose a Festival'],...L.map(x=>[x,nm(x)])],wi?wi.v:'','What if festival'):k==='rt'?`<input class="fin" type="number" min="1" max="60" data-s="wv" aria-label="Minutes" placeholder="Minutes" value="${wi.v||''}">`:`<input class="fin" type="date" data-s="wv" aria-label="What if date" value="${wi.v||p0.film[k]}">`;
  const used=P.main(p0),inv=Object.keys(F).filter(x=>!used.includes(x)&&F[x].ad>P.now(p0));
  return `<div class="q-bar"><div class="sbox${on?' q-on':''}"><b>What If</b>${sel('wk',KIND,k,'What if')}${v}${on?btn('keep','Keep It','o')+btn('disc','Discard'):''}</div>
   <div class="sbox"><b>Surprises</b>${sel('inv',[['','+ Invitation'],...inv.map(x=>[x,nm(x)])],'','Add an invitation')}${rule?`${sel('rk',L.map(x=>[x,nm(x)]),rule.k,'Festival that changed a rule')}${sel('rt',[['world','Needs the World Premiere'],['online','Can’t Be Online First'],['prize','Prize No Longer Qualifies'],['date','Answers On']],rule.t,'What changed')}${rule.t==='date'?`<input class="fin" type="date" data-s="rv" aria-label="New answer date" value="${rule.v||P.fest(p0,rule.k).ad}">`:''}${btn('rok','Save Change','o')}${btn('rno','Cancel')}`:btn('rule','+ Rule Change')}</div></div>`};
 window.scrHTML=()=>{const p0=plan(),p=trial(),T=P.test(p0),n=T.I.filter(i=>i.hard).length,on=!!(wi&&wi.v);
  return `<div class="scr q-scr"><div class="k-sh1"><h1>Festival Path</h1>${btn('undo','Undo',undo.length?'':'dis')}</div>
   <div class="sbox hd2"><label>Plan${sel('plan',PLANS.map((q,i)=>[i,q.n]),cur,'Plan')}</label>${btn('new','+ Plan')}<label>First Screening Saved For${sel('save',[['all','Any First Choice'],...p0.dreams.map(k=>[k,nm(k)])],p0.save,'First screening saved for')}</label><label>Picture Lock<b class="fx">${mdy(p.film.lock)}</b></label><label>Planned Online Release<b class="fx">${mdy(p.film.online)}</b></label></div>
   <div class="q-tb" role="tablist">${[['path','Path'],['list','List'],['set','Goals and Trade-Offs'],['test','List Test']].map(([k,t])=>`<button type="button" role="tab" aria-selected="${tab===k}" data-s="tab_${k}" class="${tab===k?'on':''}">${t}${k==='test'&&n?`<i>${n}</i>`:''}</button>`).join('')}</div>
   ${tab==='path'?`<div class="q-pth${on?' q-try':''}">${pathTab(p)}</div>${bar(p0)}`:tab==='list'?listTab(p0):tab==='set'?setTab(p0):testTab(p0)}</div>`};
 const save=()=>{undo.push(JSON.stringify([PLANS,cur]));if(undo.length>60)undo.shift()};
 /* time moves on when an answer comes in: what was due before it counts as submitted */
 const settle=P.settle;
 const put=p=>{PLANS[cur]=settle(p)};
 const act=(s)=>{const p=plan(),i=s.indexOf('_'),a=i<0?s:s.slice(0,i),k=i<0?'':s.slice(i+1);
  if(s==='undo'){if(!undo.length)return '';const [L,c]=JSON.parse(undo.pop());PLANS.splice(0,PLANS.length,...L);cur=c;wi=rule=before=null;return s}
  if(a==='tab'){tab=k;return s}
  if(s==='disc'){wi=null;return 'wk'}if(s==='rule'){rule={k:P.main(p).find(x=>!p.res[x]&&!P.shut(p,x)),t:'world',v:''};if(!rule.k)rule=null;return 'rk'}if(s==='rno'){rule=null;return 'rule'}
  save();const q=P.clone(p);
  if(s==='keep'){const t=trial();before=p;wi=null;put(t);return 'wk'}
  if(s==='rok'){q.rules[rule.k]={t:rule.t,v:rule.v||P.fest(p,rule.k).ad};q.lastK='';before=p;rule=null;put(q);return 'rule'}
  if(s==='new'){q.n=`Plan ${PLANS.length+1}`;PLANS.push(q);cur=PLANS.length-1;before=null;return 'plan'}
  const setR=v=>{before=p;put(P.set(q,k,v))};
  if(['yes','no','in','pass'].includes(a)){if(p.res[k]===a&&(a==='yes'||a==='no')){delete q.res[k];q.lastK='';before=null;put(q)}else setR(a);return s}
  if(a==='clr'){delete q.res[k];delete q.prize[k];delete q.ask[k];q.lastK='';before=null;put(q);return 'yes_'+k}
  if(a.startsWith('pl-')){const id=a.slice(3),D=P.decide(p,k);before=null;
   if(id==='exit'){q.ask[k]={f:D.ask,exit:'asked'};put(q);return 'ex1_'+k}
   if(id==='trade'){q.ask[k]={f:D.ask,trade:'asked'};put(q);return 'tr1_'+k}
   if(id==='oscar'){q.goals=['o',...q.goals.filter(g=>g!=='o')];q.q1='oscar'}
   before=p;put(P.set(q,k,['bet','keep','other','gone'].includes(id)?'pass':'in'));return s}
  if(/^(ex|tr)[01]$/.test(a)){const o={...(q.ask[k]||{})};o[a[0]==='e'?'exit':'trade']=a[2]==='1'?'yes':'no';q.ask[k]=o;before=null;put(q);return s}
  if(a.startsWith('al-')){const id=a.slice(3),off=x=>{for(const l of ['dreams','regs','later'])q[l]=q[l].filter(z=>z!==x)};before=null;
   if(id==='fit'||id==='skip'){q.save=k;if(id==='skip')q.q2='c'}
   if(id==='swap'){const T=P.other(p,P.move(p)).find(x=>x.id==='swap');off(k);q.later.push(k);if(q.save===k)q.save='all';T.two.forEach(x=>q.regs.push(x))}
   if(id==='money'||id==='gap'){off(k);q.regs.push(k)}
   if(id==='cut'){undo.pop();wi={k:'rt',v:''};return 'wv'}
   if(id==='laurel'){undo.pop();return 'inv'}
   if(id==='camp')q.camp=1;
   if(id==='stop'){q.nosub=1;[...q.dreams,...q.regs].filter(x=>!q.sent[x]&&!q.res[x]).forEach(x=>{off(x);q.later.push(x)});if(!q.dreams.includes(q.save))q.save='all'}
   put(q);return s}
  if(a==='sent'){q.sent[k]=1;q.paid[k]=(P.dlOf(p,k)||[])[1]||'';before=null;put(q);const n=P.move(q);return n.type==='submit'?(n.k==='saa'?'saa_sent':'sent_'+n.k):s}
  if(a==='won'||a==='lost'||a==='other'){if(q.prize[k]===a)delete q.prize[k];else q.prize[k]=a;q.lastK=k;q.lastS=a==='other'?'lost':a;before=p;put(q);return s}
  if(a==='saa'){q.saa=q.saa===k&&k!=='sent'?'sent':k;q.lastK='';before=p;put(q);return s}
  if(a==='addr'||a==='up'&&F[k]){for(const l of ['dreams','regs','later'])q[l]=q[l].filter(x=>x!==k);(a==='up'&&q.dreams.length<5?q.dreams:q.regs).push(k);if(q.dreams.includes(k)&&!q.prem[k])q.prem[k]=['World'];before=null;put(q);return s}
  if(a==='gen'||a==='stu'){if(a==='gen')delete q.stu[k];else q.stu[k]=1;before=null;put(q);return s}
  if(a==='rm'){for(const l of ['dreams','regs','later'])q[l]=q[l].filter(x=>x!==k);delete q.res[k];delete q.sent[k];delete q.inv[k];if(q.save===k)q.save='all';before=null;put(q);return 'hold'}
  if(/^pm\d$/.test(a)){const v=P.canGet(k)[+a[2]],L=q.prem[k]||[];q.prem[k]=L.includes(v)?L.filter(x=>x!==v):[...L,v];put(q);return s}
  if(/^q[123]$/.test(a)){q[a]=k;put(q);return s}
  if(/^(up|dn)[dom]$/.test(a)){const g=a[2],x=q.goals.indexOf(g),y=x+(a[0]==='u'?-1:1);if(y<0||y>2)return '';[q.goals[x],q.goals[y]]=[q.goals[y],q.goals[x]];before=null;put(q);return s}
  if(a==='xg'){q.extra=q.extra.filter(x=>x!==EXTRA[+k]);put(q);return 'goal'}
  undo.pop();return ''};
 window.scrOn=ev=>{const x=ev.target.closest('[data-s]');if(!x)return '';const s=x.dataset.s,B=x.tagName==='BUTTON';
  if(ev.type==='click')return B&&!x.classList.contains('dis')?act(s):'';
  if(B)return '';const v=x.value,p=plan(),i=s.indexOf('_'),a=i<0?s:s.slice(0,i),k=i<0?'':s.slice(i+1);
  if(s==='plan'){cur=+v;wi=rule=before=null;return s}if(s==='wk'){wi={k:v,v:''};return s}if(s==='wv'){wi={k:wi?wi.k:'in',v};return s}
  if(s==='rk'){rule.k=v;rule.v='';return s}if(s==='rt'){rule.t=v;return s}if(s==='rv'){rule.v=v;return s}
  if(s==='hold'){save();const q=P.clone(p);q.hold=Math.max(0,Math.min(q.budget,Math.round(+v||0)));put(q);return s}
  if(a==='pz'){save();const q=P.clone(p);if(v)q.prize[k]=v;else delete q.prize[k];q.lastK=k;q.lastS=v==='won'?'won':v?'lost':'in';before=p;put(q);return s}
  if(a==='tg'){save();const q=P.clone(p);q.tag[k]=v;put(q);return s}
  if(!v)return '';save();const q=P.clone(p);before=null;
  if(s==='save')q.save=v;if(s==='goal')q.extra.push(v);if(s==='q2d')q.q2=v;if(a==='dl')q.dl[k]=v;
  if(a==='add'){q[k].push(v);if(k==='dreams'&&!q.prem[v])q.prem[v]=['World']}
  if(a==='mv'){for(const l of ['dreams','regs','later'])q[l]=q[l].filter(z=>z!==k);q[v].push(k);if(v==='dreams'&&!q.prem[k])q.prem[k]=['World'];if(q.save===k&&v!=='dreams')q.save='all'}
  if(s==='inv'){for(const l of ['later'])q[l]=q[l].filter(z=>z!==v);if(!q.regs.includes(v))q.regs.push(v);q.inv[v]=1;before=p;put(P.set(q,v,'yes'));return s}
  put(q);return s};
 window.scrFold=ev=>{const d=ev.target;if(d.dataset&&d.dataset.f)open[d.dataset.f]=d.open};
 window.PATH={get plan(){return plan()},P};
}
