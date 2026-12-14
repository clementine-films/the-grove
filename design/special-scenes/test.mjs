import { chromium } from '/tmp/pw/node_modules/playwright-core/index.mjs';
const W=+(process.env.W||1440),H=+(process.env.H||900),OUT=process.env.OUT||'shots';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:W,height:H}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
let ok=0,bad=0;const fail=[];const chk=(c,m)=>{c?ok++:(bad++,fail.push(m))};
await p.goto('http://127.0.0.1:8124/mock.html');await p.waitForTimeout(500);
const nav=async id=>{await p.click(`#mnav a[data-go="${id}"]`);await p.waitForTimeout(60)};
const txt=s=>p.textContent(s);
const shot=async n=>{await p.screenshot({path:`${OUT}/${n}.png`,fullPage:true})};
// 1
await nav('s1');
for(const r of [1,2]){
 await p.fill('#rsQ','candle');chk((await txt('#rsList')).includes('6+ candles'),'rs search '+r);
 await p.fill('#rsQ','');await p.click('[data-sw="rsLv"] [data-v="3"]');chk(!(await txt('#rsList')).includes('household pets'),'rs l3 '+r);
 await p.click('[data-sw="rsLv"] [data-v="a"]');
 await p.click('[data-rscat="Water"]>h3');chk(await p.isVisible('[data-rscat="Water"] table'),'rs open '+r);
 await p.click('[data-rscat="Water"]>h3');chk(!(await p.isVisible('[data-rscat="Water"] table')),'rs close '+r);
 await p.uncheck('#rsVer');chk((await txt('#rsSec .lock')).includes('not verified'),'rs unver '+r);await p.check('#rsVer');
 await nav('s2');await nav('s1');
}
await shot('1-chart');
// 2
await nav('s2');
for(const r of [1,2]){
 await p.click('[data-sc="12"]');await p.click('#pkOpen');await p.click('[data-pc="Fire"]');
 await p.click('[data-pv]:has-text("6+ candles")');chk(await p.isVisible('#flipW'),'flip warn '+r);
 await p.click('#pkAdd');chk((await txt('#bLvl')).includes('Level 3'),'level 3 '+r);
 chk((await txt('#bPanel')).includes('Fire safety officer'),'specialist '+r);
 chk((await txt('[data-sc="12"]')).includes('L3'),'strip mark '+r);
 const rm=await p.$$('#tagL [data-rm]');await rm[rm.length-1].click();
 chk(!(await txt('#bLvl')).includes('Level 3'),'level back '+r);
 await p.click('#pkOpen');await p.click('[data-pc="Misc"]');await p.click('[data-pv][data-pl="3"]');chk(await p.isVisible('#flipW'),'tbd l3 warn '+r);await p.click('[data-pv][data-pl="2"]');chk(!(await p.isVisible('#flipW')),'tbd l2 no warn '+r);await p.click('#pkAdd');chk((await txt('#tagL')).includes('L2'),'tbd added '+r);await p.click('#tagL [data-tl]');chk((await txt('#bLvl')).includes('Level 3'),'tbd switch '+r);await p.click('#tagL [data-tl]');chk((await txt('#bLvl')).includes('Level 2'),'tbd back '+r);const rr=await p.$$('#tagL [data-rm]');await rr[rr.length-1].click();await p.click('#pkOpen');await p.click('[data-pc="Water"]');await p.click('#pkBack');chk(await p.isVisible('[data-pc="Fire"]'),'back '+r);await p.click('#pkX');
 await nav('s1');await nav('s2');
}
await shot('2-board');
await p.click('[data-tabs="tw"] [data-t="sd"]');
for(const r of [1,2]){
 await p.click('[data-sdl]');await p.click('[data-sdss]');await p.click('[data-sdv]:has-text("6+ candles")');
 chk((await txt('#sdTags')).includes('6+ candles'),'sd tag '+r);
 await p.click('[data-tabs="tw"] [data-t="b"]');await p.click('[data-sc="12"]');chk((await txt('#tagL')).includes('6+ candles'),'sd->board '+r);
 const rm=await p.$$('#tagL [data-rm]');await rm[rm.length-1].click();
 await p.click('[data-tabs="tw"] [data-t="sd"]');
}
await shot('2-scriptdesk');await p.click('[data-tabs="tw"] [data-t="b"]');
// 3
await nav('s3');
chk((await txt('#prList')).includes('Sc 5'),'proposals');
await p.click('[data-ok="p1"]');chk((await txt('#ovT')).includes('bathroom with lighting'),'confirm');chk((await txt('#lvBar')).includes('Level 3'),'lvl3 after confirm');
await p.click('[data-alt="p2"]');chk((await txt('#ovT')).includes('below 30'),'pick another');
await p.click('[data-no="p3"]');chk((await txt('#disList')).includes('moving vehicle'),'dismiss');
await p.click('#disSec>h3');await p.click('[data-rs="p3"]');chk((await txt('#prList')).includes('moving vehicle'),'restore');
await nav('s2');await p.click('[data-sc="7"]');chk(await p.isVisible('#tagL .tg.pr'),'panel proposed');
await p.click('#tagL [data-pno]');await nav('s3');chk((await txt('#disList')).includes('moving vehicle'),'panel dismiss shows');
await p.click('[data-rs="p3"]');
await shot('3-proposed');
// 4
await nav('s4');
for(const r of [1,2]){
 chk((await txt('#pbFolders')).includes('Water'),'water folder '+r);
 await p.click('[data-fold="F2"]>h3');chk(!(await p.isVisible('[data-fold="F2"] .br')),'fold shut '+r);await p.click('[data-fold="F2"]>h3');
 const s=await p.$('[data-fold="F2"] [data-pbr] [data-k="2"]');await s.click();
 await p.check('#pbAll');chk((await txt('#pbFolders')).includes('Not needed'),'show not needed '+r);await p.uncheck('#pbAll');
 await p.click('[data-tabs="pb"] [data-t="rv"]');await p.selectOption('#rvRow',{index:1});await p.fill('#rvTxt','Needs signatures');await p.click('#rvAdd');
 chk((await txt('#pbReview')).includes('Needs signatures'),'review note '+r);
 await p.click('[data-tabs="pb"] [data-t="bk"]');chk((await txt('#pbFolders')).includes('Review: Needs signatures'),'fix on row '+r);
 await p.click('#pbZip');chk((await txt('#drwB')).includes('Folder 2 – Safety Plan'),'zip '+r);await p.click('#drwX');
 await nav('s5');await nav('s4');
}
await shot('4-book');
await p.click('[data-tabs="pb"] [data-t="rv"]');await shot('4-review');await p.click('[data-tabs="pb"] [data-t="bk"]');
// 5
await nav('s5');
for(const r of [1,2]){
 const n0=(await p.$$('#rfRows .ffr')).length;
 await p.click('#rfAdd');chk((await p.$$('#rfRows .ffr')).length===n0+1,'add '+r);
 const x=await p.$$('#rfRows [data-rfx]');await x[x.length-1].click();chk((await p.$$('#rfRows .ffr')).length===n0,'remove '+r);
 await p.selectOption('#rfSheet','ins');chk((await txt('#rfRows')).includes('Hudson Mutual'),'sheet on '+r);
 await p.selectOption('[data-rft="h2"]','Fire');chk((await txt('#rfRows')).includes('Sc 3'),'trigger fire '+r);
 await p.selectOption('[data-rft="h2"]','Stunts');
 await p.click('#rfSave');chk((await txt('#rfMsg')).includes('Saved'),'save '+r);
 await nav('s4');await nav('s5');
}
await shot('5-filings');
await p.click('[data-sw="kind"] [data-v="out"]');
chk(!(await txt('#rfRows')).includes('Risk Management'),'outside hides NYU');
await shot('5-outside');
await nav('s4');chk(await p.isVisible('#pbOut'),'outside no book');
await nav('s3');chk(!(await txt('#lvBar')).includes('Level'),'outside no level');await shot('3-outside');
await p.click('[data-sw="kind"] [data-v="nyu"]');
await p.reload();await p.waitForTimeout(300);chk(await p.isVisible('#s3'),'refresh keeps screen');
console.log(ok,'/',bad,fail.join(' | '),errs.join(' | '));await b.close();
