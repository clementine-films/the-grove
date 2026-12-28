// Light places (Dec 28): the cities in Settings, a location's address first, City on a location when there are several, Not Checked with none.
//   CLOCK=12 STEPS=./lplace.mjs node jb.mjs out   (also W=1280 HH=800, W=390 HH=844)
export default async function(p,ok,shot){const w=ms=>p.waitForTimeout(ms),ev=(f,a)=>p.evaluate(f,a),W=+(process.env.W||1440);
  const GEO={warwick:[41.2565,-74.3599,'America/New_York','Warwick','New York'],'los angeles':[34.0522,-118.2437,'America/Los_Angeles','Los Angeles','California'],yonkers:[40.9312,-73.8988,'America/New_York','Yonkers','New York'],paris:[48.8534,2.3488,'Europe/Paris','Paris','France']};let asked=[];
  await p.route(/geocoding-api\.open-meteo/,r=>{const n=decodeURIComponent(new URL(r.request().url()).searchParams.get('name')).toLowerCase();asked.push(n);const g=GEO[n];r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({results:g?[{latitude:g[0],longitude:g[1],timezone:g[2],name:g[3],admin1:g[4],country_code:'US'}]:[]})})});
  const T=(n,c,x)=>{ok(n,c);if(!c)console.log('   ',JSON.stringify(x))};
  const sched=async(tab)=>{await ev(t=>{GroveShell.tool('sched','Schedule');schTab=t;selSc=null;selDay=null;render()},tab||'Calendar');await w(1300)};
  const places=async P=>{await ev(P=>{const h=GroveShell.handle();h.doc.places=P;h.update({places:P})},P);await w(700);await ev(()=>render());await w(1500)};
  const set=d=>ev(d=>{const D=DAYS[d].iso,x=sunOf(D,GroveSun.placeDay(d));return x.set},d);
  await sched();{const a=await ev(()=>[GroveSun.cities(),!!cal().city,Object.keys(cal().geos||{}),GroveShell.handle().doc.places.length]);
    T('the sample: Warwick, once, from Settings; the Calendar’s copy is gone',a[0].length===1&&a[0][0].q==='Warwick, New York'&&Math.abs(a[0][0].lat-41.2565)<.001&&!a[1]&&a[3]===1,a)}
  T('no box to type in the Calendar, a link instead',await ev(()=>!document.querySelector('.calset input:not([type])')&&/Warwick, New York/.test(document.querySelector('.calset .ggo').textContent)));await shot('cal-'+W);
  const s0=await set(1);T('a sunset',s0>900&&s0<1300,s0);
  for(let i=0;i<2;i++){if(!await p.locator('.calset .ggo').isVisible())await p.locator('.sk-calf .sk-fd').first().click();await p.locator('.calset .ggo').click();await w(900);T('the link opens Where You’re Shooting '+(i+1),await ev(()=>!!document.getElementById('gs_where')));await sched()}
  // a location's address first; then no address: the one city
  const L=await ev(()=>{const d=Object.keys(BOARD).find(k=>BOARD[k].some(r=>r.t==='STRIP'&&S[r.sc]&&S[r.sc].loc));const r=BOARD[d].find(r=>r.t==='STRIP'&&S[r.sc]&&S[r.sc].loc);return {d:+d,sc:String(r.sc),n:S[r.sc].loc}});
  await ev(L=>{for(const n in LOCS){LOCS[n].address='';delete LOCS[n].geo}GroveScout._x=GroveScout.candAddr;GroveScout.candAddr=()=>'';S[L.sc].rl='real';S[L.sc].dn='DAY';render()},L);await w(900);
  const chk=()=>ev(L=>{const r=GroveSun.check(L.sc,L.d,720,725);return [r.st,r.place,r.why]},L);
  {const r=await chk();T('one city, no address: the city is used',r[0]==='PASS'&&/Warwick/.test(r[1]),r)}
  const NY={id:'a',country:'United States',state:'New York',city:'Warwick'},LA={id:'b',country:'United States',state:'California',city:'Los Angeles'},YO={id:'c',country:'United States',state:'New York',city:'Yonkers'};
  await places([NY,YO]);{const r=await chk();T('two cities close together count as one: nothing to pick',r[0]==='PASS'&&!await ev(L=>GroveSun.needsCity(L.n),L),r)}
  await places([NY,LA]);{const r=await chk();T('two cities: Not Checked until one is picked, and it says which location',r[0]==='NS'&&r[2]===`Pick a city for ${L.n} in Locations`,r)}
  T('Rules & Validation still draws',await ev(()=>{GroveShell.tool('sched','Rules & Validation');return true}));await w(1200);await shot('rules-'+W);
  await ev(L=>{GroveShell.tool('loc','Shooting Locations');LOCS[L.n].stage='Locked';GrovePeople.pickLoc(L.n);render()},L);await w(1300);
  T('City shows on the location, with both',await ev(()=>[...document.querySelectorAll('#gpl-cty option')].map(o=>o.textContent).join('|'))==='|Warwick, New York|Los Angeles, California');await p.locator('#gpl-cty').scrollIntoViewIfNeeded();await shot('city-'+W);
  for(const q of ['Los Angeles, California','Warwick, New York','Los Angeles, California']){await p.selectOption('#gpl-cty',q);await w(900);const r=await chk();T('picked: '+q,r[0]==='PASS'&&r[1]===q,r)}
  T('it stays after leaving and coming back',await ev(async L=>{GroveShell.tool('people','Roster');await new Promise(r=>setTimeout(r,800));GroveShell.tool('loc','Shooting Locations');GrovePeople.pickLoc(L.n);render();await new Promise(r=>setTimeout(r,600));return document.querySelector('#gpl-cty').value},L)==='Los Angeles, California');
  await places([NY,Object.assign({},LA,{city:'Los Angeles',state:'CA'})]);{const r=await chk();T('the city renamed in Settings: the pick follows',/Los Angeles, CA/.test(r[1]),r)}
  await places([NY,LA]);
  const la=await ev(L=>GroveSun.full('2027-06-20',GroveSun.placeDay(L.d)).set,L);T('the day’s own sunset is Los Angeles’s, on its clock',Math.abs(la-(20*60+8))<4,la);
  // the address wins
  await ev(L=>{LOCS[L.n].address='12 Main St, Warwick, NY 10990';render()},L);await w(1500);{const r=await chk();T('an address wins over the picked city',r[1]===L.n&&await ev(L=>Math.abs(LOCS[L.n].geo.lat-41.2565)<.01,L),r)}
  await ev(()=>{GroveShell.tool('loc','Shooting Locations');render()});await w(900);T('and City goes',await ev(()=>!document.querySelector('#gpl-cty')));
  await ev(L=>{LOCS[L.n].address='';render()},L);await w(900);T('the address removed: the picked city again',(await chk())[1]==='Los Angeles, California',await chk());
  // the Light window
  await sched('Board');await ev(L=>{selDay=L.d;GroveSun.open()},L);await w(700);
  T('Light names the place and links to it',await ev(()=>{const s=document.querySelectorAll('.sunin select');const x=[...s].at(-1);return x.selectedOptions[0].textContent+'|'+document.querySelector('.sunpl').textContent})==='Los Angeles, California|Change in Settings');await shot('light-'+W);T('Light stays inside the window',await ev(()=>{const b=document.querySelector('.sunbox').getBoundingClientRect();return b.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('.sunov').scrollWidth<=innerWidth}));
  await ev(L=>{selDay=null;LOCS[L.n].address='12 Main St, Warwick, NY 10990';GroveSun.close();render()},L);await w(1500);await ev(L=>{selDay=L.d;GroveSun.open()},L);await w(600);
  T('with an address: the location, and Change in Locations',await ev(L=>{const x=[...document.querySelectorAll('.sunin select')].at(-1);return x.selectedOptions[0].textContent===L.n&&document.querySelector('.sunpl').textContent==='Change in Locations'},L));
  await p.locator('.sunpl button').click();await w(1500);T('it opens the address',await ev(()=>GroveBoard.tool()==='loc'&&!document.getElementById('sunov')&&!!document.querySelector('#gpl-address')));
  await ev(L=>{LOCS[L.n].address='';delete LOCS[L.n].geo;LOCS[L.n].cty=null;render()},L);
  // no city at all
  await places([{country:'United States',state:'New York',city:''}]);await sched();{const r=await chk();T('no city: Not Checked, never New York',r[0]==='NS'&&/Add a city in Settings/.test(r[2])&&await ev(()=>GroveSun.placeOn('2030-01-01').lat)===null,r)}
  T('the Calendar asks for one',await ev(()=>document.querySelector('.calset .ggo').textContent)==='Add a City in Settings');await shot('nocity-'+W);
  for(const t of ['Board','Day Schedule','DOOD','Schedule Summary','Suggestions','Calendar']){await sched(t)}await ev(()=>{GroveSun.open()});await w(500);T('every tab and Light draw with no city',await ev(()=>!!document.querySelector('.sunbox')));await ev(()=>GroveSun.close());
  await places([{id:'z',country:'France',state:'',city:'Paris'}]);{const r=await chk();T('a city abroad',r[0]==='PASS'&&r[1]==='Paris, France',r)}
  // a place typed in the Calendar before this
  await places([NY]);await ev(()=>{const c=cal();Object.assign(c,{city:'Los Angeles, CA',geoQ:'Los Angeles, CA',lat:34.0522,lng:-118.2437,tz:'America/Los_Angeles'});render()});await w(1500);
  T('a place typed in the Calendar carries over to Settings, once',await ev(()=>{const P=GroveShell.handle().doc.places;return P.length===2&&P[1].city==='Los Angeles'&&P[1].state==='California'&&!cal().city}),await ev(()=>GroveShell.handle().doc.places));await ev(()=>render());await w(500);T('not twice',await ev(()=>GroveShell.handle().doc.places.length)===2);
  await places([]);await ev(()=>{Object.assign(cal(),{city:'New York, NY',geoQ:'New York, NY',lat:40.7128,lng:-74.006});render()});await w(900);T('the old New York start isn’t taken for a choice',await ev(()=>!GroveSun.cities().length&&!cal().city&&!GroveShell.handle().doc.places.length));
  await places([{id:'n',country:'United States',state:'New York',city:'New York'}]);{const r=await chk();T('New York, when it is yours',r[0]==='PASS'&&r[1]==='New York, New York',r)}
  await w(1500);await p.reload();await p.waitForFunction(()=>window.GroveShell&&GroveShell.handle&&GroveShell.handle(),null,{timeout:60000});await w(4000);await sched();T('a refresh keeps it',await ev(()=>GroveSun.cities().map(x=>x.q).join())==='New York, New York');
  T('only towns were looked up, never a street',asked.length>0&&asked.every(x=>!/\d|main/.test(x)),asked)}
