export default async function(page,ok,shot){const w=t=>page.waitForTimeout(t);const ev=(f,a)=>page.evaluate(f,a);
const goTravel=async()=>{await ev(()=>GroveShell.tool('call'));await w(1800);await ev(()=>[...document.querySelectorAll('#side .nav')].find(x=>x.textContent.trim().startsWith('Travel')).click());await w(1800)};
await ev(()=>GroveShell.tool('call'));await w(1500);await ev(()=>__yr());await goTravel();
await ev(()=>{window.print=()=>{window._printed=(window._printed||0)+1}});
// tabs twice
for(let i=0;i<2;i++){await page.click('.tv-tabs button:nth-child(2)');await w(1500);ok('map tab '+i,await page.$('.tm-host .leaflet-container'));await page.click('.tv-tabs button:nth-child(1)');await w(1200);ok('plan tab '+i,!(await page.$('.tm-host'))&&await page.$('.jb-wrap'))}
await page.click('.tv-tabs button:nth-child(2)');await w(1800);
ok('pins',(await page.$$('.tm-svg g[data-pin]')).length===5);
ok('moves',(await page.$$('.tm-svg [data-mv]')).length===4);
await shot('01-map');
// satellite twice
for(let i=0;i<2;i++){await page.click('#tmBar button:has-text("Satellite")');await w(700);ok('sat '+i,await ev(()=>GroveTMap.model(1).R.base==='sat'&&!!document.querySelector('img.leaflet-tile[src*="arcgis"]')));
  await page.click('#tmBar button:has-text("Street")');await w(700);ok('street '+i,await ev(()=>GroveTMap.model(1).R.base==='street'))}
// tap a movement line: walk -> drive -> walk
const lineMid=async k=>ev(k=>{const g=[...document.querySelectorAll('.tm-svg [data-mv]')].find(x=>x.dataset.mv===k).querySelector('line');const r=g.getBoundingClientRect();const x1=+g.getAttribute('x1'),y1=+g.getAttribute('y1'),x2=+g.getAttribute('x2'),y2=+g.getAttribute('y2');const h=document.querySelector('.tm-host').getBoundingClientRect();return {x:h.left+x1+(x2-x1)*.25,y:h.top+y1+(y2-y1)*.25}},k);
const mk=await ev(()=>GroveTMap.model(1).moves[1].k);console.log("MK",mk,await ev(()=>[...document.querySelectorAll(".tm-svg [data-mv]")].map(x=>x.dataset.mv)));
for(let i=0;i<2;i++){let p=await lineMid(mk);await page.mouse.click(p.x,p.y);await w(700);ok('drive '+i,await ev(k=>GroveTMap.model(1).moves.find(m=>m.k===k).mode==='drive',mk));
  p=await lineMid(mk);await page.mouse.click(p.x,p.y);await w(700);ok('walk '+i,await ev(k=>GroveTMap.model(1).moves.find(m=>m.k===k).mode==='walk',mk))}
// minutes chip twice
for(const v of ['6','7']){const c=await page.evaluateHandle(k=>[...document.querySelectorAll('.tm-svg [data-mvm]')].find(x=>x.dataset.mvm===k).querySelector('rect'),mk);const b=await c.boundingBox();await page.mouse.click(b.x+b.width/2,b.y+b.height/2);await w(500);
  ok('pop '+v,await page.$('.tm-pop input'));await page.fill('.tm-pop input',v);await page.press('.tm-pop input','Enter');await w(700);
  ok('min '+v,await ev(([k,v])=>String(GroveTMap.model(1).moves.find(m=>m.k===k).min)===v,[mk,v]))}
ok('chip text',await ev(k=>[...document.querySelectorAll('.tm-svg [data-mvm]')].find(x=>x.dataset.mvm===k).querySelector('text').textContent==='7 min walk',mk));
// popover subway + google link
{const c=await page.evaluateHandle(k=>[...document.querySelectorAll('.tm-svg [data-mvm]')].find(x=>x.dataset.mvm===k).querySelector('rect'),mk);const b=await c.boundingBox();await page.mouse.click(b.x+b.width/2,b.y+b.height/2);await w(400);
 ok('gmaps link',await ev(()=>/google\.com\/maps\/dir/.test(document.querySelector('.tm-pop a').href)));await page.click('.tm-pop [data-m="subway"]');await w(600);ok('subway',await ev(k=>GroveTMap.model(1).moves.find(m=>m.k===k).mode==='subway',mk));
 await page.click('.tm-pop [data-m="walk"]');await w(600);await page.keyboard.press('Escape');await page.mouse.click(300,900);await w(300)}
// drag a place (parking) twice
for(let i=0;i<2;i++){const g=await page.$('.tm-svg g[data-pl="ppk"]');const b=await g.boundingBox();const before=await ev(()=>JSON.stringify(GroveTMap.model(1).places.find(p=>p.id==='ppk').ll));
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x+40,b.y+30,{steps:6});await page.mouse.up();await w(800);
  ok('drag place '+i,await ev(b=>JSON.stringify(GroveTMap.model(1).places.find(p=>p.id==='ppk').ll)!==b,before))}
