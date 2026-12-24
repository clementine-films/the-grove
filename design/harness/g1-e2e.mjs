// G1 · Build In Shot Plot, the one tab, cameras and Suggested, with the REAL Shot Plot on one test account (emulators only). The Grove :8000, Shot Plot :8002.
// node g1-e2e.mjs [out]   W / HH for size, BLANK=1 for a blank production. Mouse first, then keys; controls twice; leave, come back, refresh.
import {chromium} from 'playwright-core';import fs from 'fs';
const out=process.argv[2]||'g1e';fs.mkdirSync(out,{recursive:true});const W=+(process.env.W||1440),HH=+(process.env.HH||900),PH=W<700,BL=!!process.env.BLANK;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:W,height:HH},serviceWorkers:'block',hasTouch:PH,isMobile:PH});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
await ctx.route(/fonts\.googleapis|fonts\.gstatic|www\.google\.com|firebaseio\.com|tile\.openstreetmap|arcgisonline|nominatim|open-meteo/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
await ctx.route(/8002\/cf-account\.js/,r=>r.fulfill({path:'/home/claude/the-grove/cf-account.js',contentType:'application/javascript'}));
let pass=0,fail=0;const errs=[];const ok=(n,c,x)=>{c?pass++:fail++;console.log(c?'ok':'FAIL',n,c||x===undefined?'':JSON.stringify(x))};
const G=await ctx.newPage();G.setDefaultTimeout(30000);G.on('pageerror',e=>errs.push('GROVE '+String(e.stack||e)));
const w=ms=>G.waitForTimeout(ms);const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<(ms||25000)){try{if(await f())return true}catch(x){}await w(300)}return false};
const ev=(f,a)=>G.evaluate(f,a);const email=`sps${Date.now()}@example.com`;
let S;const sv=(f,a)=>S.evaluate(f,a);
const opened=[];ctx.on('page',async p=>{opened.push(p.url());});
// the live address is answered by the copy on :8002, so a Shot Plot opened from here is the real one
await ctx.route(/clementine-films\.github\.io\/shot-plot/,r=>{const u=r.request().url();if(r.request().isNavigationRequest())opened.push(u);r.fulfill({status:302,headers:{location:u.replace(/https:\/\/clementine-films\.github\.io\/shot-plot\//,'http://127.0.0.1:8002/')},body:''})});
try{
await G.goto('http://127.0.0.1:8000/');await G.waitForFunction(()=>window.CFAccount);await ev(async e=>{await CFAccount.create(e,'testtest1','Arsh')},email);await G.reload();
await G.waitForFunction(()=>window.GroveHome&&window.GroveShell);await w(2500);
if(BL){await ev(()=>GroveShell.newProduction());await w(1000);await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-28')});await ev(()=>GroveShell.npCreate());await G.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&document.querySelector('#gShell:not([hidden])'));await w(3500)}
else{await ev(()=>GroveHome.sample());await G.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'));await w(4000)}
await ev(()=>GroveShell.tool('seq','Shot List'));await w(2500);
S=await ctx.newPage();S.setDefaultTimeout(30000);S.on('pageerror',e=>errs.push('SP '+String(e.stack||e)));
await S.goto('http://127.0.0.1:8002/');await S.waitForFunction(()=>window.CFAccount);await sv(async e=>{try{await CFAccount.signIn(e,'testtest1')}catch(x){}},email);await w(3000);
await sv(()=>{P=normalize({title:'Orchard Hours',scenes:[]});projId='plan'+Date.now().toString(36);fixView();changed(true)});await w(2500);
const key=await sv(()=>gvKey());
await ev(async k=>{const h=GroveBoard.handle();const st=Object.assign({},h.doc.settings||{},{sp:[{id:k,title:'Orchard Hours',team:false,by:CFAccount.user().uid,at:Date.now()}]});h.doc.settings=st;await h.update({settings:st});render()},key);await w(800);
await sv(()=>{GV.prodsAt=0;return gsSub()});await w(1500);
const is=async(n,p,f,a)=>{let v;try{v=await p.evaluate(f,a)}catch(x){v=String(x).slice(0,200)}ok(n,v===true,v)};const uis=async(n,f)=>ok(n,await until(f,20000));
const pagesSP=()=>ctx.pages().filter(p=>/8002|shot-plot/.test(p.url()));
const tool=async p=>{await G.bringToFront();await ev(p=>GroveShell.tool('seq',p),p);await w(1500)};
// ---- Build: every scene on the Light ID, with Send's links (GS7)
await tool('Lighting Plan');const L=await ev(()=>Object.keys(SEQ.key).find(l=>new Set(Object.values(SEQ.shots).filter(x=>x.light===l).map(x=>String(x.sc))).size>0));
await ev(L=>{const x=Object.values(SEQ.shots).find(x=>x.light!==L&&String(x.sc)!==String(Object.values(SEQ.shots).find(y=>y.light===L).sc));x.light=L;render()},L);await w(600);
const mine=await ev(L=>Object.values(SEQ.shots).filter(x=>x.light===L).map(x=>({id:x.id,sc:String(x.sc),n:x.sc+x.sh})),L);ok('the Light ID has shots of two scenes',new Set(mine.map(x=>x.sc)).size===2,mine);
await ev(L=>lpOpen(L),L);await w(500);const B=()=>G.locator('#pp button',{hasText:/Build In Shot Plot|Open In Shot Plot Again/}).first();await G.screenshot({path:out+'/build.png'});await S.close();
{const [np]=await Promise.all([ctx.waitForEvent('page'),B().click()]);S=np}S.setDefaultTimeout(30000);S.on('pageerror',e=>errs.push('SP '+String(e.stack||e)));
await uis('Build opens Shot Plot, signed in, on the plan',()=>sv(()=>window.CFAccount&&typeof allShots==='function'&&gvKey&&!!P));
ok('its address names the plan, its owner and the production',/[?&]plot=/.test(opened.at(-1))&&/[?&]by=/.test(opened.at(-1))&&/[?&]grove=/.test(opened.at(-1))&&/[?&]build=/.test(opened.at(-1)),(opened.at(-1)||'').slice(0,200));
await uis('every shot of both scenes arrives, linked',()=>sv(M=>M.every(m=>allShots().some(x=>x.sh.grove&&x.sh.grove.id===m.id)),mine));await w(3000);
ok('each once',await sv(M=>M.every(m=>allShots().filter(x=>x.sh.grove&&x.sh.grove.id===m.id||x.sh.num===m.n).length===1),mine),await sv(()=>P.scenes.map(s=>s.num+':'+s.setups.map(u=>u.name+'='+u.shots.map(x=>x.num+(x.grove?'*':''))).join('|'))));
ok('both scenes are there once',await sv(M=>[...new Set(M.map(m=>m.sc))].every(k=>P.scenes.filter(s=>String(s.num)===k).length===1),mine),await sv(()=>P.scenes.map(s=>s.num)));
await S.screenshot({path:out+'/built.png'});
await G.bringToFront();await uis('here they are marked sent and linked',()=>ev(M=>M.every(m=>SEQ.shots[m.id].spk&&SEQ.shots[m.id].spx),mine));
await is('no card right after a Build, rows as they were (GS5)',G,()=>!document.querySelector('.spi-gc'));
// ---- one tab (GS9)
const n1=pagesSP().length;for(let i=0;i<2;i++){await G.bringToFront();await B().click();await w(2500);ok('Build again uses the same tab '+(i+1),pagesSP().length===n1,pagesSP().map(p=>p.url().slice(0,90)))}
await uis('the tab is alive on the plan',()=>sv(()=>allShots().length>0));ok('still each once after building again',await sv(M=>M.every(m=>allShots().filter(x=>x.sh.grove&&x.sh.grove.id===m.id).length===1),mine));
await G.bringToFront();const hd=G.locator('header a,.top a',{hasText:/^Shot Plot$/}).first();if(await hd.count()&&await hd.isVisible()){for(let i=0;i<2;i++){await hd.click();await w(1500);await G.bringToFront()}ok('the header’s Shot Plot: the same tab',pagesSP().length===n1,pagesSP().length)}else console.log('    header link not on screen at this size');
// ---- cameras (GS11 / Q1): draw a camera for a sent shot: lens, support, move follow; its words don't
const m0=mine[0];await S.bringToFront();await sv(()=>{GV.prodsAt=0;return gsSub()});
const was=await ev(id=>{const x=SEQ.shots[id];return JSON.stringify([x.sh,x.act,x.type,x.cast])},m0.id);
await sv(n=>{const r=allShots().find(x=>x.sh.grove&&x.sh.grove.id===n);gotoShot(r.sh.id);snap();r.sh.desc='Typed in Shot Plot';r.sh.size='ECU';r.sh.items.push(newItem('camera',0,8,{r:-90,cam:'A',scope:'shot'}));changed(true)},m0.id);await w(500);await sv(n=>{const r=allShots().find(x=>x.sh.grove&&x.sh.grove.id===n);snap();const c=gsCam(r.sh);c.lens=21;c.lensId='zf21';c.support='Handheld';r.sh.move='Pan';changed(true)},m0.id);await sv(()=>gvSoon(50));
await G.bringToFront();await uis('a camera drawn there: the lens is on the Shot List',()=>ev(id=>/21/.test(SEQ.shots[id].lens||''),m0.id));await uis('and its support and move',()=>ev(id=>SEQ.shots[id].rig==='Handheld'&&SEQ.shots[id].mv.join()==='Pan',m0.id));
ok('letter, action, size and cast are not touched',await ev(id=>{const x=SEQ.shots[id];return JSON.stringify([x.sh,x.act,x.type,x.cast])},m0.id)===was,[was,await ev(id=>{const x=SEQ.shots[id];return [x.sh,x.act,x.type,x.cast]},m0.id)]);
// ---- a shot made there waits in Suggested (Q2)
await sv(n=>{const r=allShots().find(x=>x.sh.grove&&x.sh.grove.id===n);snap();const s=JSON.parse(JSON.stringify(r.sh));s.id='newshot1';s.num=r.sc.num+'Z';s.desc='Made in Shot Plot';delete s.grove;s.items=(s.items||[]).map((i,k)=>Object.assign(i,{id:'nk'+k}));r.su.shots.push(s);changed(true)},m0.id);await sv(()=>gvSoon(50));await G.bringToFront();
const c0=await ev(()=>Object.keys(SEQ.shots).length);await uis('a shot made there is suggested',()=>ev(()=>GroveSPI.suggested().some(g=>g.s.id==='newshot1')));ok('it counts nowhere yet',await ev(()=>Object.keys(SEQ.shots).length)===c0);
await tool('Shot List');const q=G.locator(`tr.sdq-r[data-sg="${m0.sc}"]`);await q.scrollIntoViewIfNeeded();await q.locator('.sdq-h').click();await w(300);await G.screenshot({path:out+'/suggested.png'});await q.locator('button',{hasText:/^Add$/}).click();await w(800);
await is('Add: a real shot, with the next free letter',G,()=>{const x=Object.values(SEQ.shots).find(x=>x.spx==='newshot1');return !!x&&x.act==='Made in Shot Plot'&&/^[A-HJ-NP-Z]+$/.test(x.sh)&&x.sh!=='Z'||x});
await S.bringToFront();const nid=await ev(()=>(Object.values(SEQ.shots).find(x=>x.spx==='newshot1')||{}).id);await uis('Shot Plot ties it to that shot, once',()=>sv(id=>allShots().filter(x=>x.sh.id==='newshot1'&&x.sh.grove&&x.sh.grove.id===id).length===1&&allShots().filter(x=>x.sh.grove&&x.sh.grove.id===id).length===1,nid));
await G.bringToFront();await w(1500);await is('and it isn’t suggested again',G,()=>!GroveSPI.suggested().length);
// ---- refresh both: nothing doubles, nothing waits
await G.reload();await G.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&typeof SEQ!=='undefined'&&SEQ.key,null,{timeout:60000});await w(4000);await tool('Lighting Plan');ok('after a refresh: the same shots, no card',await ev(()=>Object.keys(SEQ.shots).length)===c0+1&&await ev(()=>!document.querySelector('.spi-gc')));
await ev(L=>lpOpen(L),L);await w(500);const n2=pagesSP().length;await B().click();await w(2500);ok('after a refresh, still the same tab',pagesSP().length===n2,pagesSP().length);
}catch(x){fail++;console.log('CRASH',String(x.stack||x).slice(0,700));await G.screenshot({path:out+'/crash-g.png'}).catch(()=>{});if(S)await S.screenshot({path:out+'/crash-s.png'}).catch(()=>{})}
console.log(pass,'passed',fail,'failed');if(errs.length)console.log('PAGE ERRORS\n'+[...new Set(errs)].slice(0,10).join('\n'));await b.close();
