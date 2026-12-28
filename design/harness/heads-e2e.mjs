// Headings end to end (Dec 28): one typed in The Grove prints and goes to Script Desk and back; one corrected in Script Desk prints in The Grove; the newer wins.
// Script Desk (:8001) + The Grove (:8000), one test account, a real link. node heads-e2e.mjs out
import {chromium} from 'playwright-core';import fs from 'fs';
const out=process.argv[2]||'headse2e';fs.mkdirSync(out,{recursive:true});
const W=+(process.env.W||1440),HH=+(process.env.HH||900);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:W,height:HH},serviceWorkers:'block',hasTouch:W<700,isMobile:W<700});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true,firestore:'127.0.0.1:8080'}});
await ctx.route(/fonts\.googleapis|fonts\.gstatic|www\.google\.com|firebaseio\.com|tile\.openstreetmap|arcgisonline|nominatim|open-meteo/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
let pass=0,fail=0;const ok=(n,c)=>{c?pass++:fail++;console.log(c?'ok':'FAIL',n)};const errs=[];
const A=await ctx.newPage();A.setDefaultTimeout(40000);A.on('pageerror',e=>errs.push('SD '+String(e.stack||e)));
const G=await ctx.newPage();G.setDefaultTimeout(60000);G.on('pageerror',e=>errs.push('GROVE '+String(e.stack||e)));
const w=ms=>A.waitForTimeout(ms);const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<(ms||30000)){try{if(await f())return true}catch(x){}await w(600)}return false};
const email=`sr${Date.now()}@example.com`;
const TXT=`Title: Rename Test

1 INT. KITCHEN - NIGHT 1

SARAH
Turn that down.

NURSE
Room four.

2 EXT. PARK - DAY 2

SARAH
Every day.

3 INT. CAR - CONTINUOUS 3

SARAH
Drive.
`;
await A.goto('http://127.0.0.1:8001/');await A.waitForFunction(()=>window.CFAccount);await A.evaluate(async e=>{await CFAccount.create(e,'testtest1','Arsh')},email);await A.reload();await A.waitForFunction(()=>window.CFAccount&&typeof setScript==='function');await w(4000);
const sid=await A.evaluate(t=>{const r=parseText(t);const id='s'+Date.now().toString(36);setScript({v:1,id,nyu:false,title:'Rename Test',updated:Date.now(),R:54,els:r.els,sc:{},an:[],chunks:0},false);return id},TXT);await w(2000);
await A.evaluate(()=>{scheduleSave()});await w(1500);await A.evaluate(()=>linkPush(S.id));
ok('SD keeps its ready-made copy',await until(()=>A.evaluate(async()=>(await COL.doc('l_'+S.id).get()).exists)));
await G.goto('http://127.0.0.1:8000/');await G.waitForFunction(()=>window.CFAccount);await G.evaluate(async e=>{await CFAccount.signIn(e,'testtest1')},email);await G.reload();await G.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await G.waitForTimeout(2500);
await G.evaluate(()=>GroveShell.newProduction());await G.waitForTimeout(1200);await G.evaluate(()=>{GroveShell.np('title','Rename Test')});await G.evaluate(()=>GroveShell.npCreate());
await G.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Rename Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await G.waitForTimeout(2500);
await G.evaluate(()=>GroveShell.tool('sched'));await G.waitForTimeout(2500);
await G.evaluate(id=>GroveBoard.sdLink(GroveBoard.handle(),id),sid);await G.waitForTimeout(3000);
ok('Grove took the script in',await until(()=>G.evaluate(()=>Object.values(CAST).some(c=>c.ch==='SARAH'))));
const H=n=>G.evaluate(n=>GroveLined.headText(n),n);const raw=n=>G.evaluate(n=>GroveLined.lines(n)[0].t,n);
await G.waitForTimeout(1500);await G.mouse.click(Math.min(700,W-5),5);console.log(await raw('1'),'|',await raw('3'));
ok('as written before anything is typed',await H('1')===await raw('1')&&await H('3')===await raw('3'));
const sdHd=(num,f,v)=>A.evaluate(([n,f,v])=>{const s=SC.find(s=>String(s.num)===n);hdSet(s,f,v);renderAll(true);scheduleSave()},[num,f,v]).then(()=>w(2000)).then(()=>A.evaluate(()=>linkPush(S.id)));
await G.evaluate(()=>{setSet('1','Cellar','');setS('3','dn','DAWN')});ok('typed in The Grove, it prints',/CELLAR - NIGHT$/.test(await H('1'))&&/CAR - DAWN$/.test(await H('3')));
ok('Script Desk takes it',await until(()=>A.evaluate(()=>{const s=SC.find(s=>String(s.num)==='1');return /CELLAR/.test(s.set)}),40000));
await A.evaluate(()=>{const s=SC.find(s=>String(s.num)==='2');scState(s).dayNote='x';scheduleSave()});await w(1500);await A.evaluate(()=>linkPush(S.id));await w(6000);
ok('after the round trip it still prints: '+await H('1')+' · '+await H('3'),/CELLAR - NIGHT$/.test(await H('1'))&&/CAR - DAWN$/.test(await H('3')));
await sdHd('2','set','BEACH');ok('corrected in Script Desk, it prints here',await until(async()=>/BEACH - DAY$/.test(await H('2')),40000));
await sdHd('1','set','ATTIC');ok('the newer edit wins',await until(async()=>/ATTIC - NIGHT$/.test(await H('1')),40000));
await sdHd('3','tod','NIGHT');ok('a time of day typed there over CONTINUOUS prints',await until(async()=>/CAR - NIGHT$/.test(await H('3')),40000));
await G.waitForTimeout(1500);await G.reload();await G.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await G.waitForTimeout(4000);await G.evaluate(()=>GroveShell.tool('sched'));await G.waitForTimeout(2500);ok('refresh keeps them',/ATTIC/.test(await H('1'))&&/BEACH/.test(await H('2'))&&/CAR - NIGHT$/.test(await H('3')));
await A.evaluate(()=>{for(const n of ['1','2','3']){const s=SC.find(s=>String(s.num)===n);delete scState(s).hd}renderAll(true);scheduleSave()});await w(2000);await A.evaluate(()=>linkPush(S.id));
const back=await until(async()=>await H('2')===await raw('2'),30000);ok('Use What’s Written there: the written line again',back);console.log(await H('1'),'|',await H('3'));
if(errs.length)console.log(errs.slice(0,6).join('\n'));ok('no page errors',!errs.length);
console.log(pass,'passed',fail,'failed');await b.close();
