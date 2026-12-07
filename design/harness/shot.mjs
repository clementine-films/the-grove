// The Grove test harness: emulators (auth 9099, firestore 8080) + a static server for the repo + Chrome via playwright-core.
// Signs up a test account, clicks Home's "Open the sample" (data/sample-orchard-hours.js — the same file the live site uses),
// then runs the steps given in a JSON list and screenshots each.
// usage: node shot.mjs steps.json outdir
import {chromium} from 'playwright-core';
import fs from 'fs';
const [,,stepsFile,out='shots']=process.argv;
const steps=stepsFile?JSON.parse(fs.readFileSync(stepsFile,'utf8')):[];
fs.mkdirSync(out,{recursive:true});
const BASE=process.env.BASE||'http://127.0.0.1:8000/';
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1,serviceWorkers:'block',acceptDownloads:true});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
const page=await ctx.newPage();
const errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await page.goto(BASE);
await page.waitForFunction(()=>window.CFAccount);
const email=`arsh${Date.now()}@example.com`;
await page.evaluate(async e=>{await CFAccount.create(e,'testtest1','Arsh')},email);
await page.reload();
await page.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});
await page.waitForTimeout(2500);
await page.evaluate(()=>GroveHome.sample());
await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});
await page.waitForTimeout(4000);
let i=0;
for(const s of steps){i++;
  try{
    if(s.js)await page.evaluate(s.js);
    if(s.click)await page.click(s.click);
    await page.waitForTimeout(s.wait||1500);
    if(s.tall){const h=await page.evaluate(()=>{const m=document.querySelector('#main');return m?Math.ceil(m.scrollHeight)+120:1000});await page.setViewportSize({width:1440,height:Math.max(1000,h)});await page.waitForTimeout(500)}
    if(s.shot){const o={path:`${out}/${s.shot}.png`,fullPage:!!s.full};if(s.clip)o.clip=s.clip;await page.screenshot(o)}
    if(s.tall)await page.setViewportSize({width:1440,height:1000});
    if(s.eval){const r=await page.evaluate(s.eval);console.log(s.shot||'eval',JSON.stringify(r))}
  }catch(x){console.log('STEP',i,'failed',String(x).slice(0,300))}}
if(errs.length)console.log('PAGE ERRORS\n'+[...new Set(errs)].slice(0,20).join('\n'));
await browser.close();
