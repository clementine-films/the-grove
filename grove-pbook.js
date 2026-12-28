/* The Grove · the Production Book (NYU productions). Agreed with Arsh Dhillon Dec 14 (plan: "Production Book Plan" in
   the audit Doc). A tab in Clearances & Releases, last in the list, purple, NYU tag. It holds only what NYU's
   production review needs; everything else stays in its own tool.
   - A status strip (special scene safety level, one segment per NYU folder, folders done, next deadline), then NYU's five
     folders in the Drive folder's order. A folder is done when every item in it is Submitted AND Advisor Notified is
     ticked: it collapses to a green row with a check mark.
   - Only items whose trigger is true show (no N/A rows). One status per item: To Do · Filled · Signed · Submitted.
     Submitted stamps today (editable). Late = amber. No NYU date ever blocks anything.
   - Deadlines count back from the first shoot day (business days): advisor 15 · IRM 10 · Contract Review 10 · COIs 5 ·
     picksheet 3 · international 6 weeks.
   Record `ssb` (area clear), shared with grove-special.js: it:{id:{s,d}} adv:{F1:1} link coi:{loc:1} vcoi:{vendor:0|1}
   (older keys rows / pub / vpap are read once to carry earlier work over). Files: `pbx~<id>` {u,n,at}. */
