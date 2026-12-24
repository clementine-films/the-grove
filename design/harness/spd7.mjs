// speed timings: PORT W RATE PROD=sample|big OUT=file node spd7.mjs
import {start,signIn} from './lib7.mjs';import fs from 'fs';
const E=process.env,PORT=E.PORT||8013,W=+(E.W||1440),RATE=+(E.RATE||(W<700?4:2)),PROD=E.PROD||'big';const A=JSON.parse(fs.readFileSync(E.ACCT||'acct.json'));const pid=A[PROD];const base=`http://127.0.0.1:${PORT}/`;
const {browser,ctx,page,errs}=await start({W});const R={port:PORT,W,RATE,prod:PROD};const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:null};
await page.addInitScript(()=>{window.__lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push([e.startTime,e.duration]))).observe({type:'longtask',buffered:true})}catch(e){}window.__ev=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(/keydown|input|pointer(down|up)|click|mouseup/.test(e.name))__ev.push([e.name,e.startTime,e.duration])})).observe({type:'event',durationThreshold:16,buffered:true})}catch(e){}
 window.__busy=t=>Math.round(__lt.filter(x=>x[0]+x[1]>t).reduce((s,x)=>s+x[1],0))});
await signIn(page,base,A.email);await page.waitForFunction(()=>window.GroveHome&&window.GroveShell);await page.waitForTimeout(2500);
const cdp=await ctx.newCDPSession(page);await cdp.send('Network.enable');let jsB=0,fsB=0,jsN=0;const rq=new Map();
cdp.on('Network.requestWillBeSent',e=>rq.set(e.requestId,e.request.url));cdp.on('Network.loadingFinished',e=>{const u=rq.get(e.requestId)||'';if(u.startsWith(base)&&/\.(js|html|json)(\?|$)|\/$/.test(u)){jsB+=e.encodedDataLength;if(/\.js/.test(u))jsN++}});cdp.on('Network.dataReceived',e=>{const u=rq.get(e.requestId)||'';if(/:8080/.test(u))fsB+=e.encodedDataLength||e.dataLength});
const net=on=>cdp.send('Network.emulateNetworkConditions',on?{offline:false,latency:30,downloadThroughput:25e6/8,uploadThroughput:8e6/8}:{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
const cpu=r=>cdp.send('Emulation.setCPUThrottlingRate',{rate:r});
await page.evaluate(()=>{if(GroveShell.handle())GroveShell.home()}).catch(()=>{});await page.waitForTimeout(1500);
// 1. first open: nothing kept on the device, then the Productions list
await net(1);await cpu(RATE);const L=[],LJ=[];
for(let i=0;i<3;i++){await cdp.send('Network.clearBrowserCache');jsB=jsN=0;const t=Date.now();await page.goto(base,{waitUntil:'commit'});await page.waitForFunction(()=>{const b=document.getElementById('ghBody');return b&&b.offsetParent&&/Large|Orchard/.test(b.textContent)},null,{timeout:90000,polling:50});L.push(Date.now()-t);await page.waitForTimeout(1200)}
R.firstList=med(L);R.jsKB=Math.round(jsB/1024);R.jsFiles=jsN;
// 2. open the production from the list to a drawn Hub
await net(0);await page.waitForTimeout(500);fsB=0;
R.openHub=await page.evaluate(async id=>{const t=performance.now();GroveShell.open(id);while(!(GroveShell.handle()&&document.querySelector('#gShell:not([hidden]) .hub, #gShell:not([hidden]) main, #gShell:not([hidden]) .gs-body')&&document.querySelector('#gShell:not([hidden])').textContent.length>600))await new Promise(r=>setTimeout(r,16));const d=performance.now()-t;await new Promise(r=>setTimeout(r,4000));return {ms:Math.round(d),busy:__busy(t)}},pid);
await page.waitForTimeout(1500);R.hubFsKB=Math.round(fsB/1024);
R.mem=null;
// refresh inside the production, files kept
{const X=[];for(let i=0;i<3;i++){const t=Date.now();await page.reload({waitUntil:'commit'});await page.waitForFunction(()=>{const g=document.querySelector('#gShell');return window.GroveShell&&GroveShell.handle()&&g&&!g.hidden&&g.textContent.length>600},null,{timeout:90000,polling:50});X.push(Date.now()-t);await page.waitForTimeout(3500)}R.refreshHub=med(X)}
// 3. each tool: click to drawn, then how long the page stays busy after; first and second time
const tools=['sched','seq','budget','people','loc','clear','call','live','dpr','onset','needs','sb','tl','wrap','postsch','credits','rights','deliv','fest','hat'];R.tools={};
for(const t of tools){const one=async()=>page.evaluate(async t=>{const a=performance.now();GroveShell.tool(t);for(let i=0;i<3000;i++){if(GroveBoard.tool()===t&&document.getElementById('main').textContent.length>40&&!document.querySelector('.wrap').hidden)break;await new Promise(r=>setTimeout(r,4))}await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));const d=performance.now()-a;await new Promise(r=>setTimeout(r,3500));return [Math.round(d),__busy(a)]},t);
 try{const f=await one();await page.evaluate(()=>GroveShell.hub&&GroveShell.hub());await page.waitForTimeout(700);const s=await one();R.tools[t]={first:f[0],busy1:f[1],again:s[0],busy2:s[1]}}catch(e){R.tools[t]={err:String(e).slice(0,120)}}}
