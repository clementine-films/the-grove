// Placements without the Pitch Sheet print (Dec 21): the button and Tone / Audience / Release are gone, their typed values stay in the
// record, Outreach still sets its date on the Production Timeline, Obligations Sheet still prints.
// STEPS=./plout.mjs node jb.mjs out   (W=1280 HH=800 · phone W=390 HH=844 · BLANK=1)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const L='input[aria-label="Outreach starts (weeks before the shoot)"]';
  const txt=()=>ev(()=>document.querySelector('#main').innerText);
  const head=page.locator('#main').getByText('Outreach',{exact:true}).first();
  const vis=()=>page.locator(L).isVisible().catch(()=>false);
  const openIt=async()=>{if(!(await vis())){await head.click();await w(500)}};
  const out=()=>ev(()=>{const x=GroveTL.items().find(x=>x.name==='Placement outreach starts');return x?x.d:null});
  const plp=()=>ev(()=>GroveClear._k.cfg().plp||{});
  const side=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>GroveShell.np('title','Blank Place'));await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Place'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000)}
  await ev(()=>GroveShell.tool('clear','Clearances'));await w(2500);
  const id=await ev(()=>GroveClear.cadd('Brands & Logos','Hudson Cider Co.'));await w(800);
  await ev(i=>GrovePlace.make(i),id);await w(1500);await ev(()=>GrovePlace.pick(null));await w(500);
  // values typed before the change
  await ev(()=>{const k=GroveClear._k;const c=k.cfg();c.plp={tone:'warm',aud:'festivals',rel:'fall 2027',lead:8};k.putCfg(c)});await w(800);await ev(()=>render());await w(500);
  let t=await txt();
  ok('no Pitch Sheet button or section',!/pitch sheet/i.test(t));
  ok('no Tone, Audience or Release',!/^(tone|audience|release)$/im.test(t)&&await page.locator('input[aria-label="Tone"],input[aria-label="Audience"],input[aria-label="Release"]').count()===0);
  ok('Obligations Sheet button is there',await page.locator('button:text-is("Obligations Sheet")').count()===1);
  await openIt();ok('Outreach opens with a click',await vis());await shot('o1-open');
  await head.click();await w(500);ok('closes with a second click',!(await vis()));await head.click();await w(500);ok('opens again',await vis());
  const d8=await out();
  await page.click(L);await page.keyboard.press('Meta+A');await page.fill(L,'10');await page.keyboard.press('Tab');await w(1000);
  const p=await plp();ok('typed weeks are saved; old pitch facts stay in the record',p.lead===10&&p.tone==='warm'&&p.aud==='festivals'&&p.rel==='fall 2027');
  const d10=await out();console.log('timeline',d8,'→',d10);
  if(!process.env.BLANK)ok('Production Timeline date moves 14 days earlier',(new Date(d8)-new Date(d10))/864e5===14);
  await openIt();await page.fill(L,'9');await page.keyboard.press('Enter');await w(900);ok('a second edit saves',(await plp()).lead===9);
  await ev(()=>GroveShell.tool('sched'));await w(2000);await ev(()=>GroveShell.tool('clear','Placements'));await w(2000);await openIt();ok('leave and come back: kept',await page.inputValue(L)==='9');
  await page.fill(L,'6');await page.keyboard.press('Tab');await w(900);ok('still editable after coming back',(await plp()).lead===6);
  await w(2000);await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool&&GroveShell.handle(),null,{timeout:40000});await w(4000);
  await ev(()=>GroveShell.tool('clear','Placements'));await w(2000);await openIt();ok('refresh: kept',await page.inputValue(L)==='6'&&!/pitch sheet/i.test(await txt()));
  // the real button, twice
  await ev(()=>{window.__n=0;window.print=()=>{window.__n++;window.__h=document.body.innerText;setTimeout(()=>window.dispatchEvent(new Event('afterprint')),50)}});
  for(let k=1;k<=2;k++){await page.locator('button:text-is("Obligations Sheet")').click();await w(3500);const n=await ev(()=>window.__n);ok('Obligations Sheet prints, click '+k,n===k)}
  await shot('o2-end');ok('no sideways scroll',!(await side()));ok('no page errors',!errs.length);
};
