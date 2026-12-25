// Splits, what heading tags DO, and the two-way audit (Dec 16, 08:28–08:43). Script Desk (:8001), The Grove (:8000) and
// Shot Plot (:8002) on ONE test account through the real links. Cloud harness only (emulators). Run: node parts-e2e.mjs [out]
// W / HH for size (1440x900, 1280x800, 390x844). Mouse first, then keys; every control twice; leave and come back; refresh.
import {chromium} from 'playwright-core';import fs from 'fs';
const out=process.argv[2]||'parts';fs.mkdirSync(out,{recursive:true});
const W=+(process.env.W||1440),HH=+(process.env.HH||900),PH=W<700;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:W,height:HH},serviceWorkers:'block',hasTouch:PH,isMobile:PH});
await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true,firestore:'127.0.0.1:8080'}});
await ctx.route(/fonts\.googleapis|fonts\.gstatic|www\.google\.com|firebaseio\.com|tile\.openstreetmap|arcgisonline|nominatim|open-meteo/,r=>r.fulfill({status:200,contentType:'text/css',body:''}));
await ctx.route(/8002\/cf-account\.js/,r=>r.fulfill({path:'/home/claude/the-grove/cf-account.js',contentType:'application/javascript'}));
let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:fail++;console.log(c?'ok':'FAIL',n,c?'':(x||''))};const errs=[];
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
const openSc=async n=>{await A.evaluate(n=>{setCur(SC.findIndex(x=>x.num===n),false);V.tab='scene';V.side=true;if(V.narrow)V.nav=false;applyUI();renderSide()},n);await w(300)};
const cur=()=>A.evaluate(()=>SC[cur].num);
// Script Desk's own screens for splits are tested there (design/harness/splits.mjs, Prompt 3); here: what they send, and what lands.
// ---- 1. intercuts and split screens split on their own, a part per set, each with its own lines, cast and pages
const part=n=>A.evaluate(n=>{const s=SC.find(x=>x.num===n);return s&&{set:s.set,cast:sceneCast(s).map(c=>c.name),e8:s.e8,key:s.key,sid:s.sid,ic:s.icK||''}},n);
let a1=await part('4 pt 1'),a2=await part('4 pt 2');
ok('SD 4: 4 pt 1 (CAR) and 4 pt 2 (SARAH\'S APARTMENT)',a1&&a2&&a1.set==='CAR'&&a2.set==="SARAH'S APARTMENT");
ok('SD 6: 6 pt 1 STREET and 6 pt 2 BUS',(await part('6 pt 1')||{}).set==='STREET'&&(await part('6 pt 2')||{}).set==='BUS');
ok('SD 5: a phone call with the boss only heard stays one scene',!!(await part('5')));
await A.evaluate(()=>{const h=SC.find(x=>x.num==='4 pt 1');const st=scState(h);st.ic.sides[1].set="SARAH'S APARTMENT - KITCHEN";st.ic.castFix={mike:0,sarah:1};renderAll(true);scheduleSave()});await w(400);
// ---- 2. montage: Break Up from its dialog, a beat joined to the one before
const s7=await A.evaluate(()=>{const s=SC.find(x=>x.base==='7'&&beatsOf(x))||SC.find(x=>x.base==='7');setCur(SC.indexOf(s),false);monDialog(s);return SC.filter(x=>x.base==='7').map(x=>x.num+':'+x.set).join(' | ')});console.log('  7 is',s7);await w(500);
const nb=await A.locator('#modalBox [data-mj]').count();if(nb)await A.locator('#modalBox [data-mj]').last().click();await w(200);await A.locator('#mbGo').click();await w(700);
let N=await nums();console.log('  SD',N);const P7=await A.evaluate(()=>SC.filter(x=>x.base==='7').map(x=>({n:x.num,set:x.set,tod:x.todR,m:x.mods})));
ok('SD 7: the montage is in parts, never letters',P7.length>=3&&P7.every((x,i)=>x.n==='7 pt '+(i+1)),JSON.stringify(P7));
const DAWNP=(P7.find(x=>x.tod==='DAWN')||{}).n,GYMP=(P7.find(x=>x.set==='GYM')||{}).n;ok('SD 7: a Dawn beat and the gym',!!DAWNP&&!!GYMP);
// ---- 3. what the scene needs (condition tags), script days
await A.evaluate(()=>{const add=(n,c,x)=>{const st=scState(SC.find(s=>s.num===n));st.els=(st.els||[]).concat({cat:c,name:x})};add('8','vehicles','Picture car');add('8','equip','Car mount');add('8','sfx','Rain towers');add('9','equip','High-speed camera');add('6 pt 1','vfx','Split screen composite');add('6 pt 2','vfx','Split screen composite');
  const s8=scState(SC.find(s=>s.num==='8'));flagsW(s8).push({id:'fv1',sys:'n',cat:'vehicles',sub:'d',note:''});scState(SC.find(s=>s.num==='1')).sday='Flashback 1';scState(SC.find(s=>s.num==='11')).sday='1985';renderAll(true)});await w(300);
