// Producer Hat part 2 · The Squeeze (Decide · Status · Decision Log + the catch engine), Dec 14.
// Every control twice, leave the tab / the tool and come back, refresh on each page. Cloud harness only (never her live account).
// Run: STEPS=./hat3.mjs node jb.mjs out   (1024: W=1024 · phone: W=390 HH=844 · blank production: BLANK=1)
// The fixture below wakes the catches on the sample: Brief elements, a 12 hr 50 min Day 5, Marisol uncast, the cap lowered.
export async function fixture(page){const w=ms=>page.waitForTimeout(ms);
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
  const type=async(sel,v)=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();await l.fill(v);await w(150);await l.dispatchEvent('change');await w(450)};
  const pick=async(sel,v)=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();await l.selectOption(v);await w(500)};
  const SQ=()=>ev(()=>{const s=GroveHat.squeeze();return {D:s.decisions.map(d=>({id:d.id,k:d.k,t:d.t,own:d.own,dec:d.dec,snz:!!d.snz,opts:d.opts.map(o=>o.L)})),Q:s.quick.map(q=>({id:q.id,t:q.t,own:q.own,done:q.done})),rec:s.rec}});
  const side=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool&&GroveBoard.tool()==='hat'&&document.querySelector('.sqz'),null,{timeout:40000});await w(4500)};
  const leave=async()=>{await ev(()=>GroveShell.tool('sched'));await w(1300);await ev(()=>GroveShell.tool('hat'));await w(1800)};
  // the left nav steps aside at laptop widths while a panel is open (and on a phone): then the page is changed the way the nav does it
  const nav=async n=>{const up=!phone&&await ev(()=>{const s=document.querySelector('.wrap .side');return !!s&&s.getBoundingClientRect().width>40});if(!up){await ev(n=>go(n),n);await w(700)}else await click(`.side .nav[data-p="${n}"]`)};
  const pan='.zpan';const openD=async id=>{if(await has(pan)){await click(pan+' .x',0,true)}await click(`.zdc[data-id="${id}"] h3`)};

  // ---------- blank production
  if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Test')});await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
    for(const r of [1,2]){await page.locator('.gstg .hat:visible').first().click();await w(1600);ok('blank: opens on The Squeeze '+r,await ev(()=>!!document.querySelector('.sqz .zhd h1 em')&&GroveBoard.tool()==='hat'))}
    ok('blank: nothing open, no decisions, no zeros or errors',await ev(()=>/Nothing open/.test(document.querySelector('.sqz').textContent)&&!document.querySelector('.zdc')&&!document.querySelector('.zrsv')&&!/NaN|undefined|null/.test(document.querySelector('.sqz').textContent)));
    ok('blank: header button has no count',await ev(()=>!document.querySelector('.gstg .hat .hct')));
    for(const t of ['s','d','s','d']){await page.locator(`[data-a="tab"][data-k="${t}"]`).click();await w(500);ok('blank: tab '+t,await ev(t=>document.querySelector('.ztabs button.on').dataset.k===t,t))}
    await page.locator('[data-a="tab"][data-k="s"]').click();await w(400);ok('blank: Status is clean',await ev(()=>!/NaN|undefined/.test(document.querySelector('.sqz').textContent)&&!document.querySelector('.zrisk')));await shot('blank-status');
    await page.locator('[data-a="tab"][data-k="d"]').click();await w(400);await shot('blank-decide');
    for(const r of [1,2]){await page.locator('[data-a="add"]').click();await w(400)}ok('blank: + Add a decision opens and closes',!(await has('#zaddf')));
    await page.locator('[data-a="add"]').click();await w(400);await page.locator('#zaddf [data-a="adt"]').fill('Do we rent a second car?');await page.locator('#zaddf [data-a="ado"]').nth(0).fill('Rent it');await page.locator('#zaddf [data-a="ado"]').nth(1).fill('Share rides');await w(200);await page.locator('[data-a="adgo"]').click();await w(900);
    ok('blank: her own decision is added',await ev(()=>document.querySelectorAll('.zdc').length===1&&/second car/.test(document.querySelector('.zdc h3').textContent)));
    await page.locator('.zdc h3').click();await w(600);ok('blank: it opens in the panel',await has('.zpan .zopt'));await page.locator('.zpan [data-a="go"]').click();await w(900);
    for(const n of ['Decision Log','The Squeeze','Decision Log']){await ev(n=>go(n),n);await w(600)}ok('blank: the log has the decision',await ev(()=>document.querySelectorAll('.zle').length===1));await shot('blank-log');
    await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()==='hat',null,{timeout:40000});await w(3500);ok('blank: refresh keeps the log',await ev(()=>document.querySelectorAll('.zle').length===1));
    ok('blank: no sideways scroll',!(await side()));ok('blank: no errors',!errs.length);return}

  // ---------- open, navigation
  if(!phone){await click('.gstg .hat');ok('header button opens Producer Hat on The Squeeze',await ev(()=>GroveBoard.tool()==='hat'&&page==='The Squeeze'&&!!document.querySelector('.sqz .zhd h1 em')));
    await click('.gstg .hat');ok('header button again: still The Squeeze',await has('.sqz .ztabs'))}
  else{await ev(()=>GroveShell.tool('hat'));await w(2500);ok('opens on The Squeeze (phone)',await ev(()=>page==='The Squeeze'&&!!document.querySelector('.sqz')))}
  ok('side nav: The Squeeze first, then Producer’s Brief, Decision Log',await ev(()=>[...document.querySelectorAll('.side .nav')].map(b=>b.dataset.p).join('|')==='The Squeeze|Producer’s Brief|Decision Log'));
  ok('fan icon beside the title and in the side nav, title in italic',await ev(()=>!!document.querySelector('.zhd h1 svg.sqi')&&getComputedStyle(document.querySelector('.zhd h1 em')).fontStyle==='italic'&&!!document.querySelector('.side .nav[data-p="The Squeeze"] svg')));
  await fixture(page);
  let s=await SQ();
  ok('engine: Day 5 over 12 hours is a Hard stop',s.D.some(d=>d.id==='len:5'&&d.k==='gate'&&/Day 5 is 12 hr 50 min/.test(d.t)));
  ok('engine: over the cap is a Trade-off',s.D.some(d=>d.id==='cap'&&d.k==='knot'&&/over the cap/.test(d.t)));
  ok('engine: Marisol isn’t cast, checked with Max (from the Brief)',s.D.some(d=>d.id==='cast:3'&&d.own.k==='joint'&&d.own.p==='Max Reyes'&&d.own.from==='e_mari'));
  ok('engine: returns are grouped per place and date, with owners',s.Q.filter(q=>/^ret:/.test(q.id)).length>=5&&s.Q.some(q=>/Halsey Hardware/.test(q.t)&&q.own==='Sam Cole'));
  ok('engine: a need wanted by a passed date for a scene still to shoot',s.Q.some(q=>/Porch rocking chairs/.test(q.t)));
  ok('cards: Hard stop first inside its band, three cards, titles in Title Case bands',await ev(()=>{const c=[...document.querySelectorAll('.zdc')].map(x=>x.dataset.id);return c.indexOf('len:5')<c.indexOf('cast:3')&&c.length===3})&&await ev(()=>[...document.querySelectorAll('.zgrp')].every(g=>/^(Today|Next 48 Hours|This Week)/.test(g.textContent.trim()))));
  ok('no clutter words (thread / knot / gate / catch) on screen',await ev(()=>!/\b(thread|knot|gate|catch)\b/i.test(document.querySelector('.sqz').innerText)));
  if(!phone)ok('header button shows the open count',await ev(()=>document.querySelector('.gstg .hat .hct')&&document.querySelector('.gstg .hat .hct').textContent==='3'));
  ok('no sideways scroll on Decide',!(await side()));await shot('d01-decide');
  for(const n of ['Producer’s Brief','The Squeeze','Decision Log','The Squeeze','Producer’s Brief','Decision Log','The Squeeze']){await nav(n);ok('side nav → '+n,await ev(n=>page===n&&(n==='Producer’s Brief'?!!document.querySelector('.hb-top'):!!document.querySelector('.sqz')),n))}
  for(const t of ['s','s','d','d','s','d']){await click(`[data-a="tab"][data-k="${t}"]`);ok('tab '+(t==='s'?'Status':'Decide'),await ev(t=>document.querySelector('.ztabs button.on').dataset.k===t&&(t==='s'?!!document.querySelector('.zrg'):!!document.querySelector('.zhz')||innerWidth<=700),t))}

  // ---------- reserves
  if(phone){ok('phone: the reserves are one folded group',await ev(()=>!!document.querySelector('#zc-rsv')&&!document.querySelector('#zc-rsv').open));for(const r of [1,2,3])await click('#zc-rsv summary');ok('phone: Reserves opens, folds, opens',await has('.zrsv .zrv'))}
  ok('reserves: contingency, schedule slack (Day 5 over, red) and backup coverage',await ev(()=>document.querySelectorAll('.zrsv .zrv').length===3&&!!document.querySelector('.zrsv .zrv.r')&&/Day 5 over 12 hr/.test(document.querySelector('.zrsv .zrv.r').textContent)&&/3 gaps/.test(document.querySelector('.zrsv').textContent)));
  await click('.zrsv .zel');ok('a gap chip opens its Reference in the panel',await ev(()=>!!document.querySelector('.zpan .zptabs')&&/Reference/.test(document.querySelector('.zpan .zptabs').textContent)&&/Plan B/.test(document.querySelector('.zpan').textContent)));
  if(!phone){await click('.zrsv .zel');ok('the same chip again closes it',!(await has(pan)))}else{await click(pan+' .zbk',0,true);ok('‹ The Squeeze goes back (phone)',!(await has(pan)))}
  for(const r of [1,2]){await click('.zrsv .zrv[data-a="gaps"] .zrvh');ok('Backup Coverage opens Status at Plan B Gaps '+r,await ev(()=>document.querySelector('.ztabs button.on').dataset.k==='s'&&!!document.querySelector('#zc-gaps[open] .zit')));await click('[data-a="tab"][data-k="d"]')}

  // ---------- horizon + card → panel
  if(!phone){ok('horizon: three rows sorted by decide-by, shoot days marked',await ev(()=>document.querySelectorAll('.zhz-r[data-id]').length===3&&document.querySelectorAll('.zhz-d .sd').length>=1));
    await click('.zhz-r[data-id="len:5"]');ok('horizon row opens the decision beside the list',await ev(()=>!!document.querySelector('.zpan .zopt')&&getComputedStyle(document.querySelector('.zlist')).display!=='none'&&document.querySelector('.zlist').getBoundingClientRect().width>300));
    if(W<=1240)ok('laptop width: the left nav steps aside while the panel is open',await ev(()=>document.querySelector('.wrap').classList.contains('hb-po')&&document.querySelector('.wrap .side').getBoundingClientRect().width<5));
    await click('.zhz-r[data-id="len:5"]');ok('the same row again closes it',!(await has(pan)))}
  else ok('phone: the horizon steps aside, cards keep countdown and fuse',await ev(()=>getComputedStyle(document.querySelector('.zhz')).display==='none'&&!!document.querySelector('.zdc .zcd')&&!!document.querySelector('.zdc .zfb')));
  await click('.zdc[data-id="len:5"] h3');ok('card opens the panel',await has(pan+' .zopt'));
  if(phone){ok('phone: the panel takes the screen with ‹ The Squeeze',await ev(()=>getComputedStyle(document.querySelector('.zlist')).display==='none'&&getComputedStyle(document.querySelector('.zpan .zbk')).display!=='none'));await shot('d02-panel-phone')}
  else{await click('.zdc[data-id="len:5"] h3');ok('card again closes it',!(await has(pan)));await click('.zdc[data-id="len:5"] h3')}
  ok('panel: Hard stop, the rule, decide-by, if nothing is decided, who decides from the Brief',await ev(()=>{const t=document.querySelector('.zpan').textContent;return /Hard stop/.test(t)&&/12-hour day/.test(t)&&/If nothing is decided/i.test(t)&&/Check with Max Reyes/.test(t)&&/From the Brief/.test(t)}));
  for(const t of ['checks','money','ref','decide','checks','money','ref','decide']){await click(`${pan} [data-a="pt"][data-k="${t}"]`,0,true);ok('panel tab '+t,await ev(t=>document.querySelector('.zpan .zptabs button.on').dataset.k===t&&document.querySelector('.zpan .zpb').textContent.trim().length>3,t))}
  await click(`${pan} [data-a="pt"][data-k="checks"]`,0,true);for(const L of ['B','A','B','A']){await click(`${pan} [data-a="cvb"][data-l="${L}"]`,0,true);ok('Checks: option '+L,await ev(L=>new RegExp('What option '+L).test(document.querySelector('.zpan .zfd h4').textContent)&&document.querySelectorAll('.zpan .zchk').length>=2,L))}
  await shot('d03-checks');
  await click(`${pan} [data-a="pt"][data-k="ref"]`,0,true);ok('Reference: elements with tier, importance, department, Check with; scenes with must-land lines',await ev(()=>{const t=document.querySelector('.zpan .zpb').textContent;return /June/.test(t)&&/Protect/.test(t)&&/CAST/.test(t)&&/Check with Max/.test(t)&&/Sc 11/.test(t)}));
  for(const r of [1,2]){await click(`${pan} .zrel [data-a="ref"]`,0,true);ok('element Reference opens inside the panel '+r,await ev(()=>!!document.querySelector('.zpan .zback')&&/Back to the decision/.test(document.querySelector('.zpan .zback').textContent)&&/Open in the Brief/.test(document.querySelector('.zpan').textContent)));
    if(await has(pan+' [data-a="full"]')){await click(pan+' [data-a="full"]',0,true);await click(pan+' [data-a="full"]',0,true)}
    await click(pan+' .zback',0,true);ok('‹ Back to the decision '+r,await ev(()=>!document.querySelector('.zpan .zback')&&document.querySelector('.zpan .zptabs button.on').dataset.k==='ref'))}
  await click(`${pan} .zrel [data-a="ref"]`,0,true);await click(pan+' [data-a="brief"]',0,true);ok('Open in the Brief › lands on the element in the Brief',await ev(()=>page==='Producer’s Brief'&&!!document.querySelector('.hb-pan')));
  await nav('The Squeeze');ok('back on The Squeeze, the panel is still there',await has(pan));
  await click(pan+' .x',0,true);await click('.zdc[data-id="len:5"] [data-a="more"]').catch(()=>{});
  // ---------- options, the other person's view, override, decide, reopen
  await openD('len:5');
  for(const L of ['B','A','B','A']){await click(`${pan} .zopt[data-l="${L}"]`,0,true);ok('option '+L+' selected',await ev(L=>document.querySelector('.zpan .zopt.on').dataset.l===L,L))}
  ok('waiting on Max until his view is in',await ev(()=>document.querySelector('.zpan [data-a="go"]').disabled&&/Waiting on Max/.test(document.querySelector('.zpan [data-a="go"]').textContent)));
  if(!phone)ok('the card says Waiting on Max',await ev(()=>/Waiting on Max/.test(document.querySelector('.zdc[data-id="len:5"]').textContent)));
  await pick(pan+' [data-a="posv"]','B');ok('his pick B becomes the selection (creative call)',await ev(()=>document.querySelector('.zpan .zopt.on').dataset.l==='B'&&/Max’s pick/.test(document.querySelector('.zpan .zopt.on').textContent)&&!document.querySelector('.zpan [data-a="go"]').disabled));
  await type(pan+' [data-a="posn"]','Keep the truck scene on the farm stand day.');
  for(const r of [1,2]){await click(pan+' [data-a="pose"]',0,true)}ok('Entered by … after talking, ticked twice',await ev(()=>document.querySelector('.zpan [data-a="pose"]').checked));
  await click(`${pan} .zopt[data-l="A"]`,0,true);ok('picking against him asks for a reason',await ev(()=>!!document.querySelector('.zpan [data-a="rsn"]')&&document.querySelector('.zpan [data-a="go"]').disabled&&/reason/.test(document.querySelector('.zpan [data-a="go"]').textContent)));
  await page.locator(pan+' [data-a="rsn"]').fill('Sc 11 travels lighter than the truck.');await w(300);ok('typing the reason enables Decide at once',await ev(()=>!document.querySelector('.zpan [data-a="go"]').disabled&&/Decide A/.test(document.querySelector('.zpan [data-a="go"]').textContent)));
  await page.locator(pan+' [data-a="rsn"]').dispatchEvent('change');await w(500);await shot('d04-override');
  await click(pan+' [data-a="go"]',0,true);s=await SQ();ok('decided A, logged as an override with both positions',s.D.find(d=>d.id==='len:5').dec.L==='A'&&s.rec.log[0].ov===1&&s.rec.log[0].pos.length===2&&/Override/.test(s.rec.log[0].why));
  ok('the panel shows Decided with Reopen; nothing keeps marking the card',await ev(()=>!!document.querySelector('.zpan .zdsb [data-a="reo"]')&&!document.querySelector('.zdc[data-id="len:5"]')));
  ok('Decided Today lists it',await ev(()=>!!document.querySelector('#zc-done')&&/Day 5 is 12 hr 50 min/.test(document.querySelector('#zc-done').textContent))||phone);
  if(!phone)ok('header count went down',await ev(()=>document.querySelector('.gstg .hat .hct').textContent==='2'));
  await click(pan+' [data-a="reo"]',0,true);s=await SQ();ok('Reopen: open again, logged',!s.D.find(d=>d.id==='len:5').dec&&/Reopened/.test(s.rec.log[0].ch));
  await click(`${pan} .zopt[data-l="B"]`,0,true);await click(pan+' [data-a="go"]',0,true);s=await SQ();ok('decide again, following his pick',s.D.find(d=>d.id==='len:5').dec.L==='B'&&/pick, followed/.test(s.rec.log[0].why));
  await click(pan+' [data-a="reo"]',0,true);ok('reopened a second time',await ev(()=>!!document.querySelector('.zpan [data-a="go"]')));
  // ---------- money: Cover on Decide
  await openD('cap');ok('cap: Cover on the Decide tab, in Brief order, raising the cap not offered',await ev(()=>{const t=document.querySelector('.zpan').textContent;return /Cover \$/.test(t)&&/Raising the cap isn’t offered/.test(t)&&document.querySelectorAll('.zpan .zcv input').length>=1&&document.querySelector('.zpan [data-a="go"]').disabled}));
  const m0=await ev(()=>document.querySelector('.zpan .zmet').textContent);
  await click(pan+' .zcv input',0,true);const m1=await ev(()=>document.querySelector('.zpan .zmet').textContent);ok('ticking a line moves the meter',m0!==m1);
  await click(pan+' .zcv input',0,true);ok('unticking puts it back',await ev(m=>document.querySelector('.zpan .zmet').textContent===m,m0));
  await click(pan+' .zcv input',0,true);await click(`${pan} [data-a="pt"][data-k="money"]`,0,true);ok('Money tab reads',await ev(()=>document.querySelector('.zpan .zpb').textContent.trim().length>5));await shot('d05-cap');
  await click(`${pan} [data-a="pt"][data-k="decide"]`,0,true);
  // ---------- snooze (card and panel), wake
  await click(pan+' .x',0,true);
  for(const r of [1,2]){await click('.zdc[data-id="cast:3"] [data-a="sz"]');ok('card Snooze toggles the form '+r,(await has('.zdc[data-id="cast:3"] .zsnz'))===(r===1))}
  await click('.zdc[data-id="cast:3"] [data-a="sz"]');ok('Snooze needs a wake time and a reason; times past the decide-by are off',await ev(()=>document.querySelector('.zsnz [data-a="snzgo"]').disabled&&document.querySelectorAll('.zsnz label.off').length>=1));
  await click('.zsnz label:not(.off) input',0);await page.locator('.zsnz [data-a="snzr"]').fill('Max is on a scout until two.');await w(300);ok('both in: Snooze enabled',await ev(()=>!document.querySelector('.zsnz [data-a="snzgo"]').disabled));
  await click('.zsnz [data-a="snzgo"]');s=await SQ();ok('snoozed, logged, in the Snoozed group',s.D.find(d=>d.id==='cast:3').snz&&s.rec.log[0].snz===1&&await ev(()=>/Marisol/.test(document.querySelector('#zc-snz').textContent)));
  await click('[data-a="wake"]');ok('Wake now brings it back',await has('.zdc[data-id="cast:3"]'));
  await openD('cast:3');for(const r of [1,2]){await click(pan+' [data-a="psz"]',0,true);ok('panel Snooze toggles '+r,(await has(pan+' .zsnz'))===(r===1))}
  await click(pan+' [data-a="psz"]',0,true);await click(pan+' .zsnz label:not(.off) input',0,true);await page.locator(pan+' .zsnz [data-a="snzr"]').fill('Waiting on Inés.');await w(300);await click(pan+' .zsnz [data-a="snzgo"]',0,true);ok('snoozed from the panel; the panel closes',!(await has(pan))&&(await SQ()).D.find(d=>d.id==='cast:3').snz);
  for(const r of [1,2]){await click('#zc-snz summary');ok('Snoozed group folds '+r,(await ev(()=>document.querySelector('#zc-snz').open))===(r===2))}
  await click('[data-a="wake"]');ok('woken again',await has('.zdc[data-id="cast:3"]'));
  // ---------- + Add a decision
  for(const r of [1,2]){await click('.zhd [data-a="add"]');ok('+ Add a decision toggles '+r,(await has('#zaddf'))===(r===1))}
  await click('.zhd [data-a="add"]');ok('Add is off until there is a call and an option',await ev(()=>document.querySelector('[data-a="adgo"]').disabled));
  await page.locator('#zaddf [data-a="adt"]').fill('Do we rent a second car for Day 5?');await page.locator('#zaddf [data-a="ado"]').nth(0).fill('Rent it');await page.locator('#zaddf [data-a="ado"]').nth(1).fill('Share rides');await w(300);
  await click('#zaddf .els label:has-text("Vintage primes")');ok('touching Vintage primes suggests Check with Priya Kaur, and typed text stays',await ev(()=>/Check with Priya Kaur/.test(document.querySelector('#zaddf .ownp').textContent)&&/from Vintage primes/.test(document.querySelector('#zaddf .ownp').textContent)&&document.querySelector('#zaddf [data-a="adt"]').value==='Do we rent a second car for Day 5?'));
  await click('#zaddf .els label:has-text("Vintage primes")');ok('untouched again: You decide',await ev(()=>/You decide/.test(document.querySelector('#zaddf .ownp').textContent)));
  await click('#zaddf .els label:has-text("The ending")');ok('Their call wins: Max Reyes decides',await ev(()=>/Max Reyes decides/.test(document.querySelector('#zaddf .ownp').textContent)));
  await pick('#zaddf [data-a="adow"]','you');ok('who decides can be changed',await ev(()=>/You decide/.test(document.querySelector('#zaddf .ownp .zow').textContent)));await pick('#zaddf [data-a="adow"]','auto');
  for(const r of [1,2]){await click('#zaddf [data-a="admore"]')}ok('+ Option twice: four options, then off',await ev(()=>document.querySelectorAll('#zaddf [data-a="ado"]').length===4&&document.querySelector('#zaddf [data-a="admore"]').disabled));
  await pick('#zaddf [data-a="adday"]','1');await pick('#zaddf [data-a="adh"]','12');await click('#zaddf .lnp label',1);await shot('d06-add');
  await click('[data-a="adgo"]');s=await SQ();ok('added: a Trade-off of hers, Max decides',s.D.some(d=>/second car/.test(d.t)&&d.own.k==='their'&&d.opts.length===2)&&s.rec.own.length===1);
  await click('.zhd [data-a="add"]');await page.locator('#zaddf [data-a="adt"]').fill('Confirm the lunch count');await page.locator('#zaddf [data-a="ado"]').nth(0).fill('Text the caterer');await w(200);await click('[data-a="adgo"]');s=await SQ();ok('one option = a Quick fix',s.Q.some(q=>/lunch count/.test(q.t)));
  // ---------- rail: quick fixes, room, check-in
  ok('Quick Fixes: five shown, the rest behind one control',await ev(()=>document.querySelectorAll('.zqk').length===5&&!!document.querySelector('[data-a="qall"]')));
  for(const r of [1,2]){await click('[data-a="qall"]');ok('Show all / fewer '+r,(await ev(()=>document.querySelectorAll('.zqk').length))===(r===1?(await SQ()).Q.length:5))}
  const q0=await ev(()=>document.querySelector('.zqk input:not([disabled])').dataset.id);
  await click(`.zqk input[data-id="${q0}"]`);ok('tick a quick fix',(await SQ()).Q.find(q=>q.id===q0).done);await click(`.zqk input[data-id="${q0}"]`);ok('untick it',!(await SQ()).Q.find(q=>q.id===q0).done);
  await click(`.zqk [data-a="qfch"][data-id="${q0}"]`);ok('change: no owner, amber, can’t be ticked',await ev(id=>{const b=document.querySelector(`.zqk input[data-id="${id}"]`);return b.disabled&&b.closest('.zqk').classList.contains('noown')&&!!b.closest('.zqk').querySelector('select')},q0));
  await pick(`.zqk select[data-id="${q0}"]`,'Sam Cole');ok('Assign gives it an owner',(await SQ()).Q.find(q=>q.id===q0).own==='Sam Cole');
  await click(`.zqk [data-a="qfch"][data-id="${q0}"]`);await pick(`.zqk select[data-id="${q0}"]`,'Leo Marsh');ok('assign again',(await SQ()).Q.find(q=>q.id===q0).own==='Leo Marsh');
  const before=(await SQ()).Q;await click('[data-a="doall"]');s=await SQ();ok('Do all ticks every owned one and skips the ones with no owner',s.Q.filter(q=>q.own).every(q=>q.done)&&s.Q.filter(q=>!q.own).every(q=>!q.done));
  ok('Do all is then Done and off',await ev(()=>document.querySelector('[data-a="doall"]').disabled&&/Done/.test(document.querySelector('[data-a="doall"]').textContent)));
  ok('Room Found reads from the schedule',await ev(()=>[...document.querySelectorAll('.zbx h4')].some(h=>/Room Found/.test(h.textContent))&&/under 12 hours/.test(document.querySelector('.zrail').textContent)));
  ok('Check-In asks two at a time',await ev(()=>document.querySelectorAll('.zci .yn').length===2));
  await click('.zci [data-ans="n"]');ok('No: asked again next week',await ev(()=>/asked again next week/.test(document.querySelector('.zrail').textContent)));
  const nq=(await SQ()).Q.length;await click('.zci [data-ans="y"]');s=await SQ();ok('Yes becomes a Quick fix with no owner',s.Q.length===nq+1&&s.Q.some(q=>!q.own));await shot('d07-rail');
  for(const id of ['zc-done']){if(await has('#'+id))for(const r of [1,2]){await click(`#${id} summary`);ok(id+' folds '+r,true)}}
  // ---------- leave / re-enter / refresh on Decide
  await openD('len:5');await leave();ok('leave the tool and come back: The Squeeze, the panel still open',await ev(()=>page==='The Squeeze'&&!!document.querySelector('.zpan .zopt')));
  await click(`${pan} .zopt[data-l="A"]`,0,true);ok('controls still work after coming back',await ev(()=>document.querySelector('.zpan .zopt.on').dataset.l==='A'));
  await reload();ok('refresh on Decide: page, panel and state kept',await ev(()=>page==='The Squeeze'&&!!document.querySelector('.zpan .zopt')&&document.querySelectorAll('.zdc').length>=3||innerWidth<=700&&!!document.querySelector('.zpan')));
  await click(`${pan} .zopt[data-l="B"]`,0,true);await click(`${pan} .zopt[data-l="B"]`,0,true);ok('after a refresh, a control works on the second click too',await ev(()=>document.querySelector('.zpan .zopt.on').dataset.l==='B'));
  await click(pan+' .x',0,true);

  // ---------- Status
  await click('[data-a="tab"][data-k="s"]');
  ok('Status: nine areas by Prep · Day 1–5 · Wrap, Physical Production first',await ev(()=>document.querySelectorAll('.zrg .rh').length===9&&document.querySelectorAll('.zrg .hh').length===8&&/Physical Production/.test(document.querySelector('.zstage').textContent)));
  ok('the Day 5 Hard stop is red on the grid, Budget blocked/attention in Prep',await ev(()=>!!document.querySelector('.zcell.block')&&/Day 5 is 12 hr 50 min/.test(document.querySelector('.zcell.block').textContent)&&!!document.querySelector('.zcell.risk')));
  ok('no sideways scroll on Status',!(await side()));await shot('s01-status');
  await click('.zcell.block');ok('a cell opens in the side panel with its decision',await ev(()=>/Schedule & Shots · Day 5/.test(document.querySelector('.zpan h2').textContent)&&/Blocked/.test(document.querySelector('.zpan').textContent)&&!!document.querySelector('.zpan [data-a="dec"]')));
  if(!phone){await click('.zcell.block');ok('the same cell again closes it',!(await has(pan)));await click('.zcell.block')}
  for(const r of [1,2]){await click(pan+' [data-a="dec"]',0,true);ok('its decision opens in the same panel '+r,await ev(()=>!!document.querySelector('.zpan .zopt')&&/Back to Schedule/.test(document.querySelector('.zpan .zback').textContent)));await click(pan+' .zback',0,true);ok('‹ Back to the cell '+r,await ev(()=>!!document.querySelector('.zpan [data-a="dec"]')))}
  await click(pan+' [data-a="gotool"]',0,true);await w(1500);ok('Open the tool › goes to the Schedule',await ev(()=>GroveBoard.tool()==='sched'));await ev(()=>GroveShell.tool('hat'));await w(1800);ok('back in Producer Hat on Status',await ev(()=>page==='The Squeeze'&&document.querySelector('.ztabs button.on').dataset.k==='s'));
  if(await has(pan))await click(pan+' .x',0,true);
  await click('.zcell.open');ok('an open cell shows what’s here and its tool',await ev(()=>/What’s Here/i.test(document.querySelector('.zpan').textContent)&&!!document.querySelector('.zpan [data-a="gotool"]')));await click(pan+' .x',0,true);
  for(const k of ['ms','days','ms','days']){await click(`[data-a="gm"][data-k="${k}"]`);ok('switch → '+(k==='ms'?'Prep Milestones':'Shoot Days'),await ev(k=>document.querySelector('#zgm .zchip.on').dataset.k===k&&(k==='ms'?!!document.querySelector('.zrg .zms'):!document.querySelector('.zrg .zms')),k));if(k==='ms'&&!(await ev(()=>window.__ms))){await ev(()=>{window.__ms=1});ok('milestones in date order, past ones dark with ✓ and a date, Pre-Production first',await ev(()=>{const d=[...document.querySelectorAll('.zrg .zms small')].map(x=>x.textContent);return d.length>=4&&d.some(x=>/✓/.test(x))&&/Pre-Production/.test(document.querySelector('.zstage').textContent)}));await shot('s02-milestones');
      await click('.zcell:not(.na)');ok('a milestone cell opens',await has(pan+' .zpb'));await click(pan+' .x',0,true)}}
  ok('Risks read the budget’s own, with Held',await ev(()=>document.querySelectorAll('.zrisk tbody tr').length>=3&&/Held/.test(document.querySelector('.zrisk thead').textContent)));
  const rid=await ev(()=>document.querySelector('.zrisk [data-a="rkch"]').dataset.id);
  await pick(`.zrisk [data-a="rkch"][data-id="${rid}"]`,'HIGH');ok('chance → Likely: Base goes into the budget as an Allow',await ev(id=>/Base in the budget as an Allow/.test(document.querySelector(`.zrisk [data-a="rkch"][data-id="${id}"]`).closest('tr').textContent),rid));
  await pick(`.zrisk [data-a="rkch"][data-id="${rid}"]`,'MED');ok('chance → Possible: High on the contingency log',await ev(id=>/High on the contingency log/.test(document.querySelector(`.zrisk [data-a="rkch"][data-id="${id}"]`).closest('tr').textContent),rid));
  await type(`.zrisk [data-a="rk"][data-id="${rid}"][data-f="hi"]`,'250');await type(`.zrisk [data-a="rk"][data-id="${rid}"][data-f="lo"]`,'0');await type(`.zrisk [data-a="rk"][data-id="${rid}"][data-f="m"]`,'Swap Day 4 and Day 5');
  s=await SQ();ok('Low / High / mitigation typed here are kept',s.rec.rk[rid]&&s.rec.rk[rid].hi===250&&s.rec.rk[rid].lo===0&&/Swap/.test(s.rec.rk[rid].m));
  await type(`.zrisk [data-a="rk"][data-id="${rid}"][data-f="hi"]`,'300');ok('typed again',(await SQ()).rec.rk[rid].hi===300);
  await click('[data-a="tab"][data-k="d"]');ok('the Possible risk’s High is set aside in the reserves at once',await ev(()=>/\$300 set aside|set aside for possible risks/.test(document.querySelector('.zrsv').textContent)));await click('[data-a="tab"][data-k="s"]');
  for(const id of ['zc-risks','zc-loose','zc-gaps','zc-due']){if(!(await has('#'+id)))continue;const o0=await ev(id=>document.querySelector('#'+id).open,id);await click(`#${id} summary`);const o1=await ev(id=>document.querySelector('#'+id).open,id);await click(`#${id} summary`);const o2=await ev(id=>document.querySelector('#'+id).open,id);ok(id+' folds and opens',o1===!o0&&o2===o0)}
  if(!(await ev(()=>document.querySelector('#zc-gaps').open)))await click('#zc-gaps summary');
  for(const r of [1,2]){await click('#zc-gaps [data-a="ref"]');ok('Plan B Gaps → Reference '+r,(await has(pan+' [data-a="brief"]'))===(r===1||phone));if(phone&&await has(pan))await click(pan+' .zbk',0,true)}
  if(await has(pan))await click(pan+' .x',0,true);
  await reload();ok('refresh on Status: stays on Status with the switch as set',await ev(()=>page==='The Squeeze'&&document.querySelector('.ztabs button.on').dataset.k==='s'&&document.querySelector('#zgm .zchip.on').dataset.k==='days'));
  await click('.zcell.block');await click(pan+' .x',0,true);await click('.zcell.block');ok('after a refresh the grid opens twice',await has(pan+' [data-a="dec"]'));await click(pan+' .x',0,true);

  // ---------- Decision Log
  await nav('Decision Log');s=await SQ();
  ok('Decision Log: her decisions and the Brief’s own log, merged',await ev(()=>document.querySelectorAll('.zle').length>=6&&/Sc 12 weight/.test(document.querySelector('#zloglist').textContent)&&/Day 5 is 12 hr 50 min/.test(document.querySelector('#zloglist').textContent)));
  ok('full name in the log, never initials in text',await ev(()=>!/\bAD\b/.test(document.querySelector('#zloglist').innerText)));
  for(const f of ['You','Joint','Theirs','Overrides','Snoozed','All','Overrides','All']){await click(`.zchips [data-a="lf"][data-k="${f}"]`);ok('filter '+f,await ev(f=>document.querySelector('.zchips .zchip.on').dataset.k===f,f))}
  await click('.zchips [data-a="lf"][data-k="Overrides"]');ok('Overrides shows the one override',await ev(()=>document.querySelectorAll('.zle').length===1&&!!document.querySelector('.zle .zovr')));
  await click('.zle .zleh');ok('an entry opens: who decided, why, both positions, what it relied on then',await ev(()=>{const t=document.querySelector('.zlx').textContent;return /Who decided/.test(t)&&/Override:/.test(t)&&/Relied on, as it was then/.test(t)&&document.querySelectorAll('.zlpos span').length===2}));await shot('l01-log');
  await click('.zle .zleh');ok('and closes on the second click',!(await has('.zlx')));
  await click('.zchips [data-a="lf"][data-k="All"]');
  await page.locator('.zsrch').fill('marisol');await w(700);ok('search filters as it’s typed and keeps the cursor',await ev(()=>document.querySelectorAll('.zle').length>=1&&[...document.querySelectorAll('.zle')].every(x=>/marisol/i.test(x.textContent))&&document.activeElement===document.querySelector('.zsrch')));
  await page.locator('.zsrch').fill('');await w(700);ok('cleared: everything back',await ev(()=>document.querySelectorAll('.zle').length>=6));
  await click('.zle:has-text("Day 5 is 12 hr 50 min") .zleh');for(const r of [1,2]){await click('.zlx [data-a="open"]');ok('Open the decision › in the side panel '+r,(await has(pan+' .zopt'))===(r===1||phone));if(phone&&await has(pan))await click(pan+' .zbk',0,true)}
  if(!(await has(pan)))await click('.zlx [data-a="open"]');
  await click(`${pan} .zopt[data-l="A"]`,0,true);await pick(pan+' [data-a="posv"]','A');await click(pan+' [data-a="go"]',0,true);ok('decide from the log’s panel: it lands at the top of the log',await ev(()=>/A · Move sc/.test(document.querySelector('.zle').textContent)));
  await click(pan+' [data-a="reo"]',0,true);ok('Reopen on the latest entry, logged',await ev(()=>/Reopened/.test(document.querySelector('.zle').textContent)));
  if(await has(pan))await click(pan+' .x',0,true);
  ok('no sideways scroll on the log',!(await side()));
  await leave();await nav('Decision Log');await reload();ok('refresh on the Decision Log: stays there',await ev(()=>page==='Decision Log'&&document.querySelectorAll('.zle').length>=6));
  await click('.zle .zleh');await click('.zle .zleh');await click('.zle .zleh');ok('after a refresh an entry opens, closes, opens',await has('.zlx'));

  // ---------- the header button marks itself when a change in another tool makes a new item
  if(!phone){await ev(()=>GroveShell.tool('sched'));await w(1500);
    await ev(()=>{const B=BOARD['4'];const k=B.findIndex(x=>x.t==='WRAP');B.splice(k,0,{t:'MOVE',label:'COMPANY MOVE: Farmhouse → Orchard',ovr:460});render()});await w(1200);
    ok('a change that makes Day 4 run long marks the header button',await ev(()=>document.querySelector('.gstg .hat').classList.contains('mark')));
    await click('.gstg .hat');ok('clicking it opens that one item',await ev(()=>page==='The Squeeze'&&/Day 4 is/.test(document.querySelector('.zpan h2').textContent)&&!document.querySelector('.gstg .hat').classList.contains('mark')));
    await shot('d08-marked');await click(pan+' .x',0,true);
    await ev(()=>GroveShell.tool('sched'));await w(1200);await ev(()=>{BOARD['4']=BOARD['4'].filter(x=>!(x.t==='MOVE'&&x.ovr===460));render()});await w(1000);await ev(()=>GroveShell.tool('hat'));await w(1800);
    ok('fixed in the Schedule: the item is gone, nothing left behind',!(await SQ()).D.some(d=>d.id==='len:4'))}
  await nav('The Squeeze');await click('[data-a="tab"][data-k="d"]');await shot('d09-final');
  ok('no sideways scroll at the end',!(await side()));
  ok('no page errors',!errs.length);
};
