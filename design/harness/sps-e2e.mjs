// Send To Shot Plot, both tools on ONE test account through the real link (emulators only). The Grove :8000, Shot Plot :8002.
// node sps-e2e.mjs [out]   W / HH for size, BLANK=1 for a blank production. Mouse first, then keys; controls twice; leave, come back, refresh.
// Copy of shot-plot tests/sps.mjs (Dec 25)
import {chromium} from 'playwright-core';import fs from 'fs';
const out=process.argv[2]||'sps';fs.mkdirSync(out,{recursive:true});const W=+(process.env.W||1440),HH=+(process.env.HH||900),PH=W<700,BL=!!process.env.BLANK;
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
await ctx.route(/clementine-films\.github\.io\/shot-plot/,r=>{opened.push(r.request().url());r.fulfill({status:200,contentType:'text/html',body:'ok'})});
try{
await G.goto('http://127.0.0.1:8000/');await G.waitForFunction(()=>window.CFAccount);await ev(async e=>{await CFAccount.create(e,'testtest1','Arsh')},email);await G.reload();
await G.waitForFunction(()=>window.GroveHome&&window.GroveShell);await w(2500);
if(BL){await ev(()=>GroveShell.newProduction());await w(1000);await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-28')});await ev(()=>GroveShell.npCreate());await G.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&document.querySelector('#gShell:not([hidden])'));await w(3500)}
else{await ev(()=>GroveHome.sample());await G.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'));await w(4000)}
await ev(()=>GroveShell.tool('seq','Shot List'));await w(2500);
ok('no button before a plan is linked',await ev(()=>![...document.querySelectorAll('.sqbar button')].some(b=>/Send To Shot Plot/.test(b.textContent))));
// ---- a plan in Shot Plot, on the same account
S=await ctx.newPage();S.setDefaultTimeout(30000);S.on('pageerror',e=>errs.push('SP '+String(e.stack||e)));
await S.goto('http://127.0.0.1:8002/');await S.waitForFunction(()=>window.CFAccount);await sv(async e=>{try{await CFAccount.signIn(e,'testtest1')}catch(x){}},email);await w(3000);
await sv(()=>{P=normalize({title:'Orchard Hours',scenes:[]});projId='plan'+Date.now().toString(36);fixView();changed(true)});await w(2500);
const key=await sv(()=>gvKey());
await ev(async k=>{const h=GroveBoard.handle();const st=Object.assign({},h.doc.settings||{},{sp:[{id:k,title:'Orchard Hours',team:false,by:'x',at:Date.now()}]});h.doc.settings=st;await h.update({settings:st});render()},key);await w(800);
await sv(()=>{GV.prodsAt=0;return gsSub()});
await G.bringToFront();
const btn=G.locator('.sqbar button',{hasText:'Send To Shot Plot'});ok('button beside Columns once a plan is linked',await btn.count()===1);
const num=(sc,sh)=>ev(([a,b])=>{const x=Object.values(SEQ.shots).find(x=>String(x.sc)===a&&x.sh===b);return x&&x.id},[sc,sh]);
if(BL){await btn.click();await w(300);ok('blank: window says there are no shots',await ev(()=>/No shots yet/.test(document.querySelector('.gs2p').textContent)&&document.querySelector('.gs2p .go').disabled));await G.screenshot({path:out+'/blank.png'});await G.keyboard.press('Escape');await w(200);ok('blank: Esc closes',await ev(()=>!document.querySelector('.gs2p.on')));
  await ev(()=>{const mk=(sc,sh,o)=>{const y=Object.assign(seqNew(seqId(),sc),{sh},o);SEQ.shots[y.id]=y;return y};mk('1','A',{act:'Master',type:['Wide'],lens:'35mm'});mk('1','B',{act:'Her hands',type:['Insert'],lens:'85mm',rig:'Sticks',mv:['Push In']});render()});await w(600);
  await btn.click();await w(300);ok('blank: two new shots, no Light ID',await ev(()=>/No Light ID/.test(document.querySelector('.gs2p').textContent)&&/Send 2 Shots/.test(document.querySelector('.gs2p .go').textContent)));await G.locator('.gs2p .go').click();await w(1500);
  ok('blank: they arrive in one setup',await until(()=>sv(()=>P.scenes.some(s=>s.num==='1'&&s.setups.length===2&&s.setups.every(isWait)&&s.setups.flatMap(u=>u.shots).map(x=>x.num).sort().join()==='1A,1B'))),await sv(()=>JSON.stringify(P).slice(0,900)));
  ok('blank: no Light ID is made here by it',await ev(()=>Object.keys(SEQ.key).length===0));await btn.click();await w(400);ok('blank: up to date after',await until(()=>ev(()=>{return document.querySelector('.gs2p .go').textContent==='Up To Date'})));await G.keyboard.press('Escape');
}else{
// ---- the window: every control twice, mouse then keys
for(let i=0;i<2;i++){await btn.click();await w(350);ok('opens '+(i+1),await ev(()=>!!document.querySelector('.gs2p.on .bx')));if(i===0){await G.locator('.gs2p .hd button').click();await w(200);ok('✕ closes',await ev(()=>!document.querySelector('.gs2p.on')))}}
const total=await ev(()=>Object.keys(SEQ.shots).length);ok('every shot listed as New',await ev(()=>[...document.querySelectorAll('.gs2p .st')].every(s=>s.textContent==='New')));ok('Send counts them',await ev(n=>document.querySelector('.gs2p .go').textContent===`Send ${n} Shots`,total));
await G.screenshot({path:out+'/window.png'});
ok('grouped by Light ID',await ev(()=>[...document.querySelectorAll('.gs2p .li')].map(x=>x.textContent).join()==='Light ID A,Light ID B,Light ID C'),await ev(()=>[...document.querySelectorAll('.gs2p .li')].map(x=>x.textContent).join()));
for(let i=0;i<2;i++){await G.locator('.gs2p [data-sc="6"]').click();await w(120);ok('scene unticked '+(i+1),await ev(n=>document.querySelector('.gs2p .go').textContent===`Send ${n-3} Shots`,total));await G.locator('.gs2p [data-sc="6"]').click();await w(120)}
const c14=await num('14','C');await G.locator(`.gs2p [data-id="${c14}"]`).click();await w(120);ok('one shot unticked: scene shows partly',await ev(n=>document.querySelector('.gs2p .go').textContent===`Send ${n-1} Shots`&&document.querySelector('.gs2p [data-sc="14"]').indeterminate,total));await G.locator(`.gs2p [data-id="${c14}"]`).click();
for(let i=0;i<2;i++){await G.locator('.gs2p [data-m="day"]').click();await w(150);ok('A Day '+(i+1),await ev(()=>!!document.querySelector('.gs2p select[data-k=day]')&&document.querySelector('.gs2p [data-m=day]').classList.contains('on')));await G.locator('.gs2p [data-m="sc"]').click();await w(150)}
ok('no Picked Shots when none are picked',await ev(()=>!document.querySelector('.gs2p [data-m=pick]')));
if(!PH){await G.keyboard.press('ArrowDown');const f1=await ev(()=>document.activeElement.dataset.sc);await G.keyboard.press('ArrowDown');const f2=await ev(()=>document.activeElement.dataset.id);ok('↓ goes through the list',f1==='6'&&!!f2,[f1,f2]);
  await G.keyboard.press('Space');await w(120);ok('Space unticks, the cursor stays',await ev(([f,n])=>document.activeElement.dataset.id===f&&document.querySelector('.gs2p .go').textContent===`Send ${n-1} Shots`,[f2,total]));await G.keyboard.press('Space');await w(120);
  for(let i=0;i<30;i++)await G.keyboard.press('Tab');ok('Tab stays in the window',await ev(()=>document.querySelector('.gs2p').contains(document.activeElement)))}
await G.keyboard.press('Escape');await w(200);ok('Esc closes',await ev(()=>!document.querySelector('.gs2p.on')));
// ---- picked shots: 6B, 14C, 14E from the bar
if(!PH){for(const [s,l] of [['6','B'],['14','C'],['14','E']])await G.locator(`tr[data-shot="${await num(s,l)}"] td[data-col=act]`).click({modifiers:['Meta']});await w(300);
  const pb=G.locator('#slbar .sps');ok('Send To Shot Plot in the picked-shots bar',await pb.isVisible());await G.screenshot({path:out+'/bar.png'});await pb.click();await w(300);ok('Picked Shots · 3 on',await ev(()=>document.querySelector('.gs2p [data-m=pick]').textContent==='Picked Shots · 3'&&document.querySelector('.gs2p .go').textContent==='Send 3 Shots'));
  for(const m of ['sc','pick','sc','pick']){await G.locator(`.gs2p [data-m="${m}"]`).click();await w(100)}ok('back on Picked Shots',await ev(()=>document.querySelector('.gs2p .go').textContent==='Send 3 Shots'));
  await G.keyboard.press('Escape');await w(150);await G.locator('#slbar .btn',{hasText:'Clear'}).click();await w(200)}
// ---- send everything
const keyRows=await ev(()=>JSON.stringify(SEQ.key)),gne=await ev(()=>JSON.stringify(Object.values(SEQ.shots).map(x=>[x.id,x.gne,x.gx,x.notes,x.tk])));
await btn.click();await w(300);await G.locator('.gs2p .go').click();await w(1200);ok('Send closes the window and opens Shot Plot on the plan',await ev(()=>!document.querySelector('.gs2p.on'))&&opened.some(u=>u.includes('plot='+key)),opened);
await S.bringToFront();
ok('all arrive',await until(()=>sv(n=>allShots().filter(x=>x.sh.grove).length===n,total)),await sv(()=>allShots().length));
ok('the plan’s placeholder scene is gone',await sv(()=>P.scenes.map(s=>s.num).join()==='6,14'),await sv(()=>P.scenes.map(s=>s.num+':'+s.setups.map(u=>u.name+'='+u.shots.map(x=>x.num)).join('|'))));
ok('Light IDs are setups, shots in order',await sv(()=>P.scenes.map(s=>s.setups.map(u=>u.name+'='+u.shots.map(x=>x.num).join('')).join('|')).join('/')==='Light ID A=6A6B6C/Light ID B=14A14B14D|Light ID C=14C14E'));
ok('headings come too',await sv(()=>/FARMHOUSE/.test(sceneHeading(P.scenes[0]))&&/PORCH/.test(sceneHeading(P.scenes[1]))),await sv(()=>P.scenes.map(sceneHeading)));
const cmp=await ev(()=>Object.fromEntries(Object.values(SEQ.shots).map(x=>[x.sc+x.sh,GroveSPS.tok(x)])));const got=await sv(()=>Object.fromEntries(allShots().map(({sh})=>[sh.num,{d:sh.desc,z:sh.size,m:sh.move,l:sh.gvLens,r:sh.gvRig,c:sh.gvCast}])));
ok('actions, lenses, cast carried',Object.keys(cmp).every(n=>got[n]&&got[n].d===cmp[n].act&&(got[n].l||'')===cmp[n].lens&&(got[n].c||'')===cmp[n].cast),[cmp,got]);
ok('sizes as in the mock (14A 2-Shot, 14B and 14C OTS)',got['14A'].z==='2-Shot'&&got['14B'].z==='OTS'&&got['14C'].z==='OTS',got);
await S.screenshot({path:out+'/arrived.png'});
if(!PH){await S.locator('button',{hasText:/^Shot [Ll]ist$/}).first().click();await w(400);await S.screenshot({path:out+'/shotlist.png'});ok('From The Grove… in the Shot list window',await sv(()=>!!document.querySelector('#slGV')));
  for(let i=0;i<2;i++){await S.locator('#slGV').click();await w(700);ok('From The Grove: all up to date '+(i+1),await sv(()=>/Up To Date/.test(document.querySelector('#gsGo').textContent)&&document.querySelectorAll('.sdSc').length===2));if(!i)await S.screenshot({path:out+'/from-grove.png'});await S.locator('#gsBack').click();await w(300)}
  await S.locator('#modalBox [data-close]').click();await w(200)}
ok('sent again never comes in twice',await (async()=>{await sv(()=>gsRun());await w(500);return sv(n=>allShots().length===n,total)})());
await G.bringToFront();ok('The Grove knows them',await until(()=>ev(()=>Object.values(SEQ.shots).every(x=>x.spk&&x.spx))));
ok('Light IDs, G&E, notes, takes untouched here',await ev(()=>JSON.stringify(SEQ.key))===keyRows&&await ev(()=>JSON.stringify(Object.values(SEQ.shots).map(x=>[x.id,x.gne,x.gx,x.notes,x.tk])))===gne);
await btn.click();await w(400);ok('window: everything Up To Date, button off',await until(()=>ev(()=>[...document.querySelectorAll('.gs2p .st')].every(s=>s.textContent==='Up To Date')&&document.querySelector('.gs2p .go').disabled)),await ev(()=>[...document.querySelectorAll('.gs2p .st')].map(x=>x.textContent)));await G.screenshot({path:out+'/uptodate.png'});await G.keyboard.press('Escape');
// ---- in step: typed here → there
const typeCell=async(sc,sh,c,v)=>{const id=await num(sc,sh);await G.bringToFront();const cell=G.locator(`tr[data-shot="${id}"] td[data-col=${c}] .slf`);await G.locator(`tr[data-shot="${id}"] td[data-col=${c}]`).click();await cell.fill(v);await G.keyboard.press('Tab');await w(300);await G.keyboard.press('Escape')};
const sh=(n,f)=>sv(([n,f])=>{const r=allShots().find(x=>x.sh.num===n);return r&&gsNow(f,r.sh,r.su,r.sc,(r.sh.grove||{}).pid,GS.rec[(r.sh.grove||{}).pid])},[n,f]);
await typeCell('6','B','lens','85mm');await typeCell('6','B','act','June reads to the very last page.');await S.bringToFront();
ok('lens and action typed here reach Shot Plot',await until(async()=>await sh('6B','lens')==='85mm'&&await sh('6B','act')==='June reads to the very last page.'));
// there → here (typed in its own Shot list window)
const setSP=async(n,k,v)=>{await S.bringToFront();await sv(([n,k,v])=>{const r=allShots().find(x=>x.sh.num===n);snap();r.sh[k]=v;changed(true)},[n,k,v]);await sv(()=>gvSoon(50))};
await setSP('14A','size','CU');await setSP('14A','desc','Walt, close, on the porch.');await G.bringToFront();
await w(2500);ok('size and description typed there change nothing here (GS11)',await ev(()=>{const x=Object.values(SEQ.shots).find(x=>x.sc==='14'&&x.sh==='A');return x.type.join()!=='CU'&&x.act!=='Walt, close, on the porch.'}));
await sv(()=>{const r=allShots().find(x=>x.sh.num==='14A');r.sh.size=gsTry('type',r.sh.gv.type.g,'');r.sh.desc=r.sh.gv.act.g;changed(true)});ok('nothing to answer',await sv(()=>GS.conf.length===0&&document.querySelector('#chgChip').hidden));
// a camera placed there takes the lens that came with the shot, and changing it comes back
await sv(()=>{gotoShot(allShots().find(x=>x.sh.num==='6B').sh.id);snap();shot().items.push(newItem('camera',0,8,{r:-90,cam:'A',scope:'shot'}));changed(true)});await w(300);ok('a camera placed on 6B has its 85mm',await sv(()=>{const c=gsCam(shot());return c.lens===85&&c.lensId==='zf85'}));
// ---- both sides change the lens: one card asks
await S.evaluate(()=>{window.__hold=gsRun;});await sv(()=>{Object.values(GS.sub).forEach(f=>f());GS.sub={};window.__gp=gvProds;gvProds=async()=>[]});
await typeCell('6','B','lens','35mm');await w(2500);await sv(()=>{const c=gsCam(shot());snap();c.lensId='zf50';c.lens=50;changed(true)});
await sv(()=>{gvProds=window.__gp;GV.prodsAt=0;return gsSub()});await S.bringToFront();
ok('card: Changed In The Grove',await until(()=>sv(()=>{const c=document.querySelector('#chgChip');return c&&!c.hidden&&/Changes · 1/.test(c.textContent)&&(CHG_OPEN||chgOpen(true)||1)&&/Shot 6B · Lens.*50mm.*35mm/.test(document.querySelector('#chgPop').textContent.replace(/\s+/g,' '))})),await sv(()=>[document.querySelector('#chgChip').textContent,GS.conf]));
await S.screenshot({path:out+'/card.png'});
ok('nothing is taken while it waits',await sv(()=>gsCam(shot()).lens===50)&&await ev(()=>Object.values(SEQ.shots).find(x=>x.sc==='6'&&x.sh==='B').lens==='35mm'));
await S.reload();await S.waitForFunction(()=>window.CFAccount&&typeof gsRun==='function');await w(2500);await sv(k=>gvOpenPlot(k),key);await sv(()=>{GV.prodsAt=0;return gsSub()});ok('card is back after a refresh',await until(()=>sv(()=>!document.querySelector('#chgChip').hidden)));
await sv(()=>chgOpen(true));await S.locator('#chgPop button',{hasText:'Keep Mine'}).click();await w(300);ok('Keep: the card goes',await sv(()=>document.querySelector('#chgChip').hidden));
await G.bringToFront();ok('Keep 50mm: The Grove takes 50mm',await until(()=>ev(()=>Object.values(SEQ.shots).find(x=>x.sc==='6'&&x.sh==='B').lens==='50mm')),await ev(()=>Object.values(SEQ.shots).find(x=>x.sc==='6'&&x.sh==='B').lens));
await w(2500);ok('and it doesn’t ask again',await sv(()=>document.querySelector('#chgChip').hidden));
// again, the other way: Use
await sv(()=>{Object.values(GS.sub).forEach(f=>f());GS.sub={};window.__gp=gvProds;gvProds=async()=>[]});await typeCell('6','B','lens','21mm');await w(2500);await sv(()=>{const r=allShots().find(x=>x.sh.num==='6B');const c=gsCam(r.sh);snap();c.lensId='zf85';c.lens=85;changed(true)});await sv(()=>{gvProds=window.__gp;GV.prodsAt=0;return gsSub()});await S.bringToFront();
await until(()=>sv(()=>!document.querySelector('#chgChip').hidden));await sv(()=>chgOpen(true));await S.locator('#chgPop button.p').click();await w(300);ok('Use 21mm: the camera takes it',await sh('6B','lens')==='21mm');await w(2500);ok('both say 21mm',await ev(()=>Object.values(SEQ.shots).find(x=>x.sc==='6'&&x.sh==='B').lens==='21mm'));
// ---- removed here
await ev(()=>{const d=s=>{const x=Object.values(SEQ.shots).find(x=>x.sc==='14'&&x.sh===s);delete SEQ.shots[x.id];for(const k in SEQ.days)SEQ.days[k].rows=SEQ.days[k].rows.filter(r=>r.id!==x.id)};d('E');render()});ok('removed here, nothing drawn there: it goes',await until(()=>sv(()=>!allShots().some(x=>x.sh.num==='14E'))));
await sv(()=>{const r=allShots().find(x=>x.sh.num==='14D');r.sh.items.push(newItem('camera',0,8,{r:-90,cam:'A',scope:'shot'}));changed(true)});await w(400);
await ev(()=>{const x=Object.values(SEQ.shots).find(x=>x.sc==='14'&&x.sh==='D');delete SEQ.shots[x.id];for(const k in SEQ.days)SEQ.days[k].rows=SEQ.days[k].rows.filter(r=>r.id!==x.id);render()});await S.bringToFront();
ok('removed here, drawn there: the card asks',await until(()=>sv(()=>(CHG_OPEN||chgOpen(true)||1)&&/Shot 14D.*Removed In The Grove/.test(document.querySelector('#chgPop').textContent))));await S.screenshot({path:out+'/removed.png'});
await S.locator('#chgPop button',{hasText:'Keep Mine'}).click();await w(500);ok('Keep Here keeps it',await sv(()=>allShots().some(x=>x.sh.num==='14D'&&!x.sh.grove)&&document.querySelector('#chgChip').hidden));await sv(()=>gsRun());await w(400);ok('and doesn’t ask again',await sv(()=>document.querySelector('#chgChip').hidden));
// ---- another Light ID here: the shot moves setup
await ev(()=>{lpAssign([Object.values(SEQ.shots).find(x=>x.sc==='14'&&x.sh==='B').id],'C')});ok('14B on Light ID C moves there',await until(()=>sv(()=>allShots().find(x=>x.sh.num==='14B').su.name==='Light ID C')));
// ---- deleted in Shot Plot: stays here, New again, and only comes back when sent
await sv(()=>{const r=allShots().find(x=>x.sh.num==='6C');r.su.shots=r.su.shots.filter(x=>x!==r.sh);fixView();changed(true);gvSoon(50)});ok('deleted there: unlinked here, shot kept',await until(()=>ev(()=>{const x=Object.values(SEQ.shots).find(x=>x.sc==='6'&&x.sh==='C');return x&&!x.spk})));await w(2500);ok('it doesn’t come back by itself',await sv(()=>!allShots().some(x=>x.sh.num==='6C')));
await G.bringToFront();await ev(()=>GroveShell.tool('budget'));await w(1200);await ev(()=>GroveShell.tool('seq','Shot List'));await w(1500);await btn.click();await w(400);ok('after leaving and coming back: 6C is New, one to send',await ev(()=>document.querySelector('.gs2p .go').textContent==='Send 1 Shot'),await ev(()=>[document.querySelector('.gs2p .go').textContent,...[...document.querySelectorAll('.gs2p .sh')].map(x=>x.innerText.replace(/\n/g,' '))]));
await G.screenshot({path:out+'/after-change.png'});if(PH)await G.locator('.gs2p .go').click();else await G.keyboard.press('Meta+Enter');await w(600);ok('sent (⌘Return) and back in its setup',await until(()=>sv(()=>allShots().some(x=>x.sh.num==='6C'&&x.su.name==='Light ID A'))));
// ---- a new shot sent alone; a shot already drawn there under that letter is matched, not doubled
await sv(()=>{const sc=P.scenes.find(s=>s.num==='6');const u=sc.setups[0];const s=mkShot('6D');s.desc='';s.items.push(newItem('camera',1,8,{r:-90,cam:'A',lensId:'zf35',lens:35,scope:'shot'}));u.shots.push(s);changed(true);gvSoon(50)});await w(1500);
await ev(()=>{const y=Object.assign(seqNew(seqId(),'6'),{sh:'D',act:'The clock.',light:'A',lens:'50mm'});SEQ.shots[y.id]=y;render()});await w(1500);await btn.click();await w(500);ok('a matched shot says what would change',await until(()=>ev(()=>{const r=[...document.querySelectorAll('.gs2p .sh')].find(x=>/6D/.test(x.textContent));return r&&/Action, Lens/.test(r.textContent)}),8000),await ev(()=>[...document.querySelectorAll('.gs2p .sh')].map(x=>x.innerText.replace(/\n/g,' '))));await G.locator('.gs2p .go').click();
ok('matched by scene and letter: one 6D, lens on its camera',await until(()=>sv(()=>{const L=allShots().filter(x=>x.sh.num==='6D');return L.length===1&&L[0].sh.grove&&gsCam(L[0].sh).lens===50&&L[0].sh.desc==='The clock.'})));
// ---- refresh both: nothing moves, nothing asks
await until(()=>ev(()=>Object.values(SEQ.shots).every(x=>x.spx)));await w(9000);const srt=()=>ev(()=>JSON.stringify(Object.keys(SEQ.shots).sort().map(k=>Object.keys(SEQ.shots[k]).sort().map(f=>[f,SEQ.shots[k][f]]))));const s0=await srt();await G.reload();await G.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&typeof SEQ!=='undefined'&&SEQ.shots&&Object.keys(SEQ.shots).length,null,{timeout:60000});await w(4000);const s1=await srt();ok('refresh: the same shots',s1===s0);if(s1!==s0){const i=[...s0].findIndex((c,i)=>c!==s1[i]);console.log(s0.slice(i-80,i+120),'\n→',s1.slice(i-80,i+120))}
ok('opening writes no Undo step',await ev(()=>document.getElementById('undoB').disabled));
await S.bringToFront();const n0=await sv(()=>JSON.stringify(P.scenes));await sv(()=>gsRun());await w(800);ok('Shot Plot settles: nothing changes by itself',await sv(()=>JSON.stringify(P.scenes))===n0);
}
}catch(x){fail++;console.log('CRASH',String(x.stack||x).slice(0,700));await G.screenshot({path:out+'/crash-g.png'}).catch(()=>{});if(S)await S.screenshot({path:out+'/crash-s.png'}).catch(()=>{})}
console.log(pass,'passed',fail,'failed');if(errs.length)console.log('PAGE ERRORS\n'+[...new Set(errs)].slice(0,10).join('\n'));await b.close();
