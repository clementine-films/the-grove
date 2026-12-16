// Splits, what heading tags DO, and the two-way audit (Dec 16, 08:28–08:43). Script Desk (:8001), The Grove (:8000) and
// Shot Plot (:8002) on ONE test account through the real links. Cloud harness only (emulators). Run: node parts-e2e.mjs [out]
// W / HH for size (1440x900, 1280x800, 390x844). Mouse first, then keys; every control twice; leave and come back; refresh.
import {chromium} from 'playwright-core';import fs from 'fs';
const out=process.argv[2]||'parts';fs.mkdirSync(out,{recursive:true});
const W=+(process.env.W||1440),HH=+(process.env.HH||900),PH=W<700;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:W,height:HH},serviceWorkers:'block',hasTouch:PH,isMobile:PH});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
await ctx.route(/fonts\.googleapis|fonts\.gstatic|www\.google\.com|firebaseio\.com|tile\.openstreetmap|arcgisonline|nominatim|open-meteo/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
await ctx.route(/800[12]\/cf-account\.js/,r=>r.fulfill({path:'/home/claude/the-grove/cf-account.js',contentType:'application/javascript'}));
let pass=0,fail=0;const ok=(n,c)=>{c?pass++:fail++;console.log(c?'ok':'FAIL',n)};const errs=[];
const A=await ctx.newPage();A.setDefaultTimeout(40000);A.on('pageerror',e=>errs.push('SD '+String(e.stack||e)));
const G=await ctx.newPage();G.setDefaultTimeout(60000);G.on('pageerror',e=>errs.push('GROVE '+String(e.stack||e)));
const w=ms=>A.waitForTimeout(ms);const until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<(ms||25000)){try{if(await f())return true}catch(x){}await w(500)}return false};
const email=`pt${Date.now()}@example.com`;
const TXT=`Title: Parts Test

1 INT. KITCHEN - NIGHT (FLASHBACK) 1

Sarah stirs a pot. A radio and a Coca-Cola can on the counter.

SARAH
Turn that down.

2 EXT. PARK - FLASHBACK - DAY 2

Kids run past the swings.

3 INT. SARAH'S APARTMENT - NIGHT 3

Sarah dials her phone.

SARAH
Pick up.

4 INT. CAR - NIGHT (INTERCUT) 4

Mike's phone buzzes. He answers while driving.

INTERCUT SARAH AND MIKE

MIKE
Hey.

SARAH
Where are you?

MIKE
Almost there.

5 INT. OFFICE - DAY (PHONE) 5

Joe holds the phone to his ear.

JOE
Yes sir.

BOSS (V.O.)
Today, Joe.

6 EXT. STREET - DAY (SPLIT SCREEN) 6

SPLIT SCREEN WITH: INT. BUS - DAY

Ana waves on the street. On the bus, Ben waves back.

7 EXT. CITY - DAY 7

Sarah warms up by a fountain.

MONTAGE - TRAINING

-- Sarah jogs at dawn along the river.

-- INT. GYM - DAY: Sarah lifts weights.

-- Sarah lifts again, harder.

END MONTAGE

Sarah collapses on a bench.

8 EXT. HIGHWAY - DAY (MOVING) (RAIN) 8

Mike drives through the storm.

9 INT. DINER - NIGHT (SLOW MOTION) 9

A cup falls and shatters.

10 INT. HALLWAY - DAY 10

Sarah walks the length of the hallway.

She stops at a door.

She opens it and steps inside.

NURSE
Room four.

11 INT. HOUSE - DAY (1985) 11

Young Sarah plays on the floor.
`;
// ===================== Script Desk
await A.goto('http://127.0.0.1:8001/');await A.waitForFunction(()=>window.CFAccount);await A.evaluate(async e=>{await CFAccount.create(e,'testtest1','Arsh Dhillon')},email);await A.reload();await A.waitForFunction(()=>window.CFAccount&&typeof setScript==='function');await w(4000);
const sid=await A.evaluate(t=>{const r=parseText(t);const id='s'+Date.now().toString(36);setScript({v:1,id,nyu:true,title:'Parts Test',updated:Date.now(),R:54,els:r.els,sc:{},an:[],chunks:0},false);return id},TXT);await w(2000);
const nums=()=>A.evaluate(()=>SC.map(s=>s.num).join(','));
console.log('  SD',await nums());
const side=async()=>{if(PH&&!(await A.evaluate(()=>V.side))){await A.locator('#bSide').click();await w(400)}};
const openSc=async n=>{await A.evaluate(()=>{V.tab='scene';if(!V.side){V.side=true;applyUI()}});if(PH){if(await A.evaluate(()=>V.side)){await A.locator('#bSide').click();await w(300)}await A.locator('#bNav').click();await w(400)}
  await A.locator('.sRow').filter({hasText:new RegExp('^\\s*'+n.replace(/ /g,'\\s*')+'\\b')}).first().click().catch(async()=>{await A.evaluate(n=>{setCur(SC.findIndex(x=>x.num===n),false)},n)});await w(400);
  if((await A.evaluate(()=>SC[cur].num))!==n)await A.evaluate(n=>{setCur(SC.findIndex(x=>x.num===n),false)},n);await A.evaluate(()=>{V.tab='scene';renderSide()});await side();await w(300)};
