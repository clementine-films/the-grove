// Dec 18, second half: locked Cast IDs, dragging a scene row, Day Tracker / printouts with scene rows, a locked budget version. STEPS=./q18b.mjs
export default async function(page,ok,shot,errs){const wait=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
 const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await wait(1000)};const ids=()=>ev(()=>castKs().map(k=>castNo(k)+' '+CAST[k].ch).join());
 await tool('seq','Day Shooting Order');await page.locator('button:has-text("+ Scheduled scenes")').click();await wait(800);
 const rows=page.locator('tr.sqscn');const o0=await ev(()=>SEQ.days[1].rows.filter(r=>r.scn).map(r=>r.scn));
 await rows.nth(3).locator('.hdl').dragTo(rows.nth(0).locator('.hdl'));await wait(1200);const o1=await ev(()=>SEQ.days[1].rows.filter(r=>r.scn).map(r=>r.scn));console.log(o0,o1);
 ok('a scene row drags to the top',o1[0]===o0[3]);ok('and the Schedule follows',await ev(sc=>String(BOARD[1].find(r=>r.t==='STRIP').sc)===sc,o1[0]));await shot('drag');
 await page.locator('.gsq-upd summary').first().click().catch(()=>{});await page.locator('.gsq-upd button:has-text("Undo")').first().click();await wait(800);
 ok('Undo on the Schedule’s copy works',await ev(sc=>String(BOARD[1].find(r=>r.t==='STRIP').sc)===sc,o0[0]));
 const t=page.locator('tr.sqscn input.tt').first();await t.click();await t.fill('02:15');await page.keyboard.press('Tab');await wait(700);ok('a scene row’s time can be typed',await ev(()=>SEQ.days[1].rows.find(r=>r.scn).min===135));
 await page.locator('tr.sqscn button:has-text("+ Shot")').first().click();await wait(900);await ev(()=>{seqSel=null;render()});
 await tool('live','Past days');await shot('live');ok('Day Tracker opens',await ev(()=>!/undefined|NaN/.test(document.querySelector('#main').innerText)));await tool('live','Today');ok('Day Tracker › Today opens',await ev(()=>!/undefined|NaN/.test(document.querySelector('#main').innerText)));
 await tool('dpr');ok('DPR opens',await ev(()=>!/undefined|NaN/.test(document.querySelector('#main').innerText)));
 await tool('call','Days');await ev(()=>{const b=[...document.querySelectorAll('#main button')].find(b=>/^Schedule · /.test(b.textContent.trim()));b&&b.click()});await wait(700);ok('call sheet lists the scene rows as scenes',await ev(o=>o.every(sc=>S[sc]&&document.querySelector('#main').innerText.includes(S[sc].set)),o1));await shot('call');
 await tool('seq','Printouts');await wait(1200);await shot('print');ok('printout shows the scene with its slugline',await ev(()=>{const x=[...document.querySelectorAll('tr.sqban td')].map(t=>t.textContent);return x.some(t=>/^Sc \d+ · /.test(t))}));
 // locked IDs
 await ev(()=>{CAST[1].lock=true;render();saveSoon()});await tool('people','Roster');ok('a locked row has no handle and its box is off',await ev(()=>!document.querySelector('.gpt tbody tr.r .grip')||document.querySelectorAll('.gpt tbody tr.r .grip').length===2));
 const type=async(n,v)=>{await page.locator('.gpt tbody tr.r').nth(n).click();await wait(500);const i=page.locator('#pp input[aria-label="Cast ID"]');if(!await i.isEnabled())return false;await i.click();await i.fill(v);await page.keyboard.press('Tab');await wait(800);return true};
 ok('locked box is off',await type(0,'2')===false);const a=await ids();await type(2,'1');ok('a locked number can’t be taken',await ids()===a);await type(2,'2');console.log(await ids());ok('others move around it',(await ids()).startsWith('1 JUNE,2 MARISOL,3 WALT'));await type(1,'abc');ok('letters change nothing',(await ids()).startsWith('1 JUNE,2 MARISOL,3 WALT'));await shot('lock');
 await tool('sched','Elements');await ev(()=>{elTab='Cast';render()});await wait(500);const by=await ev(()=>Object.fromEntries(Object.keys(CAST).map(k=>[k,CAST[k].ch])));await page.locator('button:has-text("Renumber unlocked")').click();await wait(800);console.log(await ids());
 ok('renumbering by first appearance keeps everyone’s records',JSON.stringify(by)===JSON.stringify(await ev(()=>Object.fromEntries(Object.keys(CAST).map(k=>[k,CAST[k].ch]))))&&(await ids()).startsWith('1 JUNE'));await shot('elements');
 // a locked budget version keeps its lines
 const L=()=>ev(async()=>{await GroveShell.handle().sensLoad('money');const b=GroveBB.BB();return b.vers.map(v=>{const l=GroveBB.LN(v.id);const f=c=>((l.A||{})[c]||[]).filter(r=>r.k==='person').length;return [v.name,!!v.locked,f('1601'),f('1602')].join(':')})});
 const b0=await L();await tool('people','Roster');const n=await ev(()=>castKs().findIndex(k=>CAST[k].ch==='WALT'));await page.locator('.gpt tbody tr.r').nth(n).click();await wait(500);await page.locator('#pp select[aria-label="Cast type"]').selectOption('Supporting');await wait(1500);const b1=await L();console.log(b0,b1);
 ok('a locked version keeps its cast lines',b1.filter(x=>x.includes(':true:')).every(x=>x.endsWith(':2:0')));ok('an open one moved',b0.some((x,i)=>x!==b1[i]));
}