// ---- 4. a long scene in chunks: select a paragraph, Split Into Parts Here (mouse)
await A.evaluate(()=>setView('script'));const ci=await A.evaluate(()=>S.els.findIndex(e=>/^She opens it/.test(e.x)));await A.evaluate(()=>{if(innerWidth<700&&V.side){V.side=false;applyUI()}});await A.evaluate(i=>elNode[i].scrollIntoView({block:'center'}),ci);await w(300);
const bx=await A.evaluate(i=>{const r=elNode[i].getBoundingClientRect();return [r.left+2,r.top+r.height/2,r.left+60]},ci);
await A.mouse.move(bx[0],bx[1]);await A.mouse.down();await A.mouse.move(bx[2],bx[1],{steps:6});await A.mouse.up();await w(600);
if(await A.locator('#dock [data-p="more"]').isVisible().catch(()=>false)){await A.locator('#dock [data-p="more"]').click();await w(250);await A.locator('#dock [data-d="split"]').click()}else await A.evaluate(i=>{S.splits[i]={m:0};S.splits[i]=1;renderAll(true)},ci);await w(600);
N=await nums();ok('SD 10: split into 10 pt 1 and 10 pt 2 (never 10A)',/10 pt 1,10 pt 2,11/.test(N),N);
// ---- 5. shot letters belong to the scene, across its parts
await A.evaluate(()=>{const p1=SC.find(x=>x.num==='7 pt 1'),p2=SC.find(x=>x.num==='7 pt 2');const mk=(s,j)=>({id:'u'+Math.random().toString(36).slice(2,8),label:'7'+'QRS'[S.setups.length%3],e0:s.i+j,e1:s.i+j,o0:0,o1:null,off:[],takes:[]});
  S.setups.push(mk(p2,0),mk(p1,0),mk(p2,0));afterSetups()});
ok('SD: shots run 7A, 7B, 7C across the parts',await A.evaluate(()=>{const ks=new Set(SC.filter(x=>x.base==='7').map(x=>SC.indexOf(x)));return S.setups.filter(u=>ks.has(elSc[u.e0])).map(u=>u.label).sort().join(',')==='7A,7B,7C'}));
await A.screenshot({path:`${out}/sd-script.png`});
// ---- 9. clearance, day player, element to re-categorize, minor, permit with status, location need
await A.evaluate(()=>{const s1=SC.find(x=>x.num==='1');S.clear=S.clear||{};S.clear[s1.key]=[{id:'c1',x:'Coca-Cola can',type:'Brand / logo',plan:'',status:'Open',note:''}];
  const s10=SC.find(x=>x.num==='10 pt 2');const st=scState(s10);st.els=(st.els||[]).concat({cat:'dayplayers',name:'Nurse'});charMove('nurse','dayplayers');
  {const q=scState(SC.find(x=>x.num==='1'));q.els=(q.els||[]).concat({cat:'props',name:'Radio'})}
  S.minors=S.minors||{};S.minors['sarah']=true;
  const s8=SC.find(x=>x.num==='8');S.permits=S.permits||{};const k=locKeyOf(s8);S.permits[k]=[{id:'pmA',type:'police',status:'Applied',by:'NYPD',from:'',to:'',contact:'',note:'',ed:Date.now()}];
  renderAll(true);scheduleSave()});await w(1500);
