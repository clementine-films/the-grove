// Rights on a blank production (BLANK=1): opens, empty chain reads sensibly, pages twice, binder works with nothing.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const pid=await ev(async()=>{const id=await GroveData.create({title:'Blank Rights',start:'dev'});return id});await ev(id=>GroveShell.open(id),pid);await w(5000);
  await ev(()=>GroveShell.tool('rights'));await w(2000);
  ok('opens',await ev(()=>document.querySelector('.rt-top h1').textContent==='Chain of Title'));
  const m=await ev(()=>{const x=GroveRights.model();return {open:x.open,n:x.links.map(l=>l.name),c:x.cleared}});console.log(JSON.stringify(m));
  ok('sources + script only, nothing open',m.open===0&&m.n.join()==='Sources,Script');await shot('b1-chain');
  for(let k=0;k<2;k++)for(const p of ['Owner & Sources','Registrations','Print','Chain']){await ev(p=>go(p),p);await w(500);ok(`page ${p} #${k+1}`,await page.locator('.rt-top h1').isVisible())}
  await ev(()=>go('Owner & Sources'));await w(500);await shot('b2-owner');
  const dl=page.waitForEvent('download',{timeout:20000});await ev(()=>GroveRights.binder());const d=await dl;ok('binder with nothing in it',/\.zip$/.test(d.suggestedFilename()));
  ok('no Producer Role on a non-NYU production',await ev(()=>!GroveClear.rows().some(r=>r.dk==='prole')));
  ok('tile text',await ev(()=>GroveRights.sub(GroveShell.handle())==='Cleared for all media'));
  ok('no page errors',!errs.length);
};
