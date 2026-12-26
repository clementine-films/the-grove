// Stage B (5): a new production, from nothing to a day with a rental. BLANK=1 CLOCK=12 STEPS=./csnew.mjs node jb.mjs out (W, HH)
export default async function(page,ok,shot,errs){const w=t=>page.waitForTimeout(t);const ev=(f,a)=>page.evaluate(f,a);const vp=page.viewportSize(),B=vp.width<700?'.jb-ph':'.jb-desk';
 await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{const f=n=>{const d=new Date(Date.now()+n*864e5);return d.toISOString().slice(0,10)};GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first',f(5))});await ev(()=>GroveShell.npCreate());
 await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(4000);await page.mouse.click(vp.width/2,vp.height-20);
 const go=async s=>{await ev(s=>GroveShell.tool('call',s),s);await w(1500)};
 for(const r of [1,2])for(const s of ['Days','Travel','Sheet Layout','Sent Versions','Reminders']){await go(s);const t=await page.locator('#main').innerText();ok(`${s} opens ${r}`,t.trim().length>5&&!/undefined|NaN|null/.test(t));}
 await go('Travel');await shot('new-travel');
 const add=page.locator('button:visible',{hasText:'+ Vehicle'}).first();if(!await add.count()){ok('no scenes yet: Travel has nothing to add to',true);return}
 await ev(()=>GroveTravel.day(1));await w(600);await add.click();await w(900);const F=()=>ev(()=>JSON.parse(JSON.stringify(GroveTravel._facts(1).plan.veh)));let v=await F();ok('a vehicle is added',v.length===1,v);
 if(!await page.locator('#pp select[aria-label="Source"]:visible').count()){await page.locator(`${B} [data-k^="v:"] .jb-vb`).first().click();await w(500)}
 await page.locator('#pp select[aria-label="Source"]').selectOption('Personal');await w(400);await page.locator('#pp select[aria-label="Source"]').selectOption('Rental');await w(700);
 ok('its rental days show, First and Last Shoot Day',await page.locator('#pp select[aria-label="First Shoot Day"]').count()===1&&await page.locator('#pp select[aria-label="Return"]').count()===1);await shot('new-vehicle');
 await ev(()=>GroveTravel.pickV(null));await w(400);for(let i=0;i<2;i++){await page.locator(`${B} [data-k^="v:"] .jb-mob`).first().click();await w(300);await page.locator('[data-rmrow]:visible').click();await w(800);ok('removed '+(i+1),(await F()).length===0);if(!i){await page.locator('#gkUndo button').first().click();await w(800);ok('Undo brings it back',(await F()).length===1)}}
 await ev(()=>GroveShell.tool('budget'));await w(1500);await go('Travel');ok('back after leaving',(await page.locator('#main').innerText()).includes('Travel'));
}
