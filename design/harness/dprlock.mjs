// 1.1 DPR: approving keeps the report as approved; today's changes start a revision
export default async function(page,ok,shot,errs){
  const W=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const rec=d=>ev(d=>{const r=GroveShell.handle().get('dpr~'+d);return r&&r.d?JSON.parse(JSON.stringify(r.d)):null},d);
  await page.getByText('Physical Production',{exact:true}).first().click();await W(1500);const tb=page.locator('button.tb:has-text("DPRs")');if(await tb.isVisible())await tb.click();else await page.getByText('DPRs',{exact:true}).last().click();await W(4000);
  // Dec 24: Approved is the two signatures; a stand-in signature is offered to every box
  const stub=()=>ev(()=>{GroveSign.open2=(r,cur)=>cur?null:{img:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='}});
  const signAll=async()=>{await stub();await ev(()=>render());await W(600);for(const r of ['Director','Producer'])if(await page.$(`[data-k="sig:${r}"]`)){await page.click(`[data-k="sig:${r}"]`);await W(900)}};
  // Day 1 from the rail
  await page.click('.dp-rail button:has-text("Day 1")');await W(2500);
  const h1=await page.textContent('.dp-top h1');ok('Day 1 page open',/DPR · Day 1/.test(h1));
  const crew=await ev(()=>[...document.querySelectorAll('.dq-cell[data-s="crew"] tbody tr')].map(r=>r.children[3]&&r.children[3].textContent.trim()).filter(Boolean));
  ok('crew listed',crew.length>0);const who=crew[0];
  const back=async()=>{if(!(await page.$('#dqPage .dq-cell[data-s="appr"]'))){await page.click('.dp-tabs button:has-text("Back")');await W(1500)}};const front=async()=>{await page.click('.dp-tabs button:has-text("Front")');await W(1500)};
  await back();
  let n0=0;if(await page.$('[data-k="dprevise"]')){await page.click('[data-k="dprevise"]');await W(2000);const o0=await rec(1);n0=(o0.revs||[]).length;await back();ok('approved before: Start Rev keeps the copy it was approved with',!o0.appr&&n0===1)}
  await signAll();await W(1000);let o=await rec(1);ok('approved and kept',!!o.appr&&!!o.frz&&o.frz.front.length>0);
  ok('bar: approved, kept',/Approved .*Kept as approved/.test(await page.textContent('[data-k="dprev"]')));
  ok('rail says Approved',/Approved/.test(await page.textContent('.dp-rail button.on')));
  await shot('d1-approved');
  // a teammate renames that crew member in People
  const pid=await ev(w=>{const h=GroveShell.handle();const r=(h.all('pp')||[]).find(x=>x.d&&x.d.name===w);if(!r)return null;h.put(r.id,{ar:r.ar,w:r.w,d:Object.assign({},r.d,{name:w+' Renamed'})});return r.id},who);
  ok('renamed in People',!!pid);await W(2500);
  await page.click('.dp-rail button:has-text("Day 2")');await W(1500);await page.click('.dp-rail button:has-text("Day 1")');await W(2500);await front();
  let names=await ev(()=>[...document.querySelectorAll('.dq-cell[data-s="crew"] tbody tr')].map(r=>r.children[3]&&r.children[3].textContent.trim()));
  ok('approved DPR keeps the old name',names.includes(who)&&!names.some(n=>/Renamed/.test(n||'')));
  ok('bar says today would change it',/would change/.test(await page.textContent('[data-k="dprev"]')));
  await shot('d2-drift');
  // refresh
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await W(5000);
  await ev(()=>GroveShell.tool('dpr'));await W(3500);await page.click('.dp-rail button:has-text("Day 1")');await W(2500);await front();
  names=await ev(()=>[...document.querySelectorAll('.dq-cell[data-s="crew"] tbody tr')].map(r=>r.children[3]&&r.children[3].textContent.trim()));ok('after refresh: still the approved copy',names.includes(who));
  // Start Rev 2 (keyboard: Tab to it, Return)
  await page.focus('[data-k="dprevise"]');await page.keyboard.press('Enter');await W(2500);o=await rec(1);
  ok('Rev 1 kept with its copy',o.revs&&o.revs.length===n0+1&&o.revs[n0].frz&&!o.appr&&!o.frz);
  names=await ev(()=>[...document.querySelectorAll('.dq-cell[data-s="crew"] tbody tr')].map(r=>r.children[3]&&(r.children[3].querySelector('input')?r.children[3].querySelector('input').value:r.children[3].textContent.trim())));
  ok('live report shows the new name',names.some(n=>/Renamed/.test(n||'')));
  ok('bar: Rev 2 + earlier revisions',/Rev 2/.test(await page.textContent('[data-k="dprev"]'))&&!!(await page.$('[data-k="dprevs"]')));
  // print Rev 1: the approved copy
  await ev(()=>{window.print=()=>{window.__printed=(document.getElementById('prbody')||{}).innerText||''}});
  await page.selectOption('[data-k="dprevs"]','1');await W(4000);const pt=await ev(()=>window.__printed||'');ok('Rev 1 prints the approved names',pt.includes(who)&&!/Renamed/.test(pt));
  await back();
  // approve again, unapprove (second time round = revision 3 kept)
  await signAll();await W(1000);o=await rec(1);ok('approved again',!!o.appr&&!!o.frz);if(!o.appr)console.log(await ev(()=>JSON.stringify({b:[...document.querySelectorAll('.dq-sn')].map(x=>x.dataset.k+x.textContent),d:(document.querySelector('.gk-ask')||{}).innerText,s:JSON.stringify(Object.keys((GroveShell.handle().get('dpr~1').d.sig)||{}))})));
  await page.click('[data-k="dprevise"]');await W(2000);o=await rec(1);ok('a new revision keeps it as Rev 2',o.revs.length===n0+2&&!o.appr);
  await shot('d3-rev');
  ok('no page errors',!errs.length);if(errs.length)console.log(errs.slice(0,4).join('\n'));
}
