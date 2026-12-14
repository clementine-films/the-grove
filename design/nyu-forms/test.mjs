import { chromium } from '/tmp/pw/node_modules/playwright-core/index.mjs';
const W=+(process.env.W||1440),H=+(process.env.H||900),OUT=process.env.OUT||'shots';
import fs from 'fs';fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:W,height:H}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
let ok=0,bad=0;const fail=[];const chk=(c,m)=>{c?ok++:(bad++,fail.push(m))};
const URL='http://127.0.0.1:8125/mock.html';
await p.goto(URL);await p.waitForTimeout(400);
const nav=async id=>{await p.click(`#mnav a[data-go="${id}"]`);await p.waitForTimeout(60)};
const txt=s=>p.textContent(s);const vis=s=>p.isVisible(s);
const shot=async n=>{await p.evaluate(()=>document.getElementById('toast').classList.remove('on'));await p.screenshot({path:`${OUT}/${n}.png`,fullPage:true})};
const step=async(row,k)=>{await p.click(`#s2 .st[data-row="${row}"] [data-k="${k}"]`);await p.waitForTimeout(40)};
// ---------- 1 plan
await nav('s1');
for(const r of [1,2]){
 const n0=(await p.$$('#pmGrid li')).length;
 await p.check('#pmYou');const n1=(await p.$$('#pmGrid li')).length;chk(n1<n0&&n1>0,'plan filter '+r);
 chk(!(await txt('#pmGrid')).includes('Prod. info header'),'plan filter hides tool rows '+r);
 await p.uncheck('#pmYou');chk((await p.$$('#pmGrid li')).length===n0,'plan unfilter '+r);
 await nav('s2');await nav('s1');
}
await shot('1-plan');
// ---------- 2 book
await nav('s2');
for(const r of [1,2]){
 await step('r1',2);chk(await vis('#s2 [data-sd="pa:r1"]'),'pa date shows '+r);chk((await p.inputValue('[data-sd="pa:r1"]'))==='2027-02-15','pa stamped today '+r);
 await p.fill('[data-sd="pa:r1"]','2027-02-16');await p.dispatchEvent('[data-sd="pa:r1"]','change');chk((await txt('#s2 .st[data-row="r1"]')).includes('Feb 16'),'pa date edit '+r);
 await step('r1',1);chk(!(await vis('[data-sd="pa:r1"]')),'back to complete clears date '+r);
 await step('r1','fix');chk((await txt('[data-bk="r1"]')).includes('Back from review'),'fix on '+r);
 await step('r1','fix');chk(!(await txt('[data-bk="r1"]')).includes('Back from review'),'fix off '+r);
 // L3 row
 await step('r10',4);chk(await vis('[data-sd="rm:r10"]')&&await vis('[data-sd="pa:r10"]'),'rm + pa dates '+r);
 chk((await txt('.st[data-row="r10"]')).includes('Ready for RM'),'rm steps on L3 row '+r);
 chk(!(await txt('.st[data-row="r1"]')).includes('Ready for RM'),'no rm steps on F1 '+r);
 await step('r10',5);chk((await p.getAttribute('.st[data-row="r10"] [data-k="5"]','class')).includes('ap'),'approved green '+r);
 await step('r10',1);chk(!(await vis('[data-sd="rm:r10"]')),'rm date cleared '+r);
 // upload
 if(r===1){await p.click('[data-upl="r11"]');chk((await txt('[data-bk="r11"]')).includes('Uploaded'),'upload')}
 // mark sent
 await p.click('#mkSent');chk(await vis('#bkSend'),'mark sent opens '+r);
 const boxes=await p.$$('#msList [data-ms]');chk(boxes.length>0,'ms list '+r);
 await p.uncheck('#msAll');chk(!(await p.isChecked('#msList [data-ms]')),'untick all '+r);
 await p.check('#msAll');await p.click('#msX');chk(!(await vis('#bkSend')),'cancel mark sent '+r);
 // collapse
 await p.click('[data-key="bk-F4"]>h3');chk(!(await vis('[data-bk="r17"]')),'collapse folder '+r);
 await nav('s1');await nav('s2');chk(!(await vis('[data-bk="r17"]')),'stays collapsed '+r);
 await p.click('[data-key="bk-F4"]>h3');chk(await vis('[data-bk="r17"]'),'expand folder '+r);
 // drawer
 await p.click('#pbZip');chk(await vis('#drw'),'zip drawer '+r);chk((await txt('#drwB')).includes('Folder 3 – Locations'),'zip folders '+r);await p.click('#drwX');chk(!(await vis('#drw')),'drawer close '+r);
}
// mark sent for real (one row)
await p.click('#mkSent');await p.uncheck('#msAll');await p.check('#msList [data-ms="r7"]');await p.fill('#msD','2027-02-17');await p.click('#msGo');
chk((await txt('.st[data-row="r7"]')).includes('Feb 17'),'mark sent stamps date');chk((await p.inputValue('[data-sd="pa:r7"]'))==='2027-02-17','mark sent date');
await p.click('#mkSent');await p.uncheck('#msAll');await p.check('#msList [data-ms="r5"]');await p.click('#msGo');chk((await p.inputValue('[data-sd="pa:r5"]'))==='2027-02-15','mark sent again (today)');
await shot('2-book');
// fill buttons route
const fillGo=[['sp','s3'],['ss-fire','s4'],['ss-mpv','s4'],['of-ml1','s5'],['of-tl','s5']];
for(const r of [1,2])for(const [fm,sc] of fillGo){await nav('s2');await p.click(`[data-fill="${fm}"]`);await p.waitForTimeout(60);chk(await vis('#'+sc),'fill '+fm+' '+r);
 if(fm==='ss-mpv')chk((await txt('#ssH')).includes('Picture Vehicles'),'fill mpv form '+r);if(fm==='ss-fire')chk((await txt('#ssH')).includes('Fire'),'fill fire form '+r);
 if(fm==='of-ml1')chk((await txt('#ofH')).includes('Location 1'),'fill marsh '+r)}
