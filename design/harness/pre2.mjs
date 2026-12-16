const W=ms=>new Promise(r=>setTimeout(r,ms));
export default async function(page,ok,shot,errs){
  const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>{GroveShell.tool('budget');GroveBB.tab('Budget')});await W(2500);
  // a fresh version of the sample's budget: setup not done, lines empty, People still there
  await ev(()=>{GroveBB.mutL(L=>{for(const a in L.A)L.A[a]=[]},1);GroveBB.mutBB(b=>{b.setup={}},1)});await W(1500);
  await page.locator('.bb-types button',{has:page.locator('b',{hasText:/^Student Short$/})}).click();await W(800);
  await page.locator('button',{hasText:'Start budgeting'}).click();await W(2500);
  const f=await ev(()=>{const L=GroveBB.LN().A;let lab=0,people=0,it=0;for(const a in L){const ac=GroveBB.acctOf(a);if(!L[a].length)continue;if(ac&&GroveBB.isLabor(ac)){lab++;people+=L[a].filter(r=>r.k==='person').length}else it++}return {lab,people,it}});
  ok(`People win on people accounts: ${f.people} people in ${f.lab} accounts, from the production's People`,f.people>0);
  ok(`…and the preset's typical lines fill the item accounts (${f.it})`,f.it>=45);
  ok('no account holds the preset Allowance twice',await ev(()=>Object.values(GroveBB.LN().A).every(R=>R.filter(r=>r.d==='Allowance').length<=1)));
  await shot('P-sample');
}
