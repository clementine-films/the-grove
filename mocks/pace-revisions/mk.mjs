import {chromium} from 'playwright-core';
const OUT='/home/claude/mock/out';import fs from 'fs';fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1.5,serviceWorkers:'block',timezoneId:'America/New_York'});
await ctx.clock.install({time:new Date('2026-12-10T11:20:00-05:00')});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(String(e)));
const W=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
const inj=()=>page.addScriptTag({path:'/home/claude/mock/mock.js'});
const full=async(nm)=>{await W(400);await page.screenshot({path:`${OUT}/${nm}.png`,fullPage:true})};
await page.goto('http://127.0.0.1:8000/');await page.waitForFunction(()=>window.CFAccount);
await ev(async()=>{await CFAccount.create(`arsh${Date.now()}@example.com`,'testtest1','Arsh')});
await page.reload();await page.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await W(2500);
// ---- Pace Record (account level)
await ev(()=>GroveHome.tab('rules'));await W(800);await inj();
const pr=async(v,who,nm)=>{await ev(([v,who])=>{PR.tabs();PR.page(v,who)},[v,who]);await full(nm)};
await pr('all',null,'A1 Pace Record - all productions');
await pr('oh',null,'A2 Pace Record - one production');
await pr('all','Priya Kaur','A3 Pace Record - with one person');
await pr('empty',null,'A4 Pace Record - nothing tracked yet');
// ---- Revisions (sample)
await ev(()=>GroveHome.sample());
await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);
await ev(()=>GroveShell.tool('seq','Shot List'));await W(2500);await inj();
for(const [m,nm] of [['asshot','B1 Revisions - As shot'],['pink','B2 Revisions - pre-shoot revision, current for the day'],['edit','B3 Revisions - editing a pre-shoot revision'],['compare','B4 Revisions - compare two versions'],['master','B5 Revisions - master']]){
  await ev(m=>RV.page(m),m);await full(nm)}
await ev(()=>RV.page('blank'));await page.screenshot({path:`${OUT}/B7 Revisions - blank production.png`,clip:{x:0,y:0,width:1440,height:520}});
// ---- Day Tracker past day: As shot rows
await ctx.clock.setSystemTime(new Date('2026-12-11T09:30:00-05:00'));
await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&window.GroveBoard&&GroveBoard.tool(),null,{timeout:60000});await W(4000);
await ev(()=>GroveLive.openDay(4));await W(2500);await inj();await ev(()=>RV.asShot());await W(400);
await page.screenshot({path:`${OUT}/B6 Day Tracker past day - As shot.png`,clip:{x:0,y:0,width:1440,height:860}});
console.log('errs',errs);await b.close();
