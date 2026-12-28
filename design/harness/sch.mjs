// Schedule split views (Dec 11, 4 PM): Schedule | Shooting Order · Schedule | Shot List · Schedule | Call Sheets.
// Every control clicked twice, the tool left and re-entered, refreshed. Grouped Split ▾ menus.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  // on a phone one side of a split shows at a time: turn to the side a control is on, by its own tab
  const side=async sel=>{const m=/^\.spl-p\[data-(?:pg|side)="([^"]+)"\]/.exec(sel);if(!m)return;if(await ev(()=>innerWidth<700&&!!document.querySelector('#panel.open'))){await ev(()=>GroveSide.close());await w(400)}/* a phone's panel fills the screen */const i=await ev(p=>{const a=[...document.querySelectorAll('.spl-p')],k=a.findIndex(x=>x.dataset.pg===p||x.dataset.side===p);return k>=0&&a[k].classList.contains('off')?k:-1},m[1]);if(i>=0){await page.locator('.spl-t button').nth(i).click();await w(400)}};
  const click=async(sel,n,o)=>{await side(sel);for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click(Object.assign({timeout:4000},o||{}));break}catch(x){if(k===2)throw x;await w(500)}}await w(450)};
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()&&document.querySelector('#main h1, #main .spl'),null,{timeout:40000});await w(3000)};
  const SP=()=>ev(()=>GroveSplit.state());const menuTxt=()=>ev(()=>[...document.querySelectorAll('.spl-m button')].map(b=>b.textContent));
  const heads=()=>ev(()=>[...document.querySelectorAll('.spl-m .spl-g')].map(b=>b.textContent));
  const S='.spl-p[data-pg="Schedule"]';
  // ---- Split ▾ on the Schedule's Board, Calendar, DOOD only
  await ev(()=>GroveShell.tool('sched','Schedule'));await w(2000);
  for(const t of ['Board','Calendar','DOOD','Day Schedule','Board']){await ev(t=>{schTab=t;render()},t);await w(500);
    const has=await ev(()=>!!document.querySelector('#main .ph1 .spl-b'));ok(`Split on ${t}: ${has}`,has===(t!=='Day Schedule'))}
  await click('#main .ph1 .spl-b');ok('Schedule menu: Shooting Order, Shot List, Call Sheets',JSON.stringify(await menuTxt())==='["Shooting Order","Shot List","Call Sheets","Producer Hat · Scenarios"]');
  ok('grouped: Shot List Sequencer + Other tools',JSON.stringify(await heads())==='["Shot List Sequencer","Other tools"]');
  await shot('40-sch-menu');
  await click('#main .ph1 .spl-b');ok('menu closes on second click',await ev(()=>!document.querySelector('.spl-m')));
  await click('#main .ph1 .spl-b');await page.keyboard.press('Escape');await w(300);ok('Escape closes',await ev(()=>!document.querySelector('.spl-m')));
  // ---- Schedule | Shooting Order
  await click('#main .ph1 .spl-b');await click('.spl-m button:text-is("Shooting Order")');await w(900);
  ok('split open',await ev(()=>!!document.querySelector('.spl-p[data-pg="Schedule"] table.bd')&&!!document.querySelector('.spl-p[data-pg="Day Shooting Order"] table.so')));
  ok('Schedule side switch = Board, Calendar, DOOD',await ev(s=>JSON.stringify([...document.querySelectorAll(s+' .schtabs > button')].map(b=>b.textContent))==='["Board","Calendar","DOOD"]',S));
  for(const t of ['Calendar','Calendar','DOOD','DOOD','Board','Board']){await click(`${S} .schtabs > button:text-is("${t}")`);ok(`view ${t}`,await ev(t=>schTab===t&&!!document.querySelector('.spl'),t))}
  await ev(()=>{schTab='Board';render()});await w(400);
  const sel=async d=>{const q='.spl-p[data-pg="Day Shooting Order"] .sqday[data-day="'+String(d)+'"]';await side(q);await page.locator(q).click()};
  await sel(3);await w(900);ok('Board marks the Shooting Order day (3)',await ev(s=>!!document.querySelector(s+' tr.dh[data-day="3"].spl-day'),S));
  await sel(2);await w(900);ok('and again (2)',await ev(s=>!!document.querySelector(s+' tr.dh[data-day="2"].spl-day')&&!document.querySelector(s+' tr.dh[data-day="3"].spl-day'),S));
  await click(`${S} tr.dh[data-day="4"] .t`);ok('day header on the Board moves the Shooting Order (4)',await ev(()=>seqDay===4));
  await click(`${S} tr.dh[data-day="1"] .t`);ok('and again (1)',await ev(()=>seqDay===1));
  await click(`${S} .schtabs > button:text-is("Calendar")`);
  ok('Calendar marks the day',await ev(s=>!!document.querySelector(s+' .cald.spl-day'),S));
  const iso3=await ev(()=>DAYS[3].iso);await click(`${S} .cald[onclick*="'${iso3}'"]`);ok('Calendar date moves the Shooting Order (3)',await ev(()=>seqDay===3));
  const iso2=await ev(()=>DAYS[2].iso);await click(`${S} .cald[onclick*="'${iso2}'"]`);ok('and again (2)',await ev(()=>seqDay===2));
  await sel(4);await w(900);ok('Shooting Order moves the Calendar mark',await ev(([s,i])=>!!document.querySelector(`${s} .cald.spl-day[onclick*="'${i}'"]`),[S,await ev(()=>DAYS[4].iso)]));
  await shot('41-sch-cal-so');
  await ev(()=>{schTab='Board';render()});await w(400);
  // strip ↔ shot on the day's order
  const soShot=await ev(()=>{const C=seqCalc(seqDay);const r=C.rows.find(r=>r.t==='SHOT');return r?SEQ.shots[r.id]:null});
  if(soShot){await click(`${S} tr.strip[data-sc="${soShot.sc}"] td.scn`);
    ok(`strip ${soShot.sc} marks its shots on the order`,await ev(()=>document.querySelectorAll('.spl-p[data-pg="Day Shooting Order"] table.so tr.spl-hl').length>0));
    await click(`${S} tr.strip[data-sc="${soShot.sc}"] td.scn`);ok('second click keeps it',await ev(()=>document.querySelectorAll('.spl-p[data-pg="Day Shooting Order"] table.so tr.spl-hl').length>0))}
  // a phone shows one side at a time and has no Swap, side tabs or mouse drag (grove-split.js): the rest is laptop only
  if(await ev(()=>innerWidth<700))return;
  await click('.spl-p[data-side="a"] button[title="Swap sides"]');ok('swapped',(await SP()).a==='Day Shooting Order');
  await click('.spl-p[data-side="a"] button[title="Swap sides"]');ok('swapped back',(await SP()).a==='Schedule');
  await reload();ok('refresh keeps the split',await ev(()=>!!document.querySelector('.spl-p[data-pg="Schedule"]')&&!!document.querySelector('.spl-p[data-pg="Day Shooting Order"]')));
  // drag a strip to another day inside the split
  const mv=await ev(()=>{for(const d in BOARD){const r=(BOARD[d]||[]).find(r=>r.t==='STRIP');if(r&&+d!==1)return {sc:String(r.sc),d:+d}}return null});
  if(mv){await page.locator(`${S} tr.strip[data-sc="${mv.sc}"] td.hd`).first().scrollIntoViewIfNeeded();await w(300);
    const s2=await page.locator(`${S} tr.strip[data-sc="${mv.sc}"] td.hd`).first().boundingBox();const pr=await page.locator(S).boundingBox();
    await page.mouse.move(s2.x+5,s2.y+5);await page.mouse.down();await page.mouse.move(s2.x+8,s2.y+30,{steps:5});
    // hold near the top of the Schedule side: it scrolls up until Day 1's header shows
    await page.mouse.move(s2.x+60,pr.y+20,{steps:10});await w(2500);
    const t=await page.locator(`${S} tr.dh[data-day="1"]`).boundingBox();ok('side scrolled while dragging',!!t&&t.y>pr.y-5);
    if(t){await page.mouse.move(t.x+80,t.y+t.height/2,{steps:8});await w(200)}await page.mouse.up();await w(1000);
    ok(`strip ${mv.sc} dragged to Day 1 inside the split`,await ev(sc=>(BOARD[1]||[]).some(r=>r.t==='STRIP'&&String(r.sc)===sc),mv.sc));
    await ev(()=>{if(typeof undo==='function')undo()});await w(800)}
  // leave the tool and come back
  await ev(()=>GroveShell.tool('people'));await w(1200);await ev(()=>GroveShell.tool('sched','Schedule'));await w(1500);ok('split again on return',await ev(()=>!!document.querySelector('.spl-p[data-pg="Schedule"]')));
  // page switch on the partner side: Shot List, Call Sheets
  await click('.spl-p[data-side="b"] .spl-tabs button:text-is("Shot List")');ok('side → Shot List',(await SP()).b==='Shot List');
  // ---- Schedule | Shot List
  await click(`${S} tr.strip[data-sc="6"] td.scn`);ok('strip 6 marks 6A',await ev(()=>!!document.querySelector('.spl-p[data-pg="Shot List"] tr[data-cm="shot:smp6A"].spl-hl')));
  await click(`${S} tr.strip[data-sc="6"] td.scn`);ok('and on second click',await ev(()=>!!document.querySelector('.spl-p[data-pg="Shot List"] tr[data-cm="shot:smp6A"].spl-hl')));
  await click('.spl-p[data-pg="Shot List"] tr[data-cm="shot:smp14A"] td[data-col="sh"] .slg');
  ok('shot 14A marks strip 14, not 6',await ev(s=>!!document.querySelector(s+' tr.strip[data-sc="14"].spl-hls')&&!document.querySelector('.spl-p[data-pg="Shot List"] tr[data-cm="shot:smp6A"].spl-hl'),S));
  await click('.spl-p[data-pg="Shot List"] tr[data-cm="shot:smp14A"] td[data-col="sh"] .slg');ok('second click keeps it',await ev(s=>!!document.querySelector(s+' tr.strip[data-sc="14"].spl-hls'),S));
  await click(`${S} .schtabs > button:text-is("Calendar")`);ok('shot marks its days on the Calendar',await ev(s=>document.querySelectorAll(s+' .cald.spl-hlc').length>0,S));
  await shot('42-sch-shotlist');
  await click(`${S} .schtabs > button:text-is("Board")`);
  await page.locator('.spl-p[data-pg="Shot List"]').click({position:{x:20,y:20}});await w(300);
  await page.locator(S).click({position:{x:30,y:5}}).catch(()=>{});await w(500);
  // ---- Schedule | Call Sheets
  await click('.spl-p[data-side="b"] .spl-tabs button:text-is("Call Sheets")');ok('side → Call Sheets',(await SP()).b==='Days');await w(800);
  const csDay=()=>ev(()=>+((document.querySelector('.spl-p[data-pg="Days"] .cs-top h1')||{}).textContent||'').replace(/.*Day (\d+).*/s,'$1'));
  await click(`${S} tr.dh[data-day="3"] .t`);ok('call sheet follows the Board (3)',await csDay()===3);
  await click(`${S} tr.dh[data-day="2"] .t`);ok('and again (2)',await csDay()===2);
  const cs={selectOption:async v=>{const q='.spl-p[data-pg="Days"] .spl-dsel select';await side(q);await page.locator(q).selectOption(v)}};
  await cs.selectOption('4');await w(900);ok('Call Sheets day moves the Board mark (4)',await ev(s=>!!document.querySelector(s+' tr.dh[data-day="4"].spl-day'),S)&&await csDay()===4);
  await cs.selectOption('1');await w(900);ok('and again (1)',await ev(s=>!!document.querySelector(s+' tr.dh[data-day="1"].spl-day'),S)&&await csDay()===1);
  ok('an open day panel shows the same day',await ev(()=>{const h=document.querySelector('#pp h2, #pp .pph h2, #pp');return selDay==null||selDay===1}));
  await shot('43-sch-call');
  // the partner pages' menus carry Schedule
  await click('.spl-p[data-side="b"] button[title="Close this side"]');ok('closed: Schedule stays',await ev(()=>!document.querySelector('.spl')&&page==='Schedule'));
  await ev(()=>GroveShell.tool('call','Days'));await w(1500);
  const cb=await ev(()=>!!document.querySelector('#main .spl-b'));ok('Call Sheets has Split',cb);
  if(cb){await click('#main .spl-b');ok('Call Sheets menu has Schedule',(await menuTxt()).includes('Schedule'));await click('#main .spl-b')}
  await ev(()=>GroveShell.tool('seq','Shot List'));await w(1200);await click('#main .ph1 .spl-b');
  ok('Shot List menu grouped',JSON.stringify(await heads())==='["Shot List Sequencer","Other tools"]'&&JSON.stringify(await menuTxt())==='["Lighting Plan","Shooting Order","Script","Schedule","Storyboard","Producer Hat · Scenarios"]');
  await click('.spl-m button:text-is("Schedule")');await w(900);ok('Shot List | Schedule from the Shot List',await ev(()=>!!document.querySelector('.spl-p[data-pg="Schedule"]')));
  await click('.spl-p[data-side="a"] button[title="Close this side"]');ok('closed the Shot List side → Schedule',await ev(()=>page==='Schedule'&&!document.querySelector('.spl')));
};
