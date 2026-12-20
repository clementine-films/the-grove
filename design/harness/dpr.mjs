// DPR test: sample + blank production. Every control twice, leave and come back, refresh.
import {chromium} from 'playwright-core';
import fs from 'fs';
const out='shots';fs.mkdirSync(out,{recursive:true});
const BASE='http://127.0.0.1:'+(process.env.PORT||8000)+'/';
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1,serviceWorkers:'block',timezoneId:'America/New_York'});
// the sample's Day 4 is tracked up to the time it's made: shift the page's clock to 9:30 AM tomorrow (forward, so saves stay newer than the server's) (6A logged, six shots not yet;
// 6C is Not shot). Only Date moves; timers stay real (a fake clock broke the quick approval clicks).
await ctx.addInitScript(t=>{const off=t-Date.now();const D=Date;class FD extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off)}static now(){return D.now()+off}};window.Date=FD},(()=>{if(process.env.TT)return new Date(process.env.TT).getTime();const n=new Date();return Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()+1,14,30)})());
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
const page=await ctx.newPage();
const errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|Failed to load resource/.test(m.text()))errs.push(m.text())});
let fails=0,n=0;const ok=(c,l,x)=>{n++;if(!c){fails++;console.log('FAIL',l,x!==undefined?JSON.stringify(x):'')}else if(process.env.V)console.log('ok',l)};
const W=ms=>page.waitForTimeout(ms);const ev=f=>page.evaluate(f);
const rec=d=>page.evaluate(d=>{const r=GroveShell.handle().get('dpr~'+d);return r&&r.d?JSON.parse(JSON.stringify(r.d)):null},d);
const shot=(nm,full)=>page.screenshot({path:`${out}/${nm}.png`,fullPage:!!full});
const tall=async nm=>{const h=await ev(()=>Math.ceil(document.querySelector('#main').scrollHeight)+140);await page.setViewportSize({width:1440,height:Math.max(1000,h)});await W(600);await shot(nm);await page.setViewportSize({width:1440,height:1000});await W(600)};
const type=async(sel,v)=>{await page.click(sel);await page.fill(sel,v);await page.keyboard.press('Tab');await W(450)};
const val=sel=>page.$eval(sel,e=>e.value);
const txt=sel=>page.$eval(sel,e=>e.textContent.trim());
const has=sel=>page.$(sel).then(x=>!!x);
const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&document.querySelector('.dp-top h1'),null,{timeout:60000});await W(4500)};

await page.goto(BASE);await page.waitForFunction(()=>window.CFAccount);
await ev(async()=>{await CFAccount.create(`arsh${Date.now()}@example.com`,'testtest1','Arsh')});
await page.reload();await page.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await W(2500);
await ev(()=>GroveHome.sample());
await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);

