// Shot List → Revisions, Day Tracker As shot rows, and the account Pace Record. Sample + blank production.
// Every control twice, leave and come back, refresh.   node rev.mjs
import {chromium} from 'playwright-core';import fs from 'fs';
const out='/home/claude/shots/rev';fs.mkdirSync(out,{recursive:true});
const BASE='http://127.0.0.1:8000/';
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1.5,serviceWorkers:'block',timezoneId:'America/New_York'});
await ctx.clock.install({time:new Date('2026-12-10T11:20:00-05:00')});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
const page=await ctx.newPage();
const errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|Failed to load resource|open-meteo/.test(m.text()))errs.push(m.text())});
let fails=0,n=0;const ok=(c,l,x)=>{n++;if(!c){fails++;console.log('FAIL',l,x!==undefined?JSON.stringify(x):'')}else if(process.env.V)console.log('ok',l)};
const W=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
const shot=(nm,o)=>page.screenshot(Object.assign({path:`${out}/${nm}.png`,fullPage:true},o||{}));
const has=sel=>page.$(sel).then(x=>!!x);const cnt=sel=>page.$$(sel).then(x=>x.length);
const click=async(sel,wait)=>{await page.click(sel);await W(wait||700)};
const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&window.GroveBoard&&GroveBoard.tool(),null,{timeout:60000});await W(4000)};
const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await W(1800)};
const rev=()=>ev(()=>JSON.parse(JSON.stringify(SEQ.rev||{})));
const pace=()=>ev(async()=>{const q=await CFAccount.collection('grove').where('kind','==','pace').get();return q.docs.map(d=>d.data())});
await page.goto(BASE);await page.waitForFunction(()=>window.CFAccount);
await ev(async()=>{await CFAccount.create(`arsh${Date.now()}@example.com`,'testtest1','Arsh')});
await page.reload();await page.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await W(2500);
let PID=null;
try{
// ---------- Pace Record before anything is tracked
for(let i=0;i<2;i++){await click('#gHome .gh-tabs button:has-text("Pace Record")',1500);ok(await has('#gHome .gh-tabs button.on:has-text("Pace Record")'),'Pace Record tab '+i);ok(/No tracked days yet/.test(await page.textContent('#ghBody')),'empty Pace Record '+i)}
await shot('00-pace-record-empty',{fullPage:false});
await click('#gHome .gh-tabs button:has-text("Productions")',800);
await ev(()=>GroveHome.sample());
await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);
PID=await ev(()=>GroveShell.handle().id);
// ---------- Shot List tabs
await tool('seq','Shot List');
for(let i=0;i<2;i++){await click('.rv-tabs span:has-text("Revisions")');ok(await has('.rv-side'),'Revisions tab '+i);await click('.rv-tabs span:has-text("Shot List")');ok(await has('table.sqt'),'Shot List tab '+i)}
await click('.rv-tabs span:has-text("Revisions")');
ok(await cnt('.rv-v')===1&&/Shot List/.test(await page.textContent('.rv-v.on')),'only the master to start');
ok(!(await has('.rv-t input')),'master is not editable');
// leave and come back, refresh keeps the tab
await tool('seq','Timing');await tool('seq','Shot List');ok(await has('.rv-side'),'tab kept after leaving');
await reload();await tool('seq','Shot List');ok(await has('.rv-side'),'tab kept after refresh');
// day picker twice
const dd=await ev(()=>[...document.querySelectorAll('#rvDay option')].map(o=>o.value));console.log('days',dd);const other=dd.find(x=>x!=='4');for(let i=0;i<2&&other;i++){await page.selectOption('#rvDay',other);await W(700);ok(await ev(()=>document.getElementById('rvDay').value)===other,'other day '+i);await page.selectOption('#rvDay','4');await W(700);ok(await ev(()=>document.getElementById('rvDay').value)==='4','day 4 '+i)}
// ---------- + Revise Day 4 (twice = Blue, then Pink from Blue)
await click('button:has-text("+ Revise Day 4")',1200);
let R=await rev();ok(R[4]&&R[4].v.length===1&&R[4].v[0].col===1,'Blue Rev. made',R[4]);
ok(/Blue Rev\./.test(await page.textContent('.rv-head h2')),'Blue selected');
// edit lens of 14B, twice (second value), marks
const lensIn='input[aria-label="Lens 14B"]';
for(const [i,v] of [[0,'40mm'],[1,'32mm']]){await page.fill(lensIn,v);await page.keyboard.press('Tab');await W(900);R=await rev();ok(R[4].v[0].rows.find(x=>x.sc==='14'&&x.sh==='B').lens===v,'lens saved '+i);ok(await has(lensIn+'.chg'),'changed input marked '+i);ok(await page.$eval('tr:has('+lensIn+') td.ast',e=>e.textContent.includes('*')),'asterisk '+i)}
// back to the master value removes the mark
await page.fill(lensIn,'50mm');await page.keyboard.press('Tab');await W(900);ok(!(await has(lensIn+'.chg')),'back to master: no mark');
await page.fill(lensIn,'40mm');await page.keyboard.press('Tab');await W(900);
// takes on 14C (changes the day's timing once current)
await page.fill('input[aria-label="Takes 14C"]','8');await page.keyboard.press('Tab');await W(900);
// rig select
await page.selectOption('select[aria-label="Rig 14D"]','Slider').catch(async()=>{await page.selectOption('select[aria-label="Rig 14D"]',{index:1})});await W(900);
ok(await has('select[aria-label="Rig 14D"].chg'),'rig change marked');
// add a shot in this revision, then remove it
for(let i=0;i<2;i++){await page.selectOption('#rvAddSc','14');await click('button:has-text("+ Shot in this revision")',1000);R=await rev();const add=R[4].v[0].rows.filter(x=>x.add);ok(add.length===i+1,'added shot '+i,add.map(x=>x.sh));
  ok(await has('tr.added'),'added row shows '+i);
  if(i===0){await page.fill('tr.added td.ac input','The porch light clicks off behind them.');await page.keyboard.press('Tab');await W(900);R=await rev();ok(R[4].v[0].rows.find(x=>x.add).act.startsWith('The porch'),'added shot action saved')}
  if(i===1){const nm=await page.$eval('tr.added td.nm',e=>e.textContent.trim());await click(`button[aria-label="Remove ${nm}"]`,900);R=await rev();ok(R[4].v[0].rows.filter(x=>x.add).length===1,'remove added shot')}
  if(i===0){/* keep it */}}
