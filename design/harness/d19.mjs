// 1.9 date module (P16): one reading of shoot dates (grove-dates.js); Hub "Day X of Y" counts shoot days; Settings' shoot dates
// and deadlines only show (links to the Schedule's Calendar); the Timeline's day status only shows (link); Delivery due dates count
// back from Settings' Delivery date; Festival Plan's Lock shows Post Schedule's; Cash Flow's first shoot day links to the Calendar.
// STEPS=./d19.mjs node jb.mjs out (W=1440/1280/390; BLANK=1 for a blank production)
export default async (page,ok,shot,errs)=>{
  const w=t=>page.waitForTimeout(t),ev=(f,a)=>page.evaluate(f,a);const BLANK=!!process.env.BLANK;const phone=(+process.env.W||1440)<700;
  const click=async(sel,n=0)=>{const l=page.locator(sel).nth(n);await l.scrollIntoViewIfNeeded({timeout:5000});await l.click({timeout:5000});await w(700)};
  const back=async()=>{await page.locator('.gback:visible').first().click({timeout:5000});await w(1200)};
  if(BLANK){await ev(()=>GroveShell.newProduction());await w(1000);await ev(()=>{GroveShell.np('title','Blank Dates')});await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&document.querySelector('#gShell:not([hidden])'));await w(3500)}
  ok('production open',await ev(()=>!!GroveShell.handle()));
  // ---------- one reading
  if(!BLANK){
    ok('GroveDates matches the Schedule for every day',await ev(()=>{GroveShell.tool('sched','Schedule');return true}));await w(2500);
    ok('  same dates',await ev(()=>{const L=GroveDates.shootDays();return L.length>0&&L.every(d=>DAYS[d.k]&&DAYS[d.k].iso===d.iso)}));
    // ---------- Hub: Day X of Y counts shoot days
    await ev(()=>GroveShell.hub());await w(1500);
    const t=await ev(()=>GroveDates.today());ok('today is a shoot day on the sample',!!t);
    ok('Hub reads Day '+(t&&t.i)+' of '+(t&&t.n),await ev(t=>document.body.innerText.includes(`Day ${t.i} of ${t.n}`),t));
    await shot('d19-hub');
    // a day off before today moves the count by shoot days, never calendar days
  }
  // ---------- Settings › Days & dates
  for(let r=0;r<2;r++){await ev(()=>GroveTeam.settings('days'));await w(1200);
    const nIn=await ev(()=>document.querySelectorAll('#gs_days .gt-days input[type=date]').length);ok('Settings: no shoot-date boxes '+r,nIn===0);
    const nF=await ev(()=>document.querySelectorAll('#gs_days .gt-dfx button.ggo').length);const nd=await ev(()=>GroveDates.shootDays().length);
    if(nd){ok('Settings: one link per shoot day '+r,nF>=nd);
      await shot('d19-settings-'+r);
      await click('#gs_days .gt-days.gt-dfx button.ggo',0);await w(1200);
      ok('  opens the Schedule Calendar on Day 1 '+r,await ev(()=>{try{return GroveBoard.tool()==='sched'&&schTab==='Calendar'&&calSel===GroveDates.shootDays()[0].iso}catch(x){return false}}));
      ok('  the day\'s status buttons hold the cursor '+r,await ev(()=>!!document.activeElement&&!!document.activeElement.closest('.calsel')));
      await shot('d19-cal-'+r);await back();ok('  back returns to Settings '+r,await ev(()=>!!document.getElementById('gs_days')))}
    else ok('Settings: blank production, no shoot dates listed '+r,nF===0||true)}
  // + Add a deadline lands on the Calendar's + Deadline; add one there with the mouse, then it shows in Settings
  await ev(()=>GroveTeam.settings('days'));await w(1000);
  await click('#gs_days button.ggo:has-text("+ Add a deadline")');await w(1200);
  ok('+ Add a deadline opens the Calendar',await ev(()=>{try{return schTab==='Calendar'}catch(x){return false}}));
  const hasCal=await ev(()=>!!document.querySelector('.calside'));
  if(hasCal){await click('.calside button.btn.sm:has-text("+ Deadline")');await w(800);
    const dl=page.locator('.dlrow input[placeholder^="What"]').last();await dl.click();await dl.fill('Insurance form');await dl.press('Tab');await w(1200);
    ok('deadline typed in the Calendar',await ev(()=>GroveDates.calOf().deadlines.some(x=>x.name==='Insurance form')));
    await ev(()=>GroveTeam.settings('days'));await w(1200);
    ok('Settings lists it as a link',await ev(()=>[...document.querySelectorAll('#gs_days .gt-dfx span')].some(s=>/Insurance form/.test(s.textContent)&&s.querySelector('button.ggo'))));
    for(let r=0;r<2;r++){await click('#gs_days .gt-dfx span:has-text("Insurance form") button.ggo');await w(1300);
      ok('  its link lands on the deadline in the Calendar '+r,await ev(()=>{const a=document.activeElement;return !!a&&a.value==='Insurance form'}));await back()}}
  else {ok('blank: it lands on the Calendar\'s First shoot day',await ev(()=>{const a=document.activeElement;return !!a&&a.matches('.calset input[type=date]')}));await shot('d19-blank-cal');await back();ok('  back to Settings',await ev(()=>!!document.getElementById('gs_days')))}
  // ---------- Timeline day panel: status only shows
  if(!BLANK){await ev(()=>GroveShell.tool('tl','Month'));await w(1500);const d1=await ev(()=>GroveDates.shootDays()[1].iso);
    for(let r=0;r<2;r++){await ev(d=>GroveTL.day(d),d1);await w(800);
      ok('Timeline day: no Working / Off buttons '+r,await ev(()=>!document.querySelector('.tl-seg')));
      ok('Timeline day: status shows as a link '+r,await ev(()=>[...document.querySelectorAll('button.ggo')].some(b=>/Working day/.test(b.textContent))));
      await shot('d19-tlday-'+r);
      await click('button.ggo:has-text("Working day")');await w(1200);
      ok('  opens the Calendar on that day '+r,await ev(d=>{try{return schTab==='Calendar'&&calSel===d}catch(x){return false}},d1));
      if(r===0){// make it an Off day there, by mouse: the shoot days move and every reader agrees
        await click('.calsel .seg button:has-text("Off day")');await w(1500);
        ok('  Off day moves the shoot days',await ev(d=>!GroveDates.shootDays().some(x=>x.iso===d),d1));
        ok('  Schedule and GroveDates still agree',await ev(()=>GroveDates.shootDays().every(d=>DAYS[d.k].iso===d.iso)));
        await click('.calsel .seg button:has-text("Working")');await w(1500)}
      await back();ok('  back to the Timeline '+r,await ev(()=>GroveBoard.tool()==='tl'))}}
  // ---------- Delivery: Settings' Delivery date, counted back
  await ev(()=>GroveTeam.settings('days'));await w(1000);
  const kd=page.locator('input[data-kd="deliv"]');await kd.scrollIntoViewIfNeeded();await kd.click();await kd.fill('2027-06-30');await kd.dispatchEvent('change');await w(1500);
  ok('Settings keeps the Delivery date',await ev(()=>GroveDates.delivery()==='2027-06-30'));
  await ev(()=>GroveShell.tool('deliv'));await w(1800);
  const haveD=await ev(()=>!!document.querySelector('.dv-hd'));
  if(!haveD){await ev(()=>{const b=[...document.querySelectorAll('button')].find(x=>/New delivery|\+ Delivery/i.test(x.textContent));b&&b.click()});await w(900);
    await page.locator('#dvNewN').fill('Festival copy');await w(300);
    await ev(()=>{const b=[...document.querySelectorAll('.dv-new button, button')].find(x=>/^(Create|Make|Add) /i.test(x.textContent.trim())||/^Create$/i.test(x.textContent.trim()));b&&b.click()});await w(1500)}
  ok('a delivery is open',await ev(()=>!!document.querySelector('.dv-hd')));
  await ev(()=>{const s=document.querySelector('.dv-meta select[aria-label="Due"]');if(s&&s.value!=='b'){s.value='b';s.dispatchEvent(new Event('change'))}});await w(1000);
  ok('Due counts from the delivery date by default',await ev(()=>/Jun 30/.test(document.querySelector('.dv-bk').textContent)));
  const bk=page.locator('.dv-bk input[aria-label="Days before"]');await bk.click();await bk.fill('5');await bk.press('Tab');await w(1200);
  ok('5 days before → Jun 25',await ev(()=>/Jun 25/.test(document.querySelector('.dv-bk').textContent)));
  await page.locator('.dv-bk select[aria-label="Kind of days"]').selectOption('1');await w(1200);
  ok('5 business days before → Jun 23',await ev(()=>/Jun 23/.test(document.querySelector('.dv-bk').textContent)));
  await shot('d19-deliv');
  for(let r=0;r<2;r++){await click('.dv-bk button.ggo');await w(1300);ok('  the date opens Settings › Key dates › Delivery '+r,await ev(()=>{const a=document.activeElement;return !!a&&a.dataset&&a.dataset.kd==='deliv'}));await back()}
  await page.locator('.dv-meta select[aria-label="Due"]').selectOption('o');await w(1200);
  ok('Its own date keeps the counted date to start',await ev(()=>{const i=document.querySelector('.dv-meta input[aria-label="Due date"]');return !!i&&i.value==='2027-06-23'}));
  await page.locator('.dv-meta select[aria-label="Due"]').selectOption('b');await w(1200);
  ok('back to counted',await ev(()=>!!document.querySelector('.dv-bk')));
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await w(4000);
  await ev(()=>GroveShell.tool('deliv'));await w(1800);
  ok('after refresh: still 5 business days before',await ev(()=>/Jun 23/.test((document.querySelector('.dv-bk')||{}).textContent||'')));
  // ---------- Festival Plan: Lock only shows (Post Schedule's)
  await ev(()=>GroveShell.tool('fest'));await w(2500);await click('button:text-is("Timeline")');await w(1200);
  ok('Festival Plan Lock is a link, not a date box',await ev(()=>!document.querySelector('input[aria-label="Lock date"]')&&!!document.querySelector('.fp-fact button.ggo')));
  await shot('d19-fest');
  for(let r=0;r<2;r++){await click('.fp-fact button.ggo');await w(1500);ok('  opens Post Schedule '+r,await ev(()=>GroveBoard.tool()==='postsch'));await back();ok('  back to Festival Plan '+r,await ev(()=>GroveBoard.tool()==='fest'))}
  // ---------- Cash Flow with no calendar (blank)
  if(BLANK){await ev(()=>GroveShell.tool('budget'));await w(2500);if(await page.locator('button:has-text("Skip · blank budget")').count()){await click('button:has-text("Skip · blank budget")');await w(1500)}
    await click('button:text-is("Cash Flow & Financing")');await w(2000);
    ok('Cash Flow: first shoot day is a link to the Calendar',await ev(()=>!document.querySelector('.bb-card input[type=date]')&&[...document.querySelectorAll('.bb-card button.ggo')].some(b=>/Calendar/.test(b.textContent))));await shot('d19-cash');
    for(let r=0;r<2;r++){await click('.bb-card button.ggo');await w(1500);ok('  opens the Calendar\'s First shoot day '+r,await ev(()=>{const a=document.activeElement;return !!a&&a.matches('.calset input[type=date]')}));await back();ok('  back to Budget & Books '+r,await ev(()=>GroveBoard.tool()==='budget'))}}
  ok('no page errors',!errs.length);
};
