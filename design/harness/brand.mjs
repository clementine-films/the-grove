// 1.8 home 9, brand contacts (agreed Dec 20): a brand picked from People & Vendors only shows on the placement; a click opens it there
export default async (page,ok,shot)=>{const ev=(f,a)=>page.evaluate(f,a);const w=ms=>page.waitForTimeout(ms);
 // a Brand vendor in her People & Vendors (Home › People & Vendors keeps it in her account)
 await ev(async()=>{await CFAccount.collection('grove').doc('pv~brand1').set({kind:'pv',type:'vendor',vtype:'Brand',company:'Orchard Cider Co.',contact:[{v:'Ana Ruiz',cur:true}],phone:[{v:'(212) 555-0101',cur:true}],email:[{v:'ana@cider.example',cur:true}]})});
 await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await w(3000);
 await ev(()=>GroveShell.tool('clear','Placements'));await w(1500);
 let id=await ev(()=>{const h=GroveBoard.handle();const r=h.all('clc').find(x=>x.d&&x.d.pl);return r&&r.id});
 if(!id){id='clc~brandtest';await ev(id=>{GroveBoard.handle().put(id,{t:'clc',ar:'clear',w:['clear'],d:{n:'Cider bottle',kind:'Brands & Logos',plan:'Permission',st:2,pl:{prod:'Hard cider',deal:'Gift',st:1,terms:{},prom:[],cp:{}}}});render()},id);await w(1200)}
 if(!id){ok('(no placement in the sample)',true);return}
 await page.locator(`[onclick*="${id}"]`).first().click();await w(800);
 const pick=page.locator('button.cl-a',{hasText:/From People & Vendors|Change/});const sm=page.locator('details summary',{hasText:'Brand contact'});if(await sm.count()&&!await pick.isVisible().catch(()=>false)){await sm.click();await w(300)}
 await pick.first().click();await w(1500);await page.locator('.pl-pick button',{hasText:'Orchard Cider Co.'}).click();await w(800);
 ok('linked: shows, nothing to type',await page.locator('.pl-cf .ggo',{hasText:'Orchard Cider Co.'}).count()===1&&await page.locator('input[aria-label="Brand or agency"]').count()===0);
 await shot('brand');
 await page.locator('button.cl-a',{hasText:'Type it here instead'}).click();await w(700);ok('unlinked: typed again',await page.locator('input[aria-label="Brand or agency"]').count()===1);
 for(let r=1;r<3;r++){await page.locator('button.cl-a',{hasText:/From People & Vendors|Change/}).first().click();await w(1200);await page.locator('.pl-pick button',{hasText:'Orchard Cider Co.'}).click();await w(700);ok('linked again '+r,await page.locator('.pl-cf .ggo').count()>=1)}
 await page.locator('.pl-cf .ggo').first().click();await page.waitForFunction(()=>/Orchard Cider/.test(document.body.innerText)&&GroveHome.shown(),null,{timeout:15000}).catch(()=>{});ok('a click opens People & Vendors at the brand',await ev(()=>GroveHome.shown()&&/Orchard Cider/.test(document.body.innerText)));await shot('brand-pv')};
