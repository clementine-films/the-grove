import { chromium } from 'playwright-core';
const W = +(process.env.W || 1440), H = +(process.env.H || 900), OUT = process.env.OUT || 'shots';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: W, height: H } });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|404/.test(m.text())) errs.push(m.text()) });
let ok = 0, bad = 0; const fail = [];
const chk = (c, m) => { c ? ok++ : (bad++, fail.push(m), console.log("FAIL", m)) };
const U = 'http://127.0.0.1:8126/mock.html';
await p.goto(U); await p.waitForTimeout(300);
const M = '#mainApp ';
const nav = async id => { await p.click(`#mnav a[data-go="${id}"]`); await p.waitForTimeout(60) };
const txt = s => p.textContent(s);
const has = async s => (await p.$(s)) !== null;
const shot = async n => { await p.evaluate(() => { const t = document.getElementById('toast'); if (t) t.style.display = 'none' }); if (!process.env.NOSHOT) await p.screenshot({ path: `${OUT}/${n}.png`, fullPage: true }) };
const sure = async s => { await p.click(s); await p.click(s) };
const narrow = W < 640;
const scClick = async n => { if (narrow && await has(M + '.pan')) { const same = await has(M + `.so[data-scn="${n}"]`); await p.click(M + '.pan [data-a="back"]'); if (same) return } await p.click(M + `.srow[data-n="${n}"] .sn`) };
const ptab = async (v, pre = M) => { if (await has(`${pre}.ptabs [data-v="${v}"]`)) await p.click(`${pre}.ptabs [data-v="${v}"]`) };
const closeP = async (pre = M) => { if (await has(pre + '.pan [data-a="close"]')) await p.click(pre + '.pan [data-a="close"]') };
const openEl = async (id, pre = M) => { if (!(await has(pre + `[data-eid="${id}"]`))) await p.click(pre + `[data-a="open"][data-id="${id}"]`) };

