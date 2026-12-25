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

  // Festival rule sheets moved to the account on Dec 25, with a film's own exceptions: fsheet, fteam and fbefore test them.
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
