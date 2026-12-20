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
    {id:'live',name:'Day Tracker (LIVE)',stages:['phys'],live:true},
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
  // three-way merge: what I changed from the base goes on top of what's there now; what I didn't touch keeps theirs.
  // Objects merge key by key; lists of items that carry an id merge item by item; anything else: mine wins.
  const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
  const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const kid=v=>isObj(v)?(v.id!=null?'i'+v.id:v.k!=null?'k'+v.k:null):null;
  function merge3(base,mine,theirs){if(same(mine,base))return theirs;if(same(theirs,base)||same(theirs,mine))return mine;
    if(isObj(mine)&&isObj(theirs)){const b=isObj(base)?base:{};const out={};const keys=new Set([...Object.keys(theirs),...Object.keys(mine),...Object.keys(b)]);
      for(const k of keys){const inM=k in mine,inT=k in theirs,inB=k in b;
        if(inM&&inT)out[k]=merge3(b[k],mine[k],theirs[k]);
        else if(inM){if(!inB||!same(b[k],mine[k]))out[k]=mine[k]}   // they removed it: gone unless I changed it
        else if(inT){if(!inB||!same(b[k],theirs[k]))out[k]=theirs[k]}}
      return out}
    if(Array.isArray(mine)&&Array.isArray(theirs)&&mine.every(kid)&&theirs.every(kid)){const B=new Map((Array.isArray(base)?base:[]).filter(kid).map(x=>[kid(x),x]));
      const T=new Map(theirs.map(x=>[kid(x),x])),M=new Map(mine.map(x=>[kid(x),x]));const out=[];
      for(const x of mine){const k=kid(x);if(T.has(k))out.push(merge3(B.get(k),x,T.get(k)));else if(!B.has(k)||!same(B.get(k),x))out.push(x)}
      theirs.forEach((x,i)=>{const k=kid(x);if(M.has(k)||B.has(k))return;out.splice(Math.min(out.length,i),0,x)});return out}
    return mine}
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
    const mine=await personal();
    return q.docs.map(d=>{const o=d.data();const pl=mine['pl_'+d.id]||{};return Object.assign({id:d.id},o,{opened:pl.opened||0,hidden:!!pl.hidden})})
      .filter(r=>!r.hidden&&!(r.arch&&r.creator!==u)).sort((a,b)=>(b.opened||tms(b.updated))-(a.opened||tms(a.updated)))}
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

  async function create(o){await A().init();const U=A().user();if(!U)throw {code:'auth/required'};const id=newId();
    const stages={};STAGES.forEach(([k])=>stages[k]='off');stages[o.start||'pre']='on';
    const doc={title:String(o.title||'Untitled production').slice(0,140),creator:U.uid,owners:[U.uid],memberIds:[U.uid],
      members:{[U.uid]:{n:U.displayName||'',e:(U.email||'').toLowerCase(),r:'Producer',a:{},s:{},b:true,ed:TOOLS.map(t=>t.id)}},
      roles:{},stages,places:o.places||[],
      settings:{days:o.days||null,first:o.first||'',keyDates:{},sd:o.sd||null,fd:null,sp:o.sp||[],travel:false,agreement:null},
      created:Date.now(),updated:ts()};
    await PROD(id).set(doc);setPersonal(id,{opened:Date.now(),seen:Date.now()});return id}

  // ---- one open production
  function open(pid){
    const H={id:pid,doc:null,records:new Map(),ready:null,_subs:[],_ls:[],_q:new Map(),_t:0,_logs:new Map(),comments:new Map()};
    const uid=me();
    H.member=()=>(H.doc&&H.doc.members&&H.doc.members[uid])||null;
    H.isOwner=()=>!!(H.doc&&H.doc.owners&&H.doc.owners.includes(uid));
    H.isCreator=()=>!!(H.doc&&H.doc.creator===uid);
    // access level in a tool/area: 'o' owner, 'e' edit, 'c' comment, 'v' view, 'n' none
    H.level=ar=>{if(ar==='fin')ar='budget';if(H.isOwner())return 'o';const m=H.member();if(!m||!m.b)return 'n';return (m.a&&m.a[ar])||'n'};
    H.canSee=ar=>ar==='base'?(H.isOwner()||!!(H.member()&&H.member().b)):H.level(ar)!=='n';
    H.canEdit=w=>{if(H.isOwner())return true;const ed=(H.member()&&H.member().ed)||[];return (w||[]).some(x=>ed.includes(x))};
    H.canTalk=ar=>['c','e','o'].includes(H.level(ar));
    H.areas=()=>['base'].concat(TOOLS.map(t=>t.id).filter(a=>H.canSee(a)));
    H.on=fn=>{H._subs.push(fn);return ()=>{H._subs=H._subs.filter(f=>f!==fn)}};
    const emit=(ids,src)=>H._subs.forEach(f=>{try{f(ids,src)}catch(e){console.error(e)}});

    function take(d){const o=d.data();let dd=o.d;if(typeof o.dj==='string')try{dd=JSON.parse(o.dj)}catch(e){dd=null}
      const r={id:d.id,ar:o.ar,w:o.w||[],t:o.t,d:dd,n:o.n||0,up:tms(o.up)||Date.now(),by:o.by||'',x:!!o.x};
      r._b=typeof o.dj==='string'?o.dj:JSON.stringify(dd===undefined?null:dd);r._j=r._b;
      const cur=H.records.get(d.id);
      // a newer edit of ours is still on its way: a teammate's change is merged into it, field by field, never dropped
      if(H._q.has(d.id)){if(r.by!==uid&&!r.n){const q=H._q.get(d.id);if(!q.x&&!r.x){q.d=merge3(parse(q._b),q.d,r.d);q._j=JSON.stringify(q.d);q._b=r._b;q.ar=r.ar||q.ar}else if(r.x&&!q.x){/* they removed it; ours stands */}}return null}
      if(cur&&cur._fly){if(r.by!==uid&&!r.n)cur._theirs=r;return null}
      // my own save coming back, or the same content again: nothing to redraw
      if(cur&&!r.n&&!cur.n&&!cur._parts&&cur.x===r.x&&cur.t===r.t&&cur.ar===r.ar&&(r.x||cur._j===r._j)&&JSON.stringify(cur.w||[])===JSON.stringify(r.w)){cur.up=r.up;cur.by=r.by;cur._b=r._b;owedQ&&owedQ.delete(d.id);return null}
      if(r.n&&!r.d)r._parts=true;owedQ&&owedQ.delete(d.id);H.records.set(d.id,r);return d.id}
    const parse=j=>{if(j==null)return null;try{return JSON.parse(j)}catch(e){return null}};
    async function fillParts(ids){for(const id of ids){const r=H.records.get(id);if(!r||!r._parts)continue;let j='';
      try{const q=await PROD(pid).collection('rec').doc(id).collection('parts').get();q.docs.sort((a,b)=>+a.id-+b.id).forEach(p=>j+=p.data().j)}catch(e){continue}
      try{r.d=JSON.parse(j);r._b=j;r._j=j;delete r._parts}catch(e){}}}

    H.ready=(async()=>{await A().init();
      const snap=await PROD(pid).get();if(!snap.exists)throw {code:'not-found'};H.doc=snap.data();
      // production doc: live (member list, stages, settings)
      H._ls.push(PROD(pid).onSnapshot(s=>{if(!s.exists){emit(['$gone'],'server');return}H.doc=s.data();emit(['$prod'],'server')},err=>{if(err&&err.code==='permission-denied')emit(['$gone'],'server')}));
      // 1. what the device already has
      let since=0;try{const c=await PROD(pid).collection('rec').get({source:'cache'});c.docs.forEach(d=>{take(d);since=Math.max(since,tms(d.data().up))})}catch(e){}
      // 2. what changed since, then keep listening
      const ids=[];const first=[];
      const listen=(q,fallback)=>new Promise(res=>{let done=false;
        const un=q.onSnapshot({includeMetadataChanges:false},s=>{const ch=[];s.docChanges().forEach(c=>{if(c.type!=='removed'){const id=take(c.doc);if(id)ch.push(id)}});
            if(!done){done=true;ids.push(...ch);res()}else if(ch.length)fillParts(ch).then(()=>emit(ch,'server'))},
          e=>{if(!done&&fallback){done=true;fallback().then(res)}else if(!done){done=true;res()}});
        H._ls.push(un)});
      const recs=PROD(pid).collection('rec');const T=since?firebase.firestore.Timestamp.fromMillis(since):null;
      if(H.isOwner())first.push(listen(T?recs.where('up','>',T):recs));
      else for(const a of H.areas()){
        const full=()=>listen(recs.where('ar','==',a));
        // needs the (ar, up) index; without it, fall back to the whole area
        first.push(T?listen(recs.where('ar','==',a).where('up','>',T),full):full())}
      await Promise.all(first);await fillParts([...H.records.keys()]);
      try{H.restoreUnsent()}catch(e){}
      setPersonal(pid,{opened:Date.now()});
      return H})();

    // ---- reading
    H.get=id=>{const r=H.records.get(id);return r&&!r.x?r:null};
    H.all=t=>[...H.records.values()].filter(r=>!r.x&&(!t||r.t===t));

    // ---- writing: changes are gathered and sent together a moment later
    // a save that changes nothing writes nothing (opening a tool, redrawing a page): returns 'same'
    H.put=(id,o)=>{const cur=H.records.get(id);const ar=(cur&&cur.ar)||o.ar,w=(cur&&cur.w&&cur.w.length?cur.w:o.w)||[ar];
      if(!H.canEdit(w)&&!H.isOwner())return false;
      const j=JSON.stringify(o.d===undefined?null:o.d);
      if(cur&&!cur.x&&!cur._parts&&(!o.t||o.t===cur.t)&&cur._j===j)return 'same';
      const r={id,ar,w,t:o.t||(cur&&cur.t),d:o.d,_j:j,up:Date.now(),by:uid,x:false,_local:Date.now(),_b:cur?(cur._b!==undefined?cur._b:null):null};
      // opening a page writes nothing: what a tool works out on its own while opening is kept here and saved
      // with the person's first real change
      if(holding){r._held=true;H.records.set(id,r);owedQ.set(id,r);return true}
      undoNote(id,cur,r);H.records.set(id,r);H._q.set(id,r);payOwed();flushSoon();return true};
    let holding=false;const owedQ=new Map();
    function payOwed(){if(!owedQ.size)return;for(const [id,r] of owedQ){if(H.records.get(id)===r&&!H._q.has(id)){delete r._held;H._q.set(id,r)}}owedQ.clear()}
    let holdT=0;H.hold=()=>{holding=true;clearTimeout(holdT);holdT=setTimeout(()=>{holding=false},2500)};H.release=()=>{holding=false};H.holding=()=>holding;
    ['pointerdown','keydown','input','change','paste','drop'].forEach(t=>document.addEventListener(t,()=>{holding=false},true));
    H.remove=id=>{const cur=H.records.get(id);if(!cur||cur.x)return false;if(!H.canEdit(cur.w))return false;
      const r=Object.assign({},cur,{x:true,d:null,up:Date.now(),by:uid,_local:Date.now()});undoNote(id,cur,r);H.records.set(id,r);H._q.set(id,r);payOwed();flushSoon();return true};

    // ---- one Undo for the whole site. Every change I make is kept as before → after for the records it touched,
    // under the tool I was in, so ⌘Z / ⇧⌘Z undo or redo my last change in that tool and never a teammate's.
    // Changes made in the same moment are one step. A teammate's later change to the same record is kept: only my
    // own change is taken back (merged field by field).
    H.undoScope=()=>'site';
    const UN={},RE={};let stepT=0,stepOpen=null,undoing=false,undoOff=0;
    const snapOf=r=>r&&!r.x?{ar:r.ar,w:r.w,t:r.t,d:r._j!=null?parse(r._j):JSON.parse(JSON.stringify(r.d===undefined?null:r.d))}:null;
    // only changes the person made are steps: a redraw after an Undo, or a background save long after any input, isn't one
    let lastIn=0,lastUndo=0,lastAct=0,joining=0;['pointerdown','keydown','input','change','paste','drop'].forEach(t=>window.addEventListener(t,()=>{lastIn=Date.now()},true));
    // a new step starts with a new action (a key, a click, a paste, a drop), not with the blur or change that ends typing
    ['pointerdown','keydown','paste','drop'].forEach(t=>window.addEventListener(t,ev=>{if(t==='keydown'&&/^(Shift|Meta|Control|Alt)$/.test(ev.key))return;lastAct=Date.now()},true));
    H.joinStep=fn=>{joining++;try{return fn()}finally{joining--}};
    // a record moved to a new id (a rename) isn't a delete: no "deleted" Undo bar for it
    let moving=0;H.moving=fn=>{moving++;try{return fn()}finally{moving--}};
    function undoNote(id,cur,r){if(undoing||undoOff>0)return;if(lastUndo&&lastIn<=lastUndo&&Date.now()-lastUndo<1500)return;const sc=H.undoScope();if(!sc)return;
      // one step = everything saved between two of the person's own inputs (a keystroke, click or drop)
      if(stepOpen&&!joining&&stepOpen.inp!==lastAct&&Date.now()-stepOpen.last>350)stepOpen=null;
      if(!stepOpen||stepOpen.sc!==sc){stepOpen={sc,at:Date.now(),inp:lastAct,last:Date.now(),ch:new Map()};(UN[sc]=UN[sc]||[]).push(stepOpen);if(UN[sc].length>200)UN[sc].shift();RE[sc]=[]}
      const ch=stepOpen.ch;if(!ch.has(id))ch.set(id,{b:snapOf(cur),a:null});ch.get(id).a=snapOf(r);if(r.x&&!moving)stepOpen.del=(stepOpen.del||0)+1;stepOpen.last=Date.now();if(!joining)stepOpen.inp=lastAct;
      emitUR()}
    // a sensitive part (the Budget's money, pay, contacts) is a step too: kept as '$s:'+id with its kind
    function undoNoteS(id,k,bd,ad){if(undoing||undoOff>0)return;if(lastUndo&&lastIn<=lastUndo&&Date.now()-lastUndo<1500)return;const sc=H.undoScope();if(!sc)return;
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
    function applyStep(step,dir){undoing=true;lastUndo=Date.now();const ids=[];try{
      for(const [id,c] of step.ch){const want=dir<0?c.b:c.a,had=dir<0?c.a:c.b;
        if(id.startsWith('$s:')){const sid=id.slice(3);const cur=H._sens.get(sid);const now=cur?(cur._j?parse(cur._j):cur.d):null;let d=want?want.d:{};
          if(want&&now&&had&&JSON.stringify(now)!==JSON.stringify(had.d))d=merge3(had.d,want.d,now);sensWrite(sid,(want||had).k,JSON.parse(JSON.stringify(d)));ids.push('$sens:'+sid);continue}
        const cur=H.records.get(id);const now=snapOf(cur);
        let tgt=want;
        // someone else changed it since: take back only my change
        if(want&&now&&had&&JSON.stringify(now.d)!==JSON.stringify(had.d))tgt=Object.assign({},want,{d:merge3(had.d,want.d,now.d)});
        if(tgt){const r={id,ar:tgt.ar,w:tgt.w,t:tgt.t,d:tgt.d,_j:JSON.stringify(tgt.d),up:Date.now(),by:uid,x:false,_local:Date.now(),_b:cur?cur._b:null};H.records.set(id,r);H._q.set(id,r)}
        else if(cur&&!cur.x){const r=Object.assign({},cur,{x:true,d:null,up:Date.now(),by:uid,_local:Date.now()});H.records.set(id,r);H._q.set(id,r)}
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
    const flushNow=()=>{if(!H._q.size)return;try{localStorage.setItem(UK,JSON.stringify([...H._q.values()].map(r=>({id:r.id,ar:r.ar,w:r.w,t:r.t,d:r.d,x:!!r.x,at:r._local||Date.now()}))))}catch(e){}H.flush()};
    const flushHid=()=>{if(document.visibilityState==='hidden')flushNow()};
    H.restoreUnsent=()=>{let L=null;try{L=JSON.parse(localStorage.getItem(UK)||'null');localStorage.removeItem(UK)}catch(e){}if(!Array.isArray(L))return 0;let n=0;
      for(const it of L){if(!it||!it.id)continue;const cur=H.records.get(it.id);if(cur&&(cur.up||0)>=it.at)continue;if(it.x){if(H.remove(it.id))n++}else if(H.put(it.id,{ar:it.ar,w:it.w,t:it.t,d:it.d}))n++}return n};
    window.addEventListener('pagehide',flushNow);document.addEventListener('visibilitychange',flushHid);
    H.pending=()=>H._q.size>0;
    H.flush=async()=>{clearTimeout(H._t);if(!H._q.size)return true;const items=[...H._q.values()];H._q.clear();
      const recs=PROD(pid).collection('rec');let ok=true;const touched=new Map();
      // Firestore takes at most 500 writes per batch
      let b=db().batch(),n=0;const commit=async()=>{if(!n)return;try{await b.commit()}catch(e){ok=false;console.warn('save',e)}b=db().batch();n=0};
      const big=[];
      for(const r of items){r._fly=true;const ref=recs.doc(r.id);const out={ar:r.ar,w:r.w,t:r.t,up:ts(),by:uid,x:r.x};
        const j=r.x?'':JSON.stringify(r.d);
        // a record too large for one document is kept in pieces, written once the record itself exists
        // kept as text: Firestore refuses lists inside lists, which scripts and boards use
        if(j.length>700000){out.d=null;out.dj=null;out.n=Math.ceil(j.length/700000);big.push([ref,j])}else{out.d=null;out.dj=r.x?null:j;out.n=0}
        b.set(ref,out);if(++n>=450)await commit();
        const L=touched.get(r.ar)||[];L.push(r.id);touched.set(r.ar,L)}
      // who changed what: one entry per area per save
      for(const [ar,ids] of touched){const notes=H._logs.get(ar)||[];H._logs.delete(ar);
        b.set(PROD(pid).collection('act').doc(),{ar,by:uid,who:nameOf(uid),at:ts(),ids:ids.slice(0,200),n:ids.length,notes:notes.slice(0,20)});if(++n>=450)await commit()}
      await commit();
      for(const [ref,j] of big)for(let k=0;k*700000<j.length;k++){b.set(ref.collection('parts').doc(String(k)),{j:j.slice(k*700000,(k+1)*700000)});if(++n>=450)await commit()}
      await commit();items.forEach(r=>delete r._fly);
      for(const r of items){const t=r._theirs;if(!t)continue;delete r._theirs;if(H.records.get(r.id)!==r||H._q.has(r.id))continue;
        if(t.x||r.x){continue}const m=merge3(parse(r._b),r.d,t.d);const same=JSON.stringify(m)===JSON.stringify(t.d);
        if(same){t._b=JSON.stringify(t.d);t._j=t._b;H.records.set(r.id,t);emit([r.id],'server')}else{undoOff++;try{H.records.set(r.id,Object.assign({},r,{_b:t._b}));H.put(r.id,{ar:r.ar,w:r.w,t:r.t,d:m})}finally{undoOff--}emit([r.id],'server')}}
      items.forEach(r=>{if(!r.x)r._b=JSON.stringify(r.d)});
      if(!ok)items.forEach(r=>{if(!H._q.has(r.id)&&H.records.get(r.id)===r)H._q.set(r.id,r)});if(!ok)setTimeout(flushSoon,5000);emit(items.map(r=>r.id),'local');return ok};

    // ---- the production itself (owners)
    H.update=async patch=>{if(!H.isOwner())return false;Object.assign(H.doc,patch);try{await PROD(pid).update(Object.assign({},patch,{updated:ts()}));return true}catch(e){return false}};
    H.setStage=(k,v)=>{if(!H.isOwner())return false;const st=Object.assign({},H.doc.stages||{});st[k]=v;return H.update({stages:st})};
    // a stage becomes Active the first time something in it is started (only tools that belong to one stage)
    H.started=ar=>{const t=tool(ar);if(!t||t.stages.length!==1||!H.isOwner())return;const k=t.stages[0];const st=H.doc.stages||{};if(!st[k]||st[k]==='off')H.setStage(k,'on')};
    H.dateStart=()=>{if(!H.isOwner())return;const f=H.doc.settings&&H.doc.settings.first;if(!f)return;const d=new Date(f+'T00:00:00');
      if(!isNaN(d)&&Date.now()>=d.getTime()){const st=H.doc.stages||{};if(!st.phys||st.phys==='off')H.setStage('phys','on')}};
    H.nameOf=nameOf;
    function nameOf(u){const m=H.doc&&H.doc.members&&H.doc.members[u];if(!m)return '';return m.n||m.e||''}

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
    H._sens=new Map();H._sensOn={};
    H.sensLoad=k=>{if(H._sensOn[k])return H._sensOn[k];if(!H.sensCan(k,'v'))return Promise.resolve();
      H._sensOn[k]=new Promise(res=>{let first=true;const un=PROD(pid).collection('sens').where('k','==',k).onSnapshot(s=>{const ch=[];
          s.docChanges().forEach(c=>{if(c.type==='removed')H._sens.delete(c.doc.id);else{const o=c.doc.data();const cur=H._sens.get(c.doc.id);if(cur&&cur._fly)return;H._sens.set(c.doc.id,{k:o.k,d:o.d||{},up:tms(o.up),_j:JSON.stringify(o.d||{})})}ch.push(c.doc.id)});
          if(first){first=false;res()}else if(ch.length)emit(ch.map(i=>'$sens:'+i),'server')},()=>{if(first){first=false;res()}});H._ls.push(un)});return H._sensOn[k]};
    H.sens=id=>{const r=H._sens.get(id);return r?r.d:null};
    function sensWrite(id,k,d){const r={k,d,up:Date.now(),_fly:true,_j:JSON.stringify(d)};H._sens.set(id,r);
      PROD(pid).collection('sens').doc(id).set({k,d,up:ts(),by:uid}).then(()=>{delete r._fly}).catch(()=>{delete r._fly})}
    H.sensPut=(id,k,d)=>{if(!H.sensCan(k,'e'))return false;const prev=H._sens.get(id);const j=JSON.stringify(d);
      // an Undo step for it (nothing when the save changes nothing)
      if(!prev||prev._j!==j)try{undoNoteS(id,k,prev?(prev._j?parse(prev._j):JSON.parse(JSON.stringify(prev.d))):null,d)}catch(x){}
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
        try{const q=await PROD(pid).collection('com').where('ar','==',a).get();q.docs.forEach(d=>{const c=cdata(d);
          if(c.by!==uid&&(c.men||[]).includes(uid)&&c.at>(t||0)&&!c.del)out.push(c)})}catch(e){}}return out}};

    H.close=async()=>{window.removeEventListener('pagehide',flushNow);document.removeEventListener('visibilitychange',flushHid);try{await H.flush()}catch(e){}H._ls.forEach(u=>{try{u()}catch(e){}});H._ls=[];H._subs=[]};
    return H}

  // creator: delete for everyone. Anyone else: leave.
  async function removeProduction(pid){await A().init();const uid=me();const ref=PROD(pid);const s=await ref.get();if(!s.exists)return;const o=s.data();
    if(o.creator===uid){await ref.delete();return 'deleted'}
    const members=Object.assign({},o.members);delete members[uid];
    await ref.set(Object.assign({},o,{members,memberIds:o.memberIds.filter(x=>x!==uid),owners:o.owners.filter(x=>x!==uid),updated:ts()}));return 'left'}
  async function archive(pid,v){await A().init();const s=await PROD(pid).get();if(!s.exists)return;const o=s.data();
    if(o.creator===me()){await PROD(pid).update({arch:!!v,updated:ts()});return 'all'}setPersonal(pid,{hidden:!!v});return 'me'}

  window.GroveData={merge3,STAGES,TOOLS,SENS,ROLES,roleDefaults,tool,stageName,list,create,open,removeProduction,archive,personal,setPersonal,putPersonal,getPersonal,newId,
    reset(){PL=null;PLall=false;PLp=null}};
})();
