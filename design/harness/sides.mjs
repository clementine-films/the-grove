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
ok(await has('.os-top h1:has-text("Sides · Day 4")'),'Sides page day 4');
ok(await page.$$eval('.sd-set',x=>x.length)===3,'Full set + JUNE + WALT');
ok(await page.$$eval('#sdPrev .pgx',x=>x.length)>=1,'preview pages');
const txt=await page.$eval('#sdPrev',e=>e.textContent);ok(/She reads by the bedside lamp/.test(txt)&&/porch light hums/.test(txt),'day 4 scene text in preview');
ok(await page.$$eval('#sdPrev .sxc.xo',x=>x.length)>=2,'other scenes on shared pages crossed out',await page.$$eval('#sdPrev .sxc.xo',x=>x.length));
ok(await page.$$eval('#sdPrev .sxc:not(.xo) .sxn b',x=>x.map(y=>y.textContent).join(','))==='6,6,14,14','scene numbers in both margins');
await shot('01-sides-half',{fullPage:true});
// format twice
for(let i=0;i<2;i++){await click('.sd-seg button:has-text("Full page")',2200);ok((await C()).fmt==='full','full page '+i);ok(await has('#sdPrev .pgx.portrait'),'portrait pages '+i);
  if(i===0)await shot('02-sides-full',{fullPage:true});
  await click('.sd-seg button:has-text("Half page")',2200);ok((await C()).fmt==='half','half page '+i);ok(await has('#sdPrev .pgx.landscape'),'landscape sheets '+i)}
// lined twice
for(let i=0;i<2;i++){await click('.sd-ck input',2200);ok((await C()).lined===true,'lined on '+i);const tags=await page.$$eval('#sdPrev .sxb span',x=>x.map(y=>y.textContent));ok(tags.includes('B · MCU')&&tags.includes('A · Wide'),'lined tags',tags);
  if(i===0)await shot('03-sides-lined',{fullPage:true});
  await click('.sd-ck input',2000);ok((await C()).lined===false,'lined off '+i);ok(!(await has('#sdPrev .sxb')),'no brackets '+i)}
await click('.sd-ck input',2000);
// revision color twice
for(let i=0;i<2;i++){await page.selectOption('.sd-rv select','Pink');await W(2200);ok((await C()).rev==='Pink','pink '+i);ok(await has('#sdPrev .sxp.rv .sxrv:has-text("Pink rev.")'),'pink band '+i);
  await page.selectOption('.sd-rv select','');await W(2000);ok(!(await C()).rev,'back to none '+i);ok(!(await has('#sdPrev .sxp.rv')),'no band '+i)}
await page.selectOption('.sd-rv select','Blue');await W(2000);
// sets: untick JUNE twice, copies
for(let i=0;i<2;i++){await click('.sd-set:has-text("JUNE") input[type=checkbox]',900);ok((await C()).on.c1===false,'JUNE off '+i);await click('.sd-set:has-text("JUNE") input[type=checkbox]',900);ok((await C()).on.c1===true,'JUNE on '+i)}
for(const v of ['3','2']){await page.fill('.sd-set:has-text("Full set") input[type=number]',v);await page.keyboard.press('Tab');await W(900);ok((await C()).n.all===+v,'copies '+v)}
// preview picker: WALT only has 14
for(let i=0;i<2;i++){await page.selectOption('#sdPick','c2');await W(2200);const t=await page.$eval('#sdPrev',e=>e.textContent);ok(/WALT/.test(t)&&await page.$$eval('#sdPrev .sxc:not(.xo) .sxn b',x=>x.map(y=>y.textContent).join(','))==='14,14','WALT set = Sc 14 '+i);
  await page.selectOption('#sdPick','all');await W(2000);ok(await page.$eval('#sdPick',e=>e.value)==='all','back to full set '+i)}
await page.selectOption('#sdPick','c2');await W(2000);await shot('04-walt-set',{fullPage:true});await page.selectOption('#sdPick','all');await W(1500);
// print twice
for(let i=0;i<2;i++){await click('.os-top button:has-text("Print sides")',4500);const p=await ev(()=>[window._printed,window._prPages]);ok(p[0]===i+1&&p[1]>=4,'print sides '+i,p)}
// leave and come back
await tool('sched');await tool('onset','Sides');ok(await has('.os-top h1:has-text("Sides")')&&(await C()).fmt==='half','back on Sides keeps settings');
// day chips twice
for(let i=0;i<2;i++){await click('.os-days button:has-text("Day 2")',2200);ok(await has('.sd-set:has-text("MARISOL")'),'day 2 sets '+i);await click('.os-days button:has-text("Day 4")',2200);ok(!(await has('.sd-set:has-text("MARISOL")')),'day 4 sets '+i)}
// refresh
await reload();await noPrint();ok(await has('.os-top h1:has-text("Sides")'),'refresh returns to Sides');ok(await page.$$eval('#sdPrev .pgx',x=>x.length)>=1,'preview after refresh');
// Day's Packet: row + print item, twice
await tool('onset',"The Day's Packet");await ev(()=>GroveOnset.day(4));await W(1500);
ok(await has('.os-pkt a:has-text("Sides")'),'packet row');
for(let i=0;i<2;i++){await click('.os-pkt tr:has(a:has-text("Sides")) button:has-text("Open")',2200);ok(await has('.os-top h1:has-text("Sides")'),'packet Open → Sides '+i);await tool('onset',"The Day's Packet");}
const pp0=await ev(()=>window._printed);await click('.os-card button:has-text("Print packet")',6000);const ph=await ev(()=>window._prHTML||'');ok(/sxp/.test(ph),'packet print includes sides');
for(let i=0;i<2;i++){await click('.os-pk:has-text("Sides") input',800);ok((await ev(()=>GroveOnset.getCfg().pk.sides.on))===(i%2===0?false:true),'packet sides toggle '+i)}
await click('.os-pk:has-text("Sides") input',800);await click('.os-card button:has-text("Print packet")',6000);ok(!/sxp/.test(await ev(()=>window._prHTML||'')),'packet without sides');await click('.os-pk:has-text("Sides") input',800);
await shot('05-packet',{fullPage:true});
// Call Sheets: Print sides on a day twice
await tool('call','Days');await W(1500);
for(let i=0;i<2;i++){await click('.cs-pbtn button:has-text("Print sides")',2500);ok(await has('.os-top h1:has-text("Sides · Day")'),'call sheets → Sides '+i);await tool('call','Days');await W(1200)}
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
