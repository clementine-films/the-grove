/* The Grove · shared records.
   Every production is its own shared space: productions/{p} holds the title, stages, settings and the member list,
   and everything under it is checked against that list by the security rules (firestore-grove.rules).
     rec/{r}   shared records (scene, day, person, location, shot, tool settings…). ar = area, w = areas that may edit.
               Records are never hard-deleted by non-owners: removing one sets x:true.
     sens/{s}  sensitive parts (k = pay / contact / money), each locked on its own
     docs/{d}  documents with a status (draft / sent / signed / filed); docs/{d}/sent keeps what was sent
     act/{a}   who changed what, and when (feeds Review changes)
     com/{c}   comments and replies
   Reads stay lean: the device keeps a copy (Firestore's offline cache), and after opening only records changed since
   the newest one on the device are fetched. */
/* GroveCache: a costly read worked out once per moment. Every write to the shared records bumps gen; a memo holds its answer
   only while gen is unchanged and only until the current task ends, so a redraw asking 40 times works it out once. */
window.GroveCache=window.GroveCache||{gen:0,rev:0,// gen: anything may have changed · rev: the saved records did
  bump(){GroveCache.gen++;GroveCache.rev++},
  track(m){const S=m.set.bind(m),D=m.delete.bind(m),C=m.clear.bind(m);m.set=(k,v)=>{GroveCache.bump();return S(k,v)};m.delete=k=>{GroveCache.bump();return D(k)};m.clear=()=>{GroveCache.bump();return C()};return m},
  task(f){const C=new Map();let on=false;return function(...a){let k;try{k=JSON.stringify(a)}catch(x){return f.apply(this,a)}k+='|'+GroveCache.gen;
    if(!on){on=true;setTimeout(()=>{C.clear();on=false},0)}if(C.has(k))return C.get(k);const v=f.apply(this,a);C.set(k,v);return v}},
  // kept past the task it was asked in, until anything changes
  still(f){let v,g=-1;return ()=>{if(g!==GroveCache.gen){v=f();g=GroveCache.gen}return v}},
  // the same for a function with no arguments, asked for very often: no key to build. What it returns is shared: read it, never change it
  once(f){let v,g=-1,on=false;return ()=>{if(on&&g===GroveCache.gen)return v;v=f();g=GroveCache.gen;if(!on){on=true;setTimeout(()=>{on=false;v=undefined},0)}return v}}};