// every nav link twice, leave and re-enter
for (const r of [1, 2]) for (const s of ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8']) { await nav(s); chk((await p.getAttribute(`#mnav a[data-go="${s}"]`, 'class')) === 'on', `nav ${s} ${r}`); chk(p.url().endsWith('#' + s), `hash ${s} ${r}`) }

// ---------- 1 Scenes
await nav('s1');
await shot('1-scenes');
for (const r of [1, 2]) {
  if (r === 2) await scClick(14);
  chk(await has(M + '.so[data-scn="14"]'), 'sc14 open ' + r);
  // weight: set sc 14 to 3 twice (same pip twice = no change)
  const SW = M + (narrow ? '.pan ' : '.srow ');
  await p.click(SW + '[data-a="sw"][data-n="14"][data-w="3"]'); await p.click(SW + '[data-a="sw"][data-n="14"][data-w="3"]');
  chk((await p.$$(SW + '[data-a="sw"][data-n="14"].f')).length === 3, 'sc14 weight 3 ' + r);
  chk((await txt(M + '.so[data-scn="14"]')).includes('3 · Supporting'), 'sc14 meaning ' + r);
  // ledger importance follows
  await p.click(M + '.tabs [data-v="el"]'); await openEl('ledger');
  chk((await p.$$(M + '[data-eid="ledger"] [data-a="imp"]:is(.f,.s)')).length === 3, 'ledger follows weight ' + r);
  await p.click(M + '.tabs [data-v="scenes"]');
  await p.click(SW + '[data-a="sw"][data-n="14"][data-w="5"]');
  chk((await p.$$(SW + '[data-a="sw"][data-n="14"].f')).length === 5, 'sc14 back to 5 ' + r);
  // sc 10 amber
  chk((await p.getAttribute(M + '.srow[data-n="10"]', 'class')).includes('amb'), 'sc10 amber ' + r);
  // open / close a scene twice
  await scClick(2); chk(await has(M + '.so[data-scn="2"]'), 'open sc2 ' + r);
  await scClick(2); chk(!(await has(M + '.so[data-scn="2"]')), 'close sc2 ' + r);
  await scClick(2);
  // must land add / edit / remove
  await p.click(M + '.so[data-scn="2"] [data-a="mladd"]'); chk((await p.$$(M + '.so[data-scn="2"] [data-f="ml"]')).length === 2, 'ml add ' + r);
  await p.fill(M + '.so[data-scn="2"] [data-f="ml"][data-i="1"]', 'The ladder wins' + r); await p.press(M + '.so[data-scn="2"] [data-f="ml"][data-i="1"]', 'Tab');
  chk((await txt(M + '.srow[data-n="2"]')).includes('The ladder wins' + r), 'ml edit ' + r);
  await p.click(M + '.so[data-scn="2"] [data-a="mlrm"][data-i="1"]'); chk((await p.$$(M + '.so[data-scn="2"] [data-f="ml"]')).length === 1, 'ml rm ' + r);
  // why
  await p.fill(M + '.so[data-scn="2"] [data-f="why"]', 'Texture ' + r); await p.press(M + '.so[data-scn="2"] [data-f="why"]', 'Tab');
  chk((await txt(M + '.srow[data-n="2"]')).includes('Texture ' + r), 'why edit ' + r);
  // add a change, then remove it (Sure?)
  await p.selectOption(M + '.so[data-scn="2"] [data-f="kind"]', 'Shoot one side first');
  await p.fill(M + '.so[data-scn="2"] [data-f="kdet"]', 'detail ' + r);
  await p.check(M + '.so[data-scn="2"] [data-f="knew"]');
  await p.click(M + '.so[data-scn="2"] [data-a="agadd"]');
  chk((await txt(M + '.srow[data-n="2"]')).includes('Shoot one side first · detail ' + r), 'ag add ' + r);
  chk((await txt(M + '.srow[data-n="2"]')).includes('Rewrite needed'), 'ag rewrite ' + r);
  const rm = M + '.so[data-scn="2"] [data-a="sure"]';
  await p.click(rm); chk((await txt(rm)) === 'Sure?', 'ag sure ' + r); await p.click(rm);
  chk(!(await txt(M + '.srow[data-n="2"]')).includes('detail ' + r), 'ag removed ' + r);
}
// suggestions: accept on sc 9, reject on sc 8 (once each — they go away; second pass checks they stay gone)
await scClick(9); await p.click(M + '.so[data-scn="9"] [data-a="sgacc"]');
chk((await p.$$(M + '.srow[data-n="9"] .cx.sg')).length === 0 && (await txt(M + '.srow[data-n="9"]')).includes('Fewer setups'), 'sg accept');
await scClick(8); await p.click(M + '.so[data-scn="8"] [data-a="sgrej"]');
chk(!(await txt(M + '.srow[data-n="8"]')).includes('Cheat the reverse'), 'sg reject');
await nav('s2'); await nav('s1'); await scClick(8);
chk(!(await txt(M + '.srow[data-n="8"]')).includes('Cheat the reverse'), 'sg reject stays');
// elements serving this scene link → Elements
await scClick(14);
chk(await has(M + '.so[data-scn="14"]'), 'sc14 reopen');
await p.click(M + '.so[data-scn="14"] [data-a="goel"][data-id="ledger"]');
chk(await has(M + '[data-eid="ledger"]'), 'scene → element link');
// scored chip clear twice-safe
await nav('s1'); if (narrow) await closeP();
await p.click(M + '[data-k="unscore"]'); chk((await txt(M + '[data-k="unscore"]')) === 'Sure?', 'unscore sure'); await p.click(M + '[data-k="unscore"]');
chk(await has(M + '[data-a="score"]'), 'unscored'); await p.click(M + '[data-a="score"]'); chk((await txt(M + '.sch')).includes('Scored with Max Reyes'), 'rescored');

// ---------- 2 Elements
await nav('s2'); await shot('2-elements');
for (const r of [1, 2]) {
  chk((await p.$$(M + '.grp[data-g="Protect"] .sub')).length >= 3, 'protect sub-labels ' + r);
  chk(!(await has(M + '.grp[data-g="Flex"] .erow')), 'flex collapsed ' + r);
  for (const g of ['Flex', 'Gives first', 'Fixed', '']) {
    const sel = `${M}.grp[data-g="${g}"] > .gh`;
    const before = await has(`${M}.grp[data-g="${g}"] .erow`);
    await p.click(sel); chk((await has(`${M}.grp[data-g="${g}"] .erow`)) !== before, `grp ${g || 'place'} toggle ${r}`);
    await p.click(sel); chk((await has(`${M}.grp[data-g="${g}"] .erow`)) === before, `grp ${g || 'place'} back ${r}`);
  }
  // filters
  for (const k of ['ess', 'gaps', 'und']) {
    await p.click(`${M}[data-a="flt"][data-k="${k}"]`); chk((await p.getAttribute(`${M}[data-a="flt"][data-k="${k}"]`, 'class')).includes('on'), `flt ${k} on ${r}`);
    if (k === 'gaps') chk((await p.$$(M + '.erow .nopb')).length === (await p.$$(M + '.grp[data-g="Protect"] .erow')).length + (await p.$$(M + '.grp[data-g="Flex"] .erow')).length + (await p.$$(M + '.grp[data-g="Fixed"] .erow')).length + (await p.$$(M + '.grp[data-g="Gives first"] .erow')).length + (await p.$$(M + '.grp[data-g=""] .erow')).length, 'gaps only gaps ' + r);
    if (k === 'und') chk((await p.$$(M + '.grp[data-g="Protect"] .erow')).length === 0, 'und hides protect ' + r);
    await p.click(`${M}[data-a="flt"][data-k="${k}"]`); chk(!(await p.getAttribute(`${M}[data-a="flt"][data-k="${k}"]`, 'class')).includes('on'), `flt ${k} off ${r}`);
  }
  await p.selectOption(M + '[data-f="dept"]', 'PROPS');
  chk((await txt(M + '.grp[data-g="Protect"]')).includes('Also touches PROPS'), 'dept also ' + r);
  chk((await p.$$(M + '.grp[data-g="Protect"] .erow')).length >= 2, 'dept rows ' + r);
  await p.selectOption(M + '[data-f="dept"]', ''); chk(!(await txt(M + '.grp[data-g="Protect"]')).includes('Also touches'), 'dept clear ' + r);
  await p.fill(M + '[data-f="q"]', 'ledg'); chk((await p.$$(M + '.erow')).length === 1, 'search ' + r);
  await p.fill(M + '[data-f="q"]', ''); chk((await p.$$(M + '.erow')).length > 5, 'search clear ' + r);
  // lock date
  await p.fill(M + '[data-f="lock"][data-i="2"]', r === 1 ? '2027-03-02' : '2027-03-08'); await p.dispatchEvent(M + '[data-f="lock"][data-i="2"]', 'change');
  chk((await txt(M + '.lks')).includes(r === 1 ? '✓ Tue, Mar 2' : 'checks again'), 'lock date ' + r);
  // open a row, twice = close
  await p.click(M + '[data-a="open"][data-id="walt"]'); chk(await has(M + '[data-eid="walt"]'), 'open walt ' + r);
  await p.click(M + (narrow ? '.pan [data-a="back"]' : '[data-a="open"][data-id="walt"]')); chk(!(await has(M + '[data-eid="walt"]')), 'close walt ' + r);
  await p.click(M + '[data-a="open"][data-id="walt"]');
  if (!narrow) { await p.click(M + '[data-a="open"][data-id="dp"]'); chk(!(await has(M + '[data-eid="walt"]')) && await has(M + '[data-eid="dp"]'), 'one at a time ' + r) }
  else { await p.click(M + '.pan [data-a="back"]'); chk(!(await has(M + '.pan')) && await has(M + '.erow'), 'back to list ' + r); await p.click(M + '[data-a="open"][data-id="dp"]') }
  chk(await has(M + '.pan .ptabs'), 'panel tabs ' + r);
  for (const v of ['serves', 'depts', 'money', 'decide']) { await p.click(M + `.ptabs [data-v="${v}"]`); await p.click(M + `.ptabs [data-v="${v}"]`); chk((await p.getAttribute(M + `.ptabs [data-v="${v}"]`, 'class')) === 'on', `ptab ${v} ${r}`) }
  chk(await has(M + '[data-f="cw"]') && await has(M + '[data-f="pbv"], [data-a="pb"]') && await has(M + '[data-f="reqadd"]') && await has(M + '[data-a="tier"]') && await has(M + '[data-a="imp"]') && await has(M + '[data-f="eth"]'), 'decide has every input ' + r);
  await p.click(M + '[data-eid="dp"] [data-a="close"]'); chk(!(await has(M + '.eo')), 'close btn ' + r);
  chk((await p.evaluate(() => window.scrollY)) >= 0, 'list kept ' + r);
  await nav('s1'); await nav('s2');
}
// + Element and delete
for (const r of [1, 2]) {
  await p.click(M + '[data-a="newel"]'); chk(await has(M + '.pan .eo') && (narrow || await has(M + '.grp[data-g=""] .erow.op')), 'new element in To place ' + r);
  await p.fill(M + '.eo .en', 'Test thing ' + r); await p.press(M + '.eo .en', 'Tab');
  chk((await txt(M + '.pan')).includes('') && (await p.inputValue(M + '.eo .en')) === 'Test thing ' + r, 'rename ' + r);
  const d = M + '.eo [data-a="sure"][data-k^="del:"]'; await p.click(d); chk((await txt(d)) === 'Sure?', 'del sure ' + r); await p.click(d);
  chk(!(await has(M + '.pan')) && !(await txt(M + '.lst')).includes('Test thing ' + r), 'deleted ' + r);
}

// ---------- 3 Open element (ledger)
await nav('s3'); await shot('3-open-ledger');
const LG = M + '[data-eid="ledger"] ';
for (const r of [1, 2]) {
  chk(await has(LG), 'ledger open ' + r);
  // tier: Flex twice, then back to Protect
  await p.click(LG + '[data-a="tier"][data-v="Flex"]'); await p.click(M + '[data-eid="ledger"] [data-a="tier"][data-v="Flex"]');
  chk(narrow || await has(M + '.grp[data-g="Flex"] [data-id="ledger"].op'), 'tier → Flex, group opened ' + r);
  await p.click(LG + '[data-a="tier"][data-v=""]'); chk(narrow || await has(M + '.grp[data-g=""] [data-id="ledger"].op'), 'tier → undecided ' + r);
  await p.click(LG + '[data-a="tier"][data-v="Protect"]'); chk(narrow || await has(M + '.grp[data-g="Protect"] [data-id="ledger"].op'), 'tier → Protect ' + r);
  // importance twice same = no change, then use suggested
  await p.click(LG + '[data-a="imp"][data-v="3"]'); await p.click(LG + '[data-a="imp"][data-v="3"]');
  chk((await p.$$(LG + '[data-a="imp"].f')).length === 3, 'imp 3 ' + r);
  chk(!(await txt(LG)).includes('Suggested'), 'no clutter when changed ' + r);
  await p.click(LG + '[data-a="imp"][data-v="5"]'); chk((await p.$$(LG + '[data-a="imp"].f')).length === 5, 'imp back ' + r);
  // requirements: cycle E→P→O→E, add, remove
  const first = LG + '.req [data-a="rcyc"]';
  for (const lv of ['Preferred', 'Open', 'Essential']) { await p.click(first); chk((await txt(first)).includes(lv), `req cycle ${lv} ${r}`) }
  await p.fill(LG + '[data-f="reqadd"]', 'Age-stained pages ' + r); await p.press(LG + '[data-f="reqadd"]', 'Enter');
  chk((await txt(LG)).includes('Age-stained pages ' + r + ' · Essential'), 'req add ' + r);
  const rx = `${LG}[data-a="sure"][data-k^="rq:ledger"]`;
  const nReq = (await p.$$(LG + '.req')).length;
  const last = (await p.$$(rx)).at(-1); await last.click(); const last2 = (await p.$$(rx)).at(-1); await last2.click();
  chk((await p.$$(LG + '.req')).length === nReq - 1, 'req remove ' + r);
  // plan B: second choice, none (reason), lesser (back)
  await p.click(LG + '[data-a="pb"][data-v="2nd"]'); await p.click(LG + '[data-a="pb"][data-v="2nd"]');
  chk(await has(LG + '[data-f="pbv"]'), 'pb 2nd ' + r);
  await p.fill(LG + '[data-f="pbv"]', 'Prop shop ledger'); await p.press(LG + '[data-f="pbv"]', 'Tab');
  chk((await p.inputValue(LG + '[data-f="pbv"]')) === 'Prop shop ledger', 'pb value kept ' + r);
  await p.click(LG + '[data-a="pb"][data-v="none"]'); chk(await has(LG + '[data-f="pbwhy"]'), 'pb none reason ' + r);
  await p.click(LG + '[data-a="pb"][data-v=""]'); if (!narrow) chk((await txt(M + '[data-a="open"][data-id="ledger"]')).includes('No Plan B'), 'pb clear → amber ' + r);
  await p.click(LG + '[data-a="pb"][data-v="less"]'); await p.fill(LG + '[data-f="pbv"]', 'A new ledger aged by Props'); await p.press(LG + '[data-f="pbv"]', 'Tab');
  if (!narrow) chk((await txt(M + '[data-a="open"][data-id="ledger"]')).includes('Plan B ✓'), 'pb set ' + r);
  // check with + their call
  await p.selectOption(LG + '[data-f="cw"]', 'Sam Cole'); chk((await txt(LG + '.hd')).includes('Check with Sam'), 'cw ' + r);
  await p.check(LG + '[data-f="their"]'); chk((await txt(LG + '.hd')).includes('Sam Cole decides'), 'their ' + r);
  await p.uncheck(LG + '[data-f="their"]'); chk((await txt(LG + '.hd')).includes('Check with Sam'), 'their off ' + r);
  await p.selectOption(LG + '[data-f="cw"]', ''); chk((await txt(LG)).includes('You decide.'), 'cw clear ' + r);
  // ethical flag locks check with to director
  await p.check(LG + '[data-f="eth"]'); chk((await txt(LG + '.hd')).includes('Check with Max') && await p.isDisabled(LG + '[data-f="cw"]'), 'eth ' + r);
  await p.uncheck(LG + '[data-f="eth"]'); chk(!(await p.isDisabled(LG + '[data-f="cw"]')), 'eth off ' + r);
  await p.selectOption(LG + '[data-f="cw"]', '');
  await ptab('serves');
  // serves: add sc 10, remove it
  await p.selectOption(LG + '[data-f="srvadd"]', 'sc:10'); chk((await txt(LG)).includes('Sc 10 · Farmhouse'), 'srv add ' + r);
  const sx = `${LG}[data-k="srv:ledger:sc:10"]`; await p.click(sx); await p.click(sx); chk(!(await has(`${LG}[data-k="srv:ledger:sc:10"]`)), 'srv rm ' + r);
  await ptab('depts');
  // departments: add / remove by hand
  await p.selectOption(LG + '[data-f="handadd"]', 'SET DRESSING'); chk((await txt(LG)).includes('Added by you'), 'hand add ' + r);
  await p.click(LG + '[data-a="handrm"]'); chk(!(await txt(LG)).includes('Added by you'), 'hand rm ' + r);
  await ptab('money');
  // home department
  await p.selectOption(LG + '[data-f="home"]', 'SET DRESSING'); chk((await txt(LG)).includes('Related cost'), 'home change flips line to supports ' + r);
  await p.selectOption(LG + '[data-f="home"]', 'PROPS'); chk((await txt(LG + '.bl')).includes('Direct cost'), 'home back held ' + r);
  // print + add line toasts
  await p.click(M + '[data-a="print"]'); await p.click(M + '[data-a="print"]'); chk((await txt('#toast')).includes('Prints'), 'print ' + r);
  await p.click(LG + '[data-a="addline"]'); chk((await txt('#toast')).includes('budget tree'), 'add line ' + r);
  await ptab('decide');
  await nav('s2'); await nav('s3');
}
// break out its cost → Cap Solver
await ptab('money'); chk((await txt(LG)).includes('won’t cut'), 'shared note');
await nav('s7'); chk((await txt('#capc')).includes('never below $60'), 'cap guard before');
await nav('s3'); await ptab('money'); await p.click(LG + '[data-a="breakout"]');
chk((await txt(LG + '.bl')).includes('Orchard ledger (hero)') && !(await has(LG + '[data-a="breakout"]')), 'broken out');
await shot('3b-ledger-broken-out');
await nav('s7'); chk((await txt('#capc')).includes('direct cost of The orchard ledger (hero) · Skipped'), 'cap held skipped');
chk(!(await txt('#mvb')).includes('Orchard ledger'), 'no move on protected line');

// ---------- 4 Role June
await nav('s4'); await shot('4-role-june');
const JU = M + '[data-eid="june"] ';
for (const r of [1, 2]) {
  chk((await txt(JU + '.hd')).includes('Cast now: Tess Albright'), 'cast now ' + r);
  await ptab('money');
  chk((await txt(JU)).includes('June: about $1,335 across 2 lines · 1 allowance'), 'june total ' + r);
  chk((await txt(JU)).includes('Its own element'), 'cardigan linked ' + r);
  await p.click('#vw [data-v="d"]'); chk(!(await has(JU + '.ptabs [data-v="money"]')) && (await txt(JU)).includes('Role description'), 'director hides money ' + r);
  await p.click('#vw [data-v="d"]'); chk(!(await txt(JU)).includes('Budget lines'), 'director twice ' + r);
  await p.click('#vw [data-v="p"]'); await ptab('money'); chk((await txt(JU)).includes('Budget lines'), 'producer shows money ' + r);
  await ptab('decide');
  await p.click(JU + '[data-a="nav"]'); chk((await txt('#toast')).includes('Casting'), 'casting link ' + r);
  await nav('s1'); await nav('s4');
}
// dotted requirement accept / reject (fresh each time via sc)
chk(await has(JU + '.req.sg'), 'dotted req');
await p.click(JU + '[data-a="racc"]'); chk(!(await has(JU + '.req.sg')) && (await txt(JU)).includes('Free all 5 shoot days · Essential'), 'req accept');
await ptab('money'); await p.click(JU + '[data-a="goel"][data-id="cardigan"]'); chk(await has(M + '[data-eid="cardigan"]'), 'linked element opens');
await nav('s5'); await nav('s5');
// Reference tab
for (const r of [1, 2]) {
  await nav('s3'); await ptab('ref'); await ptab('ref');
  chk((await txt(LG + '.scp')).includes('INT. FARMHOUSE – PORCH – NIGHT') && await has(LG + '.scp mark'), 'ref script + mark ' + r);
  chk((await txt(LG)).includes('Sourcing') && (await txt(LG)).includes('Ledger reference photos'), 'ref status + files ' + r);
  await p.click(LG + '[data-a="addfile"]'); chk((await txt('#toast')).includes('file picker'), 'ref attach ' + r);
  await ptab('decide'); chk(!(await has(LG + '.scp')), 'ref leave ' + r);
}
for (const r of [1, 2]) {
  await nav('s4'); await ptab('ref');
  chk((await p.$$(JU + '.rsr')).length === 12 && !(await has(JU + '.rsp')), 'june list collapsed ' + r);
  const first = await p.getAttribute(JU + '.rsr', 'data-n'); chk(['7','10','14'].includes(first), 'june sorted by weight ' + r);
  await p.click(JU + '.rsr[data-n="14"]'); chk((await txt(JU + '.rsp')).includes('PORCH'), 'june open sc14 ' + r);
  await p.click(JU + '.rsr[data-n="7"]'); chk((await p.$$(JU + '.rsp')).length === 1 && (await txt(JU + '.rsp')).includes('BARN'), 'one at a time ' + r);
  await p.click(JU + '.rsr[data-n="7"]'); chk(!(await has(JU + '.rsp')), 'june close ' + r);
  await p.click(JU + '[data-a="rv"][data-v="lines"]'); await p.click(JU + '[data-a="rv"][data-v="lines"]');
  chk((await txt(JU + '.scp')).includes('I won’t let you sell it.') && !(await txt(JU + '.scp')).includes('Didn’t get to these'), 'june lines only ' + r);
  await p.click(JU + '[data-a="rv"][data-v="sc"]'); chk(await has(JU + '.rsr'), 'back to scenes ' + r);
  await ptab('decide'); await ptab('ref'); chk(await has(JU + '.rsr'), 'reenter ref ' + r);
}
for (const r of [1, 2]) {
  await nav('s3'); await ptab('ref');
  chk(await has(LG + '.scp .sp-gap') && (await txt(LG + '.scp')).includes('orchard ledger') && !(await txt(LG + '.scp')).includes('Crickets'), 'ledger excerpt ' + r);
  await p.click(LG + '[data-a="full"]'); chk((await txt(LG + '.scp')).includes('Crickets'), 'full scene ' + r);
  await p.click(LG + '[data-a="full"]'); chk(!(await txt(LG + '.scp')).includes('Crickets'), 'back to excerpt ' + r);
  await nav('s4'); await ptab('ref'); await p.click(JU + '.rsr[data-n="7"]');
  chk((await txt(JU + '.rsp')).includes('I won’t let you sell it.') && !(await txt(JU + '.rsp')).includes('Hinge is gone'), 'june sc7 excerpt ' + r);
  await p.click(JU + '.rsp [data-a="full"]'); chk((await txt(JU + '.rsp')).includes('Hinge is gone'), 'june sc7 full ' + r);
}
await nav('s3'); await ptab('ref'); chk(!(await has(LG + '.rsr')) && await has(LG + '.scp') && !(await has(LG + '[data-a="rv"]')), 'ledger pages open, no lines toggle');
await nav('s5'); await ptab('ref'); chk((await txt(M + '[data-eid="van"]')).includes('no script'), 'van ref no script'); await ptab('money');
// ---------- 5 Van
await shot('5-van');
const VN = M + '[data-eid="van"] ';
chk((await txt(VN + '.ptabs [data-v="money"]')).includes('Pick'), 'money tab flags pick');
chk(await has(VN + '.r.uns'), 'gas unsure');
await p.click(VN + '[data-a="unspick"][data-i="0"]'); chk(!(await has(VN + '.r.uns')) && (await txt(VN)).includes('Gas · Day 2') && !(await txt(VN + '.ptabs')).includes('Pick'), 'gas picked');
chk((await txt(VN)).includes('Crew Meet parking') && (await txt(VN)).includes('Related cost'), 'parking related');
await ptab('decide');
for (const r of [1, 2]) {
  await ptab('decide'); await p.click(VN + '[data-a="tier"][data-v="Protect"]');
  await nav('s7'); chk((await txt('#capc')).includes('direct cost of Cargo van · Skipped'), 'van protect skipped ' + r);
  chk(!(await txt('#mvb')).includes('Cargo van · Day 2'), 'van no move ' + r);
  await nav('s5'); await ptab('decide'); await p.click(VN + '[data-a="tier"][data-v="Flex"]');
  await nav('s7'); chk((await txt('#mvb')).includes('Cargo van · Day 2') && (await txt('#mvb')).includes('After the account’s other lines'), 'van flex after ' + r);
  await nav('s5');
}
await ptab('decide'); chk(!(await txt(VN)).includes('Suggested'), 'van shows only your 4'); await p.click(VN + '[data-a="imp"][data-v="5"]'); chk((await p.$$(VN + '[data-a="imp"].f')).length === 5, 'van at 5');

// ---------- 6 Suggested tray
await nav('s6'); await shot('6-suggested');
for (const r of [1, 2]) {
  chk(await has(M + '.tray.op'), 'tray open ' + r);
  await p.click(M + '.tray .th'); chk(!(await has(M + '.tray.op')), 'tray close ' + r);
  await p.click(M + '.tray .th'); chk(await has(M + '.tray.op'), 'tray reopen ' + r);
  await p.click(M + '[data-a="sugall"]'); chk((await p.$$(M + '[data-f="tick"]:checked')).length === (await p.$$(M + '[data-f="tick"]')).length, 'tick all ' + r);
  await p.click(M + '[data-a="sugall"]'); chk((await p.$$(M + '[data-f="tick"]:checked')).length === 0, 'untick all ' + r);
  const n0 = (await p.$$(M + '.grp[data-g=""] .erow')).length;
  await p.locator(M + '[data-f="tick"]').nth(0).click(); await p.locator(M + '[data-f="tick"]').nth(1).click();
  await p.click(M + '[data-a="sugadd"]');
  chk((await p.$$(M + '.grp[data-g=""] .erow')).length === n0 + 2, 'added to To place ' + r);
  await p.locator(M + '[data-f="tick"]').nth(0).click(); const before = (await p.$$(M + '[data-f="tick"]')).length;
  await p.click(M + '[data-a="sugdis"]'); chk((await p.$$(M + '[data-f="tick"]')).length === before - 1, 'dismiss ' + r);
  await nav('s2'); await nav('s6');
}
// added one carries facts: Route 94 farm stand serves sc 5, 11
await p.click(M + '.tray .th');
await p.click(M + '.grp[data-g=""] .erow >> text=Route 94 farm stand');
chk((await p.$$(M + '.eo [data-a="imp"]:is(.f,.s)')).length === 3, 'added element importance'); await ptab('serves'); chk((await txt(M + '.eo')).includes('Sc 5 · Farm Stand'), 'added element serves');

// ---------- 7 Cap Solver
await nav('s7'); await shot('7-cap-solver');
for (const r of [1, 2]) {
  await p.selectOption('#capc [data-f="mark"][data-code="3314"]', 'Ask first'); chk((await txt('#mvb')).includes('Ask first'), 'mark ask ' + r);
  await p.selectOption('#capc [data-f="mark"][data-code="3314"]', 'Fixed'); chk(!(await txt('#mvb')).includes('Wardrobe purchases'), 'mark fixed no moves ' + r);
  await p.selectOption('#capc [data-f="mark"][data-code="3314"]', ''); chk((await txt('#mvb')).includes('Wardrobe purchases'), 'mark none ' + r);
  chk((await txt('#mvb')).includes('Check with Priya'), 'primes check-with tag ' + r);
  chk((await txt('#capc')).includes('Cast · Principal Cast') && (await txt('#capc')).includes('No moves · every line is held'), 'cast all held ' + r);
  await p.click('#vw [data-v="d"]'); chk((await txt(M)).includes('isn’t shared'), 'cap director ' + r); await p.click('#vw [data-v="p"]');
  await p.click('#capc [data-a="goel2"][data-id="primes"]'); chk(await has(M + '[data-eid="primes"]') && p.url().endsWith('#s2'), 'cap → element ' + r);
  await nav('s7');
}

// ---------- 8 Phone frames
await nav('s8'); await shot('8-phone-frames');
for (const r of [1, 2]) {
  await p.click('[data-app="1"] .srow[data-n="7"] .sn'); chk(await has('[data-app="1"] .so[data-scn="7"]'), 'phone scene open ' + r);
  await p.click('[data-app="1"] .pan [data-a="back"]'); chk(!(await has('[data-app="1"] .so[data-scn="7"]')), 'phone scene back ' + r);
  await p.click('[data-app="2"] [data-a="open"][data-id="june"]'); chk(await has('[data-app="2"] [data-eid="june"]'), 'phone el open ' + r);
  await p.click('[data-app="2"] .pan [data-a="back"]'); chk(!(await has('[data-app="2"] [data-eid="june"]')) && await has('[data-app="2"] .erow'), 'phone el back ' + r);
  await p.click('[data-app="3"] [data-eid="june"] [data-a="tier"][data-v="Flex"]'); chk((await p.getAttribute('[data-app="3"] [data-eid="june"] [data-a="tier"][data-v="Flex"]', 'class')) === 'on', 'phone tier ' + r);
  await p.click('[data-app="3"] [data-eid="june"] [data-a="tier"][data-v="Protect"]');
  await nav('s2'); await nav('s8');
}

// refresh keeps the screen
for (const s of ['s4', 's7']) { await nav(s); await p.reload(); await p.waitForTimeout(300); chk((await p.getAttribute(`#mnav a[data-go="${s}"]`, 'class')) === 'on', 'refresh keeps ' + s) }
// layout: nothing wider than the viewport on the main screens
for (const s of ['s1', 's2', 's4', 's7']) { await nav(s); const ow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); chk(ow <= 1, `no sideways scroll ${s} (${ow})`) }

chk(errs.length === 0, 'js errors: ' + errs.join(' | '));
console.log(`${W}px  ok ${ok}  bad ${bad}`); if (fail.length) console.log(fail.join('\n'));
await b.close();
