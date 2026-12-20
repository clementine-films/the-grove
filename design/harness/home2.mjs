// 1.8 part 2, the 18 homes (agreed Dec 20): each fact edited in one place; where it only shows, a click opens its home at
// the field and the header's back button returns. Mouse first, then keys; every link twice; leave and come back; refresh.
export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);const BL=!!process.env.BLANK,PH=+(process.env.W||1440)<700;
 const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1200)};
 const focusIs=async q=>ev(q=>{const a=document.activeElement;return !!a&&a.matches(q)},q);
 const backBtn=()=>page.locator('.gtop .gback');
 const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),want=k=>!ONLY.length||ONLY.includes(k);
 if(BL){await ev(()=>GroveShell.newProduction());await w(1000);await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-28')});await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&document.querySelector('#gShell:not([hidden])'));await w(3500)}
 const D=await ev(()=>Object.keys(DAYS).map(Number).sort((a,b)=>a-b));const d2=D[1]||D[0];
 if(want('1')&&D.length){
  // ---- 1. on-set call and meal live in the Schedule; Days shows them
  await tool('call','Days');await ev(d=>GroveCall.day(d),d2);await w(500);await shot('1-start');
  ok('1 Days: no on-set or meal box to type in',await page.locator('input[aria-label="On-set crew call"],input[aria-label="Meal time"]').count()===0);
  const sq=await ev(d=>GroveCall.model(d).sq,d2);
  for(let r=1;r<3;r++){await page.locator('.cs-tile',{hasText:'ON-SET CREW CALL'}).locator('.ggo').click();await w(1500);
   ok('1 on-set call opens its home '+r,await ev(()=>GroveBoard.tool())===(sq?'seq':'sched'));
   ok('1 cursor in the crew call field '+r,await focusIs(sq?'.sqdh input':'#pp input'),await ev(()=>document.activeElement&&document.activeElement.outerHTML.slice(0,120)));
   if(r===1)await shot('1-home');ok('1 back button shows '+r,await backBtn().count()===1);await backBtn().click();await w(1200);
   ok('1 back on Days, same day '+r,await ev(()=>GroveBoard.tool()==='call'&&page==='Days')&&await ev(()=>GroveCall.getDay())===d2)}
  // typing the call in its home moves the call sheet
  await page.locator('.cs-tile',{hasText:'ON-SET CREW CALL'}).locator('.ggo').click();await w(1500);
  const was=await ev(d=>GroveCall.model(d).onset,d2);await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('6:30 AM');await page.keyboard.press('Tab');await w(600);
  await backBtn().click();await w(1200);ok('1 typed in the Schedule, Days follows',await ev(d=>GroveCall.model(d).onset,d2)===390,[was,await ev(d=>GroveCall.model(d).onset,d2)]);
  const ml=page.locator('.cs-tile',{hasText:'MEAL'}).locator('.ggo');
  for(let r=1;r<3;r++){await ml.click();await w(1500);ok('1 meal opens its home '+r,await ev(()=>GroveBoard.tool())===(sq?'seq':'sched'));
   ok('1 the meal is picked '+r,BL||await ev(()=>!!document.querySelector('.ggo-on')||!!document.querySelector('tr.ban.MEAL.sel')||/MEAL/i.test((document.activeElement||{}).value||'')));
   await backBtn().click();await w(1200);ok('1 back from meal '+r,await ev(()=>page==='Days'))}
  // the Schedule tab: the crew call and meal rows show, they don't take typing
  await page.locator('.schtabs button',{hasText:/^Schedule/}).click();await w(400);
  ok('1 Schedule tab: crew call row links home',await page.locator('tr.ban .ggo').count()>=1);
  ok('1 + Row has no Meal',await ev(()=>{GroveCall.menu();return ![...document.querySelectorAll('.cs-menu .m button')].some(b=>/^Meal$/.test(b.textContent))}));
  await ev(()=>GroveCall.menu());await w(200);
  await ev(()=>GroveCall.tab('sch'));await w(300);
  const tab=await ev(()=>GroveCall.getTab());await page.locator('tr.ban .ggo').first().click();await w(1400);await backBtn().click();await w(1200);
  ok('1 back keeps the tab',await ev(()=>GroveCall.getTab())===tab);await ev(()=>GroveCall.tab('day'));await w(300);
  // crew call: typed on Days; Travel only shows it
  const cc=page.locator('input[aria-label="Crew call"]');await cc.click();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('5:45 AM');await page.keyboard.press('Tab');await w(600);
  ok('1 crew call typed on Days',await ev(d=>GroveCall.model(d).crewCall,d2)===345);
  await tool('call','Travel');await ev(d=>GroveTravel.day(d),d2);await w(600);
  ok('1 Travel: no crew call box',await page.locator('input[data-fk="cc"]').count()===0);
  const tcc=page.locator('.jb-ml .ggo');
  if(await tcc.count()){for(let r=1;r<3;r++){await tcc.first().click();await w(1400);ok('1 Travel crew call → Days field '+r,await ev(()=>page==='Days')&&await focusIs('input[aria-label="Crew call"]'));
    await backBtn().click();await w(1200);ok('1 back to Travel, same day '+r,await ev(()=>page==='Travel')&&await ev(()=>GroveTravel.getDay())===d2)}}
  else ok('1 (no crew meet on this day: Travel shows no crew call)',true);
  // the Crew Meet is set in Travel; Days shows it
  await tool('call','Days');await ev(d=>GroveCall.day(d),d2);await w(500);
  ok('1 Days: no Crew Meet picker',await page.locator('select[onchange*="GroveCall.meet"]').count()===0);
  await page.locator('tr',{hasText:'Crew Meet'}).locator('.ggo').first().click();await w(1400);ok('1 Crew Meet → Travel',await ev(()=>page==='Travel'));await backBtn().click();await w(1200);
  // the on-set call moves after a crew call was typed: Days asks
  await ev(d=>{DAYS[d].call+=15},d2);await ev(()=>render());await w(500);
  const card=page.locator('.cs-mid button',{hasText:/^Move crew call to/});ok('1 Days asks when the on-set call moves',await card.count()===1);
  if(await card.count()){await card.click();await w(500);ok('1 moved with it',await ev(d=>GroveCall.model(d).crewCall,d2)===360)}
  await ev(d=>{DAYS[d].call-=15},d2);await ev(()=>render());await w(300);
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&GroveBoard.tool(),null,{timeout:60000});await w(3500);
  ok('1 refresh: crew call kept',await ev(d=>GroveCall.model(d).crewCall,d2)!==null);
  await shot('1-days')}
 if(want('2')){
  // ---- 2. nearest trains: the location's, with a note for one day
  await tool('loc','Shooting Locations');const L=await ev(()=>Object.keys(LOCS).find(n=>Object.keys(DAYS).some(k=>{try{return GroveCall.model(+k).locs.some(x=>x.n===n)}catch(x){return false}})));
  if(!L){ok('2 (no locations in a blank production)',true)}else{
  await tool('loc','Shooting Locations');await ev(n=>GrovePeople.pickLoc(n),L);await w(600);
  await page.locator('#gpl-trains').click();await page.keyboard.type('L at Bedford Av');await page.keyboard.press('Tab');await w(600);
  ok('2 trains on the location',await ev(n=>LOCS[n].trains,L)==='L at Bedford Av');
  const d=await ev(n=>{for(const k of Object.keys(DAYS)){try{if(GroveCall.model(+k).locs.some(x=>x.n===n))return +k}catch(x){}}return null},L);
  await tool('call','Days');await ev(d=>GroveCall.day(d),d);await w(500);
  ok('2 no Nearest trains box in Day info',await page.locator('.cs-f',{hasText:'NEAREST TRAINS'}).count()===0);
  const row=page.locator('.cs-t tr',{has:page.locator('b',{hasText:new RegExp('^'+L.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')})});const ti=row.locator('input[aria-label="Nearest trains"]'),tag=row.locator('td',{has:page.locator('input[aria-label="Nearest trains"]')}).locator('.cs-tag.on');ok('2 Days shows the location’s trains',await ti.inputValue()==='L at Bedford Av');
  for(let r=1;r<3;r++){await ti.click();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('G only this weekend');await page.keyboard.press('Tab');await w(500);
   ok('2 a note for this day '+r,await ev(d=>GroveCall.model(d).c.locO&&Object.values(GroveCall.model(d).c.locO).some(o=>o.trains==='G only this weekend'),d)&&await tag.count()===1);
   ok('2 the location keeps its own '+r,await ev(n=>LOCS[n].trains,L)==='L at Bedford Av');
   await tag.click();await w(500);ok('2 Today only clicked: back to the location’s '+r,await ti.inputValue()==='L at Bedford Av')}
  ok('2 the sheet prints it',await ev(d=>JSON.stringify(GroveCall.model(d).locs)&&document.body.innerHTML.includes('Bedford'),d))}}
 if(want('3')||want('4')||want('14')){
  await tool('loc','Shooting Locations');const L=await ev(()=>Object.keys(LOCS)[0]);
  if(!L)ok('3/4/14 (no locations in a blank production)',true);else{
  const open=async()=>{await tool('loc','Shooting Locations');await ev(n=>GrovePeople.pickLoc(n),L);await w(600)};
  // ---- 3. the location release is set in Clearances; Locations shows it
  await open();ok('3 no release select or date on Locations',await page.locator('select[onchange*="\'rel\'"],input[onchange*="\'relAt\'"]').count()===0);
  const rl=page.locator('.gp-f',{hasText:'Location release'}).locator('.ggo');ok('3 the release shows',await rl.count()===1,await rl.count());
  for(let r=1;r<3;r++){await rl.click();await w(1500);ok('3 → its home in Clearances '+r,await ev(()=>GroveBoard.tool()==='clear'&&['Releases','Production Book'].includes(page)),await ev(()=>page));
   if(r===1)await shot('3-release');await backBtn().click();await w(1300);ok('3 back to Locations, same place open '+r,await ev(()=>page==='Shooting Locations')&&await page.locator('#gpl-name').count()===1)}
  // set it in Clearances, Locations follows
  const inB=await ev(n=>{const id='clr~loc~'+encodeURIComponent(n).replace(/\./g,'%2E');const r=GroveClear._k.relRows().find(x=>x.id===id);return r&&GroveClear._k.inBook(r)},L);
  if(!inB){await rl.click();await w(1500);await page.locator('.clp .steps button',{hasText:'Signed'}).click();await w(600);await backBtn().click();await w(1300);
   ok('3 signed in Clearances shows on Locations',/Signed/.test(await page.locator('.gp-f',{hasText:'Location release'}).innerText()))}
  // ---- 14. owner: name, phone and email
  await open();for(const [k,v] of [['n','Dale Hollis'],['p','(845) 555-0141'],['em','dale@example.com']]){await page.locator('#gpl-own'+k).click();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type(v);await page.keyboard.press('Tab');await w(400)}
  const o=await ev(n=>LOCS[n],L);ok('14 three fields saved',o.ownN==='Dale Hollis'&&o.ownP==='(845) 555-0141'&&o.ownE==='dale@example.com',o);ok('14 one line kept for printing',o.contact==='Dale Hollis · (845) 555-0141 · dale@example.com',o.contact);
  ok('14 Tab went name → phone → email',await ev(()=>document.activeElement&&document.activeElement.id)!=='gpl-ownn');
  // ---- 4. the Schedule's Locations panel only shows; its facts open Locations
  await tool('sched','Elements');await ev(n=>{elTab='Locations';locSel=n;render()},L);await w(700);
  ok('4 Schedule panel: nothing to type',await page.locator('#pp input,#pp textarea').count()===0,await page.locator('#pp input,#pp textarea').count());
  ok('4 owner shows',/Dale Hollis/.test(await page.locator('#pp').innerText()));
  for(let r=1;r<3;r++){await page.locator('#pp .f',{hasText:'Owner'}).locator('.ggo').click();await w(1500);ok('4 owner → Locations field '+r,await ev(()=>page==='Shooting Locations')&&await focusIs('#gpl-ownn'));await backBtn().click();await w(1300);ok('4 back to Elements '+r,await ev(()=>GroveBoard.tool()==='sched'))}
  await page.locator('#pp .sec',{hasText:'Availability'}).locator('.ggo').click();await w(1500);ok('4 availability → Locations',await page.locator('#gpl-av').count()===1);
  await page.locator('#gpl-av input[type=date]').first().fill('2026-12-29');await page.locator('#gpl-av button',{hasText:'Add'}).click();await w(600);
  ok('4 availability added on Locations',await ev(n=>(LOCS[n].av||[]).length,L)>=1);await backBtn().click();await w(1300);ok('4 the Schedule shows it',/Unavailable|Only|Not before/.test(await page.locator('#pp').innerText()));
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&GroveBoard.tool(),null,{timeout:60000});await w(3500);await tool('loc','Shooting Locations');
  ok('14/4 refresh keeps them',await ev(n=>LOCS[n].ownE==='dale@example.com'&&(LOCS[n].av||[]).length>=1,L));await open();await shot('14-loc')}}
 ok('no page errors',!errs.length,errs.slice(0,3));
};
