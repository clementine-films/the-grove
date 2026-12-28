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
     cses~<id>   a session {kind 'Self-tapes'|'Auditions'|'Callbacks', date, start, end, slot, place, reader,
                  sl:{key:{c candidate, rk, w partner, inv '', 'Invited', 'Confirmed', in, out, note}}}
   Yes / Maybe / No is kept per round (st[rk].aud, st[rk].cb). The director ranks (Choice 1 · 2 · 3).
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
  const KINDS=['Self-tapes','Auditions','Callbacks'];
  const DATES=[['bd','Breakdown ready',6],['post','Posted',5],['aud','Auditions',4],['cb','Callbacks',3],['offer','Offers accepted',2],['reh','Rehearsal',1]];
  const BST=['Reached out','Confirmed','Passed'];
  const THEMES=[['Burnt Orange','#bd5103'],['Maroon','#7a2e22'],['Navy','#1f3a5f'],['Forest','#2f5233'],['Charcoal','#333333'],['Plum','#5b2a5e'],['Black','#111111']];
  let view='Roles',selRole=null,selC=null,selS=null,q='',flt='All';const open=new Map();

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
    dps.forEach(r=>mk('d:'+r,'dp','',r,Object.keys(S).filter(k=>tags((S[k].d||{})['Featured Extras']).includes(r))));
    const bg={};for(const k of Object.keys(S)){const s=S[k];const L=tags((s.d||{})['Background']);let hit=false;
      for(const t of L){const m=/^(\d+)\s*[x×]?\s+(.+)$/i.exec(t);const nm=(m?m[2]:t).toUpperCase();const n=m?+m[1]:0;const b=bg[nm]=bg[nm]||{scs:[],n:0};b.scs.push(k);b.n=Math.max(b.n,n);hit=true}
      if(!hit&&+s.bg>0){const b=bg.BACKGROUND=bg.BACKGROUND||{scs:[],n:0};b.scs.push(k);b.n=Math.max(b.n,+s.bg)}}
    Object.keys(bg).sort().forEach(nm=>mk('b:'+nm,'bg','',nm,bg[nm].scs,{need:bg[nm].n}));
    for(const x of c.extra)if(!out.some(r=>r.rk===x.rk))mk(x.rk,'bg','',x.name,[],{need:0,own:true});
    for(const r of out){const o=c.roles[r.rk]||{};if(r.kind==='bg'&&o.need!=null&&o.need!=='')r.need=+o.need||0}
    for(const r of out){if(r.kind==='bg'){if(GrovePeople.roleKid('Background',r.name))r.minor=true}else{const p=rosterOf(r);if(p&&p.minor)r.minor=true}}
    return out}
  // someone in the crowd: under 18 when ticked, or when their role is marked a minor in Script Desk and nobody has said
  const bgKid=c=>c.minor!=null?!!c.minor:(c.roles||[]).some(k=>/^b:/.test(k)&&GrovePeople.roleKid('Background',k.slice(2)));
  const roleOf=rk=>roles().find(r=>r.rk===rk)||null;
  const hiredAs=r=>r.kind==='cast'?GroveHire.ofCast(r.id):r.kind==='dp'?GroveHire.ofRole(r.name):'Background';
  const roleLabel=r=>r.kind==='cast'?`${r.id} · ${r.name}`:r.kind==='dp'?`${hiredAs(r)==='Background'?'BG':'FE'} · ${r.name}`:`BG · ${r.name}`;
  const nice=s=>String(s||'').toLowerCase().replace(/(^|[\s\-–])([a-z])/g,(m,a,b)=>a+b.toUpperCase());

  // ---------- candidates
  const cands=()=>all('cand');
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
    if(conf&&p&&conf.pid===p.id&&p.book!=='Confirmed'){const rest=L.filter(c=>c!==conf);const o=rest.some(c=>stOf(c,r.rk).round===3);return {n:o?3:rest.some(c=>stOf(c,r.rk).round>=1)?2:1,who:'',L:rest,gone:{c:conf,book:p.book||'Not set'},offer:o}}
    if(conf||(nm&&p.book==='Confirmed'))return {n:4,who:conf?conf.name:nm,L};
    if(L.some(c=>stOf(c,r.rk).round===3)||(p&&p.book==='Offer out'))return {n:3,who:(L.find(c=>stOf(c,r.rk).round===3)||{}).name||nm,L,offer:true};
    if(L.some(c=>stOf(c,r.rk).round>=1))return {n:2,who:'',L};
    return {n:1,who:nm&&!L.length?nm:'',L}}
  const lad=(n,W)=>`<span class="cl-lad${n===W.length?' done':''}" role="img" aria-label="Step ${n} of ${W.length}">${W.map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}<b>${W[n-1]}</b></span>`;
  // sessions a person is in: [{s session, k slot key, sl slot, t minutes}]
  const sessions=()=>all('cses').sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')||(a.start||0)-(b.start||0));
  const slotT=k=>/^t\d+$/.test(k)?+k.slice(1):null;
  // callbacks per role: the count typed, or the callback sessions this person sits in for the role
  function cbCount(c,rk){const s=stOf(c,rk);if(s.cbn!==''&&s.cbn!=null)return +s.cbn||0;return seats(c.id).filter(x=>x.s.kind==='Callbacks'&&((x.sl.c===c.id&&x.sl.rk===rk)||(x.sl.w===c.id&&(x.sl.wrk||x.sl.rk)===rk))).length}
  function seats(cid){const out=[];for(const s of sessions())for(const k in s.sl||{}){const x=s.sl[k];if(x.c===cid||x.w===cid)out.push({s,k,sl:x,t:slotT(k)})}return out}
  const whoName=v=>{if(!v)return '';if(String(v).startsWith('pp~')){try{return GrovePeople.nameOf(GrovePeople.get(v)||{})}catch(x){return ''}}const c=get(v);return c?c.name:''};
  const roundWhen=(c,rk)=>{const s=stOf(c,rk);const kind=s.round===1?['Auditions','Self-tapes']:s.round===2?['Callbacks']:[];const x=seats(c.id).filter(y=>kind.includes(y.s.kind)).pop();
    if(x)return md(x.s.date)+(x.t!=null?' · '+fmtT(x.t):x.s.kind==='Self-tapes'?' · tape':'');return s.on?md(s.on):''};

  // ---------- css
  const css=`
  .cs-dates{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;padding:4px 16px 16px}
  .cs-dates label>span,.cs-lbl{display:block;font-size:10.5px;font-weight:900;text-transform:capitalize;margin-bottom:4px}
  .cs-dates input{width:100%}.cs-dates .cs-cal{display:flex;gap:6px;align-items:center;margin-top:7px;font-weight:700;font-size:12.5px;cursor:pointer}.cs-dates .cs-cal input{width:16px;flex:none}.cs-cnt{font-size:12px;margin-top:4px}
  .cs-pr .fr{display:flex;gap:16px}.cs-pr .ff{flex:1;margin-top:11px;font-size:11px}.cs-pr .ff b{display:block}.cs-pr .ff .l1{display:block;height:24px;border-bottom:1px solid #1a1a1a}.cs-pr .ff .l2{display:block;height:44px;border:1px solid #1a1a1a;margin-top:5px}
  .cs-pr .ops{display:flex;gap:20px;margin-top:6px;flex-wrap:wrap}.cs-pr .bx{display:inline-block;width:10px;height:10px;border:1px solid #1a1a1a;margin-right:5px;vertical-align:-1px}
  @media(max-width:700px){.cs-two{flex-direction:column;align-items:stretch!important}.cs-two>*{width:100%!important;flex:none!important;box-sizing:border-box}.cs-bd{grid-template-columns:minmax(0,1fr)!important}}
  .cs-two{display:flex;gap:18px;align-items:flex-start}.cs-left{flex:none;display:flex;flex-direction:column;gap:8px}.cs-right{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px}
  .cs-rc{display:block;width:100%;box-sizing:border-box;text-align:left;padding:11px 14px;border:1px solid #ddd6c9;background:#fff;color:#111;font:inherit;cursor:pointer}
  .cs-rc.on{border:1.5px solid #111;box-shadow:inset 4px 0 0 #bd5103}.cs-rc b{font-size:14px}.cs-rc>span{display:block;margin-top:6px}
  .cs-h{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.cs-h h2{font:600 26px "EB Garamond",serif;margin:0}.cs-h .cl-chip{margin-left:0}.cs-h .sp{margin-left:auto;display:flex;gap:8px;align-items:center}
  .cl-chip.cs-cc{background:#fff;border-style:dashed}
  .clp details>summary .car,.cs-role>summary .car{display:inline-block;transition:transform .12s}.clp details[open]>summary .car,.cs-role[open]>summary .car{transform:rotate(90deg)}
  .clp label input[type=checkbox],.cs-bd input[type=checkbox]{width:16px;flex:none;padding:0}
  .cs-tight th,.cs-tight td{padding-left:9px!important;padding-right:9px!important}.cs-tight .cs-in{font-size:12.5px;padding:3px 5px}
  .cs-ymn{display:inline-flex;flex-wrap:nowrap;white-space:nowrap}.cs-ymn button{white-space:nowrap;font:700 11px Lato,sans-serif;padding:2px 8px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer;margin-left:-1.5px}.cs-ymn button:first-child{margin-left:0}
  .cs-ymn button.on{font-weight:900}.cs-ymn button.on.y{background:#d3ecd2;color:#12501a}.cs-ymn button.on.m{background:#fbe7a1;color:#5a4200}.cs-ymn button.on.n{background:#f8d9dc;color:#8a0010}.cs-ymn button.on.k{background:#111;color:#fff}
  .cs-ymn button:disabled{cursor:default}
  select.cs-hire{width:100%;padding:4px 4px;font-size:12.5px}.cs-sort{display:flex;gap:8px;align-items:center}.cs-sort .cl-btn{min-width:104px}.cs-sort select{width:150px;padding:4px;font-size:12.5px}
  .cs-res{display:inline-block;font-size:10.5px;font-weight:900;padding:2px 8px;text-transform:capitalize}.cs-res.y{background:#d3ecd2;color:#12501a}.cs-res.m{background:#fbe7a1;color:#5a4200}.cs-res.n{background:#f8d9dc;color:#8a0010}
  .cs-in{width:100%;box-sizing:border-box;font:inherit;border:1.5px solid #c9c0b0;background:#fff;padding:3px 6px;color:#111}
  .cs-fin{width:100%;box-sizing:border-box;font:inherit;border:1.5px solid transparent;background:transparent;padding:5px 7px;color:#111}.cs-fin:hover,.cs-fin:focus{border-color:#c9c0b0;background:#fff;outline:0}.cs-fin.b{font-weight:700}
  .cs-mn{display:inline-flex;gap:5px;align-items:center;font-size:11.5px;font-weight:700;margin-left:7px;white-space:nowrap}.cs-mn input{width:14px;height:14px;margin:0}
  .cas-x{background:none;border:0;font:900 15px Lato,sans-serif;cursor:pointer;color:#111;padding:0 4px}
  .cs-lk{color:#bd5103;font-weight:700;white-space:nowrap;text-decoration:none;cursor:pointer;background:none;border:0;padding:0;font-size:inherit;font-family:inherit}
  .cs-setup{background:#fff;border:1px solid #ddd6c9;padding:14px 16px;display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end}.cs-setup label>span{display:block;font-size:10.5px;font-weight:900;text-transform:capitalize;margin-bottom:4px}
  .cs-setup input,.cs-setup select{font:inherit;font-size:13px;border:1.5px solid #c9c0b0;background:#fff;padding:6px 8px;color:#111;box-sizing:border-box;width:100%}
  .cs-tray{background:#fff;border:1px solid #ddd6c9;padding:12px 16px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.cs-tray button{font:900 12px Lato,sans-serif;padding:4px 9px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer}
  .cas-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.cas-g2 .full{grid-column:1/-1}
  .cs-bd .lb>span:first-child{display:block;font-size:10.5px;font-weight:900;margin-bottom:4px}
  .cs-bd label>span{display:block;font-size:10.5px;font-weight:900;text-transform:capitalize;margin-bottom:4px}
  .cs-bd input,.cs-bd select,.cs-bd textarea{width:100%;box-sizing:border-box;font:400 13.5px Lato,sans-serif;border:1.5px solid #c9c0b0;background:#fff;padding:7px 9px;color:#111}.cs-bd textarea{resize:vertical;min-height:58px;line-height:1.45}
  .cs-role{border-top:1px solid #ddd6c9;padding:10px 0}.cs-role>summary{cursor:pointer;list-style:none;font-weight:900;font-size:14px}.cs-role>summary::-webkit-details-marker{display:none}.cs-role>div{margin-top:12px}
  .cs-txt{border:1px solid #ddd6c9;background:#fbf9f5;padding:16px 18px;font-size:13.5px;line-height:1.5;white-space:pre-wrap}
  .cs-url{grid-column:1/-1;display:flex;gap:8px;align-items:center}.cs-url>span{width:76px;flex:none;font-size:10.5px;font-weight:900;text-transform:capitalize;margin:0}
  .cs-row{grid-column:1/-1;display:flex;gap:10px;align-items:center}.cs-ses{grid-column:1/-1;display:flex;gap:10px;align-items:center;border-bottom:1px solid #ece4d6;padding-bottom:8px}
  .cs-sw{width:30px;height:30px;border:1.5px solid #111;cursor:pointer;padding:0}.cs-sw.on{border-width:3px;outline:2px solid #fff;outline-offset:-5px}
  .cs-pk{display:flex;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid #ece4d6;font-weight:700}
  .cas-pv{background:#ece6db;padding:14px;max-height:60vh;overflow:auto;--z:.72;margin-top:12px}
  .cs-pr{font:11px Lato,sans-serif;color:#111}.cs-pr .hd{display:flex;align-items:flex-end;gap:16px;border-bottom:2px solid var(--th);padding-bottom:8px;margin-bottom:12px}
  .cs-pr .hd .t{font:600 26px/1.1 "EB Garamond",serif;color:var(--th)}.cs-pr .hd .k{font-weight:900;font-size:13px;letter-spacing:.05em;text-transform:uppercase;margin-top:3px}.cs-pr .hd .r{margin-left:auto;text-align:right;font-size:11.5px;line-height:1.5}
  .cs-pr table{border-collapse:collapse;width:100%;font-size:11px;table-layout:fixed}.cs-pr th{background:var(--th);color:#fff;border:1px solid #1a1a1a;font-weight:900;padding:5px 6px;text-align:left;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .cs-pr td{border:1px solid #1a1a1a;height:30px;padding:2px 6px;vertical-align:middle;overflow-wrap:anywhere}.cs-pr p{margin:0 0 10px;font-size:12.5px;line-height:1.5}
  .cs-pr .bar{background:var(--th);color:#fff;border:1px solid #1a1a1a;font-weight:900;padding:3px 6px;display:flex;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  `;
  function addCss(){try{GroveClear.addCss()}catch(x){}if(document.getElementById('castCss'))return;const s=document.createElement('style');s.id='castCss';s.textContent=css;document.head.appendChild(s)}
  const tbl=(w,heads,rows,min,cls)=>`<div class="cl-ox"><table class="cl-t ${cls||''}" style="min-width:${min||w.reduce((a,x)=>a+(x||190),0)}px"><colgroup>${w.map(x=>x?`<col style="width:${x}px">`:'<col>').join('')}</colgroup><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const grp=(key,t,cnt,body,dflt,right)=>{const op=open.has(key)?open.get(key):!!dflt;return `<details class="cl-g" ${op?'open':''} ontoggle="GroveCast.tog('${e(key)}',this.open)"><summary><span class="car">▸</span><b>${t}</b><span class="cnt">${cnt}</span>${right?`<span class="r">${right}</span>`:''}</summary>${body}</details>`};
  const seg=(opts,cur,fn)=>`<div class="cl-seg" role="group">${opts.map(o=>{const [k,l]=Array.isArray(o)?o:[o,o];return `<button type="button" class="${k===cur?'on':''}" onclick="GroveCast.${fn}('${e(k)}')">${l}</button>`}).join('')}</div>`;
  const ymn=(c,rk,k,dis)=>`<span class="cs-ymn" role="group">${[['y','Yes'],['m','Maybe'],['n','No']].map(([v,l])=>`<button type="button" class="${stOf(c,rk)[k]===v?'on '+v:''}" ${dis?'disabled':''} onclick="event.stopPropagation();GroveCast.res('${c.id}','${qk(rk)}','${k}','${v}')">${l}</button>`).join('')}</span>`;
  const resChip=v=>v?`<span class="cs-res ${v}">${{y:'Yes',m:'Maybe',n:'No'}[v]}</span>`:'';
  const top=right=>`<div class="cl-top"><h1>Casting</h1>${seg(['Roles','Candidates','Sessions','Breakdown'],view,'view')}<div class="sp">${right||''}</div></div>`;
  const search=()=>`<input type="search" placeholder="Search" aria-label="Search casting" value="${e(q)}" oninput="GroveCast.search(this.value)">`;
  const day1=()=>{const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b);return ks.length?(DAYS[ks[0]].iso||''):''};
  const dayTxt=d=>{const o=DAYS[d]||{};return 'Day '+d+(o.iso?' · '+wd(o.iso):o.date?' · '+o.date:'')};

  // ---------- 53 Roles
  function rolesHTML(){const c=cfg(),R=roles(),ed=canEdit(),dis=ed?'':'disabled';const d1=day1();const now=today();const ql=q.trim().toLowerCase();
    const soon=v=>{if(!v||v<now)return '';const n=Math.round((dt(v)-dt(now))/864e5);return n<=7?`<span class="cl-tg a">${n===0?'TODAY':n===1?'TOMORROW':'IN '+n+' DAYS'}</span>`:''};
    let h=top(search()+(ed?`<button class="cl-btn o" onclick="GroveCast.newRole()">+ Role</button>`:''));
    const st=R.filter(r=>r.kind!=='bg').map(r=>roleStat(r).n);
    h+=`<div class="cl-sum"><span><b>${R.length}</b>role${R.length===1?'':'s'}</span><span><b>${st.filter(n=>n===4).length}</b>cast</span><span><b>${st.filter(n=>n===3).length}</b>offer out</span><span><b>${st.filter(n=>n===2).length}</b>auditioning</span><span><b>${st.filter(n=>n===1).length}</b>open</span></div>`;
    h+=grp('dates','Casting dates',d1?'Day 1 is '+wd(d1):'',`<div class="cs-dates">${DATES.map(([k,l])=>`<div><label><span>${l}${soon(c.dates[k])}</span><input type="date" class="cl-fld" ${dis} value="${e(c.dates[k]||'')}" onchange="GroveCast.date('${k}',this.value)"></label><label class="cs-cal"><input type="checkbox" class="cl-ck" ${c.cal[k]?'checked':''} ${dis} onchange="GroveCast.calTick('${k}',this.checked)">Calendar</label>${c.cnt[k]&&d1?`<div class="cs-cnt">${c.cnt[k]} week${c.cnt[k]===1?'':'s'} before Day 1</div>`:''}</div>`).join('')}</div>`,true,
      ed&&d1?`<button class="cl-btn s" onclick="event.preventDefault();GroveCast.rule()">6 · 5 · 4 · 3 · 2 · 1 weeks before Day 1</button>`:'');
    const W=[50,0,146,170,100,84,60,176,150],HD=['ID','Character','Hired As','Scenes','Works','Meeting','Yes','Status','Cast'];
    const hire=r=>{const v=hiredAs(r);return ed?`<select class="cl-fld cs-hire" aria-label="Hired as · ${e(r.name)}" onclick="event.stopPropagation()" onchange="GroveHire.set(decodeURIComponent('${qk(r.rk)}'),this.value)">${v?'':'<option value="" selected>Choose</option>'}${GroveHire.OPTS.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select>`:e(v)};
    const m=r=>!ql||(r.name+' '+forRole(r.rk).concat(bgFor(r.rk)).map(x=>x.name).join(' ')).toLowerCase().includes(ql);
    const scTxt=r=>r.scs.length?(r.scs.length>3?`${r.scs.length} scenes`:'Sc '+r.scs.join(', '))+' · '+pgs(r.e8)+(r.e8>8?' pgs':' pg'):'';
    const row=r=>{const s=roleStat(r);const yes=s.L.filter(x=>curRes(x,r.rk)==='y').length;
      return `<tr class="r" onclick="GroveCast.openRole('${qk(r.rk)}')"><td><b>${e(r.kind==='cast'?r.id:'')}</b></td><td><span class="cs-lk">${e(r.name)}</span></td><td>${hire(r)}</td><td>${scTxt(r)}</td><td>${daysLabel(r.days)}</td><td>${s.L.length||''}</td><td>${yes||''}</td><td>${lad(s.n,RSTAT)}</td><td>${s.n===4?`<b>${e(s.who)}</b>`:s.gone&&window.GroveGo?`<span onclick="event.stopPropagation()">${GroveGo.fact(e(s.gone.c.name+' · '+s.gone.book),{t:'people',p:'Roster',f:'.gp-f select|Booking',o:{run:['GrovePeople.at',s.gone.c.pid]},title:'People › Roster'})}</span>`:e(s.who||'')}</td></tr>`};
    const bgRow=r=>{const L=bgFor(r.rk);const n=L.filter(x=>x.bst==='Confirmed').length;
      return `<tr class="r" onclick="GroveCast.openRole('${qk(r.rk)}')"><td></td><td><span class="cs-lk">${e(r.name)}</span>${r.need?` <b>× ${r.need}</b>`:''}</td><td>Background</td><td>${scTxt(r)}</td><td>${daysLabel(r.days)}</td><td>${L.filter(x=>x.bst!=='Passed').length||''}</td><td></td><td><b>${n}${r.need?' of '+r.need:''}</b> confirmed</td><td></td></tr>`};
    const G=(k,t,L,fn,empty)=>grp('r:'+k,t,String(L.length),L.length?tbl(W,HD,L.filter(m).map(fn).join(''),1066):`<div style="padding:4px 16px 16px">${empty}</div>`,true);
    // roles saved under Day Players before Dec 22: each one sorted here, once
    const SR=R.filter(r=>!hiredAs(r)&&m(r));if(SR.length)h+=grp('r:sort','Hired As · To Choose',String(SR.length),tbl([0,300,160,180,110],['Character','Hired As','Lines','Scenes','Works'],SR.map(r=>{const sp=GroveHire.speaks(r.name),v=GroveHire.suggest(r.name),K=qk(r.rk);
      return `<tr class="r" onclick="GroveCast.openRole('${K}')"><td><span class="cs-lk">${e(r.name)}</span></td><td><div class="cs-sort" onclick="event.stopPropagation()">${ed?`<button class="cl-btn s o" onclick="GroveHire.set(decodeURIComponent('${K}'),${e(JSON.stringify(v))})">${v}</button><select class="cl-fld" aria-label="Hired as · ${e(r.name)}" onchange="GroveHire.set(decodeURIComponent('${K}'),this.value)"><option value="">Other</option>${GroveHire.OPTS.filter(o=>o!==v).map(o=>`<option>${o}</option>`).join('')}</select>`:''}</div></td><td>${sp.length?'Speaks in Sc '+e(sp.join(', ')):'No lines'}</td><td>${scTxt(r)}</td><td>${daysLabel(r.days)}</td></tr>`}).join(''),900),true);
    h+=G('cast','Cast',R.filter(r=>r.kind==='cast'),row,'Cast come from the script: tag them in Script Desk or the Schedule’s Scene Data.');
    h+=G('dp','Featured Extras',R.filter(r=>r.kind==='dp'&&hiredAs(r)==='Featured Extra'),row,'Tag Featured Extras in Script Desk or the Schedule’s Scene Data.');
    h+=G('bg','Background',R.filter(r=>r.kind==='bg'||(r.kind==='dp'&&hiredAs(r)==='Background')),r=>r.kind==='bg'?bgRow(r):row(r),'No background in the script yet.');
    return h}

  // ---------- 54 Candidates · 54b Background
  function roleCards(R){return `<div class="cs-left" style="width:196px">${R.map(r=>{if(r.kind==='bg'){const L=bgFor(r.rk);return `<button type="button" class="cs-rc ${r.rk===selRole?'on':''}" onclick="GroveCast.role('${qk(r.rk)}')"><b>${e(roleLabel(r))}</b><span><b>${L.filter(x=>x.bst==='Confirmed').length}${r.need?' of '+r.need:''}</b> confirmed</span></button>`}
      const s=roleStat(r);return `<button type="button" class="cs-rc ${r.rk===selRole?'on':''}" onclick="GroveCast.role('${qk(r.rk)}')"><span style="display:flex;gap:8px;align-items:baseline;margin:0"><b>${e(roleLabel(r))}</b><span style="margin-left:auto">${s.L.length||''}</span></span><span>${lad(s.n,RSTAT)}</span></button>`}).join('')}</div>`}
  const linkBits=c=>[['head','Headshot'],['reel','Reel'],['tape','Tape']].filter(([k])=>(c.links||{})[k]).map(([k,l])=>`<a class="cs-lk" href="${e(href(c.links[k]))}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${l}${AR}</a>`).join(' · ');
  const href=u=>/^https?:\/\//i.test(u)?u:'https://'+String(u).replace(/^\/+/,'');
  function freeCell(c,r){const no=r.days.filter(d=>(c.days||{})[d]==='no');if(no.length)return no.map(d=>`<span class="cl-tg" style="margin-left:0;margin-right:4px">DAY ${d}</span>`).join('');return r.days.length&&r.days.every(d=>(c.days||{})[d]==='free')?'Free':''}
  function candsHTML(){const R=roles();if(!R.length)return top()+`<div class="cl-empty">Roles appear here once the script has cast.</div>`;
    if(!selRole||!R.some(r=>r.rk===selRole))selRole=R[0].rk;const r=R.find(x=>x.rk===selRole);const ed=canEdit();
    const chips=(r.days.length?`<span class="cl-chip">${daysLabel(r.days).toUpperCase()}</span>`:'')+(r.scs.length?`<span class="cl-chip">SC ${e(r.scs.join(', '))}</span>`:'')+(r.minor?'<span class="cl-chip">MINOR</span>':'');
    let right;
    if(r.kind==='bg'){const L=bgFor(r.rk),cc=canContact();const c=cfg();const need=(c.roles[r.rk]||{}).need;
      const W=cc?[0,150,190,110,250,36]:[0,190,110,250,36];
      right=`<div class="cs-h"><h2>${e(nice(r.name))}</h2>${chips}<label style="display:inline-flex;gap:6px;align-items:center;margin-left:8px"><span class="cs-lbl" style="margin:0">Needed</span><input class="cl-fld" aria-label="Needed" ${ed?'':'disabled'} value="${e(need!=null&&need!==''?need:(r.need||''))}" style="width:52px;padding:3px 6px" onchange="GroveCast.roleSet('${qk(r.rk)}','need',this.value)"></label><div class="sp">${ed?`<button class="cl-btn o" onclick="GroveCast.addBg('${qk(r.rk)}','')">+ Person</button>`:''}</div></div>`
        +grp('bgp','People',String(L.length),tbl(W,['Name'].concat(cc?['Cell']:[],['Home base',r.days.length?daysLabel(r.days):'Days','','']),L.map(x=>`<tr data-cid="${e(x.id)}"><td><input class="cs-fin b" aria-label="Name" ${ed?'':'disabled'} value="${e(x.name||'')}" onchange="GroveCast.cset('${x.id}','name',this.value)"><label class="cs-mn"><input type="checkbox" aria-label="Minor" ${ed?'':'disabled'} ${bgKid(x)?'checked':''} onchange="GroveCast.cset('${x.id}','minor',this.checked)">Minor</label></td>${cc?`<td><input class="cs-fin" aria-label="Cell" ${canContactEdit()?'':'disabled'} value="${e(priv(x.id).cell||'')}" onchange="GroveCast.pset('${x.id}','cell',this.value)"></td>`:''}<td><input class="cs-fin" aria-label="Home base" ${ed?'':'disabled'} value="${e(x.home||'')}" onchange="GroveCast.cset('${x.id}','home',this.value)"></td>
          <td>${r.days.length?'':`<input class="cs-fin" aria-label="Days" placeholder="Days" ${ed?'':'disabled'} value="${e(x.days||'')}" onchange="GroveCast.cset('${x.id}','days',this.value)">`}<button type="button" class="cs-lk" ${ed?'':'disabled'} onclick="GroveCast.bgFree('${x.id}')">${x.free==='y'?'Free':x.free==='n'?'<span class="cl-tg" style="margin:0">CONFLICT</span>':'Not asked'}</button></td>
          <td><span class="cs-ymn" role="group">${BST.map(s=>`<button type="button" class="${x.bst===s?'on k':''}" ${ed?'':'disabled'} onclick="GroveCast.bst('${x.id}','${s}')">${s}</button>`).join('')}</span></td><td>${ed?`<button class="cas-x" aria-label="Remove" onclick="GroveCast.cdel('${x.id}',this)">×</button>`:''}</td></tr>`).join('')
          +(ed?`<tr><td colspan="${W.length}" style="padding:5px 10px"><input class="cl-add" aria-label="Add a person" placeholder="Add a person…" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveCast.addBg('${qk(r.rk)}',this.value)"></td></tr>`:''),780),true)}
    else{const L=forRole(r.rk);const ql=q.trim().toLowerCase();const m=c=>(!ql||c.name.toLowerCase().includes(ql))&&(flt==='All'||curRes(c,r.rk)==={Yes:'y',Maybe:'m',No:'n'}[flt]);
      const rank=c=>{const s=stOf(c,r.rk);return [(+s.choice||9),-s.round,c.name]};const cmp=(a,b)=>{const A=rank(a),B=rank(b);return A[0]-B[0]||A[1]-B[1]||A[2].localeCompare(B[2])};
      const W=[58,0,100,104,100,74,120,134,134,84],HD=['Choice','Name','Union','Home base','Links',r.days.length?daysLabel(r.days):'Days','Round','Audition','Callback','Callbacks'];
      const row=c0=>{const c=live(c0,r.rk);const s=stOf(c,r.rk);const also=(c.roles||[]).filter(x=>x!==r.rk).map(x=>roleOf(x)).filter(Boolean);
        const res=(k,cur)=>cur&&!s.out?ymn(c,r.rk,k,!ed):resChip(s[k]);
        return `<tr class="r ${selC===c.id?'on':''}" onclick="GroveCast.pick('${c.id}')"><td><select class="cs-in" aria-label="Choice" style="padding:3px 4px;width:44px" ${ed?'':'disabled'} onclick="event.stopPropagation()" onchange="GroveCast.rst('${c.id}','${qk(r.rk)}','choice',this.value)">${['',1,2,3].map(n=>`<option value="${n}" ${String(s.choice||'')===String(n)?'selected':''}>${n||'–'}</option>`).join('')}</select></td>
          <td><b>${e(c.name||'Unnamed')}</b>${c.minor?'<span class="cl-chip">MINOR</span>':''}${fitLine(c,r.rk)}${also.map(a=>`<br><span class="cl-chip cs-cc" style="margin-left:0">ALSO ${e(a.name)}</span>`).join('')}</td><td>${e(c.union||'')}</td><td>${e(c.home||'')}${c.hire==='Travels'?' <span class="cl-chip cs-cc" style="margin-left:0">TRAVELS</span>':''}</td><td>${linkBits(c)}</td><td>${freeCell(c,r)}</td>
          <td><b>${s.out||ROUNDS[s.round]}</b>${roundWhen(c,r.rk)&&!s.out?'<br>'+e(roundWhen(c,r.rk)):''}${s.nt?`<br><span class="cl-chip" style="margin-left:0;background:#1f6b2a;color:#fff" title="Told on ${e(s.nt)}">NOTIFIED</span>`:s.out&&ed?`<br><button class="cl-a" style="padding:0" onclick="event.stopPropagation();GroveCast.notify('${c.id}','${qk(r.rk)}',1)">Mark notified</button>`:''}</td><td>${res('aud',s.round===1)}</td><td>${res('cb',s.round===2)}</td>
          <td onclick="event.stopPropagation()"><input class="cs-in" style="width:54px;text-align:right;padding:3px 5px" aria-label="Callbacks for ${e(c.name||'this person')}" value="${cbCount(c,r.rk)||''}" placeholder="0" ${ed?'':'disabled'} onchange="GroveCast.rst('${c.id}','${qk(r.rk)}','cbn',this.value===''?'':Math.max(0,parseInt(this.value,10)||0))"></td></tr>`};
      const A=L.filter(c=>active(c,r.rk)).filter(m).sort(cmp),P=L.filter(c=>!active(c,r.rk)).filter(m).sort(cmp);
      const sides=(cfg().roles[r.rk]||{}).sides;
      right=`<div class="cs-h"><h2>${e(r.kind==='cast'?r.id+' · ':'')}${e(nice(r.name))}</h2>${chips}${sides?`<span class="cl-chip cs-cc">SIDES · SC ${e(sides)}</span>`:''}<div class="sp">${seg(['All','Yes','Maybe','No'],flt,'flt')}${ed&&L.some(c=>stOf(c,r.rk).round===4&&!stOf(c,r.rk).out)&&L.some(c=>!(stOf(c,r.rk).round===4&&!stOf(c,r.rk).out)&&!stOf(c,r.rk).nt)?`<button class="cl-btn" title="Marks everyone else for this role as told. The Grove sends nothing." onclick="GroveCast.notifyRest('${qk(r.rk)}',this)">Notify the rest</button>`:''}${ed?`<button class="cl-btn o" onclick="GroveCast.addC('${qk(r.rk)}','')">+ Person</button>`:''}</div></div>`
        +grp('meet','Meeting',String(A.length),tbl(W,HD,A.map(row).join('')+(ed?`<tr><td colspan="10" style="padding:5px 10px"><input class="cl-add" aria-label="Add a person" placeholder="Add a person…" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveCast.addC('${qk(r.rk)}',this.value)"></td></tr>`:''),1068,'cs-tight'),true)
        +(P.length?grp('gone','Passed &amp; released',String(P.length),tbl(W,HD,P.map(row).join(''),1068,'cs-tight'),false):'')}
    return top(search())+`<div class="cs-two">${roleCards(R)}<div class="cs-right">${right}</div></div>`}

  // ---------- 54a the candidate panel
  // 1.8 (People 22): the confirmed actor's facts live on the Roster; their candidate card shows them, each a way to its field there
  function rosterP(c,rk){const s=stOf(c,rk);if(!c.pid||s.round!==4||s.out||!window.GrovePeople)return null;const p=GrovePeople.get(c.pid);return p||null}
  // a candidate as lists show them: the confirmed actor's name, union, home base and minor are the Roster's
  function live(c,rk){const p=rosterP(c,rk);if(!p)return c;const st=p.start||{};return Object.assign({},c,{name:GrovePeople.nameOf(p)||c.name,union:p.union||'',home:st.v||'',minor:!!p.minor})}
  // a shoot day in a Roster person's conflicts: on = can't work it (a one-day entry); off = that one-day entry goes
  function avDay(pid,d,on){const iso=(DAYS[d]||{}).iso;if(!iso||!window.GrovePeople)return;const B=GrovePeople.avBox(pid);const L=B.av;
    const has=L.findIndex(a=>a.kind==='out'&&a.from===iso&&(a.to||a.from)===iso);
    if(on&&has<0&&!(typeof avOn==='function'&&(avOn(L,iso)||{}).out))L.push({kind:'out',from:iso,to:iso,time:null,note:''});
    else if(!on&&has>=0)L.splice(has,1)}
  const dayOf=(c,d,RP)=>{if(RP&&typeof avOn==='function'){const iso=(DAYS[d]||{}).iso;if((avOn(GrovePeople.avOf(RP),iso)||{}).out)return 'no';const v=(c.days||{})[d]||'';return v==='no'?'':v}return (c.days||{})[d]||''};
  function candPanel(id){const c=get(id);if(!c||c.bg)return '';const rk=(c.roles||[]).includes(selRole)?selRole:(c.roles||[])[0];const r=roleOf(rk);if(!r)return '';const s=stOf(c,rk);
    const ed=canEdit(),dis=ed?'':'disabled',cc=canContact(),ce=canContactEdit(),pv=priv(id);const K=qk(rk);
    const RP=rosterP(c,rk);const RC=RP?GrovePeople.contact(RP.id):{};
    const rf=(l,v,lab,full)=>`<label class="${full?'full':''}"><span>${l}</span><span class="cl-fact">${window.GroveGo?GroveGo.fact(v?e(v):'Add on the Roster',{t:'people',p:'Roster',f:`.gp-f ${/Union|Under 18/.test(lab)?'select':'input'}|${lab}`,o:{run:['GrovePeople.at',RP.id]},title:'People › Roster'}):e(v||'')}</span></label>`;
    const inp=(l,k,ph)=>`<label><span>${l}</span><input ${dis} value="${e(c[k]||'')}" placeholder="${e(ph||'')}" onchange="GroveCast.cset('${id}','${k}',this.value)"></label>`;
    const pin=(l,k)=>`<label><span>${l}</span><input ${ce?'':'disabled'} value="${e(pv[k]||'')}" onchange="GroveCast.pset('${id}','${k}',this.value)"></label>`;
    const sel=(l,k,opts,full)=>`<label class="${full?'full':''}"><span>${l}</span><select ${dis} onchange="GroveCast.cset('${id}','${k}',this.value)">${opts.map(o=>{const [a,b]=Array.isArray(o)?o:[o,o||'Not set'];return `<option value="${e(a)}" ${(c[k]||'')===a?'selected':''}>${e(b)}</option>`}).join('')}</select></label>`;
    const url=(l,k)=>{const v=(c.links||{})[k]||'';return `<label class="cs-url"><span>${l}</span><input ${dis} value="${e(v)}" placeholder="Paste a link" onchange="GroveCast.link('${id}','${k}',this.value)">${v?`<a class="cs-lk" href="${e(href(v))}" target="_blank" rel="noopener" aria-label="Open ${l}">${AR}</a>`:''}</label>`};
    const others=roles().filter(x=>x.kind!=='bg'&&x.rk!==rk);const also=(c.roles||[]).find(x=>x!==rk)||'';
    const sec=(k,t,inner,dflt)=>{const key='p:'+k;const op=open.has(key)?open.get(key):dflt;return `<details ${op?'open':''} ontoggle="GroveCast.tog('${key}',this.open)"><summary><span class="car">▸</span> ${t}</summary><div class="g2">${inner}</div></details>`};
    const st=seats(id);
    const sesRows=st.map(x=>{const cb=x.s.kind==='Callbacks';const k=cb?'cb':'aud';const mate=cb?whoName(x.sl.c===id?x.sl.w:x.sl.c):'';const srk=x.sl.c===id?x.sl.rk:(x.sl.wrk||rk);
      return `<div class="cs-ses"><b style="width:74px">${x.s.kind==='Self-tapes'?'Self-tape':cb?'Callback':'Audition'}</b><span style="flex:1">${e(wd(x.s.date))}${x.t!=null?' · '+fmtT(x.t):''}${x.sl.in||x.sl.out?`<br>${x.sl.in?'In '+e(x.sl.in):''}${x.sl.in&&x.sl.out?' · ':''}${x.sl.out?'Out '+e(x.sl.out):''}`:''}${mate?'<br>with '+e(mate):''}</span>${ymn(c,srk,k,!ed)}</div>
        ${cb?`<input class="full" ${dis} aria-label="Note on the pair" placeholder="Note on the pair" value="${e(x.sl.note||'')}" onchange="GroveCast.slot('${x.s.id}','${x.k}','note',this.value)">`:''}`}).join('');
    let offer=`<label><span>Offer made</span><input type="date" ${dis} value="${e((c.offer||{}).on||'')}" onchange="GroveCast.offer('${id}','on',this.value)"></label><label><span>Answer by</span><input type="date" ${dis} value="${e((c.offer||{}).by||'')}" onchange="GroveCast.offer('${id}','by',this.value)"></label>${window.GroveCosts?GroveCosts.offHTML(id):''}<label class="full"><span>Terms</span><input ${dis} value="${e((c.offer||{}).terms||'')}" onchange="GroveCast.offer('${id}','terms',this.value)"></label>`;
    let info=`<label class="full"><span>Conflicts in the shoot window</span><input ${dis} value="${e((c.info||{}).conf||'')}" onchange="GroveCast.info('${id}','conf',this.value)"></label><label class="full"><span>Special skills</span><input ${dis} value="${e((c.info||{}).skills||'')}" onchange="GroveCast.info('${id}','skills',this.value)"></label>
      <label class="full" style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="cl-ck" style="width:16px" ${dis} ${(c.info||{}).bg?'checked':''} onchange="GroveCast.info('${id}','bg',this.checked)"><b>Willing to do background</b></label>
      <label class="full" style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="cl-ck" style="width:16px" ${dis} ${c.minor?'checked':''} onchange="GroveCast.cset('${id}','minor',this.checked)"><b>Under 18</b></label>`;
    const fm=c.form||{};const kept=!!pv.form;let GI=window.GroveInfo;
    if(GI)info=`<div class="full" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${!ce?'':fm.wait?`<button class="cl-btn s o" onclick="GroveInfo.review('${id}')">Review ${fm.wait} answer${fm.wait===1?'':'s'}</button>`:kept?`<button class="cl-btn s" onclick="GroveInfo.review('${id}')">Answers</button>`:''}<button class="cl-btn s" onclick="GroveInfo.pdf('${id}',0)">Preview</button><button class="cl-btn s" onclick="GroveInfo.pdf('${id}',1)">PDF</button>${ed&&ce?`<button class="cl-btn s" onclick="GroveInfo.upload('${id}')">${GI.busy(id)?'Reading…':'Upload filled PDF'}</button>`:''}${fm.on||fm.got?`<span style="margin-left:auto">${[fm.on?'Sent '+e(md(fm.on)):'',fm.got?'Returned '+e(md(fm.got)):''].filter(Boolean).join(' · ')}</span>`:''}</div>`+info;
    if(c.pid&&s.round===4)info+=`<div class="full"><button class="cl-a" onclick="GroveShell.tool('people','Info Forms')">Info Forms</button></div>`;
    if(RP){const nm=GrovePeople.nameOf(RP);const st=RP.start||{};const home=st.v||'';
      info=info.replace(/<label class="full"><span>Conflicts in the shoot window<\/span>[\s\S]*?<\/label><label class="full"><span>Special skills<\/span>[\s\S]*?<\/label>/,(()=>{const L=GrovePeople.avOf(RP);const t=L.map(x=>e(typeof avText==='function'?avText(x):'')+(x.note?' · '+e(x.note):'')).concat(String(RP.conf||'').trim()?[e(RP.conf)]:[]).join('<br>');
          return `<label class="full"><span>Conflicts in the shoot window</span><span class="cl-fact">${window.GroveGo?GroveGo.fact(t||'Available every day',{t:'people',p:'Roster',f:'#gpp-av .avadd select',o:{run:['GrovePeople.at',RP.id]},title:'Availability · People › Roster'}):t}</span></label>`})()+rf('Special skills',RP.skills,'Special skills',1))
        .replace(/<label class="full" style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="cl-ck" style="width:16px" [^>]*GroveCast\.cset\('[^']*','minor'[^>]*><b>Under 18<\/b><\/label>/,rf('Under 18',RP.minor?'Yes':'No','Under 18',1));
      var nameH=`<h2 class="nm cl-nmf">${window.GroveGo?GroveGo.fact(e(nm||'Not named'),{t:'people',p:'Roster',f:`.gp-f input|${RP.kind==='dp'?'Name':'Actor'}`,o:{run:['GrovePeople.at',RP.id]},title:'People › Roster'}):e(nm)}</h2>`;
      var g2H=`${cc?rf('Cell',RC.cell,'Cell')+rf('Email',RC.email,'Email'):''}${rf('Union',RP.union,'Union status')}${cc?rf('Agent / Manager',GrovePeople.agentOf(RP),'Agent'):''}${rf('Home base',home,'Starts from')}${sel('Hire','hire',[['','Local'],['Travels','Travels']])}`}
    return `<div class="clp"><div class="hd">${RP?nameH:`<input class="nm" aria-label="Name" ${dis} value="${e(c.name||'')}" placeholder="Name" onchange="GroveCast.cset('${id}','name',this.value)">`}<button class="cl-btn" aria-label="Close" onclick="GroveCast.pick(null)">✕</button></div>
      <div style="font-weight:700;margin-top:-10px">${e(roleLabel(r))}${s.out?` · ${s.out}`:''}</div>
      <div class="steps">${ROUNDS.map((w,i)=>`<button type="button" class="${!s.out&&i===s.round?'on':!s.out&&i<s.round?'past':''}" ${dis} onclick="GroveCast.round('${id}','${K}',${i})">${w}</button>`).join('')}</div>
      <div class="chips"><span class="cs-lbl" style="margin:0">Choice</span><span class="cs-ymn" role="group">${[1,2,3,''].map(n=>`<button type="button" class="${String(s.choice||'')===String(n)?'on k':''}" ${dis} onclick="GroveCast.rst('${id}','${K}','choice','${n}')">${n||'–'}</button>`).join('')}</span></div>
      ${(()=>{try{const fh=window.GroveHat?GroveHat.fitHTML('person',c,rk,'GroveCast.fit',ed):'';return fh?sec('fit','Requirements',`<div class="full"><div class="ef-line" style="margin:0 0 6px">${e(GroveHat.fitText('person',c,rk))}</div>${fh}</div>`,true):''}catch(x){return ''}})()}
      <div class="g2">${RP?g2H:`${cc?pin('Cell','cell')+pin('Email','email'):''}${sel('Union','union',UNION)}${cc?pin('Agent / Manager','agent'):''}${inp('Home base','home','e.g. Corona, Queens')}${sel('Hire','hire',[['','Local'],['Travels','Travels']])}`}
        <label class="full"><span>Also reading for</span><select ${dis} onchange="GroveCast.also('${id}','${K}',this.value)"><option value="">–</option>${others.map(o=>`<option value="${e(o.rk)}" ${also===o.rk?'selected':''}>${e(roleLabel(o))}</option>`).join('')}</select></label></div>
      ${sec('links','Links',url('Headshot','head')+url('Résumé','res')+url('Reel','reel')+url('Self-tape','tape'),true)}
      ${sec('days','Shoot days',r.days.map(d=>`<div class="cs-row"><b style="width:150px">${e(dayTxt(d))}</b><span class="cs-ymn" role="group">${[['free','Free'],['no','Conflict'],['','Not asked']].map(([k,l])=>`<button type="button" class="${dayOf(c,d,RP)===k?'on '+(k==='free'?'y':k==='no'?'n':'k'):''}" ${dis} onclick="GroveCast.cday('${id}',${d},'${k}')">${l}</button>`).join('')}</span></div>`).join('')||'<div class="full">Not on a shoot day yet.</div>',true)}
      ${sec('ses','Sessions',sesRows||'<div class="full">Not in a session yet.</div>',true)}
      ${cc?`<details ${open.get('p:notes')===false?'':'open'} ontoggle="GroveCast.tog('p:notes',this.open)"><summary><span class="car">▸</span> Private notes</summary><textarea rows="4" ${ce?'':'disabled'} aria-label="Private notes" onchange="GroveCast.pset('${id}','notes',this.value)">${e(pv.notes||'')}</textarea></details>`:''}
      ${sec('offer','Offer',offer,s.round===3)}
      ${sec('info','Info form',info,!!(c.form||{}).wait)}
      ${ed?`<div class="ft"><button class="cl-btn" onclick="GroveCast.out('${id}','${K}','Passed')">${s.out==='Passed'?'Passed ✓':'Passed'}</button><button class="cl-btn" onclick="GroveCast.out('${id}','${K}','Released')">${s.out==='Released'?'Released ✓':'Released'}</button>${s.out?`<button class="cl-btn" onclick="GroveCast.notify('${id}','${K}',${s.nt?0:1})">${s.nt?'Notified ✓':'Notified'}</button>`:''}<button class="cl-btn" style="margin-left:auto" onclick="GroveCast.cdel('${id}',this)">Delete</button></div>`:''}</div>`}

  // ---------- 55 Sessions
  function slotKeys(s){const ks=new Set(Object.keys(s.sl||{}));if(s.kind!=='Self-tapes'&&s.start!=null&&s.end!=null&&+s.slot>0)for(let t=s.start;t+ +s.slot<=s.end+0.01;t+=+s.slot)ks.add('t'+t);
    return [...ks].sort((a,b)=>(slotT(a)??1e9)-(slotT(b)??1e9)||a.localeCompare(b))}
  const sesRound=s=>s.kind==='Callbacks'?2:1;
  function notPlaced(s){const rd=sesRound(s);const inS=new Set();for(const x of sessions().filter(y=>y.kind===s.kind||(rd===1&&y.kind!=='Callbacks')))for(const k in x.sl||{}){inS.add(x.sl[k].c+'|'+x.sl[k].rk);if(x.sl[k].w)inS.add(x.sl[k].w+'|'+(x.sl[k].wrk||''))}
    const out=[];for(const c of cands())if(!c.bg)for(const rk of c.roles||[]){const st=stOf(c,rk);if(st.out)continue;if(rd===1?st.round>1:st.round!==2)continue;if(inS.has(c.id+'|'+rk))continue;const r=roleOf(rk);if(r)out.push({c,r})}return out}
  function sesHTML(){const L=sessions(),ed=canEdit(),dis=ed?'':'disabled';if(selS&&!L.some(s=>s.id===selS))selS=null;if(!selS&&L.length)selS=(L.find(s=>s.date>=today())||L[L.length-1]).id;const s=L.find(x=>x.id===selS);
    const count=x=>{const ks=slotKeys(x);const f=ks.filter(k=>(x.sl||{})[k]&&x.sl[k].c);if(x.kind==='Self-tapes')return `${f.filter(k=>x.sl[k].in).length} of ${f.length} in`;const cf=f.filter(k=>x.sl[k].inv==='Confirmed').length;return `${f.length} of ${ks.length} slots`+(x.date<today()?' · done':cf?` · ${cf} confirmed`:'')};
    const left=`<div class="cs-left" style="width:250px">${L.map(x=>`<button type="button" class="cs-rc ${x.id===selS?'on':''}" onclick="GroveCast.ses('${x.id}')"><b>${x.kind}</b><span style="margin-top:4px">${x.kind==='Self-tapes'?'Due '+e(wd(x.date)||'—'):e(wd(x.date)||'No date')+(x.start!=null?' · '+fmtT(x.start)+(x.end!=null?' – '+fmtT(x.end):''):'')}</span><span style="margin-top:0">${e(x.place||'')}</span><span style="font-weight:700">${count(x)}</span></button>`).join('')}${ed?`<button class="cl-btn" onclick="GroveCast.newSes()">+ Session</button>`:''}</div>`;
    if(!s)return top()+`<div class="cs-two">${left}<div class="cs-right"><div class="cl-empty">An audition day, a callback day or a self-tape due date. ${ed?'<button class="cl-a" onclick="GroveCast.newSes()">+ Session</button>':''}</div></div></div>`;
    const tape=s.kind==='Self-tapes';const crew=(()=>{try{return GrovePeople.all().filter(p=>p.kind==='crew'&&p.name)}catch(x){return []}})();
    const f=(l,inner,w,grow)=>`<label style="${grow?'flex:1;min-width:180px':'width:'+w+'px'}"><span>${l}</span>${inner}</label>`;
    const setup=`<div class="cs-setup">${f('Kind',`<select ${dis} onchange="GroveCast.sset('${s.id}','kind',this.value)">${KINDS.map(k=>`<option ${s.kind===k?'selected':''}>${k}</option>`).join('')}</select>`,120)}${f(tape?'Due':'Date',`<input type="date" ${dis} value="${e(s.date||'')}" onchange="GroveCast.sset('${s.id}','date',this.value)">`,150)}
      ${tape?'':f('Start',`<input ${dis} value="${e(fmtT(s.start))}" placeholder="10:00 AM" onchange="GroveCast.stime('${s.id}','start',this.value)">`,100)+f('End',`<input ${dis} value="${e(fmtT(s.end))}" placeholder="1:00 PM" onchange="GroveCast.stime('${s.id}','end',this.value)">`,100)+f('Slot',`<select ${dis} onchange="GroveCast.sset('${s.id}','slot',+this.value)">${[5,10,15,20,30,45,60].map(n=>`<option value="${n}" ${+s.slot===n?'selected':''}>${n} min</option>`).join('')}</select>`,90)}
      ${f(tape?'Where the tape goes':'Place',`<input ${dis} value="${e(s.place||'')}" placeholder="${tape?'Link in the invite':'Room · address, or a video call link'}" onchange="GroveCast.sset('${s.id}','place',this.value)">`,0,true)}
      ${tape?'':f('Reader',`<input ${dis} list="csReaders" value="${e(s.reader||'')}" onchange="GroveCast.sset('${s.id}','reader',this.value)"><datalist id="csReaders">${crew.map(p=>`<option value="${e(p.name)}">`).join('')}</datalist>`,150)}
      ${ed?`<button class="cl-btn" style="margin-left:auto" onclick="GroveCast.sdel('${s.id}',this)">Delete session</button>`:''}</div>`;
    const NP=notPlaced(s);const cb=s.kind==='Callbacks';const key=cb?'cb':'aud';const n=slotKeys(s).filter(k=>(s.sl||{})[k]&&s.sl[k].c).length;
    const castNow=roles().filter(r=>r.kind!=='bg').map(r=>({r,p:rosterOf(r),st:roleStat(r)})).filter(x=>x.st.n===4&&x.p);
    const partnerOpts=(x)=>`<option value="">with…</option>`+cands().filter(c=>!c.bg&&c.id!==x.c).flatMap(c=>(c.roles||[]).filter(rk=>!stOf(c,rk).out&&rk!==x.rk).map(rk=>({id:c.id,rk,n:c.name,r:roleOf(rk)}))).filter(o=>o.r).map(o=>`<option value="${e(o.id+'|'+o.rk)}" ${x.w===o.id?'selected':''}>${e(o.n)} · ${e(o.r.name)}</option>`).join('')
      +castNow.filter(o=>o.r.rk!==x.rk&&!cands().some(c=>c.pid===o.p.id)).map(o=>`<option value="${e(o.p.id+'|'+o.r.rk)}" ${x.w===o.p.id?'selected':''}>${e(o.st.who)} · ${e(o.r.name)}</option>`).join('');
    const sidesOf=rk=>{const v=(cfg().roles[rk]||{}).sides;return v?'Sc '+e(v):''};
    const rows=slotKeys(s).map(k=>{const x=(s.sl||{})[k];const t=slotT(k);
      if(!x||!x.c)return `<tr><td><b>${t!=null?fmtT(t):''}</b></td><td colspan="${cb?7:8}">${ed?`<select class="cs-in" aria-label="Add to this slot" style="border-style:dashed;border-color:#111;max-width:300px" onchange="GroveCast.place('${s.id}','${k}',this.value)"><option value="">Add a candidate…</option>${NP.map(o=>`<option value="${e(o.c.id+'|'+o.r.rk)}">${e(o.c.name)} · ${e(o.r.name)}</option>`).join('')}</select>`:''}</td></tr>`;
      const c=get(x.c)||{name:'(removed)',id:x.c};const r=roleOf(x.rk)||{name:''};const wr=x.w?roleOf(x.wrk):null;
      const inv=`<select class="cl-scs ${x.inv==='Confirmed'?'s3':x.inv==='Invited'?'s2':''}" aria-label="Invite" ${dis} style="${x.inv?'':'box-shadow:inset 0 0 0 1.5px #111;background-color:#fff'}" onchange="GroveCast.slot('${s.id}','${k}','inv',this.value)">${['','Invited','Confirmed'].map(v=>`<option value="${v}" ${(x.inv||'')===v?'selected':''}>${v||'Not invited'}</option>`).join('')}</select>`;
      const io=f2=>`<input class="cs-in" aria-label="${f2==='in'?'Time in':'Time out'}" ${dis} value="${e(x[f2]||'')}" onchange="GroveCast.slot('${s.id}','${k}','${f2}',this.value)">`;
      const res=c.roles?ymn(c,x.rk,key,!ed):'';
      if(tape)return `<tr><td><span class="cs-lk" onclick="GroveCast.pick('${x.c}','${qk(x.rk)}')"><b>${e(c.name)}</b></span></td><td>${e(r.name)}</td><td>${sidesOf(x.rk)}</td><td>${inv}</td><td><input type="checkbox" class="cl-ck" aria-label="Tape in" ${dis} ${x.in?'checked':''} onchange="GroveCast.slot('${s.id}','${k}','in',this.checked?'y':'')"></td><td>${res}</td><td>${ed?`<button class="cas-x" aria-label="Take out" onclick="GroveCast.unplace('${s.id}','${k}')">×</button>`:''}</td></tr>`;
      return `<tr><td><b>${t!=null?fmtT(t):''}</b></td><td><span class="cs-lk" onclick="GroveCast.pick('${x.c}','${qk(x.rk)}')"><b>${e(c.name)}</b></span>${cb?` · ${e(r.name)}`+(ed?`<br><select class="cs-in" aria-label="Scene partner" style="margin-top:4px" onchange="GroveCast.pair('${s.id}','${k}',this.value)">${partnerOpts(x)}</select>`:x.w?'<br>with '+e(whoName(x.w))+(wr?' · '+e(wr.name):''):''):''}</td>${cb?'':`<td>${e(r.name)}</td>`}<td>${sidesOf(x.rk)}</td><td>${inv}</td><td>${io('in')}</td><td>${io('out')}</td>
        ${cb?`<td><input class="cs-in" aria-label="Note on the pair" placeholder="Note on the pair" ${dis} value="${e(x.note||'')}" onchange="GroveCast.slot('${s.id}','${k}','note',this.value)"></td>`:''}<td>${res}</td><td>${ed?`<button class="cas-x" aria-label="Take out of the slot" onclick="GroveCast.unplace('${s.id}','${k}')">×</button>`:''}</td></tr>`}).join('');
    const tapeAdd=tape&&ed?`<tr><td colspan="7" style="padding:5px 10px"><select class="cs-in" aria-label="Add a candidate" style="border-style:dashed;border-color:#111;max-width:300px" onchange="GroveCast.place('${s.id}','',this.value)"><option value="">Add a candidate…</option>${NP.map(o=>`<option value="${e(o.c.id+'|'+o.r.rk)}">${e(o.c.name)} · ${e(o.r.name)}</option>`).join('')}</select></td></tr>`:'';
    const W=tape?[0,130,80,130,60,150,30]:cb?[78,0,64,122,84,84,160,146,30]:[78,0,120,70,122,88,88,146,30];
    const HD=tape?['Actor','Role','Sides','Invite','In','','']:cb?['Time','Actor','Sides','Invite','In','Out','Pair','','']:['Time','Actor','Role','Sides','Invite','In','Out','',''];
    const slots=grp('slots',tape?'Tapes':'Slots',tape?String(n):`${n} of ${slotKeys(s).length}`,tbl(W,HD,rows+tapeAdd,0,'cs-tight'),true,
      `<button class="cl-btn s" onclick="event.preventDefault();GroveCast.invite('${s.id}')">Copy invite</button>${n&&window.GroveInfo?`<button class="cl-btn s" onclick="event.preventDefault();GroveCast.forms('${s.id}')">Audition forms</button>`:''}<button class="cl-btn s" onclick="event.preventDefault();GroveCast.print(${tape?"['form']":"['room','sign']"})">Print</button>`);
    const tray=NP.length?`<div class="cs-tray"><b style="font-size:14px;margin-right:6px">Not placed</b>${NP.map(o=>`<button type="button" ${dis} onclick="GroveCast.place('${s.id}','',${e(JSON.stringify(o.c.id+'|'+o.r.rk))})">${e(o.c.name)} · ${e(o.r.name)}</button>`).join('')}</div>`:'';
    return top()+`<div class="cs-two">${left}<div class="cs-right" style="gap:10px">${setup}${slots}${tray}</div></div>`}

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
  function bdHTML(){const c=cfg(),P=projNow(c),ed=canEdit(),dis=ed?'':'disabled';
    // facts with a home elsewhere: shown, a click opens that home
    const lf=(l,k,go)=>`<div class="lb"><span>${l}</span><span class="gdl"><span>${P[k]?go(P[k]):`<span>${go('Add')}</span>`}</span></span></div>`;
    const toSet=(sec,sel)=>t=>window.GroveDetails?GroveDetails.fact(t,sec,sel,e):e(t);
    const toRoster=t=>window.GroveGo?GroveGo.fact(e(t),{t:'people',p:'Roster',f:'',title:'People › Roster'}):e(t);
    const inp=(l,k,full,ty)=>`<label class="${full?'full':''}"><span>${l}</span><input ${ty?`type="${ty}"`:''} ${dis} value="${e(P[k]||'')}" onchange="GroveCast.proj('${k}',this.value)"></label>`;
    const proj=`<div class="cas-g2 cs-bd" style="padding:4px 16px 16px">${lf('Title','title',toSet('general','input'))}${inp('Format','format')}${lf('Producer','producer',toRoster)}${lf('Director','director',toRoster)}<div class="lb"><span>Genre</span>${GroveDetails.line('genre',e)}</div>${lf('Union status','union',toSet('details','select[data-f="agreement"]'))}
      <div class="lb full"><span>Logline</span>${GroveDetails.line('logline',e)}</div>${lf('Shoot dates','shoot',toSet('days',''))}${lf('Shoots in','place',toSet('where',''))}${inp('Pay &amp; perks','pay',true)}${inp('How to submit','how',true)}${inp('Submit by','by',false,'date')}</div>`;
    const R=roles();
    const rl=R.map(r=>{const o=c.roles[r.rk]||{};const K=qk(r.rk);const key='b:'+r.rk;const op=open.has(key)?open.get(key):false;const f=(l,k,full)=>`<label class="${full?'full':''}"><span>${l}</span><input ${dis} value="${e(o[k]||'')}" onchange="GroveCast.roleSet('${K}','${k}',this.value)"></label>`;
      return `<details class="cs-role" ${op?'open':''} ontoggle="GroveCast.tog('${e(key)}',this.open)"><summary><span class="car">▸</span> ${e(roleLabel(r))}</summary><div class="cas-g2 cs-bd">
        <label><span>Days on set</span><input disabled value="${r.days.length||''}"></label>${r.kind==='bg'?'':f('Gender','gender')+f('Age range','age')}
        <label class="full"><span>Description</span><textarea ${dis} onchange="GroveCast.roleSet('${K}','desc',this.value)">${e(o.desc||'')}</textarea></label>${r.kind==='bg'?'':f('Special requirements','req',true)}
        ${r.kind==='bg'?'':`<div class="full" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="cs-lbl" style="margin:0">Sides</span><input ${dis} aria-label="Sides scenes" placeholder="Scenes, e.g. 5" value="${e(o.sides||'')}" style="width:140px" onchange="GroveCast.roleSet('${K}','sides',this.value)">${typeof PROD!=='undefined'&&PROD&&PROD.sd&&PROD.sd.kind!=='fd'?`<a class="cs-lk" href="https://clementine-films.github.io/script-desk/" onclick="event.preventDefault();GroveCast.sidesGo('${K}')">Open in Script Desk${AR}</a>`:''}</div>`}
        <label class="full" style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="cl-ck" style="width:16px" ${dis} ${o.skip?'':'checked'} onchange="GroveCast.roleSet('${K}','skip',!this.checked)"><b>In the breakdown</b></label></div></details>`}).join('');
    const left=`<div class="cs-right" style="gap:8px">${grp('bproj','Project','',proj,true)}${grp('broles','Roles',String(R.length),`<div style="padding:0 16px 8px">${rl||'No roles yet.'}</div>`,true)}</div>`;
    const right=`<div class="cl-g" style="width:470px;flex:none;padding:16px 18px;box-sizing:border-box"><div style="display:flex;gap:8px;align-items:center;margin-bottom:12px"><b style="font-size:14px;flex:1">Breakdown</b><button class="cl-btn o" onclick="GroveCast.copyBd(this)">Copy text</button><button class="cl-btn" onclick="GroveCast.print(['bd'])">Print</button></div><div class="cs-txt">${bdText(true).join('\n\n')}</div></div>`;
    return top()+`<div class="cs-two">${left}${right}</div>`}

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
  function sesData(th){const s=curSes()||{};const tape=s.kind==='Self-tapes';const rn=rk=>{const r=rk?roleOf(rk):null;return r?nice(r.name):''};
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
    const A=last(['Auditions','Self-tapes']),B=last(['Callbacks']);const wh=x=>x&&x.s.date?(x.s.kind==='Self-tapes'?'tape, ':'')+md(x.s.date):'',here=(x,rd)=>x&&x.s.date>today()?'up':x||s.round>=rd?1:0;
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
    if(s){const tape=s.kind==='Self-tapes';if(!tape)add('room','Room Schedule',prRoom,'Room Schedule');if(!tape)add('sign',s.kind==='Callbacks'?'Callback Sign-In':'Audition Sign-In',prSign,s.kind==='Callbacks'?'Callback Sign-In':'Audition Sign-In');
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
  function rosterFill(c,p){const GP=GrovePeople;let same=c.pid===p.id;const has=v=>same&&v!=null&&String(v).trim()!=='';
    // P39 (Dec 21): a different actor confirmed for the role starts clean: nothing of the actor before them stays (contact, guardian, agent, sizes, conflicts, under 18)
    const was=String(GP.nameOf?GP.nameOf(p):p.name||'').trim().toLowerCase(),now=String(c.name||'').trim().toLowerCase();
    // Dec 24: the actor before them left the production: their contact, papers, budget lines and days worked stay theirs (grove-people.js recast)
    const other=was&&cands().some(o=>o.id!==c.id&&o.pid===p.id&&String(o.name||'').trim().toLowerCase()===was);
    if(now&&(other||!(was&&GP.sameName(was,now)))){const r=GP.recast(p.id,was?GP.nameOf(p):'',c.name);same=r==='back';p=GP.get(p.id)||p}
    if(!has(p.name))GP.set(p.id,'name',c.name||'');if(c.union&&!has(p.union))GP.set(p.id,'union',c.union);if(c.minor&&!(same&&p.minor!=null))GP.set(p.id,'minor',true);
    if(c.home&&!(same&&p.start&&(p.start.v||p.start.m==='addr')))GP.set(p.id,'start.v',c.home);
    const pv=priv(c.id);const ct=GP.contact(p.id)||{};if(canContactEdit())for(const k of ['cell','email','agent','gName','gCell','gEmail','gRel','dob'])if(pv[k]&&!has(k==='agent'?GP.agentOf(p):ct[k]))GP.setC(p.id,k,pv[k]);
    const sz=p.sizes||{};for(const k in pv.sizes||{})if(pv.sizes[k]&&!has(sz[k]))GP.set(p.id,'size.'+k,pv.sizes[k]);const i=c.info||{};if(i.conf&&!has(p.conf))GP.set(p.id,'conf',i.conf);if(i.skills&&!has(p.skills))GP.set(p.id,'skills',i.skills);
    for(const d in c.days||{})if(c.days[d]==='no')avDay(p.id,d,true)}
  const PRIVF=['cell','email','agent','gName','gCell','gEmail','gRel','dob'];
  function toRoster(c,rk,round,out,was){const r=roleOf(rk);if(!r||r.kind==='bg')return;const p=rosterOf(r);if(!p)return;const GP=GrovePeople;
    if(round===4&&!out){rosterFill(c,p);GP.set(p.id,'book','Confirmed');
      const cur=get(c.id);cur.pid=p.id;cur.roles=[rk];cur.st={[rk]:cur.st[rk]};put('cand',cur);
      for(const o of forRole(rk))if(o.id!==c.id&&stOf(o,rk).round===4&&!stOf(o,rk).out)setSt(o.id,rk,{round:3,out:'Released'});
      const h=H();if(h)h.note('people',`${c.name} cast as ${r.name}`);return}
    const nm=GP.nameOf(p);const mine=c.pid===p.id||(nm&&nm===c.name);
    // PL13: moved back a round, passed on or released: the role opens again, and what is theirs stays under their name (they come back with it)
    const off=mine&&nm&&(out||was===4||p.book==='Confirmed');if(off)GP.uncast(p.id);
    if(round===3&&!out){if(!nm||mine)GP.set(p.id,'book','Offer out')}
    else if(!off&&(p.book==='Confirmed'&&mine||p.book==='Offer out'&&(mine||!nm&&!forRole(rk).some(o=>o.id!==c.id&&stOf(o,rk).round===3&&!stOf(o,rk).out))))GP.set(p.id,'book','')}
  function bgRelease(c,on){const h=H();if(!h)return;const id='clr~bg'+c.id.slice(5);const r=roleOf((c.roles||[])[0]);const cur=h.get(id);
    if(on&&!cur&&h.canEdit(['clear']))h.put(id,{t:'clr',ar:'clear',w:['clear'],d:{kind:'bg',n:c.name||'',as:r?nice(r.name):'Background',days:r?r.days.join(', '):'',minor:bgKid(c),st:1,at:Date.now()}});
    else if(on&&cur&&h.canEdit(['clear'])&&cur.d&&cur.d.n!==c.name)h.put(id,{t:'clr',ar:'clear',w:['clear'],d:Object.assign({},cur.d,{n:c.name||''})})}
  function newSesGo(){const kind=(document.getElementById('csNK')||{}).value||'Auditions';const date=(document.getElementById('csND')||{}).value||'';const c=cfg();
    const id='cses~'+nid();put('cses',{id,kind,date:date||(kind==='Callbacks'?c.dates.cb:c.dates.aud)||'',start:kind==='Self-tapes'?null:600,end:kind==='Self-tapes'?null:780,slot:kind==='Callbacks'?20:10,place:'',reader:'',sl:{}});selS=id;closeModal();render()}
  function place(sid,k,v){if(!v)return;const [cid,rk]=String(v).split('|');const s=get(sid);if(!s||!canEdit())return;s.sl=s.sl||{};
    if(!k){k=s.kind==='Self-tapes'?'c'+cid+rk.replace(/\W/g,''):slotKeys(s).find(x=>!(s.sl[x]&&s.sl[x].c));if(!k){toast('Every slot is taken. Make the session longer.');return}}
    s.sl[k]=Object.assign({},s.sl[k]||{},{c:cid,rk,inv:(s.sl[k]||{}).inv||''});put('cses',s);const c=get(cid);const rd=sesRound(s);
    if(c&&stOf(c,rk).round<rd){setSt(cid,rk,{round:rd})}render()}
  function invite(sid){const s=get(sid);if(!s)return;const L=slotKeys(s).map(k=>({k,x:(s.sl||{})[k]})).filter(o=>o.x&&o.x.c);if(!L.length){toast('No one is in this session yet');return}
    const txt=o=>{const c=get(o.x.c)||{};const r=roleOf(o.x.rk)||{name:''};const sd=(cfg().roles[o.x.rk]||{}).sides;const t=slotT(o.k);const w=o.x.w?whoName(o.x.w):'';const first=String(c.name||'').split(/\s+/)[0]||'';
      const what=s.kind==='Self-tapes'?`We’d love a self-tape from you for ${nice(r.name)} in ${title()}.\n\nDue: ${wd(s.date)}${s.place?`\nSend it to: ${s.place}`:''}`:`We’d love to see you for ${nice(r.name)} in ${title()}${s.kind==='Callbacks'?' (callback)':''}.\n\nWhen: ${wd(s.date)}${t!=null?' at '+fmtT(t):''}${s.place?`\nWhere: ${s.place}`:''}${w?`\nReading with: ${w}`:''}`;
      return `Hi ${first},\n\n${what}${sd?`\nSides: Scene ${sd}`:''}\n\nPlease reply to confirm.\n\n${crewBy(/^producer$/i)||''}`.trim()};
    invite._=L.map(txt);invite._s=sid;invite._k=L.map(o=>o.k);
    modal(`<div class="clp" style="padding:0;gap:12px"><div class="hd"><h2>Invite</h2><button class="cl-btn" aria-label="Close" onclick="closeModal()">✕</button></div>
      <label><span>For</span><select id="csInvW" onchange="document.getElementById('csInvT').value=GroveCast._inv(+this.value)">${L.map((o,i)=>`<option value="${i}">${e((get(o.x.c)||{}).name||'')}</option>`).join('')}</select></label>
      <textarea id="csInvT" rows="11" aria-label="Invite text">${e(invite._[0])}</textarea><div class="ft" style="margin-top:0"><button class="cl-btn o" style="margin-left:auto" onclick="GroveCast.inviteCopy(this)">Copy text</button></div></div>`)}
  async function copy(t,btn){try{await navigator.clipboard.writeText(t)}catch(x){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(y){}a.remove()}if(btn){const o=btn.textContent;btn.textContent='Copied';setTimeout(()=>{btn.textContent=o},1400)}}

  {const _r=render;render=function(){_r();if(typeof PROD==='undefined'||!PROD||GroveBoard.tool()!=='people'||page!=='Casting')return;addCss();const h0=H();
    if(h0&&h0.sensCan('contact','v')&&!h0._sensOn.contact)h0.sensLoad('contact').then(()=>render());
    main.innerHTML=`<div class="cl" style="max-width:${view==='Roles'?1100:1320}px">${view==='Roles'?rolesHTML():view==='Candidates'?candsHTML():view==='Sessions'?sesHTML():bdHTML()}</div>`;
    const pp=document.getElementById('pp');const ph=selC&&view!=='Roles'&&view!=='Breakdown'?candPanel(selC):'';
    if(ph){panel.classList.add('open');pp.innerHTML=ph}else{panel.classList.remove('open');pp.innerHTML=''}}}

  if(window.GroveGo&&GroveGo.view)GroveGo.view('people','cast',()=>({view,selRole,selC,selS,flt}),o=>{({view=view,selRole=selRole,selC=selC,selS=selS,flt=flt}=o)});
  window.GroveCast={
    state:()=>({view,selRole,selC,selS}),restore(o){if(!o)return;if(o.view)view=o.view;if('selRole' in o)selRole=o.selRole;if('selC' in o)selC=o.selC;if('selS' in o)selS=o.selS},
    // 1.8 (People 2): Booking lives in Casting until the actor is confirmed, then on the Roster. null = the Roster holds it.
    bookOf(p){try{if(!p||(p.kind!=='cast'&&p.kind!=='dp'))return null;const r=roles().find(x=>p.kind==='cast'?(x.kind==='cast'&&String(x.id)===String(p.ck)):(x.kind==='dp'&&x.name===p.role));if(!r)return null;
      const all=forRole(r.rk);if(!all.length)return null;const conf=all.find(c=>c.pid===p.id&&stOf(c,r.rk).round===4&&!stOf(c,r.rk).out);if(conf)return null;
      const s=roleStat(r);const txt=RSTAT[s.n-1]+(s.who?' · '+s.who:'');return {txt,dest:{t:'people',p:'Casting',f:'',o:{run:['GroveCast.openRole',encodeURIComponent(r.rk)]},title:'People › Casting'}}}catch(x){return null}},fit(id,key,v){cupd(id,c=>{c.fit=Object.assign({},c.fit||{});if(v)c.fit[key]=v;else delete c.fit[key]});render()},tog(k,on){open.set(k,!!on)},
    view(v){view=v;selC=null;render()},search(v){q=v;GroveKeep.calm('.cl-top input[type=search]',render)},
    flt(v){flt=v;render()},role(k){selRole=uq(k);selC=null;render()},openRole(k){selRole=uq(k);view='Candidates';selC=null;if(GroveBoard.tool()!=='people'||page!=='Casting')GroveShell.tool('people','Casting');else render()},
    pick(id,k){selC=id;if(k)selRole=uq(k);render()},ses(id){selS=id;selC=null;render()},
    date(k,v){const c=cfg();c.dates[k]=v;delete c.cnt[k];putCfg(c);render()},
    rule(){const d1=day1();if(!d1||!canEdit())return;const c=cfg();DATES.forEach(([k,,w])=>{c.cnt[k]=w;c.dates[k]=addDays(d1,-7*w)});putCfg(c);render()},
    calTick(k,on){const c=cfg();if(on)c.cal[k]=true;else delete c.cal[k];putCfg(c);render()},
    // the Schedule's Calendar: ticked casting dates are deadlines, every session is an event
    calItems(){const out={dl:[],ses:[]};try{const c=cfg();const N={bd:'Casting breakdown ready',post:'Casting posted',aud:'Auditions',cb:'Callbacks',offer:'Casting offers accepted',reh:'Rehearsal'};
      for(const [k] of DATES)if(c.cal[k]&&c.dates[k])out.dl.push({k,iso:c.dates[k],name:N[k],cnt:+c.cnt[k]||0});
      for(const s of sessions())if(s.date)out.ses.push({id:s.id,iso:s.date,kind:s.kind==='Self-tapes'?'Self-tapes due':s.kind,at:s.start!=null?fmtT(s.start):'',time:s.start!=null?fmtT(s.start)+(s.end!=null?' – '+fmtT(s.end):''):'',place:s.kind==='Self-tapes'?'':s.place||''})}catch(x){}return out},
    goSes(id){selS=id;view='Sessions';selC=null;GroveShell.tool('people','Casting')},goDates(){view='Roles';selC=null;open.set('dates',true);GroveShell.tool('people','Casting')},
    // the audition form (Info Forms' Audition list) reads and writes the candidate through these
    fget(id,m){const c=get(id)||{};const pv=priv(id);if(m==='name')return c.name||'';if(PRIVF.includes(m))return pv[m]||'';if(m==='union')return c.union||'';if(m==='minor')return c.minor?'Yes':'No';if(m==='bg')return (c.info||{}).bg?'Yes':'No';
      if(m==='conf'||m==='skills')return (c.info||{})[m]||'';if(m.startsWith('size.'))return (pv.sizes||{})[m.slice(5)]||'';return ''},
    fset(id,P){const h=H();if(!h||!canEdit())return;cupd(id,c=>{for(const m in P){const v=P[m];if(m==='name')c.name=v;else if(m==='union')c.union=v;else if(m==='minor')c.minor=v==='Yes';else if(m==='bg')c.info=Object.assign({},c.info||{},{bg:v==='Yes'});else if(m==='conf'||m==='skills')c.info=Object.assign({},c.info||{},{[m]:v})}});
      if(canContactEdit()){const pv=Object.assign({},priv(id));let ch=false;for(const m in P){if(PRIVF.includes(m)){pv[m]=P[m];ch=true}else if(m.startsWith('size.')){pv.sizes=Object.assign({},pv.sizes||{},{[m.slice(5)]:P[m]});ch=true}}if(ch)h.sensPut(id,'contact',pv)}
      const c=get(id);if(c&&!c.bg)for(const rk of c.roles||[])if(stOf(c,rk).round===4&&!stOf(c,rk).out){const r=roleOf(rk);const p=r&&rosterOf(r);if(p)rosterFill(c,p)}},
    fkeep(id,o,wait){const h=H();if(!h||!canEdit())return;if(canContactEdit())h.sensPut(id,'contact',Object.assign({},priv(id),{form:o}));cupd(id,c=>{c.form=Object.assign({},c.form||{},{got:today()});if(wait)c.form.wait=wait;else delete c.form.wait;if(!c.form.on)c.form.on=today()})},
    fkept(id){return priv(id).form||null},
    fmark(id,p){if(!p)return (get(id)||{}).form||{};cupd(id,c=>{c.form=Object.assign({},c.form||{},p);if(!c.form.wait)delete c.form.wait})},
    forms(sid){const s=get(sid);if(!s||!window.GroveInfo)return;const ids=[...new Set(slotKeys(s).map(k=>((s.sl||{})[k]||{}).c).filter(Boolean))];if(!ids.length){toast('No one is in this session yet');return}GroveInfo.audAll(ids)},
    newRole(){if(!canEdit())return;modal(`<h2>New background role</h2><div class="gp-f"><label>Name</label><input id="csNR" placeholder="e.g. Customers"></div><div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GroveCast.newRoleGo()">Add</button></div>`);setTimeout(()=>{const i=document.getElementById('csNR');if(i)i.focus()},20)},
    newRoleGo(){const v=((document.getElementById('csNR')||{}).value||'').trim().toUpperCase();if(!v)return;const c=cfg();const rk='b:'+v;if(!roles().some(r=>r.rk===rk)){c.extra.push({rk,name:v});putCfg(c)}closeModal();open.set('r:bg',true);render()},
    roleSet(k,f,v){const rk=uq(k);const c=cfg();c.roles[rk]=Object.assign({},c.roles[rk]||{},{[f]:v});putCfg(c);render()},
    proj(k,v){const c=cfg();c.proj[k]=v;putCfg(c);render()},
    addC(k,name){if(!canEdit())return;const rk=uq(k);const id='cand~'+nid();put('cand',{id,name:String(name||'').trim(),roles:[rk],st:{[rk]:{round:0,out:'',choice:'',aud:'',cb:'',on:today()}},links:{},days:{}});open.set('meet',true);if(!name)selC=id;render();
      setTimeout(()=>{const i=name?document.querySelector('.cl-add[aria-label="Add a person"]'):document.querySelector('#pp .nm');if(i)i.focus()},30)},
    addBg(k,name){if(!canEdit())return;const rk=uq(k);const id='cand~'+nid();put('cand',{id,bg:true,name:String(name||'').trim(),roles:[rk],bst:'Reached out',free:''});render();
      setTimeout(()=>{const L=document.querySelectorAll(name?'.cl-add[aria-label="Add a person"]':'.cl-t input[aria-label="Name"]');const i=L[L.length-1];if(i)i.focus()},30)},
    cset(id,k,v){const c=cupd(id,x=>{x[k]=v});if(c&&c.bg&&c.bst==='Confirmed')bgRelease(c,true);// a confirmed actor's new name goes to the Roster; it isn't a new confirmation (no second log line, nothing reset)
      if(c&&!c.bg&&k==='name')for(const rk of c.roles||[])if(stOf(c,rk).round===4&&!stOf(c,rk).out){const r=roleOf(rk);const p=r&&rosterOf(r);if(p&&GrovePeople.nameOf(p)!==(c.name||''))GrovePeople.set(p.id,'name',c.name||'')}render()},
    pset(id,k,v){putPriv(id,k,v);render()},
    link(id,k,v){cupd(id,c=>{c.links=Object.assign({},c.links||{},{[k]:String(v||'').trim()})});render()},
    cday(id,d,v){const c0=get(id);const rk=c0?(c0.roles||[])[0]:null;const RP=c0&&rk?rosterP(c0,rk):null;
      // 1.8 (People 32): for the confirmed actor, Conflict / Free is a day in their one set of conflicts on the Roster
      if(RP)avDay(RP.id,d,v==='no');
      cupd(id,c=>{c.days=Object.assign({},c.days||{});if(v)c.days[d]=v;else delete c.days[d]});render()},
    info(id,k,v){cupd(id,c=>{c.info=Object.assign({},c.info||{},{[k]:v})});render()},
    offer(id,k,v){cupd(id,c=>{c.offer=Object.assign({},c.offer||{},{[k]:v})});render()},
    notify(id,k,on){const rk=uq(k);setSt(id,rk,{nt:on?today():''});render()},
    notifyRest(k,btn){if(!canEdit())return;if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Mark everyone else as told? Click again';return}const rk=uq(k);
      for(const o of forRole(rk)){const s=stOf(o,rk);if(s.round===4&&!s.out)continue;if(s.nt)continue;setSt(o.id,rk,Object.assign({nt:today()},s.out?{}:{out:'Released'}))}render()},
    rst(id,k,f,v){setSt(id,uq(k),{[f]:f==='choice'?(v?+v:''):v});render()},
    res(id,k,f,v){const rk=uq(k);const c=get(id);if(!c)return;setSt(id,rk,{[f]:stOf(c,rk)[f]===v?'':v});render()},
    round(id,k,n){const rk=uq(k);const w0=stOf(get(id)||{},rk);const c=setSt(id,rk,{round:n,out:'',on:today()});if(c)toRoster(c,rk,n,'',w0.out?null:w0.round);render()},
    out(id,k,w){const rk=uq(k);const c0=get(id);if(!c0)return;const was=stOf(c0,rk);const out=was.out===w?'':w;const c=setSt(id,rk,{out,on:today()});if(c)toRoster(c,rk,was.round,out,was.out?null:was.round);render()},
    also(id,k,v){const rk=uq(k);cupd(id,c=>{c.roles=[rk].concat(v?[v]:[]);c.st=c.st||{};if(v&&!c.st[v])c.st[v]={round:stOf(c,rk).round>1?1:stOf(c,rk).round,out:'',choice:'',aud:'',cb:'',on:today()};for(const x in c.st)if(!c.roles.includes(x))delete c.st[x]});render()},
    cdel(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent=btn.textContent==='×'?'Remove?':'Delete? Click again';return}const h=H();if(!h||!canEdit())return;
      for(const s of sessions()){let ch=false;for(const k in s.sl||{}){if(s.sl[k].c===id){delete s.sl[k];ch=true}else if(s.sl[k].w===id){delete s.sl[k].w;delete s.sl[k].wrk;ch=true}}if(ch)put('cses',s)}
      const c=get(id);if(c&&c.bg){if(h.get('clr~bg'+id.slice(5))){const k=cfg();k.bgLeft=Object.assign({},k.bgLeft||{},{[id]:1});putCfg(k)}}
      else if(c)for(const rk of c.roles||[]){const s=stOf(c,rk),r=roleOf(rk),p=r&&rosterOf(r);if(s.round===4&&!s.out&&p&&c.pid===p.id)GrovePeople.uncast(p.id)}
      h.remove(id);if(selC===id)selC=null;render()},
    bst(id,v){const c=cupd(id,x=>{x.bst=v});if(c)bgRelease(c,v==='Confirmed');render()},
    bgFree(id){cupd(id,x=>{x.free=x.free==='y'?'n':x.free==='n'?'':'y'});render()},
    newSes(){if(!canEdit())return;modal(`<h2>New session</h2><div class="gp-g"><div class="gp-f"><label>Kind</label><select id="csNK">${KINDS.map(k=>`<option ${k==='Auditions'?'selected':''}>${k}</option>`).join('')}</select></div><div class="gp-f"><label>Date</label><input type="date" id="csND"></div></div><div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GroveCast.newSesGo()">Add</button></div>`)},
    newSesGo,sset(id,k,v){const s=get(id);if(!s||!canEdit())return;s[k]=v;if(k==='kind'&&v==='Self-tapes'){s.start=null;s.end=null}put('cses',s);render()},
    stime(id,k,v){const t=parseT(v);const s=get(id);if(!s||!canEdit())return;if(t==null&&String(v).trim()){toast('Type a time like 1:00 PM');render();return}s[k]=t;put('cses',s);render()},
    sdel(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Delete? Click again';return}const h=H();if(h&&canEdit()){h.remove(id);selS=null;render()}},
    place,unplace(sid,k){const s=get(sid);if(!s||!canEdit())return;delete s.sl[k];put('cses',s);render()},
    slot(sid,k,f,v){const s=get(sid);if(!s||!canEdit()||!s.sl||!s.sl[k])return;s.sl[k][f]=v;put('cses',s);render()},
    pair(sid,k,v){const s=get(sid);if(!s||!canEdit()||!s.sl[k])return;const [w,wrk]=String(v||'').split('|');if(w){s.sl[k].w=w;s.sl[k].wrk=wrk}else{delete s.sl[k].w;delete s.sl[k].wrk}put('cses',s);
      if(w&&!w.startsWith('pp~')){const c=get(w);if(c&&stOf(c,wrk).round<2)setSt(w,wrk,{round:2})}render()},
    invite,_inv(i){return (invite._||[])[i]||''},
    inviteCopy(btn){const t=(document.getElementById('csInvT')||{}).value||'';const i=+((document.getElementById('csInvW')||{}).value||0);copy(t,btn);const s=get(invite._s);const k=(invite._k||[])[i];if(s&&s.sl[k]&&!s.sl[k].inv){s.sl[k].inv='Invited';put('cses',s);render()}},
    copyBd(btn){copy(bdText(false).join('\n\n'),btn)},
    print(on){GroveLook.open(printItems(),on,'Casting')},
    // for the Roster, the hub and the sample
    // each part of the crowd marked a minor that has nobody in it yet
    bgKids(){try{return roles().filter(r=>r.kind==='bg'&&r.minor).map(r=>({rk:r.rk,name:r.name}))}catch(x){return []}},
    // PL15: a background person's release whose person was passed on or taken out of Casting
    bgGone(cid){const c=get(cid);return c?c.bst!=='Confirmed':!!(cfg().bgLeft||{})[cid]},
    // the Roster passed on a confirmed actor: the same here. wasCast = they were un-cast here before the two went together
    passedOn(pid){for(const c of cands())if(c.pid===pid)for(const rk of c.roles||[]){const s=stOf(c,rk);if(s.round===4&&!s.out)setSt(c.id,rk,{out:'Passed',on:today()})}},
    wasCast(pid,n){const p=GrovePeople.get(pid);if(!p||p.book==='Confirmed')return false;const L=cands().filter(c=>c.pid===pid&&!c.bg&&String(c.name||'').trim()===n);const on=c=>(c.roles||[]).some(rk=>{const s=stOf(c,rk);return s.round===4&&!s.out});return L.length>0&&!L.some(on)},
    // PL17: the Breakdown's sides open in Script Desk at their scene
    sidesGo(k){const rk=uq(k),o=cfg().roles[rk]||{},r=roleOf(rk);const sc=String(o.sides||'').split(/[\s,;–-]+/).find(x=>S[x])||((r&&r.scs)||[])[0];sdGo(sc)},
    bgConfirmed(){try{return cands().filter(c=>c.bg&&c.bst==='Confirmed').map(c=>{const r=roleOf((c.roles||[])[0]);return {id:c.id,name:c.name,role:r?r.name:'',rk:r?r.rk:'',days:bgDays(c),home:c.home||'',minor:bgKid(c),cell:priv(c.id).cell||'',gd:priv(c.id).gName||'',need:r?+r.need||0:0,scs:r?r.scs:[]}})}catch(x){return []}},
    // a walk-on added in Clearances on the day: a confirmed background person on WALK-ONS, on that day (Clearances keeps the release)
    walkOn(name,day){if(!canEdit())return null;const c=cfg();if(!roles().some(r=>r.rk===WALK)){c.extra.push({rk:WALK,name:'WALK-ONS'});putCfg(c)}
      const id='cand~'+nid();put('cand',{id,bg:true,name:String(name||'').trim(),roles:[WALK],bst:'Confirmed',days:day!=null?String(day):'',free:''});const x=get(id);if(x)bgRelease(x,true);return id},
    // the way to a background person here, for the tools that only show them
    bgDest(id){const c=get(id)||legacyBg().find(x=>x.id===id);const rk=c?(c.roles||[])[0]:WALK;return {t:'people',p:'Casting',f:`tr[data-cid="${id}"] input[aria-label="Name"]`,o:{run:['GroveCast.openRole',rk]},title:'Background · Casting'}},
    tile(){try{const R=roles().filter(r=>r.kind!=='bg');if(!R.length)return '';const n=R.filter(r=>roleStat(r).n===4).length;return `${n} of ${R.length} cast`}catch(x){return ''}},
    seed(h,o){const P=(id,t,d)=>h.put(id,{t,ar:'people',w:['people'],d});if(o.cfg)P('castcfg','castcfg',o.cfg);
      for(const c of o.cands||[]){const d=Object.assign({},c);const id=d.id;const pv=d.priv;delete d.id;delete d.priv;P(id,'cand',d);if(pv)h.sensPut(id,'contact',pv)}
      for(const s of o.sessions||[]){const d=Object.assign({},s);const id=d.id;delete d.id;P(id,'cses',d)}}};
})();