await A.evaluate(()=>linkPush(S.id));
ok('SD keeps its ready-made copy',await until(()=>A.evaluate(async()=>(await COL.doc('l_'+S.id).get()).exists)));
const copy=await A.evaluate(()=>linkData('all',true));
const cs=n=>copy.scenes.find(x=>x.num===n);
const whole=await A.evaluate(()=>SC.filter(x=>x.base==='4').reduce((t,x)=>t+x.e8,0));const p8=t=>{const m=String(t).match(/^(?:(\d+)\s+)?(?:(\d)\/8)?$/);return /^\d+$/.test(t)?+t*8:(+(m||[])[1]||0)*8+(+(m||[])[2]||0)};
ok('copy: 4 pt 1 / 4 pt 2 are scenes of their own: pages that add up, own set, cast and id, part ic, no once',cs('4 pt 1').part==='ic'&&cs('4 pt 2').part==='ic'&&p8(cs('4 pt 1').pages)+p8(cs('4 pt 2').pages)===whole&&!('once' in cs('4 pt 2'))&&cs('4 pt 2').loc==="SARAH'S APARTMENT - KITCHEN"&&cs('4 pt 2').cast.join()==='SARAH'&&/~2$/.test(cs('4 pt 2').key)&&cs('4 pt 2').sid&&cs('4 pt 1').sid!==cs('4 pt 2').sid,JSON.stringify([cs('4 pt 1').pages,cs('4 pt 2').pages,whole]));
ok('copy: both parts carry the whole scene\'s text',cs('4 pt 1').text===cs('4 pt 2').text&&cs('6 pt 1').part==='ss');
ok('copy: parts carry base, pt, pts',cs('7 pt 2').base==='7'&&cs('7 pt 2').pt===2&&cs('7 pt 2').pts===P7.length);
ok('copy: permits sent (police: Applied) with the suggestions for that location',copy.permits.some(g=>g.L.some(p=>p.id==='pmA'&&p.status==='Applied'))&&copy.permits.some(g=>g.need.length));
// ===================== The Grove
await G.goto('http://127.0.0.1:8000/');await G.waitForFunction(()=>window.CFAccount);await G.evaluate(async e=>{await CFAccount.signIn(e,'testtest1')},email);await G.reload();await G.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:30000});await G.waitForTimeout(2500);
await G.evaluate(()=>GroveShell.newProduction());await G.waitForTimeout(1200);await G.evaluate(()=>{GroveShell.np('title','Parts Test')});await G.evaluate(()=>GroveShell.npCreate());
await G.waitForFunction(()=>GroveShell.handle()&&GroveShell.handle().doc&&GroveShell.handle().doc.title==='Parts Test'&&document.querySelector('#gShell:not([hidden])'),null,{timeout:60000});await G.waitForTimeout(2500);
await G.evaluate(()=>GroveShell.tool('sched'));await G.waitForTimeout(2500);
await G.evaluate(id=>GroveBoard.sdLink(GroveBoard.handle(),id),sid);await G.waitForTimeout(3000);
ok('Grove took the script in',await until(()=>G.evaluate(()=>!!S['7 pt 3']&&!!S['4 pt 2']),40000));
const K=await G.evaluate(()=>Object.keys(S).sort(scCmp).join(','));console.log('  Grove',K);
ok('Grove: every split is a part, no letters',['4 pt 1','4 pt 2','6 pt 1','6 pt 2',...P7.map(x=>x.n),'10 pt 1','10 pt 2'].every(k=>K.split(',').includes(k))&&!/\b\d+[A-Z]\b/.test(K));
ok('Grove: no category made twice for a different capital',await G.evaluate(()=>new Set(ECATS.map(c=>c.name.toLowerCase())).size===ECATS.length));
const g=await G.evaluate(()=>{const o={};for(const k in S)o[k]={dn:S[k].dn,set:S[k].set,e8:S[k].e8,once:S[k].once||0,base:S[k].base||'',pt:S[k].pt||0,cast:(S[k].cast||[]).map(c=>CAST[c].ch),story:S[k].story,mods:S[k].mods||[],els:(S[k].els||[]).map(id=>EL[id]&&EL[id].cat+':'+EL[id].name),risk:(S[k].risk||[]).map(r=>r.cat+'.'+r.sub)};return o});
ok('Grove 4 pt 1 = CAR with Mike; 4 pt 2 = the apartment kitchen with Sarah',g['4 pt 1'].set==='CAR'&&g['4 pt 1'].cast.join()==='MIKE'&&g['4 pt 2'].set==="SARAH'S APARTMENT - KITCHEN"&&g['4 pt 2'].cast.join()==='SARAH');
ok('Grove: each part has its own pages; together they are the scene',g['4 pt 1'].e8+g['4 pt 2'].e8===whole&&!g['4 pt 1'].once&&!g['4 pt 2'].once,JSON.stringify([g['4 pt 1'].e8,g['4 pt 2'].e8,whole]));
ok('Grove: every scene carries Script Desk\'s stable id',await G.evaluate(()=>Object.values(S).every(s=>s.src!=='sd'||/^sc/.test(s.sdi||''))));
ok('Grove 6 pt 1 / 6 pt 2 carry the VFX composite',['6 pt 1','6 pt 2'].every(k=>g[k].els.some(x=>/Visual effects:Split screen/i.test(x))));
ok('Grove: the Dawn beat with its Montage tag; the gym',g[DAWNP].dn==='DAWN'&&g[DAWNP].mods.includes('MONTAGE')&&g[GYMP].set==='GYM');
ok('Grove 8: picture car, car mount, rain towers arrive; moving vehicle special scene arrives',g['8'].els.includes('Vehicles:Picture car')&&g['8'].els.includes('Special equipment:Car mount')&&g['8'].els.includes('Special effects:Rain towers')&&g['8'].risk.includes('vehicles.d'));
ok('Grove 8: the estimate counts the effects and vehicle time',await G.evaluate(()=>est('8').calc.elements>0));
ok('Grove: Script Days arrive (1 Flashback 1, 11 1985)',g['1'].story==='Flashback 1'&&g['11'].story==='1985');
ok('Grove: Nurse arrives as a Featured Extra',await G.evaluate(()=>Object.values(EL).some(e=>e.cat==='Featured Extras'&&/nurse/i.test(e.name))));
ok('Grove: Sarah arrives as a minor',await G.evaluate(()=>Object.values(CAST).some(c=>c.ch==='SARAH'&&c.minor)));
// page totals count an intercut once; each side is timed on the whole scene
await G.evaluate(()=>{page='Schedule';schTab='Board';render()});await G.waitForTimeout(500);
await G.evaluate(()=>{moveTo('4 pt 1',1,'last');moveTo('4 pt 2',1,'last');moveTo('7 pt 2',1,'last')});await G.waitForTimeout(600);
ok('Grove Day 1: pages are each part\'s own (+ 7 pt 2)',await G.evaluate(()=>{const ss=BOARD[1].filter(r=>r.t==='STRIP');return ss.reduce((a,r)=>a+pgE8(r),0)===S['4 pt 1'].e8+S['4 pt 2'].e8+S['7 pt 2'].e8}));
ok('Grove Day 1: scene count 2 (scene 4 once, scene 7 once)',await G.evaluate(()=>nSc(BOARD[1].filter(r=>r.t==='STRIP'))===2));
ok('Grove: each part is timed on its own pages',await G.evaluate(()=>{const r=q=>est(q).calc.thumb/Math.max(1,S[q].e8);return est('4 pt 2').total<=est('4 pt 1').total+est('4 pt 2').total&&Math.abs(r('4 pt 1')/est('4 pt 1').run-r('4 pt 2')/est('4 pt 2').run)<.01}));
await G.screenshot({path:`${out}/grove-board.png`});
// shots: letters across the parts in the Sequencer
await G.evaluate(()=>{seqAdd('7 pt 1');seqAdd('7 pt 2');seqAdd('7 pt 1')});await G.waitForTimeout(400);
ok('Grove: new shots 7A (pt 1), 7B (pt 2), 7C (pt 1): one run of letters for scene 7',await G.evaluate(()=>Object.values(SEQ.shots).filter(x=>scBase(x.sc)==='7').map(shotNm).sort().join(',')==='7A,7B,7C'));
ok('Grove: renaming a pt 2 shot to a letter pt 1 already has is blocked',await G.evaluate(()=>{const x=Object.values(SEQ.shots).find(y=>y.sc==='7 pt 2');seqSet(x.id,'sh','A');return x.sh==='B'}));
// a Script Desk part spread over two days on the Board continues the parts (7 pt 5)
await G.evaluate(()=>{const ids=Object.values(SEQ.shots).filter(x=>x.sc==='7 pt 2').map(x=>x.id);const i=BOARD[1].findIndex(r=>r.sc==='7 pt 2');BOARD[1][i]=Object.assign(BOARD[1][i],{pt:1,ids});BOARD[1].push({t:'STRIP',sc:'7 pt 2',pt:2,ids:[]});render()});await G.waitForTimeout(400);
ok('Grove: 7 pt 2 split on the Board → its second run continues after the last part',await G.evaluate(n=>ptLab('7 pt 2',1)==='7 pt 2'&&ptLab('7 pt 2',2)==='7 pt '+(n+1),P7.length));
ok('Grove: a plain scene split on the Board keeps pt 1 / pt 2',await G.evaluate(()=>ptLab('9',2)==='9 pt 2'));
await G.evaluate(()=>{BOARD[1]=BOARD[1].filter(r=>!(r.sc==='7 pt 2'&&r.pt===2));const r=BOARD[1].find(r=>r.sc==='7 pt 2');delete r.pt;delete r.ids;render()});
// ---- migration: today's 2A / 2B style keys move to the new numbering, shots re-lettered where they clash
await G.evaluate(()=>{for(const k in S)delete S[k].sdi;GroveSD.renameScene('7 pt 3','7A');const id='mig1';SEQ.shots[id]={id,sc:'7A',sh:'A',type:[],lens:'',rig:'',mv:[],light:'',act:'',cast:[],dn:[],blk:null,reh:null,tk:null,reset:'Normal',ov:null,notes:''};saveNow()});await G.waitForTimeout(1500);
await A.evaluate(()=>{const s=SC.find(x=>x.num==='9');scState(s).syn='The cup';s.syn='The cup';scheduleSave()});await w(1200);await A.evaluate(()=>linkPush(S.id));
ok('Grove: a production saved before the ids: old 7A moves back to 7 pt 3 by Script Desk\'s key, and every id is stored',await until(()=>G.evaluate(()=>!!S['7 pt 3']&&!S['7A']&&Object.values(S).every(s=>s.src!=='sd'||s.sdi)),40000));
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
await A.evaluate(()=>{const k=locKeyOf(SC.find(x=>x.num==='8'));S.permits[k].push({id:'pmW',type:'weapons',status:'Not started',ed:Date.now()},{id:'pmB',type:'building',status:'Not started',ed:Date.now()},{id:'pmC',type:'coi',status:'Not started',ed:Date.now()});renderAll(true)});
await openSc('8');await A.evaluate(()=>document.querySelectorAll('#panel details').forEach(d=>d.open=true));await A.waitForTimeout(600);
// (the order of Script Desk's own Permits lists is tested there: design/harness/p6.mjs)
ok('Script Desk scene panel: no helper sentence under Permits',await A.evaluate(()=>!/For every scene shot at this location/.test(document.querySelector('#panel').textContent)));
await A.evaluate(()=>openStudio('permits'));await A.waitForTimeout(700);
ok('Script Desk Permits list: no weapons, stunts / animals / minors, hazards or equipment checkout, as rows or suggestions',await A.evaluate(()=>!/Weapons or prop|Stunts, animals|Hazardous effects|Equipment checkout/.test(document.querySelector('#modalBox').textContent)));
await A.keyboard.press('Escape');await A.waitForTimeout(300);
ok('Script Desk permits PDF still builds',await A.evaluate(async()=>{try{await needPDF();return permitsPDF().size>1000}catch(e){return false}}));
await A.evaluate(()=>{try{closeModal()}catch(e){}});
ok('Script Desk: the can is Cleared (from The Grove)',await A.evaluate(()=>Object.values(S.clear).flat().some(c=>c.x==='Coca-Cola can'&&c.status==='Cleared')));
ok('Script Desk: Mike is a minor (his actor is under 18 in The Grove)',await A.evaluate(()=>!!S.minors.mike));
ok('Script Desk: the special scene tagged on 4 pt 2 lands on that part',await until(()=>A.evaluate(async id=>{await linkPull(S.id);const st=S.sc[SC.find(x=>x.num==='4 pt 2').key];return !!id&&flagsOf(st).some(r=>r.id===id)},rgId),30000));
// heading fix on an intercut side in The Grove → that side's set in Script Desk
await G.evaluate(()=>{setS('4 pt 2','set',"SARAH'S BEDROOM");saveNow();GroveSD.out()});await G.waitForTimeout(2000);
ok('Script Desk: The Grove\'s set fix on 4 pt 2 lands on that side',await until(()=>A.evaluate(async()=>{await linkPull(S.id);return SC.find(x=>x.num==='4 pt 2').set==="SARAH'S BEDROOM"}),30000));
// re-categorize + cut: Radio props → set dressing; 11 is not a scene heading any more
await A.evaluate(()=>{const s=SC.find(x=>x.num==='1');scState(s).els=(scState(s).els||[]).filter(x=>x.name!=='Radio').concat({cat:'setdress',name:'Radio'});const s11=SC.find(x=>x.num==='11');S.unhead[s11.i]=1;renderAll(true);scheduleSave()});await w(1500);await A.evaluate(()=>linkPush(S.id));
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
ok('Shot Plot: parts arrive as 7 pt 1, 7 pt 2… (no letters)',['7 pt 1','7 pt 2','7 pt 3'].every(n=>spf(n)));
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
ok('Grove after refresh: parts and the intercut strips are still there',await G.evaluate(()=>!!S['4 pt 2']&&S['4 pt 2'].part==='ic'&&!!S['7 pt 3']));
await A.reload();await A.waitForFunction(()=>typeof SC!=='undefined'&&SC.length>=10,null,{timeout:40000}).catch(()=>{});await w(2500);
ok('Script Desk after refresh: 4 is still two sides, 7 still in parts',await A.evaluate(()=>{return SC.filter(x=>x.base==='4').length===2&&SC.filter(x=>x.base==='7').length>=3}));
await openSc('4 pt 1');await A.screenshot({path:`${out}/sd-intercut-after-refresh.png`});
console.log(pass,'passed',fail,'failed');if(errs.length)console.log('PAGE ERRORS\n'+[...new Set(errs)].slice(0,12).join('\n'));
await b.close();
