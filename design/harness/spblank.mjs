export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Test')});await ev(()=>GroveShell.npCreate());
  await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
  for(const nyu of ['Other','NYU']){await ev(n=>{GroveShell.handle().doc.settings.school=n},nyu);
    await ev(()=>GroveShell.tool('clear',GroveSpecial.pageName()));await w(2000);
    for(const t of ['ss','book','rf'])if(nyu==='NYU'||t!=='book'){await ev(t=>GroveSpecial.tab(t),t);await w(500);ok(nyu+' blank tab '+t,await ev(()=>!!document.querySelector('.cl-top h1')))}
    if(nyu==='NYU')for(const k of ['sp','spa','task']){await ev(k=>GroveNYUF.open(k),k);await w(700);ok('blank form '+k,await ev(()=>!!document.querySelector('.nf-top h1')))}
    await ev(()=>GroveNYUF.close());}
  await shot('blank');}
