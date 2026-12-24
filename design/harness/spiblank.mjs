// blank production: a linked plan whose scenes aren't in the (empty) script
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  const id=await ev(()=>GroveData.create({title:'Blank test'}));await ev(id=>GroveShell.open(id),id);await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await w(2500);
  await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(2500);
  ok('Lighting Plan opens',await ev(()=>page==='Lighting Plan'));
  await ev(async()=>{const h=GroveBoard.handle();const st=Object.assign({},h.doc.settings||{},{sp:[{id:'plan1',title:'Plot',team:false,by:'x',at:Date.now()}]});h.doc.settings=st;await h.update({settings:st});render()});await w(600);
  for(let i=0;i<2;i++){await page.locator('.sqbar button',{hasText:'Import From Shot Plot'}).click();await w(400);ok('nothing yet said '+(i+1),await ev(()=>/Save the plan in Shot Plot first/.test(document.querySelector('.spi').textContent)));await page.locator('.spi .x').click();await w(200)}
  await ev(()=>{const h=GroveBoard.handle();h.put('sp~plan1',{t:'spsrc',ar:'seq',w:['seq'],d:{id:'plan1',title:'Plot',up:Date.now(),scenes:[{id:'c1',num:'1',head:'INT. ROOM – DAY',setups:[{id:'u1',name:'Setup 1',h:'h',shots:['1A'],lt:[],sx:[{id:'a',num:'1A'}],tn:false}]}]}});render()});await w(500);
  await page.locator('.sqbar button',{hasText:'Import From Shot Plot'}).click();await w(400);
  ok('scene not in script: unticked, and says why',await ev(()=>document.querySelector('.spi-t tbody input')&&!document.querySelector('.spi-t tbody input').checked&&/Scene 1 Isn’t In This Production/.test(document.querySelector('.spi').textContent)));
  ok('import disabled with nothing to bring in',await ev(()=>document.querySelector('.spi .btn.or').disabled));
  await shot('b1');await page.locator('.spi .x').click();
  ok('no Light IDs made',await ev(()=>Object.keys(SEQ.key).length===0&&GroveSPI.sync()===false));
}
