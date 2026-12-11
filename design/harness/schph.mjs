// Schedule split views on a phone (W=390 HH=844): one side at a time with a toggle; each control twice; refresh.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw x;await w(500)}}await w(450)};
  await ev(()=>GroveShell.tool('sched','Schedule'));await w(2000);
  await click('#main .ph1 .spl-b');ok('menu on phone',await ev(()=>document.querySelectorAll('.spl-m button').length===3));
  const box=await page.locator('.spl-m').boundingBox();ok('menu inside the screen',box&&box.x>=0&&box.x+box.width<=391);
  await shot('50-ph-menu');
  await click('.spl-m button:text-is("Shooting Order")');await w(900);
  ok('toggle shows',await ev(()=>!!document.querySelector('.spl.ph .spl-t')));
  for(const [b,pg] of [['Shooting Order','Day Shooting Order'],['Shooting Order','Day Shooting Order'],['Schedule','Schedule'],['Schedule','Schedule']]){await click(`.spl-t button:text-is("${b}")`);ok(`toggle ${b}`,await ev(pg=>!document.querySelector(`.spl-p[data-pg="${pg}"]`).classList.contains('off')&&page===pg,pg))}
  await click('.spl-p[data-pg="Schedule"] tr.dh[data-day="3"] .t');ok('day 3 picked',await ev(()=>seqDay===3));
  await ev(()=>{selDay=null;render()});await w(500);
  await click('.spl-t button:text-is("Shooting Order")');ok('order on day 3',await ev(()=>/Day 3/.test(document.querySelector('.spl-p[data-pg="Day Shooting Order"] select.btn').selectedOptions[0].textContent)));
  await shot('51-ph-order');
  await page.locator('.spl-p[data-pg="Day Shooting Order"] select.btn').first().selectOption('2');await w(800);
  await click('.spl-t button:text-is("Schedule")');ok('Board marks day 2',await ev(()=>!!document.querySelector('.spl-p[data-pg="Schedule"] tr.dh[data-day="2"].spl-day')));
  await shot('52-ph-board');
  await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()&&document.querySelector('#main .spl'),null,{timeout:40000});await w(2500);
  ok('refresh keeps it',await ev(()=>!!document.querySelector('.spl.ph')));
  await click('.spl-p:not(.off) button[title="Close this side"]');ok('closed',await ev(()=>!document.querySelector('.spl')));
};
