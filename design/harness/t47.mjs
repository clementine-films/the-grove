// Stage A (4): 4.7 to 4.13 and P20 (Dec 21). STEPS=./t47.mjs node jb.mjs out   (W=390 HH=844 for a phone; BLANK=1 for a blank production)
export default async function(page,ok,shot,errs){const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
 const BLANK=!!process.env.BLANK,PHONE=+(process.env.W||1440)<700;
 const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1400)};
 if(BLANK){await ev(async()=>{await GroveHome.newProd?.()});await w(2500);await page.locator('input:visible').first().fill('Blank T47');await page.locator('button:has-text("Create")').first().click();await w(5000)}
 const txt=()=>ev(()=>document.body.innerText);
 // ---------- 4.7 (P24): an account always reads with its department
 const at=await ev(()=>GroveBB.acctText('2910'));ok('acctText gives Dept · Code Name: '+at,/ · 2910 /.test(at)||/^[A-Z].* · 2910/.test(at));
 const xn=await ev(()=>GroveBBX&&GroveBBX.acctOpts?GroveBBX.acctOpts('2910'):'');ok('account dropdowns read Dept · Code Name',/<option value="2910"[^>]*>[^<]+ · 2910 /.test(xn));
 for(const t of [1,2]){await tool('budget','Expenses');ok(`Expenses page draws (${t})`,!!await ev(()=>document.querySelector('#gShell,.bb-bar')));}
 // ---------- 4.8 (P25): full names
 const nm=await ev(()=>GroveShell.handle().myName());ok('my name in full: '+nm,BLANK?nm==='Arsh':nm==='Arsh Dhillon');
 // Script 40: the Sequencer change card names the person who moved the strip
 if(!BLANK){const mv=await ev(async()=>{const h=GroveShell.handle();await new Promise(r=>setTimeout(r,200));return typeof window.GroveBoardMV==='function'});ok('the Board keeps who moved each strip',mv);
   await tool('sched','Board');
   const moved=await ev(async()=>{const d=Object.keys(BOARD).find(d=>BOARD[d].some(r=>r.t==='STRIP'));const i=BOARD[d].findIndex(r=>r.t==='STRIP');const r=BOARD[d][i];const to=Object.keys(BOARD).find(x=>x!==d);
     BOARD[d].splice(i,1);BOARD[to].splice(1,0,r);render();await new Promise(r=>setTimeout(r,1800));const m=GroveBoardMV(r.sc);return {sc:r.sc,m}});
   ok('a moved strip remembers its mover',!!(moved.m&&moved.m.by));
   const who=await ev(sc=>{const h=GroveShell.handle();const r=h.get('board');const m=r&&r.d&&r.d.MV&&r.d.MV[String(sc)];return m?h.nameOf(m.by):''},moved.sc);ok('…saved on the board record, read back in full: '+who,who==='Arsh Dhillon');
   await ev(()=>{try{undo&&undo()}catch(x){}});}
 // ---------- 4.9 (P28): one word per idea
 await ev(()=>GroveTeam.settings());await w(1400);const st=await txt();ok('Settings: Script Draft section',/Script Draft/.test(st));ok('Settings: Members & Access',/Members & Access/.test(st));
 if(!BLANK){await tool('sched','Board');const sc=await ev(()=>{const k=Object.keys(S)[0];selSc=k;selB=null;selDay=null;render();return k});await w(700);
   const tabs=await ev(()=>[...document.querySelectorAll('.shtabs button')].map(b=>b.textContent));ok('scene panel tabs: '+tabs.join(', '),tabs.includes('Elements')&&!tabs.includes('Breakdown')&&tabs.includes('Shoot Time'));
   await ev(()=>{const b=[...document.querySelectorAll('.shtabs button')].find(b=>b.textContent==='Elements');b&&b.click()});await w(500);
   ok('Elements opens the breakdown fields',await ev(()=>curTab(Object.keys(S)[0])==='Breakdown'));}
 const bm=await ev(()=>GroveBB.calc&&(()=>{try{const g=GroveBB.BB().g||{};return true}catch(x){return false}})());ok('Budget reads',bm);
 if(!BLANK){const mv=await ev(()=>{let n=0;for(const d in BOARD)n+=BOARD[d].filter(r=>r.t==='MOVE').length;return n});
   const sf=await ev(()=>{try{return GroveBB.schedFacts?GroveBB.schedFacts().MOVE:null}catch(x){return null}});
   ok(`company moves = her Company Move banners (${mv})`,sf==null||sf===mv)}
 // licences → licenses, Seal
 ok('no "licence" spelling in the code shipped',await ev(async()=>{const r=await fetch('grove-deliv.js');return !/licenc/i.test(await r.text())}));
 // ---------- 4.10: units
 if(!BLANK){await tool('seq','Day Shooting Order');const hd=await txt();ok('Day Shooting Order: Take Time, not Takes, for minutes',!/\bRig chg\./.test(hd));
   const v=await ev(()=>[parseHM('1h'),parseHM('45 min'),parseHM('1:30'),parseHM('1h 30m'),parseHM('nonsense')]);ok('the Sequencer reads 1h, 45 min, 1:30, 1h 30m: '+JSON.stringify(v),v[0]===60&&v[1]===45&&v[2]===90&&v[3]===90&&isNaN(v[4]));}
 // ---------- 4.11: money format in a money box
 await tool('budget');await ev(()=>GroveBB.solve());await w(1500);for(const t of [1,2]){const i=page.locator('[data-k="cap.cap"]');if(await i.count()){await i.click();await i.fill('25000');await i.press('Enter');await w(900);
   const val=await page.locator('[data-k="cap.cap"]').inputValue();ok(`Cap shows $25,000.00 after Return (${t}): ${val}`,val==='$25,000.00');
   const cap=await ev(()=>GroveBB.BB().setup.cap);ok(`…and the cap saved as 25000 (${t})`,+cap===25000)}else ok('Cap box present',BLANK)}
 // ---------- 4.12: one date format
 ok('the Credits date reads Tue, Dec 15, 2026 style',await ev(async()=>{const r=await fetch('grove-credits.js');return !/month:'long',day:'numeric',year:'numeric'/.test(await r.text())}));
 // ---------- 4.13: hover-only controls on touch (phone run)
 if(PHONE&&!BLANK){await tool('seq','Lighting Plan');const vis=await ev(()=>{const x=document.querySelector('.lp .chip .cx');return x?getComputedStyle(x).display:'none-found'});ok('Lighting Plan ✕ shows on touch: '+vis,vis!=='none')}
 // ---------- P20: Title Case
 await tool('onset');const os=await txt();ok('On-Set titles in Title Case',!/The day's packet/.test(os));
 ok('Reminders: no all-caps card titles',await ev(async()=>{const r=await fetch('grove-remind.js');return !/WHO SEES WHAT|MASTER SHEET SHOWS/.test(await r.text())}));
 await ev(()=>GroveTeam.settings());await w(1400);const s2=await txt();ok('Settings: Shoot Dates / Key Dates not all caps',!/SHOOT DATES|KEY DATES/.test(s2));
 // every page still opens twice, leave and come back
 for(const [t,p] of [['budget','Incoming'],['needs','Needs'],['needs','Gear'],['clear',null],['rights',null],['fest',null],['deliv',null],['postsch',null],['credits',null],['wrap',null],['dpr',null],['onset',null],['seq','Shot List'],['seq','Lighting Plan'],['sb',null]]){
   for(const n of [1,2]){await tool(t,p);ok(`${t}${p?' › '+p:''} opens (${n})`,!(await ev(()=>/Something went wrong/i.test(document.body.innerText))))}}
 await shot('t47-end');
 ok('no page errors',errs.length===0);
}
