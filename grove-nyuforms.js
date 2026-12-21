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
  const sem=()=>{const c=nyuS('nyuCourse');if(c)return c;const d=D0(firstD());if(!d)return '';const m=d.getMonth();return `${m<5?'Spring':m<8?'Summer':'Fall'} ${d.getFullYear()}`};
  const tc=t=>String(t||'').split(' ').map((w,i)=>i&&/^(a|an|the|of|by|to|and|or|in|on|for|per)$/i.test(w)?w.toLowerCase():w.charAt(0).toUpperCase()+w.slice(1)).join(' ');
  // "12 Main St, Warwick, NY 10990" -> street / city, state, zip
  const adr=a=>{a=String(a||'').trim();const m=a.match(/^(.*?),\s*([^,]+?),\s*([A-Za-z]{2})\.?\s*(\d{5}(?:-\d{4})?)?\s*$/);return m?{st:m[1],city:m[2],state:m[3].toUpperCase(),zip:m[4]||'',csz:`${m[2]}, ${m[3].toUpperCase()}${m[4]?' '+m[4]:''}`}:{st:a,city:'',state:'',zip:'',csz:''}};
  const permOf=n=>{try{return GrovePB.permOf(n)}catch(x){return ''}};
  const callM=d=>{let call=(DAYS[d]||{}).call,wrap=null;try{const M=window.GroveCall&&GroveCall.model&&GroveCall.model(+d);if(M&&M.rows&&M.rows.length){call=M.rows[0].start;const w=M.rows.find(r=>r.kind==='WRAP');if(w)wrap=w.end!=null?w.end:w.start}}catch(x){}return {call,wrap}};
  const isoD=d=>{try{return GroveClear._k.isoOf(d)||''}catch(x){return (DAYS[d]||{}).iso||''}};
  const PAn=()=>GroveDetails.get('advisor'),PAe=()=>GroveDetails.get('advisorEmail');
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
    const V=nds().filter(n=>n.src==='rent'&&!n.cut&&/\b(van|truck|vehicle|car|suv|minivan|cargo|pickup)\b/i.test((n.n||'')+' '+(n.dept||'')));const pw=(k,f,verb)=>{const R=V.filter(n=>n[f]).map(n=>({veh:n.n||'Vehicle',drv:pname(n.brings||n.own||n.retWho)||'',call:'',pass:'',eq:'',sec:'',note:`${verb} ${fmt(n[f])}${n.from?' · '+n.from:''}`}));if(R.length)out[k]=R};
    pw('prep','pu','Pick up');pw('wrap','ret','Return');
    return Object.keys(out).length?out:undefined}
  const travelVeh=()=>{const V=[];for(const t of trvs())for(const v of t.d.veh||[])V.push(v);return V};
  const pname=id=>{try{const p=GrovePeople.get(id);return p?nm(p):''}catch(x){return ''}};
  function hoursOf(r){const a=parseT(r.call),b=parseT(String(r.sec||'').split(/[·,]/)[0]);if(a==null||b==null)return null;let m=b-a;if(m<0)m+=1440;return m}
  function parseT(s){const r=GroveTime.read(s);return r==null||r===undefined?null:r}
  const hrs=m=>`${Math.floor(m/60)} hr${m%60?' '+m%60+' min':''}`;

  // miles between a location and its hospital / police / fire station, worked out once from the two addresses
  const MI={};const hav=(a,b)=>{const R=3958.8,r=x=>x*Math.PI/180;const dLa=r(b.la-a.la),dLo=r(b.lo-a.lo);const h=Math.sin(dLa/2)**2+Math.cos(r(a.la))*Math.cos(r(b.la))*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
  async function geo(t){t=String(t||'').replace(/^[^·]*·\s*/,m=>/\d/.test(m)?m:'').trim();if(!t)return null;try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q='+encodeURIComponent(t),{headers:{'Accept-Language':'en'}});const j=await r.json();return j&&j[0]?{la:+j[0].lat,lo:+j[0].lon}:null}catch(x){return null}}
  function milesOf(n,k){const l=L(n);const a=l.address,b=l[k];if(!a||!b)return '';const key=n+'|'+k+'|'+a+'|'+b;if(key in MI)return MI[key];MI[key]='';
    (async()=>{const A=await geo(a),Bp=await geo(b);if(!A||!Bp)return;const mi=hav(A,Bp)*1.25;MI[key]=mi<10?mi.toFixed(1):String(Math.round(mi));rr()})();return ''}
  // ---------- the forms
  function spDef(){const D=dir(),P=prods();const exts=Object.keys(S).filter(k=>/EXT/.test(S[k].ie||'')&&!S[k].cut);
    const ways=()=>{const T=trvs();if(!T.length)return undefined;const kinds=new Set(T.flatMap(t=>(t.d.veh||[]).map(v=>v.kind)));const modes=new Set(T.flatMap(t=>Object.values(t.d.ppl||{}).map(p=>p.mode||p.how||'')));
      return [modes.has('Subway')||modes.has('Bus')||modes.has('Walk'),kinds.has('Rideshare')||modes.has('Rideshare')||modes.has('Car service'),kinds.has('Personal')||modes.has('Own car'),kinds.has('Rental')]};
    const rentCo=()=>{const v=[...new Set(nds().filter(n=>n.src==='rent'&&n.from&&/van|truck|vehicle|car|suv|minivan/i.test((n.n||'')+' '+(n.dept||''))).map(n=>String(n.from).trim()))];return v.join(', ')||undefined};
    const rentDrv=()=>[...new Set(travelVeh().filter(v=>v.kind==='Rental').map(v=>pname(v.driver)).filter(Boolean))].join(', ')||undefined;
    const persV=()=>travelVeh().filter(v=>v.kind==='Personal');
    return {id:'sp',title:'Safety Plan',folder:'F2',secs:[
      {id:'names',h:'Names',rows:[f('dir','Director name (print)','txt',()=>nm(D),'People'),f('pro','Producer name (print)','txt',()=>P.map(nm).join(', '),'People'),f('tit','Project title','txt',title,'Settings'),f('sem','Project / semester & year','txt',sem,'Settings')]},
      {id:'trans',h:'Transportation and travel',rows:[f('pt','How cast and crew travel to set','ticks',ways,'Travel plan',{opts:['Self-Report via Public Transportation','Self-Report via Car Service (Uber, Lyft, Yellow Cab)','Self-Report in Personal Vehicle','Travel in a Rented Production Vehicle']}),
        f('prc','Vehicle rental company(ies) · people','txt',rentCo,'Production & Set Needs',{red:v=>CANT.find(c=>new RegExp(c.replace('-','.?'),'i').test(v))?[`${CANT.find(c=>new RegExp(c.replace('-','.?'),'i').test(v))} is listed`,'NYU (Safety Plan): CC Rentals, Edge Auto and U-Haul don’t provide the required $500,000 liability coverage.']:null}),
        f('et','How the equipment travels','ticks',()=>{const w=ways();return w?[false,false,w[2],w[3]]:undefined},'Travel plan',{opts:['Via Public Transportation','Via Car Service (Uber, Lyft, Yellow Cab)','Via Personal Vehicle','Via Rented Production Vehicle']}),
        f('erc','Vehicle rental company(ies) · equipment','txt',rentCo,'Production & Set Needs',{red:v=>CANT.find(c=>new RegExp(c.replace('-','.?'),'i').test(v))?[`${CANT.find(c=>new RegExp(c.replace('-','.?'),'i').test(v))} is listed`,'NYU (Safety Plan): CC Rentals, Edge Auto and U-Haul don’t provide the required $500,000 liability coverage.']:null})]},
      {id:'sched',h:'Transportation schedule and plan',rows:[f('trs','Each vehicle, each day: driver call to vehicle secured','trs',trsPre,'Travel plan')]},
      {id:'rent',h:'Rented production vehicles',rows:[f('r1','Confirm','ticks',null,'',{opts:['The vehicle has the required $500,000 liability coverage','I purchased the required Collision Liability Waiver','I have copies of valid driver’s licenses for all drivers']}),
        f('rd','Name(s) of the driver(s)','txt',rentDrv,'Travel plan'),f('rp','Commercial plates: road maps and driving routes researched?','yn',null,'',{opts:['YES','NO']})]},
      {id:'pers',h:'Personal production vehicles',rows:[f('p1','Confirm','ticks',null,'',{opts:['Each vehicle has $500,000 in liability coverage','Each vehicle has collision liability coverage','I will take photos before using it and before returning it','I have copies of valid driver’s licenses for all drivers']}),
        f('po','Owner(s) of each vehicle','txt',()=>persV().map(v=>`${pname(v.owner||v.driver)||''}${v.name?' · '+v.name:''}`).filter(x=>x.trim()).join(', ')||undefined,'Travel plan'),
        f('pd','Name(s) of the driver(s)','txt',()=>[...new Set(persV().map(v=>pname(v.driver)).filter(Boolean))].join(', ')||undefined,'Travel plan')]},
      {id:'over',h:'Overnight travel and accommodations',rows:[f('trv','NYU Traveler registration (overnight, beyond 30 mi from Columbus Circle)','yn',()=>sets().travel?undefined:'N/A','Settings',{opts:['YES','NO','N/A']}),f('acc','Overnight accommodations','area',null,'')]},
      {id:'stor',h:'Equipment storage',rows:[f('cs','Camera, lenses & sound: storage plan (dates, where)','area',null,''),f('csw','Crew responsible for overnight storage','people',null,''),
        f('os','All other equipment: storage plan','area',null,''),f('pub','Equipment staging in public locations','area',null,'',{sub:(()=>{const P=locked().filter(n=>/^Public/.test(permOf(n)));return P.length?'Public: '+P.join(', '):''})()})]},
      {id:'ret',h:'Equipment returns',rows:[f('tl','Return timeline, call to all equipment and vehicles back','area',()=>{const r=SP()&&SP().retDate();const d=days().pop();if(!d)return undefined;const m=callM(d);return lines([`${fmt(isoD(d))}: call ${clk(m.call)}${m.wrap!=null?', estimated camera wrap '+clk(m.wrap):''}.`,r?`All equipment and vehicles returned ${fmt(r)}.`:''])},'Schedule · Call Sheets · Settings'),
        f('ci','NYU check-in crew (at least 4)','people',null,'',{red:v=>Array.isArray(v)&&v.length&&v.length<4?[`${v.length} on the check-in crew`,'NYU (Safety Plan): at least four (4) people are required for NYU check-ins.']:null}),
        f('drv','Accommodations for the driver and support personnel','area',null,'')]},
      {id:'wx',h:'Weather plans',rows:[f('wp','Weather plan for each location','area',null,'',{sub:locked().map(n=>{const x=exts.filter(k=>S[k].loc===n);return x.length?`${n}: exterior Sc ${x.join(', ')}`:''}).filter(Boolean).join(' · ')}),
        f('wm','Who monitors the weather on set','people',()=>{const a=ad1();return a?[nm(a)]:undefined},'People · 1st AD'),f('wo','How often they check','txt',null,'',{std:'wo'}),f('ws','Which weather service','txt',null,'',{std:'ws'}),
        f('w30','Exterior locations','ticks',null,'',{opts:['In the event of a storm, production will not resume until 30 minutes after the last sign of thunder and lightning']})]},
      {id:'hosp',h:'Hospital and emergency access',rows:[f('hl','Nearest 24-hour ER, each location','rows',()=>{const R=locked().map(n=>[n,L(n).hosp||'',L(n).miles||milesOf(n,'hosp')]);return R.length?R:undefined},'Locations',{cols:['Location','Hospital','Miles']}),
        f('ep','How to call for emergency help on set','area',null,'',{std:'ep',dflt:'Dial 911'}),
        f('pf','Remote location: nearest police and fire departments','rows',()=>{const R=locked().filter(n=>L(n).fire||L(n).police).map(n=>[n,L(n).police||'',L(n).policeMi||milesOf(n,'police'),L(n).fire||'',L(n).fireMi||milesOf(n,'fire')]);return R.length?R:undefined},'Locations',{cols:['Location','Police','Miles','Fire','Miles']})]},
      {id:'hold',h:'Holding areas and bathrooms',rows:[f('hb','Holding and bathrooms, each location','rows',()=>{const R=locked().map(n=>[n,[L(n).holding?'Holding: '+L(n).holding:'',L(n).bath?'Bathroom: '+L(n).bath:''].filter(Boolean).join(' · '),'']);return R.length?R:undefined},'Locations',{cols:['Location','Holding & bathroom','Miles · hours']})]},
      {id:'gen',h:'General cast & crew safety information',rows:[f('gc','Confirm','ticks',null,'',{opts:['I will make Campus Safety, Grad Film Reporting, Wellness Exchange, Title IX, Bias Response and Protection of Minors available to all NYU student participants']}),f('gs','Summary and link','area',null,'',{std:'gs'})]},
      {id:'sig',h:'Signatures',rows:[f('ds','Director signature','sig',null,'',{role:'Director'}),f('dp','Director name (print)','txt',()=>nm(D),'People'),f('dd','Date','date',null,'',{fact:1}),f('ps','Producer signature','sig',null,'',{role:'Producer'}),f('pp','Producer name (print)','txt',()=>P.map(nm).join(', '),'People'),f('pd2','Date','date',null,'',{fact:1})]}]}}

  // NYU's Include lists (Fire and MPV/Cars first; the rest below).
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
  // The other 15 NYU forms, read in full Dec 13 (revs Jul–Aug 2026). Drones uses the Airports form; Nudity has no boxes (checklist + signatures).
  Object.assign(INC,{"water": [["What?", ["Relevant script pages or scene numbers", "The type of water activity involved (rain, shower, pool, beach, boat, underwater, etc.)", "Whether cast or crew will enter the water", "The maximum depth of water involved", "Which moments will be performed practically versus simulated"]], ["When & Where?", ["Filming date(s)", "Filming start/end times (approximate)", "Location address(es) & link to Location Photos", "Whether the location is public or private", "Water depth and temperature", "Water conditions and environmental considerations (including wildlife)", "For watercraft: vessel information and docking locations", "Information on boat traffic on waterways may be required", "Information on tides may be required"]], ["Who?", ["Cast and crew involved entering the water", "Lifeguards (if applicable)", "Boat owners and operators (if applicable)", "Experts, consultants, or authorities involved", "Each: their role", "Each: relevant experience", "Each: comfort level with the proposed activity", "Each: for water entry, swimming ability and anticipated depth of immersion"]], ["How?", ["Water safety procedures", "Measures to keep cast and crew dry, warm, and comfortable", "Equipment protection plans", "Environmental considerations", "Emergency procedures", "Guidance received from qualified experts or authorities", "If applicable: lifeguard procedures", "If applicable: vessel safety procedures", "If applicable: lighting and electrical precautions near water"]]], "weapons": [["What?", ["Relevant script pages and scenes with a link to your script", "A detailed description of how the simulated weapon or uniform will be used", "Whether actions will be performed practically or simulated"]], ["When & Where?", ["Prop rental checkout and return dates", "Scheduled filming date(s)", "Location address(es) & link to Locations Folder", "Whether locations are public or private", "If filming in public, how the area will be controlled and how the public will be prevented from mistaking the activity for a real emergency"]], ["Who?", ["Designated armorer", "Cast members authorized to use the prop weapon and/or uniform", "Crew members responsible for the transportation and storage of prop weapons and/or uniforms", "Any specialists, advisors, or authorities involved", "Each: responsibilities", "Each: relevant experience", "Each: comfort level with the proposed activity"]], ["How?", ["Safety measures protecting cast, crew, bystanders, and property", "Procedures for handling, securing, transporting, and monitoring simulated weapons", "How the prop weapon / uniform will be kept out of view of the public", "Or, if used in public, how you will secure approval from and supervision by local authorities", "Guidance received from experts or authorities", "Confirm: no contact will occur between a simulated weapon and another performer", "Confirm: simulated firearms will not be pointed directly at another person unless specifically approved by Production Advisement"]]], "stunts": [["What?", ["Relevant script pages or scene numbers", "The type of physical activity involved (fight, fall, dance, sports sequence, restraint, etc.)", "Whether actions will be performed practically or simulated", "Which moments involve contact versus the appearance of contact", "Any higher-risk elements involved"]], ["When & Where?", ["Filming date(s)", "Location address(es) & link to Location Folder", "Whether the location is public or private", "Whether the activity will be visible to the public", "How the area will be secured and controlled during filming"]], ["Who?", ["Performers", "Stunt coordinators, coaches or consultants (if applicable)", "Police or security personnel (if applicable)", "Each stunt participant: relevant experience", "Each stunt participant: responsibilities", "Each stunt participant: comfort level with the proposed activity"]], ["How?", ["Rehearsal procedures", "How actions will be simulated to minimize contact or physicality", "PPE, mats, pads, or other protective measures", "Communication and stop procedures", "Progression from slow rehearsal to performance speed", "Area control measures", "Emergency procedures", "Guidance received from qualified experts or authorities", "If applicable: how physical restraints will allow unrestricted breathing and circulation", "If applicable: how performers can safely release themselves or be released immediately"]]], "animals": [["What?", ["Relevant script pages or scene numbers", "The animal(s) involved", "The actions the animal is expected to perform", "Which moments will be performed practically versus simulated (eg. VFX)", "Any interactions between animals, performers, props, or the environment"]], ["When & Where?", ["Filming date(s)", "Location address(es) & link to Location Folder", "Whether the location is public or private", "Any location considerations relevant to the animal's welfare, transportation, holding, or care"]], ["Who?", ["Animal owner(s) and/or handler(s)", "Cast and crew interacting with the animal(s)", "Any trainers, experts or consultants involved", "Each: their relationship to the animal", "Each: relevant experience", "Each: responsibilities during filming", "Each: comfort level with the proposed activity"]], ["How?", ["Animal handling procedures", "On-set and off-set care plans", "Holding and rest arrangements", "Transportation plans", "Measures to minimize stress and discomfort", "How practical actions will be safely achieved or simulated", "Safety procedures for cast and crew", "Guidance received from handlers, veterinarians, or other qualified experts"]]], "tools": [["What?", ["Relevant script pages or scene numbers", "The specific tool(s) involved", "The intended use of each tool", "Whether the action will be performed practically or simulated"]], ["When & Where?", ["Filming date(s)", "Location address(es) & link to Locations Folder", "Whether the location is public or private", "How permission was obtained", "Whether the tool will also be transported, assembled, tested, or demonstrated on-site"]], ["Who?", ["Supervising crew member(s)", "Any instructors, technicians, or specialists involved", "Any cast members interacting with the tool", "Each: their role and how the tool will be handled and operated", "Each: relevant experience or familiarity with the tool", "Each: their comfort level with the proposed activity"]], ["How?", ["Manufacturer-recommended safety measures", "PPE that will be used", "How cast, crew, bystanders, and property will be protected", "How the tool will be stored and secured when not in use", "Emergency procedures in the event of injury or malfunction"]]], "subst": [["What?", ["Scene numbers", "What will be shown on screen", "Which materials, products or substances will be used", "Whether the scene/action will be performed practically, simulated, or enhanced in post-production"]], ["When & Where?", ["Filming date(s)", "Location(s) – including street addresses, map links, and location owner/contact name", "Link to Location Folder", "Whether the scene is public or privately-owned property", "Whether the scene/action will occur at an interior or exterior location", "Any location-specific considerations that may affect safety or logistics"]], ["Who?", ["Cast members participating in the scene", "Crew members responsible for preparation, application, or supervision", "Any qualified specialists involved", "Any known allergies, sensitivities, or medical concerns that have been discussed with participants"]], ["How?", ["How the materials will be obtained, prepared, applied, or handled", "Any precautions related to breathing, ventilation, smoke, fumes, vapors, adhesives, makeup, or airborne particles", "Any allergies, sensitivities, or medical concerns that have been discussed with participants", "Hygiene, cleanup, and disposal procedures", "Any contingency plans or alternatives if a performer experiences discomfort or an adverse reaction"]]], "misc": [["What?", ["The nature of the activity or circumstance requiring review", "Relevant script pages or scene numbers", "Why the activity does not fit another Special Scenes category", "Whether any moments will be performed practically or simulated (eg. VFX)", "Any potential hazards or concerns you have already identified"]], ["When & Where?", ["Proposed filming date(s)", "Physical address(es) & link to Location Folder", "Whether the location is public or private", "Any location-specific considerations, restrictions, or hazards", "Any permits, approvals, or authorities involved"]], ["Who?", ["Cast and crew involved", "Owners, vendors, operators, or specialists", "Relevant experts, consultants, or authorities", "Any individuals responsible for supervision or safety", "Each: their role", "Each: relevant experience or qualifications", "Each: their comfort level with the proposed activity"]], ["How?", ["The steps involved in carrying out the activity", "Standard safety measures associated with this type of activity", "How risks will be minimized", "Emergency procedures and contingency plans", "Required PPE or protective measures", "Guidance received from experts, authorities, or other qualified individuals", "Any alternative approaches considered"]]], "rail": [["What?", ["Relevant script pages or scene numbers", "Whether the scene(s) involve a moving/non-moving train, or filming on tracks", "Whether the scene/action will be performed practically or simulated", "Any dialogue, performance, or action taking place while the train is in motion", "Whether the proposal involves B-roll, towing, external mounts, or special rigging"]], ["When & Where?", ["Filming date(s)", "Location address(es)", "Link to Locations Folder", "Whether each location is public or private", "If on train tracks, if the rail property is active or inactive", "How the area will be secured and controlled during filming"]], ["Who?", ["Railroad personnel", "Performers appearing in the scene", "Personnel responsible for locking up the filming area", "Local authorities, flaggers, or traffic control personnel (if applicable)"]], ["How?", ["How the production will maintain the 50-foot distance from active tracks", "Train movement, route, and maximum speed", "Whether rail activity must be interrupted", "Traffic and pedestrian control measures", "Safety briefings and communication methods", "Guidance and oversight from experts, authorities, or qualified personnel", "Safety plan and emergency procedures"]]], "heights": [["What?", ["Relevant script pages or scene numbers", "The actions taking place at the elevated location", "Any movement near edges, barriers, stairs, platforms, or elevated structures", "Whether any moments will be performed practically or simulated through production/post-production techniques"]], ["When & Where?", ["Filming date(s)", "Location address(es) & link to Location Folder", "Type of location (rooftop, balcony, bridge, stairwell, etc.)", "Whether the location is public or private", "How permission was obtained", "Approximate height above ground level", "Height of surrounding walls, fencing, barriers, or parapets", "Any lower roofs, platforms, balconies, or structures located beneath the filming area"]], ["Who?", ["Cast & Crew members", "Location representatives", "Safety personnel (if applicable)", "Maximum number of people present in the space at any one time", "Any qualified experts or authorities consulted during planning"]], ["How?", ["Minimum distance cast and crew will remain from any edge", "Fall-prevention measures and restricted areas", "Equipment placement and movement paths", "Methods for controlling access to the filming area", "Communication and safety briefing procedures", "Emergency response procedures", "Any guidance received from qualified experts, authorities, or location representatives"]]], "haz": [["What?", ["Relevant script pages or scene numbers", "The activities taking place at the location", "Any moments that may increase risk due to the environment or condition of the location", "Whether any moments will be performed practically or simulated (eg. VFX, green screen)"]], ["When & Where?", ["Filming date(s)", "Location address(es)", "Whether the location is public or private", "Link to Location Folder", "Why the location is considered hazardous", "Transportation and access plans for cast, crew, and equipment"]], ["Who?", ["Cast & Crew members", "Location owners/representatives", "Safety personnel", "Local authorities or experts consulted", "Maximum number of people on site at any one time", "Any qualifications or expertise relevant to evaluating the location"]], ["How?", ["Known hazards and how they will be managed", "Site access and movement plans", "Emergency procedures and evacuation routes (eg. location of fire exits)", "Utilities (electricity, water) and whether they are safe to use", "Weather considerations", "Any site preparation required before filming", "Safety equipment and PPE", "Guidance received from qualified experts or authorities"]]], "air": [["What?", ["Relevant script pages or scene numbers", "The type of aircraft or aerial equipment involved", "Whether the aircraft/UAS will be moving or stationary", "Whether movement will be captured practically or simulated (eg. VFX, green screen)", "How the aerial footage will be used in the film (establishing shot, transition, last shot?)"]], ["When & Where?", ["Filming date(s)", "Location address(es) & link to Location Folder", "Ownership and jurisdiction information", "Flight areas and anticipated flight paths", "Weather considerations for flying dates, including wind speeds and precipitation", "Any permits, airspace restrictions, or approvals required"]], ["Who?", ["Aircraft or drone owner(s)", "Pilot(s) and/or FAA-certified drone operator(s)", "Vendors or rental companies", "Cast and crew participating in the activity", "Relevant authorities or experts consulted", "Each operator: relevant certifications and licenses", "Each operator: experience level", "Each operator: comfort level with the proposed activity", "Each operator: their role and responsibilities during filming"]], ["How?", ["Flight plans and movement procedures", "Area control measures", "Communication methods", "Weather monitoring procedures", "Line-of-sight procedures for drones", "Passenger safety procedures (if applicable)", "Equipment and payload plans", "Emergency procedures", "Guidance received from qualified experts or authorities"]]], "intl": [["What?", ["Relevant script pages or scene numbers", "Whether the entire production or only specific scenes will be filmed internationally", "Any special scenes, activities, equipment, or logistical considerations involved"]], ["When & Where?", ["Production date(s) (including estimated travel itinerary)", "Country(ies)", "Location address(es), if known", "Location owner or jurisdiction information", "Whether the locations are public or private", "How permission to film will be obtained", "Any known local permitting or regulatory requirements"]], ["Who?", ["Cast and crew traveling internationally", "(Grad Film) 1st Year projects: 1st Year student DPs only; 2nd Years: current 2nd year Grad Film or above, or NYU alum; NYU students must have completed the safety training", "Country of departure and nationality of all travelers", "Any visa requirements", "Local hires, vendors, translators, fixers, escorts, or security personnel", "Any production companies, service providers, or partners involved", "Any individuals who will be compensated for their work (research local labor laws)"]], ["How?", ["Security measures for cast, crew, and equipment", "Communication plans (especially in remote areas with limited cellular service)", "Local support resources (including emergency services)", "Guidance received from qualified experts, local partners, or authorities", "Any country-specific risks, restrictions, or considerations"]]], "build": [["What?", ["Relevant script pages or scene numbers", "The purpose of the structure or rig", "How it will be used during filming", "Whether any actions will be performed practically or simulated", "Any performer interaction with the structure"]], ["When & Where?", ["Construction build/strike dates", "Filming dates", "Filming location(s) & link to Location Folder(s)", "Whether locations are public or private"]], ["Who?", ["Designers", "Builders", "Fabricators", "Construction personnel", "Location representatives", "Cast and crew interacting with the structure", "Any licensed or qualified professionals involved", "Each: relevant experience", "Each: responsibilities", "Each: comfort level with the proposed activity"]], ["How?", ["Materials being used", "Construction methods", "Anchoring and stabilization methods", "Load capacity and intended loads", "Motorized or moving components", "Electrical or plumbing systems (if applicable)", "Tools and equipment being used (list experience with such tools)", "PPE requirements", "Inspection procedures", "Safety briefings and supervision", "Guidance received from qualified experts or authorities"]]], "sfxmu": [["What?", ["Scene numbers", "What will be shown on screen", "Which materials, products or substances will be used", "Whether the scene/action will be performed practically, simulated, or enhanced in post-production"]], ["When & Where?", ["Filming date(s)", "Location(s) – including street addresses, map links, and location owner/contact name", "Link to Location Folder", "Whether the scene is public or privately-owned property", "Whether the scene/action will occur at an interior or exterior location", "Any location-specific considerations that may affect safety or logistics"]], ["Who?", ["Cast members participating in the scene", "Crew members responsible for preparation, application, or supervision", "Any qualified specialists involved (eg. special effects makeup artist)", "Any known allergies, sensitivities, or medical concerns that have been discussed with participants"]], ["How?", ["How the materials will be obtained, prepared, applied, or handled", "Any precautions related to breathing, ventilation, smoke, fumes, vapors, adhesives, makeup, or airborne particles", "Any allergies, sensitivities, or medical concerns that have been discussed with participants", "Hygiene, cleanup, and disposal procedures", "Any contingency plans or alternatives if a performer experiences discomfort or an adverse reaction"]]], "drones": [["What?", ["Relevant script pages or scene numbers", "The type of aircraft or aerial equipment involved", "Whether the aircraft/UAS will be moving or stationary", "Whether movement will be captured practically or simulated (eg. VFX, green screen)", "How the aerial footage will be used in the film (establishing shot, transition, last shot?)"]], ["When & Where?", ["Filming date(s)", "Location address(es) & link to Location Folder", "Ownership and jurisdiction information", "Flight areas and anticipated flight paths", "Weather considerations for flying dates, including wind speeds and precipitation", "Any permits, airspace restrictions, or approvals required"]], ["Who?", ["Aircraft or drone owner(s)", "Pilot(s) and/or FAA-certified drone operator(s)", "Vendors or rental companies", "Cast and crew participating in the activity", "Relevant authorities or experts consulted", "Each operator: relevant certifications and licenses", "Each operator: experience level", "Each operator: comfort level with the proposed activity", "Each operator: their role and responsibilities during filming"]], ["How?", ["Flight plans and movement procedures", "Area control measures", "Communication methods", "Weather monitoring procedures", "Line-of-sight procedures for drones", "Passenger safety procedures (if applicable)", "Equipment and payload plans", "Emergency procedures", "Guidance received from qualified experts or authorities"]]]});
  Object.assign(ADDENDUM,{"water": ["Sequences involving significant movement from actors", "Shower/bath scenes involving minors", "Swimming scenes involving minors", "Camera equipment directly in the “splash zone” (waterproof gear and/or splash bags)", "Scenes involving actual nudity (never minors)"], "weapons": ["Use of hero weapons", "Minors using prop weapons", "Stunts with falling or physical contact (even pushing / shoving / wrist pulls)"], "animals": ["Any cast interaction with an animal", "Animals other than goldfish, caged birds, hamsters, house cats / dogs in their natural environment", "Animal performing non-routine activities", "Minors in a scene with an animal"], "tools": ["Cutting with physical interaction with another actor, without a prop knife", "Cutting performed in an uncontrolled fashion", "Cutting with anything other than kitchen knives (cleaver, pocket knife, axe, machete, sword, etc.)", "Cutting in low lighting", "Minors using knives", "Minors in food prep scenes"]});
  ["Scene numbers", "Scheduled filming date(s)", "Proposed filming date(s)", "Filming dates", "Location address(es) & link to Location Folder", "Location address(es) & link to Locations Folder", "Physical address(es) & link to Location Folder", "Filming location(s) & link to Location Folder(s)", "Location address(es)", "Whether the location is public or private","Whether locations are public or private", "Whether each location is public or private", "Whether the scene is public or privately-owned property", "Whether the scene/action will occur at an interior or exterior location", "Performers", "Performers appearing in the scene", "Cast members participating in the scene", "Cast and crew involved", "Safety personnel", "Safety personnel (if applicable)"].forEach(t=>AUTO.add(t));
  const formCat=c=>c==='drones'?'air':c==='equip'?'misc':c;
  INC.equip=INC.misc;
  function ssScenes(cat,one){return Object.keys(S).filter(sc=>!S[sc].cut&&SP().items(sc).some(x=>x.cat===cat)&&(!one||sc===one)).sort((a,b)=>parseFloat(a)-parseFloat(b))}
  const dayOf=sc=>{for(const d of Object.keys(typeof BOARD!=='undefined'?BOARD:{}))if((BOARD[d]||[]).some(r=>r.t==='STRIP'&&String(r.sc)===String(sc)))return d;return null};
  const placeTxt=()=>{const pl=((H()&&H().doc||{}).places)||[];return pl.map(p=>[p.city,p.state,/^united states$/i.test(p.country||'')?'':p.country].filter(Boolean).join(', ')).filter(Boolean).join('; ')||undefined};
  function intimacyDef(key){const D=dir();return {id:key,title:(SP().RISKM.intimacy||{}).name||'Nudity, Simulated Sex & Non-Consensual Acts',cat:'intimacy',folder:'F2',kind:'ssf',noBoxes:true,secs:[
      {id:'hd',h:'Header',rows:[f('dn','Director’s name & email','txt',()=>D?[nm(D),ct(D).email].filter(Boolean).join(' · '):undefined,'People'),f('pa','Project title / Production Advisor','txt',()=>[title(),PAn()].filter(Boolean).join(' · '),'Settings')]},
      {id:'mn',h:'Minors (if applicable)',rows:[f('st','Laws on hiring minors in the state of','txt',placeTxt,'Settings')]},
      {id:'sig',h:'Signatures',rows:[f('ds','Director signature','sig',null,'',{role:'Director'}),f('dd','Date','date',null,'',{fact:1}),f('ps','Producer signature','sig',null,'',{role:'Producer'}),f('pd','Date','date',null,'',{fact:1})]}]}}
  const WEAP=/\b(gun|pistol|revolver|rifle|shotgun|firearm|sword|machete|knife|knives|weapon|holster|uniform|badge)\b/i;
  function weaponsDef(key){const one=key.split(':')[2];const D=dir();const scs=ssScenes('weapons',one);const N=nds().filter(n=>!n.cut&&WEAP.test(n.n||'')&&(!n.sc||String(n.sc).split(/[,\s]+/).some(k=>scs.includes(k))||!scs.length));
    const dts=()=>{const a=N.map(n=>n.pu).filter(Boolean).sort()[0],b=N.map(n=>n.ret).filter(Boolean).sort().pop();return a||b?[a?'Checkout '+long(a):'',b?'Return '+long(b):''].filter(Boolean).join(' · '):undefined};
    const cast=()=>[...new Set(scs.flatMap(sc=>(S[sc].cast||[]).map(k=>{try{const p=GrovePeople.castPP(k);return nm(p)||(CAST[k]||{}).ch}catch(x){return (CAST[k]||{}).ch}})))].filter(Boolean).join(', ')||undefined;
    const arm=()=>[...new Set(scs.flatMap(sc=>{const W=(S[sc]||{}).hzw||{};return SP().items(sc).filter(i=>i.cat==='weapons'&&/armorer/i.test(i.spec||'')&&W[i.k]).map(i=>W[i.k])}))].join(', ')||undefined;
    return {id:key,title:(SP().RISKM.weapons||{}).name,cat:'weapons',folder:'F2',kind:'ssf',weap:1,secs:[
      {id:'hd',h:'Header',rows:[f('dn','Director’s name & email','txt',()=>D?[nm(D),ct(D).email].filter(Boolean).join(' · '):undefined,'People'),f('pa','Project title / Production Advisor','txt',()=>[title(),PAn()].filter(Boolean).join(' · ')||undefined,'Settings')]},
      {id:'s1',h:'Step 1 · Simulated Weapons Policy Reviewed',rows:[f('w1','Your name','txt',()=>nm(D),'People')]},
      {id:'s2',h:'Step 2 · Your Request',rows:[f('w2','Nature of the request','ticks',null,'',{opts:['Simulated Firearm','Other Simulated Weapon','Police Uniform','Military Uniform','Other']}),f('w2o','Other','txt',null,'')]},
      {id:'b1',ib:0,h:'1 · What?',rows:[f('a1','Scene description','area',()=>scs.length?scs.map(sc=>{const s=S[sc];return lines([`Sc ${sc} · ${s.ie||''}. ${s.set||''} — ${s.dn||''}`,s.syn||''])}).join('\n\n'):undefined,'Script'),f('a1l','Link to the script','txt',null,'')]},
      {id:'b2',ib:1,h:'2 · When & Where?',rows:[f('a2a','#2A · Prop weapon checkout & return date','txt',dts,'Production & Set Needs'),
        f('a2b','#2B · Scheduled filming date(s)','txt',()=>{const d=[...new Set(scs.map(dayOf).filter(Boolean))].map(k=>isoD(k)).filter(Boolean).sort();return d.length?d.map(long).join(', '):undefined},'Schedule'),
        f('a2c','#2C · Address(es)','area',()=>{const a=[...new Set(scs.map(sc=>S[sc].loc).filter(Boolean))].map(n=>`${n}: ${L(n).address||'address to come'} · ${/^Public/.test(permOf(n))?'public':'private'}`);return a.length?a.join('\n'):undefined},'Locations')]},
      {id:'b3',ib:2,h:'3 · Who?',rows:[f('a3','Response','area',null,'')]},
      {id:'b4',ib:3,h:'4 · How?',rows:[f('a4','Response','area',null,''),f('arm','On-set armorer','txt',arm,'Schedule'),f('cst','Cast member(s)','txt',cast,'People')]},
      {id:'b5',h:'5 · Transportation, Storage & Rentals',rows:[f('r5a','#5A · Name of rental house','txt',()=>[...new Set(N.filter(n=>n.src==='rent'&&n.from).map(n=>String(n.from).trim()))].join(', ')||undefined,'Production & Set Needs'),f('r5b','#5B · Transport plan','area',null,''),f('r5c','#5C · Storage location / address','area',null,'')]},
      {id:'b6',h:'6 · Supporting Documents',rows:[f('a5','Link to the Google Drive folder','txt',null,'')]}]}}
  async function weapDocx(k){const F=def(k);const v=vOf(k,F);const bl=await blank('ssf_weapons');const T=id=>sv(v(id));
    if(!bl)return simpleDocx(para(F.title,true)+F.secs.map(s=>para(s.h,true)+s.rows.map(fl=>{const x=v(fl.id);return para(`${fl.l}: ${fl.t==='ticks'?(fl.opts||[]).filter((o,i)=>(x||[])[i]).join(', '):sv(x)}`)}).join('')).join(''));
    const b=await wordFill(bl,W=>{W.line(/Director.s Name & Email/i,T('dn'));W.line(/Project Title\s*\/\s*Production Advisor/i,T('pa'));
      W.under(/^Step 1\./i,T('w1'));const s2=W.find(/^Step 2\./i);const w2=v('w2')||[];if(s2>=0){[/^Simulated Firearm/i,/^Other Simulated Weapon/i,/^Police Uniform/i,/^Military Uniform/i].forEach((re,i)=>{if(w2[i])W.choose(s2,re,10)});if(w2[4]||T('w2o')){const j=W.find(/^Other:/i,s2,s2+10);W.line(/^Other:/i,T('w2o')||'X',s2);W.tick(j)}}
      W.line(/^Scene Description:/i,T('a1'));W.line(/^Link to Script/i,T('a1l'));W.line(/^#2A/i,T('a2a'));W.line(/^#2B/i,T('a2b'));W.line(/^#2C/i,T('a2c'));W.line(/^#3:/i,T('a3'));W.line(/^#4:/i,T('a4'));W.line(/^ON-SET ARMORER/,T('arm'));W.line(/^CAST MEMBER\(s\)/,T('cst'));
      W.line(/^#5A/i,T('r5a'));W.line(/^#5B/i,T('r5b'));W.line(/^#5C/i,T('r5c'));W.line(/^#6 LINK/i,T('a5'))});
    return b}
  function ssfDef(key){const [,cat,one]=key.split(':');if(cat==='intimacy')return intimacyDef(key);if(cat==='weapons')return weaponsDef(key);const D=dir();const scs=ssScenes(cat,one);const lab=SP().catS(cat);
    const pg=s=>`${s.e8?((Math.floor(s.e8/8)?Math.floor(s.e8/8)+' ':'')+(s.e8%8?(s.e8%8)+'/8':'')).trim():''}`;
    return {id:key,title:(SP().RISKM[cat]||{}).name||lab,cat,folder:'F2',kind:'ssf',secs:[
      {id:'hd',h:'Header',rows:[f('dn','Director’s name & email','txt',()=>D?[nm(D),ct(D).email].filter(Boolean).join(' · '):undefined,'People'),f('pa','Project title / Production Advisor','txt',()=>[title(),PAn()].filter(Boolean).join(' · '),'Settings')]},
      {id:'b1',h:'1 · What?',box:0,rows:[f('a1','Response','area',()=>scs.length?scs.map(sc=>{const s=S[sc];return lines([`Sc ${sc} · ${s.ie||''}. ${s.set||''} – ${s.dn||''}${pg(s)?' · '+pg(s)+' pg':''}${s.pg?' · p. '+s.pg:''} (Script)`,...SP().items(sc).filter(x=>x.cat===cat).map(x=>`Tagged: ${x.lab.replace(/^[^—]+— /,'')}${x.note?' · “'+x.note+'”':''} (Special scenes)`)])}).join('\n'):undefined,'Script · Special scenes')]},
      {id:'b2',h:'2 · When & Where?',box:1,rows:[f('a2','Response','area',()=>scs.length?scs.map(sc=>{const s=S[sc];const d=dayOf(sc);const l=L(s.loc);const pub=s.loc?SP().pubOf(s.loc):false;
          return lines([d&&DAYS[d]&&DAYS[d].iso?`Day ${d} · ${fmt(DAYS[d].iso)}, Sc ${sc} (Schedule)`:`Sc ${sc} · not scheduled yet`,s.loc?`${l.address||s.loc} · ${pub?'Public':'Private'}${l.rel==='Signed'?' · NYU Location Agreement signed':''} (Locations · Clearances)`:'',/EXT/.test(s.ie||'')?(/INT/.test(s.ie||'')?'Interior and exterior':'Exterior'):'Interior'])}).join('\n'):undefined,'Schedule · Locations')]},
      {id:'b3',h:'3 · Who?',box:2,rows:[f('a3','Response','area',()=>{if(!scs.length)return undefined;const cast=[...new Set(scs.flatMap(sc=>(S[sc].cast||[]).map(k=>{const c=(typeof CAST!=='undefined'&&CAST[k])||{};const A=typeof actorOf==='function'?actorOf(k):c.actor;return A?`${A} (${(c.ch||'').replace(/^./,m=>m)})`:c.ch||''})))].filter(Boolean);
          const out=[cast.length?`Cast: ${cast.join(', ')} (People)`:''];for(const sc of scs){const d=dayOf(sc);let o=null;try{o=d&&window.GroveSafety?GroveSafety.officer(d):null}catch(x){}if(o)out.push(`Safety officer: ${o.name}${o.title?', '+o.title:''} (Day ${d}) · Schedule`);
            const W=(S[sc]||{}).hzw||{},X=(S[sc]||{}).hzx||{};for(const x of SP().items(sc).filter(i=>i.cat===cat&&i.spec&&!X[i.k]))out.push(`${x.spec}: ${W[x.k]||'not named yet'} (Specialists, Sc ${sc})`)}
          return lines([...new Set(out)])},'People · Schedule')]},
      {id:'b4',h:'4 · How?',box:3,rows:[f('a4','Response','area',null,'')]},
      {id:'b5',h:'5 · Supporting Documents',rows:[f('a5','Links to the supporting documents','area',null,'')]}]}}
  function spaDef(){const D=dir(),P=prods();
    return {id:'spa',title:'Student Project Agreement',folder:'F1',secs:[
      {id:'hd',h:'Header',rows:[f('dn','Director name (print)','txt',()=>nm(D),'People'),f('pn','Producer name (print)','txt',()=>P.map(nm).join(', '),'People'),f('tt','Project title','txt',title,'Settings'),f('cs','Course / semester / year','txt',sem,'Settings'),
        f('di','Directing instructor','txt',()=>nyuS('nyuDir'),'Settings'),f('wi','Writing instructor','txt',()=>nyuS('nyuWri'),'Settings'),f('pa','Production Advisor','txt',PAn,'Production Book')]},
      {id:'ini',h:'Director initials',rows:[f('in','Initials on all ten “I will comply” lines','ini',null,'',{role:'Director'})]},
      {id:'sig',h:'Signatures',rows:[f('ds','Director signature','sig',null,'',{role:'Director'}),f('dd','Date','date',null,'',{fact:1}),f('ps','Producer signature','sig',null,'',{role:'Producer'}),f('pd','Date','date',null,'',{fact:1})]}]}}
  // "Dale H. · (845) 555-0141 · dale@x.com" -> name, phone, email
  function ownerC(l){if(window.GroveOwner){const w=GroveOwner.of(l);return {n:w.n||undefined,p:w.p||undefined,em:w.em||undefined}}let c=String((l||{}).contact||'');const em=(c.match(/[^\s·,;]+@[^\s·,;]+\.[a-z]{2,}/i)||[])[0];const p=(c.match(/\+?\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}/)||[])[0];
    const n=c.split(/[·,;|]/).map(x=>x.trim()).find(x=>x&&x!==em&&x!==p&&!/@|\d{3}.*\d{4}/.test(x));return {n:n||undefined,p:p||undefined,em:em||undefined}}
  const locDays=n=>Object.keys(typeof BOARD!=='undefined'?BOARD:{}).filter(d=>DAYS[d]&&DAYS[d].iso&&(BOARD[d]||[]).some(r=>r.t==='STRIP'&&S[r.sc]&&S[r.sc].loc===n)).map(d=>DAYS[d].iso).sort();
  function laDef(key){const n=key.slice(3);const l=L(n);const D=dir();const scs=Object.keys(S).filter(k=>S[k].loc===n&&!S[k].cut);
    return {id:key,title:'NYU Location Agreement · '+n,folder:'F3',secs:[
      {id:'pr',h:'Production',rows:[f('dt','Date of the agreement','date',null,'',{fact:1}),f('dn','Director’s name','txt',()=>nm(D),'People'),f('da','Director’s address','txt',()=>ct(D).addr,'People'),f('dtl','Director’s phone','txt',()=>ct(D).cell,'People'),f('tt','Name of the film','txt',title,'Settings')]},
      {id:'lc',h:'Location and term',rows:[f('ad','Location address','txt',()=>l.address,'Locations'),f('lu','Location to be used','txt',()=>{const st=[...new Set(scs.map(k=>S[k].set).filter(Boolean))];return n+(st.length?': '+st.join(', '):'')},'Locations · Script'),
        f('on','Dates of use','txt',()=>{const d=locDays(n);return d.length?d.map(long).join(', '):undefined},'Schedule'),f('ln','Approximate length of use','txt',()=>{const d=locDays(n);return d.length?`${d.length} shoot day${d.length>1?'s':''}`:undefined},'Schedule'),
        f('ex','Principal photography ends','date',lastD,'Schedule'),f('fee','Fee ($)','txt',null,'',{fact:1})]},
      {id:'ow',h:'Owner',rows:[f('own','Owner’s name','txt',()=>ownerC(l).n,'Locations'),f('otl','Owner’s phone','txt',()=>ownerC(l).p,'Locations'),f('oad','Owner’s address','txt',()=>l.address,'Locations'),f('osn','Owner’s legal name / authorized signer','txt',()=>ownerC(l).n,'Locations'),f('ost','Signer’s title','txt',null,'')]},
      {id:'ch',h:'Certificate holder',rows:[f('chn','Certificate holder name','txt',()=>ownerC(l).n,'Locations'),f('cha','Certificate holder address','txt',()=>l.address,'Locations')]},
      {id:'sg',h:'Signature',rows:[f('dsg','Director’s signature','sig',null,'',{role:'Director'})]}]}}
  function crDef(key){const n=key.slice(3);const l=L(n);const D=dir();const scs=Object.keys(S).filter(k=>S[k].loc===n&&!S[k].cut);
    return {id:key,title:'Location Condition Report · '+n,folder:'F3',secs:[
      {id:'pj',h:'Project information',rows:[f('sn','Student name','txt',()=>nm(D),'People'),f('id','NYU ID#','txt',null,'',{std:'nyuid'}),f('em','Email','txt',()=>ct(D).email,'People'),f('ph','Phone','txt',()=>ct(D).cell,'People'),f('dp','Department / school','txt',null,'',{std:'dept'}),
        f('tt','Project title','txt',title,'Settings'),f('dt','Start & end dates','txt',()=>firstD()?`${long(firstD())} – ${long(lastD())}`:undefined,'Schedule'),f('in','Instructor','txt',()=>nyuS('nyuDir'),'Settings'),f('pa','Production Advisor','txt',PAn,'Production Book')]},
      {id:'lc',h:'Location',rows:[f('ln','Location name in the script','txt',()=>[...new Set(scs.map(k=>S[k].set).filter(Boolean))].join(', ')||undefined,'Script'),f('ad','Address','txt',()=>l.address,'Locations'),f('ow','Owner / location contact name','txt',()=>ownerC(l).n,'Locations'),f('oe','Owner / location contact email','txt',()=>ownerC(l).em,'Locations')]},
      {id:'cd',h:'Wear and tear',rows:[f('wt','Excessive wear and tear?','yn',null,'',{opts:['YES','NO']})]},
      {id:'pe',h:'Pre-existing damage',rows:[f('pw','When it was identified','ticks',null,'',{opts:['During the location scout','On arrival']}),f('pl','Where in the location','txt',null,''),f('pe','Description of the damage','area',null,''),f('pp','Photos of the damage (at least 2)','photos',null,'',{min:2})]},
      {id:'dp',h:'Damage during production',rows:[f('dc','Caused by the production?','yn',null,'',{opts:['YES','NO','NOT SURE']}),f('dw','When it was identified','ticks',null,'',{opts:['During production','At wrap']}),f('dl','Where in the location','txt',null,''),f('dd','Description of the damage','area',null,''),f('dq','Photos of the damage (at least 2)','photos',null,'',{min:2})]}]}}
  function marshDef(key){const isLoc=key.startsWith('mloc:');const n=key.slice(5);const l=isLoc?L(n):{};const D=dir();const cert=(RS&&RS.certs||[]).find(c=>c.n.toLowerCase()===n.toLowerCase());
    // only the fields NYU highlights on the Marsh form (her screenshot, Dec 13 10:58 PM); the rest stay blank
    return {id:key,title:`Marsh COI Request · ${n}`,folder:isLoc?'F3':'F4',pdf:isLoc?'marsh_loc':'marsh_ven',secs:[
      {id:'rq',h:'Requestor',rows:[f('rd','Request date','date',today,'Today'),f('pn','Production Advisor name','txt',PAn,'Production Book'),f('pe','Production Advisor email','txt',PAe,'Production Book')]},
      {id:'ch',h:'Certificate holder',rows:[f('co','Entity name','txt',()=>isLoc?(l.contact?String(l.contact).split(/[·,]/)[0].trim():undefined):n,isLoc?'Locations':'Production & Set Needs'),
        f('ad','Address','txt',()=>{const a=isLoc?l.address:(cert&&cert.a);return a?adr(a).st:undefined},isLoc?'Locations':'NYU rule set'),f('cz','City, State, Zip','txt',()=>{const a=isLoc?l.address:(cert&&cert.a);return a?adr(a).csz||undefined:undefined},isLoc?'Locations':'NYU rule set')]},
      {id:'op',h:'Production',rows:[f('tt','Title of student production','txt',title,'Settings'),f('sd','Filming / shooting start date','date',firstD,'Schedule'),f('ed','Shoot end date','date',lastD,'Schedule'),
        f('dr','Director name','txt',()=>nm(D),'People'),f('de2','Director email address','txt',()=>ct(D).email,'People'),
        f('de','Description of operations: [Production Title, Filming Dates, Director Name]','txt',()=>[title(),firstD()?(firstD()===lastD()?long(firstD()):`${long(firstD())} – ${long(lastD())}`):'',nm(D)].filter(Boolean).join(', ')||undefined,'Settings · Schedule · People')]}]}}
  function csiDef(key){const n=key.slice(4);const D=dir();const cert=(RS&&RS.certs||[]).find(c=>c.n.toLowerCase()===n.toLowerCase());const pol=(()=>{try{return ((((H().get('clear')||{}).d||{}).ins||{}).pol||{}).eq||{}}catch(x){return {}}})();
    const rent=nds().filter(x=>x.src==='rent'&&String(x.from||'').trim()===n);const rd=(()=>{const a=rent.map(x=>x.pu).filter(Boolean).sort()[0],b=rent.map(x=>x.ret).filter(Boolean).sort().pop();return a||b?[[a?long(a):'',b?long(b):''].filter(Boolean).join(' – ')]:[]})();const rv=rent.reduce((t,x)=>t+(parseFloat(String(x.rv||'').replace(/[^0-9.]/g,''))||0)*(+x.q||1),0);const HA=adr(ct(D).addr);
    return {id:key,title:`CSI COI Request · ${n}`,folder:'F4',pdf:'csi',secs:[
      {id:'ph',h:'Policy holder',rows:[f('nm','Name','txt',()=>nm(D),'People'),f('pn','Policy number','txt',()=>pol.no,'Insurance · CSI policy'),f('ad','Permanent home street address','txt',()=>HA.st,'People'),f('cz','City, State, Zip','txt',()=>HA.csz,'People'),f('em','Email address','txt',()=>ct(D).email,'People'),f('tp','Home telephone','txt',()=>ct(D).cell,'People')]},
      {id:'pr',h:'Production',rows:[f('pa','Production Advisor','txt',PAn,'Production Book'),f('pae','Production Advisor email','txt',PAe,'Production Book'),f('pd','Production name','txt',title,'Settings'),f('sd','Shoot start / end date','txt',()=>firstD()?`${long(firstD())} – ${long(lastD())}`:undefined,'Schedule')]},
      {id:'ch',h:'Certificate holder / loss payee',rows:[f('ch','Name & address of certificate holder / loss payee','area',()=>cert?`${cert.n}${cert.a?'\n'+cert.a:''}`:n,cert?'NYU rule set':'Production & Set Needs'),f('ev','Equipment value (replacement)','txt',()=>rv?'$'+rv.toLocaleString('en-US'):undefined,'Production & Set Needs'),f('rd','Rental dates','txt',()=>rd.join(', ')||undefined,'Production & Set Needs')]}]}}
  function taskDef(){return {id:'task',title:'Production Task List (NYU workbook)',folder:'F1',xlsx:1,secs:[
      {id:'hd',h:'Header',rows:[f('dn','Director name','txt',()=>nm(dir()),'People'),f('dp','Director phone','txt',()=>ct(dir()).cell,'People'),f('de','Director email','txt',()=>ct(dir()).email,'People'),f('tt','Title','txt',title,'Settings'),f('cs','Course / year','txt',sem,'Settings'),f('pa','Advisor','txt',PAn,'Production Book'),
        f('ir','Initial book review due','date',()=>SP()?SP().reviewDue():'','Production Book'),f('co','Equipment checkout','date',()=>SP()?SP().checkout():'','Settings'),f('ff','First filming date','date',firstD,'Schedule'),f('rt','Equipment return','date',()=>SP()?SP().retDate():'','Settings')]}]}}
  // the four NYU documents The Grove fills into NYU's own files (Dec 13 rethink): only the facts it knows show in the app
  const FILLK=k=>k==='sp'||k==='spa'||/^(cr|la):/.test(k||'');
  const keepFact=fl=>!!(fl.pre||fl.std||fl.red||fl.t==='sig'||fl.t==='ini'||fl.fact);
  function def(key){const F=def0(key);if(F&&FILLK(key))F.fill=1;return F}
  function def0(key){if(!key)return null;if(key==='sp')return spDef();if(key.startsWith('la:'))return laDef(key);if(key==='spa')return spaDef();if(key.startsWith('ssf:'))return ssfDef(key);if(key.startsWith('cr:'))return crDef(key);if(key.startsWith('mloc:')||key.startsWith('mven:'))return marshDef(key);if(key.startsWith('csi:'))return csiDef(key);return null}

  // ---------- answers
  const rk=k=>'nyf~'+k.replace(/[^a-z0-9:]+/gi,'_').slice(0,140);
  const A=k=>{const h=H();const r=h&&h.get(rk(k));return Object.assign({a:{},b:{},inc:{},add:[],split:false,sc:''},r&&r.d?JSON.parse(JSON.stringify(r.d)):{})};
  function putA(k,o){const h=H();if(!h||!canEd())return;h.put(rk(k),{t:'nyf',ar:'clear',w:['clear'],d:o})}
  const empty=fl=>fl.t==='photos'?[]:fl.t==='ticks'?(fl.opts||[]).map(()=>false):fl.t==='people'?[]:fl.t==='trs'?{}:fl.t==='rows'?[]:'';
  function val(fl,o){let pre;try{pre=fl.pre?fl.pre():undefined}catch(x){pre=undefined}const hp=has(pre)&&!(fl.t==='trs'&&!Object.keys(pre||{}).length);
    if(Object.prototype.hasOwnProperty.call(o.a,fl.id)){const v=o.a[fl.id];const chg=hp&&o.b[fl.id]!==undefined&&o.b[fl.id]!==J(pre)&&J(pre)!==J(v);return {v,k:hp||o.b[fl.id]!==undefined?'e':'y',pre,chg}}
    if(hp)return {v:pre,k:'g',pre};if(fl.std&&has(stdV(fl.std)))return {v:stdV(fl.std),k:'s'};if(fl.dflt)return {v:fl.dflt,k:'d'};if(fl.t==='sig'||fl.t==='ini')return {v:'',k:'sig'};return {v:empty(fl),k:'n'}}
  const filled=(fl,x)=>fl.t==='photos'?Array.isArray(x.v)&&x.v.length>=(fl.min||1):fl.t==='sig'?!!(x.v&&x.v.img):fl.t==='ini'?has(x.v)&&!!(x.v.img||x.v.t):fl.t==='trs'?Object.keys(x.v||{}).length>0:has(x.v);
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
.nf-tt{width:100%;border-collapse:collapse;font-size:12.5px}.nf-tt th{background:#111;color:#fff;font:900 10px Lato,sans-serif;text-transform:capitalize;padding:6px;text-align:left}.nf-tt td{border-top:1px solid #e5dccd;padding:4px;vertical-align:top}
.nf-tt td input{width:100%;box-sizing:border-box;font:12.5px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:3px 4px;color:#111}.nf-tt tr.red td{background:#fbe9e7}
.nf-box{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(200px,1fr);gap:14px;padding:10px 16px 14px}.nf-inc{border:1.5px solid #111;padding:8px 10px;font-size:12.5px}.nf-inc b{font:900 10.5px Lato,sans-serif;text-transform:capitalize}
.nf-inc label{display:flex;gap:6px;align-items:flex-start;margin-top:5px;font-weight:700}.nf-inc label.auto{color:#2e5d39}
.nf-box textarea{width:100%;box-sizing:border-box;font:13px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:6px;color:#111;min-height:110px}
.nf-pl{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}.nf-pl .card{border:1.5px solid #111;background:#fff;padding:12px 14px}.nf-pl .card h3{margin:0 0 8px;font:600 19px 'EB Garamond',serif}
.nf-pl .r{display:grid;grid-template-columns:86px minmax(0,1fr);gap:6px;font-size:12.5px;margin-top:6px}
.nf-fills{grid-column:1/-1;border:1.5px solid #111;background:#fff;margin:2px 0 4px}.nf-fills>summary{cursor:pointer;padding:7px 12px;font:900 12px Lato,sans-serif;color:#111}.nf-fills[open]>summary{border-bottom:1.5px solid #111}
.nf-fh{background:#111;color:#fff;font:900 10px Lato,sans-serif;text-transform:capitalize;padding:5px 12px}.nf-fills .nf-fr{padding:8px 12px}
@media (max-width:700px){.nf-wrap{grid-template-columns:minmax(0,1fr)}.nf-list{border-right:0;border-bottom:1.5px solid #e5dccd;padding:0 0 8px}.nf-fr{grid-template-columns:minmax(0,1fr)}.nf-box{grid-template-columns:minmax(0,1fr)}.nf-tt{display:block;overflow-x:auto}}`;
  function ensure(){if(document.getElementById('nfCss'))return;const s=document.createElement('style');s.id='nfCss';s.textContent=css;document.head.appendChild(s)}
  const TAG={g:'',n:'Needs you',s:'★ Standard answer',d:'Standard',y:'Yours',e:'✎ Edited',sig:'Sign'};
  const tagH=(x,fl)=>x.k==='g'?'':x.k==='sig'?`<span class="nf-tag sig">${filled(fl,x)?'Signed':'Sign'}</span>`:`<span class="nf-tag ${x.k}">${TAG[x.k]}</span>`;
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
    if(fl.t==='photos'){const P=Array.isArray(x.v)?x.v:[];const h0=H();return `<div class="nf-ppl">${P.map(id=>{const r=h0&&h0.get(id);return r&&r.d&&r.d.u?`<span style="padding:2px"><img src="${e(r.d.u)}" alt="" style="height:54px;display:block">${ed?`<button type="button" aria-label="Remove photo" onclick="GroveNYUF.phRm(${F},'${e(id)}')">✕</button>`:''}</span>`:''}).join('')}${ed?`<button type="button" class="ssp-b" onclick="GroveNYUF.phAdd(${F})">Add Photo</button>`:''}</div>`}
    if(fl.t==='sig'){const s=x.v&&x.v.img?x.v:null;return `<div class="nf-sig"><span class="ln">${s?`<img src="${e(s.img)}" alt="Signature">`:''}</span>${ed?(s?`<button class="ssp-b" onclick="GroveNYUF.unsign(${F})">Clear</button>`:`<button class="ssp-b" onclick="GroveNYUF.sign(${F},'${fl.role}')">Sign with stored signature</button>`):''}${s&&s.at?`<small>${e(fmt(I(new Date(s.at))))}</small>`:''}</div>`}
    if(fl.t==='ini'){const s=x.v||{};return `<div class="nf-sig"><input type="text" style="width:90px" aria-label="Initials, ${e(fl.l)}" ${dis} value="${e(s.t||'')}" onchange="GroveNYUF.set(${F},this.value?{t:this.value}:'')">${ed?`<button class="ssp-b" onclick="GroveNYUF.initials(${F})">Initial with the Director’s initials</button>`:''}</div>`}
    return e(show(x.v))}
  const dOrd=(a,b)=>{const n=k=>k==='prep'?-1:k==='wrap'?999:(+k||99);return n(a)-n(b)};const dLab=k=>k==='prep'?'Prep':k==='wrap'?'Wrap':'Day '+k;
  function trsH(K,fl,x,ed){const V=x.v&&typeof x.v==='object'?x.v:{};const ks=[...new Set(days().concat(Object.keys(V)))].sort(dOrd);if(!ks.includes(tday))tday=ks[0]||null;const dis=ed?'':'disabled';
    if(!ks.length)return '<div>Set shoot days first (Schedule).</div>';const PR=(()=>{try{return window.GroveTravel&&GroveTravel.nyuRows?GroveTravel.nyuRows(tday):[]}catch(z){return []}})();const R=(V[tday]||[]).map(r=>{if(String(r.sec||'').trim())return r;const p=PR.find(z=>z.veh===r.veh);return p&&p.sec?Object.assign({},r,{sec:p.sec,secP:1}):r});const dir0=nm(dir());const F=`'${e(K)}','${fl.id}'`;
    const col=[['veh','Vehicle'],['drv','Driver'],['call','Driver call'],['pass','Passengers'],['eq','Equipment'],['sec','Secured (time · place)']];
    return `<div class="nf-sg" role="tablist" style="margin-bottom:6px;flex-wrap:wrap">${ks.map(k=>`<button type="button" class="${k===tday?'on':''}" onclick="GroveNYUF.tday('${e(k)}')">${e(dLab(k))}</button>`).join('')}</div>
      <table class="nf-tt"><thead><tr>${col.map(c=>`<th>${c[1]}</th>`).join('')}<th>Hours</th><th></th></tr></thead><tbody>${R.map((r,i)=>{const m=hoursOf(r);const bad=(m!=null&&m>720)||(dir0&&String(r.drv||'').includes(dir0));
        return `<tr class="${bad?'red':''}">${col.map(([c,l])=>`<td${c==='sec'&&r.secP?' title="From the Travel plan · wrap + load-out + the drive back"':''}><input aria-label="${l}, row ${i+1}" ${dis} ${c==='sec'&&r.secP?'style="border-bottom:2px dotted #111"':''} value="${e(r[c]||'')}" onchange="GroveNYUF.trs(${F},'${e(tday)}',${i},'${c}',this.value)">${c==='sec'&&r.secP&&ed?`<button class="cl-a" aria-label="Confirm secured, row ${i+1}" onclick="GroveNYUF.trs(${F},'${e(tday)}',${i},'sec',${e(JSON.stringify(r.sec))})">✓</button>`:''}</td>`).join('')}<td>${m!=null?hrs(m):''}</td><td>${ed?`<button class="cl-a" aria-label="Remove row ${i+1}" onclick="GroveNYUF.trsDel(${F},'${e(tday)}',${i})">✕</button>`:''}</td></tr>`}).join('')||`<tr><td colspan="8">No vehicles on Day ${e(tday)}${window.GroveTravel?' in the Travel plan':''}.</td></tr>`}</tbody></table>
      ${ed?`<button class="ssp-b" style="margin-top:6px" onclick="GroveNYUF.trsAdd(${F},'${e(tday)}')">+ Vehicle</button>`:''}${R.filter(r=>{const m=hoursOf(r);return (m!=null&&m>720)||(dir0&&String(r.drv||'').includes(dir0))}).map(r=>`<div class="nf-red">${e(r.veh||'A vehicle')}: ${dir0&&String(r.drv||'').includes(dir0)?`${e(dir0)} (Director) is the driver<div>NYU (Safety Plan): Directors cannot be designated drivers on shoot days.</div>`:`${hrs(hoursOf(r))} from driver call to vehicle secured<div>NYU (Safety Plan): everyone, drivers included, stays within the 12-hour day.</div>`}</div>`).join('')}`}
  function redOf(fl,x,K){if(K==='sp'&&fl.id==='pd'){const d=nm(dir());if(d&&String(x.v||'').includes(d))return [`${d} (Director) is listed as a driver`,'NYU (Safety Plan): Directors cannot be designated drivers on shoot days.']}try{return fl.red?fl.red(x.v):null}catch(z){return null}}
  function rowH(K,fl,o,ed){const x=val(fl,o);const red=redOf(fl,x,K);const need=!filled(fl,x)&&fl.t!=='sig'&&fl.t!=='ini';
    return `<div class="nf-fr ${red?'red':need?'need':''}" data-f="${e(fl.id)}"><label>${e(fl.l)}${fl.sub?`<span class="mini">${e(fl.sub)}</span>`:''}</label><div>${inputH(K,fl,x,ed)}${red?`<div class="nf-red">${e(red[0])}<div>${e(red[1])}</div></div>`:''}</div>
      <div>${tagH(x,fl)}${x.k==='e'&&has(x.pre)&&!x.chg&&ed?`<button class="nf-lk" onclick="GroveNYUF.back('${e(K)}','${fl.id}')">Undo My Edit</button>`:''}${fl.std&&x.k!=='s'&&has(x.v)&&ed?`<button class="nf-lk" onclick="GroveNYUF.std('${e(K)}','${fl.id}')">★ Save as standard answer</button>`:''}</div>
      ${x.chg?`<div class="nf-chg">Changed in ${e(fl.src)}: “${e(show(x.pre))}”. Yours: “${e(show(x.v))}”.<button class="ssp-b" onclick="GroveNYUF.useNew('${e(K)}','${fl.id}')">Use new</button><button class="ssp-b" onclick="GroveNYUF.keep('${e(K)}','${fl.id}')">Keep mine</button></div>`:''}</div>`}
  // every form this production needs, by folder (the left list)
  function formList(){if(!SP())return [];return SP().bookRows().filter(r=>r.on&&r.form).map(r=>({k:r.form,f:r.f,t:r.doc}))}
  function rowOf(k){const b=k&&k.startsWith('ssf:')?k.split(':').slice(0,2).join(':'):k;return SP()?SP().bookRows().find(r=>r.form===b):null}
  function html(){ensure();loadRS();const F=def(cur);if(!F){cur=null;return SP()?SP().html():''}const o=A(cur);const ed=canEd();const c=count(cur);const r=rowOf(cur);
    const FL=formList();let side='';let lf='';for(const x of FL){if(x.f!==lf){lf=x.f;side+=`<div class="fh">${e((GrovePB.folders().find(F=>F.f===x.f)||{}).n||'')}</div>`}const n=count(x.k);side+=`<a class="${x.k===cur?'on':''}" onclick="GroveNYUF.open(${q(x.k)})">${e(x.t)}<small>${n.a}/${n.n}</small></a>`}
    let h=`<a class="nf-back" onclick="GroveNYUF.close()">← ${e(SP().pageName())}</a><div class="nf-wrap"><nav class="nf-list" aria-label="Forms">${side}</nav><div>`;
    const btns=[];if(F.kind==='ssf'){btns.push(`<button class="cl-btn" onclick="GroveNYUF.word()">Download Word</button>`)}
    const bk=F.fill?blkOf(cur):F.pdf;const noBl=bk&&!(RS&&RS.blanks&&RS.blanks[bk]);
    if(noBl)btns.push(`<button class="cl-btn" onclick="GroveNYUF.toSchools()">Upload NYU’s Blank in Schools</button>`);
    else if(F.fill)btns.push(`<button class="cl-btn o" onclick="GroveNYUF.fill(${q(cur)})">Download NYU’s Form, Filled</button>`);
    else if(F.pdf)btns.push(`<button class="cl-btn o" onclick="GroveNYUF.pdf()">Download Filled PDF</button>`);else btns.push(`<button class="cl-btn o" onclick="GroveNYUF.print()">Download PDF</button>`);
    h+=`<div class="nf-top"><h1>${e(F.title)}</h1><span class="cnt">${c.a} of ${c.n} answered</span><div class="sp">${btns.join('')}</div></div>`;
    if(r)h+=`<div style="margin:-6px 0 12px">${GrovePB.stH(r.key)}</div>`;
    if(F.kind==='ssf'){const scs=ssScenes(F.cat);h+=`<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:-4px 0 12px"><div class="nf-sg" role="group" aria-label="One form or one per scene"><button type="button" class="${!o.split?'on':''}" ${ed?'':'disabled'} onclick="GroveNYUF.split(false)">One form</button><button type="button" class="${o.split?'on':''}" ${ed?'':'disabled'} onclick="GroveNYUF.split(true)">Split per scene</button></div>${o.split?scs.map(sc=>`<a class="cl-a" onclick="GroveNYUF.open(${q(cur.split(':').slice(0,2).join(':')+':'+sc)})"><b>${cur.endsWith(':'+sc)?'▸ ':''}Sc ${e(sc)}</b></a>`).join(' '):''}<span class="ssl l${Math.max(...scs.map(sc=>SP().scLevel(sc)),2)}">Level ${Math.max(...scs.map(sc=>SP().scLevel(sc)),2)}</span></div>`}
    for(const s of F.secs){const n=s.rows.length,a=s.rows.filter(fl=>filled(fl,val(fl,o))).length;const reds=s.rows.filter(fl=>redOf(fl,val(fl,o),cur)).length;
      const cnt=`${reds?`<span class="badge">${reds} to check</span> `:''}${a===n?'Filled':`${n-a} need you`}`;
      if(s.box!=null){const fl=s.rows[0];const x=val(fl,o);const inc=(INC[F.cat]||[])[s.box];const io=o.inc||{};
        const body=`<div class="nf-box"><div>${inputH(cur,fl,x,ed)}${fl.sub?`<div style="font:700 12px Lato,sans-serif;margin-top:5px">${e(fl.sub)}</div>`:''}<div style="margin-top:6px">${tagH(x,fl)}${x.k==='e'&&has(x.pre)&&ed&&!x.chg?`<button class="nf-lk" onclick="GroveNYUF.back('${e(cur)}','${fl.id}')">Undo My Edit</button>`:''}</div>${x.chg?`<div class="nf-chg" style="margin-top:6px">Changed in ${e(fl.src)}.<button class="ssp-b" onclick="GroveNYUF.useNew('${e(cur)}','${fl.id}')">Use new</button><button class="ssp-b" onclick="GroveNYUF.keep('${e(cur)}','${fl.id}')">Keep mine</button></div>`:''}</div>
          ${inc?`<div class="nf-inc"><b>NYU: Include</b>${inc[1].map(t=>{const au=AUTO.has(t)&&s.box<3&&has(x.v);return `<label class="${au?'auto':''}"><input type="checkbox" ${au||io[t]?'checked':''} ${au||!ed?'disabled':''} onchange="GroveNYUF.inc(${q(t)},this.checked)"> ${e(t)}${au?' · The Grove':''}</label>`}).join('')}</div>`:'<div></div>'}</div>`;
        h+=SP()._grp('nf:'+s.id,tc(s.h),cnt,body+s.rows.slice(1).map(fl2=>rowH(cur,fl2,o,ed)).join(''),true);continue}
      {const inc=s.ib!=null?(INC[F.cat]||[])[s.ib]:null;const io=o.inc||{};const ih=inc?`<div class="nf-inc" style="margin:4px 16px 12px"><b>NYU: Include</b>${inc[1].map(t=>`<label><input type="checkbox" ${io[t]?'checked':''} ${ed?'':'disabled'} onchange="GroveNYUF.inc(${q(t)},this.checked)"> ${e(t)}</label>`).join('')}</div>`:'';
      h+=SP()._grp('nf:'+s.id,tc(s.h),cnt,s.rows.map(fl=>rowH(cur,fl,o,ed)).join('')+ih,s.id!=='sig'||true)}}
    if(F.kind==='ssf'){const ad=ADDENDUM[F.cat]||[];
      if(ad.length)h+=SP()._grp('nf:add','Addendum for the Underwriter',String((o.add||[]).length),`<div style="padding:8px 16px 14px"><div style="display:flex;flex-wrap:wrap;gap:6px 18px">${ad.map(t=>`<label style="display:flex;gap:6px;font-weight:700;font-size:12.5px"><input type="checkbox" ${(o.add||[]).includes(t)?'checked':''} ${ed?'':'disabled'} onchange="GroveNYUF.addm(${q(t)},this.checked)"> ${e(t)}</label>`).join('')}</div></div>`,true)}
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
    return {dn:g('dn'),pa:g('pa'),box:[g('a1'),g('a2'),g('a3'),g('a4'),g('a5')]}}
  function simpleDocx(body){
    const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080"/></w:sectPr></w:body></w:document>`;
    const te=new TextEncoder();return zipStore([{name:'[Content_Types].xml',data:te.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')},
      {name:'_rels/.rels',data:te.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')},
      {name:'word/document.xml',data:te.encode(doc)}],'application/vnd.openxmlformats-officedocument.wordprocessingml.document')}
  async function intimacyBytes(k){const bl0=await blank('ssf_intimacy');
    if(bl0){try{const F0=def(k);const v=vOf(k,F0);return await wordFill(bl0,W=>{W.line(/director.?s name/i,sv(v('dn')));W.line(/project title/i,sv(v('pa')));W.line(/hiring minors in the state of/i,sv(v('st')));
      const d=W.sig(/director.{0,14}signature/i,sigImg(v('ds')));if(dLong(v('dd')))W.line(/^\s*date/i,dLong(v('dd')),d>=0?d:0);const p=W.sig(/producer.{0,14}signature/i,sigImg(v('ps')));if(dLong(v('pd')))W.line(/^\s*date/i,dLong(v('pd')),p>=0?p:0)})}catch(x){console.error(x)}}
    return intimacyBytes0(k)}
  async function intimacyBytes0(k){const F=def(k);const o=A(k);const g=id=>show(val(F.secs.flatMap(s=>s.rows).find(x=>x.id===id),o).v);const X={dn:g('dn'),pa:g('pa'),st:g('st')};
    const bl=await blank('ssf_intimacy');
    if(bl){try{const Z=await unzipAll(bl);const z=Z.find(f=>f.name==='word/document.xml');let xml=new TextDecoder().decode(z.data);const txt=p=>(p.match(/<w:t[^>]*>[^<]*<\/w:t>/g)||[]).map(t=>t.replace(/<[^>]+>/g,'')).join('');
      const P=[];xml.replace(/<w:p[ >][\s\S]*?<\/w:p>/g,(m,i)=>{P.push({i,m,t:txt(m)});return m});const ins=[];
      const lbl=(re,v)=>{const p=P.find(x=>re.test(x.t));if(p&&v)ins.push([p.i+p.m.length,para(v)])};lbl(/director.?s name/i,X.dn);lbl(/project title/i,X.pa);
      const sp=P.find(x=>/hiring minors in the state of/i.test(x.t));
      if(sp&&X.st){let first=true;const nm2=sp.m.replace(/(<w:t[^>]*>)(_{2,})(<\/w:t>)/g,(m,a,u,b)=>{const r=a.replace('<w:t>','<w:t xml:space="preserve">')+(first?' '+xe(X.st)+' ':'')+b;first=false;return r});
        if(first)ins.push([sp.i+sp.m.length,para(X.st)]);else ins.push([sp.i,null,sp.m.length,nm2])}
      ins.sort((a,b)=>b[0]-a[0]);for(const x of ins)xml=x[1]===null?xml.slice(0,x[0])+x[3]+xml.slice(x[0]+x[2]):xml.slice(0,x[0])+x[1]+xml.slice(x[0]);
      z.data=new TextEncoder().encode(xml);return zipStore(Z.map(f=>({name:f.name,data:f.data})),'application/vnd.openxmlformats-officedocument.wordprocessingml.document')}catch(x){console.error(x)}}
    return simpleDocx([para(F.title,true),para(`Director’s name & email: ${X.dn}`),para(`Project title / Production Advisor: ${X.pa}`),para(`Laws on hiring minors in the state of: ${X.st}`),para('Upload NYU’s blank form in Rules & Requirements › Schools to fill NYU’s own checklist and signature lines.')].join(''))}
  async function docxBytes(k){if(def(k).noBoxes)return intimacyBytes(k);if(def(k).weap)return weapDocx(k);const F=def(k);const X=ssfAnswers(k);const bl=await blank('ssf_'+formCat(F.cat));
    if(bl){try{return await fillDocx(bl,X)}catch(x){console.error(x)}}
    const body=para(F.title,true)+para(`Director’s name & email: ${X.dn}`)+para(`Project title / Production Advisor: ${X.pa}`)+['1. What?','2. When & Where?','3. Who?','4. How?','5. Supporting Documents'].map((h,i)=>para(h,true)+paras(X.box[i]||'')).join('');
    return simpleDocx(body)}
  // NYU's forms: header labels, then five boxes headed "1 … What?" … "5 … Supporting Documents" (MPV labels box 4 "#5", NYU's typo).
  // Answers go after the last paragraph of each box's own block (inside its table cell when it has one).
  async function fillDocx(bytes,X){const Z=await unzipAll(bytes);const z=Z.find(f=>f.name==='word/document.xml');if(!z)throw new Error('docx');let xml=new TextDecoder().decode(z.data);
    const txt=p=>(p.match(/<w:t[^>]*>[^<]*<\/w:t>/g)||[]).map(t=>t.replace(/<[^>]+>/g,'')).join('');
    const P=[];xml.replace(/<w:p[ >][\s\S]*?<\/w:p>/g,(m,i)=>{P.push({i,m,t:txt(m)});return m});
    const heads=[/^\s*#?\s*1\b.*what/i,/^\s*#?\s*2\b.*when/i,/^\s*#?\s*3\b.*who/i,/^\s*#?\s*[45]\b.*how/i,/^\s*#?\s*[56]\b.*support/i];
    const at=heads.map(re=>P.findIndex(p=>re.test(p.t)));if(at.filter(i=>i>=0).length<3)throw new Error('boxes not found');
    const ins=[];// [position, xml]
    const lbl=(re,v)=>{const p=P.find(x=>re.test(x.t));if(!p||!v)return;ins.push([p.i+p.m.length,para(v)])};
    lbl(/director.?s name/i,X.dn);
    if(P.some(x=>/^\s*production advisor:?\s*$/i.test(x.t))){const pt=String(X.pa||'').split(' · ');lbl(/project title/i,pt[0]);lbl(/^\s*production advisor:?\s*$/i,pt.slice(1).join(' · '))}else lbl(/project title/i,X.pa);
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
    csi:[[/^name$/i,'nm'],[/policy/i,'pn'],[/home.*street|street/i,'ad'],[/city|zip/i,'cz'],[/e-?mail/i,'em'],[/telephone|phone/i,'tp'],[/^PRODUCTION ADVISOR\s*$/,'pae'],[/advisor.*e-?mail/i,'pae'],[/advisor/i,'pa'],[/production.?name/i,'pd'],[/shoot|start.*end/i,'sd'],[/holder|loss payee/i,'ch'],[/value/i,'ev'],[/rental.?date/i,'rd']]};
  PDFMAP.marsh_ven=PDFMAP.marsh_loc;
  async function pdfBytes(k){const F=def(k);const bl=await blank(F.pdf);if(!bl)return null;const Lb=await GroveForms.lib();const doc=await Lb.PDFDocument.load(bl,{ignoreEncryption:true});const form=doc.getForm();const o=A(k);
    const V=Object.fromEntries(F.secs.flatMap(s=>s.rows).map(fl=>{const x=val(fl,o).v;return [fl.id,fl.t==='date'?(x?D0(x).toLocaleDateString('en-US'):''):show(x)]}));
    const once=new Set();
    for(const fd of form.getFields()){const n=fd.getName();const m=PDFMAP[F.pdf].find(([re])=>re.test(n));if(!m||!V[m[1]])continue;if(F.pdf!=='csi'&&m[1]==='pe'){if(once.has('pe')||/fax/i.test(n))continue;once.add('pe')}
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
    const castRows=(typeof CAST!=='undefined'?castKs():[]).map(k=>({k,c:CAST[k]}));const P=(()=>{try{return GrovePeople.all()}catch(x){return []}})();
    let wrote=0;
    for(const sh of sheets){const z=Z.find(x=>x.name===sh.file);if(!z)continue;let xml=td.decode(z.data);const cells={};
      xml.replace(/<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,(m,c,r,at,inner)=>{let t='';if(inner){const v=(inner.match(/<v>([^<]*)<\/v>/)||[])[1];if(/t="s"/.test(at)&&v!=null)t=SS[+v]||'';else{const it=(inner.match(/<t[^>]*>([^<]*)<\/t>/)||[])[1];t=it!=null?it:(v||'')}}cells[c+r]={c,r:+r,t:String(t).trim()};return m});
      const E=new Map();const put=(ref,v)=>{if(v!=null&&v!=='')E.set(ref,String(v))};
      const find=re=>Object.values(cells).filter(x=>re.test(x.t));
      const right=(re,v)=>{for(const x of find(re)){const ref=colL(colN(x.c)+1)+x.r;if(!(cells[ref]&&cells[ref].t))put(ref,v);break}};
      if(/F1/i.test(sh.name)){right(/director.*name/i,hv('dn'));right(/director.*phone|^phone/i,hv('dp'));right(/director.*e-?mail|^e-?mail/i,hv('de'));right(/^title|project title/i,hv('tt'));right(/course/i,hv('cs'));right(/advisor/i,hv('pa'));right(/initial.*review/i,hv('ir'));right(/check-?out/i,hv('co'));right(/first.*film/i,hv('ff'));right(/return/i,hv('rt'));
        const sh0=find(/^sc(ene)?\s*#/i)[0];if(sh0){const hdr=Object.values(cells).filter(x=>x.r===sh0.r);const col=re=>{const x=hdr.find(y=>re.test(y.t));return x?x.c:null};const C={sc:sh0.c,ie:col(/int|ext|d\/n/i),sl:col(/slug|set|location/i),ca:col(/cast/i),de:col(/desc|synopsis/i),ss:col(/special/i)};
          scenes.forEach((k,i)=>{const r=sh0.r+1+i;const s=S[k];put(C.sc+r,k);if(C.ie)put(C.ie+r,slugNYU(s));if(C.sl)put(C.sl+r,s.set);if(C.ca)put(C.ca+r,castNos(s.cast).join(', '));if(C.de)put(C.de+r,s.syn);if(C.ss)put(C.ss+r,kinds(k))})}
        const chH=find(/^character/i).find(x=>Object.values(cells).some(y=>y.r===x.r&&/age/i.test(y.t)));if(chH){const hdr=Object.values(cells).filter(x=>x.r===chH.r);const ag=hdr.find(y=>/age/i.test(y.t));const no=hdr.find(y=>/^#|no\.?$/i.test(y.t));
          castRows.forEach((x,i)=>{const r=chH.r+1+i;if(no)put(no.c+r,castNo(x.k));put(chH.c+r,x.c.ch);const p=P.find(y=>y.kind==='cast'&&String(y.ck)===String(x.k));if(ag&&p&&p.minor&&p.age)put(ag.c+r,p.age)})}}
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

  // ---------- NYU's OWN documents, filled (Dec 13, 11:08–11:25 PM rethink). The Grove is the filler, not the form:
  // Safety Plan + Condition Report = her uploaded NYU Word files, answers written where NYU leaves room; Project Agreement =
  // NYU's PDF with fillable fields laid over its own blanks; Location Agreement = a PDF made from NYU's Word text, the
  // production's blanks filled and the owner's part left as fillable fields. Anything The Grove doesn't know stays blank.
  const BLK={sp:'sp_word',spa:'spa_pdf',cr:'cr_word',la:'la_word'};
  const blkOf=k=>BLK[String(k).startsWith('cr:')?'cr':String(k).startsWith('la:')?'la':k];
  const dec=u=>new TextDecoder().decode(u);
  const unent=s=>String(s).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#39;/g,"'").replace(/&amp;/g,'&');
  const ptxt=p=>unent((p.match(/<w:t[^>]*>[^<]*<\/w:t>|<w:tab\/>/g)||[]).map(t=>t==='<w:tab/>'?'\t':t.replace(/<[^>]+>/g,'')).join(''));
  const vOf=(k,F)=>{const o=A(k);const R=F.secs.flatMap(s=>s.rows);return id=>{const fl=R.find(x=>x.id===id);return fl?val(fl,o).v:undefined}};
  const sv=v=>v==null?'':Array.isArray(v)?v.filter(x=>typeof x==='string').join(', '):typeof v==='object'?'':String(v);
  const dLong=v=>v&&D0(v)?long(v):sv(v);
  const sigImg=v=>v&&v.img&&/^data:image\/png/.test(v.img)?v.img:'';
  const ini=v=>v&&typeof v==='object'?String(v.t||''):String(v||'');
  // PNG size from its header (signatures are PNG data URLs)
  function pngWH(u8){const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);return {w:dv.getUint32(16),h:dv.getUint32(20)}}
  const b64u=d=>GroveForms.fromB64(d);

  // A small Word editor over NYU's paragraphs. Every write keeps the paragraph's own properties (NYU's spacing, section breaks).
  async function wordFill(bytes,fn){const Z=await unzipAll(bytes);const z=Z.find(f=>f.name==='word/document.xml');if(!z)throw new Error('docx');let xml=dec(z.data);
    const P=[];xml.replace(/<w:p[ >][\s\S]*?<\/w:p>/g,(m,i)=>{P.push({i,m,t:ptxt(m)});return m});
    const rep=new Map();const cur=j=>rep.has(j)?rep.get(j):P[j].m;const set=(j,m)=>rep.set(j,m);
    const isEmpty=j=>P[j]&&!P[j].t.trim()&&!/<w:drawing|<w:pict/.test(P[j].m);
    const rPr=o=>`<w:rPr>${o&&o.font?`<w:rFonts w:ascii="${o.font}" w:hAnsi="${o.font}" w:eastAsia="${o.font}" w:cs="${o.font}"/>`:''}${o&&o.u?'<w:u w:val="single"/>':''}${o&&o.sz?`<w:sz w:val="${o.sz}"/><w:szCs w:val="${o.sz}"/>`:''}</w:rPr>`;
    const run=(t,o)=>`<w:r>${rPr(o)}${String(t).split('\n').map((l,i)=>(i?'<w:br/>':'')+`<w:t xml:space="preserve">${xe(l)}</w:t>`).join('')}</w:r>`;
    let nImg=0;const imgs=[];
    const picX=(id,Wd,Hh,n)=>`<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${Wd}" cy="${Hh}"/><wp:docPr id="${9100+n}" name="Picture ${n}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${9100+n}" name="Picture ${n}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${id}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${Wd}" cy="${Hh}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
    const W={P,
      find(re,from,to){for(let j=(from||0);j<(to==null?P.length:Math.min(to,P.length));j++)if(re.test(P[j].t))return j;return -1},
      // the first empty paragraph after j (NYU's answer space), skipping notes
      emptyAfter(j,lim){for(let k=j+1;k<Math.min(P.length,j+1+(lim||8));k++){if(rep.has(k))continue;if(isEmpty(k))return k}return -1},
      // NYU's answer boxes are drawn shapes: inline in their own paragraph, or anchored under the prompt. The answer goes
      // INTO the box: the drawn box becomes a bordered paragraph of the same height holding the answer.
      boxNear(j){for(let k=j;k<Math.min(P.length,j+6);k++){const m=cur(k);if(k>j&&P[k].t.trim()&&!/^\*?\s*Note/i.test(P[k].t.trim()))return null;
          const ac=(m.match(/<mc:AlternateContent>[\s\S]*?<\/mc:AlternateContent>/g)||[]).find(x=>{const e=x.match(/<wp:extent cx="(\d+)" cy="(\d+)"/);return e&&+e[1]>4000000&&+e[2]>300000});
          if(ac){const cy=+ac.match(/<wp:extent cx="\d+" cy="(\d+)"/)[1];return {k,ac,cy,inline:/<wp:inline/.test(ac)}}}return null},
      box(bx,text){const pt=bx.cy/12700;const lines=Math.max(2,Math.round(pt/13.5));const tw=Math.round(bx.cy/635);const B=x=>`<w:${x} w:val="single" w:sz="8" w:space="0" w:color="000000"/>`;
        const para=`<w:tbl><w:tblPr><w:tblW w:w="10200" w:type="dxa"/><w:tblInd w:w="0" w:type="dxa"/><w:tblBorders>${['top','left','bottom','right'].map(B).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="10200"/></w:tblGrid><w:tr><w:trPr><w:trHeight w:val="${tw}" w:hRule="atLeast"/></w:trPr><w:tc><w:tcPr><w:tcW w:w="10200" w:type="dxa"/></w:tcPr>${String(text).split('\n').map(l=>`<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:ind w:left="0" w:right="0" w:firstLine="0"/></w:pPr>${run(l,{sz:22})}</w:p>`).join('')}</w:tc></w:tr></w:tbl>`;
        const m=cur(bx.k).replace(bx.ac,'');
        if(bx.inline&&!P[bx.k].t.trim()&&!/<w:sectPr/.test(m)){set(bx.k,para);return bx.k}
        // anchored: drop the drawing, the box goes in the first empty paragraph after it; empties it covered go away
        set(bx.k,m);let first=-1,gone=0;for(let k=bx.k+1;k<Math.min(P.length,bx.k+14);k++){if(rep.has(k)||!isEmpty(k)||/<w:sectPr/.test(P[k].m))break;if(first<0){first=k;set(k,para);continue}if(gone<lines-1){set(k,'');gone++}else break}
        if(first<0)set(bx.k,m.replace(/<\/w:p>$/,'</w:p>'+para));return first},
      under(re,text,from,lim){if(!text)return -1;const j=W.find(re,from);if(j<0)return -1;const bx=W.boxNear(j);if(bx)return W.box(bx,text);
        let k=-1;for(let q=j+1;q<Math.min(P.length,j+(lim||9));q++){if(rep.has(q))continue;if(isEmpty(q)&&!/<w:sectPr/.test(P[q].m)){k=q;break}}
        if(k<0){set(j,cur(j).replace(/<\/w:p>$/,run('\n'+text,{sz:22})+'</w:p>'));return j}
        set(k,cur(k).replace(/<\/w:p>$/,run(text,{sz:22})+'</w:p>'));return k},
      // "Label: <tab>" lines: the answer goes on NYU's underlined tab
      tab(re,text,from){const j=W.find(re,from);if(j<0||!text)return j;const m=cur(j);const ti=m.lastIndexOf('<w:tab/>');if(ti<0){set(j,m.replace(/<\/w:p>$/,run(' '+text,{u:1})+'</w:p>'));return j}
        const rs=Math.max(m.lastIndexOf('<w:r>',ti),m.lastIndexOf('<w:r ',ti));set(j,rs<0?m.replace(/<\/w:p>$/,run(' '+text,{u:1})+'</w:p>'):m.slice(0,rs)+run(text,{u:1})+m.slice(rs));return j},
      // a table label's answer cell (the next paragraph, in the next cell)
      cell(re,text){const j=W.find(re);if(j<0||!text||!P[j+1])return j;const between=xml.slice(P[j].i,P[j+1].i);if(!/<\/w:tc>/.test(between)||P[j+1].t.trim())return j;set(j+1,cur(j+1).replace(/<\/w:p>$/,run(text)+'</w:p>'));return j},
      // "Label: ______": the underscores become the answer
      line(re,text,from){const j=W.find(re,from);if(j<0||!text)return j;let done=false;set(j,cur(j).replace(/(<w:t[^>]*>)([^<]*?)(_{3,})([^<]*<\/w:t>)/,(m,a,b,u,c)=>{done=true;return a.replace(/<w:t>/,'<w:t xml:space="preserve">')+b+xe(text)+' '+c}));
        if(!done)set(j,cur(j).replace(/<\/w:p>$/,run(' '+text)+'</w:p>'));return j},
      // "___ YES ___ NO ___ NOT SURE": the chosen word's line gets an X
      mark(j,word){if(j<0||!word)return;let m=cur(j);const t=ptxt(m);const re=new RegExp('(_{2,})(\\s*)('+word.replace(/ /g,'\\s+')+')(?![A-Za-z])','i');if(re.test(m)){set(j,m.replace(re,(a,u,sp,w)=>'_X_'+sp+w));return}if(new RegExp(word,'i').test(t))set(j,m.replace(/<\/w:p>$/,run('   ☒ '+word,{font:'Segoe UI Symbol',sz:22})+'</w:p>'))},
      // pictures in the first empty paragraph after a prompt
      pics(re,L,from){if(!L||!L.length)return;const j=W.find(re,from);if(j<0)return;let k=W.emptyAfter(j,5);if(k<0)k=j;let x='';for(const p of L){nImg++;const Wd=Math.round(2.6*914400),Hh=Math.round(Wd*p.h/p.w);const id='rIdGroveSig'+nImg;imgs.push({id,name:`grove-sig-${nImg}.${p.ext==='png'?'png':'jpeg'}`,u:p.u});x+=picX(id,Wd,Hh,nImg)+'<w:r><w:t xml:space="preserve">  </w:t></w:r>'}set(k,cur(k).replace(/<\/w:p>$/,x+'</w:p>'))},
      // tick NYU's box: a picture box becomes ☒, a box bullet becomes a ☒ in front of the text
      tick(j){if(j<0)return;let m=cur(j);const X=`<w:t xml:space="preserve">☒</w:t>`;
        if(/<w:drawing>[\s\S]*?<\/w:drawing>/.test(m)){m=m.replace(/<w:r>(<w:rPr\/>|<w:rPr>[\s\S]*?<\/w:rPr>)?<w:drawing>[\s\S]*?<\/w:drawing><\/w:r>/,run('☒',{font:'Segoe UI Symbol',sz:22}));set(j,m);return}
        if(/<w:numPr>/.test(m)){m=m.replace(/<w:numPr>[\s\S]*?<\/w:numPr>/,'');m=m.replace(/(<\/w:pPr>)/,'$1'+run('☒',{font:'Segoe UI Symbol',sz:24})+'<w:r><w:tab/></w:r>');set(j,m);return}
        m=m.replace(/(<\/w:pPr>|<w:p>|<w:p [^>]*>)/,'$1'+run('☒ ',{font:'Segoe UI Symbol'}));set(j,m)},
      // mark a choice: ticks the box of the first paragraph under `from` whose text matches
      choose(from,re,lim){const j=W.find(re,from,from+(lim||8));W.tick(j);return j},
      // a signature picture after the label (before NYU's underlined tab)
      sig(re,img,from){const j=W.find(re,from);if(j<0||!img)return j;const u=b64u(img);const {w,h}=pngWH(u);nImg++;const H=Math.round(0.42*914400),Wd=Math.round(H*w/h);const id='rIdGroveSig'+nImg;imgs.push({id,name:`grove-sig-${nImg}.png`,u});
        const dr=`<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${Wd}" cy="${H}"/><wp:docPr id="${9100+nImg}" name="Signature ${nImg}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${9100+nImg}" name="Signature ${nImg}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${id}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${Wd}" cy="${H}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
        let m=cur(j);const ti=m.lastIndexOf('<w:tab/>');if(ti<0)m=m.replace(/_{5,}/,'');const rs=ti<0?-1:Math.max(m.lastIndexOf('<w:r>',ti),m.lastIndexOf('<w:r ',ti));set(j,rs<0?m.replace(/<\/w:p>$/,dr+'</w:p>'):m.slice(0,rs)+dr+m.slice(rs));return j}};
    fn(W);
    const ks=[...rep.keys()].sort((a,b)=>b-a);for(const k of ks)xml=xml.slice(0,P[k].i)+rep.get(k)+xml.slice(P[k].i+P[k].m.length);
    if(imgs.length){if(!/xmlns:wp=/.test(xml.slice(0,2000)))xml=xml.replace(/<w:document /,'<w:document xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" ');
      const rf=Z.find(f=>f.name==='word/_rels/document.xml.rels');let rels=dec(rf.data);for(const im of imgs){rels=rels.replace('</Relationships>',`<Relationship Id="${im.id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${im.name}"/></Relationships>`);Z.push({name:'word/media/'+im.name,data:im.u})}
      rf.data=new TextEncoder().encode(rels);const ctf=Z.find(f=>f.name==='[Content_Types].xml');let ctx=dec(ctf.data);if(!/Extension="png"/i.test(ctx))ctx=ctx.replace(/<Types[^>]*>/,m=>m+'<Default Extension="png" ContentType="image/png"/>');if(!/Extension="jpeg"/i.test(ctx))ctx=ctx.replace(/<Types[^>]*>/,m=>m+'<Default Extension="jpeg" ContentType="image/jpeg"/>');ctf.data=new TextEncoder().encode(ctx)}
    z.data=new TextEncoder().encode(xml);return zipStore(Z.map(f=>({name:f.name,data:f.data})),'application/vnd.openxmlformats-officedocument.wordprocessingml.document')}

  // Safety Plan: NYU's Word file (rev. Aug 2026), every answer where NYU leaves room for it
  async function spDocx(){const bl=await blank('sp_word');if(!bl)return null;const F=def0('sp');const v=vOf('sp',F);
    return wordFill(bl,W=>{
      W.tab(/^Director Name \(Print\)/i,sv(v('dir')));W.tab(/^Producer Name \(Print\)/i,sv(v('pro')));W.tab(/^Project Title/i,sv(v('tit')));W.tab(/^Project\s*\/\s*Semester/i,sv(v('sem')));
      const pt=v('pt')||[],et=v('et')||[];
      const a=W.find(/How will your cast and crew/i);if(a>=0)[/Public Transportation/i,/Car Service/i,/Personal Vehicle/i,/Rented Production Vehicle/i].forEach((re,i)=>{if(pt[i])W.choose(a,re,6)});
      W.under(/List your Vehicle Rental Company/i,sv(v('prc')),a>=0?a:0);
      const b=W.find(/How will you transport the equipment/i);if(b>=0){[/Public Transportation/i,/Car Service/i,/Personal Vehicle/i,/Rented Production Vehicle/i].forEach((re,i)=>{if(et[i])W.choose(b,re,6)});W.under(/List your Vehicle Rental Company/i,sv(v('erc')),b)}
      const T=v('trs');if(T&&typeof T==='object'){const ks=Object.keys(T).sort(dOrd);const one=r=>{const a=[];a.push(`${r.drv||'A driver'} drives the ${String(r.veh||'vehicle').replace(/ · /g,', ')}.`);if(r.note)a.push(r.note.replace(/\.$/,'')+'.');if(r.call)a.push(`Driver call ${r.call}.`);if(r.pass)a.push(`Passengers: ${r.pass}.`);if(r.eq)a.push(`Equipment: ${r.eq}.`);if(r.sec)a.push(`Secured ${r.sec}.`);return a.join(' ')};
        const tx=ks.map(d=>[`${dLab(d)}${isoD(d)?' · '+fmt(isoD(d)):''}`].concat((T[d]||[]).map(one)).join('\n')).join('\n\n');
        W.under(/Transportation Schedule and Plan/i,tx)}
      const r=W.find(/^Rented Production Vehicles/i);const r1=v('r1')||[];if(r>=0){[/\$500,000 Liability/i,/Collision Liability Waiver/i,/driver.s licenses/i].forEach((re,i)=>{if(r1[i])W.choose(r,re,8)});W.under(/Name\(s\) of the driver/i,sv(v('rd')),r)}
      const c=W.find(/Have you researched the Road Maps/i);if(c>=0&&/^(YES|NO)$/.test(v('rp')||''))W.choose(c,new RegExp('^\\s*'+v('rp')+'\\s*$'),4);
      const pp=W.find(/^Personal Production Vehicles/i);const p1=v('p1')||[];if(pp>=0){[/\$500,000 in Liability/i,/Collision Liability coverage/i,/take photos/i,/driver.s licenses/i].forEach((re,i)=>{if(p1[i])W.choose(pp,re,8)});
        W.under(/name\(s\) of the owner/i,sv(v('po')),pp);W.under(/Provide the name\(s\) of the driver/i,sv(v('pd')),pp)}
      const tr=W.find(/completed NYU Traveler registration/i);const tv=v('trv');if(tr>=0&&tv)W.choose(tr,tv==='N/A'?/^\s*N\/A/i:new RegExp('^\\s*'+tv+'\\s*$'),5);
      W.under(/Airbnb/i,sv(v('acc')));W.under(/Specify your storage plan, including dates/i,sv(v('cs')));W.under(/crew member\(s\) responsible for overnight storage/i,sv(v('csw')));
      W.under(/For all other equipment, specify/i,sv(v('os')));W.under(/For any public location, specify where/i,sv(v('pub')));
      W.under(/specify your plan for returning equi|Often, crew coverage/i,sv(v('tl')));
      W.under(/at least four \(4\) people are required/i,sv(v('ci')));W.under(/accommodations required for the driver/i,sv(v('drv')));
      W.under(/^Write a weather plan/i,sv(v('wp')));W.tab(/Who will be monitoring the weather/i,sv(v('wm')));W.tab(/How often will this person check/i,sv(v('wo')));W.tab(/Which weather service/i,sv(v('ws')));
      if((v('w30')||[])[0])W.tick(W.find(/^For Exterior Location/i));
      const hl=v('hl');if(Array.isArray(hl))W.under(/nearest hospital with a 24-hour emergency room/i,hl.filter(x=>x[1]).map(x=>`${x[0]}: ${x[1]}${x[2]?' · '+x[2]+' mi':''}`).join('\n'));
      W.under(/process for calling for emergency assistance/i,sv(v('ep')));{const pf=v('pf');W.under(/nearest police and fire departments/i,Array.isArray(pf)?pf.filter(x=>x[1]||x[3]).map(x=>`${x[0]}: ${[x[1]?`Police · ${x[1]}${x[2]?' · '+x[2]+' mi':''}`:'',x[3]?`Fire · ${x[3]}${x[4]?' · '+x[4]+' mi':''}`:''].filter(Boolean).join('; ')}`).join('\n'):sv(pf))}
      const hb=v('hb');if(Array.isArray(hb))W.under(/holding and bathroom areas for each location/i,hb.filter(x=>x[1]).map(x=>`${x[0]}: ${x[1]}${x[2]?' · '+x[2]:''}`).join('\n'));
      if((v('gc')||[])[0])W.tick(W.find(/^Please confirm that you will make/i));W.under(/^Protection of Minors/i,sv(v('gs')),0,2);
      const s1=W.find(/^Please sign and date/i);const from=s1>=0?s1:0;
      W.sig(/^Director.s Name \(Signature\)/i,sigImg(v('ds')),from);const dp=W.tab(/^Director.s Name \(Print\)/i,sv(v('dp')),from);W.tab(/^Date:/i,dLong(v('dd')),dp>=0?dp:from);
      const ps=W.find(/^Producer.s Name \(Signature\)/i,from);W.sig(/^Producer.s Name \(Signature\)/i,sigImg(v('ps')),from);const pq=W.tab(/^Producer.s Name \(Print\)/i,sv(v('pp')),from);W.tab(/^Date:/i,dLong(v('pd2')),pq>=0?pq:(ps>=0?ps:from))})}

  // Location Condition Report: NYU's Word file, one per locked location
  // the damage photos, with their sizes, ready to place in Word
  async function crPhotos(k,v){const out={};const h0=H();for(const f of ['pp','dq']){out[f]=[];for(const id of (Array.isArray(v(f))?v(f):[])){const r=h0&&h0.get(id);const u=r&&r.d&&r.d.u;if(!u)continue;try{const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});out[f].push({u:b64u(u),w:im.naturalWidth,h:im.naturalHeight,ext:/^data:image\/png/.test(u)?'png':'jpeg'})}catch(x){}}}return out}
  async function crDocx(k){const bl=await blank('cr_word');if(!bl)return null;const F=def0(k);const v=vOf(k,F);const PH=await crPhotos(k,v);
    return wordFill(bl,W=>{W.cell(/^Student Name/i,sv(v('sn')));W.cell(/^NYU ID/i,sv(v('id')));W.cell(/^E-?Mail/i,sv(v('em')));W.cell(/^Contact Phone/i,sv(v('ph')));W.cell(/^Department/i,sv(v('dp')));
      W.cell(/^Project Title/i,sv(v('tt')));W.cell(/^Production Start/i,sv(v('dt')));W.cell(/^Instructor/i,sv(v('in')));W.cell(/^Prod\.? Supervisor/i,sv(v('pa')));
      W.line(/^Location Name \(in Script\)/i,sv(v('ln')));W.line(/^Location Address/i,sv(v('ad')));W.line(/^Owner\/Location Contact Name/i,sv(v('ow')));W.line(/^Owner\/Location Contact Email/i,sv(v('oe')));
      const wt=v('wt');if(wt)W.mark(W.find(/excessive wear and tear/i),wt);
      const tk=a=>Array.isArray(a)?a:[];const pj=W.find(/^Pre-Existing Damage Report/i),dj=W.find(/^Damage During Production Report/i);
      if(pj>=0){const pw=tk(v('pw'));if(pw[0])W.choose(pj,/^During initial scout/i,8);if(pw[1])W.choose(pj,/^Upon arrival/i,8);W.under(/^Location of Damage/i,sv(v('pl')),pj);W.under(/^Description of Damage/i,sv(v('pe')),pj);W.pics(/insert\/paste here/i,PH.pp||[],pj)}
      if(dj>=0){const dc=v('dc');if(dc)W.mark(W.find(/caused by the production\?/i,dj),dc);const dw=tk(v('dw'));if(dw[0])W.choose(dj,/^\*?During production/i,10);if(dw[1])W.choose(dj,/^Upon wrap/i,10);W.under(/^Location of Damage/i,sv(v('dl')),dj);W.under(/^Description of Damage/i,sv(v('dd')),dj);W.pics(/insert\/paste here/i,PH.dq||[],dj)}})}

  // Student Project Agreement: NYU's PDF. Its blanks are typed underscores; each gets a fillable field, prefilled.
  async function spaPdf(){const bl=await blank('spa_pdf');if(!bl)return null;await GroveForms.pdfjs();const pdf=await pdfjsLib.getDocument({data:bl.slice()}).promise;const IT=[];
    for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p);const tc=await pg.getTextContent();for(const it of tc.items)if(it.str&&it.str.trim())IT.push({p:p-1,s:it.str,x:it.transform[4],y:it.transform[5],w:it.width,h:Math.abs(it.transform[3])||12})}
    const solo=IT.filter(i=>/^[_–—]{3,}$/.test(i.s.trim()));const uw=solo.length?solo[0].w/solo[0].s.trim().length:7;
    const F=def0('spa');const v=vOf('spa',F);const Lb=await GroveForms.lib();const doc=await Lb.PDFDocument.load(bl,{ignoreEncryption:true});const FF=await GroveForms.fonts(doc,true);const font=FF?FF.font:await doc.embedFont(Lb.StandardFonts.Helvetica);
    const form=doc.getForm();let nf=0;const black=Lb.rgb(0,0,0);
    const field=(it,val)=>{const t=it.s.replace(/\s+$/,'');const m=t.match(/[_–—]{3,}$/);if(!m)return;const n=m[0].length;const x=it.x+it.w-n*uw;const w=n*uw;
      const tf=form.createTextField('grove_'+(++nf));tf.addToPage(doc.getPage(it.p),{x:Math.max(it.x,x),y:it.y-2,width:Math.min(w,it.w),height:it.h+3,borderWidth:0,backgroundColor:undefined,borderColor:undefined,textColor:black,font});tf.setFontSize(Math.min(11,it.h));if(val)tf.setText(val);return {x:Math.max(it.x,x),w:Math.min(w,it.w)}};
    const lab=(re,val)=>{const it=IT.find(i=>re.test(i.s)&&/[_–—]{3,}\s*$/.test(i.s));if(it)return Object.assign({it},field(it,val)||{})};
    lab(/^Director Name \(Print\)/i,sv(v('dn')));lab(/^Producer Name \(Print\)/i,sv(v('pn')));lab(/^Project Title/i,sv(v('tt')));lab(/^Course\s*\/\s*Semester/i,sv(v('cs')));
    lab(/^Directing Instructor/i,sv(v('di')));lab(/^Writing Instructor/i,sv(v('wi')));lab(/^Production Advisor/i,sv(v('pa')));
    // the ten "Dir. Initial" lines: the underscore (or dash) line just above each label
    const inl=ini(v('in'));for(const it of solo){const below=IT.find(i=>i.p===it.p&&/^Dir\.? Initial/i.test(i.s)&&Math.abs(i.x-it.x)<6&&it.y-i.y>0&&it.y-i.y<26);if(below)field(it,inl)}
    const sigAt=(re,img,dre,date)=>{const it=IT.find(i=>re.test(i.s));if(!it)return;const r=field(it,'');if(img)sigs.push({it,r,u:b64u(img)});
      const di=IT.find(i=>i.p===it.p&&dre.test(i.s)&&i.y<it.y&&it.y-i.y<50);if(di)field(di,dLong(date))};
    const sigs=[];sigAt(/^Director.s Signature/i,sigImg(v('ds')),/^Date/i,v('dd'));sigAt(/^Producer.s Signature/i,sigImg(v('ps')),/^Date/i,v('pd'));
    for(const s of sigs){const im=await doc.embedPng(s.u);const H=26,W2=H*im.width/im.height;doc.getPage(s.it.p).drawImage(im,{x:s.r?s.r.x+4:s.it.x+150,y:s.it.y-3,width:W2,height:H})}
    try{form.updateFieldAppearances(font)}catch(x){}
    return await doc.save()}

  // NYU Location Agreement: a PDF set from NYU's own Word text (her uploaded file), NYU's banner and wording as they are.
  // Production blanks are written in; the owner's blanks (and any production blank The Grove can't fill) are fillable fields.
  async function laPdf(k){const bl=await blank('la_word');if(!bl)return null;const Z=await unzipAll(bl);const xml=dec(Z.find(f=>f.name==='word/document.xml').data);
    const F=def0(k);const v=vOf(k,F);const n=k.slice(3);const D=dir();
    const bodyX=xml.slice(xml.indexOf('<w:body'));const PP=[];bodyX.replace(/<w:p[ >][\s\S]*?<\/w:p>/g,m=>{const sz=+((m.match(/<w:sz w:val="(\d+)"/)||[])[1]||0);PP.push({t:ptxt(m).replace(/\t/g,' '),c:/<w:jc w:val="center"\/>/.test(m),num:/<w:numPr>/.test(m),sz});return m});
    // NYU's banner (header picture) and revision line (footer), read from her file
    let banner=null,foot='';try{const hr=Z.find(f=>/^word\/_rels\/header\d*\.xml\.rels$/.test(f.name));const t=hr&&dec(hr.data).match(/Target="(media\/[^"]+\.(png|jpe?g))"/i);if(t){const im=Z.find(f=>f.name==='word/'+t[1]);if(im)banner={u:im.data,png:/png$/i.test(t[1])}}
      const fz=Z.find(f=>/^word\/footer\d*\.xml$/.test(f.name));if(fz)foot=ptxt(dec(fz.data)).trim()}catch(x){}
    const ad=(s=>{s=String(s||'').trim();const m=s.match(/^(.*?),\s*([^,]+?),\s*([A-Z]{2})\.?\s*(\d{5}(?:-\d{4})?)?\s*$/);return m?{st:m[1],city:m[2],state:m[3],zip:m[4]||''}:{st:s,city:'',state:'',zip:''}})(sv(v('da')));
    const own=sv(v('own')),otl=sv(v('otl'));
    // which blank is which: the words just before it, and where it sits (owner block, director block, certificate holder, owner's signature)
    let zone='';const pick=(pre,t)=>{const L0=pre.replace(/\s+$/,'');const lb=(L0.match(/([A-Za-z’'$]+[^_]{0,40})$/)||['',''])[1];
      if(/Name of Location Owner/i.test(lb))return {o:'Owner’s name',v:own};
      if(/Director.s Name\]/i.test(lb))return {p:sv(v('dn'))};
      if(/\[Address\]/i.test(lb))return {p:sv(v('ad'))};
      if(/Name of Film/i.test(lb))return {p:sv(v('tt'))};
      if(/Describe Location to be Used/i.test(lb))return {p:sv(v('lu')),wide:1};
      if(/Describe Time Location may be Used/i.test(lb))return {p:sv(v('on'))};
      if(/Approximate Length/i.test(lb))return {p:sv(v('ln'))};
      if(/\[Date\]/i.test(lb))return {p:dLong(v('ex'))};
      if(/sum of \$\s*$/i.test(L0)||/\$\s*$/.test(L0))return {p:sv(v('fee')),o:'Fee'};
      if(zone==='head'&&/^Date/i.test(lb.trim()))return {p:dLong(v('dt'))||long(today())};
      if(zone==='dir'){const o2='Director '+(lb.replace(/[:\s]+$/,'')||'');if(/Director.s Name/i.test(lb))return {p:sv(v('dn')),o:o2};if(/Address/i.test(lb))return {p:ad.st,o:o2};if(/City/i.test(lb))return {p:ad.city,o:o2};if(/State/i.test(lb))return {p:ad.state,o:o2};if(/Zip/i.test(lb))return {p:ad.zip,o:o2};if(/Tel/i.test(lb))return {p:sv(v('dtl')),o:o2};return {p:'',o:'Director address, line 2'}}
      if(zone==='own'){const oa=adr(sv(v('oad')));if(/Owner.s Name/i.test(lb))return {o:'Owner’s name',v:own};if(/Tel/i.test(lb))return {o:'Owner’s phone',v:otl};if(/Address/i.test(lb))return {o:'Owner address',v:oa.st};if(/City/i.test(lb))return {o:'Owner city',v:oa.city};if(/State/i.test(lb))return {o:'Owner state',v:oa.state};if(/Zip/i.test(lb))return {o:'Owner zip',v:oa.zip};return {o:'Owner '+(lb.replace(/[:\s]+$/,'')||'address, line 2')}}
      if(zone==='cert'){const ca=adr(sv(v('cha')));return /Name/i.test(lb)?{o:'Certificate holder name',v:sv(v('chn'))}:/Address/i.test(lb)?{o:'Certificate holder address',v:ca.st}:/City/i.test(lb)?{o:'Certificate holder city',v:ca.city}:/State/i.test(lb)?{o:'Certificate holder state',v:ca.state}:/Zip/i.test(lb)?{o:'Certificate holder zip',v:ca.zip}:{o:'Certificate holder '+(lb.replace(/[:\s]+$/,'')||'')}}
      if(zone==='sign'){if(/Director.s Signature/i.test(lb))return {sig:1};if(/title/i.test(lb))return {o:'Signer title',v:sv(v('ost'))};if(/print|signator|legal name|^\s*name|^\s*by/i.test(lb)&&!/signature/i.test(lb))return {o:'Owner legal name',v:sv(v('osn'))};return {o:(lb.replace(/[:\s]+$/,'')||'Owner')}}
      return {o:lb.replace(/[:\s\[\]]+$/,'')||'Blank'}};
    const Lb=await GroveForms.lib();const doc=await Lb.PDFDocument.create();const FF=await GroveForms.fonts(doc);
    const font=FF?FF.font:await doc.embedFont(Lb.StandardFonts.Helvetica),bold=FF?FF.bold:await doc.embedFont(Lb.StandardFonts.HelveticaBold),serif=FF?FF.serif:await doc.embedFont(Lb.StandardFonts.TimesRomanBold);
    const form=doc.getForm();const blk=Lb.rgb(0,0,0);const PW=612,PH=792,M=54;let pg=null,y=0,bImg=null;let nf=0;const fields=[];
    if(banner){try{bImg=banner.png?await doc.embedPng(banner.u):await doc.embedJpg(banner.u)}catch(x){bImg=null}}
    const newPage=()=>{pg=doc.addPage([PW,PH]);y=PH-M;if(bImg){const h=PW*bImg.height/bImg.width;pg.drawImage(bImg,{x:0,y:PH-h,width:PW,height:h});y=PH-h-28}if(foot)pg.drawText(foot,{x:PW-M-font.widthOfTextAtSize(foot,9),y:30,size:9,font,color:blk})};
    const need=h=>{if(!pg||y-h<M)newPage()};
    // lay out one paragraph inside [x0,x1]: words, filled blanks (underlined words) and fillable fields
    const flow=(t,x0,x1,o)=>{o=o||{};const sz=o.sz||10.5,lh=sz*1.45,f0=o.f||font;const parts=t.split(/(_{3,})/);let x=x0;need(lh);let line0=y;
      const nl=()=>{y-=lh;need(lh);x=x0};const pre0=[];
      for(let i=0;i<parts.length;i++){const s=parts[i];if(!s)continue;
        if(/^_{3,}$/.test(s)){const before=parts.slice(0,i).join('').split(/_{3,}/).pop();const b=pick(before,t);if(b.sig){const sg=sigImg(v('dsg'));const w=Math.min(150,x1-x);if(x+w>x1)nl();pg.drawLine({start:{x,y:y-2},end:{x:x+w,y:y-2},thickness:.6,color:blk});if(sg)sigQ.push({pg,x:x+2,y:y-1,u:b64u(sg)});x+=w+4;continue}
          if(b.p){if(x>x0&&!/\s$/.test(before))x+=f0.widthOfTextAtSize(' ',sz);const words=String(b.p).split(/(\s+)/);for(const wd of words){if(!wd)continue;const ww=f0.widthOfTextAtSize(wd,sz);if(x+ww>x1&&wd.trim()){nl()}if(!wd.trim()&&x===x0)continue;pg.drawText(wd,{x,y,size:sz,font:f0,color:blk});pg.drawLine({start:{x,y:y-2},end:{x:x+ww,y:y-2},thickness:.6,color:blk});x+=ww}x+=3;continue}
          // a fillable field: as wide as NYU's line (or the rest of the line, or a full line when wide)
          let w=Math.max(34,Math.min(s.length*sz*.5,x1-x0));if(b.wide)w=x1-x;if(x+w>x1){if(x1-x>=80)w=x1-x;else{nl();w=Math.min(w,x1-x0)}}
          pg.drawLine({start:{x,y:y-2},end:{x:x+w,y:y-2},thickness:.6,color:blk});const tf=form.createTextField('grove_'+(++nf)+'_'+String(b.o||'blank').replace(/[^A-Za-z0-9]+/g,'_').slice(0,40));
          tf.addToPage(pg,{x,y:y-3,width:w,height:sz+4,borderWidth:0,backgroundColor:undefined,borderColor:undefined,textColor:blk,font});tf.setFontSize(sz);if(b.v)tf.setText(String(b.v));fields.push(tf);x+=w+3;continue}
        for(const wd of s.split(/(\s+)/)){if(!wd)continue;const ww=f0.widthOfTextAtSize(wd,sz);if(x+ww>x1&&wd.trim())nl();if(!wd.trim()&&x===x0)continue;pg.drawText(wd,{x,y,size:sz,font:f0,color:blk});x+=ww}}
      y-=lh+(o.after||4);return line0};
    const sigQ=[];
    // the "Description of location" continuation line goes away when The Grove wrote the description
    const filledLU=!!sv(v('lu'));let skipCont=false;let ltr=0;
    newPage();
    // where the owner / director address blocks start and end (NYU's two columns)
    const iOwn=PP.findIndex(p=>/^Owner.s Name/i.test(p.t)),iDir=PP.findIndex(p=>/^Director.s Name/i.test(p.t)),iBody=PP.findIndex(p=>/^This agreement/i.test(p.t));
    for(let i=0;i<PP.length;i++){const p=PP[i];let t=p.t.trim();
      if(i===iOwn&&iDir>iOwn&&iBody>iDir){// the two columns side by side
        const L0=PP.slice(iOwn,iDir).map(x=>x.t.trim()).filter(Boolean),R0=PP.slice(iDir,iBody).map(x=>x.t.trim()).filter(Boolean);const top=y;const mid=PW/2;
        zone='own';for(const s of L0)flow(s,M,mid-14);const yl=y;y=top;zone='dir';for(const s of R0)flow(s,mid+6,PW-M);y=Math.min(y,yl)-6;zone='';i=iBody-1;continue}
      if(!t){y-=5;continue}
      if(i===0){need(30);const sz=20,w=serif.widthOfTextAtSize(t,sz);pg.drawText(t,{x:(PW-w)/2,y,size:sz,font:serif,color:blk});y-=26;continue}
      if(p.c){const sz=11,w=bold.widthOfTextAtSize(t,sz);need(16);pg.drawText(t,{x:(PW-w)/2,y,size:sz,font:bold,color:blk});y-=24;zone='head';continue}
      if(/^\d+\.\s+\S/.test(t)&&t.length<45||p.sz>=36){y-=4;need(40);pg.drawText(t,{x:M,y,size:12.5,font:bold,color:blk});y-=18;ltr=0;zone='';continue}
      if(/^Certificate Holder/i.test(t))zone='cert';else if(/^Agreed and Accepted/i.test(t))zone='sign';
      if(/^_{3,}$/.test(t)&&skipCont){skipCont=false;continue}
      if(/Describe Location to be Used/i.test(t))skipCont=filledLU;else if(!/^_{3,}$/.test(t))skipCont=false;
      if(/^Agreed and Accepted/i.test(t)){need(120);flow(t,M,PW-M,{f:bold,sz:11,after:8});continue}
      if(p.num){ltr++;flow(String.fromCharCode(96+ltr)+'.',M,M+16,{});y+=10.5*1.45+4;flow(t,M+18,PW-M);continue}
      flow(t,M,PW-M,{sz:/^\(This is where/i.test(t)?9.5:10.5})}
    for(const s of sigQ){const im=await doc.embedPng(s.u);const H=24,W2=H*im.width/im.height;s.pg.drawImage(im,{x:s.x,y:s.y,width:W2,height:H})}
    try{form.updateFieldAppearances(font)}catch(x){}
    doc.setTitle('New York University Location Agreement · '+n);return await doc.save()}

  const FILLER={sp:()=>spDocx(),spa:()=>spaPdf(),cr:k=>crDocx(k),la:k=>laPdf(k)};
  const kindOf=k=>String(k).startsWith('cr:')?'cr':String(k).startsWith('la:')?'la':k;
  const extOf=k=>/^(spa|la)$/.test(kindOf(k))?'pdf':'docx';
  const fillName=k=>{const T=title().toUpperCase()||'TITLE';const K=kindOf(k);const locN=String(k).slice(3);
    const idx=()=>{const i=locked().indexOf(locN);return i>=0?i+1:1};
    if(K==='sp')return `${T}_Safety Plan_${today()}.docx`;if(K==='spa')return `${T}_Student Project Agreement_${today()}.pdf`;
    if(K==='cr')return `${T}_Location ${idx()}_${locN.replace(/[\\/:*?"<>|]/g,'-')}_Condition Report_${today()}.docx`;return `${T}_Location ${idx()}_${locN.replace(/[\\/:*?"<>|]/g,'-')}_NYU Location Agreement_${today()}.pdf`};
  async function fillBytes(k){const r=await FILLER[kindOf(k)](k);if(!r)return null;return r instanceof Blob?new Uint8Array(await r.arrayBuffer()):new Uint8Array(r)}
  const BLN={sp_word:'Safety Plan',spa_pdf:'Student Project Agreement',cr_word:'Location Condition Report',la_word:'NYU Location Agreement'};

  // the short "what The Grove fills" list on a Book row (collapsed until opened)
  const fOpen=new Set();
  function factsH(k){ensure();loadRS();const F=def(k);if(!F)return '';const o=A(k);const ed=canEd();const R=F.secs.flatMap(s=>s.rows);
    const reds=R.filter(fl=>redOf(fl,val(fl,o),k));const chg=R.filter(fl=>val(fl,o).chg);const need=R.filter(fl=>!filled(fl,val(fl,o))&&fl.t!=='sig'&&fl.t!=='ini');
    const sum=`What The Grove fills · ${R.length}${reds.length?` <span class="badge">${reds.length} to check</span>`:''}${chg.length?` <span class="badge">${chg.length} changed</span>`:''}`;
    return `<details class="nf-fills" ${fOpen.has(k)?'open':''} ontoggle="GroveNYUF.ftog(${q(k)},this.open)"><summary>${sum}</summary>${F.secs.map(s=>`<div class="nf-fh">${e(s.h)}</div>${s.rows.map(fl=>rowH(k,fl,o,ed)).join('')}`).join('')}</details>`}
  const hasBlank=k=>!!(RS&&RS.blanks&&RS.blanks[blkOf(k)]);
  function rowAct(k){loadRS();const K=kindOf(k);return hasBlank(k)?`<button class="ssp-b o" onclick="GroveNYUF.fill(${q(k)})">Download NYU’s form, filled</button>`:`<button class="ssp-b" onclick="GroveNYUF.toSchools()">Upload NYU’s ${e(BLN[BLK[K]])} in Schools</button>`}

  // ---------- Rules & Requirements › Schools: NYU's Production Book forms
  function schoolsRe(){const el=document.getElementById('ghFest');if(el&&el.isConnected&&SP()&&document.querySelector('.gh-ruseg .on')&&/Schools/.test(document.querySelector('.gh-ruseg .on').textContent))SP().schools(el)}
  const BLANKS=()=>[['sp_word','Safety Plan (Word)'],['cr_word','Location Condition Report (Word)'],['spa_pdf','Student Project Agreement (PDF)'],['la_word','NYU Location Agreement (Word)'],['marsh_loc','Marsh COI Request · location (fillable PDF)'],['marsh_ven','Marsh COI Request · vendor (fillable PDF)'],['csi','CSI COI Request (fillable PDF)'],
    ...SP().RISK.filter(([c])=>c!=='drones'&&c!=='equip').map(([c])=>['ssf_'+c,`Special Scene Form · ${c==='air'?'Airports, Aircraft & Drones':c==='misc'?'Miscellaneous Other & Specialty Equipment':SP().catS(c)} (Word)`])];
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
  window.GroveNYUF={def,count,zip:(files)=>zipStore(files),_fill:fillDocx,_unzip:unzipAll,_setBlank:(k,u)=>{BL[k]=u},_blanks:()=>BLANKS(),_blankKey:k=>'ssf_'+formCat(def(k).cat),
    done(k){const c=count(k);return c.n>0&&c.a===c.n},
    // for the Book's status: every question answered / every signature and initial on
    state(k){const F=def(k);if(!F)return {filled:false,signed:false};const o=A(k);const R=F.secs.flatMap(s=>s.rows);const Q=R.filter(fl=>fl.t!=='sig'&&fl.t!=='ini'),G=R.filter(fl=>fl.t==='sig'||fl.t==='ini');
      const ok=Q.length>0&&Q.every(fl=>filled(fl,val(fl,o)));return {filled:ok,signed:ok&&G.length>0&&G.every(fl=>filled(fl,val(fl,o)))}},
    phAdd(k,fid){if(!canEd())return;const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=true;i.onchange=async()=>{const fl=fld(k,fid);if(!fl)return;const ids=[];for(const f0 of [...(i.files||[])].slice(0,8)){try{const o=await GroveImg.shrink(f0,'photo');if(!o)continue;const id='nyp~'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);H().put(id,{t:'nyp',ar:'clear',w:['clear'],d:{u:o.u,n:String(f0.name||'').slice(0,80)}});ids.push(id)}catch(x){}}
      if(!ids.length){tst('This image can’t be kept here');return}const x=val(fl,A(k));setV(k,fid,(Array.isArray(x.v)?x.v:[]).concat(ids))};i.click()},
    phRm(k,fid,id){if(!canEd())return;const fl=fld(k,fid);if(!fl)return;const x=val(fl,A(k));try{H().remove(id)}catch(z){}setV(k,fid,(Array.isArray(x.v)?x.v:[]).filter(y=>y!==id))},
    photos(k){const F=def(k);if(!F)return [];const o=A(k);const h0=H();const out=[];for(const fl of F.secs.flatMap(s=>s.rows))if(fl.t==='photos')for(const id of val(fl,o).v||[]){const r=h0&&h0.get(id);if(r&&r.d&&r.d.u)out.push({n:r.d.n||'photo.jpg',u:r.d.u,l:fl.l})}return out},
    isFill:FILLK,factsH,rowAct,_fillBytes:fillBytes,_fillName:fillName,
    ftog(k,on){if(on)fOpen.add(k);else fOpen.delete(k)},
    async fill(k){if(!FILLK(k))return;loadRS();try{const b=await fillBytes(k);if(!b){tst('Upload NYU’s blank in Rules & Requirements › Schools first.');return}dl(new Blob([b],{type:extOf(k)==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),fillName(k))}catch(x){console.error(x);tst('NYU’s form could not be filled. Check that the file in Schools is NYU’s own form.')}},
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
    async sign(k,fid,role){const G=window.GroveSign;try{if(G&&!G.loaded())await G.load()}catch(x){}const fl=fld(k,fid);const cur0=fl?val(fl,A(k)).v:null;const c=G&&G.open2(role,cur0&&cur0.img?cur0:null);if(!c){tst(`No stored ${role==='Director'?'Director’s':'Producer’s'} signature yet. Save one from your account menu.`);return}setV(k,fid,G.mark(c))},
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
    async bytes(k){const F=def(k);if(!F)return null;if(FILLK(k)){const b=await fillBytes(k);return b?{name:fillName(k),data:b}:null}if(F.pdf){const b=await pdfBytes(k);return b?{name:fileFor(k,'pdf'),data:new Uint8Array(b)}:null}
      if(F.kind==='ssf'){const bl=await docxBytes(k);return {name:fileFor(k,'docx'),data:new Uint8Array(await bl.arrayBuffer())}}if(F.xlsx){const o=await xlsxBytes();return o?{name:fileFor(k,'xlsx'),data:new Uint8Array(await o.blob.arrayBuffer())}:null}return null},
    toSchools(){try{GroveShell.home();setTimeout(()=>{try{GroveHome.tab('rules');GroveHome.ruSeg('Schools')}catch(x){}},500)}catch(x){}},
    upBlank(k){const i=document.createElement('input');i.type='file';i.accept=k==='task'?'.xlsx':k.startsWith('ssf_')||/_word$/.test(k)?'.docx':'application/pdf';i.onchange=async()=>{const fl=i.files&&i.files[0];if(!fl)return;if(fl.size>15000000){tst('This file is over 15 MB.');return}
        {const hd=new Uint8Array(await fl.slice(0,4).arrayBuffer());const isZip=hd[0]===0x50&&hd[1]===0x4b,isPdf=hd[0]===0x25&&hd[1]===0x50;const word=k.startsWith('ssf_')||/_word$/.test(k);if(word&&(!isZip||!/\.docx$/i.test(fl.name))){tst('This slot takes a Word file (.docx)');return}if(!word&&k!=='task'&&!isPdf){tst('This slot takes a PDF');return}}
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
