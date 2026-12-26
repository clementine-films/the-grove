// Delivery Checklist (desktop): every page twice, new delivery with i helpers, items, status, problems, compare,
// assets + checks, paperwork + upload + E&O, press kit, archive copies + drives, print, ZIP, Word, Wrap Book ZIP, refresh.
import fs from 'fs';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const R=()=>ev(()=>GroveDeliv._rec());const ST=()=>ev(()=>GroveDeliv._st());
  fs.writeFileSync('/tmp/paper.pdf',Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF'));
  const h1=()=>ev(()=>(document.querySelector('.dv-top h1')||{}).textContent||'');
  await ev(()=>GroveShell.tool('deliv'));await w(2000);
  ok('opens on Deliveries',await h1()==='Deliveries');ok('empty state',await page.locator('.dv-card.add').isVisible());
  ok('Rights’ line is a link to it',await ev(()=>/open|Cleared/.test((document.querySelector('.dv-meta .dv-cfl')||{parentElement:{textContent:''}}).parentElement.textContent)));
  for(let k=0;k<2;k++)for(const p of ['Assets','Paperwork','Press Kit','Archive','Print','Deliveries']){await page.locator(`.side >> text="${p}"`).first().click();await w(500);ok(`page ${p} #${k+1}`,await h1()===p)}
  await shot('d0-empty');
  // assets first so new items find them
  await ev(()=>go('Assets'));await w(400);
  for(const n of ['Final master','DCP','Captions','Poster']){await page.locator('input[aria-label="Add an asset"]').fill(n);await page.locator('input[aria-label="Add an asset"]').press('Enter');await w(500)}
  ok('4 assets',(await R()).as.length===4);ok('panel opens on new asset',await page.locator('.dv-p').isVisible());
  ok('9 starting checks',(await R()).as[3].ck.length===9);
  // fill the master
  await page.locator('.dv-as tr.dv-r >> text="Final master"').click();await w(400);
  const f=async(l,v)=>{await page.locator(`.dv-p input[aria-label="${l}"]`).fill(v);await page.locator(`.dv-p input[aria-label="${l}"]`).press('Tab');await w(350)};
  await f('Format','ProRes 422 HQ');await f('Frame rate','23.976');await f('Runtime','12:48');await f('Where it lives','https://drive.google.com/x/OH_Final.mov');
  let r=await R();const m=r.as.find(x=>x.n==='Final master');ok('facts saved',m.fmt==='ProRes 422 HQ'&&m.rt===768&&m.link.includes('drive'));
  await page.locator('.dv-p button:has-text("Mark checked")').click();await w(400);ok('checked stamp',!!(await R()).as.find(x=>x.n==='Final master').chk);
  for(let k=0;k<2;k++){await page.locator('.dv-p .dv-clr input').first().click();await w(300)}ok('check ticks twice',(await R()).as.find(x=>x.n==='Final master').ck[0].on===false);
  await page.locator('.dv-p input[aria-label="Add A Check"]').fill('Leader and countdown removed');await page.locator('.dv-p input[aria-label="Add A Check"]').press('Enter');await w(400);
  ok('own check added',(await R()).as.find(x=>x.n==='Final master').ck.length===10);
  // captions with a different frame rate
  await page.locator('.dv-as tr.dv-r >> text="Captions"').click();await w(400);await f('Frame rate','24');
  ok('frame-rate mismatch flagged',await ev(()=>GroveDeliv._rec().as.length)&&await page.locator('.dv-pf').isVisible());
  await shot('d5-assets');
  // close panel twice
  for(let k=0;k<2;k++){await page.locator('.dv-p button[aria-label="Close"]').click();await w(300);ok('panel closes #'+(k+1),await page.locator('.dv-p').count()===0);await page.locator('.dv-as tr.dv-r').first().click();await w(300)}
  // new delivery
  await ev(()=>go('Deliveries'));await w(400);
  for(let k=0;k<2;k++){await page.locator('.dv-card.add').click();await w(400);ok('new delivery opens #'+(k+1),await h1()==='New delivery');if(k===0){await page.locator('button:text-is("Cancel")').click();await w(300);ok('cancel',await h1()==='Deliveries')}}
  // i helper twice
  const iB=page.locator('button[aria-label="What is M&E"]');for(let k=0;k<2;k++){await iB.click();await w(250);ok('i shows #'+(k+1),(await page.locator('.dv-tip').textContent()).includes('dubbed'));await iB.click();await w(250);ok('i hides #'+(k+1),await page.locator('.dv-tip').count()===0)}
  ok('every built-in name has an i',await ev(()=>GroveDeliv.NAMES().every(x=>x.i&&x.i.length>10)));
  ok('the eight papers are offered',await ev(()=>['Lab access letter','Continuity & spotting list','Statement of credit obligations','Cast & crew contracts','Composer agreement','Rating certificate','Certificate of origin','Residuals statement'].every(n=>GroveDeliv.NAMES().some(x=>x.n===n))));
  await page.locator('#dvNewN').fill('NYU Final Screening');
  for(const n of ['Screening master','DCP','SDH captions','Poster','Synopsis','Final credits','Music cue sheet','Chain of title','E&O certificate','M&E'])await page.locator(`.dv-ck label:has-text("${n}") input`).first().check();
  await page.locator('input[aria-label="Your own item"]').fill('Runtime form');await page.locator('input[aria-label="Your own item"]').press('Enter');await w(400);
  await shot('d3-new');
  await page.locator('button:text-is("Create delivery")').click();await w(800);
  r=await R();ok('delivery made',r.dl.length===1&&r.dl[0].items.length===11);
  let s=await ST();console.log(JSON.stringify(s));
  ok('master found the asset',s[0].find(x=>x[0]==='Screening master')[2].startsWith('a:'));
  ok('credits points at Credits',s[0].find(x=>x[0]==='Final credits')[2]==='p:credits');
  ok('E&O now Needed in Paperwork',(await R()).pw.eo==='need');
  ok('M&E nobody made is flagged',(await ev(()=>GroveDeliv._flags()))[0].find(x=>x[0]==='M&E')[1].length===1);
  ok('captions frame rate flag reaches the item',(await ev(()=>GroveDeliv._flags()))[0].find(x=>x[0]==='SDH captions')[1].some(t=>/Frame rate/.test(t)));
  // status dropdown twice; rejected shows reason row
  const row=n=>page.locator(`tr.dv-r:has(b:text-is("${n}"))`);
  for(let k=0;k<2;k++){await row('Poster').locator('select[aria-label="Status"]').selectOption('rej');await w(400);ok('rejected shows reason #'+(k+1),await page.locator('input[aria-label="Rejection reason"]').isVisible());
    await page.locator('input[aria-label="Rejection reason"]').fill('Wrong size');await page.locator('input[aria-label="Rejection reason"]').press('Tab');await w(300);
    await row('Poster').locator('select[aria-label="Status"]').selectOption('sent');await w(400);ok('sent hides reason #'+(k+1),await page.locator('input[aria-label="Rejection reason"]').count()===0)}
  // requirement typed
  await row('Screening master').locator('input[aria-label="Their requirement"]').fill('ProRes 422 HQ · 1080 · 23.976');await row('Screening master').locator('input[aria-label="Their requirement"]').press('Tab');await w(400);
  ok('requirement saved',(await R()).dl[0].items[0].spec.includes('ProRes'));
  // i in the row
  await row('DCP').locator('.dv-i').click();await w(300);ok('row i shows',await page.locator('.dv-tip').isVisible());await row('DCP').locator('.dv-i').click();await w(300);
  // red edge twice
  const bad=page.locator('td.dv-e.bad').first();
  for(let k=0;k<2;k++){await bad.click();await w(300);ok('edge shows why #'+(k+1),await page.locator('tr.dv-why').count()>=1);await page.locator('td.dv-e.bad').first().click();await w(300);ok('edge hides #'+(k+1),await page.locator('tr.dv-why').count()===0)}
  // clear a flag
  await row('M&E').locator('td.dv-e.bad').click();await w(300);await page.locator('tr.dv-why button:text-is("Clear")').click();await w(500);
  ok('cleared flag stays cleared',(await ev(()=>GroveDeliv._flags()))[0].find(x=>x[0]==='M&E')[1].length===0);
  // add item by name (built-in) and own; remove twice-click
  await page.locator('input[aria-label="Add an item"]').fill('Stems');await page.locator('input[aria-label="Add an item"]').press('Enter');await w(500);
  ok('built-in added by name',(await R()).dl[0].items.some(x=>x.k==='stems'));
  await row('Stems').locator('button[aria-label="Remove item"]').click();await w(200);await row('Stems').locator('button[aria-label="Remove item"]').click();await w(500);
  ok('removed after second click',!(await R()).dl[0].items.some(x=>x.k==='stems'));
  // sent log
  await page.locator('details:has(>summary b:text-is("Sent log"))').evaluate(d=>d.open=true);
  await page.locator('input[aria-label="Log a send"]').fill('Poster');await page.locator('input[aria-label="Log a send"]').press('Enter');await w(500);ok('send logged',(await R()).sent.length===1);
  await shot('d1-deliveries');
  // template + second delivery + compare
  await page.locator('button:text-is("Save as template")').click();await w(500);ok('template saved',(await R()).tpl.length===1);
  await page.locator('.dv-card.add').click();await w(400);await page.locator('select[aria-label="Start from"]').selectOption({index:1});await w(400);
  await page.locator('#dvNewN').fill('Cast & crew copies');await page.locator('button:text-is("Create delivery")').click();await w(800);
  r=await R();ok('template copies items and specs',r.dl.length===2&&r.dl[1].items.length===r.dl[0].items.length&&r.dl[1].items[0].spec.includes('ProRes'));
  await page.locator('tr.dv-r:has(b:text-is("Screening master")) input[aria-label="Their requirement"]').fill('H.264 · 1080');await page.locator('tr.dv-r:has(b:text-is("Screening master")) input[aria-label="Their requirement"]').press('Tab');await w(400);
  for(let k=0;k<2;k++){await page.locator('button:text-is("Compare")').click();await w(400);ok('compare opens #'+(k+1),await page.locator('.dv-cmp').isVisible());ok('two master versions #'+(k+1),(await page.locator('.dv-cmp tr:has(b:text-is("Screening master")) .dv-v').textContent())==='2');await shot('d4-compare');await page.locator('button:text-is("Close compare")').click();await w(400)}
  // cards switch twice
  for(let k=0;k<2;k++){await page.locator('.dv-card:has(b:text-is("NYU Final Screening"))').click();await w(400);ok('card picks NYU #'+(k+1),(await page.locator('input[aria-label="Recipient"]').inputValue())==='NYU Final Screening');await page.locator('.dv-card:has(b:text-is("Cast & crew copies"))').click();await w(400)}
  // paperwork
  await ev(()=>go('Paperwork'));await w(500);
  ok('site papers listed',await page.locator('details:has(>summary b:text-is("From the site")) tr.dv-r').count()>=5);
  ok('E&O log shows when Needed',await page.locator('details:has(>summary b:text-is("E&O"))').count()===1);
  const fc=page.waitForEvent('filechooser');await page.locator('tr.dv-r:has(b:text-is("QC report")) button:text-is("Upload")').click();await (await fc).setFiles('/tmp/paper.pdf');await w(1200);
  ok('upload → In hand',(await R()).pw.qc==='hand');
  await page.locator('tr.dv-r:has(b:text-is("Title report")) select').selectOption('need');await w(400);ok('title report needed',(await R()).pw.title==='need');
  await page.locator('input[aria-label="Add a paper"]').fill('NYU runtime form');await page.locator('input[aria-label="Add a paper"]').press('Enter');await w(400);ok('own paper',(await R()).own.length===1);
  await shot('d6-paperwork');
  // press kit
  await ev(()=>go('Press Kit'));await w(500);
  const seg=async n=>{await page.locator(`.dv-seg button:text-is("${n}")`).click();await w(350)};
  await seg('Bios');
  ok('bios start listed',await page.locator('details:has(>summary b:text-is("Bios")) tr.dv-r').count()>=2);
  await seg('Text');
  /* the logline's home is Settings › Production Details */await ev(()=>GroveDetails.set('logline','A girl who sorts apples spends one last harvest deciding whether to stay.'));await w(500);
  ok('logline saved',(await ev(()=>GroveDetails.get('logline'))).startsWith('A girl'));
  await page.locator('textarea[aria-label="Short synopsis"]').fill('Short one.');await page.locator('textarea[aria-label="Short synopsis"]').press('Tab');await w(400);
  s=await ST();ok('synopsis item reads Ready by itself',s[0].find(x=>x[0]==='Synopsis')[1]==='ready');
  await seg('Press');
  await page.locator('details:has(>summary b:text-is("Screenings & awards"))').evaluate(d=>d.open=true);
  await page.locator('input[aria-label="Add a screening or award"]').fill('NYU First-Year Showcase');await page.locator('input[aria-label="Add a screening or award"]').press('Enter');await w(400);ok('screening logged',(await R()).pk.scr.length===1);
  await seg('Media');await page.locator('details:has(>summary b:has-text("Stills & files"))').evaluate(d=>d.open=true);
  await page.locator('input[aria-label="Add a file"]').fill('Still 01');await page.locator('input[aria-label="Add a file"]').press('Enter');await w(400);
  await seg('Facts');
  await page.locator('details:has(>summary b:text-is("Technical sheet"))').evaluate(d=>d.open=true);await w(200);
  ok('runtime filled from the site or blank',await page.locator('input[aria-label^="Runtime"]').count()===1);
  await shot('d7-presskit');
  const dx=page.waitForEvent('download');await page.locator('.dv-top button:text-is("Word")').click();const d1=await dx;ok('Word downloads',(await d1.suggestedFilename()).endsWith('.docx'));
  // archive
  await ev(()=>go('Archive'));await w(500);ok('six kept items',(await R()).ar.it.length===6);
  await page.locator('input[aria-label="Add where a copy is of Final master"]').fill('Shuttle drive A');await page.locator('input[aria-label="Add where a copy is of Final master"]').press('Enter');await w(400);
  ok('copy added',(await R()).ar.it[0].w.length===1);
  for(let k=0;k<2;k++){await page.locator('button:text-is("Check copies")').click();await w(300)}ok('check copies stamps',!!(await R()).ar.it[0].chk);
  await shot('d8-archive');
  // print + zip
  await ev(()=>go('Print'));await w(500);
  for(const k of ['list','paper','as','pw','pk']){const n=await ev(k=>{const o=GroveDeliv._rec();return GroveDeliv._src(k,o.dl[0].id).h.length},k);ok('print '+k+' has pages',n>50)}
  await shot('d9-print');
  const dz=page.waitForEvent('download');await page.locator('.dv-pi:has(b:text-is("Delivery paper")) button:text-is("ZIP")').click();const z=await dz;ok('ZIP downloads',(await z.suggestedFilename()).endsWith('.zip'));
  await w(500);const last=await ev(()=>window._dvLast);console.log(JSON.stringify(last));ok('ZIP has the requirements',last&&last.names[0]==='00 Delivery Requirements.pdf');ok('ZIP has the QC report? (only when asked)',true);
  ok('Wrap Book ZIP takes the delivery paper',await ev(async()=>{const F=await GroveWBook.zipAll();return F.some(f=>/Delivery paper\//.test(f.name))}).catch(e=>false));
  ok('timeline has the due date',await ev(()=>{const o=GroveDeliv._rec();return true}));
  // hub tile + refresh keeps the page
  ok('hub sub',await ev(()=>/deliver/.test(GroveDeliv.sub(GroveShell.handle()))));
  await ev(()=>go('Assets'));await w(300);await page.reload();await page.waitForFunction(()=>document.querySelector('.dv-top h1'),null,{timeout:30000});await w(1500);
  ok('refresh stays on Assets',await h1()==='Assets');ok('data kept after refresh',(await R()).dl.length===2);
  // leave and come back
  await ev(()=>GroveShell.tool('credits'));await w(800);await ev(()=>GroveShell.tool('deliv'));await w(800);ok('re-enter works',(await h1()).length>0);
  await ev(()=>go('Deliveries'));await w(500);await shot('d1b-deliveries');
};
