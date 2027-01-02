/* The Grove · Budget & Books · Cash Flow & Financing (canvas 42, 42a–42d, agreed Dec 6).
   Cash Flow · Plan: when the budget's cash goes out, day / week / month, from prep through post and delivery.
     Each line follows its account's timing (person lines follow their phase); timings can be changed per account.
   Cash Flow · In the bank: money in (Financing) and out (Expenses so far, then open vendor payments on their due dates
     and what's left To complete, following the plan's timing), with the running balance.
   Financing: sources, what's pledged and received, deferrals (from the budget's DEFERRED tags) and in-kind.
   Daily Hot Costs (optional): each shoot day as budgeted vs actual, with the DPR's hours, progress and media.
   Sens (money): bbcf {t:{acct:timing}, notes:{periodKey:text}, first}, bbf {src:[...]}, bbh~D {act:{key:$}, by}. */
(function(){
  'use strict';
  const B=()=>window.GroveBB,X_=()=>window.GroveBBX;const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>B().e(t),money=n=>B().money(n),num=v=>B().num(v);
  const clone=o=>JSON.parse(JSON.stringify(o)),r2=n=>Math.round(n*100)/100;
  const D=s=>X_().D(s),iso=d=>X_().iso(d),md=s=>X_().md(s),wmd=s=>X_().wmd(s);
  const addD=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
  const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const kShort=n=>n>=1000?'$'+(Math.round(n/100)/10).toLocaleString('en-US')+'k':'$'+Math.round(n).toLocaleString('en-US');
  const PH={prep:'PREP',shoot:'SHOOT',wrap:'WRAP',post:'POST',delivery:'DELIVERY'};
  const rec=(id,dflt)=>{const h=H();return Object.assign(dflt,clone((h&&h.sens(id))||{}))};
  const CF=()=>rec('bbcf',{t:{},notes:{}}),FN=()=>rec('bbf',{src:[]});
  function mut(id,get,fn){if(!B().canEdit()){toast('You can view this, not change it');return}const o=get();if(fn(o)===false)return;H().sensPut(id,'money',o);B().render2()}

  // ---------- the production calendar (prep → shoot → wrap → post → delivery)
  function first(){const f=(window.GroveDates&&GroveDates.first(H()))||CF().first||'';if(/^\d{4}-\d\d-\d\d$/.test(f))return f;
    try{const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b);const d=DAYS[ks[0]];if(d&&d.iso)return d.iso}catch(z){}return ''}
  function cal(){const f=first();if(!f)return null;const g=B().G();const dpw=+g.DPW||5;const wk=s=>{const d=D(s).getDay();return dpw>=7||(dpw===6?d!==0:d!==0&&d!==6)};
    const wk5=s=>{const d=D(s).getDay();return d!==0&&d!==6};
    let shoot=[];try{const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b);const L=ks.map(k=>DAYS[k].iso).filter(Boolean);if(L.length&&L.length===ks.length&&L[0]===f)shoot=L}catch(z){}
    const SD=Math.max(+g.SD||0,shoot.length);if(!shoot.length||shoot.length<SD){let d=shoot.length?addD(shoot[shoot.length-1],1):f;while(shoot.length<SD){if(wk(d))shoot.push(d);d=addD(d,1)}}
    if(!shoot.length)shoot=[f];
    const prep=[];let d=addD(f,-1);while(prep.length<(+g.PREP||0)){if(wk5(d))prep.unshift(d);d=addD(d,-1)}
    const wrap=[];d=addD(shoot[shoot.length-1],1);while(wrap.length<(+g.WRAP||0)){if(wk5(d))wrap.push(d);d=addD(d,1)}
    const post=[];const after=(wrap.length?wrap[wrap.length-1]:shoot[shoot.length-1]);d=addD(after,1);while(post.length<Math.round((+g.POST||0)*5)){if(wk5(d))post.push(d);d=addD(d,1)}
    const deliv=[];d=addD(post.length?post[post.length-1]:after,1);while(deliv.length<1){if(wk5(d))deliv.push(d);d=addD(d,1)}
    const ph={};prep.forEach(x=>ph[x]='PREP');shoot.forEach(x=>ph[x]='SHOOT');wrap.forEach(x=>ph[x]='WRAP');post.forEach(x=>ph[x]='POST');deliv.forEach(x=>ph[x]='DELIVERY');
    return {prep,shoot,wrap,post,deliv,ph,start:prep[0]||shoot[0],end:deliv[0]}}

  // ---------- timing of each account (her call per account; these are the starting points)
  const TIMINGS=[['start','First prep day'],['prep','Across prep'],['book','Half on booking · half at return'],['shoot','Each shoot day'],['wrap','Wrap'],['post','Across post'],['delivery','Delivery']];
  function dflt(a){a=+B().oldOf(a);const c=Math.floor(a/100)*100,s=a%100;
    if(c===1100||c===5100||c===5200)return 'start';if(c>=4000&&c<5000)return 'post';if(c>=5000&&c<5100)return 'delivery';
    if(c===1400&&s>=4)return 'prep';if(c===1200||c===1300)return 'prep';if(c===1500||c===1600||c===3600||c===3700||c===2000)return 'shoot';
    if([2611,2612,2706,2711,2811,2812,2813,2911,3306,3308,3311].includes(a))return 'book';
    if(s===60||[3412,3414].includes(a))return 'wrap';
    if([3406,3409,3413,3415,3416,3307,3312,2215,2510,3015,3315,2808].includes(a)||s===50)return 'shoot';
    if([3407,3408,3504,3505].includes(a)||s===10||s===11||s===20)return 'prep';
    return 'shoot'}
  const phaseT={Prep:'prep',Shoot:'shoot',Wrap:'wrap',Post:'post',ADR:'post',Rehearsal:'lastprep',Fitting:'lastprep',Hold:'shoot','Travel Day':'shoot',Overtime:'shoot','6th Day':'shoot','Kit Rental':'shoot','Agent Fee':'shoot'};
  function timing(a,r){const o=CF().t[a];if(o)return o;if(r&&r.ph&&phaseT[r.ph])return phaseT[r.ph];return dflt(a)}
  function spread(t,C){const P=C.prep,S=C.shoot,W=C.wrap.length?C.wrap:[S[S.length-1]],Po=C.post.length?C.post:W;
    if(t==='start')return [[P[0]||S[0],1]];if(t==='delivery')return [[C.deliv[0],1]];
    if(t==='lastprep'){const L=P.slice(-5);return L.length?L.map(x=>[x,1/L.length]):[[S[0],1]]}
    if(t==='book'){const bk=P.length?P[Math.max(0,P.length-6)]:S[0];return [[bk,.5],[W[0],.5]]}
    if(t==='booking'||t==='sign')return [[P.length?P[Math.max(0,P.length-6)]:S[0],1]];
    if(t==='dcut'||t==='lock'||t==='mix'){const d=postDate(t,C);return [[d,1]]}if(t==='pickup')return [[P.length?P[P.length-1]:S[0],1]];if(t==='first')return [[S[0],1]];
    if(t==='each')return S.map(x=>[x,1/S.length]);if(t==='net15')return [[addD(W[W.length-1],15),1]];if(t==='net30')return [[addD(W[W.length-1],30),1]];
    const L={prep:P.length?P:[S[0]],shoot:S,wrap:W,post:Po}[t]||S;return L.map(x=>[x,1/L.length])}

  // post milestones from Post Schedule (director's cut, picture lock, final mix); before it has them, a place in the budget's post weeks
  function postDate(k,C){try{if(window.GrovePost){const R=GrovePost.rec();const Pp=GrovePost.plan(R);const st=(R.steps||[]).find(s=>k==='lock'?s.lock:k==='dcut'?/director.?s cut/i.test(s.n||''):/final mix/i.test(s.n||''));const o=st&&Pp.out.get(st.id);const d=o&&(k==='lock'?o.es:(o.ef||o.es));if(d&&/^\d{4}-\d\d-\d\d$/.test(d))return d}}catch(x){}
    const Po=C.post.length?C.post:(C.wrap.length?C.wrap:C.shoot);const f={dcut:0.35,lock:0.6,mix:0.9}[k]||0.5;return Po[Math.min(Po.length-1,Math.floor(Po.length*f))]}
  // ---------- plan: cash out per day
  const vk=n=>String(n||'').trim().toLowerCase();
  // BD8: the version Cash Flow reads: the one picked here, else the latest locked one, else the working version
  const cfv=()=>pv&&B().BB().vers.some(v=>v.id===pv)?pv:B().lastLocked()||B().BB().cv;
  function plan(vid){const v=vid||B().BB().cv;return B().inVer(v,()=>plan_(v))}
  function plan_(v){const C=cal();if(!C)return null;const LL=B().LN(v);const X=B().calc(LL);const day={},what={},byAcct={};
    const VP={};try{const x=X_().X();const E=X_().entries(x);for(const p of x.vp){if(p.kind==='REFUNDABLE'||!p.acct)continue;const amt=num(p.amt)||0;if(!amt)continue;let d=p.due;if(p.paid){const r=E.find(z=>z.id===p.paid);if(r&&r.dt)d=r.dt}if(!d)continue;(VP[p.acct]=VP[p.acct]||[]).push({ven:p.ven,d,left:amt})}
      for(const r of E){if(!r.dep||!r.acct||!r.dt||!(r.amt>0))continue;(VP[r.acct]=VP[r.acct]||[]).push({ven:r.ven,d:r.dt,left:r.amt})}}catch(z){}
    const put=(d,a,amt,nm)=>{if(!amt)return;day[d]=(day[d]||0)+amt;(what[d]=what[d]||{})[nm]=(what[d][nm]||0)+amt;((byAcct[a]=byAcct[a]||{})[d]=(byAcct[a][d]||0)+amt)};
    for(const a in LL.A){const ac=B().acctOf(a);if(!ac)continue;const per={};(LL.A[a]||[]).forEach(r=>{if(r.k==='person')per[r.id]=r});
      for(const r of LL.A[a]){if(r.k!=='line')continue;const z=X.rows[r.id];if(!z||!z.t)continue;const t=timing(a,r);const nm=r.pr&&per[r.pr]?ac.name:(r.d||ac.name);
        const lp=B().linePays(r);let amt=z.t;
        // real payments to this vendor on this account (paid → its ledger date, unpaid → due date) come first
        if(r.vn&&VP[a]&&amt>0){for(const v of VP[a]){if(!v.left||vk(v.ven)!==vk(r.vn))continue;const take=Math.min(v.left,amt);if(take<=0)continue;put(v.d,a,take,nm);v.left=r2(v.left-take);amt=r2(amt-take)}}
        if(!amt)continue;// a discount is money that doesn't go out, on the same days
        if(lp&&lp.pays==='parts'){const P=lp.parts||[];const tot=P.reduce((a,x)=>a+(+x.p||0),0);const sc=tot>100?100/tot:1;let used=0;
          for(const x of P){const part=amt*(+x.p||0)/100*sc;used+=part;for(const [d,f] of spread(x.at,C))put(d,a,part*f,nm)}
          const rest=amt-used;if(Math.abs(rest)>0.004)for(const [d,f] of spread(t,C))put(d,a,rest*f,nm);continue}
        if(lp){const dep=lp.dep?amt*lp.dep/100:0;if(dep)for(const [d,f] of spread('booking',C))put(d,a,dep*f,nm);for(const [d,f] of spread(lp.pays,C))put(d,a,(amt-dep)*f,nm)}
        else for(const [d,f] of spread(t,C))put(d,a,amt*f,nm)}}
    // BD25: rounded so the days add to the budget's own cents: each day is the rounded running total less the one before it
    {let run=0,was=0;for(const k of Object.keys(day).sort()){run+=day[k];const now=r2(run);day[k]=r2(now-was);was=now}}
    return {v,C,day,what,byAcct,X,total:X.total,cont:X.cont+X.cc.reduce((s,z)=>s+z.amt,0)}}
  const monday=s=>{const d=D(s);const w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return iso(d)};
  // from the first day money moves to the last: a payment before prep or after delivery counts too (it was left out of the running
  // total). BD26: a week the shoot starts in the middle of is two rows, Prep then Shoot, so Prep's running total is what's needed by Day 1
  // money on a day off belongs to the phase around it
  const dayPh=(C,d)=>{for(let i=0;i<30&&!C.ph[d];i++)d=addD(d,-1);return C.ph[d]||'DELIVERY'};
  function periods(P,gran){const C=P.C;const all=[];const pd=Object.keys(P.day).filter(k=>P.day[k]).sort();const z=pd.length&&pd[pd.length-1]>C.end?pd[pd.length-1]:C.end;let d=pd.length&&pd[0]<C.start?pd[0]:C.start;while(d<=z){all.push(d);d=addD(d,1)}
    const fs=C.shoot[0],fm=monday(fs);
    const key=gran==='Daily'?(x=>x):gran==='Monthly'?(x=>x.slice(0,7)):(x=>monday(x)===fm&&x>=fs?fs:monday(x));const M={};
    for(const x of all){const k=key(x);const o=M[k]=M[k]||{k,days:[],amt:0,ph:{},what:{}};if(C.ph[x]){o.days.push(x);o.ph[C.ph[x]]=(o.ph[C.ph[x]]||0)+1}o.amt+=P.day[x]||0;for(const [n,v] of Object.entries(P.what[x]||{}))o.what[n]=(o.what[n]||0)+v}
    let L=Object.values(M);if(gran==='Daily')L=L.filter(o=>Math.abs(o.amt)>0.004);else L=L.filter(o=>o.days.length||Math.abs(o.amt)>0.004);
    L.forEach(o=>{o.amt=r2(o.amt);o.phase=Object.entries(o.ph).sort((a,b)=>b[1]-a[1])[0];o.phase=o.phase?o.phase[0]:'';o.ph1=o.ph.DELIVERY?'DELIVERY':(C.ph[o.days[0]]||o.phase||(o.k<fs?'PREP':o.k<C.end&&o.k.length>7?dayPh(C,o.k):'DELIVERY'))});L.n=new Set(L.map(o=>gran==='Weekly'?monday(o.k):o.k)).size;return L}
  // who's working in a period: crew and cast person blocks with a line in that phase
  function heads(P,o){const LL=B().LN(P.v||B().BB().cv);let cast=0,crew=0;const phs=new Set(o.days.map(d=>P.C.ph[d]));const lastPrep=new Set(P.C.prep.slice(-5));
    for(const a in LL.A){const ac=B().acctOf(a);if(!ac)continue;for(const p of LL.A[a].filter(r=>r.k==='person')){const ls=LL.A[a].filter(r=>r.pr===p.id);
      const on=ls.some(r=>{const t=timing(a,r);if(t==='lastprep')return o.days.some(d=>lastPrep.has(d));return phs.has(PH[t])});if(!on)continue;if(ac.labor==='cast')cast++;else crew++}}return {cast,crew}}

  // ---------- page state
  let sub='Cash Flow',view='Plan',gran='Weekly',win='all',hday=null,pv=null;const U=()=>X_().ui;
  const SUBS=['Cash Flow','Financing','Daily Hot Costs'],VIEWS=['Plan','In the Bank'];
  const MSM=k=>`${MON[+k.slice(5)-1]} ${k.slice(0,4)}`;
  function html(){X_().addCss();if(!SUBS.includes(sub))sub='Cash Flow';const own=sub==='Cash Flow'&&view==='Plan';const v=own?cfv():sub==='Daily Hot Costs'?B().BB().cv:finV();
    const C=sub==='Cash Flow'?cal():1;
    return B().pageTop('Cash Flow &amp; Financing',U().ver(v,own&&C?'GroveBBCash.ver':''),'')+U().tabs('cs',SUBS,sub,'GroveBBCash.sub')+(sub==='Financing'?finHTML():sub==='Daily Hot Costs'?hotHTML():cashHTML(C))}
  // the three reports it prints (grove-bbprint.js reads their tables and figures); the screens are drawn apart from them
  function printHTML(o){return o.sub==='Financing'?sourcesPrint():o.sub==='Daily Hot Costs'?hotPrint(o.hday):(()=>{const C=cal();return C?planPrint(C):''})()}
  const nOf=(L,g)=>`${L.n} ${g==='Daily'?'Day':g==='Monthly'?'Month':'Week'}${L.n===1?'':'s'}`;

  // ---------- Cash Flow
  function cashHTML(C){
    let h=`<div class="bu-ftb out">${U().sw('cv',VIEWS,view,'GroveBBCash.view','View')}${U().sw('cg',['Daily','Weekly','Monthly'],gran,'GroveBBCash.gran','Grouped By','sm')}${view==='In the Bank'?U().sw('cw',[['all','Whole Production'],['shoot','Around the Shoot']],win,'GroveBBCash.win','Span','sm'):''}</div>`;
    if(!C)return h+`<div class="bb-card bu-sht"><div class="bu-ckr"><b>First Shoot Day</b><span class="w">${GroveGo.fact('Set in the Calendar',GroveDates.cal(''))}</span></div></div>`;
    return h+(view==='Plan'?planHTML(C):bankHTML(C))}
  // BD29: a phase in Title Case; hover (or press) says its dates
  const PHK={PREP:'prep',SHOOT:'shoot',WRAP:'wrap',POST:'post',DELIVERY:'deliv'};
  const phTip=(p,C)=>{const L=C[PHK[p]]||[];if(!L.length)return U().tw(p);return `${U().tw(p)} · ${md(L[0])}${L.length>1?' – '+md(L[L.length-1]):''} · ${L.length} ${p==='SHOOT'?'Shoot ':''}Day${L.length===1?'':'s'}`};
  const phTag=(p,C)=>p?`<span class="bb-ico bu-pht"><span class="gz-tag ${p==='SHOOT'?'sh':'nc'}">${U().tw(p)}</span><span class="tip">${phTip(p,C)}</span></span>`:'';
  // the bars, phases above them. Labels are left out where there is no room, on a phone first
  function bars(L,lab,C){if(!L.length)return '';const mx=Math.max(...L.map(o=>o.amt),1),n=L.length;const top=new Set();const took=[];const gap=n>26?3:n>16?2:1;
    L.map((o,i)=>i).filter(i=>L[i].amt).sort((a,b)=>L[b].amt-L[a].amt||a-b).forEach(i=>{if(took.every(t=>Math.abs(t-i)>=gap)){took.push(i);top.add(i)}});
    const big=L.reduce((m,o,i)=>o.amt>L[m].amt?i:m,0),ev=Math.ceil(n/14),pe=Math.ceil(n/5);const B2=[];for(const o of L){const z=B2[B2.length-1];if(z&&z.p===o.ph1)z.n++;else B2.push({p:o.ph1,n:1})}
    return `<div class="bu-chart" role="img" aria-label="Cash needed in each period"><div class="phb">${B2.map(z=>`<span class="bb-ico ${z.p==='SHOOT'?'sh':''} ${z.n/n<.13?'s':''} ${z.n/n<.035&&z.p!=='SHOOT'?'xs':''}" style="flex:${z.n} 1 0"><b>${U().tw(z.p||'')}</b>${z.p?`<span class="tip">${phTip(z.p,C)}</span>`:''}</span>`).join('')}</div>
      <div class="bs">${L.map((o,i)=>`<span class="cl ${o.ph1==='SHOOT'?'sh':''}" title="${e(lab(o))} · ${money(o.amt)}"><b class="${i===big?'mx':''}">${top.has(i)?kShort(o.amt):''}</b><i style="height:${(Math.max(0,o.amt)/mx*100).toFixed(1)}%"></i></span>`).join('')}</div>
      <div class="ls">${L.map((o,i)=>`<span class="${i%ev?'':'l'} ${i%pe?'':'p'}"><em>${e(lab(o))}</em></span>`).join('')}</div></div>`}
  function planHTML(C){const P=plan(cfv());const L=periods(P,gran);const ed=B().canEdit();const notes=CF().notes||{};
    const fs=C.shoot[0];const needed=r2(Object.entries(P.day).filter(([d])=>d<fs).reduce((s,[,v])=>s+v,0));const big=L.slice().sort((a,b)=>b.amt-a.amt)[0];
    const lbl=o=>gran==='Monthly'?MSM(o.k):gran==='Daily'?wmd(o.k):md(o.k);const sh=o=>gran==='Monthly'?MON[+o.k.slice(5)-1].slice(0,3):md(o.k);
    const sd=C.shoot.length;const perShoot=sd?r2(C.shoot.reduce((s,d)=>s+(P.day[d]||0),0)/sd):0;const G=gran==='Daily'?'Day':gran==='Monthly'?'Month':'Week';
    let h=U().figs([['Budget',money(P.total),'big'],[G+'s',`${L.n} · ${md(C.start)} – ${md(C.end)}`],big&&['Biggest '+G,`${gran==='Monthly'?sh(big):md(big.k)} · ${money(big.amt)}`],['Needed by First Shoot Day',money(needed)],gran==='Daily'?['Each Shoot Day',money(perShoot)]:['Contingency Held',money(r2(P.cont))]]);
    const body=()=>{let run=0;const tot=P.total||1;
      const rows=L.map(o=>{run=r2(run+o.amt);const hd=gran==='Weekly'?heads(P,o):null;const top=Object.entries(o.what).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]).join(' · ');
        return `<tr class="${o.ph1==='SHOOT'?'shd':''}"><td class="pd"><b>${lbl(o)}</b></td><td class="ph">${phTag(o.ph1,C)}</td>${gran==='Daily'?`<td class="t wh">${e(top)}</td>`:`<td class="n c1" ${o.days.length?'data-l="Days"':''}>${o.days.length||''}</td>`}${gran==='Weekly'?`<td class="n c1" ${hd.cast?'data-l="Cast"':''}>${hd.cast||''}</td><td class="n c1" ${hd.crew?'data-l="Crew"':''}>${hd.crew||''}</td>`:''}
          ${gran!=='Daily'?`<td class="nte" data-l="Note"><input class="bb-ci" data-k="cfn.${o.k}" aria-label="Note for ${e(lbl(o))}" value="${e(notes[o.k]||'')}" ${ed?'':'disabled'} onchange="GroveBBCash.note('${o.k}',this.value)"></td>`:''}<td class="n bam" data-l="Cash Needed"><b>${money(o.amt)}</b></td><td class="n bam" data-l="Running">${money(run)}</td><td class="n c2" data-l="Of Budget">${Math.round(run/tot*100)}%</td></tr>`}).join('');
      const nc=gran==='Weekly'?6:gran==='Daily'?3:4;
      return bars(L,sh,C)+`<table class="bb-t bu-ta bu-cfp"><thead><tr><th class="pd">${G==='Week'?'Week of':G}</th><th class="ph">Phase</th>${gran==='Daily'?'<th>What</th>':'<th class="n c1">Days</th>'}${gran==='Weekly'?'<th class="n c1">Cast</th><th class="n c1">Crew</th>':''}${gran==='Daily'?'':'<th>Note</th>'}<th class="n bam">Cash Needed</th><th class="n bam">Running</th><th class="n c2">Of Budget</th></tr></thead><tbody>${rows}
        <tr class="bb-tot"><td colspan="${nc}" class="t">Contingency · Held</td><td class="n bam">${money(r2(P.cont))}</td><td class="n bam" data-l="Running">${money(r2(run+P.cont))}</td><td class="n c2" data-l="Of Budget">${Math.round((run+P.cont)/tot*100)}%</td></tr></tbody></table>`};
    h+=U().fold('cfplan','sched','By '+G,nOf(L,gran)+(gran==='Daily'?' With Cash Going Out':'')+' + Contingency',body);
    return h+vendHTML()+timingHTML(P)}
  // vendors on this budget and how each pays (saved to the person's own vendor list too, reused on every production)
  function vendFacts(){const LL=B().LN(cfv());const X=B().calc(LL);const V={};
    for(const a in LL.A)for(const r of LL.A[a]){if(r.k!=='line'||!r.vn)continue;const o=V[vk(r.vn)]=V[vk(r.vn)]||{n:r.vn,lines:[],t:0};o.lines.push(r);o.t=r2(o.t+((X.rows[r.id]||{}).t||0))}
    const say=(n,d)=>{if(!String(n||'').trim())return;const o=V[vk(n)]=V[vk(n)]||{n:String(n).trim(),lines:[],t:0};if(d&&!o.lines.some(r=>r.d===d))o.lines.push({d})};
    try{if(window.GroveNeeds)for(const n of GroveNeeds.all())if(!n.cut&&n.src!=='borrow'&&n.src!=='owned')say(n.from,n.n)}catch(z){}
    try{const x=X_().X();for(const p of x.vp)say(p.ven);for(const r of X_().every(x))say(r.ven)}catch(z){}
    const L=Object.values(V).sort((a,b)=>b.t-a.t);return {L,unk:L.filter(o=>!B().vendTerms(o.n)).length}}
  const payOpts=t=>`<option value="">${t.pays?'':'Not known · at booking'}</option>${B().PAYS.map(([k,l])=>`<option value="${k}" ${t.pays===k?'selected':''}>${l}</option>`).join('')}`;
  function vendHTML(){const ed=B().canEdit(),{L,unk}=vendFacts();if(!L.length)return '';
    return U().fold('cfvend','van','Vendors &amp; Payment Terms',`${L.length}${unk?` · ${unk} Terms Not Known`:''}`,()=>`<table class="bb-t bu-ta bu-vt"><thead><tr><th class="vn">Vendor</th><th>Lines</th><th class="py">Pays</th><th class="n dp">Deposit at Booking</th><th class="n bam">Budget</th></tr></thead><tbody>${L.map(o=>{const t=B().vendTerms(o.n)||{};const id=e(JSON.stringify(o.n)),k=e(vk(o.n));
      return `<tr><td class="vn"><b>${e(o.n)}</b>${t.pays?'':' '+U().tg('TERMS?')}</td><td class="wh">${e(o.lines.map(r=>r.d).filter(Boolean).join(' · '))}</td><td class="py" data-l="Pays"><select class="bb-ci" data-k="vt.${k}.p" aria-label="Pays" ${ed?'':'disabled'} onchange='GroveBB.saveVend(${id},{pays:this.value})'>${payOpts(t)}</select></td><td class="n dp" data-l="Deposit at Booking"><input class="bb-ci n" data-k="vt.${k}.d" aria-label="Deposit at Booking" ${ed?'':'disabled'} value="${t.dep?t.dep+'%':''}" placeholder="0%" onchange='GroveBB.saveVend(${id},{dep:parseFloat(this.value)||0})'></td><td class="n bam" data-l="Budget">${money(o.t)}</td></tr>`}).join('')}</tbody></table>`,'',unk>0)}
  function timingHTML(P){const ed=B().canEdit(),cf=CF();const LL=B().LN(P.v);const acc=Object.keys(P.byAcct).sort((a,b)=>+a-+b);
    return U().fold('cftime','clock','Timing',`${acc.length} Account${acc.length===1?'':'s'}`,()=>`<table class="bb-t bu-ta bu-tmg"><thead><tr><th class="a1">Acct #</th><th>Account</th><th class="wg">When Cash Goes Out</th><th class="n bam">Total</th></tr></thead><tbody>${acc.map(a=>{const ac=B().acctOf(a);const hasP=(LL.A[a]||[]).some(r=>r.k==='person');const cur=cf.t[a]||'';const amt=r2(Object.values(P.byAcct[a]).reduce((s,v)=>s+v,0));
      return `<tr><td class="a1">${U().code(a)}</td><td class="t">${e(U().dept(a))} · ${e(ac?ac.name:'')}</td><td class="wg" data-l="When Cash Goes Out"><select class="bb-ci ${cur?'b':''}" data-k="tm.${a}" aria-label="When Cash Goes Out" ${ed?'':'disabled'} onchange="GroveBBCash.timing('${a}',this.value)"><option value="">${hasP?'By phase':TIMINGS.find(t=>t[0]===dflt(a))[1]}</option>${TIMINGS.map(([k,l])=>`<option value="${k}" ${cur===k?'selected':''}>${l}</option>`).join('')}</select></td><td class="n bam" data-l="Total">${money(amt)}</td></tr>`}).join('')}</tbody></table>`,'',false)}
  // as it prints: the plan by week, each vendor's terms, and each account's timing
  function planPrint(C){const P=plan(cfv());const L=periods(P,'Weekly');const notes=CF().notes||{},cf=CF();const S_=X_().stat;const fs=C.shoot[0];const needed=r2(Object.entries(P.day).filter(([d])=>d<fs).reduce((s,[,v])=>s+v,0));const big=L.slice().sort((a,b)=>b.amt-a.amt)[0];
    const th=(L,r)=>`<thead><tr>${L.map(c=>`<th style="${r.includes(c)?'text-align:right':''}">${c}</th>`).join('')}</tr></thead>`;const inp=v=>`<input class="bb-ci" value="${e(v)}">`;
    let h=`<div class="bb-card bb-stats">${S_('Budget',money(P.total))}${S_('Weeks',`${L.n} <span>· ${md(C.start)} – ${md(C.end)}</span>`)}${big?S_('Biggest week',`<span>${md(big.k)} ·</span> ${money(big.amt)}`):''}${S_('Needed by first shoot day',money(needed))}${S_('Contingency held',money(r2(P.cont)))}</div>`;
    let run=0;const tot=P.total||1;const R=['Days','Cast','Crew','Cash needed','Running','Of budget'];
    h+=`<table>${th(['Week of','Phase','Days','Cast','Crew','','Cash needed','Running','Of budget'],R)}<tbody>${L.map(o=>{run=r2(run+o.amt);const hd=heads(P,o);return `<tr><td style="font-weight:700;white-space:nowrap">${md(o.k)}</td><td>${o.ph1?`<span class="bb-tag" style="margin:0">${o.ph1}</span>`:''}</td><td class="n">${o.days.length||''}</td><td class="n">${hd.cast||''}</td><td class="n">${hd.crew||''}</td><td>${inp(notes[o.k]||'')}</td><td class="n" style="font-weight:700">${money(o.amt)}</td><td class="n">${money(run)}</td><td class="n">${Math.round(run/tot*100)}%</td></tr>`}).join('')}
      <tr class="bb-tot"><td colspan="6">Contingency · held</td><td class="n">${money(r2(P.cont))}</td><td class="n">${money(r2(run+P.cont))}</td><td class="n">${Math.round((run+P.cont)/tot*100)}%</td></tr></tbody></table>`;
    const V=vendFacts().L;if(V.length)h+=`<table>${th(['Vendor','Lines','Pays','Deposit at booking','Budget'],['Deposit at booking','Budget'])}<tbody>${V.map(o=>{const t=B().vendTerms(o.n)||{};return `<tr><td style="font-weight:700">${e(o.n)}${t.pays?'':`<span class="bb-tag">TERMS?</span>`}</td><td>${e(o.lines.map(r=>r.d).filter(Boolean).join(' · '))}</td><td style="width:220px"><select>${payOpts(t)}</select></td><td style="width:110px"><input class="bb-ci n" value="${t.dep?t.dep+'%':''}"></td><td class="n">${money(o.t)}</td></tr>`}).join('')}</tbody></table>`;
    const LL=B().LN(P.v);const acc=Object.keys(P.byAcct).sort((a,b)=>+a-+b);
    return h+`<table>${th(['Acct #','Account','When cash goes out','Total'],['Total'])}<tbody>${acc.map(a=>{const ac=B().acctOf(a);const hasP=(LL.A[a]||[]).some(r=>r.k==='person');const cur=cf.t[a]||'';return `<tr><td style="font-weight:900;width:70px">${a}</td><td>${e(ac?ac.name:'')}</td><td style="width:330px"><select><option value="">${hasP?'By phase':TIMINGS.find(t=>t[0]===dflt(a))[1]}</option>${TIMINGS.map(([k,l])=>`<option value="${k}" ${cur===k?'selected':''}>${l}</option>`).join('')}</select>${cur?`<span class="bb-dot"></span>`:''}</td><td class="n">${money(r2(Object.values(P.byAcct[a]).reduce((s,v)=>s+v,0)))}</td></tr>`}).join('')}</tbody></table>`}

  // ---------- In the bank
  function bank(C){const fin=FN();const x=X_().X();const t=X_().today();const ev=[];
    for(const s of fin.src){if(s.kind==='IN-KIND')continue;for(const r of (s.rc||[])){const a=num(r.amt);if(!a||!r.dt)continue;ev.push({d:r.dt,in:a,what:s.name||'Source',exp:!!r.exp})}}
    const petty=new Set(x.cards.filter(c=>c.kind==='PETTY'&&c.float!=null&&c.float!=='').map(c=>c.id));
    for(const r of X_().entries(x)){if(!r.dt||!r.amt||petty.has(r.card))continue;ev.push({d:r.dt,out:r.amt,what:r.desc||r.ven||X_().acctName(r.acct)})}
    for(const r of X_().estimates(x))if(r.dt&&r.amt)ev.push({d:r.dt>t?r.dt:addD(t,1),out:num(r.amt)||0,what:r.desc||r.ven})
    // a float is an advance, not a cost: out when issued (and at each top-up), what's left comes back at wrap
    const wrapD=C.wrap.length?C.wrap[C.wrap.length-1]:C.shoot[C.shoot.length-1];
    for(const c of x.cards){if(!petty.has(c.id))continue;const fl=num(c.float)||0;ev.push({d:c.fdt||C.prep[C.prep.length-1]||C.shoot[0],out:fl,what:`${c.name||'Petty cash'} · float`});
      for(const tp of (x.top||[]).filter(z=>z.card===c.id))ev.push({d:tp.dt,out:+tp.amt||0,what:`${c.name||'Petty cash'} · top-up`});
      const P=X_().pettyState(x,c,X_().entries(x));if(P.left>0)ev.push({d:wrapD>t?wrapD:addD(t,1),in:P.left,what:`${c.name||'Petty cash'} · cash back`,exp:true})}
    for(const v of x.vp){if(v.paid||!v.due)continue;const a=num(v.amt)||0;if(v.kind==='REFUNDABLE'){ev.push({d:v.due,in:a,what:(v.ven||'Deposit')+' · back',exp:true})}else ev.push({d:v.due,out:a,what:v.ven||'Vendor'})}
    // what's left To complete, on the plan's timing from tomorrow on
    let R=null;try{R=window.GroveBBCost&&GroveBBCost.report()}catch(z){}const P=plan(R?R.bv:null);
    if(R&&P)for(const a in R.acc){const tc=R.acc[a].tc;if(!tc)continue;const sh=P.byAcct[a]||{};let fut=Object.entries(sh).filter(([d])=>d>t);const tot=fut.reduce((s,[,v])=>s+v,0);
      const nm=(B().acctOf(a)||{}).name||a;if(!fut.length||!tot)ev.push({d:addD(t,1),out:tc,what:nm});else for(const [d,v] of fut)ev.push({d,out:r2(tc*v/tot),what:nm})}
    ev.sort((a,b)=>a.d.localeCompare(b.d));const days={};for(const o of ev){const z=days[o.d]=days[o.d]||{d:o.d,in:0,out:0,wi:[],wo:[]};if(o.in){z.in+=o.in;z.wi.push(o.what)}if(o.out){z.out+=o.out;z.wo.push(o.what)}}
    let bal=0;const L=Object.values(days).sort((a,b)=>a.d.localeCompare(b.d));L.forEach(z=>{z.in=r2(z.in);z.out=r2(z.out);bal=r2(bal+z.in-z.out);z.bal=bal});
    const still=r2(fin.src.filter(s=>s.kind!=='IN-KIND').reduce((s,x)=>s+(x.rc||[]).filter(r=>r.exp).reduce((a,r)=>a+(num(r.amt)||0),0),0));
    return {L,still,today:t}}
  function bankHTML(C){const Bk=bank(C);let L=Bk.L;
    if(win==='shoot'){const a=addD(C.shoot[0],-14),z=addD(C.shoot[C.shoot.length-1],9);L=L.filter(o=>o.d>=a&&o.d<=z)}
    if(!L.length)return `<p class="bu-big">No Money In or Out Yet</p>`;
    const last=L[L.length-1],low=L.slice().sort((a,b)=>a.bal-b.bal)[0],bigOut=L.slice().sort((a,b)=>b.out-a.out)[0];
    let h=U().figs([['In the Bank · '+md(last.d),X_().sm(last.bal),last.bal<0?'big bad':'big'],['Lowest Day',`${md(low.d)} · <span class="nw">${X_().sm(low.bal)}</span>`,low.bal<0?'bad':''],bigOut&&bigOut.out&&['Biggest Day Out',`${md(bigOut.d)} · ${money(bigOut.out)}`],['Still to Come In',money(Bk.still)]]);
    h+=U().sheet('coin','In the Bank','',lineChart(L,Bk.today,C));
    const key=gran==='Daily'?(x=>x):gran==='Monthly'?(x=>x.slice(0,7)):monday;const G={};for(const z of L){const k=key(z.d);const o=G[k]=G[k]||{k,in:0,out:0,wi:[],wo:[],bal:0};o.in=r2(o.in+z.in);o.out=r2(o.out+z.out);o.wi.push(...z.wi);o.wo.push(...z.wo);o.bal=z.bal}
    const lbl=k=>gran==='Monthly'?MSM(k):gran==='Daily'?wmd(k):'Week of '+md(k);const uniq=a=>[...new Set(a)];
    for(const z of L){const o=G[key(z.d)];o.min=Math.min(o.min??z.bal,z.bal)}
    const isFut=k=>gran==='Daily'?k>Bk.today:gran==='Monthly'?k>=Bk.today.slice(0,7):addD(k,6)>=Bk.today;const n=Object.keys(G).length,W=gran==='Daily'?'Day':gran==='Monthly'?'Month':'Week';
    return h+U().fold('bkday','sched',`${W} by ${W}`,`${n} ${W}${n===1?'':'s'} With Money Moving`,()=>`<table class="bb-t bu-ta bu-bk"><thead><tr><th class="pd">${W}</th><th>What</th><th class="n bam">In</th><th class="n bam">Out</th><th class="n bam">In the Bank</th></tr></thead><tbody>${Object.values(G).map(o=>`<tr><td class="pd"><b>${lbl(o.k)}</b>${isFut(o.k)&&o.min<0?' '+U().tg('x','r','Below $0'):''}</td><td class="wh">${e(uniq(o.wi).join(', '))}${o.wi.length&&o.wo.length?' · ':''}${e(uniq(o.wo).slice(0,4).join(', '))}${uniq(o.wo).length>4?' …':''}</td><td class="n bam" ${o.in?'data-l="In"':''}>${o.in?`<b>${money(o.in)}</b>`:''}</td><td class="n bam" ${o.out?'data-l="Out"':''}>${o.out?'−'+money(o.out):''}</td><td class="n bam ${o.bal<0?'bb-bad':''}" data-l="In the Bank"><b>${X_().sm(o.bal)}</b></td></tr>`).join('')}</tbody></table>`)}
  // the line stretches to the page; its words are laid over it, so they stay readable on a phone
  function lineChart(L,today,C){const d0=D(L[0].d),d1=D(L[L.length-1].d);const span=Math.max(1,(d1-d0)/864e5);const X=s=>+(100*((D(s)-d0)/864e5)/span).toFixed(2);
    const vals=L.map(z=>z.bal).concat([0]);let mx=Math.max(...vals),mn=Math.min(...vals);const pad=(mx-mn||1)*.16;mx+=pad;mn-=mn<0?pad*.6:0;const Y=v=>+(100*(1-(v-mn)/((mx-mn)||1))).toFixed(2);
    const path=(Z,x0,y0)=>{let q=`M${x0},${y0}`;for(const z of Z)q+=` H${X(z.d)} V${Y(z.bal)}`;return q};const past=L.filter(z=>z.d<=today),fut=L.filter(z=>z.d>today);const inR=today>=L[0].d&&today<=L[L.length-1].d;
    let g='';const step=Math.pow(10,Math.floor(Math.log10((mx-mn)||1)));const tk=[];for(const m of [5,2,1]){if(tk.length>2)break;tk.length=0;for(let v=Math.ceil(mn/(step*m))*step*m;v<=mx;v+=step*m)tk.push(v)}
    tk.forEach(v=>{g+=`<path d="M0,${Y(v)} H100" stroke="#e2dccf"/>`});if(mn<0)g+=`<path d="M0,${Y(0)} H100" stroke="#b00012" stroke-dasharray="4 3"/>`;
    if(past.length)g+=`<path d="${path(past.slice(1),X(past[0].d),Y(past[0].bal))}${fut.length&&inR?` H${X(today)}`:''}" stroke="#111" stroke-width="2.400"/>`;
    if(fut.length){const st=past.length?past[past.length-1]:fut[0];g+=`<path d="${path(past.length?fut:fut.slice(1),past.length?X(inR?today:st.d):X(fut[0].d),Y(st.bal))}" stroke="#111" stroke-width="2.400" stroke-dasharray="6 4"/>`}
    let w='';const sa=C.shoot[0],sz=C.shoot[C.shoot.length-1];if(sz>=L[0].d&&sa<=L[L.length-1].d){const a=X(sa<L[0].d?L[0].d:sa),z=X(sz>L[L.length-1].d?L[L.length-1].d:sz);w+=`<span class="sh" style="left:${a}%;width:max(3px,${(z-a).toFixed(2)}%)"><b>Shoot</b></span>`}
    if(inR)w+=`<span class="td ${X(today)>80?'e':''}" style="left:${X(today)}%"><b>Today</b></span>`;
    const put=[];const big=L.flatMap(z=>[z.in?{d:z.d,v:z.in,b:z.bal,w:z.wi[0]}:null,z.out?{d:z.d,v:-z.out,b:z.bal,w:z.wo[0]}:null]).filter(Boolean).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)).slice(0,5);
    for(const o of big){const x=X(o.d),y=Y(o.b),up=o.v>0;const clash=put.some(p=>Math.abs(p.x-x)<17&&Math.abs(p.y-y)<19);w+=`<i style="left:${x}%;top:${y}%;background:${up?'#1f6b2a':'#b00012'}" title="${e(o.w||'')} ${up?'+':'−'}${money(Math.abs(o.v))}"></i>`;if(clash)continue;put.push({x,y});w+=`<span class="mv ${x>72||up&&x>12?'e':''} ${y>80||up&&y>14?'u':''} ${up?'':'dn'}" style="left:${x}%;top:${y}%;color:${up?'#1f6b2a':'#b00012'}"><b>${up?'+':'−'}${kShort(Math.abs(o.v))}</b><em>${e(String(o.w||'').slice(0,26))}</em></span>`}
    const nt=Math.min(6,L.length),T=[];for(let i=0;i<nt;i++){const z=L[Math.round(i*(L.length-1)/Math.max(1,nt-1))];if(!T.some(t=>Math.abs(X(t.d)-X(z.d))<9))T.push(z)}
    return `<div class="bu-line" role="img" aria-label="In the bank, day by day"><div class="ya">${tk.map(v=>`<span style="top:${Y(v)}%">${v<0?'−':''}${kShort(Math.abs(v))}</span>`).join('')}</div><div class="pl"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${g}</svg>${w}</div><div class="xa">${T.map((z,i)=>`<span class="${i%2?'o':''}" style="left:${X(z.d)}%">${md(z.d)}</span>`).join('')}</div></div>`}

  // ---------- Financing
  const KINDS=['GRANT','CROWDFUND','PERSONAL','INVESTOR','LOAN','SPONSOR','IN-KIND','PRIZE'];
  let fOpen=null;
  // fees per source (platform, fiscal sponsor, card processing, as %) come off what's pledged: Net received
  const feeOf=s=>s.kind==='IN-KIND'?0:Math.min(100,(num(s.pf)||0)+(num(s.sf)||0)+(num(s.cf)||0));
  const rdOf=s=>s.rd==='Finish'?'Finish':'Shoot';
  const finV=()=>{try{if(window.GroveBBCost)return GroveBBCost.bver()}catch(z){}return B().lastLocked()||B().BB().cv};
  function finFacts(){const f=FN();const S=f.src.map(s=>{const rc=s.rc||[];const pl=num(s.pledged)||0;const got=s.kind==='IN-KIND'?pl:r2(rc.filter(r=>!r.exp).reduce((a,r)=>a+(num(r.amt)||0),0));const fee=feeOf(s);return Object.assign({},s,{pl,got,fee,net:r2(pl*(1-fee/100)),out:r2(Math.max(0,pl-got)),exp:rc.filter(r=>r.exp&&r.dt).map(r=>r.dt)})});
    const X=B().calc(B().LN(finV()));const pl=r2(S.reduce((a,s)=>a+s.pl,0)),got=r2(S.reduce((a,s)=>a+s.got,0)),net=r2(S.reduce((a,s)=>a+s.net,0));return {S,X,pl,got,net,gap:r2(Math.max(0,X.total-net)),bud:X.total}}
  // what each round needs: Shoot = everything through wrap, Finish = post + delivery (from the Cash Flow plan, or by account timing)
  function roundNeed(){const v=finV();const X=B().calc(B().LN(v));let fin=0;const P=plan(v);
    if(P){const C=P.C;const end=(C.wrap.length?C.wrap[C.wrap.length-1]:C.shoot[C.shoot.length-1]);for(const d in P.day)if(d>end)fin+=P.day[d]}
    else{const LL=B().LN(v);const XX=X;for(const a in LL.A)for(const r of LL.A[a]){if(r.k!=='line')continue;const z=XX.rows[r.id];if(!z||!z.t)continue;const t=timing(a,r);if(t==='post'||t==='delivery')fin+=z.t}}
    fin=r2(fin);return {Shoot:r2(Math.max(0,X.total-fin)),Finish:fin}}
  // crowdfund rewards: a real cost per tier (items + shipping), sent to Budget & Books Incoming as one line per tier, account 6500
  const rwCost=t=>r2((num(t.n)||0)*((num(t.cost)||0)+(num(t.ship)||0)));
  const rwSig=(t,amt,lab)=>`${t.acct}|${lab}|${amt}`;
  // a tier with an account; or one sent before as 6500, which the chart doesn't have: it asks for its account, amount kept
  const rwOld=t=>{if(t.acct)return false;if(String((FN().rwb||{})[t.id]||'').startsWith('6500|'))return true;try{return (B().LN().A['6500']||[]).some(r=>r.rw===t.id)}catch(z){return false}};
  function rwFacts(){if(!(H()&&H().sensCan('money','v')))return [];const f=FN();const out=[];for(const t of f.rw||[]){const amt=rwCost(t);if(!amt)continue;const lab=`Crowdfund rewards · ${String(t.tier||'Tier').trim()}`;
      if(!t.acct){if(rwOld(t))out.push({key:t.id,lab,acct:'',amt,s:''});continue}
      const sig=rwSig(t,amt,lab);if((f.rwb||{})[t.id]===sig||(f.rwd||{})[t.id]===sig)continue;out.push({key:t.id,lab,acct:t.acct,amt,s:sig})}return out}
  // the rows for Budget › Incoming (grove-bbsetup.js draws them): n0 and n1 the amounts, fnd the budget row it already has
  function incRows(){return rwFacts().map(f=>{const o=String((FN().rwb||{})[f.key]||'');const n0=o?+o.split('|').pop()||0:'';return {id:f.key,t:'Financing Plan',what:f.lab,sub:'',acct:f.acct,opts:f.acct?'':'all',set:v=>GroveBBCash.rw(f.key,'acct',v),was:o?money(n0):'—',now:money(f.amt),n0,n1:f.amt,fnd:z=>z.rw===f.key,acc:()=>GroveBBCash.rwAcc(f.key),deny:()=>GroveBBCash.rwDeny(f.key),go:"GroveBBCash.goFin('Sources')"}})}
  // backers named in Credits: "Name" or "Name, 25" per line (an amount lets a minimum tier leave small pledges out)
  const bkRead=t=>String(t||'').split(/\n|;/).map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^(.*?)[,\t]\s*\$?([\d.,]+)\s*$/);return m?{n:m[1].trim(),amt:num(m[2])}:{n:x,amt:null}}).filter(b=>b.n);
  const openSec=id=>{const S=B().mv().secs||{};if(S[id]===false)B().mvSet('secs',Object.assign({},S,{[id]:true}))};
  function backers(){const f=FN();const k=f.bk||{};const min=num(k.min);const L=bkRead(k.names);
    return {all:L,on:min?L.filter(b=>b.amt==null||b.amt>=min):L,thanks:String(k.thanks||'').trim(),min}}
  let fsub='Sources';
  /* Tax Credits (Jan 2), a simple one: bbf.tc [{id, n, rate, min, ac [accounts], at}]. She types the rules and the date she read them; what qualifies is
     those accounts in the version the gap is read on, fringes included. It's Expected: never pledged, never received, and the Gap stays as it is */
  let tcSel=null;const tcOpen=new Set();
  function credits(F){F=F||finFacts();return (FN().tc||[]).map(t=>{const q=r2((t.ac||[]).reduce((s,a)=>s+((F.X.acc[a]||{}).t||0),0)),min=num(t.min)||0,rate=num(t.rate)||0,met=q>=min;return Object.assign({},t,{q,min,rate,met,short:r2(Math.max(0,min-q)),x:met?r2(q*rate/100):0})})}
  const tcLeft=(F,T)=>r2(Math.max(0,F.gap-T.reduce((s,t)=>s+t.x,0)));
  const tcDate=v=>v?new Date(v+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'';
  function creditsHTML(F,ed){const T=credits(F);return U().fold('ftc','paper','Tax Credits',T.length||'',()=>T.length?`<table class="bb-t bu-ta bu-tc"><thead><tr><th>Credit</th><th class="w3">Rules As Of</th><th class="n w2">Rate</th><th class="n w4">Qualifying Spend</th><th class="n w4">Minimum Spend</th><th class="n w4">Expected</th></tr></thead><tbody>${T.map(t=>`<tr class="bu-go ${tcSel===t.id?'bu-on':''}" tabindex="0" data-k="tc.${t.id}" onclick="GroveBBCash.tc('${t.id}')" onkeydown="if(event.key==='Enter'){event.preventDefault();GroveBBCash.tc('${t.id}')}"><td class="t"><b>${e(t.n||'Tax Credit')}</b> <span class="exp">Expected</span></td><td data-l="Rules As Of">${e(tcDate(t.at))||'—'}</td><td class="n" data-l="Rate">${B().pctS(t.rate)}</td><td class="n" data-l="Qualifying Spend">${money(t.q)}</td><td class="n" data-l="Minimum Spend">${money(t.min)}${t.met?'':` <b class="up">Short by ${money(t.short)}</b>`}</td><td class="n" data-l="Expected"><b>${money(t.x)}</b></td></tr>`).join('')}</tbody></table>`:'<p class="bu-none">No Tax Credits Yet</p>',ed?`<button type="button" class="bb-btn s" data-k="tcadd" onclick="GroveBBCash.tcAdd()">+ Tax Credit</button>`:'')}
  const panOn=()=>sub==='Financing'&&fsub==='Sources'&&!!tcSel&&(FN().tc||[]).some(t=>t.id===tcSel);
  function panHTML(){const F=finFacts(),t=credits(F).find(z=>z.id===tcSel),ed=B().canEdit(),dis=ed?'':'disabled';if(!t)return '';const L=B().LN(finV()),C=B().inVer(finV(),()=>B().chart()),on=new Set(t.ac||[]);const raw=(FN().tc||[]).find(z=>z.id===t.id)||{};
    const f=(l,k,v,x)=>`<label class="bu-f"><span>${l}</span><input class="bb-fld" data-k="tc.${k}" value="${e(v)}" ${x||''} ${dis} onchange="GroveBBCash.tcSet('${k}',this.value)"></label>`;
    const cats=Object.keys(C).sort((x,y)=>+x-+y).map(c=>[c,Object.keys(C[c].acc).filter(a=>(L.A[a]||[]).length||on.has(a)).sort((x,y)=>+x-+y)]).filter(z=>z[1].length);
    return `<div class="bu-ph"><div><h2>${e(t.n||'Tax Credit')}</h2><span>Financing · Tax Credits</span></div><button type="button" class="x" aria-label="Close" data-k="tc.x" onclick="GroveBBCash.tc(null)">✕</button></div><div class="bu-pb">
      <div class="bu-res"><div><span>Qualifying Spend</span><b>${money(t.q)}</b></div><div><span>Minimum Spend</span>${t.met?'<b class="dn">Met</b>':`<b class="up">Short by ${money(t.short)}</b>`}</div><div class="e"><span>Expected</span><b>${money(t.x)}</b></div></div>
      ${f('Name','n',t.n||'')}<div class="bu-tw">${f('Rate','rate',raw.rate==null?'':B().pctS(t.rate),'placeholder="0%"')}${f('Minimum Spend','min',raw.min==null?'':money(t.min),'placeholder="$0.00"')}</div>${f('Rules As Of','at',t.at||'','type="date"')}
      <div class="bu-gh">Accounts That Qualify <b>${on.size}</b></div><div class="bu-acl">${cats.map(([c,A])=>{const n=A.filter(a=>on.has(a)).length,o=tcOpen.has(c);return `<div class="d"><input type="checkbox" data-k="tcc.${c}" aria-label="${e(C[c].name)}" ${n===A.length?'checked':''} ${n&&n<A.length?'data-mix="1"':''} ${dis} onchange="GroveBBCash.tcAcc('${A.join()}',this.checked)"><button type="button" class="g" data-k="tco.${c}" aria-expanded="${o}" onclick="GroveBBCash.tcFold('${c}')"><span>${e(C[c].name)}</span><span class="n">${money((F.X.cat[c]||{}).t||0)}</span><span class="ar">${o?'▾':'▸'}</span></button></div>${o?A.map(a=>`<label class="a"><input type="checkbox" data-k="tca.${a}" ${on.has(a)?'checked':''} ${dis} onchange="GroveBBCash.tcAcc('${a}',this.checked)"><span>${a} ${e(C[c].acc[a].name)}</span><span class="n">${money((F.X.acc[a]||{}).t||0)}</span></label>`).join(''):''}`}).join('')}</div></div>${ed?`<div class="bu-pf"><button type="button" class="bb-btn s" data-k="tcdel" onclick="GroveBBCash.tcDel()">Delete</button></div>`:''}`}
  let bkNew=0,bkPaste=false;
  function finHTML(){return `<div class="bu-ftb out">${U().sw('fs',['Sources','Rounds','Print'],fsub,'GroveBBCash.fsub','Financing')}</div>`+(fsub==='Rounds'?roundsHTML():fsub==='Print'?ppHTML():sourcesHTML())}
  const kindW=k=>k==='IN-KIND'?'In-Kind':(k||'GRANT')[0]+(k||'GRANT').slice(1).toLowerCase();
  // received, then pledged and not in yet, then the gap
  const fbar=(got,net,gap,W)=>{const pr=v=>(Math.max(0,v)/Math.max(W,1)*100).toFixed(2);return `<div class="bu-fbar"><i class="g" style="width:${pr(got)}%"></i><i class="p" style="width:${pr(net-got)}%"></i><i class="r" style="width:${pr(gap)}%"></i></div>`};
  function sourcesHTML(){const F=finFacts(),TC=credits(F),ed=B().canEdit(),dis=ed?'':'disabled';const f0=FN();
    let h=U().figs([['Budget',money(F.bud)],['Pledged',money(F.pl)],F.net!==F.pl&&['Net Received',money(F.net)],['Received',money(F.got),'big'],['Gap',money(F.gap),F.gap?'bad':''],TC.length&&['Expected Credit',money(r2(TC.reduce((s,t)=>s+t.x,0)))],TC.length&&['Gap After Credit',money(tcLeft(F,TC))],F.X.deferred&&['Deferred',money(F.X.deferred)]]);
    h+=`<div class="bb-card bu-sht bu-fb">${fbar(F.got,F.net,F.gap,Math.max(F.bud,F.pl,1))}<div class="lb"><span class="g">Received ${money(F.got)}</span><span>Pledged, After Fees ${money(F.net)}</span>${F.gap?`<span class="r">Gap ${money(F.gap)}</span>`:''}</div></div>`;
    const pct=v=>v==null||v===''?'':String(num(v));
    const rows=F.S.map(s=>{const inp=(f,v,ph,cls,lab)=>`<input class="bb-ci ${cls||''}" data-k="fs.${s.id}.${f}" aria-label="${lab||ph}" value="${e(v??'')}" placeholder="${ph}" ${dis} onchange="GroveBBCash.src('${s.id}','${f}',this.value)">`;const ik=s.kind==='IN-KIND',o=fOpen===s.id;
      let r=`<tr><td class="w0 fo">${ik?'':`<button type="button" class="bb-more bu-fold" data-k="fs.${s.id}.o" aria-expanded="${o}" aria-label="${o?'Close':'Open'} fees and payments for ${e(s.name||'this source')}" onclick="GroveBBCash.fopen('${s.id}')">${o?'▾':'▸'}</button>`}</td><td class="t">${inp('name',s.name,'Source','b')}</td><td class="ty" data-l="Type"><select class="bb-ci" data-k="fs.${s.id}.k" aria-label="Type" ${dis} onchange="GroveBBCash.src('${s.id}','kindv',this.value)">${KINDS.map(k=>`<option value="${k}" ${k===(s.kind||'GRANT')?'selected':''}>${kindW(k)}</option>`).join('')}</select></td>
        <td class="rd" data-l="Round"><select class="bb-ci" data-k="fs.${s.id}.rd" aria-label="Round" ${dis} onchange="GroveBBCash.src('${s.id}','rd',this.value)">${['Shoot','Finish'].map(k=>`<option ${rdOf(s)===k?'selected':''}>${k}</option>`).join('')}</select></td>
        <td class="n bam" data-l="Pledged">${inp('pledged',s.pledged!=null&&s.pledged!==''?money(s.pl):'','$0.00','n','Pledged')}</td><td class="n fe" ${ik?'':'data-l="Fees"'}>${ik?'':`<button type="button" class="bu-lk" data-k="fs.${s.id}.fe" aria-label="Fees for ${e(s.name||'this source')}" onclick="GroveBBCash.fopen('${s.id}')">${s.fee?r2(s.fee):0}%</button>`}</td><td class="n" data-l="Net Received"><b>${money(s.net)}</b></td><td class="n" data-l="Received">${money(s.got)}</td><td class="n" data-l="Outstanding">${money(s.out)}</td>
        <td class="cv" ${ik?'data-l="Covers"':s.exp.length||(s.rc||[]).length?'data-l="Expected"':''}>${ik?`<select class="bb-ci" data-k="fs.${s.id}.acct" aria-label="Covers" ${dis} onchange="GroveBBCash.src('${s.id}','acct',this.value)">${X_().acctOpts(s.acct).replace('Account…','Covers…')}</select>${s.acct?'':U().tg('x','r','Needs an Account')}`:e((s.rc||[]).map(r=>md(r.dt)).filter(Boolean).join(' · '))}</td><td class="w0 x">${ed?`<button type="button" class="bb-more" aria-label="Delete ${e(s.name||'this source')}" onclick="GroveBBCash.srcDel('${s.id}')">✕</button>`:''}</td></tr>`;
      if(o&&!ik)r+=`<tr class="sub"><td class="w0"></td><td colspan="10" class="t"><div class="bu-fee">${[['pf','Platform Fee %'],['sf','Fiscal Sponsor Fee %'],['cf','Card Processing %']].map(([k,l])=>`<label class="bu-f"><span>${l}</span><input class="bb-fld" data-k="fs.${s.id}.${k}" value="${e(pct(s[k]))}" placeholder="0" ${dis} onchange="GroveBBCash.src('${s.id}','${k}',this.value)"></label>`).join('')}<b>${money(s.pl)} − ${r2(s.fee)}% = ${money(s.net)} Net</b></div>
        ${(s.rc||[]).map((x,i)=>`<div class="bu-pay"><input type="date" class="bb-fld" data-k="fr.${s.id}.${i}.dt" aria-label="Payment Date" value="${e(x.dt||'')}" ${dis} onchange="GroveBBCash.rc('${s.id}',${i},'dt',this.value)"><input class="bb-fld n" data-k="fr.${s.id}.${i}.amt" aria-label="Payment Amount" value="${x.amt!=null&&x.amt!==''?money(num(x.amt)):''}" placeholder="$0.00" ${dis} onchange="GroveBBCash.rc('${s.id}',${i},'amt',this.value)"><span class="gz-sw sm" role="group" aria-label="Payment">${[['Received',false],['Expected',true]].map(([l,v])=>`<button type="button" data-k="fr.${s.id}.${i}.${l}" aria-pressed="${!!x.exp===v}" class="${!!x.exp===v?'on':''}" ${dis} onclick="GroveBBCash.rc('${s.id}',${i},'exp',${v})">${l}</button>`).join('')}</span>${ed?`<button type="button" class="bb-more" aria-label="Delete payment" onclick="GroveBBCash.rcDel('${s.id}',${i})">✕</button>`:''}</div>`).join('')}${ed?`<button type="button" class="bb-btn s da" data-k="fs.${s.id}.add" onclick="GroveBBCash.rcAdd('${s.id}')">+ Payment</button>`:''}</td></tr>`;
      return r}).join('');
    const ikS=F.S.some(s=>s.kind==='IN-KIND');
    h+=U().fold('fsrc','coin','Sources',F.S.length,()=>`<table class="bb-t bu-ta bu-src"><thead><tr><th class="w0"></th><th>Source</th><th class="ty">Type</th><th class="rd">Round</th><th class="n bam">Pledged</th><th class="n fe">Fees</th><th class="n">Net Received</th><th class="n">Received</th><th class="n">Outstanding</th><th class="cv">${ikS?'Expected · Covers':'Expected'}</th><th class="w0"></th></tr></thead><tbody>${rows||`<tr><td colspan="11" class="t">No Sources Yet</td></tr>`}
      <tr class="bb-tot"><td class="w0"></td><td class="t" colspan="3">Total</td><td class="n bam" data-l="Pledged">${money(F.pl)}</td><td class="fe"></td><td class="n" data-l="Net Received">${money(F.net)}</td><td class="n" data-l="Received">${money(F.got)}</td><td class="n" data-l="Outstanding">${money(r2(F.pl-F.got))}</td><td class="cv"></td><td class="w0"></td></tr></tbody></table>`,ed?`<button type="button" class="bb-btn s" data-k="srcadd" onclick="GroveBBCash.srcAdd()">+ Source</button>`:'');
    h+=creditsHTML(F,ed);
    // crowdfund rewards and backers: shown once there's a crowdfund source (or rewards already typed)
    if(F.S.some(s=>s.kind==='CROWDFUND')||(f0.rw||[]).length||(f0.bk&&f0.bk.names))h+=rewardsHTML(f0,ed,dis)+backersHTML(f0,ed,dis);
    const df=deferrals(F);if(df.length){const t=money(r2(df.reduce((s,x)=>s+x.amt,0)));h+=U().fold('fdef','','Deferrals',`${df.length} · ${t}`,()=>`<table class="bb-t bu-ta"><thead><tr><th>Who</th><th>Account</th><th class="n w4">Owed</th></tr></thead><tbody>${df.map(x=>`<tr><td class="t"><b>${e(x.d||'')}</b></td><td class="n9">${U().code(x.a)} ${e(U().dept(x.a))} · ${e((B().acctOf(x.a)||{}).name||'')}</td><td class="n">${money(r2(x.amt))}</td></tr>`).join('')}<tr class="bb-tot"><td colspan="2" class="t">Total Deferred</td><td class="n">${t}</td></tr></tbody></table>`)}
    return h}
  function rewardsHTML(f0,ed,dis){const RW=f0.rw||[];const tot=r2(RW.reduce((a,t)=>a+rwCost(t),0));const pend=rwFacts().filter(f=>f.acct).length,no=RW.filter(t=>rwCost(t)&&!t.acct).length;
    const ri=(t,k,ph,lab,mon)=>`<input class="bb-ci ${k==='tier'?'b':'n'}" data-k="rw.${t.id}.${k}" aria-label="${lab}" value="${e(mon&&t[k]!=null&&t[k]!==''?money(num(t[k])):t[k]??'')}" placeholder="${ph}" ${dis} onchange="GroveBBCash.rw('${t.id}','${k}',this.value)">`;
    return U().fold('frw','','Crowdfund Rewards',`${RW.length} · ${money(tot)}${no?` · ${no} Need${no===1?'s':''} an Account`:pend?` · ${pend} Waiting in Incoming`:tot?' · In the Budget':''}`,()=>`<table class="bb-t bu-ta bu-rw"><thead><tr><th>Tier</th><th class="n bam">Pledge</th><th class="n bk">Backers</th><th class="n bam">Cost Each</th><th class="n bam">Shipping Each</th><th class="n">Cost</th><th class="cv">Account</th><th class="w0"></th></tr></thead><tbody>${RW.map(t=>`<tr><td class="t">${ri(t,'tier','Tier Name','Tier')}</td><td class="n bam" data-l="Pledge">${ri(t,'pledge','$0.00','Pledge',1)}</td><td class="n bk" data-l="Backers">${ri(t,'n','0','Backers')}</td><td class="n bam" data-l="Cost Each">${ri(t,'cost','$0.00','Cost Each',1)}</td><td class="n bam" data-l="Shipping Each">${ri(t,'ship','$0.00','Shipping Each',1)}</td><td class="n" data-l="Cost"><b>${money(rwCost(t))}</b></td><td class="cv" data-l="Account"><select class="bb-ci" data-k="rw.${t.id}.acct" aria-label="Account" ${dis} onchange="GroveBBCash.rw('${t.id}','acct',this.value)">${X_().acctOpts(t.acct||'')}</select>${t.acct?'':U().tg('x','r','Needs an Account')}</td><td class="w0 x">${ed?`<button type="button" class="bb-more" aria-label="Delete tier" onclick="GroveBBCash.rwDel('${t.id}')">✕</button>`:''}</td></tr>`).join('')||`<tr><td colspan="8" class="t">No Tiers Yet</td></tr>`}
      ${RW.length?`<tr class="bb-tot"><td colspan="5" class="t">Total Reward Cost</td><td class="n">${money(tot)}</td><td class="cv"></td><td class="w0"></td></tr>`:''}</tbody></table>`,`${pend&&!no?`<button type="button" class="bb-btn s" data-k="rwinc" onclick="GroveBB.tab('Incoming')">Open Incoming</button>`:''}${ed?`<button type="button" class="bb-btn s" data-k="rwadd" onclick="GroveBBCash.rwAdd()">+ Tier</button>`:''}`)}
  // rec 83: a name and an amount per backer. They are kept as before, one per line, so Credits reads them as it did
  function backersHTML(f0,ed,dis){const K=backers(),kb=f0.bk||{},min=kb.min!=null&&kb.min!=='';const row=(b,i)=>`<tr><td class="t"><input class="bb-ci b" data-k="bk.${i}.n" aria-label="Backer Name" value="${e(b.n)}" placeholder="Name" ${dis} onpaste="GroveBBCash.bkPaste(event,${i})" onchange="GroveBBCash.bkSet(${i},'n',this.value)"></td><td class="n bam"><input class="bb-ci n" data-k="bk.${i}.amt" aria-label="Amount" value="${b.amt!=null?money(b.amt):''}" placeholder="$0.00" ${dis} onchange="GroveBBCash.bkSet(${i},'amt',this.value)"></td><td class="w3 cr">${min&&b.n&&!K.on.includes(b)?U().tg('Not in Credits','nc'):''}</td><td class="w0 x">${ed?`<button type="button" class="bb-more" aria-label="Remove ${e(b.n||'this backer')}" onclick="GroveBBCash.bkDel(${i})">✕</button>`:''}</td></tr>`;
    const L=K.all.concat(Array.from({length:bkNew},()=>({n:'',amt:null})));
    return U().fold('fbk','','Backers in Credits',K.all.length?`${K.on.length} of ${K.all.length} in Credits`:'',()=>`<div class="bu-bkh"><label class="bu-f"><span>Thanks Wording</span><input class="bb-fld" data-k="bkth" value="${e(kb.thanks||'')}" placeholder="With gratitude to our backers" ${dis} onchange="GroveBBCash.bk('thanks',this.value)"></label><label class="bu-ck"><input type="checkbox" data-k="bkmin" ${min?'checked':''} ${dis} onchange="GroveBBCash.bk('minOn',this.checked)"><b>Only Credit Backers From a Minimum Pledge</b></label>${min?`<input class="bb-fld mn" data-k="bkminv" aria-label="Minimum Pledge" value="${money(num(kb.min)||0)}" ${dis} onchange="GroveBBCash.bk('min',this.value)">`:''}</div>
      ${bkPaste?`<div class="bu-bkh"><label class="bu-f pa"><span>Names · one per line, an amount after a comma if you have it</span><textarea class="bb-fld" rows="5" data-k="bkpaste" placeholder="A. Moreno, 25&#10;B. Chen, 100"></textarea></label><span class="bu-inl"><button type="button" class="bb-btn s" data-k="bkpx" onclick="GroveBBCash.bkList()">Cancel</button><button type="button" class="bb-btn s k" data-k="bkpa" onclick="GroveBBCash.bkAddList()">Add Names</button></span></div>`:''}
      <table class="bb-t bu-ta bu-bkt"><thead><tr><th>Name</th><th class="n bam">Amount</th><th class="w3 cr"></th><th class="w0"></th></tr></thead><tbody>${L.map(row).join('')||`<tr><td colspan="4" class="t">No Backers Yet</td></tr>`}</tbody></table>`,ed?`<button type="button" class="bb-btn s" data-k="bklist" aria-expanded="${bkPaste}" onclick="GroveBBCash.bkList()">Paste a List</button><button type="button" class="bb-btn s" data-k="bkadd" onclick="GroveBBCash.bkAdd()">+ Backer</button>`:'')}
  const bkText=L=>L.filter(b=>b.n).map(b=>b.amt!=null?`${b.n}, ${b.amt}`:b.n).join('\n');
  // deferrals straight from the budget's Deferred tags, one line per person, on the version the gap is read on
  function deferrals(F){const L=B().LN(finV());const df=[];for(const a in L.A){const per={};L.A[a].forEach(r=>{if(r.k==='person')per[r.id]=r});const sum={};
      for(const r of L.A[a]){if(r.k!=='line')continue;const z=F.X.rows[r.id];if(!z||!z.def)continue;const k=r.pr||r.id;sum[k]=(sum[k]||{d:(per[r.pr]||r).d,tg:(z.tags||[]),a,amt:0});sum[k].amt+=z.s||0}
      df.push(...Object.values(sum))}return df}
  // Financing as it prints: sources, rewards, deferrals
  function sourcesPrint(){const F=finFacts(),f0=FN(),S_=X_().stat;const th=(L,r)=>`<thead><tr>${L.map((c,i)=>`<th style="${r(i)?'text-align:right':''}">${c}</th>`).join('')}</tr></thead>`;const sel=(v)=>`<select><option selected>${v}</option></select>`;
    let h=`<div class="bb-card bb-stats">${S_('Budget',money(F.bud))}${S_('Pledged',money(F.pl))}${F.net!==F.pl?S_('Net received',money(F.net)):''}${S_('Received',money(F.got))}${S_('Gap',money(F.gap))}${F.X.deferred?S_('Deferred',money(F.X.deferred)):''}</div>`;
    const kd=k=>k==='IN-KIND'?'In-kind':(k||'GRANT')[0]+(k||'GRANT').slice(1).toLowerCase(),acx=a=>{const t=document.createElement('select');t.innerHTML=X_().acctOpts(a);return e((t.options[t.selectedIndex]||{}).text||'')};
    h+=`<table>${th(['','Source','Type','Round','Pledged','Fees','Net received','Received','Outstanding',F.S.some(s=>s.kind==='IN-KIND')?'Expected · covers':'Expected',''],i=>i>=4&&i<=8)}<tbody>${F.S.map(s=>{const ik=s.kind==='IN-KIND';return `<tr><td></td><td style="font-weight:700"><input value="${e(s.name??'')}"></td><td>${sel(kd(s.kind))}</td><td>${sel(rdOf(s))}</td><td><input class="bb-ci n" value="${s.pledged!=null&&s.pledged!==''?money(s.pl):''}"></td><td class="n">${ik?'—':''}</td><td class="n" style="font-weight:900">${money(s.net)}</td><td class="n">${money(s.got)}</td><td class="n">${money(s.out)}</td><td>${ik?sel(acx(s.acct)):e(((s.rc||[]).map(r=>md(r.dt)).filter(Boolean)).join(' · '))}</td><td></td></tr>`}).join('')||`<tr><td colspan="11" style="padding:16px 10px;font-weight:700">No sources yet.</td></tr>`}
      <tr class="bb-tot"><td colspan="4">Total</td><td class="n">${money(F.pl)}</td><td></td><td class="n">${money(F.net)}</td><td class="n">${money(F.got)}</td><td class="n">${money(r2(F.pl-F.got))}</td><td colspan="2"></td></tr>${B().canEdit()?'<tr><td></td><td colspan="10"></td></tr>':''}</tbody></table>`;
    if(F.S.some(s=>s.kind==='CROWDFUND')||(f0.rw||[]).length||(f0.bk&&f0.bk.names)){const RW=f0.rw||[];const tot=r2(RW.reduce((a,t)=>a+rwCost(t),0));const pend=rwFacts().length,v=(t,k,m)=>`<input class="bb-ci ${k==='tier'?'':'n'}" value="${e(m&&t[k]!=null&&t[k]!==''?money(num(t[k])):t[k]??'')}">`;
      h+=`<table>${th(['Tier','Pledge','Backers','Cost each','Shipping each','Cost','Account',''],i=>i&&i<6)}<tbody>${RW.map(t=>`<tr><td style="font-weight:700">${v(t,'tier')}</td><td>${v(t,'pledge',1)}</td><td>${v(t,'n')}</td><td>${v(t,'cost',1)}</td><td>${v(t,'ship',1)}</td><td class="n" style="font-weight:900">${money(rwCost(t))}</td><td>${sel(acx(t.acct||''))}</td><td></td></tr>`).join('')||`<tr><td colspan="8" style="padding:14px 10px;font-weight:700">No tiers yet.</td></tr>`}
        <tr class="bb-tot"><td colspan="5">Total reward cost</td><td class="n">${money(tot)}</td><td colspan="2"></td></tr>${B().canEdit()?`<tr><td colspan="8">${tot?` <span style="font-weight:700;margin-left:10px">${pend?`${pend} waiting in Budget Incoming`:RW.some(t=>rwCost(t)&&!t.acct)?`${RW.filter(t=>rwCost(t)&&!t.acct).length} Needs an Account`:'In the Budget'}</span>`:''}</td></tr>`:''}</tbody></table>`}
    const df=deferrals(F);if(df.length)h+=`<table>${th(['Who','Account','Owed'],i=>i===2)}<tbody>${df.map(x=>`<tr><td style="font-weight:700">${e(x.d||'')}</td><td>${e(X_().acctName(x.a)||x.a)}</td><td class="n">${money(r2(x.amt))}</td></tr>`).join('')}<tr class="bb-tot"><td colspan="2">Total deferred</td><td class="n">${money(r2(df.reduce((s,x)=>s+x.amt,0)))}</td></tr></tbody></table>`;
    const TC=credits(F);if(TC.length)h+=`<table>${th(['Tax credit · expected','Rules as of','Rate','Qualifying spend','Minimum spend','Expected'],i=>i>=2)}<tbody>${TC.map(t=>`<tr><td style="font-weight:700">${e(t.n||'Tax Credit')}</td><td>${e(tcDate(t.at))}</td><td class="n">${B().pctS(t.rate)}</td><td class="n">${money(t.q)}</td><td class="n">${money(t.min)}${t.met?'':' · Short by '+money(t.short)}</td><td class="n">${money(t.x)}</td></tr>`).join('')}<tr class="bb-tot"><td colspan="5">Gap after credit</td><td class="n">${money(tcLeft(F,TC))}</td></tr></tbody></table>`;
    return h}

  // ---------- Rounds: Shoot (through wrap) and Finish (post + delivery), each round's net against what it needs
  function roundsHTML(){const F=finFacts(),N=roundNeed();
    const card=rd=>{const S=F.S.filter(s=>rdOf(s)===rd);const net=r2(S.reduce((a,s)=>a+s.net,0)),got=r2(S.reduce((a,s)=>a+s.got,0)),need=N[rd];const gap=r2(Math.max(0,need-net)),over=r2(Math.max(0,net-need));
      return U().sheet('',rd,rd==='Shoot'?'Prep Through Wrap':'Post and Delivery',`<div class="bu-in">${U().figs([['Needs',money(need)],['Net Pledged',money(net)],['Received',money(got)],gap?['Short',money(gap),'bad']:['Covered',over?'+'+money(over):'✓','ok']])}${fbar(Math.min(got,need),Math.min(net,need),gap,Math.max(need,net,1))}</div>
        <table class="bb-t bu-ta"><thead><tr><th>Source</th><th class="w3">Type</th><th class="n w4">Net Received</th></tr></thead><tbody>${S.map(s=>`<tr><td class="t"><b>${e(s.name||'Source')}</b></td><td>${kindW(s.kind)}</td><td class="n">${money(s.net)}</td></tr>`).join('')||`<tr><td colspan="3" class="t">No Sources in This Round</td></tr>`}<tr class="bb-tot"><td colspan="2" class="t">Total</td><td class="n">${money(net)}</td></tr></tbody></table>`)};
    return `<div class="bu-two">${card('Shoot')}${card('Finish')}</div>`}

  // ---------- Pitch packet: a print from the Financing Plan. Sections The Grove fills itself, and typed ones kept with the production.
  //   bbf.pp {on:[k], order:[k], tx:{k:text}, per:{recipient:paragraph}, who, v}
  const PP=[['cover','Cover letter',0],['title','Title page',1],['log','Logline & synopsis',0],['dir','Director’s statement',0],['hist','Project history',0],['bud','Budget top sheet',1],['sch','Schedule',1],['cast','Cast',1],['team','Team bios',1],['fest','Festival plan',1],['sup','Letters of support',0],['pledge','Pledge / commitment letter',0]];
  const PPN=Object.fromEntries(PP.map(x=>[x[0],x[1]]));const PPG=Object.fromEntries(PP.map(x=>[x[0],x[2]]));
  function ppCfg(){const f=FN();const p=Object.assign({on:PP.map(x=>x[0]),order:PP.map(x=>x[0]),tx:{},per:{},who:'',v:1},clone(f.pp||{}));p.order=p.order.filter(k=>PPN[k]).concat(PP.map(x=>x[0]).filter(k=>!p.order.includes(k)));return p}
  const dlv=()=>{const h=H();const r=h&&h.get('dlv');return (r&&r.d)||{}};
  const pkT=k=>{if(k==='log')return GroveDetails.get('logline');try{return String(((dlv().pk||{}).t||{})[k]||'').trim()}catch(x){return ''}};
  const paras=t=>String(t||'').split(/\n\s*\n|\n/).map(x=>x.trim()).filter(Boolean).map(x=>`<p>${e(x)}</p>`).join('');
  const nmOf=re=>{try{return [...new Set(B().people().filter(p=>re.test(p.role||'')&&p.name).map(p=>p.name))]}catch(x){return []}};
  const ttl=()=>{try{return title()}catch(x){return (window.PROD&&PROD.title)||''}};
  function ppPages(p){const T=p.tx||{};const co=((H()&&H().doc&&H().doc.settings)||{}).company||'';const dir=nmOf(/^director$/i),prod=nmOf(/^(co-?)?producers?$/i);const who=String(p.who||'').trim();
    const pg=(k,inner)=>`<section class="prpage portrait bbp ppk"><div class="pp-in">${inner}</div></section>`;
    const B_={
      cover:()=>pg('cover',`<div class="pp-date">${e(new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}))}</div><h2 class="pp-h">Dear ${e(who||'friend of the film')},</h2>${paras(T.cover)||'<p></p>'}${who&&(p.per||{})[who]?paras(p.per[who]):''}<p class="pp-sig">${e(prod[0]||'')}<br>${prod[0]?'Producer':''}${co?(prod[0]?', ':'')+e(co):''}</p>`),
      title:()=>pg('title',`<div class="pp-title"><h1>${e(ttl())}</h1>${pkT('log')?`<p class="pp-log">${e(pkT('log'))}</p>`:''}${dir.length?`<div>Directed by ${e(dir.join(', '))}</div>`:''}${prod.length?`<div>Produced by ${e(prod.join(', '))}</div>`:''}${co?`<div>${e(co)}</div>`:''}</div>`),
      log:()=>pg('log',`<h2 class="pp-h">Logline</h2>${paras(pkT('log'))}<h2 class="pp-h">Synopsis</h2>${paras(T.syn||pkT('syL')||pkT('syS'))}`),
      dir:()=>pg('dir',`<h2 class="pp-h">Director’s statement</h2>${paras(T.dir||pkT('stmt'))}`),
      hist:()=>pg('hist',`<h2 class="pp-h">Project history</h2>${paras(T.hist)}`),
      bud:()=>{const X=B().calc(),C=B().chart();const R=Object.keys(X.cat).filter(k=>X.cat[k].t).sort();return pg('bud',`<h2 class="pp-h">Budget top sheet</h2><table class="pp-t"><thead><tr><th>Acct</th><th>Category</th><th style="text-align:right">Total</th></tr></thead><tbody>${R.map(k=>`<tr><td>${e(k)}</td><td>${e((C[k]||{}).name||'')}</td><td style="text-align:right">${money(X.cat[k].t)}</td></tr>`).join('')}${X.cont?`<tr><td></td><td>Contingency</td><td style="text-align:right">${money(X.cont)}</td></tr>`:''}<tr class="pp-gt"><td></td><td>Grand total</td><td style="text-align:right">${money(X.total)}</td></tr></tbody></table>`)},
      sch:()=>{const C=cal();let rows='';try{const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b);rows=ks.map(k=>{const d=DAYS[k]||{};const locs=[...new Set((dayBoard()[k]||[]).map(x=>(S[x.sc||x]||{}).loc).filter(Boolean))].join(' · ');return `<tr><td>Day ${k}</td><td>${e(d.iso?wmd(d.iso):'')}</td><td>${e(locs)}</td></tr>`}).join('')}catch(x){}
        const span=(a,L)=>L&&L.length?`<tr><td>${a}</td><td colspan="2">${e(md(L[0]))}${L.length>1?' – '+e(md(L[L.length-1])):''}</td></tr>`:'';
        return pg('sch',`<h2 class="pp-h">Schedule</h2>${C?`<table class="pp-t"><tbody>${span('Prep',C.prep)}${span('Shoot',C.shoot)}${span('Wrap',C.wrap)}${span('Post',C.post)}${span('Delivery',C.deliv)}</tbody></table>`:''}${rows?`<h3 class="pp-h3">Shoot days</h3><table class="pp-t"><tbody>${rows}</tbody></table>`:''}`)},
      cast:()=>{let P=[];try{P=B().people().filter(x=>x.kind==='cast'&&x.role)}catch(x){}return pg('cast',`<h2 class="pp-h">Cast</h2><table class="pp-t"><tbody>${P.map(x=>`<tr><td style="font-weight:700">${e(x.role)}</td><td>${e(x.name||'To be cast')}</td></tr>`).join('')||'<tr><td>Casting is under way.</td></tr>'}</tbody></table>`)},
      team:()=>{const pk=dlv().pk||{};let L=Array.isArray(pk.bios)?pk.bios.filter(b=>b.n):[];if(!L.length){const P=B().people().filter(x=>x.kind==='crew'&&/^(director|(co-?)?producers?|dp|director of photography|editor|production designer|composer)$/i.test(x.role||'')&&x.name);L=P.map(x=>({n:x.name,r:x.role,t:''}))}
        return pg('team',`<h2 class="pp-h">Team</h2>${L.map(b=>`<div class="pp-bio"><b>${e(b.n)}</b>${b.r?` · ${e(b.r)}`:''}${b.t?paras(b.t):''}</div>`).join('')||'<p>No team bios yet.</p>'}`)},
      fest:()=>{let L=[];try{L=window.GroveFest&&GroveFest.targets?GroveFest.targets():[]}catch(x){}return pg('fest',`<h2 class="pp-h">Festival plan</h2>${L.length?`<table class="pp-t"><tbody>${L.map(w=>`<tr><td style="font-weight:700">${e(w.name)}</td><td>${e(w.when||'')}</td></tr>`).join('')}</tbody></table>`:'<p>No festival targets yet.</p>'}`)},
      sup:()=>pg('sup',`<h2 class="pp-h">Letters of support</h2>${paras(T.sup)}`),
      pledge:()=>pg('pledge',`<h2 class="pp-h">How to give</h2>${paras(T.pledge)}`)};
    return p.order.filter(k=>p.on.includes(k)).map(k=>B_[k]()).join('')}
  function ppSrc(){const p=ppCfg();const h=ppPages(p);const who=String(p.who||'').trim();const ini=who?'_'+who.split(/\s+/).filter(Boolean).map(x=>x[0]).join('').toUpperCase():'';const d=new Date(),p2=n=>String(n).padStart(2,'0');
    const file=`${typeof fnSafe==='function'?fnSafe(ttl()):ttl()}_Pitch Packet_V${Math.max(1,parseInt(p.v,10)||1)}_${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}${ini}`;
    return {h,sel:h?[['pp','Pitch packet']]:[],opt:{bw:!!wmCfgB().bw,prep:''},file}}
  const ppCss=`.ppk .pp-in{font:11.5pt/1.55 Lato,sans-serif;color:#111;padding:.3in .35in}.ppk .pp-h{font:600 22pt 'EB Garamond',serif;margin:0 0 12pt}.ppk .pp-h3{font:600 14pt 'EB Garamond',serif;margin:16pt 0 6pt}.ppk p{margin:0 0 9pt}.ppk .pp-date{text-align:right;margin-bottom:24pt}.ppk .pp-sig{margin-top:28pt}
    .ppk .pp-title{text-align:center;margin-top:2.4in}.ppk .pp-title h1{font:600 40pt 'EB Garamond',serif;margin:0 0 16pt}.ppk .pp-title div{margin-top:6pt;font-weight:700}.ppk .pp-log{font:italic 14pt 'EB Garamond',serif;max-width:5in;margin:0 auto 22pt}
    .ppk .pp-t{border-collapse:collapse;width:100%}.ppk .pp-t th{background:#111;color:#fff;text-align:left;padding:5pt 7pt;font-size:9pt;text-transform:uppercase;letter-spacing:.04em}.ppk .pp-t td{padding:5pt 7pt;border-bottom:1px solid #ddd}.ppk .pp-gt td{font-weight:900;border-top:1.5px solid #111}.ppk .pp-bio{margin-bottom:12pt}`;
  let ppQ=null;function ppQueue(){clearTimeout(ppQ);ppQ=setTimeout(()=>{const el=document.getElementById('bbPP');if(el&&window.GrovePrint){if(!document.getElementById('ppCss')){const st=document.createElement('style');st.id='ppCss';st.textContent=ppCss;document.head.appendChild(st)}if(window.GroveBBPrint)GroveBBPrint.zoom(el);GrovePrint.preview(el,ppSrc)}},80)}
  function ppHTML(){const p=ppCfg(),ed=B().canEdit(),dis=ed?'':'disabled';const F=finFacts();const who=String(p.who||'').trim();
    const names=[...new Set(F.S.map(s=>String(s.name||'').trim()).filter(Boolean))];
    const list=p.order.map((k,i)=>`<div class="bu-pk"><label class="bu-ck"><input type="checkbox" data-k="pp.${k}" ${p.on.includes(k)?'checked':''} ${dis} onchange="GroveBBCash.pp('on','${k}',this.checked)"><b>${e(U().tw(PPN[k]).replace(/ Of /g,' of '))}</b></label>${PPG[k]?'<span class="bb-src">The Grove</span>':U().tg('Typed','nc')}${ed?`<button type="button" class="bb-more" data-k="pu.${k}" aria-label="Move ${e(PPN[k])} up" ${i?'':'disabled'} onclick="GroveBBCash.pp('mv','${k}',-1)">↑</button><button type="button" class="bb-more" data-k="pd.${k}" aria-label="Move ${e(PPN[k])} down" ${i<p.order.length-1?'':'disabled'} onclick="GroveBBCash.pp('mv','${k}',1)">↓</button>`:''}</div>`).join('');
    const ta=(k,l,ph,v,fn)=>`<label class="bu-f"><span>${l}</span><textarea class="bb-fld" rows="${fn?3:4}" data-k="pt.${fn?'per':k}" aria-label="${l}" placeholder="${ph||''}" ${dis} onchange="GroveBBCash.pp('${fn||'tx'}','${fn?'':k}',this.value)">${e(v!=null?v:(p.tx||{})[k]||'')}</textarea></label>`;
    const typed=[];if(p.on.includes('cover'))typed.push(ta('cover','Cover Letter','The letter every recipient gets'));if(who&&p.on.includes('cover'))typed.push(ta('per',`Paragraph for ${e(who)} Only`,'',(p.per||{})[who]||'','per'));
    if(p.on.includes('log')||p.on.includes('title'))typed.push(`<div class="bu-f"><span>Logline</span>${GroveDetails.line('logline',e)}</div>`);if(p.on.includes('log'))typed.push(ta('syn','Synopsis',pkT('syL')||pkT('syS')?'From the press kit':''));if(p.on.includes('dir'))typed.push(ta('dir','Director’s Statement',pkT('stmt')?'From the press kit':''));
    if(p.on.includes('hist'))typed.push(ta('hist','Project History'));if(p.on.includes('sup'))typed.push(ta('sup','Letters of Support','Who supports the film, and what they said'));if(p.on.includes('pledge'))typed.push(ta('pledge','Pledge / Commitment Letter','Account name, and the fiscal sponsor if there is one'));
    ppQueue();
    return `<div class="bbpr bu-pr"><div class="opts">${U().sheet('note','Pitch Packet','',`<div class="bu-in two"><label class="bu-f"><span>Prepared For</span><input class="bb-fld" list="ppWho" data-k="ppwho" value="${e(who)}" placeholder="No One" ${dis} onchange="GroveBBCash.pp('who','',this.value)"><datalist id="ppWho">${names.map(n=>`<option value="${e(n)}">`).join('')}</datalist></label><label class="bu-f v"><span>Packet Version</span><input class="bb-fld" data-k="ppv" value="${e(p.v||1)}" ${dis} onchange="GroveBBCash.pp('v','',this.value)"></label></div>${list}`)}${typed.length?U().fold('ppw','note','Your Words','',()=>`<div class="bu-in col">${typed.join('')}</div>`):''}</div>
      <div class="prev"><div class="bu-ftb out">${GrovePrint.bwToggle()}<button type="button" class="bb-btn o end" data-k="ppgo" ${p.on.length?'':'disabled'} onclick="GroveBBCash.ppPrint()">Download PDF</button></div><div id="bbPP" class="pv"></div></div></div>`}

  // ---------- Daily Hot Costs (optional)
  const HC=[['cot','Cast overtime'],['hrs','Company shooting hours'],['mp','Meal penalty'],['bg','Background & stand-ins'],['cat','Catering'],['med','Media / raw stock'],['un','Unanticipated']];
  function hotBudget(){const L=B().LN(B().BB().cv),X=B().calc(L);const g=B().G();const sd=+g.SD||1;const o={cot:0,hrs:0,mp:0,bg:0,cat:0,med:0,un:0};
    for(const a in L.A){const ac=B().acctOf(a);if(!ac)continue;const n=+B().oldOf(a);for(const r of L.A[a]){if(r.k!=='line')continue;const z=X.rows[r.id];if(!z||z.def)continue;const t=z.t||0;
      if(/meal penalt/i.test(r.d||'')){o.mp+=t;continue}
      if(n>=1400&&n<1500&&r.ph==='Overtime'){o.cot+=t;continue}
      if(n>=2000&&n<2100){o.bg+=t;continue}
      if(n===3416||n===3415){o.cat+=t;continue}
      if(n===2610||(n===2611&&/media|card|drive/i.test(r.d||''))){o.med+=t;continue}
      if(n>=2100&&n<4000&&ac.labor&&r.ph==='Shoot')o.hrs+=t}}
    for(const k in o)o[k]=r2(o[k]/sd);return o}
  function hotDay(d){const h=H();return Object.assign({act:{}},clone((h&&h.sens('bbh~'+d))||{}))}
  function hotActual(d,bud){const o=hotDay(d);const iso_=(typeof DAYS!=='undefined'&&DAYS[d]&&DAYS[d].iso)||'';const x=X_().X();const E=X_().entries(x).filter(r=>(iso_&&r.dt===iso_)||String(r.dpr)===String(d));
    const sumA=f=>r2(E.filter(r=>f(+B().oldOf(r.acct))).reduce((s,r)=>s+r.amt,0));const C=window.GroveBBCost?GroveBBCost.C():{draws:[]};
    const auto={cat:sumA(a=>a===3416||a===3415),med:sumA(a=>a===2610),un:r2((C.draws||[]).filter(z=>!z.hold&&iso_&&z.dt===iso_).reduce((s,z)=>s+(num(z.amt)||0),0))};
    const A={};for(const [k] of HC){const t=o.act[k];A[k]=t!=null&&t!==''?{v:+t,typed:true}:auto[k]!=null&&(auto[k]||k==='un')?{v:auto[k]}:{v:null}}return A}
  const clk=m0=>{if(m0==null||isNaN(m0))return '';let m=((Math.round(m0)%1440)+1440)%1440;const h=Math.floor(m/60),mm=m%60;return `${h%12||12}:${String(mm).padStart(2,'0')} ${h>=12?'PM':'AM'}`};
  
  const dur=m0=>{if(m0==null||isNaN(m0))return '';const m=Math.round(m0);const h=Math.floor(m/60),mm=m%60;return `${h} hr${mm?` ${mm} min`:''}`};
  const pg8=n=>{n=+n||0;const w=Math.floor(n/8),r=n%8;return w&&r?`${w} ${r}/8`:w?`${w}`:r?`${r}/8`:'0'};
  const dayKs=()=>{try{return Object.keys(DAYS).map(Number).sort((a,b)=>a-b)}catch(z){return []}};
  // one shoot day's numbers, for the screen and the print
  function hotFacts(d,ks){const bud=hotBudget(),A=hotActual(d,bud),prev={};for(const k of ks){if(k>=d)break;const Ak=hotActual(k,bud);for(const [c] of HC)if(Ak[c].v!=null)prev[c]=r2((prev[c]||0)+(bud[c]-Ak[c].v))}
    let tB=0,tA=0,tP=0,tIn=0;const R=HC.map(([k,l])=>{const no=A[k].v==null,v=no?0:r2(bud[k]-A[k].v);tB+=bud[k];if(!no){tA+=A[k].v;tIn+=bud[k]}tP+=prev[k]||0;return {k,l,no,v,bud:bud[k],a:A[k].v,typed:A[k].typed,prev:prev[k]||0,all:r2(v+(prev[k]||0))}});
    const today=r2(tIn-tA);return {R,tB:r2(tB),tA:r2(tA),tP:r2(tP),today,todate:r2(today+tP),any:R.some(r=>!r.no&&(r.typed||r.k!=='un'||r.a))}}
  function hotWho(d){let ppl=[];try{ppl=GrovePeople.named().map(p=>({n:p.name,r:((p.roles||[])[0]||{}).title||p.role||''}))}catch(z){}return {ppl,appr:hotDay(d).by||((ppl.find(p=>/^producer$/i.test(p.r))||{}).n)||''}}
  function hotDPR(d){let F=null;try{F=window.GroveDPR&&GroveDPR.facts(d)}catch(z){}if(!F)return null;const T=F.tm.T,P=F.pr,m=F.media;const rows=P.A.rows,shot=rows.filter(r=>r.st==='Shot').length,pgs=rows.reduce((s,r)=>s+(r.e8||0),0),beh=rows.filter(r=>(r.typed||P.A.filed)&&(r.st==='Not shot'||r.st==='Part')).length;
    return {hours:dur(F.tm.total),H:[['Crew Call',clk(T.call.v)],['First Shot',clk(T.first.v)],['Lunch',T.m1i.v!=null?`${clk(T.m1i.v)} – ${clk(T.m1o.v)}`:''],['Camera Wrap',clk(T.wrap.v)],['Last Out',clk(T.out.v)],['Hours',dur(F.tm.total)]],shot:`${shot} of ${rows.length} Shot`,S:[['Scenes · Scheduled',rows.length],['Scenes · Shot',P.today.n],['Pages · Scheduled',pg8(pgs)],['Pages · Shot',pg8(P.today.pg)],['Schedule',beh?`${beh} Scene${beh===1?'':'s'} Behind`:'On Schedule']],
      md:m.cards?`${m.cards} Card${m.cards===1?'':'s'}`:m.rolls?`${m.rolls} Roll${m.rolls===1?'':'s'}`:'',M:(m.cards||!m.rolls?[['Cards Used',m.cards||0],['Footage',m.gb?m.gb+' GB':'']]:[['Rolls',m.rolls],['Feet',m.ft]]).concat([['Backed Up',m.bk?`${m.bk} Cop${m.bk===1?'y':'ies'}`:'']])}}
  const NE='<span class="bu-ne">Not Entered</span>';
  function hotHTML(){const ks=dayKs();if(!ks.length)return `<p class="bu-big">No Shoot Days Yet</p>`;
    if(hday==null||!ks.includes(+hday)){const t=X_().today();const i=ks.findIndex(k=>DAYS[k].iso===t);hday=i>=0?ks[i]:ks[0]}
    const d=hday,i=ks.indexOf(d),ed=B().canEdit(),par=X_().par;const H_=hotFacts(d,ks),{ppl,appr}=hotWho(d);const lab=k=>`Day ${ks.indexOf(k)+1} of ${ks.length}${DAYS[k].iso?' · '+wmd(DAYS[k].iso):''}`;
    let h=`<div class="bu-ftb out"><select class="bb-fld b" data-k="hday" aria-label="Shoot Day" onchange="GroveBBCash.hday(this.value)">${ks.map(k=>`<option value="${k}" ${k===d?'selected':''}>${e(lab(k))}</option>`).join('')}</select>${i>0?`<button type="button" class="bb-btn s" data-k="hprev" onclick="GroveBBCash.hday(${ks[i-1]})">‹ Day ${i}</button>`:''}${i<ks.length-1?`<button type="button" class="bb-btn s" data-k="hnext" onclick="GroveBBCash.hday(${ks[i+1]})">Day ${i+2} ›</button>`:''}${window.GroveDPR?`<button type="button" class="bu-lk end" data-k="hdpr" onclick="GroveDPR.open(${d})">DPR Day ${i+1} ›</button>`:''}</div>`;
    h+=`<div class="bb-stats bu-figs">${B().fig('Today',H_.any?par(H_.today):NE,H_.today<0?'bad':'')}${B().fig('To Date',par(H_.todate),H_.todate<0?'bad':'')}<div><span class="bb-lbl">Approved By</span><select class="bb-fld" data-k="happr" aria-label="Approved By" ${ed?'':'disabled'} onchange="GroveBBCash.appr(this.value)"><option value=""></option>${ppl.map(p=>`<option value="${e(p.n)}" ${p.n===appr?'selected':''}>${e(p.n)}${p.r?' · '+e(p.r):''}</option>`).join('')}</select></div></div>`;
    const C2=['As Budgeted','Actual','Today (Over) Under','Previous','Grand Total'];
    h+=U().fold('hcc','coin','Costs',HC.length,()=>`<table class="bb-t bu-ta bu-hc"><thead><tr><th></th>${C2.map(c=>`<th class="n">${c}</th>`).join('')}</tr></thead><tbody>${H_.R.map(r=>`<tr><td class="t"><b>${U().tw(r.l)}</b></td><td class="n" data-l="${C2[0]}">${money(r.bud)}</td><td class="n" data-l="Actual"><input class="bb-ci n ${r.typed?'b':''} ${r.no?'ne':''}" data-k="hc.${d}.${r.k}" aria-label="Actual, ${e(r.l)}" value="${r.no?'':money(r.a)}" placeholder="Not Entered" ${ed?'':'disabled'} onchange="GroveBBCash.hc('${r.k}',this.value)"></td><td class="n ${r.v<0?'bb-bad':''}" ${r.no?'':`data-l="${C2[2]}"`}>${r.no?'':par(r.v)}</td><td class="n" data-l="Previous">${par(r.prev)}</td><td class="n ${r.all<0?'bb-bad':''}" data-l="Grand Total">${par(r.all)}</td></tr>`).join('')}
      <tr class="bb-tot"><td class="t">Total</td><td class="n" data-l="${C2[0]}">${money(H_.tB)}</td><td class="n" data-l="Actual">${H_.any?money(H_.tA):NE}</td><td class="n" data-l="${C2[2]}">${H_.any?par(H_.today):''}</td><td class="n" data-l="Previous">${par(H_.tP)}</td><td class="n" data-l="Grand Total">${par(H_.todate)}</td></tr></tbody></table>`);
    const F=hotDPR(d);if(F){const g=L=>()=>`<div class="bu-in">${U().figs(L.map(([l,v])=>[l,v===''||v==null?'—':v]))}</div>`;h+=U().fold('hch','clock','Hours',F.hours,g(F.H))+U().fold('hcs','','Scenes &amp; Pages',F.shot,g(F.S))+U().fold('hcm','','Media',F.md,g(F.M),'',false)}
    return h}
  // one day as it prints
  function hotPrint(d0){const ks=dayKs();if(!ks.length)return '';const d=ks.includes(+d0)?+d0:ks[0];const par=X_().par,S_=X_().stat,H_=hotFacts(d,ks),{appr}=hotWho(d);
    return `<div class="bb-card bb-stats">${S_('Today',par(H_.today))}${S_('To date',par(H_.todate))}<div><span class="bb-lbl">Approved by</span></div></div><table><thead><tr>${['','As budgeted','Actual','Today (over) under','Previous','Grand total'].map((c,j)=>`<th style="${j?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${H_.R.map(r=>`<tr><td style="font-weight:700">${r.l}</td><td class="n">${money(r.bud)}</td><td style="width:130px"><input class="bb-ci n" value="${r.no?'':money(r.a)}"></td><td class="n ${r.v<0?'bb-bad':''}">${r.no?'':par(r.v)}</td><td class="n">${par(r.prev)}</td><td class="n ${r.all<0?'bb-bad':''}">${par(r.all)}</td></tr>`).join('')}
      <tr class="bb-tot"><td>Total</td><td class="n">${money(H_.tB)}</td><td class="n">${money(H_.tA)}</td><td class="n">${par(H_.today)}</td><td class="n">${par(H_.tP)}</td><td class="n">${par(H_.todate)}</td></tr></tbody></table>`}

  const api={cal,plan,periods,TIMINGS,FN,finFacts,credits,panOn,panHTML,
    tc(id){tcSel=tcSel===id?null:id;B().render2()},tcFold(c){tcOpen.has(c)?tcOpen.delete(c):tcOpen.add(c);B().render2()},
    tcAdd(){const id=B().nid();openSec('ftc');tcSel=id;mut('bbf',FN,o=>{o.tc=(o.tc||[]).concat([{id,n:'',rate:null,min:null,ac:[],at:X_().today()}])});setTimeout(()=>{const x=document.querySelector('#pp [data-k="tc.n"]');if(x)x.focus()},40)},
    tcSet(k,v){mut('bbf',FN,o=>{const t=(o.tc||[]).find(z=>z.id===tcSel);if(!t)return false;t[k]=k==='rate'||k==='min'?num(String(v).replace('%','')):String(v||'').slice(0,80)})},
    tcAcc(A,on){mut('bbf',FN,o=>{const t=(o.tc||[]).find(z=>z.id===tcSel);if(!t)return false;const s=new Set(t.ac||[]);for(const a of String(A).split(','))on?s.add(a):s.delete(a);t.ac=[...s].sort()})},
    tcDel(){const id=tcSel;tcSel=null;mut('bbf',FN,o=>{o.tc=(o.tc||[]).filter(z=>z.id!==id);if(!o.tc.length)delete o.tc})},
    pageFor(o){return printHTML(o)},
    sub(s){sub=s;B().render2()},view(v){view=v;B().render2()},gran(g){gran=g;B().render2()},win(w){win=w;B().render2()},ver(v){pv=v;B().render2()},
    first(v){if(!/^\d{4}-\d\d-\d\d$/.test(v))return;const h=H();if(h.isOwner&&h.isOwner())h.update({settings:Object.assign({},h.doc.settings||{},{first:v})});mut('bbcf',CF,o=>{o.first=v})},
    note(k,v){mut('bbcf',CF,o=>{o.notes=o.notes||{};if(String(v).trim())o.notes[k]=String(v).slice(0,40);else delete o.notes[k]})},
    timing(a,v){mut('bbcf',CF,o=>{if(v)o.t[a]=v;else delete o.t[a]})},
    srcAdd(){fOpen=null;openSec('fsrc');mut('bbf',FN,o=>{o.src.push({id:B().nid(),name:'',kind:'GRANT',pledged:null,rc:[]})});setTimeout(()=>{const L=[...document.querySelectorAll('[data-k$=".name"]')].filter(i=>!i.value);if(L[0])L[0].focus()},30)},
    src(id,f,v){mut('bbf',FN,o=>{const s=o.src.find(z=>z.id===id);if(!s)return false;if(f==='kind'){s.kind=KINDS[(KINDS.indexOf(s.kind||'GRANT')+1)%KINDS.length]}else if(f==='kindv'){if(KINDS.includes(v))s.kind=v}else if(f==='pledged')s.pledged=num(v);else if(f==='pf'||f==='sf'||f==='cf')s[f]=num(v);else s[f]=v})},
    srcDel(id){mut('bbf',FN,o=>{o.src=o.src.filter(z=>z.id!==id)})},fopen(id){fOpen=fOpen===id?null:id;B().render2()},
    rcAdd(id){mut('bbf',FN,o=>{const s=o.src.find(z=>z.id===id);if(!s)return false;s.rc=(s.rc||[]).concat([{dt:X_().today(),amt:null,exp:false}])})},
    rc(id,i,f,v){mut('bbf',FN,o=>{const s=o.src.find(z=>z.id===id);const r=s&&(s.rc||[])[i];if(!r)return false;r[f]=f==='amt'?num(v):v})},
    rcDel(id,i){mut('bbf',FN,o=>{const s=o.src.find(z=>z.id===id);if(!s)return false;s.rc.splice(i,1)})},
    hday(d){hday=+d;B().render2()},
    fsub(v){fsub=v;B().render2()},goFin(v){sub='Financing';fsub=v||'Sources';try{GroveBB.tab('Cash Flow & Financing')}catch(x){}B().render2()},
    rwAdd(){openSec('frw');mut('bbf',FN,o=>{o.rw=(o.rw||[]).concat([{id:B().nid(),tier:'',pledge:null,n:null,cost:null,ship:null}])})},
    rw(id,k,v){mut('bbf',FN,o=>{const t=(o.rw||[]).find(z=>z.id===id);if(!t)return false;t[k]=k==='tier'||k==='acct'?String(v||'').trim():num(v)})},
    rwDel(id){mut('bbf',FN,o=>{o.rw=(o.rw||[]).filter(z=>z.id!==id)})},
    rwAcc(id){const f=rwFacts().find(x=>x.key===id);if(!f||!f.acct||!B().canEdit())return;let ok=false;GroveBB.mutL(Lx=>{GroveBB.putRow(Lx,z=>z.rw===id,f.acct,{d:f.lab,r:f.amt},(M,z)=>(M.A[f.acct]=M.A[f.acct]||[]).push(Object.assign({k:'line',a:1,u:'Allow',x:1,rw:id},z)));ok=true},1);if(!ok)return;mut('bbf',FN,o=>{o.rwb=Object.assign({},o.rwb||{},{[id]:f.s});if(o.rwd)delete o.rwd[id]})},
    rwDeny(id){const f=rwFacts().find(x=>x.key===id);if(!f)return;mut('bbf',FN,o=>{o.rwd=Object.assign({},o.rwd||{},{[id]:f.s})})},
    // backers as rows: a name, an amount; a pasted list makes a row of each line
    bkPut(L){mut('bbf',FN,o=>{o.bk=Object.assign({},o.bk||{});o.bk.names=bkText(L)})},
    bkSet(i,f,v){const L=backers().all.map(b=>({n:b.n,amt:b.amt}));if(!L[i]){if(f!=='n'||!String(v).trim())return;bkNew=Math.max(0,bkNew-1);L[i]={n:'',amt:null}}if(f==='n')L[i].n=String(v).replace(/[\n;]/g,' ').trim();else L[i].amt=String(v).trim()===''?null:num(v);api.bkPut(L)},
    bkDel(i){const L=backers().all;if(i>=L.length){bkNew=Math.max(0,bkNew-1);B().render2();return}api.bkPut(L.filter((b,j)=>j!==i))},
    bkAdd(){if(!B().canEdit())return;if(!bkNew)bkNew=1;openSec('fbk');B().render2();setTimeout(()=>{const x=document.querySelector(`[data-k="bk.${backers().all.length}.n"]`);if(x)x.focus()},30)},
    bkPaste(ev,i){const t=(ev.clipboardData||{getData(){return ''}}).getData('text');if(!/\n/.test(t.trim()))return;ev.preventDefault();const L=backers().all;const add=bkRead(t);bkNew=0;api.bkPut(L.slice(0,i).concat(add,L.slice(i+(L[i]?1:0))))},
    bkList(){bkPaste=!bkPaste;if(bkPaste)openSec('fbk');B().render2();if(bkPaste)setTimeout(()=>{const x=document.querySelector('[data-k="bkpaste"]');if(x)x.focus()},30)},
    bkAddList(){const x=document.querySelector('[data-k="bkpaste"]');const L=bkRead(x?x.value:'');bkPaste=false;if(L.length)api.bkPut(backers().all.concat(L));else B().render2()},
    rwInc(){return rwFacts().length},rwList:()=>rwFacts().filter(f=>f.acct).map(f=>[f.key,f.lab,money(f.amt)]),cfv,incRows,backers,
    bk(k,v){mut('bbf',FN,o=>{o.bk=Object.assign({},o.bk||{});if(k==='minOn'){if(v)o.bk.min=o.bk.min!=null&&o.bk.min!==''?o.bk.min:25;else delete o.bk.min}else if(k==='min')o.bk.min=num(v);else o.bk[k]=String(v||'')})},
    pp(k,a,v){mut('bbf',FN,o=>{const p=Object.assign({on:PP.map(x=>x[0]),order:PP.map(x=>x[0]),tx:{},per:{},who:'',v:1},o.pp||{});p.order=p.order.filter(x=>PPN[x]).concat(PP.map(x=>x[0]).filter(x=>!p.order.includes(x)));
      if(k==='on'){const S=new Set(p.on);if(v)S.add(a);else S.delete(a);p.on=p.order.filter(x=>S.has(x))}
      else if(k==='mv'){const i=p.order.indexOf(a),j=i+v;if(i<0||j<0||j>=p.order.length)return false;[p.order[i],p.order[j]]=[p.order[j],p.order[i]]}
      else if(k==='tx')p.tx=Object.assign({},p.tx,{[a]:String(v||'')});else if(k==='per'){if(!String(p.who||'').trim())return false;p.per=Object.assign({},p.per,{[String(p.who).trim()]:String(v||'')})}
      else if(k==='who')p.who=String(v||'').trim();else if(k==='v')p.v=Math.max(1,parseInt(v,10)||1);o.pp=p})},
    ppPrint(){if(!window.GrovePrint)return;if(!document.getElementById('ppCss')){const st=document.createElement('style');st.id='ppCss';st.textContent=ppCss;document.head.appendChild(st)}GrovePrint.print(ppSrc).then(()=>B().render2(),()=>B().render2())},ppSrc,
    hc(k,v){const d=hday;mut('bbh~'+d,()=>hotDay(d),o=>{const s=String(v).trim();if(s===''){delete o.act[k];return}const n=num(s.replace(/[()]/g,''));if(n==null)return false;o.act[k]=n})},
    appr(v){const d=hday;mut('bbh~'+d,()=>hotDay(d),o=>{o.by=v})},
    // Development · Financing Plan opens here
    openFin(){sub='Financing'}};
  if(window.GroveGo&&GroveGo.view)GroveGo.view('budget','bbcash',()=>({sub,view,gran,win,hday,fsub}),o=>{({sub=sub,view=view,gran=gran,win=win,hday=hday,fsub=fsub}=o);if(!VIEWS.includes(view))view=/bank/i.test(view)?'In the Bank':'Plan'});
  window.GroveBBCash=api;
  const reg=()=>{if(!window.GroveBBMore){setTimeout(reg,50);return}GroveBBMore.reg('Cash Flow & Financing',{html})};reg();
})();
