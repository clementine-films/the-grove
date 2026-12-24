// G1 on a blank production: no plan, then a plan with nothing that matches, Suggested and the first letters. BLANK=1 STEPS=./g1blank.mjs node jb.mjs out
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
  const id=await ev(()=>GroveData.create({title:'Blank test'}));await ev(id=>GroveShell.open(id),id);await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await w(2500);
  for(let i=0;i<2;i++)for(const p of ['Shot List','Lighting Plan','Day Shooting Order']){await ev(p=>GroveShell.tool('seq',p),p);await w(1300);ok(`no plan: ${p} opens, no Shot Plot buttons ${i+1}`,await ev(p=>page===p&&!/Send To Shot Plot|Import From Shot Plot/.test(document.querySelector('#main').textContent),p))}
  await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(1200);
  await ev(async()=>{const h=GroveBoard.handle();S['1']=S['1']||{ie:'INT',set:'ROOM',dn:'DAY',pg:8,cast:[]};const st=Object.assign({},h.doc.settings||{},{sp:[{id:'plan1',title:'Plot',team:false,by:'x',at:Date.now()}]});h.doc.settings=st;await h.update({settings:st});
    h.put('sp~plan1',{t:'spsrc',ar:'seq',w:['seq'],d:{id:'plan1',title:'Plot',up:Date.now(),scenes:[{id:'c1',num:'1',head:'INT. ROOM – DAY',setups:[{id:'u1',name:'Setup 1',h:'h',g:null,tn:false,lt:[{n:'Joker 800',w:800,role:'Key',gel:'',mod:'',int:100,k:5600,mt:''}],sx:[{id:'a',num:'1A',d:'She sits',sz:'WS'},{id:'b',num:'1B',d:'Close',sz:'CU'}]}]}]}});render()});await w(900);
  await ev(()=>GroveShell.tool('seq','Shot List'));await w(1500);const q=page.locator('tr.sdq-r[data-sg="1"]');ok('blank: two suggested, none on the Shot List',await q.count()===1&&await ev(()=>Object.keys(SEQ.shots).length===0));
  if(await q.count()){await q.locator('.sdq-h').click();await w(300);await shot('g1b-suggested');for(let i=0;i<2;i++){await q.locator('button',{hasText:/^Add$/}).first().click();await w(600)}ok('added: 1A and 1B',await ev(()=>Object.values(SEQ.shots).map(x=>x.sc+x.sh).sort().join()==='1A,1B'))}
  await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(1300);await page.locator('.sqbar button',{hasText:'Import From Shot Plot'}).click();await w(500);await shot('g1b-import');await page.locator('.spi .btn.or').click();await w(900);
  ok('imported: Light ID A with its light and both shots',await ev(()=>SEQ.key.A&&SEQ.key.A.rows[0].fix[0].n==='Joker 800'&&Object.values(SEQ.shots).every(x=>x.light==='A')));await w(2500);
  ok('the record is written with what there is',await ev(()=>{const d=(GroveBoard.handle().get('sps~plan1')||{}).d;return !!d&&d.v===2&&Object.keys(d.shots).length===2&&d.su.A==='u1'}));
};