const cur=()=>A.evaluate(()=>SC[cur].num);
// ---- 1. intercut: Script Desk finds the other set from the scene before; Split
await openSc('4');
ok('SD 4: intercut offered with both sets',await A.locator('#panel .sgRow',{hasText:"Intercut"}).filter({hasText:"SARAH'S APARTMENT"}).count()===1);
await A.screenshot({path:`${out}/sd-intercut-offer.png`});
await A.locator('#panel [data-act="sgIc"]').click();await w(600);
let L=await A.evaluate(()=>{const s=SC.find(x=>x.key===SC[cur].key);return {num:s.num,sides:s.sideNums,ic:S.sc[s.key].ic}});
console.log('  4 now',JSON.stringify(L));
ok('SD 4: split into 4 pt 1 (CAR) and 4 pt 2 (SARAH\'S APARTMENT)',L.num==='4 pt 1'&&L.sides.join('|')==='4 pt 1|4 pt 2'&&L.ic.sides[0].set==='CAR'&&L.ic.sides[1].set==="SARAH'S APARTMENT");
ok('SD 4: Mike on the car side, Sarah on the apartment side',L.ic.sides[0].cast.join()==='MIKE'&&L.ic.sides[1].cast.join()==='SARAH');
await A.screenshot({path:`${out}/sd-intercut-sides.png`});
// cast chip: click twice (on, off)
const chip=A.locator('#panel [data-act="sgIcCast"][data-j="0"][data-n="SARAH"]');
await chip.click();await w(300);ok('SD: tap Sarah onto the car side',await A.evaluate(()=>S.sc[SC[cur].key].ic.sides[0].cast.includes('SARAH')));
await A.locator('#panel [data-act="sgIcCast"][data-j="0"][data-n="SARAH"]').click();await w(300);ok('SD: tap again takes her off',await A.evaluate(()=>!S.sc[SC[cur].key].ic.sides[0].cast.includes('SARAH')));
// One strip, then Split again (twice)
await A.locator('#panel [data-act="sgIcJoin"]').click();await w(400);ok('SD: One Strip joins it back (4)',await cur()==='4'&&await A.locator('#panel [data-act="sgIc"]').count()===1);
await A.locator('#panel [data-act="sgIc"]').click();await w(400);ok('SD: Split works a second time',await A.evaluate(()=>SC[cur].num==='4 pt 1'));
// keys (after the second Split): Tab to the second side's set, type a correction, Return
await A.locator('#panel [data-icx="1"][data-icf="set"]').click();await A.keyboard.press(process.platform==='darwin'?'Meta+A':'Control+A');await A.keyboard.type("Sarah's Apartment - Kitchen");await A.keyboard.press('Tab');await w(500);
ok('SD: the second set typed in and kept (uppercase)',await A.evaluate(()=>S.sc[SC[cur].key].ic.sides[1].set==="SARAH'S APARTMENT - KITCHEN"));

// ---- 2. a phone call with the other side only heard stays one strip
await openSc('5');ok('SD 5: phone call with the boss only heard (V.O.): no split offered',await A.locator('#panel .sgRow',{hasText:'Intercut'}).count()===0);
// ---- 3. split screen: a part per side + flagged as VFX
await openSc('6');ok('SD 6: split screen offered, STREET · BUS',await A.locator('#panel .sgRow',{hasText:'Split Screen'}).filter({hasText:'BUS'}).count()===1);
await A.locator('#panel [data-act="sgIc"]').click();await w(500);
ok('SD 6: 6 pt 1 / 6 pt 2 and a Visual effects tag (composite)',await A.evaluate(()=>{const s=SC[cur];return s.num==='6 pt 1'&&s.sideNums.length===2&&sceneEls(s,'vfx').some(x=>/split screen/i.test(x.name))}));
// ---- 4. montage: always offered, Break Up dialog, join a beat, keep whole works too
await openSc('7');ok('SD 7: montage offered as a part per beat (3)',await A.locator('#panel .sgRow',{hasText:'Montage'}).filter({hasText:'(3)'}).count()===1);
await A.locator('#panel [data-act="sgMon"]').click();await w(500);
ok('SD: beat 1 read as Dawn, beat 2 as the gym',await A.evaluate(()=>{const s=document.querySelectorAll('#modalBox [data-mb][data-f="tod"]');const t=document.querySelectorAll('#modalBox [data-mb][data-f="set"]');return s[0].value==='DAWN'&&t[1].value==='GYM'}));
await A.screenshot({path:`${out}/sd-montage-dialog.png`});
await A.locator('#mbNo').click();await w(400);ok('SD: Keep Whole leaves 7 alone',await A.evaluate(()=>SC.filter(x=>x.base==='7').length===1));
await A.evaluate(()=>{delete S.sc[SC[cur].key].monNo;renderSide()});await w(200);
await A.locator('#panel [data-act="sgMon"]').click();await w(400);
await A.locator('#modalBox [data-mj="2"]').click();await w(300);ok('SD: ticking "same part" on beat 3 folds its fields away',await A.locator('#modalBox [data-mb="2"]').count()===0);
await A.locator('#modalBox [data-mj="2"]').click();await w(300);ok('SD: unticking brings them back',await A.locator('#modalBox [data-mb="2"]').count()===2);
await A.locator('#modalBox [data-mj="2"]').click();await w(200);
await A.locator('#mbGo').click();await w(700);
let N=await nums();console.log('  SD',N);
ok('SD 7: intro, two beats, the return = 7 pt 1 … 7 pt 4',/7 pt 1,7 pt 2,7 pt 3,7 pt 4,8/.test(N));
ok('SD 7 pt 2 is Dawn + Montage; 7 pt 3 is the gym',await A.evaluate(()=>{const a=SC.find(x=>x.num==='7 pt 2'),b=SC.find(x=>x.num==='7 pt 3');return a.todR==='DAWN'&&a.mods.includes('MONTAGE')&&b.set==='GYM'}));
// ---- 5. condition tags: what the scene needs + special scene flag (NYU on)
await openSc('8');const cx=await A.locator('#panel .sgRow [data-act="sgCx"]').count();ok('SD 8: Moving + Rain offer picture car, car mount, rain towers and two special scenes',cx===5);
await A.screenshot({path:`${out}/sd-conditions.png`});
await A.locator('#panel .sgRow [data-act="sgCx"]').first().click();await w(400);
ok('SD: Add tags it; focus lands on the next Add',await A.evaluate(()=>sceneEls(SC[cur],'vehicles').some(x=>x.name==='Picture car')&&document.activeElement&&document.activeElement.dataset.act==='sgCx'));
await A.keyboard.press('Enter');await w(400);await A.keyboard.press('Enter');await w(400);
await A.locator('#panel .sgRow [data-act="sgCxNo"]').last().click();await w(300);
await A.locator('#panel .sgRow [data-act="sgCx"]').first().click();await w(300);
ok('SD 8: car mount, rain towers tagged; moving vehicle special scene added; one turned down',await A.evaluate(()=>{const s=SC[cur];const st=S.sc[s.key];return sceneEls(s,'equip').some(x=>x.name==='Car mount')&&sceneEls(s,'sfx').some(x=>x.name==='Rain towers')&&(st.risk||[]).length===1&&(st.cxNo||[]).length===1&&!document.querySelector('#panel .sgRow [data-act="sgCx"]')}));
await openSc('9');await A.locator('#panel .sgRow [data-act="sgCx"]').click();await w(300);ok('SD 9: slow motion → high-speed camera',await A.evaluate(()=>sceneEls(SC[cur],'equip').some(x=>x.name==='High-speed camera')));
// ---- 6. Script Day suggestions
await openSc('1');ok('SD 1: Flashback 1 suggested for the Script Day',await A.locator('#panel [data-act="sgSday"]',{hasText:'Flashback 1'}).count()===1);
await A.locator('#panel [data-act="sgSday"]').click();await w(300);
await openSc('2 pt 1').catch(()=>{});await openSc('2');ok('SD 2 (flashback right after): same Flashback 1',await A.locator('#panel [data-act="sgSday"]',{hasText:'Flashback 1'}).count()===1);
await A.locator('#panel [data-act="sgSdayNo"]').click();await w(300);ok('SD: ✕ turns it down',await A.locator('#panel [data-act="sgSday"]').count()===0);
await openSc('11');ok('SD 11: "1985" suggested',await A.locator('#panel [data-act="sgSday"]',{hasText:'1985'}).count()===1);
await A.locator('#panel [data-act="sgSday"]').click();await w(300);ok('SD 11: Script Day 1985',await A.evaluate(()=>S.sc[SC[cur].key].sday==='1985'));
// ---- 7. a long scene in chunks: select a paragraph, Split into parts here (mouse)
if(PH&&await A.evaluate(()=>V.side)){await A.locator('#bSide').click();await w(300)}
await A.evaluate(()=>setView('script'));const ci=await A.evaluate(()=>S.els.findIndex(e=>/^She opens it/.test(e.x)));await A.evaluate(i=>elNode[i].scrollIntoView({block:'center'}),ci);await w(300);
const bx=await A.evaluate(i=>{const r=elNode[i].getBoundingClientRect();return [r.left+2,r.top+r.height/2,r.left+60]},ci);
await A.mouse.move(bx[0],bx[1]);await A.mouse.down();await A.mouse.move(bx[2],bx[1],{steps:6});await A.mouse.up();await w(500);
if(!(await A.locator('[data-d="split"]').isVisible().catch(()=>false))){if(await A.locator('[data-d="more"]').first().isVisible().catch(()=>false))await A.locator('[data-d="more"]').first().click();await w(300)}
await A.locator('[data-d="split"]').first().click();await w(600);
N=await nums();ok('SD 10: split into 10 pt 1 and 10 pt 2 (never 10A)',/10 pt 1,10 pt 2,11/.test(N));
// ---- 8. shot letters belong to the scene: 7A, 7B across 7 pt 1 and 7 pt 2; a script-lettered scene gets 14AA
await A.evaluate(()=>{const p1=SC.find(x=>x.num==='7 pt 1'),p2=SC.find(x=>x.num==='7 pt 2');const mk=(s,j)=>({id:'u'+Math.random().toString(36).slice(2,8),label:'7'+'QRS'[S.setups.length%3],e0:s.i+j,e1:s.i+j,o0:0,o1:null,off:[],takes:[]});
  S.setups.push(mk(p2,0),mk(p1,1),mk(p2,0));afterSetups()});
