// Producer Hat part 2 · The Squeeze (Decide · Status · Decision Log + the catch engine), Dec 14.
// Every control twice, leave the tab / the tool and come back, refresh on each page. Cloud harness only (never her live account).
// Run: STEPS=./hat3.mjs node jb.mjs out   (1024: W=1024 · phone: W=390 HH=844 · blank production: BLANK=1)
// The fixture below wakes the catches on the sample: Brief elements, a 12 hr 50 min Day 5, Marisol uncast, the cap lowered.
// Part 2B (Dec 14): the Check-In rework, the calculated contingency floor, the five added catches and the Stuck item are tested
// in the block marked PART 2B and in the Check-In lines of the rail section.
export async function fixture(page){
  // the sample's Day 4 is being shot today, and nothing is ever moved onto a day being shot (Dec 29). These checks move scenes onto it, so its tracker is taken off; KEEPLIVE=1 keeps it
  if(!process.env.KEEPLIVE)await page.evaluate(()=>{const h=GroveBoard.handle();if(h&&h.get('live~4'))h.quiet(()=>h.remove('live~4'))});
const w=ms=>page.waitForTimeout(ms);
  await page.evaluate(async()=>{const h=GroveBoard.handle();await GroveBB.load();
    const W={1:4,2:2,3:4,4:1,5:3,6:3,7:5,8:2,9:3,10:5,11:3,12:3,13:4,14:5};const sw={};for(const k in W)sw[k]={w:W[k],why:'',land:k==='13'?['June is keeping it']:k==='14'?['Walt hands June the orchard ledger']:[],ch:[],sug:{}};
    const E=(id,n,home,tier,imp,x)=>Object.assign({id,n,home,tier,imp,srv:{sc:[],day:[],el:[]},req:[],pb:{k:''},cw:'',at:Date.now()},x||{});
    const el=[E('e_days','5 shoot days','PRODUCTION','Fixed',null,{src:'lim:days'}),E('e_cap','$18,500 cap','PRODUCTION','Fixed',null,{src:'lim:cap'}),
      E('e_june','June','CAST','Protect',5,{ck:'1',cw:'Max Reyes',pb:{k:'2nd',v:'Nora Whitfield · ranked second in Casting'},req:[{id:'r1',n:'Reads 28 – 35',lv:'E'}]}),
      E('e_walt','Walt','CAST','Protect',5,{ck:'2',cw:'Max Reyes'}),
      E('e_mari','Marisol','CAST','Flex',3,{ck:'3',cw:'Max Reyes',pb:{k:'2nd',v:'Inés Valdez · ranked second in Casting'}}),
      E('e_end','The ending, as written','STORY','Protect',5,{cw:'Max Reyes',their:true,srv:{sc:['13','14'],day:[],el:[]},pb:{k:'none',why:'It is the film'}}),
      E('e_orch','Hollow Creek Orchard','LOCATIONS','Protect',5,{lk:'Orchard',req:[{id:'r2',n:'Rows and a hilltop',lv:'E'}]}),
      E('e_prime','Vintage primes','CAMERA','Flex',3,{cw:'Priya Kaur',srv:{sc:['7','13','14'],day:[],el:[]},pb:{k:'less',v:'House primes with a diffusion filter'}}),
      E('e_haze','Haze machine','ELECTRIC','Gives first',2,{srv:{sc:['6'],day:['4'],el:[]}}),
      E('e_ledg','The orchard ledger (hero)','PROPS','Protect',5,{srv:{sc:['14'],day:[],el:[]},req:[{id:'r3',n:'Reads as decades old',lv:'E'}]})];
    h.put('phb',{t:'phb',ar:'hat',w:['hat'],d:{v:2,el,sw,scored:{at:Date.now(),dir:'Max Reyes'},locks:{script:'2026-11-20',loc:'2026-11-28',sched:'2026-12-05'},sugNo:{},log:[{at:Date.now()-5*864e5,t:'Sc 12 weight 2 → 3',why:''}]}})});
  await w(600);
  await page.evaluate(()=>{const B=BOARD['5'];const k=B.findIndex(x=>x.t==='WRAP');B.splice(k,0,{t:'MOVE',label:'COMPANY MOVE: Farm Stand → Orchard',ovr:440});render()});
  await w(800);
  await page.evaluate(()=>{const h=GroveBoard.handle();const c=h.all().find(r=>r.id.startsWith('cand~')&&r.d.name==='Luz Cardenas');if(c){const d=JSON.parse(JSON.stringify(c.d));d.st['c:3'].out='Passed';d.st['c:3'].round=2;h.put(c.id,Object.assign({},c,{d}))}CAST['3'].actor='';render()});
  await w(600);await page.evaluate(()=>GroveShell.tool('budget'));await w(3500);await page.evaluate(()=>{GroveBB.mutBB(b=>{b.setup.cap=16000},1)});await w(800);
  await page.evaluate(()=>GroveShell.tool('hat','The Squeeze'));await w(2500)}

