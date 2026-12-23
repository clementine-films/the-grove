// Festival Path's engine on the LIVE library: the mock's random festival runs (six goal orders, every trade-off answer, answers out of order), and the one-page print
import {seed,OLD} from './fpseed.mjs';
export default async(page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
 const o=JSON.parse(JSON.stringify(OLD));o.plans[0].wl='2027-01-22';await seed(page,o);await ev(()=>GroveShell.tool('fest'));await w(3000);
 const r=await ev(async N=>{const c=GroveFestPath._cx(),P=c.P,FEST=c.FEST,BASE=P.clone(c.q);BASE.hold=250;BASE.budget=900;BASE.film.student=1;
  let seed=7;const rnd=n=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return Math.floor(((t^t>>>14)>>>0)/4294967296*n)};
  const orders=[['d','o','m'],['d','m','o'],['o','d','m'],['o','m','d'],['m','d','o'],['m','o','d']];const bad=[];let nb=0;const err=(w,p,x)=>{nb++;if(bad.length<12)bad.push([w,String(x).slice(0,300),p.goals.join(''),JSON.stringify(p.res)])};
  let leads={},alts={},heads={},ends={},steps=0,runs=0;const states=[];
  const chk=(p,m)=>{steps++;P.other(p,m).forEach(a=>{alts[a.id]=(alts[a.id]||0)+1;if(/undefined|NaN|null|\$-|Invalid/.test(JSON.stringify(a))||!a.b)err('other play',p,JSON.stringify(a))});const t=JSON.stringify(m.D?{h:m.h,w:m.why,c:m.change,a:[m,...m.alt].map(x=>[x.h,x.play,x.wins,x.costs,x.first])}:m);if(/undefined|NaN|null|\[object|Invalid|\s\.|\.\.|,,/.test(t))err('text',p,t);if(!m.h||!m.why.length)err('empty',p,t);heads[m.type]=(heads[m.type]||0)+1;
   const G=P.goals(p);for(const g in G)if(/undefined|NaN|Invalid/.test(G[g].t))err('goal',p,G[g].t);P.nextTwo(p).forEach(k=>{const s=JSON.stringify(P.look(p,k));if(/undefined|NaN|null|Invalid/.test(s))err('look',p,s)});if(states.length<4000&&rnd(6)===0)states.push(P.clone(p))};
  let t0=performance.now();
  for(const g of orders)for(const q1 of ['','split','exit','bet','oscar'])for(const q2 of ['','a','b','c'])for(const q3 of ['take','exit','bet'])for(let r=0;r<N;r++){runs++;if(runs%20===0)await new Promise(r=>setTimeout(r,0));
   let p=P.clone(BASE);p.goals=g;p.q1=q1;p.q2=q2;p.q3=q3;p.stu={};if(rnd(2))p.save=p.dreams[rnd(5)];if(rnd(4)===0)p.film.online='2027-08-01';const luck=1+rnd(4);
   for(let i=0;i<70;i++){P.settle(p);const m=P.move(p);chk(p,m);
    if(m.type==='end'){ends[m.h]=(ends[m.h]||0)+1;break}
    if(m.type==='submit'){if(m.k==='saa')p.saa='sent';else{p.sent[m.k]=1;p.paid[m.k]=m.fee}continue}
    if(m.type==='add'){p.regs.push(m.k);continue}
    if(m.type==='late'){p=P.set(p,m.k,rnd(luck+1)?'no':'yes');continue}
    if(m.type==='prize'){const w=rnd(8)===0?'won':'lost';p.prize[m.k]=w;p.lastK=m.k;p.lastS=w;continue}
    if(m.type==='saa'){p.saa=rnd(10)?'lost':'won';continue}
    if(m.type==='test'){const j=(m.act||'').indexOf('_'),a=(m.act||'').slice(0,j),k=(m.act||'').slice(j+1);if(a==='rm'){p.dreams=p.dreams.filter(x=>x!==k);p.regs=p.regs.filter(x=>x!==k);if(p.save===k)p.save='all'}else if(a==='up'){p.later=p.later.filter(x=>x!==k);(p.dreams.length<5?p.dreams:p.regs).push(k)}else p.sent[p.regs[0]]=1;continue}
    if(m.type==='yes'){const D=m.D,k=m.k;leads[D.lead+'/'+D.m]=(leads[D.lead+'/'+D.m]||0)+1;
     for(const a of [m,...m.alt])if(!a.play||!a.wins.length||!a.costs.length||!a.first||a.wins.concat(a.costs).some(x=>!x))err('thin play',p,a.id);
     if(new Set([m.id,...m.alt.map(a=>a.id)]).size!==m.alt.length+1)err('same play twice',p,k);
     for(const a of [m,...m.alt])if(a.go==='in'&&(D.breaks.length||D.gone))err('accept breaks a promise',p,k);
     for(const a of [m,...m.alt])if(a.id==='split'){const z=P.set(P.set(p,k,'in'),D.pair.x,'in');if(P.shut(z,k)||P.shut(z,D.pair.x)||P.prem(z,k)===P.prem(z,D.pair.x))err('split impossible',p,k+D.pair.x)}
     if(D.m==='askExit'||D.m==='askTrade'){const o=p.ask[k];if(o.exit==='asked')o.exit=rnd(2)?'yes':'no';if(o.trade==='asked')o.trade=rnd(2)?'yes':'no';continue}
     if(D.m==='hold'){p=P.set(p,D.ask,rnd(luck+1)?'no':'yes');continue}
     const all=[m,...m.alt],a=rnd(3)?m:all[rnd(all.length)];if(a.go==='exit'){p.ask[k]={f:D.ask,exit:'asked'};continue}if(a.go==='trade'){p.ask[k]={f:D.ask,trade:'asked'};continue}
     if(a.go==='pass'&&!D.hurt.length&&!D.breaks.length&&!D.riv.length&&!D.gone)err('pass for nothing',p,k);
     p=P.set(p,k,a.go);if(a.go==='in')P.acc(p).forEach(x=>{const s=P.shut(p,x);if(s&&!/online|limit/.test(s))err('confirmed but closed',p,x+': '+s)});continue}
    const S=P.silent(p);if(!S.length){if(m.type==='wait'&&m.k){p.prize[m.k]='lost';p.lastK=m.k;p.lastS='lost'}else if(m.type==='wait')p.saa='lost';continue}
    const x=S[rnd(6)===0?rnd(Math.min(3,S.length)):0];const b=p;p=P.set(p,x,rnd(luck+1)?'no':'yes');if(/undefined/.test(P.diff(b,p).join()))err('diff',p,P.diff(b,p));if(i===69)err('never ends',p,m.h)}}
  window._fpStates=states;return {runs,steps,nb,bad,leads,alts,heads,ends,ms:Math.round(performance.now()-t0),states:states.length}},+(process.env.N||2));
 console.log(JSON.stringify(r,null,1));ok(`${r.runs} festival runs, ${r.steps} steps, no problem`,r.nb===0);for(const g of ['split','exit','bet','trade','oscar'])ok('play leads or shows: '+g,Object.keys(r.leads).some(x=>x.startsWith(g))||g==='trade'&&Object.keys(r.leads).some(x=>/Trade/.test(x)));
 // the print, on the states those runs went through, with the real page builder
 const pr=await ev(async()=>{const out={n:0,over:[],min:1,maxH:0};const S=window._fpStates.filter((x,i)=>i%Math.ceil(window._fpStates.length/300)===0);const real=GroveFestPath._cx();for(const s of S){const q=real.q;GroveFestPath._force(s);const h=GroveFestPath.print();const z=+(/zoom:([\d.]+)/.exec(h)||[0,1])[1];out.min=Math.min(out.min,z);const P=await GrovePrint.build(h,{});out.n++;if(P.length!==1)out.over.push([P.length,z,JSON.stringify(s.res)]);GroveFestPath._force(null)}out.over=[out.over.length,out.over[0]];return out});
 console.log(JSON.stringify(pr));ok(`${pr.n} prints on one page`,pr.over[0]===0);
}
