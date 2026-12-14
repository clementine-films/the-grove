export default async function(page,ok,shot,errs){const OK=(c,l)=>ok(l,c);const W=ms=>page.waitForTimeout(ms);
  await page.evaluate(()=>GroveShell.tool('rights','Owner & Sources'));await W(2500);
  const rts=()=>page.evaluate(()=>JSON.parse(JSON.stringify((GroveShell.handle().get('rts')||{}).d||{})));
  let o=await rts();if(o.st!=='Based on'){await page.evaluate(()=>GroveRights.setSt('Based on'));await W(800)}
  o=await rts();if(!(o.src||[]).length){await page.click('button:text-is("+ Source")');await W(800)}
  o=await rts();const sid=o.src[0].id;
  const setv=async(lab,v)=>{const i=page.locator(`input[aria-label="${lab}"]`).first();await i.fill(v);await i.press('Tab');await W(600)};
  await setv('Source','The Orchard Keeper');await page.selectOption('select[aria-label="Paper"] >> nth=0','Option');await W(600);
  await setv('Signed','2026-09-01');await setv('Ends','2026-11-20');
  OK(await page.isVisible('text=Dates')&&await page.isVisible('label:has-text("Extension (months)")'),'dates block for an option');
  await setv('Extension (months)','6');await setv('Extension fee','250');
  console.log('fs',await page.evaluate(()=>{try{return GroveTL.ctxOf(GroveShell.handle()).T}catch(e){return 'err'}}),JSON.stringify((await rts()).src[0]));
  OK(await page.isVisible('.rt-warn'),'red warning: option ends before the first shoot day');
  await page.click('label:has-text("Extension paid") input');await W(700);
  o=await rts();OK(o.src[0].xp===true&&o.src[0].xm===6,'extension paid');
  OK(!(await page.isVisible('.rt-warn')),'paid extension clears the warning');
  await setv('Price due · business days after Day 1','10');await setv('Reversion (years)','3');
  OK(await page.isVisible('.rt-pt:has-text("Price due")')&&await page.isVisible('.rt-pt:has-text("Reversion")'),'dates line shows price due and reversion');
  await setv('% of the budget','2.5');await setv('Floor','250');await setv('Ceiling','1000');
  OK(await page.isVisible('.rt-price'),'purchase price shown');
  const P=await page.evaluate(()=>document.querySelector('.rt-work').innerText);OK(/=\s*\$/.test(P),'worked price: '+P);
  for(let k=0;k<2;k++){await page.click('label:has-text("Option fees apply against the price") input');await W(500)}
  // true story
  await page.click('label:has-text("True story") input');await W(600);
  await page.fill('input[aria-label="Add a real person"]','Marion Pell');await page.press('input[aria-label="Add a real person"]','Enter');await W(700);
  await page.click('.rt-st button:text-is("Sent")');await W(500);await page.click('.rt-st button:text-is("Signed")');await W(500);
  o=await rts();OK(o.src[0].ppl[0].n==='Marion Pell'&&o.src[0].ppl[0].st===2,'real person, release Signed');
  await page.click('.rt-st button:text-is("In progress")');await W(500);o=await rts();OK(o.src[0].as===1,'annotated script in progress');
  await shot('r1-rights');
  // Delivery E&O shows it read-only (when E&O is needed)
  const ann=await page.evaluate(()=>GroveRights.annotated());OK(ann.length===1&&ann[0].st==='In progress','annotated() for Delivery');
  // timeline dates
  const tl=await page.evaluate(()=>{try{return GroveTL.items?GroveTL.items().filter(x=>/Rights/.test(x.src||'')).map(x=>x.name):null}catch(e){return 'err '+e}});console.log('timeline',JSON.stringify(tl));
  // incoming: purchase price + extension fee
  const inc=await page.evaluate(()=>GroveRights.incN());OK(inc>=2,'purchase price + extension in Budget Incoming: '+inc);
  await page.evaluate(()=>GroveShell.tool('budget'));await W(1000);await page.evaluate(()=>GroveShell.tool('rights','Owner & Sources'));await W(1500);
  OK(await page.isVisible('.rt-price'),'after leaving and coming back');
}
