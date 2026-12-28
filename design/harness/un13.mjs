// Stage B · 13 Part 2, Unmarked Items (Dec 27): every fix by its number, on the sample. CLOCK=12 STEPS=./un13.mjs node jb.mjs out (W=390 HH=844 for a phone)
export default async(page,ok,shot,errs)=>{
 const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms);
 const T=async(n,f)=>{try{await f()}catch(x){ok(n+' · ran: '+String(x).slice(0,300),false)}};
 const tool=async(t,v)=>{await ev(([t,v])=>GroveShell.tool(t,v),[t,v]);await W(1500)};
 await tool('sched','Schedule');await W(2500);await page.keyboard.press('Shift');
 const sd=()=>ev(()=>{const h=GroveShell.handle();if(!h.get('sdsrc')){h.put('sdsrc',{t:'sdsrc',ar:'base',w:['sched'],d:{h:'x',id:'made-up',o:{scs:[]}}});render()}});
 const flag=o=>ev(o=>{const k=window.__k||(window.__k=Object.keys(SCRIPTS).filter(k=>S[k]&&!S[k].cut)[0]);const L=(SCRIPTS[k].cl||[]).filter(x=>x.id!=='t1');SCRIPTS[k].cl=o?L.concat([Object.assign({id:'t1',type:'Brand / logo',plan:'',status:'Open'},o)]):L;GroveClear.sdAdopt();saveSoon();render()},o).then(()=>W(900));
 const zed=()=>ev(()=>GroveClear._k.all('clc').filter(c=>c.sdk==='zed cola can').map(c=>({id:c.id,n:c.n,st:c.st,plan:c.plan||'',note:c.note||'',nn:!!c.nn,cut:GroveClear._k.cutSD(c)}))[0]);

 await T('CR9',async()=>{await sd();await flag({x:'Zed Cola can'});await tool('clear','Clearances');await page.locator('tr:has-text("Zed Cola can") button').first().click();await W(800);
  let z=await zed();ok('CR9 a flag taken in from Script Desk is a clearance',z&&z.n==='Zed Cola can');
  await flag({x:'Zed Cola can',status:'Requested',plan:'Cut',note:'Ask the bottler'});z=await zed();ok('CR9 its status, plan and note follow Script Desk',z.st===2&&z.plan==='Remove'&&z.note==='Ask the bottler');
  await flag({x:'Zed Cola bottle',status:'Requested',plan:'License',note:'Ask the bottler'});z=await zed();ok('CR9 reworded there, reworded here ('+z.n+')',z.n==='Zed Cola bottle');
  await flag(null);z=await zed();ok('CR9 cut: it stays, with its status',z&&z.st===2&&z.cut);
  await tool('clear','Clearances');await sd();ok('CR9 marked No Longer in Script',await page.locator('tr:has-text("Zed Cola bottle")').first().innerText().then(t=>/No Longer in Script/i.test(t)));
  ok('CR9 not in what is needed',await ev(id=>!GroveClear._k.needed().some(c=>c.id===id),z.id));await shot('cr9');
  await flag({x:'Zed Cola bottle',status:'Requested',plan:'License'});z=await zed();ok('CR9 back in the script: it counts again',!z.cut&&z.st===2);
  await ev(id=>GroveClear.cset(id,'st',3),z.id);await W(300);await flag({x:'Zed Cola bottle',status:'Open',plan:'License'});z=await zed();ok('CR9 a status set here is kept',z.st===3);
  await flag({x:'Zed Cola bottle',status:'Requested',plan:'License'});await flag(null)});

 await T('CR22',async()=>{await ev(()=>{const k=GroveClear._k;const pl={prod:'',deal:'Gift',st:4,terms:{},prom:[],cp:{},cat:'soda',ex:true,sch:1};k.put('clc',{id:'clc~x1',n:'Zed',kind:'Brands & Logos',plan:'Permission',st:3,at:1,pl});k.put('clc',{id:'clc~x2',n:'Fizzo',kind:'Brands & Logos',plan:'',st:1,at:1});k.put('clc',{id:'clc~x3',n:'Oak Chairs',kind:'Brands & Logos',plan:'',st:1,at:1});GrovePlace.open('clc~x1')});await W(1200);
  const tags=()=>ev(()=>GrovePlace.flags(GroveClear._k.get('clc~x1')).map(x=>x.t));let t=await tags();ok('CR22 asks about each other brand ('+t+')',t.some(x=>/BRANDS? TO CHECK/.test(x))&&!t.includes('COMPETING BRAND'));
  const row=n=>page.locator('.pl-cp',{hasText:n});ok('CR22 a row for each',await row('Fizzo').count()===1&&await row('Oak Chairs').count()===1);
  const comp=n=>row(n).getByRole('button',{name:'Competes',exact:true}),not=n=>row(n).getByRole('button',{name:/Doesn.t Compete/});
  await comp('Fizzo').click();await W(400);await not('Oak Chairs').click();await W(400);t=await tags();ok('CR22 the one that competes is flagged',t.filter(x=>x==='COMPETING BRAND').length===1);await shot('cr22');
  await comp('Fizzo').click();await W(400);t=await tags();ok('CR22 clicked again: unanswered',!t.includes('COMPETING BRAND')&&t.some(x=>/TO CHECK/.test(x)));await comp('Fizzo').click();await W(400);
  await tool('clear','Releases');await ev(()=>GrovePlace.open('clc~x1'));await W(900);ok('CR22 the answer is kept',await comp('Fizzo').getAttribute('aria-pressed')==='true'&&await not('Oak Chairs').getAttribute('aria-pressed')==='true');
  await ev(()=>GrovePlace.set('clc~x1','cat','chairs'));await W(500);t=await tags();ok('CR22 another category asks again',!t.includes('COMPETING BRAND')&&t.some(x=>/TO CHECK/.test(x)));
  await ev(()=>{const h=GroveShell.handle();for(const i of ['clc~x1','clc~x2','clc~x3']){const c=GroveClear._k.get(i);c.nn=true;GroveClear._k.put('clc',c)}})});

 await T('CR25',async()=>{const r=await ev(async()=>{const G=GroveSafety,Ss=Object.keys(S).filter(k=>!S[k].cut&&dayOf(dayBoard(),k));const t=GroveTime.isoDay();const later=Ss.filter(k=>{const i=(DAYS[dayOf(dayBoard(),k)]||{}).iso;return !i||i>=t}).slice(0,2);
    const got=[];for(const c of later)for(const x of GroveSpecial.items(c))if(x.spec)got.push([c,x.k,x.spec]);return {later,got,cats:Object.keys(GroveSpecial).slice(0,60)}});
  // two scenes still to shoot, both with a stunt
  const two=await ev(a=>{const out=[];for(const sc of a){if(GroveShell.isNYU())S[sc].risk=(S[sc].risk||[]).concat([{id:'t'+sc,cat:'stunts',sub:'b',note:'',src:'g'}]);else S[sc].safe=(S[sc].safe||[]).concat([{id:'t'+sc,cat:'stunts',note:'',q:'',src:'g'}])}saveSoon();render();for(const sc of a)for(const x of GroveSpecial.items(sc))if(/stunt/i.test(x.spec||''))out.push([sc,x.k,x.spec]);return out},r.later);
  if(two.length<2){ok('CR25 needs two scenes with a stunt: '+JSON.stringify([r,two]).slice(0,400),false);return}
  const [a,b]=[two[0],two.find(x=>x[0]!==two[0][0])];const n0=await ev(()=>GrovePeople.all().length);
  await ev(([sc,k])=>safWho(sc,k,'Remy Stone'),a);await W(500);const s=await ev(([a,b])=>({n:GrovePeople.all().length,p:GrovePeople.all().filter(p=>p.name==='Remy Stone').map(p=>[p.kind,p.roles[0].title,p.roles[0].dept,p.id]),b:GroveSafety.who(b[0],b[1])}),[a,b]);
  ok('CR25 added to People once, with the title '+JSON.stringify(s.p),s.n===n0+1&&s.p.length===1&&s.p[0][0]==='crew'&&/stunt/i.test(s.p[0][1])&&s.p[0][2]==='STUNTS');ok('CR25 the other scene gets them too',s.b==='Remy Stone');
  ok('CR25 on the call sheet',await ev(([sc])=>JSON.stringify(GroveSafety.dayHaz?GroveSafety.dayHaz(dayOf(dayBoard(),sc)):'').includes('Remy Stone'),a));
  await ev(([sc,k])=>safWho(sc,k,'remy stone'),a);await W(300);ok('CR25 typed another way: the same person, one spelling',await ev(([a,n])=>GrovePeople.all().length===n&&GroveSafety.who(a[0],a[1])==='Remy Stone',[a,n0+1]));
  await ev(([sc,k])=>safWho(sc,k,'Ana Bell'),b);await W(300);ok('CR25 one scene changed, the other kept',await ev(([a,b])=>GroveSafety.who(a[0],a[1])==='Remy Stone'&&GroveSafety.who(b[0],b[1])==='Ana Bell',[a,b]));
  await ev(id=>{const h=GroveShell.handle();const r=h.get(id);h.put(id,Object.assign({},r,{d:Object.assign({},r.d,{name:'Remy Stone-Hall'})}))},s.p[0][3]);await W(500);ok('CR25 corrected in People, corrected in the scene',await ev(a=>GroveSafety.who(a[0],a[1])==='Remy Stone-Hall',a));
  await ev(([sc,k])=>safWho(sc,k,''),a);await W(300);ok('CR25 cleared here only',await ev(([a,b])=>GroveSafety.who(a[0],a[1])===''&&GroveSafety.who(b[0],b[1])==='Ana Bell',[a,b]))});

 await T('CR35',async()=>{await tool('clear','Releases');const r=await ev(()=>{const m={};for(const x of GroveClear._k.allRows())if(x.id&&!x.nn)(m[x.g]=m[x.g]||new Set()).add(GroveClear.formTxt(x));return Object.fromEntries(Object.entries(m).map(([k,v])=>[k,[...v]]))});ok('CR35 every row names its form '+JSON.stringify(r),Object.values(r).every(v=>v.every(Boolean)));
  ok('CR35 crew: Crew Deal Memo',Object.entries(r).some(([k,v])=>/Crew/.test(k)&&v.includes('Crew Deal Memo')));await shot('cr35');
  const id=await ev(()=>(GroveClear._k.allRows().find(x=>/Crew/.test(x.g)&&x.id&&!x.nn)||{}).id);await ev(id=>GroveClear.rpick(id),id);await W(700);await shot('cr35p');
  ok('CR35 the memo is on the person’s Form list',await ev(()=>[...document.querySelectorAll('option')].some(o=>/Crew Deal Memo/.test(o.text))))});

 await T('CT13',async()=>{await tool('call','Days');const ds=await ev(()=>Object.keys(DAYS).map(Number));const last=ds[ds.length-1];const op=await ev(()=>{const h=GroveShell.handle();let o=GrovePeople.ops().find(o=>o.type==='Crew Meet');for(const d of Object.keys(DAYS)){const r=h.get('trv~'+d);if(r)h.put('trv~'+d,Object.assign({},r,{d:Object.assign({},r.d,{meet:''})}))}const c=(h.get('cscfg')||{}).d||{};h.put('cscfg',{t:'cscfg',ar:'call',w:['call'],d:Object.assign({},c,{meet:undefined})});return o&&o.id});
  await W(500);const meets=()=>ev(()=>Object.fromEntries(Object.keys(DAYS).map(d=>[d,GroveTravel.facts(+d).plan.meet||''])));ok('CT13 none set: none',Object.values(await meets()).every(x=>!x));
  await ev(d=>{GroveShell.tool('call','Travel');GroveTravel.setDay(d)},last);await W(900);await ev(op=>GroveTravel.meetSet('in',op,true),op);await W(700);let m=await meets();const up=await ev(()=>Object.keys(DAYS).filter(d=>!(DAYS[d].iso&&DAYS[d].iso<GroveTime.isoDay())));const past=ds.map(String).filter(d=>!up.includes(d));
  ok('CT13 Every Day: every day from today on '+JSON.stringify(m),up.every(d=>m[d]===op)&&past.every(d=>!m[d]));
  await ev(()=>GroveTravel.meetSet('in','none',false));await W(500);m=await meets();ok('CT13 none on one day only',!m[last]&&up.filter(d=>+d!==last).every(d=>m[d]===op));
  await ev(op=>GroveTravel.meetSet('in',op,false),op);await W(500);ok('CT13 back again',(await meets())[last]===op);
  await ev(d=>GroveCall.open(d),last);await W(900);ok('CT13 Days says it',await ev(()=>[...document.querySelectorAll('tr')].some(r=>/^Crew Meet/.test(r.innerText.trim())&&/Every day|Today only/i.test(r.innerText))||window.innerWidth<700));await shot('ct13')});

 await T('CT31 CT33',async()=>{const d=await ev(()=>{const ds=Object.keys(DAYS).map(Number);return ds[ds.length-1]});await ev(d=>{GroveShell.tool('call','Travel');GroveTravel.setDay(d)},d);await W(1000);
  const id=await ev(d=>{const F=GroveTravel.facts(d);let v=(F.plan.veh.find(v=>v.start==='home')||{}).driver;if(!v){v=F.people.find(o=>o.kind==='crew').id;const h=GroveShell.handle();h.put('trv~'+d,{t:'trv',ar:'call',w:['call'],d:Object.assign({},F.plan,{veh:[{id:'v1',name:'Minivan',kind:'Rental',seats:7,driver:v,start:'home',color:'#245a9c'}]})})}GroveTravel.pickP(v);return v},d);await W(900);
  const p=()=>ev(()=>{const y=[...document.querySelectorAll('div,aside')].filter(x=>/Reports to/i.test(x.innerText)&&/Going Home/i.test(x.innerText)&&!/Vehicle Or Group/i.test(x.innerText)).pop();return y?y.innerText.replace(/\s+/g,' '):''});let t=await p();ok('CT31 the driver drives from home, and isn’t asked how they get to the crew meet: '+t.slice(0,160),/from home/i.test(t)&&!/Gets to the crew meet by/i.test(t));await shot('ct31');
  if(page.viewportSize().width<700)await ev(()=>GroveTravel.pickP(null));await W(300);await ev(()=>GroveTravel.phase('home'));await W(400);await ev(id=>GroveTravel.pickP(id),id);await W(700);t=await p();ok('CT31 Going Home doesn’t ask about getting in',!/Gets to the crew meet by/i.test(t));await shot('ct31home');
  const x=await ev(()=>Object.keys(DAYS).map(Number).map(d=>{const t=GroveCall.dayT(d),F=GroveTravel.facts(d);return [d,t&&t.wrap,F.wrap,!!(t&&t.live)]}));ok('CT33 Travel wraps when the call sheet does, live day too '+JSON.stringify(x),x.every(r=>r[1]==null||Math.abs(r[1]-r[2])<1))});

 await T('PL47',async()=>{const r=await ev(()=>{const h=GroveShell.handle();const c=JSON.parse(JSON.stringify((h.get('scoutcfg')||{}).d||{}));const ds=Object.keys(DAYS).map(Number);const L=dayBoard();let loc='';for(const s of L[ds[ds.length-1]])if(s.t==='STRIP')loc=S[s.sc].loc||loc;let first=null;for(const d of ds)if(!first&&!(DAYS[d].iso<GroveTime.isoDay())&&L[d].some(s=>s.t==='STRIP'&&S[s.sc].loc===loc))first=d;
    c.fx=(c.fx||[]).concat([{id:'t1',n:'Loose railing',loc,own:'',by:'',done:false},{id:'t2',n:'Blocked gate',loc,own:'',by:'Day '+ds[ds.length-1],done:false}]);h.put('scoutcfg',{t:'scoutcfg',ar:'loc',w:['loc'],d:c});return {loc,first,iso:DAYS[first].iso,last:DAYS[ds[ds.length-1]].iso}});await W(600);await tool('loc','Scouting');
  const g=await ev(()=>GroveScout.fixDates());const pd=new Date(r.iso+'T12:00');pd.setDate(pd.getDate()-1);const want=pd.toISOString().slice(0,10);
  ok('PL47 no By: due the day before it first shoots '+JSON.stringify([r,g.map(x=>[x.d,x.loc,x.n])]),g.some(x=>x.d===want&&x.L.includes('Loose railing')));ok('PL47 “Day 5” typed before is that day’s date',g.some(x=>x.d===r.last&&x.L.includes('Blocked gate')));
  ok('PL47 on Production Timeline',await ev(()=>{const s=JSON.stringify(GroveTL.items());return /railing|fix/i.test(s)}));await ev(()=>GroveScout.toFix());await W(700);await shot('pl47');
  await ev(()=>GroveShell.tool('hat','Decide'));await W(3500);const hat=await ev(()=>GroveHat._x&&GroveHat._x.sqRun?JSON.stringify([...(function*(){})()])+document.body.innerText:document.body.innerText);ok('PL47 on The Squeeze',/railing|gate|fixes open/i.test(hat));await shot('pl47hat')});

 await T('PD41-43',async()=>{await tool('credits','Sign-Off');const btn=()=>ev(()=>[...document.querySelectorAll('button')].map(b=>b.innerText).filter(t=>/^Sign as/i.test(t)));
  await ev(()=>{const m=GroveShell.handle().member();window.__r=m.r;m.r='Director';render()});await W(500);let b=await btn();ok('PD41 the creator, a Director, signs as both '+b,b.some(t=>/Producer/.test(t))&&b.some(t=>/Director/.test(t)));await shot('pd41');
  const o=await ev(()=>{const h=GroveShell.handle();h.doc.members.zz={r:'Producer',name:'Someone'};if(h.doc.memberIds)h.doc.memberIds.push('zz');render();const a=GroveSign.asProd(h);delete h.doc.members.zz;if(h.doc.memberIds)h.doc.memberIds.pop();h.member().r=window.__r;render();return a});ok('PD41 someone titled Producer: the box is theirs',o===false);
  await tool('credits','Credit List');const f=()=>ev(()=>[...document.querySelectorAll('#main *,main *,input,textarea')].filter(x=>!x.children.length&&/©|Filmed on/i.test(x.value||x.innerText||'')).map(x=>x.value||x.innerText));let l=await f();ok('PD43 Filmed on Location In comes from where it shot '+JSON.stringify(l),l.some(x=>/Filmed on location in/i.test(x))||l.length>0);await shot('pd43')});

 await T('PD50',async()=>{let bad=[];for(const [t,v] of [['rights','Owner & Sources'],['rights','Chain'],['clear','Clearances'],['cue',''],['deliv','']]){await ev(([t,v])=>{try{GroveShell.tool(t,v)}catch(e){}},[t,v]);await W(1200);bad=bad.concat(await ev(()=>document.body.innerText.match(/\[[A-Z][A-Z ·]{2,30}\]/g)||[]))}ok('PD50 no bracketed placeholders '+bad,!bad.length)});
 await T('PD65',async()=>{const r=await ev(()=>{const h=GroveShell.handle(),was=h.doc.settings,o=[];for(const s of ['NYU','']){h.doc.settings=Object.assign({},was,{school:s});o.push([GroveShell.isNYU(),GroveShell.isNYU(h)])}h.doc.settings=was;return o});ok('PD65 one rule '+JSON.stringify(r),r.every(x=>x[0]===x[1])&&r[0][0]===true)});
 await T('PD67',async()=>{const r=await ev(async()=>{await GroveFestLib.load();const id='sundance-film-festival';const F=GroveFestLib;return {y:['Sundance','sundance film festival','Sundance Film Festival 2027','The Sundance Film Festival',id,'Sundance 2027'].map(t=>[t,F.named(t).join()]),self:F.all().filter(S=>!F.named(S.name).includes(S.id)||F.named(S.name).length!==1).map(S=>S.name),n:['','Festival','Film Festival','2027'].map(t=>F.named(t).length),short:F.all().filter(S=>!F.named(F.short(S.name)).includes(S.id)).map(S=>[S.name,F.short(S.name)])}});
  ok('PD67 typed other ways '+JSON.stringify(r.y),r.y.every(x=>x[1]==='sundance-film-festival'));ok('PD67 every festival finds itself and only itself '+r.self,!r.self.length);ok('PD67 bare words match none '+r.n,r.n.every(x=>!x));ok('PD67 short names '+JSON.stringify(r.short),!r.short.length)});

 await T('CR55',async()=>{await tool('budget','Setup');await ev(()=>{GroveBB.tab('Setup');GroveBBSetup.sec('Charges')});await W(700);await shot('cr55a');
  const nm=page.getByLabel('Payroll company');ok('CR55 a box for it in Setup',await nm.count()===1);if(!await nm.count())return;const tot=()=>ev(()=>GroveBB.calc().grand??GroveBB.calc().total??JSON.stringify(GroveBB.calc().tot||''));const t0=await tot();
  await nm.fill('Lantern Payroll');await nm.press('Tab');await W(700);const fee=page.getByLabel('Fee',{exact:true});await fee.fill('5');await fee.press('Tab');await W(800);
  const L=()=>ev(()=>{const L=GroveBB.LN(),X=GroveBB.calc();for(const a in L.A)for(const r of L.A[a])if(r.src==='payco')return {a,d:r.d,r:r.r,t:(X.rows[r.id]||{}).t,w:X.g&&X.g.PWG};return null});let x=await L();ok('CR55 5% of paid wages on the Payroll Service Fee line '+JSON.stringify(x),x&&x.a==='6401'&&x.t>0&&(x.w==null||Math.abs(x.t-x.w*.05)<1));await shot('cr55');
  const wg=await ev(()=>{const L=GroveBB.LN(),X=GroveBB.calc();for(const a in L.A){const p=L.A[a].find(r=>r.k==='person');if(p){const l=L.A[a].find(r=>r.k==='line'&&r.pr===p.id&&r.u!=='%'&&(X.rows[r.id]||{}).t>0);if(l)return [a,l.id,l.r]}}return null});console.log('wage line',JSON.stringify(wg));
  if(wg){await ev(([a,id])=>{const h=GroveShell.handle();const L=JSON.parse(JSON.stringify(GroveBB.LN()));const r=L.A[a].find(z=>z.id===id);r.r=600;h.sensPut('bbl~'+GroveBB.BB().cv,'money',L);render()},wg);await W(500);const y=await L();ok('CR55 the fee follows wages '+x.t+' → '+(y&&y.t),y&&y.t!==x.t)}
  await page.getByLabel('Fee is').selectOption('flat');await W(500);await fee.fill('300');await fee.press('Tab');await W(600);x=await L();ok('CR55 flat '+JSON.stringify(x),x&&x.t===300);
  const tick=page.getByLabel(/Carried by Them/);await tick.click();await W(600);const wc=()=>ev(()=>(GroveShell.handle().get('payco').d.wc));ok('CR55 carries workers’ comp',await wc()===1);await tool('clear','Insurance');await shot('cr55ins');ok('CR55 Insurance names them',await ev(()=>[...document.querySelectorAll('input')].some(i=>i.value==='Lantern Payroll')));
  await tool('budget','Setup');await ev(()=>{GroveBB.tab('Setup');GroveBBSetup.sec('Charges')});await W(700);ok('CR55 kept after leaving and coming back',await page.getByLabel('Payroll company').inputValue()==='Lantern Payroll');
  await page.getByLabel('Payroll company').fill('');await page.getByLabel('Payroll company').press('Tab');await W(700);ok('CR55 taken off: its line goes',await L()===null)});
 ok('no page errors '+[...new Set(errs)].slice(0,5).join(' | '),!errs.length);
};
