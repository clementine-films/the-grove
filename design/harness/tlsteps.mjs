// Production Timeline + Production Slate: every control twice, leave and come back, refresh. Cloud harness only.
export default async function(page,ok,shot,errs){const w=t=>page.waitForTimeout(t);const ev=(f,a)=>page.evaluate(f,a);
  const tl=()=>ev(()=>JSON.parse(JSON.stringify((GroveBoard.handle().get('tl')||{d:{ms:[]}}).d)));
  const vis=sel=>page.locator(sel).filter({visible:true});
  const click=async(sel,i=0)=>{await vis(sel).nth(i).click();await w(450)};
  const nav=async p=>{await ev(p=>[...document.querySelectorAll('#side .nav')].find(x=>x.textContent.trim()===p).click(),p);await w(700)};
  const PHONE=+(process.env.W||1440)<700;
  // since Stage B (12) a new account's Slate is empty: this test's own calendar and cadence
  await ev(async j=>{await CFAccount.collection('grove').doc('slate').set({kind:'slate',j,at:Date.now()})},(await import('fs')).readFileSync('slate-seed.json','utf8'));
  // header row on the Hub
  await ev(()=>GroveShell.hub());await w(1200);
  ok('hub: Production Timeline button in header row',await ev(()=>!!document.querySelector('.sp-hb .sp-tlb')));
  ok('hub: Timeline not repeated as a stage tool',await ev(()=>![...document.querySelectorAll('.sp-tl .sp-r')].some(b=>b.textContent.includes('Production Timeline'))));
  await shot('01-hub');
  await ev(()=>GroveShell.stage('pre'));await w(1000);ok('stage page: Timeline in header row',await ev(()=>!!document.querySelector('.sp-hb .sp-tlb')));await shot('02-stage');
  for(const r of [1,2]){await click('.sp-hb .sp-tlb');ok('header button opens Timeline '+r,await ev(()=>GroveBoard.tool()==='tl'&&!!document.querySelector('.tl-top h1')));if(r===1){await ev(()=>GroveShell.stage('pre'));await w(800)}}
  ok('roadmap: shoot from Schedule shown',await ev(()=>!!document.querySelector('.tl-it.ro')));
  await shot('03-roadmap-empty');
  // add milestones (twice)
  const m0=(await tl()).ms.length;
  for(const r of [1,2]){await click('.tl-top .btn.or');ok('add milestone '+r,(await tl()).ms.length===m0+r);ok('editor opens '+r,await ev(()=>!!document.querySelector('.tl-ed .tl-nm')))}
  let ms=(await tl()).ms;
  await page.fill('.tl-ed .tl-nm','Tech scout');await page.keyboard.press('Tab');await w(500);
  ok('rename',(await tl()).ms.find(m=>m.name==='Tech scout'));
  // window rule
  await vis('.tl-ed .tl-seg button').filter({hasText:'Window'}).first().click();await w(500);ok('rule → window',(await tl()).ms.find(m=>m.name==='Tech scout').rule.k==='win');
  await vis('.tl-ed .tl-seg button').filter({hasText:'Window'}).first().click();await w(400);ok('window again stays window',(await tl()).ms.find(m=>m.name==='Tech scout').rule.k==='win');
  const nums=vis('.tl-ed input[type=number]');await nums.nth(0).fill('10');await nums.nth(0).press('Tab');await w(400);await nums.nth(1).fill('8');await nums.nth(1).press('Tab');await w(500);
  let R=(await tl()).ms.find(m=>m.name==='Tech scout').rule;ok('window T–10 to T–8',R.off===-10&&R.off2===-8);
  const T=await ev(()=>GroveTL.ctxOf(GroveBoard.handle()).T);
  const it=async n=>ev(n=>GroveTL.items(GroveBoard.handle()).find(x=>x.name===n),n);
  let x=await it('Tech scout');const add=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
  ok('window dates computed from T',x.d===add(T,-10)&&x.d2===add(T,-8));
  // firm, importance (twice)
  for(const r of [1,2]){await vis('.tl-ed .tl-seg button').filter({hasText:'Firm'}).first().click();await w(400);ok('firm '+r,(await tl()).ms.find(m=>m.name==='Tech scout').firm===true)}
  for(const r of [1,2]){await vis('.tl-imp button').filter({hasText:'Full day'}).first().click();await w(400);ok('importance full day '+r,(await tl()).ms.find(m=>m.name==='Tech scout').imp==='full')}
  for(const r of [1,2]){await vis('.tl-own button').filter({hasText:'Director'}).first().click();await w(400);ok('owner toggle '+r,(await tl()).ms.find(m=>m.name==='Tech scout').own.includes('Director')===(r===1))}
  await vis('.tl-own button').filter({hasText:'Director'}).first().click();await w(300);await vis('.tl-own button').filter({hasText:/^Producer$/}).first().click();await w(300);
  await shot('04-editor');
  // second milestone: counted from Tech scout, skip weekends
  await vis('.tl-ed .tl-x').first().click();await w(300);ok('close editor',await ev(()=>!document.querySelector('.tl-ed')));
  await ev(()=>{const m=JSON.parse(JSON.stringify(GroveBoard.handle().get('tl').d));const n=m.ms.find(x=>x.name==='New milestone');GroveTL.open(n.id)});await w(500);
  await page.fill('.tl-ed .tl-nm','Key unit meeting');await page.keyboard.press('Tab');await w(400);
  const ts=(await tl()).ms.find(m=>m.name==='Tech scout').id;
  await page.selectOption('.tl-ed .tl-i select:last-of-type',ts);await w(500);
  const nm=vis('.tl-ed input[type=number]').first();await nm.fill('6');await nm.press('Tab');await w(300);
  await page.selectOption('.tl-ed .tl-i select[aria-label="Before or after"]','1');await w(500);
  R=(await tl()).ms.find(m=>m.name==='Key unit meeting').rule;ok('counted from another milestone',R.a===ts&&R.off===6);
  x=await it('Key unit meeting');ok('date = tech scout + 6',x.d===add(add(T,-10),6));
  for(const r of [1,2]){await vis('.tl-ed .chk input').first().setChecked(r===1);await w(400);ok('skip weekends toggle '+r,!!(await tl()).ms.find(m=>m.name==='Key unit meeting').skipW===(r===1))}
  await vis('.tl-ed .chk input').first().setChecked(true);await w(400);
  x=await it('Key unit meeting');ok('skip weekends rolls off a weekend',[1,2,3,4,5].includes(new Date(x.d+'T12:00:00').getDay()));
  // guardrail not after a date
  await page.selectOption('.tl-ed select[onchange*="\'na\'"]','date');await w(500);ok('guardrail set',!!(await tl()).ms.find(m=>m.name==='Key unit meeting').na);
  await page.selectOption('.tl-ed select[onchange*="\'na\'"]','');await w(400);ok('guardrail cleared',!(await tl()).ms.find(m=>m.name==='Key unit meeting').na);
  // move by hand, then put back; moving the first shoot day moves counted dates
  const before=(await it('Key unit meeting')).d;await page.fill('.tl-ed input[type=date][onchange*="hand"]',add(before,2));await page.keyboard.press('Tab');await w(500);
  x=await it('Key unit meeting');ok('moved by hand shows default',x.moved&&x.def===before&&x.d===add(before,2));
  ok('editor shows Put back',await ev(()=>!!document.querySelector('.tl-mvd')));
  for(const r of [1,2]){if(await vis('.tl-mvd .lnk').count()){await click('.tl-mvd .lnk')}ok('put back '+r,!(await tl()).ms.find(m=>m.name==='Key unit meeting').hand)}
  // done: tick twice
  for(const r of [1,2]){const cb=vis('.tl-ed .chk input').nth(2);await cb.setChecked(r===1);await w(400);ok('done '+r,!!(await tl()).ms.find(m=>m.name==='Key unit meeting').done===(r===1))}
  // drag on the roadmap
  await vis('.tl-ed .tl-x').first().click();await w(300);if(!PHONE){
  const el=vis(`.tl-it[data-id="${ts}"]`).first();const bx=await el.boundingBox();await page.mouse.move(bx.x+5,bx.y+10);await page.mouse.down();await page.mouse.move(bx.x+5+60,bx.y+10,{steps:6});await page.mouse.up();await w(700);
  x=await it('Tech scout');ok('drag moves by hand',!!x.moved);ok('drag moves the counted milestone too',(await it('Key unit meeting')).d!==before);
  await ev(id=>GroveTL.unhand(id),ts);await w(400);}
  // zoom twice
  for(const r of [1,2]){await vis('.tl-top .seg button').filter({hasText:'Weeks'}).first().click();await w(400);ok('weeks zoom '+r,await ev(()=>!!document.querySelector('.tl-wk')));await vis('.tl-top .seg button').filter({hasText:'Months'}).first().click();await w(400);ok('months zoom '+r,await ev(()=>!document.querySelector('.tl-wk')))}
  await vis('.tl-top .seg button').filter({hasText:'Weeks'}).first().click();await w(400);
  await ev(()=>GroveTL.open(JSON.parse(JSON.stringify(GroveBoard.handle().get('tl').d)).ms[0].id));await w(400);await shot('05-roadmap-weeks');
  // read-only item opens its tool
  await vis('.tl-ed .tl-x').first().click();await w(300);await ev(()=>GroveTL.open('x:shoot'));await w(400);ok('read-only panel with Open',await ev(()=>/Open Schedule/.test(document.querySelector('.tl-ed').textContent)));
  await vis('.tl-ed .tl-x').first().click();await w(300);
  // Month: day panel twice; day status; add on day
  for(const r of [1,2]){await nav('Month');ok('month page '+r,await ev(()=>!!document.querySelector('.tl-cal')));await vis('.tl-g .c.sd').first().click();await w(500);ok('day panel '+r,await ev(()=>/Shoot Day/.test(document.querySelector('.tl-ed').textContent)));await nav('Roadmap')}
  await nav('Month');await vis('.tl-g button.c:not(.sd)').nth(3).click();await w(500);
  await vis('.tl-ed .btn.or').first().click();await w(600);ok('+ milestone on a day → roadmap editor',await ev(()=>GroveTL&&document.querySelector('.tl-nm')&&document.querySelector('.tl-nm').value==='New milestone'));
  await ev(()=>{const m=GroveBoard.handle().get('tl').d.ms.find(x=>x.name==='New milestone');GroveTL.set(m.id,'name','Table read')});await w(400);
  await nav('Month');await vis('.tl-g button.c:not(.sd)').nth(5).click();await w(500);
  // a day's status lives in the Schedule's Calendar (1.9): the Timeline's day panel only shows it, as a link there
  ok('day panel: no status buttons',!(await vis('.tl-ed .tl-seg button').filter({hasText:'Holiday'}).count()));
  ok('day panel: status is a link to the Calendar',await ev(()=>[...document.querySelectorAll('.tl-ed button.ggo, button.ggo')].some(b=>/Working day|Off day|Holiday|Company travel|Not in the working week/.test(b.textContent))));
  await shot('06-month');
  // Plan
  for(const r of [1,2]){await nav('Plan');ok('plan table '+r,await ev(()=>!!document.querySelector('.tl-pt')&&/Director/.test(document.querySelector('.tl-pt thead').textContent)));await nav('Roadmap')}
  await nav('Plan');ok('day-by-day has tech scout',await ev(()=>/Tech scout/.test(document.querySelector('.tl-pt').textContent)));await shot('07-plan');
  // Print
  await nav('Print');await w(2500);ok('print preview pages',await ev(()=>document.querySelectorAll('#tlPages .pgx').length>0));
  for(const r of [1,2]){await vis('.prr input').nth(1).setChecked(true);await w(1800);ok('countdown on '+r,await ev(()=>/Countdown/.test(document.getElementById('tlPages').textContent)));
    await vis('.prr input').nth(1).setChecked(false);await w(1500);ok('countdown off '+r,await ev(()=>!/Countdown ·/.test(document.getElementById('tlPages').textContent)))}
  await vis('.prr input').nth(1).setChecked(true);await vis('.prr input').nth(2).setChecked(true);await w(2500);await shot('08-print');
  ok('print file name',await ev(()=>/_Timeline_\d{4}-\d\d-\d\d/.test(document.querySelector('.prgo .why').textContent)));
  // ics
  const [dl]=await Promise.all([page.waitForEvent('download'),vis('.prgo .btn:not(.or)').first().click()]);ok('ics download',/\.ics$/.test(dl.suggestedFilename()));
  const icsPath=await dl.path();const fs=await import('fs');const txt=fs.readFileSync(icsPath,'utf8');ok('ics has events',/BEGIN:VEVENT[\s\S]*Tech scout/.test(txt));
  // leave and come back
  await ev(()=>GroveShell.tool('sched','Schedule'));await w(900);await ev(()=>{schTab='Calendar';render()});await w(700);
  ok('schedule calendar shows timeline milestones',await ev(()=>/Tech scout/.test(document.querySelector('.calwrap').textContent)));await shot('09-sched-cal');
  await ev(()=>GroveShell.tool('tl'));await w(900);ok('back in Timeline (Print kept)',await ev(()=>document.querySelector('.ph1 h1')&&/Print/.test(document.querySelector('.ph1 h1').textContent)||!!document.querySelector('.tl-top')));
  await nav('Roadmap');
  // hub next date
  await ev(()=>GroveShell.hub());await w(900);ok('hub NEXT reads timeline',await ev(()=>/Next/i.test(document.querySelector('.sp-facts').textContent)));
  // refresh
  await ev(()=>GroveShell.tool('tl','Plan'));await w(800);await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()==='tl',null,{timeout:40000});await w(2500);
  ok('refresh returns to Timeline Plan',await ev(()=>!!document.querySelector('.tl-pt')));
  // Slate
  await ev(()=>GroveShell.home());await w(1500);await ev(()=>GroveHome.tab('slate'));await w(3500);
  ok('slate opens',await ev(()=>!!document.querySelector('.gslt-top h1')));
  ok('seeded cadence',await ev(()=>GroveSlate._state().cad[0].name==='Spring Narrative'));
  ok('lane for the sample production',await ev(()=>!!document.querySelector('.gslt-ln')));await shot('10-slate-lanes');
  for(const r of [1,2]){await click('.gslt-r .gh-btn.or');ok('add planned production '+r,await ev(()=>GroveSlate._state().plans.filter(p=>!p.pid).length)===r)}
  const T0=await ev(()=>GroveTL?null:null);
  const prows=vis('.gslt-t tbody tr').filter({has:page.locator('input[aria-label="First shoot day"]')});
  const sampleT=await ev(()=>GroveSlate._lanes().find(l=>l.kind==='prod').T);
  await prows.nth(0).locator('input[aria-label="First shoot day"]').fill(sampleT);await prows.nth(0).locator('input[aria-label="First shoot day"]').press('Tab');await w(600);
  await prows.nth(1).locator('input[aria-label="First shoot day"]').fill(add(sampleT,14));await prows.nth(1).locator('input[aria-label="First shoot day"]').press('Tab');await w(600);
  ok('clash found',await ev(()=>GroveSlate._checks().some(c=>c.lv==='x'&&/Clash/.test(c.t))));await shot('11-slate-clash');
  for(const r of [1,2]){await click('.gslt-tabs button',1);ok('check tab '+r,await ev(()=>!!document.querySelector('.gslt-day')));await click('.gslt-tabs button',0)}
  await click('.gslt-tabs button',1);await shot('12-check');
  const fx=vis('.gslt-c .fx .gh-btn.or');if(await fx.count()){const n0=await ev(()=>GroveSlate._checks().filter(c=>c.lv==='x').length);await fx.first().click();await w(800);ok('fix reduces clashes',await ev(()=>GroveSlate._checks().filter(c=>c.lv==='x').length)<n0)}else ok('a fix offered',false);
  const ig0=await ev(()=>Object.keys(GroveSlate._state().ign).length);await vis('.gslt-c .fx .gh-btn:not(.or)').first().click();await w(500);ok('ignore',await ev(()=>Object.keys(GroveSlate._state().ign).length)===ig0+1);
  // what-if drag + put back
  await click('.gslt-tabs button',0);if(!PHONE){const b=vis('.gslt-shoot').nth(1);const bb=await b.boundingBox();await page.mouse.move(bb.x+2,bb.y+5);await page.mouse.down();await page.mouse.move(bb.x+60,bb.y+5,{steps:5});await page.mouse.up();await w(600);
  ok('what-if bar',await ev(()=>!!document.querySelector('.gslt-wi')));await shot('13-whatif');await click('.gslt-wi .gh-btn:not(.or)');ok('put back',await ev(()=>!document.querySelector('.gslt-wi')));}
  // swap
  for(const r of [1,2]){await click('.gslt-r .gh-btn',0);ok('swap mode '+r,await ev(()=>!!document.querySelector('.gslt-wi')));await click('.gslt-wi .gh-btn');ok('swap cancel '+r,await ev(()=>!document.querySelector('.gslt-wi')))}
  // availability, cadences, program
  await click('.gslt-tabs button',2);for(const r of [1,2]){await vis('.gslt-wkg .gh-btn').filter({hasText:'Class'}).nth(1).click();await w(400);ok('weekly Class '+r,await ev(()=>GroveSlate._state().avail.wk[1]==='class'))}
  await vis('.gslt-card > .gh-btn').filter({hasText:'+ Break'}).first().click();await w(400);ok('add break',await ev(()=>GroveSlate._state().avail.br.length===1));await shot('14-avail');
  await click('.gslt-tabs button',3);ok('cadence editor',await ev(()=>!!document.querySelector('.gslt-et')));await shot('15-cad');
  for(const r of [1,2]){await vis('.gslt-card > .gh-btn').filter({hasText:'+ Date'}).first().click();await w(400)}ok('add cadence dates',await ev(()=>GroveSlate._state().cad[0].ev.filter(v=>v.name==='New date').length===2));
  await click('.gslt-tabs button',4);ok('program calendar',await ev(()=>/Production windows/i.test(document.querySelector('.gslt').textContent)));await shot('16-prog');
  // link the sample to the cadence → pencils in its Timeline → accept one, skip one
  await click('.gslt-tabs button',0);const sel=vis('.gslt-t select').filter({has:page.locator('option',{hasText:'Spring Narrative'})}).first();await sel.selectOption({label:'Spring Narrative'});await w(800);
  ok('sample linked to cadence',await ev(()=>GroveSlate._state().plans.some(p=>p.pid&&p.cad)));
  await ev(()=>{const r=GroveSlate._lanes().find(l=>l.kind==='prod');GroveSlate.openProd(r.pid)});await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await w(2500);
  await ev(()=>{const p=document.getElementById('gPrompt');if(p)GroveShell.closePrompt()});await ev(()=>GroveShell.tool('tl','Roadmap'));await w(2500);
  ok('pencilled list shows',await ev(()=>!!document.querySelector('.tl-pen')));await shot('17-pencils');
  const n0=(await tl()).ms.length;await vis('.tl-pr .btn.or').first().click();await w(900);ok('accept one',(await tl()).ms.length===n0+1);
  const p0=await ev(()=>document.querySelectorAll('.tl-pr').length);await vis('.tl-pr .btn:not(.or)').first().click();await w(900);ok('skip one',await ev(()=>document.querySelectorAll('.tl-pr').length)===p0-1);
  ok('program dates on timeline',await ev(()=>GroveTL.items(GroveBoard.handle()).some(x=>x.src==='Program calendar')));
  await shot('18-after-accept');
}
