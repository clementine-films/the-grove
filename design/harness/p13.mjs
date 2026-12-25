// 2.5 (P13, Dec 21): your view choices are yours; festival rule sheets live with the film.
// Schedule 42 · Budget 69 · Script 27, 48, 143, 200 · Travel & Post 95, 212.
// STEPS=./p13.mjs node jb.mjs out   (W=1440 / 1280 / 390; BLANK=1 for a blank production)
// A second signed-in account (Max Reyes) joins the production to prove one person's choices never reach the other.
export default async (page,ok,shot,errs)=>{
  const w=t=>page.waitForTimeout(t);const BLANK=!!process.env.BLANK;const W=+(process.env.W||1440);const phone=W<700;
  const ev=(f,a,p=page)=>p.evaluate(f,a);
  const click=async(sel,n=0,p=page)=>{const l=p.locator(sel).nth(n);await l.scrollIntoViewIfNeeded({timeout:5000});await l.click({timeout:5000});await p.waitForTimeout(600)};
  const mine=(k,p=page)=>ev(k=>{const h=GroveBoard.handle()||GroveShell.handle();return GroveMine.get(h.id,k)},k,p);
  const shared=(id,p=page)=>ev(id=>{const h=GroveShell.handle();const r=h.get(id);return r?JSON.stringify(r.d):''},id,p);
  if(BLANK){await ev(()=>GroveShell.newProduction());await w(1000);await ev(()=>{GroveShell.np('title','Blank Views')});await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&document.querySelector('#gShell:not([hidden])'));await w(3500)}
  ok('production open',await ev(()=>!!GroveShell.handle()));
  const pid=await ev(()=>GroveShell.handle().id);

  // ---------------- Schedule 42: Boneyard, Break Into Days, layout, Print & Reports
  await ev(()=>GroveShell.tool('sched','Schedule'));await w(2500);
  if(BLANK){await ev(()=>{if(typeof schTab!=='undefined')schTab='Board';render()});await w(600)}
  const sch0=await shared('sched');
  const hasBone=await ev(()=>!!document.querySelector('#bonebox .bonehd'));
  ok(BLANK?'Schedule: a blank production opens (no Boneyard until there are scenes)':'Schedule: Boneyard shows',BLANK?true:hasBone);
  if(hasBone){
    for(let r=0;r<2;r++){const was=await ev(()=>!!P.boneClosed);await click('#bonebox .bonehd');
      ok(`Boneyard click ${r+1} turns it ${was?'open':'closed'}`,await ev(w=>!!P.boneClosed===!w,was));
      await w(900);ok(`  saved for me only (${r+1})`,(await mine('sched')||{}).boneClosed===!was);
      ok(`  the shared record is untouched (${r+1})`,(await shared('sched'))===sch0)}
    await click('#bonebox .bonehd');await w(900);
    ok('Boneyard left closed for me',await ev(()=>!!P.boneClosed))}
  // Break Into Days (opens only when there are scenes to break)
  const brk=await ev(()=>!!document.querySelector('.brkbtn'));
  if(brk){for(let r=0;r<2;r++){const was=await ev(()=>!!P.brkOpen);await click('.brkbtn');await w(700);
      ok(`Break Into Days click ${r+1}`,await ev(w=>!!P.brkOpen===!w,was));ok(`  mine, not shared (${r+1})`,(await mine('sched')||{}).brkOpen===!was&&(await shared('sched'))===sch0)}}
  // layout: the Board's Layout pick
  const lysel=await ev(()=>!!document.querySelector('.lysel select'));
  if(lysel){await page.locator('.lysel select').selectOption('1');await w(1200);
    ok('Layout Compact picked: mine',(await mine('sched')||{}).layout===1);ok('  shared record untouched',(await shared('sched'))===sch0);
    await page.locator('.lysel select').selectOption('0');await w(1200);await page.locator('.lysel select').selectOption('1');await w(1200)}
  // Print & Reports choice
  await ev(()=>go('Print & Reports'));await w(1200);
  const bw=page.locator('#main input[type=checkbox]').first();
  if(await bw.count()){await bw.click();await w(1200);ok('Print & Reports choice: mine',!!(await mine('sched')||{}).pr);ok('  shared record untouched',(await shared('sched'))===sch0)}
  await shot('p13-sched');
  // leave and come back, then a full reload: my choices hold
  await ev(()=>GroveShell.hub());await w(1500);await ev(()=>GroveShell.tool('sched','Schedule'));await w(2500);
  if(hasBone)ok('back in the Schedule: Boneyard still closed',await ev(()=>!!P.boneClosed&&document.querySelector('#bonebox').classList.contains('shut')));
  if(lysel)ok('back in the Schedule: Compact still in use',await ev(()=>P.layout===1));

  // ---------------- Script 27: Suggested From The Script with a Use on each guess
  let sc0=null;
  if(!BLANK){sc0=await ev(()=>{const sc=Object.keys(S)[0];S[sc].src='sd';SCRIPTS[sc]={text:'INT. KITCHEN - NIGHT\nNORA\nYou came back.\nTHEO\nI did.\nNora runs to the door and throws it open.\n',tags:[]};S[sc].setups=null;S[sc].block=null;S[sc].run=null;return sc});
    await ev(sc=>{selSc=sc;sdTab='Shoot time';render()},sc0);await w(900);let box=await ev(()=>!!document.querySelector('.sugbx'));
    ok('Suggested From The Script shows',box);
    if(box){await shot('p13-sug');
      const g=await ev(sc=>sugg(sc),sc0);
      ok('three guesses, each a dashed Use',await ev(()=>document.querySelectorAll('.sugbx .sgv:not(.on)').length===3));
      for(let r=0;r<2;r++){await click('.sugbx .sgr:nth-of-type(1) .sgv');await w(500)}
      ok('Use fills Est. Setups (twice is still the guess)',await ev(([sc,g])=>S[sc].setups===g.setups,[sc0,g]));
      ok('  the guess turns solid, In Use',await ev(()=>/In Use/.test(document.querySelector('.sugbx').textContent)&&!!document.querySelector('.sugbx .sgv.on')));
      await click('.sugbx .sgr:nth-of-type(2) .sgv');ok('Use fills Blocking minutes',await ev(([sc,g])=>S[sc].block===g.block,[sc0,g]));
      await click('.sugbx .sgr:nth-of-type(3) .sgv');ok('Use fills Scene Pace',await ev(([sc,g])=>S[sc].run===g.run,[sc0,g]));
      ok('  all three In Use',await ev(()=>document.querySelectorAll('.sugbx .sgv.on').length===3));
      const scnRec=await shared('scene~'+encodeURIComponent(sc0));
      await click('.sugbx .x');await w(900);ok('✕ closes it',await ev(()=>!document.querySelector('.sugbx')));
      ok('  closed for me only (mine.sug)',!!((await mine('sug'))||{})[sc0]);
      ok('  the scene record carries no closed flag',!/sugHide/.test(await shared('scene~'+encodeURIComponent(sc0)))&&!/sugHide/.test(scnRec));
      await ev(()=>{sdTab='Breakdown';render()});await w(400);await ev(()=>{sdTab='Shoot time';render()});await w(500);
      ok('  stays closed on re-entering the tab',await ev(()=>!document.querySelector('.sugbx')))}}

  // ---------------- Sequencer: Shot List / Day Shooting Order columns, Printouts
  await ev(()=>GroveShell.tool('seq','Shot List'));await w(2500);
  const seq0=await shared('seq');
  const colb=page.locator('.colw > button');
  if(await colb.count()){for(let r=0;r<2;r++){await colb.first().click();await w(500);
      const n=await page.locator('.colm input[type=checkbox]').count();ok(`Columns menu opens (${r+1})`,n>0);
      if(n){await page.locator('.colm input[type=checkbox]').nth(1).click();await w(900)}
      await colb.first().click();await w(400)}
    await page.locator('.colw > button').first().click();await w(400);await page.locator('.colm input[type=checkbox]').nth(1).click();await w(900);await page.locator('.colw > button').first().click();await w(400);
    ok('a hidden Shot List column is mine',((await mine('seq'))||{}).lay&&((await mine('seq')).lay.sl||[]).length===1);
    ok('  the shared Sequencer record is untouched',(await shared('seq'))===seq0)}
  await ev(()=>go('Printouts'));await w(1200);
  const ori=page.locator('#main select').filter({hasText:'Landscape'}).first();
  if(await ori.count()){await ori.selectOption('landscape');await w(1100);ok('Printouts page choice: mine',/landscape/.test(JSON.stringify((await mine('seq'))||{})));ok('  shared Sequencer record untouched',(await shared('seq'))===seq0)}
  await shot('p13-seq');

  // ---------------- Budget 69: open / closed is mine
  await ev(()=>GroveShell.tool('budget','Budget'));await w(3000);
  const canB=await ev(()=>!!window.GroveBB&&GroveBB.canEdit&&true);
  if(canB){const bb0=await ev(()=>JSON.stringify(GroveShell.handle().sens('bb')||{}));
    // a group row closed by the keys' twin (shut) and a Globals group
    const gid=await ev(()=>{const b=GroveBB.BB();const L=GroveShell.handle().sens('bbl~'+b.cv)||{};for(const a in (L.A||{}))for(const r of L.A[a]||[])if(r.k==='grp'||r.k==='person')return r.id;return null});
    if(gid){await ev(id=>GroveBB.shut(id),gid);await w(800);ok('Budget: a closed group is mine',((await mine('bb'))||{}).shut&&(await mine('bb')).shut.includes(gid));
      await ev(id=>GroveBB.shut(id),gid);await w(800);ok('  opened again on the second toggle',!((await mine('bb')).shut||[]).includes(gid))}
    await ev(()=>GroveBB.gopen('Schedule',false));await w(600);ok('Budget Globals group closed: mine',Array.isArray(((await mine('bb'))||{}).gopen)&&!(await mine('bb')).gopen.includes('Schedule'));
    await ev(()=>GroveBBX.secOpen('cards',false,true));await w(600);ok('Expenses section closed: mine',((await mine('bb'))||{}).secs&&(await mine('bb')).secs.cards===false);
    ok('  the shared budget record is untouched',await ev(b0=>JSON.stringify(GroveShell.handle().sens('bb')||{})===b0,bb0));
    ok('  BB() reads my choices',await ev(()=>GroveBB.BB().secs&&GroveBB.BB().secs.cards===false));
    await shot('p13-budget')}

  // ---------------- Travel & Post 212: the delivery card I look at is mine
  await ev(()=>GroveShell.tool('deliv','Deliveries'));await w(3000);// past opening's hold: a real change
  const ids=await ev(()=>[GroveDeliv.draft('Festival A','',[{n:'Screening master'}]),GroveDeliv.draft('Festival B','',[{n:'Press kit'}])]);await w(1200);await ev(()=>render());await w(800);
  const dl0=await shared('dlv');
  for(let r=0;r<2;r++){const tgt=ids[r%2];
    if(phone)await page.locator('select.dv-dpick').selectOption(tgt);else await click(`.dv-card:has-text("${r%2?'Festival B':'Festival A'}")`);await w(900);
    ok(`Delivery card ${r%2?'B':'A'} picked: mine`,((await mine('deliv'))||{}).sel===tgt);
    ok(`  shown (${r+1})`,await ev(t=>!!document.querySelector('.dv-nm')&&document.querySelector('.dv-nm').value===(t?'Festival B':'Festival A'),r%2));
    ok(`  the shared Delivery record is untouched (${r+1})`,JSON.parse(await shared('dlv')).sel===JSON.parse(dl0).sel)}
  await shot('p13-deliv');

  // ---------------- Travel & Post 95: festival rule sheets with the film
  // her account copy: a tick and a festival she added on her account before Dec 21
  const fid=await ev(async()=>{await GroveFestLib.load();const S=GroveFestLib.all().find(x=>x.status==='active'&&x.rows.length>1);return S&&S.id});
  ok('a shipped festival to work with',!!fid);
  const rk=await ev(f=>GroveFestLib.sheet(f).rows[0].key,fid);
  await ev(async([f,k])=>{const c=CFAccount.collection('grove');await c.doc('fl_'+f).set({kind:'fl',ck:{[k]:{at:'2026-12-01',cy:2027,by:'tick'}},own:[{id:'o1',kind:'other',section:'All',value:'Account rule from before',st:'site',at:'2026-12-01'}],why:{prestige:'Top tier'},hist:[],tg:{}});
    await c.doc('fo_my-acct1').set({kind:'fo',name:'Brooklyn Backyard Shorts',city:'Brooklyn',country:'USA',category:'regional',site:'',sections:[],status:'active'});GroveFestLib._reset();await GroveFestLib.load()},[fid,rk]);
  // the account page: shipped sheets only, read-only
  await ev(()=>GroveShell.home());await w(1800);await ev(()=>{GroveHome.tab('rules');GroveHome.ruSeg('Festivals')});await w(2000);
  ok('Account page: no + Festival',await ev(()=>!/\+ Festival/.test(document.querySelector('.fl').textContent)));
  ok('  her added festival is not listed here',await ev(()=>!/Brooklyn Backyard Shorts/.test(document.querySelector('.fl').textContent)));
  await ev(f=>GroveFestLib.open(f),fid);await w(900);
  ok('  a sheet opens, ticks can’t be changed',await ev(()=>{const c=[...document.querySelectorAll('.fl input[type=checkbox]')].filter(x=>/Checked against/.test(x.getAttribute('aria-label')||''));return c.length>0&&c.every(x=>x.disabled)}));
  ok('  no + Rule, and notes are read-only',await ev(()=>!/\+ Rule/.test(document.querySelector('.fl').textContent)&&[...document.querySelectorAll('.fl input.fl-in')].every(x=>x.disabled)));
  ok('  shows The Grove’s sheet, not her account tick',await ev(()=>!/Account rule from before/.test(document.querySelector('.fl').textContent)));
  await shot('p13-acct-sheet');
  // in the film
  await ev(p=>GroveShell.open(p),pid);await w(3000);await ev(()=>GroveShell.tool('fest','Festivals'));await w(2500);
  ok('Festival Plan › Festivals: Targets · Rule Sheets · Awards',await ev(()=>/Targets/.test(document.querySelector('.fp-seg').textContent)&&/Rule Sheets/.test(document.querySelector('.fp-seg').textContent)));
  for(let r=0;r<2;r++){await click('.fp-seg button:has-text("Rule Sheets")');ok(`Rule Sheets opens (${r+1})`,await ev(()=>!!document.querySelector('.fp-lib .fl-lib')));
    await click('.fp-seg button:has-text("Targets")');ok(`back to Targets (${r+1})`,await ev(()=>!document.querySelector('.fp-lib')))}
  await click('.fp-seg button:has-text("Rule Sheets")');
  ok('  her account-added festival is offered to her (producer)',await ev(()=>/Brooklyn Backyard Shorts/.test(document.querySelector('.fp-lib').textContent)));
  ok('  nothing written by opening the page',await ev(()=>GroveShell.handle().all('fsl').length===0&&GroveShell.handle().all('fso').length===0));
  await shot('p13-film-lib');
  await ev(f=>GroveFestLib.open(f),fid);await w(1200);
  ok('opening the festival seeds the film from her account copy',await ev(f=>!!GroveShell.handle().get('fsl~'+encodeURIComponent(f))||GroveShell.handle().all('fsl').length===1,fid));
  ok('  her tick, her rule and her notes are on the film’s sheet',await ev(([f,k])=>{const S=GroveFestLib.sheet(f);return !!S.ov.ck[k]&&S.rows.some(r=>r.value==='Account rule from before')&&S.ov.why.prestige==='Top tier'},[fid,rk]));
  ok('  ticks are editable here',await ev(()=>[...document.querySelectorAll('.fp-lib input[type=checkbox]')].some(x=>/Checked against/.test(x.getAttribute('aria-label')||'')&&!x.disabled)));
  // tick a second rule with the mouse, twice
  const cb=page.locator('.fp-lib input[aria-label="Checked against the source"]').nth(1);
  if(await cb.count()){const was=await cb.isChecked();await cb.click();await w(900);ok('a second tick saved to the film',await ev(([f,v])=>{const r=GroveShell.handle().all('fsl').find(x=>x.d.fid===f);return !!r&&Object.keys(r.d.ck).length===(v?0:2)},[fid,was]));
    await cb.click();await w(900);ok('  unticked again',await ev(f=>{const r=GroveShell.handle().all('fsl').find(x=>x.d.fid===f);return !!r&&Object.keys(r.d.ck).length===1},fid))}
  await shot('p13-film-sheet');
  await click('.fp-lib .fl-back');ok('‹ Festivals back to the film’s list',await ev(()=>!!document.querySelector('.fp-lib .fl-lib')));
  await click('.fp-lib .fl-r:has-text("Brooklyn Backyard Shorts")');
  ok('opening her added festival copies it to the film',await ev(()=>GroveShell.handle().all('fso').length===1));
  await click('.fp-lib .fl-back');
  // + Festival in the film
  await click('.fp-lib button:has-text("+ Festival")');await page.fill('#flNewN','Queens Night Shorts');await click('.fp-lib button:has-text("Add festival")');
  ok('+ Festival adds it to the film',await ev(()=>GroveShell.handle().all('fso').some(r=>r.d.name==='Queens Night Shorts')));
  await click('.fp-lib .fl-back');
  await click('.fp-seg button:has-text("Awards")');ok('Awards opens in the film',await ev(()=>/Academy/.test(document.querySelector('.fp-lib').textContent)));
  await click('.fp-seg button:has-text("Targets")');
  // leave and come back
  await ev(()=>GroveShell.hub());await w(1500);await ev(()=>GroveShell.tool('fest','Festivals'));await w(2000);await click('.fp-seg button:has-text("Rule Sheets")');
  ok('the film’s sheets hold after leaving',await ev(()=>/Queens Night Shorts/.test(document.querySelector('.fp-lib').textContent)));

  // ---------------- updating a film's sheet: The Grove ships a change → the film's card: Ignore, Show it, Deny, Accept
  const ship=async v=>{await ev(([f,v])=>{const d=JSON.parse(JSON.stringify(GroveFestLib._data()));const x=d.festivals.find(y=>y.id===f);x.rows.push({kind:'other',section:'All',value:v,src:x.site||'https://example.org',read:'2027-03-03'});GroveFestLib._ship(d);GroveFest.redraw()},[fid,v]);await w(700)};
  await ev(f=>GroveFestLib.open(f),fid);await w(800);
  await ship('Update one from The Grove');
  ok('update card shows on the film’s sheet',await ev(()=>!!document.querySelector('.fp-lib .fl-upd')));
  await shot('p13-film-update');
  await click('.fp-lib .fl-upd button:has-text("Ignore")');ok('Ignore parks it',await ev(()=>!document.querySelector('.fp-lib .fl-upd')&&/parked/.test(document.querySelector('.fp-lib').textContent)));
  await click('.fp-lib .fl-warn button:has-text("Show it")');ok('Show it brings the card back',await ev(()=>!!document.querySelector('.fp-lib .fl-upd')));
  await click('.fp-lib .fl-upd button:has-text("Deny")');ok('Deny keeps the film’s sheet as it was',await ev(f=>!document.querySelector('.fp-lib .fl-upd')&&!GroveFestLib.sheet(f).rows.some(r=>r.value==='Update one from The Grove'),fid));
  await ship('Update two from The Grove');ok('a newer change shows the card again',await ev(()=>!!document.querySelector('.fp-lib .fl-upd')));
  await click('.fp-lib .fl-upd button:has-text("Accept all as checked")');
  ok('Accept puts the new rows on the film’s sheet, checked',await ev(f=>{const S=GroveFestLib.sheet(f);const r=S.rows.find(x=>x.value==='Update two from The Grove');return !!r&&r.state==='ok'&&!document.querySelector('.fp-lib .fl-upd')},fid));
  ok('  saved in the film’s record',await ev(f=>{const r=GroveShell.handle().all('fsl').find(x=>x.d.fid===f);return !!r&&(r.d.snap||[]).some(x=>x.value==='Update two from The Grove')},fid));
  // a sheet nobody on the film has touched simply takes The Grove's new rows
  const fid2=await ev(f=>{const S=GroveFestLib.all().find(x=>x.status==='active'&&x.id!==f&&!GroveShell.handle().all('fsl').some(r=>r.d.fid===x.id));return S&&S.id},fid);
  await ev(f=>{const d=JSON.parse(JSON.stringify(GroveFestLib._data()));const x=d.festivals.find(y=>y.id===f);x.rows.push({kind:'other',section:'All',value:'Untouched sheet update',src:x.site||'https://example.org',read:'2027-03-03'});GroveFestLib._ship(d)},fid2);
  ok('an untouched sheet takes the new rows by itself',await ev(f=>GroveFestLib.sheet(f).rows.some(r=>r.value==='Untouched sheet update')&&!GroveFestLib.sheet(f).upd,fid2));
  // ---------------- a second person: Max Reyes, the director
  const browser=page.context().browser();const ctx2=await browser.newContext({viewport:{width:W,height:page.viewportSize().height},serviceWorkers:'block',hasTouch:phone,isMobile:phone});
  /* the second person's page keeps the first one's clock (CLOCK) */{const off=await page.evaluate(()=>Date.now())-Date.now();if(Math.abs(off)>5000)await ctx2.addInitScript(off=>{const D=Date;const N=function(...a){return new.target?(a.length?new D(...a):new D(D.now()+off)):new D(D.now()+off).toString()};N.prototype=D.prototype;N.now=()=>D.now()+off;N.parse=D.parse;N.UTC=D.UTC;window.Date=N},off)}await ctx2.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});await ctx2.route(/tile\.openstreetmap|arcgisonline|nominatim|open-meteo|google\.com/,r=>r.fulfill({status:200,contentType:'text/plain',body:''}));
  const p2=await ctx2.newPage();const errs2=[];p2.on('pageerror',e=>errs2.push(String(e.stack||e)));
  await p2.goto('http://127.0.0.1:8000/');await p2.waitForFunction(()=>window.CFAccount);
  await p2.evaluate(async e=>{await CFAccount.create(e,'testtest1','Max Reyes')},`max${Date.now()}@example.com`);await p2.reload();await p2.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await p2.waitForTimeout(2000);
  const uid2=await p2.evaluate(()=>CFAccount.user().uid);
  await ev(async uid=>{const h=GroveShell.handle();const M=Object.assign({},h.doc.members);const a={};GroveData.TOOLS.forEach(t=>a[t.id]='e');a.budget='v';
    M[uid]={n:'Max Reyes',r:'Director',a,s:{money:'v'},b:true,ed:GroveData.TOOLS.map(t=>t.id),ow:[]};await h.update({members:M,memberIds:[...h.doc.memberIds,uid]})},uid2);await w(1500);
  await p2.evaluate(p=>GroveShell.open(p),pid);await p2.waitForTimeout(4000);
  await p2.evaluate(()=>GroveShell.tool('sched','Schedule'));await p2.waitForTimeout(3000);
  if(hasBone)ok('Max: his Boneyard is open (my closing never reached him)',await ev(()=>!P.boneClosed,null,p2));
  if(lysel)ok('Max: his Board uses the first layout',await ev(()=>!P.layout,null,p2));
  if(hasBone){await p2.locator('#bonebox .bonehd').click();await p2.waitForTimeout(1200);ok('Max closes and opens his own',await ev(()=>!!P.boneClosed,null,p2));
    await p2.locator('#bonebox .bonehd').click();await p2.waitForTimeout(1200)}
  if(sc0){await ev(sc=>{S[sc].src='sd';SCRIPTS[sc]={text:'INT. KITCHEN - NIGHT\nNORA\nYou came back.\nTHEO\nI did.\nNora runs to the door and throws it open.\n',tags:[]};selSc=sc;sdTab='Shoot time';render()},sc0,p2);await p2.waitForTimeout(900);
    ok('Max: Suggested From The Script still open for him',await ev(()=>!!document.querySelector('.sugbx'),null,p2))}
  await p2.evaluate(()=>GroveShell.tool('deliv','Deliveries'));await p2.waitForTimeout(2000);await p2.evaluate(()=>render());await p2.waitForTimeout(600);
  {const v=await ev(()=>{const n=document.querySelector('.dv-nm');return n?n.value:'(none) '+document.querySelector('#main').innerText.slice(0,200)},null,p2);ok('Max: the Delivery card is not the one I picked last · '+v,v==='Festival A')}
  await p2.evaluate(()=>GroveShell.tool('fest','Festivals'));await p2.waitForTimeout(2500);await p2.locator('.fp-seg button:has-text("Rule Sheets")').click();await p2.waitForTimeout(1200);
  ok('Max: the film’s added festivals are on his list',await ev(()=>/Queens Night Shorts/.test(document.querySelector('.fp-lib').textContent)&&/Brooklyn Backyard Shorts/.test(document.querySelector('.fp-lib').textContent),null,p2));
  await ev(f=>GroveFestLib.open(f),fid,p2);await p2.waitForTimeout(1200);
  ok('Max: sees the accepted update too',await ev(f=>GroveFestLib.sheet(f).rows.some(r=>r.value==='Update two from The Grove'&&r.state==='ok'),fid,p2));
  ok('Max: sees the same tick and rule as the producer',await ev(([f,k])=>{const S=GroveFestLib.sheet(f);return !!S.ov.ck[k]&&S.rows.some(r=>r.value==='Account rule from before')},[fid,rk],p2));
  ok('Max (director): can tick',await ev(()=>[...document.querySelectorAll('.fp-lib input[type=checkbox]')].some(x=>/Checked against/.test(x.getAttribute('aria-label')||'')&&!x.disabled),null,p2));
  await shot('p13-max-sheet');
  // as a DP with Festival Plan at edit, he may not change the sheets (the producer / director gate)
  await ev(async uid=>{const h=GroveShell.handle();const M=Object.assign({},h.doc.members);M[uid]=Object.assign({},M[uid],{r:'DP'});await h.update({members:M})},uid2);await p2.waitForTimeout(2500);
  await p2.evaluate(()=>GroveFest.redraw());await p2.waitForTimeout(800);
  ok('as DP: ticks locked, no + Rule, no + Festival',await ev(()=>{const c=[...document.querySelectorAll('.fp-lib input[type=checkbox]')].filter(x=>/Checked against/.test(x.getAttribute('aria-label')||''));return c.length>0&&c.every(x=>x.disabled)&&!/\+ Rule/.test(document.querySelector('.fp-lib').textContent)},null,p2));
  if(errs2.length)console.log('MAX PAGE ERRORS\n'+[...new Set(errs2)].slice(0,10).join('\n'));ok('Max: no page errors',errs2.length===0);
  await ctx2.close();
  // back on my page: a teammate's choices never moved mine
  await ev(()=>GroveShell.tool('sched','Schedule'));await w(2500);
  if(hasBone)ok('mine after Max worked: Boneyard still closed',await ev(()=>!!P.boneClosed));
  // a full reload: everything mine comes back from my account
  await page.reload();await page.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await w(3000);
  await ev(p=>GroveShell.open(p),pid);await w(3500);await ev(()=>GroveShell.tool('sched','Schedule'));await w(2500);
  if(hasBone)ok('after reload: Boneyard closed',await ev(()=>!!P.boneClosed));if(lysel)ok('after reload: Compact',await ev(()=>P.layout===1));
  await ev(()=>GroveShell.tool('deliv','Deliveries'));await w(2000);ok('after reload: my Delivery card',await ev(()=>document.querySelector('.dv-nm')&&/Festival [AB]/.test(document.querySelector('.dv-nm').value)));
  await shot('p13-end');
};
