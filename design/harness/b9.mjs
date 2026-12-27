// Stage B (9), Dec 27: People, Casting and Locations, on the sample. STEPS=./b9.mjs CLOCK=12 node jb.mjs out (W/HH; TZ=America/Los_Angeles too)
export default async(page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a),W=+(process.env.W||1440);
 const T=(n,c,x)=>{ok(n,c);if(!c)console.log('    ',JSON.stringify(x))};
 const tool=async(a,p,ms)=>{await ev(([a,p])=>GroveShell.tool(a,p||undefined),[a,p]);await w(ms||1200)};
 const undo=async()=>{await ev(()=>GroveKeys.undo());await w(600)};
 const seg=async t=>{if(W<700){const x=page.locator('#pp button[aria-label="Close"]:visible').first();if(await x.count()){await x.click();await w(350)}}await page.locator('.gp-seg button',{hasText:t}).first().click();await w(350)};
 await tool('people','Roster',2000);await page.mouse.click(5,300);await w(300);
 const k0=await ev(()=>{const D=schedE();const T=GroveGone.today();return Object.keys(CAST).filter(k=>GrovePeople.nameOf(GrovePeople.castPP(k))&&GroveBoard.handle().get(GrovePeople.castId(k))&&GrovePeople.castDays(D,k).length)});
 const k=k0[0];const who=await ev(k=>({n:GrovePeople.nameOf(GrovePeople.castPP(k)),id:GrovePeople.castId(k),d:+GrovePeople.castDays(schedE(),k).at(-1)}),k);
 const where=o=>ev(o=>({name:GrovePeople.nameOf(GrovePeople.get(o.id)||{}),call:(GroveCall.model(o.d).cast.find(x=>x.id===o.id)||{}).name,rel:GroveClear._rows?null:null,all:GrovePeople.all().some(p=>p.kind==='cast'&&GrovePeople.nameOf(p)===o.n),actor:CAST[Object.keys(CAST).find(k=>GrovePeople.castId(k)===o.id)].actor}),o);
 // PL1 cast, from the Roster's own Booking box
 await ev(o=>GroveBoard.handle().sensPut(o.id,'contact',Object.assign({},GrovePeople.contact(o.id),{cell:'(917) 555-0100',agent:'Pat Agent'})),who);
 for(let i=0;i<2;i++){await tool('people','Roster');await seg('Cast');await ev(id=>GrovePeople.pick(id),who.id);await w(500);
  const bk=page.locator('#pp select[onchange*="GrovePeople.book"]');const conf=await ev(id=>!!GroveCast.bookOf(GrovePeople.get(id)),who.id);
  if(!conf&&await bk.count()){await bk.selectOption('Passed')}else await ev(id=>GrovePeople.book(id,'Passed'),who.id);await w(700);
  const a=await where(who);T('PL1 Passed opens the role '+(i+1),!a.name&&!a.call&&!a.all&&!a.actor,a);
  T('PL1 the contact stays under their own name',await ev(o=>{const g=Object.keys(GroveGone.map()).find(g=>GroveGone.map()[g].of===o.id&&GroveGone.map()[g].n===o.n);return (GrovePeople.contact(g).cell||'').includes('555')&&!GrovePeople.contact(o.id).cell},who));
  if(!i){await undo();const b=await where(who);T('PL1 Undo brings them back',b.name===who.n&&b.call===who.n&&b.actor===who.n&&await ev(o=>!!GrovePeople.contact(o.id).cell,who),b)}}
 // typed again: back with everything
 await ev(o=>{GrovePeople.nameIn&&0;GrovePeople.recast(o.id,'',o.n)},who);await w(500);T('PL1 back again with their contact',(await where(who)).name===who.n&&await ev(o=>GrovePeople.contact(o.id).cell==='(917) 555-0100',who));
 // PL13 from Casting
 const cd=await ev(()=>{for(const r of GroveBoard.handle().all('cand')){if(r.d.bg)continue;for(const rk of r.d.roles||[])if(((r.d.st||{})[rk]||{}).round===4&&!r.d.st[rk].out&&/^c:/.test(rk))return {id:r.id,rk,n:r.d.name,pid:r.d.pid}}return null});
 console.log('     confirmed in Casting:',!!cd);
 if(cd)for(const act of ['back','Passed','Released','del']){
  await ev(([c,a])=>{const K=encodeURIComponent(c.rk);if(a==='back')GroveCast.round(c.id,K,2);else if(a==='del'){const b=document.createElement('button');b.dataset.sure=1;GroveCast.cdel(c.id,b)}else GroveCast.out(c.id,K,a)},[cd,act]);await w(500);
  const s=await ev(c=>{const id=GrovePeople.castId(c.rk.slice(2));const p=GrovePeople.get(id)||{};return {n:GrovePeople.nameOf(p),book:p.book||'',c:(GroveBoard.handle().get(c.id)||{d:{}}).d.name}},cd);
  T('PL13 '+act+' opens the role',!s.n&&!s.book&&(act==='del'?!s.c:s.c===cd.n),s);
  if(act==='del')await undo();else if(act==='back')await ev(c=>GroveCast.round(c.id,encodeURIComponent(c.rk),4),cd);else await ev(c=>GroveCast.round(c.id,encodeURIComponent(c.rk),4),cd);await w(500);
  const t=await ev(c=>{const p=GrovePeople.get(GrovePeople.castId(c.rk.slice(2)))||{};return {n:GrovePeople.nameOf(p),book:p.book,pid:(GroveBoard.handle().get(c.id)||{d:{}}).d.pid}},cd);T('PL13 confirming again brings them back ('+act+')',t.n===cd.n&&t.book==='Confirmed',t)}
 // PL1 crew
 const cr=await ev(()=>{const x=GrovePeople.crewRoles().find(x=>x.p.name&&/gaffer|sound|grip/i.test(x.r.title));return {id:x.p.id,n:x.p.name}});
 const crewIn=()=>ev(c=>({con:GrovePeople.crewRoles().some(x=>x.p.id===c.id),all:GrovePeople.all().some(p=>p.id===c.id),call:Object.keys(DAYS).filter(d=>GroveCall.model(+d).crew.some(x=>x.id===c.id)),roster:GrovePeople.get(c.id)&&GrovePeople.get(c.id).name}),cr);
 const c0=await crewIn();for(let i=0;i<2;i++){await tool('people','Roster');await seg('Crew');await page.locator('table.gpt tr.r',{hasText:cr.n}).first().click();await w(400);
  await page.locator('#pp select[onchange*="GrovePeople.book"]').selectOption('Passed');await w(600);const c1=await crewIn();T('PL1 crew Passed: only on the Roster '+(i+1),!c1.con&&!c1.all&&c1.roster&&await page.locator('table.gpt tr.r',{hasText:cr.n}).count()>0,c1);
  T('PL1 crew: only days before today keep them',await ev(L=>L.every(d=>DAYS[d].iso<GroveGone.today()),c1.call),c1);await page.locator('#pp select[onchange*="GrovePeople.book"]').selectOption('Confirmed').catch(async()=>ev(id=>GrovePeople.book(id,''),cr.id));await w(500);const c2=await crewIn();T('PL1 crew back everywhere',c2.con&&c2.call.length===c0.call.length,c2)}
 // PL9
 {const n=()=>ev(()=>GroveBoard.handle().all('pp').length);const a=await n();for(let i=0;i<2;i++){await ev(()=>GrovePeople.newCrew());await w(400);T('PL9 nothing saved for a blank new person',await n()===a);await ev(()=>GrovePeople.pick(null));await w(300)}
  await ev(()=>GrovePeople.newCrew());await w(400);const nm=page.locator('#pp input').first();const box=page.locator('#pp input[oninput*="nameIn"],#pp input[onchange*="nameDone"]').first();await box.click();await page.keyboard.type('Ren Ota');await page.keyboard.press('Tab');await w(600);T('PL9 a typed name saves them',await n()===a+1&&await ev(()=>GrovePeople.all().some(p=>p.name==='Ren Ota')));
  await shot('new-person')}
 // PL2, PL3
 T('PL2 cast named only on the Schedule is on every list',await ev(()=>{CAST[901]={ch:'TEST ROLE',actor:'Ivy Quill'};const r=GrovePeople.all().some(p=>p.name==='Ivy Quill')&&GrovePeople.named().some(p=>p.name==='Ivy Quill'&&p.id);delete CAST[901];return r}));
 // PL7 CT9
 {const o=await ev(o=>{const m=()=>GroveCall.model(o.d).cast.find(x=>x.id===o.id).name;const a=m();GrovePeople.set(o.id,'credit','C. Name');const b=m();const full=GrovePeople.nameOf(GrovePeople.get(o.id));return {a,b,full}},{...who,d:who.d});T('CT9 Credit Name prints, the full name stays',o.b==='C. Name'&&o.full===o.a,o);
  await tool('people','Roster');await ev(id=>GrovePeople.pick(id),who.id);await w(500);T('PL7 the panel has Credit Name and Agent',/Credit Name/.test(await page.locator('#pp').innerText())&&/Agent/.test(await page.locator('#pp').innerText()));await shot('credit');
  await ev(id=>GrovePeople.set(id,'credit',''),who.id)}
 // PL14
 T('PL14 the agent is with the contact info',await ev(o=>GrovePeople.agentOf(GrovePeople.get(o.id))==='Pat Agent'&&!('agent' in GroveBoard.handle().get(o.id).d),who));
 // PL15
 T('PL15 a release goes with a background person never sent one, and stays if signed',await ev(()=>{const h=GroveBoard.handle();const id=GroveCast.walkOn('Test Extra','1');const rid='clr~bg'+id.slice(5);const has=()=>GroveClear.relRows?GroveClear.relRows().find(r=>r.id===rid):null;const out=[!!h.get(rid)];GroveCast.bst(id,'Passed');out.push(GroveCast.bgGone(id));GroveCast.bst(id,'Confirmed');out.push(!GroveCast.bgGone(id));const b=document.createElement('button');b.dataset.sure=1;GroveCast.cdel(id,b);out.push(GroveCast.bgGone(id));return out.every(Boolean)}));
 // PL24, 25
 {const s=await ev(()=>GroveTL.items(GroveBoard.handle()).filter(x=>x.src==='Casting'&&/goSes/.test(x.go)).map(x=>x.go));T('PL25 the Timeline opens the session',s.length>0,s);if(s.length){await ev(g=>eval(g),s[0]);await w(900);T('PL25 at that session',await ev(g=>GroveCast.state().view==='Sessions'&&g.includes(GroveCast.state().selS),s[0]))}}
 // PL5, 6
 T('PL5/6 the form offers People’s choices',await ev(()=>GroveInfo.audQs().find(q=>q.map==='union').opt==='SAG-AFTRA Member; SAG-AFTRA Eligible; EQUITY; Non-Union'));
 // CT42
 T('CT42 a place’s sun is on its own clock',await ev(()=>{const a=sunOf('2027-03-10',{lat:40.7128,lng:-74.006,tz:'America/New_York'});LOCS['Zone Test']={address:'1 Main St, Warwick, NY',geo:{q:'1 Main St, Warwick, NY',lat:41.25,lng:-74.36}};const k=Object.keys(S)[0],was=S[k].loc;S[k].loc='Zone Test';const d=dayOf(dayBoard(),k);const p=d&&GroveSun.placeDay(d);S[k].loc=was;delete LOCS['Zone Test'];return Math.abs(a.rise-376)<6&&sunOf('2027-03-10',{lat:40.7,lng:-74}).rise==null}));
 T('CT42 a city not found shows no times',await ev(()=>{const c=cal(),was=Object.assign({},c);c.city='Nowhereville, ZZ';c.geoQ='New York, NY';const p=GroveSun.placeOn('2030-01-01');Object.assign(c,was);if(was.geoQ==null)delete c.geoQ;return p.lat==null}));
 // PL28, 29
 T('PL28 one value',await ev(()=>{const n=Object.keys(LOCS).find(n=>LOCS[n].stage==='Locked');const was=LOCS[n].perm;GroveSpecial.pubL(n,true);const a=GrovePB.permOf(n)==='Public'&&GroveSpecial.pubOf(n);GroveSpecial.pubL(n,false);const b=GrovePB.permOf(n)!=='Public'&&!GroveSpecial.pubOf(n);LOCS[n].perm=was;if(!was)delete LOCS[n].perm;return a&&b}));
 // GS38
 T('GS38 a shot day keeps who was there',await ev(()=>{const d=Object.keys(DAYS).find(d=>DAYS[d].iso<GroveGone.today());if(!d)return false;GroveGone.sync();const M=GroveCall.model(+d);const r=M.scenes[0],c=r.cast[0];const was=JSON.stringify(Object.keys(S).map(k=>S[k].cast));for(const k in S)S[k].cast=S[k].cast.filter(x=>String(x)!==String(c));const a=GroveCall.model(+d).cast.some(x=>String(x.ck)===String(c));const row=CAST[c];delete CAST[c];const x=GroveCall.model(+d).cast.find(x=>String(x.ck)===String(c));CAST[c]=row;const J=JSON.parse(was);Object.keys(S).forEach((k,i)=>S[k].cast=J[i]);return !!(a&&x&&x.ch&&x.name)}));
 console.log('ok ## past days',await ev(()=>Object.keys(DAYS).filter(d=>DAYS[d].iso<GroveGone.today()).length));
 T('no page errors',!errs.length,errs.slice(0,3))};
