// Credits on a blank production (BLANK=1): opens empty, adds work, exports.
import {execSync} from 'child_process';
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const id=await ev(()=>GroveData.create({title:'Blank test'}));await ev(id=>GroveShell.open(id),id);await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await w(2500);
  for(let k=0;k<2;k++){await ev(()=>GroveShell.tool('credits'));await w(1200);ok('blank Credits opens #'+(k+1),await ev(()=>document.querySelector('.cr-top h1').textContent==='Credit List'));await ev(()=>GroveShell.tool('postsch'));await w(600)}
  await ev(()=>GroveShell.tool('credits'));await w(1000);
  const m=await ev(()=>GroveCredits._model());ok('only the title card and legal lines',m.open.length===1&&m.open[0].k==='title'&&!m.end.length&&m.crawl.every(x=>x.k==='t'));
  ok('nothing needs anything',!(await page.locator('.cr-bad').count()));await shot('b1-empty');
  {const a=page.locator('details.cr-g[data-sec="end"] > summary');await a.click();await w(300);const i=page.locator('input[aria-label="Add a credit in End cards"]');await i.fill('Directed by');await i.press('Enter');await w(900);await page.keyboard.type('Jane Doe');await page.keyboard.press('Enter');await w(900)}
  ok('first card typed',await ev(()=>GroveCredits._model().end.some(x=>x.r==='Directed by'&&x.n[0]==='Jane Doe')));
  await page.locator('.cr-top button:text-is("Preview")').click();await w(600);ok('preview works',await page.locator('#crPv').count()===1);await page.keyboard.press('Escape');await w(300);
  await page.locator('.cr-top button:text-is("Export ▾")').click();await w(300);const [dl]=await Promise.all([page.waitForEvent('download',{timeout:20000}),page.locator('.cr-menu button:text-is("Draft · Word (.docx)")').click()]);await dl.saveAs('/tmp/blank.docx');
  ok('Word on a blank production',/Jane Doe/.test(execSync('unzip -p /tmp/blank.docx word/document.xml').toString()));
  for(const p of ['Promised','Sign-Off','Print']){await ev(p=>go(p),p);await w(700);ok(p+' on blank',await ev(p=>document.querySelector('.cr-top h1').textContent===p,p))}
  await ev(()=>go('Promised'));await w(600);console.log('PROM',await ev(()=>document.querySelector('.cr').innerText.slice(0,400)));ok('Promised empty',/Nothing promised yet/.test(await ev(()=>document.querySelector('.cr').textContent)));
  await ev(()=>go('Print'));await w(500);await page.locator('.cr-pi:has(b:text-is("Short list for a festival")) button').count();ok('no short-list buttons without a festival',await page.locator('.cr-pi.f .cr-pb button').count()===0);
  ok('no page errors',!errs.length);
};
