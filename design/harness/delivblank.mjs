// Delivery on a blank, non-NYU production (BLANK=1): opens, pages twice, empty states, no Producer Role, prints and ZIP with little in them.
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const pid=await ev(async()=>GroveData.create({title:'Blank Delivery',start:'dist'}));await ev(id=>GroveShell.open(id),pid);await w(5000);
  await ev(()=>GroveShell.tool('deliv'));await w(2000);
  ok('opens',await ev(()=>document.querySelector('.dv-top h1').textContent==='Deliveries'));await shot('b1');
  for(let k=0;k<2;k++)for(const p of ['Assets','Paperwork','Press Kit','Archive','Print','Deliveries']){await ev(p=>go(p),p);await w(500);ok(`page ${p} #${k+1}`,await ev(p=>document.querySelector('.dv-top h1').textContent===p,p));if(k===0)await shot('b-'+p.replace(/\s/g,''))}
  await ev(()=>GroveDeliv.newOpen());await w(400);ok('no Producer Role offered',await page.locator('.dv-ck:has-text("Producer Role")').count()===0);
  await page.locator('#dvNewN').fill('Festival');await page.locator('.dv-ck label:has-text("Final credits") input').check();await page.locator('.dv-ck label:has-text("Chain of title") input').check();
  await page.locator('button:text-is("Create delivery")').click();await w(800);ok('made',await ev(()=>GroveDeliv._rec().dl.length===1));
  const dz=page.waitForEvent('download',{timeout:20000});await ev(()=>{const o=GroveDeliv._rec();return GroveDeliv.zip(o.dl[0].id)});const z=await dz;ok('ZIP with little in it',/\.zip$/.test(z.suggestedFilename()));
  for(const k of ['list','paper','as','pw','pk'])ok('print '+k,await ev(k=>{const o=GroveDeliv._rec();return GroveDeliv._src(k,o.dl[0].id).h.length>100},k));
  ok('hub tile reads',await ev(()=>GroveDeliv.sub(GroveShell.handle()).length>0));
};
