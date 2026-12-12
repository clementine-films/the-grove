// Rights on a phone (W=390): tabs twice, chain fits, edge tap, owner, registrations, print, Producer Role panel.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);const fits=()=>ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1);
  await ev(()=>GroveShell.tool('rights'));await w(2000);
  ok('page tabs show',await page.locator('.rt-ptabs').isVisible());ok('chain fits',await fits());await shot('p1-chain');
  const bad=page.locator('td.rt-e.bad').first();await bad.tap();await w(400);ok('tap edge shows why',await page.locator('tr.rt-why').count()===1);await page.locator('td.rt-e.bad').first().tap();await w(400);ok('tap again hides',await page.locator('tr.rt-why').count()===0);
  for(let k=0;k<2;k++)for(const p of ['Owner & Sources','Registrations','Print','Chain']){await page.locator(`.rt-ptabs button:text-is("${p}")`).tap();await w(700);ok(`tab ${p} #${k+1}`,await ev(p=>document.querySelector('.rt-top h1').textContent===(p==='Chain'?'Chain of Title':p),p));ok(`${p} fits`,await fits())}
  await page.locator('.rt-ptabs button:text-is("Owner & Sources")').tap();await w(700);
  await page.locator('select[aria-label="Owner"]').selectOption('n');await w(500);await page.locator('input[aria-label="Name"]').fill('Max Reyes Jr');await page.locator('input[aria-label="Name"]').press('Tab');await w(600);
  ok('owner typed on phone',await ev(()=>GroveRights.owner().n==='Max Reyes Jr'));await shot('p2-owner');
  await page.locator('select[aria-label="Owner"]').selectOption('auto');await w(500);
  await page.locator('.rt-ptabs button:text-is("Registrations")').tap();await w(600);await page.locator('button:text-is("+ Registration")').tap();await w(600);ok('registration row on phone',await page.locator('tr.rt-r').count()===1);ok('registrations fit',await fits());await shot('p3-reg');
  await page.locator('button[aria-label="Remove"]').tap();await w(200);await page.locator('button[aria-label="Remove"]').tap();await w(600);ok('removed on phone',await page.locator('.rt-empty').isVisible());
  await page.locator('.rt-ptabs button:text-is("Print")').tap();await w(600);await shot('p4-print');
  await ev(()=>GroveShell.tool('clear','Releases'));await w(1200);await ev(()=>GroveClear.rpick('clr~prole'));await w(800);await shot('p5-prole');
  ok('producer role fits',await fits());
  ok('no page errors',!errs.length);
};
