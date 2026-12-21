// 1.12 (P34, Dec 21): PDFs up to 10 MB are kept in the production (the data layer stores a record bigger than one document in pieces);
// over 10 MB says so plainly; a signed paper kept elsewhere can be linked in Rights and clears the gap.
// Run: STEPS=./p34.mjs node jb.mjs out   (needs big.pdf 2.5 MB and huge.pdf 12.8 MB beside it) · W=390 HH=844 · BLANK=1
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const side=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  const pick=async(click,file)=>{const [fc]=await Promise.all([page.waitForEvent('filechooser',{timeout:8000}),click()]);await fc.setFiles(file);await w(3500)};
  const toast=()=>ev(()=>{const t=[...document.querySelectorAll('.toast,#toast,.gtoast,[role="status"]')].map(x=>x.textContent).join(' ');return t});
  if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Files')});await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Files'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);}
  // ===== Rights: a 2.5 MB signed paper
  await ev(()=>GroveShell.tool('rights','Owner & Sources'));await w(2000);
  await page.locator('summary:has-text("Marketing")').click();await w(700);
  await page.locator('input[placeholder^="+ Person"]').fill('Dana Poster');await page.keyboard.press('Enter');await w(1500);
  const UP='tr:has(input[value="Dana Poster"]) button:text-is("Upload signed")',LK='tr:has(input[value="Dana Poster"]) button:text-is("Link")';
  await shot('p34-rights-before');
  await ok('the new marketing person has Upload signed and Link',await page.locator(UP).count()===1&&await page.locator(LK).count()===1);
  await pick(()=>page.locator(UP).click(),'big.pdf');
  const k1=await ev(()=>{const r=GroveShell.handle().all().filter(r=>/^rtx~/.test(r.id)&&r.d&&r.d.u);return r.map(x=>[x.id,x.d.u.length])});
  await ok('a 2.5 MB PDF is kept (not refused): '+JSON.stringify(k1),k1.length===1&&k1[0][1]>3e6);
  await ok('…shown as its file name',await page.locator('.rt-file .rt-a:text-is("big.pdf")').count()===1);
  await page.waitForTimeout(4000);await ev(()=>GroveShell.handle().flush());await w(2000);
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await w(6000);
  await ok('refresh: it comes back whole (kept in pieces)',await ev(n=>{const r=GroveShell.handle().all().find(r=>/^rtx~/.test(r.id)&&r.d&&r.d.u);return !!r&&r.d.u.length===n},k1[0][1]));
  await ev(()=>GroveShell.tool('rights','Owner & Sources'));await w(2000);if(!(await page.locator('tr:has(input[value="Dana Poster"])').isVisible()))await page.locator('summary:has-text("Marketing")').click();await w(600);
  {const rm=page.locator('tr:has(input[value="Dana Poster"]) button[aria-label="Remove the paper"]');await rm.click();await w(500);await ok('remove asks once more (the button changes)',await rm.count()===1);await rm.click();await w(1200)}
  await ok('the paper can be removed',await page.locator(UP).count()===1);
  // over 10 MB (her answer Dec 21, 3:50 AM): shrunk and kept
  await pick(()=>page.locator(UP).click(),'huge.pdf');await page.waitForFunction(()=>GroveShell.handle().all().some(r=>/^rtx~/.test(r.id)&&r.d&&r.d.u),null,{timeout:90000}).catch(()=>{});
  const k2=await ev(()=>{const r=GroveShell.handle().all().find(r=>/^rtx~/.test(r.id)&&r.d&&r.d.u);return r?Math.round(r.d.u.length*0.75):0});
  await ok('a 13 MB scanned PDF is shrunk under 10 MB and kept: '+k2+' bytes',k2>0&&k2<=10e6);
  await ok('…it still opens as a PDF with the same page count',await ev(async()=>{const r=GroveShell.handle().all().find(r=>/^rtx~/.test(r.id)&&r.d&&r.d.u);const L=await new Promise(res=>{if(window.PDFLib)res(PDFLib);else{const s=document.createElement('script');s.src='vendor/pdf-lib.min.js';s.onload=()=>res(PDFLib);document.head.appendChild(s)}});const d=await L.PDFDocument.load(GroveForms.fromB64(r.d.u));return d.getPageCount()===8}));
  {const rm=page.locator('tr:has(input[value="Dana Poster"]) button[aria-label="Remove the paper"]');await rm.click();await w(400);await rm.click();await w(1200)}
  // still too big after shrinking: the message says to use Link (stubbed: a real one would need a few hundred pages)
  await ev(()=>{window._kp=GroveForms.keepPdf;GroveForms.keepPdf=async()=>''});await pick(()=>page.locator(UP).click(),'huge.pdf');
  await ok('still over 10 MB after shrinking: the message says to use Link',/Use Link instead/.test(await toast()));await ev(()=>{GroveForms.keepPdf=window._kp});
  // a link instead
  await page.locator(LK).click();await w(600);await page.keyboard.type('https://drive.google.com/file/d/test');await page.keyboard.press('Enter');await w(1500);
  await ok('Link: the paper is linked and reads “Signed · kept elsewhere”',await page.locator('.rt-file a.rt-a:has-text("kept elsewhere")').count()===1);

  await ev(()=>GroveShell.tool('rights','Chain'));await w(2000);await shot('p34-rights-chain');
  await ok('Chain: the linked paper counts as there (Dana Poster has no gap)',await ev(()=>{const r=[...document.querySelectorAll('tr.rt-r')].find(x=>/Dana Poster/.test(x.textContent));return !!r&&!r.querySelector('.rt-e.bad')}));
  // ===== Clearances: a signed copy over the old limit
  if(!process.env.BLANK){await ev(()=>GroveShell.tool('clear','Releases'));await w(2000);const up=page.locator('button.cl-btn.s:text-is("Upload")').first();
    if(await up.count()){await pick(()=>up.click(),'big.pdf');await ok('Clearances keeps a 2.5 MB signed copy',await ev(()=>GroveShell.handle().all().some(r=>/^clx~/.test(r.id)&&r.d&&r.d.u&&r.d.u.length>3e6)))}
    else await ok('a release row with Upload exists',false)}
  // ===== Link on every upload (her answer Dec 21, 3:50 AM): Production Book, Delivery, Special Scene forms
  const nyu=await ev(()=>!!(window.GrovePB&&document&&GroveShell.handle()));
  if(!process.env.BLANK){
    await ev(()=>GroveShell.tool('clear','Production Book'));await w(2500);
    const bl=page.locator('.pbk-i:has(button.pbk-b:text-is("Link"))').first();
    await ok('Production Book: rows that take an upload also offer Link',await bl.count()===1);
    if(await bl.count()){const id=await bl.getAttribute('data-it');for(let i=0;i<2;i++){await page.locator(`.pbk-i[data-it="${id}"] button.pbk-b:text-is("Link")`).click();await w(600);await page.keyboard.type('https://drive.google.com/file/d/book'+i);await page.keyboard.press('Enter');await w(1500);
        await ok(`Book Link (${i+1}): the row shows “Kept elsewhere” as a link`,await page.locator(`.pbk-i[data-it="${id}"] .pbk-file a[href^="https://drive.google.com/file/d/book"]`).count()===1);
        await page.locator(`.pbk-i[data-it="${id}"] .pbk-file button`).click();await w(400);await page.locator(`.pbk-i[data-it="${id}"] .pbk-file button`).click();await w(1200)}
      await ev(()=>GroveShell.tool('people'));await w(1500);await ev(()=>GroveShell.tool('clear','Production Book'));await w(2000);
      await ok('Book: leave and come back, the row offers Upload and Link again',await page.locator(`.pbk-i[data-it="${id}"] button.pbk-b:text-is("Link")`).count()===1)}
    await shot('p34-book');
    await ev(()=>GroveShell.tool('deliv','Paperwork'));await w(2500);
    const dl=page.locator('button:text-is("Link")').first();
    await ok('Delivery › Paperwork: an upload row offers Link',await dl.count()>=1);
    if(await dl.count()){await dl.click();await w(600);await page.keyboard.type('https://drive.google.com/file/d/deliv');await page.keyboard.press('Enter');await w(1500);
      await ok('Delivery Link: shows as a link, counts as in hand',await page.locator('.dv-file a[href="https://drive.google.com/file/d/deliv"]').count()===1)}
    await shot('p34-deliv');
  }
  await ok('no page errors, no sideways scroll',!errs.length&&!(await side()));
};
