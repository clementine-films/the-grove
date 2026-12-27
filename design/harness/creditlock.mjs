// 1.1 Credits: a signed list stays as signed (music included); Delivery's file is the signed list
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);// Stage B (10): only cleared songs print, so the sample's song is cleared first
  await ev(()=>{const h=GroveShell.handle();for(const r of h.all('clc'))if(r.d&&r.d.kind==='Music')h.put(r.id,{t:'clc',ar:r.ar,w:r.w,d:Object.assign({},r.d,{st:3,m2:Object.assign({},r.d.m2||{},{st:3})})})});
  await ev(()=>{window.print=()=>{window._printed=(window._printed||0)+1;window._ptxt=(document.getElementById('prbody')||{}).innerText||''}});
  await page.getByText('Post-Production',{exact:true}).first().click();await w(1500);await page.click('button.tb:has-text("Credits")');await w(2500);
  await ev(()=>GroveShell.tool('credits','Sign-Off'));await w(1200);
  await page.locator('button:text-is("Sign as Producer")').click();await w(1000);
  await page.locator('button:text-is("Director signs in person")').click();await w(1400);
  {const st=async pts=>{const b=await page.locator('#gsPad').boundingBox();await page.mouse.move(b.x+pts[0][0]*b.width,b.y+pts[0][1]*b.height);await page.mouse.down();for(const p of pts.slice(1))await page.mouse.move(b.x+p[0]*b.width,b.y+p[1]*b.height,{steps:6});await page.mouse.up();await w(150)};
    await st([[.15,.7],[.2,.28],[.25,.72],[.3,.4],[.36,.7],[.42,.5],[.5,.68],[.6,.55],[.75,.66]]);await w(300);await page.locator('button:text-is("Place")').click();await w(1500)}
  const v=await ev(()=>{const x=GroveCredits._rec().v[0];return {P:!!x.P,D:!!x.D,M:!!x.M,mus:JSON.stringify(x.M||{}).match(/"t":"[^"]*"/g)}});
  ok('signed by both, list kept',v.P&&v.D&&v.M);
  const song=await ev(()=>{const m=GroveMusic.credits().find(x=>x.src!=='Original score');return m&&m.n});ok('a licensed song in the list',!!song);
  // Music changes after signing: a new song title
  await ev(s=>{const h=GroveShell.handle();const r=h.all('clc').find(x=>x.d&&x.d.kind==='Music'&&x.d.n===s);h.put(r.id,{ar:r.ar,w:r.w,d:Object.assign({},r.d,{n:s+' (Remix)'})})},song);await w(1500);
  await ev(()=>GroveShell.tool('credits','Sign-Off'));await w(1200);
const sotxt=await ev(()=>document.querySelector('#main')?document.querySelector('#main').innerText:document.body.innerText);ok('Sign-Off says changed since signed',/[Cc]hanged since/.test(sotxt));if(!/[Cc]hanged since/.test(sotxt))console.log(sotxt.slice(0,800));
  const pt=await ev(()=>GroveCredits.plainText());ok("Delivery's credits file keeps the signed song",pt.includes(song)&&!pt.includes('(Remix)'));
  await page.locator('button:text-is("Download v1 (PDF)")').click().catch(()=>{});await w(2500);
  const ptx=await ev(()=>window._ptxt||'');ok('signed v1 PDF keeps the signed song',ptx.includes(song)&&!ptx.includes('(Remix)'));
  await shot('c1-changed');
  // twice: leave, come back, refresh
  await ev(()=>GroveShell.tool('postsch'));await w(1000);await ev(()=>GroveShell.tool('credits','Sign-Off'));await w(1200);
  ok('after leaving, still changed + signed copy',(await ev(()=>GroveCredits.plainText())).includes(song));
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await w(5000);
  ok('after refresh, Delivery file is the signed list',(await ev(()=>GroveCredits.plainText())).includes(song)&&!(await ev(()=>GroveCredits.plainText())).includes('(Remix)'));
  ok('no page errors',!errs.length);if(errs.length)console.log(errs.slice(0,4).join('\n'));
}
