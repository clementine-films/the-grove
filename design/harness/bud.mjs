// Budget fixes, Dec 16 01:20: setup prefilled from People, the + pop by keyboard on an empty account, the line panel (into it, Esc back,
// [ ] and following the line), ? on a cell, the panel scrolling. Each twice, leave and come back.
const W=ms=>new Promise(r=>setTimeout(r,ms));
export default async function(page,ok,shot,errs){
  const ev=(f,a)=>page.evaluate(f,a);const key=async(k,ms)=>{await page.keyboard.press(k);await W(ms||400)};
  const toBud=async()=>{await ev(()=>{GroveShell.tool('needs')});await W(700);await ev(()=>{GroveShell.tool('budget');GroveBB.tab('Budget')});await W(1500)};
  // ---------- A. setup prefilled from People
  await toBud();
  const orig=await ev(()=>JSON.stringify(GroveBB.BB().setup));await ev(()=>GroveBB.mutBB(b=>{b.setup={}},1));await W(1500);
  const dl=await ev(()=>{const m=document.getElementById('main').innerText.match(/Departments\s+(\d+) paid · (\d+) unpaid/i);return m?[+m[1],+m[2]]:null});
  ok(`A. setup prefills departments from People (${JSON.stringify(dl)})`,dl&&dl[0]>0);await shot('A-setup');
  const n0=await ev(()=>Object.values(GroveBB.LN().A).reduce((n,r)=>n+r.length,0));
  await page.locator('#main button',{hasText:'Start budgeting'}).first().click();await W(2000);
  const n1=await ev(()=>Object.values(GroveBB.LN().A).reduce((n,r)=>n+r.length,0));ok(`A. Start budgeting lays in a person and Shoot line per counted person (${n0}→${n1})`,n1>n0);
  await ev(o=>GroveBB.mutBB(b=>{b.setup=JSON.parse(o)},1),orig);await W(800);
  // ---------- B. + on an empty account, by keyboard only
  const empties=await ev(()=>{const A=GroveBB.LN().A;const C=GroveBB.chart();const out=[];for(const c in C)for(const a in C[c].acc){const ac=C[c].acc[a];if((ac.labor||ac.person)&&!(A[ac.code]||[]).length)out.push(ac.code)}return out.slice(0,3)});console.log('empty labor accounts',empties);
  for(const [r,code] of [[1,empties[0]],[2,empties[1]]]){await toBud();
    const ac=await ev(c=>{GroveBB.lvl('acct',c);return c},code);await W(1200);console.log('at',await ev(()=>GroveBB.lvl_+' '+GroveBB.curA_));
    const empty=await ev(()=>!document.querySelector('.bb-t [data-k$=".d"]'));if(!empty){console.log('account not empty',ac)}
    await ev(()=>{document.activeElement&&document.activeElement.blur()});
    await key('Meta+Enter',700);ok(`B${r}. ⌘Return on an empty account opens the + (${ac})`,await ev(()=>!!document.querySelector('input[data-k="bbpq"]')&&document.activeElement.dataset.k==='bbpq'));
    await page.keyboard.type(r===1?'Jo Smith':'Ana Ruiz');await W(500);await key('ArrowDown',300);ok(`B${r}. ↓ goes into the Who? list`,await ev(()=>document.activeElement.matches('.lst button.it')));
    await key('Enter',800);ok(`B${r}. Return picks; the phase checklist has the cursor`,await ev(()=>document.activeElement.type==='checkbox'));
    await key('ArrowDown',250);await key('Space',500);ok(`B${r}. Space ticks the first phase and the cursor stays`,await ev(()=>document.activeElement.type==='checkbox'&&document.activeElement.checked));
    await key('ArrowDown',250);await key('Space',500);const ticked=await ev(()=>[...document.querySelectorAll('.bb-pop input[type=checkbox]')].filter(x=>x.checked).length);ok(`B${r}. two ticked (${ticked})`,ticked===2);
    const before=await ev(c=>(GroveBB.LN().A[c]||[]).length,ac);await key('Enter',1200);const after=await ev(c=>(GroveBB.LN().A[c]||[]).length,ac);
    ok(`B${r}. Return adds the person and both phases (${before}→${after})`,after===before+3);await shot('B'+r)}
  // select All by keyboard on a third empty account
  await toBud();await ev(c=>GroveBB.lvl('acct',c),empties[2]);await W(1200);await ev(()=>document.activeElement&&document.activeElement.blur());await key('Meta+Enter',700);await page.keyboard.type('Lee Park');await W(400);await key('Enter',800);
  await key('Space',500);const all=await ev(()=>[...document.querySelectorAll('.bb-pop input[type=checkbox]')].filter(x=>x.checked).length);const tot=await ev(()=>document.querySelectorAll('.bb-pop input[type=checkbox]').length);
  ok(`B3. Space on All ticks every phase (${all}/${tot})`,all===tot&&tot>1);await key('Enter',1200);ok('B3. Return adds them all',await ev(([c,t])=>(GroveBB.LN().A[c]||[]).length>=t,[empties[2],tot]));
  // ---------- C. the line panel
  for(let r=1;r<=2;r++){await toBud();await ev(()=>GroveBB.lvl('acct','3512'));await W(1200);
    await ev(()=>{const el=[...document.querySelectorAll('.bb-t [data-k$=".d"]')][0];el.focus()});const k0=await ev(()=>document.activeElement.dataset.k);
    await key('Meta+i',700);ok(`C${r}. ⌘I opens the panel with the cursor inside it`,await ev(()=>!!document.activeElement.closest('.bb-drawer')));
    const seq=[];for(let i=0;i<6;i++){await key('Tab',150);seq.push(await ev(()=>!!document.activeElement.closest('.bb-drawer')))}ok(`C${r}. Tab stays in the panel (${seq})`,seq.every(Boolean));
    const t1=await ev(()=>document.querySelector('.bb-drawer h2').textContent);await key(']',900);const t2=await ev(()=>document.querySelector('.bb-drawer h2')&&document.querySelector('.bb-drawer h2').textContent);
    ok(`C${r}. ] moves the panel to the next line (${t1} → ${t2})`,!!t2&&t2!==t1);await key('[',900);ok(`C${r}. [ comes back (${await ev(()=>document.querySelector('.bb-drawer h2').textContent)})`,(await ev(()=>document.querySelector('.bb-drawer h2').textContent))===t1);
    await key('Escape',600);ok(`C${r}. Esc closes it and returns to the same cell`,await ev(k=>!document.querySelector('.bb-drawer')&&document.activeElement.dataset.k===k,k0));
    // the panel follows a line you move to
    await key('Meta+i',700);const tgt=await ev(()=>{const L=new Set((GroveBB.LN().A[GroveBB.curA_]||[]).filter(r=>r.k==='line').map(r=>r.id));const C=[...document.querySelectorAll('.bb-t [data-k$=".d"]')].filter(x=>L.has(x.dataset.k.split('.')[0]));const el=C[C.length-1];el.focus();return el.dataset.k});await W(700);
    const fol=await ev(t=>{const d=document.querySelector('.bb-drawer h2');const v=document.querySelector(`.bb-t [data-k="${t}"]`).value;return [d&&d.textContent,v,document.activeElement.dataset.k===t]},tgt);ok(`C${r}. the panel follows the line you move to (${fol})`,fol[0]&&fol[0].includes(fol[1].split(' · ')[0])&&fol[2]);
    await key('Escape',600)}
  // ---------- D. ? opens the key list
  for(let r=1;r<=2;r++){await toBud();await ev(()=>GroveBB.lvl('acct','1601'));await W(1000);
    await ev(()=>{const el=document.querySelector('.bb-t [data-k$=".d"]');el.focus();el.select()});await key('Shift+Slash',600);ok(`D${r}. ? on a cell (not typing) opens the key list`,await ev(()=>!!document.getElementById('gkHelp')));await key('Escape',400);
    await ev(()=>{const el=document.querySelector('.bb-t [data-k$=".d"]');el.focus();el.setSelectionRange(1,1)});const v0=await ev(()=>document.activeElement.value);await key('Shift+Slash',300);ok(`D${r}. ? while typing types it`,await ev(v=>document.activeElement.value===v.slice(0,1)+'?'+v.slice(1),v0));await key('Escape',400);
    await ev(()=>document.activeElement.blur());await key('Shift+Slash',600);ok(`D${r}. ? with nothing focused opens it`,await ev(()=>!!document.getElementById('gkHelp')));await key('Escape',400);
    await page.locator('#main button',{hasText:'⌘ Keys'}).first().click();await W(500);ok(`D${r}. ⌘ Keys opens it`,await ev(()=>!!document.getElementById('gkHelp')));await shot('D-help');await key('Escape',400)}
  // ---------- E. the panel scrolls
  await toBud();await ev(()=>GroveBB.lvl('acct','1601'));await W(1000);await ev(()=>{const el=document.querySelector('.bb-t [data-k$=".d"]');el.focus()});await key('Meta+i',800);
  await ev(()=>{const d=document.querySelector('.bb-drawer');const x=document.createElement('div');x.style.cssText='height:1400px;flex:none';d.appendChild(x)});
  const bx=await ev(()=>{const r=document.querySelector('.bb-drawer').getBoundingClientRect();return [r.left+r.width/2,r.top+250]});await page.mouse.move(bx[0],bx[1]);await page.mouse.wheel(0,600);await W(500);
  ok(`E. the panel scrolls (${await ev(()=>document.getElementById('panel').scrollTop)})`,(await ev(()=>document.getElementById('panel').scrollTop))>0);

  // ---------- refresh, then the panel and the + again
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await W(4000);
  await toBud();await ev(()=>GroveBB.lvl('acct','3512'));await W(1200);await ev(()=>{[...document.querySelectorAll('.bb-t [data-k$=".d"]')][0].focus()});
  await key('Tab',300);ok('after refresh: Tab in the table moves to the next cell',await ev(()=>!!document.activeElement.closest('.bb-t')));
  await key('Meta+i',800);ok('after refresh: ⌘I goes into the panel',await ev(()=>!!document.activeElement.closest('.bb-drawer')));await key(']',800);ok('after refresh: ] steps the panel',await ev(()=>/Farm/.test(document.querySelector('.bb-drawer h2').textContent)));
  await key('Escape',600);ok('after refresh: Esc back to the cell',await ev(()=>!!document.activeElement.closest('.bb-t')));
}
