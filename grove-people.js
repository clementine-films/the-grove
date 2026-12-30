/* The Grove · People and Locations (this production).
   People: one record per person on the production (pp~id, area 'people'), whatever roles they hold. Cast rows follow the
   Schedule's cast list (CAST, kept in step with Script Desk), featured extras follow the Featured Extras tags, crew are added here.
   Personal contact info (cell, email, emergency contact, guardian, home address) is a sensitive part (sens/pp~id, k
   'contact'): only people allowed to see contact info can read it. A person added from your People & Vendors stays linked:
   editing them here updates your record there too.
   Locations: shooting locations are the Schedule's locations (LOCS, one record each) with their call-sheet details; Set
   Operations are the non-shooting places (op~id). Assigning a scene to a location here waits for the Schedule to accept. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const fmtOn=iso=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(iso||'');return m?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+m[2]-1]+' '+(+m[3]):''};
  // crew departments in the budget's category order (Production Staff holds the ADs and the Script Supervisor: no AD department)
  const DEPTS=['PRODUCTION','ART DEPARTMENT','SET DRESSING','PROPS','CAMERA','ELECTRIC','GRIP','SOUND','VFX','CATERING & CRAFTY','WARDROBE','HAIR & MAKEUP','LOCATIONS','TRANSPORTATION','STUNTS','POST'];
  const FOLD={'AD DEPARTMENT':'PRODUCTION','SCRIPT':'PRODUCTION','DIRECTION':'PRODUCTION'};
  // inside Production: Director first, then Producers, then the staff in the usual order (a hand-set order still wins)
  const RANK=[/^director$/i,/^(executive |co-?|associate |line |supervising )?producer/i,/^(upm|unit production manager|production manager|production supervisor)/i,/^(1st|first) (ad|assistant director)/i,/^(2nd|second) (ad|assistant director)/i,/^(2nd 2nd|second second)/i,/script supervisor/i,/production coordinator/i];
  const rank=t=>{const i=RANK.findIndex(re=>re.test(String(t||'').trim()));return i<0?RANK.length:i};
  const CAST_UNION=['','SAG-AFTRA Member','SAG-AFTRA Eligible','EQUITY','Non-Union'];
  const CREW_UNION=['','Non-Union','IATSE','Teamsters','DGA'];
  const BOOK=['','Offer out','Confirmed','Passed'];
  const DRIVE=[['','Not set'],['no','No license'],['yes','Has a license · comfortable driving'],['nc','Has a license · not comfortable driving']];
  // People 64: holding and parking live on each location (and a day's own spot on its Map); Set Operations no longer has them
  const OPTYPES=['Crew Meet','Basecamp','Staging','Catering'];
  const STAGE=['Scouting','On Hold','Locked','Dropped'];
  const SIZES=[['height','Height'],['weight','Weight'],['shirt','Shirt'],['jacket','Jacket'],['pants','Pants'],['dress','Dress'],['shoe','Shoe'],['hat','Hat']];
  const CF=['cell','email','emName','emRel','emCell','gName','gCell','gEmail','gRel','dob','nyuId','addr','agent'];
  let tab='cast',sel=null,q='',locSel2=null,opSel=null,locQ='',dragId=null,dragDept=null;

  const css=`
  .gp-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
  .gp-top h1{font:600 30px "EB Garamond",serif;margin:0}
  .gp-top .sp{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .gp-top input[type=search]{font:inherit;font-size:12.5px;border:1.5px solid #c9c0b0;padding:6px 8px;width:230px}
  .gp-btn{font:700 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;background:#fff;color:#111;border:1.5px solid #111}
  .gp-btn.o{background:#bd5103;color:#fff;border-color:#bd5103;font-weight:900}
  .gp-seg{display:inline-flex;border:1.5px solid #111}.gp-seg button{border:0;border-left:1.5px solid #111;background:#fff;color:#111;font:700 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer}.gp-seg button:first-child{border-left:0}.gp-seg button.on{background:#111;color:#fff}
  table.gpt{border-collapse:collapse;width:100%;background:#fff;border:1px solid #d9d2c4;font-size:12.5px}
  .gpt th{background:#3c4650;color:#fff;font-size:11.5px;font-weight:700;text-align:left;padding:8px 10px;white-space:nowrap;position:sticky;top:-18px;z-index:2}
  .gpt td{padding:8px 10px;border-top:1px solid #e6dfd2;vertical-align:middle}
  .gpt tr.r{cursor:pointer}.gpt tr.r:hover td{background:#fbf5ec}.gpt tr.on td{background:#fff3e8}.gpt tr.on td:first-child{box-shadow:inset 3px 0 0 #bd5103}
  .gpt tr.dh td{background:#f3e7d2;font-weight:900;font-size:11px;letter-spacing:.06em;cursor:grab}
  .gpt tr.drop td{box-shadow:inset 0 2px 0 #bd5103}
  .gpt .grip{cursor:grab;font-weight:900;user-select:none;padding-right:2px}
  .gp-tag{display:inline-block;font-size:11px;font-weight:900;padding:1px 7px;border:1.5px solid #111;white-space:nowrap}
  .gp-pw{display:flex;align-items:center;gap:10px;font-size:12.5px;font-weight:700;cursor:pointer;padding:6px 0}.gp-pw .go{margin-left:auto;font-weight:900;color:#bd5103}
  .gp-st{display:inline-block;font-size:10.5px;font-weight:900;padding:2px 8px;text-transform:capitalize;white-space:nowrap}
  .gp-st.s0{background:#e9e4d8;color:#111}.gp-st.s1{background:#f8d9dc;color:#8a0010}.gp-st.s2{background:#fbe7a1;color:#5a4200}.gp-st.s3{background:#d3ecd2;color:#12501a}
  .gp-tag.o{border-color:#bd5103;color:#bd5103}.gp-tag.f{background:#bd5103;border-color:#bd5103;color:#fff}
  .gp-minor{color:#bd5103;font-weight:900}
  .gp-note{font-size:12px;font-weight:700;margin-top:8px}
  .gp-empty{background:#fff;border:1.5px dashed #c9c0b0;padding:26px;text-align:center;font-size:13px}
  .gp-ph{display:flex;align-items:center;gap:12px;padding:16px 16px 10px;border-bottom:1px solid #e6dfd2}
  .gp-ph h2{font:600 24px "EB Garamond",serif;margin:0;flex:1}
  .gp-av{width:56px;height:56px;border-radius:50%;background:#f3e7d2;border:1.5px solid #111;display:flex;align-items:center;justify-content:center;font:900 18px Lato,sans-serif;overflow:hidden;flex:none;cursor:pointer;color:#111}
  .gp-av img{width:100%;height:100%;object-fit:cover}
  .gp-sec{padding:10px 16px;border-bottom:1px solid #e6dfd2}
  .gp-sec h3{margin:0 0 8px;font-size:11px;text-transform:capitalize}
  .gp-g{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px}
  .gp-fact{font-size:12.5px;padding:6px 0 0}
  .gp-f label{display:block;font-size:11px;font-weight:900;margin-bottom:3px;letter-spacing:.03em}
  .gp-f input,.gp-f select,.gp-f textarea{font:inherit;font-size:12.5px;border:1.5px solid #c9c0b0;padding:5px 7px;width:100%;box-sizing:border-box;background:#fff;color:#111}
  .gp-f textarea{resize:vertical}
  .gp-f .lk{display:flex;gap:6px;align-items:center}.gp-f .lk span{flex:1;border:1.5px solid #e6dfd2;padding:5px 7px;background:#fbf9f5}
  .gp-sm{font-size:11.5px;font-weight:700;margin-top:3px}
  .gp-role{display:grid;grid-template-columns:1fr 1fr auto;gap:6px;margin-bottom:6px;align-items:end}
  .gp-x{border:0;background:none;font:900 14px Lato,sans-serif;cursor:pointer;color:#111;padding:4px 6px}
  .gp-conf{background:#111;color:#fff;font-size:11.5px;font-weight:700;padding:6px 10px;display:inline-block}
  .gp-wait{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#fff;border:2px solid #bd5103;padding:10px 12px;margin-bottom:12px;font-size:12.5px}
  .gp-wait b.t{font-weight:900;letter-spacing:.05em;font-size:11px}
  .gp-waitc{max-width:780px;margin:0 0 16px}.gp-waitc .gc{margin:0 0 12px}
  .gp-wait .it{display:flex;align-items:center;gap:8px;flex-wrap:wrap;width:100%;border-top:1px solid #e6dfd2;padding-top:6px}
  .gp-wait .it:first-of-type{border-top:0;padding-top:0}
  .gp-pick{max-height:52vh;overflow:auto;border:1px solid #d9d2c4;margin:10px 0}
  .gp-pick label{display:flex;gap:10px;align-items:center;padding:7px 10px;border-top:1px solid #eee5d8;font-size:12.5px}
  .gp-pick label:first-child{border-top:0}
  .gp-pick select{margin-left:auto;font:inherit;font-size:12px}
  .gp-sz summary{cursor:pointer;font-weight:900;font-size:12px;list-style:none}.gp-sz summary::-webkit-details-marker{display:none}
  .gp-sz .gp-g{margin-top:8px;grid-template-columns:1fr 1fr 1fr 1fr}
  `;
  function addCss(){if(document.getElementById('gpCss'))return;const s=document.createElement('style');s.id='gpCss';s.textContent=css;document.head.appendChild(s)}

  // ---------- reading
  const fold=p=>{if(p.roles&&p.roles.some(x=>FOLD[x.dept]))p.roles=p.roles.map(x=>FOLD[x.dept]?Object.assign({},x,{dept:FOLD[x.dept]}):x);return kid(p)};
  // everyone here now; asOf(day, …) = everyone who was here that shoot day
  const recs=()=>{const h=H();if(!h)return [];const L=h.all('pp').filter(r=>GG().live(r.id)||((r.d||{}).roles||[]).length).map(r=>{const w=ASOF&&then(r.id);return w||fold(both(Object.assign({},r.d||{},{id:r.id})))});return ASOF?L.concat(leftCrew()):L};
  // a role marked a minor in Script Desk is one here until someone says otherwise in People (mnS = from Script Desk, never stored)
  const roleKid=(cat,n)=>{n=String(n||'').replace(/\s*\(\d+\)\s*$/,'').trim().toLowerCase();return !!n&&Object.values(typeof EL==='undefined'?{}:EL).some(e=>e.cat===cat&&e.minor&&String(e.name).trim().toLowerCase()===n)};
  function kid(p){if(p&&p.minor==null&&(p.kind==='cast'?(CAST[p.ck]||{}).minor:p.kind==='dp'?roleKid('Featured Extras',p.role):false)){p.minor=true;p.mnS=1}return p}
  /* PL1: a crew member whose Booking is Passed stays on the Roster and is on no other list. bookOn = the day it was set, so the shoot days
     before it keep them */
  const passed=p=>!!p&&p.kind==='crew'&&p.book==='Passed'&&!(ASOF&&ASOF<(p.bookOn||GG().today()));
  // PL9: + New Person, before there is a name: nothing is saved, listed or counted yet. c = contact typed meanwhile
  let DRAFT=null;
  const get=id=>{const h=H();if(ASOF){const w=then(id);if(w)return w}if(DRAFT&&DRAFT.p.id===id&&!(h&&h.get(id)))return JSON.parse(JSON.stringify(DRAFT.p));const r=h&&h.get(id);return r?kid(both(Object.assign({},r.d||{},{id}))):null};
  /* one actor, two characters (Plays Both, Dec 30): the second character's record is only {kind, ck or role, name, of, book}. of = the record that
     holds the actor's facts; everything else about them is read from it and saved to it, so there is one contact, one set of conflicts, one form */
  const OWN=['id','kind','ck','role','of','book','_new'];
  const mainId=id=>{const h=HC();const r=h&&h.get(id);const o=r&&r.d&&r.d.of;return o&&h.get(o)?o:id};
  function both(p){if(!p||!p.of)return p;const h=HC();const m=h&&h.get(p.of);if(!m||!m.d)return p;const o=Object.assign({},m.d);for(const k of [...OWN,'roles'])delete o[k];for(const k of OWN)if(p[k]!==undefined)o[k]=p[k];o.name=m.d.name||p.name;return o}
  const alsoOf=id=>{const h=H();return h?h.all('pp').filter(r=>r.d&&r.d.of===id&&r.id!==id).map(r=>r.id):[]};
  const castId=ck=>'pp~c'+String(ck).replace(/[^A-Za-z0-9]/g,'_');
  const dpId=role=>'pp~d'+String(role).toLowerCase().replace(/[^a-z0-9]+/g,'_');
  function castPP(ck){const id=castId(ck);return get(id)||kid({id,kind:'cast',ck:String(ck),_new:true})}
  function dpRoles(){const set=new Set();if(typeof EL!=='undefined')for(const e of Object.values(EL))if(e&&e.nis&&e.cat==='Featured Extras')set.add(e.name);for(const k in S){const v=S[k].d&&S[k].d['Featured Extras'];String(v||'').split(/\s*[,;\n]\s*/).map(x=>x.trim()).filter(Boolean).forEach(x=>set.add(x))}return [...set].sort()}
  function dpPP(role){const id=dpId(role);return get(id)||kid({id,kind:'dp',role,_new:true})}
  // contacts are also read off a tool (Members & access invites from People): the production's own handle then
  const HC=()=>H()||(window.GroveShell&&GroveShell.handle&&GroveShell.handle());
  const contact=id=>{const h=HC();if(!h||!h.sens)return {};if(ASOF){const w=then(id);if(w&&w._g)id=w._g}
    if(DRAFT&&DRAFT.p.id===id)return DRAFT.c||{};id=mainId(id);
    // someone without access to contacts recast the role: what's under the role's id is still the last actor's (settle moves it)
    const m=GG().map();for(const g in m){const s=m[g];if(s&&s.pend&&s.pend.includes('contact')){if(s.of===id)return {};if(g===id)return h.sens(s.of)||{}}}return h.sens(id)||{}};
  // P39 (Dec 21): the one phone a person is reached on: a minor's guardian when one is given, everywhere a phone prints
  const phoneFor=id=>{const p=get(id)||{};const c=contact(id);return p.minor&&c.gCell?`${c.gCell} (guardian)`:c.cell||''};
  const canContact=()=>{const h=HC();return !!h&&!!h.sensCan&&h.sensCan('contact','v')};
  const canContactEdit=()=>{const h=H();return !!h&&h.sensCan('contact','e')};
  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['people'])};
  const canLoc=()=>{const h=H();return !!h&&h.canEdit(['loc'])};
  // a cast member's or featured extra's conflicts: the Roster's (an older list kept on the Schedule's cast panel fills the gap until one is set here)
  // an old "off on Day 2" from the Schedule reads as that day's date, until it's moved here (takeOld)
  function avOf(p){if(!p)return [];const c=p.kind==='cast'&&typeof CAST!=='undefined'&&CAST[p.ck]||{};const L=Array.isArray(p.av)?p.av:Array.isArray(c.av)?c.av:[];
    const more=(c.off||[]).map(d=>(DAYS[d]||{}).iso).filter(i=>i&&!L.some(a=>a.kind==='out'&&i>=a.from&&i<=(a.to||a.from)));return more.length?L.concat(more.map(i=>({kind:'out',from:i,to:i,time:null,note:''}))):L}
  const offLeft=c=>(c.off||[]).filter(d=>DAYS[d]&&!DAYS[d].iso);
  // SH14 + SH2: phone, email, agent and availability typed on the Schedule's Cast before People held them move to the person's own
  // records, and the shared copies go (older saved versions too). What People already has wins; a number that differs is kept beside it, private.
  // Called with the first real change someone allowed makes (grove-board.js push). true = something moved
  function takeOld(){if(typeof CAST==='undefined'||!canEdit()||!H()||typeof SCN!=='undefined'&&SCN)return false;let n=0;const cok=ctOn();
    for(const k in CAST){const c=CAST[k];if(!c)continue;const id=castId(k);
      if(Array.isArray(c.av)||(c.off||[]).length!==offLeft(c).length||c.agent){const p=castPP(k),q=Object.assign({},p);const av=avOf(p);if(av.length&&JSON.stringify(av)!==JSON.stringify(p.av||[]))q.av=av.map(a=>Object.assign({},a));if(c.agent&&!q.agent)q.agent=c.agent;
        if(JSON.stringify(q)===JSON.stringify(p)||put(q)){delete c.av;delete c.agent;const L=offLeft(c);if(L.length)c.off=L;else delete c.off;n++}}
      if(cok&&!waitC(id)&&('phone' in c||'email' in c)){const was=contact(id),t=Object.assign({},was);const old={};for(const [a,b] of [['phone','cell'],['email','email']])if(c[a]){if(!t[b])t[b]=c[a];else if(t[b]!==c[a])old[b]=c[a]}
        if(Object.keys(old).length)t.old=Object.assign({},t.old||{},old);
        if(JSON.stringify(t)===JSON.stringify(was)||H().sensPut(id,'contact',t)!==false){delete c.phone;delete c.email;n++}}}
    // an agent saved on the open record joins their contact info (PL14)
    if(cok)for(const r of H().all('pp').concat(H().all('ppo'))){const old=r.t==='ppo'||String(r.id).startsWith('ppo~'),d=old?(r.d||{}).p:r.d;if(!d||!('agent' in d)||waitC(r.id))continue;const id=old?r.id.slice(4):r.id,t=Object.assign({},contact(id));if(String(d.agent||'').trim()&&!t.agent){t.agent=d.agent;if(H().sensPut(id,'contact',t)===false)continue}
      const q=Object.assign({},d);delete q.agent;H().put(r.id,{t:r.t,ar:r.ar,w:r.w,d:old?Object.assign({},r.d,{p:q}):q});n++}
    if(cok)for(const v of (PROD&&PROD.versions)||[]){const C=v.st&&v.st.CAST;for(const k in C||{})if(C[k]&&(C[k].phone!=null||C[k].email!=null)&&CAST[k]&&CAST[k].ch===C[k].ch){if(!CAST[k].phone&&!CAST[k].email){delete C[k].phone;delete C[k].email;n++}}}
    return n>0}
  // the Schedule's availability box edits a list in place: this one saves to the Roster person
  function avBox(id){let p=get(id);if(!p){const ck=id.startsWith('pp~c')?Object.keys(CAST).find(k=>castId(k)===id):null;p=ck!=null?castPP(ck):id.startsWith('pp~d')?dpPP(dpRoles().find(r=>dpId(r)===id)||''):null}
    const L=avOf(p).map(a=>Object.assign({},a));const save=()=>set(id,'av',L.map(a=>Object.assign({},a)));
    const push=L.push,splice=L.splice;L.push=function(...a){const r=push.apply(L,a);save();return r};L.splice=function(...a){const r=splice.apply(L,a);save();return r};
    return {get av(){return L},set av(v){}}}
  function bookCell(p){const cb=window.GroveCast&&GroveCast.bookOf?GroveCast.bookOf(p):null;const b=cb?cb.txt:bookW(p.book);return b?`<span class="gp-tag ${b==='Confirmed'?'':'o'}">${esc(b)}</span>`:''}
  // one word per state, the same in Casting (the stored word is unchanged)
  const bookW=b=>b==='Offer out'?'Offer Out':b||'';
  /* CT9: the name that prints on a call sheet, Today's Calls, the Sent list and the DPR: their Credit Name, the full name when there is none.
     namesAs(map, fn) runs fn with the credit names a signed DPR was made with ({id: {n: full name, c: credit name}}; {} = none), so one added later doesn't read as a change */
  let NMS=null;function creditName(p){if(!p)return '';const full=nameOf(p);if(!full)return '';if(NMS){for(const k of [p._g,p.id])if(k&&NMS[k]&&NMS[k].n===full)return NMS[k].c;return full}return String(p.credit||'').trim()||full}
  function namesAs(m,fn){const was=NMS;NMS=m;try{return fn()}finally{NMS=was}}
  const creditMap=()=>{const o={};const add=p=>{const c=String(p&&p.credit||'').trim();if(c)o[p._g||p.id]={n:nameOf(p),c}};recs().forEach(add);const h=H();if(h)for(const r of h.all('ppo'))add(Object.assign({},(r.d||{}).p||{},{id:r.id.slice(4)}));return o};
  // PL14: an agent is contact info. One saved before (on the person's open record) is read until someone allowed contact info moves it (takeOld)
  const agentOf=p=>p?String(contact(p._g||p.id).agent??p.agent??''):'';
  // PL2: everyone here with a name, a character whose actor was typed on the Schedule and never opened in People included
  function named(){const L=recs().filter(p=>!passed(p)&&(p.kind==='crew'||GG().live(p.id)));const has=new Set(L.map(p=>p.id));for(const k of castKs()){const p=castPP(k);if(!has.has(p.id)&&nameOf(p)){has.add(p.id);L.push(p)}}
    return L.map(p=>Object.assign({},p,{name:nameOf(p)})).filter(p=>p.name)}
  function nameOf(p){if(!p)return '';if(p.kind==='cast'){const c=CAST[p.ck]||{};return p.name||c.actor||''}return p.name||''}
  // all = the Roster's own list, with whoever was passed on
  function crewRoles(all){const out=[];for(const p of recs())if(all||!passed(p))(p.roles||[]).forEach((r,i)=>out.push({p,r,i}));
    return out.map((x,n)=>[x,n]).sort((a,b)=>((a[0].r.o??500+rank(a[0].r.title))-(b[0].r.o??500+rank(b[0].r.title)))||a[1]-b[1]).map(a=>a[0])}
  function cfg(){const h=H();const r=h&&h.get('ppcfg');return Object.assign({depts:[]},r&&r.d||{})}
  function deptOrder(){const used=[...new Set(crewRoles(1).map(x=>x.r.dept||'OTHER'))];const o=cfg().depts.filter(d=>used.includes(d));
    DEPTS.forEach(d=>{if(used.includes(d)&&!o.includes(d))o.push(d)});used.forEach(d=>{if(!o.includes(d))o.push(d)});return o}
  function evalE(){try{return schedE()}catch(e){return window._E||{L:{}}}}
  function daysLabel(ds){ds=[...new Set(ds.map(Number))].sort((a,b)=>a-b);if(!ds.length)return '—';const out=[];let a=ds[0],b=a;
    for(let i=1;i<=ds.length;i++){if(ds[i]===b+1){b=ds[i];continue}out.push(a===b?a:a+'–'+b);a=ds[i];b=a}return (ds.length===1?'Day ':'Days ')+out.join(', ')}
  function castDays(E,ck){const ct=castTimes(E.L);return Object.keys(ct).filter(d=>ct[d][ck])}
  function dpDays(E,role){return Object.keys(E.L).filter(d=>E.L[d].rows.some(r=>r.t==='STRIP'&&String((S[r.sc].d||{})['Featured Extras']||'').split(/\s*[,;\n]\s*/).map(x=>x.trim()).includes(role)||r.t==='STRIP'&&GG().kept(d,r.sc,r.pt).dps.includes(role)))}
  /* 3.21: a home address shows only to the producer and to whoever drives there. Everywhere else a home is a name ("Priya Kaur’s home"),
     which is also how a trip's minutes are remembered. A shared page, print or record is built from the name, never the address. */
  const STREET=/^\s*\d+[\w-]*\s+\S/;
  const homeName=p=>{const r=(p&&p.roles||[])[0];return ((p&&nameOf(p))||(r&&r.title)||(p&&p.role)||(p&&p.kind==='cast'&&(CAST[p.ck]||{}).ch)||'Someone')+'’s home'};
  // the address behind a name, for someone allowed contact info; '' for everyone else
  const homeAddr=id=>{const p=get(id);if(!p||!canContact())return '';const s=p.start||{};return String(contact(id).addr||(STREET.test(s.v||'')?s.v:'')||'').trim()};
  // where someone starts from, safe for anyone to read: {at, home: 1 when it's their home}
  const startSpot=p=>{const s=(p&&p.start)||{};if(s.m==='addr'||STREET.test(s.v||''))return {at:homeName(p),home:1};return {at:s.v||'',home:0}};
  // the person who is signed in, and whether they are a producer: the production's creator, a Producer on the team, or a Producer on the crew
  const meP=()=>{const h=HC(),u=window.CFAccount&&CFAccount.user();if(!h||!u)return null;const em=String(u.email||'').trim().toLowerCase();const m=(h.member&&h.member())||{};const n=String(m.n||'').trim().toLowerCase();const L=recs();
    return (em&&L.find(p=>String(contact(p.id).email||'').trim().toLowerCase()===em))||(n&&L.find(p=>String(nameOf(p)||'').trim().toLowerCase()===n))||null};
  // CT3: every way a 1st AD's title is typed (1st AD, First AD, 1st A.D., 1st Assistant Director, First Asst. Director). The one test, for the call sheet, the DPR, safety and sign-off
  const AD1=/^(1st|first)\s*(a\.?\s?d\.?|(assistant|asst\.?)\s+director)$/i,is1stAD=t=>AD1.test(String(t||'').trim());
  const isProducer=()=>{const h=HC();if(!h)return false;if(h.isCreator&&h.isCreator())return true;if(/producer/i.test(((h.member&&h.member())||{}).r||''))return true;const p=meP();return !!p&&(p.roles||[]).some(r=>/producer/i.test(r.title||''))};
  // on screen: the producer sees every home; a driver sees the homes on their own route; anyone sees their own
  const homeSee=(id,drv)=>{const a=homeAddr(id);if(!a)return '';if(isProducer())return a;const m=meP();return m&&(m.id===id||(drv&&m.id===drv))?a:''};
  // a Crew Meet at someone's home: the address only for the people who report there that day (their own call sheet) and the driver sheets
  const meetAddr=op=>op?(op.home?(homeAddr(op.home)||op.address||''):op.address||''):'';
  // a Crew Meet can be someone's home: the day's meet is then 'home~<person id>'
  const meetOf=id=>{if(!id)return null;id=String(id);if(!id.startsWith('home~'))return ops().find(o=>o.id===id)||null;
    const p=recs().find(x=>x.id===id.slice(5));if(!p)return null;const a=contact(p.id).addr,s=p.start||{};
    const area=s.m==='addr'||STREET.test(s.v||'')?'':(s.v||'');return {id,type:'Crew Meet',home:p.id,name:homeName(p),address:area,near:area}};
  const homeOpts=()=>{const out=[],seen=new Set();for(const x of crewRoles()){if(seen.has(x.p.id)||!nameOf(x.p))continue;seen.add(x.p.id);out.push({id:'home~'+x.p.id,label:`${nameOf(x.p)}’s home · ${x.r.title||'Crew'}`})}
    for(const p of recs()){if(seen.has(p.id)||p.kind==='crew'||!nameOf(p))continue;seen.add(p.id);out.push({id:'home~'+p.id,label:`${nameOf(p)}’s home · ${p.kind==='cast'?((CAST[p.ck]||{}).ch||'Cast'):(p.role||'Featured Extra')}`})}return out};
  // ---------- people who left (grove-gone.js says who; this is the leaving, the coming back, and who was here on a past shoot day)
  const GG=()=>window.GroveGone;const nfix=x=>GG().low(x);let ASOF=null;
  const isoOfDay=d=>(typeof DAYS!=='undefined'&&DAYS[d]&&/^\d{4}-\d\d-\d\d/.test(DAYS[d].iso||'')?DAYS[d].iso.slice(0,10):'');
  // fn with People as they were on shoot day d: someone who left later is still there, under the id their day's records use
  function asOf(d,fn){const was=ASOF;ASOF=isoOfDay(d)||null;try{return fn()}finally{ASOF=was}}
  const keptOf=g=>{const h=H();const r=h&&h.get('ppo~'+g);return r&&r.d&&r.d.p?JSON.parse(JSON.stringify(r.d.p)):null};
  // who had role id on the day asked about, when that isn't who has it now
  function then(id){const m=GG().map();let hit=null;for(const g in m){const s=m[g];if(s&&s.of&&s.on&&s.on>ASOF&&GG().roleNow(s)===id&&(!hit||s.at<hit.at))hit={g,at:s.at,s}}if(!hit)return null;
    const g=hit.s.same||hit.g,s=m[g]||hit.s;if(s.back)return null;const p=keptOf(g)||{kind:id.startsWith('pp~d')?'dp':'cast',name:s.n};
    // what the role is today: a character's number, or an extra's role
    if(id!==s.of){p.kind=id.startsWith('pp~d')?'dp':'cast';if(p.kind==='cast'){p.ck=Object.keys(CAST).find(k=>castId(k)===id);delete p.role}else{p.role=dpRoles().find(r=>dpId(r)===id)||(s.as||[])[0]||'';delete p.ck}}
    return Object.assign(p,{id,_g:g})}
  function leftCrew(){const m=GG().map(),out=[];for(const g in m){const s=m[g];if(!s||s.of||s.mv||s.role||s.back||!s.on||s.on<=ASOF)continue;const p=keptOf(g);if(p)out.push(fold(Object.assign(p,{id:g})))}return out}
  // the shoot days someone who left had worked: before the day they left, and on that day's list
  function worked(g){const h=H();if(!h||typeof DAYS==='undefined')return [];const s=GG().map()[g]||{};const id=s.of?GG().roleNow(s):g;const role=/^pp~[cd]/.test(id)&&!/^pp~x/.test(id);const on=s.lon||s.on||'9999';
    return Object.keys(DAYS).filter(d=>{const iso=isoOfDay(d);if(!iso||iso>=on)return false;const pl=(((h.get('trv~'+d)||{}).d||{}).ppl||{})[id];if(pl&&pl.off)return false;if(!role)return true;
      if(s.of)return asOf(d,()=>{const w=then(id);return !!w&&w._g===g&&(w.kind==='dp'?dpDays(evalE(),w.role):castDays(evalE(),w.ck)).map(String).includes(String(d))});
      if(!GG().live(id)){const k=id.slice(4);const c=((h.get('cs~'+d)||{}).d||{}),r=((h.get('dpr~'+d)||{}).d||{});return iso<GG().today()&&!!(pl||(c.cast||{})[k]||(r.cast||{})['c'+k])}
      return false})}
  // everyone who left and had worked a shoot day, as People records (Credits)
  function leftWorked(){const h=H();const out=[];for(const x of GG().list()){if(!worked(x.id).length)continue;const live=!x.of&&h&&h.get(x.id);const p=keptOf(x.id)||(live?Object.assign({},live.d):null);if(p&&(p.name||x.n))out.push(Object.assign({name:x.n},p,{id:x.id,left:1}))}
    for(const p of recs())if(passed(p)&&p.name&&typeof DAYS!=='undefined'&&Object.keys(DAYS).some(d=>{const i=isoOfDay(d);if(!i||i>=(p.bookOn||GG().today()))return false;const t=h&&h.get('trv~'+d);return !((((t&&t.d||{}).ppl||{})[p.id]||{}).off)}))out.push(Object.assign({},p,{left:1}));return out}

  // a spelling fix: a letter or two, or a middle name or initial added or taken out
  const lev=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[b.length]};
  function sameName(a,b){a=nfix(a);b=nfix(b);if(lev(a,b)<=2)return true;const A=a.split(' '),B=b.split(' ');
    // one of them has middle names the other doesn't: first and last compared
    return A.length!==B.length&&Math.min(A.length,B.length)===2&&lev(A[0]+' '+A[A.length-1],B[0]+' '+B[B.length-1])<=2}
  const titlesOf=p=>(p.roles||[]).map(r=>r.title).filter(Boolean);
  // one Undo step; own = a step by itself, not part of what was typed just before
  const inOne=(fn,own)=>{const h=H();if(own&&h&&h.undoStep)h.undoStep();return h&&h.joinStep?h.joinStep(fn):fn()};
  const some=o=>!!o&&Object.keys(o).some(k=>o[k]!==''&&o[k]!=null);
  // a private part filed under a goes under b (what b already has wins)
  function mvS(a,b){const h=H();const d=h.sens(a);if(!some(d)||!h._sens.has(a))return;const k=h._sens.get(a).k;const o=JSON.parse(JSON.stringify(d)),t=h.sens(b)||{};for(const x in t)if(t[x]!==''&&t[x]!=null)o[x]=t[x];h.sensPut(b,k,JSON.parse(JSON.stringify(o)));h.sensPut(a,k,{})}
  const ctOn=()=>{const h=H();return !!h&&h.sensCan('contact','e')&&!!(h._sensIn&&h._sensIn.contact)};
  const PAPERS=['clr~','clx~','clm~','cla~','clr~dm~','clx~dm~','clm~dm~','clr~rp~','clx~rp~','clm~rp~'];
  const ppo=(g,p,x)=>{const d=Object.assign({},p);delete d.id;delete d.of;delete d._new;delete d.mnS;delete d._g;H().put('ppo~'+g,{t:'ppo',ar:'people',w:['people'],d:Object.assign({p:d},x||{})})};

  // crew taken off the production: lines, contact and papers stay filed under their id
  function leave(id,own){const h=H(),p=get(id);if(!h||!p||!canEdit())return;const now=Date.now();
    inOne(()=>{ppo(id,p);GG().put(m=>{m[id]={at:now,on:GG().today(),n:nameOf(p),as:titlesOf(p)}});h.remove(id)},own)}
  // one job of several dropped
  function jobLeft(id,p,r){const t=String(r&&r.title||'').trim();if(!t)return;GG().put(m=>{m[id+'|'+nfix(t).replace(/[^a-z0-9]+/g,'_')]={role:id,at:Date.now(),on:GG().today(),n:nameOf(p),as:[t]}})}
  function jobBack(id,L){const m=GG().map();const T=new Set((L||[]).map(r=>nfix(r.title)));const hit=Object.keys(m).filter(k=>m[k]&&m[k].role===id&&T.has(nfix((m[k].as||[])[0])));if(hit.length)GG().put(x=>{for(const k of hit)delete x[k]})}
  // what's filed under one id goes to the other: contact and info form (contact access), papers (Clearances). What this person can't
  // move is left in pend, read as already moved, and moved when someone who can opens the production
  function shift(a,b){const h=H(),L=window.GroveLinks;const pend=[];
    if(ctOn()){mvS(a,b);mvS('ifa~'+a,'ifa~'+b)}else pend.push('contact');
    if(h.canEdit(['clear']))for(const x of PAPERS){L.mvRec(h,x+a,x+b);mvS(x+a,x+b)}else if(PAPERS.some(x=>h.get(x+a))||!h.canSee('clear'))pend.push('clear');
    L.rename('id',a,b,{only:r=>r.t==='ifq'});return pend}
  function candsTo(id,g,name){const h=H();for(const r of h.all('cand'))if(r.d&&r.d.pid===id&&nfix(r.d.name)===nfix(name))h.put(r.id,{t:r.t,ar:r.ar,w:r.w,d:Object.assign({},r.d,{pid:g})})}
  // travel typed for days still to come goes with the person who left it
  function tripsOut(id){const h=H();const out={};if(!h.canEdit(['call']))return out;for(const r of h.all('trv')){const d=r.id.slice(4);const iso=isoOfDay(d);if(iso&&iso<GG().today())continue;const pl=((r.d||{}).ppl||{})[id];if(!pl)continue;out[d]=pl;const q=JSON.parse(JSON.stringify(r.d));q.ppl[id]=pl.call!=null?{call:pl.call}:undefined;if(!q.ppl[id])delete q.ppl[id];h.put(r.id,{t:r.t,ar:r.ar,w:r.w,d:q})}return out}
  // a different actor in a role: the one before them left. now = the new name ('' when the role is only cleared). Returns 'back' when the new one had the role before
  function recast(id,was,now,own){const h=H();if(!h||!canEdit())return null;const p=Object.assign({},get(id)||{});const kind=id.startsWith('pp~d')?'dp':'cast';const key={kind};if(kind==='cast')key.ck=p.ck!=null?p.ck:Object.keys(CAST).find(k=>castId(k)===id);else key.role=p.role||dpRoles().find(r=>dpId(r)===id)||'';
    let res='new';inOne(()=>{if(was)handOn(id);const t=Date.now(),m=GG().map();const as=[kind==='cast'?(CAST[key.ck]||{}).ch||'':key.role].filter(Boolean);
      if(was){const old=Object.keys(m).find(g=>m[g]&&m[g].of&&GG().roleNow(m[g])===id&&m[g].back&&!m[g].same&&nfix(m[g].n)===nfix(was));const g=old||'pp~x'+GroveData.newId();
        
        // they also have a crew job here: that goes on, as a crew member of their own
        if((p.roles||[]).some(r=>r.title)){const n='pp~'+GroveData.newId();const q=Object.assign({},p,{kind:'crew',name:was});for(const k of ['id','ck','role','_new','mnS','book'])delete q[k];h.put(n,{t:'pp',ar:'people',w:['people','call'],d:q});if(ctOn()&&some(contact(id)))h.sensPut(n,'contact',Object.assign({},contact(id)));
          for(const x of PAPERS)if(/~(dm|rp)~$/.test(x)){window.GroveLinks.mvRec(h,x+id,x+n);mvS(x+id,x+n)}delete p.roles}
        const pend=shift(id,g);candsTo(id,g,was);const trv=tripsOut(id);p.name=was;ppo(g,p,Object.keys(trv).length?{trv}:null);
        GG().put(x=>{if(old){x[g]=Object.assign({},x[g],{lv:t,lon:GG().today()});delete x[g].back;if(pend.length)x[g].pend=pend;x['pp~x'+GroveData.newId()]={of:id,at:t,on:GG().today(),same:g,n:was,as}}
          else x[g]=Object.assign({of:id,at:t,on:GG().today(),n:was,as},pend.length?{pend}:{})})}
      const ret=now?Object.keys(GG().map()).find(g=>{const s=GG().map()[g];return s&&s.of&&GG().roleNow(s)===id&&!s.same&&!s.back&&nfix(s.n)===nfix(now)}):null;
      let d=Object.assign({},key,{name:now||''});
      if(ret){res='back';const kept=(h.get('ppo~'+ret)||{}).d||{};d=Object.assign({},kept.p||{},key,{name:now});h.put(id,{t:'pp',ar:'people',w:['people','call'],d});const pend=(GG().map()[ret].pend||[]);if(!pend.includes('contact')||!pend.includes('clear'))shift(ret,id);candsTo(ret,id,now);
        if(kept.trv&&h.canEdit(['call']))for(const k in kept.trv){const r=h.get('trv~'+k);if(!r)continue;const q=JSON.parse(JSON.stringify(r.d));q.ppl=q.ppl||{};q.ppl[id]=Object.assign({},kept.trv[k],q.ppl[id]||{});h.put(r.id,{t:r.t,ar:r.ar,w:r.w,d:q})}
        window.GroveLinks.asMove(h,()=>h.remove('ppo~'+ret));GG().put(x=>{x[ret]=Object.assign({},x[ret],{back:t});delete x[ret].pend})}
      else{if(!was){const q=Object.assign({},p,key,{name:now||''});delete q.id;delete q._new;delete q.mnS;d=q}h.put(id,{t:'pp',ar:'people',w:['people','call'],d})}
      if(kind==='cast'&&CAST[key.ck]){CAST[key.ck].actor=now||'';saveSoon()}},own);
    return res}
  /* the actor leaves the character that holds their facts and still plays another: the facts go to that one first */
  function handOn(id){const L=alsoOf(id);if(!L.length)return;const h=H(),m=(h.get(id)||{}).d||{};const [a,...more]=L;const x=(h.get(a)||{}).d||{};const d=Object.assign({},m);for(const k of [...OWN,'roles'])delete d[k];for(const k of OWN)if(x[k]!==undefined&&k!=='id'&&k!=='of')d[k]=x[k];
    h.put(a,{t:'pp',ar:'people',w:['people','call'],d});if(ctOn()&&some(h.sens(id)))h.sensPut(a,'contact',Object.assign({},h.sens(id)));
    for(const i of more)h.put(i,{t:'pp',ar:'people',w:['people','call'],d:Object.assign({},(h.get(i)||{}).d,{of:a})})}
  // Plays Both: character id is played by the actor whose facts are under main. Someone else in it is recast first
  function plays(main,id){const h=H(),m=get(main);if(!h||!m||!canEdit()||main===id)return;const now=nameOf(m);let p=get(id)||{};const was=nameOf(p)||(id.startsWith('pp~c')?(CAST[Object.keys(CAST).find(k=>castId(k)===id)]||{}).actor||'':'');
    // already theirs, with a record of its own: it stays as it is
    if(was&&sameName(was,now)&&h.get(id)&&!p.of){set(id,'name',now);return}
    if(was&&!sameName(was,now))recast(id,was,now);
    const ck=id.startsWith('pp~c')?Object.keys(CAST).find(k=>castId(k)===id):null;const d=ck!=null?{kind:'cast',ck:String(ck)}:{kind:'dp',role:dpRoles().find(r=>dpId(r)===id)||''};
    h.put(id,{t:'pp',ar:'people',w:['people','call'],d:Object.assign(d,{name:now,of:mainId(main),book:'Confirmed'})});if(ck!=null&&CAST[ck]){CAST[ck].actor=now;saveSoon()}}
  // someone taken off the crew is added again (the same name, or the same People & Vendors entry): they come back under their own id, with
  // everything filed there. nw = what was just typed for them; nid = the new record it was typed in
  function goneCrew(name,pv,pvBy){const m=GG().map();const L=Object.keys(m).filter(g=>{const s=m[g];return s&&!s.of&&!s.mv&&!s.role&&!s.back});if(pv){const g=L.find(g=>{const k=keptOf(g);return k&&k.pv===pv&&k.pvBy===pvBy});if(g)return g}
    return name?L.find(g=>m[g].n&&nfix(m[g].n)===nfix(name))||null:null}
  function crewBack(g,nw,nid){const h=H();if(!h||!canEdit())return null;const s=GG().map()[g]||{};inOne(()=>{const old=keptOf(g)||{kind:'crew',roles:(s.as||[]).map(t=>({dept:'',title:t}))};const n=Object.assign({},nw||{});delete n.id;delete n._new;
      const R=(n.roles||[]).filter(r=>String(r.title||'').trim());const oldR=old.roles||[];const d=Object.assign({},old);for(const k in n)if(k!=='roles'&&n[k]!==''&&n[k]!=null)d[k]=n[k];
      d.roles=R.length?R.map(r=>Object.assign({},oldR.find(o=>nfix(o.title)===nfix(r.title))||{},r)):oldR;d.kind='crew';
      h.put(g,{t:'pp',ar:'people',w:['people','call'],d});window.GroveLinks.asMove(h,()=>h.remove('ppo~'+g));const now=Date.now();
      GG().put(m=>{delete m[g];const T=new Set(d.roles.map(r=>nfix(r.title)));for(const r of oldR)if(r.title&&!T.has(nfix(r.title)))m[g+'|'+nfix(r.title).replace(/[^a-z0-9]+/g,'_')]={role:g,at:now,on:GG().today(),n:d.name||'',as:[r.title]}});jobBack(g,d.roles);
      if(nid&&nid!==g){const c=h.sensCan('contact','e')&&h.sens(nid);if(c&&Object.keys(c).some(k=>c[k])){const o=Object.assign({},contact(g));for(const k in c)if(c[k])o[k]=c[k];h.sensPut(g,'contact',o);h.sensPut(nid,'contact',{})}
        window.GroveLinks.rename('id',nid,g);window.GroveLinks.asMove(h,()=>h.remove(nid))}});return g}

  // a name typed in People. A different name on someone who had one: a correction, or someone new?
  let nmWas=null;
  // typed, not settled yet: their People & Vendors entry isn't renamed until it's known to be the same person
  function rawName(id,v){if(!canEdit())return;let p=get(id);if(!p){set(id,'name',v);return}if(p.kind==='cast'&&CAST[p.ck]){CAST[p.ck].actor=v;saveSoon()}p.name=v;put(p)}
  function nameIn(id,v){if(!nmWas||nmWas.id!==id){const p=get(id);nmWas={id,was:p?(nameOf(p)||p.nmw||''):id.startsWith('pp~c')?(CAST[Object.keys(CAST).find(k=>castId(k)===id)]||{}).actor||'':''}}rawName(id,v)}
  // GS42: a corrected name reaches their budget block too. Someone who can't see money leaves it for the next person who can
  function budName(id,was,v){const h=H();if(!h)return;try{if(h.sensCan('money','e')&&h.canEdit(['budget'])&&window.GroveBB){if(h._sensOn&&!h._sensOn.money)h.sensLoad('money').then(()=>{if(H()===h)GroveBB.renamed(id,was,v)});else GroveBB.renamed(id,was,v);return}}catch(x){console.error(x)}
    const r=h.get('ppn');h.put('ppn',{t:'ppn',ar:'people',w:['people'],d:{L:((r&&r.d&&r.d.L)||[]).concat([{id,was,now:v,at:Date.now()}]).slice(-100)}})}
  async function nameDone(id,v){const was=nmWas&&nmWas.id===id?nmWas.was:'';nmWas=null;v=String(v||'').trim();rawName(id,v);if(!canEdit())return;const keep=()=>{const q=get(id);if(q)pvSync(q);if(was&&v&&was!==v)budName(id,was,v)};const p=get(id);if(!p){render();return}const role=/^pp~[cd]/.test(id)&&!/^pp~x/.test(id)&&p.kind!=='crew';
    if(!was){if(v){if(role){if(Object.values(GG().map()).some(s=>s&&s.of&&GG().roleNow(s)===id&&!s.back&&!s.same&&nfix(s.n)===nfix(v)))recast(id,'',v)}else{const g=goneCrew(v);if(g&&g!==id){crewBack(g,p,id);sel=g}else keep()}}render();return}
    if(!v){if(role){H().quiet(()=>rawName(id,was));recast(id,was,'',1)}else{const q=get(id);q.nmw=was;put(q)}render();return}
    if(!sameName(was,v)){const a=await GroveAsk.pick('Same Person?',`${was} is now ${v}.`,[['same','Same Person'],['new',role?'New Actor':'New Person']]);if(H()&&get(id)){
        if(a==null)rawName(id,was);else if(a==='same')keep();
        else if(a==='new'){H().quiet(()=>{const q=get(id);delete q.nmw;put(q);rawName(id,was)});if(role)recast(id,was,v,1);else inOne(()=>{const q=get(id);const R=JSON.parse(JSON.stringify(q.roles||[]));leave(id);const g=goneCrew(v);if(g&&g!==id){crewBack(g,{name:v,roles:R});sel=g}else{const n='pp~'+GroveData.newId();put({id:n,kind:'crew',name:v,roles:R});sel=n}},1)}}}
    else keep();{const q=get(id);if(q&&q.nmw&&q.name){delete q.nmw;put(q)}}render()}

  const waitC=id=>Object.values(GG().map()).some(s=>s&&s.of===id&&s.pend&&s.pend.includes('contact'));
  // once someone with the access opens the production: contacts and papers left behind by someone without it; people removed before Dec 24
  function settle(){const h=H();if(!h||!canEdit())return;h.quiet(()=>{const m=GG().map();
      for(const g in m){const s=m[g];if(!s||!s.pend||!s.of)continue;const L=window.GroveLinks;let left=s.pend.slice();
        if(left.includes('contact')&&ctOn()){/* moved once: what's on the role after that is the new actor's */if(!some(h.sens(g))){mvS(s.of,g);mvS('ifa~'+s.of,'ifa~'+g)}left=left.filter(x=>x!=='contact');
          // they still play another character, whose record took their facts then: their contact goes there too
          if(some(h.sens(g)))for(const r of h.all('pp'))if(r.id!==s.of&&/^pp~[cd]/.test(r.id)&&!/^pp~x/.test(r.id)&&!(r.d||{}).of&&nfix((r.d||{}).name)===nfix(s.n)&&!some(h.sens(r.id)))h.sensPut(r.id,'contact',Object.assign({},h.sens(g)))}
        if(left.includes('clear')&&h.canEdit(['clear'])){for(const x of PAPERS){L.mvRec(h,x+s.of,x+g);mvS(x+s.of,x+g)}left=left.filter(x=>x!=='clear')}
        if(left.length!==s.pend.length)GG().put(x=>{if(left.length)x[g].pend=left;else delete x[g].pend})}
      // back in the role, brought back by someone without the access
      for(const g in m){const s=m[g];if(!s||!s.of||!s.back||!GG().live(s.of))continue;const L=window.GroveLinks;if(ctOn()&&!Object.values(m).some(z=>z&&z.of===s.of&&!z.back&&!z.same&&z.at>s.back)){mvS(g,s.of);mvS('ifa~'+g,'ifa~'+s.of)}if(h.canEdit(['clear']))for(const x of PAPERS)L.mvRec(h,x+g,x+s.of)}
      const add=[];for(const r of h.records.values())if(r.x&&/^pp~(?!c\d|d[a-z0-9_]|x)/.test(r.id)&&!m[r.id]&&!r._local)add.push(r);
      if(add.length)GG().put(x=>{for(const r of add)x[r.id]={at:r.up||1,on:'',n:'',as:[]}})})}
  /* passed on or un-cast before this was one thing (Dec 27): the actor's name was left on the role. The role opens; the days already shot keep them */
  function settlePassed(){const h=H();if(!h||!canEdit())return;h.quiet(()=>{const T=GG().today();
      for(const r of h.all('pp')){const d=r.d||{};if(d.kind==='crew'){if(d.book==='Passed'&&!d.bookOn)h.put(r.id,{t:r.t,ar:r.ar,w:r.w,d:Object.assign({},d,{bookOn:T})});continue}
        if(!/^pp~[cd]/.test(r.id)||/^pp~x/.test(r.id)||!GG().live(r.id))continue;const p=get(r.id),n=nameOf(p);if(!n)continue;
        if(d.book==='Passed'){if(window.GroveCast&&GroveCast.passedOn)GroveCast.passedOn(r.id);uncast(r.id)}else if(window.GroveCast&&GroveCast.wasCast&&GroveCast.wasCast(r.id,n))uncast(r.id)}})}
  GroveBoard.opened(()=>{try{settle();const h=H();if(h){if(h.sensCan('contact','e')&&!(h._sensOn||{}).contact)h.sensLoad('contact').then(()=>{if(H()===h){settlePassed();render()}});else settlePassed()}if(h&&h.sensCan('contact','e')&&Object.values(GG().map()).some(s=>s&&s.pend&&s.pend.includes('contact')))h.sensLoad('contact').then(()=>{if(H()===h){settle();render()}})}catch(x){console.error(x)}});

  const startLabel=p=>{const s=p.start||{};if(s.m==='addr'){const a=contact(p.id).addr;return a?(canContact()?a:'Home address (private)'):''}return s.v||''};

  // ---------- writing
  function put(p){const h=H();if(!h)return false;
    if(p.of&&h.get(p.of)){const m=Object.assign({},(h.get(p.of)||{}).d||{}),x={};for(const k in p)if(!OWN.includes(k))m[k]=p[k];if(p.roles===undefined&&m.roles)m.roles=(h.get(p.of).d||{}).roles;for(const k of OWN)if(p[k]!==undefined&&k!=='id'&&k!=='_new')x[k]=p[k];x.name=m.name;
      put(Object.assign(m,{id:p.of}));return h.put(p.id,{t:'pp',ar:'people',w:['people','call'],d:x})}
    // the name goes on each character they play
    for(const i of alsoOf(p.id)){const d=(h.get(i)||{}).d;if(d&&d.name!==p.name&&p.name){h.put(i,{t:'pp',ar:'people',w:['people','call'],d:Object.assign({},d,{name:p.name})});if(d.kind==='cast'&&CAST[d.ck])CAST[d.ck].actor=p.name}}
    if(DRAFT&&p.id===DRAFT.p.id){if(!String(p.name||'').trim()){DRAFT.p=JSON.parse(JSON.stringify(p));return true}const c=DRAFT.c;DRAFT=null;if(c)h.sensPut(p.id,'contact',c)}
    const d=Object.assign({},p);delete d.id;delete d._new;if(d.mnS&&d.minor===true)delete d.minor;delete d.mnS;return h.put(p.id,{t:'pp',ar:'people',w:['people','call'],d})}
  function set(id,path,v,rr){if(!canEdit())return;let p=get(id);
    if(!p){const ck=id.startsWith('pp~c')?Object.keys(CAST).find(k=>castId(k)===id):null;p=ck!=null?castPP(ck):id.startsWith('pp~d')?dpPP(dpRoles().find(r=>dpId(r)===id)||''):{id,kind:'crew'}}
    if(path==='name'&&p.kind==='cast'&&CAST[p.ck]){CAST[p.ck].actor=v;saveSoon()}
    if(path==='av'&&p.kind==='cast'&&CAST[p.ck]){const c=CAST[p.ck];delete c.av;const L=offLeft(c);if(L.length)c.off=L;else delete c.off;saveSoon()}
    if(path.startsWith('size.')){p.sizes=Object.assign({},p.sizes||{});p.sizes[path.slice(5)]=v}
    else if(path.startsWith('start.')){p.start=Object.assign({m:'hood'},p.start||{});p.start[path.slice(6)]=v}
    else p[path]=v;
    put(p);pvSync(p);if(rr)render()}
  function setC(id,k,v,rr){if(!canContactEdit())return;const h=H();id=mainId(id);
    if(waitC(id)){if(ctOn())settle();else{h.sensLoad('contact').then(()=>{settle();if(!waitC(id))setC(id,k,v,rr)});return}}
    const c=Object.assign({},contact(id));c[k]=v;if(DRAFT&&DRAFT.p.id===id){DRAFT.c=c;if(rr)render();return}h.sensPut(id,'contact',c);const p=get(id);if(p)pvSync(p,c);if(rr)render()}
  // PL1, PL13: an actor who was passed on, or un-cast in Casting: the role opens again, and what is theirs stays under their name (recast)
  function uncast(id,own){const p=get(id);const n=p&&nameOf(p);if(!n||!canEdit()||p.kind==='crew')return false;recast(id,n,'',own);return true}
  function book(id,v){if(!canEdit())return;const p=get(id)||{};if(v==='Passed'&&p.kind!=='crew'&&nameOf(p)){inOne(()=>{if(window.GroveCast&&GroveCast.passedOn)GroveCast.passedOn(id);uncast(id)},1);render();return}
    if(p.kind==='crew'){const q=Object.assign({},p,{book:v});if(v==='Passed')q.bookOn=GG().today();else delete q.bookOn;put(q);pvSync(q);render();return}set(id,'book',v,1)}
  function castMeta(ck,k,v){if(PROD&&PROD.sd)return;if(k==='ch'){if(!CAST[ck])return;CAST[ck].ch=v.toUpperCase()}saveSoon();render()}

  // Cast IDs: drag a row onto another, or type the number. Only the numbers move; everything filed for the character stays theirs
  function castIdSet(ck,v){if(!canEdit())return;const n=parseInt(String(v).trim(),10);if(!(n>0)){render();return}if(!castMove(ck,n)){const at=castByNo(n);toast(`ID ${n} is locked${at!=null?' to '+castName((CAST[at]||{}).ch||''):''}`)}saveSoon();render()}
  let dragCk=null;
  function dropC(ev,ck){ev.preventDefault();document.querySelectorAll('.gpt tr.drop').forEach(x=>x.classList.remove('drop'));const k=dragCk;dragCk=null;if(k!=null&&k!==ck)castIdSet(k,castNo(ck))}
  function castType(ck,v){GroveHire.set('c:'+ck,v)}

  // People & Vendors: someone added from your own directory stays linked. Editing them here updates your record there.
  async function pvSync(p,c){const u=CFAccount.user();if(!p||!p.pv||!u||p.pvBy!==u.uid)return;const col=CFAccount.collection('grove');if(!col)return;
    c=c||contact(p.id);const ref=col.doc('pv_'+p.pv);clearTimeout(pvSync['t'+p.id]);
    pvSync['t'+p.id]=setTimeout(async()=>{try{const s=await ref.get();if(!s.exists)return;const o=s.data();const patch={};
      const one=(k,v)=>{if(v==null||v==='')return;const a=(o[k]||[]).slice();const i=a.findIndex(x=>x.cur);const j=i>=0?i:0;
        if(a[j]){if(a[j].v===v)return;a[j]=Object.assign({},a[j],{v})}else a.push({v,added:GroveTime.isoDay(),cur:true});patch[k]=a};
      // PL10: the picture and the address too. A picture taken off here stays on their record
      if(p.photo&&p.photo!==o.photo)patch.photo=p.photo;one('address',c.addr);
      if(p.name)patch.name=nameOf(p);one('cell',c.cell);one('email',c.email);one('emCell',c.emCell);if(c.emName!=null)patch.emName=c.emName;if(c.emRel!=null)patch.emRel=c.emRel;
      if(p.union!=null){if(p.kind==='crew')patch.crewUnion=p.union;else patch.castUnion=p.union}
      if(p.notes!=null)patch.notes=p.notes;if(p.sizes)patch.sizes=Object.assign({},o.sizes||{},p.sizes);
      if(p.drives){patch.license=p.drives!=='no';patch.driving=p.drives==='yes'?'Comfortable driving':p.drives==='nc'?'Not comfortable':''}
      if(p.roles&&p.roles.length)patch.crewRoles=[...new Set(p.roles.map(r=>r.title).filter(Boolean).concat(String(o.crewRoles||'').split(',').map(x=>x.trim()).filter(Boolean)))].join(', ');
      await ref.set(patch,{merge:true})}catch(e){}},800)}

  // ---------- People: Roster
  function rosterHTML(){const E=evalE();const ed=canEdit(),cc=canContact();
    const cast=castKs().map(k=>castPP(k));
    const dps=dpRoles().map(r=>dpPP(r));const crew=crewRoles(1);const ql=q.trim().toLowerCase();
    const m=p=>!ql||JSON.stringify([nameOf(p),p.role||'',(CAST[p.ck]||{}).ch||'',(p.roles||[]).map(r=>r.title+' '+r.dept)]).toLowerCase().includes(ql);
    const bgs=window.GroveCast?GroveCast.bgConfirmed():[];if(tab==='bg'&&!bgs.length)tab='cast';
    let h=`<div class="gp-top"><h1>People</h1><div class="gp-seg">${[['cast','Cast',cast.length],['dp','Featured Extras',dps.length]].concat(bgs.length?[['bg','Background',bgs.length]]:[],[['crew','Crew',new Set(crew.map(x=>x.p.id)).size]]).map(([k,l,n])=>`<button class="${tab===k?'on':''}" onclick="GrovePeople.tab('${k}')">${l} · ${n}</button>`).join('')}</div>
      <div class="sp"><input type="search" placeholder="Search name, role, character…" aria-label="Search people" value="${esc(q)}" oninput="GrovePeople.search(this.value)">
      ${ed&&tab!=='bg'?`<button class="gp-btn" onclick="GrovePeople.fromDir()">+ From People &amp; Vendors</button>${tab==='crew'?`<button class="gp-btn" onclick="GrovePeople.paste()">Paste a list</button>`:''}${tab==='crew'?`<button class="gp-btn o" onclick="GrovePeople.newCrew()">+ New person</button>`:''}`:''}</div></div>`;
    if(tab==='cast'){
      if(!cast.length)h+=`<div class="gp-empty">No cast yet. Cast members come from the script: tag them in Script Desk or the Schedule’s Scene Data.</div>`;
      else h+=`<div style="overflow-x:auto"><table class="gpt"><thead><tr>${ed?'<th style="width:18px"></th>':''}<th>ID</th><th>Character</th><th>Actor</th><th>Hired As</th><th>Union</th><th>Minor</th>${cc?'<th>Cell</th>':''}<th>Starts from</th><th>Working</th><th>Booking</th></tr></thead><tbody>${cast.filter(m).map(p=>{const c=CAST[p.ck]||{};const ct=contact(p.id);
        return `<tr class="r ${sel===p.id?'on':''}" data-id="${p.id}" onclick="GrovePeople.pick('${p.id}')" ${ed?`${c.lock?'':`draggable="true" ondragstart="GrovePeople.dragC('${esc(p.ck)}')" `}ondragover="event.preventDefault();this.classList.add('drop')" ondragleave="this.classList.remove('drop')" ondrop="GrovePeople.dropC(event,'${esc(p.ck)}')"`:''}>${ed?`<td>${c.lock?'':'<span class="grip">⋮⋮</span>'}</td>`:''}<td><b>${esc(castNo(p.ck))}</b></td><td><b>${esc(c.ch||'')}</b></td><td>${esc(nameOf(p))||'<i>Not cast yet</i>'}</td><td>${GroveHire.open(p.ck)?'<i>To choose</i>':GroveHire.ofCast(p.ck)}</td><td>${esc(p.union||'')}</td><td>${p.minor?`<span class="gp-minor">Minor${p.age?' · '+esc(p.age):''}</span>`:'—'}</td>${cc?`<td>${esc(phoneFor(p.id))}</td>`:''}<td>${esc(startLabel(p))}</td><td>${daysLabel(castDays(E,p.ck))}</td><td>${bookCell(p)}</td></tr>`}).join('')}</tbody></table></div>
        <div class="gp-note">Working days come from the Schedule. ${PROD&&PROD.sd?'Characters stay in step with the script.':''}</div>`}
    else if(tab==='dp'){
      if(!dps.length)h+=`<div class="gp-empty">No featured extras yet. Tag them as Featured Extras in Script Desk or the Schedule’s Scene Data.</div>`;
      else h+=`<div style="overflow-x:auto"><table class="gpt"><thead><tr><th>Role</th><th>Name</th><th>Hired As</th><th>Union</th><th>Minor</th>${cc?'<th>Cell</th>':''}<th>Starts from</th><th>Working</th><th>Booking</th></tr></thead><tbody>${dps.filter(m).map(p=>{const ct=contact(p.id);
        return `<tr class="r ${sel===p.id?'on':''}" onclick="GrovePeople.pick('${p.id}')"><td><b>${esc(p.role)}</b></td><td>${esc(p.name||'')||'<i>Not cast yet</i>'}</td><td>${GroveHire.ofRole(p.role)||'<i>To choose</i>'}</td><td>${esc(p.union||'')}</td><td>${p.minor?'<span class="gp-minor">Minor</span>':'—'}</td>${cc?`<td>${esc(phoneFor(p.id))}</td>`:''}<td>${esc(startLabel(p))}</td><td>${daysLabel(dpDays(E,p.role))}</td><td>${p.book?`<span class="gp-tag ${p.book==='Confirmed'?'':'o'}">${esc(bookW(p.book))}</span>`:''}</td></tr>`}).join('')}</tbody></table></div>`}
    else if(tab==='bg'){h+=`<div style="overflow-x:auto"><table class="gpt"><thead><tr><th>Role</th><th>Name</th><th>Minor</th>${cc?'<th>Cell</th>':''}<th>Starts from</th><th>Working</th><th>Booking</th></tr></thead><tbody>${bgs.filter(b=>!ql||(b.name+' '+b.role).toLowerCase().includes(ql)).map(b=>
        `<tr class="r" onclick="GroveCast.openRole('${esc(encodeURIComponent(b.rk).replace(/'/g,'%27'))}')"><td><b>${esc(b.role)}</b></td><td>${esc(b.name)}</td><td>${b.minor?'<span class="gp-minor">Minor</span>':'—'}</td>${cc?`<td>${esc(b.cell)}</td>`:''}<td>${esc(b.home)}</td><td>${daysLabel(b.days)}</td><td><span class="gp-tag">Confirmed</span></td></tr>`).join('')}</tbody></table></div>`}
    else{const rows=crew.filter(x=>m(x.p));
      if(!crew.length)h+=`<div class="gp-empty">No crew yet. ${ed?`<a onclick="GrovePeople.newCrew()">+ New person</a> · <a onclick="GrovePeople.fromDir()">+ From People &amp; Vendors</a> · <a onclick="GrovePeople.paste()">Paste a list</a>`:''}</div>`;
      else{const by={};rows.forEach(x=>{const d=x.r.dept||'OTHER';(by[d]=by[d]||[]).push(x)});
        for(const d in by)by[d].sort((a,b)=>((a.r.o??500+rank(a.r.title))-(b.r.o??500+rank(b.r.title)))||nameOf(a.p).localeCompare(nameOf(b.p)));
        h+=`<div style="overflow-x:auto"><table class="gpt"><thead><tr><th style="width:18px"></th><th>Title</th><th>Name</th><th>Union</th>${cc?'<th>Cell</th>':''}<th>Starts from</th><th>Drives</th><th>Booking</th></tr></thead><tbody>${deptOrder().filter(d=>by[d]).map(d=>
          `<tr class="dh" ${ed?`draggable="true" ondragstart="GrovePeople.dragD('${esc(d)}')" ondragover="event.preventDefault();this.classList.add('drop')" ondragleave="this.classList.remove('drop')" ondrop="GrovePeople.dropOn(event,'${esc(d)}',null)"`:''}><td colspan="${cc?8:7}">${ed?'<span class="grip">⋮⋮</span> ':''}${esc(d)}</td></tr>`+
          by[d].map(x=>{const p=x.p,ct=contact(p.id);return `<tr class="r ${sel===p.id?'on':''}" onclick="GrovePeople.pick('${p.id}')" ${ed?`draggable="true" ondragstart="GrovePeople.drag('${p.id}',${x.i})" ondragover="event.preventDefault();this.classList.add('drop')" ondragleave="this.classList.remove('drop')" ondrop="GrovePeople.dropOn(event,'${esc(d)}','${p.id}',${x.i})"`:''}><td>${ed?'<span class="grip">⋮⋮</span>':''}</td><td><b>${esc(x.r.title||'')}</b></td><td>${esc(nameOf(p))}</td><td>${esc(p.union||'')}</td>${cc?`<td>${esc(ct.cell||'')}</td>`:''}<td>${esc(startLabel(p))}</td><td>${esc((DRIVE.find(z=>z[0]===p.drives)||['',''])[1].replace('Has a license · ','').replace('Not set',''))}</td><td>${p.book?`<span class="gp-tag ${p.book==='Confirmed'?'':'o'}">${esc(p.book)}</span>`:''}</td></tr>`}).join('')).join('')}</tbody></table></div>
          ${ed?'<div class="gp-note">Drag departments and people into the order they print.</div>':''}`}}
    return h}

  // the record panel
  function personPanel(id){let p=get(id);if(!p){if(id.startsWith('pp~c')){const ck=Object.keys(CAST).find(k=>castId(k)===id);if(ck==null)return '';p=castPP(ck)}else if(id.startsWith('pp~d')){const r=dpRoles().find(x=>dpId(x)===id);if(!r)return '';p=dpPP(r)}else return ''}
    const ed=canEdit(),cc=canContact(),ce=canContactEdit(),ct=contact(id),E=evalE();const dis=ed?'':'disabled',cdis=ce?'':'disabled';
    const inp=(k,v,ph,c)=>`<input ${c?cdis:dis} value="${esc(v||'')}" placeholder="${esc(ph||'')}" oninput="GrovePeople.${c?'setC':'set'}('${id}','${k}',this.value)" onchange="GrovePeople.${c?'setC':'set'}('${id}','${k}',this.value,1)">`;
    const sl=(k,v,opts)=>`<select ${dis} onchange="GrovePeople.set('${id}','${k}',this.value,1)">${opts.map(o=>{const [a,b]=Array.isArray(o)?o:[o,o||'Not set'];return `<option value="${esc(a)}" ${(v||'')===a?'selected':''}>${esc(b)}</option>`}).join('')}</select>`;
    const f=(l,inner)=>`<div class="gp-f"><label>${l}</label>${inner}</div>`;
    const nameF=v=>inp('name',v,'Name').replace(/oninput="[^"]*"/,`oninput="GrovePeople.nameIn('${id}',this.value)"`).replace(/onchange="[^"]*"/,`onchange="GrovePeople.nameDone('${id}',this.value)"`);
    const c=CAST[p.ck]||{};const locked=!!(PROD&&PROD.sd);const nm=nameOf(p);
    // Hired As is set in Casting › Roles: shown here, a click opens it there
    const hireF=()=>`<div class="gp-fact">${GroveGo.fact(esc((p.kind==='cast'&&GroveHire.open(p.ck)?'':GroveHire.of(p))||'To choose'),{t:'people',p:'Casting',f:'select[aria-label="Hired as · '+(p.kind==='cast'?c.ch||'':p.role)+'"]',o:{run:['GroveCast.view','Roles']},title:'People › Casting'})}</div>`;
    let h=`<div class="gp-ph"><label class="gp-av" title="${p.photo?'Change picture':'Add a picture'}">${p.photo?`<img src="${p.photo}" alt="">`:esc((nm||'?').split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase())}${ed?`<input type="file" accept="image/*" hidden onchange="GrovePeople.photo('${id}',this.files[0])">`:''}</label><h2>${esc(nm||'New person')}</h2><button class="x" aria-label="Close" onclick="GrovePeople.pick(null)">✕</button></div>`;
    if(p.pv&&p.pvBy===(CFAccount.user()||{}).uid)h+=`<div class="gp-sec" style="font-size:12px;font-weight:700">From your People &amp; Vendors · changes here update it there too</div>`;
    if(p.photo&&ed)h+=`<div class="gp-sec" style="padding-top:6px;padding-bottom:6px"><a onclick="GrovePeople.set('${id}','photo','',1)">Remove picture</a></div>`;
    h+=`<div class="gp-sec"><h3>${p.kind==='cast'?'Cast':p.kind==='dp'?'Featured Extra':'Crew'}</h3><div class="gp-g">`;
    if(p.kind==='cast')h+=f('Cast ID',`<input ${ed&&!c.lock?'':'disabled'} inputmode="numeric" value="${esc(castNo(p.ck))}" aria-label="Cast ID" onchange="GrovePeople.castNoSet('${esc(p.ck)}',this.value)">`)+f('Character',locked?`<div class="lk"><span>${esc(c.ch||'')}</span></div><div class="gp-sm">Edit in Script Desk</div>`:`<input ${dis} value="${esc(c.ch||'')}" onchange="GrovePeople.castMeta('${esc(p.ck)}','ch',this.value)">`)+f('Actor',nameF(p.name||c.actor))+f('Hired As',hireF());
    else if(p.kind==='dp')h+=f('Role',`<div class="lk"><span>${esc(p.role)}</span></div>`)+f('Name',nameF(p.name))+f('Hired As',hireF());
    else h+=`<div style="grid-column:span 2">${f('Name',nameF(p.name))}</div>`;
    h+=f('Preferred name',inp('pref',p.pref,''))+f('Credit Name',inp('credit',p.credit,''))+f('Pronouns',inp('pronouns',p.pronouns,''));
        // 1.8 (People 2): while Casting is still casting the role, the booking is Casting's; once confirmed it's typed here
    const cb=window.GroveCast&&GroveCast.bookOf?GroveCast.bookOf(p):null;
    h+=f('Union status',sl('union',p.union,p.kind==='crew'?CREW_UNION:CAST_UNION))+f('Booking',cb&&window.GroveGo?`<div class="gp-fact">${GroveGo.fact(esc(cb.txt),cb.dest)}</div>`:sl('book',p.book,BOOK.map(b=>b==='Offer out'?[b,'Offer Out']:b)).replace(`GrovePeople.set('${id}','book',this.value,1)`,`GrovePeople.book('${id}',this.value)`))+`</div>`;
    // roles (one person, several jobs)
    if(p.kind==='crew'||(p.roles&&p.roles.length)){h+=`<div style="margin-top:10px"><label style="display:block;font-size:11px;font-weight:900;margin-bottom:4px">DEPARTMENT · TITLE</label>${(p.roles||[]).map((r,i)=>`<div class="gp-role"><input list="gpDepts" ${dis} value="${esc(r.dept||'')}" placeholder="Department" onchange="GrovePeople.role('${id}',${i},'dept',this.value)"><input ${dis} value="${esc(r.title||'')}" placeholder="Title" onchange="GrovePeople.role('${id}',${i},'title',this.value)">${ed&&(p.roles.length>1||p.kind!=='crew')?`<button class="gp-x" aria-label="Remove role" onclick="GrovePeople.roleDel('${id}',${i})">✕</button>`:'<span></span>'}</div>`).join('')}${ed?`<a onclick="GrovePeople.roleAdd('${id}')">+ another role</a>`:''}<datalist id="gpDepts">${DEPTS.map(d=>`<option>${d}</option>`).join('')}</datalist></div>`}
    else if(ed)h+=`<div style="margin-top:8px"><a onclick="GrovePeople.roleAdd('${id}')">+ Also on the crew</a></div>`;
    h+=`</div>`;
    if(p.kind==='crew'&&nm&&window.GroveClear&&GroveClear.memoSt&&H()&&H().canSee('clear')){const m=GroveClear.memoSt(id);
      h+=`<div class="gp-sec"><h3>Paperwork</h3><div class="gp-pw" role="button" tabindex="0" onclick="GroveClear.open('Releases','clr~dm~${id}')" onkeydown="if(event.key==='Enter')GroveClear.open('Releases','clr~dm~${id}')"><span>Deal memo</span><span class="gp-st s${m.n}">${esc(m.label)}</span>${m.on?`<span>${esc(fmtOn(m.on))}</span>`:''}<span class="go">Open</span></div></div>`}
    // contact
    if(cc){h+=`<div class="gp-sec"><h3>Contact <span class="gp-conf" style="margin-left:6px">Production staff only</span></h3><div class="gp-g">${f('Cell',inp('cell',ct.cell,'','c'))}${f('Email',inp('email',ct.email,'','c'))}${p.kind!=='crew'?f('Agent / Manager',inp('agent',agentOf(p),'','c')):''}${f('Emergency contact',inp('emName',ct.emName,'Name','c'))}${f('Relation',inp('emRel',ct.emRel,'','c'))}<div style="grid-column:span 2">${f('Emergency contact cell',inp('emCell',ct.emCell,'','c'))}</div></div></div>`}
    // minor
    const isN=()=>{try{return GroveShell.isNYU()}catch(x){return false}};
    // NYU productions: the Task List's crew columns (agreed Dec 13, NYU forms)
    try{if(GroveShell.isNYU()){const so=(k,L)=>`<select ${canEdit()?'':'disabled'} aria-label="${k==='nyuAff'?'NYU affiliation':'NYU safety training'}" onchange="GrovePeople.set('${id}','${k}',this.value,1)">${['',...L].map(x=>`<option value="${x}" ${(p[k]||'')===x?'selected':''}>${x||'Not set'}</option>`).join('')}</select>`;
      h+=`<div class="gp-sec"><h3>NYU</h3><div class="gp-g">${f('NYU affiliation',so('nyuAff',['NYU Student','NYU Alumnus','Non-NYU']))}${f('NYU safety training',so('nyuTr',['Completed','Incomplete','Non-NYU']))}${cc&&p.nyuAff!=='Non-NYU'?f('NYU ID',inp('nyuId',ct.nyuId,'','c')):''}</div></div>`}}catch(x){}
    h+=`<div class="gp-sec"><h3>Minor</h3><div class="gp-g">${f('Under 18',sl('minor',p.minor?'y':'',[['','No'],['y','Yes']]).replace(`GrovePeople.set('${id}','minor',this.value,1)`,`GrovePeople.set('${id}','minor',this.value==='y',1)`))}${p.minor?f('Age',inp('age',p.age,'')):'<span></span>'}
      ${p.minor?`${cc?f('Date of birth',inp('dob',ct.dob,'','c').replace('<input ','<input type="date" ').replace(/ oninput="[^"]*"/,''))+'<span></span>'+f('Parent / guardian',inp('gName',ct.gName,'Name','c'))+f('Relationship',inp('gRel',ct.gRel,'e.g. Mother','c'))+f('Guardian cell',inp('gCell',ct.gCell,'','c'))+f('Guardian email',inp('gEmail',ct.gEmail,'','c')):''}<div style="grid-column:span 2">${f('On set with them',inp('onset',p.onset,'Who stays with them on set'))}</div>${isN()?`<label style="grid-column:span 2;display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" style="width:auto" ${p.schOut?'checked':''} ${dis} onchange="GrovePeople.set('${id}','schOut',this.checked,1)"> School Is Out</label>`:''}`:''}</div></div>`;
    // travel
    const st=p.start||{m:'hood'};
    h+=`<div class="gp-sec"><h3>Travel</h3><div class="gp-f"><label>Starts from</label><div class="gp-seg" style="margin-bottom:6px">${[['hood','Neighborhood'],['addr','Address']].map(([k,l])=>`<button ${dis} class="${(st.m||'hood')===k?'on':''}" onclick="GrovePeople.set('${id}','start.m','${k}',1)">${l}</button>`).join('')}</div>
      ${(st.m||'hood')==='addr'?(cc?`<input ${cdis} value="${esc(ct.addr||'')}" placeholder="Street address" oninput="GrovePeople.setC('${id}','addr',this.value)" onchange="GrovePeople.setC('${id}','addr',this.value,1)"><div class="gp-sm">Private: only people who can see contact info see the address.</div>`:`<div class="lk"><span>Home address (private)</span></div>`)
        :`<input ${dis} value="${esc(st.v||'')}" placeholder="e.g. Fort Greene, BK" oninput="GrovePeople.set('${id}','start.v',this.value)" onchange="GrovePeople.set('${id}','start.v',this.value,1)">`}<div class="gp-sm">The usual start point. A day can differ in Travel.</div></div>
      <div class="gp-f" style="margin-top:8px"><label>Driving</label>${sl('drives',p.drives,DRIVE)}</div></div>`;
    // notes + sizes
    h+=`<div class="gp-sec">${f('Notes (dietary, allergies)',`<textarea ${dis} rows="2" oninput="GrovePeople.set('${id}','notes',this.value)" onchange="GrovePeople.set('${id}','notes',this.value,1)">${esc(p.notes||'')}</textarea>`)}</div>`;
    // 1.8 (People 32): one set of conflicts per person, here; Casting's Free / Conflict and the Schedule read and write it
    if(p.kind!=='crew'&&typeof avSec==='function'){const L=avOf(p);let a=avSec(`GrovePeople.avBox('${id}')`,L,nm||'They').replace('<div class="sec"><h3>Availability</h3>','<div class="gp-sec gp-avs" id="gpp-av"><h3>Availability</h3>');
      if(String(p.conf||'').trim())a=a.replace('<div class="avadd">',`<div class="avrow"><b>${esc(p.conf)}</b>${ed?`<button class="lnk" onclick="GrovePeople.set('${id}','conf','',1)">Remove</button>`:''}</div><div class="avadd">`);
      if(!ed)a=a.replace(/<div class="avadd">[\s\S]*$/,'</div>').replace(/<button class="lnk"[^>]*>Remove<\/button>/g,'');h+=a}
    if(p.kind!=='crew')h+=`<div class="gp-sec"><div class="gp-g">${f('Special skills',`<input ${dis} value="${esc(p.skills||'')}" onchange="GrovePeople.set('${id}','skills',this.value,1)">`)}</div></div>`;
    if(p.kind!=='crew'){const s=p.sizes||{};const sum=SIZES.filter(([k])=>s[k]).map(([k,l])=>l+' '+s[k]).join(' · ');
      h+=`<div class="gp-sec"><details class="gp-sz" ${window._gpSz===id?'open':''} ontoggle="window._gpSz=this.open?'${id}':null"><summary>Sizes ${window._gpSz===id?'▾':'▸'} <span style="font-weight:700;margin-left:6px">${esc(sum)}</span></summary><div class="gp-g">${SIZES.map(([k,l])=>f(l,`<input ${dis} value="${esc(s[k]||'')}" onchange="GrovePeople.set('${id}','size.${k}',this.value,1)">`)).join('')}</div></details></div>`}
    // on this production
    const ds=p.kind==='cast'?castDays(E,p.ck):p.kind==='dp'?dpDays(E,p.role):Object.keys(DAYS).filter(d=>!((((H().get('trv~'+d)||{}).d||{}).ppl||{})[id]||{}).off);
    h+=`<div class="gp-sec"><h3>On this production</h3><div style="font-size:12.5px;line-height:1.6">Working: ${daysLabel(ds)}${p.kind!=='crew'?' (from the Schedule)':''}</div></div>`;
    if(ed&&p.kind==='crew')h+=`<div class="gp-sec"><button class="gp-btn" onclick="GrovePeople.del('${id}',this)">Remove from this production</button></div>`;
    return h}

  function roleSet(id,i,k,v){id=mainId(id);const p=get(id)||{id,kind:'crew'};const t0=((p.roles||[])[i]||{}).title;p.roles=(p.roles||[]).slice();p.roles[i]=Object.assign({},p.roles[i]||{},{[k]:k==='dept'?String(v).toUpperCase():v});put(p);if(k==='title'&&v!==t0)jobBack(id,p.roles);pvSync(p);render()}
  function roleAdd(id){id=mainId(id);let p=get(id);if(!p){if(id.startsWith('pp~c')){const ck=Object.keys(CAST).find(k=>castId(k)===id);p=castPP(ck)}else p=dpPP(dpRoles().find(x=>dpId(x)===id)||'')}p.roles=(p.roles||[]).concat([{dept:'',title:''}]);put(p);render()}
  function roleDel(id,i){id=mainId(id);const p=get(id);if(!p)return;const r=(p.roles||[])[i];p.roles=(p.roles||[]).filter((_,j)=>j!==i);inOne(()=>{put(p);if(!p.roles.some(x=>r&&nfix(x.title)===nfix(r.title)))jobLeft(id,p,r)});render()}
  // CR25: someone typed as crew in another tool. Whoever already has that name is the same person (one who left comes back); otherwise they're
  // added with the title given. Returns their id, or '' when People can't be changed by this person
  function crewNamed(name,title,dept){const nm=String(name||'').trim();if(!nm)return '';const hit=window.GrovePeople.all().find(p=>nfix(nameOf(p))===nfix(nm)||nfix(p.name)===nfix(nm));if(hit)return hit.id;if(!canEdit())return '';
    const q={id:'pp~'+GroveData.newId(),kind:'crew',name:nm,roles:[{dept:dept||'PRODUCTION',title:title||''}]};const g=goneCrew(nm);if(g){crewBack(g,q);return g}put(q);return q.id}
  function newCrew(o){if(!canEdit())return;const id='pp~'+GroveData.newId();const p=Object.assign({id,kind:'crew',roles:[{dept:'',title:''}]},o||{});if(String(p.name||'').trim())put(p);else DRAFT={p};sel=id;tab='crew';render();
    setTimeout(()=>{const n=document.querySelector('#pp .gp-f input');if(n)n.focus()},30);return id}
  function del(id,btn){if(DRAFT&&DRAFT.p.id===id){DRAFT=null;sel=null;render();return}if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove? Click again';return}leave(id,1);sel=null;render()}
  async function photo(id,file){if(!file)return;try{const b=await createImageBitmap(file,{imageOrientation:'from-image'});const L=360,k=L/Math.min(b.width,b.height);
      const c=document.createElement('canvas');c.width=c.height=L;const x=c.getContext('2d');x.drawImage(b,(L-b.width*k)/2,(L-b.height*k)/2,b.width*k,b.height*k);
      set(id,'photo',c.toDataURL('image/jpeg',0.86),1)}catch(e){toast('This picture can’t be opened here. Save it as JPG or PNG and try again.')}}

  // drag to print order
  function dropOn(ev,dept,targetId,ti){ev.preventDefault();document.querySelectorAll('.gpt tr.drop').forEach(x=>x.classList.remove('drop'));
    if(dragDept){const o=deptOrder().filter(d=>d!==dragDept);const at=o.indexOf(dept);o.splice(at<0?o.length:at,0,dragDept);const h=H();h.put('ppcfg',{t:'ppcfg',ar:'people',w:['people'],d:Object.assign(cfg(),{depts:o})});dragDept=null;render();return}
    if(!dragId)return;const [pid,pi]=dragId;dragId=null;const all=crewRoles(1).filter(x=>(x.r.dept||'OTHER')===dept).sort((a,b)=>((a.r.o??500+rank(a.r.title))-(b.r.o??500+rank(b.r.title))));
    const mv=crewRoles(1).find(x=>x.p.id===pid&&x.i===pi);if(!mv)return;const L=all.filter(x=>!(x.p.id===pid&&x.i===pi));let at=targetId?L.findIndex(x=>x.p.id===targetId&&x.i===ti):0;if(at<0)at=L.length;L.splice(at,0,mv);
    if((mv.r.dept||'OTHER')!==dept)mv.r.dept=dept==='OTHER'?'':dept;
    const touched=new Map();L.forEach((x,n)=>{const p=touched.get(x.p.id)||get(x.p.id);p.roles=(p.roles||[]).slice();p.roles[x.i]=Object.assign({},p.roles[x.i],{o:n},x===mv?{dept:mv.r.dept}:{});touched.set(p.id,p)});
    touched.forEach(p=>put(p));render()}

  // add from your People & Vendors (several at once)
  let DIR=null;
  async function loadDir(){const col=CFAccount.collection('grove');if(!col)return {};try{const s=await col.where('kind','==','pv').get();const o={};s.docs.forEach(d=>o[d.id.slice(3)]=d.data());return o}catch(e){return {}}}
  async function fromDir(){if(!canEdit())return;const b=modal(`<h2>Add from People &amp; Vendors</h2><p>Loading…</p>`);DIR=await loadDir();
    const used=new Set(recs().map(p=>p.pv).filter(Boolean));const want=tab==='crew'?o=>o.type!=='vendor':o=>o.type!=='vendor';
    const L=Object.entries(DIR).filter(([id,o])=>want(o)&&!used.has(id)).sort((a,b)=>(a[1].name||'').localeCompare(b[1].name||''));
    const castOpts='<option value="">Choose</option>'+castKs().filter(k=>!nameOf(castPP(k))).map(k=>`<option value="${esc(k)}">${esc(castNo(k))} · ${esc(CAST[k].ch||'')}</option>`).join('');
    const dpOpts='<option value="">Choose</option>'+dpRoles().filter(r=>!nameOf(dpPP(r))).map(r=>`<option value="${esc(r)}">${esc(r)}</option>`).join('');
    b.innerHTML=`<h2>Add from People &amp; Vendors</h2><p>${tab==='cast'?'Tick who to add and pick the character they play.':tab==='dp'?'Tick who to add and pick their role.':'Tick everyone to add to the crew.'}</p>
      <div class="gp-pick">${L.map(([id,o])=>`<label><input type="checkbox" data-pv="${id}" onchange="GrovePeople.dirPick(this)"><span><b>${esc(o.name||'Unnamed')}</b> ${o.crewRoles?'· '+esc(o.crewRoles):''}${o.cast&&!o.crew?' · Cast':''}</span>${tab==='cast'?`<select data-as="${id}" onclick="event.preventDefault();event.stopPropagation()" onchange="GrovePeople.dirPick(this)">${castOpts}</select>`:tab==='dp'?`<select data-as="${id}" onclick="event.preventDefault();event.stopPropagation()" onchange="GrovePeople.dirPick(this)">${dpOpts}</select>`:''}</label>`).join('')||'<div style="padding:14px">Everyone in your People &amp; Vendors is already on this production, or it’s empty.</div>'}</div>
      <div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GrovePeople.addDir()">Add</button></div>`}
  // a character goes to one person: ticking someone gives them the next open one, and one that's taken can't be picked again
  function dirPick(el){const A=[...document.querySelectorAll('#mdl select[data-as]')];if(!A.length)return;const boxOf=s=>document.querySelector(`#mdl [data-pv="${s.dataset.as}"]`);
    if(el.matches('[data-pv]')){const s=A.find(x=>x.dataset.as===el.dataset.pv);if(!el.checked)s.value='';else if(!s.value){const used=new Set(A.map(x=>x.value).filter(Boolean));const o=[...s.options].find(x=>x.value&&!used.has(x.value));if(o)s.value=o.value;else{el.checked=false;toast(tab==='cast'?'Every character has an actor':'Every role has someone')}}}
    else boxOf(el).checked=!!el.value;
    const used=new Map(A.filter(x=>x.value).map(x=>[x.value,x]));for(const s of A)for(const o of s.options)o.disabled=!!o.value&&used.has(o.value)&&used.get(o.value)!==s}
  function addDir(){const taken=new Set();const u=CFAccount.user();const picks=[...document.querySelectorAll('#mdl [data-pv]:checked')];let n=0;
    for(const x of picks){const pv=x.dataset.pv,o=DIR[pv]||{};const as=(document.querySelector(`#mdl [data-as="${pv}"]`)||{}).value;
      if(tab!=='crew'){if(!as||taken.has(as)||nameOf(tab==='cast'?castPP(as):dpPP(as)))continue;taken.add(as)}
      const cur=a=>{const v=(a||[]).find(y=>y.cur)||(a||[])[0];return v?v.v:''};
      // someone else was in the role: they left
      if(tab!=='crew'){const id=tab==='cast'?castId(as):dpId(as||'');const was=as!=null&&nameOf(get(id)||(tab==='cast'?castPP(as):null));if(as!=null&&o.name&&!sameName(was||'',o.name))recast(id,was||'',o.name)}
      let p;if(tab==='cast'){if(as==null)continue;p=Object.assign(get(castId(as))||castPP(as),{name:o.name||'',union:o.castUnion||''});if(CAST[as])CAST[as].actor=o.name||CAST[as].actor}
      else if(tab==='dp'){if(!as)continue;p=Object.assign(get(dpId(as))||dpPP(as),{name:o.name||'',union:o.castUnion||''})}
      else{const t=String(o.crewRoles||'').split(',')[0].trim();p={id:'pp~'+GroveData.newId(),kind:'crew',name:o.name||'',union:o.crewUnion||'',roles:[{dept:'',title:t}]}}
      if(o.photo&&!p.photo)p.photo=o.photo;Object.assign(p,{pv,pvBy:u&&u.uid,notes:o.notes||p.notes||'',sizes:o.sizes||p.sizes,drives:o.license?(o.driving==='Comfortable driving'?'yes':o.driving?'nc':'yes'):(o.license===false?'no':p.drives)});
      if(tab==='crew'){const g=goneCrew(p.name,pv,u&&u.uid);if(g){crewBack(g,p);p=Object.assign({},get(g))}else put(p)}else put(p);const a=(o.address||[]).find(y=>y.cur)||(o.address||[])[0];
      if(canContactEdit())H().sensPut(p.id,'contact',Object.assign({},contact(p.id),{cell:cur(o.cell),email:cur(o.email),emName:o.emName||'',emRel:o.emRel||'',emCell:cur(o.emCell)},a&&a.v?{addr:a.v}:{}));n++}
    if(tab==='cast')saveSoon();closeModal();render();if(n)toast(`${n} added`)}
  function paste(){if(!canEdit())return;modal(`<h2>Paste a list</h2><p>One person per line: name, then title. Department is optional after a second comma.<br>e.g. <b>Jo Kim, Gaffer, ELECTRIC</b></p>
    <textarea id="gpPaste" rows="10" style="width:100%;font:inherit;font-size:13px;border:1.5px solid #c9c0b0;padding:8px;box-sizing:border-box"></textarea>
    <div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GrovePeople.pasteGo()">Add</button></div>`)}
  function pasteGo(){const t=(document.getElementById('gpPaste')||{}).value||'';let n=0;t.split('\n').map(x=>x.trim()).filter(Boolean).forEach(l=>{const [nm,title,dept]=l.split(/\s*[,\t]\s*/);if(!nm)return;
      const q={id:'pp~'+GroveData.newId(),kind:'crew',name:nm,roles:[{dept:(dept||'').toUpperCase(),title:title||''}]};const g=goneCrew(nm);if(g)crewBack(g,q);else put(q);n++});closeModal();tab='crew';render();if(n)toast(`${n} added`)}

  // ---------- People: Contact List (printable)
  // departments in the call sheet's order until she drags them into her own
  function clOrder(){const o=deptOrder();if(cfg().depts.length||!window.GroveSheets||!GroveSheets.crewCols)return o;try{const CC=GroveSheets.crewCols(GroveSheets.lay(),[]);const q=CC.left.concat(CC.right);return o.slice().sort((a,b)=>((q.indexOf(a)+1)||99)-((q.indexOf(b)+1)||99))}catch(x){return o}}
  function contactRows(){const out=[];const cc=canContact();
    castKs().forEach(k=>{const p=castPP(k);if(!nameOf(p))return;const c=contact(p.id);out.push({g:'CAST',a:`${castNo(k)} · ${(CAST[k]||{}).ch||''}`,n:nameOf(p),cell:phoneFor(p.id),email:p.minor&&c.gEmail?`${c.gEmail} (guardian)`:c.email||''})});
    dpRoles().forEach(r=>{const p=dpPP(r);if(!p.name)return;const c=contact(p.id);out.push({g:'FEATURED EXTRAS',a:r,n:p.name,cell:phoneFor(p.id),email:p.minor&&c.gEmail?`${c.gEmail} (guardian)`:c.email||''})});
    const cr=crewRoles();const by={};cr.forEach(x=>{(by[x.r.dept||'OTHER']=by[x.r.dept||'OTHER']||[]).push(x)});
    clOrder().forEach(d=>(by[d]||[]).sort((a,b)=>((a.r.o??500+rank(a.r.title))-(b.r.o??500+rank(b.r.title)))).forEach(x=>{const c=contact(x.p.id);out.push({g:d,a:x.r.title||'',n:nameOf(x.p),cell:c.cell||'',email:c.email||''})}));
    if(!cc)out.forEach(r=>{r.cell='';r.email=''});return out}
  function contactTable(rows,pr){let g=null;return `<table class="gpt ${pr?'gpprt':''}"><thead><tr><th style="width:28%">Role</th><th style="width:26%">Name</th><th style="width:18%">Cell</th><th>Email</th></tr></thead><tbody>${rows.map(r=>{let s='';if(r.g!==g){g=r.g;s=`<tr class="dh"><td colspan="4">${esc(g)}</td></tr>`}return s+`<tr><td><b>${esc(r.a)}</b></td><td>${esc(r.n)}</td><td>${esc(r.cell)}</td><td>${esc(r.email)}</td></tr>`}).join('')}</tbody></table>`}
  function contactHTML(){const rows=contactRows();const cc=canContact();
    return `<div class="gp-top"><h1>Contact List</h1><span class="gp-conf">Production staff only</span><div class="sp">${rows.length?`${GroveHouse.toggles(['conf','markH'])}<button class="gp-btn o" onclick="GrovePeople.printCL()">Print or save as PDF</button>`:''}</div></div>
      ${!cc?`<div class="gp-note" style="margin:0 0 10px">You can see names and roles. Phone numbers and emails are for production staff.</div>`:''}
      ${rows.length?contactTable(rows):`<div class="gp-empty">No one with a name yet. Add people in Roster.</div>`}`}
  // Cast, Crew, then who to call about each location and each vendor this production uses
  function clSrc(){const rows=contactRows(),cc=canContact(),T=v=>String(v||'').trim(),up=GroveHouse.tc;
    const cast=rows.filter(r=>r.g==='CAST').concat(rows.filter(r=>r.g==='FEATURED EXTRAS').map(r=>Object.assign({},r,{g:'Featured Extras'}))).map(r=>r.g==='CAST'?Object.assign({},r,{g:''}):r);
    const crew=rows.filter(r=>r.g!=='CAST'&&r.g!=='FEATURED EXTRAS').map(r=>Object.assign({},r,{g:up(r.g)}));
    const locs=locNames().map(n=>{const o=LOCS[n]||{},w=ownerOf(o);return {a:n,sm:T(o.address),n:w.n,cell:cc?w.p:'',email:cc?w.em:''}});
    const used=new Set();try{GroveBB.vendorNames().forEach(v=>used.add(T(v)))}catch(x){}try{GroveNeeds.all().forEach(n=>{if(!n.cut&&T(n.from))used.add(T(n.from))})}catch(x){}
    const vend=[...used].map(n=>GroveHouse.vendor(n)).filter(v=>v&&(v.contact||v.phone||v.email)).sort((a,b)=>a.n.localeCompare(b.n)).map(v=>({a:v.n,sm:v.type,n:v.contact,cell:cc?v.phone:'',email:cc?v.email:''}));
    const h=GroveHouse.contact({secs:[{n:'Cast',r:cast},{n:'Crew',r:crew},{n:'Locations',first:'Location',r:locs},{n:'Vendors',first:'Vendor',r:vend}]});
    const w=wmCfgB();return {h,sel:[['cl','Contact List']],opt:{bw:!!w.bw,prep:''},file:groveFile('Contact List')}}

  // ---------- Locations: Shooting Locations
  // People 65 (fix-1 1.8, Dec 15 + Dec 20): Scouting owns a place until it's locked; Shooting Locations lists locked places only
  const isLocked=n=>((LOCS||{})[n]||{}).stage==='Locked';
  function locNames(){return Object.keys(LOCS).filter(isLocked).sort((a,b)=>a.localeCompare(b))}
  // a place not locked opens in Scouting, its home until then
  function pickLoc(n){if(n&&!isLocked(n)&&window.GroveScout&&GroveScout.candOf){const id=GroveScout.candOf(n);if(id){GroveScout.rep(id);return}}locSel2=n;render()}
  function locScs(n){return Object.keys(S).filter(k=>S[k].loc===n).sort((a,b)=>(parseFloat(a)||0)-(parseFloat(b)||0))}
  function locDays(E,n){return Object.keys(E.L).filter(d=>E.L[d].rows.some(r=>r.t==='STRIP'&&S[r.sc]&&S[r.sc].loc===n))}
  const LQ=()=>{const h=H();const r=h&&h.get('locq');return (r&&r.d&&r.d.q)||[]};
  function setLQ(q){const h=H();if(h)h.put('locq',{t:'locq',ar:'base',w:['loc','sched'],d:{q}})}
  const relTag=v=>v==='Signed'?'<span class="gp-tag">Signed</span>':v==='Sent'?'<span class="gp-tag o">Sent</span>':'<span class="gp-tag o">Not signed</span>';
  function locsHTML(){const E=evalE();const ql=locQ.trim().toLowerCase();const L=locNames().filter(n=>!ql||(n+' '+JSON.stringify(LOCS[n]||{})).toLowerCase().includes(ql));const ed=canLoc();
    let h=`<div class="gp-top"><h1>Shooting Locations</h1><div class="sp"><input type="search" placeholder="Search…" aria-label="Search locations" value="${esc(locQ)}" oninput="GrovePeople.locSearch(this.value)">${ed?`<button class="gp-btn o" onclick="GrovePeople.newLoc()">+ New location</button>`:''}</div></div>`;
    const wait=LQ();if(wait.length)h+=`<div class="gp-note" style="margin:0 0 10px">${wait.length} scene change${wait.length===1?'':'s'} waiting on the Schedule.</div>`;
    if(!L.length)return h+`<div class="gp-empty">No locations yet. ${ed?'<a onclick="GrovePeople.newLoc()">+ New location</a>':''}</div>`;
    h+=`<div style="overflow-x:auto"><table class="gpt"><thead><tr><th>Location</th><th>Stage</th><th>Sets</th><th>Days</th><th>Address</th><th>Holding / Bathroom</th><th>Nearest hospital</th><th>Parking / Transit</th><th>Release</th></tr></thead><tbody>${L.map(n=>{const o=LOCS[n]||{};const sets=[...new Set(locScs(n).map(k=>S[k].set))];
      return `<tr class="r ${locSel2===n?'on':''}" data-n="${esc(n)}" onclick="GrovePeople.pickLoc(this.dataset.n)"><td><b>${esc(n)}</b></td><td>${o.stage?`<span class="gp-tag ${o.stage==='Locked'?'f':o.stage==='Dropped'?'':'o'}">${esc(o.stage)}</span>`:''}</td><td style="font-size:11.5px">${sets.map(esc).join(' · ')}</td><td>${daysLabel(locDays(E,n))}</td><td>${esc(o.address||'')}</td><td>${esc([o.holding,o.bath].filter(Boolean).join(' / '))}</td><td>${esc(o.hosp||'')}</td><td>${esc([o.parking,o.trains].filter(Boolean).join(' · '))}</td><td>${relTag(o.rel)}</td></tr>`}).join('')}</tbody></table></div>
      <div class="gp-note">A location is a real place; a set is the script’s slugline. One location can hold several sets. Days come from the Schedule. Internal notes never print.</div>`;
    return h}
  function locPanelHTML(n){const o=LOCS[n]||{};const ed=canLoc();const dis=ed?'':'disabled';const E=evalE();const N=JSON.stringify(n).replace(/"/g,'&quot;');
    const inp=(k,ph)=>`<input id="gpl-${k}" ${dis} value="${esc(o[k]||'')}" placeholder="${esc(ph||'')}" oninput="GrovePeople.locSet(${N},'${k}',this.value)" onchange="GrovePeople.locSet(${N},'${k}',this.value,1)">`;
    const f=(l,inner)=>`<div class="gp-f"><label>${l}</label>${inner}</div>`;const wait=LQ();
    const scs=locScs(n);const waitIn=wait.filter(x=>x.to===n),waitOut=wait.filter(x=>x.from===n);
    let h=`<div class="gp-ph"><h2>${esc(n)}</h2><button class="x" aria-label="Close" onclick="GrovePeople.pickLoc(null)">✕</button></div>
    <div class="gp-sec"><div class="gp-g">${f('Name',`<input id="gpl-name" ${dis} value="${esc(n)}" onchange="GrovePeople.locRename(${N},this.value)">`)}${f('Stage',(()=>{const cid=window.GroveScout&&GroveScout.candOf?GroveScout.candOf(n):null;const t=esc(o.stage||'Not set');return `<div class="gp-fact">${cid&&window.GroveGo?GroveGo.fact(t,{t:'loc',p:'Scouting',f:'.sc-steps button.on',o:{run:['GroveScout.rep',cid]},title:'Scouting'}):t}</div>`})())}</div></div>
    <div class="gp-sec"><h3>On the call sheet</h3>${f('Address',inp('address'))}${(x=>x?`<div style="height:8px"></div>${f('City',x)}`:'')(window.GroveSun?GroveSun.cityBox(n,!ed):'')}<div style="height:8px"></div>${f('Map link',inp('map','https://…'))}<div style="height:8px"></div>
      <div class="gp-g">${f('Holding',inp('holding'))}${f('Bathroom',inp('bath'))}</div><div style="height:8px"></div><div class="gp-g">${f('Nearest hospital',inp('hosp','Name · address'))}${miBox(N,n,'hosp','Miles to the hospital')}${f('Fire station',inp('fire','Name · address'))}${miBox(N,n,'fire','Miles to the fire station')}${f('Police station',inp('police','Name · address'))}${miBox(N,n,'police','Miles to the police station')}${(()=>{try{return GroveShell.isNYU()?miBox(N,n,'nyc','Miles from NYC')+'<span></span>':''}catch(x){return ''}})()}</div><div style="height:8px"></div><div class="gp-g">${f('Parking',inp('parking'))}${f('Nearest trains',inp('trains','Lines · station'))}</div></div>
    <div class="gp-sec"><h3>Owner &amp; release</h3><div class="gp-g">${(()=>{const w=ownerOf(o);const oi=(k,l,ty)=>f(l,`<input id="gpl-own${k}" ${dis} ${ty?`type="${ty}"`:''} value="${esc(w[k]||'')}" onchange="GrovePeople.ownSet(${N},'${k}',this.value,1)">`);return oi('n','Owner')+oi('p','Owner phone','tel')+oi('em','Owner email','email')})()}${f('Hours',inp('hours'))}${(()=>{const R=window.GroveClear&&GroveClear.locRel?GroveClear.locRel(n):null;return R?f('Location release',`<div class="gp-fact">${GroveGo.fact(esc(R.txt),R.dest)}</div>`):''})()}${window.GroveCosts?GroveCosts.feeHTML(n):''}</div></div>
    ${(()=>{let P=[];try{P=window.GroveClear&&GroveBoard.handle().canSee('clear')?GroveClear.permitsFor(n):[]}catch(x){}return P.length?`<div class="gp-sec"><h3>Permits</h3>${P.map(p=>`<div style="font-size:12.5px;line-height:1.8"><a onclick="GroveShell.tool('clear','Permits');GroveClear.ppick('${p.id}')"><b>${esc(p.n)}</b></a>${p.by?' · '+esc(p.by):''} <span class="gp-tag${p.st==='Approved'?'':' o'}">${esc(p.st)}</span></div>`).join('')}</div>`:''})()}
    ${(()=>{try{if(!GroveShell.isNYU()||!window.GrovePB)return '';const pm=GrovePB.permOf(n);return `<div class="gp-sec"><h3>NYU</h3><div class="gp-g">${f('Permission type',`<select ${dis} aria-label="Permission type" onchange="GrovePeople.locSet(${N},'perm',this.value,1)">${GrovePB.PERM.map(x=>`<option ${x===pm?'selected':''}>${esc(x)}</option>`).join('')}</select>`)}${f('Power',`<label style="display:flex;gap:6px;align-items:center;font-weight:700"><input type="checkbox" ${dis} ${o.pwr?'checked':''} onchange="GrovePeople.locSet(${N},'pwr',this.checked?1:'',1)"> Uses the location’s power</label>`)}</div></div>`}catch(x){return ''}})()}
    ${typeof avSec==='function'?`<div class="gp-avl" id="gpl-av">${avSec(`LOCS['${String(n).replace(/\\/g,'\\\\').replace(/'/g,"\\'")}']`,(o.av||[]),n).replace('<div class="sec">','<div class="gp-sec">').replace(/onclick="LOCS/g,canLoc()?'onclick="LOCS':'disabled data-x="').replace(/<button class="btn sm or" onclick/,canLoc()?'<button class="btn sm or" onclick':'<button class="btn sm or" disabled data-x')}</div>`:''}
    <div class="gp-sec">${f('Internal notes · never printed',`<textarea id="gpl-notes" ${dis} rows="3" oninput="GrovePeople.locSet(${N},'notes',this.value)" onchange="GrovePeople.locSet(${N},'notes',this.value,1)">${esc(o.notes||'')}</textarea>`)}</div>
    <div class="gp-sec"><h3>Scenes here</h3><div style="font-size:12.5px;line-height:1.7">${scs.map(k=>{const w=waitOut.find(x=>x.sc===k);return `<div><b>Sc ${esc(k)}</b> · ${esc(S[k].set||'')}${w?` <span class="gp-tag o">Moving to ${esc(w.to)} · waiting on the Schedule</span>`:''}</div>`}).join('')||'None yet.'}
      ${waitIn.map(x=>`<div><b>Sc ${esc(x.sc)}</b> · ${esc((S[x.sc]||{}).set||'')} <span class="gp-tag o">Waiting on the Schedule</span>${ed?` <a onclick="GrovePeople.unq('${esc(x.sc)}')">Cancel</a>`:''}</div>`).join('')}</div>
      ${ed?`<div style="display:flex;gap:6px;margin-top:8px"><select id="gpAddSc" style="font:inherit;font-size:12.5px;flex:1"><option value="">Assign a scene here…</option>${Object.keys(S).filter(k=>S[k].loc!==n&&!waitIn.some(x=>x.sc===k)).sort((a,b)=>(parseFloat(a)||0)-(parseFloat(b)||0)).map(k=>`<option value="${esc(k)}">Sc ${esc(k)} · ${esc(S[k].set||'')}${S[k].loc?' (now '+esc(S[k].loc)+')':''}</option>`).join('')}</select><button class="gp-btn" onclick="GrovePeople.assign(${N})">Assign</button></div><div class="gp-sm">The Schedule keeps its own assignment until it accepts.</div>`:''}</div>
    <div class="gp-sec"><h3>Days (from the Schedule)</h3><div style="font-size:12.5px">${daysLabel(locDays(E,n))}</div></div>`;
    return h}
  // a location's owner: name, phone and email are separate (fix-1 1.8, item 14). 'contact' is kept as the three joined,
  // for the tools that print one line. A place from before has only 'contact': its parts are read out of it until typed.
  function ownerOf(o){o=o||{};if(o.ownN!=null||o.ownP!=null||o.ownE!=null)return {n:o.ownN||'',p:o.ownP||'',em:o.ownE||''};const c=String(o.contact||'');
    const em=(c.match(/[^\s·,;]+@[^\s·,;]+\.[a-z]{2,}/i)||[])[0]||'';const p=(c.match(/\+?\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}/)||[])[0]||'';
    const n=c.split(/[·,;|]/).map(x=>x.trim()).find(x=>x&&x!==em&&x!==p&&!/@|\d{3}.*\d{4}/.test(x))||'';return {n,p,em}}
  window.GroveOwner={of:ownerOf};
  function ownSet(n,k,v,rr){if(!canLoc())return;const o=LOCS[n]||{};const w=ownerOf(o);w[k]=String(v??'').trim();
    LOCS[n]=Object.assign({},o,{ownN:w.n,ownP:w.p,ownE:w.em,contact:[w.n,w.p,w.em].filter(Boolean).join(' · ')});saveSoon();if(rr)render()}
  // ---------- P41 (Dec 21): MILES, one home: the location record. Typed miles win; otherwise The Grove works them out once from the two
  // addresses (straight line × 1.25, shown as "about"), one lookup a second (OpenStreetMap's rule), kept on the location so it is never
  // looked up again until an address changes; geocodes are also kept on this device. Hospital, fire, police and (NYU) from NYC.
  const MIK={hosp:['hosp','miles'],fire:['fire','fireMi'],police:['police','policeMi'],nyc:[null,'miNYC']};
  const geoKey=t=>String(t||'').replace(/^[^·]*·\s*/,m=>/\d/.test(m)?m:'').trim();
  const GC=(()=>{try{return JSON.parse(localStorage.getItem('g.geo')||'{}')}catch(x){return {}}})();
  let gq=Promise.resolve();const geoOne=t=>{t=geoKey(t);if(!t)return Promise.resolve(null);if(t in GC)return Promise.resolve(GC[t]);
    const p=gq.then(async()=>{if(t in GC)return GC[t];await new Promise(r=>setTimeout(r,1100));let v=null;try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q='+encodeURIComponent(t),{headers:{'Accept-Language':'en'}});const j=await r.json();v=j&&j[0]?{la:+j[0].lat,lo:+j[0].lon}:null}catch(x){return null}
      GC[t]=v;try{localStorage.setItem('g.geo',JSON.stringify(GC))}catch(x){}return v});gq=p.catch(()=>null);return p};
  const hav=(a,b)=>{const R=3958.8,r=x=>x*Math.PI/180;const dLa=r(b.la-a.la),dLo=r(b.lo-a.lo);const h=Math.sin(dLa/2)**2+Math.cos(r(a.la))*Math.cos(r(b.la))*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
  const miFmt=m=>m<10?m.toFixed(1):String(Math.round(m));
  function milesOf(n,k){const o=LOCS[n]||{};const [tk,fk]=MIK[k]||[];const typed=String(o[fk]||'').trim();if(typed)return {v:typed,typed:1};const to=k==='nyc'?'Columbus Circle, New York, NY':o[tk];if(!o.address||!to)return {v:''};
    const key=geoKey(o.address)+'→'+geoKey(to);const a=(o.miA||{})[k];if(a&&a.k===key)return {v:a.v,about:1};if(MIF[n+'|'+k+'|'+key])return {v:'',nf:1};milesAuto(n,k,key,to);return {v:'',busy:1}}
  const miBusy={};function milesAuto(n,k,key,to){const id=n+'|'+k+'|'+key;if(miBusy[id])return;miBusy[id]=1;
    Promise.all([geoOne((LOCS[n]||{}).address),geoOne(to)]).then(([A,B])=>{if(!LOCS[n])return;const here=()=>{try{return GroveBoard.tool()==='loc'}catch(x){return false}};if(!A||!B){MIF[id]=1;if(here())render();return}const v=miFmt(hav(A,B)*1.25);const cur=(LOCS[n].miA||{})[k];if(cur&&cur.k===key&&cur.v===v)return;
      if(canLoc()){LOCS[n]=Object.assign({},LOCS[n],{miA:Object.assign({},LOCS[n].miA||{},{[k]:{v,k:key}})});saveSoon()}else MIC[id]=v;if(here())render()}).finally(()=>{setTimeout(()=>delete miBusy[id],60000)})}
  // her answer (Dec 21, 3:50 AM): a lookup that finds no place says so in the box (Not found), so she knows to type it
  const MIC={},MIF={};
  const miBox=(N,n,k,lab)=>{const o=LOCS[n]||{};const fk=MIK[k][1];const m=milesOf(n,k);return `<div class="gp-f"><label>${lab}</label>`+(`<input id="gpl-${fk}" ${canLoc()?'':'disabled'} inputmode="decimal" value="${esc(o[fk]||'')}" placeholder="${m.about?'About '+esc(m.v):m.nf?'Not found':''}" oninput="GrovePeople.locSet(${N},'${fk}',this.value)" onchange="GrovePeople.locSet(${N},'${fk}',this.value,1)">`)+'</div>'};
  // the redraw waits for Tab to land on the next box first, so the cursor is kept there (not lost to the page)
  function locSet(n,k,v,rr){if(!canLoc())return;LOCS[n]=Object.assign({},LOCS[n]||{},{[k]:v});saveSoon();if(rr)setTimeout(render,0)}
  function locRename(a,b){b=String(b||'').trim();if(!b||a===b||!canLoc())return;if(LOCS[b]){toast('There’s already a location with that name');render();return}renameLoc(a,b);locSel2=b;saveSoon();render()}
  function newLoc(){if(!canLoc())return;GroveShell.tool('loc','Scouting');setTimeout(()=>{try{GroveScout.newCand()}catch(x){}},60)}
  function newLocGo(){const v=((document.getElementById('gpNL')||{}).value||'').trim();if(!v)return;if(!LOCS[v])LOCS[v]={stage:'Scouting'};closeModal();locSel2=v;saveSoon();render()}
  function assign(n){const s=document.getElementById('gpAddSc');const sc=s&&s.value;if(!sc)return;const q=LQ().filter(x=>x.sc!==sc);q.push({sc,to:n,from:S[sc].loc||'',by:(CFAccount.user()||{}).displayName||'',at:Date.now()});setLQ(q);
    const h=H();if(h)h.note('loc',`Sc ${sc} assigned to ${n} (waiting on the Schedule)`);render()}
  function unq(sc){setLQ(LQ().filter(x=>x.sc!==sc));render()}

  // ---------- Locations: Set Operations
  const ops=()=>{const h=H();return h?h.all('op').map(r=>Object.assign({},r.d||{},{id:r.id})).sort((a,b)=>OPTYPES.indexOf(a.type)-OPTYPES.indexOf(b.type)||(a.name||'').localeCompare(b.name||'')):[]};
  function opPut(o){const h=H();const d=Object.assign({},o);delete d.id;h.put(o.id,{t:'op',ar:'loc',w:['loc','call'],d})}
  function opsHTML(){const L=ops().filter(o=>OPTYPES.includes(o.type||'Crew Meet'));const ed=canLoc();
    let h=`<div class="gp-top"><h1>Set Operations</h1><div class="sp">${ed?`<button class="gp-btn o" onclick="GrovePeople.newOp()">+ New place</button>`:''}</div></div>`;
    if(!L.length)return h+`<div class="gp-empty">The places that keep a shoot running: crew meet, basecamp, staging, catering. ${ed?'<a onclick="GrovePeople.newOp()">+ New place</a>':''}</div>`;
    const by={};L.forEach(o=>(by[o.type||'Other']=by[o.type||'Other']||[]).push(o));
    h+=`<div style="overflow-x:auto"><table class="gpt"><thead><tr><th>Name</th><th>Address</th><th>Near</th><th>Notes</th></tr></thead><tbody>${Object.keys(by).map(t=>`<tr class="dh" style="cursor:default"><td colspan="4">${esc(t.toUpperCase())}</td></tr>`+by[t].map(o=>`<tr class="r ${opSel===o.id?'on':''}" onclick="GrovePeople.pickOp('${o.id}')"><td><b>${esc(o.name||'Unnamed')}</b></td><td>${esc(o.address||'')}</td><td>${esc(o.near||'')}</td><td style="font-size:11.5px">${esc(o.notes||'')}</td></tr>`).join('')).join('')}</tbody></table></div>
      <div class="gp-note">Each day’s crew meet is chosen in Call Sheets · Travel.</div>`;return h}
  function opPanelHTML(id){const h0=H();const r=h0&&h0.get(id);if(!r)return '';const o=r.d||{};const ed=canLoc(),dis=ed?'':'disabled';
    const inp=(k,ph)=>`<input id="gpl-${k}" ${dis} value="${esc(o[k]||'')}" placeholder="${esc(ph||'')}" oninput="GrovePeople.opSet('${id}','${k}',this.value)" onchange="GrovePeople.opSet('${id}','${k}',this.value,1)">`;const f=(l,i)=>`<div class="gp-f"><label>${l}</label>${i}</div>`;
    return `<div class="gp-ph"><h2>${esc(o.name||'New place')}</h2><button class="x" aria-label="Close" onclick="GrovePeople.pickOp(null)">✕</button></div>
      <div class="gp-sec"><div class="gp-g">${f('Type',`<select ${dis} onchange="GrovePeople.opSet('${id}','type',this.value,1)">${OPTYPES.map(t=>`<option ${o.type===t?'selected':''}>${t}</option>`).join('')}</select>`)}${f('Name',inp('name','e.g. Bushwick crew meet'))}</div><div style="height:8px"></div>
      ${f('Address',inp('address'))}<div style="height:8px"></div>${f('Near (neighborhood)',inp('near','e.g. Bushwick, BK'))}<div style="height:8px"></div>${f('Notes',`<textarea ${dis} rows="3" oninput="GrovePeople.opSet('${id}','notes',this.value)" onchange="GrovePeople.opSet('${id}','notes',this.value,1)">${esc(o.notes||'')}</textarea>`)}</div>
      ${ed?`<div class="gp-sec"><button class="gp-btn" onclick="GrovePeople.opDel('${id}',this)">Delete place</button></div>`:''}`}
  function opSet(id,k,v,rr){if(!canLoc())return;const h=H();const r=h.get(id);if(!r)return;opPut(Object.assign({},r.d,{id,[k]:v}));if(rr)render()}
  function newOp(type){if(!canLoc())return;const id='op~'+GroveData.newId();opPut({id,type:type||'Crew Meet',name:''});opSel=id;render();setTimeout(()=>{const n=document.querySelectorAll('#pp .gp-f input')[0];if(n)n.focus()},30);return id}
  function opDel(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Delete? Click again';return}H().remove(id);opSel=null;render()}

  // ---------- the Schedule: scene moves from Locations wait here
  // what moving a scene to another location does to its day: a company move appears or goes away
  // what accepting them does to each shoot day's company moves
  function lqEffect(g){const to=new Map(g.map(x=>[String(x.sc),x.to]));const D=[...new Set(g.map(x=>dayOf(dayBoard(),x.sc)))];const days=D.filter(Boolean).sort((a,b)=>a-b);const off=g.filter(x=>!dayOf(dayBoard(),x.sc));
    const out=days.map(d=>{const seq=f=>{const L=[];for(const r of dayBoard()[d]||[]){if(r.t!=='STRIP'||!S[r.sc])continue;const n=f(r.sc);if(n&&L[L.length-1]!==n)L.push(n)}return L};
      const A=seq(sc=>S[sc].loc),B=seq(sc=>to.get(String(sc))||S[sc].loc);const mv=L=>Math.max(0,L.length-1);const route=L=>L.map(esc).join(' → ');
      if(mv(B)>mv(A))return mv(A)?`Day ${d} goes from ${mv(A)} to ${mv(B)} company moves (${route(B)})`:`Day ${d} now has ${mv(B)===1?'a company move':mv(B)+' company moves'} (${route(B)})`;
      if(mv(B)<mv(A))return mv(B)?`Day ${d} goes from ${mv(A)} to ${mv(B)} company moves (${route(B)})`:`Day ${d} no longer needs a company move`;
      return `Day ${d} keeps ${mv(B)?`${mv(B)} company move${mv(B)===1?'':'s'} (${route(B)})`:`one location (${route(B)})`}`});
    if(off.length)out.push(off.length===g.length?'Not on a shoot day yet':`Sc ${off.map(x=>esc(x.sc)).join(', ')} not on a shoot day yet`);return out}
  function schedWaitHTML(){const q=LQ().filter(x=>S[x.sc]);if(!q.length)return '';const ed=H()&&H().canEdit(['sched']);const act=lqGroups(q.filter(x=>!x.ig)),ig=lqGroups(q.filter(x=>x.ig));
    const scs=g=>'Sc '+g.map(x=>esc(x.sc)).join(', '),K=g=>esc(g[0].sc);
    const btns=g=>[ed&&{l:'Accept',p:1,on:`GrovePeople.lqDo('${K(g)}','a')`},ed&&{l:'Deny',on:`GrovePeople.lqDo('${K(g)}','d')`},ed&&!g[0].ig&&{l:'Ignore',on:`GrovePeople.lqDo('${K(g)}','i')`},{l:'Review Locations',on:`GrovePeople.lqDo('${K(g)}','r')`}];
    const from=g=>{const m=new Map();for(const x of g){const k=x.from||'no location';m.has(k)||m.set(k,new Set());m.get(k).add(S[x.sc].set||'')}return [...m].map(([k,v])=>`From ${esc(k)} · ${[...v].map(esc).join(', ')}`)};
    const card=g=>{const x=g[0];return GroveChange.card({src:g.length>1?'LOCATIONS · SCENES MOVED':'LOCATIONS · SCENE MOVED',who:[x.by?GroveChange.short(x.by).toUpperCase():'',x.at?GroveChange.when(x.at).toUpperCase():''].filter(Boolean).join(', '),
      title:`${scs(g)} → ${esc(x.to)}`,rows:[['SCHEDULE',from(g).concat(lqEffect(g))]],btns:btns(g)})};
    return `<div class="gp-waitc" id="gpWait">${act.map(card).join('')}${ig.length?`<details class="gsq-upd"><summary>Waiting from Locations · ${ig.length}</summary>${ig.map(g=>`<div class="u w"><span><b>${scs(g)} → ${esc(g[0].to)}</b> · ${from(g).map(t=>t.replace(/^From/,'from').split(' · ')[0]).join(', ')}</span>${ed?`<span class="gsq-b"><button type="button" class="a" onclick="GrovePeople.lqDo('${K(g)}','a')">Accept</button><button type="button" onclick="GrovePeople.lqDo('${K(g)}','d')">Deny</button><button type="button" onclick="GrovePeople.lqDo('${K(g)}','r')">Review</button></span>`:''}</div>`).join('')}</details>`:''}</div>`}
  // PL36: scenes sent to one place together are one change; its buttons act on all of them
  function lqGroups(L){const m=new Map();for(const x of L){const k=x.to+'|'+(x.by||'')+'|'+(x.g||x.at||'');m.has(k)||m.set(k,[]);m.get(k).push(x)}return [...m.values()].map(g=>g.sort((a,b)=>(parseFloat(a.sc)||0)-(parseFloat(b.sc)||0)||String(a.sc).localeCompare(String(b.sc))))}
  function lqDo(sc,a){const q=LQ();const x=q.find(y=>y.sc===sc);if(!x)return;const g=lqGroups(q.filter(y=>!!y.ig===!!x.ig)).find(z=>z.includes(x))||[x];
    if(a==='r'){GroveShell.tool('loc','Shooting Locations');locSel2=x.to;setTimeout(render,50);return}
    if(a==='i'){for(const y of g)y.ig=true;setLQ(q);render();return}
    const h=H();if(a==='a'){const on=g.filter(y=>S[y.sc]);for(const y of on)S[y.sc].loc=x.to;if(on.length){if(!LOCS[x.to])LOCS[x.to]={};saveSoon();if(h)h.note('sched',`Sc ${on.map(y=>y.sc).join(', ')} moved to ${x.to} (from Locations)`)}}
    setLQ(q.filter(y=>!g.includes(y)));render()}

  // ---------- pages
  const PAGES={'Roster':rosterHTML,'Contact List':contactHTML,'Shooting Locations':locsHTML,'Set Operations':opsHTML};
  {const _r=render;render=function(){_r();if(typeof PROD==='undefined'||!PROD)return;addCss();const T=GroveBoard.tool();
    if(T==='sched'&&page==='Schedule'){const w=schedWaitHTML();const m=document.getElementById('main');if(w&&m&&!document.getElementById('gpWait'))m.insertAdjacentHTML('afterbegin',w)}
    const fn=PAGES[page];if(!fn||!(T==='people'||T==='loc'))return;const h0=H();
    if(T==='people'&&h0&&h0.sensCan('contact','v')&&!h0._sensOn.contact)h0.sensLoad('contact').then(()=>render());
    main.innerHTML=fn();const pp=document.getElementById('pp');let ph='';
    if(page==='Roster'&&sel)ph=personPanel(sel);else if(page==='Shooting Locations'&&locSel2)ph=locPanelHTML(locSel2);else if(page==='Set Operations'&&opSel)ph=opPanelHTML(opSel);
    if(ph){panel.classList.add('open');pp.innerHTML=ph}else{panel.classList.remove('open');pp.innerHTML=''}}}

  if(window.GroveGo&&GroveGo.view)GroveGo.view('people loc','people',()=>({tab,sel,locSel2,opSel}),o=>{({tab=tab,sel=sel,locSel2=locSel2,opSel=opSel}=o)});
  window.GrovePeople={plays,bookW,mainId,alsoOf,crewNamed,AD1,is1stAD,takeOld,canContact,milesOf,phoneFor,contacts:()=>contactRows(),ops:()=>ops(),castNoSet:castIdSet,castType,dragC(k){dragCk=k},dropC,tab(k){tab=k;sel=null;DRAFT=null;render()},search(v){q=v;GroveKeep.calm('.gp-top input[type=search]',render)},
    pick(id){if(DRAFT&&DRAFT.p.id!==id)DRAFT=null;sel=id;render()},book,avOf,avBox,state:()=>({tab,sel,locSel2,opSel}),restore(o){if(!o)return;if(o.tab)tab=o.tab;if('sel' in o)sel=o.sel;if('locSel2' in o)locSel2=o.locSel2;if('opSel' in o)opSel=o.opSel},
    // open a person on the Roster: their own tab, their panel
    at(id){const p=get(id)||(String(id).startsWith('pp~c')?{kind:'cast'}:String(id).startsWith('pp~d')?{kind:'dp'}:{kind:'crew'});tab=p.kind==='cast'?'cast':p.kind==='dp'?'dp':'crew';sel=id;q='';render()},set,setC,castMeta,role:roleSet,roleAdd,roleDel,newCrew,del,photo,fromDir,dirPick,addDir,paste,pasteGo,
    drag(id,i){dragId=[id,i];dragDept=null},dragD(d){dragDept=d;dragId=null},dropOn,
    printCL(){return GroveHouse.loadDir().then(()=>GrovePrint.print(clSrc))},clSrc:()=>clSrc(),
    pickLoc,locSet,ownSet,locRename,newLoc,newLocGo,assign,unq,locSearch(v){locQ=v;GroveKeep.calm('.gp-top input[type=search]',render)},
    pickOp(id){opSel=id;render()},opSet,newOp,opDel,lqDo,
    // for Travel and Call Sheets
    nameIn,nameDone,recast,sameName,asOf,worked,leftWorked,keptOf,settle,goneName:id=>{const s=GG().map()[id];return s&&s.n||(keptOf(id)||{}).name||''},
    creditName,namesAs,creditMap,agentOf,named,passed,uncast,all:()=>{const L=recs().filter(p=>!passed(p));const has=new Set(L.map(p=>p.id));for(const k of castKs()){const p=castPP(k),n=nameOf(p);if(n&&!has.has(p.id)){delete p._new;L.push(Object.assign(p,{name:n}))}}return L},roleKid,get,nameOf,contact,castId,dpId,castPP,dpPP,dpRoles,crewRoles:()=>crewRoles(),deptOrder,ops,meetOf,homeOpts,startLabel,startSpot,homeName,homeAddr,homeSee,meetAddr,isProducer,meP,STREET,castDays,dpDays,DEPTS,
    seed(h,o){for(const p of o.people||[]){const d=Object.assign({},p);const id=d.id;delete d.id;const c=d.contact;delete d.contact;h.put(id,{t:'pp',ar:'people',w:['people','call'],d});if(c)h.sensPut(id,'contact',c)}
      for(const x of o.ops||[]){const d=Object.assign({},x);const id=d.id;delete d.id;h.put(id,{t:'op',ar:'loc',w:['loc','call'],d})}}};
})();
