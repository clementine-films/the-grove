// grove-bbkeys.js: the Budget's keys (K54–K61, K67, K68, K73–K84). Each key twice where it toggles; leave and come back.
const W=ms=>new Promise(r=>setTimeout(r,ms));
export default async function(page,ok,shot,errs){
  const ev=(f,a)=>page.evaluate(f,a);const key=async(k,ms)=>{await page.keyboard.press(k);await W(ms||500)};
  const st=()=>ev(()=>({lvl:GroveBB.lvl_,a:GroveBB.curA_,cur:GroveBB.cur_,k:document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.k||'',tag:document.activeElement&&document.activeElement.tagName}));
  const R=a=>ev(a=>(GroveBB.LN().A[a]||[]).map(r=>({id:r.id,k:r.k,d:r.d,n:r.n,pr:r.pr,tg:r.tg,f:r.f})),a);
  const blur=()=>ev(()=>document.activeElement&&document.activeElement.blur&&document.activeElement.blur());
  const fc=(id,f)=>ev(([id,f])=>{const el=document.querySelector(`.bb-t [data-k="${id}.${f}"]`);el.focus();el.select&&el.select();return !!el},[id,f]);
  await ev(()=>GroveShell.tool('budget'));await W(3500);
  // K54 / jump, twice
  for(let i=0;i<2;i++){await blur();await key('/');ok('/ opens Go To Account '+i,await ev(()=>!!document.querySelector('.bb-kp')));
    await page.keyboard.type(i?'makeup supplies':'3512');await W(300);if(i===0)await shot('bbk-jump');await key('Enter',900);const s=await st();console.log(s);
    ok('Return opens the account '+i,s.lvl==='acct'&&(i?s.a==='3410':s.a==='3512'));ok('a line is ready to type '+i,/\.d$/.test(s.k))}
  // K84 ⇧⌘↑ to the Topsheet with the row selected
  await ev(()=>GroveBB.lvl('acct','3512'));await W(600);let L=await R('3512');await fc(L[0].id,'d');
  for(let i=0;i<2;i++){await key('Meta+Shift+ArrowUp',800);const s=await st();ok('⇧⌘↑ goes to the Topsheet '+i,s.lvl==='top');ok('its category row is selected '+i,await ev(()=>{const r=document.querySelector('.bb-nav tr.bb-sel');return !!r&&r.innerText.trim().startsWith('3500')}));
    // K56 → opens it, → opens the first account, ← backs up
    await key('ArrowRight',800);ok('→ opens the category '+i,(await st()).lvl==='cat');await key('ArrowRight',900);ok('→ opens an account '+i,(await st()).lvl==='acct');
    await blur();await key('Escape',600);ok('Esc backs to the category '+i,(await st()).lvl==='cat');await key('ArrowLeft',700);ok('← backs to the Topsheet '+i,(await st()).lvl==='top');
    await ev(()=>GroveBB.lvl('acct','3512'));await W(600);await fc(L[0].id,'d')}
  // K55 ] [ next/previous account, same column
  await fc(L[0].id,'a');for(let i=0;i<2;i++){await key(']',800);const s=await st();ok('] next account '+i,s.a!=='3512'&&s.lvl==='acct');ok('same column '+i,/\.a$/.test(s.k));await key('[',800);ok('[ back '+i,(await st()).a==='3512')}
  // K57 ⇧Return moves up
  await fc(L[2].id,'d');await key('Shift+Enter',700);ok('⇧Return moves up a row',(await st()).k===L[1].id+'.d');await key('Shift+Enter',700);ok('⇧Return again',(await st()).k===L[0].id+'.d');
  // K60 ⇧↓ select, K46 ⇧⌘D on a selection, ⌘Delete with Undo
  for(let i=0;i<2;i++){L=await R('3512');const n0=L.length;await fc(L[0].id,'d');await key('Shift+ArrowDown');await key('Shift+ArrowDown');
    ok('⇧↓ ⇧↓ selects 3 lines '+i,(await ev(()=>GroveBBKeys.sel().length))===3&&(await ev(()=>document.querySelectorAll('.bb-t tr.bb-msel').length))===3);if(i==0)await shot('bbk-sel');
    await key('Meta+Shift+d',900);ok('⇧⌘D duplicates all 3 '+i,(await R('3512')).length===n0+3);ok('the copies are selected '+i,(await ev(()=>GroveBBKeys.sel().length))===3);
    const cur=await st();await key('Meta+Backspace',900);ok('⌘Delete removes all 3 '+i,(await R('3512')).length===n0);ok('Undo bar '+i,await ev(()=>/3 lines removed/.test(document.getElementById('gkUndo')?.textContent||'')));
    await blur();await key('Meta+z',1200);ok('⌘Z brings them back '+i,(await R('3512')).length===n0+3);await blur();await key('Meta+z',1200);ok('⌘Z again undoes the duplicate '+i,(await R('3512')).length===n0)}
  // ⇧Space / Esc clears / ⇧⌘Space
  L=await R('3512');await fc(L[1].id,'d');await key('Shift+Space');ok('⇧Space selects the line',(await ev(()=>GroveBBKeys.sel().length))===1);await key('Shift+Space');ok('⇧Space again unselects',(await ev(()=>GroveBBKeys.sel().length))===0);
  await key('Meta+Shift+Space');ok('⇧⌘Space selects every line',(await ev(()=>GroveBBKeys.sel().length))===L.length);await key('Escape');ok('Esc clears the selection',(await ev(()=>GroveBBKeys.sel().length))===0);
  ok('the cell kept its text',await ev(id=>document.querySelector(`[data-k="${id}.d"]`).value.length>0,L[1].id));
  // ⌥↓ moves a selection
  await fc(L[0].id,'d');await key('Shift+ArrowDown');await key('Alt+ArrowDown',900);let L2=await R('3512');ok('⌥↓ moves the 2 selected lines down',L2[1].id===L[0].id&&L2[2].id===L[1].id&&L2[0].id===L[2].id);
  await key('Alt+ArrowUp',900);L2=await R('3512');ok('⌥↑ moves them back',L2.map(x=>x.id).join()===L.map(x=>x.id).join());await key('Escape');
  // K83 ⌃Return fills the selection
  await fc(L[0].id,'x');await key('Shift+ArrowDown');await key('Shift+ArrowDown');await ev(()=>{const a=document.activeElement;a.value='4';a.dispatchEvent(new Event('input',{bubbles:true}))});await key('Control+Enter',900);
  ok('⌃Return puts 4 in X of all 3',await ev(()=>{const R=GroveBB.LN().A['3512'];return R.every(r=>+r.x===4)}));await key('Escape');
  // K73 ⌘G groups the first two, total = their sum; K75 ⌥← folds, ⌥→ opens; K74 ⇧⌘G ungroups
  for(let i=0;i<2;i++){L=await R('3512');const lines=L.filter(r=>r.k==='line');await fc(lines[0].id,'d');await key('Shift+ArrowDown');await key('Meta+g',900);
    L2=await R('3512');const g=L2.find(r=>r.k==='group');ok('⌘G adds a group line above '+i,!!g&&L2[0].id===g.id&&g.n===2);ok('its name is ready to type '+i,(await st()).k===g.id+'.d');
    const sums=await ev(gid=>{const X=GroveBB.calc();const R=GroveBB.LN().A['3512'];return {g:R.filter(r=>(X.rows[r.id]?.gs||[]).includes(gid)).length,third:(X.rows[R[3].id]?.gs||[]).length}},g.id);
    ok('the group holds exactly its 2 lines '+i,sums.g===2&&sums.third===0);
    await page.keyboard.type('Test Group');await key('Enter',600);if(i==0)await shot('bbk-group');
    await fc(g.id,'d');await key('Alt+ArrowLeft',800);ok('⌥← folds it '+i,await ev(()=>document.querySelectorAll('.bb-t tr').length)<await ev(()=>99)&&await ev(gid=>(GroveBB.BB().shut||[]).includes(gid),g.id));
    ok('folded lines hidden '+i,await ev(id=>!document.querySelector(`[data-k="${id}.d"]`),lines[0].id));
    await key('Alt+ArrowLeft',600);ok('⌥← again keeps it folded '+i,await ev(gid=>(GroveBB.BB().shut||[]).includes(gid),g.id));
    await fc(g.id,'d');await key('Alt+ArrowRight',800);ok('⌥→ opens it '+i,await ev(gid=>!(GroveBB.BB().shut||[]).includes(gid),g.id));
    await fc(lines[0].id,'d');await key('Meta+Shift+g',900);ok('⇧⌘G ungroups '+i,!(await R('3512')).some(r=>r.k==='group'));ok('lines stay '+i,(await R('3512')).filter(r=>r.k==='line').length===lines.length)}
  // K58 ⇧⌘Return heading row (group in a non-labor account)
  L=await R('3512');await fc(L[0].id,'d');await key('Meta+Shift+Enter',900);L2=await R('3512');ok('⇧⌘Return adds a group line below',L2[1]&&L2[1].k==='group');await blur();await key('Meta+z',1000);ok('⌘Z takes it back',!(await R('3512')).some(r=>r.k==='group'));
  // K76 T tags on a selection, K77 F fringes
  for(let i=0;i<2;i++){await fc(L[0].id,'d');await key('Shift+ArrowDown');await key('t',600);ok('T opens tags '+i,await ev(()=>/Tags · 2 Lines/.test(document.querySelector('.bb-kp')?.textContent||'')));
    await page.keyboard.type('in-kind');await key('Enter',800);ok('Return ticks IN-KIND on both '+i,await ev(([a,b])=>{const R=GroveBB.LN().A['3512'];return [a,b].every(id=>(R.find(r=>r.id===id).tg||[]).includes('IN-KIND'))},[L[0].id,L[1].id])===(i===0));
    if(i==0)await shot('bbk-tags');await key('Escape',500);ok('Esc closes '+i,await ev(()=>!document.querySelector('.bb-kp')));
    await fc(L[0].id,'d');await key('Shift+ArrowDown');await key('f',600);ok('F opens fringes '+i,await ev(()=>/Fringes · 2 Lines/.test(document.querySelector('.bb-kp')?.textContent||'')));
    await key('ArrowDown');await key('Enter',800);ok('Return sets the package on both '+i,await ev(([a,b])=>{const R=GroveBB.LN().A['3512'];const f=R.find(r=>r.id===a).f;return !!f&&R.find(r=>r.id===b).f===f},[L[0].id,L[1].id]));await key('Escape')}
  // K80 ⌃` formulas
  await ev(()=>{GroveBB.cell(GroveBB.LN().A['3512'][0].id,'x','SD',1)});await W(700);
  for(let i=0;i<2;i++){await blur();await key('Control+Backquote',700);ok('⌃` shows formulas '+i,await ev(id=>document.querySelector(`[data-k="${id}.x"]`).value==='SD',L[0].id));if(i==0)await shot('bbk-fx');
    await key('Control+Backquote',700);ok('⌃` again shows results '+i,await ev(id=>document.querySelector(`[data-k="${id}.x"]`).value!=='SD',L[0].id))}
  // K78 global list keys
  for(let i=0;i<2;i++){await fc(L[1].id,'r');await ev(()=>{const a=document.activeElement;a.value='S';a.dispatchEvent(new Event('input',{bubbles:true}))});await W(400);
    ok('global list shows '+i,await ev(()=>!!document.querySelector('.bb-gp')));await key('ArrowDown',300);await key('ArrowDown',300);ok('↓ highlights '+i,await ev(()=>!!document.querySelector('.bb-gp button.on')));
    const want=await ev(()=>document.querySelector('.bb-gp button.on').dataset.c);await key(i?'Tab':'Enter',900);const got=await ev(id=>{const a=document.activeElement;return {k:a.dataset.k,v:a.value,r:GroveBB.LN().A['3512'].find(r=>r.id===id).r}},L[1].id);console.log(want,got);
    ok((i?'Tab':'Return')+' puts the global in and stays in the cell',got.r===want&&got.k===L[1].id+'.r')}
  await fc(L[1].id,'r');await ev(()=>{const a=document.activeElement;a.value='S';a.dispatchEvent(new Event('input',{bubbles:true}))});await W(400);await key('Escape',400);ok('Esc closes the list, keeps typing',await ev(()=>!document.querySelector('.bb-gp')&&document.activeElement.value==='S'));
  await key('Escape',400);
  // K79 ⌥⌘G globals panel, Esc back to the cell
  for(let i=0;i<2;i++){await fc(L[0].id,'a');await key('Meta+Alt+g',800);ok('⌥⌘G opens Globals with search '+i,await ev(()=>document.activeElement.dataset.k==='bbps'));await key('Escape',600);ok('Esc goes back to the cell '+i,(await st()).k===L[0].id+'.a')}
  // K81 Return on a global lists uses, K82 ] steps
  await ev(()=>{const c=document.querySelector('.bb-side td.cd[data-g="SD"]');if(c)c.focus();else{const d=[...document.querySelectorAll('.bb-side details')].find(x=>/Schedule/.test(x.textContent));d.open=true;setTimeout(()=>document.querySelector('.bb-side td.cd[data-g="SD"]').focus(),50)}});await W(300);
  for(let i=0;i<2;i++){await ev(()=>document.querySelector('.bb-side td.cd[data-g="SD"]').focus());await key('Enter',700);ok('Return on SD lists its lines '+i,await ev(()=>/Lines Using SD/.test(document.querySelector('.bb-kp')?.textContent||'')));if(i==0)await shot('bbk-uses');
    await key(']',800);ok('] steps to a use '+i,await ev(()=>!!document.querySelector('.bb-kp')&&GroveBB.lvl_==='acct'));await key('Enter',900);ok('Return opens the line with the cell '+i,/\.(a|x|r)$/.test((await st()).k))}
  // K68 ⌥Return in a note
  await ev(()=>GroveBB.view('note',true));await W(600);await ev(()=>document.querySelector('.bb-pop')&&GroveBB.pclose());await W(300);
  await ev(()=>GroveBB.lvl('acct','3512'));await W(600);await fc(L[0].id,'note');await page.keyboard.type('one');await key('Alt+Enter',300);await page.keyboard.type('two');await key('Tab',800);
  ok('⌥Return makes a two-line note',await ev(id=>GroveBB.LN().A['3512'].find(r=>r.id===id).note==='one\ntwo',L[0].id));
  // ? shows the Budget keys; ⌘ Keys opens the same list
  await blur();await key('?',500);ok('? lists the Budget keys',await ev(()=>/Go to an account by code or name/.test(document.getElementById('gkHelp')?.textContent||'')));await shot('bbk-help');await key('Escape');
  await ev(()=>document.querySelector('.bb-keys').click());await W(400);ok('⌘ Keys opens it',await ev(()=>!!document.getElementById('gkHelp')));await ev(()=>document.querySelector('.bb-keys').click());await W(300);ok('again closes',await ev(()=>!document.getElementById('gkHelp')));
  // leave and come back, refresh
  await ev(()=>GroveShell.tool('sched'));await W(1500);await ev(()=>GroveShell.tool('budget'));await W(2500);await ev(()=>GroveBB.lvl('acct','3512'));await W(600);
  L=await R('3512');await fc(L[0].id,'d');await key('Shift+ArrowDown');ok('selection works after leaving and coming back',(await ev(()=>GroveBBKeys.sel().length))===2);await key('Escape');
  await blur();await key('/');ok('/ after coming back',await ev(()=>!!document.querySelector('.bb-kp')));await key('Escape');
  console.log('errors',errs.slice(0,5));
}
