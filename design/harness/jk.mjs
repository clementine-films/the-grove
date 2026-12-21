// 2.4 (K1, C1): ⌘K on the Productions page. Run with BLANK=1 (starts on Home): STEPS=./jk.mjs BLANK=1 node jb.mjs out  (W=1280 HH=800 · W=1440 · phone W=390)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const side=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  const open=()=>ev(()=>!document.getElementById('gJump').hidden);const items=()=>ev(()=>[...document.querySelectorAll('#gJr .it')].map(b=>b.textContent));
  const groups=()=>ev(()=>[...document.querySelectorAll('#gJr .g')].map(b=>b.textContent));
  await ok('starts on the Productions page',await ev(()=>GroveHome.shown()));
  // an empty account
  await page.keyboard.press('Meta+k');await w(600);
  await ok('⌘K on the Productions page opens Jump To (no production yet)',await open());
  await ok('…with the account pages and + New Production / Open the Sample: '+(await groups()).join(', '),(await groups()).join()==='Pages,Do'&&(await items()).some(t=>/Rate Library/.test(t)));
  await page.keyboard.press('Escape');await w(400);await ok('Esc closes it',!(await open()));
  // with productions: make the sample, then come back to the Productions page
  await ev(()=>GroveHome.sample());await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
  await ev(()=>GroveShell.home());await page.waitForFunction(()=>GroveHome.shown()&&document.querySelector('.gh-card'),null,{timeout:30000});await w(1500);
  for(const r of [1,2]){await page.keyboard.press('Meta+k');await w(800);
    await ok(`⌘K (${r}): Productions first, then Pages, then Do: `+(await groups()).join(', '),(await groups()).join()==='Productions,Pages,Do'&&(await items())[0].includes('Orchard Hours'));
    await shot('jk-home-'+r);
    await page.keyboard.type('rate');await w(400);await ok(`typing filters (“rate” → ${(await items()).join(' | ')})`,(await items()).length===1&&/Rate Library/.test((await items())[0]));
    await page.keyboard.press('Enter');await w(1200);await ok('Return opens the Rate Library page',await ev(()=>/Rate Library/.test(document.querySelector('#gHome').textContent))&&!(await open()));
    await ev(()=>GroveHome.tab('prod'));await w(1200)}
  // ↓ and Return open a production
  await page.keyboard.press('Meta+k');await w(800);await page.keyboard.type('orch');await w(400);
  await page.keyboard.press('Enter');await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])')&&!GroveHome.shown(),null,{timeout:60000}).catch(()=>{});await w(2500);
  await ok('typing a production’s name and Return opens it',await ev(()=>!!GroveShell.handle()&&!GroveHome.shown()));
  // inside a production, ⌘K still finds the account pages and the Productions page
  await page.keyboard.press('Meta+k');await w(800);await ok('inside a production ⌘K opens the production’s Jump To (Tools first)',(await groups())[0]==='Back To'||(await groups()).includes('Tools'));
  await page.keyboard.type('people & vendors');await w(500);await ok('…and finds account pages by name: '+(await items()).join(' | '),(await items()).some(t=>/People & Vendors.*Account/.test(t)));
  await page.keyboard.press('Escape');await w(400);
  // refresh on the Productions page, then ⌘K again
  await ev(()=>GroveShell.home());await page.waitForFunction(()=>GroveHome.shown(),null,{timeout:30000});await w(1500);
  await page.reload();await page.waitForFunction(()=>window.GroveHome&&GroveHome.shown(),null,{timeout:60000}).catch(()=>{});await w(4000);
  await page.keyboard.press('Meta+k');await w(1500);await ok('after a refresh on the Productions page, ⌘K works and lists the production',await open()&&(await items()).some(t=>/Orchard Hours/.test(t)));
  await page.mouse.click(5,5);await w(400);await ok('a click outside closes it',!(await open()));
  // the + New Production action
  await page.keyboard.press('Meta+k');await w(700);await page.keyboard.type('new');await w(300);await page.keyboard.press('Enter');await w(1500);
  await ok('“+ New Production” opens the new production form',await ev(()=>!document.getElementById('gShell').hidden&&/New production|New Production/.test(document.getElementById('gShell').textContent)));
  await ok('no page errors, no sideways scroll',!errs.length&&!(await side()));
};
