// screenshots for Arsh: Location Needs in the Brief and Scouting (sample production, cloud harness)
export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const ph=page.viewportSize().width<700;const sfx=ph?'-phone':'';
  await ev(()=>GroveShell.tool('sched'));await w(2500);await ev(()=>{for(const k in S)S[k].src='sd';render()});await w(1200);
  await ev(()=>{const h=GroveBoard.handle();h.put('sdsrc',{t:'sdsrc',ar:'base',w:['sched','seq'],d:{h:'t1',id:'s_test',o:{scenes:[],needs:[{set:'FARMHOUSE – PORCH',L:[{id:'n1',x:'wraparound porch',sc:'14',q:'',ed:0,gEd:0},{id:'n2',x:'screen door',sc:'14',q:'',ed:0,gEd:0},{id:'n3',x:'porch swing',sc:'14',q:'',ed:0,gEd:0}]}],needsGone:[]},up:Date.now()}})});await w(3000);
  const id=await ev(()=>GroveHat.rec().el.find(x=>x.src==='set:FARMHOUSE – PORCH').id);
  await ev(()=>GroveShell.tool('hat'));await w(2000);await ev(()=>go('Producer’s Brief'));await w(700);await ev(id=>{GroveHat.tab('el');(GroveHat._ui().go=GroveHat._ui().go||{})['']=1;GroveHat._ui().open=id;GroveHat.ptab('decide')},id);await w(800);
  const toReq=async()=>{await ev(()=>{const r=document.querySelector('.hb-pan .hb-reqs');if(r)r.scrollIntoView({block:'center'})});await w(400)};
  if(ph)await toReq();await shot('1-brief-offered'+sfx);
  await ev(id=>{GroveHat.rqAcc(id,'sd:n1');GroveHat.rqAcc(id,'sd:n2')},id);await w(900);await ev(id=>GroveHat.rqLv(id,'sd_n2'),id);await w(600);if(ph)await toReq();await shot('2-brief-accepted'+sfx);
  await ev(id=>GroveHat.rqEdit(id,'sd_n1'),id);await w(600);await page.fill('#hbRqEd','wraparound porch, deep enough for two chairs');await w(300);if(ph)await toReq();await shot('3-brief-reword'+sfx);await page.keyboard.press('Enter');await w(900);
  await ev(()=>GroveShell.tool('loc','Scouting'));await w(2000);await ev(()=>GroveScout.rep('scand~s1'));await w(1200);await ev(()=>GroveScout.repArea('FARMHOUSE – PORCH'));await w(800);
  await ev(k=>GroveScout.fit('scand~s1',k,'m'),id+'.sd_n1@FARMHOUSE – PORCH');await w(500);await ev(k=>GroveScout.fit('scand~s1',k,'c'),id+'.sd_n2@FARMHOUSE – PORCH');await w(700);
  await ev(()=>{const g=document.querySelector('.ef-rows');if(g)g.scrollIntoView({block:'center'})});await w(400);await shot('4-scouting-report'+sfx);
  await ev(()=>GroveScout.cmp('FARMHOUSE'));await w(1200);await ev(()=>{const g=document.querySelector('.ef-rows');if(g)g.scrollIntoView({block:'center'})});await w(400);await shot('5-scouting-compare'+sfx);
  ok('no sideways scroll',!(await ev(()=>document.documentElement.scrollWidth>window.innerWidth+2)));ok('no page errors',!errs.length)}
