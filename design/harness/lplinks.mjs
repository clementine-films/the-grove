// Light places inside the shared pieces (Stage C 1): both links to Settings › Where You're Shooting, twice each, and ← back; owner and teammate;
// a city and no addresses · neither · some addresses · saved before the light places fix.   CLOCK=12 STEPS=./lplinks.mjs node jb.mjs out (1440, 1280, 390)
import {second} from './two.mjs';
export default async(page,ok,shot,errs)=>{const W=page.viewportSize().width;const OW={p:page,errs};
 await page.route(/geocoding-api\.open-meteo/,r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({results:/warwick/i.test(r.request().url())?[{latitude:41.2565,longitude:-74.3599,timezone:'America/New_York',name:'Warwick',admin1:'New York',country_code:'US'}]:[]})}));
 const a=Object.fromEntries((await page.evaluate(()=>GroveData.TOOLS.map(t=>t.id))).filter(t=>!['hat','fin'].includes(t)).map(t=>[t,'e']));const MX=await second(page,{a});
 const NY=[{id:'a',country:'United States',state:'New York',city:'Warwick'}],NONE=[{country:'United States',state:'New York',city:''}];
 const D=await page.evaluate(()=>{GroveShell.tool('sched','Schedule');return Object.keys(BOARD).map(Number).filter(Boolean).slice(0,5)});await page.waitForTimeout(1500);
 const setup=async(P,addr,old)=>{await page.evaluate(()=>GroveShell.tool('sched','Schedule'));await page.waitForTimeout(900);await page.evaluate(async([P,addr,old])=>{const h=GroveShell.handle();h.doc.places=P;await h.update({places:P});let i=0;for(const n in LOCS){const keep=addr==='some'&&i++===0;LOCS[n].address=keep?'12 Main St, Warwick, NY 10990':'';delete LOCS[n].geo;LOCS[n].cty=null}if(!window.__ca){window.__ca=1;GroveScout.candAddr=()=>''}
     const c=cal();if(old)Object.assign(c,{city:'Warwick, NY',geoQ:'Warwick, NY',lat:41.2565,lng:-74.3599,tz:'America/New_York'});render()},[P,addr,old]);await page.waitForTimeout(2500);await MX.p.evaluate(()=>{if(!window.__ca){window.__ca=1;GroveScout.candAddr=()=>''}});await MX.p.waitForTimeout(600)};
 const cases=[['a city, no addresses',NY,'none',0,/Warwick/],['neither',NONE,'none',0,/^Add a City/],['some addresses',NY,'some',0,/Warwick/],['saved before the fix',NONE,'none',1,/Warwick/]];
 for(const [n,P,ad,old,want] of cases){await setup(P,ad,old);
  for(const [who,X] of [['owner',OW],['teammate',MX]]){const p=X.p,ev=(f,a)=>p.evaluate(f,a),w=ms=>p.waitForTimeout(ms),t=`${n}, ${who}`;const V=s=>p.locator(s).filter({visible:true});
   const cal=async()=>{await ev(()=>{if(window.GroveSun)GroveSun.close();GroveShell.tool('sched','Schedule');schTab='Calendar';selDay=null;selSc=null;render()});await w(900)};
   await cal();const L=V('.calset .ggo');const c=await L.count();const tx=await ev(()=>(document.querySelector('.calset')||{}).innerText||'');
   if(who==='teammate'){ok(t+': the Calendar has no link to Settings: '+tx.replace(/\s+/g,' ').slice(0,60),c===0&&(n==='neither'||want.test(tx)||/Warwick/.test(tx)))}
   else for(const r of [1,2]){ok(`${t}: the Calendar's link ${r}: ${await L.first().textContent()}`,want.test(await L.first().textContent()));await L.first().click();await w(700);
     ok(`${t}: opens Where You're Shooting ${r}`,await ev(()=>{const x=document.getElementById('gs_where');if(!x)return false;const q=x.getBoundingClientRect(),h=[...document.querySelectorAll('.gtop,.gstgw')].filter(x=>x.getClientRects().length).map(x=>x.getBoundingClientRect().bottom);return q.top>=Math.max(...h)-40&&q.top<innerHeight*.8}));if(r===1&&n==='neither')await shot('where-'+W);
     await V('.gtop .gback').first().click();await w(1100);ok(`${t}: ← goes back to the Calendar ${r}`,await ev(()=>GroveBoard.tool()==='sched'&&schTab==='Calendar'&&!!document.querySelector('.calset')&&document.getElementById('gShell').hidden))}
   // the Light window
   const day=await ev(()=>{const k=Object.keys(BOARD).map(Number).filter(Boolean);return k.find(d=>GroveSun.placeDay(d))||k[0]});
   const light=async d=>{await ev(d=>{GroveSun.close();GroveShell.tool('sched','Schedule');schTab='Board';selDay=d;render();GroveSun.open()},d);await w(700)};
   await light(ad==='some'?await ev(()=>{const k=Object.keys(BOARD).map(Number).filter(Boolean);return k.find(d=>!BOARD[d].some(r=>r.t==='STRIP'&&S[r.sc]&&S[r.sc].loc&&(LOCS[S[r.sc].loc]||{}).address))||k[0]}):day);
   const box=await ev(()=>({b:!!document.querySelector('.sunbox'),pl:(document.querySelector('.sunpl')||{}).textContent||'',btn:document.querySelectorAll('.sunpl button').length,sel:[...document.querySelectorAll('.sunin select')].map(x=>x.selectedOptions[0]&&x.selectedOptions[0].textContent).pop()}));
   if(who==='teammate')ok(`${t}: Light shows ${box.sel}, and no link that does nothing: "${box.pl}"`,box.b&&!/Settings/.test(box.pl));
   else for(const r of [1,2]){if(r===2)await light(day);const q=V('.sunpl button');if(!await q.count()){ok(`${t}: Light has its link ${r} (${JSON.stringify(box)})`,false);break}const nm=await q.first().textContent();await q.first().click();await w(1000);const loc=/Locations/.test(nm);
      ok(`${t}: Light's link ${r}: ${nm}`,loc?await ev(()=>GroveBoard.tool()==='loc'):await ev(()=>!!document.getElementById('gs_where')&&!document.getElementById('sunov')));if(await ev(()=>!!document.querySelector('#panel.open'))&&W<=700){await V('#panel.open .x').first().click();await w(300)}await V('.gtop .gback').first().click();await w(1100);ok(`${t}: ← goes back to the Schedule ${r}`,await ev(()=>GroveBoard.tool()==='sched'&&document.getElementById('gShell').hidden))}
   await ev(()=>GroveSun.close())}}
 // Not Checked never looks like Pass, Warn or Fail
 await setup(NONE,'none',0);await page.evaluate(()=>{for(const k in S){S[k].rl='real'}GroveShell.tool('sched','Rules & Validation');render()});await page.waitForTimeout(1500);
 const T=await page.evaluate(()=>{const m={};for(const x of document.querySelectorAll('#main .tag,#main .st')){const c=getComputedStyle(x);const k=x.textContent.trim();if(!m[k])m[k]=[c.backgroundColor,c.color,c.borderTopStyle].join(' ')}return m});const nc=T['NOT CHECKED']||T['Not Checked'];ok('Not Checked has its own look '+JSON.stringify(T),!!nc&&/dashed/.test(nc)&&Object.entries(T).every(([k,v])=>/not checked/i.test(k)||v!==nc));await shot('notchecked-'+W);
 ok('no page errors '+[...errs,...MX.errs].slice(0,2).join('|').slice(0,200),!errs.length&&!MX.errs.length)};
