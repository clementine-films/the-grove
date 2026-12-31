// budtotals.mjs: every number the budget works out, written to a file, so two versions of the site can be compared to the cent.
//   PORT=8003 OUTF=a.json … STEPS=./budtotals.mjs   then   PORT=8000 OUTF=b.json …   then   diff a.json b.json
import fs from 'fs';
const W=ms=>new Promise(r=>setTimeout(r,ms));
export default async function(page,ok,shot,errs){const ev=(f,a)=>page.evaluate(f,a);const out={};
 await ev(()=>GroveShell.tool('budget','Budget'));await W(2500);
 const dump=async n=>{out[n]=await ev(()=>{const G=GroveBB,r={};for(const v of G.BB().vers){r[v.name+(v.locked?' (locked)':'')]=G.inVer(v.id,()=>{const X=G.calc(G.LN(v.id));const rows={};let i=0;for(const a in G.LN(v.id).A)for(const z of G.LN(v.id).A[a]){const R=X.rows[z.id]||{};rows[a+'.'+(i++)+' '+(z.d||'')]=[R.s,R.fr,R.t,!!R.unp,!!R.def]}
   return {total:X.total,atl:X.atl,btl:X.btl,ab:X.ab,cont:X.cont,fr:X.fr,def:X.deferred,unp:X.unpriced,cc:X.cc.map(c=>[c.name,c.pct,c.amt]),cat:Object.fromEntries(Object.entries(X.cat).map(([k,c])=>[k,[c.t,c.fr]])),acc:Object.fromEntries(Object.entries(X.acc).map(([k,c])=>[k,[c.t,c.fr,c.def,c.unp]])),g:G.G(),rows}})}return r})};
 await dump('as it opens');
 await ev(()=>{GroveBB.mutBB(b=>{b.cc=[{name:'Insurance',pct:3},{name:'Production Fee',pct:7.5}];b.cont=10},1)});await W(300);await dump('with two charges');
 // a version with its own globals: a copy, then its shoot days, a rate and a new global change in it alone
 await ev(()=>{const b=GroveBB.BB();const id='v~t';const h=GroveBoard.handle();});
 page.once('dialog',d=>d.accept('Own Globals'));await ev(()=>GroveBB.ver('+'));await W(600);
 if(await page.locator('.bb-ask input').count()){await page.locator('.bb-ask input').fill('Own Globals');await page.keyboard.press('Enter');await W(900)}
 await ev(()=>{GroveBB.gset('SD','7');GroveBB.gset('MINW','19.5');GroveBB.gset('PREP','12')});await W(500);
 await ev(()=>{GroveBB.mutL(L=>{const a=Object.keys(L.A).find(a=>L.A[a].some(r=>r.k==='line'));const r=L.A[a].find(r=>r.k==='line');r.a='SD * 2';r.x='SW';r.r=123.45},1)});await W(500);await dump('a version with its own globals');
 await ev(()=>GroveBB.lock());await W(900);{const y=page.locator('.ga-ask button.ok,.bb-ask button[data-x="1"],[data-ask-ok]').first();if(await y.count())await y.click().catch(()=>{})}await W(600);
 out.locked=await ev(()=>GroveBB.BB().vers.map(v=>[v.name,!!v.locked]));
 await ev(()=>{const b=GroveBB.BB();const o=b.vers.find(v=>!v.locked);if(o)GroveBB.ver(o.id)});await W(700);await ev(()=>{GroveBB.gset('SD','9')});await W(500);await dump('the first one changed after the second was locked');
 fs.writeFileSync(process.env.OUTF||'budtotals.json',JSON.stringify(out,null,1));ok('written: '+Object.keys(out).join(', '),true)}
