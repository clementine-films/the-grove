// BD45, BD55 / BD56, SY9, SY39 (Dec 21). STEPS=./t2.mjs node jb.mjs out
export default async function(page,ok,shot,errs){const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
 const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1300)};
 // ---------- BD45: a gear need whose Equipment line was deleted is flagged
 await tool('needs','Gear');
 const id=await ev(()=>{const h=GroveBoard.handle();const id='nd~t45';h.put(id,{t:'nd',ar:'needs',w:['needs'],d:{n:'Steadicam vest',q:1,dept:'Camera',src:'rent',st:1,gear:true,gk:'gone-line',at:Date.now()}});return id});
 await w(800);await tool('needs','Gear');const fl=page.locator('.nd-tg,#main .nx-rw',{hasText:/its equipment line was deleted|Equipment Line Deleted/i});
 ok('BD45: the need is flagged',await fl.count()===1);await shot('bd45');
 for(const t of [1,2]){if(t===2){await ev(()=>{const h=GroveBoard.handle();const r=h.get('nd~t45');const d=Object.assign({},r.d,{gk:'gone-line'});delete d.gkWas;h.put('nd~t45',{t:'nd',ar:'needs',w:['needs'],d})});await w(500);await tool('needs','Gear')}
  await page.locator('#main button',{hasText:/^Keep( It)?$/}).first().click();await w(700);
  const r=await ev(()=>GroveBoard.handle().get('nd~t45').d);ok(`Keep It keeps the need and drops the old link (${t})`,!r.gk&&r.gkWas==='gone-line'&&!r.cut);ok(`flag gone (${t})`,await fl.count()===0)}
 await ev(()=>{const h=GroveBoard.handle();const r=h.get('nd~t45');h.put('nd~t45',{t:'nd',ar:'needs',w:['needs'],d:Object.assign({},r.d,{gk:'gone-line'})})});await w(500);await tool('needs','Gear');
 await page.locator('#main button',{hasText:/^(Cut It|Remove)$/}).first().click();await w(700);ok('Cut It cuts it',await ev(()=>!!GroveBoard.handle().get('nd~t45').d.cut));
 await tool('needs','Needs');await tool('needs','Gear');ok('still right after leaving and coming back',await fl.count()===0);
 // ---------- BD55 / BD56: a Props lead changes only Props
 const L=await ev(async()=>{const h=GroveBoard.handle();const crew=GrovePeople.all().filter(p=>p.kind==='crew');const me=crew.find(p=>(p.roles||[]).some(r=>/prop/i.test(r.title||'')))||crew[0];
   const rc=h.get('needs');const cfg=Object.assign({lead:{},ign:{},gign:{},glink:{},drop:[]},rc&&rc.d?JSON.parse(JSON.stringify(rc.d)):{});cfg.lead=Object.assign({},cfg.lead,{Props:[me.id]});h.put('needs',{t:'needs',ar:'needs',w:['needs'],d:cfg});
   await new Promise(r=>setTimeout(r,400));
   const io=h.isOwner,mb=h.member,lv=h.level;h.isOwner=()=>false;h.member=()=>({n:me.name,name:me.name,b:true,ed:['needs'],a:{needs:'e'}});h.level=()=>'e';
   const allDepts=[...new Set(Object.keys(EL).map(k=>EL[k].cat))];const before=h.all('nd').length;let gearAdded=null;try{GroveNeeds.sdAll();await new Promise(r=>setTimeout(r,500));const after=h.all('nd').filter(x=>x.d&&x.d.at&&Date.now()-x.d.at<5000&&x.id!=='nd~t45');
     SEQ.gear=SEQ.gear||{items:{}};SEQ.gear.items=SEQ.gear.items||{};SEQ.gear.items.camT={name:'Alexa Mini',q:1,dept:'Camera'};const SG=SEQ.gear.items;const cam=Object.keys(SG).find(k=>SG[k].dept==='Camera'&&!SG[k].hide);const n0=h.all('nd').length;if(cam)GroveNeeds.gearSrc(cam);await new Promise(r=>setTimeout(r,300));gearAdded=h.all('nd').length-n0;
     GroveShell.tool('needs','Gear');await new Promise(r=>setTimeout(r,900));const gearRows=document.querySelectorAll('#main tr.r,#main .nx-rw').length;
     return {allDepts,me:me.name,depts:[...new Set(after.map(x=>x.d.dept))],gearAdded,gearRows,cam:!!cam}}finally{h.isOwner=io;h.member=mb;h.level=lv;const n0=h.all('nd').length;GroveNeeds.gearSrc('camT');await new Promise(r=>setTimeout(r,300));window._ownerAdd=h.all('nd').length-n0}});
 const oa=await ev(()=>window._ownerAdd);ok('the owner can still source it',oa===1);
 console.log('   ',JSON.stringify(L));ok('Add All by a Props lead adds Props only',L.depts.every(d=>d==='Props'));ok("a Props lead can't source Camera gear",L.gearAdded===0);ok('the Gear page shows a Props lead no camera gear',L.gearRows===0);
 // ---------- SY9: cast only in an Added scene is on the DPR and Wrap
 const y=await ev(()=>{const d=1;const on=new Set(GroveCall.model(d).cast.map(x=>String(x.ck)));const sc=Object.keys(S).find(k=>(S[k].cast||[]).some(c=>!on.has(String(c))));if(!sc)return null;
   const ck=String(S[sc].cast.find(c=>!on.has(String(c))));GroveDPR.wsAdd?null:null;return {sc,ck}});
 if(y){await tool('dpr');await ev(()=>GroveDPR.day&&GroveDPR.day(1));await w(800);await ev(sc=>GroveDPR.wsAdd(sc),y.sc);await w(900);
  const rows=await ev(()=>GroveDPR.castTimes(1).map(r=>r.key));ok('SY9: the added scene\'s cast is on the DPR',rows.includes('c'+y.ck));console.log('   ',JSON.stringify(y),rows.join(','));await shot('sy9');
  await ev(sc=>GroveDPR.wsAddDel(sc),y.sc);await w(700);ok('taking the added scene off takes them off',!(await ev(()=>GroveDPR.castTimes(1).map(r=>r.key))).includes('c'+y.ck))}
 else ok('(every cast member already works Day 1)',true);
 // ---------- SY39: Pace Record Remove keeps the averages; Put Back
 await ev(async()=>{const c=CFAccount.collection('grove');await c.doc('pace_tst').set({kind:'pace',pid:'tst',title:'Test Pace Film',nDays:2,days:[{n:1,iso:'2026-11-01',w:5}],u:{wrap:{a:5,e:0,n:1}},fit:{},cat:[],typ:{},notes:[],crew:[]})});
 await ev(()=>GroveShell.home?GroveShell.home():GroveHome.render());await w(1500);await ev(()=>GroveHome.tab('pace'));await w(2500);await shot('pace');
 ok('Pace Record lists the production',await page.locator('.pr-row',{hasText:'Test Pace Film'}).count()===1);
 for(const t of [1,2]){await ev(()=>GroveHome.prRemove('tst'));await w(400);await page.locator('#mdl button',{hasText:'Remove'}).click();await w(1200);
  ok(`removed (${t})`,await page.locator('.pr-row',{hasText:'Test Pace Film'}).count()===0);await page.locator('.pr-gone summary').click();await w(300);await shot('pace-removed');
  await page.locator('.pr-gone button',{hasText:'Put Back'}).click();await w(1500);ok(`Put Back brings its averages back (${t})`,await page.locator('.pr-row',{hasText:'Test Pace Film'}).count()===1)}
 const doc=await ev(async()=>(await CFAccount.collection('grove').doc('pace_tst').get()).data());ok('the account copy kept its days',doc.days&&doc.days.length===1&&doc.gone===false);
 await ev(()=>GroveHome.prRemove('tst'));await w(400);await page.locator('#mdl button',{hasText:'Remove'}).click();await w(1200);
 await page.reload();await w(6000);await ev(()=>GroveHome.tab('pace'));await w(2500);ok('after refresh it stays removed and can be put back',await page.locator('.pr-row',{hasText:'Test Pace Film'}).count()===0&&await page.locator('.pr-gone',{hasText:'Test Pace Film'}).count()===1);
 ok('no errors',!errs.length);if(errs.length)console.log(errs.join('\n').slice(0,1500))}
