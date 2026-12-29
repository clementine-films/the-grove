import {chromium} from 'playwright-core';import fs from 'fs';
const out=process.argv[2]||'jb';fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const W=+(process.env.W||1440),Hh=+(process.env.HH||1000);
const ctx=await browser.newContext({viewport:{width:W,height:Hh},deviceScaleFactor:process.env.DSF?+process.env.DSF:1,serviceWorkers:'block',hasTouch:W<700||!!process.env.TOUCH||!!process.env.TOUCH,isMobile:W<700});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
// CLOCK=9: the page thinks it's 9 AM today (tests of what's still possible to decide depend on the hour)
if(process.env.CLOCK){const d=new Date();d.setHours(+process.env.CLOCK,0,0,0);await ctx.addInitScript(off=>{const D=Date;const N=function(...a){return new.target?(a.length?new D(...a):new D(D.now()+off)):new D(D.now()+off).toString()};N.prototype=D.prototype;N.now=()=>D.now()+off;N.parse=D.parse;N.UTC=D.UTC;window.Date=N},d-Date.now())}
await ctx.route(/tile\.openstreetmap|arcgisonline|nominatim|open-meteo|google\.com/,r=>r.fulfill({status:200,contentType:'text/plain',body:''}));
const FD='/home/claude/the-grove/design/print-four/fonts/';const FF=(f,w,st,n)=>`@font-face{font-family:"${f}";font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${fs.readFileSync(FD+n+'.woff2').toString('base64')})}`;
const FCSS=FF('EB Garamond','400 800','normal','eb-garamond-latin-600-normal')+FF('EB Garamond','500 800','italic','eb-garamond-latin-600-italic')+FF('EB Garamond','400','italic','../../print-group4/fonts/eb-garamond-latin-400-italic')+FF('Lato',400,'normal','lato-latin-400-normal')+FF('Lato',700,'normal','lato-latin-700-normal')+FF('Lato',900,'normal','lato-latin-900-normal');
await ctx.route(/fonts\.googleapis\.com/,r=>r.fulfill({status:200,contentType:'text/css',headers:{'access-control-allow-origin':'*'},body:FCSS}));
// the Schedule folds every day but today's (Dec 28). The older tests work in every day, so they start with all of them open; FOLD=1 leaves them as a person finds them
if(!process.env.FOLD)await ctx.addInitScript(()=>{const t=setInterval(()=>{try{if(window.GroveSched&&PROD&&GroveBoard.tool()==='sched'&&!P.dayFold&&!sessionStorage.dfOpen&&Object.keys(DAYS).length){sessionStorage.dfOpen=1;const o={};for(const d in DAYS)o[d]=0;P.dayFold=o;render()}}catch(x){}},40)});
if(process.env.SAMPLEJS)await ctx.route(/sample-orchard-hours\.js/,r=>r.fulfill({path:process.env.SAMPLEJS,contentType:'text/javascript'}));
const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(String(e.stack||e)));page.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load resource/.test(m.text()))errs.push(m.text())});
await page.goto('http://127.0.0.1:'+(process.env.PORT||8000)+'/');await page.waitForFunction(()=>window.CFAccount);
await page.evaluate(async e=>{await CFAccount.create(e,'testtest1','Arsh')},`arsh${Date.now()}@example.com`);await page.reload();
await page.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await page.waitForTimeout(2500);
if(!process.env.BLANK){await page.evaluate(()=>GroveHome.sample());await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await page.waitForTimeout(4000);{if(process.env.KEEPTRV)await page.evaluate(()=>{window.__keepTrv=1});if(!process.env.SAMPLEJS)await page.addScriptTag({path:'jbfix.js'});await page.waitForTimeout(600)}}
const res=[];const ok=(n,c)=>{res.push([n,!!c]);console.log(c?"ok":"FAIL",n)};
const shot=async n=>page.screenshot({path:`${out}/${n}.png`,fullPage:!!process.env.FULL});
const step=(await import(process.env.STEPS||'./jbsteps.mjs')).default;
try{await step(page,ok,shot,errs)}catch(e){console.log('STEP ERROR',e.stack||e);await shot('error')}
console.log(res.filter(r=>r[1]).length,'passed',res.filter(r=>!r[1]).length,'failed');
if(errs.length)console.log('PAGE ERRORS\n'+[...new Set(errs)].slice(0,15).join('\n'));
await browser.close();
