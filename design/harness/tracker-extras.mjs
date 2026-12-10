// Day Tracker: Script panel (lined script), the two "i" buttons, notes after the day (shot notes + day note) and Pace's notes.
// Sample at 11:20 AM Dec 10 (Day 4 = today, 14A being shot), then the clock moves to 9:30 AM Dec 11 so Day 4 is a past day.
// Every control twice, leave and come back, refresh. Blank production too.   node tracker-extras.mjs
import {chromium} from 'playwright-core';import fs from 'fs';
const out='/home/claude/shots/tracker';fs.mkdirSync(out,{recursive:true});
const BASE='http://127.0.0.1:8000/';
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1.5,serviceWorkers:'block',timezoneId:'America/New_York'});
await ctx.clock.install({time:new Date('2026-12-10T11:20:00-05:00')});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
const page=await ctx.newPage();
const errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|Failed to load resource|open-meteo/.test(m.text()))errs.push(m.text())});
let fails=0,n=0;const ok=(c,l,x)=>{n++;if(!c){fails++;console.log('FAIL',l,x!==undefined?JSON.stringify(x):'')}else if(process.env.V)console.log('ok',l)};
const W=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
const shot=(nm,o)=>page.screenshot(Object.assign({path:`${out}/${nm}.png`},o||{}));
const has=sel=>page.$(sel).then(x=>!!x);const cnt=sel=>page.$$eval(sel,x=>x.length);
const click=async(sel,wait)=>{await page.click(sel);await W(wait||700)};
const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&window.GroveBoard&&GroveBoard.tool(),null,{timeout:60000});await W(4000)};
const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await W(1800)};
const rec=d=>ev(d=>{const r=GroveShell.handle().get('live~'+d);return r&&r.d?JSON.parse(JSON.stringify(r.d)):null},d);
await page.goto(BASE);await page.waitForFunction(()=>window.CFAccount);
await ev(async()=>{await CFAccount.create(`arsh${Date.now()}@example.com`,'testtest1','Arsh')});
await page.reload();await page.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await W(2500);
await ev(()=>window.print=()=>{window._printed=(window._printed||0)+1;const b=document.getElementById('prbody');window._prHTML=b?b.innerHTML:'';setTimeout(()=>window.dispatchEvent(new Event('afterprint')),50)});
await ev(()=>GroveHome.sample());
await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);
try{
await tool('live','Today');ok(await has('.lv-bar button:has-text("Script")'),'Script button');
// ---- Script panel: open / close twice, scene picker twice, print
for(let i=0;i<2;i++){await click('.lv-bar button:has-text("Script")',1500);ok(await cnt('.lv-scr .lv-scp')>=2,'script open '+i);
  const t=await page.$$eval('.lv-scr .tg text',x=>x.map(y=>y.textContent));ok(t.includes('A · Wide')&&t.includes('B · MCU'),'tags B · MCU '+i,t);
  ok(await page.$eval('.lv-scr select',e=>e.value)==='14','current shot scene (Sc 14) '+i);
  ok(await page.$$eval('.lv-scr .tg rect',x=>x.some(r=>/^#bd5103$/i.test(r.getAttribute('fill')))&&x.some(r=>/59$/.test(r.getAttribute('fill')))),'current shot strong, others faded '+i);
  const h=await page.$eval('.lv-scp',e=>e.offsetHeight);ok(h>300,'page fitted to the panel '+i,h);
  if(i===0)await shot('01-script-panel');
  await click('.lv-scr .lv-x',900);ok(!(await has('.lv-scr')),'script closed '+i)}
await click('.lv-bar button:has-text("Script")',1500);
for(let i=0;i<2;i++){await page.selectOption('.lv-scr select','6');await W(1400);ok(await page.$eval('.lv-scr select',e=>e.value)==='6'&&/A narrow childhood bed/.test(await page.$eval('.lv-scr',e=>e.textContent)),'scene 6 '+i);
  await page.selectOption('.lv-scr select','14');await W(1400);ok(/porch light hums/.test(await page.$eval('.lv-scr',e=>e.textContent)),'scene 14 '+i)}
for(let i=0;i<2;i++){const p0=await ev(()=>window._printed||0);await click('.lv-scr button:has-text("Print")',4500);ok(await ev(()=>window._printed||0)===p0+1&&await ev(()=>/Lined script · Day/.test(window._prHTML)),'panel prints the lined script '+i)}
await tool('sched');await tool('live','Today');ok(await has('.lv-scr .lv-scp'),'script stays open after leaving and coming back');
await reload();ok(!(await has('.lv-scr'))&&await has('.lv-bar button:has-text("Script")'),'refresh: closed, button there');
// ---- the two i buttons: open / close twice, outside click closes
for(let i=0;i<2;i++){await click('.lv-steps .lv-i',600);ok(/Rig change/.test(await page.$eval('.lv-ipop',e=>e.textContent))&&/Setup, steps not tapped/.test(await page.$eval('.lv-ipop',e=>e.textContent)),'steps i opens '+i);
  if(i===0)await shot('02-steps-i');
  await click('.lv-steps .lv-i',600);ok(!(await has('.lv-ipop')),'steps i closes '+i)}
for(let i=0;i<2;i++){await click('h1 .lv-i',600);ok(/ROLL/.test(await page.$eval('.lv-ipop',e=>e.textContent)),'how-to i opens '+i);if(i===0)await shot('03-how-i');
  await page.mouse.click(1300,950);await W(700);ok(!(await has('.lv-ipop')),'outside click closes '+i)}
await click('h1 .lv-i',500);await click('.lv-steps .lv-i',600);ok(await cnt('.lv-ipop')===1&&/Rehearsal/.test(await page.$eval('.lv-ipop',e=>e.textContent)),'one popover at a time');await click('.lv-steps .lv-i',500);
await tool('sched');await tool('live','Today');ok(!(await has('.lv-ipop')),'popover gone after leaving');
// ---- phone: Script sheet and how-to i
await page.setViewportSize({width:390,height:844});await W(1500);
for(let i=0;i<2;i++){await click('.lv-prow button:has-text("Script")',1500);ok(await has('.lv-sheet .lv-scp'),'phone script sheet '+i);if(i===0)await shot('04-phone-script');await click('.lv-sheet .lv-x',900);ok(!(await has('.lv-sheet')),'phone sheet closes '+i)}
for(let i=0;i<2;i++){await click('.lv-prow .lv-i',600);ok(await has('.lv-ipop'),'phone i '+i);await click('.lv-prow .lv-i',600);ok(!(await has('.lv-ipop')),'phone i closes '+i)}
await page.setViewportSize({width:1440,height:1000});await W(1200);
// ---- Pace: For the next days + takes vs planned on the Takes row
await tool('live','Pace');await W(800);
ok(await has('.lv-card h3:has-text("For the next days")'),'For the next days card');
ok(/taken/.test(await page.$eval('.lv-nxt',e=>e.textContent))&&await cnt('.lv-nh')===2,'takes total + by shot type + by complexity');
ok(/\d+ takes · \d+ planned/.test(await page.$eval('.lv-cat:has-text("Takes")',e=>e.textContent)),'Takes row: takes vs planned');
for(let i=0;i<2;i++){await click('.lv-seg span:has-text("All days")',700);ok(await has('.lv-nxt'),'next days on All days '+i);await click('.lv-seg span >> nth=0',700);ok(await has('.lv-nxt'),'next days on the day '+i)}
await shot('07-pace-next-days',{fullPage:true});
// ---- trim route: 14A running long against its own estimate
await ev(()=>{const h=GroveShell.handle();const r=h.get('live~4');const d=JSON.parse(JSON.stringify(r.d));d.st.smp14A.tkp=22;h.put('live~4',{t:'live',ar:'live',w:['live'],d})});await W(1200);
await tool('live','Today');ok(await has('.lv-rt:has-text("Trim 14A")'),'trim route offered');
for(let i=0;i<2;i++){await click('.lv-rt:has-text("Trim 14A") .lv-rh',600);ok(/14A: aim for 1 hr 25 min instead of/.test(await page.$eval('.lv-rt:has-text("Trim 14A")',e=>e.textContent)),'trim route opens '+i);if(i===0)await shot('08-trim-route');
  await click('.lv-rt:has-text("Trim 14A") .lv-rh',600);ok(!(await has('.lv-rt:has-text("Trim 14A") .lv-rb')),'trim route closes '+i)}
for(let i=0;i<2;i++){await click('.lv-rt:has-text("Trim 14A") .lv-rh',600);const b0=await ev(()=>GroveLive.model(4).behind);await click('.lv-rt:has-text("Trim 14A") button:has-text("Use")',1500);
  const o=await rec(4);ok(o.st.smp14A.trm===85&&await has('.lv-cur .lv-why:has-text("Aim: 1 hr 25 min")'),'trim used '+i,o.st.smp14A.trm);ok(await ev(()=>GroveLive.model(4).behind)<b0,'est. wrap earlier '+i);
  ok(!(await has('.lv-rt:has-text("Trim 14A")')),'trim route gone once used '+i);
  await click('.lv-cur .lv-why .lv-lnk:has-text("clear")',1500);ok((await rec(4)).st.smp14A.trm==null&&await has('.lv-rt:has-text("Trim 14A")'),'aim cleared, route back '+i)}
await ev(()=>{const h=GroveShell.handle();const r=h.get('live~4');const d=JSON.parse(JSON.stringify(r.d));delete d.st.smp14A.tkp;h.put('live~4',{t:'live',ar:'live',w:['live'],d})});await W(1200);
await tool('live','Today');
// ---- today (not finished): no notes yet
ok(await cnt('.lv-ntr')===0&&!(await has('#lvDn')),'no notes while the day is on');
// ---- the next morning: Day 4 is a past day
// a sample made on an earlier day replaces itself on open (Dec 10, 3:10 PM): rename it so it stays put for the next-morning checks
await ev(()=>GroveShell.handle().update({title:'Orchard Hours · test'}));await W(1500);
await ctx.clock.setSystemTime(new Date('2026-12-11T09:30:00-05:00'));await reload();
await ev(()=>GroveLive.openDay(4));await W(2500);
const rows=await page.$$eval('.lv-ntr:not(.lv-asr) .lv-ntk',x=>x.map(y=>y.textContent));ok(rows.length===2&&rows.every(t=>/^Setup, steps not tapped · /.test(t)),'note rows for shots with untapped setup',rows);
ok(await has('#lvDn'),'day note box');
for(const [i,v] of [[0,'Waited on the bed linens'],[1,'Bed linens late from the truck']]){await page.fill('.lv-ntr input >> nth=0',v);await page.keyboard.press('Tab');await W(1200);const o=await rec(4);ok(o.st.smp6A&&o.st.smp6A.nt===v,'shot note saved '+i,o.st.smp6A)}
for(const [i,v] of [[0,'Rain until 8.'],[1,'Rain until 8; truck late.']]){await page.fill('#lvDn',v);await page.keyboard.press('Tab');await W(1200);ok((await rec(4)).dn===v,'day note saved '+i)}
await shot('05-past-notes',{fullPage:true});
await reload();await ev(()=>GroveLive.openDay(4));await W(2500);ok(await page.$eval('.lv-ntr input',e=>e.value)==='Bed linens late from the truck'&&await page.$eval('#lvDn',e=>e.value)==='Rain until 8; truck late.','notes after refresh');
// ---- Pace: notes under "Setup, steps not tapped", day notes
await tool('live','Pace');await ev(()=>GroveLive.day(4));await W(1500);
for(let i=0;i<2;i++){await click('.lv-ntl .lv-lnk',700);ok(/Bed linens late from the truck/.test(await page.$eval('.lv-ntl',e=>e.textContent)),'Pace notes open '+i);if(i===0)await shot('06-pace-notes',{fullPage:true});
  await click('.lv-ntl .lv-lnk',700);ok(!/Bed linens/.test(await page.$eval('.lv-ntl',e=>e.textContent)),'Pace notes close '+i)}
ok(/Rain until 8; truck late\./.test(await page.$eval('.lv-wrap',e=>e.textContent)),'Pace shows the day note');
for(let i=0;i<2;i++){await click('.lv-seg span:has-text("All days")',700);ok(await has('.lv-ntl'),'notes on All days '+i);await click('.lv-seg span >> nth=0',700)}
// clearing a note removes it
await ev(()=>GroveLive.openDay(4));await W(2000);await page.fill('.lv-ntr input >> nth=0','');await page.keyboard.press('Tab');await W(1200);ok(!(await rec(4)).st.smp6A.nt,'clearing a note removes it');
await tool('live','Pace');await W(800);ok(!(await has('.lv-ntl')),'no notes link once cleared');
}catch(x){fails++;console.log('ERROR',String(x).slice(0,400));await shot('zz-error',{fullPage:true})}
console.log('SAMPLE',n,'checks',fails,'failed');
// ---- blank production
{const n0=n,f0=fails;try{
await ev(()=>GroveShell.home());await W(1500);await ev(()=>GroveShell.newProduction());await W(1200);
await ev(()=>{GroveShell.np('title','Blank Tracker');GroveShell.np('days','3');GroveShell.np('first','2026-12-14')});await ev(()=>GroveShell.npCreate());
await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Tracker'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);
for(let i=0;i<2;i++){await tool('live','Today');ok(await has('.lv-wrap h1'),'blank Today '+i);ok(!(await has('.lv-scr')),'no script panel on a blank day '+i);await tool('live','Pace');ok(await has('.lv-wrap h1:has-text("Pace")'),'blank Pace '+i)}
await reload();ok(await has('.lv-wrap h1'),'blank refresh');
}catch(x){fails++;console.log('ERROR blank',String(x).slice(0,300))}
console.log('BLANK',n-n0,'checks',fails-f0,'failed')}
console.log('TOTAL',n,'checks',fails,'failed');console.log('page errors',JSON.stringify(errs.slice(0,8)));
await browser.close();
