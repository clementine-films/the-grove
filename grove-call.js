/* The Grove · Call Sheets · Days.
   One page per shoot day, four tabs (Day · Schedule · Cast · Crew), the day's times pinned on top, and on the right
   what needs a decision plus the Sheets / Sent list.
   Records (area 'call'):
     cs~D    the day's call-sheet data: day info, typed times (t), extra rows, cast/featured extra/background details,
             today-only places, Sent per person (with what each person got), revision, decided items.
     cscfg   production-wide defaults (places used every day).
     csig    the scenes each day had when last seen, so a day whose whole work moves to another day takes its
             call-sheet work with it (weather, light and Sent stay with the date).
   Shared with Travel (trv~D): crew call, crew meet, the day's cast report-to, and each person's own call, report-to,
   early wrap and Off. Either page edits the same values.
   Times: every row starts when the one above ends; a typed time holds. Typed times never write back to the Schedule
   or the Sequencer. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const GP=()=>window.GrovePeople,GT=()=>window.GroveTravel,GC=()=>window.GroveChange;
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const clk=m=>m==null||isNaN(m)?'—':clock(m);
  const parseT=v=>GroveTime.read(v,GroveTime.callOf(day));
  const plural=(n,w,p)=>`${n} ${n===1?w:(p||w+'s')}`;
  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['call'])};
  const uid=()=>(window.CFAccount&&CFAccount.user()||{}).uid||'';
  const DATEBOUND=['weather','hi','lo','feel','sunO','lightO','sent','rev','revAt','pend','hist'];
  const OPT=['Catering','Basecamp'];
  // People 64 (fix-1 1.8, her Dec 15 answer): holding and parking live on the location; a day's own spot is a Parking or
  // Holding place added on that day's Map (Travel › Map). A crew parking / holding picked in Set Operations before this
  // only fills a gap until the location has its own.
  const SPOT=[['Holding','hold','holding','Holding'],['Parking','park','parking','Crew Parking']];
  function mapSpots(d,k){const h=H();const r=h&&h.get('tmap~'+d);return ((r&&r.d&&r.d.places)||[]).filter(p=>!p.auto&&(p.ty||[]).includes(k)&&(String(p.name||'').trim()||String(p.addr||'').trim()))}
  function spotsOf(d,locs,c,ops){c=c||cs(d);ops=ops||(GP()?GP().ops():[]);const out={};
    for(const [lab,k,f,oty] of SPOT){const MS=mapSpots(d,k);
      if(MS.length){out[lab]=MS.map(p=>({name:String(p.name||p.addr).trim(),addr:String(p.addr||'').trim(),today:true,id:p.id,dest:{t:'call',p:'Travel',f:`[data-row="pl:${p.id}"] .tm-nm`,o:{tday:d,run:['GroveTMap.setTab','map']},title:'Map · Travel'}}));continue}
      const ov=c.places&&c.places[oty]!==undefined?c.places[oty]:(cfg().places||{})[oty];const old=ov?ops.find(o=>o.id===ov&&o.type===oty):null;
      out[lab]=locs.map(L=>{const v=String(((typeof LOCS!=='undefined'&&LOCS)||{})[L.n]&&LOCS[L.n][f]||'').trim();const dest={t:'loc',p:'Shooting Locations',f:'#gpl-'+f,o:{run:['GrovePeople.pickLoc',L.n]},title:'Locations'};
        if(v)return {name:v,addr:'',loc:L.n,dest};if(old)return {name:old.name||old.address||'',addr:old.address||'',loc:L.n,old:1,dest};return {name:'',addr:'',loc:L.n,dest}})}
    return out}
  const ROWTYPES=[['MEAL','Meal',30],['MOVE','Company Move',30],['SMOVE','Small Unit Move',20],['RESET','Reset / Setup',15],['PREP','Prep',15],['TRAVEL','Travel',20],['NOTE','Note',0]];
  const TAG={PREP:'PREP',MEAL:'MEAL',MOVE:'MOVE',SMOVE:'MOVE',RESET:'RESET',TRAVEL:'TRAVEL',NOTE:'NOTE',HOLD:'HOLD',WRAP:'WRAP'};
  let day=null,tab='day',more=false,menu=false;

  // ---------- records
  const blankCS=()=>({label:'',walkies:'',trains:'',weather:'',hi:'',lo:'',feel:'',sunO:'',lightO:'',safety:'',note:'',places:{},locO:{},t:{},extra:[],cast:{},dp:{},bg:null,sent:{},hist:[],rev:0,revAt:0,pend:0,keep:{},seen:{},moved:null});
  const blankTRV=()=>({meet:'',crewCall:null,loadIn:null,loadOut:null,veh:[],ppl:{},cargo:{},moves:{}});
  function cs(d){const h=H();const r=h&&h.get('cs~'+d);return Object.assign(blankCS(),r&&r.d?clone(r.d):{})}
  function putCS(d,o){const h=H();if(!h||!canEdit())return false;return h.put('cs~'+d,{t:'cs',ar:'call',w:['call'],d:o})}
  /* CT13: the Crew Meet used every day, until a day has its own: cscfg.meet = {id, from}. It counts on days shot on or after the day it was set.
     A plan read here or in Travel carries it as meet with _md; meetFix takes it back off before a save. meetX = no Crew Meet on this day only.
     A day whose meet is emptied has none, unless _us says to use the everyday one */
  const isoDay=d=>((typeof DAYS!=='undefined'&&DAYS[d])||{}).iso||'';
  const meetDef=d=>{const h=H();const r=h&&h.get('cscfg');const m=r&&r.d&&r.d.meet;if(!m||!m.id)return '';const i=isoDay(d);return i&&m.from&&i<m.from||!GP()||!GP().meetOf(m.id)?'':m.id};
  const meetFill=(d,p)=>{const m=p.meetX?'':meetDef(d);if(m&&(!p.meet||p.meet===m)){p.meet=m;p._md=m}return p};
  const meetFix=p=>{const m=p._md;if(m&&p.meet===m)p.meet='';else if(!p.meet&&!p._us&&(cfg().meet||{}).id)p.meetX=1;if(p.meet||p._us)delete p.meetX;delete p._md;delete p._us;return p};
  // v = '' : no Crew Meet every day. Days already shot keep the one they had
  function meetEvery(v){const h=H();if(!h||!canEdit())return;const t=GroveTime.isoDay();const go=()=>{
      for(const d of days()){const i=isoDay(d);if(!i||i>=t)continue;const p=tv(d);if(p._md){delete p._md;h.put('trv~'+d,{t:'trv',ar:'call',w:['call'],d:p})}}
      const c=cfg();if(v)c.meet={id:v,from:t};else delete c.meet;putCfg(c)};h.joinStep?h.joinStep(go):go()}
  function tv(d){const h=H();const r=h&&h.get('trv~'+d);return meetFill(d,Object.assign(blankTRV(),r&&r.d?clone(r.d):{}))}
  function putTV(d,p){const h=H();if(!h||!canEdit())return false;meetFix(p);return h.put('trv~'+d,{t:'trv',ar:'call',w:['call'],d:p})}
  function cfg(){const h=H();const r=h&&h.get('cscfg');return Object.assign({places:{}},r&&r.d?clone(r.d):{})}
  function putCfg(c){const h=H();if(h&&canEdit())h.put('cscfg',{t:'cscfg',ar:'call',w:['call'],d:c})}
  const mark=(p,k,w)=>{p.chg=Object.assign({},p.chg||{},{[k]:{u:uid(),at:Date.now(),w}})};

  function evalE(){try{return schedE()}catch(x){return window._E||{L:{}}}}
  const days=()=>Object.keys(DAYS).map(Number).sort((x,y)=>x-y);
  const seqd=d=>!!(SEQ.days&&SEQ.days[d]&&(SEQ.days[d].rows||[]).some(r=>r.t!=='BAN'));
  const rk=r=>r.pt?r.sc+'#'+r.pt:String(r.sc);
  const splitList=v=>String(v||'').split(/\s*[,;\n]\s*/).map(x=>x.trim()).filter(Boolean);
  const r15=m=>Math.floor(m/15)*15;

  // each unbroken run of a scene's shots, across the Sequencer's days (pt 1, pt 2… when a scene has more than one)
  // the day's rows as it is really shot: with its current revision (SP74)
  const dayRows=d=>window.GroveRev&&GroveRev.rows?GroveRev.rows(d):((SEQ.days[d]||{}).rows||[]).map(r=>({r,sh:r.t==='SHOT'?SEQ.shots[r.id]:null}));
  const onDay=(d,fn)=>window.GroveRev&&GroveRev.on?GroveRev.on(d,fn):fn();
  function runs(){const out={};for(const d of Object.keys(SEQ.days||{}).map(Number).sort((x,y)=>x-y)){let cur=null;
      for(const {r,sh} of dayRows(d)){if(!sh)continue;const sc=String(sh.sc);
        if(cur&&cur.sc===sc)cur.ids.push(r.id);else{cur={sc,d,ids:[r.id]};(out[sc]=out[sc]||[]).push(cur)}}}
    for(const sc in out)out[sc].forEach((u,i)=>u.pt=out[sc].length>1?i+1:0);return out}
  // "14A–14C, 14E": only shots that follow one another share a dash (SP27); the Board's own words for a part
  const letters=(ids,d)=>onDay(d,()=>{const L=ids.filter(id=>SEQ.shots[id]);return L.length?partShots({sc:SEQ.shots[L[0]].sc,ids:L}):''});
  /* a part's pages: its own on the Board; else, as when the Schedule has the scene whole and its shots fall either side of a meal, its share
     of what is left of the scene by how many of the shots are in it, so the parts always add up to the scene */
  function partE8(sc,pt,d,R){if(!pt)return S[sc]?S[sc].e8:0;const all=S[sc]?+S[sc].e8||0:0,U=((R||runs())[sc]||[]);const strip=u=>(dayBoard()[u.d]||[]).find(x=>x.t==='STRIP'&&String(x.sc)===String(sc)&&x.pt===u.pt);
    const me=U.find(u=>u.pt===pt&&u.d===+d),r=strip({d,pt});if(r)return rowE8(r);if(!me)return all;const open=U.filter(u=>!strip(u));const left=Math.max(open.length,all-U.filter(u=>strip(u)).reduce((s,u)=>s+rowE8(strip(u)),0));
    const n=open.reduce((s,u)=>s+u.ids.length,0)||1;let cum=0,was=0;for(const u of open){cum+=u.ids.length;const to=Math.round(left*cum/n);if(u===me)return Math.max(1,to-was);was=to}return all}

  // ---------- the day, worked out: rows, times, people, places
  function source(d,E){const L=E.L[d];if(!L)return null;const rows=[];const n={};const kk=k=>{n[k]=(n[k]||0)+1;return k+':'+(n[k]-1)};
    const banner=(lab,move)=>/CREW CALL|SET ?UP/i.test(lab)&&!n.PREP?'PREP':/MEAL|LUNCH/i.test(lab)?'MEAL':move||/MOVE/i.test(lab)?'MOVE':/WRAP/i.test(lab)?'WRAP':/RESET/i.test(lab)?'RESET':/TRAVEL/i.test(lab)?'TRAVEL':/PREP/i.test(lab)?'PREP':'NOTE';
    if(seqd(d)){const C=seqCalc(d);const R=runs();let cur=null;
      for(const o of C.rows){if(o.r.scn){cur=null;if(!o.stale){const x={kind:'SCENE',sc:String(o.r.scn),pt:0,ids:[],s:o.start,dur:o.tot||0,board:1};x.key='sc:'+rk(x);rows.push(x)}continue}if(o.r.t==='BAN'){cur=null;const k=banner(o.r.label||'',o.r.move);rows.push({key:kk(k),kind:k,label:k==='PREP'&&!rows.length?'Crew call & set up':k==='MEAL'?'Meal':k==='WRAP'?'Wrap':(o.r.label||k),s:o.start,dur:o.tot||0});continue}
        if(!o.sh)continue;const sc=String(o.sh.sc);
        if(cur&&cur.sc===sc){cur.ids.push(o.r.id);cur.dur=o.start+(o.tot||0)-cur.s;continue}
        const u=(R[sc]||[]).find(x=>x.ids.includes(o.r.id));const pt=u?u.pt:0;
        cur={kind:'SCENE',sc,pt,ids:[o.r.id],s:o.start,dur:o.tot||0};cur.key='sc:'+rk(cur);/* the same scene picked up again after a meal or a banner is its own row, with a time of its own */const n2=rows.filter(x=>x.kind==='SCENE'&&x.sc===sc&&x.pt===pt).length;if(n2){cur.key+=':'+(n2+1);cur.again=n2}rows.push(cur)}
      // SH1: a scene the Schedule has on this day with no shots in any shooting order and no scene row here still belongs
      // to the day: it goes in at its Schedule place, with its Schedule length
      for(const b of missing(d,E)){const x={kind:'SCENE',sc:String(b.sc),pt:b.pt||0,ids:[],s:b.start,dur:b.end-b.start,board:1};x.key='sc:'+rk(x);
        const after=b.prevSc;let at=-1;
        for(let i=after.length-1;i>=0&&at<0;i--)for(let j=rows.length-1;j>=0;j--)if(rows[j].kind==='SCENE'&&rows[j].sc===after[i]){at=j+1;break}
        if(at<0){at=rows.findIndex(r=>r.kind==='SCENE');if(at<0){at=rows.findIndex(r=>r.kind==='WRAP');if(at<0)at=rows.length}}
        if(at>0&&rows[at-1].s!=null)x.s=rows[at-1].s+(rows[at-1].dur||0);rows.splice(at,0,x)}}
    else for(const r of L.rows){if(r.t==='DAY'||r.t==='END')continue;
      if(r.t==='STRIP'){rows.push({key:'sc:'+rk(r),kind:'SCENE',sc:String(r.sc),pt:r.pt||0,ids:(r.ids||[]).slice(),s:r.start,dur:r.end-r.start,board:1});continue}
      const k=r.t==='HOLD'?'NOTE':r.t==='PREP'&&!rows.length?'PREP':r.t in TAG?r.t:'NOTE';
      rows.push({key:kk(k),kind:k,label:k==='PREP'&&!rows.length?'Crew call & set up':k==='MEAL'?'Meal':k==='WRAP'?'Wrap':(r.label||r.t),s:r.start,dur:r.end-r.start})}
    if(!rows.some(r=>r.kind==='WRAP')){const last=rows[rows.length-1];rows.push({key:'WRAP:0',kind:'WRAP',label:'Wrap',s:last?last.s+last.dur:(DAYS[d]||{}).call||420,dur:P.rows.WRAP||30})}
    return rows}

  // Board scenes on a sequenced day that the Sequencer has nothing for (no shot on any day, no scene row on this one, not taken out by hand)
  function missing(d,E){if(!seqd(d))return [];const sd0=SEQ.days[d]||{rows:[]};const onB=(dayBoard()[d]||[]).filter(r=>r.t==='STRIP');if(!onB.length)return [];
    // nothing to add when every Board scene of the day has a scene row or a shot somewhere (most days): skip the full check
    const quick=new Set((sd0.rows||[]).filter(r=>r.scn).map(r=>String(r.scn)));for(const k in SEQ.days)for(const r of SEQ.days[k].rows||[])if(r.t==='SHOT'&&SEQ.shots[r.id])quick.add(String(SEQ.shots[r.id].sc));
    if(onB.every(r=>quick.has(String(r.sc))||!S[r.sc]||S[r.sc].cut||(sd0.nos||[]).map(String).includes(String(r.sc))))return [];
    const L=(E||evalE()).L[d];if(!L)return [];const sd=SEQ.days[d]||{rows:[]};const nos=(sd.nos||[]).map(String);
    const shot=new Set();for(const k in SEQ.days)for(const r of SEQ.days[k].rows||[])if(r.t==='SHOT'&&SEQ.shots[r.id])shot.add(String(SEQ.shots[r.id].sc));
    const here=new Set((sd.rows||[]).filter(r=>r.scn).map(r=>String(r.scn)));
    return L.rows.filter(b=>b.t==='STRIP'&&S[b.sc]&&!S[b.sc].cut&&!shot.has(String(b.sc))&&!here.has(String(b.sc))&&!nos.includes(String(b.sc))).map(b=>Object.assign({},b,{prevSc:L.rows.slice(0,L.rows.indexOf(b)).filter(r=>r.t==='STRIP').map(r=>String(r.sc))}))}
  // a past shoot day keeps the people who were here then (grove-people.js asOf)
  function model(d,o){return window.GroveSeqSync?GroveSeqSync.held(()=>modelH(d,o)):modelH(d,o)}
  function modelH(d,o){return GP()&&GP().asOf?GP().asOf(d,()=>model_(d,o)):model_(d,o)}
  function model_(d,o){o=o||{};const E=o.E||evalE();const src=source(d,E);if(!src)return null;
    const c=o.cs||cs(d),p=o.tv||tv(d);const ops=GP()?GP().ops():[];
    // extra rows typed in on the call sheet go after the row they were added under
    let rows=src.map(r=>Object.assign({},r));
    for(const x of c.extra||[]){const t=ROWTYPES.find(y=>y[0]===x.type)||ROWTYPES[6];const row={key:'x:'+x.id,kind:x.type,label:x.label||t[1],dur:+x.min||0,extra:x.id,s:null};
      let i=rows.findIndex(r=>r.key===x.after);if(i<0)i=rows.findIndex(r=>r.kind==='WRAP')-1;rows.splice(i+1,0,row)}
    // wrap row: its length is the crew load-out
    const wr=rows.find(r=>r.kind==='WRAP');if(wr&&p.loadOut!=null)wr.dur=+p.loadOut;
    // times: each row starts when the one above ends; a typed time holds
    let t=rows.length?(rows[0].s??0):((DAYS[d]||{}).call||420),prevEnd=null;
    for(let i=0;i<rows.length;i++){const r=rows[i];const own=!r.extra&&(r.kind==='MEAL'||(r.kind==='PREP'&&i===0));const ty=own?null:c.t[r.key];r.home=own;if(r.s==null)r.s=t;r.typed=!!(ty&&ty.t!=null);r.start=r.typed?ty.t:t;r.over=prevEnd!=null&&r.start<prevEnd-0.01?prevEnd-r.start:0;r.end=r.start+r.dur;t=r.end;prevEnd=r.end}
    const scenes=rows.filter(r=>r.kind==='SCENE');const RU=scenes.some(r=>r.pt)?runs():null;
    for(const r of scenes){const s=S[r.sc]||{};const whole=!r.pt;
      r.cast=whole||!r.ids.length?(s.cast||[]).slice():[...new Set(onDay(d,()=>r.ids.flatMap(id=>((SEQ.shots[id]||{}).cast||[]).map(Number))))].sort(castCmp);
      if(!r.cast.length&&!whole)r.cast=(s.cast||[]).slice();
      r.e8=partE8(r.sc,r.pt,d,RU);r.shots=r.ids.length||(()=>{try{const x=est(r.sc);return x.has?x.n:null}catch(er){return null}})();r.letters=r.ids.length?letters(r.ids,d):'';
      r.lab=typeof ptLab==='function'?ptLab(r.sc,r.pt):r.sc+(r.pt?' pt '+r.pt:'');r.dps=splitList((s.d||{})['Featured Extras']);
      // someone untagged after the day was shot was still there (GS38)
      if(window.GroveGone){const K=GroveGone.kept(d,r.sc,r.pt);if(K.cast.length)r.cast=[...new Set(r.cast.concat(K.cast))].sort(castCmp);if(K.dps.length)r.dps=[...new Set(r.dps.concat(K.dps))]}}
    // a scene shot either side of a meal is on the day once: its rows share its pages by their shots, so the day's total is right
    for(const r of scenes.filter(x=>x.again===1)){const G=scenes.filter(x=>x.sc===r.sc&&x.pt===r.pt&&(x.ids.length||x===r)),all=G[0].e8,n=G.reduce((s,x)=>s+x.ids.length,0)||1;let cum=0,was=0;G.forEach((x,i)=>{cum+=x.ids.length;const to=i===G.length-1?all:Math.min(all,Math.max(was+(all>=G.length?1:0),Math.round(all*cum/n)));x.e8=to-was;was=to});G.slice(0,-1).forEach(x=>x.more=1)}
    const prep=rows.find(r=>r.kind==='PREP');const onset=prep?prep.start:(rows[0]?rows[0].start:420);
    const meetOp=GP().meetOf(p.meet);
    const crewCall=p.crewCall!=null?(p.crewCall-onset>720?p.crewCall-1440:p.crewCall):(meetOp?onset-60:onset);
    const meal=rows.find(r=>r.kind==='MEAL');const first=scenes[0]||null;
    const wrapStart=wr?wr.start:(rows.length?rows[rows.length-1].end:onset);const loadOut=wr?wr.dur:0;const release=wrapStart+loadOut;
    const castRep=p.castRep==='meet'&&meetOp?'meet':'set';
    // DOOD status, from the Schedule
    let code={};try{for(const it of doodRows(E,'Cast').items||[]){const x=(it.code[d]||'').split('/')[0].replace(/^P/,'').replace(/D$/,'');if(x)code[it.ck]=x}}catch(er){}
    // cast
    const gn=k=>CAST[k]||!window.GroveGone?{}:GroveGone.wasCh(k);
    const cb={};for(const r of scenes)for(const k of r.cast){const x=cb[k]||(cb[k]={first:r.start,last:r.end,scs:[]});x.first=Math.min(x.first,r.start);x.last=Math.max(x.last,r.end);x.scs.push(r.lab)}
    // an actor in two of the day's roles comes once: called for the first of them, released after the last
    const who=k=>GP()&&GP().mainId?GP().mainId(GP().castPP(k).id):'pp~c'+k;const span={};for(const k in cb){const w=who(k),s=span[w]||(span[w]={first:1e9,last:-1e9});s.first=Math.min(s.first,cb[k].first);s.last=Math.max(s.last,cb[k].last)}
    const cast=Object.keys(cb).sort(castCmp).map(k=>{const pp=GP()?GP().castPP(k):{id:'pp~c'+k};const pid=who(k);const pl=p.ppl[pid]||{};const cc=c.cast[k]||{};const x=Object.assign({},cb[k],span[pid]);
      const wcall=r15(x.first-P.prep);const call=pl.call!=null?pl.call:wcall;const st=code[k]||'W';
      const rem=[];if(st==='WF'||st==='SWF')rem.push('Wraps from the show today');if(pl.way==='pickup'){const sp=GP()?GP().startSpot(pp):{at:''};const at=pl.pick||(sp.home?'':sp.at);rem.push('Picked up'+(at?', '+at:''))}
      return {ck:k,id:pid,...(pp._g?{gid:pp._g}:{}),pp,name:(GP()?GP().creditName(pp):'')||(CAST[k]||{}).actor||gn(k).n||'',ch:(CAST[k]||{}).ch||gn(k).ch||'',status:st,first:x.first,last:x.last,scs:x.scs,
        call,callT:pl.call!=null,wcall,hmu:cc.hmu!=null?cc.hmu:call,hmuT:cc.hmu!=null,onset:cc.onset!=null?cc.onset:x.first,onsetT:cc.onset!=null,
        rep:pl.rep||castRep,repT:!!pl.rep,rem:cc.rem!=null?cc.rem:rem.join('; '),remT:cc.rem!=null,release:x.last,minor:!!(pp.minor)}});
    // featured extras
    const db={};for(const r of scenes)for(const role of r.dps){const x=db[role]||(db[role]={first:r.start,last:r.end,scs:[]});x.first=Math.min(x.first,r.start);x.last=Math.max(x.last,r.end);if(!x.scs.includes(r.lab))x.scs.push(r.lab)}
    const dps=Object.keys(db).sort().map(role=>{const pp=GP()?GP().dpPP(role):{id:'pp~d'+role};const pl=p.ppl[pp.id]||{};const cc=c.dp[role]||{};const x=db[role];const wcall=r15(x.first-P.prep);const call=pl.call!=null?pl.call:wcall;
      return {role,id:pp.id,...(pp._g?{gid:pp._g}:{}),pp,name:GP()?GP().creditName(pp):'',scs:x.scs,first:x.first,last:x.last,call,callT:pl.call!=null,wcall,hmu:cc.hmu!=null?cc.hmu:call,hmuT:cc.hmu!=null,onset:cc.onset!=null?cc.onset:x.first,onsetT:cc.onset!=null,rep:pl.rep||castRep,repT:!!pl.rep,rem:cc.rem||'',release:x.last}});
    // background: what's typed, or one row worked out from the day's scenes
    const bgScs=scenes.filter(r=>(+(S[r.sc]||{}).bg||0)>0||((S[r.sc]||{}).els||[]).some(id=>EL[id]&&EL[id].cat==='Background'));
    const startOf=list=>{const ss=scenes.filter(r=>list.includes(r.lab)||list.includes(String(r.sc)));return ss.length?Math.min(...ss.map(r=>r.start)):null};
    let bg;if(Array.isArray(c.bg))bg=c.bg.map((x,i)=>{const L=splitList(x.scs);const f=startOf(L);const w=f!=null?r15(f-P.prep):null;return Object.assign({i,typed:true},x,{call:x.call!=null?x.call:w,callT:x.call!=null,rep:x.rep||castRep,repT:!!x.rep})});
    else{bg=[];if(bgScs.length){const qty=Math.max(0,...bgScs.map(r=>+(S[r.sc]||{}).bg||0));const desc=[...new Set(bgScs.flatMap(r=>((S[r.sc]||{}).els||[]).map(id=>EL[id]).filter(x=>x&&x.cat==='Background').map(x=>x.name)))].join(', ');
      const f=Math.min(...bgScs.map(r=>r.start));bg.push({i:0,worked:true,qty:qty||'',desc,scs:[...new Set(bgScs.map(r=>r.lab))].join(', '),call:r15(f-P.prep),callT:false,rep:castRep,repT:false,rem:''})}}
    // crew
    const seen=new Set();const crew=[];
    for(const x of GP()?GP().crewRoles():[]){if(seen.has(x.p.id))continue;seen.add(x.p.id);const pp=x.p;const pl=p.ppl[pp.id]||{};const rep=pl.rep||(meetOp?'meet':'set');
      // seen live Dec 20: with no Crew Meet the typed crew call IS when crew report to set (it used to fall back to the on-set time)
      const call=pl.call!=null?pl.call:(rep==='meet'||!meetOp?crewCall:onset);
      crew.push({id:pp.id,pp,name:GP().creditName(pp)||'Unnamed',title:(pp.roles||[]).map(r=>r.title).filter(Boolean).join(' / '),dept:((pp.roles||[])[0]||{}).dept||'OTHER',depts:(pp.roles||[]).map(r=>r.dept||'OTHER'),
        titles:(pp.roles||[]).map(r=>r.title||''),call,callT:pl.call!=null,rep,repT:!!pl.rep,wrapE:pl.wrapE!=null?pl.wrapE:null,off:!!pl.off,
        exc:!!(pl.x||pl.call!=null||pl.rep||pl.off||pl.wrapE!=null),release:pl.wrapE!=null?pl.wrapE:release})}
    // places
    const locs=[];for(const r of scenes){const n=(S[r.sc]||{}).loc;if(!n)continue;let L=locs.find(x=>x.n===n);if(!L)locs.push(L={n,scs:[]});if(!L.scs.includes(r.lab))L.scs.push(r.lab)}
    const visits=visitsOf(scenes);const RN=runsOf(visits);const at=(x,a,b)=>{x.ri=runIn(RN,a);x.rj=Math.max(x.ri,runOut(RN,b));x.at=(RN[x.ri]||{}).loc||'';x.out=(RN[x.rj]||{}).loc||''};
    // where each person starts and ends: cast from their own scenes; crew the whole day, unless their own call or wrap is after a move or before it
    for(const x of cast.concat(dps))at(x,x.first,x.last);for(const x of crew)at(x,x.callT&&!(x.rep==='meet'&&meetOp)?x.call:null,x.wrapE);for(const x of bg){const L=splitList(x.scs),R=scenes.filter(r=>L.includes(r.lab)||L.includes(String(r.sc)));at(x,R.length?Math.min(...R.map(r=>r.start)):null,R.length?Math.max(...R.map(r=>r.end)):null)}
    const dflt=cfg().places;const places={};for(const ty of OPT){const today=c.places[ty]!==undefined;const v=today?c.places[ty]:(dflt[ty]||'');places[ty]={id:v,today,op:ops.find(x=>x.id===v)||null}}
    // sun and light
    const iso=(DAYS[d]||{}).iso;let sun=null;if(iso)try{sun=sunOf(iso)}catch(er){}
    const sunTxt=sun&&sun.rise!=null?`${clk(sun.rise)} · ${clk(sun.set)}`:'';const lightTxt=sun&&sun.golden!=null?`Golden hour ${clk(sun.golden)} · Twilight ends ${clk(sun.dusk)}`:'';
    const spots=spotsOf(d,locs,c,ops);
    return {d,c,p,rows,scenes,onset,crewCall,meetOp,meetName:meetOp?(meetOp.name||meetOp.address||'Crew Meet'):'',meal,first,wrapStart,loadOut,release,castRep,cast,dps,bg,crew,locs,visits,runs:RN,places,spots,ops,
      sunTxt,lightTxt,iso,sq:seqd(d),date:(DAYS[d]||{}).date||'',wx:window.GroveWeather?GroveWeather.eff(d,c,crewCall,release):{weather:c.weather||'',hi:c.hi||'',lo:c.lo||'',feel:c.feel||'',f:{st:'none'}}}}

  // the day's sets, numbered by visit in shooting order: Barn, Shoulder, Barn is Set 1, 2 and 3. The one list the sheet, Travel,
  // the Map, the Movement Plan and the driver sheets number from. A new visit starts when the set changes.
  function visitsOf(scenes){const V=[];for(const r of scenes){const s=S[r.sc]||{};const set=String(s.set||s.loc||'').trim();if(!set)continue;const p=V[V.length-1];
      if(p&&p.set===set&&p.loc===(s.loc||'')){p.scs.push(r.sc);p.labs.push(r.lab);p.end=r.end;continue}V.push({n:V.length+1,set,loc:s.loc||'',scs:[r.sc],labs:[r.lab],start:r.start,end:r.end})}return V}
  // the day's stretches, each at one location, from its visits: a day that comes back to a place has it twice. Travel's phases and company
  // moves, and where each person starts and ends (CT17), read this one list
  function runsOf(V){const L=[];for(const v of V||[]){if(!v.loc)continue;const q=L[L.length-1];if(q&&q.loc===v.loc){q.nums.push(v.n);q.end=v.end;continue}L.push({loc:v.loc,nums:[v.n],start:v.start,end:v.end})}return L}
  // the stretch someone is first needed in at a time, and the last one they work in until a time
  const runIn=(L,t)=>{if(t==null||!L.length)return 0;const i=L.findIndex(q=>t<q.end-0.01);return i<0?L.length-1:i};
  const runOut=(L,t)=>{if(t==null||!L.length)return Math.max(0,L.length-1);let j=0;L.forEach((q,i)=>{if(q.start<t-0.01)j=i});return j};
  // the numbers a location holds on a day: "1 · 3"
  const setNos=(M,loc)=>(M.visits||[]).length>1?M.visits.filter(v=>v.loc===loc).map(v=>v.n).join(' · '):'';

  // ---------- who gets which sheet
  const isMaster=x=>x.titles.some(t=>/producer/i.test(t)||/^director$/i.test(t.trim())||GP().is1stAD(t));
  function recipients(M){const out=[];const crew=M.crew.filter(x=>!x.off);
    crew.filter(isMaster).forEach(x=>out.push({id:x.id,name:x.name,sub:x.title,sheet:'Master',x}));
    // an actor in two roles gets one sheet, with both characters on its line
    const seen={},mid=id=>GP()&&GP().mainId?GP().mainId(id):id;const add=(x,name,sub)=>{const k=mid(x.id),o=x.name&&seen[k];if(o){o.sub+=', '+sub;return}out.push(seen[k]={id:k,name,sub,sheet:'Cast',x})};
    M.cast.forEach(x=>add(x,x.name||castName(x.ch),`${castNo(x.ck)} · ${x.ch}`));
    M.dps.forEach(x=>add(x,x.name||castName(x.role),x.role));
    crew.filter(x=>!isMaster(x)).forEach(x=>out.push({id:x.id,name:x.name,sub:x.title,sheet:'Crew',x}));
    return out}
  /* a sheet sent before Dec 25 kept the crew's release under "Est. wrap" and had no line for the wrap itself: read it as the release
     it was, so nothing shows as changed because the two now have a line each */
  const snapNow=s=>{s=s||{};if(!('Est. wrap' in s)||'Est. release' in s)return s;const o=Object.assign({},s,{'Est. release':s['Est. wrap']});delete o['Est. wrap'];return o};
  // the day's times as every screen shows them: the camera wrap, the crew's release and the on-set crew call. A day the Day
  // Tracker is running reads its own projection
  const DT={};let dtRev=-1,dtMin=0;
  function dayT(d,E){const m=Math.floor(Date.now()/60000);if(dtRev!==GroveCache.rev||dtMin!==m){for(const k in DT)delete DT[k];dtRev=GroveCache.rev;dtMin=m}if(DT[d])return DT[d];let o=null;
    try{if(window.GroveLive&&GroveLive.has(+d)){const N=GroveLive.ahead(+d);if(N&&N.camEst!=null)o={wrap:N.camEst,release:N.crewEnd!=null?N.crewEnd:N.camEst,call:N.call,live:true}}}catch(x){}
    if(!o)try{const M=model(+d,E?{E}:undefined);if(M)o={wrap:M.wrapStart,release:M.release,call:M.onset}}catch(x){}
    return DT[d]=o}
  // what each person's sheet says: the day's shared lines, Today's Schedule, and their own lines (the Master: everyone's)
  function dayLines(M){const c=M.c;const o={'Crew call':clk(M.crewCall),'Crew meet':M.meetName||'None','On-set crew call':clk(M.onset),'Shooting call':M.first?clk(M.first.start):'—',
      'Meal':M.meal?clk(M.meal.start):'—','Est. wrap':clk(M.wrapStart),'Est. release':clk(M.release),'Call label':c.label||'','Weather':(w=>[w.weather,w.hi||w.lo||w.feel?`${w.hi||'—'}° / ${w.lo||'—'}° · Feels Like ${w.feel||'—'}°`:''].filter(Boolean).join(' · '))(M.wx||c),
      'Safety note':c.safety||'','Day note':c.note||'','Walkies':c.walkies||'','Nearest trains':M.locs.map(L=>locV(M,L.n).trains).filter(Boolean).join(' · '),'Set':M.locs.map(x=>x.n).join(' · ')};
    for(const L of M.locs){const v=locV(M,L.n);o['Bathroom · '+L.n]=v.bath;o['Nearest hospital · '+L.n]=v.hosp}
    Object.assign(o,window.GroveSheets&&GroveSheets.standLines?GroveSheets.standLines(M):{});
    for(const ty of OPT)o[ty]=M.places[ty].op?(M.places[ty].op.name||''):'';
    for(const [lab] of SPOT)o[lab]=(M.spots[lab]||[]).map(x=>x.name).filter(Boolean).join(' · ');
    if(window.GroveSheets&&GroveSheets.mealAt)o['Meal place']=GroveSheets.mealAt(M);
    for(const r of M.rows)if(r.kind==='SCENE'){const k='Sc '+r.lab,s=S[r.sc]||{};/* picked up again after a meal: the line keeps the later time, as it always has; the first start has its own */if(r.more){if(!r.again)o[k+' · Starts']=clk(r.start);continue}o[k]=clk(r.start);/* what the sheet prints of the scene (SP76) */o[k+' · Pages']=pages(M.scenes.filter(x=>x.lab===r.lab).reduce((t,x)=>t+(x.e8||0),0));o[k+' · Slugline']=[s.ie,s.set,dnTxt(s)].filter(Boolean).join(' · ');o[k+' · Synopsis']=s.syn||'';if(r.pt)o[k+' · Shots']=r.letters||''}else if(r.kind!=='PREP')o[r.label]=clk(r.start);
    return o}
  // a set's bathroom, hospital and nearest trains: the location's, or a note for this day only. Trains typed on a day
  // before they had a home on the location show as that day's note on its first set.
  function locV(M,n){const b=LOCS[n]||{},o=((M.c.locO||{})[n])||{};const old=o.trains==null&&M.c.trains&&M.locs[0]&&M.locs[0].n===n?M.c.trains:null;
    const tr=o.trains!=null?o.trains:old;return {bath:o.bath!=null?o.bath:(b.bath||''),hosp:o.hosp!=null?o.hosp:(b.hosp||''),trains:tr!=null?tr:(b.trains||''),bathT:o.bath!=null,hospT:o.hosp!=null,trainsT:tr!=null}}
  function personLines(x,kind){const P_=`P:${x.id}:`;if(kind==='crew')return {[P_+'Call']:clk(x.call),[P_+'Report to']:x.rep==='meet'?'Crew Meet':'Set',[P_+'Wrap']:clk(x.release)};
    return {[P_+'Call']:clk(x.call),[P_+'Hair / makeup']:clk(x.hmu),[P_+'On set']:clk(x.onset),[P_+'Report to']:x.rep==='meet'?'Crew Meet':'Set'}}
  function sheetLines(M,rc){const o=Object.assign({},dayLines(M));
    if(rc.sheet==='Master'){M.cast.forEach(x=>Object.assign(o,personLines(x)));M.dps.forEach(x=>Object.assign(o,personLines(x)));Object.assign(o,personLines(rc.x,'crew'))}
    else Object.assign(o,personLines(rc.x,rc.sheet==='Crew'?'crew':'cast'));
    if(window.GroveRemind)Object.assign(o,GroveRemind.lines(M,rc));return o}
  const fieldOf=k=>k.startsWith('P:')?k.split(':').slice(2).join(':'):k;
  // a scene's printed details are compared only when both sheets have them: one sent before Dec 26 has only its time, and a scene that came or
  // went says so on its own line
  const DET=/^Sc .+ · (Starts|Pages|Slugline|Synopsis|Shots)$/,/* '_M': a Master sent since Dec 27 (HB27); on an older one, a reminder that isn't the Master's any more isn't a change */
    skipK=(k,A,B)=>k==='_S'||k==='_M'||(/^R:/.test(k)&&k in A&&!(k in B)&&'_M' in B&&!('_M' in A))||(DET.test(k)&&!(k in A&&k in B))||(isStand(k)&&!('_S' in A&&'_S' in B));
  // CT5: the safety officer, hazard lines, cover set and standing note. '_S' marks a sheet that kept them, so one sent before Dec 27 never reads
  // as changed by them, and on one that did a hazard added or taken off afterwards still does
  function isStand(k){return k==='Safety officer'||k==='Cover set'||k==='Standing note'||/^Hazard · /.test(k)}
  // CT3: a sheet sent as a Crew sheet to a 1st AD whose title wasn't read as one is compared as what it was
  const sentAs=(M,rc,s)=>{if(rc.sheet!=='Master'||!rc.x.titles.every(t=>!/producer|^director$/i.test(t.trim())))return rc;const L=(M.c.hist||[]).filter(h=>h.id===rc.id&&h.at===s.at);const k=L.length&&L[L.length-1].sheet;return k==='Crew'?Object.assign({},rc,{sheet:'Crew'}):rc};
  const personOf=k=>k.startsWith('P:')?k.split(':')[1]:null;

  // ---------- what changed since each person's sheet was sent
  function diffs(M){const c=M.c;const R=recipients(M);const byId=Object.fromEntries(R.map(r=>[r.id,r]));const items={};const gone=[];
    for(const pid in c.sent){const s=c.sent[pid];const rc=byId[pid];if(!rc){gone.push(pid);continue}const now=sheetLines(M,sentAs(M,rc,s));const was=snapNow(s.snap);
      for(const k of new Set([...Object.keys(was),...Object.keys(now)])){if(k==='_R'||skipK(k,was,now))continue;if(k in now&&!(k in was)&&!/^Sc /.test(k)&&!isStand(k)&&!(/^R:/.test(k)&&'_R' in was))continue;if(/^R:/.test(k)&&!('_R' in was))continue;const A=was[k]??'',B=now[k]??'';if(A===B)continue;if(k==='Weather'&&!['weather','hi','lo','feel'].some(z=>String(c[z]||'').trim()))continue;
        const it=items[k]||(items[k]={k,was:A,now:B,ppl:[]});it.ppl.push(pid)}}
    return {items:Object.values(items),gone,R}}
  // grouped into the cards shown under CHANGED SINCE SENT
  function groups(M){const {items,gone,R}=diffs(M);const out=[];const nm=id=>{const r=R.find(x=>x.id===id);return r?r.name:''};
    const TIMES=['On-set crew call','Shooting call','Meal','Est. wrap','Est. release'];const sched=items.filter(x=>TIMES.includes(x.k)||/^Sc /.test(x.k)||M.rows.some(r=>r.kind!=='SCENE'&&r.label===x.k));
    const per={};items.filter(x=>x.k.startsWith('P:')).forEach(x=>{const id=personOf(x.k);(per[id]=per[id]||[]).push(x)});
    const rem=items.filter(x=>x.k.startsWith('R:'));if(rem.length)out.push({key:'rem',kind:'rem',xs:rem,ppl:[...new Set(rem.flatMap(x=>x.ppl))]});
    items.filter(x=>!x.k.startsWith('P:')&&!x.k.startsWith('R:')&&!sched.includes(x)).forEach(x=>out.push({key:'d:'+x.k,kind:'day',x,ppl:x.ppl}));
    if(sched.length)out.push({key:'sched',kind:'sched',xs:sched,ppl:[...new Set(sched.flatMap(x=>x.ppl))]});
    const dayCh=k=>items.find(x=>x.k===k);const follows=(x)=>{const f=fieldOf(x.k);const ds=f==='Call'?[dayCh('Crew call'),dayCh('On-set crew call')]:f==='Wrap'?[dayCh('Est. release')]:[];return ds.some(d=>d&&d.was===x.was&&d.now===x.now)};
    for(const id in per){const xs=per[id].filter(x=>!follows(x));if(xs.length)out.push({key:'p:'+id,kind:'person',id,name:nm(id),xs,ppl:[...new Set(xs.flatMap(x=>x.ppl))]})}
    if(gone.length)out.push({key:'gone',kind:'gone',ids:gone,ppl:gone});
    return out}
  const sentCount=M=>Object.keys(M.c.sent).length;

  // ---------- Sequencer / Schedule changes to a time you typed (only once the day's sheets were sent)
  function srcChanges(M){if(!sentCount(M))return [];return M.rows.filter(r=>!r.extra&&r.typed&&r.s!=null&&M.c.t[r.key]&&M.c.t[r.key].src!=null&&Math.round(M.c.t[r.key].src)!==Math.round(r.s))}
  // before sending, a typed time just wins: keep what it was typed against up to date
  function syncSrc(d,M){if(!canEdit()||sentCount(M))return;let ch=false;const c=cs(d);for(const r of M.rows){if(r.extra)continue;const t=c.t[r.key];if(t&&t.t!=null&&r.s!=null&&Math.round(t.src??-1)!==Math.round(r.s)){t.src=r.s;ch=true}}if(ch)putCS(d,c)}
  // a typed time the row above now runs into
  function overlap(M){for(let i=1;i<M.rows.length;i++){const r=M.rows[i];if(!(r.typed&&r.over>0))continue;const pr=M.rows[i-1];if(M.c.keep[r.key]===Math.round(pr.end))continue;return {r,pr,i}}return null}

  // ---------- a whole day's work moved to another day: its call-sheet work and travel go with it
  function sigs(){const o={};for(const d of days())o[d]=(dayBoard()[d]||[]).filter(r=>r.t==='STRIP').map(r=>rk(r)).sort().join('|');return o}
  function carry(){const h=H();if(!h||!canEdit())return;const cur=sigs();const r=h.get('csig');const was=r&&r.d&&r.d.s;
    if(!was){h.put('csig',{t:'csig',ar:'call',w:['call'],d:{s:cur}});return}
    if(JSON.stringify(was)===JSON.stringify(cur))return;
    const map={};const used=new Set();
    for(const x in was){const s=was[x];if(!s||cur[x]===s)continue;const to=Object.keys(cur).find(y=>y!==x&&cur[y]===s&&was[y]!==s);if(to&&!used.has(to)){map[x]=to;used.add(to)}}
    if(Object.keys(map).length){const C={},T={},hasC={},hasT={},TMP={};for(const x of new Set([...Object.keys(map),...Object.values(map)])){hasC[x]=!!h.get('cs~'+x);hasT[x]=!!h.get('trv~'+x);C[x]=cs(x);T[x]=tv(x);const tm=h.get('tmap~'+x);TMP[x]=tm&&tm.d?clone(tm.d):null}
      const swap=Object.keys(map).every(x=>map[map[x]]===x);
      for(const x in map){const y=map[x];if(!hasC[x]&&!hasT[x])continue;const n=blankCS();const src=C[x],dst=C[y];
        for(const k in src)n[k]=DATEBOUND.includes(k)?dst[k]:src[k];
        if(Object.keys(dst.sent||{}).length)n.moved={from:+x,swap:swap&&!!map[y],at:Date.now(),by:uid()};else n.moved=null;
        putCS(y,n);putTV(y,T[x]);if(TMP[x]||TMP[y])h.put('tmap~'+y,{t:'tmap',ar:'call',w:['call'],d:TMP[x]||{seed:0}});
        if(!Object.values(map).includes(x)){const k=blankCS();for(const f of DATEBOUND)k[f]=src[f];putCS(x,k);putTV(x,blankTRV());if(TMP[x])h.put('tmap~'+x,{t:'tmap',ar:'call',w:['call'],d:{seed:0}})}}}
    h.put('csig',{t:'csig',ar:'call',w:['call'],d:{s:cur}})}

  // ---------- actions
  function setC(d,fn,rr=true){if(!canEdit())return;const c=cs(d);fn(c);putCS(d,c);if(rr)render()}
  function setT(d,fn,rr=true){if(!canEdit())return;const p=tv(d);fn(p);putTV(d,p);if(rr)render()}
  const bad=x=>{toast(x);render()};
  function time(v,cb){const s=String(v||'').trim();if(!s){cb(null);return true}const t=parseT(s);if(t==null){bad('Type a time like 6:45 AM');return false}cb(t);return true}
  const api={missing,
    day(k){day=k;menu=false;render()},tab(k){tab=k;menu=false;render()},more(){more=!more;render()},
    info(k,v){setC(day,c=>{c[k]=String(v??'')},false)},
    // a weather box: typing makes it hers; leaving the forecast's own value, or clearing it, returns it to the forecast
    wxInfo(k,v,fc){v=String(v??'').trim();setC(day,c=>{c[k]=v&&v!==String(fc??'')?v:''})},
    // a safety line on this day's sheet: t = reworded ('' = the Schedule's wording), x = removed (0 = put back)
    sfx(key,f,v){setC(day,c=>{const X=Object.assign({},c.sfx||{});const o=Object.assign({},X[key]||{});if(f==='x'){if(v)o.x=1;else delete o.x}else{const t=String(v||'').trim();if(t)o.t=t;else delete o.t}if(Object.keys(o).length)X[key]=o;else delete X[key];if(Object.keys(X).length)c.sfx=X;else delete c.sfx})},
    // a set's bathroom / nearest hospital: from Locations, or typed for this day only
    locF(n,k,v){const base=String((LOCS[n]||{})[k]||'').trim();v=String(v??'').trim();setC(day,c=>{c.locO=c.locO||{};const o=c.locO[n]=Object.assign({},c.locO[n]||{});
      if(k==='trains'&&c.trains){if(v&&v!==base)o.trains=v;else o.trains=null;c.trains=''}else if(!v||v===base)delete o[k];else o[k]=v;if(o.trains===null)delete o.trains;if(!Object.keys(o).length)delete c.locO[n]})},
    locGo(n){GroveShell.tool('loc','Shooting Locations');setTimeout(()=>{if(window.GrovePeople)GrovePeople.pickLoc(n)},0)},
    rowTime(key,v){const M=model(day);const r=M&&M.rows.find(x=>x.key===key);time(v,t=>setC(day,c=>{if(t==null)delete c.t[key];else c.t[key]={t,src:r&&!r.extra?r.s:null}}))},
    crewCall(v){time(v,()=>{const on=model(day).onset,t=v==null||String(v).trim()===''?null:GroveTime.near(v,on);setT(day,p=>{p.crewCall=t;p.ccB=t==null?null:on;mark(p,'crewCall','Days')})})},
    ccKeep(){const on=model(day).onset;setT(day,p=>{p.ccB=on})},ccMove(t){const on=model(day).onset;setT(day,p=>{p.crewCall=t;p.ccB=on})},
    meetFill,meetFix,meetEvery,meetDef,
    meetDay(){const p=tv(day);if(p._md){const d=day;GroveShell.tool('call','Travel');GroveTravel.setDay(d);setTimeout(()=>GroveTravel.meetAsk('in'),200);return}
      const own=p.meet,h=H();const go=()=>{if(!meetDef(day)&&own)meetEvery(own);const q=tv(day);delete q._md;q.meet='';q._us=1;mark(q,'meet','Days');putTV(day,q)};h.joinStep?h.joinStep(go):go();render()},
    meet(v){setT(day,p=>{p.meet=v;mark(p,'meet','Days')})},
    castRep(v){setT(day,p=>{p.castRep=v})},
    place(ty,v){const c=cs(day);if(c.places[ty]!==undefined)setC(day,c=>{c.places[ty]=v});else{const g=cfg();g.places[ty]=v;putCfg(g);render()}},
    // a day's own holding / parking: a spot on that day's Map
    spot(k){const d=day;const ex=mapSpots(d,k)[0];const sel=ex?`[data-row="pl:${ex.id}"] .tm-nm`:'';if(window.GroveGo)GroveGo.to('call','Travel',sel,{tday:d,run:['GroveTMap.setTab','map']});else{GroveShell.tool('call','Travel');GroveTravel.setDay(d);GroveTMap.setTab('map')}
      if(!ex&&canEdit())setTimeout(()=>{try{GroveTMap.addPlace(k)}catch(x){}},350)},
    spots(d){const M=model(d);return M?M.spots:{}},
    today(ty){const M=model(day);setC(day,c=>{if(c.places[ty]!==undefined)delete c.places[ty];else c.places[ty]=M.places[ty].id||''})},
    person(id,k,v){if(k==='call'||k==='wrapE')time(v,t=>setT(day,p=>{const o=p.ppl[id]=Object.assign({},p.ppl[id]||{});if(t==null)delete o[k];else o[k]=t;if(k==='call'){o.lk=true;mark(p,'p:'+id+':call','Days')}}));
      else setT(day,p=>{const o=p.ppl[id]=Object.assign({},p.ppl[id]||{});if(k==='rep'){if(v)o.rep=v;else delete o.rep;o.lk=true;mark(p,'p:'+id+':rep','Days')}else if(k==='off'){if(v)o.off=true;else delete o.off}})},
    castF(ck,k,v){if(k==='rem'){setC(day,c=>{c.cast[ck]=Object.assign({},c.cast[ck]||{});if(String(v).trim()==='')delete c.cast[ck].rem;else c.cast[ck].rem=String(v)});return}
      time(v,t=>setC(day,c=>{c.cast[ck]=Object.assign({},c.cast[ck]||{});if(t==null)delete c.cast[ck][k];else c.cast[ck][k]=t}))},
    dpF(role,k,v){if(k==='rem'){setC(day,c=>{c.dp[role]=Object.assign({},c.dp[role]||{});c.dp[role].rem=String(v)});return}
      time(v,t=>setC(day,c=>{c.dp[role]=Object.assign({},c.dp[role]||{});if(t==null)delete c.dp[role][k];else c.dp[role][k]=t}))},
    bgAdd(){const M=model(day);setC(day,c=>{const cur=Array.isArray(c.bg)?c.bg:M.bg.map(x=>({qty:x.qty,desc:x.desc,scs:x.scs,rem:x.rem}));cur.push({qty:'',desc:'',scs:'',rem:''});c.bg=cur})},
    bgF(i,k,v){const M=model(day);const go=val=>setC(day,c=>{const cur=Array.isArray(c.bg)?c.bg:M.bg.map(x=>({qty:x.qty,desc:x.desc,scs:x.scs,rem:x.rem}));if(!cur[i])cur[i]={};if(val==null||val==='')delete cur[i][k];else cur[i][k]=val;c.bg=cur});
      if(k==='call')time(v,t=>go(t));else go(String(v))},
    bgDel(i,b){if(b&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Remove?';return}setC(day,c=>{if(Array.isArray(c.bg))c.bg.splice(i,1)})},
    exAdd(id){if(!id)return;setT(day,p=>{p.ppl[id]=Object.assign({},p.ppl[id]||{},{x:1})})},
    exDel(id){setT(day,p=>{const o=Object.assign({},p.ppl[id]||{});['x','call','rep','off','wrapE'].forEach(k=>delete o[k]);p.ppl[id]=o})},
    menu(){menu=!menu;render()},
    addRow(type){const M=model(day);const w=M.rows.findIndex(r=>r.kind==='WRAP');const after=(M.rows[w-1]||M.rows[0]).key;const t=ROWTYPES.find(x=>x[0]===type);menu=false;
      setC(day,c=>{c.extra=(c.extra||[]).concat([{id:Date.now().toString(36),type,label:t[1],min:t[2],after}])})},
    rowF(id,k,v){setC(day,c=>{const x=(c.extra||[]).find(y=>y.id===id);if(!x)return;if(k==='min')x.min=Math.max(0,+v||0);else x[k]=String(v)})},
    rowDel(id){setC(day,c=>{c.extra=(c.extra||[]).filter(y=>y.id!==id);delete c.t['x:'+id]})},
    // Sent, per person: ticking keeps what that person's sheet said
    // every tick is also logged in c.hist (who got which version, and what it said) for the Sent Versions page;
    // un-ticking right away takes the tick back out of the log
    sent(id){try{if(window.GroveWeather)GroveWeather.refresh(day)}catch(x){}const M=model(day);const rc=recipients(M).find(r=>r.id===id);setC(day,c=>{c.hist=Array.isArray(c.hist)?c.hist:[];
      if(c.sent[id]){const s0=c.sent[id];c.hist=c.hist.filter(x=>!(x.id===id&&x.at===s0.at));delete c.sent[id];return}
      {let t='';try{t=GroveSheets.noMemo(M)}catch(x){}if(t)setTimeout(()=>toast(t,5000),50)}
      if(c.pend){c.rev=c.pend;c.revAt=Date.now();c.pend=0}const at=Date.now();const snap=rc?sheetLines(M,rc):{};
      c.sent[id]={at,rev:c.rev||0,by:uid(),snap};c.hist.push({id,at,rev:c.rev||0,by:uid(),name:rc?rc.name||'':'',sheet:rc?rc.sheet:'',snap});
      if(c.hist.length>400)c.hist=c.hist.slice(-400)})},
    resend(gk){const M=model(day);const g=groups(M).find(x=>x.key===gk);setC(day,c=>{if(!c.pend)c.pend=(c.rev||0)+1;const ppl=g?g.ppl:Object.keys(c.sent);ppl.forEach(id=>delete c.sent[id]);if(gk==='moved')c.moved=null})},
    reviewed(gk){const M=model(day);const g=groups(M).find(x=>x.key===gk);setC(day,c=>{if(gk==='moved'){c.moved=null;return}if(!g)return;const R=recipients(M);
      for(const id of g.ppl){const s=c.sent[id];if(!s)continue;const rc=R.find(r=>r.id===id);if(!rc){delete c.sent[id];continue}const now=sheetLines(M,sentAs(M,rc,s));
        const ks=g.kind==='day'?[g.x.k]:g.kind==='gone'?[]:g.xs.map(x=>x.k);s.snap=Object.assign({},snapNow(s.snap));ks.forEach(k=>{if(k in now)s.snap[k]=now[k];else delete s.snap[k]});
        // a person's own line that only followed the day's time (their wrap with the release) goes with it, or it would come back as a card of its own
        if(g.kind!=='person')for(const x of g.x?[g.x]:g.xs||[]){const f={'Crew call':'Call','On-set crew call':'Call','Est. release':'Wrap'}[x.k];if(f)for(const k in now)if(k.startsWith('P:')&&fieldOf(k)===f&&s.snap[k]===x.was&&now[k]===x.now)s.snap[k]=now[k]}}})},
    undoChg(gk){const M=model(day);const g=groups(M).find(x=>x.key===gk);if(!g)return;
      if(g.kind==='day'&&g.x.k==='Crew call'){const old=GroveTime.near(g.x.was,model(day).onset);setT(day,p=>{p.crewCall=old;mark(p,'crewCall','Days')})}
      else if(g.kind==='day'&&g.x.k==='Crew meet'){const op=M.ops.find(o=>(o.name||o.address||'Crew Meet')===g.x.was);setT(day,p=>{p.meet=op?op.id:'';mark(p,'meet','Days')})}
      else if(g.kind==='person'){setT(day,p=>{for(const x of g.xs){const f=fieldOf(x.k);const o=p.ppl[g.id]=Object.assign({},p.ppl[g.id]||{});if(f==='Call')o.call=parseT(x.was);if(f==='Report to')o.rep=x.was==='Crew Meet'?'meet':'set'}})}},
    seqTake(key){setC(day,c=>{delete c.t[key]})},
    seqKeep(key){const M=model(day);const r=M.rows.find(x=>x.key===key);setC(day,c=>{if(c.t[key]&&r)c.t[key].src=r.s})},
    ovUpdate(key){setC(day,c=>{delete c.t[key];delete c.keep[key]})},
    ovKeep(key,end){setC(day,c=>{c.keep[key]=Math.round(end)})},
    open(d,t){GroveShell.tool('call','Days');day=+d;tab=t||'day';render()}};

  // ---------- drawing
  const css=`
.cs-wrap{display:flex;gap:20px;align-items:flex-start;min-width:0}
.cs-rail{margin:2px 0 8px 0;border-top:1px solid #ddd6c9}
.cs-rail button{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #ddd6c9;padding:8px 12px 8px 30px;font:400 12px Lato,sans-serif;color:#111;cursor:pointer}
.cs-rail button b{display:block;font-size:13.5px}.cs-rail button i{display:block;font-style:normal;font-weight:900;font-size:11.5px;margin-top:2px}.cs-rail button i.hot{color:#bd5103}
.cs-rail button.on{background:#fff3e8;box-shadow:inset 3px 0 0 #bd5103}
.cs-mid{flex:1;min-width:0}
.cs-side{flex:0 0 330px;min-width:0}
.cs-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}.cs-top h1{font:600 30px "EB Garamond",serif;margin:0}
.cs-rev{background:#111;color:#fff;font:900 11px Lato,sans-serif;padding:3px 8px;letter-spacing:.03em}
.cs-tiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-bottom:14px}
.cs-tile{background:#fff;border:1.5px solid #111;padding:10px 12px;min-width:0}
@media (max-width:700px){.cs-tiles{grid-template-columns:repeat(2,minmax(0,1fr))!important}.cs-tile{padding:8px 9px}.cs-tile b{font-size:15px!important;white-space:normal!important}.cs-tile input{font-size:15px!important;padding:2px 4px!important}.cs-tile span{overflow-wrap:anywhere}}
.cs-tile>span{display:block;font:900 10.5px Lato,sans-serif;letter-spacing:.06em}
.cs-tile b{display:block;font:900 22px Lato,sans-serif;margin:4px 0 3px;white-space:nowrap}
.cs-tile small{display:block;font-size:11.5px;font-weight:700;line-height:1.3}
.cs-tile input{font:900 20px Lato,sans-serif;width:100%;box-sizing:border-box;border:1.5px solid #c9c0b0;padding:2px 6px;margin:3px 0 3px;color:#111;background:#fff}
.cs-tile input.w{border-style:dashed}
.cs-tip{position:relative}
.cs-tip[data-tip]:hover::after{content:attr(data-tip);position:absolute;left:0;top:100%;margin-top:4px;background:#111;color:#fff;font:700 11.5px Lato,sans-serif;padding:5px 8px;white-space:nowrap;z-index:20}
.cs-sec{display:flex;align-items:baseline;gap:10px;margin:18px 0 6px}.cs-sec h3{margin:0;font:600 20px "EB Garamond",serif}.cs-sec a{margin-left:auto;font-weight:900;font-size:12.5px;cursor:pointer;color:#bd5103}
.cs-g{display:grid;gap:10px 12px}.cs-g4{grid-template-columns:repeat(4,minmax(0,1fr))}.cs-g2{grid-template-columns:repeat(2,minmax(0,1fr))}
.cs-f{display:flex;flex-direction:column;gap:3px;min-width:0}.cs-f>span{font:900 10.5px Lato,sans-serif;letter-spacing:.06em}
.cs-f input,.cs-f textarea,.cs-f select{font:400 13px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:6px 8px;background:#fff;color:#111;width:100%;box-sizing:border-box}
.cs-f textarea{resize:vertical;min-height:34px}
.cs-f input.calc{background:#f3e7d2}
.cs-trio{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.cs-t{width:100%;border-collapse:collapse;font-size:12.5px;background:#fff;table-layout:fixed}
.cs-t th{background:#3c4650;color:#fff;font:900 11px Lato,sans-serif;text-align:left;padding:7px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cs-t td{padding:7px 8px;border-top:1px solid #ddd6c9;vertical-align:middle;overflow-wrap:normal;word-break:normal;white-space:normal;border-bottom:0;font-size:12.5px}
.cs-t .syn{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cs-t tr.ban td{background:#f3e7d2;font-weight:900}
.cs-t .tg{display:inline-block;background:#111;color:#fff;font:900 10.5px Lato,sans-serif;padding:2px 6px;margin-right:6px;letter-spacing:.04em}
.cs-t small{display:block;font-size:10.5px;font-weight:700}
.cs-ti{font:900 12.5px Lato,sans-serif;width:84px;box-sizing:border-box;border:1.5px solid #c9c0b0;padding:3px 5px;color:#111;background:#fff}
.cs-ti.w{border-style:dashed;font-weight:700}.cs-ti.hot{border-color:#bd5103;color:#bd5103}
.cs-tx{font:400 12.5px Lato,sans-serif;width:100%;box-sizing:border-box;border:1.5px solid #c9c0b0;padding:3px 6px;color:#111;background:#fff}.cs-tx.w{border-style:dashed}
.cs-sel{font:700 12px Lato,sans-serif;border:1.5px solid #c9c0b0;padding:3px 4px;background:#fff;color:#111;max-width:100%}td>.cs-sel{width:100%}.cs-sel.w{border-style:dashed}
.cs-hot{color:#bd5103;font-weight:900;font-size:11px}.cs-mi{color:#b3261e;font-weight:700;font-size:11px;margin-top:2px;line-height:1.35}
.cs-st{display:inline-block;min-width:30px;text-align:center;font:900 11px Lato,sans-serif;padding:2px 5px;border:1.5px solid #111}.cs-st.f{background:#111;color:#fff}
.cs-seg{display:inline-flex;border:1.5px solid #111}.cs-seg button{border:0;background:#fff;color:#111;font:700 12.5px Lato,sans-serif;padding:5px 11px;cursor:pointer}.cs-seg button+button{border-left:1.5px solid #111}.cs-seg button.on{background:#111;color:#fff;font-weight:900}
.cs-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:4px 0 10px;font-size:12.5px;font-weight:700}
.cs-bar>b{font:900 11px Lato,sans-serif;letter-spacing:.06em}
.cs-card{background:#fff;border:1px solid #ddd6c9;padding:14px 16px}
.cs-sum{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.cs-sum span{font:900 10.5px Lato,sans-serif;letter-spacing:.06em;display:block}.cs-sum b{font-size:16px}.cs-sum em{margin-left:auto;font-style:normal;font-size:12.5px;font-weight:700}
.cs-depts{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
.cs-depts .cs-card h4{margin:0 0 6px;font:900 11px Lato,sans-serif;letter-spacing:.06em}.cs-depts .cs-card div{font-size:12.5px;padding:2px 0}
.cs-x{background:#fff;border:1.5px solid #111;width:22px;height:22px;cursor:pointer;font:900 12px Lato,sans-serif;color:#111;padding:0}
.cs-chk{display:inline-flex;width:17px;height:17px;border:1.5px solid #111;align-items:center;justify-content:center;font:900 12px Lato,sans-serif;background:#fff;color:#fff;cursor:pointer;padding:0}
.cs-chk.on{background:#bd5103;border-color:#bd5103}
.cs-tag{font:900 11px Lato,sans-serif;border:1.5px solid #111;background:#fff;color:#111;padding:2px 7px;cursor:pointer;margin-left:6px}.cs-tag.on{border-color:#bd5103;color:#bd5103}
.cs-sheets{background:#fff;border:1px solid #ddd6c9}
.cs-sheets h3{margin:0;padding:14px 16px 6px;font:900 11px Lato,sans-serif;letter-spacing:.06em}
.cs-sheets p{margin:0;padding:0 16px 10px;font-size:12px;font-weight:700}
.cs-sheets table{width:100%;border-collapse:collapse;font-size:12.5px}
.cs-sheets th{background:#3c4650;color:#fff;font:900 11px Lato,sans-serif;text-align:left;padding:6px 8px}
.cs-sheets td{padding:7px 8px;border-top:1px solid #ddd6c9;border-bottom:0;vertical-align:middle;white-space:normal;font-size:12.5px}.cs-sheets td small{display:block;font-size:11px}
.cs-sheets .ch{color:#bd5103;font:900 11px Lato,sans-serif}
.cs-sheets .mo{display:block;padding:10px 16px;font-weight:900;font-size:12.5px;cursor:pointer;background:none;border:0;border-top:1px solid #ddd6c9;width:100%;text-align:left;color:#111}
.cs-menu{position:relative;display:inline-block}.cs-menu .m{position:absolute;right:0;top:100%;margin-top:4px;background:#fff;border:1.5px solid #111;z-index:30;min-width:170px;box-shadow:6px 6px 0 rgba(0,0,0,.12)}
.cs-menu .m button{display:block;width:100%;text-align:left;border:0;background:#fff;padding:7px 12px;font:700 12.5px Lato,sans-serif;color:#111;cursor:pointer}.cs-menu .m button:hover{background:#fff3e8}
.cs-empty{background:#fff;border:1px solid #ddd6c9;padding:16px;font-size:13px}
.cs-key{display:flex;gap:16px;align-items:center;margin-top:10px;font-size:12px;font-weight:700}.cs-key i{font-style:normal;display:inline-block;padding:2px 7px;border:1.5px solid #c9c0b0;font-weight:900;margin-right:5px}.cs-key i.w{border-style:dashed;font-weight:700}
@media (max-width:1250px){.cs-wrap{flex-wrap:wrap}.cs-side{flex:1 1 100%}.cs-tiles{grid-template-columns:repeat(3,minmax(0,1fr))}}
.cs-pbtn{display:flex;gap:6px;flex-wrap:wrap;margin:0 16px 10px}.cs-pv{border:1.5px solid #111;background:#fff;color:#111;font:700 11px Lato,sans-serif;padding:2px 7px;cursor:pointer;margin-left:4px}
@media print{.cs-rail,.cs-side{display:none!important}}
.cs-t th{overflow:visible}`;
  function addCss(){if(document.getElementById('csCss'))return;const s=document.createElement('style');s.id='csCss';s.textContent=css;document.head.appendChild(s)}

  const dis=()=>canEdit()?'':'disabled';
  const ti=(val,typed,on,o={})=>`<input class="cs-ti ${typed?'':'w'} ${o.hot?'hot':''}" ${dis()} value="${e(val==null?'':clk(val))}" aria-label="${e(o.label||'Time')}" onchange="${e(on)}">`;
  const tipOf=(p,k)=>{const x=p.chg&&p.chg[k];if(!x)return '';const h=H();return `Changed by ${(h&&h.nameOf(x.u))||'someone'} · ${GC().when(x.at)} · in ${x.w}`};
  const repSel=(val,typed,on)=>`<select class="cs-sel ${typed?'':'w'}" ${dis()} onchange="${e(on)}"><option value="set" ${val==='set'?'selected':''}>Set</option><option value="meet" ${val==='meet'?'selected':''}>Crew Meet</option></select>`;
  const shortName=n=>GC().short(n);

  function rail(ks){return `<div class="cs-rail">${ks.map(k=>{let st='Not sent',hot=false;try{const M=model(k,{E:curE});const R=recipients(M);const n=sentCount(M);
      if(n){const g=groups(M).length+(M.c.moved?1:0)+srcChanges(M).length;if(g){st=`${M.c.rev?`Rev ${M.c.rev} · `:''}${g} changed`;hot=true}else st=`Sent · ${n}/${R.length}`}}catch(x){}
    return `<button class="${k===day?'on':''}" onclick="GroveCall.day(${k})"><b>Day ${k}</b>${e((DAYS[k]||{}).date||'')}<i class="${hot?'hot':''}">${e(st)}</i></button>`}).join('')}</div>`}

  // the on-set call and the meal live in the Schedule (or the Sequencer's Day Shooting Order once the day is sequenced)
  function homeOf(M,k){const d=M.d;if(M.sq)return k==='call'?{t:'seq',p:'Day Shooting Order',f:'.sqdh input',o:{seqDay:d},title:'Crew call · Sequencer'}:{t:'seq',p:'Day Shooting Order',f:'tr.sqban textarea|MEAL',o:{seqDay:d},title:'Meal · Sequencer'};
    if(k==='call')return {t:'sched',p:'Schedule',f:'#pp .f input|Crew call',o:{selDay:d,schTab:'Board'},title:'Crew call · Schedule'};
    const i=(typeof BOARD!=='undefined'&&BOARD[d]||[]).findIndex(r=>r.t==='MEAL');return i>=0?{t:'sched',p:'Schedule',f:`tr.ban[data-d="${d}"][data-i="${i}"]`,o:{selB:{d,i},schTab:'Board'},title:'Meal · Schedule'}:{t:'sched',p:'Schedule',f:'#pp',o:{selDay:d,schTab:'Board'},title:'Add a meal in the Schedule'}}
  const go=(txt,M,k)=>window.GroveGo?GroveGo.fact(txt,homeOf(M,k)):txt;
  // a crew call typed against an on-set call that has since moved (the crew call's home is here)
  function ccCard(M){const p=M.p,GC=window.GroveChange;if(!GC||!canEdit()||p.crewCall==null||p.ccB==null||Math.round(p.ccB)===Math.round(M.onset))return '';const nx=p.crewCall+(M.onset-p.ccB);
    return `<div style="margin-bottom:10px">${GC.card({src:'SCHEDULE',who:'On-set call changed',title:`Crew call ${clk(p.crewCall)} was typed when the on-set call was ${clk(p.ccB)}. It’s now ${clk(M.onset)}.`,
      btns:[{l:'Keep '+clk(p.crewCall),on:'GroveCall.ccKeep()'},{l:'Move crew call to '+clk(nx),p:1,on:`GroveCall.ccMove(${nx})`}]})}</div>`}
  // the Crew Meet is set in Travel
  const meetHome=(M,txt)=>window.GroveGo?GroveGo.fact(txt,M.meetOp?{t:'call',p:'Travel',f:'.jb-ml',o:{tday:M.d},title:'Crew Meet · Travel'}:{t:'call',p:'Travel',f:'.jb-adds button|Crew Meet',o:{tday:M.d},title:'Add a Crew Meet in Travel'}):txt;
  const homeAt=M=>M.meetOp&&M.meetOp.home?(GP().homeSee(M.meetOp.home)||M.meetOp.address||''):M.meetOp?M.meetOp.address||'':'';
  function tiles(M){const p=M.p;const meetPl=M.meetOp?`Crew Meet · ${e(M.meetOp.home?[M.meetOp.name,homeAt(M)].filter(Boolean).join(' · '):M.meetOp.address||M.meetOp.name||'')}`:'At set';
    const ctip=tipOf(p,'crewCall');const prep=M.rows.find(r=>r.kind==='PREP');
    const t=(lab,inner,sub,tip)=>`<div class="cs-tile ${tip?'cs-tip':''}" ${tip?`data-tip="${e(tip)}"`:''}><span>${lab}</span>${inner}<small>${sub}</small></div>`;
    return `<div class="cs-tiles">${t('CREW CALL',`<input class="${p.crewCall!=null?'':'w'}" ${dis()} value="${e(clk(M.crewCall))}" aria-label="Crew call" onchange="GroveCall.crewCall(this.value)">`,meetPl,ctip)}
      ${t('ON-SET CREW CALL',`<b>${go(clk(M.onset),M,'call')}</b>`,e(M.locs[0]?M.locs[0].n:'No location yet'))}
      ${t('SHOOTING CALL',`<b>${M.first?clk(M.first.start):'—'}</b>`,M.first?`Sc ${e(M.first.lab)}`:'No scenes')}
      ${t('MEAL',`<b>${go(M.meal?clk(M.meal.start):'—',M,'meal')}</b>`,M.places.Catering.op?`Catering · ${e(M.places.Catering.op.name||'')}`:M.meal?'':'No meal row')}
      ${t('EST. WRAP',`<b>${clk(M.wrapStart)}</b>`,`Release ${clk(M.release)}`)}</div>`}

  // Day tab
  function dayTab(M){const c=M.c;const f=(lab,k,ph,o={})=>`<label class="cs-f"><span>${lab}</span>${o.ta?`<textarea ${dis()} rows="${o.rows||2}" onchange="GroveCall.info('${k}',this.value)">${e(c[k])}</textarea>`:`<input ${dis()} value="${e(c[k])}" onchange="GroveCall.info('${k}',this.value)" aria-label="${e(lab)}">`}</label>`;
    let h=`<div class="cs-sec"><h3>Day info</h3></div><div class="cs-g cs-g2">${f('CALL LABEL','label')}${f('WALKIES / SET COMMS','walkies','',{ta:1})}</div>`;
    const W=M.wx||{};const wf=k=>W[k+'F']?'calc':'';const wv=k=>W[k]??'';const won=k=>`onchange="GroveCall.wxInfo('${k}',this.value,${a(W[k+'F']?W[k]:'')})"`;
    const wst=(W.f||{}).st;
    h+=`<div class="cs-sec"><h3>Weather &amp; light</h3></div><div class="cs-g" style="grid-template-columns:2fr 1fr 1fr"><label class="cs-f"><span>WEATHER</span><input class="${wf('weather')}" ${dis()} value="${e(wv('weather'))}" ${won('weather')} aria-label="Weather"></label>
      <div class="cs-f"><span>HIGH · LOW · FEELS LIKE (°F)</span><div class="cs-trio">${['hi','lo','feel'].map((k,i)=>`<input class="${wf(k)}" ${dis()} value="${e(wv(k))}" aria-label="${['High','Low','Feels Like'][i]}" ${won(k)}>`).join('')}</div></div>
      <label class="cs-f"><span>SUNRISE · SUNSET</span><input class="${c.sunO?'':'calc'}" ${dis()} value="${e(c.sunO||M.sunTxt)}" onchange="GroveCall.info('sunO',this.value===${a(M.sunTxt)}?'':this.value)" aria-label="Sunrise and sunset"></label></div>
      <div class="cs-g" style="margin-top:10px"><label class="cs-f"><span>LIGHT NOTES</span><input class="${c.lightO?'':'calc'}" ${dis()} value="${e(c.lightO||M.lightTxt)}" onchange="GroveCall.info('lightO',this.value===${a(M.lightTxt)}?'':this.value)" aria-label="Light notes"></label></div>
      ${M.iso?'':`<div style="font-size:12px;font-weight:700;margin-top:6px">Sunrise, sunset and light fill in once the first shoot day is set in the Schedule's Calendar.</div>`}
      <div class="cs-wxc" style="font-size:12px;font-weight:700;margin-top:6px;display:flex;gap:12px;flex-wrap:wrap;align-items:center">${wst==='ok'?'<span>Weather · <a href="https://open-meteo.com/" target="_blank" rel="noopener" style="color:#111">Open-Meteo</a></span>':wst==='wait'?'<span>Weather · Open-Meteo · looking it up</span>':''}${M.iso&&wst!=='ok'&&wst!=='wait'&&wst!=='past'?`<span>${wst==='far'?'More than 16 days out: the forecast fills in later.':wst==='fail'?'The forecast didn’t load.':'No place to forecast yet.'}</span>`:''}${M.iso&&wst!=='past'?`<a class="cs-acc" href="${e(window.GroveWeather?GroveWeather.acc(M.d):'https://www.accuweather.com/')}" target="_blank" rel="noopener" style="color:#111">AccuWeather for Day ${e(M.d)} ›</a>`:''}</div>`;
    h+=`<div class="cs-sec"><h3>Notes</h3></div><div class="cs-g cs-g2">${f('SAFETY NOTE · PRINTS FIRST','safety','',{ta:1})}${f('DAY NOTE','note','',{ta:1})}</div>`;
    try{if(window.GroveSafety){const F=GroveSafety.sheetLines(M.d,M.c);if(F.on.length||F.off.length){const ed=canEdit();
      h+=`<div class="cs-sfx" style="margin-top:8px;font-size:13px;color:#111;display:flex;flex-direction:column;gap:5px">${F.on.map(l=>`<div style="display:flex;gap:6px;align-items:center"><b style="flex:0 0 auto">⚠</b><input ${dis()} style="flex:1;min-width:0;font:700 13px Lato,sans-serif;border:1.5px solid ${l.ed?'#bd5103':'#c9c0b0'};padding:4px 6px;background:#fff;color:#111" aria-label="Safety line" value="${e(l.txt)}" onchange="GroveCall.sfx(${a(l.key)},'t',this.value===${a(l.orig)}?'':this.value)">${ed&&l.ed?`<button class="cs-x" title="Back to the Schedule’s wording" aria-label="Back to the Schedule’s wording" onclick="GroveCall.sfx(${a(l.key)},'t','')">↺</button>`:''}${ed?`<button class="cs-x" aria-label="Remove from this day’s sheet" onclick="GroveCall.sfx(${a(l.key)},'x',1)">✕</button>`:''}</div>`).join('')}${F.off.map(l=>`<div style="display:flex;gap:6px;align-items:center"><span style="flex:1;text-decoration:line-through">⚠  ${e(l.txt)}</span>${ed?`<button class="cs-a" style="background:none;border:0;color:#bd5103;font:900 12.5px Lato,sans-serif;cursor:pointer" onclick="GroveCall.sfx(${a(l.key)},'x',0)">Put back</button>`:''}</div>`).join('')}</div>`}}}catch(x){}
    if(window.GroveRemind){GroveRemind.css();h+=GroveRemind.dayBlock(M)}
    // places
    const opts=(ty,val)=>{const L=M.ops.filter(o=>o.type===ty);return `<select class="cs-sel" ${dis()} onchange="GroveCall.place(${a(ty)},this.value)"><option value="">None</option>${L.map(o=>`<option value="${e(o.id)}" ${o.id===val?'selected':''}>${e(o.name||'Unnamed')}</option>`).join('')}</select>`};
    const mtip=tipOf(M.p,'meet');
    h+=`<div class="cs-sec"><h3>Places today</h3><a onclick="GroveShell.tool('loc','Set Operations')">Locations</a></div><table class="cs-t"><colgroup><col style="width:11%"><col style="width:20%"><col style="width:17%"><col style="width:16%"><col style="width:18%"><col style="width:18%"></colgroup><thead><tr><th>Place</th><th>Today</th><th>Address</th><th>Bathroom</th><th>Nearest hospital</th><th>Nearest trains</th></tr></thead><tbody>
      ${M.locs.map((L,i)=>{const v=locV(M,L.n);const cell=k=>{const val=v[k],T=v[k+'T'],base=String((LOCS[L.n]||{})[k]||'').trim();
          return `<td><input class="cs-tx ${T?'':'w'}" ${dis()} value="${e(val)}" aria-label="${k==='bath'?'Bathroom':k==='hosp'?'Nearest hospital':'Nearest trains'}" onchange="GroveCall.locF(${a(L.n)},'${k}',this.value)">${T?`<button class="cs-tag on" style="margin:4px 0 0" ${dis()} title="Only this day. Click to use the one in Locations" onclick="GroveCall.locF(${a(L.n)},'${k}','')">Today only</button>`:''}${!base&&!T?`<small><a style="color:#bd5103;cursor:pointer;font-weight:900" onclick="GroveCall.locGo(${a(L.n)})">Add in Locations</a></small>`:''}</td>`};
        return `<tr><td>Set${setNos(M,L.n)?' '+setNos(M,L.n):''}</td><td><b>${e(L.n)}</b> <small style="display:inline">Sc ${e(L.scs.join(', '))}</small></td><td>${e((LOCS[L.n]||{}).address||'')}</td>${cell('bath')}${cell('hosp')}${cell('trains')}</tr>`}).join('')||`<tr><td>Set</td><td colspan="5">No location on this day's scenes yet</td></tr>`}
      <tr><td>Crew Meet</td><td class="${mtip?'cs-tip':''}" ${mtip?`data-tip="${e(mtip)}"`:''}><b>${meetHome(M,M.meetOp?e(M.meetOp.name||M.meetOp.address||'Crew Meet'):'None · everyone reports to set')}</b>${canEdit()&&(M.p.meet||M.p.meetX)?`<button class="cs-tag ${M.p._md?'':'on'}" onclick="GroveCall.meetDay()" title="${M.p._md?'Used every day. Click to change it for this day only':meetDef(M.d)?'Only this day. Click to use the production’s usual place':'Only this day. Click to use it every day'}">${M.p._md?'Every day':'Today only'}</button>`:''}</td><td>${e(homeAt(M))}</td><td></td><td></td><td></td></tr>
      ${SPOT.map(([lab,k])=>{const L=M.spots[lab]||[];if(!L.length)return '';const today=L.some(x=>x.today);const G=window.GroveGo;
        const val=L.map(x=>{const t=x.name?e(x.name):'Add in Locations';const w=L.length>1&&x.loc?` <small style="display:inline">${e(x.loc)}</small>`:'';return (G?G.fact(t,x.dest):t)+w}).join('<br>');
        return `<tr><td>${lab}</td><td><b>${val}</b>${canEdit()?`<button class="cs-tag ${today?'on':''}" onclick="GroveCall.spot('${k}')" title="${today?'Only this day. Click to open it on the day’s Map':'Used every day. Click to add a spot for this day only on the day’s Map'}">${today?'Today only':'Every day'}</button>`:''}</td><td>${e(L.map(x=>x.addr).filter(Boolean).join(' · '))}</td><td></td><td></td><td></td></tr>`}).join('')}
      ${OPT.map(ty=>{const pl=M.places[ty];return `<tr><td>${e(ty)}</td><td>${opts(ty,pl.id)}${canEdit()&&(pl.id||pl.today)?`<button class="cs-tag ${pl.today?'on':''}" onclick="GroveCall.today(${a(ty)})" title="${pl.today?'Only this day. Click to use the production’s usual place':'Used every day. Click to change it for this day only'}">${pl.today?'Today only':'Every day'}</button>`:''}</td><td>${e(pl.op?pl.op.address||(ty==='Holding'||ty==='Catering'?'At set':''):'')}</td><td></td><td></td><td></td></tr>`}).join('')}</tbody></table>
      ${M.ops.length?'':`<div style="font-size:12px;font-weight:700;margin-top:6px">Add your crew meet, basecamp and catering in Locations · Set Operations.</div>`}`;
    return h}

  // Schedule tab
  function schedTab(M){const ed=canEdit();
    const pg=M.scenes.reduce((s,r)=>s+(r.e8||0),0);
    let h=`<div class="cs-bar" style="justify-content:space-between"><span>Pages ${e(pages(pg))} · From the ${M.sq?'Sequencer':'Schedule'} </span>${ed?`<span class="cs-menu"><button class="tv-b" onclick="GroveCall.menu()">+ Row ▾</button>${menu?`<div class="m">${ROWTYPES.filter(t=>t[0]!=='MEAL').map(t=>`<button onclick="GroveCall.addRow('${t[0]}')">${e(t[1])}</button>`).join('')}</div>`:''}</span>`:''}</div>`;
    const cols=['6.5%','6%','14%','10.5%','21%','5.5%','6%','6%','12.5%','12%'];
    h+=`<table class="cs-t"><colgroup>${cols.map(w=>`<col style="width:${w}">`).join('')}</colgroup><thead><tr><th>Sc.</th><th>I/E</th><th>Set</th><th>D/N</th><th>Synopsis</th><th>Pgs</th><th>Shots</th><th>Cast</th><th>Est. Time</th><th>Location</th></tr></thead><tbody>`;
    M.rows.forEach((r,i)=>{const nx=M.rows[i+1];const ends=nx&&nx.over>0?`<small>ends ${clk(r.end)}</small>`:'';
      const tin=r.home?`<b>${go(clk(r.start),M,r.kind==='MEAL'?'meal':'call')}</b>`:ti(r.start,r.typed,`GroveCall.rowTime(${JSON.stringify(r.key)},this.value)`,{hot:r.over>0,label:'Est. time'})+(r.over>0?`<small class="cs-hot">overlaps ${e(M.rows[i-1].kind==='SCENE'?'Sc '+M.rows[i-1].lab:M.rows[i-1].label)}</small>`:'')+ends;
      if(r.kind==='SCENE'){const s=S[r.sc]||{};h+=`<tr><td><b>${e(r.lab)}</b>${r.letters&&r.pt?`<small>${e(r.letters)}</small>`:''}</td><td>${e(s.ie||'')}</td><td><b>${e(s.set||'')}</b></td><td>${e(dnTxt(s))}</td><td><span class="syn" title="${e(s.syn||'')}">${e(s.syn||'')}</span></td><td>${e(pages(r.e8||0))}</td><td>${r.shots??'—'}</td><td>${e(castNos(r.cast).join(', '))}</td><td>${tin}</td><td>${e(s.loc||'')}</td></tr>`;return}
      let lab=e(r.label);if(r.kind==='WRAP')lab=`Est. Crew load-out (${r.dur} min) · ${clk(r.end)} release`;else if(r.kind==='MEAL')lab=`Meal (${r.dur} min)`;else if(r.dur&&r.kind!=='NOTE')lab+=` (${r.dur} min)`;
      if(r.extra&&ed){const x=(M.c.extra||[]).find(y=>y.id===r.extra)||{};lab=`<input class="cs-tx" style="width:55%" value="${e(x.label||'')}" aria-label="Row label" onchange="GroveCall.rowF('${r.extra}','label',this.value)"> <input class="cs-tx" style="width:52px" type="number" min="0" value="${x.min||0}" aria-label="Minutes" onchange="GroveCall.rowF('${r.extra}','min',this.value)"> min <button class="cs-x" title="Remove row" onclick="GroveCall.rowDel('${r.extra}')">✕</button>`}
      h+=`<tr class="ban"><td colspan="8"><span class="tg">${TAG[r.kind]||'NOTE'}</span>${lab}</td><td>${tin}</td><td></td></tr>`});
    h+=`</tbody></table><div style="font-size:12px;font-weight:700;margin-top:8px">Each row starts when the one above ends; a typed time holds.</div>
      <div class="cs-key"><span><i>6:45 AM</i>typed</span><span><i class="w">7:45 AM</i>worked out (type over it to change)</span></div>`;
    return h}

  // Cast tab
  function castTab(M){const ed=canEdit();const ld=P.prep;let mi=[];try{mi=minorIssues(M,null,1)}catch(x){}
    let h=`<div class="cs-bar"><b>CAST REPORT TO TODAY</b><span class="cs-seg"><button ${dis()} class="${M.castRep==='set'?'on':''}" onclick="GroveCall.castRep('set')">Set</button><button ${dis()||(M.meetOp?'':'disabled')} class="${M.castRep==='meet'?'on':''}" onclick="GroveCall.castRep('meet')">Crew Meet</button></span><span>Lead time ${ld} min · Changes everyone you haven't set by hand</span></div>`;
    h+=`<div class="cs-sec"><h3>Cast</h3></div>`;
    if(!M.cast.length)h+=`<div class="cs-empty">No cast in this day's scenes.</div>`;
    else h+=`<table class="cs-t"><colgroup><col style="width:4%"><col style="width:21%"><col style="width:7%"><col style="width:11.5%"><col style="width:11.5%"><col style="width:11.5%"><col style="width:14%"><col></colgroup><thead><tr><th>ID</th><th>Actor · Character</th><th>Status</th><th>Call</th><th>Hair / Makeup</th><th>On Set</th><th>Report To</th><th>Remarks</th></tr></thead><tbody>${M.cast.map(x=>{const ctip=tipOf(M.p,'p:'+x.id+':call');
      return `<tr><td>${e(castNo(x.ck))}</td><td><b>${e(x.name||'Unnamed')}</b> as ${e(x.ch)}${x.minor?` <span class="cs-hot">MINOR</span>${mi.some(q=>q.ck===x.ck)?`<div class="cs-mi">${mi.filter(q=>q.ck===x.ck).map(q=>q.what).join('<br>')}</div>`:''}`:''}</td><td><span class="cs-st ${/F/.test(x.status)?'f':''}">${e(x.status)}</span></td>
        <td class="${ctip?'cs-tip':''}" ${ctip?`data-tip="${e(ctip)}"`:''}>${ti(x.call,x.callT,`GroveCall.person(${JSON.stringify(x.id)},'call',this.value)`,{label:'Call'})}</td><td>${ti(x.hmu,x.hmuT,`GroveCall.castF(${JSON.stringify(x.ck)},'hmu',this.value)`,{label:'Hair and makeup'})}</td>
        <td>${ti(x.onset,x.onsetT,`GroveCall.castF(${JSON.stringify(x.ck)},'onset',this.value)`,{label:'On set'})}</td><td>${M.meetOp?repSel(x.rep,x.repT,`GroveCall.person(${JSON.stringify(x.id)},'rep',this.value)`):'Set'}</td>
        <td><input class="cs-tx ${x.remT?'':'w'}" ${dis()} value="${e(x.rem)}" aria-label="Remarks" onchange="GroveCall.castF(${a(x.ck)},'rem',this.value)"></td></tr>`}).join('')}</tbody></table>`;
    if(M.dps.length)h+=`<div class="cs-sec"><h3>Featured Extras</h3></div><table class="cs-t"><colgroup><col style="width:15%"><col style="width:16%"><col style="width:8%"><col style="width:12%"><col style="width:12%"><col style="width:12%"><col style="width:12%"><col></colgroup><thead><tr><th>Role</th><th>Name</th><th>Scenes</th><th>Call</th><th>Hair / Makeup</th><th>On Set</th><th>Report To</th><th>Remarks</th></tr></thead><tbody>${M.dps.map(x=>`<tr><td><b>${e(x.role.toUpperCase())}</b></td><td>${e(x.name||'—')}</td><td>${e(x.scs.join(', '))}</td>
      <td>${ti(x.call,x.callT,`GroveCall.person(${JSON.stringify(x.id)},'call',this.value)`,{label:'Call'})}</td><td>${ti(x.hmu,x.hmuT,`GroveCall.dpF(${JSON.stringify(x.role)},'hmu',this.value)`,{label:'Hair and makeup'})}</td><td>${ti(x.onset,x.onsetT,`GroveCall.dpF(${JSON.stringify(x.role)},'onset',this.value)`,{label:'On set'})}</td>
      <td>${M.meetOp?repSel(x.rep,x.repT,`GroveCall.person(${JSON.stringify(x.id)},'rep',this.value)`):'Set'}</td><td><input class="cs-tx" ${dis()} value="${e(x.rem)}" aria-label="Remarks" onchange="GroveCall.dpF(${a(x.role)},'rem',this.value)"></td></tr>`).join('')}</tbody></table>`;
    h+=`<div class="cs-sec"><h3>Background</h3>${ed?`<a onclick="GroveCall.bgAdd()">+ Background</a>`:''}</div>`;
    if(!M.bg.length)h+=`<div class="cs-empty">No background today.${ed?' Add a group with + Background.':''}</div>`;
    else h+=`<table class="cs-t"><colgroup><col style="width:7%"><col style="width:27%"><col style="width:10%"><col style="width:13%"><col style="width:13%"><col><col style="width:40px"></colgroup><thead><tr><th>Qty</th><th>Description</th><th>Scenes</th><th>Call</th><th>Report To</th><th>Remarks</th><th></th></tr></thead><tbody>${M.bg.map(x=>{const w=x.worked?'w':'';
      return `<tr><td><input class="cs-tx ${w}" ${dis()} value="${e(x.qty??'')}" aria-label="Quantity" onchange="GroveCall.bgF(${x.i},'qty',this.value)"></td><td><input class="cs-tx ${w}" ${dis()} value="${e(x.desc||'')}" aria-label="Description" onchange="GroveCall.bgF(${x.i},'desc',this.value)"></td>
        <td><input class="cs-tx ${w}" ${dis()} value="${e(x.scs||'')}" aria-label="Scenes" onchange="GroveCall.bgF(${x.i},'scs',this.value)"></td><td>${ti(x.call,x.callT,`GroveCall.bgF(${x.i},'call',this.value)`,{label:'Call'})}</td>
        <td>${M.meetOp?repSel(x.rep,x.repT,`GroveCall.bgF(${x.i},'rep',this.value)`):'Set'}</td><td><input class="cs-tx" ${dis()} value="${e(x.rem||'')}" aria-label="Remarks" onchange="GroveCall.bgF(${x.i},'rem',this.value)"></td>
        <td>${ed&&!x.worked?`<button class="cs-x" title="Remove" onclick="GroveCall.bgDel(${x.i},this)">✕</button>`:''}</td></tr>`}).join('')}</tbody></table>`;
    h+=`<div class="cs-key"><span><i>6:45 AM</i>typed</span><span><i class="w">7:45 AM</i>worked out (type over it to change)</span></div>`;
    return h}

  // Crew tab
  function crewTab(M){const ed=canEdit();const on=M.crew.filter(x=>!x.off);const ex=M.crew.filter(x=>x.exc);const plain=on.filter(x=>!x.exc);
    let h=`<div class="cs-card cs-sum"><div><span>EVERYONE ELSE</span><b>${clk(M.crewCall)} · ${M.meetOp?'Crew Meet':'Set'} · release ${clk(M.release)}</b></div><em>${plural(plain.length,'crew member')} on the day's call</em></div>`;
    const cand=M.crew.filter(x=>!x.exc);
    h+=`<div class="cs-sec"><h3>Different today</h3>${ed&&cand.length?`<span style="margin-left:auto"><select class="cs-sel" onchange="GroveCall.exAdd(this.value)" aria-label="Add a person"><option value="">+ Person</option>${cand.map(x=>`<option value="${e(x.id)}">${e(x.name)}${x.title?' · '+e(x.title):''}</option>`).join('')}</select></span>`:''}</div>`;
    if(!ex.length)h+=`<div class="cs-empty">Everyone is on the day's call. Add someone here for a different call, report place, an early wrap, or a day off.</div>`;
    else h+=`<table class="cs-t"><colgroup><col style="width:19%"><col style="width:19%"><col style="width:14%"><col style="width:16%"><col style="width:14%"><col style="width:8%"><col style="width:40px"></colgroup><thead><tr><th>Name</th><th>Title</th><th>Call</th><th>Report To</th><th>Wraps early</th><th>Off</th><th></th></tr></thead><tbody>${ex.map(x=>{const ctip=tipOf(M.p,'p:'+x.id+':call');
      return `<tr><td><b>${e(x.name)}</b></td><td>${e(x.title)}</td><td class="${ctip?'cs-tip':''}" ${ctip?`data-tip="${e(ctip)}"`:''}>${x.off?'':ti(x.call,x.callT,`GroveCall.person(${JSON.stringify(x.id)},'call',this.value)`,{label:'Call'})}</td>
        <td>${x.off?'':M.meetOp?repSel(x.rep,x.repT,`GroveCall.person(${JSON.stringify(x.id)},'rep',this.value)`):'Set'}</td><td>${x.off?'':`<input class="cs-ti" ${dis()} value="${x.wrapE!=null?e(clk(x.wrapE)):''}" aria-label="Wraps early" onchange="GroveCall.person(${a(x.id)},'wrapE',this.value)">`}</td>
        <td><button class="cs-chk ${x.off?'on':''}" ${dis()} aria-label="Off" onclick="GroveCall.person(${a(x.id)},'off',${x.off?'false':'true'})">✓</button></td><td>${ed?`<button class="cs-x" title="Back on the day's call" onclick="GroveCall.exDel(${a(x.id)})">✕</button>`:''}</td></tr>`}).join('')}</tbody></table>`;
    // everyone working, by department in print order
    const order=GP()?GP().deptOrder():[];const by={};on.forEach(x=>x.depts.forEach((dp,i)=>{(by[dp]=by[dp]||[]).push(`${x.name} · ${x.titles[i]||''}`)}));
    h+=`<div class="cs-sec"><h3>Everyone working</h3><a onclick="GroveShell.tool('people','Roster')">People</a></div>`;
    h+=on.length?`<div class="cs-depts">${order.filter(dp=>by[dp]).map(dp=>`<div class="cs-card"><h4>${e(dp)}</h4>${by[dp].map(t=>`<div>${e(t)}</div>`).join('')}</div>`).join('')}</div>`:`<div class="cs-empty">No crew yet. Add crew in People.</div>`;
    try{if(window.GroveSafety){const have=new Set(on.flatMap(y=>y.titles.map(t=>String(t).trim().toLowerCase())));const sp=GroveSafety.sheetSpecs(M.d,M.c).filter(x=>!have.has(x.title.toLowerCase()));
      if(sp.length)h+=`<div class="cs-depts" style="margin-top:10px"><div class="cs-card"><h4>SAFETY</h4>${sp.map(x=>`<div>${x.name?e(x.name)+' · ':''}${e(x.title)}${x.name?'':' · <b>Not named</b>'}</div>`).join('')}</div></div>`}}catch(er){}
    return h}

  // right column: cards that need a decision, then Sheets
  function sideHTML(M){let h='';const ed=canEdit();
    const ov=overlap(M);
    if(ov){const {r,pr}=ov;const lab=x=>x.kind==='SCENE'?'Sc '+x.lab:x.label;
      const after=M.rows.slice(ov.i+1).filter(x=>x.typed).map(lab);
      // what updating moves: try it
      const c2=clone(M.c);delete c2.t[r.key];const M2=model(M.d,{cs:c2,tv:M.p,E:curE});const ppl=[];
      M.cast.forEach(x=>{const y=M2.cast.find(z=>z.ck===x.ck);if(!y)return;const bits=[];if(Math.round(y.onset)!==Math.round(x.onset))bits.push(`on set ${clk(x.onset)} → ${clk(y.onset)}`);if(Math.round(y.call)!==Math.round(x.call))bits.push(`call ${clk(x.call)} → ${clk(y.call)}`);else if(bits.length)bits.push(`call stays ${clk(x.call)}`);if(bits.length)ppl.push(`${e(shortName(x.name||castName(x.ch)))} ${bits.join(' · ')}`)});
      M.dps.forEach(x=>{const y=M2.dps.find(z=>z.role===x.role);if(y&&Math.round(y.call)!==Math.round(x.call))ppl.push(`${e(shortName(x.name||x.role))} (${e(castName(x.role))}) call ${clk(x.call)} → ${clk(y.call)}`)});
      M.bg.forEach((x,i)=>{const y=M2.bg[i];if(y&&x.call!=null&&Math.round(y.call)!==Math.round(x.call))ppl.push(`BG call ${clk(x.call)} → ${clk(y.call)}`)});
      h+=GC().card({src:`${M.sq?'SEQUENCER':'SCHEDULE'} · RAN LONG`,title:`${e(lab(pr))} now ends ${clk(pr.end)}`,rows:[['CALL SHEET',[`Your ${e(lab(r))} at ${clk(r.start)} overlaps → ${clk(pr.end)}`].concat(after.length?[`${e(after.join(' and '))} stay (typed)`]:[])],['CAST',ppl]],
        btns:ed?[{l:'Update call sheet',p:1,on:`GroveCall.ovUpdate(${JSON.stringify(r.key)})`},{l:'Keep mine',on:`GroveCall.ovKeep(${JSON.stringify(r.key)},${Math.round(pr.end)})`}]:[]})}
    // changed since sent
    const cards=[];const nextRev=(M.c.pend||(M.c.rev||0)+1);
    if(M.c.moved){const mv=M.c.moved;cards.push(GC().card({src:'SCHEDULE',who:mv.by?GC().short((H()&&H().nameOf(mv.by))||'').toUpperCase():'',title:mv.swap?`Schedule swapped Day ${mv.from} and Day ${M.d}`:`Schedule moved Day ${mv.from}'s work to Day ${M.d}`,
      rows:[['',[`Weather and light stayed with ${e(M.date||'this date')}. Cast and crew changes, notes, places and travel moved with the day's work.`]]],btns:ed?[{l:`Re-send as Rev ${nextRev}`,p:1,on:`GroveCall.resend('moved')`},{l:'Reviewed',on:`GroveCall.reviewed('moved')`}]:[]}))}
    const G=groups(M);const R=recipients(M);const nm=id=>{const r=R.find(x=>x.id===id);return r?shortName(r.name):''};
    for(const g of G){const by=g.kind==='day'&&g.x.k==='Crew call'?M.p.chg&&M.p.chg.crewCall:g.kind==='day'&&g.x.k==='Crew meet'?M.p.chg&&M.p.chg.meet:g.kind==='person'?M.p.chg&&(M.p.chg['p:'+g.id+':call']||M.p.chg['p:'+g.id+':rep']):null;
      const byTxt=by?` · changed by ${e(GC().short((H()&&H().nameOf(by.u))||''))}, ${e(GC().when(by.at))}`:'';
      let title='',lines=[],undo=false;
      if(g.kind==='day'){title=`${e(g.x.k)} ${e(g.x.was||'—')} → <b>${e(g.x.now||'—')}</b>`;lines=[`Sent to ${plural(g.ppl.length,'person','people')} as ${e(g.x.was||'blank')}${byTxt}`];undo=g.x.k==='Crew call'&&M.p.crewCall!=null}
      else if(g.kind==='sched'){const T=['On-set crew call','Shooting call','Meal','Est. wrap','Est. release'];g.xs.sort((x,y)=>(T.includes(x.k)?T.indexOf(x.k):9)-(T.includes(y.k)?T.indexOf(y.k):9));title=`Today's ${g.xs.some(x=>DET.test(x.k))?'Schedule':'times'} · ${plural(g.xs.length,'change')}`;lines=g.xs.slice(0,6).map(x=>`${e(x.k)} ${e(x.was||'—')} → <b>${e(x.now||'—')}</b>`).concat(g.xs.length>6?[`and ${g.xs.length-6} more`]:[]).concat([`Sent to ${plural(g.ppl.length,'person','people')}`])}
      else if(g.kind==='person'){title=`${e(g.name)}`;lines=g.xs.map(x=>`${e(fieldOf(x.k))} ${e(x.was||'—')} → <b>${e(x.now||'—')}</b>`).concat([`On ${plural(g.ppl.length,'sent sheet')}${byTxt}`]);undo=g.xs.some(x=>['Call','Report to'].includes(fieldOf(x.k)))&&!!(M.p.chg&&(M.p.chg['p:'+g.id+':call']||M.p.chg['p:'+g.id+':rep']))}
      else if(g.kind==='rem'){title=`Reminders · ${plural(g.xs.length,'change')}`;lines=g.xs.slice(0,6).map(x=>!x.was?`Added: <b>${e(x.now)}</b>`:!x.now?`Removed: ${e(x.was)}`:`${e(x.was)} → <b>${e(x.now)}</b>`).concat(g.xs.length>6?[`and ${g.xs.length-6} more`]:[]).concat([`On ${plural(g.ppl.length,'sent sheet')}`])}
      else if(g.kind==='gone'){title=`${plural(g.ids.length,'person','people')} no longer working this day`;lines=[g.ids.map(id=>{const p=GP()&&GP().get(id);return e(p?GP().nameOf(p):'Someone')}).join(', ')]}
      cards.push(GC().card({title,rows:[['',lines]],btns:ed?[{l:`Re-send as Rev ${nextRev}`,p:1,on:`GroveCall.resend(${JSON.stringify(g.key)})`},undo&&{l:'Undo change',on:`GroveCall.undoChg(${JSON.stringify(g.key)})`},{l:'Reviewed',on:`GroveCall.reviewed(${JSON.stringify(g.key)})`}]:[]}))}
    for(const r of srcChanges(M)){const lab=r.kind==='SCENE'?'Sc '+r.lab:r.label;
      const aff=M.cast.filter(x=>r.cast&&r.cast.map(String).includes(String(x.ck))).map(x=>shortName(x.name||castName(x.ch))).concat(M.dps.filter(x=>r.dps&&r.dps.includes(x.role)).map(x=>shortName(x.name||x.role)));
      cards.push(GC().card({src:`FROM THE ${M.sq?'SEQUENCER':'SCHEDULE'}`,title:`${e(lab)} · ${M.sq?'Sequencer':'Schedule'} now <b>${clk(r.s)}</b>, yours ${clk(r.start)}`,rows:aff.length?[['',[`Affects ${e(aff.join(', '))}`]]]:[],
        btns:ed?[{l:'Accept',p:1,on:`GroveCall.seqTake(${JSON.stringify(r.key)})`},{l:'Keep mine',on:`GroveCall.seqKeep(${JSON.stringify(r.key)})`}]:[]}))}
    h+=GC().list(`CHANGED SINCE SENT · ${cards.length}`,cards);
    // sheets
    const RS=R;const lim=more?RS.length:8;const changed=new Set(G.flatMap(g=>g.ppl));
    h+=`<div class="cs-sheets"><h3>SHEETS · ${plural(RS.length,'PERSON','PEOPLE')} WORKING</h3><p>Tick Sent once you've sent that person their sheet.${M.c.pend?` Re-ticking sends Rev ${M.c.pend}.`:''}</p>
      ${RS.length?`<div class="cs-pbtn"><button class="tv-b" onclick="GroveSheets.preview(${M.d},${a((RS.find(r=>r.sheet==='Master')||{id:'_master'}).id)})">Preview Master</button><button class="tv-b" onclick="GroveSheets.print(${M.d},'all','Call Sheets_All')">Print all sheets</button><button class="tv-b" onclick="GroveSheets.callsPreview(${M.d})">Today's Calls</button>${window.GroveSides?`<button class="tv-b" onclick="GroveSides.open(${M.d})">Print sides</button>`:''}<button class="tv-b" onclick="GroveSheets.layout('Master',null,${M.d})">Sheet Layout</button>${GrovePrint.bwToggle()}<button class="tv-b" onclick="GroveCSVer.open(${M.d})">Sent Versions</button></div><table><thead><tr><th style="width:46px">Sent</th><th>Person</th><th>Sheet</th><th></th></tr></thead><tbody>${RS.slice(0,lim).map(r=>{const s=M.c.sent[r.id];
        return `<tr><td><button class="cs-chk ${s?'on':''}" ${dis()} aria-label="Sent to ${e(r.name)}" onclick="GroveCall.sent(${a(r.id)})">✓</button></td><td><b>${e(r.name||'Unnamed')}</b><small>${e(r.sub)}</small></td><td>${r.sheet}${s&&s.rev?` <small style="display:inline">· Rev ${s.rev}</small>`:''}</td><td>${changed.has(r.id)?'<span class="ch">Changed since sent</span>':''}<button class="cs-pv" onclick="GroveSheets.preview(${M.d},${a(r.id)})">Preview</button></td></tr>`}).join('')}</tbody></table>
      ${RS.length>8?`<button class="mo" onclick="GroveCall.more()">${more?'Show fewer':`+ ${RS.length-8} more`}</button>`:''}`:`<p>No one is working this day yet.</p>`}</div>`;
    return h}

  let curE=null;
  function pageHTML(side){const ks=days();if(!ks.length)return `<div class="cs-empty">No shoot days yet. Build the Schedule first.</div>`;if(!ks.includes(day))day=ks[0];if(window.GroveWeather&&(pageHTML._d!==day||Date.now()-(pageHTML._t||0)>6e4)){pageHTML._d=day;pageHTML._t=Date.now();try{GroveWeather.refresh(day)}catch(x){}}
    curE=evalE();const M=model(day,{E:curE});if(!M)return `<div class="cs-empty">Day ${day} has nothing scheduled yet.</div>`;
    syncSrc(day,M);
    const counts={sch:plural(M.scenes.length,'scene'),cast:`${new Set(M.cast.map(x=>x.id)).size}${M.dps.length?` + ${plural(M.dps.length,'featured extra')}`:''}${M.bg.length?' + BG':''}`,crew:`${M.crew.filter(x=>!x.off).length}${M.crew.some(x=>x.exc)?` · ${plural(M.crew.filter(x=>x.exc).length,'exception')}`:''}`};
    const tabs=[['day','Day',''],['sch','Schedule',counts.sch],['cast','Cast',counts.cast],['crew','Crew',counts.crew]];
    let mid=`<div class="cs-top"><h1>Day ${day}${M.date?' · '+e(M.date):''}</h1>${window.GroveSplit?GroveSplit.head('Days',side):''}${M.c.rev?`<span class="cs-rev">REVISED · Rev ${M.c.rev} · ${e(clk((()=>{const d=new Date(M.c.revAt||Date.now());return d.getHours()*60+d.getMinutes()})()))}</span>`:''}</div>${ccCard(M)}${tiles(M)}
      <div class="schtabs" role="tablist">${tabs.map(([k,l,n])=>`<button role="tab" class="${tab===k?'on':''}" onclick="GroveCall.tab('${k}')">${l}${n?` · ${e(n)}`:''}</button>`).join('')}</div>`;
    mid+=tab==='sch'?schedTab(M):tab==='cast'?castTab(M):tab==='crew'?crewTab(M):dayTab(M);
    railHTML=rail(ks);return `<div class="cs-wrap"><div class="cs-mid">${mid}</div><div class="cs-side">${sideHTML(M)}</div></div>`}
  let railHTML='';

  // ---------- Rules & Validation: built-in rules checked against call sheet times
  // ---- Minors: New York child performer hours (12 NYCRR Part 186; NY DOL "Child Performer Permitted Working Hours").
  // Applies to cast marked as minors when the production shoots in New York (or no shooting place is set yet).
  // On-set time = call to release (meals, rest and school hours count toward it). Work hours can't be measured here,
  // so the work limit is shown with the on-set limit. A one-day (SWF) booking from 6 months up gets 2 more hours.
  function nyApplies(){const h=H();const P2=(h&&h.doc&&h.doc.places)||[];const set=P2.filter(p=>String(p.state||'').trim()||String(p.city||'').trim());
    return !set.length||set.some(p=>/new york/i.test(String(p.state||''))||/new york/i.test(String(p.city||'')))}
  function ageYears(a){const s=String(a??'').toLowerCase().trim();const n=parseFloat(s);if(!s||isNaN(n))return null;return /mo|month/.test(s)?n/12:/week|wk/.test(s)?n/52:/day/.test(s)?n/365:n}
  // [max years (exclusive), on-set hours, work hours in session, work hours not in session (minutes for infants)]
  const NYB=[[0.5,2,'20 min','20 min'],[2,4,'2 hr','2 hr'],[6,6,'3 hr','3 hr'],[9,8,'4 hr','6 hr'],[16,9,'5 hr','7 hr'],[18,10,'6 hr','9 hr']];
  const hr=m=>{m=Math.round(m);const h2=Math.floor(m/60),mm=m%60;return h2?`${h2} hr${mm?' '+mm+' min':''}`:`${mm} min`};
  function schoolNext(M){if(!M.iso)return true;const d=isoD(M.iso);d.setDate(d.getDate()+1);const w=d.getDay();return w>0&&w<6}
  /* CR54, NYU's own rules for a child on set (Child Actors handbook; Folder 5 guide), beside New York's hours:
     - a tutor or studio teacher once they'd miss more than 2 school days: from the 3rd weekday they work. A holiday in the Calendar isn't a school
       day, and "School Is Out" on the child (People) turns it off. Named once a Studio Teacher or Tutor is on that day's crew
     - two adults with them at all times unless a parent or legal guardian is: said once, on their first day, until two people are named with
       them or Two Adults is marked in the Production Book */
  const kidOn=(k,x)=>(dayBoard()[k]||[]).some(r=>r.t==='STRIP'&&S[r.sc]&&(x.ck!=null?(S[r.sc].cast||[]).map(String).includes(String(x.ck)):splitList((S[r.sc].d||{})['Featured Extras']).includes(x.role)));
  function nyuKid(M){const out=[];let N=false;try{N=GroveShell.isNYU()}catch(x){}if(!N)return out;const hol=(P.cal&&P.cal.holidays)||[];
    for(const x of M.cast.concat(M.dps)){const pp=x.pp||{};if(!pp.minor)continue;const y=ageYears(pp.age);if(y!=null&&y>=18)continue;const who=castName(x.ck!=null?x.ch:x.role);const nm=`${e(who)}${x.name?' ('+e(x.name)+')':''}`;
      const K=days().filter(k=>k<=M.d&&kidOn(k,x));const sch=k=>{const iso=(DAYS[k]||{}).iso;if(!iso||hol.includes(iso))return false;return isoD(iso).getDay()%6!==0};
      if(!pp.schOut&&sch(M.d)){const n=K.filter(sch).length;if(n>=3&&!M.crew.some(c=>!c.off&&(c.titles||[c.title]).some(t=>/studio teacher|tutor/i.test(t||''))))out.push({ck:x.ck,rule:'Minor: NYU studio teacher',d:M.d,what:`${nm}: school day ${n} of work. NYU asks for a tutor once a child misses more than 2 school days, and no Studio Teacher or Tutor is on this day's crew`,from:'People · Crew'})}
      if(K[0]===M.d){let w='',done=false;try{w=GrovePB.kidWith(pp);done=GrovePB.twoDone()}catch(z){}if(!w&&!done)out.push({ck:x.ck,rule:'Minor: two adults at all times',d:M.d,what:`${nm}: no parent or guardian is named as on set with them, so NYU asks for two adults with them at all times`,from:'People · On set with them'})}}
    return out}
  function minorIssues(M,prev,gap){const out=nyuKid(M);if(!nyApplies())return out;
    for(const x of M.cast){const pp=x.pp||{};if(!pp.minor)continue;const nm=`${e(castName(x.ch))}${x.name?' ('+e(x.name)+')':''}`;const y=ageYears(pp.age);
      if(y==null){out.push({ck:x.ck,rule:'Minor: age needed for New York hours',d:M.d,what:`${nm} is marked as a minor with no age in People, so their hours can't be checked`,from:'Call Sheets · cast call'});continue}
      if(y>=18)continue;const b=NYB.find(r=>y<r[0]);const one=x.status==='SWF'&&y>=0.5;const max=(b[1]+(one?2:0))*60;
      const on=x.release-x.call;const sn=schoolNext(M);
      if(on>max)out.push({ck:x.ck,rule:'Minor: New York hours on set',d:M.d,what:`${nm}, age ${e(pp.age)}: call <b>${clk(x.call)}</b> → release <b>${clk(x.release)}</b> = ${hr(on)} on set. Limit ${hr(max)}${one?' (one-day booking, +2 hr)':''}, with no more than ${b[2]===b[3]?b[2]:b[2]+' (school in session) / '+b[3]+' (not in session)'} of it working`,from:'Call Sheets · cast call'});
      if(x.call<5*60)out.push({ck:x.ck,rule:'Minor: New York hours on set',d:M.d,what:`${nm}: call <b>${clk(x.call)}</b> is before 5:00 AM`,from:'Call Sheets · cast call'});
      const late=y>=6&&sn?22*60:24*60+30;if(x.release>late)out.push({ck:x.ck,rule:'Minor: New York hours on set',d:M.d,what:`${nm}: release <b>${clk(x.release)}</b> is after ${late===22*60?'10:00 PM (the next day is a weekday, counted as a school day)':'12:30 AM'}`,from:'Call Sheets · cast call'});
      if(prev){const z=prev.cast.find(q=>q.ck===x.ck);if(z){const rest=gap*1440+x.call-z.release;if(rest<12*60)out.push({ck:x.ck,rule:'Minor: 12 hours rest between workdays',d:M.d,what:`${nm}: Day ${prev.d} release <b>${clk(z.release)}</b> → call <b>${clk(x.call)}</b> = ${hr(Math.max(0,rest))} rest`,from:'Call Sheets · cast call'})}}}
    return out}
  function checks(){const out=[];const ks=days();const E=evalE();let prev=null;
    for(const d of ks){let M;try{M=model(d,{E})}catch(x){continue}if(!M)continue;
      const len=M.release-M.crewCall;if(len>P.maxDay*60)out.push({rule:`Day is no longer than ${P.maxDay} hours`,d,what:`Crew call <b>${clk(M.crewCall)}</b> → est. release <b>${clk(M.release)}</b> = ${dur(len)}`,from:'Call Sheets · crew call'});
      if(prev){const gap=M.iso&&prev.iso?Math.round((isoD(M.iso)-isoD(prev.iso))/864e5):d-prev.d;
        const crewNow=M.crew.filter(x=>!x.off),crewPrev=prev.crew.filter(x=>!x.off);
        if(crewNow.length&&crewPrev.length){const both=crewNow.filter(x=>crewPrev.some(y=>y.id===x.id));const call=Math.min(...(both.length?both:crewNow).map(x=>x.call));const rel=Math.max(...crewPrev.filter(x=>!both.length||both.some(y=>y.id===x.id)).map(x=>x.release));
          const rest=gap*1440+call-rel;if(rest<P.turnCrew*60)out.push({rule:`Crew rest: at least ${P.turnCrew} hours before call`,d,what:`Crew call <b>${clk(call)}</b>. Day ${prev.d} wrapped <b>${clk(rel)}</b> → ${dur(rest)} rest for ${plural(both.length||crewNow.length,'crew member')}`,from:'Call Sheets · crew call'})}
        else{const rest=gap*1440+M.crewCall-prev.release;if(rest<P.turnCrew*60)out.push({rule:`Crew rest: at least ${P.turnCrew} hours before call`,d,what:`Crew call <b>${clk(M.crewCall)}</b>. Day ${prev.d} release <b>${clk(prev.release)}</b> → ${dur(rest)} rest`,from:'Call Sheets · crew call'})}
        for(const x of M.cast){const y=prev.cast.find(z=>z.ck===x.ck);if(!y)continue;const rest=gap*1440+x.call-y.release;if(rest<P.turnCast*60)out.push({rule:`Cast rest: at least ${P.turnCast} hours before call`,d,what:`${e(castName(x.ch))}${x.name?' ('+e(x.name)+')':''}: Day ${prev.d} release <b>${clk(y.release)}</b> → call <b>${clk(x.call)}</b> = ${dur(rest)} rest`,from:'Call Sheets · cast call'})}}
      {let g=1;if(prev)g=M.iso&&prev.iso?Math.round((isoD(M.iso)-isoD(prev.iso))/864e5):d-prev.d;minorIssues(M,prev,g).forEach(x=>out.push(x))}
      prev=M}
    return out}
  let rgSrc='all';
  if(typeof rulesHTML==='function'){const _rh=rulesHTML;rulesHTML=function(E){let h=_rh(E);let L=[];try{L=checks()}catch(x){console.error(x)}
    const sf=(()=>{try{return E.res.filter(r=>r.src!=='Sequencer'&&r.st==='FAIL').length}catch(x){return 0}})(),qf=(()=>{try{return rgCount(E.res.filter(r=>r.src==='Sequencer')).FAIL}catch(x){return 0}})();
    const chip=(k,l,n,on)=>`<button class="${rgSrc===k?'on':''}" onclick="${on||`GroveCall.rgSrc('${k}')`}">${l} · ${n}</button>`;
    const bar=`<div class="schtabs" style="margin-top:6px">${chip('all','All',`${L.length+rgCount(E.res.filter(r=>r.src!=='Sequencer')).FAIL} broken`)}${chip('sched','Schedule',rgCount(E.res.filter(r=>r.src!=='Sequencer')).FAIL)}${chip('seq','Sequencer',qf,"GroveShell.tool('seq','Checks')")}${chip('call','Call Sheets',L.length)}</div>`;
    const list=`<div style="margin-top:22px"><h2 style="font:600 21px 'EB Garamond',serif;margin:0 0 8px">Call sheet times</h2>${L.length?`<table class="cs-t" style="max-width:1100px"><colgroup><col style="width:24%"><col style="width:7%"><col><col style="width:17%"><col style="width:110px"></colgroup><thead><tr><th>Rule</th><th>Day</th><th>What breaks it</th><th>From</th><th></th></tr></thead><tbody>${L.map(x=>`<tr><td><b>${e(x.rule)}</b></td><td>Day ${x.d}</td><td>${x.what}</td><td>${e(x.from)}</td><td><button class="tv-b" onclick="GroveCall.open(${x.d},'${/cast/.test(x.from)?'cast':'day'}')">Open Day ${x.d}</button></td></tr>`).join('')}</tbody></table>`:`<div class="cs-empty">Every call sheet time passes the built-in rules (crew rest, cast rest, ${P.maxDay}-hour day, minors' New York hours).</div>`}</div>`;
    addCss();
    if(rgSrc==='call')return `<div class="rgw"><div class="ph1"><h1>Rules &amp; Validation</h1></div>${bar}${list}</div>`;
    h=h.replace(/(<div class="rgw"><div class="ph1">[\s\S]*?<\/div>)/,'$1'+bar);
    if(rgSrc==='all')h=h.replace(/<\/div>\s*$/,list+'</div>');
    return h}}
  api.rgSrc=k=>{rgSrc=k;render()};
  api.checks=checks;

  // ---------- page and tab hooks
  {const _r=render;render=function(){_r();if(typeof PROD==='undefined'||!PROD)return;if(!window.GroveBoard||GroveBoard.tool()!=='call')return;addCss();
    try{carry()}catch(x){console.error(x)}
    // Travel's label turns orange when someone would miss their call
    try{if(GT()){let n=0;for(const d of days()){const h=H();if(!h||!h.get('trv~'+d))continue;n+=GT().compute(GT().facts(d)).late.length}
      const b=[...document.querySelectorAll('#side .nav')].find(x=>x.textContent.trim().startsWith('Travel'));if(b&&n){b.innerHTML=`Travel · ${n} late`;b.style.color='#bd5103';b.style.fontWeight='900'}}}catch(x){}
    if(page!=='Days')return;
    const h0=H();if(h0&&h0.sensCan('contact','v')&&!h0._sensOn.contact)h0.sensLoad('contact').then(()=>render());
    main.innerHTML=pageHTML();const nb=[...document.querySelectorAll('#side .nav')].find(x=>x.textContent.trim()==='Days');if(nb&&railHTML)nb.insertAdjacentHTML('afterend',railHTML);panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML=''}}
  document.addEventListener('click',ev=>{if(!menu)return;if(ev.target.closest('.cs-menu'))return;menu=false;render()});

  // for the change card and Travel
  // the Call Sheets side of a split (Shooting Order | Call Sheets): the same Days page, on the day the other side shows
  api.paneHTML=side=>{addCss();const h0=H();if(h0&&h0.sensCan('contact','v')&&!h0._sensOn.contact)h0.sensLoad('contact').then(()=>render());return pageHTML(side)};
  api.getDay=()=>day;api.setDay=d=>{if(d!=null)day=+d};api.getTab=()=>tab;api.setTab=k=>{if(k)tab=k};
  api.model=model;api.visitsOf=visitsOf;api.runsOf=runsOf;api.runIn=runIn;api.runOut=runOut;api.setNos=setNos;api.dayT=dayT;api.snapNow=snapNow;api.skipK=skipK;api.recipients=recipients;api.groups=groups;api.sheetLines=sheetLines;
  api.sentImpact=d=>{const c=cs(d);const n=Object.keys(c.sent).length;if(!n)return {sent:0,changed:0};const M=model(d);if(!M)return {sent:n,changed:0};return {sent:n,changed:new Set(groups(M).flatMap(g=>g.ppl)).size}};
  if(window.GroveGo&&GroveGo.view)GroveGo.view('call','call',()=>({day,tab}),o=>{({day=day,tab=tab}=o)});
  window.GroveCall=api;
})();
