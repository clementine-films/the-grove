// Producer Hat part 1 (Dec 14 rebuild) on a blank production: BLANK=1 STEPS=./hatblank.mjs node jb.mjs out. Cloud harness only.
export default async function(page,ok,shot,errs){const w=t=>page.waitForTimeout(t);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Test')});await ev(()=>GroveShell.npCreate());
  await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
  for(const r of [1,2]){await page.locator('.gstg .hat:visible').first().click();await w(1500);await ev(()=>go('Producer’s Brief'));await w(500);ok('opens from header, then the Brief '+r,await ev(()=>!!document.querySelector('.hb-top')))}
  for(const t of ['Scenes','Elements','Scenes','Elements'])for(const r of [1,2]){await page.locator(`.hb-tabs button:has-text("${t}")`).click();await w(500);ok(t+' empty state '+r,await ev(t=>t==='Scenes'?/No Scenes Yet/.test(document.body.textContent):/No Elements Yet/.test(document.body.textContent),t))}
  await shot('b-empty');
  for(const r of [1,2]){await page.locator('.hb-add').click();await w(800)}ok('+ Element twice on blank',await ev(()=>GroveHat.rec().el.length===2));
  for(const t of ['Serves','Departments','Reference','Decide'])for(const r of [1,2]){await page.locator(`.hb-pan .hb-ptabs button:has-text("${t}")`).click();await w(400);ok(t+' on a blank element '+r,await ev(()=>document.querySelector('.hb-pan .hb-pbody').textContent.trim().length>3))}
  await page.locator('.hb-pan button[aria-label="Importance 3"]').click();await w(600);await page.locator('.hb-pan .hb-tq button:has-text("Protect")').click();await w(800);
  await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()==='hat',null,{timeout:40000});await w(2500);ok('refresh keeps it',await ev(()=>GroveHat.rec().el.length===2&&!!document.querySelector('.hb-erow')));
  await ev(()=>{window.print=()=>{window.__pr=(window.__pr||0)+1}});for(const r of [1,2]){await page.locator('#hbPrB').click();await w(300);await page.locator('.hb-top button:text-is("Print")').click();await w(1800);await ev(()=>window.dispatchEvent(new Event('afterprint')))}ok('print twice',await ev(()=>window.__pr===2));
  ok('no errors',!errs.length)}
