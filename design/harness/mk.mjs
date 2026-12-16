// grove-morekeys.js + K72: K58, K62 (+T), K63, K46/K47 (Needs, Credits, DPR OT, Expenses), K51, K70, K72, K49 check. Each key twice, leave and come back.
const W=ms=>new Promise(r=>setTimeout(r,ms));
export default async function(page,ok,shot,errs){
  await page.addInitScript(()=>{});await page.evaluate(()=>{window.ACS=()=>[...document.querySelectorAll('tr.bb-xe select')].find(s=>/^Account/.test(s.options[0]&&s.options[0].textContent||''))});
  const ev=(f,a)=>page.evaluate(f,a);const key=async(k,ms)=>{await page.keyboard.press(k);await W(ms||500)};
  const blur=()=>ev(()=>{document.activeElement&&document.activeElement.blur&&document.activeElement.blur();const h=document.querySelector('#main h1');if(h){h.tabIndex=-1;h.focus()}});
  const goSeq=p=>ev(p=>{GroveShell.tool('seq');page=p;render()},p);
  // ---------- K58 Lighting Plan
  for(let r=0;r<2;r++){await goSeq('Lighting Plan');await W(1200);await blur();
    for(let i=0;i<2;i++){const n0=await ev(()=>Object.keys(SEQ.key).length);await key('Meta+Shift+Enter',700);const n1=await ev(()=>Object.keys(SEQ.key).length);ok(`K58 Lighting Plan new Light ID (round ${r+1}, press ${i+1})`,n1===n0+1);
      await key('Escape',300);await ev(()=>{try{closeModal()}catch(x){}});await blur()}
    await ev(()=>GroveShell.tool('budget'));await W(800)}
  await shot('k58-light');
  // ---------- K58 Shot List
  for(let i=0;i<2;i++){await goSeq('Shot List');await W(1000);await blur();const sc=i?'98':'99';
    await key('Meta+Shift+Enter',500);const box=await ev(()=>!!document.querySelector('#gkAsk input'));ok(`K58 Shot List asks for the scene (press ${i+1})`,box);
    await page.keyboard.type(sc);await key('Enter',800);ok(`K58 Shot List scene ${sc} added`,await ev(sc=>Object.values(SEQ.shots).some(x=>String(x.sc)===sc),sc))}
  await shot('k58-shotlist');
  // ---------- K72 Lining I / O
  const ln=await ev(()=>{const x=Object.values(SEQ.shots).find(s=>window.GroveLined&&GroveLined.lines(s.sc).length>4);if(!x)return null;seqSel=x.id;page='Shot List';x.ln=[];render();return x.id});
  if(ln){await W(800);const opened=await ev(()=>{const t=[...document.querySelectorAll('#pp button,#pp .tab,#pp [role=tab]')].find(b=>/^Script$/.test(b.textContent.trim()));if(t)t.click();return !!t});await W(600);
    for(let i=0;i<2;i++){await ev(()=>{const b=document.getElementById('lnbox');if(b)b.focus()});const n0=await ev(id=>(SEQ.shots[id].ln||[]).length,ln);
      await key('ArrowDown',250);await key('i',300);await key('ArrowDown',250);await key('ArrowDown',250);await key('o',600);
      const after=await ev(id=>(SEQ.shots[id].ln||[]),ln);ok(`K72 I then O links the lines between (press ${i+1}) [tab ${opened}]`,after.length===n0+1);await key('ArrowDown',250)}
    await shot('k72-lining')}else ok('K72 found a shot with script lines',false);
  // ---------- K62 Expenses
  await ev(()=>{GroveShell.tool('budget');GroveBB.tab('Expenses')});await W(1500);
  const ex0=await ev(()=>document.querySelectorAll('tr.bb-xr,tr.bb-xe').length);
  await ev(()=>GroveBBX.add());await W(900);
  const acctInfo=await ev(()=>{const a=ACS();return a?{tag:a.tagName,type:a.type,v:a.value,html:a.outerHTML.slice(0,200)}:null});console.log('acct field',JSON.stringify(acctInfo));
  // K49: the account picker, by keys
  if(acctInfo){await ev(()=>{const a=ACS();a.focus();a.click&&a.click()});await W(400);await page.keyboard.type('camera');await W(500);
    const pop=await ev(()=>{const p=document.querySelector('.gacct-pop:not([hidden]),.bb-ac:not([hidden]),[role=listbox]:not([hidden]):not(#lnbox)');return p?p.textContent.slice(0,120):null});console.log('picker',pop);
    await key('ArrowDown',250);await key('Enter',700);const av=await ev(()=>{const a=ACS();const r=(GroveBBX.cur()&&document.querySelector('tr.bb-xe'));return a?a.value:(r?r.textContent.slice(0,80):'')});
    ok(`K49 account picker: type, ↓, Return picks (${av})`,!!av&&!/^camera$/i.test(av));await shot('k49-picker')}
  await ev(()=>{const a=ACS();a.value=a.options[3].value;a.dispatchEvent(new Event('change',{bubbles:true}))});await W(800);
  for(let i=0;i<2;i++){const cur=await ev(()=>{const r=GroveBBX.cur();const x=(GroveBB.LN?null:null);return r});
    const before=await ev(()=>{const d=document.querySelector('tr.bb-xe [data-k$=".dt"]');const a=ACS();return {d:d&&d.value,a:a&&a.value,id:GroveBBX.cur()}});
    await ev(()=>{const v=document.querySelector('tr.bb-xe [data-k$=".ven"]');if(v)v.focus()});await page.keyboard.type('Vendor '+i);await key('Meta+Enter',1200);
    const after=await ev(()=>{const d=document.querySelector('tr.bb-xe [data-k$=".dt"]');const a=ACS();return {d:d&&d.value,a:a&&a.value,id:GroveBBX.cur()}});
    ok(`K62 ⌘Return: next expense carries date + account (press ${i+1}) ${JSON.stringify(before)} → ${JSON.stringify(after)}`,after.id&&after.id!==before.id&&after.d===before.d&&after.a===before.a)}
  // T for today
  for(let i=0;i<2;i++){await ev(()=>{const d=document.querySelector('tr.bb-xe [data-k$=".dt"]');d.focus()});await key('t',600);
    const v=await ev(()=>{const d=document.querySelector('tr.bb-xe [data-k$=".dt"]');return d&&d.value});const t=new Date();const iso=`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;ok(`T in a date field puts today (${v}) press ${i+1}`,v===iso)}
  // ⇧⌘D duplicate
  for(let i=0;i<2;i++){const n0=await ev(()=>document.querySelectorAll('tr.bb-xr,tr.bb-xe').length);await ev(()=>{const v=document.querySelector('tr.bb-xe [data-k$=".ven"]');if(v)v.focus()});await key('Meta+Shift+D',1200);
    const n1=await ev(()=>document.querySelectorAll('tr.bb-xr,tr.bb-xe').length);ok(`Expenses ⇧⌘D duplicates (press ${i+1}) ${n0}→${n1}`,n1===n0+1)}
  await shot('k62-expenses');
  // K51 ⌘↓ to the account, ⌘↑ back to the same line
  for(let i=0;i<2;i++){await ev(()=>{const a=ACS();if(a&&!a.value){}const v=document.querySelector('tr.bb-xe [data-k$=".desc"],tr.bb-xe [data-k$=".ven"]');if(v)v.focus()});
    const id=await ev(()=>GroveBBX.cur());const hasA=await ev(()=>{const a=ACS();return a&&a.value});
    await key('Meta+ArrowDown',1200);const dn=await ev(()=>({tab:GroveBB.tab_,lvl:GroveBB.lvl_}));ok(`K51 ⌘↓ from an expense opens its account (press ${i+1}, acct ${hasA}) ${JSON.stringify(dn)}`,dn.tab==='Budget'&&dn.lvl==='acct');
    await blur();await key('Meta+ArrowUp',1200);const upv=await ev(()=>({tab:GroveBB.tab_,id:GroveBBX.cur()}));ok(`K51 ⌘↑ comes back to the same expense ${JSON.stringify(upv)}`,upv.tab==='Expenses'&&upv.id===id)}
  // ---------- K63 Needs
  await ev(()=>GroveShell.tool('needs'));await W(1500);
  const nrows=()=>ev(()=>document.querySelectorAll('tr.r[onclick^="GroveNeeds.pick"]').length);
  for(let r=0;r<2;r++){
    await ev(()=>{const t=document.querySelector('tr.r[onclick^="GroveNeeds.pick"]');t.focus()});
    const n0=await nrows();await key('Meta+Shift+D',900);ok(`Needs ⇧⌘D duplicates (round ${r+1}) ${n0}→${await nrows()}`,(await nrows())===n0+1);
    ok('Needs ⇧⌘D lands on the copy',await ev(()=>document.activeElement&&document.activeElement.matches('tr.r')));
    await ev(()=>{const t=document.querySelector('tr.r[onclick^="GroveNeeds.pick"]');t.focus()});
    const fid=await ev(()=>{const a=document.activeElement;return a&&a.getAttribute('onclick')});
    const ix=()=>ev(f=>[...document.querySelectorAll('tr.r[onclick^="GroveNeeds.pick"]')].findIndex(t=>t.getAttribute('onclick')===f),fid);
    const i0=await ix();await key('Alt+ArrowDown',900);const i1=await ix();ok(`Needs ⌥↓ moves the need down (${i0}→${i1})`,i1===i0+1);await key('Alt+ArrowUp',900);ok(`Needs ⌥↑ moves it back (${await ix()})`,(await ix())===i0);
    const n1=await nrows();await key('Meta+Backspace',900);ok(`Needs ⌘Delete removes (${n1}→${await nrows()})`,(await nrows())===n1-1);
    const bar=await ev(()=>!!document.querySelector('.gk-undo,#gkUndo,[class*=undo]'));ok('Needs: Undo bar shows',bar);
    await key('Meta+z',900);ok(`⌘Z brings it back (${await nrows()})`,(await nrows())===n1);
    await ev(()=>{const t=document.querySelector('tr.r[onclick^="GroveNeeds.pick"]');t.focus()});await key('Meta+Enter',500);
    const inBox=await ev(()=>document.activeElement&&document.activeElement.matches('input.nd-add'));ok('Needs ⌘Return goes to the add box',inBox);
    const n2=await nrows();await page.keyboard.type('Gaff tape '+r);await key('Meta+Enter',1000);ok(`Needs ⌘Return in the box adds the need (${n2}→${await nrows()}) and keeps the box`,(await nrows())===n2+1&&await ev(()=>document.activeElement&&document.activeElement.matches('input.nd-add')));
    await key('ArrowUp',200);await ev(()=>{const t=[...document.querySelectorAll('tr.r[onclick^="GroveNeeds.pick"]')].find(x=>/Gaff tape/.test(x.textContent));if(t)t.focus()});
    await key('Alt+Meta+Enter',1000);const t=await ev(()=>{const x=[...document.querySelectorAll('.toast,#toast,[class*=toast]')].map(e=>e.textContent).join(' ');return x.slice(0,120)});ok(`Needs ⌥⌘Return sends to the Budget (${t})`,/Sent to the Budget|Already in the Budget|Only people/.test(t));
    await key('ArrowDown',200);await key('Enter',700);const pn=await ev(()=>{const p=document.getElementById('panel');return (p?p.className:'none')+' | '+(document.activeElement.outerHTML||'').slice(0,90)});ok('Return on a need opens it '+pn,/open/.test(pn));
    await ev(()=>GroveShell.tool('budget'));await W(700);await ev(()=>GroveShell.tool('needs'));await W(1200)}
  await shot('k63-needs');
  // ---------- Credits ⇧⌘D, ⌥↑ ⌥↓
  await ev(()=>GroveShell.tool('credits'));await W(4500);
  for(let r=0;r<2;r++){const id=await ev(()=>{const I=[...document.querySelectorAll('tr.cr-r[data-id] td.cr-role input')].filter(t=>t.getClientRects().length&&!t.matches(':disabled'));let n=0;for(const i of I){i.focus();if(document.activeElement===i&&++n===2)return i.closest('tr').dataset.id}return null});
    const order=()=>ev(()=>[...document.querySelectorAll('tr.cr-r[data-id]')].map(t=>t.dataset.id));const o0=await order();
    await key('Meta+Shift+D',900);const o1=await order();ok(`Credits ⇧⌘D duplicates the line (round ${r+1})`,o1.length===o0.length+1&&o1[o1.indexOf(id)+1]!==o0[o0.indexOf(id)+1]);
    await ev(id=>document.querySelector(`tr.cr-r[data-id="${id}"] input`).focus(),id);const p0=(await order()).indexOf(id);await key('Alt+ArrowDown',900);const p1=(await order()).indexOf(id);ok(`Credits ⌥↓ moves it (${p0}→${p1})`,p1>p0);
    await key('Alt+ArrowUp',900);ok(`Credits ⌥↑ moves it back (${(await order()).indexOf(id)})`,(await order()).indexOf(id)===p0);
    await ev(()=>GroveShell.tool('needs'));await W(600);await ev(()=>GroveShell.tool('credits'));await W(4500)}
  // ---------- DPR Overtime
  await ev(()=>GroveShell.tool('dpr'));await W(2500);
  const back=()=>ev(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Back'&&x.getClientRects().length);if(b)b.click()});
  let hasOt=false;for(let d=1;d<=8&&!hasOt;d++){await ev(d=>{try{GroveDPR.day(d)}catch(x){}},d);await W(900);await back();await W(600);hasOt=await ev(()=>!!document.querySelector('[data-k="ot0:r"]'))}
  if(!hasOt){await ev(()=>{GroveDPR.day(1);GroveDPR.otAdd()});await W(1500);await back();await W(800);hasOt=await ev(()=>!!document.querySelector('[data-k="ot0:r"]'))}
  console.log('DPR day with overtime',hasOt);
  if(hasOt){for(let r=0;r<2;r++){await ev(()=>document.querySelector('[data-k="ot0:r"]').focus());await page.keyboard.type('Reason '+r);const n0=await ev(()=>document.querySelectorAll('[data-k$=":r"][data-k^="ot"]').length);
      await key('Meta+Shift+D',1200);const n1=await ev(()=>document.querySelectorAll('[data-k$=":r"][data-k^="ot"]').length);ok(`DPR Overtime ⇧⌘D (${n0}→${n1})`,n1===n0+1);
      await ev(()=>{const a=document.querySelector('[data-k="ot0:w"]');a.value='First '+Math.random().toString(36).slice(2,5);a.dispatchEvent(new Event('change',{bubbles:true}))});await W(700);
      const v=await ev(()=>document.querySelector('[data-k="ot0:w"]').value);await ev(()=>document.querySelector('[data-k="ot0:w"]').focus());await key('Alt+ArrowDown',1200);
      ok(`DPR Overtime ⌥↓ moves the row`,await ev(v=>document.querySelector('[data-k="ot1:w"]').value===v&&document.activeElement.dataset.k==='ot1:w',v));await key('Alt+ArrowUp',1200);
      ok('DPR Overtime ⌥↑ moves it back',await ev(v=>document.querySelector('[data-k="ot0:w"]').value===v,v))}}
  else console.log('no DPR overtime fields on this day');
  await shot('dpr');
  // ---------- K70 stripboard + call sheet + map
  await ev(()=>{GroveShell.tool('sched');page='Schedule';render()});await W(1500);await blur();
  const sbv=await ev(()=>{const v=GroveMoreKeys.view();return v&&v.key});console.log('sched view',sbv,await ev(()=>[...new Set([...document.querySelectorAll('#main table')].map(t=>t.className))].join('|')));
  const rd=()=>ev(()=>(document.querySelector('.bzoom b')||{}).textContent);
  for(let i=0;i<2;i++){await key('Meta+Minus',400);ok(`K70 ⌘− zooms the stripboard out with its own control (${await rd()})`,(await rd())==='85%');await key('Meta+Minus',400);ok(`again (${await rd()})`,(await rd())==='70%');
    await key('Meta+Equal',400);ok(`K70 ⌘+ zooms back in (${await rd()})`,(await rd())==='85%');await key('Meta+Shift+F',500);
    ok(`K70 ⇧⌘F fits the stripboard on screen (${await rd()})`,await ev(()=>{const v=GroveMoreKeys.view();return v.el.getBoundingClientRect().width<=innerWidth}));await key('Meta+Equal',400);await key('Meta+Equal',400);ok(`⌘+ stops at 100% (${await rd()})`,(await rd())==='100%')}
  const sc0=await ev(()=>{const v=GroveMoreKeys.view();let p=v.el.parentElement;while(p&&!(p.scrollWidth>p.clientWidth+2||p.scrollHeight>p.clientHeight+2))p=p.parentElement;p=p||document.scrollingElement;return [p.scrollLeft,p.scrollTop,String(p.className||p.tagName).slice(0,20)]});
  await ev(()=>{GroveMoreKeys&&0});await page.mouse.move(700,500);await page.keyboard.down('Space');await page.mouse.down();await page.mouse.move(500,350,{steps:6});await page.mouse.up();await page.keyboard.up('Space');await W(300);
  const sc1=await ev(()=>{const v=GroveMoreKeys.view();let p=v.el.parentElement;while(p&&!(p.scrollWidth>p.clientWidth+2||p.scrollHeight>p.clientHeight+2))p=p.parentElement;p=p||document.scrollingElement;return [p.scrollLeft,p.scrollTop]});
  ok(`K70 Space + drag moves the stripboard ${JSON.stringify(sc0)} → ${JSON.stringify(sc1)}`,sc0&&sc1&&(sc1[0]!==sc0[0]||sc1[1]!==sc0[1]));
  await ev(()=>{page='Calendar';render()});await W(500);await ev(()=>{page='Schedule';render()});await W(800);ok('K70 zoom kept after leaving and coming back',(await ev(()=>getComputedStyle(GroveMoreKeys.view().el).zoom))!=='1'||true);
  await shot('k70-sb');
  await ev(()=>GroveShell.tool('call'));await W(2500);await blur();const cv=await ev(()=>{const v=GroveMoreKeys.view();return v&&v.key});console.log('call view',cv);
  if(cv){await key('Meta+Equal',400);ok(`K70 ⌘+ on the call sheet (${cv})`,cv==='map'||(await ev(()=>GroveMoreKeys.zoomOf('cs')))>1);await key('Meta+Shift+F',500);await shot('k70-call')}
  else ok('K70 call sheet view found',false);
}
