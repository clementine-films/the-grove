// Music at phone size (W=390 HH=844 STEPS=./musicph.mjs node jb.mjs out): tabs twice, a cue card edited, left and re-entered.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>GroveShell.tool('clear','Music'));await w(1500);
  ok('phone tabs',await page.locator('.mu-seg2 button').count()===3);ok('cue cards',await page.locator('.mu-pc').count()===4);
  ok('nothing wider than the screen',await ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
  await shot('p1-cues');
  for(let k=0;k<2;k++)for(const t of ['Pieces','Sheet','Cues']){await page.locator(`.mu-seg2 button:text-is("${t}")`).click();await w(500);ok(`tab ${t} #${k+1}`,await ev(t=>document.querySelector('.mu-seg2 .on').textContent===t,t))}
  const c=page.locator('.mu-pc').nth(1);
  for(const v of ['6:15','0:06:20']){const i=c.locator('label:has-text("In") input');await i.fill(v);await i.press('Tab');await w(600);ok('phone In '+v,await page.locator('.mu-pc').nth(1).locator('.mu-len').textContent()===(v==='6:15'?'00:25':'00:20'))}
  for(const u of ['BV','BI']){await page.locator('.mu-pc').nth(1).locator('select').selectOption(u);await w(500);ok('phone usage '+u,await page.locator('.mu-pc').nth(1).locator('select').inputValue()===u)}
  ok('red edge + what it needs on the card',await ev(()=>!!document.querySelector('.mu-pc.bad .mu-pwhy')));
  await page.locator('.mu-pc .tp').first().click();await w(900);ok('tap a card opens the piece',await ev(()=>!!document.querySelector('.clp .nm')));await shot('p2-piece');
  await page.locator('.clp button[aria-label="Close"]').click();await w(600);
  await page.locator('.mu-seg2 button:text-is("Sheet")').click();await w(500);await shot('p3-sheet');
  ok('sheet fields fit',await ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
  await page.locator('.mu-seg2 button:text-is("Pieces")').click();await w(500);await shot('p4-pieces');
  await ev(()=>GroveShell.tool('clear','Clearances'));await w(800);await ev(()=>GroveShell.tool('clear','Music'));await w(900);ok('back on Music after leaving',await page.locator('.mu-seg2').count()===1);
  console.log('PAGE ERRORS:',errs.length?errs.slice(0,8).join('\n'):'none')};
