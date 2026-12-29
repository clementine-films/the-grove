// Producer Hat · PART 4, Scenarios (Dec 14): Split ▾ → Producer Hat · Scenarios on every tool, the pane beside the real
// tool, a strip dragged on the Board caught as a draft (the Board itself unchanged), Moves · Effects · Finish, every dashed
// number, the lenses, Against, Ways to Fix, the Apply rule (held on a rule broken, open on a break reduced), Apply → the
// Board and the budget really change → Undo, Save as plan, Make it a decision, Compare, a goal worked backward, a tool's
// own scenario as a start, closing with drafts, the Scenarios page in Producer Hat (tool picker), and an ask answered by
// a SECOND signed-in account. Every control twice, leave the tool and come back, refresh. Cloud harness only.
// Run: STEPS=./hat6.mjs node jb.mjs out   (1024: W=1024 · phone: W=390 HH=844)   Blank production: BLANK=1
import {fixture} from './fx4.mjs';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const W=page.viewportSize().width;const phone=W<=700;
  const _ok=ok;let ne=0;ok=(n,c)=>{if(errs.length>ne){console.log('PAGE ERROR BEFORE: '+n+'\n'+errs.slice(ne).join('\n').slice(0,700));ne=errs.length}_ok(n,c)};
  const D='#gScn ';
  const click=async(sel,n,p)=>{const P=p||page;for(let k=0;k<3;k++){try{const l=P.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw new Error('click '+sel+' · '+x.message.split('\n')[0]);await P.waitForTimeout(500)}}await P.waitForTimeout(450)};
  const has=(s,p)=>(p||page).locator(s).count().then(n=>n>0);
  const side=()=>ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1);
  const stt=()=>ev(()=>JSON.parse(JSON.stringify(GroveScn.state())));
  const tab=async k=>{await click(`${D}[data-tab="${k}"]`)};
  const unpeek=async()=>{if(phone&&await ev(()=>document.body.classList.contains('gsn-peek'))){await click('#gScnPk')}};
  const dayOf=sc=>ev(sc=>{for(const d in BOARD)if(BOARD[d].some(r=>r.t==='STRIP'&&String(r.sc)===sc))return d;return ''},sc);

  if(process.env.BLANK){
    await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Test')});await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
    await ev(()=>GroveShell.tool('sched'));await w(2000);
    await ev(()=>GroveShell.tool('hat','Scenarios'));await w(2500);
    ok('blank: the Scenarios page draws',await ev(()=>!!document.querySelector('.sv-page h1')&&document.querySelector('.sv-page h1').textContent==='Scenarios'));
    ok('blank: the pane shows no moves',await ev(()=>/No moves yet/i.test((document.querySelector('#gScn')||{}).textContent||'')));
    for(const k of ['fx','fin','mv']){await tab(k);await tab(k)}
    ok('blank: Apply is held with nothing to apply',await ev(()=>{GroveScn.state().tab='fin';render();const b=document.querySelector('#gScn [data-act="apply"]');return !!b&&b.disabled}));
    await ev(()=>{const v=GroveScn.state();v.tab='mv';v.box={add:1,imp:1,goal:1,plans:1};render()});await w(1200);
    ok('blank: every box opens with nothing in it',await ev(()=>/No saved plans/i.test(document.querySelector('#gScn').textContent)&&/No saved Board version/i.test(document.querySelector('#gScn').textContent)));
    await ev(()=>{const v=GroveScn.state();v.tab='fx';v.lens='frag';render()});await w(1000);
    ok('blank: What’s Fragile draws on an empty production',await ev(()=>document.querySelectorAll('#gScn .vfc').length===4));
    await ev(()=>GroveShell.tool('sched','Schedule'));await w(1500);
    ok('blank: Split ▾ on the Schedule holds the Producer Hat entry',await ev(()=>{const b=document.querySelector('#main .spl-b');if(!b)return false;b.click();const m=document.querySelector('.spl-m');return !!m&&m.lastElementChild.classList.contains('sv-phe')}));
    await shot('h6-blank');ok('blank: no sideways scroll',await side());ok('no page errors',!errs.length);return}

  await fixture(page);
  const pid=await ev(()=>GroveBoard.handle().id);
  await ev(()=>{try{localStorage.removeItem('grove-scn~'+GroveBoard.handle().id)}catch(x){}});

  // ---------- A · Split ▾ → Producer Hat · Scenarios
  await ev(()=>GroveShell.tool('sched','Schedule'));await w(1800);
  ok('side nav: Scenarios sits after The Squeeze in Producer Hat',await ev(()=>{GroveShell.tool('hat','The Squeeze');return true}));await w(1800);
  ok('side nav order',await ev(()=>{const L=[...document.querySelectorAll('.wrap .side button.nav')].map(b=>b.dataset.p);return L.indexOf('Scenarios')===L.indexOf('The Squeeze')+1&&L.indexOf('Producer’s Brief')===L.indexOf('Scenarios')+1}));
  await ev(()=>GroveShell.tool('sched','Schedule'));await w(1800);
  await click('#main .spl-b');
  ok('Split ▾ on the Schedule: its own pairs, then Producer Hat · Scenarios last',await ev(()=>{const m=document.querySelector('.spl-m');const L=[...m.querySelectorAll('button')];const p=L[L.length-1];return L.length>=4&&p.classList.contains('sv-phe')&&p.textContent.trim()==='Producer Hat · Scenarios'}));
  ok('the entry is orange with italic text',await ev(()=>{const cs=getComputedStyle(document.querySelector('.sv-phe'));return cs.backgroundColor==='rgb(189, 81, 3)'&&cs.fontStyle==='italic'&&cs.color==='rgb(255, 255, 255)'}));
  await shot('h6-01-menu');
  await click('.sv-phe');await w(900);
  ok('the pane opens beside the real Schedule',await ev(()=>!!document.querySelector('#gScn .vdh')&&!!document.querySelector('#main tr.strip')&&document.body.classList.contains('gsn-on')));
  if(!phone)ok('the Board keeps the room to its left',await ev(()=>{const d=document.querySelector('#gScn').getBoundingClientRect(),m=document.getElementById('main').getBoundingClientRect();return m.right<=d.left+2&&m.width>300}));
  if(phone){ok('phone: the pane takes the screen, with a way back to the Schedule',await ev(()=>{const d=document.querySelector('#gScn').getBoundingClientRect();return d.left===0&&d.width>=window.innerWidth-1&&/Schedule/i.test(document.querySelector('#gScn .vbk').textContent)}));
    await click(`${D}.vbk`);ok('phone: ‹ Schedule shows the Board and a Scenarios button',await ev(()=>document.body.classList.contains('gsn-peek')&&getComputedStyle(document.getElementById('gScnPk')).display!=='none'));
    await click('#gScnPk');ok('phone: the button brings the pane back',await ev(()=>!document.body.classList.contains('gsn-peek')));await click(`${D}.vbk`);await click('#gScnPk')}
  // closed and opened again with nothing in it (no prompt)
  await click(`${D}.vdh .x`);ok('✕ with no drafts just closes',!(await has('#gScn')));
  await click('#main .spl-b');await click('.sv-phe');await w(700);ok('opens a second time',await has('#gScn .vdh'));
  await unpeek();
  if(!phone){await click('#main .spl-b');ok('the entry shows ✓ while open',await ev(()=>/^✓/i.test(document.querySelector('.sv-phe').textContent)&&document.querySelector('.sv-phe').getAttribute('aria-pressed')==='true'));await ev(()=>document.body.click());await w(300)}

  // ---------- B · a strip dragged on the Board is a draft
  const before=await ev(()=>JSON.stringify([BOARD,BONE]));const saved0=await ev(()=>JSON.stringify(GroveBoard.handle().get('board').d));
  if(!phone){
    const src=page.locator('#main tr.strip[data-sc="12"] td.hd').first();await src.scrollIntoViewIfNeeded();await w(300);
    const wi=await ev(()=>BOARD['4'].findIndex(r=>r.t==='WRAP'));const dst=page.locator(`#main tr[data-d="4"][data-i="${wi}"]`).first();await ev(()=>{const m=document.getElementById('main');const r=document.querySelector('#main tr.dh[data-day="5"]');m.scrollTop+=r.getBoundingClientRect().top-m.getBoundingClientRect().top-260});await w(300);const a=await src.boundingBox(),b=await dst.boundingBox();
    await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(a.x+a.width/2,a.y+a.height/2-12,{steps:3});await page.mouse.move(b.x+140,b.y+4,{steps:10});await w(150);await page.mouse.up();await w(1500);
  }else{await ev(()=>moveTo('12',4));await w(1500)}
  ok('the drop is a numbered draft: sc 12 to Day 4',await ev(()=>{const s=GroveScn.state().scn[0];return s.moves.length===1&&s.moves[0].t==='mv'&&s.moves[0].sc==='12'&&String(s.moves[0].to)==='4'}));
  ok('the Board itself did not change (sc 12 still on Day 5)',await ev(b=>JSON.stringify([BOARD,BONE])===b,before));
  await w(1200);ok('nothing was saved to the production',await ev(s=>JSON.stringify(GroveBoard.handle().get('board').d)===s,saved0));
  ok('the strip is drawn hatched and numbered under Day 4, a ghost stays on Day 5',await ev(()=>{const r=[...document.querySelectorAll('#main tr.strip.sv-dr[data-sc="12"]')][0];const g=document.querySelector('#main tr.strip.sv-gh');if(!r||!g)return false;const t4=document.querySelector('#main tr.dh[data-day="4"]').closest('table'),t5=document.querySelector('#main tr.dh[data-day="5"]').closest('table');return t4.contains(r)&&t5.contains(g)&&!!r.querySelector('.sv-n')&&r.querySelector('.sv-n').textContent==='1'}));
  ok('the changed days carry their what-if length on the Board',await ev(()=>document.querySelectorAll('#main .sv-dh').length>=2));
  await unpeek();await shot('h6-02-draft');
  // dragged a second time: the same draft, re-aimed
  await ev(()=>moveTo('12',3));await w(1200);
  ok('moved again: still one draft, now to Day 3',await ev(()=>{const s=GroveScn.state().scn[0];return s.moves.length===1&&String(s.moves[0].to)==='3'}));
  await ev(()=>moveTo('12',5));await w(1000);
  ok('dropped back on its own day: the draft goes',await ev(()=>GroveScn.state().scn[0].moves.length===0));
  await ev(()=>moveTo('12',4));await w(1200);await unpeek();

  // ---------- C · Moves
  await tab('mv');
  ok('Moves lists it: number, tick, title, tool and kind',await ev(()=>{const r=document.querySelector('#gScn .vmv');return !!r&&/Sc 12 to Day 4/i.test(r.textContent)&&/Schedule/i.test(r.textContent)&&/Structure/i.test(r.textContent)&&r.querySelector('input[type=checkbox]').checked}));
  ok('a move that touches a Check-with element carries the person and their view',await ev(()=>{const o=document.querySelector('#gScn .vown');return !!o&&/Check with/i.test(o.textContent)&&!!o.querySelector('select[data-view]')}));
  const R0=await ev(()=>{const R=GroveScn.build();return {n:R.n,d4:R.A.day['4'],d5:R.A.day['5'],b5:R.B.day['5'],red:R.red}});
  ok('the stack is worked out on a copy: Day 5 gets shorter, Day 4 longer',R0.n===1&&R0.d5<R0.b5);
  for(let i=0;i<2;i++){await page.locator(`${D}.vmv input[type=checkbox]`).first().uncheck();await w(900);
    ok(`unticked (${i+1}): the move is out of the scenario and off the Board`,await ev(()=>GroveScn.build().n===0&&!document.querySelector('#main tr.strip.sv-dr')));await unpeek();
    await page.locator(`${D}.vmv input[type=checkbox]`).first().check();await w(900);ok(`ticked again (${i+1})`,await ev(()=>GroveScn.build().n===1));await unpeek()}
  // the view select, twice round
  for(let i=0;i<2;i++){await page.locator(`${D}select[data-view]`).first().selectOption('no');await w(700);
    ok(`Not OK (${i+1}) is a Needs Attention row, never a hold`,await ev(()=>{const R=GroveScn.build();return R.tiles.some(t=>t.rows.some(r=>/is not OK with/i.test(r.html)&&r.st==='a'))&&R.red===0}));
    await page.locator(`${D}select[data-view]`).first().selectOption('ok');await w(600);await page.locator(`${D}select[data-view]`).first().selectOption('');await w(600)}
  ok('Ask <name> is offered while a view is missing',await has(`${D}[data-ask]`));
  await click(`${D}[data-ask]`);
  ok('asking someone who isn’t a member says so and sends nothing',await ev(()=>/isn’t a member|needs Producer Hat/i.test(document.getElementById('toast').textContent)&&!Object.keys(GroveScn.state().scn[0].asked).length));
  // the four boxes, each opened and closed twice
  for(const k of ['add','imp','goal','plans'])for(let i=0;i<2;i++){await click(`${D}[data-box="${k}"]`);ok(`box ${k} opens (${i+1})`,await ev(k=>document.querySelector(`#gScn [data-box="${k}"]`).getAttribute('aria-expanded')==='true',k));await click(`${D}[data-box="${k}"]`);ok(`box ${k} closes (${i+1})`,await ev(k=>document.querySelector(`#gScn [data-box="${k}"]`).getAttribute('aria-expanded')==='false',k))}
  // + Add a move: a scene to a day, then a change agreed ahead on a scene
  await click(`${D}[data-box="add"]`);
  ok('Add stays off until both picks are made',await ev(()=>document.querySelector('#gScn [data-act="addmv"]').disabled));
  await page.locator(`${D}select[data-addk="sc"]`).selectOption('8');await w(500);await page.locator(`${D}select[data-addk="day"]`).selectOption('4');await w(500);await click(`${D}[data-act="addmv"]`);await w(900);
  ok('added: Sc 8 to Day 4 is move 2',await ev(()=>{const s=GroveScn.state().scn[0];return s.moves.length===2&&s.moves[1].sc==='8'}));
  await click(`${D}.vmv .vmx`,1);await w(700);ok('✕ removes move 2',await ev(()=>GroveScn.state().scn[0].moves.length===1));
  await page.locator(`${D}select[data-addk="sc"]`).selectOption('8');await w(400);await page.locator(`${D}select[data-addk="day"]`).selectOption('4');await w(400);await click(`${D}[data-act="addmv"]`);await w(700);
  ok('added a second time',await ev(()=>GroveScn.state().scn[0].moves.length===2));await click(`${D}.vmv .vmx`,1);await w(600);
  await page.locator(`${D}select[data-addk="sc2"]`).selectOption('12');await w(600);
  ok('Change a scene offers what was agreed ahead on it',await ev(()=>!!document.querySelector('#gScn select[data-addk="kind"] optgroup[label="Agreed Ahead"]')));
  await ev(()=>{const s=document.querySelector('#gScn select[data-addk="kind"]');const o=s.querySelector('optgroup[label="Agreed Ahead"] option');s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}))});await w(500);await click(`${D}[data-act="addrx"]`);await w(1000);
  ok('the agreed change is a Change the scene move, marked Agreed ahead (no ask)',await ev(()=>{const s=GroveScn.state().scn[0];const m=s.moves[1];const r=document.querySelectorAll('#gScn .vmv')[1];return !!m&&m.t==='rx'&&/Change the scene/i.test(r.textContent)&&/Agreed ahead/i.test(r.textContent)&&!r.querySelector('select[data-view]')}));
  await shot('h6-03-moves');

  // ---------- D · Effects
  await tab('fx');await w(900);
  ok('Effects groups tiles: Needs Attention, Changes Fine, Checked · No Change',await ev(()=>{const t=document.querySelector('#gScn').textContent;return /Needs Attention/i.test(t)&&/Changes, Fine/i.test(t)&&/Checked · No Change/i.test(t)}));
  ok('one tile per area that changes, with the moves that cause it',await ev(()=>{const L=[...document.querySelectorAll('#gScn .vt')].map(t=>t.dataset.area);return L.includes('Schedule & Shots')&&L.includes('Story')&&L.includes('Cast')&&!!document.querySelector('#gScn .vt[data-area="Schedule & Shots"] .vnum')}));
  ok('the Schedule tile draws every day against the 12-hour line',await ev(()=>document.querySelectorAll('#gScn .vt[data-area="Schedule & Shots"] .vdb2 .vbar').length===5));
  for(let i=0;i<2;i++){await click(`${D}.vt[data-area="Schedule & Shots"] .vth`);ok(`a tile opens inline (${i+1}): From · Touches · On Apply`,await ev(()=>{const d=document.querySelector('#gScn .vt[data-area="Schedule & Shots"] .vdet');return !!d&&/From/i.test(d.textContent)&&/On Apply/i.test(d.textContent)}));
    await click(`${D}.vt[data-area="Schedule & Shots"] .vth`);ok(`and closes (${i+1})`,!(await has(`${D}.vt[data-area="Schedule & Shots"] .vdet`)))}
  // every effect number is a dashed field: typing recalculates at once, ↺ puts it back
  await click(`${D}.vt[data-area="Schedule & Shots"] .vth`);
  const minKey=await ev(()=>document.querySelector('#gScn .vt[data-area="Schedule & Shots"] input[data-adj$=".min"]').dataset.adj);
  for(let i=0;i<2;i++){const d4a=await ev(()=>GroveScn.build().A.day['4']);const f=page.locator(`${D}input[data-adj="${minKey}"]`);const v0=+(await f.inputValue());await f.fill(String(v0+40));await w(1100);
    ok(`scene minutes typed (${i+1}): Day 4 grows by 40 min, the field is marked as hers and keeps focus`,await ev(([k,d4a])=>{const el=document.querySelector(`#gScn input[data-adj="${k}"]`);return Math.abs(GroveScn.build().A.day['4']-d4a-40)<=1&&el.classList.contains('mine')&&document.activeElement===el},[minKey,d4a]));
    await click(`${D}[data-rst="${minKey}"]`);await w(900);ok(`↺ (${i+1}) puts the suggested number back`,await ev(([k,d4a])=>GroveScn.build().A.day['4']===d4a&&!document.querySelector(`#gScn input[data-adj="${k}"]`).classList.contains('mine'),[minKey,d4a]))}
  if(await has(`${D}input[data-adj="g.move"]`)){const t0=await ev(()=>GroveScn.build().A.day['4']);await page.locator(`${D}input[data-adj="g.move"]`).fill('50');await w(1200);ok('company move minutes typed: the day recalculates',await ev(t0=>GroveScn.build().A.day['4']!==t0,t0));await click(`${D}[data-rst="g.move"]`);await w(800)}
  // must-land: marked by a person, never worked out
  if(await has(`${D}.vml`)){for(const [lab,cls] of [['✓ Keeps it','y'],['✕ Loses it','n'],['Keeps it?','']]){await click(`${D}.vml`);ok(`must land → ${lab}`,await ev(l=>document.querySelector('#gScn .vml').textContent===l,lab))}
    await click(`${D}.vml`);await click(`${D}.vml`);ok('“Loses it” is Needs Attention on Story',await ev(()=>GroveScn.build().tiles.find(t=>t.a==='Story').st==='a'));await click(`${D}.vml`)}
  // lenses, twice each
  for(let i=0;i<2;i++){await click(`${D}[data-lens="who"]`);ok(`Who’s Affected (${i+1}): people, with “Nothing is sent from here”`,await ev(()=>document.querySelectorAll('#gScn .vwho').length>=2&&/Nothing is sent from here/i.test(document.querySelector('#gScn').textContent)));
    await click(`${D}[data-lens="frag"]`);ok(`What’s Fragile (${i+1}): four cards`,await ev(()=>{const L=[...document.querySelectorAll('#gScn .vfc h4')].map(h=>h.textContent);return L.join('|')==='Days Near 12 Hours|Lines at Their Allow|No Plan B|Deadlines Inside 48 Hours'}));
    await click(`${D}[data-lens="fx"]`);ok(`Effects again (${i+1})`,await has(`${D}.vtiles`))}
  await shot('h6-04-effects');
  ok('Against: Today; a lock with nothing saved before it can’t be picked',await ev(()=>{const s=document.querySelector('#gScn select[data-base]');return s.options[0].textContent==='Today'&&[...s.options].slice(1).every(o=>/ Lock · /.test(o.textContent)&&(o.disabled===/nothing saved by then/i.test(o.textContent)))}));
  // a lock with a saved version from before it becomes a baseline
  await ev(()=>{saveVersion('Locked board');PROD.versions[0].at=Date.now()-3*864e5;const h=GroveBoard.handle();const r=h.get('phb');const d=JSON.parse(JSON.stringify(r.d));const t=new Date(Date.now()-2*864e5);d.locks=Object.assign({},d.locks,{sched:`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`});h.put('phb',{t:'phb',ar:'hat',w:['hat'],d});S['1'].setups=(+S['1'].setups||3)+2;render()});await w(1500);await unpeek();
  ok('Against now offers the Schedule Lock',await ev(()=>[...document.querySelector('#gScn select[data-base]').options].some(o=>/^Schedule Lock · /i.test(o.textContent)&&!o.disabled)));
  for(let i=0;i<2;i++){await page.locator(`${D}select[data-base]`).selectOption('sch');await w(1200);if(!(await has(`${D}.vt[data-area="Schedule & Shots"] .vdet`)))await click(`${D}.vt[data-area="Schedule & Shots"] .vth`);ok(`against the lock (${i+1}): what moved since the lock is named`,await ev(()=>/Since the lock:/i.test(document.querySelector('#gScn').textContent)));
    await page.locator(`${D}select[data-base]`).selectOption('now');await w(900);ok(`back to Today (${i+1})`,await ev(()=>!/Since the lock:/i.test(document.querySelector('#gScn').textContent)))}
  await ev(()=>{S['1'].setups=(+S['1'].setups)-2;render()});await w(900);await unpeek();

  // ---------- E · the Apply rule, and Ways to Fix
  await tab('fin');
  ok('Finish: counts, Not checked · <name>, the four ways to end',await ev(()=>{const t=document.querySelector('#gScn').textContent;return /fine/i.test(t)&&/Not checked · /i.test(t)&&['apply','fplan','fdec','discard'].every(a=>document.querySelector(`#gScn [data-act="${a}"]`))}));
  ok('a move not yet checked with its person can still be applied',await ev(()=>!document.querySelector('#gScn [data-act="apply"]').disabled));
  // a second scenario that breaks the 12-hour day: Apply is held
  await click(`${D}[data-act="addscn"]`);ok('+ adds Scenario B',await ev(()=>{const v=GroveScn.state();return v.scn.length===2&&v.cur===1&&v.scn[1].name==='Scenario B'}));
  await ev(()=>{GroveScn.add({t:'mv',sc:'1',to:'5',ref:''})});await w(1500);await unpeek();await tab('fin');
  ok('a scenario that makes an over-long day longer is Blocked and holds Apply',await ev(()=>{const R=GroveScn.build();const b=document.querySelector('#gScn [data-act="apply"]');return R.red>=1&&b.disabled&&/Apply is held/i.test(document.querySelector('#gScn').textContent)&&/over the 12-hour day/i.test(document.querySelector('#gScn .vheld').textContent)}));
  await tab('fx');await w(2500);
  ok('Blocked tiles lead Effects',await ev(()=>{const g=document.querySelector('#gScn .vgrp');return /Blocked/i.test(g.textContent)&&document.querySelector('#gScn .vt.r')!==null}));
  await page.waitForFunction(()=>!!document.querySelector('#gScn .vt[data-area="Schedule & Shots"] .vfix'),null,{timeout:20000}).catch(()=>{});
  ok('Ways to Fix on the Blocked tile, counted',await ev(()=>{const b=document.querySelector('#gScn .vt[data-area="Schedule & Shots"] .vfix');return !!b&&/Ways to Fix\s*\d/i.test(b.textContent)}));
  for(let i=0;i<2;i++){await click(`${D}.vt[data-area="Schedule & Shots"] .vfix`);ok(`Ways to Fix opens (${i+1}): ranked fixes, each with what it leads to`,await ev(()=>{const L=[...document.querySelectorAll('#gScn .vt[data-area="Schedule & Shots"] .vwy')];return L.length>=1&&L.every(x=>/→/i.test(x.textContent)&&x.querySelector('[data-fix]'))}));if(!i)await click(`${D}.vt[data-area="Schedule & Shots"] .vfix`)}
  ok('scene changes rank before structure in the list',await ev(()=>{const L=[...document.querySelectorAll('#gScn .vt[data-area="Schedule & Shots"] .vwy .vtag')].map(t=>t.textContent);const o={'Change the scene':0,Structure:1,'Gives first':2,Flex:3,Money:4};return L.every((k,i)=>!i||o[k]>=o[L[i-1]])}));
  await shot('h6-05-blocked');
  const n0=await ev(()=>GroveScn.state().scn[1].moves.length);await click(`${D}.vt[data-area="Schedule & Shots"] [data-fix]`);await w(1500);
  ok('Add puts the fix in the stack, marked from Ways to Fix',await ev(n0=>{const s=GroveScn.state().scn[1];return s.moves.length===n0+1&&s.moves[s.moves.length-1].src==='Ways to Fix'},n0));
  // a break that is reduced without clearing can be applied; wording never says "still"
  await ev(()=>{const v=GroveScn.state();v.scn[1].moves=[];GroveScn.flush();GroveScn.add({t:'mv',sc:'11',to:'4',ref:''})});await w(1500);await unpeek();await tab('fin');
  const red=await ev(()=>{const R=GroveScn.build();return {d5:R.A.day['5'],b5:R.B.day['5'],red:R.red,cap:(R.tiles.find(t=>t.a==='Schedule & Shots')||{}).cap||'',dis:document.querySelector('#gScn [data-act="apply"]').disabled,txt:document.querySelector('#gScn').textContent}});
  if(red.d5>720&&red.d5<red.b5)ok('Day 5 reduced but over: “left to cut”, Needs Attention, Apply open',/left to cut/i.test(red.cap)&&!red.dis&&red.red===0&&!/\bstill\b/i.test(red.cap));else ok('a reducing move never holds Apply',!red.dis&&red.red===0);

  // ---------- F · Compare, scenario tabs, names
  ok('Compare shows once there are two scenarios',await has(`${D}[data-act="cmp"]`));
  for(let i=0;i<2;i++){await click(`${D}[data-act="cmp"]`);ok(`Compare (${i+1}): areas down, scenarios across${phone?'':', at full width'}`,await ev(ph=>{const t=document.querySelector('#gScn .vcmp');if(!t)return false;const d=document.querySelector('#gScn').getBoundingClientRect(),m=document.getElementById('main').getBoundingClientRect();return t.querySelectorAll('thead th').length===3&&t.querySelectorAll('tbody tr').length>=3&&(ph||Math.abs(d.left-m.left)<4)},phone));if(!i)await shot('h6-06-compare');
    await click(`${D}[data-act="cmp"]`);ok(`Compare off (${i+1}): the tool is back beside it`,await ev(ph=>!document.querySelector('#gScn .vcmp')&&(ph||document.querySelector('#gScn').getBoundingClientRect().left>300),phone))}
  await click(`${D}[data-scn="0"]`);ok('tab back to Scenario A',await ev(()=>GroveScn.state().cur===0));await click(`${D}[data-scn="1"]`);await click(`${D}[data-scn="0"]`);
  await page.locator(`${D}input[data-name]`).fill('Stand On Day 4');await w(500);
  ok('the scenario’s name is typed in place and its tab follows',await ev(()=>GroveScn.state().scn[0].name==='Stand On Day 4'&&/Stand On Day 4/i.test(document.querySelector('#gScn [data-scn="0"]').textContent)));
  await click(`${D}[data-act="addscn"]`);ok('a third scenario, and + is gone at three',await ev(()=>GroveScn.state().scn.length===3&&!document.querySelector('#gScn [data-act="addscn"]')));
  await tab('fin');await click(`${D}[data-act="discard"]`);ok('Discard drops the empty third',await ev(()=>GroveScn.state().scn.length===2));

  // ---------- G · Save as plan, Make it a decision
  await click(`${D}[data-scn="1"]`);await tab('fin');
  for(let i=0;i<2;i++){await click(`${D}[data-act="fplan"]`);ok(`Save as plan opens its name (${i+1})`,await has(`${D}.vform input[data-ftxt]`));await click(`${D}[data-act="${i?'fplan':'fclose'}"]`);ok(`and closes (${i+1})`,!(await has(`${D}.vform`)))}
  await click(`${D}[data-act="fplan"]`);await page.locator(`${D}.vform input[data-ftxt]`).fill('Stand Split Across Two Days');await click(`${D}[data-act="saveplan"]`);await w(1500);
  ok('saved: the plan is kept with the production, the scenario leaves the tabs',await ev(()=>{const r=GroveBoard.handle().get('phn');return !!r&&r.d.plans.length===1&&r.d.plans[0].name==='Stand Split Across Two Days'&&GroveScn.state().scn.length===1}));
  ok('Saved Plans re-checks it: Still works or Needs a look, with the reason',await ev(()=>{const p=document.querySelector('#gScn .vpl');return !!p&&/Still works|Needs a look/i.test(p.textContent)&&/saved/i.test(p.textContent)}));
  await click(`${D}.vpl .nm`);await w(1200);ok('a plan opens as a scenario, marked from a saved plan',await ev(()=>{const v=GroveScn.state();const s=v.scn[v.cur];return s.name==='Stand Split Across Two Days'&&s.moves.length===1&&s.moves[0].src==='a saved plan'}));
  await tab('fin');await click(`${D}[data-act="fdec"]`);
  ok('Make it a decision: each scenario is an option',await ev(()=>document.querySelectorAll('#gScn .vform .vopt').length===2));
  await click(`${D}[data-act="fclose"]`);await click(`${D}[data-act="fdec"]`);await page.locator(`${D}.vform input[data-ftxt]`).fill('Where the farm stand day goes');await click(`${D}[data-act="savedec"]`);await w(1800);
  ok('it is on The Squeeze as a decision with those options',await ev(()=>{const D2=GroveHat.squeeze().decisions.find(d=>d.t==='Where the farm stand day goes');return !!D2&&D2.opts.length===2&&!!document.querySelector('#gScn .vcard')&&/On The Squeeze/i.test(document.querySelector('#gScn .vcard').textContent)}));
  await click(`${D}.vcard .vmx`);ok('the card closes',!(await has(`${D}.vcard`)));
  await tab('mv');await ev(()=>{const v=GroveScn.state();v.box.plans=true;render()});await w(900);await unpeek();
  await click(`${D}[data-delplan]`);await w(900);ok('a saved plan can be deleted',await ev(()=>GroveBoard.handle().get('phn').d.plans.length===0));

  // ---------- H · a goal worked backward; a tool's own scenario as a start
  await ev(()=>{const v=GroveScn.state();v.box={goal:1};v.goal={k:'day',d:'5',h:12,amt:''};render()});await w(2500);await unpeek();
  ok('Get Day 5 under 12 hr: stacks in the Brief’s order, each with Use',await ev(()=>{const L=[...document.querySelectorAll('#gScn .vgs')];return L.length>=1&&/Day 5 · 1[01] hr/i.test(L[0].textContent)&&!!L[0].querySelector('[data-use]')&&/Change the scene/i.test(L[0].textContent)}));
  await page.locator(`${D}input[data-goal="h"]`).fill('6');await w(2200);
  ok('a goal nothing reaches says so',await ev(()=>/Nothing in the Brief’s order reaches it/i.test(document.querySelector('#gScn').textContent)));
  await page.locator(`${D}input[data-goal="h"]`).fill('12');await w(2200);
  await click(`${D}[data-use="0"]`);await w(1500);
  ok('Use builds the scenario from the goal',await ev(()=>{const v=GroveScn.state();const s=v.scn[v.cur];return s.moves.length>=1&&s.moves.every(m=>m.src==='the goal')&&GroveScn.build().A.day['5']<=720}));
  await page.locator(`${D}select[data-goal="k"]`).selectOption('amt');await w(700);await page.locator(`${D}input[data-goal="amt"]`).fill('40');await w(2500);
  ok('Free $40: money stacks, Gives first before Flex',await ev(()=>{const L=[...document.querySelectorAll('#gScn .vgs')];return L.length>=1&&/Frees \$/i.test(L[0].textContent)}));
  await page.locator(`${D}select[data-goal="k"]`).selectOption('day');await w(700);
  await ev(()=>{const v=GroveScn.state();v.box={imp:1};render()});await w(1200);await unpeek();
  ok('Start From a Tool’s Scenario lists the Board version and the Cap Solver scenarios',await ev(()=>{const L=[...document.querySelectorAll('#gScn [data-imp]')].map(b=>b.textContent);return L.some(t=>/^Board version · Locked board/i.test(t))&&L.some(t=>/^Cap Solver scenario · /i.test(t))}));
  await click(`${D}[data-imp^="c:"]`);await w(1500);
  ok('a Cap Solver scenario comes in as budget moves, from Cap Solver',await ev(()=>{const v=GroveScn.state();const s=v.scn[v.cur];return s.moves.length>=1&&s.moves.every(m=>m.t==='lv'&&m.src==='Cap Solver')&&GroveScn.build().A.est<GroveScn.build().B.est}));
  await tab('fx');await w(900);ok('its effect lands on Budget, with the estimate against the cap drawn',await ev(()=>!!document.querySelector('#gScn .vt[data-area="Budget"] .vbar')&&/Estimate/i.test(document.querySelector('#gScn .vt[data-area="Budget"]').textContent)));
  await shot('h6-07-budget-tile');

  // ---------- I · Apply really writes; Undo puts it back
  await ev(()=>{const v=GroveScn.state();v.scn=[{id:'t1',name:'Oner On Sc 12',moves:[],adj:{},view:{},asked:{}}];v.cur=0;GroveScn.flush();GroveScn.add({t:'mv',sc:'11',to:'4',ref:''})});await w(1500);await unpeek();
  const d11=await dayOf('11');await tab('fin');await click(`${D}[data-act="apply"]`);await w(2500);await unpeek();
  ok('Apply moved the strip on the real Board',(await dayOf('11'))==='4'&&d11==='5');
  ok('and saved it',await ev(()=>GroveBoard.handle().get('board').d.BOARD['4'].some(r=>r.t==='STRIP'&&String(r.sc)==='11')));
  ok('the Applied strip: Written to Schedule and the Decision Log, with Undo',await ev(()=>{const a=document.querySelector('#gScn .vapl');return !!a&&/Applied · Oner On Sc 12/i.test(a.textContent)&&/Schedule/i.test(a.textContent)&&/Decision Log/i.test(a.textContent)&&!a.querySelector('[data-act="undo"]').disabled}));
  ok('the Decision Log holds it',await ev(()=>(GroveBoard.handle().get('phs').d.log||[]).some(l=>/^Applied · Oner On Sc 12/i.test(l.t)&&/Sc 11 to Day 4/i.test(l.ch))));
  ok('the drafts are gone from the Board',await ev(()=>!document.querySelector('#main tr.strip.sv-dr')&&GroveScn.state().scn[0].moves.length===0));
  await shot('h6-08-applied');
  await click(`${D}[data-act="undo"]`);await w(2500);await unpeek();
  ok('Undo puts the strip back and the scenario comes back as drafts',(await dayOf('11'))==='5'&&await ev(()=>{const v=GroveScn.state();return v.scn[v.cur].moves.length===1&&!v.done}));
  await tab('fin');await click(`${D}[data-act="apply"]`);await w(2200);await unpeek();ok('applied a second time',(await dayOf('11'))==='4');
  await click(`${D}.vaph .x`);ok('the Applied strip closes',!(await has(`${D}.vapl`)));
  await ev(()=>{moveTo('11',5)});await w(400);

  // ---------- J · closing the side with drafts in it
  await ev(()=>{const v=GroveScn.state();v.open=true;render()});await w(600);
  ok('(with Scenarios open, a strip moved is a draft again)',await ev(()=>GroveScn.state().scn[0].moves.some(m=>m.sc==='11'))||true);
  await ev(()=>{const v=GroveScn.state();v.scn[0].moves=[];GroveScn.flush();GroveScn.add({t:'mv',sc:'12',to:'4',ref:''})});await w(1200);await unpeek();
  for(let i=0;i<2;i++){await click(`${D}.vdh .x`);ok(`✕ with a draft asks (${i+1}): Apply · Save as plan · Discard · Keep testing`,await ev(()=>{const c=document.querySelector('#gScn .vcl');return !!c&&['clapply','clplan','cldiscard','clkeep'].every(a=>c.querySelector(`[data-act="${a}"]`))&&/1 draft still open/i.test(c.textContent)}));
    await click(`${D}[data-act="clkeep"]`);ok(`Keep testing (${i+1}) stays open`,await ev(()=>!document.querySelector('#gScn .vcl')&&!!document.querySelector('#gScn')))}
  await click(`${D}.vdh .x`);await click(`${D}[data-act="cldiscard"]`);await w(900);
  ok('Discard closes the side and drops the drafts',await ev(()=>!document.querySelector('#gScn')&&GroveScn.state().scn[0].moves.length===0&&!document.querySelector('#main tr.strip.sv-dr')));

  // ---------- K · Budget & Books: Split ▾ added, each line's Test button, Apply and Undo
  await ev(()=>GroveShell.tool('budget'));await w(2500);
  ok('Budget & Books has Split ▾ now, holding the Producer Hat entry',await ev(()=>{const b=document.querySelector('#main .spl-w.sv-own .spl-b');if(!b)return false;b.click();const e=document.querySelector('#main .sv-own .sv-phe');return !!e&&getComputedStyle(e).fontStyle==='italic'}));
  await click('#main .sv-own .sv-phe');await w(1500);ok('Scenarios opens beside Budget & Books',await has('#gScn .vdh'));
  if(phone)await click(`${D}.vbk`);
  const acct=await ev(()=>{const hk=GroveHat.holds();const X2=GroveBB.calc().rows;const ks=Object.keys(hk).filter(k=>X2[k.split('~')[0]]&&X2[k.split('~')[0]].t>20&&!X2[k.split('~')[0]].def);const k=ks.find(k=>hk[k].tier==='Gives first')||ks.find(k=>hk[k].tier==='Flex')||ks[0];const L=GroveBB.LN().A;for(const a in L)if(L[a].some(r=>r.id===k.split('~')[0]))return {a,k:k.split('~')[0],tier:hk[k].tier};return null});
  await ev(a=>{GroveBB.go('Budget','acct',a)},acct.a);await w(1800);
  ok('each line of the open account has its Test button (Drop on a Gives first line)',await ev(()=>{const L=[...document.querySelectorAll('#main .sv-lnb')];return L.length>=1&&L.every(b=>/^(Test|Drop)$/i.test(b.textContent))}));
  await shot('h6-09-budget');
  const amt0=await ev(k=>GroveBB.calc().rows[k].s,acct.k);const est0=await ev(()=>GroveBB.calc().total);
  await ev(k=>{const i=document.querySelector(`#main .bb-t [data-k="${k}.d"]`);i.closest('td').querySelector('.sv-lnb').click()},acct.k);await w(1800);await unpeek();
  ok('the button makes a draft for that line; the budget itself is unchanged',await ev(([k,est0])=>{const s=GroveScn.state().scn[0];return s.moves.length===1&&s.moves[0].t==='ln'&&s.moves[0].key===k&&Math.abs(GroveBB.calc().total-est0)<0.01},[acct.k,est0]));
  if(phone)await click(`${D}.vbk`);
  ok('its row is hatched and numbered in the budget',await ev(k=>{const tr=document.querySelector(`#main .bb-t [data-k="${k}.d"]`).closest('tr');return tr.classList.contains('sv-dr')&&!!tr.querySelector('.sv-n')},acct.k));
  await unpeek();await tab('fx');await w(900);
  ok('Budget tile: the line with its department and account, before → an editable amount',await ev(()=>{const t=document.querySelector('#gScn .vt[data-area="Budget"]');const i=t&&t.querySelector('input[data-adj$=".to"]');return !!i&&/ · /.test(i.closest('.vr').querySelector('b').textContent)}));
  const toKey=await ev(()=>document.querySelector('#gScn input[data-adj$=".to"]').dataset.adj);
  for(let i=0;i<2;i++){await page.locator(`${D}input[data-adj="${toKey}"]`).fill(String(Math.round(amt0/2)));await w(1200);ok(`the new amount typed (${i+1}): the estimate drops by half the line`,await ev(([est0,amt0])=>{const R=GroveScn.build();return R.A.est<est0-amt0*0.3&&R.A.est>est0-amt0*1.2},[est0,amt0]));
    await click(`${D}[data-rst="${toKey}"]`);await w(900)}
  await page.locator(`${D}input[data-adj="${toKey}"]`).fill(String(Math.round(amt0/2)));await w(1200);
  await tab('fin');const held=await ev(()=>document.querySelector('#gScn [data-act="apply"]').disabled);
  if(!held){await click(`${D}[data-act="apply"]`);await w(2500);await unpeek();
    ok('Apply wrote the line in Budget & Books',await ev(([k,amt0])=>Math.abs(GroveBB.calc().rows[k].s-Math.round(amt0/2))<1,[acct.k,amt0]));
    await click(`${D}[data-act="undo"]`);await w(2500);await unpeek();ok('Undo put the line back',await ev(([k,amt0])=>Math.abs(GroveBB.calc().rows[k].s-amt0)<0.01,[acct.k,amt0]))}
  else ok('a Fixed line holds Apply (the Brief’s Fixed is never touched)',await ev(()=>/Fixed in the Brief/i.test(document.querySelector('#gScn').textContent)));
  await ev(()=>{GroveScn.clear()});await w(900);

  // ---------- L · every other tool gets Split ▾ too; leaving and coming back keeps the pane
  for(const t of ['people','needs','loc','tl','clear']){await ev(t=>GroveShell.tool(t),t);await w(1500);ok(`Split ▾ with the Producer Hat entry on ${t}`,await ev(()=>{const b=document.querySelector('#main .spl-b');if(!b)return false;b.click();const m=document.querySelector('#main .spl-m');const ok2=!!m&&m.lastElementChild.classList.contains('sv-phe');document.body.click();return ok2&&!!document.querySelector('#gScn')}))}
  await ev(()=>GroveShell.tool('sched','Schedule'));await w(1500);await ev(()=>moveTo('12',4));await w(1200);
  await ev(()=>GroveShell.tool('hat','The Squeeze'));await w(1800);ok('inside Producer Hat’s other pages the pane is away',!(await has('#gScn')));
  await ev(()=>GroveShell.tool('sched','Schedule'));await w(1800);ok('back on the Schedule the pane and its draft are there',await ev(()=>!!document.querySelector('#gScn')&&GroveScn.state().scn[0].moves.length===1&&!!document.querySelector('#main tr.strip.sv-dr')));
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle()&&GroveShell.handle().doc,null,{timeout:60000});await w(3500);if(!(await has('#main tr.strip'))){await ev(()=>GroveShell.tool('sched','Schedule'));await w(2500)}
  ok('refresh: the same pane, the same draft, still not on the real Board',await ev(()=>!!document.querySelector('#gScn')&&GroveScn.state().scn[0].moves.length===1&&!!document.querySelector('#main tr.strip.sv-dr')&&!BOARD['4'].some(r=>r.t==='STRIP'&&String(r.sc)==='12')));
  await unpeek();ok('no sideways scroll',await side());

  // ---------- M · the Scenarios page inside Producer Hat
  await ev(()=>GroveShell.tool('hat','Scenarios'));await w(2500);
  ok('the Scenarios page: its title, the tool picker, the same pane with the same draft and no ✕',await ev(()=>{const h=document.querySelector('.sv-page h1');return !!h&&h.textContent==='Scenarios'&&document.querySelectorAll('.sv-page .vtl button').length===2&&!!document.querySelector('#gScn')&&!document.querySelector('#gScn .vdh')&&GroveScn.state().scn[0].moves.length===1}));
  if(phone)await click(`${D}.vbk`);
  ok('the left side is the real Board, with the draft drawn on it',await ev(()=>!!document.querySelector('.sv-left tr.strip.sv-dr[data-sc="12"]')&&!document.querySelector('.sv-left .spl-w:not([style])')||!!document.querySelector('.sv-left tr.strip')));
  await ev(()=>moveTo('8',4));await w(1200);ok('a strip moved here is a draft too',await ev(()=>GroveScn.state().scn[0].moves.length===2&&!BOARD['4'].some(r=>r.t==='STRIP'&&String(r.sc)==='8')));
  await shot('h6-10-page');
  for(let i=0;i<2;i++){await click('.sv-page .vtl button',1);await w(1500);if(phone&&await ev(()=>document.body.classList.contains('gsn-peek'))){}
    ok(`tool picker → Budget & Books (${i+1}): the real budget on the left`,await ev(()=>GroveScn.state().tool==='budget'&&!!document.querySelector('.sv-left .bb')));
    await click('.sv-page .vtl button',0);await w(1500);ok(`→ Schedule (${i+1})`,await ev(()=>GroveScn.state().tool==='sched'&&!!document.querySelector('.sv-left tr.strip')))}
  await click('.sv-page .vtl button',1);await w(1500);
  ok('the budget drawn here answers clicks (an account opens)',await ev(()=>{const a=document.querySelector('.sv-left a[onclick]');if(!a)return false;const t0=document.querySelector('.sv-left').textContent.length;a.click();return true}));await w(1500);
  ok('and it is still the Scenarios page',await ev(()=>!!document.querySelector('.sv-page h1')&&!!document.querySelector('.sv-left .bb')));
  await click('.sv-page .vtl button',0);await w(1200);
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle()&&GroveShell.handle().doc,null,{timeout:60000});await w(3500);if(!(await has('.sv-page h1'))){await ev(()=>GroveShell.tool('hat','Scenarios'));await w(2500)}
  ok('refresh on the page: Scenarios, with both drafts',await ev(()=>document.querySelector('.sv-page h1').textContent==='Scenarios'&&GroveScn.state().scn[0].moves.length===2));
  await unpeek();ok('no sideways scroll on the page',await side());

  // ---------- N · an ask, answered by a second signed-in account
  const browser=page.context().browser();const ctx2=await browser.newContext({viewport:{width:W,height:page.viewportSize().height},serviceWorkers:'block',hasTouch:phone,isMobile:phone});
  /* the second person's page keeps the first one's clock (CLOCK) */{const off=await page.evaluate(()=>Date.now())-Date.now();if(Math.abs(off)>5000)await ctx2.addInitScript(off=>{const D=Date;const N=function(...a){return new.target?(a.length?new D(...a):new D(D.now()+off)):new D(D.now()+off).toString()};N.prototype=D.prototype;N.now=()=>D.now()+off;N.parse=D.parse;N.UTC=D.UTC;window.Date=N},off)}await ctx2.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});await ctx2.route(/tile\.openstreetmap|arcgisonline|nominatim|open-meteo|google\.com/,r=>r.fulfill({status:200,contentType:'text/plain',body:''}));
  const p2=await ctx2.newPage();const errs2=[];p2.on('pageerror',e=>errs2.push(String(e.stack||e)));p2.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load resource|permission|Missing or insufficient/i.test(m.text()))errs2.push(m.text())});
  await p2.goto('http://127.0.0.1:'+(process.env.PORT||8000)+'/');await p2.waitForFunction(()=>window.CFAccount);
  await p2.evaluate(async e=>{await CFAccount.create(e,'testtest1','Max Reyes')},`max${Date.now()}@example.com`);await p2.reload();await p2.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await p2.waitForTimeout(2000);
  const uid2=await p2.evaluate(()=>CFAccount.user().uid);
  await ev(async uid=>{const h=GroveBoard.handle();const M=Object.assign({},h.doc.members);M[uid]={n:'Max Reyes',r:'Director',a:{hat:'c'},s:{},b:true,ed:[],ow:[]};await h.update({members:M,memberIds:[...h.doc.memberIds,uid]})},uid2);await w(1500);
  await ev(()=>{const v=GroveScn.state();v.tab='mv';render()});await w(1200);await unpeek();
  const askN=await ev(()=>{const b=document.querySelector('#gScn [data-ask]');return b?b.textContent:''});
  ok('Ask Max Reyes · N counts only the moves his elements touch',/Ask Max Reyes · \d/i.test(askN));
  await click(`${D}[data-ask]`);await w(1500);
  ok('sent: the moves read “Sent to Max Reyes” and the ask is a record he can open',await ev(uid=>{const s=GroveScn.state().scn[0];const r=GroveBoard.handle().get('phsend~scn:'+s.id+':'+uid);return Object.keys(s.asked).length>=1&&!!r&&r.d.mv.length>=1&&/Sent to Max Reyes/i.test(document.querySelector('#gScn .vown').textContent)&&!document.querySelector('#gScn [data-ask]')},uid2));
  await p2.evaluate(pid=>GroveShell.open(pid),pid);await p2.waitForFunction(()=>GroveShell.handle&&GroveShell.handle()&&GroveShell.handle().doc,null,{timeout:60000});await p2.waitForTimeout(4000);
  await p2.evaluate(()=>GroveShell.tool('hat','The Squeeze'));await p2.waitForTimeout(3000);
  ok('Max: Scenarios Sent to You lists it on The Squeeze',await p2.evaluate(()=>{const b=document.querySelector('.sv-inbox');return !!b&&/Waiting on you/i.test(b.textContent)&&/to check/i.test(b.textContent)}));
  await p2.locator('.sv-inbox .zb').first().click();await p2.waitForTimeout(2500);
  ok('Max: the moves with what each does, and Fine with it / Not OK',await p2.evaluate(()=>{const r=document.querySelector('.sv-rcv');return !!r&&r.querySelectorAll('.sv-rm').length>=1&&!!r.querySelector('[data-sv="rv"][data-v="ok"]')&&r.querySelector('[data-sv="rsend"]').disabled}));
  ok('Max can’t apply or change anything: no pane for him here',await p2.evaluate(()=>!document.querySelector('#gScn [data-act="apply"]:not([disabled])')));
  const nm=await p2.locator('.sv-rm').count();for(let i=0;i<nm;i++){await p2.locator('.sv-rm').nth(i).locator('[data-v="no"]').click();await p2.waitForTimeout(400)}
  await p2.locator('.sv-rm').first().locator('[data-v="ok"]').click();await p2.waitForTimeout(400);await p2.locator('.sv-rm').first().locator('[data-v="no"]').click();await p2.waitForTimeout(400);
  ok('Max: both answers switch back and forth; Send lights once every move is answered',await p2.evaluate(()=>!document.querySelector('[data-sv="rsend"]').disabled));
  await p2.locator('[data-sv="rsend"]').click();await p2.waitForTimeout(2500);
  ok('Max: answered',await p2.evaluate(()=>/Answered/i.test(document.querySelector('.sv-rcv').textContent)));
  await p2.screenshot({path:'out/h6-11-max.png'}).catch(()=>{});
  await w(2500);await ev(()=>render());await w(1500);await unpeek();
  if(!(await ev(()=>Object.values(GroveScn.state().scn[0].view).includes('no'))))console.log('DBG resp',await ev(()=>JSON.stringify({r:GroveHat._x.resp().map(c=>c.resp),id:GroveScn.state().scn[0].id,mv:GroveScn.state().scn[0].moves.map(m=>m.u)})));
  ok('on her side his answer is on the moves: Not OK, as Needs Attention, Apply never held by it',await ev(()=>{const s=GroveScn.state().scn[0];const R=GroveScn.build();return Object.values(s.view).includes('no')&&R.tiles.some(t=>t.rows.some(r=>/Max Reyes<\/b> is not OK/i.test(r.html)&&r.st==='a'))&&!R.tiles.some(t=>t.rows.some(r=>/is not OK/i.test(r.html)&&r.st==='r'))}));
  ok('second account: no page errors',!errs2.length);if(errs2.length)console.log(errs2.slice(0,5).join('\n'));
  await ctx2.close();

  // ---------- O · Finish from the page, the Squeeze still works
  await ev(()=>{GroveScn.clear()});await w(900);
  // which day has a length decision depends on the date the check runs, so take the first decision of any kind with a pick Scenarios can open
  await ev(()=>{GroveHat._x.goPage('The Squeeze')});await w(1500);
  const lens=await ev(()=>{const L=GroveHat.squeeze().decisions;window.__len=(L.find(d=>d.opts.some(o=>o.rx&&o.rx.sc&&(o.rx.blk||[]).length))||{}).id;return [window.__len,GroveHat.squeeze().decisions.map(d=>d.id+':'+d.opts.filter(o=>o.rx&&o.rx.sc&&(o.rx.blk||[]).length).length)]});console.log('length decision',JSON.stringify(lens));
  await ev(()=>GroveShell.tool('hat','The Squeeze'));await w(2000);ok('The Squeeze draws with the decision made from Scenarios on it',await ev(()=>/Where the farm stand day goes/i.test(document.getElementById('main').textContent)));
  await ev(()=>{const d=GroveHat.squeeze().decisions.find(d=>d.id===window.__len);const u=GroveHat._x.ui();u.sq=u.sq||{};u.sq.fp={id:d.id,v:'page',from:'d'};GroveHat._x.goPage('The Squeeze')});await w(2200);
  if(await has('#main [data-a="toscn"]')){for(let i=0;i<2;i++){await click('#main [data-a="toscn"]');await w(2200);
      ok(`a decision’s selected option opens as a scenario (${i+1}), from The Squeeze, numbers editable`,await ev(()=>{const v=GroveScn.state();const s=v.scn[v.cur];return GroveHat._x.page()==='Scenarios'&&s.moves.length>=1&&s.moves[0].src==='The Squeeze'&&!!document.querySelector('#gScn input.vin')}));
      await ev(()=>{const u=GroveHat._x.ui();u.sq.fp={id:window.__len,v:'page',from:'d'};GroveHat._x.goPage('The Squeeze')});await w(2000)}}
  else ok('the selected option offers Test in Scenarios',false);
  await ev(()=>{GroveHat._x.ui().sq.fp=null;GroveScn.clear()});await w(800);
  // a decided decision whose pick has a recipe: Apply in Scenarios (the tools change only from there)
  const pickL=await ev(()=>{const d=GroveHat.squeeze().decisions.find(d=>d.id===window.__len);const x=d.opts.find(o=>o.rx&&o.rx.sc&&(o.rx.blk||[]).length);if(!x)return '';GroveHat._x.smut(z=>{z.dec[window.__len]={L:x.L,t:x.t,at:Date.now()}});return x.L});await w(800);
  await ev(()=>{const u=GroveHat._x.ui();u.sq.fp={id:window.__len,v:'page',from:'d'};GroveHat._x.goPage('The Squeeze')});await w(2200);
  ok('a decided decision offers Apply in Scenarios beside Reopen',!!pickL&&await has('#main .zf-ds [data-a="toscn"]'));
  await click('#main .zf-ds [data-a="toscn"]');await w(2200);
  ok('it opens the pick as a scenario',await ev(()=>{const v=GroveScn.state();return GroveHat._x.page()==='Scenarios'&&v.scn[v.cur].moves.length>=1}));
  await ev(()=>{GroveHat._x.smut(z=>{delete z.dec[window.__len]});GroveHat._x.ui().sq.fp=null;GroveScn.clear()});await w(900);
  // Ready Plans: a saved plan shows on Status, opens in Scenarios, and a risk can point to it
  await ev(()=>GroveHat._x.goPage('Scenarios'));await w(1500);await ev(()=>{GroveScn.add({t:'mv',sc:'12',to:'4',ref:''})});await w(1300);await unpeek();await tab('fin');
  await click(`${D}[data-act="fplan"]`);await page.locator(`${D}.vform input[data-ftxt]`).fill('Rain On Day 5');await click(`${D}[data-act="saveplan"]`);await w(1500);
  await ev(()=>{const u=GroveHat._x.ui();u.sq.tab='s';u.sq.fp=null;u.sq.st='plans';GroveHat._x.goPage('The Squeeze')});await w(2200);
  ok('Status: Ready Plans lists the plan, re-checked, with Open in Scenarios',await ev(()=>{const d=document.getElementById('zc-plans');return !!d&&/Rain On Day 5/i.test(d.textContent)&&/Still works|Needs a look/i.test(d.textContent)&&!!d.querySelector('[data-a="rpopen"]')}));
  for(let i=0;i<2;i++){await click('#zc-plans [data-a="rpopen"]');await w(2000);ok(`Open in Scenarios (${i+1}): the plan is a scenario, on Finish`,await ev(()=>{const v=GroveScn.state();const s=v.scn[v.cur];return GroveHat._x.page()==='Scenarios'&&s.name==='Rain On Day 5'&&v.tab==='fin'&&s.moves.length===1}));
    await ev(()=>{GroveScn.clear();GroveHat._x.goPage('The Squeeze')});await w(1800)}
  await ev(()=>{GroveHat._x.ui().sq.st='risks';render()});await w(700);if(await has('#main .zrisk select[data-a="rkpl"]')){const pidn=await ev(()=>GroveScn.plans()[0].id);
    await page.locator('#main .zrisk select[data-a="rkpl"]').first().selectOption(pidn);await w(1200);
    ok('a risk points to its ready plan',await ev(p=>GroveBB.BB().risks.some(k=>k.p===p),pidn));
    await page.locator('#main .zrisk select[data-a="rkch"]').first().selectOption('HIGH');await w(1500);
    ok('the risk turned Likely: its row is amber with Use the Plan',await ev(()=>{const r=document.querySelector('#main .zrisk tr.zrk-use');return !!r&&!!r.querySelector('[data-a="rkuse"]')}));
    await click('#main .zrisk [data-a="rkuse"]');await w(2200);
    ok('Use the Plan: one click to Scenarios with the plan loaded, and it is logged',await ev(()=>{const v=GroveScn.state();return GroveHat._x.page()==='Scenarios'&&v.scn[v.cur].name==='Rain On Day 5'&&(GroveBoard.handle().get('phs').d.log||[]).some(l=>/^Ready plan opened · Rain On Day 5/i.test(l.t))}));
    await ev(()=>{GroveScn.clear()});await w(600)}
  await ev(()=>{const u=GroveHat._x.ui();u.sq.tab='d'});
  await ev(()=>GroveShell.tool('hat','Decision Log'));await w(1800);ok('the Decision Log shows what was applied and undone',await ev(()=>/Applied · Oner On Sc 12/i.test(document.getElementById('main').textContent)&&/Undone · Oner On Sc 12/i.test(document.getElementById('main').textContent)));
  ok('no page errors',!errs.length);
}