// back to the Hub from a tool
R.backHub=await page.evaluate(async()=>{const X=[];for(let i=0;i<3;i++){GroveShell.tool('sched','Schedule');await new Promise(r=>setTimeout(r,2500));const a=performance.now();GroveShell.hub();await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));const d=performance.now()-a;await new Promise(r=>setTimeout(r,2500));X.push([Math.round(d),__busy(a)])}return X[1]});
// 4. typing, real keys
R.type={};const type=async(n,tool,pg,sel,txt,pre)=>{try{await page.evaluate(([t,p])=>GroveShell.tool(t,p),[tool,pg]);await page.waitForTimeout(2500);if(pre){await page.evaluate(pre);await page.waitForTimeout(1500)}const el=page.locator(sel).first();await el.scrollIntoViewIfNeeded({timeout:4000});await el.click({timeout:4000});await page.waitForTimeout(900);
  const t0=await page.evaluate(()=>{__ev.length=0;return performance.now()});for(const c of txt){await page.keyboard.type(c);await page.waitForTimeout(230)}await page.waitForTimeout(2500);
  const r=await page.evaluate(t0=>{const k=__ev.filter(e=>e[0]==='keydown'||e[0]==='input').map(e=>e[2]);return {worst:Math.round(Math.max(0,...k)),slow:k.filter(x=>x>100).length,busy:__busy(t0)}},t0);R.type[n]=r;await page.keyboard.press('Escape').catch(()=>{})}catch(e){R.type[n]={err:String(e).slice(0,140)}}};
await type('Scene Data search','sched','Scene Data','.sdsearch','orch');
await type('Scene synopsis','sched','Scene Data','#main .sdt div.ci[contenteditable]','june ran');
await type('People search','people','Roster','#main input[type=search],#main input[placeholder*="earch"]','person');
await type('Casting search','people','Casting','#main input[type=search],#main input[placeholder*="earch"]','lee');
await type('Needs search','needs','Needs','#main input[type=search],#main input[placeholder*="earch"]','apple');
await type('Shot action','seq','Shot List','#main textarea, #main input[data-f="act"], #main .sl-in','june ran');
await type('Budget amount','budget','Budget','.bb-t [data-k$=".a"]','1234',"GroveBB.lvl('acct','3512')");
// 5. drag a strip on the Board
try{await page.evaluate(()=>GroveShell.tool('sched','Schedule'));await page.waitForTimeout(3000);if(W<700)throw 'touch';const hd=page.locator('.bd tr.strip .hd');const n=await hd.count();await hd.nth(2).scrollIntoViewIfNeeded();const b=await hd.nth(2).boundingBox();const b2=await hd.nth(4).boundingBox();
 await page.evaluate(()=>{window.__fr=[];let l=performance.now();window.__frOn=1;(function f(){const n=performance.now();__fr.push(n-l);l=n;if(window.__frOn)requestAnimationFrame(f)})()});
 await page.mouse.move(b.x+8,b.y+10);await page.mouse.down();for(let i=1;i<=20;i++){await page.mouse.move(b.x+8+i,b.y+10+(b2.y-b.y+14)*i/20);await page.waitForTimeout(25)}
 const drop=await page.evaluate(()=>{window.__d0=performance.now();return 0});const t=Date.now();await page.mouse.up();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0))));const dt=Date.now()-t;await page.waitForTimeout(3500);
 R.drag=await page.evaluate(()=>{window.__frOn=0;const f=__fr.slice(2);return {strips:document.querySelectorAll('.bd tr.strip').length,worstFrame:Math.round(Math.max(...f)),saveBusy:__busy(__d0)}});R.drag.drop=dt}catch(e){R.drag={err:String(e).slice(0,140)}}
// 6. sitting still for 10 s, and coming back to the tab
R.idle=await page.evaluate(async()=>{const a=performance.now();await new Promise(r=>setTimeout(r,10000));return __busy(a)});
{const m0=await cdp.send('Performance.enable').then(()=>cdp.send('Performance.getMetrics'));await page.waitForTimeout(10000);const m1=await cdp.send('Performance.getMetrics');const g=(m,k)=>m.metrics.find(x=>x.name===k).value;R.idleScriptMs=Math.round((g(m1,'ScriptDuration')-g(m0,'ScriptDuration'))*1000)}
{const p2=await ctx.newPage();await p2.goto('about:blank');await p2.bringToFront();await p2.waitForTimeout(3000);const a=await page.evaluate(()=>performance.now());const t=Date.now();await page.bringToFront();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0))));R.tabBack=Date.now()-t;await page.waitForTimeout(3000);R.tabBusy=await page.evaluate(a=>__busy(a),a);await p2.close()}
R.nodes=await page.evaluate(()=>document.querySelectorAll('*').length);
R.errs=errs.slice(0,4);console.log(JSON.stringify(R));if(E.OUT)fs.writeFileSync(E.OUT,JSON.stringify(R,null,1));await browser.close();
