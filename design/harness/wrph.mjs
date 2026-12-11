// Wrap on a phone (390 px)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>GroveShell.tool('wrap','Close-Out'));await w(2000);
  ok('side menu folded, tabs shown',await ev(()=>document.querySelector('.wrap').classList.contains('wr-on')&&getComputedStyle(document.querySelector('.wr-ptabs')).display==='flex'));
  ok('page fits the width',await ev(()=>document.querySelector('.wr').scrollWidth<=document.querySelector('#main').clientWidth+2));
  await shot('p1-close');
  for(const p of ['Union','Close-Out','Union']){await page.locator('.wr-ptabs button',{hasText:p}).tap();await w(900);ok('tab '+p,await ev(p=>page===p,p))}
  await shot('p2-union');
  await page.locator('.wr-ptabs button',{hasText:'Close-Out'}).tap();await w(900);
  await ev(()=>{const d=document.querySelector('.wr-g[data-g="bought"]');d.open=true;d.scrollIntoView()});await w(400);await shot('p3-bought');
  const b=page.locator('.wr-g[data-g="bought"] .wr-seg button',{hasText:'Kept'}).first();await b.tap();await w(700);
  ok('Kept tapped',await ev(()=>Object.values(GroveWrap.rec().end).includes('kept')));
  await page.locator('.wr-g[data-g="bought"] .wr-seg button',{hasText:'Kept'}).first().tap();await w(700);
  ok('Kept tapped again clears',await ev(()=>!Object.values(GroveWrap.rec().end).includes('kept')));
  const s=page.locator('.wr-g[data-g="dl"]>summary');await s.tap();await w(300);await s.tap();await w(300);ok('group taps twice',true);
}
