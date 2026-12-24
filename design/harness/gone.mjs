// People who left (Stage A (8), Dec 24): removing, dropping one job, recasting, a character gone, coming back, Undo; Budget marks, totals,
// prints; papers, DPR, Credits; leave and come back, refresh. STEPS=./gone.mjs node jb.mjs out (W/HH). NEWP=1 = a new production, made here.
export default async function(page,ok,shot,errs){
 const w=ms=>page.waitForTimeout(ms);const E=(f,a)=>page.evaluate(f,a);const W=+(process.env.W||1440);const show=x=>console.log('   ',JSON.stringify(x));
 const T=(n,c,x)=>{ok(n,c);if(!c)show(x)};
 const tool=async(a,p,ms)=>{await E(([a,p])=>GroveShell.tool(a,p||undefined),[a,p]);await w(ms||1300)};
 const seg=async t=>{if(W<700){const x=page.locator('#pp button[aria-label="Close"]:visible').first();if(await x.count()){await x.click();await w(350)}}await page.locator('.gp-seg button',{hasText:t}).first().click();await w(350)};
 const pick=async(t,n)=>{await tool('people','Roster');await seg(t);await page.locator('table.gpt tr.r',{hasText:n}).first().click();await w(450)};
 const remove=async n=>{await pick('Crew',n);const b=page.locator('#pp button',{hasText:'Remove from this production'});await b.scrollIntoViewIfNeeded();await b.click();await w(150);await page.locator('#pp button',{hasText:'Remove? Click again'}).click();await w(600)};
 const undoBtn=async()=>{await page.locator('button:visible',{hasText:/^Undo$/}).last().click();await w(700)};
 const undoKey=async()=>{await E(()=>GroveKeys.undo());await w(700)};
 const blocks=()=>E(()=>{const L=GroveBB.LN(),X=GroveBB.calc();const o=[];for(const a in L.A)for(const r of L.A[a])if(r.k==='person'){const g=GroveBB.goneOf(r);o.push({a,d:r.d,id:r.id,pid:r.pid||'',gone:g?g.key:null,ow:g?GroveBB.oweSt(L.A[a],r.id,g.key):'',ln:L.A[a].filter(z=>z.pr===r.id).map(z=>[z.id,z.d,z.a,z.r,X.rows[z.id].t])})}return {o,t:Math.round(X.total*100)/100,w:GroveBB.peopleWaiting().map(x=>x.key)}});
 const blk=async re=>(await blocks()).o.filter(x=>re.test(x.d));
 const raw=()=>E(()=>JSON.stringify(GroveBB.LN().A));
 const setup=()=>E(()=>GroveBB.mutL(L=>{for(const x of GroveBB.peopleWaiting())if(x.acct)GroveBB.placePerson(L,x.p,x.acct);let n=0;for(const a in L.A)for(const r of L.A[a])if(r.pr&&(L.A[a].find(z=>z.id===r.pr)||{}).pid&&!r.r){r.r=100+(++n);r.a=4}},1));

 if(process.env.NEWP){await E(async()=>{const id=await GroveData.create({title:'New Film'});await GroveShell.open(id)});await w(4000);
   await tool('sched','Schedule',2500);await page.mouse.click(700,5);
   await E(()=>{const f={scenes:[1,2].map(n=>({num:String(n),sid:'s'+n,ie:'INT',loc:'KITCHEN',tod:'DAY',pages:'1',text:'x',cast:['WALT','JUNE'],bd:[['Featured Extras',['Regular']]]}))};GroveSD.merge(f);saveSoon()});await w(1200);
   await tool('people','Roster');await page.mouse.click(700,5);await E(()=>{const n=(name,dept,title)=>GrovePeople.newCrew({name,roles:[{dept,title}]});n('Jo Kim','ELECTRIC','Gaffer');n('Sal Romero','GRIP','Key Grip');n('Leo Marsh','PRODUCTION','1st AD');
     const k=c=>Object.keys(CAST).find(x=>CAST[x].ch===c);GrovePeople.set(GrovePeople.castId(k('WALT')),'name','Harold Brenner');GrovePeople.set(GrovePeople.castId(k('JUNE')),'name','Tess Albright');GrovePeople.set(GrovePeople.dpId('Regular'),'name','Gil Ostrow');render()});await w(1200);
   await tool('budget','',2500);await E(()=>GroveBB.fo('skip'));await w(1200)}
 await tool('people','Roster',2000);const ids=await E(()=>{const f=n=>(GrovePeople.all().find(p=>GrovePeople.nameOf(p)===n)||{}).id;return {jo:f('Jo Kim'),sal:f('Sal Romero'),leo:f('Leo Marsh'),walt:f('Harold Brenner'),reg:f('Gil Ostrow')}});show(ids);
 await tool('budget','',2500);await page.mouse.click(700,5);await setup();await w(900);
 await tool('people','Roster');await page.mouse.click(700,5);await E(id=>{GrovePeople.roleAdd(id);GrovePeople.role(id,1,'dept','TRANSPORTATION');GrovePeople.role(id,1,'title','Driver')},ids.sal);await w(400);
 await tool('budget','');await page.mouse.click(700,5);await setup();await w(900);
 await E(ids=>{const h=GroveBoard.handle();const c=(id,o)=>h.put(id,{t:id.slice(0,3),ar:'clear',w:['clear'],d:o});c('clr~dm~'+ids.jo,{st:3,on:'2026-12-01',so:'2026-12-02'});c('clx~dm~'+ids.jo,{n:'jo.pdf',u:'data:application/pdf;base64,AAAA'});c('clr~dm~'+ids.leo,{st:1});c('clr~'+ids.walt,{st:3,so:'2026-12-02'});c('clx~'+ids.walt,{n:'harold.pdf',u:'data:application/pdf;base64,AAAA'});
   h.sensPut(ids.jo,'contact',{cell:'(917) 555-0100',email:'jo@example.com'});h.sensPut(ids.walt,'contact',{cell:'(646) 555-0188'})},ids);await w(900);
 const b0=await blocks(),r0=await raw();T('nobody is marked to begin with',b0.o.every(x=>!x.gone),b0.o.filter(x=>x.gone));

 // ---- crew
 await remove('Jo Kim');await shot('1-removed');await tool('budget','');let b=await blocks();let jo=b.o.filter(x=>/Jo Kim/.test(x.d));
 T('Jo: lines stay, marked, Still Owed',jo.length&&jo.every(x=>x.gone&&x.ow==='Still Owed'),jo);T('the total does not move',b.t===b0.t,[b.t,b0.t]);T('the lines themselves are untouched',await raw()===r0);
 T('nobody else is marked',b.o.filter(x=>x.gone).length===jo.length,b.o.filter(x=>x.gone));
 const linked=jo.find(x=>x.pid)||jo[0];
 // the marks on the screen, by real clicks
 await E(a=>GroveBB.lvl('acct',a),linked.a);await w(900);T('No Longer In People shows on the row',await page.locator('.bb-left').count()>0);await page.locator('.bb-left').first().scrollIntoViewIfNeeded();await shot('2-marked');
 const own=page.locator(`[data-k="${linked.id}.owe"]`),ln=page.locator(`[data-k="${linked.ln[0][0]}.owe"]`);
 await own.click();await w(700);b=await blocks();T('person set to Nothing Owed: out of the total',b.t<b0.t&&b.o.find(x=>x.id===linked.id).ow==='Nothing Owed',b.t);await shot('3-nothing-owed');
 await own.click();await w(700);T('again: Still Owed, total back',(await blocks()).t===b0.t);
 await ln.click();await w(600);T('one line: Nothing Owed',(await ln.innerText())==='Nothing Owed');T('its person reads the same or Partly Owed',/Nothing Owed|Partly Owed/.test(await own.innerText()));
 await undoKey();T('Undo in the Budget puts it back',(await blocks()).t===b0.t&&(await ln.innerText())==='Still Owed',await ln.innerText());
 await own.click();await w(500);await tool('people','Roster');await tool('budget','');T('leave and come back: still Nothing Owed',(await blk(/Jo Kim/)).find(x=>x.id===linked.id).ow==='Nothing Owed');
 // print and export
 const pr=await E(a=>{const B=GroveBB.BB();const c=Object.assign({},B.pr||{},{sel:['det'],v:B.cv});GroveBB.mutBB(b=>{b.pr=Object.assign({cols:['a','u','x','r','s','f'],def:true,deps:[],hz:false,cmp:null},c)},1);return GroveBBPrint.srcFor?GroveBBPrint.srcFor(['det']).h:''},0);
 T('Account Detail prints the mark and Nothing Owed',/Jo Kim · No Longer In People · Nothing Owed/.test(pr),pr.match(/.{0,80}Jo Kim.{0,120}/));
 await E(a=>GroveBB.lvl('acct',a),linked.a);await w(600);await own.click();await w(500);
 // papers
 await tool('clear','Releases',1600);const L1=await E(ids=>GroveClear.relLog().filter(r=>r.gone).map(r=>[r.id,r.n,r.st,r.file]),ids);T('her signed deal memo stays, marked',L1.length===1&&L1[0][0]==='clr~dm~'+ids.jo&&L1[0][1]==='Jo Kim',L1);
 T('contact kept',await E(id=>GrovePeople.contact(id).cell,ids.jo)==='(917) 555-0100');
 // a new Gaffer beside her
 await tool('people','Roster');await page.mouse.click(700,5);const nid=await E(()=>GrovePeople.newCrew({name:'Pat Lane',roles:[{dept:'ELECTRIC',title:'Gaffer'}]}));await w(500);await tool('budget','');b=await blocks();T('the new Gaffer waits in Incoming',b.w.some(k=>k.includes(nid)),b.w);
 await E(id=>GroveBB.mutL(L=>{for(const x of GroveBB.peopleWaiting())if(x.p.id===id)GroveBB.placePerson(L,x.p,x.acct)},1),nid);await w(600);b=await blocks();T('own line, Jo’s untouched',b.o.some(x=>/Pat Lane/.test(x.d)&&!x.gone)&&b.o.filter(x=>/Jo Kim/.test(x.d)).length===jo.length,b.o.filter(x=>/Pat|Jo/.test(x.d)));
 // added back by hand, typed
 await tool('people','Roster');await seg('Crew');await page.mouse.click(700,5);await E(()=>GrovePeople.newCrew());await w(500);let nm=page.locator('#pp .gp-f input[placeholder="Name"]').first();await nm.click();await nm.pressSequentially('jo  kim');await nm.press('Tab');await w(900);
 let p=await E(id=>({p:GrovePeople.get(id),c:GrovePeople.contact(id),n:GrovePeople.all().filter(p=>/jo\s+kim/i.test(p.name)).length,s:GroveGone.map()[id]}),ids.jo);T('added back: the same person, with her job and phone',p.p&&p.p.roles[0].title==='Gaffer'&&p.c.cell==='(917) 555-0100'&&p.n===1&&!p.s,p);
 await tool('budget','');b=await blocks();T('her old lines, no longer marked, no second set',b.o.filter(x=>/Jo Kim/.test(x.d)).length===jo.length&&b.o.filter(x=>/Jo Kim/.test(x.d)).every(x=>!x.gone)&&!b.w.some(k=>k.includes(ids.jo)),[b.o.filter(x=>/Jo Kim/.test(x.d)),b.w]);
 await tool('people','Roster');await undoKey();T('Undo: gone again, as she was',await E(id=>!GrovePeople.get(id)&&!!GroveGone.byId(id),ids.jo));
 // Undo straight after a removal
 await E(()=>{const id='pp~'+GroveData.newId();});await remove('Leo Marsh');T('Leo is gone',await E(id=>!GrovePeople.get(id),ids.leo));await undoBtn();p=await E(id=>[GrovePeople.get(id),GroveGone.byId(id),!!GroveBoard.handle().get('ppo~'+id)],ids.leo);T('Undo button: Leo is back whole',p[0]&&p[0].name==='Leo Marsh'&&!p[1]&&!p[2],p);
 await remove('Leo Marsh');T('a second time',await E(id=>!GrovePeople.get(id),ids.leo));await tool('clear','Releases');T('a memo never sent drops off',await E(id=>!GroveClear.relLog().some(r=>r.id==='clr~dm~'+id),ids.leo)||false);
 // ---- one job of two
 await pick('Crew','Sal Romero');await page.locator('#pp .gp-role').nth(1).locator('button').click();await w(500);await tool('budget','');b=await blk(/Sal Romero/);T('Driver marked, Key Grip not',b.some(x=>/Driver/.test(x.d)&&x.gone)&&b.some(x=>/Key Grip|Grip/.test(x.d)&&!x.gone),b);
 await tool('people','Roster');await undoKey();await tool('budget','');T('Undo: no mark',(await blk(/Sal Romero/)).every(x=>!x.gone));
 await pick('Crew','Sal Romero');await page.locator('#pp .gp-role').nth(1).locator('button').click();await w(400);await page.locator('#pp a',{hasText:'another role'}).click();await w(400);const t2=page.locator('#pp .gp-role').nth(1).locator('input').nth(1);await t2.click();await t2.pressSequentially('Driver');await t2.press('Tab');await w(600);await tool('budget','');T('the job typed again: linked again',(await blk(/Sal Romero/)).every(x=>!x.gone),await blk(/Sal Romero/));
 // ---- recast by typing over the name
 const typeName=async v=>{const i=page.locator('#pp .gp-f input[placeholder="Name"]').first();await i.click();await i.fill('');await i.pressSequentially(v);await i.press('Tab');await w(700)};const ask=page.locator('#gkAsk');
 await pick('Cast','Harold Brenner');await typeName('Harold Brennar');T('a letter: nothing asked',!(await ask.count()));await typeName('Harold J. Brennar');T('a middle initial: nothing asked',!(await ask.count()));await typeName('Harold Brenner');T('back: nothing asked',!(await ask.count()));
 await typeName('Harold Price');T('same first name, another last: asks',await ask.count()===1);await shot('4-ask');await page.locator('#gkAsk button',{hasText:'Same Person'}).click();await w(500);T('Same Person only renames',await E(id=>GrovePeople.nameOf(GrovePeople.get(id))==='Harold Price'&&!Object.values(GroveGone.map()).some(s=>s.of===id),ids.walt));
 await typeName('Harold Brenner');await page.locator('#gkAsk button',{hasText:'Same Person'}).click();await w(500);await typeName('Newt Lee');await page.keyboard.press('Escape');await w(500);T('Esc: the old name stays',await E(id=>GrovePeople.nameOf(GrovePeople.get(id)),ids.walt)==='Harold Brenner');
 await typeName('Newt Lee');await page.locator('#gkAsk button',{hasText:'New Actor'}).click();await w(900);
 const rec=()=>E(id=>{const m=GroveGone.map();const g=Object.keys(m).find(k=>m[k].of===id&&!m[k].same&&m[k].n==='Harold Brenner');const h=GroveBoard.handle();return {name:GrovePeople.nameOf(GrovePeople.get(id)),ct:GrovePeople.contact(id),rel:!!h.get('clr~'+id),file:!!h.get('clx~'+id),g,back:g&&m[g].back,gct:g&&GrovePeople.contact(g),grel:g&&!!h.get('clr~'+g),gfile:g&&!!h.get('clx~'+g),actor:CAST[id.slice(4)].actor}},ids.walt);
 p=await rec();T('Newt starts clean; Harold keeps his phone, release and signed copy',p.name==='Newt Lee'&&!p.ct.cell&&!p.rel&&!p.file&&p.g&&p.gct.cell==='(646) 555-0188'&&p.grel&&p.gfile&&p.actor==='Newt Lee',p);
 await tool('budget','');b=await blocks();T('Harold’s lines marked, Newt waits',b.o.filter(x=>/Harold/.test(x.d)).every(x=>x.gone)&&b.w.some(k=>k.startsWith('pp.'+ids.walt+'|')),[b.o.filter(x=>/Harold|Walt/i.test(x.d)),b.w]);
 await E(id=>GroveBB.mutL(L=>{for(const x of GroveBB.peopleWaiting())if(x.p.id===id)GroveBB.placePerson(L,x.p,x.acct)},1),ids.walt);await w(600);b=await blk(/Newt/);T('Newt’s own line, not marked',b.length===1&&!b[0].gone,b);
 await tool('clear','Releases',1500);T('Harold’s release stays, marked; Newt’s is Not Sent',await E(id=>{const R=GroveClear.relLog();return R.some(r=>r.gone&&r.n==='Harold Brenner'&&r.st==='Signed')&&R.some(r=>r.id==='clr~'+id&&r.n==='Newt Lee'&&r.st!=='Signed')},ids.walt));await shot('5-releases');
 // Harold comes back to the role
 await pick('Cast','Newt Lee');await typeName('Harold Brenner');await page.locator('#gkAsk button',{hasText:'New Actor'}).click();await w(900);p=await rec();T('Harold back: his phone, release and copy return',p.name==='Harold Brenner'&&p.back&&p.ct.cell==='(646) 555-0188'&&p.rel&&p.file,p);
 await tool('budget','');b=await blocks();T('his lines unmarked, Newt’s marked, nobody waits twice',b.o.filter(x=>/Harold/.test(x.d)).every(x=>!x.gone)&&b.o.filter(x=>/Newt/.test(x.d)).every(x=>x.gone)&&!b.w.some(k=>k.startsWith('pp.'+ids.walt+'|')),[b.o.filter(x=>/Harold|Newt/.test(x.d)),b.w]);
 await tool('people','Roster');await undoKey();p=await rec();T('Undo: Newt is in the role, Harold gone, whole',p.name==='Newt Lee'&&!p.back&&p.gct.cell==='(646) 555-0188'&&!p.rel,p);
 await pick('Cast','Newt Lee');await typeName('Harold Brenner');await page.locator('#gkAsk button',{hasText:'New Actor'}).click();await w(700);await typeName('Third Actor');await page.locator('#gkAsk button',{hasText:'New Actor'}).click();await w(800);await tool('budget','');b=await blocks();T('gone a second time: Harold and Newt both marked',b.o.filter(x=>/Harold|Newt/.test(x.d)).every(x=>x.gone),b.o.filter(x=>/Harold|Newt/.test(x.d)));
 // ---- a character leaves the script, a new one arrives
 await tool('sched','Schedule',1800);await page.mouse.click(700,5);const k=ids.walt.slice(4);await E(k=>{GroveSD.delCast(k);saveSoon()},k);await w(1200);
 const nk=await E(()=>String(castNext('STRANGER')));T('a new character gets a number nobody had',nk!==k&&await E(n=>!GroveBoard.handle().get('pp~c'+n),nk),[nk,k]);await E(n=>{CAST[n]={ch:'STRANGER',actor:''};render()},nk);T('and no name or phone from anyone',await E(n=>!GrovePeople.nameOf(GrovePeople.castPP(n))&&!GrovePeople.contact('pp~c'+n).cell,nk));
 await tool('budget','');b=await blocks();T('the gone character’s actor is marked and isn’t offered again',b.o.filter(x=>/Third|Harold|Newt/.test(x.d)).every(x=>x.gone)&&!b.w.some(q=>q.startsWith('pp.'+ids.walt+'|')),[b.o.filter(x=>/Harold|Newt|Third/.test(x.d)),b.w]);
 const bk=await E(()=>String(castNext('walt')));T('WALT comes back to his own number',bk===k,[bk,k]);await tool('sched','Schedule',1500);await E(k=>{CAST[k]={ch:'WALT',actor:''};for(const s in S){S[s].cast=(S[s].cast||[]).concat(+k)}saveSoon();render()},k);await w(1000);T('with his actor',await E(k=>GrovePeople.nameOf(GrovePeople.castPP(k)),k)==='Third Actor');
 // ---- Featured Extra whose role leaves, then a role renamed
 await tool('budget','');T('the extra is linked',(await blk(/Gil Ostrow/)).every(x=>!x.gone));
 await tool('sched','Schedule',1200);await page.mouse.click(700,5);await E(()=>{if(!Object.values(EL).some(x=>x.cat==='Featured Extras')){const e=elFind('Featured Extras','Regular',true);for(const k in S)if(/Regular/.test((S[k].d||{})['Featured Extras']||''))elAttach(k,e)}const e=Object.values(EL).find(x=>x.cat==='Featured Extras');elRename(e.id,'Old Regular');saveSoon()});await w(1000);await tool('budget','');T('role renamed: not marked',(await blk(/Gil Ostrow/)).every(x=>!x.gone),[await blk(/Gil/),await E(()=>[GroveGone.map(),GrovePeople.dpRoles()])]);
 await tool('sched','Schedule',1200);await page.mouse.click(700,5);await E(()=>{const e=Object.values(EL).find(x=>x.cat==='Featured Extras');for(const k in S){S[k].els=(S[k].els||[]).filter(y=>y!==e.id);syncD(k)}delete EL[e.id];saveSoon();render()});await w(1200);await tool('budget','');T('role gone: marked',(await blk(/Gil Ostrow/)).every(x=>x.gone),await blk(/Gil/));
 // ---- lock keeps what it was locked with
 await E(()=>GroveBB.lvl('top'));await page.mouse.click(700,5);const before=(await blocks()).t;await E(()=>GroveBB.lock());await w(700);const lk=(await blocks()).t;await tool('people','Roster');await page.mouse.click(700,5);await E(()=>{const id=GrovePeople.newCrew();GrovePeople.nameIn(id,'Leo Marsh');return GrovePeople.nameDone(id,'Leo Marsh')});await w(700);await tool('budget','');T('locked total holds when someone comes back',lk===before&&(await blocks()).t===lk,[before,lk,(await blocks()).t]);await E(()=>GroveBB.lock());await w(500);
 // ---- refresh
 const s0=await blocks();await E(async()=>{await GroveBoard.handle().flush()});await w(1800);await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await w(3500);await tool('budget','',3000);const s1=await blocks();T('after a refresh the same marks and total',JSON.stringify(s0.o)===JSON.stringify(s1.o)&&s0.t===s1.t,[s0.t,s1.t,s0.o.filter((x,i)=>JSON.stringify(x)!==JSON.stringify(s1.o[i])),s1.o.length]);
 for(const [a,p] of [['people','Contact List'],['people','Info Forms'],['people','Casting'],['call','Days'],['call','Call Sheets'],['call','Travel'],['clear','Releases'],['clear','Production Book'],['credits',''],['dpr','Daily Reports'],['needs',''],['onset',''],['live',''],['wrap',''],['deliv',''],['rights',''],['postsch',''],['hat','']])await tool(a,p,1000);
 T('no page errors',!errs.length,errs.slice(0,4));
}