export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const W=page.viewportSize().width;const phone=W<=700;
  const has=s=>page.locator(s).count().then(n=>n>0);const vis=s=>page.locator(s).first().isVisible().catch(()=>false);
  const back=async()=>{if(phone&&await vis('.zpan .zbk')){await page.locator('.zpan .zbk').click();await w(400)}};
  const click=async(sel,n,inPan)=>{if(!inPan&&!sel.startsWith('.zpan'))await back();for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw new Error('click '+sel+' · '+x.message.split('\n')[0]);await w(500)}}await w(450)};
  const type=async(sel,v)=>{for(let i=0;i<4;i++){try{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();await l.fill(v);await w(150);await l.dispatchEvent('change');await w(450);return}catch(x){if(!/not attached|detached/i.test(String(x))||i===3)throw x;await w(400)}}};
  const pick=async(sel,v)=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();await l.selectOption(v);await w(500)};
  const SQ=()=>ev(()=>{const s=GroveHat.squeeze();return {D:s.decisions.map(d=>({id:d.id,k:d.k,t:d.t,own:d.own,dec:d.dec,snz:!!d.snz,opts:d.opts.map(o=>o.L)})),Q:s.quick.map(q=>({id:q.id,t:q.t,own:q.own,done:q.done})),rec:s.rec}});
  const side=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool&&GroveBoard.tool()==='hat'&&document.querySelector('.sqz'),null,{timeout:40000});await w(4500)};
  const leave=async()=>{await ev(()=>GroveShell.tool('sched'));await w(1300);await ev(()=>GroveShell.tool('hat'));await w(1800)};
  // the left nav steps aside at laptop widths while a panel is open (and on a phone): then the page is changed the way the nav does it
  const nav=async n=>{const up=!phone&&await ev(()=>{const s=document.querySelector('.wrap .side');return !!s&&s.getBoundingClientRect().width>40});if(!up){await ev(n=>go(n),n);await w(700)}else await click(`.side .nav[data-p="${n}"]`)};
  const pan='.zpan';const shut=async()=>{if(await vis(pan+' .x'))await click(pan+' .x',0,true);else if(phone&&await vis(pan+' .zbk'))await click(pan+' .zbk',0,true)};const fo=id=>ev(id=>!!document.querySelector('#'+id+'[data-open]'),id);const openD=async id=>{if(phone&&await has(pan))await click(pan+' .zbk',0,true);await click(`.zdc[data-id="${id}"] h3`)};

  // ---------- blank production
  if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Test')});await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
    for(const r of [1,2]){await page.locator('.gstg .hat:visible').first().click();await w(1600);ok('blank: opens on The Squeeze '+r,await ev(()=>!!document.querySelector('.sqz .zhd h1 em')&&GroveBoard.tool()==='hat'))}
    ok('blank: nothing open, no decisions, no zeros or errors',await ev(()=>/Nothing open/i.test(document.querySelector('.sqz').textContent)&&!document.querySelector('.zdc')&&!document.querySelector('.zrsv')&&!/NaN|undefined|null/i.test(document.querySelector('.sqz').textContent)));
    ok('blank: header button has no count',await ev(()=>!document.querySelector('.gstg .hat .hct')));
    for(const t of ['s','d','s','d']){await page.locator(`[data-a="tab"][data-k="${t}"]`).click();await w(500);ok('blank: tab '+t,await ev(t=>document.querySelector('.ztabs button.on').dataset.k===t,t))}
    await page.locator('[data-a="tab"][data-k="s"]').click();await w(400);ok('blank: Status is clean',await ev(()=>!/NaN|undefined/i.test(document.querySelector('.sqz').textContent)&&!document.querySelector('.zrisk')));await shot('blank-status');
    await page.locator('[data-a="tab"][data-k="d"]').click();await w(400);await shot('blank-decide');
    for(const r of [1,2]){await page.locator('[data-a="add"]').click();await w(400)}ok('blank: + Add a decision opens and closes',!(await has('#zaddf')));
    await page.locator('[data-a="add"]').click();await w(400);await page.locator('#zaddf [data-a="adt"]').fill('Do we rent a second car?');await page.locator('#zaddf [data-a="ado"]').nth(0).fill('Rent it');await page.locator('#zaddf [data-a="ado"]').nth(1).fill('Share rides');await w(200);await page.locator('[data-a="adgo"]').click();await w(900);
    ok('blank: her own decision is added',await ev(()=>document.querySelectorAll('.zdc').length===1&&/second car/i.test(document.querySelector('.zdc h3').textContent)));
    if(phone)await page.locator('.zdc h3').click();await w(600);ok('blank: it opens in the panel',await has('.zpan .zopt'));await page.locator('.zpan [data-a="go"]').click();await w(900);
    for(const n of ['Decision Log','The Squeeze','Decision Log']){await ev(n=>go(n),n);await w(600)}ok('blank: the log has the decision',await ev(()=>document.querySelectorAll('.zle').length===1));await shot('blank-log');
    await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()==='hat',null,{timeout:40000});await w(3500);ok('blank: refresh keeps the log',await ev(()=>document.querySelectorAll('.zle').length===1));
    ok('blank: no sideways scroll',!(await side()));ok('blank: no errors',!errs.length);return}

  // ---------- open, navigation
  if(!phone){await click('.gstg .hat');ok('header button opens Producer Hat on The Squeeze',await ev(()=>GroveBoard.tool()==='hat'&&page==='The Squeeze'&&!!document.querySelector('.sqz .zhd h1 em')));
    await click('.gstg .hat');ok('header button again: still The Squeeze',await has('.sqz .ztabs'))}
  else{await ev(()=>GroveShell.tool('hat'));await w(2500);ok('opens on The Squeeze (phone)',await ev(()=>page==='The Squeeze'&&!!document.querySelector('.sqz')))}
  ok('side nav: The Squeeze first, then Scenarios (part 4), Producer’s Brief, Decision Log, then Reports (part 3)',await ev(()=>[...document.querySelectorAll('.side .nav')].map(b=>b.dataset.p).join('|')==='The Squeeze|Scenarios|Producer’s Brief|Decision Log|The Squeeze Report|Decision Brief'));
  ok('fan icon beside the title and in the side nav, title in italic',await ev(()=>!!document.querySelector('.zhd h1 svg.sqi')&&getComputedStyle(document.querySelector('.zhd h1 em')).fontStyle==='italic'&&!!document.querySelector('.side .nav[data-p="The Squeeze"] svg')));
  await fixture(page);
  let s=await SQ();
  ok('engine: Day 5 over 12 hours is a Hard stop',s.D.some(d=>d.id==='len:5'&&d.k==='gate'&&/Day 5 is 12 hr 50 min/i.test(d.t)));
  ok('engine: over the cap is a Trade-off',s.D.some(d=>d.id==='cap'&&d.k==='knot'&&/over the cap/i.test(d.t)));
  ok('engine: Marisol isn’t cast, checked with Max (from the Brief)',s.D.some(d=>d.id==='cast:3'&&d.own.k==='joint'&&d.own.p==='Max Reyes'&&d.own.from==='e_mari'));
  ok('engine: returns are grouped per place and date, with owners',s.Q.filter(q=>/^ret:/i.test(q.id)).length>=5&&s.Q.some(q=>/Halsey Hardware/i.test(q.t)&&q.own==='Sam Cole'));
  ok('engine: a need wanted by a passed date for a scene still to shoot',s.Q.some(q=>/Porch rocking chairs/i.test(q.t))||(s.D||[]).some(d=>/Porch rocking chairs/i.test(d.t)));// Dec 15 A(9): a passed get-by makes it a Trade-off
  ok('cards: Hard stop first inside its band, five cards (the sample’s two unbacked days are Hard stops), titles in Title Case bands',await ev(()=>{const c=[...document.querySelectorAll('.zdc')].map(x=>x.dataset.id);return c.indexOf('len:5')<c.indexOf('cast:3')&&c.length>=5&&c.includes('bk:2')&&c.includes('bk:4')})&&await ev(()=>[...document.querySelectorAll('.zgrp')].every(g=>/^(Today|Next 48 Hours|This Week|Later)/.test(g.textContent.trim()))));
  ok('no clutter words (thread / knot / gate / catch) on screen',await ev(()=>!/\b(thread|knot|gate|catch)\b/i.test(document.querySelector('.sqz').innerText)));
  if(!phone)ok('header button shows the open count',await ev(()=>document.querySelector('.gstg .hat .hct')&&+document.querySelector('.gstg .hat .hct').textContent>=5&&(window.__hc=+document.querySelector('.gstg .hat .hct').textContent)));
  ok('no sideways scroll on Decide',!(await side()));await shot('d01-decide');
  for(const n of ['Producer’s Brief','The Squeeze','Decision Log','The Squeeze','Producer’s Brief','Decision Log','The Squeeze']){await nav(n);ok('side nav → '+n,await ev(n=>page===n&&(n==='Producer’s Brief'?!!document.querySelector('.hb-top'):!!document.querySelector('.sqz')),n))}
  for(const t of ['s','s','d','d','s','d']){await click(`[data-a="tab"][data-k="${t}"]`);ok('tab '+(t==='s'?'Status':'Decide'),await ev(t=>document.querySelector('.ztabs button.on').dataset.k===t&&(t==='s'?!!document.querySelector('.zrg'):!!document.querySelector('.gq-wall')),t))}

  // ---------- reserves
  if(phone){ok('phone: two reserves show, the rest are folded',await ev(()=>!!document.querySelector('.zrsv.sh0')));for(const r of [1,2,3])await click('[data-a="mrs"]');ok('phone: Reserves opens, folds, opens',await vis('.zrsv .zrv[data-id="bk"]'))}
  ok('reserves: contingency, schedule slack (Day 5 over, red) and backup coverage',await ev(()=>document.querySelectorAll('.zrsv .zrv').length===4&&!!document.querySelector('.zrsv .zrv.r')&&/Day 5 over/i.test(document.querySelector('.zrsv .zrv.r').textContent)&&/3 gaps/i.test(document.querySelector('.zrsv').textContent)));
  await click('.zrv[data-id="bk"]');await click(pan+' .zrel [data-a="ref"]',0,true);ok('a gap chip opens its Reference in the panel',await ev(()=>!!document.querySelector('.zpan [data-a="brief"]')&&/Plan B/i.test(document.querySelector('.zpan').textContent)));
  await click(pan+' .zback',0,true);ok('back to Backup Coverage',await has(pan+' [data-a="gaps"]'));if(!phone){await click('.zrv[data-id="bk"]');ok('the same reserve again closes it, the decision is back',await has(pan+' .zptabs'))}else{await click(pan+' .zbk',0,true);ok('‹ The Squeeze goes back (phone)',!(await has(pan)))}
  for(const r of [1,2]){await click('.zrv[data-id="bk"]');await click(pan+' [data-a="gaps"]',0,true);ok('Backup Coverage opens Status at Plan B Gaps '+r,await ev(()=>document.querySelector('.ztabs button.on').dataset.k==='s'&&!!document.querySelector('#zc-gaps .zit')));await click('[data-a="tab"][data-k="d"]')}

  // ---------- horizon + card → panel
  ok('the horizon is gone; cards keep countdown and fuse',await ev(()=>!document.querySelector('.zhz')&&!!document.querySelector('.zdc .zcd')&&!!document.querySelector('.zdc .zfb')));
  await click('.zdc[data-id="len:5"] h3');ok('card opens the panel',await has(pan+' .zopt'));
  if(phone){ok('phone: the panel takes the screen with ‹ The Squeeze',await ev(()=>getComputedStyle(document.querySelector('.zpan')).position==='fixed'&&document.querySelector('.zpan').getBoundingClientRect().width>=innerWidth-1&&getComputedStyle(document.querySelector('.zpan .zbk')).display!=='none'));await shot('d02-panel-phone')}
  else{await click('.zdc[data-id="len:5"] h3');ok('card again: it stays open',await ev(()=>/Day 5 is/i.test(document.querySelector('.zpan h2').textContent)&&document.querySelector('.zdc.sel').dataset.id==='len:5'))}
  ok('panel: Hard stop, the rule, decide-by, if nothing is decided, who decides from the Brief',await ev(()=>{const t=document.querySelector('.zpan').textContent;return /Hard stop/i.test(t)&&/12-hour day/i.test(t)&&/If nothing is decided/i.test(t)&&/Check with Max Reyes/i.test(t)&&/From the Brief/i.test(t)}));
  for(const t of ['checks','money','ref','decide','checks','money','ref','decide']){await click(`${pan} [data-a="pt"][data-k="${t}"]`,0,true);ok('panel tab '+t,await ev(t=>document.querySelector('.zpan .zptabs button.on').dataset.k===t&&document.querySelector('.zpan .zpb').textContent.trim().length>3,t))}
  await click(`${pan} [data-a="pt"][data-k="checks"]`,0,true);for(const L of ['B','A','B','A']){await click(`${pan} [data-a="cvb"][data-l="${L}"]`,0,true);ok('Checks: option '+L,await ev(L=>new RegExp('What option '+L,'i').test(document.querySelector('.zpan .zcv1').textContent)&&document.querySelectorAll('.zpan .zchk').length>=2,L))}
  await shot('d03-checks');
  await click(`${pan} [data-a="pt"][data-k="ref"]`,0,true);ok('Reference: elements with tier, importance, department, Check with; scenes with must-land lines',await ev(()=>{const t=document.querySelector('.zpan .zpb').textContent;return /June/i.test(t)&&/Protect/i.test(t)&&/CAST/i.test(t)&&/Check with Max/i.test(t)&&/Sc 11/i.test(t)}));
  for(const r of [1,2]){await click(`${pan} .zrel [data-a="ref"]`,0,true);ok('element Reference opens inside the panel '+r,await ev(()=>!!document.querySelector('.zpan .zback')&&/Back to the decision/i.test(document.querySelector('.zpan .zback').textContent)&&/Open in the Brief/i.test(document.querySelector('.zpan').textContent)));
    if(await has(pan+' [data-a="full"]')){await click(pan+' [data-a="full"]',0,true);await click(pan+' [data-a="full"]',0,true)}
    await click(pan+' .zback',0,true);ok('‹ Back to the decision '+r,await ev(()=>!document.querySelector('.zpan .zback')&&document.querySelector('.zpan .zptabs button.on').dataset.k==='ref'))}
  await click(`${pan} .zrel [data-a="ref"]`,0,true);await click(pan+' [data-a="brief"]',0,true);ok('Open in the Brief › lands on the element in the Brief',await ev(()=>page==='Producer’s Brief'&&!!document.querySelector('.hb-pan')));
  await nav('The Squeeze');ok('back on The Squeeze, the panel is still there',await has(pan));
  await shut();
  // ---------- options, the other person's view, override, decide, reopen
  await openD('len:5');
  for(const L of ['B','A','B','A']){await click(`${pan} .zopt[data-l="${L}"]`,0,true);ok('option '+L+' selected',await ev(L=>document.querySelector('.zpan .zopt.on').dataset.l===L,L))}
  ok('waiting on Max until his view is in',await ev(()=>document.querySelector('.zpan [data-a="go"]').disabled&&/Waiting on Max/i.test(document.querySelector('.zpan [data-a="go"]').textContent)));
  if(!phone)ok('the card says Waiting on Max',await ev(()=>/Waiting on Max/i.test(document.querySelector('.zdc[data-id="len:5"]').textContent)));
  await pick(pan+' [data-a="posv"]','B');ok('his pick B becomes the selection (creative call)',await ev(()=>document.querySelector('.zpan .zopt.on').dataset.l==='B'&&/Max’s pick/i.test(document.querySelector('.zpan .zopt.on').textContent)&&!document.querySelector('.zpan [data-a="go"]').disabled));
  await type(pan+' [data-a="posn"]','Keep the truck scene on the farm stand day.');
  for(const r of [1,2]){await click(pan+' [data-a="pose"]',0,true)}ok('Entered by … after talking, ticked twice',await ev(()=>document.querySelector('.zpan [data-a="pose"]').checked));
  await click(`${pan} .zopt[data-l="A"]`,0,true);ok('picking against him asks for a reason',await ev(()=>!!document.querySelector('.zpan [data-a="rsn"]')&&document.querySelector('.zpan [data-a="go"]').disabled&&/reason/i.test(document.querySelector('.zpan [data-a="go"]').textContent)));
  await page.locator(pan+' [data-a="rsn"]').fill('Sc 11 travels lighter than the truck.');await w(300);ok('typing the reason enables Decide at once',await ev(()=>!document.querySelector('.zpan [data-a="go"]').disabled&&/Decide A/i.test(document.querySelector('.zpan [data-a="go"]').textContent)));
  await page.locator(pan+' [data-a="rsn"]').dispatchEvent('change');await w(500);await shot('d04-override');
  await click(pan+' [data-a="go"]',0,true);s=await SQ();ok('decided A, logged as an override with both positions',s.D.find(d=>d.id==='len:5').dec.L==='A'&&s.rec.log[0].ov===1&&s.rec.log[0].pos.length===2&&/Override/i.test(s.rec.log[0].why));
  ok('the panel shows Decided with Reopen; nothing keeps marking the card',await ev(()=>!!document.querySelector('.zpan .zdsb [data-a="reo"]')&&!document.querySelector('.zdc[data-id="len:5"]:not(.znap)')));
  // GS63 (Dec 29): decided isn't done. It waits in Today, still counted, until it's applied or marked as done (sqnap.mjs walks that)
  ok('Decided, Not Applied lists it',await ev(()=>!!document.querySelector('#zc-nap')&&/Day 5 is 12 hr 50 min/i.test(document.querySelector('#zc-nap').textContent))||phone);
  if(!phone)ok('header count waits until it’s carried out',await ev(()=>+document.querySelector('.gstg .hat .hct').textContent===window.__hc));
  await click(pan+' [data-a="reo"]',0,true);s=await SQ();ok('Reopen: open again, logged',!s.D.find(d=>d.id==='len:5').dec&&/Reopened/i.test(s.rec.log[0].ch));
  await click(`${pan} .zopt[data-l="B"]`,0,true);await click(pan+' [data-a="go"]',0,true);s=await SQ();ok('decide again, following his pick',s.D.find(d=>d.id==='len:5').dec.L==='B'&&/pick, followed/i.test(s.rec.log[0].why));
  await click(pan+' [data-a="reo"]',0,true);ok('reopened a second time',await ev(()=>!!document.querySelector('.zpan [data-a="go"]')));
  // ---------- money: Cover on Decide
  await openD('cap');ok('cap: Cover on the Decide tab, in Brief order, raising the cap not offered',await ev(()=>{const t=document.querySelector('.zpan').textContent;return /\$0 of \$/i.test(t)&&/Raising the cap isn’t offered/i.test(t)&&document.querySelectorAll('.zpan .zcv input').length>=1&&document.querySelector('.zpan [data-a="go"]').disabled}));
  const m0=await ev(()=>document.querySelector('.zpan .zmet').textContent);
  await click(pan+' .zcv input',0,true);const m1=await ev(()=>document.querySelector('.zpan .zmet').textContent);ok('ticking a line moves the meter',m0!==m1);
  await click(pan+' .zcv input',0,true);ok('unticking puts it back',await ev(m=>document.querySelector('.zpan .zmet').textContent===m,m0));
  await click(pan+' .zcv input',0,true);await click(`${pan} [data-a="pt"][data-k="money"]`,0,true);ok('Money tab reads',await ev(()=>document.querySelector('.zpan .zpb').textContent.trim().length>5));await shot('d05-cap');
  await click(`${pan} [data-a="pt"][data-k="decide"]`,0,true);
  // ---------- snooze (card and panel), wake
  await shut();
  await openD('cast:3');
  await click(pan+' [data-a="psz"]',0,true);ok('Snooze needs a wake time and a reason; times past the decide-by are off',await ev(()=>document.querySelector('.zsnz [data-a="snzgo"]').disabled&&document.querySelectorAll('.zsnz label.off').length>=1));
  await click('.zpan .zsnz label:not(.off)',0,true);await page.locator('.zsnz [data-a="snzr"]').fill('Max is on a scout until two.');await w(300);ok('both in: Snooze enabled',await ev(()=>!document.querySelector('.zsnz [data-a="snzgo"]').disabled));
  await click('.zpan .zsnz [data-a="snzgo"]',0,true);s=await SQ();ok('snoozed, logged, in the Snoozed group',s.D.find(d=>d.id==='cast:3').snz&&s.rec.log[0].snz===1&&await ev(()=>/Marisol/i.test(document.querySelector('#zc-snz').textContent)));
  await click('[data-a="wake"]');ok('Wake now brings it back',await has('.zdc[data-id="cast:3"]'));
  await openD('cast:3');for(const r of [1,2]){await click(pan+' [data-a="psz"]',0,true);ok('panel Snooze toggles '+r,(await has(pan+' .zsnz'))===(r===1))}
  await click(pan+' [data-a="psz"]',0,true);await click(pan+' .zsnz label:not(.off)',0,true);await page.locator(pan+' .zsnz [data-a="snzr"]').fill('Waiting on Inés.');await w(300);await click(pan+' .zsnz [data-a="snzgo"]',0,true);ok('snoozed from the panel; another decision takes its place',(phone?!(await has(pan)):await ev(()=>!/Marisol/.test(document.querySelector('.zpan h2').textContent)))&&(await SQ()).D.find(d=>d.id==='cast:3').snz);
  for(const r of [1,2]){await click('#zc-snz .gq-gh');ok('Snoozed group folds '+r,(await fo('zc-snz'))===(r===2))}
  await click('[data-a="wake"]');ok('woken again',await has('.zdc[data-id="cast:3"]'));
  // ---------- + Add a decision
  for(const r of [1,2]){if(phone&&r===2)await click('#zaddf [data-a="addx"]',0,true);else await click('.zhd [data-a="add"]');ok('+ Add a decision toggles '+r,(await has('#zaddf'))===(r===1))}
  await click('.zhd [data-a="add"]');ok('Add is off until there is a call and an option',await ev(()=>document.querySelector('[data-a="adgo"]').disabled));
  await page.locator('#zaddf [data-a="adt"]').fill('Do we rent a second car for Day 5?');await page.locator('#zaddf [data-a="ado"]').nth(0).fill('Rent it');await page.locator('#zaddf [data-a="ado"]').nth(1).fill('Share rides');await w(300);
  await click('#zaddf .els label:has-text("Vintage primes")');ok('touching Vintage primes suggests Check with Priya Kaur, and typed text stays',await ev(()=>/Check with Priya Kaur/i.test(document.querySelector('#zaddf .ownp').textContent)&&/From the Brief/i.test(document.querySelector('#zaddf .ownp').textContent)&&document.querySelector('#zaddf [data-a="adt"]').value==='Do we rent a second car for Day 5?'));
  await click('#zaddf .els label:has-text("Vintage primes")');ok('untouched again: You decide',await ev(()=>/Arsh.* decides/i.test(document.querySelector('#zaddf .ownp').textContent)));
  await click('#zaddf .els label:has-text("The ending")');ok('Their call wins: Max Reyes decides',await ev(()=>/Max Reyes decides/i.test(document.querySelector('#zaddf .ownp').textContent)));
  await pick('#zaddf [data-a="adow"]','you');ok('who decides can be changed',await ev(()=>/Arsh.* decides/i.test(document.querySelector('#zaddf .ownp .zow').textContent)));await pick('#zaddf [data-a="adow"]','auto');
  for(const r of [1,2]){await click('#zaddf [data-a="admore"]')}ok('+ Option twice: four options, then off',await ev(()=>document.querySelectorAll('#zaddf [data-a="ado"]').length===4&&document.querySelector('#zaddf [data-a="admore"]').disabled));
  await pick('#zaddf [data-a="adday"]','1');await pick('#zaddf [data-a="adh"]','12');await click('#zaddf .lnp label',1);await shot('d06-add');
  await click('[data-a="adgo"]');s=await SQ();ok('added: a Trade-off of hers, Max decides',s.D.some(d=>/second car/i.test(d.t)&&d.own.k==='their'&&d.opts.length===2)&&s.rec.own.length===1);
  await click('.zhd [data-a="add"]');await page.locator('#zaddf [data-a="adt"]').fill('Confirm the lunch count');await page.locator('#zaddf [data-a="ado"]').nth(0).fill('Text the caterer');await w(200);await click('[data-a="adgo"]');s=await SQ();ok('one option = a Quick fix',s.Q.some(q=>/lunch count/i.test(q.t)));
  // ---------- rail: quick fixes, room, check-in
  ok('Quick Fixes: each band shows five at most, the rest behind one control',await ev(()=>{const G=[...document.querySelectorAll('[id^="zc-qf"]')];return G.length>=1&&G.every(g=>g.querySelectorAll('.zqk').length<=5&&(g.querySelectorAll('.zqk').length<5||+g.querySelector('.gq-n').textContent<=5||!!g.querySelector('[data-a="qall"]')))}));
  {const c=()=>ev(()=>document.querySelectorAll('.zqk').length);const c0=await c();for(const r of [1,2])if(await has('[data-a="qall"]')){await click('[data-a="qall"]');const c1=await c();ok('Show all / fewer '+r,r===1?c1>c0:c1===c0)}}
  const q0=await ev(()=>document.querySelector('.zqk input:not([disabled])').dataset.id);
  await click(`.zqk input[data-id="${q0}"]`);ok('tick a quick fix',(await SQ()).Q.find(q=>q.id===q0).done);await click(`.zqk input[data-id="${q0}"]`);ok('untick it',!(await SQ()).Q.find(q=>q.id===q0).done);
  await pick(`.zqk select[data-id="${q0}"]`,'');ok('change: no owner, amber, can’t be ticked',await ev(id=>{const b=document.querySelector(`.zqk input[data-id="${id}"]`);return b.disabled&&b.closest('.zqk').classList.contains('noown')&&!!b.closest('.zqk').querySelector('select')},q0));
  await pick(`.zqk select[data-id="${q0}"]`,'Sam Cole');ok('Assign gives it an owner',(await SQ()).Q.find(q=>q.id===q0).own==='Sam Cole');
  await pick(`.zqk select[data-id="${q0}"]`,'Leo Marsh');ok('assign again',(await SQ()).Q.find(q=>q.id===q0).own==='Leo Marsh');
  const before=(await SQ()).Q;for(let i=0;i<5&&await has('[data-a="doall"]:not([disabled])');i++)await click('[data-a="doall"]:not([disabled])');s=await SQ();ok('Do all ticks every owned one and skips the ones with no owner',s.Q.filter(q=>q.own).every(q=>q.done)&&s.Q.filter(q=>!q.own).every(q=>!q.done));
  ok('Do all is then Done and off',await ev(()=>document.querySelector('[data-a="doall"]').disabled&&/Done/i.test(document.querySelector('[data-a="doall"]').textContent)));
  if(!(await fo('zc-room')))await click('#zc-room .gq-gh');if(!(await fo('zc-ci')))await click('#zc-ci .gq-gh');
  ok('Room Found reads from the schedule',await ev(()=>!!document.querySelector('#zc-room')&&/under a 12-hour day|under the 12-hour day|under 12 hours/i.test(document.querySelector('.gq-cols').textContent)));
  ok('Check-In asks two at a time',await ev(()=>document.querySelectorAll('.zci .yn').length===2));
  // Check-In (Part 2B): the doc's questions, stable ids, asked by stage, a pick-and-type row on the triggering answer
  let L=await ev(()=>GroveHat.ciList());
  ok('Check-In: the day after Day 3 comes first, with the day named',L[0].key==='s1@3'&&/on Day 3 that needs a reshoot\?$/i.test(L[0].q)&&L.filter(x=>x.day).every(x=>!/\[/i.test(x.q+x.f+x.o.join(''))));
  ok('Check-In: only stages that are on (Pre-Production on, Development done), then any stage',L.some(x=>x.id==='p1')&&!L.some(x=>/^d\d/i.test(x.id))&&L[L.length-1].id==='a4');
  ok('Check-In: no gear checkout questions; outside rentals and gear hand-offs are asked',!L.some(x=>/checkout/i.test(x.q+x.f))&&L.some(x=>x.id==='p22')&&L.some(x=>x.id==='p23'));
  ok('Check-In: every question has a stable id, an ask and an outcome',await ev(()=>{const A=GroveHat.ciList();return new Set(A.map(x=>x.key)).size===A.length&&A.every(x=>x.q&&x.ask&&x.f&&['q','k','g','log','stuck','lesson'].includes(x.k)&&(!['k','g'].includes(x.k)||x.o.length>=2))}));
  await click('.zci [data-ans="n"]');ok('No on a Yes question closes it',await ev(()=>/^No/i.test(document.querySelector('.zci .gq-cia').textContent))&&(await SQ()).rec.ci['s1@3'].a==='n');
  for(const r of [1,2]){await click('.zci [data-ans="y"]');ok('Yes opens the follow-up row '+r,await ev(()=>!!document.querySelector('.zcir select[data-f="sc"]')&&document.querySelector('.zcir [data-a="ciadd"]').disabled&&/Add as a Trade-off/i.test(document.querySelector('.zcir [data-a="ciadd"]').textContent)));
    if(r===1){await click('.zcir [data-a="cino"]');ok('Cancel closes the row and saves nothing',!(await has('.zcir'))&&!(await SQ()).rec.ci['s2@3'])}}
  const tm=await ev(()=>{const d=new Date();d.setDate(d.getDate()+1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`});
  await pick('.zcir select[data-f="sc"]','7');await page.locator('.zcir [data-a="cix"]').fill('focus buzzed on the wide');await w(200);await page.locator('.zcir input[type=date]').fill(tm);await page.locator('.zcir input[type=date]').dispatchEvent('change');await w(200);
  ok('a pick or a typed line turns Add on',await ev(()=>!document.querySelector('.zcir [data-a="ciadd"]').disabled));await shot('d07b-checkin-row');
  await click('.zcir [data-a="ciadd"]');s=await SQ();const cq=s.D.find(d=>/focus buzzed/i.test(d.t));
  ok('it becomes a Trade-off with the doc’s options, linked to the Brief element its scene touches',!!cq&&cq.k==='knot'&&cq.opts.length===3&&cq.own.k==='joint'&&s.rec.cx.length===1&&s.rec.cx[0].q==='s2'&&await ev(()=>/Yes → added as a Trade-off/i.test(document.querySelector('.gq-cols').textContent)));
  await click('.zdc:has-text("focus buzzed")').catch(async()=>{});ok('its panel says which Check-In question it came from',await ev(()=>/From the Check-In\s*Did sound or camera report/i.test(document.querySelector('.zpan').textContent)));
  const nq=(await SQ()).Q.length;await click('.zci [data-ans="y"]');await page.locator('.zcir [data-a="cix"]').fill('the toast was cut');await w(200);await click('.zcir [data-a="ciadd"]');s=await SQ();
  ok('a Quick fix from the Check-In carries the full question as its title',s.Q.length===nq+1&&s.Q.some(q=>/^Did the director change a scene on Day 3 .*\?$/i.test(q.t)&&!q.own));
  await ev(()=>GroveHat.ciPin('a1'));await w(400);await page.locator('.zci',{hasText:'isn’t in the Decision Log'}).locator('[data-ans="y"]').click();await w(400);await page.locator('.zcir [data-a="cix"]').fill('We keep the long take in sc 7');await w(150);await click('.zcir [data-a="ciadd"]');
  ok('“a decision made by text” goes straight to the Decision Log',(await SQ()).rec.log.some(l=>/long take in sc 7/i.test(l.t)&&l.src==='Check-In'));
  // a question that triggers on No (the doc's "On a No" rows)
  await ev(()=>{GroveBoard.handle().doc.stages.dev='on'});L=await ev(()=>GroveHat.ciList());ok('with Development on its set is asked too; “On a No” rows trigger on No',L.find(x=>x.id==='d8').trig==='n'&&L.find(x=>x.id==='d1').trig==='y');
  await ev(()=>GroveHat.ciPin('d8'));await w(400);const d8=page.locator('.zci',{hasText:'Have the crew roles been decided'});await d8.locator('[data-ans="y"]').click();await w(500);ok('Yes on an “On a No” question closes it',(await SQ()).rec.ci.d8.a==='y'&&!(await has('.zcir')));
  await ev(()=>GroveHat.ciPin('d9'));await w(400);const d9=page.locator('.zci',{hasText:'final draft form by NYU’s deadline'});await d9.locator('[data-ans="n"]').click();await w(500);ok('No on it opens the row',await has('.zcir'));await click('.zcir [data-a="cino"]');
  await ev(()=>{GroveBoard.handle().doc.stages.dev='done'});
  await shot('d07-rail');
  for(const id of ['zc-done']){if(await has('#'+id))for(const r of [1,2]){const f0=await fo(id);await click(`#${id} .gq-gh`);ok(id+' folds '+r,(await fo(id))===!f0)}}
  // ---------- leave / re-enter / refresh on Decide
  await openD('len:5');await leave();ok('leave the tool and come back: The Squeeze, the panel still open',await ev(()=>page==='The Squeeze'&&!!document.querySelector('.zpan .zopt')));
  await click(`${pan} .zopt[data-l="A"]`,0,true);ok('controls still work after coming back',await ev(()=>document.querySelector('.zpan .zopt.on').dataset.l==='A'));
  await reload();ok('refresh on Decide: page, panel and state kept',await ev(()=>page==='The Squeeze'&&!!document.querySelector('.zpan .zopt')&&document.querySelectorAll('.zdc').length>=3||innerWidth<=700&&!!document.querySelector('.zpan')));
  await click(`${pan} .zopt[data-l="B"]`,0,true);await click(`${pan} .zopt[data-l="B"]`,0,true);ok('after a refresh, a control works on the second click too',await ev(()=>document.querySelector('.zpan .zopt.on').dataset.l==='B'));
  await shut();

  // ---------- Status
  await click('[data-a="tab"][data-k="s"]');await click('#zt-grid');
  ok('Status: nine areas by Prep · Day 1–5 · Wrap, Physical Production first',await ev(()=>document.querySelectorAll('.zrg .gq-ar').length===9&&document.querySelectorAll('.zrg .gq-ch').length===8&&/Physical Production/i.test(document.querySelector('.zstage').textContent)));
  ok('the Day 5 Hard stop is red on the grid, Budget blocked/attention in Prep',await ev(()=>[...document.querySelectorAll('.zcell.block')].some(c=>/Day 5 is 12 hr 50 min/i.test(c.textContent))&&!!document.querySelector('.zcell.risk')));
  const c5=await ev(()=>[...document.querySelectorAll('.zcell.block')].find(c=>/Day 5 is 12 hr 50 min/i.test(c.textContent)).dataset.id);const C5=`.zcell[data-id="${c5}"]`;
  ok('no sideways scroll on Status',!(await side()));await shot('s01-status');
  await click(C5);ok('a cell opens in the side panel with its decision',await ev(()=>/Schedule & Shots\s*Day 5/i.test(document.querySelector('.zpan .gq-hd1').textContent)&&/Blocked/i.test(document.querySelector('.zpan').textContent)&&!!document.querySelector('.zpan [data-a="dec"]')));
  if(!phone){await click(C5);ok('the same cell again closes it',!(await has(pan)));await click(C5)}
  for(const r of [1,2]){await click(pan+' [data-a="dec"]',0,true);ok('its decision opens on Decide in one click '+r,await ev(()=>document.querySelector('.ztabs button.on').dataset.k==='d'&&!!document.querySelector('.zpan .zopt')&&/Day 5 is/i.test(document.querySelector('.zpan h2').textContent)));await click('[data-a="tab"][data-k="s"]');ok('Status still has the cell open '+r,await ev(()=>!!document.querySelector('.zpan [data-a="dec"]')))}
  await click(pan+' [data-a="gotool"]',0,true);await w(1500);ok('Open the tool › goes to the Schedule',await ev(()=>GroveBoard.tool()==='sched'));await ev(()=>GroveShell.tool('hat'));await w(1800);ok('back in Producer Hat on Status',await ev(()=>page==='The Squeeze'&&document.querySelector('.ztabs button.on').dataset.k==='s'));
  if(await has(pan))await shut();
  await click('.zcell.open');ok('an open cell shows what’s here and its tool',await ev(()=>/Elements Here|Open Call|Open Cast|Open /i.test(document.querySelector('.zpan').textContent)&&!!document.querySelector('.zpan [data-a="gotool"]')));await shut();
  for(const k of ['ms','days','ms','days']){await click(`[data-a="gm"][data-k="${k}"]`);ok('switch → '+(k==='ms'?'Prep Milestones':'Shoot Days'),await ev(k=>document.querySelector('#zgm button.on').dataset.k===k&&(k==='ms'?!!document.querySelector('.zrg .zms'):!document.querySelector('.zrg .zms')),k));if(k==='ms'&&!(await ev(()=>window.__ms))){await ev(()=>{window.__ms=1});ok('milestones in date order, past ones dark with ✓ and a date, Pre-Production first',await ev(()=>{const d=[...document.querySelectorAll('.zrg .zms')].map(x=>x.textContent);return d.length>=4&&d.some(x=>/✓/i.test(x))&&/Pre-Production/i.test(document.querySelector('.zstage').textContent)}));await shot('s02-milestones');
      await click('.zcell:is(.open,.risk,.block)');ok('a milestone cell opens',await has(pan+' .zpb'));await shut()}}
  await click('#zt-risks');ok('Risks read the budget’s own, with Held',await ev(()=>document.querySelectorAll('.zrisk tbody tr').length>=3&&/Held/i.test(document.querySelector('.zrisk thead').textContent)));
  const rid=await ev(()=>document.querySelector('.zrisk [data-a="rkch"]').dataset.id);
  await pick(`.zrisk [data-a="rkch"][data-id="${rid}"]`,'HIGH');ok('chance → Likely: Base goes into the budget as an Allow',await ev(id=>/Base in the budget as an Allow/i.test(document.querySelector(`.zrisk [data-a="rkch"][data-id="${id}"]`).closest('tr').textContent),rid));
  await w(1500);await pick(`.zrisk [data-a="rkch"][data-id="${rid}"]`,'MED');await w(1500);ok('chance → Possible: High on the contingency log',await ev(id=>/High on the contingency log/i.test(document.querySelector(`.zrisk [data-a="rkch"][data-id="${id}"]`).closest('tr').textContent),rid));
  await type(`.zrisk [data-a="rk"][data-id="${rid}"][data-f="hi"]`,'250');await type(`.zrisk [data-a="rk"][data-id="${rid}"][data-f="lo"]`,'0');await type(`.zrisk [data-a="rk"][data-id="${rid}"][data-f="m"]`,'Swap Day 4 and Day 5');
  s=await SQ();ok('Low / High / mitigation typed here are kept',await ev(id=>{const r=GroveBB.BB().risks.find(z=>z.id===id);return !!r&&r.hi===250&&r.lo===0&&/Swap/i.test(r.m)},rid));
  await type(`.zrisk [data-a="rk"][data-id="${rid}"][data-f="hi"]`,'300');ok('typed again',await ev(id=>GroveBB.BB().risks.find(z=>z.id===id).hi===300,rid));
  await click('[data-a="tab"][data-k="d"]');await click('.zrv[data-id="cont"]');ok('the Possible risk’s High is set aside in the reserves at once',await ev(()=>/set aside for possible risks/i.test(document.querySelector('.zpan').textContent)));await shut();await click('[data-a="tab"][data-k="s"]');
  for(const id of ['risks','loose','gaps','due','rev','plans']){if(!(await has('#zt-'+id)))continue;for(const r of [1,2]){await click('#zt-'+id);ok(id+' tab opens '+r,await ev(id=>!!document.querySelector('#zc-'+id)&&document.querySelector('#zt-'+id).getAttribute('aria-selected')==='true',id))}}
  await click('#zt-gaps');
  for(const r of [1,2]){await click('#zc-gaps [data-a="ref"]');ok('Plan B Gaps → Reference '+r,(await has(pan+' [data-a="brief"]'))===(r===1||phone));if(phone&&await has(pan))await click(pan+' .zbk',0,true)}
  if(await has(pan))await shut();
  await click('#zt-grid');await reload();ok('refresh on Status: stays on Status with the switch as set',await ev(()=>page==='The Squeeze'&&document.querySelector('.ztabs button.on').dataset.k==='s'&&document.querySelector('#zgm button.on').dataset.k==='days'));
  await click(C5);await shut();await click(C5);ok('after a refresh the grid opens twice',await has(pan+' [data-a="dec"]'));await shut();

  // ---------- Decision Log
  await nav('Decision Log');s=await SQ();
  ok('Decision Log: her decisions and the Brief’s own log, merged',await ev(()=>document.querySelectorAll('.zle').length>=6&&/Sc 12 weight/i.test(document.querySelector('#zloglist').textContent)&&/Day 5 is 12 hr 50 min/i.test(document.querySelector('#zloglist').textContent)));
  ok('full name in the log, never initials in text',await ev(()=>!document.querySelector('#zloglist').innerText.split('\n').some(l=>/\bAD\b/.test(l)&&l.trim()!=='AD')));
  for(const f of ['You','Joint','Theirs','Overrides','Snoozed','All','Overrides','All']){await click(`.zchips [data-a="lf"][data-k="${f}"]`);ok('filter '+f,await ev(f=>document.querySelector('.zchips .zchip.on').dataset.k===f,f))}
  await click('.zchips [data-a="lf"][data-k="Overrides"]');ok('Overrides shows the one override',await ev(()=>document.querySelectorAll('.zle').length===1&&!!document.querySelector('.zle .zovr')));
  await click('.zle .zleh');ok('an entry opens: who decided, why, both positions, what it relied on then',await ev(()=>{const t=document.querySelector('.zlx').textContent;return /Who decided/i.test(t)&&/Override:/i.test(t)&&/Relied on, as it was then/i.test(t)&&document.querySelectorAll('.zlpos span').length===2}));await shot('l01-log');
  await click('.zle .zleh');ok('and closes on the second click',!(await has('.zlx')));
  await click('.zchips [data-a="lf"][data-k="All"]');
  await page.locator('.zsrch').fill('marisol');await w(700);ok('search filters as it’s typed and keeps the cursor',await ev(()=>document.querySelectorAll('.zle').length>=1&&[...document.querySelectorAll('.zle')].every(x=>/marisol/i.test(x.textContent))&&document.activeElement===document.querySelector('.zsrch')));
  await page.locator('.zsrch').fill('');await w(700);ok('cleared: everything back',await ev(()=>document.querySelectorAll('.zle').length>=6));
  await click('.zle:has-text("Day 5 is 12 hr 50 min") .zleh');for(const r of [1,2]){await click('.zlx [data-a="open"]');ok('Open the decision › in the side panel '+r,(await has(pan+' .zopt'))===(r===1||phone));if(phone&&await has(pan))await click(pan+' .zbk',0,true)}
  if(!(await has(pan)))await click('.zlx [data-a="open"]');
  await click(`${pan} .zopt[data-l="A"]`,0,true);await pick(pan+' [data-a="posv"]','A');await click(pan+' [data-a="go"]',0,true);ok('decide from the log’s panel: it lands at the top of the log',await ev(()=>/A · Move sc/i.test(document.querySelector('.zle').textContent)));
  await click(pan+' [data-a="reo"]',0,true);ok('Reopen on the latest entry, logged',await ev(()=>/Reopened/i.test(document.querySelector('.zle').textContent)));
  if(await has(pan))await shut();
  ok('no sideways scroll on the log',!(await side()));
  await leave();await nav('Decision Log');await reload();ok('refresh on the Decision Log: stays there',await ev(()=>page==='Decision Log'&&document.querySelectorAll('.zle').length>=6));
  await click('.zle .zleh');await click('.zle .zleh');await click('.zle .zleh');ok('after a refresh an entry opens, closes, opens',await has('.zlx'));

  // ---------- the header button marks itself when a change in another tool makes a new item
  if(!phone){await ev(()=>GroveShell.tool('sched'));await w(1500);
    await ev(()=>{const h=GroveBoard.handle();if(h.get('live~4'))h.remove('live~4');const B=BOARD['4'];const k=B.findIndex(x=>x.t==='WRAP');B.splice(k,0,{t:'MOVE',label:'COMPANY MOVE: Farmhouse → Orchard',ovr:460});render()});await w(1200);
    ok('a change that makes Day 4 run long marks the header button',await ev(()=>document.querySelector('.gstg .hat').classList.contains('mark')));
    await click('.gstg .hat');ok('clicking it opens that one item',await ev(()=>page==='The Squeeze'&&/Day 4 is/i.test(document.querySelector('.zpan h2').textContent)&&!document.querySelector('.gstg .hat').classList.contains('mark')));
    await shot('d08-marked');await shut();
    await ev(()=>GroveShell.tool('sched'));await w(1200);await ev(()=>{BOARD['4']=BOARD['4'].filter(x=>!(x.t==='MOVE'&&x.ovr===460));render()});await w(1000);await ev(()=>GroveShell.tool('hat'));await w(1800);
    ok('fixed in the Schedule: the item is gone, nothing left behind',!(await SQ()).D.some(d=>d.id==='len:4'))}
  // ================= PART 2B: the five catches, the calculated floor, the Stuck item =================
  await nav('The Squeeze');await click('[data-a="tab"][data-k="d"]');if(await has(pan))await shut();
  // B · the floor
  let ct=(await ev(()=>GroveHat.squeeze().cont));
  ok('floor: calculated; Left After Risks = Free Contingency − floor − set aside, never negative',ct.floor>0&&ct.floor<=ct.free&&ct.left===Math.max(0,Math.floor(ct.free-ct.floor-ct.held))&&ct.free===await ev(()=>GroveBBCost.free().free));
  await click('.zrv[data-id="cont"]');
  ok('reserves strip shows free / set aside / floor',await ev(()=>{const t=document.querySelector('.zpan .gq-key').textContent;return /left after risks/i.test(t)&&/set aside/i.test(t)&&/floor/i.test(t)}));
  ok('it says when the floor is likely out of date and why, in amber',await ev(()=>{const x=document.querySelector('.zstale');return !!x&&/Floor may be high.*not in Expenses yet/i.test(x.textContent)&&getComputedStyle(x).backgroundColor!=='rgba(0, 0, 0, 0)'}));await shot('b01-floor');
  for(const r of [1,2]){await click(pan+' [data-a="goexp"]',0,true);await w(1800);ok('Open Expenses › goes to Expenses '+r,await ev(()=>GroveBoard.tool()==='budget'&&/Ledger/i.test(document.body.innerText)));await ev(()=>GroveShell.tool('hat'));await w(1800);if(!(await has('.zstale')))await click('.zrv[data-id="cont"]')}
  const acc=await ev(()=>{const X=GroveBB.calc();const A=GroveBBX.actual();return Object.keys(X.acc).find(a=>X.acc[a].t>50&&!A[a])});
  await ev(a=>{GroveBB.mutBB(b=>{b.rng=Object.assign({},b.rng||{});b.rng[a]={hi:GroveBB.calc().acc[a].t+300}},1)},acc);await w(700);let ct2=await ev(()=>GroveHat.squeeze().cont);
  ok('a typed High in Ranges & Risk raises the floor, never lowers it',ct2.floor>ct.floor||ct2.floor===Math.min(ct2.free,ct2.floor)&&ct2.left===0);
  await ev(a=>{GroveBB.mutBB(b=>{b.rng[a]={hi:1}},1)},acc);await w(700);ok('a High below the estimate doesn’t lower it',(await ev(()=>GroveHat.squeeze().cont)).floor===ct.floor);
  await ev(a=>{GroveBB.mutBB(b=>{delete b.rng[a]},1)},acc);await w(500);
  const vp0=await ev(()=>(document.querySelector('.zstale')||{}).textContent||'');await ev(()=>{GroveBBX.mutX(x=>{x.vp.push({id:'tvp',ven:'Test vendor',acct:'',due:'2026-01-02',kind:'DUE',amt:50,terms:''})},1)});await w(500);await ev(()=>render());await w(500);
  ok('a payment past its due date and unpaid is one of the reasons',await ev(()=>/payments? past due and not marked paid/i.test(document.querySelector('.zstale').textContent))&&vp0!==await ev(()=>document.querySelector('.zstale').textContent));
  await ev(()=>{GroveBBX.mutX(x=>{x.vp=x.vp.filter(v=>v.id!=='tvp')},1)});await w(400);
  await shut();await openD('cap');ok('Cover offers from contingency only what is above the floor',await ev(()=>{const c=GroveHat.squeeze().cont;const has=!!document.querySelector('.zpan [data-k="cont"]');return c.left>0?has:!has}));await shut();
  // A1 + A5 · one of a kind, decide-by from the Need's own dates
  await ev(tm=>{const h=GroveBoard.handle();h.put('nd~t1',{t:'nd',ar:'needs',w:['needs'],d:{n:'Orchard ledger',q:1,dept:'Props',src:'buy',st:1,sc:'14',by:tm,at:Date.now()}});const lo=BOARD['5'].filter(r=>r.t==='STRIP').map(r=>String(r.sc)).find(sc=>((h.get('phb').d.sw[sc]||{}).w||0)<4)||'8';h.put('nd~t2',{t:'nd',ar:'needs',w:['needs'],d:{n:'Cider jug',q:1,dept:'Props',src:'buy',st:1,sc:lo,at:Date.now()}});
    const r=h.get('phb');const d=JSON.parse(JSON.stringify(r.d));d.el.find(x=>x.id==='e_ledg').nd=['nd~t1'];d.el.push({id:'e_jug',n:'Cider jug',home:'PROPS',tier:'Flex',imp:2,srv:{sc:[lo],day:[],el:[]},req:[],pb:{k:''},cw:'',nd:['nd~t2'],at:Date.now()});h.put('phb',Object.assign({},r,{d}));render()},tm);await w(900);s=await SQ();
  const one=await ev(()=>{const d=GroveHat.squeeze().decisions.find(d=>d.id==='one:nd~t1');return d&&{k:d.k,n:d.opts.length,by:new Date(d.by).toDateString(),els:d.els}});
  ok('one of a kind: weight 5 scene → a Trade-off on its Brief element',!!one&&one.k==='knot'&&one.n===3&&one.els[0]==='e_ledg');
  ok('its decide-by is the Need’s “get it by” date, not the day’s crew call',!!one&&one.by===new Date(tm+'T12:00').toDateString());
  ok('one of a kind: weight 2 scene → a Quick fix (a Trade-off once under 24 hours are left, Dec 15 A9)',s.Q.concat(s.D).some(q=>q.id==='one:nd~t2'&&/one of a kind/i.test(q.t)));
  await ev(()=>{const h=GroveBoard.handle();const r=h.get('nd~t2');h.put('nd~t2',Object.assign({},r,{d:Object.assign({},r.d,{q:2})}));render()});await w(700);ok('a quantity of 2 is not one of a kind',!(await SQ()).Q.some(q=>q.id==='one:nd~t2'));
  await ev(()=>{const h=GroveBoard.handle();const r=h.get('phb');const d=JSON.parse(JSON.stringify(r.d));d.el.find(x=>x.id==='e_ledg').pb={k:'less',v:'A second ledger aged by the art department'};h.put('phb',Object.assign({},r,{d}));render()});await w(700);ok('a Plan B in the Brief clears it',!(await SQ()).D.some(d=>d.id==='one:nd~t1'));
  // A2 + A3 · cards, drives, backup
  // pinned clock (her answer H, Dec 15): today at 10:00 AM only while The Squeeze is worked out, so the check passes at any hour; the sample is unchanged
  await w(600);const pinQ=await ev(()=>{const real=Date.now;const t=new Date();t.setHours(10,0,0,0);const off=t.getTime()-real.call(Date);Date.now=()=>real.call(Date)+off;try{const S_=GroveHat.squeeze();return S_.quick.concat(S_.decisions).map(q=>({id:q.id,t:q.t}))}catch(x){return null}finally{Date.now=real}});
  ok('cards: free to reuse against what a shoot day uses (clock pinned at 10:00 AM)',!!pinQ&&pinQ.some(q=>/^cards:/i.test(q.id)&&/cards? free/i.test(q.t)));
  ok('backup: an unbacked shot day is a Hard stop',s.D.filter(d=>/^bk:/i.test(d.id)).every(d=>d.k==='gate')&&s.D.some(d=>d.id==='bk:2'));
  await ev(()=>{GrovePost.set('copies','3')});await w(700);s=await SQ();ok('drives: copies wanted against drives named',s.Q.concat(s.D).some(q=>q.id==='drives'&&/needs 3 copies/i.test(q.t)));
  await ev(()=>{GrovePost.set('copies','')});await w(600);ok('no copies typed: no drives item',!(await SQ()).Q.some(q=>q.id==='drives'));
  await ev(()=>{const cols=GrovePost.drives();const ks=cols.length?cols.map(x=>x.k):['d1','d2'];GroveOnset.cardsAll().filter(c=>c.d==2&&c.kind==='cam').forEach(c=>ks.forEach(k=>{if(!(c.x||{})[k])GroveOnset.cardSet(2,c.cam,c.n,k)}))});await w(900);await ev(()=>render());await w(500);
  ok('every Day 2 card on every drive: Day 2’s Hard stop goes',!(await SQ()).D.some(d=>d.id==='bk:2'));
  // A4 · the NYU rule set's Verified tick
  const lv=await ev(()=>GroveSpecial.prodLevel());
  if(lv>1){await ev(lv=>{const h=GroveBoard.handle();const r=h.get('phb');const d=JSON.parse(JSON.stringify(r.d));d.el.push({id:'e_nyu',n:'Stay at NYU Level '+(lv-1),home:'PRODUCTION',tier:'Fixed',imp:null,src:'lim:nyu',srv:{sc:[],day:[],el:[]},req:[],pb:{k:''},cw:'',at:Date.now()});h.put('phb',Object.assign({},r,{d}));render()},lv);await w(1500);
    for(const r of [1,2]){await ev(()=>GroveSpecial.chVf(false));await w(600);ok('NYU not Verified: the level item says Can’t check '+r,/^Can’t check the NYU level/i.test(((await SQ()).D.find(d=>d.id==='nyu')||{}).t||''));
      await ev(()=>GroveSpecial.chVf(true));await w(600);ok('Verified ticked: it states the level '+r,/^The production is at NYU Level/i.test(((await SQ()).D.find(d=>d.id==='nyu')||{}).t||''))}
    await ev(()=>GroveSpecial.chVf(false));await w(400)}
  // D · the Stuck item, raised by The Grove
  const lk=await ev(()=>{const h=GroveBoard.handle();const lk=Object.keys(LOCS).find(k=>Object.keys(S).some(sc=>S[sc].loc===k&&Object.values(BOARD).some(B=>B.some(r=>r.t==='STRIP'&&String(r.sc)===sc))));LOCS[lk].stage='Scouting';
    const sets=new Set(Object.keys(S).filter(sc=>S[sc].loc===lk).map(sc=>String(S[sc].set||'').trim()));h.all().filter(r=>r.id.startsWith('scand~')&&(r.d.sets||[]).some(st=>sets.has(String(st).trim()))).forEach(r=>h.put(r.id,Object.assign({},r,{d:Object.assign({},r.d,{stage:'Seen'})})));
    const r=h.get('phb');const d=JSON.parse(JSON.stringify(r.d));const t=new Date();t.setDate(t.getDate()+3);d.locks.loc=`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;h.put('phb',Object.assign({},r,{d}));render();return lk});await w(900);
  const sid='stuck:loc:'+lk;s=await SQ();const sk=s.D.find(d=>d.id===sid);
  ok('Stuck: the Location lock is close and a place has nothing On Hold',!!sk&&sk.k==='knot'&&/Location lock/i.test(sk.t)&&sk.opts.length>=2);
  if(await has('.zcol#zc-later:not([open])')&&!(await has(`.zdc[data-id="${sid}"]`)))await click('#zc-later summary');
  await openD(sid);ok('its panel asks what’s blocking and her own decide-by, and has no leads list',await ev(()=>!!document.querySelector('.zpan [data-a="stkb"]')&&!!document.querySelector('.zpan [data-a="stkd"]')&&!/chasing/i.test(document.querySelector('.zpan').textContent)&&/It holds up/i.test(document.querySelector('.zpan').textContent)));
  ok('“lock what’s ready and carry it with its own date” is offered',await ev(()=>/Lock what’s ready and carry/i.test(document.querySelector('.zpan').textContent)));
  for(const r of [1,2]){await pick('.zpan [data-a="stkb"]','cost');ok('blocked by cost: spending is offered '+r,await ev(()=>/Spend more on it/i.test(document.querySelector('.zpan').textContent)));
    await pick('.zpan [data-a="stkb"]','none');ok('any other block: spending is not offered '+r,await ev(()=>!/Spend more on it/i.test(document.querySelector('.zpan').textContent)))}
  await page.locator('.zpan [data-a="stkd"]').fill(tm);await page.locator('.zpan [data-a="stkd"]').dispatchEvent('change');await w(600);
  ok('her decide-by date is the item’s decide-by',await ev(([sid,tm])=>new Date(GroveHat.squeeze().decisions.find(d=>d.id===sid).by).toDateString()===new Date(tm+'T12:00').toDateString(),[sid,tm]));await shot('b02-stuck');
  await shut();
  // the Stuck item from the Check-In question
  await ev(()=>GroveHat.ciPin('p29'));await w(400);await page.locator('.zci',{hasText:'searching for something'}).locator('[data-ans="y"]').click();await w(500);
  ok('the Check-In’s “searching for something” row asks what’s blocking',await ev(()=>!!document.querySelector('.zcir select[data-f="b"]')&&!!document.querySelector('.zcir input[type=date]')&&/Add as a Stuck item/i.test(document.querySelector('.zcir [data-a="ciadd"]').textContent)));
  await page.locator('.zcir [data-a="cix"]').fill('A pickup truck for sc 3');await pick('.zcir select[data-f="b"]','days');await click('.zcir [data-a="ciadd"]');s=await SQ();const ms=s.D.find(d=>/pickup truck/i.test(d.t));
  ok('it becomes a Stuck item with the block she picked',!!ms&&s.rec.stk[ms.id].b==='days'&&ms.opts.length>=2);
  await reload();s=await SQ();ok('refresh: Check-In answers, what they became and the Stuck item are kept',s.rec.cx.length===3&&s.D.some(d=>/pickup truck/i.test(d.t))&&s.D.some(d=>/focus buzzed/i.test(d.t))&&!!s.rec.ci['s1@3']);
  ok('answered questions are not asked again after a refresh',await ev(()=>![...document.querySelectorAll('.zci b')].some(b=>/needs a reshoot|technical problem with Day 3/i.test(b.textContent))));
  await leave();ok('leave the tool and come back: Check-In still two at a time',await ev(()=>document.querySelectorAll('.zci .yn').length===2));
  for(const r of [1,2]){await click('.zci [data-ans="y"]');ok('after re-entering, Yes still opens the row '+r,await has('.zcir'));await click('.zcir [data-a="cino"]')}
  await nav('The Squeeze');await click('[data-a="tab"][data-k="d"]');await shot('d09-final');
  ok('no sideways scroll at the end',!(await side()));
  ok('no page errors',!errs.length);
};
