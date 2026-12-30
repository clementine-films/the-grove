// 2.6 light checks + Move To Fix + Call Sheets seen-live (Dec 21). STEPS=./lt26.mjs node jb.mjs out (BLANK=1, W=390 HH=844)
export default async function(page,ok,shot,errs){const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a),K=k=>page.keyboard.press(k);
 const eq=(n,a,b)=>{ok(n,JSON.stringify(a)===JSON.stringify(b));if(JSON.stringify(a)!==JSON.stringify(b))console.log('   got',JSON.stringify(a),'want',JSON.stringify(b))};
 const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1200)};
 const phone=page.viewportSize().width<700;
 if(process.env.BLANK){await ev(async()=>{await GroveHome.newProd?.()});await w(2500);await page.locator('input:visible').first().fill('Blank Light');await page.locator('button:has-text("Create")').first().click();await w(5000);
  await tool('sched','Scene Data');
  const r=await ev(()=>{const E=evaluate(BOARD);return {n:Object.keys(S).length,light:E.res.filter(r=>r.k==='light').length,days:Object.keys(DAYS).length}});
  ok('blank: no scenes, no light rows',r.light===0);
  // a scene by hand on a day with no Calendar date: Not Checked
  const made=await ev(()=>{if(!Object.keys(DAYS).length){DAYS[1]={date:'',call:420,sunset:1020,crew:null};BOARD[1]=freshDay()}S['1']={ie:'EXT',dn:'DUSK',set:'FIELD',syn:'',loc:'',e8:8,cast:[],d:{},els:[],story:''};BOARD[1].splice(2,0,{t:'STRIP',sc:'1'});render();
    const E=evaluate(BOARD);return {iso:DAYS[1].iso||'',r:E.res.filter(r=>r.k==='light').map(r=>r.st+' '+r.reason)}});
  if(!made.iso)eq('blank: no shoot date → Not Checked',made.r[0]&&made.r[0].split(' ')[0],'NS');else ok('blank: dated light row exists',made.r.length===1);
  await tool('sched','Rules & Validation');await shot('blank-rules');ok('blank: Not Checked tag shows',!made.iso?await page.locator('.rg .tag.NS').count()>0:true);
  ok('no errors',!errs.length);if(errs.length)console.log(errs.join('\n').slice(0,1500));return}

 await tool('sched','Schedule');
 // ---------- 2.6 defaults
 const d0=await ev(()=>Object.fromEntries(Object.keys(S).map(k=>[k,GroveSun.real(S[k])])));
 eq('EXT Dusk (Sc 7) and EXT Magic Hour (Sc 9) start as Real light',[d0['7'],d0['9']],[true,true]);
 eq('EXT Day, EXT Dawn, INT start as Any time',[d0['1'],d0['13'],d0['3']],[false,false,false]);
 let E=await ev(()=>{const E=evaluate(BOARD);return E.res.filter(r=>r.k==='light').map(r=>[r.sc,r.st,r.day])});
 eq('Sc 7 and Sc 9 FAIL out of their light',E.map(x=>x[1]),['FAIL','FAIL']);
 // windows: Magic Hour morning and evening; Dusk = civil dusk; Sunrise / Sunset WARN; Dawn and others FAIL
 const W=await ev(()=>{const d=dayOf(BOARD,'9');const iso=DAYS[d].iso;const T=GroveSun.full(iso,GroveSun.placeDay(d));
   const mh=GroveSun.need(T,'MAGIC HOUR'),du=GroveSun.need(T,'DUSK'),dw=GroveSun.need(T,'DAWN'),ev2=GroveSun.need(T,'EVENING');
   const c=(sc,dn,a,b)=>{const keep=[S[sc].dn,S[sc].rl];S[sc].dn=dn;S[sc].rl='real';const r=GroveSun.check(sc,d,a,b);[S[sc].dn,S[sc].rl]=keep;return r&&r.st};
   return {mh:mh.length,mhMorn:mh[0][0]===T.bD&&mh[0][1]===T.gE,mhEve:mh[1][0]===T.gS&&mh[1][1]===T.bS,du:du.length===2&&du[0][0]===T.cD&&du[0][1]===T.rise&&du[1][0]===T.set&&du[1][1]===T.cK,dw:JSON.stringify(dw)===JSON.stringify(du),eve:ev2[0][0]===T.set&&ev2[0][1]===T.nK,
     inMorn:c('9','MAGIC HOUR',T.bD+2,T.gE-2),inEve:c('9','MAGIC HOUR',T.gS+2,T.bS-2),noon:c('9','MAGIC HOUR',720,760),duskOk:c('9','DUSK',T.set+1,T.cK-1),duskLate:c('9','DUSK',T.set+1,T.set+40),
     sunrise:c('9','SUNRISE',720,760),sunset:c('9','SUNSET',600,660),dawn:c('9','DAWN',720,760),day:c('9','DAY',T.set+30,T.set+60),night:c('9','NIGHT',720,760),evening:c('9','EVENING',600,660),cont:c('9','CONTINUOUS',600,660),contOf:c('9',GroveSun.litDn((()=>{S['9'].dn_=S['9'].dn;S['9'].dn='CONTINUOUS';return '9'})()),600,660),back:(S['9'].dn=S['9'].dn_,delete S['9'].dn_,1)}});
 eq('Magic Hour = morning and evening golden hour',[W.mh,W.mhMorn,W.mhEve],[2,true,true]);eq('Dusk and Dawn = civil dawn to sunrise, and sunset to civil dusk (Dec 28); Evening = sunset to nautical dusk',[W.du,W.dw,W.eve],[true,true,true]);
 eq('Magic Hour passes in either golden hour, fails at noon',[W.inMorn,W.inEve,W.noon],['PASS','PASS','FAIL']);
 eq('Dusk passes inside civil dusk, fails past it (no sunset + 30)',[W.duskOk,W.duskLate],['PASS','FAIL']);
 eq('Sunrise and Sunset WARN; Dawn, Day, Night, Evening FAIL; Continuous is checked as the scene it continues (Dec 28)',[W.sunrise,W.sunset,W.dawn,W.day,W.night,W.evening,W.cont===W.contOf],['WARN','WARN','FAIL','FAIL','FAIL','FAIL',true]);
 // ---------- the scene panel: Light select by mouse, Rules tab
 await ev(()=>{jump('9')});await w(900);await page.locator('#pp .shtabs button',{hasText:'Shoot time'}).click();await w(500);
 const sel=page.locator('#pp select').filter({has:page.locator('option',{hasText:'Real light'})}).first();
 ok('scene panel shows Real light for Sc 9',await sel.inputValue()==='Real light');
 await page.locator('#pp .shtabs button',{hasText:'Rules'}).click();await w(500);
 ok('Rules tab lists the light result',/FAIL/.test(await page.locator('#pp .rl').first().textContent())&&/Light: magic hour/.test(await page.locator('#pp').textContent()));await shot('scene-rules');
 for(const t of [1,2]){await page.locator('#pp .shtabs button',{hasText:'Shoot time'}).click();await w(400);const s2=page.locator('#pp select').filter({has:page.locator('option',{hasText:'Real light'})}).first();
  await s2.selectOption('Any time');await w(500);E=await ev(()=>evaluate(BOARD).res.filter(r=>r.k==='light'&&r.sc=='9').length);eq(`Any time turns Sc 9's check off (${t})`,E,0);
  await s2.selectOption('Real light');await w(500);E=await ev(()=>evaluate(BOARD).res.filter(r=>r.k==='light'&&r.sc=='9').length);eq(`Real light turns it back on (${t})`,E,1)}
 // INT scene opted in; Sunrise scene: WARN in its own checks, never a Rules & Validation row
 const R=await ev(()=>{S['3'].rl='real';S['1'].dn='SUNRISE';S['1'].rl='real';render();const E=evaluate(BOARD);return {int:E.res.filter(r=>r.k==='light'&&(r.reason||'').includes('night')).length,
   rv:E.res.filter(r=>r.k==='light'&&/sunrise/.test(r.text)).length,own:(window._LIGHT['1']||[]).map(x=>x.st)}});
 ok('an INT scene switched to Real light is checked',R.int>=1);eq('Sunrise: no Rules & Validation row',R.rv,0);ok('Sunrise: WARN or PASS in its own checks',['WARN','PASS'].includes(R.own[0]));
 await ev(()=>{jump('1')});await w(700);await page.locator('#pp .shtabs button',{hasText:'Rules'}).click();await w(400);
 ok('Sunrise WARN shows in the scene\'s Rules tab as WARN',/WARN|PASS/.test(await page.locator('#pp .rl').first().textContent())&&!/AVOID/.test(await page.locator('#pp').textContent()));
 await ev(()=>{S['3'].rl='any';S['1'].dn='DAY';delete S['1'].rl;render()});
 // ---------- Rules & Validation: the light row, words, Day wraps by DUSK at civil dusk
 const cx=page.locator('#pp button[aria-label="Close"], #pp .x').first();if(await cx.count()&&await cx.isVisible())await cx.click();await w(400);
 await tool('sched','Rules & Validation');
 ok('built-in light row',await page.locator('.rg td.rule',{hasText:'Scenes are shot in their light'}).count()===1);
 ok('its failing cells say FAIL',await page.locator('.rg tr',{hasText:'Scenes are shot in their light'}).locator('.tag.FAIL').count()>=1);
 await page.locator('#bt').selectOption('Day wraps by');await w(300);await page.locator('#b1').selectOption('2');await page.locator('#b2').selectOption('DUSK');await page.locator('#bm').selectOption('0');await page.locator('.builder button',{hasText:'Add'}).click();await w(700);
 const dw=await ev(()=>{const E=evaluate(BOARD);const r=E.res.find(x=>x.rule&&x.rule.type==='Day wraps by');const T=GroveSun.full(DAYS[2].iso,GroveSun.placeDay(2));return {st:r.st,why:r.reason,cK:clock(T.cK),plus30:clock(DAYS[2].sunset+30)}});
 ok('Day wraps by Dusk reads civil dusk',dw.why.includes('civil dusk '+dw.cK)||dw.why.includes('('+dw.cK+')'));console.log('   ',dw.why);
 ok('an Avoid rule that fails reads WARN, not AVOID',dw.st==='PASS'||(await page.locator('.rg .tag',{hasText:'AVOID'}).count())===0);
 await shot('rules');
 // ---------- Sequencer: shots checked, sunrise / sunset on the Day Shooting Order, SH16
 const q=await ev(()=>{const ids=Object.keys(SEQ.shots);const sh=SEQ.shots[ids[0]];S[sh.sc].rl='real';render();const E=evaluate(BOARD);return {sc:sh.sc,id:sh.id,dn:S[sh.sc].dn,n:E.res.filter(r=>r.k==='q-light').length,ql:Object.keys(window._QLIGHT||{}).length}});
 ok('Sequencer checks shot times against the light',q.n>=1&&q.ql>=1);console.log('    shot',q.id,'sc',q.sc,q.dn);
 await tool('seq','Checks');ok('Checks page has the light row',await page.locator('.rg td.rule',{hasText:"Shots are in their scene's light"}).count()===1);await shot('seq-checks');
 await tool('seq','Day Shooting Order');ok('Day Shooting Order shows sunrise and sunset',await page.locator('.sqdh .k',{hasText:'Sunrise'}).count()===1&&await page.locator('.sqdh .k',{hasText:'Sunset'}).count()===1);await shot('dso');
 // SH16: a Schedule time rule carried into the Sequencer, removed there, comes back
 const rid=await ev(sc=>{const id=Math.max(0,...RULES.map(r=>r.id))+1;RULES.push({id,type:'Scene during',subj:String(sc),val:'Night',must:true,why:'',on:true,acc:false});render();return id},q.sc);
 await tool('seq','Checks');const row=page.locator('.rg tr',{hasText:`Sc ${q.sc}'s shots during night`});ok('carried rule shows',await row.count()===1);
 await row.locator('button',{hasText:'Delete'}).click();await w(200);await row.locator('button',{hasText:'Confirm delete'}).click();await w(700);
 ok('removed from the Sequencer',await page.locator('.rg tr',{hasText:`Sc ${q.sc}'s shots during night`}).count()===0);ok('listed under Removed From The Sequencer',await page.locator('.qgone',{hasText:`Sc ${q.sc} during night`}).count()===1);await shot('seq-removed');
 await page.locator('.qgone button',{hasText:'Bring back'}).click();await w(700);ok('Bring back returns it',await page.locator('.rg tr',{hasText:`Sc ${q.sc}'s shots during night`}).count()===1&&await page.locator('.qgone').count()===0);
 await tool('seq','Shot List');await tool('seq','Checks');ok('still there after leaving and coming back',await page.locator('.rg tr',{hasText:`Sc ${q.sc}'s shots during night`}).count()===1);
 await ev(([sc,rid])=>{RULES=RULES.filter(r=>r.id!==rid);delete S[sc].rl;render()},[q.sc,rid]);
 // ---------- SH6 turnaround across a day off
 const g=await ev(()=>{const r1=evaluate(BOARD).res.find(r=>r.k==='crest'&&r.day===2);const c=cal();const i1=DAYS[1].iso,i2=DAYS[2].iso;const nxt=new Date(i1+'T12:00:00');nxt.setDate(nxt.getDate()+1);const off=nxt.toISOString().slice(0,10);
   if(!c.off.includes(off))c.off.push(off);applyCal();const r2=evaluate(BOARD).res.find(r=>r.k==='crest'&&r.day===2);const gap=dayGap(1,2);c.off=c.off.filter(x=>x!==off);applyCal();render();return {a:r1.brief,b:r2.brief,gap,i1,i2:DAYS[2].iso}});
 ok('a day off between shoot days counts toward rest',g.gap===2&&g.a!==g.b);console.log('   ',g.a,'→',g.b);
 // ---------- SH12 no "0 set ups"
 const su=await ev(()=>{const keep={};for(const k in S){keep[k]=S[k].setups;S[k].setups=null}render();const t=document.querySelector('.eod')?document.querySelector('.eod').textContent:'';for(const k in S)S[k].setups=keep[k];render();return t});
 await tool('sched','Schedule');
 const su2=await ev(()=>{const keep={};for(const k in S){keep[k]=S[k].setups;S[k].setups=null}render();/* a day whose scenes have shots in the Sequencer counts those */const has=d=>BOARD[d].some(r=>r.t==='STRIP'&&Object.values(SEQ.shots).some(x=>String(x.sc)===String(r.sc)));const t=[...document.querySelectorAll('#main tr.end[data-d]')].filter(x=>!has(x.dataset.d)).map(x=>x.textContent).join('|')+([...document.querySelectorAll('.eod')].some(x=>/\b0 set ups/.test(x.textContent))?' 0 set ups':'');for(const k in S)S[k].setups=keep[k];render();return t});
 ok('no setups typed → no "set ups" on the end-of-day lines',su2.length>20&&!/set ups/.test(su2));
 // ---------- SH19 MEAL MEAL
 const ml=await ev(()=>{const d=Object.keys(BOARD).find(k=>BOARD[k].some(r=>r.t==='MEAL'));const r=BOARD[d].find(r=>r.t==='MEAL');const was=r.label;r.label='MEAL';render();const t=[...document.querySelectorAll('tr.ban.MEAL')].map(x=>x.querySelector('.bl').textContent).join('|');r.label=was;render();return t});
 ok('a MEAL banner labeled MEAL no longer reads MEAL MEAL',!/MEAL\s*MEAL/.test(ml));
 // ---------- SH17 Visual Effects adds no time
 const vf=await ev(()=>{const sc='1';const a=est(sc).total;P.elem['Visual Effects']=30;S[sc].d['Visual Effects']='CG sky';const b=est(sc);delete P.elem['Visual Effects'];delete S[sc].d['Visual Effects'];return {a,b:b.total,els:b.els}});
 ok('Visual Effects adds no shooting time',vf.a===vf.b&&!vf.els.includes('Visual Effects'));
 // ---------- SH26 safety officer Pick one
 const so=await ev(()=>{const d=1;pickDay(d);render();const s=document.querySelector('select[aria-label^="Safety officer"]');return s?{v:s.value,txt:s.options[s.selectedIndex].textContent}:null});
 ok('safety officer box shows who prints',so&&so.txt!=='Pick one'?true:so&&so.v==='');console.log('   ',JSON.stringify(so));
 // ---------- SH27 cover set picker: trial checks once, not per click
 const cv=await ev(async()=>{const d=Object.keys(BOARD).map(Number).find(k=>BOARD[k].some(r=>r.t==='STRIP'&&/EXT/.test(S[r.sc].ie)));if(!d)return null;pickDay(d);render();coverPick(d);let n=0;const _e=evaluate;evaluate=function(B){n++;return _e(B)};
   const box=()=>document.querySelector('#cvSec .cv-pk input');if(!box()){evaluate=_e;return {none:1}}box().click();await new Promise(r=>setTimeout(r,300));const n1=n;n=0;box().click();await new Promise(r=>setTimeout(r,300));const n2=n;evaluate=_e;coverPick(null);return {n1,n2}});
 console.log('    cover set evaluates per click',JSON.stringify(cv));ok('cover set: a click no longer reruns every candidate',cv&&(cv.none||cv.n2<=6));
 // ---------- SH1 a Board scene with no shots on a sequenced day stays on the call sheet
 const s1=await ev(()=>{const d=Object.keys(SEQ.days).map(Number).find(k=>DAYS[k]&&SEQ.days[k].rows.some(r=>r.t==='SHOT'));if(!d)return null;
   const shot=new Set();for(const k in SEQ.days)for(const r of SEQ.days[k].rows)if(r.t==='SHOT'&&SEQ.shots[r.id])shot.add(String(SEQ.shots[r.id].sc));
   const sc=Object.keys(S).find(k=>!shot.has(k)&&dayOf(BOARD,k)!=d&&dayOf(BOARD,k)!=null);const from=dayOf(BOARD,sc);const i=BOARD[from].findIndex(r=>r.t==='STRIP'&&r.sc==sc);const it=BOARD[from].splice(i,1)[0];
   const wi=BOARD[d].findIndex(r=>r.t==='WRAP');BOARD[d].splice(wi<0?BOARD[d].length:wi,0,it);SEQ.days[d].rows=SEQ.days[d].rows.filter(r=>String(r.scn)!==sc);
   const M=GroveCall.model(d);const has=M.scenes.some(r=>r.sc===sc);const plan=GroveCall.missing?GroveCall.missing(d).map(b=>String(b.sc)):null;
   BOARD[d].splice(BOARD[d].indexOf(it),1);BOARD[from].splice(i,0,it);render();return {d,sc,has,plan}});
 ok('SH1: a scheduled scene with no shots stays on the sequenced day\'s call sheet',s1&&s1.has);console.log('   ',JSON.stringify(s1));
 // ---------- Call Sheets: Today's Calls with no Crew Meet, Crew Meet delete, elements once
 const cs=await ev(()=>{const d=1;const h=GroveBoard.handle();const r=h.get('trv~'+d);const was=r&&r.d?JSON.parse(JSON.stringify(r.d)):null;
   const tv=Object.assign({},was||{},{meet:'',crewCall:390});h.put('trv~'+d,{t:'trv',ar:'call',w:['call'],d:tv});const M=GroveCall.model(d);
   const crew=M.crew.filter(x=>!x.callT&&x.rep==='set').map(x=>x.call);return {cc:M.crewCall,onset:M.onset,crew:[...new Set(crew)]}});
 ok("Today's Calls: crew reporting to set take the typed crew call",cs.cc===390&&cs.crew.length===1&&cs.crew[0]===390);console.log('   ',JSON.stringify(cs));
 const md=await ev(()=>{const d=1;const h=GroveBoard.handle();const ops=GrovePeople.ops().filter(o=>o.type==='Crew Meet');if(!ops.length)return null;const r=h.get('trv~'+d);
   h.put('trv~'+d,{t:'trv',ar:'call',w:['call'],d:Object.assign({},r.d,{meet:ops[0].id,crewCall:360})});return ops[0].id});
 if(md){await tool('call','Travel');await ev(()=>GroveTravel.day&&GroveTravel.day(1));await w(800);const del=page.locator('.jb-ml button',{hasText:/Remove|Delete|✕/}).first();
  if(await del.count()){await del.click();await w(400);const cf=page.locator('button',{hasText:/Confirm|Remove/}).first();if(await cf.count()&&await cf.isVisible())await cf.click()}else await ev(()=>GroveTravel.meetDel('in'));await w(800);
  const after=await ev(()=>{const r=GroveBoard.handle().get('trv~1');return r.d});ok('removing the Crew Meet keeps the crew call',after.meet===''&&after.crewCall===360);await shot('travel-meet-removed')}
 else ok('(no Crew Meet in the sample to remove)',true);
 const el=await ev(()=>{const d=1;const sc=BOARD[d].find(r=>r.t==='STRIP').sc;const s=S[sc];const id=Object.keys(EL).find(k=>EL[k].cat==='Props');if(!id)return null;const x=EL[id];
   s.els=[...new Set([...(s.els||[]),id])];s.d.Props=[s.d.Props,x.name].filter(Boolean).join(', ');render();return {sc,name:x.name}});
 if(el){await tool('call','Days');const html=await ev(async()=>{const ps=await GroveSheets.pages?.(1,'_master');return null});
  const n=await ev(async nm=>{const M=GroveCall.model(1);const div=document.createElement('div');let cnt=0;try{GroveSheets.preview(1,'_master');await new Promise(r=>setTimeout(r,2500));const t=document.querySelector('#shpP')?.innerText||'';cnt=(t.match(new RegExp(nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'))||[]).length;closeModal()}catch(x){cnt=-1}return cnt},el.name);
  ok('an element in the breakdown and the element list prints once on the Master',n===1);console.log('    count',n,el.name)}
 // ---------- refresh keeps rule labels and light checks
 await w(1500);await page.reload();await w(8000);await tool('sched','Rules & Validation');ok('after refresh the light row is there',await page.locator('.rg td.rule',{hasText:'Scenes are shot in their light'}).count()===1);
 ok('no errors',!errs.length);if(errs.length)console.log(errs.join('\n').slice(0,2000))}
