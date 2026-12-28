// An older draft (Dec 28): The Grove and Shot Plot offer only the current one, the older says it isn't sending, and synopses written on it
// are offered in the newest draft's Review. Script Desk :8001 + The Grove :8000 on one test account. W=390 HH=844 too. node olddraft-e2e.mjs out
import {chromium} from 'playwright-core';import fs from 'fs';
const out=process.argv[2]||'olddraft';fs.mkdirSync(out,{recursive:true});const W=+(process.env.W||1440),HH=+(process.env.HH||900);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:W,height:HH},serviceWorkers:'block',hasTouch:W<700,isMobile:W<700});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true,firestore:'127.0.0.1:8080'}});
await ctx.route(/fonts\.googleapis|fonts\.gstatic|www\.google\.com|firebaseio\.com|tile\.openstreetmap|arcgisonline|nominatim|open-meteo/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:fail++;console.log(c?'ok':'FAIL',n,c?'':JSON.stringify(x??''))};const errs=[];
const A=await ctx.newPage();A.setDefaultTimeout(40000);A.on('pageerror',e=>errs.push('SD '+String(e.stack||e)));
const G=await ctx.newPage();G.setDefaultTimeout(60000);G.on('pageerror',e=>errs.push('GROVE '+String(e.stack||e)));
const w=ms=>A.waitForTimeout(ms);const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<(ms||30000)){try{if(await f())return true}catch(x){}await w(500)}return false};
const email=`od${Date.now()}@example.com`;
const T1='Title: Two Drafts\n\n1 INT. KITCHEN - NIGHT 1\n\nSARAH\nTurn that down.\n\n2 EXT. PARK - DAY 2\n\nSARAH\nEvery day.\n\n3 INT. HALL - DAY 3\n\nSARAH\nNobody here.\n\n4 INT. ATTIC - DAY 4\n\nSARAH\nDusty.\n';
const T2=T1.replace('Every day.','Every single day of the year.');
await A.goto('http://127.0.0.1:8001/');await A.waitForFunction(()=>window.CFAccount);await A.evaluate(async e=>{await CFAccount.create(e,'testtest1','Arsh')},email);await A.reload();await A.waitForFunction(()=>window.CFAccount&&typeof setScript==='function');await w(4000);
const d1=await A.evaluate(t=>{const r=parseText(t);const id='s'+Date.now().toString(36);setScript({v:1,id,nyu:false,title:'Two Drafts',updated:Date.now(),R:54,els:r.els,sc:{},an:[],chunks:0},false);return id},T1);
await A.evaluate(()=>{synSet(SC[3],'Attic, first draft.');scheduleSave()});
ok('draft 1 sent its copy',await until(()=>A.evaluate(async()=>(await COL.doc('l_'+S.id).get()).data().kind==='lm')));
await G.goto('http://127.0.0.1:8000/');await G.waitForFunction(()=>window.CFAccount);await G.evaluate(async e=>{await CFAccount.signIn(e,'testtest1')},email);await G.reload();await G.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await G.waitForTimeout(2500);
const list=()=>G.evaluate(async()=>(await GroveSD.scripts()).map(x=>x.id));
ok('one draft: it is offered',JSON.stringify(await list())===JSON.stringify([d1]),await list());
await A.evaluate(t=>{importMode={label:'Draft 2'};return finishDraft(parseText(t))},T2);
for(let k=0;k<30;k++){if(await A.$('#dfGo')){await A.click('#dfGo');break}if(await A.$('#dfNext'))await A.click('#dfNext');await w(400)}
await until(()=>A.evaluate(()=>S.draft==='Draft 2'));const d2=await A.evaluate(()=>S.id);
ok('two drafts: only the newest is offered',await until(async()=>JSON.stringify(await list())===JSON.stringify([d2])),await list());
ok('Shot Plot is offered only the newest too',await until(()=>A.evaluate(async d=>{const x=(await COL.doc('l_'+d).get()).data();return x.kind==='lg'&&x.own===0},d1)));
await G.evaluate(()=>GroveShell.newProduction());await G.waitForTimeout(1200);await G.evaluate(()=>{GroveShell.np('title','Two Drafts')});await G.evaluate(()=>GroveShell.npCreate());
await G.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Two Drafts'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await G.waitForTimeout(2500);
await G.evaluate(()=>GroveShell.tool('sched'));await G.waitForTimeout(2500);await G.evaluate(id=>GroveBoard.sdLink(GroveBoard.handle(),id),d2);
const g=()=>G.evaluate(()=>({d:PROD.sd&&PROD.sd.draft,s:Object.fromEntries(Object.keys(S).map(n=>[n,S[n].syn||'']))}));
ok('linked',await until(async()=>(await g()).d==='Draft 2'));
const shut=()=>A.evaluate(()=>{const m=document.querySelector('#modal.open [data-close]');if(m)m.click()});await shut();
// a synopsis of its own on draft 2, scene 2
await A.evaluate(()=>{synSet(SC[1],'Typed on two.');renderAll(true);scheduleSave()});await w(1500);
const open=async id=>{await A.evaluate(()=>openDrafts());await A.waitForSelector(`[data-dopen="${id}"]`);await w(500);await A.locator(`[data-dopen="${id}"]`).click();await until(()=>A.evaluate(i=>S.id===i,id));await w(1200);await shut();await w(3500)};
const box=()=>A.evaluate(()=>{lkDraw();return $('#lkBox').innerText.replace(/\s+/g,' ')});
ok('the newest says Sent',/Sent/.test(await box())&&!/Older Draft/.test(await box()),await box());
await open(d1);{const x=await box();ok('the older one says it isn’t sending',(x.match(/Older Draft, Not Sending/g)||[]).length>=1&&!/Sent at|Not Linked/.test(x),x)}
await A.locator('#bScript').click();await w(700);await A.screenshot({path:`${out}/older-${W}.png`});await A.keyboard.press('Escape');await A.evaluate(()=>closeMenus());
ok('draft 1 is offered nothing',await A.evaluate(()=>!rvAll().some(x=>x.g==='syn'&&x.cur!==undefined&&x.id&&(S.sc[x.syn.key]||{}).synIn)));
// written by typing, the way she does
await A.evaluate(()=>{if(!V.side){V.side=true;applyUI()}V.tab='scene';setCur(0,true);renderSide()});await w(600);
await A.evaluate(()=>{const d=$('#fSyn').closest('details');if(d)d.open=true});
if(W<700)await A.evaluate(()=>{V.side=true;V.nav=false;applyUI();renderSide()});await w(300);
await A.locator('#fSyn').scrollIntoViewIfNeeded().catch(()=>{});await A.evaluate(()=>{const t=$('#fSyn');t.value='Sarah wants quiet.';t.dispatchEvent(new Event('input',{bubbles:true}))});
await A.evaluate(()=>{synSet(SC[1],'Park, from one.');synSet(SC[2],'Hall, from one.');renderAll(true);scheduleSave()});await w(2500);
await w(22000);ok('nothing went to The Grove from it',(await g()).s['1']===''&&(await g()).d==='Draft 2',await g());
await open(d2);const wait=()=>A.evaluate(()=>SC.map(s=>[s.syn||'',((S.sc[s.key]||{}).synIn||{}).x||'']));
const want=[['','Sarah wants quiet.'],['Typed on two.','Park, from one.'],['','Hall, from one.'],['Attic, first draft.','']];
ok('all three wait in draft 2, beside the one typed there; the one it already has isn’t asked',await until(async()=>JSON.stringify(await wait())===JSON.stringify(want),15000),await wait());
await A.evaluate(()=>{V.tab='review';V.side=true;if(V.narrow)V.nav=false;V.rvF='syn';applyUI();renderSide()});await w(800);await A.screenshot({path:`${out}/review-${W}.png`});
ok('offering isn’t a step of Undo',await A.evaluate(()=>{const n=undoStack.length;uCommit();return undoStack.length===n}));
await A.reload();await A.waitForFunction(()=>typeof S!=='undefined'&&S&&SC.length===4);await w(5000);ok('a refresh keeps them, once each',JSON.stringify(await wait())===JSON.stringify(want),await wait());
await A.evaluate(()=>rvAll().find(x=>x.g==='syn'&&x.syn.num=='3').no());await w(400);
await A.evaluate(()=>{V.tab='review';V.side=true;if(V.narrow)V.nav=false;V.rvF='syn';applyUI();renderSide()});await w(500);for(let k=0;k<2;k++){await A.locator('#panel [data-rvy]').first().click();await w(500)}
ok('✓ takes the other two',JSON.stringify((await wait()).map(x=>x[0]))===JSON.stringify(['Sarah wants quiet.','Park, from one.','','Attic, first draft.']),await wait());
ok('they reach The Grove',await until(async()=>{const x=(await g()).s;return x['1']==='Sarah wants quiet.'&&x['2']==='Park, from one.'}),await g());
await open(d1);await open(d2);ok('✕ isn’t asked again',(await wait()).every(x=>!x[1]),await wait());
await A.evaluate(()=>{synSet(SC[0],'Newer on two.');renderAll(true);scheduleSave()});await w(1500);await open(d1);await open(d2);ok('one written later on draft 2 stays',(await wait())[0].join('|')==='Newer on two.|',await wait());
await open(d1);await A.evaluate(()=>{synSet(SC[2],'Hall, again.');scheduleSave()});await w(1500);await open(d2);ok('new words on draft 1 are offered',await until(async()=>(await wait())[2][1]==='Hall, again.',9000),await wait());
// without a time on it (written before this build)
await open(d1);await A.evaluate(()=>{const t=scState(SC[2]);t.syn='Hall, untimed.';delete t.synAt;SC[2].syn=t.syn;const u=scState(SC[1]);u.syn='Park, untimed.';delete u.synAt;scheduleSave()});await w(1500);await open(d2);
await A.evaluate(()=>{const t=scState(SC[2]);delete t.synIn;delete t.synAt;delete t.synOld;scheduleSave()});await w(1500);await open(d1);await open(d2);{const x=await wait();ok('ones written before today: a blank scene is offered, a filled one keeps its own',x[2][1]==='Hall, untimed.'&&x[1][1]==='',x)}
// the script tab in The Grove
await G.evaluate(()=>{GroveShell.tool('sched','Schedule')});await G.waitForTimeout(900);await G.evaluate(()=>{selSc='1';render()});await G.waitForTimeout(600);
await G.evaluate(()=>{const b=[...document.querySelectorAll('#pp button,#pp [onclick]')].find(x=>x.textContent.trim()==='Script');if(b)b.click()});await G.waitForTimeout(900);
{const x=await G.evaluate(()=>document.querySelector('#pp').innerText);ok('the Script tab is the page alone',/Turn that down/i.test(x)&&!/as it reads|Read-only/.test(x),x.slice(0,300))}await G.screenshot({path:`${out}/script-${W}.png`});
// draft 2 deleted: draft 1 is current again
await open(d1);await A.evaluate(async id=>{await deleteScript({id,chunks:1})},d2);await A.evaluate(()=>linkPush(S.id));
ok('with draft 2 deleted, draft 1 is offered and sends',await until(async()=>JSON.stringify(await list())===JSON.stringify([d1]),45000)&&!/Older Draft/.test(await box()),[await list(),await box()]);
ok('no page errors',!errs.length,errs.slice(0,4));console.log(pass,'passed',fail,'failed');await b.close();