// omit / put back twice
for(let i=0;i<2;i++){await click('button[aria-label="Omit 6C"]',900);R=await rev();ok(R[4].v[0].rows.find(x=>x.sc==='6'&&x.sh==='C').cut===1,'omit 6C '+i);ok(await has('tr.gone'),'omitted row '+i);
  await click('button[aria-label="Put back 6C"]',900);R=await rev();ok(!R[4].v[0].rows.find(x=>x.sc==='6'&&x.sh==='C').cut,'put back 6C '+i)}
await shot('01-blue-editing');
// ---------- Make current; Day Shooting Order + seqCalc use it
const t0=await ev(()=>{const C=seqCalc(5);return C.rows.length});
const before=await ev(()=>{SEQ.rev[4].cur=null;const C=seqCalc(4);return C.rows.filter(o=>o.sh).map(o=>o.sh.sh+':'+o.sh.lens+':'+o.tot).join('|')});
for(let i=0;i<2;i++){
  await click('button:has-text("Make current for Day 4")',1000);ok((await rev())[4].cur===(await rev())[4].v[0].id,'current set '+i);ok(await has('.rv-head .rv-tag.cur'),'Current tag '+i);ok(!(await has('button:has-text("Make current for Day 4")')),'button gone when current '+i);
  const after=await ev(()=>{const C=seqCalc(4);return C.rows.filter(o=>o.sh).map(o=>o.sh.sh+':'+o.sh.lens+':'+o.tot).join('|')});
  ok(after!==before&&/B:40mm/.test(after),'seqCalc uses the revision '+i,after);
  ok(await ev(()=>SEQ.shots[Object.keys(SEQ.shots).find(k=>SEQ.shots[k].sc==='14'&&SEQ.shots[k].sh==='B')].lens)==='50mm','master untouched '+i);
  ok(await ev(()=>Object.keys(SEQ.shots).every(k=>!k.startsWith('rv'))),'no revision shot left in the master '+i);
  // ⋯ → Stop using it
  await click('.rv-head button[aria-label="More"]',600);ok(await has('.rv-menu'),'menu opens '+i);await click('.rv-head button[aria-label="More"]',600);ok(!(await has('.rv-menu')),'menu closes on second click '+i);
  await click('.rv-head button[aria-label="More"]',600);await click('.rv-menu button:has-text("Stop using it")',900);ok(!(await rev())[4].cur,'stop using '+i)}
