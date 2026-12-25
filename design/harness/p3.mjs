// 1.8 part 2: booking and the confirmed actor (People 2, 3, 22, Schedule 49). Booking is Casting's until the actor is confirmed,
// then the Roster's; the confirmed actor's facts are the Roster's; the Schedule's cast panel shows the Roster's actor and contact.
export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);const BL=!!process.env.BLANK,PH=+(process.env.W||1440)<700;
 const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1300)};
 const focusIs=async q=>ev(q=>{const a=document.activeElement;return !!a&&a.matches(q)},q);
 const focusLabel=async()=>ev(()=>{const a=document.activeElement;const f=a&&a.closest('.gp-f');return f?f.querySelector('label').textContent:''});
 const backBtn=()=>page.locator('.gtop .gback:visible');const back=async()=>{if(await page.locator('#gkAsk').count()){await page.locator('#gkAsk .gk-ok').click();await w(900)}await backBtn().first().click();await w(1400)};
 const tap=async L=>{await L.evaluate(el=>el.scrollIntoView({block:'center',inline:'center'})).catch(()=>{});await w(150);
  try{await L.click({timeout:4000})}catch(x){if(!PH)throw x;await L.evaluate(el=>{if(/INPUT|TEXTAREA|SELECT/.test(el.tagName))el.focus();else el.click()})}};
 const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),want=k=>!ONLY.length||ONLY.includes(k);
 const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&GroveBoard.tool(),null,{timeout:60000});await w(3500)};
 if(BL){await ev(()=>GroveShell.newProduction());await w(1000);await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-28')});await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&document.querySelector('#gShell:not([hidden])'));await w(3500)}
 if(BL){// a blank production: a character typed into the Schedule's cast list, the way she'd add one
  await tool('sched','Elements');await ev(()=>{try{elTab='Cast';render()}catch(x){}});await w(800);
  const nc=page.locator('#ncName');if(await nc.count()){await tap(nc);await page.keyboard.type('MAYA');await page.keyboard.press('Enter');await w(1000)}}
 await tool('people','Roster');
 const K=await ev(()=>Object.keys(CAST));
 if(want('book')){
  // the roles: one Casting is still casting, one with a confirmed actor
  // in Casting, step a confirmed actor back to Offer (the role is being cast again)
  const back3=await ev(()=>{const h=GroveShell.handle();const c=h.all('cand').map(r=>Object.assign({id:r.id},r.d||{})).find(c=>c.pid&&Object.values(c.st||{}).some(s=>s.round===4&&!s.out)&&/^c:/.test((c.roles||[])[0]));return c?{cid:c.id,rk:c.roles[0]}:null});
  if(back3){await tool('people','Casting');await ev(([c,rk])=>{GroveCast.openRole(encodeURIComponent(rk));GroveCast.pick(c)},[back3.cid,back3.rk]);await w(900);
   await tap(page.locator('.clp .steps button',{hasText:'Offer'}));await w(1200);await tool('people','Roster')}
  const R=await ev(()=>{const out={open:null};for(const k of Object.keys(CAST)){const p=GrovePeople.castPP(k);const b=GroveCast.bookOf(p);if(b&&!out.open)out.open={k,id:p.id,txt:b.txt}}return out});
  if(!R.open)ok('book (no role being cast in this production)',BL);
  else{await ev(id=>GrovePeople.at(id),R.open.id);await w(900);await shot('book-open');
   const bf=page.locator('.gp-f',{hasText:'Booking'}).locator('.ggo');
   ok('book while casting: Booking only shows',await page.locator('.gp-f',{hasText:'Booking'}).locator('select').count()===0&&await bf.count()===1);
   ok('book shows Casting\'s step',(await bf.textContent()).trim()===R.open.txt,[await bf.textContent(),R.open.txt]);
   for(let r=1;r<3;r++){await tap(bf);await w(1500);ok('book → Casting '+r,await ev(()=>GroveBoard.tool()==='people'&&page==='Casting'));
    ok('book the role is open '+r,await ev(()=>GroveCast.state().view==='Candidates'));await back();ok('book back on the person '+r,await ev(id=>GrovePeople.state().sel===id,R.open.id))}}
  if(back3){await tool('people','Casting');await ev(([c,rk])=>{GroveCast.openRole(encodeURIComponent(rk));GroveCast.pick(c)},[back3.cid,back3.rk]);await w(900);
   await tap(page.locator('.clp .steps button',{hasText:'Confirmed'}));await w(1200);await tool('people','Roster')}
  const conf=await ev(()=>{const h=GroveShell.handle();const C=h.all('cand').map(r=>Object.assign({id:r.id},r.d||{}));for(const k of Object.keys(CAST)){const p=GrovePeople.castPP(k);
     for(const c of C.filter(c=>c.pid===p.id)){const s=(c.st||{})['c:'+k]||{};if(s.round===4&&!s.out)return {k,id:p.id,cid:c.id,name:c.name}}}return null});
  if(!conf)ok('book (no confirmed actor in this production)',BL);
  else{await ev(id=>GrovePeople.at(id),conf.id);await w(900);
   const sel=page.locator('.gp-f',{hasText:'Booking'}).locator('select');ok('book confirmed: Booking is typed on the Roster',await sel.count()===1);
   await sel.selectOption('Passed');await w(900);
   await tool('people','Casting');await ev(()=>GroveCast.view('Roles'));await w(800);await shot('book-roles');
   const cell=page.locator('tr',{hasText:conf.name+' · Passed'});ok('book Casting shows the Roster\'s Passed',await cell.count()>=1);
   ok('book the role is open again',await ev(k=>!document.querySelector(`tr .cl-lad.done`)||![...document.querySelectorAll('tr')].some(t=>t.textContent.includes('Cast')&&t.textContent.includes(CAST[k].ch)&&t.querySelector('.cl-lad.done')),conf.k));
   for(let r=1;r<3;r++){await tap(cell.locator('.ggo').first());await w(1500);ok('book Passed → the Roster Booking '+r,await focusIs('.gp-f select')&&(await focusLabel())==='Booking');await back();ok('book back on Casting '+r,await ev(()=>page==='Casting'))}
   await tool('people','Roster');await ev(id=>GrovePeople.at(id),conf.id);await w(800);await page.locator('.gp-f',{hasText:'Booking'}).locator('select').selectOption('Confirmed');await w(800);
   // the confirmed actor's card in Casting: the Roster's facts
   await tool('people','Casting');await ev(([c,k])=>{GroveCast.openRole(encodeURIComponent('c:'+k));GroveCast.pick(c)},[conf.cid,conf.k]);await w(1200);await shot('book-card');
   ok('book card: no name box',await page.locator('.clp input.nm').count()===0);ok('book card: name is the Roster\'s',(await page.locator('.clp .cl-nmf').textContent()).includes(await ev(id=>GrovePeople.nameOf(GrovePeople.get(id)),conf.id)));
   ok('book card: no Union box',await page.locator('.clp label',{hasText:'Union'}).locator('select').count()===0);
   const un=page.locator('.clp label',{hasText:'Union'}).locator('.ggo');
   for(let r=1;r<3;r++){await tap(un);await w(1500);ok('book Union → the Roster '+r,await focusIs('.gp-f select')&&(await focusLabel())==='Union status');
    if(r===1){await page.selectOption('.gp-f:has(label:text-is("Union status")) select','SAG-AFTRA Member');await w(700)}
    await back();ok('book back on the same card '+r,await ev(c=>GroveCast.state().selC===c,conf.cid))}
   ok('book card follows the Roster',(await un.textContent()).includes('SAG-AFTRA Member'));
   const nm=page.locator('.clp .cl-nmf .ggo');await tap(nm);await w(1500);ok('book name → Roster Actor',(await focusLabel())==='Actor');
   await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('Luz M. Cardenas');await page.keyboard.press('Tab');await w(800);await back();
   ok('book card shows the new name',(await nm.textContent()).includes('Luz M. Cardenas'));
   // the Schedule's cast list and panel show the Roster's actor (Schedule 49, People 3)
   await tool('sched','Elements');await ev(()=>{try{elTab='Cast';render()}catch(x){}});await w(900);
   ok('book Schedule cast list shows the Roster name',await page.locator('tr',{hasText:'Luz M. Cardenas'}).count()>=1);
   await ev(k=>{castSel=k;render()},conf.k);await w(900);await shot('book-sched');
   ok('book Schedule panel: no Actor box',await page.locator('.f',{hasText:'Actor'}).locator('input').count()===0);
   const af=page.locator('.f',{hasText:'Actor'}).locator('.ggo');
   for(let r=1;r<3;r++){await tap(af);await w(1500);ok('book Schedule Actor → Roster '+r,(await focusLabel())==='Actor');await back();ok('book back on the Schedule panel '+r,await ev(k=>GroveBoard.tool()==='sched'&&String(castSel)===String(k),conf.k))}
   const ph=page.locator('.f',{hasText:'Phone'}).locator('.ggo');if(await ph.count()){await tap(ph);await w(1500);ok('book Phone → Roster Cell',(await focusLabel())==='Cell');await back()}
   await reload();await tool('sched','Elements');await ev(()=>{try{elTab='Cast';render()}catch(x){}});await w(900);
   ok('book refresh: Schedule still shows the Roster name',await page.locator('tr',{hasText:'Luz M. Cardenas'}).count()>=1)}}
 if(want('av')){
  // one set of conflicts per person, on the Roster (People 32)
  const k=await ev(()=>{const L=Object.keys(CAST);for(const d of Object.keys(DAYS)){const ct=castTimes(layout(BOARD))[d]||{};const c=L.find(c=>ct[c]);if(c)return c}return L[0]});
  if(k==null)ok('av (no cast in this production)',BL);else{
  const day=await ev(k=>{const ct=castTimes(layout(BOARD));return Object.keys(ct).map(Number).find(d=>ct[d][k])??null},k);const iso=await ev(d=>DAYS[d!=null?d:Object.keys(DAYS)[0]].iso,day);
  const pid=await ev(k=>GrovePeople.castPP(k).id,k);
  await tool('people','Roster');await ev(id=>GrovePeople.at(id),pid);await w(900);
  ok('av Roster has the person\'s availability',await page.locator('#gpp-av').count()===1);ok('av no conflicts text box',await page.locator('.gp-f',{hasText:'Conflicts in the shoot window'}).count()===0);
  await tap(page.locator('#gpp-av .avadd select'));await page.selectOption('#gpp-av .avadd select','out');await page.fill('#gpp-av .avadd input[type=date] >> nth=0',iso);await page.fill('#gpp-av .avadd input:not([type])','Theater matinee');
  await tap(page.locator('#gpp-av .avadd button',{hasText:'Add'}));await w(900);await shot('av-roster');
  ok('av saved on the Roster person',await ev(([id,i])=>(GrovePeople.get(id).av||[]).some(a=>a.kind==='out'&&a.from===i),[pid,iso]));
  if(day!=null)ok('av the Schedule warns',await ev(([k,d])=>evaluate(BOARD).res.some(r=>r.k==='avail'&&r.st==='FAIL'&&r.day===d&&r.text.includes(CAST[k].ch)),[k,day]));
  // the Schedule's cast panel shows it; a click opens it on the Roster
  await tool('sched','Elements');await ev(k=>{try{elTab='Cast'}catch(x){}castSel=k;render()},k);await w(900);
  const af=page.locator('.sec',{hasText:'Availability'}).locator('.ggo');ok('av Schedule panel shows it',(await af.textContent()).includes('Theater matinee'));
  ok('av Schedule panel: no add row',await page.locator('.sec',{hasText:'Availability'}).locator('.avadd').count()===0);
  for(let r=1;r<3;r++){await tap(af);await w(1500);ok('av → the Roster availability '+r,await focusIs('#gpp-av .avadd select'));await back();ok('av back to the Schedule '+r,await ev(()=>GroveBoard.tool())==='sched')}
  // Casting: the confirmed actor's Free / Conflict is the same set
  const cid=await ev(id=>{const c=GroveShell.handle().all('cand').find(r=>r.d&&r.d.pid===id);return c?c.id:null},pid);
  if(cid&&day!=null){await tool('people','Casting');await ev(([c,k])=>{GroveCast.openRole(encodeURIComponent('c:'+k));GroveCast.pick(c)},[cid,k]);await w(1000);
   const row=page.locator('.clp .cs-row').filter({hasText:'Day '+day+' '}).first();
   ok('av Casting shows Conflict on that day',await row.locator('button.on',{hasText:'Conflict'}).count()===1);
   await tap(row.locator('button',{hasText:'Free'}));await w(900);
   ok('av Free in Casting takes the day off the Roster',await ev(([id,i])=>!(GrovePeople.get(id).av||[]).some(a=>a.kind==='out'&&a.from===i),[pid,iso]));
   await tap(row.locator('button',{hasText:'Conflict'}));await w(900);
   ok('av Conflict in Casting puts it on the Roster',await ev(([id,i])=>(GrovePeople.get(id).av||[]).some(a=>a.kind==='out'&&a.from===i),[pid,iso]));
   await tap(row.locator('button',{hasText:'Conflict'}));await w(900);ok('av clicked twice stays one entry',await ev(([id,i])=>(GrovePeople.get(id).av||[]).filter(a=>a.from===i).length===1,[pid,iso]))}
  await reload();ok('av refresh keeps it',await ev(([id,i])=>(GrovePeople.get(id).av||[]).some(a=>a.from===i),[pid,iso]));
  await tool('people','Roster');await ev(id=>GrovePeople.at(id),pid);await w(900);
  const rm=page.locator('#gpp-av .avrow').filter({hasText:'Unavailable'}).first().locator('button',{hasText:'Remove'});await tap(rm);await w(900);
  ok('av removed on the Roster',await ev(([id,i])=>!(GrovePeople.get(id).av||[]).some(a=>a.from===i&&a.kind==='out'),[pid,iso]));
  if(day!=null)ok('av the warning goes',await ev(([k,d])=>!evaluate(BOARD).res.some(r=>r.k==='avail'&&r.st==='FAIL'&&r.day===d&&r.text.includes(CAST[k].ch)),[k,day]))}}
 ok('no page errors',!errs.length,errs.slice(0,3));
};
