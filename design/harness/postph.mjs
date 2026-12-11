// Post Schedule on a phone (W=390 HH=844): page tabs, timeline scroll, panel below, notes, pickups. Each twice; refresh.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw x;await w(500)}}await w(450)};
  await ev(()=>GroveShell.tool('postsch'));await w(2000);
  ok('page tabs show',await ev(()=>getComputedStyle(document.querySelector('.ps-ptabs')).display!=='none'));
  for(const p of ['Hand-off','Hand-off','Cuts','Cuts','Finishing','Finishing','Print','Timeline','Timeline']){await click(`.ps-ptabs button:text-is("${p}")`);ok('tab '+p,await ev(p=>page===p,p))}
  ok('page fits the width',await ev(()=>document.querySelector('.ps').scrollWidth<=document.querySelector('#main').clientWidth+2));
  await shot('80-ph-timeline');
  await click('.ps-gr:has-text("Assembly")');ok('panel opens below',await ev(()=>!!document.querySelector('.ps-pn')));await shot('81-ph-panel');
  await click('.ps-pn .ps-x[aria-label="Close"]');ok('panel closes',await ev(()=>!document.querySelector('.ps-pn')));
  await click('.ps-ptabs button:text-is("Cuts")');await page.locator('#psTc').fill('1:10');await page.locator('#psNt').fill('Phone note');await click('.ps-nadd button:text-is("Add")');
  ok('note from a phone',await ev(()=>GroveBoard.handle().all('pcut').some(r=>(r.d.notes||[]).some(n=>n.t==='Phone note'&&n.tc===70))));
  await shot('82-ph-cuts');
  await click('.ps-ptabs button:text-is("Finishing")');ok('finishing scrolls sideways inside its tables',await ev(()=>document.querySelector('.ps').scrollWidth<=document.querySelector('#main').clientWidth+2));
  await shot('83-ph-finishing');
  await click('.ps-ptabs button:text-is("Hand-off")');await shot('84-ph-handoff');
  await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool()==='postsch'&&document.querySelector('.ps'),null,{timeout:40000});await w(2000);ok('refresh keeps Hand-off',await ev(()=>page==='Hand-off'));
  console.log('PAGE ERRORS:',errs.length?errs.slice(0,8).join('\n'):'none')};
