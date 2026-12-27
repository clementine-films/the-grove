// IM9 end to end (Dec 27): a synopsis typed in The Grove stays when Script Desk accepts a different one; Script Desk's waits beside it.
// Script Desk (:8001) + The Grove (:8000), one test account, a real link. W=390 too. node sdsyn-e2e.mjs
import {chromium} from 'playwright-core';import fs from 'fs';
const out=process.argv[2]||'sdsyn';fs.mkdirSync(out,{recursive:true});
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
const syn=async(num,x)=>{await A.evaluate(([n,x])=>{const s=SC.find(s=>String(s.num)===n);scState(s).synIn={x};synTake({syn:s,x});scheduleSave();renderAll&&renderAll()},[num,x]).catch(async()=>A.evaluate(([n,x])=>{const s=SC.find(s=>String(s.num)===n);scState(s).syn=x;s.syn=x;scheduleSave()},[num,x]));await w(2000);await A.evaluate(()=>linkPush(S.id))};
const g=(n)=>G.evaluate(n=>({s:S[n].syn||'',n:S[n].synN||'',v:(S[n].sdv||{}).syn||''}),n);
const panel=async n=>{await G.evaluate(n=>{GroveShell.tool('sched','Schedule')},n);await G.waitForTimeout(900);await G.evaluate(n=>{selSc=n;render()},n);await G.waitForTimeout(600)};
await syn('1','SD one.');ok('a synopsis from Script Desk arrives where none was typed',await until(async()=>(await g('1')).s==='SD one.'));
await panel('1');const box=()=>G.locator('#pp .f:has(label:text-is("Synopsis")) textarea').first();
await box().click();await box().fill('Typed here.');await G.keyboard.press('Tab');await G.waitForTimeout(1500);ok('typed here',(await g('1')).s==='Typed here.');
await syn('1','SD two.');ok('a different one accepted there waits beside it',await until(async()=>{const x=await g('1');return x.n==='SD two.'&&x.s==='Typed here.'}));
await panel('1');const off=()=>G.locator('#pp [data-syn]');ok('both show',await off().count()===1&&/SD two\./.test(await off().innerText())&&await box().inputValue()==='Typed here.');await off().scrollIntoViewIfNeeded();await G.screenshot({path:`${out}/offer-${W}.png`});
await G.evaluate(()=>GroveShell.tool('people','Roster'));await G.waitForTimeout(900);await panel('1');ok('still there after leaving and coming back',await off().count()===1);
await off().locator('.crej').click();await G.waitForTimeout(1200);ok('✕ keeps the one typed here',(await g('1')).s==='Typed here.'&&await off().count()===0);
await A.evaluate(()=>{const s=SC.find(s=>String(s.num)==='2');scState(s).dayNote='x';scheduleSave()});await w(1500);await A.evaluate(()=>linkPush(S.id));await w(6000);ok('and it isn’t asked again by the next copy',!(await g('1')).n&&(await g('1')).s==='Typed here.');
await syn('1','SD three.');ok('a newer one is offered',await until(async()=>(await g('1')).n==='SD three.'));await panel('1');await off().locator('.cacc').click();await G.waitForTimeout(1200);ok('✦ uses it',(await g('1')).s==='SD three.'&&await off().count()===0);
await G.evaluate(()=>GroveKeys.undo());await G.waitForTimeout(1500);{const x=await g('1');ok('Undo brings back both',x.s==='Typed here.'&&x.n==='SD three.')}
await G.evaluate(()=>GroveSD.synTake('1',1));await G.waitForTimeout(1000);await syn('1','SD four.');ok('one that was used follows Script Desk again',await until(async()=>(await g('1')).s==='SD four.'));
await syn('2','SD, other scene.');ok('an untouched scene still just updates',await until(async()=>{const x=await g('2');return x.s==='SD, other scene.'&&!x.n}));
await G.waitForTimeout(1500);await G.reload();await G.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await G.waitForTimeout(4000);await G.evaluate(()=>GroveShell.tool('sched'));await G.waitForTimeout(2500);ok('refresh keeps them',(await g('1')).s==='SD four.');
if(errs.length)console.log(errs.slice(0,6).join('\n'));ok('no page errors',!errs.length);
console.log(pass,'passed',fail,'failed');await b.close();
