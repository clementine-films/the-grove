/* The Grove · Call Sheets · Travel.
   Each shoot day has its own plan (trv~D, area 'call'): the crew meet and its crew call, vehicles (seats, driver, where
   they park), how each person gets in (own way to the crew meet, own way to set, or picked up by a vehicle) and home,
   and what is going where (Equipment, the day's elements). Every time works back from each person's call; nothing is
   accepted that gets someone there late without saying so.
   Travel minutes are always typed by the user. Each one is remembered (legs record) by the two places, the way of
   travel and the time of day, and offered next time as a starting value.
   Constraints & goal (trvcfg) feed Suggest plan, which searches assignments that obey every rule and scores them by the
   chosen goal. Suggestions never apply themselves: the suggested plan is shown beside the current one first. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const GP=()=>window.GrovePeople;
  const COLORS=['#2f5d8a','#bd5103','#3f7a4a','#7a3f7a','#8a6d1f','#1f6f7a'];
  const MODES=['Walk','Subway','Bus','Bike','Rideshare','Car service','Own car'];
  const PERIODS=[[0,420,'before 7 AM'],[420,600,'7–10 AM'],[600,960,'10 AM–4 PM'],[960,1140,'4–7 PM'],[1140,2880,'after 7 PM']];
  // a vehicle's Source. One saved as Production before Dec 26 has none until it's picked (Checks asks)
  const VKIND=['Rental','Personal','Rideshare'];
  const noSrc=v=>!VKIND.includes(v.kind);
  const GOALS=[['best','Overall best','Balances everyone’s travel time, the longest trip and the number of stops'],['late','Everyone leaves as late as possible','Pushes the earliest departure from home as late as it can go'],['simple','Simplest plan','Fewest pickups and vehicles'],['drivers','Shortest days for drivers','Keeps each driver’s day from leaving home to getting home as short as it can']];
  const RULES=[
    ['with','rides with','A','B','Both ways, same vehicle'],['apart','never rides with','A','B',''],['nodrive','never drives','A','',''],
    ['nopick','is never picked up','A','',''],['ride','always rides in a vehicle','A','',''],['own','travels on their own','A','',''],
    ['inveh','rides in','A','V',''],['maxpick','has at most N pickups','V','N',''],['leaveafter','Nobody leaves home before','T','',''],
    ['maxtrip','Nobody travels more than N min one way','N','',''],['buffer','Everyone arrives at least N min before their call','N','',''],['driverday','No driver’s day longer than N hours','N','','']];
  let day=null,view='am',psel=null,vsel=null,isel=null,pending=null,cfgOpen=false;

  // ---------- small helpers
  const dur=m=>{m=Math.round(m||0);const h=Math.floor(m/60),mm=m%60;return h?`${h} hr${mm?' '+mm+' min':''}`:`${mm} min`};
  const clk=m=>m==null||isNaN(m)?'—':clock(m);
  // the site's one time reader (grove-time.js)
  function parseT(s,call){return GroveTime.read(s,call!=null?call:GroveTime.callOf(day))}
  const per=t=>(PERIODS.find(p=>t>=p[0]&&t<p[1])||PERIODS[0])[2];
  const norm=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
  const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
  const SN=L=>(L||[]).reduce((s,o)=>s+(o&&o.seat||1),0);
  function evalE(){try{return schedE()}catch(e){return window._E||{L:{}}}}
  const days=()=>Object.keys(DAYS).map(Number).sort((a,b)=>a-b);
  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['call'])};
  // CT36: who may share the plan or the Map, as the database rules have it: an owner, or whoever Call Sheets belongs to
  const canShare=()=>{const h=H();return !!window.GroveTeam&&!!h&&(h.isOwner()||((h.member&&h.member()||{}).ow||[]).includes('call'))};

  // ---------- records
  const blank=()=>({meet:'',crewCall:null,loadIn:null,loadOut:null,veh:[],ppl:{},cargo:{},moves:{}});
  function plan(d){const h=H();const r=h&&h.get('trv~'+d);const p=Object.assign(blank(),r&&r.d?JSON.parse(JSON.stringify(r.d)):{});return window.GroveCall&&GroveCall.meetFill?GroveCall.meetFill(d,p):p}
  function save(d,p){const h=H();if(!h||!canEdit())return;dropHomes();cleanPpl(p,HA);if(window.GroveCall&&GroveCall.meetFix)GroveCall.meetFix(p);h.put('trv~'+d,{t:'trv',ar:'call',w:['call'],d:p})}
  function cfg(){const h=H();const r=h&&h.get('trvcfg');return Object.assign({rules:[],goal:'best'},r&&r.d?JSON.parse(JSON.stringify(r.d)):{})}
  function saveCfg(c){const h=H();if(h&&canEdit())h.put('trvcfg',{t:'trvcfg',ar:'call',w:['call'],d:c})}
  function legs(){const h=H();const r=h&&h.get('legs');return (r&&r.d&&r.d.m)||{}}
  function legKey(a,b,mode,t){return `${norm(a)}→${norm(b)}·${norm(mode)}·${per(t||420)}`}
  // a home is remembered by its name (3.21). A trip saved before, under the address or under the person's old name, is still found
  const HM={rev:-1,m:{}};
  function homes(){const rv=window.GroveCache?GroveCache.rev:0;if(HM.rev===rv&&rv)return HM.m;HM.rev=rv;HM.m={};const G=GP();if(!G||!G.all)return HM.m;
    for(const p of G.all()){const n=norm(G.homeName(p));if(!HM.m[n])HM.m[n]={id:p.id,al:[G.homeAddr(p.id),G.startSpot(p).home?(p.start||{}).v:''].map(norm).filter(Boolean)}}return HM.m}
  const spotsLike=a=>{const h=homes()[norm(a)];return [norm(a)].concat(h?h.al:[])};
  // the saved trips by where they go and by whose home they start at: a film can have thousands, and one test in Scenarios looks up thousands more
  // (a change to them always saves a new list, never the same one edited, so the list itself says when to sort them again)
  let LX={L:null};
  function legIdx(L){if(LX.L===L)return LX;const I={L,pre:new Map(),ai:new Map(),a:new Map()};const add=(M,q,k)=>{const z=M.get(q);if(z)z.push(k);else M.set(q,[k])};
    for(const k in L){const x=L[k];add(I.pre,k.slice(0,k.lastIndexOf('·')+1),k);if(x&&(x.ai||x.bi)){if(x.ai)add(I.ai,x.ai,k);add(I.a,norm(x.a),k)}}LX=I;return I}
  function legGet(a,b,mode,t){if(!a||!b)return null;if(norm(a)===norm(b))return 0;const L=legs();const A=spotsLike(a),B=spotsLike(b),md=norm(mode),pr=per(t||420);
    for(const x of A)for(const y of B){const k=`${x}→${y}·${md}·${pr}`;if(L[k])return L[k].m}
    const I=legIdx(L);let best=null;for(const x of A)for(const y of B)for(const k of I.pre.get(`${x}→${y}·${md}·`)||[])if(!best||L[k].at>best.at)best=L[k];
    if(best)return best.m;const ha=(homes()[norm(a)]||{}).id,hb=(homes()[norm(b)]||{}).id;if(!ha&&!hb)return null;
    for(const k of (ha?I.ai.get(ha):I.a.get(norm(a)))||[]){const x=L[k];if(norm(x.mode)!==md)continue;if((ha?x.ai===ha:norm(x.a)===norm(a))&&(hb?x.bi===hb:norm(x.b)===norm(b))&&(!best||(x.p===pr)-(best.p===pr)>0||(x.p===best.p&&x.at>best.at)))best=x}
    return best?best.m:null}
  function legSet(a,b,mode,t,m){const h=H();if(!h||!canEdit())return;dropHomes();const L=Object.assign({},legs());const k=legKey(a,b,mode,t);const ha=(homes()[norm(a)]||{}).id,hb=(homes()[norm(b)]||{}).id;
    if(m==null||m==='')delete L[k];else L[k]={m:Math.max(0,Math.round(+m)),at:Date.now(),a,b,mode,p:per(t||420),...(ha?{ai:ha}:{}),...(hb?{bi:hb}:{})};const r0=h.get('legs');h.put('legs',{t:'legs',ar:'call',w:['call'],d:Object.assign({},r0&&r0.d?JSON.parse(JSON.stringify(r0.d)):{},{m:L})})}
  // home addresses an earlier version saved with a trip, a route note, a pickup spot or the Map's lookups become the home's name.
  // Runs with the first change made by someone allowed contact info; never an Undo step
  let DH='',HA={};
  // a pickup spot or start typed as the person's own home address is just their home
  function cleanPpl(o,m){let ch=false;for(const id in o.ppl||{}){const x=o.ppl[id];for(const f of ['pick','from'])if(x&&x[f]&&(m[norm(x[f])]||{}).id===id){delete x[f];ch=true}}return ch}
  function dropHomes(){const h=H(),G=GP();if(!h||!G||!G.homeAddr||!h.sensCan||!h.sensCan('contact','v')||!(h._sensOn||{}).contact)return;const m={};for(const p of G.all()){if(!G.startSpot(p).home)continue;const x=norm(G.homeAddr(p.id));if(x)m[x]={n:G.homeName(p),id:p.id}}
    const sig=h.id+JSON.stringify(m);if(DH===sig)return;DH=sig;HA=Object.assign({},m);const ops=new Set(G.ops().map(o=>norm(o.address)).concat(Object.values(LOCS||{}).map(o=>norm(o.address))));for(const x of ops)delete m[x];if(!Object.keys(m).length)return;
    const quiet=h.quiet||(f=>f());quiet(()=>{const r=h.get('legs');if(r&&r.d){const o=JSON.parse(JSON.stringify(r.d));let ch=false;const M2={};
        for(const k in o.m||{}){const x=o.m[k];const A=m[norm(x.a)],B=m[norm(x.b)];if(!A&&!B){if(!M2[k]||M2[k].at<x.at)M2[k]=x;continue}ch=true;if(A){x.a=A.n;x.ai=A.id}if(B){x.b=B.n;x.bi=B.id}const nk=`${norm(x.a)}→${norm(x.b)}·${norm(x.mode)}·${x.p||per(420)}`;if(!M2[nk]||M2[nk].at<x.at)M2[nk]=x}
        const N2={};for(const k in o.notes||{}){const [a,b]=k.split('→');const A=m[a],B=m[b];if(A||B)ch=true;N2[`${A?norm(A.n):a}→${B?norm(B.n):b}`]=o.notes[k]}
        if(ch){o.m=M2;if(o.notes)o.notes=N2;h.put('legs',{t:'legs',ar:'call',w:['call'],d:o})}}
      for(const d of days()){const q=h.get('trv~'+d);if(!q||!q.d)continue;const o=JSON.parse(JSON.stringify(q.d));if(cleanPpl(o,HA))h.put('trv~'+d,{t:'trv',ar:'call',w:['call'],d:o})}
      if(window.GroveTMap&&GroveTMap.dropHomes)GroveTMap.dropHomes(Object.keys(m))})}

  // ---------- the day's facts (from the Schedule, the Sequencer, People and Locations)
  // People 64: where cars park is the day's parking: each location's, or the day's own spot on its Map (Call Sheets works it out).
  // A vehicle keeps 'loc:<place>' or 'map:<id>'; an older Set Operations crew parking it was given still reads.
  let PKC={at:0,d:null,L:[]};
  function parkOpts(d){if(PKC.d===d&&Date.now()-PKC.at<400)return PKC.L;let L=[];try{L=((GroveCall.spots(d)||{}).Parking||[]).filter(x=>x.name).map(x=>({id:x.today?'map:'+x.id:'loc:'+x.loc,name:x.name,addr:x.addr||''}))}catch(x){}
    const seen=new Set();L=L.filter(x=>seen.has(x.name.toLowerCase())?false:(seen.add(x.name.toLowerCase()),true));PKC={at:Date.now(),d,L};return L}
  function parkOf(d,id){if(!id)return null;const o=parkOpts(d).find(x=>x.id===id);if(o)return o;const op=(GP()?GP().ops():[]).find(x=>x.id===id);return op?{id,name:op.name||op.address||'',addr:op.address||''}:null}
  function facts(d){return window.GroveSeqSync?GroveSeqSync.held(()=>factsH(d)):factsH(d)}
  function factsH(d){return GP()&&GP().asOf?GP().asOf(d,()=>facts_(d)):facts_(d)}
  function facts_(d){const E=evalE();const L=E.L[d];const ct=castTimes(E.L)[d]||{};const p=plan(d);
    const seqd=SEQ.days&&SEQ.days[d]&&SEQ.days[d].rows&&SEQ.days[d].rows.length;
    let onset=L?L.call:(DAYS[d]&&DAYS[d].call)||420,wrap=L?L.wrap:onset+600;
    if(seqd){try{onset=seqCall(d);const C=seqCalc(d);const ends=C.rows.map(o=>o.start+(o.tot||0));if(ends.length)wrap=Math.max(...ends)}catch(e){}}
    let CM=null;if(window.GroveCall)try{CM=GroveCall.model(d,{E})}catch(e){CM=null}
    if(CM){onset=CM.onset;wrap=CM.wrapStart}
    // CT33: a day the Day Tracker is running wraps when every other screen says it does (GroveCall.dayT)
    let LT=null;try{const t=GroveCall.dayT(d);if(t&&t.live)LT=t}catch(e){}if(LT)wrap=LT.wrap;
    const strips=L?L.rows.filter(r=>r.t==='STRIP'):[];
    // the day's visits (GroveCall.visitsOf) and, from them, each stretch at one location: a day that comes back to a place has it twice
    const visits=CM?CM.visits:GroveCall.visitsOf(strips.map(r=>({sc:r.sc,lab:String(r.sc),start:r.start,end:r.end})));
    const runs=CM?CM.runs:GroveCall.runsOf(visits);
    const sets=runs.map(q=>q.loc);
    const setName=sets[0]||'';const ops=GP().ops();const meet=GP().meetOf(p.meet);
    const crewCall=p.crewCall!=null?(p.crewCall-onset>720?p.crewCall-1440:p.crewCall):(meet?onset-60:onset);
    const people=[];const seen=new Set();
    if(CM){for(const x of CM.cast){if(seen.has(x.id)){const o=people.find(o=>o.id===x.id);if(o&&x.ch)o.label+=' / '+x.ch;continue}seen.add(x.id);people.push({id:x.id,p:GP().get(x.id)||GP().castPP(x.ck),kind:'cast',call:x.wcall,out:x.release,label:x.ch,ri:x.ri,rj:x.rj})}
      for(const x of CM.dps){if(seen.has(x.id))continue;seen.add(x.id);people.push({id:x.id,p:GP().dpPP(x.role),kind:'dp',call:x.wcall,out:x.release,label:x.role,ri:x.ri,rj:x.rj})}}
    else for(const ck in ct){let pp=GP().castPP(ck);if(GP().mainId(pp.id)!==pp.id)pp=GP().get(GP().mainId(pp.id))||pp;if(seen.has(pp.id)){const o=people.find(o=>o.id===pp.id);if(o){o.call=Math.min(o.call,ct[ck].call);o.out=Math.max(o.out,ct[ck].out);o.label+=' / '+((CAST[ck]||{}).ch||'')}continue}seen.add(pp.id);people.push({id:pp.id,p:pp,kind:'cast',call:ct[ck].call,out:ct[ck].out,label:`${(CAST[ck]||{}).ch||''}`})}
    if(!CM)for(const role of GP().dpRoles()){const sc=strips.filter(r=>String((S[r.sc].d||{})['Featured Extras']||'').split(/\s*[,;\n]\s*/).map(x=>x.trim()).includes(role));if(!sc.length)continue;
      const pp=GP().dpPP(role);if(seen.has(pp.id))continue;seen.add(pp.id);const f=Math.min(...sc.map(r=>r.start)),l=Math.max(...sc.map(r=>r.end));
      people.push({id:pp.id,p:pp,kind:'dp',call:Math.floor((f-P.prep)/5)*5,out:l+P.release,label:role})}
    for(const x of GP().crewRoles()){if(seen.has(x.p.id))continue;seen.add(x.p.id);const pp=x.p;people.push({id:pp.id,p:pp,kind:'crew',call:null,out:null,label:(pp.roles||[]).map(r=>r.title).filter(Boolean).join(' / '),dept:x.r.dept||''})}
    const out=[];
    for(const o of people){const pl=p.ppl[o.id]||{};if(pl.off)continue;const nm=GP().nameOf(o.p);if(!nm&&o.kind!=='crew')continue;
      const rep=pl.rep||(o.kind==='crew'?(meet?'meet':'set'):(p.castRep==='meet'&&meet?'meet':'set'));
      const call=pl.call!=null?pl.call:(o.kind==='crew'?(rep==='meet'?crewCall:onset):o.call);
      const setBy=o.kind==='crew'?onset:o.call;
      // 3.21: a home is its name here, for everyone. homeTxt() adds the address for the producer and the driver
      const sp=GP().startSpot(o.p);const typed=pl.from&&GP().STREET.test(pl.from);const from=meet&&meet.home===o.id?meet.name:pl.from?(typed?`${nm||'Someone'}’s start, Day ${d}`:pl.from):sp.at;
      o.home=(typed||(meet&&meet.home===o.id)||(!pl.from&&sp.home))?1:0;o.typedFrom=typed?pl.from:'';
      out.push(Object.assign(o,{name:nm||'Unnamed',rep,call,setBy:Math.min(setBy,rep==='set'?call:setBy),from,
        rel:o.kind==='crew'?(pl.wrapE!=null?pl.wrapE:LT?LT.release:CM?CM.release:wrap+(p.loadOut||0)):(o.out!=null?o.out:wrap),drives:o.p.drives,minor:!!o.p.minor,
        titles:(o.p.roles||[]).map(r=>(r.title||'').toLowerCase()),depts:(o.p.roles||[]).map(r=>(r.dept||'').toUpperCase())}))}
    // CT17: the stretch of the day each person first and last works in. Crew: the whole day, unless their own call comes after a move, or their
    // early wrap before one. The set they go to, and the one they leave from, are theirs, not the day's
    for(const o of out){const pl=p.ppl[o.id]||{};if(o.ri==null)o.ri=o.kind==='crew'?(pl.call!=null&&o.rep==='set'?GroveCall.runIn(runs,o.call):0):GroveCall.runIn(runs,o.call);
      if(o.rj==null)o.rj=Math.max(o.ri,GroveCall.runOut(runs,o.kind==='crew'?pl.wrapE??null:o.rel))}
    // P39 (Dec 21, as mocked: "Mira (15) + Carla, guardian"): a minor's adult on set travels with them and takes a seat, unless that adult is already in the plan
    for(const o of out){if(!o.minor)continue;const t=String(o.p.onset||'').trim();if(!t)continue;const lo=t.toLowerCase();if(out.some(x=>x!==o&&x.name&&lo.includes(x.name.toLowerCase())))continue;o.gd=t;o.seat=2}
    // company moves: only when the day changes location
    const bans=CM?CM.rows.filter(r=>r.kind==='MOVE'):L?L.rows.filter(r=>r.t==='MOVE'):[];
    const moves=[];for(let i=1;i<runs.length;i++){const A=runs[i-1],B=runs[i];const mv=bans.filter(r=>r.end<=B.start+0.01&&r.start>=A.start).pop();moves.push({a:A.loc,b:B.loc,ai:i-1,bi:i,at:mv?mv.start:A.end,due:B.start})}
    return {d,E,L,CM,onset,wrap,crewCall,meet,setName,lastSet:sets[sets.length-1]||setName,sets,visits,runs,people:out,moves,plan:p,ops}}

  const setAt=(F,i)=>(F.runs[i]||{}).loc||(i?F.lastSet:F.setName);
  // on the company move from stretch i to the next: whoever is there by then and still works after it
  const onMove=(F,R,o,m)=>{const V=(R.P[o.id]||{}).veh&&R.V[R.P[o.id].veh];return (V?Math.min(V.di,o.ri):o.ri)<=m.ai&&o.rj>=m.bi};

  // ---------- what's going where
  function cargo(F){const items=[];const g=(SEQ.gear&&SEQ.gear.items)||{},kits=(SEQ.gear&&SEQ.gear.kits)||{};const seenKit=new Set();
    for(const id in g){const it=g[id];if(it.hide)continue;const n=eqOn(it,F.d);if(!n)continue;
      if(it.kit&&kits[it.kit]){if(seenKit.has(it.kit))continue;seenKit.add(it.kit);const inK=Object.values(g).filter(x=>x.kit===it.kit&&!x.hide&&eqOn(x,F.d));
        items.push({k:'kit:'+it.kit,name:kits[it.kit].name||'Kit',sub:inK.map(x=>x.name).join(', '),grp:kits[it.kit].dept||it.dept,eq:1});continue}
      items.push({k:'eq:'+id,name:it.name,sub:n>1?'× '+n:'',grp:it.dept,eq:1})}
    const skip=['Cast','Featured Extras','Background','Production notes','Intimacy','Minors','Safety / NYU level','Permit / insurance','Light / weather','Visual effects'];const els=new Set();(F.L?F.L.rows:[]).filter(r=>r.t==='STRIP').forEach(r=>(S[r.sc].els||[]).forEach(e=>els.add(e)));
    for(const e of els){const x=EL[e];if(!x||skip.includes(x.cat))continue;items.push({k:'el:'+e,name:x.name,sub:(x.qty||1)>1?'× '+x.qty:'',grp:x.cat})}
    return items}
  const critDefault=it=>it.eq&&/^camera$/i.test(it.grp);
  // who usually travels with an item: its department, plus the DP and Director for camera
  function affinity(it,o){const g=String(it.grp||'').toUpperCase();const map={CAMERA:['CAMERA'],GRIP:['GRIP'],ELECTRIC:['ELECTRIC'],SOUND:['SOUND'],SFX:['SFX','SPECIAL EFFECTS'],'VIDEO VILLAGE':['CAMERA','PRODUCTION'],
      PROPS:['PROPS'],WARDROBE:['WARDROBE'],'SET DRESSING':['ART DEPARTMENT','SET DRESSING'],'HAIR & MAKEUP':['HAIR & MAKEUP'],'MAKEUP & HAIR':['HAIR & MAKEUP'],MAKEUP:['HAIR & MAKEUP'],HAIR:['HAIR & MAKEUP']};
    const ds=map[g]||[g];if(o.depts.some(x=>ds.includes(x)))return true;
    if(g==='CAMERA'&&o.titles.some(t=>/^(director|director of photography|dp|cinematographer)$/.test(t)))return true;return false}

  // ---------- the engine: one plan → every time, every check
  function compute(F,p,rules){p=p||F.plan;rules=rules||cfg().rules.filter(r=>r.on!==false);const res={P:{},V:{},missing:[],late:[],broken:[],un:[],cost:0};
    const meetName=F.meet?(F.meet.name||F.meet.address||'Crew meet'):'';
    res.legs=[];const need=(a,b,mode,t,who)=>{const m=legGet(a,b,mode,t);const k=legKey(a,b,mode,t);if(a&&b&&norm(a)!==norm(b)){const L=res.legs.find(x=>x.k===k);if(L)L.n++;else res.legs.push({k,a,b,mode,t,who,m,n:1})}if(m==null){if(!res.missing.some(x=>x.k===k))res.missing.push({k,a,b,mode,t,who})}return m};
    // a vehicle starts at the Crew Meet (older plans), at its driver's home, or (a rideshare) at its first rider's
    const vStart=v=>v.kind==='Rideshare'?'ride':(F.meet&&v.start!=='home'?'meet':'home');
    const meetStop=v=>!!F.meet&&v.kind!=='Rideshare'&&(vStart(v)==='meet'||!v.skip);res.vStart=vStart;res.meetStop=meetStop;
    const way=o=>{const pl=p.ppl[o.id]||{};const dv=p.veh.find(v=>v.driver===o.id&&v.kind!=='Rideshare');if(dv)return {w:'drive',veh:dv.id};if(pl.way==='none')return {w:'none'};
      if(pl.way==='pickup'&&p.veh.some(v=>v.id===pl.veh))return {w:'pickup',veh:pl.veh};
      if(pl.way==='meet'&&F.meet&&p.veh.some(v=>v.id===pl.veh&&meetStop(v)))return {w:'meet',veh:pl.veh};
      if(pl.way==='meet'&&F.meet)return {w:'meetown'};if(!pl.way&&F.meet&&o.rep==='meet')return {w:'meetown'};return {w:'set'}};
    const PI={};for(const o of F.people){const w=way(o);PI[o.id]=Object.assign({o,pl:p.ppl[o.id]||{}},w);res.P[o.id]={way:w.w,veh:w.veh||null,o}}
    // vehicles
    for(const v of p.veh){const aboard=F.people.filter(o=>PI[o.id].veh===v.id);const drv=aboard.find(o=>PI[o.id].w==='drive');
      const picks=aboard.filter(o=>PI[o.id].w==='pickup').sort((a,b)=>((PI[a.id].pl.ord??99)-(PI[b.id].pl.ord??99)));
      const sk=vStart(v),ms=meetStop(v);const stops=[];
      // it goes to the first set anyone aboard is needed at
      const di=aboard.length?Math.min(...aboard.map(o=>o.ri)):0;
      if(sk==='meet')stops.push({at:meetName,kind:'meet',who:drv?[drv]:[]});else if(sk==='home')stops.push({at:drv?drv.from:'',kind:'start',who:drv?[drv]:[]});
      picks.forEach(o=>stops.push({at:PI[o.id].pl.pick||o.from,kind:'pick',who:[o]}));
      if(sk==='home'&&ms)stops.push({at:meetName,kind:'meet',who:aboard.filter(o=>PI[o.id].w==='meet')});stops.push({at:setAt(F,di),kind:'set'});
      if(sk==='meet')stops[0].who=stops[0].who.concat(aboard.filter(o=>PI[o.id].w==='meet'));
      let tot=0,ok=true;const segs=[];for(let i=1;i<stops.length;i++){const m=need(stops[i-1].at,stops[i].at,'Car',F.crewCall,v.name);segs.push(m);if(m==null)ok=false;else tot+=m}
      const deadline=aboard.length?Math.min(...aboard.map(o=>o.setBy-(bufferOf(rules)))):F.onset;
      const binder=aboard.slice().sort((a,b)=>a.setBy-b.setBy)[0]||null;
      const mi=stops.findIndex(s=>s.kind==='meet');const earliest=mi>=0?F.crewCall+(p.loadIn||0):-Infinity;
      // whoever is aboard before the Crew Meet and reports there needs the vehicle there by their call
      const meetDL=mi>0?stops.slice(0,mi).flatMap(s=>s.who||[]).filter(o=>o.rep==='meet').reduce((a,o)=>Math.min(a,o.call),Infinity):Infinity;
      const n=stops.length,ar=Array(n).fill(null),lv=Array(n).fill(null);let lim=null;
      if(v.leave!=null){lv[0]=ar[0]=v.leave;if(mi===0&&lv[0]<earliest){lv[0]=earliest;lim='loadin'}
        for(let i=1;i<n;i++){ar[i]=lv[i-1]+(segs[i-1]||0);lv[i]=i===mi?Math.max(ar[i],earliest):ar[i]}}
      else if(ok){ar[n-1]=lv[n-1]=deadline;
        for(let i=n-2;i>=0;i--){let L=ar[i+1]-segs[i];if(i===mi){if(L<earliest){L=earliest;lim='loadin'}lv[i]=L;ar[i]=Math.min(L,meetDL)}else{lv[i]=ar[i]=L}}
        if(lim)for(let i=mi+1;i<n;i++){ar[i]=lv[i-1]+segs[i-1];lv[i]=ar[i]}}
      const dep=lv[0],arr=ar[n-1];
      res.V[v.id]={v,aboard,drv,picks,stops,segs,tot,dep,arr,ok,binder,spare:arr!=null&&aboard.length?deadline-arr:null,lim,ar,lv,mi,sk,deadline,di}}
    // people, morning
    for(const o of F.people){const I=PI[o.id],R=res.P[o.id];const mode=I.pl.mode||(I.w==='drive'||I.w==='meet'||I.w==='meetown'?'Subway':'Subway');R.mode=mode;
      if(I.w==='none'){Object.assign(R,{un:true,leave:null,arrive:null,reach:null,at:'set',callAt:o.rep==='meet'&&F.meet?'meet':'set',target:o.call,spare:null});res.un.push(o);continue}
      if(I.w==='pickup'){const V=res.V[I.veh];const i=V.stops.findIndex(s=>s.kind==='pick'&&s.who[0]===o);R.leave=i>=0?V.ar[i]:null;R.pickAt=R.leave;R.arrive=V.arr;R.reach=V.arr;R.at='set'}
      else if(I.w==='drive'&&res.V[I.veh].sk==='home'){const V=res.V[I.veh];R.leave=V.dep;R.arrive=V.arr;R.atMeet=V.mi>=0?V.ar[V.mi]:null;const mt=o.rep==='meet'&&R.atMeet!=null;R.reach=mt?R.atMeet:V.arr;R.at=mt?'meet':'set'}
      else if(I.w==='drive'||I.w==='meet'){const V=res.V[I.veh];const vl=V.mi>=0?V.lv[V.mi]:V.dep;
        if(F.meet){const m=need(o.from,meetName,mode,F.crewCall,o.name);const by=o.rep==='meet'?Math.min(o.call,vl!=null?vl:o.call):(vl!=null?vl:o.call);
          R.own=m;R.leave=m!=null?by-m:null;R.atMeet=by;R.reach=o.rep==='meet'?by:V.arr;R.arrive=V.arr;R.at=o.rep==='meet'?'meet':'set'}
        else{R.leave=V.dep;R.arrive=V.arr;R.reach=V.arr;R.at='set'}}
      else if(I.w==='meetown'){const m=need(o.from,meetName,mode,F.crewCall,o.name);const m2=need(meetName,setAt(F,o.ri),I.pl.mode2||'Subway',F.crewCall,o.name);
        R.own=m;R.by=o.rep==='meet'?o.call:Math.min(o.call,o.setBy);R.leave=m!=null?o.call-m:null;R.atMeet=o.call;R.arrive=m2!=null?Math.max(o.call,o.setBy-m2)+m2:null;R.reach=o.rep==='meet'?o.call:R.arrive;R.at=o.rep}
      else{const m=need(o.from,setAt(F,o.ri),mode,o.call,o.name);R.own=m;const by=Math.min(o.call,o.setBy)-bufferOf(rules);R.by=by;R.leave=m!=null?by-m:null;R.arrive=m!=null?by:null;R.reach=R.arrive;R.at='set'}
      const target=o.rep==='meet'&&F.meet?o.call:Math.min(o.call,o.setBy);
      R.callAt=o.rep==='meet'&&F.meet?'meet':'set';R.target=target;
      const setT=o.setBy;R.spare=R.arrive!=null?setT-R.arrive:null;
      if(R.arrive!=null&&R.arrive>setT+0.01||(R.atMeet!=null&&o.rep==='meet'&&R.atMeet>o.call+0.01)){R.late=true;res.late.push(o)}}
    // going home
    const retLeg=(a,b,mode,t,who)=>need(a,b,mode,t,who);
    for(const v of p.veh){const V=res.V[v.id];if(v.kind==='Rideshare'){V.home=[];V.hDep=null;continue}
      // CT17 (her answer, Dec 27): someone done at a set the vehicle has moved on from is Unassigned until a way home is picked for them
      const vj=V.drv?V.drv.rj:V.aboard.length?Math.max(...V.aboard.map(o=>o.rj)):0;
      const home=F.people.filter(o=>{const hp=(p.ppl[o.id]||{}).home||{};if(o===V.drv)return true;if(hp.way==='own'||hp.way==='none')return false;if(hp.veh)return hp.veh===v.id;return V.aboard.includes(o)&&(hp.way==='same'||o.rj>=vj)});V.home=home;V.hi=home.length?Math.max(...home.map(o=>o.rj)):endRun(F);
      if(!home.length){V.hDep=null;continue}const dep=Math.max(...home.map(o=>o.rel));V.hDep=dep;
      const drops=V.picks.filter(o=>home.includes(o)).slice().reverse().concat(home.filter(o=>!V.aboard.includes(o)));const st=[{at:setAt(F,V.hi),kind:'set'}];
      // vehicles from the driver's home only go back by the Crew Meet when someone got on there (or it's asked for)
      const hasMB=home.some(o=>o!==V.drv&&!drops.includes(o));const rt=v.ret||(V.sk==='home'?(hasMB?'drop':'none'):'meet');const useM=!!F.meet&&rt!=='none';V.hRet=rt;
      if(useM&&rt==='meet')st.push({at:meetName,kind:'meet'});drops.forEach(o=>st.push({at:(p.ppl[o.id]||{}).pick||o.from,kind:'drop',who:[o]}));if(useM&&rt==='drop')st.push({at:meetName,kind:'meet'});
      if(V.drv&&(!F.meet||V.sk==='home'))st.push({at:V.drv.from,kind:'end',who:[V.drv]});
      let t=dep,nm=99;const ht=[t];for(let i=1;i<st.length;i++){const m=retLeg(st[i-1].at,st[i].at,'Car',dep,v.name);if(m==null&&nm===99)nm=i;t+=m||0;ht.push(t)}V.hStops=st;V.hTimes=ht;
      for(const o of home){const R=res.P[o.id];const i=st.findIndex(s=>s.who&&s.who[0]===o);
        // a trip with no minutes yet: nobody after it has a time home
        if(i>=0)R.home=i<nm?ht[i]:null;else if(F.meet&&st.some(s=>s.kind==='meet')){const mi=st.findIndex(s=>s.kind==='meet');const at=mi<nm?ht[mi]:null;const m=retLeg(meetName,o.from,R.mode,dep,o.name);R.home=m!=null&&at!=null?at+m:null;R.homeVia='meet'}
        else R.home=st.length-1<nm?ht[ht.length-1]:null;R.hLeave=dep}}
    for(const o of F.people){const R=res.P[o.id];if(R.hLeave!=null)continue;const hp=(p.ppl[o.id]||{}).home||{};
      // CT28 (her answer, Dec 27): whoever came by rideshare has no way home until one is picked. "Same" is a rideshare home, from the set they finish at
      const rv=R.veh&&p.veh.find(v=>v.id===R.veh),ride=!!rv&&rv.kind==='Rideshare',toRide=hp.way==='same'&&(ride||p.veh.some(v=>v.id===hp.veh&&v.kind==='Rideshare'));
      if(hp.way==='none'||(R.un&&(!hp.way||(hp.way==='same'&&!toRide)))||(R.veh&&!hp.way)||(R.veh&&hp.way==='same'&&!toRide)){R.hUn=true;R.hLeave=o.rel;R.home=null;continue}const mode=toRide?'Rideshare':hp.mode||R.mode;const m=retLeg(setAt(F,o.rj),o.from,mode,o.rel,o.name);R.hLeave=o.rel;R.home=m!=null?o.rel+m:null;R.hMode=mode}
    for(const v of p.veh){const V=res.V[v.id];if(V.drv){const R=res.P[V.drv.id];V.day=R.home!=null&&R.leave!=null?R.home-R.leave:null}}
    // checks: seats, rules
    for(const v of p.veh){const V=res.V[v.id];const na=SN(V.aboard);if(na>(+v.seats||0)&&+v.seats)res.broken.push({k:'seats',v,msg:`${v.name||'Vehicle'} has ${na} people for ${v.seats} seats`});
      if(V.aboard.length&&!V.drv&&v.kind!=='Rideshare')res.broken.push({k:'driver',v,msg:`${v.name||'Vehicle'} has no driver`})}
    for(const r of rules){const A=F.people.find(o=>o.id===r.a),B=F.people.find(o=>o.id===r.b);const RA=A&&res.P[A.id],RB=B&&res.P[B.id];const nm=o=>o?o.name:'';
      const bad=m=>res.broken.push({k:'rule',r,msg:m});
      if(r.t==='with'&&RA&&RB&&(RA.veh||'x')!==(RB.veh||'y'))bad(`${nm(A)} rides with ${nm(B)}`);
      if(r.t==='apart'&&RA&&RB&&RA.veh&&RA.veh===RB.veh)bad(`${nm(A)} never rides with ${nm(B)}`);
      if(r.t==='nodrive'&&RA&&RA.way==='drive')bad(`${nm(A)} never drives`);
      if(r.t==='nopick'&&RA&&RA.way==='pickup')bad(`${nm(A)} is never picked up`);
      if(r.t==='ride'&&RA&&!RA.veh)bad(`${nm(A)} always rides in a vehicle`);
      if(r.t==='own'&&RA&&RA.veh)bad(`${nm(A)} travels on their own`);
      if(r.t==='inveh'&&RA&&RA.veh!==r.v)bad(`${nm(A)} rides in ${(p.veh.find(v=>v.id===r.v)||{}).name||'that vehicle'}`);
      if(r.t==='maxpick')for(const v of p.veh)if((!r.v||r.v===v.id)&&res.V[v.id].picks.length>(+r.n||0))bad(`${v.name} has more than ${r.n} pickup${+r.n===1?'':'s'}`);
      if(r.t==='leaveafter'&&r.tm!=null)for(const o of F.people){const R=res.P[o.id];if(R.leave!=null&&R.leave<r.tm)bad(`${o.name} leaves before ${clk(r.tm)}`)}
      if(r.t==='maxtrip'&&r.n)for(const o of F.people){const R=res.P[o.id];if(R.leave!=null&&R.arrive!=null&&R.arrive-R.leave>+r.n)bad(`${o.name}’s trip is over ${r.n} min`)}
      if(r.t==='driverday'&&r.n)for(const v of p.veh){const V=res.V[v.id];if(V.day!=null&&V.day>r.n*60)bad(`${V.drv.name}’s day as driver is over ${r.n} hr`)}}
    // score
    const goal=cfg().goal||'best';let tt=0,mx=0,earliest=Infinity;for(const o of F.people){const R=res.P[o.id];if(R.leave!=null&&R.arrive!=null){const x=R.arrive-R.leave;tt+=x;mx=Math.max(mx,x);earliest=Math.min(earliest,R.leave)}}
    const npick=Object.values(res.V).reduce((a,V)=>a+V.picks.length,0),nveh=Object.values(res.V).filter(V=>V.aboard.length).length,dday=Object.values(res.V).reduce((a,V)=>a+(V.day||0),0);
    let aff=0;const items=F._cg||(F._cg=cargo(F));for(const it of items){const c=p.cargo[it.k]||{};if(!(c.crit!=null?c.crit:critDefault(it)))continue;const vid=itemVeh(F,res,it,p);if(!vid||!res.V[vid])continue;
      for(const o of F.people)if(affinity(it,o)&&res.P[o.id].veh===vid)aff++}
    // first on location (a soft priority): the earlier these people reach set, the better
    const firsts=firstList();let fpen=0;const arrs=F.people.map(o=>res.P[o.id].arrive).filter(x=>x!=null);const a0=arrs.length?Math.min(...arrs):0;
    for(const o of F.people)if(isFirst(o,firsts)&&res.P[o.id].arrive!=null)fpen+=res.P[o.id].arrive-a0;
    res.stats={tt,mx,earliest:earliest===Infinity?null:earliest,npick,nveh,dday,aff,fpen};
    res.cost=res.un.length*2e4+res.late.length*1e6+res.broken.length*1e5+res.missing.length*1e4+(goal==='late'?-(earliest===Infinity?0:earliest)*40+tt:goal==='simple'?npick*120+nveh*60+tt*0.2:goal==='drivers'?dday*3+tt*0.3:tt+2*mx+12*npick)-aff*15+fpen*0.8;
    return res}
  const FIRST_DEF=['Director','1st AD','DP','Producer','1st AC'];
  function firstList(){const c=cfg();return c.first||FIRST_DEF}
  const ALIAS={'dp':['dp','director of photography','cinematographer'],'1st ad':['1st ad','first ad','1st assistant director','first assistant director'],'1st ac':['1st ac','first ac','1st assistant camera','first assistant camera'],'producer':['producer','co-producer']};
  function isFirst(o,L){return L.some(x=>{const k=x.toLowerCase().trim();const al=ALIAS[k]||[k];return o.titles.some(t=>al.includes(t)||(k==='1st ad'&&GP().is1stAD(t)))||o.name.toLowerCase()===k})}
  const bufferOf=rules=>{const r=(rules||[]).find(x=>x.t==='buffer'&&x.on!==false);return r?+r.n||0:0};

  // ---------- Suggest plan: search assignments that obey every rule, scored by the goal
  function suggest(F){const rules=cfg().rules.filter(r=>r.on!==false);const base=F.plan;
    const vehs=base.veh.filter(v=>v.driver||eligible(F,rules).length);const P0=JSON.parse(JSON.stringify(base));
    // drivers for vehicles without one
    for(const v of P0.veh)if(!v.driver&&v.kind!=='Rideshare'){const e=eligible(F,rules).filter(o=>!P0.veh.some(w=>w.driver===o.id));if(e[0])v.driver=e[0].id}
    const free=F.people.filter(o=>!(base.ppl[o.id]||{}).lk&&!P0.veh.some(v=>v.driver===o.id));
    const opts=o=>{const L=[{way:'set'}];for(const v of P0.veh.filter(v=>v.kind!=='Rideshare')){if(F.meet)L.push({way:'meet',veh:v.id});L.push({way:'pickup',veh:v.id})}if(F.meet)L.push({way:'meet'});return L};
    const score=p=>compute(F,p,rules).cost;
    let best=P0,bc=score(P0);
    const apply=(p,o,x)=>{const q=JSON.parse(JSON.stringify(p));q.ppl[o.id]=Object.assign({},q.ppl[o.id]||{},{way:x.way,veh:x.veh||null});if(x.way==='pickup'){const n=Object.values(q.ppl).filter(y=>y.way==='pickup'&&y.veh===x.veh).length;q.ppl[o.id].ord=n}return q};
    for(let pass=0;pass<6;pass++){let improved=false;
      for(const o of free)for(const x of opts(o)){const q=apply(best,o,x);const c=score(q);if(c<bc-0.5){best=q;bc=c;improved=true}}
      // pickup order within each vehicle
      for(const v of best.veh){const ids=Object.keys(best.ppl).filter(k=>best.ppl[k].way==='pickup'&&best.ppl[k].veh===v.id);if(ids.length<2||ids.length>6)continue;
        for(const perm of perms(ids)){const q=JSON.parse(JSON.stringify(best));perm.forEach((k,i)=>q.ppl[k].ord=i);const c=score(q);if(c<bc-0.5){best=q;bc=c;improved=true}}}
      if(!improved)break}
    const R=compute(F,best,rules);let block=[];
    if(R.late.length||R.broken.length){for(const r of rules){const c2=cfg();const others=rules.filter(x=>x!==r);const R2=compute(F,best,others);if(R2.late.length+R2.broken.length<R.late.length+R.broken.length)block.push(r)}}
    return {p:best,R,block}}
  function perms(a){if(a.length<=1)return [a];const out=[];a.forEach((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).forEach(p=>out.push([x].concat(p))));return out}
  function eligible(F,rules){const no=new Set((rules||[]).filter(r=>r.t==='nodrive').map(r=>r.a));return F.people.filter(o=>(o.drives==='yes'||o.drives==='nc')&&!no.has(o.id)&&!o.minor).sort((a,b)=>(a.drives==='yes'?0:1)-(b.drives==='yes'?0:1))}

  // ===================== THE JOURNEY BOARD (Plan tab, Dec 11) =====================
  // One row per vehicle or group, read left to right: Vehicle or group · Leaves · On the way · Crew Meet · Arrives.
  // Three phases (Getting in · Company move, only when the day changes locations · Going home), errands above the board,
  // own-way groups last (closed until "Show people"), conflicts on their own row and in Checks, gear last night / tonight.
  // A new view on the same trv~D plan: compute() and suggest() still do the work.
  let phase=(()=>{try{return sessionStorage.getItem('g.tvPh')||'in'}catch(x){return 'in'}})();
  const openG=new Set();let findQ='',moOpen=null,ckOpen=false,printOpen=false,LEGS=[],FIXES=[];
  const first=n=>String(n||'').split(' ')[0];
  const rng=(a,b)=>{if(a==null)return '—';if(b==null||Math.round(a)===Math.round(b))return clk(a);const A=clk(a),B=clk(b);return (A.slice(-2)===B.slice(-2)?A.slice(0,-3):A)+'–'+B};
  const minMax=a=>{a=a.filter(x=>x!=null&&isFinite(x));return a.length?[Math.min(...a),Math.max(...a)]:[null,null]};
  const modeWord=m=>({'Car':'drive','Own car':'drive','Subway':'subway','Walk':'walk','Bus':'bus','Bike':'bike','Rideshare':'rideshare','Car service':'car service'}[m]||String(m||'').toLowerCase());
  const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
  const roleOf=o=>o.kind==='cast'?'Cast':(o.label||'Crew');
  const hit=o=>!!findQ&&o.name.toLowerCase().includes(findQ);
  const nm=(o,full)=>`<span class="jb-pp${hit(o)?' hl':''}" data-pid="${esc(o.id)}">${esc(full?o.name:first(o.name))}${o.minor?(o.p&&o.p.age?` (${esc(o.p.age)})`:' (minor)'):''}</span>${o.gd?`<span class="jb-gd">${esc(o.gd)}</span>`:''}`;
  const names=ps=>ps.map(o=>nm(o)).join(', ');
  const nameById=id=>{if(!id)return '';const p=GP().get(id);return p?GP().nameOf(p):''};
  const IC={
    van:'<svg class="jb-ic" viewBox="0 0 24 24"><path d="M2 7h12v9H2zM14 10h4l3 3v3h-7z" fill="none" stroke="#111" stroke-width="1.8"/><circle cx="6" cy="17.5" r="1.8" fill="#111"/><circle cx="17" cy="17.5" r="1.8" fill="#111"/></svg>',
    car:'<svg class="jb-ic" viewBox="0 0 24 24"><path d="M3 15v-3l2-4h14l2 4v3z" fill="none" stroke="#111" stroke-width="1.8"/><circle cx="7" cy="16.5" r="1.8" fill="#111"/><circle cx="17" cy="16.5" r="1.8" fill="#111"/></svg>',
    ride:'<svg class="jb-ic" viewBox="0 0 24 24"><path d="M3 15v-3l2-4h14l2 4v3z" fill="none" stroke="#bd5103" stroke-width="1.8"/><circle cx="7" cy="16.5" r="1.8" fill="#bd5103"/><circle cx="17" cy="16.5" r="1.8" fill="#bd5103"/><path d="M10 4h4" stroke="#bd5103" stroke-width="2"/></svg>',
    sub:'<svg class="jb-ic" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="14" rx="3" fill="none" stroke="#111" stroke-width="1.8"/><path d="M5 11h14" stroke="#111" stroke-width="1.6"/><path d="M8 21l2-3M16 21l-2-3" stroke="#111" stroke-width="1.8"/></svg>',
    walk:'<svg class="jb-ic" viewBox="0 0 24 24"><circle cx="13" cy="4" r="2" fill="#111"/><path d="M12 7l-3 6 3 2-1 6M12 7l3 5h3M9 13l-3 3" fill="none" stroke="#111" stroke-width="1.8"/></svg>',
    own:'<svg class="jb-ic" viewBox="0 0 24 24"><circle cx="8" cy="8" r="3" fill="none" stroke="#111" stroke-width="1.8"/><circle cx="16" cy="9" r="2.5" fill="none" stroke="#111" stroke-width="1.8"/><path d="M3 19c0-3 2-5 5-5s5 2 5 5M13 19c0-2.4 1.4-4 3-4s3 1.6 3 4" fill="none" stroke="#111" stroke-width="1.8"/></svg>'};
  const vIcon=v=>v.kind==='Rideshare'?IC.ride:(+v.seats>=6||/van|bus|truck/i.test(v.name||''))?IC.van:IC.car;
  const ownIcon=m=>/subway|bus/i.test(m)?IC.sub:/walk/i.test(m)?IC.walk:/own car|car service|rideshare/i.test(m)?IC.car:IC.own;
  // "Set 3 · Barn": the number is the visit's, as on the Map and the call sheet. i = which stretch of the day; out = the set being left
  const setLab=(F,i,out)=>{const q=F.runs[i];const n=q?(out?q.nums[q.nums.length-1]:q.nums[0]):0;return 'Set'+(F.visits.length>1&&n?' '+n:'')+' · '+esc(q?q.loc:'No location yet')};
  const endRun=F=>F.runs.length-1;
  // 3.21: whose home it is, with the address only for someone who may see it. o.who: the producer, the driver of that vehicle, or (driver
  // sheets, prod undefined) anyone allowed contact info. A shared page never has one
  let NOADDR=false;
  const homeTxt=(o,x)=>{x=x||{};const n=x.full?o.name:first(o.name);const G=GP();let a='';if(!NOADDR){a=x.sheet?(G.homeAddr(o.id)):x.prod?(G.isProducer()?G.homeAddr(o.id):''):G.homeSee(o.id,x.drv);if(a&&o.typedFrom)a=o.typedFrom}return (o.typedFrom?n+'’s start':n+'’s home')+(a?' · '+a:'')};
  // a stop's place in words
  const placeText=(s,x)=>{const o=(s.who||[])[0];return o&&o.home&&s.kind!=='meet'&&s.kind!=='set'&&s.at===o.from?homeTxt(o,x):s.at||''};
  const meetLab=m=>'Crew Meet · '+esc(m?(m.name||m.address||'Crew Meet'):'');
  // a tappable leg ("12 min drive"), or "add minutes" in red. ctx {ids,f} lets the pop-up change how those people travel.
  const homeP=(o,V)=>esc(o.home?homeTxt(o,{drv:V&&V.drv&&V.drv.id}):first(o.name)+'’s home'+(o.from?' · '+o.from:''));
  function legH(arr,m,ctx){if(!arr||!arr[0]||!arr[1]||norm(arr[0])===norm(arr[1]))return '';const i=LEGS.push({arr,ctx:ctx||null})-1;
    return m==null?`<button type="button" class="jb-leg miss" data-leg="${i}">${cap(modeWord(arr[2]))} · add minutes</button>`:`<button type="button" class="jb-leg" data-leg="${i}">${m} min ${modeWord(arr[2])}</button>`}
  const fixB=x=>x.leg!=null?`<button type="button" class="jb-fix" data-leg="${x.leg}">${esc(x.l)}</button>`:`<button type="button" class="jb-fix" data-fix="${FIXES.push(x.on)-1}">${esc(x.l)}</button>`;
  const tagsH=a=>[...new Set(a||[])].map(t=>`<span class="jb-tag">${esc(String(t).toUpperCase())}</span>`).join('');
  function stopH(s,cls){if(!s)return '<div class="jb-dash">—</div>';return (s.leg?`<div class="jb-lg">${s.leg}</div>`:'')+`<div class="jb-stop ${cls||''}${s.cls?' '+s.cls:''}"><div class="t">${s.t}</div><div class="p">${s.p}</div>${s.ppl?`<div class="ppl">${s.ppl}</div>`:''}${tagsH(s.tags)}</div>`}

  // ---------- gear: where each group sleeps last night and tonight (moves shown in orange)
  function gearGroups(F){const g=[];for(const it of cargo(F)){const k=it.grp||'Other';if(!g.includes(k))g.push(k)}for(const k in (F.plan.gear||{}))if(!g.includes(k))g.push(k);return g}
  function gearOf(F){const p=F.plan;const out={};const prev=days().filter(k=>k<F.d).pop();const pp=prev!=null?plan(prev):null;
    for(const k of gearGroups(F)){const x=(p.gear||{})[k]||{};const pg=pp&&pp.gear&&pp.gear[k];const last=x.last!==undefined?x.last:(pg?(pg.ton!==undefined?pg.ton:pg.last):null)||null;out[k]={last,ton:x.ton!==undefined?x.ton:last}}return out}
  // CT22: a vehicle carries the gear of whoever is in it, from the Gear card: in the morning whoever had it last night, going home whoever has it
  // tonight. An item placed by hand before Dec 11 stays where it was put while its group has nobody on the Gear card
  function itemVeh(F,R,it,p){p=p||F.plan;const g=(F._go||(F._go=gearOf(F)))[it.grp||'Other'];if(g&&g.last)return (R.P[g.last]||{}).veh||'';const c=(p.cargo[it.k]||{}).veh||'';return c.startsWith('p:')?(R.P[c.slice(2)]||{}).veh||'':c}
  const itemsOn=(F,R,vid)=>(F._cg||(F._cg=cargo(F))).filter(it=>itemVeh(F,R,it)===vid);
  function carryV(F,R,vid,home){const G=F._go||(F._go=gearOf(F)),V=R.V[vid];const L=Object.keys(G).filter(k=>{const id=G[k][home?'ton':'last'];return id&&(home?(V.home||[]).some(o=>o.id===id):(R.P[id]||{}).veh===vid)});if(!home)for(const it of itemsOn(F,R,vid))if(!(G[it.grp||'Other']||{}).last)L.push(it.name);return [...new Set(L)]}
  // the same as a list to load: each item, or the group's name when Equipment has nothing in it that day
  function loadOf(F,R,vid){const it=itemsOn(F,R,vid);const has=new Set(it.map(x=>x.grp||'Other'));const G=F._go||(F._go=gearOf(F));return it.concat(Object.keys(G).filter(k=>!has.has(k)&&G[k].last&&(R.P[G[k].last]||{}).veh===vid).map(k=>({name:k,sub:''})))}
  function carryP(F,id,home){const G=F._go||(F._go=gearOf(F));return Object.keys(G).filter(k=>G[k][home?'ton':'last']===id).concat(home?[]:cargo(F).filter(it=>(F.plan.cargo[it.k]||{}).veh==='p:'+id&&!(G[it.grp||'Other']||{}).last).map(it=>it.name))}
  function gearBy(F){const G=gearOf(F);const L={},T={};for(const k in G){if(G[k].last)(L[G[k].last]=L[G[k].last]||[]).push(k);if(G[k].ton)(T[G[k].ton]=T[G[k].ton]||[]).push(k)}return {G,L,T}}

  // ---------- rows: Getting in
  function inRows(F,R,GB){const p=F.plan;const rows=[];const on=ps=>ps.flatMap(o=>GB.L[o.id]||[]);
    for(const v of p.veh){const V=R.V[v.id];if(!V)continue;const ride=v.kind==='Rideshare';const n=V.stops.length;const vn=v.name||(ride?'Rideshare':'Vehicle');
      const S=V.stops.map((s,i)=>{const leg=i?legH([V.stops[i-1].at,s.at,'Car',F.crewCall],V.segs[i-1],null):'';let p0='',ppl='',tags=[],t=clk(i?V.ar[i]:V.lv[0]);let drop='';
        if(s.kind==='start'){p0=V.drv?homeP(V.drv,V):'Driver not chosen';tags=on(s.who||[])}
        else if(s.kind==='pick'){const o=s.who[0];if(ride&&i===0){p0=s.at===o.from?homeP(o,V):esc(s.at||'Pickup spot not set')}else{p0=esc(placeText(s,{drv:V.drv&&V.drv.id})||'Pickup spot not set');ppl='Picks up '+nm(o)}tags=on([o])}
        else if(s.kind==='meet'){p0=meetLab(F.meet);const b=(s.who||[]).filter(o=>o!==V.drv);ppl=[b.length?names(b):'',p.loadIn?'Load-in':'',V.lv[i]!=null&&V.ar[i]!=null&&V.lv[i]-V.ar[i]>=1?'Leaves '+clk(V.lv[i]):''].filter(Boolean).join(' · ');tags=on(s.who||[])}
        else{p0=setLab(F,V.di);tags=on(V.aboard)}
        return {leg,t,p:p0,ppl,tags,cls:s.kind==='meet'?'meet':''}});
      const mid=S.slice(1,n-1),kinds=V.stops.slice(1,n-1).map(s=>s.kind);const meet=V.mi>0?S[V.mi]:null;const way=mid.filter((x,j)=>kinds[j]!=='meet');
      const cf=[];
      for(const o of V.aboard){const r=R.P[o.id];if(!r.late)continue;const atM=o.rep==='meet'&&r.atMeet!=null&&r.atMeet>o.call+0.01;const tgt=atM?o.call:o.setBy,got=atM?r.atMeet:r.arrive;const late=Math.ceil((got-tgt)/5)*5;
        const fx=[];if(!V.lim&&V.dep!=null)fx.push({l:'Leave '+clk(V.dep-late),on:()=>fixLeave(v.id,V.dep-late,V.deadline)});
        if(o!==V.drv)fx.push({l:first(o.name)+' goes own way',on:()=>fixOwn(o.id)});
        cf.push({m:`${esc(first(o.name))}’s ${atM?'crew call':'call'} is ${clk(tgt)}. ${esc(vn)} ${atM?'reaches the Crew Meet':'arrives'} ${clk(got)}.`,fx})}
      V.segs.forEach((m,i)=>{if(m!=null)return;const a=V.stops[i].at,b=V.stops[i+1].at;if(!a||!b)return;cf.push({m:`${esc(a)} → ${esc(b)} has no minutes yet.`,fx:[{l:'Add minutes',leg:LEGS.push({arr:[a,b,'Car',F.crewCall],ctx:null})-1}]})});
      if(!V.drv&&!ride&&V.aboard.length)cf.push({m:`${esc(vn)} has no driver.`,fx:[{l:'Choose a driver',on:()=>{vsel=v.id;psel=null;render()}}]});
      if(+v.seats&&SN(V.aboard)>+v.seats)cf.push({m:`${esc(vn)} has ${SN(V.aboard)} people for ${v.seats} seats.`,fx:[]});
      const head=ride?(V.picks.length?V.picks.map(o=>`${nm(o)} · ${esc(roleOf(o))}`).join('<br>'):'No rider yet'):(V.drv?`${nm(V.drv)} · ${esc(roleOf(V.drv))}`:'No driver yet');
      rows.push({k:'v:'+v.id,v,ic:vIcon(v),name:vn,sub:head,seats:v.seats?`${SN(V.aboard)} of ${v.seats}`:'',full:+v.seats&&SN(V.aboard)>=+v.seats,ride,
        lv:S[0],way,meet,meetTxt:V.mi===0?'':F.meet&&!meet?'Straight to set':'',ar:S[n-1],cf,dropV:v.id,dep:V.dep??1e9})}
    rows.sort((a,b)=>a.dep-b.dep);
    // own way: grouped by how and where they go; each group closed until "Show people"
    const G={};for(const o of F.people){const r=R.P[o.id];if(r.veh||r.un)continue;const dest=r.way==='meetown'?'meet':'set';const k='in|'+r.mode+'|'+dest+(o.ri?'|'+o.ri:'');(G[k]=G[k]||{k,mode:r.mode,dest,ri:o.ri,ps:[]}).ps.push(o)}
    const own=Object.values(G).sort((a,b)=>(a.dest==='meet'?0:1)-(b.dest==='meet'?0:1)||(minMax(a.ps.map(o=>R.P[o.id].leave))[0]??1e9)-(minMax(b.ps.map(o=>R.P[o.id].leave))[0]??1e9));
    for(const g of own){const setN=setAt(F,g.ri);const ps=g.ps.slice().sort((a,b)=>(R.P[a.id].leave??1e9)-(R.P[b.id].leave??1e9));const [l0,l1]=minMax(ps.map(o=>R.P[o.id].leave));const [a0,a1]=minMax(ps.map(o=>R.P[o.id].arrive));
      const toMeet=g.dest==='meet';const m2=toMeet?((p.ppl[ps[0].id]||{}).mode2||'Subway'):null;const park=g.mode==='Own car'?(parkOpts(day)[0]||null):null;
      const lines=ps.map(o=>{const r=R.P[o.id];const to=toMeet?(F.meet.name||F.meet.address||'Crew meet'):setN;return {o,t:r.leave,leg:legH([o.from,to,g.mode,toMeet?F.crewCall:o.call],r.own,{ids:[o.id],f:'mode'}),miss:r.own==null&&!!o.from&&norm(o.from)!==norm(to)}});
      const cf=[];const miss=lines.filter(x=>x.miss);if(miss.length)cf.push({m:miss.length===1?`${esc(first(miss[0].o.name))}: ${esc(miss[0].o.from)} → ${esc(toMeet?F.meet.name:setN)} has no minutes yet.`:`${miss.length} people have no minutes yet.`,fx:[{l:'Add minutes',leg:LEGS.push({arr:[miss[0].o.from,toMeet?(F.meet.name||F.meet.address||'Crew meet'):setN,g.mode,toMeet?F.crewCall:miss[0].o.call],ctx:{ids:[miss[0].o.id],f:'mode'}})-1}],own:1});
      const nc=ps.filter(o=>o.kind==='crew').length,nk=ps.length-nc;
      rows.push({k:g.k,own:1,ic:ownIcon(g.mode),name:'Own way',sub:`${esc(g.mode)} → ${toMeet?'Crew Meet':esc(setLab(F,g.ri).split(' · ')[0])}`,seats:[nc?nc+' crew':'',nk?nk+' cast':''].filter(Boolean).join(' + '),
        lv:{t:rng(l0,l1),p:'From home',tags:ps.flatMap(o=>GB.L[o.id]||[])},way:[],
        meet:toMeet?{t:clk(F.crewCall),p:meetLab(F.meet),ppl:p.loadIn?'Load-in':'',cls:'meet'}:null,meetTxt:toMeet?'':F.meet?'Straight to set':'',
        ar:toMeet?{leg:legH([F.meet.name||F.meet.address||'Crew meet',setN,m2,F.crewCall],legGet(F.meet.name||F.meet.address||'Crew meet',setN,m2,F.crewCall),{ids:ps.map(o=>o.id),f:'mode2'}),t:rng(a0,a1),p:setLab(F,g.ri),tags:[]}
          :{t:rng(a0,a1),p:setLab(F,g.ri),ppl:[ps.length>1&&a0!==a1?'Each at their call':'',park?'Parks at '+esc(park.name||park.addr||'crew parking'):''].filter(Boolean).join(' · '),tags:[]},
        lines,cf,ids:ps.map(o=>o.id),dropO:'own:'+g.dest+':'+g.mode})}
    return rows}

  // ---------- rows: Company move (only when the day changes locations)
  function mvRows(F,R,mi,GB){const p=F.plan;const m=F.moves[mi];if(!m)return [];const rows=[];const A=m.a,B=m.b;const mm=(p.mvm||{})[mi]||'';const meet=mm?GP().meetOf(mm):null;const mN=meet?(meet.name||meet.address||'Crew meet'):'';
    const due=m.due!=null?m.due:null;
    const work=F.people.filter(o=>onMove(F,R,o,m));
    const seatOf=o=>{if(mvUn(F,R,o))return '';const x=((p.ppl[o.id]||{}).mv)||{};if(x.veh!==undefined)return p.veh.some(v=>v.id===x.veh&&v.kind!=='Rideshare')?x.veh:'';const r=R.P[o.id];const v=r.veh&&p.veh.find(y=>y.id===r.veh);return v&&v.kind!=='Rideshare'?v.id:''};
    const on=ps=>ps.flatMap(o=>GB.L[o.id]||[]);
    for(const v of p.veh.filter(v=>v.kind!=='Rideshare')){const V=R.V[v.id];const ps=work.filter(o=>seatOf(o)===v.id||(V&&V.drv===o));if(!ps.length)continue;const vn=v.name||'Vehicle';
      const lk=mi+':'+v.id;const lvT=(p.mvl||{})[lk]!=null?p.mvl[lk]:m.at;const leg=legGet(A,B,'Car',m.at);const arr=leg!=null?lvT+leg:null;const cf=[];
      if(leg==null)cf.push({m:`${esc(A)} → ${esc(B)} has no minutes yet.`,fx:[{l:'Add minutes',leg:LEGS.push({arr:[A,B,'Car',m.at],ctx:null})-1}]});
      else if(due!=null&&arr>due+0.01){const late=Math.ceil((arr-due)/5)*5;cf.push({m:`${esc(setLab(F,m.bi).split(' · ')[0])}’s first scene starts ${clk(due)}. ${esc(vn)} arrives ${clk(arr)}.`,fx:[{l:'Leave '+clk(lvT-late),on:()=>mvLeave(mi,v.id,lvT-late)}]})}
      if(+v.seats&&SN(ps)>+v.seats)cf.push({m:`${esc(vn)} has ${SN(ps)} people for ${v.seats} seats.`,fx:[]});
      rows.push({k:'mv:'+v.id,v,ic:vIcon(v),name:vn,sub:V&&V.drv?`${nm(V.drv)} · ${esc(roleOf(V.drv))}`:'No driver yet',seats:v.seats?`${SN(ps)} of ${v.seats}`:'',full:+v.seats&&SN(ps)>=+v.seats,
        lv:{t:clk(lvT),p:setLab(F,m.ai,1),ppl:names(ps),tags:on(ps)},way:[],meet:null,meetTxt:meet?'Straight to set':'',ar:{leg:legH([A,B,'Car',m.at],leg,null),t:clk(arr),p:setLab(F,m.bi),tags:on(ps)},cf,dropV:v.id,dep:lvT})}
    const G={};for(const o of work){if(mvUn(F,R,o)||seatOf(o)||rows.some(r=>r.v&&R.V[r.v.id]&&R.V[r.v.id].drv===o))continue;const md=((p.ppl[o.id]||{}).mv||{}).mode||'Subway';(G[md]=G[md]||[]).push(o)}
    for(const md in G){const ps=G[md];const l1=meet?legGet(A,mN,md,m.at):legGet(A,B,md,m.at);const md2=meet?(((p.ppl[ps[0].id]||{}).mv||{}).mode2||'Walk'):null;const l2=meet?legGet(mN,B,md2,m.at):null;
      const atM=meet&&l1!=null?m.at+l1:null;const arr=meet?(atM!=null&&l2!=null?atM+l2:null):(l1!=null?m.at+l1:null);const cf=[];
      if(l1==null)cf.push({m:`${esc(A)} → ${esc(meet?mN:B)} has no minutes yet.`,fx:[{l:'Add minutes',leg:LEGS.push({arr:[A,meet?mN:B,md,m.at],ctx:{ids:ps.map(o=>o.id),f:'mv.mode'}})-1}]});
      if(meet&&l2==null)cf.push({m:`${esc(mN)} → ${esc(B)} has no minutes yet.`,fx:[{l:'Add minutes',leg:LEGS.push({arr:[mN,B,md2,m.at],ctx:{ids:ps.map(o=>o.id),f:'mv.mode2'}})-1}]});
      if(arr!=null&&due!=null&&arr>due+0.01)cf.push({m:`${esc(setLab(F,m.bi).split(' · ')[0])}’s first scene starts ${clk(due)}. The ${esc(md.toLowerCase())} group arrives ${clk(arr)}.`,fx:[]});
      const nc=ps.filter(o=>o.kind==='crew').length,nk=ps.length-nc;
      rows.push({k:'mv|'+md,own:1,ic:ownIcon(md),name:'Own way',sub:`${esc(md)} → ${meet?'Crew Meet':esc(setLab(F,m.bi).split(' · ')[0])}`,seats:[nc?nc+' crew':'',nk?nk+' cast':''].filter(Boolean).join(' + '),
        lv:{t:clk(m.at),p:setLab(F,m.ai,1),ppl:names(ps),tags:on(ps)},way:[],meet:meet?{leg:legH([A,mN,md,m.at],l1,{ids:ps.map(o=>o.id),f:'mv.mode'}),t:clk(atM),p:meetLab(meet),ppl:'Headcount',cls:'meet'}:null,meetTxt:'',
        ar:{leg:legH(meet?[mN,B,md2,m.at]:[A,B,md,m.at],meet?l2:l1,{ids:ps.map(o=>o.id),f:meet?'mv.mode2':'mv.mode'}),t:clk(arr),p:setLab(F,m.bi),tags:on(ps)},cf,ids:ps.map(o=>o.id),dropO:'mv:'+md})}
    return rows.sort((a,b)=>(a.own?1:0)-(b.own?1:0)||(a.dep??0)-(b.dep??0))}

  // ---------- rows: Going home
  function homeRows(F,R,GB){const p=F.plan;const rows=[];const off=ps=>ps.flatMap(o=>GB.T[o.id]||[]);
    for(const v of p.veh){const V=R.V[v.id];if(!V||!V.home||!V.home.length||V.hDep==null)continue;const vn=v.name||'Vehicle';const st=V.hStops,tm=V.hTimes,n=st.length;
      const S=st.map((s,i)=>{const leg=i?legH([st[i-1].at,s.at,'Car',V.hDep],legGet(st[i-1].at,s.at,'Car',V.hDep),null):'';const t=clk(tm[i]);
        if(i===0)return {t,p:setLab(F,V.hi,1),ppl:names(V.home),tags:off(V.home)};
        if(s.kind==='drop')return {leg,t,p:esc(placeText(s,{drv:V.drv&&V.drv.id})||'Drop-off not set'),ppl:'Drops off '+nm(s.who[0]),tags:off(s.who)};
        if(s.kind==='meet')return {leg,t,p:meetLab(F.meet),ppl:'Unload',cls:'meet',tags:[]};
        return {leg,t,p:V.drv?homeP(V.drv,V):esc(s.at||''),tags:off(V.drv?[V.drv]:[])}});
      const kinds=st.map(s=>s.kind);const mi=kinds.indexOf('meet');const lastI=n-1;const early=mi>0&&kinds.slice(mi+1,lastI).includes('drop');const way=S.filter((x,i)=>i>0&&i<lastI&&(early||kinds[i]!=='meet'));
      const cf=[];for(let i=1;i<n;i++){if(legGet(st[i-1].at,st[i].at,'Car',V.hDep)==null&&st[i-1].at&&st[i].at&&norm(st[i-1].at)!==norm(st[i].at))cf.push({m:`${esc(st[i-1].at)} → ${esc(st[i].at)} has no minutes yet.`,fx:[{l:'Add minutes',leg:LEGS.push({arr:[st[i-1].at,st[i].at,'Car',V.hDep],ctx:null})-1}]})}
      rows.push({k:'h:'+v.id,v,ic:vIcon(v),name:vn,sub:V.drv?`${nm(V.drv)} · ${esc(roleOf(V.drv))}`:'No driver yet',seats:v.seats?`${SN(V.home)} of ${v.seats}`:'',full:+v.seats&&SN(V.home)>=+v.seats,
        lv:S[0],way,meet:mi>0&&mi<lastI&&!early?S[mi]:null,meetTxt:'',ar:n>1?S[lastI]:null,cf,dropV:v.id,dep:V.hDep})}
    const G={};for(const o of F.people){const r=R.P[o.id];if(r.hUn||F.plan.veh.some(v=>R.V[v.id]&&(R.V[v.id].home||[]).includes(o)))continue;const md=r.hMode||r.mode||'Subway';const k=md+(o.rj<endRun(F)?'|'+o.rj:'');(G[k]=G[k]||[]).push(o)}
    for(const gk in G){const md=gk.split('|')[0],rj=G[gk][0].rj,lastS=setAt(F,rj);const ps=G[gk].slice().sort((a,b)=>(R.P[a.id].hLeave??1e9)-(R.P[b.id].hLeave??1e9));const [l0,l1]=minMax(ps.map(o=>R.P[o.id].hLeave));const [h0,h1]=minMax(ps.map(o=>R.P[o.id].home));
      const lines=ps.map(o=>{const r=R.P[o.id];const mm=legGet(lastS,o.from,md,o.rel);return {o,t:r.hLeave,leg:legH([lastS,o.from,md,o.rel],mm,{ids:[o.id],f:'home.mode'}),miss:mm==null&&!!o.from&&norm(o.from)!==norm(lastS)}});
      const miss=lines.filter(x=>x.miss);const cf=miss.length?[{m:miss.length===1?`${esc(first(miss[0].o.name))}: ${esc(lastS)} → ${esc(miss[0].o.from)} has no minutes yet.`:`${miss.length} people have no minutes yet.`,fx:[{l:'Add minutes',leg:LEGS.push({arr:[lastS,miss[0].o.from,md,miss[0].o.rel],ctx:{ids:[miss[0].o.id],f:'home.mode'}})-1}],own:1}]:[];
      const nc=ps.filter(o=>o.kind==='crew').length,nk=ps.length-nc;
      rows.push({k:'home|'+gk,own:1,ic:ownIcon(md),name:'Own way',sub:`${esc(md)} → home`,seats:[nc?nc+' crew':'',nk?nk+' cast':''].filter(Boolean).join(' + '),
        lv:{t:rng(l0,l1),p:setLab(F,rj,1),tags:off(ps)},way:[],meet:null,meetTxt:'',ar:{t:rng(h0,h1),p:'Home',tags:[]},lines,cf,ids:ps.map(o=>o.id),dropO:'home:'+md})}
    return rows.sort((a,b)=>(a.own?1:0)-(b.own?1:0)||(a.dep??0)-(b.dep??0))}

  function errandsOf(F,ph){return (F.plan.err||[]).filter(e=>(e.ph||'in')===ph)}
  function phases(F){const L=[['in','Getting in',F.meet?'Crew call '+clk(F.crewCall):'Call '+clk(F.onset)]];F.moves.forEach((m,i)=>L.push(['mv'+i,F.moves.length>1?'Company move '+(i+1):'Company move',clk(m.at)]));L.push(['home','Going home','Wrap '+clk(F.wrap)]);return L}
  // Unassigned: whoever's vehicle or group was removed. They stay on the day, on a row of their own, until they get a way in
  function mvUn(F,R,o){const x=(F.plan.ppl[o.id]||{}).mv;return x?!!x.un:!!(R.P[o.id]||{}).un}
  function unOf(F,R,ph){if(ph==='home')return F.people.filter(o=>R.P[o.id].hUn);if(ph.startsWith('mv')){const m=F.moves[+ph.slice(2)];return m?F.people.filter(o=>onMove(F,R,o,m)&&mvUn(F,R,o)):[]}return R.un}
  function rowsFor(F,R,ph){const GB=gearBy(F);const rows=ph==='home'?homeRows(F,R,GB):ph.startsWith('mv')?mvRows(F,R,+ph.slice(2),GB):inRows(F,R,GB);const un=unOf(F,R,ph);
    if(un.length)rows.push({k:'un',own:1,un:1,ic:IC.own,name:'Unassigned',sub:names(un),seats:plural(un.length,'person').replace('persons','people'),lv:null,way:[],meet:null,meetTxt:'',ar:null,ids:un.map(o=>o.id),dropO:'none',
      cf:[{m:un.length===1?`${esc(first(un[0].name))} has no way ${ph==='home'?'home':ph==='in'?'in':'to the next set'} yet.`:`${un.length} people have no way ${ph==='home'?'home':ph==='in'?'in':'to the next set'} yet.`,fx:[]}]});
    return rows}

  // ---------- desktop rows and phone cards (the same row objects)
  // ⋯ on every row: Remove (also ⌫ on the row, or with the vehicle open)
  const moreB=(r,ed)=>!ed||r.un?'':`<span class="jb-mo"><button type="button" class="jb-mob" data-mo="${esc(r.k)}" aria-label="More for ${esc(rowName(r))}" aria-haspopup="menu" aria-expanded="${moOpen===r.k}">⋯</button>${moOpen===r.k?`<span class="jb-menu" role="menu"><button type="button" role="menuitem" data-rmrow="${esc(r.k)}">Remove</button></span>`:''}</span>`;
  const rowName=r=>r.v?(r.v.name||(r.ride?'Rideshare':'Vehicle')):`Own way, ${String(r.k).split('|')[1]||''}`;
  function headD(r,ed){const vb=r.v&&ed?`<button type="button" class="jb-vb" onclick="GroveTravel.pickV('${r.v.id}')">${esc(r.name)}</button>`:esc(r.name);
    const re=r.ride?`<button type="button" class="jb-tag ${r.v.reimb?'re':'off'}" ${ed?`onclick="GroveTravel.reimb('${r.v.id}')"`:'disabled'}>${r.v.reimb?'✓ Reimbursed':'Reimbursed?'}</button>`:'';
    return `<div class="vn">${r.ic}${vb}${moreB(r,ed)}</div><div class="dr">${r.sub}</div>${r.seats?`<span class="jb-st${r.full&&!r.own?' full':''}">${r.seats}</span>`:''}${re}`}
  function peopleD(r){if(!r.lines)return '';const op=openG.has(r.k)||(findQ&&r.lines.some(x=>hit(x.o)));
    return {btn:`<button type="button" class="jb-xp" onclick="GroveTravel.openG('${esc(r.k)}')">${op?'Hide people ▴':'Show people ▾'}</button>`,
      list:op?`<div class="jb-pl">${r.lines.map(x=>`<div><b>${clk(x.t)}</b><span>${nm(x.o,1)} · ${esc(roleOf(x.o))}${x.o.from?' · '+esc(x.o.home?homeTxt(x.o):x.o.from):''}</span>${x.leg||''}</div>`).join('')}</div>`:''}}
  function rowD(r,ed){const pl=peopleD(r);const dv=r.dropV?`data-drop="veh:${r.dropV}"`:r.dropO?`data-drop="${esc(r.dropO)}"`:'';
    return `<div class="jb-row${r.cf.length?' jb-bad':''}${r.own?' own':''}" data-k="${esc(r.k)}" ${dv}>
      <div class="jb-who">${headD(r,ed)}</div><div>${stopH(r.lv)}${pl.btn||''}</div>
      <div ${r.dropV?`data-drop="veh:${r.dropV}:pick"`:''}>${r.way.length?r.way.map(s=>stopH(s)).join(''):'<div class="jb-dash">—</div>'}</div>
      <div ${r.dropV&&r.meet?`data-drop="veh:${r.dropV}:meet"`:''}>${r.meet?stopH(r.meet,'meet'):`<div class="jb-dash">${r.meetTxt||'—'}</div>`}</div>
      <div>${stopH(r.ar,'arr')}</div>${pl.list||''}
      ${r.cf.map(c=>`<div class="jb-cf"><b>⚠ ${c.m}</b>${ed?c.fx.map(fixB).join(''):''}</div>`).join('')}</div>`}
  function cardP(r,ed){const pl=peopleD(r);const ts=(s,k,arr)=>s?`${s.leg?`<div class="jb-tlg">${s.leg}</div>`:''}<div class="jb-ts${arr?' arr':''}"><div class="t">${s.t}</div><div>${k?`<div class="k">${k}</div>`:''}<div class="p">${s.p}</div>${s.ppl?`<div class="ppl">${s.ppl}</div>`:''}${tagsH(s.tags)}</div></div>`:'';
    return `<div class="jb-pc${r.cf.length?' jb-bad':''}" data-k="${esc(r.k)}"><div class="h">${r.ic}<div><div class="vn">${r.v&&ed?`<button type="button" class="jb-vb" onclick="GroveTravel.pickV('${r.v.id}')">${esc(r.name)}</button>`:esc(r.name)}</div><div class="dr">${r.sub}</div></div>${r.seats?`<span class="jb-st${r.full&&!r.own?' full':''}">${r.seats}</span>`:''}${moreB(r,ed)}</div>
      ${r.ride?`<div style="padding:6px 12px 0">${headD(r,ed).split('</span>').pop()}</div>`:''}
      <div class="jb-tl">${ts(r.lv,'Leaves')}${r.way.map(s=>ts(s,'')).join('')}${r.meet?ts(r.meet,'Crew Meet'):''}${ts(r.ar,'Arrives',1)}</div>
      ${r.lines?(pl.list?pl.list.replace('jb-pl','jb-pl ph'):'')+`<div class="jb-more">${pl.btn}</div>`:''}
      ${r.cf.map(c=>`<div class="jb-pcf"><b>⚠ ${c.m}</b>${ed&&c.fx.length?`<div class="fx">${c.fx.map(fixB).join('')}</div>`:''}</div>`).join('')}</div>`}

  // ---------- Checks: every conflict and missing time in this phase, plus rules not met
  function checks(F,R,rows,ph){const L=[];
    for(const v of F.plan.veh){if(noSrc(v))L.push({who:v.name||'Vehicle',m:`${esc(v.name||'This vehicle')} has no Source.`,fx:[{l:'Rental',on:()=>setV(v.id,'kind','Rental')},{l:'Personal',on:()=>setV(v.id,'kind','Personal')}]});
      if(v.kind==='Rental'){const g=rentOf(v);if(g&&(F.d<g.first||F.d>g.last))L.push({who:v.name||'Vehicle',m:`${esc(v.name||'This rental')} is rented for ${g.first===g.last?'Day '+g.first:`Days ${g.first} to ${g.last}`}, and it’s used on Day ${F.d}.`,fx:[{l:F.d<g.first?`Rent From Day ${F.d}`:`Rent Through Day ${F.d}`,on:()=>setRent(v.id,F.d<g.first?'first':'last',F.d)}]})}}
    for(const r of rows)for(const c of r.cf)L.push({who:r.own?r.sub.replace(/<[^>]+>/g,''):r.name,m:c.m,fx:c.fx});
    if(ph==='in')for(const b of R.broken)if(b.k==='rule')L.push({who:'Rule',m:esc(b.msg),fx:[]});return L}

  // ---------- typed values never change by themselves: when what they were based on changes, ask (shared change card)
  function changeCards(F,R){const GC=window.GroveChange;if(!GC||!canEdit())return '';const p=F.plan;const out=[];
    for(const v of p.veh){const V=R.V[v.id];if(!V||v.leave==null||!v.lb||v.lb.dl==null||V.deadline==null)continue;const dT=v.lb.tot!=null&&V.ok?Math.round(V.tot-v.lb.tot):0;const same=Math.round(v.lb.dl)===Math.round(V.deadline);if(same&&!dT)continue;const nx=v.leave+(V.deadline-v.lb.dl)-dT;
      if(dT){const by=same?'':` It’s needed by ${clk(V.deadline)} now, not ${clk(v.lb.dl)}.`;out.push(GC.card({src:'ROUTE',who:esc(v.name||'Vehicle'),title:`${esc(v.name||'Vehicle')}’s departure ${clk(v.leave)} was typed for a ${dur(v.lb.tot)} trip. The trip is ${dur(V.tot)} now.${by}`,
        btns:[{l:'Keep '+clk(v.leave),on:`GroveTravel.lbKeep('${v.id}')`},{l:'Leave '+clk(nx),p:1,on:`GroveTravel.fixLeaveV('${v.id}',${nx})`}]}));continue}
      out.push(GC.card({src:'CALL TIMES',who:esc(v.name||'Vehicle'),title:`${esc(v.name||'Vehicle')}’s departure ${clk(v.leave)} was typed for a ${clk(v.lb.dl)} arrival. ${V.binder?esc(first(V.binder.name))+'’s call now needs it by':'It’s now needed by'} ${clk(V.deadline)}.`,
        btns:[{l:'Keep '+clk(v.leave),on:`GroveTravel.lbKeep('${v.id}')`},{l:'Leave '+clk(nx),p:1,on:`GroveTravel.fixLeaveV('${v.id}',${nx})`}]}))}
    // a departure set for a company move, once the move, the next set's start or the drive has changed
    F.moves.forEach((m,mi)=>{for(const v of p.veh){const lk=mi+':'+v.id,t=(p.mvl||{})[lk],b=(p.mvb||{})[lk];if(t==null||!b)continue;const n=mvBasis(F,m);const d=mvShift(b,n);if(!d||!d.by)continue;const nx=t+d.by;const st=esc(setLab(F,m.bi).split(' · ')[0]);
      out.push(GC.card({src:'COMPANY MOVE',who:esc(v.name||'Vehicle'),title:`${esc(v.name||'Vehicle')}’s departure ${clk(t)} was set for ${d.k==='due'?`${st} starting ${clk(b.due)}. It starts ${clk(n.due)} now.`:d.k==='leg'?`a ${dur(b.leg)} drive. The drive is ${dur(n.leg)} now.`:`a move at ${clk(b.at)}. The move is at ${clk(n.at)} now.`}`,
        btns:[{l:'Keep '+clk(t),on:`GroveTravel.mvKeep(${mi},'${v.id}')`},{l:'Leave '+clk(nx),p:1,on:`GroveTravel.mvLeave(${mi},'${v.id}',${nx})`}]}))}});
    return out.join('')}
  const mvBasis=(F,m)=>({at:Math.round(m.at),due:m.due!=null?Math.round(m.due):null,leg:legGet(m.a,m.b,'Car',m.at)});
  function mvShift(b,n){const by=(b.due!=null&&n.due!=null?n.due-b.due:n.at-b.at)-(b.leg!=null&&n.leg!=null?n.leg-b.leg:0);if(b.due!==n.due)return {k:'due',by};if(b.leg!=null&&n.leg!=null&&b.leg!==n.leg)return {k:'leg',by};if(b.at!==n.at)return {k:'at',by:by||n.at-b.at};return null}
  function mvLeave(mi,vid,t){const F=facts(day),m=F.moves[mi];if(!m)return;const lk=mi+':'+vid;mut(q=>{q.mvl=Object.assign({},q.mvl||{},{[lk]:t});q.mvb=Object.assign({},q.mvb||{},{[lk]:mvBasis(F,m)})})}
  function mvKeep(mi,vid){const F=facts(day),m=F.moves[mi];if(!m)return;mut(q=>{q.mvb=Object.assign({},q.mvb||{},{[mi+':'+vid]:mvBasis(F,m)})})}

  function boardPage(ks,tabs){const F=facts(day);const p=F.plan;const R=compute(F);const ed=canEdit();LEGS=[];FIXES=[];
    const ph0=phases(F);if(!ph0.some(x=>x[0]===phase))phase='in';
    const top=`<div class="tv-top jb-top"><h1>Travel</h1><span class="tv-days">${ks.map(k=>`<button class="${k===day?'on':''}" onclick="GroveTravel.day(${k})">Day ${k}${DAYS[k]&&DAYS[k].date?' · '+esc(DAYS[k].date):''}</button>`).join('')}</span>${tabs}
      <div class="sp">${canShare()?`<button class="tv-b" onclick="GroveTravel.share()">Share</button>`:''}<span class="jb-pm"><button class="tv-b" onclick="GroveTravel.printMenu()">Print ▾</button>${printOpen?`<span class="jb-menu"><button onclick="GroveTravel.print()">Driver sheets</button><button onclick="GroveTravel.printMove()">Movement plan</button><span class="jb-bw">${GrovePrint.bwToggle()}</span></span>`:''}</span>
      ${ed?(resetAsk?`<span class="tv-seg"><button onclick="GroveTravel.reset(1)">Start Day ${day} over</button><button onclick="GroveTravel.reset(0)">Keep it</button></span>`:`<button class="tv-b" onclick="GroveTravel.reset()">Start over</button>`):''}</div></div>`;
    if(!F.people.length)return top+`<div class="gp-empty">No one is working Day ${day} yet. Add crew in People; cast come from the Schedule.</div>`;
    const rows=rowsFor(F,R,phase);const ck=checks(F,R,rows,phase);const ph=phase;
    let h=top+changeCards(F,R);
    if(!F.setName)h+=`<div class="tv-card warn">No location on Day ${day}’s scenes yet. Give its scenes a location on the Schedule to plan travel to set.</div>`;
    // phase tabs, and the phase's Crew Meet line
    const phT=`<div class="jb-phases" role="tablist">${ph0.map(([k,l,s])=>`<button type="button" role="tab" class="${k===ph?'on':''}" onclick="GroveTravel.phase('${k}')"><span class="lg">${l}</span><span class="sh">${k==='in'?'Getting in':k.startsWith('mv')?'Co. move':'Home'}</span><small>${s}</small></button>`).join('')}</div>`;
    let ml='';const dis=ed?'':'disabled';
    if(ph==='in'&&F.meet)ml=`<div class="jb-ml"><span>${meetLab(F.meet)}</span>${ed?`<button class="jb-a" onclick="GroveTravel.meetAsk('in')">Change</button>`:''}<span>Crew call <b>${window.GroveGo?GroveGo.fact(clk(F.crewCall),{t:'call',p:'Days',f:'input[aria-label="Crew call"]',o:{day:F.d},title:'Crew call · Days'}):clk(F.crewCall)}</b></span><label>Load-in <input class="n" type="number" min="0" step="5" ${dis} data-fk="li" value="${p.loadIn??''}" onchange="GroveTravel.setF('loadIn',this.value)"> min</label>${ed?`<button class="jb-a" onclick="GroveTravel.meetDel('in')">Remove Crew Meet</button>`:''}</div>`;
    else if(ph.startsWith('mv')&&(p.mvm||{})[+ph.slice(2)]){const mm=GP().meetOf(p.mvm[+ph.slice(2)]);ml=`<div class="jb-ml"><span>${meetLab(mm)}</span>${ed?`<button class="jb-a" onclick="GroveTravel.meetAsk('${ph}')">Change</button><button class="jb-a" onclick="GroveTravel.meetDel('${ph}')">Remove Crew Meet</button>`:''}</div>`}
    else if(ph==='home')ml=`<div class="jb-ml"><span>Wrap ${clk(F.wrap)}</span><label>Crew load-out <input class="n" type="number" min="0" step="5" ${dis} data-fk="lo" value="${p.loadOut??(F.CM?F.CM.loadOut:'')}" onchange="GroveTravel.setF('loadOut',this.value)"> min</label></div>`;
    const E=errandsOf(F,ph);
    const er=`<div class="jb-err"><span class="lab">Errands</span>${E.map(e=>`<button type="button" class="jb-e" data-er="${esc(e.id)}" ${ed?`onclick="GroveTravel.errand('${e.id}')"`:''}><b>${esc(e.what||'Errand')}</b> · ${esc(first(nameById(e.who))||'Someone')}${e.where?' · '+esc(e.where):''}${e.t!=null?' '+clk(e.t):''}${e.to?' → '+esc(e.to):''}</button>`).join('')}${ed?`<button class="tv-b" onclick="GroveTravel.errand()">+ Errand</button>`:''}<input class="jb-find" data-fk="find" placeholder="Find someone" aria-label="Find someone" value="${esc(findQ)}" oninput="GroveTravel.find(this.value)"></div>`;
    const board=`<div class="jb-board jb-desk"><div class="jb-bh"><div>Vehicle or group</div><div>Leaves</div><div>On the way</div><div>Crew Meet</div><div>Arrives</div></div>${rows.map(r=>rowD(r,ed)).join('')||`<div class="jb-none">No one travels in this phase.</div>`}</div>`;
    const cards=`<div class="jb-ph">${ck.length?`<button type="button" class="jb-chk" onclick="GroveTravel.ckOpen()"><b>⚠ ${plural(ck.length,'check')}</b><span>${ckOpen?'Hide':'View'}</span></button>${ckOpen?`<div class="jb-card">${ckH(ck,ed)}</div>`:''}`:''}${rows.map(r=>cardP(r,ed)).join('')}</div>`;
    const adds=ed?`<div class="jb-adds"><button class="tv-b" onclick="GroveTravel.addV()">+ Vehicle</button><button class="tv-b" onclick="GroveTravel.addRide()">+ Rideshare</button>${(ph==='in'&&!F.meet)||(ph.startsWith('mv')&&!(p.mvm||{})[+ph.slice(2)])?`<button class="tv-b" onclick="GroveTravel.meetAsk('${ph}')">+ Crew Meet</button>`:''}
      <span class="sp"><button class="tv-b" onclick="GroveTravel.rules()">Constraints &amp; goal${cfg().rules.filter(r=>r.on!==false).length?' · '+cfg().rules.filter(r=>r.on!==false).length:''}</button><button class="tv-b" onclick="GroveTravel.copy()">Copy from another day</button><button class="tv-b o" onclick="GroveTravel.suggest()">Suggest plan</button></span></div>`:'';
    // side: Checks, Gear, Rentals & rideshares
    const G=gearOf(F);const who=gearPeople(F);const gk=Object.keys(G);
    const gearC=gk.length?`<div class="jb-card"><h2>Gear</h2><table class="jb-gear"><tr><th></th><th>Last night</th><th>Tonight</th></tr>${gk.map(k=>{const g=G[k];const mv=g.ton&&g.last&&g.ton!==g.last;const sel=(f,v)=>ed?`<select aria-label="${esc(k)} ${f==='last'?'last night':'tonight'}" class="${f==='ton'&&mv?'mv':''}" onchange="GroveTravel.gear(${JSON.stringify(k).replace(/"/g,'&quot;')},'${f}',this.value)"><option value="">Not set</option>${who.map(o=>`<option value="${esc(o.id)}" ${v===o.id?'selected':''}>${esc(first(o.name))}’s</option>`).join('')}</select>`:`<span class="${f==='ton'&&mv?'mv':''}">${v?esc(first(nameById(v)))+'’s':'—'}</span>`;
        const crit=/^camera$/i.test(k)?F.people.filter(o=>o.titles.some(t=>/^(director|director of photography|dp|cinematographer)$/.test(t))).map(o=>first(o.name)):[];
        return `<tr><td><b>${esc(k)}</b>${crit.length?`<div class="jb-sug">Rides best with ${esc(crit.join(', '))}</div>`:''}</td><td>${sel('last',g.last)}</td><td>${sel('ton',g.ton)}</td></tr>`}).join('')}</table></div>`:'';
    const ren=rentalDays(),rides=rideDays();const rc=ren.length||rides.n?`<div class="jb-card"><h2>Rentals &amp; rideshares</h2><div class="jb-rr">${ren.map(r=>`<div><span>${esc(r.name)}${r.from?`<br><small>${r.from.toLocaleDateString('en-US',{month:'short',day:'numeric'})} – ${r.to.toLocaleDateString('en-US',{month:'short',day:'numeric'})}</small>`:''}</span><b>${plural(r.n,'day')}</b></div>`).join('')}${rides.n?`<div><span>Rideshares, reimbursed</span><b>${rides.re} of ${rides.n}</b></div>`:''}</div>${seesBB()?`<div style="padding:0 12px 10px"><button class="tv-b" onclick="openIncoming()">Budget Incoming</button></div>`:''}</div>`:'';
    const side=`<div class="jb-side"><div class="jb-card jb-ckc"><h2>Checks${ck.length?` <i>${ck.length}</i>`:''}</h2>${ck.length?ckH(ck,ed):'<div class="jb-ck">All clear.</div>'}</div>${gearC}${rc}</div>`;
    return h+`<div class="jb-wrap"><div class="jb-main">${phT}${ml}${E.length||ed?er:''}${board}${cards}${adds}</div>${side}</div>`}
  const ckH=(L,ed)=>L.map(c=>`<div class="jb-ck"><b>${esc(c.who)}</b> · ${c.m}${ed&&c.fx.length?`<div class="fx">${c.fx.map(fixB).join('')}</div>`:''}</div>`).join('');
  function gearPeople(F){const seen=new Set();const L=[];F.people.forEach(o=>{if(!seen.has(o.id)){seen.add(o.id);L.push(o)}});const G=gearOf(F);for(const k in G)for(const id of [G[k].last,G[k].ton])if(id&&!seen.has(id)){seen.add(id);L.push({id,name:nameById(id)||'Someone'})}return L}
  function rideDays(){let n=0,re=0;for(const d of days())for(const v of plan(d).veh)if(v.kind==='Rideshare'){n++;if(v.reimb)re++}return {n,re}}

  // ---------- fixes and edits from the board
  // what a typed departure was typed for: the trip's length then (CT29). With minutes missing there is no length to compare
  function basis(vid,p){try{const V=compute(facts(day)).V[vid];return V&&V.ok?{tot:V.tot}:{}}catch(e){return {}}}
  function fixLeave(vid,t,dl){mut(p=>{const v=p.veh.find(x=>x.id===vid);if(!v)return;v.leave=Math.floor(t/5)*5;v.lb={dl,...basis(vid,p)}})}
  function fixOwn(id){const F=facts(day);const o=F.people.find(x=>x.id===id);mut(p=>{const x=p.ppl[id]=Object.assign({},p.ppl[id]||{});x.veh='';x.way=o&&o.rep==='meet'&&F.meet?'meet':'set';x.lk=true})}
  function setWays(ids,f,mode){mut(p=>{for(const id of ids){const x=p.ppl[id]=Object.assign({},p.ppl[id]||{});
    if(f==='mode'||f==='mode2')x[f]=mode;else if(f==='home.mode')x.home=Object.assign({},x.home||{},{mode});else if(f==='mv.mode'||f==='mv.mode2')x.mv=Object.assign({},x.mv||{},{[f.slice(3)]:mode})}})}
  // the leg pop-up: How (own-way legs only), Minutes, Route note (remembered on every day that uses the leg), Google Maps, Done
  function noteKey(a,b){return `${norm(a)}→${norm(b)}`}
  function legNotes(){const h=H();const r=h&&h.get('legs');return (r&&r.d&&r.d.notes)||{}}
  function setNote(a,b,t){const h=H();if(!h||!canEdit())return;const r=h.get('legs');const d=Object.assign({m:{}},r&&r.d?JSON.parse(JSON.stringify(r.d)):{});d.notes=Object.assign({},d.notes||{});const k=noteKey(a,b);if(t&&t.trim())d.notes[k]=t;else delete d.notes[k];h.put('legs',{t:'legs',ar:'call',w:['call'],d})}
  function usedOn(a,b){const out=[];for(const d of days()){try{const F=facts(d);const R=compute(F);const hits=R.legs.some(L=>norm(L.a)===norm(a)&&norm(L.b)===norm(b))||F.moves.some(m=>norm(m.a)===norm(a)&&norm(m.b)===norm(b));if(hits)out.push(d)}catch(x){}}return out}
  const listWords=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
  function addrOf(x){const F=facts(day);if(LOCS[x]&&LOCS[x].address)return LOCS[x].address;const ms=[F.meet].concat(Object.values(F.plan.mvm||{}).map(id=>GP().meetOf(id))).filter(Boolean);const m=ms.find(m=>m.name===x||m.address===x);const o=F.people.find(o=>o.home&&o.from===x);if(o||(m&&m.home)){const V=o&&compute(F).P[o.id];const v=V&&V.veh&&F.plan.veh.find(y=>y.id===V.veh);const a=GP().homeSee(o?o.id:m.home,v&&v.driver);return a?(o&&o.typedFrom)||a:''}return m&&m.address?m.address:x}
  function legPop(i,ev){const L=LEGS[i];if(!L||!canEdit())return;const old=document.getElementById('jbLeg');if(old)old.remove();let [a,b,mode,t]=L.arr;const ctx=L.ctx;
    const box=document.createElement('div');box.id='jbLeg';box.className='jb-pop';const ph=innerWidth<=700;
    const draw=()=>{const cur=legGet(a,b,mode,t);const used=usedOn(a,b);const nt=legNotes()[noteKey(a,b)]||'';
      const how=ctx?[['Own car','Drive'],['Subway','Subway'],['Walk','Walk']]:[];if(ctx&&!how.some(x=>x[0]===mode))how.push([mode,mode]);
      const gm=`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(addrOf(a))}&destination=${encodeURIComponent(addrOf(b))}&travelmode=${/subway|bus/i.test(mode)?'transit':/walk/i.test(mode)?'walking':/bike/i.test(mode)?'bicycling':'driving'}`;
      box.innerHTML=`${ph?'<div class="grab"></div>':''}<h2>${esc(a)} → ${esc(b)}</h2><div class="sub">${ctx?'':'Drive'}${ctx?'':' · '}${esc(per(t||420))}</div>
        ${ctx?`<div class="fld"><label>How</label><div class="jb-seg">${how.map(([m,l])=>`<button type="button" class="${m===mode?'on':''}" data-m="${esc(m)}">${esc(l)}</button>`).join('')}</div></div>`:''}
        <div class="fld"><label for="jbMin">Minutes</label><div class="jb-min"><button type="button" class="stp" data-s="-5" aria-label="5 minutes less">−</button><input id="jbMin" type="number" min="0" step="5" value="${cur??''}"><button type="button" class="stp" data-s="5" aria-label="5 minutes more">+</button></div></div>
        <div class="fld"><label for="jbNote">Route note</label><textarea id="jbNote" rows="3">${esc(nt)}</textarea>${used.length?`<div class="used">Used on ${used.length>1?'Days':'Day'} ${listWords(used.map(String))}</div>`:''}</div>
        <div class="gm"><a class="tv-b" href="${gm}" target="_blank" rel="noopener">Open in Google Maps</a><button type="button" class="tv-b o" data-done="1">Done</button></div>`;
      const mi=box.querySelector('#jbMin');mi.oninput=()=>{legSet(a,b,mode,t,mi.value===''?null:mi.value);render()};
      box.querySelector('#jbNote').oninput=e=>{clearTimeout(box._nt);box._nt=setTimeout(()=>setNote(a,b,e.target.value),400)};
      box.querySelectorAll('.stp').forEach(s=>s.onclick=()=>{const v=Math.max(0,(+mi.value||0)+ +s.dataset.s);mi.value=v;legSet(a,b,mode,t,v);render()});
      box.querySelectorAll('[data-m]').forEach(s=>s.onclick=()=>{mode=s.dataset.m;setWays(ctx.ids,ctx.f,mode);draw()});
      box.querySelector('[data-done]').onclick=()=>close()};
    const dim=document.createElement('div');dim.id='jbDim';dim.className='jb-dim';
    const close=()=>{const n=box.querySelector('#jbNote');if(n&&box._nt){clearTimeout(box._nt);setNote(a,b,n.value)}box.remove();dim.remove();document.removeEventListener('keydown',esc_)};
    const esc_=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',esc_);dim.onclick=close;
    draw();document.body.appendChild(dim);document.body.appendChild(box);
    if(!ph){const r=ev&&ev.target&&ev.target.getBoundingClientRect?ev.target.getBoundingClientRect():{left:innerWidth/2-170,bottom:innerHeight/3};
      box.style.left=Math.max(10,Math.min(innerWidth-360,r.left))+'px';box.style.top=Math.max(10,Math.min(innerHeight-box.offsetHeight-10,r.bottom+6))+'px'}
    const mi=box.querySelector('#jbMin');if(mi&&!ph){mi.focus();mi.select()}}
  // + Crew Meet / Change: pick from Set Operations or someone's home, for this phase
  function meetAsk(ph){const F=facts(day);const p=F.plan;const ops=F.ops.slice().sort((a,b)=>(a.type==='Crew Meet'?0:1)-(b.type==='Crew Meet'?0:1));const hs=GP().homeOpts?GP().homeOpts():[];
    const cur=ph==='in'?p.meet:((p.mvm||{})[+ph.slice(2)]||'');
    modal(`<h2>Crew Meet · ${ph==='in'?'getting in':'company move'}</h2><p>Where crew meet before going on together. Set up places in Locations › Set Operations.</p>
      <select id="jbMeet" style="font:inherit;width:100%;padding:6px">${ops.map(o=>`<option value="${esc(o.id)}" ${cur===o.id?'selected':''}>${esc(o.name||'Unnamed')}${o.type!=='Crew Meet'?' ('+esc(o.type)+')':''}</option>`).join('')}${hs.length?`<optgroup label="Someone’s home">${hs.map(o=>`<option value="${esc(o.id)}" ${cur===o.id?'selected':''}>${esc(o.label)}</option>`).join('')}</optgroup>`:''}${ph==='in'&&GroveCall.meetDef(day)?'<option value="none">None · Everyone Reports to Set</option>':''}</select>
      ${ph==='in'?`<label style="display:block;font-weight:700;margin-top:10px">Applies To<select id="jbMeetD" style="font:inherit;width:100%;padding:6px;margin-top:4px"><option value="">Day ${day} Only</option><option value="all" ${plan(day)._md?"selected":""}>Every Day</option></select></label>`:''}
      <div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GroveTravel.meetSet('${ph}',document.getElementById('jbMeet').value,(document.getElementById('jbMeetD')||{}).value)">Use this Crew Meet</button></div>`)}
  function meetSet(ph,id,all){closeModal();if(!id)return;const none=id==='none';if(ph==='in'&&all){const h=H();if(!h||!canEdit())return;const go=()=>{GroveCall.meetEvery(none?'':id);mut(p=>{delete p._md;p.meet='';p._us=1},false)};h.joinStep?h.joinStep(go):go();render();return}
    if(ph==='in'&&none){meetDel('in');return}if(ph==='in')setF('meet',id);else mut(p=>{p.mvm=Object.assign({},p.mvm||{},{[+ph.slice(2)]:id})})}
  // seen live: removing the Crew Meet keeps the typed crew call (fix-6 1.2)
  function meetDel(ph){if(ph==='in')mut(p=>{p.meet='';for(const k in p.ppl)if(p.ppl[k].way==='meet'){p.ppl[k].way='set';if(!p.veh.some(v=>v.id===p.ppl[k].veh))p.ppl[k].veh=''}});else mut(p=>{const m=Object.assign({},p.mvm||{});delete m[+ph.slice(2)];p.mvm=m});said('Crew Meet removed')}
  // errands: what · who · where · time → destination
  function errand(id){const F=facts(day);const p=F.plan;const e=(p.err||[]).find(x=>x.id===id)||{ph:phase};const ppl=gearPeople(F);const dests=[F.meet?F.meet.name||'Crew Meet':''].concat(F.visits.map(v=>'Set'+(F.visits.length>1?' '+v.n:'')+' · '+(v.loc||v.set))).filter(Boolean);
    modal(`<h2>${id?'Errand':'New errand'}</h2><div class="gp-g">
      <div class="gp-f"><label for="jeW">What</label><input id="jeW" value="${esc(e.what||'')}" placeholder="Lunch run"></div>
      <div class="gp-f"><label for="jeP">Who</label><select id="jeP"><option value="">Choose</option>${ppl.map(o=>`<option value="${esc(o.id)}" ${e.who===o.id?'selected':''}>${esc(o.name)}</option>`).join('')}</select></div>
      <div class="gp-f"><label for="jeA">Where</label><input id="jeA" value="${esc(e.where||'')}" placeholder="Cafe Rustica"></div>
      <div class="gp-f"><label for="jeT">Time</label><input id="jeT" value="${e.t!=null?clk(e.t):''}" placeholder="12:10 PM"></div>
      <div class="gp-f"><label for="jeD">Then to</label><input id="jeD" list="jeDl" value="${esc(e.to||'')}"><datalist id="jeDl">${dests.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div></div>
      <div class="mf">${id?`<button class="btn" onclick="GroveTravel.errandDel('${id}')">Remove errand</button>`:''}<button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GroveTravel.errandSave('${id||''}')">${id?'Save':'Add errand'}</button></div>`)}
  function errandSave(id){const g=k=>(document.getElementById(k)||{}).value||'';const t=parseT(g('jeT'));if(t===undefined){toast('Type a time like 12:10 PM');return}
    const x={id:id||'e'+Date.now().toString(36),ph:phase,what:g('jeW').trim(),who:g('jeP'),where:g('jeA').trim(),t:t??null,to:g('jeD').trim()};
    closeModal();mut(p=>{p.err=(p.err||[]).filter(e=>e.id!==x.id);if(id){const o=(plan(day).err||[]).find(e=>e.id===id);if(o)x.ph=o.ph||x.ph}p.err.push(x)})}
  function errandDel(id){closeModal();const x=(plan(day).err||[]).find(e=>e.id===id);mut(p=>{p.err=(p.err||[]).filter(e=>e.id!==id)});if(x)said((x.what||'Errand')+' removed')}
  // + Rideshare: who rides, and whether production reimburses it
  function addRide(){const F=facts(day);const ppl=F.people.slice().sort((a,b)=>a.name.localeCompare(b.name));
    modal(`<h2>New rideshare</h2><p>For cast production reimburses, or anyone leaving home before 5 AM.</p><div class="gp-f"><label for="jrP">Who rides</label><select id="jrP">${ppl.map(o=>`<option value="${esc(o.id)}">${esc(o.name)} · ${esc(roleOf(o))}</option>`).join('')}</select></div>
      <label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-weight:700"><input type="checkbox" id="jrR" style="width:auto">Reimbursed by production</label>
      <div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GroveTravel.addRideGo()">Add rideshare</button></div>`)}
  function addRideGo(){const id=(document.getElementById('jrP')||{}).value;const re=!!(document.getElementById('jrR')||{}).checked;closeModal();if(!id)return;
    mut(p=>{const vid='r'+Date.now().toString(36);p.veh.forEach(v=>{if(v.driver===id)v.driver=''});p.veh.push({id:vid,name:'Rideshare',kind:'Rideshare',seats:1,driver:'',reimb:re});p.ppl[id]=Object.assign({},p.ppl[id]||{},{way:'pickup',veh:vid,ord:0,lk:true})})}
  // drag a name onto a vehicle (its stops: picked up / boards at the Crew Meet), an own-way group, in any phase
  function dropTo(ids,to){const ph=phase;mut(p=>{const F0=facts(day);for(const id of ids){const x=p.ppl[id]=Object.assign({},p.ppl[id]||{});x.lk=true;const [k,a,b]=to.split(':');
      if(k==='none'){if(ph==='in')p.veh.forEach(y=>{if(y.driver===id)y.driver=''});letGo(p,id,ph);continue}
      if(ph==='home'){if(k==='veh'){x.home=Object.assign({},x.home||{},{way:'same',veh:a})}else{x.home=Object.assign({},x.home||{},{way:'own',veh:'',mode:b||(x.home||{}).mode})}continue}
      if(ph.startsWith('mv')){x.mv=Object.assign({},x.mv||{},k==='veh'?{veh:a}:{veh:'',mode:b||'Subway'});delete x.mv.un;continue}
      if(k==='veh'){const v=p.veh.find(y=>y.id===a);if(!v)continue;if(v.driver===id)continue;p.veh.forEach(y=>{if(y.driver===id)y.driver=''});x.veh=a;
        const meetOk=F0.meet&&v.kind!=='Rideshare'&&(v.start!=='home'||!v.skip);if(b==='meet'&&meetOk)x.way='meet';else if(b==='pick'||!meetOk||v.start==='home'){x.way='pickup';x.ord=Object.values(p.ppl).filter(y=>y!==x&&y.way==='pickup'&&y.veh===a).length}else x.way='meet'}
      else if(k==='own'){p.veh.forEach(y=>{if(y.driver===id)y.driver=''});x.veh='';x.way=a==='meet'?'meet':'set';if(b)x.mode=b}}})}
  let jdrag=null,jswallow=0;
  document.addEventListener('pointerdown',ev=>{if(ev.pointerType==='touch'||ev.button)return;const el=ev.target&&ev.target.closest&&ev.target.closest('.jb-desk [data-pid]');if(!el||!canEdit())return;jdrag={id:el.dataset.pid,x:ev.clientX,y:ev.clientY,lab:el.textContent}});
  document.addEventListener('pointermove',ev=>{if(!jdrag)return;if(!jdrag.g){if(Math.hypot(ev.clientX-jdrag.x,ev.clientY-jdrag.y)<6)return;jdrag.g=document.createElement('div');jdrag.g.className='jb-ghost';jdrag.g.textContent=jdrag.lab;document.body.appendChild(jdrag.g)}
    jdrag.g.style.left=ev.clientX+12+'px';jdrag.g.style.top=ev.clientY+10+'px';document.querySelectorAll('.jb-over').forEach(x=>x.classList.remove('jb-over'));const z=dropAt(ev);if(z)z.classList.add('jb-over')});
  function dropAt(ev){const els=document.elementsFromPoint(ev.clientX,ev.clientY);for(const e of els){const z=e.closest&&e.closest('.jb-desk [data-drop]');if(z)return z}return null}
  document.addEventListener('pointerup',ev=>{if(!jdrag)return;const d=jdrag;jdrag=null;if(!d.g)return;d.g.remove();document.querySelectorAll('.jb-over').forEach(x=>x.classList.remove('jb-over'));jswallow=Date.now();const z=dropAt(ev);if(z)dropTo([d.id],z.dataset.drop)});
  document.addEventListener('click',ev=>{const t=ev.target;if(!t||!t.closest)return;if(Date.now()-jswallow<250&&t.closest('.jb-wrap')){ev.stopPropagation();ev.preventDefault();return}
    const lg=t.closest('.jb-wrap [data-leg]');if(lg){ev.preventDefault();legPop(+lg.dataset.leg,ev);return}
    const mb=t.closest('.jb-wrap [data-mo]');if(mb){moOpen=moOpen===mb.dataset.mo?null:mb.dataset.mo;render();if(moOpen){const x=[...document.querySelectorAll('[data-rmrow]')].find(vis);if(x)x.focus({preventScroll:true})}else focusRow(mb.dataset.mo);return}
    const rm=t.closest('.jb-wrap [data-rmrow]');if(rm){rmRow(rm.dataset.rmrow);return}
    if(moOpen){moOpen=null;render()}
    const fx=t.closest('.jb-wrap [data-fix]');if(fx){const f=FIXES[+fx.dataset.fix];if(f)f();return}
    const pp=t.closest('.jb-wrap [data-pid]');if(pp){psel=pp.dataset.pid;vsel=null;render();return}
    if(printOpen&&!t.closest('.jb-pm')){printOpen=false;render()}},true);
  const vis=x=>!!x&&x.offsetParent!==null;
  const focusRow=k=>{const L=[...document.querySelectorAll('.jb-wrap [data-mo]')].filter(vis);const x=L.find(b=>b.dataset.mo===k)||L[0];if(x)x.focus({preventScroll:true})};
  const said=t=>setTimeout(()=>{try{GroveKeys._g.undoBar(t)}catch(x){}},120);
  // remove a row: a vehicle or rideshare goes from the day, an own-way group is let go. Whoever was on it goes to Unassigned
  function rmRow(k){if(!canEdit())return;moOpen=null;const F=facts(day);const ph=phase;const rows=rowsFor(F,compute(F),ph);const i=rows.findIndex(r=>r.k===k);const r=rows[i];if(!r||r.un)return;const nx=(rows[i+1]&&!rows[i+1].un?rows[i+1]:rows[i-1]||{}).k;
    if(r.v){delV(r.v.id)}else{mut(p=>{for(const id of r.ids||[])letGo(p,id,ph)});said(rowName(r)+' removed')}focusRow(nx)}
  function letGo(p,id,ph){const x=p.ppl[id]=Object.assign({},p.ppl[id]||{});if(ph==='home')x.home=Object.assign({},x.home||{},{way:'none',veh:''});else if(ph.startsWith('mv'))x.mv={un:1};else{x.way='none';x.veh='';x.lk=false}}
  document.addEventListener('keydown',ev=>{if(typeof PROD==='undefined'||!PROD||!window.GroveBoard||GroveBoard.tool()!=='call'||page!=='Travel'||(window.GroveTMap&&GroveTMap.tab()==='map'))return;const t=ev.target;
    if(ev.key==='Escape'&&moOpen){const k=moOpen;moOpen=null;render();focusRow(k);ev.preventDefault();ev.stopImmediatePropagation();return}
    if((ev.key!=='Backspace'&&ev.key!=='Delete')||ev.metaKey||ev.ctrlKey||ev.altKey||!canEdit()||document.querySelector('.modal,.mbk,#jbLeg'))return;if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable="true"]'))return;
    const er=t&&t.closest&&t.closest('[data-er]');const row=t&&t.closest&&t.closest('.jb-wrap [data-k]');if(er){ev.preventDefault();errandDel(er.dataset.er)}else if(row){ev.preventDefault();rmRow(row.dataset.k)}else if(vsel){ev.preventDefault();delV(vsel)}},true);
  // the plan as a shared page: built the same whoever's screen it comes from, so it never has a home address
  function docHTML(h,d){const k=day;day=+d;NOADDR=true;try{const F=facts(day);const R=compute(F);LEGS=[];FIXES=[];const ph=phases(F);
      return `<style>${css}${jcss}</style><div class="jb-doc">${ph.map(([k,l,s])=>{const rows=rowsFor(F,R,k);return `<h2>${esc(l)} · ${esc(s)}</h2><div class="jb-board"><div class="jb-bh"><div>Vehicle or group</div><div>Leaves</div><div>On the way</div><div>Crew Meet</div><div>Arrives</div></div>${rows.map(r=>rowD(Object.assign({},r,{cf:[]}),false)).join('')}</div>`}).join('')}</div>`.replace(/ data-(leg|fix|drop|pid)="[^"]*"/g,'').replace(/ onclick="[^"]*"/g,'')}
    catch(x){return ''}finally{day=k;NOADDR=false}}
  const jcss=`
  .jb-top h1{font:600 30px "EB Garamond",serif}.jb-top .tv-days button{white-space:nowrap}
  .jb-pm{position:relative;display:inline-block}.jb-menu{position:absolute;right:0;top:calc(100% + 4px);z-index:60;background:#fff;border:1.5px solid #111;display:flex;flex-direction:column;min-width:190px;box-shadow:4px 4px 0 #111}
  .jb-mo{position:relative;margin-left:auto}.jb-mob{font:900 15px/1 Lato,sans-serif;color:#111;background:none;border:0;padding:4px 7px;cursor:pointer}.jb-mo .jb-menu{min-width:120px;left:auto}
  .jb-menu>button{font:700 12.5px Lato,sans-serif;text-align:left;padding:9px 12px;border:0;border-bottom:1px solid #ddd6c9;background:#fff;color:#111;cursor:pointer}.jb-menu>button:hover{background:#fbf5ec}.jb-bw{padding:8px 12px}
  .jb-wrap{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:20px;align-items:start}
  .jb-phases{display:inline-flex;border:1.5px solid #111;border-radius:8px;overflow:hidden;background:#fff}
  .jb-phases button{font:400 14px Lato,sans-serif;color:#111;background:#fff;border:0;border-right:1.5px solid #111;padding:8px 16px;cursor:pointer}.jb-phases button:last-child{border-right:0}
  .jb-phases button.on{background:#111;color:#fff;font-weight:700}.jb-phases small{font-size:12px;margin-left:6px;font-weight:400}.jb-phases .sh{display:none}
  .jb-ml{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;margin:12px 0 0;font-size:13px}.jb-ml>span{font-weight:700}
  .jb-ml label{display:inline-flex;gap:6px;align-items:center;font-weight:700}.jb-ml input{font:inherit;border:1.5px solid #c9c0b0;padding:4px 7px;background:#fff;color:#111}.jb-ml input.t{width:92px}.jb-ml input.n{width:60px}
  .jb-a{font:700 12.5px Lato,sans-serif;color:#bd5103;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline}
  .jb-err{display:flex;gap:8px;align-items:center;margin:12px 0;flex-wrap:wrap}.jb-err .lab{font-weight:700;font-size:13px}
  .jb-e{border:1px dashed #bd5103;border-radius:20px;padding:5px 12px;background:#fff;font:400 13px Lato,sans-serif;color:#111;cursor:pointer}.jb-e b{color:#bd5103}
  .jb-find{margin-left:auto;border:1.5px solid #111;border-radius:6px;padding:6px 10px;background:#fff;font:13px Lato,sans-serif;color:#111;min-width:190px}.jb-find::placeholder{color:#111;opacity:1}
  .jb-board{border:1px solid #ddd6c9;border-radius:8px;background:#fff;overflow:hidden}
  .jb-bh,.jb-row{display:grid;grid-template-columns:200px 1.05fr 1.4fr 1.05fr 1fr}
  .jb-bh{background:#111;color:#fff;font:700 12px Lato,sans-serif;text-transform:capitalize}.jb-bh>div{padding:9px 12px}
  .jb-row{border-top:1px solid #ddd6c9;position:relative}.jb-row>div{padding:10px 12px;min-height:70px;min-width:0}.jb-row.jb-bad{box-shadow:inset 4px 0 0 #b00012}
  .jb-row.jb-over,.jb-row>div.jb-over{background:#fbefe4}
  .jb-ic{width:20px;height:20px;flex:none}
  .jb-who .vn{font-weight:700;font-size:14.5px;display:flex;align-items:center;gap:7px}.jb-who .dr{font-size:13px;margin-top:2px}
  .jb-vb{font:700 14.5px Lato,sans-serif;color:#111;background:none;border:0;padding:0;cursor:pointer;text-align:left}.jb-vb:hover{text-decoration:underline}
  .jb-st{font-size:12px;margin-top:4px;display:inline-block;border:1px solid #111;border-radius:10px;padding:0 7px}.jb-st.full{background:#111;color:#fff}
  .jb-stop{border:1px solid #ddd6c9;border-radius:6px;padding:6px 8px;margin-bottom:6px;background:#fff}.jb-stop .t{font-weight:700}.jb-stop .p{font-size:13px}.jb-stop .ppl{font-size:12.5px;margin-top:2px}
  .jb-stop.meet{border-color:#bd5103}.jb-stop.arr{background:#111;color:#fff;border-color:#111}.jb-stop.arr .jb-pp{color:#fff}
  .jb-lg{margin:0 0 5px}.jb-leg{font:400 12px Lato,sans-serif;color:#111;background:none;border:0;border-bottom:1px dotted #111;padding:0;cursor:pointer}.jb-leg.miss{color:#b00012;border-color:#b00012;font-weight:700}
  .jb-tag{display:inline-block;font:700 11px Lato,sans-serif;letter-spacing:.03em;border-radius:3px;padding:1px 6px;margin:3px 4px 0 0;background:#bd5103;color:#fff;border:1px solid #bd5103}
  button.jb-tag{cursor:pointer}.jb-tag.off{background:#fff;color:#bd5103}.jb-tag.re{background:#1f6b2a;border-color:#1f6b2a}
  .jb-dash{font-size:13px;padding-top:6px}
  /* her answer (Dec 21, 3:50 AM): a minor's guardian rides on their own line under the minor, taking a seat */
  .jb-gd{display:block;font-size:12px;font-weight:600;color:#111;line-height:1.3}
  .jb-pp{cursor:grab;border-bottom:1px solid transparent}.jb-pp:hover{border-bottom-color:currentColor}.hl{background:#ffe9a8;color:#111!important;border-radius:3px;padding:0 2px}
  .jb-cf{grid-column:1/-1;display:flex;align-items:center;flex-wrap:wrap;gap:8px 10px;padding:8px 12px 10px 16px!important;min-height:0!important;border-top:1px dashed #b00012;font-size:13px}.jb-cf b{color:#b00012}
  .jb-fix{border:1px solid #b00012;color:#b00012;background:#fff;border-radius:14px;padding:3px 10px;font:700 12.5px Lato,sans-serif;cursor:pointer}
  .jb-xp{border:0;background:none;padding:2px 0;font:700 12.5px Lato,sans-serif;color:#bd5103;cursor:pointer}
  .jb-pl{grid-column:1/-1;padding:4px 12px 12px 212px!important;min-height:0!important;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px 22px;border-top:1px dashed #ddd6c9}
  .jb-pl>div{display:grid;grid-template-columns:62px 1fr auto;gap:6px;font-size:13px;align-items:baseline}
  .jb-none{padding:18px 14px;font-size:13px}
  .jb-adds{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center}.jb-adds .sp{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
  .jb-card{border:1px solid #ddd6c9;border-radius:8px;background:#fff;margin-bottom:14px;overflow:hidden}
  .jb-card h2{font:600 18px "EB Garamond",serif;margin:0;padding:9px 12px;border-bottom:1px solid #ddd6c9;display:flex;justify-content:space-between;align-items:center}
  .jb-card h2 i{font:700 12px Lato,sans-serif;background:#b00012;color:#fff;border-radius:10px;padding:1px 8px}
  .jb-ck{padding:9px 12px;border-bottom:1px solid #ddd6c9;font-size:13px}.jb-ck:last-child{border-bottom:0}.jb-ck .fx{margin-top:6px;display:flex;gap:6px;flex-wrap:wrap}
  .jb-gear{width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed}.jb-gear th:first-child{width:38%}.jb-gear th{background:#111;color:#fff;text-align:left;padding:6px 10px;font-size:12px}.jb-gear td{padding:6px 8px;border-top:1px solid #ddd6c9;vertical-align:top}
  .jb-gear select{font:inherit;border:0;background:transparent;color:#111;padding:0;width:100%;cursor:pointer}.jb-gear .mv{color:#bd5103;font-weight:700}.jb-sug{font-size:11.5px;margin-top:2px}
  .jb-rr{padding:8px 12px}.jb-rr>div{display:flex;justify-content:space-between;font-size:13px;padding:3px 0}
  .jb-ph{display:none}.jb-pc{background:#fff;border:1px solid #ddd6c9;border-radius:10px;margin-bottom:10px;overflow:hidden}.jb-pc.jb-bad{border-color:#b00012}
  .jb-pc .h{display:flex;align-items:center;gap:8px;padding:9px 12px;border-bottom:1px solid #ddd6c9}.jb-pc .h .vn{font-weight:700}.jb-pc .h .dr{font-size:12.5px}.jb-pc .h .jb-st{margin:0 0 0 auto}.jb-pc .h .jb-st+.jb-mo{margin-left:0}.jb-pc .jb-mob{padding:10px 8px;margin:-6px -6px -6px 0}.jb-pc:has(.jb-menu){overflow:visible}.jb-pc .jb-mo .jb-menu{right:0}
  .jb-tl{padding:8px 12px 10px}.jb-ts{display:grid;grid-template-columns:66px 1fr;gap:8px}.jb-ts .t{font-weight:700;font-size:13.5px;padding-top:1px}.jb-ts .p{font-size:13.5px;font-weight:700}.jb-ts .ppl{font-size:12.5px}
  .jb-ts .k{font:700 11px Lato,sans-serif;text-transform:capitalize;color:#bd5103}.jb-ts.arr .p,.jb-ts.arr .t{font-size:14.5px}
  .jb-tlg{margin:4px 0 4px 74px}.jb-pcf{padding:8px 12px;border-top:1px dashed #b00012;font-size:12.5px}.jb-pcf b{color:#b00012}.jb-pcf .fx{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}
  .jb-more{border-top:1px dashed #ddd6c9;padding:7px 12px}.jb-pl.ph{padding:6px 12px 8px!important;display:block;border-top:1px dashed #ddd6c9}.jb-pl.ph>div{grid-template-columns:62px 1fr auto;padding:3px 0;font-size:12.5px}
  .jb-chk{width:100%;margin:0 0 10px;border:1.5px solid #b00012;border-radius:8px;background:#fff;padding:8px 12px;font:13px Lato,sans-serif;color:#111;display:flex;justify-content:space-between;cursor:pointer}.jb-chk b{color:#b00012}
  .jb-ghost{position:fixed;z-index:900;pointer-events:none;background:#111;color:#fff;font:700 12px Lato,sans-serif;padding:4px 8px;border-radius:4px}
  .jb-dim{position:fixed;inset:0;z-index:799;background:rgba(0,0,0,.18)}
  .jb-pop{position:fixed;z-index:800;width:340px;background:#fff;border:1.5px solid #111;border-radius:10px;padding:14px 16px 16px;box-shadow:6px 6px 0 #111;font:14px Lato,sans-serif;color:#111}
  .jb-pop h2{font:600 20px "EB Garamond",serif;margin:0;line-height:1.15}.jb-pop .sub{font-size:13px;margin-top:3px}
  .jb-pop .fld{margin-top:12px}.jb-pop label{display:block;font:700 12px Lato,sans-serif;text-transform:capitalize;margin-bottom:5px}
  .jb-seg{display:flex;border:1.5px solid #111;border-radius:8px;overflow:hidden}.jb-seg button{flex:1;font:400 13.5px Lato,sans-serif;color:#111;background:#fff;border:0;border-right:1.5px solid #111;padding:8px 0;cursor:pointer}.jb-seg button:last-child{border-right:0}.jb-seg button.on{background:#111;color:#fff;font-weight:700}
  .jb-min{display:flex;align-items:center;gap:10px}.jb-min input{border:1.5px solid #111;border-radius:8px;padding:7px 10px;font:700 20px Lato,sans-serif;width:96px;text-align:center;color:#111}
  .jb-min .stp{border:1.5px solid #111;border-radius:8px;width:40px;height:40px;background:#fff;color:#111;font:400 20px Lato,sans-serif;cursor:pointer}
  .jb-pop textarea{width:100%;box-sizing:border-box;border:1.5px solid #111;border-radius:8px;padding:8px 10px;font:14px Lato,sans-serif;color:#111;resize:vertical}.jb-pop .used{font-size:12.5px;margin-top:6px}
  .jb-pop .gm{margin-top:14px;display:flex;gap:10px}.jb-pop .gm>*{flex:1;text-align:center;padding:9px;text-decoration:none;box-sizing:border-box}
  .jb-doc h2{font:600 20px "EB Garamond",serif;margin:18px 0 8px}
  @media(max-width:700px){
    .wrap.tm-on{grid-template-columns:0 1fr auto}.wrap.tm-on .side{overflow:hidden;border:0;padding:0}.wrap.tm-on .main{padding:12px 10px 40px}
    .jb-wrap{display:block}.jb-desk,.jb-ckc{display:none}.jb-ph{display:block;margin-top:10px}
    .jb-phases{display:flex;width:100%}.jb-phases button{flex:1;padding:7px 2px;font-size:13px}.jb-phases .lg,.jb-phases small{display:none}.jb-phases .sh{display:inline}
    .jb-find{margin-left:0;flex:1;min-width:0}.jb-top{gap:8px}.jb-top .sp{margin-left:0}
    .jb-top .tv-days{display:flex;overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch}.jb-top .tv-days button{flex:none}
    .jb-pop{left:0!important;right:0;bottom:0;top:auto!important;width:auto;border-radius:16px 16px 0 0;border:0;box-shadow:0 -6px 24px rgba(0,0,0,.25);padding:10px 18px 26px}
    .jb-pop .grab{width:42px;height:5px;border-radius:3px;background:#111;margin:0 auto 12px}.jb-dim{background:rgba(0,0,0,.42)}
    .jb-adds .sp{margin-left:0}}
  `;

  // ---------- page
  const css=`
  .tv-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}.tv-top h1{font:600 30px "EB Garamond",serif;margin:0}
  .tv-days{display:inline-flex}.tv-days button{font:700 12.5px Lato,sans-serif;padding:5px 10px;border:1.5px solid #111;margin-left:-1.5px;background:#fff;color:#111;cursor:pointer}.tv-days button.on{background:#111;color:#fff}
  .tv-ok{display:inline-flex;align-items:center;gap:7px;font-weight:900;font-size:13px}.tv-ok i{display:inline-flex;width:16px;height:16px;align-items:center;justify-content:center;font-style:normal;font-size:11px;background:#bd5103;color:#fff}.tv-ok.bad i{background:#b00012}.tv-ok.bad{color:#b00012}
  .tv-top .sp{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}.tv-tabs button{padding:5px 16px;font-size:12.5px}
  .tv-b{font:700 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;background:#fff;color:#111;border:1.5px solid #111}.tv-b.o{background:#bd5103;color:#fff;border-color:#bd5103;font-weight:900}.tv-b:disabled{opacity:1;cursor:default}
  .tv-bar0{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-end;background:#fff;border:1px solid #d9d2c4;padding:10px 14px;margin-bottom:12px}
  .tv-f{display:flex;flex-direction:column;gap:3px;font-size:12.5px}.tv-f>span{font-size:10.5px;font-weight:900;letter-spacing:.06em}
  .tv-f input,.tv-f select{font:inherit;font-size:12.5px;border:1.5px solid #c9c0b0;padding:4px 7px;background:#fff;color:#111}.tv-f input.t{width:86px}.tv-f input.n{width:64px}
  .tv-f b{font-size:13px;padding:5px 0}
  .tv-seg{display:inline-flex;border:1.5px solid #111}.tv-seg button{border:0;background:#fff;color:#111;font:700 12px Lato,sans-serif;padding:5px 11px;cursor:pointer}.tv-seg button+button{border-left:1.5px solid #111}.tv-seg button.on{background:#111;color:#fff}
  .tv-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px;align-items:start;margin-top:12px}.tv-cards .tv-card{margin:0}
  .tv-map{background:#fff;border:1px solid #d9d2c4;padding:8px;max-width:1240px}
  .tv-card{background:#fff;border:1px solid #d9d2c4;padding:12px 14px;margin-bottom:12px}.tv-card h3{margin:0 0 8px;font-size:10.5px;font-weight:900;letter-spacing:.08em}
  .tv-card.warn{border:2px solid #bd5103}.tv-card.bad{border:2px solid #b00012}
  .tv-vrow{display:grid;grid-template-columns:12px 1fr auto;gap:4px 8px;align-items:baseline;padding:6px 0;border-top:1px solid #eee5d8;cursor:pointer;font-size:12.5px}.tv-vrow:first-of-type{border-top:0}
  .tv-vrow i{width:12px;height:12px;display:inline-block}.tv-vrow .w{grid-column:2/4;font-size:11.5px;font-weight:700}.tv-vrow .s{grid-column:2/4;font-size:11.5px}
  .tv-miss{max-height:330px;overflow:auto;padding-right:6px;display:grid;grid-template-columns:1fr 70px;gap:6px 8px;align-items:center;font-size:12px}.tv-miss input{font:inherit;font-size:12.5px;border:1.5px solid #c9c0b0;padding:3px 6px;width:100%;box-sizing:border-box}
  details.tv-card>summary{cursor:pointer}
  .tv-cg{font-size:12px;columns:3 300px;column-gap:28px}.tv-cg .gh{break-after:avoid}.tv-cg .row{break-inside:avoid}.tv-cg .row{display:grid;grid-template-columns:18px 1fr 120px;gap:6px;align-items:center;padding:4px 0;border-top:1px solid #f0e9dd}.tv-cg .row:first-child{border-top:0}
  .tv-cg select{font:inherit;font-size:11.5px;border:1px solid #c9c0b0;padding:2px 4px;width:100%}.tv-cg .st{cursor:pointer;font-size:15px;line-height:1;color:#111;background:none;border:0;padding:0;width:18px;display:block;text-align:left}.tv-cg .st.on{color:#bd5103}
  .tv-cg .gh{font-weight:900;font-size:10.5px;letter-spacing:.06em;padding:8px 0 2px}
  .tv-sug{font-size:11.5px;font-weight:700;margin-top:4px}
  .tv-h2{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;margin:16px 0 6px}.tv-h2 h2{font:600 21px "EB Garamond",serif;margin:0}
  .tv-key{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700}
  .tv-tl{background:#fff;border:1px solid #d9d2c4;font-size:12.5px;overflow-x:auto}
  .tv-tr{display:grid;gap:0 10px;align-items:center;padding:0 10px;min-height:28px;border-bottom:1px solid #eee5d8;cursor:pointer;min-width:980px}
  .tv-tr:hover{background:#fbf5ec}.tv-tr.on{background:#fff3e8;box-shadow:inset 3px 0 0 #bd5103}
  .tv-tr .nm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tv-tr .nm em{font-style:normal;color:#bd5103;font-weight:900;font-size:11px}.tv-tr .sm{font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .tv-th{font-size:10.5px;font-weight:900;letter-spacing:.07em;border-bottom:2px solid #111;cursor:default;padding-top:8px;padding-bottom:4px;align-items:end}.tv-th:hover{background:none}
  .tv-tk{position:relative;height:14px}.tv-tk span{position:absolute;transform:translateX(-50%);font-size:11px;letter-spacing:0}
  .tv-gh{cursor:default;background:#fff;font-size:11.5px;font-weight:700;min-height:26px}.tv-gh:hover{background:#fff}.tv-gh>span:first-child{font-weight:900;font-size:10.5px;letter-spacing:.07em;display:flex;align-items:center;gap:7px}.tv-gh>span i{width:14px;height:6px;display:inline-block}
  .tv-bar{position:relative;height:26px}.tv-bar i{position:absolute;display:block;font-style:normal}
  .tv-bar i.g{top:0;bottom:0;width:1px;background:#efe8dc}.tv-bar i.cc{top:0;bottom:0;border-left:2px dashed #111}.tv-bar i.oc{top:0;bottom:0;border-left:2px solid #bd5103}
  .tv-bar i.ow{top:11px;height:5px;background:#111}.tv-bar i.wt{top:9px;height:9px;background:#f3e7d2;border:1px solid #c4b393;box-sizing:border-box}
  .tv-bar i.rd{top:5px;height:16px;color:#fff;font-size:10px;font-weight:900;line-height:16px;padding-left:5px;box-sizing:border-box;overflow:hidden;white-space:nowrap}
  .tv-bar i.cl{top:1px;width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:7px solid #111}
  .late{color:#b00012}
  .tv-cmp{width:100%;border-collapse:collapse;font-size:12.5px;margin:8px 0}.tv-cmp th,.tv-cmp td{padding:6px 8px;border-top:1px solid #e6dfd2;text-align:left}.tv-cmp th{font-size:11px;letter-spacing:.05em}.tv-cmp td.b{font-weight:900}
  .tv-rule{display:grid;grid-template-columns:20px 1fr auto;gap:8px;align-items:center;padding:7px 0;border-top:1px solid #eee5d8;font-size:12.5px}
  .tv-rule select,.tv-rule input{font:inherit;font-size:12px;border:1.5px solid #c9c0b0;padding:3px 5px;margin:0 3px}
  .tv-goal label{display:flex;gap:8px;align-items:flex-start;padding:6px 0;font-size:12.5px;cursor:pointer}.tv-goal label span{font-size:11.5px;display:block}
  `;
  function addCss(){if(document.getElementById('tvCss'))return;const s=document.createElement('style');s.id='tvCss';s.textContent=css+jcss;document.head.appendChild(s)}

  function pageHTML(){const ks=days();if(!ks.length)return `<div class="gp-empty">No shoot days yet. Build the Schedule first.</div>`;if(!ks.includes(day))day=ks[0];
    const TM=window.GroveTMap;const tabs=TM?`<span class="tv-seg tv-tabs"><button class="${TM.tab()==='map'?'':'on'}" onclick="GroveTMap.setTab('plan')">Plan</button><button class="${TM.tab()==='map'?'on':''}" onclick="GroveTMap.setTab('map')">Map</button></span>`:'';
    if(TM&&TM.tab()==='map')return `<div class="tv-top"><h1>Travel · ${esc(DAYS[day].date||'Day '+day)}</h1><span class="tv-days">${ks.map(k=>`<button class="${k===day?'on':''}" onclick="GroveTravel.day(${k})">Day ${k}</button>`).join('')}</span>${tabs}<div class="sp">${GrovePrint.bwToggle()}</div></div>`+TM.pageHTML(day);
    return boardPage(ks,tabs)}

  /* 3.6: a rental is out from its pickup to its return, its own dates, once for the whole shoot. The same vehicle on several days is one rental
     (same name; the same row copied to another day while it has no name yet). 'rentals' record: {m: {<key>: {first, last, pick: 'before' |
     'morning', ret: 'wrap' | 'after'}}}. What isn't set follows the plan: the first and last day it's used, the night before, the next morning. */
  const md=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric'});
  function rentRec(){const h=H();const r=h&&h.get('rentals');return (r&&r.d&&r.d.m)||{}}
  function rentGroups(){const L=[];for(const d of days())for(const v of plan(d).veh){if(v.kind!=='Rental')continue;const n=norm(v.name);let g=L.find(g=>n&&g.nm===n)||L.find(g=>(!n||!g.nm)&&g.ids.has(v.id));
      if(!g)L.push(g={nm:n,name:v.name||'',rk:'',ids:new Set(),days:[]});if(n&&!g.nm){g.nm=n;g.name=v.name}if(v.rk&&!g.rk)g.rk=v.rk;g.ids.add(v.id);if(!g.days.includes(d))g.days.push(d)}
    const R=rentRec(),ks=days();let un=0;const T=d=>{const i=(DAYS[d]||{}).iso;return i?Date.parse(i+'T12:00:00'):null};
    for(const g of L){g.key=g.rk||g.name||(un++?'Rental~'+[...g.ids][0]:'Rental');g.name=g.name||'Rental';const o=R[g.key]||{};const has=x=>x!=null&&ks.includes(+x);g.first=has(o.first)?+o.first:g.days[0];g.last=has(o.last)?+o.last:g.days[g.days.length-1];if(g.last<g.first)g.last=g.first;g.pick=o.pick||'before';g.ret=o.ret||'after';
      const a=T(g.first),b=T(g.last);g.from=a!=null?new Date(a-(g.pick==='before'?864e5:0)):null;g.to=b!=null?new Date(b+(g.ret==='after'?864e5:0)):null;
      g.n=g.from&&g.to?Math.round((g.to-g.from)/864e5)+1:ks.indexOf(g.last)-ks.indexOf(g.first)+1+(g.pick==='before'?1:0)+(g.ret==='after'?1:0)}
    return L}
  const rentOf=v=>{const n=norm(v.name);const L=rentGroups();return L.find(g=>n&&g.nm===n)||L.find(g=>g.ids.has(v.id))||null};
  function setRent(vid,f,x){const h=H();if(!h||!canEdit())return;const v=plan(day).veh.find(y=>y.id===vid);const g=v&&rentOf(v);if(!g)return;const m=JSON.parse(JSON.stringify(rentRec()));const o=m[g.key]=Object.assign({},m[g.key]||{});if(f==='first'||f==='last'){o[f]=+x;if(f==='first'&&g.last<+x)o.last=+x;if(f==='last'&&g.first>+x)o.first=+x}else o[f]=x;
    h.put('rentals',{t:'rentals',ar:'call',w:['call'],d:{m}});render()}
  function rentalDays(){return rentGroups().map(g=>({key:g.key,name:g.name,n:g.n,from:g.from,to:g.to,first:g.first,last:g.last,pick:g.pick,ret:g.ret}))}
  const vehMax=()=>Math.max(0,...days().map(d=>plan(d).veh.filter(v=>v.kind!=='Rideshare').length));

  // ---------- panels
  // CT31: whether this person drives a vehicle that starts at their own home (it isn't waiting for them at the Crew Meet)
  const isDrvOf=(R,id)=>{const r=R.P[id];const V=r&&r.way==='drive'&&R.V[r.veh];return V?(V.sk==='home'?1:2):0};
  function personPanel(F,R,id){const o=F.people.find(x=>x.id===id);if(!o)return '';const p=F.plan;const pl=p.ppl[id]||{};const r=R.P[id];const ed=canEdit();const dis=ed?'':'disabled';const am=view==='am'&&phase!=='home';const vh=isDrvOf(R,id);
    const f=(l,i)=>`<div class="gp-f" style="margin-bottom:8px"><label>${l}</label>${i}</div>`;
    const isDrv=r.way==='drive';const wayK=isDrv?'drive':r.way==='meetown'?'meet':r.way;const un=r.way==='none';
    const priv=!!o.typedFrom&&!GP().homeSee(id);
    let h=`<div class="gp-ph"><h2>${esc(o.name)}</h2><button class="x" aria-label="Close" onclick="GroveTravel.pickP(null)">✕</button></div>
      <div class="gp-sec" style="font-size:12.5px;line-height:1.6"><b>${esc(o.label||'')}</b>${o.minor?' · <span class="gp-minor">Minor</span>':''}<br>Call <b>${clk(o.rep==='meet'&&F.meet?o.call:o.setBy)}</b> at ${o.rep==='meet'&&F.meet?'the crew meet':'set'}${am&&r.late?' · <b class="late">late</b>':am&&r.spare>0?` · ${Math.round(r.spare)} min spare`:''}</div>
      <div class="gp-sec"><h3>Day ${F.d}</h3>${f('Starts from',`<input ${dis} value="${esc(priv?'':pl.from||'')}" placeholder="${esc(priv?o.from:GP().startSpot(o.p).at||'Set it in People')}" onchange="GroveTravel.setP('${id}','from',this.value)">`)}
      ${f('Reports to',`<span class="tv-seg">${F.meet?`<button ${dis} class="${o.rep==='meet'?'on':''}" onclick="GroveTravel.setP('${id}','rep','meet')">Crew meet</button>`:''}<button ${dis} class="${o.rep==='set'||!F.meet?'on':''}" onclick="GroveTravel.setP('${id}','rep','set')">Set</button></span>`)}
      ${f('Their call',`<input ${dis} style="width:110px" value="${pl.call!=null?clk(pl.call):''}" placeholder="${clk(o.rep==='meet'&&F.meet?F.crewCall:o.setBy)}" onchange="GroveTravel.setP('${id}','call',this.value)">`)}
      <label style="display:flex;gap:6px;align-items:center;font-size:12px;font-weight:700"><input type="checkbox" style="width:auto" ${dis} ${pl.off?'checked':''} onchange="GroveTravel.setP('${id}','off',this.checked)">Not traveling with the production this day</label></div>
      ${phase==='home'?'':`<div class="gp-sec"><h3>Getting in</h3>${isDrv?`<div style="font-size:12.5px;margin-bottom:8px">Drives the <b>${esc(R.V[r.veh].v.name)}</b>${vh===1?(R.V[r.veh].mi>=0?' from home, by the Crew Meet':' from home'):F.meet?' from the crew meet':''}.</div>`:
        f('How',`<span class="tv-seg" style="flex-wrap:wrap">${F.meet?`<button ${dis} class="${wayK==='meet'?'on':''}" onclick="GroveTravel.setP('${id}','way','meet')">Crew meet, then a vehicle</button>`:''}<button ${dis} class="${wayK==='pickup'?'on':''}" onclick="GroveTravel.setP('${id}','way','pickup')">Picked up</button><button ${dis} class="${wayK==='set'?'on':''}" onclick="GroveTravel.setP('${id}','way','set')">Own way to set</button></span>`)}
      ${(wayK==='meet'||wayK==='pickup')&&!isDrv?f('Vehicle',`<select ${dis} onchange="GroveTravel.setP('${id}','veh',this.value)"><option value="">${wayK==='meet'?'Own way from the crew meet':'Choose'}</option>${p.veh.map(v=>`<option value="${v.id}" ${pl.veh===v.id?'selected':''}>${esc(v.name||'Vehicle')} · ${R.V[v.id].aboard.length}/${v.seats||'?'}</option>`).join('')}</select>`):''}
      ${wayK==='pickup'?f('Pickup spot',`<input ${dis} value="${esc(pl.pick||'')}" placeholder="${esc(o.from||'Their start point')}" onchange="GroveTravel.setP('${id}','pick',this.value)">`):''}
      ${wayK!=='pickup'&&!un&&vh!==1?f(wayK==='set'?'Travels by':(isDrv?'Gets to the crew meet by':'Gets to the crew meet by'),`<select ${dis} onchange="GroveTravel.setP('${id}','mode',this.value)">${MODES.map(m=>`<option ${r.mode===m?'selected':''}>${m}</option>`).join('')}</select>`)+(r.own!=null||wayK!=='pickup'?f('Minutes',`<input ${dis} type="number" min="0" step="5" data-fk="pm:${id}" style="width:90px" value="${r.own??''}" placeholder="?" onchange="GroveTravel.leg(${JSON.stringify([o.from,wayK==='set'?setAt(F,o.ri):(F.meet?F.meet.name:''),r.mode,wayK==='set'?o.call:F.crewCall]).replace(/"/g,'&quot;')},this.value)"> <span class="gp-sm" style="display:inline">remembered for this trip</span>`):''):''}
      ${ed?`<label style="display:flex;gap:6px;align-items:center;font-size:12px;font-weight:700"><input type="checkbox" style="width:auto" ${pl.lk?'checked':''} onchange="GroveTravel.setP('${id}','lk',this.checked)">Keep this when suggesting a plan</label>`:''}</div>`}`;
    if(wayK==='pickup'&&am&&r.veh){const alt=JSON.parse(JSON.stringify(p));alt.ppl[id]=Object.assign({},alt.ppl[id],{way:F.meet?'meet':'set'});const R2=compute(F,alt);const r2=R2.P[id];const V1=R.V[r.veh],V2=R2.V[r.veh];
      h+=`<div class="gp-sec"><h3>Compare</h3><table class="tv-cmp"><tr><th></th><th>Picked up</th><th>${F.meet?'Meets at the car':'Own way to set'}</th></tr><tr><td>Leaves</td><td class="b">${clk(r.leave)}</td><td class="b">${clk(r2.leave)}</td></tr><tr><td>${esc(V1.v.name)} at set</td><td class="b">${clk(V1.arr)}</td><td class="b">${clk(V2.arr)}</td></tr><tr><td>Everyone on time</td><td>${R.late.length?'No':'Yes'}</td><td>${R2.late.length?'No':'Yes'}</td></tr></table>${ed?`<button class="tv-b" onclick="GroveTravel.setP('${id}','way','${F.meet?'meet':'set'}')">Use ${F.meet?'meets at the car':'own way'}</button>`:''}</div>`}
    // going home
    const hp=pl.home||{};h+=`<div class="gp-sec"><h3>Going home · released ${clk(o.rel)}</h3>${isDrv?`<div style="font-size:12.5px;margin-bottom:8px">Drives the <b>${esc(R.V[r.veh].v.name)}</b>.</div>`:''}${r.veh&&!isDrv?f('How',`<span class="tv-seg"><button ${dis} class="${hp.way!=='own'&&!r.hUn?'on':''}" onclick="GroveTravel.setHome('${id}','way','same')">${(p.veh.find(v=>v.id===r.veh)||{}).kind==='Rideshare'?'Rideshare':'Same vehicle'}</button><button ${dis} class="${hp.way==='own'?'on':''}" onclick="GroveTravel.setHome('${id}','way','own')">Own way</button></span>`):''}
      ${(!r.veh||hp.way==='own')&&!isDrv?f('Travels by',`<select ${dis} onchange="GroveTravel.setHome('${id}','mode',this.value)">${MODES.map(m=>`<option ${(hp.mode||r.mode)===m?'selected':''}>${m}</option>`).join('')}</select>`):''}
      ${r.hUn||r.home==null?'':`<div style="font-size:12.5px">Home about <b>${clk(r.home)}</b></div>`}</div>`;
    const carry=carryP(F,id,phase==='home');if(carry.length)h+=`<div class="gp-sec"><h3>Carrying</h3><div style="font-size:12.5px">${carry.map(esc).join(' · ')}</div></div>`;
    return h}
  function vehPanel(F,R,vid){const p=F.plan;const v=p.veh.find(x=>x.id===vid);if(!v)return '';const V=R.V[vid];const ed=canEdit();const dis=ed?'':'disabled';const f=(l,i)=>`<div class="gp-f" style="margin-bottom:8px"><label>${l}</label>${i}</div>`;
    const el=eligible(F,cfg().rules.filter(r=>r.on!==false)).slice();{const dv=v.driver&&!el.some(o=>o.id===v.driver)&&F.people.find(o=>o.id===v.driver);if(dv)el.unshift(dv)}const parks=parkOpts(day);const oldPk=v.park&&!parks.some(o=>o.id===v.park)?parkOf(day,v.park):null;const am=view==='am'&&phase!=='home';
    let h=`<div class="gp-ph"><h2>${esc(v.name||'Vehicle')}</h2><button class="x" aria-label="Close" onclick="GroveTravel.pickV(null)">✕</button></div>
    <div class="gp-sec"><div class="gp-g">${f('Name',`<input ${dis} value="${esc(v.name||'')}" placeholder="e.g. Minivan" onchange="GroveTravel.setV('${vid}','name',this.value)">`)}${f('Source',`<select ${dis} aria-label="Source" onchange="GroveTravel.setV('${vid}','kind',this.value)">${noSrc(v)?'<option value="" selected>Choose</option>':''}${VKIND.map(k=>`<option ${v.kind===k?'selected':''}>${k}</option>`).join('')}</select>`)}
      ${f('Seats (incl. driver)',`<input ${dis} type="number" min="1" value="${esc(v.seats||'')}" onchange="GroveTravel.setV('${vid}','seats',this.value)">`)}${f('Color',`<select ${dis} onchange="GroveTravel.setV('${vid}','color',this.value)">${COLORS.map((c,i)=>`<option value="${c}" ${v.color===c?'selected':''} style="background:${c};color:#fff">${['Blue','Orange','Green','Plum','Ochre','Teal'][i]}</option>`).join('')}</select>`)}</div>
      ${v.kind==='Rideshare'?'':f('Driver',`<select ${dis} onchange="GroveTravel.setV('${vid}','driver',this.value)"><option value="">Choose</option>${el.map(o=>`<option value="${o.id}" ${v.driver===o.id?'selected':''}>${esc(o.name)}${o.label?' · '+esc(o.label):''}${o.drives==='nc'?' (not comfortable driving)':''}</option>`).join('')}</select>${!el.length?'<div class="gp-sm">Mark who has a license in People to choose a driver.</div>':''}`)}
      ${(()=>{const sp=secPlace(day,v);return f('Secured at',`<input ${dis} value="${esc(v.sec||'')}" placeholder="${esc(sp&&!v.sec?sp:'Where it’s parked for the night')}" onchange="GroveTravel.setV('${vid}','sec',this.value.trim())" aria-label="Secured at">${!v.sec&&sp?'<div class="gp-sm">From another day · type to change it</div>':''}`)})()}${f('Parks at',`<select ${dis} onchange="GroveTravel.setV('${vid}','park',this.value)"><option value="">Not set</option>${(oldPk?[oldPk]:[]).concat(parks).map(o=>`<option value="${esc(o.id)}" ${v.park===o.id?'selected':''}>${esc(o.name||'Parking')}</option>`).join('')}</select>${!parks.length&&!oldPk?'<div class="gp-sm">Add parking to the location in Locations.</div>':''}`)}
      ${v.kind==='Rideshare'?f('Reimbursed',`<span class="tv-seg"><button ${dis} class="${v.reimb?'on':''}" onclick="GroveTravel.setV('${vid}','reimb',1)">Reimbursed</button><button ${dis} class="${v.reimb?'':'on'}" onclick="GroveTravel.setV('${vid}','reimb',0)">Not reimbursed</button></span>`):''}
      ${F.meet&&v.kind!=='Rideshare'?f('Starts from',`<span class="tv-seg"><button ${dis} class="${V.sk==='home'?'on':''}" onclick="GroveTravel.setV('${vid}','start','home')">Driver’s home</button><button ${dis} class="${V.sk==='meet'?'on':''}" onclick="GroveTravel.setV('${vid}','start','meet')">Crew Meet</button></span>`)+(V.sk==='home'?f('Crew Meet',`<span class="tv-seg"><button ${dis} class="${v.skip?'':'on'}" onclick="GroveTravel.setV('${vid}','skip',0)">Stops there</button><button ${dis} class="${v.skip?'on':''}" onclick="GroveTravel.setV('${vid}','skip',1)">Straight to set</button></span>`):''):''}
      ${f('Leaves '+(V.sk==='meet'?'the Crew Meet':V.sk==='ride'?'the first pickup':'the driver’s home'),`<input ${dis} style="width:110px" value="${v.leave!=null?clk(v.leave):''}" placeholder="${clk(V.dep)}" onchange="GroveTravel.setV('${vid}','leave',this.value)"><div class="gp-sm">${v.leave!=null?'Set by you. Clear it to work back from calls.':'Worked back from the calls of everyone aboard.'}</div>`)}
      ${F.meet&&v.kind!=='Rideshare'?f('Going home',`<span class="tv-seg"><button ${dis} class="${V.hRet==='meet'?'on':''}" onclick="GroveTravel.setV('${vid}','ret','meet')">Crew Meet first</button><button ${dis} class="${V.hRet==='drop'?'on':''}" onclick="GroveTravel.setV('${vid}','ret','drop')">Drop-offs first</button><button ${dis} class="${V.hRet==='none'?'on':''}" onclick="GroveTravel.setV('${vid}','ret','none')">Skip the Crew Meet</button></span>`):''}</div>`;
    if(v.kind==='Rental'){const g=rentOf(v);const dsel=(k,l)=>f(l,`<select ${dis} aria-label="${l}" onchange="GroveTravel.setRent('${vid}','${k}',this.value)">${days().map(x=>`<option value="${x}" ${g[k]===x?'selected':''}>Day ${x}${DAYS[x].date?' · '+esc(DAYS[x].date):''}</option>`).join('')}</select>`);const on=(d,n)=>{const i=(DAYS[d]||{}).iso;return i?' · '+md(new Date(Date.parse(i+'T12:00:00')+n*864e5)):''};
      const two=(k,l,A)=>f(l,`<select ${dis} aria-label="${l}" onchange="GroveTravel.setRent('${vid}','${k}',this.value)">${A.map(([x,t])=>`<option value="${x}" ${g[k]===x?'selected':''}>${t}</option>`).join('')}</select>`);
      h+=`<div class="gp-sec"><h3>Rental · ${plural(g.n,'Day')}</h3><div class="gp-g">${dsel('first','First Shoot Day')}${dsel('last','Last Shoot Day')}${two('pick','Pick Up',[['before','The Night Before'+on(g.first,-1)],['morning','On the Way In'+on(g.first,0)]])}${two('ret','Return',[['wrap','After Wrap'+on(g.last,0)],['after','The Next Morning'+on(g.last,1)]])}</div></div>`}
    const st=am?V.stops:(V.hStops||[]),tm=am?(V.ar&&V.ar[0]!=null?V.ar:[]):(V.hTimes||[]);
    h+=`<div class="gp-sec"><h3>Route · ${am?'getting in':'going home'}</h3>${st.map((s,i)=>`${i&&am?`<div style="display:flex;align-items:center;gap:6px;margin:2px 0 2px 10px;font-size:12px">↓ <input ${dis} type="number" min="0" step="5" data-fk="vs:${vid}:${i}" style="width:62px;font:inherit;font-size:12px;border:1.5px solid #c9c0b0;padding:2px 5px" value="${V.segs[i-1]??''}" placeholder="?" onchange="GroveTravel.leg(${JSON.stringify([st[i-1].at,s.at,'Car',F.crewCall]).replace(/"/g,'&quot;')},this.value)"> min</div>`:''}<div style="font-size:12.5px;display:flex;gap:8px"><b style="width:66px">${clk(tm[i])}</b><span><b>${esc(s.kind==='meet'?'Crew meet':s.kind==='set'?'Set':s.kind==='pick'?'Pick up '+s.who[0].name.split(' ')[0]:s.kind==='drop'?'Drop off '+s.who[0].name.split(' ')[0]:'Start')}</b> · ${esc(placeText(s,{drv:V.drv&&V.drv.id}))}</span></div>`).join('')}</div>`;
    const it=carryV(F,R,vid,phase==='home');h+=`<div class="gp-sec"><h3>Carrying</h3><div style="font-size:12.5px">${it.map(esc).join(' · ')||'Nothing yet'}</div></div>`;
    if(ed)h+=`<div class="gp-sec"><button class="tv-b" onclick="GroveTravel.delV('${vid}')">Remove vehicle from Day ${F.d}</button></div>`;
    return h}

  // ---------- actions
  function mut(fn,rr=true){if(!canEdit())return;const p=plan(day);fn(p);save(day,p);if(rr)render()}
  function setP(id,k,v){mut(p=>{const o=p.ppl[id]=Object.assign({},p.ppl[id]||{});
    if(k==='call'){const t=parseT(v);if(t===undefined){toast('Type a time like 6:45 AM');return}o.call=t}else if(k==='from'||k==='pick'){const T=String(v||'').trim();const hm=GP().homeAddr(id);if(!T||(hm&&norm(T)===norm(hm))||norm(T)===norm(GP().homeName(GP().get(id))))delete o[k];else o[k]=T}else o[k]=v;
    if(['way','veh','pick','mode','rep','call','from'].includes(k))o.lk=true;if(k==='call'||k==='rep')p.chg=Object.assign({},p.chg||{},{['p:'+id+':'+k]:{u:(CFAccount.user()||{}).uid||'',at:Date.now(),w:'Travel'}});
    if(k==='way'&&v==='pickup'&&!o.veh&&p.veh[0])o.veh=p.veh[0].id;if(k==='way'&&v==='pickup')o.ord=Object.values(p.ppl).filter(y=>y.way==='pickup'&&y.veh===o.veh).length})}
  function setHome(id,k,v){mut(p=>{const o=p.ppl[id]=Object.assign({},p.ppl[id]||{});o.home=Object.assign({},o.home||{},{[k]:v})})}
  function setF(k,v){const on0=k==='crewCall'?facts(day).onset:null;mut(p=>{if(k==='crewCall'){const t=GroveTime.near(v,on0);if(t===undefined){toast('Type a time like 5:45 AM');return}p.crewCall=t;p.ccB=on0}else if(k==='loadIn'||k==='loadOut')p[k]=v===''?null:Math.max(0,+v);else p[k]=v;
    if(k==='crewCall'||k==='meet')p.chg=Object.assign({},p.chg||{},{[k]:{u:(CFAccount.user()||{}).uid||'',at:Date.now(),w:'Travel'}})})}
  function setV(vid,k,v){let dl=null;
    // a Source picked for a vehicle saved as Production is picked for it on every day it's used
    if(k==='kind'&&canEdit()){if(!v)return;const x0=plan(day).veh.find(y=>y.id===vid);if(x0&&noSrc(x0))for(const d of days()){if(d===day)continue;const q=plan(d);let ch=false;for(const y of q.veh)if(noSrc(y)&&(norm(x0.name)?norm(y.name)===norm(x0.name):y.id===vid)){y.kind=v;ch=true}if(ch)save(d,q)}}
    if(k==='leave'){try{dl=compute(facts(day)).V[vid].deadline}catch(e){}}mut(p=>{const x=p.veh.find(y=>y.id===vid);if(!x)return;if(k==='leave'){const t=parseT(v);if(t===undefined){toast('Type a time like 6:10 AM');return}x.leave=t;x.lb=t==null?null:{dl,...basis(vid,p)}}else if(k==='name'){if(x.kind==='Rental'&&norm(v)!==norm(x.name)){const g=rentOf(x);if(g&&g.days.length===1)x.rk=g.key}x.name=v}else if(k==='skip'||k==='reimb')x[k]=!!v;else if(k==='seats')x.seats=Math.max(1,+v||1);else x[k]=v;
    if(k==='driver'&&v){p.ppl[v]=Object.assign({},p.ppl[v]||{},{lk:true});p.veh.forEach(y=>{if(y!==x&&y.driver===v)y.driver=''})}})}
  function addV(){mut(p=>{const id='v'+Date.now().toString(36);const i=p.veh.length;p.veh.push({id,name:'',kind:'Rental',seats:7,driver:'',start:'home',color:COLORS[i%COLORS.length]});vsel=id;psel=null})}
  function delV(vid){let nm='';mut(p=>{const v=p.veh.find(x=>x.id===vid);if(!v)return;nm=v.name||(v.kind==='Rideshare'?'Rideshare':'Vehicle');const on=new Set(v.driver?[v.driver]:[]);for(const k in p.ppl)if(p.ppl[k].veh===vid&&['pickup','meet'].includes(p.ppl[k].way))on.add(k);
      p.veh=p.veh.filter(x=>x.id!==vid);for(const k in p.ppl){const x=p.ppl[k];if(x.veh===vid)x.veh='';if(x.home&&x.home.veh===vid)x.home=Object.assign({},x.home,{way:'none',veh:''});if(x.mv&&x.mv.veh===vid)x.mv={un:1}}
      for(const k of on){const x=p.ppl[k]=Object.assign({},p.ppl[k]||{});if(!x.off){x.way='none';x.lk=false}}
      for(const k in p.cargo)if(p.cargo[k].veh===vid)p.cargo[k].veh='';for(const k in p.mvl||{})if(k.endsWith(':'+vid)){delete p.mvl[k];if(p.mvb)delete p.mvb[k]}});if(!nm)return;if(vsel===vid)vsel=null;render();said(nm+' removed')}
  function setCargo(k,f,v){mut(p=>{p.cargo[k]=Object.assign({},p.cargo[k]||{},{[f]:v})})}
  function leg(arr,m){const [a,b,mode,t]=arr;legSet(a,b,mode,t,m===''?null:m);render()}
  function copy(){const ks=days().filter(k=>k!==day&&(plan(k).veh.length||Object.keys(plan(k).ppl).length));if(!ks.length){toast('No other day has a travel plan yet');return}
    modal(`<h2>Copy from another day</h2><p>Copies vehicles, the crew meet and everyone’s way in to Day ${day}. Times are worked out again for this day’s calls.</p><div style="display:flex;gap:6px;flex-wrap:wrap">${ks.map(k=>`<button class="btn" onclick="GroveTravel.copyGo(${k})">Day ${k}${DAYS[k].date?' · '+esc(DAYS[k].date):''}</button>`).join('')}</div><div class="mf"><button class="btn" onclick="closeModal()">Cancel</button></div>`)}
  // what the call sheet typed about a person for that day: their call, where they report, an early wrap, a day off. Start Over and Copy keep the
  // day's own (CT1, CT2); none of it comes from another day
  const OWN=['call','rep','wrapE','off','x'];
  const dayOwn=x=>{const o={};for(const k of OWN)if(x&&x[k]!==undefined)o[k]=x[k];return o};
  function copyGo(k){const src=plan(k);mut(p=>{p.meet=src.meet;p.loadIn=p.loadIn??src.loadIn;p.loadOut=p.loadOut??src.loadOut;p.veh=JSON.parse(JSON.stringify(src.veh)).map(v=>Object.assign(v,{leave:null,lb:null}));const was=p.ppl,S0=JSON.parse(JSON.stringify(src.ppl));p.ppl={};for(const id of new Set([...Object.keys(was),...Object.keys(S0)])){const s=S0[id]||{};for(const f of ['call','wrapE','off','x'])delete s[f];const o=Object.assign(s,dayOwn(was[id]));if(Object.keys(o).length)p.ppl[id]=o}for(const x in p.mvl||{})if(!p.veh.some(v=>x.endsWith(':'+v.id)))delete p.mvl[x];p.cargo=JSON.parse(JSON.stringify(src.cargo||{}))});closeModal()}

  // Suggest plan: shown beside the current plan first
  function doSuggest(){const F=facts(day);if(!F.plan.veh.length){toast('Add a vehicle first');return}const s=suggest(F);const R0=compute(F);pending=s;
    const row=(l,a,b)=>`<tr><td>${l}</td><td class="b">${a}</td><td class="b">${b}</td></tr>`;const S0=R0.stats,S1=s.R.stats;
    const ok=R=>R.missing.length?`${plural(R.missing.length,'time')} missing`:R.late.length||R.broken.length?`<span class="late">${R.late.length?plural(R.late.length,'late'):''}${R.late.length&&R.broken.length?' · ':''}${R.broken.length?plural(R.broken.length,'rule')+' not met':''}</span>`:'Yes';
    const changes=F.people.filter(o=>{const a=R0.P[o.id],b=s.R.P[o.id];return a.way!==b.way||a.veh!==b.veh}).map(o=>{const b=s.R.P[o.id];const vn=b.veh?(s.p.veh.find(v=>v.id===b.veh)||{}).name:'';return `${o.name}: ${b.way==='pickup'?'picked up by the '+vn:b.way==='drive'?'drives the '+vn:b.way==='meet'?'crew meet, then the '+vn:b.way==='meetown'?'crew meet on their own':'own way to set'}`});
    const goal=(GOALS.find(g=>g[0]===cfg().goal)||GOALS[0])[1];
    modal(`<h2>Suggested plan · Day ${day}</h2><p>Goal: <b>${esc(goal)}</b>. Everything you marked “keep” stays as it is.</p>
      <table class="tv-cmp"><tr><th></th><th>Current</th><th>Suggested</th></tr>${row('Everyone on time',ok(R0),ok(s.R))}${row('First person leaves home',clk(S0.earliest),clk(S1.earliest))}${row('Longest home to set',dur(S0.mx),dur(S1.mx))}${row('Total travel time',dur(S0.tt),dur(S1.tt))}${row('Pickups',S0.npick,S1.npick)}${row('Drivers’ days (total)',S0.dday?dur(S0.dday):'—',S1.dday?dur(S1.dday):'—')}</table>
      ${changes.length?`<div style="font-size:12.5px;line-height:1.6;max-height:180px;overflow:auto;border:1px solid #e6dfd2;padding:8px 10px"><b>Changes</b><br>${changes.map(esc).join('<br>')}</div>`:'<p><b>Your plan is already the best one found.</b></p>'}
      ${s.block.length?`<p class="late"><b>No plan meets every rule.</b> What’s in the way: ${s.block.map(r=>esc(ruleText(r,F))).join('; ')}.</p>`:''}${s.R.missing.length?`<p>Fill in the missing travel times so every option can be weighed.</p>`:''}
      <div class="mf"><button class="btn" onclick="closeModal()">Keep mine</button>${changes.length?`<button class="btn or" onclick="GroveTravel.applySug()">Use suggested plan</button>`:''}</div>`)}
  function applySug(){if(!pending)return;const p=pending.p;save(day,p);pending=null;closeModal();render()}

  // Constraints & goal
  function ruleText(r,F){const nm=id=>{const o=(F.people.find(x=>x.id===id)||{});return o.name||GP().nameOf(GP().get(id))||'Someone'};const vn=id=>((F.plan.veh.find(v=>v.id===id)||{}).name)||'Any vehicle';
    const d=RULES.find(x=>x[0]===r.t)||[];switch(r.t){case 'with':case 'apart':return `${nm(r.a)} ${d[1]} ${nm(r.b)}`;case 'inveh':return `${nm(r.a)} rides in the ${vn(r.v)}`;case 'maxpick':return `${r.v?vn(r.v):'Each vehicle'} has at most ${r.n} pickup${+r.n===1?'':'s'}`;
      case 'leaveafter':return `Nobody leaves home before ${clk(r.tm)}`;case 'maxtrip':return `Nobody travels more than ${r.n} min one way`;case 'buffer':return `Everyone arrives at least ${r.n} min before their call`;case 'driverday':return `No driver’s day longer than ${r.n} hr`;default:return `${nm(r.a)} ${d[1]}`}}
  function allPeople(){const G=GP();const L=[];const seen=new Set();const add=(id,name,role)=>{if(!name||seen.has(id))return;seen.add(id);L.push({id,name,role:role||''})};
    Object.keys(CAST).forEach(k=>{const p=G.castPP(k);add(p.id,G.nameOf(p),(CAST[k]||{}).ch)});G.dpRoles().forEach(r=>{const p=G.dpPP(r);add(p.id,p.name,r)});G.crewRoles().forEach(x=>add(x.p.id,G.nameOf(x.p),x.r.title));return L.sort((a,b)=>a.name.localeCompare(b.name))}
  function rulesModal(){const c=cfg();const F=facts(day);const ppl=allPeople();const ed=canEdit();
    const psel_=(k,v,i)=>`<select onchange="GroveTravel.ruleSet(${i},'${k}',this.value)">${ppl.map(o=>`<option value="${o.id}" ${v===o.id?'selected':''}>${esc(o.name)}${o.role?' · '+esc(o.role):''}</option>`).join('')}</select>`;
    const vsel_=(v,i,any)=>`<select onchange="GroveTravel.ruleSet(${i},'v',this.value)">${any?'<option value="">Each vehicle</option>':''}${F.plan.veh.map(x=>`<option value="${x.id}" ${v===x.id?'selected':''}>${esc(x.name||'Vehicle')}</option>`).join('')}</select>`;
    const body=c.rules.map((r,i)=>{let mid='';switch(r.t){case 'with':case 'apart':mid=psel_('a',r.a,i)+` ${RULES.find(x=>x[0]===r.t)[1]} `+psel_('b',r.b,i);break;
        case 'inveh':mid=psel_('a',r.a,i)+' rides in '+vsel_(r.v,i);break;case 'maxpick':mid=vsel_(r.v,i,1)+` has at most <input type="number" min="0" style="width:52px" value="${r.n??1}" onchange="GroveTravel.ruleSet(${i},'n',this.value)"> pickups`;break;
        case 'leaveafter':mid=`Nobody leaves home before <input style="width:84px" value="${clk(r.tm)}" onchange="GroveTravel.ruleSet(${i},'tm',this.value)">`;break;
        case 'maxtrip':mid=`Nobody travels more than <input type="number" min="0" style="width:56px" value="${r.n??''}" onchange="GroveTravel.ruleSet(${i},'n',this.value)"> min one way`;break;
        case 'buffer':mid=`Everyone arrives at least <input type="number" min="0" style="width:56px" value="${r.n??''}" onchange="GroveTravel.ruleSet(${i},'n',this.value)"> min before their call`;break;
        case 'driverday':mid=`No driver’s day longer than <input type="number" min="0" step="0.5" style="width:56px" value="${r.n??''}" onchange="GroveTravel.ruleSet(${i},'n',this.value)"> hr`;break;
        default:mid=psel_('a',r.a,i)+' '+RULES.find(x=>x[0]===r.t)[1]}
      return `<div class="tv-rule"><input type="checkbox" ${r.on!==false?'checked':''} aria-label="On" onchange="GroveTravel.ruleSet(${i},'on',this.checked)"><span>${mid}<input placeholder="Why (optional)" style="width:170px" value="${esc(r.why||'')}" onchange="GroveTravel.ruleSet(${i},'why',this.value)"></span><button class="gp-x" aria-label="Delete rule" onclick="GroveTravel.ruleDel(${i})">✕</button></div>`}).join('');
    modal(`<h2>Constraints &amp; goal</h2><p>Rules apply to every day’s plan. Suggest plan only offers plans that meet every rule that’s on.</p>
      <div>${body||'<div style="font-size:12.5px;padding:6px 0">No rules yet.</div>'}</div>
      ${ed?`<div style="display:flex;gap:6px;align-items:center;margin:10px 0"><select id="tvNewRule" style="font:inherit;font-size:12.5px;flex:1">${RULES.map(([k,l,a])=>`<option value="${k}">${a==='A'?'Someone '+l:l.replace(/ N /,' … ').replace(/ N$/,' …')}</option>`).join('')}</select><button class="btn" onclick="GroveTravel.ruleAdd()">+ Add rule</button></div>`:''}
      <h3 style="font-size:11px;letter-spacing:.08em;margin:16px 0 4px">FIRST ON LOCATION</h3><div style="font-size:12px;margin-bottom:6px">Suggest plan tries to get these people to set earliest. Never required.</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${firstList().map((x,i)=>`<span class="gp-tag" style="display:inline-flex;gap:6px;align-items:center">${esc(x)}${ed?`<button class="gp-x" style="padding:0 2px;font-size:12px" aria-label="Remove ${esc(x)}" onclick="GroveTravel.firstDel(${i})">✕</button>`:''}</span>`).join('')}${ed?`<input id="tvFirst" placeholder="Title or name" style="font:inherit;font-size:12px;border:1.5px solid #c9c0b0;padding:3px 6px;width:130px" onkeydown="if(event.key==='Enter')GroveTravel.firstAdd()"><button class="btn" onclick="GroveTravel.firstAdd()">+ Add</button>`:''}</div>
      <h3 style="font-size:11px;letter-spacing:.08em;margin:16px 0 4px">WHAT “BEST” MEANS</h3><div class="tv-goal">${GOALS.map(([k,l,d])=>`<label><input type="radio" name="tvg" ${(c.goal||'best')===k?'checked':''} onchange="GroveTravel.goal('${k}')"><span><b>${l}</b><span>${d}</span></span></label>`).join('')}</div>
      <div class="mf"><button class="btn or" onclick="closeModal();GroveTravel.refresh()">Done</button></div>`)}
  function ruleAdd(){const t=(document.getElementById('tvNewRule')||{}).value;if(!t)return;const c=cfg();const F=facts(day);const AP=allPeople();const p0=AP[0];const p1=AP[1]||p0;
    c.rules.push({id:'r'+Date.now().toString(36),t,on:true,a:p0&&p0.id,b:p1&&p1.id,v:t==='inveh'?(F.plan.veh[0]||{}).id:'',n:t==='maxpick'?1:t==='driverday'?12:t==='buffer'?10:t==='maxtrip'?60:null,tm:t==='leaveafter'?300:null});saveCfg(c);rulesModal()}
  function ruleSet(i,k,v){const c=cfg();const r=c.rules[i];if(!r)return;if(k==='tm'){const t=parseT(v);if(t===undefined){toast('Type a time like 5:00 AM');return}r.tm=t}else if(k==='n')r.n=v===''?null:+v;else r[k]=v;saveCfg(c);if(k!=='why'&&k!=='n'&&k!=='tm')rulesModal()}
  function ruleDel(i){const c=cfg();c.rules.splice(i,1);saveCfg(c);rulesModal()}

  // Driver sheets: one page per vehicle
  function sheetsSrc(){const F=facts(day);const R=compute(F);const p=F.plan;const cc=H()&&H().sensCan('contact','v');const t=(PROD&&PROD.title)||'';
    const VS=p.veh.filter(v=>v.kind!=='Rideshare');
    const pg=VS.map((v,i)=>{const V=R.V[v.id];const park=parkOf(day,v.park);
      const stops=(st,tm,am)=>`<table class="dvs"><tr><th style="width:70px">Time</th><th style="width:150px">Stop</th><th>Where</th><th style="width:150px">Who</th></tr>${st.map((s,j)=>{const who=s.kind==='pick'||s.kind==='drop'?s.who[0]:null;const c=who&&cc?(GP().contact(who.id)||{}):{};
        const where=s.kind==='meet'?`${F.meet.name||''}${GP().meetAddr(F.meet)?' · '+GP().meetAddr(F.meet):''}`:s.kind==='set'?(q=>`${q}${(LOCS[q]||{}).address?' · '+LOCS[q].address:''}`)(s.at):placeText(s,{sheet:1});
        return `<tr><td><b>${clk(tm[j])}</b></td><td><b>${s.kind==='meet'?'Crew meet':s.kind==='set'?setLab(F,am?V.di:V.hi,!am).split(' · ')[0]:s.kind==='pick'?'Pick up':s.kind==='drop'?'Drop off':s.kind==='end'?'Home':'Start'}</b></td><td>${esc(where||'')}</td><td>${who?`${esc(who.name)}${c.cell?'<br>'+esc(who.minor&&c.gCell?c.gCell+' (guardian)':c.cell):''}`:''}</td></tr>`}).join('')}</table>`;
      const amT=V.ar&&V.ar[0]!=null?V.ar:[];
      const it=loadOf(F,R,v.id);
      return `<section class="prpage portrait"><style>.dvs{width:100%;border-collapse:collapse;font:11px Lato,sans-serif;margin:4px 0 14px}.dvs th{background:#3c4650;color:#fff;text-align:left;padding:5px 6px;font-size:10px}.dvs td{padding:6px;border-top:1px solid #ddd;vertical-align:top}.dvh{font:900 10px Lato,sans-serif;letter-spacing:.08em;margin:10px 0 2px}</style>
        <div class="prhd" style="display:block;border-bottom:3px solid ${v.color||COLORS[i%COLORS.length]};padding-bottom:6px;margin-bottom:8px"><div style="font:900 10px Lato,sans-serif;letter-spacing:.08em">DRIVER SHEET · DAY ${F.d}${DAYS[F.d].date?' · '+esc(DAYS[F.d].date).toUpperCase():''}</div><h1 style="font:600 26px 'EB Garamond',serif;margin:2px 0">${esc(v.name||'Vehicle')} · ${esc(t)}</h1>
        <div style="font:700 11.5px Lato,sans-serif">Driver: ${esc(V.drv?V.drv.name:'not set')}${V.drv&&cc&&(GP().contact(V.drv.id)||{}).cell?' · '+esc(GP().contact(V.drv.id).cell):''} · ${V.aboard.length} of ${v.seats||'?'} seats${park?` · Parks at ${esc(park.name||'')}${park.addr&&park.addr!==park.name?' ('+esc(park.addr)+')':''}`:''}</div></div>
        <div class="dvh">GETTING IN</div>${stops(V.stops,amT,true)}<div class="dvh">GOING HOME</div>${V.hStops?stops(V.hStops,V.hTimes,false):'<div style="font:11px Lato,sans-serif">No one rides home in this vehicle.</div>'}
        <div class="dvh">RIDING</div><div style="font:11px Lato,sans-serif">${V.aboard.map(o=>esc(o.name)+(o.label?' · '+esc(o.label):'')).join('<br>')}</div>
        ${it.length?`<div class="dvh">CARRYING</div><div style="font:11px Lato,sans-serif">${it.map(x=>esc(x.name)+(x.sub?' '+esc(x.sub):'')).join(' · ')}</div>`:''}</section>`}).join('');
    const w=wmCfgB();return {h:pg,sel:VS.map(v=>['dv',v.name]),opt:{bw:!!w.bw,prep:''},file:groveFile('Driver Sheets',[day])}}
  function printSheets(){const F=facts(day);if(!F.plan.veh.some(v=>v.kind!=='Rideshare')){toast('Add a vehicle first');return}GrovePrint.print(sheetsSrc)}
  // one person's travel line, for their call sheet (Call Sheets uses this)
  function line(d,id){const F=facts(d);const R=compute(F);const r=R.P[id];if(!r)return '';const V=r.veh&&R.V[r.veh];
    if(r.way==='none')return '';
    const me=F.people.find(o=>o.id===id),mh=me&&me.home?(me.typedFrom||GP().homeAddr(id)):'';
    if(r.way==='pickup')return `Picked up at ${(F.plan.ppl[id]||{}).pick||(me.home?'home'+(mh?', '+mh:''):me.from)} ${r.pickAt!=null?`at ${clk(r.pickAt)} `:''}by the ${V.v.name}${V.drv?' ('+V.drv.name+')':''}`;
    // CT4: a vehicle that starts at home leaves home at its departure, and the Crew Meet when it leaves there
    const vm=V?(V.mi>=0?V.lv[V.mi]:V.dep):null;
    if(r.way==='drive'){const t=V.sk==='home'?[V.dep!=null?`leave ${me.home?'home':me.from||'home'} ${clk(V.dep)}`:'',V.mi>=0&&vm!=null?`leave the crew meet ${clk(vm)}`:''].filter(Boolean).join(', '):V.dep!=null?`leave the crew meet ${clk(V.dep)}`:'';return `You drive the ${V.v.name}: `+(t||`${V.di?setAt(F,V.di):'set'} by ${clk(V.deadline)}`)}
    if(r.way==='meet')return `Crew meet ${clk(r.atMeet)}, then the ${V.v.name}${vm!=null?' leaves '+clk(vm):''}`;
    // CT39: with no minutes typed yet they still have a time to be there by
    return `Own way${r.mode?' ('+String(r.mode).toLowerCase()+')':''} to ${r.at==='meet'?'the crew meet':me.ri&&F.runs.length>1?setAt(F,me.ri):'set'} by ${clk(r.reach!=null?r.reach:r.by)}`}

  // ---------- render hook
  {const _r=render;render=function(){const ae=document.activeElement,fk=ae&&ae.dataset?ae.dataset.fk:null;_r();if(typeof PROD==='undefined'||!PROD)return;if(GroveBoard.tool()!=='call'||page!=='Travel')return;addCss();
    const h0=H();if(h0&&h0.sensCan('contact','v')&&!h0._sensOn.contact)h0.sensLoad('contact').then(()=>render());
    main.innerHTML=pageHTML();if(window.GroveTMap&&GroveTMap.tab()==='map'&&days().length){panel.classList.remove('open');document.getElementById('pp').innerHTML='';GroveTMap.mount(day);return}
    const pp=document.getElementById('pp');let ph='';
    if((psel||vsel)&&days().length){const F=facts(day);const R=compute(F);ph=psel?personPanel(F,R,psel):vehPanel(F,R,vsel)}
    if(ph){panel.classList.add('open');pp.innerHTML=ph}else{panel.classList.remove('open');pp.innerHTML=''}
    if(fk){const el=[...document.querySelectorAll('[data-fk]')].find(x=>x.dataset.fk===fk);if(el)el.focus({preventScroll:true})}}}

  let resetAsk=false,legsOpen=false;
  // drag a name, or a whole line, onto a vehicle, the crew meet or the set
  function dropOn(ids,to){mut(p=>{const hasMeet=!!p.meet;for(const id of ids){if(p.veh.some(v=>v.driver===id)&&to.startsWith('veh:')&&p.veh.find(v=>v.driver===id).id===to.slice(4))continue;
      for(const v of p.veh)if(v.driver===id)v.driver='';const o=p.ppl[id]=Object.assign({},p.ppl[id]||{});o.lk=true;
      if(to==='set'){o.way='set';o.veh=''}else if(to==='meet'){o.way='meet';o.veh=''}
      else{const vid=to.slice(4);o.veh=vid;if(hasMeet)o.way='meet';else{o.way='pickup';o.ord=Object.values(p.ppl).filter(y=>y!==o&&y.way==='pickup'&&y.veh===vid).length}}}})}
  let drag=null;
  document.addEventListener('mousedown',ev=>{const el=ev.target&&ev.target.closest&&ev.target.closest('.tv-map [data-drag]');if(!el||ev.button)return;drag={ids:el.dataset.drag.split(' '),x:ev.clientX,y:ev.clientY,lab:el.dataset.drag.includes(' ')?el.dataset.drag.split(' ').length+' people':el.textContent.replace(/,$/,''),g:null};ev.preventDefault()});
  document.addEventListener('mousemove',ev=>{if(!drag)return;if(!drag.g){if(Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)<6)return;drag.g=document.createElement('div');drag.g.textContent=drag.lab;drag.g.style.cssText='position:fixed;z-index:900;pointer-events:none;background:#111;color:#fff;font:900 12px Lato,sans-serif;padding:4px 9px';document.body.appendChild(drag.g);document.querySelectorAll('.tv-map [data-drop]').forEach(d=>d.setAttribute('stroke-dasharray','6 4'))}
    drag.g.style.left=ev.clientX+12+'px';drag.g.style.top=ev.clientY+10+'px'});
  document.addEventListener('mouseup',ev=>{if(!drag)return;const d=drag;drag=null;if(!d.g)return;d.g.remove();const z=[...document.querySelectorAll('.tv-map [data-drop]')].find(x=>{const r=x.getBoundingClientRect();return ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom});
    document.querySelectorAll('.tv-map [data-drop]').forEach(x=>x.removeAttribute('stroke-dasharray'));swallow=Date.now();if(z)dropOn(d.ids,z.dataset.drop)});
  let swallow=0;document.addEventListener('click',ev=>{if(Date.now()-swallow<250&&ev.target.closest&&ev.target.closest('.tv-map')){ev.stopPropagation();ev.preventDefault()}},true);
  function legAsk(ev,arr){if(!canEdit())return;const old=document.getElementById('tvLeg');if(old)old.remove();const cur=legGet(arr[0],arr[1],arr[2],arr[3]);
    const b=document.createElement('div');b.id='tvLeg';b.style.cssText=`position:fixed;left:${Math.min(innerWidth-150,ev.clientX-40)}px;top:${ev.clientY-18}px;z-index:800;background:#fff;border:2px solid #111;padding:5px 7px;font:700 12.5px Lato,sans-serif;display:flex;gap:6px;align-items:center;box-shadow:0 3px 10px rgba(0,0,0,.25)`;
    b.innerHTML=`<input type="number" min="0" step="5" value="${cur??''}" style="width:64px;font:inherit;border:1.5px solid #c9c0b0;padding:3px 5px"> min`;document.body.appendChild(b);const i=b.firstChild;i.focus();i.select();
    let done=false;const fin=ok=>{if(done)return;done=true;const v=i.value;b.remove();if(ok&&String(v)!==String(cur??''))leg(arr,v)};
    i.onkeydown=e=>{if(e.key==='Enter')fin(true);else if(e.key==='Escape')fin(false)};i.onblur=()=>fin(true)}
  // the NYU Safety Plan's transportation schedule (grove-nyuforms.js): each vehicle, its driver, when it leaves, who rides, what it carries
  // F1 (Dec 15): where a vehicle is secured for the night, typed once per vehicle (by its name) and reused on every day
  function secPlace(d,v){if(T_(v.sec))return T_(v.sec);const n=T_(v.name).toLowerCase();if(!n)return '';const h=H();for(const k of Object.keys(DAYS||{})){if(String(k)===String(d))continue;const r=h&&h.get('trv~'+k);const w=((r&&r.d&&r.d.veh)||[]).find(y=>T_(y.name).toLowerCase()===n&&T_(y.sec));if(w)return T_(w.sec)}return ''}
  const T_=s=>String(s??'').trim();
  // secured time = wrap + load-out + the drive back from set to where it's secured (the Travel plan's own leg); null when a part isn't known
  function secOf(d,v,F,R){const pl=secPlace(d,v);if(!pl)return null;F=F||facts(d);const V=(R||compute(F)).V[v.id]||{};const dep=V.hDep!=null?V.hDep:(F.wrap!=null?F.wrap+(+F.plan.loadOut||0):null);const m=legGet(setAt(F,V.hi??endRun(F)),pl,'Car',dep);return {place:pl,t:dep!=null&&m!=null?dep+m:null}}
  function nyuRows(d){try{const F=facts(d);if(!F||!F.plan||!(F.plan.veh||[]).length)return [];const R=compute(F);
    return F.plan.veh.filter(v=>v.kind!=='Rideshare').map(v=>{const V=R.V[v.id]||{};const dv=(V.aboard||[]).find(o=>o.id===v.driver)||V.drv||null;
      const sc_=secOf(d,v,F,R);return {veh:[v.name||'',noSrc(v)?'':v.kind||''].filter(Boolean).join(' · ')||'Vehicle',sec:sc_?[sc_.t!=null?clk(sc_.t):'',sc_.place].filter(Boolean).join(' · '):'',driver:dv?dv.name||'':'',call:V.dep,pass:(V.aboard||[]).filter(o=>o.id!==v.driver).map(o=>o.name).filter(Boolean),eq:loadOf(F,R,v.id).map(x=>x.name)}})}catch(x){return []}}
  // P18 (Dec 21): a day's travel as Producer Hat shows it. Ready only when there is a plan (a vehicle or someone given a way in)
  // and everyone is on time with every rule met; a record made only by typing a crew call on Days is not a plan.
  function dayState(d){try{const p=plan(d);const started=(p.veh||[]).length>0||Object.values(p.ppl||{}).some(x=>x&&x.way);if(!started)return {st:'open',why:'Not started'};
    const R=compute(facts(d));if(R.un.length)return {st:'open',why:(R.un.length===1?'1 person':R.un.length+' people')+' unassigned'};const nh=Object.values(R.P).filter(x=>x&&x.hUn).length;if(nh)return {st:'open',why:(nh===1?'1 person':nh+' people')+' with no way home'};if(R.missing.length)return {st:'open',why:plural(R.missing.length,'time')+' missing'};if(R.late.length)return {st:'open',why:(R.late.length===1?'1 person':R.late.length+' people')+' late'};if(R.broken.length)return {st:'open',why:plural(R.broken.length,'rule')+' not met'};
    const noCar=Object.values(R.P||{}).filter(x=>x&&(x.way==='pickup'||x.way==='meet')&&!x.veh).length;if(noCar)return {st:'open',why:(noCar===1?'1 person':noCar+' people')+' with no vehicle'};return {st:'ready'}}catch(x){return {st:'open',why:'Not started'}}}
  if(window.GroveGo&&GroveGo.view)GroveGo.view('call','travel',()=>({day,view,psel,vsel,phase}),o=>{({day=day,view=view,psel=psel,vsel=vsel,phase=phase}=o)});
  window.GroveTravel={getDay:()=>day,dayState,canShare,_facts:d=>facts(d),nyuRows,dropOn,legAsk,legsOpen(o){legsOpen=o},reset(y){if(y===undefined){resetAsk=true;render();return}resetAsk=false;if(y){psel=null;vsel=null;const h=H();if(h&&canEdit()){const F=facts(day);const o=F.plan;const n=blank();['meet','_md','meetX','crewCall','ccB','loadIn','loadOut','mvm','gear','castRep'].forEach(k=>{if(o[k]!==undefined)n[k]=o[k]});
      for(const id in o.ppl){const x=dayOwn(o.ppl[id]);if(Object.keys(x).length)n.ppl[id]=x}if(o.chg)n.chg=o.chg;
      if(n.meet)for(const x of F.people)if(x.kind==='crew'&&x.rep==='meet')n.ppl[x.id]=Object.assign({},n.ppl[x.id]||{},{way:'meet'});save(day,n)}}render()},
    day(k){day=k;psel=null;vsel=null;resetAsk=false;render()},getDay:()=>day,setDay(k){if(k!=null){day=+k;psel=null;vsel=null;resetAsk=false}},view(v){view=v;render()},pickP(id){psel=id;vsel=null;render()},pickV(id){vsel=id;psel=null;render()},
    setP,setHome,setF,setV,addV,delV,cargo:setCargo,leg,copy,copyGo,suggest:doSuggest,applySug,rules:rulesModal,ruleAdd,ruleSet,ruleDel,
    phase(k){phase=k;try{sessionStorage.setItem('g.tvPh',k)}catch(x){}render()},find(v){findQ=String(v||'').trim().toLowerCase();GroveKeep.calm('',render)},
    openG(k){openG.has(k)?openG.delete(k):openG.add(k);render()},ckOpen(){ckOpen=!ckOpen;render()},printMenu(){printOpen=!printOpen;render()},
    reimb(vid){mut(p=>{const v=p.veh.find(x=>x.id===vid);if(v)v.reimb=!v.reimb})},share(){if(window.GroveTeam&&GroveTeam.shareDoc)GroveTeam.shareDoc(null,'tp|'+day)},
    ccKeep(){const on=facts(day).onset;mut(p=>{p.ccB=on})},ccMove(t){const on=facts(day).onset;mut(p=>{p.crewCall=t;p.ccB=on})},
    mvLeave,mvKeep,lbKeep(vid){const V=compute(facts(day)).V[vid];mut(p=>{const v=p.veh.find(x=>x.id===vid);if(v&&V)v.lb={dl:V.deadline,...(V.ok?{tot:V.tot}:{})}})},fixLeaveV(vid,t){const V=compute(facts(day)).V[vid];fixLeave(vid,t,V?V.deadline:null)},
    gear(k,f,v){mut(p=>{p.gear=Object.assign({},p.gear||{});const G=gearOf(facts(day))[k]||{};p.gear[k]=Object.assign({last:G.last,ton:G.ton},p.gear[k]||{},{[f]:v||null})})},
    meetAsk,meetSet,meetDel,errand,errandSave,errandDel,addRide,addRideGo,rentals:rentalDays,setRent,rmRow,placeText,homeTxt,rides:rideDays,vehMax,dropTo,docHTML,_legPop:legPop,_rows(ph){const F=facts(day);LEGS=[];FIXES=[];return rowsFor(F,compute(F),ph||phase)},
    goal(k){const c=cfg();c.goal=k;saveCfg(c)},
    firstAdd(){const i=document.getElementById('tvFirst');const v=i&&i.value.trim();if(!v)return;const c=cfg();c.first=firstList().concat([v]);saveCfg(c);rulesModal()},
    firstDel(i){const c=cfg();c.first=firstList().filter((_,j)=>j!==i);saveCfg(c);rulesModal()},refresh(){render()},print:printSheets,printMove(){const src=window.GroveSheets&&GroveSheets.moveSrc?GroveSheets.moveSrc(day):null;if(!src){toast('Nothing in this day’s plan to print yet');return}GrovePrint.print(()=>src)},_sheets:()=>sheetsSrc(),line,
    // for tests and the sample
    sample(h){const id=n=>'pp~s'+n;const P=[
        [id(1),{kind:'crew',name:'Arsh Dhillon',roles:[{dept:'PRODUCTION',title:'Producer',o:0}],start:{m:'hood',v:'Fort Greene, BK'},drives:'yes',book:'Confirmed'},{cell:'(917) 555-0100',email:'arsh@example.com'}],
        [id(2),{kind:'crew',name:'Nell Park',roles:[{dept:'PRODUCTION',title:'Producer',o:1}],start:{m:'hood',v:'Bed-Stuy, BK'},drives:'no',book:'Confirmed'},{cell:'(718) 555-0123'}],
        [id(3),{kind:'crew',name:'Max Reyes',roles:[{dept:'PRODUCTION',title:'Director',o:2}],start:{m:'hood',v:'Williamsburg, BK'},drives:'no',book:'Confirmed'},{cell:'(646) 555-0157'}],
        [id(4),{kind:'crew',name:'Leo Marsh',roles:[{dept:'PRODUCTION',title:'1st AD',o:3}],start:{m:'hood',v:'Bushwick, BK'},drives:'yes',book:'Confirmed'},{cell:'(347) 555-0131'}],
        [id(5),{kind:'crew',name:'Priya Kaur',roles:[{dept:'CAMERA',title:'DP',o:0}],start:{m:'hood',v:'Ridgewood, Queens'},drives:'nc',book:'Confirmed'},{cell:'(718) 555-0163'}],
        [id(6),{kind:'crew',name:'Dev Shah',roles:[{dept:'CAMERA',title:'1st AC',o:1}],start:{m:'hood',v:'Bushwick, BK'},drives:'yes',book:'Confirmed'},{cell:'(917) 555-0175'}],
        [id(7),{kind:'crew',name:'Omar Haddad',roles:[{dept:'SOUND',title:'Sound Mixer',o:0}],start:{m:'hood',v:'Bushwick, BK'},drives:'no',book:'Confirmed'},{cell:'(347) 555-0119'}],
        [id(8),{kind:'crew',name:'Jo Kim',roles:[{dept:'ELECTRIC',title:'Gaffer',o:0}],start:{m:'hood',v:'Ridgewood, Queens'},drives:'no',book:'Offer out'},{cell:'(646) 555-0144'}],
        [id(9),{kind:'crew',name:'Bea Lindqvist',roles:[{dept:'HAIR & MAKEUP',title:'Key Makeup',o:0}],start:{m:'hood',v:'Bed-Stuy, BK'},drives:'no',book:'Confirmed'},{cell:'(718) 555-0170'}],
        [id(10),{kind:'crew',name:'Sam Cole',roles:[{dept:'PROPS',title:'Prop Master',o:0}],start:{m:'hood',v:'Crown Heights, BK'},drives:'yes',book:'Confirmed'},{cell:'(917) 555-0188'}],
        ['pp~c1',{kind:'cast',ck:'1',name:'Rosa Vance',union:'SAG-AFTRA Member',start:{m:'hood',v:'Fort Greene, BK'},drives:'no',book:'Confirmed'},{cell:'(917) 555-0142'}],
        ['pp~c2',{kind:'cast',ck:'2',name:'Jamal Ortiz',union:'Non-Union',start:{m:'hood',v:'Crown Heights, BK'},drives:'no',book:'Confirmed'},{cell:'(646) 555-0188'}],
        ['pp~c3',{kind:'cast',ck:'3',name:'Mina Lee',union:'Non-Union',minor:true,age:'15',onset:'Her mother',start:{m:'hood',v:'Bushwick, BK'},book:'Offer out'},{cell:'',gName:'Grace Lee',gCell:'(347) 555-0102'}]];
      GrovePeople.seed(h,{people:P.map(([pid,d,c])=>Object.assign({id:pid,contact:c},d)),ops:[{id:'op~meet',type:'Crew Meet',name:'Bushwick crew meet',address:'212 Knickerbocker Ave',near:'Bushwick, BK'}]});
      const L={Apartment:{address:'58-12 Catalpa Ave, Ridgewood',holding:'Back bedroom',bath:'Upstairs bath',hosp:'Wyckoff Heights Medical Center · 374 Stockholm St',parking:'Catalpa Ave street parking · Catalpa Ave & 60th Pl',trains:'M at Forest Av',contact:'Rosa D. · (718) 555-0190',rel:'Signed',stage:'Locked'},Rooftop:{address:'Knickerbocker Ave roof, Bushwick',hosp:'Wyckoff Heights Medical Center',stage:'Locked',rel:'Sent'},Diner:{address:'Myrtle Ave, Ridgewood',stage:'On Hold'}};
      for(const k in L)h.put('loc~'+k,{t:'loc',ar:'base',w:['sched','loc'],d:{k,s:L[k]}});
      h.put('gear',{t:'gear',ar:'seq',w:['seq','needs'],d:{items:{g1:{dept:'Camera',name:'Camera body',q:1,days:{},src:'hand',kit:'k1'},g2:{dept:'Camera',name:'Prime lenses',q:1,days:{},src:'hand',kit:'k1'},g3:{dept:'Camera',name:'Tripod & fluid head',q:1,days:{},src:'hand'},g4:{dept:'Grip',name:'C-stands',q:4,days:{},src:'hand'},g5:{dept:'Electric',name:'LED panels',q:2,days:{},src:'hand'},g6:{dept:'Sound',name:'Sound cart kit',q:1,days:{},src:'hand'}},kits:{k1:{name:'A-camera kit',dept:'Camera'}},rej:{}}});
      const legs={};const per=['before 7 AM','7–10 AM','10 AM–4 PM','4–7 PM','after 7 PM'];const add=(a,b,mode,m)=>{for(const p of per){legs[`${a.toLowerCase()}→${b.toLowerCase()}·${mode.toLowerCase()}·${p}`]={m,at:1,a,b,mode,p};legs[`${b.toLowerCase()}→${a.toLowerCase()}·${mode.toLowerCase()}·${p}`]={m,at:1,a:b,b:a,mode,p}}};
      const M='Bushwick crew meet';add('Fort Greene, BK',M,'Subway',30);add('Bed-Stuy, BK',M,'Rideshare',12);add('Bed-Stuy, BK',M,'Subway',18);add('Bushwick, BK',M,'Walk',5);add('Williamsburg, BK',M,'Bike',15);add('Ridgewood, Queens',M,'Subway',20);add('Crown Heights, BK',M,'Subway',35);
      add(M,'Apartment','Car',22);add(M,'Crown Heights, BK','Car',18);add('Crown Heights, BK','Apartment','Car',25);add('Ridgewood, Queens','Apartment','Walk',12);add('Fort Greene, BK','Apartment','Car service',35);add('Bushwick, BK','Apartment','Subway',25);add('Crown Heights, BK','Apartment','Subway',45);
      add(M,'Rooftop','Car',4);add('Rooftop','Crown Heights, BK','Car',20);add('Rooftop','Fort Greene, BK','Car service',30);add('Rooftop','Ridgewood, Queens','Walk',20);add('Ridgewood, Queens','Rooftop','Walk',20);add('Fort Greene, BK','Rooftop','Car service',30);add('Bushwick, BK','Rooftop','Walk',8);
      h.put('legs',{t:'legs',ar:'call',w:['call'],d:{m:legs}});
      const mv={v1:{id:'v1',name:'Minivan',kind:'Rental',seats:7,driver:id(4),color:'#2f5d8a',park:'loc:Apartment'},v2:{id:'v2',name:'Coupe',kind:'Personal',seats:4,driver:id(6),color:'#bd5103',park:'loc:Apartment'}};
      const ppl={[id(1)]:{way:'meet',veh:'v1',mode:'Subway'},[id(2)]:{way:'meet',veh:'v1',mode:'Rideshare'},[id(7)]:{way:'meet',veh:'v1',mode:'Walk'},[id(4)]:{mode:'Walk'},[id(9)]:{way:'meet',veh:'v1',mode:'Subway'},
        [id(10)]:{way:'meet',veh:'v1',mode:'Subway'},'pp~c2':{way:'pickup',veh:'v1',ord:0},'pp~c1':{way:'set',mode:'Car service'},[id(3)]:{way:'meet',veh:'v2',mode:'Bike'},[id(5)]:{way:'meet',veh:'v2',mode:'Subway'},[id(6)]:{mode:'Walk'},[id(8)]:{way:'set',mode:'Walk',rep:'set'},'pp~c3':{way:'set',mode:'Subway'}};
      const cargo={'kit:k1':{veh:'v2',crit:true},'eq:g3':{veh:'v2'},'eq:g4':{veh:'v1'},'eq:g5':{veh:'v1'},'eq:g6':{veh:'v1'}};
      for(const d of [1,2])h.put('trv~'+d,{t:'trv',ar:'call',w:['call'],d:{meet:'op~meet',crewCall:345,loadIn:25,loadOut:30,veh:[mv.v1,mv.v2],ppl,cargo,moves:{}}});
      h.put('trvcfg',{t:'trvcfg',ar:'call',w:['call'],d:{goal:'best',rules:[{id:'r1',t:'with',on:true,a:'pp~c3',b:id(9),why:'Minor: her mother meets her at set; keep her with makeup until then'}],first:['Director','1st AD','DP','Producer','1st AC']}})},
    facts,compute,legGet,legSet,_suggest:suggest,parseT};
})();
