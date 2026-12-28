// A blank production with no first shoot day: the Timeline's empty states, add a milestone, every page, refresh; Slate empty.
export default async function(page,ok,shot){const w=t=>page.waitForTimeout(t);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>GroveShell.newProduction());await w(1200);
  await ev(()=>{GroveShell.np('title','Blank Test')});await ev(()=>GroveShell.npCreate());
  await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
  ok('hub header row has Timeline',await ev(()=>!!document.querySelector('.sp-tlb')));
  for(const r of [1,2]){await ev(()=>GroveShell.tool('tl'));await w(1200);ok('empty roadmap '+r,await ev(()=>/No milestones yet/.test(document.querySelector('.main').textContent)));ok('no first shoot day note '+r,await ev(()=>!!document.querySelector('.tl-note')));await ev(()=>GroveShell.hub());await w(800)}
  await ev(()=>GroveShell.tool('tl'));await w(1000);await shot('b1-empty');
  for(const p of ['Month','Plan','Print','Roadmap'])for(const r of [1,2]){await ev(p=>go(p),p);await w(900);ok(p+' renders '+r,await ev(()=>document.querySelector('.main').textContent.length>20))}
  await ev(()=>go('Plan'));await w(600);ok('plan asks for first shoot day',await ev(()=>/first shoot day/.test(document.querySelector('.main').textContent)));
  await ev(()=>go('Roadmap'));await w(500);await page.locator('.tl-top .btn.or').click();await w(800);ok('milestone added (fixed date, no T)',await ev(()=>GroveBoard.handle().get('tl').d.ms[0].rule.k==='fix'));
  await page.locator('.tl-ed .tl-seg button',{hasText:'Counted'}).click();await w(600);ok('counted with no T: needs first shoot day',await ev(()=>/Needs the first shoot day/.test(document.querySelector('.tl-ed').textContent)));
  await shot('b2-noT');
  await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()==='tl',null,{timeout:40000});await w(2000);ok('refresh keeps the milestone',await ev(()=>GroveBoard.handle().get('tl').d.ms.length===1));
  await ev(()=>go('Print'));await w(1500);ok('print with nothing dated',await ev(()=>!!document.querySelector('.prwrap')));
}
