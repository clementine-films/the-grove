export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>GroveShell.tool('hat'));await w(2000);for(const r of [1,2]){await ev(()=>GroveHat.tab('kinds'));await w(1200)}
  const n=await ev(()=>document.querySelectorAll('.hb-acc').length);ok('account lists',n>0);
  for(let i=0;i<n;i++){await page.locator('.hb-acc summary').nth(i).click();await w(300)}
  ok('every account sits under its department',await ev(()=>[...document.querySelectorAll('.hb-acc')].every(d=>d.querySelector('.hb-ar')?d.querySelector('.hb-ar').previousElementSibling.classList.contains('hb-acat')||d.querySelector('.hb-acat'):true)));
  ok('names lead, codes follow',await ev(()=>[...document.querySelectorAll('.hb-ar span b')].every(b=>!/^\d+$/.test(b.textContent))));
  await page.locator('.hb-acc summary').nth(0).click();await w(300);await page.locator('.hb-acc summary').nth(0).click();await w(300);ok('collapse/expand twice',await ev(()=>document.querySelector('.hb-acc').open));
  await shot('k1');
  await ev(()=>GroveShell.tool('budget'));await w(2500);
  const labs=await ev(()=>GroveBBCap.moves().map(m=>m.label));console.log(labs.slice(0,12).join(' | '));
  ok('Cap Solver move labels carry the department',labs.length>0&&labs.every(l=>!/^(Purchases|Rentals|Miscellaneous|Loss and Damage)\b/.test(l)));
  ok('no errors',!errs.length)};