// drag a set pin (has address -> geo)
{const g=await page.$('.tm-svg g[data-pin="loc:Empty lot"]');const b=await g.boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x-30,b.y+20,{steps:6});await page.mouse.up();await w(900);
 ok('drag set -> its own spot',await ev(()=>!!GroveTMap.model(1).R.ll['loc:Empty lot']));ok('directions go to the pin',await ev(()=>{const a=document.querySelector('.tm-side [data-row="loc:Empty lot"] .tm-go');const ll=GroveTMap.model(1).R.ll['loc:Empty lot'];return a.href.includes(ll.la.toFixed(6))}))}
// line tool twice
for(let i=0;i<2;i++){await page.click('#tmBar button:has-text("Line")');await w(300);
  let g=await page.$('.tm-svg g[data-pl="pbr"]');let b=await g.boundingBox();await page.mouse.click(b.x+b.width/2,b.y+b.height/2);await w(400);
  g=await page.$(i?'.tm-svg g[data-pin="loc:Brownstone"]':'.tm-svg g[data-pin="loc:Mama Dee\'s"]');b=await g.boundingBox();await page.mouse.click(b.x+10,b.y+b.height/2);await w(800);
  ok('line made '+i,await ev(n=>GroveTMap.model(1).lines.length===n,i+1));ok('line pop '+i,await page.$('.tm-pop input'));await page.fill('.tm-pop input',String(3+i));await page.press('.tm-pop input','Enter');await w(500)}
ok('line minutes',await ev(()=>GroveTMap.model(1).lines.map(l=>l.min).join()==='3,4'));
// note tool twice
for(let i=0;i<2;i++){await page.click('#tmBar button:has-text("Note")');await w(300);const h=await (await page.$('.tm-host')).boundingBox();await page.mouse.click(h.x+150+i*120,h.y+200);await w(800);
  ok('note pop '+i,await page.$('.tm-pop textarea'));await page.fill('.tm-pop textarea',i?'Load-in here':'Gate code 4411');await page.click('.tm-pop [data-ok]');await w(700)}
ok('notes',await ev(()=>GroveTMap.model(1).notes.length===2));
await shot('02-edits');
// size twice each
for(const r of [0,1])for(const v of ['q','h','x','auto']){await page.selectOption('.tm-size select',v);await w(600);ok(`size ${v} ${r}`,await ev(v=>(GroveTMap.model(1).R.size||'auto')===v,v))}
// fit twice
for(let i=0;i<2;i++){await page.click('#tmBar button:has-text("Fit to sets")');await w(700);ok('fit '+i,await ev(()=>!!GroveTMap.model(1).R.view))}
// rename twice
for(const v of ['Stoop','Brownstone']){await page.fill('.tm-side .tm-nm >> nth=0',v);await page.press('.tm-side .tm-nm >> nth=0','Tab');await w(700);ok('rename '+v,await ev(v=>GroveTMap.model(1).pins[0].name.startsWith(v),v))}
// basecamp on set 4, off, on
// Basecamp lives in Set Operations (home 15): no toggle on the map; where it is set it shows as a link to Set Operations
ok('no Basecamp toggle on the map',await ev(()=>![...document.querySelectorAll('.tm-side button.tm-role')].some(b=>/Basecamp/.test(b.textContent))));
{const has=await ev(()=>!!GroveTMap.model(1).roles.base);if(has){const L='.tm-side .tm-role.on:has-text("Basecamp") button.ggo';
  for(let i=0;i<2;i++){await page.locator(L).first().click();await w(900);ok('Basecamp link opens Set Operations '+i,await ev(()=>/Set Operations/.test(document.body.innerText)&&!document.querySelector('#tmSide')));await ev(()=>document.querySelector('.gback')&&document.querySelector('.gback').click());await w(1200);ok('back to the map '+i,await ev(()=>!!document.querySelector('#tmSide')))}}
 else ok('no Basecamp on Day 1: nothing shown',await ev(()=>!document.querySelector('.tm-side .tm-role.on')||![...document.querySelectorAll('.tm-side .tm-role.on')].some(b=>/Basecamp/.test(b.textContent))))}