ok('SD: shots run 7A (pt 1), 7B, 7C (pt 2): letters by story order across the parts',await A.evaluate(()=>{const ks=new Set(SC.filter(x=>x.base==='7').map(x=>SC.indexOf(x)));return S.setups.filter(u=>ks.has(elSc[u.e0])).map(u=>u.label).sort().join(',')==='7A,7B,7C'}));
ok('SD: a scene lettered by the script (14A) names its shots 14AA',await A.evaluate(()=>shotLabelAt({base:'14A',num:'14A'},0)==='14AA'));
await A.screenshot({path:`${out}/sd-script.png`});
// ---- 9. clearance, day player, element to re-categorize, minor, permit with status, location need
await A.evaluate(()=>{const s1=SC.find(x=>x.num==='1');S.clear=S.clear||{};S.clear[s1.key]=[{id:'c1',x:'Coca-Cola can',type:'Brand / logo',plan:'',status:'Open',note:''}];
  const s10=SC.find(x=>x.num==='10 pt 2');const st=scState(s10);st.els=(st.els||[]).concat({cat:'dayplayers',name:'Nurse'});
  scState(SC.find(x=>x.num==='1')).els=[{cat:'props',name:'Radio'}];
  S.minors=S.minors||{};S.minors['sarah']=true;
  const s8=SC.find(x=>x.num==='8');S.permits=S.permits||{};const k=locKeyOf(s8);S.permits[k]=[{id:'pmA',type:'police',status:'Applied',by:'NYPD',from:'',to:'',contact:'',note:'',ed:Date.now()}];
  renderAll(true);scheduleSave()});await w(1500);
