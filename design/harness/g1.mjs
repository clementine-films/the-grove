// G1 · Link Logic (Dec 23): import choices, scenes that don't match, a deleted Light ID, moves, turnaround, letters, the send record.
// The Grove by itself with a made-up plan (the real Shot Plot is in g1-e2e.mjs). STEPS=./g1.mjs node jb.mjs out (W, HH)
export default async (page,ok,shot,errs)=>{
  const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a),PH=(page.viewportSize()||{}).width<700;
  const is=async(n,f,a)=>{const v=await ev(f,a);const c=v===true;ok(n,c);if(!c)console.log('   ',JSON.stringify(v))};
  const go=async p=>{await ev(p=>GroveShell.tool('seq',p),p);await w(1500)};
  const setup=()=>ev(()=>{window.LT=(n,w,role)=>({n,w,role,gel:'',mod:'',int:100,k:3200,mt:'C-stand'});
    window.PUT=()=>{const h=GroveBoard.handle();PLAN.up=Date.now();h.put('sp~plan1',{t:'spsrc',ar:'seq',w:['seq'],d:JSON.parse(JSON.stringify(PLAN))});render()};
    window.SU=id=>PLAN.scenes.flatMap(c=>c.setups).find(s=>s.id===id);window.FX=L=>(SEQ.key[L]?SEQ.key[L].rows:[]).map(r=>(r.fix||[]).map(f=>f.n).join('+')).join('|');
    window.X=n=>Object.values(SEQ.shots).find(x=>String(x.sc)+x.sh===n);window.PID=GroveBoard.handle().id});
  await go('Lighting Plan');await setup();
  await ev(async()=>{for(const d in SEQ.days)SEQ.days[d].rows=SEQ.days[d].rows.filter(r=>r.t!=='SHOT');
    for(const [L,f] of [['A','My Key'],['B','Porch Key'],['C','Yard Key']])SEQ.key[L].rows=[{role:['Key'],fix:[{n:f,q:1}],grip:[],gel:[],dim:'',mount:'',pwr:''}];SEQ.key.C.turn=true;S['14'].sdi='sid14';S['7'].sdi='sid7';
    window.PLAN={id:'plan1',title:'Orchard Hours plot',by:'Dana',scenes:[
      {id:'c6',num:'6',head:'INT. FARMHOUSE – JUNE’S ROOM – NIGHT',setups:[{id:'uA',name:'Light ID A',h:'h',g:null,tn:false,lt:[LT('Baby 1K Fresnel',1000,'Key')],sx:[{id:'a',num:'6A'},{id:'b',num:'6B'},{id:'c',num:'6C'}]}]},
      {id:'c99',num:'99',sid:'sid14',head:'EXT. SOMEWHERE – DAY',setups:[{id:'uB',name:'Light ID B',h:'h',g:null,tn:false,lt:[LT('Joker 800',800,'Key')],sx:[{id:'d',num:'14A'}]},{id:'uC',name:'Light ID C',h:'h',g:null,tn:false,lt:[LT('Litemat 4',200,'Fill')],sx:[]}]},
      {id:'c7',num:'7',head:'INT. SUBWAY CAR – NIGHT',setups:[{id:'uS',name:'Setup 1',h:'h',g:null,tn:false,lt:[LT('Astera Titan',72,'Key')],sx:[{id:'s1',num:'7A',d:'Train',sz:'WS'}]}]},
      {id:'c31',num:'31',head:'INT. ATTIC – DAY',setups:[{id:'uN',name:'Attic',h:'h',g:null,tn:false,lt:[],sx:[]}]}]};
    const h=GroveBoard.handle(),st=Object.assign({},h.doc.settings||{},{sp:[{id:'plan1',title:'Orchard Hours plot',team:false,by:'x',at:Date.now()}]});h.doc.settings=st;await h.update({settings:st});PUT()});await w(900);
  // ---- the list
  const open=async()=>{await page.locator('.sqbar button',{hasText:/Import From Shot Plot|Shot Plot Setups/}).click();await w(400)};const tr=t=>page.locator('.spi-t tbody tr',{hasText:t});
  await open();await shot('g1-import');
  await is('GS2: same number, other scene: unticked, and says which scene it is here',()=>{const r=[...document.querySelectorAll('.spi-t tbody tr')].find(t=>/Sc 7/.test(t.textContent));return !r.querySelector('input').checked&&/Scene 7 Here Is EXT\. ORCHARD – BARN/.test(r.textContent)||r.textContent});
  await is('GS2: a scene that isn’t here: unticked, and says so',()=>{const r=[...document.querySelectorAll('.spi-t tbody tr')].find(t=>/Sc 31/.test(t.textContent));return !r.querySelector('input').checked&&/Scene 31 Isn’t In This Production/.test(r.textContent)||r.textContent});
  await is('GS8: a renumbered scene is matched by its id: ticked',()=>{const r=[...document.querySelectorAll('.spi-t tbody tr')].filter(t=>/Light ID [BC]/.test(t.textContent));return r.length>=2&&r[0].querySelector('input').checked||r.map(x=>x.textContent)});
  for(let i=0;i<2;i++){await tr('Sc 7').locator('input[type=checkbox]').click();await w(150);ok('the mismatched one can be ticked, and unticked '+(i+1),await tr('Sc 7').locator('input[type=checkbox]').isChecked()===(i===0))}
  await is('GS3: Keep, Add Beside or Replace, Keep first',()=>{const s=[...document.querySelectorAll('.spi-keep select')];return s.length===3&&s.every(x=>x.value==='k'&&[...x.options].map(o=>o.textContent).join()==='Keep,Add Beside,Replace')});
  // keys: the choice by arrow keys
  const s1=page.locator('.spi-keep select').nth(1);await s1.selectOption('b');await w(150);await page.locator('.spi-keep select').nth(2).selectOption('r');await w(200);await shot('g1-choices');
  await page.locator('.spi .btn.or').click();await w(1200);
  await is('Keep keeps · Add Beside puts Shot Plot’s under them · Replace replaces',()=>FX('A')==='My Key'&&FX('B')==='Porch Key|Joker 800'&&FX('C')==='Litemat 4'||[FX('A'),FX('B'),FX('C')]);
  await is('no card, and nothing was put on the Shot List',()=>!document.querySelector('.spi-gc')&&!Object.values(SEQ.shots).some(x=>x.sc==='7'));
  await is('Turnaround marked here stays on',()=>SEQ.key.C.turn===true);
  await ev(()=>{SU('uB').lt.push(LT('Tube',40,'Fill'));PUT()});await w(800);
  await is('Add Beside: a change there touches only Shot Plot’s rows',()=>FX('B')==='Porch Key|Joker 800|Tube'||FX('B'));
  await ev(()=>{SEQ.key.B.rows[0].mount='On the rail';SU('uB').lt.pop();PUT()});await w(800);if(await ev(()=>!!document.querySelector('.spi-gc'))){console.log('    card for B after a typed row changed: accepted');await page.locator('.spi-gc .gc-b button',{hasText:'Accept'}).click();await w(500)}
  await is('…and the row typed here keeps what was typed',()=>FX('B')==='Porch Key|Joker 800'&&SEQ.key.B.rows[0].mount==='On the rail'||SEQ.key.B.rows);
  await ev(()=>{SU('uA').lt.push(LT('Tube',40,'Fill'));PUT()});await w(800);
  await is('Kept rows: a later change there waits for an answer',()=>FX('A')==='My Key'&&/Light ID A/.test((document.querySelector('.spi-gc')||{}).textContent||''));
  // ---- turnaround while that card waits (Q4)
  for(const v of [true,false,true]){await ev(v=>{SU('uA').tn=v;PUT()},v);await w(700);await is(`Turnaround ${v?'on':'off'} there: marked here at once, the card still waits`,v=>!!SEQ.key.A.turn===v&&!!document.querySelector('.spi-gc')&&FX('A')==='My Key',v)}
  await ev(()=>{SEQ.key.A.turn=false;render()});await w(500);await ev(()=>{PUT()});await w(600);await is('taken off here: a save there doesn’t put it back',()=>SEQ.key.A.turn===false);
  await page.locator('.spi-gc .gc-b button',{hasText:'Deny'}).click();await w(500);await is('Deny: rows stay, card gone, turnaround as it was',()=>FX('A')==='My Key'&&!document.querySelector('.spi-gc')&&SEQ.key.A.turn===false);
  // ---- moves (Q6)
  await is('6A–6C are linked to theirs',()=>['a','b','c'].every((u,i)=>X('6'+'ABC'[i]).spx===u));
  const move=(id,from,to)=>ev(([id,from,to])=>{const a=SU(from),i=a.sx.findIndex(s=>s.id===id);SU(to).sx.push(a.sx.splice(i,1)[0]);PUT()},[id,from,to]);
  await move('c','uA','uB');await w(800);await is('6C moved to B there: it moves here',()=>X('6C').light==='B'&&!document.querySelector('.spi-gc'));
  await ev(()=>{const d=Object.keys(DAYS)[0];SEQ.days[d]=SEQ.days[d]||{rows:[]};SEQ.days[d].rows.push({t:'SHOT',id:X('6B').id,setup:10,shoot:5});render()});await w(400);
  await move('b','uA','uB');await w(800);await is('6B is in a shooting order: it waits',()=>X('6B').light==='A'&&/6B/.test((document.querySelector('.spi-gc')||{}).textContent||''));await shot('g1-move');
  await ev(()=>{SU('uA').tn=false;PUT()});await w(500);await ev(()=>{SU('uA').tn=true;PUT()});await w(600);await is('Turnaround goes through while the move waits',()=>SEQ.key.A.turn===true&&X('6B').light==='A');
  await page.locator('.spi-gc .gc-b button',{hasText:'Accept'}).first().click();await w(500);await is('Accept: it is on B, nothing left to answer',()=>X('6B').light==='B'&&!document.querySelector('.spi-gc')||[X('6B').light,(document.querySelector('.spi-gc')||{}).textContent]);
  // ---- Shot Plot's own words for a shot are never taken (Q1): only its links and its cameras (g1-e2e)
  await ev(()=>{const s=SU('uB').sx.find(s=>s.id==='c');Object.assign(s,{d:'Other words',sz:'ECU',cs:'Somebody',num:'6Z'});PUT()});await w(800);
  await is('GS11: letter, description, size and cast stay the Shot List’s',()=>{const x=X('6C');return !!x&&x.act!=='Other words'&&!x.type.includes('ECU')});
  // ---- a Light ID deleted here (GS5 / GF35)
  await go('Lighting Plan');{const d=page.locator('tbody',{has:page.locator('[data-cm="light:C"]')}).locator('.lpdel');await d.click();await w(200);await d.click();await w(700)}
  await is('C deleted: it stays deleted',()=>!SEQ.key.C&&GroveSPI.sync()===false&&!SEQ.key.C);await ev(()=>{SU('uC').lt.push(LT('Tube',40,'Fill'));PUT()});await w(800);
  await is('…and after a change to it there',()=>!SEQ.key.C&&Object.values(SEQ.key).filter(k=>k.sp&&k.sp.su==='uC').length===0&&!document.querySelector('.spi-gc'));
  await go('Shot List');await go('Lighting Plan');await is('…and after leaving and coming back',()=>!SEQ.key.C);
  await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&typeof SEQ!=='undefined'&&SEQ.key&&SEQ.key.A,null,{timeout:60000});await w(4000);await setup();await go('Lighting Plan');
  await is('…and after a refresh; nothing waits',()=>!SEQ.key.C&&!Object.values(SEQ.key).some(k=>k.sp&&k.sp.su==='uC')&&!document.querySelector('.spi-gc'));
  await ev(()=>{window.PLAN=JSON.parse(JSON.stringify(GroveBoard.handle().get('sp~plan1').d))});
  // ---- a setup sent or built for a Light ID that has rows here: no card (GS5 / GF36)
  await ev(()=>{SEQ.key.D={nat:false,turn:false,note:'',rows:[{role:['Key'],fix:[{n:'Mine',q:1}],grip:[],gel:[],dim:'',mount:'',pwr:''}]};PLAN.scenes[1].setups.push({id:'uD',name:'Light ID D',h:'h',tn:false,g:{pid:PID,L:'D'},lt:[LT('Joker 400',400,'Key')],sx:[]});PUT()});await w(900);
  await is('built for D: linked, rows kept, no card',()=>FX('D')==='Mine'&&SEQ.key.D.sp&&SEQ.key.D.sp.su==='uD'&&!document.querySelector('.spi-gc')||[FX('D'),SEQ.key.D.sp,(document.querySelector('.spi-gc')||{}).textContent]);
  await ev(()=>{SU('uD').lt.push(LT('Tube',40,'Fill'));PUT()});await w(800);await is('a later change there does ask',()=>/Light ID D/.test((document.querySelector('.spi-gc')||{}).textContent||'')&&FX('D')==='Mine');await page.locator('.spi-gc .gc-b button',{hasText:'Accept'}).click();await w(500);await is('Accept takes it',()=>/Joker 400/.test(FX('D')));
  // a new setup with nothing in it, and one with only an unknown shot
  await ev(()=>{const n=Object.keys(SEQ.key).length;window.N0=n;PLAN.scenes[0].setups.push({id:'uE',name:'Setup 9',h:'h',tn:false,g:null,lt:[],sx:[]});PUT()});await w(800);await is('an empty new setup makes no Light ID',()=>Object.keys(SEQ.key).length===N0);
  // ---- Suggested (Q2)
  await ev(()=>{SU('uE').sx.push({id:'n1',num:'6D',d:'June at the window',sz:'MS',ln:'50mm',rg:'Sticks',mv:'Static'},{id:'n2',num:'6E',d:'Another 6E',sz:'CU'});const y=Object.assign(seqNew(seqId(),'6'),{sh:'E',act:'Mine'});SEQ.shots[y.id]=y;PUT()});await go('Shot List');const cnt=()=>ev(()=>Object.keys(SEQ.shots).length);const n0=await cnt();
  await ev(()=>{SU('uE').sx.push({id:'n0',num:'6F',d:'',sz:'MS',ln:'',rg:'',cs:'',mv:'Static'});PUT()});await w(600);await is('an empty shot nobody wrote or drew in isn’t suggested',()=>GroveSPI.suggested().length===2);
  const g=page.locator('tr.sdq-r[data-sg="6"]');await is('two wait under Scene 6, one to confirm',()=>/Suggested\s*2/.test(document.querySelector('tr.sdq-r[data-sg="6"]').textContent)&&/1 To Confirm/.test(document.querySelector('tr.sdq-r[data-sg="6"]').textContent));
  await g.locator('.sdq-h').click();await w(300);await g.scrollIntoViewIfNeeded();await shot('g1-suggested');const y0=await ev(()=>scrollY);
  await g.locator('button',{hasText:'Different Shot'}).click();await w(400);await is('Different Shot: now it can be added',()=>document.querySelectorAll('tr.sdq-r[data-sg="6"] .sdq-q').length===2&&[...document.querySelectorAll('tr.sdq-r[data-sg="6"] button')].filter(b=>b.textContent==='Add').length===2);
  await g.locator('button',{hasText:'Dismiss'}).last().click();await w(400);await is('Dismiss: one left',()=>document.querySelectorAll('tr.sdq-r[data-sg="6"] .sdq-q').length===1);
  await g.locator('button',{hasText:'Add'}).first().click();await w(600);await is('Add: on the Shot List with its size and camera, linked',()=>{const x=Object.values(SEQ.shots).find(x=>x.spx==='n1');return x&&x.sh==='D'&&x.lens==='50mm'&&x.rig==='Sticks'&&x.type[0]==='Medium'&&x.act==='June at the window'||x});
  ok('the page stayed where it was',Math.abs(await ev(()=>scrollY)-y0)<60);ok('one more shot, no more',await cnt()===n0+1);await is('the group is gone, and stays gone after a save there',()=>{PUT();return !document.querySelector('tr.sdq-r[data-sg="6"]')});
  // ---- letters (GS12)
  await is('letters skip I and O',()=>{const u=new Set('ABCDEFGH'.split(''));return nextShotLetter(u)==='J'&&nextShotLetter('ABCDEFGHJKLMN'.split(''))==='P'&&nextShotLetter('ABCDEFGHJKLMNPQRSTUVWXYZ'.split(''))==='AA'&&nextShotLetter(['A','I','O'])==='B'});
  await is('a shot already lettered I or O stays',()=>{const x=X('6D');x.sh='I';render();const k=x.sh;x.sh='D';return k==='I'});
  await ev(()=>{for(const l of 'FGH'){const y=Object.assign(seqNew(seqId(),'6'),{sh:l,act:'x'});SEQ.shots[y.id]=y}render()});await w(500);await is('the Shot List offers 6J after 6H',()=>seqNextShot('6')==='J');
  // ---- Send names what it leaves out (GS6)
  await page.locator('.sqbar button',{hasText:'Send To Shot Plot'}).click();await w(500);const boxes=page.locator('.gs2p label.sh input');
  await is('nothing left out: nothing said',()=>!document.querySelector('.gs2p .lo'));await page.locator('.gs2p label.sh',{hasText:'6E'}).locator('input').click();await page.locator('.gs2p label.sh',{hasText:'6F'}).locator('input').click();await w(200);
  await is('Left Out 6E, 6F',()=>/Left Out\s*6E, 6F/.test((document.querySelector('.gs2p .lo')||{}).textContent||'')||(document.querySelector('.gs2p .ft')||{}).textContent);await shot('g1-send');await page.keyboard.press('Escape');await w(200);
  // ---- the record Shot Plot reads (GS10, Height, Outside Power)
  await ev(()=>{const h=GroveBoard.handle();const k=Object.keys(CAST)[0],id='pp~c'+String(k).replace(/[^A-Za-z0-9]/g,'_'),r=h.get(id);h.put(id,Object.assign({t:'pp',ar:'people',w:['people']},r||{},{d:Object.assign({},(r||{}).d,{sizes:Object.assign({},((r||{}).d||{}).sizes,{height:'5′7″',shoe:'9'})})}));
    SEQ.pwr=SEQ.pwr||{};SEQ.pwr.px={kind:'ext',name:'Honda 7000',a:'58',v:'120',loc:'',set:''};SEQ.pwr.pq={kind:'house',name:'Kitchen',a:'20'};render()});await w(2500);
  const R=await ev(()=>GroveBoard.handle().get('sps~plan1').d);await is('it is what is saved, and fits one record',()=>{const d=GroveBoard.handle().get('sps~plan1').d;return d.v===2&&JSON.stringify(d).length<700000});
  const one=(n,c,x)=>{ok(n,c);if(!c)console.log('   ',JSON.stringify(x===undefined?null:x).slice(0,400))};
  one('height alone, nothing else from People',Object.values(R.ppl).some(p=>p.h==='5′7″')&&!JSON.stringify(R.ppl).includes('shoe')&&Object.values(R.ppl).every(p=>Object.keys(p).every(k=>['no','h'].includes(k))),R.ppl);
  one('outside power only, amps and volts',R.pwr.some(p=>p.name==='Honda 7000'&&p.a===58&&p.v===120)&&!R.pwr.some(p=>p.name==='Kitchen'),R.pwr);
  one('script text per scene, and scene ids',Object.values(R.sc).some(s=>(s.tx||'').length>40)&&R.sc['14'].sid==='sid14',Object.fromEntries(Object.entries(R.sc).map(([k,v])=>[k,[v.sid,(v.tx||'').length]])));
  one('the days: date and call',Object.values(R.day).some(d=>/^\d{4}-\d\d-\d\d$/.test(d.iso)&&d.call!=null),R.day);
  one('the order and time of a shot in a shooting order',Object.values(R.shots).some(s=>s.on&&s.on[0].o>=1&&s.on[0].t>0&&s.on[0].m>0),Object.values(R.shots).map(s=>s.on));
  one('Light IDs’ turnaround and natural light',R.lid.A&&R.lid.A.tn===1,R.lid);
  await ev(()=>{const x=X('6A');x.ln=[{a:0,b:1}];const h=GroveBoard.handle();const d=Object.keys(DAYS)[0];h.put('os~'+d,{t:'os',ar:'onset',w:['onset'],d:{takes:[{id:'t1',s:x.id,sc:'6',sh:'A',n:1,c:1},{id:'t2',s:x.id,sc:'6',sh:'A',n:2}]}});const l=Object.keys(LOCS)[0];if(l)LOCS[l].geo={lat:42.1,lng:-74.2,tz:'America/New_York'};render()});await page.waitForFunction(()=>{const d=(GroveBoard.handle().get('sps~plan1')||{}).d;return d&&Object.values(d.pl).some(p=>p.lat===42.1)&&(d.shots[X('6A').id].st||{}).tk===2},null,{timeout:15000}).catch(()=>{});
  const R2=await ev(()=>{const d=GroveBoard.handle().get('sps~plan1').d;const T=GroveBoard.handle().all('os').filter(r=>(r.d.takes||[]).some(t=>t.s===X('6A').id)).sort((a,b)=>+b.id.slice(3)-+a.id.slice(3)).slice(0,1).flatMap(r=>(r.d.takes||[]).filter(t=>t.s===X('6A').id));return {s:d.shots[X('6A').id],pl:d.pl,n:T.length,c:T.filter(t=>t.c).length}});one('what’s been shot: takes and circled',R2.s.st&&R2.s.st.s===1&&R2.s.st.tk===R2.n&&(R2.s.st.c||0)===R2.c,R2.s);one('its script lines',R2.s.ln&&R2.s.ln[0].b===1,R2.s);one('the location’s place and time zone',Object.values(R2.pl).some(p=>p.lat===42.1&&p.tz==='America/New_York'),R2.pl);
  // ---- the plan unlinked: every Light ID stays
  await ev(async()=>{const h=GroveBoard.handle();const st=Object.assign({},h.doc.settings,{sp:[]});h.doc.settings=st;await h.update({settings:st});render()});await w(800);await go('Lighting Plan');
  await is('no plan linked: everything stays, no Shot Plot buttons',()=>!!SEQ.key.A&&!!SEQ.key.B&&!/Shot Plot/.test(document.querySelector('.sqbar').textContent));await go('Shot List');await is('Shot List: no Send button',()=>!/Send To Shot Plot/.test(document.querySelector('.sqbar').textContent));
};