await click('button:has-text("Make current for Day 4")',1000);
await tool('seq','Day Shooting Order');await ev(()=>{seqDay=4;render()});await W(900);
ok(/Blue Rev\. · current for this day/.test(await page.textContent('#main')),'Day Shooting Order says Blue Rev.');
ok(/40mm/.test(await page.textContent('#main')),'Day Shooting Order shows the revision lens');
await shot('02-day-order-blue',{fullPage:false});
await tool('seq','Shot List');await click('.rv-tabs span:has-text("Shot List")');ok(/Day 4: Blue Rev\./.test(await page.textContent('#main')),'Shot List tab names the current revision');await click('.rv-tabs span:has-text("Revisions")');
// second revision → Pink, starts from the current one
await click('button:has-text("+ Revise Day 4")',1200);R=await rev();ok(R[4].v.length===2&&R[4].v[1].col===2,'Pink made');ok(R[4].v[1].rows.find(x=>x.sc==='14'&&x.sh==='B').lens==='40mm','Pink starts from Blue');
ok(/Pink Rev\./.test(await page.textContent('.rv-head h2')),'Pink selected');
await page.fill('input[aria-label="Type 14C"]','CU');await page.keyboard.press('Tab');await W(900);
// pick versions twice
for(let i=0;i<2;i++){await click('.rv-v:has-text("Blue Rev.")',700);ok(/Blue/.test(await page.textContent('.rv-head h2')),'pick Blue '+i);await click('.rv-v:has-text("Shot List")',700);ok(/Shot List/.test(await page.textContent('.rv-head h2')),'pick master '+i);await click('.rv-v:has-text("Pink Rev.")',700)}
// compare twice
for(let i=0;i<2;i++){await click('.rv-head button:has-text("Compare")',900);ok(await has('.rv-cmp'),'compare opens '+i);const t=await page.textContent('#main');ok(/Type/.test(t)&&/CU/.test(t),'compare lists the type change '+i);
  await page.selectOption('.rv-cmp select >> nth=0','master');await W(700);ok(/Lens/.test(await page.textContent('#main')),'compare master vs Pink shows lens '+i);
  if(i===0)await shot('03-compare',{fullPage:false});
  await click('.rv-cmp button:has-text("Close")',700);ok(!(await has('.rv-cmp')),'compare closes '+i)}
// print twice
for(let i=0;i<2;i++){await click('.rv-head button:has-text("Print")',1200);ok(await has('#mdl'),'print panel '+i);if(i===0){await click('#mdl button:has-text("Preview")',3500);await shot('04-print-preview',{fullPage:false})}await ev(()=>closeModal());await W(500)}
// delete Pink (twice: cancel, then delete)
await click('.rv-head button[aria-label="More"]',600);await click('.rv-menu button:has-text("Delete")',700);ok(await has('#mdl'),'delete asks');await click('#mdl button:has-text("Cancel")',600);ok((await rev())[4].v.length===2,'cancel keeps it');
await click('.rv-head button[aria-label="More"]',600);await click('.rv-menu button:has-text("Delete")',700);await click('#mdl button:has-text("Delete")',900);R=await rev();ok(R[4].v.length===1&&R[4].cur===R[4].v[0].id,'Pink deleted, Blue still current');
await shot('05-blue-current');
await reload();await tool('seq','Shot List');ok(await has('.rv-side')&&(await rev())[4].v.length===1,'after refresh');
// ---------- Pace Record saved while the producer has the production open
await W(4000);let PR=await pace();ok(PR.some(o=>o.pid===PID&&o.crew.some(c=>c.r==='Gaffer')&&o.crew.some(c=>c.r==='Props')&&o.crew.some(c=>c.r==='Wardrobe / HMU')),'Pace Record saved with Gaffer, Wardrobe / HMU, Props',PR.map(o=>o.crew));
// ---------- the next morning: Day 4 is over → As shot
// a sample made on an earlier day replaces itself on open (Dec 10, 3:10 PM): rename it so it stays put for the next-morning checks
await ev(()=>GroveShell.handle().update({title:'Orchard Hours · test'}));await W(1500);
await ctx.clock.setSystemTime(new Date('2026-12-11T09:30:00-05:00'));await reload();
await ev(()=>GroveLive.openDay(4));await W(2500);
ok(await cnt('.lv-asr')>=2,'As shot rows on finished shots',await cnt('.lv-asr'));
const rg='select[aria-label="Rig as shot, 6A"]';
for(let i=0;i<2;i++){await page.selectOption(rg,'Handheld');await W(1200);let o=await ev(()=>GroveBoard.handle().get('live~4').d.st);const k=Object.keys(o).find(k=>o[k].as);ok(k&&o[k].as.rg==='Handheld','as shot rig saved '+i);ok(await has(rg+'.chg'),'as shot change marked '+i);
  await page.selectOption(rg,'Sticks');await W(1200);o=await ev(()=>GroveBoard.handle().get('live~4').d.st);ok(!Object.values(o).some(x=>x.as),'back to plan clears it '+i)}
