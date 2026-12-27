// IM11 and IM12 end to end (Dec 27): an element's Notes, its Used By and its note in one scene, from the real Script Desk (:8001) into The Grove
// (:8000), one test account, a real link; typed, offered, used, dismissed and undone by real clicks. W=1280 HH=800 and W=390 HH=844 too. node elnotes-e2e.mjs out
import {chromium} from 'playwright-core';import fs from 'fs';
const out=process.argv[2]||'elnotes';fs.mkdirSync(out,{recursive:true});const W=+(process.env.W||1440),HH=+(process.env.HH||900);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:W,height:HH},serviceWorkers:'block',hasTouch:W<700,isMobile:W<700});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true,firestore:'127.0.0.1:8080'}});
await ctx.route(/fonts\.googleapis|fonts\.gstatic|www\.google\.com|firebaseio\.com|tile\.openstreetmap|arcgisonline|nominatim|open-meteo/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:fail++;console.log(c?'ok':'FAIL',n,c?'':JSON.stringify(x))};const errs=[];
const A=await ctx.newPage();A.setDefaultTimeout(40000);A.on('pageerror',e=>errs.push('SD '+String(e.stack||e)));
const G=await ctx.newPage();G.setDefaultTimeout(60000);G.on('pageerror',e=>errs.push('GROVE '+String(e.stack||e)));
const w=ms=>A.waitForTimeout(ms),a=(f,x)=>A.evaluate(f,x),g=(f,x)=>G.evaluate(f,x);const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<(ms||25000)){try{if(await f())return true}catch(x){}await w(350)}return false};
const email=`en${Date.now()}@example.com`;
const TXT=n=>`INT. ATTIC - NIGHT

INES
Hold the lantern.

TOMAS
I have it.

EXT. YARD - NIGHT

TOMAS lifts the lantern.

TOMAS
Ines?

INT. SHED - DAY

VERA looks at the crowbar.

VERA
Whose is this?

VERA sits down.

INES comes in with it.

INES
Mine.
${n===2?`
EXT. ROAD - DAY

INES walks.

