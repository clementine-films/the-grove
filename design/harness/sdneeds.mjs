// Script Desk side of Location Needs ↔ The Grove (Dec 14). Cloud harness only. Run: node sdneeds.mjs  (Script Desk served on :8001)
import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:+(process.env.W||1440),height:1000},serviceWorkers:'block'});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
await ctx.route(/fonts\.googleapis|fonts\.gstatic|www\.google\.com|firebaseio\.com/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
// Script Desk's cf-account.js has no Firestore emulator switch; The Grove's copy is the same file with it
await ctx.route(/cf-account\.js/,r=>r.fulfill({path:'/home/claude/the-grove/cf-account.js',contentType:'application/javascript'}));
const p=await ctx.newPage();p.setDefaultTimeout(30000);const errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e)));
let pass=0,fail=0;const ok=(n,c)=>{c?pass++:fail++;console.log(c?'ok':'FAIL',n)};const w=ms=>p.waitForTimeout(ms);const ev=(f,x)=>p.evaluate(f,x);
await p.goto('http://127.0.0.1:8001/');await p.waitForFunction(()=>window.CFAccount);
await ev(async e=>{await CFAccount.create(e,'testtest1','Arsh')},`sd${Date.now()}@example.com`);await p.reload();await p.waitForFunction(()=>window.CFAccount&&typeof setScript==='function');await w(4000);
await ev(()=>{const r=parseText(SAMPLE);setScript({v:1,id:'s'+Date.now().toString(36),nyu:false,title:'Needs Test',updated:Date.now(),R:54,els:r.els,sc:{},an:[],chunks:0},false)});await w(2500);
ok('a script is open with scenes and an account',await ev(()=>!!COL&&SC.length>2&&!S.sample));
const s0=await ev(()=>({set:SC[0].set,num:SC[0].num,other:(SC.find(s=>setKey(s)!==setKey(SC[0]))||{}).set}));
await ev(()=>{cur=0;addNeed(SC[0],'brownstone with a stoop');addNeed(SC[0],'bay window')});await w(600);
const LD=()=>ev(()=>{const d=linkData('all',true);return {needs:d.needs,gone:d.needsGone}});
ok('the link carries each set’s needs with their ids',await LD().then(d=>d.needs.length===1&&d.needs[0].set===s0.set&&d.needs[0].L.length===2&&d.needs[0].L[0].x==='brownstone with a stoop'&&!!d.needs[0].L[0].id&&Array.isArray(d.gone)));
// reword in place (Scene panel)
await ev(()=>{renderAll(true)});await w(500);
const chip=p.locator('.lnChip .lnTx').first();
if(await chip.count()){await chip.scrollIntoViewIfNeeded();await chip.click();await w(300);ok('clicking a need’s words opens them in place',await p.locator('.lnChip .lnEd').count()===1);
  await p.keyboard.press('Escape');await w(400);ok('Esc leaves it as it was',await ev(()=>needsOf(SC[0])[0].x==='brownstone with a stoop'&&!needsOf(SC[0])[0].ed));
  await p.locator('.lnChip .lnTx').first().click();await w(300);await p.locator('.lnChip .lnEd').fill('brownstone, wide stoop');await p.keyboard.press('Enter');await w(500);
  ok('Enter keeps the new words, same id, marked as reworded here',await ev(()=>{const n=needsOf(SC[0])[0];return n.x==='brownstone, wide stoop'&&n.ed>0}));
  await p.locator('.lnChip .lnTx').first().click();await w(300);await p.locator('.lnChip .lnEd').fill('bay window');await p.keyboard.press('Enter');await w(500);
  ok('rewording into words already on the list changes nothing',await ev(()=>needsOf(SC[0])[0].x==='brownstone, wide stoop'));
  await p.locator('.lnChip .lnTx').first().click();await w(300);await p.locator('.lnChip .lnEd').fill('brownstone with a wide stoop');await p.locator('#needIn').click();await w(500);
  ok('clicking away keeps it too',await ev(()=>needsOf(SC[0])[0].x==='brownstone with a wide stoop'));
}else ok('the Scene panel shows the need chips',false);
const ids=await ev(()=>needsOf(SC[0]).map(n=>n.id));const ed0=await ev(()=>needsOf(SC[0])[0].ed);
// The Grove: adds one to this set and one to another set, rewords the second need, and an older reword of the first must lose
await ev(async([ids,s0,ed0])=>{await COL.doc('g_'+S.id).set({kind:'g',n:[{set:String(s0.set).toUpperCase(),id:'gabc',x:'South-facing',ed:Date.now()},{set:String(s0.other).toUpperCase(),id:'gdef',x:'room for a dolly',ed:Date.now()},{set:String(s0.set).toUpperCase(),id:ids[1],x:'bay window facing the street',ed:Date.now()},{set:String(s0.set).toUpperCase(),id:ids[0],x:'older words from The Grove',ed:ed0-5000}],nx:[]});await linkPull(S.id)},[ids,s0,ed0]);await w(800);
ok('a need added in The Grove lands on the same set with the same id',await ev(()=>needsOf(SC[0]).some(n=>n.id==='gabc'&&n.x==='South-facing'&&n.gEd>0)));
ok('one added for another set lands on that set',await ev(()=>{const s=SC.find(s=>setKey(s)!==setKey(SC[0]));return needsOf(s).some(n=>n.id==='gdef')}));
ok('a need reworded in The Grove takes the new words',await ev(id=>needsOf(SC[0]).find(n=>n.id===id).x==='bay window facing the street',ids[1]));
ok('an older Grove edit does not undo a newer reword here, and is marked as seen',await ev(id=>{const n=needsOf(SC[0]).find(n=>n.id===id);return n.x==='brownstone with a wide stoop'&&n.gEd>0},ids[0]));
await ev(async()=>{await linkPull(S.id)});await w(500);ok('pulling again adds nothing twice',await ev(()=>needsOf(SC[0]).length===3));
ok('the link now sends them back with gEd, so The Grove knows they landed',await LD().then(d=>d.needs.find(n=>n.set===s0.set).L.find(z=>z.id==='gabc').gEd>0&&d.needs.length===2));
// removed in The Grove
await ev(async()=>{await COL.doc('g_'+S.id).update({nx:['gabc']});await linkPull(S.id)});await w(600);
ok('a need removed in The Grove comes off here',await ev(()=>!needsOf(SC[0]).some(n=>n.id==='gabc')&&needsOf(SC[0]).length===2));
// removed here: stays removed even though The Grove's copy still lists it
await ev(()=>{renderAll(true)});await w(400);const sName=await ev(()=>{const s=SC.find(s=>setKey(s)!==setKey(SC[0]));cur=SC.indexOf(s);renderAll(true);return s.set});await w(500);
const rm=p.locator('[data-rmneed]').first();await rm.scrollIntoViewIfNeeded();await rm.click();await w(500);
ok('removing one here remembers it',await ev(()=>(S.gGone||[]).includes('gdef')&&!Object.values(S.locNeeds).flat().some(n=>n.id==='gdef')));
await ev(async()=>{await linkPull(S.id)});await w(500);ok('The Grove’s waiting copy does not bring it back',await ev(()=>!Object.values(S.locNeeds).flat().some(n=>n.id==='gdef')));
ok('the link tells The Grove it was removed here',await LD().then(d=>d.gone.includes('gdef')));
ok('special scene tags from The Grove still come in (unchanged path)',await ev(async()=>{const num=String(SC[0].num);await COL.doc('g_'+S.id).update({t:{[num]:{safe:[{id:'gs1',cat:'Other',note:'x',ed:1}]}},x:[]});await linkPull(S.id);return ((S.sc[SC[0].key]||{}).safe||[]).some(t=>t.id==='gs1')}));
await p.screenshot({path:'out/sd-needs.png'});
ok('no page errors',!errs.length);console.log(pass,'passed',fail,'failed');if(errs.length)console.log(errs.slice(0,5).join('\n'));await b.close();
