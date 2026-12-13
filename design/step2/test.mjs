import { chromium } from 'playwright-core';
const W = +(process.env.W || 1440), H = +(process.env.H || 900), OUT = process.env.OUT || 'shots';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: W, height: H } });
const errs = []; p.on('pageerror', e => errs.push(e.message));
let ok = 0, bad = 0; const fail = [];
const chk = (c, m) => { c ? ok++ : (bad++, fail.push(m)) };
const U = 'http://127.0.0.1:8123/mock.html';
await p.goto(U); await p.waitForTimeout(400);
const nav = async id => { await p.click(`#mnav a[data-go="${id}"]`); await p.waitForTimeout(80) };
const txt = s => p.textContent(s);
const shot = async n => { if (!process.env.NOSHOT) await p.screenshot({ path: `${OUT}/${n}.png`, fullPage: true }) };
const twice = async (fn) => { await fn(); await fn() };

// 1 Placements
await nav('s1');
for (const r of [1, 2]) { // run twice
  await p.click('[data-pl="2"]'); chk((await txt('#plD h3')).includes('Fieldwork'), 'pl select ' + r);
  await p.click('#plPipe [data-st="3"]'); chk((await txt('#plT tr[data-pl="2"]')).includes('Signed'), 'pl status ' + r);
  await p.click('[data-plpass]'); chk((await txt('#plT tr[data-pl="2"]')).includes('Passed'), 'pl pass ' + r);
  await p.click('[data-plpass]'); chk(!(await txt('#plT tr[data-pl="2"]')).includes('Passed'), 'pl reopen ' + r);
  await p.uncheck('[data-term="dig"]'); chk(!(await txt('#plD')).includes('Any digital change approved'), 'pl term off ' + r);
  await p.check('[data-term="dig"]'); chk((await txt('#plD')).includes('Any digital change approved'), 'pl term on ' + r);
  await p.click('[data-sw="pdir"] [data-v="d"]'); chk(!(await p.isVisible('#plD select')), 'pl dir hides deal ' + r);
  chk(!(await p.isVisible('#plT th.mon')), 'pl dir hides value col ' + r);
  await p.click('[data-sw="pdir"] [data-v="p"]'); chk(await p.isVisible('#plD select'), 'pl prod shows deal ' + r);
  await p.click('[data-pl="1"]');
  await nav('s2'); await nav('s1');
}
await shot('1-placements');
// 2 Pitch
await nav('s2');
for (const r of [1, 2]) {
  await p.click('#ppNext'); chk((await txt('#ppNum')).startsWith('2'), 'pp next ' + r);
  await p.click('#ppPrev'); chk((await txt('#ppNum')).startsWith('1'), 'pp prev ' + r);
  await p.uncheck('[data-pp="cover"]'); chk((await txt('#ppNum')).endsWith('11'), 'pp off ' + r);
  await p.check('[data-pp="cover"]'); chk((await txt('#ppNum')).endsWith('12'), 'pp on ' + r);
  await p.click('[data-ppd="0"]'); chk((await txt('#ppList .row:first-child')).includes('Title'), 'pp down ' + r);
  await p.click('[data-ppu="1"]'); chk((await txt('#ppList .row:first-child')).includes('Cover'), 'pp up ' + r);
  await p.selectOption('#ppFor', 'Dana Whitlock'); chk((await txt('#ppPage')).includes('Dana'), 'pp for ' + r);
  await p.fill('#ppTa', 'Hello reader ' + r); chk((await txt('#ppPage')).includes('Hello reader ' + r), 'pp typed ' + r);
  await p.selectOption('#ppFor', ''); await nav('s3'); await nav('s2');
}
await shot('2-pitch');
// 3 Financing
await nav('s3');
for (const r of [1, 2]) {
  await p.fill('[data-f="1:pf"]', '8'); chk((await txt('[data-fn="1"]')) === '$3,864', 'fin fee ' + r + ' ' + await txt('[data-fn="1"]'));
  await p.fill('[data-f="1:pf"]', '5');
  await p.selectOption('[data-fr="2"]', 'Finish'); chk((await txt('#fRounds')).includes('$2,225'), 'fin round ' + r);
  await p.selectOption('[data-fr="2"]', 'Shoot');
  await p.fill('[data-rw="1:b"]', '40'); chk((await txt('[data-rwc="1"]')) === '$400', 'rw cost ' + r);
  await p.fill('[data-rw="1:b"]', '30');
  await p.click('#rwSend'); chk((await txt('#rwSent')).includes('1 lines'), 'rw send ' + r);
  await p.click('#s3 .sec.shut>h3'); chk(await p.isVisible('#s3 textarea'), 'backers open ' + r);
  await p.click('#s3 .sec:last-of-type>h3');
  await nav('s4'); await nav('s3');
}
await shot('3-financing');
// 4 Payments
await nav('s4');
for (const r of [1, 2]) {
  await p.click('[data-pre="50"]'); chk((await txt('#payCell')).includes('50 / 50'), 'pay 50 ' + r);
  await p.click('[data-pre="20"]'); chk((await txt('#payCell')).includes('20 / 60 / 10 / 10'), 'pay 20 ' + r);
  await p.fill('[data-pp2="0"]', '30'); chk((await txt('#payCell')).includes('110%'), 'pay sum amber ' + r);
  chk((await txt('[data-pa="0"]')) === '$450', 'pay amount ' + r);
  await p.fill('[data-pp2="0"]', '20');
  await p.click('#payAdd'); chk((await p.$$('[data-prm]')).length === 5, 'pay add ' + r);
  await p.click('[data-prm="4"]'); chk((await p.$$('[data-prm]')).length === 4, 'pay rm ' + r);
  await p.selectOption('[data-pw="2"]', 'mix'); chk((await txt('#payParts')).includes('May 21'), 'pay when ' + r);
  await p.selectOption('[data-pw="2"]', 'lock');
  await p.selectOption('#paySel', 'delivery'); chk((await txt('#payCell')).includes('At delivery') && !(await p.isVisible('#payPre')), 'pay single ' + r);
  await p.selectOption('#paySel', 'parts');
  await nav('s5'); await nav('s4');
}
await shot('4-payments');
// 5 Insurance
await nav('s5');
for (const r of [1, 2]) {
  await p.click('[data-crs="2:3"]'); await p.click('[data-crs="0:3"]'); await p.click('[data-crs="1:3"]');
  chk((await txt('#insCount')).includes('All sent') && (await txt('#insChip')) === '', 'ins all sent ' + r);
  await p.click('[data-crs="0:1"]'); chk((await txt('#insChip')).includes('COI'), 'ins chip ' + r);
  await p.uncheck('[data-polsch="gl"]'); chk((await txt('#insCards .card:first-child')).includes('Insurer'), 'ins pol own ' + r);
  await p.check('[data-polsch="gl"]');
  await p.uncheck('#insSch'); chk((await p.$$('#insCards .chip')).length === 0, 'ins not school ' + r);
  await p.check('#insSch');
  await p.click('[data-crs="2:0"]');
  await nav('s6'); await nav('s5');
}
await shot('5-insurance');
// 6 Rights
await nav('s6');
for (const r of [1, 2]) {
  chk((await txt('#rgMsg')).includes('ends before'), 'rg warn ' + r);
  await p.check('#rgXp'); chk((await txt('#rgMsg')).includes('covers'), 'rg covered ' + r);
  chk((await txt('#rgPrice')).includes('$0'), 'rg price ' + r + ' ' + await txt('#rgPrice'));
  await p.uncheck('#rgAp'); chk((await txt('#rgPrice')).includes('$250'), 'rg floor ' + r + await txt('#rgPrice'));
  await p.fill('#rgP', '20'); chk((await txt('#rgPrice')).includes('$1,000'), 'rg ceiling ' + r);
  await p.fill('#rgP', '2.5'); await p.check('#rgAp'); await p.uncheck('#rgXp');
  await p.click('#rgPpl tr:nth-child(2) .pipe span:nth-child(3)'); chk((await p.$$('#rgPpl tr:nth-child(2) .pipe span.on')).length === 1, 'rg pipe ' + r);
  await nav('s7'); await nav('s6');
}
await shot('6-rights');
// 7 Safety
await nav('s7');
for (const r of [1, 2]) {
  await p.click('[data-hz="weap"]'); chk((await txt('#hzNote')).includes('Armorer'), 'hz on ' + r);
  await p.click('[data-hz="weap"]'); chk(!(await txt('#hzNote')).includes('Armorer'), 'hz off ' + r);
  await p.selectOption('#dOff', 'Ari · DP'); chk((await txt('#hzNote')).includes('Ari'), 'officer ' + r);
  await p.selectOption('#dOff', 'Rae P. · 1st AD');
  const l0 = await txt('#dLoad'); await p.click('[data-mv="1:3"]'); const l1 = await txt('#dLoad');
  chk(l0.includes('Heavy') || l0.includes('Average'), 'load0 ' + r + l0); chk(l1 !== l0, 'load move ' + r);
  await p.click('[data-mv="2:3"]'); chk((await txt('#dLoad')) === l0, 'load back ' + r);
  await nav('s8'); await nav('s7');
}
await shot('7-safety');
// 8 Casting
await nav('s8');
for (const r of [1, 2]) {
  await p.click('[data-cb="3:1"]'); chk((await txt('#caT tr:nth-child(4)')).includes('1'), 'cb + ' + r);
  await p.click('[data-cb="3:-1"]');
  chk(await p.isDisabled('#caNot'), 'notify disabled ' + r);
  await p.selectOption('[data-cs="0"]', 'Cast'); chk(!(await p.isDisabled('#caNot')), 'notify enabled ' + r);
  await p.click('#caNot'); chk((await p.$eval('[data-cs="1"]', e => e.value)) === 'Notified', 'notified ' + r);
  await p.selectOption('[data-cs="0"]', 'Callback'); for (const i of [1, 2]) await p.selectOption(`[data-cs="${i}"]`, 'Callback');
  await p.selectOption('[data-cs="3"]', 'Auditioned');
  await nav('s9'); await nav('s8');
}
await shot('8-casting');
// 9
await nav('s9');
for (const r of [1, 2]) { await p.check('#locOwn'); chk(!(await p.isVisible('#locSig')), 'loc own ' + r); await p.uncheck('#locOwn'); chk(await p.isVisible('#locSig'), 'loc signer ' + r); await nav('s10'); await nav('s9') }
await shot('9-small');
// 10 Forms
await nav('s10');
for (const r of [1, 2]) {
  await p.click('[data-catt="2"]'); chk(await p.isVisible('[data-fm="NYU Safety Plan"]'), 'cat open ' + r);
  await p.click('[data-catt="2"]'); chk(!(await p.isVisible('[data-fm="NYU Safety Plan"]')), 'cat close ' + r);
  await p.dragAndDrop('[data-fm="Materials release"]', '[data-cat="3"] h3'); chk((await txt('[data-cat="3"]')).includes('Materials'), 'drag ' + r);
  await p.dragAndDrop('[data-fm="Materials release"]', '[data-cat="0"] h3'); chk((await txt('[data-cat="0"]')).includes('Materials'), 'drag back ' + r);
  chk(await p.isDisabled('#fmComb'), 'comb disabled ' + r);
  await p.check('[data-fs="Talent release"]'); await p.check('[data-fs="Confidentiality Agreement"]');
  chk(!(await p.isDisabled('#fmComb')), 'comb enabled ' + r);
  await p.click('#fmComb'); await p.fill('#pkN', 'Packet ' + r); await p.click('#pkSave');
  chk((await txt('#fmCats')).includes('Packet ' + r), 'packet saved ' + r);
  await p.click('[data-t="bring"]'); await p.selectOption('[data-ba="0"]', 'Confidentiality Agreement');
  chk((await txt('#fmDays .sec:first-child')).includes('Added'), 'bring add ' + r);
  await p.click('[data-bc="0:0:1"]'); chk((await txt('#fmDays .sec:first-child h3')).includes('6 copies'), 'bring copies ' + r);
  await p.click('[data-br="0:0"]'); chk(!(await txt('#fmDays .sec:first-child')).includes('Added'), 'bring rm ' + r);
  await p.click('[data-t="all"]');
  await p.click('#fmCat'); chk((await txt('#fmCats')).includes('New category'), 'cat add ' + r);
  await nav('s11'); await nav('s10');
}
await shot('10-forms');
// 11 Editor
await nav('s11');
for (const r of [1, 2]) {
  await p.dblclick('#ed p:nth-of-type(2)', { position: { x: 30, y: 8 } });
  await p.click('#edTb [data-c="bold"]'); chk((await p.$$('#ed p:nth-of-type(2) b')).length >= 1, 'bold ' + r);
  await p.click('#edTb [data-c="bold"]');
  await p.click('#ed p:last-of-type'); await p.keyboard.press('End');
  await p.click('#edTb [data-ins="sig"]'); chk((await p.$$('#ed .sigb')).length === (r === 1 ? 1 : 3), 'sig ins ' + r);
  await p.click('#edTb [data-ins="dt"]'); chk((await p.$$('#stSigs span')).length === (r === 1 ? 2 : 4), 'sig preview ' + r);
  await p.click('#stCorner [data-c="bl"]'); chk((await p.$eval('#stPrev .stx', e => e.style.bottom)) === '3%', 'corner ' + r);
  await p.selectOption('#stMode', 'open'); chk((await p.$eval('#stPrev .stx', e => e.src)).includes('open'), 'open can ' + r);
  await p.selectOption('#stMode', 'name'); chk(!(await p.isVisible('#stCornerRow')), 'name mode ' + r);
  await p.selectOption('#stMode', 'closed'); await p.click('#stCorner [data-c="tr"]');
  await nav('s1'); await nav('s11');
}
await shot('11-editor');
// refresh keeps screen
await p.reload(); await p.waitForTimeout(300); chk((await p.$eval('.scr.on', e => e.id)) === 's11', 'refresh keeps screen');
chk(errs.length === 0, 'js errors: ' + errs.join(' | '));
console.log(`${ok}/${bad}`, fail.join('\n'));
await b.close();
