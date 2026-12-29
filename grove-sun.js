/* The Grove · Schedule: light times, the Light calculator, Real light / Any time, schedule suggestions, keyboard shortcuts.
   Light times are planning approximations (NOAA sunrise equation, within a minute or two).
   Sun angles used:  sunrise / sunset 0.833° below the horizon · golden hour +6° to −4° · blue hour −4° to −6° ·
   civil twilight to −6° · nautical to −12° · astronomical to −18°.
   A place is {lat,lng,tz}: a shooting location once its address resolves to a town (only the town and region are
   sent to the geocoder, never the street), otherwise a city from Settings. */
(function(){
  'use strict';
  const ST={AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',DC:'District of Columbia',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming'};
  const e=t=>esc(t);

  // ---------- time zone of a place on a date (hours ahead of UTC)
  function tzOff(iso,tz){try{const d=new Date(iso+'T12:00:00Z');const p={};
      for(const x of new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(d))p[x.type]=+x.value;
      return (Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-d.getTime())/36e5}
    catch(x){return null}}
  /* CT42: a place's clock is the place's, never this computer's. Its time zone comes with the look-up; a place saved without one gets it from
     its state (and, in a state with two, from which side it is on). No zone known = no light times */
  const E='America/New_York',C='America/Chicago',M='America/Denver',PT='America/Los_Angeles';
  const STZ={AL:C,AK:'America/Anchorage',AZ:'America/Phoenix',AR:C,CA:PT,CO:M,CT:E,DE:E,DC:E,FL:[E,-85.0,C],GA:E,HI:'Pacific/Honolulu',ID:[M,-115.5,PT],IL:C,IN:[E,-86.6,C],IA:C,KS:[C,-101.4,M],KY:[E,-86.2,C],LA:C,ME:E,MD:E,MA:E,MI:[E,-87.6,C],MN:C,MS:C,MO:C,MT:M,NE:[C,-101.2,M],NV:PT,NH:E,NJ:E,NM:M,NY:E,NC:E,ND:[C,-101.7,M],OH:E,OK:C,OR:[PT,-117.7,M,1],PA:E,RI:E,SC:E,SD:[C,-100.6,M],TN:[E,-85.2,C],TX:[C,-104.9,M],UT:M,VT:E,VA:E,WA:PT,WV:E,WI:C,WY:M};
  const stOf=t=>{const q=String(t||'').split(/[,\n]/).map(x=>x.replace(/\b\d{4,}(-\d+)?\b/g,'').trim()).filter(Boolean).reverse();for(const p of q){const U=p.toUpperCase();if(STZ[U])return U;const k=Object.keys(ST).find(k=>ST[k].toUpperCase()===U);if(k)return k}return ''};
  function zoneOf(tz,lng,...texts){if(tz)return tz;for(const t of texts){const z=STZ[stOf(t)];if(!z)continue;if(!Array.isArray(z))return z;if(lng==null)return z[0];return z[3]?(lng>z[1]?z[2]:z[0]):(lng<z[1]?z[2]:z[0])}return ''}

  // ---------- places
  // the town and region inside what was typed ("123 Main St, Warwick, NY 10990" → Warwick + NY)
  function townOf(q){let p=String(q||'').split(/[,\n]/).map(x=>x.trim()).filter(Boolean);if(!p.length)return null;
    if(p.length>2&&/^(usa?|u\.s\.a?\.?|united states.*)$/i.test(p.at(-1)))p.pop();
    const clean=x=>x.replace(/\b\d{4,}(-\d+)?\b/g,'').trim();
    if(p.length===1)return {name:clean(p[0])||p[0],region:''};
    if(p.length===2&&!/^\d/.test(p[0]))return {name:p[0],region:clean(p[1])};
    return {name:p.at(-2),region:clean(p.at(-1))}}
  const tried={};
  const down={};
  async function geocode(q){const t=townOf(q);if(!t||!t.name)return null;const key=(t.name+'|'+t.region).toLowerCase();if(key in tried)return tried[key];if(down[key])return null;
    try{const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=10&language=en&format=json&name='+encodeURIComponent(t.name));
      const R=((await r.json()).results)||[];const want=(ST[t.region.toUpperCase()]||t.region).toLowerCase();
      const hit=(want&&R.find(x=>[x.admin1,x.country,x.country_code,x.admin2].some(v=>v&&String(v).toLowerCase()===want)))||R[0];
      tried[key]=null;if(hit)tried[key]={lat:hit.latitude,lng:hit.longitude,tz:hit.timezone||'',name:[hit.name,hit.admin1,hit.country_code].filter(Boolean).join(', ')}}
    catch(x){down[key]=1;return null}   // offline: try again next session, record nothing
    return tried[key]}
  function after(){try{render();if(typeof saveSoon==='function')saveSoon()}catch(x){}}
  // look up anything typed but not yet placed (runs quietly; nothing changes if the look-up fails)
  let busy=false;const again=new Set();   // a place saved without its time zone is looked up again, once a session
  /* The cities are the ones in Settings, Where You're Shooting (agreed with Arsh Dhillon, Dec 28 2026): nothing starts on New York any more.
     A location's address comes first. One without uses the city; with two or more cities it uses the one picked on it (LOCS[n].cty =
     {i: the place's id, q: its name}), and until then its light is Not Checked. Cities close enough to share their light (about 40 miles,
     under 3 minutes) count as one. P.cal.geos = {name: {lat,lng,tz}}, looked up once. */
  const H_=()=>{try{return GroveBoard.handle()}catch(x){return null}};
  const nameOf=p=>[p.city,p.state||p.country].map(x=>String(x||'').trim()).filter(Boolean).join(', ');
  const nrm=q=>{const t=townOf(q)||{name:'',region:''};return [t.name.toLowerCase(),(ST[t.region.toUpperCase()]||t.region).toLowerCase()]};
  const sameCity=(a,b)=>{const [n,r]=nrm(a),[m,s]=nrm(b);return !!n&&n===m&&(!r||!s||r===s)};
  const newYork=q=>/^new york(\s*(city)?\s*(,.*)?)$|^nyc\b/i.test(String(q||'').trim());
  // a place typed in the Calendar before the cities moved to Settings; New York was only where every production started
  const typedOld=c=>c.city&&!newYork(c.city)?c.city:'';
  const oldGeo=(c,q)=>c.city&&sameCity(c.city,q)&&c.lat!=null&&!newYork(c.city)&&(c.geoQ==null?c.lat!==40.7128:c.geoQ===c.city)?{lat:c.lat,lng:c.lng,tz:c.tz||''}:null;
  function cities(){const c=cal(),h=H_(),out=[];
    const add=(i,q)=>{if(out.some(x=>x.q===q))return;const g=(c.geos||{})[q]||oldGeo(c,q)||(newYork(q)?{lat:40.7128,lng:-74.006,tz:E}:null);
      out.push(g?{i,q,lat:g.lat,lng:g.lng,tz:zoneOf(g.tz,g.lng,q),label:q}:{i,q,lat:null,lng:null,tz:'',label:q})};
    for(const p of (h&&h.doc&&h.doc.places)||[])if(p&&String(p.city||'').trim())add(p.id||'',nameOf(p));
    const t=typedOld(c);if(t&&!out.some(x=>sameCity(x.q,t)))add('',t);
    return out}
  // the one city everything without an address uses: there is only one, or they share their light
  function oneCity(){const L=cities();if(!L.length)return null;const a=L[0];
    return L.length===1||L.every(x=>x.lat!=null&&x.tz===a.tz&&Math.abs(x.lat-a.lat)<=.6&&Math.abs(x.lng-a.lng)<=.7)?a:null}
  // its address: the location's, or its scout report's while it is still being scouted
  const addrOf=n=>{const a=String((LOCS[n]||{}).address||'').trim();if(a)return a;try{return String(GroveScout.candAddr(n)||'').trim()}catch(x){return ''}};
  const NONE={lat:null,lng:null,tz:'',label:''};
  // an Owner's page moves a place typed in the Calendar into Settings, once
  function adopt(){const h=H_(),c=cal(),t=typedOld(c);if(!c.city||typeof SCN!=='undefined'&&SCN||!h||!h.isOwner||!h.isOwner()||!h.doc)return false;
    if(t){const P=(h.doc.places||[]).map(x=>Object.assign({},x)),k=P.find(p=>String(p.city||'').trim()&&sameCity(nameOf(p),t)),g=oldGeo(c,t);let q=k?nameOf(k):'';
      if(!k){const n=townOf(t),st=ST[n.region.toUpperCase()]||Object.values(ST).find(x=>x.toLowerCase()===n.region.toLowerCase())||'';
        const e0=P.find(p=>!String(p.city||'').trim()&&(!String(p.state||'').trim()||String(p.state).toLowerCase()===(st||n.region).toLowerCase())&&(st||!String(p.state||'').trim()));
        const o=e0||{id:'pl'+Math.random().toString(36).slice(2,9)};o.city=n.name;o.state=st||n.region;o.country=st?'United States':'';if(!e0)P.push(o);q=nameOf(o);h.doc.places=P;h.update({places:P})}
      if(g)c.geos=Object.assign({},c.geos,{[q]:g})}
    for(const k of ['city','lat','lng','tz','geoQ'])delete c[k];return true}
  function resolve(){if(busy||typeof PROD==='undefined'||!PROD)return;const jobs=[];const moved=adopt();
    for(const c of cities())if(!((cal().geos||{})[c.q]||newYork(c.q)&&c.lat!=null||c.lat!=null&&!moved&&cal().city))jobs.push([c.q,g=>{const k=cal();k.geos=Object.assign({},k.geos,{[c.q]:{lat:g.lat,lng:g.lng,tz:g.tz}})},()=>{}]);
    for(const n in LOCS){const L=LOCS[n];if(!L)continue;const a=addrOf(n);
      if(!a){if(L.geo)delete L.geo;continue}if(L.geo&&L.geo.q===a){if(L.geo.lat!=null&&!L.geo.tz&&!again.has(n+'|'+a)){again.add(n+'|'+a);jobs.push([a,g=>{const o=LOCS[n];if(o&&o.geo&&o.geo.q===a&&g.tz)o.geo=Object.assign({},o.geo,{tz:g.tz})},()=>{}])}continue}
      jobs.push([a,g=>{if(LOCS[n]&&addrOf(n)===a)LOCS[n].geo={q:a,lat:g.lat,lng:g.lng,tz:g.tz,name:g.name}},()=>{if(LOCS[n])LOCS[n].geo={q:a}}])}
    if(!jobs.length){if(moved)try{H_().quiet(()=>saveNow())}catch(x){}return}busy=true;
    (async()=>{let ch=false;for(const [q,ok,no] of jobs){const g=await geocode(q);if(g){ok(g);ch=true}else if(townOf(q)&&((townOf(q).name+'|'+townOf(q).region).toLowerCase() in tried))no()}busy=false;if(ch)after()})()}
  const addrPlace=n=>{const L=LOCS[n];return L&&L.geo&&L.geo.lat!=null&&addrOf(n)?{lat:L.geo.lat,lng:L.geo.lng,tz:zoneOf(L.geo.tz,L.geo.lng,L.geo.name,addrOf(n)),label:n,n}:null};
  const cityOf=n=>{const t=(LOCS[n]||{}).cty;if(!t)return null;const L=cities();return (t.i&&L.find(x=>x.i===t.i))||L.find(x=>x.q===t.q)||null};
  const known=p=>p&&p.lat!=null?p:null;
  // a location's own place: its address, else the city (the picked one when there are several)
  const locPlace=n=>!n?null:addrPlace(n)||known(oneCity()||cityOf(n));
  // a location that needs its city picked: several cities, and no address that was found
  const needsCity=n=>!!n&&!addrPlace(n)&&cities().length>1&&!oneCity();
  const prodPlace=()=>oneCity()||NONE;
  function placeDay(k){for(const r of BOARD[k]||[])if(r.t==='STRIP'&&S[r.sc]){const p=locPlace(S[r.sc].loc);if(p)return p}return prodPlace()}
  function placeOn(iso){const k=dayOnIso(iso);return k?placeDay(k):prodPlace()}
  // where one scene is shot: its location; one with no city picked yet isn't given another location's
  const placeSc=(sc,d)=>{const n=S[sc]&&S[sc].loc;return locPlace(n)||(needsCity(n)?NONE:placeDay(d))};
  const noPlace=sc=>{const n=S[sc]&&S[sc].loc;if(needsCity(n))return `Pick a city for ${n} in Locations`;const L=cities();return !L.length?'Add a city in Settings, or the location’s address':L.length>1?'Give the scene a location to work out the light':`${L[0].q} couldn’t be found. Check its spelling in Settings`};
  // the boxes: the cities as they show in the Calendar, and City on a location that needs one
  const toSet=(txt)=>{const h=H_();return h&&h.isOwner&&h.isOwner()?`<button type="button" class="ggo" title="Settings" onclick="GroveSun.close();GroveTeam.settings('where')">${txt}</button>`:''};
  function cityFact(){const L=cities(),t=e(L.map(x=>x.q).join(' · '));return toSet(t||'Add a City in Settings')||t||'No City in Settings'}
  function cityBox(n,dis){if(!needsCity(n))return '';const at=cityOf(n);
    return `<select id="gpl-cty" aria-label="City of ${e(n)}" ${dis?'disabled':''} onchange="GroveSun.setLocCity(this.dataset.n,this.value)" data-n="${e(n)}"><option value=""></option>${cities().map(x=>`<option value="${e(x.q)}" ${at&&at.q===x.q?'selected':''}>${e(x.q)}</option>`).join('')}</select>`}
  function setLocCity(n,q){const x=cities().find(y=>y.q===q);GrovePeople.locSet(n,'cty',x?{i:x.i,q:x.q}:null,1)}

  // ---------- the light of one date at one place, in local minutes
  function full(iso,pl){pl=pl||{};const z=a=>sunAt(iso,pl.lat,pl.lng,a,pl.tz);
    const [rise,set]=z(90.833),[gE,gS]=z(84),[bD,bS]=z(94),[cD,cK]=z(96),[nD,nK]=z(102),[aD,aK]=z(108);
    const T={aD,nD,cD,bD,rise,gE,gS,set,bS,cK,nK,aK};if(pl.lat==null||!pl.tz)T.none=1;
    if(rise!=null)for(const k of ['aD','nD','cD','bD'])if(T[k]!=null&&T[k]>rise)T[k]-=1440;
    if(set!=null)for(const k of ['bS','cK','nK','aK'])if(T[k]!=null&&T[k]<set)T[k]+=1440;
    return T}
  const WIN=['Dawn','Morning golden hour','Daylight','Golden hour','Blue hour','Dusk','Night'];
  function winOf(T,name){const w=(a,b)=>a!=null&&b!=null&&b>a?[[a,b]]:[];
    switch(name){case 'Dawn':case 'Dusk':return w(T.cD,T.rise).concat(w(T.set,T.cK));case 'Morning golden hour':return w(T.bD,T.gE);case 'Daylight':return w(T.rise,T.set);
      case 'Golden hour':return w(T.gS,T.bS);case 'Blue hour':return w(T.cD,T.bD).concat(w(T.bS,T.cK));
      case 'Night':return T.cK!=null&&T.cD!=null?[[T.cK-1440,T.cD],[T.cK,T.cD+1440]]:[]}return []}
  function windows(k,name,sc){const iso=DAYS[k]&&DAYS[k].iso;if(!iso)return [];const T=full(iso,sc!=null?placeSc(sc,k):placeDay(k));return WIN.includes(name)?winOf(T,name):need(T,name)||[]}

  // ---------- Real light / Any time
  // 2.6 (P38, Arsh Dec 21): Real light is opt-in per scene. EXT Magic Hour and EXT Dusk start as Real light; every other scene
  // starts as Any time until someone switches it (INT scenes can be switched too). Any time = no light check.
  const real=s=>s.rl?s.rl==='real':(/EXT/.test(s.ie||'')&&/^(MAGIC HOUR|DUSK)$/.test(String(s.dn||'').trim().toUpperCase()));
  // the window a scene's own D/N asks for, when it needs real light.
  // Light that comes twice a day passes in either one, first the morning's, then the evening's (GS82, as the approved mock; Arsh, Dec 28):
  // Magic Hour = the golden hours; Dusk and Dawn = civil dawn to sunrise, or sunset to civil dusk;
  // Sunrise and Sunset = civil dawn to the end of golden hour, or the start of golden hour to civil dusk.
  // Morning = sunrise to 11:00 AM; Afternoon = 12:00 PM to 44 min before sunset; Late Afternoon = 135 to 14 min before sunset;
  // Evening = sunset to the end of nautical twilight (her Dec 21 answer).
  const TWICE=/^(MAGIC HOUR|DUSK|DAWN|SUNSET|SUNRISE)$/,CONTD=/^(CONTINUOUS|SAME|LATER|MOMENTS LATER)$/;
  const HOURS=/^(MORNING|AFTERNOON|LATE AFTERNOON)$/;
  function need(T,dn){const w=(a,b)=>a!=null&&b!=null&&b>a?[[a,b]]:null,two=(a,b)=>{const r=(a||[]).concat(b||[]);return r.length?r:null};
    switch(String(dn||'').trim().toUpperCase()){case 'DAY':return w(T.rise,T.set);
      case 'MORNING':return w(T.rise,660);case 'AFTERNOON':return T.set==null?null:w(720,T.set-44);case 'LATE AFTERNOON':return T.set==null?null:w(T.set-135,T.set-14);
      case 'SUNRISE':case 'SUNSET':return two(w(T.cD,T.gE),w(T.gS,T.cK));case 'DAWN':case 'DUSK':return two(w(T.cD,T.rise),w(T.set,T.cK));
      case 'MAGIC HOUR':return two(w(T.bD,T.gE),w(T.gS,T.bS));
      case 'EVENING':return w(T.set,T.nK);
      case 'NIGHT':return T.cK!=null&&T.cD!=null?[[T.cK-1440,T.cD],[T.cK,T.cD+1440]]:null}return null}
  // Sunrise and Sunset can be cheated: outside their light they WARN (the scene's own checks only). Everything else FAILs.
  const CHEAT=/^(SUNRISE|SUNSET)$/;
  const LIT=['DAY','MORNING','AFTERNOON','LATE AFTERNOON','SUNRISE','DAWN','SUNSET','MAGIC HOUR','DUSK','EVENING','NIGHT'];
  const m24=m=>((Math.round(m)%1440)+1440)%1440;
  // the light a scene asks for: a CONTINUOUS scene's is the scene's it continues from, as its strip color is (Arsh, Dec 28)
  function litDn(sc){const dn=k=>String((S[k]||{}).dn||'').trim().toUpperCase();if(!CONTD.test(dn(sc)))return dn(sc);const K=Object.keys(S).filter(k=>!S[k].cut||k===String(sc)).sort(scCmp);
    for(let i=K.indexOf(String(sc))-1;i>=0;i--)if(!CONTD.test(dn(K[i])))return dn(K[i]);return ''}
  /* Light From and Light Until (Arsh, Dec 20) are the scene's own Scene between rule, its only home. While that rule is on, it is the light
     the scene needs, in place of its D/N. An end left blank is the D/N's own: val or to is null in the rule. */
  const typedRule=sc=>typeof RULES==='undefined'?null:RULES.find(r=>r.type==='Scene between'&&r.on!==false&&String(r.subj)===String(sc))||null;
  function between(r,W){if(r.val!=null&&r.to!=null)return [[r.val,r.to>r.val?r.to:r.to+1440]];return (W&&W.length?W:[[0,1440]]).map(([p,q])=>[r.val!=null?r.val:p,r.to!=null?r.to:q]).filter(([p,q])=>q>p)}
  const dayW=(sc,d)=>{const iso=DAYS[d]&&DAYS[d].iso,pl=iso&&placeSc(sc,d);return pl&&pl.lat!=null&&pl.tz?need(full(iso,pl),litDn(sc))||[]:[]};
  const betweenTxt=r=>r.val!=null&&r.to!=null?`between ${clock(r.val)} and ${clock(r.to)}`:r.val!=null?`from ${clock(r.val)}`:`until ${clock(r.to)}`;
  // typed in Shoot Time: writes that rule, and takes it away when both ends are blank
  function typeLight(sc,k,v){v=String(v||'').trim();const m=v?toClock(v):null;if(v&&m==null){toast('Type a time like 4:15 PM');render();return}
    let r=RULES.find(x=>x.type==='Scene between'&&String(x.subj)===String(sc)&&x.on!==false);if(!r){if(m==null)return;r={id:Math.max(0,...RULES.map(x=>x.id))+1,type:'Scene between',subj:String(sc),val:null,to:null,must:true,why:'',on:true,acc:false};RULES.push(r)}
    r[k]=m;if(r.val==null&&r.to==null)RULES=RULES.filter(x=>x!==r);render()}
  // the two fields: typed = solid, worked out from the D/N = dashed
  function lightFields(sc){const s=S[sc],r=typedRule(sc);if(!s||!real(s)&&!r)return '';const d=dayOf(BOARD,sc)||Object.keys(DAYS)[0],W=d?dayW(sc,d):[];
    return [['val','Light From',0],['to','Light Until',1]].map(([k,l,i])=>{const v=r&&r[k]!=null?clock(r[k]):'',ph=W.map(w=>clock(m24(w[i])));const p=ph.length>1&&ph.every(x=>x.slice(-2)===ph[0].slice(-2))?ph.map((x,j)=>j<ph.length-1?x.slice(0,-3):x).join(' or '):ph.join(' or ');
      return `<div class="ef sk-lfu"><label for="lf-${k}">${l}</label><input id="lf-${k}" class="${v?'':'wko'}" value="${v}" placeholder="${p||'Not Set'}" onchange="GroveSun.typeLight('${sc}','${k}',this.value)"></div>`}).join('')}
  const betweenW=(r,d,sc)=>between(r,dayW(sc!=null?sc:r.subj,d));
  // the windows a scene needs on a day, for the Light view: typed ones first
  function needs(sc,d){const r=typedRule(sc);return r?betweenW(r,d,sc):dayW(sc,d)}
  // Morning or Evening: which of the two a scene is using. '' when its light comes once, or it is outside both
  function halfIn(dn,W,a,b){if(!TWICE.test(dn))return '';const w=(W||[]).find(x=>inWin([x],a,b));return !w?'':(w[0]+w[1])/2<720?'Morning':'Evening'}
  function half(sc,d,a,b){if(!S[sc]||!real(S[sc])||typedRule(sc)||!TWICE.test(litDn(sc)))return '';return halfIn(litDn(sc),dayW(sc,d),a,b)}
  const winTxt=W=>[...new Set(W.map(([p,q])=>clock(m24(p))+' – '+clock(m24(q))))].join(' or ');
  // one scene's light on one shoot day, run from a to b (minutes from midnight). null = no check (Any time, or a D/N with no light).
  // st: PASS / FAIL / WARN / NS (Not Checked: the light can't be worked out, no shoot date or no place).
  function check(sc,d,a,b){const s=S[sc];if(!s||!real(s)||typedRule(sc))return null;const dn=litDn(sc);if(!LIT.includes(dn))return null;
    let cheat=CHEAT.test(dn);const nm=dn.toLowerCase(),iso=DAYS[d]&&DAYS[d].iso;
    if(!iso)return {st:'NS',cheat,dn,why:'Set the first shoot day in the Calendar to work out the light'};
    const pl=placeSc(sc,d);if(!pl||pl.lat==null||pl.lng==null||isNaN(+pl.lat)||!pl.tz)return {st:'NS',cheat,dn,why:noPlace(sc)};
    const T=full(iso,pl),W=need(T,dn);if(!W||!W.length)return {st:'NS',cheat,dn,why:`No ${nm} at ${pl.label||'this place'} on this date`};
    const ok=inWin(W,a,b),hf=ok?halfIn(dn,W,a,b):'';
    // Morning, Afternoon and Late Afternoon can be cheated while the sun is up; after dark they fail (Arsh, Dec 28)
    if(!ok&&HOURS.test(dn)&&T.rise!=null&&T.set!=null&&inWin([[T.rise,T.set]],a,b))cheat=true;
    return {st:ok?'PASS':cheat?'WARN':'FAIL',cheat,dn,half:hf,win:winTxt(W),place:pl.label||'',a,b,
      why:`Runs ${clock(m24(a))} – ${clock(m24(b))}${hf?`, the ${hf.toLowerCase()}’s ${nm}`:''}; ${nm} is ${winTxt(W)}${pl.label?' at '+pl.label:''}`}}
  // one answer for the Light view and the light fixes: typed times first, then the D/N. null = nothing to check
  function status(sc,d,a,b){const r=typedRule(sc);if(!r)return check(sc,d,a,b);const W=betweenW(r,d,sc);return {st:!W.length?'NS':inWin(W,a,b)?'PASS':r.must===false?'WARN':'FAIL',rule:r,a,b}}
  // a scene's light across the days it's on (split parts are checked on their own day); worst result first
  const RK={FAIL:4,WARN:3,NS:2,PASS:1};
  function sceneCheck(L,sc){const out=[];for(const d in L){const rows=(L[d].rows||[]).filter(r=>r.t==='STRIP'&&String(r.sc)===String(sc));if(!rows.length)continue;
      const r=check(sc,d,Math.min(...rows.map(x=>x.start)),Math.max(...rows.map(x=>x.end)));if(r)out.push(Object.assign({day:+d},r))}
    return out.sort((x,y)=>RK[y.st]-RK[x.st])}
  // the latest a day can wrap "by SUNSET" or "by DUSK": civil dusk, never sunset + 30 min. null = can't be worked out (no date).
  function wrapLim(d,val){const D=DAYS[d];if(!D)return null;if(String(val).toUpperCase()==='DUSK'){if(!D.iso)return null;const T=full(D.iso,placeDay(d));return T.cK!=null?T.cK:null}
    if(D.iso){const T=full(D.iso,placeDay(d));if(!D.sunManual)return T.set!=null?T.set:null}return D.sunManual?D.sunset:null}
  const inWin=(W,a,b)=>W.some(([p,q])=>(a>=p-1&&b<=q+1)||(a+1440>=p-1&&b+1440<=q+1)||(a-1440>=p-1&&b-1440<=q+1));
  // real-light scenes sitting outside their light, on a metrics() result
  function misfits(m){const out=[];for(const d in m.days){const iso=DAYS[d]&&DAYS[d].iso;if(!iso)continue;const seen={};
      for(const r of m.days[d].rows){if(r.t!=='STRIP'||!S[r.sc]||!real(S[r.sc]))continue;(seen[r.sc]=seen[r.sc]||[r.start,r.end])[1]=r.end}
      for(const sc in seen){const W=needs(sc,d);if(W.length&&!inWin(W,seen[sc][0],seen[sc][1]))out.push(sc)}}
    return out}

  // ---------- the Light calculator
  let LC=null;
  const PH=[['Night','#15161c','#fff'],['Astronomical twilight','#262a45','#fff'],['Nautical twilight','#36477a','#fff'],['Blue hour','#4d72b8','#fff'],['Golden hour','#e9a53a','#111'],['Daylight','#f7e9b4','#111']];
  const SAY={'Night':'Full dark. Everything is lit.','Astronomical twilight':'Dark to the eye. Everything is lit.','Nautical twilight':'Horizon and shapes show. Faces and action need lights.',
    'Blue hour':'Enough to see and move. Cool, even, low light.','Golden hour':'Low, warm, soft sun. Long shadows.','Daylight':'Full natural light.'};
  function phases(T){const cut=[[T.aD,1],[T.nD,2],[T.cD,3],[T.bD,4],[T.gE,5],[T.gS,4],[T.bS,3],[T.cK,2],[T.nK,1],[T.aK,0]];
    const out=[];let cur=0,at=-1440;const known=cut.filter(c=>c[0]!=null);
    if(T.none)return [];if(!known.length)return [{p:0,a:0,b:1440}];
    // before the first known moment the phase is one step darker than what that moment begins
    cur=Math.max(0,Math.min(5,known[0][1]+(cut.indexOf(known[0])<5?-1:1)));at=Math.min(0,known[0][0]);
    for(const [t,p] of known){if(t>at)out.push({p:cur,a:at,b:t});cur=p;at=Math.max(at,t)}
    out.push({p:cur,a:at,b:Math.max(1440,at)});return out.filter(x=>x.b>x.a)}
  function placeOpts(){const o=cities().map(x=>['c:'+x.q,x.q]);if(!o.length||LC.pk==='p')o.unshift(['p','']);for(const n of Object.keys(LOCS).sort())if(addrPlace(n))o.push(['l:'+n,n]);if(LC&&LC.typed)o.push(['t',LC.typed.name]);return o}
  function curPlace(){if(LC.pk==='t'&&LC.typed)return LC.typed;if(LC.pk.startsWith('l:'))return addrPlace(LC.pk.slice(2))||NONE;if(LC.pk.startsWith('c:'))return cities().find(x=>x.q===LC.pk.slice(2))||NONE;return NONE}
  const pkOf=p=>!p||p.lat==null&&!p.q?'p':p.n?'l:'+p.n:'c:'+p.q;
  // where the place shown is changed: the location's address, or the city in Settings
  function placeLink(){if(LC.pk==='t')return '';if(LC.pk.startsWith('l:'))return `<button type="button" class="ggo" title="Locations" onclick="GroveSun.toLoc()">Change in Locations</button>`;return toSet(cities().length?'Change in Settings':'Add a City in Settings')}
  function toLoc(){const n=LC&&LC.pk.slice(2);close();if(n&&window.GroveGo)GroveGo.to('loc','Shooting Locations','#gpl-address',{run:['GrovePeople.pickLoc',n]})}
  function open(){const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b);const k=(typeof selDay!=='undefined'&&selDay)||(selSc&&dayOf(BOARD,selSc))||(schTab==='Day Schedule'&&dsDay)||ks.find(x=>DAYS[x].iso)||null;
    const iso=(k&&DAYS[k]&&DAYS[k].iso)||(typeof calSel!=='undefined'&&calSel)||dIso(new Date());LC={iso,pk:pkOf(k?placeDay(k):prodPlace()),at:'',typed:null};draw()}
  function close(){LC=null;const o=document.getElementById('sunov');if(o)o.remove()}
  function draw(){if(!LC)return;let o=document.getElementById('sunov');if(!o){o=document.createElement('div');o.id='sunov';o.className='sunov';o.onmousedown=ev=>{if(ev.target===o)close()};document.body.appendChild(o)}
    const pl=curPlace(),T=full(LC.iso,pl),P_=phases(T);const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b).filter(k=>DAYS[k].iso);
    const c=m=>m==null?'—':clock(((m%1440)+1440)%1440);const len=(a,b)=>a!=null&&b!=null&&b>a?dur(b-a):'—';
    const band=P_.map(x=>{const a=Math.max(0,x.a),b=Math.min(1440,x.b);return b>a?`<i style="left:${a/14.4}%;width:${(b-a)/14.4}%;background:${PH[x.p][1]}" title="${PH[x.p][0]}"></i>`:''}).join('');
    const at=toClock(LC.at);let now='';
    if(at!=null){const ph=P_.find(x=>at>=x.a&&at<x.b)||P_.at(-1);const name=PH[ph.p][0];let left='';
      if(T.cD!=null&&T.cK!=null){if(at<T.cD)left=`Natural light in ${dur(T.cD-at)}`;else if(at<T.cK)left=`${dur(T.cK-at)} of natural light left`+(T.set!=null&&at<T.set?` · sunset in ${dur(T.set-at)}`:'');else left=`Lights needed · natural light in ${dur(T.cD+1440-at)}`}
      now=`<div class="sunnow"><b>${e(name)}</b><span>${e(SAY[name])}</span><span>${left}</span></div>`}
    const kv=[['First light to work by',c(T.cD)],['Sunrise',c(T.rise)],['Sunset',c(T.set)],['Lights needed by',c(T.cK)],['Full dark',c(T.aK)],['Daylight',len(T.rise,T.set)]];
    o.innerHTML=`<div class="sunbox" role="dialog" aria-label="Light Times"><div class="sunhd"><h2>Light Times</h2><button class="x" aria-label="Close" onclick="GroveSun.close()">✕</button></div>
     <div class="sunin">${ks.length?`<label>Shoot day<select onchange="GroveSun.day(this.value)"><option value=""></option>${ks.map(k=>`<option value="${k}" ${DAYS[k].iso===LC.iso?'selected':''}>Day ${k}</option>`).join('')}</select></label>`:''}
      <label>Date<input type="date" value="${LC.iso}" onchange="if(this.value)GroveSun.set('iso',this.value)"></label>
      <label>Place<select onchange="GroveSun.set('pk',this.value)">${placeOpts().map(([v,l])=>`<option value="${e(v)}" ${v===LC.pk?'selected':''}>${e(l)}</option>`).join('')}</select></label>
      ${(x=>x?`<span class="sunpl">${x}</span>`:'')(placeLink())}
      <label>Another Place<input placeholder="Town, State" onchange="GroveSun.typed(this.value)"></label>
      <label>At<input placeholder="5:15 PM" value="${e(LC.at)}" style="width:86px" onchange="GroveSun.set('at',this.value)"></label></div>
     ${now}
     <div class="sunband">${band}${at!=null?`<u style="left:${at/14.4}%"></u>`:''}</div><div class="sunax"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>12 AM</span></div>
     <div class="sunkv">${kv.map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
     <table class="suntb"><thead><tr><th></th><th>From</th><th>To</th><th>Length</th><th>Light</th></tr></thead><tbody>${P_.map(x=>{const n=PH[x.p][0];return `<tr><td><i style="background:${PH[x.p][1]}"></i><b>${n}</b></td><td>${x.a<=0&&x===P_[0]?'—':c(x.a)}</td><td>${x.b>=1440&&x===P_.at(-1)?'—':c(x.b)}</td><td>${x===P_[0]||x===P_.at(-1)?'—':dur(x.b-x.a)}</td><td>${SAY[n]}</td></tr>`}).join('')}</tbody></table>
     <table class="suntb sunmo"><thead><tr><th>Morning</th><th></th><th>Evening</th><th></th></tr></thead><tbody>${[['Astronomical dawn',T.aD,'Golden hour starts',T.gS],['Nautical dawn',T.nD,'Sunset',T.set],['Civil dawn · blue hour starts',T.cD,'Blue hour starts',T.bS],['Blue hour ends',T.bD,'Civil dusk · blue hour ends',T.cK],['Sunrise',T.rise,'Nautical dusk',T.nK],['Golden hour ends',T.gE,'Astronomical dusk',T.aK]].map(r=>`<tr><td>${r[0]}</td><td><b>${c(r[1])}</b></td><td>${r[2]}</td><td><b>${c(r[3])}</b></td></tr>`).join('')}</tbody></table></div>`}
  const setLC=(k,v)=>{if(!LC)return;LC[k]=v;draw()};
  function dayLC(k){if(!LC||!k||!DAYS[k])return;LC.iso=DAYS[k].iso||LC.iso;LC.pk=pkOf(placeDay(k));draw()}
  function typedLC(v){if(!LC||!v.trim())return;geocode(v).then(g=>{if(!LC)return;if(g){LC.typed={lat:g.lat,lng:g.lng,tz:zoneOf(g.tz,g.lng,g.name),name:g.name,label:g.name};LC.pk='t';draw()}else toast('Place not found. Try "Town, State".')})}

  // ---------- suggestions
  let SG={key:null,groups:[]},sugList=[];const sgOpen={};
  const locCh=m=>{let n=0;for(const d in m.days){let last=null;for(const r of m.days[d].rows){if(r.t!=='STRIP'||!S[r.sc]||!S[r.sc].loc)continue;const l=S[r.sc].loc;if(last!=null&&l!==last)n++;last=l}}return n};
  const maxLen=m=>Math.max(0,...Object.values(m.days).map(x=>x.len));
  const sumCD=m=>Object.values(m.castDays||{}).reduce((a,x)=>a+x,0);
  const span=m=>{let n=0;for(const d in m.days)for(const c in m.days[d].cast){const x=m.days[d].cast[c];n+=Math.max(0,x.out-x.call)}return n};
  function build(){const base={BOARD};const bm=onBoard(BOARD,()=>measure(true));const b={loc:locCh(bm),max:maxLen(bm),cd:sumCD(bm),span:span(bm),mis:misfits(bm)};
    const G={bal:[],loc:[],cd:[],span:[],light:[],hold:[]},FX=window.GroveFix,gone=d=>!!FX&&FX.shot(d);
    // days between someone's first and last that they don't work
    const ds=Object.keys(BOARD).map(Number).sort((a,c)=>a-c),holds=m=>{const o={};for(const c in m.castDays){const w=ds.map((d,i)=>(m.days[d]||{cast:{}}).cast[c]?i:-1).filter(i=>i>=0);o[c]=w.length?w.at(-1)-w[0]+1-w.length:0}return o},h0=holds(bm),lim=P.maxDay*60,over=ds.filter(d=>!gone(d)&&bm.days[d]&&bm.days[d].len>lim);
    const consider=(st,mv)=>{const m=onBoard(st,()=>measure(true));const nf=m.res.filter(r=>!bm.res.some(q=>q.text===r.text));
      // never offered: a new failure of anything but an Avoid rule
      if(nf.some(r=>{const q=RULES.find(u=>ruleText(u)===r.text);return !q||q.must!==false}))return;
      const mis=misfits(m);const newMis=mis.filter(x=>!b.mis.includes(x));
      const lc=locCh(m),mx=maxLen(m),cd=sumCD(m),sp=span(m);const fx=effects(bm,m,mv,nf);
      const push=(g,gain,head)=>G[g].push(Object.assign({gain,head,fx,side:fx.length},mv));
      if(b.mis.length-mis.length>0&&!newMis.length){const fixed=b.mis.filter(x=>!mis.includes(x));push('light',fixed.length*100-fx.length,`puts Sc ${fixed.join(', ')} inside ${fixed.length>1?'their':'its'} light`)}
      if(newMis.length)return;                       // no other idea may push a real-light scene out of its light
      const un=over.filter(d=>m.days[d].len<=lim);if(un.length)push('bal',5000+un.length*100-fx.length,`Day ${un.join(', ')} back under ${P.maxDay} hours`);
      if(mv.sw!=null){const h=holds(m),tot=(x,q)=>Object.keys(q).reduce((a,c)=>a+(x.castDays[c]||0)+q[c],0),L=Object.keys(h0).filter(c=>h[c]<h0[c]&&(m.castDays[c]||0)<=(bm.castDays[c]||0));if(L.length&&tot(m,h)<tot(bm,h0))push('hold',L.reduce((a,c)=>a+h0[c]-h[c],0)*100-fx.length,L.map(c=>`${castName(CAST[c].ch)}, ${h0[c]-h[c]} fewer hold day${h0[c]-h[c]===1?'':'s'}`).join(' · '))}
      if(mv.to!==mv.from){
        if(b.max-mx>=15&&lc<=b.loc)push('bal',b.max-mx,`longest day ${dur(b.max-mx)} shorter`);
        if(b.cd-cd>=1){const who=Object.keys(bm.castDays).filter(c=>(bm.castDays[c]||0)>(m.castDays[c]||0)).map(c=>CAST[c]?castName(CAST[c].ch):'#'+c);push('cd',(b.cd-cd)*100-fx.length,`${listAnd(who)} work${who.length===1?'s':''} one day fewer`)}}
      if(b.loc-lc>=1&&mx<=Math.max(b.max,P.maxDay*60))push('loc',(b.loc-lc)*100-fx.length,`${b.loc-lc} fewer location change${b.loc-lc===1?'':'s'}`);
      if(mv.to===mv.from&&b.span-sp>=30&&lc<=b.loc)push('span',b.span-sp,`cast on set ${dur(b.span-sp)} less in total`)};
    const ks=Object.keys(base.BOARD).map(Number).sort((a,c)=>a-c);let n=0;const CAP=900;
    for(const from of ks){if(gone(from))continue;const rows=base.BOARD[from];const strips=rows.map((r,i)=>[r,i]).filter(([r])=>r.t==='STRIP'&&!r.pt);
      for(const [r,i] of strips){
        for(const to of ks){if(to===from||n>=CAP||gone(to))continue;n++;const st=boardWith(from,to);const [x]=st[from].splice(i,1);const R=st[to];const w=R.findIndex(q=>q.t==='WRAP');R.splice(w<0?R.length:w,0,x);consider(st,{sc:String(r.sc),from,to})}
        for(const [r2,j] of strips){if(r2===r||n>=CAP)continue;for(const aft of [0,1]){if((aft?j+1:j)===i||(aft?j+1:j)===i+1)continue;n++;const st=boardWith(from);const R=st[from];const [x]=R.splice(i,1);const k=R.findIndex(q=>q.t==='STRIP'&&String(q.sc)===String(r2.sc)&&!q.pt);R.splice(k+aft,0,x);consider(st,{sc:String(r.sc),from,to:from,ref:String(r2.sc),aft})}}}}
    if(FX){// two scenes trade days, each into the other's place. As many as can be tried in about a second
      const t0=performance.now();onBoard(BOARD,()=>measure(true));const TC=Math.min(700,Math.max(60,Math.round(900/Math.max(.5,performance.now()-t0))));let t=0;const A={},auto=FX.movesIn(BOARD),at=r=>String(r.sc);
      for(const d of ks)if(!gone(d))A[d]=FX.apart(d,BOARD[d]);const D=Object.keys(A).map(Number);
      for(const a of D)for(const b of D){if(b<=a)continue;for(const x of A[a].items)for(const y of A[b].items){if(x.t!=='STRIP'||y.t!=='STRIP'||x.pt||y.pt||t>=TC)continue;t++;const B={[a]:FX.join(A[a],A[a].items.map(r=>r===x?y:r),auto),[b]:FX.join(A[b],A[b].items.map(r=>r===y?x:r),auto)};consider(Object.assign({},BOARD,B),{sc:at(x),sw:at(y),from:a,to:b,B})}}
      // one day in another order: less waiting for its cast
      const len=FX.lens();for(const d of D){const I=A[d].items;if(I.length<3||I.length>6)continue;const perms=l=>l.length<2?[l]:l.flatMap((x,i)=>perms([...l.slice(0,i),...l.slice(i+1)]).map(p=>[x,...p])),wait=R=>{const c={};let meal=null,late=0;for(const q of R){if(q.r.t==='MEAL'&&meal==null)meal=q.s-R[0].s;if(q.r.t==='STRIP'){if(meal!=null)late=1;for(const k of rowCast(q.r)){(c[k]=c[k]||[q.s,q.e])[1]=q.e}}}return {n:Object.values(c).reduce((a,x)=>a+x[1]-x[0],0),meal,late}},R0=FX.run(BOARD[d],d,DAYS[d].call,len),w0=wait(R0);
        const L=[];for(const p of perms(I)){const rows=FX.join(A[d],p,auto),w=wait(FX.run(rows,d,DAYS[d].call,len));if(w0.n-w.n<45||w0.meal!=null&&(w.meal<Math.min(150,w0.meal)||w0.late&&!w.late))continue;L.push([w0.n-w.n,rows])}
        for(const [v,rows] of L.sort((x,y)=>y[0]-x[0]).slice(0,5)){const n0=G.span.length;consider(Object.assign({},BOARD,{[d]:rows}),{sc:at(rows.find(r=>r.t==='STRIP')),from:d,to:d,order:1,B:{[d]:rows}});if(G.span.length>n0)break}}
      // a scene outside its light, by a way that breaks nothing (the Light view's own)
      for(const sc of b.mis){const d=dayOf(BOARD,sc);if(gone(d)||G.light.some(x=>x.sc===String(sc)))continue;const p=FX.plans(sc,d).flatMap(q=>Object.values(q.best)).filter(q=>!q.why.length).sort((x,y)=>x.c-y.c)[0];if(!p)continue;const m=FX.test(p.B,p.calls,()=>measure(true)),mv={sc:String(sc),from:d,to:p.d,lk:p.k,B:p.B,calls:p.calls},fx=effects(bm,m,mv,[]);if(p.calls[p.d]!==DAYS[p.d].call)fx.unshift(`Day ${p.d} Crew Call <s>${clock(DAYS[p.d].call)}</s> → <b>${clock(p.calls[p.d])}</b>`);G.light.push(Object.assign({gain:90,side:fx.length,fx,head:`puts Sc ${sc} inside its light`},mv))}}
    const top=(a)=>{a.sort((x,y)=>y.gain-x.gain||x.side-y.side);const seen=new Set(),out=[];for(const x of a){const k=x.sc+'>'+x.to+(x.ref||'')+x.aft+(x.sw||'')+(x.order||'');if(seen.has(x.sc)||seen.has(k))continue;seen.add(x.sc);out.push(x);if(out.length>=3)break}return out};
    return [['Light',top(G.light)],['Fewer Hold Days',top(G.hold)],['Balance days',top(G.bal)],['Fewer location changes',top(G.loc)],['Fewer cast work days',top(G.cd)],['Shorter cast days',top(G.span)]]}
  function effects(bm,m,mv,nf){const fx=[];const ds=[...new Set([mv.from,mv.to])];
    for(const d of ds){const a=bm.days[d],c=m.days[d];if(a&&c&&a.len!==c.len)fx.push(`Day ${d} runs <s>${hm(a.len)}</s> → <b>${hm(c.len)}</b>, ${dur(Math.abs(c.len-a.len))} ${c.len>a.len?'longer':'shorter'}${c.len>P.maxDay*60?' <b class="bad">over the limit</b>':''}`)}
    for(const k in CAST)for(const d of ds){const p=(bm.days[d]||{cast:{}}).cast[k],q=(m.days[d]||{cast:{}}).cast[k];
      if(p&&q&&(p.call!==q.call||p.out!==q.out))fx.push(`${e(castName(CAST[k].ch))}'s Day ${d}: ${clock(p.call)} – ${clock(p.out)} → <b>${clock(q.call)} – ${clock(q.out)}</b>`);else if(!p&&q)fx.push(`${e(castName(CAST[k].ch))} now works Day ${d}`);else if(p&&!q)fx.push(`${e(castName(CAST[k].ch))} no longer works Day ${d}`)}
    for(const r of nf)fx.push(`<b class="bad">Goes against:</b> ${e(r.text)}`);for(const r of bm.res.filter(r=>!m.res.some(q=>q.text===r.text)))fx.push(`<b class="good">Now passes:</b> ${e(r.text)}`);
    return fx}
  // the same suggestions as records, for the Schedule's own page: [name, [{x, i: its place for sug(i)}]]
  function sugData(E){const key=dataSnap();if(SG.key!==key){let g=[];try{g=build()}catch(x){console.error(x);g=[]}SG={key:dataSnap(),groups:g}}sugList=[];return SG.groups.filter(x=>x[1].length).map(([n,l])=>[n,l.map(x=>({x,i:sugList.push(x)-1}))])}
  function sugHTML(E){const key=dataSnap();if(SG.key!==key){let g=[];try{g=build()}catch(x){console.error(x);g=[]}SG={key:dataSnap(),groups:g}}
    sugList=[];const G=SG.groups.filter(x=>x[1].length);
    if(!G.length)return `<div class="hempty">Nothing to suggest.</div>`;
    return G.map(([name,list])=>`<details class="sugg" ${sgOpen[name]?'open':''} ontoggle="GroveSun.tog('${name}',this.open)"><summary>${name}<b>${list.length}</b></summary>${list.map(x=>{const i=sugList.push(x)-1;
      const what=x.to!==x.from?`Move Sc ${e(x.sc)} from Day ${x.from} to Day ${x.to}`:`Day ${x.from}: shoot Sc ${e(x.sc)} ${x.aft?'after':'before'} Sc ${e(x.ref)}`;
      return `<div class="sugc"><div class="sugh"><b>${what}</b> · ${x.head}</div>${x.fx.length?`<div class="sugsub">Also changes</div><ul>${x.fx.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}
       <div class="sugb"><button class="btn sm" onclick="GroveSun.sug(${i},true)">Preview as a scenario</button><button class="btn sm or" onclick="GroveSun.sug(${i},false)">Apply</button></div></div>`}).join('')}</details>`).join('')}
  function place(sc,ref,aft){const d=dayOf(BOARD,sc);if(!d||dayOf(BOARD,ref)!==d)return;const R=BOARD[d];const i=R.findIndex(r=>r.t==='STRIP'&&r.sc==sc);const [x]=R.splice(i,1);const k=R.findIndex(r=>r.t==='STRIP'&&r.sc==ref);R.splice(k+(aft?1:0),0,x)}
  function sug(i,asScn){const x=sugList[i];if(!x)return;if(asScn&&!SCN)newScenario();
    if(x.B){for(const d in x.B)BOARD[d]=x.B[d].map(r=>Object.assign({},r));for(const d in x.calls||{})DAYS[d].call=x.calls[d];render()}else    if(x.to!==x.from)moveTo(x.sc,x.to,'last');else{place(x.sc,x.ref,x.aft);render()}
    if(asScn){schTab='Board';scnOpen=true;render()}else toast('Done. ⌘Z undoes it.')}

  // ---------- keyboard shortcuts on the stripboard (Mac keys)
  const KEYS=[['↑ ↓','Previous or next row'],['⌥ ↑ ↓','Move the scene or banner up or down'],['⌥ ← →','Move it to the day before or after'],['⇧ ⌥ ← →','Move it a week'],['[ ]','Previous or next scene, banner or day while its panel is open'],['⇧ ↑ ↓','Add the scene above or below to the selection'],['Return','Edit the scene, banner or day'],['Delete','Unschedule the scene · delete the banner'],['L','Light Times'],['⌘ Z · ⇧ ⌘ Z','Undo · Redo'],['Esc','Close'],['?','This list']];
  function keys(){let o=document.getElementById('sunov');if(o&&o.dataset.k){close();return}close();o=document.createElement('div');o.id='sunov';o.className='sunov';o.dataset.k=1;o.onmousedown=ev=>{if(ev.target===o)close()};
    o.innerHTML=`<div class="sunbox keys" role="dialog" aria-label="Keyboard shortcuts"><div class="sunhd"><h2>Keyboard Shortcuts</h2><button class="x" aria-label="Close" onclick="GroveSun.close()">✕</button></div><table class="suntb"><tbody>${KEYS.map(([k,t])=>`<tr><td><b>${k}</b></td><td>${t}</td></tr>`).join('')}</tbody></table></div>`;document.body.appendChild(o)}
  const typing=()=>{const a=document.activeElement;return !!a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT'||a.isContentEditable)};
  const order=()=>{const o=[];for(const d of Object.keys(BOARD).map(Number).sort((a,b)=>a-b))for(const r of BOARD[d])if(r.t==='STRIP'&&!o.includes(String(r.sc)))o.push(String(r.sc));return o};
  const show=sc=>requestAnimationFrame(()=>{const el=document.querySelector(`tr.strip[data-sc="${CSS.escape(String(sc))}"]`);if(el)el.scrollIntoView({block:'nearest'})});
  function nudge(sc,dir){const d=dayOf(BOARD,sc);if(!d)return;const R=BOARD[d];const i=R.findIndex(r=>r.t==='STRIP'&&r.sc==sc);const lo=Math.max(1,R.findIndex(r=>r.t!=='DAY')),w=R.findIndex(r=>r.t==='WRAP'),hi=(w<0?R.length:w)-1;
    const ks=Object.keys(BOARD).map(Number).sort((a,b)=>a-b),n=ks[ks.indexOf(d)+dir];const j=i+dir;
    if(j<lo||j>hi||(R[j]&&(R[j].t==='PREP'||R[j].t==='DAY'))){if(n==null)return;const [x]=R.splice(i,1);const T=BOARD[n];if(dir>0){const p=T.findIndex(r=>r.t==='STRIP');const q=T.findIndex(r=>r.t==='WRAP');T.splice(p>=0?p:(q<0?T.length:q),0,x)}else{const q=T.findIndex(r=>r.t==='WRAP');T.splice(q<0?T.length:q,0,x)}}
    else{const [x]=R.splice(i,1);R.splice(j,0,x)}
    render();show(sc)}
  /* a week from day d (K23): the shoot day nearest to seven days away in that direction, or, before there are dates, as many shoot days as
     the working week has. null when there is none that way */
  function weekDay(d,dir){const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b),i=ks.indexOf(+d);const L=dir>0?ks.slice(i+1):ks.slice(0,Math.max(0,i)).reverse();if(!L.length)return null;const at=k=>DAYS[k]&&DAYS[k].iso?Date.parse(DAYS[k].iso+'T12:00:00Z')/864e5:null,a=at(d);
    if(a!=null&&L.every(k=>at(k)!=null)){const to=a+7*dir;let b=L[0];for(const k of L)if(Math.abs(at(k)-to)<Math.abs(at(b)-to))b=k;return b}
    const n=(P.cal&&P.cal.week||[]).filter(Boolean).length||5;return L[Math.min(n,L.length)-1]}
  function toDay(list,dir,week){const ks=Object.keys(BOARD).map(Number).sort((a,b)=>a-b);const d=dayOf(BOARD,list[0]);const n=d?(week?weekDay(d,dir):ks[ks.indexOf(d)+dir]):(dir>0?ks[0]:null);if(n==null)return;
    if(list.length>1)moveMany(list,n,'last');else moveTo(list[0],n,'last');render();show(list[0])}
  document.addEventListener('keydown',ev=>{
    if(ev.key==='Escape'&&document.getElementById('sunov')){close();return}
    if(typeof PROD==='undefined'||!PROD||page!=='Schedule'||schTab!=='Board'||typing()||(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.sk-spw'))||ev.metaKey||ev.ctrlKey)return;
    if(document.getElementById('sunov')||document.querySelector('.wrap').hidden)return;
    const k=ev.key;const done=()=>{ev.preventDefault();ev.stopPropagation()};
    // ? is the site-wide key list (grove-keys.js), which lists these Board keys too
    if((k==='l'||k==='L')&&!ev.altKey){done();open();return}
    const O=order();const many=MSEL.length?MSEL.map(String):null;
    // every row the Board shows, top to bottom: day header, then its banners and strips
    const R=[];const seen=new Set();for(const d of Object.keys(BOARD).map(Number).sort((a,b)=>a-b)){R.push({k:'day',d});if(window.GroveSched&&GroveSched.shut(d))continue;BOARD[d].forEach((r,i)=>{if(r.t==='STRIP'){const sc=String(r.sc);if(!seen.has(sc)){seen.add(sc);R.push({k:'sc',sc,d,i})}}else if(r.t!=='DAY'&&r.t!=='END')R.push({k:'ban',d,i,t:r.t})})}
    if(!R.length)return;
    const sb=typeof selB!=='undefined'&&selB&&BOARD[selB.d]&&BOARD[selB.d][selB.i]?selB:null;const sd=typeof selDay!=='undefined'&&selDay!=null&&BOARD[selDay]?+selDay:null;
    const cur=selSc!=null?String(selSc):(MSEL.length?String(MSEL.at(-1)):null);
    const at=cur!=null?R.findIndex(x=>x.k==='sc'&&x.sc===cur):sb?R.findIndex(x=>x.k==='ban'&&x.d==sb.d&&x.i==sb.i):sd!=null?R.findIndex(x=>x.k==='day'&&x.d===sd):-1;
    const rowEl=x=>x.k==='sc'?`tr.strip[data-sc="${CSS.escape(x.sc)}"]`:x.k==='ban'?`tr.ban[data-d="${x.d}"][data-i="${x.i}"]`:`tr.dh[data-day="${x.d}"]`;
    const see=x=>requestAnimationFrame(()=>{const el=document.querySelector('#main '+rowEl(x));if(el)el.scrollIntoView({block:'nearest'})});
    const go=x=>{MSEL=[];if(x.k==='sc')pick(x.sc);else if(x.k==='ban')pickBan(x.d,x.i);else pickDay(x.d);see(x)};
    const fixed=b=>b&&(b.t==='PREP'||b.t==='WRAP');
    if(k==='ArrowDown'||k==='ArrowUp'){const dir=k==='ArrowDown'?1:-1;
      if(ev.altKey){if(cur&&!many&&at>=0){done();nudge(cur,dir)}else if(sb&&!cur){done();const B=BOARD[sb.d],b=B[sb.i];if(fixed(b))return;
          const lo=Math.max(1,B.findIndex(r=>r.t!=='DAY'&&r.t!=='PREP')),w=B.findIndex(r=>r.t==='WRAP'),hi=(w<0?B.findIndex(r=>r.t==='END'):w)-1,j=sb.i+dir;
          if(j<lo||j>hi)return;B.splice(sb.i,1);B.splice(j,0,b);selB={d:sb.d,i:j};render();see({k:'ban',d:sb.d,i:j})}
        return}
      if(ev.shiftKey){if(!O.length)return;const i=cur?O.indexOf(cur):-1;const nx=i<0?O[dir>0?0:O.length-1]:O[i+dir];done();if(nx==null)return;
        if(!MSEL.length&&cur)MSEL.push(cur);if(!MSEL.includes(nx))MSEL.push(nx);msAnchor=nx;selSc=null;selB=null;selDay=null;render();show(nx);return}
      const nx=at<0?R[dir>0?0:R.length-1]:R[at+dir];done();if(nx)go(nx);return}
    if((k==='ArrowLeft'||k==='ArrowRight')&&ev.altKey){const dir=k==='ArrowRight'?1:-1;
      if(cur||many){done();toDay(many||[cur],dir,ev.shiftKey);return}
      if(sb){done();const B=BOARD[sb.d],b=B[sb.i];if(fixed(b))return;const ks=Object.keys(BOARD).map(Number).sort((a,b)=>a-b),n=ev.shiftKey?weekDay(sb.d,dir):ks[ks.indexOf(+sb.d)+dir];if(n==null)return;
        B.splice(sb.i,1);const T=BOARD[n];let w=T.findIndex(r=>r.t==='WRAP');if(w<0)w=T.findIndex(r=>r.t==='END');if(w<0)w=T.length;T.splice(w,0,b);selB={d:n,i:w};render();see({k:'ban',d:n,i:w})}
      return}
    // [ ] the scene, banner or day before or after the one whose panel is open (K21)
    if((k==='['||k===']')&&!ev.altKey&&!ev.shiftKey&&(cur||sb||sd!=null)&&!many&&window.GroveSched){done();GroveSched.step(k===']'?1:-1);return}
    if((k==='['||k===']')&&!ev.altKey&&!ev.shiftKey&&at>=0&&!many){const kd=R[at].k,L=R.filter(x=>x.k===kd),nx=L[L.indexOf(R[at])+(k===']'?1:-1)];done();if(nx)go(nx);return}
    // Return on a focused button presses it (Delete this day, Pick scenes…); only Return elsewhere jumps into the panel's first field
    if(k==='Enter'&&document.activeElement&&/^(BUTTON|A|SUMMARY)$/.test(document.activeElement.tagName))return;
    if(k==='Enter'&&!many&&(cur||sb||sd!=null)){const f=document.querySelector('#pp .pbody input:not([type=checkbox]), #pp .pbody textarea')||document.querySelector('#pp input:not([type=checkbox]):not([type=date]), #pp textarea');if(f){done();f.focus();if(f.select)f.select()}return}
    if(k==='Backspace'||k==='Delete'){
      if(cur&&!many&&dayOf(BOARD,cur)){done();moveToBone(cur);toast('Unscheduled. ⌘Z undoes it.');return}
      if(sb&&!cur&&!many){done();const B=BOARD[sb.d];if(fixed(B[sb.i]))return;B.splice(sb.i,1);selB=null;render();toast('Banner deleted. ⌘Z undoes it.')}}
  },true);

  // ---------- hooks: look places up after each draw; a location's light follows its address
  {const _r=render;render=function(){_r();try{resolve();if(LC)draw()}catch(x){}}}
  const css=document.createElement('style');css.textContent=`
  .schx{margin-left:auto;display:flex;gap:6px;align-items:center;padding-bottom:4px}
  .schtabs button{white-space:nowrap}.schtabs .schx button{border:1px solid #111;background:#fff;font-size:12px;font-weight:700;padding:4px 10px;margin:0;border-bottom:1px solid #111}
  .sunov{position:fixed;inset:0;background:rgba(17,17,17,.55);z-index:900;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:40px 16px}
  .sunbox{background:#fff;color:#111;width:min(880px,100%);border-top:6px solid #bd5103;padding:18px 22px 22px;font-size:13px}.sunbox.keys{width:min(440px,100%)}
  .sunhd{display:flex;align-items:center;justify-content:space-between}.sunhd h2{font-family:"EB Garamond",serif;font-size:26px;margin:0}.sunhd .x{border:0;background:none;font-size:18px;cursor:pointer;color:#111}
  .sunin{display:flex;gap:12px;flex-wrap:wrap;margin:12px 0 14px}.sunin label{display:flex;flex-direction:column;gap:3px;font-size:11px;font-weight:700;text-transform:capitalize}.sunin input,.sunin select{font:inherit;font-size:13px;text-transform:none;letter-spacing:0;font-weight:400;border:1px solid #bdb5a6;padding:5px 7px;color:#111;background:#fff}.sunin input::placeholder{color:#111;opacity:1;font-style:italic}
  .sunnow{display:flex;gap:14px;flex-wrap:wrap;align-items:baseline;background:#f3ead9;border-left:5px solid #bd5103;padding:9px 12px;margin-bottom:12px}.sunnow b{font-size:15px}
  .sunband{position:relative;height:30px;background:#15161c;border:1px solid #111}.sunband i{position:absolute;top:0;bottom:0}.sunband u{position:absolute;top:-5px;bottom:-5px;width:3px;margin-left:-1px;background:#d92d20;outline:1px solid #fff}
  .sunin .sunpl{align-self:end;padding-bottom:7px;font-size:12.5px}
  .sunax{display:flex;justify-content:space-between;font-size:11px;font-weight:700;margin:3px 0 12px}
  .sunkv{display:grid;grid-template-columns:repeat(6,1fr);gap:1px;background:#d9d2c4;border:1px solid #d9d2c4;margin-bottom:14px}.sunkv div{background:#fff;padding:8px 10px;display:flex;flex-direction:column;gap:3px}.sunkv span{font-size:10.5px;font-weight:700;text-transform:capitalize}.sunkv b{font-size:15px}
  .suntb{width:100%;border-collapse:collapse;margin-bottom:14px}.suntb th{text-align:left;font-size:10.5px;text-transform:capitalize;background:#3c4650;color:#fff;padding:5px 9px}.suntb td{padding:6px 9px;border-bottom:1px solid #e6dfd1;white-space:nowrap}.suntb td:last-child{white-space:normal}.suntb td i{display:inline-block;width:12px;height:12px;margin-right:7px;vertical-align:-1px;border:1px solid #111}
  .sunmo{margin-bottom:0}.sunmo td:nth-child(2),.sunmo td:nth-child(4){text-align:right;width:90px}
  .sugg{margin-bottom:14px}.sugg summary{cursor:pointer;font-family:"EB Garamond",serif;font-size:21px;font-weight:600;padding:4px 0 8px;color:#111}.sugg summary b{font-family:Lato,sans-serif;font-size:11px;background:#bd5103;color:#fff;padding:1px 7px;margin-left:8px;vertical-align:3px}
  @media(max-width:760px){.sunkv{grid-template-columns:repeat(3,1fr)}.sunbox{box-sizing:border-box;min-width:0}.suntb:not(.sunmo){display:block;overflow-x:auto}.suntb:not(.sunmo) td:last-child{min-width:190px}.sunmo td{white-space:normal;padding:6px 5px}.sunmo td:nth-child(2),.sunmo td:nth-child(4){width:auto;white-space:nowrap}}
  @media print{.sunov,.schx{display:none!important}}`;document.head.appendChild(css);

  const regKeys=()=>{if(window.GroveKeys)GroveKeys.add('sched',KEYS.filter(([k])=>!/^(\?|Esc|⌘ Z|L$)/.test(k)).map(([k,t])=>[k,t+' (Board)',null]));};if(window.GroveKeys)regKeys();else document.addEventListener('DOMContentLoaded',regKeys);
  window.GroveSun={asPlace:g=>({lat:g.lat,lng:g.lng,tz:zoneOf(g.tz,g.lng,g.name),label:g.name}),status,betweenTxt,typeLight,lightFields,needs,half,litDn,typedRule,betweenW,TWICE,weekDay,tog:(n,o)=>{sgOpen[n]=o},need,check,sceneCheck,wrapLim,winTxt,CHEAT,inWin,tzOff,placeOn,placeDay,placeSc,noPlace,full,windows,WIN,real,misfits,cities,oneCity,cityFact,cityBox,setLocCity,needsCity,toLoc,sugHTML,sugData,sug,open,close,keys,set:setLC,day:dayLC,typed:typedLC,geocode,townOf};
})();
