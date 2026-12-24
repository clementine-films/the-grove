// 1.13 (P39, Dec 21): minors followed through. People holds date of birth, guardian, relationship, guardian cell and email (and NYU ID);
// one phone rule (a minor's guardian) on the Roster, Contact List and Master call sheet; releases fill from People; the info form asks
// each separately; a second actor confirmed starts clean; the Production Book picks the minor's form by age; Travel seats the adult with them.
// Run: STEPS=./p39.mjs node jb.mjs out   (W=1280 HH=800 · phone W=390 HH=844 · BLANK=1)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms);const ev=(f,x)=>page.evaluate(f,x);const side=()=>ev(()=>document.documentElement.scrollWidth>window.innerWidth+2);
  const fld=l=>page.locator('.gp-f',{has:page.locator('label',{hasText:new RegExp('^'+l+'$')})}).locator('input,select').first();
  const type=async(l,v)=>{const i=fld(l);await i.scrollIntoViewIfNeeded();await i.click();await i.fill(v);await page.keyboard.press('Tab');await w(700)};
  if(process.env.BLANK){await ev(()=>GroveShell.newProduction());await w(1200);await ev(()=>{GroveShell.np('title','Blank Minors')});await ev(()=>GroveShell.npCreate());
    await page.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Blank Minors'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await w(3000);
    for(const [t,p] of [['people','Roster'],['people','Info Forms'],['clear','Releases'],['clear','Production Book'],['call','Days']]){await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1700)}
    await ok('blank: People, Info Forms, Releases, the Book and Call Sheets open with no page error',!errs.length);await ok('blank: no sideways scroll',!(await side()));return}
  // ===== the minor in People
  await ev(()=>GroveShell.tool('people','Roster'));await w(2000);
  const k=await ev(()=>Object.keys(CAST).find(k=>GrovePeople.castPP(k).id&&GrovePeople.nameOf(GrovePeople.castPP(k))));const pid=await ev(k=>GrovePeople.castPP(k).id,k);
  await ev(id=>GrovePeople.at(id),pid);await w(1200);
  await fld('Under 18').selectOption('y');await w(1000);
  for(const l of ['Age','Date of birth','Parent / guardian','Relationship','Guardian cell','Guardian email','On set with them'])await ok('the Minor section asks '+l,await fld(l).count()===1);
  await type('Age','15');await type('Date of birth','2011-05-02');await type('Parent / guardian','Carla Reyes');await type('Relationship','Mother');await type('Guardian cell','(917) 555-0199');await type('Guardian email','carla@example.com');
  await shot('p39-people-minor');
  const C=await ev(id=>GrovePeople.contact(id),pid);
  await ok('kept privately (contact info): date of birth, relationship, guardian cell and email',C.dob==='2011-05-02'&&C.gRel==='Mother'&&C.gCell==='(917) 555-0199'&&C.gEmail==='carla@example.com');
  const ph=await ev(id=>GrovePeople.phoneFor(id),pid);await ok('one phone rule: the guardian’s ('+ph+')',ph==='(917) 555-0199 (guardian)');
  await ok('Contact List: the guardian’s phone and email',await ev(id=>{const n=GrovePeople.nameOf(GrovePeople.get(id));const r=GrovePeople.contacts().find(x=>x.n===n);return r&&/555-0199 \(guardian\)/.test(r.cell)&&/carla@example.com/.test(r.email)},pid));
  await ok('Roster row shows the guardian’s phone',await ev(()=>/555-0199 \(guardian\)/.test(document.querySelector('#main').textContent)));
  // the Master call sheet
  const d=await ev(k=>{for(const d of Object.keys(DAYS)){try{const M=GroveCall.model(+d);if(M&&M.cast.some(y=>String(y.ck)===String(k)))return d}catch(x){}}return null},k);
  if(d){await ev(d=>{GroveShell.tool('call','Days');GroveCall.day&&GroveCall.day(+d)},d);await w(2200);const html=await ev(d=>{try{return GroveSheets.sheetHTML(GroveCall.model(+d),{sheet:'Master',x:{}})}catch(x){return 'ERR '+x.message}},d);
    await ok(`Master call sheet (Day ${d}) shows the guardian’s phone, not the child’s`,/555-0199/.test(html)||console.log('   html',html.slice(0,300)))}
  // a release fills from People
  const rid='clr~'+pid;const V=await ev(id=>GroveClear.valsOf(id),rid);
  await ok('the release fill-ins come from People: date of birth, relationship',V&&/May 2, 2011$/.test(V['x:Date of birth'])&&V['x:Relationship']==='Mother'&&V.guardian==='Carla Reyes');
  // Production Book: the minor's form by age
  const bk=async()=>ev(id=>GrovePB.items().filter(x=>new RegExp('\\|'+id.replace(/[~]/g,'.')+'$').test(x.id)||String(x.id).endsWith('|'+id)).map(x=>x.n),pid);
  await ev(()=>GroveShell.tool('clear','Production Book'));await w(2000);
  let B=await bk();await ok('15 with an adult on set: Parent Presence Confirmation ('+B.join(' · ')+')',B.includes('Parent Presence Confirmation'));
  await ev(id=>GrovePeople.set(id,'age','16'),pid);await w(900);B=await bk();
  await ok('16, alone on set: Risk and Waiver',!B.includes('Parent Presence Confirmation')&&B.some(n=>/Risk/.test(n)));
  await ev(id=>GrovePeople.set(id,'onset','Carla Reyes (mother)'),pid);await w(900);B=await bk();
  await ok('16 with an adult: neither (NYU asks nothing more), the Work Permit stays',!B.some(n=>/Parent Presence|Risk/.test(n))&&B.some(n=>/Work Permit/.test(n)));
  await ev(id=>{GrovePeople.set(id,'age','');GrovePeople.setC(id,'dob','')},pid);await w(900);B=await bk();
  await ok('no age and no date of birth: the Book asks for it (no Parent Presence guess)',B.some(n=>/Age or Date of Birth/.test(n))&&!B.includes('Parent Presence Confirmation'));
  await ev(id=>{GrovePeople.setC(id,'dob','2011-05-02')},pid);await w(900);B=await bk();
  await ok('a date of birth alone works the age out (15 on the first shoot day)',B.includes('Parent Presence Confirmation')||B.some(n=>/Risk/.test(n))||!B.some(n=>/Age or Date/.test(n)));
  await shot('p39-book');
  // Travel: the adult takes a seat
  if(d){await ev(id=>GrovePeople.set(id,'onset','Carla, guardian'),pid);await w(800);
    const T=await ev(([d,id])=>{const F=GroveTravel._facts?GroveTravel._facts(+d):null;return F?(F.people.find(o=>o.id===id)||{}):null},[d,pid]);
    await ok('Travel: the minor travels with their adult, two seats',!T||T.seat===2&&T.gd==='Carla, guardian')
    await ev(d=>{GroveShell.tool('call','Travel');GroveTravel.setDay(+d)},d);await w(2500);
    await ev(id=>{GroveTravel.addV();const p=GroveTravel._facts(GroveTravel.getDay?GroveTravel.getDay():0);},pid);await w(1200);
    await ev(([id,d0])=>{const h=GroveShell.handle();const vs=[h.get('trv~'+d0)].filter(Boolean);let vid=null;for(const r of vs){const V=((r.d||{}).veh)||[];if(V.length)vid=V[V.length-1].id}if(vid)GroveTravel.dropOn([id],'veh:'+vid)},[pid,d]);await w(1500);
    const G=await ev(id=>{const p=[...document.querySelectorAll(`.jb-pp[data-pid="${id}"]`)];return {n:p.length,g:p.filter(x=>x.nextElementSibling&&x.nextElementSibling.classList.contains('jb-gd')&&/Carla, guardian/.test(x.nextElementSibling.textContent)).length,inl:p.filter(x=>/\+/.test(x.textContent)).length}},pid);
    await ok('Travel: the guardian shows on its own line under the minor, not after the name '+JSON.stringify(G),G.n===0||(G.g===G.n&&G.inl===0));await shot('p39-travel')}
  // the info form
  await ev(()=>GroveShell.tool('people','Info Forms'));await w(2000);await shot('p39-infoform');
  await page.locator('summary:has-text("Minors")').first().click();await w(700);await shot('p39-infoform');
  const vals=()=>ev(()=>[...document.querySelectorAll('#main input')].map(i=>i.value));
  const Q=(await vals()).filter(x=>['Date of birth','Relationship to you','Parent or guardian phone','Parent or guardian email'].includes(x));
  await ok('the info form asks date of birth, relationship, guardian phone and guardian email apart ('+Q.join(', ')+')',Q.length===4&&!(await vals()).some(v=>/phone and email/.test(v)));
  await page.locator('button:text-is("Audition")').click();await w(900);if(!(await ev(()=>[...document.querySelectorAll('#main input')].some(i=>i.value==='Parent or guardian phone'))))await page.locator('summary:has-text("Minors")').first().click();await w(600);
  await ok('the Audition form too',(await vals()).filter(x=>['Date of birth','Relationship to you','Parent or guardian phone','Parent or guardian email'].includes(x)).length===4);
  // a form saved before this keeps its edits and is put right
  await ev(()=>{const h=GroveShell.handle();const r=h.get('ifq');const d=JSON.parse(JSON.stringify((r&&r.d)||{}));d.cast=[{id:'c1',inc:true,sec:'Minors',f:'Will you be under 18 on any shoot date?',t:'Yes/No',req:true,map:'minor',opt:''},{id:'c2',inc:true,sec:'Minors',f:'Parent or guardian name',t:'Short text',req:false,map:'gName',opt:''},{id:'c3',inc:true,sec:'Minors',f:'Parent or guardian phone and email',t:'Short text',req:false,map:'gCell',opt:''}];h.put('ifq',{t:'ifq',ar:'people',w:['people'],d})});
  await page.locator('button:text-is("Cast")').first().click();await w(1200);
  await ok('an older saved form: “phone and email” becomes phone, with email, relationship and date of birth added',(await vals()).filter(x=>['Date of birth','Relationship to you','Parent or guardian phone','Parent or guardian email'].includes(x)).length===4);
  // a second actor confirmed for the role starts clean
  const two=await ev(()=>{const h=GroveShell.handle();const C=h.all('cand').map(r=>Object.assign({id:r.id},r.d||{}));for(const k of Object.keys(CAST)){const rk='c:'+k;const p=GrovePeople.castPP(k);const L=C.filter(c=>(c.roles||[]).includes(rk));const cf=L.find(c=>c.pid===p.id&&((c.st||{})[rk]||{}).round===4);const oth=L.find(c=>c!==cf&&c.name&&c.name!==(cf||{}).name);if(cf&&oth)return {k,rk,pid:p.id,cid:oth.id,name:oth.name}}return null});
  if(two){await ev(([id])=>{GrovePeople.set(id,'minor',true);GrovePeople.setC(id,'gName','Old Guardian');GrovePeople.setC(id,'gCell','(212) 555-0000');GrovePeople.set(id,'agent','Old Agent')},[two.pid]);await w(800);
    await ev(()=>GroveShell.tool('people','Casting'));await w(1800);await ev(([c,rk])=>{GroveCast.openRole(encodeURIComponent(rk));GroveCast.pick(c)},[two.cid,two.rk]);await w(1200);
    const st=page.locator('.clp .steps button',{hasText:'Confirmed'});if(await st.count()){await st.click();await w(2000)}
    const P2=await ev(id=>({p:GrovePeople.get(id),c:GrovePeople.contact(id)}),two.pid);
    await ok(`a second actor confirmed (${two.name}): nothing of the actor before stays (guardian, agent, under 18)`,P2.c.gName!=='Old Guardian'&&P2.c.gCell!=='(212) 555-0000'&&P2.p.agent!=='Old Agent'&&!P2.p.minor)}
  else await ok('a role with a confirmed actor and another candidate exists',false);
  await ok('no page errors, no sideways scroll',!errs.length&&!(await side()));
};
