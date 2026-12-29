// Script Desk's Location Needs → the Producer's Brief and Scouting (Dec 14). One list, two tools: offered dotted on the set's
// location element (made if the set has none), Essential on Accept, add / reword / remove here goes back to Script Desk
// (g_<id> {n, nx}), fit answers kept through a reword. Every control twice, leave and re-enter, refresh. Cloud harness only.
// Run: STEPS=./needs.mjs node jb.mjs out   (W=1024 · phone: W=390 HH=844)   Blank production: BLANK=1
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const W=page.viewportSize().width;
  const has=s=>page.locator(s).count().then(n=>n>0);
  {const _ok=ok;ok=async(n,c)=>{_ok(n,c);if(!c&&process.env.DBG){console.log('   G',JSON.stringify(await G()));console.log('   EL',JSON.stringify((await R()).el.map(x=>[x.n,x.src,x.req])));console.log('   sdX',JSON.stringify((await R()).sdX))}}}
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw new Error('click '+sel+' · '+x.message.split('\n')[0]);await w(500)}}await w(450)};
  const side=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  const R=()=>ev(()=>GroveHat.rec());const E=async n=>(await R()).el.find(x=>x.n===n);
  const G=()=>ev(async()=>{const g=await CFAccount.collection('scriptdesk').doc('g_s_test').get();return g.exists?g.data():{}});
  const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<(ms||9000)){if(await f())return true;await w(400)}return false};
  const SD=async(needs,gone)=>{await ev(([needs,gone])=>{const h=GroveBoard.handle(),fp='t'+Date.now();/* linked by this person, this copy already taken in */if(PROD){PROD.sd={id:'s_test',title:'T',by:CFAccount.user().uid};PROD.sdApplied=fp;saveNow()}h.put('sdsrc',{t:'sdsrc',ar:'base',w:['sched','seq'],d:{h:fp,id:'s_test',o:{scenes:[],needs,needsGone:gone||[]},up:Date.now()}})},[needs,gone]);await w(2600)};
  const openEl=async n=>{await ev(()=>go('Producer’s Brief'));await w(700);await ev(()=>GroveHat.tab('el'));await w(400);const id=(await E(n)).id;await ev(id=>{(GroveHat._ui().go=GroveHat._ui().go||{})['']=1;GroveHat._ui().open=id;GroveHat.ptab&&GroveHat.ptab('decide')},id);await w(700);return id};
  if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Test')});await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
    await ev(()=>GroveShell.tool('hat'));await w(2500);await ev(()=>go('Producer’s Brief'));await w(900);await ok('blank: the Brief opens, no element made',(await R()).el.length===0);
    await ev(()=>GroveHat.newEl());await w(700);const id=(await R()).el[0].id;await ev(id=>{GroveHat.set(id,'home','LOCATIONS');GroveHat.rqAdd(id,'A stoop')},id);await w(2500);
    ok('blank (no linked script): a typed requirement stays a plain requirement',await R().then(o=>o.el[0].req.length===1&&!o.el[0].req[0].sg));
    ok('blank: the pencil rewords it',await (async()=>{const rid=(await R()).el[0].req[0].id;await ev(([id,rid])=>{GroveHat._ui().open=id;GroveHat.tab('el');GroveHat.rqEdit(id,rid)},[id,rid]);await w(500);await page.fill('#hbRqEd','A wide stoop');await page.keyboard.press('Enter');await w(700);const r=(await R()).el[0].req[0];return r.n==='A wide stoop'&&r.id===rid&&!r.ed})());
    await ev(()=>GroveShell.tool('loc','Scouting'));await w(1800);await ok('blank: Scouting opens, no page error',!errs.length);return}

  // ===== fixture: the sample as a production linked to a Script Desk script whose sets carry needs
  await ev(()=>GroveShell.tool('sched'));await w(2500);
  await ev(()=>{for(const k in S)S[k].src='sd';render();if(typeof saveSoon==='function')saveSoon()});await w(1500);
  const N0=[{set:'Farmhouse – Porch',L:[{id:'n1',x:'wraparound porch',sc:'14',q:'the wraparound porch',ed:0,gEd:0},{id:'n2',x:'screen door',sc:'14',q:'',ed:0,gEd:0}]},{set:'FARM STAND',L:[{id:'n3',x:'gravel lot',sc:'5',q:'',ed:0,gEd:0}]}];
  await SD(N0);
  await ok('a set with needs and no location element in the Brief gets one: To place, home LOCATIONS, serving that set’s scenes',await R().then(o=>{const p=o.el.find(x=>x.src==='set:FARMHOUSE – PORCH'),f=o.el.find(x=>x.src==='set:FARM STAND');return p&&f&&p.n==='Farmhouse – Porch'&&p.home==='LOCATIONS'&&p.tier===''&&p.srv.sc.join()==='14'&&f.srv.sc.join()==='5,11'&&o.el.length===2}));
  await ok('nothing is accepted for her: the needs are offered, not requirements yet',await R().then(o=>o.el.every(x=>x.req.length===0)));
  await w(2500);await ok('made once (no second copy after the next sync)',(await R()).el.length===2);

  // ===== Scouting shows them straight away, dotted, and a place can be read against them
  await ev(()=>GroveShell.tool('loc','Scouting'));await w(2000);
  const rows=()=>ev(()=>GroveHat.fitRows('place',GroveBoard.handle().get('scand~s1').d&&Object.assign({id:'scand~s1'},GroveBoard.handle().get('scand~s1').d),'FARMHOUSE – PORCH').map(f=>({n:f.n,v:f.v,off:!!f.off,key:f.key,lv:f.lv})));
  await ok('Scouting reads the porch’s two needs for the farmhouse before they are accepted',await rows().then(L=>L.length===2&&L.every(f=>f.off&&f.lv==='E')&&L[0].n==='wraparound porch'));
  const pid=(await E('Farmhouse – Porch')).id;
  await ev(k=>GroveScout.fit('scand~s1',k,'m'),pid+'.sd_n1@FARMHOUSE – PORCH');await w(900);
  await ok('Meets marked on “wraparound porch” for that place',await rows().then(L=>L[0].v==='m'));
  await ev(()=>GroveScout.cmp('FARMHOUSE'));await w(1200);
  await shot('needs-scouting-compare');await ok('the compare page has a Requirements row with the dotted needs',await ev(()=>!!document.querySelector('.ef-rows .hb-req.sg')));
  await ev(()=>{GroveScout.rep('scand~s1')});await w(1200);await ev(()=>GroveScout.repArea('FARMHOUSE – PORCH'));await w(800);await ok('the scout report has the same rows under Requirements, Meets lit on the first',await ev(()=>{const r=[...document.querySelectorAll('.ef-row')];return r.length===2&&!!r[0].querySelector('.hb-req.sg')&&!!r[0].querySelector('.ef-seg .on.vm')}));await ev(()=>{const g=document.querySelector('.ef-rows');if(g)g.scrollIntoView({block:'center'})});await w(300);await shot('needs-scouting-report');await ev(()=>GroveScout.back());await w(500);

  // ===== the Brief: dotted chips with Accept / Reject on the set's element
  await ev(()=>GroveShell.tool('hat'));await w(2000);await openEl('Farmhouse – Porch');
  await ok('two dotted chips, each with Accept and Reject',await ev(()=>{const c=[...document.querySelectorAll('.hb-pan .hb-rqs')];return c.length===2&&c.every(x=>x.querySelectorAll('button').length===2)&&/wraparound porch · Essential/.test(c[0].textContent)}));
  await shot('needs-brief-offered');
  await click('.hb-pan .hb-rqs button:text-is("Accept")');
  await ok('Accept: an Essential requirement tied to the need (same id as the Scouting row)',await E('Farmhouse – Porch').then(x=>x.req.length===1&&x.req[0].id==='sd_n1'&&x.req[0].lv==='E'&&x.req[0].sg==='sd:n1'&&x.req[0].set==='FARMHOUSE – PORCH'&&!x.req[0].ed));
  await ok('the Meets marked before accepting is still there',await rows().then(L=>L.find(f=>f.n==='wraparound porch').v==='m'&&!L.find(f=>f.n==='wraparound porch').off));
  for(const lv of ['P','O','E','P','O','E']){await click('.hb-pan .hb-req:not(.sg) button',0);await ok('the level is hers to change → '+lv,(await E('Farmhouse – Porch')).req[0].lv===lv)}
  await ok('nothing to send to Script Desk for an accept or a level',await G().then(g=>!(g.n||[]).length&&!(g.nx||[]).length));

  // ===== reword here: goes to Script Desk, fit answer kept
  await click('.hb-pan .hb-pen');await ok('the pencil opens the words in place',await has('#hbRqEd'));
  await page.fill('#hbRqEd','wraparound po');await ev(()=>render());await w(400);await ev(()=>{const h=GroveBoard.handle();const r=h.get('phb');h.put('phb',Object.assign({},r))});await w(1200);
  await ok('a redraw in the background (a save, a teammate’s change) leaves the words being typed, with the cursor still in them',await ev(()=>{const i=document.getElementById('hbRqEd');return !!i&&i.value==='wraparound po'&&document.activeElement===i}));
  await page.keyboard.press('Escape');await w(500);await ok('Esc leaves it as it was',!(await has('#hbRqEd'))&&(await E('Farmhouse – Porch')).req[0].n==='wraparound porch');
  await click('.hb-pan .hb-pen');await page.fill('#hbRqEd','wraparound porch with a swing');await page.keyboard.press('Enter');await w(2600);
  await ok('Enter keeps the new words on the same requirement',await E('Farmhouse – Porch').then(x=>x.req[0].n==='wraparound porch with a swing'&&x.req[0].id==='sd_n1'&&x.req[0].ed>0));
  await ok('the fit answer is kept through the reword',await rows().then(L=>L.find(f=>f.n==='wraparound porch with a swing').v==='m'));
  await ok('Script Desk is told: the same need id, the new words, its set',await until(()=>G().then(g=>(g.n||[]).length===1&&g.n[0].id==='n1'&&g.n[0].x==='wraparound porch with a swing'&&/^farmhouse – porch$/i.test(g.n[0].set)&&g.n[0].ed>0)));
  await click('.hb-pan .hb-pen');await page.fill('#hbRqEd','wraparound porch, swing');await click('.hb-pan .hb-mean');await w(2600);
  await ok('clicking away keeps it too',(await E('Farmhouse – Porch')).req[0].n==='wraparound porch, swing');
  let ed=(await E('Farmhouse – Porch')).req[0].ed;
  // Script Desk has not taken it in yet: its old words must not undo hers
  await SD(N0);await ok('Script Desk’s older copy does not undo her reword',(await E('Farmhouse – Porch')).req[0].n==='wraparound porch, swing');
  // Script Desk takes it in (gEd = her edit)
  const N1=JSON.parse(JSON.stringify(N0));N1[0].L[0].x='wraparound porch, swing';N1[0].L[0].gEd=ed;await SD(N1);
  await ok('once Script Desk holds it, nothing is waiting',await E('Farmhouse – Porch').then(x=>!x.req[0].ed)&&await until(()=>G().then(g=>!(g.n||[]).length)));
  // reworded in Script Desk
  const N2=JSON.parse(JSON.stringify(N1));N2[0].L[0].x='big wraparound porch';N2[0].L[0].ed=Date.now();await SD(N2);
  await ok('reworded in Script Desk: the Brief shows the new words, level and fit kept',await E('Farmhouse – Porch').then(x=>x.req[0].n==='big wraparound porch'&&x.req[0].lv==='E')&&await rows().then(L=>L.find(f=>f.n==='big wraparound porch').v==='m'));

  // ===== add here: becomes a Location Need in Script Desk for that set
  await page.fill('.hb-pan input[aria-label="Add a requirement"]','South-facing');await page.keyboard.press('Enter');await w(2600);
  const typed=await E('Farmhouse – Porch').then(x=>x.req.find(r=>r.n==='South-facing'));
  await ok('a requirement typed on the set’s element is Essential and waits for Script Desk',typed&&typed.lv==='E'&&/^sd:g/.test(typed.sg)&&typed.gn===1&&typed.ed>0);
  await ok('Script Desk is told to add it to that set',await until(()=>G().then(g=>(g.n||[]).some(t=>t.id===typed.sg.slice(3)&&t.x==='South-facing'&&/^farmhouse – porch$/i.test(t.set)))));
  await page.fill('.hb-pan input[aria-label="Add a requirement"]','south-facing');await page.keyboard.press('Enter');await w(900);
  await ok('typing the same words again adds nothing',(await E('Farmhouse – Porch')).req.filter(r=>/south-facing/i.test(r.n)).length===1);
  await page.fill('.hb-pan input[aria-label="Add a requirement"]','Screen door');await page.keyboard.press('Enter');await w(900);
  await ok('typing the words of an offered need accepts that need (no double)',await E('Farmhouse – Porch').then(x=>x.req.some(r=>r.sg==='sd:n2')&&x.req.length===3));
  const N3=JSON.parse(JSON.stringify(N2));N3[0].L.push({id:typed.sg.slice(3),x:'South-facing',sc:'14',q:'',ed:0,gEd:typed.ed});await SD(N3);
  await ok('once Script Desk holds it, it is an ordinary shared need',await E('Farmhouse – Porch').then(x=>{const r=x.req.find(z=>z.n==='South-facing');return r&&!r.gn&&!r.ed}));

  // ===== remove here: removed in Script Desk too
  await click('.hb-pan .hb-req:not(.sg) .hb-x',1);await ok('first click on ✕ asks Sure?',(await E('Farmhouse – Porch')).req.length===3);
  await click('.hb-pan .hb-req:not(.sg) .hb-x',1);await w(2600);
  await ok('second click removes it here',(await E('Farmhouse – Porch')).req.length===2);
  await ok('and tells Script Desk to remove the same need',await until(()=>G().then(g=>(g.nx||[]).includes(typed.sg.slice(3)))));
  await ok('it is not offered again while Script Desk still lists it',!(await has('.hb-pan .hb-rqs'))&&(await E('Farmhouse – Porch')).req.length===2);
  // reject an offered one (Farm Stand's gravel lot)
  await openEl('Farm Stand');await ok('Farm Stand carries its own need, dotted',await ev(()=>/gravel lot/.test((document.querySelector('.hb-pan .hb-rqs')||{}).textContent||'')));
  await click('.hb-pan .hb-rqs button:text-is("Reject")');await ok('Reject asks Sure? first (it removes it in Script Desk too)',await has('.hb-pan .hb-rqs'));
  await click('.hb-pan .hb-rqs button.sure');await w(2600);
  await ok('rejected: gone here, Script Desk told',!(await has('.hb-pan .hb-rqs'))&&await until(()=>G().then(g=>(g.nx||[]).includes('n3'))));

  // ===== removed in Script Desk: gone here
  const N4=[{set:'FARMHOUSE – PORCH',L:[N3[0].L[1]]}];await SD(N4,['n1']);
  await ok('a need removed in Script Desk leaves the Brief',await E('Farmhouse – Porch').then(x=>x.req.length===1&&x.req[0].sg==='sd:n2'));
  await ok('the log says where it went',await R().then(o=>o.log.some(l=>/removed/.test(l.t)&&/Script Desk/.test(l.why))));

  // ===== deleting the made element: it stays deleted until that set gets a new need
  await openEl('Farm Stand');await click('.hb-pan .gq-fdx button');await click('.hb-pan .hb-ask1 button:text-is("Delete")');await w(2600);
  const N5=N4.concat([{set:'FARM STAND',L:[{id:'n3',x:'gravel lot',sc:'5',q:'',ed:0,gEd:0}]}]);await SD(N5);await w(11000);
  await ok('her delete holds (same needs, no element back)',!(await E('Farm Stand')));
  // (n3 was rejected here; a new need n8 arrives on the set)
  const N6=N4.concat([{set:'FARM STAND',L:[{id:'n8',x:'room to park the truck',sc:'5',q:'',ed:0,gEd:0}]}]);await SD(N6);
  await ok('a new need on that set brings its element back',!!(await E('Farm Stand')));

  // ===== a set whose location is already in the Brief: offered there, nothing made
  await ev(()=>{const h=GroveBoard.handle();const r=h.get('phb');const d=JSON.parse(JSON.stringify(r.d));d.el.push({id:'e_orch',n:'The orchard',home:'LOCATIONS',tier:'Protect',imp:5,lk:'Orchard',srv:{sc:['1','2','9','13'],day:[],el:[]},req:[{id:'o1',n:'Rows and a hilltop',lv:'E'}],pb:{k:''},cw:'',at:Date.now()});h.put('phb',Object.assign({},r,{d}))});await w(900);
  await SD(N6.concat([{set:'ORCHARD – HILLTOP',L:[{id:'n9',x:'clear view east',sc:'13',q:'',ed:0,gEd:0}]}]));
  await ok('the hilltop’s need is offered on the orchard element; no second element',await R().then(o=>!o.el.some(x=>x.src==='set:ORCHARD – HILLTOP'))&&await ev(()=>GroveHat.rec().el.length===3));
  await openEl('The orchard');if(process.env.DBG)console.log('   PAN',await ev(()=>(document.querySelector('.hb-pan')||{textContent:'none'}).textContent.slice(0,600)));await ok('dotted on The Orchard',await ev(()=>[...document.querySelectorAll('.hb-pan .hb-rqs')].some(c=>/clear view east · Essential/.test(c.textContent))));
  await ok('a requirement already typed on that element is shared with Script Desk too',await E('The orchard').then(x=>/^sd:g/.test(x.req[0].sg))&&await until(()=>G().then(g=>(g.n||[]).some(t=>t.x==='Rows and a hilltop'))));
  await shot('needs-brief-orchard');

  // ===== leave and come back, refresh
  await ev(()=>GroveShell.tool('sched'));await w(1500);await ev(()=>GroveShell.tool('hat'));await w(1800);await openEl('Farmhouse – Porch');
  await ok('leave the tool and come back: the porch still has its accepted need',await ev(()=>document.querySelectorAll('.hb-pan .hb-req:not(.sg)').length===1));
  await click('.hb-pan .hb-pen');await ok('the pencil works again after coming back',await has('#hbRqEd'));await page.keyboard.press('Escape');await w(400);
  await page.reload();await page.waitForFunction(()=>window.GroveBoard&&GroveBoard.tool&&GroveBoard.tool()==='hat'&&document.querySelector('.hb,.sqz'),null,{timeout:40000});await w(5000);
  await ok('after a refresh: same elements, same requirements, no doubles',await R().then(o=>o.el.length===3&&o.el.find(x=>x.n==='Farmhouse – Porch').req.length===1));
  await openEl('Farmhouse – Porch');await click('.hb-pan .hb-pen');await ok('the pencil works after a refresh',await has('#hbRqEd'));await page.keyboard.press('Escape');await w(400);
  await shot('needs-brief-accepted');
  await ev(()=>GroveShell.tool('loc','Scouting'));await w(2200);await ok('Scouting after a refresh: no page error',!errs.length);await shot('needs-scouting');
  await ok('no sideways scroll',!(await side()));
  await ok('no page errors',!errs.length);
};
