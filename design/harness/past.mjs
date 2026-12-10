import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'America/New_York'});
await ctx.addInitScript(()=>{const D=Date;window.__RD=D;const off=-86400000;class FD extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off)}static now(){return D.now()+off}};window.Date=FD});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));const W=ms=>p.waitForTimeout(ms);const ev=(f,a)=>p.evaluate(f,a);
let n=0,fails=0;const ok=(c,l,x)=>{n++;if(!c){fails++;console.log('FAIL',l,x!==undefined?JSON.stringify(x):'')}};
await p.goto('http://127.0.0.1:8000/');await p.waitForFunction(()=>window.CFAccount);
await ev(async()=>{await CFAccount.create(`q${Date.now()}@example.com`,'testtest1','Arsh')});
await p.reload();await p.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await W(2500);
await ev(()=>GroveHome.sample());await p.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);
await ev(()=>{window.Date=window.__RD});   // the real day: the sample's Day 4 is now yesterday
await ev(()=>GroveLive.go(4));await W(2500);
const tap=async sel=>{const el=await p.$(sel);if(!el)return false;const bx=await el.boundingBox();await p.touchscreen.tap(bx.x+bx.width/2,bx.y+bx.height/2);await W(1200);return true};
const txt=()=>ev(()=>document.body.innerText);
ok(/Day 4 of 5/.test(await txt()),'on Day 4 (yesterday)');
await p.screenshot({path:'/home/claude/shots/phone/30-past.png'});
// a step: opens Step times
for(let i=0;i<2;i++){ok(await tap('.lv-st:has-text("Rehearsal")'),'tap Rehearsal '+i);ok(await p.$('.lv-dlg h3:has-text("Step times")'),'Step times opens '+i);if(i===0)await p.screenshot({path:'/home/claude/shots/phone/31-past-step.png'});await ev(()=>GroveLive.dlgClose());await W(800);ok(!(await p.$('.lv-dlg')),'closes '+i)}
// Roll: shows the takes box
const roll=await p.$('button:text-is("ROLL"), button:text-is("Roll")');console.log('roll button on past day:',!!roll);
if(roll){for(let i=0;i<2;i++){await tap('button:text-is("ROLL"), button:text-is("Roll")');ok(await p.$('.lv-tcin input'),'Roll → type takes '+i);await p.keyboard.press('Escape');await W(500);await tap('.lv-pc2 h3, .lv-now');}}
else ok(/Type takes/.test(await txt()),'past day offers Type takes');
console.log('checks',n,'failed',fails,'errors',errs.slice(0,3));await b.close();
