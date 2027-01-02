// G2, Lights And Gear, on made-up plans in Shot Plot's shapes: a plan from before Step 3, the same plan after it, rows, gear, rentals,
// expendables, a move that waits. STEPS=./g2.mjs CLOCK=12 node jb.mjs out. With the real Shot Plot: g2-e2e.mjs
export default async (page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);const press=async()=>{await page.mouse.move(3,3);await page.mouse.down();await page.mouse.up();await w(100)};
  await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(2000);await press();
  await ev(async()=>{window.LT=(id,n,role,o)=>{const l=Object.assign({n,un:'',w:100,role,gel:'',mod:'',int:100,k:3200,mt:'C-stand'},o||{});if(id)Object.assign(l,{id,nm:l.nm||n+' Full Name',ty:''});return l};
    window.PLAN={id:'p1',title:'Plan',by:'Dana',scenes:[{id:'c6',num:'6',head:'',setups:[{id:'u6',name:'Light ID A',h:'h1',shots:['6A'],g:null,tn:false,lt:[LT('','Baby 1K Fresnel','Key'),LT('','Kino Flo','Fill'),LT('','Kino Flo','Fill')],sx:[]}]},
      {id:'c14',num:'14',head:'',setups:[{id:'u14',name:'Light ID B',h:'h2',shots:[],g:null,tn:false,lt:[LT('','Skypanel S60','Key')],sx:[]}]}]};
    window.PUT=()=>{const h=GroveBoard.handle();PLAN.up=Date.now();h.put('sp~p1',{t:'spsrc',ar:'seq',w:['seq'],d:JSON.parse(JSON.stringify(PLAN))});render()};window.U6=PLAN.scenes[0].setups[0];window.U14=PLAN.scenes[1].setups[0];
    window.NP=()=>GroveNeeds.all().filter(n=>n.sp);window.sps=()=>GroveSPS.build('p1');
    const h=GroveBoard.handle();const st=Object.assign({},h.doc.settings||{},{sp:[{id:'p1',title:'Plan',team:false,by:'x',at:Date.now()}]});h.doc.settings=st;await h.update({settings:st});U6.g={pid:h.id,L:'A'};U14.g={pid:h.id,L:'B'};PUT()});await w(800);
  // ---- a plan from before Step 3, imported
  await ev(()=>{SEQ.key.A.rows=[];render();spiOpen()});await w(300);await page.locator('.spi .btn.or').click();await w(900);
  ok('an older plan comes in as before',await ev(()=>SEQ.key.A.rows.length===2&&SEQ.key.A.rows[1].fix[0].q===2&&!SEQ.key.A.rows[0].ids));
  await ev(()=>{SEQ.key.A.rows[1].pwr=Object.keys(SEQ.pwr)[0]||'px';render()});await w(300);
  const eq0=await ev(()=>JSON.stringify(SEQ.gear.items)),nd0=await ev(()=>GroveNeeds.all().length);
  // the same plan sent by Step 3: same lights, now with ids, one on battery
  await ev(()=>{U6.lt=[LT('l1','Baby 1K Fresnel','Key',{un:'U1',df:'Opal',cir:'C2',h:7,att:'Reflector'}),LT('l2','Kino Flo','Fill',{un:'U2'}),LT('l3','Kino Flo','Fill',{un:'U3',bt:1,bk:'V-Mount'})];U14.lt=[LT('m1','Skypanel S60','Key',{un:'U1',dw:450,w:400})];PUT()});await w(800);
  ok('no card for the newer fields alone',await ev(()=>GroveSPI.pending().length===0));
  ok('rows hold diffusion, circuit, height, the reflector, units and ids',await ev(()=>{const r=SEQ.key.A.rows[0];return r.x.df==='Opal'&&r.x.cir==='C2'&&r.x.h===7&&r.x.att==='Reflector'&&r.un[0]==='U1'&&r.ids[0]==='l1'}),await ev(()=>SEQ.key.A.rows));
  ok('one of two on battery: its own row, and both keep their power source',await ev(()=>{const R=SEQ.key.A.rows.filter(r=>r.fix[0].n==='Kino Flo');return R.length===2&&!R[0].fix[0].bat&&R[1].fix[0].bat===1&&R.every(r=>r.pwr)}));
  ok('the battery one doesn’t count against the circuit',await ev(()=>{const s=lpPower().flatMap(s=>s.lines).find(l=>l.L==='A');return !s||s.w===100}),await ev(()=>lpPower().map(s=>s.lines)));
  ok('the full name shows',await ev(()=>/Kino Flo Full Name/.test(document.querySelector('table.lp').innerText)));ok('real draw',await ev(()=>SEQ.key.B.rows.find(r=>r.ids&&r.ids[0]==='m1')?.fix[0].w===450||!SEQ.key.B.rows.some(r=>r.ids)));
  ok('the plan’s own rows aren’t sent back to place',await ev(()=>!sps().lid.A.rows));
  ok('again: nothing changes',await ev(()=>GroveSPI.sync()===false));
  // the older version sends it again: nothing here is emptied
  await ev(()=>{U6.gl=[{k:'stand',d:'Grip',n:'C-Stand',q:3},{k:'cable',d:'Electric',n:'14/3 Stinger, 25′',q:2}];U6.exp=[{n:'1/2 CTB',q:2,u:'Sheet',k:'gel'},{n:'Gaffer Tape',q:1,u:'Roll',k:'tape'}];U14.exp=[{n:'1/2 CTB',q:1,u:'Sheet',k:'gel'},{n:'Gaffer Tape',q:1,u:'Roll',k:'tape'}];U6.pre=['U1'];U6.rs={from:'Light ID B',fn:'u14',L:[{k:'mv',un:'U1',n:'Baby',t:'U1 Moves'}]};PLAN.rent=[{id:'u_kino',n:'Kino Flo Full Name',q:2,su:['u6']}];PUT()});await w(900);
  ok('Equipment is offered gear by setup',await ev(()=>{const D=eqDiff();return D.W['gl:C-Stand']&&D.W['gl:C-Stand'].q===3&&D.W['gl:C-Stand'].dept==='Grip'&&D.W['gl:14/3 Stinger, 25′'].dept==='Electric'}),await ev(()=>Object.keys(eqDiff().W)));
  ok('on the days it shoots',await ev(()=>+eqDiff().W['gl:C-Stand'].days[4]===3),await ev(()=>eqDiff().W['gl:C-Stand']));
  await ev(()=>{eqSendModal();eqSend()});await w(600);ok('and is a line of the plan',await ev(()=>Object.values(SEQ.gear.items).some(i=>i.key==='gl:C-Stand'&&i.src==='plan'&&i.q===3)));
  ok('a rental, 2, no price',await ev(()=>{const n=NP().find(n=>!n.sp.ex);return n&&n.q===2&&n.src==='rent'&&n.gear&&['Lighting','Electric'].includes(n.dept)}),await ev(()=>NP()));
  ok('expendables: sheets add up, a roll is shared',await ev(()=>{const g=NP().find(n=>n.n==='1/2 CTB'),t=NP().find(n=>n.n==='Gaffer Tape');return g.q===3&&g.u==='Sheet'&&t.q===1&&t.u==='Roll'&&g.dept==='Expendables'}));
  ok('needed where its setups shoot',await ev(()=>{const g=NP().find(n=>n.n==='1/2 CTB');return GroveNeeds.scenesOf(g).join()==='6,14'}));
  ok('what changes between setups is kept',await ev(()=>SEQ.key.A.rs.from==='Light ID B'&&SEQ.key.A.rs.L[0].t==='U1 Moves'));
  const was=await ev(()=>JSON.stringify([SEQ.key.A.rows,SEQ.key.A.rs,SEQ.key.A.pre,NP(),eqDiff().rem.length]));
  await ev(()=>{window.KEEP=JSON.parse(JSON.stringify(PLAN));delete PLAN.rent;for(const u of [U6,U14]){for(const f of ['gl','exp','pre','rs'])delete u[f];u.lt=u.lt.map(l=>{const o={};for(const f of ['n','un','w','role','gel','mod','int','k','mt'])o[f]=l[f];return o})}PUT()});await w(900);
  ok('sent again by the older version: rows, gear and needs stay',await ev(()=>JSON.stringify([SEQ.key.A.rows,SEQ.key.A.rs,SEQ.key.A.pre,NP(),eqDiff().rem.length]))===was,[was,await ev(()=>JSON.stringify([SEQ.key.A.rows,SEQ.key.A.rs,SEQ.key.A.pre,NP(),eqDiff().rem.length]))]);
  await ev(()=>{const K=KEEP;PLAN.rent=K.rent;Object.assign(U6,K.scenes[0].setups[0]);Object.assign(U14,K.scenes[1].setups[0]);PUT()});await w(700);
  // ---- needs by hand
  await press();await ev(()=>{const n=NP().find(n=>n.n==='Gaffer Tape');GroveNeeds.rm(n.id)});await w(400);await ev(()=>{PUT()});await w(500);ok('deleted here: it doesn’t come back',await ev(()=>!NP().some(n=>n.n==='Gaffer Tape')));
  await ev(()=>{const n=NP().find(n=>n.n==='1/2 CTB');GroveNeeds.set(n.id,'q',5)});await ev(()=>{U6.exp[0].q=4;PUT()});await w(500);ok('a count typed here stays when the plan’s changes',await ev(()=>NP().find(n=>n.n==='1/2 CTB').q===5));
  await ev(()=>{delete U6.exp;delete U14.exp;PUT()});await w(500);ok('dropped after that: Needs Review',await ev(()=>!!NP().find(n=>n.n==='1/2 CTB').sp.gone));
  await ev(()=>GroveShell.tool('needs','Needs'));await w(1200);ok('on the Needs page',await ev(()=>/Needs Review/.test(document.querySelector('#main .nx').innerText)));ok('with its unit',await ev(()=>/5 Sheets/.test(document.querySelector('#main .nx').innerText)));await shot('g2-needs');
  for(let i=0;i<2;i++){await page.locator('.nx-gb',{hasText:'Needs Review'}).click();await w(200)}ok('opens and closes',await page.locator('button[onclick*="planKeep"]').first().isVisible());
  await page.locator('button[onclick*="planKeep"]',{hasText:'Keep'}).click();await w(400);ok('Keep: it is an ordinary need now',await ev(()=>GroveNeeds.all().some(n=>n.n==='1/2 CTB'&&!n.sp)&&!document.querySelector('button[onclick*="planKeep"]')));
  await ev(()=>{delete PLAN.rent;PUT()});await w(500);ok('a rental nobody touched goes with the plan',await ev(()=>!NP().some(n=>!n.sp.ex)));
  await press();await ev(()=>{GroveNeeds.add('Lighting','Kino Flo Full Name',{gear:true,src:'rent'});PLAN.rent=[{id:'u_kino',n:'Kino Flo Full Name',q:1,su:['u6']}];PUT()});await w(500);ok('one typed by hand already: that is the line, not a second one',await ev(()=>GroveNeeds.all().filter(n=>/Kino Flo/.test(n.n)).length===1));
  await ev(()=>{delete PLAN.rent;PUT()});await w(400);ok('and it waits for a decision, never deleted',await ev(()=>GroveNeeds.all().some(n=>/Kino Flo/.test(n.n)&&n.sp.gone)));
  // ---- rows of her own beside the plan's
  await ev(()=>GroveShell.tool('seq','Lighting Plan'));await w(1200);await press();
  await ev(()=>{const R=[{role:['Key'],fix:[Object.assign(lpFixNewRow('Tweenie',2)),Object.assign(lpFixNewRow('Inky',1))],grip:['Flag'],gel:['1/2 CTO','216 Diffusion'],dim:'50%, 3200K',mount:'Light Stand',pwr:''}];SEQ.key.C.rows=R;render()});await w(300);
  const idT=await ev(()=>SEQ.key.C.rows[0].fix.map(f=>f.id));ok('two lights in one row go as two, with one id each',await ev(ids=>{const r=sps().lid.C.rows;return r.length===2&&r[0].id===ids[0]&&r[0].q===2&&r[0].gel==='1/2 CTO'&&r[0].lvl==='50%'&&r[0].mt==='Light Stand'&&/Flag/.test(r[0].note)&&/216/.test(r[0].note)&&/3200K/.test(r[0].note)&&!/\$|price/i.test(JSON.stringify(r))},idT),await ev(()=>sps().lid.C.rows));
  await ev(async()=>{const h=GroveBoard.handle();PLAN.scenes[1].setups.push(window.UC={id:'uC',name:'Light ID C',h:'h3',shots:[],g:{pid:h.id,L:'C'},tn:false,lt:[LT('t1','Tweenie','Key',{un:'U1',nm:'Tweenie 650W',gel:'1/2 CTO',int:50})],sx:[]});PUT()});await w(500);
  const typed=await ev(ids=>{UC.lt[0].rid=ids[0];PUT();return 1},idT);await w(500);
  ok('one placed before any import',await ev(ids=>{const R=SEQ.key.C.rows;return R.some(r=>r.rid===ids[0]&&r.un[0]==='U1'&&r.fix[0].nm==='Tweenie 650W')&&R.some(r=>!r.rid&&r.fix.length===2&&r.fix[0].q===1)},idT),await ev(()=>SEQ.key.C.rows));
  ok('its row still goes over as two',await ev(()=>sps().lid.C.rows[0].q===2));
  await ev(ids=>{const f=SEQ.key.C.rows.flatMap(r=>r.rid?[]:r.fix).find(f=>f.id===ids[0]);f.q=3;render()},idT);await w(300);ok('two more typed here: four in all',await ev(()=>sps().lid.C.rows[0].q===4),await ev(()=>[sps().lid.C.rows,SEQ.key.C.hold]));
  await ev(ids=>{const f=SEQ.key.C.rows.flatMap(r=>r.rid?[]:r.fix).find(f=>f.id===ids[0]);f.q=1;render()},idT);await w(300);
  await ev(ids=>{UC.lt.push(LT('t2','Tweenie','Key',{un:'U2',rid:ids[0],nm:'Tweenie 650W',gel:'Full CTO'}));PUT()},idT);await w(500);ok('both placed, two gels: two rows, U1 and U2',await ev(ids=>SEQ.key.C.rows.filter(r=>r.rid===ids[0]).map(r=>r.un.join()+r.gel[0]).join('|')==='U11/2 CTO|U2Full CTO'&&!SEQ.key.C.rows.some(r=>r.fix.some(f=>f.id===ids[0])),idT),await ev(()=>SEQ.key.C.rows));
  await ev(()=>lpDup('C'));await w(400);ok('a duplicate is a row of its own, off the plan',await ev(ids=>{const L=Object.keys(SEQ.key).at(-1),k=SEQ.key[L];return k.rows.every(r=>!r.rid&&!r.ids)&&!k.hold&&k.rows.flatMap(r=>r.fix).every(f=>f.id&&!ids.includes(f.id))},idT),await ev(()=>SEQ.key[Object.keys(SEQ.key).at(-1)]));await ev(()=>{closeModal();lpDel(Object.keys(SEQ.key).at(-1))});
  await ev(()=>{UC.lt=[];PUT()});await w(500);ok('all off the plan: one row, both lights, as typed',await ev(ids=>{const R=SEQ.key.C.rows;return R.length===1&&R[0].fix.length===2&&R[0].fix.find(f=>f.id===ids[0]).q===2&&R[0].gel.join()==='1/2 CTO,216 Diffusion'&&!SEQ.key.C.hold},idT),await ev(()=>SEQ.key.C));
  // a light for one shot, with one typed there by hand
  await ev(()=>{const x=Object.values(SEQ.shots).find(x=>x.light==='C');window.X1=x.id;x.gne=['Hazer'];UC.sx=[{id:'sC',num:x.sc+x.sh,d:'',g:{pid:GroveBoard.handle().id,id:x.id,b:{},p:{}},ge:[LT('g1','Dedo','Eye light',{nm:'Dedo DLH4'}),LT('g2','Dedo','Eye light',{nm:'Dedo DLH4'})]}];PUT()});await w(500);
  ok('a light for one shot: its G&E, never the Light ID’s rows',await ev(()=>SEQ.shots[X1].gne.join()==='Hazer,Dedo DLH4'&&!JSON.stringify(SEQ.key.C.rows).includes('Dedo')),await ev(()=>SEQ.shots[X1]));ok('two of it count as two in Equipment',await ev(()=>eqDiff().W['fix:Dedo DLH4'].q===2),await ev(()=>eqDiff().W['fix:Dedo DLH4']));
  await ev(()=>{SEQ.shots[X1].gne=['Hazer'];render();PUT()});await w(400);ok('taken off there by hand, it stays off',await ev(()=>SEQ.shots[X1].gne.join()==='Hazer'));await ev(()=>{delete UC.sx[0].ge;PUT()});await w(400);ok('gone from the plan: hers stays',await ev(()=>SEQ.shots[X1].gne.join()==='Hazer'&&!SEQ.shots[X1].gsp));
  // natural light
  await ev(()=>{SEQ.key.C.rows=[];SEQ.key.C.nat=false;UC.nat=1;PUT()});await w(400);ok('lit by window and sky only: natural light',await ev(()=>SEQ.key.C.nat===true));await ev(()=>{delete UC.nat;UC.lt=[LT('n1','Tweenie','Key')];PUT()});await w(400);ok('a light added: not any more',await ev(()=>SEQ.key.C.nat===false));
  await ev(()=>{SEQ.key.C.rows=[{role:[],fix:[lpFixNewRow('Inky',1)],grip:[],gel:[],dim:'',mount:'',pwr:''}];UC.lt=[];UC.nat=1;PUT()});await w(400);ok('not while a light typed here waits to be placed',await ev(()=>SEQ.key.C.nat===false));
  // Pre-Rig on a day that hasn't started; a tracked day keeps what it had
  await press();await ev(()=>{const x=Object.values(SEQ.shots).find(x=>x.light==='A');seqMove(x.id,5)});await w(400);ok('Pre-Rig on each day the setup shoots',await ev(()=>SEQ.days[5].pre[0].L==='A'&&SEQ.days[5].pre[0].u[0].un==='U1'&&!SEQ.days[4].pre),await ev(()=>[4,5].map(d=>SEQ.days[d].pre)));
  // GS46: a scene moved on the Board waits; what Shot Plot reads is still the agreed day
  const day0=await ev(()=>JSON.stringify([sps().day,Object.values(sps().shots).map(s=>s.on)]));
  const mv=await ev(()=>{GroveSeqSync.incoming&&GroveSeqSync.incoming(true);const f=Object.keys(BOARD).find(d=>BOARD[d].some(r=>r.t==='STRIP'&&String(r.sc)==='14'));const i=BOARD[f].findIndex(r=>r.t==='STRIP'&&String(r.sc)==='14');const [r]=BOARD[f].splice(i,1);const at=BOARD[2].findIndex(r=>r.t==='STRIP');BOARD[2].splice(Math.max(0,at),0,r);GroveCache.bump();render();return {f,wait:dayBoard()!==BOARD}});await w(600);
  ok('the move waits',mv.wait,mv);const day1=await ev(()=>JSON.stringify([sps().day,Object.values(sps().shots).map(s=>s.on)]));ok('places, calls, times and orders stay the agreed ones',day1===day0,[day0,day1]);
  // refresh
  await w(2500);const SORT=()=>ev(()=>JSON.stringify([SEQ.key.A,SEQ.key.C],(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,q)=>{a[q]=v[q];return a},{}):v));const j=await SORT();await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.handle&&GroveBoard.handle()&&typeof SEQ!=='undefined'&&SEQ.key&&SEQ.key.A,null,{timeout:60000});await w(3500);ok('refresh: the same',await SORT()===j);
  // unlinked: everything stays, and can be typed in again
  await press();await ev(async()=>{const h=GroveBoard.handle();const st=Object.assign({},h.doc.settings,{sp:[]});h.doc.settings=st;await h.update({settings:st});render()});await w(600);ok('unlinked: rows, rentals and needs stay',await ev(()=>SEQ.key.A.rows.length>=3&&GroveNeeds.all().some(n=>n.sp)));
  ok('no gray and no page wider than the screen',await ev(()=>document.documentElement.scrollWidth<=innerWidth+1));await shot('g2-end')};
