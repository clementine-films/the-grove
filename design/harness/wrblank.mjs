// Wrap on a blank production
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const id=await ev(()=>GroveData.create({title:'Blank test'}));await ev(id=>GroveShell.open(id),id);await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await w(2500);
  await ev(()=>GroveShell.tool('wrap'));await w(2000);
  ok('Close-Out opens',await ev(()=>page==='Close-Out'&&/Close-Out/.test(document.querySelector('#main h1').textContent)));
  ok('no Union page without an agreement',await ev(()=>![...document.querySelectorAll('.side a,.side button,.side *')].some(x=>x.textContent.trim()==='Union')));
  ok('nothing open but the deadlines group',await ev(()=>GroveWrap._counts().all===0&&document.querySelectorAll('.wr-g').length===1));
  await shot('b1');
  for(let i=0;i<2;i++){const a=page.locator('.wr-add[aria-label="Add a deadline"]');await a.fill('Deadline '+i);await a.press('Enter');await w(600)}
  ok('deadlines on a blank production',await ev(()=>GroveWrap.rec().dl.length===2));
  await page.locator('input[data-k="close"]').fill('2027-01-15');await page.locator('input[data-k="close"]').dispatchEvent('change');await w(500);
  ok('close date on a blank production',await ev(()=>GroveWrap.rec().close==='2027-01-15'));
  await ev(()=>go('Union'));await w(800);ok('Union asked for falls back to Close-Out',await ev(()=>page==='Close-Out'));
  await page.locator('.wr-top .wr-btn',{hasText:'Print'}).click();await w(2000);ok('print on a blank production',await ev(()=>document.querySelectorAll('#prbody .pgx').length>0));
  await ev(()=>{document.body.classList.remove('printing');document.getElementById('prbody').innerHTML=''});
  await ev(()=>GroveShell.stage('phys'));await w(1500);ok('Wrap tile on a blank production',await ev(()=>[...document.querySelectorAll('.sp-t')].some(t=>/Wrap/.test(t.textContent)&&!t.classList.contains('sp-soon'))));const t=page.locator('.sp-t',{hasText:'Wrap'}).first();await t.click();await w(1500);ok('tile opens Wrap',await ev(()=>GroveBoard.tool()==='wrap'));
  await shot('b2');
}
