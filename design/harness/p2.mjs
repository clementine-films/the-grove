// 1.8 part 2 (Dec 20 night): DPR meals / overtime once, payments and purchases only in the ledger, drive ticks on the reports,
// Who Fills It set once. Mouse first, then keys; every link twice; leave and come back; refresh. ONLY=dpr,pay,drv,who
export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);const BL=!!process.env.BLANK,PH=+(process.env.W||1440)<700;
 const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1300)};
 const focusIs=async q=>ev(q=>{const a=document.activeElement;return !!a&&a.matches(q)},q);
 const backBtn=()=>page.locator('.gtop .gback:visible');
 const back=async()=>{await backBtn().first().click();await w(1300)};
 const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),want=k=>!ONLY.length||ONLY.includes(k);
 const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&GroveBoard.tool(),null,{timeout:60000});await w(3500)};
 if(BL){await ev(()=>GroveShell.newProduction());await w(1000);await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-28')});await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&document.querySelector('#gShell:not([hidden])'));await w(3500)}
 await tool('sched','Schedule');
 const D=await ev(()=>Object.keys(DAYS).map(Number).sort((a,b)=>a-b));
 // a day whose DPR isn't approved (an approved one keeps what it printed)
 const d1=D[D.length-1];
 const iso=d1!=null?await ev(d=>DAYS[d].iso,d1):null;
 // on a phone the sheet scrolls sideways inside the page: bring a box into view the way a finger would, then tap it
 // (the DPR sheet is zoomed to fit a phone, which can throw the test's pointer off: then the box gets the cursor the way a tap would give it)
 const tap=async L=>{await L.evaluate(el=>el.scrollIntoView({block:'center',inline:'center'})).catch(()=>{});await w(150);
  try{await L.click({timeout:4000})}catch(x){if(!PH)throw x;await L.evaluate(el=>{if(/INPUT|TEXTAREA|SELECT/.test(el.tagName))el.focus();else el.click()})}};
 const side=async s=>{await page.locator('.dp-tabs button',{hasText:s==='back'?'Back':'Front'}).click();await w(700)};

 if(want('dpr')&&D.length){
  await tool('dpr','Daily Reports');await ev(d=>GroveDPR.day(d),d1);await w(900);
  // the Day Tracker's actual times are the DPR's when it ran (no "Day Tracker" button to take them)
  const tr=await ev(()=>Object.keys(DAYS).map(Number).find(k=>GroveLive.has(k)&&Object.keys(GroveLive.facts(k).t||{}).length));
  if(tr!=null){await ev(d=>GroveDPR.day(d),tr);await w(900);const t=await ev(d=>GroveLive.facts(d).t,tr);const k=Object.keys(t)[0];
   const v=await page.locator(`input[data-k="t:${k}"]`).inputValue();
   ok('dpr tracked day: Recorded Times filled from the Day Tracker',v===await ev(m=>clock(m),t[k]),[k,v]);
   ok('dpr no Day Tracker button',await page.locator('.dq-sg',{hasText:'Day Tracker'}).count()===0);
   ok('dpr tracker time is dashed until typed',await page.locator(`input[data-k="t:${k}"].dqw`).count()===1);
   await ev(d=>GroveDPR.day(d),d1);await w(800)}else ok('dpr (no tracked day in this production)',true);
  // a long day: the Overtime row for the full crew is the Recorded Times' (shown once)
  const out=page.locator('input[data-k="t:out"]');await tap(out);await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('11:45 PM');await page.keyboard.press('Tab');await w(900);
  if(process.env.DBG)console.log('day',d1,await ev(()=>GroveDPR.getDay()),await ev(d=>JSON.stringify((GroveShell.handle().get('dpr~'+d)||{}).d||null).slice(0,200),d1));
  await side('back');await shot('dpr-back');if(process.env.DBG)console.log('day2',await ev(()=>GroveDPR.getDay()));
  const otRow=page.locator('.dq-cell[data-s="ot"] tr',{hasText:'Full crew'});
  ok('dpr OT: full crew row shows',await otRow.count()===1);
  ok('dpr OT: no box to type the full crew amount',await page.locator('input[data-k="ot0:a"]').count()===0||!(await page.locator('input[data-k="ot0:w"]').inputValue().catch(()=>'')).match(/full crew/i));
  for(let r=1;r<3;r++){await tap(otRow.locator('.ggo'));await w(1400);
   ok('dpr OT → Last person out '+r,await focusIs('input[data-k="t:out"]'));ok('dpr OT front side '+r,await ev(()=>GroveDPR.getSide())==='front');
   ok('dpr OT back button '+r,await backBtn().count()===1);await back();ok('dpr OT back to the back side '+r,await ev(()=>GroveDPR.getSide())==='back')}
  const why=page.locator('input[data-k="ot:fw"]');await tap(why);await why.fill('Lost light at the orchard');await page.keyboard.press('Tab');await w(700);
  if(process.env.DBG)console.log('d1',d1,await ev(()=>GroveDPR.getDay()),await ev(d=>JSON.stringify(GroveShell.handle().get('dpr~'+d)),d1));
  ok('dpr OT reason kept',await ev(d=>((GroveShell.handle().get('dpr~'+d)||{}).d||{}).otWhy,d1)==='Lost light at the orchard');
  await tap(page.locator('.dq-cell[data-s="ot"] .dq-add button'));await w(700);
  ok('dpr OT + Row puts the cursor in Who',await focusIs('input[data-k="ot0:w"]'));await page.keyboard.type('Gaffer');await page.keyboard.press('Tab');await page.keyboard.type('30 min');await page.keyboard.press('Tab');await w(700);
  ok('dpr OT typed row',await ev(d=>{const o=GroveShell.handle().get('dpr~'+d).d;return o.ot&&o.ot[0].who==='Gaffer'&&o.ot[0].amt===30},d1));
  // meals: Meals / Catering shows the Recorded Times' meal
  const ml=page.locator('.dq-cell[data-s="meals"] .ggo').first();
  if(await ml.count()){for(let r=1;r<3;r++){await tap(ml);await w(1400);ok('dpr meal → First meal in '+r,await focusIs('input[data-k="t:m1i"]'));await back();ok('dpr meal back '+r,await ev(()=>GroveDPR.getSide())==='back')}}
  else ok('dpr meal (no meal planned)',BL);
  ok('dpr meals: no meal time box on the back',await page.locator('.dq-cell[data-s="meals"] input[data-k^="t:"]').count()===0);
  await tool('sched','Schedule');await tool('dpr','Daily Reports');ok('dpr leave and come back keeps the back',await ev(()=>GroveDPR.getSide())==='back');
  await reload();ok('dpr refresh: OT row kept',await ev(d=>{const o=GroveShell.handle().get('dpr~'+d).d;return o.otWhy==='Lost light at the orchard'&&o.ot.length===1},d1));
  await shot('dpr-after')}

 if(want('pay')&&D.length&&iso){
  await tool('dpr','Daily Reports');await ev(d=>GroveDPR.day(d),d1);await w(700);if(await ev(()=>GroveDPR.getSide())!=='back')await side('back');
  ok('pay: no box to type a payment on the DPR',await page.locator('.dq-cell[data-s="pay"] input').count()===0);
  await tap(page.locator('.dq-cell[data-s="pay"] .dq-add button'));await w(2200);
  ok('pay + Payment opens the ledger',await ev(()=>GroveBoard.tool())==='budget');
  ok('pay new line on the day',await ev(i=>GroveBBX.entries().some(r=>r.dpr&&r.dt===i&&!r.ven),iso));
  ok('pay cursor in Vendor',await focusIs('#pp [data-k$=".ven"]'));await shot('pay-ledger');
  await page.keyboard.type('Corner Deli');await page.keyboard.press('Tab');await page.keyboard.type('Lunch run');await page.keyboard.press('Tab');await w(500);
  const amt=page.locator('#pp [data-k$=".amt"]');await tap(amt);await amt.fill('42.50');await page.keyboard.press('Tab');await w(500);
  const rn=page.locator('#pp [data-k$=".rcn"]');await tap(rn);await rn.fill('R-118');await page.keyboard.press('Tab');await w(900);
  const id=await ev(i=>(GroveBBX.entries().find(r=>r.dpr&&r.dt===i&&r.ven==='Corner Deli')||{}).id,iso);ok('pay the line saved',!!id);
  await back();ok('pay back on the DPR back',await ev(()=>GroveBoard.tool()==='dpr'&&GroveDPR.getSide()==='back'));
  const prow=page.locator('.dq-cell[data-s="pay"] tr',{hasText:'Corner Deli'});ok('pay DPR shows it',await prow.count()===1);
  ok('pay DPR shows the receipt number',await prow.locator('.ggo',{hasText:'R-118'}).count()===1,await prow.innerText().catch(()=>''));
  for(let r=1;r<3;r++){await tap(prow.locator('td:nth-child(3) .ggo'));await w(1800);
   ok('pay amount → its ledger line '+r,await focusIs(`#pp [data-k="x.${String(id).replace(/^dpr:/,'')}.amt"]`),await ev(()=>document.activeElement&&document.activeElement.outerHTML.slice(0,120)));
   if(r===1){await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('45');await page.keyboard.press('Tab');await w(700)}
   await back();ok('pay back '+r,await ev(()=>GroveBoard.tool())==='dpr')}
  ok('pay edited in the ledger shows on the DPR',await prow.locator('.ggo',{hasText:'$45.00'}).count()===1);
  // On-Set Paperwork › Purchases shows the same line, only shows it
  await tool('onset','Purchases & Receipts');await ev(d=>GroveOnset.day(d),d1);await w(900);await shot('pay-onset');
  ok('pay On-Set: no box to type a purchase',await page.locator('#main .os-t input, #main .os-t select').count()===0);
  const orow=page.locator('#main tr',{hasText:'Corner Deli'});ok('pay On-Set shows the DPR payment',await orow.count()===1);
  for(let r=1;r<3;r++){await tap(orow.locator('.ggo').first());await w(1800);ok('pay On-Set → its ledger line '+r,await focusIs(`#pp [data-k="x.${String(id).replace(/^dpr:/,'')}.ven"]`));await back();
   ok('pay On-Set back '+r,await ev(()=>GroveBoard.tool())==='onset')}
  const n0=await ev(()=>GroveBBX.entries().length);
  await tap(page.locator('#main .os-b',{hasText:'+ Return'}));await w(2000);
  ok('pay + Return makes a return on the day',await ev(([i,n])=>GroveBBX.entries().length===n+1&&GroveBBX.entries().some(r=>r.dt===i&&r.ret),[iso,n0]));
  await back();ok('pay back from + Return',await ev(()=>GroveBoard.tool())==='onset');
  await reload();await tool('dpr','Daily Reports');await ev(d=>GroveDPR.day(d),d1);await w(800);if(await ev(()=>GroveDPR.getSide())!=='back')await side('back');
  ok('pay refresh: still on the DPR',await page.locator('.dq-cell[data-s="pay"] tr',{hasText:'Corner Deli'}).count()===1)}

 if(want('drv')&&D.length){
  await tool('onset','Sound Report');await ev(d=>GroveOnset.day(d),d1);await w(900);
  const card=page.locator('input[aria-label="Card #"]');await tap(card);await card.fill('S01');await page.keyboard.press('Tab');await w(600);
  const tk=page.locator('button.os-tk[aria-label^="Sound card on"]').first();const tkL=await tk.getAttribute('aria-label').catch(()=>null);ok('drv Sound Report has drive ticks',await tk.count()===1);
  await tap(tk);await w(500);ok('drv sound tick on',await tk.getAttribute('aria-pressed')==='true');await tap(tk);await w(500);ok('drv sound tick off',await tk.getAttribute('aria-pressed')==='false');
  await tk.focus();await page.keyboard.press('Space');await w(500);ok('drv sound tick by key',await tk.getAttribute('aria-pressed')==='true');
  await shot('drv-sound');
  await tool('postsch','Hand-off');await w(800);await shot('drv-post');
  ok('drv Hand-off: no tick boxes on the cards',await page.locator('.ps-card',{hasText:'Cards'}).locator('input').count()===0);
  const srow=page.locator('.ps-card tr',{hasText:'S01'});ok('drv Hand-off lists the sound card',await srow.count()===1);
  ok('drv Hand-off shows its tick',(await srow.locator('.ggo').first().textContent())==='✓');
  for(let r=1;r<3;r++){await tap(srow.locator('.ggo').first());await w(1600);ok('drv → Sound Report tick '+r,await focusIs(`button.os-tk[aria-label="${tkL}"]`));
   ok('drv same day '+r,await ev(()=>GroveOnset.state().day)===d1);await back();ok('drv back to Hand-off '+r,await ev(()=>GroveBoard.tool())==='postsch')}
  const crow=page.locator('.ps-card tr',{hasText:/^((?!sound).)*$/}).filter({has:page.locator('.ggo')}).first();
  if(await ev(()=>GroveOnset.cardsAll().some(c=>c.kind==='cam'))){const c=await ev(()=>GroveOnset.cardsAll().find(c=>c.kind==='cam'));
   const r0=page.locator('.ps-card tr').filter({hasText:c.n}).filter({hasText:'Day '+c.d});
   await tap(r0.locator('.ggo').first());await w(1600);ok('drv camera card → Camera Report tick',await focusIs(`button.os-tk[aria-label^="Card ${c.n} on"]`));await back()}
  else ok('drv (no camera cards yet)',true);
  await reload();ok('drv refresh keeps the sound tick',await ev(d=>Object.keys(GroveOnset.rec(d).snd.dk||{}).length===1,d1))}

 if(want('who')&&D.length){
  await tool('onset','Sound Report');await ev(d=>GroveOnset.day(d),d1);await w(900);
  ok('who: no pick box on the form',await page.locator('.os-who select').count()===0);
  const f=page.locator('.os-who .ggo');ok('who shows who fills it',await f.count()===1);
  for(let r=1;r<3;r++){await tap(f);await w(1500);ok('who → Paperwork Setup '+r,await focusIs('select[aria-label="Who fills Sound Report"]'));
   if(r===2){const opts=await page.locator('select[aria-label="Who fills Sound Report"] option').evaluateAll(L=>L.map(o=>o.value).filter(Boolean));
     if(opts.length){await page.selectOption('select[aria-label="Who fills Sound Report"]',opts[opts.length-1]);await w(700)}}
   await back();ok('who back to the form '+r,await ev(()=>GroveBoard.tool()==='onset'))}
  const pick=await ev(()=>GroveOnset.getCfg().who.snd||'');
  if(pick){const nm=await ev(id=>GrovePeople.nameOf(GroveShell.handle().get(id).d),pick);ok('who the form shows the new pick',(await f.textContent()).includes(nm));
   await ev(d=>GroveOnset.day(d),D[D.length-1]);await w(500);ok('who every day shows the same pick',(await f.textContent()).includes(nm))}
  else ok('who (no crew to pick in this production)',BL)}
 ok('no page errors',!errs.length,errs.slice(0,3));
};
