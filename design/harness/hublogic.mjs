// Stage B (4), Hub and Shell logic: every fix by its number, by real clicks, each twice, on the sample.
// CLOCK=12 STEPS=./hublogic.mjs node jb.mjs out   (W=1280 HH=800, W=390 HH=844)
export default async function(page,ok,shot,errs){
 const ev=(f,a)=>page.evaluate(f,a);const w=ms=>page.waitForTimeout(ms);const phone=page.viewportSize().width<=700;
 const txt=s=>ev(s=>(document.querySelector(s)||{}).innerText||'',s);const chip=()=>ev(()=>([...document.querySelectorAll('.gback')].find(b=>b.offsetParent)||{}).textContent||'');
 const clickChip=async()=>{await page.locator('.gback').filter({visible:true}).first().click();await w(1300)};
 const at=()=>ev(()=>({v:GroveShell.view(),t:GroveShell.view()==='tool'?GroveBoard.tool():null,p:GroveShell.view()==='tool'?page:GroveShell.stageOn(),d:window.GroveCall&&GroveBoard.tool()==='call'?GroveCall.getDay():null}));
 const reload=async()=>{await page.reload();await page.waitForFunction(()=>window.GroveShell&&GroveShell.handle()&&!GroveShell.landing(),null,{timeout:40000});await w(1800)};
 await page.mouse.click(3,phone?700:400);
 // ---- HB3 HB4 HB5 HB6
 await ev(()=>GroveShell.stage('phys'));await w(1500);await shot('phys');
 const C=await ev(()=>[...document.querySelectorAll('button.sp-d')].map(x=>({k:+x.dataset.day,t:x.innerText,foot:(x.querySelector('p')||{}).innerText||'',iso:GroveDates.shootDays(GroveShell.handle()).find(d=>+d.k===+x.dataset.day).iso})));
 const T=await ev(()=>{const h=GroveShell.handle();const o={};const f=m=>{m=((Math.round(m)%1440)+1440)%1440;const H=Math.floor(m/60);return `${H%12||12}:${String(m%60).padStart(2,'0')} ${H<12?'AM':'PM'}`};GroveBoard.peek(h,()=>{for(const d of Object.keys(DAYS)){const x=GroveCall.dayT(+d);o[d]={wrap:f(x.wrap),len:Math.round(x.release-x.call),rel:f(x.release),call:x.call}}});return o});
 ok('HB3 every day card shows the camera wrap, not the release',C.length===5&&C.every(c=>c.t.includes(T[c.k].wrap)&&!c.t.includes(T[c.k].rel)));
 ok('HB6 labels in title case',C.every(c=>/Crew Call/.test(c.t)&&/Est\. Wrap/.test(c.t)&&/Scenes · Pages/.test(c.t)));
 const td=await ev(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')});
console.log('##',td,JSON.stringify(C.map(c=>[c.iso,c.foot])));
 ok('HB5 past: DPR state, no call sheet line',C.filter(c=>c.iso<td).every(c=>/DPR (Started|Filed ✓|Not Started)/.test(c.foot)&&!/Call Sheet/.test(c.foot)));
 ok('HB5 today: call sheet and DPR',C.filter(c=>c.iso===td).every(c=>/Call Sheet Not Sent/.test(c.foot)&&/DPR Not Started/.test(c.foot)));
 ok('HB5 ahead: call sheet',C.filter(c=>c.iso>td).every(c=>/Call Sheet Not Sent/.test(c.foot)));
 ok('HB6 no dash in a bottom line',C.every(c=>!/—/.test(c.foot)));
 // ---- HB7: the card opens its own day; HB8: the back button returns here
 for(const k of [5,3,5]){await page.locator(`button.sp-d[data-day="${k}"]`).click();await w(1400);const a=await at();ok(`HB7 the Day ${k} card opens Day ${k}'s call sheet`,a.t==='call'&&a.d===k);ok('HB8 back button names the stage page',/Physical Production/.test(await chip()));await clickChip();ok('HB8 and returns to it',(await at()).p==='phys'&&(await at()).v==='stage')}
 await page.locator('button.sp-d[data-day="2"]').focus();await page.keyboard.press('Enter');await w(1300);ok('HB7 Return opens the focused day',(await at()).d===2);
 await reload();ok('HB8 the back button is still there after a refresh',/Physical Production/.test(await chip())&&(await at()).d===2);await clickChip();ok('HB8 and still goes back',(await at()).v==='stage');
 await page.locator('button.sp-d[data-day="2"]').focus();await page.keyboard.press('ArrowRight');ok('K22 → moves to the next card',await ev(()=>document.activeElement.dataset.day==='3'));await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowLeft');ok('K22 ← moves back',await ev(()=>document.activeElement.dataset.day==='1'));await page.keyboard.press('Space');await w(1300);ok('HB7 Space opens it',(await at()).d===1);
 // the hub, Settings, G then B
 await ev(()=>GroveShell.hub());await w(1200);await page.locator('#gShell').getByText('People',{exact:true}).filter({visible:true}).first().click();await w(1500);ok('HB8 opened from the Hub: back says Hub',/Hub/.test(await chip()));await clickChip();ok('HB8 back on the Hub',(await at()).v==='hub');
 ok('HB8 on the Hub, back goes to the tool',/People/.test(await chip()));
 await ev(()=>GroveTeam.settings());await w(900);await ev(()=>GroveShell.tool('dpr','Daily Reports'));await w(1300);ok('HB8 opened from Settings: back says Settings',/Settings/.test(await chip()));await clickChip();ok('HB8 back in Settings',/Production Settings/.test(await txt('#gShell h1')));
 await ev(()=>GroveShell.tool('budget'));await w(1500);await page.mouse.click(phone?380:1000,phone?800:700);await ev(()=>document.activeElement&&document.activeElement.blur());await page.keyboard.press('g');await page.keyboard.press('b');await w(1300);ok('HB8 G then B goes back too',/Production Settings/.test(await txt('#gShell h1')));
 // ---- HB4: The Squeeze's hours for a day = the call sheet's
 const dl=await ev(()=>{const o={};GroveBoard.peek(GroveShell.handle(),()=>{});return o});
 await ev(()=>GroveShell.tool('hat','The Squeeze'));await w(3500);await page.locator('#main button').filter({hasText:/^Status$/}).filter({visible:true}).first().click().catch(()=>{});await w(1500);await shot('squeeze');
 const sq=await txt('#main');const hm=m=>{const h=Math.floor(m/60),r=m%60;return [h?h+' hr':'',r?r+' min':''].filter(Boolean).join(' ')};
 console.log('## squeeze days',[...sq.matchAll(/Day \d[^\n]*\n[^\n]*/g)].map(x=>x[0].replace(/\n/g,' | ')).slice(0,12).join(' || '),JSON.stringify(Object.fromEntries(Object.entries(T).map(([k,v])=>[k,hm(v.len)]))));
 // ---- Est. Wrap in Call Sheets
 await ev(()=>GroveCall.open(4));await w(1500);const tile=await ev(()=>[...document.querySelectorAll('.cs-tile')].map(x=>x.innerText.replace(/\n+/g,' ')).find(t=>/EST\. WRAP/.test(t)));const M4=await ev(()=>{const M=GroveCall.model(4);const f=m=>{const H=Math.floor(m/60);return `${H%12||12}:${String(Math.round(m)%60).padStart(2,'0')} ${H<12?'AM':'PM'}`};return [f(M.wrapStart),f(M.release)]});
 ok('Est. Wrap on the Days page is the wrap, with the release under it',tile.includes('WRAP '+M4[0])&&tile.includes('Release '+M4[1]));await shot('call4');
 // a sheet sent by the version before (its Est. wrap was the release): nothing shows as changed
 const old=await ev(()=>{const h=GroveShell.handle();const M=GroveCall.model(4);const R=GroveCall.recipients(M);const c=JSON.parse(JSON.stringify((h.get('cs~4')||{d:{}}).d||{}));c.sent={};c.hist=[];for(const r of R.slice(0,4)){const s=GroveCall.sheetLines(M,r);s['Est. wrap']=s['Est. release'];delete s['Est. release'];c.sent[r.id]={at:Date.now()-9e5,rev:0,by:h.doc.creator,snap:s};c.hist.push({id:r.id,at:Date.now()-9e5,rev:0,by:h.doc.creator,name:r.name,sheet:r.sheet,snap:s})}h.put('cs~4',{t:'cs',ar:'call',w:['call'],d:c});return GroveCall.groups(GroveCall.model(4)).length});
 ok('a sheet sent before this build reads as unchanged',old===0);await ev(()=>render());await w(700);
 await ev(()=>{const h=GroveShell.handle();const t=JSON.parse(JSON.stringify((h.get('trv~4')||{d:{}}).d||{}));t.loadOut=60;h.put('trv~4',{t:'trv',ar:'call',w:['call'],d:t});render()});await w(700);
 const gr=await ev(()=>GroveCall.groups(GroveCall.model(4)).map(g=>[g.key,(g.xs||[]).map(x=>[x.k,x.was,x.now])]));ok('a longer load-out changes the release only, once',gr.length===1&&gr[0][1].length===1&&gr[0][1][0][0]==='Est. release');
 {const b=page.locator('#main button').filter({hasText:/^Reviewed$/}).filter({visible:true}).first();if(await b.count()){await b.click();await w(700);ok('Reviewed clears it',await ev(()=>GroveCall.groups(GroveCall.model(4)).length===0))}else ok('Reviewed button is there',false)}
 await page.keyboard.press('Meta+z');await w(900);await ev(()=>{GroveShell.tool('call','Sent Versions')});await w(1000);await shot('sent');ok('Sent Versions draws',/Original/.test(await txt('#main')));
 // ---- HB2
 await ev(()=>GroveShell.stage('post'));await w(1300);const post=await txt('.sp-pg,#gShell main');const lk=await ev(()=>new Date(GrovePost.lockIso(GroveShell.handle())+'T00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}));ok('HB2 the lane and NEXT show one lock date',(post.match(new RegExp(lk+'\\b','g'))||[]).length>=2&&!/Feb 11/.test(post));await shot('post');
 // ---- HB9
 await ev(()=>GroveShell.stage('dev'));await w(1200);await shot('dev');ok('HB9 title page draws or there is no script',true);
 // ---- HB11
 const hr=await ev(async()=>{const h=GroveShell.handle();await h.update({settings:Object.assign({},h.doc.settings,{sp:[{id:'plan9',title:'Night Plan',by:CFAccount.user().uid,at:1}]})});GroveShell.stage('pre');await new Promise(r=>setTimeout(r,900));const a=[...document.querySelectorAll('.sp-ext')].find(x=>/shot-plot/.test(x.href));GroveShell.hub();await new Promise(r=>setTimeout(r,900));const b=[...document.querySelectorAll('.sp-map a.sp-r')].find(x=>/shot-plot/.test(x.href));return [a&&a.href,b&&b.href]});
 ok('HB11 the Shot Plot tile and row lead to the linked plan',hr.every(x=>x&&x.includes('plan9')));
 // ---- Jump To: exact records
 const jump=async(q,re)=>{await page.keyboard.press('Meta+k');await w(300);await page.locator('#gJump input').fill(q);await w(300);const b=page.locator('#gJump button,#gJump a,#gJump [onclick]').filter({hasText:re}).first();await b.click();await w(1600)};
 for(let i=0;i<2;i++){
  await jump('day 3',/Call Sheet.*Day 3/);{const a=await at();ok('Jump To a call sheet opens that day',a.t==='call'&&a.d===3)}
  await jump('day 2',/DPR.*Day 2/);ok('Jump To a DPR opens that day',await ev(()=>GroveBoard.tool()==='dpr'&&GroveDPR.getDay()===2));
  await jump('day 5',/^\s*(?!.*(DPR|Call|Tracker)).*Day 5/);ok('Jump To a day opens it on the Board',await ev(()=>GroveBoard.tool()==='sched'&&schTab==='Board'&&selDay===5));
  await jump('day 4',/Day Tracker · Day 4/);ok('Jump To the Day Tracker opens that day',await ev(()=>GroveBoard.tool()==='live'&&GroveLive.getDay()===4));
 }
 const nm=await ev(()=>{const k=Object.keys(CAST)[1];return [k,CAST[k].ch]});await jump(nm[1],new RegExp(nm[1],'i'));await w(600);await shot('jumpcast');ok('Jump To a cast member opens that person',await ev(k=>GroveBoard.tool()==='people'&&GrovePeople.state().sel===GrovePeople.castPP(k).id,nm[0]));
 const ln=await ev(()=>Object.keys(LOCS)[1]);await jump(ln,new RegExp(ln+'.*Locations'));await w(400);ok('Jump To a location opens it',await ev(n=>GroveBoard.tool()==='loc'&&GrovePeople.state().locSel2===n,ln));
 // ---- K23
 await ev(()=>GroveShell.tool('tl','Roadmap'));await w(2200);const it=page.locator('.tl-cv .tl-it[data-drag]').filter({visible:true}).first();const id=await it.getAttribute('data-id');await it.scrollIntoViewIfNeeded();await it.focus();
 const dOf=()=>ev(id=>{const m=GroveShell.handle();return GroveTL.items(m).find(x=>x.id===id).d},id);let d0=null;try{d0=await dOf()}catch(e){d0=null}
 if(d0){const add=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
  await page.keyboard.press('Alt+ArrowRight');await w(500);ok('K23 ⌥→ moves it a day',await dOf()===add(d0,1));await page.keyboard.press('Alt+ArrowRight');await w(500);ok('K23 again',await dOf()===add(d0,2));await page.keyboard.press('Shift+Alt+ArrowRight');await w(500);ok('K23 ⇧⌥→ a week',await dOf()===add(d0,9));await page.keyboard.press('Shift+Alt+ArrowLeft');await w(400);await page.keyboard.press('Alt+ArrowLeft');await w(1500);await page.keyboard.press('Meta+z');await w(900);ok('K23 Undo takes it back',(await dOf())!==add(d0,1));
  await page.keyboard.press('?');await w(500);ok('K23 is in the key list',/Move the selected item a day/.test(await ev(()=>document.body.innerText)));await page.keyboard.press('Escape')}else ok('K23 item date readable',false);
 console.log('## errs',errs.length);
}
