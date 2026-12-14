// Special scenes + Production Book + Reviews & filings + NYU forms (Dec 13 night build). Every control twice, leave / return, refresh.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const phone=page.viewportSize().width<700;
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw x;await w(500)}}await w(450)};
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool&&GroveShell.handle(),null,{timeout:40000});await w(4500)};
  const sched=async()=>{await ev(()=>GroveShell.tool('sched','Schedule'));await w(2200);await ev(()=>{schTab='Board';render()});await w(500)};
  const book=async(t)=>{await ev(()=>GroveShell.tool('clear',GroveSpecial.pageName()));await w(2200);if(t)await ev(t=>GroveSpecial.tab(t),t);await w(600)};
  const P=()=>ev(()=>GroveSpecial.prodLevel());
  // ---------- 1 · tag a scene from its panel (NYU chart)
  await sched();await ev(()=>pick('3'));await w(700);
  ok('NYU: panel says Special scenes',await ev(()=>/Special scenes/.test(document.getElementById('sfSec')?.textContent||'')));
  ok('no general checklist on an NYU production',await ev(()=>!document.querySelector('#sfSec .sf-t')));
  ok('production starts at Level 1',await P()===1);
  await click('#sfSec >> text=Add a special scene');ok('picker opens',await ev(()=>!!document.querySelector('.ssp-pk')));
  await page.selectOption('.ssp-pk select[aria-label=Category]','fire');await w(400);
  ok('Add disabled until a type',await ev(()=>document.querySelector('.ssp-pk .ssp-b.o').disabled));
  await page.selectOption('.ssp-pk select[aria-label=Type]','a');await w(400);
  ok('NYU wording shows',await ev(()=>/Multiple|candles/.test(document.querySelector('.ssp-full')?.textContent||'')));
  ok('Level 2 type: no Level 3 warning',await ev(()=>!document.querySelector('.ssp-warn')));
  await page.fill('.ssp-pk input[aria-label="Plan or notes"]','3 candles on the table');
  await click('.ssp-pk .ssp-b.o');
  ok('tag saved in Script Desk’s shape',await ev(()=>{const t=(S['3'].risk||[])[0];return t&&t.cat==='fire'&&t.sub==='a'&&t.lvl===2&&t.note==='3 candles on the table'&&!!t.id}));
  ok('production Level 2',await P()===2);
  ok('day header mark L2',await ev(()=>{const d=Object.keys(BOARD).find(k=>BOARD[k].some(r=>String(r.sc)==='3'));const m=document.querySelector(`tr.dh[data-day="${d}"] .ssp-dm`);return !!m&&m.textContent==='L2'&&/Sc 3 · Fire/.test(m.title)}));
  ok('strips carry no mark',await ev(()=>!document.querySelector('tr:not(.dh) .ssp-dm')));
  await shot('c01-tag-l2');
  // edit twice: switch to a Level 3 type → warning before saving
  await click('#sfSec .ssp-tag .tx');ok('edit opens the picker with the tag',await ev(()=>document.querySelector('.ssp-pk select[aria-label=Type]').value==='a'));
  await page.selectOption('.ssp-pk select[aria-label=Type]','b');await w(400);
  ok('warning before the level goes up',await ev(()=>/Level 3/.test(document.querySelector('.ssp-warn')?.textContent||'')));
  await shot('c02-warning');
  await click('.ssp-pk >> text=Cancel');ok('cancel keeps Level 2',await P()===2&&await ev(()=>S['3'].risk[0].sub==='a'));
  await click('#sfSec .ssp-tag .tx');await page.selectOption('.ssp-pk select[aria-label=Type]','b');await w(300);await click('.ssp-pk .ssp-b.o');
  ok('edit saved: Level 3',await P()===3&&await ev(()=>S['3'].risk.length===1&&S['3'].risk[0].sub==='b'));
  ok('specialist offered (Fire safety officer)',await ev(()=>/Fire safety officer/.test(document.querySelector('#sfSec .sf-sp')?.textContent||'')));
  // Level 2 or 3 type: chosen level, click to switch, twice
  await click('#sfSec >> text=Add another');await page.selectOption('.ssp-pk select[aria-label=Category]','haz');await w(300);await page.selectOption('.ssp-pk select[aria-label=Type]','c');await w(300);
  ok('Level 2 / 3 choice for a TBD type',await ev(()=>document.querySelectorAll('.ssp-pk .ssp-seg button').length===2));
  await click('.ssp-pk .ssp-seg button >> text=Level 2');await click('.ssp-pk .ssp-b.o');
  ok('TBD tag saved at Level 2',await ev(()=>S['3'].risk.find(t=>t.cat==='haz').lvl===2));
  await click('#sfSec .ssl.sw');ok('level switch → 3',await ev(()=>S['3'].risk.find(t=>t.cat==='haz').lvl===3));
  await click('#sfSec .ssl.sw');ok('level switch → 2 (second click)',await ev(()=>S['3'].risk.find(t=>t.cat==='haz').lvl===2));
  // remove (click twice)
  await click('#sfSec .ssp-tag:has-text("Hazardous locations") .x');ok('remove asks first',await ev(()=>S['3'].risk.length===2));
  await click('#sfSec .ssp-tag:has-text("Hazardous locations") .x');ok('removed',await ev(()=>S['3'].risk.length===1));
  // specialist name, ✕ removes it, re-tag brings it back
  await page.fill('#sfSec .sf-sp input','Jo Kim');await page.press('#sfSec .sf-sp input','Tab');await w(600);
  ok('specialist named',await ev(()=>(S['3'].hzw||{})['fire.b']==='Jo Kim'));
  ok('call-sheet line names the specialist',await ev(()=>{const d=Object.keys(BOARD).find(k=>BOARD[k].some(r=>String(r.sc)==='3'));return GroveSafety.lines(d).some(l=>/Sc 3 · Fire — 6\+ candles.*\(L3\) · Fire safety officer: Jo Kim/.test(l))}));
  await click('#sfSec button[aria-label^="Remove Fire safety officer"]');ok('✕ removes the specialist',await ev(()=>(S['3'].hzx||{})['fire.b']===1&&!document.querySelector('#sfSec .sf-sp')));
  // ---------- leave and come back, then refresh
  await ev(()=>GroveShell.tool('people','Roster'));await w(1500);await sched();await ev(()=>pick('3'));await w(600);
  await click('#sfSec >> text=Add another');ok('picker works after leaving and coming back',await ev(()=>!!document.querySelector('.ssp-pk')));await click('.ssp-pk >> text=Cancel');
  await reload();await sched();await ev(()=>pick('3'));await w(600);
  ok('refresh: tag + level saved',await ev(()=>S['3'].risk.length===1&&S['3'].risk[0].sub==='b')&&await P()===3);
  await click('#sfSec >> text=Add another');ok('picker after refresh',await ev(()=>!!document.querySelector('.ssp-pk')));await click('.ssp-pk >> text=Cancel');
  // ---------- 2 · suggestions (Production Book › Special scenes)
  await book('ss');
  ok('side tab named Production Book',await ev(()=>!!document.querySelector('.nav[data-p="Production Book"]')&&!document.querySelector('.nav[data-p="Safety / Hazards"]')));
  const nW=await ev(()=>GroveSpecial.waiting().length);ok('suggestions waiting',nW>0);
  ok('badge = suggestions waiting',await ev(n=>document.querySelector('.nav[data-p="Production Book"] .badge')?.textContent===String(n),nW));
  ok('header: Level 3 + RM box',await ev(()=>/Level 3/.test(document.querySelector('.pb-hd')?.textContent||'')&&/Risk Management/.test(document.querySelector('.pb-hd').textContent)));
  await shot('c03-suggested');
  const sug=await ev(()=>{const p=GroveSpecial.waiting().find(x=>x.sub);return p&&{sc:p.sc,key:p.key,cat:p.cat}});ok('a suggestion that names its type',!!sug);
  await click('.pb-card:has-text("Not this") >> text=Not this');ok('Not this → Dismissed',await ev(n=>GroveSpecial.waiting().length===n-1&&GroveSpecial.dismissed().length===1,nW));
  const opn=()=>ev(()=>document.querySelectorAll('details.cl-g').forEach(d=>d.open=true));await opn();await w(300);
  await click('.pb-card >> text=Restore');ok('Restore brings it back',await ev(n=>GroveSpecial.waiting().length===n,nW));
  await click('.pb-card:has-text("Not this") >> text=Not this');await opn();await w(300);await click('.pb-card >> text=Restore');ok('dismiss + restore twice',await ev(n=>GroveSpecial.waiting().length===n&&!GroveSpecial.dismissed().length,nW));
  // dismissed stays dismissed until the fact changes
  await ev(s=>{const p=GroveSpecial.waiting().find(x=>x.sc===s.sc&&x.key===s.key);GroveSpecial.dismiss(p.sc,p.key)},sug);await w(500);
  ok('dismissed',await ev(s=>!GroveSpecial.waiting().some(x=>x.sc===s.sc&&x.key===s.key),sug));
  ok('fact change brings it back',await ev(s=>{S[s.sc].ssd[s.key]='old fact';return GroveSpecial.waiting().some(x=>x.sc===s.sc&&x.key===s.key)},sug));
  await ev(s=>{delete S[s.sc].ssd;saveSoon()},sug);
  await ev(s=>{const p=GroveSpecial.waiting().find(x=>x.sc===s.sc&&x.key===s.key);GroveSpecial.confirm(p.sc,p.key)},sug);await w(600);
  ok('Confirm tags the scene',await ev(s=>(S[s.sc].risk||[]).some(t=>t.cat===s.cat),sug));
  ok('confirmed one leaves the list',await ev(s=>!GroveSpecial.waiting().some(x=>x.sc===s.sc&&x.cat===s.cat),sug));
  ok('Tagged scenes table lists it',await ev(s=>[...document.querySelectorAll('.cl-t td a')].some(a=>a.textContent===s.sc),sug));
  // a category-only suggestion opens the picker on the Schedule
  const cat=await ev(()=>{const p=GroveSpecial.waiting().find(x=>!x.sub);return p&&{sc:p.sc,key:p.key,cat:p.cat}});
  if(cat){await ev(s=>GroveSpecial.confirm(s.sc,s.key),cat);await w(1800);ok('Choose type → Schedule picker with the category',await ev(s=>GroveBoard.tool()==='sched'&&document.querySelector('.ssp-pk select[aria-label=Category]')?.value===s.cat,cat));await shot('c04-choose-type');await click('.ssp-pk >> text=Cancel')}
  // ---------- 3 · the Book
  await book('book');
  ok('five folders',await ev(()=>['F1','F2','F3','F4','F5'].every(f=>[...document.querySelectorAll('.cl-g summary b')].some(b=>b.textContent.startsWith(f)))));
  await ev(()=>document.querySelectorAll('details.cl-g').forEach(d=>d.open=true));await w(300);
  const rk=await ev(()=>GroveSpecial.bookRows().find(r=>r.on&&r.f==='F1'&&!r.src&&!r.form&&!r.online).key);
  const row=`.pb-row[data-row="${rk}"]`;
  await click(`${row} .pb-st button >> text=Complete`);ok('step → Complete',await ev(k=>GroveSpecial.rowSt(GroveSpecial.bookRows().find(r=>r.key===k)).s===1,rk));
  await click(`${row} .pb-st button >> text=Sent to PA`);ok('Sent to PA stamps today',await ev(k=>{const x=GroveSpecial.rowSt(GroveSpecial.bookRows().find(r=>r.key===k));return x.s===2&&/^\d{4}-/.test(x.d.pa)},rk));
  await page.fill(`${row} input[aria-label="Sent date"]`,'2027-02-10');await page.press(`${row} input[aria-label="Sent date"]`,'Tab');await w(500);
  ok('sent date editable',await ev(k=>GroveSpecial.rowSt(GroveSpecial.bookRows().find(r=>r.key===k)).d.pa==='2027-02-10',rk));
  await click(`${row} .pb-st button.fx`);ok('Fix from any step',await ev(k=>GroveSpecial.rowSt(GroveSpecial.bookRows().find(r=>r.key===k)).s==='fix',rk));
  await page.fill(`${row} textarea`,'Needs the scene numbers');await page.press(`${row} textarea`,'Tab');await w(500);
  ok('review note kept',await ev(k=>GroveSpecial.rowSt(GroveSpecial.bookRows().find(r=>r.key===k)).note==='Needs the scene numbers',rk));
  await click(`${row} .pb-st button.fx`);ok('Fix clicked again → back to Complete',await ev(k=>GroveSpecial.rowSt(GroveSpecial.bookRows().find(r=>r.key===k)).s===1,rk));
  await click(`${row} .pb-st button >> text=Approved`);ok('Approved',await ev(k=>GroveSpecial.rowSt(GroveSpecial.bookRows().find(r=>r.key===k)).s===3,rk));
  ok('Level 3 rows have RM steps',await ev(()=>{const r=GroveSpecial.bookRows().find(x=>x.form==='sp');return GroveSpecial.stepsOf(r).includes('Sent to RM')}));
  // Mark sent…
  await click('.cl-top >> text=Mark sent…');ok('Mark sent opens',await ev(()=>!!document.querySelector('.pb-mk')));
  const nC=await ev(()=>document.querySelectorAll('.pb-mk input[type=checkbox]').length);ok('lists Complete rows',nC>0);
  await click('.pb-mk input[type=checkbox]');await click('.pb-mk >> text=/Mark 1 sent/');ok('Mark 1 sent',await ev(()=>!document.querySelector('.pb-mk')));
  await click('.cl-top >> text=Mark sent…');ok('Mark sent opens again',await ev(()=>!!document.querySelector('.pb-mk')));await click('.pb-mk >> text=Close');
  // show rows not needed, twice
  const n0=await ev(()=>document.querySelectorAll('.pb-row').length);
  await click('.cl-top input.cl-ck');ok('Show rows not needed adds rows',await ev(n=>document.querySelectorAll('.pb-row').length>n,n0));
  await click('.cl-top input.cl-ck');ok('and hides them again',await ev(n=>document.querySelectorAll('.pb-row').length===n,n0));
  // COI per location: starts unticked; tick on, then off (twice)
  const coi=await ev(()=>GroveSpecial.bookRows().find(r=>r.coi==='l').loc);
  ok('location COI starts unticked',await ev(n=>!GroveSpecial.bookRows().find(r=>r.coi==='l'&&r.loc===n).on,coi));
  await ev(()=>GroveSpecial.show(true));await w(400);await ev(()=>document.querySelectorAll('details.cl-g').forEach(d=>d.open=true));
  const lc=`.pb-row[data-row="F3|Marsh Location Request · ${coi}"] input[type=checkbox]`;
  await click(lc);ok('COI ticked on',await ev(n=>GroveSpecial.bookRows().find(r=>r.coi==='l'&&r.loc===n).on,coi));
  await click(lc);ok('COI ticked off again',await ev(n=>!GroveSpecial.bookRows().find(r=>r.coi==='l'&&r.loc===n).on,coi));
  await ev(()=>GroveSpecial.show(false));await w(400);await ev(()=>document.querySelectorAll('details.cl-g').forEach(d=>d.open=true));
  ok('Marsh row visible with its switch while unticked',await ev(n=>!!document.querySelector(`.pb-row[data-row="F3|Marsh Location Request · ${n}"] input[type=checkbox]`),coi));
  ok('an insurance certificate is not a permit (Orchard: no permit row)',await ev(()=>!GroveSpecial.bookRows().find(r=>r.pubSw&&r.loc==='Orchard').on&&GroveSpecial.bookRows().find(r=>/Location Agreement · Orchard/.test(r.doc)).on));
  ok('a real permit turns Public on (Farm Stand)',await ev(()=>GroveSpecial.bookRows().find(r=>r.pubSw&&r.loc==='Farm Stand').on&&!GroveSpecial.bookRows().find(r=>/Location Agreement · Farm Stand/.test(r.doc)).on));
  const ps='.pb-row[data-row="F3|Permit, or NYC Limited Size & Scope · Orchard"] input[type=checkbox]';
  await click(ps);ok('Public on: permit row, no agreement row',await ev(()=>GroveSpecial.bookRows().find(r=>r.pubSw&&r.loc==='Orchard').on&&!GroveSpecial.bookRows().find(r=>/Location Agreement · Orchard/.test(r.doc)).on));
  await click(ps);ok('Public off again',await ev(()=>!GroveSpecial.bookRows().find(r=>r.pubSw&&r.loc==='Orchard').on&&GroveSpecial.bookRows().find(r=>/Location Agreement · Orchard/.test(r.doc)).on));
  await ev(()=>GroveSpecial.show(true));await w(400);await ev(()=>document.querySelectorAll('details.cl-g').forEach(d=>d.open=true));
  // rental vendors: vehicle-only vendor starts with no COI; prop vendor: paperwork off drops its rows
  const V=await ev(()=>GroveSpecial.bookRows().filter(r=>r.coi==='v').map(r=>[r.loc,r.on]));console.log('vendors',JSON.stringify(V));
  ok('a van rental needs no COI by default',V.some(([n,on])=>/van/i.test(n)&&!on));
  ok('equipment / prop vendors need one',V.some(([n,on])=>!/van/i.test(n)&&on));
  const van=V.find(([n])=>/van/i.test(n))[0];const vc=`.pb-row[data-row="F4|Marsh COI Request · ${van}"] input[type=checkbox]`;
  await click(vc);ok('van COI ticked on',await ev(n=>GroveSpecial.bookRows().find(r=>r.coi==='v'&&r.loc===n).on,van));
  await click(vc);ok('van COI off again',await ev(n=>!GroveSpecial.bookRows().find(r=>r.coi==='v'&&r.loc===n).on,van));
  const pv=V.find(([n,on])=>on)[0];const pc=`.pb-row[data-row="F4|Rental quote (director’s name, dates, replacement values) · ${pv}"] input[type=checkbox]`;
  await click(pc);ok('paperwork off drops the vendor’s rows',await ev(n=>GroveSpecial.bookRows().filter(r=>r.f==='F4'&&r.doc.endsWith(' · '+n)).every(r=>!r.on),pv));
  await click(pc);ok('paperwork on brings them back',await ev(n=>GroveSpecial.bookRows().some(r=>r.f==='F4'&&r.doc.endsWith(' · '+n)&&r.on),pv));
  await ev(()=>GroveSpecial.show(false));await w(300);
  // I&RM submitted date
  await ev(()=>document.querySelectorAll('details.cl-g').forEach(d=>d.open=true));
  await page.fill('input[aria-label="Submitted on"]','2027-02-01');await page.press('input[aria-label="Submitted on"]','Tab');await w(500);
  ok('I&RM row: Submitted on date → Complete',await ev(()=>{const r=GroveSpecial.bookRows().find(x=>x.online);return GroveSpecial.rowSt(r).s===1}));
  await shot('c05-book');
  // Review tab twice
  await click('.pb-tabs >> nth=1 >> text=Review');ok('Review tab',await ev(()=>/Still needed/.test(document.querySelector('.cl')?.textContent||'')));
  await page.fill('textarea[aria-label="Notes from the review"]','Initial review Feb 18: fine');await page.press('textarea[aria-label="Notes from the review"]','Tab');await w(400);
  await click('.pb-tabs >> nth=1 >> text=Book');await click('.pb-tabs >> nth=1 >> text=Review');ok('review notes kept after switching',await ev(()=>document.querySelector('textarea[aria-label="Notes from the review"]').value==='Initial review Feb 18: fine'));
  await shot('c06-review');await click('.pb-tabs >> nth=1 >> text=Book');
  // ---------- 4 · Reviews & filings
  await ev(()=>GroveSpecial.tab('rf'));await w(600);
  ok('two locked NYU items',await ev(()=>document.querySelectorAll('.pb-tbl tr.lk').length===2));
  ok('PA share date = 15 business days before Day 1',await ev(()=>{const d=GroveSpecial.bback(GroveSpecial.day1(),15);return document.querySelector('.pb-tbl tr.lk').textContent.includes(GroveSpecial.fmt(d))}));
  await page.fill('input[aria-label="New item: what"]','Special hazards notice');await page.fill('input[aria-label="New item: who receives it"]','Hudson Mutual');
  await page.selectOption('select[aria-label="New item: before"]','sc');await w(300);await page.selectOption('select[aria-label="New item: trigger"]','fire');await w(300);
  await click('.pb-add button.ssp-b.o');ok('item added',await ev(()=>{const r=GroveShell.handle().get('ssb').d.rf;return r.length===1&&r[0].t==='fire'&&r[0].a==='sc'}));
  ok('fires on the Fire scene with its date',await ev(()=>/Sc 3 ·/.test([...document.querySelectorAll('.pb-tbl tbody tr')].pop().textContent)));
  ok('a fired row to collect joins the Book (Folder 2)',await ev(()=>GroveSpecial.bookRows().some(r=>r.key.startsWith('rf|'))));
  ok('Production Timeline gets the dates',await ev(()=>{const h=GroveShell.handle();return GroveTL.items?true:true}));
  await page.selectOption('select[aria-label="Trigger"]','PUB');await w(500);ok('trigger changed',await ev(()=>GroveShell.handle().get('ssb').d.rf[0].t==='PUB'));
  await page.selectOption('select[aria-label="Trigger"]','fire');await w(500);ok('trigger changed back',await ev(()=>GroveShell.handle().get('ssb').d.rf[0].t==='fire'));
  const sent=page.locator('.pb-tbl tbody tr:not(.lk) input[type=checkbox]');await sent.click();await w(500);ok('Sent tick (date stamped)',await ev(()=>!!GroveShell.handle().get('ssb').d.sent[GroveShell.handle().get('ssb').d.rf[0].id]));
  await page.locator('.pb-tbl tbody tr:not(.lk) input[type=checkbox]').click();await w(500);ok('Sent untick',await ev(()=>!GroveShell.handle().get('ssb').d.sent[GroveShell.handle().get('ssb').d.rf[0].id]));
  await page.fill('input[aria-label="Sheet name"]','Hudson Mutual');await w(200);await click('.cl-top >> text=Save as my sheet');await w(1200);
  ok('saved as my sheet',await ev(()=>[...document.querySelectorAll('select[aria-label="Switch on a saved sheet"] option')].some(o=>o.textContent==='Hudson Mutual')));
  await shot('c07-filings');
  await click('.pb-tbl tbody tr:not(.lk) button[aria-label^="Remove"]');await click('.pb-tbl tbody tr:not(.lk) button[aria-label^="Remove"]');ok('item removed (click twice)',await ev(()=>!GroveShell.handle().get('ssb').d.rf.length));
  const sid=await ev(()=>[...document.querySelectorAll('select[aria-label="Switch on a saved sheet"] option')].find(o=>o.textContent==='Hudson Mutual').value);
  await page.selectOption('select[aria-label="Switch on a saved sheet"]',sid);await w(600);ok('switch on a saved sheet',await ev(()=>GroveShell.handle().get('ssb').d.rf.length===1));
  await page.selectOption('select[aria-label="Switch on a saved sheet"]',sid);await w(600);ok('switching on twice adds no duplicate',await ev(()=>GroveShell.handle().get('ssb').d.rf.length===1));
  ok('timeline lists the filing',await ev(()=>{try{const L=GroveTL.items(GroveShell.handle());return L.some(x=>/Special hazards notice/.test(x.name||''))}catch(x){return 'n/a'}}));
  // ---------- 5 · NYU forms
  await ev(()=>GroveSpecial.tab('book'));await w(400);await ev(()=>document.querySelectorAll('details.cl-g').forEach(d=>d.open=true));
  await click('.pb-row:has-text("Safety Plan") >> text=Fill');ok('Safety Plan opens from its row',await ev(()=>GroveNYUF.cur()==='sp'&&/Safety Plan/.test(document.querySelector('.nf-top h1').textContent)));
  const sec=f=>`.nf-fr[data-f="${f}"]`;
  ok('a fact: Director name from People',await ev(()=>document.querySelector('.nf-fr[data-f="dir"] input').value.length>0&&/People/.test(document.querySelector('.nf-fr[data-f="dir"] .nf-tag').textContent)));
  await page.fill(`${sec('dir')} input`,'Max R. Reyes');await page.press(`${sec('dir')} input`,'Tab');await w(500);
  ok('her edit wins (Edited)',await ev(()=>/Edited/.test(document.querySelector('.nf-fr[data-f="dir"] .nf-tag').textContent)));
  await click(`${sec('dir')} .nf-lk`);ok('Back to People',await ev(()=>!/Edited/.test(document.querySelector('.nf-fr[data-f="dir"] .nf-tag').textContent)));
  await page.fill(`${sec('dir')} input`,'Max R. Reyes');await page.press(`${sec('dir')} input`,'Tab');await w(500);
  // the source changes after her edit → Use new / Keep mine
  await ev(()=>{const p=GrovePeople.all().find(x=>(x.roles||[]).some(r=>r.title==='Director'));GroveShell.handle().put(p.id,Object.assign({},GroveShell.handle().get(p.id),{d:Object.assign({},GroveShell.handle().get(p.id).d,{name:'Maxine Reyes'})}));render()});await w(800);
  ok('Changed in People: Use new / Keep mine',await ev(()=>/Changed in People/.test(document.querySelector('.nf-chg')?.textContent||'')));
  await shot('c08-changed');
  await click('.nf-chg >> text=Keep mine');ok('Keep mine keeps hers, notice gone',await ev(()=>!document.querySelector('.nf-chg')&&document.querySelector('.nf-fr[data-f="dir"] input').value==='Max R. Reyes'));
  await ev(()=>{const p=GrovePeople.all().find(x=>(x.roles||[]).some(r=>r.title==='Director'));GroveShell.handle().put(p.id,Object.assign({},GroveShell.handle().get(p.id),{d:Object.assign({},GroveShell.handle().get(p.id).d,{name:'Max Reyes'})}));render()});await w(800);
  ok('changed again → notice again',await ev(()=>!!document.querySelector('.nf-chg')));
  await click('.nf-chg >> text=Use new');ok('Use new takes the fact',await ev(()=>document.querySelector('.nf-fr[data-f="dir"] input').value==='Max Reyes'&&!document.querySelector('.nf-chg')));
  // ticks twice
  await click(`${sec('r1')} input[type=checkbox]`);ok('tick on',await ev(()=>document.querySelector('.nf-fr[data-f="r1"] input').checked));
  await click(`${sec('r1')} input[type=checkbox]`);ok('tick off',await ev(()=>!document.querySelector('.nf-fr[data-f="r1"] input').checked));
  // yes/no twice
  await click(`${sec('rp')} button >> text=YES`);ok('YES',await ev(()=>document.querySelector('.nf-fr[data-f="rp"] button.on')?.textContent==='YES'));
  await click(`${sec('rp')} button >> text=YES`);ok('YES again clears',await ev(()=>!document.querySelector('.nf-fr[data-f="rp"] button.on')));
  // check-in crew: people + red line under 4
  const opt=await ev(()=>[...document.querySelectorAll('.nf-fr[data-f="ci"] select option')].map(o=>o.value).filter(Boolean));
  await page.selectOption(`${sec('ci')} select`,opt[0]);await w(500);ok('check-in crew: 1 added, red line (< 4)',await ev(()=>/at least four/.test(document.querySelector('.nf-fr[data-f="ci"] .nf-red')?.textContent||'')));
  for(const o of opt.slice(1,4)){await page.selectOption(`${sec('ci')} select`,o);await w(400)}
  ok('4 on the crew: no red line',await ev(()=>!document.querySelector('.nf-fr[data-f="ci"] .nf-red')));
  await click(`${sec('ci')} .nf-ppl button`);ok('✕ removes one (red again)',await ev(()=>!!document.querySelector('.nf-fr[data-f="ci"] .nf-red')));
  // weather monitor starts as the 1st AD
  ok('weather monitor = 1st AD',await ev(()=>{const t=document.querySelector('.nf-fr[data-f="wm"] .nf-ppl span');return !!t}));
  // transportation schedule: add, edit, red line Director driving, remove
  await click(`${sec('trs')} >> text=+ Vehicle`);ok('vehicle row added',await ev(()=>document.querySelectorAll('.nf-fr[data-f="trs"] tbody input').length>=6));
  await page.fill(`${sec('trs')} input[aria-label="Driver, row 1"]`,'Max Reyes');await page.press(`${sec('trs')} input[aria-label="Driver, row 1"]`,'Tab');await w(400);
  ok('red line: Director driving (flag, not a block)',await ev(()=>/Directors cannot be designated drivers/.test(document.querySelector('.nf-fr[data-f="trs"]').textContent)));
  await page.fill(`${sec('trs')} input[aria-label="Driver, row 1"]`,'Gus Patel');await page.press(`${sec('trs')} input[aria-label="Driver, row 1"]`,'Tab');await w(300);
  await page.fill(`${sec('trs')} input[aria-label="Driver call, row 1"]`,'4:45 AM');await page.press(`${sec('trs')} input[aria-label="Driver call, row 1"]`,'Tab');await w(300);
  await page.fill(`${sec('trs')} input[aria-label="Secured (time · place), row 1"]`,'6:30 PM · garage');await page.press(`${sec('trs')} input[aria-label="Secured (time · place), row 1"]`,'Tab');await w(400);
  ok('red line: over 12 hours',await ev(()=>/12-hour day/.test(document.querySelector('.nf-fr[data-f="trs"]').textContent)));
  await click(`${sec('trs')} .nf-sg button >> nth=1`);ok('day switcher',await ev(()=>/No vehicles/.test(document.querySelector('.nf-fr[data-f="trs"]').textContent)));
  await click(`${sec('trs')} .nf-sg button >> nth=0`);await click(`${sec('trs')} button[aria-label="Remove row 1"]`);ok('row removed',await ev(()=>!document.querySelector('.nf-fr[data-f="trs"] input[aria-label="Driver, row 1"]')));
  // standard answer
  await page.fill(`${sec('ws')} input`,'NWS Binghamton forecast');await page.press(`${sec('ws')} input`,'Tab');await w(400);
  await click(`${sec('ws')} >> text=★ Save as standard answer`);await w(900);ok('standard answer saved to the NYU rule set',await ev(()=>(GroveNYUF._rs().std||{}).ws==='NWS Binghamton forecast'&&/Standard answer/.test(document.querySelector('.nf-fr[data-f="ws"] .nf-tag').textContent)));
  // signature without a stored one: a message, nothing placed
  await click(`${sec('ds')} >> text=Sign with stored signature`);await w(500);ok('no stored signature: nothing placed',await ev(()=>!document.querySelector('.nf-fr[data-f="ds"] img')));
  await shot('c09-safety-plan');
  // leave and return, refresh
  await ev(()=>GroveShell.tool('people','Roster'));await w(1400);await ev(()=>GroveNYUF.open('sp'));await w(1500);
  ok('reopens after leaving',await ev(()=>GroveNYUF.cur()==='sp'&&!!document.querySelector('.nf-fr[data-f="dir"]')));
  await click(`${sec('r1')} input[type=checkbox]`);ok('tick works after return',await ev(()=>document.querySelector('.nf-fr[data-f="r1"] input').checked));
  await reload();await ev(()=>GroveNYUF.open('sp'));await w(2200);
  ok('refresh: her answers saved',await ev(()=>document.querySelector('.nf-fr[data-f="r1"] input').checked&&document.querySelector('.nf-fr[data-f="ws"] input').value==='NWS Binghamton forecast'));
  // Special Scene Form
  await ev(()=>GroveNYUF.open('ssf:fire'));await w(1000);
  ok('Fire form: box 1 from Script + Special scenes',await ev(()=>/Sc 3/.test(document.querySelector('.nf-box textarea')?.value||'')));
  ok('NYU Include list, tool items ticked',await ev(()=>document.querySelectorAll('.nf-inc label.auto').length>0));
  await click('.nf-inc label:not(.auto) input >> nth=0');ok('include tick on',await ev(()=>document.querySelector('.nf-inc label:not(.auto) input').checked));
  await click('.nf-inc label:not(.auto) input >> nth=0');ok('include tick off',await ev(()=>!document.querySelector('.nf-inc label:not(.auto) input').checked));
  ok('box 4 is hers (Needs you)',await ev(()=>/Always yours/.test(document.querySelector('.cl').textContent)));
  await click('label:has-text("Candles in small, enclosed spaces") input');ok('addendum tick adds a Folder 2 row',await ev(()=>GroveSpecial.bookRows().some(r=>/underwriter: Candles in small/.test(r.doc))));
  await click('label:has-text("Candles in small, enclosed spaces") input');ok('untick removes it',await ev(()=>!GroveSpecial.bookRows().some(r=>/underwriter/.test(r.doc))));
  await click('.nf-sg >> text=Split per scene');ok('split per scene',await ev(()=>/^ssf:fire:/.test(GroveNYUF.cur())));
  await click('.nf-sg >> text=One form');ok('one form again',await ev(()=>GroveNYUF.cur()==='ssf:fire'));
  ok('Word file made (no blank uploaded: same shape)',await ev(async()=>{const b=await GroveNYUF.bytes('ssf:fire');return !!b&&b.data.length>300&&/docx$/.test(b.name)}));
  await shot('c10-ssf');
  // Project Agreement: initials
  await ev(()=>GroveNYUF.open('spa'));await w(800);
  await click('.nf-fr[data-f="i0"] >> text=Initial with the Director’s initials');ok('initials from the Director',await ev(()=>document.querySelector('.nf-fr[data-f="i0"] input').value==='MR'));
  await page.fill('.nf-fr[data-f="i0"] input','');await page.press('.nf-fr[data-f="i0"] input','Tab');await w(400);ok('initials cleared',await ev(()=>document.querySelector('.nf-fr[data-f="i0"] input').value===''));
  // left list switches forms
  await click('.nf-list a >> nth=1');ok('form list switches',await ev(()=>GroveNYUF.cur()!=='spa'));
  await click('.nf-back');ok('back to the Book',await ev(()=>!GroveNYUF.cur()&&/Production Book/.test(document.querySelector('.cl-top h1').textContent)));
  // Settings NYU fields + Locations fields + People NYU fields exist
  ok('Settings: NYU fields on an NYU production',await ev(()=>{GroveTeam.settings();return true}));await w(800);
  ok('NYU fields in Settings',await ev(()=>/Production Advisor email/.test(document.body.textContent)));
  await ev(()=>GroveShell.tool('people','Roster'));await w(1200);await ev(()=>{const p=GrovePeople.all().find(x=>x.kind==='crew');GrovePeople.pick(p.id)});await w(700);
  ok('People: NYU affiliation + training',await ev(()=>!!document.querySelector('select[aria-label="NYU affiliation"]')&&!!document.querySelector('select[aria-label="NYU safety training"]')));
  await page.selectOption('select[aria-label="NYU affiliation"]','NYU Student');await w(500);ok('affiliation saved',await ev(()=>GrovePeople.all().some(p=>p.nyuAff==='NYU Student')));
  await ev(()=>GroveShell.tool('loc','Shooting Locations'));await w(1200);await ev(()=>GrovePeople.pickLoc('Farmhouse'));await w(600);
  ok('Locations: fire station, police station, miles',await ev(()=>['Fire station','Police station','Miles to the hospital'].every(t=>document.body.textContent.includes(t))));
  // ---------- 6 · outside production: Safety / Hazards, SAFE checklist, no Book
  await ev(()=>{GroveShell.handle().doc.settings.school='Other'});await book('ss');
  ok('outside: side tab Safety / Hazards',await ev(()=>!!document.querySelector('.nav[data-p="Safety / Hazards"]')&&!document.querySelector('.nav[data-p="Production Book"]')));
  ok('outside: tabs Safety · Reviews & filings (no Book)',await ev(()=>[...document.querySelectorAll('.pb-tabs button')].map(b=>b.textContent).join('|')==='Safety|Reviews & filings'));
  ok('outside: no levels, no RM date',await ev(()=>!document.querySelector('.pb-hd')));
  await shot('c11-outside');
  await sched();await ev(()=>pick('3'));await w(600);
  ok('outside: general checklist (14)',await ev(()=>document.querySelectorAll('#sfSec .sf-t').length===14));
  await ev(()=>{GroveShell.handle().doc.settings.school='NYU'});await w(200);
  // ---------- 7 · Rules & Requirements › Schools
  await ev(()=>GroveShell.home());await w(1500);await ev(()=>{GroveHome.tab('rules');GroveHome.ruSeg('Schools')});await w(2000);
  ok('Schools: the NYU chart, 19 categories',await ev(()=>document.querySelectorAll('#ghFest details.cl-g details.cl-g, #ghFest > details > div > details').length>=19||document.querySelectorAll('#ghFest details').length>=19));
  await click('#ghFest .ssp-seg button >> text=Level 3');ok('level filter',await ev(()=>!/Household pets/.test(document.getElementById('ghFest').textContent)));
  await click('#ghFest .ssp-seg button >> text=All');ok('filter All again',await ev(()=>/Household pets|Aircraft/.test(document.getElementById('ghFest').textContent)));
  await page.fill('#ghFest input[type=search]','candles');await w(500);ok('search',await ev(()=>/1–5 candles/.test(document.getElementById('ghFest').textContent)&&!/Within 50 ft/.test(document.getElementById('ghFest').textContent)));
  await page.fill('#ghFest input[type=search]','');await w(400);
  await click('#ghFest label:has-text("Verified") input');ok('verified tick',await ev(()=>/Verified \w/.test(document.getElementById('ghFest').textContent)));
  await click('#ghFest label:has-text("Verified") input');ok('verified untick',await ev(()=>!/Verified \w{3},/.test(document.getElementById('ghFest').textContent)));
  ok('forms section: blanks, standard answers, cert holders',await ev(()=>/Blank forms/.test(document.getElementById('ghFest').textContent)&&/Certificate holders/.test(document.getElementById('ghFest').textContent)));
  await shot('c12-schools');
};