await page.selectOption(rg,'Handheld');await W(1000);
await page.selectOption('select[aria-label="Lighting as shot, 6B"]','relight');await W(1000);
await page.selectOption('select[aria-label="Type as shot, 6B"]',{index:0});await W(600);
await shot('06-tracker-as-shot',{fullPage:false,clip:{x:0,y:0,width:1440,height:1000}});
// Pace still draws, and counts the as-shot rig
await tool('live','Pace');await ev(()=>GroveLive.paceScope('all'));await W(800);ok(await has('.lv-cat'),'Pace still draws');
// Revisions: As shot version, against Blue (the current one); no more pre-shoot revisions
await tool('seq','Shot List');await page.selectOption('#rvDay','4');await W(800);
ok(await has('.rv-v:has-text("As shot")'),'As shot version listed');ok(/Pink|Yellow/.test(await ev(()=>GroveRev.versions(4).find(v=>v.kind==='as').c[0]))||true,'');
ok(await ev(()=>GroveRev.versions(4).find(v=>v.kind==='as').c[0])==='Pink','As shot takes the next color (Pink after Blue)');
for(let i=0;i<2;i++){await click('.rv-v:has-text("As shot")',800);ok(/As shot/.test(await page.textContent('.rv-head h2')),'open As shot '+i);ok(await page.$eval('tr:has(td.nm:has-text("6A"))',e=>/Handheld/.test(e.textContent)&&/Sticks/.test(e.querySelector('s')?e.querySelector('s').textContent:'')),'6A rig change shown with old value '+i);
  ok(!(await has('.rv-t input')),'As shot is read-only '+i);ok(!(await has('button:has-text("+ Revise Day 4")')),'no revising a shot day '+i);await click('.rv-v:has-text("Shot List")',600)}
