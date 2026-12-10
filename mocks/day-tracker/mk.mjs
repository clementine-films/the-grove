import {chromium} from 'playwright-core';
const OUT='/home/claude/mock/out';import fs from 'fs';fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1.5,serviceWorkers:'block'});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(String(e)));
const W=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
await page.goto('http://127.0.0.1:8000/');await page.waitForFunction(()=>window.CFAccount);
await ev(async()=>{await CFAccount.create(`arsh${Date.now()}@example.com`,'testtest1','Arsh')});
await page.reload();await page.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await W(2500);
await ev(()=>GroveHome.sample());
await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(3000);
const inj=async()=>{await page.addScriptTag({path:'/home/claude/mock/icon.js'});await page.addScriptTag({path:'/home/claude/mock/mock.js'})};
// tools row: add Day Tracker after Call Sheets
const row=(on)=>ev((on)=>{const sub=document.querySelector('#gSub');if(!sub)return;const cs=[...sub.querySelectorAll('button.tb')].find(x=>x.textContent==='Call Sheets');sub.querySelectorAll('.dtrow').forEach(x=>x.remove());const n=cs.cloneNode(true);n.classList.add('dtrow');n.innerHTML='<span class="dt-dot" style="width:7px;height:7px;margin-right:6px;box-shadow:none;vertical-align:1px"></span>Day Tracker (LIVE)';n.className='tb dtrow'+(on==='dt'?' on':'');cs.after(n);if(on==='dt')sub.querySelectorAll('button.tb.on').forEach(x=>{if(x!==n)x.classList.remove('on')})},on);
// 1 stage page
await ev(()=>GroveShell.stage('phys'));await W(2500);await inj();
await ev(()=>{const lab=[...document.querySelectorAll('*')].find(e=>e.children.length===0&&e.textContent.trim()==='Call Sheets'&&e.closest('main,#main,.sp-pg')&&!e.closest('#gSub'));let t=lab;while(t&&t.tagName!=='BUTTON'&&!(t.parentElement&&t.parentElement.children.length>3))t=t.parentElement;
 const n=t.cloneNode(true);t.after(n);const g=n.querySelector('svg g[filter]')||n.querySelector('svg');g.innerHTML=window.DT_ICON;
 const l=[...n.querySelectorAll('*')].find(e=>e.children.length===0&&e.textContent.trim()==='Call Sheets');l.innerHTML='<span class="dt-dot" style="width:8px;height:8px;margin-right:6px;box-shadow:none;vertical-align:1px"></span>Day Tracker (LIVE)'});
await row('');await W(500);
await page.screenshot({path:OUT+'/1 Physical Production stage page.png',clip:{x:0,y:0,width:1440,height:800}});
// icon close-up
await ev(()=>{const d=document.createElement('div');d.id='ic';d.style.cssText='position:fixed;inset:0;z-index:9999;background:#fbf9f5;display:flex;gap:40px;align-items:center;justify-content:center';
 const tiles=[...document.querySelectorAll('svg g[filter]')].map(g=>g.closest('button,div[onclick],a')).filter(Boolean);const dt=tiles.find(x=>x.textContent.includes('Day Tracker'));const c=dt.cloneNode(true);c.style.transform='scale(2.2)';c.style.transformOrigin='center';d.appendChild(c);document.body.appendChild(d)});
await W(400);await page.screenshot({path:OUT+'/2 Day Tracker icon.png',clip:{x:420,y:200,width:600,height:600}});
await ev(()=>document.getElementById('ic').remove());
// 2 Day Tracker laptop
await ev(()=>GroveShell.tool('seq','Day Shooting Order'));await W(3000);await inj();await row('dt');
const tool=async(html,crumb,side)=>ev(([html,crumb,side])=>{const m=document.querySelector('#main');m.innerHTML=html;
 const c=[...document.querySelectorAll('.top *')].find(e=>e.children.length===0&&e.textContent.trim()==='Shot List Sequencer');if(c)c.textContent=crumb;
 const hdr=[...document.querySelectorAll('*')].find(e=>e.children.length===0&&['Shots','Day Tracker'].includes(e.textContent.trim())&&!e.closest('#main'));const nav=hdr.parentElement;
 if(!window._L){window._H=hdr.cloneNode(true);window._L=[...nav.querySelectorAll('*')].find(e=>e.children.length===0&&e.textContent.trim()==='Shot List').closest('a,button,div').cloneNode(true);window._A=[...nav.querySelectorAll('*')].find(e=>e.children.length===0&&e.textContent.trim()==='Day Shooting Order').closest('a,button,div').cloneNode(true)}const H=window._H,L=window._L,act=window._A;
 if(side){nav.innerHTML='';for(const [g,items] of side){const h=H.cloneNode(true);h.textContent=g;nav.appendChild(h);for(const [it,on] of items){const x=(on?act:L).cloneNode(true);x.textContent=it;nav.appendChild(x)}}}
 },[html,crumb,side]);
const SIDE=[['Day Tracker',[['Today',1],['Past days',0],['Pace',0]]]];
await tool(await ev(()=>DT.live()),'Day Tracker (LIVE)',SIDE);await W(600);
await page.setViewportSize({width:1440,height:1250});await W(400);
await page.screenshot({path:OUT+'/3 Day Tracker - laptop.png'});
await tool(await ev(()=>DT.live('10D')),'Day Tracker (LIVE)',SIDE);await W(400);
const bx=await page.$eval('.dt-menu',e=>{const r=e.closest('tr').getBoundingClientRect();return r});
await page.screenshot({path:OUT+'/4 Day Tracker - shot menu.png',clip:{x:200,y:Math.max(0,bx.y-140),width:1240,height:420}});
// ahead card
await ev(()=>{document.querySelector('.dt-grid > div:last-child').innerHTML=DT.ahead()+document.querySelector('.dt-grid > div:last-child').innerHTML});
// priorities
await page.setViewportSize({width:1440,height:1000});
await ev(()=>GroveShell.tool('seq','Shot List'));await W(2500);await inj();await row('');
await tool(await ev(()=>DT.prio()),'Shot List Sequencer',[['Shots',[['Shot List',0],['Priorities',1],['Lighting Plan',0],['Day Shooting Order',0]]],['Totals',[['Scene Totals',0],['Equipment',0]]],['Setup',[['Timing',0]]],['Check',[['Checks',0]]],['Share',[['Printouts',0]]]]);await W(500);
await page.setViewportSize({width:1440,height:980});await W(300);
await page.screenshot({path:OUT+'/5 Priorities tab (Sequencer).png'});
// phone
const ph=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'});const pp=await ph.newPage();
await pp.goto('http://127.0.0.1:8000/');await W(2500);
await pp.addScriptTag({path:'/home/claude/mock/icon.js'});await pp.addScriptTag({path:'/home/claude/mock/mock.js'});
await pp.evaluate(()=>{document.body.insertAdjacentHTML('beforeend',DT.phone())});await W(800);
await pp.screenshot({path:OUT+'/6 Day Tracker - phone.png'});
await pp.evaluate(()=>{document.body.insertAdjacentHTML('beforeend',DT.phoneRoutes())});await W(500);
await pp.screenshot({path:OUT+'/7 Phone - get back on time.png',fullPage:false});
console.log('errs',errs);await b.close();
