/* The Grove · keeping a production in step with its linked Script Desk script.
   Script Desk keeps a ready-made copy of each script in the person's account (l_<id>, in pieces), and also writes it
   into every production linked to that script as the record `sdsrc` {h, id, o} (h = fingerprint of the copy).
   Whenever that copy differs from what the production last took in (`link.applied`), merge() brings the Schedule's
   scenes, cast and elements in line with it — adding, changing AND removing:
     - scenes: Script Desk fields are replaced; a scene cut from the script is removed if it was never placed on a day
       or shot; otherwise it stays, marked "Cut in Script Desk" until someone removes or keeps it.
       Scenes are matched by Script Desk's stable id (x.sid, kept here as s.sdi), so a renumbered, re-headed or re-drafted
       scene stays the same scene. A scene saved before the ids is matched once by its Script Desk key, then keeps the id.
       A part joined into another scene (its id in that scene's x.sids) hands over its place on the schedule, its shots
       and its paperwork.
     - cast: each scene's cast is replaced; a cast member Script Desk no longer tags anywhere is removed
       (e.g. re-tagged as a Featured Extra — their actor carries over to the Featured Extra's notes).
     - elements (every category, Featured Extras included): what Script Desk attached to a scene and no longer tags comes
       off; an element left in no scene is removed. Re-categorized (Props → Set dressing) carries its details over.
       Elements added by hand on a breakdown sheet are never touched.
   IDs for anything created from Script Desk are worked out from the script itself, so two teammates taking in the
   same update at once produce the same records. */
