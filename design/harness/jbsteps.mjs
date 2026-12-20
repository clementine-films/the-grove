// Journey board: every control twice, leave the tab and come back, refresh. Stress-test day fixture (cloud harness only).
export default async function(page,ok,shot,errs){const w=t=>page.waitForTimeout(t);const ev=(f,a)=>page.evaluate(f,a);
  const plan=()=>ev(()=>JSON.parse(JSON.stringify(GroveBoard.handle().get('trv~1').d)));
  const openTravel=async()=>{await ev(()=>[...document.querySelectorAll('#side .nav')].find(x=>x.textContent.trim().startsWith('Travel')).click());await w(1500)};
  const vis=sel=>page.locator(sel).filter({visible:true});
  const click=async(sel,i=0)=>{await vis(sel).nth(i).click();await w(500)};
  const txt=sel=>ev(s=>[...document.querySelectorAll(s)].filter(x=>x.offsetParent).map(x=>x.textContent).join(' | '),sel);
  await ev(()=>GroveShell.tool('call'));await w(1500);await ev(()=>__jb());await openTravel();
  ok('board drawn',await ev(()=>!!document.querySelector('.jb-desk .jb-row')));
  ok('rows: van, SUV, sedan, rideshare, own way',await ev(()=>{const t=document.querySelector('.jb-desk').textContent;return ['Cargo van','SUV','Sedan','Rideshare','Own way'].every(x=>t.includes(x))}));
  ok('rideshare before 5 AM, reimbursed',/Reimbursed/.test(await txt('.jb-desk .jb-tag'))&&await ev(()=>/4:\d\d AM/.test([...document.querySelectorAll('.jb-desk .jb-row')].find(r=>r.textContent.includes('Rideshare')).textContent)));
  ok('SUV goes straight to set',await ev(()=>[...document.querySelectorAll('.jb-desk .jb-row')].find(r=>r.textContent.includes('SUV')).textContent.includes('Straight to set')));
  ok('van stops at Crew Meet',await ev(()=>[...document.querySelectorAll('.jb-desk .jb-row')].find(r=>r.textContent.includes('Cargo van')).querySelector('.jb-stop.meet')!=null));
  ok('conflict row present',await ev(()=>!!document.querySelector('.jb-desk .jb-row.jb-bad .jb-cf')));
  ok('missing minutes shown in red',await ev(()=>!!document.querySelector('.jb-desk .jb-leg.miss')));
  ok('checks count matches',await ev(()=>{const n=+((document.querySelector('.jb-ckc h2 i')||{}).textContent||0);return n===document.querySelectorAll('.jb-ckc .jb-ck').length&&n>0}));
  ok('change card for typed departure',await ev(()=>!!document.querySelector('.gc')&&document.querySelector('.gc').textContent.includes('Sedan')));
  ok('gear move shown in orange',await ev(()=>!!document.querySelector('.jb-gear select.mv')));
  ok('no gray text on board',await ev(()=>{const bad=[...document.querySelectorAll('.jb-wrap *')].filter(e=>e.offsetParent&&e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>getComputedStyle(e).color).filter(c=>{const m=c.match(/\d+/g).map(Number);return m[0]===m[1]&&m[1]===m[2]&&m[0]>60&&m[0]<200});return bad.length===0}));
  await shot('d1-in');
  // phase tabs, each twice
  for(const r of [1,2]){await click('.jb-phases button',1);ok('company move tab '+r,(await txt('.jb-phases button.on')).includes('Company move')&&(await txt('.jb-desk')).includes('Laundromat'));
    if(r===1)await shot('d2-move');
    await click('.jb-phases button',2);ok('going home tab '+r,(await txt('.jb-phases button.on')).includes('Going home'));if(r===1)await shot('d3-home');
    await click('.jb-phases button',0);ok('getting in tab '+r,(await txt('.jb-phases button.on')).includes('Getting in'))}
  ok('move has its own Crew Meet',(await ev(()=>{GroveTravel.phase('mv0');return document.querySelector('.jb-ml').textContent})).includes('Grand Army Plaza'));await w(300);
  ok('errand in move phase',(await txt('.jb-e')).includes('Lunch run'));await ev(()=>GroveTravel.phase('in'));await w(300);
  // show / hide people, twice
  for(const r of [1,2]){await click('.jb-desk .jb-xp');ok('show people '+r,await ev(()=>!!document.querySelector('.jb-desk .jb-pl')));if(r===1)await shot('d4-people');await click('.jb-desk .jb-xp');ok('hide people '+r,await ev(()=>!document.querySelector('.jb-desk .jb-pl')))}
  // leg pop-up: open, minutes +, −, type, route note, How, Done; twice
  for(const r of [1,2]){await click('.jb-desk .jb-leg:not(.miss)');ok('leg pop-up opens '+r,await ev(()=>!!document.getElementById('jbLeg')));
    const v0=+(await ev(()=>document.getElementById('jbMin').value));await page.click('#jbLeg .stp[data-s="5"]');await w(400);ok('minutes + '+r,+(await ev(()=>document.getElementById('jbMin').value))===v0+5);
    await page.click('#jbLeg .stp[data-s="-5"]');await w(400);ok('minutes − '+r,+(await ev(()=>document.getElementById('jbMin').value))===v0);
    if(r===1){await page.fill('#jbNote','Washington Ave, not Classon.');await w(600);await shot('d5-leg')}
    await page.click('#jbLeg [data-done]');await w(500);ok('Done closes '+r,await ev(()=>!document.getElementById('jbLeg')))}
  ok('route note remembered',await ev(()=>Object.values(GroveBoard.handle().get('legs').d.notes||{}).includes('Washington Ave, not Classon.')));
  // add minutes on a missing leg (typing), and its How choice (own-way leg)
  const nMiss0=await ev(()=>document.querySelectorAll('.jb-desk .jb-leg.miss').length);
  await click('.jb-desk .jb-leg.miss');await page.fill('#jbMin','20');await w(600);await page.click('#jbLeg [data-done]');await w(500);
  ok('typed minutes fill a missing leg',await ev(()=>document.querySelectorAll('.jb-desk .jb-leg.miss').length)<nMiss0);
  await click('.jb-desk .jb-xp');const own=vis('.jb-desk .jb-pl .jb-leg');if(await own.count()){await own.first().click();await w(400);ok('How shown on own-way leg',await ev(()=>!!document.querySelector('#jbLeg .jb-seg')));
    await page.click('#jbLeg .jb-seg button:nth-child(3)');await w(500);ok('How → Walk',await ev(()=>document.querySelector('#jbLeg .jb-seg button.on').textContent==='Walk'));
    await page.click('#jbLeg .jb-seg button:nth-child(2)');await w(500);ok('How → Subway again',await ev(()=>document.querySelector('#jbLeg .jb-seg button.on').textContent==='Subway'));
    await page.keyboard.press('Escape');await w(400);ok('Esc closes pop-up',await ev(()=>!document.getElementById('jbLeg')))}
  await click('.jb-desk .jb-xp');
  // conflict fixes: "goes own way" then "Leave …"
  const fx=await ev(()=>[...document.querySelectorAll('.jb-desk .jb-fix')].map(b=>b.textContent));console.log('FIXES',fx.join(' / '));
  const own1=fx.find(x=>/goes own way/.test(x));if(own1){await vis('.jb-desk .jb-fix').filter({hasText:own1}).first().click();await w(800);ok('fix: goes own way',!(await txt('.jb-desk .jb-fix')).includes(own1))}
  const lv=await ev(()=>{const b=[...document.querySelectorAll('.jb-desk .jb-fix')].find(b=>/^Leave /.test(b.textContent));return b&&b.textContent});
  if(lv){await vis('.jb-desk .jb-fix').filter({hasText:lv}).first().click();await w(800);ok('fix: '+lv,!(await txt('.jb-desk .jb-fix')).includes(lv))}
  // change card: keep, then it goes away
  if(await ev(()=>!!document.querySelector('.gc'))){await click('.gc .gc-b button');ok('change card decided goes away',await ev(()=>!document.querySelector('.gc')))}
  // reimbursed toggle twice
  for(const r of [1,2]){const a=(await plan()).veh.find(v=>v.kind==='Rideshare').reimb;await click('.jb-desk button.jb-tag');ok('reimbursed toggles '+r,(await plan()).veh.find(v=>v.kind==='Rideshare').reimb===!a)}
  // gear: tonight select
  await page.locator('.jb-gear select').nth(3).selectOption({index:2});await w(500);ok('gear tonight set',await ev(()=>Object.values(GroveBoard.handle().get('trv~1').d.gear).some(g=>g.ton)));
  // find someone
  await page.fill('.jb-find','dev');await w(600);ok('find highlights',await ev(()=>!!document.querySelector('.jb-desk .hl')));ok('find keeps focus',await ev(()=>document.activeElement&&document.activeElement.classList.contains('jb-find')));
  await page.fill('.jb-find','');await w(500);ok('find cleared',await ev(()=>!document.querySelector('.jb-desk .hl')));
  // errands: add, edit, remove (twice)
  for(const r of [1,2]){await click('.jb-err .tv-b');await page.fill('#jeW','Coffee run '+r);await page.fill('#jeT','5:30 AM');await page.click('.mf .btn.or');await w(600);
    ok('errand added '+r,(await txt('.jb-e')).includes('Coffee run '+r));await vis('.jb-e').filter({hasText:'Coffee run '+r}).click();await w(400);await page.fill('#jeA','Deli');await page.click('.mf .btn.or');await w(500);
    ok('errand edited '+r,(await txt('.jb-e')).includes('Deli'));await vis('.jb-e').filter({hasText:'Coffee run '+r}).click();await w(400);await page.click('.mf .btn:first-child');await w(500);ok('errand removed '+r,!(await txt('.jb-e')).includes('Coffee run '+r))}
  // + Rideshare twice
  for(const r of [1,2]){const n0=(await plan()).veh.length;await click('.jb-adds .tv-b',1);await page.check('#jrR');await page.click('.mf .btn.or');await w(700);ok('rideshare added '+r,(await plan()).veh.length===n0+1)}
  // + Vehicle twice (opens its panel), Starts from / Crew Meet stop toggles
  for(const r of [1,2]){const n0=(await plan()).veh.length;await click('.jb-adds .tv-b',0);ok('vehicle added '+r,(await plan()).veh.length===n0+1&&await ev(()=>document.getElementById('pp').textContent.includes('Starts from')))}
  await vis('#pp button').filter({hasText:'Straight to set'}).click();await w(500);ok('vehicle straight to set',(await plan()).veh.at(-1).skip===true);
  await vis('#pp button').filter({hasText:'Stops there'}).click();await w(500);ok('vehicle stops at meet again',(await plan()).veh.at(-1).skip===false);
  await ev(()=>GroveTravel.pickV(null));await w(300);
  // Crew Meet: change twice, remove, add back
  for(const r of [1,2]){await vis('.jb-ml .jb-a').filter({hasText:'Change'}).click();await w(400);ok('Crew Meet picker '+r,await ev(()=>!!document.getElementById('jbMeet')));await page.click('.mf .btn.or');await w(500)}
  await vis('.jb-ml .jb-a').filter({hasText:'Remove Crew Meet'}).click();await w(600);ok('Crew Meet removed',!(await plan()).meet&&await ev(()=>[...document.querySelectorAll('.jb-adds .tv-b')].some(b=>b.textContent.includes('Crew Meet'))));
  await vis('.jb-adds .tv-b').filter({hasText:'+ Crew Meet'}).click();await w(400);await page.selectOption('#jbMeet','op~nos');await page.click('.mf .btn.or');await w(600);ok('Crew Meet added back',(await plan()).meet==='op~nos');
  // crew call typed, load-in typed
  // the crew call's home is Call Sheets › Days (1.8, Dec 20): Travel shows it, a click opens the field, back returns
  ok('Travel has no crew call box',await page.locator('.jb-ml input.t').count()===0);await vis('.jb-ml .ggo').click();await w(1400);
  ok('crew call link opens Days at the field',await page.evaluate(()=>page==='Days'&&document.activeElement&&document.activeElement.getAttribute('aria-label')==='Crew call'));
  await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('5:10 AM');await page.keyboard.press('Enter');await w(600);await page.locator('.gtop .gback').click();await w(1400);
  ok('crew call typed',(await plan()).crewCall===310&&await page.evaluate(()=>page==='Travel'));
  await page.fill('.jb-ml input.n','20');await page.press('.jb-ml input.n','Tab');await w(600);ok('load-in typed',(await plan()).loadIn===20);
  // drag a name onto the SUV
  const before=(await plan()).ppl;const chip=vis('.jb-desk .jb-row').filter({hasText:'Cargo van'}).locator('[data-pid]').first();const pid=await chip.getAttribute('data-pid');
  const tgt=vis('.jb-desk .jb-row').filter({hasText:'SUV'}).first();const a=await chip.boundingBox(),b=await tgt.boundingBox();
  await page.mouse.move(a.x+5,a.y+5);await page.mouse.down();await page.mouse.move(a.x+40,a.y+40,{steps:5});await page.mouse.move(b.x+b.width/2,b.y+20,{steps:8});await page.mouse.up();await w(800);
  ok('drag onto SUV',(await plan()).veh.find(v=>v.id==='van').driver!==pid?((await plan()).ppl[pid]||{}).veh==='suv':true);
  // Print menu twice
  for(const r of [1,2]){await click('.jb-pm > .tv-b');ok('print menu opens '+r,await ev(()=>!!document.querySelector('.jb-menu')));await click('.jb-pm > .tv-b');ok('print menu closes '+r,await ev(()=>!document.querySelector('.jb-menu')))}
  // Share opens Share one document with the Travel plan picked
  await click('.jb-top .tv-b');ok('share opens with Travel plan',await ev(()=>{const b=document.getElementById('gtShare');return !!b&&!!b.querySelector('.gt-dr.on')&&b.querySelector('.gt-dr.on').textContent.includes('Travel plan')}));await ev(()=>document.getElementById('gtShare')&&document.getElementById('gtShare').remove());
  ok('travel plan doc html',(await ev(()=>GroveTravel.docHTML(GroveBoard.handle(),1))).includes('Getting in'));
  // leave the tab and come back; Map tab and back
  await ev(()=>GroveShell.tool('budget'));await w(1500);await ev(()=>GroveShell.tool('call'));await w(1200);await openTravel();ok('back after leaving the tool',await ev(()=>!!document.querySelector('.jb-desk .jb-row')));
  await click('.tv-tabs button',1);ok('Map tab',await ev(()=>!document.querySelector('.jb-desk')));await click('.tv-tabs button',0);ok('Plan tab again',await ev(()=>!!document.querySelector('.jb-desk .jb-row')));
  await click('.jb-phases button',2);await click('.jb-desk .jb-xp');ok('going home people after return',await ev(()=>!!document.querySelector('.jb-desk .jb-pl')));await click('.jb-desk .jb-xp');await click('.jb-phases button',0);
  // Start over: ask, keep, ask, confirm
  await vis('.jb-top .tv-b').filter({hasText:'Start over'}).click();await w(400);await vis('.jb-top .tv-seg button').filter({hasText:'Keep it'}).click();await w(400);ok('start over: keep it',(await plan()).veh.length>0);
  await vis('.jb-top .tv-b').filter({hasText:'Start over'}).click();await w(400);await vis('.jb-top .tv-seg button').filter({hasText:'Start Day'}).click();await w(800);
  const P=await plan();ok('start over: no vehicles, Crew Meet stays',P.veh.length===0&&P.meet==='op~nos'&&P.crewCall===310);ok('start over: legs and notes stay',await ev(()=>Object.keys(GroveBoard.handle().get('legs').d.m).length>10));
  ok('start over: crew own way to Crew Meet',await ev(()=>[...document.querySelectorAll('.jb-desk .jb-row')].some(r=>r.textContent.includes('Crew Meet')&&r.textContent.includes('Own way'))));
  await shot('d6-own');
  // Suggest plan / Constraints / Copy still open
  await click('.jb-adds .sp .tv-b',0);ok('constraints opens',await ev(()=>!!document.querySelector('#modal, .modal, .mf')));await ev(()=>closeModal());await w(300);
  // refresh on the board
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await w(3500);await page.addScriptTag({path:'jbfix.js'});
  await ev(()=>GroveShell.tool('call'));await w(1500);await openTravel();ok('after refresh: board',await ev(()=>!!document.querySelector('.jb-desk .jb-row')));
  await click('.jb-phases button',1);await click('.jb-phases button',0);ok('after refresh: phases work',(await txt('.jb-phases button.on')).includes('Getting in'));
}
