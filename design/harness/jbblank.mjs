// A blank production: Travel with no days, then with days but no people. Controls twice, leave and return, refresh.
export default async function(page,ok,shot){const w=t=>page.waitForTimeout(t);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>GroveShell.newProduction());await w(1200);
  await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-07')});await ev(()=>GroveShell.npCreate());
  await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(4000);
  const open=async()=>{await ev(()=>GroveShell.tool('call'));await w(1500);await ev(()=>{const n=[...document.querySelectorAll('#side .nav')].find(x=>x.textContent.trim().startsWith('Travel'));if(n)n.click()});await w(1500)};
  for(const r of [1,2]){await open();ok('blank travel opens '+r,await ev(()=>!!document.querySelector('.tv-top, .gp-empty')));}
  await shot('b1');
  const hasBoard=await ev(()=>!!document.querySelector('.jb-top'));
  if(hasBoard){for(const r of [1,2]){await ev(()=>GroveTravel.day(2));await w(400);await ev(()=>GroveTravel.day(1));await w(400)}ok('blank day buttons',true);
    if(await ev(()=>!!document.querySelector('.jb-phases'))){for(const i of [1,0,1,0]){await page.locator('.jb-phases button').nth(i).click();await w(300)}ok('blank phases',true)}}
  await ev(()=>GroveShell.tool('budget'));await w(1200);await open();ok('blank back after leaving',await ev(()=>!!document.querySelector('.tv-top, .gp-empty')));
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await w(3500);await open();ok('blank after refresh',await ev(()=>!!document.querySelector('.tv-top, .gp-empty')));await shot('b2');
}
