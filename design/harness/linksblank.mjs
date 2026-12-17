// 1.5 / 1.6 on a brand-new blank production (BLANK=1): no People, no schedule. Make a production, a location, two days;
// rename the location, delete a day; nothing breaks and nothing is left behind.
export default async function(page,ok,shot,errs){
  const wait=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>{GroveShell.newProduction();});await wait(800);
  await ev(()=>{try{GroveShell.np('title','Blank Links Test')}catch(x){}});await wait(200);
  await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await wait(3000);
  const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await wait(900)};
  await tool('loc','Shooting Locations');await page.mouse.click(5,5);
  // + New location, by the mouse
  const nb=page.locator('button',{hasText:/New Location/i}).first();await nb.click();await wait(400);
  await page.locator('#gpNL').fill('Diner');await page.locator('#mdl button',{hasText:'Add'}).click().catch(async()=>{await page.keyboard.press('Enter')});await wait(800);
  const has=await ev(()=>Object.keys(LOCS));ok('blank: a location made ('+has.join(',')+')',has.includes('Diner'));
  await ev(()=>{const h=GroveShell.handle();h.put('rem~b1',{t:'rem',ar:'call',w:['call'],d:{n:'Keys',when:{k:'loc',v:'Diner'},at:1}})});await wait(500);
  await page.locator('tr.r[data-n="Diner"]').first().click();await wait(400);
  const nm=page.locator('.gp-ph ~ .gp-sec input').first();await nm.click();await nm.fill('Corner Diner');await page.keyboard.press('Tab');await wait(1200);
  const r=await ev(()=>({locs:Object.keys(LOCS),rem:GroveShell.handle().get('rem~b1').d.when.v}));
  ok('blank: rename follows to its reminder',r.locs.includes('Corner Diner')&&!r.locs.includes('Diner')&&r.rem==='Corner Diner');
  await shot('blank-loc');ok('blank rename: no "Deleted" Undo bar for a rename',!/Deleted/.test(await page.locator('body').innerText()));
  // two days, delete the first by the mouse
  await tool('sched','Schedule');await page.getByText('Versions & History',{exact:true}).locator('xpath=preceding-sibling::*[1]').click().catch(e=>console.log('nav',e.message));await wait(800);await shot('blank-sched');const add=page.locator('button',{hasText:'+ Add day'}).first();await add.scrollIntoViewIfNeeded();await add.click();await wait(500);
  await ev(()=>{GroveShell.handle().put('dpr~2',{t:'dpr',ar:'dpr',w:['dpr'],d:{notes:'second'}})});await wait(300);
  const n0=await ev(()=>Object.keys(DAYS).length);
  await page.locator('.dh[data-day="1"]').first().click();await wait(500);
  const del=page.locator('button.btn.danger',{hasText:'Delete this day'}).first();await del.scrollIntoViewIfNeeded();await del.click();await wait(300);
  await page.locator('button.btn.danger',{hasText:'Confirm: delete Day 1'}).first().click();await wait(1500);
  const d=await ev(()=>({n:Object.keys(DAYS).length,dpr1:(GroveShell.handle().get('dpr~1')||{d:{}}).d.notes,dpr2:!!GroveShell.handle().get('dpr~2')}));
  ok('blank: day deleted, Day 2’s DPR is Day 1’s',d.n===n0-1&&d.dpr1==='second'&&!d.dpr2);
  await shot('blank-day');
  ok('no page errors',!errs.filter(e=>!/ResizeObserver|favicon/.test(e)).length);if(errs.length)console.log(errs.slice(0,5).join('\n'));
}
