const {PQ:P,FEST,GN}=require('./path-logic.js');
let seed=7;const rnd=n=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return Math.floor(((t^t>>>14)>>>0)/4294967296*n)};
const orders=[['d','o','m'],['d','m','o'],['o','d','m'],['o','m','d'],['m','d','o'],['m','o','d']];
const bad=[];const err=(w,p,x)=>{if(bad.length<12)bad.push([w,x,p.goals.join(''),JSON.stringify(p.res)])};
let leads={},nplays={},alts={},steps=0,runs=0,heads={},ends={},multi=0;
const settle=p=>{const n=P.now(p);for(const k of [...p.dreams,...p.regs]){const d=P.dls(p,k)[0];if(d&&d[0]<n&&!p.res[k])p.sent[k]=1}return p};
const chk=(p,m)=>{steps++;P.other(p,m).forEach(a=>{alts[a.id]=(alts[a.id]||0)+1;if(/undefined|NaN|null|\$-/.test(JSON.stringify(a))||!a.b)err('other play',p,JSON.stringify(a))});const t=JSON.stringify(m.D?{h:m.h,w:m.why,c:m.change,a:[m,...m.alt].map(x=>[x.h,x.play,x.wins,x.costs,x.first])}:m);if(/undefined|NaN|null|\[object|\s\.|\.\.|,,/.test(t))err('text',p,t.slice(0,300));if(!m.h||!m.why.length)err('empty',p,t.slice(0,200));heads[m.type]=(heads[m.type]||0)+1;
 for(const g in P.goals(p)){const G=P.goals(p)[g];if(/undefined|NaN/.test(G.t))err('goal',p,G.t)}
 P.nextTwo(p).forEach(k=>{const L=P.look(p,k),s=JSON.stringify(L);if(/undefined|NaN|null/.test(s))err('look',p,s.slice(0,300))})};
for(const g of orders)for(const q1 of ['','split','exit','bet','oscar'])for(const q2 of ['','a','b','c'])for(const q3 of ['take','exit','bet'])for(let r=0;r<(+process.env.N||2);r++){runs++;
 let p=P.base('x',g);p.q1=q1;p.q2=q2;p.q3=q3;p.stu={};if(rnd(2))p.save=p.dreams[rnd(5)];if(rnd(4)===0)p.film.online='2027-08-01';const luck=1+rnd(4);
 for(let i=0;i<60;i++){settle(p);const m=P.move(p);chk(p,m);
  if(m.type==='end'){ends[m.h]=(ends[m.h]||0)+1;break}
  if(m.type==='submit'){if(m.k==='saa')p.saa='sent';else{p.sent[m.k]=1;p.paid[m.k]=m.fee}continue}
  if(m.type==='add'){p.regs.push(m.k);continue}
  if(m.type==='prize'){const w=rnd(8)===0?'won':'lost';p.prize[m.k]=w;p.lastK=m.k;p.lastS=w;continue}
  if(m.type==='saa'){p.saa=rnd(10)?'lost':'won';continue}
  if(m.type==='test'){const [a,k]=(m.act||'').split('_');if(a==='rm'){p.dreams=p.dreams.filter(x=>x!==k);p.regs=p.regs.filter(x=>x!==k);if(p.save===k)p.save='all'}else if(a==='up'){p.later=p.later.filter(x=>x!==k);p.dreams.length<5?p.dreams.push(k):p.regs.push(k)}else p.sent.dc=1;continue}
  if(m.type==='yes'){const D=m.D,k=m.k;leads[D.m+':'+m.h.replace(/(for|to|Until|Instead|Choose|Hold|Get|Turn Down).*/,'$1')]=1+(leads[D.m+':'+m.h.replace(/(for|to|Until|Instead|Choose|Hold|Get|Turn Down).*/,'$1')]||0);nplays[m.alt.length+1]=(nplays[m.alt.length+1]||0)+1;
   for(const a of [m,...m.alt]){if(!a.play||!a.wins.length||!a.costs.length||!a.first||a.wins.concat(a.costs).some(x=>!x))err('thin play',p,a.id+JSON.stringify([a.play,a.wins,a.costs,a.first]))}
   if(new Set([m.id,...m.alt.map(a=>a.id)]).size!==m.alt.length+1)err('same play twice',p,k);
   for(const a of [m,...m.alt])if(a.go==='in'&&(D.breaks.length||D.gone))err('accept breaks a promise',p,k);
   for(const a of [m,...m.alt])if(a.id==='split'){const z=P.set(P.set(p,k,'in'),D.pair.x,'in');if(P.shut(z,k)||P.shut(z,D.pair.x)||P.prem(z,k)===P.prem(z,D.pair.x))err('split impossible',p,k+D.pair.x)}
   if(D.m==='askExit'||D.m==='askTrade'){const o=p.ask[k];if(o.exit==='asked')o.exit=rnd(2)?'yes':'no';if(o.trade==='asked')o.trade=rnd(2)?'yes':'no';continue}
   if(D.m==='hold'){const z=rnd(luck+1)?'no':'yes';p=P.set(p,D.ask,z);continue}
   const all=[m,...m.alt],a=rnd(3)?m:all[rnd(all.length)];
   if(a.go==='exit'){p.ask[k]={f:D.ask,exit:'asked'};continue}if(a.go==='trade'){p.ask[k]={f:D.ask,trade:'asked'};continue}
   if(a.go==='pass'&&!D.hurt.length&&!D.breaks.length&&!D.riv.length&&!D.gone)err('pass for nothing',p,k);
   p=P.set(p,k,a.go);if(a.go==='in')P.acc(p).forEach(x=>{const s=P.shut(p,x);if(s&&!/online|limit/.test(s))err('confirmed but closed',p,x+': '+s)});
   continue}
  const S=P.silent(p);if(!S.length){if(m.type==='wait'&&m.k){p.prize[m.k]='lost';p.lastK=m.k;p.lastS='lost'}else if(m.type==='wait')p.saa='lost';continue}
  /* sometimes out of order */const x=S[rnd(6)===0?rnd(Math.min(3,S.length)):0];const b=p;p=P.set(p,x,rnd(luck+1)?'no':'yes');if(/undefined/.test(P.diff(b,p).join()))err('diff',p,P.diff(b,p));
  if(i===59)err('never ends',p,m.h)}}
console.log({runs,steps,heads,ends});console.log(leads,nplays,alts);console.log('problems',bad.length);bad.forEach(b=>console.log(b));
/* same result, six orders */
for(const g of orders){let p=P.base('x',g);p.stu={};[...p.dreams,...p.regs].forEach(k=>k!=='su'&&k!=='nh'&&(p.sent[k]=1));p.saa='sent';p=P.set(p,'tr','no');p=P.set(p,'qz','no');p.sent.te=1;const y=P.move(P.set(p,'dc','yes'));console.log(g.join(''),'|',y.h,'|',y.why.join('. '))}
let p=P.base('x',orders[0]);p.stu={};console.log(P.test(p));[...p.dreams,...p.regs].forEach(k=>k!=='su'&&k!=='nh'&&(p.sent[k]=1));p.saa='sent';
p.regs.push('rd');p.inv.rd=1;let q=P.set(p,'rd','yes');console.log('INVITE',JSON.stringify(P.decision(q,'rd').h),P.decision(q,'rd').why,P.decision(q,'rd').change);
q=P.clone(p);q.rules.lo={t:'world'};q=P.set(q,'tr','no');console.log(P.move(q).h,P.move(q).why);
