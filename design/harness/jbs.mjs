import {chromium} from 'playwright-core';import fs from 'fs';
const out=process.argv[2]||'jb';fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const W=+(process.env.W||1440),Hh=+(process.env.HH||1000);
const ctx=await browser.newContext({viewport:{width:W,height:Hh},deviceScaleFactor:process.env.DSF?+process.env.DSF:1,serviceWorkers:'block',hasTouch:W<700,isMobile:W<700});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
await ctx.route(/tile\.openstreetmap|arcgisonline|nominatim|open-meteo|google\.com/,async r=>{await new Promise(z=>setTimeout(z,600));r.fulfill({status:200,contentType:"text/plain",body:""})});
const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(String(e.stack||e)));page.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load resource/.test(m.text()))errs.push(m.text())});
await page.goto('http://127.0.0.1:'+(process.env.PORT||8000)+'/');await page.waitForFunction(()=>window.CFAccount);
await page.evaluate(async e=>{await CFAccount.create(e,'testtest1','Arsh')},`arsh${Date.now()}@example.com`);await page.reload();
await page.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await page.waitForTimeout(2500);
if(!process.env.BLANK){await page.evaluate(()=>GroveHome.sample());await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await page.waitForTimeout(4000);await page.addScriptTag({path:'jbfix.js'})}
const res=[];const ok=(n,c)=>{res.push([n,!!c]);console.log(c?"ok":"FAIL",n)};
const shot=async n=>page.screenshot({path:`${out}/${n}.png`,fullPage:!!process.env.FULL});
const step=(await import(process.env.STEPS||'./jbsteps.mjs')).default;
try{await step(page,ok,shot,errs)}catch(e){console.log('STEP ERROR',e.stack||e);await shot('error')}
console.log(res.filter(r=>r[1]).length,'passed',res.filter(r=>!r[1]).length,'failed');
if(errs.length)console.log('PAGE ERRORS\n'+[...new Set(errs)].slice(0,15).join('\n'));
await browser.close();
