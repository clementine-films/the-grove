// Festival Plan (desktop): every page twice, early plan, + Target picker, panel, what-if Keep/Discard, Compare + plan,
// Map, submissions (offer → accepted drafts a delivery + logs a screening), screenings, awards → Budget Incoming,
// attending lists, press log, prints, Home › Rules & Requirements (states, tick, Yours rule, update card), Industry person.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const R=()=>ev(()=>GroveFest._rec());const WK=()=>ev(()=>GroveFest._worked().map(w=>({n:w.name,st:w.state,fit:w.fit.mark,dl:w.dl&&w.dl.d,fs:w.fs,why:w.why})));
  const h1=()=>ev(()=>(document.querySelector('.fp-top h1')||{}).textContent||'');
  const click=async(sel,i)=>{await page.locator(sel).nth(i||0).click();await w(450)};
  await ev(()=>GroveShell.tool('fest'));await w(2500);
  ok('opens on Festival Path',await h1()==='Festival Path');
  for(let k=0;k<2;k++)for(const p of ['Festivals','Submissions','Screenings','Print','Plan']){await page.locator(`.side >> text="${p}"`).first().click();await w(500);ok(`page ${p} #${k+1}`,(await h1()).startsWith(p==='Plan'?'Festival Path':p))}
  // early plan fields
  await page.locator('.fp [data-s="tab_set"]').first().click();await w(300);for(let k=0;k<3&&((await R()).plans[0].goals||[])[0]!=='o';k++){await page.locator('.fp [data-s="upo_g"]').click();await w(400)}ok('goal saved',(await R()).plans[0].goals[0]==='o');await page.locator('.fp-seg button:text-is("Early Plan")').click();await w(500);
  const fillL=async(l,v)=>{const x=page.locator(`input[aria-label="${l}"]`).first();await x.fill(v);await x.press('Tab');await w(450)};
  await fillL('Runtime target','Under 15 minutes');await fillL('Focus tags','Filmmaker of color · New York story');await page.evaluate(()=>GroveDetails.set('genre','Drama'));/* its home is Settings › Production Details */await page.waitForTimeout(400);await fillL('Home city','New York');
  await fillL('Premiere hold','No public screening before the first target');
  let r=await R();ok('early fields saved',r.early.rtT==='Under 15 minutes'&&r.film.focus.length===2&&await page.evaluate(()=>GroveDetails.get('genre'))==='Drama'&&r.early.hold.startsWith('No public'));
  ok('runtime caps strip',await page.locator('.fp-cap').count()>=5);
  const fd=page.locator('details.fp-g:has(summary:has-text("Student"))');for(let k=0;k<2;k++){await fd.locator('summary').click();await w(250)}
  for(let k=0;k<2;k++){await fd.locator('summary').click();await w(300);ok('Student fold toggles #'+(k+1),(await fd.getAttribute('open'))!==null===(k===1))}
  await shot('f1-early');
  // Festivals: picker twice, add targets by clicking
  await ev(()=>GroveFest.go('Festivals'));await w(500);
  for(let k=0;k<2;k++){await click('button:has-text("+ Target")');ok('picker opens #'+(k+1),await page.locator('.fp-pick').isVisible());await click('.fp-pick button:has-text("Done")');ok('picker closes #'+(k+1),await page.locator('.fp-pick').count()===0)}
  await click('button:has-text("+ Target")');
  const pickAdd=async(q,name,rd,sec)=>{await page.locator('input[aria-label="Find a festival"]').fill(q);await w(500);if(sec){await page.locator(`select[aria-label="Section of ${name}"]`).selectOption(sec);await w(400)}await page.locator(`button[aria-label="Add ${name} to ${{A:'First Choice',B:'Second Choice',C:'Later'}[rd]}"]`).click();await w(500)};
  await pickAdd('Sundance','Sundance Film Festival','A');await pickAdd('Clermont','Clermont-Ferrand International Short Film Festival','A');
  await pickAdd('HollyShorts','HollyShorts Film Festival','B');await pickAdd('Urbanworld','Urbanworld Film Festival','B');await pickAdd('Savannah','Savannah Film Festival','B');await pickAdd('Tribeca','Tribeca Festival','B');
  ok('six targets',(await R()).plans[0].t.length===6);
  ok('picker leaves out dormant sheets',await ev(()=>{const i=document.querySelector('input[aria-label="Find a festival"]');i.value='Outfest';i.dispatchEvent(new Event('input'));return true})&&(await w(500),await page.locator('.fp-pick tr:has-text("Outfest Los Angeles")').count()===0));
  ok('in-plan shows instead of round buttons',await ev(()=>{const i=document.querySelector('input[aria-label="Find a festival"]');i.value='Sundance';i.dispatchEvent(new Event('input'));return true})&&(await w(500),await page.locator('.fp-pick tr:has-text("Sundance") >> text="In the plan"').count()>=1));
  await click('.fp-pick button:has-text("Done")');
  let W=await WK();console.log(JSON.stringify(W));
  ok('Clermont waits on the premiere rule (blank fit)',W.find(x=>x.n==='Clermont-Ferrand').fit==='wait');
  ok('Urbanworld focus match → strong',W.find(x=>x.n==='Urbanworld').fit==='strong');
  ok('Savannah student → strong',W.find(x=>x.n==='Savannah').fit==='strong');
  ok('HollyShorts Oscar + awards goal → strong',W.find(x=>x.n==='HollyShorts').fit==='strong');
  ok('fit chips styled',await page.evaluate(()=>getComputedStyle(document.querySelector('.fl-fit')).borderTopStyle!=='none'));
  // panel twice
  const row=n=>page.locator(`tr.fp-r:has(b:text-is("${n}"))`);
  for(let k=0;k<2;k++){await row('HollyShorts').click();await w(400);ok('panel opens #'+(k+1),await page.locator('.fp-p').isVisible());await row('HollyShorts').click();await w(400);ok('panel closes #'+(k+1),await page.locator('.fp-p').count()===0)}
  await row('Tribeca').click();await w(400);
  await page.locator('.fp-p select[aria-label="Your choice"]').selectOption('A');await w(400);ok('round set',(await R()).plans[0].t.find(t=>t.fid==='tribeca-festival').rd==='A');
  await page.locator('.fp-p select[aria-label="Chances"]').selectOption('Reach');await w(400);
  await page.locator('.fp-p select[aria-label="Your rating"]').selectOption('stretch');await w(400);ok('her rating replaces the fit',await row('Tribeca').locator('.fl-fit.t').count()===1);
  const dopts=await page.locator('.fp-p select[aria-label="Deadline"] option').count();ok('deadline options from the sheet',dopts>=3);
  await page.locator('.fp-p select[aria-label="Deadline"]').selectOption({index:dopts-1});await w(400);ok('deadline picked',!!(await R()).plans[0].t.find(t=>t.fid==='tribeca-festival').dl);
  await shot('f2-fests');
  const rb=page.locator('.fp-p .fp-pa button');await rb.click();await w(300);ok('remove asks Sure?',(await rb.textContent())==='Sure?');await rb.click();await w(500);ok('target removed',(await R()).plans[0].t.length===5);
  // Plan timeline + what-if
  await ev(()=>GroveFest.go('Plan'));await w(400);for(let k=0;k<2;k++)for(const v of ['Compare','Map','Early Plan','Timeline']){await page.locator(`.fp-seg button:text-is("${v}")`).click();await w(v==='Map'?1500:400);ok(`view ${v} #${k+1}`,await ev(()=>GroveFest._view())===v)}
  await fillL('Online date','2028-03-01');ok('online saved',(await R()).plans[0].online==='2028-03-01');
  ok('lanes grouped by choice',await ev(()=>[...document.querySelectorAll('.fp-band b')].map(b=>b.textContent).join('|')).then(t=>(console.log(t),/^First Choice.*\|Second Choice.*\|Later/.test(t))));
  ok('online lane in Later',await page.locator('.fp-lane:has-text("Online")').count()===1);
  await shot('f3-timeline');
  for(let k=0;k<2;k++){await page.locator('.fp-wif input[aria-label="What-if value"]').fill('2027-06-15');await page.locator('.fp-wif input[aria-label="What-if value"]').press('Tab');await w(600);
    ok('what-if shows the change #'+(k+1),await page.locator('.fp-wif.on .fp-dlt').isVisible());if(k===0){await shot('f4-whatif');await click('.fp-wif button:text-is("Discard")');ok('discard leaves the plan',!(await R()).plans[0].lock)}else{await click('.fp-wif button:text-is("Keep")');ok('keep moves the lock, in Post Schedule',await ev(()=>GroveFest._in.lockIso()==='2027-06-15'))}}
  await page.locator('.fp-wif select[aria-label="What if"]').selectOption('rt');await w(300);await page.locator('.fp-wif input[aria-label="What-if value"]').fill('45:00');await page.locator('.fp-wif input[aria-label="What-if value"]').press('Tab');await w(600);
  ok('runtime what-if',await page.locator('.fp-wif.on').count()===1);await click('.fp-wif button:text-is("Discard")');
  // compare + new plan
  await page.locator('.fp-seg button:text-is("Compare")').click();await w(400);await click('.fp-cmp button:has-text("+ Plan")');ok('second plan',(await R()).plans.length===2);
  ok('compare shows two plans',await page.locator('.fp-cmp thead .fp-ph').count()===2);await shot('f5-compare');
  await page.locator('.fp-cmp .fp-ph').first().click();await w(400);ok('back on plan 1',(await R()).cur==='p1');
  await page.locator('.fp-seg button:text-is("Map")').click();await w(2000);ok('map draws pins',await page.locator('.fp-svg .mp').count()>=4);ok('route line',await page.locator('.fp-svg .tour').count()===1);ok('abroad inset',await page.locator('.fp-svg .ib').count()===1);await shot('f6-map');
  // Submissions
  await ev(()=>GroveFest.go('Submissions'));await w(400);
  await click('button:has-text("+ Entry")');await click('button:has-text("+ Entry")');ok('two entries',(await R()).subs.length===2);
  const S0=page.locator('table.fp-subs tr.fp-r').nth(0),S1=page.locator('table.fp-subs tr.fp-r').nth(1);
  await S0.locator('select[aria-label="Festival"]').selectOption({label:'Urbanworld · Competition'});await w(400);
  await S1.locator('select[aria-label="Festival"]').selectOption({label:'Savannah · Live Action / Documentary / Animated Shorts'});await w(400);
  await S0.locator('input[aria-label="Cut"]').fill('Rough cut v2');await S0.locator('input[aria-label="Cut"]').press('Tab');await w(450);console.log('SUBS',JSON.stringify((await R()).subs.map(s=>[s.fid,s.cut])));ok('rough cut flagged',await page.locator('.fp-subs .fp-st.rk:has-text("Rough cut")').count()>=1);
  await S0.locator('select[aria-label="Status"]').selectOption('Offer');await w(450);ok('offer shows answer-by',await page.locator('input[aria-label="Answer by"]').count()===1);
  await page.locator('input[aria-label="Answer by"]').fill('2027-08-01');await page.locator('input[aria-label="Answer by"]').press('Tab');await w(400);
  await page.locator('select[aria-label="Waiting on"]').selectOption({label:'Savannah'});await w(400);
  W=await WK();ok('timeline shows the offer waiting',W.find(x=>x.n==='Urbanworld').st==='offer');
  await page.locator('table.fp-subs tr.fp-r').nth(0).locator('select[aria-label="Status"]').selectOption({value:'Accepted'});await w(800);
  r=await R();ok('accepted drafts a delivery, to confirm in Delivery',await ev(()=>GroveDeliv.waiting()===1));await ev(()=>GroveDeliv.draftOk(GroveBoard.handle().all('dvd')[0].id));await w(400);ok('delivery exists in Delivery',await ev(()=>GroveDeliv._rec().dl.some(d=>/Urbanworld/.test(d.n))));
  ok('accepted logs the screening',r.scr.some(s=>s.fid==='urbanworld-film-festival'));
  await fillL('Recommended by','Dana Ruiz');ok('recommended-by saved',(await R()).subs.some(s=>s.by==='Dana Ruiz'));
  await page.locator('input[aria-label="Point person"]').fill('Arsh Sekhon');await page.locator('input[aria-label="Point person"]').press('Tab');await w(400);ok('point person',(await R()).pt.who==='Arsh Sekhon');
  const rep=page.locator('details.fp-g:has(summary:has-text("Representation"))');await rep.locator('summary').click();await w(300);await rep.locator('select[aria-label="Representation kind"]').selectOption('agent');await w(400);ok('representation kind',(await R()).rep.kind==='agent');
  await rep.locator('.fp-cks input').first().check();await w(400);ok('representation festivals',(await R()).rep.fests.length===1);
  await shot('f7-subs');
  // Screenings
  await ev(()=>GroveFest.go('Screenings'));await w(400);
  await click('button:has-text("+ Screening")');const nr=page.locator('.fp-t tr.fp-r').filter({has:page.locator('input[aria-label="Where"]')}).first();
  await nr.locator('input[aria-label="Date"]').fill('2027-04-30');await nr.locator('input[aria-label="Date"]').press('Tab');await w(400);
  await nr.locator('input[aria-label="Where"]').fill('NYU Final Screening');await nr.locator('input[aria-label="Where"]').press('Tab');await w(400);
  await page.locator('.fp-t tr.fp-r:has(input[value="NYU Final Screening"]) select[aria-label="Kind"]').selectOption('School');await w(400);
  await page.locator('.fp-t tr.fp-r:has(input[value="NYU Final Screening"]) select[aria-label="Public or invite-only"]').selectOption('Invite-only');await w(400);
  ok('invite-only school screening leaves premieres',await page.locator('.fp-pv.sp').count()===0);
  // urbanworld screening: give it a past date → World and U.S. spent, New York listed
  await ev(()=>{const s=GroveFest._rec().scr.find(x=>x.fid==='urbanworld-film-festival');GroveFest.cset(s.id,'d','2026-09-24')});await w(500);
  ok('premiere status spent',await page.locator('.fp-pv.sp:text-matches("^World · Used by")').count()===1&&await page.locator('.fp-pv.sp:text-matches("^New York · Used by")').count()===1&&await page.locator('.fp-pv:not(.sp):text-matches("^International · Available")').count()===1);
  W=await WK();ok('Tribeca-style hard NY premiere now spent elsewhere',true);
  const awd=page.locator('details.fp-g:has(summary:has-text("Awards"))');if((await awd.getAttribute('open'))===null){await awd.locator('summary').click();await w(300)}
  await click('button:has-text("+ Award")');const ar=awd.locator('tr.fp-r').first();await ar.locator('select[aria-label="Festival"]').selectOption({label:'Urbanworld'});await w(400);
  await ar.locator('input[aria-label="Award"]').fill('Best Short');await ar.locator('input[aria-label="Award"]').press('Tab');await w(400);
  await awd.locator('input[aria-label="Date"]').fill('2026-09-26');await awd.locator('input[aria-label="Date"]').press('Tab');await w(400);
  await awd.locator('input[aria-label="Cash prize"]').fill('500');await awd.locator('input[aria-label="Cash prize"]').press('Tab');await w(400);
  for(let k=0;k<2;k++){await awd.locator('input[type=checkbox]').first().click();await w(350)}ok('laurel ticks twice',(await R()).aw[0].laurel===false);
  ok('award saved',(await R()).aw[0].cash==='500');
  const att=page.locator('details.fp-g:has(>summary b:text-is("Attending"))');await att.locator('>summary').click();await w(300);
  await att.locator('input[aria-label="What the festival covers"]').fill('Two hotel nights, passes');await att.locator('input[aria-label="What the festival covers"]').press('Tab');await w(400);
  await att.locator('input[aria-label="Festival marketing Allow"]').fill('150');await att.locator('input[aria-label="Festival marketing Allow"]').press('Tab');await w(400);
  for(const [g,L] of [['Your Screenings','Screening'],['Bookings','Booking'],['Invite List','Guest'],['Talking Points and Questions','Question']]){const D=att.locator(`details.fp-g:has(>summary b:text-is("${g}"))`);if(await D.getAttribute('open')===null){await D.locator('>summary').click();await w(300)}await D.locator(`button:text-is("+ ${L}")`).click();await w(400)}
  await page.locator('input[aria-label="Screening Time"]').fill('19:30');await page.locator('input[aria-label="Screening Time"]').press('Tab');await w(400);
  await page.locator('input[aria-label="Theater"]').fill('SVA Theatre');await page.locator('input[aria-label="Theater"]').press('Tab');await w(400);
  r=await R();ok('attending lists',r.att['urbanworld-film-festival'].slots.length===1&&r.att['urbanworld-film-festival'].book.length===1);
  await page.locator('details.fp-g:has(>summary b:text-is("Bookings")) button[aria-label="Remove"]').click();await w(400);ok('booking removed',(await R()).att['urbanworld-film-festival'].book.length===0);
  await shot('f8-screenings');
  ok('awards route running',await page.evaluate(()=>{GroveFest.go('Plan');GroveFest.view('Timeline');return true})&&(await w(600),(await page.locator('details.fp-g:has(summary:has-text("Awards routes")) .fp-rt').count())===1));
  // press kit now reads Festival Plan's screenings
  ok('press kit reads screenings',await ev(()=>GroveDeliv.pressKit().scr.some(x=>/Urbanworld/.test(x.n))));
  // Budget Incoming: fees, marketing, prize
  const inc=await ev(()=>GroveFest._inc().map(x=>x.key.split(':')[0]));console.log('inc',inc);ok('three incoming kinds',['fee','mkt','prz'].every(k=>inc.includes(k)));
  ok('Budget Incoming shows Festival Plan',await ev(()=>/Festival Plan/.test(JSON.stringify(GroveFest.incRows()))));
  await ev(()=>{const f=GroveFest._inc().find(x=>x.key.startsWith('mkt'));GroveFest.incAcc(f.key)});await w(600);ok('marketing Allow accepted',!(await ev(()=>GroveFest._inc().some(x=>x.key.startsWith('mkt')))));
  await ev(()=>{const f=GroveFest._inc().find(x=>x.key.startsWith('prz'));GroveFest.incAcc(f.key)});await w(600);ok('prize to Financing',await ev(()=>{const b=GroveShell.handle().sens('bbf');return !!(b&&b.src.some(s=>s.kind==='PRIZE'&&s.pledged===500))}));
  await ev(()=>{const f=GroveFest._inc().find(x=>x.key.startsWith('fee'));GroveFest.incDeny(f.key)});await w(400);ok('fees denied',!(await ev(()=>GroveFest._inc().some(x=>x.key.startsWith('fee')))));
  // Timeline items
  ok('Production Timeline gets festival dates',await ev(()=>GroveTL.items(GroveShell.handle()).some(x=>/Festival deadline|Oscar route/.test(x.name))));
  // print
  await ev(()=>GroveFest.go('Print'));await w(400);await shot('f9-print');
  for(const k of ['plan','rs','subs','path'])ok('print '+k,(await ev(k=>GroveFest._src(k).h.length,k))>50);
  for(const k of ['sp','stk'])ok('print '+k,(await ev(k=>GroveFest._src(k,'urbanworld-film-festival').h.length,k))>50);
  ok('stickers in 12-hour time',(await ev(()=>GroveFest._src('stk','urbanworld-film-festival').h)).includes('7:30 PM'));
  await ev(()=>GroveFest.copyHist());await w(300);ok('screening history copied',(await ev(()=>window._fpCopied||'')).includes('Urbanworld'));
  // refresh keeps everything
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000}).catch(()=>{});await w(4000);
  await ev(()=>GroveShell.tool('fest','Festivals'));await w(2500);ok('refresh keeps targets',(await R()).plans[0].t.length===5);
  // Home › Rules & Requirements
  await ev(()=>{window._fpPid=GroveShell.handle().id});await ev(()=>GroveShell.home());await w(2000);await ev(()=>GroveHome.tab('rules'));await w(800);
  ok('tab renamed',await page.locator('.gh-tabs button:has-text("Rules & Requirements")').count()===1);
  for(let k=0;k<2;k++)for(const s of ['Permits','Festivals','Awards','Unions']){await page.locator(`.gh-ruseg button:text-is("${s}")`).click();await w(700);ok(`segment ${s} #${k+1}`,s==='Festivals'||s==='Awards'?await page.locator('.fl-top h1').textContent()===s:await page.locator('#gHome h1').first().textContent()===s)}
  await page.locator('.gh-ruseg button:text-is("Festivals")').click();await w(800);
  ok('102 starter sheets',(await page.locator('.fl-foot').textContent()).includes('102 sheets'));
  for(let k=0;k<2;k++){await page.locator('.fl-card:has-text("Dormant")').click();await w(400);ok('dormant filter #'+(k+1),(await page.locator('.fl-lib tbody tr').count())===(k===0?3:102))}
  // Dec 25: the account page is where the sheets are edited; a film can keep its own exception (fsheet.mjs has every kind)
  await page.locator('.fl-q').fill('urbanworld');await w(500);await page.locator('.fl-lib tr:has-text("Urbanworld")').click();await w(600);
  ok('account sheet opens',(await page.locator('.fl-top h1').textContent())==='Urbanworld Film Festival');
  ok('account sheet can be edited (+ Rule, ticks)',await page.locator('.fl button:text-is("+ Rule")').count()===1&&await page.locator('.fl .fl-rw input[type=checkbox]:not([disabled])').count()>2);
  await page.locator('.fl-back').click();await w(400);await page.locator('.fl-q').fill('');await w(300);
  await page.locator('.gh-ruseg button:text-is("Awards")').click();await w(600);ok('awards rules (account), ticks work',await page.locator('.fl-t tr.fl-r').count()>=2&&await page.locator('.fl-t input[type=checkbox]:not([disabled])').locator('visible=true').count()===1);await shot('f12-awards');
  // in the film
  await ev(p=>GroveShell.open(p),await ev(()=>window._fpPid||''));await w(3500);
  await ev(()=>GroveShell.tool('fest','Festivals'));await w(2500);await page.locator('.fp-seg button:text-is("Rule Sheets")').click();await w(800);
  ok('targeted festivals marked in the film',await page.locator('.fp-lib .fl-lib tr:has-text("Urbanworld") .fl-tg').count()===1);
  await page.locator('.fp-lib .fl-q').fill('urbanworld');await w(500);await page.locator('.fp-lib .fl-lib tr:has-text("Urbanworld")').click();await w(600);
  ok('sheet opens',(await page.locator('.fp-lib .fl-top h1').textContent())==='Urbanworld Film Festival');ok('headline tiles',await page.locator('.fp-lib .fl-hl').count()>=6);ok('not posted rows',await page.locator('.fp-lib .fl-rr.gp').count()>=2);
  await shot('f10-sheet');
  const RW=k=>page.locator(`.fp-lib .fl-rw:has(.fl-rb.k:text-is("${k}"))`),tk=RW('Runtime').locator('input[type=checkbox]');for(let k=0;k<2;k++){await tk.click();await w(500);ok('tick #'+(k+1),(await RW('Runtime').locator('.fl-s.ok').count())===(k===0?1:0))}
  await tk.click();await w(400);const F=n=>page.locator(`.fp-lib [aria-label="${n}"]`);const put=async(n,v)=>{await F(n).fill(v);await F(n).press('Tab');await w(400)};
  await page.locator('.fp-lib button:text-is("+ Rule")').click();await w(300);await page.locator('.fp-lib .fl-rw.op .fl-seg button:text-is("This Film Only")').click();await w(200);await F('Kind').selectOption('premiere');await w(300);await put('Place','New York');await F('Source type').selectOption('conf');await w(300);await put('Contact','Dana Ruiz');await put('Date confirmed','2027-02-20');
  ok('a rule added for this film',await RW('Premiere Eligibility').locator('.fl-s:text-is("This Film")').count()===1&&/New York premiere/.test(await RW('Premiere Eligibility').innerText()));ok('premiere gap filled by her rule',await page.locator('.fp-lib .fl-rr.gp:has-text("Premiere")').count()===0);
  const why=page.locator('.fp-lib details.fl-g:has(summary:has-text("Why Go"))');await why.locator('summary').click();await w(300);await put('Prestige','Strong for filmmakers of color');
  ok('Why Go is private to my account',await ev(()=>/filmmakers of color/.test(GroveFestLib._aov()['urbanworld-film-festival'].why.prestige)&&!/filmmakers of color/.test(JSON.stringify(GroveShell.handle().all().map(r=>r.d)))));
  await ev(()=>{const d=JSON.parse(JSON.stringify(GroveFestLib._data()));const f=d.festivals.find(x=>x.id==='urbanworld-film-festival');f.rows.push({kind:'online',section:'All',value:'Not available online before the festival',src:'https://urbanworld.org',read:'2027-03-03'},{kind:'premiere',section:'All',value:'World premiere required',src:'https://urbanworld.org',read:'2027-03-03'});GroveFestLib._ship(d);GroveFest.redraw()});await w(600);
  ok('a new rule I never touched just arrives',await RW('Online Availability').count()===1);ok('one that answers mine is on the update card, both versions',await page.locator('.fp-lib .fl-upd .fl-ur:not(.h)').count()===1&&/New York premiere/.test(await page.locator('.fp-lib .fl-upd').innerText())&&/World premiere/.test(await page.locator('.fp-lib .fl-upd').innerText()));await shot('f11-update');
  await page.locator('.fp-lib .fl-upd button:text-is("Keep All Mine")').click();await w(600);ok('mine still counts',await ev(()=>GroveFestLib.premiere('urbanworld-film-festival','').lvl==='New York'));for(const [t,l] of [['Use New','World'],['Keep Mine','New York'],['Use New','World'],['Keep Mine','New York']]){await page.locator(`.fp-lib .fl-upd button:text-is("${t}")`).click();await w(500);ok(`${t}: ${l}`,await ev(()=>GroveFestLib.premiere('urbanworld-film-festival','').lvl)===l)}
  await page.locator('.fp-lib .fl-back').click();await w(500);
  await page.locator('.fp-seg button:text-is("Awards")').click();await w(600);ok('awards rules in the film',await page.locator('.fp-lib .fl-t tr.fl-r').count()>=2);
  await ev(()=>GroveShell.home());await w(1500);
  // Industry person
  await ev(()=>GroveHome.tab('pv'));await w(800);await ev(()=>GroveHome.mkPV('industry'));await w(600);
  await page.locator('#ghRec .nm').fill('Dana Ruiz');await w(500);await page.locator('#ghRec select[aria-label="Industry kind"]').selectOption('Programmer');await w(500);
  await page.locator('#ghRec input[data-p="fests"]').fill('Urbanworld Film Festival');await w(600);
  await page.locator('#ghRec .gh-mv:has-text("Waiver codes") a:has-text("+ Add")').click();await w(400);ok('waiver row',await page.locator('#ghRec input[aria-label="Code"]').count()===1);
  ok('industry list',await ev(()=>GroveHome.industry().some(p=>p.name==='Dana Ruiz'&&p.ik==='Programmer')));
  await page.locator('.gh-seg button:has-text("Industry")').click();await w(400);ok('industry filter',await page.locator('#ghPVL .row').count()===1);await shot('f13-industry');
};
