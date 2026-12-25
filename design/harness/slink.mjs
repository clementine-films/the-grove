// Stage B (1): fields Script Desk owns, removals sent back, Unlink, team changes (rec 53, GS34, GS35)
import {chromium} from 'playwright-core';import fs from 'fs';const out=process.argv[2]||'sid';fs.mkdirSync(out,{recursive:true});
const W=+(process.env.W||1440),HH=+(process.env.HH||900);let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:fail++;console.log(c?'ok':'FAIL',n,c?'':'  :: '+(typeof x==='string'?x:JSON.stringify(x)))};const errs=[];
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({viewport:{width:W,height:HH},serviceWorkers:'block',hasTouch:W<700,isMobile:W<700});
await c.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true,firestore:'127.0.0.1:8080'}});await c.route(/fonts\.googleapis|fonts\.gstatic|www\.google\.com|firebaseio\.com|tile\.openstreetmap|arcgisonline|nominatim|open-meteo/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
const G=await c.newPage();G.setDefaultTimeout(60000);G.on('pageerror',e=>errs.push(String(e.stack||e)));const w=ms=>G.waitForTimeout(ms);
await G.goto('http://127.0.0.1:8000/');await G.waitForFunction(()=>window.CFAccount);await G.evaluate(async()=>{await CFAccount.create('sid'+Date.now()+'@example.com','testtest1','Arsh Dhillon')});await G.reload();await G.waitForFunction(()=>window.GroveHome&&window.GroveShell);await w(2500);
await G.evaluate(()=>GroveShell.newProduction());await w(1000);await G.evaluate(()=>GroveShell.np('title','Id Test'));await G.evaluate(()=>GroveShell.npCreate());await G.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Id Test');await w(2500);
await G.evaluate(()=>GroveShell.tool('sched'));await w(2500);
// Script Desk's copy, as linkData makes it
await c.route(/clementine-films\.github\.io/,r=>r.fulfill({status:200,contentType:'text/html',body:'sd'}));G.on('popup',p=>{p.waitForLoadState().catch(()=>{}).then(()=>{pops.push(p.url());p.close().catch(()=>{})})});const pops=[];
// Script Desk's copy, as linkData makes it
await G.evaluate(()=>{window.SCN1=(key,num,loc,o)=>Object.assign({key,sid:'sc_'+key,sids:[],num,ie:'INT.',loc,tod:'DAY',mods:[],pages:'4/8',pg:num,cast:[],minors:[],base:num,pt:0,pts:0,part:'',slug:'INT. '+loc+' - DAY',text:'INT. '+loc+' - DAY\n\nAction in '+loc+'.\n\nMARA\nHello.\n\nShe picks up the rope.',bd:[],syn:'',hdEd:0},o||{});
  window.TAKE=(scenes,o2)=>{const h=GroveBoard.handle();const o=Object.assign({kind:'scriptdesk-link',v:1,title:'T',scenes,needs:[],permits:[],ren:[]},o2||{});PROD.sd=Object.assign({},PROD.sd||{by:CFAccount.user().uid},{id:'scrA',title:'T'});h.put('sdsrc',{t:'sdsrc',ar:'base',w:['sched','seq'],d:{h:GroveSD.hash(JSON.stringify(o)),id:'scrA',o,up:Date.now()}});GroveBoard.refresh()};
  window.els=k=>(S[k].els||[]).map(i=>EL[i]?EL[i].name:'?'+i).sort().join();
  window.SCENES=()=>[SCN1('h1','1','KITCHEN',{cast:['MARA','JUNE'],bd:[['Props',['Lantern','Rope']],['Wardrobe',['Red coat']]]}),SCN1('h2','2','PORCH',{cast:['MARA'],bd:[['Props',['Lantern','Old rope']]]}),SCN1('h3','3','BARN',{cast:['JUNE'],bd:[['Props',['Rope']]]})]});
const key=()=>G.evaluate(()=>['pointerdown','pointerup'].forEach(t=>document.body.dispatchEvent(new PointerEvent(t,{bubbles:true})))),ev=(f,a)=>G.evaluate(f,a);
const mine=()=>ev(async()=>{const d=await CFAccount.collection('scriptdesk').doc('g_scrA').get();return d.exists?d.data():{}});
await key();await ev(()=>TAKE(SCENES()));await w(1500);
ok('taken in',await ev(()=>els('1'))==='Lantern,Red coat,Rope');
// ---- fields that are Script Desk's open it; the heading stays typed here
await ev(()=>{go('Scene Data');});await w(500);await ev(()=>{for(const b of document.querySelectorAll('.seg button'))if(b.textContent.trim()==='Scene'){}});
const tbl=await ev(()=>({f:document.querySelectorAll('.sdt .ggo').length,pg:document.querySelectorAll('.sdt input[onchange*="setPages"]').length,set:document.querySelectorAll(`.sdt [onchange*="'set'"]`).length}));ok('Scene Data: pages, script page and cast are links',tbl.f>=9&&!tbl.pg&&tbl.set===3,tbl);
await G.locator('.sdt .ggo').first().click();await w(500);ok('it opens Script Desk at the scene',pops.length===1&&/script-desk\/\?open=scrA&scene=sc_h1/.test(pops[0]),pops);
await ev(()=>{go('Schedule');schTab='Board';pick('1');sdTab='Breakdown';render()});await w(500);await G.screenshot({path:`${out}/panel-${W}.png`});
ok('scene panel: the same',await ev(()=>document.querySelectorAll('#pp .lfact .ggo').length>=2&&!document.querySelector('#pp input[onchange*="setPages"]')&&!!document.querySelector(`#pp [onchange*="'ie'"]`)));
await G.locator('#pp .castsel span').first().click();await w(400);ok('cast opens Script Desk and changes nothing',pops.length===2&&await ev(()=>S['1'].cast.length)===2,pops);
await G.locator('#pp .chip',{hasText:'Lantern'}).click({position:{x:8,y:8}});await w(400);ok('a tagged element opens Script Desk',pops.length===3);
await G.locator('#qa').fill('Knife');await G.locator('#qa').press('Enter');await w(400);await G.locator('#pp .chip',{hasText:'Knife'}).click({position:{x:8,y:8}});await w(500);ok('one added here opens its own record',pops.length===3&&await ev(()=>page==='Elements'&&EL[elSel]&&EL[elSel].name==='Knife'));
// ---- removed, deleted and merged here: it stays that way, with Undo, and Script Desk is told
await ev(()=>{go('Schedule');schTab='Board';pick('1');render()});await w(300);await G.locator('#pp .chip',{hasText:'Lantern'}).locator('button').click();await w(900);
ok('✕ takes it off this scene only',await ev(()=>els('1'))==='Knife,Red coat,Rope'&&await ev(()=>els('2'))==='Lantern,Old rope');
await ev(()=>TAKE(SCENES(),{x1:1}));await w(1200);ok('it stays off when the script comes in again',await ev(()=>els('1'))==='Knife,Red coat,Rope',await ev(()=>els('1')));
let g=await mine();ok('Script Desk is told which scene and element',(g.rm||[]).length===1&&g.rm[0].sid==='sc_h1'&&g.rm[0].n==='Lantern'&&g.rm[0].c==='Props',g.rm);
await key();await ev(()=>{const e=Object.values(EL).find(e=>e.name==='Red coat');delEl(e.id)});await w(800);await ev(()=>TAKE(SCENES(),{x1:2}));await w(1200);ok('deleted stays deleted',await ev(()=>!Object.values(EL).some(e=>e.name==='Red coat')&&els('1')==='Knife,Rope'),await ev(()=>els('1')));
console.log(await ev(()=>JSON.stringify([S['1'].rmd,GroveBoard.handle().get('scene~1').d.s.rmd])));await G.waitForTimeout(500);await key();await ev(()=>{const a=Object.values(EL).find(e=>e.name==='Rope'),b=Object.values(EL).find(e=>e.name==='Old rope');elMerge(a.id,b.id)});await w(900);await ev(()=>TAKE(SCENES(),{x1:3}));await w(1200);ok('merged stays merged',await ev(()=>!Object.values(EL).some(e=>e.name==='Old rope')&&els('2')==='Lantern,Rope'&&els('3')==='Rope'),await ev(()=>[els('2'),els('3')]));
g=await mine();ok('and is told',(g.rm||[]).length===2&&(g.mrg||[]).length===1&&g.mrg[0].from==='Old rope'&&g.mrg[0].to==='Rope',[g.rm,g.mrg]);
await key();await ev(()=>rmEl('3',Object.values(EL).find(e=>e.name==='Rope').id));await w(900);ok('off scene 3',await ev(()=>els('3'))==='');await w(400);await ev(()=>document.activeElement&&document.activeElement.blur());await G.keyboard.press('Meta+z');await w(1500);ok('Undo puts it back',await ev(()=>els('3'))==='Rope'&&await ev(()=>!S['3'].rmd),await ev(()=>[els('3'),S['3'].rmd]));
console.log(await ev(()=>JSON.stringify([S['1'].rmd,els('1'),els('2'),GroveBoard.handle().get('scene~1').d.s.rmd,refsLen=GroveSD.refs().length])));g=await mine();ok('and takes the request back',(g.rm||[]).length===2,g.rm);
await key();await ev(()=>elAttach('1',elFind('Props','Lantern',true)));await ev(()=>{syncD('1');render();saveSoon()});await w(900);await ev(()=>TAKE(SCENES(),{x1:4}));await w(1000);ok('added back by hand: on again, nothing left to send for it',await ev(()=>els('1'))==='Knife,Lantern,Rope'&&(await mine()).rm.length===1,(await mine()).rm);
// Script Desk has taken the removals in: its copy no longer has them; a later new tag of the same name comes in
await ev(()=>{const X=SCENES();X[0].bd=[['Props',['Lantern','Rope']]];X[1].bd=[['Props',['Lantern','Rope']]];TAKE(X,{x1:5})});await w(1200);g=await mine();ok('taken in there: nothing left to send',!g.rm.length&&!g.mrg.length,[g.rm,g.mrg]);
await ev(()=>{const X=SCENES();X[1].bd=[['Props',['Lantern','Rope']]];TAKE(X,{x1:6})});await w(1200);ok('tagged again in Script Desk: it comes back',await ev(()=>els('1'))==='Knife,Lantern,Red coat,Rope',await ev(()=>els('1')));
// ---- GS35 + heading
await key();await ev(()=>setS('2','dn','NIGHT'));await w(1200);g=await mine();ok('a heading fix names its scene by id',g.h&&g.h.h2&&g.h.h2.sid==='sc_h2'&&g.h.h2.tod==='NIGHT'&&Object.keys(g.h).length===1,g.h);
await ev(()=>{const X=SCENES();X[1].tod='NIGHT';X[1].hdEd=Date.now()+5;TAKE(X,{x1:7})});await w(1200);await key();await ev(()=>setS('3','dn','DUSK'));await w(1200);g=await mine();ok('one Script Desk has is not sent again',Object.keys(g.h).join()==='h3',Object.keys(g.h));
await ev(async()=>{(S['1'].risk=S['1'].risk||[]).push({id:'zz1',cat:'stunts',src:'g',ed:Date.now()});await GroveSD.leave({});const f=GroveSpecial.push||GroveSpecial.pushG;f&&f()});
// ---- GS34: a teammate on a team project's script
const T=Date.now(),pj='pj'+T;await ev(async pj=>{const u=CFAccount.user().uid;await CFAccount.db().doc('projects/'+pj).set({title:'Team',owners:[u],memberIds:[u],members:{[u]:{sd:'o',sp:'o'}},drafts:[{id:'dr1'}],cur:'dr1'})},pj);
await key();await ev(pj=>{PROD.sd.by='someoneelse';TAKE(SCENES(),{pj:{p:pj,d:'dr1'},x1:8})},pj);await w(800);const was=await mine();await key();await ev(()=>setS('1','dn','DAWN'));await w(1500);
const lk=await ev(async pj=>{const d=await CFAccount.db().doc(`projects/${pj}/drafts/dr1/lk/g`).get();return d.exists?d.data():null},pj);ok('left with the project',lk&&lk.h&&lk.h.h1&&lk.h.h1.tod==='DAWN'&&lk.h.h1.sid==='sc_h1',lk);
ok('and not in the teammate’s own account',JSON.stringify((await mine()).h)===JSON.stringify(was.h));
// ---- Unlink asks once, and the scenes become the production's own
const b4=await ev(()=>({e:[els('1'),els('2')],c:S['1'].cast.length,t:SCRIPTS['1'].text.length}));
await ev(()=>GroveTeam.settings('script'));await w(800);await G.screenshot({path:`${out}/unlink-${W}.png`});
const u=G.locator('button',{hasText:/^Unlink$/}).first();if(await u.count()){await u.scrollIntoViewIfNeeded();await u.click();await w(200);ok('the first click only asks',await ev(()=>!!((GroveShell.handle().get('link')||{}).d||{}).sd));await G.locator('button',{hasText:'Confirm: Unlink Script'}).click();await w(1200)}else{ok('Settings has Unlink',false);await ev(()=>GroveBoard.sdUnlink(GroveBoard.handle()))}
await ev(()=>GroveShell.tool('sched','Schedule'));await w(1500);
const a4=await ev(()=>({e:[els('1'),els('2')],c:S['1'].cast.length,t:SCRIPTS['1'].text.length,src:Object.values(S).map(s=>s.src).join(),own:sdOwn('1'),sd:Object.values(CAST).some(c=>c.sd)}));ok('Unlink keeps everything, as plain scenes',JSON.stringify(b4)===JSON.stringify({e:a4.e,c:a4.c,t:a4.t})&&a4.src==='hand,hand,hand'&&!a4.own&&!a4.sd,a4);
await ev(()=>{schTab='Board';pick('1');sdTab='Breakdown';render()});await w(300);ok('and can be typed again',await ev(()=>!!document.querySelector('#pp input[onchange*="setPages"]')&&!document.querySelector('#pp .castsel [onclick*=sdGo]')));
await key();await ev(()=>TAKE(SCENES(),{x1:9}));await w(1200);ok('linked again: the same three scenes, none doubled',await ev(()=>Object.keys(S).length===3&&Object.values(S).every(s=>s.src==='sd')),await ev(()=>Object.keys(S)));
console.log(pass,'passed',fail,'failed');if(errs.length)console.log('PAGE ERRORS',[...new Set(errs)].join('\n'));await b.close();