INES
Cold.
`:''}`;
await A.goto('http://127.0.0.1:8001/');await A.waitForFunction(()=>window.CFAccount);await a(async e=>{await CFAccount.create(e,'testtest1','Arsh')},email);await A.reload();await A.waitForFunction(()=>window.CFAccount&&typeof setScript==='function');await w(4000);
await a(t=>makeScript(parseText(t,'film'),'Notes Test',false),TXT(1));await w(2000);
await a(()=>{const T=(k,cat,name)=>(scState(SC[k]).els||(scState(SC[k]).els=[])).push({cat,name});for(const k of [0,1,2])T(k,'props','Lantern');T(2,'props','Crowbar');T(0,'props','Old lamp');T(2,'extras','Neighbors');T(2,'dayplayers','Guard');T(1,'setdress','Bench');renderAll(true);scheduleSave()});await w(2000);const sid=await a(()=>S.id);
// Script Desk's own doing, then its copy sent
const send=async f=>{await a(()=>pushUndo());await a(f);await w(250);await a(()=>{renderAll(true);scheduleSave()});await w(1300);await a(()=>linkPush(S.id))};
await send(()=>{exPut('props','lantern',null,'n','Brass, dented.');exPut('props','lantern',null,'ub',['INES']);exPut('props','lantern',SC[1],'n','Wet.');exPut('props','lantern',SC[1],'ub',['TOMAS']);exPut('extras','neighbors',null,'n','Six of them.');exPut('extras','neighbors',SC[2],'n','Never seen.')});
await G.goto('http://127.0.0.1:8000/');await G.waitForFunction(()=>window.CFAccount);await g(async e=>{await CFAccount.signIn(e,'testtest1')},email);await G.reload();await G.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await G.waitForTimeout(2500);
await g(()=>GroveShell.newProduction());await G.waitForTimeout(1200);await g(()=>GroveShell.np('title','Notes Test'));await g(()=>GroveShell.npCreate());
await G.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Notes Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await G.waitForTimeout(2500);
await g(()=>GroveShell.tool('sched'));await G.waitForTimeout(2500);await g(id=>GroveBoard.sdLink(GroveBoard.handle(),id),sid);
const E=n=>g(n=>{const e=Object.values(EL).find(e=>e.name===n);return e?{id:e.id,n:e.notes||'',w:e.notesN||'',c:e.cat}:null},n);
const D=(sc,n)=>g(([sc,n])=>{const e=Object.values(EL).find(e=>e.name===n),t=(e&&(S[sc].eld||{})[e.id])||{};const N=L=>(L||[]).map(GroveHouse.ubName).join('+');return [N(t.ub),t.n||'',N(t.ubN),t.nN||''].join('|')},[sc,n]);
const is=(f,v)=>until(async()=>JSON.stringify(await f())===JSON.stringify(v));const same=async(t,f,v)=>ok(t,await is(f,v),[await f(),v]);
const nt=n=>async()=>{const e=await E(n);return e&&[e.n,e.w]};
await same('a new production: the note on an element fills Notes',nt('Lantern'),['Brass, dented.','']);
await same('Used By, where she is',()=>D('1','Lantern'),'Ines|||');await same('the scene that differs, and its note',()=>D('2','Lantern'),'Tomas|Wet.||');await same('the third scene',()=>D('3','Lantern'),'Ines|||');
await same('Background: its note',nt('Neighbors'),['Six of them.','']);await same('Background: its note in one scene',()=>D('3','Neighbors'),'|Never seen.||');
// ---- typed here
const elp=async n=>{await g(n=>{GroveShell.tool('sched','Elements');elTab='All categories';const e=Object.values(EL).find(e=>e.name===n);elCat=e.cat;elSel=e.id;render()},n);await G.waitForTimeout(700)};
const NB=()=>G.locator('#pp .f:has(> label:text-is("Notes")) textarea').first(),NW=()=>G.locator('#pp [data-ex="n"]');
const scp=async(sc,n)=>{await g(([sc,n])=>{const e=Object.values(EL).find(e=>e.name===n);GroveShell.tool('sched','Scene Data');GroveHouse.fold('det',true);GroveHouse.fold(sc+'|'+e.id,true);sdView='table';selSc=sc;render()},[sc,n]);await G.waitForTimeout(800);const t=G.locator('#pp button').filter({hasText:/^Elements$/}).first();if(await t.count()&&await t.isVisible())await t.click();await G.waitForTimeout(400)};
const box=n=>G.locator('.hz-si').filter({has:G.locator('summary b',{hasText:n})}).first();
await elp('Lantern');await NB().click();await NB().fill('Mine now.');await G.keyboard.press('Tab');await G.waitForTimeout(900);
await send(()=>exPut('props','lantern',null,'n','Brass, no dents.'));await same('Notes: the one typed here stays, the other waits',nt('Lantern'),['Mine now.','Brass, no dents.']);
await elp('Lantern');ok('both on screen',await NW().count()===1&&/Brass, no dents\./.test(await NW().innerText())&&await NB().inputValue()==='Mine now.');ok('✦ in the table',await G.locator('.elr.sel .exwt').count()===1);await NW().scrollIntoViewIfNeeded();await G.screenshot({path:`${out}/notes-${W}.png`});
await g(()=>GroveShell.tool('people','Roster'));await G.waitForTimeout(800);await elp('Lantern');ok('still there after leaving and coming back',await NW().count()===1);
await NW().locator('.crej').click();await same('✕ keeps the one typed here',nt('Lantern'),['Mine now.','']);ok('and the box is gone',await NW().count()===0);
await g(()=>GroveKeys.undo());await same('Undo brings the offer back',nt('Lantern'),['Mine now.','Brass, no dents.']);await elp('Lantern');await NW().locator('.crej').click();await w(800);
await send(()=>exPut('props','lantern',SC[1],'n','Wet, dripping.'));await same('another change there arrives',()=>D('2','Lantern'),'Tomas|Wet, dripping.||');await same('and the dismissed one isn’t asked again',nt('Lantern'),['Mine now.','']);
await send(()=>exPut('props','lantern',null,'n','Brass, polished.'));await same('a newer one is offered',nt('Lantern'),['Mine now.','Brass, polished.']);await elp('Lantern');await NW().locator('.cacc').click();await same('✦ uses it',nt('Lantern'),['Brass, polished.','']);
await g(()=>GroveKeys.undo());await same('Undo: both again',nt('Lantern'),['Mine now.','Brass, polished.']);await g(()=>GroveKeys.redo());await same('Redo',nt('Lantern'),['Brass, polished.','']);
await send(()=>exPut('props','lantern',null,'n','Brass.'));await same('one that was used follows Script Desk again',nt('Lantern'),['Brass.','']);
// Item Details
await scp('2','Lantern');const dn=()=>box('Lantern').locator('textarea[data-f="n"]');await dn().scrollIntoViewIfNeeded();await dn().click();await dn().fill('Typed\nin two lines');await G.keyboard.press('Tab');await G.waitForTimeout(700);await same('a scene note typed here',()=>D('2','Lantern'),'Tomas|Typed\nin two lines||');
await box('Lantern').locator('button[aria-label="Remove Tomas"]').click();await G.waitForTimeout(500);const ub=box('Lantern').locator('input[data-src="usedby"]');await ub.click();await G.keyboard.type('Vera');await G.waitForTimeout(400);await G.keyboard.press('Enter');await same('a person picked here',()=>D('2','Lantern'),'Vera|Typed\nin two lines||');
await send(()=>{exPut('props','lantern',SC[1],'n','Dry.');exPut('props','lantern',SC[1],'ub',['INES','TOMAS'])});await same('both stay, Script Desk’s wait',()=>D('2','Lantern'),'Vera|Typed\nin two lines|Ines+Tomas|Dry.');
await scp('2','Lantern');ok('✦ on Item Details and the item',await G.locator('.hz-sp > details > summary .exwt').count()===1&&await box('Lantern').locator('summary .exwt').count()===1);ok('Used By offers the whole list',/Ines, Tomas/.test(await box('Lantern').locator('[data-ex="ub"]').innerText()));await box('Lantern').locator('[data-ex="n"]').scrollIntoViewIfNeeded();await G.screenshot({path:`${out}/item-${W}.png`});
await box('Lantern').locator('[data-ex="ub"] .cacc').click();await same('✦ in Used By replaces the list',()=>D('2','Lantern'),'Ines+Tomas|Typed\nin two lines||Dry.');await box('Lantern').locator('[data-ex="n"] .crej').click();await same('✕ in Note keeps hers',()=>D('2','Lantern'),'Ines+Tomas|Typed\nin two lines||');
await g(()=>GroveKeys.undo());await same('Undo',()=>D('2','Lantern'),'Ines+Tomas|Typed\nin two lines||Dry.');await g(()=>GroveKeys.redo());await w(600);
// ---- cleared there
await send(()=>{exPut('props','lantern',SC[1],'n','');exPut('props','lantern',SC[1],'ub',null);exPut('props','lantern',null,'n','')});await same('cleared there: untouched ones clear',nt('Lantern'),['','']);await same('a typed note stays; the scene follows the element’s people again',()=>D('2','Lantern'),'|Typed\nin two lines||');
await send(()=>exPut('props','lantern',null,'ub',null));await same('Used By cleared',()=>D('1','Lantern'),'|||');
await send(()=>exPut('extras','neighbors',SC[2],'n',''));await same('Background’s scene note cleared',()=>D('3','Neighbors'),'|||');
{const u=async()=>{await a(()=>{pushUndo();exPut('props','lantern',null,'n','For undo.')});await w(200);await a(()=>{renderAll(true);scheduleSave()});await w(1300);await a(()=>linkPush(S.id))};await u();await same('added again',nt('Lantern'),['For undo.','']);await a(()=>undo());await w(1300);await a(()=>linkPush(S.id));await same('undone in Script Desk: gone here',nt('Lantern'),['',''])}
// ---- rename
await send(()=>{exPut('props','lantern',null,'n','Brass.');exPut('props','lantern',null,'ub',['INES'])});await same('back',nt('Lantern'),['Brass.','']);
await send(()=>elRename(elGet('props|lantern'),'Storm lantern'));await same('renamed there: its notes stay with it',nt('Storm lantern'),['Brass.','']);await same('and the typed scene note',()=>D('2','Storm lantern'),'|Typed\nin two lines||');
await send(()=>elRename(elGet('cast|ines'),'INEZ'));await same('a renamed person',()=>D('1','Storm lantern'),'Inez|||');
await g(()=>{const e=Object.values(EL).find(e=>e.name==='Storm lantern');elRename(e.id,'Big lantern')});await G.mouse.click(3,3);await w(3500);await send(()=>exPut('props',[...allEls().props.keys()].find(k=>/lantern/.test(k)),null,'n','Brass, big.'));await same('renamed here: the next note still finds it',nt('Big lantern'),['Brass, big.','']);
await w(1500);const LK=await a(()=>[...allEls().props.keys()].find(k=>/lantern/.test(k)));
// ---- category, there: a typed scene note goes along
await send(()=>elRecat(elGet('props|'+[...allEls().props.keys()].find(k=>/lantern/.test(k))),'setdress'));await until(async()=>/dressing/i.test(((await g(()=>Object.values(EL).filter(e=>/lantern/i.test(e.name)).map(e=>e.cat).join()))))); 
{const n=await g(()=>Object.values(EL).filter(e=>/lantern/i.test(e.name)).map(e=>e.name));ok('one lantern after the move',n.length===1,n);await same('moved there: the note, once',nt(n[0]),['Brass, big.','']);await same('moved there: what was typed in Item Details goes along',()=>D('2',n[0]),'|Typed\nin two lines||');await same('moved there: the person',()=>D('1',n[0]),'Inez|||')}
const LN=await g(()=>Object.values(EL).find(e=>/lantern/i.test(e.name)).name);
// typed on the element, then moved again
await elp(LN);await NB().click();await NB().fill('Hand typed.');await G.keyboard.press('Tab');await w(900);await send(()=>elRecat(elGet('setdress|'+[...allEls().setdress.keys()].find(k=>/lantern/.test(k))),'props'));await until(async()=>(await E(LN)).c==='Props');await same('moved with a note typed here: hers stays, nothing asked again',nt(LN),['Hand typed.','']);
// ---- merge there
await send(()=>{exPut('props','old lamp',null,'n','Rusty.');exPut('props','old lamp',null,'ub',['TOMAS'])});await same('another element',nt('Old lamp'),['Rusty.','']);await same('its person',()=>D('1','Old lamp'),'Tomas|||');
await send(()=>{const x=elGet('props|crowbar');exPut('props','crowbar',null,'n','Heavy.')});await same('crowbar',nt('Crowbar'),['Heavy.','']);
await send(()=>{pushUndo();exMove('props','crowbar','props','old lamp');S.alias['props|crowbar']={to:'Old lamp',from:'Crowbar'}});await same('merged there: the notes joined',nt('Old lamp'),['Rusty.\nHeavy.','']);
// ---- merge here
await send(()=>{const T=(k,cat,name)=>(scState(SC[k]).els||(scState(SC[k]).els=[])).push({cat,name});T(0,'props','Rope');T(0,'props','Rope coil');renderAll(true);exPut('props','rope',null,'n','Hemp.');exPut('props','rope coil',null,'n','Twenty feet.');exPut('props','rope',null,'ub',['INEZ']);exPut('props','rope coil',null,'ub',['TOMAS'])});await same('two ropes',nt('Rope coil'),['Twenty feet.','']);
await g(()=>{const f=n=>Object.values(EL).find(e=>e.name===n).id;elMerge(f('Rope'),f('Rope coil'))});await G.mouse.click(3,3);await same('merged here: both notes',nt('Rope'),['Hemp.\nTwenty feet.','']);await same('merged here: both people',()=>D('1','Rope'),'Inez+Tomas|||');await w(4000);
await send(()=>{const T=(k,cat,name)=>(scState(SC[k]).els||(scState(SC[k]).els=[])).push({cat,name});T(1,'props','Ladder')});await until(async()=>!!await E('Ladder'));await same('and nothing is asked when Script Desk’s copy comes',nt('Rope'),['Hemp.\nTwenty feet.','']);
// ---- a person moved between Cast and Featured Extras
await send(()=>{exPut('props','ladder',null,'ub',['TOMAS'])});await same('Tomas has the ladder',()=>D('2','Ladder'),'Tomas|||');await scp('2','Bench');await g(()=>{const e=Object.values(EL).find(e=>e.name==='Bench'),k=Object.keys(CAST).find(k=>CAST[k].ch==='TOMAS');S['2'].eld=Object.assign({},S['2'].eld,{[e.id]:{ub:['c:'+k]}});render();saveSoon()});await G.mouse.click(3,3);await w(900);
await send(()=>{pushUndo();charMove('tomas','dayplayers')});await until(()=>g(()=>!Object.values(CAST).some(c=>c.ch==='TOMAS')));await same('made a Featured Extra there: still on the ladder',async()=>/^tomas\|/i.test(await D('2','Ladder')),true);await same('and where he was picked here',async()=>/^tomas\|/i.test(await D('2','Bench')),true);
await send(()=>{pushUndo();charMove('tomas','cast')});await until(()=>g(()=>Object.values(CAST).some(c=>c.ch==='TOMAS')));await same('back to Cast',async()=>/^tomas\|/i.test(await D('2','Bench')),true);
// ---- a scene split, then joined
await send(()=>{const st=scState(SC[2]);const i=S.els.findIndex(e=>/INES comes in|INEZ comes in/i.test(e.x));window._i=i;S.splits[i]=1;renderAll(true)});ok('split there',await until(()=>g(()=>!!S['3 pt 2'])),await g(()=>Object.keys(S)));
await send(()=>{const s=SC.find(x=>x.num==='3 pt 2');(scState(s).els=scState(s).els||[]).push({cat:'props',name:'Key'});renderAll(true);exPut('props','key',s,'n','On a string.')});await same('a note in the second part',()=>D('3 pt 2','Key'),'|On a string.||');
await g(()=>{const e=Object.values(EL).find(e=>e.name==='Key');const t=S['3 pt 2'].eld[e.id];t.c='Silver';saveSoon()});await G.mouse.click(3,3);await w(1200);
await send(()=>{const a=SC.find(x=>x.num==='3 pt 2'),b=SC.find(x=>x.num==='3 pt 1');carryState(a.key,b.key);delete S.splits[window._i];renderAll(true)});ok('joined there',await until(()=>g(()=>!!S['3']&&!S['3 pt 2'])));await same('the note, and what was typed, came along',async()=>[await D('3','Key'),await g(()=>{const e=Object.values(EL).find(e=>e.name==='Key');return e&&((S['3'].eld||{})[e.id]||{}).c})],['|On a string.||','Silver']);
// ---- taken off here, and the script linked again
await w(1500);await G.reload();await G.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await G.waitForTimeout(4000);await g(()=>GroveShell.tool('sched'));await G.waitForTimeout(2500);await same('a refresh keeps them',nt('Rope'),['Hemp.\nTwenty feet.','']);await same('and the typed ones',()=>D('2',LN),'|Typed\nin two lines||');
// ---- a new draft
await elp('Old lamp');await NB().click();await NB().fill('Typed before the draft.');await G.keyboard.press('Tab');await w(1000);
const id2=await a(t=>{const N=buildDraft(parseText(t.replace(/INES/g,'INEZ'),'film'),'Draft 2');['_km','_cut','_tagLost','_suLost','_A','_B','_ma','_mb'].forEach(k=>delete N[k]);setScript(N,false);scheduleSave();return S.id},TXT(2));await w(1500);await send(()=>exPut('props','old lamp',null,'n','New in draft 2.'));await w(1500);
await g(id=>GroveBoard.sdLink(GroveBoard.handle(),id),id2);ok('the new draft came in',await until(()=>g(()=>!!S['4'])));await same('a new draft: typed stays, the new one waits',nt('Old lamp'),['Typed before the draft.','New in draft 2.']);await same('and the scene notes',()=>D('2',LN),'|Typed\nin two lines||');await same('the rest as it was',nt('Rope'),['Hemp.\nTwenty feet.','']);
// ---- unlinked
await g(()=>GroveBoard.sdUnlink(GroveBoard.handle()));await w(1200);await same('unlinked: hers stay, nothing waits',nt('Old lamp'),['Typed before the draft.','']);ok('nothing of Script Desk’s left behind',await g(()=>!Object.values(EL).some(e=>e.sdNt||e.notesN)&&!Object.values(S).some(s=>s.sdx)));
if(errs.length)console.log(errs.slice(0,6).join('\n'));ok('no page errors',!errs.length);console.log(pass,'passed',fail,'failed');await b.close();