(function(){
  'use strict';
  // FNV-1a, 32-bit, as text. Script Desk computes the same over the same text.
  function hash(str){let h=0x811c9dc5;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)}return (h>>>0).toString(36)+'.'+str.length.toString(36)}

  // the person's own copy of a Script Desk script: {str, o, up}
  async function fetchLink(id){const col=CFAccount.collection('scriptdesk');if(!col)throw {code:'auth/required'};
    const lm=await col.doc('l_'+id).get();if(!lm.exists)throw {code:'not-found'};const m=lm.data();let j='';
    for(let k=0;k<(m.n||0);k++){const c=await col.doc('l_'+id+'_'+k).get();j+=c.data().json}
    return {str:j,o:JSON.parse(j),up:m.updated||0}}
  // tell Script Desk which productions this script feeds (kept in the person's own Script Desk storage)
  function feeds(id,pid,on){const col=CFAccount.collection('scriptdesk');if(!col||!id)return;
    return col.doc('g_'+id).set({kind:'g',p:{[pid]:on?true:firebase.firestore.FieldValue.delete()},...(on?{}:{pr:{[pid]:firebase.firestore.FieldValue.delete()}})},{merge:true}).catch(()=>{})}

  // this account's scripts to choose from, newest first: every script's current draft and no older one (Dec 28: a draft whose next draft is still in the account is an older one). (GS37: one that already feeds a Shot Plot plan too)
  async function scripts(){const col=CFAccount.collection('scriptdesk');const [a,b,c]=await Promise.all(['m','lm','lg'].map(k=>col.where('kind','==',k).get()));const ls={};
    c.docs.forEach(d=>{const o=d.data();if(o.own)ls[d.id.slice(2)]=o});b.docs.forEach(d=>ls[d.id.slice(2)]=d.data());
    const ids=new Set(a.docs.map(d=>d.id)),older=m=>{try{const n=JSON.parse(m.json||'{}').next;return !!n&&ids.has('m_'+n)}catch(x){return false}};
    return a.docs.map(d=>Object.assign({id:d.id.replace(/^m_/,'')},d.data())).filter(m=>ls[m.id]&&!older(m)).sort((x,y)=>(y.updated||0)-(x.updated||0)).map(m=>{const t=m.title||'Untitled',l=ls[m.id];
      return {id:m.id,title:t,draft:l.draft||(String(l.title||'').startsWith(t+' · ')?l.title.slice(t.length+3):'')}})}
  /* a Script Desk category The Grove calls by another name (renamed or merged here, Dec 16, P10): ECATS[i].sdn lists the names
     it answers to. A category The Grove doesn't have yet is made, so nothing lands in Production notes by mistake. */
  const cat=c=>{c=String(c||'').trim();if(!c)return 'Production notes';if(DEPTS.includes(c))return c;const lc=c.toLowerCase();const a=(typeof ECATS!=='undefined'?ECATS:[]).find(x=>x.name.toLowerCase()===lc||(x.sdn||[]).some(y=>String(y).toLowerCase()===lc));if(a)return a.name;
    if(typeof ECATS!=='undefined'&&!ECATS.some(x=>x.name===c)){ECATS.push({name:c,color:freeColor(),auto:true,off:false,daily:true,hold:false,drop:false,minDrop:0,fields:[]});try{applyCats()}catch(x){}}
    return DEPTS.includes(c)||(typeof ECATS!=='undefined'&&ECATS.some(x=>x.name===c))?c:'Production notes'};
  /* the same category twice, its name only written differently ("Special Effects" made beside "Special effects" when Script Desk's
     names went to title case, Dec 21): one category again, its elements, details and links together under the first */
  function foldCats(){if(typeof ECATS==='undefined')return false;const first=new Map();const dup=[];for(const c of ECATS){const k=String(c.name).toLowerCase();if(first.has(k))dup.push([c,first.get(k)]);else first.set(k,c)}if(!dup.length)return false;
    const swap={};for(const [c,a] of dup){
      for(const e of Object.values(EL)){for(const l of e.links||[])if(l.cat===c.name)l.cat=a.name;if(e.cat!==c.name)continue;const t=Object.values(EL).find(x=>x!==e&&x.cat===a.name&&x.name.toLowerCase()===e.name.toLowerCase());
        if(!t){e.cat=a.name;continue}swap[e.id]=t.id;exMerge(t,e);t.f=Object.assign({},e.f||{},t.f||{});t.cont=Object.assign({},e.cont||{},t.cont||{});if(e.notes&&!String(t.notes||'').includes(e.notes))t.notes=[t.notes,e.notes].filter(Boolean).join('\n');if((+e.qty||1)>1&&(+t.qty||1)===1)t.qty=e.qty;if((e.links||[]).length&&!(t.links||[]).length)t.links=e.links;delete EL[e.id]}
      for(const k in S){const d=S[k].d;if(d&&d[c.name]!=null){if(!String(d[a.name]||'').trim())d[a.name]=d[c.name];delete d[c.name]}}
      for(const k in S)for(const f of ['dnote','qs']){const d=S[k][f];if(d&&typeof d==='object'&&d[c.name]!=null){if(d[a.name]==null||d[a.name]==='')d[a.name]=d[c.name];delete d[c.name]}}
      if(typeof P!=='undefined'&&P&&P.elem&&P.elem[c.name]!=null){if(P.elem[a.name]==null)P.elem[a.name]=P.elem[c.name];delete P.elem[c.name]}
      a.sdn=[...new Set((a.sdn||[]).concat(c.sdn||[]))];if(!a.sdn.length)delete a.sdn;ECATS.splice(ECATS.indexOf(c),1);delete CATCOL[c.name]}
    for(const k in swap)exMoved(k,swap[k]);
    if(Object.keys(swap).length){for(const k in S)for(const f of ['els','sdEls'])if(S[k][f])S[k][f]=[...new Set(S[k][f].map(id=>swap[id]||id))];
      try{const h=GroveBoard.handle();if(h)for(const r of h.all())if((r.t==='nd'||r.t==='clc')&&r.d&&swap[r.d.el])h.put(r.id,{t:r.t,ar:r.ar,w:r.w,d:Object.assign({},r.d,{el:swap[r.d.el]})})}catch(x){}}
    try{applyCats();for(const k in S)syncD(k)}catch(x){}return true}
  const low=v=>String(v||'').trim().toLowerCase();
  const castKey=nm=>String(nm).toUpperCase().replace(/\s*\(.*?\)\s*/g,'').trim();
  // find, or create with an id worked out from its category and name
  function sdEl(c,name){name=String(name).trim();if(!name)return null;let e=elFind(c,name,false);if(e)return e;
    const C=ECATS.find(x=>x.name===c)||{};const id='sd'+hash(c+'|'+name.toLowerCase()).replace('.','_');
    if(EL[id])return EL[id];
    // merged into another element here: Script Desk's old name still means that one
    {const m=Object.values(EL).find(x=>(x.al||[]).some(a=>a.c===c&&low(a.n)===low(name)));if(m)return m}
    return EL[id]={id,cat:c,name:name[0].toUpperCase()+name.slice(1),num:C.auto?Math.max(0,...Object.values(EL).filter(x=>x.cat===c).map(x=>x.num||0))+1:null,lock:false,f:{},links:[],cont:{},rej:{},qty:1,sd:true}}
  const onDay=k=>{for(const d in BOARD)if((BOARD[d]||[]).some(r=>r.t==='STRIP'&&String(r.sc)===String(k)))return +d;return 0};
  const hasShots=k=>Object.values((SEQ&&SEQ.shots)||{}).some(x=>String(x.sc)===String(k));
  // Script Desk's numbers as keys here: "14 pt 2" (parts), "14A" (a scene lettered by the script)
  const sdNum=v=>String(v||'').trim().toUpperCase().replace(/\s+PT\s+(\d+)$/,' pt $1');
  /* shot letters belong to the scene across its parts (Dec 16): after parts move or arrive, a letter used twice in one scene
     (two parts that were each their own scene before, 2A / 2B) moves the later shot to the next free letter, in story order */
  function reletter(){if(!SEQ||!SEQ.shots||typeof scBase!=='function')return [];const by={};for(const x of Object.values(SEQ.shots))(by[scBase(x.sc)]=by[scBase(x.sc)]||[]).push(x);const moved=[];
    const L=shotLetter;
    for(const b in by){const xs=by[b].sort((p,q)=>scCmp(p.sc,q.sc)||shCmp(p.sh,q.sh));const used=new Set();const dup=[];
      for(const x of xs){const k=String(x.sh).toUpperCase();if(used.has(k))dup.push(x);else used.add(k)}
      for(const x of dup){let i=0;while(used.has(L(i)))i++;const was=b+x.sh;x.sh=L(i);used.add(x.sh);moved.push(was+' → '+b+x.sh)}}
    return moved}
  const list=a=>a.length>6?a.slice(0,6).join(', ')+' and '+(a.length-6)+' more':a.join(', ');


  // Three-way, field by field (Dec 16): sdv = what Script Desk said last time. A field she changed here keeps her value
  // unless Script Desk has changed that field since. Heading fields are one record with Script Desk: the newer edit wins
  // (x.hdEd = Script Desk's last heading edit, s.gEd = the last one made here).
  const HDF=['ie','dn','set','mods','story'],LBL={ie:'I/E',dn:'Time of day',set:'Set',mods:'Heading tags',story:'Script day',syn:'Synopsis',e8:'Pages',pg:'Script Page'};
  const same=(a,b)=>JSON.stringify(a??'')===JSON.stringify(b??'');
  // a set typed with a long dash is the same set (the reader writes every dash between its parts as ' - ')
  const dash=v=>String(v??'').replace(/\s+[–—-]+\s+/g,' - ');
  // a scene saved before the last copy was kept (no sdv): what's typed here isn't wiped by a copy that has nothing there
  const BLANKS=['syn','story','pg'];
  function takeF(s,sd,x,n){const was=s.sdv||null;const chg=[];
    // IM9: a synopsis typed here stays; a different one from Script Desk waits beside it (s.synN) until it is used or dismissed
    const txt=v=>String(v||'').replace(/\s+/g,' ').trim(),synOwn=txt(s.syn)&&txt(s.syn)!==txt(sd.syn)&&(!was||txt(s.syn)!==txt(was.syn));
    if(synOwn&&txt(sd.syn)&&(!was||txt(was.syn)!==txt(sd.syn)))s.synN=sd.syn;else if(s.synN&&(!synOwn||txt(s.synN)!==txt(sd.syn)))delete s.synN;
    for(const f of ['pg','ie','dn','set','syn','e8','mods','story']){const nv=sd[f];if(f==='syn'&&synOwn)continue;
      const same1=f==='set'?(a,b)=>dash(a)===dash(b):same;
      if(!was){if(!same1(s[f],nv)&&!(BLANKS.includes(f)&&(nv==null||nv==='')&&s[f])){s[f]=JSON.parse(JSON.stringify(nv));}continue}
      const mine=!same1(s[f],was[f]);const theirs=!same1(was[f],nv);
      if(!theirs)continue;                                   // Script Desk didn't change it: keep what's here
      if(mine&&HDF.includes(f)&&(x.hdEd||0)<(s.gEd||0))continue; // her newer heading edit here wins
      if(same1(s[f],nv))continue;
      s[f]=JSON.parse(JSON.stringify(nv));if(f==='dn')delete s.hdn;chg.push(LBL[f]||f)}
    for(const f of ['rel','ask','of','part','base','pt','pts','once','tods']){if(sd[f])s[f]=sd[f];else delete s[f]}
    s.sdv=JSON.parse(JSON.stringify(sd));return chg}
  function renameScene(a,b){a=String(a);b=String(b);if(!S[a]||S[b])return;S[b]=S[a];delete S[a];if(window.GroveGone)GroveGone.sceneMoved(a,b);
    // (the two-step move goes through '__mv' names: matchScenes moves the paperwork itself, all numbers at once)
    if(window.GroveLinks&&!/^__mv/.test(a+'\n'+b)&&!b.startsWith('__mv'))try{GroveLinks.sceneRen(a,b)}catch(x){console.error(x)}
    for(const d in BOARD)for(const r of BOARD[d]||[])if(r.t==='STRIP'&&String(r.sc)===a)r.sc=typeof r.sc==='number'&&String(+b)===b?+b:b;
    for(let i=0;i<BONE.length;i++)if(String(BONE[i])===a)BONE[i]=b;
    for(const id in (SEQ&&SEQ.shots)||{})if(String(SEQ.shots[id].sc)===a)SEQ.shots[id].sc=b;
    if(SCRIPTS[a]){SCRIPTS[b]=SCRIPTS[a];delete SCRIPTS[a]}if(String(selSc)===a)selSc=b}

  /* ---- which scene here is which in Script Desk (SH15). In order: the stable id; for a scene saved before the ids, once, the id
     its key had when Script Desk first gave it one, then the key itself; last, the number. Then the numbers here follow Script
     Desk's. Nothing already on a day or shot is dropped: a number a new scene needs that is still held by a scene no longer in
     the script moves that scene aside as "5 (Cut)". */
  const sidHash=t=>{let h=2166136261>>>0;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return 'sc'+h.toString(36)};
  function matchScenes(o,notes,lbl){const X=(o.scenes||[]).filter(x=>sdNum(x.num));const lk=(typeof PROD!=='undefined'&&PROD&&PROD.sd)||{};const fd=lk.kind==='fd';
    const to=new Map(),used=new Set();// incoming scene → the scene here
    const pair=(x,k)=>{if(k==null||used.has(k)||to.has(x))return false;to.set(x,k);used.add(k);return true};
    const K=Object.keys(S).filter(k=>S[k].src==='sd');const byId={},byKey={};
    for(const k of K){if(S[k].sdi)byId[S[k].sdi]=k}
    for(const x of X)if(x.sid&&!(DEC&&DEC.pair&&DEC.pair[x.sid]))pair(x,byId[x.sid]);
    const old=K.filter(k=>!S[k].sdi&&S[k].sdk);
    {const h={};const ids=[lk.was,lk.id].filter(Boolean);for(const k of old)for(const id of ids){const q=sidHash(id+':'+S[k].sdk);if(!(q in h))h[q]=k}
      for(const x of X)if(x.sid)pair(x,h[x.sid])}
    if(DEC&&DEC.pair)for(const x of X)if(x.sid&&S[DEC.pair[x.sid]])pair(x,DEC.pair[x.sid]);
    // a key is a place in one draft: from another draft or a re-imported file it counts only when the number or set agrees too
    for(const k of old)byKey[S[k].sdk]=k;const sure=!fd&&(!lk.was||lk.was===lk.id);
    for(const x of X){const k=x.key&&byKey[x.key];if(k==null)continue;if(sure||sdNum(x.num)===sdNum(k)||String(x.loc||'').toUpperCase()===String((S[k].sdv||S[k]).set||'').toUpperCase())pair(x,k)}
    // the number: "12" for its first part, and the "12+" an unnumbered heading was called before Dec 22
    const kin=to.size>0;// this script's ids are known here: a scene with another id under the same number is another scene
    for(const x of X){if(to.has(x))continue;const n=sdNum(x.num);if(S[n]&&!used.has(n)&&!(kin&&x.sid&&S[n].sdi)){pair(x,n);continue}
      const b=sdNum(x.base||'');if(+x.pt===1&&b&&S[b]&&S[b].src==='sd'&&!(kin&&x.sid&&S[b].sdi))pair(x,b);else if(+x.pt>1&&x.part==='head'){const p=b+'+'.repeat(+x.pt-1);if(S[p])pair(x,p)}}
    // a scene new to the script under a number still held by one that isn't in it any more
    for(const x of X){const n=sdNum(x.num);if(!to.has(x)&&S[n]&&!used.has(n)&&!X.some(y=>(y.sids||[]).includes(S[n].sdi)))aside(n)}
    // parts joined into a scene
    const live=new Set(X.map(x=>x.sid).filter(Boolean));const joined=[];
    for(const x of X)for(const id of x.sids||[]){const k=byId[id]!=null?byId[id]:old.find(k=>[lk.was,lk.id].some(q=>q&&sidHash(q+':'+S[k].sdk)===id));if(k==null||live.has(id)||used.has(k)||!S[k])continue;
      const t=to.get(x);if(t==null){pair(x,k);continue}used.add(k);joinScene(k,t);joined.push(k+' into '+sdNum(x.num))}
    if(joined.length)notes.push(lbl+': scene'+(joined.length>1?'s ':' ')+list(joined)+' joined');
    // the numbers
    const mv=[];for(const [x,k] of to){const n=sdNum(x.num);if(k!==n)mv.push([k,n])}
    const leaving=new Set(mv.map(m=>m[0]));
    for(const [,b] of mv)if(S[b]&&!leaving.has(b)){if(used.has(b)){leaving.add('!'+b);continue}aside(b)}
    const ok=mv.filter(([,b])=>!leaving.has('!'+b));
    // two steps, so a run of scenes shifting by one never lands on itself
    ok.forEach(([a],i)=>renameScene(a,'__mv'+i));ok.forEach(([,b],i)=>renameScene('__mv'+i,b));
    moved(Object.fromEntries(ok))}
  /* scenes renumbered ({old: new}, all at once): the Sequencer's marks and scene rows, the rules about a scene, and every tool's
     paperwork follow */
  function moved(M){if(!Object.keys(M).length)return;const t1=k=>Object.prototype.hasOwnProperty.call(M,k)?M[k]:null;const to=k=>{k=String(k);const i=k.indexOf('#');const q=t1(i>0?k.slice(0,i):k);return q==null?null:i>0?q+k.slice(i):q};
    if(SEQ){for(const f of ['base','inc','wait','pos','lastP','lnh','noL']){const m=SEQ[f];if(!m||typeof m!=='object')continue;const out={};for(const k in m)if(to(k)==null)out[k]=m[k];for(const k in m){const q=to(k);if(q!=null&&!(q in out))out[q]=m[k]}if(f==='pos')for(const k in out)if(to(out[k])!=null)out[k]=to(out[k]);SEQ[f]=out}
      for(const d in SEQ.lastO||{})if(typeof SEQ.lastO[d]==='string')SEQ.lastO[d]=SEQ.lastO[d].split('|').map(k=>to(k)!=null?to(k):k).join('|');
      for(const d in SEQ.days||{})for(const r of (SEQ.days[d]||{}).rows||[])if(r.scn!=null&&to(r.scn)!=null){if(r.label==='Sc '+r.scn)r.label='Sc '+to(r.scn);r.scn=to(r.scn)}}
    for(const L of [typeof RULES!=='undefined'?RULES:[],(SEQ&&SEQ.rules)||[]])for(const r of L){if(!r||!/^(Scene |Before)/.test(r.type||''))continue;if(to(r.subj)!=null)r.subj=to(r.subj);if(/^Before/.test(r.type)&&to(r.val)!=null)r.val=to(r.val)}
    if(window.GroveLinks)try{GroveLinks.sceneMap(Object.assign({},M))}catch(x){console.error(x)}}
  // a set renamed in the script, on every scene of it: what's filed under its name here follows
  function setMoves(o){const U=v=>String(v||'').toUpperCase().trim();const now=new Set((o.scenes||[]).map(x=>U(x.loc)));const M={};
    const at={};for(const x of o.scenes||[])at[sdNum(x.num)]=x;
    for(const k in S){const s=S[k];if(s.src!=='sd'||s.cut||!s.sdv)continue;const a=U(s.sdv.set);if(!a||now.has(a))continue;const x=at[sdNum(k)];if(!x)continue;(M[a]=M[a]||new Set()).add(U(x.loc))}
    for(const a in M)if(M[a].size===1){const b=[...M[a]][0];if(b&&b!==a&&window.GroveLinks)try{GroveLinks.set(a,b)}catch(e){console.error(e)}}}
  function aside(k){if(!onDay(k)&&!hasShots(k)&&S[k].src==='sd'){removeScene(k);return}const t=S[k].src==='sd'?'Cut':'Added Here';let n=k+' ('+t+')',i=2;while(S[n])n=k+' ('+t+' '+(i++)+')';renameScene(k,n);moved({[k]:n});
    // its shots keep the number they were shot under
    if(S[n]){S[n].base='';delete S[n].pt;delete S[n].pts}}
  /* scene k was joined into scene t: t takes k's place on the schedule when it has none; on the same day the two strips become one;
     on two days the scene is split across them, each strip with its own shots and the length it had */
  function joinScene(k,t){k=String(k);t=String(t);const A=S[k],B=S[t];if(!A||!B||k===t)return;
    const rows=q=>{const L=[];for(const d in BOARD)(BOARD[d]||[]).forEach(r=>{if(r.t==='STRIP'&&String(r.sc)===q)L.push({d,r})});return L};
    const Rk=rows(k),Rt=rows(t);const shots=q=>Object.values((SEQ&&SEQ.shots)||{}).filter(x=>String(x.sc)===q).map(x=>x.id);const ik=shots(k),it=shots(t);
    const drop=r=>{for(const d in BOARD){const i=(BOARD[d]||[]).indexOf(r);if(i>=0)BOARD[d].splice(i,1)}};const num=typeof (Rt[0]||{r:{}}).r.sc==='number'?+t:t;
    if(Rk.length&&!Rt.length){Rk.forEach(x=>{x.r.sc=num});for(let i=BONE.length-1;i>=0;i--)if(String(BONE[i])===t)BONE.splice(i,1)}
    else if(Rk.length){const have=new Set(Rt.map(x=>x.d));const far=Rk.filter(x=>!have.has(x.d));Rk.filter(x=>have.has(x.d)).forEach(x=>{const m=Rt.find(y=>y.d===x.d);if(m&&m.r.pt)m.r.ids=[...new Set((m.r.ids||[]).concat(x.r.pt?x.r.ids||[]:ik))];drop(x.r)});
      if(far.length){if(Rt.length===1&&!Rt[0].r.pt)Object.assign(Rt[0].r,{pt:1,ids:it,e8:B.e8,jn:1});
        far.forEach(x=>Object.assign(x.r,{sc:num,pt:9,ids:x.r.pt?x.r.ids||[]:ik,e8:x.r.e8!=null?x.r.e8:A.e8,jn:1}));
        const all=rows(t).sort((p,q)=>p.d-q.d);all.forEach((x,i)=>{x.r.pt=i+1;x.r.n=all.length})}}
    for(let i=BONE.length-1;i>=0;i--)if(String(BONE[i])===k)BONE.splice(i,1);
    for(const id of ik)SEQ.shots[id].sc=t;for(const m of ['base','inc','wait','pos','lastP','lnh'])if(SEQ&&SEQ[m])delete SEQ[m][k];
    // what was entered by hand on the part stays, where the scene has nothing of its own; notes and setups add up
    for(const f of ['loc','block','blockLv','run','light','reh','adj','story'])if((B[f]==null||B[f]==='')&&A[f]!=null&&A[f]!=='')B[f]=A[f];
    if(A.setups!=null&&A.setups!=='')B.setups=(+B.setups||0)+(+A.setups||0);
    for(const f of ['notes','snote'])if(A[f]&&!String(B[f]||'').includes(A[f]))B[f]=[B[f],A[f]].filter(Boolean).join('\n');
    if((A.rigs||[]).length)B.rigs=[...new Set((B.rigs||[]).concat(A.rigs))];
    const sd=new Set(A.sdEls||[]);for(const id of A.els||[])if(!sd.has(id)&&!(B.els||[]).includes(id))B.els=(B.els||[]).concat(id);
    for(const f of ['risk','safe'])for(const t1 of A[f]||[])if(t1.src==='g'&&!(B[f]||[]).some(z=>z.id===t1.id))B[f]=(B[f]||[]).concat(t1);
    exJoin(A,B);
    if(A.gEd)B.gEd=Math.max(B.gEd||0,A.gEd);
    moved({[k]:t});
    delete S[k];delete SCRIPTS[k];if(String(selSc)===k)selSc=t}
  /* renames made in Script Desk (Dec 16, P10): o.ren = [{c, tc, from, to, at}] (c 'cast' or a category's name). The cast member
     keeps its number, actor and contacts; the element keeps its id, details and every link; a Featured Extra's or Background tag's
     people, casting and release follow. Applied once each (link.ren keeps what was taken in). */
  function applyRen(L,notes,lbl){if(!Array.isArray(L)||!L.length)return;const done=[];
    for(const r of L){if(!r||!r.from||!r.to)continue;
      if(r.c==='cast'){if(r.tc&&r.tc!=='cast')continue;const a=castKey(r.from),b=castKey(r.to);if(!a||!b||a===b)continue;
        const ka=Object.keys(CAST).find(k=>castKey(CAST[k].ch)===a);const kb=Object.keys(CAST).find(k=>castKey(CAST[k].ch)===b);
        if(ka!=null&&kb==null){CAST[ka].ch=b;delete CAST[ka].gch;done.push(a+' → '+b)}continue}
      if(r.tc&&r.tc!==r.c)continue;const c=cat(r.c);const e=elFind(c,r.from,false);if(!e||e.name.toLowerCase()===String(r.to).toLowerCase())continue;
      if(Object.values(EL).some(x=>x!==e&&x.cat===c&&x.name.toLowerCase()===String(r.to).toLowerCase()))continue;
      const was=e.name;e.name=String(r.to).trim();e.name=e.name[0].toUpperCase()+e.name.slice(1);delete e.gnm;done.push(was+' → '+e.name);
      try{if(window.GroveLinks)GroveLinks.elRenamed(e,was)}catch(x){console.error(x)}}
    if(done.length&&notes)notes.push((lbl||'Script Desk')+': renamed '+list(done))}

  /* ---- an element's Notes, its Used By and its Note in one scene, from Script Desk (IM11, IM12; Dec 27).
     In:    o.exn [{c, n, x}] the note on an element; x.exs [{c, n, ub:[{c, n}], x}] on each scene, the people already worked out.
     Kept:  EL[id].notes / S[sc].eld[id].ub, .n   what shows and prints
            EL[id].notesN / .ubN, .nN             Script Desk's, waiting beside one typed here
            EL[id].sdNt / S[sc].sdx[id] {ub, n}   what was last taken in. Script Desk sends nothing once it is cleared, so this tells it from never set.
     One typed here stays (settle), as a synopsis does. Whatever makes two elements, two scenes or two people one calls exMoved, exJoin or exPerson. */
  const exL=v=>String(v||'').split('\n').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
  const exKey=v=>Array.isArray(v)?[...new Set(v)].sort().join('|'):[...new Set(exL(v))].sort().join('\n');
  const exSame=(a,b)=>exKey(a||'')===exKey(b||'');
  // two of them as one: the people together, the notes one under the other, nothing twice
  const exBoth=(a,b)=>{if(Array.isArray(a)||Array.isArray(b))return [...new Set((a||[]).concat(b||[]))];if(!exKey(b))return a;if(!exKey(a))return b;const h=new Set(exL(a));const m=String(b).split('\n').filter(l=>{const k=l.replace(/\s+/g,' ').trim();return k&&!h.has(k)});return m.length?a+'\n'+m.join('\n'):a};
  function settle(cur,was,inc,wait){const own=!!exKey(cur)&&!exSame(cur,inc)&&!exSame(cur,was);
    if(own)return [cur,!exKey(inc)?null:wait!=null||!exSame(was,inc)?inc:null];
    return [exSame(was,inc)?cur:inc,null]}
  const exPut=(t,k,v)=>{if(v==null||!v.length)delete t[k];else t[k]=v};
  const exTidy=(s,f,id)=>{if(!s[f])return;if(s[f][id]&&!Object.keys(s[f][id]).length)delete s[f][id];if(!Object.keys(s[f]).length)delete s[f]};
  // what one record holds joins another's: a field the other has stays the other's
  function exInto(a,b){const o=Object.assign({},a,b);for(const k of ['n','ub'])if(a[k]!=null||b[k]!=null)exPut(o,k,exBoth(b[k],a[k]));return o}
  function exMoved(from,to){for(const sc in S)for(const f of ['eld','sdx']){const d=S[sc][f];if(!d||!d[from])continue;d[to]=exInto(d[from],d[to]||{});delete d[from]}exPerson('e:'+from,'e:'+to)}
  function exPerson(a,b){for(const sc in S)for(const f of ['eld','sdx']){const d=S[sc][f];for(const id in d||{})for(const k of ['ub','ubN'])if((d[id][k]||[]).includes(a))d[id][k]=[...new Set(d[id][k].map(r=>r===a?b:r))]}}
  // the notes of element e go with it to element k (its typed note is joined by whoever calls this)
  function exMerge(k,e){const w=exBoth(k.sdNt,e.sdNt);if(w)k.sdNt=w;if(e.notesN||k.notesN)k.notesN=exBoth(k.notesN||'',e.notesN||'')}
  function exJoin(A,B){for(const f of ['eld','sdx'])for(const id in A[f]||{}){B[f]=B[f]||{};B[f][id]=exInto(A[f][id],B[f][id]||{})}}
  const hasEx=o=>!!(o&&((o.exn||[]).length||(o.scenes||[]).some(x=>(x.exs||[]).length)));
  function exIn(o,names,fresh){const ch=new Set();const get=(c,n)=>{c=cat(c);n=String(n||'').trim();if(!n)return null;const e=elFind(c,n,false)||EL['sd'+hash(c+'|'+n.toLowerCase()).replace('.','_')]||Object.values(EL).find(x=>(x.al||[]).some(a=>a.c===c&&low(a.n)===low(n)));return e||null};
    // a person as this production has them, moved between Cast and Featured Extras or not
    const who=p=>{const k=names[castKey(p.n)],cast=k!=null&&CAST[k]?'c:'+k:null;if(p.c==='cast'&&cast)return cast;const e=(p.c!=='cast'&&get(p.c,p.n))||Object.values(EL).find(x=>(x.cat==='Featured Extras'||x.cat==='Background')&&castKey(x.name)===castKey(p.n));return e?'e:'+e.id:cast};
    const N={};for(const r of o.exn||[]){const e=get(r.c,r.n);if(e&&r.x)N[e.id]=exBoth(N[e.id]||'',String(r.x))}
    // an element Script Desk no longer tags keeps what it has here
    for(const id of fresh){const e=EL[id];if(!e)continue;const inc=N[id]||'';if(!inc&&!e.sdNt&&!e.notesN)continue;const [v,w]=settle(e.notes||'',e.sdNt||'',inc,e.notesN);
      if(v!==(e.notes||''))e.notes=v;exPut(e,'notesN',w);exPut(e,'sdNt',inc)}
    for(const x of o.scenes||[]){const n=sdNum(x.num),s=S[n];if(!s||s.src!=='sd')continue;
      // a part an element went to with a split: what was noted for it goes along
      if(s.base)for(const id of s.els||[]){if((s.eld||{})[id]||(s.sdx||{})[id])continue;const q=Object.keys(S).find(k=>k!==n&&S[k].src==='sd'&&(S[k].base||k)===s.base&&!(S[k].els||[]).includes(id)&&((S[k].eld||{})[id]||(S[k].sdx||{})[id]));if(q==null)continue;
        for(const f of ['eld','sdx'])if((S[q][f]||{})[id]){(s[f]=s[f]||{})[id]=S[q][f][id];delete S[q][f][id];exTidy(S[q],f,id)}}
      const M={};for(const r of x.exs||[]){const e=get(r.c,r.n);if(!e)continue;const m=M[e.id]=M[e.id]||{ub:[],n:''};m.ub=exBoth(m.ub,(r.ub||[]).map(who).filter(Boolean));if(r.x)m.n=exBoth(m.n,String(r.x))}
      for(const id of s.sdEls||[]){const inc=M[id]||{ub:[],n:''},was=(s.sdx||{})[id]||{},t=Object.assign({},(s.eld||{})[id]);if(!M[id]&&!was.n&&!was.ub&&!t.nN&&!t.ubN)continue;const j=JSON.stringify([t.ub||[],t.n||'']);
        for(const k of ['ub','n']){const z=k==='ub'?[]:'';const [v,w]=settle(t[k]||z,was[k]||z,inc[k],t[k+'N']);exPut(t,k,v);exPut(t,k+'N',w)}
        s.eld=s.eld||{};s.eld[id]=t;exTidy(s,'eld',id);const b={};exPut(b,'ub',inc.ub);exPut(b,'n',inc.n);s.sdx=s.sdx||{};s.sdx[id]=b;exTidy(s,'sdx',id);
        if(j!==JSON.stringify([t.ub||[],t.n||'']))ch.add(n)}}
    return ch}

  /* A draft that was reviewed before it came in (rec 54, grove-draft.js). GroveSD.decide(D, fn) runs fn (which takes the draft in) with
     D = {pair:{sid: the scene here}, keep:[cut scenes that stay], f:{scene: [what was ignored: head, syn, e8, cast, text]}, look: gets at = {number before: number now}}, scenes named by
     the number they had before. What is ignored is put back after the merge; s.sdv holds the draft's own value, so it isn't asked again.
     Scenes ignored for good on a Script Desk link are PROD.sd.no (their ids). */
  let DEC=null;function decide(D,fn){const was=DEC;DEC=D;try{return fn()}finally{DEC=was}}
  const HEADF=['ie','dn','set','mods','story','rel'];
  const cues=t=>{const R=new Set();if(t&&window.GroveLined){SCRIPTS.__q={text:t};try{for(const l of GroveLined.lines('__q'))if(l.k==='chr')R.add(castKey(l.t.replace(/\s+CONT['’]?D\.?\s*$/i,'')))}finally{delete SCRIPTS.__q}}return R};
  function merge(o,lbl){lbl=lbl||'Script Desk';const D=DEC,fdi=o.kind==='fd-import';const B0={},T0={};
    {const no=new Set(((typeof PROD!=='undefined'&&PROD&&PROD.sd)||{}).no||[]);if(no.size)o=Object.assign({},o,{scenes:(o.scenes||[]).filter(x=>!no.has(x.sid))})}
    if(D)for(const k in S){S[k]._rk=k;B0[k]=JSON.parse(JSON.stringify(S[k]));if(SCRIPTS[k])T0[k]=JSON.parse(JSON.stringify(SCRIPTS[k]))}
    const noPg=[];const out={notes:[],removed:false};const added=[],upd=[],cut=[],held=[],castGone=[],moved=[],elGone=[];
    foldCats();if(window.GroveHire)o=GroveHire.applyMoves(o);applyRen(o.ren,out.notes,lbl);
    // a name changed here and not yet taken in by Script Desk: its old name still finds the same cast member
    const names={};for(const k in CAST)if(CAST[k].gch)names[castKey(CAST[k].gch.from)]=+k;for(const k in CAST)names[castKey(CAST[k].ch)]=+k;
    {const sdCast=new Set();for(const x of o.scenes||[])for(const nm of x.cast||[])sdCast.add(castKey(nm));for(const k in CAST)if(CAST[k].gch&&sdCast.has(castKey(CAST[k].ch)))delete CAST[k].gch;
     const sdEls=new Set();for(const x of o.scenes||[])for(const [c,items] of (x.bd||[]))for(const it of items||[])sdEls.add(cat(c)+'|'+String(it).trim().toLowerCase());for(const id in EL){const e=EL[id];if(e.gnm&&sdEls.has(e.cat+'|'+e.name.toLowerCase()))delete e.gnm}}
    const nextId=castNext;
    const seen=new Set(),off=new Set(),fresh=new Set();const inc=new Set();const sdMin=new Set(),kidEls=new Set();// kidEls: children tagged as Featured Extras or Background
    const hadText=Object.keys(SCRIPTS).some(k=>(SCRIPTS[k]||{}).text);
    matchScenes(o,out.notes,lbl);
    setMoves(o);
    /* pages as sent, in eighths. A decimal (1.5) is the nearest eighth; a scene that comes with none keeps the length it has here, and
       says so in Review Changes */
    const pgE8=(x,n)=>{const v=String(x.pages??'').trim();let e=parsePages(v);if(e==null&&/^\d*\.\d+$/.test(v))e=Math.max(1,Math.round(+v*8));if(e)return e;if(x.pt)return 0;noPg.push(n);return (S[n]&&S[n].e8)||1};
    for(const x of o.scenes||[]){let n=sdNum(x.num);if(!n)continue;
      seen.add(n);
      const ie=((x.ie||'INT').replace(/\./g,'').replace(/\s/g,'')||'INT').replace('EXT/INT','INT/EXT');
      const cast=[...new Set((x.cast||[]).map(nm=>{const k=castKey(nm);if(!k)return null;if(!names[k]){const id=nextId(k);CAST[id]={ch:k,actor:'',hs:1};names[k]=id}CAST[names[k]].sd=true;return names[k]}).filter(Boolean))].sort((a,b)=>a-b);
      for(const nm of x.minors||[]){const k=castKey(nm);if(names[k]){CAST[names[k]].minor=true;CAST[names[k]].minSd=1;sdMin.add(names[k])}
        else kidEls.add(k)}
      const pgS=String(x.pg||'').trim(),pgE=String(x.pgEnd||'').trim();
      // what Script Desk says now. Old copies sent the raw words after the set ("NIGHT (FLASHBACK)"): read them the same way
      let tod=String(x.tod||'').toUpperCase(),mods=Array.isArray(x.mods)?x.mods.slice():null,rel=x.rel||'';
      if(!mods&&window.GroveSlug){const p=GroveSlug.parseHead('INT. X - '+tod);tod=p.tod;mods=p.mods;rel=p.rel}
      const sd={pg:pgS?(pgE&&pgE!==pgS?pgS+'-'+pgE:pgS):(S[n]?S[n].pg:''),ie,dn:tod||(S[n]&&S[n].dn)||'DAY',set:String(x.loc||'').toUpperCase(),syn:x.syn||'',e8:pgE8(x,n),
        mods:mods||[],story:String(x.sday||''),rel,ask:!!x.ask,of:x.of?sdNum(x.of):'',part:x.part||'',base:x.pt?sdNum(x.base||x.of||''):'',pt:+x.pt||0,pts:+x.pts||0,once:x.once?1:0,tods:(x.tods||[]).length>1?x.tods.slice():null};
      let s=S[n],prev=[];
      // a Final Draft file or PDF never carries a synopsis or (usually) a script day: what's here stays
      if(fdi){const v=s&&(s.sdv||s);sd.syn=v&&v.syn||'';if(!sd.story)sd.story=v&&v.story||''}
      // the first import over a Script Desk link: what was tagged there is this production's own from now on
      if(s&&!s.fdx!==!fdi){if(fdi){if(s.sdi&&!s.sdc)s.sdEls=[];s.fdx=1}else delete s.fdx}
      if(s){prev=s.sdEls||(s.src==='sd'?(s.els||[]).slice():[]);const chg=takeF(s,sd,x,n);delete s.cut;const cast0=(s.cast||[]).slice();
        if(chg.length||JSON.stringify(s.cast)!==JSON.stringify(cast)){upd.push(n);
          // a scene she has already worked on (on a day, shot, or edited here) gets a quiet marker of what changed
          if(chg.length&&(onDay(n)||hasShots(n)||s.gEd))s.sdChg=[...new Set((s.sdChg||[]).concat(chg))]}
        // an imported draft has nowhere else to change its cast: what was changed here stays, and only what the new draft changed is applied
        if(PROD.sd&&PROD.sd.kind==='fd'){let p0=s.sdc;if(!p0){const q=cues((SCRIPTS[n]||{}).text);p0=(s.cast||[]).filter(k=>CAST[k]&&q.has(castKey(CAST[k].ch)))}s.sdc=cast.slice();if(p0){const gone=p0.filter(k=>!cast.includes(k));s.cast=[...new Set(s.cast.filter(k=>!gone.includes(k)).concat(cast.filter(k=>!p0.includes(k))))].sort((a,b)=>a-b)}else s.cast=cast}
        else{s.cast=cast;delete s.sdc}
        // someone taken off the scene comes off its shots (SP35)
        {const off=cast0.filter(k=>!s.cast.includes(k));if(off.length&&typeof shotCastOff==='function')shotCastOff(n,off)}}
      else{s=S[n]=mk(Object.assign({},sd,{src:'sd',cast,loc:'',d:{}}));s.sdv=JSON.parse(JSON.stringify(sd));if(PROD.sd&&PROD.sd.kind==='fd')s.sdc=cast.slice();if(fdi)s.fdx=1;BONE.push(n);added.push(n)}
      s.src='sd';if(x.key)s.sdk=x.key;if(x.sid)s.sdi=x.sid;s.sdHd=x.hdEd||0;if(x.hdEd&&x.inh===false)s.hdn=1;
      // special scenes / safety flags: Script Desk's list as sent (theirs from now on); tags made in The Grove that
      // Script Desk hasn't taken in yet stay (src 'g', see grove-special.js)
      if(Array.isArray(x.risk)||Array.isArray(x.safe)){const gone=new Set((s.ssx||[]).concat(o.needsGone||[]));const sdIds=new Set();
        for(const f of ['risk','safe']){const sdL=(x[f]||[]).map(t=>Object.assign({},t,{src:'sd'}));sdL.forEach(t=>sdIds.add(t.id));const pend=(s[f]||[]).filter(t=>t.src==='g');const out=[];
          for(const t of sdL){if(gone.has(t.id))continue;const p=pend.find(y=>y.id===t.id);out.push(p&&(p.ed||0)>(t.gEd||0)?p:t)}
          for(const p of pend)if(!sdL.some(t=>t.id===p.id))out.push(p);
          const was=JSON.stringify(s[f]||[]);if(out.length)s[f]=out;else delete s[f];if(was!==JSON.stringify(s[f]||[])&&!upd.includes(n)&&!added.includes(n))upd.push(n)}
        if(s.ssx){s.ssx=s.ssx.filter(id=>sdIds.has(id));if(!s.ssx.length)delete s.ssx}}
      // what Script Desk tags in this scene now, with each element's linked elements
      // (what was taken off here stays off until Script Desk's copy no longer has it: s.rmd)
      const rm=s.rmd||[],offHere=(c,n)=>rm.some(r=>r.c===c&&low(r.n)===low(n)),rmIn=new Set();
      const now=[];const take=e=>{if(e&&!now.includes(e.id)){now.push(e.id);fresh.add(e.id)}return e};
      for(const [c,items] of (x.bd||[]))for(const it of (items||[])){inc.add(cat(c)+'|'+low(it));if(offHere(cat(c),it)){rmIn.add(cat(c)+'|'+low(it));continue}
        const e=take(sdEl(cat(c),it));if(e)for(const l of e.links||[]){if(offHere(l.cat,l.name)){rmIn.add(l.cat+'|'+low(l.name));continue}take(sdEl(l.cat,l.name))}}
      if(rm.length){s.rmd=rm.filter(r=>rmIn.has(r.c+'|'+low(r.n)));if(!s.rmd.length)delete s.rmd}
      const before=(s.els||[]).join('|');
      // on the scene by hand before it was ever tagged in the script (s.hEls): it stays when that tag goes
      {const h=new Set((s.hEls||[]).filter(id=>(s.els||[]).includes(id)));for(const id of now)if((s.els||[]).includes(id)&&!prev.includes(id))h.add(id);if(h.size)s.hEls=[...h];else delete s.hEls}
      const mineEl=id=>(s.hEls||[]).includes(id);
      s.els=(s.els||[]).filter(id=>!prev.includes(id)||now.includes(id)||mineEl(id));for(const id of now)if(!s.els.includes(id))s.els.push(id);
      for(const id of prev)if(!now.includes(id)&&!mineEl(id))off.add(id);s.sdEls=now;syncD(n);
      if(before!==s.els.join('|')&&!upd.includes(n)&&!added.includes(n))upd.push(n);
      // scenes whose words changed, by the draft they changed in (dr) and when: Sides mark those pages and no others
      const t9=SCRIPTS[n]&&SCRIPTS[n].text,ch9=t9&&x.text&&t9!==x.text||x.text&&!t9&&hadText?{dr:String(o.draft||''),at:Date.now()}:(SCRIPTS[n]||{}).ch;
      SCRIPTS[n]={...(ch9?{ch:ch9}:{}),brk:x.pgBreaks||null,text:x.text||'',tags:(x.bd||[]).flatMap(([c,items])=>(items||[]).map(it=>[it,cat(c)]))};if((x.cl||[]).length)SCRIPTS[n].cl=x.cl}
    // scenes no longer in the script
    for(const k of Object.keys(S)){const s=S[k];if(s.src!=='sd'||seen.has(sdNum(k))||s.cut)continue;
      if(D&&(D.keep||[]).includes(s._rk)){s.src='hand';delete s.sdEls;continue}
      if(!onDay(k)&&!hasShots(k)){for(const id of s.sdEls||s.els||[])if(!(s.hEls||[]).includes(id))off.add(id);removeScene(k);cut.push(k)}else{s.cut=true;held.push(k)}}
    // what was ignored in the review goes back as it was
    if(D){for(const k in S){const rk=S[k]._rk;if(rk==null)continue;for(const f of (D.f||{})[rk]||[]){const b=B0[rk];if(!b)continue;
          if(f==='text'){if(T0[rk])SCRIPTS[k]=T0[rk];continue}for(const g of f==='head'?HEADF:[f]){if(b[g]===undefined)delete S[k][g];else S[k][g]=JSON.parse(JSON.stringify(b[g]))}if(f==='head')S[k].gEd=Date.now()}}
      if(D.look){D.look.at={};for(const k in S)if(S[k]._rk!=null)D.look.at[S[k]._rk]=k}
      for(const k in S)delete S[k]._rk}
    // a merge Script Desk has taken in needs no remembering
    for(const e of Object.values(EL))if(e.al){e.al=e.al.filter(a=>inc.has(a.c+'|'+low(a.n)));if(!e.al.length)delete e.al}
    // a minor flag Script Desk set and no longer sends comes off (one set here stays)
    for(const k in CAST)if(CAST[k].minSd&&!sdMin.has(+k)){delete CAST[k].minor;delete CAST[k].minSd}
    for(const e of Object.values(EL)){if(e.cat!=='Featured Extras'&&e.cat!=='Background')continue;if(kidEls.has(castKey(e.name))){e.minor=true;e.minSd=1}else if(e.minSd){delete e.minor;delete e.minSd}}
    tidy(off,fresh,castGone,moved,elGone);
    // a file has no notes or people on its elements: what's here stays
    if(!fdi&&!(PROD.sd&&PROD.sd.kind==='fd'))for(const n of exIn(o,names,fresh))if(!upd.includes(n)&&!added.includes(n))upd.push(n);
    const rl=reletter();if(rl.length)out.notes.push(lbl+': shots renamed '+list(rl));
    for(const k in SUGC)delete SUGC[k];elMerges=null;
    if(added.length)out.notes.push(lbl+': new scene'+(added.length>1?'s ':' ')+list(added));
    if(upd.length)out.notes.push(lbl+': scene'+(upd.length>1?'s ':' ')+list(upd)+' updated');
    {const L=[...new Set(noPg)].filter(k=>S[k]);if(L.length)out.notes.push(lbl+': no page count came with scene'+(L.length>1?'s ':' ')+list(L))}
    if(cut.length)out.notes.push(lbl+': scene'+(cut.length>1?'s ':' ')+list(cut)+' cut');
    if(held.length)out.notes.push(lbl+': scene'+(held.length>1?'s ':' ')+list(held)+' cut, still on the schedule');
    if(moved.length)out.notes.push(lbl+': moved '+list(moved));
    if(castGone.length)out.notes.push(lbl+': cast removed: '+list(castGone));
    if(elGone.length)out.notes.push(lbl+': elements removed: '+list(elGone));
    out.removed=!!(cut.length||castGone.length||moved.length||elGone.length);return out}

  // cast and elements Script Desk no longer tags anywhere. off = elements that just came off scenes,
  function elFollow(a,b){try{const h=GroveBoard.handle();if(h)for(const r of h.all())if((r.t==='nd'||r.t==='clc')&&r.d&&r.d.el===a)h.put(r.id,{t:r.t,ar:r.ar,w:r.w,d:Object.assign({},r.d,{el:b})})}catch(x){console.error(x)}}
  window.GroveElFollow=elFollow;
  // fresh = elements Script Desk tags now (a re-categorized element hands its details to its new self)
  function tidy(off,fresh,castGone,moved,elGone){
    const used=new Set();for(const k in S)for(const c of S[k].cast||[])used.add(String(c));
    for(const k of Object.keys(CAST)){const c=CAST[k];if(!c.sd||used.has(String(k)))continue;
      const dp=Object.values(EL).find(e=>e.cat==='Featured Extras'&&castKey(e.name)===castKey(c.ch));
      if(dp){exPerson('c:'+k,'e:'+dp.id);const t=[c.actor&&'Actor: '+c.actor,c.agent&&'Agent: '+c.agent].filter(Boolean).join(' · ');if(t&&!String(dp.notes||'').includes(t))dp.notes=(dp.notes?dp.notes+'\n':'')+t;
        if(c.av&&c.av.length&&!(dp.av&&dp.av.length))dp.av=c.av;moved.push(c.ch+' to Featured Extras');try{if(window.GroveLinks)GroveLinks.castToDp(k,dp.name);if(window.GroveHire)GroveHire.budget('c',k,c.ch,dp.name,c.actor)}catch(x){console.error(x)}}
      else castGone.push(c.ch);
      delete CAST[k];if(String(castSel)===String(k))castSel=null}
    // elements left in no scene
    for(const id of off){const e=EL[id];if(!e||elScenes(id).length)continue;
      // a Featured Extra Script Desk made Cast: the person goes with them
      if(e.cat==='Featured Extras'){const ck=Object.keys(CAST).find(k=>castKey(CAST[k].ch)===castKey(e.name));if(ck!=null){if(!CAST[ck].actor)try{CAST[ck].actor=GrovePeople.dpPP(e.name).name||''}catch(x){}moved.push(e.name+' to Cast');exPerson('e:'+id,'c:'+ck);CAST[ck].hire='dp';delete CAST[ck].hs;try{GroveLinks.dpToCast(e.name,ck);GroveHire.budget('d',ck,e.name,CAST[ck].ch,CAST[ck].actor)}catch(x){console.error(x)}delete EL[id];if(elSel===id)elSel=null;continue}}
      const to=[...fresh].map(x=>EL[x]).find(t=>t&&t.id!==id&&t.cat!==e.cat&&(low(t.name)===low(e.name)||e.gnm&&low(t.name)===low(e.gnm.from)));
      // renamed here and moved there before Script Desk took the new name in: the new name goes along
      if(to&&e.gnm&&!to.gnm&&low(to.name)!==low(e.name)){to.name=e.name;to.gnm=e.gnm;for(const k in S)if((S[k].els||[]).includes(to.id))syncD(k)}
      // what follows this element (a need, a clearance) follows it to its new category (BD64)
      if(to){elFollow(id,to.id);exMoved(id,to.id);exMerge(to,e)}
      if(to){if((to.qty||1)===1&&(e.qty||1)>1)to.qty=e.qty;to.f=Object.assign({},e.f||{},to.f||{});to.cont=Object.assign({},e.cont||{},to.cont||{});
        if(e.notes)to.notes=exBoth(to.notes||'',e.notes);if(e.av&&e.av.length&&!(to.av&&to.av.length))to.av=e.av;if((e.links||[]).length&&!(to.links||[]).length)to.links=e.links;
        if(e.cat!=='Featured Extras')moved.push(e.name+' to '+to.cat)}
      else elGone.push(e.name);
      delete EL[id];if(elSel===id)elSel=null}
  }

  // take a scene out of the production entirely (schedule, boneyard, script, its shots)
  function removeScene(k){k=String(k);const ids=Object.keys((SEQ&&SEQ.shots)||{}).filter(id=>String(SEQ.shots[id].sc)===k);try{if(window.GroveLinks)GroveLinks.sceneGone(k,ids)}catch(x){console.error(x)}
    for(const d in BOARD){const L=BOARD[d]||[];for(let i=L.length-1;i>=0;i--)if(L[i].t==='STRIP'&&String(L[i].sc)===k)L.splice(i,1)}
    for(let i=BONE.length-1;i>=0;i--)if(String(BONE[i])===k)BONE.splice(i,1);
    for(const id in (SEQ&&SEQ.shots)||{})if(String(SEQ.shots[id].sc)===k)delete SEQ.shots[id];
    delete S[k];delete SCRIPTS[k];if(String(selSc)===k)selSc=null;MSEL.splice(0,MSEL.length,...MSEL.filter(x=>String(x)!==k))}

  // ---- a scene cut in Script Desk that was already scheduled or shot: remove it, or keep it as entered by hand
  const cutLbl=()=>typeof PROD!=='undefined'&&PROD&&PROD.sd&&PROD.sd.kind==='fd'?'Cut from the new draft':'Cut in Script Desk';
  function cutRemove(k){const s=S[k];const off=new Set(s?(s.sdEls||s.els||[]):[]);removeScene(k);const n=[[],[],[]];tidy(off,new Set(),...n);elMerges=null;render();saveSoon()}
  function cutKeep(k){const s=S[k];if(!s)return;delete s.cut;s.src='hand';delete s.sdEls;render();saveSoon()}
  {const _sr=stripRow;stripRow=function(r,d,f,i){const h=_sr(r,d,f,i);const s=S[r.sc];return s&&s.cut?h.replace('<div class="set">','<div class="set"><span class="cutmk">'+cutLbl()+'</span>'):h}}
  {const _rp=renderPanel;renderPanel=function(E){_rp(E);const s=selSc&&S[selSc];if(!s||!s.cut||selB||selDay)return;const pp=document.getElementById('pp');const hd=pp&&pp.querySelector('.phd');if(!hd)return;
    const K=String(selSc).replace(/'/g,"\\'");const sh=hasShots(selSc);const box=document.createElement('div');box.className='sec cutsec';
    box.innerHTML=`<b>${cutLbl()}</b><div class="cutb"><button class="btn danger" onclick="GroveSD.cutRemove('${K}')">${sh?'Remove scene and its shots':'Remove scene'}</button><button class="btn" onclick="GroveSD.cutKeep('${K}')">Keep</button></div>`;hd.after(box)}}
  // ---- cast members can be deleted here unless Script Desk tags them (then they're untagged in Script Desk)
  function delCast(k){for(const sc in S){const s=S[sc];if((s.cast||[]).includes(+k))s.cast=s.cast.filter(x=>x!==+k)}delete CAST[k];castSel=null;render()}
  const fdOn=()=>typeof PROD!=='undefined'&&PROD&&PROD.sd&&PROD.sd.kind==='fd';
  {const _cp=castPanel;castPanel=function(){const h=_cp();const k=castSel;if(!h||!CAST[k])return h;
    if(fdOn()&&CAST[k].sd)return h+`<div class="sec"><b>From the imported script</b><div class="cutb"><button class="btn sm" onclick="GroveBoard.castAs('${k}','dp')">Make Featured Extra</button><button class="btn sm" onclick="if(this.dataset.ok){GroveBoard.castAs('${k}','x')}else{this.dataset.ok=1;this.textContent='Confirm: not a character'}">Not a character</button></div></div>`;
    if(castScenes(k).some(sc=>S[sc].src==='sd'))return h;
    return h+`<div class="sec"><button class="btn sm danger" onclick="if(this.dataset.ok){GroveSD.delCast('${k}')}else{this.dataset.ok=1;this.textContent='Confirm: remove from every scene'}">Delete cast member</button></div>`}}
  {const st=document.createElement('style');st.textContent=`.cutmk{display:inline-block;background:#111;color:#fff;font-size:9.5px;font-weight:700;text-transform:capitalize;padding:1px 5px;border-radius:3px;margin-right:6px;vertical-align:1px}
    .cutsec{background:#fff4ec;border-left:4px solid #bd5103}.cutb{display:flex;gap:8px;margin-top:8px}`;document.head.appendChild(st)}

  // a Featured Extra made from imported cast can go back to Cast
  {const _ep=elPanel;elPanel=function(){const h=_ep();const e=EL[elSel];if(!h||!e||e.cat!=='Featured Extras'||!fdOn())return h;
    const key=GroveBoard.fdKey(e.name);if(((PROD.fdc||{})[key])!=='dp')return h;
    return h+`<div class="sec"><button class="btn sm" onclick="GroveBoard.castAs('${key.replace(/'/g,"\\'")}',null)">Move back to Cast</button></div>`}}

  // ---- heading fixes made here go back to Script Desk (one record, Dec 16), with this production's strip colors.
  /* where changes for Script Desk are left: the linker's own account (g_<script>), and, when the script is a team project's,
     with the project too (projects/{p}/drafts/{home}/lk/g, GS34), so a teammate's change arrives without the linker. Script Desk
     reads both the same way. A person who can't edit that project leaves nothing there; their change stays in the production. */
  const shut={};
  function refs(){const L=typeof PROD!=='undefined'&&PROD&&PROD.sd||(()=>{try{return ((GroveShell.handle().get('link')||{}).d||{}).sd}catch(x){return null}})();const U=CFAccount.user&&CFAccount.user();if(!L||!L.id||L.kind==='fd'||!U)return [];const o=[];
    const col=(L.by===U.uid||!L.by)&&CFAccount.collection('scriptdesk');if(col)o.push(col.doc('g_'+L.id));
    try{const h=GroveBoard.handle()||GroveShell.handle(),r=h&&h.get('sdsrc'),d=r&&r.d,pj=d&&d.id===L.id&&d.o&&d.o.pj;if(pj&&pj.p&&pj.d&&h.canEdit(['sched','seq'])){const at=`projects/${pj.p}/drafts/${pj.d}/lk/g`;if(!shut[at])o.push(Object.assign(CFAccount.db().doc(at),{_at:at}))}}catch(x){}
    return o}
  /* one script can feed two productions (SP112): beside the shared fields, each production's own changes stand under pr.<its id>, so neither
     wipes the other's. Script Desk reads the shared fields until its half is built (its Prompt 10); then only pr */
  const mineOnly=body=>{const h=GroveBoard.handle()||(window.GroveShell&&GroveShell.handle()),o={};if(h&&/^[A-Za-z0-9_-]+$/.test(h.id))for(const k in body)o[`pr.${h.id}.${k}`]=body[k];return o};
  // each part of the body replaces what was there (an old heading or flag never lingers)
  function leave(body){return Promise.all(refs().map(r=>r.set({kind:'g'},{merge:true}).then(()=>r.update(Object.assign({},body,mineOnly(body)))).catch(e=>{if(r._at&&e&&e.code==='permission-denied'){shut[r._at]=1;return}throw e})))}
  const sdCat=c=>{const C=(typeof ECATS!=='undefined'?ECATS:[]).find(x=>x.name===c)||{};return c==='Featured Extras'?'Day Players':(C.sdn&&C.sdn[0])||c};
  let lastOut='';
  function out(){try{if(typeof PROD==='undefined'||!PROD||!PROD.sd||PROD.sd.kind==='fd'||!PROD.sd.id||SCN)return;const R=refs();if(!R.length)return;const h={};
    // GS35: each heading says which scene it is by Script Desk's stable id (sid), so a new draft's keys don't matter
    for(const k in S){const s=S[k];if(s.src!=='sd'||!(s.sdk||s.sdi)||!s.gEd||s.gEd<=(s.sdHd||0))continue;
      h[s.sdk||s.sdi]=Object.assign({ie:s.ie||'',set:s.set||'',tod:s.dn==='CONTINUOUS'?'':(s.dn||''),mods:s.mods||[],sday:s.story||'',ed:s.gEd},s.sdi?{sid:s.sdi}:{})}
    // someone who can't see a part of the production never sends that part as if it were empty
    const hh=GroveBoard.handle(),sees=a=>!hh||hh.canSee(a);const body={h};if(sees('sched'))body.sc={cols:SC.cols,rows:SC.rows,cell:SC.cell};
    // rec 53: tagged elements taken off here ({scene, category, name}), and names merged into another
    {const rm=[];for(const k in S)for(const r of S[k].rmd||[])rm.push(Object.assign({k:S[k].sdk||'',num:k,c:sdCat(r.c),n:r.n,at:r.at||0},S[k].sdi?{sid:S[k].sdi}:{}));body.rm=rm;
      const mg=[];for(const e of Object.values(EL))for(const a of e.al||[])mg.push({c:sdCat(a.c),from:a.n,to:e.name,at:a.at||0});body.mrg=mg}
    // names changed here on Script Desk cast and elements (P10): Script Desk renames them the same way
    {const ren=[];for(const k in CAST){const c=CAST[k];if(c.gch&&c.gch.from)ren.push({c:'cast',from:c.gch.from,to:c.ch,at:c.gch.at||0})}
      for(const id in EL){const e=EL[id];if(!e.gnm||!e.gnm.from)continue;ren.push({c:sdCat(e.cat),from:e.gnm.from,to:e.name,at:e.gnm.at||0})}
      if(window.GroveHire)ren.push(...GroveHire.movesOut());body.ren=ren}if(sees('clear')&&window.GroveClear&&GroveClear.sdOut){try{Object.assign(body,GroveClear.sdOut())}catch(x){}}
    // characters whose actor is under 18 (People › Minor) go to Script Desk as minors
    if(sees('people'))try{const h=hh;const mn=[];if(h)for(const r of h.all('pp')){const p=r.d||{};if(p.kind==='cast'&&p.minor&&p.ck&&CAST[p.ck])mn.push(CAST[p.ck].ch);if(p.kind==='dp'&&p.minor&&p.role&&Object.values(EL).some(e=>e.cat==='Featured Extras'&&e.name.toLowerCase()===String(p.role).toLowerCase()))mn.push(p.role)}body.mn=mn}catch(x){}
    const j=R.length+R.map(r=>r.path).join()+JSON.stringify(body);if(j===lastOut)return;lastOut=j;
    leave(JSON.parse(JSON.stringify(body))).catch(()=>{lastOut=''})}catch(e){console.warn('script desk out',e)}}
  // a heading field changed here: remember when, so the newer edit wins on both sides
  const HK=['ie','dn','set','mods','story'];
  {const _ss=setS;setS=function(sc,k,v){const s=S[sc];if(s&&HK.includes(k)){s.gEd=Date.now();if(k==='dn'){delete s.ask;if(v!==s.dn)s.hdn=1}}return _ss.apply(this,arguments)}}
  {const _st=setSet;setSet=function(sc){const s=S[sc];if(s)s.gEd=Date.now();return _st.apply(this,arguments)}}

  // ---- on screen: heading tags on strips and in the scene panel; the quiet "changed in Script Desk" marker; the time of day to check
  const ML=m=>window.GroveSlug?GroveSlug.modLabel(m):m;const esc2=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  {const _sr=stripRow;stripRow=function(r,d,f,i){let h=_sr(r,d,f,i);const s=S[r.sc];if(!s)return h;
    const sym=window.GroveHdSym?GroveHdSym.row(s.mods):'';const dot=s.sdChg&&s.sdChg.length?'<span class="sdchg" title="Changed in Script Desk: '+esc2(s.sdChg.join(', '))+'"></span>':'';
    if(dot)h=h.replace('<div class="set">','<div class="set">'+dot);return sym?h.replace(/(<div class="set">[\s\S]*?)(<\/div>)/,(x,a,b)=>a+sym+b):h}}
  {const _br=boneRow;boneRow=function(sc,f){const h=_br(sc,f);const s=S[sc];if(!s)return h;const sym=window.GroveHdSym?GroveHdSym.row(s.mods):'';const dot=s.sdChg&&s.sdChg.length?'<span class="sdchg"></span>':'';
    let o=h;if(dot)o=o.replace(/(<td class="bnset" [^>]*>)/,(x,a)=>a+dot);if(sym)o=o.replace(/(<td class="bnset" [^>]*>[\s\S]*?<\/b>)/,(x,a)=>a+sym);return o}}
  function modsSet(sc,list){setS(sc,'mods',list)}
  {const _rp=renderPanel;renderPanel=function(E){_rp(E);const s=selSc&&S[selSc];if(!s||selB||selDay)return;const pp=document.getElementById('pp');const hd=pp&&pp.querySelector('.phd');if(!hd||pp.querySelector('.hdsec'))return;
    const K=String(selSc).replace(/'/g,"\\'");const mods=s.mods||[];const left=(window.GroveSlug?GroveSlug.MODS:[]).filter(m=>!mods.includes(m));
    const box=document.createElement('div');box.className='sec hdsec';
    box.innerHTML=(s.sdChg&&s.sdChg.length?`<div class="sdchgbox"><span><b>Changed in Script Desk</b> · ${esc2(s.sdChg.join(', '))}</span><button class="btn sm" onclick="GroveSD.seen('${K}')">OK</button></div>`:'')
      +`<div class="f"><label>Heading tags</label><div class="hdchips">${mods.map((m,i)=>`<span class="chip">${esc2(ML(m))}<button aria-label="Remove ${esc2(ML(m))}" onclick="GroveSD.modRm('${K}',${i})">✕</button></span>`).join('')}<input class="hdadd" list="hdModL" placeholder="+ Flashback, Montage…" aria-label="Add a heading tag" oninput="if(!event.inputType||event.inputType==='insertReplacementText')GroveSD.modPick('${K}',this)" onkeydown="if(event.key==='Enter'){event.preventDefault();GroveSD.modAdd('${K}',this.value)}"><datalist id="hdModL">${left.map(m=>`<option value="${esc2(ML(m))}">`).join('')}</datalist></div></div>`;
    const g3=pp.querySelector('.sec .g3');if(g3){box.className='hdsec';box.style.marginTop='10px';g3.closest('.sec').appendChild(box)}else hd.after(box);
    if(s.ask){const dn=[...pp.querySelectorAll('select')].find(x=>/'dn'/.test(x.getAttribute('onchange')||''));if(dn)dn.classList.add('hdask')}}}
  function modAdd(sc,v){const m=String(v||'').replace(/\s+/g,' ').trim().toUpperCase();const s=S[sc];if(!m||!s)return;const L=(s.mods||[]).slice();if(!L.includes(m))L.push(m);modsSet(sc,L)}
  // a tag is added on Return, or when a suggestion is picked from the list (never from half-typed text left behind)
  function modPick(sc,el){const v=String(el.value||'').trim().toUpperCase();if(v&&(window.GroveSlug?GroveSlug.MODS:[]).includes(v))modAdd(sc,v)}
  function modRm(sc,i){const s=S[sc];if(!s)return;modsSet(sc,(s.mods||[]).filter((x,j)=>j!==i))}
  // what Script Desk has for a scene's synopsis, beside the one typed here: ✦ uses it, ✕ keeps hers and isn't asked again
  function synBox(sc){const s=S[sc];if(!s||!s.synN)return '';const K=esc2(String(sc).replace(/'/g,"\\'"));return `<div class="csug" data-syn="1"><button class="cacc" title="Use the Script Desk synopsis" onclick="GroveSD.synTake('${K}',1)">✦ ${esc2(s.synN)}</button><button class="crej" title="Keep this one" aria-label="Keep this one" onclick="GroveSD.synTake('${K}',0)">✕</button></div>`}
  // one Undo step of its own: taking it back never takes back what was typed just before
  function stepOf(fn){const h=GroveBoard.handle();saveNow();if(h&&h.undoStep)h.undoStep();fn();saveNow();if(h&&h.undoStep)h.undoStep();render()}
  function synTake(sc,ok){const s=S[sc];if(!s||!s.synN)return;stepOf(()=>{if(ok)s.syn=s.synN;delete s.synN})}
  // IM11, IM12: the same for an element's Notes (sc ''), and its Used By ('ub') and Note ('n') in one scene
  const exMark=' <span class="exwt" title="From Script Desk">✦</span>';
  const exAt=(sc,id)=>sc===''?EL[id]:((S[sc]||{}).eld||{})[id];
  const ubNames=L=>(L||[]).map(r=>{r=String(r);const v=r.slice(2);if(r[0]==='c')return CAST[v]?castName(CAST[v].ch):'';return EL[v]?EL[v].name:''}).filter(Boolean);
  function exBox(sc,id,f){const t=exAt(sc,id);if(!t)return '';const w=sc===''?t.notesN:t[f+'N'];if(w==null)return '';const v=f==='ub'?ubNames(w).join(', '):w;if(!v)return '';const L={n:sc===''?'Notes':'Note',ub:'Used By'}[f];
    const a=ok=>esc2(`GroveSD.exTake(${JSON.stringify(String(sc))},${JSON.stringify(id)},'${f}',${ok})`);
    return `<div class="csug" data-ex="${f}"><button type="button" class="cacc" title="Use the Script Desk ${L}" onclick="${a(1)}">✦ ${esc2(v)}</button><button type="button" class="crej" title="Keep this one" aria-label="Keep this one" onclick="${a(0)}">✕</button></div>`}
  function exTake(sc,id,f,ok){const t=exAt(sc,id);if(!t)return;const k=sc===''?'notes':f,w=t[k+'N'];if(w==null)return;stepOf(()=>{if(ok)t[k]=JSON.parse(JSON.stringify(w));delete t[k+'N'];
    if(sc!==''){const s=S[sc];if(!Object.keys(t).length)delete s.eld[id];if(!Object.keys(s.eld).length)delete s.eld}})}
  function seen(sc){const s=S[sc];if(!s)return;delete s.sdChg;render();saveSoon()}
  {const st=document.createElement('style');st.textContent=`.exwt{color:#bd5103;font-weight:900}.hdtag{display:inline-block;border:1px solid #111;color:#111;background:rgba(255,255,255,.65);font-size:9.5px;font-weight:700;padding:0 4px;border-radius:3px;margin-right:5px;vertical-align:1px}
    .sdchg{display:inline-block;width:7px;height:7px;border-radius:50%;background:#bd5103;margin-right:5px;vertical-align:1px}.sdchgbox{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#fff4ec;border-left:4px solid #bd5103;padding:6px 8px;margin-bottom:8px}
    .hdchips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.hdchips .chip button{border:0;background:none;cursor:pointer;padding:0 0 0 4px;color:#111}.hdadd{width:170px}.hdask{outline:2px solid #bd5103;outline-offset:-1px}`;document.head.appendChild(st)}

  // ---- "my default" strip colors, layouts and watermark live in the account (Dec 16; they were kept only in one browser).
  // The account copy wins and is mirrored into this browser; a browser-only copy from before moves into the account once.
  {let done=false;const go=async()=>{if(done||!window.GroveData||!GroveData.personal||!(CFAccount.user&&CFAccount.user()))return;done=true;
      try{await GroveData.personal();const D=GroveData.getPersonal('_defaults');
        for(const [k,ls] of [['sc','bb.colorsDefault'],['lay','bb.layoutsDefault'],['wm','bb.wm']]){let loc=null;try{loc=JSON.parse(localStorage.getItem(ls)||'null')}catch(e){}
          if(D[k]!=null){try{localStorage.setItem(ls,JSON.stringify(D[k]))}catch(e){}if(k==='sc'&&D.sc&&D.sc.cell)SC_DEFAULT=JSON.parse(JSON.stringify(D.sc))}
          else if(loc!=null)GroveData.putPersonal('_defaults',k,loc)}}catch(e){done=false}};
    const tm=setInterval(()=>{if(done)clearInterval(tm);else go()},3000);setTimeout(go,800)}
  // Unlink: every scene, cast member and element becomes the production's own, with everything on it as it is (its script text too)
  function plain(){for(const k in S){const s=S[k];if(s.src!=='sd')continue;s.src='hand';if(s.gEd||s.sdHd)s.hdG=Math.max(s.gEd||0,s.sdHd||0);for(const f of ['sdEls','sdc','sdv','sdHd','sdChg','rmd','ask','gEd','ssx','synN'])delete s[f];if(s.cut)delete s.cut;
      for(const f of ['risk','safe'])for(const t of s[f]||[])if(t.src==='sd')t.src='g'}
    for(const k in S){const s=S[k];delete s.sdx;for(const id in s.eld||{}){delete s.eld[id].nN;delete s.eld[id].ubN;exTidy(s,'eld',id)}}
    for(const k in CAST){const c=CAST[k];delete c.sd;delete c.gch;delete c.gmv;delete c.minSd}for(const e of Object.values(EL)){delete e.sd;delete e.gnm;delete e.gmv;delete e.al;delete e.minSd;delete e.sdNt;delete e.notesN}for(const k in SUGC)delete SUGC[k]}
  window.GroveSD={exMoved,exPerson,exMerge,hasEx,exBox,exTake,exMark,synBox,synTake,decide,sdNum,castKey,scripts,refs,leave,plain,foldCats,modAdd,modPick,modRm,seen,hash,fetchLink,feeds,merge,removeScene,cutRemove,cutKeep,delCast,out,renameScene};
})();
