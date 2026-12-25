// Sides: sample + blank production. Every control twice, leave and come back, refresh.
import {chromium} from 'playwright-core';import fs from 'fs';
const out='/home/claude/shots/sides';fs.mkdirSync(out,{recursive:true});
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
const has=sel=>page.$(sel).then(x=>!!x);
const click=async(sel,wait)=>{await page.click(sel);await W(wait||700)};
const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await W(1800)};
const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await W(4500)};
const C=()=>ev(()=>GroveOnset.getCfg().sides||{});
// intercept printing: count what would print
await page.goto(BASE);await page.waitForFunction(()=>window.CFAccount);
await ev(async()=>{await CFAccount.create(`arsh${Date.now()}@example.com`,'testtest1','Arsh')});
await page.reload();await page.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await W(2500);
const noPrint=()=>ev(()=>{window._printed=0;window.print=()=>{window._printed++;const b=document.getElementById('prbody');window._prPages=b?b.querySelectorAll('.pgx').length:0;window._prHTML=b?b.innerHTML:'';setTimeout(()=>window.dispatchEvent(new Event('afterprint')),50)}});
if(!process.env.BLANK){
await ev(()=>GroveHome.sample());
await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);await noPrint();
try{
await tool('onset','Sides');await ev(()=>GroveOnset.day(4));await W(2500);
const pv=sel=>page.$$eval('#sdPrev '+sel,x=>x.length);const pvT=()=>page.$eval('#sdPrev',e=>e.textContent);
ok(await has('.os-top h1:has-text("Sides · Day 4")'),'Sides page day 4');
ok(await page.$$eval('.sd-set',x=>x.length)===3,'Full set + JUNE + WALT');
ok(!(await has('.sd-ck:has-text("Lined")')),'no lined tick on Sides');
ok(await pv('.pgx.portrait')===4,'cover + 3 script pages, full page by default',await pv('.pgx'));
ok(await pv('.scov')===1&&/Sides · Day 4/.test(await pvT()),'cover: Sides · Day 4');
ok(/script pages 5, 11, 12/.test(await pvT()),'cover lists script pages');
ok(await page.$$eval('#sdPrev .scov tbody tr',x=>x.length)===2,'cover table: one row per scene');
const txt=await pvT();ok(/She reads by the bedside lamp/.test(txt)&&/porch light hums/.test(txt),'day 4 scene text in preview');
ok(await pv('.sl.xo')>=5,'other scenes grayed');ok(await pv('.smk path[d^="M104"]')>=2,'other scenes crossed out with an X',await pv('.smk path[d^="M104"]'));
ok(await page.$$eval('#sdPrev .sl.sn:not(.xo)',x=>x.map(y=>y.textContent).join(','))==='6,6,14,14','scene numbers in both margins');
ok(await pv('u')===0&&await pv('.tg')===0,'sides have no shot lines');
ok(await page.$eval('#sdPrev .sl.b',e=>getComputedStyle(e).fontSize)==='16px','Courier 12 pt');
await shot('01-sides-full',{fullPage:true});
// format twice
for(let i=0;i<2;i++){await click('.sd-seg button:has-text("Half-size booklet")',2400);ok((await C()).fmt==='half','half '+i);ok(await pv('.pgx.landscape .shalf')===2,'two script pages per landscape sheet '+i,await pv('.pgx'));
  if(i===0)await shot('02-sides-half',{fullPage:true});
  await click('.sd-seg button:has-text("Full page")',2400);ok((await C()).fmt==='full','full '+i);ok(await pv('.pgx.portrait .sfull')===4,'full pages '+i)}
// cover twice
for(let i=0;i<2;i++){await click('.sd-ck input',2200);ok((await C()).cover===false,'cover off '+i);ok(await pv('.scov')===0,'no cover '+i);
  await click('.sd-ck input',2200);ok((await C()).cover===true,'cover on '+i);ok(await pv('.scov')===1,'cover back '+i)}
// revision color twice
for(let i=0;i<2;i++){await page.selectOption('.sd-rv select','Pink');await W(2200);ok((await C()).rev==='Pink','pink '+i);ok(await pv('.srv')>=3&&/Pink Rev\./.test(await pvT()),'pink band + header '+i);
  await page.selectOption('.sd-rv select','');await W(2000);ok(!(await C()).rev,'back to none '+i);ok(await pv('.srv')===0,'no band '+i)}
await page.selectOption('.sd-rv select','Blue');await W(2000);
// sets: untick JUNE twice, copies
for(let i=0;i<2;i++){await click('.sd-set:has-text("JUNE") input[type=checkbox]',900);ok((await C()).on.c1===false,'JUNE off '+i);await click('.sd-set:has-text("JUNE") input[type=checkbox]',900);ok((await C()).on.c1===true,'JUNE on '+i)}
for(const v of ['3','2']){await page.fill('.sd-set:has-text("Full set") input[type=number]',v);await page.keyboard.press('Tab');await W(900);ok((await C()).n.all===+v,'copies '+v)}
// preview picker: WALT only has 14; Lined script
for(let i=0;i<2;i++){await page.selectOption('#sdPick','c2');await W(2400);const t=await pvT();ok(/Sides · Day 4[^<]*· WALT/.test(t)&&await page.$$eval('#sdPrev .sl.sn:not(.xo)',x=>x.map(y=>y.textContent).join(','))==='14,14','WALT set = Sc 14 '+i);
  await page.selectOption('#sdPick','lined');await W(2600);const tags=await page.$$eval('#sdPrev .tg text',x=>x.map(y=>y.textContent));
  ok(tags.includes('B · MCU')&&tags.includes('A · Wide')&&tags.includes('D · Insert'),'lined tags '+i,tags);
  ok(await pv('u')>=10&&await pv('.snt')===3&&/Lined script · Day 4/i.test(await pvT()),'lined: underlines, Notes column, cover '+i);
  ok(await pv('.lnn')===0,'no line numbers in print '+i);
  ok(await page.$$eval('#sdPrev u',x=>new Set(x.map(y=>y.style.textDecorationColor)).size)>=4,'each shot its own color '+i);
  if(i===0){await shot('03-lined-day',{fullPage:true})}
  await page.selectOption('#sdPick','all');await W(2200);ok(await page.$eval('#sdPick',e=>e.value)==='all'&&await pv('u')===0,'back to full set '+i)}
// exact words: 14D covers "She takes the ledger." only
await page.selectOption('#sdPick','lined');await W(2600);
ok(await page.$$eval('#sdPrev u',x=>x.some(y=>/She takes the ledger\./.test(y.textContent)&&!/squeezes/.test(y.textContent))),'14D underlines its exact words');
await page.selectOption('#sdPick','all');await W(1500);
// print twice
for(let i=0;i<2;i++){await click('.os-top button:has-text("Print sides")',4500);const p=await ev(()=>[window._printed,window._prPages]);ok(p[0]===i*2+1&&p[1]>=8,'print sides '+i,p);
  await click('.os-top button:has-text("Lined script")',4500);const q=await ev(()=>[window._printed,window._prPages,/Lined script · Day 4/i.test(window._prHTML),/class="tg"/.test(window._prHTML)]);ok(q[0]===i*2+2&&q[1]===4&&q[2]&&q[3],'print lined script '+i,q)}
// leave and come back
await tool('sched');await tool('onset','Sides');ok(await has('.os-top h1:has-text("Sides")')&&(await C()).fmt==='full','back on Sides keeps settings');
// day chips twice
for(let i=0;i<2;i++){await click('.os-days button:has-text("Day 2")',2200);ok(await has('.sd-set:has-text("MARISOL")'),'day 2 sets '+i);await click('.os-days button:has-text("Day 4")',2200);ok(!(await has('.sd-set:has-text("MARISOL")')),'day 4 sets '+i)}
// refresh
await reload();await noPrint();ok(await has('.os-top h1:has-text("Sides")'),'refresh returns to Sides');ok(await page.$$eval('#sdPrev .pgx',x=>x.length)>=1,'preview after refresh');
// Day's Packet: rows + print items, twice
await tool('onset',"The Day's Packet");await ev(()=>GroveOnset.day(4));await W(1500);
ok(await has('.os-pkt a:has-text("Sides")')&&await has('.os-pkt td:has-text("Lined script")'),'packet rows');
for(let i=0;i<2;i++){await click('.os-pkt tr:has(a:has-text("Sides")) button:has-text("Open")',2200);ok(await has('.os-top h1:has-text("Sides")'),'packet Open → Sides '+i);await tool('onset',"The Day's Packet");}
for(let i=0;i<2;i++){const p0=await ev(()=>window._printed);await click('.os-pkt button:has-text("Print lined script")',4500);ok(await ev(()=>window._printed)===p0+1&&await ev(()=>/class="tg"/.test(window._prHTML)),'packet: print lined script '+i)}
await click('.os-card button:has-text("Print packet")',7000);let ph=await ev(()=>window._prHTML||'');ok(/class="spg"/.test(ph)&&/class="tg"/.test(ph),'packet print includes sides + lined script');
for(let i=0;i<2;i++){await click('.os-pk:has-text("Sides") input[type=checkbox]',800);ok((await ev(()=>GroveOnset.getCfg().pk.sides.on))===(i%2===0?false:true),'packet sides toggle '+i)}
for(let i=0;i<2;i++){await click('.os-pk:has-text("Lined script") input[type=checkbox]',800);ok((await ev(()=>GroveOnset.getCfg().pk.lined.on))===(i%2===0?false:true),'packet lined toggle '+i)}
await click('.os-pk:has-text("Lined script") input[type=checkbox]',800);await click('.os-pk:has-text("Sides") input[type=checkbox]',800);await click('.os-card button:has-text("Print packet")',6000);ph=await ev(()=>window._prHTML||'');ok(!/class="spg"/.test(ph),'packet without sides or lined script');
await click('.os-pk:has-text("Lined script") input[type=checkbox]',800);await click('.os-pk:has-text("Sides") input[type=checkbox]',800);
await shot('05-packet',{fullPage:true});
// Call Sheets: Print sides on a day twice
await tool('call','Days');await W(1500);
for(let i=0;i<2;i++){await click('.cs-pbtn button:has-text("Print sides")',2500);ok(await has('.os-top h1:has-text("Sides · Day")'),'call sheets → Sides '+i);await tool('call','Days');await W(1200)}
// Sequencer → Printouts: Lined script replaces Lined shots
await tool('seq','Printouts');await W(1500);ok(!(await has('.prr:has-text("Lined shots")'))&&await has('.prr:has-text("Lined script")'),'Printouts: Lined script, no Lined shots');
for(let i=0;i<2;i++){await click('.prr:has-text("Lined script") input',4500);ok(await page.$$eval('#sqPages .pgx',x=>x.length)>=12&&await page.$$eval('#sqPages .tg',x=>x.length)>=8,'whole lined script '+i,await page.$$eval('#sqPages .pgx',x=>x.length));
  if(i===0)await shot('06-seq-lined',{fullPage:true});
  await click('.prr:has-text("Lined script") input',2500);ok(!(await ev(()=>SEQ.pr.sel.includes('lined'))),'lined off '+i)}
await click('.prr:has-text("Lined script") input',3500);await tool('sched');await tool('seq','Printouts');await W(3500);ok(await page.$$eval('#sqPages .tg',x=>x.length)>=8,'Printouts after leaving and coming back');
}catch(x){fails++;console.log('ERROR',String(x).slice(0,400));await shot('zz-error',{fullPage:true})}
console.log('SAMPLE',n,'checks',fails,'failed')}
// ---- blank production
{const n0=n,f0=fails;try{
await ev(()=>GroveShell.home());await W(1500);await ev(()=>GroveShell.newProduction());await W(1200);
await ev(()=>{GroveShell.np('title','Blank Sides');GroveShell.np('days','3');GroveShell.np('first','2026-12-07')});await ev(()=>GroveShell.npCreate());
await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Sides'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);
{await noPrint();await tool('onset','Sides');for(let i=0;i<2;i++){ok(await has('.os-top h1')||await has('.os-empty'),'blank Sides opens '+i);await tool('sched');await tool('onset','Sides')}
 const t=await page.$eval('#gMain, main, body',e=>e.textContent);ok(/No shoot days yet|No scenes on this day yet/.test(t),'blank empty state');await shot('20-blank',{fullPage:true});
 await reload();ok(await has('.os-top h1')||await has('.os-empty'),'blank refresh')}
}catch(x){fails++;console.log('ERROR blank',String(x).slice(0,300))}
console.log('BLANK',n-n0,'checks',fails-f0,'failed')}
console.log('TOTAL',n,'checks',fails,'failed');console.log('page errors',JSON.stringify(errs.slice(0,8)));
await browser.close();
