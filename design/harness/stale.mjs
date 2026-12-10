// a sample made yesterday: reopening it gives a fresh sample for today; past-day Roll / steps open type-in
import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'America/New_York'});
await ctx.addInitScript(()=>{const off=+(sessionStorage.getItem('off')||0);if(off){const D=Date;class FD extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off)}static now(){return D.now()+off}};window.Date=FD}});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));const W=ms=>p.waitForTimeout(ms);const ev=(f,a)=>p.evaluate(f,a);
let n=0,fails=0;const ok=(c,l,x)=>{n++;if(!c){fails++;console.log('FAIL',l,x!==undefined?JSON.stringify(x):'')}};
await p.goto('http://127.0.0.1:8000/');await p.waitForFunction(()=>window.CFAccount);
await ev(async()=>{await CFAccount.create(`s${Date.now()}@example.com`,'testtest1','Arsh')});
await ev(()=>sessionStorage.setItem('off',String(-86400000)));await p.reload();await p.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await W(2500);
await ev(()=>GroveHome.sample());await p.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);
const old=await ev(()=>GroveShell.handle().id||GroveShell.handle().pid);
// past day on the old sample (before reopening): today (real) isn't its Day 4
await ev(()=>sessionStorage.setItem('off','0'));await p.reload();await p.waitForFunction(()=>window.GroveShell&&window.GroveHome,null,{timeout:60000});await W(6000);
const now=await ev(()=>({id:GroveShell.handle()&&(GroveShell.handle().id||GroveShell.handle().pid),created:GroveShell.handle()&&GroveShell.handle().doc.created}));
ok(now.id&&now.id!==old,'refresh on a later day gives a fresh sample',[old,now.id]);ok(new Date(now.created).toDateString()===new Date().toDateString(),'fresh sample made today');
const list=await ev(async()=>(await GroveData.list()).map(x=>({id:x.id,arch:!!x.arch,t:x.title})));ok(list.filter(x=>!x.arch&&/Sample/.test(x.t)).length===1,'one sample showing; old one put away',list);
// open the fresh one again twice: stays
for(let i=0;i<2;i++){await ev(id=>GroveShell.open(id),now.id);await W(5000);ok(await ev(()=>GroveShell.handle().id||GroveShell.handle().pid)===now.id,'same-day reopen keeps it '+i)}
// Day 4 is today: Roll live
await ev(()=>GroveShell.tool('live','Today'));await W(2500);ok(/Day 4 of 5/.test(await ev(()=>document.body.innerText)),'Today = Day 4');
// past day: go to Day 3? Day 3 has no shots; use Day 4 with the clock a day ahead instead
await ev(()=>sessionStorage.setItem('off',String(86400000)));await p.reload();await p.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await W(6000);
// tomorrow it would refresh again: confirm, then test past-day controls on the new fresh one's yesterday? -> instead drive GroveLive directly on Day 4 of a sample made 'today' while clock = tomorrow is impossible (it refreshes). Use API:
const id2=await ev(()=>GroveShell.handle().id||GroveShell.handle().pid);ok(id2!==now.id,'next day refreshes again');
console.log('checks',n,'failed',fails,'errors',errs.slice(0,3));await b.close();
