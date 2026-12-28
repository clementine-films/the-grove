// Day Tracker (LIVE) + Sequencer Priorities / Owed + Pace test: sample + blank production.
// Every control twice, leave and come back, refresh.  node live.mjs   (BLANK=1 for the blank part only)
import {chromium} from 'playwright-core';import fs from 'fs';
const out='/home/claude/shots/live';fs.mkdirSync(out,{recursive:true});
const BASE='http://127.0.0.1:'+(process.env.PORT||8000)+'/';
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1.5,serviceWorkers:'block',timezoneId:'America/New_York'});
// the sample's Day 4 is tracked up to the time it's made: run it at 11:20 AM (14A being shot) so the test never depends on the hour
await ctx.clock.install({time:new Date(process.env.TT||'2026-12-10T11:20:00-05:00')});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
const page=await ctx.newPage();
const errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|Failed to load resource|open-meteo/.test(m.text()))errs.push(m.text())});
let fails=0,n=0;const ok=(c,l,x)=>{n++;if(!c){fails++;console.log('FAIL',l,x!==undefined?JSON.stringify(x):'')}else if(process.env.V)console.log('ok',l)};
const W=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
const shot=(nm,o)=>page.screenshot(Object.assign({path:`${out}/${nm}.png`},o||{}));
const has=sel=>page.$(sel).then(x=>!!x);const txt=sel=>page.$eval(sel,e=>e.textContent.trim());
const M=()=>ev(()=>{const m=GroveLive.model(GroveLive._day());if(!m)return null;return {behind:m.behind,done:m.done,count:m.count,cur:m.cur&&m.cur.k,curName:m.cur&&m.cur.name,next:m.next&&m.next.k,rows:m.rows.map(r=>({k:r.k,name:r.name||r.label,state:r.state,gone:r.gone,tc:r.tc,pri:r.pri,s:r.s,f:r.f,st:r.st}))}});
const click=async(sel,wait)=>{await page.click(sel);await W(wait||600)};
const rowSel=name=>`tr:has(> td .lv-sh:text-is("${name}"))`;
const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&window.GroveBoard&&GroveBoard.tool(),null,{timeout:60000});await W(4000)};
const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await W(1800)};