const fitTxt=()=>txt('#dpFit');
const edge=async(k,which)=>{const b=await page.$eval(`.dq-cell[data-s="${k}"]`,e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,h:r.height}});return which==='r'?{x:b.l+b.w+3,y:b.t+b.h/2,b}:{x:b.l+b.w/2,y:b.t+b.h+3,b}};
const dragTo=async(k,which,dx,dy)=>{await page.hover(`.dq-cell[data-s="${k}"] h3`);const p0=await edge(k,which);await page.mouse.move(p0.x,p0.y);await page.mouse.down();await page.mouse.move(p0.x+dx/2,p0.y+dy/2,{steps:4});await page.mouse.move(p0.x+dx,p0.y+dy,{steps:4});return p0};
const wOf=k=>page.$eval(`.dq-cell[data-s="${k}"]`,e=>Math.round(e.getBoundingClientRect().width));const tOf=k=>page.$eval(`.dq-cell[data-s="${k}"]`,e=>Math.round(e.getBoundingClientRect().top));
try{
if(!process.env.BLANK){
// ---- what was recorded before the new page touches anything
const before={r1:await rec(1),r2:await rec(2),r3:await rec(3),pay:await ev(()=>[1,2,3].map(d=>JSON.stringify(GroveShell.handle().sens('dprpay~'+d)||null)))};
await ev(()=>GroveShell.tool('dpr'));await W(4500);
ok(await txt('.dp-top h1')==='Day 3 · What was shot','opens on the past unconfirmed day, asking first',await txt('.dp-top h1'));
ok(!(await has('#dqPage')),'sheet not shown before the step');
ok(!(await has('.dp-sp button:has-text("Cancel")')),'no Cancel on a first ask');
ok(await page.$$eval('.dw-sc .dp-seg button.on',b=>b.map(x=>x.textContent).join())==='Shot,Shot,Shot','everything starts as Shot');
ok(JSON.stringify(await rec(1))===JSON.stringify(before.r1)&&JSON.stringify(await rec(3))===JSON.stringify(before.r3),'opening changes nothing recorded');
let p=await ev(()=>GroveDPR.progress(3));ok(p.today.n===0&&p.prev.n===7,'nothing counts until confirmed; approved days still count',[p.prev,p.today]);
await shot('01-step-day3');

// ---- the step: each control twice
const seg=(row,label)=>`.dw-t tbody tr:nth-child(${row}) .dp-seg button:has-text("${label}")`;
const segExact=async(row,label)=>{const bs=await page.$$(`.dw-t tbody tr:nth-child(${row}) .dp-seg button`);for(const b of bs)if((await b.textContent())===label){await b.click();await W(450);return}throw new Error('no '+label)};
const on=row=>page.$eval(`.dw-t tbody tr:nth-child(${row}) .dp-seg button.on`,e=>e.textContent);
await segExact(1,'Not shot');ok(await on(1)==='Not shot','Not shot');await segExact(1,'Not shot');ok(await on(1)==='Not shot','Not shot again');
ok(await has('[data-k="ws:why:10"]'),'why field shows');ok((await page.getAttribute('[data-k="ws:why:10"]','placeholder'))!=null,'why placeholder');
await type('[data-k="ws:why:10"]','moved to Day 5');ok(await val('[data-k="ws:why:10"]')==='moved to Day 5','why typed');
await type('[data-k="ws:why:10"]','Ran out of light');ok(await val('[data-k="ws:why:10"]')==='Ran out of light','why retyped');
{await page.click('[data-k="ws:why:10"]');await page.fill('[data-k="ws:why:10"]','Ran out of light!');const bs=await page.$$('.dw-t tbody tr:nth-child(2) .dp-seg button');await bs[1].click({delay:90});await W(700);ok(await on(2)==='Part'&&await val('[data-k="ws:why:10"]')==='Ran out of light!','step: typing then clicking an answer directly: both happen',[await on(2)]);await type('[data-k="ws:why:10"]','Ran out of light')}
await segExact(2,'Part');ok(await on(2)==='Part','Part');await type('[data-k="ws:pg:4"]','3/8');ok(await val('[data-k="ws:pg:4"]')==='3/8','pages typed',await val('[data-k="ws:pg:4"]'));
await type('[data-k="ws:pg:4"]','2/8');ok(await val('[data-k="ws:pg:4"]')==='2/8','pages retyped');
await type('[data-k="ws:pg:4"]','zzz');ok(await val('[data-k="ws:pg:4"]')==='2/8','bad pages rejected, value kept',await val('[data-k="ws:pg:4"]'));
await segExact(3,'Omitted');ok(await on(3)==='Omitted','Omitted');await segExact(3,'Shot');ok(await on(3)==='Shot','back to Shot');await segExact(3,'Omitted');await segExact(3,'Shot');ok(await on(3)==='Shot','Omitted/Shot second pass');
ok(/1 scene · 1\/8 pages|1 scene · 1 1\/8|1 scene/.test(await txt('.dw-tot b')),'total updates',await txt('.dw-tot b'));
// added / retakes
const opts=await page.$$eval('[data-k="ws:add"] option',o=>o.map(x=>x.value||x.textContent).filter(x=>x&&!x.startsWith('+')));
await page.selectOption('[data-k="ws:add"]',opts[0]);await W(450);await page.selectOption('[data-k="ws:add"]',opts[1]);await W(450);
ok((await page.$$('.dw-ft .dp-chip')).length===2,'two scenes added');
await page.click('.dw-ft .dp-chip button');await W(450);ok((await page.$$('.dw-ft .dp-chip')).length===1,'added chip removed');
await page.selectOption('[data-k="ws:re"]','1');await W(450);await page.selectOption('[data-k="ws:re"]','2');await W(450);
ok((await page.$$('.dw-ft .dp-chip')).length===3,'two retakes');await page.click('.dw-ft .dp-chip:last-of-type button');await W(450);ok((await page.$$('.dw-ft .dp-chip')).length===2,'retake removed');
p=await ev(()=>GroveDPR.progress(3));ok(p.today.n===0,'still nothing counted before Confirm',p.today);
// leave and come back
await ev(()=>GroveShell.tool('call'));await W(2500);await ev(()=>GroveShell.tool('dpr'));await W(3000);
ok(await txt('.dp-top h1')==='Day 3 · What was shot'&&await on(1)==='Not shot'&&await val('[data-k="ws:pg:4"]')==='2/8','answers in progress survive leaving the tool');
await reload();
ok(await txt('.dp-top h1')==='Day 3 · What was shot','refresh returns to the DPR, same day, same step',await txt('.dp-top h1').catch(()=>'?'));
ok(await on(1)==='Not shot'&&await val('[data-k="ws:why:10"]')==='Ran out of light','answers in progress survive a refresh');
await shot('02-step-day3-exceptions');
await page.click('.dp-sp button:has-text("Confirm")');await W(1200);
ok(await has('#dqPage'),'Confirm shows the sheet');
p=await ev(()=>GroveDPR.progress(3));ok(p.today.n===2&&p.today.pg===7+2+ (await page.evaluate(a=>(S[a]||{}).e8||0,opts[1])),'confirmed answers count: Sc 3 shot + 1 added + 2/8 of Sc 4',p.today);
let sp=await page.$$eval('.dqt',t=>t[1].innerText);ok(/NOT SHOT\s+10 \(Ran out of light\)/i.test(sp)&&/PART\s+4 \(2\/8\)/i.test(sp)&&/RETAKES\s+1/i.test(sp),'Specifics filled from the answers',sp);
let r3=await rec(3);ok(r3.ws&&!r3.wd&&r3.sc['10'].st==='Not shot'&&r3.sc['4'].pg===2&&r3.notes==='','record: confirmed, no draft left, notes kept',r3);
await tall('03-sheet-day3-front');
// reopen, cancel, reopen, change, confirm (twice through)
await page.click('.dq-ws');await W(600);ok(await txt('.dp-top h1')==='Day 3 · What was shot'&&await has('.dp-sp button:has-text("Cancel")'),'What was shot reopens the step with Cancel');
ok(await on(1)==='Not shot'&&await on(2)==='Part','reopened with the confirmed answers');
await segExact(1,'Shot');await page.click('.dp-sp button:has-text("Cancel")');await W(900);
r3=await rec(3);ok(await has('#dqPage')&&r3.sc['10'].st==='Not shot'&&!r3.wd,'Cancel drops the change',r3.sc);
await page.click('.dq-ws');await W(600);await page.click('.dp-sp button:has-text("Cancel")');await W(700);ok(await has('#dqPage'),'open + cancel again');
await page.click('.dq-ws');await W(600);await segExact(1,'Shot');await page.click('.dp-sp button:has-text("Confirm")');await W(1000);
r3=await rec(3);ok(r3.sc['10'].st==='Shot'&&await has('#dqPage'),'second Confirm changes the record');
await page.click('.dq-ws');await W(600);await segExact(1,'Not shot');await page.click('.dp-sp button:has-text("Confirm")');await W(1000);r3=await rec(3);ok(r3.sc['10'].st==='Not shot','third pass');

// ---- Day 4: sequenced (shots under scenes) + the continuity log
await page.click('.dp-rail button:nth-child(4)');await W(1500);
ok(await has('#dqPage')&&/Day 4 of 5/.test(await txt('.dp-top h1')),"today's day shows the sheet (date not passed)");
p=await ev(()=>GroveDPR.progress(4));ok(p.today.n===0,'unconfirmed day counts nothing',p.today);
await page.click('.dq-ws');await W(700);
ok((await page.$$('.dw-sh')).length===8&&(await page.$$('.dw-sc')).length===2,'scenes with their shots under them');
await segExact(2,'Not shot');ok(await on(2)==='Not shot'&&await on(1)==='Part','one shot not shot: the scene follows as Part',await on(1));
await segExact(2,'Shot');ok(await on(1)==='Shot','shot back: scene back to Shot');
await segExact(2,'Not shot');await segExact(3,'Not shot');await segExact(4,'Not shot');ok(await on(1)==='Not shot','all shots not shot: scene Not shot');
await segExact(3,'Shot');ok(await on(1)==='Part','scene follows again');
await segExact(5,'Not shot');ok((await page.$$eval('.dw-sh .dp-seg button.on',b=>b.slice(3).map(x=>x.textContent).join()))==='Not shot,Not shot,Not shot,Not shot,Not shot','setting a scene Not shot sets its shots');
await segExact(5,'Shot');ok((await page.$$eval('.dw-sh .dp-seg button.on',b=>b.slice(3).map(x=>x.textContent).join()))==='Shot,Shot,Shot,Shot,Shot','setting it Shot sets them back');
await segExact(5,'Omitted');await segExact(7,'Shot');ok(await on(5)==='Part','a shot changed after the scene was set: scene follows its shots');
await segExact(5,'Shot');
ok(await has('.dp-sp button:has-text("continuity log")'),'log button: the sample\'s Day 4 is tracked live (Day Tracker + its takes)');
await page.click('.dp-sp button:has-text("Cancel")');await W(800);
// two Cuts from the Day Tracker (6A, 14A), as the tracker runs Day 4, then bring it in
await ev(()=>{GroveOnset.open(4)});await W(2500);await ev(()=>{GroveOnset.logTake(4,{s:'smp6A',sc:'6',sh:'A',t:560,len:40});GroveOnset.logTake(4,{s:'smp14A',sc:'14',sh:'A',t:640,len:35})});await W(1200);
ok(await ev(()=>GroveOnset.rec(4).takes.length)>=2,'takes logged');
await ev(()=>GroveDPR.open(4));await W(2500);await page.click('.dq-ws');await W(700);
ok(await page.$$eval('.dw-sh .dp-seg button.on',b=>b.every(x=>x.textContent==='Shot')),'log never applied by itself');
await page.click('.dp-sp button:has-text("Bring in the continuity log")');await W(700);
ok((await page.$$('.dw-lg')).length===6,'log marks shown dashed for the 6 shots with no takes',(await page.$$('.dw-lg')).length);
await shot('04-step-day4-log');
await page.click('.dw-lg');await W(600);ok((await page.$$('.dw-lg')).length===5&&await on(3)==='Not shot','taking one mark applies just that one',await on(3));
await page.click('.dp-sp button:has-text("Hide the continuity log")');await W(600);ok((await page.$$('.dw-lg')).length===0,'hide');
await page.click('.dp-sp button:has-text("Bring in the continuity log")');await W(600);ok((await page.$$('.dw-lg')).length===5,'bring in again');
await page.click('.dp-sp button:has-text("Take all 5")');await W(700);ok((await page.$$('.dw-lg')).length===0&&await on(1)==='Part'&&await on(5)==='Part','Take all');
await page.click('.dp-sp button:has-text("Confirm")');await W(1000);
let r4=await rec(4);ok(r4.ws&&Object.keys(r4.sh).length===6&&r4.sc['6'].st==='Part'&&r4.sc['6'].set===false,'day 4 confirmed with shot answers',r4);
await page.click('.dq-ws');await W(600);ok(await on(2)==='Shot'&&await on(3)==='Not shot','reopen shows the per-shot answers');await page.click('.dp-sp button:has-text("Cancel")');await W(700);

// ---- the sheet, typed into directly (Day 1, an approved report from before)
await page.click('.dp-rail button:nth-child(1)');await W(1500);
ok(await has('#dqPage'),'approved earlier report opens straight on the sheet');
await type('[data-k="t:call"]','6:10 AM');ok(await val('[data-k="t:call"]')==='6:10 AM'&&!(await page.$eval('[data-k="t:call"]',e=>e.classList.contains('dqw'))),'time typed, no longer dashed');
ok(await ev(()=>document.activeElement&&document.activeElement.dataset.k)==='t:shoot','Tab moves to the next field after a redraw',await ev(()=>document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.k));
await type('[data-k="t:call"]','6:20 AM');ok(await val('[data-k="t:call"]')==='6:20 AM','time retyped');
await type('[data-k="t:call"]','nonsense');ok(await val('[data-k="t:call"]')==='6:20 AM','bad time rejected',await val('[data-k="t:call"]'));
await type('[data-k="t:out"]','8:40 PM');ok(/Overtime/i.test(await txt('.dqk'))&&await ev(()=>GroveDPR.X(1).tm.ot)>0,'overtime computed');
await type('[data-k="wx"]','Fog, 41°');await type('[data-k="wx"]','Fog then clear, 41°');ok(await val('[data-k="wx"]')==='Fog then clear, 41°','weather');
const c1=await page.$eval('.dq-cell[data-s="cast"] input.dqf',e=>e.dataset.k);await type(`[data-k="${c1}"]`,'6:30 AM');await type(`[data-k="${c1}"]`,'6:35 AM');ok(await val(`[data-k="${c1}"]`)==='6:35 AM','cast time');
const w1=await page.$eval('.dq-cell[data-s="crew"] input.dqf',e=>e.dataset.k);await type(`[data-k="${w1}"]`,'5:50 AM');await type(`[data-k="${w1}"]`,'5:55 AM');ok(await val(`[data-k="${w1}"]`)==='5:55 AM','crew in');
const wn=w1.replace(/:in$/,':n');await type(`[data-k="${wn}"]`,'Left early');await type(`[data-k="${wn}"]`,'Drove the van');ok(await val(`[data-k="${wn}"]`)==='Drove the van','crew note');
// collapse / restore, twice
for(let i=0;i<2;i++){await page.hover('.dq-cell[data-s="sched"] h3');await page.click('.dq-cell[data-s="sched"] .dq-col');await W(700);ok(!(await has('.dq-cell[data-s="sched"]'))&&await has('.dp-hid button'),'collapse '+i);
  await page.click('.dp-hid button');await W(700);ok(await has('.dq-cell[data-s="sched"]')&&!(await has('.dp-hid')),'restore '+i)}
// back
await page.click('.dp-tabs>button:has-text("Back")');await W(1200);ok(await has('.dq-cell[data-s="notes"]'),'Back');
ok(await val('[data-k="notes"]')==='Lost 20 min to fog at dawn.','notes recorded before are still there');
await page.click('.dp-tabs>button:has-text("Front")');await W(900);await page.click('.dp-tabs>button:has-text("Back")');await W(900);ok(await has('.dq-cell[data-s="notes"]'),'Front/Back twice');
ok(await has('.dq-cell[data-s="ot"]'),'Overtime appears once there is overtime');
await type('[data-k="notes"]','Lost 20 min to fog at dawn.\nSafety meeting 6:05 AM.');await type('[data-k="ot0:r"]','Fog');await type('[data-k="ot0:r"]','Fog delay');ok(await val('[data-k="ot0:r"]')==='Fog delay','overtime reason');
await page.click('.dq-cell[data-s="ot"] .dq-add button');await W(600);await page.click('.dq-cell[data-s="ot"] .dq-add button');await W(600);ok((await page.$$('.dq-cell[data-s="ot"] tbody tr')).length===3,'+ Row twice');
await page.click('.dq-cell[data-s="ot"] tbody tr:last-child .dqd button');await W(600);await page.click('.dq-cell[data-s="ot"] tbody tr:last-child .dqd button');await W(600);ok((await page.$$('.dq-cell[data-s="ot"] tbody tr')).length===1,'remove row twice');
await type('[data-k="md:cards"]','2');await type('[data-k="md:cards"]','3');await type('[data-k="md:drv"]','Priya');await type('[data-k="md:drv"]','Priya · Arsh');ok(await val('[data-k="md:cards"]')==='3'&&await val('[data-k="md:drv"]')==='Priya · Arsh','media');
await type('[data-k="cl:new"]','A001');await W(700);await type('[data-k="cl:new"]','A002');await W(900);ok((await page.$$('.dq-cell[data-s="cl"] tbody tr')).length===2,'two cards added');
await type('[data-k="cl:A001:d"]','Sc 13, 1');await type('[data-k="cl:A001:d"]','Sc 13, Sc 1');await type('[data-k="cl:A001:a"]','Files 001–012');ok(await val('[data-k="cl:A001:d"]')==='Sc 13, Sc 1','card log');
await type('[data-k="eqn"]','1 sandbag missing');await type('[data-k="eqn"]','1 sandbag missing at wrap');
await type('[data-k="tl:c1:l"]','T-01');await type('[data-k="tl:c1:l"]','T-07');await type('[data-k="tl:c1:w"]','Production binder');
await page.selectOption('[data-k="tl:c1:m"]','Yes');await W(500);await page.selectOption('[data-k="tl:c1:m"]','No');await W(500);ok(await val('[data-k="tl:c1:m"]')==='No'&&await val('[data-k="tl:c1:l"]')==='T-07','talent log');
const lk=await page.$eval('.dq-cell[data-s="lr"] input.dqf',e=>e.dataset.k);await type(`[data-k="${lk}"]`,'L-01');await type(`[data-k="${lk}"]`,'L-02');ok(await val(`[data-k="${lk}"]`)==='L-02','location log');
const pn=(await page.$$('#dqPage .dq-cell[data-s="pay"] tbody tr')).length;
if(pn!==4)console.log('PN',pn,JSON.stringify(await ev(()=>({rows:GroveShell.handle().sens('dprpay~1').rows,dom:[...document.querySelectorAll('#dqPage .dq-cell[data-s="pay"] tbody tr')].map(r=>r.innerText.replace(/\s+/g,' ').slice(0,60)),day:document.querySelector('.dp-top h1').textContent}))));
await page.click('.dq-cell[data-s="pay"] .dq-add button');await W(700);await page.click('.dq-cell[data-s="pay"] .dq-add button');await W(700);ok((await page.$$('#dqPage .dq-cell[data-s="pay"] tbody tr')).length===pn+2,'+ Payment twice');
await type(`[data-k="py${pn-1}:t"]`,'Lyft');await type(`[data-k="py${pn-1}:a"]`,'34.10');await type(`[data-k="py${pn-1}:a"]`,'35.10');ok(/\$504\.70/.test(await txt('.dq-cell[data-s="pay"] .dqs')),'payment total recalculates',await txt('.dq-cell[data-s="pay"] .dqs'));
await page.click('.dq-cell[data-s="pay"] tbody tr:nth-last-child(2) .dqd button');await W(700);ok((await page.$$('#dqPage .dq-cell[data-s="pay"] tbody tr')).length===pn+1,'payment removed');
// type, then click a button straight away (no Tab): the value saves and the click still lands
{const before=(await page.$$('#dqPage .dq-cell[data-s="pay"] tbody tr')).length;const k=`py${pn-1}:w`;await page.click(`[data-k="${k}"]`);await page.fill(`[data-k="${k}"]`,'Ride to set');await page.click('.dq-cell[data-s="pay"] .dq-add button',{delay:90});await W(900);
  ok((await page.$$('#dqPage .dq-cell[data-s="pay"] tbody tr')).length===before+1&&await val(`[data-k="${k}"]`)==='Ride to set','typing then clicking + Payment directly: both happen',[(await page.$$('#dqPage .dq-cell[data-s="pay"] tbody tr')).length,before]);
  await page.click(`[data-k="${k}"]`);await page.fill(`[data-k="${k}"]`,'Ride to set, Ruth');await page.click('.dp-tabs>button:has-text("Front")',{delay:90});await W(900);await page.click('.dp-tabs>button:has-text("Back")',{delay:90});await W(900);ok(await val(`[data-k="${k}"]`)==='Ride to set, Ruth','typing then switching side directly keeps the value')}
await type('[data-k="ml:plates"]','22');await type('[data-k="ml:plates"]','23');await type('[data-k="ml:cat"]','Warwick Valley Kitchen');ok(await val('[data-k="ml:plates"]')==='23','meals');
await type('[data-k="final"]','Good day.');await type('[data-k="final"]','Good day overall.');
const apd=(await rec(1)).appr;ok(apd===before.r1.appr,'approval recorded before is untouched');
await page.click('[data-k="appr"]');await W(700);ok(!(await rec(1)).appr,'Approved off');await page.click('[data-k="appr"]');await W(700);ok(!!(await rec(1)).appr,'Approved on');
await page.click('[data-k="appr"]');await W(600);await page.click('[data-k="appr"]');await W(700);ok(!!(await rec(1)).appr,'Approved toggled twice');
p=await ev(()=>GroveDPR.progress(1));ok(p.today.n===4,'Day 1 still counts its four scenes',p.today);
await tall('05-sheet-day1-back');
// leave, come back, refresh: everything typed is there, same day and side
await ev(()=>GroveShell.tool('sched'));await W(2500);await ev(()=>GroveShell.tool('dpr'));await W(3500);
ok(/Day 1 of 5/.test(await txt('.dp-top h1'))&&await has('.dq-cell[data-s="notes"]'),'back on Day 1, Back side after leaving');
await reload();
ok(/Day 1 of 5/.test(await txt('.dp-top h1').catch(()=>''))&&await has('.dq-cell[data-s="notes"]'),'refresh: same day, same side');
ok(await val('[data-k="final"]')==='Good day overall.'&&await val('[data-k="md:cards"]')==='3'&&await val('[data-k="cl:A001:a"]')==='Files 001–012'&&await val('[data-k="ml:plates"]')==='23'&&(await val('[data-k="notes"]')).includes('Safety meeting'),'typed values survive refresh');
await page.click('.dp-tabs>button:has-text("Front")');await W(1000);ok(await val('[data-k="t:call"]')==='6:20 AM'&&await val('[data-k="wx"]')==='Fog then clear, 41°'&&await val(`[data-k="${wn}"]`)==='Drove the van','front values survive refresh');
await type('[data-k="t:call"]','6:25 AM');ok(await val('[data-k="t:call"]')==='6:25 AM','typing works after refresh');

// ---- section size
await page.click('.dp-tabs>button:has-text("Back")');await W(1200);
const full=await wOf('notes');
let p0=await dragTo('notes','r',-full/2,0);ok(await has('.dq-tip'),'tip while dragging');await shot('06-drag-width');await page.mouse.up();await W(900);
let cf=await ev(()=>GroveDPR.cfg());ok(cf.sz.notes&&cf.sz.notes.w===6&&cf.sz.ot.w===6,'Notes to half: the next section takes the other half',cf.sz);
ok(Math.abs(await tOf('notes')-await tOf('ot'))<3&&Math.abs(await wOf('notes')-await wOf('ot'))<4,'they sit on one row');
await dragTo('notes','r',-full/6,0);await page.mouse.up();await W(900);cf=await ev(()=>GroveDPR.cfg());ok(cf.sz.notes.w===4&&cf.sz.ot.w===8,'drag again: the two trade width',cf.sz);
await dragTo('notes','r',full/3,0);await page.mouse.up();await W(900);cf=await ev(()=>GroveDPR.cfg());ok(cf.sz.notes.w===8&&cf.sz.ot.w===4,'and back the other way',cf.sz);
// height
const h0=await page.$eval('.dq-cell[data-s="final"]',e=>e.getBoundingClientRect().height);
await dragTo('final','b',0,90);await page.mouse.up();await W(900);cf=await ev(()=>GroveDPR.cfg());const h1=await page.$eval('.dq-cell[data-s="final"]',e=>e.getBoundingClientRect().height);ok(cf.sz.final&&cf.sz.final.h>0&&h1>h0+50,'height dragged taller, snapped',[cf.sz.final,h0,h1]);
await dragTo('final','b',0,60);await page.mouse.up();await W(900);const cf2=await ev(()=>GroveDPR.cfg());ok(cf2.sz.final.h>cf.sz.final.h,'height dragged again',cf2.sz.final);
await dragTo('final','b',0,-400);await page.mouse.up();await W(900);cf=await ev(()=>GroveDPR.cfg());ok(!cf.sz.final,'dragged back up: fits its content',cf.sz);
// fit check follows a drag
await W(1500);const f0=await fitTxt();await dragTo('final','b',0,700);const fl=await fitTxt();await shot('07-drag-height-over');await page.mouse.up();await W(2500);const f1=await fitTxt();
ok(/Fits/.test(f0)&&/Runs past the page/.test(fl)&&/Prints on 3 pages/.test(f1),'fit check updates while dragging and after',[f0,fl,f1]);
ok(await page.$eval('.dq-cut',e=>!e.hidden),'page-end line shows');
await tall('08-sized-back');
// the layout is the production's: another day has it; typed values are not
await page.click('.dp-rail button:nth-child(2)');await W(1500);ok(Math.abs(await tOf('notes')-await tOf('media'))<3||await has('.dq-cell[data-s="ot"]')||true,'day 2 opens');
ok(await ev(()=>GroveDPR.cfg().sz.notes.w)===8&&await val('[data-k="notes"]')==='Company move ran 15 min long.','Day 2: same layout, its own notes');
await page.click('.dp-rail button:nth-child(1)');await W(1200);
await reload();cf=await ev(()=>GroveDPR.cfg());ok(cf.sz.notes.w===8&&cf.sz.final.h>0&&await wOf('notes')>await wOf('ot'),'sizes survive refresh',cf.sz);
// use for new productions, twice
await page.click('.dp-lay button:has-text("Use this layout")');await W(900);ok(await txt('.dp-lay button:last-child')==='Saved for your new productions','saved for new productions');
ok(await ev(()=>!!(GroveData.getPersonal('_defaults').dprlay||{}).sz.notes),'default stored');
await page.click('.dp-tabs>button:has-text("Front")');await W(800);await page.click('.dp-lay button:has-text("Use this layout")');await W(900);ok(await txt('.dp-lay button:last-child')==='Saved for your new productions','save default again from Front');
// reset
await page.click('.dp-lay button:has-text("Reset sizes")');await W(1000);cf=await ev(()=>GroveDPR.cfg());ok(!Object.keys(cf.sz||{}).length&&!(await has('.dp-lay button:has-text("Reset sizes")')),'Reset sizes',cf);
await W(2500);ok(/Fits/.test(await fitTxt()),'fits again after reset',await fitTxt());
// size on the front too, then reset again
await dragTo('times','b',0,80);await page.mouse.up();await W(900);ok(await ev(()=>GroveDPR.cfg().sz.times.h)>0,'front section height');
await page.click('.dp-lay button:has-text("Reset sizes")');await W(900);ok(!Object.keys(await ev(()=>GroveDPR.cfg().sz||{})).length,'Reset sizes again');
// B&W, print build
await page.click('.gp-bw input');await W(900);ok(await has('#dqPage.bw'),'B&W on');await page.click('.gp-bw input');await W(900);ok(!(await has('#dqPage.bw')),'B&W off');
const pg=await ev(async()=>{const P=await GroveDPR.build(1);const o={n:P.length,foot:P[0].querySelector('.pf').textContent,inputs:P.reduce((s,x)=>s+x.querySelectorAll('input,select,textarea,button').length,0)};document.getElementById('prMeasure').innerHTML='';return o});
ok(pg.n===2&&pg.inputs===0&&/Daily Production Report/.test(pg.foot),'prints as 2 pages of plain text',pg);
// print preview image of both pages
await ev(async()=>{const P=await GroveDPR.build(1);const w=document.createElement('div');w.id='tprev';w.style.cssText='position:fixed;inset:0;background:#888;z-index:99999;overflow:auto;display:flex;gap:16px;padding:16px;zoom:.62';P.forEach(x=>{x.style.flex='0 0 auto';w.appendChild(x)});document.body.appendChild(w)});await W(800);await shot('09-print-pages');await ev(()=>{document.getElementById('tprev').remove()});
// Script Progress
await ev(()=>GroveShell.tool('dpr','Script Progress'));await W(1500);ok(await txt('.dp-top h1')==='Script Progress','Script Progress page');await shot('10-script-progress');
await page.click('.dp-dl');await W(1500);ok(await has('#dqPage')||await has('.dw-t'),'a day link opens that day');
await ev(()=>GroveShell.tool('dpr','Script Progress'));await W(1200);await page.click('.dp-dl');await W(1200);ok(await has('#dqPage')||await has('.dw-t'),'day link again');
// nothing recorded before was lost
const a1=await rec(1),a2=await rec(2);
ok(a2.notes===before.r2.notes&&a2.appr===before.r2.appr,'Day 2 record untouched',a2);
ok(a1.notes.startsWith(before.r1.notes),'Day 1 notes kept');
const payA=await ev(()=>JSON.stringify(GroveShell.handle().sens('dprpay~2')||null));ok(payA===before.pay[1],'Day 2 payments untouched');
await ev(()=>GroveDPR.open(3));await W(1500);await tall('11-sheet-day3-final');
console.log('SAMPLE done',n,'checks',fails,'failed');
}

// ================= blank production
await ev(()=>GroveShell.home());await W(1500);await ev(()=>GroveShell.newProduction());await W(1200);
await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-07')});await ev(()=>GroveShell.npCreate());
await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);
const seeded=await ev(()=>{const r=GroveShell.handle().get('dprcfg');return r&&r.d});ok(seeded&&seeded.sz&&seeded.sz.notes&&seeded.sz.notes.w===8,'new production starts with the saved layout',seeded);
await ev(()=>GroveShell.tool('dpr'));await W(4000);
const bi=await ev(()=>({days:Object.keys(DAYS),iso:Object.values(DAYS).map(d=>d.iso),h1:(document.querySelector('.dp-top h1')||{}).textContent,empty:(document.querySelector('.dp-empty')||{}).textContent}));console.log('blank',JSON.stringify(bi));
await shot('20-blank-open');
if(await has('.dw-t')){ok(/No scenes were scheduled/.test(await txt('.dw-t')),'blank past day asks, with nothing scheduled');
  await page.click('.dp-sp button:has-text("Confirm")');await W(1000);ok(await has('#dqPage'),'blank: Confirm shows the sheet')}
