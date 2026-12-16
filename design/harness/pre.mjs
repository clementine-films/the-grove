// Budget presets (Arsh, Dec 16): Short / Student Short / Indie Feature lay in the typical lines from her template's built-in items when
// there's nothing to draw from, and whenever the preset is chosen. Brand-new blank productions (BLANK=1), set up with the mouse.
const W=ms=>new Promise(r=>setTimeout(r,ms));
export default async function(page,ok,shot,errs){
  const ev=(f,a)=>page.evaluate(f,a);
  const sz=process.env.W||'1440';
  const fresh=async title=>{await ev(()=>GroveShell.home());await W(1500);const nb=page.locator('button',{hasText:'+ New production'}).first();
    if(await nb.count()&&await nb.isVisible())await nb.click();else await ev(()=>GroveShell.newProduction());await W(1200);
    await ev(t=>{GroveShell.np('title',t)},title);await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle&&GroveShell.handle(),null,{timeout:30000});await W(3000);
    await ev(()=>GroveShell.tool('budget'));await W(2500);await page.waitForFunction(()=>/Set up the budget/.test(document.getElementById('main').innerText),null,{timeout:30000});await W(500)};
  const facts=()=>ev(()=>{const L=GroveBB.LN().A;const C=GroveBB.chart();let lab=0,items=0,accts=0,priced=0;const per={};
    for(const a in L){if(!L[a].length)continue;const ac=GroveBB.acctOf(a);if(ac&&GroveBB.isLabor(ac))lab+=L[a].length;else{accts++;items+=L[a].length;priced+=L[a].filter(r=>r.r!==''&&r.r!=null).length}per[a]=L[a].map(r=>r.d)}return {lab,items,accts,priced,per}});
  const expect=t=>ev(t=>{const S=new Set(GroveBB.chart()?[]:[]);let n=0;return n},t);
  for(const [type,label] of [['short','Short'],['student','Student Short'],['feature','Indie Feature']]){
    await fresh('Preset '+label);await shot(`P-setup-${type}-${sz}`);
    if(type==='feature')ok('the card reads "Indie Feature"',await ev(()=>[...document.querySelectorAll('.bb-types button b')].some(b=>b.textContent==='Indie Feature')&&![...document.querySelectorAll('.bb-types button b')].some(b=>b.textContent==='Feature')));
    await page.locator('.bb-types button',{has:page.locator('b',{hasText:new RegExp('^'+label+'$')})}).click();await W(900);
    ok(`${label}: picked`,await ev(t=>GroveBB.BB().setup.type===t,type));
    await page.locator('button',{hasText:'Start budgeting'}).click();await W(2500);
    const f=await facts();const want=await ev(t=>{const out=[];for(const code of (window._bbItems=window._bbItems||null,GroveBB.chart(),[]))out.push(code);return out},type);
    const exp=await ev(async t=>{const r=await fetch('data/budget-items.json').then(r=>r.json());const set=r.sets[t];const out=[];for(const c of set){const ac=GroveBB.acctOf(c);if(ac&&!GroveBB.isLabor(ac)&&((ac.items||[]).length||((r.productionSpecifics[GroveBB.school()]||{})[c]||[]).length))out.push(c)}return out},type);
    ok(`${label}: every account the preset turns on gets its typical lines (${f.accts} of ${exp.length} accounts, ${f.items} lines)`,f.accts===exp.length&&exp.every(c=>f.per[c]&&f.per[c].length));
    ok(`${label}: nothing laid into people accounts without People (${f.lab})`,f.lab===0);
    const pr=await ev(()=>{const out=[];const L=GroveBB.LN().A;for(const a in L)for(const r of L[a])if(r.k==='line'&&r.r!==''&&r.r!=null)out.push(a+' '+r.d+' @'+r.r);return out});
    ok(`${label}: lines come in unpriced, except where her template names a rate (${pr.join('; ')})`,pr.every(x=>/Mileage @MILE$/.test(x)));
    ok(`${label}: 2506 Purchases gets Allowance, Allow`,await ev(()=>{const R=GroveBB.LN().A['2506']||[];return R.length===1&&R[0].d==='Allowance'&&R[0].u==='Allow'&&+R[0].a===1}));
    ok(`${label}: Caterer comes in with its groups`,await ev(()=>(GroveBB.LN().A['3506']||[]).filter(r=>r.k==='group').map(r=>r.d).join()==='Cast / Crew,Background'));
    if(type==='student')ok('Student Short (NYU): the school\'s own lines come too (4012)',await ev(()=>(GroveBB.LN().A['4012']||[]).some(r=>/Metropolis/.test(r.d))));
    const top=await ev(()=>document.getElementById('main').innerText.match(/Unpriced\s+(\d+)/));const nl=await ev(()=>Object.values(GroveBB.LN().A).flat().filter(r=>r.k==='line'&&(r.r===''||r.r==null)).length);ok(`${label}: the Budget opens with them counted as Unpriced (${top&&top[1]} of ${nl})`,top&&+top[1]===nl);
    await shot(`P-topsheet-${type}-${sz}`);
    // ⌘Z takes the whole start back in one step
    if(type==='short'){await page.keyboard.press('Meta+z');await W(1500);ok('⌘Z after Start takes the lines back',await ev(()=>Object.values(GroveBB.LN().A).every(r=>!r.length)));await page.keyboard.press('Meta+Shift+z');await W(1500);
      ok('⇧⌘Z puts them back',(await facts()).items===f.items)}
    // Setup › Start from: choosing another preset fills only accounts still empty
    if(type==='short'){await ev(()=>GroveBB.lvl('acct','2506'));await W(800);await ev(()=>GroveBB.mutL(L=>{L.A['2506'][0].r=125;L.A['2506'][0].d='My props'},1));await W(800);
      await page.locator('.bb-tabs button',{hasText:/^Setup$/}).click();await W(1200);await page.locator('#main .bb-bar button',{hasText:/^Accounts$/}).click();await W(1000);
      const sel=page.locator('select',{has:page.locator('option[value="feature"]')}).first();await sel.selectOption('feature');await W(1800);
      const g=await facts();ok(`Setup › Start from Indie feature adds typical lines to the newly turned-on empty accounts (${f.accts}→${g.accts})`,g.accts>f.accts);
      ok('…and leaves accounts with lines alone (2506 still "My props" $125)',await ev(()=>{const R=GroveBB.LN().A['2506'];return R.length===1&&R[0].d==='My props'&&+R[0].r===125}));
      ok('…and says so',await ev(()=>/Typical lines added to \d+ empty account/.test(document.getElementById('toast').textContent)));await shot(`P-startfrom-${sz}`);
      await sel.selectOption('feature');await W(1500);ok('choosing it again adds nothing more',(await facts()).items===g.items)}}
  // Skip stays a blank budget (agreed)
  await fresh('Preset Skip');await page.locator('.bb-types button',{has:page.locator('b',{hasText:/^Short$/})}).click();await W(700);await page.locator('button',{hasText:'Skip · blank budget'}).click();await W(2000);
  ok('Skip · blank budget stays blank',(await facts()).items===0);
  // Custom stays blank
  await fresh('Preset Custom');await page.locator('.bb-types button',{has:page.locator('b',{hasText:/^Custom$/})}).click();await W(700);await page.locator('button',{hasText:'Start budgeting'}).click();await W(2000);
  ok('Custom stays blank',(await facts()).items===0);
}
