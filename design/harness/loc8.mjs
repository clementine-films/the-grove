// 1.8 part 2, second half (agreed Dec 15 + Dec 20): People 63 (the scout report freezes at Lock, the location record takes over),
// People 64 (holding and parking on the location record, a one-day spot on that day's Map), People 65 (Scouting owns a place until
// it's locked; + New location makes a candidate; Shooting Locations lists locked places only), Hub 67 (lock dates on the Production
// Timeline; Producer Hat's strip and Scouting's Lock write them). Mouse first, then keys; every link twice; leave and come back; refresh.
// ONLY=65,63,64,67 runs some. BLANK=1 for a brand-new production.
export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);const BL=!!process.env.BLANK,PH=+(process.env.W||1440)<700;
 const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1300)};
 const nav=async p=>{const b=page.locator(`button.nav[data-p="${p}"]`);if(await b.count()&&await b.first().isVisible())await tap(b.first());else await ev(p=>go(p),p);await w(1200)};
 const focusIs=async q=>ev(q=>{const a=document.activeElement;return !!a&&a.matches(q)},q);
 const backBtn=()=>page.locator('.gtop .gback:visible');const back=async()=>{await backBtn().first().click();await w(1500)};
 const tap=async L=>{await L.evaluate(el=>el.scrollIntoView({block:'center',inline:'center'})).catch(()=>{});await w(150);
  try{await L.click({timeout:4000})}catch(x){if(!PH)throw x;await L.evaluate(el=>{if(/INPUT|TEXTAREA|SELECT/.test(el.tagName))el.focus();else el.click()})}};
 const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),want=k=>!ONLY.length||ONLY.includes(k);
 const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&GroveBoard.tool(),null,{timeout:60000});await w(3500)};
 const st=()=>ev(()=>({t:GroveBoard.tool(),p:page,sc:GroveScout.state()}));
 const today=await ev(()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`});
 if(BL){await ev(()=>GroveShell.newProduction());await w(1000);await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-28')});await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&document.querySelector('#gShell:not([hidden])'));await w(3500)}
 const locRows=()=>ev(()=>[...document.querySelectorAll('.gpt tbody tr')].map(r=>r.dataset.n));
 const lockIt=async()=>{await tap(page.locator('.cl-top .cl-btn.o',{hasText:'Lock'}));await w(700);ok('Lock opens its window',await page.locator('#mdl h2',{hasText:'Lock'}).count()===1);
  await tap(page.locator('#mdl .ft .cl-btn.o',{hasText:'Lock'}));await w(1400)};

 // ---------------- People 65
 if(want('65')){
  await tool('loc','Shooting Locations');await nav('Shooting Locations');await shot('65-locs');
  const L0=await locRows();ok('65 Shooting Locations lists locked places only',await ev(L=>L.every(n=>(LOCS[n]||{}).stage==='Locked'),L0)&&(BL?L0.length===0:L0.length===3),L0);
  if(!BL){// a place being scouted, named only in Locations: it lives in Scouting
   await ev(()=>{const h=GroveShell.handle();if(h.release)h.release();LOCS['Mill House']={stage:'Scouting',address:'7 Mill Rd',holding:'Mudroom'};saveSoon()});await w(1200);await nav('Shooting Locations');
   ok('65 a place still Scouting isn’t listed',!(await locRows()).includes('Mill House'));
   const mid=await ev(()=>GroveScout.candOf('Mill House'));ok('65 it is a Scouting candidate',!!mid&&mid.startsWith('scand~v~'),mid);
   await tool('loc','Scouting');await nav('Scouting');ok('65 Scouting shows it (No Set Yet)',await page.locator('details.cl-g summary',{hasText:'No Set Yet'}).count()===1&&await page.locator('.cl tr.r',{hasText:'Mill House'}).count()===1);
   await tap(page.locator('.cl tr.r',{hasText:'Mill House'}));await w(900);ok('65 its report: address and holding from Locations',await ev(()=>document.getElementById('gpl-address').value==='7 Mill Rd'&&document.getElementById('gpl-holding').value==='Mudroom'));
   // a link to a place being scouted lands in its report
   await ev(()=>GroveGo.to('loc','Shooting Locations','#gpl-holding',{run:['GrovePeople.pickLoc','Mill House']}));await w(1500);
   ok('65 a link to its holding opens Scouting at the field',await ev(()=>page==='Scouting')&&await focusIs('#gpl-holding'));
   await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('Back kitchen');await page.keyboard.press('Tab');await w(900);
   ok('65 typing writes the candidate (no longer virtual)',await ev(()=>{const id=GroveScout.candOf('Mill House');const r=GroveShell.handle().get(id);return !!r&&r.d.rep.space[0].n==='Back kitchen'}))}
  // + New location makes a candidate
  for(const [i,nm] of [[1,'Stone Wall Lane'],[2,'Second Place']]){
   await tool('loc','Shooting Locations');await nav('Shooting Locations');
   await tap(page.locator('.gp-top .gp-btn.o',{hasText:'+ New location'}).or(page.locator('.gp-empty a',{hasText:'+ New location'})).first());await w(900);
   ok('65 + New location opens a new candidate in Scouting '+i,await ev(()=>page==='Scouting')&&await focusIs('#scNN'));
   await page.keyboard.type(nm);await page.keyboard.press('Tab');await page.keyboard.type('12 Mill Rd');await tap(page.locator('#mdl .btn.or',{hasText:'Add'}));await w(1000);
   ok('65 its report opens '+i,await ev(nm=>{const c=GroveScout.state().rep;return !!c&&document.querySelector('.cl-top input[aria-label="Name"]').value===nm},nm));
   await tool('loc','Shooting Locations');ok('65 not on Shooting Locations '+i,!(await locRows()).includes(nm));
   await tool('loc','Scouting');await ev(()=>GroveScout.back());await w(500);ok('65 listed in Scouting '+i,await page.locator('.cl tr.r',{hasText:nm}).count()===1)}
  await shot('65-scouting');
  // delete the second (twice: first click asks)
  await tap(page.locator('.cl tr.r',{hasText:'Second Place'}));await w(800);const del=page.locator('.cl .cl-btn[onclick*="cdel"]');
  await tap(del);await w(300);ok('65 delete asks first',/again/.test(await del.textContent()));await tap(del);await w(1000);ok('65 deleted',await page.locator('.cl tr.r',{hasText:'Second Place'}).count()===0);
  // lock the new one: it goes on Shooting Locations
  await tap(page.locator('.cl tr.r',{hasText:'Stone Wall Lane'}));await w(800);await lockIt();
  await tool('loc','Shooting Locations');ok('65 locked: listed on Shooting Locations',(await locRows()).includes('Stone Wall Lane'));
  await tap(page.locator('.gpt tbody tr[data-n="Stone Wall Lane"]'));await w(700);
  ok('65 the panel has no stage select',await page.locator('#pp select[onchange*="\'stage\'"]').count()===0);
  for(let r=1;r<3;r++){await tap(page.locator('#pp .gp-fact .ggo',{hasText:'Locked'}));await w(1500);
   ok('65 Stage opens the place in Scouting '+r,await ev(()=>page==='Scouting'&&!!GroveScout.state().rep)&&await focusIs('.sc-steps button.on'));
   if(r===1)await shot('65-stage-home');await back();ok('65 back to its panel '+r,await ev(()=>page==='Shooting Locations')&&await page.locator('#pp h2',{hasText:'Stone Wall Lane'}).count()===1)}
  await reload();await tool('loc','Shooting Locations');ok('65 after a refresh: still locked places only',(await locRows()).includes('Stone Wall Lane')&&!(await locRows()).includes('Mill House'))}

 // ---------------- People 63
 if(want('63')){
  const P=BL?'Stone Wall Lane':'Farmhouse';
  const cid=await ev(P=>GroveScout.candOf(P),P);ok('63 the locked place has its candidate',!!cid,cid);
  await tool('loc','Scouting');await nav('Scouting');await ev(()=>GroveScout.back());await w(500);
  if(BL)await tap(page.locator('.cl tr.r',{hasText:P}));else await tap(page.locator('.cl td button.sc-lk',{hasText:'Hollow Creek farmhouse'}).first());await w(1000);await shot('63-report');
  const frozenNow=()=>ev(()=>document.querySelectorAll('.cl input.sc-in,.cl .sc-meta input').length===0&&!document.querySelector('.cl-add[aria-label^="Add a line"]'));
  ok('63 locked report: nothing to type in',await frozenNow());
  ok('63 no Lock button, no Change sets',await page.locator('.cl-top .cl-btn',{hasText:'Lock'}).count()===0&&await page.locator('.cl-a',{hasText:'Change sets'}).count()===0);
  // the facts the record holds: links to their fields
  const meta=k=>page.locator('.sc-meta label',{hasText:k}).locator('.ggo');
  for(let r=1;r<3;r++){await tap(meta('Address').first());await w(1500);
   ok('63 address opens Locations at the field '+r,await ev(P=>page==='Shooting Locations'&&!!document.querySelector('#pp h2')&&document.querySelector('#pp h2').textContent===P,P)&&await focusIs('#gpl-address'));
   if(r===1)await shot('63-addr-home');await back();ok('63 back to the report '+r,await ev(cid=>page==='Scouting'&&GroveScout.state().rep===cid,cid))}
  await tap(meta('Owner Phone').first().or(meta('Owner phone').first()));await w(1500);ok('63 owner phone opens its field',await focusIs('#gpl-ownp'));await back();
  // holding: open the group with the mouse, the fact opens the field; type there, the report follows
  const grpSum=t=>page.locator('details.cl-g summary',{hasText:t});
  if(!(await ev(()=>{const s=[...document.querySelectorAll('details.cl-g summary')].find(x=>/Space & holding/.test(x.textContent));return s&&s.parentElement.open})))await tap(grpSum('Space & holding'));await w(300);
  const hold=page.locator('details.cl-g[open] tr',{hasText:'Cast holding'}).locator('.ggo');
  ok('63 Cast holding shows the record’s',await hold.count()===1,await hold.count());
  await tap(hold);await w(1500);ok('63 holding opens Locations at Holding',await focusIs('#gpl-holding'));
  await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('Back porch');await page.keyboard.press('Tab');await w(700);await back();
  ok('63 typed in Locations, the report shows it',await page.locator('details.cl-g[open] tr',{hasText:'Cast holding'}).locator('.ggo',{hasText:'Back porch'}).count()===1);
  if(!BL){// Paperwork: the release lives in Clearances
   if(!(await ev(()=>{const s=[...document.querySelectorAll('details.cl-g summary')].find(x=>/Paperwork/.test(x.textContent));return s&&s.parentElement.open})))await tap(grpSum('Paperwork'));await w(300);
   const rel=page.locator('details.cl-g[open] tr',{hasText:'Owner signs'}).locator('.ggo');ok('63 Owner signs shows the release',/Signed/.test(await rel.textContent()));
   await tap(rel);await w(1500);ok('63 opens the release in Clearances',await ev(()=>GroveBoard.tool()==='clear'));await back();ok('63 back from Clearances',await ev(cid=>GroveBoard.tool()==='loc'&&GroveScout.state().rep===cid,cid));
   await ev(()=>GroveScout.view('Fix List'));await w(600);ok('63 Fix List has no Paperwork lines from locked places',await page.locator('.cl td',{hasText:'Scout report · Paperwork'}).count()===0)}
  await reload();await tool('loc','Scouting');await ev(cid=>GroveScout.rep(cid),cid);await w(900);ok('63 after a refresh: still frozen',await frozenNow());
  // unlock: Scouting owns it again and keeps what Locations had; lock again: frozen again (twice)
  for(let r=1;r<3;r++){await tap(page.locator('.cl-top .sc-steps button',{hasText:'On Hold'}));await w(1400);
   ok('63 unlocked: its boxes are back '+r,await ev(()=>!!document.querySelector('.cl-top input[aria-label="Name"]')&&!!document.getElementById('gpl-address')));
   ok('63 unlocked: the record’s holding came back '+r,await ev(()=>{const g=[...document.querySelectorAll('details.cl-g')].find(d=>/Space & holding/.test(d.querySelector('summary').textContent));if(g&&!g.open)g.open=true;const i=document.getElementById('gpl-holding');return !!i&&i.value==='Back porch'}));
   await tool('loc','Shooting Locations');ok('63 unlocked: off Shooting Locations '+r,!(await locRows()).includes(P));
   if(!BL)ok('67 unlocked: the Location lock isn’t done '+r,await ev(()=>!(GroveTL.locks().loc||{}).done));
   await tool('loc','Scouting');await ev(cid=>GroveScout.rep(cid),cid);await w(800);if(r===1)await shot('63-unlocked');
   await lockIt();ok('63 locked again: frozen '+r,await frozenNow());await tool('loc','Shooting Locations');ok('63 locked again: listed '+r,(await locRows()).includes(P));await tool('loc','Scouting');await ev(cid=>GroveScout.rep(cid),cid);await w(700)}
  if(!BL){const L=await ev(()=>GroveTL.locks().loc);ok('67 Scouting’s Lock put today on the Location lock, done',!!L&&L.done&&L.d===today,JSON.stringify(L))}}

 // ---------------- People 64
 if(want('64')&&!BL){
  await tool('call','Days');await ev(()=>GroveCall.day(1));await w(800);
  const row=t=>page.locator('.cs-t tr',{has:page.locator('td:first-child',{hasText:new RegExp('^'+t+'$')})});
  ok('64 Days: no Crew Parking / Holding selects',await page.locator('.cs-t select.cs-sel').count()===2);
  ok('64 Holding shows the location’s',/The barn/.test(await row('Holding').textContent()));
  for(let r=1;r<3;r++){await tap(row('Holding').locator('.ggo').first());await w(1500);
   ok('64 holding opens the location’s field '+r,await ev(()=>page==='Shooting Locations')&&await focusIs('#gpl-holding'));await back();ok('64 back on Days, Day 1 '+r,await ev(()=>page==='Days'&&GroveCall.getDay()===1))}
  await shot('64-days');
  // a one-day spot: on that day's Map
  await tap(row('Parking').locator('.cs-tag',{hasText:'Every day'}));await w(1800);
  ok('64 Every day opens the day’s Map with a new Parking place',await ev(()=>page==='Travel'&&GroveTMap.tab()==='map')&&await ev(()=>{const R=GroveShell.handle().get('tmap~1');return !!R&&R.d.places.some(p=>!p.auto&&p.ty.includes('park'))}));
  await w(400);ok('64 the cursor is in its name',await focusIs('.tm-side .tm-nm'));await page.keyboard.type('Lower lot');await page.keyboard.press('Tab');await w(800);await shot('64-map');
  await back();ok('64 back on Days',await ev(()=>page==='Days'&&GroveCall.getDay()===1));
  ok('64 Parking shows the day’s spot, Today only',/Lower lot/.test(await row('Parking').textContent())&&await row('Parking').locator('.cs-tag.on',{hasText:'Today only'}).count()===1);
  for(let r=1;r<3;r++){await tap(row('Parking').locator('.ggo').first());await w(1800);ok('64 the spot opens on the Map '+r,await ev(()=>page==='Travel')&&await focusIs('.tm-side .tm-nm'));await back()}
  await ev(()=>GroveCall.day(2));await w(700);ok('64 Day 2 keeps the location’s parking',!/Lower lot/.test(await row('Parking').textContent()));
  ok('64 the call sheet line reads the spot',await ev(()=>GroveCall.spots(1).Parking[0].name==='Lower lot'));
  // the vehicle's Parks at offers the day's parking
  const vid=await ev(()=>{try{GroveTravel.setDay(1);const F=GroveTravel._rows?null:null;const r=GroveShell.handle().get('trv~1');return r&&r.d&&(r.d.veh||[])[0]?r.d.veh[0].id:null}catch(x){return null}});
  if(vid){await tool('call','Travel');await ev(()=>GroveTMap.setTab('plan'));await ev(v=>GroveTravel.pickV(v),vid);await w(900);
   const opts=await ev(()=>{const s=[...document.querySelectorAll('#pp select')].find(x=>/setV\('[^']+','park'/.test(x.getAttribute('onchange')||''));return s?[...s.options].map(o=>o.textContent):null});
   ok('64 Parks at offers the day’s parking',!!opts&&opts.includes('Lower lot'),opts)}
  // remove the spot (asks first): Day 1 is back to the location's
  await tool('call','Days');await ev(()=>GroveCall.day(1));await w(600);
  await tap(row('Parking').locator('.cs-tag',{hasText:'Today only'}));await w(1800);
  const x=page.locator('.tm-side .tm-row:has(input.tm-nm[value="Lower lot"]) .tm-x');await tap(x);await w(300);await tap(x);await w(900);await back();
  ok('64 spot removed: the location’s parking again',/Field lot by the barn/.test(await row('Parking').textContent()));
  await reload();await tool('call','Days');await ev(()=>GroveCall.day(1));await w(800);ok('64 after a refresh: the location’s',/Field lot by the barn/.test(await row('Parking').textContent()));
  // Set Operations has no Holding or Crew Parking
  await tool('loc','Set Operations');await nav('Set Operations');await tap(page.locator('.gp-top .gp-btn.o',{hasText:'+ New place'}));await w(800);
  ok('64 Set Operations types: no Holding, no Crew Parking',await ev(()=>{const s=document.querySelector('#pp select');return !!s&&![...s.options].some(o=>/Holding|Crew Parking/.test(o.textContent))}));
  await tap(page.locator('#pp .gp-btn',{hasText:'Delete place'}));await w(200);await tap(page.locator('#pp .gp-btn',{hasText:/Delete/}));await w(600)}

 // ---------------- Hub 67
 if(want('67')){
  const brief=async()=>{await tool('hat','Producer’s Brief');await w(800);const t=page.locator('.hb-tabs button',{hasText:'Elements'});if(await t.count())await tap(t.first());await w(800)};
  await brief();const strip=page.locator('.hb-lks');
  ok('67 the lock strip shows',await strip.count()===1);await shot('67-strip');
  const inp=n=>page.locator(`.hb-lks input[aria-label="${n} lock date"]`);
  const fut=await ev(()=>{const d=new Date();d.setDate(d.getDate()+20);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`});
  for(let r=1;r<3;r++){await tap(inp('Script'));await inp('Script').fill(r===1?fut:'2027-01-15');await inp('Script').press('Tab');await w(1000);
   const L=await ev(()=>GroveTL.locks().script);ok('67 Script lock lives on the Timeline '+r,!!L&&L.d===(r===1?fut:'2027-01-15'),JSON.stringify(L));
   ok('67 the strip reads it '+r,await ev(()=>[...document.querySelectorAll('.hb-lks label')].some(x=>/Checks again/.test(x.title))))}
  ok('67 the Brief keeps no copy',await ev(()=>!((GroveHat.rec().locks||{}).script)));
  await tool('tl');await w(1500);ok('67 the Timeline shows Script lock',await ev(()=>GroveTL.items().some(x=>x.m&&x.m.lk==='script'&&x.d==='2027-01-15')));await shot('67-timeline');
  await brief();
  await tap(inp('Location'));await inp('Location').fill(fut);await inp('Location').press('Tab');await w(1000);
  const LL=await ev(()=>GroveTL.locks().loc);
  if(BL)ok('67 blank: Location lock planned, not done',!!LL&&!LL.done&&LL.d===fut,JSON.stringify(LL));
  else{ok('67 every set locked: the Location lock is done',!!LL&&LL.done&&(LL.d===today||!LL.sc),JSON.stringify(LL));ok('67 the strip shows it locked',await page.locator('.hb-lks .lk-done',{hasText:'Location Lock'}).count()===1)}
  await reload();await brief();ok('67 after a refresh: the strip is the same',BL?await ev(()=>[...document.querySelectorAll('.hb-lks label')].some(x=>/Checks again/.test(x.title))):await page.locator('.hb-lks .lk-done',{hasText:'Location Lock'}).count()===1);
  // clearing the script date takes the milestone away
  await tap(inp('Script'));await inp('Script').fill('');await inp('Script').press('Tab');await w(1000);ok('67 cleared: no Script lock',await ev(()=>!GroveTL.locks().script))}
 ok('no page errors',!errs.length);
}