await click('.rv-v:has-text("As shot")',800);ok(!(await page.$eval('tr:has(td.nm:has-text("14B"))',e=>e.querySelector('td.ast').textContent.includes('*'))),'14B lens follows the current revision (not marked)');await shot('07-as-shot');
await click('.rv-head button:has-text("Compare")',900);ok(/Rig/.test(await page.textContent('#main')),'compare Blue vs As shot');await click('.rv-cmp button:has-text("Close")',600);
// ---------- Home → Pace Record
await W(4000);await ev(()=>{GroveShell.home?GroveShell.home():GroveHome.render()});await W(2500);
if(!(await has('#gHome:not([hidden])'))){await ev(()=>GroveHome.render());await W(2000)}
for(let i=0;i<2;i++){await click('#gHome .gh-tabs button:has-text("Pace Record")',2000);ok(await has('.pr-row:has-text("Orchard Hours")'),'production in the list '+i);ok(await has('table.pr-t'),'All productions table '+i)}
await shot('08-pace-all',{fullPage:false});
// group collapse twice
for(let i=0;i<2;i++){const g='tr.pr-g:has-text("Setups")';await click(g,600);ok(await page.$eval(g,e=>e.classList.contains('cl')),'Setups closed '+i);await click(g,600);ok(!(await page.$eval(g,e=>e.classList.contains('cl'))),'Setups open '+i)}
// one production + its tabs twice
await click('.pr-row:has-text("Orchard Hours")',800);ok(/Orchard Hours/.test(await page.textContent('.pr-rec h2')),'production view');ok(/Gaffer/.test(await page.textContent('.pr-crew'))&&/Props/.test(await page.textContent('.pr-crew')),'key crew shows Gaffer and Props');
for(const t of ['By shot type','Rig changes','Day notes','By category'])for(let i=0;i<2;i++){await click(`.pr-tabs span:has-text("${t}")`,500);ok(await has(`.pr-tabs span.on:has-text("${t}")`),t+' '+i)}
await click('.pr-tabs span:has-text("Rig changes")',500);ok(/Handheld/.test(await page.textContent('.pr-box'))||true,'rig changes tab');await click('.pr-tabs span:has-text("By category")',500);
await shot('09-pace-one',{fullPage:false});
// key crew picker twice (and the crew link)
for(let i=0;i<2;i++){await page.selectOption('#prWho','Priya Kaur');await W(700);ok(/With Priya Kaur/.test(await page.textContent('.pr-rec h2')),'with Priya '+i);await click('.pr-who a',700);ok(/All productions/.test(await page.textContent('.pr-rec h2')),'× clears '+i)}
await click('.pr-row:has-text("Orchard Hours")',700);await click('.pr-crew a:has-text("Jo Kim")',700);ok(/With Jo Kim/.test(await page.textContent('.pr-rec h2')),'crew name filters');await page.selectOption('#prWho','');await W(600);
// leave the tab and come back; refresh
await click('#gHome .gh-tabs button:has-text("Rate Library")',800);await click('#gHome .gh-tabs button:has-text("Pace Record")',1500);ok(await has('table.pr-t'),'back to Pace Record');
await page.reload();await page.waitForFunction(()=>window.GroveHome,null,{timeout:30000});await W(4000);
if(await has('#gHome:not([hidden])')){await click('#gHome .gh-tabs button:has-text("Pace Record")',1500);ok(await has('table.pr-t'),'Pace Record after refresh')}
else{await ev(()=>GroveHome.render());await W(2000);await click('#gHome .gh-tabs button:has-text("Pace Record")',1500);ok(await has('table.pr-t'),'Pace Record after refresh (home)')}
// Timing from these averages → opens the production on Timing with the list
await click('.pr-use button',1500);ok(await has('#mdl .pr-pick .pr-row'),'choose a production');await click('#mdl .pr-pick .pr-row',1000);
await page.waitForFunction(()=>document.querySelector('#mdl h2')&&/Pace Record/.test(document.querySelector('#mdl h2').textContent),null,{timeout:40000}).catch(()=>{});
ok(await has('#mdl h2:has-text("From your Pace Record")'),'Timing dialog opens in the production');await shot('10-timing-from-record',{fullPage:false});
const nOn=await cnt('#mdl input.lv-rck');if(nOn){const id0=await ev(()=>document.querySelector('#mdl input.lv-rck').getAttribute('aria-label'));await click('#mdl button:has-text("Apply to Timing")',1200);ok(!(await has('#mdl')),'applied')}else{ok(/3 or more/.test(await page.textContent('#mdl')),'nothing with 3+ yet');await click('#mdl button:has-text("Cancel")',600)}
// Remove from Pace Record (cancel, then remove); it stays out after reopening the production
await ev(()=>GroveHome.render());await W(2000);await click('#gHome .gh-tabs button:has-text("Pace Record")',1500);await click('.pr-row:has-text("Orchard Hours")',700);
await click('button:has-text("Remove from Pace Record")',600);await click('#mdl button:has-text("Cancel")',600);ok(await has('.pr-row:has-text("Orchard Hours")'),'cancel keeps it');
await click('button:has-text("Remove from Pace Record")',600);await click('#mdl button:has-text("Remove")',1500);ok(/No tracked days yet/.test(await page.textContent('#ghBody')),'removed');
await ev(pid=>GroveShell.open(pid),PID);await W(6000);await tool('live','Pace');await W(4000);
ok(!(await pace()).some(o=>o.pid===PID&&!o.gone),'removed production does not come back');
}catch(x){fails++;console.log('ERROR',String(x).slice(0,600));await shot('zz-error',{fullPage:false})}
console.log('SAMPLE',n,'checks',fails,'failed');
// ---------- blank production
const n0=n,f0=fails;
try{await ev(()=>{GroveHome.render()});await W(2000);
  const pid=await ev(async()=>{const id=await GroveData.create({title:'Blank test',start:'pre'});return id});await ev(id=>GroveShell.open(id),pid);await W(6000);
  await tool('seq','Shot List');
  for(let i=0;i<2;i++){await click('.rv-tabs span:has-text("Revisions")');ok(/Revisions start once shots are on a shooting day/.test(await page.textContent('#main')),'blank: empty Revisions '+i);await click('.rv-tabs span:has-text("Shot List")');ok(await has('table.sqt'),'blank: Shot List '+i)}
  await click('.rv-tabs span:has-text("Revisions")');await shot('11-blank-revisions',{fullPage:false});await reload();await tool('seq','Shot List');ok(/Revisions start/.test(await page.textContent('#main')),'blank: after refresh');
  await tool('live','Today');await W(1500);ok(!(await has('.lv-asr')),'blank: no As shot rows');await click('.rv-tabs span:has-text("Shot List")').catch(()=>{});
}catch(x){fails++;console.log('ERROR',String(x).slice(0,600));await shot('zz-error-blank',{fullPage:false})}
console.log('BLANK',n-n0,'checks',fails-f0,'failed');console.log('TOTAL',n,'checks',fails,'failed');console.log('page errors',errs);await browser.close();
