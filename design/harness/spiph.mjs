// phone 390 px: import list + a waiting card
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(2500);
  await ev(async()=>{window.LT=(n,w,role,o)=>Object.assign({n,w,role,gel:'',mod:'',int:100,k:3200,mt:'C-stand'},o||{});
    window.PLAN={id:'plan1',title:'Plot',up:Date.now(),by:'Dana',scenes:[{id:'c6',num:'6',head:'INT. FARMHOUSE – JUNE’S ROOM – NIGHT',setups:[{id:'u6',name:'Light ID A',h:'h',shots:['6A','6B','6C'],g:null,tn:false,lt:[LT('Baby 1K Fresnel',1000,'Key')],sx:[{id:'a',num:'6A'},{id:'b',num:'6B'},{id:'c',num:'6C'}]}]},
      {id:'c7',num:'7',head:'EXT. ORCHARD – BARN – DAY',setups:[{id:'u7',name:'Setup 1',h:'h',shots:['7A'],g:null,tn:false,lt:[LT('Aputure 300d II',350,'Key')],sx:[{id:'d',num:'7A',d:'Walks',sz:'MS',mv:'Static'}]}]}]};
    window.PUT=()=>{const h=GroveBoard.handle();PLAN.up=Date.now();h.put('sp~plan1',{t:'spsrc',ar:'seq',w:['seq'],d:JSON.parse(JSON.stringify(PLAN))});render()};
    const h=GroveBoard.handle();const st=Object.assign({},h.doc.settings||{},{sp:[{id:'plan1',title:'Plot',team:false,by:'x',at:Date.now()}]});h.doc.settings=st;await h.update({settings:st});PUT()});await w(800);
  for(let i=0;i<2;i++){await page.locator('.sqbar button',{hasText:'Import From Shot Plot'}).click();await w(500);ok('phone: list opens '+(i+1),await ev(()=>!!document.querySelector('.spi-t')));
    ok('phone: list fits the width',await ev(()=>document.querySelector('.spi').getBoundingClientRect().right<=window.innerWidth+1));if(i===0){await shot('ph1-list');await page.locator('.spi .btn',{hasText:'Cancel'}).click();await w(300)}}
  await page.locator('.spi .btn.or').click();await w(800);ok('phone: imported',await ev(()=>SEQ.key.A.sp&&SEQ.key.D&&SEQ.key.D.sp));
  await ev(()=>{PLAN.scenes[0].setups[0].sx.pop();PLAN.scenes[0].setups[0].shots.pop();PUT()});await w(800);
  ok('phone: card shows',await ev(()=>!!document.querySelector('.spi-gc')));
  ok('phone: card fits',await ev(()=>document.querySelector('.spi-gc').getBoundingClientRect().width<=window.innerWidth));
  await shot('ph2-card');
  for(let i=0;i<2;i++){const b=page.locator('.spi-gc button',{hasText:'Ignore'});if(await b.count()){await b.click();await w(400)}ok('phone: ignore '+(i+1),await ev(()=>!!document.querySelector('.spk-wait')))}
  await page.locator('.spi-wait summary').click();await w(600);await ev(()=>render());await w(300);ok('phone: Waiting stays open through a redraw',await ev(()=>document.querySelector('.spi-wait').open));await page.locator('.spk-wait button',{hasText:'Accept'}).click();await w(500);
  ok('phone: accepted',await ev(()=>!document.querySelector('.spi-gc')&&Object.values(SEQ.shots).find(x=>x.sc+x.sh==='6C').light===''));
}
