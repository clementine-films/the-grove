// Budget line ⋯ panel: three sections, real Vendor dropdown, black fields, Return opens / Escape closes.
export default async function(page,ok,shot,errs){
  const OK=(c,l)=>ok(l,c);const W=ms=>page.waitForTimeout(ms);
  await page.evaluate(()=>{GroveShell.tool('budget');GroveBB.tab('Budget')});await W(2500);
  const line=await page.evaluate(()=>{const L=GroveBB.LN();for(const a in L.A)for(const r of L.A[a])if(r.k==='line'&&/Prop purchases/.test(r.d||''))return {a,id:r.id};return null});
  OK(!!line,'Prop purchases line '+JSON.stringify(line));
  const row=()=>page.evaluate(id=>{const L=GroveBB.LN();for(const a in L.A)for(const x of L.A[a])if(x.id===id)return JSON.parse(JSON.stringify(x))},line.id);
  const goAcct=async()=>{await page.evaluate(a=>GroveBB.lvl('acct',a),line.a);await W(1200)};
  const btn=`button[onclick="GroveBB.pop('row:${line.id}',event)"]`;
  const open=async()=>{if(!(await page.isVisible('.bb-pop')))await page.click(btn,{force:true});await W(500)};
  const close=async()=>{if(await page.isVisible('.bb-pop')){await page.keyboard.press('Escape');await W(500)}};
  await goAcct();
  for(let i=0;i<2;i++){
    await open();OK(await page.isVisible('.bb-pop'),'panel opens '+i);
    const secs=await page.$$eval('.bb-pop .bu-pt button',b=>b.map(x=>x.innerText.replace(/\s+/g,' ').trim()));
    OK(secs.length===3&&/^Money/i.test(secs[0])&&/^Tags/i.test(secs[1])&&/^More/i.test(secs[2]),'three sections '+secs.join('|'));
    OK(await page.isVisible('.bb-pop select[aria-label=Vendor]')&&!(await page.isVisible('.bb-pop select[aria-label="Copy to"]')),'Money open, More closed '+i);
    const bx=await page.$eval('#panel',el=>{const r=el.getBoundingClientRect();return {t:r.top,b:r.bottom,r:r.right,l:r.left,vh:innerHeight,vw:innerWidth,pos:getComputedStyle(el).position}});
    OK(bx.t>=0&&bx.b<=bx.vh+1&&bx.r<=bx.vw+1&&bx.l>=0,'drawer fully on screen '+JSON.stringify(bx));
    OK(await page.evaluate(()=>!!document.activeElement.closest('.bb-pop')),'mouse open puts focus in the drawer '+i);
    for(let t=0;t<8;t++)await page.keyboard.press('Tab');OK(await page.evaluate(()=>!!document.activeElement.closest('.bb-pop')),'Tab stays inside '+i);
    await page.keyboard.press('Shift+Tab');OK(await page.evaluate(()=>!!document.activeElement.closest('.bb-pop')),'Shift+Tab stays inside '+i);
    await page.focus('.bb-pop select[aria-label=Pays]');await page.keyboard.press('ArrowDown');await W(500);
    OK(await page.isVisible('.bb-pop')&&await page.evaluate(()=>!!document.activeElement.closest('.bb-pop')),'arrow keys stay in the drawer '+i);
    await page.selectOption('.bb-pop select[aria-label=Pays]','');await W(600);
    await page.focus('.bb-pop select[aria-label=Pays]');const bc=await page.$eval('.bb-pop select[aria-label=Basis]',el=>getComputedStyle(el).borderTopColor);OK(bc==='rgb(17, 17, 17)','black field border '+bc);
    const ta=await page.$eval('.bb-pop .bu-f',el=>getComputedStyle(el).textAlign);OK(ta==='left'||ta==='start','labels left '+ta);
    const bopts=await page.$$eval('.bb-pop select[aria-label=Basis] option',o=>o.map(x=>x.textContent));OK(bopts.every(t=>/^[A-Z]/.test(t)&&t!==t.toUpperCase()),'basis in title case '+bopts.join(','));
    // sections toggle (each twice)
    await page.focus('.bb-pop [data-sec="tags"]');await page.keyboard.press('Enter');await W(400);OK(await page.isVisible('.bb-pop input[aria-label="New tag"]')&&await page.evaluate(()=>document.activeElement.getAttribute('data-sec')==='tags'),'Return on Tags opens it, focus kept '+i);
    await page.click('.bb-pop .bu-pt button:has-text("Money")');await W(400);
    await page.click('.bb-pop .bu-pt button:has-text("Tags")');await W(400);OK(await page.isVisible('.bb-pop input[aria-label="New tag"]')&&!(await page.isVisible('.bb-pop select[aria-label=Vendor]')),'Tags opens, Money closes '+i);
    await page.click('.bb-pop .bu-pt button:has-text("Tags")');await W(400);OK(await page.isVisible('.bb-pop input[aria-label="New tag"]'),'Tags again stays on Tags '+i);
    await page.click('.bb-pop .bu-pt button:has-text("More")');await W(400);OK(await page.isVisible('.bb-pop select[aria-label="Copy to"]'),'More opens '+i);
    await page.click('.bb-pop .bu-pt button:has-text("Money")');await W(400);OK(await page.isVisible('.bb-pop select[aria-label=Vendor]'),'Money reopens '+i);
    // vendor dropdown
    const vopts=await page.$$eval('.bb-pop select[aria-label=Vendor] option',o=>o.map(x=>x.textContent));
    OK(vopts.includes('Lensworks Rentals')&&vopts[0]==='None'&&vopts[vopts.length-1]==='New Vendor…','vendor list '+vopts.length);
    await page.selectOption('.bb-pop select[aria-label=Vendor]','Lensworks Rentals');await W(800);
    OK((await row()).vn==='Lensworks Rentals'&&await page.isVisible('.bb-pop'),'vendor picked, panel stays '+i);
    OK(await page.$eval('.bb-pop select[aria-label=Vendor]',s=>s.value)==='Lensworks Rentals','vendor shows selected '+i);
    OK(await page.evaluate(()=>document.activeElement&&document.activeElement.getAttribute('aria-label')==='Vendor'),'focus stays on Vendor after a change '+i);
    await page.selectOption('.bb-pop select[aria-label=Vendor]','+');await W(500);
    OK(await page.isVisible('.bb-pop input[aria-label="New vendor"]'),'new vendor box '+i);
    const nm='Hudson Prop House '+i;await page.fill('.bb-pop input[aria-label="New vendor"]',nm);await page.press('.bb-pop input[aria-label="New vendor"]','Enter');await W(900);
    OK((await row()).vn===nm,'new vendor saved '+i);
    OK((await page.$$eval('.bb-pop select[aria-label=Vendor] option',o=>o.map(x=>x.textContent))).includes(nm),'new vendor in the list '+i);
    await page.selectOption('.bb-pop select[aria-label=Vendor]','');await W(800);OK(!(await row()).vn,'vendor cleared '+i);
    await page.selectOption('.bb-pop select[aria-label=Basis]','QUOTE');await W(800);OK((await row()).bs==='QUOTE','basis saved '+i);
    await page.selectOption('.bb-pop select[aria-label=Basis]','');await W(600);
    if(i===0)await shot('pp-desktop');
    // keyboard: Escape closes and returns focus to ⋯, Return opens
    await page.keyboard.press('Escape');await W(500);OK(!(await page.isVisible('.bb-pop')),'Escape closes '+i);
    OK(await page.evaluate(b=>document.activeElement===document.querySelector(b),btn),'focus back on ⋯ '+i);
    await page.keyboard.press('Enter');await W(600);OK(await page.isVisible('.bb-pop'),'Return opens '+i);
    OK(await page.evaluate(()=>!!document.activeElement.closest('.bb-pop')),'focus inside panel '+i);
    await page.keyboard.press('Escape');await W(500);
    await page.focus(btn);await page.keyboard.press('Enter');await W(600);OK(await page.isVisible('.bb-pop'),'Return opens again '+i);
    await page.click('.bb-pop button[aria-label=Close]');await W(500);OK(!(await page.isVisible('.bb-pop'))&&await page.evaluate(b=>document.activeElement===document.querySelector(b),btn),'✕ closes, focus back on ⋯ '+i);
    await close();
    // leave the tool and come back
    await page.evaluate(()=>GroveBB.tab('Cap Solver'));await W(1200);await page.evaluate(()=>GroveBB.tab('Budget'));await W(1500);await goAcct();
  }
  // refresh
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await W(4000);
  await page.evaluate(()=>{GroveShell.tool('budget');GroveBB.tab('Budget')});await W(2500);await goAcct();await open();OK(await page.isVisible('.bb-pop select[aria-label=Vendor]'),'works after refresh');
  await page.click('.bb-pop .bu-pt button:has-text("Tags")');await W(400);await shot('pp-tags');
}
