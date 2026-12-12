// Delivery on a phone (W=390): tabs twice, everything fits, delivery picker, new delivery, i tap, status, assets panel below.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);const fits=()=>ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1);
  await ev(()=>GroveShell.tool('deliv'));await w(2000);
  ok('page tabs show',await page.locator('.dv-ptabs').isVisible());ok('fits empty',await fits());
  await ev(()=>{GroveDeliv.go('Assets')});await w(500);
  for(const n of ['Final master','Captions']){await page.locator('input[aria-label="Add an asset"]').fill(n);await page.locator('input[aria-label="Add an asset"]').press('Enter');await w(500)}
  ok('assets panel fits',await fits());await shot('p5-assets');
  await page.locator('.dv-ptabs button:text-is("Deliveries")').tap();await w(500);
  await page.locator('.dv-ptabs').evaluate(()=>{});
  await ev(()=>GroveDeliv.newOpen());await w(500);ok('new fits',await fits());
  await page.locator('#dvNewN').fill('NYU Final Screening');
  for(const n of ['Screening master','SDH captions','Final credits','E&O certificate'])await page.locator(`.dv-ck label:has-text("${n}") input`).first().check();
  const iB=page.locator('button[aria-label="What is E&O certificate"]');await iB.tap();await w(300);ok('i tap shows',await page.locator('.dv-tip').isVisible());await shot('p3-new');await iB.tap();await w(300);ok('i tap hides',await page.locator('.dv-tip').count()===0);
  await page.locator('button:text-is("Create delivery")').tap();await w(800);
  ok('picker shows on phone',await page.locator('.dv-dpick').isVisible());ok('cards hidden on phone',!(await page.locator('.dv-list').isVisible()));ok('deliveries fits',await fits());
  await page.locator('tr.dv-r:has(b:text-is("Final credits")) select[aria-label="Status"]').selectOption('sent');await w(500);ok('status set on phone',await ev(()=>GroveDeliv._st()[0].find(x=>x[0]==='Final credits')[1]==='sent'));
  await shot('p1-deliveries');
  for(let k=0;k<2;k++)for(const p of ['Assets','Paperwork','Press Kit','Archive','Print','Deliveries']){await page.locator(`.dv-ptabs button:text-is("${p}")`).tap();await w(600);ok(`tab ${p} #${k+1}`,await ev(p=>document.querySelector('.dv-top h1').textContent===p,p));ok(`${p} fits #${k+1}`,await fits());if(k===0)await shot('p-'+p.replace(/\s/g,''))}
};