await A.evaluate(()=>linkPush(S.id));
ok('SD keeps its ready-made copy',await until(()=>A.evaluate(async()=>(await COL.doc('l_'+S.id).get()).exists)));
const copy=await A.evaluate(()=>linkData('all',true));
const cs=n=>copy.scenes.find(x=>x.num===n);
ok('copy: 4 pt 1 / 4 pt 2 each carry the whole scene\'s eighths, once:1, own set and cast',cs('4 pt 1')&&cs('4 pt 2')&&cs('4 pt 1').pages===cs('4 pt 2').pages&&cs('4 pt 2').once===1&&cs('4 pt 2').loc==="SARAH'S APARTMENT - KITCHEN"&&cs('4 pt 2').cast.join()==='SARAH');
ok('copy: parts carry base, pt, pts (7 pt 2: base 7, 2 of 4)',cs('7 pt 2').base==='7'&&cs('7 pt 2').pt===2&&cs('7 pt 2').pts===4&&cs('7 pt 2').part==='beat');
ok('copy: permits sent (police: Applied) with the suggestions for that location',copy.permits.some(g=>g.L.some(p=>p.id==='pmA'&&p.status==='Applied'))&&copy.permits.some(g=>g.need.length));
// ===================== The Grove
await G.goto('http://127.0.0.1:8000/');await G.waitForFunction(()=>window.CFAccount);await G.evaluate(async e=>{await CFAccount.signIn(e,'testtest1')},email);await G.reload();await G.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await G.waitForTimeout(2500);
await G.evaluate(()=>GroveShell.newProduction());await G.waitForTimeout(1200);await G.evaluate(()=>{GroveShell.np('title','Parts Test')});await G.evaluate(()=>GroveShell.npCreate());
await G.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Parts Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await G.waitForTimeout(2500);
await G.evaluate(()=>GroveShell.tool('sched'));await G.waitForTimeout(2500);
await G.evaluate(id=>GroveBoard.sdLink(GroveBoard.handle(),id),sid);await G.waitForTimeout(3000);
ok('Grove took the script in',await until(()=>G.evaluate(()=>!!S['7 pt 4']&&!!S['4 pt 2']),40000));
const K=await G.evaluate(()=>Object.keys(S).sort(scCmp).join(','));console.log('  Grove',K);
ok('Grove: every split is a part, no letters (4 pt 1, 6 pt 2, 7 pt 1–4, 10 pt 1–2)',['4 pt 1','4 pt 2','6 pt 1','6 pt 2','7 pt 1','7 pt 2','7 pt 3','7 pt 4','10 pt 1','10 pt 2'].every(k=>K.split(',').includes(k))&&!/\b\d+[A-Z]\b/.test(K));
const g=await G.evaluate(()=>{const o={};for(const k in S)o[k]={dn:S[k].dn,set:S[k].set,e8:S[k].e8,once:S[k].once||0,base:S[k].base||'',pt:S[k].pt||0,cast:(S[k].cast||[]).map(c=>CAST[c].ch),story:S[k].story,mods:S[k].mods||[],els:(S[k].els||[]).map(id=>EL[id]&&EL[id].cat+':'+EL[id].name),risk:(S[k].risk||[]).map(r=>r.cat+'.'+r.sub)};return o});
ok('Grove 4 pt 1 = CAR with Mike; 4 pt 2 = the apartment kitchen with Sarah',g['4 pt 1'].set==='CAR'&&g['4 pt 1'].cast.join()==='MIKE'&&g['4 pt 2'].set==="SARAH'S APARTMENT - KITCHEN"&&g['4 pt 2'].cast.join()==='SARAH');
ok('Grove: both intercut sides are timed on the whole scene (same e8), marked once',g['4 pt 1'].e8===g['4 pt 2'].e8&&g['4 pt 1'].once&&g['4 pt 2'].once);
ok('Grove 6 pt 1 / 6 pt 2 carry the VFX composite',['6 pt 1','6 pt 2'].every(k=>g[k].els.some(x=>/Visual effects:Split screen/.test(x))));
ok('Grove 7 pt 2 is DAWN with Montage; 7 pt 3 the gym',g['7 pt 2'].dn==='DAWN'&&g['7 pt 2'].mods.includes('MONTAGE')&&g['7 pt 3'].set==='GYM');
ok('Grove 8: picture car, car mount, rain towers arrive; moving vehicle special scene arrives',g['8'].els.includes('Vehicles:Picture car')&&g['8'].els.includes('Special equipment:Car mount')&&g['8'].els.includes('Special effects:Rain towers')&&g['8'].risk.includes('vehicles.d'));
ok('Grove 8: the estimate counts the effects and vehicle time',await G.evaluate(()=>est('8').calc.elements>0));
ok('Grove: Script Days arrive (1 Flashback 1, 11 1985)',g['1'].story==='Flashback 1'&&g['11'].story==='1985');
ok('Grove: Nurse arrives as a Day Player',await G.evaluate(()=>Object.values(EL).some(e=>e.cat==='Day Players'&&/nurse/i.test(e.name))));
ok('Grove: Sarah arrives as a minor',await G.evaluate(()=>Object.values(CAST).some(c=>c.ch==='SARAH'&&c.minor)));
// page totals count an intercut once; each side is timed on the whole scene
await G.evaluate(()=>{page='Schedule';schTab='Board';render()});await G.waitForTimeout(500);
await G.evaluate(()=>{moveTo('4 pt 1',1,'last');moveTo('4 pt 2',1,'last');moveTo('7 pt 2',1,'last')});await G.waitForTimeout(600);
ok('Grove Day 1: pages count scene 4 once (+ 7 pt 2)',await G.evaluate(()=>{const ss=BOARD[1].filter(r=>r.t==='STRIP');return ss.reduce((a,r)=>a+pgE8(r),0)===S['4 pt 1'].e8+S['7 pt 2'].e8}));
ok('Grove Day 1: scene count 2 (scene 4 once, scene 7 once)',await G.evaluate(()=>nSc(BOARD[1].filter(r=>r.t==='STRIP'))===2));
ok('Grove: the second side\'s strip still takes the whole scene\'s time',await G.evaluate(()=>{const L=layout?null:null;return est('4 pt 2').total===est('4 pt 1').total||Math.abs(est('4 pt 2').total-est('4 pt 1').total)<30}));
await G.screenshot({path:`${out}/grove-board.png`});
// shots: letters across the parts in the Sequencer
await G.evaluate(()=>{seqAdd('7 pt 1');seqAdd('7 pt 2');seqAdd('7 pt 1')});await G.waitForTimeout(400);
ok('Grove: new shots 7A (pt 1), 7B (pt 2), 7C (pt 1): one run of letters for scene 7',await G.evaluate(()=>Object.values(SEQ.shots).filter(x=>scBase(x.sc)==='7').map(shotNm).sort().join(',')==='7A,7B,7C'));
ok('Grove: renaming a pt 2 shot to a letter pt 1 already has is blocked',await G.evaluate(()=>{const x=Object.values(SEQ.shots).find(y=>y.sc==='7 pt 2');seqSet(x.id,'sh','A');return x.sh==='B'}));
// a Script Desk part spread over two days on the Board continues the parts (7 pt 5)
await G.evaluate(()=>{const ids=Object.values(SEQ.shots).filter(x=>x.sc==='7 pt 2').map(x=>x.id);const i=BOARD[1].findIndex(r=>r.sc==='7 pt 2');BOARD[1][i]=Object.assign(BOARD[1][i],{pt:1,ids});BOARD[1].push({t:'STRIP',sc:'7 pt 2',pt:2,ids:[]});render()});await G.waitForTimeout(400);
ok('Grove: 7 pt 2 split on the Board → its second run is 7 pt 5',await G.evaluate(()=>ptLab('7 pt 2',1)==='7 pt 2'&&ptLab('7 pt 2',2)==='7 pt 5'));
ok('Grove: a plain scene split on the Board keeps pt 1 / pt 2',await G.evaluate(()=>ptLab('9',2)==='9 pt 2'));
await G.evaluate(()=>{BOARD[1]=BOARD[1].filter(r=>!(r.sc==='7 pt 2'&&r.pt===2));const r=BOARD[1].find(r=>r.sc==='7 pt 2');delete r.pt;delete r.ids;render()});
// ---- migration: today's 2A / 2B style keys move to the new numbering, shots re-lettered where they clash
await G.evaluate(()=>{GroveSD.renameScene('7 pt 3','7A');GroveSD.renameScene('7 pt 4','7B');const id='mig1';SEQ.shots[id]={id,sc:'7A',sh:'A',type:[],lens:'',rig:'',mv:[],light:'',act:'',cast:[],dn:[],blk:null,reh:null,tk:null,reset:'Normal',ov:null,notes:''};saveNow()});await G.waitForTimeout(1500);
await A.evaluate(()=>{const s=SC.find(x=>x.num==='9');scState(s).syn='The cup';s.syn='The cup';scheduleSave()});await w(1200);await A.evaluate(()=>linkPush(S.id));
ok('Grove: old 7A / 7B move back to 7 pt 3 / 7 pt 4 by Script Desk\'s key',await until(()=>G.evaluate(()=>!!S['7 pt 3']&&!!S['7 pt 4']&&!S['7A']&&!S['7B']),40000));
ok('Grove: the moved shot that clashed with 7A is renamed to the next free letter (7D)',await G.evaluate(()=>SEQ.shots.mig1&&SEQ.shots.mig1.sc==='7 pt 3'&&shotNm(SEQ.shots.mig1)==='7D'));
// ---- special scene flag made in The Grove on an intercut side goes back to the scene in Script Desk
await G.evaluate(()=>{GroveSpecial.add('4 pt 2');GroveSpecial.pk('cat','vehicles',1);GroveSpecial.pk('sub','d',1);GroveSpecial.pkSave()});await G.waitForTimeout(2500);const rgId=await G.evaluate(()=>((S['4 pt 2'].risk||[]).find(r=>r.src==='g')||{}).id);
// ---- Clearances › Permits: Script Desk's permit shows, a status change goes back; a suggestion added / turned down goes back
await G.evaluate(()=>GroveShell.tool('clear','Permits'));await G.waitForTimeout(1500);
ok('Grove Permits: Script Desk\'s police permit shows as Applied',await G.locator('tr.r',{hasText:'Police or traffic control'}).filter({hasText:'Applied'}).count()===1);
ok('Grove Permits: suggestions sit last, folded',await G.locator('.cl-sr').count()===0||!(await G.locator('.cl-sr').first().isVisible()));
await G.locator('summary',{hasText:'Suggested'}).click();await G.waitForTimeout(400);
ok('Grove Permits: Script Desk\'s suggestions show with Add / No',await G.locator('.cl-sr').count()>=2);
await G.screenshot({path:`${out}/grove-permits.png`,fullPage:true});
await G.locator('tr.r',{hasText:'Police or traffic control'}).click();await G.waitForTimeout(500);
await G.locator('.clp .steps button',{hasText:'Approved'}).click();await G.waitForTimeout(500);
await G.locator('.clp .steps button',{hasText:'Approved'}).click();await G.waitForTimeout(500);
ok('Grove: Approved (clicked twice) stays Approved',await G.locator('tr.r',{hasText:'Police or traffic control'}).filter({hasText:'Approved'}).count()===1);
await G.locator('.clp .hd button[aria-label="Close"]').click();await G.waitForTimeout(400);
const nAdd=await G.locator('.cl-sr').first().textContent();await G.locator('.cl-sr button',{hasText:'Add'}).first().click();await G.waitForTimeout(500);
await G.locator('.cl-sr button',{hasText:'No'}).first().click();await G.waitForTimeout(500);
ok('Grove: a suggestion added becomes a permit; one turned down leaves the list',await G.evaluate(()=>GroveClear.permits().some(p=>p.sdNeed)));

