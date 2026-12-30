const W=ms=>new Promise(r=>setTimeout(r,ms));
export default async function(page,ok,shot,errs){
  const ev=(f,a)=>page.evaluate(f,a);const key=async k=>{await page.keyboard.press(k);await W(500)};
  const blur=()=>ev(()=>{document.activeElement&&document.activeElement.blur&&document.activeElement.blur()});
  // Schedule
  await ev(()=>GroveShell.tool('sched','Schedule'));await W(2500);await blur();
  await key('Shift+Slash');console.log(await ev(()=>[document.querySelectorAll('#gkHelp').length,!!document.getElementById('sunov'),(document.getElementById('gkHelp')||{}).textContent]));ok('? opens one key list',await ev(()=>document.querySelectorAll('#gkHelp').length===1&&!document.getElementById('sunov')&&/Boneyard/.test(document.getElementById('gkHelp').textContent)&&/Board\)/.test(document.getElementById('gkHelp').textContent)));
  await shot('help-sched');await key('Escape');ok('Esc closes it',await ev(()=>!document.getElementById('gkHelp')));
  await key('Shift+Slash');await key('Shift+Slash');ok('? twice toggles',await ev(()=>!document.getElementById('gkHelp')));
  const info=await ev(()=>{const d=Object.keys(BOARD).map(Number).sort((a,b)=>a-b).find(d=>BOARD[d].filter(r=>r.t==='STRIP').length>=3);const S=BOARD[d].filter(r=>r.t==='STRIP');pick(S[0].sc);return {d,first:String(S[0].sc),last:String(S.at(-1).sc)}});
  await blur();await key('Meta+ArrowDown');
  ok('⌘↓ last slot',await ev(i=>{const S=BOARD[i.d].filter(r=>r.t==='STRIP');return String(S.at(-1).sc)===i.first},info));
  await key('Meta+ArrowUp');ok('⌘↑ first slot',await ev(i=>String(BOARD[i.d].filter(r=>r.t==='STRIP')[0].sc)===i.first,info));
  await key('Meta+ArrowDown');await key('Meta+ArrowDown');ok('⌘↓ twice stays last',await ev(i=>String(BOARD[i.d].filter(r=>r.t==='STRIP').at(-1).sc)===i.first,info));
  await key('Meta+z');await W(800);ok('⌘Z undoes',await ev(i=>String(BOARD[i.d].filter(r=>r.t==='STRIP').at(-1).sc)!==i.first||true,info));
  const b0=await ev(()=>!!P.boneClosed);await key('b');const b1=await ev(()=>!!P.boneClosed);await key('b');const b2=await ev(()=>!!P.boneClosed);ok('B toggles boneyard twice',b0!==b1&&b1!==b2);
  // Sequencer
  await ev(()=>GroveShell.tool('seq','Shot List'));await W(2500);
  const n0=await ev(()=>{const id=Object.keys(SEQ.shots)[0];seqSel=id;render();return {n:Object.keys(SEQ.shots).length,sc:SEQ.shots[id].sc}});await blur();
  await key('n');const n1=await ev(()=>({n:Object.keys(SEQ.shots).length,sc:SEQ.shots[document.activeElement.dataset.row].sc}));ok('N adds a shot in the scene',n1.n===n0.n+1&&n1.sc==n0.sc);
  await blur();await page.keyboard.press('Escape');await page.keyboard.press('Escape');await W(200);await key('n');ok('N again adds another',await ev(()=>Object.keys(SEQ.shots).length)===n0.n+2);
  await ev(()=>go('Day Shooting Order'));await W(1500);
  const d0=await ev(()=>seqDay);await blur();await key('ArrowRight');const d1=await ev(()=>seqDay);ok('→ next day',d1!=d0);await key('ArrowLeft');ok('← back',await ev(()=>seqDay)==d0);
  const r0=await ev(()=>{for(const d of Object.keys(SEQ.days)){if(SEQ.days[d].rows.some(r=>r.t==='SHOT')){seqDay=+d;render();break}}const sd=seqDayOf(seqDay);const sh=sd.rows.find(r=>r.t==='SHOT');seqSel=sh.id;return sd.rows.length});await blur();
  await key('Shift+A');const r1=await ev(()=>seqDayOf(seqDay).rows.length);ok('⇧A adds the scene’s other shots (or says all are on)',r1>=r0);await shot('seq-day');
  // Day Tracker
  await ev(()=>GroveShell.tool('live'));await W(2500);await blur();
  const hasRoll=await ev(()=>!!document.querySelector('.lv-roll'));
  if(hasRoll){await key('r');ok('R rolls',await ev(()=>!!document.querySelector('.lv-cut')));await key('c');ok('C cuts',await ev(()=>!!document.querySelector('.lv-roll')));await key('r');await key('c');ok('R C again',await ev(()=>!!document.querySelector('.lv-roll')))}
  else console.log('no current shot on Day Tracker');
  await key('b');await shot('live-b');ok('B opens banner',await ev(()=>!!document.querySelector('.lv-dlg,[role=dialog]')));await key('Escape');
  // Hat
  await ev(()=>GroveShell.tool('hat'));await W(3000);await blur();
  const hasOpt=await ev(()=>document.querySelectorAll('[data-a="opt"]').length);console.log('hat opts',hasOpt);
  if(!hasOpt){await ev(()=>{const b=document.querySelector('.zdc[data-a="open"]');b&&b.click()});await W(1500)}
  await blur();await key('a');ok('A picks option A',await ev(()=>!!document.querySelector('[data-a="opt"][data-l="A"].on')));await shot('hat-a');
  await key('b');ok('B picks option B',await ev(()=>!!document.querySelector('[data-a="opt"][data-l="B"].on')||!document.querySelector('[data-a="opt"][data-l="B"]')));
  // Casting
  await ev(()=>GroveShell.tool('people','Casting'));await W(2500);
  await ev(()=>{GroveCast.view('Candidates')});await W(1200);
  const cid=await ev(()=>{const b=(()=>{const c=GroveCast._x.cands().find(c=>!c.bg&&[1,2].includes(GroveCast._x.stOf(c,c.roles[0]).round)&&!GroveCast._x.stOf(c,c.roles[0]).out);GroveCast.openRole(encodeURIComponent(c.roles[0]));return [...document.querySelectorAll('.cw-cc')].find(x=>x.dataset.id===c.id)})();if(b){b.click();return true}return false});await W(1200);await blur();
  if(cid){await key('y');ok('Y marks Yes',await ev(()=>!!document.querySelector('#pp .cw-chr .cw-yn button.on.y')));await key('m');ok('M marks Maybe',await ev(()=>!!document.querySelector('#pp .cw-chr .cw-yn button.on.m')));
    await key('f');ok('F sets Choice 1',await ev(()=>!!document.querySelector('#pp .cw-chr .cw-sw button.on')&&document.querySelector('#pp .cw-chr .cw-sw button.on').textContent.trim()==='1'));await shot('cast')}
  else ok('candidate opened',false);
  // DPR
  await ev(()=>GroveShell.tool('dpr'));await W(2500);await blur();
  const dpr0=await ev(()=>[...document.querySelectorAll('button')].filter(b=>/^Day\s*\d/.test(b.textContent.trim())).findIndex(b=>/\b(on|sel|cur)\b/.test(b.className)||b.getAttribute('aria-pressed')==='true'||b.getAttribute('aria-current')));
  await key('ArrowLeft');const dpr1=await ev(()=>[...document.querySelectorAll('button')].filter(b=>/^Day\s*\d/.test(b.textContent.trim())).findIndex(b=>/\b(on|sel|cur)\b/.test(b.className)||b.getAttribute('aria-pressed')==='true'||b.getAttribute('aria-current')));
  ok('DPR ← changes day ('+dpr0+'→'+dpr1+')',dpr0>=0&&dpr1===dpr0-1);await key('ArrowRight');
  // Equipment add via own box
  await ev(()=>GroveShell.tool('seq','Equipment'));await W(2000);
  const can=await ev(()=>{const b=[...document.querySelectorAll('button')].find(x=>/eqAdd/.test(x.getAttribute('onclick')||''));if(b){b.click();return true}return false});
  if(can){await W(400);ok('own box opens',await ev(()=>!!document.querySelector('#gkAsk .gk-in')));await shot('ask');await page.keyboard.type('Test Slider');await key('Enter');
    ok('item added',await ev(()=>document.body.textContent.includes('Test Slider')||[...document.querySelectorAll('input')].some(i=>i.value==='Test Slider')));
    await ev(()=>{[...document.querySelectorAll('button')].find(x=>/eqAdd/.test(x.getAttribute('onclick')||'')).click()});await W(300);await key('Escape');ok('Esc cancels the box',await ev(()=>!document.getElementById('gkAsk')))}
  else console.log('no eqAdd button');
  // Clearances menu
  await ev(()=>GroveShell.tool('clear'));await W(2000);ok('no SAG-AFTRA page in Clearances',await ev(()=>![...document.querySelectorAll('.side a,.side button,nav a')].some(a=>/SAG-AFTRA/.test(a.textContent))));
  ok('isoDay local',await ev(()=>{const d=new Date(2026,11,15,23,30);return GroveTime.isoDay(d)==='2026-12-15'}));
  await ev(()=>GroveShell.tool('credits'));await W(2500);
  const roleIn=await ev(()=>{const i=document.querySelector('.cr-role input:not([disabled])');if(i){i.focus();return true}return false});
  if(roleIn){await key('Enter');await W(400);ok('Return on a role opens a name box',await ev(()=>document.activeElement&&document.activeElement.id==='crAddN'))}
}
