// 1.1 Wrap Book: once a tool changes after the final, the book prints as the next draft, unsigned, naming what changed
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const wb=async()=>{await ev(()=>GroveShell.tool('wrap','Wrap Book'));await w(1800)};const B=()=>ev(()=>GroveWBook.rec());
  const draw=async()=>{const c=page.locator('#gsPad');await c.waitFor();const b=await c.boundingBox();await page.mouse.move(b.x+30,b.y+b.height*0.6);await page.mouse.down();for(let i=1;i<20;i++)await page.mouse.move(b.x+30+i*14,b.y+b.height*(0.6-0.25*Math.sin(i/3)));await page.mouse.up();await w(200)};
  await page.getByText('Physical Production',{exact:true}).first().click();await w(1500);await page.click('button.tb:has-text("Wrap")');await w(2000);await wb();
  const snapT0=()=>ev(()=>{const h=GroveShell.handle();const o={};for(const t of ['day','board','scene','sched'])o[t]=h.all(t).map(r=>r.id+':'+JSON.stringify(r.d));return o});const s1=await snapT0();
  await page.locator('.wb-sig>div',{hasText:'Director'}).locator('button',{hasText:'Sign in person'}).click();await w(400);await draw();await page.locator('#mdl button',{hasText:'Place'}).click();await w(900);
  await page.locator('.wb-sig>div',{hasText:'Producer'}).locator('button',{hasText:'Sign in person'}).click();await w(400);await draw();await page.locator('#mdl button',{hasText:'Place'}).click();await w(1200);
  const snapT=()=>ev(()=>{const h=GroveShell.handle();const o={};for(const t of ['day','board','scene','sched'])o[t]=h.all(t).map(r=>r.id+':'+JSON.stringify(r.d));return o});const s2=await snapT();
  ok('nothing changed right after the final',(await ev(()=>GroveWBook.changed())).length===0);
  let R=await B();ok('final v1',R.v.length===1&&!R.open);
  const fA=await ev(()=>GroveWBook._fp('strip'));const sA=await snapT0();
  let fb=await ev(async()=>{const b=await GroveWBook.book(null);return {cover:b.pages[0].textContent,imgs:b.pages[0].querySelectorAll('img').length,file:b.file}});
  ok('unchanged: Final v1 cover, signed, _v1',/Final · v1/.test(fb.cover)&&fb.imgs===2&&/_v1/.test(fb.file)&&!/Draft/.test(fb.file));
  await ev(()=>{const h=GroveShell.handle();const r=h.all('pp').find(x=>x.d&&x.d.name==='Nell Park');h.put(r.id,{ar:r.ar,w:r.w,d:Object.assign({},r.d,{phone:'(917) 555-0199'})})});await w(1500);await wb();
  fb=await ev(async()=>{const b=await GroveWBook.book(null);return {cover:b.pages[0].textContent,imgs:b.pages[0].querySelectorAll('img').length,file:b.file}});
  ok('a signed section that changed since prints as it was signed: still Final v1, signed',/Final · v1/.test(fb.cover)&&fb.imgs===2&&/_v1/.test(fb.file)&&!/Draft/.test(fb.file));
  const has=t=>ev(async t=>{const b=await GroveWBook.book(null);return b.pages.some(p=>p.textContent.includes(t))},t);ok('and doesn’t hold what changed',!(await has('(917) 555-0199')));
  ok('the page says what changed since the final',/contact list/i.test(await ev(()=>(document.querySelector('.wb-chg')||{}).textContent||'')));
  await shot('w1-changed');
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await w(5000);await wb();
  fb=await ev(async()=>{const b=await GroveWBook.book(null);return {cover:b.pages[0].textContent,file:b.file}});ok('the same after refresh',/Final · v1/.test(fb.cover)&&!/Draft/.test(fb.file)&&!(await has('(917) 555-0199')));
  // an uploaded paper that changes: the draft rule (1.1)
  await ev(()=>{const h=GroveShell.handle();h.put('clx~pp~test',{t:'clx',ar:'clear',w:['clear'],d:{u:'data:application/pdf;base64,JVBERi0=',n:'New paper.pdf',at:Date.now()}})});await w(900);await wb();
  fb=await ev(async()=>{const s=GroveWBook.stands();const c=GroveWBook.cover?GroveWBook.cover():'';return {s,f:GroveWBook.fname?GroveWBook.fname():''}});console.log(JSON.stringify(fb.s));
  // Make v2 then the Producer signs: Final v2
  await page.locator('.wb-chg .wr-btn',{hasText:'Make v2'}).click();await w(900);
  await page.locator('.wb-sig>div',{hasText:'Producer'}).locator('button',{hasText:'Sign in person'}).click();await w(400);await draw();await page.locator('#mdl button',{hasText:'Place'}).click();await w(1200);
  fb=await ev(async()=>{const b=await GroveWBook.book(null);return {cover:b.pages[0].textContent,file:b.file}});ok('v2 signed: Final v2',/Final · v2/.test(fb.cover)&&/_v2/.test(fb.file)&&!/Draft/.test(fb.file));
  ok('no page errors',!errs.length);if(errs.length)console.log(errs.slice(0,4).join('\n'));
}
