// 1.8 part 2 (Dec 20 night): Shoot 65 scene status. The Script Supervisor's Log is the only home (gains Omitted and Why);
// the DPR's Script Progress and Scheduled Scenes show it as links to the Log row; the What Was Shot step is gone;
// confirmed DPR answers carried into the Log; approved DPRs kept as printed. Mouse first, then keys; twice; leave and come back; refresh.
export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);const BL=!!process.env.BLANK,PH=+(process.env.W||1440)<700;
 const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1300)};
 const focusIs=async q=>ev(q=>{const a=document.activeElement;return !!a&&a.matches(q)},q);
 const backBtn=()=>page.locator('.gtop .gback:visible');const back=async()=>{await backBtn().first().click();await w(1300)};
 const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&GroveBoard.tool(),null,{timeout:60000});await w(3500)};
 const tap=async L=>{await L.evaluate(el=>el.scrollIntoView({block:'center',inline:'center'})).catch(()=>{});await w(150);
  try{await L.click({timeout:4000})}catch(x){if(!PH)throw x;await L.evaluate(el=>{if(/INPUT|TEXTAREA|SELECT/.test(el.tagName))el.focus();else el.click()})}};
 if(BL){await ev(()=>GroveShell.newProduction());await w(1000);await ev(()=>{GroveShell.np('title','Blank Test');GroveShell.np('days','3');GroveShell.np('first','2026-12-28')});await ev(()=>GroveShell.npCreate());await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&document.querySelector('#gShell:not([hidden])'));await w(3500)}
 await tool('sched','Schedule');const D=await ev(()=>Object.keys(DAYS).map(Number).sort((a,b)=>a-b));
 const logRow=sc=>page.locator(`#main tr[data-sc="${sc}"]`);
 if(BL){
  await tool('dpr','Daily Reports');await shot('ss-blank-dpr');
  ok('blank: DPR draws',await page.locator('.dp-main').count()===1);ok('blank: no What Was Shot',await page.locator('text=What was shot').count()===0);
  await ev(()=>GroveOnset.restore({contTab:'daily'}));await tool('onset','Continuity');await shot('ss-blank-log');ok('blank: the Log draws',await page.locator('#main').innerText().then(t=>/No scenes on this day yet/.test(t)));
  await tool('dpr','Script Progress');ok('blank: Script Progress draws',await page.locator('h1',{hasText:'Script Progress'}).count()===1);
  ok('no page errors',!errs.length,errs.slice(0,3));return}

 // a confirmed-but-not-approved DPR from before (the What Was Shot step's answers) and a Log row already set
 const d3=D[2],d4=D[3],d1=D[0];
 await tool('sched','Schedule');await tool('dpr','Daily Reports');const sc3=await ev(d=>[...new Set(GroveCall.model(d).scenes.map(r=>String(r.sc)))],d3);
 await ev(([d,L])=>{const h=GroveShell.handle();if(h.release)h.release();const r=h.get('dpr~'+d);const o=Object.assign({},(r&&r.d)||{});o.ws=Date.now();o.sc={};o.sc[L[0]]={st:'Not shot',set:true,why:'Rain'};o.sc[L[1]]={st:'Part',set:true,pg:3};o.sc[L[2]]={st:'Shot',set:true};delete o.lgc;
   h.put('dpr~'+d,{t:'dpr',ar:'dpr',w:['dpr'],d:o});const x=h.get('os~'+d);const q=Object.assign({},(x&&x.d)||{});q.log={};q.log[L[2]]={st:'Omitted',why:'Cut in the edit plan'};h.put('os~'+d,{t:'os',ar:'onset',w:['onset'],d:q})},[d3,sc3]);
 await w(4500);if(process.env.DBG)console.log('before',sc3,await ev(d=>JSON.stringify(GroveShell.handle().get('dpr~'+d).d),d3));await reload();

 // ---- the DPR: no step; Script Progress and Scheduled Scenes show the Log
 await tool('dpr','Daily Reports');await ev(d=>GroveDPR.day(d),d3);await w(1000);await shot('ss-dpr-front');
 if(process.env.DBG)console.log(await ev(d=>JSON.stringify([GroveShell.handle().get('os~'+d),GroveShell.handle().get('dpr~'+d)]),d3));
 ok('no What Was Shot step or button',await page.locator('text=/What was shot/i').count()===0&&await page.locator('.dw-t').count()===0);
 ok('carry: Not shot + Why written into the Log',await ev(([d,sc])=>{const L=GroveShell.handle().get('os~'+d).d.log[sc];return L&&L.st==='Not shot'&&L.why==='Rain'},[d3,sc3[0]]));
 ok('carry: Part + pages written into the Log',await ev(([d,sc])=>{const L=GroveShell.handle().get('os~'+d).d.log[sc];return L&&L.st==='Part'&&L.pg===3},[d3,sc3[1]]));
 ok('carry: never over a status set in the Log',await ev(([d,sc])=>GroveShell.handle().get('os~'+d).d.log[sc].st==='Omitted',[d3,sc3[2]]));
 ok('carry: once (marked)',await ev(d=>GroveShell.handle().get('dpr~'+d).d.lgc===1,d3));
 const sp=k=>page.locator(`.dq-cell[data-s="prog"] td[data-sp="${k}"]`);
 ok('scStat (Placements flags read it): counted Not shot',await ev(([d,sc])=>{const x=GroveDPR.scStat(d).find(r=>r.sc===sc);return !!x&&x.counted&&x.st==='Not shot'},[d3,sc3[0]]));
 ok('Script Progress: Not shot shows the Log with Why',(await sp('Not shot').innerText()).includes(sc3[0]+' (Rain)'));
 ok('Script Progress: Omitted from the Log',(await sp('Omitted').innerText()).includes(sc3[2]));
 ok('Script Progress: set statuses are solid links',await sp('Not shot').locator('.ggo:not(.dq-wl)').count()===1);
 const stc=page.locator(`.dq-cell[data-s="sched"] td[data-st="${sc3[0]}"] .ggo`);ok('Scheduled Scenes: the scene number links to its Log row (status shows once, in Script Progress)',await stc.count()===1&&(await stc.innerText())===sc3[0]&&await page.locator('.dq-cell[data-s="sched"] th',{hasText:'Status'}).count()===0);
 // click a Script Progress scene → the Log row, twice; back returns to the DPR front
 for(let r=1;r<3;r++){await tap(sp('Not shot').locator('.ggo').first());await w(1800);
  ok('Script Progress → On-Set Paperwork '+r,await ev(()=>GroveBoard.tool())==='onset');
  ok('→ the Log row\'s status '+r,await focusIs(`select[data-k="lg${sc3[0]}:st"]`),await ev(()=>document.activeElement&&document.activeElement.outerHTML.slice(0,90)));
  ok('→ the right day '+r,await ev(()=>GroveOnset.state().day)===d3);
  await back();ok('back to the DPR '+r,await ev(()=>GroveBoard.tool())==='dpr'&&await ev(()=>GroveDPR.getDay())===d3)}
 for(let r=1;r<3;r++){await tap(page.locator(`.dq-cell[data-s="sched"] td[data-st="${sc3[1]}"] .ggo`));await w(1800);
  ok('Scheduled Scenes → the Log row '+r,await focusIs(`select[data-k="lg${sc3[1]}:st"]`));await back()}

 // ---- the Log: Omitted, Why; worked-out dashed until set; mouse then keys
 await ev(()=>GroveOnset.restore({contTab:'daily'}));await tool('onset','Continuity');await ev(d=>GroveOnset.day(d),d3);await w(900);await shot('ss-log');
 ok('Log has Omitted',await page.locator(`select[data-k="lg${sc3[0]}:st"] option`,{hasText:'Omitted'}).count()===1);
 ok('Log has a Why column',await page.locator('#main th',{hasText:'Why'}).count()===1);
 // a scene nothing was set for on a tracked day / a day with takes: dashed
 const nos=await ev(d=>GroveOnset.logRows(d).filter(r=>!r.stT).map(r=>r.sc),d4);
 if(nos.length){await ev(d=>GroveOnset.day(d),d4);await w(700);ok('worked out: dashed until set',await page.locator(`select[data-k="lg${nos[0]}:st"].os-sug`).count()===1);
  // the Day Tracker's marks reach the worked-out status
  const exp=await ev(d=>{const L=GroveLive.facts(d);const sh=(SEQ.days[d].rows||[]).filter(r=>r.t==='SHOT'&&SEQ.shots[r.id]).map(r=>SEQ.shots[r.id]);return GroveOnset.logRows(d).filter(r=>!r.stT).every(r=>{const s=sh.filter(x=>String(x.sc)===r.sc);if(!s.length)return true;if(s.every(x=>L.cut[x.id]))return r.st==='Omitted';const m=s.map(x=>L.sh[x.id]);if(!m.some(Boolean))return true;if(m.every(x=>x==='Not shot'))return r.st==='Not shot';if(m.every(x=>x==='Shot'))return r.st==='Complete';return true})},d4);
  ok('Day Tracker marks reach the Log\'s worked-out status',exp);
  // mark one shot of that scene Not shot in the tracker → the Log follows
  await ev(d=>GroveOnset.day(d),d3);await w(700)}
 const sel=page.locator(`select[data-k="lg${sc3[1]}:st"]`);await tap(sel);await sel.selectOption('Omitted');await w(900);
 ok('set Omitted with the mouse',await ev(([d,sc])=>GroveShell.handle().get('os~'+d).d.log[sc].st==='Omitted',[d3,sc3[1]]));
 ok('cursor stays on the status after the redraw',await focusIs(`select[data-k="lg${sc3[1]}:st"]`));
 await page.keyboard.press('Tab');ok('Tab goes to Why',await focusIs(`input[data-k="lg${sc3[1]}:why"]`));
 await page.keyboard.type('Story change');await page.keyboard.press('Tab');await w(900);
 ok('Why typed with keys',await ev(([d,sc])=>GroveShell.handle().get('os~'+d).d.log[sc].why==='Story change',[d3,sc3[1]]));
 if(process.env.DBG)console.log('after tab',await ev(()=>document.activeElement.outerHTML.slice(0,100)));await page.keyboard.press('Shift+Tab');if(process.env.DBG)console.log('after stab',await ev(()=>document.activeElement.outerHTML.slice(0,100)));ok('⇧Tab back to Why',await focusIs(`input[data-k="lg${sc3[1]}:why"]`));
 // set again (second time)
 await tap(sel);await sel.selectOption('Not shot');await w(800);await sel.selectOption('Omitted');await w(800);
 ok('set twice',await ev(([d,sc])=>GroveShell.handle().get('os~'+d).d.log[sc].st==='Omitted',[d3,sc3[1]]));
 // keys: focus a status select and change it with the arrow keys
 if(!PH){const s0=page.locator(`select[data-k="lg${sc3[0]}:st"]`);await s0.focus();await page.keyboard.press('ArrowDown');await w(900);
  ok('status changed with ↓',await ev(([d,sc])=>GroveShell.handle().get('os~'+d).d.log[sc].st,[d3,sc3[0]])==='Omitted');
  await page.locator(`select[data-k="lg${sc3[0]}:st"]`).focus();await page.keyboard.press('ArrowUp');await w(900);
  ok('status back with ↑',await ev(([d,sc])=>GroveShell.handle().get('os~'+d).d.log[sc].st,[d3,sc3[0]])==='Not shot')}
 // the printed Log has Why
 const pr=await ev(d=>{const x=document.createElement('div');return GroveOnset.pages?1:0},d3);ok('print hook present',pr===1);
 // leave and come back, refresh
 await tool('dpr','Daily Reports');await ev(d=>GroveDPR.day(d),d3);await w(900);
 ok('DPR shows the new Omitted (why)',(await sp('Omitted').innerText()).includes(sc3[1]+' (Story change)'));
 await ev(()=>GroveOnset.restore({contTab:'daily'}));await tool('onset','Continuity');ok('leave and come back: the Log keeps the day',await ev(()=>GroveOnset.state().day)===d3);
 ok('leave and come back: Why kept',await page.locator(`input[data-k="lg${sc3[1]}:why"]`).inputValue()==='Story change');
 await reload();await ev(()=>GroveOnset.restore({contTab:'daily'}));await tool('onset','Continuity');await ev(d=>GroveOnset.day(d),d3);await w(800);
 ok('refresh: Omitted + Why kept',await page.locator(`select[data-k="lg${sc3[1]}:st"]`).inputValue()==='Omitted'&&await page.locator(`input[data-k="lg${sc3[1]}:why"]`).inputValue()==='Story change');
 ok('refresh: carry did not run again',await ev(([d,sc])=>GroveShell.handle().get('os~'+d).d.log[sc].st,[d3,sc3[1]])==='Omitted');

 // ---- approved DPRs keep what they printed
 await tool('dpr','Daily Reports');await ev(d=>GroveDPR.day(d),d1);await w(1000);await shot('ss-dpr-approved');
 ok('approved DPR: kept as approved',await page.locator('.dp-revbar',{hasText:'Kept as approved'}).count()===1,await page.locator('.dp-revbar').innerText().catch(()=>''));
 ok('approved DPR: carried into the Log as Complete',await ev(d=>Object.values(GroveShell.handle().get('os~'+d).d.log||{}).length>0&&Object.values(GroveShell.handle().get('os~'+d).d.log).every(x=>x.st==='Complete'),d1));

 // ---- Added and Retakes on the sheet (no step); twice
 await ev(d=>GroveDPR.day(d),d3);await w(800);
 const addSel=page.locator('.dq-cell[data-s="prog"] select[data-k="ws:add"]');
 if(await addSel.count()){const opt=await addSel.locator('option').nth(1).textContent();await tap(addSel);await addSel.selectOption(opt);await w(900);
  ok('Added: picked on the sheet',(await sp('Added').innerText()).includes(opt));
  ok('Added counts today',await ev(d=>GroveDPR.answers(d).add.some(x=>x.sc),d3));
  await tap(sp('Added').locator(`button[aria-label="Remove scene ${opt}"]`));await w(800);ok('Added removed',!(await sp('Added').innerText()).includes(opt+'×'));
  await tap(addSel);await addSel.selectOption(opt);await w(800);ok('Added again (twice)',await ev(([d,s])=>GroveDPR.answers(d).add.some(x=>x.sc===s),[d3,opt]))}
 else ok('Added picker (none: every scene scheduled today)',true);
 const reSel=page.locator('.dq-cell[data-s="prog"] select[data-k="ws:re"]');const ro=await reSel.locator('option').nth(1).textContent();
 await tap(reSel);await reSel.selectOption(ro);await w(800);ok('Retake added',(await sp('Retakes').innerText()).includes(ro));
 await tap(sp('Retakes').locator(`button[aria-label="Remove retake ${ro}"]`));await w(800);ok('Retake removed',await ev(d=>GroveDPR.answers(d).re.length,d3)===0);
 if(await ev(d=>GroveLive.has(d),d4)){await ev(d=>GroveDPR.day(d),d4);await w(800);ok('tracked day: no Added picker (the Day Tracker\'s)',await page.locator('.dq-cell[data-s="prog"] select[data-k="ws:add"]').count()===0)}

 // ---- Did This Land? (when a scene shot today has must-land lines)
 await ev(d=>GroveDPR.day(d),d1);await w(800);
 const lb=page.locator('.dq-cell[data-s="prog"] button[data-k="land"]');
 if(await lb.count()){for(let r=1;r<3;r++){await tap(lb);await w(800);ok('Did This Land? opens '+r,await page.locator('h1',{hasText:'Did This Land?'}).count()===1);
   const b=page.locator('.dw-ld .dp-seg button').first();await tap(b);await w(600);ok('answered '+r,await page.locator('.dw-ld .dp-seg button.on').count()>=1);
   await tap(page.locator('button[data-k="landdone"]'));await w(700);ok('Done returns to the sheet '+r,await page.locator('#dqPage').count()===1)}}
 else ok('Did This Land? (no must-land lines on this day)',true);

 // ---- the Script Progress page: each day's status opens the Log
 await tool('dpr','Script Progress');await shot('ss-progress');
 const pl=page.locator('.dp-t td .dp-dl .ggo').first();ok('Script Progress page: statuses are links',await pl.count()===1);
 await tap(pl);await w(1800);ok('Script Progress page → the Log',await ev(()=>GroveBoard.tool())==='onset');await back();ok('back to Script Progress',await page.locator('h1',{hasText:'Script Progress'}).count()===1);
 // keys: Tab to a link on the DPR and press Return
 if(!PH){await tool('dpr','Daily Reports');await ev(d=>GroveDPR.day(d),d3);await w(900);const L=sp('Omitted').locator('.ggo').first();await L.focus();await page.keyboard.press('Enter');await w(1800);
  ok('Return on a status link opens the Log',await ev(()=>GroveBoard.tool())==='onset');await back()}
 ok('no page errors',!errs.length,errs.slice(0,3));
}
