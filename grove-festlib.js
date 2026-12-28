/* The Grove · Rules & Requirements › Festivals and Awards (account level) + the festival logic Festival Plan uses.
   Agreed Dec 12 (7:41–7:47 PM) and Dec 13 (1:44–1:50 AM), mock design/festival (f6 rule sheet, f7 library, f8 update card).
   Starter sheets ship in data/festival-rules-2027.json (Arsh's yearly research, the same file for every account).
   THREE LEVELS (Dec 25, Arsh Dhillon; replaces the read-only account page of Dec 21). For every rule and every fact, one counts:
     1. this film's exception   fsl~<festival id>, fso~<id> (area 'fest'), written by producers and the director
     2. my account's edit       users/{uid}/grove  fl_<festival id>, fo_<id>; on a production, the CREATOR's account
     3. the original            data/festival-rules-2027.json (never written to)
   fl_ / fsl~: ed {<original rule's key>:{kind,section,value,src,f,st,who,on,x removed,b what the original said,seen,at}}   an edited or removed original
               own [{id,kind,section,value,src,f,st,who,on,at,x,pg what the page had then,v:2 typed in a film since Dec 25,chg}]   added rules
               facts {dates,oscar,bafta,rate,sections,name,city,...:{v,b,seen,at}} · ck ticks · x festival removed
               why, hist   private: my account only, never in a film's records (notes typed in a film before Dec 25 stay there)
   fo_ / fso~: a festival added. fl__academy: ticks on the Academy's rules.
   fsa~acct    the creator's sheets, copied into every production they created so teammates read the same rules: no notes, contacts,
               source type or history. w:['creator'] = only an owner can write it; it counts only while its uid is the creator's.
   f = the rule in real fields (dates, amounts, minutes), read before the words. A film sheet saved before Dec 25 may hold rows copied
   from the account: a row that still says what the account's says isn't an exception.
   A yearly update: a rule with no edit takes the new words; an edit the update agrees with stops being one; one that differs shows both
   on the card (Keep Mine / Use New).
   STATES: Checked · Read (the festival's own page) · Last Year's · Not Posted / Fee Hidden · Unconfirmed (folded away, never used) ·
   Edited / Added (every film) · This Film.
   Suggested fit: one mark per section from checkable facts only — Strong fit / Possible / Stretch / Not eligible (reason),
   or blank (—) naming the rule it waits on. Her own rating replaces it. Odds never change it. */
