/* The Grove · People · Casting (agreed with Arsh Dec 8, canvas 53–56 + 54a, 54b, 55a–55c).
   Roles come from the script: Cast (the Schedule's cast list), Featured Extras (the Featured Extras tags) and Background
   (scene background counts and tags, plus roles added here). Only people being met are listed.
     castcfg     (area people) {dates:{bd,post,aud,cb,offer,reh}, cal:{k: on the Calendar}, cnt:{k: weeks before Day 1}, proj:{…breakdown}, roles:{rk:{size,gender,age,desc,req,sides,need}}, extra:[{rk,name}]}
     cand~<id>   {name, roles:[rk], st:{rk:{round 0–4, out '', choice, aud, cb, on}}, union, home, hire, links:{head,res,reel,tape},
                  days:{day:'free'|'no'}, minor, info:{conf,skills,bg}, offer:{on,terms}, pid (the Roster person once Confirmed),
                  form:{on sent, got returned, wait answers to review}}  the audition form (Info Forms' Audition list)
                 a background person: {bg:true, roles:[rk], name, home, days, bst 'Reached out'|'Confirmed'|'Passed', minor}
     sens cand~<id> (k contact)  {cell, email, agent, notes, gName, gCell, sizes{}, form:{at, vals, n}}   private notes, contact
                  and the returned audition form's answers stay with production staff
   A date with cnt is counted from Day 1 and moves with it until a date is typed over it. Ticked dates and every session
   show on the Schedule's Calendar (calItems).
     cses~<id>   a session {kind 'Auditions'|'Callbacks', fmt '' In the Room | 'Self-Tape' | 'Elsewhere' (what = what it was),
                  date, start, end, slot, place, reader,
                  sl:{key:{c candidate, rk, w partner, inv '', 'Invited', 'Confirmed', in, out, note, a this session's own answer}}}
                  one saved before Dec 30 as kind 'Self-tapes' is read as Auditions · Self-Tape (ns) and kept that way at its next change
     candp~<id>  {u, at}  a candidate's headshot, shrunk; once they're confirmed the picture is the Roster's
     cand.pids   {rk: Roster person}  someone confirmed in two roles (Plays Both); pid is the first of them
     castcfg.ord the roles in the order the Breakdown lists them, once one has been moved
   The screens are grove-castwall.js and grove-cast.css (Stage C (4), Dec 30, 2026; the spec is design/casting-look).
   Yes / Maybe / No is kept per session (sl[k].a) and per round (st[rk].aud, st[rk].cb = the latest session's). The director ranks (Choice 1 · 2 · 3).
   Confirmed writes the Roster person (name, union, Booking Confirmed, contact); background go to Clearances' releases.
   GroveLook is the one Print panel (what to print + its look) shared with Scouting. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>esc(t);
  const AR='<svg aria-hidden="true" viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" style="vertical-align:-1px;margin-left:3px"><path d="M3 9 9 3M4.5 3H9v4.5"></path></svg>';
  window.GROVE_AR=AR;
  const ROUNDS=['Reached out','Audition','Callback','Offer','Confirmed'];
  const RSTAT=['Open','Auditioning','Offer out','Cast'];
  const UNION=['','SAG-AFTRA Member','SAG-AFTRA Eligible','EQUITY','Non-Union'];
  const KINDS=['Auditions','Callbacks'],FMTS=[['','In the Room'],['Self-Tape','Self-Tape'],['Elsewhere','Seen Elsewhere']];
  const SHOWN=['Open','Auditioning','Offer Out','Confirmed'];
  const DATES=[['bd','Breakdown ready',6],['post','Posted',5],['aud','Auditions',4],['cb','Callbacks',3],['offer','Offers accepted',2],['reh','Rehearsal',1]];
  const BST=['Reached out','Confirmed','Passed'];
  const THEMES=[['Burnt Orange','#bd5103'],['Maroon','#7a2e22'],['Navy','#1f3a5f'],['Forest','#2f5233'],['Charcoal','#333333'],['Plum','#5b2a5e'],['Black','#111111']];
  let view='Roles',selRole=null,selC=null,selS=null,q='',flt='All',wall='Wall',ptab='Rounds',mob=false,slotF=null;const open=new Map();

  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const pad=n=>String(n).padStart(2,'0');
  const today=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
  const dt=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const wd=s=>{const d=dt(s);return d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):''};
  const md=s=>{const d=dt(s);return d?d.toLocaleDateString('en-US',{month:'short',day:'numeric'}):''};
  const mdy=s=>{const d=dt(s);return d?d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):''};
  const addDays=(s,n)=>{const d=dt(s);if(!d)return '';d.setDate(d.getDate()+n);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
  // clock times: typed any way ("1", "1pm", "1:20 PM", "13:20"), kept as minutes, shown as 1:20 PM
  function parseT(v){const r=GroveTime.read(v);return r==null?null:r}
  const fmtT=n=>{if(n==null||isNaN(n))return '';const h=Math.floor(n/60)%24,m=n%60;return `${h%12||12}:${pad(m)} ${h<12?'AM':'PM'}`};
  const qk=rk=>e(encodeURIComponent(rk).replace(/'/g,'%27'));
  const uq=s=>{try{return decodeURIComponent(s)}catch(x){return s}};
  const title=()=>{const h=H();return (h&&h.doc&&h.doc.title)||(typeof PROD!=='undefined'&&PROD&&PROD.title)||''};

  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['people'])};
  const canContact=()=>{const h=H();return !!h&&h.sensCan('contact','v')};
  const canContactEdit=()=>{const h=H();return !!h&&h.sensCan('contact','e')};
  const all=t=>{const h=H();return h?h.all(t).map(r=>Object.assign({},JSON.parse(JSON.stringify(r.d||{})),{id:r.id})):[]};
  const get=id=>{const h=H();const r=h&&h.get(id);return r?Object.assign({},JSON.parse(JSON.stringify(r.d||{})),{id}):null};
  const put=(t,o)=>{const h=H();if(!h||!canEdit())return false;const d=Object.assign({},o);delete d.id;return h.put(o.id,{t,ar:'people',w:['people'],d})};
  const priv=id=>{const h=H();return (h&&h.sens&&h.sens(id))||{}};
  const putPriv=(id,k,v)=>{const h=H();if(!h||!canContactEdit())return;h.sensPut(id,'contact',Object.assign({},priv(id),{[k]:v}))};
  function cfg(){const c=get('castcfg')||{};c.dates=c.dates||{};c.proj=c.proj||{};c.roles=c.roles||{};c.extra=c.extra||[];c.cal=c.cal||{};c.cnt=c.cnt||{};
    const d1=day1();if(d1)for(const k in c.cnt)if(+c.cnt[k]>0)c.dates[k]=addDays(d1,-7*c.cnt[k]);return c}
  const putCfg=c=>{c.id='castcfg';put('castcfg',c)};

  // ---------- the roles, from the script
  const tags=v=>String(v||'').split(/\s*[,;\n]\s*/).map(x=>x.trim()).filter(Boolean);
  const scSort=(a,b)=>(parseFloat(a)||0)-(parseFloat(b)||0)||String(a).localeCompare(String(b));
  function scDays(scs){const out=new Set();const set=new Set(scs.map(String));for(const d in dayBoard())for(const r of dayBoard()[d]||[])if(r.t==='STRIP'&&set.has(String(r.sc)))out.add(+d);return [...out].sort((a,b)=>a-b)}
  function daysLabel(ds){if(!ds.length)return '';const out=[];let a=ds[0],b=a;for(let i=1;i<=ds.length;i++){if(ds[i]===b+1){b=ds[i];continue}out.push(a===b?a:a+'–'+b);a=ds[i];b=a}return (ds.length===1?'Day ':'Days ')+out.join(', ')}
  const pgs=n=>{try{return pages(n)}catch(x){return String(n/8)}};
  // worked out once per redraw; each caller gets its own copies
  const roles1=GroveCache.once(()=>roles0());const roles=()=>roles1().map(r=>Object.assign({},r,{scs:r.scs.slice(),days:r.days.slice()}));
  function roles0(){const out=[];const c=cfg();
    const mk=(rk,kind,id,name,scs,extra)=>{scs=[...new Set(scs.map(String))].sort(scSort);const e8=scs.reduce((s,k)=>s+(+(S[k]||{}).e8||0),0);out.push(Object.assign({rk,kind,id,name,scs,e8,days:scDays(scs)},extra||{}))};
    castKs().forEach(ck=>mk('c:'+ck,'cast',ck,(CAST[ck]||{}).ch||('Cast #'+ck),Object.keys(S).filter(k=>(S[k].cast||[]).some(x=>String(x)===String(ck)))));
    let dps=[];try{dps=GrovePeople.dpRoles()}catch(x){}
    dps.forEach(r=>mk('d:'+r,'dp','',r,Object.keys(S).filter(k=>tags((S[k].d||{})['Featured Extras']).includes(r)),(GroveHire.elOf(r)||{}).nis?{nis:true}:{}));
    for(const r of out)if(r.kind==='cast'&&(CAST[r.id]||{}).nis&&!r.scs.length)r.nis=true;else if(r.nis&&r.scs.length)delete r.nis;
    const bg={};for(const k of Object.keys(S)){const s=S[k];const L=tags((s.d||{})['Background']);let hit=false;
      for(const t of L){const m=/^(\d+)\s*[x×]?\s+(.+)$/i.exec(t);const nm=(m?m[2]:t).toUpperCase();const n=m?+m[1]:0;const b=bg[nm]=bg[nm]||{scs:[],n:0};b.scs.push(k);b.n=Math.max(b.n,n);hit=true}
      if(!hit&&+s.bg>0){const b=bg.BACKGROUND=bg.BACKGROUND||{scs:[],n:0};b.scs.push(k);b.n=Math.max(b.n,+s.bg)}}
    Object.keys(bg).sort().forEach(nm=>mk('b:'+nm,'bg','',nm,bg[nm].scs,{need:bg[nm].n}));
    for(const x of c.extra)if(!out.some(r=>r.rk===x.rk))mk(x.rk,'bg','',x.name,[],{need:0,own:true});
    for(const r of out){const o=c.roles[r.rk]||{};if(r.kind==='bg'&&o.need!=null&&o.need!=='')r.need=+o.need||0}
    for(const r of out){if(r.kind==='bg'){if(GrovePeople.roleKid('Background',r.name))r.minor=true}else{const p=rosterOf(r);if(p&&p.minor)r.minor=true}}
    // the order set on the Breakdown; a role that isn't in it yet comes after the one it follows in the script
    if((c.ord||[]).length){const by=new Map(out.map(r=>[r.rk,r]));const L=c.ord.filter(k=>by.has(k));out.forEach((r,i)=>{if(!L.includes(r.rk)){const at=i?L.indexOf(out[i-1].rk):-1;L.splice(at+1,0,r.rk)}});return L.map(k=>by.get(k))}
    return out}
  // someone in the crowd: under 18 when ticked, or when their role is marked a minor in Script Desk and nobody has said
  const bgKid=c=>c.minor!=null?!!c.minor:(c.roles||[]).some(k=>/^b:/.test(k)&&GrovePeople.roleKid('Background',k.slice(2)));
  const roleOf=rk=>roles().find(r=>r.rk===rk)||null;
  const hiredAs=r=>r.kind==='cast'?(GroveHire.open(r.id)?'':GroveHire.ofCast(r.id)):r.kind==='dp'?GroveHire.ofRole(r.name):'Background';
  const roleLabel=r=>r.kind==='cast'?`${r.id} · ${r.name}`:r.kind==='dp'?`${hiredAs(r)==='Background'?'BG':'FE'} · ${r.name}`:`BG · ${r.name}`;
  const nice=s=>String(s||'').toLowerCase().replace(/(^|[\s\-–])([a-z])/g,(m,a,b)=>a+b.toUpperCase());

  // ---------- candidates
  // a page draws from one copy of the records, read once
  let SN=null;const snap=fn=>{if(SN)return fn();SN={C:all('cand'),X:null};try{return fn()}finally{SN=null}};
  const cands=()=>SN?SN.C:all('cand');
  const stOf=(c,rk)=>Object.assign({round:0,out:'',choice:'',aud:'',cb:''},(c.st||{})[rk]||{});
  const active=(c,rk)=>!stOf(c,rk).out;
  const forRole=rk=>cands().filter(c=>!c.bg&&(c.roles||[]).includes(rk));
  // 1.8 home 12: the crowd lives here. Walk-ons added in Clearances join WALK-ONS; ones made there before this show here too
  const WALK='b:WALK-ONS';
  function legacyBg(){const h=H();if(!h)return [];const C=new Set(cands().map(c=>c.id));return h.all('clr').filter(r=>r.d&&r.d.kind==='bg'&&String(r.id).startsWith('clr~bg')).map(r=>({id:'cand~'+String(r.id).slice(6),r}))
    .filter(x=>!C.has(x.id)&&!(cfg().bgLeft||{})[x.id]).map(x=>({id:x.id,bg:true,legacy:1,name:x.r.d.n||'',roles:[WALK],bst:'Confirmed',days:x.r.d.days||'',minor:!!x.r.d.minor,home:''}))}
  const bgFor=rk=>cands().filter(c=>c.bg&&(c.roles||[]).includes(rk)).concat(rk===WALK?legacyBg():[]);
  const bgDays=c=>{const own=String(c.days||'').trim();if(own&&typeof own==='string'){const L=own.split(/[,\s]+/).flatMap(t=>{const m=/^(\d+)[–-](\d+)$/.exec(t);if(m){const a=[];for(let i=+m[1];i<=+m[2];i++)a.push(i);return a}return /^\d+$/.test(t)?[+t]:[]});if(L.length)return L}
    const r=roleOf((c.roles||[])[0]);return r?r.days:[]};
  const curRes=(c,rk)=>{const s=stOf(c,rk);return s.round>=2?(s.cb||''):(s.aud||'')};
  function rosterOf(r){try{if(r.kind==='cast')return GrovePeople.castPP(r.id);if(r.kind==='dp')return GrovePeople.dpPP(r.name)}catch(x){}return null}
  function roleStat(r){const L=forRole(r.rk).filter(c=>active(c,r.rk));const p=rosterOf(r);const nm=p?GrovePeople.nameOf(p):'';
    let conf=L.find(c=>stOf(c,r.rk).round===4);
    // after the actor is confirmed the Roster holds the booking: a Passed (or cleared) booking there opens the role again
    if(conf&&p&&pidOf(conf,r.rk)===p.id&&p.book!=='Confirmed'){const rest=L.filter(c=>c!==conf);const o=rest.some(c=>stOf(c,r.rk).round===3);return {n:o?3:rest.some(c=>stOf(c,r.rk).round>=1)?2:1,who:'',L:rest,gone:{c:conf,book:p.book||'Not set'},offer:o}}
    if(conf||(nm&&p.book==='Confirmed'))return {n:4,who:conf?conf.name:nm,L};
    if(L.some(c=>stOf(c,r.rk).round===3)||(p&&p.book==='Offer out'))return {n:3,who:(L.find(c=>stOf(c,r.rk).round===3)||{}).name||nm,L,offer:true};
    if(L.some(c=>stOf(c,r.rk).round>=1))return {n:2,who:'',L};
    return {n:1,who:nm&&!L.length?nm:'',L}}
  const lad=(n,W)=>`<span class="cl-lad${n===W.length?' done':''}" role="img" aria-label="Step ${n} of ${W.length}">${W.map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}<b>${W[n-1]}</b></span>`;
  // sessions a person is in: [{s session, k slot key, sl slot, t minutes}]
  const ns=s=>{if(s&&s.kind==='Self-tapes'){s.kind='Auditions';s.fmt='Self-Tape'}return s};const getS=id=>ns(get(id));
  const tape=s=>s.fmt==='Self-Tape',seen=s=>s.fmt==='Elsewhere',room=s=>!tape(s)&&!seen(s);
  const ses0=()=>all('cses').map(ns).sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')||(a.start||0)-(b.start||0));
  const sessions=()=>SN?(SN.X=SN.X||ses0()):ses0();
  const slotT=k=>/^t\d+$/.test(k)?+k.slice(1):null;
  // callbacks per role: the count typed, or the callback sessions this person sits in for the role
  function cbCount(c,rk){const s=stOf(c,rk);if(s.cbn!==''&&s.cbn!=null)return +s.cbn||0;return seats(c.id).filter(x=>x.s.kind==='Callbacks'&&((x.sl.c===c.id&&x.sl.rk===rk)||(x.sl.w===c.id&&(x.sl.wrk||x.sl.rk)===rk))).length}
  function seats(cid){const out=[];for(const s of sessions())for(const k in s.sl||{}){const x=s.sl[k];if(x.c===cid||x.w===cid)out.push({s,k,sl:x,t:slotT(k)})}return out}
  // the sessions of one kind this person was seen in for a role, earliest first; a session's own answer (an older one has only the round's)
  const mine=(cid,rk,kind)=>seats(cid).filter(x=>x.s.kind===kind&&x.sl.c===cid&&x.sl.rk===rk);
  function slotAns(s,k){const x=(s.sl||{})[k];if(!x||!x.c)return '';if(x.a!==undefined)return x.a;const c=get(x.c);if(!c||!c.st)return '';const L=mine(x.c,x.rk,s.kind).pop();return L&&L.s.id===s.id&&L.k===k?stOf(c,x.rk)[s.kind==='Callbacks'?'cb':'aud']:''}
  const whoName=v=>{if(!v)return '';if(String(v).startsWith('pp~')){try{return GrovePeople.nameOf(GrovePeople.get(v)||{})}catch(x){return ''}}const c=get(v);return c?c.name:''};
  const roundWhen=(c,rk)=>{const s=stOf(c,rk);const kind=s.round===1?['Auditions']:s.round===2?['Callbacks']:[];const x=seats(c.id).filter(y=>kind.includes(y.s.kind)).pop();
    if(x)return md(x.s.date)+(x.t!=null?' · '+fmtT(x.t):tape(x.s)?' · tape':'');return s.on?md(s.on):''};

  // ---------- css: the Print panel and the older printed sheets (the screens are in grove-cast.css)
  const css=`
  .cs-lbl{display:block;font-size:11px;font-weight:900;text-transform:capitalize;margin-bottom:4px}
  .cs-pr .fr{display:flex;gap:16px}.cs-pr .ff{flex:1;margin-top:11px;font-size:11px}.cs-pr .ff b{display:block}.cs-pr .ff .l1{display:block;height:24px;border-bottom:1px solid #1a1a1a}.cs-pr .ff .l2{display:block;height:44px;border:1px solid #1a1a1a;margin-top:5px}
  .cs-pr .ops{display:flex;gap:20px;margin-top:6px;flex-wrap:wrap}.cs-pr .bx{display:inline-block;width:10px;height:10px;border:1px solid #1a1a1a;margin-right:5px;vertical-align:-1px}
  .clp details>summary .car{display:inline-block;transition:transform .12s}.clp details[open]>summary .car{transform:rotate(90deg)}
  .clp label input[type=checkbox]{width:16px;flex:none;padding:0}
  .cs-sw{width:30px;height:30px;border:1.5px solid #111;cursor:pointer;padding:0}.cs-sw.on{border-width:3px;outline:2px solid #fff;outline-offset:-5px}
  .cs-pk{display:flex;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid #ece4d6;font-weight:700}
  .cas-pv{background:#ece6db;padding:14px;max-height:60vh;overflow:auto;--z:.72;margin-top:12px}@media(max-width:700px){.cas-pv{padding:8px;--z:.36}}
  .cs-pr{font:11px Lato,sans-serif;color:#111}.cs-pr .hd{display:flex;align-items:flex-end;gap:16px;border-bottom:2px solid var(--th);padding-bottom:8px;margin-bottom:12px}
  .cs-pr .hd .t{font:600 26px/1.1 "EB Garamond",serif;color:var(--th)}.cs-pr .hd .k{font-weight:900;font-size:13px;letter-spacing:.05em;text-transform:uppercase;margin-top:3px}.cs-pr .hd .r{margin-left:auto;text-align:right;font-size:11.5px;line-height:1.5}
  .cs-pr table{border-collapse:collapse;width:100%;font-size:11px;table-layout:fixed}.cs-pr th{background:var(--th);color:#fff;border:1px solid #1a1a1a;font-weight:900;padding:5px 6px;text-align:left;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .cs-pr td{border:1px solid #1a1a1a;height:30px;padding:2px 6px;vertical-align:middle;overflow-wrap:anywhere}.cs-pr p{margin:0 0 10px;font-size:12.5px;line-height:1.5}
  .cs-pr .bar{background:var(--th);color:#fff;border:1px solid #1a1a1a;font-weight:900;padding:3px 6px;display:flex;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  `;
  function addCss(){try{GroveClear.addCss()}catch(x){}if(document.getElementById('castCss'))return;const s=document.createElement('style');s.id='castCss';s.textContent=css;document.head.appendChild(s)}
  const day1=()=>{const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b);return ks.length?(DAYS[ks[0]].iso||''):''};
  const dayTxt=d=>{const o=DAYS[d]||{};return 'Day '+d+(o.iso?' · '+wd(o.iso):o.date?' · '+o.date:'')};

  const href=u=>/^https?:\/\//i.test(u)?u:'https://'+String(u).replace(/^\/+/,'');
  // 1.8 (People 22): the confirmed actor's facts live on the Roster; their candidate card shows them, each a way to its field there
  const pidOf=(c,rk)=>(c.pids&&c.pids[rk])||c.pid||'';
  function rosterP(c,rk){const s=stOf(c,rk);const id=pidOf(c,rk);if(!id||s.round!==4||s.out||!window.GrovePeople)return null;const p=GrovePeople.get(id);return p||null}
  // the other roles this person is confirmed in
  const alsoPlays=(c,rk)=>(c.roles||[]).filter(x=>x!==rk&&stOf(c,x).round===4&&!stOf(c,x).out&&!/^b:/.test(x)).map(roleOf).filter(Boolean);
  const twins=(a,b)=>a.scs.filter(x=>b.scs.includes(x));
  // who gives up a role when someone else is confirmed for it
  const wasIn=(rk,id)=>forRole(rk).filter(o=>o.id!==id&&stOf(o,rk).round===4&&active(o,rk));
  // a candidate as lists show them: the confirmed actor's name, union, home base and minor are the Roster's
  function live(c,rk){const p=rosterP(c,rk);if(!p)return c;const st=p.start||{};return Object.assign({},c,{name:GrovePeople.nameOf(p)||c.name,union:p.union||'',home:st.v||'',minor:!!p.minor})}
  // a shoot day in a Roster person's conflicts: on = can't work it (a one-day entry); off = that one-day entry goes
  function avDay(pid,d,on){const iso=(DAYS[d]||{}).iso;if(!iso||!window.GrovePeople)return;const B=GrovePeople.avBox(pid);const L=B.av;
    const has=L.findIndex(a=>a.kind==='out'&&a.from===iso&&(a.to||a.from)===iso);
    if(on&&has<0&&!(typeof avOn==='function'&&(avOn(L,iso)||{}).out))L.push({kind:'out',from:iso,to:iso,time:null,note:''});
    else if(!on&&has>=0)L.splice(has,1)}
  const dayOf=(c,d,RP)=>{if(RP&&typeof avOn==='function'){const iso=(DAYS[d]||{}).iso;if((avOn(GrovePeople.avOf(RP),iso)||{}).out)return 'no';const v=(c.days||{})[d]||'';return v==='no'?'':v}return (c.days||{})[d]||''};
  // ---------- 55 Sessions
  function slotKeys(s){const ks=new Set(Object.keys(s.sl||{}));if(room(s)&&s.start!=null&&s.end!=null&&+s.slot>0)for(let t=s.start;t+ +s.slot<=s.end+0.01;t+=+s.slot)ks.add('t'+t);
    return [...ks].sort((a,b)=>(slotT(a)??1e9)-(slotT(b)??1e9)||a.localeCompare(b))}
  const sesRound=s=>s.kind==='Callbacks'?2:1;
  // who can go in a session: anyone at that round who isn't in it; people already seen in another session of its kind are listed apart
  function notPlaced(s){const rd=sesRound(s),here=new Set(),bef=new Set();for(const x of sessions())for(const k in x.sl||{}){const y=x.sl[k];if(!y||!y.c)continue;if(x.id===s.id)here.add(y.c+'|'+y.rk);else if(x.kind===s.kind)bef.add(y.c+'|'+y.rk)}
    const o={fresh:[],seen:[]};for(const c of cands())if(!c.bg)for(const rk of c.roles||[]){const st=stOf(c,rk);if(st.out)continue;if(rd===1?st.round>1:st.round!==2)continue;const z=c.id+'|'+rk;if(here.has(z))continue;const r=roleOf(rk);if(r)(bef.has(z)?o.seen:o.fresh).push({c,r})}return o}

  // ---------- 56 Breakdown
  function projDef(){const h=H();const doc=(h&&h.doc)||{};let dir='',prod='';try{const cr=GrovePeople.all().filter(p=>p.kind==='crew');const by=re=>cr.filter(p=>(p.roles||[]).some(r=>re.test(r.title||''))).map(p=>p.name).filter(Boolean).join(', ');dir=by(/^director$/i);prod=by(/^producer$/i)}catch(x){}
    const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b).map(d=>DAYS[d].iso).filter(Boolean);const pl=((doc.places||[])[0])||{};
    return {title:title(),format:'',producer:prod,director:dir,genre:'',union:window.GroveDetails?GroveDetails.agName(GroveDetails.get('agreement')):'',logline:'',shoot:ks.length?(ks.length>1?`${md(ks[0])} – ${mdy(ks[ks.length-1])}`:mdy(ks[0])):'',place:[pl.city,pl.state].filter(Boolean).join(', '),pay:'',how:'',by:''}}
  // what the role is hired as (Hired As, in Roles); a lead still reads as Lead in the breakdown
  const sizeOf=(r,o)=>{const v=hiredAs(r);return v==='Principal'?(o.size&&!['Supporting','Day Player','Featured'].includes(o.size)?o.size:'Lead'):v||o.size||''};
  // 1.8 home 13: these read live everywhere; a copy typed here before only fills a gap
  const LIVE=['title','producer','director','shoot','place','union'];
  function projNow(c){const D=projDef(),P=Object.assign({},D,c.proj);for(const k of LIVE)P[k]=D[k]||(c.proj||{})[k]||'';return P}
  function bdText(html){const c=cfg(),P=Object.assign(projNow(c),{logline:GroveDetails.get('logline'),genre:GroveDetails.get('genre')});const B=t=>html?`<b>${e(t)}</b>`:t;const X=t=>html?e(t):t;const paras=[];
    paras.push([B(String(P.title||'').toUpperCase()),X([P.format,P.genre].filter(Boolean).join(' · ')),X(P.union||'')].filter(Boolean).join('\n'));
    const who=[P.producer?'Producer: '+P.producer:'',P.director?'Director: '+P.director:''].filter(Boolean).map(X).join('\n');if(who)paras.push(who);
    if(P.logline)paras.push(X(P.logline));
    const sh=[P.shoot||P.place?`Shoots ${[P.shoot,P.place?'in '+P.place:''].filter(Boolean).join(' ')}.`:'',P.pay?P.pay.replace(/\.?$/,'.'):''].filter(Boolean).map(X).join('\n');if(sh)paras.push(sh);
    for(const r of roles()){const o=c.roles[r.rk]||{};if(o.skip)continue;const n=r.days.length;const size=sizeOf(r,o);
      if(r.kind==='bg'){paras.push(B(r.name)+X(` · Background${r.need?` · ${r.need} ${r.need===1?'person':'people'}`:''}${n?` · ${n} day${n===1?'':'s'}`:''}`)+(o.desc?'\n'+X(o.desc):''));continue}
      const ga=[o.gender,o.age].filter(Boolean).join(', ');
      paras.push(B(r.name)+X(`${size?' · '+size:''}${ga?' · '+ga:''}${n?` · ${n} day${n===1?'':'s'}`:''}`)+([o.desc,o.req].filter(Boolean).length?'\n'+X([o.desc,o.req].filter(Boolean).join(' ').trim()):''))}
    if(P.how||P.by)paras.push(X(`To submit: ${P.how||''}${P.by?`${P.how?' ':''}by ${wd(P.by)}`:''}`.trim().replace(/\.?$/,'.')));
    return paras}
  // ---------- printing: one panel for what to print and its look (shared with Scouting)
  const LK={th:null,all:true,items:[],on:{},o:{},file:'',pv:false};
  const hs=()=>LK.items.length>0&&LK.items.every(it=>it.house);
  const lookTheme=()=>{if(LK.th)return LK.th;if(hs())return GroveHouse.theme();try{const t=GroveSheets.lay().theme;if(/^#[0-9a-f]{6}$/i.test(t))return t.toLowerCase()}catch(x){}return '#bd5103'};
  const bwOn=()=>{try{return !!wmCfgB().bw}catch(x){return false}};
  const markOn=()=>{if(hs())return GroveHouse.on('markH');try{return wmCfgB().mark!==false}catch(x){return true}};
  function lookHTML(){const th=lookTheme();return `<div class="clp" style="padding:0;gap:14px"><div class="hd"><h2>Print</h2><button class="cl-btn" aria-label="Close" onclick="closeModal()">✕</button></div>
    <div>${LK.items.map(it=>` <label class="cs-pk"><input type="checkbox" class="cl-ck" ${LK.on[it.k]?'checked':''} onchange="GroveLook.on('${it.k}',this.checked)">${e(it.l)}</label>${it.opts&&LK.on[it.k]?`<div style="display:flex;gap:18px;flex-wrap:wrap;padding:7px 0 9px 28px">${it.opts.map(([k,l])=>`<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="cl-ck" style="width:16px" ${LK.o[k]?'checked':''} onchange="GroveLook.sub('${k}',this.checked)"><b>${e(l)}</b></label>`).join('')}</div>`:''}`).join('')}</div>
    <details ${open.get('look')===false?'':'open'} ontoggle="GroveCast.tog('look',this.open)"><summary><span class="car">▸</span> Look</summary><div style="display:flex;flex-direction:column;gap:12px;margin-top:12px"><span class="cs-lbl" style="margin:0">Theme color</span>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${THEMES.map(([n,c])=>`<button type="button" class="cs-sw ${th===c?'on':''}" aria-label="${n}" title="${n}" style="background:${c}" onclick="GroveLook.theme('${c}')"></button>`).join('')}<input class="cl-fld" aria-label="Theme color code" value="${e(th)}" style="width:96px;margin-left:6px" onchange="GroveLook.theme(this.value)"></div>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="cl-ck" style="width:16px" ${bwOn()?'checked':''} onchange="GroveLook.bw(this.checked)"><b>Printing in B&amp;W</b></label>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="cl-ck" style="width:16px" ${LK.all?'checked':''} onchange="GroveLook.all(this.checked)"><b>Use this look for all of this production’s sheets</b></label>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="cl-ck" style="width:16px" ${markOn()?'checked':''} onchange="GroveLook.mark(this.checked)"><b>Clementine Films credit</b></label></div></details>
    ${LK.pv?`<div class="cas-pv prpages" id="csPv">Laying out the pages…</div>`:''}
    <div class="ft" style="margin-top:0"><button class="cl-btn" style="margin-left:auto" onclick="GroveLook.preview()">${LK.pv?'Hide preview':'Preview'}</button><button class="cl-btn o" onclick="GroveLook.print()">Print</button></div></div>`}
  function lookSrc(){const th=bwOn()?'#111111':lookTheme();const its=LK.items.filter(it=>LK.on[it.k]);let h='';for(const it of its){try{h+=it.fn(th)}catch(x){console.error(x)}}
    const foot=its.length===1?its[0].foot||its[0].l:'';return {h,sel:its.map(it=>[it.k,it.l]),opt:{bw:bwOn(),prep:e([title().toUpperCase(),foot].filter(Boolean).join('  ·  '))},file:groveFile(its.length===1?(its[0].file||its[0].l):LK.file||'Package')}}
  function lookDraw(){const b=document.querySelector('#mdl .mbox');if(!b)return;b.innerHTML=lookHTML();b.style.width=LK.pv?'min(760px,94vw)':'';
    if(LK.pv){const el=document.getElementById('csPv');const s=lookSrc();if(!s.sel.length){el.textContent='Tick something to print.';return}
      GrovePrint.build(s.h,s.opt).then(ps=>{const x=document.getElementById('csPv');if(!x)return;x.innerHTML='';ps.forEach(p=>{const w=document.createElement('div');w.className='pgw';const land=p.classList.contains('landscape');w.style.width=`calc(${land?11:8.5}in * var(--z))`;w.style.height=`calc(${land?8.5:11}in * var(--z))`;w.appendChild(p);x.appendChild(w)});const pm=document.getElementById('prMeasure');if(pm)pm.innerHTML=''})}}
  // "all of this production's sheets": call sheets, DPRs and on-set paperwork (the sheet theme), the budget, and the info forms
  function lookKeep(){if(!LK.th||!LK.all)return;const h=H();if(!h)return;
    try{const L=GroveSheets.lay();if((L.theme!==LK.th||(hs()&&!L.themeOn))&&h.canEdit(['call'])){L.theme=LK.th;if(hs())L.themeOn=true;h.put('cslay',{t:'cslay',ar:'call',w:['call'],d:L})}}catch(x){console.warn(x)}
    try{if(window.GroveBB&&GroveBB.canEdit()){const b=GroveBB.BB();if(b&&b.setup&&b.setup.theme!==LK.th){b.setup.theme=LK.th;GroveBB.saveBB(b)}}}catch(x){console.warn(x)}
    try{const r=h.get('ifq');if(r&&r.d&&r.d.theme&&r.d.theme!==LK.th&&h.canEdit(['people']))h.put('ifq',{t:'ifq',ar:'people',w:['people'],d:Object.assign({},r.d,{theme:LK.th})})}catch(x){console.warn(x)}}
  window.GroveLook={open(items,on,file){addCss();LK.items=items;LK.on={};items.forEach(it=>LK.on[it.k]=!!(on||[]).includes(it.k));if(items.length&&!items.some(it=>LK.on[it.k]))LK.on[items[0].k]=true;LK.th=null;LK.all=true;LK.pv=false;LK.o={};LK.file=file||'';modal('');lookDraw()},
    on(k,v){LK.on[k]=!!v;lookDraw()},sub(k,v){LK.o[k]=!!v;lookDraw()},
    theme(v){v=String(v||'').trim().toLowerCase();if(!/^#/.test(v))v='#'+v;if(!/^#[0-9a-f]{6}$/.test(v)){lookDraw();return}LK.th=v;lookKeep();lookDraw()},
    bw(v){try{const w=wmCfgB();w.bw=!!v;wmSave(w)}catch(x){}lookDraw()},all(v){LK.all=!!v;lookKeep();lookDraw()},mark(v){try{const w=wmCfgB();w[hs()?'markH':'mark']=!!v;wmSave(w)}catch(x){}lookDraw()},
    preview(){LK.pv=!LK.pv;lookDraw()},
    print(){const s=lookSrc();if(!s.sel.length){toast('Tick something to print');return}lookKeep();closeModal();GrovePrint.print(()=>s)},
    head(th,kind,right){return `<div class="hd"><div><div class="t">${e(title())}</div><div class="k">${e(kind)}</div></div><div class="r">${right||''}</div></div>`},
    page(th,inner,land){return `<section class="prpage ${land?'landscape':'portrait'}"><div class="cs-pr" style="--th:${th}">${inner}</div></section>`},AR,THEMES};

  const crewBy=re=>{try{return GrovePeople.all().filter(p=>p.kind==='crew'&&(p.roles||[]).some(r=>re.test(r.title||''))).map(p=>p.name).filter(Boolean).join(', ')}catch(x){return ''}};
  
  // the prints' own data (grove-castpr.js draws them): a session with its slots in order, open ones too
  const spl=t=>String(t||'').split(/\s+·\s+/).join('\n');
  // the open session, else the next one to come (what Sessions itself opens on)
  const curSes=()=>{const L=sessions();return (selS&&L.find(s=>s.id===selS))||L.find(s=>s.date>=today())||L[L.length-1]};
  function sesData(th){const s=curSes()||{};const tape=!room(s);const rn=rk=>{const r=rk?roleOf(rk):null;return r?nice(r.name):''};
    return {th,tape,cb:s.kind==='Callbacks',date:s.date||'',from:tape?'':fmtT(s.start),to:tape?'':fmtT(s.end),place:spl(s.place),reader:s.reader||'',dir:crewBy(/^director$/i),prod:crewBy(/^producer$/i),
      sl:slotKeys(s).map(k=>{const x=(s.sl||{})[k]||{};const c=x.c?get(x.c):null;const t=slotT(k);const o={t:t!=null?fmtT(t):'',n:c?live(c,x.rk).name||'Not Named':'',id:x.c||'',r:rn(x.rk),sides:x.rk?(cfg().roles[x.rk]||{}).sides||'':'',note:x.note||''};
        if(c&&x.w){o.w=whoName(x.w);o.wid=x.w;o.wr=rn(x.wrk)}return o}).filter(o=>o.n||o.t)}}
  const prSign=th=>GrovePages.sign(sesData(th)),prRoom=th=>GrovePages.room(sesData(th));
  const prForm=th=>{let qs=[];try{qs=GroveInfo.audQs()}catch(x){}return GrovePages.form(sesData(th),qs)};
  function prBd(th){const c=cfg(),P=Object.assign(projNow(c),{logline:GroveDetails.get('logline'),genre:GroveDetails.get('genre')});
    return GrovePages.brk({th,title:P.title,format:P.format,genre:P.genre,union:P.union,log:P.logline,pay:P.pay,how:P.how,by:P.by,aud:c.dates.aud,cb:c.dates.cb,shoot:P.shoot,place:P.place,dir:P.director,prod:P.producer,
      roles:roles().filter(r=>!(c.roles[r.rk]||{}).skip).map(r=>{const o=c.roles[r.rk]||{},bg=r.kind==='bg';return {n:nice(r.name),size:bg?'Background':sizeOf(r,o),need:bg?r.need:0,days:r.days.length,ga:bg?'':[o.gender,o.age].filter(Boolean).join(', ').replace(/(\d)\s*–\s*(\d)/g,'$1 to $2'),desc:o.desc||'',req:bg?'':o.req||''}})})}
  // one candidate as the Candidates page shows them
  function candData(c0,r){const rk=r.rk,c=live(c0,rk),s=stOf(c,rk),RP=rosterP(c0,rk),RC=RP?GrovePeople.contact(RP.id):null,pv=priv(c.id),cc=canContact();
    const mine=seats(c.id).filter(y=>(y.sl.c===c.id&&y.sl.rk===rk)||(y.sl.w===c.id&&(y.sl.wrk||rk)===rk));const last=k=>mine.filter(y=>k.includes(y.s.kind)).pop();
    const A=last(['Auditions']),B=last(['Callbacks']);const wh=x=>x&&x.s.date?(tape(x.s)?'tape, ':'')+md(x.s.date):'',here=(x,rd)=>x&&x.s.date>today()?'up':x||s.round>=rd?1:0;
    const reads=[];for(const y of mine){const o=y.sl.c===c.id?y.sl.w:y.sl.c;const w=o?whoName(o):'';if(w){const p=reads.find(z=>z.w===w);if(p){if(y.sl.note)p.note=[p.note,y.sl.note].filter(Boolean).join(' ')}else reads.push({w,note:y.sl.note||''})}}
    const dy={};for(const d of r.days){const v=dayOf(c0,d,RP);if(v)dy[d]=v}
    let conf=(c.info||{}).conf||'';if(RP)conf=GrovePeople.avOf(RP).map(x=>(typeof avText==='function'?avText(x):'')+(x.note?', '+x.note:'')).concat(String(RP.conf||'').trim()||[]).join('\n');
    const L=c.links||{};const w=roundWhen(c,rk).split(' · ')[0];const also=(c.roles||[]).filter(x=>x!==rk).map(roleOf).filter(Boolean).map(x=>nice(x.name)).join(', ');
    return {id:c.id,n:c.name||'Not Named',ch:+s.choice||0,round:s.round,stage:s.out||G_ttl(ROUNDS[s.round]),w,aud:s.aud,audw:wh(A),audh:here(A,1),cb:s.cb,cbw:wh(B),cbh:here(B,2),reads,dy,conf,un:c.union||'',home:c.home||'',trav:c.hire==='Travels',
      cell:cc?(RC?RC.cell:pv.cell)||'':'',u:[['Headshot',L.head],['Résumé',L.res],['Reel',L.reel],['Self-Tape',L.tape]].filter(x=>x[1]).map(([l,u])=>[l,href(u)]),priv:cc?pv.notes||'':'',also}}
  const G_ttl=t=>GroveHouse.cap(t);
  function prList(th){const R=roles();const r=R.find(x=>x.rk===selRole)||R[0];if(!r)return '';
    const st=roleStat(r),cast=st.n===4;const byCh=(a,b)=>(a.ch||9)-(b.ch||9)||a.n.localeCompare(b.n);
    // once the role is cast, the choices who were released are still who's next
    const L=forRole(r.rk).filter(c=>active(c,r.rk)||(cast&&stOf(c,r.rk).out==='Released'&&+stOf(c,r.rk).choice)).map(c=>candData(c,r)).sort(byCh);
    const top=L.filter(x=>x.ch).slice(0,3),conf=cast?L.find(x=>x.round===4):null;
    return GrovePages.cand({th,role:nice(r.name),id:r.kind==='cast'?r.id:'',days:r.days,sc:r.scs,cast:cast?(st.who||(conf||{}).n||''):'',next:cast?L.find(x=>x.ch&&x!==conf&&x.n!==st.who)||null:null,priv:canContact()&&!!LK.o.priv,links:!!LK.o.links,top,rest:L.filter(x=>!top.includes(x))})}
  function printItems(){const s=curSes();const R=roles();const r=R.find(x=>x.rk===selRole)||R[0];const its=[];const add=(k,l,fn,file,x)=>its.push(Object.assign({k,l,fn,foot:file,file,house:1},x||{}));
    if(s){const tape=!room(s);if(!tape)add('room','Room Schedule',prRoom,'Room Schedule');if(!tape)add('sign',s.kind==='Callbacks'?'Callback Sign-In':'Audition Sign-In',prSign,s.kind==='Callbacks'?'Callback Sign-In':'Audition Sign-In');
      if(window.GroveInfo){const m=new Set(slotKeys(s).map(k=>((s.sl||{})[k]||{}).c).filter(Boolean)).size;add('form',m?`Audition Forms · ${m} and 1 Blank`:'Audition Form · 1 Blank',prForm,'Audition Form')}}
    add('bd','Casting Breakdown',prBd,'Casting Breakdown');
    if(r&&r.kind==='bg'){if(window.GroveOnset&&GroveOnset.skinsSrc)add('list',r.days.length?`Skins · ${daysLabel(r.days)}`:'Skins · Blank',()=>GroveOnset.skinsSrc(r.days),'Skins',{file:r.days.length===1?'Skins_D'+r.days[0]:'Skins'})}
    else if(r)add('list','Candidates · '+nice(r.name),prList,'Candidates',{file:'Candidates_'+nice(r.name),opts:[canContact()?['priv','Private Notes']:null,['links','Links']].filter(Boolean)});return its}

  // ---------- actions
  function cupd(id,fn){let c=get(id);if(!c){const L=legacyBg().find(x=>x.id===id);if(L){c=Object.assign({},L);delete c.legacy}}if(!c||!canEdit())return null;fn(c);put('cand',c);return c}
  // how a candidate sits against the role's requirements in the Producer's Brief (the reason beside the director's Choice)
  function fitLine(c,rk){try{if(!window.GroveHat)return '';const t=GroveHat.fitText('person',c,rk);if(!t)return '';GroveHat.fitCss();return `<div class="ef-line">${e(t)}</div>`}catch(x){return ''}}
  function setSt(id,rk,patch){return cupd(id,c=>{c.st=c.st||{};c.st[rk]=Object.assign(stOf(c,rk),patch)})}
  // the Roster follows the round: Offer → Offer out, Confirmed → the person on the Roster
  // what Casting knows goes onto the Roster person: typed fields and accepted audition answers (contact, union, agent,
  // minor / guardian, sizes, conflicts, skills), so their Cast info form comes prefilled
  // 1.8 (People 22): a newly confirmed actor's facts go onto the Roster; the same actor confirmed again only fills what the Roster doesn't have
  function rosterFill(c,p,rk){const GP=GrovePeople;let same=(rk?pidOf(c,rk):c.pid)===p.id;const has=v=>same&&v!=null&&String(v).trim()!=='';
    // P39 (Dec 21): a different actor confirmed for the role starts clean: nothing of the actor before them stays (contact, guardian, agent, sizes, conflicts, under 18)
    const was=String(GP.nameOf?GP.nameOf(p):p.name||'').trim().toLowerCase(),now=String(c.name||'').trim().toLowerCase();
    // Dec 24: the actor before them left the production: their contact, papers, budget lines and days worked stay theirs (grove-people.js recast)
    const other=was&&cands().some(o=>o.id!==c.id&&(o.pid===p.id||Object.values(o.pids||{}).includes(p.id))&&String(o.name||'').trim().toLowerCase()===was);
    if(now&&(other||!(was&&GP.sameName(was,now)))){const r=GP.recast(p.id,was?GP.nameOf(p):'',c.name);same=r==='back';p=GP.get(p.id)||p}
    if(!has(p.name))GP.set(p.id,'name',c.name||'');if(c.union&&!has(p.union))GP.set(p.id,'union',c.union);if(c.minor&&!(same&&p.minor!=null))GP.set(p.id,'minor',true);
    if(c.home&&!(same&&p.start&&(p.start.v||p.start.m==='addr')))GP.set(p.id,'start.v',c.home);
    const pv=priv(c.id);const ct=GP.contact(p.id)||{};if(canContactEdit())for(const k of ['cell','email','agent','gName','gCell','gEmail','gRel','dob'])if(pv[k]&&!has(k==='agent'?GP.agentOf(p):ct[k]))GP.setC(p.id,k,pv[k]);
    const sz=p.sizes||{};for(const k in pv.sizes||{})if(pv.sizes[k]&&!has(sz[k]))GP.set(p.id,'size.'+k,pv.sizes[k]);const i=c.info||{};if(i.conf&&!has(p.conf))GP.set(p.id,'conf',i.conf);if(i.skills&&!has(p.skills))GP.set(p.id,'skills',i.skills);
    for(const d in c.days||{})if(c.days[d]==='no')avDay(p.id,d,true);
    // the headshot is the Roster's picture from now on
    const u=(rawPic(c.id)||{}).u;if(u&&!(GP.get(p.id)||{}).photo)GP.set(p.id,'photo',u)}
  const PRIVF=['cell','email','agent','gName','gCell','gEmail','gRel','dob'];
  function toRoster(c,rk,round,out,was,both){const r=roleOf(rk);if(!r||r.kind==='bg')return;const p=rosterOf(r);if(!p)return;const GP=GrovePeople;
    if(round===4&&!out){const lost=wasIn(rk,c.id);
      // Plays Both: the second character points at the actor's one record (GrovePeople.plays); otherwise their facts go onto this role's own
      const o=both?alsoPlays(c,rk)[0]:null,m=o&&GP.get(pidOf(c,o.rk));if(m)GP.plays(m.id,p.id);else rosterFill(c,p,rk);GP.set(p.id,'book','Confirmed');
      const cur=get(c.id);if(m)cur.pids=Object.assign({[o.rk]:pidOf(cur,o.rk)},cur.pids||{},{[rk]:p.id});else{cur.pid=p.id;delete cur.pids;if(!canContactEdit())cur.wc=1}
      // everything else they were up for lets them go
      for(const x of cur.roles||[])if(x!==rk&&!stOf(cur,x).out&&!(both&&stOf(cur,x).round===4))cur.st[x]=Object.assign(stOf(cur,x),{out:'Released',on:today()});
      put('cand',cur);
      for(const z of lost)setSt(z.id,rk,{round:3,out:'Released'});
      const h=H();if(h)h.note('people',`${c.name} cast as ${r.name}`);return}
    const nm=GP.nameOf(p);const mine=pidOf(c,rk)===p.id||(nm&&nm===c.name);
    // PL13: moved back a round, passed on or released: the role opens again, and what is theirs stays under their name (they come back with it)
    const off=mine&&nm&&(out||was===4||p.book==='Confirmed');if(off){GP.uncast(p.id);dropPid(c.id,rk)}
    if(round===3&&!out){if(!nm||mine)GP.set(p.id,'book','Offer out')}
    else if(!off&&(p.book==='Confirmed'&&mine||p.book==='Offer out'&&(mine||!nm&&!forRole(rk).some(o=>o.id!==c.id&&stOf(o,rk).round===3&&!stOf(o,rk).out))))GP.set(p.id,'book','')}
  // someone who played two roles keeps one of them: that role's record is theirs now
  // confirmed by someone who can't see contacts (wc): what Casting holds goes onto the Roster once somebody who may opens Casting
  function contactAfter(){const h=H();if(!h||!canEdit()||!canContactEdit()||!(h._sensOn||{}).contact)return;const L=cands().filter(c=>c.wc);if(!L.length)return;const GP=GrovePeople;
    h.quiet(()=>{for(const c of L){const p=c.pid&&GP.get(c.pid);if((c.roles||[]).some(k=>stOf(c,k).round===4&&!stOf(c,k).out)){if(!p||GP.nameOf(p)!==c.name)continue;/* the Roster hasn't heard yet */const pv=priv(c.id),ct=GP.contact(p.id)||{};for(const k of ['cell','email','agent','gName','gCell','gEmail','gRel','dob'])if(pv[k]&&!String((k==='agent'?GP.agentOf(p):ct[k])||'').trim())GP.setC(p.id,k,pv[k])}
      const x=get(c.id);delete x.wc;put('cand',x)}})}
  function dropPid(id,rk){const c=get(id);if(!c||!c.pids||!c.pids[rk])return;const L=Object.keys(c.pids).filter(x=>x!==rk);cupd(id,x=>{if(L.length>1){x.pids=Object.assign({},x.pids);delete x.pids[rk];x.pid=x.pids[L[0]]}else{x.pid=x.pids[L[0]]||x.pid;delete x.pids}})}

  // ---------- headshots: one small picture per candidate, its own record, so a list doesn't carry them. Once confirmed it's the Roster's
  const picId=id=>'candp~'+String(id).replace(/^cand~/,'');
  function rawPic(id){const h=H();const r=h&&h.get(picId(id));return r&&r.d&&r.d.u?r.d:null}
  function picOf(c,rk){for(const k of [rk,...(c.roles||[])]){const p=k?rosterP(c,k):null;if(p&&p.photo)return p.photo}const h=H();const r=h&&h.get(picId(c.id));return r&&r.d&&r.d.u?(window.GroveImg&&GroveImg.urlOf?GroveImg.urlOf(r):r.d.u):''}
  async function putPic(id,rk,file){if(!file||!canEdit())return;let u='';
    try{const b=await createImageBitmap(file,{imageOrientation:'from-image'});const W=248,G=312,k=Math.max(W/b.width,G/b.height),v=document.createElement('canvas');v.width=W;v.height=G;const x=v.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,G);x.imageSmoothingQuality='high';
      x.drawImage(b,(W-b.width*k)/2,(G-b.height*k)*.3,b.width*k,b.height*k);u=v.toDataURL('image/jpeg',.84)}catch(e){toast('This picture can’t be opened here. Save it as JPG or PNG and try again.');return}
    const c=get(id);if(!c||c.bg||!canEdit())return;const h=H();const p=rk?rosterP(c,rk):null;h.undoStep&&h.undoStep();if(p)GrovePeople.set(p.id,'photo',u);else h.put(picId(id),{t:'candp',ar:'people',w:['people'],d:{u,at:Date.now()}});render()}
  function delPic(id,rk){const c=get(id);if(!c||!canEdit())return;const p=rk?rosterP(c,rk):null;const h=H();h.undoStep&&h.undoStep();if(p&&p.photo)GrovePeople.set(p.id,'photo','');if(rawPic(id))h.remove(picId(id));render()}
  function bgRelease(c,on){const h=H();if(!h)return;const id='clr~bg'+c.id.slice(5);const r=roleOf((c.roles||[])[0]);const cur=h.get(id);
    if(on&&!cur&&h.canEdit(['clear']))h.put(id,{t:'clr',ar:'clear',w:['clear'],d:{kind:'bg',n:c.name||'',as:r?nice(r.name):'Background',days:r?r.days.join(', '):'',minor:bgKid(c),st:1,at:Date.now()}});
    else if(on&&cur&&h.canEdit(['clear'])&&cur.d&&cur.d.n!==c.name)h.put(id,{t:'clr',ar:'clear',w:['clear'],d:Object.assign({},cur.d,{n:c.name||''})})}
  // one Undo step, however many records it touches
  const one=fn=>{const h=H();if(h&&h.undoStep)h.undoStep();return h&&h.joinStep?h.joinStep(fn):fn()};
  function addSes(kind,fmt,date){if(!canEdit())return;const c=cfg(),rm=!fmt;const id='cses~'+nid();put('cses',{id,kind,fmt:fmt||'',what:fmt==='Elsewhere'?'Directing Exercise':'',date:date||(kind==='Callbacks'?c.dates.cb:c.dates.aud)||'',start:rm?600:null,end:rm?780:null,slot:kind==='Callbacks'?20:10,place:'',reader:'',sl:{}});view='Sessions';selS=id;selC=null;slotF=null;render()}
  function place(sid,k,v){if(!v)return;const [cid,rk]=String(v).split('|');const s=getS(sid);if(!s||!canEdit())return;s.sl=s.sl||{};
    if(!k){if(!room(s))k='c'+cid+rk.replace(/\W/g,'');else{k=slotKeys(s).find(x=>!(s.sl[x]&&s.sl[x].c));
        // every slot taken: the session runs one slot longer
        if(!k){if(s.start==null||!(+s.slot>0)){toast('Type a start time first');return}const e=Math.max(s.end==null?s.start:s.end,...Object.keys(s.sl).map(x=>slotT(x)==null?0:slotT(x)+ +s.slot));k='t'+e;s.end=e+ +s.slot}}}
    one(()=>{s.sl[k]=Object.assign({},s.sl[k]||{},{c:cid,rk,inv:(s.sl[k]||{}).inv||''},mine(cid,rk,s.kind).length?{a:''}:{});put('cses',s);const c=get(cid);const rd=sesRound(s);if(c&&stOf(c,rk).round<rd)setSt(cid,rk,{round:rd})});render()}
  // Move To: another open slot, here or in a later session of the kind; the invite and the note go with them, the times they came and left don't
  function move(sid,k,to,tk){const a=getS(sid),b=to===sid?a:getS(to);if(!a||!b||!canEdit()||!(a.sl||{})[k]||((b.sl||{})[tk]||{}).c)return;one(()=>{const x=a.sl[k];delete a.sl[k];b.sl=b.sl||{};if(b!==a){delete x.in;delete x.out}b.sl[tk]=x;put('cses',a);if(b!==a)put('cses',b)});if(slotF===k)slotF=null;render()}
  /* an answer: on a session it's that session's own, and the round's too when it's the latest; on the round it's the latest session's too */
  function answer(id,rk,f,v,sid,sk){const c=get(id);if(!c||!canEdit())return;const kind=f==='cb'?'Callbacks':'Auditions';const L=mine(id,rk,kind).pop();
    one(()=>{if(sid){const s=getS(sid),x=s&&(s.sl||{})[sk];if(!x)return;const nv=slotAns(s,sk)===v?'':v;x.a=nv;put('cses',s);if(!L||L.s.id===sid&&L.k===sk)setSt(id,rk,{[f]:nv});return}
      const nv=stOf(c,rk)[f]===v?'':v;setSt(id,rk,{[f]:nv});if(L){const s=getS(L.s.id);s.sl[L.k].a=nv;put('cses',s)}});render()}
  // a round, asked for from the Wall, the panel or the keys. Someone already confirmed elsewhere is asked about first
  function setRound(id,rk,n,both){const c0=get(id);if(!c0||!canEdit())return;const w0=stOf(c0,rk);one(()=>{const c=setSt(id,rk,{round:n,out:'',on:today()});if(c)toRoster(c,rk,n,'',w0.out?null:w0.round,both)});render()}
  function setOut(id,rk,w){const c0=get(id);if(!c0||!canEdit())return;const was=stOf(c0,rk);const out=was.out===w?'':w;
    // taken back: someone who was confirmed is confirmed again through the same question
    if(!out&&was.round===4&&alsoPlays(c0,rk).length){askBoth(id,rk);return}
    one(()=>{const c=setSt(id,rk,{out,on:today()});if(c)toRoster(c,rk,was.round,out,was.out?null:was.round)});render()}
  const askBoth=(id,rk)=>GroveCastWall.both(id,rk);
  function round(id,rk,n){const c=get(id);if(!c)return;const s=stOf(c,rk);if(n===4&&(s.round!==4||s.out)&&alsoPlays(c,rk).length){askBoth(id,rk);return}setRound(id,rk,n)}
  function bothGo(id,rk,v){const c=get(id);if(!c||!canEdit())return;const o=alsoPlays(c,rk);one(()=>{if(v!=='both')for(const r of o){const x=setSt(id,r.rk,{out:'Released',on:today()});if(x)toRoster(x,r.rk,4,'Released',4)}const w0=stOf(get(id),rk);const x=setSt(id,rk,{round:4,out:'',on:today()});if(x)toRoster(x,rk,4,'',w0.out?null:w0.round,v==='both')});render()}
  // + Role. A Cast or Featured Extra role is the character's own record from the start: Script Desk's tag finds it by name and the mark goes
  function addRole(kind,name,hire){name=String(name||'').trim();if(!canEdit()||!name)return null;const U=name.toUpperCase();let rk='';
    if(kind==='Background'){rk='b:'+U;const c=cfg();if(!roles().some(r=>r.rk===rk)){c.extra.push({rk,name:U});putCfg(c)}}
    else rk=GroveHire.add(kind,name,hire);
    if(rk){view='Candidates';selRole=rk;selC=null;open.set('b'+rk,true);render()}return rk}
  function moveRole(rk,d){if(!canEdit())return;const L=roles().map(r=>r.rk),i=L.indexOf(rk),j=i+d;if(i<0||j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];const c=cfg();c.ord=L;const h=H();h.undoStep&&h.undoStep();putCfg(c);render()}
  function moveTo(rk,j){const i=roles().findIndex(r=>r.rk===rk);if(!canEdit()||i<0||i===j)return;const L=roles().map(r=>r.rk);L.splice(j,0,L.splice(i,1)[0]);const c=cfg();c.ord=L;const h=H();h.undoStep&&h.undoStep();putCfg(c);render()}
  function invite(sid){const s=getS(sid);if(!s)return;const L=slotKeys(s).map(k=>({k,x:(s.sl||{})[k]})).filter(o=>o.x&&o.x.c);if(!L.length){toast('No one is in this session yet');return}
    const txt=o=>{const c=get(o.x.c)||{};const r=roleOf(o.x.rk)||{name:''};const sd=(cfg().roles[o.x.rk]||{}).sides;const t=slotT(o.k);const w=o.x.w?whoName(o.x.w):'';const first=String(c.name||'').split(/\s+/)[0]||'';
      const what=tape(s)?`We’d love a self-tape from you for ${nice(r.name)} in ${title()}.\n\nDue: ${wd(s.date)}${s.place?`\nSend it to: ${s.place}`:''}`:`We’d love to see you for ${nice(r.name)} in ${title()}${s.kind==='Callbacks'?' (callback)':''}.\n\nWhen: ${wd(s.date)}${t!=null?' at '+fmtT(t):''}${s.place?`\nWhere: ${s.place}`:''}${w?`\nReading with: ${w}`:''}`;
      return `Hi ${first},\n\n${what}${sd?`\nSides: Scene ${sd}`:''}\n\nPlease reply to confirm.\n\n${crewBy(/^producer$/i)||''}`.trim()};
    invite._=L.map(txt);invite._s=sid;invite._k=L.map(o=>o.k);
    GroveCastWall.invite(L.map(o=>(get(o.x.c)||{}).name||''),invite._)}
  async function copy(t,btn){try{await navigator.clipboard.writeText(t)}catch(x){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(y){}a.remove()}if(btn){const o=btn.textContent;btn.textContent='Copied';setTimeout(()=>{btn.textContent=o},1400)}}

  {const _r=render;render=function(){const here=()=>typeof PROD!=='undefined'&&PROD&&GroveBoard.tool()==='people'&&page==='Casting';const pp=document.getElementById('pp');
    // leaving Casting: its panel goes with it
    if(pp&&pp.classList.contains('cwpp')&&!here()){pp.classList.remove('cwpp');pp.innerHTML='';panel.classList.remove('open','cwdk')}
    _r();if(!here())return;addCss();const h0=H();
    if(h0&&h0.sensCan('contact','v')&&!h0._sensOn.contact)h0.sensLoad('contact').then(()=>render());
    if(h0&&!contactAfter.on&&cands().some(c=>c.wc)){contactAfter.on=1;setTimeout(()=>{try{contactAfter()}finally{contactAfter.on=0}},0)}
    GroveCastWall.draw(main,panel,pp)}}

  if(window.GroveGo&&GroveGo.view)GroveGo.view('people','cast',()=>({view,selRole,selC,selS,flt,wall,ptab}),o=>{({view=view,selRole=selRole,selC=selC,selS=selS,flt=flt,wall=wall,ptab=ptab}=o)});
  // for the screens (grove-castwall.js): what they read, and the few things about the page they set
  const st8={get view(){return view},get selRole(){return selRole},set selRole(v){selRole=v},get selC(){return selC},set selC(v){selC=v},get selS(){return selS},set selS(v){selS=v},get q(){return q},get flt(){return flt},get wall(){return wall},set wall(v){wall=v},get ptab(){return ptab},set ptab(v){ptab=v},get mob(){return mob},set mob(v){mob=v},get slotF(){return slotF},set slotF(v){slotF=v}};
  window.GroveCast={
    _x:{H,ROUNDS,SHOWN,UNION,KINDS,FMTS,DATES,BST,st:st8,open,today,dt,wd,md,mdy,fmtT,parseT,qk,uq,title,canEdit,canContact,canContactEdit,get,getS,priv,cfg,roles,roleOf,hiredAs,nice,snap,cands,stOf,active,forRole,bgFor,bgDays,bgKid,curRes,rosterOf,roleStat,sessions,slotT,cbCount,seats,mine,slotAns,whoName,tape,seen,room,day1,dayTxt,daysLabel,pgs,href,rosterP,pidOf,alsoPlays,twins,wasIn,live,dayOf,slotKeys,notPlaced,projNow,sizeOf,picOf,putPic,delPic,crewBy},
    state:()=>({view,selRole,selC,selS}),restore(o){if(!o)return;if(o.view)view=o.view;if('selRole' in o)selRole=o.selRole;if('selC' in o)selC=o.selC;if('selS' in o)selS=o.selS},
    // 1.8 (People 2): Booking lives in Casting until the actor is confirmed, then on the Roster. null = the Roster holds it.
    bookOf(p){try{if(!p||(p.kind!=='cast'&&p.kind!=='dp'))return null;const r=roles().find(x=>p.kind==='cast'?(x.kind==='cast'&&String(x.id)===String(p.ck)):(x.kind==='dp'&&x.name===p.role));if(!r)return null;
      const all=forRole(r.rk);if(!all.length)return null;const conf=all.find(c=>pidOf(c,r.rk)===p.id&&stOf(c,r.rk).round===4&&!stOf(c,r.rk).out);if(conf)return null;
      const s=roleStat(r);const txt=SHOWN[s.n-1]+(s.who?' · '+s.who:'');return {txt,dest:{t:'people',p:'Casting',f:'',o:{run:['GroveCast.openRole',encodeURIComponent(r.rk)]},title:'People › Casting'}}}catch(x){return null}},fit(id,key,v){cupd(id,c=>{c.fit=Object.assign({},c.fit||{});if(v)c.fit[key]=v;else delete c.fit[key]});render()},tog(k,on){open.set(k,!!on)},
    view(v){view=v;selC=null;mob=false;slotF=null;GroveCastWall.fresh();render()},search(v){q=v;GroveKeep.calm('#cwq',render)},
    flt(v){flt=v;render()},role(k){selRole=uq(k);selC=null;mob=true;render()},openRole(k){selRole=uq(k);view='Candidates';selC=null;mob=false;open.set('b'+selRole,true);GroveCastWall.fresh();GroveCastWall.show(selRole);if(GroveBoard.tool()!=='people'||page!=='Casting')GroveShell.tool('people','Casting');else render()},
    pick(id,k){if(id&&!/^cand~/.test(id))id='cand~'+id;selC=id;mob=!!id;if(id){const c=get(id);if(k)selRole=uq(k);else if(c&&!(c.roles||[]).includes(selRole))selRole=(c.roles||[])[0]||selRole;if(view!=='Sessions'&&view!=='Candidates')view='Candidates';if(selRole)open.set('b'+selRole,true)}render()},ses(id){selS=id;selC=null;mob=false;slotF=null;render()},
    date(k,v){const c=cfg();c.dates[k]=v;delete c.cnt[k];putCfg(c);render()},
    rule(){const d1=day1();if(!d1||!canEdit())return;const c=cfg();DATES.forEach(([k,,w])=>{c.cnt[k]=w;c.dates[k]=addDays(d1,-7*w)});putCfg(c);render()},
    calTick(k,on){const c=cfg();if(on)c.cal[k]=true;else delete c.cal[k];putCfg(c);render()},
    // the Schedule's Calendar: ticked casting dates are deadlines, every session is an event
    calItems(){const out={dl:[],ses:[]};try{const c=cfg();const N={bd:'Casting breakdown ready',post:'Casting posted',aud:'Auditions',cb:'Callbacks',offer:'Casting offers accepted',reh:'Rehearsal'};
      for(const [k] of DATES)if(c.cal[k]&&c.dates[k])out.dl.push({k,iso:c.dates[k],name:N[k],cnt:+c.cnt[k]||0});
      for(const s of sessions())if(s.date)out.ses.push({id:s.id,iso:s.date,kind:tape(s)?'Self-tapes due':seen(s)?s.what||'Seen Elsewhere':s.kind,at:s.start!=null?fmtT(s.start):'',time:s.start!=null?fmtT(s.start)+(s.end!=null?' – '+fmtT(s.end):''):'',place:tape(s)?'':s.place||''})}catch(x){}return out},
    goSes(id){selS=id;view='Sessions';selC=null;mob=false;slotF=null;GroveShell.tool('people','Casting')},goDates(){view='Roles';selC=null;mob=false;open.set('dates',true);GroveShell.tool('people','Casting')},
    // the audition form (Info Forms' Audition list) reads and writes the candidate through these
    fget(id,m){const c=get(id)||{};const pv=priv(id);if(m==='name')return c.name||'';if(PRIVF.includes(m))return pv[m]||'';if(m==='union')return c.union||'';if(m==='minor')return c.minor?'Yes':'No';if(m==='bg')return (c.info||{}).bg?'Yes':'No';
      if(m==='conf'||m==='skills')return (c.info||{})[m]||'';if(m.startsWith('size.'))return (pv.sizes||{})[m.slice(5)]||'';return ''},
    fset(id,P){const h=H();if(!h||!canEdit())return;cupd(id,c=>{for(const m in P){const v=P[m];if(m==='name')c.name=v;else if(m==='union')c.union=v;else if(m==='minor')c.minor=v==='Yes';else if(m==='bg')c.info=Object.assign({},c.info||{},{bg:v==='Yes'});else if(m==='conf'||m==='skills')c.info=Object.assign({},c.info||{},{[m]:v})}});
      if(canContactEdit()){const pv=Object.assign({},priv(id));let ch=false;for(const m in P){if(PRIVF.includes(m)){pv[m]=P[m];ch=true}else if(m.startsWith('size.')){pv.sizes=Object.assign({},pv.sizes||{},{[m.slice(5)]:P[m]});ch=true}}if(ch)h.sensPut(id,'contact',pv)}
      const c=get(id);if(c&&!c.bg)for(const rk of c.roles||[])if(stOf(c,rk).round===4&&!stOf(c,rk).out){const r=roleOf(rk);const p=r&&rosterOf(r);if(p)rosterFill(c,p,rk)}},
    fkeep(id,o,wait){const h=H();if(!h||!canEdit())return;if(canContactEdit())h.sensPut(id,'contact',Object.assign({},priv(id),{form:o}));cupd(id,c=>{c.form=Object.assign({},c.form||{},{got:today()});if(wait)c.form.wait=wait;else delete c.form.wait;if(!c.form.on)c.form.on=today()})},
    fkept(id){return priv(id).form||null},
    fmark(id,p){if(!p)return (get(id)||{}).form||{};cupd(id,c=>{c.form=Object.assign({},c.form||{},p);if(!c.form.wait)delete c.form.wait})},
    forms(sid){const s=getS(sid);if(!s||!window.GroveInfo)return;const ids=[...new Set(slotKeys(s).map(k=>((s.sl||{})[k]||{}).c).filter(Boolean))];if(!ids.length){toast('No one is in this session yet');return}GroveInfo.audAll(ids)},
    newRole(){GroveCastWall.newRole()},addRole,moveTo,moveRole,
    roleSet(k,f,v){const rk=uq(k);const c=cfg();c.roles[rk]=Object.assign({},c.roles[rk]||{},{[f]:v});putCfg(c);render()},
    proj(k,v){const c=cfg();c.proj[k]=v;putCfg(c);render()},
    addC(k,name,ses){if(!canEdit())return null;name=String(name||'').trim();if(!name)return null;const rk=uq(k);const id='cand~'+nid();one(()=>{put('cand',{id,name,roles:[rk],st:{[rk]:{round:ses?1:0,out:'',choice:'',aud:'',cb:'',on:today()}},links:{},days:{}});if(ses){const s=getS(ses);if(s){s.sl=s.sl||{};s.sl['c'+id+rk.replace(/\W/g,'')]={c:id,rk,inv:'',a:''};put('cses',s)}}});open.set('b'+rk,true);render();return id},
    addBg(k,name){if(!canEdit())return null;name=String(name||'').trim();if(!name)return null;const rk=uq(k);const id='cand~'+nid();const h=H();h.undoStep&&h.undoStep();put('cand',{id,bg:true,name,roles:[rk],bst:'Reached out',free:''});open.set('b'+rk,true);render();return id},
    cset(id,k,v){const c=cupd(id,x=>{x[k]=v});if(c&&c.bg&&c.bst==='Confirmed')bgRelease(c,true);// a confirmed actor's new name goes to the Roster; it isn't a new confirmation (no second log line, nothing reset)
      if(c&&!c.bg&&k==='name')for(const rk of c.roles||[])if(stOf(c,rk).round===4&&!stOf(c,rk).out){const r=roleOf(rk);const p=r&&rosterOf(r);if(p&&GrovePeople.nameOf(p)!==(c.name||''))GrovePeople.set(p.id,'name',c.name||'')}render()},
    pset(id,k,v){putPriv(id,k,v);render()},
    link(id,k,v){cupd(id,c=>{c.links=Object.assign({},c.links||{},{[k]:String(v||'').trim()})});render()},
    cday(id,d,v,k){const c0=get(id);const rk=k?uq(k):c0?(c0.roles||[])[0]:null;const RP=c0&&rk?rosterP(c0,rk):null;
      // 1.8 (People 32): for the confirmed actor, Conflict / Free is a day in their one set of conflicts on the Roster
      if(RP)avDay(RP.id,d,v==='no');
      cupd(id,c=>{c.days=Object.assign({},c.days||{});if(v)c.days[d]=v;else delete c.days[d]});render()},
    info(id,k,v){cupd(id,c=>{c.info=Object.assign({},c.info||{},{[k]:v})});render()},
    offer(id,k,v,rk){one(()=>{const c=cupd(id,c=>{c.offer=Object.assign({},c.offer||{},{[k]:v})});
      // the day an offer is made is the day they're at Offer Out
      if(c&&k==='on'&&v&&rk){rk=uq(rk);const w0=stOf(c,rk);if(w0.round<3&&!w0.out){const x=setSt(id,rk,{round:3,on:v});if(x)toRoster(x,rk,3,'',w0.round)}}});render()},
    notify(id,k,on){const rk=uq(k);setSt(id,rk,{nt:on?today():''});render()},
    notifyRest(k){if(!canEdit())return;const rk=uq(k);one(()=>{
      for(const o of forRole(rk)){const s=stOf(o,rk);if(s.round===4&&!s.out)continue;if(s.nt)continue;setSt(o.id,rk,Object.assign({nt:today()},s.out?{}:{out:'Released'}))}});render()},
    rst(id,k,f,v){setSt(id,uq(k),{[f]:f==='choice'?(v?+v:''):v});render()},
    res(id,k,f,v,sid,sk){answer(id,uq(k),f,v,sid,sk)},
    round(id,k,n){round(id,uq(k),+n)},bothGo(id,k,v){bothGo(id,uq(k),v)},out(id,k,w){setOut(id,uq(k),w)},
    // the second role they read for; one they're confirmed in, or were let go from, isn't touched
    also(id,k,v){const rk=uq(k);cupd(id,c=>{const keep=(c.roles||[]).filter(x=>x===rk||x===v||stOf(c,x).round===4||stOf(c,x).out);c.roles=[...new Set([...keep,...(v?[v]:[])])];c.st=c.st||{};
      if(v&&(!c.st[v]||c.st[v].out))c.st[v]={round:stOf(c,rk).round>1?1:stOf(c,rk).round,out:'',choice:'',aud:'',cb:'',on:today()};for(const x in c.st)if(!c.roles.includes(x))delete c.st[x]});render()},
    cdel(id){const h=H();if(!h||!canEdit())return;one(()=>{
      for(const s of ses0()){let ch=false;for(const k in s.sl||{}){if(s.sl[k].c===id){delete s.sl[k];ch=true}else if(s.sl[k].w===id){delete s.sl[k].w;delete s.sl[k].wrk;ch=true}}if(ch)put('cses',s)}
      const c=get(id);if(c&&c.bg){if(h.get('clr~bg'+id.slice(5))){const k=cfg();k.bgLeft=Object.assign({},k.bgLeft||{},{[id]:1});putCfg(k)}}
      else if(c)for(const rk of c.roles||[]){const s=stOf(c,rk),r=roleOf(rk),p=r&&rosterOf(r);if(s.round===4&&!s.out&&p&&pidOf(c,rk)===p.id)GrovePeople.uncast(p.id)}
      if(h.get(picId(id)))h.remove(picId(id));h.remove(id)});if(selC===id){selC=null;mob=false}render()},
    bst(id,v){const c=cupd(id,x=>{x.bst=v});if(c)bgRelease(c,v==='Confirmed');render()},
    bgFree(id,v){cupd(id,x=>{x.free=v!==undefined?v:x.free==='y'?'n':x.free==='n'?'':'y'});render()},
    newSes(){GroveCastWall.newSes()},addSes,move,
    sset(id,k,v){const s=getS(id);if(!s||!canEdit())return;s[k]=v;if(k==='fmt'){if(v){s.start=null;s.end=null}else if(s.start==null){s.start=600;s.end=780}if(v==='Elsewhere'&&!s.what)s.what='Directing Exercise'}put('cses',s);render()},
    stime(id,k,v){const t=parseT(v);const s=getS(id);if(!s||!canEdit())return;if(t==null&&String(v).trim()){toast('Type a time like 1:00 PM');render();return}s[k]=t;put('cses',s);render()},
    sdel(id){const h=H();if(h&&canEdit()){h.undoStep&&h.undoStep();h.remove(id);selS=null;selC=null;mob=false;render()}},
    place,unplace(sid,k){const s=getS(sid);if(!s||!canEdit())return;const h=H();h.undoStep&&h.undoStep();delete s.sl[k];if(slotF===k)slotF=null;put('cses',s);render()},
    slot(sid,k,f,v){const s=getS(sid);if(!s||!canEdit()||!s.sl||!s.sl[k])return;if((f==='in'||f==='out')&&room(s)){const t=parseT(v);if(t!=null)v=fmtT(t)}s.sl[k][f]=v;put('cses',s);render()},
    pair(sid,k,v){const s=getS(sid);if(!s||!canEdit()||!s.sl[k])return;const [w,wrk]=String(v||'').split('|');if(w){s.sl[k].w=w;s.sl[k].wrk=wrk}else{delete s.sl[k].w;delete s.sl[k].wrk}put('cses',s);
      if(w&&!w.startsWith('pp~')){const c=get(w);if(c&&stOf(c,wrk).round<2)setSt(w,wrk,{round:2})}render()},
    invite,_inv(i){return (invite._||[])[i]||''},
    inviteCopy(btn,i){const t=(document.getElementById('cwInvT')||{}).value||'';copy(t,btn);const s=getS(invite._s);const k=(invite._k||[])[i];if(s&&s.sl[k]&&!s.sl[k].inv){s.sl[k].inv='Invited';put('cses',s);render()}},
    copyBd(btn){copy(bdText(false).join('\n\n'),btn)},
    print(on){GroveLook.open(printItems(),on,'Casting')},
    // for the Roster, the hub and the sample
    // each part of the crowd marked a minor that has nobody in it yet
    bgKids(){try{return roles().filter(r=>r.kind==='bg'&&r.minor).map(r=>({rk:r.rk,name:r.name}))}catch(x){return []}},
    // PL15: a background person's release whose person was passed on or taken out of Casting
    bgGone(cid){const c=get(cid);return c?c.bst!=='Confirmed':!!(cfg().bgLeft||{})[cid]},
    // the Roster passed on a confirmed actor: the same here. wasCast = they were un-cast here before the two went together
    passedOn(pid){for(const c of cands())for(const rk of c.roles||[]){if(pidOf(c,rk)!==pid)continue;const s=stOf(c,rk);if(s.round===4&&!s.out){setSt(c.id,rk,{out:'Passed',on:today()});dropPid(c.id,rk)}}},
    wasCast(pid,n){const p=GrovePeople.get(pid);if(!p||p.book==='Confirmed')return false;const has=(c,rk)=>pidOf(c,rk)===pid;const L=cands().filter(c=>!c.bg&&(c.pid===pid||Object.values(c.pids||{}).includes(pid))&&String(c.name||'').trim()===n);const on=c=>(c.roles||[]).some(rk=>{const s=stOf(c,rk);return has(c,rk)&&s.round===4&&!s.out});return L.length>0&&!L.some(on)},
    // PL17: the Breakdown's sides open in Script Desk at their scene
    sidesGo(k){const rk=uq(k),o=cfg().roles[rk]||{},r=roleOf(rk);const sc=String(o.sides||'').split(/[\s,;–-]+/).find(x=>S[x])||((r&&r.scs)||[])[0];sdGo(sc)},
    bgConfirmed(){try{return cands().filter(c=>c.bg&&c.bst==='Confirmed').map(c=>{const r=roleOf((c.roles||[])[0]);return {id:c.id,name:c.name,role:r?r.name:'',rk:r?r.rk:'',days:bgDays(c),home:c.home||'',minor:bgKid(c),cell:priv(c.id).cell||'',gd:priv(c.id).gName||'',need:r?+r.need||0:0,scs:r?r.scs:[]}})}catch(x){return []}},
    // a walk-on added in Clearances on the day: a confirmed background person on WALK-ONS, on that day (Clearances keeps the release)
    walkOn(name,day){if(!canEdit())return null;const c=cfg();if(!roles().some(r=>r.rk===WALK)){c.extra.push({rk:WALK,name:'WALK-ONS'});putCfg(c)}
      const id='cand~'+nid();put('cand',{id,bg:true,name:String(name||'').trim(),roles:[WALK],bst:'Confirmed',days:day!=null?String(day):'',free:''});const x=get(id);if(x)bgRelease(x,true);return id},
    // the way to a background person here, for the tools that only show them
    bgDest(id){const c=get(id)||legacyBg().find(x=>x.id===id);const rk=c?(c.roles||[])[0]:WALK;return {t:'people',p:'Casting',f:'#cwnm',o:{run:['GroveCast.pick',id,encodeURIComponent(rk)]},title:'Background · Casting'}},
    tile(){try{const R=roles().filter(r=>r.kind!=='bg');if(!R.length)return '';const n=R.filter(r=>roleStat(r).n===4).length;return `${n} of ${R.length} cast`}catch(x){return ''}},
    seed(h,o){const P=(id,t,d)=>h.put(id,{t,ar:'people',w:['people'],d});if(o.cfg)P('castcfg','castcfg',o.cfg);
      for(const c of o.cands||[]){const d=Object.assign({},c);const id=d.id;const pv=d.priv;delete d.id;delete d.priv;P(id,'cand',d);if(pv)h.sensPut(id,'contact',pv)}
      for(const s of o.sessions||[]){const d=Object.assign({},s);const id=d.id;delete d.id;P(id,'cses',d)}}};
})();
