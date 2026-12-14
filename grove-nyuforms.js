/* The Grove · NYU forms, filled from what The Grove already holds. Agreed Dec 13 (8:27 + 9:03 PM; mock
   design/nyu-forms/mock.html, every recommendation 1–12 agreed).
   - EVERYTHING The Grove fills in stays editable; her edit wins. When the source fact changes after she edited a field,
     the field shows "Changed in <tool>" with Use new / Keep mine. Never invents an answer: a field with no fact is
     "Needs you" (or a Standard answer she saved once to her NYU rule set).
   - Safety Plan = The Grove's own document in NYU's section order (NYU allows it), signed PDF out. The transportation
     schedule is a plain editable table per day (no map, no journey board), prefilled from the Travel plan.
   - Special Scene Forms: one per kind (or split per scene); boxes 1–3 = facts, box 4 always hers; NYU's "Include" list
     as a checklist (Fire and MPV/Cars, the two read in full); underwriter addendum ticks add a Folder 2 row; box 5 lists
     the Book's files. Word out: her uploaded NYU blank with the answers written into its boxes (or the same shape
     made here when no blank is uploaded) + PDF.
   - Marsh (location / vendor) and CSI COI requests: NYU's fillable PDFs (uploaded by her to the NYU rule set), their
     fields filled. Task List: her uploaded NYU workbook, a filled copy. Project Agreement: header + initials +
     signatures. Location Condition Report: one per locked location.
   - NYU red lines (from NYU's own Safety Plan text, rev. Aug 2026) FLAG, never block: a Director as a driver; CC
     Rentals / Edge Auto / U-Haul (no $500k liability); fewer than 4 on the NYU check-in; more than 12 hours from a
     driver's call to the vehicle secured.
   Records: nyf~<form> {a:{field:value}, b:{field:fact when edited}, inc:{}, add:[], split, sc}  (area clear)
   Account (users/{uid}/grove): school_nyu {std:{}, certs:[{n,a}], blanks:{key:{n,at}}} · nyub_<key> {n} + nyub_<key>_<i> {u} pieces of 700,000 characters, ≤15 MB (her uploads
   of NYU's blank forms — never in this public repo: they are NYU-login documents). */