// ---------- 3 safety plan
await nav('s3');
for(const r of [1,2]){
 if(r===2){await p.evaluate(()=>window.__reset());}
 chk(await vis('[data-chg="prc"]'),'changed bar '+r);
 await p.click('[data-chg="prc"] [data-use]');chk(!(await vis('[data-chg="prc"]')),'use new clears '+r);chk((await p.inputValue('[data-fid="prc"]'))==='Greenpoint Van Co.','use new value '+r);
 chk((await txt('[data-row="prc"] .tg2')).includes('Production & Set Needs'),'use new back to tool tag '+r);
 await p.evaluate(()=>window.__reset());await p.click('[data-chg="prc"] [data-keep]');chk((await p.inputValue('[data-fid="prc"]'))==='Zip Van Rental (Greenpoint)','keep mine '+r);chk(!(await vis('[data-chg="prc"]')),'keep clears bar '+r);
 // edit a tool answer
 await p.fill('[data-fid="erc"]','Zip Van Rental, Greenpoint');chk((await txt('[data-row="erc"] .tg2')).includes('Edited'),'edit tag '+r);
 await p.click('[data-row="erc"] [data-undo]');chk((await p.inputValue('[data-fid="erc"]'))==='Zip Van Rental','back to tool '+r);
 // ticks
 await p.click('[data-row="pt"] [data-oi="1"]');chk(await p.isChecked('[data-row="pt"] [data-oi="1"]'),'tick on '+r);
 await p.click('[data-row="pt"] [data-oi="1"]');chk(!(await p.isChecked('[data-row="pt"] [data-oi="1"]')),'tick off '+r);
 // transport days
 for(const d of ['p','2','3','4','5','r','1']){await p.click(`[data-sw="tday"] [data-v="${d}"]`);chk((await p.getAttribute(`[data-sw="tday"] [data-v="${d}"]`,'class')).includes('on'),'tday '+d+' '+r)}
 await p.click('[data-sw="tday"] [data-v="3"]');chk((await txt('#trT')).includes('Max Reyes is the Director'),'director driver red '+r);
 await p.click('#trT .redl');chk(await p.isVisible('#trT .redl .why'),'red why opens '+r);await p.click('#trT .redl');chk(!(await p.isVisible('#trT .redl .why')),'red why closes '+r);
 await p.click('[data-sw="tday"] [data-v="2"]');chk((await txt('#trT')).includes('12 hr 35 min'),'12-hour red '+r);
 // sections
 await p.click('[data-sp="rent"]>h3');chk(await vis('[data-row="rd"]'),'open section '+r);
 await p.click('[data-row="rp"] [data-yn="YES"]');chk((await p.getAttribute('[data-row="rp"] [data-yn="YES"]','class')).includes('on'),'yn on '+r);
 await p.click('[data-row="rp"] [data-yn="YES"]');chk(!(await p.getAttribute('[data-row="rp"] [data-yn="YES"]','class')).includes('on'),'yn off '+r);
 await p.click('[data-sp="rent"]>h3');chk(!(await vis('[data-row="rd"]')),'close section '+r);
 await p.click('[data-sp="pers"]>h3');chk((await txt('[data-row="pd"]')).includes('Director'),'driver field red '+r);
 await p.fill('[data-fid="pd"]','Nell Park');chk(!(await txt('[data-row="pd"]')).includes('is listed as a driver'),'red clears after edit '+r);await p.fill('[data-fid="pd"]','Nell Park, Max Reyes');chk((await txt('[data-row="pd"]')).includes('is listed as a driver'),'red back after edit '+r);await p.click('[data-sp="pers"]>h3');
 // check-in crew
 await p.click('[data-row="ci"] [data-prm="Mo Diallo · PA"]');chk((await txt('[data-row="ci"]')).includes('3 on the check-in crew'),'checkin <4 red '+r);
 await p.selectOption('[data-row="ci"] select','Mo Diallo · PA');chk(!(await txt('[data-row="ci"]')).includes('on the check-in crew'),'checkin back to 4 '+r);
 // weather + standard answer
 await p.click('[data-sp="wx"]>h3');
 await p.selectOption('[data-row="wm"] select','Leo Marsh · 1st AD');chk((await txt('[data-row="wm"]')).includes('Leo Marsh'),'weather monitor add '+r);
 await p.click('[data-row="wm"] [data-prm="Leo Marsh · 1st AD"]');chk((await p.$$('[data-row="wm"] [data-prm]')).length===0,'weather monitor remove '+r);
 await p.fill('[data-fid="ws"]','National Weather Service');await p.click('[data-row="ws"] [data-std]');chk((await txt('[data-row="ws"] .tg2')).includes('Standard answer'),'save standard '+r);
 await p.click('[data-sp="wx"]>h3');
 // signatures
 await p.click('[data-sp="sig"]>h3');await p.click('[data-row="ds"] [data-sign]');chk((await txt('[data-row="ds"]')).includes('Max Reyes'),'sign '+r);
 await p.click('[data-row="ds"] [data-sign]');chk((await txt('[data-row="ds"] .tg2')).includes('Sign'),'clear sign '+r);await p.click('[data-sp="sig"]>h3');
 // preview + pdf + step
 await p.click('#spPrev');chk((await txt('#drwB')).includes('Transportation schedule'),'preview '+r);await p.click('#drwX');
 await p.click('#spPdf');chk((await txt('#toast')).includes('Safety Plan'),'pdf '+r);
 await p.click('#spSt [data-k="1"]');chk((await p.getAttribute('#spSt [data-k="1"]','class')).includes('on'),'sp step '+r);await p.click('#spSt [data-k="0"]');
 await nav('s2');chk((await txt('[data-bk="r8"]')).includes('answered'),'book shows sp count '+r);await nav('s3');
}
await p.click('[data-sw="tday"] [data-v="3"]');await shot('3-safety-plan');
// ---------- 4 special scene form
await nav('s4');
for(const r of [1,2]){
 await p.click('[data-sw="ssK"] [data-v="fire"]');chk((await txt('#ssH')).includes('Fire'),'fire '+r);
 chk((await p.inputValue('#ssA0')).includes('Sc 14'),'box1 filled '+r);chk((await p.inputValue('#ssA3'))==='','box4 empty '+r);
 await p.fill('#ssA0',(await p.inputValue('#ssA0'))+'Practical. Walt lights it with a long-stem match.');await p.dispatchEvent('#ssA0','change');
 chk(await vis('#ssBody [data-undo]'),'edited shows back '+r);await p.click('#ssBody [data-undo]');chk(!(await p.inputValue('#ssA0')).includes('long-stem'),'back to grove lines '+r);
 await p.fill('#ssA3','Fire safety officer on set with a CO2 extinguisher.');await p.dispatchEvent('#ssA3','change');chk((await txt('#ssCnt')).includes('6 of 6'),'count updates '+r);
 await p.fill('#ssA3','');await p.dispatchEvent('#ssA3','change');
 await p.check('[data-inc="3:1"]');await nav('s1');await nav('s4');chk(await p.isChecked('[data-inc="3:1"]'),'include tick kept '+r);await p.uncheck('[data-inc="3:1"]');
 await p.check('[data-add="0"]');chk(await vis('#addW'),'addendum warn '+r);
 await nav('s2');chk((await txt('#bkFolders')).includes('Addendum presentation'),'addendum row in book '+r);await nav('s4');
 await p.uncheck('[data-add="0"]');chk(!(await vis('#addW')),'addendum off '+r);await nav('s2');chk(!(await txt('#bkFolders')).includes('Addendum presentation'),'addendum row gone '+r);await nav('s4');
 await p.click('[data-sw="ssSplit"] [data-v="per"]');chk((await txt('#ssMeta')).includes('1 form per scene'),'split '+r);await p.click('[data-sw="ssSplit"] [data-v="one"]');chk(!(await txt('#ssMeta')).includes('per scene'),'one form '+r);
 await p.click('[data-sw="ssK"] [data-v="mpv"]');chk((await txt('#ssH')).includes('Picture Vehicles'),'mpv '+r);chk((await p.inputValue('#ssA2')).includes('Dale H.'),'mpv who '+r);
 await p.click('#ssWord');chk((await txt('#toast')).includes('MPV-Cars'),'word '+r);await p.click('#ssPdf');chk((await txt('#toast')).includes('.pdf'),'pdf '+r);
 await p.click('[data-key="ss-mpvb4"]>h3');chk(!(await vis('#ssA3')),'collapse box '+r);await p.click('[data-key="ss-mpvb4"]>h3');chk(await vis('#ssA3'),'expand box '+r);
 await p.click('#ssMeta [data-k="2"]');chk((await txt('#ssMeta')).includes('Feb 15'),'ss sent to PA '+r);await p.click('#ssMeta [data-k="0"]');
}
await p.click('[data-sw="ssK"] [data-v="fire"]');await shot('4-fire');
await p.click('[data-sw="ssK"] [data-v="mpv"]');await shot('4-mpv');await p.click('[data-sw="ssK"] [data-v="fire"]');
// ---------- 5 other forms
await nav('s5');
const ids=['spa','tl','cr','ml1','cr2','cr3','mv1','cv1','mv2','cv2'];
for(const r of [1,2]){
 for(const id of ids){await p.click(`[data-of="${id}"]`);chk((await p.getAttribute(`[data-of="${id}"]`,'class')).includes('on'),'of '+id+' '+r)}
 await p.click('[data-of="spa"]');await p.fill('[data-fid="wi"]','Prof. K. Osei');chk((await txt('[data-row="wi"] .tg2')).includes('Yours'),'typed yours '+r);await p.fill('[data-fid="wi"]','');
 await p.click('[data-row="in0"] [data-sign]');chk((await txt('[data-row="in0"]')).includes('MR'),'initial '+r);await p.click('[data-row="in0"] [data-sign]');
 await p.click('[data-of="cr"]');await p.click('[data-row="ww"] [data-yn="NO"]');chk((await p.getAttribute('[data-row="ww"] [data-yn="NO"]','class')).includes('on'),'cr yn '+r);await p.click('[data-row="ww"] [data-yn="NO"]');
 await p.click('[data-of="tl"]');chk((await txt('#ofBody')).includes('Fire / Flames / Pyrotechnics'),'tl nyu wording '+r);chk((await txt('#ofBody')).includes('INT. – NIGHT'),'tl int night '+r);
 await p.click('[data-of="mv1"]');chk((await txt('#ofBody')).includes('MARSH_Max Reyes_Vendor 1.pdf'),'marsh filename '+r);
 await p.click('#ofDl');chk((await txt('#toast')).includes('MARSH'),'download '+r);
 await p.click('[data-of="cv1"]');await p.click('#ofSt [data-k="2"]');chk((await txt('#ofSt')).includes('Feb 15'),'of sent '+r);await p.click('#ofSt [data-k="1"]');
 await nav('s3');await nav('s5');
}
await p.click('[data-of="ml1"]');await shot('5-marsh');await p.click('[data-of="tl"]');await shot('5-tasklist');await p.click('[data-of="spa"]');await shot('5-spa');
// refresh keeps the screen
await p.click('[data-of="cv1"]');await p.reload();await p.waitForTimeout(400);chk(await vis('#s5')&&(await txt('#ofH')).includes('CSI COI'),'refresh keeps form');
await nav('s4');await p.click('[data-sw="ssK"] [data-v="mpv"]');await nav('s2');await p.click('[data-fill="ss-fire"]');await p.reload();await p.waitForTimeout(400);chk((await txt('#ssH')).includes('Fire'),'refresh keeps ss form');
console.log(`${ok} ok, ${bad} bad`);fail.forEach(f=>console.log('FAIL',f));console.log('errors',errs);
await b.close();
