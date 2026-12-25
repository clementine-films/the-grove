// Stage B (3) Shoot Day Logic (Dec 24): the Day Tracker and the take log by real clicks, each twice. CLOCK=12 STEPS=./sdlogic.mjs node jb.mjs out   (W=390 HH=844 phone)
import {device} from './dev2.mjs';
export default async (page,ok0,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);const PH=(page.viewportSize().width<700);
 const ok=(n,c,x)=>{ok0(n,c);if(!c&&x!==undefined)console.log('   ',JSON.stringify(x).slice(0,600))};
 const tool=async(t,p)=>{await ev(([t,p])=>GroveShell.tool(t,p),[t,p]);await w(1300)};const has=s=>page.locator(s).first().isVisible().catch(()=>false);const click=async(s,t)=>{await page.locator(s).first().click({timeout:8000});await w(t||600)};
 const M=()=>ev(()=>{const m=GroveLive.model(4);return {end:m.camEst,cur:m.cur&&m.cur.k,rows:m.rows.map(r=>({k:r.k,n:r.ban?r.label:r.name,st:r.state,s:r.s,f:r.f,tc:r.tc,ban:!!r.ban,roll:!!r.rolling,S:r.st}))}});
 const row=async k=>(await M()).rows.find(r=>r.k===k);const logT=k=>ev(k=>GroveOnset.rec(4).takes.filter(t=>t.s===k).map(t=>({n:t.n,c:!!t.c,t:t.t,len:t.len})),k);
 const more=async n=>{if(PH){const c=page.locator('.lv-pc2 .lv-pn');if(await c.count()&&(await c.textContent()).includes(n)&&!(await page.locator(`.lv-urow:has(b:text-is("${n}"))`).count()))return click('.lv-pf .lv-lnk:has-text("More")');await click(`.lv-urow:has(b:text-is("${n}")) .lv-more`)}else await click(`tr:has(> td .lv-sh:text-is("${n}")) .lv-more`)};
 const item=t=>click(`.lv-menu div:text-matches("^${t}")`,900);
 await tool('live','Today');await page.mouse.click(4,page.viewportSize().height-30);
 // SY35 the day it opens on
 for(let i=0;i<2;i++){await page.selectOption('.lv-day','1');await w(600);await tool('sched','Schedule');await tool('live','Today');ok('SY35 back in the tracker: today '+i,await ev(()=>document.querySelector('.lv-day').value)==='4')}
 await page.selectOption('.lv-day','5');await w(400);await ev(()=>GroveLive.go(1));await w(1200);ok('SY35 a day asked for is the day shown',await ev(()=>document.querySelector('.lv-day').value)==='1');await page.selectOption('.lv-day','4');await w(600);
 let m=await M();const cur=m.cur;ok('a shot is being shot',!!cur&&cur==='smp14B',m.cur);
 // SY38
 ok('SY38 meal due and cast release',/Meal Due\s*1:00 PM/i.test(await page.innerText('#main'))&&await has('.lv-card h3:has-text("Est. Cast Release")'));
 for(let i=0;i<2;i++){const o0=await page.locator('.lv-card:has(h3:has-text("Est. Cast Release")) .lv-nx').count();await click('.lv-card h3:has-text("Est. Cast Release")');const o1=await page.locator('.lv-card:has(h3:has-text("Est. Cast Release")) .lv-nx').count();ok('cast release opens and closes '+i,(o0>0)!==(o1>0),[o0,o1])}
 // SY31 Cancel Roll, twice; the running step goes on
 for(let i=0;i<2;i++){const n0=(await logT(cur)).length;await click('.lv-st:has-text("Lighting")',700);ok('Lighting running '+i,await ev(k=>GroveLive.model(4).rows.find(r=>r.k===k).st.stp.l.f==null,cur));
  await click('.lv-roll',900);ok('Roll stops it '+i,await ev(k=>GroveLive.model(4).rows.find(r=>r.k===k).st.stp.l.f!=null,cur));await click('.lv-unr',900);
  const r=await row(cur);ok('SY31 Cancel Roll: no take, the step goes on '+i,(await logT(cur)).length===n0&&!r.S.roll&&r.S.stp.l.f==null,r.S);await click('.lv-st:has-text("Lighting")',700)}
 // a take: one log; circle
 const n0=(await logT(cur)).length;await click('.lv-roll',1500);await click('.lv-cut',900);let L=await logT(cur);ok('Cut: the take is in Continuity',L.length===n0+1&&L[n0].len>=1&&L[n0].len<8,L);
 const SD=()=>ev(k=>((GroveShell.handle().get('os~4')||{d:{}}).d.takes||[]).filter(t=>t.s===k).map(t=>[t.n,!!t.c,typeof t.sc,typeof t.sh]).sort((a,b)=>a[0]-b[0]),cur);ok('Script Desk finds the take where it reads takes',JSON.stringify(await SD())===JSON.stringify(L.map(t=>[t.n,t.c,'string','string'])),[await SD(),L]);
 const chip=PH?'.lv-ptl button':'.lv-tl button';for(let i=0;i<2;i++){await page.locator(chip).last().click();await w(700);L=await logT(cur);ok('a take chip circles it '+i,L[L.length-1].c===(i===0),L);ok('and Script Desk sees the circle '+i,(await SD()).at(-1)[1]===(i===0),await SD())}await page.locator(chip).last().click();await w(600);
 // SY28, SY52, SY54
 for(let i=0;i<2;i++){const b=await row(cur);const nm=b.n;await more(nm);await item('Not shot');ok('SY54 the box says how many takes '+i,new RegExp('· '+(n0+1)+' Takes').test(await page.innerText('.lv-dlg h3')),await page.innerText('.lv-dlg h3'));await click('.lv-dlg button.or',900);
  ok('SY52 its takes leave Continuity '+i,(await logT(cur)).length===0);
  if(PH)await ev(k=>GroveLive.restore(4,k),cur);else{await click(`tr.lv-gone:has(.lv-sh:text-is("${nm}")) .lv-more`);await item('Bring back')}await w(500);
  const x=await row(cur);ok('SY28 Bring Back: its start, steps and takes '+i,x.st==='cur'&&x.S.s===b.S.s&&JSON.stringify(x.S.stp)===JSON.stringify(b.S.stp)&&(await logT(cur)).length===n0+1,[b.S,x.S])}
 // Undo covers the take and the tracker in one step
 await click('.lv-roll',1300);await click('.lv-cut',900);const t1=(await logT(cur)).length;await ev(()=>undo());await w(900);const t2=(await logT(cur)).length;await ev(()=>redo());await w(900);ok('Undo and Redo of a take',t2===t1-1&&(await logT(cur)).length===t1,[t1,t2]);
 // SY30, SY32
 m=await M();const up=m.rows.filter(r=>r.st==='next'&&!r.ban);const far=up[up.length-1];
 await more(far.n);await item('Start');ok('SY32 asks to finish the one being shot',await has('#gkAsk'),far);await click('#gkAsk button:has-text("Cancel")');ok('Cancel leaves it',(await M()).cur===cur);
 await more(far.n);await item('Start');await click('#gkAsk .gk-ok',1000);m=await M();const cs=m.rows.filter(r=>r.st==='cur'&&!r.ban);ok('SY30 any shot starts, one at a time',cs.length===1&&cs[0].k===far.k&&m.rows.find(r=>r.k===cur).st==='done',cs);
 ok('it sits after what is done',m.rows.findIndex(r=>r.k===far.k)<m.rows.findIndex(r=>r.st==='next'),m.rows.map(r=>r.n+':'+r.st));
 // SY53
 {const a=await ev(k=>{const r=GroveLive.model(4).rows.find(r=>r.k===k);return {f:r.f,s:r.s,v:r.p.v,pt:r.p.pt}},far.k);await click('.lv-st:has-text("Rig change")',700);await click('.lv-roll',1200);await click('.lv-cut',900);const b=(await row(far.k)).f;const saved=(+a.v.b||0)+(+a.v.l||0)+(+a.v.h||0)+(+a.v.r||0);ok('SY53 Roll from Rig Change saves no more than the steps it skipped and the take',a.f-b<=saved+4.5,[a,b,saved])}
 // SY29 merge a rolling shot
 {const st=await row(far.k);await click('.lv-roll',900);await more(far.n);await item('Merge with another shot');const o=page.locator('.lv-menu div[onclick*="merge"]').first();await o.click();await w(1000);const m2=await M();const c=m2.rows.find(r=>r.k===m2.cur);ok('SY29 merged while rolling: still rolling, same start',c&&c.roll&&c.S.s===st.S.s&&/^\d+[A-Z]{2}$/.test(c.n),c&&[c.n,c.S,st.S]);await click('.lv-cut',900);
  const lt=await logT(c.k);ok('the merged shot has its takes in Continuity',lt.length===2&&lt[0].n===1&&lt[1].n===2,lt);
  await more(c.n);ok('no Undo the Merge once it has a take of its own',!(await has('.lv-menu div:has-text("Undo the merge")')));await page.keyboard.press('Escape');await page.mouse.click(4,page.viewportSize().height-30);await w(400);
  // SY51 a finish before the start
  if(!PH){await click('tr.lv-curx button:has-text("Done")',900);const inp=`tr:has(> td .lv-sh:text-is("${c.n}")) input.lv-tin[aria-label="Finish time"]`;for(let i=0;i<2;i++){await page.fill(inp,'6:00 AM');await page.keyboard.press('Tab');await w(700);ok('SY51 a finish before the start is refused '+i,await page.$eval(inp,e=>e.classList.contains('lv-bad')&&e.value==='6:00 AM')&&(await row(c.k)).f>=(await row(c.k)).s)}
   await ev(()=>GroveShell.tool('live','Pace'));await w(1200);ok('Pace has no negative time',!/−\d+ min\s*\nest/.test(await page.innerText('#main')));await tool('live','Today')}else await click('.lv-pbtn button:has-text("Done")',900)}
 await shot('sl1');
 // SY36
 if(!PH){await click('.lv-bar button:has-text("Script")',900);if(await has('.lv-scb select')){const o=await page.$$eval('.lv-scb select option',x=>x.map(y=>y.value));const c0=await page.$eval('.lv-scb select',x=>x.value);const oth=o.find(x=>x!==c0);await page.selectOption('.lv-scb select',oth);await w(700);await ev(()=>render());await w(500);ok('SY36 a scene picked by hand holds',await page.$eval('.lv-scb select',x=>x.value)===oth);
   const st=await page.$eval('.lv-scbody',x=>{x.scrollTop=60;return x.scrollTop});await ev(()=>render());await w(400);ok('SY48 the panel keeps its scroll',await page.$eval('.lv-scbody',x=>x.scrollTop)===st,st);
   const nx=(await M()).rows.find(r=>r.st==='next'&&!r.ban);await more(nx.n);await item('Start');await w(300);const want=await ev(k=>String(GroveLive.model(4).rows.find(r=>r.k===k).sh.sc),nx.k);ok('SY36 follows the shot again when it changes',await page.$eval('.lv-scb select',x=>x.value)===want,want)}await click('.lv-bar button:has-text("Script")',600)}
 // SY34
 for(let i=0;i<2;i++){await ev(()=>{const h=GroveShell.handle();const o=JSON.parse(JSON.stringify(h.get('live~4').d));o.tgt=null;o.req={wrap:1000,by:'x',name:'Leo Marsh',at:Date.now(),st:'wait'};h.put('live~4',{t:'live',ar:'live',w:['live'],d:o});render()});await w(700);await click('.lv-appr button:has-text("Deny")',800);const q=await ev(()=>GroveLive.model(4).o.req);ok('SY34 a denied request is kept with who and when '+i,q&&q.st==='no'&&q.dec&&q.dec.at&&/Later Wrap Denied · 4:40 PM/.test(await page.innerText('#main')),q)}
 // SY48 a deleted shot
 {const x=await ev(()=>{const k=GroveLive.model(4).rows.find(r=>!r.ban&&SEQ.shots[r.k]);const n=k.name,s=SEQ.shots[k.k];delete SEQ.shots[k.k];const r=GroveLive.model(4).rows.find(r=>r.k===k.k);SEQ.shots[k.k]=s;return [n,r.name,(r.sh||{}).act,s.act]});ok('SY48 a shot deleted since still shows its name',x[0]===x[1]&&x[2]===x[3],x)}
 // SY55
 {const b=()=>page.innerText(PH?'.lv-sbar':'.lv-head');const a=await b();await ev(()=>render());await w(300);ok('SY55 the badge stays after a redraw',/ahead|behind|on time/i.test(a)&&/ahead|behind|on time/i.test(await b()),a)}
 // SY37
 {const u=await ev(()=>Object.keys(DAYS).map(Number).find(k=>!GroveLive.has(k)));await page.selectOption('.lv-day',String(u));await w(500);await tool('live','Pace');const v=await ev(()=>[document.querySelector('.lv-day').value,GroveLive.getDay(),GroveLive.has(GroveLive.getDay())]);ok('SY37 Pace opens on the nearest tracked day',+v[0]===v[1]&&v[2],v);await tool('sched','Schedule');await tool('live','Today')}
 // GS39: a company move put on the day after tracking began
 {const mv=min=>ev(min=>{const r=BOARD[4];const z=r.find(x=>x.t==='MOVE');if(z)z.ovr=min;else r.splice(r.length,0,{t:'MOVE',label:'COMPANY MOVE',ovr:min});saveNow();render()},min);
  const S0=(await M()).rows.filter(r=>r.S&&r.S.s!=null).map(r=>[r.k,r.S.s,r.S.f]);const e0=(await M()).end;await mv(90);await w(800);ok('GS39 the change is offered',await has('.lv-chg:has-text("COMPANY MOVE · Added")'),await ev(()=>{const p=GroveLive.pending(4);return p&&p.L}));
  ok('GS39 the tracker has not changed',Math.abs((await M()).end-e0)<2&&await ev(()=>GroveLive.ahead(4).crewEnd-GroveLive.model(4).crewEnd)>80);await shot('sl2');
  await click('.lv-chg button:has-text("Ignore")',800);ok('GS39 Ignore',!(await has('.lv-chg')));await mv(60);await w(2500);ok('GS39 a new change is offered again',await has('.lv-chg'));
  await click('.lv-chg button:has-text("Accept")',900);m=await M();ok('GS39 Accept: the move is on the day',m.rows.some(r=>r.n==='COMPANY MOVE')&&!(await has('.lv-chg'))&&m.end-e0>50,[m.end,e0]);ok('GS39 recorded times never move',JSON.stringify(S0)===JSON.stringify(m.rows.filter(r=>r.S&&r.S.s!=null).map(r=>[r.k,r.S.s,r.S.f]).sort((a,b)=>S0.findIndex(x=>x[0]===a[0])-S0.findIndex(x=>x[0]===b[0]))));
  await ev(()=>undo());await w(900);ok('GS39 Undo the Accept',!(await M()).rows.some(r=>r.n==='COMPANY MOVE')&&await has('.lv-chg'));await click('.lv-chg button:has-text("Accept")',900);ok('GS39 Accept again',(await M()).rows.some(r=>r.n==='COMPANY MOVE'))}
 // GS22: Lit from Shot Plot
 {m=await M();if(!m.cur){await ev(()=>{const r=GroveLive.model(4).rows.filter(r=>r.state==='done'&&!r.ban).pop();GroveLive.undone(4,r.k)});await w(700)}m=await M();const k=m.cur,g0=await ev(k=>(GroveLive.model(4).rows.find(r=>r.k===k).from||[k])[0],k);const pid=await ev(()=>GroveShell.handle().id);const p2=await device(page);await p2.open(pid);
  const lit=async()=>{await p2.mouse.click(5,300);await p2.waitForTimeout(200);await p2.evaluate(k=>{const h=GroveShell.handle();h.release();h.put('sp~t1',{t:'sp',ar:'seq',w:['seq'],d:{id:'t1',title:'Plan',up:Date.now(),by:'',scenes:[{id:'s',num:'14',head:'',setups:[{id:'u',name:'1',h:'',c:'',shots:[],g:null,lt:[],tn:false,sx:[{id:'q',num:'1',g:{id:k}}],lit:{4:Date.now()}}]}]}})},g0);await w(2500)};
  await ev(k=>{const st=GroveLive.model(4).o.st[k].stp;return st&&st.l&&st.l.f==null},k).then(async on=>{if(!on)await click('.lv-st:has-text("Lighting")',900)});await lit();let r=await row(k);ok('GS22 Lit finishes the Lighting step',r.S.stp.l.f!=null&&Math.abs(r.S.stp.l.f-await ev(()=>{const n=new Date();return n.getHours()*60+n.getMinutes()+n.getSeconds()/60}))<.2,r.S);
  const f=r.S.stp.l.f;await w(1200);await click('.lv-st:has-text("Lighting")',900);await w(300);r=await row(k);ok('GS22 a new stretch is not ended by the old Lit',r.S.stp.l.f==null,r.S);await lit();await w(3000);r=await row(k);ok('GS22 Lit again ends it',r.S.stp.l.f>f,r.S);await p2.end()}
 // SY16, SY33
 await tool('seq','Owed');{const o=await page.$$eval('.lv-wrap select',s=>s.length?[...s[0].options].map(x=>x.value):[]);ok('SY33 only today and ahead are offered',o.length&&o.filter(Boolean).every(v=>+v>=4),o);
  const k='smp6C';await ev(()=>{const h=GroveShell.handle();if(!GroveLive.has(5))h.put('live~5',{t:'live',ar:'live',w:['live'],d:{plan:null,rows:null,sh:{},st:{},ban:{'b:CREW CALL & SET UP#1':{s:420}},req:null,tgt:null,tk:{}}})});await w(500);await page.selectOption('tr:has(.lv-sh:text-is("6C")) select','5');await w(900);ok('SY33 a tracked day gets the shot',await ev(k=>GroveLive.model(5).rows.some(r=>r.k===k&&r.owed),k)&&!(await has('tr:has(.lv-sh:text-is("6C"))')))}
 await tool('live','Today');await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&window.GroveBoard&&GroveBoard.tool(),null,{timeout:60000});await w(3500);
 ok('after a refresh the move is still there',(await M()).rows.some(r=>r.n==='COMPANY MOVE'));await shot('sl3');
 ok('no page errors',!errs.filter(e=>!/firestore/i.test(e)).length);if(errs.length)console.log(errs.slice(0,3).join('\n'))}
