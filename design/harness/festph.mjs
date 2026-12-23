// Festival Plan on a phone (W=390): page tabs twice, everything fits, early plan, picker, panel, timeline, map, compare, subs, screenings, Home sheet.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);const fits=()=>ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1);
  await ev(()=>GroveShell.tool('fest'));await w(2500);
  ok('page tabs show',await page.locator('.fp-ptabs').isVisible());ok('early plan fits',await fits());await shot('p1-early');
  for(let k=0;k<2;k++)for(const p of ['Festivals','Submissions','Screenings','Print','Plan']){await page.locator(`.fp-ptabs button:text-is("${p}")`).click();await w(500);ok(`tab ${p} #${k+1}`,(await page.locator('.fp-ptabs button.on').textContent())===p&&await fits())}
  await page.locator('.fp-ptabs button:text-is("Festivals")').click();await w(400);
  for(let k=0;k<2;k++){await page.locator('button:has-text("+ Target")').click();await w(400);ok('picker opens #'+(k+1),await page.locator('.fp-pick').isVisible());if(k===0){await page.locator('.fp-pick button:has-text("Done")').click();await w(400)}}
  for(const [q,n,r] of [['Sundance','Sundance Film Festival','A'],['HollyShorts','HollyShorts Film Festival','B'],['Clermont','Clermont-Ferrand International Short Film Festival','A'],['Savannah','Savannah Film Festival','B']]){await page.locator('input[aria-label="Find a festival"]').fill(q);await w(500);await page.locator(`button[aria-label="Add ${n} to ${{A:'First Choice',B:'Second Choice',C:'Later'}[r]}"]`).click();await w(500)}
  ok('picker fits',await fits());await shot('p2-pick');await page.locator('.fp-pick button:has-text("Done")').click();await w(400);
  ok('targets list fits',await fits());await shot('p3-fests');
  for(let k=0;k<2;k++){await page.locator('tr.fp-r:has(b:text-is("Savannah"))').click();await w(400);ok('panel opens #'+(k+1),await page.locator('.fp-p').isVisible()&&await fits());if(k===0)await shot('p4-panel');await page.locator('.fp-p button[aria-label="Close"]').click();await w(400);ok('panel closes #'+(k+1),await page.locator('.fp-p').count()===0)}
  await page.locator('.fp-ptabs button:text-is("Plan")').click();await w(400);
  for(let k=0;k<2;k++)for(const v of ['Timeline','Compare','Map','Early Plan']){await page.locator(`.fp-seg button:text-is("${v}")`).click();await w(v==='Map'?1500:500);ok(`view ${v} #${k+1}`,(await ev(()=>GroveFest._view()))===v&&await fits());if(k===0)await shot('p5-'+v.replace(/\s/g,''))}
  await page.locator('.fp-seg button:text-is("Timeline")').click();await w(400);
  await page.locator('.fp-wif input[aria-label="What-if value"]').fill('2027-06-15');await page.locator('.fp-wif input[aria-label="What-if value"]').press('Tab');await w(600);ok('what-if fits',await fits());await shot('p6-whatif');await page.locator('.fp-wif button:text-is("Discard")').click();await w(400);
  await page.locator('.fp-ptabs button:text-is("Submissions")').click();await w(400);await page.locator('button:has-text("+ Entry")').click();await w(500);ok('submission row fits',await fits());await shot('p7-subs');
  await page.locator('.fp-ptabs button:text-is("Screenings")').click();await w(400);await page.locator('button:has-text("+ Screening")').click();await w(500);ok('screening row fits',await fits());await shot('p8-scr');
  await page.locator('.fp-ptabs button:text-is("Print")').click();await w(400);ok('print fits',await fits());await shot('p9-print');
  // P13 (Dec 21): the film's own rule sheets, in Festival Plan › Festivals › Rule Sheets
  await page.locator('.fp-ptabs button:text-is("Festivals")').click();await w(500);await page.locator('.fp-seg button:text-is("Rule Sheets")').click();await w(700);ok('film library fits',await fits());await shot('p10-lib');
  await page.locator('.fp-lib .fl-lib tr:has-text("Sundance Film Festival")').click();await w(700);ok('film sheet fits',await fits());await shot('p11-sheet');
  const tk=page.locator('.fp-lib .fl-t tr.fl-r:has(.fl-k:text-is("runtime")) input[type=checkbox]').first();const t0=await tk.isChecked();for(let k=0;k<2;k++){await tk.click();await w(600)}ok('tick twice',(await tk.isChecked())===t0);
  const pid=await ev(()=>GroveShell.handle().id);
  await ev(()=>GroveShell.home());await w(2000);await ev(()=>{GroveHome.tab('rules');GroveHome.ruSeg('Festivals')});await w(1500);ok('account library fits',await fits());
  await page.locator('#gHome .fl-lib tr:has-text("Sundance Film Festival")').click();await w(600);ok('account sheet fits, read-only',await fits()&&await page.locator('#gHome .fl-t input[type=checkbox]:not([disabled])').count()===0);await shot('p12-acct');
};
