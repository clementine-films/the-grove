// What the Cap Solver suggests, for several budgets and caps, to a file: run on the version before (PORT=8003) and this one, then compare.
import fs from 'fs';
export default async(p,ok)=>{const ev=(f,a)=>p.evaluate(f,a);await ev(()=>GroveShell.tool('budget','Budget'));await p.waitForTimeout(2500);const o={};
 const rd=()=>ev(()=>{const T=l=>{const A=GroveBBCap.applied(l);return Math.round(GroveBB.calc(A.L,A.b).total*100)/100};const b=GroveBB.calc().total;return {total:b,m:GroveBBCap.levers().map(l=>[l.id,l.kind,l.from,l.to,l.tier,Math.round((b-T([l]))*100)/100]),r:GroveBBAn.ranges().tot,risks:GroveBBAn.risks().map(r=>[r.name,r.calc])}});
 for(const c of [18500,16000,12000,30000]){await ev(c=>GroveBB.mutBB(b=>{b.setup.cap=c},1),c);await p.waitForTimeout(200);o['cap '+c]=await rd()}
 await ev(()=>GroveBB.mutBB(b=>{b.setup.cap=15000;b.tier={'2212':'Gives first','5414':'Gives first','3506':'Flex'};b.mark={'3314':'Fixed','5321':'Ask first'}},1));await p.waitForTimeout(200);o.tiers=await rd();
 await ev(()=>GroveBB.mutBB(b=>{b.cc=[{name:'Insurance',pct:3}]},1));await p.waitForTimeout(200);o.charge=await rd();
 await ev(()=>GroveBB.mutBB(b=>{b.cc=[{name:'Bond',k:'flat',amt:400}]},1));await p.waitForTimeout(200);o.flat=await rd();
 if(process.env.EX){await ev(()=>{GroveBB.mutBB(b=>{b.cc=[{name:'Insurance',pct:10,ex:['IN-KIND']}]},1);GroveBB.mutL(L=>{for(const a of ['2212','2506'])for(const r of L.A[a])if(r.k==='line')r.tg=['IN-KIND']},1)});await p.waitForTimeout(200);o.ex=await rd()}
 fs.writeFileSync('capsame-'+(process.env.PORT||8000)+'.json',JSON.stringify(o,null,1));ok('written',true)}
