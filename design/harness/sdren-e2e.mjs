// P10 end to end: a character renamed in Script Desk keeps its cast number and actor in The Grove; one renamed in The
// Grove goes back to Script Desk and isn't undone. Script Desk (:8001) + The Grove (:8000), ONE test account, real link.
import {chromium} from 'playwright-core';import fs from 'fs';
const out=process.argv[2]||'sdren';fs.mkdirSync(out,{recursive:true});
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
const sarahK=await G.evaluate(()=>Object.keys(CAST).find(k=>CAST[k].ch==='SARAH'));
// her actor, typed in the cast panel
await G.evaluate(k=>{page='Elements';castSel=k;render()},sarahK);await G.waitForTimeout(600);
// the actor's home is the Roster (Dec 20): the cast panel's Actor is a link there
await G.locator('#pp .f',{hasText:'Actor'}).locator('.lfact a, .lfact button, .lfact [onclick]').first().click();await G.waitForTimeout(2000);
const act=G.locator('.gp-f',{hasText:/^Actor/}).locator('input').first();await act.click();await act.fill('Jane Doe');await G.keyboard.press('Tab');await G.waitForTimeout(1500);
await G.evaluate(()=>GroveShell.tool('sched'));await G.waitForTimeout(1500);
ok('Grove: actor typed on the Roster, from the cast panel',await G.evaluate(k=>actorOf(k)==='Jane Doe',sarahK));
// ---- Script Desk: rename SARAH → SARA in the element dialog
await A.evaluate(()=>openElement('cast|sarah'));await w(500);
await A.locator('#elName').fill('SARA');await A.keyboard.press('Enter');await w(1500);
await A.evaluate(()=>{scheduleSave()});await w(2000);await A.evaluate(()=>linkPush(S.id));
ok('SD: renamed',await A.evaluate(()=>SC.some(s=>sceneCast(s).some(c=>c.name==='SARA'))));
ok('Grove: SARA arrives as the same cast member (same number, actor kept)',await until(()=>G.evaluate(k=>CAST[k]&&CAST[k].ch==='SARA'&&actorOf(k)==='Jane Doe',sarahK),60000));
ok('Grove: no second cast member for the new name',await G.evaluate(()=>Object.values(CAST).filter(c=>c.ch==='SARA'||c.ch==='SARAH').length===1));
await G.screenshot({path:`${out}/grove-after-sd-rename.png`});
// ---- The Grove: rename NURSE → HEAD NURSE in the cast panel
const nurseK=await G.evaluate(()=>Object.keys(CAST).find(k=>CAST[k].ch==='NURSE'));
await G.evaluate(k=>{page='Elements';castSel=k;render()},nurseK);await G.waitForTimeout(500);
const ch=G.locator('#pp input').first();await ch.click();await ch.fill('Head Nurse');await G.keyboard.press('Tab');await G.waitForTimeout(2500);
ok('Grove: renamed here, waits for Script Desk',await G.evaluate(k=>CAST[k].ch==='HEAD NURSE'&&!!CAST[k].gch,nurseK));
// Script Desk takes it in (its own pull), then sends its next copy
ok('SD: takes the rename from The Grove',await until(async()=>{await A.evaluate(()=>linkPull(S.id));return A.evaluate(()=>SC.some(s=>sceneCast(s).some(c=>keyOf(c.name)==='head nurse')))},60000));
await A.evaluate(()=>{scheduleSave()});await w(2000);await A.evaluate(()=>linkPush(S.id));
ok('Grove: after Script Desk’s next copy, still HEAD NURSE, one cast member, marker cleared',await until(()=>G.evaluate(k=>CAST[k]&&CAST[k].ch==='HEAD NURSE'&&!CAST[k].gch&&Object.values(CAST).filter(c=>/NURSE/.test(c.ch)).length===1,nurseK),60000));
await G.screenshot({path:`${out}/grove-after-grove-rename.png`});await A.screenshot({path:`${out}/sd-after-grove-rename.png`});
// refresh both
await G.reload();await G.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await G.waitForTimeout(4000);
await G.evaluate(()=>GroveShell.tool('sched'));await G.waitForTimeout(2500);
ok('refresh: Grove keeps SARA (Jane Doe) and HEAD NURSE',await G.evaluate(([a,b])=>CAST[a]&&CAST[a].ch==='SARA'&&actorOf(a)==='Jane Doe'&&CAST[b]&&CAST[b].ch==='HEAD NURSE',[sarahK,nurseK]));
if(errs.length)console.log(errs.slice(0,6).join('\n'));ok('no page errors',!errs.length);
console.log(pass,'passed',fail,'failed');await b.close();
