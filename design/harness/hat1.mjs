// Producer Hat part 1 · the Producer's Brief. Every control twice, leave / re-enter, refresh. Cloud harness only.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw x;await w(500)}}await w(500)};
  const fill=async(sel,v)=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();await l.fill(v);await l.dispatchEvent('change');await w(500)};
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool&&GroveShell.handle(),null,{timeout:40000});await w(4500)};
  const R=()=>ev(()=>GroveHat.rec());const P=f=>R().then(f);
  const phone=page.viewportSize().width<700;
  // the header button, twice; leave and come back
  if(!phone){await click('.gstg .hat');ok('header button opens Producer Hat',await ev(()=>GroveBoard.tool()==='hat'&&!!document.querySelector('.hb-top')));
    await click('.gstg .hat');ok('header button again: still there',await ev(()=>GroveBoard.tool()==='hat'&&!!document.querySelector('.hb-tabs')));}
  else{await ev(()=>GroveShell.tool('hat'));await w(2000);ok('opens on phone',await ev(()=>!!document.querySelector('.hb-top')))}
  await ev(()=>GroveShell.tool('sched'));await w(1500);await ev(()=>GroveShell.tool('hat'));await w(1500);
  ok('left and re-entered',await ev(()=>!!document.querySelector('.hb-tabs button.on')));
  ok('director in sample is read from People',await ev(()=>/Mark scored with|Scored with/.test((GroveHat.tab('w'),document.querySelector('.hb-st')||{}).textContent||'')));
  await ev(()=>GroveHat.tab('core'));await w(600);
  // ---------- What we protect
  await click('button:text-is("+ Element")');ok('+ Element opens the panel',await ev(()=>!!document.querySelector('.hb-pan')));
  await fill('.hb-pan input[aria-label="Name"]','June’s performance');
  await page.selectOption('.hb-pan select[aria-label="Department"]','Cast');await w(500);
  ok('name and department saved',await P(o=>o.core[0].n==='June’s performance'&&o.core[0].dept==='Cast'));
  await click('.hb-pan button[aria-label="Critical 5"]');await click('.hb-pan button[aria-label="Adaptable 1"]');
  ok('critical 5 · adaptable 1 → Protect',await ev(()=>!!document.querySelector('.hb-col.t-pr .hb-card')));
  await click('.hb-pan button[aria-label="Adaptable 1"]');ok('same square twice: stays Protect',await ev(()=>{const o=GroveHat.rec();return o.core[0].ad===1&&GroveHat.tierOf(o.core[0])==='Protect'}));
  await click('.hb-card button[aria-label="Critical 2"]');ok('critical 2 on the card → Gives first',await ev(()=>!!document.querySelector('.hb-col.t-gf .hb-card')));
  await click('.hb-card button[aria-label="Critical 5"]');ok('back to Protect',await ev(()=>!!document.querySelector('.hb-col.t-pr .hb-card')));
  await click('.hb-pan button:text-is("Sc 1")');await click('.hb-pan button:text-is("Sc 7")');ok('two scenes linked',await P(o=>o.core[0].links.sc.join()==='1,7'));
  await click('.hb-pan button:text-is("Sc 7")');ok('Sc 7 toggled off',await P(o=>o.core[0].links.sc.join()==='1'));
  await click('.hb-pan button:text-is("Sc 7")');await click('.hb-pan button:text-is("June")');ok('role linked',await P(o=>o.core[0].links.role.length===1));
  await click('.hb-pan button:text-is("June")');await click('.hb-pan button:text-is("June")');ok('role off then on',await P(o=>o.core[0].links.role.length===1));
  await fill('.hb-pan input[aria-label="Fallback"]','None. No other June.');
  await fill('.hb-pan input[aria-label="Ethical or representational consideration"]','Real family farm');
  ok('ethical note shows its rule',await ev(()=>/Producer Hat never suggests loosening/.test(document.querySelector('.hb-pan').textContent)));
  // requirements in the panel
  const rq='.hb-pan input[aria-label^="New requirement"]';
  await page.fill(rq,'Lead in every scene');await page.press(rq,'Enter');await w(600);
  ok('Enter adds an Essential requirement',await P(o=>o.core[0].req.length===1&&o.core[0].req[0].lv==='E'));
  await page.fill(rq,'Knows orchards');await page.selectOption('.hb-pan select[aria-label^="Level"]','P');await w(600);
  ok('Add as… Preferred',await P(o=>o.core[0].req[1].lv==='P'));
  await click('.hb-pan .hb-rqb >> nth=1');ok('chip click: Preferred → Open',await P(o=>o.core[0].req[1].lv==='O'));
  await click('.hb-pan .hb-rqb >> nth=1');ok('again: Open → Essential',await P(o=>o.core[0].req[1].lv==='E'));
  await click('.hb-pan button[aria-label="Remove Knows orchards"]');ok('removed',await P(o=>o.core[0].req.length===1));
  // second choice
  await click('.hb-pan button:text-is("Add a second choice")');await page.fill('#hbBk','Marisol’s actor reads June');await click('.hb-pan button:text-is("Save")');
  ok('second choice saved',await P(o=>o.core[0].bk&&o.core[0].bk.v));
  await click('.hb-pan button:text-is("change")');await click('.hb-pan button:text-is("Accept without")');await click('.hb-pan button:text-is("Save")');
  ok('Accept without needs a reason',await P(o=>!o.core[0].bk));
  await page.fill('#hbBk','No other June');await click('.hb-pan button:text-is("Save")');ok('accepted without, with reason',await P(o=>o.core[0].bk&&o.core[0].bk.acc&&o.core[0].bk.why==='No other June'));
  await shot('a01-core');
  // a second element, then the department filter twice
  await click('button:text-is("+ Element")');await fill('.hb-pan input[aria-label="Name"]','The cider press');await page.selectOption('.hb-pan select[aria-label="Department"]','Art');await w(400);
  await click('.hb-chips button:text-is("Art")');ok('Art filter shows one card',await ev(()=>document.querySelectorAll('.hb-card').length===1));
  await click('.hb-chips button:text-is("Art")');ok('Art again: still filtered',await ev(()=>document.querySelectorAll('.hb-card').length===1));
  await click('.hb-chips button:text-is("All")');ok('All shows both',await ev(()=>document.querySelectorAll('.hb-card').length===2));
  await click('.hb-card .hb-cn:text-is("June’s performance")');ok('card name opens its panel',await ev(()=>/June’s performance/.test(document.querySelector('.hb-pan h3').textContent)));
  await click('.hb-pan .hb-x');ok('close',await ev(()=>!document.querySelector('.hb-pan')));
  await click('.hb-card .hb-cn:text-is("The cider press")');await click('.hb-pan button:text-is("Delete")');ok('Delete asks Sure?',await ev(()=>/Sure/.test(document.querySelector('.hb-pan .btn.danger').textContent)));
  await click('.hb-pan button:text-is("Sure?")');ok('deleted',await P(o=>o.core.length===1));
  // ---------- What's fixed and what gives
  await click('.hb-tabs button:text-is("What’s fixed and what gives")');
  ok('six kinds',await ev(()=>document.querySelectorAll('.hb-kb').length===6));
  ok('Core element listed under Protect',await ev(()=>/June’s performance/.test([...document.querySelectorAll('.hb-kb')][1].textContent)));
  ok('NYU level shows as a Fixed rule gate when the sample is Level 2+',await ev(()=>{const l=GroveSpecial.prodLevel();const t=document.querySelector('.hb-kb').textContent;return l>=2?/NYU Level/.test(t):!/NYU Level/.test(t)}));
  await click('button[aria-label="Add to Fixed"]');await page.fill('#hbKn','Three shoot days');await page.fill('#hbKo','Hard maximum');await click('.hb-kf button:text-is("Save")');
  ok('Fixed item added',await P(o=>o.kinds.length===1&&o.kinds[0].kind==='Fixed'));
  await click('button[aria-label="Add to Fixed"]');await click('.hb-kf button:text-is("Save")');ok('empty name is refused',await P(o=>o.kinds.length===1));
  await click('.hb-kf button:text-is("Cancel")');
  await click('button[aria-label="Add to Ask first"]');await page.fill('#hbKn','Merging or cutting a scene');await page.fill('#hbKw','Director');await click('.hb-kf button:text-is("Save")');
  await click('.hb-kl:text-is("Three shoot days")');await page.selectOption('#hbKk','Undecided');await click('.hb-kf button:text-is("Save")');ok('kind changed to Undecided',await P(o=>o.kinds.find(x=>x.n==='Three shoot days').kind==='Undecided'));
  await click('.hb-kl:text-is("Three shoot days")');await page.selectOption('#hbKk','Fixed');await click('.hb-kf button:text-is("Save")');ok('and back to Fixed',await P(o=>o.kinds.find(x=>x.n==='Three shoot days').kind==='Fixed'));
  await click('.hb-kl:text-is("Merging or cutting a scene")');await click('.hb-kf button:text-is("Delete")');await click('.hb-kf button:text-is("Sure?")');ok('Ask first item deleted',await P(o=>o.kinds.length===1));
  // budget accounts = the Cap Solver's money view
  await w(1500);await ev(()=>GroveHat.tab('kinds'));await w(800);
  const nAcc=await ev(()=>document.querySelectorAll('.hb-ar').length);ok('budget accounts listed (money view)',nAcc>0);
  if(nAcc){await click('.hb-acc summary >> nth=0');const code=await ev(()=>document.querySelector('.hb-acc[open] .hb-ar select').getAttribute('aria-label').replace('Kind for ',''));
    await page.selectOption(`select[aria-label="Kind for ${code}"]`,'Gives first');await w(1200);
    ok('Gives first written to the budget tier',await ev(c=>GroveBBCap.tierOf(c)==='Gives first',code));
    await page.selectOption(`select[aria-label="Kind for ${code}"]`,'Fixed');await w(1200);
    ok('Fixed is a Brief mark; the Cap Solver reads it',await ev(c=>GroveHat.acctMark(c)==='Fixed'&&GroveBBCap.markOf(c)==='Fixed',code));
    ok('Cap Solver offers no move on a Fixed account',await ev(c=>!GroveBBCap.moves().some(m=>m.a===c),code));
    await page.selectOption(`select[aria-label="Kind for ${code}"]`,'Ask first');await w(1200);
    ok('Ask first: moves flagged',await ev(c=>{const M=GroveBBCap.moves().filter(m=>m.a===c);return !M.length||M.every(m=>m.ask)},code));
    await page.selectOption(`select[aria-label="Kind for ${code}"]`,'Flex');await w(1200);
    ok('back to Flex clears the mark',await ev(c=>!GroveHat.acctMark(c)&&GroveBBCap.tierOf(c)==='Flex',code));}
  await shot('a02-kinds');
  // ---------- Requirements
  await click('.hb-tabs button:text-is("Requirements")');
  const rr='input[aria-label="New requirement role:2"]';await page.fill(rr,'Older man');await page.press(rr,'Enter');await w(600);
  ok('role trait added',await P(o=>(o.roles['2']||[]).length===1));
  const dk=await ev(()=>Object.keys(DAYS)[0]);const dr=`input[aria-label="New requirement day:${dk}"]`;await page.fill(dr,'Light before 9:30 AM');await page.press(dr,'Enter');await w(600);
  ok('day requirement added',await P(o=>(o.dayreq[dk]||[]).length===1));
  await click(`button[aria-label="Remove Older man"]`);ok('role trait removed, its entry gone',await P(o=>!o.roles['2']));
  await page.fill(rr,'Older man');await page.press(rr,'Enter');await w(600);
  await shot('a03-rq');
  // ---------- Scene weights
  await click('.hb-tabs button:text-is("Scene weights")');
  await click('tr:has(.hb-scb:has-text("Sc 1")) button[aria-label="Weight 4"]');ok('weight 4',await P(o=>o.sw['1'].w===4));
  await click('tr:has(.hb-scb:has-text("Sc 1")) button[aria-label="Weight 4"]');ok('same pip twice: still 4',await P(o=>o.sw['1'].w===4));
  ok('weight 4 with nothing agreed = amber',await ev(()=>document.querySelector('tr.amb')&&/Sc 1/.test(document.querySelector('tr.amb').textContent)));
  await click('tr:has(.hb-scb:has-text("Sc 7")) button[aria-label="Weight 2"]');
  ok('weight 2 → The Grove suggests Cut the scene',await ev(()=>/Cut the scene[^]*Weight 2/.test(document.querySelector('tr:has(.hb-scb b)') ? [...document.querySelectorAll('tr')].find(t=>/^Sc 7/.test((t.querySelector('.hb-scb b')||{}).textContent||''))?.textContent||'':'')));
  ok('never suggests MOS',await ev(()=>!/MOS/.test(document.querySelector('.hb-wt').textContent)));
  await fill('input[aria-label="Sc 1 must land 1"]','June sees the trees no one picked');
  await fill('input[aria-label="Sc 1 must land 2"]','She stays');ok('two must-land lines',await P(o=>o.sw['1'].land.length===2));
  ok('a third line field appears, no more',await ev(()=>!!document.querySelector('input[aria-label="Sc 1 must land 3"]')));
  await click('.hb-scb:has-text("Sc 1")');ok('scene row opens',await ev(()=>!!document.querySelector('.hb-op')));
  await fill('input[aria-label="Sc 1 why it matters"]','Opens the film');
  ok('Core element shows in the open scene',await ev(()=>/June’s performance/.test(document.querySelector('.hb-op').textContent)));
  await page.selectOption('#hbChK','setups');await page.fill('#hbChD','a oner down the row');await click('.hb-op button:text-is("Add")');
  ok('change agreed ahead added',await P(o=>o.sw['1'].ch.length===1&&o.sw['1'].ch[0].k==='setups'));
  ok('row no longer amber',await ev(()=>![...document.querySelectorAll('tr.amb')].some(t=>/Sc 1\b/.test(t.textContent))));
  await page.selectOption('#hbChK','trim');await page.check('#hbChR');await click('.hb-op button:text-is("Add")');ok('needs new words → Rewrite needed',await ev(()=>/Rewrite needed/.test(document.querySelector('.hb-wt').textContent)));
  await click('.hb-op button:text-is("Add")');ok('Add with no kind picked is refused',await P(o=>o.sw['1'].ch.length===2));
  await click('button[aria-label="Remove Trim lines or action"]');await click('button[aria-label="Remove Trim lines or action"]');ok('remove (Sure?) works',await P(o=>o.sw['1'].ch.length===1));
  await click('.hb-scb:has-text("Sc 1")');ok('click again closes',await ev(()=>!document.querySelector('.hb-op')));
  const sug=await ev(()=>GroveHat._suggest('7').length);
  await click('tr:has(.hb-scb:has-text("Sc 7")) .hb-sg button:text-is("Accept")');ok('Accept turns the suggestion solid',await P(o=>(o.sw['7'].ch||[]).length===1)&&await ev(n=>GroveHat._suggest('7').length===n-1,sug));
  const sug4=await ev(()=>GroveHat._suggest('4').length);
  if(sug4){await click('tr:has(.hb-scb:has-text("Sc 4")) .hb-sg button:text-is("Reject")');ok('Reject removes it, logged',await ev(n=>GroveHat._suggest('4').length===n-1,sug4)&&await P(o=>o.log.some(l=>/rejected/.test(l.t))))}
  await click('.hb-chips button:has-text("Mark scored with")');ok('scored with the director',await P(o=>!!o.scored));
  await click('tr:has(.hb-scb:has-text("Sc 1")) button[aria-label="Weight 5"]');ok('a change after scoring is logged',await P(o=>o.log.some(l=>/Sc 1 weight 4 → 5/.test(l.t))));
  await click('.hb-chips button:has-text("Scored with")');await click('.hb-chips button:has-text("Sure?")');ok('scored mark cleared with Sure?',await P(o=>!o.scored));
  await click('.hb-chips button:has-text("Mark scored with")');
  await shot('a04-w');
  // ---------- your own change
  await click('button:text-is("+ Your own change")');ok('builder opens',await ev(()=>!!document.querySelector('.hb-own')));
  await click('.hb-own button:text-is("Save")');ok('needs a name',await ev(()=>!!document.querySelector('.hb-own')));
  await fill('input[aria-label="Change name"]','Move it to the porch');
  await page.selectOption('select[aria-label="Add a building block"]','room');await w(400);await fill('input[aria-label="Move to a room or location value"]','Porch');
  await page.selectOption('select[aria-label="Add a building block"]','ie');await w(400);await page.selectOption('select[aria-label="Interior or exterior value"]','EXT');await w(400);
  await page.selectOption('select[aria-label="Add a building block"]','bg');await w(400);
  await click('button[aria-label="Remove block 3"]');ok('block removed',await ev(()=>document.querySelectorAll('.hb-blk').length===2));
  await page.selectOption('select[aria-label="Suggest it when"]','oneloc');await w(300);await fill('input[aria-label="Saves about minutes"]','30 min');
  await click('.hb-own button:text-is("Save")');ok('saved to her account',await ev(()=>GroveData.getPersonal('_hat').own.some(x=>x.n==='Move it to the porch'&&x.min===30)));
  await click('button:text-is("+ Your own change")');await click('.hb-own .hb-tg:has-text("Move it to the porch")');ok('edit opens it',await ev(()=>document.querySelector('input[aria-label="Change name"]').value==='Move it to the porch'));
  await page.selectOption('select[aria-label="Change category"]','Place');await click('.hb-own button:text-is("Save")');
  await click('.hb-scb:has-text("Sc 2")');ok('yours is offered in Add a change',await ev(()=>[...document.querySelectorAll('#hbChK option')].some(o=>/Move it to the porch · yours/.test(o.textContent))));
  await click('.hb-scb:has-text("Sc 2")');
  // ---------- Backups
  await click('.hb-tabs button:text-is("Backups")');
  ok('gap summary counts',await ev(()=>/Protect or Essential|covered/.test(document.querySelector('.hb-sum h3').textContent)));
  await fill('input[aria-label="Schedule lock date"]','2030-01-10');ok('schedule lock dashed, checks again',await ev(()=>/checks again/.test([...document.querySelectorAll('.hb-lk')][2].textContent)));
  await fill('input[aria-label="Script lock date"]','2020-01-10');ok('script lock done',await ev(()=>document.querySelector('.hb-lk').classList.contains('on')));
  const amb=await ev(()=>document.querySelectorAll('.hb-br.amb').length);
  await click('.hb-br.amb button:text-is("Add a second choice")');await page.fill('#hbBk','A night interior');await page.press('#hbBk','Enter');await w(600);
  ok('second choice from Backups',await ev(n=>document.querySelectorAll('.hb-br.amb').length===n-1,amb));
  await shot('a05-bk');
  // ---------- refresh on the page, then leave and re-enter
  await reload();ok('refresh keeps the tab and the data',await ev(()=>GroveBoard.tool()==='hat'&&/Backups/.test(document.querySelector('.hb-tabs button.on').textContent)||!!document.querySelector('.hb-top'))&&await P(o=>o.core.length===1&&o.sw['1'].w===5));
  await ev(()=>GroveShell.tool('budget'));await w(2500);
  ok('Cap Solver tiers say Gives first (no Skim) in Budget & Books',await ev(()=>!/SKIM/.test(document.body.textContent)));
  await ev(()=>GroveShell.tool('hat'));await w(1500);
  await click('.hb-tabs button:text-is("What we protect")');await click('.hb-tabs button:text-is("What we protect")');ok('tab twice',await ev(()=>!!document.querySelector('.hb-cols')));
  // print
  await click('.hb-top button:text-is("Print")');await w(2500);ok('print preview opens',await ev(()=>!!document.querySelector('.pgx')));
  await shot('a06-print');await page.keyboard.press('Escape');await w(500);
  ok('no page errors',!errs.length);
};
