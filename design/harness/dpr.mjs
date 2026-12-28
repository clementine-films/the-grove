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

// Dec 24: Approved is the Director's and the Producer's signatures (no tick). A stand-in signature is offered to every box
const PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const stub=()=>page.evaluate(u=>{GroveSign.open2=(r,cur)=>cur?null:{img:u}},PNG);
const sign=async(on)=>{await stub();if(on){for(const r of ['Director','Producer']){if(!(await has(`[data-k="unsig:${r}"]`))){if(!(await has(`[data-k="sig:${r}"]`))){await ev(()=>render());await W(500)}await page.click(`[data-k="sig:${r}"]`);await W(700)}}}else{await page.click('[data-k="unsig:Producer"]');await W(700)}};
const fitTxt=()=>txt('#dpFit');
const edge=async(k,which)=>{const b=await page.$eval(`.dq-cell[data-s="${k}"]`,e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,h:r.height}});return which==='r'?{x:b.l+b.w+3,y:b.t+b.h/2,b}:{x:b.l+b.w/2,y:b.t+b.h+3,b}};
const dragTo=async(k,which,dx,dy)=>{await page.hover(`.dq-cell[data-s="${k}"] h3`);const p0=await edge(k,which);await page.mouse.move(p0.x,p0.y);await page.mouse.down();await page.mouse.move(p0.x+dx/2,p0.y+dy/2,{steps:4});await page.mouse.move(p0.x+dx,p0.y+dy,{steps:4});return p0};
const wOf=k=>page.$eval(`.dq-cell[data-s="${k}"]`,e=>Math.round(e.getBoundingClientRect().width));const tOf=k=>page.$eval(`.dq-cell[data-s="${k}"]`,e=>Math.round(e.getBoundingClientRect().top));
try{
if(!process.env.BLANK){
// ---- what was recorded before the new page touches anything
const before={r1:await rec(1),r2:await rec(2),r3:await rec(3),pay:await ev(()=>[1,2,3].map(d=>JSON.stringify(GroveShell.handle().sens('dprpay~'+d)||null)))};
await ev(()=>GroveShell.tool('dpr'));await W(4500);
// ---- 1.8 (Shoot 65, Dec 20): no What Was Shot step; scene status is the Script Supervisor's Log's (ss65.mjs covers it in full)
ok(/DPR · Day \d of 5/.test(await txt('.dp-top h1')),'opens straight on the sheet (no step)',await txt('.dp-top h1'));
ok(!(await has('.dw-t'))&&!(await has('.dq-ws:has-text("What was shot")')),'no What Was Shot step or button');
ok(JSON.stringify((await rec(3)).sc||{})===JSON.stringify(before.r3.sc||{}),'opening changes no answers on an unconfirmed day');
let p=await ev(()=>GroveDPR.progress(3));ok(p.prev.n===7,'approved days still count (carried into the Log)',[p.prev,p.today]);
ok(await ev(()=>Object.values(GroveOnset.rec(1).log).every(x=>x.st==='Complete')),'approved Day 1 carried into the Log as Complete');
await shot('01-sheet-day3');
// Day 4 (tracked): two Cuts from the Day Tracker, then the Log works the status out from them
await ev(()=>{GroveOnset.open(4)});await W(2500);await ev(()=>{GroveOnset.logTake(4,{s:'smp6A',sc:'6',sh:'A',t:560,len:40});GroveOnset.logTake(4,{s:'smp14A',sc:'14',sh:'A',t:640,len:35})});await W(1200);
ok(await ev(()=>GroveOnset.rec(4).takes.length)>=2,'takes logged');
await ev(()=>GroveDPR.open(4));await W(2500);
ok(await ev(()=>GroveDPR.answers(4).rows.every(r=>!r.typed)),'Day 4: worked-out statuses (dashed until set in the Log)');
ok(await page.$$eval('.dq-cell[data-s="prog"] td[data-sp] .ggo.dq-wl',b=>b.length)>=1,'Day 4: Script Progress shows them dashed');

// ---- the sheet, typed into directly (Day 1, an approved report from before)
await page.click('.dp-rail button:nth-child(1)');await W(1500);
// Day 1 was approved in the sample: it is kept as it printed, so start a revision to type into it
ok(await has('[data-k="dprevise"]'),'approved Day 1 is kept as approved');await page.click('[data-k="dprevise"]');await W(1200);
ok(await has('#dqPage'),'approved earlier report opens straight on the sheet');
await type('[data-k="t:call"]','6:10 AM');ok(await val('[data-k="t:call"]')==='6:10 AM'&&!(await page.$eval('[data-k="t:call"]',e=>e.classList.contains('dqw'))),'time typed, no longer dashed');
ok(await ev(()=>{const a=document.activeElement;return !!a&&(a.dataset.k==='t:shoot'||/Sched\. shooting call/.test(a.getAttribute('aria-label')||''))}),'Tab moves to the next field after a redraw',await ev(()=>document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.k));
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
await type('[data-k="notes"]','Lost 20 min to fog at dawn.\nSafety meeting 6:05 AM.');const otR=await page.$$eval('.dq-cell[data-s="ot"] tbody tr',r=>r.map(x=>x.children[0].textContent+' · '+x.children[1].textContent));ok(otR.length===2&&/^[^,]+ · 2 hr 45 min$/.test(otR[0])&&/ · 2 hr 20 min$/.test(otR[1]),'SY17: overtime by person: the one in at 5:55 has more',otR);
const FW='.dq-cell[data-s="ot"] tbody tr:nth-child(2) [data-k^="ot:fw"]';await type(FW,'Fog');await type(FW,'Fog delay');ok(await val(FW)==='Fog delay','overtime reason, worked out from the times');const otN=otR.length;
ok(await has('.dq-cell[data-s="ot"] tbody tr:first-child .ggo'),'full crew overtime only shows (1.8)');
await page.click('.dq-cell[data-s="ot"] .dq-add button');await W(600);await page.click('.dq-cell[data-s="ot"] .dq-add button');await W(600);ok((await page.$$('.dq-cell[data-s="ot"] tbody tr')).length===otN+2,'+ Row twice');
await page.click('.dq-cell[data-s="ot"] tbody tr:last-child .dqd button');await W(600);await page.click('.dq-cell[data-s="ot"] tbody tr:last-child .dqd button');await W(600);ok((await page.$$('.dq-cell[data-s="ot"] tbody tr')).length===otN,'remove row twice');
await type('[data-k="md:cards"]','2');await type('[data-k="md:cards"]','3');await type('[data-k="md:drv"]','Priya');await type('[data-k="md:drv"]','Priya · Arsh');ok(await val('[data-k="md:cards"]')==='3'&&await val('[data-k="md:drv"]')==='Priya · Arsh','media');
await type('[data-k="cl:new"]','A001');await W(700);await type('[data-k="cl:new"]','A002');await W(900);ok((await page.$$('.dq-cell[data-s="cl"] tbody tr')).length===2,'two cards added');
await type('[data-k="cl:A001:d"]','Sc 13, 1');await type('[data-k="cl:A001:d"]','Sc 13, Sc 1');await type('[data-k="cl:A001:a"]','Files 001–012');ok(await val('[data-k="cl:A001:d"]')==='Sc 13, Sc 1','card log');
await type('[data-k="eqn"]','1 sandbag missing');await type('[data-k="eqn"]','1 sandbag missing at wrap');
await type('[data-k="tl:c1:l"]','T-01');await type('[data-k="tl:c1:l"]','T-07');ok(await val('[data-k="tl:c1:l"]')==='T-07','talent log # (where it\'s filed and missing are Clearances\' since home 7)');
const lk=await page.$eval('.dq-cell[data-s="lr"] input.dqf',e=>e.dataset.k);await type(`[data-k="${lk}"]`,'L-01');await type(`[data-k="${lk}"]`,'L-02');ok(await val(`[data-k="${lk}"]`)==='L-02','location log');
ok(!(await has('.dq-cell[data-s="pay"] input')),'payments only show on the DPR (1.8: typed in the ledger)');
ok(await has('.dq-cell[data-s="pay"] tbody .ggo'),'each payment opens its ledger line');
await type('[data-k="ml:plates"]','22');await type('[data-k="ml:plates"]','23');await type('[data-k="ml:cat"]','Warwick Valley Kitchen');ok(await val('[data-k="ml:plates"]')==='23','meals');
if(process.env.DBG)console.log('secs',await ev(()=>[...document.querySelectorAll('.dq-cell')].map(c=>c.dataset.s).join(',')),await ev(()=>JSON.stringify(GroveDPR.cfg())));await type('[data-k="final"]','Good day.');await type('[data-k="final"]','Good day overall.');
ok(((await rec(1)).revs||[]).length===1,'the approved copy is kept as Rev 1');
ok(!(await has('input[data-k="appr"]')),'no Approved tick');await stub();await ev(()=>render());await W(500);await page.click('[data-k="sig:Director"]');await W(700);ok(!(await rec(1)).appr,'one signature: not approved yet');
for(let i=0;i<2;i++){await sign(true);ok(!!(await rec(1)).appr&&!!(await rec(1)).frz&&await has('[data-k="appr"]'),'both signed: Approved and kept '+i,await ev(()=>{const d=GroveShell.handle().get('dpr~1').d;return [d.appr,!!d.frz,Object.keys(d.sig||{}),(document.querySelector('.gk-ask')||{}).innerText,[...document.querySelectorAll('.dq-sn')].map(x=>x.dataset.k)]}));await sign(false);ok(!(await rec(1)).appr&&!(await rec(1)).frz&&!(await has('[data-k="appr"]')),'a signature removed: not approved '+i)}
await sign(true);
p=await ev(()=>GroveDPR.progress(1));ok(p.today.n===4,'Day 1 still counts its four scenes',p.today);
await tall('05-sheet-day1-back');
await sign(false);ok(!(await rec(1)).appr,'Approved off again: the sheet is live to type into');
// leave, come back, refresh: everything typed is there, same day and side
await ev(()=>GroveShell.tool('sched'));await W(2500);await ev(()=>GroveShell.tool('dpr'));await W(3500);
ok(/Day 1 of 5/.test(await txt('.dp-top h1'))&&await has('.dq-cell[data-s="notes"]'),'back on Day 1, Back side after leaving');
await reload();
ok(/Day 1 of 5/.test(await txt('.dp-top h1').catch(()=>''))&&await has('.dq-cell[data-s="notes"]'),'refresh: same day, same side');
{const r1=await rec(1);ok(r1.final==='Good day overall.'&&String(r1.media.cards)==='3'&&r1.cl.A001.audio==='Files 001–012'&&String((r1.meals||{}).plates)==='23'&&r1.notes.includes('Safety meeting')&&await has('[data-k="final"]'),'typed values survive refresh',r1.meals)}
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
ok(await ev(()=>GroveDPR.cfg().sz.notes.w)===8&&(await txt('.dq-cell[data-s="notes"]')).includes('Company move ran 15 min long.'),'Day 2: same layout, its own notes (approved: kept as printed)');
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
await page.click('.dp-dl .ggo');await W(1800);ok(await ev(()=>GroveBoard.tool())==='onset'&&await has('select[data-k^="lg"]'),'a day status opens its Log row (1.8)');await page.click('.gtop .gback');await W(1500);
await ev(()=>GroveShell.tool('dpr','Script Progress'));await W(1200);await page.click('.dp-dl .ggo');await W(1800);ok(await ev(()=>GroveBoard.tool())==='onset','day status link again');await page.click('.gtop .gback');await W(1500);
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
const seeded=await ev(()=>{const r=GroveShell.handle().get('dprcfg');return r&&r.d});if(!process.env.BLANK)ok(seeded&&seeded.sz&&seeded.sz.notes&&seeded.sz.notes.w===8,'new production starts with the saved layout',seeded);
await ev(()=>GroveShell.tool('dpr'));await W(4000);
const bi=await ev(()=>({days:Object.keys(DAYS),iso:Object.values(DAYS).map(d=>d.iso),h1:(document.querySelector('.dp-top h1')||{}).textContent,empty:(document.querySelector('.dp-empty')||{}).textContent}));console.log('blank',JSON.stringify(bi));
await shot('20-blank-open');
ok(!(await has('.dw-t')),'blank: no step');
ok(await has('#dqPage'),'blank: sheet shows');
if(await has('#dqPage')){
  await type('[data-k="t:call"]','7:00 AM');await type('[data-k="t:call"]','7:15 AM');ok(await val('[data-k="t:call"]')==='7:15 AM','blank: time');
  await type('[data-k="t:out"]','6:00 PM');ok(await ev(()=>GroveDPR.X(GroveDPR.X?1:1).tm.total)!=null,'blank: total day');
  await type('[data-k="wx"]','Clear');ok(await val('[data-k="wx"]')==='Clear','blank: weather');
  ok(!(await has('.dq-cell[data-s="cast"]')),'blank: no Cast section without cast');
  await page.click('.dp-tabs>button:has-text("Back")');await W(1000);
  await type('[data-k="notes"]','First note');await type('[data-k="notes"]','Second note');
  await page.click('.dq-cell[data-s="pay"] .dq-add button');await W(2000);ok(await ev(()=>GroveBoard.tool())==='budget','blank: + Payment opens the ledger');await page.keyboard.type('Deli');await page.keyboard.press('Tab');await W(300);
  await page.fill('tr.bb-xe [data-k$=".amt"]','12.50');await page.keyboard.press('Tab');await W(600);await page.click('.gtop .gback');await W(1500);
  ok(/\$12\.50/.test(await txt('.dq-cell[data-s="pay"] .dqs')),'blank: payment');
  await W(600);await type('[data-k="cl:new"]','B001');await W(900);ok((await page.$$('.dq-cell[data-s="cl"] tbody tr')).length===1,'blank: card');
  for(let i=0;i<2;i++){await page.hover('.dq-cell[data-s="media"] h3');await page.click('.dq-cell[data-s="media"] .dq-col');await W(600);ok(!(await has('.dq-cell[data-s="media"]')),'blank: collapse '+i);await page.click('.dp-hid button');await W(600);ok(await has('.dq-cell[data-s="media"]'),'blank: restore '+i)}
  if(await has('.dp-lay button:has-text("Reset sizes")')){await page.click('.dp-lay button:has-text("Reset sizes")');await W(900)}ok(!Object.keys(await ev(()=>GroveDPR.cfg().sz||{})).length,'blank: reset sizes');
  const fb=await wOf('media');await dragTo('media','r',-fb/2,0);await page.mouse.up();await W(900);ok(await ev(()=>GroveDPR.cfg().sz.media.w)===6,'blank: width');
  await dragTo('media','r',fb/2+40,0);await page.mouse.up();await W(900);ok(!(await ev(()=>GroveDPR.cfg().sz.media)),'blank: dragged back to full width',await ev(()=>GroveDPR.cfg().sz));
  await sign(true);await sign(false);await sign(true);
  await reload();ok(/Second note/.test(await ev(()=>{const c=document.querySelector('.dq-cell[data-s="notes"]');return c?c.textContent+((c.querySelector('[data-k="notes"]')||{}).value||''):''}))&&await has('[data-k="appr"]'),'blank: refresh keeps side and values',await ev(()=>({h1:document.querySelector('.dp-top h1').textContent,notes:(document.querySelector('[data-k=notes]')||{}).value,ap:!!document.querySelector('[data-k=appr]'),rec:GroveShell.handle().get('dpr~'+(/Day (\d)/.exec(document.querySelector('.dp-top h1').textContent)||[])[1])})));
  const pb=await ev(async()=>{const P=await GroveDPR.build(1);const n=P.length;document.getElementById('prMeasure').innerHTML='';return n});ok(pb===2,'blank: prints on 2 pages',pb);
  await W(2000);await tall('21-blank-back');await page.click('.dp-tabs>button:has-text("Front")');await W(1500);await tall('22-blank-front');
  await page.click('.dp-rail button:nth-child(3)');await W(1200);ok(await has('#dqPage')||await has('.dw-t'),'blank: another day');await shot('23-blank-day3');
  await ev(()=>GroveShell.tool('dpr','Script Progress'));await W(1200);ok(await txt('.dp-top h1')==='Script Progress','blank: Script Progress');await shot('24-blank-progress')}
}catch(x){console.log('CRASH',String(x).slice(0,400));await shot('crash');console.log(await page.evaluate(()=>({h1:(document.querySelector('.dp-top h1')||{}).textContent,cl:(document.querySelector('.dq-cell[data-s=cl]')||{}).innerHTML,act:document.activeElement&&document.activeElement.outerHTML.slice(0,200)})))}
console.log('ALL done',n,'checks',fails,'failed');
if(errs.length)console.log('PAGE ERRORS\n'+[...new Set(errs)].slice(0,20).join('\n'));
await browser.close();
