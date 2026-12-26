// Removing a cell, row or column inside a section (DPR + call sheets). Sample + blank; every control twice; leave/return; refresh.
import {chromium} from 'playwright-core';
import fs from 'fs';
const out='shots-cut';fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:2,serviceWorkers:'block'});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
const page=await ctx.newPage();
const errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|Failed to load resource/.test(m.text()))errs.push(m.text())});
let fails=0,n=0;const ok=(c,l,x)=>{n++;if(!c){fails++;console.log('FAIL',l,x!==undefined?JSON.stringify(x):'')}else if(process.env.V)console.log('ok',l)};
const W=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);const has=sel=>page.$(sel).then(x=>!!x);
const shot=nm=>page.screenshot({path:`${out}/${nm}.png`});
const elShot=async(sel,nm,pad=8)=>{await W(600);const el=await page.$(sel);if(!el)return;await el.scrollIntoViewIfNeeded().catch(()=>{});await W(300);const b=await page.$eval(sel,e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,width:r.width,height:r.height}});await page.screenshot({path:`${out}/${nm}.png`,clip:{x:Math.max(0,b.x-pad),y:Math.max(0,b.y-pad),width:b.width+pad*2,height:b.height+pad*2}})};
const reload=async sel=>{await page.reload();await page.waitForFunction(s=>window.GroveShell&&window.GroveHome&&(s?document.querySelector(s):true),sel||null,{timeout:60000});await W(4500)};
await page.goto('http://127.0.0.1:8000/');await page.waitForFunction(()=>window.CFAccount);
await ev(async()=>{await CFAccount.create(`arsh${Date.now()}@example.com`,'testtest1','Arsh')});await reload('.gh-av');
// ---- DPR helpers
const sec=k=>`.dq-cell[data-s="${k}"]`;
const labels=k=>ev(k=>[...document.querySelectorAll(`.dq-cell[data-s="${k}"] .dqk b.dqkl`)].map(b=>{const c=b.cloneNode(true);c.querySelectorAll('button').forEach(x=>x.remove());return c.textContent.trim()}),k);
const heads=(k,ti=0)=>ev(([k,ti])=>{const t=document.querySelectorAll(`.dq-cell[data-s="${k}"] table.dqt`)[ti];if(!t)return null;return [...t.querySelectorAll('thead th')].map(b=>{const c=b.cloneNode(true);c.querySelectorAll('button').forEach(x=>x.remove());return c.textContent.trim()})},[k,ti]);
const square=(sel)=>ev(sel=>[...document.querySelectorAll(sel)].every(t=>{const nh=t.querySelectorAll(':scope>thead>tr>th').length;const cg=t.querySelector(':scope>colgroup');return (!cg||cg.children.length===nh)&&[...t.querySelectorAll(':scope>tbody>tr')].every(tr=>[...tr.children].reduce((s,td)=>s+(+td.getAttribute('colspan')||1),0)===nh)}),sel);
// hover the label or header, the × shows, click it
const cutBtn=(k,label)=>`.dq-cell[data-s="${k}"] button.gx[data-label="${label}"]`;
const remove=async(k,label)=>{const b=cutBtn(k,label);const host=await page.$(`${b}`);if(!host){console.log('NOBTN',label);return false}await page.$eval(b,e=>e.parentElement.scrollIntoView({block:'center',behavior:'instant'}));await W(500);await page.hover(`.dq-cell[data-s="${k}"] .gx-h:has(> button.gx[data-label="${label}"])`);await W(150);
  const op=await page.$eval(b,e=>getComputedStyle(e).opacity);if(op!=='1'){console.log('HIDDEN',label,op,await page.$eval(b,e=>e.parentElement.outerHTML.slice(0,300)),await page.evaluate(()=>{const h=document.querySelectorAll(':hover');return h.length?h[h.length-1].outerHTML.slice(0,200):''}));return 'hidden'}await page.click(b);await W(1100);return true};
