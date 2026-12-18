// Dec 18: + Scheduled scenes, Cast ID order, Principal / Supporting, type-to-pick shot fields. Her way: open from the menu,
// mouse first, then keys, twice, leave and come back, refresh. STEPS=./q18.mjs node jb.mjs out (W=1280 HH=800; W=390 HH=844; BLANK=1)
const W=+(process.env.W||1440);const BL=!!process.env.BLANK;
export default async function(page,ok,shot,errs){
  const wait=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);const phone=W<700;
  const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await wait(900)};
  const refresh=async()=>{await wait(2500);await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle()&&typeof PROD!=='undefined'&&PROD,null,{timeout:40000}).catch(()=>{});await wait(3500)};
  if(BL){await ev(async()=>{await GroveHome.newProd?.()});await wait(1200);await shot('b0');
    await page.locator('input:visible').first().fill('Blank Test');
    const b=page.locator('button:has-text("Create")').first();if(await b.count())await b.click();await wait(4000);await shot('b1');
    await ev(()=>{const x=document.querySelector('#mdl');if(x&&x.offsetParent)closeModal()});
    await tool('seq','Shot List');ok('blank: Shot List opens',await ev(()=>!!document.querySelector('h1')));await shot('b-sl');
    await tool('seq','Day Shooting Order');ok('blank: Scheduled scenes has nothing to bring',await ev(()=>{const b=[...document.querySelectorAll('.sqbar button')].find(b=>/Scheduled scenes/.test(b.textContent));return b&&b.disabled}));await shot('b-so');
    await tool('people','Roster');ok('blank: Roster opens',await ev(()=>/No cast yet/.test(document.body.textContent)));
    // two characters, one scene with no shots
    await ev(()=>{CAST[1]={ch:'ADA',actor:''};CAST[2]={ch:'BO',actor:''};S['1']=mk({src:'manual',ie:'INT',dn:'DAY',set:'KITCHEN',syn:'x',loc:'',e8:8,cast:[1,2],bg:0});BOARD[1].splice(BOARD[1].findIndex(r=>r.t==='WRAP'||r.t==='END'),0,{t:'STRIP',sc:'1'});render();saveSoon()});await wait(800);
    await tool('seq','Day Shooting Order');await page.locator('button:has-text("+ Scheduled scenes")').click();await wait(600);ok('blank: the scene comes in with no shots',await page.locator('tr.sqscn').count()===1);await shot('b-so2');
    await page.locator('tr.sqscn button:has-text("+ Shot")').click();await wait(700);ok('blank: + Shot turns it into 1A',await ev(()=>SEQ.days[1].rows.filter(r=>r.t==='SHOT').length===1&&!SEQ.days[1].rows.some(r=>r.scn)));
    await fields(Object.keys(await ev(()=>SEQ.shots))[0]);
    return}

  // ---------- 1. Scheduled scenes
  await tool('seq','Day Shooting Order');
  const strips=d=>ev(d=>BOARD[d].filter(r=>r.t==='STRIP').map(r=>String(r.sc)),d);
  const order=d=>ev(d=>{const o=[];for(const r of SEQ.days[d].rows){const sc=r.scn||(r.t==='SHOT'&&SEQ.shots[r.id]?String(SEQ.shots[r.id].sc):null);if(sc&&o[o.length-1]!==sc)o.push(sc)}return o},d);
  const btn=page.locator('.sqbar button:has-text("+ Scheduled scenes")');
  ok('button is there and on',await btn.isEnabled());
  await btn.click();await wait(900);
  ok('Day 1: scenes in the Schedule’s order',JSON.stringify(await order(1))===JSON.stringify(await strips(1)));
  ok('Day 1: wrap still last, crew call first',await ev(()=>/WRAP/.test(SEQ.days[1].rows.at(-1).label)&&/CREW CALL/.test(SEQ.days[1].rows[0].label)));
  ok('Day 1: meal where the Schedule has it',await ev(()=>{const f=(rows,m,s)=>{let n=0;for(const r of rows){if(m(r))return n;if(s(r))n++}return -1};const b=f(BOARD[1],r=>r.t==='MEAL',r=>r.t==='STRIP');const seen=new Set();const q=f(SEQ.days[1].rows,r=>r.label==='MEAL',r=>{const sc=r.scn||(SEQ.shots[r.id]||{}).sc;if(!sc||seen.has(sc))return false;seen.add(sc);return true});return b===q}));
  ok('second time: nothing left to bring',!(await btn.isEnabled()));await shot('so1');
  // a day with shots and scenes mixed, then every other day
  const days=await ev(()=>Object.keys(DAYS).map(Number));
  for(const d of days.slice(1)){await page.locator('.sqbar select').first().selectOption(String(d));await wait(600);const b4=await order(d),n4=await ev(d=>SEQ.days[d].rows.filter(r=>r.t==='SHOT').map(r=>r.id),d);if(await btn.isEnabled()){await btn.click();await wait(700)}
    const have=new Set(await order(d));const elsewhere=await ev(d=>BOARD[d].filter(r=>r.t==='STRIP'&&!r.pt).map(r=>String(r.sc)).filter(sc=>{const x=Object.values(SEQ.shots).filter(s=>String(s.sc)===sc);return x.length&&x.every(s=>{const q=seqSched(s.id);return q.length&&!q.includes(d)})}),d);
    ok(`Day ${d}: every scheduled scene is in`,(await strips(d)).every(s=>have.has(s)||elsewhere.includes(s)));
    ok(`Day ${d}: the shots already there keep their order`,await ev(([d,n])=>{const now=SEQ.days[d].rows.filter(r=>r.t==='SHOT').map(r=>r.id).filter(x=>n.includes(x));return JSON.stringify(now)===JSON.stringify(n)},[d,n4]));await shot('so'+d)}
  ok('the Schedule didn’t move',await ev(()=>!(SEQ.sent||[]).some(x=>Date.now()-x.at<30000)));
  // + Shot on a scene row
  await page.locator('.sqbar select').first().selectOption('1');await wait(600);const n0=await page.locator('tr.sqscn').count();
  const sc0=await ev(()=>SEQ.days[1].rows.find(r=>r.scn).scn);await page.locator('tr.sqscn button:has-text("+ Shot")').first().click();await wait(800);
  ok('+ Shot: first shot takes the scene row’s place',await page.locator('tr.sqscn').count()===n0-1&&JSON.stringify(await order(1))===JSON.stringify(await strips(1)));
  ok('+ Shot opens the new shot',await ev(sc=>seqSel&&String(SEQ.shots[seqSel].sc)===sc,sc0));await shot('so1shot');
  const nid=await ev(()=>seqSel);await ev(()=>{seqSel=null;render()});
  // ✕ a scene row, bring it back
  await page.locator('tr.sqscn .sqx').first().click();await wait(500);ok('✕ takes a scene row off and the button comes back',await btn.isEnabled());await btn.click();await wait(600);
  ok('bringing it in again puts it back in place',JSON.stringify(await order(1))===JSON.stringify(await strips(1)));
  // a scene row moved up reorders the Schedule, like shots do
  await tool('call','Days');ok('call sheet still opens with scenes and shots mixed',await ev(()=>!/undefined|NaN/.test(document.querySelector('#main').innerText)));await shot('call');
  await tool('sched','Schedule');await wait(500);await tool('seq','Day Shooting Order');
  // the Schedule moves a scene away: its row goes with it
  const mv=await ev(()=>{const r=SEQ.days[1].rows.find(r=>r.scn);if(!r)return null;const k=BOARD[1].findIndex(x=>x.t==='STRIP'&&String(x.sc)===r.scn);const x=BOARD[1].splice(k,1)[0];BOARD[2].splice(BOARD[2].findIndex(y=>y.t==='WRAP'),0,x);render();return r.scn});await wait(600);
  if(mv){ok('a scene moved on the Schedule leaves this day',!(await order(1)).includes(mv));await ev(()=>{seqDay=2;render()});await wait(500);ok('and waits for Day 2’s button',await btn.isEnabled());await ev(()=>{undo()});await wait(600)}
  await ev(()=>{seqDay=1;render()});

  // ---------- 2. Cast IDs
  await tool('people','Roster');await shot('cast0');
  const ids=()=>ev(()=>castKs().map(k=>castNo(k)+' '+CAST[k].ch));const b0=await ids();console.log(b0);
  const contact0=await ev(()=>Object.fromEntries(Object.keys(CAST).map(k=>[CAST[k].ch,GrovePeople.nameOf(GrovePeople.castPP(k))])));
  if(!phone){const R=page.locator('.gpt tbody tr.r');await R.nth(2).dragTo(R.nth(0));await wait(800);const b1=await ids();console.log(b1);ok('drag row 3 to the top',b1[0].slice(2)===b0[2].slice(2)&&b1[0].startsWith('1 ')&&b1[1].slice(2)===b0[0].slice(2));
    await R.nth(0).dragTo(R.nth(2));await wait(800);ok('drag it back',JSON.stringify(await ids())===JSON.stringify(b0));}
  const shut=async()=>{if(phone){const x=page.locator('#pp button.x');if(await x.count()&&await x.first().isVisible())await x.first().click();await wait(300)}};
  const typeId=async(row,v)=>{await shut();await page.locator('.gpt tbody tr.r').nth(row).click();await wait(500);const i=page.locator('#pp input[aria-label="Cast ID"]');await i.click();await i.fill(v);await page.keyboard.press('Tab');await wait(700)};
  await typeId(2,'1');const b2=await ids();console.log(b2);ok('type 1 on the third: it moves to the top, others shift',b2[0].slice(2)===b0[2].slice(2)&&b2[1].slice(2)===b0[0].slice(2));await shot('cast1');
  ok('everyone keeps their actor',JSON.stringify(contact0)===JSON.stringify(await ev(()=>Object.fromEntries(Object.keys(CAST).map(k=>[CAST[k].ch,GrovePeople.nameOf(GrovePeople.castPP(k))])))));
  const want=await ev(()=>{const sc=Object.keys(S).find(k=>S[k].cast.length>1);return [sc,castNos(S[sc].cast).join(', ')]});
  await tool('sched','Schedule');ok('the stripboard shows the new numbers',await ev(([sc,t])=>{const r=document.querySelector(`#main tr.strip[data-sc="${sc}"]`);return !!r&&r.textContent.includes(t)},want));await shot('cast-board');
  for(const [t,p] of [['call','Days'],['dpr',null],['live',null],['clear',null],['budget',null],['hat',null]]){await tool(t,p);ok('opens after the change: '+t,await ev(()=>!/undefined|NaN/.test((document.querySelector('#main')||document.body).innerText)))}
  await tool('call','Days');await shot('cast-call');
  await refresh();ok('refresh keeps the new order',JSON.stringify(await ids())===JSON.stringify(b2));
  await tool('people','Roster');await typeId(0,'12');ok('a free number is simply taken',(await ids()).some(x=>x==='12 '+b0[2].slice(2)));await typeId(2,'3');const b3=await ids();console.log(b3);ok('back to 3: only who was there steps along',b3.join()===['2 '+b0[0].slice(2),'3 '+b0[2].slice(2),'4 '+b0[1].slice(2)].join());await typeId(0,'1');await typeId(1,'2');await typeId(2,'2');const b4=await ids();console.log(b4);await typeId(2,'2');console.log(await ids());
  await page.keyboard.press('Escape');await ev(()=>document.activeElement.blur());await page.locator('#undoB, button:has-text("↶")').first().click();await wait(900);console.log('after undo',await ids());

  // ---------- 3. Supporting
  const acc=()=>ev(async()=>{await GroveShell.handle().sensLoad('money');const L=GroveBB.LN();const f=c=>(L.A[c]||[]).filter(r=>r.k==='person').map(r=>r.d);return {p:f('1601'),s:f('1602'),t:Math.round(GroveBB.calc().total*100)}});
  const a0=await acc();console.log(a0);
  await shut();const wi=await ev(()=>castKs().findIndex(k=>CAST[k].ch==='WALT'));const who=await ev(()=>castKs().find(k=>CAST[k].ch==='WALT'));await page.locator('.gpt tbody tr.r').nth(wi).click();await wait(500);
  await page.locator('#pp select[aria-label="Cast type"]').selectOption('Supporting');await wait(1500);ok('Supporting shows in the roster',await ev(k=>castSup(k)&&/Supporting/.test(document.querySelector('.gpt tbody').textContent),who));await shot('sup');
  const a1=await acc();console.log(a1);ok('the budget block moved to Supporting Cast',a1.p.length===a0.p.length-1&&a1.s.length===a0.s.length+1);ok('the total didn’t change',a1.t===a0.t);
  await page.locator('#pp select[aria-label="Cast type"]').selectOption('Principal');await wait(1500);const a2=await acc();ok('back to Principal',a2.p.length===a0.p.length&&a2.s.length===a0.s.length);
  await page.locator('#pp select[aria-label="Cast type"]').selectOption('Supporting');await wait(1500);await refresh();ok('refresh keeps Supporting',await ev(k=>castSup(k),who));
  await tool('budget');await wait(1500);ok('Incoming offers the new counts',await ev(()=>{GroveBB.tab('Incoming');return true}));await wait(1200);await shot('inc');ok('Incoming lists Supporting cast',await ev(()=>/Supporting cast \(SUPP\)/.test(document.body.textContent)));
  await tool('people','Casting');await wait(600);await ev(()=>{const b=[...document.querySelectorAll('button,a')].find(b=>/^Breakdown$/.test(b.textContent.trim()));if(b)b.click()});await wait(900);ok('the casting breakdown says Supporting',await ev(()=>/· Supporting/.test((document.querySelector('.cs-txt')||{}).textContent||'')));await shot('bd');

  // ---------- 4. fields
  await tool('seq','Shot List');const first=await ev(()=>seqShots()[0].id);await page.locator(`tr.sqr[data-cm="shot:${first}"]`).click();await wait(700);await fields(first);
  await tool('seq','Timing');ok('what was created is on Timing',await ev(()=>SEQ.types['Walk & Talk']!=null&&SEQ.rigs['Bean Bag']!=null&&SEQ.mv['Snorkel']!=null));await shot('tim');
  const snap=await ev(id=>JSON.stringify(SEQ.shots[id]),first);await refresh();ok('refresh keeps the shot',await ev(([id,s])=>JSON.stringify(SEQ.shots[id])===s,[first,snap])||(console.log(snap,await ev(id=>JSON.stringify(SEQ.shots[id]),first)),false));

  async function fields(id){
    const F=k=>page.locator(`#pp .gcbi[data-cb="${k}"]`);const val=k=>ev(([id,k])=>SEQ.shots[id][k],[id,k]);const list=()=>ev(()=>[...document.querySelectorAll('.gcbl .o span')].map(x=>x.textContent));
    ok('no dropdowns left on the four fields',await ev(()=>document.querySelectorAll('#pp .gcbi').length===4));
    await ev(id=>{Object.assign(SEQ.shots[id],{type:[],mv:[],lens:'',rig:''});render()},id);await wait(300);
    await F('type').click();await wait(200);ok('clicking Type shows the whole list',(await list()).length>=25);await shot('cb-open');
    await page.keyboard.type('mcu');await wait(200);console.log(await list());ok('typing narrows it',(await list())[0]==='MCU');await shot('cb-type');await page.keyboard.press('Enter');await wait(400);ok('Return picks it',JSON.stringify(await val('type'))==='["MCU"]');
    ok('the cursor stays for the next one',await ev(()=>document.activeElement.dataset.cb==='type'));
    await page.keyboard.type('walk & talk');await page.keyboard.press(`Backspace`);await page.keyboard.type('k');await wait(200);ok('something new offers Create',(await list()).join()==='Create “walk & talk”');await shot('cb-new');
    await page.keyboard.press('Escape');await wait(200);ok('Esc drops what was typed, panel stays',await ev(()=>!!document.querySelector('#pp .gcbi')&&document.querySelector('#pp .gcbi').value===''));
    await page.keyboard.type('Walk & Talk');await page.keyboard.press('Enter');await wait(400);ok('Return creates it',JSON.stringify(await val('type'))==='["MCU","Walk & Talk"]');
    await page.keyboard.type('ins');await page.keyboard.press('Tab');await wait(500);ok('Tab takes the highlighted one',(await val('type')).includes('Insert'));ok('and moves on to Lens',await ev(()=>document.activeElement.dataset.cb==='lens')||(console.log(await ev(()=>document.activeElement.outerHTML.slice(0,200))),false));
    await page.keyboard.type('40mm');await page.keyboard.press('Tab');await wait(500);ok('a new lens by Tab',await val('lens')==='40mm'&&await ev(()=>SEQ.lens.includes('40mm')));ok('and on to Rig',await ev(()=>document.activeElement.dataset.cb==='rig'));
    await page.keyboard.press('ArrowDown');await wait(150);await page.keyboard.press('ArrowDown');await wait(150);await page.keyboard.press('Enter');await wait(400);ok('↓ ↓ Return picks the second rig',await val('rig')==='Baby Legs');
    await F('rig').click();await wait(150);console.log(await ev(()=>{const a=document.activeElement;return [a.dataset.cb,a.value,a.selectionStart,a.selectionEnd].join()}));await page.keyboard.type('Bean Bag');await F('mv').click();await wait(600);{const v=await val('rig');if(v!=='Bean Bag')console.log('rig is',JSON.stringify(v))}ok('clicking into the next box keeps what was typed',await val('rig')==='Bean Bag');ok('and that click isn’t lost',await ev(()=>document.activeElement.dataset.cb==='mv'));
    await page.keyboard.type('push');await page.keyboard.press('Enter');await wait(300);await page.keyboard.type('Snorkel');await page.keyboard.press('Enter');await wait(400);ok('movement holds several',JSON.stringify(await val('mv'))==='["Push In","Snorkel"]');
    await page.keyboard.press('Backspace');await wait(300);ok('Backspace takes the last one off',JSON.stringify(await val('mv'))==='["Push In"]');
    await page.locator('#pp [aria-label="Remove Insert"]').click();await wait(400);ok('✕ takes off the one clicked (not the first)',JSON.stringify(await val('type'))==='["MCU","Walk & Talk"]');await page.locator('#pp [aria-label="Remove MCU"]').click();await wait(400);ok('✕ again',!(await val('type')).includes('MCU'));await F('type').click();await page.keyboard.type('insert');await page.keyboard.press('Enter');await wait(300);
    await F('type').click();await wait(200);await page.locator('.gcbl .o').nth(1).click();await wait(400);ok('picking by mouse',(await val('type')).length===3);await F('type').click();await wait(200);await page.locator('.gcbl .o').nth(0).click();await wait(400);ok('picking by mouse again',(await val('type')).length===4);
    await F('rig').click();await wait(150);await page.keyboard.press('Meta+a');await page.keyboard.press('Control+a');await page.keyboard.press('Backspace');await wait(150);await page.keyboard.press('Tab');await wait(500);ok('an emptied Rig goes back to the shot before',await val('rig')==='');
    await F('lens').click();await wait(250);const rm=page.locator('.gcbl [aria-label="Remove 40mm from the list"]');await rm.scrollIntoViewIfNeeded();await rm.click();await wait(200);ok('a lens in use asks first',/Remove · on/.test(await page.locator('.gcbl button.ask').textContent()));await page.locator('.gcbl button.ask').click();await wait(400);ok('then comes off the list and the shot',await ev(()=>!SEQ.lens.includes('40mm'))&&await val('lens')==='');
    await F('lens').click();await page.keyboard.type('50');await page.locator('#pp h2').first().click();await wait(600);await shot('cb-done');
  }
}
