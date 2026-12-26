// Credits › festival version beside the full list (Festival Plan proposal, Dec 12). Desktop · W=390 HH=844 · BLANK=1
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const PH=page.viewportSize().width<700;const fits=()=>ev(()=>document.documentElement.scrollWidth<=window.innerWidth+1);
  const click=async l=>{for(let t=0;t<3;t++){try{const x=page.locator(l).first();await x.scrollIntoViewIfNeeded({timeout:8000});if(PH)await x.tap({timeout:8000});else await x.click({timeout:8000});return}catch(z){if(t===2)throw z;await page.waitForTimeout(400)}}};
  await ev(()=>{window._pc=0;window.print=()=>{window._pc++;setTimeout(()=>dispatchEvent(new Event('afterprint')),20)}});
  if(process.env.BLANK){const pid=await ev(async()=>GroveData.create({title:'Blank Credits',start:'post'}));await ev(id=>GroveShell.open(id),pid);await w(5000)}
  await ev(()=>GroveShell.tool('credits','Credit List'));await w(2200);
  if(process.env.BLANK){await ev(()=>{GroveCredits.addLine('end','Directed by');});await w(600);await ev(()=>{GroveCredits.addLine('crawl','Gaffer')});await w(600);await ev(()=>GroveCredits.addLine('th','Mom'));await w(600)}
  const vOn=()=>ev(()=>(document.querySelector('.cr-ver button.on')||{}).textContent);
  for(let k=0;k<2;k++){await click('.cr-ver button:text-is("Festival")');await w(500);ok('festival view #'+(k+1),await vOn()==='Festival'&&await page.locator('input.cr-fv').count()>0);ok('no drag handles in festival #'+(k+1),await page.locator('.cr-h').count()===0);
    await click('.cr-ver button:text-is("Full")');await w(500);ok('full view #'+(k+1),await vOn()==='Full'&&await page.locator('input.cr-fv').count()===0)}
  await click('.cr-ver button:text-is("Festival")');await w(500);
  const M=f=>ev(f=>GroveCredits._model(f),f);
  let F=await M(true),A=await M(false);
  ok('starts with opening + end cards, no crawl people',F.open.length===A.open.length&&F.end.length===A.end.length&&!F.crawl.some(x=>x.k==='p'));
  ok('full list untouched',A.crawl.length>=F.crawl.length);
  // untick an end card twice / tick it back
  if(PH){await click('.cr-seg button:text-is("End cards")');await w(500)}
  await page.locator('details.cr-g[data-sec="end"]').evaluate(d=>d.open=true);await w(200);
  const endBox=page.locator('details.cr-g[data-sec="end"] input.cr-fv').first();
  for(let k=0;k<2;k++){await endBox.scrollIntoViewIfNeeded();PH?await endBox.tap():await endBox.click();await w(600);ok('end card out #'+(k+1),(await M(true)).end.length===A.end.length-1);ok('row marked out #'+(k+1),await page.locator('details.cr-g[data-sec="end"] tr.cr-off').count()===1);
    PH?await endBox.tap():await endBox.click();await w(600);ok('end card back #'+(k+1),(await M(true)).end.length===A.end.length&&await page.locator('details.cr-g[data-sec="end"] tr.cr-off').count()===0)}
  ok('start values store nothing',await ev(()=>Object.keys(GroveCredits._rec().fv||{}).length===0));
  // tick a crawl person in
  if(PH){await click('.cr-seg button:text-is("Crawl")');await w(500)}
  await page.locator('details.cr-g[data-sec="crawl"]').evaluate(d=>d.open=true);
  const cr=page.locator('details.cr-g[data-sec="crawl"] tr.cr-r:has(.cr-nm) input.cr-fv').first();
  for(let k=0;k<2;k++){await cr.scrollIntoViewIfNeeded();PH?await cr.tap():await cr.click();await w(600);ok('crawl credit in #'+(k+1),(await M(true)).crawl.filter(x=>x.k==='p').length===1);PH?await cr.tap():await cr.click();await w(600);ok('crawl credit out #'+(k+1),(await M(true)).crawl.filter(x=>x.k==='p').length===0)}
  await cr.scrollIntoViewIfNeeded();PH?await cr.tap():await cr.click();await w(600);
  // i twice
  for(let k=0;k<2;k++){await click('button[aria-label="What the festival version is"]');await w(300);ok('i shows #'+(k+1),/5 to 15 seconds/.test(await page.locator('.cr-tip').textContent()));await click('button[aria-label="What the festival version is"]');await w(300);ok('i hides #'+(k+1),await page.locator('.cr-tip').count()===0)}
  if(PH)ok('festival view fits',await fits());
  await shot('f1-festival');
  // export from the festival view
  const t=await ev(()=>GroveCredits.festText());ok('festival text names itself',/Festival credits/.test(t));
  ok('festival text shorter than full',t.length<(await ev(()=>GroveCredits.plainText())).length);
  await click('button:text-is("Export ▾")');await w(300);ok('export menu',await page.locator('.cr-menu').isVisible());
  if(!PH){const dx=page.waitForEvent('download');await click('.cr-menu button:text-is("Text (.txt)")');const d=await dx;ok('festival .txt',/Festival/.test(await d.suggestedFilename()));ok('exported kind fest',await ev(()=>window._crLast&&window._crLast.kind==='fest'))}
  else{await click('.cr-menu button:text-is("Copy text")');await w(400);ok('copy festival on phone',await ev(()=>window._crLast&&window._crLast.kind==='fest'))}
  // preview plays the festival version
  await click('button:text-is("Preview")');await w(800);ok('preview opens',await page.locator('#crPv').isVisible());await click('#crPv button:text-is("Close")');await w(400);
  // Print page row, twice
  await ev(()=>GroveCredits.go('Print'));await w(600);
  ok('festival row on Print',await page.locator('.cr-pi:has(b:text-is("Festival version"))').count()===1);
  for(let k=0;k<2;k++){const n0=await ev(()=>window._pc);await click('.cr-pi:has(b:text-is("Festival version")) button:text-is("PDF")');await w(1500);ok('festival PDF #'+(k+1),await ev(()=>window._pc)>n0)}
  if(!PH){const dx=page.waitForEvent('download');await click('.cr-pi:has(b:text-is("Festival version")) button:text-is("Word")');const d=await dx;ok('festival Word',(await d.suggestedFilename()).endsWith('.docx'))}
  await shot('f2-print');
  // leave and come back, refresh
  await ev(()=>GroveShell.tool('deliv'));await w(700);await ev(()=>GroveShell.tool('credits','Credit List'));await w(900);
  ok('re-enter keeps festival view',await vOn()==='Festival');
  await page.reload();await page.waitForFunction(()=>document.querySelector('.cr-top h1'),null,{timeout:30000});await w(1500);
  if(!(await ev(()=>document.querySelector('.cr-top h1').textContent==='Credit List'))){await ev(()=>GroveCredits.go('Credit List'));await w(600)}
  ok('refresh keeps the version she was on',await vOn()==='Festival');
  await click('.cr-ver button:text-is("Festival")');await w(500);ok('ticks kept after refresh',(await M(true)).crawl.filter(x=>x.k==='p').length===1);
  ok('drag handles back in full view',await (async()=>{await click('.cr-ver button:text-is("Full")');await w(400);return (await page.locator('.cr-h').count())>0})());
};
