export default async function(page,ok,shot,errs){const w=t=>page.waitForTimeout(t);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Test')});await ev(()=>GroveShell.npCreate());
  await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
  for(const r of [1,2]){await page.locator('.gstg .hat:visible').first().click();await w(1500);ok('opens from header '+r,await ev(()=>!!document.querySelector('.hb-top')))}
  for(const t of ['core','kinds','rq','w','bk','core'])for(const r of [1,2]){await page.locator('.hb-tabs button').nth(['core','kinds','rq','w','bk'].indexOf(t)).click();await w(600);ok(t+' empty state '+r,await ev(()=>document.querySelector('.hb-body').textContent.trim().length>10))}
  await shot('b-empty');await page.locator('button:text-is("+ Element")').click();await w(800);ok('add on blank',await ev(()=>GroveHat.rec().core.length===1));
  await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()==='hat',null,{timeout:40000});await w(2500);ok('refresh keeps it',await ev(()=>GroveHat.rec().core.length===1&&!!document.querySelector('.hb-card')));
  await page.locator('.hb-top button:text-is("Print")').click();await w(2000);ok('print',await ev(()=>!!document.querySelector('.pgx')));
  ok('no errors',!errs.length)}
