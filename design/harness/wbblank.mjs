// Wrap Book + Permits on a blank production
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);await ev(()=>{window.print=()=>{}});
  const id=await ev(()=>GroveData.create({title:'Blank test'}));await ev(id=>GroveShell.open(id),id);await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await w(2500);
  await ev(()=>GroveShell.tool('wrap','Wrap Book'));await w(2000);
  ok('Wrap Book opens on a blank production',await ev(()=>page==='Wrap Book'&&/Wrap Book/.test(document.querySelector('#main h1').textContent)));
  ok('only what exists is offered',await ev(()=>{const L=GroveWBook.listed();return L.includes('close')&&!L.includes('dpr')&&!L.includes('perm')&&!L.includes('top')}));ok('one day reads Day 1',await ev(()=>!/Days 1–1/.test(document.getElementById('main').textContent)));
  await shot('b1');
  for(let i=0;i<2;i++){await page.locator('.wb-dl .wr-btn',{hasText:'Download PDF'}).click();await page.waitForFunction(()=>document.querySelectorAll('#prbody .pgx').length>=3,null,{timeout:60000});ok('PDF on a blank production '+(i+1),true);await ev(()=>{document.body.classList.remove('printing');document.getElementById('prbody').innerHTML=''})}
  await page.locator('.wb-dl .wr-btn',{hasText:'Download ZIP'}).click();await w(600);ok('ZIP with nothing signed holds only the title binder’s index',await ev(async()=>(await GroveWBook.zipAll(null)).every(f=>/Document Index\.pdf$/.test(f.name))));
  await page.locator('.wb-sig>div',{hasText:'Producer'}).locator('button',{hasText:'Sign in person'}).click();await w(400);
  const c=page.locator('#gsPad');const b=await c.boundingBox();await page.mouse.move(b.x+20,b.y+40);await page.mouse.down();await page.mouse.move(b.x+200,b.y+80,{steps:8});await page.mouse.up();
  await page.locator('#mdl button',{hasText:'Place'}).click();await w(1000);ok('final on a blank production',await ev(()=>GroveWBook.rec().v.length===1));
  await ev(()=>GroveShell.tool('clear','Permits'));await w(1200);ok('Permits empty state',await ev(()=>/Add the first permit/.test(document.getElementById('main').textContent)));
  await page.locator('.cl-btn.o',{hasText:'Add the first permit'}).click();await w(700);ok('first permit',await ev(()=>GroveClear.permits().length===1));
  ok('no locations yet says so',await ev(()=>/No locations yet/.test(document.getElementById('pp').textContent)));
  await page.locator('#pp .cl-btn',{hasText:'Delete'}).click();await w(300);await page.locator('#pp .cl-btn',{hasText:'Delete? Click again'}).click();await w(700);ok('permit deleted',await ev(()=>GroveClear.permits().length===0));
  await shot('b2');
}
