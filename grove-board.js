/* The Grove · Schedule and Shot List Sequencer on shared records.
   The two tools are the same program (index.html) showing different pages. Both read and write one production's
   shared records through GroveData, so a scene, day, cast member or location is one record that every tool uses.
     scene~N, script~N, day~N, cast~N, loc~N, el~N, board, link   area 'base' (every tool reads them)
     sched, ver~id                                                 area 'sched' (Schedule only; a Sequencer version is ver~id with q:1, area 'seq')
     shot~id, seq                                                  area 'seq' (Sequencer only)
   Saving compares each record with what was last sent and writes only the ones that changed. */
(function(){
  'use strict';
  const enc=k=>encodeURIComponent(String(k)).replace(/\./g,'%2E');
  const TOOLNAV={
    sched:[['Prepare',['Setup','Scene Data','Elements']],['Schedule',['Schedule','Versions & History']],['Check',['Rules & Validation']],['Share',['Print & Reports']],['Design',['Strip Colors','Layouts']]],
    seq:[['Shots',['Shot List','Priorities','Lighting Plan','Owed','Day Shooting Order']],['Totals',['Scene Totals','Equipment']],['Setup',['Timing']],['Check',['Checks']],['History',['Versions & History']],['Share',['Printouts']]],
    people:[['People',['Roster','Casting','Contact List','Info Forms']]],
    clear:[['Clearances & Releases',['Releases','Clearances','Placements','Music','Permits','Insurance','Safety / Hazards','Forms','Production Book']]],
    loc:[['Locations',['Shooting Locations','Scouting','Set Operations']]],
    call:[['Plan',['Days','Reminders','Travel']],['Sheets',['Sheet Layout','Sent Versions']]],
    onset:[['Today',["The Day's Packet",'Sides']],['Department Reports',['Continuity','Camera Reports','Sound Report','Equipment Checklist']],['Production',['Purchases & Receipts','Location Condition','Skins','Contacts & Emergency','Incident Reports']],['Setup',['Paperwork Setup']]],
    live:[['Day Tracker',['Today','Past days','Pace']]],
    dpr:[['Reports',['Daily Reports','Script Progress']]],
    needs:[['Production & Set Needs',['Needs','By Day','To Do','Returns','Gear']]],
    budget:[['Budget & Books',['Budget']]],
    tl:[['Production Timeline',['Roadmap','Month','Plan']],['Share',['Print']]],
    sb:[['Storyboard',['Moodboard','Storyboard','Animatic','Key Frames']],['Share',['Print']]],
    wrap:[['Wrap',['Close-Out','Union','Wrap Book']]],
    postsch:[['Post Schedule',['Timeline','Hand-off','Cuts','Finishing']],['Share',['Print']]],
    credits:[['Credits',['Credit List','Promised','Sign-Off']],['Share',['Print']]],
    rights:[['Rights',['Owner & Sources','Chain','Registrations']],['Share',['Print']]],
    deliv:[['Delivery',['Deliveries','Assets','Paperwork','Press Kit','Archive']],['Share',['Print']]],
    fest:[['Festival Plan',['Plan','Festivals','Submissions','Screenings']],['Share',['Print']]],
    hat:[['Producer Hat',['The Squeeze','Scenarios','Producer’s Brief','Decision Log']],['Reports',['The Squeeze Report','Decision Brief']]]};
  const FIRST={sched:'Schedule',seq:'Shot List',people:'Roster',loc:'Shooting Locations',call:'Days',onset:"The Day's Packet",live:'Today',dpr:'Daily Reports',budget:'Budget',needs:'Needs',clear:'Releases',tl:'Roadmap',sb:'Moodboard',wrap:'Close-Out',postsch:'Timeline',credits:'Credit List',rights:'Chain',deliv:'Deliveries',fest:'Plan',hat:'The Squeeze'};
  // whose records are being read changed: nothing worked out for the one before may be used
  const swap=h=>{H=h;GroveCache.gen++};
  let H=null,TOOL=null,last=new Map(),offRemote=null,remoteT=0;const owed=new Set();

  // P13 (fix-1 2.5): each person's view choices live in their own account (GroveMine), not in the shared records.
  // The shared 'sched' / 'seq' records keep whatever they already held for these keys; a view change never writes them.
  const VIEWP=['layout','layouts','lyMig1','boneClosed','brkOpen','pr','dayFold','sugX'],VIEWQ=['lay','pr','pwrPrint'];
  const pickV=(o,K)=>{const out={};for(const k of K)if(o&&o[k]!==undefined)out[k]=o[k];return JSON.parse(JSON.stringify(out))};
  function keepShared(o,K,rec){const r=Object.assign({},o);const was=rec||{};for(const k of K){if(was[k]!==undefined)r[k]=was[k];else delete r[k]}return r}
  const mineJ={};
  function overlayMine(st){const pid=H&&H.id;if(!pid||!window.GroveMine)return;
    const a=GroveMine.get(pid,'sched'),b=GroveMine.get(pid,'seq');
    if(a)for(const k of VIEWP)if(a[k]!==undefined)st.P[k]=a[k];
    if(b)for(const k of VIEWQ)if(b[k]!==undefined)st.SEQ[k]=b[k];
    mineJ[pid]={sched:JSON.stringify(pickV(st.P,VIEWP)),seq:JSON.stringify(pickV(st.SEQ,VIEWQ))}}
  function saveMine(){const pid=H&&H.id;if(!pid||!window.GroveMine||SCN)return;if(GroveData.personalReady&&!GroveData.personalReady())return;
    const a=pickV(P,VIEWP),b=pickV(SEQ,VIEWQ),ja=JSON.stringify(a),jb=JSON.stringify(b);const m=mineJ[pid]||(mineJ[pid]={sched:ja,seq:jb});
    if(ja!==m.sched){m.sched=ja;GroveMine.put(pid,'sched',a)}if(jb!==m.seq){m.seq=jb;GroveMine.put(pid,'seq',b)}}
  // SH3: the day the rest of The Grove still has a waiting scene on, kept on the board record for people who can't see the
  // Sequencer and for the stage pages. Written by whoever can see it; anyone else's save leaves it as it was
  let BOD={};window.GroveBoardOD=()=>BOD;
  window.GroveBoardWas=()=>{try{const j=last.get('board');return j?JSON.parse(j).BOARD:null}catch(x){return null}};
  function odOf(st,h0){if(!h0&&H&&typeof BOARD!=='undefined'&&st.BOARD===BOARD&&window.GroveSeqSync&&!(H.level&&H.level('seq')==='n'))try{BOD=GroveSeqSync.waits()}catch(x){console.warn(x)}
    return Object.keys(BOD).length?{OD:BOD}:{}}
  function toRecs(st,prod,h0){const R=new Map();const add=(id,t,ar,w,d)=>R.set(id,{t,ar,w,d});const B=['sched','seq'];const hh=h0||H;
    const recSched=hh&&hh.get('sched'),recSeq=hh&&hh.get('seq');
    for(const k in st.S||{})add('scene~'+enc(k),'scene','base',B,{k,s:st.S[k]});
    for(const k in st.SCRIPTS||{})add('script~'+enc(k),'script','base',B,{k,s:st.SCRIPTS[k]});
    for(const k in st.DAYS||{})add('day~'+enc(k),'day','base',B,{k,s:st.DAYS[k]});
    for(const k in st.CAST||{})add('cast~'+enc(k),'cast','base',['sched','seq','people'],{k,s:st.CAST[k]});
    for(const k in st.LOCS||{})add('loc~'+enc(k),'loc','base',['sched','loc'],{k,s:st.LOCS[k]});
    for(const k in st.EL||{})add('el~'+enc(k),'el','base',['sched','needs'],{k,s:st.EL[k]});
    add('board','board','base',B,Object.assign({BOARD:st.BOARD||{},BONE:st.BONE||[]},Object.keys(BMV).length?{MV:BMV}:{},odOf(st,h0)));
    add('sched','sched','sched',['sched'],{P:keepShared(st.P,VIEWP,recSched&&recSched.d&&recSched.d.P),RULES:st.RULES||[],SC:st.SC,ECATS:st.ECATS});
    const SQ=keepShared(st.SEQ||{},VIEWQ,recSeq&&recSeq.d);const shots=SQ.shots||{};delete SQ.shots;const gear=SQ.gear||{items:{}};delete SQ.gear;
    add('gear','gear','seq',['seq','needs'],gear);
    for(const k in shots)add('shot~'+enc(k),'shot','seq',['seq'],{k,s:shots[k]});
    add('seq','seq','seq',['seq'],SQ);
    add('link','link','base',B,{sd:(prod&&prod.sd)||null,applied:(prod&&prod.sdApplied)||'',fdc:(prod&&prod.fdc)||{}});
    for(const v of (prod&&prod.versions)||[])add('ver~'+enc(v.id),'ver','sched',['sched'],v);
    for(const v of (prod&&prod.qver)||[])add('ver~'+enc(v.id),'ver','seq',['seq'],v);
    return R}

  function fromRecs(){const st=emptyState();const one={};let days=false;
    st.S={};st.SCRIPTS={};st.CAST={};st.LOCS={};st.EL={};const shots={};const vers=[],qver=[];
    for(const r of H.all()){const d=r.d||{};switch(r.t){
      case 'scene':st.S[d.k]=d.s;break;case 'script':st.SCRIPTS[d.k]=d.s;break;
      case 'day':if(!days){st.DAYS={};days=true}st.DAYS[d.k]=d.s;break;
      case 'cast':st.CAST[d.k]=d.s;break;case 'loc':st.LOCS[d.k]=d.s;break;case 'el':st.EL[d.k]=d.s;break;
      case 'shot':shots[d.k]=d.s;break;case 'ver':(d.q?qver:vers).push(d);break;default:one[r.t]=d}}
    if(one.board){st.BOARD=one.board.BOARD||{};st.BONE=one.board.BONE||[];BMV=Object.assign({},one.board.MV||{});BOD=Object.assign({},one.board.OD||{})}else{BMV={};BOD={}}
    if(days)for(const k in st.DAYS)if(!st.BOARD[k])st.BOARD[k]=freshDay();
    // a day the Board holds always has its day record (a first day that was never saved on its own comes back as a plain day)
    for(const k in st.BOARD)if(!st.DAYS[k])st.DAYS[k]={date:'',call:420,sunset:1020,crew:null};
    // two people moving the same scene in the same moment: it stays in one place (the later day), and no scene is ever on
    // neither a day nor the Boneyard
    {const at={};for(const k of Object.keys(st.BOARD).map(Number).sort((a,b)=>b-a)){const R=st.BOARD[k]||[];const F=R.filter(r=>{if(!r||r.t!=='STRIP'||r.pt)return true;const s=String(r.sc);if(at[s])return false;at[s]=1;return true});if(F.length!==R.length)st.BOARD[k]=F;R.forEach(r=>{if(r&&r.t==='STRIP'&&r.pt)at[String(r.sc)]=1})}
      const bone=new Set();st.BONE=(st.BONE||[]).filter(s=>{s=String(s);if(at[s]||bone.has(s))return false;bone.add(s);return true});
      for(const k in st.S)if(!at[k]&&!bone.has(String(k)))st.BONE.push(k)}
    if(one.sched){st.P=one.sched.P||st.P;st.RULES=one.sched.RULES||[];st.SC=one.sched.SC||st.SC;st.ECATS=one.sched.ECATS||st.ECATS}
    st.SEQ=Object.assign(seqDefault(),one.seq||{},{shots,gear:one.gear||{items:{}}});
    overlayMine(st);
    const sd=one.link&&one.link.sd||null;st.sd=sd;
    const prod={id:H.id,title:H.doc.title||'Untitled production',created:H.doc.created||Date.now(),updated:Date.now(),sd,sdApplied:(one.link&&one.link.applied)||'',fdc:(one.link&&one.link.fdc)||{},
      versions:vers.sort((a,b)=>(b.at||0)-(a.at||0)),qver:qver.sort((a,b)=>(b.at||0)-(a.at||0))};
    return {prod,st}}

  // 4.8 (Script 40): who moved each strip and when, kept on the board record (MV) so the Sequencer's change card names the
  // person who moved it, not whoever saved the Board last. Only a day change made on this page counts as this person's move.
  let BMV={};
  function markMoves(){try{const was=last.get('board');if(!was)return;const P0=JSON.parse(was).BOARD||{},P1=(typeof BOARD!=='undefined'?BOARD:{})||{};
    const at=(B,sc)=>{for(const d in B)if((B[d]||[]).some(r=>r&&r.t==='STRIP'&&String(r.sc)===String(sc)))return d;return 'bone'};
    const scs=new Set();for(const B of [P0,P1])for(const d in B)for(const r of B[d]||[])if(r&&r.t==='STRIP')scs.add(String(r.sc));
    const u=window.CFAccount&&CFAccount.user();if(!u)return;for(const sc of scs)if(at(P0,sc)!==at(P1,sc))BMV[sc]={by:u.uid,at:Date.now()}}catch(x){}}
  window.GroveBoardMV=sc=>BMV[String(sc)]||null;
  // compare with what was last sent; send only the records that changed
  let moving=false;
  function push(){if(!H||!PROD)return;saveMine();markMoves();const R=toRecs(snapState(),PROD);let n=0;
    // a blank production's first day exists only as the starting state; once any day is saved, every day is
    const isDay=id=>id.slice(0,4)==='day~';const daysMoved=[...R].some(([id,o])=>isDay(id)&&last.get(id)!==JSON.stringify(o.d))||[...last.keys()].some(id=>isDay(id)&&!R.has(id));
    for(const [id,o] of R){const j=JSON.stringify(o.d);if(last.get(id)===j&&!(daysMoved&&isDay(id)&&!H.get(id)))continue;// a copy, not the tool's own working object: a second quick edit must reach the records as its own change (and its own Undo step)
      let d=JSON.parse(j);
      // a teammate's change to the same record that this page hasn't drawn yet stays: mine goes on top of it
      const was=last.get(id),cur=H.get(id);if(was!==undefined&&cur&&cur.d&&JSON.stringify(cur.d)!==was)d=GroveData.merge3(JSON.parse(was),d,cur.d);
      const w=H.put(id,Object.assign({},o,{d}));if(w){last.set(id,j);if(w!=='same'){n++;H.started(o.ar)}}}
    // a record that only moved to a new id (a renamed location, cast member or element) isn't a delete
    for(const id of [...last.keys()])if(!R.has(id)){const mvd=window.GroveLinks&&GroveLinks.moved(id);if(mvd&&H.moving?H.moving(()=>H.remove(id)):H.remove(id))n++;last.delete(id)}
    // what opening worked out goes with the first real change
    if(n&&owed.size){for(const id of owed){const o=R.get(id);if(o){H.put(id,o);last.set(id,JSON.stringify(o.d))}}owed.clear()}
    // the old days of moves that were already waiting when this opened go with the first change too
    if(n){const r=H.get('board'),o=R.get('board'),J=v=>JSON.stringify(v||null);if(r&&r.d&&o&&J(r.d.OD)!==J(o.d.OD)){const d=JSON.parse(JSON.stringify(r.d));if(o.d.OD)d.OD=JSON.parse(J(o.d.OD));else delete d.OD;H.quiet(()=>H.put('board',Object.assign({},o,{d})))}}
    // the Schedule's old copies of contact details and availability go to People with it (never an Undo step)
    if(n&&!moving&&window.GrovePeople&&GrovePeople.takeOld){moving=true;try{H.quiet(()=>{if(GrovePeople.takeOld())push()})}catch(x){console.warn('cast details',x)}finally{moving=false}}
    if(n){setSave(navigator.onLine?'Saving…':'Saved on this device');if(window.GroveTeam)GroveTeam.changed(H)}}
  function remember(){if(!H||!PROD||window.GroveAlone&&GroveAlone.on())return;const k='g.where';let o={};try{o=JSON.parse(localStorage.getItem(k)||'{}')}catch(e){}
    o[H.id]={tool:TOOL,page};try{localStorage.setItem(k,JSON.stringify(o))}catch(e){}}
  function where(pid){try{return JSON.parse(localStorage.getItem('g.where')||'{}')[pid]||null}catch(e){return null}}

  // someone else's change: drawn once the person here pauses (never in the middle of typing or a drag, six seconds at most).
  // Only the records the Board program holds in memory rebuild it; anything else just redraws the page.
  const MINE=new Set(['scene','script','day','cast','loc','el','board','link','sched','ver','shot','seq','gear','sdsrc']);let remAll=false,remAt=0,lastKey=0;
  ['keydown','input','pointerdown','pointermove'].forEach(t=>window.addEventListener(t,ev=>{if(t!=='pointermove'||ev.buttons)lastKey=Date.now()},{capture:true,passive:true}));
  function remote(ids){if(ids.some(i=>{const r=H&&H.records.get(i);return i[0]!=='$'&&(!r||MINE.has(r.t))}))remAll=true;if(!remAt)remAt=Date.now();clearTimeout(remoteT);
    const go=()=>{if(window.GroveKeep&&GroveKeep.pressed()||Date.now()-lastKey<900&&Date.now()-remAt<6000){remoteT=setTimeout(go,300);return}remAt=0;const all=remAll;remAll=false;if(all)applyRemote();else if(H&&PROD)render()};remoteT=setTimeout(go,300)}
  function applyRemote(own){clearTimeout(remoteT);if(!H||!PROD)return;if(window.GroveKeep&&GroveKeep.pressed()){remoteT=setTimeout(()=>applyRemote(own),60);return}if(SCN){remoteT=setTimeout(applyRemote,2000);return}
    push();const {prod,st}=fromRecs();PROD.sd=prod.sd;PROD.sdApplied=prod.sdApplied;PROD.fdc=prod.fdc;PROD.versions=prod.versions;PROD.qver=prod.qver;PROD.title=prod.title;
    // elements opening worked out from the scenes' text and not saved yet (owed) aren't in the records: they come along, or an Undo, or a
    // teammate's change, would empty the breakdown (found Jan 1, 2027: a need undone took every element with it)
    {const C=v=>JSON.parse(JSON.stringify(v));for(const k in EL){const id='el~'+enc(k);if(owed.has(id)&&!st.EL[k]&&!H.records.get(id))st.EL[k]=C(EL[k])}
      for(const sc in S)if(owed.has('scene~'+enc(sc))&&st.S[sc]&&st.S[sc].els===undefined&&S[sc].els){st.S[sc].els=C(S[sc].els);if(S[sc].d)st.S[sc].d=C(S[sc].d)}}
    undoBusy=true;try{setData(st)}finally{undoBusy=false}
    last=new Map([...toRecs(snapState(),PROD)].map(([id,o])=>[id,JSON.stringify(o.d)]));
    if(sdTake()){undoBusy=false;H.quiet(push)}
    try{curSnap=dataSnap()}catch(e){}
    window._flowed=0;render();
    // the shooting orders following the Schedule: after an Undo of mine they're saved (not a step); after a teammate's change that
    // person's own page saves them, so here they wait for my next change
    if(window._flowed){window._flowed=0;if(own===true)H.quiet(push);else{owed.add('seq');last.set('seq',JSON.stringify(toRecs(snapState(),PROD).get('seq').d))}}}

  // ---- the linked Script Desk script: take in its newest copy (the `sdsrc` record) when it differs from what this
  // production last took in. Works on the open tool's data; the caller saves.
  // a copy taken in by a version that didn't read the notes on elements is taken in once more (sd.ex: the last copy whose notes were read)
  const sdDone=(d,sd,ap)=>d.h===ap&&(sd.kind==='fd'||sd.ex===d.h||!sd.ex&&!GroveSD.hasEx(d.o));
  function sdTake(){if(!H||!PROD||!PROD.sd||SCN)return false;const src=H.get('sdsrc');const d=src&&src.d;
    if(!d||!d.o||d.id!==PROD.sd.id||sdDone(d,PROD.sd,PROD.sdApplied))return GroveSD.foldCats();
    const fd=PROD.sd.kind==='fd';if(fd&&PROD.fdc)PROD.fdc=fdRen(d.o,PROD.fdc);
    // the cast of the days already shot is kept before the draft changes any scene (GS38)
    try{if(window.GroveGone)GroveGone.sync()}catch(x){console.error(x)}
    const pre=dataSnap();undoBusy=true;let r;try{r=GroveSD.merge(fd?fdChoices(d.o,PROD.fdc||{}):d.o,fd?'Script':'Script Desk')}finally{undoBusy=false}
    PROD.sdApplied=d.h;PROD.sd=Object.assign({},PROD.sd,{title:d.o.title||PROD.sd.title||'',draft:d.o.draft||'',at:Date.now()},!fd&&(PROD.sd.ex||GroveSD.hasEx(d.o))?{ex:d.h}:{},fd?{file:d.o.file||PROD.sd.file||''}:{});
    // anything removed: keep the board as it was first (at most one such copy every 30 min)
    if(r.removed){const V=versions();const lastV=V.find(v=>v.auto&&v.sd);if(!lastV||Date.now()-lastV.at>30*60000)V.unshift({id:'v'+Date.now().toString(36),name:fd?'Before new script draft':'Before Script Desk update',at:Date.now(),auto:true,sd:true,st:JSON.parse(pre)});
      // the newest 10 of these are kept (her answer, Dec 23). A version she saved or renamed is never one of them
      let n=0;PROD.versions=V.filter(v=>!(v.auto&&v.sd&&/^Before (Script Desk update|new script draft)$/.test(v.name||''))||++n<=10)}
    for(const t of r.notes)H.note('base',t);
    return true}
  // an imported script has no Script Desk to re-tag in, so the Board remembers, by character name, who is a Day
  // Player ('dp') or not a character at all ('x'); every import (and re-import) applies those choices
  const ck=n=>String(n).toUpperCase().replace(/\s*\(.*?\)\s*/g,'').trim();
  function fdRen(o,fdc){for(const r of o.ren||[]){const a=ck(r.from),b=ck(r.to);if(fdc[a]&&!fdc[b])fdc=Object.assign({},fdc,{[b]:fdc[a]})}return fdc}
  function fdChoices(o,fdc){fdc=fdRen(o,fdc);const out=JSON.parse(JSON.stringify(o));for(const s of out.scenes||[]){const keep=[],dps=[];
      for(const n of s.cast||[]){const v=fdc[ck(n)];if(v==='dp')dps.push(n[0].toUpperCase()+n.slice(1).toLowerCase());else if(v!=='x')keep.push(n)}
      s.cast=keep;if(dps.length)s.bd=(s.bd||[]).concat([['Featured Extras',dps]])}return out}
  function castAs(k,v){if(!PROD||!PROD.sd||PROD.sd.kind!=='fd')return;const c=CAST[k];const key=c?ck(c.ch):ck(k);if(!key)return;
    PROD.fdc=Object.assign({},PROD.fdc||{});if(v)PROD.fdc[key]=v;else delete PROD.fdc[key];
    PROD.sdApplied='';if(sdTake()){castSel=null;render();saveNow()}}
  // a production that isn't open in the Schedule or Sequencer right now: take the copy in on its records directly
  function sdTakeOn(h){if(H===h&&PROD){if(sdTake()){render();saveNow()}return}
    if(!h.canEdit(['sched','seq']))return;const src=h.get('sdsrc'),lk=h.get('link');
    if(!src||!src.d||!lk||!lk.d||!lk.d.sd||src.d.id!==lk.d.sd.id||sdDone(src.d,lk.d.sd,lk.d.applied))return;
    const H0=H,P0=PROD,L0=last,old=snapState(),u0=undoBusy,M0=BMV,O0=BOD;
    try{swap(h);const {prod,st}=fromRecs();PROD=prod;undoBusy=true;setData(st);
      last=new Map([...toRecs(snapState(),PROD)].map(([id,o])=>[id,JSON.stringify(o.d)]));
      if(sdTake())push()}
    catch(e){console.warn('script desk',e)}
    finally{swap(H0);PROD=P0;last=L0;setData(old);undoBusy=u0;BMV=M0;BOD=O0}}
  /* fn run on production h's data, open or not, and everything put back as it was: what a draft would change is worked out by taking it in
     here for real (rec 54). Nothing reaches a record: no production is open to write to, and the paperwork's own moves are off */
  function dry(h,sd,fn){const H0=H,P0=PROD,L0=last,old=dataSnap(),u0=undoBusy,M0=BMV,O0=BOD,E0=window._E,X=[window.GroveLinks,window.GroveHire],sel=[selSc,selDay,selB,castSel,elSel];
    try{undoBusy=true;if(H!==h||!PROD){swap(h);const {prod,st}=fromRecs();PROD=prod;setData(st)}else setData(JSON.parse(old));PROD=Object.assign({},PROD,{sd});H=null;window.GroveLinks=window.GroveHire=undefined;return fn()}
    finally{[window.GroveLinks,window.GroveHire]=X;swap(H0);PROD=P0;last=L0;setData(JSON.parse(old));undoBusy=u0;BMV=M0;BOD=O0;window._E=E0;[selSc,selDay,selB,castSel,elSel]=sel}}
  // link a Script Desk script (the person's own) to a production, then take it in. D = what was decided in the review (grove-draft.js)
  async function sdLink(h,id,D){const old=(h.get('link')||{}).d;const was=old&&old.sd;if(was&&was.id!==id&&window.GroveSuggest)GroveSuggest.gone(h);if(was&&was.kind!=='fd'&&was.id!==id&&was.by===CFAccount.user().uid)GroveSD.feeds(was.id,h.id,false);
    const L=D&&D.L||await GroveSD.fetchLink(id);h.release();const hsh=GroveSD.hash(L.str);const uid=CFAccount.user().uid;
    const sd={id,title:L.o.title||'',draft:L.o.draft||'',at:Date.now(),by:uid};if(was&&was.kind!=='fd')sd.was=was.id!==id?was.id:was.was||'';if(D&&(D.no||[]).length)sd.no=D.no;else if(was&&was.id===id&&was.no)sd.no=was.no;
    try{const st=h.doc.settings||{};if(!('school' in st)&&L.o&&L.o.nyu!==false&&h.isOwner())h.update({settings:Object.assign({},st,{school:'NYU'})})}catch(x){}
    h.put('sdsrc',{t:'sdsrc',ar:'base',w:['sched','seq'],d:{h:hsh,id,o:L.o,up:L.up}});
    if(H===h&&PROD){PROD.sd=sd;PROD.sdApplied='';saveNow()}else h.put('link',{t:'link',ar:'base',w:['sched','seq'],d:{sd,applied:'',fdc:(old&&old.fdc)||{}}});
    GroveSD.feeds(id,h.id,true);if(h.isOwner())h.update({settings:Object.assign({},h.doc.settings||{},{sd:{id,title:sd.title,draft:sd.draft}})});
    GroveSD.decide(D||null,()=>sdTakeOn(h));await h.flush()}
  // an imported Final Draft / PDF script becomes the production's script source; a new draft re-imported is a revision
  async function fdLink(h,o,D){h.release();const str=JSON.stringify(o);const hsh=GroveSD.hash(str);const uid=CFAccount.user().uid;
    const old=(h.get('link')||{}).d;const was=old&&old.sd;if(was&&was.kind!=='fd'&&window.GroveSuggest)GroveSuggest.gone(h);if(was&&was.kind!=='fd'&&was.by===uid)GroveSD.feeds(was.id,h.id,false);
    const sd={id:'fd',kind:'fd',title:o.title||'',draft:'',file:o.file||'',at:Date.now(),by:uid};
    h.put('sdsrc',{t:'sdsrc',ar:'base',w:['sched','seq'],d:{h:hsh,id:'fd',o,up:Date.now()}});
    if(H===h&&PROD){PROD.sd=sd;PROD.sdApplied='';saveNow()}else h.put('link',{t:'link',ar:'base',w:['sched','seq'],d:{sd,applied:'',fdc:(old&&old.fdc)||{}}});
    if(h.isOwner())h.update({settings:Object.assign({},h.doc.settings||{},{sd:{id:'fd',kind:'fd',title:sd.title,file:sd.file}})});
    GroveSD.decide(D||null,()=>sdTakeOn(h));await h.flush()}
  function sdUnlink(h){const lk=h.get('link');const sd=lk&&lk.d&&lk.d.sd;if(!sd)return;if(window.GroveSuggest)GroveSuggest.gone(h);
    // the open production's own scenes, and one not open in a tool, through its records for a moment
    if(H===h&&PROD){GroveSD.plain();PROD.sd=null;PROD.sdApplied='';render();saveNow()}
    else{const H0=H,P0=PROD,L0=last,old=snapState(),u0=undoBusy,M0=BMV,O0=BOD;try{swap(h);const {prod,st}=fromRecs();PROD=prod;undoBusy=true;setData(st);last=new Map([...toRecs(snapState(),PROD)].map(([id,o])=>[id,JSON.stringify(o.d)]));GroveSD.plain();PROD.sd=null;PROD.sdApplied='';push()}
      finally{swap(H0);PROD=P0;last=L0;setData(old);undoBusy=u0;BMV=M0;BOD=O0}}
    if(sd.kind!=='fd'&&sd.by===CFAccount.user().uid)GroveSD.feeds(sd.id,h.id,false);if(h.isOwner())h.update({settings:Object.assign({},h.doc.settings||{},{sd:null})})}
  // while a production is open: take in Script Desk copies as they arrive. The person who linked the script also
  // listens to their own copy, so changes arrive even from a Script Desk that doesn't write into productions.
  function sdWatch(h){let mine=null,un=null,busy=false;
    /* HB1: an owner's page keeps the production's line about its script (the Productions list reads it) at the copy it has now */
    const face=()=>{if(!h.isOwner()||!window.GroveShell||!GroveShell.script)return;const l=(h.get('link')||{}).d,st=h.doc.settings||{};if(!l)return;
      if(!l.sd){if(st.sd&&Date.now()-(h.doc.created||0)>6e5)h.update({settings:Object.assign({},st,{sd:null})});return}
      const n=GroveShell.script(h);if(!n||n.fd||!n.title||!st.sd||st.sd.id!==n.id||st.sd.title===n.title&&(st.sd.draft||'')===n.draft)return;
      h.update({settings:Object.assign({},st,{sd:{id:n.id,title:n.title,draft:n.draft}})})};
    /* GS36: the person whose script this is isn't on the production any more. Its last draft stays: scenes, tags and shots become the
       production's own to edit, and Settings asks for a script again. Not a step of anyone's Undo. A team project's script (o.pj) stays: its
       Owners and Editors keep sending it, whoever linked it */
    const team=()=>{const r=(h.get('sdsrc')||{}).d;return !!(r&&r.o&&r.o.pj&&r.o.pj.p)};
    let asked=false;const alone=async()=>{const l=(h.get('link')||{}).d,sd=l&&l.sd;if(asked||!sd||sd.kind==='fd'||!sd.by||team()||!h.doc||(h.doc.members||{})[sd.by]||!h.canEdit(['sched','seq']))return;asked=true;
      try{const s=await CFAccount.db().collection('productions').doc(h.id).get({source:'server'});if(!s.exists||(s.data().members||{})[sd.by])return}catch(e){return}finally{asked=false}
      const n=((h.get('link')||{}).d||{}).sd;if(!n||n.id!==sd.id||n.by!==sd.by||!h._ls.length)return;GroveKeep.free(()=>{sdTakeOn(h);h.quiet(()=>sdUnlink(h))})};
    const pull=async(id,up)=>{if(busy)return;busy=true;try{const src=h.get('sdsrc');if(src&&src.d&&src.d.id===id&&src.d.up===up)return;
        const L=await GroveSD.fetchLink(id);const hsh=GroveSD.hash(L.str);const cur=h.get('sdsrc');
        if(!cur||!cur.d||cur.d.h!==hsh||cur.d.id!==id){h.put('sdsrc',{t:'sdsrc',ar:'base',w:['sched','seq'],d:{h:hsh,id,o:L.o,up:L.up}});GroveKeep.free(()=>sdTakeOn(h))}}
      catch(e){}finally{busy=false}};
    const follow=()=>{const lk=h.get('link');const sd=lk&&lk.d&&lk.d.sd;const id=sd&&sd.kind!=='fd'&&sd.by===(CFAccount.user()||{}).uid?sd.id:null;
      if(id===mine)return;if(un){un();un=null}mine=id;if(!id)return;const col=CFAccount.collection('scriptdesk');if(!col)return;
      un=col.doc('l_'+id).onSnapshot(s=>{if(s.exists)pull(id,s.data().updated||0)},()=>{});h._ls.push(()=>{if(un)un()})};
    h.on(ids=>{if(ids.includes('sdsrc')||ids.includes('link')){follow();if(!(H===h&&PROD))setTimeout(()=>sdTakeOn(h),300);setTimeout(face,400)}if(ids.includes('$prod')||ids.includes('link'))alone()});
    follow();sdTakeOn(h);setTimeout(()=>{face();alone()},1500)}

  // ---- the Board program's save and open, now on shared records
  let due=false;
  saveNow=function(){if(!PROD||!H)return;due=false;push();remember();try{GroveSD.out()}catch(e){}};
  saveSoon=function(){if(!PROD||!H)return;clearTimeout(saveT);due=true;saveT=setTimeout(saveNow,500)};
  pushAcct=async function(){};
  openById=function(id){if(window.GroveShell)GroveShell.open(id)};
  goHome=function(){if(window.GroveShell)GroveShell.home();else leave()};
  // another page starts at its top: moved up before the redraw, since GroveKeep puts back whatever scroll the redraw began with
  {const _go=go;go=function(p){if(p!==page){const m=document.getElementById('main');if(m)m.scrollTop=0;window.scrollTo(0,0)}_go(p);remember()}}
  // the side menu shows only this tool's pages
  {const _r=render;render=function(){if(TOOL){NAV.length=0;TOOLNAV[TOOL].forEach(x=>NAV.push(TOOL==='clear'&&window.GroveClear?[x[0],x[1].filter(p=>GroveClear.pageOn(p))]:TOOL==='wrap'&&window.GroveWrap?[x[0],x[1].filter(p=>GroveWrap.pageOn(p))]:TOOL==='seq'&&H&&!H.isOwner()&&!H.canSee('prio')?[x[0],x[1].filter(p=>p!=='Priorities')]:x))}_r();if(window.GroveShell&&PROD)GroveShell.toolChrome()}}

  // open one of the two tools on an open production
  // a file that follows the open production's changes is told once when one opens in a tool (no timers looking for it)
  const OPENED=[];function opened(fn){OPENED.push(fn);if(H&&PROD)setTimeout(fn,0)}
  const tellOpen=h=>setTimeout(()=>{if(H===h&&PROD)OPENED.forEach(f=>{try{f()}catch(x){console.error(x)}})},900);
  function offScn(){try{closeLineup()}catch(e){}scnSync();setData(JSON.parse(WORK));SCN=null;WORK=null;resetUndo();try{scnChrome()}catch(e){}}
  function show(h,tool,pg){
    // the tool's own file runs now if it hasn't yet (it may add to this very function)
    if(GroveLoad.tool(tool))return GroveBoard.show(h,tool,pg);
    // a scenario is the Schedule's: any other tool works on the working board, and the scenario is kept (SP30)
    if(H===h&&PROD&&SCN&&tool!=='sched')offScn();
    const same=H===h&&PROD;
    // another tool starts at its top too, before the redraw, as go() does
    if(TOOL!==tool||(pg&&pg!==page)){const m=document.getElementById('main');if(m)m.scrollTop=0;window.scrollTo(0,0)}
    swap(h);TOOL=tool;
    // a change still waiting its half second goes out before a new page starts holding back what it works out on opening
    if(h.hold&&!h._due){h._due=1;const hold=h.hold;h.hold=()=>{if(due&&H===h&&PROD){clearTimeout(saveT);saveNow()}return hold()}}
    if(!offRemote||!same){if(offRemote)offRemote();offRemote=H.on((ids,src)=>{
      if(src==='local'){setSave(H.pending()?'Saving…':'Saved');return}
      if(src==='undo'&&ids.some(i=>i[0]!=='$')){applyRemote(true);setSave('Saving…');return}
      // money, pay and contacts are part of what's on the page too
      if(ids.some(i=>i[0]!=='$')||ids.some(i=>i.startsWith('$sens:'))&&src==='server')remote(ids)})}
    if(!same){owed.clear();window._flowed=0;const rec=fromRecs();openProd(rec,true);if(window._flowed){window._flowed=0;owed.add('seq')}last=new Map([...toRecs(snapState(),PROD)].map(([id,o])=>[id,JSON.stringify(o.d)]));
      // department text just turned into Elements records on open: those records are new, so they must be saved
      // Opening writes nothing (P9): what opening works out (department text turned into Elements, a newer Script Desk copy)
      // is kept in memory and saved with the first real change, never on its own.
      {const ad=window._elAdopt||[];window._elAdopt=null;if(ad.length){for(const sc of ad)owed.add('scene~'+enc(sc));for(const k in EL)if(!H.get('el~'+enc(k)))owed.add('el~'+enc(k))}}
      if(sdTake()){for(const [id,o] of toRecs(snapState(),PROD))if(last.get(id)!==JSON.stringify(o.d))owed.add(id);last=new Map([...toRecs(snapState(),PROD)].map(([id,o])=>[id,JSON.stringify(o.d)]))}}
    else document.querySelector('.wrap').hidden=false;
    page=pg||FIRST[tool];if(!TOOLNAV[tool].some(g=>g[1].includes(page)))page=FIRST[tool];if(tool==='sched'&&page==='Schedule'&&!Object.keys(S).length&&!(typeof schTab!=='undefined'&&schTab==='Calendar'))page='Scene Data';
    render();
    // whatever that first draw worked out is how the page opened, not a change to save
    if(!same)tellOpen(h);
    if(!same){if(window._flowed){window._flowed=0;owed.add('seq')}last=new Map([...toRecs(snapState(),PROD)].map(([id,o])=>[id,JSON.stringify(o.d)]))}
    remember();setSave(H.pending()?'Saving…':'Saved')}
  async function leave(){if(PROD){saveNow();if(H)await H.flush()}if(offRemote){offRemote();offRemote=null}
    if(SCN){try{scnSync();setData(JSON.parse(WORK))}catch(e){}SCN=null;WORK=null}
    PROD=null;TOOL=null;last=new Map();try{closeAdj&&closeAdj()}catch(e){}
    document.querySelector('.wrap').hidden=true;
    // the page just left isn't kept behind the Hub: opening a tool draws it fresh
    main.innerHTML='';{const pp=document.getElementById('pp');if(pp)pp.innerHTML='';panel.classList.remove('open')}const t=document.querySelector('.top');if(t)t.hidden=true;swap(null)}
  // fill a new production's records from a whole state (the sample)
  function seed(h,st,prod){const R=toRecs(st,prod||{},h);for(const [id,o] of R)h.put(id,o);return h.flush()}

  // one shoot day's Day Schedule as plain HTML (for a shared document). Uses the open tool's data when this production
  // is open in it, otherwise reads the production's records for a moment and puts the tool's data back.
  function dayHTML(h,d){const cur=H===h&&PROD;let old=null,H0=H;const M0=BMV,O0=BOD;
    if(!cur){old=snapState();H=h;setData(fromRecs().st);H=h;try{const B=window.GroveSeqSync&&GroveSeqSync.agreed();if(B){BOARD=B;GroveCache.gen++}}catch(x){}swap(H0)}
    const draw=E=>{if(!E.L[d])return '';const k=dsDay;dsDay=+d;try{return dsHTML(E)}finally{dsDay=k}};let out='';
    try{applyCal();out=cur?withDays(draw):draw(evaluate(BOARD));if(!out)return ''}
    finally{if(!cur){setData(old);BMV=M0;BOD=O0;GroveCache.gen++}}
    const div=document.createElement('div');div.innerHTML=out;div.querySelectorAll('.dstop,button,select,input,script').forEach(x=>x.remove());
    div.querySelectorAll('[onclick],[onchange],[oninput]').forEach(x=>{x.removeAttribute('onclick');x.removeAttribute('onchange');x.removeAttribute('oninput')});
    return div.innerHTML}
  // run fn with this production's data in the tools' memory, out of sight (nothing is shown, saved or left behind):
  // what the Hub and stage pages use to count what is waiting. When the production is already open in a tool, its live data is used.
  function peek(h,fn){const cur=H===h&&PROD;const H0=H;let old=null;
    if(!cur){old=snapState();swap(h);try{setData(fromRecs().st);applyCal()}catch(e){setData(old);swap(H0);return undefined}}
    try{return fn()}finally{if(!cur){setData(old);swap(H0)}}}
  // a split view across two tools (Storyboard | Shot List, Shooting Order | Call Sheets): the side being worked on
  // becomes the open tool (its side menu and header) without reopening anything
  function retool(t){if(!H||!PROD||!t||TOOL===t||!TOOLNAV[t])return;GroveLoad.tool(t);if(SCN&&t!=='sched')offScn();TOOL=t;remember()}
  window.GroveBoard={opened,refresh(){if(H&&PROD)applyRemote()},show,leave,seed,where,dayHTML,peek,retool,tool:()=>TOOL,handle:()=>H,
    sdLink,fdLink,dry,fdChoices,sdUnlink,sdWatch,sdTakeOn,castAs,fdKey:ck};
})();