(function(){
  'use strict';
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const q=s=>e(JSON.stringify(String(s)));
  const H=()=>window.GroveBoard&&GroveBoard.handle&&GroveBoard.handle();
  const SP=()=>window.GroveSpecial,NF=()=>window.GroveNYUF,K=()=>GroveClear._k;
  const isNYU=()=>{try{return GroveShell.isNYU()}catch(x){return false}};
  const canEd=()=>{const h=H();return !!h&&['e','o'].includes(h.level('clear'))};
  const tst=t=>{if(typeof toast==='function')toast(t)};
  const rr=()=>{try{render()}catch(x){}};
  const p2=n=>String(n).padStart(2,'0');
  const I=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
  const D0=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const today=()=>I(new Date());
  const fmt=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):''};
  const long=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}):''};
  const bback=(s,n)=>GroveDates.nyuBack(s,n);
  const addD=(s,n)=>{const d=D0(s);if(!d)return '';d.setDate(d.getDate()+n);return I(d)};
  // rec 94: a date that has passed says Late, with its days ("Late 22 Days")
  const lateBy=s=>{const a=D0(s),b=D0(today());const n=a&&b?Math.round((b-a)/864e5):0;return n>0?n:0};const lateT=s=>{const n=lateBy(s);return n?` · Late ${n} Day${n===1?'':'s'}`:''};
  const clk=m=>{if(m==null||isNaN(m))return '';m=((Math.round(m)%1440)+1440)%1440;let h=Math.floor(m/60);const mm=m%60;const ap=h>=12?'PM':'AM';h=h%12||12;return `${h}:${p2(mm)} ${ap}`};
  const sets=()=>((H()&&H().doc&&H().doc.settings)||{});
  const title=()=>((H()&&H().doc&&H().doc.title)||'').replace(/^Sample · /,'');
  const FOLD=[['F1','Production Info','1_Prod. Info'],['F2','Safety Plan','2_Safety Plan'],['F3','Locations','3_Locations'],['F4','Rentals','4_Rentals'],['F5','Personnel','5_Personnel']];
  const ST=['To Do','Filled','Signed','Submitted'];
  const PERM=['Private · NYU Location Agreement','Private · Third-Party Agreement','Public','NYU-Owned','Director’s Own Home'];

  // ---------- record
  const PB=()=>{const h=H();const r=h&&h.get('ssb');return Object.assign({rows:{},coi:{},rf:[],sent:{},it:{},adv:{},link:''},r&&r.d?JSON.parse(JSON.stringify(r.d)):{})};
  function putPB(o){const h=H();if(!h||!canEd())return;h.put('ssb',{t:'ssb',ar:'clear',w:['clear'],d:o})}
  const mut=fn=>{const o=PB();fn(o);putPB(o);rr()};
  const upKey=k=>'pbx~'+k.replace(/[^a-z0-9]+/gi,'_').slice(0,120);
  // a child's work permit is kept in Permits: its status, date and paper are read from there
  const kidOf=it=>{const m=/^F5\|wk\|(.+)$/.exec(it.id||'');return m&&window.GroveClear&&GroveClear.kidPermit?GroveClear.kidPermit(m[1]):null};
  // a public place's permits are kept in Permits (one place can need several), and a location agreement signed in Clearances is
  // the Book's own: both are read from there. pm = kept in Permits, cx = the signed copy Clearances holds
  const pmOf=it=>{const m=/^F3\|pm\|(.+)$/.exec(it.id||'');if(!m||!window.GroveClear||!GroveClear.permits)return [];try{const h=H();return GroveClear.permits().filter(p=>!p.nn&&(p.locs||[]).includes(m[1])).map(p=>{const f=h.get('clx~'+p.id.slice(4));return {id:p.id,n:p.n||'Permit',st:+p.st||1,file:f&&f.d&&f.d.u?{u:f.d.u,n:f.d.n||''}:p.link?{link:p.link,n:'Kept elsewhere'}:null}})}catch(x){return []}};
  const laLoc=it=>(/^F3\|la\|(.+)$/.exec(it.id||'')||[])[1]||'';
  const relKey=n=>'loc~'+encodeURIComponent(n).replace(/\./g,'%2E');
  const upOf=it=>{const u=upOwn(it);if(u)return u;const p=pmOf(it).find(x=>x.file);if(p)return Object.assign({k:it.id,pm:p.id},p.file);
    const n=laLoc(it);if(n){const h=H();const x=h&&h.get('clx~'+relKey(n));if(x&&x.d&&x.d.u)return Object.assign({k:it.id,cx:1},x.d);const y=h&&h.get('clr~'+relKey(n));if(y&&y.d&&y.d.link)return {k:it.id,cx:1,link:y.d.link,n:'Kept elsewhere'}}return null};
  const upOwn=it=>{const h=H();if(!h)return null;{const k=kidOf(it);if(k&&k.file)return Object.assign({k:it.id,pm:1},k.file)}for(const k of [it.id].concat(it.old||[])){const r=h.get(upKey(k));if(r&&r.d&&(r.d.u||r.d.link))return Object.assign({k},r.d)}return null};

  // ---------- facts
  const day1=()=>{try{return SP().day1()}catch(x){return ''}};
  const dueN=n=>day1()?bback(day1(),n):'';
  // the advisor's and Risk Management's dates have one home (GroveSpecial): whichever of NYU's two counts comes first
  const advDue=()=>{try{return SP().paDue()}catch(x){return ''}},rmDue=()=>{try{return SP().rmDue()}catch(x){return ''}};
  const locked=()=>Object.keys(typeof LOCS!=='undefined'?LOCS:{}).filter(n=>(LOCS[n]||{}).stage==='Locked');
  const locScs=n=>Object.keys(S).filter(k=>S[k].loc===n&&!S[k].cut);
  const ppl=()=>{try{return GrovePeople.all()}catch(x){return []}};
  const nds=()=>{const h=H();return h?h.all('nd').map(r=>Object.assign({id:r.id},r.d||{})).filter(n=>!n.cut):[]};
  const VEH=/\b(van|truck|vehicle|car|suv|minivan|cargo|pickup)\b/i,EQ=/camera|grip|electric|lighting|sound|g&e|lens|\bmounts?\b|\brig(s|ging)?\b|dolly|crane/i;
  // CR21: the one test of whether a rental is a vehicle (Folder 4 and the Safety Plan's transportation read it). A vehicle by its
  // department, or by its name when nothing in that name says equipment: a grip truck package, a car mount kit and a camera car are
  // equipment and need their certificates; a cargo van doesn't
  const isEq=d=>!!d.gear||EQ.test((d.dept||'')+' '+(d.n||''))||VEH.test(d.n||'')&&/\b(kit|package)\b/i.test(d.n||'');
  const isVeh=d=>!d.gear&&(/^vehicles?$/i.test(String(d.dept||'').trim())?!(EQ.test(d.n||'')||/\b(kit|package)\b/i.test(d.n||'')):VEH.test(d.n||'')&&!EQ.test(d.n||'')&&!/\b(kit|package)\b/i.test(d.n||'')&&!/prop|set dress|wardrobe/i.test(d.dept||''));
  // a location's permission type (Locations): the one value that says a place is public (PL28). Never picked there = the old "Public location"
  // switch in the Book, then a permit linked to the place
  function permOf(n,B){const o=(typeof LOCS!=='undefined'&&LOCS[n])||{};if(PERM.includes(o.perm))return o.perm;B=B||PB();const sw=(B.pub||{})[n];if(sw!=null)return sw?PERM[2]:PERM[0];return window.GroveSpecial&&GroveSpecial.permitsOf(n).length?PERM[2]:PERM[0]}
  function vendors(){const m=new Map();for(const d of nds()){if(d.src!=='rent'||!d.from)continue;const v=String(d.from).trim();const o=m.get(v)||{n:v,eq:false,prop:false,veh:false};
      if(isVeh(d))o.veh=true;else if(isEq(d))o.eq=true;else o.prop=true;m.set(v,o)}return [...m.values()].filter(o=>o.eq||o.prop)}
  function lenders(){const m=new Map();for(const d of nds()){if(d.src!=='borrow')continue;const who=String(d.from||(()=>{try{const p=d.own&&GrovePeople.get(d.own);return p?GrovePeople.nameOf(p):''}catch(x){return ''}})()||'').trim();if(!who)continue;m.set(who,(m.get(who)||0)+1)}return [...m.keys()]}
  const schoolGear=()=>{try{const c=(H().get('needs')||{}).d||{};return !!(c.school&&(c.school.items||[]).length)}catch(x){return false}};
  // G1 (Dec 15): the NYU equipment pick sheet is case by case on a 1st-year Spring Narrative and MOS: a switch on the Book,
  // off by default for those, on for every other course (ssb.pick: true / false once she sets it)
  const pickDef=()=>!/\bMOS\b|spring narrative/i.test(String(sets().nyuCourse||''));
  const pickOn=()=>{const v=PB().pick;return v===true||v===false?v:pickDef()};
  const noPicksheet=()=>!pickOn();
  const paid=()=>ppl().some(p=>[p.rate,p.dayRate,p.pay].concat((p.roles||[]).map(r=>r.rate)).some(v=>parseFloat(String(v??'').replace(/[^0-9.]/g,''))>0));
  let bbC={t:0,v:false};const bbHas=()=>{if(Date.now()-bbC.t<8000)return bbC.v;let v=false;try{const T=budgetData();v=!!(T&&T.some(t=>t.rows.some(r=>r.some(c=>/\$\s*[1-9]/.test(String(c))))))}catch(x){}bbC={t:Date.now(),v};return v};
  const scoutPh=n=>{try{return GroveScout.photosOf(n)}catch(x){return []}};
  // a place's photos are Scouting's: its breaker box pictures fill their own row. NYU's Folder 3 guide asks for 3 to 5 of each location
  const PHN=3;const panelPh=n=>{try{return GroveScout.panelPh(n)}catch(x){return []}};
  const locPh=n=>{const P=new Set(panelPh(n));return scoutPh(n).filter(id=>!P.has(id))};
  const locPhOk=n=>locPh(n).length>=PHN||!!upOwn({id:'F3|ph|'+n})||+(((PB().it||{})['F3|ph|'+n]||{}).s)>0;
  // CR54: who is with a child on set. A parent or legal guardian ('p'), two people named there ('2'), or neither
  const PARENT=/\b(mother|father|mom|mum|dad|parents?|(legal )?guardian|stepmother|stepfather)\b/i;
  function kidWith(p){const t=String((p&&p.onset)||'').trim();if(!t)return '';let g='';try{g=String((GrovePeople.contact(p.id)||{}).gName||'').trim().toLowerCase()}catch(x){}
    if(PARENT.test(t)||g&&t.toLowerCase().includes(g))return 'p';return t.split(/\s*(?:,|;|&|\+|\/|\band\b)\s*/i).filter(Boolean).length>1?'2':''}
  const twoDone=()=>{const x=(PB().it||{})['F5|two'];return !!x&&+x.s===3};
  const relRows=()=>{try{return K().relRows().filter(r=>r.g!=='Locations'&&K().inBook(r))}catch(x){return []}};
  // CR17: which of NYU's forms a tag goes on. A full-face prosthetic, contacts, or anything near airways or eyes goes on the Stunts form
  // (NYU's chart says so). An SFX Makeup form already started for one stays listed, so nothing typed on it is lost
  const formCat=x=>x.cat==='sfxmu'&&x.sub==='c'?'stunts':x.cat;
  const sfxHeld=()=>{const h=H();if(!h)return false;const a=h.get('nyf~ssf:sfxmu');if(a&&a.d&&(Object.keys(a.d.a||{}).length||(a.d.add||[]).length||Object.keys(a.d.inc||{}).length))return true;const it=PB().it||{};return Object.keys(it).some(k=>/^F2\|(ssf|x|o|ad)\|sfxmu/.test(k)&&+((it[k]||{}).s)>0)||h.all('pbx').some(r=>/^pbx~F2_(ssf|x|o|ad)_sfxmu/.test(r.id))};
  const catsOf=x=>{const c=formCat(x);return c!==x.cat&&sfxHeld()?[c,x.cat]:[c]};
  const kinds=()=>{const m=new Map();for(const sc of Object.keys(S)){if(S[sc].cut)continue;for(const x of SP().items(sc))for(const c of catsOf(x)){const o=m.get(c)||{lv:0,scs:[],subs:new Set()};o.lv=Math.max(o.lv,x.lv);o.subs.add(c===x.cat?x.sub:x.cat+'.'+x.sub);if(!o.scs.includes(sc))o.scs.push(sc);m.set(c,o)}}return m};
  const SUBN={fire:'Fire',tools:'Hazardous Tools',water:'Water',heights:'Roofs / Heights',vehicles:'Picture Vehicles',animals:'Animals',weapons:'Weapons / Uniforms',stunts:'Stunts',intimacy:'Nudity / Simulated Sex',sfxmu:'SFX Makeup',subst:'Simulated Substances',intl:'International',air:'Aircraft',drones:'Drones',rail:'Railroad',haz:'Hazardous Locations',build:'Construction',equip:'Specialty Equipment',misc:'Other'};
  // the Book's folder for a type of special scene: the one name every screen and file uses
  const folder=(c,sub)=>{const k=formCat({cat:c,sub});return SUBN[k]||SP().catS(k)};
  // what NYU's form asks for beside the form itself
  // NYU's required supporting documents, form by form (box 5; Weapons box 6), read from NYU's Word files Dec 14
  const SUPPORT={"air": ["Location Photos", "Flight Maps, Flight Plans and Overhead Diagrams", "Property Permissions and Location Agreements", "Aircraft or Drone Photos and Specifications", "Operator Credentials (Pilot License or FAA Part 107)", "Operator Experience Confirmations", "Operator Résumé, CV or Reel", "COI With $2,000,000 General Liability"], "build": ["Design Plans, Overhead Diagrams or Construction Drawings", "Location Photos", "Photos or Specifications of Materials and Rigging", "Written Location Approval for Construction and Filming", "Participant Acknowledgments"], "heights": ["Location Photos", "Written Location Permission", "Photos of Barriers, Fencing, Parapets and Signage", "Overhead Diagrams for Each Setup"], "haz": ["Location Photos", "Written Safety Confirmation From the Location Owner", "Overhead Diagrams for Each Setup"], "intl": ["Itinerary or Travel Schedule", "Location Information and Permissions", "Equipment and Prop Transportation Plan", "List of Travelers and Local Hires", "Visa or Permit Information", "Proof of GeoBlue Health Insurance"], "misc": ["Documents, Photos, Diagrams, Permits or Correspondence for the Proposal"], "vehicles": ["Driver’s Licenses", "Driver Experience and Comfort-Level Confirmations", "Vehicle Photos (Including License Plate)", "Vehicle Make and Model", "Vehicle Owner Information", "Auto Insurance Documentation", "Location Photos", "Written Location Permission", "Overhead Diagrams", "Maps of Vehicle Paths, Crew Positions, Road Closures and Maximum Speeds"], "weapons": ["Entire Script or Treatment", "Photos of Each Simulated Weapon or Uniform", "Two Photos of Each Filming Location", "Quote and Affidavit From the Rental House", "Approval From the Department Safety Coordinator"], "animals": ["Location Photos", "Written Location Permission", "Overhead Diagrams for Each Setup", "Recent Photographs of the Animal(s)", "Veterinary and Vaccination Records", "Written Confirmation From the Owner or Handler"], "subst": ["Product Information", "Cast and Crew Confirmations"], "sfxmu": ["Product Information", "Cast and Crew Confirmations"], "rail": ["Overhead Diagrams With Distances From the Tracks", "Written Permissions From Cast and Crew", "Operational Agreements or Permits", "Location Photos From Multiple Angles", "Photos of All Posted Signage", "Script Pages"], "fire": ["Location Photos", "Overhead Diagrams for Each Setup", "Photos of All Fire, Flame, Ignition or Pyrotechnic Materials", "Fire Extinguisher Photos (Type and Expiration Date)"], "water": ["Location Photos", "Written Approval From the Location Owner", "Overhead Diagrams for Each Setup", "Photos and Specifications of Equipment Protection"], "tools": ["Product Photos of the Exact Tool(s)", "Overhead Diagrams for Each Setup"], "stunts": ["Location Photos", "Written Clearance From the Location Owner", "Overhead Diagrams for Each Setup"], "drones": ["Location Photos", "Flight Maps, Flight Plans and Overhead Diagrams", "Property Permissions and Location Agreements", "Aircraft or Drone Photos and Specifications", "Operator Credentials (Pilot License or FAA Part 107)", "Operator Experience Confirmations", "Operator Résumé, CV or Reel", "COI With $2,000,000 General Liability"], "equip": ["Documents, Photos, Diagrams, Permits or Correspondence for the Proposal"]};
  // NYU's "if applicable" documents: an item only once she ticks it on for that form (ssb.opt {cat:[name]})
  const OPT={"air": ["Permits and Airspace Approvals", "Aircraft Rental Agreements", "Vendor Contracts", "Payroll Documentation", "Aircraft Hull Value and Insurance Documentation"], "build": ["Construction Personnel Résumés or CVs", "Professional Consultation or Guidance", "Payroll Documentation", "Contracts or Agreements", "Insurance Documentation", "Engineering Specifications"], "heights": ["Storyboards", "Shot Lists", "Location Floorplans, Blueprints or Architectural Drawings"], "haz": ["Inspection Reports", "Safety Assessments", "Site Maps, Floor Plans or Blueprints", "Weather Plans", "Expert Recommendations or Correspondence"], "intl": ["Local Production Company Information", "Vendor Agreements (With English Translations)", "Insurance Documentation", "Safety and Emergency Plans", "Risk Assessments"], "misc": ["Link to Location Photos", "Overhead Diagrams or Maps", "Storyboards or Shot Lists", "Product Specifications or Photos", "Contracts, Agreements or Permits", "Insurance Documentation", "Professional Credentials, Résumés or Certifications", "Written Participant Confirmations", "Vendor Correspondence", "Expert Recommendations or Guidance", "Payroll Documentation"], "vehicles": ["Road Closure or Traffic Control Support From Local Authorities", "External Mount or Rigging Specifications", "Rigging Crew Qualifications", "Stunt Driver Résumé or CV", "Storyboards", "Additional Overhead Diagrams"], "weapons": ["Police or Local Authority Correspondence", "Uniform Permissions or Approvals", "Specialist Guidance or Recommendations"], "animals": ["Handler Résumé, CV or Credentials", "Animal Licenses, Certifications or Insurance", "Expert Recommendations or Correspondence", "Payroll Documentation", "Cast and Crew Acknowledgments (Allergies, Experience, Comfort)"], "rail": ["Railroad Personnel Contact Information", "Expert Recommendations or Guidance"], "fire": ["Burn Permits, Fuel Permits", "Fire Department Correspondence", "Fire Department Supervision Confirmation", "Pyrotechnics Specialist Résumé or CV", "Written Specialist Confirmation", "Product Information Sheets", "Vendor Information", "Payroll or Union Documentation"], "water": ["Swimming Confirmations", "Lifeguard Certifications (CPR and Lifeguarding)", "Lifeguard Attendance Confirmations", "Payroll Documentation for Paid Lifeguards", "Vessel Registration and Insurance", "Operator Licenses", "Rental Agreements and Contract Review Documentation", "Vessel Inspection Photos", "Product Information for Underwater Housings", "Résumé or CV for Underwater Equipment Crew", "Written Confirmation of Experience and Comfort"], "tools": ["Written Location Permission", "Product Specifications or Manufacturer Information", "Operator Certifications, Licenses or Proof of Training", "PPE Specifications or Product Links", "Rental Agreements or Vendor Correspondence", "Product Manuals or Safety Documentation", "Written Participant Acknowledgments", "Payroll Documentation for Hired Specialists"], "stunts": ["Professional Credentials or Certifications", "Written Coordinator Confirmation", "Police or Security Confirmations", "Payroll Documentation", "Storyboards and Shot Lists"], "drones": ["Permits and Airspace Approvals", "Aircraft Rental Agreements", "Vendor Contracts", "Payroll Documentation", "Aircraft Hull Value and Insurance Documentation"], "equip": ["Link to Location Photos", "Overhead Diagrams or Maps", "Storyboards or Shot Lists", "Product Specifications or Photos", "Contracts, Agreements or Permits", "Insurance Documentation", "Professional Credentials, Résumés or Certifications", "Written Participant Confirmations", "Vendor Correspondence", "Expert Recommendations or Guidance", "Payroll Documentation"]};
  /* CR40: the script The Grove holds, checked for what NYU asks: every scene numbered and with its pages, a revision date for the cover.
     scriptFp = a sum of its words and numbers, kept with an upload so it can say when the script has moved on since */
  const scKeysOn=()=>Object.keys(S).filter(k=>!S[k].cut);
  const scTxt=k=>((typeof SCRIPTS!=='undefined'&&SCRIPTS[k])||{}).text||'';
  // a heading typed by hand prints on the script, so it counts as a revision of it: when it was typed, 0 when it prints as written
  const hdAt=k=>{try{return GroveLined.headAt(k)}catch(x){return 0}};
  function scriptFp(raw){let h=5381;for(const k of scKeysOn().sort()){const t=k+'\u0001'+scTxt(k)+(!raw&&hdAt(k)?'\u0002'+GroveLined.headText(k):'');for(let i=0;i<t.length;i++)h=((h<<5)+h^t.charCodeAt(i))|0}return h}
  function scriptDate(){const at=Math.max(0,...scKeysOn().map(k=>Math.max(+(((typeof SCRIPTS!=='undefined'&&SCRIPTS[k])||{}).ch||{}).at||0,hdAt(k))))||+((PROD&&PROD.sd)||{}).at||0;return at?I(new Date(at)):''}
  function scriptInfo(){const K1=scKeysOn(),no=K1.filter(k=>!scTxt(k).trim());if(!K1.length||no.length===K1.length)return {full:false,sub:'Scene Numbers · Last Revision Date on the Cover'};
    const d=scriptDate();if(no.length)return {full:false,sub:`No Script Pages: Sc ${no.slice(0,8).join(', ')}${no.length>8?` and ${no.length-8} More`:''}`};return {full:!!d,sub:[`${new Set(K1.map(k=>typeof scBase==='function'?scBase(k):k)).size} Scenes Numbered`,d?'Last Revised '+fmt(d):'No Revision Date'].join(' · ')}}
  function scriptOld(u){const chg=scKeysOn().some(k=>+(((typeof SCRIPTS!=='undefined'&&SCRIPTS[k])||{}).ch||{}).at>(+u.at||0));const hd=scKeysOn().some(k=>hdAt(k)>(+u.at||0));
    // an upload kept before headings counted (no hv) is older only when its words changed, or a heading was typed after it
    const old=u.sfp==null?chg||hd:u.hv?u.sfp!==scriptFp():u.sfp!==scriptFp(1)||hd;return (old?'Older Than the Current Draft · ':'')+(u.at?'Uploaded '+fmt(I(new Date(+u.at))):'')}
  // CR53: the signed-off memo a closed set day's call sheet carries (null: not in the Book yet)
  const memo=()=>upOwn({id:'F5|csm'});
  // ---------- every item whose trigger is true, in NYU's folder order
  function items(){if(!isNYU()||!SP())return [];const out=[];const B=PB();const pl=SP().prodLevel();const P=ppl();
    const R=(f,id,n,o)=>out.push(Object.assign({f,id:f+'|'+id,n,k:'up'},o||{}));
    // 1 · Production Info
    // CR40, her answer (Dec 27): The Grove makes it from the script it holds; an uploaded PDF takes its place
    {const X=scriptInfo();R('F1','script','Final Script',{k:'dl',dl:'script',full:X.full,sub:X.sub,old:['F1|Final script with scene numbers']})}
    R('F1','spa','Student Project Agreement',{k:'fill',form:'spa',sign:1,old:['F1|Student Project Agreement (signed PDF)']});
    R('F1','csi','CSI Policy',{sub:'Additional Film Equipment Endorsement',old:['F1|CSI policy (with $25k equipment endorsement)']});
    R('F1','irm','I&RM Project Information Form',{k:'tick'});
    if(pl===3)R('F1','irm3','IRM Registration · Level 3',{k:'tick',due:rmDue()});
    R('F1','sched','Production Schedule',{k:'dl',dl:'sched',full:!!day1(),old:['F1|Production schedule']});
    R('F1','budget','Production Budget',{k:'dl',dl:'budget',full:bbHas(),old:['F1|Production budget']});
    // 2 · Safety Plan and special scenes
    R('F2','sp','Safety Plan',{k:'fill',form:'sp',sign:1,old:['F2|Safety Plan (completed, signed)']});
    for(const [c,o] of kinds()){const g=SUBN[c]||SP().catS(c);const base={grp:g,glv:o.lv,gsc:o.scs,gcat:c};const d=c==='intl'?addD(day1(),-42):o.lv===3?rmDue():'';
      R('F2','ssf|'+c,'Special Scene Form',Object.assign({k:'fill',form:'ssf:'+c,sign:c==='intimacy'?1:0,due:d,old:['F2|Special Scene Form · '+g]},base));
      // CR45 and CR24: the photos are Folder 3's (Scouting): one upload fills both
      for(const t of SUPPORT[c]||[]){const LN=t==='Location Photos'?[...new Set(o.scs.map(k=>S[k].loc).filter(n=>n&&(LOCS[n]||{}).stage==='Locked'))]:[];
        R('F2','x|'+c+'|'+t,t,LN.length?Object.assign({ph:[...new Set(LN.flatMap(locPh))],phOk:LN.every(locPhOk),phL:LN},base):base)}
      for(const t of OPT[c]||[])if(((B.opt||{})[c]||[]).includes(t))R('F2','o|'+c+'|'+t,t,base);
      try{for(const t of NF().adds('ssf:'+c))R('F2','ad|'+c+'|'+t,'Addendum for the Underwriter · '+t,base)}catch(x){}}
    for(const x of B.rf||[])if(x.row)try{if(SP().rfDates(x).length)R('F2','rf|'+x.id,`${x.w}${x.r?' · '+x.r:''}`,{grp:'Reviews & Filings',old:['rf|'+x.id]})}catch(z){}
    // 3 · Locations, one group per locked location
    locked().forEach((n,i)=>{const L=LOCS[n]||{};const scs=locScs(n);const pm=permOf(n,B);const g=`Location ${i+1} · ${n}`;const base={grp:g,gsc:scs,loc:n,gperm:pm};
      const coi=((B.coi||{})[n]!=null?!!B.coi[n]:hasCert(n))&&pm!==PERM[3]&&pm!==PERM[4];
      R('F3','ph|'+n,'Location Photos · Scout and Wrap',Object.assign({ph:locPh(n),phOk:locPh(n).length>=PHN},base));
      if(pm===PERM[0]){R('F3','la|'+n,'NYU Location Agreement',Object.assign({k:'fill',form:'la:'+n,sign:1,old:['F3|Signed NYU Location Agreement · '+n]},base));
        R('F3','cr|'+n,'Location Condition Report',Object.assign({k:'fill',form:'cr:'+n,old:['F3|Condition Report · '+n]},base))}
      if(pm===PERM[1]){R('F3','tpb|'+n,'Third-Party Agreement · Blank Copy to Contract Review',Object.assign({due:dueN(10)},base));R('F3','tps|'+n,'Third-Party Agreement · Signed',Object.assign({sign:1},base));
        R('F3','cr|'+n,'Location Condition Report',Object.assign({k:'fill',form:'cr:'+n,old:['F3|Condition Report · '+n]},base))}
      if(pm===PERM[2])R('F3','pm|'+n,'Permit',Object.assign({old:['F3|Permit, or NYC Limited Size & Scope · '+n]},base));
      if(pm===PERM[3])R('F3','wp|'+n,'Written Permission From NYU',base);
      if(L.pwr&&scs.some(k=>/INT/.test(S[k].ie||''))){R('F3','bx|'+n,'Breaker Panel Photo',Object.assign({ph:panelPh(n),phOk:panelPh(n).length>0,phD:'Breaker Panel'},base));R('F3','bp|'+n,'Breaker Panel Permission',base)}
      if(coi)R('F3','mloc|'+n,'Marsh COI Request',Object.assign({k:'fill',form:'mloc:'+n,due:dueN(5),old:['F3|Marsh Location Request · '+n]},base));
      if(!out.some(x=>x.grp===g))out.push({f:'F3',id:'F3|none|'+n,grp:g,gsc:scs,loc:n,gperm:pm,k:'none'})});
    // 4 · Rentals
    if(schoolGear()&&!noPicksheet())R('F4','pick','NYU Picksheet',{due:dueN(3),old:['F4|NYU equipment checkout form(s)']});
    lenders().forEach(n=>R('F4','era|'+n,'NYU Equipment Rental Agreement',{grp:'Borrowed · '+n,sign:1}));
    vendors().forEach((v,i)=>{const g=`Vendor ${i+1} · ${v.n}`;const coi=(B.vcoi||{})[v.n]!=null?!!B.vcoi[v.n]:true;const base={grp:g,ven:v.n,gcoi:coi,gvag:!!(B.vag||{})[v.n]};
      if(v.eq)R('F4','qt|'+v.n,'Rental Quote',Object.assign({sub:'In the Director’s Name · Replacement Values',old:['F4|Rental quote (director’s name, dates, replacement values) · '+v.n]},base));
      if(v.prop&&!v.eq){R('F4','od|'+v.n,'Owner Documents and Replacement Value',base);R('F4','pp|'+v.n,'Prop Photos',base)}
      // CR46: the vendor's own agreement goes to Contract Review before anyone signs it (Folder 4 guide)
      if((B.vag||{})[v.n]){R('F4','vab|'+v.n,'Vendor Agreement · Blank Copy to Contract Review',Object.assign({due:dueN(10)},base));R('F4','vas|'+v.n,'Vendor Agreement · Signed',Object.assign({sign:1},base))}
      if(coi)R('F4','mven|'+v.n,'Marsh COI Request',Object.assign({k:'fill',form:'mven:'+v.n,due:dueN(5),old:['F4|Marsh COI Request · '+v.n]},base));
      if(coi&&v.eq)R('F4','csi|'+v.n,'CSI COI Request',Object.assign({k:'fill',form:'csi:'+v.n,due:dueN(5),old:['F4|CSI COI Request · '+v.n]},base))});
    // 5 · Personnel
    R('F5','list','Crew and Cast List',{k:'dl',dl:'list',full:P.length>0});
    const RR=relRows();const grpRel=(id,n,L)=>{if(L.length)R('F5',id,n,{k:'rel',rel:L,sign:1})};
    grpRel('rel','NYU Media Release',RR.filter(r=>r.dk==='release'));grpRel('relm','Minors Media Release',RR.filter(r=>r.dk==='minor'));grpRel('dm','NYU Crew Deal Memos',RR.filter(r=>r.dk==='deal'));
    if(P.some(p=>p.kind==='cast'&&/SAG-AFTRA Member/.test(p.union||''))){R('F5','saga','SAG-AFTRA Production Account',{k:'tick',due:day1()?addD(day1(),-30):''});R('F5','sag','SAG-AFTRA Student Film Agreement and Confirmation Email',{old:['F5|SAG-AFTRA Student Film Agreement + confirmation email']})}
    // a child's role nobody is cast in yet counts too, under the character's name
    const none=[];try{const has=new Set(P.map(p=>p.id));Object.keys(CAST).forEach(k=>{const p=GrovePeople.castPP(k);if(p.minor&&!has.has(p.id))none.push(p)});GrovePeople.dpRoles().forEach(r=>{const p=GrovePeople.dpPP(r);if(p.minor&&!has.has(p.id))none.push(p)})}catch(x){}
    const minors=P.concat(none).filter(p=>p.minor&&(p.kind==='cast'||p.kind==='dp'||p.kind==='bg')).concat(RR.filter(r=>r.minor&&r.bg&&r.id).map(r=>({id:r.id,name:r.n,bgr:1})));
    for(const p of minors){let nm=p.name||'';if(!p.bgr)try{nm=GrovePeople.nameOf(p)||nm}catch(x){}if(!nm)nm=p.kind==='cast'?(CAST[p.ck]||{}).ch||'':p.role||'';const g='Minor · '+(nm||'Performer');
      // P39 (Dec 21): NYU's rule: under 16 → Parent Presence Confirmation; 16–17 on set alone → Risk and Waiver; 16–17 with an adult → nothing.
      // Age = the age typed, else worked out from the date of birth on the first shoot day; with neither, the Book asks for it.
      let a=parseInt(p.age,10);if(!(a>=0)&&!p.bgr){try{const dob=String((GrovePeople.contact(p.id)||{}).dob||'');const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(dob);const f=(window.GroveDates&&GroveDates.first&&GroveDates.first())||new Date().toISOString().slice(0,10);
        if(m){const [fy,fm,fd]=f.split('-').map(Number);a=fy-+m[1]-((fm<+m[2]||(fm===+m[2]&&fd<+m[3]))?1:0)}}catch(x){}}
      const alone=!String(p.onset||'').trim();
      if(!(a>=0))R('F5','ag|'+p.id,'Age or Date of Birth (in People)',{grp:g});
      else if(a<16)R('F5','pc|'+p.id,'Parent Presence Confirmation',{grp:g});
      else if(alone)R('F5','rw|'+p.id,'NYU Acknowledgment of Risk and Release and Waiver of Liability',{grp:g,sign:1});
      R('F5','wk|'+p.id,'Work Permit',{grp:g})}
    // NYU (Folder 5 guide): two adults, unless the child's parent or legal guardian is with them
    if(minors.some(p=>kidWith(p)!=='p'))R('F5','two','Two Adults With a Child at All Times',{k:'tick'});
    const K0=kinds();const st=K0.get('stunts');
    if(st&&(st.subs.has('b')||st.subs.has('c'))){R('F5','cv','Stunt Coordinator CV',{grp:'Stunts'});
      if(st.scs.some(sc=>(S[sc].cast||[]).some(ck=>P.some(p=>p.kind==='cast'&&String(p.ck)===String(ck)&&/SAG-AFTRA Member/.test(p.union||'')))))R('F5','sw','SAG-AFTRA Stunt Waiver',{grp:'Stunts'})}
    if(K0.has('intimacy')){R('F5','ia','Intimacy Advisor Consultation',{k:'tick',grp:'Nudity / Simulated Sex',due:addD(advDue(),-7)});// her answer (Dec 27): a week before the advisor's date. CR52: the rider is due 48 hours before the first day one of its scenes shoots
      const d1=Object.keys(typeof BOARD!=='undefined'?BOARD:{}).filter(d=>(dayBoard()[d]||[]).some(r=>r.t==='STRIP'&&K0.get('intimacy').scs.includes(String(r.sc)))).map(isoOf).filter(Boolean).sort()[0];
      R('F5','nr','Nudity and Simulated Sex Rider',{grp:'Nudity / Simulated Sex',sign:1,due:d1?addD(d1,-2):''});R('F5','csm','Closed Set Memo',{grp:'Nudity / Simulated Sex'})}
    {const pc=((H()&&H().get('payco')||{}).d||{}).n||'';if(paid()||pc)R('F5','pay','Payroll Set-Up With an Approved Payroll Company',{k:'tick',...(pc?{sub:pc}:{})})}
    return out}

  // ---------- status: 0 To Do · 1 Filled · 2 Signed · 3 Submitted
  const stepsOf=it=>it.k==='tick'?[0,3]:it.sign?[0,1,2,3]:[0,1,3];
  function auto(it){if(it.k==='rel'){const L=it.rel||[];const s=r=>{if(r.cov)return 3;try{return K().rst(r)}catch(x){return 1}};const act=L.filter(r=>!r.nn&&!r.gone);if(act.length&&act.every(r=>s(r)>=3))return 2;if(act.length&&act.every(r=>s(r)>=2))return 1;return 0}
    if(upOf(it))return it.sign?2:1;if(it.phOk)return 1;if(it.full)return 1;
    if(pmOf(it).length)return pmOf(it).every(p=>p.st===3)?1:0;
    // the Director's stored signature fills the agreement; it reads Signed once the owner's signed copy is in, or once it is marked
    if(it.form&&NF())try{const d=NF().state(it.form);if(d.signed&&it.sign&&!laLoc(it))return 2;if(d.filled)return 1}catch(x){}
    return 0}
  // who a group's status counts: everyone in it who still signs
  const mem=it=>(it.rel||[]).filter(r=>!r.nn&&!r.gone).map(r=>r.id||r.n||'').sort();
  // Marsh and CSI requests: Insurance holds the status (asked for, received, sent to the vendor)
  const cerKey=it=>/^F[34]\|(mloc|mven|csi)\|(.+)$/.exec(it.id||'');
  const cerOf=it=>{const m=cerKey(it);if(!m||!window.GroveClear||!GroveClear.coiFor)return null;try{return GroveClear.coiFor(m[2],m[1]==='csi')}catch(e){return null}};
  const hasCert=n=>{try{return GroveClear.coiHas(n)}catch(e){return false}};
  // what Insurance lists for the Book: one certificate for each Marsh and CSI request
  const coiNeeds=()=>{const B=PB();return items().map(it=>{const m=cerKey(it);if(!m)return null;const x=(B.it||{})[it.id];return {n:m[2],csi:m[1]==='csi',loc:m[1]==='mloc',due:it.due||'',sent:!!x&&+x.s===3}}).filter(Boolean)};
  // a location agreement has one status with Clearances and Locations (LOCS.rel): Sent there is at least Filled here, Signed is Signed
  const relOf=n=>((typeof LOCS!=='undefined'&&LOCS[n])||{}).rel||'';
  const laItem=n=>({id:'F3|la|'+n,f:'F3',k:'fill',form:'la:'+n,sign:1,loc:n,old:['F3|Signed NYU Location Agreement · '+n]});
  const laOn=n=>isNYU()&&permOf(n)===PERM[0];
  // what the Book itself knows of it: marked Signed or Submitted, or a signed copy uploaded here
  function laSt(n){if(!laOn(n))return 0;const it=laItem(n),B=PB();let x=(B.it||{})[it.id];if(!x)for(const k of it.old){const r=(B.rows||{})[k];if(r&&r.s!=null&&r.s!=='fix')x={s:+r.s>=2?3:+r.s===1?1:0}}
    const u=upOwn(it);if(x&&x.s!=null&&+x.s<2)return u&&(+u.at||0)>(+x.at||0)?2:0;return x&&+x.s>=2?+x.s:u?2:0}
  // Clearances or Locations set it back: the Book follows
  function laSet(n,st){if(+st>=3||laSt(n)<2)return;const o=PB();o.it=Object.assign({},o.it,{['F3|la|'+n]:{s:+st===2?1:0,at:Date.now()}});putPB(o)}
  // the Book set it: Locations and Clearances follow
  function laOut(it,s){const n=laLoc(it);if(!n)return;const h=H();const r=(h&&h.get('clr~'+relKey(n))||{}).d||{};const want=s>=2?'Signed':s===1&&relOf(n)&&r.on?'Sent':'';if(relOf(n)===want)return;try{GrovePeople.locSet(n,'rel',want)}catch(x){}
    const t=today(),d=Object.assign({kind:'loc',at:Date.now()},r,{st:s>=2?3:want?2:1});if(s>=2){if(!d.so)d.so=t}else delete d.so;h.put('clr~'+relKey(n),{t:'clr',ar:'clear',w:['clear'],d})}
  function stOf(it,B){const st=stOf0(it,B);const n=laLoc(it);if(n){const v=relOf(n);if(v==='Signed'&&st.s<2)return Object.assign(st,{s:2});if(v==='Sent'&&st.s<1)return Object.assign(st,{s:1})}return st}
  function stOf0(it,B){B=B||PB();{const k=kidOf(it);if(k)return {s:k.st===3?3:k.st===2?1:0,d:k.on}}let x=(B.it||{})[it.id];const ce=cerOf(it);if(ce&&!ce.bk){if(ce.st>1)return {s:3,d:(x&&x.d)||''};if(x&&+x.s===3)x={s:1}}
    if(!x)for(const k of it.old||[]){const r=(B.rows||{})[k];if(r&&r.s!=null&&r.s!=='fix'){x=+r.s>=2?{s:3,d:(r.d||{}).pa||''}:+r.s===1?{s:1}:null;break}}
    // rec 92: a group status set by hand holds until someone new joins the group; a signed copy uploaded after a hand-set Filled is Signed
    const hand=!!(x&&x.s!=null)&&!(it.k==='rel'&&Array.isArray(x.m)&&mem(it).some(i=>!x.m.includes(i)));
    let s=hand?+x.s:auto(it);const S0=stepsOf(it);if(hand&&s<2&&it.sign&&it.k!=='rel'){const u=upOf(it);if(u&&(+u.at||0)>(+x.at||0))s=2}if(!S0.includes(s))s=S0.filter(v=>v<=s).pop()||0;return {s,d:(hand&&x.d)||'',hand:hand&&it.k==='rel'}}
  // Submitted comes after Signed on an item that is signed
  const canStep=(it,st,v)=>!(v===3&&stepsOf(it).includes(2)&&st.s<2);
  const lateOf=(it,st)=>!!(it.due&&it.due<today()&&st.s<3);
  // ---------- folders
  function folders(L,B){L=L||items();B=B||PB();return FOLD.map(([f,n,dir])=>{const X=L.filter(x=>x.f===f&&x.k!=='none');const sub=X.filter(x=>stOf(x,B).s===3).length;const adv=!!(B.adv||{})[f];
      return {f,n,dir,items:L.filter(x=>x.f===f),tot:X.length,sub,adv,done:sub===X.length&&adv,due:advDue()}})}
  // every open deadline: the folder's advisor date and each item's own
  function deadlines(L,B){L=L||items();B=B||PB();const out=[];for(const F of folders(L,B))if(!F.done&&F.due)out.push({id:'adv|'+F.f,f:F.f,n:`${F.n} · Share With Your Advisor`,due:F.due});
    for(const it of L)if(it.due&&stOf(it,B).s<3)out.push({id:it.id,f:it.f,n:it.n+(it.grp?' · '+it.grp.replace(/^(Location|Vendor) \d+ · /,''):''),due:it.due});
    return out.sort((a,b)=>a.due.localeCompare(b.due))}

  // ---------- page
  const css=`
.nav.pbk-nav{color:#4b2a7a}.nav.pbk-nav.on{background:#efe8f7;border-left-color:#5b3a8c}.nav.pbk-nav .pbk-tag{margin-left:8px}
.pbk-tag{display:inline-block;font:900 9.5px Lato,sans-serif;letter-spacing:.6px;background:#111;color:#fff;padding:1px 5px;vertical-align:middle}.nav.pbk-nav .pbk-tag{background:#5b3a8c}
.pbk-strip{display:grid;grid-template-columns:auto repeat(5,minmax(0,1fr)) auto;border:1.5px solid #111;background:#fff;margin:0 0 16px}
.pbk-strip>*{padding:10px 14px;border-right:1.5px solid #111;display:flex;flex-direction:column;justify-content:center;gap:3px;min-width:0;text-align:left;font:inherit;color:#111;background:#fff}
.pbk-strip>*:last-child{border-right:0}.pbk-strip .k{font:900 10px Lato,sans-serif;text-transform:capitalize}
.pbk-strip .v{font:700 14.5px Lato,sans-serif}.pbk-strip .lv{font:600 24px 'EB Garamond',serif;background:rgba(179,38,30,.10);color:#7a1712}.pbk-strip .lv .k{color:#7a1712}.pbk-strip .lv.l2{background:rgba(179,38,30,.30)}.pbk-strip .lv.l3{background:#b3261e;color:#fff}.pbk-strip .lv.l3 .k{color:#fff}
.pbk-strip .lv .pip{display:flex;gap:4px;margin-top:3px}.pbk-strip .lv .pip i{width:22px;height:6px;border:1.5px solid currentColor;box-sizing:border-box}.pbk-strip .lv .pip i.on{background:currentColor}
.pbk-strip button.sg{cursor:pointer;border-top:0;border-bottom:0;border-left:0}.pbk-strip button.sg .bar{height:6px;background:#eee6da;position:relative}.pbk-strip button.sg .bar i{position:absolute;left:0;top:0;bottom:0;background:#111}
.pbk-strip button.sg.done{background:#d3ecd2;color:#12501a}.pbk-strip .amb{color:#8a5a00}
.pbk-f{border:1.5px solid #111;background:#fff;margin:0 0 12px}.pbk-f>summary{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:11px 16px;margin:0;cursor:pointer;list-style:none}.pbk-f{padding:0;overflow:hidden}
.pbk-f>summary::-webkit-details-marker{display:none}.pbk-f>summary .car{display:inline-block;transition:transform .12s}.pbk-f[open]>summary .car{transform:rotate(90deg)}
.pbk-f>summary b{font:600 21px 'EB Garamond',serif;color:#111}.pbk-f>summary .cnt{font:700 12.5px Lato,sans-serif}.pbk-f>summary .r{margin-left:auto;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.pbk-f.done{border-color:#12501a}.pbk-f.done>summary{background:#d3ecd2;color:#12501a}.pbk-f.done>summary b{color:#12501a}.pbk-f.done>summary label{color:#12501a}
.pbk-adv{display:grid;grid-template-columns:repeat(2,minmax(0,320px));gap:12px;margin:0 0 14px}.pbk-adv label{display:flex;flex-direction:column;gap:3px;font:700 12px Lato,sans-serif;color:#111}.pbk-adv input{font:400 13.5px Lato,sans-serif;border:1.5px solid #c9c0b0;background:#fff;color:#111;padding:6px 8px;width:100%;box-sizing:border-box}@media(max-width:820px){.pbk-adv{grid-template-columns:1fr}}
.pbk-ck{font:900 16px Lato,sans-serif}
.pbk-f label.adv{display:flex;gap:6px;align-items:center;font:700 12.5px Lato,sans-serif;color:#111;cursor:pointer}
.pbk-due{display:inline-block;font:900 10.5px Lato,sans-serif;border:1.5px solid #111;padding:1px 6px;color:#111;white-space:nowrap}.pbk-due.late{border-color:#8a5a00;background:#fff1d6;color:#8a5a00}

.pbk-g{padding:12px 16px 4px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font:italic 600 17px 'EB Garamond',serif;color:#bd5103;border-top:1.5px solid #111}
.pbk-g small{font:700 11.5px Lato,sans-serif;color:#111;font-style:normal}.pbk-g label{font:700 12px Lato,sans-serif;color:#111;font-style:normal;display:flex;gap:5px;align-items:center;margin-left:auto}
.pbk-i{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px 16px;align-items:center;padding:9px 16px;border-top:1px solid #e5dccd;font-size:13px;color:#111}
.pbk-i.late{box-shadow:inset 4px 0 #d18a00;background:#fffaf0}.pbk-i.hit{outline:2.5px solid #bd5103;outline-offset:-2.5px}
.pbk-i .n b{font-weight:700}.pbk-i .n .sub{display:block;font:700 11.5px Lato,sans-serif;margin-top:2px}.pbk-i .n .pbk-due{margin-left:8px}
.pbk-i .a{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end;min-width:150px}
.pbk-st{display:grid;grid-template-columns:330px 132px;gap:0 8px;align-items:center}.pbk-st .bs{display:flex;justify-content:flex-end}.pbk-st button{width:82px;border:1.5px solid #111;background:#fff;color:#111;font:900 11px Lato,sans-serif;padding:4px 2px;cursor:pointer;white-space:nowrap;margin-left:-1.5px;position:relative}.pbk-st button.on{z-index:1}
.pbk-st button.on.s0{background:#f8d9dc;color:#8a0010;border-color:#8a0010}.pbk-st button.on.s1,.pbk-st button.on.s2{background:#fbe7a1;color:#5a4200;border-color:#5a4200}.pbk-st button.on.s3{background:#d3ecd2;color:#12501a;border-color:#12501a}.pbk-st button:disabled{cursor:default}
.pbk-pm{text-transform:capitalize;border:1.5px solid #111;font:900 11px Lato,sans-serif;padding:4px 10px;color:#8a0010;background:#f8d9dc;border-color:#8a0010}.pbk-pm.s2{background:#fbe7a1;color:#5a4200;border-color:#5a4200}.pbk-pm.s3{background:#d3ecd2;color:#12501a;border-color:#12501a}
.pbk-st input[type=date]{grid-column:2;width:100%;box-sizing:border-box;font:700 11.5px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:2px 4px;color:#111;background:#fff}
.pbk-opt{border-top:1px solid #e5dccd}.pbk-opt>summary{display:flex;gap:10px;align-items:center;padding:8px 16px;cursor:pointer;list-style:none;font:900 11.5px Lato,sans-serif;text-transform:capitalize;color:#111}.pbk-opt>summary::-webkit-details-marker{display:none}.pbk-opt>summary .car{display:inline-block;transition:transform .12s}.pbk-opt[open]>summary .car{transform:rotate(90deg)}.pbk-opt .cnt{font:700 11.5px Lato,sans-serif;letter-spacing:0;text-transform:none}
.pbk-opt .ls{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:6px 18px;padding:2px 16px 12px 34px}.pbk-opt label{display:flex;gap:7px;align-items:flex-start;font:700 12.5px Lato,sans-serif;color:#111;cursor:pointer}
.pbk-b{border:1.5px solid #111;background:#fff;color:#111;font:900 12px Lato,sans-serif;padding:5px 11px;cursor:pointer}.pbk-b.p{background:#bd5103;border-color:#bd5103;color:#fff}
.pbk-file{display:inline-flex;gap:6px;align-items:center;font-size:12.5px}.pbk-file a{font-weight:700;color:#111;text-decoration:underline;cursor:pointer}.pbk-file button{background:none;border:0;color:#111;cursor:pointer;font-size:13px}
.pbk-rel{grid-column:1/-1;border:1.5px solid #111;margin-top:2px}.pbk-rel .cl-t tr.r{cursor:pointer}
.pbk-link{display:flex;gap:8px;align-items:center}.pbk-link input{width:260px;max-width:46vw;font:13px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:5px 7px;color:#111;background:#fff}
.pbk-ph{display:flex;gap:4px}.pbk-ph img{width:44px;height:34px;object-fit:cover;border:1px solid #111}
@media (max-width:820px){.pbk-strip{grid-template-columns:repeat(2,minmax(0,1fr))}.pbk-strip>*{border-bottom:1.5px solid #111}.pbk-strip .lv,.pbk-strip .nx{grid-column:1/-1}
  .pbk-i{grid-template-columns:minmax(0,1fr)}.pbk-i .a{justify-content:flex-start}.pbk-f>summary .r{margin-left:0;flex:1 1 100%}.pbk-g label{margin-left:0}.pbk-link input{width:100%;max-width:none}.pbk-link{flex:1 1 100%}.pbk-due{white-space:normal}.pbk-f>summary{padding:10px 12px}.pbk-i,.pbk-g{padding-left:12px;padding-right:12px}.pbk-st{grid-template-columns:minmax(0,1fr)}.pbk-st .bs{justify-content:flex-start;padding-left:1.5px}.pbk-st button{width:auto;flex:1 1 0;max-width:82px}.pbk-st input[type=date]{grid-column:1;margin:6px 0 0;width:auto;justify-self:start}}`;
  function ensure(){if(document.getElementById('pbkCss'))return;const s=document.createElement('style');s.id='pbkCss';s.textContent=css;document.head.appendChild(s)}
  let hit=null;
  const dueH=(d,late)=>d?`<span class="pbk-due${late?' late':''}">Due ${e(fmt(d))}${late?lateT(d):''}</span>`:'';
  function stH(it,st,ed){const S0=stepsOf(it);return `<div class="pbk-st" role="group" aria-label="Status, ${e(it.n)}"><div class="bs">${S0.map(v=>`<button type="button" class="${st.s===v?'on s'+v:''}" aria-pressed="${st.s===v}" ${ed&&canStep(it,st,v)?'':'disabled'} ${canStep(it,st,v)?'':'title="Signed Comes First"'} onclick="GrovePB.st(${q(it.id)},${v})">${ST[v]}</button>`).join('')}</div>${st.s===3?`<input type="date" aria-label="Submitted on, ${e(it.n)}" ${ed?'':'disabled'} value="${e(st.d||'')}" onchange="GrovePB.stD(${q(it.id)},this.value)">`:''}${st.hand?'<b style="font-size:11px">Set By Hand</b>':''}</div>`}
  function relH(it){const k=K();const W=[0,150,110,110,110],HD=['Name','As','Works','Status','Signed Copy'];const ed=canEd();
    const row=r=>`<tr class="${r.id?'r':''} ${k.rsel()===r.id&&r.id?'on':''}" ${r.id?`onclick="GroveClear.rpick('${e(r.id)}')"`:''}><td><b>${e(r.n||'Unnamed')}</b>${r.minor?'<span class="cl-chip">MINOR</span>':''}${r.gone?'<span class="cl-chip">No Longer In People</span>':''}</td><td>${e(r.as||'')}</td><td>${e(k.daysTxt(r.days||[]))}</td><td>${r.cov?'<span class="cl-sc s3">Notice posted</span>':k.sc(k.rst(r)||1)}</td><td>${k.fileBtn(r)||(r.id&&ed&&k.rst(r)<3?`<button class="cl-btn s" onclick="event.stopPropagation();GroveClear.upload('${e(r.id)}')">Upload</button>`:'')}</td></tr>`;
    return `<div class="pbk-rel">${k.tbl(W,HD,it.rel.map(row).join(''))}</div>`}
  function kidH(it,k,B){const up=upOf(it);return `<div class="pbk-i${hit===it.id?' hit':''}" data-it="${e(it.id)}"><div class="n"><b>${e(it.n)}</b></div><div class="pbk-st"><div class="bs"><span class="pbk-pm s${k.st}">${e(k.w)}</span></div>${k.on?`<b style="font-size:12px">${e(fmt(k.on))}</b>`:''}</div><div class="a">${up?`<span class="pbk-file">${up.link&&!up.u?`<a href="${e(up.link)}" target="_blank" rel="noopener">${e(up.n||'Kept elsewhere')}${window.GROVE_AR||''}</a>`:`<a onclick="GrovePB.view(${q(it.id)})">${e(up.n||'File')}</a>`}</span>`:''}<button class="pbk-b" onclick="GrovePB.permit(${q(k.id)})">Open Permit</button></div></div>`}
  function itemH(it,B,ed){if(it.k==='none')return '';{const k=kidOf(it);if(k)return kidH(it,k,B)}const st=stOf(it,B);const up=upOf(it);const late=lateOf(it,st);let a='';
    if(it.k==='fill'&&NF())a+=`<button class="pbk-b p" onclick="GroveNYUF.open(${q(it.form)})">Fill</button>`;
    if(it.k==='dl')a+=`<button class="pbk-b p" onclick="GrovePB.dl(${q(it.dl)})">Download PDF</button>`;
    if(it.ph&&it.ph.length)a+=`<span class="pbk-ph">${it.ph.slice(0,4).map(id=>`<img data-img="${e(id)}" alt="">`).join('')}</span>`;
    if(up)a+=`<span class="pbk-file">${up.link&&!up.u?`<a href="${e(up.link)}" target="_blank" rel="noopener">${e(up.n||'Kept elsewhere')}${window.GROVE_AR||''}</a>`:`<a onclick="GrovePB.view(${q(it.id)})">${e(up.n||'File')}</a>`}${ed&&!up.pm?`<button aria-label="Remove file, ${e(it.n)}" onclick="GrovePB.unup(${q(it.id)},this)">✕</button>`:''}</span>`;
    else if(it.k!=='tick'&&it.k!=='rel'&&ed)a+=`<button class="pbk-b" onclick="GrovePB.up(${q(it.id)})">Upload</button><button class="pbk-b" onclick="GrovePB.linkUp(${q(it.id)})">Link</button>`;
    return `<div class="pbk-i${late?' late':''}${hit===it.id?' hit':''}" data-it="${e(it.id)}"><div class="n"><b>${e(it.n)}</b>${dueH(it.due,late)}${it.sub?`<span class="sub">${e(up&&it.dl==='script'?scriptOld(up):it.sub)}</span>`:''}${(c=>c&&c.st>2?`<span class="sub">${e(c.w)}</span>`:'')(cerOf(it))}</div><div>${stH(it,st,ed)}</div><div class="a">${a}</div>${it.k==='rel'?relH(it):''}</div>`}
  function grpH(it,ed){let x='';if(it.glv)x+=` <span class="ssl l${it.glv}">Level ${it.glv}</span>`;if(it.gsc&&it.gsc.length)x+=`<small>Sc ${e(it.gsc.join(', '))}</small>`;if(it.gperm)x+=`<small>${e(it.gperm)}</small>`;
    if(it.loc&&it.gperm!==PERM[3]&&it.gperm!==PERM[4])x+=`<label><input type="checkbox" ${((PB().coi||{})[it.loc]!=null?PB().coi[it.loc]:hasCert(it.loc))?'checked':''} ${ed?'':'disabled'} onchange="GrovePB.coi(${q(it.loc)},this.checked,'l')"> COI Needed</label>`;
    if(it.ven)x+=`<label><input type="checkbox" ${it.gcoi?'checked':''} ${ed?'':'disabled'} onchange="GrovePB.coi(${q(it.ven)},this.checked,'v')"> COI Needed</label><label style="margin-left:0"><input type="checkbox" ${it.gvag?'checked':''} ${ed?'':'disabled'} onchange="GrovePB.vag(${q(it.ven)},this.checked)"> Vendor’s Own Agreement</label>`;
    return `<div class="pbk-g">${e(it.grp)}${x}</div>`}
  function optH(c,B,ed){const L=OPT[c]||[];if(!L.length)return '';const on=(B.opt||{})[c]||[];const key='pbk:o:'+c;const op=K().open;const isOpen=op.has(key)?op.get(key):false;
    return `<details class="pbk-opt" ${isOpen?'open':''} ontoggle="GroveClear.tog('${key}',this.open)"><summary><span class="car">▸</span>If Applicable<span class="cnt">${on.filter(t=>L.includes(t)).length} of ${L.length} On</span></summary><div class="ls">${L.map(t=>`<label><input type="checkbox" ${on.includes(t)?'checked':''} ${ed?'':'disabled'} onchange="GrovePB.opt('${c}',${q(t)},this.checked)"> ${e(t)}</label>`).join('')}</div></details>`}
  function stripH(L,B,FS){const pl=SP().prodLevel();const done=FS.filter(F=>F.done).length;const nx=deadlines(L,B)[0];
    return `<div class="pbk-strip"><div class="lv l${pl}"><span class="k">Special Scenes</span>Level ${pl}<span class="pip" aria-hidden="true">${[1,2,3].map(n=>`<i class="${n<=pl?'on':''}"></i>`).join('')}</span></div>
      ${FS.map((F,i)=>`<button type="button" class="sg ${F.done?'done':''}" aria-label="${e(F.n)}, ${F.done?'done':F.tot?F.sub+' of '+F.tot+' submitted':'nothing to submit'}" onclick="GrovePB.goF('${F.f}')"><span class="k">${i+1} · ${e(F.n)}</span><span class="v">${F.done?'✓ Done':F.tot?`${F.sub} of ${F.tot}`:'&nbsp;'}</span>${F.done||!F.tot?'':`<span class="bar"><i style="width:${F.tot?Math.round(100*F.sub/F.tot):0}%"></i></span>`}</button>`).join('')}
      <div class="nx"><span class="v">${done} of 5 Folders Done</span>${nx?`<span class="k">Next Deadline</span><span class="v ${nx.due<today()?'amb':''}">${e(fmt(nx.due))}${lateT(nx.due)}</span><span style="font:700 11.5px Lato,sans-serif">${e(nx.n)}</span>`:''}</div></div>`}
  function html(){ensure();const B=PB();const ed=canEd();const L=items();const FS=folders(L,B);const op=K().open;
    let h=stripH(L,B,FS);
    {const own=GroveDetails.can();h+=`<div class="pbk-adv">${[['advisor','Production Advisor'],['advisorEmail','Production Advisor Email']].map(([k,t])=>`<label><span>${t}</span><input ${k==='advisorEmail'?'type="email"':''} value="${e(GroveDetails.get(k))}" ${own?'':'disabled'} onchange="GroveDetails.set('${k}',this.value)"></label>`).join('')}</div>`}
    if(schoolGear())h+=`<label class="pbk-sw" style="display:flex;gap:8px;align-items:center;font:700 13px Lato,sans-serif;margin:8px 0 10px"><input type="checkbox" ${pickOn()?'checked':''} ${ed?'':'disabled'} onchange="GrovePB.pick(this.checked)"> NYU equipment pick sheet${pickDef()?'':' · case by case on this course'}</label>`;
    for(const F of FS){const key='pbk:'+F.f;const isOpen=op.has(key)?op.get(key):!F.done;let body='';let lg=null;
      let prev=null;for(const it of F.items){if(it.grp!==lg){if(prev&&prev.gcat)body+=optH(prev.gcat,B,ed);lg=it.grp;if(it.grp)body+=grpH(it,ed)}body+=itemH(it,B,ed);prev=it}if(prev&&prev.gcat)body+=optH(prev.gcat,B,ed);
      const late=!F.done&&F.due&&F.due<today();
      h+=`<details class="pbk-f ${F.done?'done':''}" data-f="${F.f}" ${isOpen?'open':''} ontoggle="GroveClear.tog('${key}',this.open)"><summary><span class="car">▸</span>${F.done?'<span class="pbk-ck" aria-label="Done">✓</span>':''}<b>${e(F.n)}</b>${F.tot?`<span class="cnt">${F.sub} of ${F.tot} Submitted</span>`:''}
        <span class="r" onclick="event.stopPropagation()">${F.due&&!F.done?`<span class="pbk-due${late?' late':''}">Share With Advisor by ${e(fmt(F.due))}${late?lateT(F.due):''}</span>`:''}<label class="adv"><input type="checkbox" ${F.adv?'checked':''} ${ed?'':'disabled'} onchange="GrovePB.adv('${F.f}',this.checked)"> Advisor Notified</label></span></summary>${body}</details>`}
    return h}
  function top(){const B=PB();const ed=canEd();const u=String(B.link||'').trim();
    return `<div class="pbk-link">${ed?`<input type="url" aria-label="Production Book folder in Drive" placeholder="Drive folder link" data-keep="pbk:link" value="${e(u)}" onchange="GrovePB.link(this.value)">`:''}${/^https:\/\//i.test(u)?`<a class="cl-btn" href="${e(u)}" target="_blank" rel="noopener">Open Drive Folder${window.GROVE_AR||''}</a>`:''}</div><button class="cl-btn o" onclick="GrovePB.zip()">Download Book</button>`}

  // ---------- PDFs made here (schedule, budget, crew and cast list)
  async function pdfTables(ttl,sub,T,land){const Lb=await GroveForms.lib();const doc=await Lb.PDFDocument.create();const FF=await GroveForms.fonts(doc);
    const font=FF?FF.font:await doc.embedFont(Lb.StandardFonts.Helvetica),bold=FF?FF.bold:await doc.embedFont(Lb.StandardFonts.HelveticaBold),serif=FF?FF.serif:bold;
    const PW=land?792:612,PH=land?612:792,M=40,blk=Lb.rgb(0,0,0),wh=Lb.rgb(1,1,1),or=Lb.rgb(.741,.318,.012),ln=Lb.rgb(.8,.76,.69);let pg=null,y=0;
    const clean=s=>String(s??'').replace(/[\u0000-\u001f]/g,' ');
    const wrap=(t,f,sz,w)=>{const out=[];for(const para of clean(t).split('\n')){let cur='';for(const wd of para.split(/\s+/)){const tr=cur?cur+' '+wd:wd;if(f.widthOfTextAtSize(tr,sz)<=w||!cur)cur=tr;else{out.push(cur);cur=wd}}out.push(cur)}return out};
    const draw=(t,x,yy,sz,f,c)=>{try{pg.drawText(t,{x,y:yy,size:sz,font:f,color:c||blk})}catch(x2){try{pg.drawText(t.replace(/[^\x20-\x7E]/g,'?'),{x,y:yy,size:sz,font:f,color:c||blk})}catch(x3){}}};
    const page=()=>{pg=doc.addPage([PW,PH]);y=PH-M;draw('Clementine Films • The Grove',M,22,7.5,font,or)};
    page();draw(clean(ttl),M,y-14,20,serif);y-=30;if(sub){draw(clean(sub),M,y-4,9.5,bold);y-=20}
    for(const tb of T){const n=tb.cols.length;const W=(tb.w||tb.cols.map(()=>1));const tw=W.reduce((a,b)=>a+b,0);const cw=W.map(w=>(PW-2*M)*w/tw);const sz=tb.sz||8.5,lh=sz*1.32;
      const head=()=>{if(tb.h){if(y<M+60)page();draw(clean(tb.h),M,y-12,13,serif);y-=20}pg.drawRectangle({x:M,y:y-15,width:PW-2*M,height:15,color:blk});let x=M;tb.cols.forEach((c,i)=>{draw(clean(c).toUpperCase(),x+4,y-10.5,7,bold,wh);x+=cw[i]});y-=15};
      head();
      for(const r of tb.rows){const band=r.length===1||r.band;const cells=band?[wrap(r[0],bold,sz,PW-2*M-8)]:tb.cols.map((c,i)=>wrap(r[i]??'',r.b||i===0&&tb.b0?bold:font,sz,cw[i]-8));const hgt=Math.max(...cells.map(c=>c.length))*lh+6;
        if(y-hgt<M+10){page();const keep=tb.h;tb.h='';head();tb.h=keep}
        if(band)pg.drawRectangle({x:M,y:y-hgt,width:PW-2*M,height:hgt,color:Lb.rgb(.93,.9,.96)});
        let x=M;cells.forEach((c,i)=>{c.forEach((l,j)=>draw(l,x+4,y-sz-2-j*lh,sz,band||r.b||(i===0&&tb.b0)?bold:font));x+=band?0:cw[i]});
        y-=hgt;pg.drawLine({start:{x:M,y},end:{x:PW-M,y},thickness:.5,color:ln})}
      y-=14}
    doc.setTitle(clean(ttl));return new Uint8Array(await doc.save())}
  const isoOf=d=>{try{return K().isoOf(d)}catch(x){return ''}};
  const dayKeys=()=>Object.keys(typeof BOARD!=='undefined'?BOARD:{}).sort((a,b)=>(+a||0)-(+b||0));
  const pgs=e8=>{e8=+e8||0;const w=Math.floor(e8/8),r=e8%8;return [w||'',r?r+'/8':''].filter(Boolean).join(' ')||'—'};
  function schedData(){const T=[];let prev='';const D=dayKeys();const rowsD=[];
    for(const d of D){const iso=isoOf(d);const scs=(dayBoard()[d]||[]).filter(r=>r.t==='STRIP'&&S[r.sc]).map(r=>String(r.sc));if(!scs.length)continue;
      let call=(DAYS[d]||{}).call,wrap=null,meal=null;try{const M=window.GroveCall&&GroveCall.model&&GroveCall.model(+d);if(M&&M.rows){const w=M.rows.find(r=>r.kind==='WRAP'),m=M.rows.find(r=>r.kind==='MEAL');if(M.rows[0])call=M.rows[0].start;if(w)wrap=w.start;if(m)meal=m.start}}catch(x){}
      if(prev&&iso){let n=0;const a=D0(prev),b=D0(iso);if(a&&b)n=Math.round((b-a)/864e5)-1;if(n>0)rowsD.push([`${n} Day${n>1?'s':''} Off`])}
      const locs=[...new Set(scs.map(k=>S[k].loc).filter(Boolean))];let trav='';try{const M=locs.map(n=>GrovePeople.milesOf(n,'nyc')).filter(m=>parseFloat(m.v)>0);if(M.length){const top=M.sort((p,q)=>parseFloat(q.v)-parseFloat(p.v))[0];trav=(top.about?'about ':'')+top.v+' mi from NYC'}}catch(x){}
      rowsD.push({band:1,0:`Day ${d}${iso?' · '+long(iso):''} · ${locs.join(', ')||'Location to come'} · Call ${clk(call)}${meal!=null?' · Lunch '+clk(meal):''}${wrap!=null?' · Est. Wrap '+clk(wrap):''}${trav?' · '+trav:''}`,length:1});
      for(const k of scs){const s=S[k];rowsD.push([k,`${s.ie?s.ie+'. ':''}${s.set||''}${s.dn?' — '+s.dn:''}`,s.syn||'',pgs(s.e8),s.loc||''])}if(iso)prev=iso}
    T.push({cols:['Sc','Scene','Description','Pages','Location'],w:[.5,2.2,3.6,.6,1.5],b0:1,rows:rowsD});return T}
  function budgetData(){const T=[];let src=null;try{src=GroveBBPrint.srcFor(['top','acc'])}catch(x){}if(!src)try{src=GroveBBPrint.srcFor(['top'])}catch(x){}if(!src)return null;
    const t=document.createElement('div');t.innerHTML=src.h;for(const sc of t.querySelectorAll('section.prpage'))for(const tb of sc.querySelectorAll('table')){const rows=[...tb.querySelectorAll('tr')].map(tr=>[...tr.children].filter(td=>!td.classList.contains('pdfonly')).map(td=>td.textContent.replace(/\s+/g,' ').trim()));if(rows.length<2)continue;
      const n=Math.max(...rows.map(r=>r.length));const cols=rows[0].length===n?rows.shift():Array.from({length:n},()=>'');const nm=(sc.querySelector('.prhd .s')||{}).textContent||'';
      T.push({h:T.some(x=>x.h===nm)?'':nm,cols,w:cols.map((c,i)=>i===1||(/desc|categ|account/i.test(c))?3:1),rows:rows.map(r=>{if(r.length===1)return r;while(r.length<n)r.push('');if(/^total|total$/i.test(r[1]||r[0]||''))r.b=1;return r})})}
    return T.length?T:null}
  function listData(){const T=[];const P=ppl();const row=(p,as)=>{let c={};try{c=GrovePeople.contact(p.id)||{}}catch(x){}let nm=p.name||'';try{nm=GrovePeople.nameOf(p)||nm}catch(x){}return [as,nm,c.email||'',c.cell||'',[c.emName,c.emRel?'('+c.emRel+')':'',c.emCell].filter(Boolean).join(' ')]};
    const crew=[];try{for(const x of GrovePeople.crewRoles())crew.push(row(x.p,x.r.title||''))}catch(x){for(const p of P.filter(p=>p.kind==='crew'))crew.push(row(p,((p.roles||[])[0]||{}).title||''))}
    const cast=P.filter(p=>p.kind==='cast'&&(p.name||'').trim()).map(p=>row(p,((typeof CAST!=='undefined'&&CAST[p.ck])||{}).ch||''));
    const dp=P.filter(p=>p.kind==='dp'&&(p.name||'').trim()).map(p=>row(p,p.role||'Featured Extra'));
    const cols=['Role','Name','Email','Phone','Emergency Contact'],w=[1.4,1.5,1.9,1.1,1.9];
    if(crew.length)T.push({h:'Crew',cols,w,rows:crew});if(cast.length)T.push({h:'Cast',cols,w,rows:cast});if(dp.length)T.push({h:'Featured Extras',cols,w,rows:dp});return T}
  const TU=()=>title().toUpperCase()||'TITLE';
  async function made(k){if(k==='script'){const b=await GroveSides.scriptPdf();return b?{name:`${TU()}_Final Script_${scriptDate()||today()}.pdf`,data:b}:null}
    if(k==='sched'){const T=schedData();if(!T[0].rows.length)return null;return {name:`${TU()}_Production Schedule_${today()}.pdf`,data:await pdfTables(`${title()} · Production Schedule`,'',T,true)}}
    if(k==='budget'){const T=budgetData();if(!T)return null;return {name:`${TU()}_Production Budget_${today()}.pdf`,data:await pdfTables(`${title()} · Production Budget`,'',T)}}
    if(k==='list'){const T=listData();if(!T.length)return null;return {name:`${TU()}_Crew and Cast List_${today()}.pdf`,data:await pdfTables(`${title()} · Crew and Cast List`,'',T,true)}}return null}
  const save=(data,name,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:type||'application/pdf'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)};

  // ---------- the ZIP: NYU's five folders, in NYU's order
  const extOf=u=>/^data:application\/pdf/.test(u)?'.pdf':/^data:image\/png/.test(u)?'.png':/^data:image\/webp/.test(u)?'.webp':'.jpg';
  const nameOfFile=(n,f)=>{const x=String(f.n||n);return /\.[a-z0-9]{2,5}$/i.test(x)?x.replace(/\.[a-z0-9]{2,5}$/i,m=>/pdf/i.test(m)===/^data:application\/pdf/.test(f.u)?m:extOf(f.u)):x+extOf(f.u)};
  async function zipBook(){await GrovePrint.filesHere();const L=items();const files=[];const DIR=Object.fromEntries(FOLD.map(x=>[x[0],x[2]]));const safe=s=>String(s).replace(/[\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim();
    const b64=u=>{const s=atob(u.split(',')[1]||'');const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a};const used=new Set();
    const add=(dir,name,data)=>{let n=`${dir}/${safe(name)}`;let i=2;while(used.has(n.toLowerCase())){n=`${dir}/${safe(name).replace(/(\.[a-z0-9]+)?$/i,m=>` ${i}${m}`)}`;i++}used.add(n.toLowerCase());files.push({name:n,data})};
    for(const it of L){if(it.k==='none')continue;const dir=DIR[it.f]+(it.grp?'/'+safe(it.grp.replace(' · ','_')):'');const up=upOf(it);
      // CR37 (hers, Dec 27): a form goes in once it's Filled; the signed copy takes its place; nothing at To Do goes in
      const put=(d,n,f)=>{if(f.u)add(d,nameOfFile(n,f),b64(f.u));else if(f.link)add(d,safe(n)+' (link).txt',new TextEncoder().encode(f.link+'\n'))};
      const P=pmOf(it).filter(p=>p.file);
      if(up&&!up.pm||up&&!P.length)put(dir,it.n,up);
      else if(!P.length&&it.form&&NF()&&NF().bytes){if(stOf(it).s>0)try{const o=await NF().bytes(it.form);if(o)add(dir,o.name,o.data)}catch(x){console.error(x)}}
      else if(it.dl){try{const o=await made(it.dl);if(o)add(dir,o.name,o.data)}catch(x){console.error(x)}}
      for(const p of P)put(dir,p.n,p.file);
      if(it.ph)it.ph.forEach((id,i)=>{const r=H().get('img~'+id)||H().get(id);const u=r&&r.d&&r.d.u;if(u)add(dir+'/'+(it.phD||'Location Photos'),`Photo ${i+1}${extOf(u)}`,b64(u))});
      if(it.phL)for(const n of it.phL){const u=upOwn({id:'F3|ph|'+n});if(u)put(dir+'/Location Photos',n,u)}
      if(it.k==='rel')for(const r of it.rel){const h=H();const f=r.id&&h&&h.get('clx~'+r.id.slice(4));const nm=r.n||'Signed';if(f&&f.d&&f.d.u)add(dir+'/'+safe(it.n),nm+extOf(f.d.u),b64(f.d.u));else if(r.link)put(dir+'/'+safe(it.n),nm,{link:r.link})}}
    if(!files.length){tst('Nothing to download yet');return}
    GrovePB._zipFiles=files;const z=NF()&&NF().zip?NF().zip(files):null;if(!z)return;save(z,`${safe(TU())}_Production Book_${today()}.zip`)}

  // ---------- Producer Hat: only what holds up NYU's production approval
  function holds(){if(!isNYU()||!SP())return [];return deadlines().map(d=>Object.assign({late:d.due<today()},d))}
  function goItem(id){const f=String(id).startsWith('adv|')?id.slice(4):String(id).split('|')[0];hit=String(id).startsWith('adv|')?null:id;
    const go=()=>{try{SP().tab('book')}catch(x){}try{if(NF()&&NF().cur())NF().close()}catch(x){}GroveClear.tog('pbk:'+f,true);rr();setTimeout(()=>{const el=hit?[...document.querySelectorAll('[data-it]')].find(x=>x.dataset.it===hit):document.querySelector(`.pbk-f[data-f="${f}"]`);if(el)el.scrollIntoView({block:'center'});setTimeout(()=>{hit=null},2500)},80)};
    try{if(GroveBoard.tool()!=='clear'){GroveShell.tool('clear','Production Book');setTimeout(go,450);return}if(typeof page!=='undefined'&&page!=='Production Book'&&typeof window.go==='function'){window.go('Production Book');setTimeout(go,120);return}}catch(x){}go()}

  // ---------- Production Timeline
  function tlItems(h){if(!h.canSee('clear')||!isNYU())return [];return deadlines().map(d=>({name:d.n,d:d.due,stage:'pre',imp:'desk',src:'Production Book',go:`GrovePB.goItem(${q(d.id)})`}))}
  const tlReg=n=>{if(!window.GroveTL){if((n||0)<50)setTimeout(()=>tlReg((n||0)+1),100);return}GroveTL.provide(tlItems)};setTimeout(tlReg,0);

  const itOf=id=>items().find(x=>x.id===id);
  // a folder that just became done closes; one that reopened opens
  const syncF=(f,fn)=>{const was=folders().find(F=>F.f===f);const w=was&&was.done;fn();const now=folders().find(F=>F.f===f);if(now&&now.done!==w)GroveClear.tog('pbk:'+f,!now.done);rr()};
  window.GrovePB={coiNeeds,kidWith,twoDone,memo,scriptInfo,scriptDate,pick(v){mut(o=>{o.pick=!!v})},html,top,items,stOf,stH:id=>{const it=itOf(id);return it&&!kidOf(it)?stH(it,stOf(it),canEd()):''},byForm:k=>items().find(x=>x.form===k)||null,folders,deadlines,holds,goItem,upOf,made,PERM,permOf,folder,isVeh,formCat,catsOf,laSt,laSet,_zipFiles:null,laFile:n=>{const u=laOn(n)&&upOwn(laItem(n));return u?{k:upKey(u.k),n:u.n||'',u:u.u||'',link:u.link||''}:null},_tables:pdfTables,_sched:schedData,_budget:budgetData,_list:listData,
    rows(){return items().filter(x=>x.k!=='none').map(x=>({f:x.f,doc:x.n+(x.grp?' · '+x.grp:''),key:x.id,form:x.form,on:true,grp:x.grp,it:x}))},
    permit(id){GroveShell.tool('clear','Permits');setTimeout(()=>GroveClear.ppick(id),250)},
    st(id,v){if(!canEd())return;const it=itOf(id);if(!it||kidOf(it))return;{const ce=cerOf(it);if(ce&&(+v===3?ce.st<2:ce.st>1))GroveClear.coiSet(ce.id,'st',+v===3?2:1)}syncF(it.f,()=>{const o=PB();const cur=stOf(it,o);if(!canStep(it,cur,+v))return;const x={s:+v,at:Date.now()};if(it.k==='rel')x.m=mem(it);if(+v===3)x.d=cur.s===3&&cur.d?cur.d:today();o.it=Object.assign({},o.it,{[id]:x});putPB(o);laOut(it,+v)})},
    stD(id,v){if(!canEd())return;mut(o=>{const it=itOf(id);const x=Object.assign({s:3},(o.it||{})[id]||{});x.s=3;if(it&&it.k==='rel')x.m=mem(it);x.d=v||today();o.it=Object.assign({},o.it,{[id]:x})})},
    adv(f,on){if(!canEd())return;syncF(f,()=>{const o=PB();o.adv=Object.assign({},o.adv,{[f]:on?1:0});putPB(o)})},
    link(v){mut(o=>{o.link=String(v||'').trim()})},
    opt(c,t,on){if(!canEd())return;mut(o=>{const s=new Set((o.opt||{})[c]||[]);if(on)s.add(t);else s.delete(t);o.opt=Object.assign({},o.opt,{[c]:[...s]})})},
    coi(n,on,k){mut(o=>{if(k==='v')o.vcoi=Object.assign({},o.vcoi,{[n]:on?1:0});else o.coi=Object.assign({},o.coi,{[n]:on?1:0})})},
    vag(n,on){mut(o=>{o.vag=Object.assign({},o.vag);if(on)o.vag[n]=1;else delete o.vag[n]})},
    goF(f){GroveClear.tog('pbk:'+f,true);rr();setTimeout(()=>{const el=document.querySelector(`.pbk-f[data-f="${f}"]`);if(el)el.scrollIntoView({block:'start'})},40)},
    async dl(k){try{const o=await made(k);if(!o){tst(k==='script'?'Link or import the script first':k==='budget'?'Start the budget in Budget & Books first':k==='sched'?'Put scenes on shoot days in the Schedule first':'Add cast and crew in People first');return}save(o.data,o.name)}catch(x){console.error(x);tst('The PDF could not be made')}},
    up(id){if(!canEd())return;const it=itOf(id);if(!it)return;const i=document.createElement('input');i.type='file';i.accept='application/pdf,image/*';i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;let u='';const n=String(f.name||'').slice(0,120);
      try{if(/pdf$/i.test(f.type)||/\.pdf$/i.test(n)){u=await GroveForms.keepPdf(f);if(!u){tst(GroveForms.tooBig);return}}
        else{const o=await GroveImg.shrink(f,'photo');if(!o){tst('This image can’t be kept here');return}u=o.u}}catch(x){tst('Save it as a PDF, JPG or PNG and try again');return}
      H().put(upKey(id),{t:'pbx',ar:'clear',w:['clear'],d:Object.assign({u,n,at:Date.now()},it.dl==='script'?{sfp:scriptFp(),hv:1}:{})});laOut(it,2);rr()};i.click()},
    // a paper kept elsewhere (Drive, email): a pasted link counts like an upload
    async linkUp(id){if(!canEd())return;const it=itOf(id);if(!it)return;const u=await GroveForms.askLink();if(!u)return;H().put(upKey(id),{t:'pbx',ar:'clear',w:['clear'],d:Object.assign({link:u,n:'Kept elsewhere',at:Date.now()},it.dl==='script'?{sfp:scriptFp(),hv:1}:{})});laOut(it,2);rr()},
    unup(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove?';return}if(!canEd())return;const it=itOf(id);const u=it&&upOf(it);if(u&&u.cx){const h=H(),c='clr~'+relKey(laLoc(it));if(u.u)h.remove('clx~'+relKey(laLoc(it)));else{const y=h.get(c);if(y&&y.d){const d=Object.assign({},y.d);delete d.link;h.put(c,{t:y.t,ar:y.ar,w:y.w,d})}}}else if(u&&!u.pm)H().remove(upKey(u.k));rr()},
    view(id){const it=itOf(id);const u=it&&upOf(it);if(!u)return;if(!u.u){if(u.link)window.open(u.link,'_blank','noopener');return}const m=(u.u.match(/^data:([^;]+)/)||[])[1]||'application/pdf';GroveForms.show(GroveForms.fromB64(u.u),m,u.n||it.n)},
    zip:zipBook};

  // the tab: purple, NYU tag (after every redraw of the Clearances tool)
  {const _r=render;render=function(){_r.apply(this,arguments);try{if(typeof PROD==='undefined'||!PROD||GroveBoard.tool()!=='clear')return;ensure();const b=document.querySelector('.nav[data-p="Production Book"]');if(b&&!b.classList.contains('pbk-nav')){b.classList.add('pbk-nav');const t=document.createElement('span');t.className='pbk-tag';t.textContent='NYU';b.insertBefore(t,b.childNodes[1]||null)}
      if(window.GroveImg&&GroveImg.fill&&document.querySelector('.pbk-ph'))GroveImg.fill(document.getElementById('main'))}catch(x){}}}
})();