(function(){
  'use strict';
  const DATA_URL='data/festival-rules-2027.json';
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const T=s=>String(s??'').replace(/\s+/g,' ').trim();
  const p2=n=>String(n).padStart(2,'0');
  const isoD=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
  const today=()=>isoD(new Date());
  const D0=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const md=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'}):''};
  const mdS=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{month:'short',day:'numeric'}):''};
  const col=()=>window.CFAccount&&CFAccount.collection&&CFAccount.collection('grove');
  const toast2=t=>{if(typeof toast==='function')toast(t)};
  const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')+new URL(u).pathname.replace(/\/$/,'')}catch(x){return u||''}};
  const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)};

  let DATA=null,loading=null,loaded=false;
  // ---------- the three versions of a sheet (Dec 25, Arsh Dhillon): this film's exception, then my account's edit, then the original.
  //   ACC           my account's own records, live: fl[<festival id>] and fo[<id>] (fl_ and fo_ in users/{me}/grove)
  //   a film's own  fsl~<festival id>, fso~<id> (area 'fest')
  //   the copy      fsa~acct: the creator's sheets, kept in each production the creator made, for everyone else on it. No notes, history,
  //                 contacts or who confirmed a rule. w:['creator'] is no tool's name, so the database lets only owners write it; here only the creator does
  const ACC={fl:{},fo:{}},COPY='fsa~acct';let REV=0;
  const enc=k=>encodeURIComponent(String(k)).replace(/\./g,'%2E');
  let FORCE=null;
  const FH=()=>FORCE===false?null:FORCE||(window.GroveBoard&&GroveBoard.handle&&GroveBoard.handle())||null;
  const FC=new Map();let HOME=null;
  const bump=()=>{REV++;FC.clear();HOME=null};
  // which saved records a film's sheets are read from, to know when to read them again
  const recsOf=h=>{const L=h.all('fsl').concat(h.all('fso'));if(h.get){const a=h.get(COPY),p=h.get('fsp');if(a)L.push(a);if(p)L.push(p)}return L};
  function typedOf(h){const r=h.get&&h.get('fsp'),d=r&&r.d,out={},all=new Set();if(!d||!d.plans)return {t:out,all};d.plans.forEach(p=>(p.t||[]).forEach(t=>all.add(t.fid)));(d.subs||[]).forEach(s=>s.fid&&all.add(s.fid));
    const p=d.plans.find(x=>x.id===d.cur)||d.plans[0];(p&&p.t||[]).forEach(t=>{if((t.fs||t.fe||t.nt||T(t.fee))&&!out[t.fid])out[t.fid]={fs:t.fs||'',fe:t.fe||'',nt:t.nt||'',fee:T(t.fee),sec:t.sec||''}});return {t:out,all}}
  function ctx(){const h=FH();if(!h)return HOME||(HOME={h:null,me:true,film:{ov:{},own:{}},acct:ACC,typed:{},used:new Set(),S:new Map()});
    if(!h._flOn&&h.on){h._flOn=1;h.on((ids,src)=>{if(ids.some(i=>i==='$prod'||i==='fsp'||/^fs[loa]~/.test(i))){FC.delete(h);REV++}if(src==='undo'&&ids.includes(COPY))fromCopy(h)})}
    let L=FC.get(h);const rv=window.GroveCache?GroveCache.rev:0;if(L&&(L.rv===rv&&rv))return L;const rs=recsOf(h).map(r=>r._j||r.d||r);const cr=h.doc&&h.doc.creator;
    if(L&&L.cr===cr&&L.rs.length===rs.length&&L.rs.every((x,i)=>x===rs[i])){L.rv=rv;return L}
    const film={ov:{},own:{}};for(const r of h.all('fsl')){const d=clone(r.d||{});const fid=d.fid;delete d.fid;if(fid)film.ov[fid]=d}
    for(const r of h.all('fso')){const d=clone(r.d||{});const id=d.id;delete d.id;if(id)film.own[id]=d}
    const me=!!(h.isCreator&&h.isCreator());let acct=ACC;if(!me){const r=h.get&&h.get(COPY),d=r&&r.d;acct=d&&d.uid===cr?{fl:d.fl||{},fo:d.fo||{}}:{fl:{},fo:{}}}
    const ty=typedOf(h);if(L)REV++;L={h,me,film,acct,typed:ty.t,used:ty.all,S:new Map(),rv,rs,cr};FC.set(h,L);return L}
  // producers (owners) and the director, with edit on the Festival Plan (the agreed gate); on Home, always
  function ed(){const h=FH();if(!h)return true;if(h.isOwner&&h.isOwner())return true;const lv=h.level?h.level('fest'):'n';const m=h.member&&h.member();return ['e','o'].includes(lv)&&!!m&&/director/i.test(m.r||'')}
  // who may change the account's sheets from here: only the production's creator, or anyone on their own Home
  const every=()=>ctx().me;
  const filmOv=fid=>{const L=ctx();return L.film.ov[fid]||(L.film.ov[fid]={})};
  const acctOv=fid=>ACC.fl[fid]||(ACC.fl[fid]={kind:'fl'});
  const stale=()=>{REV++;for(const L of FC.values())L.S.clear();if(HOME)HOME.S.clear()};
  function putOv(fid){const h=FH();const o=ctx().film.ov[fid];if(!h||!o||!ed())return;const d=Object.assign(clone(o),{fid});stale();h.put('fsl~'+enc(fid),{t:'fsl',ar:'fest',w:['fest'],d})}
  function putOwn(id){const h=FH();const o=ctx().film.own[id];if(!h||!o||!ed())return;const d=Object.assign(clone(o),{id});stale();h.put('fso~'+enc(id),{t:'fso',ar:'fest',w:['fest'],d})}

  // ---------- my account: read live (another device's edit arrives by itself), written field by field
  let UN=null,LAST=new Map();const SRV=new Map(),BUSY=new Map();
  function take(){ACC.fl={};ACC.fo={};const ids=new Set([...LAST.keys(),...BUSY.keys()]);for(const id of ids){const o=BUSY.has(id)?BUSY.get(id).o:LAST.get(id);if(!o)continue;(id.startsWith('fo_')?ACC.fo:ACC.fl)[id.slice(3)]=clone(o)}bump()}
  function listen(){const c=col();if(!c||UN)return Promise.resolve();return new Promise(res=>{let first=true;const end=()=>{if(first){first=false;res()}};setTimeout(end,6000);
      UN=c.where('kind','in',['fl','fo']).onSnapshot(q=>{const was=JSON.stringify([ACC.fl,ACC.fo]);LAST=new Map();q.docs.forEach(d=>LAST.set(d.id,d.data()));SRV.clear();LAST.forEach((o,id)=>SRV.set(id,clone(o)));take();const f=first;end();
        if(!f&&JSON.stringify([ACC.fl,ACC.fo])!==was){const h=window.GroveBoard&&GroveBoard.handle&&GroveBoard.handle();if(h)syncOpen(h);redrawAll()}},()=>end())})}
  const MAPS=['ed','facts','ck','why'];
  function saveAcct(id){const c=col();const o=(id.startsWith('fo_')?ACC.fo:ACC.fl)[id.slice(3)];stale();if(!c||!o)return;const now=clone(o),was=SRV.get(id),d=c.doc(id);BUSY.set(id,{o:now});let p;
    if(!was)p=d.set(now);else{const FP=firebase.firestore.FieldPath,DEL=firebase.firestore.FieldValue.delete(),A=[];const J=JSON.stringify;
      for(const k of new Set([...Object.keys(was),...Object.keys(now)])){if(J(was[k])===J(now[k]))continue;
        if(MAPS.includes(k)&&was[k]&&now[k]){for(const s of new Set([...Object.keys(was[k]),...Object.keys(now[k])]))if(J(was[k][s])!==J(now[k][s]))A.push(new FP(k,s),now[k][s]===undefined?DEL:now[k][s])}
        else A.push(new FP(k),now[k]===undefined?DEL:now[k])}
      if(!A.length){BUSY.delete(id);return}p=d.update(...A)}
    SRV.set(id,clone(now));const b=BUSY.get(id);p.then(()=>{if(BUSY.get(id)===b)BUSY.delete(id)},x=>{console.warn('festival sheet',x);if(BUSY.get(id)===b){BUSY.delete(id);SRV.delete(id)}toast2('That change didn’t save. Try it again.')})}

  // ---------- the creator's copy, for the rest of the team
  const slim=r=>{const x=clone(r);delete x.who;delete x.on;delete x.st;return x};
  function strip(){const fl={},fo={};for(const f in ACC.fl){const o=ACC.fl[f],x={};['ed','facts','ck'].forEach(k=>{if(o[k]&&Object.keys(o[k]).length)x[k]=clone(o[k])});if(x.ed)for(const k in x.ed)x.ed[k]=slim(x.ed[k]);if((o.own||[]).length)x.own=o.own.map(slim);if(o.x)x.x=1;if(Object.keys(x).length)fl[f]=x}
    for(const f in ACC.fo){const o=clone(ACC.fo[f]);delete o.kind;fo[f]=o}return {uid:meId(),fl,fo}}
  const meId=()=>{try{return (CFAccount.user()||{}).uid||''}catch(x){return ''}};
  const same=(x,y)=>stable(x)===stable(y);
  const stable=o=>o&&typeof o==='object'?Array.isArray(o)?'['+o.map(stable).join()+']':'{'+Object.keys(o).filter(k=>o[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+stable(o[k])).join()+'}':JSON.stringify(o===undefined?null:o);
  const recCopy=d=>({t:'fsa',ar:'fest',w:['creator'],d});
  // the open film's copy is brought level with the account, without an Undo step of its own
  function syncOpen(h){if(!h||!h.isCreator||!h.isCreator()||!h.quiet||!loaded)return;const r=h.get(COPY),d=strip();if(r&&same(r.d,d))return;if(!r&&!Object.keys(d.fl).length&&!Object.keys(d.fo).length)return;h.quiet(()=>h.put(COPY,recCopy(d)))}
  // every other production I created gets the same copy straight away
  let going=false,again=false;
  async function spread(){if(going){again=true;return}going=true;try{do{again=false;const h=window.GroveBoard&&GroveBoard.handle&&GroveBoard.handle();await GroveData.spread(COPY,recCopy(strip()),h?h.id:'')}while(again)}catch(x){console.warn('festival copies',x)}finally{going=false}}
  // an Undo in the film took an Every Film edit back: the account follows its copy
  const WHO=new Map();const whoKeep=()=>{for(const f in ACC.fl){const o=ACC.fl[f];(o.own||[]).concat(Object.values(o.ed||{})).forEach(r=>{if(r.who||r.on||r.st)WHO.set(r.id||f+'|'+r.kind+'|'+r.value,{who:r.who||'',on:r.on||'',st:r.st||''})})}};
  function fromCopy(h){if(!h.isCreator||!h.isCreator())return;const r=h.get(COPY),d=r&&r.d;if(!d||d.uid!==meId()||same(d,strip()))return;whoKeep();const back=(x,f)=>Object.assign(clone(x),WHO.get(x.id||f+'|'+x.kind+'|'+x.value)||{});
    const now=strip();for(const f of new Set([...Object.keys(d.fl),...Object.keys(now.fl)])){if(same(d.fl[f],now.fl[f]))continue;const n=d.fl[f]||{},o=acctOv(f);['facts','ck'].forEach(k=>{if(n[k])o[k]=clone(n[k]);else delete o[k]});
      if(n.ed){o.ed={};for(const k in n.ed)o.ed[k]=back(n.ed[k],f)}else delete o.ed;if(n.own)o.own=n.own.map(x=>back(x,f));else delete o.own;if(n.x)o.x=1;else delete o.x;saveAcct('fl_'+f)}
    for(const f of new Set([...Object.keys(d.fo),...Object.keys(now.fo)])){if(same(d.fo[f],now.fo[f]))continue;if(d.fo[f])ACC.fo[f]=Object.assign({kind:'fo'},clone(d.fo[f]));else ACC.fo[f]=Object.assign({},ACC.fo[f],{x:1});saveAcct('fo_'+f)}
    bump();spread()}
  // one change to my account's sheets: saved, and copied to every film, the open one as part of the same Undo step
  function acctChange(fid,fn){const h=FH();if(h)syncOpen(h);if(!fn())return;whoKeep();if(ACC.fl[fid])saveAcct('fl_'+fid);if(ACC.fo[fid])saveAcct('fo_'+fid);if(h&&h.isCreator&&h.isCreator())h.put(COPY,recCopy(strip()));spread()}
  // the Creator role passes to someone else: what I edited stays on this film as its exceptions, so nothing on it moves
  async function handover(h){await load();if(!h||!h.isCreator())return;const F0=FORCE;FORCE=h;try{const L=ctx();
      for(const f in ACC.fo){const o=ACC.fo[f];if(o.x&&!L.used.has(f))continue;const d=clone(o);delete d.kind;delete d.o0;L.film.own[f]=Object.assign(d,{v:2});putOwn(f)}
      for(const f in ACC.fl){const A=strip().fl[f];if(!A)continue;const o=filmOv(f);if(A.ed){o.ed=o.ed||{};for(const k in A.ed)if(!o.ed[k])o.ed[k]=A.ed[k]}
        (A.own||[]).forEach(r=>{const i=(o.own||[]).findIndex(z=>z.id===r.id);if(i>=0&&!copied(o.own[i],r))return;if(r.x&&i<0)return;const n=Object.assign(clone(r),{v:2});delete n.o0;o.own=(o.own||[]).filter(z=>z.id!==r.id).concat([n])});
        if(A.facts){o.facts=o.facts||{};for(const k in A.facts)if(!o.facts[k])o.facts[k]=A.facts[k]}if(A.ck)o.ck=Object.assign({},A.ck,o.ck);if(A.x)o.x=1;putOv(f)}
      if(h.get(COPY))h.put(COPY,recCopy({uid:'',fl:{},fo:{}}));await h.flush()}finally{FORCE=F0;bump()}}
  const CATS=[['elite','Elite'],['renowned','Renowned'],['shorts','Shorts Festivals'],['second tier','Second Tier'],['special focus','Special Focus'],['student','Student'],['regional','Regional'],['not rated','Not Rated']];
  const catName=k=>(CATS.find(c=>c[0]===k)||[k,k||'—'])[1];
  const STN={active:'Running',dormant:'Not This Cycle','no-shorts':'No Shorts'};
  const KINDS=['deadline','fee','runtime','completion','premiere','online','prior festivals','one entry','new cut','student','screener format','exhibition format','subtitles','credit cap','qualifies for','other'];
  const KNAME={deadline:'Deadline',fee:'Entry Fee',runtime:'Runtime',completion:'Completion Date',premiere:'Premiere Eligibility',online:'Online Availability','prior festivals':'Prior Festivals','one entry':'One Entry','new cut':'New Cut',student:'Student','screener format':'Screener Format','exhibition format':'Exhibition Format',subtitles:'Subtitles','credit cap':'Credit Cap','qualifies for':'Qualifies For',other:'Other'};
  const KN=k=>KNAME[k]||T(k).replace(/\b[a-z]/g,c=>c.toUpperCase());
  const DATED=new Set(['deadline','fee','completion','dates']);
  const cycle=()=>(DATA&&+DATA.cycle)||new Date().getFullYear();
  // the cycle the sheets describe stays current until the calendar passes it (dated fields roll on Jan 1 after it)
  const rolled=()=>new Date().getFullYear()>cycle();
  const nextCall=()=>`When the ${rolled()?new Date().getFullYear():cycle()} call opens`;

  // ---------- loading
  async function load(){if(loaded&&DATA)return true;if(loading)return loading;
    loading=(async()=>{try{if(!DATA){const r=await fetch(DATA_URL);DATA=await r.json()}}catch(x){DATA=DATA||{festivals:[],cycle:new Date().getFullYear()}}
      try{await listen()}catch(x){}
      loaded=true;loading=null;bump();return true})();return loading}
  const ready=()=>loaded&&!!DATA;
  // everything on the page that reads a sheet, drawn again (never while a field is being typed in)
  function redrawAll(){setTimeout(()=>{if(EL&&EL.isConnected&&UI==='acct'){render();return}if(window.GroveFest&&GroveFest.redraw)GroveFest.redraw()},0)}
  const shipped=fid=>DATA&&(DATA.festivals||[]).find(f=>f.id===fid)||null;
  const rowKey=r=>hash([r.kind,r.section||'',r.value].join('|'));
  const isAll=r=>!r.section||/^all/i.test(r.section);
  const nsec=r=>isAll(r)?'':T(r.section).toLowerCase();
  const sameTxt=(x,y)=>x.kind===y.kind&&nsec(x)===nsec(y)&&T(x.value)===T(y.value);
  // a film's row that was only copied there from the account (films opened before Dec 25), told apart from one typed there:
  // the account's row keeps what it said before its first edit (o0), and that's what a copy says
  const copied=(f,a)=>{if(f.v)return false;const w=a.o0||a;return sameTxt(w,f)&&T(w.src)===T(f.src)};
  // which original rule each edit belongs to, also after a yearly update reworded it: the same words first, then the same place
  function link(rows,E){const keys=rows.map(rowKey),out={},used=new Set(),ids=Object.keys(E);const set=(id,i)=>{out[id]=i;used.add(i)};
    ids.forEach(id=>{let i=keys.findIndex((k,n)=>k===id&&!used.has(n));if(i<0&&E[id].seen)i=keys.findIndex((k,n)=>k===E[id].seen&&!used.has(n));if(i>=0)set(id,i)});
    const kk=r=>r.kind+'|'+nsec(r);const left=id=>out[id]==null&&E[id].b;const free=(id,f)=>rows.map((r,i)=>i).filter(i=>!used.has(i)&&!(E[id].b.sib||[]).includes(keys[i])&&f(rows[i]));
    ids.filter(left).forEach(id=>{const b=E[id].b,L=free(id,r=>kk(r)===kk(b));if(!L.length)return;const at=rows.map((r,i)=>i).filter(i=>kk(rows[i])===kk(b))[b.n||0];set(id,L.includes(at)?at:L[0])});
    ids.filter(left).forEach(id=>{const L=free(id,r=>r.kind===E[id].b.kind);if(L.length===1)set(id,L[0])});return out}
  const baseOf=(rows,i)=>{const r=rows[i],S=rows.filter(x=>x.kind===r.kind&&nsec(x)===nsec(r));return {kind:r.kind,section:r.section||'All',value:r.value,src:r.src||'',n:S.indexOf(r),sib:S.filter(x=>x!==r).map(rowKey)}};
  // a film that kept its old rules when an update came (Deny, before Dec 25): those rules are its exceptions
  function deniedOf(F,R){if(!F.snap||!F.seen||F.seen===sigOf(F.snap))return {};const have=new Set(R.map(rowKey)),E={};F.snap.forEach((r,i)=>{const k=rowKey(r);if(have.has(k))return;const id='d'+k;E[id]={kind:r.kind,section:r.section||'All',value:r.value,src:r.src||'',b:Object.assign(baseOf(F.snap,i),{n:baseOf(F.snap,i).n}),old:1}});
    const L=link(R,E);for(const id in E)if(L[id]!=null)E[id].seen=rowKey(R[L[id]]);return E}
  const sigOf=rows=>hash(rows.map(r=>[r.kind,r.section||'',r.value].join('|')).join('¦'));
  // every rule of a sheet with its three versions: o the original, a the account's, f this film's
  function slots(fid,C){const s=shipped(fid),R=s?s.rows||[]:[],A=C.acct.fl[fid]||{},F=C.film.ov[fid]||{};const aE=A.ed||{},fE=Object.assign(deniedOf(F,R),F.ed||{});const seen={};
    const out=R.map(r=>{const k=rowKey(r);seen[k]=(seen[k]||0)+1;return {k:seen[k]>1?k+'#'+seen[k]:k,o:r,a:null,f:null}});
    const lay=(E,w)=>{const L=link(R,E);for(const id in E){const e=E[id],i=L[id];if(i==null){if(e.x)continue;let z=out.find(x=>x.gone===id);if(!z){z={k:id,o:null,gone:id,a:null,f:null};out.push(z)}z[w]=e;z[w+'id']=id;z[w+'up']=!!(e.b&&!e.x&&e.seen!=='gone');continue}
        const o=R[i],z=out[i];if(!e.x&&sameTxt(e,o)&&w==='a')continue;z[w]=e;z[w+'id']=id;z[w+'up']=!!(e.b&&rowKey(e.b)!==rowKey(o)&&id!==rowKey(o)&&e.seen!==rowKey(o)&&!sameTxt(e,o))}};
    lay(aE,'a');lay(fE,'f');
    (A.own||[]).forEach(r=>out.push({k:'y'+r.id,o:null,own:1,a:r,f:null}));
    (F.own||[]).forEach(r=>{const z=out.find(x=>x.k==='y'+r.id);if(z){if(!copied(r,z.a))z.f=r}else out.push({k:'y'+r.id,o:null,own:1,a:null,f:r})});
    return out}
  // ---------- facts that sit on the festival itself, each edited on its own
  const FACTS={dates:v=>v&&[v.start||'',v.end||''],oscar:v=>v&&[!!v.qualifies,v.awards||'',v.list||''],bafta:v=>v&&[v.qualifies,v.list||''],rate:v=>v&&[v.t||'',v.k||'',v.y||''],sections:v=>(v||[]).map(x=>[x.name,x.notes||'']),name:v=>v||'',city:v=>v||'',country:v=>v||'',category:v=>v||'',site:v=>v||'',status:v=>v||'active'};
  const fsig=(k,v)=>hash(JSON.stringify(FACTS[k](v)||null));
  function facts(fid,C,S0){const s=shipped(fid),A=(C.acct.fl[fid]||{}).facts||{},F=Object.assign({},(C.film.ov[fid]||{}).facts),ty=C.typed[fid];const aO=C.acct.fo[fid],fO=C.film.own[fid];const out={};
    if(ty&&(ty.fs||ty.fe)&&!F.dates)F.dates={typed:1,part:1,v:{start:ty.fs,end:ty.fe}};
    for(const k in FACTS){const z={o:s?s[k]:undefined,a:null,f:null};
      // a festival added by hand has no original: what its record says is the account's, or this film's
      if(!s){if(aO){z.a={v:aO[k]};if(fO&&fO.v&&fsig(k,fO[k])!==fsig(k,aO[k])||fO&&!fO.v&&fsig(k,fO[k])!==fsig(k,(aO.o0||aO)[k]))z.f={v:fO[k]}}else if(fO)z.f={v:fO[k]}}
      const on=(E,w)=>{const e=E[k];if(!e)return;const os=fsig(k,z.o);if(w==='a'&&s&&fsig(k,e.v)===os)return;z[w]=e;z[w+'up']=!!(s&&e.b&&e.b!==os&&e.seen!==os&&fsig(k,e.v)!==os)};
      on(A,'a');if(F[k]){let e=F[k];if(e.part){const b=(z.a||{v:z.o||{}}).v||{};e={typed:1,v:Object.assign({},b,{start:e.v.start||b.start||'',end:e.v.end||(e.v.start?'':b.end)||e.v.start||''})}}on({[k]:e},'f')}
      const e=z.f||z.a;z.lv=z.f?'film':z.a?'acct':'';z.v=e?(e.v===undefined?(Array.isArray(z.o)?[]:z.o):e.v):z.o;out[k]=z}
    return out}

  // ---------- one merged sheet
  function rowState(r,ck){if(r.lv)return 'yours';const dated=DATED.has(r.kind)&&rolled();
    if(ck&&!(dated&&(ck.cy||0)<=cycle()))return 'ok';return (r.snapshot==='reference'||dated)?'ref':'read'}
  const tickKey=r=>r.own?r.key:rowKey({kind:r.kind,section:r.osec!=null?r.osec:r.section,value:r.value});
  function sheet(fid){const C=ctx();if(C.S.has(fid))return C.S.get(fid);const S=make(fid,C);C.S.set(fid,S);return S}
  function make(fid,C){if(!DATA)return null;const s=shipped(fid),own=C.film.own[fid]||C.acct.fo[fid];if(!s&&!own)return null;const A=C.acct.fl[fid]||{},F=C.film.ov[fid]||{};
    const Z=slots(fid,C),fx=facts(fid,C);typedRows(fid,C,Z);
    const meta=s?clone(Object.assign({},s,{rows:undefined})):{id:fid,sections:[],oscar:null,dates:{},why:{},sameCity:[],mine:true,group:''};
    for(const k in fx)if(fx[k].v!==undefined)meta[k]=clone(fx[k].v);meta.id=fid;meta.sections=meta.sections||[];meta.dates=meta.dates||{};if(!meta.status)meta.status='active';if(!meta.name)meta.name='Festival';
    if(fx.dates.lv)meta.dates.abs=1;if(meta.rate&&!meta.rate.t)meta.rate=undefined;
    // a renamed section: its rules, and the targets that name it, follow
    const al={};(meta.sections||[]).forEach(x=>{if(x.o&&x.o!==x.name)al[x.o.toLowerCase()]=x.name});
    const rows=[],gone=[];for(const z of Z){const lv=z.f?'film':z.a?'acct':'',e=z.f||z.a||z.o;const r=Object.assign(z.o?clone(z.o):{},{kind:e.kind,section:e.section||'All',value:e.value,src:e.src||'',st:e.st,who:e.who,on:e.on,f:e.f,chg:e.chg,from:e.from,at:e.at},{key:z.k,lv,how:z.own?'ad':lv?'ed':'',yours:!!lv,own:!!z.own,id:e.id,z});if(!r.lv){r.read=z.o.read;r.f=undefined}
      const q=al[T(r.section).toLowerCase()];if(q){r.osec=r.section;r.section=q}
      const tk=tickKey(r);r.tk=tk;r.ck=F.ck&&tk in F.ck?F.ck[tk]:A.ck&&A.ck[tk];if(!r.ck)r.ck=null;r.state=rowState(r,r.ck);(e.x?gone:rows).push(r)}
    const has=k=>rows.some(r=>r.kind===k);
    const gaps=((s&&s.gaps)||[]).filter(g=>!has(g.kind==='fee'?'fee':g.kind)||(g.kind==='fee'&&!rows.some(r=>r.kind==='fee'||(r.kind==='deadline'&&(/[$€£]|CHF|CAD|free|no fee/i.test(r.value))))));
    const unconf=((s&&s.notes)||[]).filter(n=>/^unconfirmed/i.test(n)).map(n=>n.replace(/^unconfirmed[:\s—-]*/i,''));
    if(!meta.sections.length&&!(fx.sections.lv)){const S=[...new Set(rows.map(r=>r.section).filter(x=>x&&x!=='All'))];meta.sections=S.map(n=>({name:n}))}
    if(rows.some(r=>r.chg==='prize')&&!fx.oscar.lv)meta.oscar=Object.assign({},meta.oscar,{qualifies:false});
    const U=upds(C.h?'f':'a',Z,fx,s),ig=(C.h?F:A).ign,parked=!!(U.length&&ig&&ig===hash(U.map(u=>u.key+u.nk).join()));
    const rem=!!(C.film.own[fid]&&C.film.own[fid].x||!C.film.own[fid]&&C.acct.fo[fid]&&C.acct.fo[fid].x||A.x||F.x);
    const ne=rows.filter(r=>r.lv==='acct').length+gone.filter(r=>r.lv==='acct'&&!r.own).length+Object.values(fx).filter(z=>s&&z.lv==='acct').length,nf=rows.filter(r=>r.lv==='film').length+gone.filter(r=>r.lv==='film'&&!r.own).length+Object.values(fx).filter(z=>s&&z.lv==='film').length;
    return Object.assign(meta,{rows,gone,gaps,unconf,fx,al,removed:rem,nEd:ne,nFilm:nf,ov:{ck:Object.assign({},A.ck,F.ck),own:F.own||[],why:F.why||{},hist:F.hist||[],film:F},upd:U.length&&!parked?U:null,ign:parked,sig:U.length?hash(U.map(u=>u.key+u.nk).join()):'',targeted:Object.keys(F.tg||{}).length>0})}
  // what was typed on a target before Dec 25 (its answer date and its fee) is this film's exception on the sheet
  function typedRows(fid,C,Z){const ty=C.typed[fid];if(!ty||!ty.nt&&!ty.fee)return;const S={rows:Z.map(z=>{const e=z.f||z.a||z.o;return e.x?null:Object.assign({},e,{section:e.section||'All',lv:z.f?'film':z.a?'acct':'',how:z.own?'ad':z.f||z.a?'ed':'',state:'read',z})}).filter(Boolean),sections:[],dates:{}};
    const r=tiers(S,'deadline',ty.sec)[0][0];if(r){if(r.z.f)return;const f=fieldsOf(r,S);if(ty.fee)f.dl.forEach(d=>{d.fee=ty.fee});if(ty.nt){f.nt=ty.nt;f.nta=1}r.z.f={kind:'deadline',section:r.section,value:wording('deadline',f),src:r.src||'',f,typed:1}}
    else Z.push({k:'typed',o:null,own:1,a:null,f:{id:'typed',kind:'deadline',section:'All',value:[ty.nt?'Notification '+mdL(ty.nt):'',ty.fee].filter(Boolean).join(' · '),src:'',f:{dl:[],nt:ty.nt||'',nta:1},typed:1}})}
  function all(rm){if(!DATA)return [];const C=ctx();return (DATA.festivals||[]).map(f=>f.id).concat([...new Set(Object.keys(C.film.own).concat(Object.keys(C.acct.fo)))]).map(sheet).filter(S=>S&&(rm||!S.removed))}
  const nameOf=fid=>{const S=sheet(fid);return S?S.name:''};
  // a section by the name it has now, when it was renamed on the sheet
  const secNow=(fid,sec)=>{const S=sec&&sheet(fid);return S&&S.al[T(sec).toLowerCase()]||sec||''};
  // names long enough to break a line, or two festivals that would read the same
  const NICK={'Palm Springs ShortFest':'Palm Springs','SXSW Film & TV Festival':'SXSW','Quinzaine des Cinéastes':'Quinzaine','International Film Festival Rotterdam':'Rotterdam','Busan International Short Film Festival':'Busan Short','Internationale Kurzfilmtage Winterthur':'Winterthur','National Film Festival for Talented Youth (NFFTY)':'NFFTY','Athens International Film + Video Festival':'Athens','Sehsüchte International Student Film Festival':'Sehsüchte','Palm Springs International Film Festival':'Palm Springs International','San Jose International Short Film Festival':'San Jose Short','Short Shorts Film Festival & Asia':'Short Shorts'};
  // PD67: which festivals a name typed in People & Vendors means: its id or full name, then its name without the year, "The" or "42nd Annual",
  // then what it's called for short. "Sundance 2027" is the Sundance Film Festival; a name two festivals share counts for both
  const AKA={tiff:'toronto international film festival',iffr:'international film festival rotterdam',nffty:'national film festival for talented youth (nffty)',lff:'bfi london film festival',nyff:'new york film festival',siff:'seattle international film festival','south by southwest':'sxsw film & tv festival'};
  const nk=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/\b(19|20)\d\d\b/g,' ').replace(/\b\d+(st|nd|rd|th)\b/g,' ').replace(/\bannual\b/g,' ').replace(/[^a-z0-9]+/g,' ').trim().replace(/^the /,'');
  const nk2=t=>nk(t).replace(/( international)?( short)?( film)?( fest| festival)$/,'').trim();
  function named(t){const A=all(),x=String(t||'').trim();if(!x)return [];let L=A.filter(S=>S.id===x||low(S.name)===low(x));const k=AKA[nk(x)]?nk(AKA[nk(x)]):nk(x);
    if(!L.length)L=A.filter(S=>nk(S.name)===k);if(!L.length)L=A.filter(S=>nk(short(S.name))===k);if(!L.length&&nk2(x))L=A.filter(S=>nk2(S.name)===nk2(x)||nk(short(S.name))===nk2(x));return L.map(S=>S.id)}
  const short=n=>NICK[n]||String(n||'').replace(/ (International )?(Short )?Film Festival$| Festival$| International Film Festival$/,'').replace(/^The /,'');

  // ---------- a yearly update that differs from an edit: both, one line each. A rule with no edit simply takes the new words,
  // and an edit the update agrees with is no longer an edit
  const FN={dates:'Festival Dates',oscar:'Oscar Status',bafta:'BAFTA Status',rate:'Acceptance Rate',sections:'Sections',name:'Name',city:'City',country:'Country',category:'Category',site:'Site',status:'Status'};
  const say=(k,v)=>v==null||v===''?'—':k==='dates'?(v.start?`${mdS(v.start)}–${mdS(v.end||v.start)}, ${v.start.slice(0,4)}`:'—'):k==='oscar'?(v.qualifies?`Qualifies · ${v.awards||''}${v.list?` (${v.list} list)`:''}`:'Not on the Academy’s list'):k==='bafta'?(v.qualifies?`On the ${v.list||''} qualifying list`:v.qualifies===false?`Not on the ${v.list||''} list`:'Not confirmed'):k==='rate'?`${v.t||'—'}${v.k?' '+v.k:''}${v.y?', '+v.y:''}`:k==='sections'?(v.map(x=>x.name).join(' · ')||'—'):k==='category'?catName(v):k==='status'?(STN[v]||v):String(v);
  // a rule I added knows what the festival's page had then (pg): when the page answers the same thing later, I see both
  const posted=(s,x)=>((s&&s.rows)||[]).filter(r=>r.kind===x.kind&&(isAll(x)||isAll(r)||T(r.section).toLowerCase()===T(x.section).toLowerCase()));
  const base0=(fid,o)=>(o.own||[]).forEach(x=>{if(!x.pg&&!x.x&&ONLY.has(x.kind))x.pg=posted(shipped(fid),x).map(rowKey)});
  function upds(w,Z,fx,s){if(!s)return [];const U=[];for(const z of Z)if(z.own&&z[w]&&z[w].pg&&!z[w].x&&!(w==='f'&&z.a&&copied(z.f,z.a))){const x=z[w],N=posted(s,x).filter(r=>!x.pg.includes(rowKey(r))&&T(r.value)!==T(x.value));if(N.length)U.push({key:'own:'+x.id,lab:KN(x.kind),sec:isAll(x)?'':x.section,mine:x.value,now:N.map(r=>r.value).join(' · '),nk:N.map(rowKey).join(),id:x.id,own:1})}
    for(const z of Z)if(z[w]&&z[w+'up']&&!z[w].typed)U.push({key:z.k,lab:KN(z[w].kind),sec:isAll(z[w])?'':z[w].section,mine:z[w].x?'Removed':z[w].value,now:z.o?z.o.value:'—',nk:z.o?rowKey(z.o):'gone',id:z[w+'id']});
    for(const k in fx){const z=fx[k];if(z[w]&&z[w+'up']&&!z[w].typed)U.push({key:'f:'+k,lab:FN[k],sec:'',mine:say(k,z[w].v),now:say(k,z.o),nk:fsig(k,z.o)})}return U}
  // decided on this visit: they stay in the card, so a choice can be changed until the page is left
  const DONE={};
  function decide(fid,key,use){const C=ctx();const w=C.h?'film':'acct';const S=sheet(fid);const D=DONE[fid]=DONE[fid]||{};let d=D[key];if(!d){const u=(S.upd||allUpd(S,w)).find(x=>x.key===key);if(!u)return;d=D[key]={u}}
    change(fid,w,o=>{if(key.startsWith('f:')){const k=key.slice(2);if(!d.was)d.was=clone(o.facts[k]);o.facts=o.facts||{};if(use)delete o.facts[k];else o.facts[k]=Object.assign(clone(d.was),{seen:d.u.nk})}
      else if(d.u.own){o.own=(o.own||[]).map(x=>{if(x.id!==d.u.id)return x;if(!d.was)d.was=clone(x);return Object.assign(clone(d.was),use?{x:1}:{pg:d.was.pg.concat(d.u.nk.split(','))})})}
      else{o.ed=o.ed||{};if(!d.was)d.was=clone(o.ed[d.u.id]);if(use){delete o.ed[d.u.id];if(d.u.nk!=='gone'){o.ck=o.ck||{};o.ck[d.u.nk]={at:today(),cy:cycle(),by:'acc'}}}else{o.ed[d.u.id]=Object.assign(clone(d.was),{seen:d.u.nk});if(o.ck)delete o.ck[d.u.nk]}}});d.use=!!use}
  const allUpd=(S,w)=>upds(w==='film'?'f':'a',S.rows.concat(S.gone).map(r=>r.z),S.fx,shipped(S.id));
  // one change to one level of one sheet
  function change(fid,w,fn){if(w==='acct')acctChange(fid,()=>{const o=acctOv(fid);fn(o);base0(fid,o);return true});else{const o=filmOv(fid);fn(o);base0(fid,o);putOv(fid)}}
  // ---------- parsing the rule text (only Read, Checked, Last year's and Yours rows are ever used)
  const USED=r=>['ok','read','ref','yours'].includes(r.state);
  const inSec=(r,sec)=>!sec||!r.section||/^all/i.test(r.section)||T(r.section).toLowerCase()===T(sec).toLowerCase()||T(sec).toLowerCase().includes(T(r.section).toLowerCase())||T(r.section).toLowerCase().includes(T(sec).toLowerCase());
  // which rule counts, most important first: an added rule replaces the original for its section ("All" is every section), this film's
  // before the account's; an edited rule keeps its own place, so a rule for one section still beats the general one
  const ONLY=new Set(['deadline','fee','runtime','completion','premiere','online']);
  const RANK={film:0,acct:1,'':2};
  function tiers(S,kind,sec){const L=S.rows.filter(r=>r.kind===kind&&USED(r));const base=B=>{const x=B.filter(r=>sec&&!isAll(r)&&inSec(r,sec));if(x.length)return x;const y=B.filter(r=>inSec(r,sec));return y.length?y:B};
    const named=r=>!isAll(r)&&!!sec&&inSec(r,sec),ad=L.filter(r=>r.how==='ad'),B=L.filter(r=>r.how!=='ad');
    if(!ONLY.has(kind))return [base(B).concat(ad.filter(r=>inSec(r,sec)))];
    const X=[],put=a=>{if(a.length)X.push(a)};const mineA=ad.some(r=>r.lv==='acct'&&(named(r)||isAll(r)));
    for(const lv of ['film','acct']){const A=ad.filter(r=>r.lv===lv);put(A.filter(r=>r.chg).slice(-1));put(A.filter(r=>!r.chg&&named(r)));put(A.filter(r=>!r.chg&&isAll(r)));if(lv==='film'&&mineA){const E=B.filter(r=>r.lv==='film');put(E.filter(named));put(E.filter(isAll))}}
    const z=base(B);put(z.length>1?z.map((r,i)=>[r,i]).sort((x,y)=>RANK[x[0].lv||'']-RANK[y[0].lv||'']||x[1]-y[1]).map(x=>x[0]):z);if(!sec)put(ad.filter(r=>!isAll(r)));return X.length?X:[[]]}
  const rowsOf=(S,kind,sec)=>tiers(S,kind,sec)[0];
  const MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,sept:8,oct:9,nov:10,dec:11,january:0,february:1,march:2,april:3,june:5,july:6,august:7,september:8,october:9,november:10,december:11};
  // deadlines: [{label, d (iso), fee, ref}] — the year follows the nearest stated one; later steps never go backwards
  function deadlines(S,sec){const out=[];const RX=/(?:\b([A-Za-z][A-Za-z-]*(?:\s+[A-Za-z-]+)?)\s+)?\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})\b(?:,\s*(20\d\d))?/gi;
    for(const r of rowsOf(S,'deadline',sec)){if(r.f){(r.f.dl||[]).forEach((x,i)=>{if(x.d)out.push({label:x.l||'',d:x.d,fee:x.fee||'',sf:x.sf||'',ref:false,row:r.key,i,mine:1})});continue}const pre=(/(20\d\d)\s*(edition|cycle|:)/i.exec(r.value)||[])[1];const toks=[];
      for(const p of r.value.split(/\s*[·;]\s*|\s+\/\s+|,\s+(?=[a-z])/)){const M=[...p.matchAll(RX)];M.forEach((m,i)=>{const before=p.slice(Math.max(0,m.index-14),m.index+(m[1]||'').length+1);
        if(/notification|opens|opened|call\b|from\b/i.test(before)||/notification|opens|opened/i.test(m[1]||''))return;const seg=p.slice(m.index,i+1<M.length?M[i+1].index:p.length);
        const fee=/(\$|€|£|CHF\s?|CAD\s?)\s?(\d+(?:\.\d\d)?)/.exec(seg);
        toks.push({label:T((m[1]||'').replace(/\b(by|through|until|and|deadline|deadlines|edition|cycle|films|music videos|entry form|form|closed|last call|call)\b/gi,'')),mo:MON[m[2].toLowerCase()],da:+m[3],y:m[4]?+m[4]:null,fee:fee?(/^C/.test(fee[1])?fee[1].trim()+' ':fee[1].trim())+fee[2]:/\bfree\b|no fee/i.test(seg)?'Free':''})})}
      let lastY=null;for(let i=toks.length-1;i>=0;i--){if(toks[i].y)lastY=toks[i].y;else if(lastY)toks[i].y=lastY}
      let prev=null;for(const t of toks){if(!t.y)t.y=prev?prev.y:(+pre||cycle());let d=new Date(t.y,t.mo,t.da);if(prev&&d<prev.dd){d=new Date(t.y+1,t.mo,t.da)}t.dd=d;prev=t;
        out.push({label:t.label.replace(/^./,c=>c.toUpperCase()),d:isoD(d),fee:t.fee,ref:r.state==='ref',row:r.key})}}
    const seen=new Set();return out.filter(x=>{const k=x.d;if(seen.has(k))return false;seen.add(k);return true}).sort((x,y)=>x.d.localeCompare(y.d))}
  function notification(S,sec){for(const r of [].concat(...tiers(S,'deadline',sec)).concat(rowsOf(S,'other',sec))){if(r.f&&'nt' in r.f){if(r.f.nt)return {d:r.f.nt,ref:false,abs:!!r.f.nta,about:!!r.f.nto,lab:r.f.ntl||''};if(r.f.nt===null)return null}const m=/notification\s+(?:about\s+)?(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})(?:,\s*(20\d\d))?/i.exec(r.value);
      if(m){const y=+m[3]||cycle();return {d:isoD(new Date(y,MON[m[1].toLowerCase()],+m[2])),ref:r.state==='ref',about:/notification\s+about/i.test(m[0])}}
      // only a part of the month is known: "notification in early July 2026"
      const q=/notification\s+in\s+(?:(early|mid|late)[\s-]+)?(January|February|March|April|May|June|July|August|September|October|November|December)(?:\s+(20\d\d))?/i.exec(r.value);
      if(q){const p=(q[1]||'').toLowerCase();return {d:isoD(new Date(+q[3]||cycle(),MON[q[2].toLowerCase()],p==='early'?1:p==='late'?25:15)),ref:r.state==='ref',lab:(p?p[0].toUpperCase()+p.slice(1)+(p==='mid'?'-':' '):'')+q[2]}}}return null}
  // when a festival's call opens, as its deadline row says it
  function opens(S,sec){for(const r of [].concat(...tiers(S,'deadline',sec))){if(r.f&&'open' in r.f){if(r.f.open){const d=D0(r.f.open);return {mo:d.getMonth(),da:d.getDate(),y:d.getFullYear()}}if(r.f.open===null)return null}const m=/\bopen(?:s|ed)\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})\b(?:,\s*(20\d\d))?/i.exec(r.value);if(m)return {mo:MON[m[1].toLowerCase()],da:+m[2],y:+m[3]||0}}return null}
  // a fee that depends on the film's length or on its section, or that rises on a date (Telluride, Quinzaine)
  function feeFor(S,sec,rt,d,stu){// a fee rule I wrote, for this kind of entry; then the fee on a deadline I wrote; then the festival's own
    const okR=r=>!(r.f&&r.f.rate==='Student'&&!stu)&&!(r.f&&r.f.rate==='General'&&stu),F0=[].concat(...tiers(S,'fee',sec)).filter(r=>r.lv&&okR(r)),DL=rowsOf(S,'deadline',sec).filter(r=>r.lv);
    for(const lv of ['film','acct']){const q=F0.filter(r=>r.lv===lv);const r=q.find(r=>r.f&&r.f.rate)||q[0];if(r){const v=r.f&&r.f.amt||fieldsOf(r,S).amt;if(v)return v}const x=d&&DL.filter(r=>r.lv===lv&&r.f).flatMap(r=>r.f.dl||[]).find(x=>x.d&&(x.d===d||x.d.slice(5)===d.slice(5)));if(x&&(stu&&x.sf||x.fee))return stu&&x.sf||x.fee}
    const own=S.rows.filter(r=>r.kind==='fee'&&USED(r)&&!r.lv&&sec&&!/^all/i.test(r.section||'')&&T(r.section).toLowerCase()===T(sec).toLowerCase())[0];const C='(\\$|€|£|CHF\\s?|CAD\\s?)(\\d+)';
    if(own){const m=new RegExp(C).exec(own.value);if(m)return m[1]+m[2]}
    const r=rowsOf(S,'fee',sec).find(r=>!r.lv);if(!r)return '';const min=rt?rt/60:0;
    const A=new RegExp('(\\d+) minutes or less '+C).exec(r.value);if(A&&min){if(min<=+A[1])return A[2]+A[3];for(const m of r.value.matchAll(new RegExp('(\\d+) to (\\d+) minutes '+C,'g')))if(min<+m[2]+1)return m[3]+m[4]}
    const u=/(\d+)% more from (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d+)/i.exec(r.value),b=new RegExp(C+' short').exec(r.value);
    if(u&&b&&d){const x=D0(d);if(x&&(x.getMonth()>MON[u[2].toLowerCase()]||x.getMonth()===MON[u[2].toLowerCase()]&&x.getDate()>=+u[3]))return b[1]+Math.round(+b[2]*(1+ +u[1]/100)*100)/100}return ''}
  // the regional premiere a rule names, even when it asks for none ("California premieres are recognized")
  function regionOf(S,sec){for(const r of rowsOf(S,'premiere',sec))if(r.f){const p=placeOf(r.f.place);if(p)return p}else for(const [re,o] of REG)if(new RegExp(re.source+'[^.;]*premiere','i').test(r.value))return o;return null}
  // runtime caps in seconds: {cap (the section's own), max (the most any category allows), under (strict), none (no cap)}
  function runtime(S,sec){const L=rowsOf(S,'runtime',sec);if(!L.length)return null;const r=L[0];const v=r.value;if(r.f&&r.f.lim){if(r.f.lim==='none')return {none:true,row:r};const n=secs(r.f.min);if(n)return {cap:n,max:n,under:r.f.lim==='under',row:r}}if(/no maximum|any length|no limit\b/i.test(v)&&!/\d/.test(v.replace(/no limit.*/i,'')))return {none:true,row:r};
    const nums=[...v.matchAll(/(\d+)(?::(\d\d))?\s*(?:–\s*\d+\s*)?(?:minutes?|min\b|’)/gi)].map(m=>+m[1]*60+(+m[2]||0));const n2=[...v.matchAll(/\b(\d+)\s*(?:minutes?|min)\b/gi)].map(m=>+m[1]*60);
    const all=nums.concat(n2).filter(Boolean);if(!all.length)return null;const first=all[0];const under=/^\s*(under|less than)\b/i.test(v);return {cap:first,max:Math.max(...all),under,row:r}}
  // premiere: level the festival asks for (hard) or prefers (soft)
  const LV=[['world','World'],['international','International'],['european','European'],['north american','North American'],['u\\.?s\\.?|american','U.S.']];
  const REG=[[/new york state/i,{st:'NY',n:'New York State'}],[/\b(new york|ny|nyc)\b/i,{city:['New York','Brooklyn'],n:'New York'}],[/los angeles|\bla\b|l\.a\./i,{city:['Los Angeles'],n:'Los Angeles'}],[/new mexico/i,{st:'NM',n:'New Mexico'}],[/oklahoma/i,{st:'OK',n:'Oklahoma'}],[/st\.? louis/i,{city:['St. Louis'],n:'St. Louis'}],[/bay area/i,{city:['San Francisco','San Jose','Oakland','Berkeley','Mill Valley','San Rafael','Palo Alto'],n:'Bay Area'}],[/calgary/i,{city:['Calgary'],n:'Calgary'}],[/qu[eé]bec/i,{city:['Montreal','Montréal','Saguenay','Quebec','Québec'],n:'Quebec'}],[/chicago/i,{city:['Chicago'],n:'Chicago'}],[/philadelphia/i,{city:['Philadelphia'],n:'Philadelphia'}],[/montreal/i,{city:['Montreal'],n:'Montreal'}],[/western washington|pacific northwest/i,{st:'WA',n:'Western Washington'}],
    [/florida/i,{st:'FL',n:'Florida'}],[/tennessee/i,{st:'TN',n:'Tennessee'}],[/california/i,{st:'CA',n:'California'}],[/texas/i,{st:'TX',n:'Texas'}],[/indiana/i,{st:'IN',n:'Indiana'}],[/\buk\b|british/i,{co:['UK'],n:'UK'}],[/irish|ireland|cork/i,{co:['Ireland'],n:'Irish'}],[/swiss/i,{co:['Switzerland'],n:'Swiss'}],[/spanish/i,{co:['Spain'],n:'Spanish'}],[/german/i,{co:['Germany'],n:'German'}],[/canadian/i,{co:['Canada'],n:'Canadian'}],[/dutch/i,{co:['Netherlands'],n:'Dutch'}],[/portuguese/i,{co:['Portugal'],n:'Portuguese'}],[/japan/i,{co:['Japan'],n:'Japan'}],[/korean/i,{co:['South Korea'],n:'Korean'}],[/australian/i,{co:['Australia'],n:'Australian'}],[/estonian/i,{co:['Estonia'],n:'Estonian'}]];
  function premiere(S,sec){const L=rowsOf(S,'premiere',sec);if(!L.length)return null;const r=L[0];const v=r.value;
    if(r.f&&(r.f.lvl||r.f.place)){if(r.f.lvl==='None')return {none:true,row:r};const reg=r.f.lvl&&r.f.lvl!=='Regional'?null:placeOf(r.f.place),lvl=reg?reg.n:r.f.lvl;if(lvl&&lvl!=='Regional')return {lvl,reg,soft:r.f.str==='pref',row:r}}
    if(/no premiere|not required|none required|premiere not required|no .*premiere restrictions|no premiere rule/i.test(v))return {none:true,row:r};
    const soft=/prefer|priorit|emphasi|weighed|typically|preference|interested in/i.test(v)&&!/required|must/i.test(v);
    let lvl=null;const low=v.toLowerCase();
    const ors=/(world|international|european|north american)\s+or\s+(international|european|north american|u\.?s\.?)/i.exec(v);
    if(ors){lvl=ors[2].replace(/u\.?s\.?/i,'U.S.');lvl=lvl.charAt(0).toUpperCase()+lvl.slice(1)}
    else for(const [k,n] of LV)if(new RegExp('\\b('+k+')\\s+premiere','i').test(v)){lvl=n;break}
    if(!lvl&&/never shown publicly in any form|world premiere/i.test(low))lvl='World';
    let reg=null;if(!lvl||/at least an? |must be an? |required|only/i.test(v)){for(const [re,o] of REG)if(re.test(v.replace(/premieres?(status)?/gi,''))&&new RegExp(re.source+'[^.;]*premiere','i').test(v)){reg=o;lvl=lvl||o.n;break}}
    if(/must not (have )?screen(ed)? at any (german|.*) festival/i.test(v)){reg={co:['Germany']};lvl='German'}
    if(/not shown in nyc in the 30 days/i.test(v)){reg={city:['New York','Brooklyn'],days:30};lvl='New York'}
    if(!lvl)return {unk:true,row:r};return {lvl,reg,soft,row:r}}
  function online(S,sec){const L=rowsOf(S,'online',sec);if(!L.length)return null;const r=L[0];const v=r.value;if(r.f&&r.f.v)return r.f.v==='ok'?{ok:true,row:r}:{no:true,soft:r.f.v==='soft',row:r};
    if(/(eligible|accepts films already online|may be available online|may stay online|no distribution restrictions|is fine|online films are eligible)/i.test(v)&&!/ineligible|not eligible/i.test(v))return {ok:true,row:r};
    if(/(not available|never shown|not publicly|not uploaded|ineligible|disqualif|not eligible|should not be online|excluded|aren’t (widely distributed )?online)/i.test(v))return {no:true,soft:/should|prefer|strongly/i.test(v),row:r};return {unk:true,row:r}}
  function completion(S,sec,fest0){const L=rowsOf(S,'completion',sec);if(!L.length)return null;const r=L[0];const v=r.value;if(r.f&&r.f.d)return {min:r.f.d,row:r};
    let m=/(?:after|on or after|on\/after|or later)\s+(?:(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]*\.?\s*(\d{1,2})?,?\s*)?(20\d\d)/i.exec(v)||/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2}),?\s+(20\d\d)\s+or later/i.exec(v);
    if(m){const d=new Date(+m[3],m[1]?MON[m[1].toLowerCase()]:0,m[2]?+m[2]:1);return {min:isoD(d),row:r}}
    m=/within (?:the )?(\d+) months/i.exec(v);if(m&&fest0){const d=D0(fest0);d.setMonth(d.getMonth()-(+m[1]));return {min:isoD(d),row:r}}
    m=/within the last (\w+) years/i.exec(v);if(m){const n={two:2,three:3,four:4}[m[1]]||+m[1]||3;const d=new Date();d.setFullYear(d.getFullYear()-n);return {min:isoD(d),row:r}}
    m=/(?:completed|production year)\s+(?:in\s+)?(20\d\d)/i.exec(v);if(m)return {min:m[1]+'-01-01',row:r};return null}
  const STUDENT_SEC=/student|cinef|étude|etude|school|university|college/i;
  const LOCAL_SEC=[[/high school|teen|grades|children|kuki|young audiences|youth/i,'young filmmakers or audiences'],[/\bnational competition/i,'films from the festival’s own country'],[/german (competition|\/)/i,'German productions'],[/canadian/i,'Canadian films'],[/australian/i,'Australian films'],[/irish/i,'Irish films'],[/austrian/i,'Austrian films'],[/indiana/i,'Indiana filmmakers'],[/colorado local/i,'Colorado filmmakers'],[/hudson valley/i,'Hudson Valley filmmakers'],[/city & state/i,'Illinois filmmakers'],[/emerging filmmakers/i,'New Jersey students in grades 6–12'],[/uk (&|and) ireland/i,'UK and Ireland films'],[/nyu students/i,'NYU students'],[/texas/i,'Texas films'],[/oklahoma/i,'Oklahoma films'],[/new mexico/i,'New Mexico films'],[/new hampshire/i,'New Hampshire films'],[/^ohio/i,'Ohio students'],[/made in hawai/i,'films made in Hawai‘i'],[/alberta/i,'Alberta films'],[/yorkshire/i,'Yorkshire films'],[/british/i,'British films'],[/portuguese|take one/i,'Portuguese films'],[/korean/i,'Korean films'],[/swiss/i,'Swiss films'],[/danish/i,'Danish films'],[/japan competition/i,'Japanese films'],[/asia international/i,'films from Asia'],[/flickerup|curtinhas|family programmes/i,'young filmmakers or audiences'],[/rpc[ée]/i,'Canadian films']];
  const COUNTRY_OK={'films from the festival’s own country':(S,F)=>F.country&&S.country&&low(F.country).includes(low(S.country)),'NYU students':(S,F)=>F.school==='NYU','UK and Ireland films':(S,F)=>/uk|united kingdom|ireland/i.test(F.country||''),'Canadian films':(S,F)=>/canada/i.test(F.country||''),'German productions':(S,F)=>/germany/i.test(F.country||''),'Australian films':(S,F)=>/australia/i.test(F.country||''),
    'British films':(S,F)=>/\buk\b|united kingdom|britain/i.test(F.country||''),'Portuguese films':(S,F)=>/portugal/i.test(F.country||''),'Korean films':(S,F)=>/korea/i.test(F.country||''),'Swiss films':(S,F)=>/switzerland/i.test(F.country||''),'Danish films':(S,F)=>/denmark/i.test(F.country||''),'Japanese films':(S,F)=>/japan/i.test(F.country||''),
    'films from Asia':(S,F)=>/japan|korea|china|taiwan|hong kong|india|thailand|vietnam|philippines|indonesia|malaysia|singapore|iran|israel|turkey|pakistan|bangladesh|nepal|sri lanka|kazakhstan/i.test(F.country||''),
    'Texas films':inSt('TX'),'Oklahoma films':inSt('OK'),'New Mexico films':inSt('NM'),'New Hampshire films':inSt('NH'),'Ohio students':inSt('OH'),'films made in Hawai‘i':inSt('HI')};
  // a home-state section fits when the film’s city is in that state
  function inSt(st){return (S,F)=>new RegExp(',\\s*'+st+'\\b').test(F.city||'')}
  function low(s){return String(s||'').toLowerCase()}

  // ---------- real fields for what the tool calculates from. An edited rule keeps them in f, and they're read before its words:
  //   deadline {dl:[{l,d,fee,sf}],open,nt,nta (typed, so it never moves a year),ntl,nto} · fee {amt,rate} · runtime {lim,min} · completion {d}
  //   premiere {lvl,place,str} · online {v}
  const mdL=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):''};
  const one=r=>({rows:[Object.assign({},r,{state:'read',how:'',lv:'',section:'All',f:undefined})],dates:{}});
  const amt=v=>{v=T(v);if(!v)return '';if(/^(free|none|no fee|0|\$0)$/i.test(v))return 'Free';return /^\d+(\.\d+)?$/.test(v)?'$'+v:v};
  function fieldsOf(r,S){if(r.f)return Object.assign(r.kind==='deadline'?{dl:[]}:{},clone(r.f));const X=one(r);
    switch(r.kind){
      case 'deadline':{const f={dl:deadlines(X,'').map(x=>({l:x.label,d:x.d,fee:x.fee||''}))};const n=notification(X,''),o=opens(X,'');if(n){f.nt=n.d;if(n.lab)f.ntl=n.lab;if(n.about)f.nto=1}if(o)f.open=isoD(new Date(o.y||(f.dl[0]?+f.dl[0].d.slice(0,4)-(o.mo>+f.dl[0].d.slice(5,7)-1?1:0):cycle()),o.mo,o.da));return f}
      case 'fee':{const m=/(\$|€|£|CHF\s?|CAD\s?)\s?(\d+(?:\.\d\d)?)/.exec(r.value);return {amt:m?m[1]+m[2]:/\bfree\b|no fee/i.test(r.value)?'Free':'',rate:/student/i.test(r.value)?'Student':''}}
      case 'runtime':{const x=runtime(X,'');return !x?{lim:'',min:''}:x.none?{lim:'none',min:''}:{lim:x.under?'under':'upto',min:minT(x.cap)}}
      case 'completion':{const x=completion(X,'',S&&S.dates&&S.dates.start);return {d:x?x.min:''}}
      case 'premiere':{const x=premiere(X,'');return !x||x.unk?{lvl:'',place:'',str:'req'}:x.none?{lvl:'None',place:'',str:'req'}:{lvl:LV.some(l=>l[1]===x.lvl)?x.lvl:'Regional',place:x.reg&&x.reg.n||(LV.some(l=>l[1]===x.lvl)?'':x.lvl)||'',str:x.soft?'pref':'req'}}
      case 'online':{const x=online(X,'');return {v:!x||x.unk?'':x.ok?'ok':x.soft?'soft':'no'}}}
    return null}
  const minT=s=>s%60?`${Math.floor(s/60)}:${p2(s%60)}`:String(s/60);
  const secs=v=>{const m=/^(\d+)(?::(\d{1,2}))?$/.exec(T(v).replace(/\s*(minutes?|mins?)$/i,''));return m?+m[1]*60+(+m[2]||0):null};
  // the rule in words, from its fields
  function wording(kind,f){switch(kind){
      case 'deadline':return [f.open?'opens '+mdL(f.open):'',...(f.dl||[]).filter(d=>d.d).map(d=>[d.l,mdL(d.d),d.fee].filter(Boolean).join(' ')+(d.sf?` (${d.sf} student)`:'')),f.nt?'notification '+(f.ntl?`in ${f.ntl} ${f.nt.slice(0,4)}`.replace(/in (Early|Mid|Late)/,(m,x)=>'in '+x.toLowerCase()):(f.nto?'about ':'')+mdL(f.nt)):''].filter(Boolean).join(' · ').replace(/^./,c=>c.toUpperCase());
      case 'fee':return f.amt?f.amt+(f.rate==='Student'?' for student films':f.rate==='General'?' for general entries':''):'';
      case 'runtime':return f.lim==='none'?'No maximum length':secs(f.min)?`${f.lim==='under'?'Under':'Up to'} ${T(f.min).replace(/\s*(minutes?|mins?)$/i,'')} minutes`:'';
      case 'completion':return f.d?'Completed after '+mdL(f.d):'';
      case 'premiere':return f.lvl==='None'?'No premiere required':(f.lvl&&f.lvl!=='Regional'||f.place)?`${f.lvl==='Regional'||!f.lvl?f.place:f.lvl} premiere ${f.str==='pref'?'preferred':'required'}`:'';
      case 'online':return {no:'Not available online before the festival',soft:'Should not be online before the festival',ok:'May be available online'}[f.v]||''}return ''}
  // a place typed for a regional premiere: a region the library knows, a country, a state, or a city
  function placeOf(v){v=T(v);if(!v)return null;for(const [re,o] of REG)if(re.test(v))return o;const co=(DATA&&DATA.festivals||[]).map(f=>f.country).find(c=>c&&c.toLowerCase()===v.toLowerCase());if(co)return {co:[co],n:v};if(/^[A-Z]{2}$/.test(v))return {st:v,n:v};return {city:[v.replace(/,\s*[A-Z]{2}$/,'')],n:v}}
  // ---------- suggested fit (checkable facts only). F = film {rt (sec), done (iso), student, focus:[], country, lang, genre, school}
  function fit(fid,sec,F,ctx){const S=sheet(fid);if(!S)return {mark:'wait',why:['No rule sheet'],wait:'a rule sheet'};F=F||{};ctx=ctx||{};const why=[],out=k=>Object.assign({mark:k,why},k==='wait'?{wait:why[0]}:{});
    if(S.status==='dormant')return Object.assign(out('no'),{why:['Paused this cycle']});
    if(S.status==='no-shorts')return Object.assign(out('no'),{why:['Shows no shorts'+(S.goTo?` · shorts go to ${short(nameOf(S.goTo))}`:'')]});
    const sn=sec||'';
    if(STUDENT_SEC.test(sn)&&!F.student)return Object.assign(out('no'),{why:['A student section and this film isn’t marked a student film']});
    for(const [re,who] of LOCAL_SEC)if(re.test(sn)&&!(COUNTRY_OK[who]&&COUNTRY_OK[who](S,F)))return Object.assign(out('no'),{why:[`This section is for ${who}`]});
    if(/open (submission|call)[^.]*(uk|ireland)[^.]*only|uk\/ireland-only/i.test(S.rows.map(r=>r.value).join(' '))&&!/uk|ireland/i.test(F.country||''))return Object.assign(out('no'),{why:['Open call is for UK and Ireland films']});
    const rt=runtime(S,sec);
    if(rt&&!rt.none&&F.rt){if(F.rt>rt.max||(rt.under&&F.rt>=rt.max))return Object.assign(out('no'),{why:[`Runs ${mmss(F.rt)} · the cap is ${Math.round(rt.max/60)} min`]});
      if(F.rt>rt.cap)why.push(`Over the ${Math.round(rt.cap/60)}-min cap for the main category`)}
    const cp=completion(S,sec,ctx.fs);if(cp&&F.done&&F.done<cp.min)return Object.assign(out('no'),{why:[`Must be completed after ${md(cp.min)}`]});
    // what the mark needs: runtime and premiere posted (blank until then, naming what it waits on)
    const pr=premiere(S,sec);const gapK=new Set(S.gaps.filter(g=>g.state==='not-read').map(g=>g.kind));
    if(!rt){return {mark:'wait',why:['Waiting on the runtime rule'],wait:'the runtime rule'}}
    if(!pr&&gapK.has('premiere')&&['elite','shorts'].includes(S.category))return {mark:'wait',why:['Waiting on the premiere rule'],wait:'the premiere rule'};
    if(pr&&!pr.none&&!pr.soft&&ctx.spent&&ctx.spent.length)return Object.assign(out('no'),{why:[`Premiere already spent: ${ctx.spent[0]}`]});
    // strength: focus match, student, award route, city, goal
    const txt=low(S.rows.filter(USED).map(r=>r.value).join(' ')+' '+(S.category||'')+' '+S.name+' '+sn);
    const focus=(F.focus||[]).map(low).filter(Boolean);
    const fm=focus.find(f=>f.split(/\s+/).filter(w=>w.length>3).some(w=>txt.includes(w.replace(/s$/,''))));
    const goal=ctx.goal||'';
    let mark='possible';
    if(S.category==='special focus'){if(fm){mark='strong';why.push(`Focus match · ${fm}`)}else{mark='stretch';why.push('Special-focus festival · no focus tag on this film matches')}}
    else if(S.group==='genre'){if(F.genre&&txt.includes(low(F.genre)))mark='strong';else{mark='stretch';why.push('Genre festival')}}
    else if(S.category==='student'&&F.student){mark='strong';why.push('Student film in a student festival')}
    else if(S.category==='elite'){mark='possible';why.push('Elite festival')}
    else if(goal==='awards'&&S.oscar&&S.oscar.qualifies){mark='strong';why.push('Oscar-qualifying · matches the plan’s goal')}
    else if(goal==='local'&&ctx.city&&low(S.city).includes(low(ctx.city))){mark='strong';why.push('In the film’s home city')}
    else if(S.oscar&&S.oscar.qualifies)why.push('Oscar-qualifying');
    if(pr&&pr.unk)why.push('Premiere rule needs reading');
    return {mark,why}}
  const mmss=s=>s==null?'':`${Math.floor(s/60)}:${p2(Math.round(s%60))}`;
  const FIT={strong:['Strong fit','fl-fit s'],possible:['Possible','fl-fit p'],stretch:['Stretch','fl-fit t'],no:['Not eligible','fl-fit n'],wait:['—','fl-fit w']};
  const fitChip=f=>`<span class="${FIT[f.mark][1]}">${FIT[f.mark][0]}</span>`;

  // ---------- editing. Everything typed saves as it's typed; the level is Every Film (my account's sheets) or This Film Only
  const SC={},PRE={},OPEN={},TOPEN={},DRAFT={};
  const lvOf=(S,key)=>key.startsWith('f:')?S.fx[key.slice(2)].lv:(findRow(S,key)||{}).lv||'';
  const findRow=(S,key)=>key==='new'?DRAFT[S.id]:S.rows.concat(S.gone).find(r=>r.key===key);
  function scopeOf(S,key){if(!ctx().h)return 'acct';if(!every())return 'film';return SC[S.id+'|'+key]||(lvOf(S,key)==='film'?'film':'acct')}
  // rules a film kept by turning an update down become its own edits the first time anything on that film's sheet is changed
  function settle(o,fid){const s=shipped(fid);if(!s||!o.snap)return;const E=deniedOf(o,s.rows||[]);if(Object.keys(E).length)o.ed=Object.assign(E,o.ed||{});delete o.snap;delete o.seen;delete o.ign}
  const untype=(fid,K)=>{try{if(ctx().typed[fid]&&window.GroveFest)GroveFest._in.untype(fid,K)}catch(x){}};
  const keep=r=>{const o={kind:r.kind,section:r.osec!=null?r.osec:r.section,value:T(r.value),src:T(r.src)};if(r.f)o.f=clone(r.f);for(const k of ['st','who','on','chg','from'])if(r[k])o[k]=r[k];return o};
  // one rule written at one level
  function put1(fid,r,R,w){const z=r.z,c=w==='acct'?'a':'f',at=today();const id0=r.id==='typed'?nid():r.id;
    change(fid,w,o=>{if(w==='film')settle(o,fid);if(z.own){o.own=(o.own||[]).slice();const i=o.own.findIndex(x=>x.id===id0),p=o.own[i];const n=Object.assign({id:id0},R,{at},p&&p.pg&&p.kind===R.kind&&isAll(p)===isAll(R)?{pg:p.pg}:{});
        if(w==='acct'){if(p)n.o0=p.o0||{kind:p.kind,section:p.section||'All',value:p.value,src:p.src||''}}else n.v=2;if(i<0)o.own.push(n);else o.own[i]=n;return}
      o.ed=o.ed||{};const id=z[c+'id']||z.k,p=o.ed[id],S=shipped(fid);if(w==='acct'&&z.o&&!R.x&&sameTxt(R,z.o)&&T(R.src)===T(z.o.src)){delete o.ed[id];return}
      const n=Object.assign({},R,{at,b:p&&p.b||(z.o?baseOf(S.rows,S.rows.indexOf(z.o)):{kind:R.kind,section:R.section,value:''})});if(p&&p.seen)n.seen=p.seen;o.ed[id]=n})}
  // one level of one rule taken off (Use Every Film's, Restore Original)
  function off1(fid,r,w){const z=r.z,c=w==='acct'?'a':'f';if(!z||!z[c])return;if(z[c].typed){untype(fid,['nt','fee']);return}
    change(fid,w,o=>{if(w==='film')settle(o,fid);if(z.own){o.own=(o.own||[]).filter(x=>x.id!==r.id);return}if(o.ed){delete o.ed[z[c+'id']];if(!Object.keys(o.ed).length)delete o.ed}})}
  function putF(fid,k,v,w){const C=ctx(),s=shipped(fid);if(w==='acct'&&!s&&ACC.fo[fid]){acctChange(fid,()=>{const o=ACC.fo[fid];if(!o.o0){o.o0=clone(o);delete o.o0.kind}o[k]=v;return true});return}
    if(w==='film'&&!s&&C.film.own[fid]&&!C.acct.fo[fid]){C.film.own[fid][k]=v;putOwn(fid);return}
    change(fid,w,o=>{o.facts=o.facts||{};const p=o.facts[k],os=fsig(k,s?s[k]:undefined);if(w==='acct'&&s&&fsig(k,v)===os){delete o.facts[k];return}const n={v,b:p&&p.b||os,at:today()};if(p&&p.seen)n.seen=p.seen;o.facts[k]=n})}
  function offF(fid,k,w){const S=sheet(fid),z=S.fx[k],e=z[w==='acct'?'a':'f'];if(!e)return;if(e.typed){untype(fid,['fs','fe']);return}if(!shipped(fid)&&w==='film'&&ctx().film.own[fid])return;change(fid,w,o=>{if(o.facts){delete o.facts[k];if(!Object.keys(o.facts).length)delete o.facts}})}
  // what the account said before this visit's edit, so moving that edit to This Film Only gives every other film its rule back
  function note(fid,key,S){const n=fid+'|'+key;if(n in PRE)return;PRE[n]=key.startsWith('f:')?clone(S.fx[key.slice(2)].a||null):clone((findRow(S,key)||{z:{}}).z.a||null)}
  function writeRule(fid,key,R){const S=sheet(fid),r=findRow(S,key);if(!r||!ed())return;const w=scopeOf(S,key);if(w==='acct')note(fid,key,S);const f=r.z.f;put1(fid,r,R,w);if(f&&f.typed)untype(fid,['nt','fee']);else if(w==='acct'&&f){const S2=sheet(fid),q=findRow(S2,key);if(q&&q.z.f)off1(fid,q,'film')}}
  function writeFact(fid,k,v){const S=sheet(fid);if(!ed())return;const key='f:'+k,w=scopeOf(S,key);if(w==='acct')note(fid,key,S);const f=S.fx[k].f;putF(fid,k,v,w);if(f&&f.typed)untype(fid,['fs','fe']);else if(w==='acct'&&f)offF(fid,k,'film')}
  function setScope(fid,key,w){const S=sheet(fid);if(!ed()||!every()||!ctx().h)return;const n=fid+'|'+key,was=scopeOf(S,key);if(was===w)return;const lv=lvOf(S,key);
    if(key==='new'){SC[n]=w;return}
    if(key.startsWith('f:')){const k=key.slice(2),z=S.fx[k];SC[n]=w;if(w==='acct'&&lv==='film')writeFact(fid,k,clone(z.v));
      else if(w==='film'&&lv==='acct'&&n in PRE){const p=PRE[n];putF(fid,k,clone(z.v),'film');if(p&&p.v!==undefined)putF(fid,k,p.v,'acct');else offF(fid,k,'acct');delete PRE[n]}return}
    const r=findRow(S,key),R=keep(r);SC[n]=w;if(w==='acct'&&lv==='film')writeRule(fid,key,R);
    else if(w==='film'&&lv==='acct'&&n in PRE){const p=PRE[n];put1(fid,r,R,'film');const q=findRow(sheet(fid),key);if(p)change(fid,'acct',o=>{if(r.z.own)o.own=(o.own||[]).map(x=>x.id===r.id?p:x);else{o.ed=o.ed||{};o.ed[q.z.aid||q.z.k]=p}});else off1(fid,q,'acct');delete PRE[n]}}
  // one box of an opened rule
  function setRule(fid,key,k,v,i){const S=sheet(fid),r=S&&findRow(S,key);if(!r||!ed())return;const R=keep(r);let f=fieldsOf(r,S);v=typeof v==='string'?T(v):v;const lim0=f&&f.lim,m0=f&&f.min;
    if(k==='kind'){R.kind=v;f=fieldsOf({kind:v,value:R.value},S)}
    else if(k==='section')R.section=v;else if(['src','who','on','st'].includes(k)){R[k]=v;if(!v)delete R[k];if(k==='src')R.src=v}
    else if(k==='value'){if(!v)return;R.value=v;if(f){const g=fieldsOf({kind:r.kind,section:'All',value:v},S);for(const x in g)if(Array.isArray(g[x])?g[x].length:g[x])f[x]=g[x]}}
    else if(k==='dl'){const [n,c]=i;const d=f.dl[n];if(!d)return;d[c]=c==='fee'||c==='sf'?amt(v):v;if(c==='d'&&!v)return}
    else if(k==='dl+'){const L=f.dl[f.dl.length-1];const n=L&&D0(L.d);if(n)n.setMonth(n.getMonth()+1);f.dl.push({l:'',d:n?isoD(n):today(),fee:L?L.fee:''})}
    else if(k==='dl-')f.dl.splice(i,1);
    else if(k==='nt'){f.nt=v||null;f.nta=1;delete f.ntl;delete f.nto}else if(k==='open')f.open=v||null;
    else if(k==='min'){if(v&&secs(v)==null){toast2('Type minutes, like 30');return}f.min=v.replace(/\s*(minutes?|mins?)$/i,'');if(!f.lim||f.lim==='none')f.lim='upto'}
    else if(k==='amt')f.amt=amt(v);
    else if(k==='lvl'){f.lvl=v;if(v!=='Regional')f.place=''}else if(k==='place'){f.place=v;if(v)f.lvl='Regional'}
    else f[k]=v;
    if(f)R.f=f;
    if(f&&!['section','src','who','on','st','value'].includes(k)){const n=T(m0),L=n&&k==='min'&&f.lim===lim0?R.value.split(new RegExp('\\b'+n+'\\b')):[];const t=L.length===2?L.join(f.min):wording(R.kind,f);if(t)R.value=t}
    if(key==='new'){Object.assign(r,R);r.f=f;if(!R.value)return;const id=nid(),w=scopeOf(S,key);change(fid,w,o=>{if(w==='film')settle(o,fid);o.own=(o.own||[]).concat([Object.assign({id},R,{at:today()},w==='film'?{v:2}:{})])});delete DRAFT[fid];SC[fid+'|y'+id]=w;PRE[fid+'|y'+id]=null;OPEN[fid]='y'+id;return}
    writeRule(fid,key,R)}
  function setFact(fid,k,c,v,i){const S=sheet(fid);if(!S||!ed())return;let o=clone(S.fx[k].v===undefined?null:S.fx[k].v);v=typeof v==='string'?T(v):v;
    if(k==='dates'){o=Object.assign({},o);o[c]=v;if(c==='start'&&v&&(!o.end||o.end<v))o.end=v;if(c==='end'&&v&&(!o.start||o.start>v))o.start=v}
    else if(k==='oscar'){o=Object.assign({qualifies:false,awards:'',list:((DATA.academy||{}).list||'').split(' ')[0]},o);o[c]=c==='qualifies'?v==='1':v}
    else if(k==='bafta'){o=Object.assign({qualifies:null,list:String(cycle())},o);o[c]=c==='qualifies'?(v==='1'?true:v==='0'?false:null):v}
    else if(k==='rate'){o=Object.assign({t:'',k:'General',y:String(cycle())},o);if(c==='t'){const n=parseFloat(v.replace(',','.'));if(v&&isNaN(n)){toast2('Type a rate, like 0.62%');return}o.t=v?String(n)+'%':'';o.v=v?n/100:null}else o[c]=v}
    else if(k==='sections'){o=(S.sections||[]).map(x=>clone(x));if(c==='+')o.push({name:nextSec(o),notes:''});else if(c==='-')o.splice(i,1);else if(c==='name'){if(!v)return;o[i].o=o[i].o||o[i].name;o[i].name=v}else o[i].notes=v}
    else{if(k==='name'&&!v)return;o=v}
    writeFact(fid,k,o)}
  const nextSec=L=>{let n=1,t='New Section';while(L.some(x=>x.name===t))t='New Section '+(++n);return t};
  function restoreO(fid,key){const S=sheet(fid);if(!ed())return;const w=scopeOf(S,key);
    if(key.startsWith('f:')){const k=key.slice(2),z=S.fx[k];if(z.f&&(!z.a||w==='acct'))offF(fid,k,'film');if(w==='acct'){if(z.a)offF(fid,k,'acct')}else if(z.a)putF(fid,k,clone(z.o===undefined?null:z.o),'film')}
    else{const r=findRow(S,key),z=r.z;if(z.f&&(!z.a||w==='acct'))off1(fid,r,'film');if(w==='acct'){const q=findRow(sheet(fid),key);if(q&&q.z.a)off1(fid,q,'acct')}else if(z.a&&z.o)put1(fid,r,{kind:z.o.kind,section:z.o.section||'All',value:z.o.value,src:z.o.src||'',f:fieldsOf(z.o,S)||undefined},'film')}
    delete PRE[fid+'|'+key];delete SC[fid+'|'+key]}
  function useEvery(fid,key){const S=sheet(fid);if(!ed())return;if(key.startsWith('f:'))offF(fid,key.slice(2),'film');else off1(fid,findRow(S,key),'film');delete SC[fid+'|'+key];delete PRE[fid+'|'+key]}
  function delRule(fid,key){const S=sheet(fid),r=findRow(S,key);if(!r||!ed())return;if(key==='new'){delete DRAFT[fid];OPEN[fid]=null;return}const R=keep(r);R.x=1;writeRule(fid,key,R);OPEN[fid]=null}
  function backRule(fid,key){const S=sheet(fid),r=S.gone.find(x=>x.key===key);if(!r||!ed())return;const w=r.lv==='film'?'film':'acct';if(w==='acct'&&!every()){const R=keep(r);put1(fid,r,R,'film');return}
    if(r.z.own){const R=keep(r);put1(fid,r,R,w)}else off1(fid,r,w)}
  // the four boxes on a target's panel are the sheet's own facts: its dates, and its deadline and fee rules
  function panelRows(fid,sec,d){const S=sheet(fid);sec=secNow(fid,sec);const dl=tiers(S,'deadline',sec)[0][0]||null;const fr=[].concat(...tiers(S,'fee',sec)).filter(r=>r.lv)[0]||null;return {S,dl,fr,keys:['f:dates'].concat(dl?[dl.key]:[],fr?[fr.key]:[])}}
  function panelScope(fid,sec){if(!every())return 'film';const P=panelRows(fid,sec);return SC[fid+'|panel']||(P.keys.some(k=>lvOf(P.S,k)==='film')?'film':'acct')}
  function panelSet(fid,sec,k,v,o){o=o||{};if(!ed())return;const w=o.w||panelScope(fid,sec),P=panelRows(fid,sec),S=P.S;const at=key=>{if(every()&&ctx().h)SC[fid+'|'+key]=w};
    if(k==='fs'||k==='fe'){at('f:dates');const D=clone(S.fx.dates.v||{});if(!S.fx.dates.lv&&o.fs){D.start=o.fs;D.end=o.fe||o.fs}const c=k==='fs'?'start':'end';D[c]=v;if(v&&c==='start'&&(!D.end||D.end<v))D.end=v;if(v&&c==='end'&&(!D.start||D.start>v))D.start=v;writeFact(fid,'dates',D);return}
    const fresh=(kind,f)=>{const id=nid();change(fid,w,x=>{if(w==='film')settle(x,fid);x.own=(x.own||[]).concat([Object.assign({id,kind,section:kind==='fee'&&sec?sec:'All',value:wording(kind,f),src:'',f,at:today()},w==='film'?{v:2}:{})])})};
    if(k==='nt'){if(P.dl){at(P.dl.key);setRule(fid,P.dl.key,'nt',v)}else if(v)fresh('deadline',{dl:[],nt:v,nta:1});return}
    if(k==='fee'){if(P.fr){at(P.fr.key);setRule(fid,P.fr.key,'amt',v);return}const f=P.dl&&fieldsOf(P.dl,S);const n=f&&o.d?f.dl.findIndex(x=>x.d.slice(5)===o.d.slice(5)):-1;if(n>=0){at(P.dl.key);setRule(fid,P.dl.key,'dl',v,[n,o.stu&&f.dl[n].sf?'sf':'fee'])}else if(T(v))fresh('fee',{amt:amt(v),rate:''})}}
  function panelMove(fid,sec,w){if(!every())return;const P=panelRows(fid,sec);SC[fid+'|panel']=w;P.keys.forEach(k=>{if(k==='typed'){if(w==='acct'){const f=clone(P.dl.f);untype(fid,['nt','fee']);panelSet(fid,sec,'nt',f.nt||'',{w:'acct'})}return}setScope(fid,k,w)})}
  // ---------- states as chips
  const ST={ok:['✓ Checked','ok'],read:['Read','rd'],ref:['Last Year’s','ref'],np:['Not Posted','np'],fh:['Fee Hidden','np'],fp:['Fee Partly Posted','np'],un:['Unconfirmed','un'],yours:['Edited','yo'],add:['Added','yo'],film:['This Film','fm'],dorm:['Dormant','np'],ns:['No Shorts','np'],upd:['Update','up']};
  const chip=k=>`<span class="fl-s ${ST[k][1]}">${ST[k][0]}</span>`;
  const kChip=r=>r.lv==='film'?'film':r.lv?(r.how==='ad'?'add':'yours'):r.state;
  const gapState=g=>g.state==='hidden-while-closed'?'fh':g.state==='partial'?'fp':'np';
  function sheetState(S){if(S.status==='dormant')return 'dorm';if(S.status==='no-shorts')return 'ns';if(S.upd)return 'upd';if(S.mine)return S.fx.name.lv==='film'?'film':'add';
    const R=S.rows.filter(r=>!r.yours);if(R.length&&R.every(r=>r.state==='ok'))return 'ok';if(R.some(r=>r.state==='ref'))return 'ref';return 'read'}
  function sheetLine(S){if(S.status==='dormant')return ((S.notes||[]).find(n=>/paus|dormant|replaced/i.test(n))||'Paused this cycle').replace(/^dormant\b.*/i,'Not Running This Cycle');if(S.status==='no-shorts')return `Shorts go to ${nameOf(S.goTo)||'another festival'}`;
    if(S.upd)return `${S.upd.length} change${S.upd.length===1?'':'s'} from The Grove`;
    const ref=S.rows.filter(r=>r.state==='ref').length,np=S.gaps.length,rd=S.rows.filter(r=>r.state==='read').length;
    const L=[];if(ref)L.push(`${ref} last year’s`);if(np)L.push(`${np} not posted`);if(!ref&&!np&&rd)L.push(`${rd} rule${rd===1?'':'s'} to check`);return L.join(' · ')||'All checked'}

  // ---------- Industry people (People & Vendors) for contacts, recommended-by and attending
  // they're in the signed-in person's own account: read once here too, so a production opened straight from a link has them
  let indOn=false;function industry(){if(!indOn&&window.GroveHome&&GroveHome.loadAccount&&window.CFAccount&&CFAccount.user&&CFAccount.user()){indOn=true;Promise.resolve(GroveHome.loadAccount()).then(()=>{if(window.GroveFest&&GroveFest.redraw)GroveFest.redraw()}).catch(()=>{indOn=false})}
    try{return window.GroveHome&&GroveHome.industry?GroveHome.industry():[]}catch(x){return []}}

  // ---------- library page (Home › Rules & Requirements › Festivals)
  let q='',flt='',SW={acct:true,film:false},cur=null,addOpen=false,hl=null,shut={};
  const allSw=()=>SW[UI];
  function counts(L){const tg=L.filter(S=>allSw()||S.targeted);const C={upd:L.filter(S=>S.upd).length,
      chk:tg.reduce((n,S)=>n+S.rows.filter(r=>r.state==='read').length,0),ref:L.reduce((n,S)=>n+S.rows.filter(r=>r.state==='ref').length,0),
      npF:tg.reduce((n,S)=>n+S.gaps.filter(g=>g.kind==='fee').length,0),npR:tg.reduce((n,S)=>n+S.gaps.filter(g=>g.kind!=='fee').length,0),dorm:L.filter(S=>S.status!=='active').length};return C}
  const fold=(k,t,cnt,body,open)=>`<details class="fl-g"${(k in shut?shut[k]:open)?' open':''} ontoggle="GroveFestLib.fold('${k}',this.open)"><summary><span class="car">›</span><b>${t}</b><span class="cnt">${cnt}</span></summary>${body}</details>`;
  function listHTML(){const L=all().filter(S=>!(ctx().h&&S.removed));const C=counts(L);const ql=low(q);
    const card=(k,t,big,sub)=>`<button type="button" class="fl-card${flt===k?' on':''}" onclick="GroveFestLib.flt('${k}')"><span>${t}</span><b>${big}</b><em>${sub}</em></button>`;
    const nm=L.filter(S=>S.upd).slice(0,4).map(S=>short(S.name)).join(' · ');
    let rows=L.filter(S=>!ql||low([S.name,S.city,S.country,catName(S.category),...(S.sections||[]).map(x=>x.name)].join(' ')).includes(ql));
    if(flt==='upd')rows=rows.filter(S=>S.upd);if(flt==='chk')rows=rows.filter(S=>(allSw()||S.targeted)&&S.rows.some(r=>r.state==='read'));if(flt==='ref')rows=rows.filter(S=>S.rows.some(r=>r.state==='ref'));
    if(flt==='np')rows=rows.filter(S=>(allSw()||S.targeted)&&S.gaps.length);if(flt==='dorm')rows=rows.filter(S=>S.status!=='active');
    const order=x=>x.upd?0:x.status!=='active'?3:x.targeted?1:2;rows.sort((x,y)=>order(x)-order(y)||x.name.localeCompare(y.name));
    const cc=CATS.map(([k,n])=>`${n} ${L.filter(S=>S.category===k).length}`).join(' · ');
    const gone=all(true).filter(S=>S.removed&&(ctx().h?(ctx().film.ov[S.id]||{}).x||(ctx().film.own[S.id]||{}).x:true));
    return `<div class="fl"><div class="fl-top"><h1>Festivals</h1><div class="fl-sp"><input type="search" class="fl-in fl-q" aria-label="Search festivals" placeholder="Search festivals, cities, sections" value="${e(q)}" oninput="GroveFestLib.q(this.value)"><button type="button" class="fl-btn o" onclick="GroveFestLib.addOpen()">+ Festival</button></div></div>
      ${addOpen?addHTML():''}
      <div class="fl-cards">${card('upd','Update from The Grove',C.upd,C.upd?e(nm):'Nothing waiting')}${card('chk','Needs Your Check',`${C.chk} rules`,`Not checked · ${allSw()?'all festivals':'festivals you target'}`)}${card('ref','Last Year’s',`${C.ref} rules`,'This year’s call not posted yet')}${card('np','Not Posted',`${C.npF} fee${C.npF===1?'':'s'} · ${C.npR} rules`,allSw()?'All festivals':'Festivals you target')}${card('dorm','Dormant',C.dorm,L.filter(S=>S.status!=='active').map(S=>e(short(S.name))).join(' · ')||'None')}</div>
      <div class="fl-sw"><label><input type="checkbox" ${allSw()?'checked':''} onchange="GroveFestLib.allSw(this.checked)"> All Festivals</label>${flt?`<button type="button" class="fl-lk" onclick="GroveFestLib.flt('')">Show Every Festival</button>`:''}</div>
      <table class="fl-t fl-lib"><thead><tr><th>Festival</th><th>Category</th><th>City</th><th>Sheet</th><th></th></tr></thead><tbody>${rows.map(S=>{const st=sheetState(S);const it=S.status!=='active';
        return `<tr class="fl-r${it?' it':''}" onclick="GroveFestLib.open(${a(S.id)})"><td><button type="button" class="fl-nb">${e(S.name)}</button>${S.targeted?'<span class="fl-tg">Targeted</span>':''}</td><td>${e(catName(S.category))}</td><td>${e(S.city||'')}</td><td>${chip(st)}${!S.mine&&S.nEd?chip('yours'):''}${!S.mine&&S.nFilm?chip('film'):''}</td><td>${e(sheetLine(S))}</td></tr>`}).join('')||`<tr><td colspan="5" class="fl-empty">No festivals match.</td></tr>`}</tbody></table>
      <div class="fl-foot">${cc} · ${L.length} sheets</div>
      ${gone.length?fold('rf','Removed Festivals',gone.length,gone.map(S=>`<div class="fl-gn"><b>${e(S.name)}</b><button type="button" class="fl-btn" aria-label="Restore ${e(S.name)}" onclick="GroveFestLib.backFest(${a(S.id)})">Restore Festival</button></div>`).join(''),false):''}</div>`}
  function addHTML(){return `<div class="fl-add">${ctx().h&&every()?applies('GroveFestLib.addTo',addTo):''}<div class="fl-g4"><label class="fl-f"><span>Festival</span><input class="fl-in" id="flNewN" aria-label="New festival name"></label><label class="fl-f"><span>City</span><input class="fl-in" id="flNewC" aria-label="New festival city"></label>
      <label class="fl-f"><span>Country</span><input class="fl-in" id="flNewK" aria-label="New festival country" value="USA"></label><label class="fl-f"><span>Category</span><select class="fl-in" id="flNewG" aria-label="New festival category">${CATS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label></div>
      <div class="fl-row"><label class="fl-f" style="flex:1 1 200px"><span>Festival’s Site</span><input class="fl-in" id="flNewS" aria-label="New festival site"></label><button type="button" class="fl-btn o" onclick="GroveFestLib.addFest()">Add Festival</button><button type="button" class="fl-btn" onclick="GroveFestLib.addOpen()">Cancel</button></div></div>`}
  let addTo='acct';
  // Every Film / This Film Only. fn is called with 'acct' or 'film'
  const applies=(fn,w,args)=>{const b=(k,l)=>`<button type="button" class="${w===k?'on':''}" aria-pressed="${w===k}" onclick="${fn}(${args?args+',':''}'${k}')">${l}</button>`;return `<div class="fl-ap"><span>Applies To</span><div class="fl-seg" role="group" aria-label="Applies to">${b('acct','Every Film')}${b('film','This Film Only')}</div></div>`};
  const apply1=(S,key)=>ctx().h&&every()&&ed()?applies('GroveFestLib.scope',scopeOf(S,key),`${a(S.id)},${a(key)}`):'';
  const whose=()=>{if(every())return 'Every Film';const d=(ctx().h||{}).doc||{},m=(d.members||{})[d.creator]||{};const n=T(ctx().h.fullName?ctx().h.fullName(m.n||''):m.n)||'The Creator';return n+(/s$/.test(n)?'’':'’s')};
  // the versions an open rule or fact is standing in for, each one click away
  function versions(S,key,lab){const F=key.startsWith('f:'),k=key.slice(2),r=F?null:findRow(S,key),z=F?S.fx[k]:r.z;if(!z)return '';const t=x=>F?say(k,x.v):x.x?'Removed':x.value,L=[];const ln=(n,v,b,fn)=>`<div class="fl-v"><b>${n}</b><span>${e(v)}</span>${ed()?`<button type="button" class="fl-btn" onclick="GroveFestLib.${fn}(${a(S.id)},${a(key)})">${b}</button>`:''}</div>`;const pre=lab?lab+', ':'';
    const lv=F?z.lv:r.lv;if(lv==='film'&&z.a&&!(F&&!shipped(S.id)&&!ctx().acct.fo[S.id]))L.push(ln(pre+whose(),t(z.a),every()?'Use Every Film’s':'Use This Instead','useEvery'));
    if(lv&&(F?shipped(S.id):z.o))L.push(ln(pre+'Original',F?say(k,z.o):z.o.value,'Restore Original','restoreO'));return L.join('')}
  const dis=()=>ed()?'':'disabled';
  const lb=(t,h,st)=>`<label class="fl-f"${st?` style="${st}"`:''}><span>${t}</span>${h}</label>`;
  const box=(al,v,on,x)=>`<input class="fl-in" aria-label="${e(al)}" ${x&&x.type?`type="${x.type}"`:''} ${x&&x.ph?`placeholder="${e(x.ph)}"`:''} ${x&&x.list?`list="${x.list}"`:''} ${x&&x.im?`inputmode="${x.im}"`:''} value="${e(v??'')}" ${dis()} onchange="${on}">`;
  const pickB=(al,v,O,on)=>`<select class="fl-in" aria-label="${e(al)}" ${dis()} onchange="${on}">${O.some(o=>String(o[0])===String(v??''))?'':`<option value="${e(v??'')}" selected>${e(v||'Choose')}</option>`}${O.map(([k,l])=>`<option value="${e(k)}" ${String(k)===String(v??'')?'selected':''}>${e(l)}</option>`).join('')}</select>`;
  const secOpts=(S,v)=>{const L=[['All','All Sections']];const add=n=>{if(n&&!/^all/i.test(n)&&!L.some(x=>x[0]===n))L.push([n,n])};(S.sections||[]).forEach(x=>add(x.name));S.rows.forEach(r=>add(r.section));add(v);return L};
  const LVL=[['None','None'],['World','World'],['International','International'],['European','European'],['North American','North American'],['U.S.','U.S.'],['Regional','Regional']];
  // an open rule: its boxes, what it stands in for, and Remove Rule
  function editHTML(S,r){const id=S.id,key=r.key,f=fieldsOf(r,S);const on=(k,x)=>`GroveFestLib.set(${a(id)},${a(key)},'${k}',this.value${x?','+x:''})`;const W=st=>lb('Wording',box('Wording',r.value,on('value')),st||'flex:1 1 220px');const SEC=lb('Section',pickB('Section',/^all/i.test(r.section)?'All':r.section,secOpts(S,r.section),on('section')),'flex:0 1 190px');
    let B='';switch(r.kind){
      case 'deadline':B=`<div class="fl-fs">${SEC}${lb('Submissions Open',box('Submissions open',f.open||'',on('open'),{type:'date'}),'flex:0 1 160px')}${lb('Notification',box('Notification',f.nt||(notification(S,/^all/i.test(r.section)?'':r.section)||{}).d||'',on('nt'),{type:'date'}),'flex:0 1 160px')}</div>${f.dl.map((d,i)=>`<div class="fl-fs fl-dl">${lb('Deadline',box('Deadline '+(i+1)+' name',d.l,on('dl',`[${i},'l']`)),'flex:1 1 130px;max-width:190px')}${lb('Date',box('Deadline '+(i+1)+' date',d.d,on('dl',`[${i},'d']`),{type:'date'}),'flex:0 1 160px')}${lb('Fee',box('Deadline '+(i+1)+' fee',d.fee,on('dl',`[${i},'fee']`)),'flex:0 1 90px')}${lb('Student Fee',box('Deadline '+(i+1)+' student fee',d.sf||'',on('dl',`[${i},'sf']`)),'flex:0 1 100px')}${ed()?`<button type="button" class="fl-x" aria-label="Remove deadline ${i+1}" onclick="GroveFestLib.set(${a(id)},${a(key)},'dl-','',${i})">×</button>`:''}</div>`).join('')}${ed()?`<div><button type="button" class="fl-lk" onclick="GroveFestLib.set(${a(id)},${a(key)},'dl+','')">+ Deadline</button></div>`:''}`;break;
      case 'fee':B=`<div class="fl-fs">${SEC}${lb('Amount',box('Amount',f.amt,on('amt')),'flex:0 1 90px')}${lb('Rate',pickB('Rate',f.rate||'',[['','Every Entry'],['General','General'],['Student','Student']],on('rate')),'flex:0 1 130px')}${W()}</div>`;break;
      case 'runtime':B=`<div class="fl-fs">${SEC}${lb('Limit',pickB('Limit',f.lim,[['under','Under'],['upto','Up To'],['none','No Limit']],on('lim')),'flex:0 1 110px')}${lb('Minutes',box('Minutes',f.min,on('min'),{im:'numeric'}),'flex:0 1 90px')}${W()}</div>`;break;
      case 'completion':B=`<div class="fl-fs">${SEC}${lb('Completed After',box('Completed after',f.d,on('d'),{type:'date'}),'flex:0 1 160px')}${W()}</div>`;break;
      case 'premiere':B=`<div class="fl-fs">${SEC}${lb('Premiere',pickB('Premiere',f.lvl,LVL,on('lvl')),'flex:0 1 160px')}${lb('Place',box('Place',f.place,on('place')),'flex:0 1 150px')}${lb('Strength',pickB('Strength',f.str,[['req','Required'],['pref','Preferred']],on('str')),'flex:0 1 130px')}${W()}</div>`;break;
      case 'online':B=`<div class="fl-fs">${SEC}${lb('Online Before the Festival',pickB('Online before the festival',f.v,[['no','Not Allowed'],['soft','Discouraged'],['ok','Allowed']],on('v')),'flex:0 1 190px')}${W()}</div>`;break;
      default:B=`<div class="fl-fs">${SEC}${W('flex:2 1 320px')}</div>`}
    const own=key==='new'||r.own;const src=`<div class="fl-fs">${own?lb('Kind',pickB('Kind',r.kind,KINDS.map(k=>[k,KN(k)]),on('kind')),'flex:0 1 190px')+lb('Source Type',pickB('Source type',r.st||'site',[['site','Read on Site'],['conf','Confirmed with Festival']],on('st')),'flex:0 1 190px'):''}${lb('Source',box('Source',r.src,on('src')),'flex:1 1 240px')}${own&&r.st==='conf'?lb('Contact',box('Contact',r.who,on('who'),{list:'flInd'}),'flex:1 1 150px')+lb('Date Confirmed',box('Date confirmed',r.on,on('on'),{type:'date'}),'flex:0 1 160px')+`<datalist id="flInd">${industry().map(p=>`<option>${e(p.name)}</option>`).join('')}</datalist>`:''}</div>`;
    return `<div class="fl-en">${apply1(S,key)}${B}${src}${key==='new'?'':versions(S,key)}${ed()?`<div><button type="button" class="fl-lk bad" onclick="GroveFestLib.delRule(${a(id)},${a(key)},this)">${key==='new'?'Cancel':'Remove Rule'}</button></div>`:''}</div>`}
  const srcH=r=>r.lv&&!r.src&&(r.how==='ad'||r.st)?`<span class="fl-d">${r.st==='conf'?`Confirmed with ${e(r.who||'the festival')}${r.on?' · '+e(md(r.on)):''}`:every()&&r.how==='ad'?'Your Research':''}</span>`:r.src?`<a class="fl-a" href="${e(/^https?:/i.test(r.src)?r.src:'https://'+r.src)}" target="_blank" rel="noopener">${e(host(/^https?:/i.test(r.src)?r.src:'https://'+r.src))}</a>${r.st==='conf'?`<div class="fl-d">Confirmed with ${e(r.who||'the festival')}${r.on?' · '+e(md(r.on)):''}</div>`:!r.lv&&r.read?`<div class="fl-d">Read ${e(md(r.read))}</div>`:''}`:'';
  function rowH(S,r){const op=OPEN[S.id]===r.key,cl=`GroveFestLib.rule(${a(S.id)},${a(r.key)})`;const nw=r.key==='new';
    return `<div class="fl-rw${op?' op':''}" data-rule="${e(r.key)}"><div class="fl-rr"><button type="button" class="fl-rb k" aria-expanded="${op}" onclick="${cl}">${e(KN(r.kind))}${isAll(r)?'':`<span class="fl-d">${e(r.section)}</span>`}</button><button type="button" class="fl-rb w" tabindex="-1" onclick="${cl}">${e(r.value||'New Rule')}</button><span class="s">${nw?'':chip(kChip(r))}${r.lv&&r.ck?chip('ok'):''}</span><span class="u">${nw?'':srcH(r)}</span><span class="t">${nw?'':`<input type="checkbox" aria-label="Checked against the source: ${e(KN(r.kind))}" ${r.ck?'checked':''} ${dis()} onchange="GroveFestLib.tick(${a(S.id)},${a(r.key)},this.checked)">`}</span></div>${op?editHTML(S,r):''}</div>`}
  function headline(S){const id=S.id;const tile=(lab,val,stt,src,go,edit)=>`<div class="fl-hl ${stt==='ref'||stt==='np'?stt:''}${edit?' op':''}"><span class="fl-hk">${lab}</span>${edit?edit:`${go?`<button type="button" class="fl-hb" aria-label="${e(lab)}: ${ed()?'edit':'open'}" onclick="${go}">${val}</button>`:`<b>${val}</b>`}${chip(stt)}${src?`<a class="fl-a" href="${e(/^https?:/i.test(src)?src:'https://'+src)}" target="_blank" rel="noopener">${e(host(/^https?:/i.test(src)?src:'https://'+src))}</a>`:stt==='np'?`<em>${nextCall()}</em>`:''}`}</div>`;
    const g=k=>S.gaps.find(x=>x.kind===k);const T2=[];const gr=k=>`GroveFestLib.toRule(${a(id)},'${k}')`,gf=k=>`GroveFestLib.fact(${a(id)},'${k}')`;const isO=k=>TOPEN[id]===k;const st=(k,s)=>S.fx[k].lv==='film'?'film':S.fx[k].lv?'yours':s;
    const on=(k,c)=>`GroveFestLib.setF(${a(id)},'${k}','${c}',this.value)`;const E=(k,h)=>isO(k)?`${h}${versions(S,'f:'+k)}${apply1(S,'f:'+k)}<button type="button" class="fl-lk" onclick="${gf(k)}">Close</button>`:'';
    const srcB=(k,v)=>lb('Source',box(FN[k]+' source',v,on(k,'src')));
    const dt=S.dates||{};T2.push(tile('Festival Dates',dt.start?`${mdS(dt.start)}–${mdS(dt.end||dt.start)}, ${(dt.start||'').slice(0,4)}`:'—',st('dates',dt.start?(rolled()||(dt.end||dt.start)<today()?'ref':'read'):'np'),dt.src,gf('dates'),E('dates',`<div class="fl-fs">${lb('Starts',box('Festival starts',dt.start,on('dates','start'),{type:'date'}),'flex:1 1 118px')}${lb('Ends',box('Festival ends',dt.end,on('dates','end'),{type:'date'}),'flex:1 1 118px')}</div>${srcB('dates',dt.src)}`)));
    const dl=deadlines(S,'');const nx=dl.find(x=>x.d>=today())||dl[dl.length-1];const dr=nx&&S.rows.find(r=>r.key===nx.row);const rs=(r,s)=>r?kChip(r):s;
    T2.push(tile('Next Deadline',nx?`${md(nx.d)}${nx.label?` (${e(nx.label.toLowerCase())})`:''}`:'—',nx?(dr&&dr.lv?kChip(dr):nx.d<today()?'ref':rs(dr,'read')):'np',dr&&dr.src,gr('deadline')));
    const fg=g('fee'),fr=[].concat(...tiers(S,'fee','')).find(r=>r.lv);const fee=fr&&(fr.f&&fr.f.amt||fieldsOf(fr,S).amt)?[fr.f&&fr.f.amt||fieldsOf(fr,S).amt]:dl.filter(x=>x.fee).map(x=>x.fee);T2.push(tile('Entry Fee',fee.length?e(fee.join(' · ')):'—',fee.length?rs(fr||dr,'read'):fg?gapState(fg):'np',fee.length&&(fr||dr)?(fr||dr).src:'',gr(fr||!fee.length&&!dl.length?'fee':'deadline')));
    for(const [k,l] of [['runtime','Runtime Cap'],['premiere','Premiere Eligibility'],['online','Online Availability']]){const r=rowsOf(S,k,'')[0];T2.push(tile(l,r?e(r.value):'—',r?kChip(r):'np',r&&r.src,gr(k)))}
    const o=S.oscar;T2.push(tile('Oscar Status',o?(o.qualifies?`Qualifies · ${e(o.awards||'')} (${e(o.list||'')} list)`:'Not on the Academy’s List'):'—',st('oscar',o?(S.ov.ck['oscar']?'ok':'read'):'np'),o&&o.src,gf('oscar'),E('oscar',`${lb('Status',pickB('Oscar status',o&&o.qualifies?'1':'0',[['1','Qualifies'],['0','Not on the List']],on('oscar','qualifies')))}${lb('Qualifying Prizes',box('Qualifying prizes',o&&o.awards,on('oscar','awards')))}${lb('Academy List',box('Academy list',o&&o.list,on('oscar','list')))}${srcB('oscar',o&&o.src)}`)));
    // BAFTA is its own mark; FilmFreeway popularity is its own fact and never feeds renown
    const b=S.bafta;if(b)T2.push(tile('BAFTA Status',b.qualifies?`On the ${e(b.list)} Qualifying List`:b.qualifies===false?`Not on the ${e(b.list)} List`:'Not Confirmed',st('bafta','read'),b.src,gf('bafta'),E('bafta',`${lb('Status',pickB('BAFTA status',b.qualifies?'1':b.qualifies===false?'0':'',[['1','Qualifies'],['0','Not on the List'],['','Not Confirmed']],on('bafta','qualifies')))}${lb('BAFTA List',box('BAFTA list',b.list,on('bafta','list')))}${srcB('bafta',b.src)}`)));
    const rt=S.rate;T2.push(tile('Acceptance Rate',rt?e(say('rate',rt)):'—',st('rate',rt?'read':'np'),rt&&rt.src,gf('rate'),E('rate',`<div class="fl-fs">${lb('Rate',box('Acceptance rate',rt&&rt.t,on('rate','t'),{im:'decimal'}),'flex:1 1 70px')}${lb('Kind',pickB('Rate kind',rt&&rt.k||'General',[['General','General'],['Student','Student']],on('rate','k')),'flex:1 1 98px')}${lb('Year',box('Rate year',rt&&rt.y,on('rate','y'),{im:'numeric'}),'flex:1 1 60px')}</div>${srcB('rate',rt&&rt.src)}`)));
    const pp=S.popularity;if(pp)T2.push(tile('FilmFreeway Popularity',`${e(pp.ff)} of its Oscar-qualifying festivals`,'read',pp.src));
    return `<div class="fl-hls${T2.length>8?' n9':''}">${T2.join('')}</div>`}
  function detHTML(S){const id=S.id;const on=k=>`GroveFestLib.setF(${a(id)},'${k}','',this.value)`;const K=['name','city','country','category','status','site'];const one=(k,h,st)=>lb(FN[k]+(S.fx[k].lv&&!S.mine?' '+chip(S.fx[k].lv==='film'?'film':'yours'):''),h,st);
    return `<div class="fl-pad">${ctx().h&&every()&&ed()?applies('GroveFestLib.scopeD',SC[id+'|det']||(K.some(k=>S.fx[k].lv==='film')?'film':'acct'),a(id)):''}<div class="fl-fs">${one('name',box('Festival name',S.name,on('name')),'flex:2 1 220px')}${one('city',box('Festival city',S.city,on('city')),'flex:1 1 140px')}${one('country',box('Festival country',S.country,on('country')),'flex:1 1 110px')}${one('category',pickB('Festival category',S.category,CATS,on('category')),'flex:1 1 140px')}${one('status',pickB('Festival status',S.status,Object.entries(STN),on('status')),'flex:1 1 140px')}${one('site',box('Festival site',S.site,on('site')),'flex:1 1 200px')}</div>${K.map(k=>S.fx[k].lv?versions(S,'f:'+k,FN[k]):'').join('')}${!S.bafta&&ed()?`<div><button type="button" class="fl-lk" onclick="GroveFestLib.bafta(${a(id)})">+ BAFTA Status</button></div>`:''}</div>`}
  function secHTML(S){const id=S.id;const on=(c,i)=>`GroveFestLib.setF(${a(id)},'sections','${c}',this.value,${i})`;return `<div class="fl-pad">${S.sections.length||ed()?apply1(S,'f:sections'):''}${S.sections.map((x,i)=>`<div class="fl-sc">${box('Section '+(i+1),x.name,on('name',i))}${box('Section '+(i+1)+' notes',x.notes,on('notes',i))}${ed()?`<button type="button" class="fl-x" aria-label="Remove section ${i+1}" onclick="GroveFestLib.secDel(${a(id)},${i},this)">×</button>`:''}</div>`).join('')}${ed()?`<div><button type="button" class="fl-lk" onclick="GroveFestLib.setF(${a(id)},'sections','+','')">+ Section</button></div>`:''}${S.fx.sections.lv?versions(S,'f:sections'):''}</div>`}
  // Why Go and History are private to each person's account (Dec 25). Ones typed in a film before that stay in the film, for its team
  const WHYK=[['prestige','Prestige'],['buyers','Buyers Attending'],['press','Press Attending'],['prizes','Prizes and Type'],['perks','Perks'],['sel','Selection Numbers (from the Festival)'],['pre','Prescreened By'],['alum','Alumni'],['fitn','Fit Notes']];
  function whyHTML(S){const fid=S.id,W=(ACC.fl[fid]||{}).why||{},V=S.ov.film.why||{},old=ctx().h?WHYK.filter(([k])=>V[k]&&V[k]!==W[k]):[];const wf=(k,l,v,fn,al)=>`<label class="fl-f"><span>${l}</span><input class="fl-in" aria-label="${e(al||l)}" value="${e(v||'')}" ${dis()} onchange="GroveFestLib.${fn}(${a(fid)},'${k}',this.value)"></label>`;
    return `<div class="fl-g3 fl-pad">${WHYK.map(([k,l])=>wf(k,l,W[k],'why')).join('')}</div>${old.length?`<div class="fl-pad"><b class="fl-sub">This Film</b><div class="fl-g3">${old.map(([k,l])=>wf(k,l,V[k],'whyF',l+', this film')).join('')}</div></div>`:''}${S.payToPlay?`<div class="fl-pad"><span class="fl-s np">Pay to Play</span></div>`:''}`}
  const histFilm=S=>{const H=(ACC.fl[S.id]||{}).hist||[];return ctx().h?(S.ov.film.hist||[]).filter(x=>!H.some(y=>y.id===x.id&&y.t===x.t&&y.d===x.d)):[]};
  function histHTML(S){const fid=S.id,H=(ACC.fl[fid]||{}).hist||[],V=histFilm(S);const ln=(x,s)=>`<div class="fl-hi"><input type="date" class="fl-in" aria-label="When" value="${e(x.d)}" ${dis()} onchange="GroveFestLib.hist(${a(fid)},${a(x.id)},'d',this.value,${s})"><input class="fl-in" aria-label="What happened" value="${e(x.t)}" ${dis()} onchange="GroveFestLib.hist(${a(fid)},${a(x.id)},'t',this.value,${s})">${ed()?`<button type="button" class="fl-x" aria-label="Remove" onclick="GroveFestLib.histDel(${a(fid)},${a(x.id)},this,${s})">×</button>`:''}</div>`;
    return `<div class="fl-pad">${H.map(x=>ln(x,0)).join('')}<input class="fl-in" aria-label="Add to your history" placeholder="Submitted, selected, attended, met…" ${dis()} onkeydown="if(event.key==='Enter'&&this.value.trim())GroveFestLib.histAdd(${a(fid)},this.value)">${V.length?`<b class="fl-sub">This Film</b>${V.map(x=>ln(x,1)).join('')}`:''}</div>`}
  function sheetHTML(fid){const S=sheet(fid);if(!S||S.removed&&!ctx().h){cur=null;return listHTML()}const same=(S.sameCity||[]).map(nameOf).filter(Boolean).map(short);
    const R=S.rows.slice();const n=[`${R.length}`,`${R.filter(r=>r.ck).length} checked`];if(R.some(r=>r.lv==='acct'))n.push(`${R.filter(r=>r.lv==='acct').length} edited`);if(R.some(r=>r.lv==='film'))n.push(`${R.filter(r=>r.lv==='film').length} this film`);
    const mineF=S.mine&&ctx().h&&ctx().film.own[fid]&&!ctx().acct.fo[fid];
    let h=`<div class="fl"><button type="button" class="fl-back" onclick="GroveFestLib.open(null)">‹ Festivals</button>
      <div class="fl-top"><h1>${e(S.name)}</h1><div class="fl-sp">${ed()&&(!ctx().h||mineF)?`<button type="button" class="fl-btn" onclick="GroveFestLib.delFest(${a(fid)},this)">Remove Festival</button>`:''}${S.site?`<a class="fl-btn" href="${e(/^https?:/i.test(S.site)?S.site:'https://'+S.site)}" target="_blank" rel="noopener">Re-Read Source</a>`:''}</div></div>
      <div class="fl-meta"><b>${e(catName(S.category))}</b><span>${e(S.city||'')}${same.length?` · same city as ${e(same.slice(0,4).join(', '))}`:''}</span><span class="fl-or">${[S.mine?(mineF?'Added in This Film':'Added'):`${cycle()} Cycle`,!S.mine&&S.nEd?`${S.nEd} Edited`:'',!S.mine&&S.nFilm?`${S.nFilm} This Film`:''].filter(Boolean).join(' · ')}</span></div>
      ${S.removed?`<div class="fl-warn">Removed from Rules &amp; Requirements</div>`:''}
      ${S.status!=='active'?`<div class="fl-warn">${S.status==='dormant'?'Dormant':'No Shorts'} · ${e(sheetLine(S))}. Kept out of suggestions and + Target.</div>`:''}
      ${S.upd||DONE[fid]?updHTML(S):S.ign?`<div class="fl-warn">An update from The Grove is waiting. <button type="button" class="fl-lk" onclick="GroveFestLib.unpark(${a(fid)})">Show It</button></div>`:''}
      ${headline(S)}`;
    const gapH=g=>`<div class="fl-rw"><div class="fl-rr gp"><button type="button" class="fl-rb k" onclick="GroveFestLib.newRule(${a(fid)},${a(g.kind)})">${e(KN(g.kind))}</button><span class="w">—</span><span class="s">${chip(gapState(g))}</span><span class="u"><em>${nextCall()}</em></span><span class="t"></span></div></div>`;
    h+=fold('r','Rules',n.join(' · '),`<div class="fl-rr h"><span>Kind</span><span class="w">Rule</span><span class="s">State</span><span class="u">Source</span><span class="t" aria-label="Checked">✓</span></div>${R.map(r=>rowH(S,r)).join('')}${S.gaps.filter(g=>g.kind!=='fee').map(gapH).join('')}${DRAFT[fid]?rowH(S,DRAFT[fid]):''}${ed()&&!DRAFT[fid]?`<div class="fl-rw fl-nr"><button type="button" class="fl-lk" onclick="GroveFestLib.newRule(${a(fid)})">+ Rule</button></div>`:''}`,true);
    if(S.gone.length)h+=fold('x','Removed Rules',S.gone.length,S.gone.map(r=>`<div class="fl-gn"><span><b>${e(KN(r.kind))}</b> ${e(r.value)}</span>${r.lv==='film'?chip('film'):''}${ed()?`<button type="button" class="fl-btn" aria-label="Restore ${e(KN(r.kind))}: ${e(r.value)}" onclick="GroveFestLib.backRule(${a(fid)},${a(r.key)})">Restore Rule</button>`:''}</div>`).join(''),false);
    if(S.unconf.length)h+=fold('u','Unconfirmed',S.unconf.length,`<div class="fl-pad">${S.unconf.map(n=>`<div class="fl-un">${e(n)}</div>`).join('')}<div class="fl-d">Not checked on the festival’s site</div></div>`,false);
    h+=fold('s','Sections',(S.sections.length||'—')+(S.fx.sections.lv&&!S.mine?' '+chip(S.fx.sections.lv==='film'?'film':'yours'):''),secHTML(S),false);
    h+=fold('d','Festival Details','Name, City, Country, Category, Site, Status',detHTML(S),false);
    h+=fold('w','Why Go','Private',whyHTML(S),false);
    const C=industry().filter(p=>(p.fests||[]).some(x=>named(x).includes(fid))||low(p.org||'').includes(low(short(S.name))));
    h+=fold('c','Your Contacts',C.length||'—',`<div class="fl-pad">${C.map(p=>`<div class="fl-ct"><b>${e(p.name)}</b><span>${e([p.ik,p.org].filter(Boolean).join(' · '))}</span>${p.champ?'<span class="fl-s ok">Champion</span>':''}${(p.waiv||[]).filter(w=>!w.f||named(w.f).includes(fid)).map(w=>`<span class="fl-d">Waiver ${e(w.code||'')}</span>`).join('')}</div>`).join('')||'<div class="fl-d">No contacts yet.</div>'}</div>`,false);
    h+=fold('h','History','Private',histHTML(S),false);
    return h+'</div>'}
  function updHTML(S){const D=DONE[S.id]||{},L=(S.upd||[]).map(u=>({u})).concat(Object.values(D).filter(d=>!(S.upd||[]).some(u=>u.key===d.u.key)));if(!L.length)return '';const s=shipped(S.id)||{};const at=s.researched===true?(DATA.built||''):(s.researched||DATA.built||'');
    const b=(u,use,on)=>`<button type="button" class="${on?'on':''}" aria-pressed="${!!on}" aria-label="${use?'Use new':'Keep mine'}: ${e(u.lab)}" onclick="GroveFestLib.decide(${a(S.id)},${a(u.key)},${use})">${use?'Use New':'Keep Mine'}</button>`;
    return `<div class="fl-upd"><div class="fl-uh"><b>${e(short(S.name))} · Update from The Grove</b><span>Read on ${e(host(S.site||''))}${at?`, ${e(md(at))}`:''}</span></div>
      <div class="fl-ur h"><span>Kind</span><span>${ctx().h?'This Film':'Yours'}</span><span>The Grove Now Has</span><span></span></div>${L.map(({u,use})=>`<div class="fl-ur"><span class="fl-k">${e(u.lab)}${u.sec?`<span class="fl-d">${e(u.sec)}</span>`:''}</span><span>${e(u.mine)}</span><span class="fl-nw">${e(u.now)}</span><span class="fl-seg" role="group">${b(u,false,use===false)}${b(u,true,use===true)}</span></div>`).join('')}
      <div class="fl-row">${S.upd?`<button type="button" class="fl-btn o" onclick="GroveFestLib.decideAll(${a(S.id)},true)">Use All New</button><button type="button" class="fl-btn" onclick="GroveFestLib.decideAll(${a(S.id)},false)">Keep All Mine</button><button type="button" class="fl-btn" onclick="GroveFestLib.later(${a(S.id)})">Decide Later</button>`:''}${S.site?`<a class="fl-btn" href="${e(S.site)}" target="_blank" rel="noopener">Review Source</a>`:''}</div></div>`}
  // ---------- Awards page: the Academy's short-film rules as a sheet she verifies
  function awardsHTML(){const A=(DATA&&DATA.academy)||{};const o={ck:Object.assign({},(ctx().acct.fl['_academy']||{}).ck,(ctx().film.ov['_academy']||{}).ck)};const R=String(A.rules||'').split(/(?<=[.;])\s+(?=[A-Z])/).map(T).filter(Boolean);
    const qual=all().filter(S=>S.oscar&&S.oscar.qualifies);
    return `<div class="fl"><div class="fl-top"><h1>Awards</h1></div><div class="fl-meta"><b>Academy Awards · short films</b><span>${e(A.list||'')}</span><span>Wins ${e(A.window||'')}</span><span class="fl-or">Updated ${e(md(A.updated))}</span></div>
      ${A.note?`<div class="fl-warn">${e(A.note)}</div>`:''}
      <table class="fl-t"><thead><tr><th>Rule</th><th>State</th><th>Source</th><th aria-label="Checked">✓</th></tr></thead><tbody>${R.map((t,i)=>{const k='ar'+hash(t);const ok=!!(o.ck||{})[k];return `<tr class="fl-r"><td>${e(t)}</td><td>${chip(ok?'ok':'read')}</td><td><a class="fl-a" href="${e(A.src)}" target="_blank" rel="noopener">${e(host(A.src))}</a><div class="fl-d">Read ${e(md(A.read))}</div></td><td class="fl-tk"><input type="checkbox" aria-label="Checked against the source" ${ok?'checked':''} ${dis()} onchange="GroveFestLib.tick('_academy',${a(k)},this.checked)"></td></tr>`}).join('')}</tbody></table>
      <details class="fl-g"><summary><span class="car">›</span><b>Qualifying festivals on the list</b><span class="cnt">${qual.length}</span></summary><table class="fl-t"><tbody>${qual.map(S=>`<tr class="fl-r" onclick="GroveFestLib.open(${a(S.id)});GroveFestLib.seg&&GroveFestLib.seg('Festivals')"><td><b>${e(S.name)}</b></td><td>${e(S.oscar.awards||'')}</td><td>${S.oscar.recheck?`<span class="fl-s ref">Re-check on the ${e(S.oscar.recheck)}</span>`:''}</td></tr>`).join('')}</tbody></table></details></div>`}

  // ---------- page plumbing (Home calls render(el, seg))
  let EL=null,SEG='Festivals';
  // the account page: my own sheets, edited for every film
  let UI='acct';
  const leave=()=>{for(const k in OPEN)delete OPEN[k];for(const k in TOPEN)delete TOPEN[k];for(const k in DRAFT)delete DRAFT[k];for(const k in DONE)delete DONE[k];for(const k in PRE)delete PRE[k];for(const k in SC)delete SC[k]};
  const fresh=()=>{cur=null;flt='';addOpen=false;leave()};
  async function render(el,seg){if(UI!=='acct'){UI='acct';fresh()}EL=el||EL;SEG=seg||SEG;if(!EL)return;addCss();if(!ready()){EL.innerHTML='<div class="fl"><div class="fl-empty">Loading festivals…</div></div>';await load();if(!EL.isConnected)return;heal()}
    const run=fn=>{const F0=FORCE;FORCE=false;try{return fn()}finally{FORCE=F0}};const draw=()=>{EL.innerHTML=run(()=>SEG==='Awards'?awardsHTML():cur?sheetHTML(cur):listHTML())};
    if(window.GroveKeep&&GroveKeep.around)GroveKeep.around(draw);else draw()}
  // inside a production (Festival Plan › Festivals): the film's own sheets; Festival Plan draws this into its page
  let FSEG='Festivals';
  function filmHTML(seg){if(UI!=='film'){UI='film';fresh()}if(seg)FSEG=seg;addCss();if(!ready())return '<div class="fl"><div class="fl-empty">Loading festivals…</div></div>';
    return FSEG==='Awards'?awardsHTML():cur?sheetHTML(cur):listHTML()}
  // the account's edits made before a film last opened, or while this device was closing, reach every film I created
  let healed=false;function heal(){if(healed||!ready()||!col())return;healed=true;spread();const h=window.GroveBoard&&GroveBoard.handle&&GroveBoard.handle();if(h)syncOpen(h)}
  // what only producers and the director may change: shown, but not editable, for everyone else
  const EDFN=/GroveFestLib\.(addOpen|addFest|newRule|delRule|backRule|backFest|delFest|scope|restoreO|useEvery|decide|later|unpark|bafta|histDel|histAdd)/;
  function lockRO(root){if(!root||ed())return;root.querySelectorAll('.fl input:not(.fl-q):not([type=checkbox][onchange*="allSw"]),.fl select,.fl textarea').forEach(x=>{x.disabled=true});
    root.querySelectorAll('.fl button[onclick]').forEach(b=>{if(EDFN.test(b.getAttribute('onclick')||'')){if(b.classList.contains('fl-rb'))b.removeAttribute('onclick');else b.remove()}})}
  const rr=()=>setTimeout(()=>{if(UI==='film'){if(window.GroveFest&&GroveFest.redraw)GroveFest.redraw()}else render()},0);
  const atTop=()=>setTimeout(()=>{const H=document.getElementById('gHome');if(UI==='acct'){if(H)H.scrollTop=0}else{const m=document.getElementById('main');if(m)m.scrollTop=0;window.scrollTo(0,0)}},1);
  let sure=null;const conf=b=>{const k=b&&b.getAttribute('onclick');if(sure&&sure===k){sure=null;return true}sure=k;if(b){b.textContent='Sure?';b.classList.add('sure')}setTimeout(()=>{if(sure===k){sure=null;if(b&&b.isConnected)rr()}},4000);return false};

  const css=`
  .fl{font:13.5px Lato,sans-serif;color:#111;display:flex;flex-direction:column;gap:14px;min-width:0}
  .fl-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.fl-top h1{font:600 34px/1.1 "EB Garamond",serif;margin:0}.fl-sp{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .fl-in{font:inherit;font-size:13px;border:1.5px solid #ddd6c9;padding:5px 7px;background:#fff;color:#111;border-radius:0;min-width:0;box-sizing:border-box;width:100%}.fl-in:focus{outline:0;border-color:#bd5103}.fl-q{width:300px}
  .fl-btn{display:inline-flex;align-items:center;border:1.5px solid #111;background:#fff;color:#111;font:900 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;text-decoration:none;white-space:nowrap}.fl-btn.o{background:#bd5103;border-color:#bd5103;color:#fff}.fl-btn:hover{filter:brightness(.95)}
  .fl-lk{border:0;background:none;font:900 12.5px Lato,sans-serif;color:#bd5103;cursor:pointer;padding:2px 0}.fl-x{border:0;background:none;font:900 16px Lato,sans-serif;color:#111;cursor:pointer;padding:0 4px}.fl-x.sure,.fl-btn.sure{color:#b00012}
  .fl-cards{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}.fl-card{display:flex;flex-direction:column;gap:3px;text-align:left;border:1.5px solid #111;background:#fff;padding:10px 12px;cursor:pointer;font:inherit;color:#111}
  .fl-card span{font-weight:900;font-size:12.5px}.fl-card b{font:600 22px "EB Garamond",serif}.fl-card em{font-style:normal;font-size:12px}.fl-card.on{box-shadow:5px 5px 0 #bd5103;border-color:#bd5103}
  .fl-sw{display:flex;gap:16px;align-items:center}.fl-sw label{display:inline-flex;gap:6px;align-items:center;font-weight:900;font-size:12.5px;cursor:pointer}.fl-sw input,.fl-tk input{accent-color:#bd5103;width:16px;height:16px;margin:0}
  .fl-t{width:100%;border-collapse:collapse;background:#fff}.fl .fl-t th,#gHome .fl .fl-t th{background:#fff;color:#111;position:static;box-shadow:none;z-index:auto;font:900 10.5px Lato,sans-serif;letter-spacing:.07em;padding:8px 10px;white-space:normal}#gHome .fl .fl-t td{padding:9px 10px;font-size:13px}.fp-lib .fl .fl-t th{background:#fff;color:#111;position:static;box-shadow:none;z-index:auto;font:900 10.5px Lato,sans-serif;letter-spacing:.07em;padding:8px 10px;white-space:normal;text-align:left}.fp-lib .fl .fl-t td{padding:9px 10px;font-size:13px;white-space:normal;vertical-align:top;overflow-wrap:anywhere;max-width:none}.fp-lib .fl .fl-t td.fl-tk{width:34px;text-align:center}#gHome .fl-t{font-size:13px}.fl-t th{font:900 10.5px Lato,sans-serif;text-transform:capitalize;text-align:left;padding:8px 10px;border-bottom:1.5px solid #111}.fl-t td{padding:9px 10px;border-top:1px solid #ece4d6;vertical-align:top;overflow-wrap:anywhere;min-width:0}
  .fl-r{cursor:default}.fl-lib .fl-r{cursor:pointer}.fl-lib .fl-r:hover{background:#fbf6ef}.fl-r.it td{font-style:italic}.fl-r.gp td{font-style:italic}.fl-r.yo{background:#fffaf2}
  .fl-tg{margin-left:8px;font:900 10px Lato,sans-serif;text-transform:capitalize;color:#bd5103}
  .fl-s{display:inline-block;font:900 10.5px Lato,sans-serif;text-transform:capitalize;padding:2px 7px;white-space:nowrap;border:1.5px solid transparent;margin-right:4px}
  .fl-s.ok{background:#12501a;color:#fff}.fl-s.rd{background:#fde7c8;color:#111;border-color:#111}.fl-s.ref{border:1.5px dashed #bd5103;color:#8a3a00;background:#fff}.fl-s.np{border:1.5px dashed #111;background:#fff}.fl-s.un{background:#eee;color:#111}.fl-s.yo{background:#111;color:#fff}.fl-s.fm{background:#bd5103;color:#fff}.fl-s.up{background:#bd5103;color:#fff}
  .fl-fit{display:inline-block;font:900 11px Lato,sans-serif;padding:2px 8px;border:1.5px solid #111}.fl-fit.s{background:#d3ecd2;border-color:#12501a;color:#12501a}.fl-fit.p{background:#fff1bf}.fl-fit.t{background:#fff;border-style:dashed}.fl-fit.n{background:#f8d9dc;border-color:#b00012;color:#8a0010}.fl-fit.w{background:#fff;border-style:dashed;min-width:20px;text-align:center}
  .fl-rr{display:grid;grid-template-columns:150px minmax(0,1fr) 130px 230px 34px;gap:0 14px;padding:10px 12px;align-items:start}.fl-rw{border-top:1px solid #ece4d6}.fl-rr.h{font:900 10.5px Lato,sans-serif;border-bottom:1.5px solid #111}.fl-rr.h+.fl-rw{border-top:0}.fl-rr .t{text-align:center}.fl-rr .t input{accent-color:#bd5103;width:16px;height:16px;margin:0}.fl-rr>*{min-width:0;overflow-wrap:anywhere}.fl-rr .w{overflow-wrap:break-word}.fl-rr.gp,.fl-rr em{font-style:italic}.fl-nr{padding:10px 12px}
  .fl-rb{border:0;background:none;text-align:left;padding:0;font:13.5px/1.4 Lato,sans-serif;color:#111;cursor:pointer;white-space:normal}.fl-rb.k{font-weight:900}.fl-rb .fl-d{display:block;font-weight:400}.fl-rb:hover,.fl-hb:hover,.fl-nb:hover{color:#bd5103}.fl-nb{border:0;background:none;padding:0;font:900 13px Lato,sans-serif;color:#111;text-align:left;cursor:pointer}
  .fl button:focus-visible,.fl a:focus-visible,.fl summary:focus-visible{outline:3px solid #bd5103;outline-offset:2px}
  .fl-rw.op{border:1.5px solid #bd5103;background:#fffaf2;padding-bottom:12px}.fl-en{padding:4px 12px 0;display:flex;flex-direction:column;gap:12px}.fl-fs{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}.fl-fs>.fl-f{box-sizing:border-box}.fl-dl .fl-x{height:32px}
  .fl-v{display:grid;grid-template-columns:minmax(90px,max-content) minmax(0,1fr) auto;gap:10px;align-items:center;border-top:1px solid #ece4d6;padding-top:9px}.fl-v b{font:900 13px Lato,sans-serif!important}.fl-hl .fl-v,.fp-fx .fl-v{grid-template-columns:minmax(0,1fr) auto}.fl-hl .fl-v b,.fp-fx .fl-v b{grid-column:1/-1}.fl-lk.bad{color:#b00012}.fl-lk.bad.sure{color:#b00012}
  .fl-ap{display:flex;flex-direction:column;gap:5px;align-items:flex-start}.fl-ap>span{font:900 10.5px Lato,sans-serif}.fl-seg{display:inline-flex;border:1.5px solid #111;background:#fff;justify-self:end;align-self:start}.fl-ap .fl-seg{justify-self:start}.fl-seg button{border:0;background:#fff;color:#111;font:900 12.5px Lato,sans-serif;padding:7px 13px;cursor:pointer;white-space:nowrap}.fl-seg button+button{border-left:1.5px solid #111}.fl-seg button.on{background:#111;color:#fff}
  .fl .fl-hb,#gHome .fl .fl-hb{border:0;background:none;padding:0;text-align:left;cursor:pointer;color:#111;font:600 17px/1.2 "EB Garamond",serif;overflow-wrap:break-word;max-width:100%}.fl-hl.op{border:1.5px solid #bd5103;background:#fffaf2;align-items:stretch;gap:8px}
  .fl-hl.op>.fl-lk{align-self:flex-start}.fl .fl-en .fl-in,.fl .fl-hl .fl-in,.fl .fl-pad .fl-in{height:34px}.fl-f>span{text-transform:none!important}
  .fl-gn{display:flex;gap:12px;align-items:center;justify-content:space-between;border-top:1px solid #ece4d6;padding:9px 16px}.fl-gn>span:first-child{flex:1;min-width:0}.fl-sc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.4fr) 30px;gap:8px;align-items:center}.fl-sub{font-weight:900;font-size:13px}
  .fl-ur{display:grid;grid-template-columns:150px minmax(0,1fr) minmax(0,1fr) 166px;gap:14px;align-items:center;border-top:1px solid #ece4d6;padding:9px 6px}.fl-ur.h span:nth-child(3){padding-left:6px}.fl-ur.h{font:900 10.5px Lato,sans-serif;border-top:0;border-bottom:1.5px solid #111}.fl-ur .fl-nw{padding:3px 6px}.fl-ur .fl-k .fl-d{display:block;font-weight:400}
  .fl-foot{font-size:12.5px;font-weight:700}.fl-empty{padding:16px 4px;font-weight:700}.fl-d{font-size:12px;margin-top:2px}.fl-k{font-weight:900}.fl-a{color:#bd5103;font-weight:900;text-decoration:none;overflow-wrap:anywhere}
  .fl-back{align-self:flex-start;border:0;background:none;color:#bd5103;font:900 13px Lato,sans-serif;cursor:pointer;padding:0}
  .fl-meta{display:flex;gap:14px;flex-wrap:wrap;align-items:baseline;font-size:13px}.fl-meta b{font-weight:900}.fl-or{color:#bd5103;font-weight:900}
  .fl-warn{border-left:6px solid #bd5103;background:#fff;padding:8px 12px;font-weight:700}
  .fl-hls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}@media (min-width:901px){.fl-hls.n9{grid-template-columns:repeat(3,minmax(0,1fr))}}.fl-hl{border:1.5px solid #111;background:#fff;padding:9px 11px;display:flex;flex-direction:column;gap:5px;align-items:flex-start;min-width:0}
  .fl-hl.ref,.fl-hl.np{border-style:dashed}.fl-hl.ref{border-color:#bd5103}.fl-hk{font:900 10.5px Lato,sans-serif;text-transform:capitalize}.fl-hl b{font:600 17px/1.2 "EB Garamond",serif}.fl-hl em{font:italic 700 12px "EB Garamond",serif;font-style:normal;font-weight:700}
  .fl-g{background:#fff;border:1px solid #ddd6c9}.fl-g>summary{display:flex;gap:10px;align-items:baseline;padding:11px 16px;cursor:pointer;list-style:none}.fl-g>summary::-webkit-details-marker{display:none}.fl-g>summary b{font-weight:900;font-size:14px}.fl-g>summary .cnt{font-size:12px;font-weight:700}
  .fl-g .car{display:inline-block;transition:transform .15s;font-weight:900}.fl-g[open]>summary .car{transform:rotate(90deg)}.fl-pad{padding:4px 16px 14px;display:flex;flex-direction:column;gap:8px}
  .fl-f{display:flex;flex-direction:column;gap:4px;min-width:0}.fl-f>span{font:900 10.5px Lato,sans-serif;text-transform:capitalize}
  .fl-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.fl-g4{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:10px}.fl-row{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap;padding:10px 0 0}
  .fl-add{border:1.5px solid #111;background:#fff;padding:12px 14px}.fl-upd{border:1.5px solid #bd5103;background:#fff;padding:12px 14px}.fl-uh{display:flex;flex-direction:column;gap:2px;margin-bottom:8px}.fl-uh b{font:600 20px "EB Garamond",serif}.fl-uh span{font-size:12.5px}.fl-nw{background:#fff7eb;font-weight:900}
  .fl-un{border-left:4px solid #999;padding:2px 10px}.fl-ct{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.fl-hi{display:grid;grid-template-columns:150px minmax(0,1fr) 30px;gap:8px}
  .fl-tk{text-align:center;width:36px}.fl-g>.fl-t,.fl-upd .fl-t{table-layout:fixed}.fl-g>.fl-t th:nth-child(1){width:140px}.fl-g>.fl-t th:nth-child(3){width:130px}.fl-g>.fl-t th:nth-child(4){width:230px}.fl-g>.fl-t th:nth-child(5){width:44px}.fl-upd .fl-t th:nth-child(1){width:140px}.fl-upd .fl-t th:nth-child(4){width:90px}
  @media (max-width:900px){.fl-cards{grid-template-columns:repeat(2,minmax(0,1fr))}.fl-hls{grid-template-columns:repeat(2,minmax(0,1fr))}.fl-g3,.fl-g4{grid-template-columns:minmax(0,1fr)}.fl-q{width:100%}}
  @media (max-width:760px){.fl-fs>.fl-f:has([aria-label="Wording"]),.fl-fs>.fl-f:has([aria-label="Source"]){grid-column:1/-1;flex-basis:100%!important}.fl-rr{grid-template-columns:minmax(0,1fr) auto 24px;gap:6px 10px}.fl-rr.h{display:none}.fl-rr .w{grid-column:1/-1;order:3}.fl-rr .u{grid-column:1/-1;order:4}.fl-rr .t{order:2}.fl-rr .s{order:1}.fl-rr .k{order:0}.fl-ur{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.fl-ur.h{display:none}.fl-ur .fl-k,.fl-ur .fl-seg{grid-column:1/-1;justify-self:start}.fl-sc{grid-template-columns:minmax(0,1fr) 30px}.fl-sc input+input{grid-column:1/-1;order:3}.fl-v{grid-template-columns:minmax(0,1fr) auto}.fl-v b{grid-column:1/-1}
    .fl .fl-en .fl-in,.fl .fl-hl .fl-in,.fl .fl-pad .fl-in{font-size:16px;height:44px}.fl-seg button,.fl .fl-btn{min-height:44px}.fl .fl-x{min-width:32px;min-height:44px}.fl-en .fl-fs>.fl-f,.fl-pad .fl-fs>.fl-f{flex:1 1 130px!important;max-width:none!important}}
  @media (max-width:640px){.fl-g>.fl-t,.fl-upd .fl-t{table-layout:auto}.fl-top h1{font-size:28px}.fl-hls{grid-template-columns:minmax(0,1fr)}
    .fl-t,.fl-t tbody{display:block;width:100%}.fl-t thead{display:none}.fl-t tr{display:flex;flex-wrap:wrap;gap:2px 10px;padding:8px 4px;border-top:1px solid #ece4d6}.fl-t td{border:0!important;padding:2px 4px!important;flex:1 1 140px}.fl-t td:nth-child(2){flex:1 1 100%}.fl-t td.fl-tk{flex:0 0 auto}.fl-hi{grid-template-columns:minmax(0,1fr) 30px}.fl-hi input[type=date]{grid-column:1/-1}}`;
  function addCss(){if(document.getElementById('flCss'))return;const s=document.createElement('style');s.id='flCss';s.textContent=css;document.head.appendChild(s)}

  const by=(fn,fid,sec,...x)=>{const S=sheet(fid);return S?fn(S,secNow(fid,sec),...x):null};
  // run on the account's sheets (Home) or the open film's, whichever page is showing
  const at=fn=>{const F0=FORCE;if(UI==='acct')FORCE=false;try{return fn()}finally{FORCE=F0}};
  // Home's page can still be there behind an open film: only what's showing is used
  const seen=q=>[...document.querySelectorAll(q)].find(x=>x.offsetParent),inp1=id=>seen('[id="'+id+'"]');
  const act=fn=>(...x)=>{at(()=>fn(...x));rr()};
  window.GroveFestLib={
    load,ready,all,sheet,nameOf,named,short,catName,CATS,cycle,rolled,nextCall,KN,kChip,secNow,rev:()=>REV,syncOpen,heal,handover,
    deadlines:(f,s)=>by(deadlines,f,s)||[],notification:(f,s)=>by(notification,f,s),runtime:(f,s)=>by(runtime,f,s),premiere:(f,s)=>by(premiere,f,s),online:(f,s)=>by(online,f,s),completion:(f,s,f0)=>by(completion,f,s,f0),
    opens:(f,s)=>by(opens,f,s),feeFor:(f,s,rt,d,stu)=>by(feeFor,f,s,rt,d,stu)||'',regionOf:(f,s)=>by(regionOf,f,s),text:(f,kind,s)=>by((S,x)=>rowsOf(S,kind,x).map(r=>r.value).join(' '),f,s)||'',STUDENT_SEC,LOCAL_SEC,
    // the one rule of a kind that counts for a section (the rule sheet print)
    rule1:(f,kind,s)=>by((S,x)=>rowsOf(S,kind,x)[0]||null,f,s),
    // a festival changed a rule (Festival Path › Surprises): it's added ahead of the old one, for every film or this one
    changeRule(fid,k,w,sec,v){if(!ed()){toast2('Only producers and the director can change a rule');return false}w=every()&&w!=='film'?'acct':'film';if(k==='date'){panelSet(fid,sec,'nt',v,{w});const P=panelRows(fid,sec);if(P.dl&&P.dl.f)change(fid,w,o=>{const r=P.dl.z.own?(o.own||[]).find(x=>x.id===P.dl.id):(o.ed||{})[P.dl.z[w==='acct'?'aid':'fid']];if(r)r.chg='date'});return true}
      const R={world:['premiere','World premiere required',{lvl:'World',place:'',str:'req'}],online:['online','Not available online before the festival',{v:'no'}],prize:['qualifies for','Its prize no longer qualifies for the Oscars']}[k];if(!R)return false;
      change(fid,w,o=>{if(w==='film')settle(o,fid);o.own=(o.own||[]).filter(x=>x.chg!==k).concat([Object.assign({id:nid(),kind:R[0],section:'All',value:R[1],src:'',st:'site',on:today(),at:today(),chg:k},R[2]?{f:R[2]}:{},w==='film'?{v:2}:{})])});return true},
    fit:(f,s,F,c)=>fit(f,secNow(f,s),F,c),fitChip,FIT,chip,gapState,sheetState,mmss,host,industry,every,
    target(fid,prod,on){if(!fid||!prod||!ed()||!ctx().h)return;change(fid,'film',o=>{o.tg=o.tg||{};if(on)o.tg[prod]=1;else delete o.tg[prod]})},
    filmHTML,ed,using(h,fn){const F0=FORCE;FORCE=h||null;try{return fn()}finally{FORCE=F0}},lockRO,seg(x){if(UI==='film'){FSEG=x;cur=null;rr()}},fseg:()=>FSEG,
    render,css:()=>css,addCss,fold(k,v){shut[k]=!!v},
    q(v){q=v;GroveKeep.calm('',()=>rr())},flt(k){flt=flt===k?'':k;cur=null;rr()},allSw(v){SW[UI]=!!v;rr()},open(id){if(id!==cur)leave();cur=id;rr();atTop()},
    addOpen(){addOpen=!addOpen;addTo='acct';rr();if(addOpen)setTimeout(()=>{const x=inp1('flNewN');if(x)x.focus()},40)},addTo(w){addTo=w;const seg=seen('.fl-add .fl-seg');if(seg)[...seg.children].forEach((b,i)=>{const on=(i?'film':'acct')===w;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})},
    addFest(){at(()=>{if(!ed())return;const v=id=>T((inp1(id)||{}).value);const n=v('flNewN');if(!n){toast2('Type the festival’s name');return}
      const id='my-'+nid(),o={name:n,city:v('flNewC'),country:v('flNewK')||'USA',category:(inp1('flNewG')||{}).value||'regional',site:v('flNewS'),sections:[],status:'active'};
      if(every()&&(!ctx().h||addTo==='acct'))acctChange(id,()=>{ACC.fo[id]=Object.assign({kind:'fo'},o);return true});else{ctx().film.own[id]=Object.assign(o,{v:2});putOwn(id)}
      addOpen=false;leave();cur=id;atTop()});rr()},
    delFest(fid,b){if(!conf(b))return;at(()=>{if(!ed())return;if(!ctx().h)acctChange(fid,()=>{if(ACC.fo[fid]&&!shipped(fid))ACC.fo[fid].x=1;else acctOv(fid).x=1;return true});else if(ctx().film.own[fid]){ctx().film.own[fid].x=1;putOwn(fid)}});leave();cur=null;rr();atTop()},
    backFest:act(fid=>{if(!ed())return;if(!ctx().h)acctChange(fid,()=>{if(ACC.fo[fid]&&!shipped(fid))delete ACC.fo[fid].x;else delete acctOv(fid).x;return true});else if(ctx().film.own[fid]){delete ctx().film.own[fid].x;putOwn(fid)}else change(fid,'film',o=>{delete o.x})}),
    tick:act((fid,key,on)=>{if(!ed())return;let tk=key;if(fid!=='_academy'){const r=findRow(sheet(fid),key);if(!r)return;tk=r.tk}const t={at:today(),cy:cycle(),by:'tick'},C=ctx(),F=(C.film.ov[fid]||{}).ck||{};
      if(every()){if(C.h&&tk in F)change(fid,'film',o=>{delete o.ck[tk]});change(fid,'acct',o=>{o.ck=o.ck||{};if(on)o.ck[tk]=t;else delete o.ck[tk]})}
      else change(fid,'film',o=>{o.ck=o.ck||{};if(on)o.ck[tk]=t;else if((C.acct.fl[fid]||{}).ck&&C.acct.fl[fid].ck[tk])o.ck[tk]=0;else delete o.ck[tk]})}),
    // opening and closing: one rule and one fact at a time
    rule(fid,key){if(OPEN[fid]===key){OPEN[fid]=null;if(key==='new')delete DRAFT[fid]}else{if(DRAFT[fid])delete DRAFT[fid];OPEN[fid]=key}rr()},
    fact(fid,k){TOPEN[fid]=TOPEN[fid]===k?null:k;rr()},
    toRule(fid,kind){const r=at(()=>{const S=sheet(fid);return S&&rowsOf(S,kind,'')[0]});shut.r=true;if(r){if(DRAFT[fid])delete DRAFT[fid];OPEN[fid]=r.key}else if(at(ed)){GroveFestLib.newRule(fid,kind)}else return;rr();setTimeout(()=>{const x=seen('.fl-rw.op');if(x)x.scrollIntoView({block:'center'})},30)},
    newRule(fid,kind){DRAFT[fid]={key:'new',kind:kind||'other',section:'All',value:'',src:'',how:'ad',own:true,lv:'',z:{own:1}};OPEN[fid]='new';rr()},
    set:act((fid,key,k,v,i)=>setRule(fid,key,k,v,i)),setF:act((fid,k,c,v,i)=>{if(['name','city','country','category','status','site'].includes(k)&&SC[fid+'|det'])SC[fid+'|f:'+k]=SC[fid+'|det'];setFact(fid,k,c,v,i)}),
    scope:act((fid,key,w)=>setScope(fid,key,w)),scopeD:act((fid,w)=>{SC[fid+'|det']=w;const S=sheet(fid);['name','city','country','category','status','site'].forEach(k=>{if(S.fx[k].lv||PRE[fid+'|f:'+k]!==undefined)setScope(fid,'f:'+k,w)})}),
    secDel(fid,i,b){if(!conf(b))return;at(()=>setFact(fid,'sections','-','',i));rr()},bafta(fid){TOPEN[fid]='bafta';at(()=>setFact(fid,'bafta','list',String(cycle())));rr()},
    restoreO:act(restoreO),useEvery:act(useEvery),delRule(fid,key,b){if(key!=='new'&&!conf(b))return;at(()=>delRule(fid,key));rr()},backRule:act(backRule),
    panelScope,panelSet:act(panelSet),panelMove:act(panelMove),panelVers(fid,sec){const P=panelRows(fid,sec);return P.keys.map(k=>k==='typed'?'':versions(P.S,k,k==='f:dates'?'Festival Dates':KN(findRow(P.S,k).kind))).join('')},applies,
    decide:act((fid,key,use)=>decide(fid,key,use)),decideAll:act((fid,use)=>{(sheet(fid).upd||[]).map(u=>u.key).forEach(k=>decide(fid,k,use))}),later:act(fid=>{const s=sheet(fid).sig;change(fid,ctx().h?'film':'acct',o=>{o.ign=s})}),unpark:act(fid=>change(fid,ctx().h?'film':'acct',o=>{delete o.ign})),
    // notes and history are my own account's; the ones already in a film stay with the film
    why(fid,k,v){const o=acctOv(fid);o.why=Object.assign({},o.why,{[k]:T(v)});if(!T(v))delete o.why[k];saveAcct('fl_'+fid)},whyF(fid,k,v){if(!ed())return;change(fid,'film',o=>{o.why=Object.assign({},o.why,{[k]:T(v)})});rr()},
    histAdd(fid,t){const o=acctOv(fid);o.hist=(o.hist||[]).concat([{id:nid(),d:today(),t:T(t)}]);saveAcct('fl_'+fid);const x=document.activeElement;if(x&&x.getAttribute('aria-label')==='Add to your history'){x.value='';x.__dirty=false}rr()},
    hist(fid,id,k,v,film){const fn=o=>{o.hist=(o.hist||[]).map(x=>x.id===id?Object.assign({},x,{[k]:k==='d'?v:T(v)}):x)};if(film){if(ed())change(fid,'film',fn)}else{fn(acctOv(fid));saveAcct('fl_'+fid)}},
    histDel(fid,id,b,film){if(!conf(b))return;const fn=o=>{o.hist=(o.hist||[]).filter(x=>x.id!==id)};if(film){if(ed())change(fid,'film',fn)}else{fn(acctOv(fid));saveAcct('fl_'+fid)}rr()},
    _ship(d){DATA=d;bump()},_ov:()=>ctx().film.ov,_own:()=>ctx().film.own,_aov:()=>ACC.fl,_aown:()=>ACC.fo,_data:()=>DATA,_strip:strip,_slots:f=>slots(f,ctx()),_reset(){loaded=false;healed=false;if(UN){UN();UN=null}LAST=new Map();SRV.clear();BUSY.clear();ACC.fl={};ACC.fo={};bump()}};
})();