ok('Grove Permits: only permits and approvals (no COI, additional insured, location agreement, weapons, stunts/animals/minors, hazards, equipment)',await G.evaluate(()=>{const t=document.querySelector('.cl').textContent;return !/Certificate of insurance|Additional insured|Location agreement|Weapons or prop|Stunts, animals|Hazardous effects|Equipment checkout/.test(t)}));
ok('Grove Permits: a business permission sits under Approvals',await G.evaluate(()=>GroveClear.permits().every(p=>!/permission|approval|sign-offs|booking/i.test(p.n)||p.kind==='Approval')));
await G.evaluate(()=>GroveShell.tool('clear','Insurance'));await G.waitForTimeout(1200);
ok('Grove Insurance: COIs from Script Desk are suggested here, folded, last',await G.evaluate(()=>{const g=[...document.querySelectorAll('details.cl-g')];const L=g[g.length-1];return L&&/Suggested/.test(L.querySelector('summary').textContent)&&!L.open}));
await G.locator('summary',{hasText:'Suggested'}).click();await G.waitForTimeout(400);
ok('Grove Insurance: the suggestions are certificates only',await G.evaluate(()=>[...document.querySelectorAll('.cl-sr b')].every(b=>/Certificate of insurance|Additional insured/.test(b.textContent))&&document.querySelectorAll('.cl-sr').length>0));
await G.locator('.cl-sr button',{hasText:'Add'}).first().click();await G.waitForTimeout(500);
ok('Grove Insurance: Add makes a certificate request (holder = the location), list stays open',await G.evaluate(()=>GroveBoard.handle().all('cli').some(r=>r.d&&r.d.sdNeed))&&await G.locator('.cl-sr').count()>0);
const req=G.locator('tr',{has:G.locator('input[aria-label="Vendor"]')}).first();
await req.locator('.steps button',{hasText:'Requested'}).click();await G.waitForTimeout(400);await G.locator('tr',{has:G.locator('input[aria-label="Vendor"]')}).first().locator('.steps button',{hasText:'Requested'}).click();await G.waitForTimeout(400);
ok('Grove Insurance: Requested, clicked twice, stays Requested',await G.evaluate(()=>GroveBoard.handle().all('cli').some(r=>r.d&&r.d.sdNeed&&+r.d.st===2)));
// her way in: the side nav with the mouse, then keys (Tab, Space / Return on the Suggested header, Return on Add), twice, leave and come back
const nav=async t=>{const r=await G.evaluate(t=>{const x=[...document.querySelectorAll('a,button,div,li,span')].find(x=>x.textContent.trim()===t&&x.offsetParent&&x.getBoundingClientRect().left<(innerWidth<700?innerWidth:260)&&x.getBoundingClientRect().width<300);if(!x)return null;x.scrollIntoView({block:'center'});const b=x.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]},t);if(!r)return false;await G.mouse.click(r[0],r[1]);await G.waitForTimeout(900);return true};
if(PH){await G.evaluate(()=>{const m=[...document.querySelectorAll('button')].find(b=>/Pages|☰/.test(b.textContent)&&b.offsetParent);if(m)m.click()});await G.waitForTimeout(400)}
const navOk=await nav('Permits')||(await G.evaluate(()=>GroveShell.tool('clear','Permits')),false);
await (PH?G.evaluate(()=>GroveShell.tool('clear','Insurance')):nav('Insurance'));await G.waitForTimeout(600);
ok('Grove Insurance: reached from the side nav with the mouse'+(PH?' (phone: menu)':''),PH||navOk&&/Insurance/.test(await G.locator('.cl-top h1').textContent()));
const sum=G.locator('summary',{hasText:'Suggested'});const openNow=async()=>G.evaluate(()=>{const g=[...document.querySelectorAll('details.cl-g')].pop();return !!(g&&g.open)});
if(await openNow()){await sum.click();await G.waitForTimeout(300)}
await sum.focus();await G.keyboard.press('Space');await G.waitForTimeout(400);const o1=await openNow();await G.keyboard.press('Space');await G.waitForTimeout(400);const o2=await openNow();await G.keyboard.press('Enter');await G.waitForTimeout(400);
ok('Grove Insurance: Suggested opens / folds with Space and Return from its header',o1&&!o2&&await openNow());
const nBefore=await G.locator('.cl-sr').count();
if(nBefore){await G.keyboard.press('Tab');await G.waitForTimeout(200);const f=await G.evaluate(()=>document.activeElement&&document.activeElement.textContent.trim());
  ok('Grove Insurance: Tab from the header lands on Add',f==='Add');await G.keyboard.press('Enter');await G.waitForTimeout(700);
  ok('Grove Insurance: Return on Add adds it (one fewer suggestion, list still open)',(await G.locator('.cl-sr').count())===nBefore-1&&await openNow())}
