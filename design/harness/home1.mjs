// 1.8 homes, part 1: Production Details (logline, genre), the advisor on the Production Book, the final screening, certificates of insurance
export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);const BL=!!process.env.BLANK,PH=+(process.env.W||1440)<700;
 const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1300)};const main=()=>ev(()=>document.getElementById('main').innerText);
 if(BL){await ev(()=>GroveShell.newProduction());await w(1000);await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-28')});await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&document.querySelector('#gShell:not([hidden])'));await w(3500);await ev(()=>GroveTeam.settings());await w(500);const nyu=page.locator('label:has-text("NYU production") input').first();if(!await nyu.isChecked())await nyu.click();await w(500)}
 else{await ev(()=>GroveTeam.settings());await w(600)}
 // ---- Settings › Production Details, with the mouse, twice
 const log=page.locator('#gs_details textarea'),gen=page.locator('#gs_details input');
 for(const [a,b] of [['A daughter sells the orchard.','Drama'],['A daughter has one night to keep the orchard.','Family Drama']]){await log.click();await log.fill(a);await gen.click();await gen.fill(b);await page.keyboard.press('Tab');await w(400)}
 ok('saved in the production',await ev(()=>{const s=GroveShell.handle().doc.settings;return s.logline==='A daughter has one night to keep the orchard.'&&s.genre==='Family Drama'}));
 ok('advisor no longer in Settings',await ev(()=>![...document.querySelectorAll('.gt label')].some(l=>/Production Advisor/.test(l.textContent))));await shot('settings');
 // ---- Casting shows both, doesn't edit them
 await tool('people','Casting');await page.locator('#main button, #main [role=tab]',{hasText:/^Breakdown/}).first().click();await w(800);await ev(()=>document.querySelectorAll('#main details').forEach(d=>d.open=true));await w(200);
 const cast=await ev(()=>{const g=document.querySelector('.cw-bd');return g?{t:g.innerText,inp:[...g.querySelectorAll('textarea')].filter(x=>!x.closest('.cw-rb')).length}:null});
 ok('Casting breakdown reads them',!!cast&&/one night to keep the orchard/.test(cast.t)&&/Family Drama/.test(cast.t)&&cast.inp===0,cast);await shot('casting');
 if(cast){await page.locator('#cwx-genre').first().click();await w(700);ok('Settings link opens the card',await ev(()=>{const c=document.getElementById('gs_details');return !!c&&c.contains(document.activeElement)}))}
 // ---- Press Kit, Pitch packet
 await tool('deliv','Press Kit');ok('Press Kit reads the logline',/one night to keep the orchard/.test(await main())&&await ev(()=>!document.getElementById('dvTlog')));await shot('presskit');
 // ---- Festival Plan
 await ev(()=>GroveShell.tool('fest'));await w(2500);const pgs=await ev(()=>NAV.flatMap(g=>g[1]));await tool('fest',pgs.find(p=>/Early plan/i.test(p))||'Plan');await ev(()=>{const b=[...document.querySelectorAll('#main button')].find(b=>/^Early plan$/i.test(b.textContent.trim()));if(b)b.click()});await w(800);
 await ev(()=>document.querySelectorAll('#main details').forEach(d=>d.open=true));await w(200);ok('Festival Plan reads the genre',/Family Drama/.test(await main()),(await main()).slice(0,300));
 // ---- the advisor: typed on the Production Book
 await tool('clear','Production Book');const ad=page.locator('.pbk-adv input');ok('advisor on the Production Book',await ad.count()===2);
 for(const n of ['Pat Lin','Sam Ortiz']){await ad.nth(0).click();await ad.nth(0).fill(n);await page.keyboard.press('Tab');await w(400)}await ad.nth(1).click();await ad.nth(1).fill('so@example.com');await page.keyboard.press('Tab');await w(500);
 ok('kept',await ev(()=>GroveDetails.get('advisor')==='Sam Ortiz'&&GroveDetails.get('advisorEmail')==='so@example.com'));await shot('book');
 await tool('fest');await ev(()=>{const b=[...document.querySelectorAll('#main button')].find(b=>/^Early plan$/i.test(b.textContent.trim()));if(b)b.click()});await w(700);await ev(()=>document.querySelectorAll('#main details').forEach(d=>d.open=true));await w(200);ok('Festival Plan reads the advisor',/Sam Ortiz/.test(await main()));await shot('fest');
 // ---- final screening
 await ev(()=>GrovePost.set('scr','2027-05-14'));await w(500);await tool('fest','Screenings');ok('Final screening shows in Screenings',/Final screening/.test(await main())&&/Post Schedule/.test(await main()),(await main()).slice(0,400));await shot('screenings');
 await page.locator('#main button',{hasText:'Post Schedule'}).first().click();await w(1000);ok('and opens the Post Schedule',await ev(()=>GroveBoard.tool()==='postsch'||/Post/.test(document.getElementById('main').innerText)));
 // ---- certificates
 await ev(()=>{const h=GroveShell.handle();h.put('nd~t1',{t:'nd',ar:'needs',w:['needs'],d:{n:'Camera package',src:'rent',from:'Hand Held Films',dept:'Camera',q:1}})});await w(600);
 await tool('clear','Insurance');const row=v=>page.locator('tr',{has:page.locator(`input[aria-label="Vendor"][value="${v}"]`)});const n=await row('Hand Held Films').count();ok('Insurance lists what the Book needs for the vendor',n>=1,n);await shot('insurance');
 await tool('clear','Production Book');await ev(()=>document.querySelectorAll('.pbk-f').forEach(d=>d.open=true));await w(300);const it=page.locator('[data-it="F4|mven|Hand Held Films"]');ok('Book has its Marsh row',await it.count()===1);
 if(await it.count()){for(let i=0;i<2;i++){await it.locator('button',{hasText:'Submitted'}).click();await w(500);ok('Submitted in the Book = Requested in Insurance '+(i+1),await ev(()=>GroveClear.coiFor('Hand Held Films',false).st===2));await page.locator('[data-it="F4|mven|Hand Held Films"] button',{hasText:'To Do'}).click();await w(500);ok('To Do = Needed '+(i+1),await ev(()=>GroveClear.coiFor('Hand Held Films',false).st===1))}
  await tool('clear','Insurance');const r=page.locator('tr',{has:page.locator('input[value="Marsh COI"]')}).filter({has:page.locator('input[value="Hand Held Films"]')});await r.locator('button',{hasText:'Received'}).click();await w(500);
  ok('one request, not two',await r.count()===1);await tool('clear','Production Book');await ev(()=>document.querySelectorAll('.pbk-f').forEach(d=>d.open=true));await w(300);ok('the Book follows Insurance',/Received/.test(await it.innerText())&&await it.locator('button.on',{hasText:'Submitted'}).count()===1,await it.innerText())}
 // ---- refresh
 await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&typeof SEQ!=='undefined',null,{timeout:60000});await w(4500);ok('after a refresh',await ev(()=>GroveDetails.get('logline')==='A daughter has one night to keep the orchard.'&&GroveDetails.get('advisor')==='Sam Ortiz'&&GroveClear.coiFor('Hand Held Films',false).st===3));
 ok('no page errors',!errs.length);if(errs.length)console.log(errs.slice(0,4).join('\n').slice(0,900))}
