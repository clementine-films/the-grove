// GS1 / GF41 (Dec 23): Import From Shot Plot never empties a Light ID by itself. Real clicks, sample. STEPS=./gs1.mjs node jb.mjs out (W, HH)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(2000);
  await ev(async()=>{window.LT=(n,w,role)=>({n,w,role,gel:'',mod:'',int:100,k:3200,mt:'C-stand'});
    window.PLAN={id:'plan1',title:'Orchard Hours plot',by:'Dana',scenes:[{id:'c6',num:'6',head:'INT. FARMHOUSE – JUNE’S ROOM – NIGHT',setups:[{id:'uA',name:'Light ID A',h:'h',shots:['6A','6B','6C'],g:null,tn:false,lt:[LT('Baby 1K Fresnel',1000,'Key')],sx:[{id:'a',num:'6A'},{id:'b',num:'6B'},{id:'c',num:'6C'}]}]},
      {id:'c14',num:'14',head:'EXT. FARMHOUSE – PORCH – DAY',setups:[{id:'uB',name:'Light ID B',h:'h',shots:['14A'],g:null,tn:false,lt:[],sx:[{id:'d',num:'14A'}]},{id:'uC',name:'Light ID C',h:'h',shots:[],g:null,tn:false,lt:[],sx:[]}]}]};
    window.PUT=()=>{const h=GroveBoard.handle();PLAN.up=Date.now();h.put('sp~plan1',{t:'spsrc',ar:'seq',w:['seq'],d:JSON.parse(JSON.stringify(PLAN))});render()};
    window.SU=id=>PLAN.scenes.flatMap(c=>c.setups).find(s=>s.id===id);
    // The Grove's own rows on all three
    for(const [L,f] of [['A','My Key'],['B','Key Light'],['C','Flag Light']])SEQ.key[L].rows=[{role:['Key'],fix:[{n:f,q:1}],grip:[],gel:[],dim:'',mount:'',pwr:''},{role:[],fix:[],grip:['Flag'],gel:[],dim:'',mount:'',pwr:''}];
    // nothing on these Light IDs is in a shooting order
    for(const d in SEQ.days)SEQ.days[d].rows=SEQ.days[d].rows.filter(r=>r.t!=='SHOT');
    const h=GroveBoard.handle(),st=Object.assign({},h.doc.settings||{},{sp:[{id:'plan1',title:'Orchard Hours plot',team:false,by:'x',at:Date.now()}]});h.doc.settings=st;await h.update({settings:st});PUT()});await w(900);
  const rows=()=>ev(()=>JSON.stringify(['A','B','C'].map(L=>SEQ.key[L].rows)));const r0=await rows();
  const open=async()=>{await page.locator('.sqbar button',{hasText:/Import From Shot Plot|Shot Plot Setups/}).click();await w(400)};
  const sel=i=>page.locator('.spi-t tbody tr').nth(i).locator('.spi-keep select');
  for(let n=0;n<2;n++){await open();ok('all three open on Keep '+(n+1),await ev(()=>[...document.querySelectorAll('.spi-keep select')].map(s=>s.value).join()==='k,k,k'));if(!n){await shot('gs1-keep');await page.locator('.spi .x').click();await w(200)}}
  for(let n=0;n<2;n++){await sel(1).selectOption('r');await w(200);ok('Replace on B says it empties B '+(n+1),await ev(()=>/Replace Empties Light ID B/.test(document.querySelectorAll('.spi-t tbody tr')[1].textContent)));if(!n)await shot('gs1-replace');
    await sel(1).selectOption('k');await w(200);ok('Keep again: the warning goes '+(n+1),await ev(()=>!/Replace Empties/.test(document.querySelector('.spi').textContent)))}
  await sel(0).selectOption('r');await w(150);ok('Replace on A (it has lights): no warning',await ev(()=>!/Replace Empties/.test(document.querySelector('.spi').textContent)));await sel(0).selectOption('k');await w(150);
  await page.locator('.spi .btn.or').click();await w(1200);
  ok('Import as it opens: every row stays',await rows()===r0);
  ok('and all three are linked',await ev(()=>['A','B','C'].every(L=>SEQ.key[L].sp)));
  ok('no card after it',await ev(()=>!document.querySelector('.spi-gc')));
  await ev(()=>render());await w(300);ok('a second draw: still there, no card',await rows()===r0&&await ev(()=>!document.querySelector('.spi-gc')));
  // leave, come back, refresh
  await ev(()=>GroveShell.tool('board','Schedule'));await w(1000);await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(1500);ok('left and came back: the same',await rows()===r0);
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&typeof SEQ!=='undefined'&&SEQ.key&&SEQ.key.A,null,{timeout:60000});await w(4000);ok('refresh: the same',await rows()===r0);
  // rows that came from Shot Plot, then every light is taken out there: it waits, and says so
  await ev(()=>{GroveShell.tool('seq','Lighting Plan')});await w(1500);
  await ev(()=>{const h=GroveBoard.handle();const d=JSON.parse(JSON.stringify(h.get('sp~plan1').d));window.PLAN=d;window.PUT=()=>{PLAN.up=Date.now();h.put('sp~plan1',{t:'spsrc',ar:'seq',w:['seq'],d:JSON.parse(JSON.stringify(PLAN))});render()};window.SU=id=>PLAN.scenes.flatMap(c=>c.setups).find(s=>s.id===id);
    PLAN.scenes[0].setups.push({id:'uN',name:'New',h:'h',shots:[],g:null,tn:false,lt:[{n:'Baby 1K Fresnel',w:1000,role:'Key',gel:'',mod:'',int:100,k:3200,mt:''}],sx:[]});PUT()});await w(900);
  const L=await ev(()=>Object.keys(SEQ.key).find(k=>SEQ.key[k].sp&&SEQ.key[k].sp.su==='uN'));ok('a new setup came in with its light',!!L&&await ev(L=>SEQ.key[L].rows[0].fix[0].n==='Baby 1K Fresnel',L));
  await ev(()=>{SU('uN').lt=[];PUT()});await w(900);
  ok('its last light deleted there: rows stay here',await ev(L=>SEQ.key[L].rows[0].fix.length===1,L));
  ok('the card says Accept empties it',await ev(L=>new RegExp('Accept empties Light ID '+L).test((document.querySelector('.spi-gc')||{}).textContent||''),L));await shot('gs1-card');
  await page.locator('.spi-gc button',{hasText:'Deny'}).click();await w(400);ok('Deny keeps the row, no card',await ev(L=>SEQ.key[L].rows[0].fix.length===1&&!document.querySelector('.spi-gc'),L));
  // picked on purpose
  await ev(()=>{const k=SEQ.key.B;spiUnlink('B')});await w(300);await open();const b=page.locator('.spi-t tbody tr',{hasText:'Light ID B'});await b.locator('input[type=checkbox]').click();await w(200);await b.locator('.spi-keep select').selectOption('r');await w(200);await page.locator('.spi .btn.or').click();await w(900);
  ok('Replace picked on purpose does replace',await ev(()=>SEQ.key.B.rows.every(r=>!r.fix.length&&!r.grip.length)));
}