(function(){
  'use strict';
  const STAGES=[['dev','Development'],['pre','Pre-Production'],['phys','Physical Production'],['post','Post-Production'],['dist','Distribution']];
  // tools/areas. live = built; the rest show as "Coming" tiles. Order inside a stage = order on its page.
  const TOOLS=[
    {id:'sched',name:'Schedule',stages:['dev','pre','phys'],live:true},
    {id:'seq',name:'Shot List Sequencer',stages:['pre','phys'],live:true},
    // one tool in Development and Pre-Production (agreed Dec 11): Moodboard · Storyboard · Animatic · Key Frames · Print
    {id:'sb',name:'Storyboard',stages:['dev','pre'],live:true},
    {id:'budget',name:'Budget & Books',stages:['dev','pre','phys','post','dist'],live:true},
    // every date of the production; in the header row next to Budget & Books (agreed Dec 11)
    {id:'tl',name:'Production Timeline',stages:['dev','pre','phys','post','dist'],live:true,hdr:true},
    {id:'people',name:'People',stages:['pre','phys','post'],live:true},
    {id:'loc',name:'Locations',stages:['pre','phys'],live:true},
    {id:'clear',name:'Clearances & Releases',stages:['pre','phys','post'],live:true},
    {id:'rights',name:'Rights & Chain of Title',stages:['dev','post'],live:true},
    {id:'fin',name:'Financing Plan',stages:['dev'],live:true},
    {id:'call',name:'Call Sheets',stages:['phys'],live:true},
    {id:'live',name:'Day Tracker (Live)',stages:['phys'],live:true},
    {id:'dpr',name:'DPRs',stages:['phys'],live:true},
    {id:'onset',name:'On-Set Paperwork',stages:['phys'],live:true},
    {id:'needs',name:'Production & Set Needs',stages:['pre','phys'],live:true},
    // part of the Shot List Sequencer with its own access (the director's priorities); no tile of its own
    {id:'prio',name:'Shot List Sequencer · Priorities',stages:['pre','phys'],live:true,part:'seq'},
    {id:'travel',name:'Distant Location',stages:['phys'],travelOnly:true},
    {id:'wrap',name:'Wrap',stages:['phys'],live:true},
    {id:'postsch',name:'Post Schedule',stages:['post'],live:true},
    {id:'credits',name:'Credits',stages:['post'],live:true},
    {id:'deliv',name:'Delivery Checklist',stages:['dist'],live:true},
    // a light early plan in Pre-Production, the full plan in Post-Production and Distribution (agreed Dec 12, 7:47 PM)
    {id:'fest',name:'Festival Plan',stages:['pre','post','dist'],live:true},
    {id:'hat',name:'Producer Hat',stages:[],live:true}];
  const SENS=[['pay','Pay & deal terms'],['contact','Personal contact info'],['money','Budget & money']];
  const ROLES=['Producer','Co-producer','Director','1st AD','DP','Script Supervisor','2nd AD','UPM','Production Designer','Gaffer','Key Grip','Sound Mixer','Editor','Post Supervisor','Sound Designer','Colorist','Composer','Storyboard Artist','Other'];
  // starting access by role (agreed Dec 4). 'o' = Owner. Anything not listed is None.
  function roleDefaults(r){const a={},all=v=>TOOLS.forEach(t=>a[t.id]=v);
    if(r==='Producer'||r==='Co-producer')return {owner:true,a:{},s:{}};
    if(r==='Director'){all('e');a.budget='v';a.tl='v';delete a.hat;return {a,s:{}}}
    if(r==='1st AD'){['sched','seq','call','dpr','onset','needs','live'].forEach(k=>a[k]='e');['loc','people','prio','tl'].forEach(k=>a[k]='v');return {a,s:{}}}
    if(r==='Editor'){a.postsch='e';['seq','sched','tl','credits'].forEach(k=>a[k]='v');return {a,s:{}}}
    if(r==='Post Supervisor'){a.postsch='e';['tl','credits'].forEach(k=>a[k]='v');return {a,s:{}}}
    if(r==='Sound Designer'||r==='Colorist'){a.postsch='c';a.tl='v';return {a,s:{}}}
    if(r==='Composer'){a.postsch='c';a.tl='v';a.clear='e';return {a,s:{}}}
    if(r==='Storyboard Artist'){a.sb='e';['seq','tl'].forEach(k=>a[k]='v');return {a,s:{}}}
    if(r==='Production Designer'){a.sb='c';return {a,s:{}}}
    if(r==='DP'){a.seq='e';a.sb='c';['sched','call','loc','needs','live','prio','tl'].forEach(k=>a[k]='v');return {a,s:{}}}
    if(r==='Script Supervisor'){a.onset='e';['sched','seq','call','live','prio','tl'].forEach(k=>a[k]='v');return {a,s:{}}}
    return {a,s:{}}}
  const O=window.GroveOps,merge3=O.merge3,isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  // this device's own mark on what it saves (grove-ops.js), and a clock that never runs behind what it has seen
  const DEV=(()=>{let d='';try{d=localStorage.getItem('g.dev')||'';if(!d){d=Math.random().toString(36).slice(2,7);localStorage.setItem('g.dev',d)}}catch(e){}return (d||'x')+Math.random().toString(36).slice(2,4)})();
  let clockT=0;const tick=()=>clockT=Math.max(Date.now(),clockT+1);const sawT=f=>{for(const k in f||{}){const t=parseInt(f[k],36);if(t>clockT&&t<Date.now()+864e5)clockT=t}};
  // records that are one picture, one file or another tool's copy: saved whole
  const WHOLE=new Set(['img','sdsrc','spsrc','spsend','spimg','clx','dlx','pbx','phf','sba','wbs']);const PART=700000;
  const tool=id=>TOOLS.find(t=>t.id===id);
  const stageName=k=>(STAGES.find(s=>s[0]===k)||[k,k])[1];

  const A=()=>window.CFAccount;
  const db=()=>A().db();
  const me=()=>{const u=A()&&A().user();return u?u.uid:null};
  const FV=()=>firebase.firestore.FieldValue;
  const ts=()=>FV().serverTimestamp();
  const tms=t=>t&&t.toMillis?t.toMillis():(typeof t==='number'?t:0);
  const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const PROD=p=>db().collection('productions').doc(p);

  // ---- productions I'm on
  async function list(){await A().init();const u=me();if(!u)return [];
    const q=await db().collection('productions').where('memberIds','array-contains',u).get();
    // HB12: nothing came because the device is offline and holds no copy: that isn't "no productions"
    if(q.empty&&q.metadata.fromCache)throw {code:'unavailable'};
    if(!q.metadata.fromCache)sweep(new Set(q.docs.map(d=>d.id)));
    const mine=await personal();
    return q.docs.map(d=>{const o=d.data();const pl=mine['pl_'+d.id]||{};return Object.assign({id:d.id},o,{opened:pl.opened||0,hidden:!!pl.hidden})})
      .filter(r=>!r.hidden&&!(r.arch&&r.creator!==u)).sort((a,b)=>(b.opened||tms(b.updated))-(a.opened||tms(a.updated)))}
  /* GS36: Script Desk asks g_<script> which productions a script feeds. One that's gone, or that this account isn't on any more,
     comes off that list (each one asked for by itself first, so a list that's only behind never costs a link) */
  async function unfeed(pid){const c=A().collection('scriptdesk');if(!c)return;try{const q=await c.where('kind','==','g').get();const D=firebase.firestore.FieldValue.delete();
      await Promise.all(q.docs.filter(d=>d.data().p&&pid in d.data().p).map(d=>d.ref.set({p:{[pid]:D}},{merge:true})))}catch(e){}}
  let swept='';async function sweep(on){const u=me();if(!u||swept===u)return;swept=u;const c=A().collection('scriptdesk');if(!c)return;
    try{const q=await c.where('kind','==','g').get();const gone=new Set();q.docs.forEach(d=>Object.keys(d.data().p||{}).forEach(p=>{if(!on.has(p))gone.add(p)}));
      for(const p of gone){let off=false;try{const s=await PROD(p).get({source:'server'});off=!s.exists||!(s.data().memberIds||[]).includes(u)}catch(e){off=!!e&&e.code==='permission-denied'}if(off&&me()===u)await unfeed(p)}}catch(e){}}
  // per-person notes about a production (last opened, last visit, hidden from Home) live in the person's own storage
  // PLall: the whole store has been read. Something saved before that (a page refreshed inside a production, then a
  // "use this layout" click) must not stand in for the whole store, or everything else saved there reads as missing.
  let PL=null,PLall=false,PLp=null;
  async function personal(){if(PL&&PLall)return PL;if(PLp)return PLp;const c=A().collection('grove');if(!c){PL=PL||{};return PL}
    PLp=(async()=>{const got={};let okk=false;try{const q=await c.where('kind','==','pl').get();q.docs.forEach(d=>got[d.id]=d.data());okk=true}catch(e){}
      const mine=PL||{};PL=got;Object.keys(mine).forEach(k=>{PL[k]=Object.assign({},PL[k]||{},mine[k])});PLall=okk;PLp=null;return PL})();return PLp}
  function setPersonal(pid,patch){const c=A().collection('grove');if(!c)return;PL=PL||{};const k='pl_'+pid;PL[k]=Object.assign({},PL[k]||{},patch);
    return c.doc(k).set(Object.assign({kind:'pl'},patch),{merge:true}).catch(()=>{})}
  // one whole setting replaced (a saved layout): a merge would keep what was since taken out of it
  function putPersonal(pid,key,val){const c=A().collection('grove');if(!c)return;PL=PL||{};const k='pl_'+pid;PL[k]=Object.assign({},PL[k]||{},{[key]:val});const d=c.doc(k);
    return d.set({kind:'pl'},{merge:true}).then(()=>d.update({[key]:val})).catch(()=>{})}
  function getPersonal(pid){return (PL&&PL['pl_'+pid])||{}}
  const personalReady=()=>!!(PL&&PLall);

  async function create(o){await A().init();const U=A().user();if(!U)throw {code:'auth/required'};const id=newId();
    const stages={};STAGES.forEach(([k])=>stages[k]='off');stages[o.start||'pre']='on';
    const doc={title:String(o.title||'Untitled production').slice(0,140),creator:U.uid,owners:[U.uid],memberIds:[U.uid],
      members:{[U.uid]:{n:U.displayName||'',e:(U.email||'').toLowerCase(),r:'Producer',a:{},s:{},b:true,ed:TOOLS.map(t=>t.id)}},
      roles:{},stages,places:o.places||[],
      settings:{days:o.days||null,first:o.first||'',keyDates:{},sd:o.sd||null,fd:null,sp:o.sp||[],travel:false,agreement:null},
      created:Date.now(),updated:ts()};
    await PROD(id).set(doc);setPersonal(id,{opened:Date.now(),seen:Date.now()});return id}

  // ---- one open production
  // o.look: read only, for a moment (the Slate's dates): nothing is saved, sent or marked as opened, and uploaded files aren't fetched
  function open(pid,o0){const look=!!(o0&&o0.look);
    const H={id:pid,doc:null,records:GroveCache.track(new Map()),ready:null,_subs:[],_ls:[],_q:new Map(),_t:0,_logs:new Map(),comments:new Map()};
    const uid=me();
    H.member=()=>(H.doc&&H.doc.members&&H.doc.members[uid])||null;
    H.isOwner=()=>!!(H.doc&&H.doc.owners&&H.doc.owners.includes(uid));
    H.isCreator=()=>!!(H.doc&&H.doc.creator===uid);
    // access level in a tool/area: 'o' owner, 'e' edit, 'c' comment, 'v' view, 'n' none
    H.level=ar=>{if(ar==='fin')ar='budget';if(H.isOwner())return 'o';const m=H.member();if(!m||!m.b)return 'n';return (m.a&&m.a[ar])||'n'};
    H.canSee=ar=>ar==='base'?(H.isOwner()||!!(H.member()&&H.member().b)):H.level(ar)!=='n';
    H.canEdit=w=>{if(look)return false;if(H.isOwner())return true;const ed=(H.member()&&H.member().ed)||[];return (w||[]).some(x=>ed.includes(x))};
    H.canTalk=ar=>['c','e','o'].includes(H.level(ar));
    H.areas=()=>['base'].concat(TOOLS.map(t=>t.id).filter(a=>H.canSee(a)));
    H.on=fn=>{H._subs.push(fn);return ()=>{H._subs=H._subs.filter(f=>f!==fn)}};
    const emit=(ids,src)=>H._subs.forEach(f=>{try{f(ids,src)}catch(e){console.error(e)}});

    const parse=j=>{if(j==null)return null;try{return JSON.parse(j)}catch(e){return null}};
    // the saved record as the server has it: its whole copy with the entries made since played over it
    const wait=new Map(),PJ=new Map();
    // saves on their way: until the listener shows them back, what it brings is from before them and is left for the next one
    // (our save counts as the base from the moment it's sent, so something taken out again straight after can't come back)
    const SENT=new Map();const sentOn=(k,f)=>{const s=SENT.get(k)||{n:0};s.n++;const ks=f?Object.keys(f):[];s.k=ks[0]||null;s.t=ks.length?parseInt(f[ks[0]],36):0;SENT.set(k,s)};
    const sentOff=k=>{const s=SENT.get(k);if(s&&--s.n<=0)SENT.delete(k)};const before=(k,o)=>{const s=SENT.get(k);if(!s)return false;return s.k?!(o.f&&o.f[s.k]&&parseInt(o.f[s.k],36)>=s.t):o.by!==uid};
    function take(d){const o=d.data();if(before(d.id,o))return null;if(o.n&&!o.x){const p=PJ.get(d.id);if(!(o.pv&&p&&p.pv===o.pv)){wait.set(d.id,o);const cur=H.records.get(d.id);if(!cur)H.records.set(d.id,{id:d.id,ar:o.ar,w:o.w||[],t:o.t,d:null,up:tms(o.up)||Date.now(),by:o.by||'',x:false,_parts:true,_b:null});return null}return settle(d.id,o,p.j)}
      wait.delete(d.id);return settle(d.id,o,typeof o.dj==='string'?o.dj:null)}
    function settle(id,o,j){let sv=j!=null?parse(j):o.d===undefined?null:o.d;if(o.f&&!o.x){sawT(o.f);sv=O.play(sv,o.f)}
      const b=JSON.stringify(sv===undefined?null:sv);const nf=o.f?Object.keys(o.f).length:0;
      const r={id,ar:o.ar,w:o.w||[],t:o.t,d:sv,n:o.n||0,up:tms(o.up)||Date.now(),by:o.by||'',x:!!o.x,_b:o.x?null:b,_j:b,_nf:nf};
      const cur=H.records.get(id),q=H._q.get(id);
      // an edit of ours is still on its way: what arrives is merged into it, field by field, never dropped
      if(q){if(q.x)return null;if(r.x){q._full=true;return null}
        q._nf=nf;q.ar=r.ar||q.ar;if(q._full){return null}const mine=q._j!=null?parse(q._j):parse(JSON.stringify(q.d));const m=merge3(parse(q._b),mine,sv);q._b=b;if(O.eq(m,mine))return null;q.d=m;q._j=JSON.stringify(m);return id}
      // GS31: a change kept back until the person's first own change (H.hold). What arrives is merged into it, and it stays kept back
      if(owedQ.get(id)===cur&&cur&&cur._held&&!cur.x&&!r.x){const m=merge3(parse(cur._b),parse(cur._j),sv);
        if(!O.eq(m,sv)){const was=cur._j,j2=JSON.stringify(m);Object.assign(r,{d:m,_j:j2,_held:true,_local:cur._local,t:r.t||cur.t});H.records.set(id,r);owedQ.set(id,r);return was===j2?null:id}}
      owedQ.delete(id);
      // our own save coming back, or a save that changed nothing: no redraw
      if(cur&&!cur._parts&&!cur._held&&cur.x===r.x&&cur.t===r.t&&(r.x||cur._b!=null&&O.eq(parse(cur._j),sv))){cur._b=r._b;cur._nf=nf;cur.up=r.up;cur.by=r.by;cur.n=r.n;cur.ar=r.ar;cur.w=r.w;return null}
      H.records.set(id,r);return id}
    // a record too large for one document has its whole copy in pieces, named by the copy they belong to (pv)
    async function readParts(id,o,src){const q=await PROD(pid).collection('rec').doc(id).collection('parts').get(src?{source:src}:undefined);const L=[];
      q.docs.forEach(p=>{const m=/^(?:(.+)-)?(\d+)$/.exec(p.id);if(m&&(m[1]||'')===(o.pv||''))L[+m[2]]=p.data().j});if(L.length<o.n)return null;let j='';for(let k=0;k<o.n;k++){if(L[k]==null)return null;j+=L[k]}
      return parse(j)===null?null:j}
    const tries=new Map();function late(id,o){const n=(tries.get(o)||0)+1;tries.set(o,n);if(n>40){wait.delete(id);return}setTimeout(()=>{if(wait.get(id)===o&&H._ls.length)fillParts().then(l=>{if(l.length)emit(l,'server')})},Math.min(1500*n,15000))}
    // Records in pieces are read four at a time. Opening waits for the ones the device already has and for every kind but
    // uploaded files; a file that has to come over the network comes in after the page is up (H.filesIn: they're all here)
    const FILES=new Set(['clx','dlx','pbx','phf','rtx','nyp','img','wbs']);
    async function fillParts(opening){const out=[],todo=[...wait];const one=async([id,o])=>{let j=null;
        if(o.pv)try{j=await readParts(id,o,'cache')}catch(e){}
        if(j==null&&opening&&FILES.has(o.t))return;
        for(let k=0;j==null&&k<2&&wait.get(id)===o;k++){if(k)await new Promise(r=>setTimeout(r,500));try{j=await readParts(id,o)}catch(e){if(!navigator.onLine)break}}
        if(wait.get(id)!==o)return;
        // its pieces aren't all there yet (they're still being written, or the connection is slow): asked for again in a moment
        if(j==null){late(id,o);return}wait.delete(id);if(o.pv)PJ.set(id,{pv:o.pv,j});const r=settle(id,o,j);if(r)out.push(r)};
      await Promise.all([0,1,2,3].map(async()=>{while(todo.length)await one(todo.shift())}));return out}
    // fn runs once the record's own contents are here (now, when they are)
    H.whenIn=(id,fn)=>{const r=H.get(id);if(!r)return;if(!r._parts){fn(r);return}const off=H.on(ids=>{if(!ids.includes(id))return;const x=H.get(id);if(x&&x._parts)return;off();if(x)fn(x)})};

    H.ready=(async()=>{await A().init();
      const snap=await PROD(pid).get();if(!snap.exists)throw {code:'not-found'};H.doc=snap.data();
      // production doc: live (member list, stages, settings)
      H._ls.push(PROD(pid).onSnapshot(s=>{if(!s.exists){emit(['$gone'],'server');return}H.doc=s.data();GroveCache.bump();emit(['$prod'],'server');if(H._gain)H._gain()},err=>{if(err&&err.code==='permission-denied')emit(['$gone'],'server')}));
      // 1. what the device already has
      let since=0;const sinceA={};try{const c=await PROD(pid).collection('rec').get({source:'cache'});c.docs.forEach(d=>{take(d);const x=d.data(),t=tms(x.up);since=Math.max(since,t);sinceA[x.ar]=Math.max(sinceA[x.ar]||0,t)})}catch(e){}
      // someone given a tool after they last opened this production has none of its records on the device: each area counts from its own
      // newest one, and a teammate made an owner reads everything once. Without this the tool opens empty, and a save there replaces what others wrote
      const mk='g.part.'+pid;try{if(H.isOwner()){if(localStorage.getItem(mk)){since=0;if(!look)localStorage.removeItem(mk)}}else localStorage.setItem(mk,'1')}catch(e){}
      // 2. what changed since, then keep listening
      const ids=[];const first=[];
      const listen=(q,fallback)=>new Promise(res=>{let done=false;
        const un=q.onSnapshot({includeMetadataChanges:false},s=>{const ch=[];s.docChanges().forEach(c=>{if(c.type!=='removed'){const id=take(c.doc);if(id)ch.push(id)}});
            if(!done){done=true;ids.push(...ch);res()}else{if(ch.length)emit(ch,'server');if(wait.size)fillParts().then(l=>{if(l.length)emit(l,'server')})}},
          e=>{if(!done&&fallback){done=true;fallback().then(res)}else if(!done){done=true;res()}});
        H._ls.push(un)});
      const recs=PROD(pid).collection('rec');const TS=t=>t?firebase.firestore.Timestamp.fromMillis(t):null;const T=TS(since);const on=new Set();
      if(H.isOwner()){on.add('*');first.push(listen(T?recs.where('up','>',T):recs))}
      else for(const a of H.areas()){on.add(a);const Ta=TS(sinceA[a]);
        const full=()=>listen(recs.where('ar','==',a));
        // needs the (ar, up) index; without it, fall back to the whole area
        first.push(Ta?listen(recs.where('ar','==',a).where('up','>',Ta),full):full())}
      // a tool given while the production is open: its records come in then, not at the next refresh
      H._gain=()=>{if(on.has('*'))return;const q=[];const n=ids.length;if(H.isOwner()){on.add('*');q.push(listen(recs))}else for(const a of H.areas())if(!on.has(a)){on.add(a);q.push(listen(recs.where('ar','==',a)))}
        if(q.length)Promise.all(q).then(()=>fillParts()).then(l=>{const g=[...new Set(ids.slice(n).concat(l))];if(g.length)emit(g,'server')},()=>{})};
      await Promise.all(first);await fillParts(true);
      if(look)return H;
      H.filesIn=wait.size?fillParts().then(l=>{if(l.length)emit(l,'server')},()=>{}):Promise.resolve();
      try{H.restoreUnsent()}catch(e){}
      setPersonal(pid,{opened:Date.now()});
      return H})();

    // ---- reading
    H.get=id=>{const r=H.records.get(id);return r&&!r.x?r:null};
    // sorted by type once per change, so asking for one type never walks every record of the production
    let byT=null,byG=-1;H.all=t=>{if(byG!==GroveCache.rev||!byT){byT=new Map([['',[]]]);byG=GroveCache.rev;const A=byT.get('');for(const r of H.records.values())if(!r.x){A.push(r);const L=byT.get(r.t);if(L)L.push(r);else byT.set(r.t,[r])}}return (byT.get(t||'')||[]).slice()};

    // ---- writing: changes are gathered and sent together a moment later
    // a save that changes nothing writes nothing (opening a tool, redrawing a page): returns 'same'
    H.put=(id,o)=>{if(look)return false;const cur=H.records.get(id);const ar=(cur&&cur.ar)||o.ar,w=(cur&&cur.w&&cur.w.length?cur.w:o.w)||[ar];
      if(!H.canEdit(w)&&!H.isOwner())return false;
      // a large record whose pieces haven't all arrived yet: nothing may be saved over it
      if(cur&&cur._parts)return false;
      const j=JSON.stringify(o.d===undefined?null:o.d);
      if(cur&&!cur.x&&!cur._parts&&(!o.t||o.t===cur.t)&&(cur._j===j||cur._j&&O.eq(parse(cur._j),parse(j))))return 'same';
      const r={id,ar,w,t:o.t||(cur&&cur.t),d:o.d,_j:j,up:Date.now(),by:uid,x:false,_local:Date.now(),_b:cur&&!cur.x?(cur._b!==undefined?cur._b:null):null,_nf:cur?cur._nf:0,_full:!!(cur&&(cur.x||cur._parts||cur._full))};
      // opening a page writes nothing: what a tool works out on its own while opening is kept here and saved
      // with the person's first real change. An uploaded file is always the person's own, however long it took to read
      if(holding&&!FILES.has(o.t||r.t)){r._held=true;H.records.set(id,r);owedQ.set(id,r);return true}
      if(H._act)try{GroveHist.sawR(id,cur)}catch(x){}undoNote(id,cur,r);H.records.set(id,r);H._q.set(id,r);payOwed();flushSoon();return true};
    let holding=false;const owedQ=new Map();
    function payOwed(){if(!owedQ.size)return;for(const [id,r] of owedQ){if(H.records.get(id)===r&&!H._q.has(id)){delete r._held;H._q.set(id,r)}}owedQ.clear()}
    let holdT=0,heldAt=0;H.hold=()=>{holding=true;heldAt=Date.now();clearTimeout(holdT);holdT=setTimeout(()=>{holding=false},2500)};H.release=()=>{holding=false};
    // records made for the person while nothing had been clicked yet (a sample made fresh when the page opens) are saved, not kept waiting
    H.pay=()=>{holding=false;payOwed();return H.flush()};H.holding=()=>holding;
    ['pointerdown','keydown','input','change','paste','drop'].forEach(t=>document.addEventListener(t,()=>{holding=false},true));
    H.remove=id=>{const cur=H.records.get(id);if(!cur||cur.x)return false;if(!H.canEdit(cur.w))return false;
      const r=Object.assign({},cur,{x:true,d:null,up:Date.now(),by:uid,_local:Date.now(),_b:null,_j:"null"});undoNote(id,cur,r);H.records.set(id,r);H._q.set(id,r);payOwed();flushSoon();return true};

    // ---- one Undo for the whole site. Every change I make is kept as before → after for the records it touched,
    // under the tool I was in, so ⌘Z / ⇧⌘Z undo or redo my last change in that tool and never a teammate's.
    // Changes made in the same moment are one step. A teammate's later change to the same record is kept: only my
    // own change is taken back (merged field by field).
    H.undoScope=()=>'site';
    const UN={},RE={};let stepT=0,stepOpen=null,undoing=false,undoOff=0;
    const snapOf=r=>r&&!r.x?{ar:r.ar,w:r.w,t:r.t,d:r._j!=null?parse(r._j):JSON.parse(JSON.stringify(r.d===undefined?null:r.d))}:null;
    // only changes the person made are steps: a redraw after an Undo, or a background save long after any input, isn't one
    let lastIn=0,lastUndo=0,lastAct=0,prevAct=0,joining=0;['pointerdown','keydown','input','change','paste','drop'].forEach(t=>window.addEventListener(t,()=>{lastIn=Date.now()},true));
    // a new step starts with a new action (a key, a click, a paste, a drop), not with the blur or change that ends typing
    ['pointerdown','keydown','paste','drop'].forEach(t=>window.addEventListener(t,ev=>{if(t==='keydown'&&/^(Shift|Meta|Control|Alt)$/.test(ev.key))return;prevAct=lastAct;lastAct=Date.now()},true));
    H.joinStep=fn=>{joining++;try{return fn()}finally{joining--}};
    // Undo pressed while a change still waits its half second to be saved (lastAct is the Undo itself, prevAct that change): it's
    // its own step. It used to join the step before it, and one Undo took back both (found Jan 1, 2027)
    H.ownStep=()=>{if(stepOpen&&stepOpen.inp<prevAct&&Date.now()-stepOpen.last>350)stepOpen=null};
    // a record moved to a new id (a rename) isn't a delete: no "deleted" Undo bar for it
    let moving=0;H.moving=fn=>{moving++;try{return fn()}finally{moving--}};
    function undoNote(id,cur,r){if(undoing||undoOff>0)return;if((lastUndo&&lastAct<=lastUndo)||lastAct<=heldAt)return;const sc=H.undoScope();if(!sc)return;
      // one step = everything saved between two of the person's own inputs (a keystroke, click or drop)
      if(stepOpen&&!joining&&stepOpen.inp!==lastAct&&Date.now()-stepOpen.last>350)stepOpen=null;
      if(!stepOpen||stepOpen.sc!==sc){stepOpen={sc,at:Date.now(),inp:lastAct,last:Date.now(),ch:new Map()};(UN[sc]=UN[sc]||[]).push(stepOpen);if(UN[sc].length>200)UN[sc].shift();RE[sc]=[]}
      const ch=stepOpen.ch;if(!ch.has(id))ch.set(id,{b:snapOf(cur),a:null});ch.get(id).a=snapOf(r);if(r.x&&!moving)stepOpen.del=(stepOpen.del||0)+1;stepOpen.last=Date.now();if(!joining)stepOpen.inp=lastAct;
      emitUR()}
    // a sensitive part (the Budget's money, pay, contacts) is a step too: kept as '$s:'+id with its kind
    function undoNoteS(id,k,bd,ad){if(undoing||undoOff>0)return;if((lastUndo&&lastAct<=lastUndo)||lastAct<=heldAt)return;const sc=H.undoScope();if(!sc)return;
      if(stepOpen&&!joining&&stepOpen.inp!==lastAct&&Date.now()-stepOpen.last>350)stepOpen=null;
      if(!stepOpen||stepOpen.sc!==sc){stepOpen={sc,at:Date.now(),inp:lastAct,last:Date.now(),ch:new Map()};(UN[sc]=UN[sc]||[]).push(stepOpen);if(UN[sc].length>200)UN[sc].shift();RE[sc]=[]}
      const key='$s:'+id;const ch=stepOpen.ch;if(!ch.has(key))ch.set(key,{b:bd==null?null:{k,d:bd},a:null});ch.get(key).a={k,d:JSON.parse(JSON.stringify(ad))};
      // fewer lines than before in a list of lines = something was removed (the Undo bar shows)
      try{const n=o=>o&&o.A?Object.values(o.A).reduce((s,x)=>s+(x||[]).length,0):0;if(bd&&n(ad)<n(bd))stepOpen.del=(stepOpen.del||0)+1}catch(x){}
      stepOpen.last=Date.now();if(!joining)stepOpen.inp=lastAct;emitUR()}
    const emitUR=()=>setTimeout(()=>emit(['$undo'],'undo'),0);
    // run fn without making an Undo step (data arriving from another tool, opening a page, an Undo itself)
    H.quiet=fn=>{undoOff++;try{return fn()}finally{undoOff--}};
    // a section opened or closed (its open state is kept) is never an Undo step
    window.GroveQ=fn=>{const h=H;return h&&h.quiet?h.quiet(fn):fn()};
    H.canUndo=sc=>!!((UN[sc||H.undoScope()]||[]).length);H.canRedo=sc=>!!((RE[sc||H.undoScope()]||[]).length);
    H.undoStep=()=>{stepOpen=null};H.lastStep=sc=>{const L=UN[sc||H.undoScope()]||[];const x=L[L.length-1];return x?{at:x.at,del:x.del||0,n:x.ch.size}:null};H._un=()=>({UN,RE});
    function applyStep(step,dir){undoing=true;lastUndo=Date.now()+40;const ids=[];try{
      for(const [id,c] of step.ch){const want=dir<0?c.b:c.a,had=dir<0?c.a:c.b;
        if(id.startsWith('$s:')){const sid=id.slice(3);const cur=H._sens.get(sid);const now=cur?(cur._j?parse(cur._j):cur.d):null;let d=want?want.d:{};
          if(want&&now&&had&&JSON.stringify(now)!==JSON.stringify(had.d))d=merge3(had.d,want.d,now);sensWrite(sid,(want||had).k,JSON.parse(JSON.stringify(d)));ids.push('$sens:'+sid);continue}
        const cur=H.records.get(id);const now=snapOf(cur);
        let tgt=want;
        // someone else changed it since: take back only my change
        if(want&&now&&had&&JSON.stringify(now.d)!==JSON.stringify(had.d))tgt=Object.assign({},want,{d:merge3(had.d,want.d,now.d)});
        if(tgt){const r={id,ar:tgt.ar,w:tgt.w,t:tgt.t,d:tgt.d==null?tgt.d:JSON.parse(JSON.stringify(tgt.d)),_j:JSON.stringify(tgt.d),up:Date.now(),by:uid,x:false,_local:Date.now(),_b:cur&&!cur.x?cur._b:null,_nf:cur?cur._nf:0,_full:!!(cur&&(cur.x||cur._full))};H.records.set(id,r);H._q.set(id,r)}
        else if(cur&&!cur.x){const r=Object.assign({},cur,{x:true,d:null,up:Date.now(),by:uid,_local:Date.now(),_b:null,_j:"null"});H.records.set(id,r);H._q.set(id,r)}
        ids.push(id)}}finally{undoing=false}
      flushSoon();emit(ids,'undo');emitUR();return ids}
    H.undo=sc=>{sc=sc||H.undoScope();stepOpen=null;const L=UN[sc]||[];const s=L.pop();if(!s)return null;(RE[sc]=RE[sc]||[]).push(s);return applyStep(s,-1)};
    H.redo=sc=>{sc=sc||H.undoScope();stepOpen=null;const L=RE[sc]||[];const s=L.pop();if(!s)return null;(UN[sc]=UN[sc]||[]).push(s);return applyStep(s,1)};
    H.clearUndo=sc=>{if(sc){UN[sc]=[];RE[sc]=[]}else{for(const k in UN)delete UN[k];for(const k in RE)delete RE[k]}stepOpen=null;emitUR()};
    H.note=(ar,text)=>{if(!text)return;const k=ar;const L=H._logs.get(k)||[];if(!L.includes(text))L.push(text);H._logs.set(k,L)};
    function flushSoon(){clearTimeout(H._t);H._t=setTimeout(H.flush,900)}
    // an edit still waiting its 0.9 s goes out when the page is refreshed, closed or put in the background (it used to be dropped)
    // The send can't finish while the page is going away, so the waiting edits are also noted on this device and put back when
    // the production next opens here (H.restoreUnsent), unless something newer has been saved since.
    const UK='g.unsent.'+pid;
    const sLeft=[];
    // FLY: sent, but not answered yet. The page going away drops those too, so they're noted with the waiting ones, in order
    const FLY=new Set();let noted=false;
    const noteR=r=>({id:r.id,ar:r.ar,w:r.w,t:r.t,d:r.d,b:r._full?null:r._b,x:!!r.x,at:r._local||Date.now()}),noteS=(id,r)=>({s:1,id,k:r.k,d:r.d,b:r._b,at:r.up});
    // everything is in: a note made while this page was only in the background is out of date
    const landed=()=>{if(noted&&!H._q.size&&!SQ.size&&!FLY.size){noted=false;try{localStorage.removeItem(UK)}catch(e){}}};
    const flushNow=()=>{if(H._hist)try{GroveHist.flush()}catch(x){}flushActs();if(!H._q.size&&!SQ.size&&!FLY.size){landed();return}try{localStorage.setItem(UK,JSON.stringify([...FLY].concat([...H._q.values()].map(noteR),[...SQ].map(([id,r])=>noteS(id,r)))));noted=true}catch(e){}sensFlush();H.flush()};
    const flushHid=()=>{if(document.visibilityState==='hidden')flushNow()};
    H.restoreUnsent=()=>{let L=null;try{L=JSON.parse(localStorage.getItem(UK)||'null');localStorage.removeItem(UK)}catch(e){}if(!Array.isArray(L))return 0;let n=0;
      const put1=it=>{if(!it||!it.id)return;if(it.s){sLeft.push(it);return}const cur=H.records.get(it.id);if(it.x){if(cur&&!((cur.up||0)>=it.at)&&H.remove(it.id))n++;return}
        // a file whose contents are still on their way: put back once they're here
        if(cur&&cur._parts){H.whenIn(it.id,()=>put1(it));return}
        // what was waiting goes on top of what has been saved since
        const d=cur&&!cur.x&&it.b?merge3(parse(it.b),it.d,parse(cur._j)):it.d;if(cur&&!it.b&&(cur.up||0)>=it.at)return;if(H.put(it.id,{ar:it.ar,w:it.w,t:it.t,d})===true)n++};L.forEach(put1);return n};
    window.addEventListener('pagehide',flushNow);document.addEventListener('visibilitychange',flushHid);
    H.pending=()=>H._q.size>0||SQ.size>0;
    const mode=r=>r.x?'x':WHOLE.has(r.t)||r._full||!isObj(r.d)?'full':r._b==null?'new':'ops';
    H.flush=async()=>{clearTimeout(H._t);if(SQ.size)sensFlush();if(!H._q.size)return true;const items=[...H._q.values()];H._q.clear();const fly=items.map(r=>{const n=noteR(r);FLY.add(n);return n});
      const recs=PROD(pid).collection('rec');let ok=true;const touched=new Map();
      // Firestore takes at most 500 writes per batch
      let b=db().batch(),n=0;const commit=async()=>{if(!n)return;const c=b;b=db().batch();n=0;try{await c.commit()}catch(e){ok=false;console.warn('save',e)}};
      const big=[],sent=[];const bulk=items.filter(r=>mode(r)==='new').length>12;
      for(const r of items){const ref=recs.doc(r.id);const head={ar:r.ar,w:r.w,t:r.t,up:ts(),by:uid};let m=mode(r);/* what was saved, not r.d: after an Undo the open page works on that same object, so a quick next edit was already in it, and that edit's own Undo was lost (found Jan 1, 2027) */const j=r.x?'':r._j!=null?r._j:JSON.stringify(r.d);let f=null;
        if(m==='ops'){const D=O.diff(parse(r._b),parse(j));if(D&&!Object.keys(D).length){r._j=j;continue}if(D)f=O.stamp(D,tick(),DEV);else m='full'}
        else if(m==='new'&&!bulk&&j.length<60000)f=O.stamp(O.fresh(parse(j)),tick(),DEV);
        if(f&&JSON.stringify(f).length>300000)f=null;
        r._full=false;sentOn(r.id,f);sent.push([r,j,r._b]);r._b=r.x?null:j;r._j=r.x?'null':j;
        if(f)b.set(ref,Object.assign(head,m==='new'?{x:false}:{},{f}),{merge:true});
        // a record too large for one document is kept in pieces, written once the record itself exists
        // kept as text: Firestore refuses lists inside lists, which scripts and boards use
        else{const out=Object.assign(head,{x:r.x,d:null,dj:null,n:0});if(j.length>PART){out.n=Math.ceil(j.length/PART);out.pv=tick().toString(36)+DEV;big.push([ref,j,out.pv,r])}else out.dj=r.x?null:j;b.set(ref,out)}
        if(++n>=450)await commit();
        const L=touched.get(r.ar)||[];L.push(r.id);touched.set(r.ar,L)}
      // who changed what: one entry per area, at most every 45 seconds
      for(const [ar,ids] of touched){const A=acts.get(ar)||{ids:new Set(),notes:[]};ids.forEach(i=>A.ids.add(i));(H._logs.get(ar)||[]).forEach(t=>{if(!A.notes.includes(t))A.notes.push(t)});H._logs.delete(ar);acts.set(ar,A)}
      if(touched.size&&!actT)actT=setTimeout(flushActs,45000);
      await commit();
      for(const [ref,j,pv,r] of big){for(let k=0;k*PART<j.length;k++){b.set(ref.collection('parts').doc(pv+'-'+k),{j:j.slice(k*PART,(k+1)*PART)});if(++n>=8)await commit()}
        await commit();if(ok){PJ.set(r.id,{pv,j});dropParts(ref,pv)}}
      // a save that was refused goes back in line, against what was there before it
      for(const [r,j,b0] of sent){sentOff(r.id);if(!ok){const c=H.records.get(r.id);if(c&&c._b===j){c._b=b0;if(b0==null)c._full=true}if(c===r&&!H._q.has(r.id))H._q.set(r.id,r)}}
      fly.forEach(n=>FLY.delete(n));landed();
      if(!ok)setTimeout(flushSoon,5000);else sent.forEach(([r])=>{if((r._nf||0)>400)fold(r.id)});
      emit(items.map(r=>r.id),'local');return ok};
    async function dropParts(ref,pv){try{const q=await ref.collection('parts').get();const b=db().batch();let n=0;q.docs.forEach(d=>{if(!d.id.startsWith(pv+'-')&&n<450){b.delete(d.ref);n++}});if(n)await b.commit()}catch(e){}}
    const acts=new Map();let actT=0;
    function flushActs(){clearTimeout(actT);actT=0;if(!acts.size)return;const b=db().batch();for(const [ar,A] of acts){const ids=[...A.ids];b.set(PROD(pid).collection('act').doc(),{ar,by:uid,who:nameOf(uid),at:ts(),ids:ids.slice(0,200),n:ids.length,notes:A.notes.slice(0,20)})}acts.clear();b.commit().catch(()=>{})}
    // a record with many entries: the older ones are folded into its whole copy, checked against what's there at that moment.
    // Two days are kept, so a phone that was offline still lands in the right order.
    const folded={};
    async function fold(id,sens){const k=(sens?'$':'')+id;if(!navigator.onLine||Date.now()-(folded[k]||0)<6e5)return;folded[k]=Date.now();const ref=PROD(pid).collection(sens?'sens':'rec').doc(id);
      try{await db().runTransaction(async tx=>{const s=await tx.get(ref);const o=s.exists&&s.data();if(!o||!o.f||o.x||o.n)return;const ks=Object.keys(o.f);const cut=Date.now()-1728e5;let old=ks.filter(z=>parseInt(o.f[z],36)<cut);if(ks.length-old.length>1200)old=ks;if(!old.length)return;
        const part={};old.forEach(z=>part[z]=o.f[z]);
        // an entry is only folded when nothing kept is older than it
        const keep=ks.filter(z=>!part[z]);const d=O.play(sens?JSON.parse(JSON.stringify(o.d||{})):parse(o.dj),part);const f={};keep.forEach(z=>f[z]=o.f[z]);
        const out=Object.assign({},o,{f,up:ts(),by:uid});if(sens)out.d=d;else{out.dj=JSON.stringify(d);if(out.dj.length>PART)return}tx.set(ref,out)})}catch(e){}}

    // ---- the production itself (owners)
    H.update=async patch=>{if(!H.isOwner())return false;Object.assign(H.doc,patch);GroveCache.bump();try{await PROD(pid).update(Object.assign({},patch,{updated:ts()}));return true}catch(e){return false}};
    H.setStage=(k,v)=>{if(!H.isOwner())return false;const st=Object.assign({},H.doc.stages||{});st[k]=v;return H.update({stages:st})};
    // a stage becomes Active the first time something in it is started (only tools that belong to one stage)
    H.started=ar=>{const t=tool(ar);if(!t||t.stages.length!==1||!H.isOwner())return;const k=t.stages[0];const st=H.doc.stages||{};if(!st[k]||st[k]==='off')H.setStage(k,'on')};
    H.dateStart=()=>{if(!H.isOwner())return;const f=window.GroveDates?GroveDates.first(H):(H.doc.settings&&H.doc.settings.first);if(!f)return;const d=new Date(f+'T00:00:00');
      if(!isNaN(d)&&Date.now()>=d.getTime()){const st=H.doc.stages||{};if(!st.phys||st.phys==='off')H.setStage('phys','on')}};
    H.nameOf=nameOf;
    // 4.8 (P25): a name is written in full. A member's account name ("Arsh") is matched to the one People record that starts
    // with it ("Arsh Dhillon"); with no single match the account name stays as typed.
    H.fullName=n=>{n=String(n||'').trim();if(!n||/@/.test(n))return n;try{const t=n.toLowerCase();const hit=[...new Set(H.all('pp').map(r=>String((r.d||{}).name||'').trim()).filter(x=>x.toLowerCase()===t||x.toLowerCase().startsWith(t+' ')))];
      if(hit.length===1)return hit[0]}catch(x){}return n};
    function nameOf(u){const m=H.doc&&H.doc.members&&H.doc.members[u];if(!m)return '';return m.n?H.fullName(m.n):(m.e||'')}
    H.myName=()=>nameOf(uid);

    // ---- Review changes: what others changed since my last visit
    H.lastVisit=()=>getPersonal(pid).seen||0;
    H.markSeen=()=>setPersonal(pid,{seen:Date.now()});
    H.changesSince=async t=>{const out=[];const at=firebase.firestore.Timestamp.fromMillis(t||0);const act=PROD(pid).collection('act');
      const add=q=>q.docs.forEach(d=>{const o=d.data();if(o.by!==uid)out.push(Object.assign({id:d.id},o,{at:tms(o.at)}))});
      try{if(H.isOwner())add(await act.where('at','>',at).get());
        else for(const a of H.areas())try{add(await act.where('ar','==',a).where('at','>',at).get())}catch(e){}}catch(e){}
      return out.sort((a,b)=>b.at-a.at)};

    // ---- comments and replies. on = the item (sc:9, day:3, cast:1, shot:<id>, light:A; '' = the whole tool),
    // parent = the comment a reply belongs to, men = people flagged with @name
    const cdata=d=>{const o=d.data({serverTimestamps:'estimate'});return Object.assign({id:d.id},o,{at:tms(o.at)||Date.now()})};
    // ---- sensitive parts (sens/{id}, k = pay / contact / money). Read once per kind when first asked for, then kept
    // live; only people whose access allows that kind can read or write them (the rules check each one).
    H.sensLevel=k=>{if(H.isOwner())return 'o';const m=H.member();return (m&&m.s&&m.s[k])||'n'};
    H.sensCan=(k,need)=>{const l=H.sensLevel(k);return need==='e'?['e','o'].includes(l):['v','c','e','o'].includes(l)};
    H._sens=GroveCache.track(new Map());H._sensOn={};H._sensIn={};
    H.sensLoad=k=>{if(H._sensOn[k])return H._sensOn[k];if(!H.sensCan(k,'v'))return Promise.resolve();
      H._sensOn[k]=new Promise(res=>{let first=true;const un=PROD(pid).collection('sens').where('k','==',k).onSnapshot(s=>{const ch=[];
          s.docChanges().forEach(c=>{const id=c.doc.id;if(c.type==='removed'){H._sens.delete(id);ch.push(id);return}const o=c.doc.data();if(before('$'+id,o))return;let sv=o.d||{};if(o.f){sawT(o.f);sv=O.play(JSON.parse(JSON.stringify(sv)),o.f)}
            const b=JSON.stringify(sv),nf=o.f?Object.keys(o.f).length:0,cur=H._sens.get(id);
            if(cur){const now=parse(cur._j),m=SQ.has(id)?merge3(parse(cur._b)||{},now,sv):sv;if(O.eq(m,now)){cur._b=b;cur._nf=nf;cur.up=tms(o.up)||cur.up;return}
              const r={k:o.k,d:m,up:tms(o.up)||Date.now(),_j:JSON.stringify(m),_b:b,_nf:nf};H._sens.set(id,r);if(SQ.has(id))SQ.set(id,r)}
            else H._sens.set(id,{k:o.k,d:sv,up:tms(o.up)||Date.now(),_j:b,_b:b,_nf:nf});ch.push(id)});
          if(first){first=false;H._sensIn[k]=1;sensLeft(k);res()}else if(ch.length)emit(ch.map(i=>'$sens:'+i),'server')},()=>{if(first){first=false;res()}});H._ls.push(un)});return H._sensOn[k]};
    H.sens=id=>{const r=H._sens.get(id);return r?r.d:null};
    // saved a moment after the last keystroke, only the fields that changed
    const SQ=new Map();let sT=0,leftOn=false;
    function sensWrite(id,k,d){const cur=H._sens.get(id),j1=JSON.stringify(d);// Budget History reads every change where it is saved, whichever tool made it
      if(k==='money'&&!leftOn&&(H._act||id==='bb'||id.startsWith('bbl~'))&&window.GroveHist)try{H._hist=true;GroveHist.saw(H,id,cur?cur._j:null,undoing?'undo':undoOff>0?'quiet':'',j1)}catch(x){console.error(x)}const r={k,d,up:Date.now(),_j:j1,_b:cur?cur._b:null,_nf:cur?cur._nf:0};H._sens.set(id,r);SQ.set(id,r);clearTimeout(sT);sT=setTimeout(sensFlush,700)}
    function sensFlush(){clearTimeout(sT);const L=[...SQ];SQ.clear();for(const [id,r] of L){const ref=PROD(pid).collection('sens').doc(id);const b=parse(r._b),d=parse(JSON.stringify(r.d));const D=b?O.diff(b,d):null;if(D&&!Object.keys(D).length)continue;const fly=noteS(id,r);FLY.add(fly);
        const head={k:r.k,up:ts(),by:uid};const sent=JSON.stringify(d),b0=r._b;r._b=sent;r._j=sent;
        const ops=D||(!b&&isObj(d)&&r._j.length<60000?O.fresh(d):null);
        const f=ops&&Object.keys(ops).length?O.stamp(ops,tick(),DEV):null;sentOn('$'+id,f);const p=f?ref.set(Object.assign(head,{f}),{merge:true}):ref.set(Object.assign(head,{d}));
        const done=okk=>{sentOff('$'+id);const c=H._sens.get(id);if(!okk&&c&&c._b===sent)c._b=b0;if(!okk&&c&&!SQ.has(id)){SQ.set(id,c);sT=setTimeout(sensFlush,5000)}FLY.delete(fly);landed();if(okk&&(r._nf||0)>400)fold(id,true);emit([],'local')};
        p.then(()=>done(true)).catch(e=>{console.warn('save',e);done(false)})}}
    function sensLeft(k){for(let i=0;i<sLeft.length;i++){const it=sLeft[i];if(it.k!==k)continue;sLeft.splice(i--,1);const cur=H._sens.get(it.id);const d=cur&&it.b?merge3(parse(it.b)||{},it.d,parse(cur._j)):it.d;if(cur&&!it.b&&cur.up>=it.at)continue;if(cur&&O.eq(d,parse(cur._j)))continue;leftOn=true;try{sensWrite(it.id,k,d)}finally{leftOn=false}}}
    H.sensPut=(id,k,d)=>{if(look||!H.sensCan(k,'e'))return false;const prev=H._sens.get(id);const j=JSON.stringify(d);
      if(prev&&prev._j===j)return true;
      // an Undo step for it (nothing when the save changes nothing)
      try{undoNoteS(id,k,prev?parse(prev._j):null,d)}catch(x){}
      sensWrite(id,k,d);return true};
    H.comments={
      listenDoc(id,cb){const q=PROD(pid).collection('com').where('doc','==',id);return q.onSnapshot(s=>cb(s.docs.map(cdata)),()=>cb([]))},
      listen(ar,cb){const q=PROD(pid).collection('com').where('ar','==',ar);return q.onSnapshot(s=>cb(s.docs.map(cdata)),()=>cb([]))},
      add(ar,on,text,parent,men,doc,extra){if(!doc&&!H.canTalk(ar))return null;const ref=PROD(pid).collection('com').doc();
        // extra.resp: a Decision Brief answer (Producer Hat), kept as data beside its text
        ref.set(Object.assign({ar,doc:doc||'',on:on||'',text:String(text).slice(0,4000),by:uid,who:nameOf(uid),role:(H.member()||{}).r||'',at:ts(),res:false,parent:parent||'',men:(men||[]).slice(0,50)},extra&&extra.resp?{resp:extra.resp}:{})).catch(e=>console.warn('comment',e));return ref.id},
      edit(id,text,men){return PROD(pid).collection('com').doc(id).update({text:String(text).slice(0,4000),men:(men||[]).slice(0,50),edited:ts()})},
      resolve(id,v){return PROD(pid).collection('com').doc(id).update({res:!!v,resBy:uid,resAt:ts()})},
      // a comment whose replies belong to others stays as "deleted" so the thread still reads
      blank(id){return PROD(pid).collection('com').doc(id).update({text:'',men:[],del:true})},
      remove(id){return PROD(pid).collection('com').doc(id).delete()},
      // comments that flag me, in the areas I can see, since a time (for Review changes)
      async mentions(t){const out=[];for(const a of H.areas()){const tt=tool(a);if(!tt||!tt.live)continue;
        try{const q=await PROD(pid).collection('com').where('ar','==',a).where('men','array-contains',uid).get();q.docs.forEach(d=>{const c=cdata(d);
          if(c.by!==uid&&(c.men||[]).includes(uid)&&c.at>(t||0)&&!c.del)out.push(c)})}catch(e){}}return out}};

    H.close=async()=>{window.removeEventListener('pagehide',flushNow);document.removeEventListener('visibilitychange',flushHid);try{await H.flush()}catch(e){}flushActs();H._ls.forEach(u=>{try{u()}catch(e){}});H._ls=[];H._subs=[]};
    return H}

  // creator: delete for everyone. Anyone else: leave.
  async function removeProduction(pid){await A().init();const uid=me();const ref=PROD(pid);const s=await ref.get();if(!s.exists)return;const o=s.data();
    if(o.creator===uid){await ref.delete();await unfeed(pid);return 'deleted'}
    const members=Object.assign({},o.members);delete members[uid];
    await ref.set(Object.assign({},o,{members,memberIds:o.memberIds.filter(x=>x!==uid),owners:o.owners.filter(x=>x!==uid),updated:ts()}));await unfeed(pid);return 'left'}
  async function archive(pid,v){await A().init();const s=await PROD(pid).get();if(!s.exists)return;const o=s.data();
    if(o.creator===me()){await PROD(pid).update({arch:!!v,updated:ts()});return 'all'}setPersonal(pid,{hidden:!!v});return 'me'}

  // one record of mine kept the same in every production I created (the festival sheets' copy for each team), but the one open here:
  // written straight there, and only where it differs
  async function spread(id,o,but){await A().init();const uid=me();if(!uid)return 0;const q=await db().collection('productions').where('memberIds','array-contains',uid).get();const j=JSON.stringify(o.d);let n=0;const norm=v=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((z,k)=>(z[k]=norm(v[k]),z),{}):Array.isArray(v)?v.map(norm):v;const same=t=>{try{return JSON.stringify(norm(JSON.parse(t)))===JSON.stringify(norm(o.d))}catch(e){return false}};
    const blank=!Object.keys(o.d.fl||{}).length&&!Object.keys(o.d.fo||{}).length;
    for(const p of q.docs){if(p.id===but||p.data().creator!==uid)continue;const ref=p.ref.collection('rec').doc(id);try{const s=await ref.get();const c=s.exists?s.data():null;if(!c&&blank)continue;if(c&&!c.f&&c.dj&&same(c.dj))continue;
        await ref.set({ar:o.ar,w:o.w,t:o.t,up:ts(),by:uid,x:false,d:null,dj:j,n:0});n++}catch(e){console.warn('copy',e)}}return n}
  window.GroveData={look:pid=>open(pid,{look:1}),merge3,spread,STAGES,TOOLS,SENS,ROLES,roleDefaults,tool,stageName,list,create,open,removeProduction,archive,personal,personalReady,setPersonal,putPersonal,getPersonal,newId,
    reset(){PL=null;PLall=false;PLp=null}};
})();