// add place, type, remove
const P0=await ev(()=>GroveTMap.model(1).places.length);for(let i=0;i<2;i++){await page.click('.tm-h a:has-text("+ Place")');await w(700);const n=await ev(()=>GroveTMap.model(1).places.length);ok('add place '+i,n===P0+1);
  await page.keyboard.type('Holding van');await page.keyboard.press('Tab');await w(600);ok('place named '+i,await ev(()=>GroveTMap.model(1).places.some(p=>p.name==='Holding van')));
  const row='.tm-side .tm-row:has(input[value="Holding van"])';await page.click(row+' .tm-role:has-text("Holding")');await w(500);ok('place type '+i,await ev(()=>GroveTMap.model(1).places.find(p=>p.name==='Holding van').ty.includes('hold')));
  await page.click(row+' .tm-x');await w(200);await page.click(row+' .tm-x');await w(700);ok('place removed '+i,await ev(P0=>GroveTMap.model(1).places.length===P0,P0))}
// typed address: pick from matches (twice), then None of these
for(let i=0;i<2;i++){const sel='.tm-side [data-row="pl:pbr"] .tm-ad';await page.fill(sel,i?'99 Rogers Ave, Brooklyn':'99 Rogers Avenue');await page.press(sel,'Enter');await w(1200);
  ok('hits shown '+i,(await page.$$('.tm-hits button')).length===2);if(!i){await page.evaluate(()=>document.querySelector('.tm-hits').scrollIntoView({block:'center'}));await shot('hits')}await page.click('.tm-hits button >> nth='+i);await w(900);
  ok('hit placed '+i,await ev(i=>{const p=GroveTMap.model(1).places.find(x=>x.id==='pbr');return p.ll&&Math.abs(p.ll.la-(i?40.70:40.6741))<1e-6},i));ok('hits closed '+i,!(await page.$('.tm-hits')))}
{const sel='.tm-side [data-row="pl:pbr"] .tm-ad';await page.fill(sel,'99 Rogers Ave');await page.press(sel,'Enter');await w(1200);await page.click('.tm-hits a');await w(500);ok('none of these',!(await page.$('.tm-hits'))&&await ev(()=>GroveTMap.model(1).places.find(x=>x.id==='pbr').addr==='99 Rogers Ave'))}
// print map twice
for(let i=0;i<2;i++){await page.click('#tmBar button:has-text("Print map")');await w(2500);ok('print map '+i,await ev(()=>!!document.querySelector('#prbody .tmx')&&window._printed===1+0));await ev(()=>{window.dispatchEvent(new Event('afterprint'));window._printed=0});await w(400)}
// share twice
for(let i=0;i<2;i++){await page.click('#tmBar button:has-text("Share")');await w(800);ok('share modal '+i,await ev(()=>!!document.querySelector('#gtShare .gt-dr.on [aria-label="Travel map · Day 1"]')));await page.click('#gtShare [data-a="x"] >> nth=0');await w(400)}
// day switch and back
await page.click('.tv-days button:has-text("Day 2")');await w(1200);ok('day 2 map',await page.$('.tm-host'));await shot('03-day2');
await page.click('.tv-days button:has-text("Day 1")');await w(1500);ok('day 1 again',(await page.$$('.tm-svg g[data-pin]')).length===5);
// leave the tool and come back
await ev(()=>GroveShell.tool('sched'));await w(1500);await goTravel();ok('back on map',await page.$('.tm-host .leaflet-container'));ok('still notes',(await page.$$('.tm-svg [data-note]')).length===2);
// call sheet: master preview has the map
const cs=await ev(async()=>{const ps=await GroveSheets.pagesFor(1,['_master'],{});const m=ps.map(p=>!!p.querySelector('.tmx'));document.getElementById('prMeasure').innerHTML='';return {n:ps.length,m}});
ok('call sheet has map',cs.m.some(Boolean));console.log('callsheet',JSON.stringify(cs));
await ev(async()=>{const ps=await GroveSheets.pagesFor(1,['_master'],{});const w=document.createElement('div');w.id='tprev';w.style.cssText='position:fixed;inset:0;background:#888;z-index:99999;overflow:auto;display:flex;gap:16px;padding:16px;zoom:.55';ps.forEach(x=>w.appendChild(x));document.body.appendChild(w)});
await w(1500);await shot('04-callsheet');await ev(()=>document.getElementById('tprev').remove());
// all-interiors day: one place, three rooms
await ev(()=>{const ks=Object.keys(S).slice(6,9);const rs=['INT. BROWNSTONE - KITCHEN - DAY','INT. BROWNSTONE - STAIRS - NIGHT','INT. BROWNSTONE - BEDROOM - DAY'];ks.forEach((k,i)=>{S[k].loc='Brownstone';S[k].set=rs[i]});window._tmRows[3]=ks.map(k=>({t:'STRIP',sc:k}))});
await page.click('.tv-days button:has-text("Day 3")');await w(2000);
const m3=await ev(()=>{const M=GroveTMap.model(3);const p=M.pins[0];return {n:M.pins.length,name:p.name,rooms:p.rooms,nums:p.nums,moves:M.moves.length}});console.log('interiors',JSON.stringify(m3));
ok('one shared pin',m3.n===1&&m3.name==='Brownstone'&&m3.rooms.join()==='Kitchen,Stairs,Bedroom'&&m3.nums.join()==='1,2,3'&&m3.moves===0);
ok('rooms in key',await ev(()=>{const r=GroveTMap.printHTML(3,{});return !!r&&r.html.includes('Kitchen · Stairs · Bedroom')}));
await shot('06-interiors');
for(const v of ['Brownstone house','Brownstone']){await page.fill('.tm-side .tm-nm >> nth=0',v);await page.press('.tm-side .tm-nm >> nth=0','Tab');await w(700);ok('pin rename '+v,await ev(v=>GroveTMap.model(3).pins[0].name===v,v))}
for(const v of ['Upstairs','Stairs']){await page.fill('.tm-side .tm-rm input >> nth=1',v);await page.press('.tm-side .tm-rm input >> nth=1','Tab');await w(700);ok('room rename '+v,await ev(v=>GroveTMap.model(3).pins[0].rooms[1]===v,v))}
for(let i=0;i<2;i++){await page.selectOption('.tm-size select','off');await w(700);ok('off '+i,await ev(()=>GroveTMap.printHTML(3,{})===null&&GroveTMap.sizeFor(3)===null));
  const cs=await ev(async()=>{const ps=await GroveSheets.pagesFor(3,['_master'],{});document.getElementById('prMeasure').innerHTML='';return ps.some(p=>p.querySelector('.tmx'))});ok('no map on sheet '+i,!cs);
  ok('print map still works '+i,await ev(()=>!!GroveTMap.printHTML(3,{size:'x'})));
  await page.selectOption('.tm-size select','auto');await w(700);ok('auto again '+i,await ev(()=>GroveTMap.sizeFor(3)==='q'))}
await page.click('.tv-days button:has-text("Day 1")');await w(1500);
// refresh: tab and data stay
await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000}).catch(()=>{});await w(5000);
await page.addScriptTag({path:'yr.js'});await ev(()=>GroveShell.tool('call'));await w(1500);await ev(()=>__yr());await goTravel();await w(1500);
ok('refresh map tab',await page.$('.tm-host .leaflet-container'));ok('refresh lines kept',await ev(()=>GroveTMap.model(1).lines.length===2&&GroveTMap.model(1).notes.length===2));
await shot('05-refresh');
}