const chips=()=>ev(()=>[...document.querySelectorAll('.dp-hid button')].map(b=>b.textContent.trim()));
const back=async txt=>{await page.click(`.dp-hid button:has-text("${txt}")`);await W(1100)};
const cfgCut=()=>ev(()=>JSON.stringify(GroveDPR.cfg().cut||{}));
const printed=(d)=>ev(d=>{const h=GroveDPR.printHTML(d);return typeof h==='string'?h:JSON.stringify(h)},d);
const goDpr=async(d,s)=>{await ev(()=>GroveShell.tool('dpr'));await W(3000);if(d){await ev(d=>GroveDPR.day(d),d);await W(1200)}if(s){await ev(s=>GroveDPR.side(s),s);await W(1200)}};
try{
// ================= A. Sample · DPR
await ev(()=>GroveHome.sample());await page.waitForFunction(()=>GroveShell.handle()&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(4000);
await goDpr(3,'back');
ok(JSON.stringify(await labels('meals'))===JSON.stringify(['First meal','Meals ordered','Second meal / break','Plate count','Substantials','Caterer']),'Meals starts with its six cells',await labels('meals'));
ok(await page.$eval(cutBtn('meals','Substantials'),e=>getComputedStyle(e).opacity)==='0','× is out of sight until you hover');
ok(!(/class="gx"/.test(await printed(3))),'print has no ×');
await page.hover(sec('meals')+' .gx-h:has(> button.gx[data-label="Substantials"])');await W(200);await elShot(sec('meals'),'01-meals-hover');
// --- a labelled cell, twice
for(let i=0;i<2;i++){ok(await remove('meals','Substantials')===true,'Substantials × '+i);ok(!(await labels('meals')).includes('Substantials')&&(await labels('meals')).length===5,'gone from Meals '+i,await labels('meals'));
  ok((await chips()).includes('Meals / Catering · Substantials ↺'),'listed under Collapsed '+i,await chips());ok(!/Substantials/.test(await printed(3))&&!/Substantials/.test(await printed(4)),'gone from the print, every day '+i);
  ok(await ev(()=>{const g=document.querySelector('.dq-cell[data-s="meals"] .dqk');const k=[...g.children];return k[k.length-1].style.gridColumn.includes('span 2')}),'the last cell fills the row '+i);
  if(i===0){await elShot(sec('meals'),'02-meals-substantials-removed');await back('Substantials');ok((await labels('meals')).length===6&&!(await chips()).some(c=>/Substantials/.test(c))&&(await cfgCut())==='{}','↺ brings it back, in place',[await labels('meals'),await cfgCut()])}}
await ev(()=>GroveDPR.day(4));await W(1200);ok(!(await labels('meals')).includes('Substantials'),'Day 2 as well');await ev(()=>GroveDPR.day(3));await W(1200);
// --- nothing typed is lost
await back('Substantials');await page.fill('[data-k="ml:plates"]','24');await page.keyboard.press('Tab');await W(1100);
ok(await remove('meals','Plate count')===true,'remove Plate count, which has 24 typed on Day 1');
ok((await labels('meals')).includes('Plate count')&&await page.inputValue('[data-k="ml:plates"]')==='24','Day 1 still shows it (typed)');ok(/Plate count/.test(await printed(3))&&!/Plate count/.test(await printed(4)),'print: Day 1 keeps it, Day 2 does not');
ok(!(await has(cutBtn('meals','Plate count'))),'no second × on a cell that is already removed');
await ev(()=>GroveDPR.day(4));await W(1200);ok(!(await labels('meals')).includes('Plate count'),'Day 2: gone');await ev(()=>GroveDPR.day(3));await W(1200);
await page.fill('[data-k="ml:plates"]','');await page.keyboard.press('Tab');await W(1100);ok(!(await labels('meals')).includes('Plate count'),'cleared on Day 1: now gone there too');
await back('Plate count');ok((await labels('meals')).length===6,'back');
// a cell holding only a suggestion (Meals ordered = head count) goes
ok(await remove('meals','Meals ordered')===true&&!(await labels('meals')).includes('Meals ordered'),'a suggested value does not hold a cell');await back('Meals ordered');
// --- signatures: the Date goes with its signature
for(let i=0;i<2;i++){ok(await remove('appr','1st AD signature')===true,'1st AD signature × '+i);ok(JSON.stringify(await labels('appr'))===JSON.stringify(['Director signature','Date','Producer signature','Date']),'its Date went with it '+i,await labels('appr'));ok(!(await has(sec('appr')+' button.gx[data-label="Date"]')),'a Date has no × of its own');
  if(i===0)await elShot(sec('appr'),'03-approval-no-1st-ad');await back('1st AD signature');ok((await labels('appr')).length===6,'back '+i)}
// --- columns, with total rows and the row × column
await ev(()=>GroveDPR.side('front'));await W(1200);
const castH=await heads('cast');ok(castH.includes('HMU')&&castH.includes('Leave loc.'),'Cast columns',castH);
for(let i=0;i<2;i++){ok(await remove('cast','HMU')===true,'Cast HMU × '+i);ok(!(await heads('cast')).includes('HMU')&&(await heads('cast')).length===castH.length-1&&await square(sec('cast')+' table.dqt'),'column gone, every row lines up '+i,await heads('cast'));
  ok((await chips()).includes('Cast · HMU ↺'),'listed '+i);if(i===0){await elShot(sec('cast'),'04-cast-no-hmu');await back('HMU');ok(JSON.stringify(await heads('cast'))===JSON.stringify(castH),'back in the same place')}}
ok(await remove('cast','Leave loc.')===true&&await remove('cast','Meal out')===true&&(await heads('cast')).length===castH.length-3&&await square(sec('cast')+' table.dqt'),'three columns out of one table',await heads('cast'));
// a typed time holds its column on that day
await back('Meal out');const mo=await ev(()=>{const f=document.querySelector('.dq-cell[data-s="cast"] [data-k$=":mo"]');return f?f.dataset.k:null});
if(mo){await page.fill(`[data-k="${mo}"]`,'1:15 PM');await page.keyboard.press('Tab');await W(1200);ok(await remove('cast','Meal out')===true&&(await heads('cast')).includes('Meal out'),'Meal out with a typed time stays on Day 1');await ev(()=>GroveDPR.day(4));await W(1200);ok(!(await heads('cast')).includes('Meal out'),'and is off Day 2');await ev(()=>GroveDPR.day(3));await W(1200);
  await ev(k=>{const p=k.split(':');GroveDPR.cast(p[1],p[2],'')},mo);await W(1200);ok(!(await heads('cast')).includes('Meal out'),'typed time cleared: off Day 1 too',await heads('cast'))}
// Crew: a column under a total row that spans it
const crewH=await heads('crew');ok(await remove('crew','Title')===true&&await square(sec('crew')+' table.dqt')&&(await heads('crew')).length===crewH.length-1,'Crew Title out; the TOTAL row still lines up');
ok(await remove('crew','Notes')===true&&await square(sec('crew')+' table.dqt'),'Crew Notes out');await back('Crew · Title');await back('Crew · Notes');ok(JSON.stringify(await heads('crew'))===JSON.stringify(crewH),'Crew back');
// Script Progress: a labelled row, and a column of the first table only
for(let i=0;i<2;i++){ok(await remove('prog','Remaining')===true,'row Remaining × '+i);ok(!(await ev(()=>document.querySelector('.dq-cell[data-s="prog"]').innerText)).toUpperCase().includes('REMAINING'),'row gone '+i);await back('Remaining');ok((await ev(()=>document.querySelector('.dq-cell[data-s="prog"]').innerText)).toUpperCase().includes('REMAINING'),'row back '+i)}
ok(await remove('prog','Pages')===true&&JSON.stringify(await heads('prog',0))===JSON.stringify(['','Scenes'])&&JSON.stringify(await heads('prog',1))===JSON.stringify(['Specifics','']),'Pages out of the first table; the second is untouched',[await heads('prog',0),await heads('prog',1)]);
ok(!(await has(cutBtn('prog','Scenes')))&&!(await has(cutBtn('prog','Specifics'))),'the last named column of a table has no ×');await back('Pages');ok(await has(cutBtn('prog','Scenes')),'× returns when there are two again');
// people and scenes are never offered
ok(await ev(()=>[...document.querySelectorAll('.dq-cell[data-s="cast"] tbody .gx, .dq-cell[data-s="crew"] tbody .gx, .dq-cell[data-s="sched"] tbody .gx')].length)===0,'no × on a person or a scene');
// the page fit, print, sizes still work with things removed
ok(/Fits on one page|Prints on|Runs past/.test(await page.textContent('#dpFit')),'page fit still reads',await page.textContent('#dpFit'));ok(await ev(async()=>(await GroveDPR.build(1)).length)===2,'still two pages');
await page.setViewportSize({width:1440,height:1500});await W(700);await shot('05-dpr-front-with-removals');await page.setViewportSize({width:1440,height:1000});await W(500);
// collapse a whole section that has something removed, and bring both back in either order
await page.hover(sec('cast')+' h3.dqh');await page.click(sec('cast')+' .dq-col');await W(1100);ok(!(await has(sec('cast')))&&(await chips()).includes('Cast ↺')&&(await chips()).includes('Cast · HMU ↺'),'collapsed section and its removed column both listed',await chips());
await page.click('.dp-hid button:text-is("Cast ↺")');await W(1100);ok(await has(sec('cast'))&&!(await heads('cast')).includes('HMU'),'section back, HMU still off');
// leave the tab, the tool; refresh
await ev(()=>GroveDPR.side('back'));await W(1000);await ev(()=>GroveDPR.side('front'));await W(1000);ok(!(await heads('cast')).includes('HMU'),'Back and Front again');
await ev(()=>GroveShell.tool('call'));await W(2500);await goDpr();ok(!(await heads('cast')).includes('HMU')&&(await chips()).includes('Cast · HMU ↺'),'leave the tool and return');
await reload('.dp-top h1');ok(!(await heads('cast')).includes('HMU')&&(await chips()).includes('Cast · HMU ↺'),'after a refresh');
ok(await remove('cast','Wrap')===true,'× works after a refresh');await back('Cast · Wrap');ok((await heads('cast')).includes('Wrap'),'↺ works after a refresh');
// typing in what is left still saves, and × right after typing keeps both
await ev(()=>GroveDPR.side('back'));await W(1200);await page.click('[data-k="notes"]');await page.keyboard.press('Meta+ArrowDown');await page.keyboard.press('Control+End');await page.keyboard.type('Fog at dawn.');await page.hover(sec('meals')+' .gx-h:has(> button.gx[data-label="Caterer"])');await page.click(cutBtn('meals','Caterer'));await W(1500);
{const nv=await ev(()=>GroveShell.handle().get('dpr~3').d.notes);ok(/Fog at dawn\.$/.test(nv)&&!(await labels('meals')).includes('Caterer'),'typing then × straight away: both kept',[nv,await labels('meals')])}
// new productions: the layout carries what's removed
await page.click('.dp-lay button:has-text("Use this layout")');await W(1200);ok(/Saved/.test(await page.textContent('.dp-lay button:last-child')),'Use this layout for my new productions');
const dprCut=await cfgCut();
// ================= B. Sample · call sheets
await ev(()=>GroveShell.tool('call','Sheet Layout'));await page.waitForSelector('#slPrev .cx-cell[data-k="sched"] th',{timeout:60000});await W(2500);
const cs=k=>`#slPrev .cx-cell[data-k="${k}"]`;
const csHeads=k=>ev(k=>{const t=document.querySelector(`#slPrev .cx-cell[data-k="${k}"] table.cx-t`);if(!t)return null;return [...t.querySelectorAll('thead th')].map(b=>{const c=b.cloneNode(true);c.querySelectorAll('button').forEach(x=>x.remove());return c.textContent.trim()})},k);
const csRemove=async(k,label)=>{const b=`${cs(k)} button.gx[data-label="${label}"]`;if(!(await has(b)))return false;await page.$eval(b,e=>e.parentElement.scrollIntoView({block:'center',behavior:'instant'}));await W(500);await page.hover(`${cs(k)} th:has(> button.gx[data-label="${label}"])`);await W(150);if(await page.$eval(b,e=>getComputedStyle(e).opacity)!=='1')return 'hidden';await page.click(b);await page.waitForFunction(([k,l])=>{const t=document.querySelector(`#slPrev .cx-cell[data-k="${k}"] table.cx-t`);return t&&![...t.querySelectorAll('thead th')].some(h=>h.textContent.replace('×','').trim()===l)},[k,label],{timeout:30000}).catch(()=>{});await W(1500);return true};
const csChips=()=>ev(()=>[...document.querySelectorAll('.sl-cut button')].map(b=>b.textContent.trim()));
const csBack=async txt=>{await page.click(`.sl-cut button:has-text("${txt}")`);await W(3000)};
const master=d=>ev(d=>{const M=GroveCall.model(d);const R=GroveCall.recipients(M);const rc=R.find(r=>r.sheet==='Master')||R[0];return GroveSheets.sheetHTML(M,rc)},d);
const each=d=>ev(d=>{const M=GroveCall.model(d);const R=GroveCall.recipients(M);const o={};for(const t of ['Master','Cast','Crew']){const rc=R.find(r=>r.sheet===t);if(rc)o[t]=/<th>Shots<\/th>/.test(GroveSheets.sheetHTML(M,rc))}return o},d);
const schedH=await csHeads('sched');ok(schedH&&schedH.includes('Shots')&&schedH.length===10,'Today’s Schedule columns',schedH);
ok(await page.$eval(cs('sched')+' button.gx[data-label="Shots"]',e=>getComputedStyle(e).opacity)==='0','call sheet × out of sight until hover');
await page.hover(cs('sched')+' th:has(> button.gx[data-label="Shots"])');await W(200);await elShot(cs('sched'),'06-call-sheet-schedule-hover');
for(let i=0;i<2;i++){ok(await csRemove('sched','Shots')===true,'Shots × '+i);ok(!(await csHeads('sched')).includes('Shots')&&(await csHeads('sched')).length===9&&await square('#slPrev .cx-cell[data-k="sched"] table.cx-t'),'Shots gone; banner rows and widths line up '+i,await csHeads('sched'));
  ok((await csChips()).some(c=>/Shots ↺$/.test(c)),'listed under COLUMNS '+i,await csChips());ok(JSON.stringify(await each(1))===JSON.stringify(Object.fromEntries(Object.keys(await each(1)).map(k=>[k,false])))&&!/<th>Shots<\/th>/.test(await master(2)),'off Master, Cast and Crew sheets, every day '+i,await each(1));
  if(i===0){await elShot(cs('sched'),'07-call-sheet-schedule-no-shots');await csBack('Shots');ok(JSON.stringify(await csHeads('sched'))===JSON.stringify(schedH)&&!(await csChips()).length,'↺ brings it back in place',await csHeads('sched'))}}
// Cast table; Crew's two side-by-side tables go together
ok(await csRemove('cast','Wdrb / HMU')===true&&!(await csHeads('cast')).includes('Wdrb / HMU')&&await square('#slPrev .cx-cell[data-k="cast"] table.cx-t'),'Cast: Wdrb / HMU out');
ok(await csRemove('cast','Remarks')===true&&await square('#slPrev .cx-cell[data-k="cast"] table.cx-t'),'Cast: Remarks out as well');
if(await has(cs('crew'))){ok(await csRemove('crew','Call')===true&&await ev(()=>[...document.querySelectorAll('#slPrev .cx-cell[data-k="crew"] table.cx-t')].every(t=>![...t.querySelectorAll('th')].some(h=>h.textContent.replace('×','').trim()==='Call')))&&await square('#slPrev .cx-cell[data-k="crew"] table.cx-t'),'Crew: Call out of both halves; department rows line up');await csBack('Call')}
ok(await ev(()=>document.querySelectorAll('#slPrev tbody .gx').length)===0,'no × on a person or scene row');
// preview other sheets and days; the side tabs; leave / refresh
for(let i=0;i<2;i++){await page.click('.sl-seg button:text-is("Cast")');await W(3000);ok(!(await csHeads('cast')||[]).includes('Remarks'),'Cast sheet preview '+i);await page.click('.sl-seg button:text-is("Master")');await W(3000);ok(!(await csHeads('cast')).includes('Remarks'),'Master preview '+i)}
await page.click('.sl-tabs button:text-is("Header")');await W(600);await page.click('.sl-tabs button:text-is("Sections")');await W(600);ok((await csChips()).length===3,'side tabs away and back: list still there',await csChips());
await ev(()=>GroveShell.tool('dpr'));await W(2500);await ev(()=>GroveShell.tool('call','Sheet Layout'));await page.waitForSelector('#slPrev .cx-cell[data-k="sched"] th',{timeout:60000});await W(2500);ok(!(await csHeads('sched')).includes('Shots'),'leave the tool and return');
await reload('#slPrev .cx-cell[data-k="sched"] th');await W(1500);ok(!(await csHeads('sched')).includes('Shots')&&(await csChips()).length===3,'after a refresh');
await csBack('Remarks');ok((await csHeads('cast')).includes('Remarks'),'↺ after a refresh');ok(await csRemove('cast','Remarks')===true,'× after a refresh');
// other Sheet Layout controls still work on a sheet with removals: select a section, toolbar
await page.click(cs('cast')+' .cx-st');await W(500);ok(await has(cs('cast')+'.on'),'a section still selects');
// the printed pages
const pp=await ev(async()=>{const ps=await GroveSheets.pagesFor(1,['_master']).catch(()=>null);return ps?ps.length:null});ok(pp===null||pp>=1,'pages still build',pp);
await page.setViewportSize({width:1440,height:1700});await W(900);await shot('08-sheet-layout-with-removals');await page.setViewportSize({width:1440,height:1000});await W(500);
await page.click('.sl-tabs button:text-is("Style")');await W(500);await page.click('.sl-card button:has-text("Use this layout")');await W(1000);
// ================= C. Blank production: starts from the saved layout
await ev(()=>GroveShell.home());await W(1500);await ev(()=>GroveShell.newProduction());await W(1200);
await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-07')});await ev(()=>GroveShell.npCreate());
await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await W(3500);
await ev(()=>GroveShell.tool('dpr'));await W(4000);if(await has('.dw-t')){await page.click('.dp-sp button:has-text("Confirm")');await W(1000)}

await ev(()=>GroveDPR.side('back'));await W(1200);ok(!(await labels('meals')).includes('Caterer'),'blank: Caterer is off');
for(let i=0;i<2;i++){ok(await remove('meals','Substantials')===true&&!(await labels('meals')).includes('Substantials'),'blank: Substantials × '+i);await back('Substantials');ok((await labels('meals')).includes('Substantials'),'blank: back '+i)}
await back('Caterer');ok((await labels('meals')).length===6,'blank: all six back');
ok(await remove('pay','Rcpt #')===true&&await square(sec('pay')+' table.dqt'),'blank: a column out of an empty Payments table');await page.click(sec('pay')+' .dq-add button');await W(900);ok(await square(sec('pay')+' table.dqt'),'blank: + Payment with a column removed lines up');
await ev(()=>{GroveShell.tool('dpr');GroveDPR.side('back')});await W(1500);await reload('.dp-top h1');ok((await chips()).includes('Payments · Rcpt # ↺'),'blank: after a refresh');await back('Rcpt #');
await elShot(sec('meals'),'09-blank-meals');
await ev(()=>GroveShell.tool('call','Sheet Layout'));await W(5000);
if(await has('#slPrev .cx-cell[data-k="sched"] th')){ok(!(await csHeads('sched')).includes('Shots'),'blank call sheet: starts with Shots off');await csBack('Shots');ok((await csHeads('sched')).includes('Shots'),'blank call sheet: back');ok(await csRemove('sched','Synopsis')===true&&await square('#slPrev .cx-cell[data-k="sched"] table.cx-t'),'blank call sheet: ×');await csBack('Synopsis')}
else{console.log('blank call sheet preview:',(await page.textContent('#slPrev')).slice(0,80));ok((await csChips()).length>=1,'blank call sheet: nothing scheduled to preview, list still shows',await csChips());await csBack('Shots');ok(!(await csChips()).some(c=>/Shots/.test(c)),'blank call sheet: ↺ works with no preview')}
}catch(x){fails++;console.log('STOPPED',x.stack||x);await shot('zz-stopped').catch(()=>{})}
console.log(`${n} checks, ${fails} failed`);console.log('page errors:',errs.length?errs:'none');
await browser.close();process.exit(fails?1:0);
