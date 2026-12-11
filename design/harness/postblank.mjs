// Post Schedule on a blank production (BLANK=1): start screen, every page empty, start from each format.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const id=await ev(()=>GroveData.create({title:'Blank test'}));await ev(id=>GroveShell.open(id),id);await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await w(2500);
  await ev(()=>GroveShell.tool('postsch'));await w(1500);
  ok('start screen',await ev(()=>!!document.querySelector('.ps-start')));await shot('90-blank-start');
  for(const p of ['Hand-off','Cuts','Finishing','Print','Timeline']){await ev(p=>go(p),p);await w(800);ok('blank '+p,await ev(p=>page===p&&!!document.querySelector('.ps'),p))}
  await page.locator('.ps-start label:has-text("Wrap") input').fill('2027-01-08');await page.locator('.ps-start label:has-text("Wrap") input').press('Tab');await w(500);
  await page.locator('.ps-start label:has-text("Final screening") input').fill('2027-05-07');await page.locator('.ps-start label:has-text("Final screening") input').press('Tab');await w(500);
  await page.locator('.ps-start button:text-is("Feature")').click();await w(800);
  ok('feature steps',await ev(()=>{const n=GrovePost.rec().steps.map(s=>s.n);return n.includes("Editor's cut")&&n.includes("Producer's cut")&&n.includes('Temp mix')&&n.includes('M&E')}));
  ok('every length blank',await ev(()=>GrovePost.rec().steps.every(s=>s.lock||s.days==null)));
  ok('typed wrap leads (no shoot days)',await ev(()=>GrovePost.plan().W==='2027-01-08'));
  await shot('91-blank-feature');
  await page.locator('.ps-btn:text-is("Mark locked")').click();await w(500);ok('owner can lock',await ev(()=>GrovePost.rec().lock.on));
  await ev(()=>go('Hand-off'));await w(600);ok('no cards yet',await ev(()=>/Cards show here/.test(document.body.textContent)));
  await page.locator('.ps-add:text-is("+ Drive")').click();await w(500);ok('drive added',await ev(()=>GrovePost.rec().drives.length===1));
  await ev(()=>go('Cuts'));await w(600);await page.locator('.ps-add:text-is("+ Cut")').click();await w(600);ok('first cut, no question asked',await ev(()=>!document.querySelector('.ps-ask')&&GroveBoard.handle().all('pcut').length===1));
  await ev(()=>go('Finishing'));await w(600);await page.locator('.ps-add:text-is("+ Request a pickup")').click();await w(600);ok('pickup on a blank production',await ev(()=>GroveBoard.handle().all('ppu').length===1));
  console.log('PAGE ERRORS:',errs.length?errs.slice(0,8).join('\n'):'none')};
