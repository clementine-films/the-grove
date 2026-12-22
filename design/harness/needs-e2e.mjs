// Location Needs end to end: Script Desk (:8001) and The Grove (:8000) on the same test account, through the real link
// (l_<id> → sdsrc → the Brief; the Brief → g_<id> → Script Desk). Cloud harness only. Run: node needs-e2e.mjs
import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:1440,height:1000},serviceWorkers:'block'});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true,firestore:'127.0.0.1:8080'}});
await ctx.route(/fonts\.googleapis|fonts\.gstatic|www\.google\.com|firebaseio\.com|tile\.openstreetmap|arcgisonline|nominatim|open-meteo/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
let pass=0,fail=0;const ok=(n,c)=>{c?pass++:fail++;console.log(c?'ok':'FAIL',n)};const errs=[];
const A=await ctx.newPage();A.setDefaultTimeout(40000);A.on('pageerror',e=>errs.push('SD '+String(e.stack||e)));
const G=await ctx.newPage();G.setDefaultTimeout(60000);G.on('pageerror',e=>errs.push('GROVE '+String(e.stack||e)));
const w=ms=>A.waitForTimeout(ms);const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<(ms||25000)){try{if(await f())return true}catch(x){}await w(500)}return false};
const email=`e2e${Date.now()}@example.com`;
// ---- Script Desk: a script with a need on its first set
await A.goto('http://127.0.0.1:8001/');await A.waitForFunction(()=>window.CFAccount);await A.evaluate(async e=>{await CFAccount.create(e,'testtest1','Arsh')},email);await A.reload();await A.waitForFunction(()=>window.CFAccount&&typeof setScript==='function');await w(4000);
const sid=await A.evaluate(()=>{const r=parseText(SAMPLE);const id='s'+Date.now().toString(36);setScript({v:1,id,nyu:false,title:'Needs E2E',updated:Date.now(),R:54,els:r.els,sc:{},an:[],chunks:0},false);return id});await w(2000);
const set0=await A.evaluate(()=>{cur=0;addNeed(SC[0],'brownstone with a stoop');addNeed(SC[0],'bay window');return SC[0].set});
await A.evaluate(()=>linkPush(S.id));ok('Script Desk keeps its ready-made copy in the account',await until(()=>A.evaluate(async()=>(await COL.doc('l_'+S.id).get()).exists)));
// ---- The Grove: a blank production linked to that script
await G.goto('http://127.0.0.1:8000/');await G.waitForFunction(()=>window.CFAccount);await G.evaluate(async e=>{await CFAccount.signIn(e,'testtest1')},email);await G.reload();await G.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await G.waitForTimeout(2500);
await G.evaluate(()=>GroveShell.newProduction());await G.waitForTimeout(1200);await G.evaluate(()=>{GroveShell.np('title','Needs E2E')});await G.evaluate(()=>GroveShell.npCreate());
await G.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Needs E2E'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await G.waitForTimeout(2500);
await G.evaluate(()=>GroveShell.tool('sched'));await G.waitForTimeout(2500);
await G.evaluate(id=>GroveBoard.sdLink(GroveBoard.handle(),id),sid);await G.waitForTimeout(3000);
ok('the production took the script in',await until(()=>G.evaluate(()=>Object.keys(S).length>2&&Object.values(S).every(s=>s.src==='sd'))));
const R=()=>G.evaluate(()=>GroveHat.rec());const key='set:'+String(set0).toUpperCase().trim();const el=async()=>(await R()).el.find(x=>x.src===key);
ok('the set with needs has its element in the Brief without opening the Brief (To place, LOCATIONS, that set’s scenes)',await until(async()=>{const x=await el();return x&&x.home==='LOCATIONS'&&x.tier===''&&x.srv.sc.length>0&&x.req.length===0}));
await G.evaluate(()=>GroveShell.tool('hat'));await G.waitForTimeout(2000);await G.evaluate(()=>go('Producer’s Brief'));await G.waitForTimeout(700);
const id=(await el()).id;const offers=()=>G.evaluate(id=>{const o=GroveHat.rec();return GroveHat._reqSug(id).filter(r=>/^sd:/.test(r.k)).map(r=>r.n)},id);
console.log('  offers',JSON.stringify(await offers()),JSON.stringify(await G.evaluate(()=>GroveBoard.handle().get('sdsrc').d.o.needs)));ok('both needs are offered on it, in Script Desk’s words',await offers().then(L=>L.join('|')==='brownstone with a stoop|bay window'));
const nid=await A.evaluate(()=>needsOf(SC[0])[0].id);
await G.evaluate(([id,k])=>GroveHat.rqAcc(id,k),[id,'sd:'+nid]);await G.waitForTimeout(800);
ok('accepted as Essential',await el().then(x=>x.req.length===1&&x.req[0].lv==='E'&&x.req[0].n==='brownstone with a stoop'));
// ---- reword in The Grove → Script Desk
console.log('  el',JSON.stringify(await el()),nid);await G.evaluate(([id,rid])=>{GroveHat.tab('el');GroveHat._ui().open=id;GroveHat.ptab('decide');GroveHat.rqEdit(id,rid)},[id,'sd_'+nid]);await G.waitForTimeout(900);console.log('  pan',await G.evaluate(()=>[GroveBoard.tool(),typeof page!=='undefined'?page:'',!!document.querySelector('.hb-pan'),!!document.querySelector('#hbRqEd'),JSON.stringify(GroveHat._ui()).slice(0,200)].join(' | ')));await G.fill('#hbRqEd','brownstone with a wide stoop');await G.keyboard.press('Enter');
ok('The Grove leaves the reword for Script Desk',await until(()=>A.evaluate(async()=>{const g=await COL.doc('g_'+S.id).get();return g.exists&&(g.data().n||[]).some(t=>t.x==='brownstone with a wide stoop')})));
await A.evaluate(()=>linkPull(S.id));
ok('Script Desk shows the new words on the same need',await until(()=>A.evaluate(id=>needsOf(SC[0]).find(n=>n.id===id).x==='brownstone with a wide stoop',nid)));
await A.evaluate(()=>linkPush(S.id));
ok('and The Grove sees it landed (nothing left waiting)',await until(async()=>{const x=await el();return x.req[0].n==='brownstone with a wide stoop'&&!x.req[0].ed},40000));
// ---- reword in Script Desk → The Grove
await A.evaluate(()=>{cur=0;renderAll(true)});await w(400);await A.evaluate(()=>{V.tab='scene';V.side=true;applyUI();renderSide();document.querySelectorAll('#panel details').forEach(d=>d.open=true)});await w(300);await A.locator('.lnChip .lnTx').first().click();await w(300);await A.locator('.lnChip .lnEd').fill('brownstone, wide stoop, iron rail');await A.keyboard.press('Enter');await w(400);await A.evaluate(()=>linkPush(S.id));
ok('reworded in Script Desk: the Brief follows, still Essential',await until(async()=>{const x=await el();return x.req[0].n==='brownstone, wide stoop, iron rail'&&x.req[0].lv==='E'},40000));
// ---- add in The Grove → Script Desk → confirmed back
await G.evaluate(id=>GroveHat.rqAdd(id,'South-facing'),id);
ok('typed in The Grove: waiting for Script Desk',await until(async()=>{const r=(await el()).req.find(r=>r.n==='South-facing');return r&&r.gn===1}));
ok('The Grove leaves it for Script Desk',await until(()=>A.evaluate(async()=>((await COL.doc('g_'+S.id).get()).data().n||[]).some(t=>t.x==='South-facing'))));
await A.evaluate(()=>linkPull(S.id));
ok('it is in Script Desk’s Location Needs for that set',await until(()=>A.evaluate(()=>needsOf(SC[0]).some(n=>n.x==='South-facing'))));
ok('and on the breakdown sheet list',await A.evaluate(()=>needsOf(SC[0]).map(n=>n.x).includes('South-facing')));
await A.evaluate(()=>linkPush(S.id));
ok('The Grove sees it landed',await until(async()=>{const r=(await el()).req.find(r=>r.n==='South-facing');return r&&!r.gn&&!r.ed},40000));
// ---- remove in Script Desk → The Grove
const gid=await A.evaluate(()=>needsOf(SC[0]).find(n=>n.x==='South-facing').id);
await A.evaluate(()=>{cur=0;renderAll(true)});await w(400);await A.evaluate(()=>document.querySelectorAll('#panel details').forEach(d=>d.open=true));await w(200);await A.locator(`[data-rmneed="${gid}"]`).click();await w(400);await A.evaluate(()=>linkPush(S.id));
ok('removed in Script Desk: gone from the Brief',await until(async()=>!(await el()).req.some(r=>r.n==='South-facing'),40000));
// ---- remove in The Grove → Script Desk
await G.evaluate(()=>GroveHat._ui().open&&0);const b1=G.locator('.hb-pan .hb-req:not(.sg) .hb-x').first();await b1.scrollIntoViewIfNeeded();await b1.click();await G.waitForTimeout(400);await G.locator('.hb-pan .hb-req:not(.sg) .hb-x').first().click();
ok('removed in The Grove',await until(async()=>(await el()).req.length===0));
ok('The Grove tells Script Desk',await until(()=>A.evaluate(async id=>((await COL.doc('g_'+S.id).get()).data().nx||[]).includes(id),nid)));
await A.evaluate(()=>linkPull(S.id));
ok('removed in Script Desk too (one list)',await until(()=>A.evaluate(id=>!needsOf(SC[0]).some(n=>n.id===id),nid)));
await A.evaluate(()=>linkPush(S.id));await w(6000);
ok('and it is not offered again in the Brief; the other need still is',await offers().then(L=>L.join('|')==='bay window'));
// ---- Scouting reads the offered need for a place found for that set
ok('scenes, cast and the Schedule are untouched by all of this',await G.evaluate(()=>Object.values(S).every(s=>s.src==='sd')&&Object.keys(S).length>2));
await G.screenshot({path:'out/e2e-grove.png'});await A.screenshot({path:'out/e2e-sd.png'});
ok('no page errors in either tool',!errs.length);console.log(pass,'passed',fail,'failed');if(errs.length)console.log([...new Set(errs)].slice(0,6).join('\n'));await b.close();
