// Split views: Storyboard | Shot List · Shot List | Script · Shooting Order | Call Sheets (each control twice, refresh)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const click=async(sel,n,o)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click(Object.assign({timeout:4000},o||{}));break}catch(x){if(k===2)throw x;await w(500)}}await w(400)};
  const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()&&document.querySelector('#main h1, #main .spl'),null,{timeout:40000});await w(3000)};
  const SP=()=>ev(()=>GroveSplit.state());
  const dnd=async(src,dst,near)=>{await page.locator(near||dst).first().scrollIntoViewIfNeeded().catch(()=>{});await page.locator(src).scrollIntoViewIfNeeded();const s=await page.locator(src).boundingBox();
    await page.mouse.move(s.x+s.width/2,s.y+s.height/3);await page.mouse.down();await page.mouse.move(s.x+s.width/2+12,s.y+s.height/3+12,{steps:6});await w(300);
    const t=await page.locator(dst).boundingBox();await page.mouse.move(t.x+Math.min(60,t.width/2),t.y+t.height/2,{steps:12});await w(200);await page.mouse.up();await w(900)};
  // ================= Storyboard | Shot List
  await ev(()=>GroveShell.tool('sb','Storyboard'));await w(2500);
  await click('.sb-h1 .spl-b');ok('menu open',await ev(()=>/Storyboard \| Shot List/.test(document.querySelector('.spl-m').textContent)));
  await click('.sb-h1 .spl-b');ok('menu closed',await ev(()=>!document.querySelector('.spl-m')));
  await click('.sb-h1 .spl-b');await click('.spl-m button:text-is("Storyboard | Shot List")');await w(800);
  ok('split open',await ev(()=>document.querySelectorAll('.spl-p').length===2&&!!document.querySelector('.spl-p[data-pg="Storyboard"] .sb-card')&&!!document.querySelector('.spl-p[data-pg="Shot List"] .sqt')));
  ok('split cards have pictures',await ev(()=>[...document.querySelectorAll('.spl-p .sb-card img')].some(i=>i.src)));
  await shot('30-split-sb');
  // a panel picks its shot on the other side; the shot picks its panels
  await click('.spl-p[data-pg="Storyboard"] .sb-card[data-pid="sbs6_1"] .sb-open');ok('panel 6-1 marks 6A',await ev(()=>!!document.querySelector('.spl-p[data-pg="Shot List"] tr[data-cm="shot:smp6A"].spl-hl')));
  await click('.spl-p[data-pg="Shot List"] tr[data-cm="shot:smp6C"] td',1);ok('6C marks 6-2 and 6-4',await ev(()=>document.querySelectorAll('.spl-p[data-pg="Storyboard"] .sb-card.hl').length===2));
  ok('working side is the Sequencer',await ev(()=>GroveBoard.tool()==='seq'&&page==='Shot List'));
  await click('.spl-p[data-pg="Storyboard"] .sb-wrap',0,{position:{x:5,y:5}}).catch(()=>{});await page.mouse.click(10,10);
  await page.locator('.spl-p[data-pg="Storyboard"]').click({position:{x:30,y:600}}).catch(()=>{});await w(500);
  ok('empty click clears',await ev(()=>!document.querySelector('.spl .sb-card.hl,.spl tr.spl-hl')));
  ok('working side back to the Storyboard',await ev(()=>GroveBoard.tool()==='sb'));
  // drag a panel onto Sc 7's drop row: a new shot; then another panel onto that shot
  const before=await ev(()=>Object.keys(SEQ.shots).length);
  await dnd('.spl-p[data-pg="Storyboard"] .sb-card[data-pid="sbs7_2"] .sb-pic','.spl-p[data-pg="Shot List"] tr.sbdrop[data-sc="7"]','.spl-p[data-pg="Shot List"] tr.sqsc:has-text("Sc 8")');
  const s7=await ev(()=>{const x=Object.values(SEQ.shots).find(s=>(s.bd||[]).includes('sbs7_2'));return x&&x.id});
  ok('dropped panel made a shot',!!s7&&await ev(n=>Object.keys(SEQ.shots).length===n+1,before));
  await dnd('.spl-p[data-pg="Storyboard"] .sb-card[data-pid="sbs7_3"] .sb-pic',`.spl-p[data-pg="Shot List"] tr[data-cm="shot:${s7}"]`);

  ok('dropped on a shot = its boards',await ev(id=>SEQ.shots[id].bd.join()==='sbs7_2,sbs7_3',s7));
  ok('drop rows hidden when not dragging',await ev(()=>getComputedStyle(document.querySelector('tr.sbdrop')).display==='none'));
  // swap twice, divider keyboard, close a side
  await click('.spl-p[data-side="a"] button[title="Swap sides"]');ok('swapped',(await SP()).a==='Shot List');
  await click('.spl-p[data-side="a"] button[title="Swap sides"]');ok('swapped back',(await SP()).a==='Storyboard');
  await page.locator('.spl-d').focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowLeft');ok('divider moved',(await SP()).w<0.5);
  // double-click opens the panel full page (no split); back returns to the split
  await page.locator('.spl-p[data-pg="Storyboard"] .sb-card[data-pid="sbs7_1"] .sb-open').dblclick();await w(1500);
  ok('panel page, no split',await ev(()=>!!document.querySelector('.sbe')&&!document.querySelector('.spl')));
  await click('button:text-is("← Back to Storyboard")');await w(800);ok('split back after the panel',await ev(()=>!!document.querySelector('.spl')));
  await reload();ok('refresh keeps the split',await ev(()=>!!document.querySelector('.spl-p[data-pg="Storyboard"]')&&!!document.querySelector('.spl-p[data-pg="Shot List"]')));
  // leave the tool and come back on the Storyboard page
  await ev(()=>GroveShell.tool('sched'));await w(1200);await ev(()=>GroveShell.tool('sb','Storyboard'));await w(1500);ok('split again on return',await ev(()=>!!document.querySelector('.spl')));
  await click('.spl-p[data-side="b"] button[title="Close this side"]');ok('closed the Shot List side',await ev(()=>!document.querySelector('.spl')&&page==='Storyboard'));
  // ================= Shot List | Script
  await ev(()=>GroveShell.tool('seq','Shot List'));await w(1500);
  await click('.ph1 .spl-b');ok('Shot List pairs',await ev(()=>{const t=document.querySelector('.spl-m').textContent;return /Storyboard \| Shot List/.test(t)&&/Shot List \| Script/.test(t)&&/Shot List \| Lighting Plan/.test(t)&&/Shooting Order \| Shot List/.test(t)}));
  await click('.spl-m button:text-is("Shot List | Script")');await w(800);ok('script side',await ev(()=>!!document.querySelector('.spl-p[data-pg="Script"] .lnd')));
  await click('.spl-p[data-pg="Shot List"] tr[data-cm="shot:smp14A"] td',1);await w(600);
  ok('script follows the shot (Sc 14)',await ev(()=>document.querySelector('.spl-p[data-pg="Script"] .spl-sbar select').value==='14'));
  const L0=await ev(()=>(SEQ.shots.smp14A.ln||[]).length);
  await click('.spl-p[data-pg="Script"] .lnt[data-ln="3"]');await w(400);await click('.spl-p[data-pg="Script"] button:text-is("Link selected lines")');await w(600);
  ok('linked a line from the Script side',await ev(n=>(SEQ.shots.smp14A.ln||[]).length>=n&&(SEQ.shots.smp14A.ln||[]).some(r=>r.a<=3&&r.b>=3),L0));
  await click('.spl-p[data-pg="Script"] .lnt[data-ln="5"]');await click('.spl-p[data-pg="Script"] button:text-is("Link selected lines")');
  ok('linked again',await ev(()=>(SEQ.shots.smp14A.ln||[]).some(r=>r.a<=5&&r.b>=5)));
  const br=await ev(()=>{const b=[...document.querySelectorAll('.spl-p[data-pg="Script"] .lnb')].find(x=>!x.classList.contains('on'));return b?b.getAttribute('onclick').match(/'([^']+)'/)[1]:null});
  if(br){await page.locator(`.spl-p[data-pg="Script"] .lnb[onclick*="${br}"]`).first().click();await w(500);ok('bracket picks its shot',await ev(i=>seqSel===i&&!!document.querySelector(`.spl-p[data-pg="Shot List"] tr[data-cm="shot:${i}"].spl-hl`),br))}
  await page.locator('.spl-p[data-pg="Script"] .spl-sbar select').selectOption('6');await w(600);ok('scene picker',await ev(()=>document.querySelector('.spl-p[data-pg="Script"] .spl-sbar select').value==='6'));
  await shot('31-split-script');
  await click('.spl-p[data-side="b"] .spl-tabs button:text-is("Lighting Plan")');ok('side switched to Lighting Plan',(await SP()).b==='Lighting Plan');
  await click('.spl-p[data-side="b"] .spl-tabs button:text-is("Script")');ok('and back to Script',(await SP()).b==='Script');
  await click('.spl-p[data-side="b"] button[title="Close this side"]');
  // ================= Shooting Order | Call Sheets
  await ev(()=>{page='Day Shooting Order';render()});await w(1200);
  await click('.ph1 .spl-b');ok('Shooting Order pairs',await ev(()=>/Shooting Order \| Call Sheets/.test(document.querySelector('.spl-m').textContent)));
  await click('.spl-m button:text-is("Shooting Order | Call Sheets")');await w(1500);
  ok('call sheet side',await ev(()=>!!document.querySelector('.spl-p[data-pg="Days"] .cs-top h1')));
  const dayOf=()=>ev(()=>({s:seqDay,c:+(document.querySelector('.spl-p[data-pg="Days"] .cs-top h1').textContent.match(/Day (\d+)/)||[])[1]}));
  await page.locator('.spl-p[data-pg="Day Shooting Order"] select.btn').first().selectOption('4');await w(1200);let d=await dayOf();ok(`call sheet follows the day (${d.s}/${d.c})`,d.s===4&&d.c===4);
  await page.locator('.spl-p[data-pg="Day Shooting Order"] select.btn').first().selectOption('2');await w(1200);d=await dayOf();ok(`and again (${d.s}/${d.c})`,d.s===2&&d.c===2);
  await page.locator('.spl-p[data-pg="Days"] .cs-top').click();await w(600);ok('working side is Call Sheets',await ev(()=>GroveBoard.tool()==='call'&&page==='Days'));
  await shot('32-split-call');
  await reload();ok('refresh keeps it',await ev(()=>!!document.querySelector('.spl-p[data-pg="Days"]')&&!!document.querySelector('.spl-p[data-pg="Day Shooting Order"]')));
  await click('.spl-p[data-side="b"] button[title="Close this side"]');ok('closed',await ev(()=>!document.querySelector('.spl')));
  // the three earlier pairs still open
  await ev(()=>GroveShell.tool('seq','Shot List'));await w(1200);await click('.ph1 .spl-b');await click('.spl-m button:text-is("Shot List | Lighting Plan")');await w(800);
  ok('Shot List | Lighting Plan still works',await ev(()=>!!document.querySelector('.spl-p[data-pg="Lighting Plan"]')));
  await click('.spl-p[data-side="b"] button[title="Close this side"]');
  console.log('PAGE ERRORS:',errs.length?errs.slice(0,8).join('\n'):'none');
};
