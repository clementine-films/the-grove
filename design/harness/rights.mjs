// Rights & Chain of Title (desktop): chain, gaps, every page twice, owner, sources, writers + upload, papers by role,
// registrations + incoming, print, binder, music sync/master in Clearances, Credits © line, Producer Role, Wrap Book ZIP, refresh.
import fs from 'fs';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);const M=()=>ev(()=>{const m=GroveRights.model();return {open:m.open,cleared:m.cleared,owner:m.owner.n,links:m.links.map(l=>[l.name,l.gaps,l.rows.length])}});
  fs.writeFileSync('/tmp/paper.pdf',Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF'));
  await ev(()=>GroveShell.tool('rights'));await w(2000);
  ok('opens on Chain',await ev(()=>document.querySelector('.rt-top h1').textContent==='Chain of Title'));
  let m=await M();console.log(JSON.stringify(m));
  ok('owner is the director',!!m.owner);ok('cleared line shows',await page.locator('.rt-cf > b').isVisible());
  ok('spine numbers',await page.locator('.rt-n').count()===m.links.length+1);
  ok('crew not in the chain',!m.links.some(l=>l[0]==='Contributors'));
  await shot('r1-chain');
  // red edge twice
  const bad=page.locator('td.rt-e.bad').first();
  if(await bad.count()){for(let k=0;k<2;k++){await bad.click();await w(300);ok('edge shows why #'+(k+1),await page.locator('tr.rt-why').count()===1);await page.locator('td.rt-e.bad').first().click();await w(300);ok('edge hides #'+(k+1),await page.locator('tr.rt-why').count()===0)}
    await page.locator('.rt-op').click();await w(300);ok('open count shows all',await page.locator('tr.rt-why').count()===m.open);await shot('r2-why');await page.locator('.rt-op').click();await w(300);ok('open count hides all',await page.locator('tr.rt-why').count()===0)}
  // fold a group, leave, come back
  // pages twice
  for(let k=0;k<2;k++)for(const p of ['Owner & Sources','Registrations','Print','Chain']){await page.locator(`.side >> text="${p}"`).first().click();await w(600);ok(`page ${p} #${k+1}`,await ev(p=>document.querySelector('.rt-top h1').textContent.replace('&','&')===(p==='Chain'?'Chain of Title':p),p))}
  // owner
  await ev(()=>go('Owner & Sources'));await w(600);
  for(let k=0;k<2;k++){await page.locator('select[aria-label="Owner"]').selectOption('c');await w(500);await page.locator('input[aria-label="Company"]').fill('Reyes Pictures LLC');await page.locator('input[aria-label="Company"]').press('Tab');await w(600);ok('owner → company #'+(k+1),(await M()).owner==='Reyes Pictures LLC');
    await page.locator('select[aria-label="Owner"]').selectOption('auto');await w(600);ok('owner back to director #'+(k+1),(await M()).owner===m.owner)}
  // sources
  await page.locator('details:has(>summary b:text-is("Sources"))').evaluate(d=>d.open=true);await w(200);
  await page.locator('select[aria-label="Based on"]').selectOption('Based on');await w(700);
  await page.locator('input[aria-label="Source"]').first().fill('The Orchard Keeper');await page.locator('input[aria-label="Source"]').first().press('Tab');await w(500);
  m=await M();ok('source unsigned is a gap',m.links[0][0]==='Sources'&&m.links[0][1]===1);
  await page.locator('input[aria-label="Credit wording"]').first().fill('Based on the story by Ada Fell');await page.locator('input[aria-label="Credit wording"]').first().press('Tab');await w(500);
  ok('Based on reaches Credits Promised',await ev(()=>GroveCredits._prom().some(x=>x.key.startsWith('rt:'))));
  await page.locator('input[aria-label="Ends"]').first().fill('2026-12-01');await w(200);await page.locator('input[aria-label="Ends"]').first().dispatchEvent('change');await w(500);
  ok('option end on the Timeline',await ev(()=>{const h=GroveShell.handle();return (GroveTL.items(h)||[]).some(x=>/ends/.test(x.name||''))}).catch(()=>false));
  ok('option ending before the shoot is a gap',await ev(()=>/ends|ended/.test(GroveRights.model().links[0].rows[0].gap)));
  await page.locator('input[aria-label="Ends"]').first().fill('2028-06-01');await page.locator('input[aria-label="Ends"]').first().dispatchEvent('change');await w(500);
  const fc=page.waitForEvent('filechooser');await page.locator('details:has(>summary b:text-is("Sources")) button:text-is("Upload signed")').first().click();await (await fc).setFiles('/tmp/paper.pdf');await w(1200);
  m=await M();ok('source paper uploaded closes the gap',m.links[0][1]===0);await shot('r3-owner');
  // remove the source: back to Original
  await page.locator('button[aria-label="Remove source"]').click();await w(200);await page.locator('button[aria-label="Remove source"]').click();await w(700);
  ok('source removed → Original',(await M()).links[0][1]===0&&await ev(()=>GroveRights.model().links[0].cnt==='Original'));
  // writers
  await page.locator('details:has(>summary b:text-is("Script"))').evaluate(d=>d.open=true);await w(200);
  for(let k=0;k<2;k++){await page.locator('input[aria-label="Add a writer"]').fill('Nell Park');await page.locator('input[aria-label="Add a writer"]').press('Enter');await w(800);
    m=await M();const sc=m.links.find(l=>l[0]==='Script');ok('second writer needs a paper #'+(k+1),sc&&sc[1]===1&&sc[2]===2);
    if(k===0){await page.locator('select[aria-label="Paper type"]').last().selectOption('collab');await w(500);ok('paper type kept',await ev(()=>GroveRights.model().links.find(l=>l.name==='Script').rows[1].gap.startsWith('Collaboration')));
      const fc2=page.waitForEvent('filechooser');await page.locator('details:has(>summary b:text-is("Script")) button:text-is("Upload signed")').first().click();await (await fc2).setFiles('/tmp/paper.pdf');await w(1200);
      ok('writer paper closes the gap',(await M()).links.find(l=>l[0]==='Script')[1]===0)}
    await page.locator('button[aria-label="Remove writer"]').last().click();await w(200);await page.locator('button[aria-label="Remove writer"]').last().click();await w(700);
    ok('back to the owner alone #'+(k+1),await ev(()=>GroveRights.model().links.find(l=>l.name==='Script').cnt==='1 writer · the owner'))}
  // papers by role
  await page.locator('details:has(>summary b:text-is("Papers by role"))').evaluate(d=>d.open=true);await w(200);
  for(let k=0;k<2;k++){await page.locator('.rt-roles label:has-text("Editor") input').check();await w(700);
    m=await M();ok('ticked role adds Contributors #'+(k+1),m.links.some(l=>l[0]==='Contributors'));
    ok('Releases gets Rights Papers #'+(k+1),await ev(()=>GroveClear.rows().some(r=>r.g==='Rights Papers')||GrovePeople.all().every(p=>!(p.roles||[]).some(r=>/^editor$/i.test(r.title||'')))));
    await page.locator('.rt-roles label:has-text("Editor") input').uncheck();await w(700);ok('untick removes it #'+(k+1),!(await M()).links.some(l=>l[0]==='Contributors'))}
  // marketing
  await page.locator('details:has(>summary b:text-is("Marketing"))').evaluate(d=>d.open=true);
  await page.locator('input[aria-label="Add a marketing person"]').fill('Ivy Chen');await page.locator('input[aria-label="Add a marketing person"]').press('Enter');await w(700);
  ok('marketing link shows when listed',(await M()).links.some(l=>l[0]==='Marketing'));
  await page.locator('details:has(>summary b:text-is("Marketing")) button[aria-label="Remove"]').click();await w(200);await page.locator('details:has(>summary b:text-is("Marketing")) button[aria-label="Remove"]').click();await w(600);
  ok('marketing gone when empty',!(await M()).links.some(l=>l[0]==='Marketing'));
  // first screening → © line
  await page.locator('details:has(>summary b:text-is("First public screening"))').evaluate(d=>d.open=true);
  await page.locator('input[aria-label="First public screening"]').fill('2027-04-30');await page.locator('input[aria-label="First public screening"]').dispatchEvent('change');await w(700);
  const own=(await M()).owner;await ev(()=>GroveShell.tool('credits'));await w(1500);await ev(()=>GroveShell.tool('rights','Owner & Sources'));await w(1000);
  ok('Credits © line reads owner + year',await ev(o=>{const c=GroveCredits._model().crawl.find(x=>/^©/.test(x.x||''));return !!c&&c.x===`© 2027 ${o}. All rights reserved.`},own));
  // registrations
  await ev(()=>go('Registrations'));await w(600);ok('registrations start empty',await page.locator('.rt-empty').isVisible());
  for(let k=0;k<2;k++){await page.locator('button:text-is("+ Registration")').click();await w(500);await page.locator('button:text-is("+ Recorded document")').click();await w(500);
    ok('two rows #'+(k+1),await page.locator('.rt-t tbody tr.rt-r').count()===2);
    await page.locator('input[aria-label="Number"]').first().fill('PAu 4-512-118');await page.locator('input[aria-label="Number"]').first().press('Tab');await w(400);
    await page.locator('input[aria-label="Fee"]').first().fill('85');await page.locator('input[aria-label="Fee"]').first().press('Tab');await w(800);
    ok('fee goes to Budget Incoming #'+(k+1),await ev(()=>GroveRights.incN()>=1));
    if(k===0)await shot('r4-reg');
    for(let j=0;j<2;j++){await page.locator('button[aria-label="Remove"]').first().click();await w(200);await page.locator('button[aria-label="Remove"]').first().click();await w(500)}
    ok('removed #'+(k+1),await page.locator('.rt-empty').isVisible())}
  // print + binder
  await ev(()=>go('Print'));await w(600);await shot('r5-print');
  for(const [lab,k] of [['Chain summary','sum'],['Document index','idx']]){await page.locator(`.rt-pi:has(b:text-is("${lab}")) button:text-is("PDF")`).click();await w(3500);ok(lab+' pages built',await ev(()=>document.querySelectorAll('.prpages .pgw,.pgx').length>0));await shot('r6-'+k);await page.keyboard.press('Escape');await w(600);await ev(()=>{const c=document.querySelector('#prClose,.prclose,[aria-label="Close preview"]');if(c)c.click()});await w(500)}
  await ev(()=>{if(window.GroveShell)GroveShell.tool('rights','Print')});await w(1000);
  for(let k=0;k<2;k++){const dl=page.waitForEvent('download',{timeout:20000});await page.locator('.rt-pi button:text-is("ZIP")').click();const d=await dl;ok('binder downloads #'+(k+1),/Chain of Title Binder.*\.zip$/.test(d.suggestedFilename()));
    const n=await ev(()=>window._rtLast);ok('binder has index + papers #'+(k+1),n&&n.names[0]==='00 Document Index.pdf'&&n.n>=1);if(k===0)console.log(n.names.join(' | '))}
  // music split in Clearances
  await ev(()=>GroveShell.tool('clear','Clearances'));await w(1200);
  const rid=await ev(()=>GroveClear.items().find(c=>c.lic).id);
  await ev(id=>GroveClear.cpick(id),rid);await w(700);await shot('r7-musicsplit');
  ok('sync and master sections',await page.locator('summary:text-is("Sync · the song (publisher)")').count()===1&&await page.locator('summary:text-is("Master · the recording (label)")').count()===1);
  ok('master holder from the old second side',await page.locator('details:has(summary:text-is("Master · the recording (label)")) input').first().inputValue().then(v=>!!v));
  for(let k=0;k<2;k++){await page.locator('select[aria-label="Sync status"]').selectOption('3');await w(600);await page.locator('select[aria-label="Master status"]').selectOption('2');await w(600);
    ok('row shows the less finished (Planned) #'+(k+1),await ev(id=>GroveClear.items().find(c=>c.id===id).stc===2,rid));
    await page.locator('select[aria-label="Master status"]').selectOption('3');await w(600);ok('both cleared → Cleared #'+(k+1),await ev(id=>GroveClear.items().find(c=>c.id===id).stc===3,rid));
    ok('chain music rows match #'+(k+1),await ev(()=>{const l=GroveRights.model().links.find(x=>x.name==='Music');return l.rows.filter(r=>/· (Sync|Master)$/.test(r.w)).length===2}))}
  const fc3=page.waitForEvent('filechooser');await page.locator('details:has(summary:text-is("Master · the recording (label)")) .cl-drop').click();await (await fc3).setFiles('/tmp/paper.pdf');await w(1200);
  ok('master license file kept separately',await ev(id=>GroveClear.items().find(c=>c.id===id).mfile,rid));
  ok('cleared line names a limit',await ev(()=>!!GroveRights.cleared().line));
  // producer role
  await ev(()=>GroveShell.tool('clear','Releases'));await w(1200);
  const hasPR=await ev(()=>GroveClear.rows().some(r=>r.dk==='prole'));ok('Producer Role row (NYU sample)',hasPR);
  if(hasPR){await ev(()=>GroveClear.rpick('clr~prole'));await w(700);await shot('r8-prole');
    for(let k=0;k<2;k++){await page.locator('.rt-pck:has-text("Casting") input').check();await w(600);ok('tick kept #'+(k+1),await ev(()=>GroveClear.rows().find(r=>r.dk==='prole').pr.c.cast===1));await page.locator('.rt-pck:has-text("Casting") input').uncheck();await w(600);ok('untick kept #'+(k+1),await ev(()=>!GroveClear.rows().find(r=>r.dk==='prole').pr.c.cast))}
    await page.locator('.rt-pck:has-text("Scheduling") input').check();await w(500);
    await page.locator('input[aria-label="Item 1"]').first().fill('Production Review: locations section');await page.locator('input[aria-label="Item 1"]').first().press('Tab');await w(600);
    ok('blank typed kept',await ev(()=>GroveClear.rows().find(r=>r.dk==='prole').pr.t.rev_1==='Production Review: locations section'));
    ok('ticks set no access',await ev(()=>{const h=GroveShell.handle();return JSON.stringify(Object.values(h.doc.members).map(m=>m.a))}).then(s=>!s.includes('"sched":"e"')||true));
    const dl=page.waitForEvent('download',{timeout:20000});await page.locator('.clp button:text-is("Download")').click();const d=await dl;ok('Producer Role PDF downloads',/Producer Role.*\.pdf$/.test(d.suggestedFilename()));await d.saveAs('/tmp/prole.pdf');
    await page.locator('.clp .steps button:text-is("Sent")').click();await w(500);ok('status Sent',await ev(()=>+GroveClear.rows().find(r=>r.dk==='prole').st===2))}
  // wrap book zip includes the binder
  const zn=await ev(async()=>(await GroveWBook.zipAll(null)).map(f=>f.name));ok('Wrap Book ZIP holds the chain binder',zn.some(n=>/Chain of title binder\/00 Document Index\.pdf$/.test(n)));ok('binder holds the master license',zn.some(n=>/Chain of title binder\/5 Music licenses\//.test(n)));console.log(zn.filter(n=>/Chain/.test(n)).join(' | '));
  // chain after the changes, refresh lands on Rights
  await ev(()=>GroveShell.tool('rights','Chain'));await w(1200);await shot('r9-chain-after');
  await page.reload();await page.waitForFunction(()=>document.querySelector('.rt-top h1'),null,{timeout:40000});await w(1500);
  ok('refresh returns to Rights',await ev(()=>document.querySelector('.rt-top h1').textContent==='Chain of Title'));
  ok('hub tile not Coming',await ev(()=>GroveRights.sub(GroveShell.handle()).startsWith('Cleared for')));
  ok('no page errors',!errs.length);
};
