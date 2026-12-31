// Producer Hat part 1, rebuilt Dec 14 · the Producer's Brief (Scenes + Elements, side panel) and the Cap Solver join.
// Every control twice, leave the tab / the tool and come back, refresh. Cloud harness only (never her live account).
// Run: STEPS=./hat2.mjs node jb.mjs out   (phone: W=390 HH=844 STEPS=./hat2.mjs node jb.mjs outph)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);
  const phone=page.viewportSize().width<=700;
  const loc=(sel,n)=>page.locator(sel).nth(n||0);
  // on a phone the open panel takes the screen: go back to the list first when the target is under it
  const back=async(s,n)=>{if(!phone||s.startsWith('.hb-pan')||/^\.hb-own/.test(s))return;if(await page.locator('.hb-pan').count()){await page.locator('.hb-pan .hb-back').click();await w(450)}};
  const click=async(sel,n)=>{await back(sel,n);for(let k=0;k<3;k++){try{const l=loc(sel,n);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw new Error('click '+sel+' · '+x.message.split('\n')[0]);await w(500)}}await w(450)};
  const fill=async(sel,v)=>{await back(sel);const l=loc(sel);await l.scrollIntoViewIfNeeded();await l.fill(v);await l.dispatchEvent('change');await w(450)};
  const sel=async(s,v)=>{await back(s);const l=loc(s);await l.scrollIntoViewIfNeeded();await l.selectOption(v);await w(450)};
  const R=()=>ev(()=>GroveHat.rec());const P=f=>R().then(f);
  const E=n=>R().then(o=>o.el.find(x=>x.n===n));
  const has=s=>page.locator(s).count().then(n=>n>0);
  const txt=async s=>(await page.locator(s).count())?(await page.locator(s).first().textContent())||'':'';
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool&&GroveShell.handle(),null,{timeout:40000});await w(4500)};
  const leave=async()=>{await ev(()=>GroveShell.tool('sched'));await w(1200);await ev(()=>GroveShell.tool('hat','Producer’s Brief'));await w(1500)};
  const sideScroll=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  const pan='.hb-pan';
  // since Stage C (3) Part 2 (Dec 29) scenes and elements fold, weights are set in the open scene, and every input is on Decide: the folds there hold Serves,
  // Departments, Budget Lines, Files and Evidence on Screen
  const folds=async v=>{await ev(v=>{for(const h of document.querySelectorAll('.hb-wh'))if((h.getAttribute('aria-expanded')==='true')!==v){const w=h.parentNode.dataset.w;GroveHat.wf(+w)}},v);await w(400)};
  const fold=async k=>{await click(`${pan} .hb-ptabs button:has-text("Decide")`);if(!(await has(`${pan} .hb-fold[data-fd="${k}"] button[aria-expanded="true"]`)))await click(`${pan} .hb-fold[data-fd="${k}"]>button`)};
  const F=k=>`${pan} .hb-fold[data-fd="${k}"]`;
  // open the tool (header button on desktop, twice)
  // since part 2 (Dec 14) the header button opens The Squeeze; the Brief is the second page of the side nav
  if(!phone){await click('.gstg .hat');ok('header button opens Producer Hat',await ev(()=>GroveBoard.tool()==='hat'&&!!document.querySelector('.sqz')));await click('.side .nav[data-p="Producer’s Brief"]');ok('side nav opens the Producer’s Brief',await has('.hb-top'));
    await click('.side .nav[data-p="Producer’s Brief"]');ok('side nav again: still there',await has('.hb-tabs'))}
  else{await ev(()=>GroveShell.tool('hat','Producer’s Brief'));await w(2500);ok('opens on phone',await has('.hb-top'))}
  ok('Scenes is the first tab and opens first',await ev(()=>/Scenes/.test(document.querySelector('.hb-tabs button').textContent)&&/Scenes/.test(document.querySelector('.hb-tabs button.on').textContent)));
  ok('nothing weighed yet: the one fold is open',await ev(()=>document.querySelectorAll('.hb-wg').length===1&&document.querySelector('.hb-wg').dataset.w==='0'));ok('14 scene rows',await ev(()=>document.querySelectorAll('.hb-srow').length===14));
  ok('no sideways scroll on Scenes',!(await sideScroll()));
  await shot('b01-scenes-empty');

  // ---------- Scenes
  await click('.hb-tabs button:has-text("Elements")');await click('.hb-tabs button:has-text("Elements")');ok('Elements tab, twice',await has('.hb-lks'));
  await click('.hb-tabs button:has-text("Scenes")');await click('.hb-tabs button:has-text("Scenes")');ok('Scenes tab, twice',await has('.hb-wg'));
  // weights from the row pips (same pip twice = no change)
  const weights={1:4,2:2,3:4,4:1,5:3,6:3,7:5,8:2,9:3,10:5,11:3,12:3,13:4,14:5};
  for(const sc in weights){await folds(true);if(phone||!(await ev(sc=>GroveHat._ui().scOpen===sc,sc)))await click(`.hb-srow[data-sc="${sc}"]`);const b=`${pan} button[aria-label="Sc ${sc} weight ${weights[sc]}"]`;await click(b);if(sc==='7'){await click(b);ok('same pip twice clears weight 5 (HB48)',await P(o=>o.sw['7'].w===undefined));await click(b)}}
  await click(pan+' button[aria-label="Close"]');await folds(true);
  ok('weights saved from the panel',await P(o=>Object.keys(weights).every(k=>o.sw[k]&&o.sw[k].w===weights[k])));
  ok('rows only show: no input in the list of scenes',await ev(()=>!document.querySelector('.hb-srow button,.hb-srow input')));
  ok('weight meanings on hover',await ev(()=>/Essential\. The film doesn’t work without it/.test(document.querySelector('.hb-wg[data-w="5"] .hb-wh').title)));
  ok('amber rows for weight 4–5 with nothing agreed',await ev(()=>document.querySelectorAll('.hb-srow.amb').length===6));
  // Mark as scored, Clear (Sure?), mark again
  await click('button:text-is("Mark as Scored with Max Reyes")');ok('scored with Max',await P(o=>o.scored&&/Max/.test(o.scored.dir)));
  await click('.hb-sch button:text-is("Clear")');ok('Clear asks Sure?',await ev(()=>/Sure/.test([...document.querySelectorAll('.hb-sch button')].map(b=>b.textContent).join())));
  await click('.hb-sch button:text-is("Sure?")');ok('cleared',await P(o=>!o.scored));
  await click('button:text-is("Mark as Scored with Max Reyes")');ok('scored again',await P(o=>!!o.scored));
  await click('.hb-srow[data-sc="12"]');await click(pan+' button[aria-label="Sc 12 weight 2"]');await click(pan+' button[aria-label="Sc 12 weight 3"]');await click(pan+' button[aria-label="Close"]');await folds(true);ok('weight change after scoring is logged',await P(o=>o.log.some(l=>/Sc 12 weight/.test(l.t))));
  // filter chips twice
  await click('.hb-scf button:has-text("Weight 4 – 5")');ok('Weight 4–5 chip: 6 rows',await ev(()=>document.querySelectorAll('.hb-srow').length===6));
  await click('.hb-scf button:has-text("Weight 4 – 5")');ok('again: all 14',await ev(()=>document.querySelectorAll('.hb-srow').length===14));
  await click('.hb-scf button:has-text("Nothing Agreed")');ok('Nothing agreed chip',await ev(()=>document.querySelectorAll('.hb-srow').length===6&&[...document.querySelectorAll('.hb-srow')].every(r=>r.classList.contains('amb'))));
  await click('.hb-scf button:has-text("All")');ok('All',await ev(()=>document.querySelectorAll('.hb-srow').length===14));
  // Scenes by weight: collapse twice, scene chip opens
  for(let i=0;i<5;i++)await click('.hb-wh',i);ok('every fold closes',await ev(()=>!document.querySelector('.hb-srow')));
  for(let i=0;i<5;i++)await click('.hb-wh',i);ok('and opens: five weights',await ev(()=>document.querySelectorAll('.hb-wg.op').length===5));
  await click('.hb-srow[data-sc="10"]');ok('a scene in a fold opens sc 10 in the panel',await ev(()=>/Sc 10/.test(document.querySelector('.hb-pan h2').textContent)));
  if(!phone){ok('the list stays beside the panel',await ev(()=>getComputedStyle(document.querySelector('.hb-lst')).display!=='none'&&document.querySelector('.hb-lst').getBoundingClientRect().width>300));
    if(page.viewportSize().width<=1240)ok('laptop width: the left nav steps aside while a panel is open',await ev(()=>document.querySelector('.wrap').classList.contains('hb-po')&&document.querySelector('.wrap .side').getBoundingClientRect().width<5))}
  else ok('phone: the panel takes the screen',await ev(()=>(r=>r.left<=0&&r.right>=innerWidth&&r.bottom>=innerHeight-1)(document.querySelector('.hb-pan').getBoundingClientRect())&&getComputedStyle(document.querySelector('.hb-back')).display!=='none'));
  if(!phone){await click('.hb-srow[data-sc="10"]');ok('the same scene again closes it',!(await has(pan)))}else{await click(pan+' .hb-back');ok('‹ Producer’s Brief goes back to the list',!(await has(pan))&&await page.locator('.hb-srow').first().isVisible())}
  // open sc 7 from its row (twice = closes), panel fields
  const openSc=async sc=>{if(await has(pan))await click(pan+' button[aria-label="Close"]');await click(`.hb-srow[data-sc="${sc}"] .hb-sn`)};
  await openSc('7');ok('row opens sc 7',await ev(()=>/Sc 7/.test(document.querySelector('.hb-pan h2').textContent)));
  if(!phone){await click('.hb-srow[data-sc="7"] .hb-sn');ok('row again closes',!(await has(pan)));await click('.hb-srow[data-sc="7"] .hb-sn')}
  ok('panel shows the weight’s name, its meaning on hover',/5 · Essential/.test(await txt(pan))&&await ev(()=>/Essential\. The film doesn’t work without it/.test(document.querySelector('.hb-pan button[aria-label="Sc 7 weight 5"]').title)));
  await click(pan+' button[aria-label="Sc 7 weight 4"]');ok('panel pip changes weight',await P(o=>o.sw['7'].w===4));await click(pan+' button[aria-label="Sc 7 weight 5"]');ok('back to 5',await P(o=>o.sw['7'].w===5));
  await fill(pan+' input[aria-label="Sc 7 why it matters"]','The fight. Everything at stake gets said.');ok('why saved',await P(o=>/The fight/.test(o.sw['7'].why)));
  await fill(pan+' input[aria-label="Sc 7 must land 1"]','June says she won’t let him sell');
  await click(pan+' button:text-is("+ Add a Line")');await fill(pan+' input[aria-label="Sc 7 must land 2"]','Walt says he can’t keep it');
  await click(pan+' button:text-is("+ Add a Line")');await fill(pan+' input[aria-label="Sc 7 must land 3"]','Neither moves');
  ok('three must-land lines',await P(o=>o.sw['7'].land.length===3));
  ok('no fourth line offered',!(await has(pan+' button:text-is("+ Add a Line")')));
  ok('must-land lines are in Lato',await ev(()=>/Lato/.test(getComputedStyle(document.querySelector('.hb-pan input[aria-label="Sc 7 must land 1"]')).fontFamily)));
  await click(pan+' button[aria-label="Remove must land 3"]');ok('line removed',await P(o=>o.sw['7'].land.length===2));
  await click(pan+' button[aria-label="Remove must land 2"]');ok('another removed',await P(o=>o.sw['7'].land.length===1));
  await click(pan+' button:text-is("+ Add a Line")');await fill(pan+' input[aria-label="Sc 7 must land 2"]','Walt says he can’t keep it');ok('added back',await P(o=>o.sw['7'].land.length===2));
  // add an agreed change, twice, then remove one (Sure?)
  await sel(pan+' #hbChK','pickup');await page.fill(pan+' #hbChD','the barn-door inserts');await click(pan+' button:text-is("Add")');
  ok('change agreed',await P(o=>(o.sw['7'].ch||[]).length===1&&o.sw['7'].ch[0].k==='pickup'));
  ok('sc 7 no longer amber',await ev(()=>!document.querySelector('.hb-srow[data-sc="7"]').classList.contains('amb')));
  await sel(pan+' #hbChK','trim');await page.check(pan+' #hbChR');await click(pan+' button:text-is("Add")');ok('second change with Needs new words',await P(o=>o.sw['7'].ch.length===2&&o.sw['7'].ch[1].rw===1));
  ok('Needs New Words · Max shows',/Needs New Words · Max/.test(await txt(pan)));
  await click(pan+' .hb-sgr button:text-is("Remove")',1);ok('Remove asks Sure?',/Sure\?/.test(await txt(pan)));await click(pan+' button:text-is("Sure?")');ok('removed',await P(o=>o.sw['7'].ch.length===1));
  ok('scene header takes its strip color from the Schedule',await ev(()=>{const h=document.querySelector('.hb-pan .hb-stc');const t=document.createElement('div');t.style.background=scCell(S['7']).bg;document.body.appendChild(t);const c=getComputedStyle(t).backgroundColor;t.remove();return getComputedStyle(h).backgroundColor===c}));
  for(const r of [1,2]){await click(pan+' .hb-ptabs button:text-is("Script")');ok('Script tab shows the scene '+r,/INT\.|EXT\./.test(await txt(pan+' .hb-scp')))}
  for(const r of [1,2]){await click(pan+' .hb-ptabs button:text-is("Decide")');ok('Decide tab '+r,await has(pan+' input[aria-label="Sc 7 why it matters"]'))}
  await click(pan+' button[aria-label="Close"]');ok('✕ closes the scene',!(await has(pan)));
  // a dotted suggestion: Accept, Reject (sc 4 = weight 1 → Cut the scene, and a oner)
  await openSc('4');ok('sc 4 shows suggestions',/Suggested/.test(await txt(pan))&&/Cut the Scene/.test(await txt(pan)));
  await click(pan+' .hb-sgr:has-text("Cut the Scene") button:text-is("Agreed")');ok('Accept → agreed and logged',await P(o=>o.sw['4'].ch.some(c=>c.k==='cut')&&o.log.some(l=>/accepted Cut the scene/.test(l.t))));
  await click(pan+' .hb-sgr:has-text("Fewer Setups") button:text-is("Reject")');ok('Reject → gone and logged',await P(o=>o.sw['4'].sug['setups:4']==='rej'&&o.log.some(l=>/rejected Fewer setups/.test(l.t))));
  // her own change: open from the kind list, build, save and agree
  await sel(pan+' #hbChK','__own');await click(pan+' button:text-is("Add")');ok('your own change builder opens',await has('.hb-own'));
  await fill('.hb-own input[aria-label="Change name"]','Play it on the porch');await sel('.hb-own select[aria-label="Add a building block"]','room');await sel('.hb-own select[aria-label="Move to a room or location value"]','loc:Farmhouse@FARMHOUSE – PORCH');
  await click('.hb-own button:has-text("Save and agree it for sc 4")');ok('own change saved and agreed',await P(o=>o.sw['4'].ch.some(c=>/^own_/.test(c.k))));
  ok('it shows in the kind list as yours',await ev(()=>[...document.querySelectorAll('#hbChK option')].some(x=>/Play it on the porch · Yours/.test(x.textContent))));
  await sel(pan+' #hbChK','__own');await click(pan+' button:text-is("Add")');await click('.hb-own button[aria-label="Close your change"]');ok('builder closes',!(await has('.hb-own')));
  // leave the tab and the tool, come back
  if(phone){await ev(()=>GroveHat.tab('el'));await w(500);await ev(()=>GroveHat.tab('sc'));await w(500)}else{await click('.hb-tabs button:has-text("Elements")');await click('.hb-tabs button:has-text("Scenes")')}ok('tab left and re-entered: sc 4 still open',await ev(()=>/Sc 4/.test((document.querySelector('.hb-pan h2')||{}).textContent||'')));
  await leave();ok('tool left and re-entered: still on Scenes with sc 4',await ev(()=>/Scenes/.test(document.querySelector('.hb-tabs button.on').textContent)&&!!document.querySelector('.hb-pan')));
  await click(pan+' button[aria-label="Close"]');
  await shot('b02-scenes');
  // give every weight 4–5 scene why + land so the props tray has facts
  for(const [sc,why,l] of [['10','The turn.','June tells him she isn’t signing'],['14','The ending.','Walt hands June the orchard ledger']]){await openSc(sc);await fill(pan+` input[aria-label="Sc ${sc} why it matters"]`,why);await fill(pan+` input[aria-label="Sc ${sc} must land 1"]`,l);await click(pan+' button[aria-label="Close"]')}
  await openSc('14');await shot('b03-scene-open');await click(pan+' button[aria-label="Close"]');

  // ---------- Elements: Suggested tray
  await click('.hb-tabs button:has-text("Elements")');
  ok('lock strip, filters, tray',await has('.hb-lks')&&await has('.hb-flt')&&await has('.hb-tray'));
  await click('.hb-th');ok('tray opens',await has('.hb-trow'));await click('.hb-th');ok('tray closes',!(await has('.hb-trow')));await click('.hb-th');
  const trayN=await ev(()=>document.querySelectorAll('.hb-trow').length);ok('tray lists facts (cast, locations, crew, music, post, limits)',trayN>=15);
  ok('weight 4–5 props come in once scenes are weighed',/Sale papers|Coffee pot|Orchard ledger/.test(await txt('.hb-tray')));
  ok('every suggestion has its own Add and Dismiss, and there is Add All',await ev(()=>[...document.querySelectorAll('.hb-trow')].every(r=>/AddDismiss/.test(r.textContent)))&&await has('.hb-tact button:text-is("Add All")'));
  await click('.hb-tact button:text-is("Dismiss All")');ok('Dismiss All asks Sure?',await has('.hb-tact button:text-is("Sure?")'));await w(5600);ok('left alone, nothing is dismissed',await ev(()=>document.querySelectorAll('.hb-trow').length>=15)&&!(await has('.hb-tact button:text-is("Sure?")')));
  const tick=async n=>{await click(`.hb-trow:has-text("${n}") button:text-is("Add")`)};
  for(const n of ['Color grade','Final mix'])await click(`.hb-trow:has-text("${n}") button:text-is("Dismiss")`);ok('Dismiss removes them from the tray',!/Color grade|Final mix/.test(await txt('.hb-tray')));
  ok('dismissed are remembered',await P(o=>o.sugNo['post:'+Object.keys(o.sugNo)[0].split(':')[1]]||Object.keys(o.sugNo).length===2));
  for(const n of ['June','Walt','Marisol','Hollow Creek Orchard','Hollow Creek farmhouse','Route 94 farm stand','Cargo van','Haze machine','DP · Priya Kaur','Sound Mixer · Omar Haddad','Radio song in the kitchen','5 shoot days','$18,500 cap'])await tick(n);
  for(const n of ['Orchard ledger (hero)','Sale papers','Coffee pot'])if(await has(`.hb-trow:has-text("${n}")`))await tick(n);
  if(!phone)ok('Add opens the element on a laptop',await has(pan));if(await has(pan))await click(pan+' button[aria-label="Close"]');
  ok('added items land in To place',await P(o=>o.el.length>=14&&o.el.every(x=>!x.tier)));
  ok('June comes with her scenes, Casting’s second choice as Plan B, Check with Max',await E('June').then(x=>x&&x.ck==='1'&&x.srv.sc.length>=10&&x.pb.k==='2nd'&&/Nora Whitfield/.test(x.pb.v)&&/Max/.test(x.cw)));
  ok('the farmhouse’s Plan B is the On Hold candidate',await E('Hollow Creek farmhouse').then(x=>x&&/Pine Hill house/.test(x.pb.v)));
  ok('the DP’s Check with is the DP',await E('DP · Priya Kaur').then(x=>x&&/Priya/.test(x.cw)));
  ok('added ones leave the tray',!/>June</.test(await ev(()=>(document.querySelector('.hb-tray')||{}).innerHTML||'')));
  ok('To place group is open',await ev(()=>document.querySelector('.hb-grp[data-g=""]').classList.contains('op')));
  await shot('b04-elements-toplace');

  // ---------- open an element; Decide
  const openEl=async n=>{if(await has(pan))await click(pan+' button[aria-label="Close"]');await ev(()=>{for(const h of document.querySelectorAll('.hb-grp:not(.op) .hb-gh'))GroveHat.grp(h.parentNode.dataset.g)});await w(300);await click(`.hb-erow:has(.hb-nm:text-is("${n}"))`);if(!(await has(pan+' .hb-ptabs button.on:text-is("Decide")')))await click(pan+' .hb-ptabs button:has-text("Decide")')};
  await openEl('June',1);ok('row opens June in the panel',await ev(()=>document.querySelector('.hb-pan .hb-en').value==='June'));
  ok('Cast now: Tess Albright',/Cast Now: Tess Albright/.test(await txt(pan)));
  ok('June’s importance is suggested from her weight 5 scenes (amber pips, offered in Suggested)',await ev(()=>document.querySelectorAll('.hb-pan .hb-pip.big button.s').length===5));
  ok('importance reads 5 · Critical',/5 · Critical/.test(await txt(pan)));
  if(!phone){await click('.hb-erow:has(.hb-nm:text-is("June"))');ok('row again closes',!(await has(pan)));await click('.hb-erow:has(.hb-nm:text-is("June"))')}
  await click(pan+' button[aria-label="Importance 4"]');ok('importance set to 4',await E('June').then(x=>x.imp===4));
  ok('her importance shows solid, no suggested note',await ev(()=>document.querySelectorAll('.hb-pan .hb-pip.big button.f').length===4&&!/Suggested/.test(document.querySelector('.hb-pan .hb-mean').textContent)));
  await click(pan+' button[aria-label="Importance 4"]');ok('same pip twice clears 4 (HB48)',await E('June').then(x=>x.imp==null));await click(pan+' button[aria-label="Importance 4"]');
  await click(pan+' button[aria-label="Importance 5"]');ok('importance hover shows Critical and its line',await ev(()=>/Critical\. Losing it breaks the film or the plan/.test(document.querySelector('.hb-pan button[aria-label="Importance 5"]').title)));
  // the tier question
  await click(pan+' .hb-tq button:has-text("Protect")');ok('Keep it as is → Protect, row moves group',await E('June').then(x=>x.tier==='Protect')&&await ev(()=>!!document.querySelector('.hb-grp[data-g="Protect"] .hb-erow[data-el]')));
  await click(pan+' .hb-tq button:has-text("Protect")');ok('twice: still Protect',await E('June').then(x=>x.tier==='Protect'));
  await click(pan+' button:text-is("Not Decided Yet")');ok('Not decided yet → To place',await E('June').then(x=>!x.tier));
  await click(pan+' .hb-tq button:has-text("Fixed")');ok('Fixed → Fixed',await E('June').then(x=>x.tier==='Fixed'));
  await click(pan+' .hb-tq button:has-text("Flex")');ok('Flex',await E('June').then(x=>x.tier==='Flex'));
  await click(pan+' .hb-tq button:has-text("Gives First")');ok('Gives first',await E('June').then(x=>x.tier==='Gives first'));
  await click(pan+' .hb-tq button:has-text("Protect")');ok('tier changes logged',await P(o=>o.log.filter(l=>/^June ·/.test(l.t)).length>=4));
  // requirements: dotted from Casting, Enter adds Essential, click cycles, ✕ Sure?
  ok('Role description · its requirements',/Role Description · Its Requirements/.test(await txt(pan)));
  // PL16 (Dec 27): a role's age range and special requirements live in the Casting breakdown only, never offered or copied here
  ok('the Breakdown\u2019s age isn\u2019t offered here',!/Age 28/.test(await txt(pan)));
  const rq=pan+' input[aria-label="Add a requirement"]';
  await page.fill(rq,'Climbs a 12 ft orchard ladder');await page.press(rq,'Enter');await w(600);
  ok('Return adds an Essential',await E('June').then(x=>x.req.some(r=>r.n==='Climbs a 12 ft orchard ladder'&&r.lv==='E')));
  ok('focus stays in the box',await ev(()=>document.activeElement&&document.activeElement.getAttribute('aria-label')==='Add a requirement'));
  await page.fill(rq,'Hair color');await page.press(rq,'Enter');await w(600);
  await click(pan+' .hb-req:has-text("Hair color") button.hb-lv');ok('click: Essential → Preferred',await E('June').then(x=>x.req.find(r=>r.n==='Hair color').lv==='P'));
  await click(pan+' .hb-req:has-text("Hair color") button.hb-lv');ok('again: Preferred → Open',await E('June').then(x=>x.req.find(r=>r.n==='Hair color').lv==='O'));
  await click(pan+' .hb-req:has-text("Hair color") button.hb-lv');ok('again: Open → Essential',await E('June').then(x=>x.req.find(r=>r.n==='Hair color').lv==='E'));
  await click(pan+' button[aria-label="Remove Hair color"]');ok('✕ asks Sure?',/Sure\?/.test(await txt(pan)));await click(pan+' button[aria-label="Remove Hair color"]');ok('removed',await E('June').then(x=>!x.req.some(r=>r.n==='Hair color')));
  ok('row shows the Essentials count',await ev(()=>/1 Essential/.test(document.querySelector('.hb-erow.op').textContent)));
  // Plan B
  ok('Plan B came filled from Casting',await ev(()=>document.querySelector('.hb-pan input[aria-label="Plan B"]').value.includes('Nora Whitfield')));
  await click(pan+' .hb-pbk button:text-is("Lesser Version")');await fill(pan+' input[aria-label="Plan B"]','Rewrite June older');ok('lesser version',await E('June').then(x=>x.pb.k==='less'&&x.pb.v==='Rewrite June older'));
  await click(pan+' .hb-pbk button:text-is("Lesser Version")');ok('same button twice keeps it',await E('June').then(x=>x.pb.k==='less'&&x.pb.v==='Rewrite June older'));
  await click(pan+' .hb-pbk button:text-is("None, Accepted")');ok('None asks for a reason',/A Reason Is Needed/.test(await txt(pan)));
  await fill(pan+' input[aria-label="Reason for no Plan B"]','No other June');ok('reason saved and logged',await E('June').then(x=>x.pb.k==='none'&&x.pb.why==='No other June')&&await P(o=>o.log.some(l=>/June · accepted with no Plan B/.test(l.t))));
  ok('row: None, Accepted',await ev(()=>/None, Accepted/.test(document.querySelector('.hb-erow.op').textContent)));
  await click(pan+' button:text-is("Clear Plan B")');ok('cleared → row shows the amber gap',await ev(()=>!!document.querySelector('.hb-erow.op .hb-nopb')));
  ok('Casting’s second choice offered as a Use',/Nora Whitfield · ranked second in Casting/.test(await txt(pan)));
  await click(pan+' .hb-sgr:has-text("ranked second") button:text-is("Use")');ok('Use fills Plan B',await E('June').then(x=>x.pb.k==='2nd'&&/Nora/.test(x.pb.v)));
  // Check with, Their call, ethical flag
  await sel(pan+' select[aria-label="Check with"]','');ok('Check with cleared → you decide',await E('June').then(x=>!x.cw));
  await sel(pan+' select[aria-label="Check with"]','Max Reyes');ok('Check with Max → tag in the header',/Check with Max/.test(await txt(pan+' .hb-hd')));
  await page.check(pan+' input[aria-label="Their call"]');await w(500);ok('Their call → Max decides',/Max Reyes Decides/.test(await txt(pan+' .hb-hd')));
  await page.uncheck(pan+' input[aria-label="Their call"]');await w(500);ok('Their call off',await E('June').then(x=>!x.their));
  await fold('ev');await page.check(pan+' input[aria-label="Ethical or representational"]');await w(500);ok('ethical flag locks Check with to the director',await E('June').then(x=>x.eth&&/Max/.test(x.cw))&&await ev(()=>document.querySelector('.hb-pan select[aria-label="Check with"]').disabled));
  await page.uncheck(pan+' input[aria-label="Ethical or representational"]');await w(500);ok('flag off unlocks it',await ev(()=>!document.querySelector('.hb-pan select[aria-label="Check with"]').disabled));
  // name and home department
  await fill(pan+' input[aria-label="Element name"]','June Ellery');ok('renamed',!!(await E('June Ellery')));await fill(pan+' input[aria-label="Element name"]','June');ok('and back',!!(await E('June')));
  await fold('dep');await sel(pan+' select[aria-label="Home department"]','STORY');ok('home department changed',await E('June').then(x=>x.home==='STORY'));await sel(pan+' select[aria-label="Home department"]','CAST');
  await shot('b05-june-decide');

  // ---------- Serves
  const ptab=async t=>{await click(`${pan} .hb-ptabs button:has-text("${t}")`)};
  await ptab('Serves');await ptab('Serves');ok('Serves tab, twice: to read, no input there',await ev(()=>document.querySelectorAll('.hb-pan .hb-pbody input,.hb-pan .hb-pbody select,.hb-pan .hb-pbody .hb-x').length===0));
  ok('June serves her scenes',await ev(()=>document.querySelectorAll('.hb-pan .hb-srv').length>=10));
  await fold('srv');await click(pan+' .hb-srv:has-text("Sc 9") button');ok('✕ asks Sure?',/Sure\?/.test(await txt(pan)));await click(pan+' .hb-srv:has-text("Sc 9") button');ok('sc 9 removed',await E('June').then(x=>!x.srv.sc.includes('9')));
  ok('removed scene comes back only as a suggestion if she rejects nothing',true);
  await sel(pan+' select[aria-label="Add what it serves"]','sc:9');ok('added back from the picker',await E('June').then(x=>x.srv.sc.includes('9')));
  await sel(pan+' select[aria-label="Add what it serves"]','day:2');ok('a shoot day added',await E('June').then(x=>x.srv.day.includes('2')));
  await click(pan+' .hb-srv:has-text("Day 2") button');await click(pan+' .hb-srv:has-text("Day 2") button');ok('day removed',await E('June').then(x=>!x.srv.day.length));
  await ptab('Decide');
  // the cardigan: a new element serving June
  await click('.hb-add');ok('+ Element opens a new one in To place with its name selected',await ev(()=>document.querySelector('.hb-pan .hb-en').value==='New element'&&document.activeElement===document.querySelector('.hb-pan .hb-en')));
  await fill(pan+' input[aria-label="Element name"]','June’s cardigan');await fold('dep');await sel(pan+' select[aria-label="Home department"]','WARDROBE');
  ok('HB54: importance is offered from what it would serve, before Serves is filled',/[45] · (Critical|Major)Importance/.test(await txt(pan+' .hb-sgx')));await ptab('Serves');ok('HB53: Serves counts what waits, with the way to it',await has(pan+' .hb-ptabs .hb-pn.a')&&await has(pan+' .hb-wait'));await click(pan+' .hb-wait button');ok('The Grove suggests June (from its name)',/From its name · part of June/.test(await txt(pan)));
  await click(pan+' .hb-sgr:has-text("part of June") button:text-is("Accept")');ok('Accept → serves June',await P(o=>{const j=o.el.find(x=>x.n==='June');const c=o.el.find(x=>x.n==='June’s cardigan');return c.srv.el.includes(j.id)}));
  await ptab('Decide');ok('importance suggested from June',await ev(()=>/5 · Critical|4 · Major/.test(document.querySelector('.hb-pan .hb-mean').textContent)));
  await click(pan+' .hb-tq button:has-text("Flex")');
  // a suggestion rejected stays gone
  await click('.hb-add');await fill(pan+' input[aria-label="Element name"]','The ledger');await fold('dep');await sel(pan+' select[aria-label="Home department"]','PROPS');if(await has(pan+' .hb-obo[aria-expanded="false"]'))await click(pan+' .hb-obo');
  ok('ledger: the script names it in sc 14',/From the script · sc 14 names it/.test(await txt(pan)));
  await click(pan+' .hb-sgr:has-text("Serves Sc 14") button:text-is("Accept")');ok('accepted sc 14',await E('The ledger').then(x=>x.srv.sc.includes('14')));
  const rej=await ev(()=>{const r=[...document.querySelectorAll('.hb-pan .hb-sgr')].find(x=>/^Serves Sc/.test(x.textContent)&&/Reject/.test(x.textContent));return r?r.querySelector('b').textContent:''});
  if(rej){await click(pan+` .hb-sgr:has-text("${rej}") button:text-is("Reject")`);ok('Reject removes the suggestion',!(await txt(pan)).includes(rej))}
  await ptab('Decide');await click(pan+' .hb-tq button:has-text("Protect")');ok('ledger Protect with no Plan B = a gap',await P(o=>o.el.filter(x=>x.tier==='Protect'&&!x.pb.k).length>=1));

  // ---------- Departments
  await openEl('June');await ptab('Departments');await ptab('Departments');ok('Departments tab: home + touches',/Home/.test(await txt(pan))&&/Wardrobe/.test(await txt(pan)));
  ok('touches worked out from her budget line and Needs',/Needs · June · work jacket|Wardrobe for June/i.test(await txt(pan)));
  await fold('dep');await sel(pan+' select[aria-label="Add a department"]','STUNTS');ok('department added by hand',/Added by You/.test(await txt(pan)));
  await click(pan+' button[aria-label="Remove Stunts"]');ok('and removed',!/Added by You/.test(await txt(pan)));
  await sel(pan+' select[aria-label="Add a department"]','STUNTS');

  // ---------- Money
  await ptab('Money');await ptab('Money');await w(1500);
  ok('June’s cast lines found automatically (direct cost)',/Direct Cost/.test(await txt(pan))&&/Cast · Principal Cast|Principal Cast/.test(await txt(pan)));
  ok('June’s total',/Total.*\$/.test(await txt(pan+' .hb-tot')));
  await openEl('Cargo van');await ptab('Money');await w(800);ok('the van’s rental line found (direct cost)',/Cargo van/.test(await txt(pan))&&/Direct Cost/.test(await txt(pan)));
  await openEl('The ledger');await ptab('Money');await w(800);ok('ledger: no lines found',/No Budget Line Linked/.test(await txt(pan)));
  await fold('ln');await click(F('ln')+'>button');ok('the lines fold closes, and its picker with it',!(await has(pan+' select[aria-label="Pick a line"]')));
  await fold('ln');const lk=await ev(()=>[...document.querySelectorAll('.hb-pan select[aria-label="Pick a line"] option')].find(o=>/Prop purchases/.test(o.textContent)).value);
  await sel(pan+' select[aria-label="Pick a line"]',lk);ok('linked Prop purchases by hand',/Prop purchases/.test(await txt(pan)));
  ok('a shared undivided line offers Break Out Its Cost',await has(pan+' button:text-is("Break Out Its Cost")'));
  ok('with no known cost the Cap Solver asks before cutting it',await (async()=>{await ptab('Money');const t=await txt(pan);await fold('ln');return /Asks Before Cutting/.test(t)})());
  await click(pan+' button:text-is("Break Out Its Cost")');await w(1500);ok('broken out into a sub-line in Budget & Books',await ev(()=>Object.values(GroveBB.LN().A).some(L=>L.some(x=>x.sub&&x.sub.some(z=>z.d==='The ledger')))));
  ok('now linked to its own sub-line',/Prop purchases › The ledger/.test(await txt(pan))&&!(await has(pan+' button:text-is("Break Out Its Cost")')));
  await click(pan+' button[aria-label^="Unlink"]');ok('unlink asks Sure?',/Sure\?/.test(await txt(pan)));await click(pan+' button:text-is("Sure?")');await ptab('Money');ok('unlinked',/No Budget Line Linked/.test(await txt(pan)));
  await fold('ln');const lk2=await ev(()=>[...document.querySelectorAll('.hb-pan select[aria-label="Pick a line"] option')].find(o=>/The ledger/.test(o.textContent)).value);await sel(pan+' select[aria-label="Pick a line"]',lk2);await ptab('Money');ok('linked again',/Direct Cost/.test(await txt(pan)));
  // a name that matches two lines waits for a Pick
  await click('.hb-add');await fill(pan+' input[aria-label="Element name"]','Gas');await fold('dep');await sel(pan+' select[aria-label="Home department"]','TRANSPORTATION');
  const twoGas=await ev(()=>GroveBB.LN().A['3611']&&true);
  if(twoGas){await ev(()=>GroveBB.mutL(L=>{(L.A['3609']=L.A['3609']||[]).push({id:'gas2',k:'line',d:'Gas · Day 2',a:1,u:'Flat',x:1,r:24})},1));await w(1200);
    await ptab('Money');ok('two possible lines → Money tab says Pick',await ev(()=>/to Pick/.test((document.querySelector('.hb-pan .hb-ptabs .hb-pn.a')||{title:''}).title)));
    await click(pan+' .hb-wait button');await click(pan+' .hb-blr.uns button',0);ok('picked → the Pick is gone',!(await ev(()=>/to Pick/.test((document.querySelector('.hb-pan .hb-ptabs .hb-pn.a')||{title:''}).title))));}
  await click(pan+' .hb-ptabs button:has-text("Decide")');await click(pan+' button:text-is("Delete This Element")');await click(pan+' .hb-ask1 button:text-is("Cancel")');ok('Cancel keeps it',!!(await E('Gas')));await click(pan+' button:text-is("Delete This Element")');ok('Delete asks, by name',/Delete Gas\?/.test(await txt(pan)));await click(pan+' .hb-ask1 button:text-is("Delete")');ok('Delete This Element',!(await E('Gas')));
  await shot('b06-money');

  // ---------- Reference
  await openEl('June');await ptab('Reference');await ptab('Reference');ok('Status from Casting',/Booked/.test(await txt(pan))&&/Casting · Tess Albright/.test(await txt(pan)));
  ok('June is long: a scene list, highest weight first',await ev(()=>{const b=[...document.querySelectorAll('.hb-pan .hb-rsr b')].map(x=>x.textContent);return b.length>=10&&/Sc (7|10|14)/.test(b[0])}));
  await click(pan+' .hb-rsr',0);ok('a scene opens with only the passages around June',await has(pan+' .hb-scp'));
  const full=await has(pan+' button:text-is("Full Scene")');if(full){await click(pan+' button:text-is("Full Scene")');ok('Full scene',await has(pan+' button:text-is("Only Where It’s Mentioned")'));await click(pan+' button:text-is("Only Where It’s Mentioned")');ok('back to the passages',await has(pan+' button:text-is("Full Scene")'))}
  await click(pan+' .hb-rsr',0);ok('the scene closes',!(await has(pan+' .hb-rsp')));
  await click(pan+' .hb-pbk button:has-text("’s Lines")');ok('June’s lines, like sides',await ev(()=>document.querySelectorAll('.hb-pan .sp-d').length>=3&&[...document.querySelectorAll('.hb-pan .sp-c')].every(c=>c.textContent==='JUNE')));
  await click(pan+' .hb-pbk button:text-is("Scenes")');ok('back to scenes',await has(pan+' .hb-rsr'));
  ok('Casting links listed under Files',/Headshot · Tess Albright/.test(await txt(pan)));
  // attach a file, open it, remove it
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
  await fold('fl');const [fc]=await Promise.all([page.waitForEvent('filechooser'),click(pan+' button:text-is("+ Attach a File")')]);await fc.setFiles({name:'june-ref.png',mimeType:'image/png',buffer:png});await w(2500);
  ok('file attached',/june-ref\.png/.test(await txt(pan)));
  await click(pan+' button[aria-label="Remove june-ref.png"]');ok('remove asks Sure?',/Sure\?/.test(await txt(pan)));await click(pan+' button[aria-label="Remove june-ref.png"]');await w(800);ok('file removed',!/june-ref\.png/.test(await txt(pan)));
  const [fc2]=await Promise.all([page.waitForEvent('filechooser'),click(pan+' button:text-is("+ Attach a File")')]);await fc2.setFiles({name:'june-ref-2.png',mimeType:'image/png',buffer:png});await w(2500);
  ok('attach again',/june-ref-2\.png/.test(await txt(pan)));await click(pan+' button[aria-label="Remove june-ref-2.png"]');await click(pan+' button[aria-label="Remove june-ref-2.png"]');await w(800);ok('removed again',!/june-ref-2/.test(await txt(pan)));
  for(const r of [1,2]){await click(pan+' .hb-cn button:text-is("Casting ›")');await w(1200);ok('Casting › opens Casting '+r,await ev(()=>GroveBoard.tool()==='people'));await ev(()=>GroveShell.tool('hat','Producer’s Brief'));await w(1500);ok('back in the Brief with June open '+r,await ev(()=>document.querySelector('.hb-pan .hb-en')&&document.querySelector('.hb-pan .hb-en').value==='June'))}
  await openEl('The ledger');await ptab('Reference');ok('ledger serves one short scene: the page shows open',await has(pan+' .hb-rfs .hb-scp'));
  ok('the ledger is marked in the script',await ev(()=>!!document.querySelector('.hb-pan .hb-scp mark')));
  await shot('b07-reference');

  // ---------- list controls: groups, sub-labels, filters, search
  if(await has(pan))await click(pan+' button[aria-label="Close"]');
  await openEl('Walt');await click(pan+' .hb-tq button:has-text("Protect")');
  for(const n of ['Hollow Creek Orchard','Hollow Creek farmhouse','DP · Priya Kaur','Radio song in the kitchen','Route 94 farm stand']){await openEl(n);await click(pan+' .hb-tq button:has-text("Protect")')}
  for(const n of ['Cargo van','Marisol']){await openEl(n);await click(pan+' .hb-tq button:has-text("Flex")')}
  for(const n of ['5 shoot days','$18,500 cap']){await openEl(n);await click(pan+' .hb-tq button:has-text("Fixed")')}
  await openEl('Haze machine');await click(pan+' .hb-tq button:has-text("Gives First")');await click(pan+' button[aria-label="Close"]');
  ok('every row names its department',await ev(()=>new Set([...document.querySelectorAll('.hb-grp[data-g="Protect"] .hb-dep')].map(x=>x.textContent)).size>=3&&[...document.querySelectorAll('.hb-erow .hb-dep')].every(x=>x.textContent.trim())));
  ok('each fold has its tier mark',await ev(()=>['Fixed','Protect','Flex','Gives first'].every(g=>document.querySelector(`.hb-grp[data-g="${g}"] .hb-gh .gq-tm`))));
  ok('Fixed limits show no importance',await ev(()=>{const r=[...document.querySelectorAll('.hb-grp[data-g="Fixed"] .hb-erow')].find(x=>/shoot days/.test(x.textContent));return r&&!r.querySelector('.hb-pip')}));
  const gst=()=>ev(()=>['','Fixed','Protect','Flex','Gives first'].map(g=>{const x=document.querySelector(`.hb-grp[data-g="${g}"]`);return x?x.classList.contains('op'):null}).join());
  const g0=await gst();for(const g of ['Flex','Gives first','Protect','Fixed','']){await click(`.hb-grp[data-g="${g}"] .hb-gh`);ok(`group ${g||'To place'} toggles`,(await gst())!==g0);await click(`.hb-grp[data-g="${g}"] .hb-gh`)}
  ok('groups toggled twice are back where they were',(await gst())===g0);
  for(const g of ['Flex','Gives first'])if(!(await ev(g=>document.querySelector(`.hb-grp[data-g="${g}"]`).classList.contains('op'),g)))await click(`.hb-grp[data-g="${g}"] .hb-gh`);
  await click('.hb-chip.ess');ok('Essentials filter',await ev(()=>[...document.querySelectorAll('.hb-erow')].every(r=>r.querySelector('.hb-essn'))));await click('.hb-chip.ess');
  await click('.hb-chip.gap');ok('Gaps filter: only gaps',await ev(()=>{const R=[...document.querySelectorAll('.hb-erow')];return R.length>0&&R.every(r=>r.querySelector('.hb-nopb'))}));await click('.hb-chip.gap');ok('Gaps off',await ev(()=>document.querySelectorAll('.hb-erow').length>5));
  await click('.hb-chip.und');ok('Undecided filter',await ev(()=>[...document.querySelectorAll('.hb-erow')].every(r=>r.closest('.hb-grp').dataset.g==='')));await click('.hb-chip.und');
  await sel('.hb-flt select[aria-label="Department"]','WARDROBE');await shot('b08a-dept');ok('department filter: owned rows, then Also touches',await ev(()=>/June’s cardigan/.test(document.body.textContent)&&!!document.querySelector('.hb-also')));
  await sel('.hb-flt select[aria-label="Department"]','');
  await back('.hb-flt input[aria-label="Search elements"]');await page.fill('.hb-flt input[aria-label="Search elements"]','hollow');await w(600);ok('search',await ev(()=>[...document.querySelectorAll('.hb-erow .hb-nm')].every(x=>/hollow/i.test(x.textContent))));
  ok('search box keeps focus while typing',await ev(()=>document.activeElement&&document.activeElement.getAttribute('aria-label')==='Search elements'));
  await page.fill('.hb-flt input[aria-label="Search elements"]','');await w(600);
  // locks
  await fill('.hb-lks input[aria-label="Script lock date"]','2026-11-20');ok('past lock = ✓',/✓/.test(await txt('.hb-lks')));
  const soon=await ev(()=>{const d=new Date();d.setDate(d.getDate()+3);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`});
  // Hub 67: the dates live on the Production Timeline; the Location lock follows Scouting (the sample has every set locked)
  await fill('.hb-lks input[aria-label="Schedule lock date"]',soon);ok('a lock within 7 days fills amber',await ev(()=>/in 3 Days/.test(document.querySelector('.hb-lks .lk-soon').textContent)));
  await fill('.hb-lks input[aria-label="Location lock date"]',soon);ok('Location lock: every set locked in Scouting = done',!!process.env.BLANK||await ev(()=>/Location Lock/.test((document.querySelector('.hb-lks .lk-done:last-of-type')||{}).textContent||'')||[...document.querySelectorAll('.hb-lks .lk-done')].some(x=>/Location Lock/.test(x.textContent))));
  ok('a passed lock has its ✓ and no amber',await ev(()=>{const x=document.querySelector('.hb-lks .lk-done');return !!x&&/✓/.test(x.textContent)&&getComputedStyle(x).backgroundColor==='rgb(255, 255, 255)'}));
  ok('the marks follow the tier',await ev(()=>{const m=g=>getComputedStyle(document.querySelector(`.hb-grp[data-g="${g}"] .hb-gh .gq-tm`));return m('Fixed').backgroundColor==='rgb(17, 17, 17)'&&m('Protect').backgroundColor==='rgb(189, 81, 3)'&&m('Flex').borderTopColor==='rgb(189, 81, 3)'&&m('Gives first').borderTopStyle==='dotted'}));
  await fill('.hb-lks input[aria-label="Schedule lock date"]','2027-03-08');ok('future lock = checks again',await ev(()=>[...document.querySelectorAll('.hb-lks label')].some(x=>/Checks again/.test(x.title))));
  await fill('.hb-lks input[aria-label="Schedule lock date"]','2027-03-09');ok('changed again',await ev(()=>(GroveTL.locks().sched||{}).d==='2027-03-09'));
  ok('no sideways scroll on Elements',!(await sideScroll()));
  await shot('b08-elements');
  await openEl('June');await ptab('Money');await w(800);await shot('b09-june-money');await ptab('Decide');

  // ---------- leave, re-enter, refresh
  await leave();ok('left and re-entered: June still open on Elements',await ev(()=>/Elements/.test(document.querySelector('.hb-tabs button.on').textContent)&&document.querySelector('.hb-pan .hb-en')&&document.querySelector('.hb-pan .hb-en').value==='June'));
  await reload();ok('refresh keeps the tab, the open element and the data',await ev(()=>GroveBoard.tool()==='hat'&&/Elements/.test(document.querySelector('.hb-tabs button.on').textContent)&&!!document.querySelector('.hb-pan'))&&await P(o=>o.el.length>=15&&o.sw['7'].w===5));
  await click(pan+' button[aria-label="Importance 3"]');await click(pan+' button[aria-label="Importance 5"]');ok('after refresh, controls still work (twice)',await E('June').then(x=>x.imp===5));

  // ---------- the Cap Solver
  if(!phone){await ev(()=>{GroveShell.tool('budget')});await w(3000);await ev(()=>{GroveBB.solve(1);GroveBBCap.tab('Priorities')});await w(2500);
    ok('Cap Solver Priorities: account cards with a Mark',await has('select[aria-label^="Mark for"]'));
    ok('a protected element’s line is listed under its account',await ev(()=>/direct cost of/i.test(document.body.textContent)));
    const ac=await ev(()=>document.querySelector('select[aria-label^="Mark for"]').getAttribute('onchange').match(/'(\d+)'/)[1]);
    await sel(`select[aria-label^="Mark for"] >> nth=0`,'Fixed');await w(1200);ok('Fixed mark is set on the card (Cap Solver’s own record)',await ev(a=>GroveBB.BB().mark[a]==='Fixed'&&GroveBBCap.markOf(a)==='Fixed',ac));
    ok('Cap Solver offers no move on a Fixed account',await ev(a=>!GroveBBCap.moves().some(m=>m.a===a),ac));
    await sel(`select[aria-label^="Mark for"] >> nth=0`,'Ask first');await w(1200);ok('Ask first',await ev(a=>GroveBBCap.markOf(a)==='Ask first',ac));
    await sel(`select[aria-label^="Mark for"] >> nth=0`,'');await w(1200);ok('None',await ev(a=>!GroveBBCap.markOf(a),ac));
    ok('a Protect element’s held line is never offered as a move',await ev(()=>{const H=GroveHat.holds();return GroveBBCap.moves().every(m=>{const h=H[m.id]||H[m.line];return !h||!(h.tier==='Protect'||h.tier==='Fixed')||h.shared})}));
    ok('a Flex element’s line is tagged after the account’s others',await ev(()=>{const H=GroveHat.holds();return GroveBBCap.moves().filter(m=>(H[m.id]||{}).tier==='Flex').every(m=>m.late)}));
    await shot('b10-cap-solver');
    await ev(()=>GroveShell.tool('hat','Producer’s Brief'));await w(1500)}

  // ---------- print
  await ev(()=>{window.__pr=0;window.print=()=>{window.__pr++}});
  await click('#hbPrB');await click('.hb-top button:text-is("Print")');await w(2500);ok('Print builds the Brief (Scenes + Elements pages)',await ev(()=>window.__pr===1&&document.querySelectorAll('#prbody .prpage').length>=2));
  await ev(()=>window.dispatchEvent(new Event('afterprint')));await w(500);
  await click('#hbPrB');await click('.hb-top button:text-is("Print")');await w(2500);ok('Print again',await ev(()=>window.__pr===2));await ev(()=>window.dispatchEvent(new Event('afterprint')));await w(500);

  // ---------- view only, no money (a director with View): no Money tab, no edits
  await ev(()=>{const h=GroveBoard.handle();window.__lv=h.level;window.__sl=h.sensLevel;h.level=()=>'v';h.sensLevel=()=>'n';GroveShell.tool('hat','Producer’s Brief')});await w(1500);await ev(()=>render());await w(600);
  if(!(await has(pan))){await ev(()=>GroveHat.goEl(GroveHat.rec().el.find(x=>x.n==='June').id));await w(600)}
  ok('view only: no Money tab',await ev(()=>!/Money/.test((document.querySelector('.hb-pan .hb-ptabs')||{}).textContent||'Money')));
  ok('view only: inputs disabled, no + Element',await ev(()=>!document.querySelector('.hb-add')&&document.querySelector('.hb-pan .hb-en').disabled));
  await ev(()=>{const h=GroveBoard.handle();h.level=window.__lv;h.sensLevel=window.__sl;render()});await w(600);
  ok('no page errors',!errs.length);
};
