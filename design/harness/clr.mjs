export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>GroveShell.tool('clear','Clearances'));await w(2000);
  const id=await ev(()=>{const r=GroveBoard.handle().all('clc').find(x=>!x.x&&x.d.kind!=='Music');return r?r.id:null});ok('a clearance',!!id);
  await ev(id=>GroveClear.cpick(id),id);await w(800);ok('In the cut section',await ev(()=>/In the cut/.test(document.querySelector('.clp').textContent)));
  await page.locator('.clp summary:text-is("In the cut")').click();await w(300);
  for(const v of ['4:10','5:20']){const i=page.locator('.clp label:has-text("In the cut at") input');await i.fill(v);await i.press('Tab');await w(600)}
  await page.locator('.clp label:has-text("Temp or final") select').selectOption('Temp');await w(600);
  ok('inCut lists it as temp',await ev(()=>GroveClear.inCut().some(x=>x.tc==='5:20'&&x.temp)));
  ok('Stock & Archival kind offered',await ev(()=>[...document.querySelectorAll('.clp select option')].some(o=>o.textContent==='Stock & Archival')));
  await shot('clr');
  await ev(()=>GroveShell.tool('postsch','Timeline'));await w(1500);ok('lock card warns',await ev(()=>/not cleared or still temp/.test(document.querySelector('.ps-lkc').textContent)));
  await shot('lockwarn');console.log('PAGE ERRORS:',errs.length?errs.slice(0,8).join('\n'):'none')};
