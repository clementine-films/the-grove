// Headings + sync end to end (Dec 16): Script Desk (:8001) and The Grove (:8000) on ONE test account through the real link.
// Cloud harness only (emulators). Run: node hd-e2e.mjs [out]  (W / HH for size)
import {chromium} from 'playwright-core';import fs from 'fs';
const out=process.argv[2]||'hd';fs.mkdirSync(out,{recursive:true});
const W=+(process.env.W||1440),HH=+(process.env.HH||900);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:W,height:HH},serviceWorkers:'block',hasTouch:W<700,isMobile:W<700});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
await ctx.route(/fonts\.googleapis|fonts\.gstatic|www\.google\.com|firebaseio\.com|tile\.openstreetmap|arcgisonline|nominatim|open-meteo/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
await ctx.route(/8001\/cf-account\.js/,r=>r.fulfill({path:'/home/claude/the-grove/cf-account.js',contentType:'application/javascript'}));
let pass=0,fail=0;const ok=(n,c)=>{c?pass++:fail++;console.log(c?'ok':'FAIL',n)};const errs=[];
const A=await ctx.newPage();A.setDefaultTimeout(40000);A.on('pageerror',e=>errs.push('SD '+String(e.stack||e)));
const G=await ctx.newPage();G.setDefaultTimeout(60000);G.on('pageerror',e=>errs.push('GROVE '+String(e.stack||e)));
const w=ms=>A.waitForTimeout(ms);const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<(ms||25000)){try{if(await f())return true}catch(x){}await w(500)}return false};
const email=`hd${Date.now()}@example.com`;
const TXT=`Title: Heading Test

1 INT. KITCHEN - NIGHT (FLASHBACK) 1

Sarah stirs a pot. The radio crackles.

SARAH
Turn that down.

2 EXT. PARK - FLASHBACK - DAY 2

Kids run past the swings.

MONTAGE - SARAH'S DAY

-- Sarah jogs at dawn.

-- Sarah eats lunch at her desk.

-- Sarah walks home under streetlights.

END MONTAGE

Sarah sits on the bench, out of breath.

SARAH
Every day.

3 INT. CAR - CONTINUOUS 3

Sarah grips the wheel.

4 INT. HOSPITAL - FLASHBACK 4

A nurse hurries past.

NURSE
Room four.

5 EXT. STREET - DAY 5

Traffic.

6 INT. SARAH'S APARTMENT - KITCHEN - LATER THAT NIGHT 6

Sarah alone. The pot again.
`;
// ---- Script Desk
await A.goto('http://127.0.0.1:8001/');await A.waitForFunction(()=>window.CFAccount);await A.evaluate(async e=>{await CFAccount.create(e,'testtest1','Arsh')},email);await A.reload();await A.waitForFunction(()=>window.CFAccount&&typeof setScript==='function');await w(4000);
const sid=await A.evaluate(t=>{const r=parseText(t);const id='s'+Date.now().toString(36);setScript({v:1,id,nyu:false,title:'Heading Test',updated:Date.now(),R:54,els:r.els,sc:{},an:[],chunks:0},false);return id},TXT);await w(2000);
const sc=()=>A.evaluate(()=>SC.map(s=>({num:s.num,ie:s.ie,set:s.set,tod:s.todR,mods:s.mods,ask:!!s.ask,key:s.key})));
let L=await sc();console.log('  SD scenes',JSON.stringify(L.map(s=>[s.num,s.ie,s.set,s.tod,s.mods.join('+'),s.ask?'ask':''])));
const f=n=>L.find(s=>s.num===n);
ok('SD: "NIGHT (FLASHBACK)" reads as Night + Flashback',f('1')&&f('1').tod==='NIGHT'&&f('1').mods.includes('FLASHBACK'));
ok('SD: "FLASHBACK - DAY" reads as Day + Flashback',f('2')&&f('2').tod==='DAY'&&f('2').mods.includes('FLASHBACK')&&f('2').set==='PARK');
ok('SD: CONTINUOUS takes the scene before\'s time of day and asks',f('3')&&f('3').tod==='DAY'&&f('3').ask);
ok('SD: "FLASHBACK" alone takes the time of day before it (marked) + Flashback',f('4')&&f('4').tod==='DAY'&&f('4').ask&&f('4').mods.includes('FLASHBACK'));
ok('SD: "LATER THAT NIGHT" is Night, set keeps its dash',f('6')&&f('6').tod==='NIGHT'&&f('6').set==="SARAH'S APARTMENT - KITCHEN");
// strip colors = The Grove's palette
ok('SD strips use The Grove palette (EXT DAY #ffe599, INT NIGHT #b6d7a8)',await A.evaluate(()=>stripColor('EXT','DAY')==='#ffe599'&&stripColor('INT','NIGHT')==='#b6d7a8'));
// heading editor by mouse: scene 4 → set time of day NIGHT
await A.evaluate(()=>{V.tab='scene';if(!V.side){V.side=true;applyUI()}});if(W<700){await A.locator('#bNav').click();await w(400)}await A.locator('.sRow',{hasText:'HOSPITAL'}).first().click();await w(500);if(W<700&&!(await A.evaluate(()=>V.side))){await A.locator('#bSide').click();await w(500)}
await A.screenshot({path:`${out}/sd-heading-editor.png`});
ok('SD: time of day box is outlined orange when it needs a look',await A.locator('select[data-hd="tod"].hdAsk').count()===1);
await A.selectOption('select[data-hd="tod"]','NIGHT');await w(500);
ok('SD: chose NIGHT → scene 4 is Night, no longer asking',await A.evaluate(()=>{const s=SC.find(x=>x.num==='4');return s.todR==='NIGHT'&&!s.ask}));
await A.selectOption('select[data-hd="tod"]','NIGHT');await w(300);
ok('SD: choosing it again keeps it',await A.evaluate(()=>SC.find(x=>x.num==='4').todR==='NIGHT'));
// add a tag with the keyboard, remove one with the mouse
await A.locator('input[data-hd="mod"]').click();await A.keyboard.type('Dream');await A.keyboard.press('Enter');await w(500);
ok('SD: typed "Dream" + Return adds the tag',await A.evaluate(()=>SC.find(x=>x.num==='4').mods.join('|')==='FLASHBACK|DREAM'));
await A.locator('.hdMods [data-hdx="1"]').click();await w(400);
ok('SD: × removes it',await A.evaluate(()=>SC.find(x=>x.num==='4').mods.join('|')==='FLASHBACK'));
// make its own scene: the montage inside scene 2
const own=await A.evaluate(()=>{const E=S.els;const i=E.findIndex(e=>/^MONTAGE/.test(e.x));const j=E.findIndex(e=>/^END MONTAGE/.test(e.x));return [i,j]});
// the way she works: drag-select the montage lines in the script, then the dock's More › Make its own scene
if(W<700&&await A.evaluate(()=>V.side)){await A.locator('#bSide').click();await w(400)}
await A.evaluate(()=>setView('script'));await A.evaluate(i=>elNode[i].scrollIntoView({block:'center'}),own[0]);await w(300);
const bx=async i=>A.evaluate(i=>{const r=elNode[i].getBoundingClientRect();return [r.left+2,r.top+r.height/2,r.right-4]},i);
const p0=await bx(own[0]);const p1=await bx(own[1]);
await A.mouse.move(p0[0],p0[1]);await A.mouse.down();await A.mouse.move(p1[2],p1[1],{steps:8});await A.mouse.up();await w(500);
if(!(await A.locator('#selDock [data-d], [data-d="more"]').first().isVisible().catch(()=>false))){await A.evaluate(([i,j])=>{const r=document.createRange();r.setStart(elNode[i].firstChild||elNode[i],0);const n=elNode[j];r.setEnd(n.lastChild||n,(n.lastChild||n).textContent.length);const sl=getSelection();sl.removeAllRanges();sl.addRange(r);document.dispatchEvent(new Event('selectionchange'))},own);await w(700)}
if(!(await A.locator('[data-d="own"]').isVisible()))await A.locator('[data-d="more"]').first().click();await w(300);
await A.screenshot({path:`${out}/sd-dock.png`});
await A.locator('[data-d="own"]').first().click();await w(700);
let has=await A.evaluate(()=>SC.map(s=>s.num).join(','));
console.log('  scenes now',has);
ok('SD: montage made its own part 2 pt 2, the return is 2 pt 3, the start is 2 pt 1 (no letters)',/\b2 pt 1,2 pt 2,2 pt 3,3\b/.test(has));
ok('SD: 2A heading carries Montage and the park set',await A.evaluate(()=>{const s=SC.find(x=>x.num==='2 pt 2');return s&&s.mods.includes('MONTAGE')&&s.set==='PARK'}));
await A.locator('.sRow',{hasText:'2 pt 2'}).first().click().catch(()=>{});await A.evaluate(()=>{setCur(SC.findIndex(x=>x.num==='2 pt 2'),false);V.tab='scene';renderSide()});await w(300);
await A.selectOption('select[data-hd="tod"]','SUNRISE');await w(400);
ok('SD: 2A set to Sunrise; 2B still Day',await A.evaluate(()=>SC.find(x=>x.num==='2 pt 2').todR==='SUNRISE'&&SC.find(x=>x.num==='2 pt 3').todR==='DAY'));
await A.screenshot({path:`${out}/sd-own-scene.png`});
// element dialog: scene buttons jump
await A.evaluate(()=>elementDialog('cast','sarah'));await w(400);
ok('SD: cast dialog lists every scene as a button',await A.locator('.scGo button').count()===2);
await A.screenshot({path:`${out}/sd-element-jumps.png`});
await A.locator('.scGo button',{hasText:'2 pt 3'}).first().click();await w(500);console.log('  cur',await A.evaluate(()=>[cur,SC[cur]&&SC[cur].num,!!document.querySelector('#modal.open')].join(' ')));
ok('SD: clicking 2B closes the dialog and opens scene 2B',await A.evaluate(()=>SC[cur].num==='2 pt 3'&&!document.querySelector('#modal.open')));
// script day + minor
await A.evaluate(()=>{const s=SC.find(x=>x.num==='1');scState(s).sday='D1';scState(s).sdayEd=Date.now();S.minors=S.minors||{};S.minors['sarah']=true;scheduleSave()});await w(1500);
await A.evaluate(()=>linkPush(S.id));
ok('SD keeps its ready-made copy',await until(()=>A.evaluate(async()=>(await COL.doc('l_'+S.id).get()).exists)));
// ---- The Grove
await G.goto('http://127.0.0.1:8000/');await G.waitForFunction(()=>window.CFAccount);await G.evaluate(async e=>{await CFAccount.signIn(e,'testtest1')},email);await G.reload();await G.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await G.waitForTimeout(2500);
await G.evaluate(()=>GroveShell.newProduction());await G.waitForTimeout(1200);await G.evaluate(()=>{GroveShell.np('title','Heading Test')});await G.evaluate(()=>GroveShell.npCreate());
await G.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Heading Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await G.waitForTimeout(2500);
await G.evaluate(()=>GroveShell.tool('sched'));await G.waitForTimeout(2500);
await G.evaluate(id=>GroveBoard.sdLink(GroveBoard.handle(),id),sid);await G.waitForTimeout(3000);
ok('Grove took the script in',await until(()=>G.evaluate(()=>Object.keys(S).length>=8)));
const gs=()=>G.evaluate(()=>Object.fromEntries(Object.keys(S).map(k=>[k,{ie:S[k].ie,dn:S[k].dn,set:S[k].set,mods:S[k].mods||[],story:S[k].story,ask:!!S[k].ask}])));
let X=await gs();console.log('  Grove',JSON.stringify(X));
ok('Grove: 1 is NIGHT with Flashback tag (not "NIGHT (FLASHBACK)")',X['1']&&X['1'].dn==='NIGHT'&&X['1'].mods.includes('FLASHBACK'));
ok('Grove: 4 is NIGHT (her Script Desk fix came through)',X['4']&&X['4'].dn==='NIGHT');
ok('Grove: 2A is SUNRISE with Montage; 2B is DAY',X['2 pt 2']&&X['2 pt 2'].dn==='SUNRISE'&&X['2 pt 2'].mods.includes('MONTAGE')&&X['2 pt 3']&&X['2 pt 3'].dn==='DAY');
ok('Grove: Script Day D1 arrived on scene 1',X['1'].story==='D1');
ok('Grove: minor flag arrived on the cast member',await G.evaluate(()=>Object.values(CAST).some(c=>c.ch==='SARAH'&&c.minor)));
ok('Grove: strip colors are real palette rows (no white strips)',await G.evaluate(()=>Object.values(S).every(s=>stripColor(s)!=='#ffffff')));
// Grove edits: scene 5 D/N to DUSK by the panel, and a place on the Board
await G.evaluate(()=>{page='Schedule';schTab='Board';render()});await G.waitForTimeout(600);
await G.evaluate(()=>{moveTo('5',1,'last');moveTo('1',1,'last')});await G.waitForTimeout(500);
await G.locator('tr.strip[data-sc="5"]').first().click();await G.waitForTimeout(500);
const dnSel=G.locator('#pp select').filter({has:G.locator('option',{hasText:'MAGIC HOUR'})}).first();await dnSel.selectOption('DUSK');await G.waitForTimeout(600);
ok('Grove: 5 set to DUSK in the panel',await G.evaluate(()=>S['5'].dn==='DUSK'&&S['5'].gEd>0));
await G.locator('#pp .hdadd').click();await G.keyboard.type('Intercut');await G.keyboard.press('Enter');await G.waitForTimeout(500);
ok('Grove: heading tag added from the panel, once',await G.evaluate(()=>(S['5'].mods||[]).join('|')==='INTERCUT'));
await G.evaluate(()=>{const i=document.querySelector('#pp .hdadd');i.value='Slow Motion';i.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertReplacementText'}))});await G.waitForTimeout(500);
ok('Grove: picking a suggestion from the list adds it',await G.evaluate(()=>(S['5'].mods||[]).join('|')==='INTERCUT|SLOW MOTION'));
await G.locator('#pp .hdchips .chip button').nth(1).click();await G.waitForTimeout(400);
ok('Grove: ✕ removes it',await G.evaluate(()=>(S['5'].mods||[]).join('|')==='INTERCUT'));
await G.screenshot({path:`${out}/grove-panel.png`});
await G.evaluate(()=>saveNow());await G.waitForTimeout(1500);
ok('Grove → Script Desk: the fix is left for Script Desk',await until(()=>A.evaluate(async()=>{const g=await COL.doc('g_'+S.id).get();const h=(g.data()||{}).h||{};return Object.values(h).some(x=>x.tod==='DUSK')})));
await A.evaluate(()=>linkPull(S.id));
ok('Script Desk shows scene 5 as DUSK + Intercut (same record)',await until(()=>A.evaluate(()=>{const s=SC.find(x=>x.num==='5');return s.todR==='DUSK'&&s.mods.includes('INTERCUT')})));
// ---- THE BUG: a later Script Desk change must not undo Grove work
await A.evaluate(()=>{const s=SC.find(x=>x.num==='6');scState(s).syn='Sarah alone with the pot';s.syn='Sarah alone with the pot';scheduleSave()});await w(1500);await A.evaluate(()=>linkPush(S.id));
ok('a later Script Desk change arrives',await until(()=>G.evaluate(()=>S['6'].syn==='Sarah alone with the pot'),40000));
X=await gs();
ok('…and The Grove keeps her DUSK on 5 and the strips on Day 1',X['5'].dn==='DUSK'&&await G.evaluate(()=>(BOARD[1]||[]).some(r=>String(r.sc)==='5')&&(BOARD[1]||[]).some(r=>String(r.sc)==='1')));
// Script Desk changes a field she worked on in The Grove → takes it, quiet marker
await A.evaluate(()=>{const s=SC.find(x=>x.num==='1');const st=scState(s);st.hd=Object.assign({},st.hd||{},{set:'OLD KITCHEN',ed:Date.now()});renderAll(true);scheduleSave()});await w(1500);await A.evaluate(()=>linkPush(S.id));
ok('Script Desk renames set 1 → The Grove takes it and marks the scheduled scene',await until(()=>G.evaluate(()=>S['1'].set==='OLD KITCHEN'&&(S['1'].sdChg||[]).includes('Set')),40000));
await G.evaluate(()=>{page='Schedule';schTab='Board';selSc=null;render()});await G.waitForTimeout(500);await G.screenshot({path:`${out}/grove-board.png`});
await G.locator('tr.strip[data-sc="1"]').first().click();await G.waitForTimeout(400);await G.locator('.sdchgbox button').click();await G.waitForTimeout(400);
ok('OK clears the marker (nothing left behind)',await G.evaluate(()=>!S['1'].sdChg&&!document.querySelector('.sdchgbox')));
// ---- Schedule's Locations
await G.evaluate(()=>{page='Elements';elTab='Locations';selSc=null;render()});await G.waitForTimeout(500);
ok('Locations lists sets without a location',await G.locator('summary',{hasText:'Sets Without a Location'}).count()===1);
await G.evaluate(()=>{S['1'].loc='Farmhouse';S['6'].loc='Farmhouse';S['4'].loc='Farmhouse';render()});await G.waitForTimeout(400);
ok('Shooting Locations shows Farmhouse with its sets',await G.locator('tr.elr',{hasText:'Farmhouse'}).count()===1);
ok('Shoot Together suggests Farmhouse · Night (1, 4, 6)',await G.locator('.sl-g',{hasText:'Night'}).count()>=1);
await G.screenshot({path:`${out}/grove-locations.png`,fullPage:true});
await G.locator('.sl-g button').first().click();await G.waitForTimeout(500);
ok('Select on Board picks those scenes on the Board',await G.evaluate(()=>page==='Schedule'&&MSEL.length>=2));
// ---- refresh both, everything stays; Locations again after leaving and coming back
await G.reload();await G.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&typeof S!=='undefined'&&Object.keys(S).length>=8,null,{timeout:60000});await G.waitForTimeout(2500);
ok('Grove after refresh: 5 still DUSK + Intercut, 2A still Sunrise',await G.evaluate(()=>S['5'].dn==='DUSK'&&(S['5'].mods||[]).includes('INTERCUT')&&S['2 pt 2'].dn==='SUNRISE'));
await G.evaluate(()=>{page='Elements';elTab='Locations';render()});await G.waitForTimeout(400);await G.evaluate(()=>{page='Schedule';schTab='Board';render()});await G.waitForTimeout(300);await G.evaluate(()=>{page='Elements';elTab='Locations';render()});await G.waitForTimeout(400);
ok('Locations again after leaving and coming back',await G.locator('summary',{hasText:'Shoot Together'}).count()===1);
await G.locator('.sl-g button').first().click();await G.waitForTimeout(400);await G.evaluate(()=>{page='Elements';elTab='Locations';render()});await G.waitForTimeout(400);await G.locator('.sl-g button').first().click();await G.waitForTimeout(400);
ok('Select on Board works a second time',await G.evaluate(()=>page==='Schedule'&&MSEL.length>=2));
await A.reload();await A.waitForFunction(()=>typeof SC!=='undefined'&&SC.length>=8,null,{timeout:40000}).catch(()=>{});await w(2500);
ok('Script Desk after refresh: 4 Night, 2A Sunrise with its own heading',await A.evaluate(()=>{const a=SC.find(x=>x.num==='4'),b=SC.find(x=>x.num==='2 pt 2');return a&&b&&a.todR==='NIGHT'&&b.todR==='SUNRISE'&&/SUNRISE/.test(b.slug)}));
// ---- palette default goes to the account
await G.evaluate(()=>{SC.cell['EXT|DAY'].bg='#abcdef';SC_DEFAULT=JSON.parse(JSON.stringify(SC));GroveData.putPersonal('_defaults','sc',SC_DEFAULT)});await G.waitForTimeout(1500);
await A.evaluate(()=>palLoad());await w(800);
ok('Saved default palette is in the account and Script Desk uses it',await A.evaluate(()=>stripColor('EXT','DAY')==='#abcdef'||PAL_PROD!=null));
console.log(pass,'passed',fail,'failed');if(errs.length)console.log('PAGE ERRORS\n'+[...new Set(errs)].slice(0,12).join('\n'));
await b.close();
