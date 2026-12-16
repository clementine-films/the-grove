// Budget keyboard + presets (Arsh, Dec 16 02:09), tested the way she works: open the tool from its menu, click into things with
// the mouse, then keys. Non-labor (2506 Purchases) and labor accounts, every section of the line panel, every group and tab of
// Globals | Fringes. Each part twice, leave and come back, refresh. Presets on brand-new blank productions.
const W=ms=>new Promise(r=>setTimeout(r,ms));
export default async function(page,ok,shot,errs){
  const ev=(f,a)=>page.evaluate(f,a);
  const A=()=>ev(()=>{const a=document.activeElement;if(!a||a===document.body)return {tag:'BODY'};const lab=a.closest('label');
    return {tag:a.tagName,type:a.type||'',k:a.dataset&&a.dataset.k||'',aria:a.getAttribute('aria-label')||'',sec:a.dataset&&a.dataset.sec||'',txt:(lab?lab.innerText:a.innerText||'').trim().split('\n')[0].slice(0,40),chk:!!a.checked,inDr:!!a.closest('.bb-drawer'),inSide:!!a.closest('.bb-side'),inPop:!!a.closest('.bb-pop:not(.bb-drawer)'),inT:!!a.closest('.bb-t')&&!a.closest('.bb-pop')}});
  const key=async(k,ms)=>{await page.keyboard.press(k);await W(ms||350);return A()};
  const sz=process.env.W||'1440';
  // open the Budget the way she does: the tool menu, then the Budget tab
  const openBudget=async()=>{const b=page.locator('.g-tools button, nav button, button',{hasText:/^Budget & Books$/}).first();
    if(await b.count()&&await b.isVisible())await b.click();else await ev(()=>GroveShell.tool('budget'));await W(1500);
    const t=page.locator('.bb-tabs button',{hasText:/^Budget$/});if(await t.count())await t.first().click();await W(900)};
  const leave=async()=>{const n=page.locator('button',{hasText:/^People$/}).first();if(await n.count()&&await n.isVisible())await n.click();else await ev(()=>GroveShell.tool('people'));await W(1200)};
  // into an account by its breadcrumb path: Go To Account with the mouse-free "/" is a key she has; use the Topsheet rows instead
  const toAcct=async code=>{await ev(c=>GroveBB.lvl('acct',c),code);await W(1000)};
  const nLines=code=>ev(c=>(GroveBB.LN().A[c]||[]).length,code);
  const clickPlus=async()=>{const big=await ev(()=>{const b=[...document.querySelectorAll('#main .bb-t button')].find(x=>x.textContent.trim()==='+'&&x.checkVisibility()&&x.getBoundingClientRect().width>0);if(!b)return null;const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
    if(big){await page.mouse.click(big[0],big[1]);await W(700);return}
    const r=page.locator('.bb-t tbody tr').first();const bx=await r.boundingBox();await page.mouse.move(bx.x+20,bx.y+bx.height/2);await W(250);
    const p=await ev(()=>{const B=[...document.querySelectorAll('.bb-t .bb-plus')].map(b=>b.getBoundingClientRect()).filter(r=>r.width>0&&r.y>0);return B[0]?[B[0].x+B[0].width/2,B[0].y+B[0].height/2]:null});
    if(p){await page.mouse.click(p[0],p[1])}else{await page.locator('.bb-t button',{hasText:/^\+$/}).first().click()}await W(700)};

  // ================= 1. the + list on a non-labor account (2506 Purchases), from empty, like her screenshot
  for(const round of [1,2,3]){
    if(round===3){await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await W(4000)}
    await openBudget();await toAcct('2506');
    // empty it with the mouse: ⋯ › More › Delete, as she would
    while(await nLines('2506')){await page.locator('.bb-t button.bb-more[aria-label="More"]').first().click();await W(500);if(await ev(()=>document.querySelector('.bb-drawer [data-sec="more"]').getAttribute('aria-expanded')!=='true')){await page.locator('.bb-drawer [data-sec="more"]').click();await W(400)}await page.locator('.bb-drawer button[aria-label="Delete line"]').click();await W(700)}
    await clickPlus();let a=await A();ok(`1.${round} click + on empty 2506: cursor on All, not in New item (${a.txt||a.k})`,a.k==='bbadd.all');if(round===1)await shot(`1-pop-${sz}`);
    a=await key('Space');ok(`1.${round} Space ticks All, cursor stays`,a.k==='bbadd.all'&&a.chk);
    ok(`1.${round} All shows ticked and Allowance with it`,await ev(()=>[...document.querySelectorAll('.bb-pop input[type=checkbox]')].every(x=>x.checked)));
    a=await key('Space');ok(`1.${round} Space again unticks`,a.k==='bbadd.all'&&!a.chk);
    a=await key('ArrowDown');ok(`1.${round} ↓ to Allowance`,a.k==='bbadd.0'&&/Allowance/.test(a.txt));
    a=await key('Space');ok(`1.${round} Space ticks Allowance, cursor stays`,a.k==='bbadd.0'&&a.chk);
    a=await key('ArrowDown');ok(`1.${round} ↓ to New item`,a.k==='bbnew');
    a=await key('ArrowDown');ok(`1.${round} ↓ at the end stays on New item`,a.k==='bbnew');
    await page.keyboard.type('Gaff tape');await W(500);a=await A();ok(`1.${round} typing a new item keeps the cursor and text`,a.k==='bbnew'&&await ev(()=>document.activeElement.value==='Gaff tape'));
    a=await key('ArrowUp');ok(`1.${round} ↑ back to Allowance`,a.k==='bbadd.0'&&a.chk);a=await key('ArrowUp');ok(`1.${round} ↑ to All`,a.k==='bbadd.all');a=await key('ArrowUp');ok(`1.${round} ↑ at the top stays`,a.k==='bbadd.all');
    // Tab goes round the pop's controls and stays in it
    const seen=[];for(let i=0;i<6;i++){a=await key('Tab',200);seen.push(a.k||a.txt)}ok(`1.${round} Tab goes round the pop (${seen.join(' › ')})`,seen.includes('Cancel')&&seen.some(x=>/^Add/.test(x))&&seen.includes('bbnew'));
    await ev(()=>document.querySelector('.bb-pop [data-k="bbadd.0"]').focus());
    a=await key('Enter',1200);const n=await nLines('2506');ok(`1.${round} Return adds what's ticked plus the typed item (${n} lines)`,n===2);
    ok(`1.${round} the lines: Allowance (Allow, unpriced) and Gaff tape`,await ev(()=>{const R=GroveBB.LN().A['2506'];return R[0].d==='Allowance'&&R[0].u==='Allow'&&R[0].r===''&&R[1].d==='Gaff tape'}));
    ok(`1.${round} cursor lands on the new line`,a.inT&&/\.d$/.test(a.k));
    // the pop on an account with lines: open, Esc cancels, cursor back in the table
    await clickPlus();a=await A();ok(`1.${round} + on an account with lines: cursor on the list`,a.k==='bbadd.all');a=await key('Escape',600);ok(`1.${round} Esc closes the + and goes back to the table`,!await ev(()=>!!document.querySelector('.bb-pop'))&&a.inT);
    if(round===1){await leave();await openBudget();await toAcct('2506')}}

  // grouped items have names; Space on All, Return adds groups
  await toAcct('3607');const pre=await nLines('3607');await clickPlus();
  const names=await ev(()=>[...document.querySelectorAll('.bb-pop .lst label span:nth-child(2)')].map(s=>s.textContent));ok(`1. grouped items show their names (${names.join(', ')})`,names.length>2&&names.every(Boolean));
  await key('Space');await key('Enter',1200);const post=await nLines('3607');ok(`1. All + Return on 3607 adds every item and group (${pre}→${post})`,post>pre+5&&await ev(()=>GroveBB.LN().A['3607'].some(r=>r.k==='group'&&r.d==='Trucks')));
  await shot(`1-3607-${sz}`);

  // labor account: Who? then the phase list
  const emptyLab=await ev(()=>{const L=GroveBB.LN().A;const C=GroveBB.chart();for(const c in C)for(const a in C[c].acc){const ac=C[c].acc[a];if(GroveBB.isLabor(ac)&&ac.labor==='crew'&&!(L[a]||[]).length&&!C[c].hide)return a}});
  for(const r of [1,2]){await toAcct(emptyLab);const before=await nLines(emptyLab);
    await clickPlus();let a=await A();ok(`1L.${r} + on a labor account opens Who? with the cursor in it (${emptyLab})`,a.k==='bbpq');
    await page.keyboard.type(r===1?'Jo Smith':'Ana Ruiz');await W(500);a=await key('ArrowDown');ok(`1L.${r} ↓ into the list`,a.tag==='BUTTON');a=await key('Enter',800);ok(`1L.${r} Return picks; cursor on the phase list`,a.k==='bbadd.all');
    a=await key('ArrowDown');a=await key('Space');ok(`1L.${r} ↓ Space ticks a phase, cursor stays (${a.txt})`,a.k==='bbadd.0'&&a.chk);
    a=await key('ArrowDown');a=await key('Space');ok(`1L.${r} ↓ Space ticks the next`,a.k==='bbadd.1'&&a.chk);
    a=await key('Enter',1200);ok(`1L.${r} Return adds the person and two phases (${before}→${await nLines(emptyLab)})`,(await nLines(emptyLab))===before+3)}

  // ================= 2. the line panel
  const acct2=await ev(()=>{const L=GroveBB.LN().A;let best=null;for(const a in L){const n=L[a].filter(r=>r.k==='line').length;if(n>=3&&!L[a].some(r=>r.k==='person')){best=a;break}}return best});console.log('panel account',acct2);
  for(const round of [1,2,3]){
    if(round===3){await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await W(4000);await openBudget()}
    await toAcct(acct2);
    // click a cell first (she is in the table), then the line's ⋯
    await page.locator('.bb-t [data-k$=".d"]').nth(1).click();await W(300);const cell0=await ev(()=>document.activeElement.dataset.k);
    await page.locator('.bb-t tbody tr').filter({has:page.locator(`[data-k="${cell0}"]`)}).locator('button.bb-more[aria-label="More"]').click();await W(700);
    let a=await A();ok(`2.${round} ⋯ opens the panel with the cursor in it (${a.sec||a.aria})`,a.inDr);
    const title=()=>ev(()=>document.querySelector('.bb-drawer h4').textContent);const t0=await title();
    // walk ↓ from the top through Money to the next headers
    await ev(()=>document.querySelector('.bb-drawer [data-sec]').focus());a=await A();
    const isOpen=s=>ev(s=>document.querySelector(`.bb-drawer [data-sec="${s}"]`).getAttribute('aria-expanded')==='true',s);
    if(!await isOpen('money')){a=await key('ArrowRight',600)}ok(`2.${round} → opens Money`,await isOpen('money'));
    const path=[];for(let i=0;i<8;i++){a=await key('ArrowDown',250);path.push(a.sec||a.aria||a.k);if(a.sec==='tags')break}
    ok(`2.${round} ↓ goes field to field through Money and on to the Tags header (${path.join(' › ')})`,path[path.length-1]==='tags'&&path.includes('Fringes')&&path.every(Boolean));
    a=await key('ArrowRight',600);ok(`2.${round} → on Tags opens it, cursor stays on the header`,await isOpen('tags')&&a.sec==='tags');
    a=await key('ArrowDown');ok(`2.${round} ↓ into the first tag (${a.aria})`,a.type==='checkbox'&&a.inDr);const tg0=a.aria;const was=a.chk;
    a=await key('Space',700);ok(`2.${round} Space ticks the tag; panel stays open, cursor stays on it`,a.inDr&&a.aria===tg0&&a.chk!==was);
    a=await key('Space',700);ok(`2.${round} Space again unticks`,a.inDr&&a.aria===tg0&&a.chk===was);
    const tags=[];for(let i=0;i<12;i++){a=await key('ArrowDown',200);tags.push(a.aria||a.sec);if(a.sec)break}
    ok(`2.${round} ↓ goes tag to tag, New tag, the location tags, on to More (${tags.join(' › ')})`,tags.includes('New tag')&&tags[tags.length-1]==='more'&&!tags.some(x=>/^Color/.test(x||'')));
    a=await key('ArrowUp');a=await key('ArrowLeft',600);ok(`2.${round} ← on a tag closes Tags, cursor on its header`,a.sec==='tags'&&!await isOpen('tags'));
    a=await key('Enter',600);ok(`2.${round} Return on the header opens it`,await isOpen('tags')&&a.sec==='tags');
    a=await key('ArrowLeft',600);ok(`2.${round} ← on the header closes it`,!await isOpen('tags')&&a.sec==='tags');
    a=await key('ArrowDown');a=await key('ArrowRight',600);ok(`2.${round} ↓ More, → opens it`,a.sec==='more'&&await isOpen('more'));
    // Tab through every control in order, no skipping, no early loop
    await ev(()=>document.querySelector('.bb-drawer [data-sec="tags"]').click());await W(600);await ev(()=>document.querySelector('.bb-drawer button[aria-label="Close"]').focus());
    const want=await ev(()=>[...document.querySelectorAll('.bb-drawer button,.bb-drawer select,.bb-drawer input,.bb-drawer textarea,.bb-drawer [tabindex]')].filter(x=>x.tabIndex>=0&&!x.disabled&&x.checkVisibility()).map(x=>x.dataset.sec||x.getAttribute('aria-label')||x.textContent.trim()));
    const got=[];for(let i=0;i<want.length;i++){a=await key('Tab',150);got.push(a.sec||a.aria||a.txt)}
    ok(`2.${round} Tab visits all ${want.length} controls in order, then wraps (${got.slice(0,6).join(' › ')}…)`,JSON.stringify(got)===JSON.stringify(want.slice(1).concat(want[0])));
    // click a tag with the mouse: the panel stays, the cursor stays, ↓ works from there
    await page.locator('.bb-drawer label',{hasText:'In-kind'}).locator('input').click();await W(700);a=await A();ok(`2.${round} clicking a tag keeps the panel open and the cursor on it`,a.inDr&&a.aria==='In-kind');
    await page.locator('.bb-drawer label',{hasText:'In-kind'}).locator('input').click();await W(700);
    a=await key('ArrowDown');ok(`2.${round} ↓ after a click`,a.aria==='New tag');
    // [ ] from a checkbox and from a text box
    await ev(()=>{const x=document.querySelector('.bb-drawer input[aria-label="Deferred"]');x.focus()});a=await key(']',900);const t1=await title();
    ok(`2.${round} ] from a tag box: next line (${t0} → ${t1}), cursor still on Deferred`,t1!==t0&&a.aria==='Deferred'&&a.inDr);
    await ev(()=>document.querySelector('.bb-drawer input[aria-label="New tag"]').focus());a=await key('[',900);
    ok(`2.${round} [ from the New tag box: back (${await title()}), cursor still in New tag`,(await title())===t0&&a.aria==='New tag');
    ok(`2.${round} New tag box didn't get a [ typed in`,await ev(()=>document.activeElement.value===''));
    await ev(()=>document.querySelector('.bb-drawer [data-sec="money"]').click());await W(600);await ev(()=>document.querySelector('.bb-drawer select[aria-label="Fringes"]').focus());a=await key(']',900);
    ok(`2.${round} ] from a select: next line, cursor on its Fringes`,(await title())!==t0&&a.aria==='Fringes');await key('[',900);
    // scrolling with Tags open at her size
    await ev(()=>document.querySelector('.bb-drawer [data-sec="tags"]').click());await W(600);
    const sc=await ev(()=>{const d=document.querySelector('.bb-drawer');return [d.scrollHeight,d.clientHeight]});
    if(sc[0]>sc[1]){const bx=await page.locator('.bb-drawer').boundingBox();await page.mouse.move(bx.x+bx.width/2,bx.y+300);await page.mouse.wheel(0,400);await W(400);ok(`2.${round} the panel scrolls when Tags is taller than the window (${sc})`,await ev(()=>document.querySelector('.bb-drawer').scrollTop>0))}
    else console.log('  panel fits, no scroll needed',sc);
    if(round===1)await shot(`2-panel-${sz}`);
    a=await key('Escape',700);ok(`2.${round} Esc closes the panel and goes back to the line's cell`,!await ev(()=>!!document.querySelector('.bb-drawer'))&&a.inT&&a.k.split('.')[0]===cell0.split('.')[0]);
    if(round===1){await leave();await openBudget()}}

  // ================= 3. Globals | Fringes
  for(const round of [1,2,3]){
    if(round===3){await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await W(4000);await openBudget()}
    await toAcct('2506');await page.locator('.bb-t [data-k$=".r"]').first().click();await W(300);const cell=await ev(()=>document.activeElement.dataset.k);
    if(await ev(()=>!!document.querySelector('.bb-side')))await page.locator('.bb-bar button',{hasText:'Globals | Fringes'}).click(),await W(600);
    await page.locator('.bb-bar button',{hasText:'Globals | Fringes'}).click();await W(900);let a=await A();ok(`3.${round} the button opens the panel, cursor in Search`,a.k==='bbps');
    const shut=async g=>{await ev(g=>{const d=document.querySelector(`.bb-side summary[data-k="gs.${g}"]`).parentElement;if(d.open)d.open=false},g);await W(500)};await shut('Cast');await shut('Crew');
    await page.locator('.bb-side input[data-k="g.DEVW"]').click();await W(300);a=await A();ok(`3.${round} click into DEVW`,a.k==='g.DEVW');
    await page.keyboard.type('4');await W(900);a=await A();ok(`3.${round} typing in a global keeps the cursor there after the redraw`,a.k==='g.DEVW'&&await ev(()=>document.activeElement.value==='4'));
    await page.keyboard.press('Backspace');await W(800);
    a=await key('ArrowDown');ok(`3.${round} ↓ from the last field goes onto the Cast header`,a.k==='gs.Cast');
    a=await key('ArrowRight',800);ok(`3.${round} → opens Cast, cursor stays on the header`,a.k==='gs.Cast'&&await ev(()=>document.querySelector('.bb-side summary[data-k="gs.Cast"]').parentElement.open));
    a=await key('ArrowDown');ok(`3.${round} ↓ into Cast's first row (${a.k})`,/^g[c]?\./.test(a.k)&&a.inSide);const r1=a.k;
    a=await key('ArrowDown');ok(`3.${round} ↓ next Cast row (${a.k})`,a.k!==r1&&a.inSide);
    a=await key('ArrowUp');a=await key('ArrowUp');ok(`3.${round} ↑↑ back onto the Cast header`,a.k==='gs.Cast');
    a=await key('ArrowLeft',800);ok(`3.${round} ← closes Cast`,a.k==='gs.Cast'&&!await ev(()=>document.querySelector('.bb-side summary[data-k="gs.Cast"]').parentElement.open));
    a=await key('ArrowDown');ok(`3.${round} ↓ to Crew`,a.k==='gs.Crew');a=await key('Enter',800);ok(`3.${round} Return opens Crew`,a.k==='gs.Crew'&&await ev(()=>document.querySelector('.bb-side summary[data-k="gs.Crew"]').parentElement.open));
    a=await key('ArrowDown');ok(`3.${round} ↓ into Crew`,a.inSide&&a.k!=='gs.Crew');
    // ← on a code (read-only) closes its group
    await ev(()=>document.querySelector('.bb-side summary[data-k="gs.Crew"]').parentElement.querySelector('td.cd').focus());a=await key('ArrowLeft',800);ok(`3.${round} ← on a code closes its group and goes to the header`,a.k==='gs.Crew'&&!await ev(()=>document.querySelector('.bb-side summary[data-k="gs.Crew"]').parentElement.open));
    // Tab reaches headers and the tabs; ⇧Tab goes back up
    const tabs=[];for(let i=0;i<12;i++){a=await key('Tab',150);tabs.push(a.k);if(/^pt\./.test(a.k))break}ok(`3.${round} Tab moves on through the headers and wraps to the tabs (${tabs.join(' › ')})`,tabs.some(x=>/^gs\./.test(x))&&/^pt\./.test(tabs[tabs.length-1]));
    await ev(()=>document.querySelector('.bb-side [data-k="pt.Globals"]').focus());a=await key('Shift+Tab',200);ok(`3.${round} ⇧Tab from the first tab wraps to the bottom`,a.inSide&&!/^pt\./.test(a.k));
    await ev(()=>document.querySelector('.bb-side [data-k="pt.Globals"]').focus());a=await key('ArrowRight',800);ok(`3.${round} → on the tabs switches to Fringes`,a.k==='pt.Fringes'&&await ev(()=>GroveBB.ptab_==='Fringes'));
    a=await key('ArrowDown');ok(`3.${round} ↓ from the tabs on Fringes into the panel (${a.k})`,a.inSide&&!/^pt\./.test(a.k));
    const fr=[];for(let i=0;i<4;i++){a=await key('ArrowDown',200);fr.push(a.k)}ok(`3.${round} ↓ moves through Fringes (${fr.join(' › ')})`,fr.every(Boolean)&&new Set(fr).size>=3);
    if(round===1)await shot(`3-fringes-${sz}`);
    await ev(()=>document.querySelector('.bb-side [data-k="pt.Fringes"]').focus());a=await key('ArrowLeft',800);ok(`3.${round} ← switches back to Globals`,a.k==='pt.Globals'&&await ev(()=>GroveBB.ptab_==='Globals'));
    await page.locator('.bb-side input[data-k="g.PREP"]').click();await W(300);a=await key('Escape',600);ok(`3.${round} Esc goes back to the cell she came from (${cell})`,a.k===cell);
    if(round===1){await shot(`3-globals-${sz}`);await leave();await openBudget()}}
}
