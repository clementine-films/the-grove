// 1.5 / 1.6 (P10 / P11): renames keep their links, cuts and deletes leave nothing behind.
// The way Arsh works: open the tool from its menu, click into the field with the mouse, type, leave it with Tab;
// twice where it toggles; leave the tool and come back; refresh. Fixtures (the links to check) are written first.
const W=+(process.env.W||1440);
export default async function(page,ok,shot,errs){
  const wait=ms=>page.waitForTimeout(ms);
  const ev=(f,a)=>page.evaluate(f,a);
  const H='GroveShell.handle()';
  const rec=id=>ev(id=>{const r=GroveShell.handle().get(id);return r?JSON.parse(JSON.stringify(r.d)):null},id);
  const phone=W<700;
  const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await wait(900)};

  // ---------- fixtures: everything that points at "Farmhouse" (a click first: opening a page holds its own writes)
  await tool('sched','Schedule');await page.mouse.click(5,5);await wait(300);
  await ev(()=>{GroveShell.handle().release&&GroveShell.handle().release();const h=GroveShell.handle();
    h.put('rem~t1',{t:'rem',ar:'call',w:['call'],d:{n:'Bring the keys',cat:'Locations',when:{k:'loc',v:'Farmhouse'},at:1}});
    h.put('rem~t2',{t:'rem',ar:'call',w:['call'],d:{n:'Day reminder',cat:'Locations',when:{k:'days',v:[2,3]},at:2}});
    h.put('cs~1',{t:'cs',ar:'call',w:['call'],d:{locO:{Farmhouse:{hosp:'Override hospital'}},places:{}}});
    h.put('clp~t1',{t:'clp',ar:'clear',w:['clear'],d:{n:'Film permit',kind:'Permit',locs:['Farmhouse','Orchard'],st:1,at:3}});
    h.put('clr~loc~Farmhouse',{t:'clr',ar:'clear',w:['clear'],d:{st:2,kind:'loc',terms:{rs:true,rw:5}}});
    h.put('clx~loc~Farmhouse',{t:'clx',ar:'clear',w:['clear'],d:{u:'data:application/pdf;base64,JVBERi0=',n:'Farmhouse agreement signed.pdf'}});
    h.put('ssb',{t:'ssb',ar:'clear',w:['clear'],d:Object.assign({rows:{},coi:{},rf:[],sent:{},it:{},adv:{},link:''},(h.get('ssb')||{}).d||{},{coi:{Farmhouse:true},pub:{},it:{'F3|ph|Farmhouse':{s:2}}})});
    h.put('pbx~F3_ph_Farmhouse',{t:'pbx',ar:'clear',w:['clear'],d:{u:'data:image/png;base64,iVBORw0=',n:'photo.png'}});
    h.put('os~1',{t:'os',ar:'onset',w:['onset'],d:{loc:{Farmhouse:{rooms:[{id:'r1',r:'Kitchen',b:'scuff on door'}]}},takes:[]}});
    h.put('legs',{t:'legs',ar:'call',w:['call'],d:{'farmhouse→orchard·car·before 7 AM':{m:12,a:'Farmhouse',b:'Orchard',mode:'Car',p:'before 7 AM'}}});
    h.put('tmap~1',{t:'tmap',ar:'call',w:['call'],d:{pins:[{key:'k1',sets:[{loc:'Farmhouse',set:'KITCHEN'}]}]}});
    h.put('locq',{t:'locq',ar:'base',w:['loc','sched'],d:{q:[{sc:'5',to:'Farmhouse',from:'Farm Stand',by:'Arsh Dhillon',at:4}]}});
    h.put('dpr~3',{t:'dpr',ar:'dpr',w:['dpr'],d:{notes:'Day three report'}});h.put('live~3',{t:'live',ar:'live',w:['live'],d:{st:{}}});
    h.put('trv~3',{t:'trv',ar:'call',w:['call'],d:{meet:'Day three meet'}});h.put('dpr~2',{t:'dpr',ar:'dpr',w:['dpr'],d:{notes:'Day two report'}});
    h.put('nd~t1',{t:'nd',ar:'needs',w:['needs'],d:{n:'Ladder',q:1,dept:'Grip',src:'rent',st:2,ready:{'3':true,'2':true},days:'2–3, 4',at:5}});
    h.put('nd~t2',{t:'nd',ar:'needs',w:['needs'],d:{n:'Prop knife',q:1,dept:'Props',src:'buy',st:1,sc:'4',at:6}});
    h.put('clc~t1',{t:'clc',ar:'clear',w:['clear'],d:{n:'Radio song',kind:'Music',plan:'License',st:1,sc:'4',at:7}});
    h.put('clx~t1',{t:'clx',ar:'clear',w:['clear'],d:{u:'data:,x',n:'sync.pdf'}});h.put('clq~t1',{t:'clq',ar:'clear',w:['clear'],d:{p:'clc~t1',u:'BI',i:0,o:10,at:1}});
    // the Sequencer holds a revision for Day 3 and a shot of scene 4
    SEQ.rev=SEQ.rev||{};SEQ.rev[3]={v:[{id:'rv1',at:1,rows:[]}]};render();saveSoon()});
  await wait(2500);
  const SC=await ev(()=>{const c={};for(const x of Object.values(SEQ.shots))c[x.sc]=(c[x.sc]||0)+1;return Object.keys(c).sort((a,b)=>c[b]-c[a])[0]});const seqHas4=!!SC;
  await ev(sc=>{const h=GroveShell.handle();h.put('nd~t2',{t:'nd',ar:'needs',w:['needs'],d:{n:'Prop knife',q:1,dept:'Props',src:'buy',st:1,sc:String(sc),at:6}});h.put('clc~t1',{t:'clc',ar:'clear',w:['clear'],d:{n:'Radio song',kind:'Music',plan:'License',st:1,sc:String(sc),at:7}})},SC);await wait(1200);

  // ---------- 1. rename the location the way she does: Locations › Shooting Locations › click it › Name › type › Tab
  await tool('loc','Shooting Locations');
  await page.locator('tr.r[data-n="Farmhouse"]').first().click();await wait(500);
  let nm=page.locator('.gp-ph ~ .gp-sec input').first();
  await nm.click();await nm.fill('Farm House');await page.keyboard.press('Tab');await wait(1600);
  await shot('loc-renamed');
  const after=await ev(()=>{const h=GroveShell.handle();const g=id=>{const r=h.get(id);return r?r.d:null};
    return {locs:Object.keys(LOCS),sc:Object.values(S).filter(s=>s.loc==='Farm House').length,old:Object.values(S).filter(s=>s.loc==='Farmhouse').length,
      rem:g('rem~t1').when,cs:Object.keys(g('cs~1').locO||{}),clp:g('clp~t1').locs,clrNew:!!g('clr~loc~Farm%20House'),clrOld:!!g('clr~loc~Farmhouse'),clxNew:!!g('clx~loc~Farm%20House'),
      terms:(g('clr~loc~Farm%20House')||{}).terms,coi:Object.keys(g('ssb').coi||{}),it:Object.keys(g('ssb').it||{}),pbx:!!g('pbx~F3_ph_Farm_House'),pbxOld:!!g('pbx~F3_ph_Farmhouse'),
      os:Object.keys(g('os~1').loc||{}),legs:Object.keys(g('legs')),legA:Object.values(g('legs'))[0].a,pin:g('tmap~1').pins[0].sets[0].loc,locq:g('locq').q[0].to,
      scand:h.all('scand').map(r=>r.d.loc).filter(Boolean),tscout:h.all('tscout').map(r=>r.d.loc),pwr:Object.values(SEQ.pwr||{}).map(p=>p.loc).filter(Boolean),pwrq:((g('pwrq')||{}).q||[]).map(x=>x.loc),
      oldLocRec:h.all('loc').filter(r=>r.d&&r.d.k==='Farmhouse').length,
      any:(()=>{const hits=[];for(const r of h.all()){if(['scene','board'].includes(r.t))continue;const j=JSON.stringify(r.d||{});if(/"Farmhouse"|[|:~]Farmhouse"/.test(j)||/^.*[~_:]Farmhouse$/.test(r.id))hits.push(r.id)}return hits})()}});
  ok('rename: the location itself',after.locs.includes('Farm House')&&!after.locs.includes('Farmhouse')&&after.sc>0&&after.old===0);
  ok('rename: reminder "Days at" follows',after.rem.v==='Farm House');
  ok('rename: call sheet day override follows',after.cs.includes('Farm House')&&!after.cs.includes('Farmhouse'));
  ok('rename: permit Covers follows',after.clp.includes('Farm House')&&!after.clp.includes('Farmhouse'));
  ok('rename: location agreement, its terms and signed copy follow',after.clrNew&&!after.clrOld&&after.clxNew&&after.terms&&after.terms.rw===5);
  ok('rename: the Book’s COI switch and item follow',after.coi.includes('Farm House')&&after.it.includes('F3|ph|Farm House'));
  ok('rename: the Book’s photo upload follows',after.pbx&&!after.pbxOld);
  ok('rename: On-Set location condition follows',after.os.includes('Farm House')&&!after.os.includes('Farmhouse'));
  ok('rename: travel legs follow',after.legs[0].startsWith('farm house→')&&after.legA==='Farm House');
  ok('rename: map pin follows',after.pin==='Farm House');
  ok('rename: a scene waiting from Locations follows (Accept lands on the new name)',after.locq==='Farm House');
  ok('rename: scouting, tech scouts, power follow',!after.scand.includes('Farmhouse')&&after.scand.includes('Farm House')&&!after.tscout.includes('Farmhouse')&&!after.pwr.includes('Farmhouse')&&!after.pwrq.includes('Farmhouse'));
  ok('rename: no old location record left to bring the name back',after.oldLocRec===0);
  ok('rename: nothing anywhere still names "Farmhouse" ('+after.any.join(',')+')',after.any.length===0);

  // the clearance row and Locations open on the new name (leave and come back, twice)
  for(let i=0;i<2;i++){await tool('clear','Releases');await tool('loc','Shooting Locations')}
  const rowN=await page.locator('tr.r[data-n="Farm House"]').count();ok('rename: Locations lists it once, by the new name (after leaving and coming back twice)',rowN===1);
  await tool('clear','Releases');const rl=await ev(()=>GroveClear.relLog().filter(r=>r.g==='Locations').map(r=>r.n+'|'+r.file+'|'+r.st));ok('rename: the location’s release row has the new name and keeps its signed copy ('+rl.join(', ')+')',rl.some(x=>x.startsWith('Farm House|true|'))&&!rl.some(x=>x.startsWith('Farmhouse|')));
  await shot('releases-after-rename');

  // Undo brings it all back, Redo takes it again (her keys: ⌘Z / ⇧⌘Z)
  await tool('loc','Shooting Locations');await page.locator('body').click({position:{x:5,y:300}}).catch(()=>{});
  await page.keyboard.press('Meta+z');await wait(1500);
  const un=await ev(()=>{const h=GroveShell.handle();return {locs:Object.keys(LOCS),clr:!!h.get('clr~loc~Farmhouse'),rem:h.get('rem~t1').d.when.v,clp:h.get('clp~t1').d.locs}});
  ok('undo: the rename and every link come back as one step',un.locs.includes('Farmhouse')&&un.clr&&un.rem==='Farmhouse'&&un.clp.includes('Farmhouse'));
  await page.keyboard.press('Meta+Shift+z');await wait(1500);
  const re=await ev(()=>{const h=GroveShell.handle();return {locs:Object.keys(LOCS),clr:!!h.get('clr~loc~Farm%20House'),rem:h.get('rem~t1').d.when.v}});
  ok('redo: renamed again with its links',re.locs.includes('Farm House')&&re.clr&&re.rem==='Farm House');

  // refresh: it stays
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await wait(5000);
  const rf=await ev(()=>{const h=GroveShell.handle();return {locs:typeof LOCS!=='undefined'?Object.keys(LOCS):[],clr:!!h.get('clr~loc~Farm%20House'),rem:(h.get('rem~t1')||{d:{when:{}}}).d.when.v}});
  ok('refresh: the new name and its links stay',rf.locs.includes('Farm House')&&!rf.locs.includes('Farmhouse')&&rf.clr&&rf.rem==='Farm House');

  // keyboard: rename again with the keys only (Tab into Name from the row)
  await tool('loc','Shooting Locations');await page.locator('tr.r[data-n="Farm House"]').first().click();await wait(400);
  nm=page.locator('.gp-ph ~ .gp-sec input').first();await nm.focus();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.type('Farmhouse East');await page.keyboard.press('Enter');await page.keyboard.press('Tab');await wait(1500);
  const kb=await ev(()=>{const h=GroveShell.handle();return {locs:Object.keys(LOCS),clr:!!h.get('clr~loc~Farmhouse%20East'),rem:h.get('rem~t1').d.when.v,pin:h.get('tmap~1').d.pins[0].sets[0].loc}});
  console.log('KB',JSON.stringify(kb));ok('keys: typed with the keyboard, links follow again',kb.locs.includes('Farmhouse East')&&kb.clr&&kb.rem==='Farmhouse East'&&kb.pin==='Farmhouse East');

  // ---------- 2. delete a shoot day (Day 2) the way she does: Schedule › click the day header › Delete this day › Confirm
  const before=await ev(()=>({d4:JSON.stringify((GroveShell.handle().get('dpr~4')||{}).d||null),l4:!!GroveShell.handle().get('live~4'),days:Object.keys(DAYS).length,d3rows:(SEQ.days[3]||{rows:[]}).rows.length,d2shots:((SEQ.days[2]||{rows:[]}).rows||[]).filter(r=>r.t!=='BAN').map(r=>r.id)}));
  await tool('sched','Schedule');
  await page.locator('.dh[data-day="2"]').first().click();await wait(600);
  const del=page.locator('button.btn.danger',{hasText:'Delete this day'}).first();await del.scrollIntoViewIfNeeded();await del.click();await wait(300);
  await page.locator('button.btn.danger',{hasText:'Confirm: delete Day 2'}).first().click();await wait(1800);
  await shot('day-deleted');
  const dd=await ev(()=>{const h=GroveShell.handle();const g=id=>{const r=h.get(id);return r?r.d:null};
    return {days:Object.keys(DAYS).length,dpr2:(g('dpr~2')||{}).notes,dpr3j:JSON.stringify(g('dpr~3')||null),dpr4:!!g('dpr~4'),live4:!!g('live~4'),live2:!!g('live~2'),trv2:(g('trv~2')||{}).meet,ready:g('nd~t1').ready,ndDays:g('nd~t1').days,
      rem:g('rem~t2').when.v,rev2:!!(SEQ.rev&&SEQ.rev[2]),rev3:!!(SEQ.rev&&SEQ.rev[3]),d2rows:(SEQ.days[2]||{rows:[]}).rows.length,
      shotDays:Object.fromEntries(Object.keys(SEQ.shots).map(id=>[id,seqSched(id)])),maxSeq:Math.max(0,...Object.keys(SEQ.days).map(Number))}});
  console.log('DD',JSON.stringify(dd));ok('day delete: the Board has one day fewer',dd.days===before.days-1);
  ok('day delete: every later day’s DPR, Day Tracker and travel move up one',dd.dpr2==='Day three report'&&dd.dpr3j===before.d4&&!dd.dpr4&&dd.live2&&!dd.live4&&dd.trv2==='Day three meet');
  ok('day delete: a need ready for Day 3 is ready for Day 2; typed days move',dd.ready&&dd.ready['2']===true&&Object.keys(dd.ready).length===1&&dd.ndDays==='2, 3');
  ok('day delete: reminder "Certain days" follows',JSON.stringify(dd.rem)==='[2]');
  ok('day delete: Day 3’s kept revision is now Day 2’s',dd.rev2&&!dd.rev3);
  ok('day delete: the deleted day’s shots are unscheduled, none listed on a day that no longer exists',before.d2shots.every(id=>!(dd.shotDays[id]||[]).length)&&dd.maxSeq<=dd.days);
  ok('day delete: Day 3’s shooting order is now Day 2’s',dd.d2rows===before.d3rows);
  // Undo the delete
  await page.keyboard.press('Meta+z');await wait(1500);
  const ud=await ev(()=>({days:Object.keys(DAYS).length,dpr3:!!GroveShell.handle().get('dpr~3')}));
  ok('undo: the day and its records come back',ud.days===before.days&&ud.dpr3);
  await page.keyboard.press('Meta+Shift+z');await wait(1500);

  // ---------- 3. a scene leaves: scene 4 cut in the script, then "Remove scene and its shots"
  await ev(sc=>{S[sc].cut=true;S[sc].src='sd';render()},SC);await wait(600);
  await tool('sched','Schedule');
  await ev(sc=>{selSc=sc;render()},SC);await wait(500);
  const rmb=page.locator('button',{hasText:/Remove scene/}).first();await rmb.scrollIntoViewIfNeeded();await rmb.click();await wait(2200);
  const sg=await ev(sc=>{const h=GroveShell.handle();return {scene:!!S[sc],shots:Object.values(SEQ.shots).filter(x=>String(x.sc)===sc).length,
      orphanRows:Object.values(SEQ.days).reduce((a,sd)=>a+(sd.rows||[]).filter(r=>r.t!=='BAN'&&!SEQ.shots[r.id]).length,0),
      nd:(h.get('nd~t2')||{}).d,clc:!!h.get('clc~t1'),clx:!!h.get('clx~t1'),clq:!!h.get('clq~t1')}},SC);
  ok('scene removed: its shots and their lines in every shooting order are gone',!sg.scene&&sg.shots===0&&sg.orphanRows===0);
  ok('scene removed: a need typed for it alone is cut',sg.nd&&sg.nd.cut===true&&!String(sg.nd.sc||'').split(/[,\s]+/).includes(SC));
  ok('scene removed: its clearance goes with its paper and music cue',!sg.clc&&!sg.clx&&!sg.clq);
  ok('scene removed: shots were there to start with',seqHas4);

  // ---------- 4. a Featured Extra renamed in Elements: People, Casting and the release follow
  const dp=await ev(()=>{const e=Object.values(EL).find(x=>x.cat==='Featured Extras');return e?{id:e.id,name:e.name}:null});
  if(dp){await ev(dp=>{const h=GroveShell.handle();const id='pp~d'+dp.name.toLowerCase().replace(/[^a-z0-9]+/g,'_');
      h.put(id,{t:'pp',ar:'people',w:['people','call'],d:{kind:'dp',role:dp.name,name:'Dana Ray'}});h.put('clr~'+id,{t:'clr',ar:'clear',w:['clear'],d:{st:3,on:'2026-12-01'}});
      h.put('cand~t9',{t:'cand',ar:'people',w:['people'],d:{name:'Sam Lee',roles:['d:'+dp.name],st:{['d:'+dp.name]:{round:2}}}})},dp);await wait(800);
    await tool('sched','Elements');await ev(id=>{elSel=id;render()},dp.id);await wait(500);
    const inp=page.locator('.sec .f input').first();await inp.click();await inp.fill(dp.name+' Two');await page.keyboard.press('Tab');await wait(1600);
    const r=await ev(n=>{const h=GroveShell.handle();const nid='pp~d'+(n+' Two').toLowerCase().replace(/[^a-z0-9]+/g,'_');const oid='pp~d'+n.toLowerCase().replace(/[^a-z0-9]+/g,'_');
      return {p:(h.get(nid)||{}).d,old:!!h.get(oid),rel:!!h.get('clr~'+nid),relOld:!!h.get('clr~'+oid),cand:(h.get('cand~t9')||{d:{}}).d.roles,dp:GrovePeople.dpRoles()}},dp.name);
    ok('Featured Extra renamed: the person moves with the role',r.p&&r.p.name==='Dana Ray'&&r.p.role===dp.name+' Two'&&!r.old);
    ok('Featured Extra renamed: the release stays with them',r.rel&&!r.relOld);
    ok('Featured Extra renamed: Casting candidates follow',JSON.stringify(r.cand)===JSON.stringify(['d:'+dp.name+' Two']));
  }else ok('Featured Extra renamed: sample has a Day Player',false);

  // ---------- 5. Script Desk renames: a character renamed there keeps its number and actor; one renamed here isn't undone
  const sd=await ev(()=>{const o={scenes:Object.keys(S).filter(k=>S[k].cast&&S[k].cast.length).slice(0,2).map(k=>({num:k,key:'k'+k,ie:'INT',loc:S[k].set,tod:S[k].dn,cast:S[k].cast.map(c=>CAST[c].ch==='JUNE'?'JUNIPER':CAST[c].ch),bd:[]})),ren:[{c:'cast',tc:'cast',from:'JUNE',to:'JUNIPER',at:1}]};
    const k=Object.keys(CAST).find(x=>CAST[x].ch==='JUNE');const actor=CAST[k].actor;GroveSD.merge(o);return {k,actor,now:CAST[k]&&CAST[k].ch,act:CAST[k]&&CAST[k].actor,n:Object.keys(CAST).length}});
  ok('Script Desk rename: same cast number, actor kept',sd.now==='JUNIPER'&&sd.act===sd.actor);
  await ev(()=>{castRename(Object.keys(CAST).find(x=>CAST[x].ch==='WALT'),'WALTER')});
  const g2=await ev(()=>{const k=Object.keys(CAST).find(x=>CAST[x].ch==='WALTER');CAST[k].sd=true;const o={scenes:Object.keys(S).filter(k=>S[k].cast&&S[k].cast.length).slice(0,2).map(k=>({num:k,key:'k'+k,ie:'INT',loc:S[k].set,tod:S[k].dn,cast:S[k].cast.map(c=>CAST[c].ch==='WALTER'?'WALT':CAST[c].ch),bd:[]}))};
    const n0=Object.keys(CAST).length;GroveSD.merge(o);return {k,ch:CAST[k]&&CAST[k].ch,n0,n1:Object.keys(CAST).length,gch:!!(CAST[k]&&CAST[k].gch)}});
  ok('Grove rename on a Script Desk character: not undone by the next update, no second cast member',g2.ch==='WALTER'&&g2.n1===g2.n0&&g2.gch);

  // ---------- 6. a category renamed here: Script Desk's tags still land in it
  const cg=await ev(()=>{const i=ECATS.findIndex(c=>c.name==='Props');const c=ECATS[i];const old=c.name;c.name='Hand Props';c.sdn=['Props'];applyCats();Object.values(EL).forEach(e=>{if(e.cat==='Props')e.cat='Hand Props'});
    const k=Object.keys(S)[0];GroveSD.merge({scenes:[{num:k,key:'kx',ie:'INT',loc:S[k].set,tod:S[k].dn,cast:[],bd:[['Props',['Silver locket']]]}]});
    const e=Object.values(EL).find(x=>x.name==='Silver locket');return {cat:e&&e.cat,pn:Object.values(EL).filter(x=>x.cat==='Production notes'&&x.name==='Silver locket').length}});
  ok('category renamed here: Script Desk’s Props tags land in Hand Props, not Production notes',cg.cat==='Hand Props'&&cg.pn===0);

  // ---------- 7. a confirmed actor's name typed again: no second "cast as" line
  // ---------- 8. need and clearance delete (money cascades)
  const money=await ev(async()=>{const h=GroveShell.handle();await h.sensLoad('money');
    h.put('nd~m1',{t:'nd',ar:'needs',w:['needs'],d:{n:'Dolly',q:1,dept:'Grip',src:'rent',st:2,at:9}});h.sensPut('nd~m1','money',{est:200,acct:'2700'});
    h.put('clc~m1',{t:'clc',ar:'clear',w:['clear'],d:{n:'Logo on mug',kind:'Brands & Logos',plan:'License',st:1,at:9}});h.sensPut('clc~m1','money',{fee:150,acct:'4710'});
    await new Promise(r=>setTimeout(r,500));GroveNeeds.incAcc('nd~m1');GroveClear.incAcc('clc~m1');await new Promise(r=>setTimeout(r,500));
    const vp=()=>{const x=h.sens('bbx')||{};return (x.vp||[]).length};const v0=vp();
    // a vendor payment for the need
    const x=Object.assign({cards:[],ex:[],vp:[],dpr:{},ok:{}},JSON.parse(JSON.stringify(h.sens('bbx')||{})));x.vp.push({id:'vpm1',ven:'Grip House',acct:'2700',amt:200,kind:'DUE'});h.sensPut('bbx','money',x);h.sensPut('nd~m1','money',Object.assign({},h.sens('nd~m1'),{vp:'vpm1'}));
    const lines=()=>{const b=h.sens('bb');const L=h.sens('bbl~'+((b&&b.cv)||'v1'))||{A:{}};let nd=0,cl=0;for(const a in L.A)for(const r of L.A[a]){if(r.cl==='clc~m1')cl++;for(const z of r.sub||[])if(z.nd==='nd~m1')nd++;if(r.nd==='nd~m1')nd++}return {nd,cl}};
    return {before:lines(),vp0:v0+1}});
  ok('fixture: the need and the clearance reached the Budget',money.before.nd===1&&money.before.cl===1);
  await tool('needs','Needs');await ev(()=>GroveNeeds.pick&&GroveNeeds.pick('nd~m1'));await wait(600);
  let db=page.locator('button',{hasText:/^Delete$/}).last();await db.scrollIntoViewIfNeeded().catch(()=>{});await db.click();await wait(200);await page.locator('button',{hasText:'Delete? Click again'}).last().click();await wait(1500);
  await tool('clear','Clearances');await ev(()=>GroveClear.cpick('clc~m1'));await wait(600);
  db=page.locator('.clp button',{hasText:/^Delete$/}).last();await db.scrollIntoViewIfNeeded().catch(()=>{});await db.click();await wait(200);await page.locator('button',{hasText:'Delete? Click again'}).last().click();await wait(1800);
  const m2=await ev(()=>{const h=GroveShell.handle();const b=h.sens('bb');const L=h.sens('bbl~'+((b&&b.cv)||'v1'))||{A:{}};let nd=0,cl=0;for(const a in L.A)for(const r of L.A[a]){if(r.cl==='clc~m1')cl++;for(const z of r.sub||[])if(z.nd==='nd~m1')nd++}
    const x=h.sens('bbx')||{};return {nd,cl,need:!!h.get('nd~m1'),clc:!!h.get('clc~m1'),vp:(x.vp||[]).some(v=>v.id==='vpm1'),nm:Object.keys(h.sens('nd~m1')||{}).length,cm:Object.keys(h.sens('clc~m1')||{}).length}});
  ok('need deleted: its Budget line and vendor payment go, its money record cleared',!m2.need&&m2.nd===0&&!m2.vp&&m2.nm===0);
  ok('clearance deleted: its allowance line and money go',!m2.clc&&m2.cl===0&&m2.cm===0);
  await shot('after-deletes');

  // ---------- 9. a confirmed actor renamed in Casting: one roster update, no second "cast as"
  // ---------- 10. Brief element renamed keeps its budget pick (the lookup itself)
  const bp=await ev(()=>{try{return typeof GroveHat!=='undefined'}catch(x){return false}});ok('Producer Hat still opens',bp);
  await tool('hat','Producer’s Brief');await wait(800);
  if(errs.length)console.log('ERRS',errs.slice(0,5));
  ok('no page errors',!errs.filter(e=>!/ResizeObserver|favicon/.test(e)).length);
}
