/* The Grove · Physical Production · Day Tracker (LIVE) — agreed Dec 10 (7:43–8:51 AM), mock v2 approved.
   The shoot day as it happens: each shot gets its own Start, optional setup steps (Blocking → Lighting → Rig change →
   Rehearsal), Roll / Cut per take and Done; banners get a start and a finish. Everything after recalculates.
   Never changes the plan: the day's plan is copied in the first time anything is tracked, and live times are kept
   apart from it. Warnings only when something real is hit (cast limits, meal, the day's length, light).
   Records:  live~D  (area 'live')  the day: plan copy, order, shot / banner actuals, added / merged shots, wrap request
             prio    (area 'prio')  the director's priorities: pri {shot:E|W|I}, minimum takes, fallback per scene,
                                    extra If time shots that are not on the Shot List
   Takes go into On-Set Paperwork's log (os~D, one log); a take logged first in Continuity shows here too.
   Also here: Sequencer → Priorities and Owed, and Pace (what is eating time, what is going faster). */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const GO=()=>window.GroveOnset;
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const clk=m=>m==null||isNaN(m)?'':clock(m);
  const dur=m=>{if(m==null||isNaN(m))return '';m=Math.round(m);const neg=m<0;m=Math.abs(m);const h=Math.floor(m/60),n=m%60;return (neg?'−':'')+(h?`${h} hr${n?' '+n+' min':''}`:`${n} min`)};
  const secs=s=>{s=Math.max(0,Math.round(s||0));const m=Math.floor(s/60),x=s%60;return m?`${m} min${x?' '+x+' sec':''}`:`${x} sec`};
  const minSec=m=>secs((m||0)*60);
  const plural=(n,w,p)=>`${n} ${n===1?w:(p||w+'s')}`;
  const can=ar=>{const h=H();return !!h&&h.canEdit([ar])};
  const see=ar=>{const h=H();return !!h&&(h.isOwner()||h.canSee(ar))};
  const isProducer=()=>{const h=H();return !!h&&h.isOwner()};
  const uid=()=>{const u=window.CFAccount&&CFAccount.user();return u?u.uid:null};
  // the person's full name from People (matched by their email), then the name they're a member under; never the email itself
  const myName=()=>{const u=window.CFAccount&&CFAccount.user();if(!u)return '';return nameFor(u.uid,(u.email||''),u.displayName)};
  function nameFor(id,em,alt){const h=H();const m=h&&h.doc&&(h.doc.members||{})[id]||{};em=String(em||m.e||'').toLowerCase();
    if(h&&em)for(const r of h.all('pp')){const p=r.d||{};if(!p.name)continue;const c=h.sens(r.id)||{};if([p.email,p.em,c.email,c.em].some(x=>String(x||'').trim().toLowerCase()===em))return p.name}
    const n=String(m.n||alt||'').trim();return /@/.test(n)?'':n}
  // the name on a request: looked up again, so one saved with an email shows the person
  const reqName=q=>{const n=nameFor(q.by,'','');return n||(/@/.test(q.name||'')?'':q.name||'')};
  const days=()=>Object.keys(DAYS).map(Number).sort((x,y)=>x-y);
  const pad=n=>String(n).padStart(2,'0');
  const todayIso=()=>{const t=new Date();return `${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}`};
  const isToday=d=>((DAYS[d]||{}).iso||'')===todayIso();
  const nowF=()=>{const t=new Date();return t.getHours()*60+t.getMinutes()+t.getSeconds()/60};
  const PRI={E:'Essential',W:'Wanted',I:'If time'};const RANK={E:3,W:2,I:1};
  const hi=(x,y)=>(RANK[x]||0)>=(RANK[y]||0)?x:y;
  const parseT=(v,call)=>GroveTime.read(v,call);

  // ---------- records
  const blank=()=>({plan:null,rows:null,sh:{},st:{},ban:{},req:null,tgt:null,tk:{}});
  function rec(d){const h=H();const r=h&&h.get('live~'+d);return Object.assign(blank(),r&&r.d?clone(r.d):{})}
  function has(d){const h=H();const r=h&&h.get('live~'+d);const o=r&&r.d;return !!(o&&(o.plan||o.rows||Object.keys(o.st||{}).length||Object.keys(o.ban||{}).length))}
  function put(d,o){const h=H();if(!h||!can('live'))return false;GroveTakes.sync(h,d,o);return h.put('live~'+d,{t:'live',ar:'live',w:['live'],d:o})}
  function mut(d,fn,quiet){if(!can('live')){toast('You can view the Day Tracker, not change it');return false}const o=rec(d);if(!o.plan){const p=planOf(d);if(!p){toast('This day has nothing scheduled yet');return false}o.plan=p}
    // a day whose tracking began before Dec 26 keeps its shots as they are now, from its next change on
    else if(!((DAYS[d]||{}).iso&&DAYS[d].iso<todayIso()))for(const r of o.plan.rows)if(r.kind==='SHOT'&&!r.scene&&!r.f){const x=window.GroveRev&&GroveRev.shotFor(d,r.k)||SEQ.shots[r.k];if(x)r.f=keepF(x)}
   
    if(!o.rows)o.rows=o.plan.rows.map(r=>r.k);if(fn(o)===false)return false;put(d,o);if(!quiet)render();return true}
  const prioBlank=()=>({pri:{},minT:{},fb:{},fbm:{},prx:{}});
  function prio(){const h=H();const r=h&&h.get('prio');return Object.assign(prioBlank(),r&&r.d?clone(r.d):{})}
  function mutPrio(fn){if(!can('prio')){toast('You can view Priorities, not change them');return}const o=prio();if(fn(o)===false)return;H().put('prio',{t:'prio',ar:'prio',w:['prio'],d:o});render()}

  // ---------- the plan for one day, copied in when the day is first tracked
  const seqd=d=>!!(SEQ.days&&SEQ.days[d]&&(SEQ.days[d].rows||[]).some(r=>r.t==='SHOT'&&SEQ.shots[r.id]));
  const defTk=()=>SEQ.t.fmt==='Digital'?SEQ.t.tkDig:SEQ.t.tkFilm;
  function planOf(d){if(!DAYS[d])return null;const rows=[];const seen={};const bk=label=>{const n=(seen[label]=(seen[label]||0)+1);return 'b:'+label+'#'+n};
    if(seqd(d)){let C;try{C=seqCalc(d)}catch(x){return null}const scs=[];
      for(const o of C.rows){if(o.stale)continue;if(o.r.t==='BAN'){rows.push({k:bk(o.r.label),kind:'BAN',label:o.r.label,move:!!(o.r.move||/MOVE/i.test(o.r.label)),ps:o.start,pt:o.tot});continue}
        if(!o.sh||o.missing)continue;const sh=o.sh;const first=!scs.includes(sh.sc);if(first)scs.push(sh.sc);
        const cat=isIns(sh)?'insert':first?'first':o.kind==='turn'?'turn':o.kind==='relight'||o.kind==='light'?'newL':'reframe';
        rows.push({k:sh.id,kind:'SHOT',id:sh.id,sc:String(sh.sc),ps:o.start,pt:o.tot,v:o.v,lk:o.kind,nat:!!o.nat,cat,tk:sh.tk!==''&&sh.tk!=null?+sh.tk:defTk(),mv:mvMin(sh),nm:shotNm(sh),act:sh.act||'',cast:(sh.cast||[]).slice(),f:keepF(sh)})}
      // SH1: a Schedule scene with nothing in the shooting order still comes onto the day, at its Schedule place
      try{for(const b of (window.GroveCall&&GroveCall.missing?GroveCall.missing(d,(E=>E&&E.L&&E.L[d]?E:null)(dayE())):[])){const lab=String(b.sc)+(b.pt?' pt '+b.pt:'');
        const prevSc=b.prevSc;let at=-1;for(let i=prevSc.length-1;i>=0&&at<0;i--)for(let j=rows.length-1;j>=0;j--)if(rows[j].sc===prevSc[i]){at=j+1;break}
        if(at<0){at=rows.findIndex(r=>r.kind==='SHOT');if(at<0)at=rows.length}rows.splice(at,0,{k:'sc:'+lab,kind:'SHOT',scene:true,sc:String(b.sc),lab,ps:b.start,pt:b.end-b.start})}}catch(x){}
      return {call:C.call,rows,seq:true}}
    let M=null;try{M=window.GroveCall?GroveCall.model(d):null}catch(x){}if(!M)return null;
    for(const r of M.rows){const t=r.kind;if(t==='SCENE'){rows.push({k:'sc:'+r.lab,kind:'SHOT',scene:true,sc:String(r.sc),lab:r.lab,ps:r.start,pt:r.dur});continue}
      const label=t==='PREP'?'CREW CALL & SET UP':t==='MEAL'?'MEAL':t==='WRAP'?'WRAP':t==='MOVE'?(r.label||'COMPANY MOVE'):(r.label||t);
      rows.push({k:bk(label),kind:'BAN',label,move:t==='MOVE',ps:r.start,pt:r.dur})}
    return {call:M.crewCall!=null?Math.min(M.crewCall,rows.length?rows[0].ps:M.crewCall):(rows[0]?rows[0].ps:420),rows,seq:false}}
  /* f (SP73): the shot as the plan had it. The tracker shows and times that, whatever changes on the Shot List or in its revisions, until Accept
     on Plan Changed takes the new one, and then only for shots not started. A plan kept before Dec 26 has no f and reads the shot as it is */
  const KF=[['type','Type'],['lens','Lens'],['rig','Rig'],['mv','Movement'],['light','Light'],['act','Action'],['cast','Cast'],['tk','Takes'],['sh','Shot']];
  const keepF=sh=>{const o={};for(const [k] of KF)o[k]=clone(sh[k]??'');return o};
  const fT=(k,v)=>k==='cast'?(v||[]).map(n=>CAST[n]?CAST[n].ch:castNo(n)).join(', '):Array.isArray(v)?v.join(', '):String(v??'');
  function planNow(d,o){return o.plan||planOf(d)}

  // ---------- one shot's facts
  function shotOf(o,k,P){if(o.sh[k])return o.sh[k];const r=P&&P[k];if(r&&r.scene){const s=S[r.sc]||{};return {sc:r.sc,sh:'',act:s.syn||'',cast:(s.cast||[]).slice(),type:[],scene:true,lab:r.lab}}const live=SEQ.shots[k]||(window.GroveRev&&GroveRev.find(k));if(r&&r.f&&r.kind==='SHOT')return Object.assign({},live||{id:k},{sc:r.sc},r.f);if(live)return live;if(r&&r.sc!=null){const b=typeof scBase==='function'?scBase(r.sc):String(r.sc);const nm=String(r.nm||'');return {sc:r.sc,sh:nm.startsWith(b)?nm.slice(b.length):nm,act:r.act||'',cast:(r.cast||[]).slice(),type:[],del:1}}return null}
  function nameOf(o,k,P){const st=o.st[k]||{};if(st.nm)return st.nm;const sh=shotOf(o,k,P);if(!sh)return 'Deleted Shot';if(sh.scene)return 'Sc '+sh.lab;if(sh.del&&!sh.sh)return `Sc ${sh.sc} · Deleted Shot`;return shotNm(sh)}
  function priOf(o,k,P){const st=o.st[k]||{};const sh=shotOf(o,k,P);if(!sh||sh.scene)return null;if(o.sh[k])return st.pri||o.sh[k].pri||'W';if(st.pri&&o._old)return st.pri;let p=prio().pri[k]||'W';
    // a shot that took another in is as important as the most important of the two
    for(const x in o.st)if(x!==k&&o.st[x].abs===k)p=hi(p,o.sh[x]?o.sh[x].pri||'W':prio().pri[x]||'W');return p}
  const minTOf=k=>{const v=prio().minT[k];return v!=null&&v!==''?+v:null};
  function ln(sh){const rt=Math.max(0,...((sh&&sh.type)||[]).map(t=>+SEQ.types[t]||0));return (rt>0?rt:SEQ.t.blank)/60}
  const roll=()=>SEQ.t.sound==='MOS'?SEQ.t.rollMOS:SEQ.t.rollSync;
  const resetM=sh=>SEQ.reset[(sh&&sh.reset)||'Normal']??SEQ.reset.Normal;
  function estNew(sh){const T=SEQ.t;return Math.round((T.light.reframe||0)+(T.block.reframe||0)+(T.reh.reframe||0)+seqTakes({type:(sh&&sh.type)||[],tk:null,reset:'Normal'}))}
  function plannedTakes(o,k,P){const st=o.st[k]||{};if(st.tkp!=null)return st.tkp;const r=P[k];if(r&&r.tk!=null)return r.tk;const sh=shotOf(o,k,P);if(!sh||sh.scene)return null;return sh.tk!==''&&sh.tk!=null?+sh.tk:defTk()}
  function estOf(o,k,P){const r=P[k];const st=o.st[k]||{};
    if(r&&!r.scene){let t=r.pt;if(st.tkp!=null&&r.tk!=null){const sh=shotOf(o,k,P)||{};t=t-seqTakes(Object.assign({},sh,{tk:r.tk}))+seqTakes(Object.assign({},sh,{tk:st.tkp}))}return Math.max(1,t)}
    if(r)return r.pt;const L=o.sh[k];if(!L)return estNew(SEQ.shots[k]);
    // merged / fallback: the longest of the shots it covers (my assumption); added: a reframe at the Timing page's minutes
    if(L.est!=null&&L.est!=='')return Math.max(1,+L.est);
    let t=L.from&&L.from.length?Math.max(...L.from.map(x=>estOf(Object.assign({},o,{st:Object.assign({},o.st,{[x]:Object.assign({},o.st[x]||{},{tkp:null})})}),x,P))):estNew(L);
    if(st.tkp!=null){const p0=L.from&&L.from.length?null:defTk();if(p0!=null)t=t-seqTakes({type:L.type||[],tk:p0})+seqTakes({type:L.type||[],tk:st.tkp})}return Math.max(1,t)}
  // takes: the log in On-Set Paperwork, plus any kept here (no access to the log), or the count typed in
  let TK=null;   // the day's list, read once per model
  function takesOf(d,o,k){const L=(o._tk||(TK&&TK.d===d&&TK.L)||GroveTakes.list(H(),d)).filter(t=>t.s===k);
    // while it's being shot, a take only the paper has yet waits for its Cut
    const st=o.st[k]||{};return (st.s!=null&&st.f==null&&!st.ns?L.filter(t=>t.cut):L).sort((x,y)=>(x.n||0)-(y.n||0))}
  function takeCount(d,o,k){const L=takesOf(d,o,k);if(L.length)return L.length;const st=o.st[k]||{};return st.tc!=null?+st.tc:0}

  // ---------- the day as it stands: order, actual and estimated times
  function model(d,oIn){const o=oIn||rec(d);if(!oIn)o._old=!!((DAYS[d]||{}).iso&&DAYS[d].iso<todayIso());const pT=TK;TK={d,L:o._tk||GroveTakes.list(H(),d)};try{return model_(d,o)}finally{TK=pT}}
  function model_(d,o){const pl=planNow(d,o);if(!pl)return null;const P={};pl.rows.forEach(r=>P[r.k]=r);
    let keys=(o.rows||pl.rows.map(r=>r.k)).filter(k=>P[k]||o.sh[k]||SEQ.shots[k]);
    // anything the plan gained since the day went live goes in before the wrap
    for(const r of pl.rows)if(!keys.includes(r.k)&&!(o.rm||[]).includes(r.k)){const w=keys.findIndex(k=>P[k]&&P[k].kind==='BAN'&&/^WRAP/i.test(P[k].label));if(w<0)keys.push(r.k);else keys.splice(w,0,r.k)}
    // the clock counts only during the day (from an hour before call to six hours past the planned camera wrap)
    const pw0=pl.rows.find(r=>r.kind==='BAN'&&/^WRAP/i.test(r.label));const end0=pw0?pw0.ps+pw0.pt:(pl.rows.length?pl.rows[pl.rows.length-1].ps+pl.rows[pl.rows.length-1].pt:pl.call+720);
    const nf=nowF();const live=isToday(d)&&nf>=pl.call-60&&nf<=end0+360?nf:null;let cur=pl.call;const rows=[];const now1=curKey(o,keys,P);
    for(const k of keys){const p=P[k];const ban=p&&p.kind==='BAN';const st=(ban?o.ban[k]:o.st[k])||{};
      const r={k,ban,p,st,label:ban?p.label:null,move:ban&&p.move};
      if(!ban){r.sh=shotOf(o,k,P);if(!o.sh[k]&&!(p&&p.f)&&window.GroveRev&&!(r.sh&&r.sh.scene)){const x=GroveRev.shotFor(d,k);if(x)r.sh=x}r.name=nameOf(o,k,P);r.live=!!o.sh[k];r.pri=priOf(o,k,P);r.scene=!!(r.sh&&r.sh.scene);r.live=!!o.sh[k];r.add=!!(o.sh[k]&&o.sh[k].add);r.owed=o.sh[k]&&o.sh[k].owed||((o.ow||{})[k]);r.ex=!!(o.sh[k]&&o.sh[k].ex);r.from=o.sh[k]&&o.sh[k].from||null;
        r.gone=st.ns?'ns':st.abs?'abs':st.mrg?'mrg':null}
      if(r.gone){r.s=r.f=null;r.state='gone';rows.push(r);continue}
      const est=ban?(+p.pt||0):(st.trm!=null?Math.min(estOf(o,k,P),+st.trm):estOf(o,k,P));r.est=est;r.trm=!ban&&st.trm!=null?+st.trm:null;r.ps=p?p.ps:null;r.pf=p?p.ps+p.pt:null;
      const s=st.s!=null?st.s:null,f=st.f!=null?st.f:null;
      if(!ban){r.takes=takesOf(d,o,k);r.tc=r.takes.length||(st.tc!=null?+st.tc:0);r.tp=plannedTakes(o,k,P);r.rolling=st.roll?st.roll:null}
      if(f!=null){r.s=s!=null?s:cur;r.f=Math.max(f,r.s);r.state='done'}
      else if(s!=null&&(ban||k===now1)){r.s=s;r.state='cur';
        let fe=s+est;
        if(!ban&&r.tp!=null&&(r.takes.length||r.rolling)){const sh=r.sh;const tl=avgTake(r.takes,sh);const per=perTake(r,p,tl);const rollingFor=r.rolling?(Date.now()-r.rolling)/60000:0;
          const base=(live!=null?live:s)+(r.rolling?Math.max(0,tl-rollingFor):0);const n=r.tc+(r.rolling?1:0);
          // the planned takes left, each an average take plus a reset; past the plan, one more is assumed until Done
          fe=base+Math.max(0,r.tp-n)*per+(r.tc>r.tp?per:0)}
        // skipped steps bring the finish in by the setup time they really saved, no more
        if(r.trm!=null)fe=Math.min(fe,s+r.trm);   // trim route: aim for this many minutes
        r.f=live!=null?Math.max(fe,live):fe}
      else{r.s=cur;if(live!=null&&!rows.some(x=>x.state==='cur')&&r.s<live&&!ban)r.s=live;r.f=r.s+est;r.state='next'}
      if(r.state!=='done'&&ban&&r.st.s==null&&live!=null&&r.s<live&&!rows.some(x=>x.state==='cur'))r.f=(r.s=live)+est;
      cur=r.f;rows.push(r)}
    const shots=rows.filter(r=>!r.ban);const wrapRow=rows.find(r=>r.ban&&/^WRAP/i.test(r.label));
    const lastShot=[...shots].reverse().find(r=>r.state!=='gone');
    const camEst=wrapRow&&wrapRow.state!=='gone'?(wrapRow.st.s!=null?wrapRow.st.s:wrapRow.s):(lastShot?lastShot.f:cur);
    const pw=pl.rows.find(r=>r.kind==='BAN'&&/^WRAP/i.test(r.label));const pls=[...pl.rows].reverse().find(r=>r.kind==='SHOT');
    const camPlan=pw?pw.ps:(pls?pls.ps+pls.pt:pl.call);
    const target=o.tgt!=null?o.tgt:camPlan;const crewEnd=rows.length?rows[rows.length-1].f:cur;
    const done=shots.filter(r=>r.state==='done').length,count=shots.filter(r=>r.state!=='gone').length;
    return {d,o,pl,P,rows,live,call:pl.call,camEst,camPlan,target,behind:Math.round(camEst-target),crewEnd,done,count,any:rows.some(r=>r.st&&(r.st.s!=null||r.st.f!=null||r.gone)),cur:rows.find(r=>r.state==='cur'),next:rows.find(r=>r.state==='next')}}
  // the shot being shot: the one started last, or the one Start was pressed on again. Another started and never finished waits its turn
  function curKey(o,keys,P){const open=keys.filter(k=>{const st=o.st[k]||{};return !(P[k]&&P[k].kind==='BAN')&&st.s!=null&&st.f==null&&!st.ns&&!st.abs&&!st.mrg});if(!open.length)return null;
    if(open.includes(o.cur))return o.cur;const ro=open.find(k=>o.st[k].roll);return ro||open.reduce((x,y)=>o.st[y].s>=o.st[x].s?y:x)}
  // minutes for each take still to come: the plan's until there are three timed takes to go by
  function perTake(r,p,tl){const n=r.takes.filter(x=>x.len!=null&&!x.est).length;if(n<3&&p&&p.v&&+p.v.k&&+p.tk)return +p.v.k/+p.tk;return tl+resetM(r.sh)}
  function avgTake(L,sh){const t=(L||[]).filter(x=>x.len!=null&&!x.est);if(t.length>=3)return t.reduce((s,x)=>s+x.len,0)/t.length/60;return ln(sh)+roll()}

  // ---------- warnings: only when something real is hit
  function warnings(M){const out=[];if(!M)return out;const iso=(DAYS[M.d]||{}).iso;const open=M.rows.filter(r=>r.state==='next'||r.state==='cur');if(!open.length)return out;
    // cast limits
    if(iso&&typeof avOn==='function'){const last={};for(const r of M.rows){if(r.ban||r.state==='gone'||!r.sh)continue;for(const c of (r.sh.cast||[]).map(String))last[c]=r}
      for(const c in last){const r=last[c];if(r.state==='done')continue;const lim=avOn(typeof castAv==='function'?castAv(c):(CAST[c]||{}).av,iso);if(lim&&lim.after!=null&&r.f>lim.after+0.5)out.push(`At this pace <b>${e(r.name)}</b> ends <b class="lv-red">${clk(r.f)}</b>, after ${e((CAST[c]||{}).ch||'cast #'+c)}'s ${clk(lim.after)} limit.`)}}
    // meal
    const meal=M.rows.find(r=>r.ban&&/MEAL|LUNCH/i.test(r.label));if(meal&&meal.state==='next'&&P.meal){const by=M.call+(+P.meal)*60;if(meal.s>by+0.5)out.push(`The meal starts <b class="lv-red">${clk(meal.s)}</b>. It was due by ${clk(by)}, ${P.meal} hours after crew call.`)}
    // the day's length
    if(P.maxDay){const by=M.call+(+P.maxDay)*60;if(M.crewEnd>by+0.5)out.push(`Crew wrap <b class="lv-red">${clk(M.crewEnd)}</b> runs past ${P.maxDay} hours (${clk(by)}).`)}
    // light
    try{const G=window.GroveSun;if(iso&&G&&G.need&&G.full){const pl=G.placeDay(M.d);const T=pl?G.full(iso,pl):null;const by={};
      for(const r of M.rows){if(r.ban||r.state==='gone'||!r.sh)continue;const sc=String(r.sh.sc);const x=by[sc]||(by[sc]={s:r.s,f:r.f,open:false});x.s=Math.min(x.s,r.s);x.f=Math.max(x.f,r.f);if(r.state!=='done')x.open=true}
      for(const sc in by){const s=S[sc];if(!s||!by[sc].open||!G.real(s)||!T)continue;const W=G.need(T,s.dn);if(W&&!G.inWin(W,by[sc].s,by[sc].f)){const w=W.find(x=>by[sc].s<x[1])||W[0];out.push(`Sc ${e(sc)} ends <b class="lv-red">${clk(by[sc].f)}</b>, outside its light (${clk(w[0])}–${clk(w[1])}).`)}}}}catch(x){}
    return out}

  // ---------- routes: several ways back on time, each with what it costs
  const routeNs={};   // a route's choice for the shots it drops (Still needed / Cut), changed with "change"
  function remaining(M){return M.rows.filter(r=>!r.ban&&r.state==='next'&&!r.scene)}
  function applyMods(o,mods,M){o=clone(o);if(!o.plan)o.plan=M.pl;if(!o.rows)o.rows=M.pl.rows.map(r=>r.k);
    for(const k in mods.ns||{}){o.st[k]=Object.assign({},o.st[k]||{},{ns:mods.ns[k]})}
    for(const k in mods.tkp||{}){o.st[k]=Object.assign({},o.st[k]||{},{tkp:mods.tkp[k]})}
    for(const k in mods.trm||{}){o.st[k]=Object.assign({},o.st[k]||{},{trm:mods.trm[k]})}
    for(const m of mods.merge||[]){mergeInto(o,m.from,m.act,M.P,m.fb,m.est)}
    return o}
  function routes(M){if(!M||M.behind<=0)return [];const R=[];const rem=remaining(M);const cur=M.cur&&!M.cur.ban&&!M.cur.scene?M.cur:null;
    const sim=mods=>{const m=model(M.d,applyMods(M.o,mods,M));return m};
    const nsDef=(key,r)=>routeNs[key+':'+r.k]||(r.pri==='I'?'cut':'need');
    const mk=(key,name,desc,mods,cost)=>{const m=sim(mods);const save=Math.round(M.camEst-m.camEst);if(save<=0)return null;return {key,name,desc,mods,save,wrap:m.camEst,on:m.camEst<=M.target+0.5,cost,warn:warnings(m)}};
    // 1 drop the If time shots
    const it=rem.filter(r=>r.pri==='I');let r1=null;
    if(it.length){const ns={};it.forEach(r=>ns[r.k]=nsDef('drop',r));r1=mk('drop','Drop the If time shots',it.map(r=>r.name).join(' and '),{ns},it.map(r=>({k:r.k,name:r.name,ns:ns[r.k]})));if(r1)R.push(r1)}
    // 2 fewer takes (never below the director's minimum); a shot already past its takes can stop now
    const tkp={};const parts=[];
    if(cur&&cur.tp!=null){const fl=Math.max(minTOf(cur.k)||1,cur.tc);if(cur.tc>=cur.tp){tkp[cur.k]=cur.tc;parts.push(`${e(cur.name)} at ${cur.tc} of ${cur.tp}: stop now`)}else{const n=Math.max(fl,cur.tp-2);if(n<cur.tp){tkp[cur.k]=n;parts.push(`${e(cur.name)} ${cur.tp} → ${n}`)}}}
    for(const r of rem){if(r.tp==null)continue;const fl=Math.max(minTOf(r.k)||1,1);const n=Math.max(fl,r.tp-2);if(n<r.tp){tkp[r.k]=n;parts.push(`${e(r.name)} ${r.tp} → ${n}`)}}
    let r2=null;if(parts.length){const mins=Object.keys(tkp).filter(k=>minTOf(k)!=null&&tkp[k]===minTOf(k)).map(k=>M.rows.find(x=>x.k===k)).filter(Boolean);
      r2=mk('takes','Fewer takes',parts.join(' · '),{tkp},mins.length?[{txt:`${mins.map(x=>e(x.name)).join(', ')} stay${mins.length===1?'s':''} at the director's minimum.`}]:[]);if(r2)R.push(r2)}
    if(r1&&r2){const ns=Object.assign({},r1.mods.ns);const r3=mk('both','Drop the If time shots + fewer takes',`${r1.desc} · ${r2.desc}`,{ns,tkp},r1.cost);if(r3&&r3.save>Math.max(r1.save,r2.save))R.push(r3)}
    // 2b trim: a shot running long against its own estimate aims for its estimate ("14C: aim for 35 min instead of 54")
    for(const r of (cur?[cur]:[]).concat(rem)){if(!r.p||r.trm!=null)continue;const plan=Math.round(r.p.pt);const fc=Math.round(r.f-r.s);
      const el=r===cur&&M.live!=null?Math.ceil(M.live-r.s):0;const aim=Math.max(plan,el+(r===cur?Math.ceil(avgTake(r.takes,r.sh)+resetM(r.sh)):0));
      if(fc-aim<2)continue;const t=mk('trim:'+r.k,`Trim ${r.name}`,`${e(r.name)}: aim for ${dur(aim)} instead of ${dur(fc)}`,{trm:{[r.k]:aim}},[{txt:`${e(r.name)} is running ${dur(fc-plan)} over its estimate.`}]);if(t)R.push(t)}
    // 3 a scene's fallback (the director's, from Priorities)
    const fb=prio().fb;const byS={};rem.forEach(r=>{if(r.sh)(byS[r.sh.sc]=byS[r.sh.sc]||[]).push(r)});
    for(const sc in byS){const t=String(fb[sc]||'').trim();if(!t||byS[sc].length<2)continue;const rr=mk('fb:'+sc,`Sc ${sc} fallback`,`${byS[sc].map(r=>e(r.name)).join(' + ')} as ${e(t)}`,{merge:[{from:byS[sc].map(r=>r.k),act:t,fb:true,est:(prio().fbm||{})[sc]}]},[{txt:"The director's fallback for Sc "+e(sc)+'.'}]);if(rr)R.push(rr)}
    // 4 go later (producer approves)
    R.push({key:'later',name:'Go later',desc:'Keep every shot',save:0,wrap:M.camEst,later:true,warn:warnings(M),cost:[]});
    return R}

  // ---------- changes
  function now(){return nowF()}
  function stamp(d){return isToday(d)?now():null}
  // today: the clock; another day: the time the tracker estimated, typed over afterwards if it was different
  function needT(d,k,f){const t=stamp(d);if(t!=null)return t;const M=model(d);const r=M&&M.rows.find(x=>x.k===k);return r?(f==='f'?r.f:r.s):null}
  function closeSteps(st,t){for(const x of Object.values(st.stp||{}))if(x.f==null)x.f=Math.max(t,x.s)}
  // steps may overlap: each keeps its own clock; a step tapped again after it stopped resumes (earlier stretches in g)
  const segs=z=>z?(z.g||[]).concat(z.f!=null?[[z.s,z.f]]:[]):[];
  const segLen=L=>L.reduce((a,[x,y])=>a+Math.max(0,y-x),0);
  function union(L){const A=L.map(x=>x.slice()).sort((p,q)=>p[0]-q[0]);const out=[];for(const x of A){const l=out[out.length-1];if(l&&x[0]<=l[1])l[1]=Math.max(l[1],x[1]);else out.push(x)}return out}
  function inter(A,B){let t=0;for(const [a1,a2] of A)for(const [b1,b2] of B)t+=Math.max(0,Math.min(a2,b2)-Math.max(a1,b1));return t}
  // a step's stretches in order, the running one last with no end
  const stretches=z=>z?(z.g||[]).map(g=>g.slice()).concat([[z.s,z.f!=null?z.f:null]]):[];
  function fromStretches(L){if(!L.length)return null;const last=L[L.length-1];const o={s:last[0]};if(last[1]!=null)o.f=last[1];const g=L.slice(0,-1).filter(x=>x[1]!=null);if(g.length)o.g=g;return o}
  
  function cutNow(d,o,k,P){const st=o.st[k];if(!st||!st.roll)return;const len=Math.max(1,(Date.now()-st.roll)/1000);const t=st.rollM!=null?st.rollM:now()-len/60;const sh=shotOf(o,k,P)||{};
    const nm=nameOf(o,k,P);const letters=nm.startsWith(String(sh.sc))?nm.slice(String(sh.sc).length):nm;
    GroveTakes.cut(d,{s:k,sc:sh.sc,sh:letters,t,len});delete st.roll;delete st.rollM;delete st.rc}
  function nextLetter(sc){const used=new Set();const add=n=>{n=String(n||'');if(n)used.add(n)};
    const B=typeof scBase==='function'?scBase:String;const b=B(sc);for(const s of Object.values(SEQ.shots))if(B(s.sc)===b)add(s.sh);if(window.GroveRev)GroveRev.letters(sc).forEach(add);
    for(const x of Object.values(prio().prx))if(B(x.sc)===b)add(x.sh);
    const h=H();if(h)for(const r of h.all('live'))for(const x of Object.values((r.d&&r.d.sh)||{}))if(B(x.sc)===b)add(x.sh);
    // after the last letter in use, never one with an I or an O in it
    let i=-1;for(const n of used){const u=n.toUpperCase();for(let k=0;k<624;k++){const l=shotLetter(k);if(l===u||u.length===1&&l.length===1&&l<u)i=Math.max(i,k)}}
    do i++;while(used.has(shotLetter(i)));return shotLetter(i)}
  function mergeInto(o,from,act,P,fb,est){const shs=from.map(k=>shotOf(o,k,P)).filter(Boolean);if(!shs.length)return null;const sc=String(shs[0].sc);
    const names=from.map(k=>nameOf(o,k,P));const letters=names.map(n=>n.startsWith(sc)?n.slice(sc.length):n).join('');
    const key='L'+nid();const pri=from.map(k=>priOf(o,k,P)).reduce((x,y)=>hi(x,y),'I');
    o.sh[key]={sc,sh:letters,act:act||shs[0].act||'',cast:[...new Set(shs.flatMap(s=>(s.cast||[]).map(Number)))].sort((x,y)=>x-y),type:[...new Set(shs.flatMap(s=>s.type||[]))],pri,from:from.slice(),fb:!!fb};if(est!=null&&est!=='')o.sh[key].est=+est;
    const at=Math.min(...from.map(k=>o.rows.indexOf(k)).filter(i=>i>=0));o.rows.splice(at<0||!isFinite(at)?o.rows.length:at,0,key);
    // SY29: the start, the steps and a rolling take of the shots it took in carry on in the merged one
    const got=from.map(k=>o.st[k]||{}).filter(x=>x.s!=null);
    if(got.length){const st={s:Math.min(...got.map(x=>x.s))};const ro=got.find(x=>x.roll);if(ro){st.roll=ro.roll;st.rollM=ro.rollM;if(ro.rc)st.rc=ro.rc}
      for(const q of ['r','b','l','h']){const L=got.flatMap(x=>stretches((x.stp||{})[q])).sort((x,y)=>x[0]-y[0]);if(!L.length)continue;const run=L.filter(x=>x[1]==null);const z=fromStretches(union(L.filter(x=>x[1]!=null)).concat(run.slice(0,1)));if(z)(st.stp=st.stp||{})[q]=z}
      o.st[key]=st;if(from.includes(o.cur))o.cur=key}
    for(const k of from)o.st[k]=Object.assign({},o.st[k]||{},{mrg:key});return key}

  // ---------- view state
  let day=null,menu=null,dlg=null,pop=false,info=null,scr=false,scrSc=null,scrFor='',ntOpen=false,rOpen={},rCard=true,showGone=false,paceScope='day',paceTab='cat',prOpen={};
  // SY35: opened without a day asked for, the tool is on today's shoot day, else the next one, else the last
  function dayNow(){const ks=days();const t=ks.find(isToday);return t!=null?t:(ks.find(k=>(DAYS[k].iso||'')>=todayIso())??(ks.some(k=>DAYS[k].iso)?ks[ks.length-1]:ks[0]))}
  let askAt=0,inTool=false;const ask=k=>{day=+k;askAt=Date.now()};
  function dayOk(){const ks=days();if(!ks.includes(day))day=dayNow();return ks.length}
  // SY37: Pace is about tracked days: on one that isn't, the nearest that is
  function paceDay(){dayOk();if(has(day))return day;const L=days().filter(has);const i=days().indexOf(day);return L.length?L.reduce((x,y)=>Math.abs(days().indexOf(y)-i)<Math.abs(days().indexOf(x)-i)?y:x):day}
  const dayLabel=k=>`Day ${days().indexOf(+k)+1} · ${DAYS[k]&&DAYS[k].iso?new Date(DAYS[k].iso+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):'no date yet'}`;
  const phone=()=>window.innerWidth<760;
  // after the day: a past day, or today once every shot and banner is done or gone
  const afterDay=(d,M)=>!isToday(d)||M.rows.every(r=>r.state==='done'||r.state==='gone');
  // a finished shot's setup time that no tapped step covers (Start → first Roll), as Pace counts it
  function untapped(r){if(r.ban||r.scene||r.state!=='done'||!r.p)return null;const T=r.takes.filter(t=>t.t!=null);if(!T.length)return null;
    const setup=Math.max(0,T[0].t-r.s);const st=r.st.stp||{};const SG=[];for(const q of ['r','b','l','h'])if(st[q]&&st[q].f!=null)SG.push(...segs(st[q]));
    const m=setup-segLen(union(SG));return m>0.5||!SG.length?Math.max(0,m):null}
  // ---------- As shot (after the day): what the shot really was. Never touches the Shot List; Revisions shows it as the day's As shot version.
  const LKS=[['light','New light'],['light|N','New light · natural'],['turn','Turnaround'],['turn|N','Turnaround · natural'],['relight','Re-light'],['reframe','Reframe'],['reframe|N','Reframe · natural'],['insert','Insert'],['insert|N','Insert · natural']];
  
  // the plan's values and the as-shot values of one tracked shot
  function asPlan(r){const sh=r.sh||{};return {ty:(sh.type||[]).join(', '),rg:sh.rig||'',lk:r.p&&r.p.lk?r.p.lk+(r.p.nat?'|N':''):''}}
  function asOf(r){const P0=asPlan(r);const a=(r.st&&r.st.as)||{};return {ty:a.ty!=null?a.ty:P0.ty,rg:a.rg!=null?a.rg:P0.rg,lk:a.lk!=null?a.lk:P0.lk,ch:Object.keys(a)}}
  function asRow(d,r,ed){if(r.ban||r.scene||!r.sh)return '';const P0=asPlan(r),A=asOf(r);const dis=ed?'':'disabled';
    const opts=(L,v)=>{const ks=[...new Set([v].concat(L))].filter(x=>x!=='');return (v===''?'<option value=""></option>':'')+ks.map(o=>`<option value="${e(o)}" ${o===v?'selected':''}>${e(o)}</option>`).join('')};
    const sel=(f,l,html,ch)=>`<label class="lv-asl">${l}<select class="${ch?'chg':''}" ${dis} aria-label="${l} as shot, ${e(r.name)}" onchange="GroveLive.asSet(${d},${a(r.k)},'${f}',this.value)">${html}</select></label>`;
    const ty=sel('ty','Type',opts(Object.keys(SEQ.types||{}),A.ty),A.ty!==P0.ty);
    const rg=sel('rg','Rig',opts(Object.keys(SEQ.rigs||{}),A.rg),A.rg!==P0.rg);
    const lk=r.p?sel('lk','Lighting',(A.lk?'':'<option value=""></option>')+LKS.map(([v,l])=>`<option value="${v}" ${v===A.lk?'selected':''}>${l}</option>`).join(''),A.lk!==P0.lk):'';
    const chg=A.ty!==P0.ty||A.rg!==P0.rg||A.lk!==P0.lk;
    return `<tr class="lv-ntr lv-asr"><td colspan="8"><span class="lv-ntk">As shot</span>${ty}${rg}${lk}${chg?'<span class="lv-ast">*</span>':''}</td></tr>`}
  // what was shot another way than planned, one line a shot, for the DPR's Notes (SP82)
  function asLines(d){if(!has(d))return [];const M=model(d);if(!M)return [];const LK=Object.fromEntries(LKS);return M.rows.filter(r=>!r.ban&&!r.scene&&r.sh&&r.state==='done').map(r=>{const P0=asPlan(r),A=asOf(r);const L=[['ty','Type'],['rg','Rig'],['lk','Lighting']].filter(([k])=>A[k]!==P0[k]).map(([k,n])=>{const t=v=>k==='lk'?LK[v]||v:v;return `${n} ${t(P0[k])||'None'} → ${t(A[k])||'None'}`});return L.length?{k:r.k,t:`${r.name} As Shot: ${L.join(', ')}`}:null}).filter(Boolean)}
  // the day as it was shot, for Shot List → Revisions (only once the day is over)
  function asShotRows(d){if(!has(d))return null;const M=model(d);if(!M||!afterDay(d,M))return null;const out=[];
    for(const r of M.rows){if(r.ban||r.scene||!r.sh)continue;const sh=r.sh;const A=asOf(r);const nmOf=k=>nameOf(M.o,k,M.P);const mg=r.gone==='abs'?nmOf(r.st.abs):r.gone==='mrg'?nmOf(r.st.mrg):'';const took=(r.from||[]).map(nmOf).concat(M.rows.filter(x=>x.gone==='abs'&&x.st.abs===r.k).map(x=>x.name));
      out.push({k:r.k,id:SEQ.shots[r.k]?r.k:null,name:r.name,sc:String(sh.sc),act:sh.act||'',cast:(sh.cast||[]).slice(),ty:A.ty,rg:A.rg,lk:A.lk,lens:sh.lens||'',mv:(sh.mv||[]).join(', '),light:sh.light||'',
        tk:r.state==='done'?r.tc:null,ns:r.gone==='ns',mg,/* planned before the day, on the Shot List or in its revision, isn't Added (SP77); neither is one that others were merged into */add:!mg&&!took.length&&(!SEQ.shots[r.k]&&!(r.p&&!r.p.x)||r.add||r.ex),from:took.length?took:null})}
    return out}
  // ---------- the account's Pace Record: this production's pace, saved into each Owner's own account
  const LKID={light:['newL','natNew'],turn:['turn','natTurn'],relight:['relight','relight'],reframe:['reframe','natReframe'],insert:['insert','natInsert']};
  function snap(){const h=H();const ks=days().filter(has);if(!ks.length||!h)return null;const u={};const A=(key,x,y)=>{const z=u[key]||(u[key]={a:0,e:0,n:0});z.a+=x;z.e+=(y||0);z.n++};
    const dl=[];
    for(const k of ks){const M=modelF(k);if(!M)continue;const fin=afterDay(k,M);dl.push({n:days().indexOf(k)+1,iso:(DAYS[k]||{}).iso||'',w:fin?Math.round(M.camEst-M.camPlan):null});if(fin)A('wrap',M.camEst-M.camPlan,0);
      let prevT=null;
      for(const r of M.rows){if(r.state!=='done')continue;
        if(r.ban){if(!r.p)continue;const x=r.f-r.s;if(/CREW CALL/i.test(r.label))A('call',x,r.p.pt);else if(/MEAL|LUNCH/i.test(r.label))A('meal',x,r.p.pt);else if(r.move)A('move',x,r.p.pt);continue}
        if(r.scene||!r.p)continue;const v=r.p.v||{};const st=r.st.stp||{};const AS=asOf(r);
        for(const q of ['b','l','r','h']){const z=st[q];if(!z||z.f==null)continue;const m=segLen(segs(z));
          if(q==='b')A('block',m,+v.b||0);else if(q==='h')A('reh',m,+v.h||0);
          else if(q==='r')A('rig:'+(AS.rg||'Other'),m,+SEQ.rigs[AS.rg]||+v.r||0);
          else if(AS.lk){const [lk,n]=AS.lk.split('|');const id=(LKID[lk]||[lk,lk])[n?1:0];A('light:'+id,m,+v.l||0)}}
        A('takes',r.tc,r.tp!=null?r.tp:(r.p.tk||0));
        const T=r.takes.filter(t=>t.t!=null&&t.len!=null);for(let i=1;i<T.length;i++){const g=T[i].t-(T[i-1].t+T[i-1].len/60);if(g>0&&g<30)A('reset',g,+SEQ.reset.Normal||0)}}}
    // the same averages Pace → Apply to Timing uses (ids match the Timing page)
    const D=paceData('all');const F=D.fit;const fit={};const put=(id,L)=>{if(L&&L.length)fit[id]=[L.reduce((x,y)=>x+y,0),L.length]};
    put('tk',F.tk);put('reset',F.reset);for(const k in F.light){const nat=k.endsWith('N');const b=nat?k.slice(0,-1):k;const m=LKID[b];if(m)put('light:'+m[nat?1:0],F.light[k])}
    for(const rg in F.rig)put('rig:'+rg,F.rig[rg]);for(const g of ['block','reh'])for(const c in F[g])put(g+':'+c,F[g][c]);
    const cat=D.cat.map(c=>({n:c.n,a:Math.round(c.a*10)/10,e:Math.round(c.e*10)/10,noE:!!c.noE,cnt:c.cnt}));
    const typ={};for(const t in D.typ){const y=D.typ[t];const av=L=>L.length?Math.round(L.reduce((x,z)=>x+z,0)/L.length*10)/10:null;typ[t]={n:y.n,su:av(y.su),sue:av(y.sue),tk:av(y.tk),tke:av(y.tke)}}
    const notes=D.dn.map(x=>({n:days().indexOf(x.k)+1,t:x.t}));
    const doc=h.doc||{};const set=doc.settings||{};const iso=days().map(k=>(DAYS[k]||{}).iso).filter(Boolean);
    return {title:doc.title||'Untitled production',school:set.school||'',nDays:days().length,first:iso[0]||'',last:iso[iso.length-1]||'',days:dl,crew:keyCrew(),u,fit,cat,typ,notes,shots:Object.values(u.takes||{}).length?u.takes.n:0}}
  // key crew from the production's People (agreed Dec 10: + Gaffer, Wardrobe / HMU, Props)
  const KEY=[['Director',/^director$/i],['Producers',/^(co-)?producer$/i],['1st AD',{test:t=>GrovePeople.is1stAD(t)}],['DP',/^(dp|director of photography|cinematographer)$/i],['1st AC',/^1st (ac|assistant camera)$/i],
    ['Gaffer',/^gaffer$/i],['Sound Mixer',/sound mixer|production sound/i],['Script Supervisor',/script supervisor/i],['Wardrobe / HMU',/costume designer|wardrobe|key makeup|key hair|hair & makeup|hmu|makeup artist|hair stylist/i],['Props',/prop(s|erty)? master|^props$/i]];
  function keyCrew(){const h=H();if(!h)return [];const L=h.all('pp').map(x=>x.d||{}).filter(p=>p.name);const out=[];
    for(const [lab,re] of KEY){const n=[...new Set(L.filter(p=>(p.roles||[]).some(r=>re.test(String(r.title||'').trim())&&(lab==='1st AD'||!/assistant|2nd/i.test(r.title||'')))).map(p=>p.name))];if(n.length)out.push({r:lab,n})}return out}
  let kT=0,kLast={};
  function keep(){const h=H();if(!h||!h.isOwner()||!window.CFAccount||!CFAccount.collection)return;const pid=h.id;clearTimeout(kT);
    kT=setTimeout(async()=>{try{const c=CFAccount.collection('grove');if(!c)return;const s=snap();if(!s)return;const j=JSON.stringify(s);if(kLast[pid]===j)return;const ref=c.doc('pace_'+pid);
      const g=await ref.get();if(g.exists&&g.data().gone)return;   // removed from the Pace Record: stays out
      await ref.set(Object.assign({kind:'pace',pid,at:Date.now()},s));kLast[pid]=j}catch(x){console.warn('pace record',x)}},2500)}
  // Pace Record → "Start a new production's Timing from these averages": the averages arrive here as a list to tick and apply
  const TL=id=>{const [g,k]=id.split(':');const C={first:'first shot of a scene',newL:'new lighting',turn:'turnaround',reframe:'reframe',insert:'insert'};
    const LN={newL:'Lighting · first setup',natNew:'Lighting · first setup · natural',turn:'Lighting · turnaround',natTurn:'Lighting · turnaround · natural',relight:'Lighting · re-light',reframe:'Lighting · reframe',natReframe:'Lighting · reframe · natural',insert:'Lighting · insert',natInsert:'Lighting · insert · natural'};
    return g==='tk'?'Takes per shot':g==='reset'?'Reset Between Takes':g==='light'?LN[k]||k:g==='rig'?'Rig change · '+k:(g==='block'?'Blocking':'Rehearsal')+' · '+(C[k]||k)};
  function curOf(id){const T=SEQ.t;const [g,k]=id.split(':');if(id==='tk')return defTk();if(id==='reset')return SEQ.reset.Normal;if(g==='light')return T.light[k];if(g==='rig')return SEQ.rigs[k];return (T[g]||{})[k]}
  function setOf(id,v){const T=SEQ.t;const [g,k]=id.split(':');if(id==='tk'){if(T.fmt==='Digital')T.tkDig=v;else T.tkFilm=v}else if(id==='reset')SEQ.reset.Normal=v;else if(g==='light')T.light[k]=v;else if(g==='rig')SEQ.rigs[k]=v;else T[g][k]=v}
  let recDlg=null;
  function recHTML(){const L=recDlg.L.filter(x=>curOf(x.id)!=null);const fmt=(id,v)=>id==='tk'?String(v):id==='reset'?minSec(v):dur(v);
    return `<h2>From Your Pace Record</h2><div style="font:700 13px Lato,sans-serif;margin:-4px 0 12px">${e(recDlg.from)}</div>${L.length?`<table class="lv-t"><thead><tr><th style="width:28px"></th><th></th><th class="r">Timing Now</th><th class="r">Average</th></tr></thead><tbody>${L.map(x=>`<tr><td><input type="checkbox" class="lv-rck" ${recDlg.on[x.id]!==false?'checked':''} onchange="GroveLive.recTick('${e(x.id)}',this.checked)" aria-label="${e(TL(x.id))}"></td><td><b>${e(TL(x.id))}</b><div class="lv-pl">${plural(x.n,'time')}</div></td><td class="r">${e(fmt(x.id,curOf(x.id)))}</td><td class="r"><b>${e(fmt(x.id,x.v))}</b> average</td></tr>`).join('')}</tbody></table>`:'<div class="lv-empty">None of these averages has 3 or more of a kind yet.</div>'}
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn" onclick="closeModal()">Cancel</button>${L.length?`<button class="btn or" onclick="GroveLive.recApply()">Apply to Timing</button>`:''}</div>`}
  // the two "i" buttons: what counts under each step; how to use the tracker
  const INFO={steps:`<b>Rig change</b> Changing the camera support (sticks, dolly, slider, handheld rig). Only when the shot needs one.
    <b>Blocking</b> Working out the moves with the actors; marks laid.<b>Lighting</b> Lighting the shot, adjusting it, and any re-light.
    <b>Rehearsal</b> Rehearsing with camera before the first roll.<b>Takes</b> Roll to Cut is a take; the time between takes is the reset.
    <b>Setup, steps not tapped</b> Time from Start to the first Roll that no step covers.
    <i>Steps can run at the same time. Tap a running step to stop it; tap it again later for another stretch. Roll and Done stop every step.</i>`,
    how:`<ol><li><b>Start</b> a shot when the crew begins on it.</li><li>Tap the <b>steps</b> as they happen (optional).</li><li><b>ROLL</b> when the camera rolls, <b>CUT</b> when it cuts, or type the takes instead.</li>
    <li><b>Done</b> when the shot is finished. Everything after it recalculates.</li><li><b>Banners</b> (meals, moves, wrap): Start and Finish.</li><li>Running behind: <b>Get back on time</b> lists routes. A later wrap needs the producer.</li>
    <li><b>⋯</b> on a shot: rename, add a shot after it, absorb, merge, not shot.</li><li><b>Script</b> shows the lined script for the shot being shot.</li><li>After the day, open it from <b>Past days</b> to correct times and add notes.</li></ol>`};
  const iBtn=(k,lab)=>`<span class="lv-iw"><button type="button" class="lv-i${info===k?' on':''}" aria-label="${lab}" onclick="GroveLive.info('${k}',event)">i</button>${info===k?`<div class="lv-ipop">${INFO[k]}</div>`:''}</span>`;
  // the lined script beside the tracker: the scene of the shot being shot (or next), in the printed lined script's markings
  function scriptHTML(d,M,ph){const LP=window.GroveLinedPrint;if(!LP)return '';const scs=GroveSides.dayScenes(d);if(!scs.length)return '';
    const c=M.cur&&!M.cur.ban?M.cur:M.rows.find(r=>r.state==='next'&&!r.ban);const auto=c&&c.sh?String(c.sh.sc):scs[0];if(scrSc&&scrFor!==(c?c.k+c.state:''))scrSc=null;const sc=scrSc&&scs.includes(scrSc)?scrSc:auto;
    const shots=LP.dayShots(d);const hi=c&&c.sh&&c.sh.id&&shots.some(x=>x.id===c.sh.id)?c.sh.id:null;
    const pages=[];for(const [pg,list] of LP.pageMap(scs))if(list.some(x=>x.sc===LP.canon(sc)))pages.push(...LP.scriptPages(pg,list,{inSet:x=>scs.includes(x),shots,label:'',hi,screen:true}));
    const sel=scs.length>1?`<select class="lv-sel" aria-label="Scene" onchange="GroveLive.scrSc(this.value)">${scs.map(x=>`<option value="${e(x)}" ${x===sc?'selected':''}>Sc ${e(x)}</option>`).join('')}</select>`:`<b>Sc ${e(sc)}</b>`;
    return `<div class="lv-card lv-scr${ph?' ph':''}"><h3><span>Script</span><span class="lv-scb">${sel}<button class="lv-b" onclick="GroveLinedPrint.print(${d})">Print</button><button class="lv-x" aria-label="Close the script" onclick="GroveLive.script()">×</button></span></h3>
      <div class="lv-scbody" data-k="${e(sc)}|${e(hi||'')}">${LP.css}${pages.length?pages.map(p=>`<div class="lv-scp">${p}</div>`).join(''):'<div class="lv-c" style="padding:12px">No script text for this scene.</div>'}</div></div>`}

  // ---------- Today
  const P_=p=>p?`<span class="lv-p ${p.toLowerCase()}">${PRI[p]}</span>`:'';
  // the shot's Light ID from the Lighting Plan (shown beside its name)
  const LAMP='<svg viewBox="0 0 30 30" width="20" height="20" aria-hidden="true"><path d="M15 22v5.2M10.5 29.2l4.5-2 4.5 2" stroke="#111" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.2 12.5v8.3h19.6v-8.3" stroke="#111" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="M8 4.8L5.5 .8h19L22 4.8zM8 20.2L5.5 24.2h19L22 20.2z" fill="#111"/><path d="M7.6 7.5L3.2 5.5v14l4.4-2zM22.4 7.5l4.4-2v14l-4.4-2z" fill="#111"/><rect x="7.2" y="4.6" width="15.6" height="15.8" rx="2" fill="#111" stroke="#fff" stroke-width=".9"/><circle cx="15" cy="12.5" r="6" fill="#f6b81c"/><circle cx="15" cy="12.5" r="4" fill="none" stroke="#bd5103" stroke-width="1.1"/><circle cx="15" cy="12.5" r="1.9" fill="none" stroke="#bd5103" stroke-width="1.1"/></svg>';
  const SUN='<svg viewBox="0 0 26 26" width="19" height="19" aria-hidden="true"><g fill="#bd5103">'+[0,45,90,135,180,225,270,315].map(a=>`<path d="M13 1.2l2 4.6h-4z" transform="rotate(${a} 13 13)"/>`).join('')+'</g><circle cx="13" cy="13" r="6.6" fill="#bd5103"/><circle cx="13" cy="13" r="4.4" fill="#f6b81c"/></svg>';
  const LT=sh=>{const k=sh&&sh.light&&SEQ.key&&SEQ.key[sh.light];if(!k)return '';const nm=`Light ID ${e(sh.light)}${k.nat?' · natural light':''}`;return `<span class="lv-lt${k.nat?' nat':''}" title="${nm}" aria-label="${nm}">${k.nat?SUN:LAMP}<b>${e(sh.light)}</b></span>`};
  const SW=sc=>{let c='#fff';try{c=stripColor(S[sc]||{})}catch(x){}return `<span class="lv-sw" style="background:${e(c)}"></span>`};
  const bad={};const bKey=(...x)=>x.join('|');   // a time that can't be right stays in its box, red, until it's corrected (nothing is saved)
  function tIn(d,k,f,v,ban,ed){if(!ed)return `<b>${e(clk(v))}</b>`;const b=bad[bKey(d,k,f)];return `<input class="lv-tin${b!=null?' lv-bad':''}" ${b!=null?'aria-invalid="true"':''} value="${e(b!=null?b:clk(v))}" aria-label="${f==='s'?'Start':'Finish'} time" onchange="GroveLive.tm(${d},${a(k)},'${f}',this.value,${ban?1:0})">`}
  function head(M){const k=M.d;const tgt=M.o.tgt!=null;const ahead=M.behind<0;const ks=days();
    return `<div class="lv-head"><h2>Day ${ks.indexOf(k)+1} of ${ks.length}${DAYS[k].iso?' · '+e(new Date(DAYS[k].iso+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})):''}</h2>
      <span><span class="lv-k">Crew call</span><span class="lv-v">${clk(M.call)}</span></span><span><span class="lv-k">Shots</span><span class="lv-v">${M.done} of ${M.count}</span></span>
      ${M.any?(Math.abs(M.behind)<1?'<span class="lv-ontime">On time</span>':ahead?`<span class="lv-ahead">${dur(-M.behind)} ahead</span>`:`<span class="lv-behind">${dur(M.behind)} behind</span>`):''}
      ${mealDue(M)?`<span><span class="lv-k">Meal Due</span><span class="lv-v">${clk(mealDue(M))}</span></span>`:''}
      <span><span class="lv-k">Est. camera wrap</span><span class="lv-v">${clk(M.camEst)}</span><span class="lv-sub">${tgt?'approved':'planned'} ${clk(M.target)}</span></span></div>`}
  // SY38: when the next meal is due (the Schedule's hours after crew call, then after the last meal ended); gone once every meal has started
  function mealDue(M){if(!(+P.meal>0))return null;const L=M.rows.filter(r=>r.ban&&/MEAL|LUNCH/i.test(r.label));if(L.length&&L.every(r=>r.state!=='next'))return null;if(!M.rows.some(r=>r.state==='next'||r.state==='cur'))return null;
    const dn=L.filter(r=>r.state==='done'||r.state==='cur');return (dn.length?dn[dn.length-1].f:M.call)+(+P.meal)*60}
  // when each cast member's last shot of the day ends, at this pace
  function castOut(M){const last={};for(const r of M.rows){if(r.ban||r.state==='gone'||!r.sh)continue;for(const c of (r.sh.cast||[]).map(String))last[c]=r}
    return Object.entries(last).map(([c,r])=>({c,n:(CAST[c]||{}).ch||'Cast #'+c,t:r.f,done:r.state==='done'})).sort((x,y)=>x.t-y.t||x.n.localeCompare(y.n))}
  let coOpen=!phone();
  function castHTML(M){const L=castOut(M);if(!L.length)return '';return `<div class="lv-card"><h3 onclick="GroveLive.coTog()"><span><span class="lv-chev">${coOpen?'▾':'▸'}</span>Est. Cast Release</span></h3>${coOpen?`<div class="lv-cb">${L.map(x=>`<div class="lv-nx"><span><b>${e(x.n)}</b></span><span></span><span${x.done?' class="lv-ok"':''}>${clk(x.t)}</span></div>`).join('')}</div>`:''}</div>`}
  function stepsHTML(d,r,ed,ph){const st=r.st;const S_=st.stp||{};const L=[['r','Rig change'],['b','Blocking'],['l','Lighting'],['h','Rehearsal']];const firstRoll=r.takes.length?r.takes[0].t:null;
    return `<div class="lv-steps">${L.map(([x,l])=>{const v=S_[x];const on=v&&v.f==null;const dn=v&&v.f!=null;const tot=v?segLen(segs(v)):0;const cls=dn?'d':on?'n':x==='r'?'o':'';
        return `<button class="lv-st ${cls}" ${ed?'':'disabled'} onclick="GroveLive.step(${d},${a(r.k)},'${x}')">${l}${dn?' '+e(dur(tot)):on?' · now':''}</button>${ph?'':'<span class="lv-arr">→</span>'}`}).join('')}<span class="lv-st ${r.takes.length||r.rolling?'n':''}" style="cursor:default">Takes</span>${iBtn('steps','What counts under each step')}</div>`}
  function rollHTML(d,r,ed,big){const tl=r.takes.filter(t=>t.len!=null);
    const log=tl.map((t,i)=>{const w=`T${t.n||i+1} · ${secs(t.len)}`;return ed&&GroveTakes.can()?`<button type="button" class="${t.c?'lv-cir':''}" aria-pressed="${!!t.c}" aria-label="Take ${t.n||i+1}, ${t.c?'circled':'not circled'}" onclick="GroveLive.circ(${d},${a(t.id)})">${w}</button>`:`<span class="${t.c?'lv-cir':''}">${w}</span>`}).join('')+(r.rolling?`<span class="r">T${r.tc+1} · rolling <i class="lv-rs" data-at="${r.rolling}">${secs((Date.now()-r.rolling)/1000)}</i></span>`:'');
    const btn=r.rolling?`<button class="lv-cut${big?' big':''}" ${ed?'':'disabled'} onclick="GroveLive.cut(${d},${a(r.k)})"><i></i>CUT</button>`:`<button class="lv-roll${big?' big':''}" ${ed?'':'disabled'} onclick="GroveLive.roll(${d},${a(r.k)})"><i></i>ROLL</button>`;
    return {btn,log}}
  function takesCell(r){if(r.state==='done')return `<span class="lv-tk">${r.tc}</span>${r.takes.some(t=>t._&&t._.P&&!t._.T)?'<span class="lv-src">Continuity</span>':''}`;
    if(r.state==='cur')return `<span class="lv-tk ${r.tp!=null&&r.tc>r.tp?'lv-red':''}">${r.tc}</span>${r.tp!=null?` <span class="lv-pl">of ${r.tp}</span>`:''}`;return r.tp!=null?`<span class="lv-pl">${r.tp} planned</span>`:''}
  function tableHTML(d,M,ed){let h=`<table class="lv-t"><thead><tr><th style="width:112px">Shot</th><th style="width:88px">Priority</th><th>Action On Screen</th><th style="width:58px">Cast</th><th class="r" style="width:100px">Start</th><th class="r" style="width:100px">Finish</th><th class="r" style="width:74px">Takes</th><th style="width:30px"></th></tr></thead><tbody>`;
    const first=M.rows.find(r=>r.state==='next');const anyCur=!!M.cur;
    for(const r of M.rows){const hasP=r.p&&r.ps!=null;const plS=hasP?`<div class="lv-pl">plan ${clk(r.ps)}</div>`:'';const plF=hasP?`<div class="lv-pl">plan ${clk(r.pf)}</div>`:'';
      if(r.ban){const nx=!anyCur&&first===r;const st=r.st;
        h+=`<tr class="lv-ban ${r.state==='cur'?'bnow':''}"><td colspan="4">${e(r.label)}</td>
          <td class="r">${st.s!=null?`<span class="lv-ok">${tIn(d,r.k,'s',st.s,1,ed)}</span>`:nx&&ed?`<button class="lv-b" onclick="GroveLive.banGo(${d},${a(r.k)},'s')">Start</button>`:`<span class="${hasP&&r.s>r.ps+0.5?'lv-red':''}">${clk(r.s)}</span>`}${plS}</td>
          <td class="r">${st.f!=null?`<span class="lv-ok">${tIn(d,r.k,'f',st.f,1,ed)}</span>`:r.state==='cur'&&ed?`<button class="lv-b or" onclick="GroveLive.banGo(${d},${a(r.k)},'f')">Finish</button><div class="lv-pl">est. ${clk(r.f)}</div>`:`<span class="${hasP&&r.f>r.pf+0.5?'lv-red':''}">${clk(r.f)}</span>`}${plF}</td>
          <td colspan="2" class="r" style="position:relative">${ed?`<span class="lv-mw"><span class="lv-more" onclick="GroveLive.menu(${a(r.k)},event)">⋯</span>${menu&&menu.k===r.k?menuHTML(d,M,r):''}</span>`:''}</td></tr>`;continue}
      if(r.state==='gone'){if(r.gone==='mrg')continue;const why=r.gone==='abs'?`Covered in ${e(nameOf(M.o,r.st.abs,M.P))}`:r.st.ns==='cut'?'Not shot · Cut from the film':'Not shot · Still needed';
        h+=`<tr class="lv-gone"><td>${SW(r.sh?r.sh.sc:'')}<span class="lv-sh">${e(r.name)}</span></td><td>${P_(r.pri)}</td><td>${e(r.sh?r.sh.act:'')}<div class="lv-why">${why}</div></td><td>${e(castNos((r.sh||{}).cast).join(', ')||'—')}</td><td colspan="3"></td><td>${ed?`<span class="lv-mw"><span class="lv-more" onclick="GroveLive.menu(${a(r.k)},event)">⋯</span>${menu&&menu.k===r.k?menuHTML(d,M,r):''}</span>`:''}</td></tr>`;continue}
      const tag=r.add?'<span class="lv-tag">Added</span>':r.owed?`<span class="lv-tag">Owed · Day ${days().indexOf(+r.owed)+1}</span>`:r.ex?'<span class="lv-tag">Extra</span>':'';
      const mg=r.from?`<br><span class="lv-tag m">${r.from.map(k=>e(nameOf(M.o,k,M.P))).join(' + ')}</span>`:'';
      const abs=M.rows.filter(x=>x.st&&x.st.abs===r.k).map(x=>x.name);
      const startC=r.state==='done'||r.state==='cur'?`<span class="lv-ok">${tIn(d,r.k,'s',r.st.s,0,ed)}</span>`:(ed&&!anyCur&&first===r?`<button class="lv-b" onclick="GroveLive.start(${d},${a(r.k)})">Start</button>`:`<span class="${r.p&&r.s>r.ps+0.5?'lv-red':''}">${clk(r.s)}</span>`);
      const finC=r.state==='done'?`<span class="lv-ok">${tIn(d,r.k,'f',r.st.f,0,ed)}</span>`:`<span class="${r.p&&r.f>r.pf+0.5?'lv-red':''}">${clk(r.f)}</span>`;
      h+=`<tr data-lk="${e(r.k)}" class="${r.state==='cur'?'lv-cur':r.state==='done'?'lv-done':''}"><td>${SW(r.sh?r.sh.sc:'')}<span class="lv-sh">${e(r.name)}</span>${tag}${LT(r.sh)?'<br>'+LT(r.sh):''}${mg}</td><td>${r.scene?P_(r.pri):r.live?(ed?`<span class="lv-pc" onclick="GroveLive.menu(${a(r.k)},event,'pri')">${P_(r.pri)}</span>`:P_(r.pri)):can('prio')||can('seq')?`<span class="lv-pc" onclick="GroveLive.prShow(${a(r.sh?r.sh.sc:'')});GroveGo.to('seq','Priorities')" title="Sequencer › Priorities">${P_(r.pri)}</span>`:P_(r.pri)}</td>
        <td>${e(r.sh?r.sh.act:'')}${abs.length?`<div class="lv-why">Covers ${abs.map(e).join(', ')}</div>`:''}${r.state==='cur'?'<div class="lv-now">Shooting now</div>':''}${r.trm!=null&&r.state!=='done'?`<div class="lv-why">Aim: ${e(dur(r.trm))}${ed?` <span class="lv-lnk" onclick="GroveLive.untrim(${d},${a(r.k)})">clear</span>`:''}</div>`:''}</td><td>${e(castNos((r.sh||{}).cast).join(', ')||'—')}</td>
        <td class="r">${startC}${r.p?`<div class="lv-pl">plan ${clk(r.ps)}</div>`:''}</td><td class="r">${finC}${r.p?`<div class="lv-pl">plan ${clk(r.pf)}</div>`:''}</td><td class="r">${takesCell(r)}</td>
        <td style="position:relative">${ed?`<span class="lv-mw"><span class="lv-more" onclick="GroveLive.menu(${a(r.k)},event)">⋯</span>${menu&&menu.k===r.k?menuHTML(d,M,r):''}</span>`:''}</td></tr>`;
      {const um=r.state==='done'&&afterDay(d,M)?untapped(r):null;if(um!=null)h+=`<tr class="lv-ntr"><td colspan="8"><span class="lv-ntk">Setup, steps not tapped · ${e(dur(um))}</span><input class="lv-nti" ${ed?'':'disabled'} value="${e(r.st.nt||'')}" placeholder="Note" aria-label="Note on ${e(r.name)}" onchange="GroveLive.note(${d},${a(r.k)},this.value)"></td></tr>`;
        if(r.state==='done'&&afterDay(d,M))h+=asRow(d,r,ed)}
      if(r.state==='cur'){const R=rollHTML(d,r,ed);h+=`<tr class="lv-curx"><td colspan="8">${r.scene?'':stepsHTML(d,r,ed)}${r.scene||!ed?'':`<div class="lv-stl"><span class="lv-lnk" onclick="GroveLive.stpOpen(${a(r.k)})">Step times</span></div>`}<div class="lv-rollrow">${r.scene?'':R.btn}${r.rolling&&ed?`<span class="lv-lnk lv-unr" onclick="GroveLive.unroll(${d},${a(r.k)})">Cancel Roll</span>`:''}<div class="lv-tl">${R.log}</div><span style="flex:1"></span>
        ${r.scene?'':(menu&&menu.k===r.k+'#tc'?`<span class="lv-tcin">Takes <input type="number" min="0" value="${r.tc}" onchange="GroveLive.tc(${d},${a(r.k)},this.value)" aria-label="Takes"></span>`:`<span class="lv-lnk" onclick="GroveLive.typeTakes(${a(r.k)})">Type takes instead</span>`)}
        ${ed?`<button class="lv-b or big" onclick="GroveLive.done(${d},${a(r.k)})">Done</button>`:''}</div></td></tr>`}}
    return h+'</tbody></table>'}
  function menuHTML(d,M,r){const k=r.k;const mode=menu.mode;
    if(mode==='pri')return `<div class="lv-menu">${['E','W','I'].map(p=>`<div class="${r.pri===p?'on':''}" onclick="GroveLive.setPri(${d},${a(k)},'${p}')">${PRI[p]}</div>`).join('')}</div>`;
    if(mode==='abs'||mode==='mrg'){const L=M.rows.filter(x=>!x.ban&&x.k!==k&&x.state!=='gone'&&x.state!=='done'&&!x.scene&&x.sh&&r.sh&&String(x.sh.sc)===String(r.sh.sc));
      return `<div class="lv-menu"><div class="lv-mh">${mode==='abs'?`Absorb into ${e(r.name)}`:`Merge with ${e(r.name)}`}</div>${L.length?L.map(x=>`<div onclick="GroveLive.${mode==='abs'?'absorb':'merge'}(${d},${a(k)},${a(x.k)})">${e(x.name)} · ${e((x.sh.act||'').slice(0,40))}</div>`).join(''):'<div class="lv-mx">No other shot of this scene is left to do</div>'}</div>`}
    if(r.ban)return `<div class="lv-menu"><div onclick="GroveLive.banEdit(${d},${a(k)})">Clear its times</div>${/^WRAP|CREW CALL/i.test(r.label)?'':`<div onclick="GroveLive.banDel(${d},${a(k)})">Remove from today</div>`}</div>`;
    if(r.state==='gone')return `<div class="lv-menu"><div onclick="GroveLive.restore(${d},${a(k)})">Bring back</div>${r.st.ns?`<div onclick="GroveLive.ns(${d},${a(k)},'${r.st.ns==='cut'?'need':'cut'}')">${r.st.ns==='cut'?'Still needed instead':'Cut from the film instead'}</div>`:''}</div>`;
    const L=(r.state==='next'?[[`GroveLive.start(${d},${a(k)})`,'Start']]:[]).concat([[`GroveLive.rename(${d},${a(k)})`,'Rename'],[`GroveLive.addOpen(${a(k)})`,`Add a shot after ${e(r.name)}`]]);
    if(!r.scene&&r.state!=='done'){L.push([`GroveLive.menu(${a(k)},null,'abs')`,`Absorb another shot into ${e(r.name)}…`],[`GroveLive.menu(${a(k)},null,'mrg')`,'Merge with another shot…'])}
    if(r.from&&r.state!=='done'&&!GroveTakes.data(d).tk.some(t=>t.s===k&&!t.rm))L.push([`GroveLive.unmerge(${d},${a(k)})`,'Undo the merge']);
    if(!r.scene&&(r.state==='done'||r.state==='cur'))L.push([`GroveLive.stpOpen(${a(k)})`,'Step times…']);
    if(r.state!=='done')L.push([`GroveLive.nsOpen(${a(k)})`,'Not shot…']);else L.push([`GroveLive.undone(${d},${a(k)})`,'Not done yet']);
    return `<div class="lv-menu">${L.map(([f,l])=>`<div onclick="${f}">${l}</div>`).join('')}</div>`}
  function routeList(d,M,ed,R){const prod=isProducer();
    const one=r=>{const open=!!rOpen[r.key]||R.length===1;const cost=(r.cost||[]).map(c=>c.txt?c.txt:`${e(c.name)} not shot: <b>${c.ns==='cut'?'Cut from the film':'Still needed'}</b> ${ed?`<span class="lv-lnk" onclick="GroveLive.rns('${r.key}',${a(c.k)},'${c.ns==='cut'?'need':'cut'}')">change</span>`:''}`).join('<br>');
      const w=r.later?r.warn.map(x=>`<div class="lv-c">${x}</div>`).join(''):'';
      return `<div class="lv-rt"><div class="lv-rh" onclick="GroveLive.rtog('${r.key}')"><span class="lv-n"><span class="lv-chev">${open?'▾':'▸'}</span>${e(r.name)}</span>${r.on&&!r.later?'<span class="lv-back">Back on time</span>':''}<span class="lv-s ${r.later?'o':''}">${r.later?(prod?'':'needs approval'):'saves '+dur(r.save)}</span></div>
        ${open?`<div class="lv-rb"><div class="lv-d">${r.desc} · est. wrap <b>${clk(r.wrap)}</b></div>${cost?`<div class="lv-c">${cost}</div>`:''}${w}
        ${ed?`<div class="lv-f">${r.later?(prod?`<button class="lv-b or" onclick="GroveLive.approveNow(${d})">Approve ${clk(r.wrap)}</button>`:(M.o.req&&M.o.req.st==='wait'?'<span class="lv-c">Waiting for the producer</span>':`<button class="lv-b" onclick="GroveLive.request(${d})">Request</button>`)):`<button class="lv-b bk" onclick="GroveLive.use(${d},${a(r.key)})">Use</button>`}</div>`:''}</div>`:''}</div>`};
    return R.map(one).join('')}
  function routesHTML(d,M,ed){const R=routes(M);if(!R.length)return '';
    return `<div class="lv-card"><h3 onclick="GroveLive.rcard()"><span><span class="lv-chev">${rCard?'▾':'▸'}</span>Get back on time</span><span class="lv-hs">${dur(M.behind)} · ${plural(R.length,'route')}</span></h3>${rCard?`<div class="lv-cb">${routeList(d,M,ed,R)}</div>`:''}</div>`}
  function apprHTML(d,M,ed){const q=M.o.req;if(q&&q.st==='no'&&M.o.tgt==null)return `<div class="lv-appr"><div class="lv-ah">${e(wraps(d)[0]||'')}</div></div>`;if(!q||q.st!=='wait')return M.o.tgt!=null?`<div class="lv-appr ok"><div class="lv-ah">Later wrap approved · ${clk(M.o.tgt)}</div>${ed&&isProducer()?`<span class="lv-lnk" onclick="GroveLive.clearTgt(${d})">Back to the planned wrap</span>`:''}</div>`:'';
    return `<div class="lv-appr"><div class="lv-ah">Later wrap requested · ${clk(q.wrap)}</div><div class="lv-am">${reqName(q)?'By '+e(reqName(q))+' · ':''}keeps every shot</div>
      ${ed?(isProducer()?`<div class="lv-f"><button class="lv-b or" onclick="GroveLive.approve(${d},true)">Approve</button><button class="lv-b" onclick="GroveLive.approve(${d},false)">Deny</button></div>`:q.by===uid()?`<span class="lv-lnk" onclick="GroveLive.approve(${d},false)">Cancel the request</span>`:''):''}</div>`}
  function extrasFit(M){if(!M||M.behind>=0)return [];const sp=-M.behind;const X=prio().prx;const used=new Set(M.rows.filter(r=>r.ex||(M.o.sh[r.k]||{}).ex).map(r=>(M.o.sh[r.k]||{}).ex));
    const scs=new Set(M.rows.filter(r=>!r.ban&&r.sh).map(r=>String(r.sh.sc)));
    return Object.values(X).filter(x=>scs.has(String(x.sc))&&!used.has(x.id)).map(x=>({x,est:estNew(x)})).filter(y=>y.est<=sp)}
  function aheadHTML(d,M,ed){const L=extrasFit(M);if(!L.length)return '';const after=sc=>{const r=[...M.rows].reverse().find(r=>!r.ban&&r.sh&&String(r.sh.sc)===String(sc)&&r.state!=='gone');return r};
    return `<div class="lv-card"><h3><span>${dur(-M.behind)} ahead · If time</span><span class="lv-hs">${plural(L.length,'shot')} fit${L.length===1?'s':''}</span></h3><div class="lv-cb">${L.map(({x,est})=>{const af=after(x.sc);
      return `<div class="lv-rt"><div class="lv-rh"><span class="lv-n">${e(shotNm(x))} · ${e(x.act||'')}</span><span class="lv-s">${dur(est)}</span></div><div class="lv-rb"><div class="lv-d">The director's extra · not on the Shot List</div>${ed?`<div class="lv-f"><button class="lv-b bk" onclick="GroveLive.addExtra(${d},${a(x.id)})">Add${af?' after '+e(af.name):''}</button></div>`:''}</div></div>`}).join('')}</div></div>`}
  const sceneOwed=(sc,d)=>{const s=S[sc]||{};return {k:'sc:'+sc,d,name:'Sc '+sc,sh:{sc:String(sc),act:s.syn||'',cast:(s.cast||[]).slice(),scene:true},pri:null,scene:true}};
  // a scene is taken care of once it's on a later day of the Schedule, or was shot on one (shot = only that)
  function sceneBack(sc,d,shot){sc=String(sc);const ix=days();for(const k of ix){if(k<=d)continue;if(!shot&&(dayBoard()[k]||[]).some(r=>r.t==='STRIP'&&String(r.sc)===sc))return true;
      try{const A=window.GroveDPR&&GroveDPR.filed(k)?GroveDPR.answers(k):null;if(A&&(A.rows.some(r=>r.sc===sc&&r.st==='Shot')||A.add.some(r=>r.sc===sc)))return true}catch(x){}}return !S[sc]||!!S[sc].cut}
  function owedOpen(){const out=[];const h=H();if(!h)return out;const O=SEQ.owed||{};
    const later=(k,d)=>{for(const r of h.all('live')){const dd=+String(r.id).split('~').pop();if(dd===d||!r.d)continue;const o=r.d;if((o.rows||[]).includes(k)&&!((o.st||{})[k]||{}).ns)return true}
      try{if(typeof seqSched==='function'&&seqSched(k).some(x=>x!==d&&(DAYS[x]||{}).iso>(DAYS[d]||{}).iso))return true}catch(x){}return false};
    for(const r of h.all('live')){const d=+String(r.id).split('~').pop();const o=r.d;if(!o||!DAYS[d])continue;const P={};((o.plan||{}).rows||[]).forEach(x=>P[x.k]=x);
      for(const k in o.st||{}){if((o.st[k]||{}).ns!=='need'||O[k]||later(k,d))continue;const full=Object.assign(blank(),clone(o));const sh=shotOf(full,k,P);if(!sh)continue;if(sh.scene){if(!sceneBack(sh.sc,d))out.push(sceneOwed(sh.sc,d));continue}
        out.push({k,d,name:nameOf(full,k,P),sh,pri:priOf(full,k,P),live:!!(o.sh||{})[k]})}}
    // SY16: what the Script Supervisor's Log says wasn't shot is owed too, tracked day or not: the scene's shots, or the scene itself where it has none
    const have=new Set(out.map(x=>x.k));for(const d of days()){const iso=(DAYS[d]||{}).iso;if(iso&&iso>todayIso())continue;let L=[];try{L=(window.GroveDPR?GroveDPR.scStat(d):[]).filter(r=>r.counted&&(r.st==='Not shot'||r.st==='Part'))}catch(x){}if(!L.length)continue;
      const o=has(d)?rec(d):blank();const pl=(o.plan||planOf(d)||{}).rows||[];const P={};pl.forEach(x=>P[x.k]=x);const tk=GroveTakes.list(h,d);
      for(const r of L){const R=pl.filter(x=>x.kind==='SHOT'&&String(x.sc)===String(r.sc));const Q=R.filter(x=>!x.scene);
        for(const x of Q){const k=x.k,st=o.st[k]||{};if(have.has(k)||O[k]||!SEQ.shots[k]||st.ns||st.abs||st.mrg)continue;if(r.st==='Part'&&(st.f!=null||tk.some(t=>t.s===k)))continue;if(later(k,d)||sceneBack(r.sc,d,true))continue;have.add(k);out.push({k,d,name:nameOf(o,k,P),sh:SEQ.shots[k],pri:priOf(o,k,P),live:false})}
        if(!Q.length&&!have.has('sc:'+r.sc)&&!sceneBack(r.sc,d)){have.add('sc:'+r.sc);out.push(sceneOwed(r.sc,d))}}}
    return out.sort((x,y)=>scCmp(x.sh.sc,y.sh.sc)||x.name.localeCompare(y.name,undefined,{numeric:true}))}
  function addPopHTML(d,M){const ow=owedOpen().filter(x=>x.d!==d&&!x.scene);const scs=[...new Set(M.rows.filter(r=>!r.ban&&r.sh&&!r.scene).map(r=>String(r.sh.sc)))];
    return `<div class="lv-pop">${ow.length?`<div class="lv-ph">Owed · still needed</div>${ow.map(x=>`<div class="lv-pr">${SW(x.sh.sc)}<b>${e(x.name)}</b><span class="lv-pa">${e(x.sh.act||'')}<br><span class="lv-sm">Not shot ${e(dayLabel(x.d).split(' · ')[0])}</span></span>${P_(x.pri)}<button class="lv-b bk" onclick="GroveLive.addOwed(${d},${a(x.k)},${x.d})">Add</button></div>`).join('')}`:''}
      <div class="lv-ph">New Shot</div>${scs.map(sc=>`<div class="lv-pr"><span class="lv-pa"><b>Sc ${e(sc)} · next letter ${e(scBase(sc)+nextLetter(sc))}</b></span><button class="lv-b" onclick="GroveLive.addOpen(null,${a(sc)})">Add</button></div>`).join('')}
      <div class="lv-pr"><span class="lv-pa"><select class="lv-sel" onchange="if(this.value)GroveLive.addOpen(null,this.value)"><option value="">Another scene…</option>${Object.keys(S).sort(scCmp).filter(x=>!scs.includes(String(x))).map(x=>`<option value="${e(x)}">Sc ${e(x)}${S[x].set?' · '+e(S[x].set):''}</option>`).join('')}</select></span></div></div>`}
  function dlgHTML(d,M){if(!dlg)return '';
    if(dlg.t==='ns'){const r=M.rows.find(x=>x.k===dlg.k);if(!r)return '';const v=dlg.v||(r.pri==='I'?'cut':'need');
      return `<div class="lv-modal" onclick="if(event.target===this)GroveLive.dlgClose()"><div class="lv-dlg"><h3>${e(r.name)} not shot${(r.takes||[]).length?` · ${plural(r.takes.length,'Take')}`:''}</h3>
        <div class="lv-opt ${v==='need'?'on':''}" onclick="GroveLive.dlgSet('v','need')"><span class="lv-rad"></span><div><b>Still needed</b><span>Goes on the Owed list · DPR: Not shot</span></div></div>
        <div class="lv-opt ${v==='cut'?'on':''}" onclick="GroveLive.dlgSet('v','cut')"><span class="lv-rad"></span><div><b>Cut from the film</b><span>DPR: Omitted</span></div></div>
        <div class="lv-df"><button class="lv-b" onclick="GroveLive.dlgClose()">Cancel</button><button class="lv-b or" onclick="GroveLive.ns(${d},${a(r.k)},'${v}')">Not shot</button></div></div></div>`}
    if(dlg.t==='add'){const sc=dlg.sc;return `<div class="lv-modal" onclick="if(event.target===this)GroveLive.dlgClose()"><div class="lv-dlg"><h3>New Shot · ${e(scBase(sc)+nextLetter(sc))}</h3>
        <label class="lv-fl">Action on screen<input id="lvAct" value="${e(dlg.act||'')}" oninput="GroveLive.dlgSet('act',this.value,1)" onkeydown="if(event.key==='Enter')GroveLive.addShot(${d})"></label>
        <label class="lv-fl">Priority<span class="lv-seg">${['E','W','I'].map(p=>`<span class="${(dlg.pri||'W')===p?'on':''}" onclick="GroveLive.dlgSet('pri','${p}')">${PRI[p]}</span>`).join('')}</span></label>
        <div class="lv-df"><button class="lv-b" onclick="GroveLive.dlgClose()">Cancel</button><button class="lv-b or" onclick="GroveLive.addShot(${d})">Add ${dlg.after?'after '+e(nameOf(M.o,dlg.after,M.P)):'shot'}</button></div></div></div>`}
    if(dlg.t==='ren'){return `<div class="lv-modal" onclick="if(event.target===this)GroveLive.dlgClose()"><div class="lv-dlg"><h3>Rename ${e(nameOf(M.o,dlg.k,M.P))}</h3>
        <label class="lv-fl">Shot name<input id="lvRen" value="${e(dlg.v||nameOf(M.o,dlg.k,M.P))}" oninput="GroveLive.dlgSet('v',this.value,1)" onkeydown="if(event.key==='Enter')GroveLive.renameGo(${d})"></label>
        <div class="lv-df"><button class="lv-b" onclick="GroveLive.dlgClose()">Cancel</button><button class="lv-b or" onclick="GroveLive.renameGo(${d})">Rename</button></div></div></div>`}
    if(dlg.t==='stp'){const r=M.rows.find(x=>x.k===dlg.k);if(!r)return '';const S_=r.st.stp||{};const NM=[['r','Rig change'],['b','Blocking'],['l','Lighting'],['h','Rehearsal']];
      const rows=NM.map(([x,l])=>{const z=S_[x];if(!z)return '';const L=stretches(z);return `<div class="lv-sth">${l}</div>`+L.map((g,i)=>`<div class="lv-sx"><input class="${bad[bKey(d,r.k,x,i,0)]!=null?'lv-bad':''}" value="${e(bad[bKey(d,r.k,x,i,0)]??clk(g[0]))}" aria-label="${l} start" onchange="GroveLive.stpT(${d},${a(r.k)},'${x}',${i},0,this.value)"><span>to</span><input class="${bad[bKey(d,r.k,x,i,1)]!=null?'lv-bad':''}" value="${e(bad[bKey(d,r.k,x,i,1)]??(g[1]==null?'':clk(g[1])))}" placeholder="${isToday(d)?'now':'end'}" aria-label="${l} end" onchange="GroveLive.stpT(${d},${a(r.k)},'${x}',${i},1,this.value)"><span class="lv-sl">${g[1]!=null?e(dur(g[1]-g[0])):''}</span><button class="lv-x" aria-label="Remove this stretch" onclick="GroveLive.stpDel(${d},${a(r.k)},'${x}',${i})">×</button></div>`).join('')}).join('');
      return `<div class="lv-modal" onclick="if(event.target===this)GroveLive.dlgClose()"><div class="lv-dlg"><h3>Step times · ${e(r.name)}</h3><div class="lv-stb">${rows||'<div class="lv-c">No steps were tapped on this shot.</div>'}</div><div class="lv-df"><button class="lv-b" onclick="GroveLive.dlgClose()">Close</button></div></div></div>`}
    if(dlg.t==='ban'){return `<div class="lv-modal" onclick="if(event.target===this)GroveLive.dlgClose()"><div class="lv-dlg"><h3>New Banner</h3>
        <label class="lv-fl">Label<input id="lvBan" value="${e(dlg.label||'')}" placeholder="e.g. COMPANY MOVE" oninput="GroveLive.dlgSet('label',this.value,1)"></label>
        <label class="lv-fl">Minutes<input type="number" min="0" value="${e(dlg.min??15)}" oninput="GroveLive.dlgSet('min',this.value,1)"></label>
        <div class="lv-df"><button class="lv-b" onclick="GroveLive.dlgClose()">Cancel</button><button class="lv-b or" onclick="GroveLive.banAdd(${d})">Add after the current shot</button></div></div></div>`}
    return ''}
  function todayHTML(){if(!dayOk())return `<div class="lv-wrap"><h1>Today</h1><div class="lv-empty">No shoot days yet. Build the Schedule first.</div></div>`;
    const d=day;const M=model(d);const ed=can('live');
    const sel=`<select class="btn lv-day" onchange="GroveLive.day(this.value)">${days().map(k=>`<option value="${k}" ${k===d?'selected':''}>${e(dayLabel(k))}${isToday(k)?' · today':''}</option>`).join('')}</select>`;
    if(!M)return `<div class="lv-wrap"><h1>Today${isToday(d)?'<span class="lv-live"><span class="lv-dot"></span>LIVE</span>':''}</h1><div class="lv-bar">${sel}</div><div class="lv-empty">Nothing is scheduled on this day yet.</div></div>`;
    if(phone())return phoneHTML(d,M,ed,sel);
    const W=warnings(M);
    const aft=afterDay(d,M);
    return `<div class="lv-wrap"><h1>Today${isToday(d)?'<span class="lv-live"><span class="lv-dot"></span>LIVE</span>':''}${iBtn('how','How to use the Day Tracker')}</h1>
      <div class="lv-bar">${sel}${ed?`<span style="position:relative"><button class="lv-b or" onclick="GroveLive.pop(event)">+ Shot</button>${pop?addPopHTML(d,M):''}</span><button class="lv-b" onclick="GroveLive.banOpen()">+ Banner</button>`:''}<button class="lv-b${scr?' bk':''}" onclick="GroveLive.script()">Script</button></div>
      ${head(M)}${W.map(w=>`<div class="lv-warn"><span class="lv-dot"></span><span>${w}</span></div>`).join('')}
      <div class="lv-grid${scr?' scr':''}"><div>${tableHTML(d,M,ed)}${aft?`<label class="lv-dn">Day note<textarea id="lvDn" ${ed?'':'disabled'} rows="3" onchange="GroveLive.dayNote(${d},this.value)">${e(M.o.dn||'')}</textarea></label>`:''}</div><div>${scr?scriptHTML(d,M):''}${planCard(d,M,ed)}${apprHTML(d,M,ed)}${aheadHTML(d,M,ed)}${routesHTML(d,M,ed)}${castHTML(M)}</div></div>${dlgHTML(d,M)}</div>`}
  // the phone: one compact status bar, the shot being shot, then what's next (site chrome slimmed in CSS)
  function phoneHTML(d,M,ed,sel){const W=warnings(M);const c=M.cur;const R=routes(M);const ks=days();
    const st=M.any?(Math.abs(M.behind)<1?'<span class="lv-ontime">On time</span>':M.behind<0?`<span class="lv-ahead">${dur(-M.behind)} ahead</span>`:`<span class="lv-behind">${dur(M.behind)} behind</span>`):'';
    let card='';
    if(c&&!c.ban){const RR=rollHTML(d,c,ed,true);
      card=`<div class="lv-pc2" data-lk="${e(c.k)}"><div class="lv-pt"><span class="lv-pn">${SW(c.sh?c.sh.sc:'')}${e(c.name)}${LT(c.sh)}</span>${P_(c.pri)}</div>
        ${c.from?`<div><span class="lv-tag m" style="margin:2px 0 0">${c.from.map(k=>e(nameOf(M.o,k,M.P))).join(' + ')}</span></div>`:''}
        <div class="lv-pact">${e(c.sh?c.sh.act:'')}</div><div class="lv-now">Started ${clk(c.st.s)} · est. done ${clk(c.f)}</div>
        ${c.scene?'':stepsHTML(d,c,ed,true)}${c.scene||!ed?'':`<div class="lv-stl"><span class="lv-lnk" onclick="GroveLive.stpOpen(${a(c.k)})">Step times</span></div>`}
        ${c.scene?'':`<div class="lv-ptk"><span><b>${c.tc}</b> ${c.tc===1?'take':'takes'}${c.tp!=null?` <span class="${c.tc>c.tp?'lv-red':''}">of ${c.tp}</span>`:''}</span>${c.rolling?`<span class="lv-red">Take ${c.tc+1} · <i class="lv-rs" data-at="${c.rolling}">${secs((Date.now()-c.rolling)/1000)}</i></span>`:''}</div>${RR.btn}${c.rolling&&ed?`<div class="lv-stl"><span class="lv-lnk lv-unr" onclick="GroveLive.unroll(${d},${a(c.k)})">Cancel Roll</span></div>`:''}${c.takes.some(t=>t.len!=null)?`<div class="lv-tl lv-ptl">${rollHTML(d,Object.assign({},c,{rolling:null}),ed).log}</div>`:''}`}
        <div class="lv-pbtn">${ed?`<button class="lv-b or big" onclick="GroveLive.done(${d},${a(c.k)})">Done</button>`:''}</div>
        <div class="lv-pf">${c.scene?'<span></span>':(menu&&menu.k===c.k+'#tc'?`<span class="lv-tcin">Takes <input type="number" min="0" value="${c.tc}" onchange="GroveLive.tc(${d},${a(c.k)},this.value)" aria-label="Takes"></span>`:`<span class="lv-lnk" onclick="GroveLive.typeTakes(${a(c.k)})">Type takes instead</span>`)}<span style="position:relative"><span class="lv-lnk" onclick="GroveLive.menu(${a(c.k)},event)">More</span>${menu&&menu.k===c.k?menuHTML(d,M,c):''}</span></div></div>`}
    else if(c&&c.ban)card=`<div class="lv-pc2"><div class="lv-pt"><span class="lv-pn">${e(c.label)}</span></div><div class="lv-now">Started ${clk(c.st.s)} · est. ${clk(c.f)}</div>${ed?`<div class="lv-pbtn"><button class="lv-b or big" onclick="GroveLive.banGo(${d},${a(c.k)},'f')">Finish</button></div>`:''}</div>`;
    const up=M.rows.filter(r=>r.state==='next');
    return `<div class="lv-wrap lv-phone">
      <div class="lv-sbar"><div class="lv-pl1"><span class="lv-pday">Day ${ks.indexOf(d)+1} of ${ks.length}</span>${isToday(d)?'<span class="lv-live"><span class="lv-dot"></span>LIVE</span>':''}<span style="flex:1"></span>${st}</div>
        <div class="lv-pl2"><span><span class="lv-k">Est. wrap</span><span class="lv-v">${clk(M.camEst)}</span></span><span><span class="lv-k">Shots</span><span class="lv-v">${M.done}/${M.count}</span></span>${mealDue(M)?`<span><span class="lv-k">Meal Due</span><span class="lv-v">${clk(mealDue(M))}</span></span>`:''}</div></div>
      <div class="lv-prow">${sel}${ed?`<span style="position:relative"><button class="lv-b or" onclick="GroveLive.pop(event)">+ Shot</button></span>`:''}<button class="lv-b${scr?' bk':''}" onclick="GroveLive.script()">Script</button>${iBtn('how','How to use the Day Tracker')}</div>${scr?`<div class="lv-modal lv-sheet" onclick="if(event.target===this)GroveLive.script()">${scriptHTML(d,M,true)}</div>`:''}${pop?`<div class="lv-ppop">${addPopHTML(d,M)}</div>`:''}
      ${W.map(w=>`<div class="lv-warn lv-pw"><span class="lv-dot"></span><span>${w}</span></div>`).join('')}${planCard(d,M,ed)?`<div class="lv-pm">${planCard(d,M,ed)}</div>`:''}${apprHTML(d,M,ed)?`<div class="lv-pm">${apprHTML(d,M,ed)}</div>`:''}
      ${card}
      ${R.length?`<div class="lv-card lv-pm"><h3 onclick="GroveLive.rcard()"><span><span class="lv-chev">${rCard?'▾':'▸'}</span>Get back on time</span><span class="lv-hs">${plural(R.length,'route')}</span></h3>${rCard?`<div class="lv-cb">${routeList(d,M,ed,R)}</div>`:''}</div>`:''}
      ${aheadHTML(d,M,ed)?`<div class="lv-pm">${aheadHTML(d,M,ed)}</div>`:''}
      <div class="lv-uh">Up next</div>${up.map(r=>r.ban?`<div class="lv-urow ban"><span>${e(r.label)}</span><span>${!M.cur&&r===M.next&&ed?`<button class="lv-b" onclick="GroveLive.banGo(${d},${a(r.k)},'s')">Start</button> `:''}${clk(r.s)}</span></div>`:
        `<div class="lv-urow" data-lk="${e(r.k)}">${SW(r.sh?r.sh.sc:'')}<b>${e(r.name)}</b>${LT(r.sh)}<span class="lv-ua">${e(r.sh?r.sh.act:'')}</span>${!M.cur&&r===M.next&&ed?`<button class="lv-b" onclick="GroveLive.start(${d},${a(r.k)})">Start</button>`:`<span class="lv-ut ${r.p&&r.s>r.ps+0.5?'lv-red':''}">${clk(r.s)}</span>`}${ed?`<span class="lv-mw"><span class="lv-more" role="button" aria-label="${e(r.name)}" onclick="GroveLive.menu(${a(r.k)},event)">⋯</span>${menu&&menu.k===r.k?menuHTML(d,M,r):''}</span>`:''}</div>`).join('')||'<div class="lv-urow">Nothing left today</div>'}${castHTML(M)?`<div class="lv-pm" style="margin-top:14px">${castHTML(M)}</div>`:''}
      ${dlgHTML(d,M)}</div>`}

  // ---------- Past days
  function pastHTML(){const L=days().filter(k=>has(k));
    if(!L.length)return `<div class="lv-wrap"><h1>Past Days</h1><div class="lv-empty">No tracked days yet.</div></div>`;
    return `<div class="lv-wrap" style="max-width:1000px"><h1>Past Days</h1><table class="lv-t"><thead><tr><th>Day</th><th class="r">Shots</th><th class="r">Not Shot</th><th class="r">Camera Wrap</th><th class="r">Planned</th><th class="r"></th><th style="width:90px"></th></tr></thead><tbody>${L.map(k=>{const M=modelF(k);if(!M)return '';const ns=M.rows.filter(r=>r.gone==='ns').length;const fin=M.rows.every(r=>r.state==='done'||r.state==='gone');
      return `<tr><td><b>${e(dayLabel(k))}</b>${isToday(k)?' · today':''}</td><td class="r">${M.done} of ${M.count}</td><td class="r">${ns||'—'}</td><td class="r">${clk(M.camEst)}${fin?'':' est.'}</td><td class="r">${clk(M.camPlan)}</td><td class="r ${M.camEst-M.camPlan>0.5?'lv-red':M.camEst-M.camPlan<-0.5?'lv-grn':''}" style="font-weight:900">${Math.abs(M.camEst-M.camPlan)<1?'on time':(M.camEst>M.camPlan?'+':'−')+dur(Math.abs(M.camEst-M.camPlan))}</td><td><button class="lv-b" onclick="GroveLive.openDay(${k})">Open</button></td></tr>`}).join('')}</tbody></table></div>`}

  // ---------- Pace: what is eating time, what is going faster
  function paceData(scope){const ks=days().filter(k=>has(k)&&(scope==='all'||k===day));const cat={};const add=(n,sub,act,est)=>{const c=cat[n]||(cat[n]={n,sub:new Set(),a:0,e:0,noE:est==null,cnt:0});c.a+=act;if(est!=null){c.e+=est;c.noE=false}c.cnt++;if(sub)c.sub.add(sub)};
    const scn={};const typ={};const fit={tk:[],reset:[],light:{},block:{},reh:{},rig:{}};let behindAt=null;
    for(const k of ks){const M=modelF(k);if(!M)continue;let prevF=null;
      for(const r of M.rows){if(r.state==='gone')continue;
        if(r.state!=='done'){prevF=null;continue}
        if(prevF!=null&&r.s-prevF>0.5&&!r.ban)add('Between shots',null,r.s-prevF,null);prevF=r.f;const act=r.f-r.s;
        if(r.ban){const n=/MEAL|LUNCH/i.test(r.label)?'Meals':r.move?'Moves':/^WRAP/i.test(r.label)?'Wrap':/CREW CALL/i.test(r.label)?'Crew call & set up':'Other banners';add(n,null,act,r.p?r.p.pt:null);continue}
        if(r.scene){add('Scenes, not broken into shots',null,act,r.p?r.p.pt:null);continue}
        const p=r.p;const sh=r.sh||{};const x=(scn[sh.sc]=scn[sh.sc]||{sc:sh.sc,a:0,e:0,n:0,of:0});x.a+=act;x.e+=p?p.pt:0;x.n++;
        if(!p){add(r.add||r.ex?'Added shots':'Owed shots',r.name,act,null);continue}
        const v=p.v||{};const T=r.takes.filter(t=>t.t!=null);const st=r.st.stp||{};
        if(T.length){const fr=T[0].t;const setup=Math.max(0,fr-r.s);let tapped=0,tE=0;const used=[];
          const SG={};for(const q of ['r','b','l','h'])if(st[q]&&st[q].f!=null)SG[q]=segs(st[q]);tapped=segLen(union(Object.values(SG).flat()));
          const NM={r:'Rig changes',b:'Blocking',l:'Lighting',h:'Rehearsal'};
          for(const [s_,l,vk] of [['r','Rig changes','r'],['b','Blocking','b'],['l','Lighting','l'],['h','Rehearsal','h']]){const z=st[s_];if(!z||z.f==null)continue;const m=segLen(SG[s_]);
            for(const q in SG){if(q===s_)continue;const ov=inter(SG[s_],union(SG[q]));if(ov>0.05){const c=cat[l]||(cat[l]={n:l,sub:new Set(),a:0,e:0,noE:true,cnt:0});c.ov=c.ov||{};c.ov[NM[q]]=(c.ov[NM[q]]||0)+ov}}
            // a rig change counts only when it was tapped, against that rig's minutes on the Timing page
            const AS=asOf(r);const est=s_==='r'?(+SEQ.rigs[AS.rg]||+v.r||0):(+v[vk]||0);tE+=est;used.push(vk);add(l,null,m,est,r.name);
            if(s_==='r'){const rg=AS.rg||'Other';(fit.rig[rg]=fit.rig[rg]||[]).push(m)}
            if(s_==='l'&&AS.lk){const lk=AS.lk.replace('|N','N');(fit.light[lk]=fit.light[lk]||[]).push(m)}if(s_==='b')(fit.block[p.cat]=fit.block[p.cat]||[]).push(m);if(s_==='h')(fit.reh[p.cat]=fit.reh[p.cat]||[]).push(Math.max(0,m-(p.mv||0)))}
          const restE=['b','l','r','h'].filter(z=>!used.includes(z)).reduce((s,z)=>s+(+v[z]||0),0);
          if(setup-tapped>0.5||!used.length){add('Setup, steps not tapped',null,Math.max(0,setup-tapped),restE);if(r.st.nt){const c=cat['Setup, steps not tapped'];(c.notes=c.notes||[]).push({d:k,name:r.name,m:Math.max(0,setup-tapped),nt:r.st.nt})}}
          const lens=T.filter(t=>t.len!=null);const tAct=lens.reduce((s,t)=>s+t.len/60,0);const tE2=(p.tk||0)*(ln(sh)+roll());add('Takes',null,tAct,tE2);{const c=cat['Takes'];c.tn=(c.tn||0)+r.tc;c.tpn=(c.tpn||0)+(r.tp!=null?r.tp:(p.tk||0))}
          add('Resets',null,Math.max(0,(r.f-fr)-tAct),Math.max(0,(+v.k||0)-tE2));
          for(let i=1;i<lens.length;i++){const g=lens[i].t-(lens[i-1].t+lens[i-1].len/60);if(g>0&&g<30)fit.reset.push(g)}}
        else add('Shots with no timed takes',null,act,p.pt);
        if(!sh.tk&&sh.tk!==0)fit.tk.push(r.tc);
        const ty=(asOf(r).ty||'').split(',')[0].trim()||'Other';const y=typ[ty]=typ[ty]||{n:0,su:[],sue:[],tk:[],tke:[],len:[],rs:[]};y.n++;
        if(T.length){y.su.push(Math.max(0,T[0].t-r.s));y.sue.push((+v.b||0)+(+v.l||0)+(+v.r||0)+(+v.h||0))}y.tk.push(r.tc);y.tke.push(p.tk||0);T.filter(t=>t.len!=null).forEach(t=>y.len.push(t.len));
        for(let i=1;i<T.length;i++)if(T[i-1].len!=null){const g=T[i].t-(T[i-1].t+T[i-1].len/60);if(g>0&&g<30)y.rs.push(g)}}
      if(k===day&&isToday(k)&&M.cur){const p=M.cur.p;if(p)behindAt={m:Math.round(M.cur.s-p.ps),t:M.cur.s}}
      for(const r of M.rows)if(!r.ban&&r.sh&&scn[r.sh.sc]&&r.state!=='gone')scn[r.sh.sc].of++}
    const dn=ks.map(k=>({k,t:(rec(k).dn||'').trim()})).filter(x=>x.t);
    return {ks,dn,cat:Object.values(cat),scn:Object.values(scn).sort((x,y)=>scCmp(x.sc,y.sc)),typ,fit,behindAt}}
  const avg=L=>L.length?L.reduce((s,x)=>s+x,0)/L.length:null;
  function fits(){const F=paceData('all').fit;const out=[];const T=SEQ.t;const N=3;
    const tk=avg(F.tk);const tkD=defTk();if(F.tk.length>=N&&Math.abs(tk-tkD)>=0.5)out.push({id:'tk',l:'Takes per shot',from:`${tkD}`,to:`${tk.toFixed(1)} average`,n:F.tk.length,v:Math.round(tk)});
    const rs=avg(F.reset);const rD=SEQ.reset.Normal;if(F.reset.length>=N&&Math.abs(rs-rD)>=0.5)out.push({id:'reset',l:'Reset Between Takes',from:dur(rD),to:`${minSec(rs)} average`,n:F.reset.length,v:Math.round(rs*2)/2});
    const LN={light:['newL','natNew','Lighting · first setup'],turn:['turn','natTurn','Lighting · turnaround'],relight:['relight','relight','Lighting · re-light'],reframe:['reframe','natReframe','Lighting · reframe'],insert:['insert','natInsert','Lighting · insert']};
    for(const k in F.light){const nat=k.endsWith('N');const base=nat?k.slice(0,-1):k;const m=LN[base];if(!m)continue;const key=nat?m[1]:m[0];const L=F.light[k];const v=avg(L);const cur=T.light[key];if(L.length>=N&&Math.abs(v-cur)>=1)out.push({id:'light:'+key,l:m[2]+(nat?' · natural':''),from:dur(cur),to:`${dur(v)} average`,n:L.length,v:Math.round(v)})}
    for(const rg in F.rig){const L=F.rig[rg];const v=avg(L);const cur=+SEQ.rigs[rg]||0;if(L.length>=N&&SEQ.rigs[rg]!=null&&Math.abs(v-cur)>=1)out.push({id:'rig:'+rg,l:'Rig change · '+rg,from:dur(cur),to:`${dur(v)} average`,n:L.length,v:Math.round(v)})}
    const CN={first:'first shot of a scene',newL:'new lighting',turn:'turnaround',reframe:'reframe',insert:'insert'};
    for(const g of ['block','reh'])for(const c in F[g]){const L=F[g][c];const v=avg(L);const cur=T[g][c];if(L.length>=N&&Math.abs(v-cur)>=1)out.push({id:g+':'+c,l:(g==='block'?'Blocking':'Rehearsal')+' · '+CN[c],from:dur(cur),to:`${dur(v)} average`,n:L.length,v:Math.round(v)})}
    return out}
  // For the next days: what the tracked days say about meals, moves and takes (averages; nothing changes by itself)
  function nextDays(){const ks=days().filter(has);const ban={Meals:[],Moves:[]};const ty={},cx={};let tn=0,tp=0,ns=0;
    for(const k of ks){const M=modelF(k);if(!M)continue;
      for(const r of M.rows){if(r.state!=='done')continue;
        if(r.ban){const n=/MEAL|LUNCH/i.test(r.label)?'Meals':r.move?'Moves':null;if(n&&r.p)ban[n].push([r.f-r.s,+r.p.pt||0]);continue}
        if(r.scene||!r.p)continue;const pl=r.tp!=null?r.tp:(r.p.tk||0);tn+=r.tc;tp+=pl;ns++;
        const t=(asOf(r).ty||'').split(',')[0].trim()||'Other';(ty[t]=ty[t]||[]).push([r.tc,pl]);
        const c=(S[(r.sh||{}).sc]||{}).pace||'D · Standard';(cx[c]=cx[c]||[]).push([r.tc,pl])}}
    const av=(L,i)=>L.reduce((s,x)=>s+x[i],0)/L.length;
    return {ban,ty,cx,tn,tp,ns,av}}
  function nextHTML(){const N=nextDays();if(!N.ns&&!N.ban.Meals.length&&!N.ban.Moves.length)return '';const av=N.av;
    const cls=(a,b,tol)=>a>b+tol?'lv-red':a<b-tol?'lv-grn':'';
    const bl=['Meals','Moves'].filter(n=>N.ban[n].length).map(n=>{const L=N.ban[n];const a=av(L,0),b=av(L,1);
      return `<div class="lv-nx"><span><b>${n==='Meals'?'Meal':'Move'} length</b><i>${plural(L.length,n==='Meals'?'meal':'move')}</i></span><span class="v ${cls(a,b,1)}">${dur(a)} average</span><span>planned ${dur(b)}</span></div>`}).join('');
    const tk=(L,lab)=>{const a=av(L,0),b=av(L,1);return `<div class="lv-nx"><span><b>${e(lab)}</b><i>${plural(L.length,'shot')}</i></span><span class="v ${cls(a,b,.25)}">${a.toFixed(1)} average</span><span>planned ${b.toFixed(1)}</span></div>`};
    const TY=Object.entries(N.ty).sort((x,y)=>y[1].length-x[1].length),CX=Object.entries(N.cx).sort((x,y)=>x[0].localeCompare(y[0]));
    return `<div class="lv-card"><h3><span>For the next days</span><span class="lv-hs">${plural(days().filter(has).length,'day')} tracked</span></h3><div class="lv-cb">
      ${N.ns?`<div class="lv-nx lv-nxt"><span><b>Takes</b><i>${plural(N.ns,'shot')}</i></span><span class="v ${cls(N.tn,N.tp,.5)}">${N.tn} taken</span><span>planned ${N.tp}</span></div>`:''}${bl}
      ${TY.length?`<div class="lv-nh">Takes per shot · by shot type</div>${TY.map(([t,L])=>tk(L,t)).join('')}`:''}
      ${CX.length?`<div class="lv-nh">Takes per shot · by scene complexity</div>${CX.map(([c,L])=>tk(L,c)).join('')}`:''}</div></div>`}
  function paceHTML(){if(paceScope==='day')day=paceDay();else dayOk();const D=paceData(paceScope);const has1=D.ks.length;const scopeL=paceScope==='all'?'All days':isToday(day)?'Today':dayLabel(day).split(' · ')[0];
    const seg=`<span class="lv-seg">${[['day',isToday(day)?'Today':dayLabel(day).split(' · ')[0]],['all','All days']].map(([k,l])=>`<span class="${paceScope===k?'on':''}" onclick="GroveLive.paceScope('${k}')">${e(l)}</span>`).join('')}</span>`;
    const sel=`<select class="btn lv-day" onchange="GroveLive.day(this.value)">${days().filter(has).map(k=>`<option value="${k}" ${k===day?'selected':''}>${e(dayLabel(k))}</option>`).join('')}</select>`;
    if(!has1)return `<div class="lv-wrap"><h1>Pace</h1><div class="lv-bar">${seg}${paceScope==='day'&&days().some(has)?sel:''}</div><div class="lv-empty">No tracked shots yet.</div></div>`;
    const over=D.cat.filter(c=>!c.noE?c.a-c.e>0.5:c.a>0.5).sort((x,y)=>(y.a-(y.noE?0:y.e))-(x.a-(x.noE?0:x.e)));
    const fast=D.cat.filter(c=>!c.noE&&c.a-c.e<-0.5).sort((x,y)=>(x.a-x.e)-(y.a-y.e));const even=D.cat.filter(c=>!over.includes(c)&&!fast.includes(c));
    const mx=Math.max(1,...D.cat.map(c=>Math.max(c.a,c.e)));
    const notes=c=>c.notes&&c.notes.length?`<div class="lv-ntl"><span class="lv-lnk" onclick="GroveLive.ntTog()">${ntOpen?'▾':'▸'} ${plural(c.notes.length,'note')}</span>${ntOpen?c.notes.map(x=>`<div class="lv-ntx"><b>${D.ks.length>1?e(dayLabel(x.d).split(' · ')[0])+' · ':''}${e(x.name)} · ${e(dur(x.m))}</b>${e(x.nt)}</div>`).join(''):''}</div>`:'';
    const row=c=>{const df=c.a-(c.noE?0:c.e);return `<div class="lv-cat${c.notes&&c.notes.length?' wn':''}"><div class="l"><b>${e(c.n)}</b>${c.ov&&Object.keys(c.ov).length?`<span>${Object.entries(c.ov).map(([n,m],i)=>`${dur(m)} ${i?'':'overlapped '}${e(n)}`).join(' · ')}</span>`:''}<span>${c.n==='Takes'&&c.tpn!=null?`${c.tn} take${c.tn===1?'':'s'} · ${c.tpn} planned · `:''}${c.n==='Between shots'?plural(c.cnt,'gap')+' · not in Timing':['Crew call & set up','Wrap','Other banners'].includes(c.n)?(c.cnt>1?plural(c.cnt,'day'):''):plural(c.cnt,c.n==='Meals'?'meal':c.n==='Moves'?'move':c.n==='Rig changes'?'change':'shot')}</span></div>
      <div class="lv-pbar">${c.noE?'':`<div class="e" style="width:${c.e/mx*100}%"></div>`}<div class="a ${df>0.5?'o':'f'}" style="width:${c.a/mx*100}%"></div></div><div class="n">${dur(c.a)}<br>${c.noE?'no est.':'est. '+dur(c.e)}</div><div class="df ${df>0.5?'lv-red':df<-0.5?'lv-grn':''}">${Math.abs(df)<0.5?'on time':(df>0?'+':'−')+dur(Math.abs(df))}</div></div>${notes(c)}`};
    const sO=over.reduce((s,c)=>s+c.a-(c.noE?0:c.e),0),sF=fast.reduce((s,c)=>s+c.a-c.e,0);
    let body;
    if(paceTab==='scene')body=D.scn.length?`<table class="lv-t" style="margin-top:8px"><thead><tr><th>Scene</th><th class="r">Shots Done</th><th class="r">Actual</th><th class="r">Est.</th><th class="r"></th></tr></thead><tbody>${D.scn.map(x=>{const df=x.a-x.e;return `<tr><td><b>Sc ${e(x.sc)}</b>${S[x.sc]&&S[x.sc].set?' · '+e(S[x.sc].set):''}</td><td class="r">${x.n} of ${x.of}</td><td class="r">${dur(x.a)}</td><td class="r">${dur(x.e)}</td><td class="r ${df>0.5?'lv-red':df<-0.5?'lv-grn':''}" style="font-weight:900">${Math.abs(df)<0.5?'on time':(df>0?'+':'−')+dur(Math.abs(df))}</td></tr>`}).join('')}</tbody></table>`:'<div class="lv-empty">No finished shots yet.</div>';
    else if(paceTab==='type'){const TY=Object.entries(D.typ);const f=(L,fn)=>L.length?fn(avg(L)):'—';
      body=TY.length?`<table class="lv-t" style="margin-top:8px"><thead><tr><th>Shot Type</th><th class="r">Shots</th><th class="r">Setup · Average</th><th class="r">Est.</th><th class="r">Takes · Average</th><th class="r">Est.</th><th class="r">Take Length · Average</th><th class="r">Reset · Average</th></tr></thead><tbody>${TY.map(([t,y])=>{const su=avg(y.su),se=avg(y.sue),tk=avg(y.tk),te=avg(y.tke);
        return `<tr><td><b>${e(t)}</b></td><td class="r">${y.n}</td><td class="r ${su!=null&&se!=null?(su>se+0.5?'lv-red':su<se-0.5?'lv-grn':''):''}" style="font-weight:900">${su!=null?dur(su):'—'}</td><td class="r">${se!=null?dur(se):'—'}</td><td class="r ${tk>te+0.25?'lv-red':tk<te-0.25?'lv-grn':''}" style="font-weight:900">${tk!=null?tk.toFixed(1):'—'}</td><td class="r">${te!=null?te.toFixed(1):'—'}</td><td class="r">${f(y.len,v=>secs(v))}</td><td class="r">${f(y.rs,v=>minSec(v))}</td></tr>`}).join('')}</tbody></table>`:'<div class="lv-empty">No finished shots yet.</div>';
      const RG=Object.entries(D.fit.rig);if(RG.length)body+=`<div class="lv-sec" style="margin-top:18px"><span>Rig changes</span><span></span></div><table class="lv-t"><thead><tr><th>Changed To</th><th class="r">Changes</th><th class="r">Average</th><th class="r">Est.</th></tr></thead><tbody>${RG.map(([rg,L])=>{const v=avg(L),es=+SEQ.rigs[rg]||0;return `<tr><td><b>${e(rg)}</b></td><td class="r">${L.length}</td><td class="r ${v>es+0.5?'lv-red':v<es-0.5?'lv-grn':''}" style="font-weight:900">${dur(v)}</td><td class="r">${dur(es)}</td></tr>`}).join('')}</tbody></table>`}
    else body=`<div class="lv-key"><span><i class="e"></i>est.</span><span><i class="o"></i>Actual, slower</span><span><i class="f"></i>Actual, faster</span></div>
      ${over.length?`<div class="lv-sec lv-red"><span>Eating time</span><span>+${dur(sO)}</span></div>${over.map(row).join('')}`:''}
      ${fast.length?`<div class="lv-sec lv-grn"><span>Going faster</span><span>${dur(sF)}</span></div>${fast.map(row).join('')}`:''}
      ${even.length?`<div class="lv-sec"><span>On time</span><span></span></div><div class="lv-even">${even.map(c=>e(c.n)+' · '+dur(c.a)).join('&nbsp;&nbsp;&nbsp;')}</div>`:''}`;
    const F=fits();const canT=can('seq');const nAll=paceData('all');nAll.ks=nAll.ks.filter(k=>{const M=model(k);return M&&M.done});const setups=nAll.ks.reduce((s,k)=>{const M=model(k);return s+(M?M.done:0)},0);
    const apply=`<div class="lv-card"><h3><span>Apply to Timing</span><span class="lv-hs">${nAll.ks.length>1?`Days ${days().indexOf(nAll.ks[0])+1}–${days().indexOf(nAll.ks[nAll.ks.length-1])+1}`:nAll.ks.length?dayLabel(nAll.ks[0]).split(' · ')[0]:''}${setups?' · '+plural(setups,'shot'):''}</span></h3><div class="lv-cb">${F.length?F.map(x=>`<div class="lv-app"><div class="h">${e(x.l)}</div><div class="v"><span>est. ${e(x.from)} → <b>${e(x.to)}</b></span>${canT?`<button class="lv-b bk" onclick="GroveLive.apply(${a(x.id)})">Apply</button>`:''}</div></div>`).join(''):'<div class="lv-c" style="padding:6px 0">The estimates match the averages so far.</div>'}</div></div>`;
    const hd=paceScope==='all'?`<h2>${D.ks.length>1?`Days ${days().indexOf(D.ks[0])+1}–${days().indexOf(D.ks[D.ks.length-1])+1}`:e(dayLabel(D.ks[0]).split(' · ')[0])}</h2><span><span class="lv-k">Eating time</span><span class="lv-v">+${dur(sO)}</span></span><span><span class="lv-k">Going faster</span><span class="lv-v">${dur(sF)}</span></span>`
      :`<h2>${e(scopeL)}${isToday(day)?' · so far':''}</h2>${D.behindAt?(D.behindAt.m>0?`<span class="lv-behind">${dur(D.behindAt.m)} behind at ${clk(D.behindAt.t)}</span>`:D.behindAt.m<0?`<span class="lv-ahead">${dur(-D.behindAt.m)} ahead at ${clk(D.behindAt.t)}</span>`:''):''}<span><span class="lv-k">Eating time</span><span class="lv-v">+${dur(sO)}</span></span><span><span class="lv-k">Going faster</span><span class="lv-v">${dur(sF)}</span></span>`;
    return `<div class="lv-wrap"><h1>Pace</h1><div class="lv-bar">${seg}${paceScope==='day'?sel:''}</div><div class="lv-head">${hd}</div>
      <div class="lv-grid" style="grid-template-columns:minmax(0,1fr) 360px"><div class="lv-box"><div class="lv-tabs">${[['cat','By category'],['scene','By scene'],['type','By shot type']].map(([k,l])=>`<span class="${paceTab===k?'on':''}" onclick="GroveLive.paceTab('${k}')">${l}</span>`).join('')}</div>${body}${D.dn.length?`<div class="lv-sec" style="margin-top:18px"><span>Day notes</span><span></span></div>${D.dn.map(x=>`<div class="lv-ntx">${D.ks.length>1?`<b>${e(dayLabel(x.k).split(' · ')[0])}</b>`:''}${e(x.t)}</div>`).join('')}`:''}</div><div>${apply}${nextHTML()}</div></div></div>`}

  // ---------- Sequencer → Priorities
  function prioHTML(){const Q=prio();const ed=can('prio');const by={};for(const s of seqShots())(by[s.sc]=by[s.sc]||[]).push(s);for(const x of Object.values(Q.prx))(by[x.sc]=by[x.sc]||[]).push(Object.assign({ex:true},x));
    const scs=Object.keys(by).sort(scCmp);if(!scs.length)return `<div class="lv-wrap"><div class="ph1"><h1>Priorities</h1></div><div class="lv-empty">No shots on the Shot List yet.</div></div>`;
    const cnt={E:0,W:0,I:0};for(const sc of scs)for(const s of by[sc])cnt[s.ex?'I':(Q.pri[s.id]||'W')]++;
    const seg=(s)=>s.ex?'<span class="lv-seg"><span class="on">If time</span></span>':`<span class="lv-seg">${['E','W','I'].map(p=>`<span class="${(Q.pri[s.id]||'W')===p?'on':''}" ${ed?`onclick="GroveLive.pri(${a(s.id)},'${p}')"`:''}>${PRI[p]}</span>`).join('')}</span>`;
    let h=`<div class="lv-wrap" style="max-width:1080px"><div class="ph1"><h1>Priorities</h1></div><div class="lv-cnt">${['E','W','I'].map(p=>`<span>${P_(p)} ${cnt[p]}</span>`).join('')}<span style="flex:1"></span><span class="lv-lnk" onclick="GroveLive.prAll(1)">Open all</span><span class="lv-lnk" onclick="GroveLive.prAll(0)">Close all</span></div>
      <table class="lv-t"><thead><tr><th style="width:96px">Shot</th><th>Action On Screen</th><th style="width:250px">Priority</th><th class="r" style="width:96px">Min. Takes</th><th class="r" style="width:160px"></th></tr></thead><tbody>`;
    for(const sc of scs){const L=by[sc].sort((x,y)=>shCmp(x.sh,y.sh));const open=!!prOpen[sc];const s=S[sc]||{};let col='#fff';try{col=stripColor(s)}catch(x){}
      const nE=L.filter(x=>!x.ex&&(Q.pri[x.id]||'W')==='E').length;
      h+=`<tr class="lv-scr" onclick="GroveLive.prTog(${a(sc)})"><td colspan="5" style="background:${e(col)}"><span class="lv-chev">${open?'▾':'▸'}</span>Sc ${e(sc)}${s.ie||s.set?' · '+e([s.ie,s.set].filter(Boolean).join(' ')):''}${s.dn?' · '+e(s.dn):''}<span style="float:right">${plural(L.length,'shot')}${open?'':' · '+nE+' Essential'}</span></td></tr>`;
      if(!open)continue;
      for(const x of L)h+=`<tr class="${x.ex?'lv-x':''}"><td><span class="lv-sh">${e(sc+x.sh)}</span>${x.ex?'<span class="lv-tag">Extra</span>':''}</td><td>${x.ex&&ed?`<input class="lv-fb" value="${e(x.act||'')}" onchange="GroveLive.exAct(${a(x.id)},this.value)" aria-label="Action on screen">`:e(x.act||'')}</td><td>${seg(x)}</td>
        <td class="r">${x.ex?'':`<input class="lv-in" type="number" min="1" ${ed?'':'disabled'} value="${e(Q.minT[x.id]??'')}" onchange="GroveLive.minT(${a(x.id)},this.value)" aria-label="Minimum takes">`}</td><td class="r">${x.ex&&ed?`<button class="lv-b" onclick="GroveLive.exMove(${a(x.id)})">Move to Shot List</button> <span class="lv-lnk" onclick="GroveLive.exDel(${a(x.id)})">Remove</span>`:''}</td></tr>`;
      h+=`<tr><td colspan="2" style="font-weight:700;font-size:12px">Fallback if behind</td><td colspan="2"><input class="lv-fb" ${ed?'':'disabled'} value="${e(Q.fb[sc]||'')}" placeholder="e.g. the scene as one handheld oner" onchange="GroveLive.fb(${a(sc)},this.value)" aria-label="Fallback if behind"></td><td class="r"><span class="lv-fbm"><input class="lv-in" type="number" min="1" ${ed?'':'disabled'} value="${e((Q.fbm||{})[sc]??'')}" placeholder="" onchange="GroveLive.fbm(${a(sc)},this.value)" aria-label="Fallback minutes (optional)"> min</span></td></tr>${ed?`<tr><td colspan="5"><button class="lv-b" onclick="GroveLive.exAdd(${a(sc)})">+ Extra shot</button></td></tr>`:''}`}
    return h+'</tbody></table></div>'}
  // ---------- Sequencer → Owed
  function owedHTML(){const L=owedOpen();const ed=typeof canSeqEdit==='function'?canSeqEdit():can('seq');
    if(!L.length)return `<div class="lv-wrap"><div class="ph1"><h1>Owed</h1></div><div class="lv-empty">No shots owed.</div></div>`;
    const by={};L.forEach(x=>(by[x.sh.sc]=by[x.sh.sc]||[]).push(x));const fut=days().filter(k=>!(DAYS[k]||{}).iso||DAYS[k].iso>=todayIso());
    let h=`<div class="lv-wrap" style="max-width:1100px"><div class="ph1"><h1>Owed</h1></div><table class="lv-t"><thead><tr><th style="width:80px">Shot</th><th>Action On Screen</th><th style="width:96px">Priority</th><th style="width:70px">Cast</th><th style="width:150px">Not Shot</th><th style="width:300px">Decide</th></tr></thead><tbody>`;
    for(const sc of Object.keys(by).sort(scCmp)){const s=S[sc]||{};let col='#fff';try{col=stripColor(s)}catch(x){}h+=`<tr class="lv-scr"><td colspan="6" style="background:${e(col)}">Sc ${e(sc)}${s.set?' · '+e([s.ie,s.set].filter(Boolean).join(' ')):''}${s.dn?' · '+e(s.dn):''}</td></tr>`;
      for(const x of by[sc])h+=`<tr><td><span class="lv-sh">${e(x.name)}</span></td><td>${e(x.sh.act||'')}</td><td>${P_(x.pri)}</td><td>${e(castNos(x.sh.cast).join(', ')||'—')}</td><td style="font-weight:700">${e(dayLabel(x.d))}</td>
        <td>${x.scene?GroveGo.fact('Reschedule on the Board',{t:'sched',p:'Schedule',o:{schTab:'Board',selSc:x.sh.sc},title:'Schedule · Board'}):ed?`<select class="btn" onchange="if(this.value)GroveLive.owedTo(${a(x.k)},${x.d},+this.value)"><option value="">Add to a day…</option>${fut.filter(k=>k!==x.d).map(k=>`<option value="${k}">${e(dayLabel(k))}</option>`).join('')}</select> <button class="lv-b" onclick="GroveLive.owedCut(${a(x.k)},${x.d})">Cut from the film</button>`:''}</td></tr>`}
    return h+'</tbody></table></div>'}

  // ---------- a day kept as it was signed (spec 14): the DPR's approval keeps the tracker's day; Pace and Past Days read that copy
  function keepDay(d){return has(d)?{live:rec(d),tk:GroveTakes.list(H(),d)}:null}
  function modelF(d){const h=H();const r=h&&h.get('dpr~'+d),z=r&&r.d&&r.d.appr&&r.d.frz&&r.d.frz.trk;if(!z||!z.live)return model(d);const o=Object.assign(blank(),clone(z.live));o._tk=clone(z.tk||[]);o._old=true;return model(d,o)}

  // ---------- GS39: the day's plan changed after tracking began (a company move on the Board, a new shooting order). Offered, never taken by itself
  function pending(d,oIn){const o=oIn||rec(d);if(!o.plan)return null;const iso=(DAYS[d]||{}).iso;if(iso&&iso<todayIso())return null;const n=window.seqFlowDay?seqFlowDay(d,()=>planOf(d)):planOf(d);if(!n)return null;
    const M=model(d,o);if(!M||M.rows.every(r=>r.state==='done'||r.state==='gone'))return null;const st=Object.fromEntries(M.rows.map(r=>[r.k,r]));
    const A=new Map(o.plan.rows.filter(r=>!r.x).map(r=>[r.k,r])),B=new Map(n.rows.map(r=>[r.k,r]));const L=[];const nm=r=>r.kind==='BAN'?r.label:nameOf(o,r.k,Object.assign({},M.P,{[r.k]:r}));const free=k=>!st[k]||st[k].state==='next';
    if(n.call!==o.plan.call)L.push(`Crew Call · ${clk(o.plan.call)} → ${clk(n.call)}`);
    for(const [k,r] of B)if(!A.has(k)&&!(o.rows||[]).includes(k)&&!(o.rm||[]).includes(k))L.push(`${nm(r)} · Added${r.kind==='BAN'?' · '+dur(r.pt):''}`);
    for(const [k,r] of A)if(!B.has(k)&&free(k)&&!(o.rm||[]).includes(k))L.push(`${nm(r)} · Taken Off`);
    for(const [k,r] of B){const w=A.get(k);if(w&&free(k)&&(r.kind==='BAN'||r.scene)&&Math.abs((+r.pt||0)-(+w.pt||0))>=1&&!(/^WRAP/i.test(r.label||'')))L.push(`${nm(r)} · ${dur(w.pt)} → ${dur(r.pt)}`)}
    const FL=[];for(const [k,r] of B){const w=A.get(k);if(!w||!free(k)||!r.f||!w.f)continue;for(const [f,n2] of KF){const x=fT(f,w.f[f]),y=fT(f,r.f[f]);if(x!==y)FL.push(`${nm(w)} · ${n2} ${x||'None'} → ${y||'None'}`)}}L.push(...FL);
    const ord=X=>[...X.keys()].filter(k=>A.has(k)&&B.has(k)&&free(k)).join('|');if(ord(A)!==ord(B))L.push('Shooting Order');
    if(!L.length)return null;const sig=JSON.stringify([n.call,n.rows.map(r=>[r.k,r.kind==='BAN'||r.scene?Math.round(+r.pt||0):0])].concat(FL.length?[FL]:[]));if(o.ig===sig)return null;return {L,plan:n,sig}}
  // recorded times never move: what has started stays where it is, what's left takes the new order, and what was added on the day stays after what it followed
  function applyPlan(d,o,p){const M=model(d,o);const was=M.rows.map(r=>r.k),started=M.rows.filter(r=>r.state!=='next').map(r=>r.k);const N=new Map(p.plan.rows.map(r=>[r.k,r]));
    const W=new Map(o.plan.rows.map(r=>[r.k,r]));const rows=p.plan.rows.map(r=>r.kind==='SHOT'&&started.includes(r.k)&&W.get(r.k)||r).concat(o.plan.rows.filter(r=>!N.has(r.k)&&(r.x||started.includes(r.k)||(o.sh||{})[r.k])));
    const L=started.concat(p.plan.rows.map(r=>r.k).filter(k=>!started.includes(k)&&!(o.rm||[]).includes(k)));const old=new Set(o.plan.rows.filter(r=>!r.x).map(r=>r.k));
    was.forEach((k,i)=>{if(L.includes(k)||old.has(k)&&!N.has(k))return;let j=i-1;while(j>=0&&!L.includes(was[j]))j--;L.splice(j<0?started.length:L.indexOf(was[j])+1,0,k)});
    o.plan=Object.assign({},p.plan,{rows});o.rows=L;delete o.ig}
  // the day with a waiting change counted (The Squeeze: a day pushed past its limit is caught at once)
  function ahead(d){const p=pending(d);if(!p)return model(d);const o=rec(d);applyPlan(d,o,p);return model(d,o)}
  function planCard(d,M,ed){const p=pending(d);if(!p)return '';const N=ahead(d);
    return `<div class="lv-appr lv-chg"><div class="lv-ah">Plan Changed</div><ul>${p.L.map(x=>`<li>${e(x)}</li>`).join('')}</ul><div class="lv-am">Est. Wrap ${clk(M.camEst)} → ${clk(N.camEst)}</div>${ed?`<div class="lv-f"><button class="lv-b or" onclick="GroveLive.planOk(${d})">Accept</button><button class="lv-b" onclick="GroveLive.planNo(${d})">Ignore</button></div>`:''}</div>`}

  // ---------- GS22: Lit on Shot Plot's phone view finishes the Lighting step that's running for that setup's shots
  function takeLit(){const h=H();if(!h||!can('live')||typeof SEQ==='undefined'||!SEQ)return;const d=days().find(isToday);if(d==null||!has(d))return;const o=rec(d);const run=Object.keys(o.st||{}).filter(k=>{const z=((o.st[k]||{}).stp||{}).l;return z&&z.f==null&&!o.st[k].ns&&!o.st[k].mrg});if(!run.length)return;
    const lit={};for(const r of h.all())if(/^sp~/.test(r.id)&&r.d&&r.d.scenes){const key=r.id.slice(3);for(const sc of r.d.scenes)for(const su of sc.setups||[]){const at=su.lit&&Math.max(+su.lit[d]||0,+su.lit.all||0);if(!at)continue;for(const x of su.sx||[]){const g=x.g&&x.g.id;const s=g&&SEQ.shots[g]?g:(Object.values(SEQ.shots).find(q=>q.spk===key&&q.spx===x.id)||{}).id;if(s)lit[s]=Math.max(lit[s]||0,at)}}}
    const hit={};for(const k of run){const L=[k].concat(((o.sh||{})[k]||{}).from||[]);const at=Math.max(0,...L.map(x=>lit[x]||0));if(!at)continue;const t=new Date(at);const iso=`${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}`;const m=t.getHours()*60+t.getMinutes()+t.getSeconds()/60;if(iso===todayIso()&&m>=o.st[k].stp.l.s)hit[k]=m}
    if(Object.keys(hit).length)h.quiet(()=>mut(d,x=>{for(const k in hit){const st=x.st[k];st.stp=clone(st.stp);st.stp.l.f=hit[k]}}))}
  GroveBoard.opened(()=>{const h=H();if(!h||h._lvLit)return;h._lvLit=1;h.on(ids=>{if(ids.some(i=>/^sp~/.test(i)))setTimeout(()=>{if(H()===h)takeLit()},50)});setTimeout(()=>{if(H()===h)takeLit()},3000)});

  // ---------- for the Log and the DPR
  // what the tracker has finished, for the take log's Differences
  function fin(d){if(!has(d))return null;const M=model(d);if(!M)return null;const iso=(DAYS[d]||{}).iso;const done={};for(const r of M.rows)if(!r.ban&&(r.state==='done'||r.state==='gone'))done[r.k]=1;return {over:!!(iso&&iso<todayIso())||M.rows.every(r=>r.state==='done'||r.state==='gone'),done}}
  // what the day changed, for To Confirm at the top of the Log
  function changes(d){if(!has(d))return null;const M=model(d);if(!M)return null;const out=[];const sched=new Set(M.pl.rows.filter(r=>r.sc).map(r=>String(r.sc)));const un=new Set();
    for(const r of M.rows){if(r.ban||!r.sh)continue;if(r.gone==='ns')out.push({k:`ns:${r.k}:${r.st.ns}`,t:`${r.name} · Not Shot · ${r.st.ns==='cut'?'Cut from the Film':'Still Needed'}`});else if(r.gone==='abs')out.push({k:`abs:${r.k}:${r.st.abs}`,t:`${r.name} · Covered in ${nameOf(M.o,r.st.abs,M.P)}`});else if(r.gone)continue;
      if(r.from)out.push({k:`mrg:${r.k}`,t:`${r.from.map(k=>nameOf(M.o,k,M.P)).join(' + ')} · Merged as ${r.name}`});if(!r.gone&&(r.add||r.ex||r.owed))out.push({k:`add:${r.k}`,t:`${r.name} · ${r.owed?`Owed From Day ${days().indexOf(+r.owed)+1}`:'Added'}`});
      const sc=String(r.sh.sc);if(r.state==='done'&&!sched.has(sc)&&!un.has(sc)){un.add(sc);out.push({k:`un:${sc}`,t:`Scene ${sc} · Shot, Not Scheduled`})}}
    return out}
  // a later wrap asked for: approved or denied, by whom and when
  function wraps(d){const o=has(d)?rec(d):null;const q=o&&o.req;if(!q||!['ok','no'].includes(q.st))return [];const t=x=>x?new Date(x).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):'';const w=q.dec||{};return [`Later Wrap ${q.st==='ok'?'Approved':'Denied'} · ${clk(q.wrap)}${reqName(w)?' · '+reqName(w):''}${w.at?', '+t(w.at):''}`]}

  // ---------- for the DPR: actual times and what was shot (suggestions only; the DPR decides)
  function facts(d){if(!has(d))return null;const M=model(d);if(!M)return null;const out={t:{},sh:{},cut:{},add:[],by:{}};const done=r=>r.state==='done';
    const ban=M.rows.filter(r=>r.ban);const cc=ban.find(r=>/CREW CALL/i.test(r.label));if(cc&&cc.st.s!=null)out.t.call=cc.st.s;
    const shots=M.rows.filter(r=>!r.ban&&r.state!=='gone');const fs=shots.find(r=>r.st.s!=null);if(fs){const tk=fs.takes&&fs.takes.find(t=>t.t!=null);out.t.first=tk?tk.t:fs.st.s}
    const meals=ban.filter(r=>/MEAL|LUNCH/i.test(r.label));meals.forEach((m,i)=>{if(i>1)return;if(m.st.s!=null)out.t[i?'m2i':'m1i']=m.st.s;if(m.st.f!=null)out.t[i?'m2o':'m1o']=m.st.f});
    if(meals[0]&&meals[0].st.f!=null){const af=shots.find(r=>r.st.s!=null&&r.st.s>=meals[0].st.f-0.01);if(af){const tk=af.takes&&af.takes.find(t=>t.t!=null);out.t.after=tk?tk.t:af.st.s}}
    if(shots.length&&shots.every(done))out.t.wrap=Math.max(...shots.map(r=>r.st.f));
    const wr=ban.find(r=>/^WRAP/i.test(r.label));if(wr&&wr.st.f!=null)out.t.out=wr.st.f;
    // a merged or covered shot is what became of the shot it went into. by = each scene's shots as they stand (Cut, Not shot, Shot, or nothing yet)
    const R=Object.fromEntries(M.rows.map(r=>[r.k,r]));const fate=r=>{let g=0;while(r&&(r.gone==='abs'||r.gone==='mrg')&&g++<9)r=R[r.gone==='abs'?r.st.abs:r.st.mrg];return !r?undefined:r.gone==='ns'?(r.st.ns==='cut'?'Cut':'Not shot'):done(r)?'Shot':undefined};
    for(const r of M.rows){if(r.ban)continue;const f=fate(r);if(r.gone!=='abs'&&r.gone!=='mrg'&&r.sh&&!(f!=='Shot'&&f&&(r.live||r.owed)))(out.by[String(r.sh.sc)]=out.by[String(r.sh.sc)]||[]).push(f);if(r.scene||!f)continue;out.sh[r.k]=f==='Cut'?'Not shot':f;if(f==='Cut')out.cut[r.k]=true}
    const sched=new Set(M.pl.rows.filter(r=>r.sc).map(r=>String(r.sc)));for(const r of M.rows)if(!r.ban&&r.sh&&r.state==='done'&&!sched.has(String(r.sh.sc))&&!out.add.includes(String(r.sh.sc)))out.add.push(String(r.sh.sc));
    return out}
  // for On-Set Paperwork's Continuity: the day's shots as they stand
  function planned(d){if(!has(d))return null;const M=model(d);if(!M)return null;
    return M.rows.filter(r=>!r.ban&&!r.scene&&r.state!=='gone'&&r.sh).map(r=>{const sc=String(r.sh.sc);const sh=Object.assign({},r.sh,{sh:r.name.startsWith(sc)?r.name.slice(sc.length):r.name});return {id:r.k,sh,start:r.s}})}

  // ---------- page wiring
  const css=`
.lv-wrap{padding:22px 28px 70px;max-width:1360px;box-sizing:border-box;color:#111}
.lv-wrap h1{font-family:'EB Garamond',Garamond,Georgia,serif;font-size:34px;margin:0 0 12px;color:#111}
.lv-live{display:inline-flex;align-items:center;gap:7px;font:900 12px Lato,sans-serif;letter-spacing:.08em;color:#fff;background:#111;padding:4px 10px;margin-left:10px;vertical-align:middle}
.lv-dot{width:9px;height:9px;border-radius:50%;background:#e0141e;display:inline-block;box-shadow:0 0 0 3px rgba(224,20,30,.25);flex:none}
.lv-bar{display:flex;gap:8px;align-items:center;margin-bottom:12px;flex-wrap:wrap}
.lv-day{font-weight:700}
.lv-head{background:#111;color:#fff;display:flex;align-items:center;gap:22px;padding:12px 16px;flex-wrap:wrap}
.lv-head h2{font-family:'EB Garamond',Garamond,Georgia,serif;font-size:22px;margin:0;color:#fff;font-weight:600}
.lv-k{font-size:10.5px;text-transform:capitalize;font-weight:700;margin-right:6px;color:#fff}
.lv-v{font-weight:900;font-size:14px;color:#fff}.lv-sub{font-size:11px;color:#f3e7d2;margin-left:4px}
.lv-behind{background:#c8102e;color:#fff;font-weight:900;padding:4px 10px;font-size:13px}.lv-ahead{background:#1d6b2a;color:#fff;font-weight:900;padding:4px 10px;font-size:13px}.lv-ontime{background:#fff;color:#111;font-weight:900;padding:4px 10px;font-size:13px}
.lv-grid{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:18px;margin-top:14px;align-items:start}
@media(max-width:1180px){.lv-grid{grid-template-columns:minmax(0,1fr)}}
.lv-t{width:100%;table-layout:fixed;border-collapse:collapse;background:#fff;font-size:12.5px;color:#111}
.lv-t th{background:#3c4650;color:#fff;font-size:10.5px;text-transform:capitalize;text-align:left;padding:7px 8px;font-weight:900}
.lv-t td{padding:7px 8px;border-bottom:1px solid #e4ddd0;vertical-align:middle;overflow-wrap:anywhere;white-space:normal}.lv-t td .lv-tin,.lv-t td.r{white-space:nowrap}
.lv-t td.r,.lv-t th.r{text-align:right}
.lv-t tr.lv-done td{background:#f7f4ee}
.lv-t tr.lv-cur td{background:#fff4ea;border-top:2px solid #bd5103;border-bottom:0}
.lv-t tr.lv-cur td:first-child,.lv-t tr.lv-curx td:first-child{box-shadow:inset 4px 0 0 #bd5103}
.lv-t tr.lv-curx td{background:#fff4ea;border-bottom:2px solid #bd5103;padding:4px 10px 12px 22px}
.lv-t tr.lv-ban td{background:#e7e2d8;font-weight:900;font-size:11.5px;letter-spacing:.04em}.lv-t tr.lv-ban.bnow td{background:#fff4ea}
.lv-t tr.lv-gone td{background:#fbe9ea}.lv-t tr.lv-gone .lv-sh{text-decoration:line-through}
.lv-t tr.lv-scr td{font-weight:900;font-size:12px;cursor:pointer;color:#000}
.lv-t tr.lv-x td{background:#fffaf0}
.lv-sh{font-weight:900;font-size:14px;white-space:nowrap}
.lv-sw{display:inline-block;width:9px;height:24px;vertical-align:middle;margin-right:7px;border:1px solid #d9cfbf;box-sizing:border-box}
.lv-p{display:inline-block;font-size:10px;font-weight:900;text-transform:capitalize;padding:2px 7px;white-space:nowrap;border:1.5px solid #111;background:#fff;color:#111}
.lv-p.e{background:#111;color:#fff}.lv-p.i{border-style:dashed}
.lv-pc{cursor:pointer}
.lv-tag{display:inline-block;font-size:9.5px;font-weight:900;text-transform:capitalize;padding:1px 6px;margin-left:6px;background:#dfe9f3;color:#123a5e}
.lv-tag.m{background:#efe3f5;color:#4b1a63;margin:3px 0 0 16px}
.lv-ok{font-weight:900;white-space:nowrap}.lv-ok:before{content:'✓ ';color:#1d6b2a}
.lv-pl{font-size:11px;color:#111;font-weight:700;white-space:nowrap}
.lv-red{color:#b00012!important;font-weight:900}.lv-grn{color:#1d6b2a!important;font-weight:900}
.lv-tk{white-space:nowrap;font-weight:900}.lv-src{display:block;font-size:10px;font-weight:700;color:#123a5e}
.lv-why{font-size:11px;font-weight:900;margin-top:2px}.lv-now{font-size:11px;font-weight:900;color:#bd5103;margin-top:2px}
.lv-tin{border:1px solid transparent;background:transparent;font:900 12.5px Lato,sans-serif;width:78px;text-align:right;padding:2px 3px;color:#111}
.lv-tin:hover,.lv-tin:focus{border-color:#b9b2a5;background:#fff}
.lv-b{border:1.5px solid #111;background:#fff;font:700 12px Lato,sans-serif;padding:4px 10px;cursor:pointer;color:#111;white-space:nowrap}
.lv-b.or{background:#bd5103;border-color:#bd5103;color:#fff}.lv-b.bk{background:#111;color:#fff}.lv-b.big{font-size:15px;padding:10px 16px}.lv-b.wide{width:100%;margin-top:10px;font-size:17px;padding:14px}
.lv-mw{position:relative;display:inline-block}.lv-mw>.lv-menu{top:24px}
.lv-more{font-weight:900;font-size:16px;cursor:pointer;padding:0 4px;user-select:none}
.lv-menu{position:absolute;right:0;top:30px;background:#fff;border:1.5px solid #111;box-shadow:0 8px 22px rgba(0,0,0,.18);z-index:20;min-width:240px;font-size:12.5px;text-align:left;letter-spacing:0;text-transform:none}
.lv-menu div{padding:8px 12px;font-weight:700;border-bottom:1px solid #eee;cursor:pointer;color:#111}.lv-menu div:last-child{border:0}.lv-menu div:hover{background:#f3e7d2}
.lv-menu div.on{background:#111;color:#fff}.lv-menu .lv-mh{background:#111;color:#fff;cursor:default;font-size:11px;text-transform:capitalize}.lv-menu .lv-mx{cursor:default;font-weight:400}
.lv-steps{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px}
.lv-st{border:1.5px solid #111;background:#fff;font:700 11.5px Lato,sans-serif;padding:5px 9px;white-space:nowrap;color:#111;cursor:pointer}
.lv-st.d{background:#111;color:#fff}.lv-st.d:before{content:'✓ ';color:#9fe0a6}.lv-st.o{border-style:dashed}.lv-st.n{background:#bd5103;border-color:#bd5103;color:#fff}
.lv-arr{font-weight:900;font-size:12px}
.lv-rollrow{display:flex;align-items:center;gap:12px;margin-top:10px;flex-wrap:wrap}
.lv-cut,.lv-roll{border:0;font:900 16px Lato,sans-serif;letter-spacing:.06em;padding:11px 22px;display:inline-flex;align-items:center;gap:9px;cursor:pointer;color:#fff}
.lv-cut{background:#c8102e}.lv-cut i{width:12px;height:12px;background:#fff;display:inline-block}
.lv-roll{background:#111}.lv-roll i{width:12px;height:12px;border-radius:50%;background:#e0141e;display:inline-block}
.lv-cut.big,.lv-roll.big{width:100%;justify-content:center;font-size:20px;padding:18px;margin-top:4px}
.lv-tl{font-size:12px;font-weight:700;display:flex;gap:6px;flex-wrap:wrap}.lv-tl span{background:#fff;border:1px solid #d9cfbf;padding:3px 7px}.lv-tl span.r{border:1.5px solid #c8102e;color:#b00012;font-weight:900}
.lv-tl i,.lv-rs{font-style:normal}
.lv-tl button{font:inherit;color:#111;background:#fff;border:1px solid #d9cfbf;padding:3px 7px;cursor:pointer;border-radius:0}.lv-tl .lv-cir{border:1.5px solid #111;border-radius:12px;font-weight:900}.lv-ptl{margin-top:8px;align-items:center}.lv-ptl button{min-height:36px;padding:3px 11px}.lv-ptl .lv-cir{border-radius:18px}
.lv-bad{border-color:#c8102e!important;color:#b00012!important;background:#fff!important}.lv-chg ul{margin:6px 0;padding-left:18px;font:700 12.5px/1.5 Lato,sans-serif}
.lv-lnk{font-size:12px;font-weight:700;text-decoration:underline;color:#111;cursor:pointer}
.lv-tcin{font-size:12px;font-weight:700}.lv-tcin input{width:54px;border:1px solid #b9b2a5;padding:4px;font:13px Lato,sans-serif;margin-left:4px}
.lv-chev{display:inline-block;font-size:11px;margin-right:8px;width:10px}
.lv-warn{border:2px solid #c8102e;background:#fff;padding:9px 12px;margin-top:10px;font-size:13px;font-weight:700;display:flex;gap:10px;align-items:center}
.lv-card{background:#fff;border:1.5px solid #111;margin-bottom:14px}
.lv-card h3{margin:0;background:#111;color:#fff;font:900 12px Lato,sans-serif;text-transform:capitalize;padding:9px 12px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;gap:8px}
.lv-hs{font-size:10.5px}.lv-cb{padding:4px 12px}
.lv-rt{border-bottom:1px solid #e4ddd0;padding:8px 0}.lv-rt:last-child{border-bottom:0}
.lv-rh{display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer}
.lv-n{font-weight:900;font-size:13.5px;flex:1}.lv-s{font-weight:900;color:#1d6b2a;white-space:nowrap}.lv-s.o{color:#bd5103}
.lv-back{font-size:10px;font-weight:900;background:#d3ecd2;color:#12501a;padding:2px 7px;text-transform:capitalize;white-space:nowrap}
.lv-rb{margin-left:18px}.lv-d{font-size:12px;margin:3px 0 4px;line-height:1.35}.lv-c{font-size:11.5px;line-height:1.45;margin-bottom:6px}
.lv-f{display:flex;justify-content:flex-end;gap:8px;align-items:center}
.lv-appr{border:2px solid #bd5103;background:#fff;padding:10px 12px;margin-bottom:14px}.lv-appr.ok{border-color:#1d6b2a}
.lv-ah{font-weight:900;font-size:13.5px;margin-bottom:3px}.lv-am{font-size:12px;margin-bottom:8px}
.lv-pop{position:absolute;left:0;top:34px;background:#fff;border:1.5px solid #111;box-shadow:0 8px 22px rgba(0,0,0,.18);z-index:20;width:420px;max-width:calc(100vw - 30px);font-size:12.5px}
.lv-ph{background:#111;color:#fff;font:900 11px Lato,sans-serif;text-transform:capitalize;padding:7px 12px}
.lv-pr{display:flex;align-items:center;gap:10px;padding:8px 12px;border-bottom:1px solid #eee}.lv-pa{flex:1}.lv-sm{font-size:11px;font-weight:700}.lv-sel{font:13px Lato,sans-serif;padding:3px;width:100%}
.lv-modal{position:fixed;inset:0;background:rgba(17,17,17,.45);z-index:9000;display:flex;align-items:center;justify-content:center}
.lv-dlg{background:#fff;border:1.5px solid #111;width:470px;max-width:calc(100vw - 24px);box-shadow:0 14px 40px rgba(0,0,0,.3)}
.lv-dlg h3{margin:0;background:#111;color:#fff;font:600 20px 'EB Garamond',Garamond,Georgia,serif;padding:12px 16px}
.lv-opt{display:flex;gap:12px;border:1.5px solid #111;padding:12px 14px;margin:12px 16px 0;cursor:pointer;align-items:flex-start}.lv-opt.on{border:2.5px solid #bd5103;background:#fff4ea}
.lv-rad{width:16px;height:16px;border-radius:50%;border:2px solid #111;flex:none;margin-top:2px;box-sizing:border-box}.lv-opt.on .lv-rad{border:5px solid #bd5103}
.lv-opt b{font-size:15px;display:block;margin-bottom:2px}.lv-opt span{font-size:12.5px}
.lv-df{display:flex;justify-content:flex-end;gap:8px;padding:14px 16px}
.lv-fl{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:900;margin:12px 16px 0}.lv-fl input{border:1px solid #b9b2a5;padding:6px 8px;font:14px Lato,sans-serif;color:#111}
.lv-seg{display:inline-flex;border:1.5px solid #111;width:max-content}.lv-seg span{font-size:11px;font-weight:900;padding:4px 9px;cursor:pointer;border-right:1.5px solid #111;background:#fff;color:#111;white-space:nowrap}.lv-seg span:last-child{border-right:0}.lv-seg span.on{background:#111;color:#fff}
.lv-in{border:1px solid #b9b2a5;padding:4px 6px;font:13px Lato,sans-serif;width:50px;color:#111}
.lv-fb{border:1px solid #b9b2a5;padding:5px 7px;font:13px Lato,sans-serif;width:100%;box-sizing:border-box;color:#111}
.lv-cnt{display:flex;gap:16px;font-size:13px;font-weight:700;margin:0 0 12px;align-items:center}
.lv-empty{background:#fff;border:1.5px solid #111;padding:18px;font-size:14px;max-width:640px}
.lv-box{background:#fff;border:1.5px solid #111;padding:0 14px 14px}
.lv-tabs{display:flex;border-bottom:1.5px solid #111;margin:0 -14px 4px;padding:0 14px}
.lv-tabs span{font:900 12.5px Lato,sans-serif;padding:9px 14px;cursor:pointer;color:#111;border:1.5px solid transparent;border-bottom:0;margin-bottom:-1.5px}
.lv-tabs span.on{background:#fff;border-color:#111;border-bottom:1.5px solid #fff;color:#bd5103}
.lv-key{display:flex;gap:16px;font-size:11.5px;font-weight:700;align-items:center;padding:8px 0 2px}.lv-key i{display:inline-block;width:18px;height:9px;margin-right:5px;vertical-align:-1px}
.lv-key i.e{border:1.5px solid #111;box-sizing:border-box;background:#fff}.lv-key i.o{background:#bd5103}.lv-key i.f{background:#1d6b2a}
.lv-sec{font:900 11px Lato,sans-serif;text-transform:capitalize;margin:14px 0 2px;display:flex;justify-content:space-between}
.lv-cat{display:grid;grid-template-columns:190px minmax(0,1fr) 92px 86px;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid #e4ddd0}
.lv-cat .l b{font-size:13.5px;display:block}.lv-cat .l span{font-size:11.5px;display:block}.lv-cat .n{font-size:12px;text-align:right;font-weight:700;white-space:nowrap}.lv-cat .df{font-weight:900;font-size:14px;text-align:right;white-space:nowrap}
.lv-pbar{position:relative;height:22px}.lv-pbar .e{position:absolute;left:0;top:0;height:9px;border:1.5px solid #111;box-sizing:border-box;background:#fff}.lv-pbar .a{position:absolute;left:0;top:12px;height:10px}.lv-pbar .a.o{background:#bd5103}.lv-pbar .a.f{background:#1d6b2a}
.lv-even{font-size:13px;font-weight:700;padding:6px 0}
.lv-app{border-bottom:1px solid #e4ddd0;padding:10px 0}.lv-app:last-child{border:0}.lv-app .h{font-weight:900;font-size:13px}.lv-app .v{display:flex;justify-content:space-between;align-items:center;margin-top:4px;font-size:12.5px;gap:8px}.lv-app .v b{font-size:15px}
.lv-wrap.lv-phone{padding:0 0 60px;max-width:none}
.lv-sbar{background:#111;color:#fff;padding:10px 12px 9px}.lv-pl1{display:flex;align-items:center;gap:8px}.lv-pday{font:600 20px 'EB Garamond',Garamond,Georgia,serif;color:#fff}
.lv-sbar .lv-live{margin:0;padding:3px 7px;font-size:10.5px}.lv-sbar .lv-behind,.lv-sbar .lv-ahead,.lv-sbar .lv-ontime{font-size:12px;padding:3px 8px}
.lv-pl2{display:flex;gap:16px;margin-top:6px}
.lv-prow{display:flex;gap:8px;align-items:center;padding:8px 12px 0}.lv-prow .lv-day{flex:1;min-width:0;font-size:13px;padding:6px 4px}.lv-prow .lv-b{padding:7px 12px;font-size:13px}
.lv-ppop{position:relative;margin:0 12px}.lv-ppop .lv-pop{top:6px;width:100%;max-width:none}
.lv-pw{margin:8px 12px 0;font-size:12.5px;padding:8px 10px}.lv-pm{margin:10px 12px 0}
.lv-pc2{margin:10px 12px 0;border:2px solid #bd5103;background:#fff;padding:12px}
.lv-pt{display:flex;justify-content:space-between;align-items:center;gap:8px}.lv-pn{font-weight:900;font-size:24px;display:flex;align-items:center}
.lv-pact{font-size:14px;margin:4px 0 2px;line-height:1.3}
.lv-phone .lv-steps{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:10px}
.lv-phone .lv-st{padding:9px 2px;font-size:11px;white-space:normal;line-height:1.15;text-align:center}.lv-phone .lv-st.d:before{content:'✓';display:block}
.lv-ptk{display:flex;align-items:baseline;justify-content:space-between;margin:10px 0 6px;font-size:14px;font-weight:700}.lv-ptk b{font-size:34px;line-height:1}
.lv-pbtn .lv-b{width:100%;margin-top:8px;font-size:17px;padding:13px}
.lv-pf{display:flex;justify-content:space-between;margin-top:10px}.lv-pf .lv-menu{top:22px}
.lv-phone .lv-card h3{padding:12px}
.lv-uh{margin:14px 12px 4px;font-weight:900;font-size:11px;text-transform:capitalize}
.lv-urow{margin:0 12px;background:#fff;border-bottom:1px solid #e4ddd0;padding:9px 10px;display:flex;align-items:center;gap:8px;font-size:13px}.lv-urow b{font-size:15px;min-width:36px}.lv-ua{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lv-ut{font-weight:700;white-space:nowrap}
.lv-urow.ban{background:#e7e2d8;font-weight:900;font-size:12px;justify-content:space-between}
@media(max-width:759px){body.lv-on .wrap{grid-template-columns:0 1fr auto}body.lv-on .wrap .side{overflow:hidden;border:0;padding:0}
  body.lv-on .wrap.collapsed{grid-template-columns:184px 1fr auto}body.lv-on .wrap.collapsed .side{overflow:auto;border-right:1px solid #e4ddd0;padding:10px 0}
  body.lv-on #gStgRow{display:none}
  body.lv-on .gtop{flex-wrap:nowrap;overflow:hidden;padding-top:6px;padding-bottom:6px;min-height:0}
  body.lv-on .gtop .r>*:not(:last-child):not(.gback),body.lv-on .gtop .gnyu,body.lv-on .gtop .vo{display:none}
  body.lv-on .gtop .mk{font-size:0;gap:0}body.lv-on .gtop .gcr{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;font-size:13px}
  body.lv-on .gtop .gsl,body.lv-on .gtop span.gcr{display:none}body.lv-on .gtop a.gcr{margin-left:8px;color:#fff}
  body.lv-on #main{padding:0}
  .lv-wrap{padding:16px 12px 60px}.lv-wrap.lv-phone{padding:0 0 60px}}
.lv-lt{display:inline-flex;align-items:center;gap:3px;white-space:nowrap;margin-left:8px;vertical-align:middle}.lv-lt b{font:900 14px Lato,sans-serif;color:#bd5103}
.lv-t .lv-lt{margin:3px 0 0 16px;display:flex}
.lv-stl{margin-top:6px}.lv-sth{font:900 11px Lato,sans-serif;text-transform:capitalize;margin:12px 0 4px}
.lv-stb{padding:0 16px 4px;max-height:60vh;overflow:auto}.lv-sx{display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:12.5px;font-weight:700}
.lv-sx input{width:92px;border:1px solid #b9b2a5;padding:5px 6px;font:13px Lato,sans-serif;color:#111}.lv-sl{flex:1;font-weight:900}
.lv-x{border:1.5px solid #111;background:#fff;font:900 14px Lato,sans-serif;width:28px;height:28px;cursor:pointer;color:#111}
.lv-iw{position:relative;display:inline-flex;vertical-align:middle;margin-left:8px}
.lv-i{width:22px;height:22px;border-radius:50%;border:1.5px solid #111;background:#fff;color:#111;font:italic 900 13px/1 Georgia,serif;cursor:pointer;padding:0;display:inline-flex;align-items:center;justify-content:center}
.lv-i.on{background:#111;color:#fff}
.lv-ipop{position:absolute;top:28px;left:0;z-index:60;width:340px;max-width:calc(100vw - 30px);background:#fff;border:1.5px solid #111;box-shadow:0 10px 28px rgba(0,0,0,.22);padding:12px 14px;font:400 13px/1.45 Lato,sans-serif;color:#111;letter-spacing:0;text-transform:none;white-space:normal;text-align:left}
.lv-ipop b{display:block;font-weight:900;margin-top:6px}.lv-ipop b:first-child{margin-top:0}.lv-ipop i{display:block;margin-top:8px;font-style:normal;font-weight:700}
.lv-ipop ol{margin:0;padding-left:18px}.lv-ipop li{margin:3px 0}.lv-ipop li b{display:inline;margin:0}
h1 .lv-ipop{font-size:13px}.lv-steps .lv-iw{margin-left:2px}.lv-steps .lv-ipop{left:auto;right:0}
.lv-asl{display:inline-flex;align-items:center;gap:6px;margin-right:14px;font:700 12px Lato,sans-serif;color:#111}.lv-asl select{font:700 12.5px Lato,sans-serif;padding:3px 6px;border:1.5px solid #111;background:#fff;color:#111;max-width:200px}.lv-asl select.chg{border-color:#bd5103;box-shadow:inset 0 0 0 1px #bd5103}.lv-ast{font:900 16px Lato,sans-serif;color:#bd5103;vertical-align:middle}
.lv-ntr td{background:#fbf6ee;padding:6px 10px!important;border-top:0!important}.lv-ntk{font:900 12px Lato,sans-serif;margin-right:10px;white-space:nowrap}
.lv-nti{width:min(520px,60%);border:1px solid #b9b2a5;padding:5px 7px;font:13px Lato,sans-serif;color:#111;background:#fff}
.lv-dn{display:block;margin-top:14px;font:900 12px Lato,sans-serif;text-transform:capitalize}
.lv-dn textarea{display:block;width:100%;box-sizing:border-box;margin-top:6px;border:1.5px solid #111;padding:8px 10px;font:400 13.5px/1.4 Lato,sans-serif;letter-spacing:0;text-transform:none;color:#111;resize:vertical}
.lv-ntl{margin:-2px 0 8px;padding-left:2px}.lv-ntx{font:400 13px/1.4 Lato,sans-serif;padding:5px 0;border-bottom:1px solid #e6dccb}.lv-ntx b{margin-right:8px}
.lv-grid.scr{grid-template-columns:minmax(680px,1fr) minmax(380px,560px)}
@media(max-width:1300px){.lv-grid.scr{grid-template-columns:minmax(0,1fr)}.lv-grid.scr>div:last-child{order:-1}}
.lv-scr h3{display:flex;align-items:center;justify-content:space-between;gap:8px}.lv-scb{display:flex;gap:6px;align-items:center;text-transform:none;letter-spacing:0}
.lv-scbody{max-height:76vh;overflow:auto;background:#e9e2d4;padding:10px}
.lv-scp{background:#fff;margin:0 auto 10px;box-shadow:0 2px 8px rgba(0,0,0,.15);overflow:hidden}
.lv-sheet{align-items:stretch;justify-content:stretch}.lv-sheet .lv-scr{width:100%;margin:0;display:flex;flex-direction:column}.lv-sheet .lv-scbody{max-height:none;flex:1;min-height:0}.lv-sheet .lv-scr{height:100%;border:0}
.lv-nx{display:grid;grid-template-columns:minmax(0,1fr) auto 92px;gap:10px;align-items:baseline;padding:7px 0;border-bottom:1px solid #e6dccb;font:400 13px Lato,sans-serif;color:#111}
.lv-nx span:first-child b{display:block;font-weight:900}.lv-nx span:first-child i{font-style:normal;font-size:12px}.lv-nx .v{font-weight:900;text-align:right}.lv-nx span:last-child{text-align:right}
.lv-nx.lv-nxt{border-bottom:1.5px solid #111}.lv-nh{font:900 11px Lato,sans-serif;text-transform:capitalize;margin:14px 0 2px}
.gdot{width:7px;height:7px;border-radius:50%;background:#e0141e;display:inline-block;margin-right:6px;vertical-align:1px}`;
  {const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)}

  // Never redraw between a press and its release (a save coming back would swap the button out from under the pointer)
  let downAt=0,pend=false,pT=0;const held=()=>downAt&&Date.now()-downAt<1500;
  const rel=()=>{downAt=0;if(pend){pend=false;clearTimeout(pT);setTimeout(render,40)}};
  document.addEventListener('pointerdown',ev=>{downAt=Date.now();
    // a click outside an open menu / popover closes it
    if((menu||pop)&&!(ev.target.closest&&ev.target.closest('.lv-menu,.lv-pop,.lv-more,.lv-pc,.lv-lnk,[onclick*="GroveLive.pop"],[onclick*="GroveLive.menu"],[onclick*="typeTakes"]'))){menu=null;pop=false;setTimeout(render,0)}
    if(info&&!(ev.target.closest&&ev.target.closest('.lv-ipop,.lv-i'))){info=null;setTimeout(render,0)}},true);
  document.addEventListener('pointerup',rel,true);document.addEventListener('pointercancel',rel,true);window.addEventListener('blur',rel);
  const ours=()=>window.GroveBoard&&typeof PROD!=='undefined'&&PROD&&(GroveBoard.tool()==='live'||(GroveBoard.tool()==='seq'&&(page==='Priorities'||page==='Owed')));
  {const _r=render;render=function(){
    if(held()&&ours()&&main.querySelector('.lv-wrap')){pend=true;clearTimeout(pT);pT=setTimeout(()=>{if(pend){pend=false;render()}},1600);return}
    const x=document.activeElement;const fid=x&&x.id&&/^lv/.test(x.id)?x.id:null;_r();if(typeof PROD!=='undefined'&&PROD)keep();if(!ours()){document.body.classList.remove('lv-on');return}
    const sy=main.scrollTop;const sb=main.querySelector('.lv-scbody'),sbT=sb?sb.scrollTop:0,sbK=sb?sb.dataset.k:'';const tool=GroveBoard.tool();document.body.classList.toggle('lv-on',tool==='live');
    main.innerHTML=tool==='seq'?(page==='Priorities'?prioHTML():owedHTML()):page==='Pace'?paceHTML():page==='Past days'?pastHTML():todayHTML();
    panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';if(scr&&window.GroveLinedPrint)GroveLinedPrint.fitScreen(document.body);main.scrollTop=sy;
    {const nb=main.querySelector('.lv-scbody');if(nb&&sb&&nb.dataset.k===sbK)nb.scrollTop=sbT}
    if(fid){const el=document.getElementById(fid);if(el){el.focus();try{el.setSelectionRange(el.value.length,el.value.length)}catch(z){}}}}}
  {const _s=GroveBoard.show;GroveBoard.show=function(h,t){if(t==='live'&&GroveBoard.tool()!=='live'&&Date.now()-askAt>1500)day=null;return _s.apply(this,arguments)}}
  // the Day Shooting Order's "Go live"
  if(typeof dayOrderHTML==='function'){const _d=dayOrderHTML;dayOrderHTML=function(){const h=_d();if(!see('live'))return h;
    return h.replace(/(onclick="seqBan\((\d+)\)">\+ Banner<\/button>)/,(m,b,dd)=>`${b}<button class="btn lvgo" onclick="GroveLive.go(${dd})"><span class="gdot"></span>Go live</button>`)}}
  // a rolling take's counter ticks; the page refreshes its estimates once a minute when nobody is typing
  setInterval(()=>{for(const el of document.querySelectorAll('.lv-rs[data-at]'))el.textContent=secs((Date.now()-(+el.dataset.at))/1000)},1000);
  setInterval(()=>{if(!ours()||GroveBoard.tool()!=='live'||page!=='Today'||dlg||menu||pop)return;const x=document.activeElement;if(x&&/INPUT|SELECT|TEXTAREA/.test(x.tagName)&&main.contains(x))return;if(isToday(day))render()},60000);
  let wasPhone=null;window.addEventListener('resize',()=>{const p=phone();if(p!==wasPhone){wasPhone=p;if(ours()&&GroveBoard.tool()==='live')render()}});

  // ---------- actions
  
  // SY50: today, nothing can have started or finished later than now
  const late=(d,t)=>isToday(d)&&t>nowF()+1;
  const api={
    has,planned,facts,model,ahead,fin,changes,wraps,keepDay,pending:d=>pending(d),owedOpen,prio,
    // shots the tracker added on the day (added, owed from another day, a director's extra) that weren't marked Not shot: scene → the first one
    addedSc(d){if(!has(d))return [];const o=rec(d);const out=[];for(const k of o.rows||[]){const x=(o.sh||{})[k];const st=(o.st||{})[k]||{};if(!x||st.ns||st.mrg||st.abs)continue;
      const sc=String(x.sc);if(!out.some(y=>y.sc===sc))out.push({sc,k})}return out},
    day(k){ask(k);menu=null;pop=false;dlg=null;render()},getDay:()=>day,
    openDay(k){ask(k);GroveShell.tool('live','Today')},
    go(d){ask(d);GroveShell.tool('live','Today')},
    paceScope(s){paceScope=s;render()},paceTab(t){paceTab=t;render()},
    info(k,ev){if(ev)ev.stopPropagation();info=info===k?null:k;menu=null;pop=false;render()},
    script(){scr=!scr;info=null;render()},scrSc(v){scrSc=String(v);const M=model(day);const c=M&&(M.cur&&!M.cur.ban?M.cur:M.rows.find(r=>r.state==='next'&&!r.ban));scrFor=c?c.k+c.state:'';render()},ntTog(){ntOpen=!ntOpen;render()},
    asSet(d,k,f,v){mut(d,o=>{const M=model(d,o);const r=M&&M.rows.find(x=>x.k===k);if(!r)return false;const P0=asPlan(r);const st=o.st[k]=Object.assign({},o.st[k]||{});const A=Object.assign({},st.as||{});
      if(String(v)===String(P0[f]))delete A[f];else A[f]=String(v);if(Object.keys(A).length)st.as=A;else delete st.as})},
    asShot(d){return asShotRows(d)},asLines,snap,keyCrew,
    fromRecord(L,from){if(!can('seq')){toast('Changing Timing needs Edit on the Sequencer');return}recDlg={L,from,on:{}};modal(recHTML())},
    recTick(id,v){if(recDlg)recDlg.on[id]=!!v},
    recApply(){if(!recDlg)return;let n=0;for(const x of recDlg.L){if(recDlg.on[x.id]===false||curOf(x.id)==null)continue;setOf(x.id,x.id==='reset'?Math.round(x.v*2)/2:Math.round(x.v));n++}
      recDlg=null;closeModal();if(typeof saveNow==='function')saveNow();toast(n?`${plural(n,'Timing default')} set from your Pace Record`:'Nothing applied');render()},
    note(d,k,v){mut(d,o=>{const st=o.st[k]=Object.assign({},o.st[k]||{});const t=String(v||'').trim();if(t)st.nt=t;else delete st.nt})},
    dayNote(d,v){mut(d,o=>{const t=String(v||'').trim();if(t)o.dn=t;else delete o.dn})},
    menu(k,ev,mode){if(ev)ev.stopPropagation();if(menu&&menu.k===k&&(menu.mode||null)===(mode||null)&&ev){menu=null}else menu={k,mode:mode||null};pop=false;render()},
    pop(ev){if(ev)ev.stopPropagation();pop=!pop;menu=null;render()},
    rtog(k){rOpen[k]=!rOpen[k];render()},rcard(){rCard=!rCard;render()},coTog(){coOpen=!coOpen;render()},
    rns(rk,k,v){routeNs[rk+':'+k]=v;render()},
    typeTakes(k){menu={k:k+'#tc'};render();setTimeout(()=>{const i=main.querySelector('.lv-tcin input');if(i){i.focus();i.select()}},30)},
    dlgClose(){dlg=null;render()},dlgSet(k,v,quiet){if(!dlg)return;dlg[k]=v;if(!quiet)render()},
    // a shot's own Start (a shot never starts by itself when the one before is Done)
    // SY30: any shot left can be started; it moves to where the day is. SY32: one shot at a time, so one still being shot is finished first
    async start(d,k){menu=null;const M=model(d);if(!M)return;const c=M.cur&&!M.cur.ban?M.cur:M.rows.find(r=>r.state==='cur'&&!r.ban);const r=M.rows.find(x=>x.k===k);if(!r)return;
      if(c&&c.k!==k){const v=await GroveAsk.pick(`Finish ${c.name} First?`,'',[['y',`Finish ${c.name} and Start ${r.name}`],['','Cancel']]);if(!v)return;api.done(d,c.k)}
      const t=needT(d,k,'s');if(t==null)return;mut(d,o=>{const st=o.st[k]=Object.assign({},o.st[k]||{});if(st.s==null)st.s=t;o.cur=k;
        const N=model(d,o);const L=N.rows.map(x=>x.k).filter(x=>x!==k);const at=N.rows.filter(x=>x.k!==k).findIndex(x=>x.state==='next');L.splice(at<0?L.length:at,0,k);o.rows=L.concat(o.rows.filter(x=>!L.includes(x)))})},
    step(d,k,x){const t=needT(d,k,'s');if(t==null)return;mut(d,o=>{const st=o.st[k]=Object.assign({},o.st[k]||{});if(st.s==null)st.s=t;st.stp=Object.assign({},st.stp||{});const cur=st.stp[x];
      if(cur&&cur.f==null){cur.f=Math.max(t,cur.s);return}if(cur&&cur.f!=null){st.stp[x]={s:t,g:(cur.g||[]).concat([[cur.s,cur.f]])};return}st.stp[x]={s:t}});
      // a past day has no clock to read: the tap starts the step at its planned time and opens Step times to type the real ones
      if(!isToday(d)){dlg={t:'stp',k};menu=null;render()}},
    stpOpen(k){dlg={t:'stp',k};menu=null;render()},
    stpT(d,k,x,i,j,v){let t=parseT(v);if(t===undefined||(t==null&&j===0)){toast('Type a time like 9:46 AM');render();return}
      {const z=(((rec(d).st[k]||{}).stp)||{})[x],g=z&&stretches(z)[i],bk=bKey(d,k,x,i,j);if(!g)return;if(t!=null&&(late(d,t)||(j?t<g[0]-1:g[1]!=null&&t>g[1]+1))){bad[bk]=v;render();return}delete bad[bk];if(t!=null)t=j?Math.max(t,g[0]):g[1]!=null?Math.min(t,g[1]):t}
      mut(d,o=>{const st=o.st[k];if(!st||!st.stp||!st.stp[x])return false;st.stp=Object.assign({},st.stp);const L=stretches(st.stp[x]);if(!L[i])return false;L[i][j]=t;L.sort((p,q)=>p[0]-q[0]);st.stp[x]=fromStretches(L)})},
    stpDel(d,k,x,i){mut(d,o=>{const st=o.st[k];if(!st||!st.stp||!st.stp[x])return false;st.stp=Object.assign({},st.stp);const L=stretches(st.stp[x]);L.splice(i,1);const z=fromStretches(L);if(z)st.stp[x]=z;else delete st.stp[x]})},
    roll(d,k){if(!isToday(d)){GroveLive.typeTakes(k);return}const t=nowF();mut(d,o=>{const st=o.st[k]=Object.assign({},o.st[k]||{});if(st.s==null)st.s=t;if(st.roll)return false;o.cur=k;st.stp=clone(st.stp||{});const run=Object.keys(st.stp).filter(x=>st.stp[x].f==null);if(run.length)st.rc=run;closeSteps(st,t);st.roll=Date.now();st.rollM=t})},
    // SY31: a Roll pressed by mistake: no take, and the steps it stopped go on
    unroll(d,k){mut(d,o=>{const st=o.st[k]=Object.assign({},o.st[k]||{});if(!st.roll)return false;st.stp=clone(st.stp||{});for(const x of st.rc||[])if(st.stp[x])delete st.stp[x].f;delete st.roll;delete st.rollM;delete st.rc})},
    circ(d,id){if(!GroveTakes.circle(d,id))return;render()},
    cut(d,k){mut(d,o=>{const pl=o.plan;const P={};pl.rows.forEach(r=>P[r.k]=r);cutNow(d,o,k,P)})},
    done(d,k){const t=stamp(d);mut(d,o=>{const pl=o.plan;const P={};pl.rows.forEach(r=>P[r.k]=r);const st=o.st[k]=Object.assign({},o.st[k]||{});if(st.roll)cutNow(d,o,k,P);
      const f=t!=null?t:(st.s!=null?st.s+estOf(o,k,P):null);if(f==null)return false;if(st.s==null)st.s=f;closeSteps(st,f);st.f=Math.max(f,st.s)});menu=null;render()},
    undone(d,k){mut(d,o=>{const st=o.st[k];if(!st)return false;delete st.f});menu=null;render()},
    tc(d,k,v){const n=Math.max(0,Math.round(+v||0));mut(d,o=>{const st=o.st[k]=Object.assign({},o.st[k]||{});st.tc=n});menu=null;render()},
    tm(d,k,f,v,ban){let t=parseT(v);if(t===undefined){toast('Type a time like 8:04 AM');render();return}
      {const o=rec(d),z=((ban?o.ban:o.st)||{})[k]||{},bk=bKey(d,k,f);if(t!=null&&(late(d,t)||f==='f'&&z.s!=null&&t<z.s-1||f==='s'&&z.f!=null&&t>z.f+1)){bad[bk]=v;render();return}delete bad[bk];if(t!=null&&f==='f'&&z.s!=null)t=Math.max(t,z.s);if(t!=null&&f==='s'&&z.f!=null)t=Math.min(t,z.f)}mut(d,o=>{const box=ban?o.ban:o.st;const st=box[k]=Object.assign({},box[k]||{});if(t==null)delete st[f];else st[f]=t;if(f==='s'&&t==null)delete st.f})},
    banGo(d,k,f){const t=needT(d,k,f);if(t==null)return;mut(d,o=>{const st=o.ban[k]=Object.assign({},o.ban[k]||{});if(f==='s'){if(st.s==null)st.s=t}else{if(st.s==null)st.s=t;st.f=t}})},
    banEdit(d,k){mut(d,o=>{delete o.ban[k]});menu=null;render()},
    banDel(d,k){mut(d,o=>{o.rows=o.rows.filter(x=>x!==k);delete o.ban[k];o.rm=(o.rm||[]).filter(x=>x!==k).concat([k])});menu=null;render()},
    banOpen(){dlg={t:'ban',label:'',min:15};pop=false;menu=null;render();setTimeout(()=>{const i=document.getElementById('lvBan');if(i)i.focus()},30)},
    banAdd(d){const L=String(dlg&&dlg.label||'').trim().toUpperCase();if(!L){toast('Type a label');return}const min=Math.max(0,+dlg.min||0);
      mut(d,o=>{const k='b:'+L+'#x'+nid();o.plan.rows.push({k,kind:'BAN',label:L,move:/MOVE/.test(L),ps:null,pt:min,x:true});const M=model(d,o);const at=M.cur?o.rows.indexOf(M.cur.k)+1:(M.next?o.rows.indexOf(M.next.k):o.rows.length);o.rows.splice(Math.max(0,at),0,k)});dlg=null;render()},
    setPri(d,k,p){mut(d,o=>{if(!o.sh[k])return false;o.st[k]=Object.assign({},o.st[k]||{},{pri:p})});menu=null;render()},
    nsOpen(k){const M=model(day);const r=M&&M.rows.find(x=>x.k===k);dlg={t:'ns',k,v:r&&r.pri==='I'?'cut':'need'};menu=null;render()},
    ns(d,k,v){mut(d,o=>{const st=o.st[k]=Object.assign({},o.st[k]||{});if(st.roll){const P={};o.plan.rows.forEach(r=>P[r.k]=r);cutNow(d,o,k,P)}if(!st.ns&&st.s!=null&&st.f==null){const t=stamp(d);st.nsAt=t!=null?t:st.s;st.stp=clone(st.stp||{});closeSteps(st,st.nsAt)}st.ns=v});dlg=null;menu=null;render()},
    // SY28: it comes back with its times and takes; if another shot is being shot by now, it's back as finished when it was dropped
    restore(d,k){mut(d,o=>{const st=o.st[k];if(!st)return false;const M=model(d,o);const other=M.rows.some(r=>r.state==='cur'&&!r.ban);delete st.ns;delete st.abs;if(other&&st.s!=null&&st.f==null){const L=GroveTakes.view(H(),d);const e2=Math.max(st.s,...L.takes.concat(L.hid).filter(t=>t.s===k&&t.t!=null).map(t=>t.t+(t.len||0)/60));st.f=st.nsAt!=null?Math.max(st.nsAt,e2):e2}delete st.nsAt});menu=null;render()},
    rename(d,k){dlg={t:'ren',k};menu=null;render();setTimeout(()=>{const i=document.getElementById('lvRen');if(i){i.focus();i.select()}},30)},
    renameGo(d){const v=String(dlg&&dlg.v!=null?dlg.v:'').trim();const k=dlg&&dlg.k;if(!k)return;mut(d,o=>{const st=o.st[k]=Object.assign({},o.st[k]||{});if(v)st.nm=v;else delete st.nm});dlg=null;render()},
    absorb(d,k,x){mut(d,o=>{const P={};o.plan.rows.forEach(r=>P[r.k]=r);const st=o.st[x]=Object.assign({},o.st[x]||{});st.abs=k;if(o.sh[k]){const p=hi(priOf(o,k,P),priOf(o,x,P));o.st[k]=Object.assign({},o.st[k]||{},{pri:p})}});menu=null;render()},
    merge(d,k,x){mut(d,o=>{const P={};o.plan.rows.forEach(r=>P[r.k]=r);const ord=[k,x].sort((p,q)=>o.rows.indexOf(p)-o.rows.indexOf(q));mergeInto(o,ord,null,P)});menu=null;render()},
    unmerge(d,k){mut(d,o=>{const L=o.sh[k];if(!L||!L.from)return false;const ms=o.st[k]||{};for(const x of L.from)if(o.st[x]){delete o.st[x].mrg;if(o.st[x].roll){if(ms.roll===o.st[x].roll);else{delete o.st[x].roll;delete o.st[x].rollM}}}delete o.sh[k];delete o.st[k];o.rows=o.rows.filter(y=>y!==k)});menu=null;render()},
    addOpen(after,sc){const M=model(day);if(!M)return;if(!sc){const r=M.rows.find(x=>x.k===after);sc=r&&r.sh?String(r.sh.sc):null}if(!sc){toast('Pick a scene');return}
      dlg={t:'add',sc:String(sc),after:after||(M.cur?M.cur.k:null),pri:'W',act:''};menu=null;pop=false;render();setTimeout(()=>{const i=document.getElementById('lvAct');if(i)i.focus()},30)},
    addShot(d){if(!dlg)return;const sc=dlg.sc;const after=dlg.after;const act=String(dlg.act||'').trim();const pri=dlg.pri||'W';
      mut(d,o=>{const k='L'+nid();const cast=((S[sc]||{}).cast||[]).slice();o.sh[k]={sc,sh:nextLetter(sc),act,cast,type:[],pri,add:1};const i=after?o.rows.indexOf(after):-1;
        if(i>=0)o.rows.splice(i+1,0,k);else{const M=model(d,o);const w=M.rows.find(r=>r.ban&&/^WRAP/i.test(r.label));const j=w?o.rows.indexOf(w.k):o.rows.length;o.rows.splice(j,0,k)}});dlg=null;render()},
    addExtra(d,id){const x=prio().prx[id];if(!x)return;mut(d,o=>{const M=model(d,o);const k='L'+nid();o.sh[k]={sc:String(x.sc),sh:x.sh,act:x.act||'',cast:((S[x.sc]||{}).cast||[]).slice(),type:[],pri:'I',ex:id};
      const af=[...M.rows].reverse().find(r=>!r.ban&&r.sh&&String(r.sh.sc)===String(x.sc)&&r.state!=='gone');const i=af?o.rows.indexOf(af.k):-1;o.rows.splice(i>=0?i+1:o.rows.length,0,k)})},
    addOwed(d,k,from){const h=H();const src=h&&h.get('live~'+from);const so=src&&src.d||{};
      mut(d,o=>{if(o.rows.includes(k)){const st=o.st[k];if(st&&st.ns){delete st.ns;return}return false}
        if(so.sh&&so.sh[k])o.sh[k]=Object.assign({},so.sh[k],{owed:from,add:0});else{o.ow=Object.assign({},o.ow||{},{[k]:from})}
        const M=model(d,o);const i=M.cur?o.rows.indexOf(M.cur.k)+1:(M.next?o.rows.indexOf(M.next.k):o.rows.length);o.rows.splice(Math.max(0,i),0,k)});pop=false;render()},
    use(d,key){const M=model(d);const r=routes(M).find(x=>x.key===key);if(!r||r.later)return;mut(d,o=>{const P={};o.plan.rows.forEach(z=>P[z.k]=z);const m=r.mods;
      for(const k in m.ns||{})o.st[k]=Object.assign({},o.st[k]||{},{ns:m.ns[k]});for(const k in m.tkp||{})o.st[k]=Object.assign({},o.st[k]||{},{tkp:m.tkp[k]});for(const k in m.trm||{})o.st[k]=Object.assign({},o.st[k]||{},{trm:m.trm[k]});for(const g of m.merge||[])mergeInto(o,g.from,g.act,P,g.fb,g.est)});rOpen={};render()},
    untrim(d,k){mut(d,o=>{const st=o.st[k];if(!st||st.trm==null)return false;delete st.trm})},
    request(d){const M=model(d);if(!M)return;mut(d,o=>{o.req={wrap:Math.round(M.camEst),by:uid(),name:myName(),at:Date.now(),st:'wait'}})},
    approve(d,yes){mut(d,o=>{if(!o.req)return false;const me={by:uid(),name:myName(),at:Date.now()};if(yes&&isProducer()){o.tgt=o.req.wrap;o.req.st='ok';o.req.dec=me}else if(yes)return false;else if(isProducer()&&o.req.st==='wait'){o.req.st='no';o.req.dec=me}else if(o.req.by===uid())o.req=null;else return false})},
    approveNow(d){if(!isProducer())return;const M=model(d);mut(d,o=>{o.tgt=Math.round(M.camEst);const me={by:uid(),name:myName(),at:Date.now()};o.req=Object.assign({by:me.by,name:me.name,at:me.at},o.req&&o.req.st==='wait'?o.req:{},{wrap:o.tgt,st:'ok',dec:me})})},
    clearTgt(d){mut(d,o=>{o.tgt=null;o.req=null})},
    planOk(d){mut(d,o=>{const p=pending(d,o);if(!p)return false;applyPlan(d,o,p)})},planNo(d){mut(d,o=>{const p=pending(d,o);if(!p)return false;o.ig=p.sig})},
    prShow(sc){prOpen[String(sc)]=true},
    // Priorities
    pri(id,p){mutPrio(Q=>{Q.pri[id]=p})},minT(id,v){mutPrio(Q=>{const n=Math.round(+v);if(!String(v).trim()||!(n>0))delete Q.minT[id];else Q.minT[id]=n})},
    fbm(sc,v){mutPrio(Q=>{Q.fbm=Q.fbm||{};const n=Math.round(+v);if(!String(v).trim()||!(n>0))delete Q.fbm[sc];else Q.fbm[sc]=n})},
    fb(sc,v){mutPrio(Q=>{if(String(v).trim())Q.fb[sc]=String(v);else delete Q.fb[sc]})},
    exAdd(sc){mutPrio(Q=>{const id='x'+nid();Q.prx[id]={id,sc:String(sc),sh:nextLetter(sc),act:''}});prOpen[sc]=true;setTimeout(()=>{const L=main.querySelectorAll('tr.lv-x input.lv-fb');if(L.length)L[L.length-1].focus()},40)},
    exAct(id,v){mutPrio(Q=>{if(Q.prx[id])Q.prx[id].act=String(v)})},exDel(id){mutPrio(Q=>{delete Q.prx[id]})},
    exMove(id){const x=prio().prx[id];if(!x)return;if(!can('seq')){toast('Moving a shot onto the Shot List needs Edit on the Sequencer');return}
      const nid2=seqId();SEQ.shots[nid2]={id:nid2,sc:String(x.sc),sh:x.sh,type:[],lens:'',rig:'',mv:[],light:'',act:x.act||'',cast:((S[x.sc]||{}).cast||[]).slice(),dn:[],blk:null,reh:null,tk:null,reset:'Normal',ov:null,notes:''};
      mutPrio(Q=>{delete Q.prx[id];Q.pri[nid2]='W'});if(typeof saveNow==='function')saveNow();render()},
    prTog(sc){prOpen[sc]=!prOpen[sc];render()},prAll(on){const Q=prio();const L=new Set(seqShots().map(s=>String(s.sc)).concat(Object.values(Q.prx).map(x=>String(x.sc))));prOpen={};if(on)L.forEach(sc=>prOpen[sc]=true);render()},
    // Owed
    owedTo(k,from,to){if(!can('seq')){toast('Deciding owed shots needs Edit on the Sequencer');return}const h=H();const src=h.get('live~'+from);const so=(src&&src.d)||{};
      let id=k;if(!SEQ.shots[k]){const x=(so.sh||{})[k];if(!x)return;id=seqId();SEQ.shots[id]={id,sc:String(x.sc),sh:x.sh,type:x.type||[],lens:'',rig:'',mv:[],light:'',act:x.act||'',cast:(x.cast||[]).slice(),dn:[],blk:null,reh:null,tk:null,reset:'Normal',ov:null,notes:''}}
      const sd=seqDayOf(to);const w=sd.rows.findIndex(r=>r.t==='BAN'&&/^WRAP/i.test(r.label));sd.rows.splice(w<0?sd.rows.length:w,0,{t:'SHOT',id,ov:{},tot:null});
      SEQ.owed=Object.assign({},SEQ.owed||{},{[k]:{to,d:from}});if(typeof saveNow==='function')saveNow();
      // SY33: a day already being tracked has its own copy of the plan: the shot joins that too
      if(has(to)&&can('live'))mut(to,o=>{if(o.rows.includes(id)){const st=o.st[id];if(st)delete st.ns}else{const M=model(to,o);const w2=M.rows.find(r=>r.ban&&/^WRAP/i.test(r.label));const j=w2?o.rows.indexOf(w2.k):-1;o.rows.splice(j<0?o.rows.length:j,0,id)}o.ow=Object.assign({},o.ow||{},{[id]:from})},true);
      toast(`Added to ${dayLabel(to).split(' · ')[0]}`);render()},
    owedCut(k,from){if(!can('seq')){toast('Deciding owed shots needs Edit on the Sequencer');return}SEQ.owed=Object.assign({},SEQ.owed||{},{[k]:{cut:true,d:from}});if(typeof saveNow==='function')saveNow();render()},
    // Pace → Timing (one tap; the Sequencer's Timing page changes for the days not yet shot)
    apply(id){if(!can('seq')){toast('Changing Timing needs Edit on the Sequencer');return}const x=fits().find(f=>f.id===id);if(!x)return;const T=SEQ.t;
      if(id==='tk'){if(T.fmt==='Digital')T.tkDig=x.v;else T.tkFilm=x.v}else if(id==='reset')SEQ.reset.Normal=x.v;else{const i=id.indexOf(':');const g=id.slice(0,i),k=id.slice(i+1);if(g==='light')T.light[k]=x.v;else if(g==='rig')SEQ.rigs[k]=x.v;else T[g][k]=x.v}
      if(typeof saveNow==='function')saveNow();toast(`${x.l} set to ${x.to.replace(' average','')}`);render()}};
  if(window.GroveGo&&GroveGo.view)GroveGo.view('live','live',()=>({day,paceScope,paceTab}),o=>{({day=day,paceScope=paceScope,paceTab=paceTab}=o)});
  window.GroveLive=api;
})();
