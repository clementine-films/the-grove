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
  const PHC={PREP:'#6b4f1d',SHOOT:'#bd5103',WRAP:'#5b2a3c',POST:'#2b3a67',DELIVERY:'#1f4e3d'};
  const tagP=p=>`<span class="bb-tag" style="background:${PHC[p]||'#3c4650'};margin:0">${p}</span>`;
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
  function periods(P,gran){const C=P.C;const all=[];const pd=Object.keys(P.day).filter(k=>P.day[k]).sort();const z=pd.length&&pd[pd.length-1]>C.end?pd[pd.length-1]:C.end;let d=pd.length&&pd[0]<C.start?pd[0]:C.start;while(d<=z){all.push(d);d=addD(d,1)}
    const fs=C.shoot[0],fm=monday(fs);
    const key=gran==='Daily'?(x=>x):gran==='Monthly'?(x=>x.slice(0,7)):(x=>monday(x)===fm&&x>=fs?fs:monday(x));const M={};
    for(const x of all){const k=key(x);const o=M[k]=M[k]||{k,days:[],amt:0,ph:{},what:{}};if(C.ph[x]){o.days.push(x);o.ph[C.ph[x]]=(o.ph[C.ph[x]]||0)+1}o.amt+=P.day[x]||0;for(const [n,v] of Object.entries(P.what[x]||{}))o.what[n]=(o.what[n]||0)+v}
    let L=Object.values(M);if(gran==='Daily')L=L.filter(o=>Math.abs(o.amt)>0.004);else L=L.filter(o=>o.days.length||Math.abs(o.amt)>0.004);
    L.forEach(o=>{o.amt=r2(o.amt);o.phase=Object.entries(o.ph).sort((a,b)=>b[1]-a[1])[0];o.phase=o.phase?o.phase[0]:'';o.ph1=o.ph.DELIVERY?'DELIVERY':(C.ph[o.days[0]]||o.phase||(o.k<fs?'PREP':'DELIVERY'))});L.n=new Set(L.map(o=>gran==='Weekly'?monday(o.k):o.k)).size;return L}
  // who's working in a period: crew and cast person blocks with a line in that phase
  function heads(P,o){const LL=B().LN(P.v||B().BB().cv);let cast=0,crew=0;const phs=new Set(o.days.map(d=>P.C.ph[d]));const lastPrep=new Set(P.C.prep.slice(-5));
    for(const a in LL.A){const ac=B().acctOf(a);if(!ac)continue;for(const p of LL.A[a].filter(r=>r.k==='person')){const ls=LL.A[a].filter(r=>r.pr===p.id);
      const on=ls.some(r=>{const t=timing(a,r);if(t==='lastprep')return o.days.some(d=>lastPrep.has(d));return phs.has(PH[t])});if(!on)continue;if(ac.labor==='cast')cast++;else crew++}}return {cast,crew}}

  // ---------- page state
  let sub='Cash Flow',view='Plan',gran='Weekly',win='all',hday=null;
  function html(){X_().addCss();const opt=B().BB().cf_hc!==false;
    const subs=['Cash Flow','Financing','Daily Hot Costs'];
    let h=`<div class="bb-bar"><h1 class="bb-h1">${sub}</h1><span class="bb-seg">${subs.map(s=>`<button class="${s===sub?'on':''}" onclick="GroveBBCash.sub('${s}')">${s}${s==='Daily Hot Costs'?' <span class="bb-tag" style="background:#3c4650">OPTIONAL</span>':''}</button>`).join('')}</span></div>`;
    return h+(sub==='Financing'?finHTML():sub==='Daily Hot Costs'?hotHTML():cashHTML())}

  // ---------- Cash Flow
  function cashHTML(){const C=cal();const b=B().BB(),ed=B().canEdit();
    let h=`<div class="bb-bar">${X_().seg(['Plan','In the bank'],view,'GroveBBCash.view')}${X_().seg(['Daily','Weekly','Monthly'],gran,'GroveBBCash.gran')}${view==='In the bank'?X_().seg([['all','Whole production'],['shoot','Around the shoot']],win,'GroveBBCash.win'):''}
      ${view==='Plan'?`<select class="bb-fld" style="font-weight:900" onchange="GroveBBCash.ver(this.value)">${b.vers.map(v=>`<option value="${v.id}" ${v.id===cfv()?'selected':''}>${e(v.name)}</option>`).join('')}</select>`:''}</div>`;
    if(!C)return h+`<div class="bb-card" style="padding:18px;display:flex;gap:12px;align-items:center;font-weight:700"><span class="bb-lbl">First shoot day</span>${GroveGo.fact('Set in the Calendar',GroveDates.cal(''))}</div>`;
    return h+(view==='Plan'?planHTML(C):bankHTML(C))}
  let pv=null;
  function planHTML(C){const P=plan(cfv());const L=periods(P,gran);const th=B().theme(),ti=B().tint(th),ed=B().canEdit();const notes=CF().notes||{};
    const fs=C.shoot[0];    const needed=r2(Object.entries(P.day).filter(([d])=>d<fs).reduce((s,[,v])=>s+v,0));const big=L.slice().sort((a,b)=>b.amt-a.amt)[0];
    const lbl=o=>gran==='Monthly'?`${MON[+o.k.slice(5)-1]} ${o.k.slice(0,4)}`:gran==='Daily'?wmd(o.k):md(o.k);
    const sd=C.shoot.length;const perShoot=sd?r2(C.shoot.reduce((s,d)=>s+(P.day[d]||0),0)/sd):0;
    let h=`<div class="bb-card bb-stats">${X_().stat('Budget',money(P.total))}${X_().stat(gran==='Daily'?'Days':gran==='Monthly'?'Months':'Weeks',`${L.n} <span style="font:700 13px Lato">· ${md(C.start)} – ${md(C.end)}</span>`)}${big?X_().stat(`Biggest ${gran==='Daily'?'day':gran==='Monthly'?'month':'week'}`,`<span style="font:700 13px Lato">${lbl(big)} ·</span> ${money(big.amt)}`):''}${X_().stat('Needed by first shoot day',money(needed))}${gran==='Daily'?X_().stat('Each shoot day',money(perShoot)):X_().stat('Contingency held',money(r2(P.cont)))}</div>`;
    h+=`<div class="bb-card" style="padding:14px 16px">${barChart(L,lbl,C)}</div>`;
    let run=0;const tot=P.total||1;
    const rows=L.map(o=>{run=r2(run+o.amt);const hd=gran==='Weekly'?heads(P,o):null;const top=Object.entries(o.what).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]).join(' · ');
      return `<tr><td style="font-weight:700;white-space:nowrap">${lbl(o)}</td><td>${o.ph1?tagP(o.ph1):''}</td>${gran==='Daily'?`<td>${e(top)}</td>`:`<td class="n">${o.days.length||''}</td>`}${gran==='Weekly'?`<td class="n">${hd.cast||''}</td><td class="n">${hd.crew||''}</td>`:''}
        ${gran!=='Daily'?`<td><input class="bb-ci" data-k="cfn.${o.k}" value="${e(notes[o.k]||'')}" ${ed?'':'disabled'} onchange="GroveBBCash.note('${o.k}',this.value)"></td>`:''}<td class="n" style="font-weight:700">${money(o.amt)}</td><td class="n">${money(run)}</td><td class="n">${Math.round(run/tot*100)}%</td></tr>`}).join('');
    const cols=gran==='Daily'?['Day','Phase','What','Cash needed','Running','Of budget']:gran==='Weekly'?['Week of','Phase','Days','Cast','Crew','','Cash needed','Running','Of budget']:['Month','Phase','Days','','Cash needed','Running','Of budget'];
    const nc=cols.length;
    const body=`<table class="bb-t"><thead><tr>${cols.map(c=>`<th style="background:${th};${['Days','Cast','Crew','Cash needed','Running','Of budget'].includes(c)?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows}
      <tr class="bb-tot"><td colspan="${nc-3}" style="background:${ti}">Contingency · held</td><td class="n" style="background:${ti}">${money(r2(P.cont))}</td><td class="n" style="background:${ti}">${money(r2(run+P.cont))}</td><td class="n" style="background:${ti}">${Math.round((run+P.cont)/tot*100)}%</td></tr></tbody></table>`;
    h+=X_().sec('cfplan',`By ${gran==='Daily'?'day':gran==='Monthly'?'month':'week'}`,`${L.n} ${gran==='Daily'?'days with cash going out':gran==='Monthly'?'months':'weeks'} + contingency`,body);
    h+=vendHTML()+timingHTML(P);return h}
  function timingHTML(P){const th=B().theme(),ed=B().canEdit(),cf=CF();const Ch=B().chart();const LL=B().LN(P.v);
    const acc=Object.keys(P.byAcct).sort((a,b)=>+a-+b);
    const rows=acc.map(a=>{const ac=B().acctOf(a);const hasP=(LL.A[a]||[]).some(r=>r.k==='person');const cur=cf.t[a]||'';const amt=r2(Object.values(P.byAcct[a]).reduce((s,v)=>s+v,0));
      return `<tr><td style="font-weight:900;width:70px">${a}</td><td>${e(ac?ac.name:'')}</td><td style="width:330px"><select class="bb-sel" ${ed?'':'disabled'} onchange="GroveBBCash.timing('${a}',this.value)"><option value="">${hasP?'By phase':TIMINGS.find(t=>t[0]===dflt(a))[1]}</option>${TIMINGS.map(([k,l])=>`<option value="${k}" ${cur===k?'selected':''}>${l}</option>`).join('')}</select>${cur?`<span class="bb-dot" title="Changed"></span>`:''}</td><td class="n">${money(amt)}</td></tr>`}).join('');
    return X_().sec('cftime','Timing',`${acc.length} accounts`,`<table class="bb-t"><thead><tr>${['Acct #','Account','When cash goes out','Total'].map((c,i)=>`<th style="background:${th};${i===3?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`,'',false)}
  function barChart(L,lbl,C){if(!L.length)return '';const W=1100,Hh=210,top=30,bot=34,n=L.length,bw=Math.max(4,Math.min(56,(W-20)/n*0.7)),step=(W-20)/n;const mx=Math.max(...L.map(o=>o.amt),1);
    let s=`<svg viewBox="0 0 ${W} ${Hh}" width="100%" style="display:block;font-family:Lato,sans-serif" role="img" aria-label="Cash needed each period">`;
    // phase bands across the top
    let cur=null,start=0;const band=(p,a,b)=>{if(!p)return '';const x=10+a*step,w=(b-a)*step;return `<rect x="${x}" y="4" width="${w-2}" height="16" fill="${PHC[p]}"/>${w-2>=String(p).length*7.6+12?`<text x="${x+6}" y="16" font-size="10.5" font-weight="900" fill="#fff" letter-spacing=".05em">${p}</text>`:''}`};
    L.forEach((o,i)=>{if(o.ph1!==cur){s+=band(cur,start,i);cur=o.ph1;start=i}});s+=band(cur,start,n);
    const lab=o=>gran==='Monthly'?MON[+o.k.slice(5)-1].slice(0,3):md(o.k);const cx=i=>10+i*step+step/2;
    // value labels: tallest first, and only where they don't run into one already placed
    const took=[];const fits=(c,w)=>!took.some(([a,b])=>c-w/2<b+3&&c+w/2>a-3);const show=new Set();
    L.map((o,i)=>i).filter(i=>L[i].amt&&(n<=20||L[i].amt>=mx*0.06)).sort((a,b)=>L[b].amt-L[a].amt||a-b).forEach(i=>{const w=kShort(L[i].amt).length*6.6;const c=cx(i);if(fits(c,w)){took.push([c-w/2,c+w/2]);show.add(i)}});
    const every=Math.max(1,Math.ceil(Math.max(...L.map(o=>String(lab(o)).length))*6.2/step+0.35));
    L.forEach((o,i)=>{const h=(Hh-top-bot-14)*o.amt/mx;const x=10+i*step+(step-bw)/2,y=Hh-bot-h;s+=`<rect x="${x}" y="${y}" width="${bw}" height="${Math.max(h,o.amt?1:0)}" fill="${PHC[o.ph1]||'#3c4650'}"><title>${e(lab(o))} · ${money(o.amt)}</title></rect>`;
      if(show.has(i))s+=`<text x="${cx(i)}" y="${y-4}" font-size="10.5" font-weight="700" text-anchor="middle" fill="#111">${kShort(o.amt)}</text>`;
      if(i%every===0)s+=`<text x="${cx(i)}" y="${Hh-bot+15}" font-size="10.5" text-anchor="middle" fill="#111">${e(lab(o))}</text>`});
    s+=`<line x1="10" x2="${W-10}" y1="${Hh-bot}" y2="${Hh-bot}" stroke="#111"/></svg>`;return s}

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
  function bankHTML(C){const Bk=bank(C);const th=B().theme(),ti=B().tint(th);let L=Bk.L;
    if(win==='shoot'){const a=addD(C.shoot[0],-14),z=addD(C.shoot[C.shoot.length-1],9);L=L.filter(o=>o.d>=a&&o.d<=z)}
    if(!L.length)return `<div class="bb-empty">No money in or out yet. Add sources in Financing and expenses in Expenses.</div>`;
    const last=L[L.length-1],low=L.slice().sort((a,b)=>a.bal-b.bal)[0],bigOut=L.slice().sort((a,b)=>b.out-a.out)[0];
    let h=`<div class="bb-card bb-stats">${X_().stat(`In the bank · ${md(last.d)}`,money(last.bal),last.bal<0?'bad':'')}${X_().stat('Lowest day',`<span style="font:700 13px Lato">${md(low.d)} ·</span> ${X_().sm(low.bal)}`,low.bal<0?'bad':'')}${bigOut&&bigOut.out?X_().stat('Biggest day out',`<span style="font:700 13px Lato">${md(bigOut.d)} ·</span> ${money(bigOut.out)}`):''}${X_().stat('Still to come in',money(Bk.still))}</div>`;
    h+=`<div class="bb-card" style="padding:14px 16px">${lineChart(L,Bk.today,C)}</div>`;
    // table at the chosen grain
    const key=gran==='Daily'?(x=>x):gran==='Monthly'?(x=>x.slice(0,7)):monday;const G={};for(const z of L){const k=key(z.d);const o=G[k]=G[k]||{k,in:0,out:0,wi:[],wo:[],bal:0};o.in=r2(o.in+z.in);o.out=r2(o.out+z.out);o.wi.push(...z.wi);o.wo.push(...z.wo);o.bal=z.bal}
    const lbl=k=>gran==='Monthly'?`${MON[+k.slice(5)-1]} ${k.slice(0,4)}`:gran==='Daily'?wmd(k):'Week of '+md(k);
    const uniq=a=>[...new Set(a)];
    for(const z of L){const o=G[key(z.d)];o.min=Math.min(o.min??z.bal,z.bal)}
    const isFut=k=>gran==='Daily'?k>Bk.today:gran==='Monthly'?k>=Bk.today.slice(0,7):addD(k,6)>=Bk.today;
    const rows=Object.values(G).map(o=>`<tr><td style="font-weight:700;white-space:nowrap">${lbl(o.k)}${isFut(o.k)&&o.min<0?`<span class="bb-tag" style="background:#b00012">BELOW $0</span>`:''}</td><td class="desc">${e(uniq(o.wi).join(', '))}${o.wi.length&&o.wo.length?' · ':''}${e(uniq(o.wo).slice(0,4).join(', '))}${uniq(o.wo).length>4?' …':''}</td><td class="n" style="font-weight:700">${o.in?money(o.in):''}</td><td class="n">${o.out?'−'+money(o.out):''}</td><td class="n" style="font-weight:900;${o.bal<0?'color:#b00012':''}">${X_().sm(o.bal)}</td></tr>`).join('');
    h+=X_().sec('bkday',gran==='Daily'?'Day by day':gran==='Monthly'?'Month by month':'Week by week',`${Object.keys(G).length} ${gran==='Daily'?'days':gran==='Monthly'?'months':'weeks'} with money moving`,`<table class="bb-t"><thead><tr>${[gran==='Daily'?'Day':gran==='Monthly'?'Month':'Week','What','In','Out','In the bank'].map((c,i)=>`<th style="background:${th};${i>=2?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`);
    return h}
  // vendors on this budget and how each pays (saved to the person's own vendor list too, reused on every production)
  function vendHTML(){const th=B().theme(),ed=B().canEdit();const LL=B().LN(cfv());const X=B().calc(LL);const V={};
    for(const a in LL.A)for(const r of LL.A[a]){if(r.k!=='line'||!r.vn)continue;const o=V[vk(r.vn)]=V[vk(r.vn)]||{n:r.vn,lines:[],t:0};o.lines.push(r);o.t=r2(o.t+((X.rows[r.id]||{}).t||0))}
    const say=(n,d)=>{if(!String(n||'').trim())return;const o=V[vk(n)]=V[vk(n)]||{n:String(n).trim(),lines:[],t:0};if(d&&!o.lines.some(r=>r.d===d))o.lines.push({d})};
    try{if(window.GroveNeeds)for(const n of GroveNeeds.all())if(!n.cut&&n.src!=='borrow'&&n.src!=='owned')say(n.from,n.n)}catch(z){}
    try{const x=X_().X();for(const p of x.vp)say(p.ven);for(const r of X_().every(x))say(r.ven)}catch(z){}
    const L=Object.values(V).sort((a,b)=>b.t-a.t);if(!L.length)return '';const unk=L.filter(o=>!B().vendTerms(o.n)).length;
    const rows=L.map(o=>{const t=B().vendTerms(o.n)||{};const id=e(JSON.stringify(o.n));
      return `<tr><td style="font-weight:700">${e(o.n)}${t.pays?'':`<span class="bb-tag" style="background:#b00012">TERMS?</span>`}</td><td>${e(o.lines.map(r=>r.d).filter(Boolean).join(' · '))}</td>
        <td style="width:220px"><select class="bb-sel" ${ed?'':'disabled'} onchange='GroveBB.saveVend(${id},{pays:this.value})'><option value="">${t.pays?'':'Not known · at booking'}</option>${B().PAYS.map(([k,l])=>`<option value="${k}" ${t.pays===k?'selected':''}>${l}</option>`).join('')}</select></td>
        <td style="width:110px"><input class="bb-ci n" ${ed?'':'disabled'} value="${t.dep?t.dep+'%':''}" placeholder="0%" onchange='GroveBB.saveVend(${id},{dep:parseFloat(this.value)||0})'></td><td class="n">${money(o.t)}</td></tr>`}).join('');
    return X_().sec('cfvend','Vendors & payment terms',`${L.length}${unk?` · ${unk} terms not known`:''}`,`<table class="bb-t"><thead><tr>${['Vendor','Lines','Pays','Deposit at booking','Budget'].map((c,i)=>`<th style="background:${th};${i>=3?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`,'',unk>0)}
  function lineChart(L,today,C){const W=1100,Hh=240,l=56,r=20,t=34,b=30;const d0=D(L[0].d),d1=D(L[L.length-1].d);const span=Math.max(1,(d1-d0)/864e5);
    const X=s=>l+(W-l-r)*((D(s)-d0)/864e5)/span;const vals=L.map(z=>z.bal).concat([0]);const mx=Math.max(...vals),mn=Math.min(...vals);const Y=v=>t+(Hh-t-b)*(1-(v-mn)/((mx-mn)||1));
    let s=`<svg viewBox="0 0 ${W} ${Hh}" width="100%" style="display:block;font-family:Lato,sans-serif" role="img" aria-label="In the bank, day by day"><style>text{paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round}</style>`;
    // shoot band
    const sa=C.shoot[0],sz=C.shoot[C.shoot.length-1];if(sz>=L[0].d&&sa<=L[L.length-1].d){const xa=X(sa<L[0].d?L[0].d:sa),xz=X(sz>L[L.length-1].d?L[L.length-1].d:sz);s+=`<rect x="${xa}" y="${t}" width="${Math.max(2,xz-xa)}" height="${Hh-t-b}" fill="#faf3e6"/><text x="${xa+5}" y="${t+13}" font-size="10.5" font-weight="900" fill="#bd5103">SHOOT</text>`}
    // axis ticks
    const step=Math.pow(10,Math.floor(Math.log10((mx-mn)||1)));const tk=[];for(let v=Math.ceil(mn/(step*3))*step*3;v<=mx;v+=step*3)tk.push(v);if(tk.length<2)for(let v=Math.ceil(mn/step)*step;v<=mx;v+=step)tk.push(v);
    tk.forEach(v=>{s+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#ece4d6"/><text x="${l-6}" y="${Y(v)+4}" font-size="10.5" text-anchor="end" fill="#111">${kShort(v)}</text>`});
    if(mn<0)s+=`<line x1="${l}" x2="${W-r}" y1="${Y(0)}" y2="${Y(0)}" stroke="#b00012" stroke-dasharray="4 3"/>`;
    let p=`M${X(L[0].d)},${Y(L[0].bal)}`;for(let i=1;i<L.length;i++)p+=` H${X(L[i].d)} V${Y(L[i].bal)}`;
    const fut=L.filter(z=>z.d>today);const past=L.filter(z=>z.d<=today);
    if(past.length){let q=`M${X(past[0].d)},${Y(past[0].bal)}`;for(let i=1;i<past.length;i++)q+=` H${X(past[i].d)} V${Y(past[i].bal)}`;if(fut.length)q+=` H${X(today)}`;s+=`<path d="${q}" fill="none" stroke="#111" stroke-width="2.4"/>`}
    if(fut.length){const st=past.length?past[past.length-1]:fut[0];let q=`M${X(past.length?today:fut[0].d)},${Y(st.bal)}`;for(const z of fut)q+=` H${X(z.d)} V${Y(z.bal)}`;s+=`<path d="${q}" fill="none" stroke="#111" stroke-width="2.4" stroke-dasharray="6 4"/>`}
    if(today>=L[0].d&&today<=L[L.length-1].d)s+=`<line x1="${X(today)}" x2="${X(today)}" y1="${t-14}" y2="${Hh-b}" stroke="#bd5103" stroke-width="2"/><text x="${X(today)+4}" y="${t-4}" font-size="10.5" font-weight="900" fill="#bd5103">TODAY</text>`;
    // the five biggest moves, labeled
    const big=L.flatMap(z=>[z.in?{d:z.d,v:z.in,b:z.bal,w:z.wi[0]}:null,z.out?{d:z.d,v:-z.out,b:z.bal,w:z.wo[0]}:null]).filter(Boolean).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)).slice(0,5);
    big.forEach(o=>{const x=X(o.d),y=Y(o.b);s+=`<circle cx="${x}" cy="${y}" r="3.5" fill="${o.v>0?'#1f6b2a':'#b00012'}"/><text x="${x+6}" y="${y+(o.v>0?-8:15)}" font-size="10.5" font-weight="900" fill="${o.v>0?'#1f6b2a':'#b00012'}">${o.v>0?'+':'−'}${kShort(Math.abs(o.v))}</text><text x="${x+6}" y="${y+(o.v>0?-20:27)}" font-size="10" fill="#111">${e(String(o.w||'').slice(0,26))}</text>`});
    const lastZ=L[L.length-1];s+=`<text x="${W-r}" y="${Y(lastZ.bal)-12}" font-size="11.5" font-weight="900" text-anchor="end" fill="#111">${X_().sm(lastZ.bal)} left</text>`;
    const nt=Math.min(6,L.length);for(let i=0;i<nt;i++){const z=L[Math.round(i*(L.length-1)/Math.max(1,nt-1))];s+=`<text x="${X(z.d)}" y="${Hh-b+16}" font-size="10.5" text-anchor="middle" fill="#111">${md(z.d)}</text>`}
    return s+`</svg>`}

  // ---------- Financing
  const KINDS=['GRANT','CROWDFUND','PERSONAL','INVESTOR','LOAN','SPONSOR','IN-KIND','PRIZE'];
  const KC={GRANT:'#1f4e3d',CROWDFUND:'#bd5103',PERSONAL:'#5b2a3c',INVESTOR:'#2b3a67',LOAN:'#6b4f1d',SPONSOR:'#3c4650','IN-KIND':'#1f6b2a'};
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
  function rwIncHTML(ed){const F=rwFacts();if(!F.length)return '';const th=B().theme();
    return `<div class="bb-card" style="overflow:visible"><table class="bb-t"><thead><tr>${['From','What','Goes to','Amount',''].map(c=>`<th style="background:${th}">${c}</th>`).join('')}</tr></thead><tbody>${F.map(f=>`<tr><td style="font-weight:900">Financing Plan</td><td>${e(f.lab)}</td><td>${f.acct?e(B().acctText(f.acct)||f.acct):`<select class="bb-fld" aria-label="Account for ${e(f.lab)}" ${ed?'':'disabled'} onchange="GroveBBCash.rw('${f.key}','acct',this.value)">${X_().acctOpts('')}</select>`}</td><td>${money(f.amt)}</td>
      <td style="text-align:right;white-space:nowrap">${ed&&f.acct?`<button class="bb-btn s o" onclick="GroveBBCash.rwAcc('${f.key}')">Accept</button> <button class="bb-btn s" onclick="GroveBBCash.rwDeny('${f.key}')">Deny</button> `:''}<button class="bb-btn s" onclick="GroveBBCash.goFin('Sources')">Review</button></td></tr>`).join('')}</tbody></table></div>`}
  // backers named in Credits: "Name" or "Name, 25" per line (an amount lets a minimum tier leave small pledges out)
  function backers(){const f=FN();const k=f.bk||{};const min=num(k.min);const L=String(k.names||'').split(/\n|;/).map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^(.*?)[,\t]\s*\$?([\d.,]+)\s*$/);return m?{n:m[1].trim(),amt:num(m[2])}:{n:x,amt:null}}).filter(b=>b.n);
    return {all:L,on:min?L.filter(b=>b.amt==null||b.amt>=min):L,thanks:String(k.thanks||'').trim(),min}}
  let fsub='Sources';
  function finHTML(){const segs=`<div class="bb-bar">${X_().seg(['Sources','Rounds','Print'],fsub,'GroveBBCash.fsub')}</div>`;if(fsub==='Rounds')return segs+roundsHTML();if(fsub==='Print')return segs+ppHTML();return segs+sourcesHTML()}
  function sourcesHTML(){const F=finFacts(),th=B().theme(),ti=B().tint(th),ed=B().canEdit();const f0=FN();
    let h=`<div class="bb-card bb-stats">${X_().stat('Budget',money(F.bud))}${X_().stat('Pledged',money(F.pl))}${F.net!==F.pl?X_().stat('Net received',money(F.net)):''}${X_().stat('Received',money(F.got))}${X_().stat('Gap',money(F.gap),F.gap?'bad':'')}${F.X.deferred?X_().stat('Deferred',money(F.X.deferred)):''}</div>`;
    const W=Math.max(F.bud,F.pl,1);const pr=v=>Math.max(0,v/W*100);
    h+=`<div class="bb-card" style="padding:14px 16px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;height:22px;border:1.5px solid #111"><div style="width:${pr(F.got)}%;background:#1f6b2a"></div><div style="width:${pr(Math.max(0,F.net-F.got))}%;background:repeating-linear-gradient(45deg,#1f6b2a 0 3px,#fff 3px 7px)"></div><div style="width:${pr(F.gap)}%;background:#b00012"></div></div>
      <div style="display:flex;gap:16px;font-weight:700;font-size:12px"><span><span class="bb-dot" style="background:#1f6b2a;border-radius:0;margin:0 5px 0 0"></span>Received</span><span><span class="bb-dot" style="background:repeating-linear-gradient(45deg,#1f6b2a 0 2px,#fff 2px 4px);border:1px solid #1f6b2a;border-radius:0;margin:0 5px 0 0"></span>Pledged, after fees</span>${F.gap?`<span><span class="bb-dot" style="background:#b00012;border-radius:0;margin:0 5px 0 0"></span>Gap</span>`:''}</div></div>`;
    const pct=v=>v==null||v===''?'':String(num(v));
    const rows=F.S.map(s=>{const inp=(f,v,ph,cls,lab)=>`<input class="bb-ci ${cls||''}" data-k="fs.${s.id}.${f}" aria-label="${lab||ph}" value="${e(v??'')}" placeholder="${ph}" ${ed?'':'disabled'} onchange="GroveBBCash.src('${s.id}','${f}',this.value)">`;const ik=s.kind==='IN-KIND';
      let r=`<tr><td style="width:24px"><button class="bb-more" style="visibility:visible" aria-label="${fOpen===s.id?'Close':'Open'} fees and payments" onclick="GroveBBCash.fopen('${s.id}')">${fOpen===s.id?'▾':'▸'}</button></td><td style="font-weight:700">${inp('name',s.name,'Source')}</td><td style="width:120px"><select class="bb-sel" aria-label="Type" ${ed?'':'disabled'} onchange="GroveBBCash.src('${s.id}','kindv',this.value)">${KINDS.map(k=>`<option value="${k}" ${k===(s.kind||'GRANT')?'selected':''}>${k==='IN-KIND'?'In-kind':k[0]+k.slice(1).toLowerCase()}</option>`).join('')}</select></td>
        <td style="width:96px"><select class="bb-sel" aria-label="Round" ${ed?'':'disabled'} onchange="GroveBBCash.src('${s.id}','rd',this.value)">${['Shoot','Finish'].map(k=>`<option ${rdOf(s)===k?'selected':''}>${k}</option>`).join('')}</select></td>
        <td style="width:120px">${inp('pledged',s.pledged!=null&&s.pledged!==''?money(s.pl):'','$0.00','n','Pledged')}</td><td class="n" style="width:70px">${ik?'—':`<button class="bb-btn s" aria-label="Fees for ${e(s.name||'this source')}" onclick="GroveBBCash.fopen('${s.id}')">${s.fee?r2(s.fee)+'%':'0%'}</button>`}</td><td class="n" style="font-weight:900">${money(s.net)}</td><td class="n">${money(s.got)}</td><td class="n">${money(s.out)}</td><td>${ik?`<select class="bb-sel" aria-label="Covers" ${ed?'':'disabled'} onchange="GroveBBCash.src('${s.id}','acct',this.value)">${X_().acctOpts(s.acct)}</select>`:e(((s.rc||[]).map(r=>X_().md(r.dt)).filter(Boolean)).join(' · '))}</td>
        <td style="width:30px">${ed?`<button class="bb-more" style="visibility:visible" aria-label="Delete" onclick="GroveBBCash.srcDel('${s.id}')">✕</button>`:''}</td></tr>`;
      if(fOpen===s.id&&!ik){r+=`<tr class="bb-sub" style="font-weight:400"><td></td><td colspan="10"><div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end;padding:4px 0">${[['pf','Platform fee %'],['sf','Fiscal sponsor fee %'],['cf','Card processing %']].map(([k,l])=>`<label style="display:flex;flex-direction:column;gap:3px"><span class="bb-lbl">${l}</span><input class="bb-ci n" style="width:110px;border:1.5px solid #c9c0b0" data-k="fs.${s.id}.${k}" aria-label="${l}" value="${e(pct(s[k]))}" placeholder="0" ${ed?'':'disabled'} onchange="GroveBBCash.src('${s.id}','${k}',this.value)"></label>`).join('')}<span style="font-weight:700;padding-bottom:6px">${money(s.pl)} − ${r2(s.fee)}% = <b>${money(s.net)}</b> net</span></div></td></tr>`;
        r+=(s.rc||[]).map((x,i)=>`<tr class="bb-sub" style="font-weight:400"><td></td><td colspan="3"><input type="date" class="bb-ci" style="width:150px" aria-label="Payment date" value="${e(x.dt||'')}" ${ed?'':'disabled'} onchange="GroveBBCash.rc('${s.id}',${i},'dt',this.value)"></td><td><input class="bb-ci n" aria-label="Payment amount" value="${x.amt!=null&&x.amt!==''?money(num(x.amt)):''}" placeholder="$0.00" ${ed?'':'disabled'} onchange="GroveBBCash.rc('${s.id}',${i},'amt',this.value)"></td>
          <td colspan="5"><span class="bb-seg"><button class="${x.exp?'':'on'}" onclick="GroveBBCash.rc('${s.id}',${i},'exp',false)">Received</button><button class="${x.exp?'on':''}" onclick="GroveBBCash.rc('${s.id}',${i},'exp',true)">Expected</button></span></td><td>${ed?`<button class="bb-more" style="visibility:visible" aria-label="Delete payment" onclick="GroveBBCash.rcDel('${s.id}',${i})">✕</button>`:''}</td></tr>`).join('')+(ed?`<tr class="bb-sub"><td></td><td colspan="10"><button class="bb-btn s" onclick="GroveBBCash.rcAdd('${s.id}')">+ Payment</button></td></tr>`:'')}
      return r}).join('');
    const hd=['','Source','Type','Round','Pledged','Fees','Net received','Received','Outstanding',F.S.some(s=>s.kind==='IN-KIND')?'Expected · covers':'Expected',''];
    h+=X_().sec('fsrc','Sources',F.S.length,`<div style="overflow-x:auto"><table class="bb-t" style="min-width:980px"><thead><tr>${hd.map((c,i)=>`<th style="background:${th};${i>=4&&i<=8?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="11" style="padding:16px 10px;font-weight:700">No sources yet.</td></tr>`}
      <tr class="bb-tot"><td colspan="4" style="background:${ti}">Total</td><td class="n" style="background:${ti}">${money(F.pl)}</td><td style="background:${ti}"></td><td class="n" style="background:${ti}">${money(F.net)}</td><td class="n" style="background:${ti}">${money(F.got)}</td><td class="n" style="background:${ti}">${money(r2(F.pl-F.got))}</td><td colspan="2" style="background:${ti}"></td></tr>${ed?`<tr><td></td><td colspan="10"><button class="bb-btn s" style="border-style:dashed" onclick="GroveBBCash.srcAdd()">+ Source</button></td></tr>`:''}</tbody></table></div>`);
    // crowdfund rewards and backers: shown once there's a crowdfund source (or rewards already typed)
    const cf=F.S.some(s=>s.kind==='CROWDFUND')||(f0.rw||[]).length||(f0.bk&&f0.bk.names);
    if(cf){const RW=f0.rw||[];const tot=r2(RW.reduce((a,t)=>a+rwCost(t),0));const pend=rwFacts().length;
      const ri=(t,k,ph,lab,mon)=>`<input class="bb-ci ${k==='tier'?'':'n'}" aria-label="${lab}" value="${e(mon&&t[k]!=null&&t[k]!==''?money(num(t[k])):t[k]??'')}" placeholder="${ph}" ${ed?'':'disabled'} onchange="GroveBBCash.rw('${t.id}','${k}',this.value)">`;
      h+=X_().sec('frw','Crowdfund rewards',`${RW.length} · ${money(tot)}`,`<table class="bb-t"><thead><tr>${['Tier','Pledge','Backers','Cost each','Shipping each','Cost','Account',''].map((c,i)=>`<th style="background:${th};${i&&i<6?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${RW.map(t=>`<tr><td style="font-weight:700">${ri(t,'tier','Tier name','Tier')}</td><td style="width:110px">${ri(t,'pledge','$0','Pledge','m')}</td><td style="width:90px">${ri(t,'n','0','Backers')}</td><td style="width:110px">${ri(t,'cost','$0.00','Cost each','m')}</td><td style="width:120px">${ri(t,'ship','$0.00','Shipping each','m')}</td><td class="n" style="font-weight:900;width:110px">${money(rwCost(t))}</td><td style="width:290px"><select class="bb-sel" style="width:100%" aria-label="Account" ${ed?'':'disabled'} onchange="GroveBBCash.rw('${t.id}','acct',this.value)">${X_().acctOpts(t.acct||'')}</select></td><td style="width:30px">${ed?`<button class="bb-more" style="visibility:visible" aria-label="Delete tier" onclick="GroveBBCash.rwDel('${t.id}')">✕</button>`:''}</td></tr>`).join('')||`<tr><td colspan="8" style="padding:14px 10px;font-weight:700">No tiers yet.</td></tr>`}
        <tr class="bb-tot"><td colspan="5" style="background:${ti}">Total reward cost</td><td class="n" style="background:${ti}">${money(tot)}</td><td colspan="2" style="background:${ti}"></td></tr>${ed?`<tr><td colspan="8"><button class="bb-btn s" style="border-style:dashed" onclick="GroveBBCash.rwAdd()">+ Tier</button>${tot?` <span style="font-weight:700;margin-left:10px">${pend?`${pend} waiting in Budget Incoming`:RW.some(t=>rwCost(t)&&!t.acct)?`${RW.filter(t=>rwCost(t)&&!t.acct).length} Needs an Account`:'In the Budget'}</span>${pend?` <button class="bb-btn s" onclick="GroveBB.tab('Incoming')">Open Incoming</button>`:''}`:''}</td></tr>`:''}</tbody></table>`);
      const K=backers();const kb=f0.bk||{};
      h+=X_().sec('fbk','Backers in Credits',`${K.on.length} name${K.on.length===1?'':'s'}`,`<div style="padding:12px 16px;display:flex;flex-direction:column;gap:12px">
        <label style="display:flex;flex-direction:column;gap:4px"><span class="bb-lbl">Thanks wording</span><input class="bb-fld" style="max-width:560px" aria-label="Thanks wording" value="${e(kb.thanks||'')}" placeholder="With gratitude to our backers" ${ed?'':'disabled'} onchange="GroveBBCash.bk('thanks',this.value)"></label>
        <label style="display:flex;flex-direction:column;gap:4px"><span class="bb-lbl">Names · one per line, an amount after a comma if you have it</span><textarea class="bb-fld" rows="5" style="max-width:560px;resize:vertical" aria-label="Backer names" placeholder="A. Moreno, 25&#10;B. Chen, 100" ${ed?'':'disabled'} onchange="GroveBBCash.bk('names',this.value)">${e(kb.names||'')}</textarea></label>
        <label style="display:flex;gap:10px;align-items:center;font-weight:700"><input type="checkbox" ${kb.min!=null&&kb.min!==''?'checked':''} ${ed?'':'disabled'} onchange="GroveBBCash.bk('minOn',this.checked)"> Only credit backers from a minimum pledge ${kb.min!=null&&kb.min!==''?`<input class="bb-ci n" style="width:100px;border:1.5px solid #c9c0b0" aria-label="Minimum pledge" value="${money(num(kb.min)||0)}" ${ed?'':'disabled'} onchange="GroveBBCash.bk('min',this.value)">`:''}</label>
        ${K.all.length?`<div style="font-weight:700">${K.on.length} of ${K.all.length} go to Credits as one line. Credits shows it under Promised.</div>`:''}</div>`)}
    // deferrals straight from the budget's DEFERRED tags, one line per person
    const L=B().LN();const df=[];for(const a in L.A){const per={};L.A[a].forEach(r=>{if(r.k==='person')per[r.id]=r});const sum={};
      for(const r of L.A[a]){if(r.k!=='line')continue;const z=F.X.rows[r.id];if(!z||!z.def)continue;const k=r.pr||r.id;sum[k]=(sum[k]||{d:(per[r.pr]||r).d,tg:(z.tags||[]),a,amt:0});sum[k].amt+=z.s||0}
      df.push(...Object.values(sum))}
    if(df.length)h+=X_().sec('fdef','Deferrals',`${df.length} · ${money(r2(df.reduce((s,x)=>s+x.amt,0)))}`,`<table class="bb-t"><thead><tr><th style="background:${th}">Who</th><th style="background:${th}">Account</th><th style="background:${th};text-align:right">Owed</th></tr></thead><tbody>${df.map(x=>`<tr><td style="font-weight:700">${e(x.d||'')}</td><td>${e(X_().acctName(x.a)||x.a)}</td><td class="n" style="width:140px">${money(r2(x.amt))}</td></tr>`).join('')}<tr class="bb-tot"><td colspan="2" style="background:${ti}">Total deferred</td><td class="n" style="background:${ti}">${money(r2(df.reduce((s,x)=>s+x.amt,0)))}</td></tr></tbody></table>`);
    return h}

  // ---------- Rounds: Shoot (through wrap) and Finish (post + delivery), each round's net against what it needs
  function roundsHTML(){const F=finFacts(),N=roundNeed(),th=B().theme(),ti=B().tint(th);
    const card=rd=>{const S=F.S.filter(s=>rdOf(s)===rd);const net=r2(S.reduce((a,s)=>a+s.net,0)),got=r2(S.reduce((a,s)=>a+s.got,0)),need=N[rd];const gap=r2(Math.max(0,need-net)),over=r2(Math.max(0,net-need));const W=Math.max(need,net,1);const pr=v=>Math.max(0,v/W*100);
      return `<div class="bb-card" style="padding:16px;display:flex;flex-direction:column;gap:12px;flex:1;min-width:300px"><div style="display:flex;align-items:baseline;gap:10px"><h2 style="font:600 24px 'EB Garamond',serif;margin:0">${rd}</h2><span style="font-weight:700">${rd==='Shoot'?'Prep through wrap':'Post and delivery'}</span></div>
        <div class="bb-stats" style="border:0;padding:0">${X_().stat('Needs',money(need))}${X_().stat('Net pledged',money(net))}${X_().stat('Received',money(got))}${gap?X_().stat('Short',money(gap),'bad'):X_().stat('Covered',over?'+'+money(over):'✓')}</div>
        <div style="display:flex;height:20px;border:1.5px solid #111"><div style="width:${pr(Math.min(got,need))}%;background:#1f6b2a"></div><div style="width:${pr(Math.max(0,Math.min(net,need)-got))}%;background:repeating-linear-gradient(45deg,#1f6b2a 0 3px,#fff 3px 7px)"></div><div style="width:${pr(gap)}%;background:#b00012"></div></div>
        <table class="bb-t"><thead><tr>${['Source','Type','Net received'].map((c,i)=>`<th style="background:${th};${i===2?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${S.map(s=>`<tr><td style="font-weight:700">${e(s.name||'Source')}</td><td>${e(s.kind==='IN-KIND'?'In-kind':(s.kind||'GRANT')[0]+(s.kind||'GRANT').slice(1).toLowerCase())}</td><td class="n">${money(s.net)}</td></tr>`).join('')||`<tr><td colspan="3" style="font-weight:700;padding:12px 10px">No sources in this round. Pick the round on Sources.</td></tr>`}
        <tr class="bb-tot"><td colspan="2" style="background:${ti}">Total</td><td class="n" style="background:${ti}">${money(net)}</td></tr></tbody></table></div>`};
    return `<div style="display:flex;gap:16px;flex-wrap:wrap">${card('Shoot')}${card('Finish')}</div>`}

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
        return pg('team',`<h2 class="pp-h">Team</h2>${L.map(b=>`<div class="pp-bio"><b>${e(b.n)}</b>${b.r?` · ${e(b.r)}`:''}${b.t?paras(b.t):''}</div>`).join('')||'<p>Team bios are written in Delivery’s press kit.</p>'}`)},
      fest:()=>{let L=[];try{L=window.GroveFest&&GroveFest.targets?GroveFest.targets():[]}catch(x){}return pg('fest',`<h2 class="pp-h">Festival plan</h2>${L.length?`<table class="pp-t"><tbody>${L.map(w=>`<tr><td style="font-weight:700">${e(w.name)}</td><td>${e(w.when||'')}</td></tr>`).join('')}</tbody></table>`:'<p>Festival targets are chosen in the Festival Plan.</p>'}`)},
      sup:()=>pg('sup',`<h2 class="pp-h">Letters of support</h2>${paras(T.sup)}`),
      pledge:()=>pg('pledge',`<h2 class="pp-h">How to give</h2>${paras(T.pledge)}`)};
    return p.order.filter(k=>p.on.includes(k)).map(k=>B_[k]()).join('')}
  function ppSrc(){const p=ppCfg();const h=ppPages(p);const who=String(p.who||'').trim();const ini=who?'_'+who.split(/\s+/).filter(Boolean).map(x=>x[0]).join('').toUpperCase():'';const d=new Date(),p2=n=>String(n).padStart(2,'0');
    const file=`${typeof fnSafe==='function'?fnSafe(ttl()):ttl()}_Pitch Packet_V${Math.max(1,parseInt(p.v,10)||1)}_${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}${ini}`;
    return {h,sel:h?[['pp','Pitch packet']]:[],opt:{bw:!!wmCfgB().bw,prep:''},file}}
  const ppCss=`.ppk .pp-in{font:11.5pt/1.55 Lato,sans-serif;color:#111;padding:.3in .35in}.ppk .pp-h{font:600 22pt 'EB Garamond',serif;margin:0 0 12pt}.ppk .pp-h3{font:600 14pt 'EB Garamond',serif;margin:16pt 0 6pt}.ppk p{margin:0 0 9pt}.ppk .pp-date{text-align:right;margin-bottom:24pt}.ppk .pp-sig{margin-top:28pt}
    .ppk .pp-title{text-align:center;margin-top:2.4in}.ppk .pp-title h1{font:600 40pt 'EB Garamond',serif;margin:0 0 16pt}.ppk .pp-title div{margin-top:6pt;font-weight:700}.ppk .pp-log{font:italic 14pt 'EB Garamond',serif;max-width:5in;margin:0 auto 22pt}
    .ppk .pp-t{border-collapse:collapse;width:100%}.ppk .pp-t th{background:#111;color:#fff;text-align:left;padding:5pt 7pt;font-size:9pt;text-transform:uppercase;letter-spacing:.04em}.ppk .pp-t td{padding:5pt 7pt;border-bottom:1px solid #ddd}.ppk .pp-gt td{font-weight:900;border-top:1.5px solid #111}.ppk .pp-bio{margin-bottom:12pt}`;
  let ppQ=null;function ppQueue(){clearTimeout(ppQ);ppQ=setTimeout(()=>{const el=document.getElementById('bbPP');if(el&&window.GrovePrint){if(!document.getElementById('ppCss')){const st=document.createElement('style');st.id='ppCss';st.textContent=ppCss;document.head.appendChild(st)}GrovePrint.preview(el,ppSrc)}},80)}
  function ppHTML(){const p=ppCfg(),ed=B().canEdit();const F=finFacts();const who=String(p.who||'').trim();
    const names=[...new Set(F.S.map(s=>String(s.name||'').trim()).filter(Boolean))];
    const list=p.order.map((k,i)=>`<div style="display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid #e6dccb"><label style="display:flex;gap:8px;align-items:center;flex:1;font-weight:700"><input type="checkbox" ${p.on.includes(k)?'checked':''} ${ed?'':'disabled'} onchange="GroveBBCash.pp('on','${k}',this.checked)">${e(PPN[k])}</label><span class="bb-tag" style="background:${PPG[k]?'#111':'#bd5103'};margin:0">${PPG[k]?'From The Grove':'Typed'}</span>${ed?`<button class="bb-more" style="visibility:visible" aria-label="Move ${e(PPN[k])} up" ${i?'':'disabled'} onclick="GroveBBCash.pp('mv','${k}',-1)">↑</button><button class="bb-more" style="visibility:visible" aria-label="Move ${e(PPN[k])} down" ${i<p.order.length-1?'':'disabled'} onclick="GroveBBCash.pp('mv','${k}',1)">↓</button>`:''}</div>`).join('');
    const ta=(k,l,ph,v)=>`<label style="display:flex;flex-direction:column;gap:4px"><span class="bb-lbl">${l}</span><textarea class="bb-fld" rows="4" style="resize:vertical" aria-label="${l}" placeholder="${ph||''}" ${ed?'':'disabled'} onchange="GroveBBCash.pp('tx','${k}',this.value)">${e(v!=null?v:(p.tx||{})[k]||'')}</textarea></label>`;
    const typed=[];if(p.on.includes('cover'))typed.push(ta('cover','Cover letter','The letter every recipient gets'));if(who&&p.on.includes('cover'))typed.push(`<label style="display:flex;flex-direction:column;gap:4px"><span class="bb-lbl">Paragraph for ${e(who)} only</span><textarea class="bb-fld" rows="3" style="resize:vertical" aria-label="Paragraph for ${e(who)}" ${ed?'':'disabled'} onchange="GroveBBCash.pp('per','',this.value)">${e((p.per||{})[who]||'')}</textarea></label>`);
    if(p.on.includes('log')||p.on.includes('title'))typed.push(`<div style="display:flex;flex-direction:column;gap:4px"><span class="bb-lbl">Logline</span>${GroveDetails.line('logline',e)}</div>`);if(p.on.includes('log'))typed.push(ta('syn','Synopsis',pkT('syL')||pkT('syS')?'From the press kit':''));if(p.on.includes('dir'))typed.push(ta('dir','Director’s statement',pkT('stmt')?'From the press kit':''));
    if(p.on.includes('hist'))typed.push(ta('hist','Project history'));if(p.on.includes('sup'))typed.push(ta('sup','Letters of support','Who supports the film, and what they said'));if(p.on.includes('pledge'))typed.push(ta('pledge','Pledge / commitment letter','How money reaches the production account (account name, fiscal sponsor if any). Kept for every packet.'));
    ppQueue();
    return `<div class="bb-bar" style="align-items:flex-end;gap:12px;flex-wrap:wrap"><h2 style="font:600 24px 'EB Garamond',serif;margin:0">Pitch packet</h2><label style="display:flex;flex-direction:column;gap:3px"><span class="bb-lbl">Prepared for</span><input class="bb-fld" list="ppWho" aria-label="Prepared for" value="${e(who)}" placeholder="No one" ${ed?'':'disabled'} onchange="GroveBBCash.pp('who','',this.value)"><datalist id="ppWho">${names.map(n=>`<option value="${e(n)}">`).join('')}</datalist></label>
      <label style="display:flex;flex-direction:column;gap:3px"><span class="bb-lbl">Version</span><input class="bb-fld" style="width:70px" aria-label="Version" value="${e(p.v||1)}" ${ed?'':'disabled'} onchange="GroveBBCash.pp('v','',this.value)"></label>${GrovePrint.bwToggle()}<button class="bb-btn o" ${p.on.length?'':'disabled'} onclick="GroveBBCash.ppPrint()">Download PDF</button></div>
      <div style="display:grid;grid-template-columns:minmax(280px,360px) 1fr;gap:16px;align-items:start" class="pp-grid">
        <div style="display:flex;flex-direction:column;gap:14px"><div class="bb-card">${list}</div>${typed.length?`<div class="bb-card" style="padding:14px 16px;display:flex;flex-direction:column;gap:12px"><b>Your words</b>${typed.join('')}</div>`:''}</div>
        <div id="bbPP" class="bb-card" style="min-height:420px;overflow:auto;padding:12px"></div></div>
      <style>@media(max-width:860px){.pp-grid{grid-template-columns:1fr!important}}</style>`}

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
  function hotHTML(){let ks=[];try{ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b)}catch(z){}if(!ks.length)return `<div class="bb-empty">No shoot days yet.</div>`;
    if(hday==null||!ks.includes(+hday)){const t=X_().today();const i=ks.findIndex(k=>DAYS[k].iso===t);hday=i>=0?ks[i]:ks[0]}
    const d=hday,i=ks.indexOf(d),th=B().theme(),ti=B().tint(th),ed=B().canEdit();const bud=hotBudget();const A=hotActual(d,bud);const o=hotDay(d);
    let prev={};for(const k of ks){if(k>=d)break;const Ak=hotActual(k,bud);for(const [c] of HC)if(Ak[c].v!=null)prev[c]=r2((prev[c]||0)+(bud[c]-Ak[c].v))}
    const lab=k=>`Day ${ks.indexOf(k)+1} of ${ks.length}${DAYS[k].iso?' · '+wmd(DAYS[k].iso):''}`;
    let F=null;try{F=window.GroveDPR&&GroveDPR.facts(d)}catch(z){}
    let ppl=[];try{ppl=H().all('pp').map(r=>r.d||{}).filter(p=>p.name).map(p=>({n:p.name,r:((p.roles||[])[0]||{}).title||p.role||''}))}catch(z){}
    const appr=o.by||((ppl.find(p=>/^producer$/i.test(p.r))||{}).n)||'';
    let h=`<div class="bb-bar"><select class="bb-fld" style="font-weight:900" onchange="GroveBBCash.hday(this.value)">${ks.map(k=>`<option value="${k}" ${k===d?'selected':''}>${e(lab(k))}</option>`).join('')}</select>${i>0?`<button class="bb-btn s" onclick="GroveBBCash.hday(${ks[i-1]})">${e(lab(ks[i-1]))}</button>`:''}<div class="r">${window.GroveDPR?`<button class="bb-btn s" onclick="GroveDPR.open(${d})">DPR Day ${i+1}</button>`:''}</div></div>`;
    let tB=0,tA=0,tP=0;let tIn=0;const rows=HC.map(([k,l])=>{const no=A[k].v==null;const v=no?0:r2(bud[k]-A[k].v);tB+=bud[k];if(!no){tA+=A[k].v;tIn+=bud[k]}tP+=prev[k]||0;
      return `<tr><td style="font-weight:700">${l}</td><td class="n">${money(bud[k])}</td><td style="width:130px"><input class="bb-ci n" data-k="hc.${d}.${k}" style="${A[k].typed?'font-weight:900':''}" value="${no?'':money(A[k].v)}" placeholder="Not Entered" ${ed?'':'disabled'} onchange="GroveBBCash.hc('${k}',this.value)"></td><td class="n ${v<0?'bb-bad':''}">${no?'':X_().par(v)}</td><td class="n">${X_().par(prev[k]||0)}</td><td class="n ${(v+(prev[k]||0))<0?'bb-bad':''}">${X_().par(r2(v+(prev[k]||0)))}</td></tr>`}).join('');
    const today=r2(tIn-tA),todate=r2(today+tP);
    h+=`<div class="bb-card bb-stats">${X_().stat('Today',X_().par(today),today<0?'bad':'')}${X_().stat('To date',X_().par(todate),todate<0?'bad':'')}<div><span class="bb-lbl">Approved by</span><select class="bb-fld" style="font-weight:900;margin-top:3px" ${ed?'':'disabled'} onchange="GroveBBCash.appr(this.value)"><option value=""></option>${ppl.map(p=>`<option value="${e(p.n)}" ${p.n===appr?'selected':''}>${e(p.n)}${p.r?' · '+e(p.r):''}</option>`).join('')}</select></div></div>`;
    h+=X_().sec('hcc','Costs',HC.length,`<table class="bb-t"><thead><tr>${['','As budgeted','Actual','Today (over) under','Previous','Grand total'].map((c,j)=>`<th style="background:${th};${j?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows}
      <tr class="bb-tot"><td style="background:${ti}">Total</td><td class="n" style="background:${ti}">${money(r2(tB))}</td><td class="n" style="background:${ti}">${money(r2(tA))}</td><td class="n" style="background:${ti}">${X_().par(today)}</td><td class="n" style="background:${ti}">${X_().par(r2(tP))}</td><td class="n" style="background:${ti}">${X_().par(todate)}</td></tr></tbody></table>`);
    if(F){const T=F.tm.T;const kv=(l,v)=>`<div style="display:flex;flex-direction:column;gap:2px"><span class="bb-lbl">${l}</span><b style="font-size:15px">${v||'—'}</b></div>`;const grid=x=>`<div style="display:flex;gap:28px;flex-wrap:wrap;padding:4px 16px 16px">${x}</div>`;
      h+=X_().sec('hch','Hours',dur(F.tm.total),grid(kv('Crew call',clk(T.call.v))+kv('First shot',clk(T.first.v))+kv('Lunch',T.m1i.v!=null?`${clk(T.m1i.v)} – ${clk(T.m1o.v)}`:'')+kv('Camera wrap',clk(T.wrap.v))+kv('Last out',clk(T.out.v))+kv('Hours',dur(F.tm.total))),'',true);
      const P=F.pr;const sch=P.A.rows.length;const shot=P.A.rows.filter(r=>r.st==='Shot').length;const pgs=P.A.rows.reduce((s,r)=>s+(r.e8||0),0);const beh=P.A.rows.filter(r=>(r.typed||P.A.filed)&&(r.st==='Not shot'||r.st==='Part')).length;
      h+=X_().sec('hcs','Scenes & pages',`${shot} of ${sch} shot`,grid(kv('Scenes · scheduled',sch)+kv('Scenes · shot',P.today.n)+kv('Pages · scheduled',pg8(pgs))+kv('Pages · shot',pg8(P.today.pg))+kv('Schedule',beh?`${beh} scene${beh===1?'':'s'} behind`:'On schedule')),'',true);
      const m=F.media;h+=X_().sec('hcm','Media',m.cards?`${m.cards} card${m.cards===1?'':'s'}`:m.rolls?`${m.rolls} roll${m.rolls===1?'':'s'}`:'',grid((m.cards||!m.rolls?kv('Cards used',m.cards||0)+kv('Footage',m.gb?m.gb+' GB':''):kv('Rolls',m.rolls)+kv('Feet',m.ft))+kv('Backed up',m.bk?`${m.bk} cop${m.bk===1?'y':'ies'}`:'')),'',false)}
    return h}

  const api={cal,plan,periods,TIMINGS,FN,finFacts,
    pageFor(o){const k=[sub,view,gran,hday];sub=o.sub||sub;view=o.view||view;gran=o.gran||gran;if(o.hday!=null)hday=o.hday;try{return html()}finally{[sub,view,gran,hday]=k}},
    sub(s){sub=s;B().render2()},view(v){view=v;B().render2()},gran(g){gran=g;B().render2()},win(w){win=w;B().render2()},ver(v){pv=v;B().render2()},
    first(v){if(!/^\d{4}-\d\d-\d\d$/.test(v))return;const h=H();if(h.isOwner&&h.isOwner())h.update({settings:Object.assign({},h.doc.settings||{},{first:v})});mut('bbcf',CF,o=>{o.first=v})},
    note(k,v){mut('bbcf',CF,o=>{o.notes=o.notes||{};if(String(v).trim())o.notes[k]=String(v).slice(0,40);else delete o.notes[k]})},
    timing(a,v){mut('bbcf',CF,o=>{if(v)o.t[a]=v;else delete o.t[a]})},
    srcAdd(){fOpen=null;mut('bbf',FN,o=>{o.src.push({id:B().nid(),name:'',kind:'GRANT',pledged:null,rc:[]})});setTimeout(()=>{const L=[...document.querySelectorAll('[data-k$=".name"]')].filter(i=>!i.value);if(L[0])L[0].focus()},30)},
    src(id,f,v){mut('bbf',FN,o=>{const s=o.src.find(z=>z.id===id);if(!s)return false;if(f==='kind'){s.kind=KINDS[(KINDS.indexOf(s.kind||'GRANT')+1)%KINDS.length]}else if(f==='kindv'){if(KINDS.includes(v))s.kind=v}else if(f==='pledged')s.pledged=num(v);else if(f==='pf'||f==='sf'||f==='cf')s[f]=num(v);else s[f]=v})},
    srcDel(id){mut('bbf',FN,o=>{o.src=o.src.filter(z=>z.id!==id)})},fopen(id){fOpen=fOpen===id?null:id;B().render2()},
    rcAdd(id){mut('bbf',FN,o=>{const s=o.src.find(z=>z.id===id);if(!s)return false;s.rc=(s.rc||[]).concat([{dt:X_().today(),amt:null,exp:false}])})},
    rc(id,i,f,v){mut('bbf',FN,o=>{const s=o.src.find(z=>z.id===id);const r=s&&(s.rc||[])[i];if(!r)return false;r[f]=f==='amt'?num(v):v})},
    rcDel(id,i){mut('bbf',FN,o=>{const s=o.src.find(z=>z.id===id);if(!s)return false;s.rc.splice(i,1)})},
    hday(d){hday=+d;B().render2()},
    fsub(v){fsub=v;B().render2()},goFin(v){sub='Financing';fsub=v||'Sources';try{GroveBB.tab('Cash Flow & Financing')}catch(x){}B().render2()},
    rwAdd(){mut('bbf',FN,o=>{o.rw=(o.rw||[]).concat([{id:B().nid(),tier:'',pledge:null,n:null,cost:null,ship:null}])})},
    rw(id,k,v){mut('bbf',FN,o=>{const t=(o.rw||[]).find(z=>z.id===id);if(!t)return false;t[k]=k==='tier'||k==='acct'?String(v||'').trim():num(v)})},
    rwDel(id){mut('bbf',FN,o=>{o.rw=(o.rw||[]).filter(z=>z.id!==id)})},
    rwAcc(id){const f=rwFacts().find(x=>x.key===id);if(!f||!f.acct||!B().canEdit())return;let ok=false;GroveBB.mutL(Lx=>{GroveBB.putRow(Lx,z=>z.rw===id,f.acct,{d:f.lab,r:f.amt},(M,z)=>(M.A[f.acct]=M.A[f.acct]||[]).push(Object.assign({k:'line',a:1,u:'Allow',x:1,rw:id},z)));ok=true},1);if(!ok)return;mut('bbf',FN,o=>{o.rwb=Object.assign({},o.rwb||{},{[id]:f.s});if(o.rwd)delete o.rwd[id]})},
    rwDeny(id){const f=rwFacts().find(x=>x.key===id);if(!f)return;mut('bbf',FN,o=>{o.rwd=Object.assign({},o.rwd||{},{[id]:f.s})})},
    rwInc(){return rwFacts().length},rwList:()=>rwFacts().filter(f=>f.acct).map(f=>[f.key,f.lab,money(f.amt)]),cfv,rwIncHTML,backers,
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
  if(window.GroveGo&&GroveGo.view)GroveGo.view('budget','bbcash',()=>({sub,view,gran,win,hday,fsub}),o=>{({sub=sub,view=view,gran=gran,win=win,hday=hday,fsub=fsub}=o)});
  window.GroveBBCash=api;
  const reg=()=>{if(!window.GroveBBMore){setTimeout(reg,50);return}GroveBBMore.reg('Cash Flow & Financing',{html})};reg();
})();
