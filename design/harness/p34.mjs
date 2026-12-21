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
  // over 10 MB: refused with the reason
  await pick(()=>page.locator(UP).click(),'huge.pdf');
  await ok('a 12.8 MB PDF is refused with the reason (10 MB, keep it in Drive and link it)',/over 10 MB/.test(await toast()));
  // a link instead
  await page.locator(LK).click();await w(600);await page.keyboard.type('https://drive.google.com/file/d/test');await page.keyboard.press('Enter');await w(1500);
  await ok('Link: the paper is linked and reads “Signed · kept elsewhere”',await page.locator('.rt-file a.rt-a:has-text("kept elsewhere")').count()===1);

  await ev(()=>GroveShell.tool('rights','Chain'));await w(2000);await shot('p34-rights-chain');
  await ok('Chain: the linked paper counts as there (Dana Poster has no gap)',await ev(()=>{const r=[...document.querySelectorAll('tr.rt-r')].find(x=>/Dana Poster/.test(x.textContent));return !!r&&!r.querySelector('.rt-e.bad')}));
  // ===== Clearances: a signed copy over the old limit
  if(!process.env.BLANK){await ev(()=>GroveShell.tool('clear','Releases'));await w(2000);const up=page.locator('button.cl-btn.s:text-is("Upload")').first();
    if(await up.count()){await pick(()=>up.click(),'big.pdf');await ok('Clearances keeps a 2.5 MB signed copy',await ev(()=>GroveShell.handle().all().some(r=>/^clx~/.test(r.id)&&r.d&&r.d.u&&r.d.u.length>3e6)))}
    else await ok('a release row with Upload exists',false)}
  await ok('no page errors, no sideways scroll',!errs.length&&!(await side()));
};
