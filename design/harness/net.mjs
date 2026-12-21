// what the print window waits for: pictures still loading when window.print() is called (the seal is on by default)
import {chromium} from 'playwright-core';
const D=+(process.env.D||2500);const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const ctx=await b.newContext({viewport:{width:1440,height:1000},serviceWorkers:'block'});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});let slow=false;
await ctx.route(/tile\.openstreetmap|arcgisonline|nominatim|open-meteo|google\.com/,r=>r.fulfill({status:200,body:''}));
await ctx.route(/wm_.*\.png/,async r=>{if(slow)await new Promise(z=>setTimeout(z,D));r.continue()});
const p=await ctx.newPage();await p.goto('http://127.0.0.1:8000/');await p.waitForFunction(()=>window.CFAccount);await p.evaluate(e=>CFAccount.create(e,'testtest1','Arsh'),`n${Date.now()}@example.com`);await p.reload();
await p.waitForFunction(()=>window.GroveHome&&window.GroveShell);await p.waitForTimeout(2500);await p.evaluate(()=>GroveHome.sample());await p.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await p.waitForTimeout(4000);
await p.evaluate(()=>{window.print=()=>{const im=[...document.querySelectorAll('#prbody img')];const c=document.getElementById('prBusy');window.__r={at:performance.now()-window.__t0,waiting:im.filter(i=>!i.complete).length,card:!!(c&&!c.hidden),im};}});slow=true;
for(const [n,tool,pg,js] of [['Stripboard','sched','Schedule',"prQuick('strip',{})"],['Stripboard again','sched','Schedule',"prQuick('strip',{})"],['Shotlist Sequence','seq','Shot List','GrovePrint.print(sqPrSrc)']]){await p.evaluate(([t,g])=>GroveShell.tool(t,g),[tool,pg]);await p.waitForTimeout(1200);
 await p.evaluate(js=>{window.__r=null;window.__t0=performance.now();eval(js)},js);await p.waitForFunction(()=>window.__r,null,{timeout:60000});
 const q=await p.evaluate(async()=>{const r=window.__r;await Promise.all(r.im.map(i=>i.complete?0:new Promise(z=>{i.onload=i.onerror=z})));return {at:Math.round(r.at),w:r.waiting,card:r.card,all:Math.round(performance.now()-window.__t0)}});
 console.log(`${n}: print() at ${q.at} ms · pictures not there yet ${q.w} · progress card on screen ${q.card} · pictures all in at ${q.all} ms`);await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await p.waitForTimeout(400)}
await b.close();