(function(){
  'use strict';
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const q=s=>e(JSON.stringify(String(s)));
  const H=()=>(window.GroveBoard&&GroveBoard.handle&&GroveBoard.handle())||(window.GroveShell&&GroveShell.handle&&GroveShell.handle());
  const SP=()=>window.GroveSpecial;
  const canEd=()=>{const h=H();return !!h&&['e','o'].includes(h.level('clear'))};
  const p2=n=>String(n).padStart(2,'0');
  const I=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
  const today=()=>I(new Date());
  const D0=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const fmt=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):''};
  const long=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}):''};
  const tst=t=>{if(typeof toast==='function')toast(t)};
  const rr=()=>{try{render()}catch(x){}};
  const has=v=>v!=null&&v!==''&&!(Array.isArray(v)&&!v.length)&&!(Array.isArray(v)&&v.every(x=>x===false));
  const J=v=>JSON.stringify(v==null?'':v);
  const clk=m=>{if(m==null||isNaN(m))return '';m=((Math.round(m)%1440)+1440)%1440;let h=Math.floor(m/60),mm=m%60;const ap=h>=12?'PM':'AM';h=h%12||12;return `${h}:${p2(mm)} ${ap}`};
  const sets=()=>((H()&&H().doc&&H().doc.settings)||{});
  const title=()=>((H()&&H().doc&&H().doc.title)||'').replace(/^Sample · /,'');

  // ---------- people & facts
  const crew=()=>{try{return GrovePeople.crewRoles()}catch(x){return []}};
  const nm=p=>{try{return GrovePeople.nameOf(p)}catch(x){return p&&p.name||''}};
  const byTitle=re=>{const x=crew().find(c=>re.test(String(c.r.title||'').trim()));return x?x.p:null};
  const allTitle=re=>{const s=new Set();return crew().filter(c=>re.test(String(c.r.title||'').trim())).map(c=>c.p).filter(p=>!s.has(p.id)&&s.add(p.id))};
  const dir=()=>byTitle(/^director$/i);
  const prods=()=>allTitle(/^(co-?)?producer$/i);
  const ad1=()=>byTitle(/^(1st|first) (ad|assistant director)$/i);
  const ct=p=>{try{return p?GrovePeople.contact(p.id)||{}:{}}catch(x){return {}}};
  const days=()=>Object.keys(typeof DAYS!=='undefined'?DAYS:{}).filter(k=>DAYS[k]&&DAYS[k].iso).sort((a,b)=>DAYS[a].iso.localeCompare(DAYS[b].iso));
  const firstD=()=>{const d=days()[0];return d?DAYS[d].iso:''},lastD=()=>{const d=days().pop();return d?DAYS[d].iso:''};
  const locked=()=>Object.keys(typeof LOCS!=='undefined'?LOCS:{}).filter(n=>(LOCS[n]||{}).stage==='Locked');
  const L=n=>(typeof LOCS!=='undefined'&&LOCS[n])||{};
  const nyuS=k=>String(sets()[k]||'');
  const sem=()=>nyuS('nyuCourse');
  const PAn=()=>nyuS('nyuPA'),PAe=()=>nyuS('nyuPAe');
  const nds=()=>{const h=H();return h?h.all('nd').map(r=>Object.assign({id:r.id},r.d||{})):[]};
  const trvs=()=>{const h=H();return h?h.all('trv').map(r=>({id:r.id,d:r.d||{}})):[]};
  const CANT=['CC Rentals','Edge Auto','U-Haul'];

  // ---------- account: the NYU rule set (standard answers, cert holders, her blank forms)
  let RS=null,rsLoading=false;const BL={};
  const acct=()=>window.CFAccount&&CFAccount.collection&&CFAccount.collection('grove');
  function loadRS(){if(RS||rsLoading)return;const c=acct();if(!c){RS={std:{},certs:[],blanks:{}};return}rsLoading=true;
    c.doc('school_nyu').get().then(d=>{RS=Object.assign({std:{},certs:[],blanks:{}},d.exists?d.data():{});rsLoading=false;rr();schoolsRe()}).catch(()=>{RS={std:{},certs:[],blanks:{}};rsLoading=false})}
  function saveRS(){const c=acct();if(!c||!RS)return Promise.resolve();return c.doc('school_nyu').set({kind:'school',std:RS.std,certs:RS.certs,blanks:RS.blanks}).catch(()=>tst('Couldn’t save to your account. Check your connection.'))}
  // a blank is kept in pieces (nyub_<key> {n} + nyub_<key>_<i> {u}), so NYU's larger PDFs fit; older single-doc uploads still read
  const PIECE=700000;
  async function blank(key){if(BL[key])return BL[key];const c=acct();if(!c)return null;try{const d=await c.doc('nyub_'+key).get();if(!d.exists)return null;const o=d.data();let u=o.u||'';
      if(!u&&o.n){const P=await Promise.all(Array.from({length:o.n},(_,i)=>c.doc('nyub_'+key+'_'+i).get()));u=P.map(x=>x.exists?x.data().u:'').join('')}if(!u)return null;BL[key]=GroveForms.fromB64(u);return BL[key]}catch(x){return null}}
  const stdV=k=>RS&&RS.std?RS.std[k]:undefined;
  const CERTS0=['Abel Cine','Adorama','A-Frame','ARRI','Cinema-Vision','CSI Rentals','Du-All','Gotham Sound','Greenwood','Hand Held','Lightbulb G&E','Panavision','Scheimpflüg','The Specialists'];

  // ---------- field helper: f(id,label,type,pre,src,o)  pre = () => the fact (undefined/'' = none)
  const f=(id,l,t,pre,src,o)=>Object.assign({id,l,t,pre:pre||null,src:src||''},o||{});
  const lines=a=>a.filter(Boolean).join('\n');

  // ---- the transportation schedule, per day, from the Travel plan
  function trsPre(){const out={};for(const d of days()){let rows=[];try{rows=window.GroveTravel&&GroveTravel.nyuRows?GroveTravel.nyuRows(d):[]}catch(x){}
      if(rows.length)out[d]=rows.map(r=>({veh:r.veh,drv:r.driver,call:r.call!=null?clk(r.call):'',pass:r.pass.join(', '),eq:r.eq.join(', '),sec:''}))}
    return Object.keys(out).length?out:undefined}
  const travelVeh=()=>{const V=[];for(const t of trvs())for(const v of t.d.veh||[])V.push(v);return V};
  const pname=id=>{try{const p=GrovePeople.get(id);return p?nm(p):''}catch(x){return ''}};
  function hoursOf(r){const a=parseT(r.call),b=parseT(String(r.sec||'').split(/[·,]/)[0]);if(a==null||b==null)return null;let m=b-a;if(m<0)m+=1440;return m}
  function parseT(s){s=String(s||'').trim().toLowerCase();const m=s.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm|a|p)?/);if(!m)return null;let h=+m[1],mi=+(m[2]||0);if(m[3]){h=h%12;if(m[3][0]==='p')h+=12}return h*60+mi}
  const hrs=m=>`${Math.floor(m/60)} hr${m%60?' '+m%60+' min':''}`;

  // ---------- the forms
  function spDef(){const D=dir(),P=prods();const exts=Object.keys(S).filter(k=>/EXT/.test(S[k].ie||'')&&!S[k].cut);
    const ways=()=>{const T=trvs();if(!T.length)return undefined;const kinds=new Set(T.flatMap(t=>(t.d.veh||[]).map(v=>v.kind)));const modes=new Set(T.flatMap(t=>Object.values(t.d.ppl||{}).map(p=>p.mode||p.how||'')));
      return [modes.has('Subway')||modes.has('Bus')||modes.has('Walk'),kinds.has('Rideshare')||modes.has('Rideshare')||modes.has('Car service'),kinds.has('Personal')||modes.has('Own car'),kinds.has('Rental')]};
    const rentCo=()=>{const v=[...new Set(nds().filter(n=>n.src==='rent'&&n.from&&/van|truck|vehicle|car|suv|minivan/i.test((n.n||'')+' '+(n.dept||''))).map(n=>String(n.from).trim()))];return v.join(', ')||undefined};
    const rentDrv=()=>[...new Set(travelVeh().filter(v=>v.kind==='Rental').map(v=>pname(v.driver)).filter(Boolean))].join(', ')||undefined;
    const persV=()=>travelVeh().filter(v=>v.kind==='Personal');
    return {id:'sp',title:'Safety Plan',folder:'F2',secs:[
      {id:'names',h:'Names',rows:[f('dir','Director name (print)','txt',()=>nm(D),'People'),f('pro','Producer name (print)','txt',()=>P.map(nm).join(', '),'People'),f('tit','Project title','txt',title,'Settings'),f('sem','Project / semester & year','txt',sem,'Settings')]},
      {id:'trans',h:'Transportation and travel',rows:[f('pt','How cast and crew travel to set','ticks',ways,'Travel plan',{opts:['Public transportation','Car service (Uber, Lyft, Yellow Cab)','Personal vehicle','Rented production vehicle']}),
        f('prc','Vehicle rental company(ies) · people','txt',rentCo,'Production & Set Needs',{red:v=>CANT.find(c=>new RegExp(c.replace('-','.?'),'i').test(v))?[`${CANT.find(c=>new RegExp(c.replace('-','.?'),'i').test(v))} is listed`,'NYU (Safety Plan): CC Rentals, Edge Auto and U-Haul don’t provide the required $500,000 liability coverage.']:null}),
        f('et','How the equipment travels','ticks',()=>{const w=ways();return w?[false,false,w[2],w[3]]:undefined},'Travel plan',{opts:['Public transportation','Car service','Personal vehicle','Rented production vehicle']}),
        f('erc','Vehicle rental company(ies) · equipment','txt',rentCo,'Production & Set Needs',{red:v=>CANT.find(c=>new RegExp(c.replace('-','.?'),'i').test(v))?[`${CANT.find(c=>new RegExp(c.replace('-','.?'),'i').test(v))} is listed`,'NYU (Safety Plan): CC Rentals, Edge Auto and U-Haul don’t provide the required $500,000 liability coverage.']:null})]},
      {id:'sched',h:'Transportation schedule and plan',rows:[f('trs','Each vehicle, each day: driver call to vehicle secured','trs',trsPre,'Travel plan')]},
      {id:'rent',h:'Rented production vehicles',rows:[f('r1','Confirm','ticks',null,'',{opts:['The vehicle has the required $500,000 liability coverage','I purchased the required Collision Liability Waiver','I have copies of valid driver’s licenses for all drivers']}),
        f('rd','Name(s) of the driver(s)','txt',rentDrv,'Travel plan'),f('rp','Commercial plates: road maps and driving routes researched?','yn',null,'',{opts:['YES','NO','N/A']})]},
      {id:'pers',h:'Personal production vehicles',rows:[f('p1','Confirm','ticks',null,'',{opts:['Each vehicle has $500,000 in liability coverage','Each vehicle has collision liability coverage','I will take photos before using it and before returning it','I have copies of valid driver’s licenses for all drivers']}),
        f('po','Owner(s) of each vehicle','txt',()=>persV().map(v=>`${pname(v.owner||v.driver)||''}${v.name?' · '+v.name:''}`).filter(x=>x.trim()).join(', ')||undefined,'Travel plan'),
        f('pd','Name(s) of the driver(s)','txt',()=>[...new Set(persV().map(v=>pname(v.driver)).filter(Boolean))].join(', ')||undefined,'Travel plan')]},
      {id:'over',h:'Overnight travel and accommodations',rows:[f('trv','NYU Traveler registration (overnight, beyond 30 mi from Columbus Circle)','yn',null,'',{opts:['YES','NO','N/A']}),f('acc','Overnight accommodations','area',null,'')]},
      {id:'stor',h:'Equipment storage',rows:[f('cs','Camera, lenses & sound: storage plan (dates, where)','area',null,'',{sub:'Indoors where a crew member sleeps. Never a locker, vehicle or street.'}),f('csw','Crew responsible for overnight storage','people',null,''),
        f('os','All other equipment: storage plan','area',null,''),f('pub','Equipment staging in public locations','area',null,'')]},
      {id:'ret',h:'Equipment returns',rows:[f('tl','Return timeline, call to all equipment and vehicles back','area',()=>{const r=SP()&&SP().retDate();return lastD()?lines([`Last shoot day ${fmt(lastD())} (Schedule)`,r?`Equipment return ${fmt(r)} (Settings)`:'']):undefined},'Schedule · Settings'),
        f('ci','NYU check-in crew (at least 4)','people',null,'',{red:v=>Array.isArray(v)&&v.length&&v.length<4?[`${v.length} on the check-in crew`,'NYU (Safety Plan): at least four (4) people are required for NYU check-ins.']:null}),
        f('lci','Later check-in requested 24 hours ahead','ticks',null,'',{opts:['Not needed: check-in is within Production Center hours','Requested 24 hours ahead']}),
        f('drv','Accommodations for the driver and support personnel','area',null,'',{sub:'Staggered calls, extra personnel. Everyone stays within the 12-hour day.'})]},
      {id:'wx',h:'Weather plans',rows:[f('wp','Weather plan for each location','area',null,'',{sub:exts.length?`Exteriors: Sc ${exts.join(', ')} (Schedule)`:''}),
        f('wm','Who monitors the weather on set','people',()=>{const a=ad1();return a?[nm(a)]:undefined},'People · 1st AD'),f('wo','How often they check','txt',null,'',{std:'wo'}),f('ws','Which weather service','txt',null,'',{std:'ws'}),
        f('w30','Exteriors: no restart until 30 min after the last thunder or lightning','ticks',null,'',{opts:['Confirmed']})]},
      {id:'hosp',h:'Hospital and emergency access',rows:[f('hl','Nearest 24-hour ER, each location','rows',()=>{const R=locked().map(n=>[n,L(n).hosp||'',L(n).miles||'']);return R.some(r=>r[1])?R:undefined},'Locations',{cols:['Location','Hospital','Miles']}),
        f('ep','How to call for emergency help on set','area',null,'',{std:'ep'}),
        f('pf','Remote location: nearest police and fire departments','area',()=>{const R=locked().filter(n=>L(n).fire||L(n).police).map(n=>`${n}: ${[L(n).police?'Police · '+L(n).police:'',L(n).fire?'Fire · '+L(n).fire:''].filter(Boolean).join(' · ')}`);return R.length?R.join('\n'):undefined},'Locations')]},
      {id:'hold',h:'Holding areas and bathrooms',rows:[f('hb','Holding and bathrooms, each location','rows',()=>{const R=locked().map(n=>[n,[L(n).holding?'Holding: '+L(n).holding:'',L(n).bath?'Bathroom: '+L(n).bath:''].filter(Boolean).join(' · '),'']);return R.some(r=>r[1])?R:undefined},'Locations',{cols:['Location','Holding & bathroom','Miles · hours']})]},
      {id:'gen',h:'General cast & crew safety information',rows:[f('gc','Confirm','ticks',null,'',{opts:['I will make Campus Safety, Grad Film Reporting, Wellness Exchange, Title IX, Bias Response and Protection of Minors available to all NYU student participants']}),f('gs','Summary and link','area',null,'',{std:'gs'})]},
      {id:'sig',h:'Signatures',rows:[f('ds','Director signature','sig',null,'',{role:'Director'}),f('dp','Director name (print)','txt',()=>nm(D),'People'),f('dd','Date','date',null,''),f('ps','Producer signature','sig',null,'',{role:'Producer'}),f('pp','Producer name (print)','txt',()=>P.map(nm).join(', '),'People'),f('pd2','Date','date',null,'')]}]}}

  // NYU's Include lists, read in full for Fire and MPV/Cars (Dec 13). Other kinds show none until read.
  const INC={fire:[['What?',['Relevant script pages or scene numbers','The type of fire, flame or pyrotechnic effect','Practical or simulated (e.g. VFX)','Interactions between performers and the fire source']],
      ['When & Where?',['Filming date(s)','Location address(es), with the Locations folder','Public or private','Interior or exterior','Ventilation plans (if indoors)','Nearest fire exits','Nearest fire department','Permits or approvals, incl. owner approval']],
      ['Who?',['Cast & crew members','Safety personnel','Fire department personnel (if applicable)','Pyrotechnics specialists (if applicable)','Experience, responsibilities, comfort level for each']],
      ['How?',['Fire or pyrotechnic equipment','Fuel source and quantity','Ignition method (long-stem match, Bic / Zippo, short-stem match)','Lighters tested by a crew member','Containment','Extinguishing','PPE and flame-retardant materials','Fuel storage and handling','Emergency response','Vendor and product information','Guidance from experts or authorities']]],
    vehicles:[['What?',['Relevant script pages or scene numbers','Moving or stationary','Practical or simulated','Dialogue / performance while moving','B-roll, towing, process trailer, external mounts, rigging']],
      ['When & Where?',['Filming date(s)','Address(es) with cross-streets','Public or private','Road closures or traffic control','How much of the area the production controls']],
      ['Who?',['Vehicle owner(s)','Vehicle operator(s)','Performers in the scene','Stunt drivers (if applicable)','Who locks up the area','Police, flaggers, traffic control','Experience and comfort for each operator / performer']],
      ['How?',['Movement, route and maximum speed','Tricks, maneuvers, sudden movements','Traffic and pedestrian control','PPE','Safety briefings and communication','Emergency procedures','Guidance from experts','Confirm: seatbelts, helmets, traffic laws, planned paths']]]};
  // the items The Grove fills (shown ticked green)
  const AUTO=new Set(['Relevant script pages or scene numbers','The type of fire, flame or pyrotechnic effect','Moving or stationary','Filming date(s)','Location address(es), with the Locations folder','Public or private','Interior or exterior','Permits or approvals, incl. owner approval','Cast & crew members','Safety personnel','Performers in the scene','Vehicle owner(s)','Vehicle operator(s)']);
  const ADDENDUM={fire:['Actors walking with candles / lanterns','Actors holding candles in their lap','Candles not on a stationary hard surface','Minors lighting candles','Candles outside in windy conditions','Candles in small, enclosed spaces','HMU, wardrobe or set dressing close to a flame','Talent lighting a cigarette in another actor’s mouth','Fireplaces using real wood / needing a lighter','Pouring boiling water (use room temperature)','Propane stoves, hot plates, fire pits, BBQs, torches'],vehicles:['Minors riding bikes / skateboards','Minors in moving vehicles']};
  function ssScenes(cat,one){return Object.keys(S).filter(sc=>!S[sc].cut&&SP().items(sc).some(x=>x.cat===cat)&&(!one||sc===one)).sort((a,b)=>parseFloat(a)-parseFloat(b))}
  const dayOf=sc=>{for(const d of Object.keys(typeof BOARD!=='undefined'?BOARD:{}))if((BOARD[d]||[]).some(r=>r.t==='STRIP'&&String(r.sc)===String(sc)))return d;return null};
  function ssfDef(key){const [,cat,one]=key.split(':');const D=dir();const scs=ssScenes(cat,one);const lab=SP().catS(cat);
    const pg=s=>`${s.e8?((Math.floor(s.e8/8)?Math.floor(s.e8/8)+' ':'')+(s.e8%8?(s.e8%8)+'/8':'')).trim():''}`;
    return {id:key,title:(SP().RISKM[cat]||{}).name||lab,cat,folder:'F2',kind:'ssf',secs:[
      {id:'hd',h:'Header',rows:[f('dn','Director’s name & email','txt',()=>D?[nm(D),ct(D).email].filter(Boolean).join(' · '):undefined,'People'),f('pa','Project title / Production Advisor','txt',()=>[title(),PAn()].filter(Boolean).join(' · '),'Settings')]},
      {id:'b1',h:'1 · What?',box:0,rows:[f('a1','Response','area',()=>scs.length?scs.map(sc=>{const s=S[sc];return lines([`Sc ${sc} · ${s.ie||''}. ${s.set||''} – ${s.dn||''}${pg(s)?' · '+pg(s)+' pg':''}${s.pg?' · p. '+s.pg:''} (Script)`,...SP().items(sc).filter(x=>x.cat===cat).map(x=>`Tagged: ${x.lab.replace(/^[^—]+— /,'')}${x.note?' · “'+x.note+'”':''} (Special scenes)`)])}).join('\n'):undefined,'Script · Special scenes')]},
      {id:'b2',h:'2 · When & Where?',box:1,rows:[f('a2','Response','area',()=>scs.length?scs.map(sc=>{const s=S[sc];const d=dayOf(sc);const l=L(s.loc);const pub=/\b(street|sidewalk|park|public)\b/i.test((s.loc||'')+' '+(l.address||''));
          return lines([d&&DAYS[d]&&DAYS[d].iso?`Day ${d} · ${fmt(DAYS[d].iso)}, Sc ${sc} (Schedule)`:`Sc ${sc} · not scheduled yet`,s.loc?`${l.address||s.loc} · ${pub?'Public':'Private'}${l.rel==='Signed'?' · NYU Location Agreement signed':''} (Locations · Clearances)`:'',/EXT/.test(s.ie||'')?(/INT/.test(s.ie||'')?'Interior and exterior':'Exterior'):'Interior'])}).join('\n'):undefined,'Schedule · Locations')]},
      {id:'b3',h:'3 · Who?',box:2,rows:[f('a3','Response','area',()=>{if(!scs.length)return undefined;const cast=[...new Set(scs.flatMap(sc=>(S[sc].cast||[]).map(k=>{const c=(typeof CAST!=='undefined'&&CAST[k])||{};return c.actor?`${c.actor} (${(c.ch||'').replace(/^./,m=>m)})`:c.ch||''})))].filter(Boolean);
          const out=[cast.length?`Cast: ${cast.join(', ')} (People)`:''];for(const sc of scs){const d=dayOf(sc);let o=null;try{o=d&&window.GroveSafety?GroveSafety.officer(d):null}catch(x){}if(o)out.push(`Safety officer: ${o.name}${o.title?', '+o.title:''} (Day ${d}) · Schedule`);
            const W=(S[sc]||{}).hzw||{},X=(S[sc]||{}).hzx||{};for(const x of SP().items(sc).filter(i=>i.cat===cat&&i.spec&&!X[i.k]))out.push(`${x.spec}: ${W[x.k]||'not named yet'} (Specialists, Sc ${sc})`)}
          return lines([...new Set(out)])},'People · Schedule')]},
      {id:'b4',h:'4 · How?',box:3,rows:[f('a4','Response','area',null,'',{sub:'Always yours. The Grove never writes how something is done safely.'})]}]}}
  function spaDef(){const D=dir(),P=prods();const ini=['Script','Schedule','Budget','Cast & Crew','Location','Equipment, Props & Transportation','Other','Review','Document Retention','Accidents & Claims'];
    return {id:'spa',title:'Student Project Agreement',folder:'F1',secs:[
      {id:'hd',h:'Header',rows:[f('dn','Director name (print)','txt',()=>nm(D),'People'),f('pn','Producer name (print)','txt',()=>P.map(nm).join(', '),'People'),f('tt','Project title','txt',title,'Settings'),f('cs','Course / semester / year','txt',sem,'Settings'),
        f('di','Directing instructor','txt',()=>nyuS('nyuDir'),'Settings'),f('wi','Writing instructor','txt',()=>nyuS('nyuWri'),'Settings'),f('pa','Production Advisor','txt',PAn,'Settings')]},
      {id:'ini',h:'Director initials (10 sections)',rows:ini.map((l,i)=>f('i'+i,l,'ini',null,'',{role:'Director'}))},
      {id:'sig',h:'Signatures',rows:[f('ds','Director signature','sig',null,'',{role:'Director'}),f('dd','Date','date',null,''),f('ps','Producer signature','sig',null,'',{role:'Producer'}),f('pd','Date','date',null,'')]}]}}
  function crDef(key){const n=key.slice(3);const l=L(n);const D=dir();const scs=Object.keys(S).filter(k=>S[k].loc===n&&!S[k].cut);
    return {id:key,title:'Location Condition Report · '+n,folder:'F3',secs:[
      {id:'pj',h:'Project information',rows:[f('sn','Student name','txt',()=>nm(D),'People'),f('id','NYU ID#','txt',null,'',{std:'nyuid'}),f('em','Email','txt',()=>ct(D).email,'People'),f('ph','Phone','txt',()=>ct(D).cell,'People'),f('dp','Department / school','txt',null,'',{std:'dept'}),
        f('tt','Project title','txt',title,'Settings'),f('dt','Start & end dates','txt',()=>firstD()?`${long(firstD())} – ${long(lastD())}`:undefined,'Schedule'),f('in','Instructor','txt',()=>nyuS('nyuDir'),'Settings'),f('pa','Production Advisor','txt',PAn,'Settings')]},
      {id:'lc',h:'Location',rows:[f('ln','Location name in the script','txt',()=>[...new Set(scs.map(k=>S[k].set).filter(Boolean))].join(', ')||undefined,'Script'),f('ad','Address','txt',()=>l.address,'Locations'),f('ow','Owner contact name / email','txt',()=>l.contact,'Locations')]},
      {id:'cd',h:'Condition',rows:[f('wt','Normal wear and tear present?','yn',null,'',{opts:['YES','NO']}),f('pe','Pre-existing damage: when, where, description','area',null,'',{sub:'Two or more photos of each, in the Book.'}),f('dd','Damage during production and claim steps','area',null,'')]}]}}
  function marshDef(key){const isLoc=key.startsWith('mloc:');const n=key.slice(5);const l=isLoc?L(n):{};const D=dir();const cert=(RS&&RS.certs||[]).find(c=>c.n.toLowerCase()===n.toLowerCase());
    // only the fields NYU highlights on the Marsh form (her screenshot, Dec 13 10:58 PM); the rest stay blank
    return {id:key,title:`Marsh COI Request · ${n}`,folder:isLoc?'F3':'F4',pdf:isLoc?'marsh_loc':'marsh_ven',secs:[
      {id:'rq',h:'Requestor',rows:[f('rd','Request date','date',today,'Today'),f('pn','Production Advisor name','txt',PAn,'Settings'),f('pe','Production Advisor email','txt',PAe,'Settings')]},
      {id:'ch',h:'Certificate holder',rows:[f('co','Entity name','txt',()=>isLoc?(l.contact?String(l.contact).split(/[·,]/)[0].trim():undefined):n,isLoc?'Locations':'Production & Set Needs'),
        f('ad','Address','txt',()=>isLoc?l.address:(cert&&cert.a),isLoc?'Locations':'NYU rule set'),f('cz','City, State, Zip','txt',null,'')]},
      {id:'op',h:'Production',rows:[f('tt','Title of student production','txt',title,'Settings'),f('sd','Filming / shooting start date','date',firstD,'Schedule'),f('ed','Shoot end date','date',lastD,'Schedule'),
        f('dr','Director name','txt',()=>nm(D),'People'),f('de2','Director email address','txt',()=>ct(D).email,'People'),
        f('de','Description of operations: [Production Title, Filming Dates, Director Name]','txt',()=>[title(),firstD()?(firstD()===lastD()?long(firstD()):`${long(firstD())} – ${long(lastD())}`):'',nm(D)].filter(Boolean).join(', ')||undefined,'Settings · Schedule · People')]}]}}
  function csiDef(key){const n=key.slice(4);const D=dir();const cert=(RS&&RS.certs||[]).find(c=>c.n.toLowerCase()===n.toLowerCase());const pol=(()=>{try{return ((((H().get('clear')||{}).d||{}).ins||{}).pol||{}).eq||{}}catch(x){return {}}})();
    const rent=nds().filter(x=>x.src==='rent'&&String(x.from||'').trim()===n);const rd=[...new Set(rent.map(x=>x.pickAt||x.at2||'').filter(Boolean))];
    return {id:key,title:`CSI COI Request · ${n}`,folder:'F4',pdf:'csi',secs:[
      {id:'ph',h:'Policy holder',rows:[f('nm','Name','txt',()=>nm(D),'People'),f('pn','Policy number','txt',()=>pol.no,'Insurance · CSI policy'),f('ad','Permanent home street address','txt',null,''),f('cz','City, State, Zip','txt',null,''),f('em','Email address','txt',()=>ct(D).email,'People'),f('tp','Home telephone','txt',()=>ct(D).cell,'People')]},
      {id:'pr',h:'Production',rows:[f('pa','Production Advisor','txt',PAn,'Settings'),f('pd','Production name','txt',title,'Settings'),f('sd','Shoot start / end date','txt',()=>firstD()?`${long(firstD())} – ${long(lastD())}`:undefined,'Schedule')]},
      {id:'ch',h:'Certificate holder / loss payee',rows:[f('ch','Name & address of certificate holder / loss payee','area',()=>cert?`${cert.n}${cert.a?'\n'+cert.a:''}`:n,cert?'NYU rule set':'Production & Set Needs'),f('ev','Equipment value (replacement)','txt',null,''),f('rd','Rental dates','txt',()=>rd.join(', ')||undefined,'Production & Set Needs')]}]}}
  function taskDef(){return {id:'task',title:'Production Task List (NYU workbook)',folder:'F1',xlsx:1,secs:[
      {id:'hd',h:'Header',rows:[f('dn','Director name','txt',()=>nm(dir()),'People'),f('dp','Director phone','txt',()=>ct(dir()).cell,'People'),f('de','Director email','txt',()=>ct(dir()).email,'People'),f('tt','Title','txt',title,'Settings'),f('cs','Course / year','txt',sem,'Settings'),f('pa','Advisor','txt',PAn,'Settings'),
        f('ir','Initial book review due','date',()=>SP()?SP().reviewDue():'','Production Book'),f('co','Equipment checkout','date',()=>SP()?SP().checkout():'','Settings'),f('ff','First filming date','date',firstD,'Schedule'),f('rt','Equipment return','date',()=>SP()?SP().retDate():'','Settings')]}]}}
  function def(key){if(!key)return null;if(key==='sp')return spDef();if(key==='spa')return spaDef();if(key==='task')return taskDef();if(key.startsWith('ssf:'))return ssfDef(key);if(key.startsWith('cr:'))return crDef(key);if(key.startsWith('mloc:')||key.startsWith('mven:'))return marshDef(key);if(key.startsWith('csi:'))return csiDef(key);return null}

  // ---------- answers
  const rk=k=>'nyf~'+k.replace(/[^a-z0-9:]+/gi,'_').slice(0,140);
  const A=k=>{const h=H();const r=h&&h.get(rk(k));return Object.assign({a:{},b:{},inc:{},add:[],split:false,sc:''},r&&r.d?JSON.parse(JSON.stringify(r.d)):{})};
  function putA(k,o){const h=H();if(!h||!canEd())return;h.put(rk(k),{t:'nyf',ar:'clear',w:['clear'],d:o})}
  const empty=fl=>fl.t==='ticks'?(fl.opts||[]).map(()=>false):fl.t==='people'?[]:fl.t==='trs'?{}:fl.t==='rows'?[]:'';
  function val(fl,o){let pre;try{pre=fl.pre?fl.pre():undefined}catch(x){pre=undefined}const hp=has(pre)&&!(fl.t==='trs'&&!Object.keys(pre||{}).length);
    if(Object.prototype.hasOwnProperty.call(o.a,fl.id)){const v=o.a[fl.id];const chg=hp&&o.b[fl.id]!==undefined&&o.b[fl.id]!==J(pre)&&J(pre)!==J(v);return {v,k:hp||o.b[fl.id]!==undefined?'e':'y',pre,chg}}
    if(hp)return {v:pre,k:'g',pre};if(fl.std&&has(stdV(fl.std)))return {v:stdV(fl.std),k:'s'};if(fl.t==='sig'||fl.t==='ini')return {v:'',k:'sig'};return {v:empty(fl),k:'n'}}
  const filled=(fl,x)=>fl.t==='sig'?!!(x.v&&x.v.img):fl.t==='ini'?has(x.v)&&!!(x.v.img||x.v.t):fl.t==='trs'?Object.keys(x.v||{}).length>0:has(x.v);
  function count(key){const F=def(key);if(!F)return {a:0,n:0};const o=A(key);let a=0,n=0;for(const s of F.secs)for(const fl of s.rows){n++;if(filled(fl,val(fl,o)))a++}return {a,n}}
  function setV(key,fid,v){if(!canEd())return;const F=def(key);const fl=F&&F.secs.flatMap(s=>s.rows).find(x=>x.id===fid);if(!fl)return;const o=A(key);let pre;try{pre=fl.pre?fl.pre():undefined}catch(x){}
    if(has(pre)&&J(pre)===J(v)){delete o.a[fid];delete o.b[fid]}else{o.a[fid]=v;if(has(pre))o.b[fid]=J(pre);else delete o.b[fid]}putA(key,o);rr()}

  // ---------- UI
  let cur=null,tday=null;
  const css=`
.nf-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 14px}.nf-top h1{margin:0}.nf-top .cnt{font:700 13px Lato,sans-serif;color:#111}.nf-top .sp{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.nf-back{font:700 13px Lato,sans-serif;color:#111;cursor:pointer;text-decoration:underline;display:inline-block;margin-bottom:8px}
.nf-wrap{display:grid;grid-template-columns:230px minmax(0,1fr);gap:22px}.nf-list{border-right:1.5px solid #e5dccd;padding-right:12px}
.nf-list .fh{font:italic 600 16px 'EB Garamond',serif;color:#bd5103;margin:12px 0 4px}.nf-list a{display:flex;justify-content:space-between;gap:8px;font:700 12.5px Lato,sans-serif;color:#111;padding:5px 8px;cursor:pointer;text-decoration:none}
.nf-list a.on{background:#f3e3d3;border-left:3px solid #bd5103}.nf-list a small{font-weight:700;color:#111}
.nf-fr{display:grid;grid-template-columns:minmax(150px,.8fr) minmax(0,2fr) minmax(110px,.6fr);gap:8px 14px;padding:10px 16px;border-top:1px solid #e5dccd;align-items:start;font-size:13px;color:#111}
.nf-fr.need{box-shadow:inset 3px 0 #d9a400}.nf-fr.red{box-shadow:inset 3px 0 #b3261e}.nf-fr>label{font-weight:700}.nf-fr .mini{display:block;font-weight:400;font-size:11.5px;margin-top:3px}
.nf-fr input[type=text],.nf-fr input[type=date],.nf-fr textarea,.nf-fr select{width:100%;box-sizing:border-box;font:13px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:5px 6px;color:#111;background:#fff}
.nf-fr .tk{display:flex;flex-wrap:wrap;gap:6px 16px}.nf-fr .tk label{display:flex;gap:6px;align-items:flex-start;font-weight:700}
.nf-tag{display:inline-block;font:900 10.5px Lato,sans-serif;padding:2px 6px;border:1.5px solid #2e5d39;color:#2e5d39;background:#fff}.nf-tag.g:before{content:'● ';font-size:8px}
.nf-tag.n{border-color:#d9a400;background:#fff4cc;color:#111}.nf-tag.s{border-color:#bd5103;color:#bd5103}.nf-tag.e{border-color:#111;color:#111}.nf-tag.sig{border:1.5px dashed #111;color:#111}
.nf-lk{display:block;margin-top:5px;font:700 11.5px Lato,sans-serif;color:#111;text-decoration:underline;cursor:pointer;background:none;border:0;padding:0;text-align:left}
.nf-chg{grid-column:1/-1;background:#fff4cc;border:1.5px solid #d9a400;padding:8px 10px;font:700 12.5px Lato,sans-serif;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.nf-red{margin-top:6px;border-left:3px solid #b3261e;padding:4px 8px;font:700 12.5px Lato,sans-serif;color:#b3261e}.nf-red div{font-weight:400;color:#111}
.nf-ppl{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.nf-ppl span{display:inline-flex;gap:4px;align-items:center;border:1.5px solid #111;padding:2px 4px 2px 8px;font:900 12px Lato,sans-serif}.nf-ppl span button{border:0;background:none;cursor:pointer;font-weight:900}
.nf-ppl select{width:auto!important}
.nf-sg{display:inline-flex;}.nf-sg button{border:1.5px solid #111;background:#fff;color:#111;font:900 11.5px Lato,sans-serif;padding:4px 10px;cursor:pointer}.nf-sg button+button{border-left:0}.nf-sg button.on{background:#111;color:#fff}
.nf-sig{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.nf-sig .ln{min-width:200px;border-bottom:1.5px solid #111;height:36px;display:flex;align-items:flex-end}.nf-sig img{max-height:34px}
.nf-tt{width:100%;border-collapse:collapse;font-size:12.5px}.nf-tt th{background:#111;color:#fff;font:900 10px Lato,sans-serif;letter-spacing:.6px;text-transform:uppercase;padding:6px;text-align:left}.nf-tt td{border-top:1px solid #e5dccd;padding:4px;vertical-align:top}
.nf-tt td input{width:100%;box-sizing:border-box;font:12.5px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:3px 4px;color:#111}.nf-tt tr.red td{background:#fbe9e7}
.nf-box{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(200px,1fr);gap:14px;padding:10px 16px 14px}.nf-inc{border:1.5px solid #111;padding:8px 10px;font-size:12.5px}.nf-inc b{font:900 10.5px Lato,sans-serif;letter-spacing:.7px;text-transform:uppercase}
.nf-inc label{display:flex;gap:6px;align-items:flex-start;margin-top:5px;font-weight:700}.nf-inc label.auto{color:#2e5d39}
.nf-box textarea{width:100%;box-sizing:border-box;font:13px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:6px;color:#111;min-height:110px}
.nf-pl{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}.nf-pl .card{border:1.5px solid #111;background:#fff;padding:12px 14px}.nf-pl .card h3{margin:0 0 8px;font:600 19px 'EB Garamond',serif}
.nf-pl .r{display:grid;grid-template-columns:86px minmax(0,1fr);gap:6px;font-size:12.5px;margin-top:6px}
@media (max-width:700px){.nf-wrap{grid-template-columns:minmax(0,1fr)}.nf-list{border-right:0;border-bottom:1.5px solid #e5dccd;padding:0 0 8px}.nf-fr{grid-template-columns:minmax(0,1fr)}.nf-box{grid-template-columns:minmax(0,1fr)}.nf-tt{display:block;overflow-x:auto}}`;
  function ensure(){if(document.getElementById('nfCss'))return;const s=document.createElement('style');s.id='nfCss';s.textContent=css;document.head.appendChild(s)}
  const TAG={g:'',n:'Needs you',s:'★ Standard answer',y:'Yours',e:'✎ Edited',sig:'Sign'};
  const tagH=(x,fl)=>x.k==='g'?`<span class="nf-tag g">${e(fl.src||'From a tool')}</span>`:x.k==='sig'?`<span class="nf-tag sig">${filled(fl,x)?'Signed':'Sign'}</span>`:`<span class="nf-tag ${x.k}">${TAG[x.k]}</span>`;
  const show=v=>Array.isArray(v)?v.join(', '):typeof v==='object'&&v?'':String(v??'');
  function inputH(K,fl,x,ed){const dis=ed?'':'disabled';const a=`aria-label="${e(fl.l)}" ${dis}`;const F=`'${e(K)}','${fl.id}'`;
    if(fl.t==='txt')return `<input type="text" ${a} data-keep="nf:${e(fl.id)}" value="${e(x.v)}" onchange="GroveNYUF.set(${F},this.value)">`;
    if(fl.t==='date')return `<input type="date" ${a} value="${e(x.v)}" onchange="GroveNYUF.set(${F},this.value)">`;
    if(fl.t==='area')return `<textarea ${a} data-keep="nf:${e(fl.id)}" rows="${Math.max(3,String(x.v||'').split('\n').length+1)}" onchange="GroveNYUF.set(${F},this.value)">${e(x.v)}</textarea>`;
    if(fl.t==='ticks')return `<div class="tk">${fl.opts.map((o,i)=>`<label><input type="checkbox" ${dis} ${(x.v||[])[i]?'checked':''} onchange="GroveNYUF.tick(${F},${i},this.checked)"> ${e(o)}</label>`).join('')}</div>`;
    if(fl.t==='yn')return `<div class="nf-sg" role="group" aria-label="${e(fl.l)}">${fl.opts.map(o=>`<button type="button" class="${x.v===o?'on':''}" ${dis} onclick="GroveNYUF.set(${F},${x.v===o?"''":`'${o}'`})">${o}</button>`).join('')}</div>`;
    if(fl.t==='people'){const L0=Array.isArray(x.v)?x.v:[];const opts=[...new Set(crew().map(c=>`${nm(c.p)}${c.r.title?' · '+c.r.title:''}`).filter(s=>s.trim()))].filter(n=>!L0.includes(n)&&!L0.includes(n.split(' · ')[0]));
      return `<div class="nf-ppl">${L0.map(p=>`<span>${e(p)}${ed?`<button type="button" aria-label="Remove ${e(p)}" onclick="GroveNYUF.prm(${F},${q(p)})">✕</button>`:''}</span>`).join('')}${ed?`<select aria-label="Add from People" onchange="if(this.value)GroveNYUF.padd(${F},this.value)"><option value="">+ Add from People…</option>${opts.map(n=>`<option value="${e(n)}">${e(n)}</option>`).join('')}</select>`:''}</div>`}
    if(fl.t==='rows'){const R=Array.isArray(x.v)?x.v:[];return `<table class="nf-tt"><thead><tr>${fl.cols.map(c=>`<th>${e(c)}</th>`).join('')}</tr></thead><tbody>${R.map((r,i)=>`<tr><td><b>${e(r[0])}</b></td>${[1,2].map(j=>`<td><input aria-label="${e(fl.cols[j])}, ${e(r[0])}" ${dis} value="${e(r[j]||'')}" onchange="GroveNYUF.cell(${F},${i},${j},this.value)"></td>`).join('')}</tr>`).join('')||`<tr><td colspan="3">Lock a location first (Locations).</td></tr>`}</tbody></table>`}
    if(fl.t==='trs')return trsH(K,fl,x,ed);
    if(fl.t==='sig'){const s=x.v&&x.v.img?x.v:null;return `<div class="nf-sig"><span class="ln">${s?`<img src="${e(s.img)}" alt="Signature">`:''}</span>${ed?(s?`<button class="ssp-b" onclick="GroveNYUF.unsign(${F})">Clear</button>`:`<button class="ssp-b" onclick="GroveNYUF.sign(${F},'${fl.role}')">Sign with stored signature</button>`):''}${s&&s.at?`<small>${e(fmt(I(new Date(s.at))))}</small>`:''}</div>`}
    if(fl.t==='ini'){const s=x.v||{};return `<div class="nf-sig"><input type="text" style="width:90px" aria-label="Initials, ${e(fl.l)}" ${dis} value="${e(s.t||'')}" onchange="GroveNYUF.set(${F},this.value?{t:this.value}:'')">${ed?`<button class="ssp-b" onclick="GroveNYUF.initials(${F})">Initial with the Director’s initials</button>`:''}</div>`}
    return e(show(x.v))}
  function trsH(K,fl,x,ed){const V=x.v&&typeof x.v==='object'?x.v:{};const ks=[...new Set(days().concat(Object.keys(V)))].sort((a,b)=>(+a||99)-(+b||99));if(!ks.includes(tday))tday=ks[0]||null;const dis=ed?'':'disabled';
    if(!ks.length)return '<div>Set shoot days first (Schedule).</div>';const R=(V[tday]||[]);const dir0=nm(dir());const F=`'${e(K)}','${fl.id}'`;
    const col=[['veh','Vehicle'],['drv','Driver'],['call','Driver call'],['pass','Passengers'],['eq','Equipment'],['sec','Secured (time · place)']];
    return `<div class="nf-sg" role="tablist" style="margin-bottom:6px;flex-wrap:wrap">${ks.map(k=>`<button type="button" class="${k===tday?'on':''}" onclick="GroveNYUF.tday('${e(k)}')">Day ${e(k)}</button>`).join('')}</div>
      <table class="nf-tt"><thead><tr>${col.map(c=>`<th>${c[1]}</th>`).join('')}<th>Hours</th><th></th></tr></thead><tbody>${R.map((r,i)=>{const m=hoursOf(r);const bad=(m!=null&&m>720)||(dir0&&String(r.drv||'').includes(dir0));
        return `<tr class="${bad?'red':''}">${col.map(([c,l])=>`<td><input aria-label="${l}, row ${i+1}" ${dis} value="${e(r[c]||'')}" onchange="GroveNYUF.trs(${F},'${e(tday)}',${i},'${c}',this.value)"></td>`).join('')}<td>${m!=null?hrs(m):''}</td><td>${ed?`<button class="cl-a" aria-label="Remove row ${i+1}" onclick="GroveNYUF.trsDel(${F},'${e(tday)}',${i})">✕</button>`:''}</td></tr>`}).join('')||`<tr><td colspan="8">No vehicles on Day ${e(tday)}${window.GroveTravel?' in the Travel plan':''}.</td></tr>`}</tbody></table>
      ${ed?`<button class="ssp-b" style="margin-top:6px" onclick="GroveNYUF.trsAdd(${F},'${e(tday)}')">+ Vehicle</button>`:''}${R.filter(r=>{const m=hoursOf(r);return (m!=null&&m>720)||(dir0&&String(r.drv||'').includes(dir0))}).map(r=>`<div class="nf-red">${e(r.veh||'A vehicle')}: ${dir0&&String(r.drv||'').includes(dir0)?`${e(dir0)} (Director) is the driver<div>NYU (Safety Plan): Directors cannot be designated drivers on shoot days.</div>`:`${hrs(hoursOf(r))} from driver call to vehicle secured<div>NYU (Safety Plan): everyone, drivers included, stays within the 12-hour day.</div>`}</div>`).join('')}`}
  function redOf(fl,x,K){if(K==='sp'&&fl.id==='pd'){const d=nm(dir());if(d&&String(x.v||'').includes(d))return [`${d} (Director) is listed as a driver`,'NYU (Safety Plan): Directors cannot be designated drivers on shoot days.']}try{return fl.red?fl.red(x.v):null}catch(z){return null}}
  function rowH(K,fl,o,ed){const x=val(fl,o);const red=redOf(fl,x,K);const need=!filled(fl,x)&&fl.t!=='sig'&&fl.t!=='ini';
    return `<div class="nf-fr ${red?'red':need?'need':''}" data-f="${e(fl.id)}"><label>${e(fl.l)}${fl.sub?`<span class="mini">${e(fl.sub)}</span>`:''}</label><div>${inputH(K,fl,x,ed)}${red?`<div class="nf-red">${e(red[0])}<div>${e(red[1])}</div></div>`:''}</div>
      <div>${tagH(x,fl)}${x.k==='e'&&has(x.pre)&&!x.chg&&ed?`<button class="nf-lk" onclick="GroveNYUF.back('${e(K)}','${fl.id}')">Back to ${e(fl.src||'the tool')}</button>`:''}${fl.std&&x.k!=='s'&&has(x.v)&&ed?`<button class="nf-lk" onclick="GroveNYUF.std('${e(K)}','${fl.id}')">★ Save as standard answer</button>`:''}</div>
      ${x.chg?`<div class="nf-chg">Changed in ${e(fl.src)}: “${e(show(x.pre))}”. Yours: “${e(show(x.v))}”.<button class="ssp-b" onclick="GroveNYUF.useNew('${e(K)}','${fl.id}')">Use new</button><button class="ssp-b" onclick="GroveNYUF.keep('${e(K)}','${fl.id}')">Keep mine</button></div>`:''}</div>`}
  // every form this production needs, by folder (the left list)
  function formList(){if(!SP())return [];return SP().bookRows().filter(r=>r.on&&r.form).map(r=>({k:r.form,f:r.f,t:r.form==='sp'?'Safety Plan':r.doc.replace(/ \(.*\)$/,'')}))}
  function rowOf(k){const b=k&&k.startsWith('ssf:')?k.split(':').slice(0,2).join(':'):k;return SP()?SP().bookRows().find(r=>r.form===b):null}
  function html(){ensure();loadRS();const F=def(cur);if(!F){cur=null;return SP()?SP().html():''}const o=A(cur);const ed=canEd();const c=count(cur);const r=rowOf(cur);
    const FL=formList();let side='';let lf='';for(const x of FL){if(x.f!==lf){lf=x.f;side+=`<div class="fh">Folder ${x.f.slice(1)}</div>`}const n=count(x.k);side+=`<a class="${x.k===cur?'on':''}" onclick="GroveNYUF.open(${q(x.k)})">${e(x.t)}<small>${n.a}/${n.n}</small></a>`}
    let h=`<a class="nf-back" onclick="GroveNYUF.close()">← ${e(SP().pageName())}</a><div class="nf-wrap"><nav class="nf-list" aria-label="Forms">${side}</nav><div>`;
    const btns=[];if(F.kind==='ssf'){btns.push(`<button class="cl-btn" onclick="GroveNYUF.word()">Download Word</button>`)}
    if(F.pdf)btns.push(`<button class="cl-btn o" onclick="GroveNYUF.pdf()">Download filled PDF</button>`);else if(F.xlsx)btns.push(`<button class="cl-btn o" onclick="GroveNYUF.xlsx()">Download filled workbook</button>`);else btns.push(`<button class="cl-btn o" onclick="GroveNYUF.print()">Download PDF</button>`);
    h+=`<div class="nf-top"><h1>${e(F.title)}</h1><span class="cnt">${c.a} of ${c.n} answered</span><div class="sp">${btns.join('')}</div></div>`;
    if(r)h+=`<div style="margin:-6px 0 12px">${GroveSpecial._steps?GroveSpecial._steps(r):''}</div>`;
    if(F.kind==='ssf'){const scs=ssScenes(F.cat);h+=`<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:-4px 0 12px"><div class="nf-sg" role="group" aria-label="One form or one per scene"><button type="button" class="${!o.split?'on':''}" ${ed?'':'disabled'} onclick="GroveNYUF.split(false)">One form</button><button type="button" class="${o.split?'on':''}" ${ed?'':'disabled'} onclick="GroveNYUF.split(true)">Split per scene</button></div>${o.split?scs.map(sc=>`<a class="cl-a" onclick="GroveNYUF.open(${q(cur.split(':').slice(0,2).join(':')+':'+sc)})"><b>${cur.endsWith(':'+sc)?'▸ ':''}Sc ${e(sc)}</b></a>`).join(' '):''}<span style="font-size:12.5px">Folder 2 › ${e((SP().XT[F.cat+'.a']||[''])[0])} · Level ${Math.max(...scs.map(sc=>SP().scLevel(sc)),2)}</span></div>`}
    if(F.pdf||F.xlsx)h+=`<div style="font-size:12.5px;margin:-4px 0 12px">${RS&&RS.blanks&&RS.blanks[F.pdf||'task']?`Fills NYU’s ${F.xlsx?'workbook':'form'} uploaded ${e(fmt(I(new Date(RS.blanks[F.pdf||'task'].at))))} (Rules &amp; Requirements › Schools).`:`<b>Upload NYU’s blank ${F.xlsx?'Task List workbook':'form'} once</b> in Rules &amp; Requirements › Schools, then download it filled. <a onclick="GroveNYUF.toSchools()">Go there</a>`}</div>`;
    for(const s of F.secs){const n=s.rows.length,a=s.rows.filter(fl=>filled(fl,val(fl,o))).length;const reds=s.rows.filter(fl=>redOf(fl,val(fl,o),cur)).length;
      const cnt=`${reds?`<span class="badge">${reds} to check</span> `:''}${a===n?'Filled':`${n-a} need you`}`;
      if(s.box!=null){const fl=s.rows[0];const x=val(fl,o);const inc=(INC[F.cat]||[])[s.box];const io=o.inc||{};
        const body=`<div class="nf-box"><div>${inputH(cur,fl,x,ed)}${fl.sub?`<div style="font:700 12px Lato,sans-serif;margin-top:5px">${e(fl.sub)}</div>`:''}<div style="margin-top:6px">${tagH(x,fl)}${x.k==='e'&&has(x.pre)&&ed&&!x.chg?`<button class="nf-lk" onclick="GroveNYUF.back('${e(cur)}','${fl.id}')">Back to ${e(fl.src)}</button>`:''}</div>${x.chg?`<div class="nf-chg" style="margin-top:6px">Changed in ${e(fl.src)}.<button class="ssp-b" onclick="GroveNYUF.useNew('${e(cur)}','${fl.id}')">Use new</button><button class="ssp-b" onclick="GroveNYUF.keep('${e(cur)}','${fl.id}')">Keep mine</button></div>`:''}</div>
          ${inc?`<div class="nf-inc"><b>NYU: Include</b>${inc[1].map(t=>{const au=AUTO.has(t)&&s.box<3&&has(x.v);return `<label class="${au?'auto':''}"><input type="checkbox" ${au||io[t]?'checked':''} ${au||!ed?'disabled':''} onchange="GroveNYUF.inc(${q(t)},this.checked)"> ${e(t)}${au?' · The Grove':''}</label>`}).join('')}</div>`:'<div></div>'}</div>`;
        h+=SP()._grp('nf:'+s.id,s.h,cnt,body,true);continue}
      h+=SP()._grp('nf:'+s.id,s.h,cnt,s.rows.map(fl=>rowH(cur,fl,o,ed)).join(''),s.id!=='sig'||true)}
    if(F.kind==='ssf'){const fr=rowOf(cur);const docs=fr?SP().bookRows().filter(r=>r.f==='F2'&&r.grp===fr.grp):[];
      const ad=ADDENDUM[F.cat]||[];
      h+=SP()._grp('nf:b5','5 · Supporting documents',`${docs.filter(r=>SP().upOf(r.key)||r.src||r.form).length} of ${docs.length} in the book`,`<div style="padding:4px 0 8px">${docs.map(r=>{const up=SP().upOf(r.key);return `<div class="nf-fr" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1.3fr) 90px"><b>${e(r.doc.replace(/ · [^·]+$/,''))}</b><span>${up?'● '+e(up.n):r.form?'● '+e(fileFor(r.form,'pdf')):r.src?'● '+e(r.src):'<span class="nf-tag n">Upload in the Book</span>'}</span><span>${up||r.src||r.form?'<span class="ssl l3">In book</span>':''}</span></div>`}).join('')}</div>
        ${ad.length?`<div style="padding:8px 16px 14px;border-top:1px solid #e5dccd"><div style="font:900 11px Lato,sans-serif;letter-spacing:.7px;text-transform:uppercase;margin-bottom:6px">Addendum presentation for the underwriter · tick what applies</div><div style="display:flex;flex-wrap:wrap;gap:6px 18px">${ad.map(t=>`<label style="display:flex;gap:6px;font-weight:700;font-size:12.5px"><input type="checkbox" ${(o.add||[]).includes(t)?'checked':''} ${ed?'':'disabled'} onchange="GroveNYUF.addm(${q(t)},this.checked)"> ${e(t)}</label>`).join('')}</div></div>`:''}`,true)}
    return h+'</div></div>'}
  const fileFor=(k,ext)=>{const F=def(k);const d=nm(dir())||'Director';const T=title().toUpperCase()||'TITLE';if(!F)return '';if(k.startsWith('ssf:'))return `${T}_${(SP().XT[F.cat+'.a']||[F.title])[0].replace(/[\\/]/g,'-')}_Special Scene Form.${ext}`;
    if(F.pdf==='csi')return `${d}_CSI COI Request_${k.slice(4)}.pdf`;if(F.pdf)return `${d}_Marsh COI Request_${k.slice(5)}.pdf`;if(F.xlsx)return `${T}_Production Task List.xlsx`;return `${T}_${F.title.replace(/ · /,'_')}.${ext}`};

  // ---------- printing (The Grove's own document; Safety Plan, Agreement, Condition Report, Special Scene Form PDF)
  function printSrc(){const F=def(cur);const o=A(cur);let b='';const v=fl=>val(fl,o).v;
    const cell=(fl)=>{const x=v(fl);if(fl.t==='sig')return x&&x.img?`<img src="${e(x.img)}" style="max-height:38px">`:'<span style="display:inline-block;width:220px;border-bottom:1px solid #111">&nbsp;</span>';
      if(fl.t==='ini')return x&&x.t?`<b style="font:italic 600 16px 'EB Garamond',serif">${e(x.t)}</b>`:'<span style="display:inline-block;width:60px;border-bottom:1px solid #111">&nbsp;</span>';
      if(fl.t==='ticks')return fl.opts.map((t,i)=>`${(x||[])[i]?'☑':'☐'} ${e(t)}`).join('<br>');if(fl.t==='date')return e(long(x));
      if(fl.t==='rows')return `<table class="cl-t" style="width:100%"><thead><tr>${fl.cols.map(c=>`<th>${e(c)}</th>`).join('')}</tr></thead><tbody>${(x||[]).map(r=>`<tr><td>${e(r[0])}</td><td>${e(r[1]||'')}</td><td>${e(r[2]||'')}</td></tr>`).join('')}</tbody></table>`;
      if(fl.t==='trs')return 'See the attached page: Transportation schedule.';return e(show(x)).replace(/\n/g,'<br>')};
    for(const s of F.secs){b+=`<div class="prbx" style="break-inside:avoid;margin-bottom:10px"><div style="background:#bd5103;color:#fff;font:900 10px Lato,sans-serif;letter-spacing:.8px;text-transform:uppercase;padding:4px 8px">${e(s.h)}</div><table style="width:100%;border-collapse:collapse;font:10.5px Lato,sans-serif">${s.rows.map(fl=>`<tr><td style="width:34%;padding:5px 8px;border-bottom:1px solid #ddd;font-weight:700;vertical-align:top">${s.box!=null?'':e(fl.l)}</td><td style="padding:5px 8px;border-bottom:1px solid #ddd">${cell(fl)}</td></tr>`).join('')}</table></div>`}
    let att='';const trF=F.secs.flatMap(s=>s.rows).find(fl=>fl.t==='trs');if(trF){const V=v(trF)||{};att=`<section class="prpage portrait"><h2 style="font:600 20px 'EB Garamond',serif">Transportation schedule</h2>${Object.keys(V).sort((a,b)=>+a-+b).map(d=>`<div class="prbx" style="break-inside:avoid;margin:8px 0"><b>Day ${e(d)}${DAYS[d]&&DAYS[d].iso?' · '+e(fmt(DAYS[d].iso)):''}</b><table class="cl-t" style="width:100%;font-size:10px"><thead><tr><th>Vehicle</th><th>Driver</th><th>Driver call</th><th>Passengers</th><th>Equipment</th><th>Secured</th></tr></thead><tbody>${V[d].map(r=>`<tr><td>${e(r.veh)}</td><td>${e(r.drv)}</td><td>${e(r.call)}</td><td>${e(r.pass)}</td><td>${e(r.eq)}</td><td>${e(r.sec)}</td></tr>`).join('')}</tbody></table></div>`).join('')}</section>`}
    const h=`<section class="prpage portrait"><h1 style="font:600 24px 'EB Garamond',serif;margin:0 0 4px">${e(F.title)}</h1><div style="font:700 10px Lato,sans-serif;margin-bottom:10px">${e(title())}</div>${b}</section>${att}`;
    return {h,sel:[['nf',F.title]],opt:{bw:false,prep:''},file:fileFor(cur,'pdf').replace(/\.pdf$/,'')}}

  // ---------- Word: her NYU blank with answers written into its boxes, or the same shape made here
  const xe=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const para=(t,b)=>`<w:p><w:r>${b?'<w:rPr><w:b/></w:rPr>':''}<w:t xml:space="preserve">${xe(t)}</w:t></w:r></w:p>`;
  const paras=t=>String(t||'').split('\n').map(l=>para(l)).join('');
  function ssfAnswers(k){const F=def(k);const o=A(k);const g=id=>show(val(F.secs.flatMap(s=>s.rows).find(x=>x.id===id),o).v);
    const fr=rowOf(k);const docs=(fr?SP().bookRows().filter(r=>r.f==='F2'&&r.grp===fr.grp&&r.form!==fr.form):[]).map(r=>{const up=SP().upOf(r.key);return `${r.doc.replace(/ · [^·]+$/,'')}: ${up?up.n:r.src||'to come'}`});
    return {dn:g('dn'),pa:g('pa'),box:[g('a1'),g('a2'),g('a3'),g('a4'),docs.join('\n')]}}
  async function docxBytes(k){const F=def(k);const X=ssfAnswers(k);const bl=await blank('ssf_'+F.cat);
    if(bl){try{return await fillDocx(bl,X)}catch(x){console.error(x)}}
    const body=para(F.title,true)+para(`Director’s name & email: ${X.dn}`)+para(`Project title / Production Advisor: ${X.pa}`)+['1. What?','2. When & Where?','3. Who?','4. How?','5. Supporting Documents'].map((h,i)=>para(h,true)+paras(X.box[i]||'')).join('');
    const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080"/></w:sectPr></w:body></w:document>`;
    const te=new TextEncoder();return zipStore([{name:'[Content_Types].xml',data:te.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')},
      {name:'_rels/.rels',data:te.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')},
      {name:'word/document.xml',data:te.encode(doc)}],'application/vnd.openxmlformats-officedocument.wordprocessingml.document')}
  // NYU's forms: header labels, then five boxes headed "1 … What?" … "5 … Supporting Documents" (MPV labels box 4 "#5", NYU's typo).
  // Answers go after the last paragraph of each box's own block (inside its table cell when it has one).
  async function fillDocx(bytes,X){const Z=await unzipAll(bytes);const z=Z.find(f=>f.name==='word/document.xml');if(!z)throw new Error('docx');let xml=new TextDecoder().decode(z.data);
    const txt=p=>(p.match(/<w:t[^>]*>[^<]*<\/w:t>/g)||[]).map(t=>t.replace(/<[^>]+>/g,'')).join('');
    const P=[];xml.replace(/<w:p[ >][\s\S]*?<\/w:p>/g,(m,i)=>{P.push({i,m,t:txt(m)});return m});
    const heads=[/^\s*#?\s*1\b.*what/i,/^\s*#?\s*2\b.*when/i,/^\s*#?\s*3\b.*who/i,/^\s*#?\s*[45]\b.*how/i,/^\s*#?\s*[56]\b.*support/i];
    const at=heads.map(re=>P.findIndex(p=>re.test(p.t)));if(at.filter(i=>i>=0).length<3)throw new Error('boxes not found');
    const ins=[];// [position, xml]
    const lbl=(re,v)=>{const p=P.find(x=>re.test(x.t));if(!p||!v)return;ins.push([p.i+p.m.length,para(v)])};
    lbl(/director.?s name/i,X.dn);lbl(/project title/i,X.pa);
    at.forEach((k,b)=>{if(k<0||!X.box[b])return;const nx=at.slice(b+1).find(i=>i>=0);const end=nx!=null&&nx>=0?nx:P.length;
      // the block: paragraphs after the heading up to the next heading, but stop at the heading's table cell end
      const cellEnd=xml.indexOf('</w:tc>',P[k].i);let last=P[k];for(let j=k+1;j<end;j++){if(cellEnd>0&&P[j].i>cellEnd)break;last=P[j]}
      ins.push([last.i+last.m.length,paras(X.box[b])])});
    ins.sort((a,b)=>b[0]-a[0]);for(const [p,s] of ins)xml=xml.slice(0,p)+s+xml.slice(p);
    z.data=new TextEncoder().encode(xml);z.m=0;return zipStore(Z.map(f=>({name:f.name,data:f.data})),'application/vnd.openxmlformats-officedocument.wordprocessingml.document')}

  // ---------- zip helpers (read with the browser's inflate, write stored)
  const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}})();
  const pipe=async(u8,ds)=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(ds)).arrayBuffer());
  async function unzipAll(u){u=u instanceof Uint8Array?u:new Uint8Array(u);const dv=new DataView(u.buffer,u.byteOffset,u.byteLength);let p=u.length-22;while(p>=0&&dv.getUint32(p,true)!==0x06054b50)p--;if(p<0)throw new Error('zip');
    const n=dv.getUint16(p+10,true);let q2=dv.getUint32(p+16,true);const td=new TextDecoder(),out=[];
    for(let i=0;i<n;i++){const m=dv.getUint16(q2+10,true),cs=dv.getUint32(q2+20,true),nl=dv.getUint16(q2+28,true),el=dv.getUint16(q2+30,true),cl=dv.getUint16(q2+32,true),lo=dv.getUint32(q2+42,true);
      const name=td.decode(u.subarray(q2+46,q2+46+nl));const s=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);const raw=u.slice(s,s+cs);out.push({name,m:0,data:m===8?await pipe(raw,new DecompressionStream('deflate-raw')):raw});q2+=46+nl+el+cl}return out}
  function zipStore(files,type){const te=new TextEncoder(),parts=[],cen=[];let off=0;
    for(const f of files){const nm0=te.encode(f.name);const d=f.data;const crc=CRC(d);const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm0.length,true);
      parts.push(new Uint8Array(h.buffer),nm0,d);const z=new DataView(new ArrayBuffer(46));z.setUint32(0,0x02014b50,true);z.setUint16(4,20,true);z.setUint16(6,20,true);z.setUint16(8,0x0800,true);z.setUint32(16,crc,true);z.setUint32(20,d.length,true);z.setUint32(24,d.length,true);z.setUint16(28,nm0.length,true);z.setUint32(42,off,true);cen.push(new Uint8Array(z.buffer),nm0);off+=30+nm0.length+d.length}
    const cs=cen.reduce((a,b)=>a+b.length,0);const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cs,true);end.setUint32(16,off,true);
    return new Blob([...parts,...cen,new Uint8Array(end.buffer)],{type:type||'application/zip'})}
  const dl=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)};

  // ---------- filled PDFs: NYU's own fields, matched by name
  const PDFMAP={marsh_loc:[[/request.?date/i,'rd'],[/advisor.*name|production advisor$/i,'pn'],[/advisor.*e-?mail/i,'pe'],[/company|entity/i,'co'],[/date.*cert|cert.*needed/i,''],[/contact/i,''],[/^address/i,'ad'],[/city|zip/i,'cz'],[/phone/i,''],[/fax/i,''],[/^e-?mail/i,''],[/operation|description|comment/i,'de'],[/title/i,'tt'],[/start/i,'sd'],[/end/i,'ed'],[/director.*e-?mail/i,'de2'],[/director/i,'dr'],[/^text2$/i,'tt'],[/^text3$/i,'sd'],[/^text4$/i,'ed'],[/^text5$/i,'dr'],[/^text6$/i,'de2']],
    csi:[[/^name$/i,'nm'],[/policy/i,'pn'],[/home.*street|street/i,'ad'],[/city|zip/i,'cz'],[/e-?mail/i,'em'],[/telephone|phone/i,'tp'],[/advisor/i,'pa'],[/production.?name/i,'pd'],[/shoot|start.*end/i,'sd'],[/holder|loss payee/i,'ch'],[/value/i,'ev'],[/rental.?date/i,'rd']]};
  PDFMAP.marsh_ven=PDFMAP.marsh_loc;
  async function pdfBytes(k){const F=def(k);const bl=await blank(F.pdf);if(!bl)return null;const Lb=await GroveForms.lib();const doc=await Lb.PDFDocument.load(bl,{ignoreEncryption:true});const form=doc.getForm();const o=A(k);
    const V=Object.fromEntries(F.secs.flatMap(s=>s.rows).map(fl=>{const x=val(fl,o).v;return [fl.id,fl.t==='date'?(x?D0(x).toLocaleDateString('en-US'):''):show(x)]}));
    for(const fd of form.getFields()){const n=fd.getName();const m=PDFMAP[F.pdf].find(([re])=>re.test(n));if(!m||!V[m[1]])continue;
      // NYU's own wording in a field stays exactly as it is: only its [Film Title, Filming Dates, Director Name] placeholder is filled
      try{if(!fd.setText)continue;const cur=fd.getText?String(fd.getText()||''):'';const ph=/\[[^\]]*(title|date|director|name)[^\]]*\]/i;
        if(cur&&ph.test(cur))fd.setText(cur.replace(ph,V[m[1]]));else if(cur&&m[1]==='de')continue;else fd.setText(V[m[1]])}catch(x){}}
    return await doc.save()}

  // ---------- Task List: a filled copy of NYU's workbook (header cells found by their labels)
  async function xlsxBytes(){const bl=await blank('task');if(!bl)return null;const Z=await unzipAll(bl);const td=new TextDecoder(),te=new TextEncoder();
    const ssF=Z.find(z=>z.name==='xl/sharedStrings.xml');const SS=ssF?[...td.decode(ssF.data).matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m=>(m[1].match(/<t[^>]*>([^<]*)<\/t>/g)||[]).map(t=>t.replace(/<[^>]+>/g,'')).join('')):[];
    const wb=td.decode(Z.find(z=>z.name==='xl/workbook.xml').data);const rels=td.decode(Z.find(z=>z.name==='xl/_rels/workbook.xml.rels').data);
    const sheets=[...wb.matchAll(/<sheet [^>]*name="([^"]+)"[^>]*r:id="([^"]+)"/g)].map(m=>({name:m[1],file:'xl/'+((rels.match(new RegExp(`Id="${m[2]}"[^>]*Target="([^"]+)"`))||rels.match(new RegExp(`Target="([^"]+)"[^>]*Id="${m[2]}"`))||[])[1]||'').replace(/^\/?xl\//,'')}));
    const colN=c=>c.split('').reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0),colL=n=>{let s='';while(n){const r=(n-1)%26;s=String.fromCharCode(65+r)+s;n=Math.floor((n-1)/26)}return s};
    const o=A('task');const Fh=taskDef().secs[0].rows;const hv=id=>{const fl=Fh.find(x=>x.id===id);const v=val(fl,o).v;return fl.t==='date'&&v?D0(v).toLocaleDateString('en-US'):show(v)};
    const scenes=Object.keys(S).filter(k=>!S[k].cut).sort((a,b)=>parseFloat(a)-parseFloat(b));const slugNYU=s=>{const ie=/INT/.test(s.ie||'')&&/EXT/.test(s.ie||'')?'INT./EXT.':/EXT/.test(s.ie||'')?'EXT.':'INT.';const n=/NIGHT|EVENING/.test(s.dn||'')?'NIGHT':'DAY';return ie==='INT./EXT.'?`INT./EXT. – ${n[0]}`:`${ie} – ${n}`};
    const kinds=sc=>{const L0=SP().items(sc);return L0.length>1?'MULTIPLE':L0.length?(SP().XT[L0[0].cat+'.'+L0[0].sub]||[''])[0]:'*N/A* (NO Special Scenes)'};
    const castRows=Object.keys(typeof CAST!=='undefined'?CAST:{}).map(k=>({k,c:CAST[k]}));const P=(()=>{try{return GrovePeople.all()}catch(x){return []}})();
    let wrote=0;
    for(const sh of sheets){const z=Z.find(x=>x.name===sh.file);if(!z)continue;let xml=td.decode(z.data);const cells={};
      xml.replace(/<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,(m,c,r,at,inner)=>{let t='';if(inner){const v=(inner.match(/<v>([^<]*)<\/v>/)||[])[1];if(/t="s"/.test(at)&&v!=null)t=SS[+v]||'';else{const it=(inner.match(/<t[^>]*>([^<]*)<\/t>/)||[])[1];t=it!=null?it:(v||'')}}cells[c+r]={c,r:+r,t:String(t).trim()};return m});
      const E=new Map();const put=(ref,v)=>{if(v!=null&&v!=='')E.set(ref,String(v))};
      const find=re=>Object.values(cells).filter(x=>re.test(x.t));
      const right=(re,v)=>{for(const x of find(re)){const ref=colL(colN(x.c)+1)+x.r;if(!(cells[ref]&&cells[ref].t))put(ref,v);break}};
      if(/F1/i.test(sh.name)){right(/director.*name/i,hv('dn'));right(/director.*phone|^phone/i,hv('dp'));right(/director.*e-?mail|^e-?mail/i,hv('de'));right(/^title|project title/i,hv('tt'));right(/course/i,hv('cs'));right(/advisor/i,hv('pa'));right(/initial.*review/i,hv('ir'));right(/check-?out/i,hv('co'));right(/first.*film/i,hv('ff'));right(/return/i,hv('rt'));
        const sh0=find(/^sc(ene)?\s*#/i)[0];if(sh0){const hdr=Object.values(cells).filter(x=>x.r===sh0.r);const col=re=>{const x=hdr.find(y=>re.test(y.t));return x?x.c:null};const C={sc:sh0.c,ie:col(/int|ext|d\/n/i),sl:col(/slug|set|location/i),ca:col(/cast/i),de:col(/desc|synopsis/i),ss:col(/special/i)};
          scenes.forEach((k,i)=>{const r=sh0.r+1+i;const s=S[k];put(C.sc+r,k);if(C.ie)put(C.ie+r,slugNYU(s));if(C.sl)put(C.sl+r,s.set);if(C.ca)put(C.ca+r,(s.cast||[]).join(', '));if(C.de)put(C.de+r,s.syn);if(C.ss)put(C.ss+r,kinds(k))})}
        const chH=find(/^character/i).find(x=>Object.values(cells).some(y=>y.r===x.r&&/age/i.test(y.t)));if(chH){const hdr=Object.values(cells).filter(x=>x.r===chH.r);const ag=hdr.find(y=>/age/i.test(y.t));const no=hdr.find(y=>/^#|no\.?$/i.test(y.t));
          castRows.forEach((x,i)=>{const r=chH.r+1+i;if(no)put(no.c+r,x.k);put(chH.c+r,x.c.ch);const p=P.find(y=>y.kind==='cast'&&String(y.ck)===String(x.k));if(ag&&p&&p.minor&&p.age)put(ag.c+r,p.age)})}}
      if(/F5/i.test(sh.name)){const cH=find(/^character/i)[0];if(cH){const hdr=Object.values(cells).filter(x=>x.r===cH.r);const col=re=>{const x=hdr.find(y=>re.test(y.t));return x?x.c:null};const C={la:col(/last/i),fi:col(/first/i),un:col(/union/i),em:col(/e-?mail/i),ph:col(/phone|cell/i)};
          castRows.forEach((x,i)=>{const r=cH.r+1+i;put(cH.c+r,x.c.ch);const p=P.find(y=>y.kind==='cast'&&String(y.ck)===String(x.k));const n=(p&&nm(p))||x.c.actor||'';const pr=n.trim().split(/\s+/);if(C.fi)put(C.fi+r,pr.slice(0,-1).join(' ')||pr[0]);if(C.la&&pr.length>1)put(C.la+r,pr.slice(-1)[0]);
            if(C.un&&p&&p.union)put(C.un+r,/SAG/.test(p.union)?'SAG':/Non/.test(p.union)?'N/A':'Other');const c2=p?ct(p):{};if(C.em)put(C.em+r,c2.email);if(C.ph)put(C.ph+r,c2.cell)})}
        const pH=find(/^position/i)[0];if(pH){const hdr=Object.values(cells).filter(x=>x.r===pH.r);const nmC=hdr.find(y=>/name/i.test(y.t));const af=hdr.find(y=>/affiliation/i.test(y.t));const tr=hdr.find(y=>/training/i.test(y.t));
          for(const x of Object.values(cells).filter(y=>y.c===pH.c&&y.r>pH.r&&y.t)){const c=crew().find(z=>String(z.r.title||'').trim().toLowerCase()===x.t.toLowerCase());if(!c)continue;if(nmC)put(nmC.c+x.r,nm(c.p));if(af&&c.p.nyuAff)put(af.c+x.r,c.p.nyuAff);if(tr&&c.p.nyuTr)put(tr.c+x.r,c.p.nyuTr)}}}
      if(!E.size)continue;wrote+=E.size;
      for(const [ref,v] of E){const m=/^([A-Z]+)(\d+)$/.exec(ref);const cellX=`<c r="${ref}"__A__ t="inlineStr"><is><t xml:space="preserve">${xe(v)}</t></is></c>`;
        const re=new RegExp(`<c r="${ref}"([^>]*?)(?:\\/>|>[\\s\\S]*?<\\/c>)`);if(re.test(xml)){xml=xml.replace(re,(all0,at)=>cellX.replace('__A__',at.replace(/\s*t="[^"]*"/,'')));continue}
        const rr0=new RegExp(`<row r="${m[2]}"([^>]*?)(\\/>|>([\\s\\S]*?)<\\/row>)`);if(rr0.test(xml)){xml=xml.replace(rr0,(all0,at,_e,inner)=>{inner=inner||'';const cs=[...inner.matchAll(/<c r="([A-Z]+)\d+"[\s\S]*?(?:\/>|<\/c>)/g)];const at2=at.replace(/\s*spans="[^"]*"/,'');
            const after=cs.find(c=>colN(c[1])>colN(m[1]));const nc=cellX.replace('__A__','');const inner2=after?inner.slice(0,after.index)+nc+inner.slice(after.index):inner+nc;return `<row r="${m[2]}"${at2}>${inner2}</row>`});continue}
        xml=xml.replace(/<sheetData\s*\/>/,'<sheetData></sheetData>');const rows=[...xml.matchAll(/<row r="(\d+)"/g)];const nx=rows.find(r=>+r[1]>+m[2]);const nr=`<row r="${m[2]}">${cellX.replace('__A__','')}</row>`;
        xml=nx?xml.slice(0,nx.index)+nr+xml.slice(nx.index):xml.replace('</sheetData>',nr+'</sheetData>')}
      z.data=te.encode(xml)}
    // Excel recalculates on open; drop a stale calc chain if any
    const out=Z.filter(z=>z.name!=='xl/calcChain.xml');if(out.length!==Z.length){const ctf=out.find(z=>z.name==='[Content_Types].xml');if(ctf)ctf.data=te.encode(td.decode(ctf.data).replace(/<Override[^>]*calcChain[^>]*\/>/,''));const wr=out.find(z=>z.name==='xl/_rels/workbook.xml.rels');if(wr)wr.data=te.encode(td.decode(wr.data).replace(/<Relationship[^>]*calcChain[^>]*\/>/,''))}
    return {blob:zipStore(out.map(z=>({name:z.name,data:z.data})),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'),n:wrote}}

  // ---------- Rules & Requirements › Schools: NYU's Production Book forms
  function schoolsRe(){const el=document.getElementById('ghFest');if(el&&el.isConnected&&SP()&&document.querySelector('.gh-ruseg .on')&&/Schools/.test(document.querySelector('.gh-ruseg .on').textContent))SP().schools(el)}
  const BLANKS=()=>[['marsh_loc','Marsh COI Request · location (fillable PDF)'],['marsh_ven','Marsh COI Request · vendor (fillable PDF)'],['csi','CSI COI Request (fillable PDF)'],['task','Production Task List (Excel workbook)'],
    ...SP().RISK.map(([c])=>['ssf_'+c,`Special Scene Form · ${SP().catS(c)} (Word)`])];
  const STDL=[['ep','How to call for emergency help on set'],['wo','How often the weather is checked'],['ws','Which weather service'],['gs','Cast & crew safety summary and link'],['nyuid','NYU ID#'],['dept','Department / school']];
  function schoolsExtra(){loadRS();if(!RS)return '<div>Loading…</div>';const B=RS.blanks||{};
    const certs=(RS.certs&&RS.certs.length?RS.certs:CERTS0.map(n=>({n,a:''})));
    return `<details class="cl-g" open style="margin:0 0 14px"><summary style="padding:12px 16px;cursor:pointer"><b style="font:600 21px 'EB Garamond',serif;color:#111">NYU · Production Book forms</b></summary><div style="padding:0 16px 16px">
      <h3 style="font:600 17px 'EB Garamond',serif;margin:6px 0">Blank forms</h3><div style="font-size:12.5px;margin-bottom:6px">Upload NYU’s own blanks once (from NYU’s Production Book folder). A new NYU revision: upload the new one. Kept in your account only.</div>
      <table class="pb-tbl"><thead><tr><th>Form</th><th style="width:220px">Uploaded</th><th style="width:150px"></th></tr></thead><tbody>${BLANKS().map(([k,l])=>`<tr><td><b>${e(l)}</b></td><td>${B[k]?`${e(B[k].n)} · ${e(fmt(I(new Date(B[k].at))))}`:'—'}</td><td><button class="ssp-b" onclick="GroveNYUF.upBlank('${k}')">${B[k]?'Replace':'Upload'}</button>${B[k]?` <button class="cl-a" aria-label="Remove ${e(l)}" onclick="GroveNYUF.rmBlank('${k}',this)">✕</button>`:''}</td></tr>`).join('')}</tbody></table>
      <h3 style="font:600 17px 'EB Garamond',serif;margin:16px 0 6px">Standard answers</h3><div style="font-size:12.5px;margin-bottom:6px">Typed once, filled in on every NYU production (still editable on each form).</div>
      ${STDL.map(([k,l])=>`<label style="display:flex;flex-direction:column;gap:3px;margin-bottom:8px;font-weight:700;font-size:12.5px">${e(l)}<textarea rows="2" aria-label="${e(l)}" style="font:13px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:5px;color:#111" onchange="GroveNYUF.stdSet('${k}',this.value)">${e(RS.std[k]||'')}</textarea></label>`).join('')}
      <h3 style="font:600 17px 'EB Garamond',serif;margin:16px 0 6px">Certificate holders</h3><div style="font-size:12.5px;margin-bottom:6px">NYU’s common list (Rentals read-me). Add each one’s address as NYU gives it; COI requests fill from here.</div>
      <table class="pb-tbl"><thead><tr><th style="width:220px">Vendor</th><th>Address</th><th style="width:40px"></th></tr></thead><tbody>${certs.map((c,i)=>`<tr><td><input aria-label="Certificate holder ${i+1}" value="${e(c.n)}" onchange="GroveNYUF.cert(${i},'n',this.value)"></td><td><input aria-label="Address, ${e(c.n)}" style="width:100%" value="${e(c.a||'')}" onchange="GroveNYUF.cert(${i},'a',this.value)"></td><td><button class="cl-a" aria-label="Remove ${e(c.n)}" onclick="GroveNYUF.certDel(${i},this)">✕</button></td></tr>`).join('')}</tbody></table>
      <button class="ssp-b" style="margin-top:8px" onclick="GroveNYUF.cert(-1)">+ Certificate holder</button></div></details>`}

  // ---------- API
  const mutA=(k,fn)=>{if(!canEd())return;const o=A(k);fn(o);putA(k,o);rr()};
  const fld=(k,fid)=>{const F=def(k);return F&&F.secs.flatMap(s=>s.rows).find(x=>x.id===fid)};
  window.GroveNYUF={def,count,zip:(files)=>zipStore(files),
    done(k){const c=count(k);return c.n>0&&c.a===c.n},
    cur:()=>cur,html,
    open(k){if(!def(k))return;cur=k;tday=null;try{if(GroveBoard.tool()!=='clear'){GroveShell.tool('clear',SP().pageName());setTimeout(()=>{cur=k;rr()},300);return}}catch(x){}rr();window.scrollTo(0,0)},
    close(){cur=null;rr()},
    set(k,fid,v){setV(k,fid,v)},
    tick(k,fid,i,on){const fl=fld(k,fid);if(!fl)return;const x=val(fl,A(k));const v=(Array.isArray(x.v)?x.v.slice():fl.opts.map(()=>false));while(v.length<fl.opts.length)v.push(false);v[i]=!!on;setV(k,fid,v)},
    padd(k,fid,n){const fl=fld(k,fid);const x=val(fl,A(k));const v=(Array.isArray(x.v)?x.v.slice():[]);if(!v.includes(n))v.push(n);setV(k,fid,v)},
    prm(k,fid,n){const fl=fld(k,fid);const x=val(fl,A(k));setV(k,fid,(Array.isArray(x.v)?x.v:[]).filter(y=>y!==n))},
    cell(k,fid,i,j,v){const fl=fld(k,fid);const x=val(fl,A(k));const R=JSON.parse(JSON.stringify(x.v||[]));if(!R[i])return;R[i][j]=v;setV(k,fid,R)},
    tday(d){tday=d;rr()},
    trs(k,fid,d,i,c,v){const fl=fld(k,fid);const x=val(fl,A(k));const V=JSON.parse(JSON.stringify(x.v||{}));V[d]=V[d]||[];if(!V[d][i])return;V[d][i][c]=v;setV(k,fid,V)},
    trsAdd(k,fid,d){const fl=fld(k,fid);const x=val(fl,A(k));const V=JSON.parse(JSON.stringify(x.v||{}));V[d]=(V[d]||[]).concat([{veh:'',drv:'',call:'',pass:'',eq:'',sec:''}]);setV(k,fid,V)},
    trsDel(k,fid,d,i){const fl=fld(k,fid);const x=val(fl,A(k));const V=JSON.parse(JSON.stringify(x.v||{}));(V[d]||[]).splice(i,1);if(V[d]&&!V[d].length)delete V[d];setV(k,fid,V)},
    back(k,fid){mutA(k,o=>{delete o.a[fid];delete o.b[fid]})},
    useNew(k,fid){mutA(k,o=>{delete o.a[fid];delete o.b[fid]})},
    keep(k,fid){const fl=fld(k,fid);let pre;try{pre=fl.pre()}catch(x){}mutA(k,o=>{o.b[fid]=J(pre)})},
    std(k,fid){const fl=fld(k,fid);if(!fl||!fl.std)return;loadRS();const v=val(fl,A(k)).v;if(!RS)return;RS.std=Object.assign({},RS.std,{[fl.std]:v});saveRS().then(()=>{mutA(k,o=>{delete o.a[fid];delete o.b[fid]});tst('Saved to your NYU rule set')})},
    stdSet(key,v){loadRS();if(!RS)return;RS.std=Object.assign({},RS.std,{[key]:v});if(!v)delete RS.std[key];saveRS()},
    async sign(k,fid,role){try{if(window.GroveSign&&!GroveSign.loaded())await GroveSign.load()}catch(x){}const c=window.GroveSign&&GroveSign.can(role);if(!c){tst(`No stored ${role==='Director'?'Director’s':'Producer’s'} signature yet. Save one from your account menu.`);return}setV(k,fid,{img:c.img,at:Date.now()})},
    unsign(k,fid){setV(k,fid,'')},
    initials(k,fid){const d=nm(dir());if(!d){tst('Add the Director in People first.');return}setV(k,fid,{t:d.split(/\s+/).map(w=>w[0]).join('').toUpperCase()})},
    split(on){if(!cur||!cur.startsWith('ssf:'))return;const base=cur.split(':').slice(0,2).join(':');mutA(base,o=>{o.split=!!on});if(!on)cur=base;else{const s=ssScenes(base.split(':')[1])[0];if(s)cur=base+':'+s}rr()},
    inc(t,on){if(!cur)return;mutA(cur.split(':').slice(0,2).join(':'),o=>{o.inc=Object.assign({},o.inc);if(on)o.inc[t]=1;else delete o.inc[t]})},
    addm(t,on){if(!cur)return;mutA(cur.split(':').slice(0,2).join(':'),o=>{const s=new Set(o.add||[]);if(on)s.add(t);else s.delete(t);o.add=[...s]})},
    adds(k){return A(k).add||[]},
    print(){if(!cur)return;GrovePrint.print(printSrc)},
    async word(){if(!cur)return;try{dl(await docxBytes(cur),fileFor(cur,'docx'))}catch(x){console.error(x);tst('The Word file could not be made.')}},
    async pdf(){if(!cur)return;try{const b=await pdfBytes(cur);if(!b){tst('Upload NYU’s blank form in Rules & Requirements › Schools first.');return}dl(new Blob([b],{type:'application/pdf'}),fileFor(cur,'pdf'))}catch(x){console.error(x);tst('The PDF could not be filled. Check that it is NYU’s fillable form.')}},
    async xlsx(){try{const o=await xlsxBytes();if(!o){tst('Upload NYU’s Task List workbook in Rules & Requirements › Schools first.');return}dl(o.blob,fileFor('task','xlsx'));if(!o.n)tst('No matching headings were found in this workbook; nothing was filled.')}catch(x){console.error(x);tst('The workbook could not be filled.')}},
    async bytes(k){const F=def(k);if(!F)return null;if(F.pdf){const b=await pdfBytes(k);return b?{name:fileFor(k,'pdf'),data:new Uint8Array(b)}:null}
      if(F.kind==='ssf'){const bl=await docxBytes(k);return {name:fileFor(k,'docx'),data:new Uint8Array(await bl.arrayBuffer())}}if(F.xlsx){const o=await xlsxBytes();return o?{name:fileFor(k,'xlsx'),data:new Uint8Array(await o.blob.arrayBuffer())}:null}return null},
    toSchools(){try{GroveShell.home();setTimeout(()=>{try{GroveHome.tab('rules');GroveHome.ruSeg('Schools')}catch(x){}},500)}catch(x){}},
    upBlank(k){const i=document.createElement('input');i.type='file';i.accept=k==='task'?'.xlsx':k.startsWith('ssf_')?'.docx':'application/pdf';i.onchange=async()=>{const fl=i.files&&i.files[0];if(!fl)return;if(fl.size>15000000){tst('This file is over 15 MB.');return}
        const c=acct();if(!c)return;loadRS();const u='data:;base64,'+GroveForms.toB64(new Uint8Array(await fl.arrayBuffer()));const n=Math.ceil(u.length/PIECE);
        try{const old=(await c.doc('nyub_'+k).get().catch(()=>null));const was=old&&old.exists?(old.data().n||0):0;
          for(let j=0;j<n;j++)await c.doc('nyub_'+k+'_'+j).set({kind:'nyubp',u:u.slice(j*PIECE,(j+1)*PIECE)});
          await c.doc('nyub_'+k).set({kind:'nyub',n});for(let j=n;j<was;j++)c.doc('nyub_'+k+'_'+j).delete().catch(()=>{});
          RS=RS||{std:{},certs:[],blanks:{}};RS.blanks=Object.assign({},RS.blanks,{[k]:{n:String(fl.name).slice(0,120),at:Date.now()}});delete BL[k];await saveRS();tst('Uploaded to your NYU rule set');schoolsRe()}catch(x){tst('Couldn’t save to your account. Check your connection.')}};i.click()},
    rmBlank(k,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove?';return}const c=acct();if(!c||!RS)return;c.doc('nyub_'+k).get().then(d=>{const n=d.exists?(d.data().n||0):0;for(let j=0;j<n;j++)c.doc('nyub_'+k+'_'+j).delete().catch(()=>{});c.doc('nyub_'+k).delete().catch(()=>{})}).catch(()=>{});RS.blanks=Object.assign({},RS.blanks);delete RS.blanks[k];delete BL[k];saveRS();schoolsRe()},
    cert(i,k,v){loadRS();if(!RS)return;let C=(RS.certs&&RS.certs.length?RS.certs:CERTS0.map(n=>({n,a:''}))).map(x=>Object.assign({},x));if(i<0)C.push({n:'',a:''});else if(C[i])C[i][k]=String(v||'').trim();RS.certs=C;saveRS();if(i<0)schoolsRe()},
    certDel(i,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove?';return}loadRS();if(!RS)return;const C=(RS.certs&&RS.certs.length?RS.certs:CERTS0.map(n=>({n,a:''}))).slice();C.splice(i,1);RS.certs=C;saveRS();schoolsRe()},
    _rs:()=>RS,_reset(){cur=null}};
  // hook into the Production Book page and the Schools tab
  const reg=n=>{if(!window.GroveSpecial){if((n||0)<50)setTimeout(()=>reg((n||0)+1),100);return}GroveSpecial.schoolsExtra=schoolsExtra;
    const _h=GroveSpecial.html;GroveSpecial.html=function(){return cur&&def(cur)?html():_h()}};reg();
})();
