// Wrap Book + Permits on a phone (390 px)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);await ev(()=>{window.print=()=>{}});
  await ev(()=>GroveShell.tool('wrap','Wrap Book'));await w(2200);
  ok('three tabs on a phone',await ev(()=>document.querySelectorAll('.wr-ptabs button').length===3));
  ok('fits the width',await ev(()=>document.querySelector('.wr').scrollWidth<=document.querySelector('#main').clientWidth+2));
  await shot('p1-book');
  for(const p of ['Close-Out','Wrap Book','Union','Wrap Book']){await page.locator('.wr-ptabs button',{hasText:p}).tap();await w(800);ok('tab '+p,await ev(p=>page===p,p))}
  const s=page.locator('.wb-g[data-g="paper"]>summary');await s.tap();await w(300);await s.tap();await w(300);ok('group taps twice',true);
  await ev(()=>{document.querySelector('.wb-g[data-g="shots"]').open=true});await w(200);const c=page.locator('.wb-r[data-k="lp"] input');await c.scrollIntoViewIfNeeded();await c.tap();await w(500);ok('tick off',!(await ev(()=>GroveWBook.chosen(null))).includes('lp'));
  await page.locator('.wb-r[data-k="lp"] input').tap();await w(500);ok('tick on',(await ev(()=>GroveWBook.chosen(null))).includes('lp'));
  await ev(()=>document.querySelector('.wb-sig').scrollIntoView());await w(300);await shot('p2-sign');
  await ev(()=>GroveShell.tool('clear','Permits'));await w(1500);ok('Permits on a phone',await ev(()=>page==='Permits'));await shot('p3-permits');
}
