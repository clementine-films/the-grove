// Post Schedule (Dec 11): every control twice, leave the tool and come back, refresh. Sample "Orchard Hours".
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw x;await w(500)}}await w(450)};
  const fill=async(sel,v,n)=>{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded();await l.fill(String(v));await l.press('Tab');await w(500)};
  const R=()=>ev(()=>GrovePost.rec());
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()==='postsch'&&document.querySelector('.ps'),null,{timeout:40000});await w(2500)};
  const away=async(p)=>{await ev(()=>GroveShell.tool('sched'));await w(900);await ev(p=>GroveShell.tool('postsch',p),p);await w(1200)};
  await ev(()=>GroveShell.tool('postsch'));await w(2000);
  ok('opens on Timeline',await ev(()=>page==='Timeline'&&!!document.querySelector('.ps-gr')));
  ok('holidays: Christmas, NYE, Thanksgiving 2026',await ev(()=>GrovePost._holiday('2026-12-25')&&GrovePost._holiday('2026-12-31')&&GrovePost._holiday('2026-11-26')&&!GrovePost._holiday('2026-12-22')));
  // zoom twice each
  for(const z of ['Week','Week','Month','Month']){await click(`.ps-seg button:text-is("${z}")`);ok('zoom '+z,await ev(z=>document.querySelector('.ps-seg button.on').textContent===z,z))}
  // fold a lane twice
  await click('.ps-lt:has-text("Sound")');ok('Sound folded',await ev(()=>![...document.querySelectorAll('.ps-gr .gn b')].some(b=>b.textContent==='Dialogue edit')));
  await click('.ps-lt:has-text("Sound")');ok('Sound open again',await ev(()=>[...document.querySelectorAll('.ps-gr .gn b')].some(b=>b.textContent==='Dialogue edit')));
  // open a step, set days, twice
  await click('.ps-gr:has-text("Color grade")');ok('panel open',await ev(()=>!!document.querySelector('.ps-pn')));
  await fill('.ps-pn label:has-text("Working days") input',7);ok('days 7',(await R()).steps.find(s=>s.n==='Color grade').days===7);
  await fill('.ps-pn label:has-text("Working days") input',6);ok('days 6',(await R()).steps.find(s=>s.n==='Color grade').days===6);
  const fm0=await ev(()=>{const P=GrovePost.plan();const s=GrovePost.rec().steps.find(x=>x.n==='Final master');return P.out.get(s.id).es});
  await fill('.ps-pn label:has-text("Working days") input',45);const fm1=await ev(()=>{const P=GrovePost.plan();const s=GrovePost.rec().steps.find(x=>x.n==='Final master');return P.out.get(s.id).es});
  ok(`longer color grade pushes the final master (${fm0} → ${fm1})`,fm1>fm0);
  await click('.ps-pn label:has-text("Runs over weekends") input');ok('weekends on',(await R()).steps.find(s=>s.n==='Color grade').wk===true);
  await click('.ps-pn label:has-text("Runs over weekends") input');ok('weekends off',(await R()).steps.find(s=>s.n==='Color grade').wk===false);
  await click('.ps-pn .ps-x[aria-label="Close"]');ok('panel closed',await ev(()=>!document.querySelector('.ps-pn')));
  await click('.ps-gr:has-text("Color grade")');await click('.ps-gr:has-text("Color grade")');ok('row click twice toggles',await ev(()=>!document.querySelector('.ps-pn')));
  // drag a bar: fixed start; counted shown; back to counted
  const bar='.ps-gr:has-text("Score") .ps-bar';await page.locator(bar).scrollIntoViewIfNeeded();const b=await page.locator(bar).boundingBox();
  await page.mouse.move(b.x+5,b.y+5);await page.mouse.down();await page.mouse.move(b.x+40,b.y+5,{steps:8});await page.mouse.move(b.x+65,b.y+5,{steps:6});await page.mouse.up();await w(900);
  const sc=(await R()).steps.find(s=>s.n==='Score');ok('dragged Score has a fixed start',!!sc.fix);ok('counted shows',await ev(()=>/Counted/.test(document.querySelector('.ps-gr.on').textContent)||!!document.querySelector('.ps-pn .ps-note')));
  await shot('70-drag');
  await page.locator(bar).scrollIntoViewIfNeeded();const b2=await page.locator(bar).boundingBox();await page.mouse.move(b2.x+5,b2.y+5);await page.mouse.down();await page.mouse.move(b2.x+40,b2.y+5,{steps:8});await page.mouse.up();await w(900);
  const sc2=(await R()).steps.find(s=>s.n==='Score');ok('second drag moves it again',sc2.fix>sc.fix);
  await click('.ps-pn button:text-is("Back to counted")');ok('back to counted',!(await R()).steps.find(s=>s.n==='Score').fix);
  // final screening + spare
  await fill('.ps-top .ps-fx:has-text("Final screening") input','2027-03-01');ok('short when screening is early',await ev(()=>!!document.querySelector('.ps-sp.bad')));
  await fill('.ps-top .ps-fx:has-text("Final screening") input','2027-06-01');ok('to spare when later',await ev(()=>!!document.querySelector('.ps-sp.ok')));
  // add / delete a step (delete asks twice)
  await click('.ps-add:text-is("+ Step")');ok('step added + panel',await ev(()=>!!document.querySelector('.ps-pn')&&GrovePost.rec().steps.some(s=>s.n==='New step')));
  await fill('.ps-pn label:has-text("Name") input','Archive');ok('renamed',(await R()).steps.some(s=>s.n==='Archive'));
  await click('.ps-pn button:text-is("Delete step")');ok('asks first',(await R()).steps.some(s=>s.n==='Archive'));await click('.ps-pn button:has-text("Click again")');ok('deleted',!(await R()).steps.some(s=>s.n==='Archive'));
  // picture lock: mark, unlock with Are you sure + What's affected, lock again
  await click('.ps-lkc button:text-is("Mark locked")');ok('locked',(await R()).lock.on===true);
  await click('.ps-lkc button:text-is("Unlock")');ok('asks first',await ev(()=>!!document.querySelector('.ps-lkc.ask')&&/What's affected/.test(document.querySelector('.ps-lkc.ask').textContent)));
  await click('.ps-lkc button:text-is("Keep locked")');ok('kept',(await R()).lock.on===true);
  await click('.ps-lkc button:text-is("Unlock")');await click('.ps-lkc button:text-is("Unlock")');ok('unlocked',(await R()).lock.on===false&&!!(await R()).lock.was);
  ok('warning bar on Timeline',await ev(()=>!!document.querySelector('.ps-warn')));
  for(const p of ['Hand-off','Cuts','Finishing']){await ev(p=>go(p),p);await w(600);ok('warning bar on '+p,await ev(()=>!!document.querySelector('.ps-warn')))}
  await click('.ps-warn button:text-is("What\'s affected")');ok("what's affected opens",await ev(()=>!!document.querySelector('.ps-aff')));await click('.ps-warn button:text-is("What\'s affected")');ok('and closes',await ev(()=>!document.querySelector('.ps-aff')));
  await click('.ps-warn button:text-is("Lock again")');ok('locked again, bar gone',(await R()).lock.on&&await ev(()=>!document.querySelector('.ps-warn')));
  await shot('71-finishing-locked');
  // ---------- Hand-off
  await ev(()=>go('Hand-off'));await w(800);
  await click('.ps-add:text-is("+ Drive")');ok('third drive',(await R()).drives.length===3&&(await R()).drives[2].k==='d3');
  await fill('.ps-card:has-text("Drives") tbody tr >> nth=2 >> input >> nth=0','Drive C · Off-site');ok('named',(await R()).drives[2].n==='Drive C · Off-site');
  ok('Cards table has a Drive C column',await ev(()=>[...document.querySelectorAll('.ps-card th')].some(t=>/Drive C/.test(t.textContent))));
  await fill('.ps-cpy input',3);ok('copies 3',(await R()).copies===3);ok('cards short of 3 flagged',await ev(()=>document.querySelectorAll('.ps-low').length>0));
  const cb='.ps-card:has-text("Cards") tbody tr >> nth=0 >> input.ps-cb >> nth=2';
  await click(cb);ok('card on Drive C (writes the Camera Report)',await ev(()=>{const L=GroveOnset.cardsAll();return L.some(c=>c.x&&c.x.d3)}));
  await click(cb);ok('and off',await ev(()=>!GroveOnset.cardsAll().some(c=>c.x&&c.x.d3)));
  await click('.ps-btn:text-is("Check drives")');ok('check drives stamps today',await ev(()=>{const t=new Date();const p=n=>String(n).padStart(2,'0');const i=`${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}`;return GrovePost.rec().drives.every(d=>d.chk===i)}));
  await click('.ps-card:has-text("Drives") tbody tr >> nth=2 >> button.ps-x');await click('.ps-card:has-text("Drives") tbody tr >> nth=2 >> button.ps-x');ok('drive deleted after two clicks',(await R()).drives.length===2);
  await fill('.ps-specs label:has-text("Color space") input','Rec. 709');ok('spec typed',(await R()).specs.col==='Rec. 709');
  ok('aspect ratio filled from settings',await ev(()=>/1\.85/.test(document.querySelector('.ps-specs label:nth-child(4) input').value)));
  const rxc='.ps-card:has-text("Editor receives") tbody tr >> nth=2 >> input';await click(rxc);ok('sent tick',!!(await R()).rx.cont);await click(rxc);ok('sent off',!(await R()).rx.cont);
  await ev(()=>GroveShell.tool('onset','Camera Reports'));await w(1500);ok('Camera Reports shows the named drives',await ev(()=>[...document.querySelectorAll('th')].some(t=>/Drive A · Master/.test(t.textContent))));
  await ev(()=>GroveShell.tool('postsch','Hand-off'));await w(1200);
  // ---------- Cuts
  await ev(()=>go('Cuts'));await w(800);
  await click('.ps-add:text-is("+ Cut")');ok('asks to bring over open notes',await ev(()=>!!document.querySelector('.ps-ask')));
  await click('.ps-ask button:text-is("Bring them over")');const C=await ev(()=>GroveBoard.handle().all('pcut').length);ok('second cut made',C===2);
  ok('open notes came over',await ev(()=>{const L=GroveBoard.handle().all('pcut').map(r=>r.d);const n=L.find(c=>c.n!=='Assembly');return n&&n.notes.length===2&&n.notes.every(x=>x.from==='Assembly')}));
  await click('.ps-add:text-is("+ Cut")');await click('.ps-ask button:text-is("Start empty")');ok('third cut empty',await ev(()=>GroveBoard.handle().all('pcut').some(r=>r.d.n==='Cut 3'&&!r.d.notes.length)));
  await fill('#psTc','3:05');await page.locator('#psNt').fill('Hold on her face longer.');await page.locator('#psNt').press('Enter');await w(600);
  ok('note added with time',await ev(()=>GroveBoard.handle().all('pcut').some(r=>(r.d.notes||[]).some(n=>n.tc===185&&n.t==='Hold on her face longer.'))));
  await page.locator('#psNt').fill('Overall it plays.');await click('.ps-nadd button:text-is("Add")');ok('general note',await ev(()=>GroveBoard.handle().all('pcut').some(r=>(r.d.notes||[]).some(n=>n.tc==null&&n.t==='Overall it plays.'))));
  await fill('#psTc','abc');await page.locator('#psNt').fill('x');await click('.ps-nadd button:text-is("Add")');ok('bad time refused',await ev(()=>!GroveBoard.handle().all('pcut').some(r=>(r.d.notes||[]).some(n=>n.t==='x'))));await page.locator('#psTc').fill('');await page.locator('#psNt').fill('');
  await click('.ps-nr >> nth=0 >> button:text-is("Edit")');await page.locator('.ps-nr .nt input').fill('Hold on her face a beat longer.');await page.locator('.ps-nr .nt input').press('Tab');await w(600);ok('own note edited',await ev(()=>GroveBoard.handle().all('pcut').some(r=>(r.d.notes||[]).some(n=>n.t==='Hold on her face a beat longer.'))));
  await click('.ps-nr >> nth=0 >> .ps-ck input');ok('addressed',await ev(()=>GroveBoard.handle().all('pcut').some(r=>(r.d.notes||[]).some(n=>n.ad&&n.t==='Hold on her face a beat longer.'))));
  await fill('.ps-nr >> nth=0 >> .rsi','Done in Cut 3.');ok('response',await ev(()=>GroveBoard.handle().all('pcut').some(r=>(r.d.notes||[]).some(n=>n.rs==='Done in Cut 3.'))));
  for(const v of ['By time in the cut','By time in the cut','By person','By person']){await click(`.ps-nb button:text-is("${v}")`);ok('view '+v,await ev(v=>document.querySelector('.ps-nb .ps-seg button.on').textContent===v,v))}
  await click('.ps-nb button:has-text("Open ·")');ok('open only hides addressed',await ev(()=>![...document.querySelectorAll('.ps-nr')].some(r=>r.classList.contains('ad'))));await click('.ps-nb button:has-text("All ·")');
  await fill('.ps-cf label:has-text("Runtime") input','16:40');ok('runtime',await ev(()=>GroveBoard.handle().all('pcut').some(r=>r.d.rt===1000)));ok('over target flagged',await ev(()=>!!document.querySelector('.ps-note.bad')));
  await fill('.ps-cf label:has-text("Link") input','vimeo.com/x');ok('link + Open',await ev(()=>!!document.querySelector('.ps-lk a')));
  await shot('72-cut');
  // screening + form
  await click('.ps-add:text-is("+ Screening")');ok('screening made with six questions',await ev(()=>GroveBoard.handle().all('pscr').some(r=>r.d.q.length===6)));
  await fill('.ps-cf label:has-text("Time") input','7pm');ok('time 7 PM',await ev(()=>GroveBoard.handle().all('pscr').some(r=>r.d.time===1140)));
  await page.locator('.ps-in.add').fill('Prof. Okafor');await page.locator('.ps-in.add').press('Enter');await page.locator('.ps-in.add').press('Tab');await w(600);ok('person added (outside People)',await ev(()=>GroveBoard.handle().all('pscr').some(r=>r.d.ppl.some(p=>p.n==='Prof. Okafor'))));
  const came='.ps-pr:has-text("Prof. Okafor") label:has-text("Came") input';await click(came);ok('came',await ev(()=>GroveBoard.handle().all('pscr').some(r=>r.d.ppl.some(p=>p.came))));
  await click('.ps-pr:has-text("Prof. Okafor") summary');await fill('.ps-ans textarea','The barn.');ok('answer typed',await ev(()=>GroveBoard.handle().all('pscr').some(r=>r.d.ppl.some(p=>Object.values(p.ans||{}).includes('The barn.')))));
  for(const v of ['Required','Required','Optional','Optional']){await click(`.ps-fw .ps-seg button:text-is("${v}")`);ok('name '+v,await ev(v=>document.querySelector('.ps-fw .ps-seg button.on').textContent===v,v))}
  await click('.ps-add:text-is("+ Question")');ok('question added',await ev(()=>GroveBoard.handle().all('pscr').some(r=>r.d.q.length===7)));
  await click('.ps-fq >> nth=6 >> button[aria-label="Move up"]');ok('moved up',await ev(()=>GroveBoard.handle().all('pscr').some(r=>r.d.q.length===7&&r.d.q[5].t==='New question')));
  await click('.ps-fq >> nth=5 >> button[aria-label="Delete question"]');ok('question deleted',await ev(()=>GroveBoard.handle().all('pscr').some(r=>r.d.q.length===6&&!r.d.q.some(q=>q.t==='New question'))));
  ok('form prints',await ev(()=>{const id=GroveBoard.handle().all('pscr').find(r=>r.d.q.length===6).id;const s=GrovePost._src('form',id);return /Name \(optional\)/.test(s.h)&&s.h.includes('Whose story')}));
  await shot('73-screening');
  // ---------- Finishing
  await ev(()=>go('Finishing'));await w(800);
  await click('.ps-add:text-is("+ Request a pickup")');const n0=await ev(()=>GroveBoard.handle().all('ppu').length);ok('pickup requested',n0===3);
  const row='.ps-fold:has-text("Pickups") tbody tr:not(.ps-dg) >> nth=-1';
  await fill(row+' >> input >> nth=0','Insert · the ledger');
  await page.locator(row+' >> input[placeholder="+ Who"]').fill('Ana Ruiz');await page.locator(row+' >> input[placeholder="+ Who"]').press('Tab');await w(600);
  ok('outside person added',await ev(()=>GroveBoard.handle().all('ppu').some(r=>(r.d.who||[]).some(w=>w.n==='Ana Ruiz'&&!w.pid))));
  await fill(row+' >> input[type="date"]','2027-01-25');
  const stSel=page.locator('.ps-fold tbody tr:has-text("Ana Ruiz") select');await stSel.selectOption('1');await w(500);ok('approved (owner)',await ev(()=>GroveBoard.handle().all('ppu').some(r=>r.d.st===1&&(r.d.who||[]).some(w=>w.n==='Ana Ruiz'))));
  await page.locator('.ps-fold tbody tr:has-text("Ana Ruiz") select').selectOption('2');await w(500);ok('scheduled',await ev(()=>GroveBoard.handle().all('ppu').some(r=>r.d.st===2&&(r.d.who||[]).some(w=>w.n==='Ana Ruiz'))));
  await fill('.ps-fold tbody tr:has-text("Ana Ruiz") input[aria-label="Location"]','Farm Stand');
  ok('one date, two locations: split choice',await ev(()=>!!document.querySelector('.ps-dg .ps-seg')));
  await click('.ps-dg button:text-is("One per location")');ok('two call sheet buttons',await ev(()=>document.querySelectorAll('.ps-dg button[onclick*="GrovePost.cs("]').length===2));
  await click('.ps-dg button:text-is("One call sheet")');ok('one call sheet button',await ev(()=>document.querySelectorAll('.ps-dg button[onclick*="GrovePost.cs("]').length===1));
  await click('.ps-dg button:text-is("Make a call sheet")');ok('call sheet page',await ev(()=>/Pickup call sheet/.test(document.querySelector('.ps-top h1').textContent)));
  await fill('.ps-card label:has-text("Crew call") input','6 AM');ok('crew call 6 AM',await ev(()=>Object.values(GrovePost.rec().pcs).some(c=>c.call===360)));
  ok('both pickups listed, people once each',await ev(()=>document.querySelectorAll('.ps-card table')[0].querySelectorAll('tbody tr').length===2));
  await click('.ps-card table >> nth=0 >> tbody tr >> nth=1 >> button[aria-label="Move up"]');ok('reordered',await ev(()=>Object.values(GrovePost.rec().pcs).some(c=>(c.ord||[]).length===2)));
  ok('call sheet prints',await ev(()=>{const d=GroveBoard.handle().all('ppu').find(r=>(r.d.who||[]).some(w=>w.n==='Ana Ruiz')).d.date;return /PICKUP CALL SHEET/.test(GrovePost._src('cs',{d,l:null}).h)}));
  await shot('74-callsheet');
  await click('.ps-btn:text-is("← Finishing")');ok('back to Finishing',await ev(()=>!!document.querySelector('.ps-fold')));
  await click('.ps-add:text-is("+ ADR line")');await fill('.ps-fold:has-text("ADR") tbody tr >> nth=-1 >> input >> nth=0','R. Vance · NORA');await fill('.ps-fold:has-text("ADR") tbody tr >> nth=-1 >> input[aria-label="Session time"]','10am');
  ok('ADR line',await ev(()=>GroveBoard.handle().all('padr').some(r=>r.d.actor==='R. Vance · NORA'&&r.d.time===600)));
  await click('.ps-add:text-is("+ VFX shot")');await page.locator('.ps-fold:has-text("VFX") tbody tr >> nth=-1 >> select >> nth=0').selectOption({index:2});await w(500);
  ok('VFX shot picked',await ev(()=>GroveBoard.handle().all('pvfx').filter(r=>r.d.shot).length===2));
  await click('.ps-fold:has-text("VFX") tbody tr >> nth=-1 >> button[aria-label="Delete"]');await click('.ps-fold:has-text("VFX") tbody tr >> nth=-1 >> button[aria-label="Delete"]');ok('VFX row deleted',await ev(()=>GroveBoard.handle().all('pvfx').length===1));
  await click('.ps-fold:has-text("ADR") > summary');ok('ADR folded',await ev(()=>![...document.querySelectorAll('.ps-fold')].find(d=>/^.?ADR/.test(d.querySelector('summary').textContent.trim())).open));
  await away('Finishing');ok('fold kept after leaving',await ev(()=>![...document.querySelectorAll('.ps-fold')].find(d=>/^.?ADR/.test(d.querySelector('summary').textContent.trim())).open));
  await click('.ps-fold:has-text("ADR") > summary');ok('ADR open again',await ev(()=>[...document.querySelectorAll('.ps-fold')].find(d=>/^.?ADR/.test(d.querySelector('summary').textContent.trim())).open));
  // ---------- Print + elsewhere
  await ev(()=>go('Print'));await w(800);ok('print list',await ev(()=>document.querySelectorAll('.ps-pi').length>=6));
  for(const k of ['cal','turn','drives','adr','vfx'])ok('print '+k,await ev(k=>!!GrovePost._src(k).h,k));
  ok('Production Timeline gets post dates',await ev(()=>GroveTL.items(GroveBoard.handle()).some(x=>x.src==='Post Schedule'&&/Picture lock/.test(x.name))));
  ok('Budget Incoming gets post counts',await ev(()=>GrovePost.budgetFacts().some(f=>f.code==='EDWK')));
  ok('Settings key date reads the lock',await ev(()=>!!GrovePost.lockIso(GroveBoard.handle())));
  await reload();ok('refresh keeps the page',await ev(()=>page==='Print'));
  await ev(()=>go('Timeline'));await w(800);ok('timeline after refresh',await ev(()=>!!document.querySelector('.ps-lkc.on')));
  await shot('75-timeline');
  console.log('PAGE ERRORS:',errs.length?errs.slice(0,8).join('\n'):'none')};
