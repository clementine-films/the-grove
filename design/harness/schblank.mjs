// Schedule split views on a blank production (BLANK=1): nothing scheduled, no shots, no days.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const id=await ev(()=>GroveData.create({title:'Blank test'}));await ev(id=>GroveShell.open(id),id);await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await w(2500);
  ok('blank production open',await ev(()=>!!GroveShell.handle()));
  await ev(()=>{GroveShell.tool('sched','Schedule');page='Schedule';render()});await w(1500);
  for(const p of ['Day Shooting Order','Shot List','Days']){await ev(p=>GroveSplit.open('Schedule',p),p);await w(1200);
    ok(`Schedule | ${p} draws`,await ev(p=>!!document.querySelector('.spl-p[data-pg="Schedule"]')&&!!document.querySelector(`.spl-p[data-pg="${p}"]`),p));
    await page.locator('.spl-p[data-pg="Schedule"]').click({position:{x:40,y:300}}).catch(()=>{});await w(400);
    await page.locator('.spl-p[data-side="b"]').click({position:{x:40,y:300}}).catch(()=>{});await w(400);
    await page.locator('.spl-p[data-side="b"] button[title="Close this side"]').click();await w(600);ok('closed',await ev(()=>!document.querySelector('.spl')))}
  await shot('60-blank');ok('no page errors',!errs.length);
};