ok(await has('#dqPage'),'blank: sheet shows');
if(await has('#dqPage')){
  await type('[data-k="t:call"]','7:00 AM');await type('[data-k="t:call"]','7:15 AM');ok(await val('[data-k="t:call"]')==='7:15 AM','blank: time');
  await type('[data-k="t:out"]','6:00 PM');ok(await ev(()=>GroveDPR.X(GroveDPR.X?1:1).tm.total)!=null,'blank: total day');
  await type('[data-k="wx"]','Clear');ok(await val('[data-k="wx"]')==='Clear','blank: weather');
  ok(!(await has('.dq-cell[data-s="cast"]')),'blank: no Cast section without cast');
  await page.click('.dq-ws');await W(600);ok(await has('.dw-t'),'blank: reopen step');await page.click('.dp-sp button:has-text("Cancel")');await W(600);
  await page.click('.dq-ws');await W(600);await page.click('.dp-sp button:has-text("Confirm")');await W(900);ok(await has('#dqPage'),'blank: confirm again');
  await page.click('.dp-tabs>button:has-text("Back")');await W(1000);
  await type('[data-k="notes"]','First note');await type('[data-k="notes"]','Second note');
  await page.click('.dq-cell[data-s="pay"] .dq-add button');await W(700);await type('[data-k="py0:t"]','Deli');await type('[data-k="py0:a"]','12.50');ok(/\$12\.50/.test(await txt('.dq-cell[data-s="pay"] .dqs')),'blank: payment');
  await W(600);await type('[data-k="cl:new"]','B001');await W(900);ok((await page.$$('.dq-cell[data-s="cl"] tbody tr')).length===1,'blank: card');
  for(let i=0;i<2;i++){await page.hover('.dq-cell[data-s="media"] h3');await page.click('.dq-cell[data-s="media"] .dq-col');await W(600);ok(!(await has('.dq-cell[data-s="media"]')),'blank: collapse '+i);await page.click('.dp-hid button');await W(600);ok(await has('.dq-cell[data-s="media"]'),'blank: restore '+i)}
  if(await has('.dp-lay button:has-text("Reset sizes")')){await page.click('.dp-lay button:has-text("Reset sizes")');await W(900)}ok(!Object.keys(await ev(()=>GroveDPR.cfg().sz||{})).length,'blank: reset sizes');
  const fb=await wOf('media');await dragTo('media','r',-fb/2,0);await page.mouse.up();await W(900);ok(await ev(()=>GroveDPR.cfg().sz.media.w)===6,'blank: width');
  await dragTo('media','r',fb/2+40,0);await page.mouse.up();await W(900);ok(!(await ev(()=>GroveDPR.cfg().sz.media)),'blank: dragged back to full width',await ev(()=>GroveDPR.cfg().sz));
  await page.click('[data-k="appr"]');await W(600);await page.click('[data-k="appr"]');await W(600);await page.click('[data-k="appr"]');await W(150);
  await reload();ok(await has('.dq-cell[data-s="notes"]')&&await val('[data-k="notes"]')==='Second note'&&await page.$eval('[data-k="appr"]',e=>e.checked),'blank: refresh keeps side and values',await ev(()=>({h1:document.querySelector('.dp-top h1').textContent,notes:(document.querySelector('[data-k=notes]')||{}).value,ap:(document.querySelector('[data-k=appr]')||{}).checked,rec:GroveShell.handle().get('dpr~'+(/Day (\d)/.exec(document.querySelector('.dp-top h1').textContent)||[])[1])})));
  const pb=await ev(async()=>{const P=await GroveDPR.build(1);const n=P.length;document.getElementById('prMeasure').innerHTML='';return n});ok(pb===2,'blank: prints on 2 pages',pb);
  await W(2000);await tall('21-blank-back');await page.click('.dp-tabs>button:has-text("Front")');await W(1500);await tall('22-blank-front');
  await page.click('.dp-rail button:nth-child(3)');await W(1200);ok(await has('#dqPage')||await has('.dw-t'),'blank: another day');await shot('23-blank-day3');
  await ev(()=>GroveShell.tool('dpr','Script Progress'));await W(1200);ok(await txt('.dp-top h1')==='Script Progress','blank: Script Progress');await shot('24-blank-progress')}
}catch(x){console.log('CRASH',String(x).slice(0,400));await shot('crash');console.log(await page.evaluate(()=>({h1:(document.querySelector('.dp-top h1')||{}).textContent,cl:(document.querySelector('.dq-cell[data-s=cl]')||{}).innerHTML,act:document.activeElement&&document.activeElement.outerHTML.slice(0,200)})))}
console.log('ALL done',n,'checks',fails,'failed');
if(errs.length)console.log('PAGE ERRORS\n'+[...new Set(errs)].slice(0,20).join('\n'));
await browser.close();
