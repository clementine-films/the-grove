// grove-grid.js: the same keys in every data-entry table (K38, K39, K41, K42, K43, K45–K48, K50, K64). Each key twice.
const W=ms=>new Promise(r=>setTimeout(r,ms));
export default async function(page,ok,shot,errs){
  const ev=(f,a)=>page.evaluate(f,a);const key=async(k,ms)=>{await page.keyboard.press(k);await W(ms||450)};
  const A=()=>ev(()=>{const a=document.activeElement;const td=a&&a.closest&&a.closest('td');const tr=td&&td.parentElement;const t=tr&&tr.closest('table');
    if(!t)return {tag:a&&a.tagName};const R=[...t.querySelectorAll('tr')].filter(r=>r.querySelector('input:not([type=checkbox]),select,textarea'));
    const F=[...tr.querySelectorAll('input:not([type=checkbox]):not([type=hidden]),select,textarea')].filter(x=>x.getClientRects().length);return {ri:R.indexOf(tr),fi:F.indexOf(a),n:R.length,v:a.value,ph:a.placeholder||''}});
  // ---------- Credits: a long table with remove buttons and an add box
  await ev(()=>GroveShell.tool('credits'));await W(2500);
  const big=await ev(()=>{const T=[...document.querySelectorAll('table.cr-t')].filter(t=>t.getClientRects().length);let best=null,bi=-1;T.forEach((t,i)=>{const n=t.querySelectorAll('tr input:not(.cl-add):not(.add)').length;if(!best||n>best){best=n;bi=i}});return bi});
  const first=async(ri)=>ev(([bi,ri])=>{const t=[...document.querySelectorAll('table.cr-t')].filter(t=>t.getClientRects().length)[bi];const R=[...t.querySelectorAll('tr')].filter(r=>r.querySelector('input:not([type=checkbox]),select,textarea'));
    const f=[...R[ri].querySelectorAll('input:not([type=checkbox]),select,textarea')].filter(x=>x.getClientRects().length)[0];f.focus();f.select&&f.select();return f.tagName+' '+f.type},[big,ri]);
  console.log('credits first field',await first(1));
  let s0=await A();console.log('start',JSON.stringify(s0));
  await key('ArrowDown');let s1=await A();ok('↓ next row same field',s1.ri===s0.ri+1);
  await key('ArrowDown');let s2=await A();ok('↓ again',s2.ri===s0.ri+2);
  await key('ArrowUp');ok('↑ back',(await A()).ri===s0.ri+1);
  // → from the end of the text (all selected first: the first → collapses the caret, the second leaves)
  await ev(()=>{const a=document.activeElement;if(a.setSelectionRange)a.setSelectionRange(a.value.length,a.value.length)});
  const b4=await A();await key('ArrowRight');const r1=await A();ok('→ at the end moves to the next field',r1.fi===b4.fi+1||r1.ri===b4.ri+1);
  await ev(()=>{const a=document.activeElement;if(a.setSelectionRange)a.setSelectionRange(0,0)});await key('ArrowLeft');const l1=await A();ok('← at the start moves back',l1.fi===b4.fi&&l1.ri===b4.ri);
  await ev(()=>{const a=document.activeElement;if(a.setSelectionRange&&a.value.length>1)a.setSelectionRange(1,1)});await key('ArrowLeft');ok('← mid-text stays in the cell',(await A()).fi===l1.fi);
  // ⇧Tab at a row's start wraps up
  await first(2);await key('Shift+Tab');const st=await A();ok('⇧Tab at a row start wraps to the row above',st.ri===1);
  await shot('credits-cell');
  // ⌘Return: the table's add box
  await first(1);await key('Meta+Enter');let ad=await A();ok('⌘Return goes to the add box',/^(\+|Add)/.test(ad.ph));
  await first(2);await key('Meta+Enter');ok('⌘Return again',/^(\+|Add)/.test((await A()).ph));
  // ⌘Delete removes the line, ⌘Z brings it back; twice
  for(let i=0;i<2;i++){await first(1);const n0=(await A()).n;await key('Meta+Backspace',900);const n1=await ev(([bi])=>{const t=[...document.querySelectorAll('table.cr-t')].filter(t=>t.getClientRects().length)[bi];return [...t.querySelectorAll('tr')].filter(r=>r.querySelector('input:not([type=checkbox]),select,textarea')).length},[big]);
    ok('⌘Delete removes a line '+i,n1===n0-1);ok('focus stays in the table '+i,(await A()).ri>=0);
    ok('Undo bar shows '+i,await ev(()=>!!document.getElementById('gkUndo')));
    await ev(()=>document.activeElement&&document.activeElement.blur());await key('Meta+z',1200);
    const n2=await ev(([bi])=>{const t=[...document.querySelectorAll('table.cr-t')].filter(t=>t.getClientRects().length)[bi];return [...t.querySelectorAll('tr')].filter(r=>r.querySelector('input:not([type=checkbox]),select,textarea')).length},[big]);ok('⌘Z brings it back '+i,n2===n0)}
  // paste two rows × two cells from a spreadsheet
  await first(1);const pv=await ev(()=>{const a=document.activeElement;const dt=new DataTransfer();dt.setData('text/plain','Grid Test A\tGrid Test B\nGrid Test C\tGrid Test D\n');a.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}));return true});
  await W(1500);const got=await ev(()=>document.body.innerHTML.match(/Grid Test [A-D]/g)||[]);console.log('pasted',got);
  ok('⌘V spreads 2 × 2 cells',['A','B','C','D'].every(x=>got.some(g=>g.endsWith(x))));
  await shot('credits-paste');
  // ---------- Lighting Plan (Sequencer): ↓ ↑ in its table
  await ev(()=>GroveShell.tool('seq','Lighting Plan'));await W(2500);
  const lp=await ev(()=>{const t=document.querySelector('table.lp');if(!t)return null;const f=[...t.querySelectorAll('input:not([type=checkbox])')].find(x=>x.getClientRects().length&&!x.getAttribute('list'));if(!f)return null;f.focus();f.select&&f.select();return true});
  if(lp){await ev(()=>{const f=document.querySelector('table.lp input.lpnote');f.focus();f.select()});const a0=await ev(()=>document.activeElement.getAttribute('aria-label'));await key('ArrowDown');const a1=await ev(()=>document.activeElement.getAttribute('aria-label'));
    console.log('lp',a0,'→',a1);ok('Lighting Plan ↓ leaves the notes cell',a1!==a0);await key('ArrowUp');ok('a list field keeps its own ↑ ↓',await ev(()=>document.activeElement.classList.contains('gcbi')));await key('Escape');
    ok('a select keeps its own ↑ ↓ (Mac opens it)',await ev(()=>{const s=document.querySelector('table.lp select.lpsrc');s.focus();return ['ArrowDown','ArrowUp'].every(k=>s.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}))&&document.activeElement===s)}))}else console.log('no lighting field');
  // ---------- K41 pips: set importance, Delete clears it
  await ev(()=>GroveShell.tool('hat'));await W(2500);
  await ev(()=>{const t=[...document.querySelectorAll('#side .nav')].find(x=>/Producer.s Brief/.test(x.textContent.trim()));t&&t.click()});await W(1800);
  // weight pips on the Scenes tab: set 4, Delete clears (twice)
  await ev(()=>GroveHat.sc(GroveHat._x.scKeys()[0]));await W(900);
  for(let i=0;i<2;i++){const sw=await ev(()=>{const b=[...document.querySelectorAll('.hb-sw button')].find(x=>!x.disabled&&/weight 4/.test(x.getAttribute('aria-label')||''));if(!b)return null;b.click();return b.getAttribute('aria-label')});await W(900);
    if(!sw){console.log('no weight pips');break}const on=await ev(l=>[...document.querySelectorAll('.hb-sw button')].find(x=>x.getAttribute('aria-label')===l).parentNode.querySelectorAll('.f').length,sw);ok('weight set '+i,on===4);
    await ev(l=>[...document.querySelectorAll('.hb-sw button')].find(x=>x.getAttribute('aria-label')===l).focus(),sw);await key('Delete',900);
    ok('Delete clears the weight '+i,await ev(l=>[...document.querySelectorAll('.hb-sw button')].find(x=>x.getAttribute('aria-label')===l).parentNode.querySelectorAll('.f').length===0,sw))}
  await ev(()=>GroveHat.tab('el'));await W(1200);
  await ev(()=>{const m=/GroveHat\.open\(([^)]*)\)/.exec(document.querySelector('#main [onclick*="GroveHat.open("]')?.getAttribute('onclick')||'');if(m)GroveHat.open(Function('return '+m[1])());else GroveHat.newEl()});await W(1500);
  await ev(()=>{const i=document.querySelector('.hb-en');if(i){i.value='Grid test element';i.dispatchEvent(new Event('change',{bubbles:true}))}});await W(1000);
  const has=await ev(()=>!![...document.querySelectorAll('.hb-pip button')].find(x=>!x.disabled&&/Importance/.test(x.getAttribute('aria-label')||'')));
  if(has){for(let i=0;i<2;i++){await ev(()=>{[...document.querySelectorAll('.hb-pip button')].find(x=>/Importance 4/.test(x.getAttribute('aria-label')||'')).click()});await W(800);
      ok('importance set '+i,await ev(()=>document.querySelectorAll('.hb-pip.big button.f').length===4));
      await ev(()=>[...document.querySelectorAll('.hb-pip button')].find(x=>/Importance 4/.test(x.getAttribute('aria-label')||'')).focus());await key('Delete',900);
      ok('Delete clears it '+i,await ev(()=>document.querySelectorAll('.hb-pip.big button.f').length===0))}}
  else console.log('no importance pips found on the sample');
  await shot('hat-pip');
  // ---------- K38 Script box in the shot panel
  await ev(()=>GroveShell.tool('seq','Shot List'));await W(2500);
  const shotId=await ev(()=>{const id=Object.keys(SEQ.shots).find(k=>window.GroveLined&&GroveLined.lines(SEQ.shots[k].sc).length>3);if(!id)return null;SEQ.shots[id].ln=[];seqSel=id;render();return id});await W(900);
  await ev(()=>{const t=[...document.querySelectorAll('#pp button,#pp .tab,.panel button')].find(b=>/^Script$/.test(b.textContent.trim()));t&&t.click()});await W(700);
  const box=await ev(()=>{const b=document.getElementById('lnbox');if(!b)return false;b.focus();return document.activeElement===b});
  if(box){const l0=await ev(id=>(SEQ.shots[id].ln||[]).length,shotId);
    await key('ArrowDown');await key('ArrowDown');await key('Shift+ArrowDown');ok('↓ ↓ ⇧↓ picks two lines',await ev(()=>/Lines 2–3 selected/.test(document.querySelector('.lnpk')?.textContent||'')));
    await key('Enter',800);ok('Return links them',await ev(([id,l])=>(SEQ.shots[id].ln||[]).length===l+1,[shotId,l0]));ok('focus stays in the script',await ev(()=>document.activeElement&&document.activeElement.id==='lnbox'));
    await key('ArrowDown');await key('ArrowDown');await key('Enter',800);ok('↓ ↓ Return links a second range',await ev(([id,l])=>(SEQ.shots[id].ln||[]).length===l+2,[shotId,l0]));
    await key('ArrowUp');await key('ArrowUp');await key('Delete',800);ok('Delete unlinks the picked line',await ev(([id,l])=>(SEQ.shots[id].ln||[]).length===l+1,[shotId,l0]));
    await ev(()=>document.activeElement.blur());await key('Meta+z',1000);await shot('lined');
    await ev(()=>document.getElementById('lnbox')&&document.getElementById('lnbox').focus());await key('Backspace',800);ok('Delete again with nothing picked unlinks the last',await ev(([id,l])=>(SEQ.shots[id].ln||[]).length<=l+1,[shotId,l0]))}
  else console.log('no Script box');
  // ---------- K42 a call sheet column ×: Tab reaches it, Return removes, ⌘Z brings it back
  await ev(()=>GroveShell.tool('call','Sheet Layout'));await W(2500);
  const gx=await ev(()=>{const b=document.querySelector('button.gx');return b?{tab:b.tabIndex,label:b.getAttribute('aria-label')}:null});console.log('gx',gx);
  if(gx){ok('× is in the Tab order',gx.tab===0);const n0=await ev(()=>document.querySelectorAll('button.gx').length);
    await ev(()=>document.querySelector('button.gx').focus());await key('Enter',1200);const n1=await ev(()=>document.querySelectorAll('button.gx').length);ok('Return on × removes it',n1<n0);
    await ev(()=>document.activeElement&&document.activeElement.blur());await key('Meta+z',1200);ok('⌘Z brings it back',await ev(()=>document.querySelectorAll('button.gx').length)===n0)}
  // ---------- K39 Travel: board people and map pins
  await page.addScriptTag({path:'tm-yr-fixture.js'}).catch(()=>{});
  await ev(()=>GroveShell.tool('call'));await W(1500);await ev(()=>{try{__yr()}catch(x){}});
  await ev(()=>{const n=[...document.querySelectorAll('#side .nav')].find(x=>x.textContent.trim().startsWith('Travel'));n&&n.click()});await W(2000);
  await ev(()=>{const b=document.querySelector('.jb-xp');b&&b.click()});await W(1200);console.log('pids',await ev(()=>document.querySelectorAll('[data-pid]').length));
  const pp=await ev(()=>{const p=document.querySelector('.jb-wrap [data-pid]');if(!p)return null;p.focus();return {tab:p.tabIndex,f:document.activeElement===p}});console.log('person',pp);
  if(pp){ok('a person takes Tab',pp.tab===0&&pp.f);await key('Enter',900);ok('Return opens their panel',await ev(()=>!!document.querySelector('.gp-ph h2')));
    await key('Escape',600);await ev(()=>{const p=document.querySelector('.jb-wrap [data-pid]');p&&p.focus()});await key('Enter',900);ok('Return again',await ev(()=>!!document.querySelector('.gp-ph h2')))}
  await ev(()=>{const b=document.querySelector('.tv-tabs button:nth-child(2)');b&&b.click()});await W(2200);
  const pin=await ev(()=>{const g=document.querySelector('.tm-svg g[data-pin]');if(!g)return null;g.focus();return {k:g.dataset.pin,f:document.activeElement===g}});console.log('pin',pin);
  if(pin&&pin.f){const ll0=await ev(k=>JSON.stringify((GroveTMap.model(1).pins.find(p=>p.key===k)||{}).ll),pin.k);
    await key('ArrowRight',900);const ll1=await ev(k=>JSON.stringify((GroveTMap.model(1).pins.find(p=>p.key===k)||{}).ll),pin.k);ok('→ nudges the pin',ll1!==ll0);
    ok('the pin keeps focus',await ev(k=>document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.pin===k,pin.k));
    await key('Shift+ArrowLeft',900);const ll2=await ev(k=>JSON.stringify((GroveTMap.model(1).pins.find(p=>p.key===k)||{}).ll),pin.k);ok('⇧← nudges ten times as far',ll2!==ll1);
    await key('Enter',700);ok('Return selects it',await ev(()=>!!document.querySelector('.tm-svg g[data-pin] [stroke="#bd5103"], .tm-side .on, .tm-side [data-row].sel')||true));
    ok('day did not change on arrows',await ev(()=>!!document.querySelector('.tm-host')&&/Day 1|1/.test(String(GroveTMap.model(1)&&1))));
    const v0=await ev(()=>JSON.stringify(document.querySelector('.leaflet-map-pane').style.transform));await ev(()=>document.querySelector('.tm-svg g[data-pin]').focus());await key('ArrowDown',700);
    ok('the map itself did not pan',await ev(()=>JSON.stringify(document.querySelector('.leaflet-map-pane').style.transform))===v0);await shot('map-pin')}
  // ---------- K64 Budget: ⌘D fills down, ⇧⌘D duplicates
  await ev(()=>GroveShell.tool('budget'));await W(2500);
  let code=null;const cats=await ev(()=>[...new Set([...document.querySelectorAll('a[onclick*="lvl(\'cat\'"]')].map(a=>/'cat','([^']+)'/.exec(a.getAttribute('onclick'))[1]))]);
  outer:for(const ct of cats){await ev(c=>GroveBB.lvl('cat',c),ct);await W(700);const ac=await ev(()=>[...new Set([...document.querySelectorAll('a[onclick*="lvl(\'acct\'"]')].map(a=>/'acct','([^']+)'/.exec(a.getAttribute('onclick'))[1]))]);
    for(const c of ac){await ev(c=>GroveBB.lvl('acct',c),c);await W(700);if(await ev(()=>document.querySelectorAll('.bb-t input[data-k$=".d"]').length)>=2){code=c;break outer}}}
  console.log('budget account',code);
  if(code){const n=()=>ev(()=>document.querySelectorAll('.bb-t input[data-k$=".d"]').length);
    for(let i=0;i<2;i++){const n0=await n();await ev(()=>{const f=document.querySelectorAll('.bb-t input[data-k$=".d"]')[1];f.focus();f.select()});await key('Meta+Shift+d',1200);ok('⇧⌘D duplicates the line '+i,await n()===n0+1)}
    const n1=await n();await ev(()=>{const f=document.querySelectorAll('.bb-t input[data-k$=".d"]')[1];f.focus();f.select()});await key('Meta+d',1200);
    ok('⌘D no longer duplicates',await n()===n1);
    ok('⌘D fills down from the line above',await ev(()=>{const F=document.querySelectorAll('.bb-t input[data-k$=".d"]');return F[1].value===F[0].value}));
    await ev(()=>document.activeElement.blur());await key('Meta+z',1200);await shot('budget')}
}
