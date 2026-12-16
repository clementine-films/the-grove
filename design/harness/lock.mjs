// 1.1 Budget: a locked version keeps what it was locked with; today's changes come as a new version
export default async function(page,ok,shot,errs){
  const W=ms=>page.waitForTimeout(ms);const ev=f=>page.evaluate(f);
  const st=()=>ev(()=>{const b=GroveBB.BB();return {cv:b.cv,vers:b.vers.map(v=>({id:v.id,name:v.name,locked:!!v.locked,frz:!!v.frz})),tot:GroveBB.calc().total,bar:!!document.querySelector('[data-k="lockbar"]'),sd:(document.querySelector('[data-k="g.SD"]')||{}).value,sdDis:(document.querySelector('[data-k="g.SD"]')||{}).disabled}});
  const pickVer=async id=>{await page.focus('.bb-bar select');await page.selectOption('.bb-bar select',id);await W(1200)};
  const btn=t=>page.locator('.bb-bar button',{hasText:new RegExp('^'+t+'$')}).first();
  await page.getByText('Pre-Production',{exact:true}).first().click();await W(1500);await page.click('button.tb:has-text("Budget & Books")');await W(3500);
  // the sample's v1 was locked before locks were kept: it is kept as it shows at the first save
  await pickVer('v1');let s=await st();ok('v1 picked, locked, kept now',s.cv==='v1'&&s.vers[0].locked&&s.vers[0].frz);const T1=s.tot;ok('no change bar yet',!s.bar);
  await page.click('.bb-bar button:has-text("Globals | Fringes")');await W(800);s=await st();ok('globals read-only on the locked version',s.sdDis===true&&s.sd==='5');
  await shot('l1-locked');
  // a schedule change on the working version
  await pickVer('v2');await W(500);s=await st();const T2a=s.tot;ok('globals editable on v2',s.sdDis===false);
  await page.click('[data-k="g.SD"]');await page.fill('[data-k="g.SD"]','7');await W(1500);s=await st();ok('v2 total moves with 7 shoot days',s.tot>T2a,[T2a,s.tot]);
  await pickVer('v1');s=await st();ok('v1 total unchanged',Math.abs(s.tot-T1)<0.01,[T1,s.tot]);ok("v1 SD still 5",s.sd==="5",[s.sd,await ev(()=>!!document.querySelector(".bb-side"))]);ok('change bar shows',s.bar);
  const barTxt=await page.textContent('[data-k="lockbar"]');ok('bar names both totals',/Locked .*\$/.test(barTxt)&&/make it \$/.test(barTxt),barTxt);
  await shot('l2-bar');
  // twice: leave and come back, refresh
  await page.click('button.tb:has-text("Schedule")');await W(2500);await page.click('button.tb:has-text("Budget & Books")');await W(3000);
  s=await st();ok('after leaving: v1, same total, bar',s.cv==='v1'&&Math.abs(s.tot-T1)<0.01&&s.bar);
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await W(5000);
  await ev(()=>GroveShell.tool('budget'));await W(3000);s=await st();ok('after refresh: v1, same total, bar',s.cv==='v1'&&Math.abs(s.tot-T1)<0.01&&s.bar,s);
  // New Version From Today
  await page.click('[data-k="lockrev"]');await W(600);const def=await page.inputValue('.bb-ask input');ok('name offered',def==='Prelim v1 Rev 2',def);
  await page.keyboard.press('Enter');await W(1500);s=await st();const nv=s.vers.at(-1);ok('new version made and picked',nv.name==='Prelim v1 Rev 2'&&s.cv===nv.id&&!nv.locked);
  await page.click('.bb-bar button:has-text("Globals | Fringes")');await W(800);s=await st();ok('new version uses today (7 days)',s.tot>T1&&s.sd==='7',[T1,s.tot,s.sd]);ok('no bar on unlocked',!s.bar);
  // Lock, Unlock, Lock (twice)
  await btn('Lock').click();await W(1000);s=await st();ok('locked + kept',s.vers.at(-1).locked&&s.vers.at(-1).frz);const T3=s.tot;
  await btn('Unlock').click();await W(1000);s=await st();ok('unlocked, kept copy gone',!s.vers.at(-1).locked&&!s.vers.at(-1).frz);
  await btn('Lock').click();await W(1000);s=await st();ok('locked again',s.vers.at(-1).locked&&s.vers.at(-1).frz&&Math.abs(s.tot-T3)<0.01);
  await pickVer('v2');await page.fill('[data-k="g.SD"]','5');await W(1500);await pickVer(nv.id);s=await st();ok('Rev 2 kept at 7 days after a change',Math.abs(s.tot-T3)<0.01&&s.bar,[T3,s.tot]);
  // keyboard: Tab reaches the bar button, Return presses it
  await page.focus('[data-k="lockrev"]');await page.keyboard.press('Enter');await W(600);ok('Return on the bar button asks for a name',await page.$('.bb-ask'));await page.keyboard.press('Escape');await W(400);ok('Esc closes it',!(await page.$('.bb-ask')));
  await shot('l3-rev');
  ok('no page errors',!errs.length,errs.slice(0,3));
}
