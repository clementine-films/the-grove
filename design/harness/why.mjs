import {chromium} from 'playwright-core';import fs from 'fs';fs.mkdirSync('/home/claude/shots/why',{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:1440,height:950},deviceScaleFactor:1.5,serviceWorkers:'block',timezoneId:'America/New_York'});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));const W=ms=>p.waitForTimeout(ms);const ev=(f,a)=>p.evaluate(f,a);
let n=0,fails=0;const ok=(c,l,x)=>{n++;if(!c){fails++;console.log('FAIL',l,x!==undefined?JSON.stringify(x):'')}};
await p.goto('http://127.0.0.1:8000/');await p.waitForFunction(()=>window.CFAccount);
await ev(async()=>{await CFAccount.create(`w${Date.now()}@example.com`,'testtest1','Arsh')});
await p.reload();await p.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await W(2500);
await ev(()=>GroveHome.sample());await p.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);
const so=async()=>{await ev(()=>GroveShell.tool('seq','Day Shooting Order'));await W(2000);await ev(()=>{seqDay=4;render()});await W(1200)};
await so();
const cells=await p.$$('td[data-why]');ok(cells.length>=40,'time cells carry a breakdown',cells.length);
const tip=()=>ev(()=>{const t=document.getElementById('sqWhy');return t.classList.contains('on')?t.textContent:''});
// first shot row's Takes cell (5th of the row)
const rowCells=async()=>p.$$('table.so tbody tr:not(.sqban) td[data-why]');
for(let i=0;i<2;i++){const c=(await rowCells())[4];await c.hover({position:{x:4,y:4}});await W(700);const t=await tip();ok(/takes? ×/.test(t)&&/roll/.test(t)&&/^= |\n= /.test(t),'Takes breakdown '+i,t);
  if(i===0)await p.screenshot({path:'/home/claude/shots/why/01-takes.png'});await p.mouse.move(5,5);await W(400);ok(!(await tip()),'hides on leave '+i)}
{const c=(await rowCells())[1];await c.hover({position:{x:4,y:4}});await W(700);ok(/Timing · Lighting · /.test(await tip()),'Lighting breakdown',await tip());await p.screenshot({path:'/home/claude/shots/why/02-light.png'});await p.mouse.move(5,5);await W(300)}
// typing a time: no pop-up in the way, value sticks, twice
const before=await ev(()=>seqCalc(4).rows.find(o=>o.sh).v.k);
for(const v of ['25','30']){const c=(await rowCells())[4];const inp=await c.$('input');await inp.click();await W(300);ok(!(await tip()),'no pop-up while typing '+v);await inp.fill(v);await p.keyboard.press('Tab');await W(900);
  ok(await ev(()=>seqCalc(4).rows.find(o=>o.sh).v.k)===+v,'typed takes time kept '+v);const c2=(await rowCells())[4];await p.mouse.move(5,5);await W(200);await c2.hover({position:{x:4,y:4}});await W(1500);const dbg=await ev(()=>({why:[...document.querySelectorAll('table.so tbody tr:not(.sqban) td[data-why]')][4].dataset.why,on:document.getElementById('sqWhy').className,ae:document.activeElement&&document.activeElement.tagName+'.'+document.activeElement.className,inCell:!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('td[data-why]'))}));ok(new RegExp('Typed for this day: '+v+' min').test(await tip()),'pop-up shows typed '+v,[await tip(),dbg])}
await p.screenshot({path:'/home/claude/shots/why/03-typed.png'});await p.mouse.move(5,5);
// clear the override back
{const c=(await rowCells())[4];const inp=await c.$('input');await inp.fill('');await p.keyboard.press('Tab');await W(900);ok(await ev(()=>seqCalc(4).rows.find(o=>o.sh).v.k)===before,'cleared back to worked out',[before])}
// leave and come back, refresh
await ev(()=>GroveShell.tool('sched'));await W(1500);await so();ok((await p.$$('td[data-why]')).length>=40,'back on Shooting Order');
await p.reload();await p.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await W(5000);await so();
{const c=(await rowCells())[3];await c.hover({position:{x:4,y:4}});await W(700);ok(/Rehearsal/.test(await tip()),'after refresh',await tip());await p.mouse.move(5,5)}
// Timing i twice
await ev(()=>GroveShell.tool('seq','Timing'));await W(1500);
for(let i=0;i<2;i++){await p.click('.tmi');await W(500);ok(await p.$('.tminfo'),'i opens '+i);if(i===0)await p.screenshot({path:'/home/claude/shots/why/04-timing-i.png'});await p.click('.tmi');await W(500);ok(!(await p.$('.tminfo')),'i closes '+i)}
// blank production
await ev(()=>GroveShell.home());await W(1500);await ev(()=>GroveShell.newProduction());await W(1200);
await ev(()=>{GroveShell.np('title','Blank Why');GroveShell.np('days','2');GroveShell.np('first','2026-12-07')});await ev(()=>GroveShell.npCreate());
await p.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Why',null,{timeout:60000});await W(4000);
for(let i=0;i<2;i++){await ev(()=>GroveShell.tool('seq','Day Shooting Order'));await W(1800);ok(!errs.length,'blank shooting order '+i,errs);await ev(()=>GroveShell.tool('seq','Timing'));await W(1200);await p.click('.tmi');await W(400);ok(await p.$('.tminfo'),'blank i '+i);await p.click('.tmi');await W(300)}
console.log('checks',n,'failed',fails,'errors',errs.slice(0,3));await b.close();
