// Place requirements (Dec 21, agreed 12:51 AM + her answers): written ONCE on the place, shared by all its sets; set-only only where a set
// needs something extra; a Script Desk need lands set-only and becomes shared when every set of the place has it; marks kept.
// Run: STEPS=./place.mjs node jb.mjs out   (W=1280 HH=800 · phone W=390 HH=844 · BLANK=1)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const W=page.viewportSize().width;
  const has=s=>page.locator(s).count().then(n=>n>0);
  const click=async(sel,n)=>{for(let k=0;k<3;k++){try{const l=page.locator(sel).nth(n||0);await l.scrollIntoViewIfNeeded({timeout:4000});await l.click({timeout:4000});break}catch(x){if(k===2)throw new Error('click '+sel+' · '+x.message.split('\n')[0]);await w(500)}}await w(500)};
  const R=()=>ev(()=>GroveHat.rec());const LE=async()=>(await R()).el.filter(x=>x.home==='LOCATIONS');
  const C=id=>ev(id=>Object.assign({id},GroveShell.handle().get(id).d),id);
  const G=()=>ev(async()=>{const g=await CFAccount.collection('scriptdesk').doc('g_s_test').get();return g.exists?g.data():{}});
  const side=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  const SD=async(needs,gone)=>{await ev(([needs,gone])=>{const h=GroveBoard.handle(),fp='t'+Date.now();/* linked by this person, this copy already taken in */if(PROD){PROD.sd={id:'s_test',title:'T',by:CFAccount.user().uid};PROD.sdApplied=fp;saveNow()}h.put('sdsrc',{t:'sdsrc',ar:'base',w:['sched','seq'],d:{h:fp,id:'s_test',o:{scenes:[],needs,needsGone:gone||[]},up:Date.now()}})},[needs,gone]);await w(2600)};
  const brief=async()=>{await ev(()=>GroveShell.tool('hat'));await w(1800);await ev(()=>go('Producer’s Brief'));await w(900);await ev(()=>GroveHat.tab('el'));await w(600)};
  const openEl=async id=>{await ev(id=>{GroveHat._ui().grp['']=1;GroveHat._ui().open=id;GroveHat.tab('el')},id);await w(800);await ev(()=>GroveHat.ptab&&GroveHat.ptab('decide'));await w(500)};
  const rep=async(id,ar)=>{await ev(()=>GroveShell.tool('loc','Scouting'));await w(1800);await ev(id=>GroveScout.rep(id),id);await w(1200);if(ar){await ev(a=>GroveScout.repArea(a),ar);await w(700)}};
  const rows=(id,ex)=>ev(([id,ex])=>{const d=GroveShell.handle().get(id).d;return GroveHat.fitRows('place',Object.assign({id},d),ex).map(f=>({n:f.n,v:f.v,key:f.key,lv:f.lv,area:f.area,off:!!f.off}))},[id,ex]);
  const K='FARMHOUSE – KITCHEN',J='FARMHOUSE – JUNE\'S ROOM',P='FARMHOUSE – PORCH';

  if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Place')});await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Place'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
    await brief();await ok('blank: the Brief opens with no element',(await R()).el.length===0);
    await ev(()=>GroveHat.newEl());await w(700);const id=(await R()).el[0].id;await ev(id=>{GroveHat.set(id,'home','LOCATIONS')},id);await w(600);await openEl(id);
    await page.fill('input[aria-label="Add a requirement"]','A stoop');await page.keyboard.press('Enter');await w(1200);
    await ok('blank: a requirement on a place with no sets is a plain requirement, no set picker',await R().then(o=>o.el[0].req.length===1&&!o.el[0].req[0].only)&&!(await has('.hb-scp')));
    await ev(()=>GroveShell.tool('loc','Scouting'));await w(1800);await ev(()=>GroveScout.newCand());await w(800);await shot('place-blank-scout');
    await ok('blank: Scouting opens, no page error, no sideways scroll',!errs.length&&!(await side()));return}

  // ===== fixture: three set elements for the farmhouse sets, the same words on all three, one extra on the kitchen; marks per set
  await brief();
  await ev(([K,J,P])=>{const h=GroveShell.handle();const d=GroveHat.rec();const sc=k=>Object.keys(S).filter(s=>String(S[s].set).toUpperCase()===k);
    const mk=(id,k,n,req)=>({id,n,home:'LOCATIONS',tier:'',imp:null,src:'set:'+k,srv:{sc:sc(k),day:[],el:[]},req,pb:{k:''},cw:'',at:Date.now()});
    d.el.push(mk('e_k',K,'Farmhouse – Kitchen',[{id:'k1',n:'Quiet road',lv:'P'},{id:'k2',n:'Gas stove',lv:'E'},{id:'k3',n:'Room for camera',lv:'P'}]));
    d.el.push(mk('e_j',J,'Farmhouse – June’s Room',[{id:'j1',n:'Quiet road',lv:'E'},{id:'j2',n:'Room for camera',lv:'O'}]));
    d.el.push(mk('e_p',P,'Farmhouse – Porch',[{id:'p1',n:'quiet road',lv:'P'},{id:'p2',n:'Covered porch',lv:'E'}]));
    h.put('phb',{t:'phb',ar:'hat',w:['hat'],d});
    const c=h.get('scand~s1');const x=JSON.parse(JSON.stringify(c.d));x.fit={['e_k.k1@'+K]:'m',['e_p.p1@'+P]:'c',['e_k.k2@'+K]:'m',['e_p.p2@'+P]:'x'};h.put('scand~s1',Object.assign({},c,{d:x}))},[K,J,P]);
  await w(600);await ev(()=>GroveHat.tab('el'));await w(3200);
  // ===== the merge
  let L=await LE();const F=L.find(x=>(x.pl||[]).length);
  await ok('the three set elements become one place element (Kitchen, June’s Room and Porch share Hollow Creek farmhouse)',L.length===1&&!!F&&['e_k','e_j','e_p'].includes(F.id)&&F.pl.length===3);
  await ok('named for the place: “Farmhouse”',F&&F.n==='Farmhouse');
  // her answer (Dec 21, 3:50 AM): the common start until the place is locked, then the locked location's name; a name she types stays
  {const c0=await C('scand~s1');
    await ev(()=>{const h=GroveShell.handle();const c=h.get('scand~s1');h.put('scand~s1',Object.assign({},c,{d:Object.assign({},c.d,{stage:'Locked',loc:'Hollow Creek Farmhouse'})}))});await w(2500);
    await ok('locked: the place element takes the locked location’s name ('+(await LE())[0].n+')',(await LE())[0].n==='Hollow Creek Farmhouse');
    await ev(()=>{const h=GroveShell.handle();const c=h.get('scand~s1');h.put('scand~s1',Object.assign({},c,{d:Object.assign({},c.d,{stage:'Scouting'})}))});await w(2500);
    await ok('unlocked again: back to the common start “Farmhouse”',(await LE())[0].n==='Farmhouse');
    await ev(id=>GroveHat.set(id,'n','The Farm'),F.id);await w(800);
    await ev(()=>{const h=GroveShell.handle();const c=h.get('scand~s1');h.put('scand~s1',Object.assign({},c,{d:Object.assign({},c.d,{stage:'Locked'})}))});await w(2500);
    await ok('a name she typed stays when the place is locked',(await LE())[0].n==='The Farm');
    await ev(([s,l])=>{const h=GroveShell.handle();const c=h.get('scand~s1');const d=Object.assign({},c.d,{stage:s});if(l==null)delete d.loc;else d.loc=l;h.put('scand~s1',Object.assign({},c,{d}))},[c0.stage,c0.loc==null?null:c0.loc]);await w(2000);
    await ev(id=>{const o=GroveHat.rec();const x=o.el.find(z=>z.id===id);x.n='Farmhouse';x.nA=1;GroveShell.handle().put('phb',{t:'phb',ar:'hat',w:['hat'],d:o})},F.id);await w(1500)}
  const byN=n=>F.req.filter(r=>r.n.toLowerCase()===n.toLowerCase());
  await ok('“Quiet road” on every set: ONE shared requirement, the strongest level (Essential)',byN('quiet road').length===1&&!byN('quiet road')[0].only&&byN('quiet road')[0].lv==='E');
  await ok('“Gas stove” only the Kitchen had: set-only, Kitchen',byN('gas stove').length===1&&JSON.stringify(byN('gas stove')[0].only)===JSON.stringify([K]));
  await ok('“Room for camera” on two of three: one requirement for those two sets, the stronger level',byN('room for camera').length===1&&byN('room for camera')[0].only.length===2&&byN('room for camera')[0].lv==='P');
  await ok('the old element ids still find the place (links from decisions)',await ev(()=>{const o=GroveHat.rec();return ['e_k','e_j','e_p'].every(id=>(o.elTo||{})[id]||o.el.some(x=>x.id===id))}));
  // ===== marks kept: the Kitchen's Meets and the Porch's Close on “Quiet road” → one mark, the worse
  let RW=await rows('scand~s1','');const q=RW.filter(f=>/quiet road/i.test(f.n));
  await ok('Scouting asks “Quiet road” once for the farmhouse, not per set',q.length===1&&q[0].area==='');
  await ok('the marks already made are kept: Meets on the Kitchen and Close on the Porch read as one Close (the worse)',q[0]&&q[0].v==='c');
  await ok('“Gas stove” is asked for the Kitchen only, its Meets kept',RW.filter(f=>/gas stove/i.test(f.n)).length===1&&RW.find(f=>/gas stove/i.test(f.n)).area===K&&RW.find(f=>/gas stove/i.test(f.n)).v==='m');
  await ok('“Covered porch” (Porch only) keeps its Misses on the Porch',RW.find(f=>/covered porch/i.test(f.n)).v==='x'&&RW.find(f=>/covered porch/i.test(f.n)).area===P);
  // ===== the Brief
  await openEl(F.id);await shot('place-brief');
  await ok('the Brief shows each requirement once: four chips',await ev(()=>document.querySelectorAll('.hb-pan .hb-reqs > .hb-req').length)===4);
  await ok('each chip says which sets it is for: “All sets” on Quiet road, “Kitchen” on Gas stove',await ev(()=>{const t=[...document.querySelectorAll('.hb-pan .hb-req')].map(x=>x.textContent);return t.some(s=>/Quiet road · Essential/.test(s)&&/All sets/.test(s))&&t.some(s=>/Gas stove · Essential/.test(s)&&/Kitchen/.test(s))}));
  const chip=n=>`.hb-pan .hb-req:has(button:text-matches("^${n}"))`;
  for(const lv of ['P','O','E','P','O','E']){await click(chip('Quiet road')+' button:first-child');await ok('the level is set once for the place → '+lv,(await LE())[0].req.find(r=>/quiet road/i.test(r.n)).lv===lv)}
  // which sets: open the picker, add the Porch to Gas stove, take it back out, then All sets, then back to the Kitchen
  await click(chip('Gas stove')+' .hb-scp');await ok('clicking the sets opens the picker under the chips',await has('.hb-scrow'));
  await shot('place-brief-sets');
  await click('.hb-scrow button:text-is("Porch")');await ok('Porch added: Gas stove is for the Kitchen and the Porch',await LE().then(L=>JSON.stringify(L[0].req.find(r=>/gas stove/i.test(r.n)).only.sort())===JSON.stringify([K,P].sort())));
  await ok('the picker stays open after a click',await has('.hb-scrow'));
  await click('.hb-scrow button:text-is("Porch")');await ok('clicked again: back to the Kitchen only',await LE().then(L=>JSON.stringify(L[0].req.find(r=>/gas stove/i.test(r.n)).only)===JSON.stringify([K])));
  await click('.hb-scrow button:text-is("Kitchen")');await ok('the last set can’t be taken out (All sets is the way to share it)',await LE().then(L=>JSON.stringify(L[0].req.find(r=>/gas stove/i.test(r.n)).only)===JSON.stringify([K])));
  await click('.hb-scrow button:text-is("All sets")');await ok('All sets: shared by the place',await LE().then(L=>!L[0].req.find(r=>/gas stove/i.test(r.n)).only));
  await click('.hb-scrow button:text-is("Kitchen")');await click('.hb-scrow button:text-matches("^June.s Room$")');await click('.hb-scrow button:text-is("Porch")');
  await ok('ticking every set one by one makes it shared too (it reads All sets)',await LE().then(L=>{const r=L[0].req.find(z=>/gas stove/i.test(z.n));return !r.only||r.only.length===0||r.only.length===3}).then(async v=>v&&await ev(()=>/All sets/.test([...document.querySelectorAll('.hb-pan .hb-req')].find(x=>/Gas stove/.test(x.textContent)).textContent))));
  await click('.hb-scrow button:text-is("Kitchen")');
  await ok('…and from All sets, one set picked leaves it on that set (the Kitchen)',await LE().then(L=>JSON.stringify(L[0].req.find(r=>/gas stove/i.test(r.n)).only)===JSON.stringify([K])));
  await click('.hb-scrow button:text-is("Done")');await ok('Done closes the picker',!(await has('.hb-scrow')));
  // a new requirement on the place is shared
  await page.fill('.hb-pan input[aria-label="Add a requirement"]','Parking for six cars');await page.keyboard.press('Enter');await w(1200);
  await ok('a requirement typed on the place is shared by all its sets',await LE().then(L=>{const r=L[0].req.find(z=>/parking for six/i.test(z.n));return r&&!r.only}));
  await ok('the cursor is back in the add box',await ev(()=>document.activeElement&&document.activeElement.getAttribute('aria-label')==='Add a requirement'));
  // ===== Scouting report: the place part once, set by set only for set-only ones
  await rep('scand~s1');await ev(()=>{const g=[...document.querySelectorAll('.cl-gh,.sc-gh,summary')].find(x=>/Requirements/.test(x.textContent));if(g)g.scrollIntoView({block:'start'})});await w(300);await shot('place-scout-report');
  await ok('the report shows “For the Whole Place” and “Set by Set”',await ev(()=>{const t=[...document.querySelectorAll('.sc-rqh')].map(x=>x.textContent);return t.includes('For the Whole Place')&&t.includes('Set by Set')}));
  {const v=await ev(()=>{const b=[...document.querySelectorAll('.sc-rqh ~ .cl-seg button')].map(x=>x.textContent);return b.join('|')});console.log('   tabs',v)}
  await ok('the set tabs: each set with something of its own (Kitchen: Gas stove, Room for camera; June’s Room: Room for camera; Porch: Covered porch)',await ev(()=>{const b=[...document.querySelectorAll('.sc-rqh ~ .cl-seg button')].map(x=>x.textContent);return b.length===3&&b.includes('Kitchen')&&b.includes('Porch')||b.join('|')}));
  await ok('the place part has no set-only rows (Quiet road, Parking for six cars)',await ev(()=>{const h=[...document.querySelectorAll('.sc-rqh')][0];let n=h.nextElementSibling;return [...n.querySelectorAll('.ef-row b')].map(x=>x.textContent).sort().join('|')})==='Parking for six cars|Quiet road');
  const qRow=()=>page.locator('.ef-row:has(b:text-is("Quiet road"))');
  await ok('“Quiet road” has one row in the report',await qRow().count()===1);
  await qRow().locator('button:text-is("Meets")').click();await w(900);
  await ok('Meets on the place row: one mark for the place (no set in its key)',await rows('scand~s1','').then(L=>{const f=L.find(z=>/quiet road/i.test(z.n));return f.v==='m'&&!/@/.test(f.key)}));
  await ok('…and it is the mark the report shows again',await ev(()=>!!document.querySelector('.ef-row .ef-seg .on.vm')));
  await qRow().locator('button:text-is("Meets")').click();await w(900);await ok('clicked again: cleared, back to the old marks (Close)',await rows('scand~s1','').then(L=>L.find(z=>/quiet road/i.test(z.n)).v==='c'));
  await qRow().locator('button:text-is("Meets")').click();await w(900);
  await click('.cl-seg button:text-is("Porch")');await ok('the Porch tab shows the Porch’s own: Covered porch',await ev(()=>[...document.querySelectorAll('.ef-row b')].some(x=>x.textContent==='Covered porch')));
  await click('.cl-seg button:text-is("Porch")');await ok('clicked twice: still the Porch',await ev(()=>[...document.querySelectorAll('.cl-seg button.on')].map(x=>x.textContent).includes('Porch')));
  {const t=await ev(()=>document.querySelector('.ef-line').textContent);console.log('   summary:',t);await ok('the summary line counts the place once plus each set’s own (6)',/Meets \d+ of 6\b/.test(t))}
  // Pine Hill (On Hold, same three sets): asked once too; Applewood (Dropped, two sets): shared ones once
  RW=await rows('scand~s2','');await ok('Pine Hill house: “Quiet road” asked once',RW.filter(f=>/quiet road/i.test(f.n)).length===1&&RW.find(f=>/quiet road/i.test(f.n)).area==='');
  RW=await rows('scand~s3','');await ok('Applewood (Kitchen and June’s Room only): no Porch-only requirement asked; Quiet road once',!RW.some(f=>/covered porch/i.test(f.n))&&RW.filter(f=>/quiet road/i.test(f.n)).length===1);
  // a single-set place is untouched
  RW=await rows('scand~s6','');await ok('the farm stand (one set) has none of the farmhouse’s',!RW.some(f=>/quiet road/i.test(f.n)));
  // leave and come back, refresh
  await ev(()=>GroveShell.tool('hat'));await w(1500);await rep('scand~s1');await ok('leave and come back: the report still shows the place row Meets',await ev(()=>{const r=[...document.querySelectorAll('.ef-row')].find(x=>x.querySelector('b')&&x.querySelector('b').textContent==='Quiet road');return r&&!!r.querySelector('.on.vm')}));
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle(),null,{timeout:60000});await w(4000);
  await ok('refresh: still one place element, still one Quiet road',await LE().then(L=>L.length===1&&L[0].req.filter(r=>/quiet road/i.test(r.n)).length===1));

  // ===== Script Desk needs: per set, shared when every set has them
  await ev(()=>GroveShell.tool('sched'));await w(2500);await ev(()=>{for(const k in S)S[k].src='sd';render();if(typeof saveSoon==='function')saveSoon()});await w(1500);
  await SD([{set:K,L:[{id:'n1',x:'Wood floors',ed:0,gEd:0},{id:'n4',x:'Big sink',ed:0,gEd:0}]},{set:'Farmhouse – June\'s Room',L:[{id:'n2',x:'wood floors',ed:0,gEd:0}]},{set:P,L:[{id:'n3',x:'Wood floors',ed:0,gEd:0}]}]);
  await brief();const pid=(await LE())[0].id;await openEl(pid);
  await ok('no second element is made for the sets’ needs: they come to the place',(await LE()).length===1);
  console.log('   DBG',JSON.stringify(await ev(()=>{const p=GroveHat._place();return {sd:p.sd&&p.sd.sets.map(z=>[z.k,z.L.length]),rows:p.rows.map(r=>r.offers.length)}})));
  await ok('the needs are offered dotted on the place (four)',await ev(()=>document.querySelectorAll('.hb-pan .hb-req.sg').length)===4);
  await shot('place-brief-sd');
  for(let i=0;i<4;i++){await click('.hb-pan .hb-req.sg button:text-is("Accept")')}
  L=await LE();
  await ok('each accepted need is set-only on the place, tied to its own Script Desk need',L[0].req.filter(r=>/^sd:n/.test(r.sg||'')).length===4&&L[0].req.filter(r=>/^sd:n/.test(r.sg||'')).every(r=>r.only&&r.only.length===1));
  await ok('“Wood floors” is on every set: ONE chip, All sets',await ev(()=>{const c=[...document.querySelectorAll('.hb-pan .hb-reqs > .hb-req')].filter(x=>/wood floors/i.test(x.textContent));return c.length===1&&/All sets/.test(c[0].textContent)}));
  await ok('“Big sink” is the Kitchen’s only: set-only chip',await ev(()=>{const c=[...document.querySelectorAll('.hb-pan .hb-req')].find(x=>/Big sink/.test(x.textContent));return !!c&&/Kitchen/.test(c.textContent)}));
  RW=await rows('scand~s1','');await ok('Scouting asks “Wood floors” once for the farmhouse',RW.filter(f=>/wood floors/i.test(f.n)).length===1&&RW.find(f=>/wood floors/i.test(f.n)).area==='');
  await click(chip('Wood floors')+' button:first-child');await ok('one click sets the level on all three',await LE().then(L=>L[0].req.filter(r=>/wood floors/i.test(r.n)).every(r=>r.lv==='P')));
  await click(chip('Wood floors')+' .hb-pen');await page.fill('#hbRqEd','Old wood floors');await page.keyboard.press('Enter');await w(2800);
  await ok('reworded once: all three members change, each waiting for Script Desk',await LE().then(L=>{const M=L[0].req.filter(r=>/^sd:n[123]$/.test(r.sg||''));return M.length===3&&M.every(r=>r.n==='Old wood floors'&&r.ed>0)}));
  await ok('Script Desk is told for each of the three sets',await (async()=>{for(let i=0;i<8;i++){const g=await G();if((g.n||[]).filter(z=>z.x==='Old wood floors').length===3)return true;await w(700)}return false})());
  // a shared requirement typed here goes to every set in Script Desk
  await page.fill('.hb-pan input[aria-label="Add a requirement"]','A long driveway');await page.keyboard.press('Enter');await w(3200);
  await ok('typed on the place: one chip (All sets), one Script Desk need per set',await LE().then(L=>L[0].req.filter(r=>r.n==='A long driveway').length===3)&&await (async()=>{for(let i=0;i<8;i++){const g=await G();if((g.n||[]).filter(z=>z.x==='A long driveway').length===3)return true;await w(700)}return false})());
  await ok('…shown once',await ev(()=>[...document.querySelectorAll('.hb-pan .hb-reqs > .hb-req')].filter(x=>/A long driveway/.test(x.textContent)).length)===1);
  // narrowing a linked one takes it off that set in Script Desk
  await click(chip('A long driveway')+' .hb-scp');await click('.hb-scrow button:text-is("Kitchen")');await click('.hb-scrow button:text-matches("^June.s Room$")');
  await ok('the Kitchen then June’s Room: shared → Kitchen and June’s Room, the Porch’s need removed in Script Desk',await LE().then(async L=>{const M=L[0].req.filter(r=>r.n==='A long driveway');return M.length===2&&!M.some(r=>r.only[0]===P)&&(await R()).sdX.length>=1}));
  await click('.hb-scrow button:text-is("Done")');
  // remove one row → every member goes
  await click(chip('A long driveway')+' .hb-x');if(await has('.hb-pan .hb-req .hb-x.cf, button:text-is("Sure?")'))await click('button:text-is("Sure?")');await w(600);
  await ok('remove: the whole row goes (both members)',await LE().then(L=>!L[0].req.some(r=>r.n==='A long driveway')));
  await ok('no page errors, no sideways scroll',!errs.length&&!(await side()));
  await shot('place-brief-end');
};
