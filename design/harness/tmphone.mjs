export default async function(page,ok,shot){const w=t=>page.waitForTimeout(t);const ev=(f,a)=>page.evaluate(f,a);
await ev(()=>GroveShell.tool('call'));await w(1500);await ev(()=>__yr());
await ev(()=>[...document.querySelectorAll('#side .nav')].find(x=>x.textContent.trim().startsWith('Travel')).click());await w(1800);
await page.click('.tv-tabs button:nth-child(2)');await w(2500);ok('phone map',await page.$('.tm-host .leaflet-container'));
await ev(()=>document.querySelector('.tv-top').scrollIntoView());await w(400);await shot('p1');
await ev(()=>document.querySelector('.tm-host').scrollIntoView());await w(400);await shot('p2');
await ev(()=>document.querySelector('.tm-side').scrollIntoView());await w(400);await shot('p3');
await ev(()=>{const r=[...document.querySelectorAll('.tm-side .tm-h')][1];r.scrollIntoView()});await w(400);await shot('p4');
await ev(()=>document.querySelector('.tm-host').scrollIntoView());await w(400);
const g=await page.$('.tm-svg g[data-pin="loc:Empty lot"]');const b=await g.boundingBox();console.log('BOX',JSON.stringify(b),await ev(([x,y])=>{const el=document.elementFromPoint(x,y);return el.outerHTML.slice(0,120)},[b.x+b.width/2,b.y+b.height/2]));await page.mouse.click(b.x+b.width/2,b.y+b.height/2);await w(500);console.log(JSON.stringify(await ev(()=>GroveTMap._st())));ok('select',await ev(()=>!!document.querySelector('.tm-row.on')));
}
