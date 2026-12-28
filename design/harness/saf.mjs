// Step 2 · 7 Safety (Dec 13). Hazard flags, specialists, safety officer, day load. Every control twice, leave/return, refresh.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.evaluate(x=>{const s=x.closest('.sk-sec.shut,.sk-fs.shut');if(s)s.querySelector('.sk-fd').click()},null,{timeout:4000});await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw x;await w(500)}}await w(500)};
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool&&GroveShell.handle(),null,{timeout:40000});await w(4000);await outside()};
  const outside=async()=>{await ev(()=>{GroveShell.handle().doc.settings.school='Other'})};
  const sched=async()=>{await outside();await ev(()=>GroveShell.tool('sched','Schedule'));await w(2000);await ev(()=>{schTab='Board';render()});await w(500)};
  const phone=page.viewportSize().width<700;
  await sched();
  const sc=await ev(()=>BOARD[1].find(r=>r.t==='STRIP').sc);
  ok('Day 1 has a scene',!!sc);
  // ---- day panel
  await ev(()=>pickDay(1));await w(600);
  ok('day panel: Load line',await ev(()=>{const s=document.getElementById('sfDay');return !!s&&/Load/.test(s.textContent)&&/(Short|Average|Heavy)/.test(s.textContent)&&/average day/i.test(s.textContent)}));
  const ad=await ev(()=>{const o=GroveSafety.officer(1);return o&&o.title});console.log('default officer title',ad);
  ok('safety officer defaults to the 1st AD',/1st AD/i.test(ad||''));
  await shot('s01-day-panel');
  const opts=await ev(()=>[...document.querySelectorAll('#sfDay select option')].map(o=>o.value));
  ok('officer select lists crew',opts.length>1);
  const other=await ev(o=>{const cur=GroveSafety.officer(1).id;return o.find(v=>v!==cur)},opts);
  await page.selectOption('#sfDay select',other);await w(700);
  ok('officer changed (1)',await ev(o=>GroveSafety.officer(1).id===o&&DAYS[1].sOff===o,other));
  const adId=await ev(()=>{const C=GrovePeople.crewRoles().find(x=>/^1st AD$/i.test(x.r.title||''));return C&&C.p.id});
  await page.selectOption('#sfDay select',adId);await w(700);
  ok('back to the 1st AD clears the override',await ev(()=>!DAYS[1].sOff));
  await page.selectOption('#sfDay select',other);await w(700);
  ok('officer changed (2)',await ev(o=>DAYS[1].sOff===o,other));
  ok('Day 2 still defaults',await ev(()=>!DAYS[2].sOff&&/1st AD/i.test(GroveSafety.officer(2).title)));
  // ---- scene panel: hazards
  await ev(s=>pick(s),sc);await w(700);
  ok('scene panel: Hazards section with Script Desk’s 14 flags',await ev(()=>document.querySelectorAll('#sfSec .sf-t').length===14));
  const t=l=>`#sfSec .sf-t:text-is("${l}")`;
  await click(t('Stunts, fights & falls'));ok('Stunts on',await ev(s=>(S[s].safe||[]).map(x=>x.cat).join()==='stunts',sc));
  ok('specialist field: Stunt coordinator',await ev(()=>/Stunt coordinator/.test(document.querySelector('#sfSec .sf-sp')?.textContent||'')));
  await click(t('Stunts, fights & falls'));ok('Stunts off (no leftovers)',await ev(s=>!S[s].safe&&!S[s].hzw,sc));
  ok('no specialist field when off',await ev(()=>!document.querySelector('#sfSec .sf-sp')));
  await click(t('Stunts, fights & falls'));await click(t('Night exteriors & weather'));await click(t('Moving vehicles & picture cars'));
  ok('Stunts + Vehicles + Night EXT on, in list order',await ev(s=>(S[s].safe||[]).map(x=>x.cat).join()==='stunts,vehicles,night',sc));
  ok('two specialist fields (stunts, vehicles)',await ev(()=>document.querySelectorAll('#sfSec .sf-sp').length===2));
  await page.fill('#sfSec .sf-sp input >> nth=0','Dana Cole');await page.press('#sfSec .sf-sp input >> nth=0','Tab');await w(600);
  ok('stunt coordinator named',await ev(s=>(S[s].hzw||{}).stunts==='Dana Cole',sc));
  await page.fill('#sfSec .sf-sp input >> nth=0','Dana R. Cole');await page.press('#sfSec .sf-sp input >> nth=0','Tab');await w(600);
  ok('renamed (second edit)',await ev(s=>(S[s].hzw||{}).stunts==='Dana R. Cole',sc));
  await shot('s02-scene-hazards');
  // day panel now lists specialists
  await ev(()=>pickDay(1));await w(500);
  ok('day panel: Specialists line',await ev(()=>/Stunt coordinator: Dana R\. Cole/.test(document.getElementById('sfDay').textContent)&&/Picture car coordinator/.test(document.getElementById('sfDay').textContent)));
  // ---- leave and come back, refresh
  await ev(()=>GroveShell.tool('budget'));await w(2000);await sched();await ev(s=>pick(s),sc);await w(600);
  ok('after leaving: flags kept and drawn on',await ev(()=>[...document.querySelectorAll('#sfSec .sf-t.on')].map(b=>b.textContent).join()==='Stunts, fights & falls,Moving vehicles & picture cars,Night exteriors & weather'));
  await click(t('Moving vehicles & picture cars'));ok('click after return works (Vehicles off)',await ev(s=>(S[s].safe||[]).map(x=>x.cat).join()==='stunts,night',sc));
  await click(t('Moving vehicles & picture cars'));ok('and on again',await ev(s=>(S[s].safe||[]).map(x=>x.cat).join()==='stunts,vehicles,night',sc));
  await w(2500);await reload();await sched();
  ok('refresh: flags + name + officer saved',await ev(([s,o])=>(S[s].safe||[]).map(x=>x.cat).join()==='stunts,vehicles,night'&&(S[s].hzw||{}).stunts==='Dana R. Cole'&&DAYS[1].sOff===o,[sc,other]));
  await ev(s=>pick(s),sc);await w(600);await click(t('Stunts, fights & falls'));ok('click after refresh (Stunts off)',await ev(s=>(S[s].safe||[]).map(x=>x.cat).join()==='vehicles,night'&&!(S[s].hzw||{}).stunts,sc));
  await click(t('Stunts, fights & falls'));await page.fill('#sfSec .sf-sp input >> nth=0','Dana Cole');await page.press('#sfSec .sf-sp input >> nth=0','Tab');await w(600);
  // ✕ removes a specialist from the scene (twice: remove, re-tag brings it back, remove again)
  await ev(s=>pick(s),sc);await w(500);
  await click('#sfSec button[aria-label^="Remove Picture car coordinator"]');ok('✕ removes the picture car coordinator',await ev(s=>(S[s].hzx||{}).vehicles===1&&!GroveSafety.specs(1).some(x=>x.title==='Picture car coordinator'),sc));
  await click(t('Moving vehicles & picture cars'));await click(t('Moving vehicles & picture cars'));ok('re-tag brings it back',await ev(s=>!S[s].hzx&&GroveSafety.specs(1).some(x=>x.title==='Picture car coordinator'),sc));
  await click('#sfSec button[aria-label^="Remove Picture car coordinator"]');await w(300);ok('removed again (stays off the crew slots)',await ev(()=>!GroveSafety.specs(1).some(x=>x.title==='Picture car coordinator')));
  await click(t('Moving vehicles & picture cars'));await click(t('Moving vehicles & picture cars'));
  // ---- call sheet
  await ev(()=>GroveShell.tool('call','Days'));await w(2500);
  const M=await ev(()=>{const M=GroveCall.model(1);const R=GroveCall.recipients(M);const rc=R.find(r=>r.sheet==='Master')||R[0];return GroveSheets.sheetHTML(M,rc)});
  ok('sheet: safety officer printed',/Safety officer: [^<]+/.test(M));
  ok('sheet: hazard lines printed',new RegExp(`Sc ${sc} · Stunts, fights &amp; falls · Stunt coordinator: Dana Cole on set`).test(M)&&new RegExp(`Sc ${sc} · Night exteriors &amp; weather`).test(M));
  ok('sheet: SAFETY slots on the crew list',/<td colspan="\d">SAFETY<\/td>/.test(M)&&/STUNTS<\/td>/.test(M)&&/Stunt Coordinator<\/td><td>Dana Cole/.test(M)&&(M.match(/<td>Dana Cole<\/td>/g)||[]).length===1&&/Picture car coordinator<\/td><td><\/td>/.test(M));
  const day2=await ev(()=>{const M=GroveCall.model(2);const R=GroveCall.recipients(M);return GroveSheets.sheetHTML(M,R.find(r=>r.sheet==='Master')||R[0])});
  ok('Day 2 sheet: officer is the 1st AD, no hazard lines, no SAFETY slots',/Safety officer: [^<]*1st AD/.test(day2)&&!/Stunt coordinator/.test(day2)&&!/>SAFETY</.test(day2));
  ok('Days tab shows the lines under the safety note',await ev(()=>{GroveCall.go&&0;const x=document.querySelector('.cs-sfx');return !!x&&[...x.querySelectorAll('input')].some(i=>/Safety officer/.test(i.value))}));
  await shot('s03-call-days');
  // ---- per-day overrides on the Days tab (Day 1)
  await ev(()=>{GroveCall.day(1);GroveCall.tab('Day')});await w(1500);
  const mh=()=>ev(()=>{const M=GroveCall.model(1);const R=GroveCall.recipients(M);return GroveSheets.sheetHTML(M,R.find(r=>r.sheet==='Master')||R[0])});
  const ln=n=>`.cs-sfx input >> nth=${n}`;
  ok('Days tab: each safety line editable, with ✕',await ev(()=>document.querySelectorAll('.cs-sfx input').length>=3&&document.querySelectorAll('.cs-sfx button[aria-label="Remove from this day’s sheet"]').length>=3));
  await page.fill(ln(1),'Sc 13 · Stunt fall onto pads · Dana Cole on set');await page.press(ln(1),'Tab');await w(900);
  ok('reworded line prints on Day 1',/Stunt fall onto pads · Dana Cole on set/.test(await mh()));
  await page.fill(ln(1),'Sc 13 · Stunt fall onto pads, 2 takes · Dana Cole on set');await page.press(ln(1),'Tab');await w(900);
  ok('reworded again',/2 takes · Dana Cole/.test(await mh()));
  await click('.cs-sfx button[aria-label="Back to the Schedule’s wording"]');ok('↺ back to the Schedule’s wording',/Stunts, fights &amp; falls · Stunt coordinator: Dana Cole on set/.test(await mh())&&await ev(()=>!(GroveCall.model(1).c.sfx)));
  const sc0=await ev(()=>BOARD[1].find(r=>r.t==='STRIP').sc);
  await click('.cs-sfx button[aria-label="Remove from this day’s sheet"] >> nth=1');
  let M1=await mh();ok('✕ removes the stunts line from Day 1’s sheet',!/Stunts, fights &amp; falls/.test(M1));
  ok('…and its specialist slot',!/Stunt coordinator<\/td>/.test(M1));
  ok('removed line shows struck with Put back',await ev(()=>/Put back/.test(document.querySelector('.cs-sfx').textContent)));
  await click('.cs-sfx button:text-is("Put back")');ok('Put back',/Stunts, fights &amp; falls/.test(await mh()));
  await click('.cs-sfx button[aria-label="Remove from this day’s sheet"] >> nth=0');ok('remove the officer line',!/Safety officer:/.test(await mh()));
  ok('the Schedule still has the hazard (day override only)',await ev(s=>(S[s].safe||[]).map(x=>x.cat).includes('stunts'),sc0));
  ok('Day 2 sheet still has its officer',await ev(()=>{const M=GroveCall.model(2);const R=GroveCall.recipients(M);return /Safety officer:/.test(GroveSheets.sheetHTML(M,R.find(r=>r.sheet==='Master')||R[0]))}));
  await ev(()=>GroveShell.tool('budget'));await w(1500);await ev(()=>GroveShell.tool('call','Days'));await w(2000);await ev(()=>{GroveCall.day(1);GroveCall.tab('Day')});await w(1200);
  await click('.cs-sfx button:text-is("Put back")');ok('Put back works after leaving',/Safety officer:/.test(await mh()));
  await click('.cs-sfx button[aria-label="Remove from this day’s sheet"] >> nth=0');await w(2500);await reload();await ev(()=>GroveShell.tool('call','Days'));await w(2500);await ev(()=>{GroveCall.day(1);GroveCall.tab('Day')});await w(1200);
  ok('refresh: removal kept',!/Safety officer:/.test(await mh()));
  await click('.cs-sfx button:text-is("Put back")');ok('Put back after refresh',/Safety officer:/.test(await mh()));
  await shot('s03b-days-edit');
  // ---- Sheet Layout checkbox
  const lay=()=>ev(()=>GroveSheets.lay().safe);
  await ev(()=>GroveShell.tool('call','Sheet Layout'));await w(2000);
  const box='label:has-text("Reminders: the safety officer") input';
  const clickBox=async()=>{if(phone){await page.locator(box).first().dispatchEvent('click');await w(700)}else await click(box)};
  ok('Sheet Layout: safety checkbox, on by default',await page.locator(box).first().isChecked());
  await clickBox();ok('off → no safety lines on the sheet',(await lay())===false&&!/Safety officer:|Stunts, fights/.test(await mh()));
  ok('typed safety note / crew slots unaffected (slots stay)',/Picture car coordinator<\/td>/.test(await mh()));
  await clickBox();ok('on again → back',(await lay())===true&&/Safety officer:/.test(await mh()));
  await clickBox();await clickBox();ok('toggled twice more, on',/Safety officer:/.test(await mh()));
  // sheet preview image
  await ev(async()=>{const p=await GroveSheets.pagesFor(1,['_master']);const b=document.createElement('div');b.id='tstPrev';b.style.cssText='position:fixed;inset:0;z-index:99999;background:#fff;overflow:auto';const x=p[0];if(typeof x==='string')b.innerHTML=x;else if(x&&x.nodeType)b.appendChild(x);document.body.appendChild(b)});await w(800);
  await shot('s04-sheet');
  await ev(()=>{const b=document.getElementById('tstPrev');if(b)b.remove()});
  // a removed scene's flags go with it; Day load updates after a move
  await sched();const L1=await ev(()=>GroveSafety.load(window._E,1));console.log('load day1',JSON.stringify(L1));
  ok('load returns a label',!!L1&&['Light','Average','Heavy'].includes(L1.lab));
  if(phone){await ev(()=>pickDay(1));await w(500);await shot('s05-phone-day');await ev(s=>pick(s),sc);await w(500);await shot('s06-phone-scene')}
};
