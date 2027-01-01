// 1.8 part 2, the 18 homes (agreed Dec 20): each fact edited in one place; where it only shows, a click opens its home at
// the field and the header's back button returns. Mouse first, then keys; every link twice; leave and come back; refresh.
export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);const BL=!!process.env.BLANK,PH=+(process.env.W||1440)<700;
 const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1200)};
 const focusIs=async q=>ev(q=>{const a=document.activeElement;return !!a&&a.matches(q)},q);
 const backBtn=()=>page.locator('.gtop .gback:visible');
 const ONLY=(process.env.ONLY||'').split(',').filter(Boolean),want=k=>!ONLY.length||ONLY.includes(k);
 if(BL){await ev(()=>GroveShell.newProduction());await w(1000);await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-28')});await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&document.querySelector('#gShell:not([hidden])'));await w(3500)}
 const D=await ev(()=>Object.keys(DAYS).map(Number).sort((a,b)=>a-b));const d2=D[1]||D[0];
 if(want('1')&&D.length){
  // ---- 1. on-set call and meal live in the Schedule; Days shows them
  await tool('call','Days');await ev(d=>GroveCall.day(d),d2);await w(500);await shot('1-start');
  ok('1 Days: no on-set or meal box to type in',await page.locator('input[aria-label="On-set crew call"],input[aria-label="Meal time"]').count()===0);
  const sq=await ev(d=>GroveCall.model(d).sq,d2);
  for(let r=1;r<3;r++){await page.locator('.cs-tile',{hasText:'ON-SET CREW CALL'}).locator('.ggo').click();await w(1500);
   ok('1 on-set call opens its home '+r,await ev(()=>GroveBoard.tool())===(sq?'seq':'sched'));
   ok('1 cursor in the crew call field '+r,await focusIs(sq?'.sqdh input':'#pp input'),await ev(()=>document.activeElement&&document.activeElement.outerHTML.slice(0,120)));
   if(r===1)await shot('1-home');ok('1 back button shows '+r,await backBtn().count()===1);await backBtn().click();await w(1200);
   ok('1 back on Days, same day '+r,await ev(()=>GroveBoard.tool()==='call'&&page==='Days')&&await ev(()=>GroveCall.getDay())===d2)}
  // typing the call in its home moves the call sheet
  await page.locator('.cs-tile',{hasText:'ON-SET CREW CALL'}).locator('.ggo').click();await w(1500);
  const was=await ev(d=>GroveCall.model(d).onset,d2);await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('6:30 AM');await page.keyboard.press('Tab');await w(600);
  await backBtn().click();await w(1200);ok('1 typed in the Schedule, Days follows',await ev(d=>GroveCall.model(d).onset,d2)===390,[was,await ev(d=>GroveCall.model(d).onset,d2)]);
  const ml=page.locator('.cs-tile',{hasText:'MEAL'}).locator('.ggo');
  for(let r=1;r<3;r++){await ml.click();await w(1500);ok('1 meal opens its home '+r,await ev(()=>GroveBoard.tool())===(sq?'seq':'sched'));
   ok('1 the meal is picked '+r,BL||await ev(()=>!!document.querySelector('.ggo-on')||!!document.querySelector('tr.ban.MEAL.sel')||/MEAL/i.test((document.activeElement||{}).value||'')));
   await backBtn().click();await w(1200);ok('1 back from meal '+r,await ev(()=>page==='Days'))}
  // the Schedule tab: the crew call and meal rows show, they don't take typing
  await page.locator('.schtabs button',{hasText:/^Schedule/}).click();await w(400);
  ok('1 Schedule tab: crew call row links home',await page.locator('tr.ban .ggo').count()>=1);
  ok('1 + Row has no Meal',await ev(()=>{GroveCall.menu();return ![...document.querySelectorAll('.cs-menu .m button')].some(b=>/^Meal$/.test(b.textContent))}));
  await ev(()=>GroveCall.menu());await w(200);
  await ev(()=>GroveCall.tab('sch'));await w(300);
  const tab=await ev(()=>GroveCall.getTab());await page.locator('tr.ban .ggo').first().click();await w(1400);await backBtn().click();await w(1200);
  ok('1 back keeps the tab',await ev(()=>GroveCall.getTab())===tab);await ev(()=>GroveCall.tab('day'));await w(300);
  // crew call: typed on Days; Travel only shows it
  const cc=page.locator('input[aria-label="Crew call"]');await cc.click();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('5:45 AM');await page.keyboard.press('Tab');await w(600);
  ok('1 crew call typed on Days',await ev(d=>GroveCall.model(d).crewCall,d2)===345);
  await tool('call','Travel');await ev(d=>GroveTravel.day(d),d2);await w(600);
  ok('1 Travel: no crew call box',await page.locator('input[data-fk="cc"]').count()===0);
  const tcc=page.locator('.jb-ml .ggo');
  if(await tcc.count()){for(let r=1;r<3;r++){await tcc.first().click();await w(1400);ok('1 Travel crew call → Days field '+r,await ev(()=>page==='Days')&&await focusIs('input[aria-label="Crew call"]'));
    await backBtn().click();await w(1200);ok('1 back to Travel, same day '+r,await ev(()=>page==='Travel')&&await ev(()=>GroveTravel.getDay())===d2)}}
  else ok('1 (no crew meet on this day: Travel shows no crew call)',true);
  // the Crew Meet is set in Travel; Days shows it
  await tool('call','Days');await ev(d=>GroveCall.day(d),d2);await w(500);
  ok('1 Days: no Crew Meet picker',await page.locator('select[onchange*="GroveCall.meet"]').count()===0);
  await page.locator('tr',{hasText:'Crew Meet'}).locator('.ggo').first().click();await w(1400);ok('1 Crew Meet → Travel',await ev(()=>page==='Travel'));await backBtn().click();await w(1200);
  // the on-set call moves after a crew call was typed: Days asks
  await ev(d=>{DAYS[d].call+=15},d2);await ev(()=>render());await w(500);
  const card=page.locator('.cs-mid button',{hasText:/^Move crew call to/});ok('1 Days asks when the on-set call moves',await card.count()===1);
  if(await card.count()){await card.click();await w(500);ok('1 moved with it',await ev(d=>GroveCall.model(d).crewCall,d2)===360)}
  await ev(d=>{DAYS[d].call-=15},d2);await ev(()=>render());await w(300);
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&GroveBoard.tool(),null,{timeout:60000});await w(3500);
  ok('1 refresh: crew call kept',await ev(d=>GroveCall.model(d).crewCall,d2)!==null);
  await shot('1-days')}
 if(want('2')){
  // ---- 2. nearest trains: the location's, with a note for one day
  await tool('loc','Shooting Locations');const L=await ev(()=>Object.keys(LOCS).find(n=>Object.keys(DAYS).some(k=>{try{return GroveCall.model(+k).locs.some(x=>x.n===n)}catch(x){return false}})));
  if(!L){ok('2 (no locations in a blank production)',true)}else{
  await tool('loc','Shooting Locations');await ev(n=>GrovePeople.pickLoc(n),L);await w(600);
  await page.locator('#gpl-trains').click();await page.keyboard.type('L at Bedford Av');await page.keyboard.press('Tab');await w(600);
  ok('2 trains on the location',await ev(n=>LOCS[n].trains,L)==='L at Bedford Av');
  const d=await ev(n=>{for(const k of Object.keys(DAYS)){try{if(GroveCall.model(+k).locs.some(x=>x.n===n))return +k}catch(x){}}return null},L);
  await tool('call','Days');await ev(d=>GroveCall.day(d),d);await w(500);
  ok('2 no Nearest trains box in Day info',await page.locator('.cs-f',{hasText:'NEAREST TRAINS'}).count()===0);
  const row=page.locator('.cs-t tr',{has:page.locator('b',{hasText:new RegExp('^'+L.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')})});const ti=row.locator('input[aria-label="Nearest trains"]'),tag=row.locator('td',{has:page.locator('input[aria-label="Nearest trains"]')}).locator('.cs-tag.on');ok('2 Days shows the location’s trains',await ti.inputValue()==='L at Bedford Av');
  for(let r=1;r<3;r++){await ti.click();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('G only this weekend');await page.keyboard.press('Tab');await w(500);
   ok('2 a note for this day '+r,await ev(d=>GroveCall.model(d).c.locO&&Object.values(GroveCall.model(d).c.locO).some(o=>o.trains==='G only this weekend'),d)&&await tag.count()===1);
   ok('2 the location keeps its own '+r,await ev(n=>LOCS[n].trains,L)==='L at Bedford Av');
   await tag.click();await w(500);ok('2 Today only clicked: back to the location’s '+r,await ti.inputValue()==='L at Bedford Av')}
  ok('2 the sheet prints it',await ev(d=>JSON.stringify(GroveCall.model(d).locs)&&document.body.innerHTML.includes('Bedford'),d))}}
 if(want('3')||want('4')||want('14')){
  await tool('loc','Shooting Locations');const L=await ev(()=>Object.keys(LOCS)[0]);
  if(!L)ok('3/4/14 (no locations in a blank production)',true);else{
  const open=async()=>{await tool('loc','Shooting Locations');await ev(n=>GrovePeople.pickLoc(n),L);await w(600)};
  // ---- 3. the location release is set in Clearances; Locations shows it
  await open();ok('3 no release select or date on Locations',await page.locator('select[onchange*="\'rel\'"],input[onchange*="\'relAt\'"]').count()===0);
  const rl=page.locator('.gp-f',{hasText:'Location release'}).locator('.ggo');ok('3 the release shows',await rl.count()===1,await rl.count());
  for(let r=1;r<3;r++){await rl.click();await w(1500);ok('3 → its home in Clearances '+r,await ev(()=>GroveBoard.tool()==='clear'&&['Releases','Production Book'].includes(page)),await ev(()=>page));
   if(r===1)await shot('3-release');await backBtn().click();await w(1300);ok('3 back to Locations, same place open '+r,await ev(()=>page==='Shooting Locations')&&await page.locator('#gpl-name').count()===1)}
  // set it in Clearances, Locations follows
  const inB=await ev(n=>{const id='clr~loc~'+encodeURIComponent(n).replace(/\./g,'%2E');const r=GroveClear._k.relRows().find(x=>x.id===id);return r&&GroveClear._k.inBook(r)},L);
  if(!inB){await rl.click();await w(1500);await page.locator('.clp .steps button',{hasText:'Signed'}).click();await w(600);await backBtn().click();await w(1300);
   ok('3 signed in Clearances shows on Locations',/Signed/.test(await page.locator('.gp-f',{hasText:'Location release'}).innerText()))}
  // ---- 14. owner: name, phone and email
  await open();for(const [k,v] of [['n','Dale Hollis'],['p','(845) 555-0141'],['em','dale@example.com']]){await page.locator('#gpl-own'+k).click();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type(v);await page.keyboard.press('Tab');await w(400)}
  const o=await ev(n=>LOCS[n],L);ok('14 three fields saved',o.ownN==='Dale Hollis'&&o.ownP==='(845) 555-0141'&&o.ownE==='dale@example.com',o);ok('14 one line kept for printing',o.contact==='Dale Hollis · (845) 555-0141 · dale@example.com',o.contact);
  ok('14 Tab went name → phone → email',await ev(()=>document.activeElement&&document.activeElement.id)!=='gpl-ownn');
  // ---- 4. the Schedule's Locations panel only shows; its facts open Locations
  await tool('sched','Elements');await ev(n=>{elTab='Locations';locSel=n;render()},L);await w(700);
  ok('4 Schedule panel: nothing to type',await page.locator('#pp input,#pp textarea').count()===0,await page.locator('#pp input,#pp textarea').count());
  ok('4 owner shows',/Dale Hollis/.test(await page.locator('#pp').innerText()));
  for(let r=1;r<3;r++){await page.locator('#pp .f',{hasText:'Owner'}).locator('.ggo').click();await w(1500);ok('4 owner → Locations field '+r,await ev(()=>page==='Shooting Locations')&&await focusIs('#gpl-ownn'));await backBtn().click();await w(1300);ok('4 back to Elements '+r,await ev(()=>GroveBoard.tool()==='sched'))}
  await page.locator('#pp .sec',{hasText:'Availability'}).locator('.ggo').click();await w(1500);ok('4 availability → Locations',await page.locator('#gpl-av').count()===1);
  await page.locator('#gpl-av input[type=date]').first().fill('2026-12-29');await page.locator('#gpl-av button',{hasText:'Add'}).click();await w(600);
  ok('4 availability added on Locations',await ev(n=>(LOCS[n].av||[]).length,L)>=1);await backBtn().click();await w(1300);ok('4 the Schedule shows it',/Unavailable|Only|Not before/.test(await page.locator('#pp').innerText()));
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&GroveBoard.tool(),null,{timeout:60000});await w(3500);await tool('loc','Shooting Locations');
  ok('14/4 refresh keeps them',await ev(n=>LOCS[n].ownE==='dale@example.com'&&(LOCS[n].av||[]).length>=1,L));await open();await shot('14-loc')}}

 if(want('5')||want('8')||want('6')){
  // ---- 5 + 8. one take list: a Cut makes the take (or takes over the one the supervisor began); Continuity circles it; Camera Reports only show it
  const pad=n=>String(n).padStart(2,'0'),tdy=(()=>{const t=new Date();return `${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}`})();
  await tool('live','Today');const D=await ev(()=>Object.keys(DAYS).map(Number).sort((a,b)=>a-b));
  let dT=await ev(t=>Object.keys(DAYS).map(Number).find(k=>DAYS[k].iso===t),tdy);
  if(dT==null&&D.length){dT=D[0];await ev(([k,t])=>{DAYS[k].iso=t;render()},[dT,tdy])}
  const hasShots=dT!=null&&await ev(d=>!!(SEQ.days&&SEQ.days[d]&&(SEQ.days[d].rows||[]).some(r=>r.t==='SHOT')),dT);
  if(!hasShots){ok('5/8 (no sequenced shots today in this production)',true)}else{
  await tool('live','Today');await ev(d=>GroveLive.day(d),dT);await w(700);
  // the shot that's up next
  const k=await page.locator('tr[data-lk]:not(.lv-done):not(.lv-cur), .lv-urow[data-lk]').first().getAttribute('data-lk').catch(()=>null);
  ok('5 a shot to roll',!!k);
  // the supervisor starts take 1 in Continuity before anyone cuts
  await tool('onset','Continuity');await ev(d=>GroveOnset.day(d),dT);await w(700);
  const tracked0=await ev(d=>GroveOnset.tracked(d),dT);
  const vn=page.locator(`input[data-k="v:${k}:note"]`);const hadV=await vn.count();
  if(hadV){await vn.click();await page.keyboard.type('soft focus at the end');await page.keyboard.press('Tab');await w(600)}
  const n0=await ev(([d,k])=>GroveOnset.rec(d).takes.filter(t=>t.s===k).length,[dT,k]);
  // roll and cut on the Day Tracker
  await tool('live','Today');await ev(d=>GroveLive.day(d),dT);await w(700);
  const dn=page.locator('.lv-curx button, .lv-pc2 button',{hasText:/^Done$/});if(await dn.count()){await dn.first().click();await w(800)}
  // banners before the shot (the meal): Start, then Finish
  for(let i=0;i<3;i++){const bs=page.locator('tr.lv-ban button, .lv-urow.ban button',{hasText:/^Start$/});if(!await bs.count())break;await bs.first().click();await w(700);const bf=page.locator('button:visible',{hasText:/^Finish$/});if(await bf.count()){await bf.first().click();await w(700)}}
  const st=page.locator(`[data-lk="${k}"] button`,{hasText:/^Start$/});ok('5 Start on the next shot',await st.count()===1);if(await st.count()){await st.click();await w(600)}
  for(let r=1;r<3;r++){const roll=page.locator('button.lv-roll').first();if(!await roll.count()){ok('5 ROLL button',false);break}
   await roll.click();await w(1300);await page.locator('button.lv-cut').first().click();await w(800)}
  const L1=await ev(([d,k])=>GroveOnset.rec(d).takes.filter(t=>t.s===k).map(t=>({n:t.n,len:t.len,note:t.note||''})),[dT,k]);
  ok('5 two Cuts = two takes, nothing twice',L1.length===Math.max(2,n0+(hadV?1:2))&&new Set(L1.map(t=>t.n)).size===L1.length,L1);
  if(hadV)ok('5 the Cut took over the take begun in Continuity',L1.some(t=>t.n===1&&t.len!=null&&/soft focus/.test(t.note)),L1);
  ok('5 the Day Tracker counts them once',await ev(([d,k])=>{const M=GroveLive.model(d);const r=M.rows.find(x=>x.k===k);return r&&r.tc},[dT,k])===L1.length);
  // Continuity: no new takes by hand while the tracker runs; circling stays here
  await tool('onset','Continuity');await ev(d=>GroveOnset.day(d),dT);await w(700);
  /* Stage B (3), Dec 24: the paper can enter its own takes while the tracker runs; a mismatch is a Difference */ok('5 tracker running: + Take stays',await page.locator('.os-add').count()>0);
  const last=page.locator(`input[data-k$=":note"]`).filter({hasNot:page.locator('xx')});
  const tk=await ev(([d,k])=>GroveOnset.rec(d).takes.filter(t=>t.s===k).sort((x,y)=>x.n-y.n).map(t=>t.id),[dT,k]);
  const li=page.locator(`input[data-k="${tk.at(-1)}:note"]`);await li.click();await page.keyboard.type('keeper');await page.keyboard.press('Enter');await w(600);
  ok('8 Return on the last take adds the next one',await ev(([d,k])=>GroveOnset.rec(d).takes.filter(t=>t.s===k).length,[dT,k])===tk.length+1);
  const cb=page.locator(`button[data-tk="${tk[0]}"]`);for(let r=1;r<3;r++){await cb.click();await w(500);ok('8 circle in Continuity '+r,await ev(([d,id])=>!!GroveOnset.rec(d).takes.find(t=>t.id===id).c,[dT,tk[0]])===(r===1))}
  await cb.click();await w(500);
  // Camera Reports: the circle only shows; a click opens Continuity at that take; back returns
  await tool('onset','Camera Reports');await ev(d=>GroveOnset.day(d),dT);await w(700);
  const cc=page.locator('.os-log button.os-circ').first();
  if(await cc.count()){const on0=await ev(([d,id])=>!!GroveOnset.rec(d).takes.find(t=>t.id===id).c,[dT,tk[0]]);
   for(let r=1;r<3;r++){await cc.click();await w(1500);ok('8 camera circle → Continuity '+r,await ev(()=>page==='Continuity')&&await focusIs('button[data-tk]'));
    ok('8 the click changed nothing '+r,await ev(([d,id])=>!!GroveOnset.rec(d).takes.find(t=>t.id===id).c,[dT,tk[0]])===on0);
    if(r===1)await shot('8-cont');ok('8 back button '+r,await backBtn().count()===1);await backBtn().click();await w(1200);ok('8 back on Camera Reports '+r,await ev(()=>page==='Camera Reports'))}}
  else ok('8 (no camera on these takes)',true);
  // keys: Tab to the circle and Space circles it
  await tool('onset','Continuity');await ev(d=>GroveOnset.day(d),dT);await w(600);await page.locator(`input[data-k="${tk[0]}:t"]`).click();await page.keyboard.press('Shift+Tab');
  ok('8 Tab reaches the circle',await focusIs('button[data-tk]'));
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&GroveBoard.tool(),null,{timeout:60000});await w(3500);
  ok('5 refresh: the takes stay one list',await ev(([d,k])=>{const n=GroveOnset.rec(d).takes.filter(t=>t.s===k).map(t=>t.n);return n.length===new Set(n).size&&n.length},[dT,k])===tk.length+1);
  // ---- 6. added scenes: the Day Tracker's, shown on the DPR, which adds them only when the tracker didn't run
  const other=await ev(d=>{const have=new Set((GroveCall.model(d).scenes||[]).map(r=>String(r.sc)));return Object.keys(S).find(k=>!have.has(String(k)))},dT);
  if(other){await tool('live','Today');await ev(d=>GroveLive.day(d),dT);await w(600);
   await page.locator('.lv-bar button, .lv-prow button',{hasText:'+ Shot'}).first().click();await w(400);
   await page.locator('.lv-pop select, .lv-ppop select').first().selectOption(String(other));await w(500);await page.locator('#lvAct').click();await page.keyboard.type('Walk to the car');await page.keyboard.press('Enter');await w(700);
   ok('6 added on the Day Tracker',await ev(([d,sc])=>GroveLive.addedSc(d).some(x=>x.sc===String(sc)),[dT,other]));
   await tool('dpr','Daily Reports');await ev(d=>{GroveDPR.day&&GroveDPR.day(d)},dT);await w(700);
   ok('6 DPR: no + Scene for added while the tracker ran',await page.locator('select[data-k="ws:add"]').count()===0);
   const ch=page.locator('.dq-cell[data-s="prog"] td[data-sp="Added"] .ggo',{hasText:String(other)});ok('6 DPR shows the tracker’s added scene',await ch.count()===1);
   if(await ch.count())for(let r=1;r<3;r++){await ch.click();await w(1500);ok('6 → the Day Tracker at that shot '+r,await ev(()=>GroveBoard.tool()==='live'));
    await backBtn().click();await w(1300);ok('6 back to the DPR '+r,await ev(()=>GroveBoard.tool()==='dpr'))}
   await shot('6-dpr')}
  // a day with no tracking: the DPR adds it
  const apv=await ev(()=>Object.keys(DAYS).map(Number).filter(d=>{const r=GroveShell.handle().get('dpr~'+d);return r&&r.d&&r.d.appr}));const dN=D.find(x=>x!==dT&&!apv.includes(x));if(dN!=null){await tool('dpr','Daily Reports');await ev(d=>{GroveDPR.day&&GroveDPR.day(d)},dN);await w(700);
   const tr=await ev(d=>GroveLive.has(d),dN);if(!tr){
    ok('6 untracked day: the DPR has + Scene',await page.locator('select[data-k="ws:add"]').count()===1)}}
  }}
 if(want('7')){
  // ---- 7. the DPR's talent releases read Clearances
  await tool('dpr','Daily Reports');const d=await ev(()=>Object.keys(DAYS).map(Number).sort((a,b)=>a-b)[0]);if(d==null)ok('7 (no days)',true);else{
  await tool('dpr','Daily Reports');await ev(d=>{GroveDPR.day&&GroveDPR.day(d)},d);await w(800);
  const cf=page.locator('.dp-top button.dp-b.o',{hasText:'Confirm'});if(await cf.count()){await cf.click();await w(800)}
  await page.locator('button[onclick="GroveDPR.side(\'back\')"]').first().click();await w(800);
  ok('7 no typed Where it’s filed / missing on the talent log',await page.locator('input[data-k^="tl:"][data-k$=":w"],select[data-k^="tl:"]').count()===0);
  const lk=page.locator('.ggo[title="Release · Clearances"]').first();
  if(await lk.count()){for(let r=1;r<3;r++){await lk.click();await w(1500);ok('7 → the release in Clearances '+r,await ev(()=>GroveBoard.tool()==='clear'&&page==='Releases'));if(r===1)await shot('7-clear');
    await backBtn().click();await w(1300);ok('7 back to the DPR '+r,await ev(()=>GroveBoard.tool()==='dpr'))}
   // sign it in Clearances; the DPR follows
   await lk.click();await w(1500);await page.locator('.clp .steps button',{hasText:'Signed'}).click();await w(600);await page.locator('.clp input[onchange*="\'kept\'"]').click();await page.keyboard.type('Binder B');await page.keyboard.press('Tab');await w(500);
   await backBtn().click();await w(1300);ok('7 the DPR shows Clearances’ filing',/Binder B/.test(await page.locator('body').innerText()))}
  else ok('7 (no cast on this day)',true)}}

 const refresh=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&GroveBoard.tool(),null,{timeout:60000});await w(3500)};
 const twice=async(name,loc,home,backOk)=>{for(let r=1;r<3;r++){await loc().click();await w(1500);ok(name+' → its home '+r,await ev(home.t)&&(!home.f||await focusIs(home.f)),await ev(()=>[GroveBoard.tool(),page,document.activeElement&&document.activeElement.outerHTML.slice(0,90)]));
   if(r===1)await shot(name.split(' ')[0]+'-home');ok(name+' back button '+r,await backBtn().count()===1);await backBtn().click();await w(1300);ok(name+' back where it was '+r,await ev(backOk))}};
 if(want('9')){
  // ---- 9. Needs' From is picked from the Budget's vendors; a new name typed there joins that list
  await tool('needs','Needs');const id=await ev(()=>{const h=GroveBoard.handle();const r=h.all('nd').find(x=>x.d&&!x.d.cut);return r&&r.id});
  if(!id)ok('9 (no needs in this production)',true);else{
  await ev(id=>GroveNeeds.pick(id),id);await w(700);
  const cb=page.locator('.gcbi[data-cb="ven"]');ok('9 From is a pick-or-type box',await cb.count()===1);
  for(let r=1;r<3;r++){await cb.click();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('Hudson Grip '+r);await w(300);
   ok('9 Create offered '+r,await page.locator('.gcbl .o.nw').count()===1);await page.keyboard.press('Tab');await w(700);
   ok('9 saved on the need '+r,await ev(id=>GroveBoard.handle().get(id).d.from,id)==='Hudson Grip '+r);ok('9 joined the Budget’s vendors '+r,await ev(n=>GroveBB.vendorNames().includes(n),'Hudson Grip '+r))}
  await cb.click();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('Hudson Grip 1');await w(300);ok('9 the list finds it',await page.locator('.gcbl .o',{hasText:'Hudson Grip 1'}).count()>=1);
  await page.keyboard.press('Enter');await w(600);ok('9 Return picks',await ev(id=>GroveBoard.handle().get(id).d.from,id)==='Hudson Grip 1');
  await tool('call','Days');await tool('needs','Needs');await ev(id=>GroveNeeds.pick(id),id);await w(600);ok('9 leave and come back',await page.locator('.gcbi[data-cb="ven"]').inputValue()==='Hudson Grip 1');
  await refresh();await tool('needs','Needs');ok('9 refresh keeps the vendor',await ev(()=>GroveBB.vendorNames().includes('Hudson Grip 2')))}}
 if(want('10')){
  // ---- 10. a rental's days come from the shoot days its Equipment line is used; pickup and return can change
  if(!BL||await ev(()=>Object.keys(DAYS).length)){await tool('seq','Equipment');const ad=page.locator('button.eqlink',{hasText:'+ Item'}).first();
   if(await ad.count()){await ad.click();await w(400);await page.keyboard.type('Test Dolly');await page.keyboard.press('Enter');await w(700);
    await tool('needs','Gear');const sb=page.locator('tr',{hasText:'Test Dolly'}).locator('button',{hasText:'Source'});if(await sb.count()){await sb.click();await w(800)}}}
  await tool('needs','Gear');const id=await ev(()=>{const h=GroveBoard.handle();const r=h.all('nd').find(x=>x.d&&x.d.gear&&x.d.gk&&!x.d.cut&&GroveNeeds.gearDays(x.id).length>0);return r&&r.id});
  if(!id)ok('10 (no sourced gear in this production)',true);else{
  if(!await page.locator('.nx-pn input.nx-nm').count()||await page.locator('.nx-pn input.nx-nm').inputValue()!==await ev(id=>GroveBoard.handle().get(id).d.n,id)){await page.locator(`[onclick*="GroveNeeds.pick"]`,{hasText:await ev(id=>GroveBoard.handle().get(id).d.n,id)}).first().click();await w(700)}
  const dy=page.locator('.nx-pn input[aria-label="Days"]');if(await dy.count()&&await dy.inputValue()){await dy.click();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.press('Backspace');await page.keyboard.press('Tab');await w(700)}
  ok('10 days worked out, dashed',await dy.count()===1&&await dy.evaluate(i=>i.classList.contains('da')&&!!i.value),await dy.evaluate(i=>[i.className,i.placeholder]).catch(()=>null));
  const pu=page.locator('.nx-pn input[aria-label="Pick Up On"]');const auto=await pu.inputValue();ok('10 pickup worked out (dashed)',!!auto&&await pu.evaluate(i=>i.classList.contains('da')),auto);
  const eq0=await ev(()=>JSON.stringify(SEQ.gear.items));
  await pu.fill('2026-12-15');await pu.dispatchEvent('change');await w(700);ok('10 pickup typed: solid',await ev(id=>GroveBoard.handle().get(id).d.pu,id)==='2026-12-15'&&!await page.locator('.nx-pn input[aria-label="Pick Up On"]').evaluate(i=>i.classList.contains('da')));
  ok('10 Equipment unchanged (on-set days only)',await ev(()=>JSON.stringify(SEQ.gear.items))===eq0);
  await page.locator('.nx-pn input[aria-label="Pick Up On"]').fill('');await page.locator('.nx-pn input[aria-label="Pick Up On"]').dispatchEvent('change');await w(700);
  ok('10 cleared: worked out again',await page.locator('.nx-pn input[aria-label="Pick Up On"]').inputValue()===auto);
  const rt=page.locator('.nx-pn input[aria-label="Return By"]');if(await rt.count())ok('10 return worked out',!!await rt.inputValue());await shot('10-gear')}}
 if(want('11')){
  // ---- 11. invite: pick from People, or type any email
  // someone in People with an email first (her way: Roster › the person › Email)
  await tool('people','Roster');const pr=page.locator('.gpt tr.r').first();if(await pr.count()){await pr.click();await w(700);const em=page.locator('input[oninput*="\'email\'"]:visible').first();
   if(await em.count()){await em.click();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('pickme@example.com');await page.keyboard.press('Tab');await w(900)}}
  await ev(()=>GroveTeam.members());await w(1200);const E=page.locator('#gtE');await E.click();await w(1500);
  const nm=await ev(()=>{const R=GrovePeople.contacts().filter(r=>r.email);return R.length?R[0].n:''});
  if(nm){for(let r=1;r<3;r++){await E.click();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type(nm.slice(0,4));await w(300);
    ok('11 People listed '+r,await page.locator('#gtPk:not([hidden]) .o').count()>=1);await page.keyboard.press('Enter');await w(300);ok('11 their email filled '+r,/@/.test(await E.inputValue()))}}
  else ok('11 (no one in People has an email)',true);
  await E.click();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('advisor@nyu.edu');await w(300);ok('11 a typed email stands',await E.inputValue()==='advisor@nyu.edu'&&await page.locator('#gtPk').isHidden());
  await page.keyboard.press('Escape');await shot('11-invite')}
 if(want('12')){
  // ---- 12. a walk-on added in Clearances joins Casting's list; Clearances shows the person, Casting holds them
  await tool('clear','Releases');const add=page.locator('.cl-add[aria-label="Add a background person"]');
  if(!await add.count()){const g=page.locator('summary,button,.cl-gh',{hasText:'Background'}).first();if(await g.count()){await g.click();await w(400)}}
  if(!await add.count())ok('12 (no Background group here)',true);else{
  await add.click();await page.keyboard.type('Walk On Wendy');await page.keyboard.press('Enter');await w(900);
  const cid=await ev(()=>{const h=GroveBoard.handle();const r=h.all('cand').find(x=>x.d&&x.d.name==='Walk On Wendy');return r&&r.id});ok('12 joined Casting',!!cid);
  ok('12 one row in Clearances',await ev(()=>GroveClear._k.relRows().filter(r=>r.n==='Walk On Wendy').length)===1);
  if(await ev(()=>{const r=GroveClear._k.relRows().find(r=>r.n==='Walk On Wendy');return GroveClear._k.inBook(r)})){await tool('clear','Production Book');const dt=page.locator('details:has(tr:has-text("Walk On Wendy"))').first();if(await dt.count()&&!await dt.evaluate(d=>d.open))await dt.locator(':scope>summary').click();await w(400)}
  await page.locator('tr',{hasText:'Walk On Wendy'}).first().click();await w(700);
  ok('12 name only shows here',await page.locator('.clp .hd .ggo').count()>=1&&await page.locator('.clp input.nm').count()===0);
  await twice('12 name',()=>page.locator('.clp .hd .ggo').first(),{t:()=>GroveBoard.tool()==='people'&&page==='Casting',f:'input[aria-label="Name"]'},()=>GroveBoard.tool()==='clear');
  await tool('people','Casting');await ev(()=>GroveCast.openRole('b:WALK-ONS'));await w(800);
  await ev(c=>GroveCast.pick(c,encodeURIComponent('b:WALK-ONS')),cid);await w(400);await page.locator('#cwp-min').click();await w(600);
  await tool('clear','Releases');ok('12 minor set in Casting shows in Clearances',await ev(()=>GroveClear._k.relRows().find(r=>r.n==='Walk On Wendy').minor===true));
  await refresh();await tool('clear','Releases');ok('12 refresh: still one',await ev(()=>GroveClear._k.relRows().filter(r=>r.n==='Walk On Wendy').length)===1)}}
 if(want('13')){
  // ---- 13. the union agreement lives in Settings › Production Details; Casting's project facts read live
  await ev(()=>GroveTeam.settings('details'));await w(1000);const sel=page.locator('select[data-f="agreement"]');ok('13 agreement in Production Details',await sel.count()===1);
  await sel.selectOption('STUDENT');await w(800);
  await tool('people','Casting');await ev(()=>GroveCast.view('Breakdown'));await w(800);
  const u=page.locator('#cwx-union');ok('13 Casting shows it',/Student Film/.test(await u.innerText().catch(()=>'')));
  ok('13 no typed title / producer / director / dates / place',await page.locator('.cw-bd [data-cc="proj"][data-k="title"],.cw-bd [data-cc="proj"][data-k="producer"],.cw-bd [data-cc="proj"][data-k="director"],.cw-bd [data-cc="proj"][data-k="shoot"],.cw-bd [data-cc="proj"][data-k="place"],.cw-bd [data-cc="proj"][data-k="union"]').count()===0);
  await u.click();await w(1300);ok('13 union → Settings field',await focusIs('select[data-f="agreement"]'));
  await tool('budget','Budget');await ev(()=>{try{GroveBB.tab&&GroveBB.tab('Setup')}catch(x){}});await w(800);
  ok('13 the Budget reads it',await ev(()=>GroveBB.agreement())==='STUDENT');
  if(await page.locator('.bb-agf .ggo').count())ok('13 the Budget setup shows it',/Student Film/.test(await page.locator('.bb-agf').innerText()));
  await ev(()=>GroveTeam.settings('details'));await w(800);await page.locator('select[data-f="agreement"]').selectOption('');await w(600);
  ok('13 back to non-union',await ev(()=>GroveDetails.get('agreement'))==='');await shot('13-settings')}
 if(want('15')){
  // ---- 15. the map: a set's address is its location's; minutes are Travel's; nearby places read their homes
  await tool('call','Travel');const d=await ev(()=>{const K=Object.keys(DAYS).map(Number);const m=k=>{try{return GroveTMap.model(k)}catch(x){return null}};return K.find(k=>{const M=m(k);return M&&M.moves.length>0})??K.find(k=>{const M=m(k);return M&&M.pins.length>0})});
  if(d==null)ok('15 (no located sets)',true);else{
  await ev(d=>GroveTravel.day(d),d);await ev(()=>GroveTMap.setTab('map'));await w(1500);
  ok('15 no address box on a set',await page.locator('.tm-side .tm-row[data-row^="loc:"] input.tm-ad').count()===0);
  const af=page.locator('.tm-side .tm-row[data-row^="loc:"] .tm-fact .ggo').first();
  await twice('15 address',()=>page.locator('.tm-side .tm-row[data-row^="loc:"] .tm-fact .ggo').first(),{t:()=>page==='Shooting Locations',f:'#gpl-address'},()=>page==='Travel');
  const M=await ev(d=>{const M=GroveTMap.model(d);return {mv:M.moves.map(m=>({a:m.leg.a,b:m.leg.b,md:m.leg.md,at:m.leg.at,min:m.min})),pl:M.places.map(p=>({id:p.id,live:!!p.live}))}},d);
  if(M.mv.length){const m=M.mv[0];await ev(m=>GroveTravel.legSet(m.a,m.b,m.md,m.at,25),m);await w(400);ok('15 the map shows Travel’s minutes',await ev(d=>GroveTMap.model(d).moves[0].min,d)===25)}
  else ok('15 (no move on this day)',true);
  ok('15 nearby places come from their homes',M.pl.every(p=>p.live||!/^au:/.test(p.id)));
  const lp=page.locator('.tm-side .tm-row[data-row^="pl:au:"] .tm-names .ggo').first();
  if(await lp.count())await twice('15 place',()=>page.locator('.tm-side .tm-row[data-row^="pl:au:"] .tm-names .ggo').first(),{t:()=>GroveBoard.tool()==='loc'},()=>page==='Travel');
  await shot('15-map');await ev(()=>GroveTMap.setTab('plan'))}}
 if(want('16')){
  // ---- 16. copies of the footage: Post Schedule; Delivery's Archive shows them
  await tool('deliv','Archive');ok('16 no copies box in Archive',await page.locator('input[aria-label="Copies to keep"]').count()===0);
  await twice('16 copies',()=>page.locator('.dv-card2 .ggo').first(),{t:()=>GroveBoard.tool()==='postsch',f:'.ps-cpy input'},()=>GroveBoard.tool()==='deliv'&&page==='Archive');
  await page.locator('.dv-card2 .ggo').first().click();await w(1300);await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('3');await page.keyboard.press('Tab');await w(600);
  await backBtn().click();await w(1200);ok('16 typed in Post Schedule, Archive shows it',(await page.locator('.dv-card2 .ggo').innerText()).trim()==='3')}
 if(want('17')){
  // ---- 17. the pickup call sheet's hospital is the location's
  const L=await ev(()=>{const k=Object.keys(LOCS).find(n=>LOCS[n].hosp);return k||Object.keys(LOCS)[0]||null});
  if(!L)ok('17 (no locations)',true);else{
  await tool('postsch','Finishing');await ev(l=>GrovePost.cs('2027-01-10',l),L);await w(900);
  ok('17 no typed hospital',await page.locator('input[aria-label="Nearest hospital"]').count()===0);
  await twice('17 hospital',()=>page.locator('.ps-fact .ggo[title^="Nearest hospital"]').first(),{t:()=>page==='Shooting Locations',f:'#gpl-hosp'},()=>GroveBoard.tool()==='postsch')}}
 if(want('18')){
  // ---- 18. press clip "Cleared to use" is Delivery's; the Festival Plan's press log shows it
  await tool('deliv','Press Kit');const pseg=page.locator('button[onclick*="pkSeg"]',{hasText:/^Press$/});if(await pseg.count()){await pseg.click();await w(600)}
  let has=await ev(()=>(GroveDeliv.pressKit().clips||[]).length);
  if(!has){const a=page.locator('input[aria-label="Add a press clip"]');if(!await a.count()){const g=page.locator('details.dv-g summary',{hasText:'Press clips'});if(await g.count()){await g.click();await w(300)}}
   if(await a.count()&&!await a.isVisible()){const g=page.locator('details.dv-g summary',{hasText:'Press clips'});if(await g.count()){await g.click();await w(300)}}
   if(await a.count()){await a.click();await page.keyboard.type('Variety');await page.keyboard.press('Enter');await w(800)}}
  has=await ev(()=>(GroveDeliv.pressKit().clips||[]).length);
  if(!has)ok('18 (press clips not reachable here)',true);else{
  await tool('fest','Screenings');const g=page.locator('details.fp-g summary',{hasText:'Press log'});if(await g.count()&&!await page.locator('.fp-ck .ggo').first().isVisible().catch(()=>false)){await g.click();await w(300)}
  ok('18 no checkbox in the press log',await page.locator('.fp-ck input[type=checkbox]').count()===0);
  await twice('18 cleared',()=>page.locator('.fp-ck .ggo').first(),{t:()=>GroveBoard.tool()==='deliv'&&page==='Press Kit',f:'input[data-clid]'},()=>GroveBoard.tool()==='fest');
  await page.locator('.fp-ck .ggo').first().click();await w(1300);await page.keyboard.press('Space');await w(600);await backBtn().click();await w(1200);
  const g2=page.locator('details.fp-g summary',{hasText:'Press log'});if(!await page.locator('.fp-ck .ggo').first().isVisible().catch(()=>false)&&await g2.count()){await g2.click();await w(300)}
  ok('18 ticked in Delivery shows here',/Cleared to use/.test(await page.locator('.fp-ck').first().innerText()));await shot('18-fest')}}
 ok('no page errors',!errs.length,errs.slice(0,3));
};