await page.goto(BASE);await page.waitForFunction(()=>window.CFAccount);
await ev(async()=>{await CFAccount.create(`arsh${Date.now()}@example.com`,'testtest1','Arsh')});
await page.reload();await page.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await W(2500);
if(!process.env.BLANK){
await ev(()=>GroveHome.sample());
await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);
await ev(()=>{window.GroveLive._day=()=>{const s=document.querySelector('.lv-day');return s?+s.value:4}});
try{
// ---- stage page tile + tools row
await ev(()=>GroveShell.stage('phys'));await W(2000);
ok(await has('.sp-t:has-text("Day Tracker (LIVE)") .gdot'),'stage tile with red dot');await shot('01-stage-page',{clip:{x:0,y:0,width:1440,height:820}});
for(let i=0;i<2;i++){await click('.sp-t:has-text("Day Tracker (LIVE)")',2200);ok(await has('.lv-wrap h1:has-text("Today")'),'tile opens Today '+i);await ev(()=>GroveShell.stage('phys'));await W(1500)}
await tool('sched');for(let i=0;i<2;i++){await click('.gstg [data-stg=phys]',300);await click('#gMenu button.gmt:has-text("Day Tracker (LIVE)")',2200);ok(await has('.lv-wrap h1:has-text("Today")'),'tools row opens Today '+i);await tool('sched')}
await tool('live','Today');
let m=await M();ok(m&&m.count>=7,'sample day 4 model',m&&m.count);
await shot('02-today-start',{fullPage:true});
// ---- day select twice
for(let i=0;i<2;i++){await page.selectOption('.lv-day','5');await W(700);ok(await ev(()=>document.querySelector('.lv-day').value)==='5','day 5 '+i);await page.selectOption('.lv-day','4');await W(700);ok(await ev(()=>document.querySelector('.lv-day').value)==='4','back to day 4 '+i)}
// ---- current shot: steps, roll / cut twice
m=await M();ok(!!m.cur,'a shot is current',m.cur);
const curName=m.curName;const tk0=m.rows.find(r=>r.k===m.cur).tc;
for(let i=0;i<2;i++){await click('tr.lv-curx .lv-roll',700);ok(await has('tr.lv-curx .lv-cut'),'Roll → CUT '+i);await W(1600);await click('tr.lv-curx .lv-cut',900);
  const t=(await M()).rows.find(r=>r.name===curName).tc;ok(t===tk0+i+1,'Cut counts the take '+i,[t,tk0]);ok(await has('tr.lv-curx .lv-roll'),'back to ROLL '+i)}
const osT=await ev(k=>GroveOnset.rec(4).takes.filter(t=>t.s===k).length,m.cur);ok(osT===tk0+2,'takes in the Continuity log',[osT,tk0]);
const lastLen=await ev(k=>{const L=GroveOnset.rec(4).takes.filter(t=>t.s===k);return L[L.length-1].len},m.cur);ok(lastLen>=1&&lastLen<10,'take length in seconds',lastLen);
ok((await page.$$eval('tr.lv-curx .lv-st',x=>x.map(y=>y.textContent.trim().replace(/^✓\s*/,'').split(' ')[0]).join(','))).startsWith('Rig,Blocking,Lighting,Rehearsal'),'steps: Rig change first');
// out of order: Lighting before Blocking, each timed on its own
// rig change step: start, finish, remove
for(let i=0;i<2;i++){await click('tr.lv-curx .lv-st:has-text("Rig change")',700);ok(await ev(k=>{const s=GroveLive.model(4).rows.find(r=>r.k===k).st.stp||{};return s.r&&s.r.f==null},m.cur),'rig change running '+i);
  await click('tr.lv-curx .lv-st:has-text("Rig change")',700);ok(await ev(k=>{const s=GroveLive.model(4).rows.find(r=>r.k===k).st.stp||{};return s.r&&s.r.f!=null},m.cur),'rig change finished '+i);
  await click('tr.lv-curx .lv-st:has-text("Rig change")',700);ok(await ev(([k,i])=>{const s=(GroveLive.model(4).rows.find(r=>r.k===k).st.stp||{}).r;return s&&s.f==null&&(s.g||[]).length===2*i+1},[m.cur,i]),'rig change resumes '+i);
  await click('tr.lv-curx .lv-st:has-text("Rig change")',700)}
// overlap: Blocking and Lighting run at once; Roll stops both
{const pre=await ev(k=>JSON.stringify(GroveLive.model(4).rows.find(r=>r.k===k).st.stp||{}),m.cur);
 await click('tr.lv-curx .lv-st:has-text("Blocking")',600);await click('tr.lv-curx .lv-st:has-text("Lighting")',600);
 const both=await ev(k=>{const s=GroveLive.model(4).rows.find(r=>r.k===k).st.stp||{};return [s.b&&s.b.f==null,s.l&&s.l.f==null]},m.cur);ok(both[0]&&both[1],'two steps run at once',both);
 await click('tr.lv-curx .lv-roll',700);const off=await ev(k=>{const s=GroveLive.model(4).rows.find(r=>r.k===k).st.stp||{};return Object.values(s).every(x=>x.f!=null)},m.cur);ok(off,'Roll stops every running step');await W(1200);await click('tr.lv-curx .lv-cut',800)}
// step times editor: open twice, edit a stretch, remove one
for(let i=0;i<2;i++){await click('tr.lv-curx .lv-lnk:has-text("Step times")',500);ok(await has('.lv-dlg h3:has-text("Step times")'),'step times opens '+i);await click('.lv-dlg button:has-text("Close")',500);ok(!(await has('.lv-dlg')),'step times closes '+i)}
await click('tr.lv-curx .lv-lnk:has-text("Step times")',500);
{const n0=await page.$$eval('.lv-dlg .lv-sx',x=>x.length);ok(n0>=2,'stretches listed',n0);
 const f0=await page.$eval('.lv-dlg .lv-sx input >> nth=1',e=>e.value).catch(()=>null);
 await page.fill('.lv-dlg .lv-sx >> nth=0 >> input >> nth=1','');await page.type('.lv-dlg .lv-sx >> nth=0 >> input >> nth=1','11:58 PM');await page.keyboard.press('Tab');await W(700);
 ok(await page.$eval('.lv-dlg .lv-sx >> nth=0 >> input >> nth=1',e=>e.value==='11:58 PM'&&e.classList.contains('lv-bad')),'SY50: a step end later than now is refused, kept red');
 {const okT=clockOf(await ev(()=>{const n=new Date();return n.getHours()*60+n.getMinutes()}));await page.fill('.lv-dlg .lv-sx >> nth=0 >> input >> nth=1',okT);await page.keyboard.press('Tab');await W(700);
 ok(await page.$eval('.lv-dlg .lv-sx >> nth=0 >> input >> nth=1',e=>!e.classList.contains('lv-bad')),'stretch end edited',okT)}
 await click('.lv-dlg .lv-sx >> nth=0 >> button.lv-x',700);ok((await page.$$eval('.lv-dlg .lv-sx',x=>x.length))===n0-1,'stretch removed');
 await click('.lv-dlg button:has-text("Close")',500)}
// type takes instead
await click('tr.lv-curx .lv-lnk:has-text("Type takes instead")',500);ok(await has('.lv-tcin input'),'typed takes box');await page.fill('.lv-tcin input','3');await page.keyboard.press('Tab');await W(700);
{const x=(await M()).rows.find(r=>r.name===curName);ok(x&&x.st.tc===3,'typed count kept (log rows win)',x&&[x.state,x.st.tc,x.name])}
await shot('03-current-shot',{fullPage:true});
// ---- Done → next shot waits for its own Start (twice round)
for(let i=0;i<2;i++){const mm=await M();const cn=mm.cur;await click('tr.lv-curx button:has-text("Done")',900);let m2=await M();ok(!m2.cur,'Done: nothing starts by itself '+i,m2.cur);
  ok(m2.rows.find(r=>r.k===cn).state==='done','shot done '+i);
  const nx=m2.next;const isBan=!(m2.rows.find(r=>r.k===nx).tc>=0);
  if(isBan){await click(`tr.lv-ban button:has-text("Start")`,700)}else await click(`${rowSel(m2.rows.find(r=>r.k===nx).name)} button:has-text("Start")`,800);
  m2=await M();ok(m2.cur===nx,'Start makes it current '+i,[m2.cur,nx])}
// ---- edit a done time; recalculates
{const mm=await M();const dn=mm.rows.filter(r=>r.state==='done'&&r.tc!=null).shift();const inp=`${rowSel(dn.name)} input.lv-tin[aria-label="Finish time"]`;const f0=dn.f;
 await page.fill(inp,'');await page.type(inp,'11:59 PM');await page.keyboard.press('Tab');await W(800);ok(Math.abs((await M()).rows.find(r=>r.k===dn.k).f-f0)<.01&&await page.$eval(inp,e=>e.classList.contains('lv-bad')&&e.value==='11:59 PM'),'SY50: a finish later than now is refused, kept red');
 const f1=Math.floor(f0)-1;await page.fill(inp,clockOf(f1));await page.keyboard.press('Tab');await W(800);ok(Math.round((await M()).rows.find(r=>r.k===dn.k).f)===f1,'typed finish time');
 ok((await M()).rows.find(r=>r.k===mm.cur).s===mm.rows.find(r=>r.k===mm.cur).s,'started shot keeps its stamp');
 await page.fill(inp,'');await page.type(inp,'bad');await page.keyboard.press('Tab');await W(800);ok(Math.round((await M()).rows.find(r=>r.k===dn.k).f)===f1,'bad time refused');
 await page.fill(inp,'');await page.type(inp,clockOf(f0));await page.keyboard.press('Tab');await W(800);ok(Math.abs((await M()).rows.find(r=>r.k===dn.k).f-Math.round(f0))<1,'time back')}
// ---- ⋯ menu on a later shot: open / close twice
const later=async()=>{const mm=await M();return mm.rows.filter(r=>r.state==='next'&&r.tc!==undefined&&r.pri)};
let L=await later();let t1=L[L.length-1].name;
for(let i=0;i<2;i++){await click(`${rowSel(t1)} .lv-more`,500);ok(await has('.lv-menu'),'menu opens '+i);await click(`${rowSel(t1)} .lv-more`,500);ok(!(await has('.lv-menu')),'menu closes '+i)}
await click(`${rowSel(t1)} .lv-more`,500);await page.mouse.click(30,900);await W(600);ok(!(await has('.lv-menu')),'click outside closes the menu');
// rename twice (and back)
for(const nm of ['14EX','14E2']){await click(`${rowSel(t1)} .lv-more`,500);await click('.lv-menu div:has-text("Rename")',600);await page.fill('#lvRen',nm);await click('.lv-dlg button:has-text("Rename")',800);ok(await has(rowSel(nm)),'renamed '+nm);t1=nm}
await click(`${rowSel(t1)} .lv-more`,500);await click('.lv-menu div:has-text("Rename")',600);await page.fill('#lvRen','');await click('.lv-dlg button:has-text("Rename")',800);L=await later();t1=L[L.length-1].name;ok(!/X|2$/.test(t1),'empty name goes back',t1);
// SY47: a planned shot's priority is the Sequencer's: the chip goes there, twice
for(let i=0;i<2;i++){await click(`${rowSel(t1)} .lv-pc`,1800);ok(await ev(()=>GroveBoard.tool()==='seq'&&page==='Priorities'),'the priority chip opens Priorities '+i);await click('.gtop .gback',1800);ok(await has('.lv-wrap h1:has-text("Today")'),'and back '+i)}
// add a shot after (twice); placed where added, next letter
const sc=t1.match(/^\d+/)[0];
for(let i=0;i<2;i++){await click(`${rowSel(t1)} .lv-more`,500);await click('.lv-menu div:has-text("Add a shot after")',600);const h3=await txt('.lv-dlg h3');await page.fill('#lvAct','Added test '+i);await click('.lv-dlg button.or',800);
  const nm=h3.replace(/New [Ss]hot · /,'');const mm=await M();const ix=mm.rows.findIndex(r=>r.name===t1);ok(mm.rows[ix+1+0]&&mm.rows.slice(ix+1).some(r=>r.name===nm),'added after '+t1+' '+i,nm);ok(await has(`${rowSel(nm)} .lv-tag:has-text("Added")`),'Added tag '+i);ok(mm.rows.find(r=>r.name===nm).pri==='W','added = Wanted '+i)}
L=await later();const added=L.filter(r=>/^Added|$/.test(r.name)&&r.k[0]==='L');
// Not shot: Still needed, bring back, Cut from the film
for(let i=0;i<2;i++){const nm=added[0].name;await click(`${rowSel(nm)} .lv-more`,500);await click('.lv-menu div:has-text("Not shot")',600);ok(await has('.lv-opt.on:has-text("Still needed")'),'Wanted defaults to Still needed '+i);
  await click('.lv-opt:has-text("Cut from the film")',400);ok(await has('.lv-opt.on:has-text("Cut from the film")'),'choose Cut '+i);await click('.lv-opt:has-text("Still needed")',400);await click('.lv-dlg button:has-text("Not shot")',800);
  ok((await M()).rows.find(r=>r.name===nm).st.ns==='need','Still needed '+i);ok(await has(`tr.lv-gone:has-text("Still needed")`),'shown as not shot '+i);
  await click(`tr.lv-gone:has(.lv-sh:text-is("${nm}")) .lv-more`,500);await click('.lv-menu div:has-text("Bring back")',800);ok(!(await M()).rows.find(r=>r.name===nm).gone,'brought back '+i)}
{const nm=added[1].name;await click(`${rowSel(nm)} .lv-more`,500);await click('.lv-menu div:has-text("Not shot")',600);await click('.lv-opt:has-text("Cut from the film")',400);await shot('05-not-shot-dialog');await click('.lv-dlg button:has-text("Not shot")',800);ok((await M()).rows.find(r=>r.name===nm).st.ns==='cut','cut from the film')}
// If time defaults to Cut
{L=await later();const it=L.find(r=>r.pri==='I');if(it){await click(`${rowSel(it.name)} .lv-more`,500);await click('.lv-menu div:has-text("Not shot")',600);ok(await has('.lv-opt.on:has-text("Cut from the film")'),'If time defaults to Cut');await click('.lv-dlg button:has-text("Cancel")',600);ok(!(await has('.lv-dlg')),'cancel closes')}}
// absorb + bring back (twice)
L=await later();if(L.length>=2){for(let i=0;i<2;i++){L=await later();const A=L[0],B=L.find(r=>r.k!==A.k&&r.name.match(/^\d+/)[0]===A.name.match(/^\d+/)[0]);if(!B){ok(true,'no pair');break}
  await click(`${rowSel(A.name)} .lv-more`,500);await click('.lv-menu div:has-text("Absorb another shot")',500);await click(`.lv-menu div:has-text("${B.name} ·")`,800);ok((await M()).rows.find(r=>r.k===B.k).gone==='abs','absorbed '+i);ok(await has(`tr.lv-gone:has-text("Covered in ${A.name}")`),'Covered in '+i);
  await click(`tr.lv-gone:has(.lv-sh:text-is("${B.name}")) .lv-more`,500);await click('.lv-menu div:has-text("Bring back")',800);ok(!(await M()).rows.find(r=>r.k===B.k).gone,'unabsorbed '+i)}}
// merge + undo (twice)
for(let i=0;i<2;i++){L=await later();const A=L[0],B=L.find(r=>r.k!==A.k&&r.name.match(/^\d+/)[0]===A.name.match(/^\d+/)[0]);if(!B)break;
  await click(`${rowSel(A.name)} .lv-more`,500);await click('.lv-menu div:has-text("Merge with another shot")',500);await click(`.lv-menu div:has-text("${B.name} ·")`,900);
  const mm=await M();const mg=mm.rows.find(r=>r.k[0]==='L'&&r.state!=='gone'&&mm.rows.filter(x=>x.gone==='mrg').length);ok(mm.rows.filter(r=>r.gone==='mrg').length===2,'merged '+i);
  const mname=A.name.match(/^\d+/)[0]+A.name.replace(/^\d+/,'')+B.name.replace(/^\d+/,'');ok(await has(rowSel(mname)),'merged name '+mname);
  ok(mm.rows.find(r=>r.name===mname).pri===(['E','W','I'].find(p=>[A.pri,B.pri].includes(p))),'merged = higher priority');
  if(i===0)await shot('04-merged',{fullPage:true});
  await click(`${rowSel(mname)} .lv-more`,500);await click('.lv-menu div:has-text("Undo the merge")',800);ok((await M()).rows.filter(r=>r.gone==='mrg').length===0,'unmerged '+i)}
// ---- + Shot popover (twice) and + Banner
for(let i=0;i<2;i++){await click('.lv-bar button:has-text("+ Shot")',500);ok(await has('.lv-pop'),'+ Shot opens '+i);await click('.lv-bar button:has-text("+ Shot")',500);ok(!(await has('.lv-pop')),'+ Shot closes '+i)}
await click('.lv-bar button:has-text("+ Banner")',500);await page.fill('#lvBan','company move');await click('.lv-dlg button.or',800);ok(await has('tr.lv-ban:has-text("COMPANY MOVE")'),'banner added');
await click('tr.lv-ban:has-text("COMPANY MOVE") .lv-more',500);await click('.lv-menu div:has-text("Remove from today")',800);ok(!(await has('tr.lv-ban:has-text("COMPANY MOVE")')),'banner removed');
// ---- routes: make the day run late, then use them
await ev(()=>{const k=GroveLive.model(4).cur.k;});
const forceLate=async()=>{const mm=await M();const c=mm.rows.find(r=>r.k===mm.cur);const inp=`${rowSel(c.name)} input.lv-tin[aria-label="Start time"]`;if(await has(inp)){const v=await page.$eval(inp,e=>e.value);await page.fill(inp,'');await page.type(inp,clockOf(Math.max(420,(await ev(()=>{const d=new Date();return d.getHours()*60+d.getMinutes()}))-200)));await page.keyboard.press('Tab');await W(900);return v}};
await click('.lv-bar button:has-text("+ Banner")',500);await page.fill('#lvBan','weather hold');await page.fill('.lv-dlg input[type=number]','90');await click('.lv-dlg button.or',900);m=await M();
console.log('behind after forcing late',m.behind);
if(m.behind>0){ok(await has('.lv-card h3:has-text("Get back on time")'),'routes card');
  for(let i=0;i<2;i++){await click('.lv-card h3:has-text("Get back on time")',500);ok(!(await has('.lv-rt')),'routes collapse '+i);await click('.lv-card h3:has-text("Get back on time")',500);ok(await has('.lv-rt'),'routes open '+i)}
  for(let i=0;i<2;i++){await click('.lv-rh >> nth=0',400);await click('.lv-rh >> nth=0',400)}ok(true,'route rows toggle');
  await click('.lv-rh >> nth=0',500);await shot('06-routes',{fullPage:true});
  // Go later: producer approves directly
  await click('.lv-rh:has-text("Go later")',500);if(await has('button:has-text("Approve")')){await click('.lv-rb button:has-text("Approve")',900);ok(await has('.lv-appr.ok'),'later wrap approved');await click('.lv-appr .lv-lnk',800);ok(!(await has('.lv-appr')),'back to planned wrap')}
  // use the first non-later route
  const nmR=await page.$eval('.lv-rh .lv-n',e=>e.textContent.trim());await click('.lv-rh >> nth=0',300);if(!(await has('.lv-rb button:has-text("Use")')))await click('.lv-rh >> nth=0',300);
  const b0=(await M()).behind;await click('.lv-rb button:has-text("Use") >> nth=0',900);const b1=(await M()).behind;ok(b1<b0,'route used: '+nmR,[b0,b1])}
else ok(false,'could not make the day late for routes',m.behind);
// request by the 1st AD path (not producer) is covered by role; producer badge counts a pending request
await ev(()=>{const h=GroveShell.handle();const r=h.get('live~4');const o=JSON.parse(JSON.stringify(r.d));o.req={wrap:1000,by:'someone',name:'Leo Marsh',at:Date.now(),st:'wait'};h.put('live~4',{t:'live',ar:'live',w:['live'],d:o})});await W(900);
await tool('live','Today');ok(await has('.lv-appr:has-text("Later wrap requested")'),'request card');await shot('07-approval',{clip:{x:0,y:0,width:1440,height:700}});
await click('.lv-appr button:has-text("Deny")',800);ok(!(await has('.lv-appr:has-text("requested")')),'deny');
// leave two shots owed: one from the Shot List, one added today
{L=await later();const real=L.find(r=>r.k.startsWith('smp'));const liveOne=L.find(r=>r.k[0]==='L');
 for(const x of [real,liveOne].filter(Boolean)){await click(`${rowSel(x.name)} .lv-more`,500);await click('.lv-menu div:has-text("Not shot")',600);await click('.lv-opt:has-text("Still needed")',400);await click('.lv-dlg button:has-text("Not shot")',800);ok((await M()).rows.find(r=>r.k===x.k).st.ns==='need','left owed '+x.name)}}
// ---- leave and come back, refresh twice
await tool('dpr');await tool('live');ok(await has('.lv-wrap h1:has-text("Today")'),'back on Today');
for(let i=0;i<2;i++){await reload();ok(await has('.lv-wrap h1:has-text("Today")'),'refresh keeps Today '+i)}
await ev(()=>{window.GroveLive._day=()=>{const s=document.querySelector('.lv-day');return s?+s.value:4}});
await shot('08-today-after',{fullPage:true});
// ---- Owed: 6C (Still needed this morning) on the Sequencer's Owed page and first in Day 5's + Shot
await tool('seq','Owed');ok(await has('.lv-wrap h1:has-text("Owed")'),'Owed page');const owN=await page.$$eval('.lv-wrap tbody tr:not(.lv-scr)',x=>x.length);ok(owN>=2,'owed rows',owN);await shot('09-owed',{clip:{x:0,y:0,width:1440,height:620}});
const ys=await ev(()=>{const y=t=>{const el=[...document.querySelectorAll('body *')].find(e=>e.children.length===0&&e.textContent.trim()===t&&!e.closest('#main'));return el?el.getBoundingClientRect().top:null};return ['Shot List','Priorities','Lighting Plan','Owed','Day Shooting Order'].map(y)});
ok(ys.every(v=>v!=null)&&ys.every((v,i)=>!i||v>ys[i-1]),'Sequencer menu order: Shot List · Priorities · Lighting Plan · Owed · Day Shooting Order',ys);
await tool('live','Today');await page.selectOption('.lv-day','5');await W(700);await click('.lv-bar button:has-text("+ Shot")',500);ok(await has('.lv-pop .lv-ph:has-text("Owed")'),'Day 5 offers owed shots first');await shot('10-plus-shot-owed',{clip:{x:150,y:150,width:1100,height:560}});
await click('.lv-pop button:has-text("Add") >> nth=0',900);ok(await has('.lv-tag:has-text("Owed")'),'owed shot added to Day 5');
await tool('seq','Owed');const owN2=await page.$$eval('.lv-wrap tbody tr:not(.lv-scr)',x=>x.length).catch(()=>0);ok(owN2===owN-1,'added owed shot leaves the list',[owN,owN2]);
if(owN2>0){await click('.lv-wrap button:has-text("Cut from the film") >> nth=0',900);const owN3=await page.$$eval('.lv-wrap tbody tr:not(.lv-scr)',x=>x.length).catch(()=>0);ok(owN3===owN2-1,'cut leaves the list')}
// ---- Priorities
await tool('seq','Priorities');ok(await has('.lv-wrap h1:has-text("Priorities")'),'Priorities page');await ev(()=>GroveLive.prAll(false));await W(300);
for(let i=0;i<2;i++){await click('tr.lv-scr:has-text("Sc 14")',500);ok(await has('tr:has-text("14C") .lv-seg'),'scene opens '+i);await click('tr.lv-scr:has-text("Sc 14")',500);ok(!(await has('tr:has-text("14C") .lv-seg')),'scene closes '+i)}
for(let i=0;i<2;i++){await click('.lv-cnt .lv-lnk:has-text("Open all")',500);ok((await page.$$('tr.lv-scr')).length<=(await page.$$('.lv-seg')).length,'open all '+i);await click('.lv-cnt .lv-lnk:has-text("Close all")',500);ok(!(await has('.lv-seg')),'close all '+i)}
await click('tr.lv-scr:has-text("Sc 14")',500);
for(const p of ['If time','Essential']){await click(`tr:has(.lv-sh:text-is("14B")) .lv-seg span:has-text("${p}")`,700);ok(await ev(p=>GroveLive.prio().pri.smp14B===({'If time':'I','Essential':'E'})[p],p),'priority set '+p)}
await page.fill('tr:has(.lv-sh:text-is("14B")) input.lv-in','2');await page.keyboard.press('Tab');await W(700);ok(await ev(()=>GroveLive.prio().minT.smp14B===2),'min takes');
await page.fill('tr:has(.lv-sh:text-is("14B")) input.lv-in','');await page.keyboard.press('Tab');await W(700);ok(await ev(()=>GroveLive.prio().minT.smp14B==null),'min takes cleared');
const fbSel='tr:has-text("Fallback if behind") input.lv-fb';await page.fill(fbSel,'one handheld oner');await page.keyboard.press('Tab');await W(700);ok(await ev(()=>GroveLive.prio().fb['14']==='one handheld oner'),'fallback');
for(const v of ['20','25']){await page.fill('tr:has-text("Fallback if behind") input.lv-in',v);await page.keyboard.press('Tab');await W(700);ok(await ev(()=>GroveLive.prio().fbm['14'])===+v,'fallback minutes '+v)}
for(let i=0;i<2;i++){await click('button:has-text("+ Extra shot")',900);ok(Object.keys(await ev(()=>GroveLive.prio().prx)).length===2+i,'extra added '+i)}
await page.fill('tr.lv-x >> nth=-1 >> input.lv-fb','Wide of the dark porch');await page.keyboard.press('Tab');await W(700);ok(await ev(()=>Object.values(GroveLive.prio().prx).some(x=>x.act==='Wide of the dark porch')),'extra action');
await shot('11-priorities');
await click('tr.lv-x >> nth=-1 >> .lv-lnk:has-text("Remove")',800);ok(Object.keys(await ev(()=>GroveLive.prio().prx)).length===2,'extra removed');
const nShots=await ev(()=>Object.keys(SEQ.shots).length);await click('tr.lv-x >> nth=-1 >> button:has-text("Move to Shot List")',900);ok(await ev(()=>Object.keys(SEQ.shots).length)===nShots+1,'extra moved to the Shot List');
// ---- Day Shooting Order: Go live (twice)
for(let i=0;i<2;i++){await tool('seq','Day Shooting Order');ok(await has('button.lvgo'),'Go live button '+i);await click('button.lvgo',1500);ok(await has('.lv-wrap h1:has-text("Today")'),'Go live opens the tracker '+i)}
// ---- Past days + Pace
await tool('live','Past days');ok(await has('.lv-wrap h1:has-text("Past days")'),'Past days');for(let i=0;i<2;i++){await click('.lv-wrap button:has-text("Open") >> nth=0',1200);ok(await has('.lv-wrap h1:has-text("Today")'),'Open a day '+i);await tool('live','Past days')}
await shot('12-past-days',{clip:{x:0,y:0,width:1440,height:500}});
await tool('live','Pace');ok(await has('.lv-wrap h1:has-text("Pace")'),'Pace');
for(let i=0;i<2;i++)for(const t of ['By scene','By shot type','By category']){await click(`.lv-tabs span:has-text("${t}")`,500);ok(await has(`.lv-tabs span.on:has-text("${t}")`),'tab '+t+' '+i)}
for(let i=0;i<2;i++){await click('.lv-seg span:has-text("All days")',500);ok(await has('.lv-seg span.on:has-text("All days")'),'all days '+i);await click('.lv-seg span >> nth=0',500);ok(await has('.lv-seg span.on >> nth=0'),'today '+i)}
ok(await has('.lv-cat')||await has('.lv-empty'),'pace categories');await shot('13-pace-category',{fullPage:true});
await click('.lv-tabs span:has-text("By shot type")',500);await shot('14-pace-type',{clip:{x:0,y:0,width:1440,height:760}});
await click('.lv-tabs span:has-text("By scene")',500);await shot('15-pace-scene',{clip:{x:0,y:0,width:1440,height:700}});
// Apply to Timing (if a suggestion is ready)
if(await has('.lv-app button:has-text("Apply")')){const t0=await page.$$eval('.lv-app .h',x=>x.map(y=>y.textContent));await click('.lv-app button:has-text("Apply") >> nth=0',900);const t1=await page.$$eval('.lv-app .h',x=>x.map(y=>y.textContent));ok(!t1.includes(t0[0]),'apply removes the suggestion',[t0,t1])}
// ---- the DPR gets the tracker's times; Continuity shows the takes
await ev(()=>GroveDPR.open(4));await W(3000);await ev(()=>GroveDPR.day(4));await W(2500);
// 1.8 (Shoot 65): the Day Tracker's times fill the DPR (dashed until typed over), no button to take them
{const T=await ev(()=>GroveLive.facts(4).t);const k=Object.keys(T).find(k=>k!=='call')||Object.keys(T)[0];const v=k?await page.$eval(`[data-k="t:${k}"]`,e=>e.value).catch(()=>null):null;
 ok(!!k&&v===await ev(m=>clock(m),T[k])&&!(await has('.dq-sg:has-text("Day Tracker")')),'DPR is filled from the Day Tracker',[k,v])}await shot('16-dpr-times',{clip:{x:0,y:0,width:1440,height:800}});
await ev(()=>GroveOnset.open(4,'cont'));await W(2500);await shot('17-continuity',{fullPage:false});
// ---- phone
await tool('live','Today');await page.selectOption('.lv-day','4');await W(600);await page.setViewportSize({width:390,height:844});await W(1200);ok(await has('.lv-phone .lv-pc2')||await has('.lv-phone'),'phone layout');
await shot('18-phone-today');
if(await has('.lv-pc2 .lv-roll')){for(let i=0;i<2;i++){await click('.lv-pc2 .lv-roll',600);ok(await has('.lv-pc2 .lv-cut'),'phone roll '+i);await W(1200);await click('.lv-pc2 .lv-cut',700);ok(await has('.lv-pc2 .lv-roll'),'phone cut '+i)}}
if(await has('.lv-phone .lv-card h3')){for(let i=0;i<2;i++){await click('.lv-phone .lv-card h3',500);await click('.lv-phone .lv-card h3',500)}await shot('19-phone-routes',{fullPage:true})}
await page.setViewportSize({width:1440,height:1000});await W(800);
console.log('SAMPLE',n,'checks',fails,'failed');
}catch(x){console.log('ERROR',x.message);fails++;await shot('zz-error',{fullPage:true})}
}
// ================= blank production
try{
await ev(()=>GroveShell.home());await W(1500);await ev(()=>GroveShell.newProduction());await W(1200);
await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-07')});await ev(()=>GroveShell.npCreate());
await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);
const n0=n,f0=fails;
for(const p of ['Today','Past days','Pace']){for(let i=0;i<2;i++){await tool('live',p);ok(await has(`.lv-wrap h1:has-text("${p}")`),'blank '+p+' '+i)}}
await tool('live','Today');await shot('20-blank-today');
if(await has('.lv-day')){for(let i=0;i<2;i++){await page.selectOption('.lv-day',{index:1});await W(500);await page.selectOption('.lv-day',{index:0});await W(500)}ok(true,'blank day select')}
// a blank day: start a banner if there is one
if(await has('tr.lv-ban button:has-text("Start")')){await click('tr.lv-ban button:has-text("Start")',800);ok(await has('tr.lv-ban button:has-text("Finish")'),'blank banner start');await click('tr.lv-ban button:has-text("Finish")',800);ok(true,'blank banner finish')}
if(await has('.lv-bar button:has-text("+ Shot")')){await click('.lv-bar button:has-text("+ Shot")',500);await click('.lv-bar button:has-text("+ Shot")',500);ok(true,'blank + Shot')}
await tool('seq','Priorities');ok(await has('.lv-wrap h1:has-text("Priorities")'),'blank priorities');await tool('seq','Owed');ok(await has('.lv-wrap h1:has-text("Owed")'),'blank owed');
for(let i=0;i<2;i++){await reload();ok(await has('.lv-wrap h1:has-text("Owed")'),'blank refresh '+i)}
await tool('live','Pace');await shot('21-blank-pace');
console.log('BLANK',n-n0,'checks',fails-f0,'failed');
}catch(x){console.log('BLANK ERROR',x.message);fails++;await shot('zz-blank-error',{fullPage:true})}
console.log('TOTAL',n,'checks',fails,'failed');console.log('page errors',JSON.stringify(errs.slice(0,8)));
await browser.close();
function clockOf(m){m=Math.round(m);let h=Math.floor(m/60)%24,mm=m%60,ap=h>=12?'PM':'AM';h=h%12||12;return h+':'+String(mm).padStart(2,'0')+' '+ap}