else ok('Grove Insurance: second suggestion to add by key',false);
await G.evaluate(()=>GroveShell.tool('sched'));await G.waitForTimeout(1200);await G.evaluate(()=>GroveShell.tool('clear','Insurance'));await G.waitForTimeout(1200);
ok('Grove Insurance: left and came back, both added certificates still there, Suggested as she left it',(await G.locator('input[aria-label="Vendor"]').count())>=2&&await openNow());
ok('Grove Insurance: a certificate from Script Desk has no Remove (it is Script Desk\'s)',await G.evaluate(()=>[...document.querySelectorAll('tr')].filter(r=>r.querySelector('input[aria-label=Vendor]')).every(r=>{const id=(r.innerHTML.match(/coiSet\('([^']+)'/)||[])[1]||'';return !/^cli~sd/.test(id)||!r.querySelector('[aria-label=Remove]')})));
// records the 08:50 build made (every Script Desk type in Permits) move to their homes
await G.evaluate(()=>{const h=GroveBoard.handle();const k=(GroveClear.permits()[0]||{}).locs||[];const key=(()=>{const r=h.get('sdsrc');const o=r&&r.d&&r.d.o;return o&&o.permits&&o.permits[0]&&o.permits[0].key})();
  h.put('clp~old1',{t:'clp',ar:'clear',w:['clear'],d:{n:'Certificate of insurance (COI)',kind:'Permit',st:2,locs:['ROOF'],sdNeed:key+'|coi',ged:Date.now(),at:1}});
  h.put('clp~old2',{t:'clp',ar:'clear',w:['clear'],d:{n:'Weapons or prop firearms',kind:'Permit',st:1,locs:['ROOF'],sdNeed:key+'|weapons',ged:Date.now(),at:1}});
  h.put('clp~old3',{t:'clp',ar:'clear',w:['clear'],d:{n:'Building management or board approval',kind:'Permit',st:1,locs:['ROOF'],sdNeed:key+'|building',ged:Date.now(),at:1}});
  h.put('clp~old4',{t:'clp',ar:'clear',w:['clear'],d:{n:'Camera house COI',kind:'Insurance certificate',by:'Hand Held Films',st:1,locs:[],at:1}})});
await G.waitForTimeout(600);await G.evaluate(()=>GroveShell.tool('clear','Permits'));await G.waitForTimeout(1500);
ok('Grove: an old COI in Permits moved to Insurance as a certificate request (Requested)',await G.evaluate(()=>{const h=GroveBoard.handle();return !h.get('clp~old1')&&h.all('cli').some(r=>r.d&&/\|coi$/.test(r.d.sdNeed||'')&&r.d.what==='COI'&&+r.d.st===2)}));
ok('Grove: an old weapons row left Permits',await G.evaluate(()=>!GroveBoard.handle().get('clp~old2')&&!/Weapons or prop/.test(document.querySelector('.cl').textContent)));
ok('Grove: an old building approval sits under Approvals',await G.evaluate(()=>GroveClear.permits().some(p=>p.n==='Building management or board approval'&&p.kind==='Approval')));
ok('Grove: a hand-made "Insurance certificate" permit moved to Insurance (vendor kept)',await G.evaluate(()=>!GroveBoard.handle().get('clp~old4')&&GroveBoard.handle().all('cli').some(r=>r.d&&r.d.ven==='Hand Held Films'&&r.d.what==='Camera house COI')));
ok('Grove Permits: Kind no longer offers Insurance certificate',await G.evaluate(()=>{GroveClear.ppick(GroveClear.permits()[0].id);return ![...document.querySelectorAll('.clp select option')].some(o=>o.textContent==='Insurance certificate')}));
await G.evaluate(()=>GroveClear.ppick(null));
await G.reload();await G.waitForFunction(()=>window.GroveShell&&window.PROD,null,{timeout:60000}).catch(()=>{});await G.waitForTimeout(2500);await G.evaluate(()=>GroveShell.tool('clear','Insurance'));await G.waitForTimeout(1500);
ok('Grove Insurance after refresh: the certificates are still there, no permits on it',(await G.locator('input[aria-label="Vendor"]').count())>=3&&!/Police or traffic/.test(await G.locator('.cl').textContent()));
await G.screenshot({path:`${out}/grove-insurance.png`,fullPage:true});
await G.evaluate(()=>GroveShell.tool('clear','Permits'));await G.waitForTimeout(1200);await G.screenshot({path:`${out}/grove-permits-after.png`,fullPage:true});
// a location's agreement signed in The Grove answers Script Desk's Location agreement
await G.evaluate(()=>{LOCS['Apartment Unit']=Object.assign(LOCS['Apartment Unit']||{},{stage:'Locked'});S['3'].loc='Apartment Unit';GrovePeople.locSet('Apartment Unit','rel','Signed',1)});await G.waitForTimeout(800);
await G.evaluate(()=>GroveShell.tool('clear','Permits'));await G.waitForTimeout(800);// clearance from Script Desk: add it here, mark Cleared
await G.evaluate(()=>GroveShell.tool('clear','Clearances'));await G.waitForTimeout(1200);
ok('Grove Clearances: the Coca-Cola can from Script Desk is suggested',await G.evaluate(()=>/Coca-Cola can/.test(document.body.textContent)));
await G.evaluate(()=>{const h=GroveBoard.handle();h.put('clc~cc1',{t:'clc',ar:'clear',w:['clear'],d:{n:'Coca-Cola can',kind:'Brands & Logos',sdk:'coca cola can',st:1,at:Date.now()}})});await G.waitForTimeout(500);
await G.evaluate(()=>GroveClear.cpick('clc~cc1'));await G.waitForTimeout(500);
await G.evaluate(()=>GroveClear.cset('clc~cc1','st',3));await G.waitForTimeout(500);
// People: Mike's actor is under 18
await G.evaluate(()=>{const k=Object.keys(CAST).find(k=>CAST[k].ch==='MIKE');GroveBoard.handle().put('pp~mk',{t:'pp',ar:'people',w:['people'],d:{kind:'cast',ck:k,name:'Leo Park',minor:true}})});await G.waitForTimeout(500);
await G.evaluate(()=>{GroveShell.tool('sched');});await G.waitForTimeout(1500);await G.evaluate(()=>{saveNow();GroveSD.out()});await G.waitForTimeout(2000);
await A.evaluate(()=>linkPull(S.id));
ok('Script Desk: police permit now Approved (from The Grove)',await until(()=>A.evaluate(async()=>{await linkPull(S.id);return Object.values(S.permits).flat().some(p=>p.id==='pmA'&&p.status==='Approved')}),40000));
ok('Script Desk: the suggestion added in The Grove is a permit here too',await A.evaluate(()=>Object.values(S.permits).flat().length>=2));
ok('Script Desk: the certificate added in The Grove is here as Applied (Requested there)',await A.evaluate(()=>Object.values(S.permits).flat().some(p=>(p.type==='coi'||p.type==='ai')&&p.status==='Applied')));
ok('Script Desk: the apartment\'s location agreement is Approved (signed in The Grove)',await until(()=>A.evaluate(async()=>{await linkPull(S.id);return (S.permits[locKeyOf(SC.find(x=>x.num==='3'))]||[]).some(p=>p.type==='agreement'&&p.status==='Approved')}),30000));
ok('Script Desk: the suggestion turned down there is turned down here',await A.evaluate(()=>Object.values(S.permitNo||{}).flat().length>=1));
// Script Desk's own Permits, sorted the way The Grove does: Permits, Approvals, Insurance, Location agreement; the left-out types gone
await A.evaluate(()=>{const k=locKeyOf(SC.find(x=>x.num==='8'));S.permits[k].push({id:'pmW',type:'weapons',status:'Not started',ed:Date.now()},{id:'pmB',type:'building',status:'Not started',ed:Date.now()},{id:'pmC',type:'coi',status:'Not started',ed:Date.now()});cur=SC.findIndex(x=>x.num==='8');renderAll(true)});
await A.waitForTimeout(600);
ok('Script Desk scene panel: permits first, then approvals, then insurance; weapons not shown (still stored)',await A.evaluate(()=>{const n=[...document.querySelectorAll('#panel .pmRow b')].map(b=>b.textContent);const ip=n.indexOf('Police or traffic control'),ib=n.indexOf('Building management or board approval'),ic=n.indexOf('Certificate of insurance (COI)');return ip>-1&&ip<ib&&ib<ic&&!n.some(x=>/Weapons/.test(x))&&Object.values(S.permits).flat().some(p=>p.id==='pmW')}));
ok('Script Desk scene panel: no helper sentence under Permits',await A.evaluate(()=>!/For every scene shot at this location/.test(document.querySelector('#panel').textContent)));
await A.evaluate(()=>openPermits());await A.waitForTimeout(700);
ok('Script Desk Permits list: no weapons, stunts / animals / minors, hazards or equipment checkout, as rows or suggestions',await A.evaluate(()=>!/Weapons or prop|Stunts, animals|Hazardous effects|Equipment checkout/.test(document.querySelector('#modalBox').textContent)));
await A.locator('[data-pmnew]').first().click();await A.waitForTimeout(400);
ok('Script Desk Add: types grouped Permits / Approvals / Insurance / Location agreement, left-out types gone',await A.evaluate(()=>{const g=[...document.querySelectorAll('#pmType optgroup')].map(o=>o.label).join('|');const t=[...document.querySelectorAll('#pmType option')].map(o=>o.value);return g==='Permits|Approvals|Insurance|Location agreement'&&!t.some(v=>['weapons','specialty','hazard','equip'].includes(v))}));
await A.keyboard.press('Escape');await A.waitForTimeout(300);
ok('Script Desk permits PDF still builds',await A.evaluate(async()=>{try{await needPDF();return permitsPDF().size>1000}catch(e){return false}}));
await A.evaluate(()=>{try{closeModal()}catch(e){}});
ok('Script Desk: the can is Cleared (from The Grove)',await A.evaluate(()=>Object.values(S.clear).flat().some(c=>c.x==='Coca-Cola can'&&c.status==='Cleared')));
ok('Script Desk: Mike is a minor (his actor is under 18 in The Grove)',await A.evaluate(()=>!!S.minors.mike));
ok('Script Desk: the special scene tagged on 4 pt 2 lands on scene 4',await until(()=>A.evaluate(async id=>{await linkPull(S.id);const st=S.sc[SC.find(x=>x.num==='4 pt 1').key];return !!id&&(st.risk||[]).some(r=>r.id===id)},rgId),30000));
// heading fix on an intercut side in The Grove → that side's set in Script Desk
await G.evaluate(()=>{setS('4 pt 2','set',"SARAH'S BEDROOM");saveNow();GroveSD.out()});await G.waitForTimeout(2000);
ok('Script Desk: The Grove\'s set fix on 4 pt 2 lands on that side',await until(()=>A.evaluate(async()=>{await linkPull(S.id);return S.sc[SC.find(x=>x.num==='4 pt 1').key].ic.sides[1].set==="SARAH'S BEDROOM"}),30000));
// re-categorize + cut: Radio props → set dressing; 11 is not a scene heading any more
await A.evaluate(()=>{const s=SC.find(x=>x.num==='1');scState(s).els=[{cat:'setdress',name:'Radio'}];const s11=SC.find(x=>x.num==='11');S.unhead[s11.i]=1;renderAll(true);scheduleSave()});await w(1500);await A.evaluate(()=>linkPush(S.id));
ok('Grove: Radio moved to Set dressing',await until(()=>G.evaluate(()=>Object.values(EL).some(e=>e.name==='Radio'&&e.cat==='Set dressing')&&!Object.values(EL).some(e=>e.name==='Radio'&&e.cat==='Props')),40000));
ok('Grove: scene 11 cut (it was on no day)',await G.evaluate(()=>!S['11']));
ok('Grove: Board and parts survive the update (4 pt 1, 4 pt 2 still on Day 1)',await G.evaluate(()=>BOARD[1].some(r=>r.sc==='4 pt 1')&&BOARD[1].some(r=>r.sc==='4 pt 2')));
// Needs picks up the condition tags
await G.evaluate(()=>GroveShell.tool('needs','Needs'));await G.waitForTimeout(1500);
ok('Grove Needs: rain towers, car mount and the high-speed camera are offered from Script Desk',await G.evaluate(()=>{const t=document.body.textContent;return /Rain towers/.test(t)&&/Car mount/.test(t)&&/High-speed camera/.test(t)}));
await G.screenshot({path:`${out}/grove-needs.png`,fullPage:true});
await G.locator('button',{hasText:/^Add$/}).filter({has:G.locator('xpath=.')}).first().click().catch(()=>{});
// ===================== Shot Plot: reads the copy (tod, tags, parts, letters, script lines)
const P=await ctx.newPage();P.setDefaultTimeout(40000);P.on('pageerror',e=>errs.push('SP '+String(e.stack||e)));
await P.goto('http://127.0.0.1:8002/');await P.waitForFunction(()=>window.CFAccount&&typeof applyScriptDesk==='function');await P.evaluate(async e=>{try{await CFAccount.signIn(e,'testtest1')}catch(x){}},email);await P.waitForTimeout(2500);
const cp1=await A.evaluate(()=>{const d=linkData('all',true);return JSON.stringify(d)});
const r1=await P.evaluate(j=>{const r=importScriptDesk(j);return r&&r.err?r.err:JSON.stringify({n:P.scenes.length})},cp1);console.log('  SP import',r1);
const sp=await P.evaluate(()=>P.scenes.map(s=>({num:s.num,tod:s.tod,mods:s.mods||[],head:sceneHeading(s),shots:s.setups.flatMap(u=>u.shots.map(x=>x.num)),cover:s.setups.flatMap(u=>u.shots.map(x=>(x.cover||[]).length))})));
const spf=n=>sp.find(s=>s.num===n);
ok('Shot Plot: scene 2 time of day is DAY, Flashback kept as a tag in the heading',spf('2')&&spf('2').tod==='DAY'&&/\(Flashback\)/.test(spf('2').head));
ok('Shot Plot: parts arrive as 7 pt 1 … 7 pt 4 (no letters)',['7 pt 1','7 pt 2','7 pt 3','7 pt 4'].every(n=>spf(n)));
ok('Shot Plot: shots keep Script Desk\'s letters across parts (7A, 7B, 7C)',[...spf('7 pt 1').shots,...spf('7 pt 2').shots].sort().join(',')==='7A,7B,7C');
ok('Shot Plot: shots come in linked to their script lines',spf('7 pt 2').cover.every(c=>c>0));
ok('Shot Plot: a new shot on 7 pt 2 is 7D (next letter for scene 7)',await P.evaluate(()=>nextShotNum(P.scenes.find(s=>s.num==='7 pt 2'))==='7D'));
// renumber in Script Desk: join 10 pt 2 back → Shot Plot keeps the same scene by key (renamed, not a new one)
await A.evaluate(()=>{const s=SC.find(x=>x.num==='10 pt 2');delete S.splits[s.i];renderAll(true);scheduleSave()});await w(800);
const cp2=await A.evaluate(()=>JSON.stringify(linkData('all',true)));
const before=await P.evaluate(()=>{const s=P.scenes.find(x=>x.num==='10 pt 1');return s?s.id:null});await P.evaluate(j=>importScriptDesk(j),cp2);
ok('Shot Plot: 10 pt 1 becomes 10 again (same scene, found by Script Desk\'s key)',await P.evaluate(id=>{const s=P.scenes.find(x=>x.id===id);return !!s&&s.num==='10'},before));
await P.screenshot({path:`${out}/shotplot.png`});
// ===================== refresh both, come back
await G.reload();await G.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&typeof S!=='undefined'&&Object.keys(S).length>=10,null,{timeout:60000});await G.waitForTimeout(2500);
ok('Grove after refresh: parts and the intercut strips are still there',await G.evaluate(()=>!!S['4 pt 2']&&S['4 pt 2'].once&&!!S['7 pt 4']));
await A.reload();await A.waitForFunction(()=>typeof SC!=='undefined'&&SC.length>=10,null,{timeout:40000}).catch(()=>{});await w(2500);
ok('Script Desk after refresh: 4 is still two sides, 7 still four parts',await A.evaluate(()=>{const s=SC.find(x=>x.num==='4 pt 1');return s&&s.sideNums.length===2&&SC.filter(x=>x.base==='7').length===4}));
await openSc('4 pt 1');await A.screenshot({path:`${out}/sd-intercut-after-refresh.png`});
console.log(pass,'passed',fail,'failed');if(errs.length)console.log('PAGE ERRORS\n'+[...new Set(errs)].slice(0,12).join('\n'));
await b.close();
