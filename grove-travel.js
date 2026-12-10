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
  const VKIND=['Rental','Personal','Production'];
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
  function parseT(s){s=String(s||'').trim().toLowerCase();if(!s)return null;const m=s.match(/^(\d{1,2})(?::?(\d{2}))?\s*(a|p|am|pm)?$/);if(!m)return undefined;
    let h=+m[1],mi=+(m[2]||0);if(mi>59||h>23)return undefined;const ap=m[3];if(ap){h=h%12;if(ap[0]==='p')h+=12}else if(h<5)h+=12;return h*60+mi}
  const per=t=>(PERIODS.find(p=>t>=p[0]&&t<p[1])||PERIODS[0])[2];
  const norm=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
  const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
  function evalE(){try{applyCal();return evaluate(BOARD)}catch(e){return window._E||{L:{}}}}
  const days=()=>Object.keys(DAYS).map(Number).sort((a,b)=>a-b);
  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['call'])};

  // ---------- records
  const blank=()=>({meet:'',crewCall:null,loadIn:null,loadOut:null,veh:[],ppl:{},cargo:{},moves:{}});
  function plan(d){const h=H();const r=h&&h.get('trv~'+d);return Object.assign(blank(),r&&r.d?JSON.parse(JSON.stringify(r.d)):{})}
  function save(d,p){const h=H();if(!h||!canEdit())return;h.put('trv~'+d,{t:'trv',ar:'call',w:['call'],d:p})}
  function cfg(){const h=H();const r=h&&h.get('trvcfg');return Object.assign({rules:[],goal:'best'},r&&r.d?JSON.parse(JSON.stringify(r.d)):{})}
  function saveCfg(c){const h=H();if(h&&canEdit())h.put('trvcfg',{t:'trvcfg',ar:'call',w:['call'],d:c})}
  function legs(){const h=H();const r=h&&h.get('legs');return (r&&r.d&&r.d.m)||{}}
  function legKey(a,b,mode,t){return `${norm(a)}→${norm(b)}·${norm(mode)}·${per(t||420)}`}
  function legGet(a,b,mode,t){if(!a||!b)return null;if(norm(a)===norm(b))return 0;const L=legs();const k=legKey(a,b,mode,t);if(L[k])return L[k].m;
    const pre=`${norm(a)}→${norm(b)}·${norm(mode)}·`;let best=null;for(const x in L)if(x.startsWith(pre)&&(!best||L[x].at>best.at))best=L[x];return best?best.m:null}
  function legSet(a,b,mode,t,m){const h=H();if(!h||!canEdit())return;const L=Object.assign({},legs());const k=legKey(a,b,mode,t);
    if(m==null||m==='')delete L[k];else L[k]={m:Math.max(0,Math.round(+m)),at:Date.now(),a,b,mode,p:per(t||420)};h.put('legs',{t:'legs',ar:'call',w:['call'],d:{m:L}})}

  // ---------- the day's facts (from the Schedule, the Sequencer, People and Locations)
  function facts(d){const E=evalE();const L=E.L[d];const ct=castTimes(E.L)[d]||{};const p=plan(d);
    const seqd=SEQ.days&&SEQ.days[d]&&SEQ.days[d].rows&&SEQ.days[d].rows.length;
    let onset=L?L.call:(DAYS[d]&&DAYS[d].call)||420,wrap=L?L.wrap:onset+600;
    if(seqd){try{onset=seqCall(d);const C=seqCalc(d);const ends=C.rows.map(o=>o.start+(o.tot||0));if(ends.length)wrap=Math.max(...ends)}catch(e){}}
    let CM=null;if(window.GroveCall)try{CM=GroveCall.model(d,{E})}catch(e){CM=null}
    if(CM){onset=CM.onset;wrap=CM.wrapStart}
    const strips=L?L.rows.filter(r=>r.t==='STRIP'):[];
    const sets=[];strips.forEach(r=>{const n=S[r.sc]&&S[r.sc].loc;if(n&&!sets.includes(n))sets.push(n)});
    const setName=sets[0]||'';const ops=GP().ops();const meet=GP().meetOf(p.meet);
    const crewCall=p.crewCall!=null?p.crewCall:(meet?onset-60:onset);
    const people=[];const seen=new Set();
    if(CM){for(const x of CM.cast){if(seen.has(x.id))continue;seen.add(x.id);people.push({id:x.id,p:GP().castPP(x.ck),kind:'cast',call:x.wcall,out:x.release,label:x.ch})}
      for(const x of CM.dps){if(seen.has(x.id))continue;seen.add(x.id);people.push({id:x.id,p:GP().dpPP(x.role),kind:'dp',call:x.wcall,out:x.release,label:x.role})}}
    else for(const ck in ct){const pp=GP().castPP(ck);if(seen.has(pp.id))continue;seen.add(pp.id);people.push({id:pp.id,p:pp,kind:'cast',call:ct[ck].call,out:ct[ck].out,label:`${(CAST[ck]||{}).ch||''}`})}
    if(!CM)for(const role of GP().dpRoles()){const sc=strips.filter(r=>String((S[r.sc].d||{})['Day Players']||'').split(/\s*[,;\n]\s*/).map(x=>x.trim()).includes(role));if(!sc.length)continue;
      const pp=GP().dpPP(role);if(seen.has(pp.id))continue;seen.add(pp.id);const f=Math.min(...sc.map(r=>r.start)),l=Math.max(...sc.map(r=>r.end));
      people.push({id:pp.id,p:pp,kind:'dp',call:Math.floor((f-P.prep)/5)*5,out:l+P.release,label:role})}
    for(const x of GP().crewRoles()){if(seen.has(x.p.id))continue;seen.add(x.p.id);const pp=x.p;people.push({id:pp.id,p:pp,kind:'crew',call:null,out:null,label:(pp.roles||[]).map(r=>r.title).filter(Boolean).join(' / '),dept:x.r.dept||''})}
    const out=[];
    for(const o of people){const pl=p.ppl[o.id]||{};if(pl.off)continue;const nm=GP().nameOf(o.p);if(!nm&&o.kind!=='crew')continue;
      const rep=pl.rep||(o.kind==='crew'?(meet?'meet':'set'):(p.castRep==='meet'&&meet?'meet':'set'));
      const call=pl.call!=null?pl.call:(o.kind==='crew'?(rep==='meet'?crewCall:onset):o.call);
      const setBy=o.kind==='crew'?onset:o.call;
      const from=meet&&meet.home===o.id?(meet.name||meet.address||'Crew meet'):(pl.from||GP().startLabel(o.p)||'');
      out.push(Object.assign(o,{name:nm||'Unnamed',rep,call,setBy:Math.min(setBy,rep==='set'?call:setBy),from,
        rel:o.kind==='crew'?(pl.wrapE!=null?pl.wrapE:CM?CM.release:wrap+(p.loadOut||0)):(o.out!=null?o.out:wrap),drives:o.p.drives,minor:!!o.p.minor,
        titles:(o.p.roles||[]).map(r=>(r.title||'').toLowerCase()),depts:(o.p.roles||[]).map(r=>(r.dept||'').toUpperCase())}))}
    // company moves: only when the day changes location
    const moves=[];for(let i=1;i<sets.length;i++){const first=strips.find(r=>S[r.sc].loc===sets[i]);const mv=L.rows.filter(r=>r.t==='MOVE'&&r.end<=first.start).pop();moves.push({a:sets[i-1],b:sets[i],at:mv?mv.start:first.start})}
    return {d,E,L,CM,onset,wrap,crewCall,meet,setName,lastSet:sets[sets.length-1]||setName,sets,people:out,moves,plan:p,ops}}

  // ---------- what's going where
  function cargo(F){const items=[];const g=(SEQ.gear&&SEQ.gear.items)||{},kits=(SEQ.gear&&SEQ.gear.kits)||{};const seenKit=new Set();
    for(const id in g){const it=g[id];if(it.hide)continue;const ds=it.days||{};const any=Object.keys(ds).length;if(any&&!ds[F.d])continue;
      if(it.kit&&kits[it.kit]){if(seenKit.has(it.kit))continue;seenKit.add(it.kit);const inK=Object.values(g).filter(x=>x.kit===it.kit&&!x.hide);
        items.push({k:'kit:'+it.kit,name:kits[it.kit].name||'Kit',sub:inK.map(x=>x.name).join(', '),grp:kits[it.kit].dept||it.dept,eq:1});continue}
      items.push({k:'eq:'+id,name:it.name,sub:(it.q||ds[F.d]||1)>1?'× '+(it.q||ds[F.d]):'',grp:it.dept,eq:1})}
    const skip=['Cast','Day Players','Background','Production notes','Intimacy','Minors','Safety / NYU level','Permit / insurance','Light / weather','Visual effects'];const els=new Set();(F.L?F.L.rows:[]).filter(r=>r.t==='STRIP').forEach(r=>(S[r.sc].els||[]).forEach(e=>els.add(e)));
    for(const e of els){const x=EL[e];if(!x||skip.includes(x.cat))continue;items.push({k:'el:'+e,name:x.name,sub:(x.qty||1)>1?'× '+x.qty:'',grp:x.cat})}
    return items}
  const critDefault=it=>it.eq&&/^camera$/i.test(it.grp);
  // who usually travels with an item: its department, plus the DP and Director for camera
  function affinity(it,o){const g=String(it.grp||'').toUpperCase();const map={CAMERA:['CAMERA'],GRIP:['GRIP'],ELECTRIC:['ELECTRIC'],SOUND:['SOUND'],SFX:['SFX','SPECIAL EFFECTS'],'VIDEO VILLAGE':['CAMERA','PRODUCTION'],
      PROPS:['PROPS'],WARDROBE:['WARDROBE'],'SET DRESSING':['ART DEPARTMENT','SET DRESSING'],'HAIR & MAKEUP':['HAIR & MAKEUP'],'MAKEUP & HAIR':['HAIR & MAKEUP'],MAKEUP:['HAIR & MAKEUP'],HAIR:['HAIR & MAKEUP']};
    const ds=map[g]||[g];if(o.depts.some(x=>ds.includes(x)))return true;
    if(g==='CAMERA'&&o.titles.some(t=>/^(director|director of photography|dp|cinematographer)$/.test(t)))return true;return false}

  // ---------- the engine: one plan → every time, every check
  function compute(F,p,rules){p=p||F.plan;rules=rules||cfg().rules.filter(r=>r.on!==false);const res={P:{},V:{},missing:[],late:[],broken:[],cost:0};
    const meetName=F.meet?(F.meet.name||F.meet.address||'Crew meet'):'';
    res.legs=[];const need=(a,b,mode,t,who)=>{const m=legGet(a,b,mode,t);const k=legKey(a,b,mode,t);if(a&&b&&norm(a)!==norm(b)){const L=res.legs.find(x=>x.k===k);if(L)L.n++;else res.legs.push({k,a,b,mode,t,who,m,n:1})}if(m==null){if(!res.missing.some(x=>x.k===k))res.missing.push({k,a,b,mode,t,who})}return m};
    const way=o=>{const pl=p.ppl[o.id]||{};const dv=p.veh.find(v=>v.driver===o.id);if(dv)return {w:'drive',veh:dv.id};
      if(pl.way==='pickup'&&p.veh.some(v=>v.id===pl.veh))return {w:'pickup',veh:pl.veh};
      if(pl.way==='meet'&&F.meet&&p.veh.some(v=>v.id===pl.veh))return {w:'meet',veh:pl.veh};
      if(pl.way==='meet'&&F.meet)return {w:'meetown'};return {w:'set'}};
    const PI={};for(const o of F.people){const w=way(o);PI[o.id]=Object.assign({o,pl:p.ppl[o.id]||{}},w);res.P[o.id]={way:w.w,veh:w.veh||null,o}}
    // vehicles
    for(const v of p.veh){const aboard=F.people.filter(o=>PI[o.id].veh===v.id);const drv=aboard.find(o=>PI[o.id].w==='drive');
      const picks=aboard.filter(o=>PI[o.id].w==='pickup').sort((a,b)=>((PI[a.id].pl.ord??99)-(PI[b.id].pl.ord??99)));
      const origin=F.meet?meetName:(drv?drv.from:'');const stops=[{at:origin,kind:F.meet?'meet':'start',who:drv?[drv]:[]}];
      picks.forEach(o=>stops.push({at:PI[o.id].pl.pick||o.from,kind:'pick',who:[o]}));stops.push({at:F.setName,kind:'set'});
      let tot=0,ok=true;const segs=[];for(let i=1;i<stops.length;i++){const m=need(stops[i-1].at,stops[i].at,'Car',F.crewCall,v.name);segs.push(m);if(m==null)ok=false;else tot+=m}
      const deadline=aboard.length?Math.min(...aboard.map(o=>o.setBy-(bufferOf(rules)))):F.onset;
      const binder=aboard.slice().sort((a,b)=>a.setBy-b.setBy)[0]||null;
      const earliest=F.meet?F.crewCall+(p.loadIn||0):-Infinity;
      let dep=v.leave!=null?v.leave:(ok?deadline-tot:null);let lim=null;
      if(dep!=null&&dep<earliest){dep=earliest;lim='loadin'}
      const times=[];if(dep!=null){let t=dep;times.push(t);segs.forEach(m=>{t+=m||0;times.push(t)})}
      const arr=times.length?times[times.length-1]:null;
      res.V[v.id]={v,aboard,drv,picks,stops,segs,tot,dep,arr,ok,binder,spare:arr!=null&&aboard.length?deadline-arr:null,lim}}
    // people, morning
    for(const o of F.people){const I=PI[o.id],R=res.P[o.id];const mode=I.pl.mode||(I.w==='drive'||I.w==='meet'||I.w==='meetown'?'Subway':'Subway');R.mode=mode;
      if(I.w==='pickup'){const V=res.V[I.veh];const i=V.stops.findIndex(s=>s.kind==='pick'&&s.who[0]===o);R.leave=V.dep!=null?(V.stops.length&&i>=0?V.dep+V.segs.slice(0,i).reduce((a,b)=>a+(b||0),0):null):null;R.pickAt=R.leave;R.arrive=V.arr;R.reach=V.arr;R.at='set'}
      else if(I.w==='drive'||I.w==='meet'){const V=res.V[I.veh];
        if(F.meet){const m=need(o.from,meetName,mode,F.crewCall,o.name);const by=o.rep==='meet'?Math.min(o.call,V.dep!=null?V.dep:o.call):(V.dep!=null?V.dep:o.call);
          R.own=m;R.leave=m!=null?by-m:null;R.atMeet=by;R.reach=o.rep==='meet'?by:V.arr;R.arrive=V.arr;R.at=o.rep==='meet'?'meet':'set'}
        else{R.leave=V.dep;R.arrive=V.arr;R.reach=V.arr;R.at='set'}}
      else if(I.w==='meetown'){const m=need(o.from,meetName,mode,F.crewCall,o.name);const m2=need(meetName,F.setName,I.pl.mode2||'Subway',F.crewCall,o.name);
        R.own=m;R.leave=m!=null?o.call-m:null;R.atMeet=o.call;R.arrive=m2!=null?Math.max(o.call,o.setBy-m2)+m2:null;R.reach=o.rep==='meet'?o.call:R.arrive;R.at=o.rep}
      else{const m=need(o.from,F.setName,mode,o.call,o.name);R.own=m;const by=Math.min(o.call,o.setBy)-bufferOf(rules);R.leave=m!=null?by-m:null;R.arrive=m!=null?by:null;R.reach=R.arrive;R.at='set'}
      const target=o.rep==='meet'&&F.meet?o.call:Math.min(o.call,o.setBy);
      R.callAt=o.rep==='meet'&&F.meet?'meet':'set';R.target=target;
      const setT=o.setBy;R.spare=R.arrive!=null?setT-R.arrive:null;
      if(R.arrive!=null&&R.arrive>setT+0.01||(R.atMeet!=null&&o.rep==='meet'&&R.atMeet>o.call+0.01)){R.late=true;res.late.push(o)}}
    // going home
    const retLeg=(a,b,mode,t,who)=>need(a,b,mode,t,who);
    for(const v of p.veh){const V=res.V[v.id];const home=V.aboard.filter(o=>((p.ppl[o.id]||{}).home||{}).way!=='own');V.home=home;
      if(!home.length){V.hDep=null;continue}const dep=Math.max(...home.map(o=>o.rel));V.hDep=dep;
      const drops=V.picks.filter(o=>home.includes(o)).slice().reverse();const meetFirst=(v.ret||'meet')==='meet';const st=[{at:F.lastSet,kind:'set'}];
      if(F.meet&&meetFirst)st.push({at:meetName,kind:'meet'});drops.forEach(o=>st.push({at:(p.ppl[o.id]||{}).pick||o.from,kind:'drop',who:[o]}));if(F.meet&&!meetFirst)st.push({at:meetName,kind:'meet'});
      if(!F.meet&&V.drv)st.push({at:V.drv.from,kind:'end'});
      let t=dep;const ht=[t];for(let i=1;i<st.length;i++){const m=retLeg(st[i-1].at,st[i].at,'Car',dep,v.name);t+=m||0;ht.push(t)}V.hStops=st;V.hTimes=ht;
      for(const o of home){const R=res.P[o.id];const i=st.findIndex(s=>s.who&&s.who[0]===o);
        if(i>=0)R.home=ht[i];else if(F.meet){const at=ht[st.findIndex(s=>s.kind==='meet')];const m=retLeg(meetName,o.from,R.mode,dep,o.name);R.home=m!=null?at+m:null;R.homeVia='meet'}
        else R.home=ht[ht.length-1];R.hLeave=dep}}
    for(const o of F.people){const R=res.P[o.id];if(R.hLeave!=null)continue;const hp=(p.ppl[o.id]||{}).home||{};const mode=hp.mode||R.mode;const m=retLeg(F.lastSet,o.from,mode,o.rel,o.name);R.hLeave=o.rel;R.home=m!=null?o.rel+m:null;R.hMode=mode}
    for(const v of p.veh){const V=res.V[v.id];if(V.drv){const R=res.P[V.drv.id];V.day=R.home!=null&&R.leave!=null?R.home-R.leave:null}}
    // checks: seats, rules
    for(const v of p.veh){const V=res.V[v.id];if(V.aboard.length>(+v.seats||0)&&+v.seats)res.broken.push({k:'seats',v,msg:`${v.name||'Vehicle'} has ${V.aboard.length} people for ${v.seats} seats`});
      if(V.aboard.length&&!V.drv)res.broken.push({k:'driver',v,msg:`${v.name||'Vehicle'} has no driver`})}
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
    let aff=0;const items=cargo(F);for(const it of items){const c=p.cargo[it.k]||{};if(!(c.crit!=null?c.crit:critDefault(it)))continue;const vid=c.veh;if(!vid||!res.V[vid])continue;
      for(const o of F.people)if(affinity(it,o)&&res.P[o.id].veh===vid)aff++}
    // first on location (a soft priority): the earlier these people reach set, the better
    const firsts=firstList();let fpen=0;const arrs=F.people.map(o=>res.P[o.id].arrive).filter(x=>x!=null);const a0=arrs.length?Math.min(...arrs):0;
    for(const o of F.people)if(isFirst(o,firsts)&&res.P[o.id].arrive!=null)fpen+=res.P[o.id].arrive-a0;
    res.stats={tt,mx,earliest:earliest===Infinity?null:earliest,npick,nveh,dday,aff,fpen};
    res.cost=res.late.length*1e6+res.broken.length*1e5+res.missing.length*1e4+(goal==='late'?-(earliest===Infinity?0:earliest)*40+tt:goal==='simple'?npick*120+nveh*60+tt*0.2:goal==='drivers'?dday*3+tt*0.3:tt+2*mx+12*npick)-aff*15+fpen*0.8;
    return res}
  const FIRST_DEF=['Director','1st AD','DP','Producer','1st AC'];
  function firstList(){const c=cfg();return c.first||FIRST_DEF}
  const ALIAS={'dp':['dp','director of photography','cinematographer'],'1st ad':['1st ad','first ad','1st assistant director','first assistant director'],'1st ac':['1st ac','first ac','1st assistant camera','first assistant camera'],'producer':['producer','co-producer']};
  function isFirst(o,L){return L.some(x=>{const k=x.toLowerCase().trim();const al=ALIAS[k]||[k];return o.titles.some(t=>al.includes(t))||o.name.toLowerCase()===k})}
  const bufferOf=rules=>{const r=(rules||[]).find(x=>x.t==='buffer'&&x.on!==false);return r?+r.n||0:0};

  // ---------- Suggest plan: search assignments that obey every rule, scored by the goal
  function suggest(F){const rules=cfg().rules.filter(r=>r.on!==false);const base=F.plan;
    const vehs=base.veh.filter(v=>v.driver||eligible(F,rules).length);const P0=JSON.parse(JSON.stringify(base));
    // drivers for vehicles without one
    for(const v of P0.veh)if(!v.driver){const e=eligible(F,rules).filter(o=>!P0.veh.some(w=>w.driver===o.id));if(e[0])v.driver=e[0].id}
    const free=F.people.filter(o=>!(base.ppl[o.id]||{}).lk&&!P0.veh.some(v=>v.driver===o.id));
    const opts=o=>{const L=[{way:'set'}];for(const v of P0.veh){if(F.meet)L.push({way:'meet',veh:v.id});L.push({way:'pickup',veh:v.id})}if(F.meet)L.push({way:'meet'});return L};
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

  // ---------- the route map (where)
  function mapSVG(F,R,p){const W=1120;const meetName=F.meet?(F.meet.name||'Crew meet'):'';
    const groups=[];const gi={};for(const o of F.people){const k=o.from||'Start point not set';if(!(k in gi)){gi[k]=groups.length;groups.push({k,ps:[]})}groups[gi[k]].ps.push(o)}
    const P=[];const t=(x,y,s,sz,w,anc,fill)=>P.push(`<text x="${x}" y="${y}" font-family="Lato" font-weight="${w||700}" font-size="${sz||11}" fill="${fill||'#111'}" text-anchor="${anc||'start'}">${esc(s)}</text>`);
    const am=view==='am';let y=40;const dots={};const q=x=>JSON.stringify(x).replace(/"/g,'&quot;');const BX=12,BW=272,RX=BX+BW;
    // people leaving one place the same way at the same time are one line: fewer rows, one route
    const bundles=[];
    for(const g of groups){const B={};
      for(const o of g.ps){const r=R.P[o.id];const V=r.veh&&R.V[r.veh];const vn=V?(V.v.name||'vehicle'):'';let k,head,legArr=null,min=null,dest;
        if(!am){const rides=V&&V.home&&V.home.includes(o);dest=rides?'veh':'set';k='h|'+(rides?r.veh:String(r.mode))+'|'+r.hLeave;head=rides?`${vn} home`:`${r.mode||'Own way'} home · leaves set ${clk(r.hLeave)}`}
        else if(r.way==='drive'){dest=F.meet?'meet':'veh';k='d|'+r.veh;head=`Drives the ${vn}`+(F.meet&&r.own!=null?` · ${String(r.mode).toLowerCase()} to crew meet`:'');if(F.meet){legArr=[o.from,meetName,r.mode,F.crewCall];min=r.own}}
        else if(r.way==='pickup'){dest='veh';k='p|'+r.veh+'|'+r.pickAt;head=`Picked up ${clk(r.pickAt)} · ${vn}`}
        else if(r.way==='set'){dest='set';k='s|'+r.mode+'|'+r.leave+'|'+o.call;head=`${r.mode} to set`;legArr=[o.from,F.setName,r.mode,o.call];min=r.own}
        else{dest='meet';k='m|'+r.mode+'|'+r.leave+'|'+(r.veh||'');head=`${r.mode} to crew meet`;legArr=[o.from,meetName,r.mode,F.crewCall];min=r.own}
        (B[k]=B[k]||{head,legArr,min,dest,leave:am?r.leave:null,ps:[],late:false}).ps.push(o);if(r.late)B[k].late=true}
      const list=Object.values(B);const lines=b=>{const out=[[]];let w=0;for(const o of b.ps){const n=o.name.split(' ')[0];const cw=n.length*6.1+10;if(w+cw>BW-24&&out.at(-1).length){out.push([]);w=0}out.at(-1).push(o);w+=cw}return out};
      const h=24+list.reduce((a,b)=>a+16+lines(b).length*14+4,0)+2;P.push(`<rect x="${BX}" y="${y}" width="${BW}" height="${h}" fill="#fff" stroke="#111" stroke-width="1.5"/>`);t(BX+10,y+16,g.k,12,900);let yy=y+34;
      for(const b of list){const edit=b.legArr&&canEdit();const mtx=b.legArr?(b.min!=null?b.min+' min':'? min'):'';
        P.push(`<text x="${BX+10}" y="${yy}" font-family="Lato" font-size="11" font-weight="900" fill="${b.late?'#b00012':'#111'}" ${am&&canEdit()?`style="cursor:grab" data-drag="${b.ps.map(o=>o.id).join(' ')}"`:''}>${b.ps.length>1?b.ps.length+' · ':''}${esc(b.head)}${mtx?` · <tspan ${edit?`style="cursor:pointer" text-decoration="underline" onclick="GroveTravel.legAsk(event,${q(b.legArr)})"`:''} ${b.min==null?'fill="#bd5103"':''}>${mtx}</tspan>`:''}${b.leave!=null?` · leaves ${clk(b.leave)}`:''}</text>`);
        b.y=yy-4;bundles.push(b);b.ps.forEach(o=>dots[o.id]=[RX,b.y]);
        const LL=lines(b),lastO=b.ps.at(-1);for(const ln of LL){yy+=14;let x=BX+10;for(const o of ln){const n=o.name.split(' ')[0];P.push(`<text x="${x}" y="${yy}" font-family="Lato" font-size="11" font-weight="700" fill="#111" style="cursor:pointer" ${am&&canEdit()?`data-drag="${o.id}"`:''} onclick="GroveTravel.pickP('${o.id}')">${esc(n)}${o===lastO?'':','}</text>`);x+=n.length*6.1+10}}
        yy+=20}
      y+=h+8}
    const H0=Math.max(y,40);const vs=p.veh;const laneH=118;const lanes=vs.map((v,i)=>60+i*laneH);
    const lanesBottom=vs.length?lanes[lanes.length-1]+40:120;const MX=372;
    const meetY=vs.length?(lanes[0]+lanes[lanes.length-1])/2-10:120;const setX=W-206;
    const ownSet=F.people.filter(o=>R.P[o.id].way==='set');const viaMeet=F.meet&&am?F.people.filter(o=>R.P[o.id].way==='meetown'):[];
    const toSet=bundles.filter(b=>b.dest==='set'),toMeet=am&&F.meet?bundles.filter(b=>b.dest==='meet'):[];
    const busY0=Math.max(lanesBottom+30,F.meet?meetY+(viaMeet.length?136:90):0);
    const Hh=Math.max(H0,busY0+50,260);
    const Q=[];
    // to the crew meet: one bracket
    if(toMeet.length){const tx=RX+34;const ys=toMeet.map(b=>b.y).concat([meetY+6]);toMeet.forEach(b=>Q.push(`<path d="M${RX} ${b.y} H ${tx}" stroke="#111" stroke-width="1.6" fill="none"/>`));
      Q.push(`<path d="M${tx} ${Math.min(...ys)} V ${Math.max(...ys)} M${tx} ${meetY+6} H ${MX}" stroke="#111" stroke-width="2.4" fill="none"/>`)}
    // own way to set: one bracket and one line across
    if(toSet.length){const tx=RX+16;const ys=toSet.map(b=>b.y).concat([busY0]);toSet.forEach(b=>Q.push(`<path d="M${RX} ${b.y} H ${tx}" stroke="#111" stroke-width="1.6" fill="none"/>`));const ex=setX+30;const n=toSet.reduce((a,b)=>a+b.ps.length,0);
      Q.push(`<path d="M${tx} ${Math.min(...ys)} V ${Math.max(...ys)} M${tx} ${busY0} H ${ex-12} Q ${ex} ${busY0} ${ex} ${busY0-12} V ${lanesBottom+10}" stroke="#111" stroke-width="2.4" fill="none"/>`);
      Q.push(`<text x="${(tx+ex)/2}" y="${busY0-7}" font-family="Lato" font-weight="900" font-size="11" fill="#111" text-anchor="middle">${n} own way ${am?'to set':'home'}</text>`)}
    // crew meet on to set without a vehicle: drawn and timed
    if(viaMeet.length){const o0=viaMeet[0],r0=R.P[o0.id];const mode2=(p.ppl[o0.id]||{}).mode2||'Subway';const arr=[meetName,F.setName,mode2,F.crewCall];const m2=legGet(...arr);const ly=meetY+66;const s=`${viaMeet.length} · ${mode2} · ${m2==null?'? min':m2+' min'}`;const w=s.length*6.4+18;const cx=(MX+150+setX)/2;
      Q.push(`<path d="M${MX+75} ${meetY+52} V ${ly-10} Q ${MX+75} ${ly} ${MX+85} ${ly} H ${setX+2} Q ${setX+14} ${ly} ${setX+14} ${ly-12} V ${lanesBottom+10}" stroke="#111" stroke-width="2.4" fill="none"/>`);
      Q.push(`<g ${canEdit()?`style="cursor:pointer" onclick="GroveTravel.legAsk(event,${q(arr)})"`:''}><rect x="${cx-w/2}" y="${ly-11}" width="${w}" height="22" rx="11" fill="${m2==null?'#fff':'#111'}" stroke="${m2==null?'#bd5103':'#111'}" stroke-width="2"/><text x="${cx}" y="${ly+4}" font-family="Lato" font-weight="900" font-size="11" fill="${m2==null?'#bd5103':'#fff'}" text-anchor="middle">${esc(s)}</text></g>`);
      if(r0.arrive!=null&&m2!=null)Q.push(`<text x="${cx}" y="${ly+26}" font-family="Lato" font-weight="700" font-size="10.5" fill="#111" text-anchor="middle">leaves ${clk(r0.arrive-m2)} · at set ${clk(r0.arrive)}</text>`)}
    // vehicle lines
    vs.forEach((v,i)=>{const V=R.V[v.id];const col=v.color||COLORS[i%COLORS.length];const ly=lanes[i]+34;const x0=F.meet?MX+150:(V.drv&&dots[V.drv.id]?dots[V.drv.id][0]:MX+150);const y0=F.meet?meetY+20+i*8:(V.drv&&dots[V.drv.id]?dots[V.drv.id][1]:ly);
      const st=am?V.stops:(V.hStops||[]);const tms=am?null:V.hTimes;const picks=st.filter(s=>s.kind==='pick'||s.kind==='drop');
      const xs=picks.map((s,j)=>560+(setX-640)*(j+1)/(picks.length+1));const ty=60+i*14;
      let d=`M${x0} ${y0} C ${x0+50} ${y0}, 500 ${ly}, 540 ${ly}`;d+=` H ${setX-40} C ${setX-10} ${ly}, ${setX-20} ${ty+20}, ${setX} ${ty+20}`;
      Q.push(`<path d="${d}" stroke="${col}" stroke-width="6" fill="none" stroke-linecap="round"/>`);
      picks.forEach((s,j)=>{const o=s.who[0];const tm=am?R.P[o.id].pickAt:(tms?tms[st.indexOf(s)]:null);Q.push(`<circle cx="${xs[j]}" cy="${ly}" r="8" fill="#fff" stroke="${col}" stroke-width="3.5"/>`);
        Q.push(`<text x="${xs[j]}" y="${ly+24}" font-family="Lato" font-weight="900" font-size="11" fill="#111" text-anchor="middle">${am?'Pickup':'Drop-off'} · ${esc(o.name.split(' ')[0])}</text><text x="${xs[j]}" y="${ly+38}" font-family="Lato" font-weight="700" font-size="10.5" fill="#111" text-anchor="middle">${esc(s.at)} · ${clk(tm)}</text>`)});
      // minutes per leg
      const segs=am?V.segs:[];if(am&&segs.length){const pts=[540].concat(xs).concat([setX-40]);segs.forEach((m,j)=>{const cx=(pts[j]+pts[j+1])/2;if(pts[j+1]-pts[j]<50)return;const s=m==null?'? min':m+' min';const w=s.length*6.3+14;
        Q.push(`<g ${canEdit()?`style="cursor:pointer" onclick="GroveTravel.legAsk(event,${q([V.stops[j].at,V.stops[j+1].at,'Car',F.crewCall])})"`:''}><rect x="${cx-w/2}" y="${ly-10}" width="${w}" height="20" rx="10" fill="${m==null?'#fff':col}" stroke="${col}" stroke-width="2"/><text x="${cx}" y="${ly+4}" font-family="Lato" font-weight="900" font-size="11" fill="${m==null?col:'#fff'}" text-anchor="middle">${s}</text></g>`)})}
      // badge
      const riders=V.aboard;const maxW=setX-560;const bw=Math.min(maxW,Math.max(250,riders.reduce((a,o)=>a+o.name.split(' ')[0].length*6.2+(V.drv===o?52:16)+5,16)));
      Q.push(`<g style="cursor:pointer" data-drop="veh:${v.id}" onclick="GroveTravel.pickV('${v.id}')"><rect x="540" y="${ly-62}" width="${bw}" height="48" fill="#fff" stroke="${col}" stroke-width="2"/><rect x="540" y="${ly-62}" width="${bw}" height="20" fill="${col}"/>
        <text x="548" y="${ly-48}" font-family="Lato" font-weight="900" font-size="11" fill="#fff">${esc((v.name||'Vehicle').toUpperCase())} · ${riders.length}/${v.seats||'?'} seats · ${am?'leaves '+clk(V.dep):'leaves set '+clk(V.hDep)}</text>`);
      let cx=548;let hid=0;riders.forEach(o=>{const lab=o.name.split(' ')[0]+(V.drv===o?' · drives':'');const w=lab.length*6.2+16;if(cx+w>540+bw-34){hid++;return}Q.push(`<rect x="${cx}" y="${ly-37}" width="${w}" height="18" rx="9" fill="#fff" stroke="${col}" stroke-width="2"/><text x="${cx+8}" y="${ly-24}" font-family="Lato" font-weight="700" font-size="10.5" fill="#111">${esc(lab)}</text>`);cx+=w+5});if(hid)Q.push(`<text x="${cx+2}" y="${ly-24}" font-family="Lato" font-weight="900" font-size="10.5" fill="#111">+${hid}</text>`);Q.push('</g>')});
    // crew meet
    if(F.meet){Q.push(`<rect data-drop="meet" x="${MX}" y="${meetY-40}" width="150" height="92" fill="#f3e7d2" stroke="#111" stroke-width="2"/>`);const tt=(yy,s,sz,w)=>Q.push(`<text x="${MX+10}" y="${yy}" font-family="Lato" font-weight="${w}" font-size="${sz}" fill="#111">${esc(s)}</text>`);
      tt(meetY-22,'Crew Meet',10.5,900);tt(meetY-7,(F.meet.name||'').slice(0,24),12,900);tt(meetY+8,(F.meet.address||'').slice(0,26),10.5,700);tt(meetY+26,'Crew call '+clk(F.crewCall),11.5,900);if(p.loadIn)tt(meetY+41,'Load-in '+p.loadIn+' min',10.5,700)}
    // set
    const arrOf=o=>am?R.P[o.id].arrive:R.P[o.id].hLeave;const AG={};ownSet.concat(viaMeet).forEach(o=>{const k=String(arrOf(o));(AG[k]=AG[k]||[]).push(o)});const AR=Object.values(AG).sort((a,b)=>(arrOf(a[0])??1e9)-(arrOf(b[0])??1e9));
    const setH=Math.max(110,94+(vs.length+AR.length)*14);Q.push(`<rect data-drop="set" x="${setX}" y="40" width="196" height="${setH}" fill="#fff" stroke="#111" stroke-width="2"/><rect x="${setX}" y="40" width="196" height="4" fill="#111"/>`);
    const L0=LOCS[F.setName]||{};const ts=(yy,s,sz,w,anc,xx)=>Q.push(`<text x="${xx||setX+9}" y="${yy}" font-family="Lato" font-weight="${w}" font-size="${sz}" fill="#111" text-anchor="${anc||'start'}">${esc(s)}</text>`);
    ts(60,'SET',10.5,900);ts(75,(F.setName||'No location yet').slice(0,28),12.5,900);ts(90,(L0.address||'').slice(0,32),10.5,700);ts(108,(am?'On-set call ':'Est. wrap ')+clk(am?F.onset:F.wrap),11.5,900);
    let yy=124;vs.forEach(v=>{const V=R.V[v.id];ts(yy,v.name||'Vehicle',11,700);ts(yy,clk(am?V.arr:V.hDep),11,900,'end',setX+187);yy+=14});AR.forEach(g=>{const nm=g.length<=2?g.map(o=>o.name.split(' ')[0]).join(', '):g.length+' own way';ts(yy,nm,11,700);ts(yy,clk(arrOf(g[0])),11,900,'end',setX+187);yy+=14});
    for(const m of F.moves)Q.push(`<text x="${setX}" y="${40+setH+18}" font-family="Lato" font-weight="900" font-size="11" fill="#111">Company move ${clk(m.at)} → ${esc(m.b)}</text>`);
    const head=[[14,'COMING FROM'],[MX,F.meet?'CREW MEET':''],[540,vs.length?'VEHICLES':''],[setX,'SET']].map(([x,s])=>`<text x="${x}" y="22" font-family="Lato" font-weight="900" font-size="10.5" fill="#111" letter-spacing="1.2">${s}</text>`).join('');
    const HH=Math.max(Hh,40+setH+30);
    return `<svg viewBox="0 0 ${W} ${HH}" width="100%" role="img" aria-label="Travel routes for Day ${F.d}"><rect width="${W}" height="${HH}" fill="#fbf9f5"/>${head}${Q.join('')}${P.join('')}${[...new Set(Object.values(dots).map(d=>d.join(',')))].map(d=>d.split(',')).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#111" stroke-width="2"/>`).join('')}</svg>`}

  // ---------- everyone's plan (when)
  function timeline(F,R,p){const am=view==='am';const ts=[];
    for(const o of F.people){const r=R.P[o.id];[r.leave,r.arrive,r.atMeet,o.call,r.home,r.hLeave,am?null:o.rel].forEach(x=>{if(x!=null&&isFinite(x))ts.push(x)})}
    if(!ts.length)return '';
    let T0,T1;if(am){T0=Math.floor((Math.min(...F.people.map(o=>R.P[o.id].leave).filter(x=>x!=null),F.crewCall)-15)/30)*30;T1=Math.ceil((Math.max(...F.people.map(o=>Math.max(o.call,R.P[o.id].arrive||0)),F.onset)+15)/30)*30}
    else{T0=Math.floor((Math.min(...F.people.map(o=>o.rel))-15)/30)*30;T1=Math.ceil((Math.max(...F.people.map(o=>R.P[o.id].home||o.rel))+15)/30)*30}
    const pc=t=>((t-T0)/(T1-T0)*100).toFixed(3);const COLS='grid-template-columns:210px 150px minmax(0,1fr) 78px 92px 118px 64px';
    const ticks=[];for(let t=T0+30;t<T1;t+=30)ticks.push(t);
    const groups=[];p.veh.forEach((v,i)=>{const V=R.V[v.id];groups.push({k:v.id,lab:(v.name||'Vehicle').toUpperCase(),col:v.color||COLORS[i%COLORS.length],sub:`${V.drv?V.drv.name.split(' ')[0]+' drives':'No driver yet'} · ${am?'leaves '+clk(V.dep):'leaves set '+clk(V.hDep)}`,ps:am?V.aboard:(V.home||[])})});
    const inV=new Set();groups.forEach(g=>g.ps.forEach(o=>inV.add(o.id)));const own=F.people.filter(o=>!inV.has(o.id));if(own.length)groups.push({k:'own',lab:'OWN WAY',col:'#111',sub:'',ps:own});
    let h=`<div class="tv-tl"><div class="tv-tr tv-th" style="${COLS}"><span>PERSON</span><span>STARTS FROM</span><div class="tv-tk">${ticks.map(t=>`<span style="left:${pc(t)}%">${clock(t).replace(/ [AP]M/,'')}</span>`).join('')}</div><span>${am?'LEAVES':'LEAVES SET'}</span><span>${am?'REACHES CALL':'HOME'}</span><span>${am?'CALL':'RELEASE'}</span><span>${am?'SPARE':''}</span></div>`;
    const grid=ticks.map(t=>`<i class="g" style="left:${pc(t)}%"></i>`).join('')+(am?`${F.meet?`<i class="cc" style="left:${pc(F.crewCall)}%"></i>`:''}<i class="oc" style="left:${pc(F.onset)}%"></i>`:`<i class="oc" style="left:${pc(F.wrap)}%"></i>`);
    for(const g of groups){h+=`<div class="tv-tr tv-gh" style="${COLS}"><span><i style="background:${g.col}"></i>${esc(g.lab)}</span><span style="grid-column:span 2">${esc(g.sub)}</span></div>`;
      for(const o of g.ps){const r=R.P[o.id];const V=r.veh&&R.V[r.veh];const col=V?(V.v.color||COLORS[p.veh.indexOf(V.v)%COLORS.length]):'#111';let bars=grid;
        const seg=(a,b,cls,lab,bg)=>{if(a==null||b==null||b<=a)return;bars+=`<i class="${cls}" style="left:${pc(a)}%;width:${(pc(b)-pc(a)).toFixed(3)}%${bg?';background:'+bg:''}">${lab||''}</i>`};
        if(am){if(r.way==='pickup')seg(r.pickAt,r.arrive,'rd',V.v.name,col);
          else if(r.way==='set')seg(r.leave,r.arrive,'ow');
          else if(r.way==='meetown'){seg(r.leave,r.atMeet,'ow');seg(r.atMeet,r.arrive,'ow')}
          else{seg(r.leave,r.atMeet,'ow');seg(r.atMeet,V&&V.dep,'wt');seg(V&&V.dep,V&&V.arr,'rd',V.v.name,col)}
          bars+=`<i class="cl" style="left:calc(${pc(o.rep==='meet'&&F.meet?o.call:o.setBy)}% - 5px)"></i>`}
        else{if(r.veh&&V&&V.home&&V.home.includes(o)){seg(o.rel,V.hDep,'wt');const i=V.hStops.findIndex(s=>s.who&&s.who[0]===o);const end=i>=0?V.hTimes[i]:(r.homeVia?V.hTimes[V.hStops.findIndex(s=>s.kind==='meet')]:V.hTimes[V.hTimes.length-1]);seg(V.hDep,end,'rd',V.v.name,col);if(r.homeVia)seg(end,r.home,'ow')}
          else seg(r.hLeave,r.home,'ow')}
        const callTxt=am?`<b>${clk(o.rep==='meet'&&F.meet?o.call:o.setBy)}</b> · ${o.rep==='meet'&&F.meet?'crew meet':'set'}`:`<b>${clk(o.rel)}</b>`;
        h+=`<div class="tv-tr ${psel===o.id?'on':''}" style="${COLS}" onclick="GroveTravel.pickP('${o.id}')"><span class="nm"><b>${esc(o.name)}</b> · ${esc(o.label||'')}${o.minor?' <em>minor</em>':''}</span><span class="sm">${esc(o.from||'—')}${r.way==='pickup'?' · pickup':r.way==='drive'?' · drives':' · '+esc(String(r.mode||'').toLowerCase())}</span><div class="tv-bar">${bars}</div>
          <span><b>${clk(am?(r.way==='pickup'?r.pickAt:r.leave):r.hLeave)}</b></span><span ${r.late?'class="late"':''}><b>${clk(am?r.reach:r.home)}</b></span><span>${callTxt}</span><span>${am?(r.late?'<b class="late">Late</b>':r.spare!=null&&Math.round(r.spare)>0?`${Math.round(r.spare)} min`:''):''}</span></div>`}}
    return h+`</div>`}

  // ---------- page
  const css=`
  .tv-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}.tv-top h1{font:600 30px "EB Garamond",serif;margin:0}
  .tv-days{display:inline-flex}.tv-days button{font:700 12.5px Lato,sans-serif;padding:5px 10px;border:1.5px solid #111;margin-left:-1.5px;background:#fff;color:#111;cursor:pointer}.tv-days button.on{background:#111;color:#fff}
  .tv-ok{display:inline-flex;align-items:center;gap:7px;font-weight:900;font-size:13px}.tv-ok i{display:inline-flex;width:16px;height:16px;align-items:center;justify-content:center;font-style:normal;font-size:11px;background:#bd5103;color:#fff}.tv-ok.bad i{background:#b00012}.tv-ok.bad{color:#b00012}
  .tv-top .sp{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}.tv-tabs button{padding:5px 16px;font-size:12.5px}
  .tv-b{font:700 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;background:#fff;color:#111;border:1.5px solid #111}.tv-b.o{background:#bd5103;color:#fff;border-color:#bd5103;font-weight:900}.tv-b:disabled{opacity:.5;cursor:default}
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
  function addCss(){if(document.getElementById('tvCss'))return;const s=document.createElement('style');s.id='tvCss';s.textContent=css;document.head.appendChild(s)}

  function pageHTML(){const ks=days();if(!ks.length)return `<div class="gp-empty">No shoot days yet. Build the Schedule first.</div>`;if(!ks.includes(day))day=ks[0];
    const TM=window.GroveTMap;const tabs=TM?`<span class="tv-seg tv-tabs"><button class="${TM.tab()==='map'?'':'on'}" onclick="GroveTMap.setTab('plan')">Plan</button><button class="${TM.tab()==='map'?'on':''}" onclick="GroveTMap.setTab('map')">Map</button></span>`:'';
    if(TM&&TM.tab()==='map')return `<div class="tv-top"><h1>Travel · ${esc(DAYS[day].date||'Day '+day)}</h1><span class="tv-days">${ks.map(k=>`<button class="${k===day?'on':''}" onclick="GroveTravel.day(${k})">Day ${k}</button>`).join('')}</span>${tabs}<div class="sp">${GrovePrint.bwToggle()}</div></div>`+TM.pageHTML(day);
    const F=facts(day);const p=F.plan;const R=compute(F);const ed=canEdit();const am=view==='am';const dis=ed?'':'disabled';
    const nbad=R.late.length+R.broken.length;const st=!F.people.length?'':R.missing.length?`<span class="tv-ok bad"><i>!</i>${plural(R.missing.length,'travel time')} to fill in</span>`:nbad?`<span class="tv-ok bad"><i>!</i>${R.late.length?plural(R.late.length,'person')+' late':''}${R.late.length&&R.broken.length?' · ':''}${R.broken.length?plural(R.broken.length,'rule')+' not met':''}</span>`:`<span class="tv-ok"><i>✓</i>All ${F.people.length} reach their call on time</span>`;
    let h=`<div class="tv-top"><h1>Travel · ${esc(DAYS[day].date||'Day '+day)}</h1><span class="tv-days">${ks.map(k=>`<button class="${k===day?'on':''}" onclick="GroveTravel.day(${k})">Day ${k}</button>`).join('')}</span>${tabs}${st}
      <div class="sp">${ed?`<button class="tv-b" onclick="GroveTravel.rules()">Constraints &amp; goal${cfg().rules.filter(r=>r.on!==false).length?' · '+cfg().rules.filter(r=>r.on!==false).length:''}</button><button class="tv-b" onclick="GroveTravel.copy()">Copy from another day…</button>${resetAsk?`<span class="tv-seg"><button onclick="GroveTravel.reset(1)">Clear Day ${day}’s plan</button><button onclick="GroveTravel.reset(0)">Keep it</button></span>`:`<button class="tv-b" onclick="GroveTravel.reset()">Start over</button>`}`:''}${GrovePrint.bwToggle()}<button class="tv-b" onclick="GroveTravel.printMove()">Print movement plan</button><button class="tv-b" onclick="GroveTravel.print()">Print driver sheets</button>${ed?`<button class="tv-b o" onclick="GroveTravel.suggest()">Suggest plan</button>`:''}</div></div>`;
    const ops=F.ops;const meetOpts=ops.slice().sort((a,b)=>(a.type==='Crew Meet'?0:1)-(b.type==='Crew Meet'?0:1));
    h+=`<div class="tv-bar0"><label class="tv-f"><span>CREW MEET</span><select ${dis} onchange="GroveTravel.setDay('meet',this.value)"><option value="">None · everyone reports to set</option>${meetOpts.map(o=>`<option value="${o.id}" ${p.meet===o.id?'selected':''}>${esc(o.name||'Unnamed')}${o.type!=='Crew Meet'?' ('+esc(o.type)+')':''}</option>`).join('')}${(()=>{const hs=GP().homeOpts?GP().homeOpts():[];return hs.length?`<optgroup label="Someone’s home">${hs.map(o=>`<option value="${esc(o.id)}" ${p.meet===o.id?'selected':''}>${esc(o.label)}</option>`).join('')}</optgroup>`:''})()}</select></label>
      ${F.meet?`<label class="tv-f"><span>CREW CALL</span><input class="t" ${dis} value="${clk(F.crewCall)}" onchange="GroveTravel.setDay('crewCall',this.value)"></label><label class="tv-f"><span>LOAD-IN (MIN)</span><input class="n" ${dis} type="number" min="0" value="${p.loadIn??''}" placeholder="—" onchange="GroveTravel.setDay('loadIn',this.value)"></label>`:''}
      <div class="tv-f"><span>${SEQ.days&&SEQ.days[day]&&SEQ.days[day].rows.length?'ON-SET CALL (SEQUENCER)':'ON-SET CALL (SCHEDULE)'}</span><b>${clk(F.onset)}</b></div>
      <div class="tv-f"><span>SET</span><b>${esc(F.setName||'No location yet')}${F.sets.length>1?' + '+(F.sets.length-1):''}</b></div>
      <div class="tv-f"><span>WRAP</span><b>${clk(F.wrap)}</b></div><label class="tv-f"><span>CREW LOAD-OUT (MIN)</span><input class="n" ${dis} type="number" min="0" value="${p.loadOut??(F.CM?F.CM.loadOut:'')}" onchange="GroveTravel.setDay('loadOut',this.value)"></label>
      <div class="tv-f" style="margin-left:auto"><span>SHOWING</span><span class="tv-seg"><button class="${am?'on':''}" onclick="GroveTravel.view('am')">Getting in</button><button class="${am?'':'on'}" onclick="GroveTravel.view('pm')">Going home</button></span></div></div>`;
    if(!F.people.length)return h+`<div class="gp-empty">No one is working Day ${day} yet. Add crew in People; cast come from the Schedule.</div>`;
    if(!F.setName)h+=`<div class="tv-card warn">No location on Day ${day}’s scenes yet. Give its scenes a location on the Schedule to plan travel to set.</div>`;
    // side column
    let side='';
    {const Ls=R.legs.slice().sort((a,b)=>(a.m==null?0:1)-(b.m==null?0:1));const q=x=>JSON.stringify(x).replace(/"/g,'&quot;');
      if(Ls.length)side+=`<details class="tv-card${R.missing.length?' warn':''}" ${R.missing.length||legsOpen?'open':''} ontoggle="GroveTravel.legsOpen(this.open)"><summary><h3 style="display:inline">TRAVEL TIMES${R.missing.length?` · ${R.missing.length} TO FILL IN`:''}</h3></summary><div class="tv-miss" style="margin-top:8px">${Ls.map(m=>`<span><b>${esc(m.a||'?')}</b> → <b>${esc(m.b||'?')}</b><br>${esc(m.mode)} · ${esc(per(m.t))}${m.n>1?' · '+m.n+' people':m.who?' · '+esc(m.who):''}</span><input ${dis} type="number" min="0" step="5" placeholder="min" aria-label="Minutes" data-fk="${esc(m.k)}" value="${m.m??''}" onchange="GroveTravel.leg(${q([m.a,m.b,m.mode,m.t])},this.value)">`).join('')}</div></details>`}
    if(R.broken.length)side+=`<div class="tv-card bad"><h3>NOT MET</h3>${R.broken.map(b=>`<div style="font-size:12.5px;padding:3px 0">${esc(b.msg)}</div>`).join('')}</div>`;
    side+=`<div class="tv-card"><h3 style="display:flex">VEHICLES · DAY ${day}${ed?`<a style="margin-left:auto;letter-spacing:0;font-size:12px" onclick="GroveTravel.addV()">+ Vehicle</a>`:''}</h3>${p.veh.map((v,i)=>{const V=R.V[v.id];const col=v.color||COLORS[i%COLORS.length];
        const why=am?(V.dep==null?'Fill in its travel times':V.lim==='loadin'?`Leaves ${clk(V.dep)} · after load-in`:v.leave!=null?`Leaves ${clk(V.dep)} (set by you)`:V.binder?`Leaves ${clk(V.dep)} · set by ${V.binder.name.split(' ')[0]}’s ${clk(V.binder.setBy)} call`:`Leaves ${clk(V.dep)}`):`Leaves set ${clk(V.hDep)}`;
        const sp=am&&V.spare!=null&&(V.lim||v.leave!=null||V.spare<0)?(V.spare<0?`<span class="late">${-Math.round(V.spare)} min late</span>`:`${Math.round(V.spare)} min spare`):'';
        const it=cargo(F).filter(x=>(p.cargo[x.k]||{}).veh===v.id);const crit=it.filter(x=>{const c=p.cargo[x.k]||{};return c.crit!=null?c.crit:critDefault(x)});
        const sugg=crit.length?F.people.filter(o=>crit.some(x=>affinity(x,o))&&R.P[o.id].veh!==v.id):[];
        return `<div class="tv-vrow" onclick="GroveTravel.pickV('${v.id}')"><i style="background:${col}"></i><span><b>${esc(v.name||'Vehicle')}</b> · ${esc(v.kind||'')}${V.drv?' · '+esc(V.drv.name.split(' ')[0]):''}</span><b>${V.aboard.length} / ${v.seats||'?'}</b><span class="w">${why}${sp?' · '+sp:''}</span>${am&&V.day!=null?`<span class="s">Driver’s day ${dur(V.day)}, home to home</span>`:''}${it.length?`<span class="s">Carrying ${it.length} item${it.length===1?'':'s'}${crit.length?' incl. '+crit.map(x=>esc(x.name)).join(', '):''}</span>`:''}${sugg.length?`<span class="s tv-sug">${esc(crit[0].name)} rides here: ${sugg.map(o=>esc(o.name.split(' ')[0])).join(' and ')} usually ride${sugg.length===1?'s':''} with it.</span>`:''}</div>`}).join('')||`<div style="font-size:12.5px">No vehicles yet.${ed?' <a onclick="GroveTravel.addV()">+ Vehicle</a>':''}</div>`}</div>`;

    const rentals=rentalDays();if(rentals.length)side+=`<div class="tv-card"><h3>RENTALS · ALL DAYS</h3>${rentals.map(r=>`<div style="font-size:12.5px;display:flex;justify-content:space-between;padding:2px 0"><span>${esc(r.name)}</span><b>${plural(r.n,'day')}</b></div>`).join('')}<button class="tv-b" style="margin-top:8px" onclick="GroveTravel.sendBB()">Send to Budget &amp; Books</button></div>`;
    h+=`<div class="tv-map">${mapSVG(F,R,p)}</div><div class="tv-cards">${side}</div>`;
    h+=`<div class="tv-h2"><h2>Everyone’s plan · ${am?'getting in':'going home'}</h2><span class="tv-key"><i style="width:18px;height:5px;background:#111;display:inline-block"></i>own way</span>${am?`<span class="tv-key"><i style="width:18px;height:9px;background:#f3e7d2;border:1px solid #c4b393;display:inline-block;box-sizing:border-box"></i>at crew meet</span><span class="tv-key"><i style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:7px solid #111;display:inline-block"></i>their call</span>${F.meet?`<span class="tv-key"><i style="width:0;height:12px;border-left:2px dashed #111;display:inline-block"></i>crew call ${clk(F.crewCall)}</span>`:''}<span class="tv-key"><i style="width:0;height:12px;border-left:2px solid #bd5103;display:inline-block"></i>on-set call ${clk(F.onset)}</span>`:`<span class="tv-key"><i style="width:18px;height:9px;background:#f3e7d2;border:1px solid #c4b393;display:inline-block;box-sizing:border-box"></i>waiting for the car</span><span class="tv-key"><i style="width:0;height:12px;border-left:2px solid #bd5103;display:inline-block"></i>est. wrap ${clk(F.wrap)}</span>`}</div>`+timeline(F,R,p)+cargoCard(F,p,ed);
    return h}

  function cargoCard(F,p,ed){const items=cargo(F);if(!items.length)return '';const dis=ed?'':'disabled';const vs=p.veh;const by={};items.forEach(it=>(by[it.grp||'Other']=by[it.grp||'Other']||[]).push(it));
    const opt=(it,c)=>`<select ${dis} aria-label="Where ${esc(it.name)} goes" onchange="GroveTravel.cargo('${esc(it.k)}','veh',this.value)"><option value="">Not set</option>${vs.map(v=>`<option value="${v.id}" ${c.veh===v.id?'selected':''}>${esc(v.name||'Vehicle')}</option>`).join('')}<option value="set" ${c.veh==='set'?'selected':''}>Already at location</option>${F.people.map(o=>`<option value="p:${o.id}" ${c.veh==='p:'+o.id?'selected':''}>With ${esc(o.name)}</option>`).join('')}</select>`;
    const nset=items.filter(it=>(p.cargo[it.k]||{}).veh).length;
    return `<div class="tv-h2"><h2>What’s going where</h2><span class="tv-key">${nset} of ${items.length} placed · ★ critical</span></div><div class="tv-card"><div class="tv-cg">${Object.keys(by).map(g=>`<div class="gh">${esc(g.toUpperCase())}</div>`+by[g].map(it=>{const c=p.cargo[it.k]||{};const cr=c.crit!=null?c.crit:critDefault(it);
      return `<div class="row"><button class="st ${cr?'on':''}" ${dis} title="${cr?'Critical':'Mark as critical'}" aria-label="${cr?'Critical':'Mark as critical'}" onclick="GroveTravel.cargo('${esc(it.k)}','crit',${!cr})">${cr?'★':'☆'}</button><span><b>${esc(it.name)}</b>${it.sub?' '+esc(it.sub):''}</span>${opt(it,c)}</div>`}).join('')).join('')}</div></div>`}
  function rentalDays(){const m={};for(const d of days()){const p=plan(d);for(const v of p.veh)if(v.kind==='Rental'){const k=v.name||'Rental';m[k]=(m[k]||0)+1}}return Object.entries(m).map(([name,n])=>({name,n}))}

  // ---------- panels
  function personPanel(F,R,id){const o=F.people.find(x=>x.id===id);if(!o)return '';const p=F.plan;const pl=p.ppl[id]||{};const r=R.P[id];const ed=canEdit();const dis=ed?'':'disabled';const am=view==='am';
    const f=(l,i)=>`<div class="gp-f" style="margin-bottom:8px"><label>${l}</label>${i}</div>`;
    const isDrv=r.way==='drive';const wayK=isDrv?'drive':r.way==='meetown'?'meet':r.way;
    let h=`<div class="gp-ph"><h2>${esc(o.name)}</h2><button class="x" aria-label="Close" onclick="GroveTravel.pickP(null)">✕</button></div>
      <div class="gp-sec" style="font-size:12.5px;line-height:1.6"><b>${esc(o.label||'')}</b>${o.minor?' · <span class="gp-minor">Minor</span>':''}<br>Call <b>${clk(o.rep==='meet'&&F.meet?o.call:o.setBy)}</b> at ${o.rep==='meet'&&F.meet?'the crew meet':'set'}${am&&r.late?' · <b class="late">late</b>':am&&r.spare>0?` · ${Math.round(r.spare)} min spare`:''}</div>
      <div class="gp-sec"><h3>Day ${F.d}</h3>${f('Starts from',`<input ${dis} value="${esc(pl.from||'')}" placeholder="${esc(GP().startLabel(o.p)||'Set it in People')}" onchange="GroveTravel.setP('${id}','from',this.value)">`)}
      ${f('Reports to',`<span class="tv-seg">${F.meet?`<button ${dis} class="${o.rep==='meet'?'on':''}" onclick="GroveTravel.setP('${id}','rep','meet')">Crew meet</button>`:''}<button ${dis} class="${o.rep==='set'||!F.meet?'on':''}" onclick="GroveTravel.setP('${id}','rep','set')">Set</button></span>`)}
      ${f('Their call',`<input ${dis} style="width:110px" value="${pl.call!=null?clk(pl.call):''}" placeholder="${clk(o.rep==='meet'&&F.meet?F.crewCall:o.setBy)}" onchange="GroveTravel.setP('${id}','call',this.value)">`)}
      <label style="display:flex;gap:6px;align-items:center;font-size:12px;font-weight:700"><input type="checkbox" style="width:auto" ${dis} ${pl.off?'checked':''} onchange="GroveTravel.setP('${id}','off',this.checked)">Not traveling with the production this day</label></div>
      <div class="gp-sec"><h3>Getting in</h3>${isDrv?`<div style="font-size:12.5px;margin-bottom:8px">Drives the <b>${esc(R.V[r.veh].v.name)}</b>${F.meet?' from the crew meet':''}.</div>`:
        f('How',`<span class="tv-seg" style="flex-wrap:wrap">${F.meet?`<button ${dis} class="${wayK==='meet'?'on':''}" onclick="GroveTravel.setP('${id}','way','meet')">Crew meet, then a vehicle</button>`:''}<button ${dis} class="${wayK==='pickup'?'on':''}" onclick="GroveTravel.setP('${id}','way','pickup')">Picked up</button><button ${dis} class="${wayK==='set'?'on':''}" onclick="GroveTravel.setP('${id}','way','set')">Own way to set</button></span>`)}
      ${(wayK==='meet'||wayK==='pickup')&&!isDrv?f('Vehicle',`<select ${dis} onchange="GroveTravel.setP('${id}','veh',this.value)"><option value="">${wayK==='meet'?'Own way from the crew meet':'Choose'}</option>${p.veh.map(v=>`<option value="${v.id}" ${pl.veh===v.id?'selected':''}>${esc(v.name||'Vehicle')} · ${R.V[v.id].aboard.length}/${v.seats||'?'}</option>`).join('')}</select>`):''}
      ${wayK==='pickup'?f('Pickup spot',`<input ${dis} value="${esc(pl.pick||'')}" placeholder="${esc(o.from||'Their start point')}" onchange="GroveTravel.setP('${id}','pick',this.value)">`):''}
      ${wayK!=='pickup'?f(wayK==='set'?'Travels by':(isDrv?'Gets to the crew meet by':'Gets to the crew meet by'),`<select ${dis} onchange="GroveTravel.setP('${id}','mode',this.value)">${MODES.map(m=>`<option ${r.mode===m?'selected':''}>${m}</option>`).join('')}</select>`)+(r.own!=null||wayK!=='pickup'?f('Minutes',`<input ${dis} type="number" min="0" step="5" data-fk="pm:${id}" style="width:90px" value="${r.own??''}" placeholder="?" onchange="GroveTravel.leg(${JSON.stringify([o.from,wayK==='set'?F.setName:(F.meet?F.meet.name:''),r.mode,wayK==='set'?o.call:F.crewCall]).replace(/"/g,'&quot;')},this.value)"> <span class="gp-sm" style="display:inline">remembered for this trip</span>`):''):''}
      ${ed?`<label style="display:flex;gap:6px;align-items:center;font-size:12px;font-weight:700"><input type="checkbox" style="width:auto" ${pl.lk?'checked':''} onchange="GroveTravel.setP('${id}','lk',this.checked)">Keep this when suggesting a plan</label>`:''}</div>`;
    if(wayK==='pickup'&&am&&r.veh){const alt=JSON.parse(JSON.stringify(p));alt.ppl[id]=Object.assign({},alt.ppl[id],{way:F.meet?'meet':'set'});const R2=compute(F,alt);const r2=R2.P[id];const V1=R.V[r.veh],V2=R2.V[r.veh];
      h+=`<div class="gp-sec"><h3>Compare</h3><table class="tv-cmp"><tr><th></th><th>Picked up</th><th>${F.meet?'Meets at the car':'Own way to set'}</th></tr><tr><td>Leaves</td><td class="b">${clk(r.leave)}</td><td class="b">${clk(r2.leave)}</td></tr><tr><td>${esc(V1.v.name)} at set</td><td class="b">${clk(V1.arr)}</td><td class="b">${clk(V2.arr)}</td></tr><tr><td>Everyone on time</td><td>${R.late.length?'No':'Yes'}</td><td>${R2.late.length?'No':'Yes'}</td></tr></table>${ed?`<button class="tv-b" onclick="GroveTravel.setP('${id}','way','${F.meet?'meet':'set'}')">Use ${F.meet?'meets at the car':'own way'}</button>`:''}</div>`}
    // going home
    const hp=pl.home||{};h+=`<div class="gp-sec"><h3>Going home · released ${clk(o.rel)}</h3>${r.veh&&!isDrv?f('How',`<span class="tv-seg"><button ${dis} class="${hp.way!=='own'?'on':''}" onclick="GroveTravel.setHome('${id}','way','same')">Same vehicle</button><button ${dis} class="${hp.way==='own'?'on':''}" onclick="GroveTravel.setHome('${id}','way','own')">Own way</button></span>`):''}
      ${(!r.veh||hp.way==='own')&&!isDrv?f('Travels by',`<select ${dis} onchange="GroveTravel.setHome('${id}','mode',this.value)">${MODES.map(m=>`<option ${(hp.mode||r.mode)===m?'selected':''}>${m}</option>`).join('')}</select>`):''}
      <div style="font-size:12.5px">Home about <b>${clk(r.home)}</b></div></div>`;
    const carry=cargo(F).filter(it=>(p.cargo[it.k]||{}).veh==='p:'+id);if(carry.length)h+=`<div class="gp-sec"><h3>Carrying</h3><div style="font-size:12.5px">${carry.map(x=>esc(x.name)).join(' · ')}</div></div>`;
    return h}
  function vehPanel(F,R,vid){const p=F.plan;const v=p.veh.find(x=>x.id===vid);if(!v)return '';const V=R.V[vid];const ed=canEdit();const dis=ed?'':'disabled';const f=(l,i)=>`<div class="gp-f" style="margin-bottom:8px"><label>${l}</label>${i}</div>`;
    const el=eligible(F,cfg().rules.filter(r=>r.on!==false));const parks=F.ops.filter(o=>o.type==='Crew Parking');const am=view==='am';
    let h=`<div class="gp-ph"><h2>${esc(v.name||'Vehicle')}</h2><button class="x" aria-label="Close" onclick="GroveTravel.pickV(null)">✕</button></div>
    <div class="gp-sec"><div class="gp-g">${f('Name',`<input ${dis} value="${esc(v.name||'')}" placeholder="e.g. Minivan" onchange="GroveTravel.setV('${vid}','name',this.value)">`)}${f('Kind',`<select ${dis} onchange="GroveTravel.setV('${vid}','kind',this.value)">${VKIND.map(k=>`<option ${v.kind===k?'selected':''}>${k}</option>`).join('')}</select>`)}
      ${f('Seats (incl. driver)',`<input ${dis} type="number" min="1" value="${esc(v.seats||'')}" onchange="GroveTravel.setV('${vid}','seats',this.value)">`)}${f('Color',`<select ${dis} onchange="GroveTravel.setV('${vid}','color',this.value)">${COLORS.map((c,i)=>`<option value="${c}" ${v.color===c?'selected':''} style="background:${c};color:#fff">${['Blue','Orange','Green','Plum','Ochre','Teal'][i]}</option>`).join('')}</select>`)}</div>
      ${f('Driver',`<select ${dis} onchange="GroveTravel.setV('${vid}','driver',this.value)"><option value="">Choose</option>${el.map(o=>`<option value="${o.id}" ${v.driver===o.id?'selected':''}>${esc(o.name)}${o.label?' · '+esc(o.label):''}${o.drives==='nc'?' (not comfortable driving)':''}</option>`).join('')}</select>${!el.length?'<div class="gp-sm">Mark who has a license in People to choose a driver.</div>':''}`)}
      ${f('Parks at',`<select ${dis} onchange="GroveTravel.setV('${vid}','park',this.value)"><option value="">Not set</option>${parks.map(o=>`<option value="${o.id}" ${v.park===o.id?'selected':''}>${esc(o.name||'Crew parking')}</option>`).join('')}</select>${!parks.length?'<div class="gp-sm">Add Crew Parking in Locations · Set Operations.</div>':''}`)}
      ${f('Leaves the '+(F.meet?'crew meet':'start'),`<input ${dis} style="width:110px" value="${v.leave!=null?clk(v.leave):''}" placeholder="${clk(V.dep)}" onchange="GroveTravel.setV('${vid}','leave',this.value)"><div class="gp-sm">${v.leave!=null?'Set by you. Clear it to work back from calls.':'Worked back from the calls of everyone aboard.'}</div>`)}
      ${F.meet?f('Going home',`<span class="tv-seg"><button ${dis} class="${(v.ret||'meet')==='meet'?'on':''}" onclick="GroveTravel.setV('${vid}','ret','meet')">Crew meet first</button><button ${dis} class="${v.ret==='drop'?'on':''}" onclick="GroveTravel.setV('${vid}','ret','drop')">Drop-offs first</button></span>`):''}</div>`;
    const st=am?V.stops:(V.hStops||[]),tm=am?(V.dep!=null?[V.dep].concat(V.segs.reduce((a,m)=>{a.push((a.length?a[a.length-1]:V.dep)+(m||0));return a},[])):[]):(V.hTimes||[]);
    h+=`<div class="gp-sec"><h3>Route · ${am?'getting in':'going home'}</h3>${st.map((s,i)=>`${i&&am?`<div style="display:flex;align-items:center;gap:6px;margin:2px 0 2px 10px;font-size:12px">↓ <input ${dis} type="number" min="0" step="5" data-fk="vs:${vid}:${i}" style="width:62px;font:inherit;font-size:12px;border:1.5px solid #c9c0b0;padding:2px 5px" value="${V.segs[i-1]??''}" placeholder="?" onchange="GroveTravel.leg(${JSON.stringify([st[i-1].at,s.at,'Car',F.crewCall]).replace(/"/g,'&quot;')},this.value)"> min</div>`:''}<div style="font-size:12.5px;display:flex;gap:8px"><b style="width:66px">${clk(tm[i])}</b><span><b>${esc(s.kind==='meet'?'Crew meet':s.kind==='set'?'Set':s.kind==='pick'?'Pick up '+s.who[0].name.split(' ')[0]:s.kind==='drop'?'Drop off '+s.who[0].name.split(' ')[0]:'Start')}</b> · ${esc(s.at||'')}</span></div>`).join('')}</div>`;
    const it=cargo(F).filter(x=>(p.cargo[x.k]||{}).veh===vid);h+=`<div class="gp-sec"><h3>Carrying</h3><div style="font-size:12.5px">${it.map(x=>esc(x.name)).join(' · ')||'Nothing placed yet. Use What’s going where.'}</div></div>`;
    if(ed)h+=`<div class="gp-sec"><button class="tv-b" onclick="GroveTravel.delV('${vid}',this)">Remove vehicle from Day ${F.d}</button></div>`;
    return h}

  // ---------- actions
  function mut(fn,rr=true){if(!canEdit())return;const p=plan(day);fn(p);save(day,p);if(rr)render()}
  function setP(id,k,v){mut(p=>{const o=p.ppl[id]=Object.assign({},p.ppl[id]||{});
    if(k==='call'){const t=parseT(v);if(t===undefined){toast('Type a time like 6:45 AM');return}o.call=t}else if(k==='from'){o.from=String(v||'').trim()||undefined}else o[k]=v;
    if(['way','veh','pick','mode','rep','call','from'].includes(k))o.lk=true;if(k==='call'||k==='rep')p.chg=Object.assign({},p.chg||{},{['p:'+id+':'+k]:{u:(CFAccount.user()||{}).uid||'',at:Date.now(),w:'Travel'}});
    if(k==='way'&&v==='pickup'&&!o.veh&&p.veh[0])o.veh=p.veh[0].id;if(k==='way'&&v==='pickup')o.ord=Object.values(p.ppl).filter(y=>y.way==='pickup'&&y.veh===o.veh).length})}
  function setHome(id,k,v){mut(p=>{const o=p.ppl[id]=Object.assign({},p.ppl[id]||{});o.home=Object.assign({},o.home||{},{[k]:v})})}
  function setDay(k,v){mut(p=>{if(k==='crewCall'){const t=parseT(v);if(t===undefined){toast('Type a time like 5:45 AM');return}p.crewCall=t}else if(k==='loadIn'||k==='loadOut')p[k]=v===''?null:Math.max(0,+v);else p[k]=v;
    if(k==='crewCall'||k==='meet')p.chg=Object.assign({},p.chg||{},{[k]:{u:(CFAccount.user()||{}).uid||'',at:Date.now(),w:'Travel'}})})}
  function setV(vid,k,v){mut(p=>{const x=p.veh.find(y=>y.id===vid);if(!x)return;if(k==='leave'){const t=parseT(v);if(t===undefined){toast('Type a time like 6:10 AM');return}x.leave=t}else if(k==='seats')x.seats=Math.max(1,+v||1);else x[k]=v;
    if(k==='driver'&&v){p.ppl[v]=Object.assign({},p.ppl[v]||{},{lk:true});p.veh.forEach(y=>{if(y!==x&&y.driver===v)y.driver=''})}})}
  function addV(){mut(p=>{const id='v'+Date.now().toString(36);const i=p.veh.length;p.veh.push({id,name:'',kind:'Rental',seats:7,driver:'',color:COLORS[i%COLORS.length]});vsel=id;psel=null})}
  function delV(vid,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove? Click again';return}mut(p=>{p.veh=p.veh.filter(v=>v.id!==vid);for(const k in p.ppl)if(p.ppl[k].veh===vid){p.ppl[k].veh=null;if(p.ppl[k].way==='pickup')p.ppl[k].way='set'}for(const k in p.cargo)if(p.cargo[k].veh===vid)p.cargo[k].veh=''});vsel=null;render()}
  function setCargo(k,f,v){mut(p=>{p.cargo[k]=Object.assign({},p.cargo[k]||{},{[f]:v})})}
  function leg(arr,m){const [a,b,mode,t]=arr;legSet(a,b,mode,t,m===''?null:m);render()}
  function copy(){const ks=days().filter(k=>k!==day&&(plan(k).veh.length||Object.keys(plan(k).ppl).length));if(!ks.length){toast('No other day has a travel plan yet');return}
    modal(`<h2>Copy from another day</h2><p>Copies vehicles, the crew meet and everyone’s way in to Day ${day}. Times are worked out again for this day’s calls.</p><div style="display:flex;gap:6px;flex-wrap:wrap">${ks.map(k=>`<button class="btn" onclick="GroveTravel.copyGo(${k})">Day ${k}${DAYS[k].date?' · '+esc(DAYS[k].date):''}</button>`).join('')}</div><div class="mf"><button class="btn" onclick="closeModal()">Cancel</button></div>`)}
  function copyGo(k){const src=plan(k);mut(p=>{p.meet=src.meet;p.loadIn=src.loadIn;p.loadOut=src.loadOut;p.veh=JSON.parse(JSON.stringify(src.veh)).map(v=>Object.assign(v,{leave:null}));p.ppl=JSON.parse(JSON.stringify(src.ppl));for(const x in p.ppl){delete p.ppl[x].call}p.cargo=JSON.parse(JSON.stringify(src.cargo||{}))});closeModal()}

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
    const pg=p.veh.map((v,i)=>{const V=R.V[v.id];const park=F.ops.find(o=>o.id===v.park);
      const stops=(st,tm,am)=>`<table class="dvs"><tr><th style="width:70px">Time</th><th style="width:150px">Stop</th><th>Where</th><th style="width:150px">Who</th></tr>${st.map((s,j)=>{const who=s.kind==='pick'||s.kind==='drop'?s.who[0]:null;const c=who&&cc?(GP().contact(who.id)||{}):{};
        const where=s.kind==='meet'?`${F.meet.name||''}${F.meet.address?' · '+F.meet.address:''}`:s.kind==='set'?`${F.setName}${(LOCS[F.setName]||{}).address?' · '+LOCS[F.setName].address:''}`:s.at;
        return `<tr><td><b>${clk(tm[j])}</b></td><td><b>${s.kind==='meet'?'Crew meet':s.kind==='set'?'Set':s.kind==='pick'?'Pick up':s.kind==='drop'?'Drop off':'Start'}</b></td><td>${esc(where||'')}</td><td>${who?`${esc(who.name)}${c.cell?'<br>'+esc(who.minor&&c.gCell?c.gCell+' (guardian)':c.cell):''}`:''}</td></tr>`}).join('')}</table>`;
      const amT=V.dep!=null?[V.dep].concat(V.segs.reduce((a,m)=>{a.push((a.length?a[a.length-1]:V.dep)+(m||0));return a},[])):[];
      const it=cargo(F).filter(x=>(p.cargo[x.k]||{}).veh===v.id);
      return `<section class="prpage portrait"><style>.dvs{width:100%;border-collapse:collapse;font:11px Lato,sans-serif;margin:4px 0 14px}.dvs th{background:#3c4650;color:#fff;text-align:left;padding:5px 6px;font-size:10px}.dvs td{padding:6px;border-top:1px solid #ddd;vertical-align:top}.dvh{font:900 10px Lato,sans-serif;letter-spacing:.08em;margin:10px 0 2px}</style>
        <div class="prhd" style="display:block;border-bottom:3px solid ${v.color||COLORS[i%COLORS.length]};padding-bottom:6px;margin-bottom:8px"><div style="font:900 10px Lato,sans-serif;letter-spacing:.08em">DRIVER SHEET · DAY ${F.d}${DAYS[F.d].date?' · '+esc(DAYS[F.d].date).toUpperCase():''}</div><h1 style="font:600 26px 'EB Garamond',serif;margin:2px 0">${esc(v.name||'Vehicle')} · ${esc(t)}</h1>
        <div style="font:700 11.5px Lato,sans-serif">Driver: ${esc(V.drv?V.drv.name:'not set')}${V.drv&&cc&&(GP().contact(V.drv.id)||{}).cell?' · '+esc(GP().contact(V.drv.id).cell):''} · ${V.aboard.length} of ${v.seats||'?'} seats${park?` · Parks at ${esc(park.name||'')}${park.address?' ('+esc(park.address)+')':''}`:''}</div></div>
        <div class="dvh">GETTING IN</div>${stops(V.stops,amT,true)}<div class="dvh">GOING HOME</div>${V.hStops?stops(V.hStops,V.hTimes,false):'<div style="font:11px Lato,sans-serif">No one rides home in this vehicle.</div>'}
        <div class="dvh">RIDING</div><div style="font:11px Lato,sans-serif">${V.aboard.map(o=>esc(o.name)+(o.label?' · '+esc(o.label):'')).join('<br>')}</div>
        ${it.length?`<div class="dvh">CARRYING</div><div style="font:11px Lato,sans-serif">${it.map(x=>esc(x.name)+(x.sub?' '+esc(x.sub):'')).join(' · ')}</div>`:''}</section>`}).join('');
    const w=wmCfgB();return {h:pg,sel:p.veh.map(v=>['dv',v.name]),opt:{bw:!!w.bw,prep:''},file:groveFile('Driver Sheets',[day])}}
  function printSheets(){const F=facts(day);if(!F.plan.veh.length){toast('Add a vehicle first');return}GrovePrint.print(sheetsSrc)}
  function sendBB(){const r=rentalDays();modal(`<h2>Send to Budget &amp; Books</h2><p>Counts only. Nothing here is priced.</p><table class="tv-cmp"><tr><th>Rental vehicle</th><th>Days</th></tr>${r.map(x=>`<tr><td>${esc(x.name)}</td><td class="b">${x.n}</td></tr>`).join('')}</table><div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GroveTravel.sendGo()">Send</button></div>`)}
  function sendGo(){const h=H();if(h)h.put('bbin~travel',{t:'bbin',ar:'call',w:['call','budget'],d:{rentals:rentalDays(),at:Date.now()}});closeModal();toast('Sent to Budget & Books')}

  // one person's travel line, for their call sheet (Call Sheets uses this)
  function line(d,id){const F=facts(d);const R=compute(F);const r=R.P[id];if(!r)return '';const V=r.veh&&R.V[r.veh];
    if(r.way==='pickup')return `Picked up at ${(F.plan.ppl[id]||{}).pick||F.people.find(o=>o.id===id).from} at ${clk(r.pickAt)} by the ${V.v.name}${V.drv?' ('+V.drv.name+')':''}`;
    if(r.way==='drive')return `You drive the ${V.v.name}: leave the crew meet ${clk(V.dep)}`;
    if(r.way==='meet')return `Crew meet ${clk(r.atMeet)}, then the ${V.v.name} leaves ${clk(V.dep)}`;
    return `Own way${r.mode?' ('+String(r.mode).toLowerCase()+')':''} to ${r.at==='meet'?'the crew meet':'set'} by ${clk(r.reach)}`}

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
  window.GroveTravel={dropOn,legAsk,legsOpen(o){legsOpen=o},reset(y){if(y===undefined){resetAsk=true;render();return}resetAsk=false;if(y){psel=null;vsel=null;const h=H();if(h&&canEdit())save(day,blank())}render()},
    day(k){day=k;psel=null;vsel=null;resetAsk=false;render()},view(v){view=v;render()},pickP(id){psel=id;vsel=null;render()},pickV(id){vsel=id;psel=null;render()},
    setP,setHome,setDay,setV,addV,delV,cargo:setCargo,leg,copy,copyGo,suggest:doSuggest,applySug,rules:rulesModal,ruleAdd,ruleSet,ruleDel,
    goal(k){const c=cfg();c.goal=k;saveCfg(c)},
    firstAdd(){const i=document.getElementById('tvFirst');const v=i&&i.value.trim();if(!v)return;const c=cfg();c.first=firstList().concat([v]);saveCfg(c);rulesModal()},
    firstDel(i){const c=cfg();c.first=firstList().filter((_,j)=>j!==i);saveCfg(c);rulesModal()},refresh(){render()},print:printSheets,printMove(){const src=window.GroveSheets&&GroveSheets.moveSrc?GroveSheets.moveSrc(day):null;if(!src){toast('Nothing in this day’s plan to print yet');return}GrovePrint.print(()=>src)},_sheets:()=>sheetsSrc(),sendBB,sendGo,line,
    // for tests and the sample
    sample(h){const id=n=>'pp~s'+n;const P=[
        [id(1),{kind:'crew',name:'Arsh',roles:[{dept:'PRODUCTION',title:'Producer',o:0}],start:{m:'hood',v:'Fort Greene, BK'},drives:'yes',book:'Confirmed'},{cell:'(917) 555-0100',email:'arsh@example.com'}],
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
      GrovePeople.seed(h,{people:P.map(([pid,d,c])=>Object.assign({id:pid,contact:c},d)),ops:[{id:'op~meet',type:'Crew Meet',name:'Bushwick crew meet',address:'212 Knickerbocker Ave',near:'Bushwick, BK'},{id:'op~park',type:'Crew Parking',name:'Catalpa Ave street parking',address:'Catalpa Ave & 60th Pl',near:'Ridgewood, Queens'}]});
      const L={Apartment:{address:'58-12 Catalpa Ave, Ridgewood',holding:'Back bedroom',bath:'Upstairs bath',hosp:'Wyckoff Heights Medical Center · 374 Stockholm St',parking:'Street · M at Forest Av',contact:'Rosa D. · (718) 555-0190',rel:'Signed',stage:'Locked'},Rooftop:{address:'Knickerbocker Ave roof, Bushwick',hosp:'Wyckoff Heights Medical Center',stage:'Locked',rel:'Sent'},Diner:{address:'Myrtle Ave, Ridgewood',stage:'On Hold'}};
      for(const k in L)h.put('loc~'+k,{t:'loc',ar:'base',w:['sched','loc'],d:{k,s:L[k]}});
      h.put('gear',{t:'gear',ar:'seq',w:['seq','needs'],d:{items:{g1:{dept:'Camera',name:'Camera body',q:1,days:{},src:'hand',kit:'k1'},g2:{dept:'Camera',name:'Prime lenses',q:1,days:{},src:'hand',kit:'k1'},g3:{dept:'Camera',name:'Tripod & fluid head',q:1,days:{},src:'hand'},g4:{dept:'Grip',name:'C-stands',q:4,days:{},src:'hand'},g5:{dept:'Electric',name:'LED panels',q:2,days:{},src:'hand'},g6:{dept:'Sound',name:'Sound cart kit',q:1,days:{},src:'hand'}},kits:{k1:{name:'A-camera kit',dept:'Camera'}},rej:{}}});
      const legs={};const per=['before 7 AM','7–10 AM','10 AM–4 PM','4–7 PM','after 7 PM'];const add=(a,b,mode,m)=>{for(const p of per){legs[`${a.toLowerCase()}→${b.toLowerCase()}·${mode.toLowerCase()}·${p}`]={m,at:1,a,b,mode,p};legs[`${b.toLowerCase()}→${a.toLowerCase()}·${mode.toLowerCase()}·${p}`]={m,at:1,a:b,b:a,mode,p}}};
      const M='Bushwick crew meet';add('Fort Greene, BK',M,'Subway',30);add('Bed-Stuy, BK',M,'Rideshare',12);add('Bed-Stuy, BK',M,'Subway',18);add('Bushwick, BK',M,'Walk',5);add('Williamsburg, BK',M,'Bike',15);add('Ridgewood, Queens',M,'Subway',20);add('Crown Heights, BK',M,'Subway',35);
      add(M,'Apartment','Car',22);add(M,'Crown Heights, BK','Car',18);add('Crown Heights, BK','Apartment','Car',25);add('Ridgewood, Queens','Apartment','Walk',12);add('Fort Greene, BK','Apartment','Car service',35);add('Bushwick, BK','Apartment','Subway',25);add('Crown Heights, BK','Apartment','Subway',45);
      add(M,'Rooftop','Car',4);add('Rooftop','Crown Heights, BK','Car',20);add('Rooftop','Fort Greene, BK','Car service',30);add('Rooftop','Ridgewood, Queens','Walk',20);add('Ridgewood, Queens','Rooftop','Walk',20);add('Fort Greene, BK','Rooftop','Car service',30);add('Bushwick, BK','Rooftop','Walk',8);
      h.put('legs',{t:'legs',ar:'call',w:['call'],d:{m:legs}});
      const mv={v1:{id:'v1',name:'Minivan',kind:'Rental',seats:7,driver:id(4),color:'#2f5d8a',park:'op~park'},v2:{id:'v2',name:'Coupe',kind:'Personal',seats:4,driver:id(6),color:'#bd5103',park:'op~park'}};
      const ppl={[id(1)]:{way:'meet',veh:'v1',mode:'Subway'},[id(2)]:{way:'meet',veh:'v1',mode:'Rideshare'},[id(7)]:{way:'meet',veh:'v1',mode:'Walk'},[id(4)]:{mode:'Walk'},[id(9)]:{way:'meet',veh:'v1',mode:'Subway'},
        [id(10)]:{way:'meet',veh:'v1',mode:'Subway'},'pp~c2':{way:'pickup',veh:'v1',ord:0},'pp~c1':{way:'set',mode:'Car service'},[id(3)]:{way:'meet',veh:'v2',mode:'Bike'},[id(5)]:{way:'meet',veh:'v2',mode:'Subway'},[id(6)]:{mode:'Walk'},[id(8)]:{way:'set',mode:'Walk',rep:'set'},'pp~c3':{way:'set',mode:'Subway'}};
      const cargo={'kit:k1':{veh:'v2',crit:true},'eq:g3':{veh:'v2'},'eq:g4':{veh:'v1'},'eq:g5':{veh:'v1'},'eq:g6':{veh:'v1'}};
      for(const d of [1,2])h.put('trv~'+d,{t:'trv',ar:'call',w:['call'],d:{meet:'op~meet',crewCall:345,loadIn:25,loadOut:30,veh:[mv.v1,mv.v2],ppl,cargo,moves:{}}});
      h.put('trvcfg',{t:'trvcfg',ar:'call',w:['call'],d:{goal:'best',rules:[{id:'r1',t:'with',on:true,a:'pp~c3',b:id(9),why:'Minor: her mother meets her at set; keep her with makeup until then'}],first:['Director','1st AD','DP','Producer','1st AC']}})},
    facts,compute,_suggest:suggest,parseT};
})();
