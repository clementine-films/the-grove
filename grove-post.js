/* The Grove · Post-Production · Post Schedule (agreed with Arsh Dec 8, 6:20–6:40 PM; mock answered Dec 11, 4:35–4:43 PM).
   Plan post from wrap to the finished masters, forward from the last shoot day and back from her typed final screening,
   and hold the hand-off to post. The Director drives post (Edit); only the Producer or the Director moves picture lock
   or approves a pickup. Pages: Timeline · Hand-off · Cuts · Finishing · Print.
   Timeline   named starter steps by format (Short / Grad film short / Feature / Custom), lengths BLANK until typed,
              counted in working days (weekends skipped unless a step runs over them; Thanksgiving, Christmas,
              New Year's Eve / Day and the Schedule calendar's holidays always skipped). Lanes fold. Bars drag (a fixed
              start; the counted date shows beside it). Picture lock is an event: marked, or unlocked after "Are you sure?"
              with what's affected; then a bar on every tab until it's locked again.
   Hand-off   named drives (their columns appear on the Camera Reports' Cards table), copies of the footage (typed, no
              default), camera + sound cards against the drives, project specs, what the editor receives (Sent ticks).
   Cuts       cuts with link, runtime (min:sec), who saw it; notes dated, editable by their author, optional time in the
              cut (min:sec), Addressed + Response by the editor; a new cut asks to bring over the open notes. Feedback
              screenings with a printable form (six starter questions, name optional or required).
   Finishing  pickups (Requested → Approved → Scheduled → Shot; no actor needed; anyone named, in People or not; grouped
              by date with a call sheet per date, or per location when a date has several), ADR, VFX shots.
   Records (area postsch):
     post         {type, wrapT, scr, target, steps:[{id,n,lane,days,after:[id],fix,wk,ms,who,note,lock}], lock:{on,iso,by,at,was},
                   drives:[{id,k,n,who,where,chk}], copies, sd:{'day:card':{dK:1}}, rx:{key:iso}, specs:{k:v}, pcs:{iso:{split,call,loc,hosp,note,ord:[id],ct:{key:min}}}}
     pcut~<id>    {n, date, rt (sec), link, seen, ord, notes:[{id,by,bn,at,tc,t,ad,rs,rb}]}
     pscr~<id>    {n, date, time (min), cut, ppl:[{id,n,pid,inv,came,ans:{qid:text}}], q:[{id,t}], name:'opt'|'req'}
     ppu~<id>     {n, st 0 Requested | 1 Approved | 2 Scheduled | 3 Shot, by, bn, date, loc, who:[{n,pid}], at}
     padr~<id>    {actor, lines, av, who, date, time}
     pvfx~<id>    {shot, n, who, st, due} */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  // the production being read: the one handed over (the Hub and the Post page read before any tool is open), else the open one
  let CH=null;const HH=()=>CH||H()||(window.GroveShell&&GroveShell.handle?GroveShell.handle():null);
  const wh=(h,fn)=>{const w=CH;CH=h||w;try{return fn()}finally{CH=w}};
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const p2=n=>String(n).padStart(2,'0');
  const D0=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const I=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
  const today=()=>I(new Date());
  const addD=(s,n)=>{const d=D0(s);d.setDate(d.getDate()+n);return I(d)};
  const diff=(x,y)=>Math.round((D0(y)-D0(x))/864e5);
  const md=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{month:'short',day:'numeric'}):''};
  const wmd=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):''};
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const plural=(n,w,p)=>`${n} ${n===1?w:(p||w+'s')}`;
  const clk=m=>m==null||m===''||isNaN(m)?'':(typeof clock==='function'?clock(m):String(m));
  const msS=s=>s==null||s===''||isNaN(s)?'':`${Math.floor(s/60)}:${p2(Math.round(s%60))}`;
  // min:sec typed ("2:14"); a plain number is minutes ("15" = 15:00)
  const msP=v=>{v=String(v??'').trim();if(!v)return null;let m=/^(\d+):([0-5]?\d)$/.exec(v);if(m)return +m[1]*60+(+m[2]);m=/^(\d+(?:\.\d+)?)$/.exec(v);if(m)return Math.round(+m[1]*60);return undefined};
  // 12-hour clock typed ("7 PM", "7:30pm", "19:30")
  const tP=v=>{v=String(v??'').trim().toLowerCase();if(!v)return null;const m=/^(\d{1,2})(?::(\d\d))?\s*(a|p|am|pm)?$/.exec(v.replace(/\./g,''));if(!m)return undefined;let h=+m[1],mi=+(m[2]||0);if(mi>59||h>23)return undefined;
    if(m[3]){if(h>12||h===0)return undefined;if(m[3][0]==='p'&&h<12)h+=12;if(m[3][0]==='a'&&h===12)h=0}return h*60+mi};
  const ON=()=>typeof PROD!=='undefined'&&!!PROD&&!!window.GroveBoard&&GroveBoard.tool()==='postsch';
  const me=()=>{const u=window.CFAccount&&CFAccount.user&&CFAccount.user();return {uid:u?u.uid:'',n:(H()&&H().myName&&H().myName())||(u&&(u.displayName||u.email))||'Me'}};

  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['postsch'])};
  // picture lock and pickup approval: the Producer (owners) or the Director
  const canLead=()=>{const h=H();if(!h)return false;if(h.isOwner())return true;const m=h.member();return canEdit()&&!!m&&/director/i.test(m.r||'')};

  // ---------- records
  const DEF=()=>({type:'',wrapT:'',scr:'',target:null,steps:[],lock:{on:false,iso:'',by:'',at:0,was:null},drives:[],dkn:0,copies:null,sd:{},rx:{},specs:{},pcs:{}});
  function rec(h){h=h||HH();const r=h&&h.get('post');return Object.assign(DEF(),r&&r.d?clone(r.d):{})}
  function put(o){const h=H();if(!h||!canEdit())return false;return h.put('post',{t:'post',ar:'postsch',w:['postsch'],d:o})}
  let soonT=0;const soon=()=>{clearTimeout(soonT);soonT=setTimeout(()=>render(),0)};
  function mut(fn,quiet){if(!canEdit()){toast('You can view Post Schedule, not change it');return}const o=rec();if(fn(o)===false)return;put(o);if(!quiet)soon()}
  function list(t){const h=HH();if(!h)return [];const out=[];for(const [id,r] of h.records)if(r&&!r.x&&r.t===t&&r.d)out.push(Object.assign({},r.d,{id}));return out}
  function getI(id){const h=H();const r=h&&h.get(id);return r&&r.d?Object.assign(clone(r.d),{id}):null}
  function putI(id,t,o){const h=H();if(!h||!canEdit())return false;const d=Object.assign({},o);delete d.id;return h.put(id,{t,ar:'postsch',w:['postsch'],d})}
  function mutI(id,t,fn){if(!canEdit()){toast('You can view Post Schedule, not change it');return}const o=getI(id);if(!o)return;if(fn(o)===false)return;putI(id,t,o);soon()}
  function delI(id){const h=H();if(h&&canEdit())h.remove(id)}

  // ---------- the production
  // the last shoot day and the holidays come from the production's own records (grove-dates.js), so picture lock reads the same
  // before and after a tool is opened
  const lastShoot=()=>GroveDates.last(HH());
  let HO={};const holsOf=h=>{const rv=window.GroveCache?GroveCache.rev:0;if(!rv||HO.h!==h||HO.rv!==rv)HO={h,rv,s:new Set(h?GroveDates.calOf(h).holidays||[]:[])};return HO.s};
  const wrapIso=R=>lastShoot()||R.wrapT||'';
  const settings=()=>((H()&&H().doc)||{}).settings||{};
  const title=()=>(typeof PROD!=='undefined'&&PROD&&PROD.title)||((H()&&H().doc)||{}).title||'Untitled';
  function people(){const h=H();if(!h)return [];const out=GrovePeople.named().map(p=>({id:p.id,n:p.name,role:p.role||p.pos||''}));return out.sort((x,y)=>x.n.localeCompare(y.n))}
  const pplList=()=>`<datalist id="psPpl">${people().map(p=>`<option value="${e(p.n)}">`).join('')}</datalist>`;
  function agreementLimit(){let ag=settings().agreement||'';try{if(!ag){const b=H().sens('bb');if(b&&b.setup&&b.setup.ag)ag=b.setup.ag}}catch(x){}
    // runtime caps from the agreements' own one-sheets (read Dec 8, 2026); Micro-Budget has none
    return ag==='STUDENT'?{n:'SAG-AFTRA Student',s:35*60}:ag==='SPA'?{n:'SAG-AFTRA Short Project',s:40*60}:ag==='MICRO'?{n:'Micro-Budget',s:null}:null}

  // ---------- working days
  function thanks(y){const d=new Date(y,10,1);const off=(4-d.getDay()+7)%7;return I(new Date(y,10,1+off+21))}
  const holSet=new Map();
  function isHol(s){const y=+s.slice(0,4);if(!holSet.has(y)){const S=new Set([`${y}-12-24`,`${y}-12-25`,`${y}-12-31`,`${y}-01-01`,thanks(y)]);holSet.set(y,S)}
    if(holSet.get(y).has(s))return true;try{return holsOf(HH()).has(s)}catch(x){return false}}
  const work=(s,wk)=>!isHol(s)&&(wk||![0,6].includes(D0(s).getDay()));
  const nextW=(s,wk)=>{let g=0;while(!work(s,wk)&&g++<400)s=addD(s,1);return s};
  const prevW=(s,wk)=>{let g=0;while(!work(s,wk)&&g++<400)s=addD(s,-1);return s};
  const addW=(s,n,wk)=>{s=nextW(s,wk);let g=0;while(n>0&&g++<2000){s=addD(s,1);if(work(s,wk))n--}return s};
  const subW=(s,n,wk)=>{s=prevW(s,wk);let g=0;while(n>0&&g++<2000){s=addD(s,-1);if(work(s,wk))n--}return s};
  const countW=(x,y)=>{if(!x||!y)return 0;let n=0,s=x,sg=1;if(y<x){[x,y]=[y,x];sg=-1;s=x}let g=0;while(s<y&&g++<3000){s=addD(s,1);if(work(s,false))n++}return n*sg};

  // ---------- starter steps (names only; no lengths). Order and lanes follow the usual practice: cut toward lock,
  // then picture and sound finishing side by side, then the final mix, master, captions and checks.
  const LANES=['Picture','VFX','Color','Sound','Music','Finish'];
  const LC={Picture:'#111',VFX:'#5b2a4f',Color:'#1f5f66',Sound:'#1f3863',Music:'#2e5d39',Finish:'#bd5103'};
  function starter(type){const L=[];const add=(lane,n,after,o)=>{const s=Object.assign({id:'s'+nid()+L.length,n,lane,days:null,after:[],fix:'',wk:false,who:'',note:''},o||{});s._a=after||[];L.push(s);return s};
    const feat=type==='Feature';
    add('Picture','Ingest & sync');add('Picture','Assembly',['Ingest & sync']);
    if(feat){add('Picture',"Editor's cut",['Assembly']);add('Picture',"Director's cut",["Editor's cut"]);add('Sound','Temp mix',["Director's cut"]);add('Picture',"Producer's cut",["Director's cut"]);add('Picture','Test screening',["Producer's cut",'Temp mix']);add('Picture','Fine cut',['Test screening'])}
    else{add('Picture','Rough cut',['Assembly']);add('Picture',"Director's cut",['Rough cut']);add('Picture','Feedback screening',["Director's cut"]);add('Picture','Fine cut',['Feedback screening'])}
    add('Picture','Picture lock',['Fine cut'],{lock:true,days:0});add('Picture','Turnover',['Picture lock']);
    add('VFX','VFX & graphics',['Turnover']);
    add('Color','Online / conform',['Turnover']);add('Color','Color grade',['Online / conform']);
    add('Sound','Spotting session',['Turnover']);add('Sound','Dialogue edit',['Spotting session']);add('Sound','ADR',['Spotting session']);add('Sound','Foley & sound design',['Dialogue edit']);
    add('Music','Music spotting',['Turnover']);add('Music','Score',['Music spotting']);
    add('Finish','Final mix',['Foley & sound design','ADR','Score']);if(feat)add('Finish','M&E',['Final mix']);
    add('Finish','Titles & credits',['Turnover']);add('Finish','Final master',['Final mix','Color grade','VFX & graphics','Titles & credits']);
    add('Finish','Captions',['Final master']);add('Finish','QC',['Captions']);add('Finish','Masters',feat?['QC','M&E']:['QC']);
    const by=n=>L.find(s=>s.n===n);for(const s of L){s.after=s._a.map(n=>(by(n)||{}).id).filter(Boolean);delete s._a}return L}

  // ---------- the plan: earliest start forward from wrap, latest start back from the final screening
  function plan(R,h){return wh(h,()=>plan_(R))}
  function plan_(R){R=R||rec();const W=wrapIso(R);const S=R.steps;const by=new Map(S.map(s=>[s.id,s]));const out=new Map();const busy=new Set();
    const lk=S.find(s=>s.lock);
    function calc(s){if(out.has(s.id))return out.get(s.id);if(busy.has(s.id))return null;busy.add(s.id);
      let from=W?addD(W,1):today();for(const id of s.after||[]){const p=by.get(id);if(!p)continue;const c=calc(p);if(c&&c.next>from)from=c.next}
      const counted=nextW(from,s.wk);let es=counted;if(s.lock&&R.lock.on&&R.lock.iso)es=R.lock.iso;else if(s.fix)es=s.fix;
      const d=s.lock?0:(s.days==null||s.days===''?null:+s.days);const ef=d?addW(es,d-1,s.wk):es;const next=d?addD(ef,1):es;
      const o={es,ef,next,counted,d,blank:d==null&&!s.lock};out.set(s.id,o);busy.delete(s.id);return o}
    S.forEach(calc);
    let fin=null;for(const s of S){const o=out.get(s.id);if(o&&(!fin||o.next>fin))fin=o.next}
    // latest finish from the screening (the day before it), back through what follows each step
    const succ=new Map(S.map(s=>[s.id,[]]));S.forEach(s=>(s.after||[]).forEach(id=>{if(succ.has(id))succ.get(id).push(s.id)}));
    const late=new Map();const lb=new Set();
    function lf(s){if(late.has(s.id))return late.get(s.id);if(!R.scr||lb.has(s.id))return null;lb.add(s.id);let f=prevW(addD(R.scr,-1),s.wk);
      for(const id of succ.get(s.id)){const q=by.get(id);const L=lf(q);if(L&&L.ls){const x=prevW(addD(L.ls,-1),s.wk);if(x<f)f=x}}
      const o=out.get(s.id);const ls=o&&o.d?subW(f,o.d-1,s.wk):f;const r={lf:f,ls};late.set(s.id,r);lb.delete(s.id);return r}
    S.forEach(lf);
    const spare=R.scr&&fin?countW(fin,R.scr):null;
    return {W,out,late,fin,spare,locked:R.lock.on,lock:lk?out.get(lk.id):null,lk}}

  // what needs something from someone here (the badge): steps running late, open notes on the newest cut, pickups waiting for approval,
  // cards short of their copies
  const lateStep=(s,P)=>{const o=P.out.get(s.id),l=P.late.get(s.id);if(!o||(s.lock&&P.locked))return false;return !!(l&&l.ls&&o.es>l.ls)};
  // one rule for every tool (GrovePost.need): the number typed in Copies of the footage, 2 when nothing is
  const needOf=R=>+R.copies>0?+R.copies:2;
  // the drive columns: the ones named, or two with no name yet. A deleted drive's key is never given out again (dkn: the highest one deleted)
  const colsOf=R=>R.drives.length?R.drives:[1,2].map(i=>({k:'d'+((+R.dkn||0)+i),n:'Drive '+i}));
  const shortCards=R=>{const need=needOf(R);const ks=colsOf(R).map(x=>x.k);return cards(R).filter(c=>ks.filter(k=>c.ticks[k]).length<need)};
  const openCount=GroveCache.once(()=>{const R=rec(),P=plan(R);const C=cutsL(),c=C[C.length-1];return {late:R.steps.filter(s=>lateStep(s,P)).length,notes:c?notesOf(c).filter(n=>!n.ad).length:0,pu:puL().filter(p=>!(+p.st||0)).length,cards:shortCards(R).length}});
  // ---------- milestones: what the Post Milestones print shows. A step's own check box wins; until it's touched, the usual ones are on
  const MSN=/^(rough cut|editor.s cut|director.s cut|producer.s cut|feedback screening|test screening|fine cut|color grade|score|final mix|final master)$/i;
  const isMs=s=>s.lock?true:s.ms==null?MSN.test(String(s.n||'').trim()):!!s.ms;
  function miles(R){const P=plan(R),cp=GroveHouse.cap;const L=[];if(P.W)L.push({n:'Wrap',d:P.W,big:1,o:0});
    for(const s of R.steps){if(!isMs(s))continue;const o=P.out.get(s.id);if(!o||!o.es)continue;L.push(s.lock?{n:cp(s.n),d:o.es,big:1,o:2,stage:s.lane}:{n:cp(s.n),d:o.d?o.ef:o.es,w:s.who||'',stage:s.lane||'Picture',open:!o.d,o:1})}
    if(R.scr)L.push({n:'Final Screening',d:R.scr,big:1,o:3});
    return L.sort((x,y)=>x.d.localeCompare(y.d)||x.o-y.o)}

  // ---------- page plumbing
  let tlZoom='m',selStep=null,cutSel=null,scrSel=null,noteView='person',noteOpen=false,editNote=null,ask=null,unlockAsk=false,showAff=false,csOpen=null;
  const fold=()=>{try{return JSON.parse(localStorage.getItem('g.post.fold.'+(H()?H().id:''))||'{}')}catch(x){return {}}};
  const setFold=o=>{try{localStorage.setItem('g.post.fold.'+(H()?H().id:''),JSON.stringify(o))}catch(x){}};
  const btn=(l,on,o)=>`<button type="button" class="ps-btn${o&&o.or?' o':''}${o&&o.cls?' '+o.cls:''}" ${o&&o.dis?'disabled':''} ${o&&o.al?`aria-label="${e(o.al)}"`:''} onclick="${on}">${l}</button>`;
  const fld=(v,on,o)=>`<input class="ps-in${o&&o.cls?' '+o.cls:''}" ${o&&o.type?`type="${o.type}"`:''} ${o&&o.list?`list="${o.list}"`:''} value="${e(v??'')}" ${o&&o.ph?`placeholder="${e(o.ph)}"`:''} aria-label="${e((o&&o.al)||'')}" ${canEdit()&&!(o&&o.dis)?'':'disabled'} onchange="${on}">`;

  // the bar shown on every tab after picture was unlocked
  function unlockedBar(R){if(R.lock.on||!R.lock.was)return '';const w=R.lock.was;
    return `<div class="ps-warn"><b>Picture lock unlocked</b><span>Was locked ${e(wmd(w.iso))}${w.by?' by '+e(w.by):''}. Unlocked ${e(md(w.un||''))}${w.ub?' by '+e(w.ub):''}.</span><span class="r">${canLead()?btn('Lock again',"GrovePost.lock(true)",{or:1}):''}${btn("What's affected","GrovePost.aff()")}</span></div>${showAff?affHTML(R):''}`}
  function affected(R){const P=plan(R);const L=[];const lk=P.lk;if(!lk)return L;const after=new Set();const walk=id=>R.steps.forEach(s=>{if((s.after||[]).includes(id)&&!after.has(s.id)){after.add(s.id);walk(s.id)}});walk(lk.id);
    for(const s of R.steps)if(after.has(s.id)){const o=P.out.get(s.id);L.push({n:s.n,lane:s.lane,started:o&&o.es<=today()})}return L}
  function affHTML(R){const L=affected(R);const st=L.filter(x=>x.started);
    return `<div class="ps-aff"><b>What's affected</b>${st.length?`<div>Already started: ${st.map(x=>e(x.n)).join(' · ')}</div>`:''}<div>Built on the locked cut: ${L.filter(x=>!x.started).map(x=>e(x.n)).join(' · ')||'nothing planned yet'}</div><div>Music cue timings and the credits length</div></div>`}

  const festDates=()=>{try{return window.GroveFest&&GroveFest.postDates?GroveFest.postDates():[]}catch(x){return []}};
  // ---------- Timeline
  function timelineHTML(){const R=rec(),ed=canEdit();
    if(!R.steps.length)return `<div class="ps-top"><h1>Post Schedule</h1></div><div class="ps-start"><h2>Start The Post Plan</h2><div class="ps-tp">${['Short','Grad film short','Feature','Custom'].map(t=>btn(t,`GrovePost.start(${a(t)})`,{dis:!ed,or:t===(settings().school==='NYU'?'Grad film short':'Short')})).join('')}</div>
      <div class="ps-row"><label class="ps-f"><span>Final screening</span>${fld(R.scr,"GrovePost.set('scr',this.value)",{type:'date',al:'Final screening'})}</label>${lastShoot()?'':`<label class="ps-f"><span>Wrap</span>${fld(R.wrapT,"GrovePost.set('wrapT',this.value)",{type:'date',al:'Wrap'})}</label>`}</div></div>`;
    const P=plan(R);const F=fold();const ppd=tlZoom==='w'?22:6;const FD=festDates();
    let x0=P.W?addD(P.W,-3):today();let x1=[R.scr,P.fin,...FD.map(x=>x.d)].filter(Boolean).sort().pop()||addD(x0,90);x1=addD(x1,24);const N=Math.max(30,diff(x0,x1));const Wd=N*ppd;const X=s=>diff(x0,s)*ppd;
    // month heads
    let mh='';{let d=D0(x0);d=new Date(d.getFullYear(),d.getMonth(),1);while(I(d)<=x1){const s=I(d)<x0?x0:I(d);const nx=new Date(d.getFullYear(),d.getMonth()+1,1);const en=I(nx)>x1?x1:I(nx);
      mh+=`<span style="left:${X(s)}px;width:${Math.max(0,X(en)-X(s))}px">${d.toLocaleDateString('en-US',d.getMonth()===0||I(d)<=x0?{month:'short',year:'numeric'}:{month:'short'})}</span>`;d=nx}}
    if(tlZoom==='w'){let s=x0;while(D0(s).getDay()!==1)s=addD(s,1);let wk='';while(s<x1){wk+=`<i style="left:${X(s)}px"></i>`;s=addD(s,7)}mh+=wk}
    const lane=L=>{const S=R.steps.filter(s=>(s.lane||'Picture')===L);if(!S.length)return '';const shut=!!F[L];
      return `<div class="ps-gl"><button type="button" class="ps-lt" aria-expanded="${!shut}" onclick="GrovePost.fold(${a(L)})"><span class="car">${shut?'▸':'▾'}</span>${e(L)}<small>${S.length}</small></button></div>${shut?'':S.map(s=>row(s)).join('')}`};
    const row=s=>{const o=P.out.get(s.id)||{};const c=LC[s.lane]||'#111';const on=selStep===s.id;const lt=P.late.get(s.id);const tight=lateStep(s,P);
      let bar;if(s.lock)bar=`<span class="ps-lock${R.lock.on?' on':''}" data-step="${s.id}" style="left:${X(o.es)}px"></span><span class="ps-lkl" style="left:${X(o.es)+12}px">${R.lock.on?'Locked':'Picture lock'} · ${e(md(o.es))}</span>`;
      else if(o.blank)bar=`<span class="ps-hol" data-step="${s.id}" style="left:${X(o.es)}px;border-color:${c}"></span><span class="ps-hl" style="left:${X(o.es)+16}px">${e(md(o.es))}</span>`;
      else bar=`<span class="ps-bar${tight?' late':''}" data-step="${s.id}" style="left:${X(o.es)}px;width:${Math.max(6,(diff(o.es,o.ef)+1)*ppd)}px;background:${c}"></span>${s.fix&&s.fix!==o.counted?`<span class="ps-hl" style="left:${X(o.ef)+(1*ppd)+6}px">Counted ${e(md(o.counted))}</span>`:''}`;
      return `<div class="ps-gr${on?' on':''}" onclick="GrovePost.step(${a(s.id)})"><span class="gn"><b>${e(s.n)}</b></span><span class="gw">${e(s.who||'')}</span><span class="gd">${s.lock?'':o.d==null?'—':o.d}</span><span class="gs">${e(md(o.es))}</span><span class="gt" style="width:${Wd}px">${bar}</span></div>`};
    // Festival Plan's dates against this plan: a deadline before picture lock, or a ready-by date before the last step ends, is in red
    const fbad=x=>x.ready?!!(P.fin&&x.d<P.fin):!!(P.lock&&P.lock.es&&x.d<P.lock.es);
    const fests=()=>{if(!FD.length)return '';const shut=!!F._fest;return `<div class="ps-gl"><button type="button" class="ps-lt" aria-expanded="${!shut}" onclick="GrovePost.fold('_fest')"><span class="car">${shut?'▸':'▾'}</span>Festivals<small>${FD.length}</small></button></div>${shut?'':FD.map(x=>{const b=fbad(x);return `<div class="ps-gr ps-fd" onclick="GroveShell.tool('fest','Plan')"><span class="gn"><b>${e(x.n)}</b></span><span class="gw">${x.ready?'':'Deadline'}</span><span class="gd"></span><span class="gs${b?' bad':''}">${e(md(x.d))}</span><span class="gt" style="width:${Wd}px"><span class="ps-hol" style="left:${X(x.d)}px;border-color:${b?'#b00012':'#1f3863'}"></span><span class="ps-hl" style="left:${X(x.d)+16}px">${e(md(x.d))}${x.ref?' · last year’s date':''}</span></span></div>`}).join('')}`};
    const marks=`${P.W?`<span class="ps-vl" style="left:${X(P.W)}px"><i>Wrap · ${e(md(P.W))}</i></span>`:''}${R.scr?`<span class="ps-vl scr" style="left:${X(R.scr)}px"><i>Final screening · ${e(md(R.scr))}</i></span>`:''}${R.scr&&P.fin&&P.fin<R.scr?`<span class="ps-slk" style="left:${X(P.fin)}px;width:${X(R.scr)-X(P.fin)}px"></span>`:''}`;
    const spare=P.spare==null?'':P.spare>=0?`<span class="ps-sp ok">${plural(P.spare,'working day')} to spare</span>`:`<span class="ps-sp bad">${plural(-P.spare,'working day')} short</span>`;
    const top=`<div class="ps-top"><h1>Post Schedule</h1><span class="sp"><span class="ps-fx"><b>Wrap</b>${P.W?e(wmd(P.W)):fld(R.wrapT,"GrovePost.set('wrapT',this.value)",{type:'date',al:'Wrap'})}</span><span class="ps-fx"><b>Final screening</b>${fld(R.scr,"GrovePost.set('scr',this.value)",{type:'date',al:'Final screening'})}</span>${spare}<span class="ps-seg">${[['w','Week'],['m','Month']].map(([k,l])=>`<button type="button" class="${tlZoom===k?'on':''}" onclick="GrovePost.zoom('${k}')">${l}</button>`).join('')}</span></span></div>`;
    return top+unlockedBar(R)+lockCard(R,P)+`<div class="ps-tlw${selStep?' pn':''}"><div class="ps-gt"><div class="ps-gsc"><div class="ps-gh"><span class="gn">Step</span><span class="gw">Who</span><span class="gd">Days</span><span class="gs">Starts</span><span class="gt" style="width:${Wd}px">${mh}</span></div>
      <div class="ps-gb"><div class="ps-gov" style="width:${Wd}px">${marks}</div>${LANES.concat([...new Set(R.steps.map(s=>s.lane))].filter(l=>!LANES.includes(l))).map(lane).join('')}${fests()}</div></div>${ed?`<button type="button" class="ps-add" onclick="GrovePost.addStep()">+ Step</button>`:''}</div>${selStep?stepPanel(R,P):''}</div>`}
  function lockCard(R,P){if(!P.lk)return '';const o=P.lock||{};const inCut=window.GroveClear&&GroveClear.inCut?GroveClear.inCut().filter(x=>!x.cleared||x.temp):[];
    const cl=inCut.length?`<div class="ps-lkw"><b>${plural(inCut.length,'item')} in the cut not cleared or still temp</b>${btn('Open',"GroveShell.tool('clear','Clearances')")}</div>`:'';
    if(unlockAsk)return `<div class="ps-lkc ask"><b>Unlock picture?</b>${affHTML(R)}<span class="r">${btn('Unlock',"GrovePost.lock(false,true)",{or:1})}${btn('Keep locked',"GrovePost.unAsk()")}</span></div>`;
    return `<div class="ps-lkc${R.lock.on?' on':''}"><b>Picture lock</b><span class="d">${e(wmd(o.es||''))}</span><span>${R.lock.on?`Locked${R.lock.by?' by '+e(R.lock.by):''}`:'Counted from the fine cut'}</span><span class="r">${canLead()?(R.lock.on?btn('Unlock',"GrovePost.lock(false)"):btn('Mark locked',"GrovePost.lock(true)")):''}</span>${cl}</div>`}
  // a booking follows the step's dates until its own are typed
  const bkWhen=(b,o)=>({d:b.d||(o&&o.es)||'',d2:b.d2||(b.d?'':(o&&o.d?o.ef:''))||''});
  function bkHTML(s,o,ed){const L=s.bk||[];if(!L.length&&!ed)return '';const id=a(s.id);
    return `<div class="ps-f ps-bk"><span>Bookings</span>${L.map(b=>{const w=bkWhen(b,o),i=a(b.id),dt=(k,l,v)=>`<input class="ps-in" type="date" aria-label="${l}" value="${e(v)}" ${ed?'':'disabled'} onchange="GrovePost.bkSet(${id},${i},'${k}',this.value)">`;
      return `<div class="ps-bkr"><input class="ps-in b" data-bk="${e(b.id)}" aria-label="Booking" value="${e(b.n||'')}" ${ed?'':'disabled'} onchange="GrovePost.bkSet(${id},${i},'n',this.value)">${ed?`<button type="button" class="ps-x" aria-label="Delete booking" onclick="GrovePost.bkDel(${id},${i},this)">✕</button>`:'<i></i>'}<div class="ps-g2">${dt('d','Booked from',w.d)}${dt('d2','Booked to',w.d2||w.d)}</div>${window.GroveGo&&w.d?GroveGo.fact('Calendar',GroveDates.cal(w.d),'ps-bkc'):''}</div>`}).join('')}${ed?`<button type="button" class="ps-add" onclick="GrovePost.bkAdd(${id})">+ Booking</button>`:''}</div>`}
  function stepPanel(R,P){const s=R.steps.find(x=>x.id===selStep);if(!s)return '';const o=P.out.get(s.id)||{};const lt=P.late.get(s.id);const ed=canEdit()&&(!s.lock||canLead());const dis=ed?'':'disabled';
    const others=R.steps.filter(x=>x.id!==s.id&&!(s.after||[]).includes(x.id));
    return `<aside class="ps-pn"><div class="ps-pnh"><b>${e(s.n)}</b><button type="button" class="ps-x" aria-label="Close" onclick="GrovePost.step(null)">✕</button></div>
      <label class="ps-f"><span>Name</span><input class="ps-in" value="${e(s.n)}" ${canEdit()?'':'disabled'} onchange="GrovePost.sset(${a(s.id)},'n',this.value)"></label>
      ${s.lock?'':`<div class="ps-g2"><label class="ps-f"><span>Lane</span><select class="ps-in" ${dis} onchange="GrovePost.sset(${a(s.id)},'lane',this.value)">${LANES.map(l=>`<option ${l===s.lane?'selected':''}>${l}</option>`).join('')}</select></label><label class="ps-f"><span>Working days</span><input class="ps-in" inputmode="numeric" value="${s.days??''}" ${dis} onchange="GrovePost.sset(${a(s.id)},'days',this.value)"></label></div>
      <label class="ps-ck"><input type="checkbox" ${s.wk?'checked':''} ${dis} onchange="GrovePost.sset(${a(s.id)},'wk',this.checked)">Runs over weekends</label>
      <label class="ps-ck"><input type="checkbox" ${isMs(s)?'checked':''} ${dis} onchange="GrovePost.sset(${a(s.id)},'ms',this.checked)">Milestone</label>`}
      <div class="ps-f"><span>After</span><div class="ps-tags">${(s.after||[]).map(id=>{const p=R.steps.find(x=>x.id===id);return p?`<span class="ps-tag">${e(p.n)}${ed?`<button type="button" aria-label="Remove" onclick="GrovePost.after(${a(s.id)},${a(id)},false)">✕</button>`:''}</span>`:''}).join('')}${ed&&others.length?`<select class="ps-in sm" aria-label="Add a step it follows" onchange="if(this.value)GrovePost.after(${a(s.id)},this.value,true)"><option value="">+ step</option>${others.map(x=>`<option value="${e(x.id)}">${e(x.n)}</option>`).join('')}</select>`:''}</div></div>
      <div class="ps-g2"><label class="ps-f"><span>Starts</span><input class="ps-in" type="date" value="${e(o.es||'')}" ${dis} onchange="GrovePost.sset(${a(s.id)},'fix',this.value)"></label><label class="ps-f"><span>Ends</span><input class="ps-in" value="${e(o.d?wmd(o.ef):'')}" disabled></label></div>
      ${s.fix&&!s.lock?`<div class="ps-note">Counted: ${e(wmd(o.counted))} ${ed?btn('Back to counted',`GrovePost.sset(${a(s.id)},'fix','')`):''}</div>`:''}
      ${lt&&lt.ls?`<div class="ps-note${lateStep(s,P)?' bad':''}">Latest start for the screening: ${e(wmd(lt.ls))}</div>`:''}
      ${s.lock?'':bkHTML(s,o,ed)}
      ${s.lock?'':`<label class="ps-f"><span>Who</span><input class="ps-in" list="psPpl" value="${e(s.who||'')}" ${dis} onchange="GrovePost.sset(${a(s.id)},'who',this.value)"></label>`}
      <label class="ps-f"><span>Notes</span><textarea class="ps-in" rows="3" ${dis} onchange="GrovePost.sset(${a(s.id)},'note',this.value)">${e(s.note||'')}</textarea></label>
      ${ed&&!s.lock?`<div class="ps-pnf">${btn('Delete step',`GrovePost.sdel(${a(s.id)},this)`)}</div>`:''}${pplList()}</aside>`}

  // ---------- Hand-off
  const RX=[['cam','Camera reports',"On-Set Paperwork · every day","GroveShell.tool('onset','Camera Reports')"],['snd','Sound reports','On-Set Paperwork · every day',"GroveShell.tool('onset','Sound Report')"],
    ['cont','Continuity reports','On-Set Paperwork · every day',"GroveShell.tool('onset','Continuity')"],['log','Daily log','DPRs · every day',"GroveShell.tool('dpr','Daily Reports')"],
    ['shot','Shot log · story order','Shot List Sequencer',"GroveShell.tool('seq','Shot List')"],['lined','Lined Script','Shot List Sequencer',"GroveShell.tool('seq','Shot List')"]];
  const SPECS=[['fmt','Camera / recording format'],['fps','Frame rate'],['res','Resolution'],['ar','Aspect ratio'],['col','Color space / LUT'],['snd','Sound sample rate / bit depth']];
  function specAuto(k){try{if(k==='ar'){const v=settings().ar;return v?`${v} : 1`:''}if(k==='snd')return window.GroveOnset&&GroveOnset.sndRate?GroveOnset.sndRate():'';if(k==='fmt')return window.GroveOnset&&GroveOnset.camFmt?GroveOnset.camFmt():''}catch(x){}return ''}
  function cards(R){const L=window.GroveOnset&&GroveOnset.cardsAll?GroveOnset.cardsAll():[];return L.map(c=>Object.assign({},c,{ticks:c.x||{}}))}
  function handoffHTML(){const R=rec(),ed=canEdit();const D=R.drives;const C=cards(R);const need=needOf(R);const tkEd=!!(window.GroveOnset&&GroveOnset.tkCan&&GroveOnset.tkCan());const F=fold();
    const top=`<div class="ps-top"><h1>Post Schedule</h1><span class="sp">${btn('Print Editor Hand-Off',"GrovePost.print('turn')")}${btn('Print Drive Log',"GrovePost.print('drives')")}</span></div>`;
    const drv=`<section class="ps-card"><h2>Drives</h2>${D.length?`<table class="ps-t"><thead><tr><th>Drive</th><th>Who Has It</th><th>Where</th><th style="width:130px">Last Checked</th><th style="width:40px"></th></tr></thead><tbody>${D.map(x=>`<tr><td>${fld(x.n,`GrovePost.dset(${a(x.id)},'n',this.value)`,{al:'Drive',cls:'b'})}</td><td>${fld(x.who,`GrovePost.dset(${a(x.id)},'who',this.value)`,{al:'Who has it',list:'psPpl'})}</td><td>${fld(x.where,`GrovePost.dset(${a(x.id)},'where',this.value)`,{al:'Where'})}</td><td>${x.chk?e(wmd(x.chk)):'—'}</td><td>${ed?`<button type="button" class="ps-x" aria-label="Delete drive" onclick="GrovePost.ddel(${a(x.id)},this)">✕</button>`:''}</td></tr>`).join('')}</tbody></table>`:''}
      ${ed?`<div class="ps-bar2"><button type="button" class="ps-add" onclick="GrovePost.dadd()">+ Drive</button>${D.length?btn('Check drives',"GrovePost.dcheck()"):''}</div>`:''}
      <div class="ps-cpy"><label><b>Copies of the footage</b><input class="ps-in n" inputmode="numeric" value="${R.copies||''}" placeholder="2" ${ed?'':'disabled'} aria-label="Copies of the footage" onchange="GrovePost.set('copies',this.value)"></label></div>${pplList()}</section>`;
    const cols=colsOf(R);
    const crd=`<section class="ps-card"><h2>Cards</h2>${C.length?`<div class="ps-ox"><table class="ps-t"><thead><tr><th>Card</th><th>Day</th>${cols.map(x=>`<th class="c">${e(x.n||'Drive')}</th>`).join('')}<th></th></tr></thead><tbody>${C.map(c=>{const n=cols.filter(x=>c.ticks[x.k]).length;
        return `<tr><td><b>${e(c.n)}</b></td><td>Day ${c.d}${c.kind==='snd'?' · sound':''}</td>${cols.map(x=>{const on=!!c.ticks[x.k];const dn=x.n||'Drive';const lab=c.kind==='cam'?`Card ${c.n} on ${dn}`:`Sound card on ${dn}`;
          // Dec 21, hers: ticked here too, by anyone who can edit Post Schedule; the tick is the On-Set record's, so the reports show the same one
          if(tkEd)return `<td class="c"><input type="checkbox" class="ps-cb" data-k="${e(`tk:${c.d}:${c.cam||'snd'}:${c.n}:${x.k}`)}" aria-label="${e(lab)}" ${on?'checked':''} onchange="GrovePost.ctick('${c.kind}',${c.d},${a(c.cam||'')},${a(c.n)},'${x.k}')"></td>`;
          const dest={t:'onset',p:c.kind==='cam'?'Camera Reports':'Sound Report',f:`button.os-tk[aria-label="${lab.replace(/"/g,'')}"]`,o:{os:{day:c.d,camSel:c.cam||undefined}},title:c.kind==='cam'?'Camera Report':'Sound Report'};
          return `<td class="c">${window.GroveGo?GroveGo.fact(on?'✓':'—',dest,'ps-tkf'):(on?'✓':'')}</td>`}).join('')}<td>${n<need?`<span class="ps-low">${n} of ${need}</span>`:''}</td></tr>`}).join('')}</tbody></table></div>`:`<div class="ps-empty">No cards yet.</div>`}</section>`;
    const spc=`<details class="ps-fold"${F._specs?'':' open'} ontoggle="GrovePost.foldD('_specs',!this.open)"><summary><span class="car">▸</span>Project specs</summary><div class="ps-specs">${SPECS.map(([k,l])=>{const v=R.specs[k]??'';const au=specAuto(k);return `<label class="ps-f"><span>${l}</span><input class="ps-in" value="${e(v||au)}" ${ed?'':'disabled'} onchange="GrovePost.spec('${k}',this.value)"></label>`}).join('')}</div></details>`;
    const rx=`<section class="ps-card"><h2>Editor Receives</h2><table class="ps-t"><thead><tr><th style="width:56px">Sent</th><th>What</th><th style="width:70px"></th></tr></thead><tbody>${RX.map(([k,n,w,go])=>`<tr><td class="c"><input type="checkbox" class="ps-cb" aria-label="${e(n)} sent" ${R.rx[k]?'checked':''} ${ed?'':'disabled'} onchange="GrovePost.rx('${k}',this.checked)"></td><td><b>${e(n)}</b><small>${e(w)}${R.rx[k]?' · sent '+e(md(R.rx[k])):''}</small></td><td>${btn('Open',go)}</td></tr>`).join('')}</tbody></table></section>`;
    return top+unlockedBar(R)+`<div class="ps-hw">${drv}${crd}</div>${spc}${rx}`}

  // ---------- Cuts
  const cutsL=()=>list('pcut').sort((x,y)=>(x.date||'').localeCompare(y.date||'')||(x.ord||0)-(y.ord||0));
  const scrsL=()=>list('pscr').sort((x,y)=>(x.date||'').localeCompare(y.date||''));
  // a screening with no questions of its own uses the six starters (ids q0–q5) until one is changed
  const qs=o=>{if(!o.q||!o.q.length)o.q=FQ.map((t,i)=>({id:'q'+i,t}));return o.q};
  const FQ=['What stayed with you most?','Where did you lose interest, if anywhere?','Was anything confusing? Where?','Whose story is this, in a sentence?','How did the ending land for you?','Anything else?'];
  // a cut's notes: the ones on the cut, and those of people who can comment but not edit. Theirs are comments (only an editor may
  // write the cut's record): on 'cut:<cut>:<time in seconds>', addressed = resolved, the response = a reply
  let CN=[],cnH=null,cnU=null;
  function cnOn(){const h=HH();if(!h||h===cnH||!h.comments||!h.canSee('postsch'))return;if(cnU)try{cnU()}catch(x){}cnH=h;CN=[];
    cnU=h.comments.listen('postsch',L=>{if(cnH!==h)return;const had=CN.length;CN=L.filter(c=>!c.doc&&/^cut:/.test(c.on||''));if(!CN.length&&!had)return;if(window.GroveCache)GroveCache.rev++;
      if(ON())soon();else try{if(window.GroveShell&&GroveShell.fresh)GroveShell.fresh()}catch(x){}});if(h._ls)h._ls.push(cnU)}
  const cnName=c=>{const m=cnH&&cnH.doc&&cnH.doc.members&&cnH.doc.members[c.by];return (m&&(m.n||m.e))||c.who||''};
  function notesOf(c){cnOn();const id=c.id;return (c.notes||[]).concat(CN.filter(x=>!x.parent&&!x.del&&x.on.startsWith('cut:'+id+':')).map(x=>{const tc=x.on.slice(id.length+5);const R=CN.filter(y=>y.parent===x.id&&!y.del).sort((p,q)=>(p.at||0)-(q.at||0));const r=R[R.length-1];
    return {id:'cm:'+x.id,cm:x.id,by:x.by,bn:cnName(x),at:x.at||Date.now(),tc:tc===''?null:+tc,t:x.text,ad:!!x.res,rs:r?r.text:'',rb:r?cnName(r):'',rr:R}}).sort((p,q)=>p.at-q.at))}
  function cutsHTML(){const R=rec(),ed=canEdit();const C=cutsL(),S=scrsL();if(cutSel&&!C.some(c=>c.id===cutSel))cutSel=null;if(scrSel&&!S.some(c=>c.id===scrSel))scrSel=null;if(!cutSel&&!scrSel&&C.length)cutSel=C[C.length-1].id;
    const lim=agreementLimit();
    const left=`<div class="ps-cl">${C.map(c=>{const o=notesOf(c).filter(n=>!n.ad).length;return `<button type="button" class="ps-cu${cutSel===c.id?' on':''}" onclick="GrovePost.cut(${a(c.id)})"><b>${e(c.n||'Untitled cut')}</b><span>${e([c.date?wmd(c.date):'',c.rt!=null?msS(c.rt)+' (min:sec)':''].filter(Boolean).join(' · '))}</span>${o?`<small>${plural(o,'open note')}</small>`:''}</button>`}).join('')}
      ${ed?`<button type="button" class="ps-add" onclick="GrovePost.cutAdd()">+ Cut</button>`:''}${ask?askHTML():''}
      <div class="ps-cg">Feedback screenings</div>${S.map(s=>`<button type="button" class="ps-cu${scrSel===s.id?' on':''}" onclick="GrovePost.scr(${a(s.id)})"><b>${e(s.n||'Screening')}</b><span>${e([s.date?wmd(s.date):'',s.time!=null?clk(s.time):''].filter(Boolean).join(' · '))}</span><small>${(s.ppl||[]).filter(p=>p.inv).length} invited · ${(s.ppl||[]).filter(p=>p.came).length} came</small></button>`).join('')}
      ${ed?`<button type="button" class="ps-add" onclick="GrovePost.scrAdd()">+ Screening</button>`:''}
      <div class="ps-rt"><b>Runtime</b><label>Target (min:sec)<input class="ps-in n" value="${R.target!=null?msS(R.target):''}" ${ed?'':'disabled'} aria-label="Target runtime" onchange="GrovePost.set('target',this.value)"></label>${lim?`<span>${e(lim.n)}: ${lim.s?msS(lim.s)+' (min:sec) or less':'no runtime limit'}</span>`:''}</div></div>`;
    const right=scrSel?scrHTML(scrSel):cutSel?cutHTML(cutSel,R,lim):`<div class="ps-empty">Add the first cut.</div>`;
    return `<div class="ps-top"><h1>Post Schedule</h1></div>${unlockedBar(R)}<div class="ps-cw">${left}<div class="ps-cd">${right}</div></div>`}
  function askHTML(){const p=getI(ask.prev);const n=p?notesOf(p).filter(x=>!x.ad).length:0;
    return `<div class="ps-ask"><b>Bring over the ${plural(n,'open note')} from ${e(p?p.n:'the last cut')}?</b><span>Their responses come with them.</span><div>${btn('Bring them over',"GrovePost.cutAdd(true)",{or:1})}${btn('Start empty',"GrovePost.cutAdd(false)")}</div></div>`}
  function cutHTML(id,R,lim){const c=getI(id);if(!c)return '';const ed=canEdit();const M=me();const N=notesOf(c);
    const shown=N.filter(n=>!noteOpen||!n.ad);const crl=(()=>{try{return window.GroveCredits?GroveCredits.length():null}catch(x){return null}})();const tot=c.rt!=null&&crl!=null?c.rt+crl:c.rt;const over=tot!=null&&((R.target!=null&&tot>R.target)||(lim&&lim.s&&tot>lim.s));
    const nrow=(n,who)=>{const mine=n.by===M.uid;const can=ed;const isEd=editNote===n.id&&mine;
      return `<div class="ps-nr${n.ad?' ad':''}"><span class="tc">${n.tc!=null?e(msS(n.tc))+' (min:sec)':'General'}</span><div class="nt">${isEd?`<input class="ps-in" value="${e(n.t)}" aria-label="Note" onchange="GrovePost.nset(${a(id)},${a(n.id)},'t',this.value)" onblur="GrovePost.noteEd(null)">`:`<div>${who?`<b>${e(n.bn||'')}</b> · `:''}${e(n.t)}</div>`}
        <small>${e(md(I(new Date(n.at||Date.now()))))}${n.from?' · from '+e(n.from):''}${mine&&(ed||n.cm)&&!isEd?` · <button type="button" class="ps-ln" onclick="GrovePost.noteEd(${a(n.id)})">Edit</button> · <button type="button" class="ps-ln" onclick="GrovePost.ndel(${a(id)},${a(n.id)},this)">Delete</button>`:''}</small>
        ${n.rs?`<div class="rs"><b>Response</b> ${e(n.rs)}${n.rb?` <small>· ${e(n.rb)}</small>`:''}</div>`:''}${can&&n.ad&&!n.rs?`<input class="ps-in rsi" placeholder="Response" aria-label="Response" onchange="GrovePost.nset(${a(id)},${a(n.id)},'rs',this.value)">`:''}${can&&n.rs?`<button type="button" class="ps-ln" onclick="GrovePost.nset(${a(id)},${a(n.id)},'rs','')">Clear response</button>`:''}</div>
        <label class="ps-ck"><input type="checkbox" ${n.ad?'checked':''} ${can?'':'disabled'} onchange="GrovePost.nset(${a(id)},${a(n.id)},'ad',this.checked)">Addressed</label></div>`};
    let body='';if(noteView==='person'){const by=new Map();shown.forEach(n=>{const k=n.bn||'';if(!by.has(k))by.set(k,[]);by.get(k).push(n)});for(const [k,L] of by)body+=`<div class="ps-np">${e(k)}</div>`+L.map(n=>nrow(n,false)).join('')}
    else body=shown.slice().sort((x,y)=>(x.tc==null)-(y.tc==null)||(x.tc||0)-(y.tc||0)).map(n=>nrow(n,true)).join('');
    return `<div class="ps-cdh"><input class="ps-in h2" value="${e(c.n||'')}" aria-label="Cut name" ${ed?'':'disabled'} onchange="GrovePost.cset(${a(id)},'n',this.value)">${ed?btn('Delete cut',`GrovePost.cutDel(${a(id)},this)`):''}</div>
      <div class="ps-cf"><label class="ps-f"><span>Date</span>${fld(c.date,`GrovePost.cset(${a(id)},'date',this.value)`,{type:'date',al:'Date'})}</label><label class="ps-f"><span>Runtime (min:sec)</span>${fld(c.rt!=null?msS(c.rt):'',`GrovePost.cset(${a(id)},'rt',this.value)`,{al:'Runtime',cls:over?'bad':''})}${c.rt!=null&&crl!=null?`<small class="ps-wc">${e(msS(tot))} with ${e(msS(crl))} of credits (min:sec)</small>`:''}</label>
        <label class="ps-f w"><span>Link</span><span class="ps-lk">${fld(c.link,`GrovePost.cset(${a(id)},'link',this.value)`,{al:'Link',ph:'vimeo.com/…'})}${c.link?`<a class="ps-a" href="${e(/^https?:/i.test(c.link)?c.link:'https://'+c.link)}" target="_blank" rel="noopener">Open${window.GROVE_AR||''}</a>`:''}</span></label>
        <label class="ps-f w"><span>Seen by</span>${fld(c.seen,`GrovePost.cset(${a(id)},'seen',this.value)`,{al:'Seen by'})}</label></div>
      ${over?`<div class="ps-note bad">Longer than ${R.target!=null&&tot>R.target?'the target':e(lim.n)+"'s limit"}</div>`:''}
      <div class="ps-nb"><span class="ps-seg">${[['person','By person'],['time','By time in the cut']].map(([k,l])=>`<button type="button" class="${noteView===k?'on':''}" onclick="GrovePost.nview('${k}')">${l}</button>`).join('')}</span><span class="ps-seg"><button type="button" class="${noteOpen?'':'on'}" onclick="GrovePost.nopen(false)">All · ${N.length}</button><button type="button" class="${noteOpen?'on':''}" onclick="GrovePost.nopen(true)">Open · ${N.filter(n=>!n.ad).length}</button></span></div>
      ${H()&&H().canTalk('postsch')||ed?`<div class="ps-nadd"><input class="ps-in" id="psTc" placeholder="Time in cut (min:sec)" aria-label="Time in cut (min:sec)"><input class="ps-in" id="psNt" placeholder="Note" aria-label="Note" onkeydown="if(event.key==='Enter')GrovePost.nadd(${a(id)})">${btn('Add',`GrovePost.nadd(${a(id)})`,{or:1})}</div>`:''}
      ${body||`<div class="ps-empty">No notes${noteOpen?' open':''} on this cut.</div>`}`}
  function scrHTML(id){const s=getI(id);if(!s)return '';const ed=canEdit();const C=cutsL();const Q=s.q&&s.q.length?s.q:FQ.map((t,i)=>({id:'q'+i,t}));
    return `<div class="ps-cdh"><input class="ps-in h2" value="${e(s.n||'')}" aria-label="Screening name" ${ed?'':'disabled'} onchange="GrovePost.scset(${a(id)},'n',this.value)">${btn('Print form',`GrovePost.print('form',${a(id)})`)}${btn('Download PDF',`GrovePost.print('form',${a(id)})`)}${ed?btn('Delete',`GrovePost.scrDel(${a(id)},this)`):''}</div>
      <div class="ps-cf"><label class="ps-f"><span>Date</span>${fld(s.date,`GrovePost.scset(${a(id)},'date',this.value)`,{type:'date',al:'Date'})}</label><label class="ps-f"><span>Time</span>${fld(s.time!=null?clk(s.time):'',`GrovePost.scset(${a(id)},'time',this.value)`,{al:'Time',ph:'7:00 PM'})}</label>
        <label class="ps-f"><span>Cut shown</span><select class="ps-in" ${ed?'':'disabled'} onchange="GrovePost.scset(${a(id)},'cut',this.value)"><option value=""></option>${C.map(c=>`<option value="${e(c.id)}" ${c.id===s.cut?'selected':''}>${e(c.n||'Untitled cut')}</option>`).join('')}</select></label></div>
      <div class="ps-fw"><div><h3>People</h3>${(s.ppl||[]).map(p=>`<div class="ps-pr"><b>${e(p.n)}</b><label class="ps-ck"><input type="checkbox" ${p.inv?'checked':''} ${ed?'':'disabled'} onchange="GrovePost.pset(${a(id)},${a(p.id)},'inv',this.checked)">Invited</label><label class="ps-ck"><input type="checkbox" ${p.came?'checked':''} ${ed?'':'disabled'} onchange="GrovePost.pset(${a(id)},${a(p.id)},'came',this.checked)">Came</label>
          ${ed?`<button type="button" class="ps-x" aria-label="Remove" onclick="GrovePost.pdel(${a(id)},${a(p.id)},this)">✕</button>`:''}${p.came?`<details class="ps-ans"${Object.values(p.ans||{}).some(Boolean)?'':''}><summary>Answers</summary>${Q.map(q=>`<label class="ps-f"><span>${e(q.t)}</span><textarea class="ps-in" rows="2" ${ed?'':'disabled'} onchange="GrovePost.pans(${a(id)},${a(p.id)},${a(q.id)},this.value)">${e((p.ans||{})[q.id]||'')}</textarea></label>`).join('')}</details>`:''}</div>`).join('')}
          ${ed?`<input class="ps-in add" list="psPpl" placeholder="+ Person" aria-label="Add a person" onchange="GrovePost.padd(${a(id)},this.value)">${pplList()}`:''}</div>
        <div><h3>Feedback Form</h3><div class="ps-row"><span class="ps-lb">Name</span><span class="ps-seg">${[['opt','Optional'],['req','Required']].map(([k,l])=>`<button type="button" class="${(s.name||'opt')===k?'on':''}" ${ed?'':'disabled'} onclick="GrovePost.scset(${a(id)},'name','${k}')">${l}</button>`).join('')}</span></div>
          ${Q.map((q,i)=>`<div class="ps-fq"><span class="i">${i+1}</span><input class="ps-in" value="${e(q.t)}" aria-label="Question ${i+1}" ${ed?'':'disabled'} onchange="GrovePost.qset(${a(id)},${a(q.id)},this.value)">${ed?`<button type="button" class="ps-x" aria-label="Move up" ${i?'':'disabled'} onclick="GrovePost.qmv(${a(id)},${a(q.id)},-1)">↑</button><button type="button" class="ps-x" aria-label="Delete question" onclick="GrovePost.qdel(${a(id)},${a(q.id)})">✕</button>`:''}</div>`).join('')}
          ${ed?`<button type="button" class="ps-add" onclick="GrovePost.qadd(${a(id)})">+ Question</button>`:''}</div></div>`}

  // ---------- ADR: a session for each actor, holding its lines [{id, sc, l, why, at}]. What was typed in the old Lines box is its first line
  let adrF='';
  const adrL=x=>x.L||(String(x.lines||'').trim()?[{id:'l0',sc:'',l:x.lines,why:'',at:''}]:[]);
  // who a session is for: the character, found by either name, and the actor on the Roster now
  function adrWho(x){const t=String(x.actor||'').trim();if(typeof CAST==='undefined'||!t)return {k:'',who:t,as:''};const P=t.split(' · ').map(y=>y.trim().toLowerCase()).filter(Boolean),A=k=>String((typeof actorOf==='function'?actorOf(k):CAST[k].actor)||'').trim();
    const k=Object.keys(CAST).find(q=>P.includes(String(CAST[q].ch||'').toLowerCase()))||Object.keys(CAST).find(q=>A(q)&&P.includes(A(q).toLowerCase()));if(!k)return {k:'',who:t.split(' · ')[0],as:t.split(' · ')[1]||''};return {k,who:A(k)||CAST[k].ch,as:A(k)?CAST[k].ch:''}}
  // rec 114: the actor's availability is People's; words typed here win. bad = the session's date falls on a day they can't do
  function adrAv(x){const {k}=adrWho(x);let L=[];try{L=k?GrovePeople.avOf(GrovePeople.castPP(k)):[]}catch(y){}const auto=typeof avText==='function'?L.map(y=>avText(y)).filter(Boolean).join(', '):'';
    let bad=false;try{bad=!!(x.date&&L.length&&typeof avOn==='function'&&(avOn(L,x.date)||{}).out)}catch(y){}return {auto,v:x.av||auto,bad}}
  // a character's speeches in a scene, as the script has them
  function speech(k,sc){if(!k||typeof SCRIPTS==='undefined'||!window.GroveLined||!SCRIPTS[sc])return [];const ch=String(CAST[k].ch||'').toUpperCase().trim(),out=[];let on=false,cur=[];const end=()=>{if(cur.length)out.push(cur.join(' ').replace(/\s+/g,' ').trim());cur=[]};
    for(const L of GroveLined.lines(sc)){if(L.k==='chr'){end();on=L.t.trim().toUpperCase().replace(/\s*\(.*$/,'').trim()===ch}else if(L.k==='dlg'){if(on)cur.push(L.t.trim())}else if(L.k!=='par'){end();on=false}}end();return [...new Set(out)]}
  const adrScs=k=>k?Object.keys(S).filter(sc=>!S[sc].cut&&speech(k,sc).length).sort(scCmp):[];
  const a2=v=>{const i=v.indexOf('|');return [v.slice(0,i),v.slice(i+1)]};const lineOf=v=>{const [id,l]=a2(v);const x=getI(id);return x?{x,l:adrL(x).find(y=>y.id===l)||{},k:adrWho(x).k}:{x:{},l:{},k:''}};
  const lset=(v,o)=>{const [id,l]=a2(v);mutI(id,'padr',x=>{x.L=adrL(x).map(y=>({...y}));delete x.lines;const y=x.L.find(z=>z.id===l);if(!y)return false;Object.assign(y,o)})};
  if(window.GrovePick){GrovePick.reg('adrsc',{none:1,opts(v,q){const {k}=lineOf(v);return adrScs(k).filter(sc=>!q||sc.toLowerCase().startsWith(q.toLowerCase())).map(sc=>({v:sc,t:'Scene '+sc,s:GroveHouse.tc(S[sc].set||'')}))},pick(v,o,f){f.value=o.v;lset(v,{sc:o.v});return 'adrl|'+v}});
    GrovePick.reg('adrln',{none:1,opts(v,q,f){const {l,k}=lineOf(v);if(!k)return [];const sc=String(l.sc||'').trim(),lo=q.toLowerCase();const L=(sc&&S[sc]?[sc]:adrScs(k)).flatMap(s=>speech(k,s).map(t=>({v:s,t,head:'Scene '+s})));const same=L.some(o=>o.t.toLowerCase()===lo);return L.filter(o=>!q||same||o.t.toLowerCase().includes(lo)).slice(0,60)},pick(v,o,f){f.value=o.t;const s=[...document.querySelectorAll('.gpk')].find(x=>x.dataset.k==='adrs|'+v);if(s)s.value=o.v;lset(v,{l:o.t,sc:o.v});return 'adrw|'+v}})}
  function adrCard(x,ed){const id=a(x.id),f=(lab,k,o,cls)=>`<label class="ps-f${cls?' '+cls:''}"><span>${lab}</span>${fld(k==='time'?(x.time!=null?clk(x.time):''):x[k],`GrovePost.iset('padr',${id},'${k}',this.value)`,{al:lab,...o})}</label>`,L=adrL(x);
    const ln=l=>{const v=e(x.id+'|'+l.id),p=(k,src,lab,val,ph)=>`<input class="ps-in gpk${k==='l'?' b':''}" role="combobox" aria-expanded="false" autocomplete="off" data-src="${src}" data-arg="${v}" data-k="${k==='l'?'adrl':'adrs'}|${v}" aria-label="${lab}" value="${e(val||'')}" ${ed?'':'disabled'} onchange="GrovePost.lset(${a(x.id)},${a(l.id)},'${k}',this.value)">`;
      return `<div class="ps-al"><label><span>Scene</span>${p('sc','adrsc','Scene',l.sc)}</label><label class="l"><span>Line</span>${p('l','adrln','Line',l.l)}</label><label class="w"><span>Why</span><input class="ps-in" data-k="adrw|${v}" aria-label="Why" value="${e(l.why||'')}" ${ed?'':'disabled'} onchange="GrovePost.lset(${a(x.id)},${a(l.id)},'why',this.value)"></label><label><span>In the Cut (min:sec)</span><input class="ps-in" aria-label="In the Cut (min:sec)" value="${e(l.at||'')}" ${ed?'':'disabled'} onchange="GrovePost.lset(${a(x.id)},${a(l.id)},'at',this.value)"></label>${ed?`<button type="button" class="ps-x" aria-label="Delete line" onclick="GrovePost.ldel(${a(x.id)},${a(l.id)},this)">✕</button>`:''}</div>`};
    return `<div class="ps-as"><div class="ps-ah">${f('Actor','actor',{list:'psCast',cls:'b'},'w')}${(v=>`<label class="ps-f"><span>Availability</span>${fld(v.v,`GrovePost.iset('padr',${id},'av',this.value)`,{al:'Availability',cls:v.bad?'bad':''})}</label>`)(adrAv(x))}${f('Session Date','date',{type:'date'})}${f('Time','time',{ph:'10:00 AM'})}${f('Where','at',{},'w')}${f('Who Records','who',{list:'psPpl'})}<span class="ps-ax">${btn('Print',`GrovePost.print('adr',${id})`)}${ed?`<button type="button" class="ps-x" aria-label="Delete session" onclick="GrovePost.idel('padr',${id},this)">✕</button>`:''}</span></div>${L.map(ln).join('')}${ed?`<button type="button" class="ps-add" onclick="GrovePost.ladd(${id})">+ Line</button>`:''}</div>`}
  // ---------- Finishing
  const PST=['Requested','Approved','Scheduled','Shot'];const VST=['To do','In progress','In review','Final'];
  const puL=()=>list('ppu').sort((x,y)=>{const A=x.date||'9999',B=y.date||'9999';return A<B?-1:A>B?1:(x.at||0)-(y.at||0)});
  function finishingHTML(){const R=rec(),ed=canEdit(),F=fold();if(csOpen)return callSheetHTML(csOpen);
    const P=puL();const groups=new Map();P.forEach(p=>{const k=p.date||'';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p)});
    const who=p=>`<div class="ps-tags">${(p.who||[]).map((w,i)=>`<span class="ps-tag">${e(w.n)}${w.pid?'':'<i> · not in People</i>'}${ed?`<button type="button" aria-label="Remove ${e(w.n)}" onclick="GrovePost.puWho(${a(p.id)},${i})">✕</button>`:''}</span>`).join('')}${ed?`<input class="ps-in sm" list="psPpl" placeholder="+ Who" aria-label="Add who's needed" onchange="GrovePost.puWho(${a(p.id)},this.value)">`:''}</div>`;
    const puRow=p=>`<tr><td>${fld(p.n,`GrovePost.puset(${a(p.id)},'n',this.value)`,{al:'Pickup',cls:'b'})}<small>Requested by ${e(p.bn||'')}</small></td>
      <td><select class="ps-in st s${p.st||0}" aria-label="Status" ${ed?'':'disabled'} onchange="GrovePost.puset(${a(p.id)},'st',this.value)">${PST.map((l,i)=>`<option value="${i}" ${(+p.st||0)===i?'selected':''} ${i>=1&&!canLead()&&(+p.st||0)<1?'disabled':''}>${l}</option>`).join('')}</select></td>
      <td>${who(p)}</td><td>${fld(p.loc,`GrovePost.puset(${a(p.id)},'loc',this.value)`,{al:'Location',list:'psLocs'})}</td><td>${fld(p.date,`GrovePost.puset(${a(p.id)},'date',this.value)`,{type:'date',al:'Date'})}</td><td>${ed?`<button type="button" class="ps-x" aria-label="Delete pickup" onclick="GrovePost.idel('ppu',${a(p.id)},this)">✕</button>`:''}</td></tr>`;
    const puH=[...groups].map(([d,L])=>{const sch=L.some(p=>(+p.st||0)>=2);const locs=[...new Set(L.map(p=>String(p.loc||'').trim()).filter(Boolean))];const split=!!((R.pcs[d]||{}).split)&&locs.length>1;
      return `<tbody><tr class="ps-dg"><td colspan="6"><b>${d?e(wmd(d)):'No date yet'}</b> · ${plural(L.length,'pickup')}${d&&sch?`<span class="r">${locs.length>1&&ed?`<span class="ps-seg sm">${[['0','One call sheet'],['1','One per location']].map(([k,l])=>`<button type="button" class="${String(+split)===k?'on':''}" onclick="GrovePost.csSplit(${a(d)},${k})">${l}</button>`).join('')}</span>`:''}${(split?locs:[null]).map(l=>btn(l?`Call sheet · ${e(l)}`:'Make a call sheet',`GrovePost.cs(${a(d)},${a(l)})`)).join('')}</span>`:''}</td></tr>${L.map(puRow).join('')}</tbody>`}).join('');
    const A=list('padr');const V=list('pvfx');
    const castOpts=`<datalist id="psCast">${typeof CAST!=='undefined'?Object.keys(CAST).map(k=>{const c=CAST[k],A=typeof actorOf==='function'?actorOf(k):c.actor;return `<option value="${e(A?A+' · '+c.ch:c.ch)}">`}).join(''):''}</datalist>`;
    const shots=typeof SEQ!=='undefined'?Object.values(SEQ.shots||{}).map(x=>({id:x.id,l:shotNm(x)})).sort((x,y)=>x.l.localeCompare(y.l,undefined,{numeric:true})):[];
    const sec=(k,t,n,body)=>`<details class="ps-fold"${F['f_'+k]?'':' open'} ontoggle="GrovePost.foldD('f_${k}',!this.open)"><summary><span class="car">▸</span>${t}<small>${n}</small></summary>${body}</details>`;
    return `<div class="ps-top"><h1>Post Schedule</h1><span class="sp">${btn('Print ADR List',"GrovePost.print('adr')",{dis:!A.length})}</span></div>${unlockedBar(R)}
      ${sec('pu','Pickups',P.length,`${P.length?`<div class="ps-ox"><table class="ps-t"><thead><tr><th>Pickup</th><th style="width:130px">Status</th><th>Who's Needed</th><th style="width:150px">Location</th><th style="width:150px">Date</th><th style="width:40px"></th></tr></thead>${puH}</table></div>`:''}${ed?`<button type="button" class="ps-add" onclick="GrovePost.iadd('ppu')">+ Request a pickup</button>`:''}${pplList()}${locList()}`)}
      ${sec('adr','ADR',plural(A.length,'session'),`${A.map(x=>adrCard(x,ed)).join('')}${ed?`<button type="button" class="ps-add" onclick="GrovePost.iadd('padr')">+ ADR Session</button>`:''}${castOpts}`)}
      ${sec('vfx','VFX shots',V.length,`${V.length?`<div class="ps-ox"><table class="ps-t"><thead><tr><th style="width:120px">Shot</th><th>What</th><th>Who</th><th style="width:140px">Status</th><th style="width:150px">Due</th><th style="width:40px"></th></tr></thead><tbody>${V.map(x=>`<tr><td><select class="ps-in b" aria-label="Shot" ${ed?'':'disabled'} onchange="GrovePost.iset('pvfx',${a(x.id)},'shot',this.value)"><option value=""></option>${shots.map(s=>`<option value="${e(s.id)}" ${s.id===x.shot?'selected':''}>${e(s.l)}</option>`).join('')}</select>${x.shot&&shots.some(s=>s.id===x.shot)?`<button type="button" class="ps-ln blk" onclick="GrovePost.openShot(${a(x.shot)})">Open in Shot List</button>`:''}</td><td>${fld(x.n,`GrovePost.iset('pvfx',${a(x.id)},'n',this.value)`,{al:'What'})}</td><td>${fld(x.who,`GrovePost.iset('pvfx',${a(x.id)},'who',this.value)`,{al:'Who',list:'psPpl'})}</td><td><select class="ps-in" aria-label="Status" ${ed?'':'disabled'} onchange="GrovePost.iset('pvfx',${a(x.id)},'st',this.value)">${VST.map(l=>`<option ${l===(x.st||'To do')?'selected':''}>${l}</option>`).join('')}</select></td><td>${fld(x.due,`GrovePost.iset('pvfx',${a(x.id)},'due',this.value)`,{type:'date',al:'Due'})}</td><td>${ed?`<button type="button" class="ps-x" aria-label="Delete" onclick="GrovePost.idel('pvfx',${a(x.id)},this)">✕</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:''}${ed?`<button type="button" class="ps-add" onclick="GrovePost.iadd('pvfx')">+ VFX shot</button>`:''}`)}`}
  // a pickup day's call sheet (per date, or per location when she splits the date)
  function csKey(d,l){return l?d+'|'+l:d}
  function csPickups(d,l){return puL().filter(p=>p.date===d&&(+p.st||0)>=2&&(!l||String(p.loc||'').trim()===l))}
  function csData(d,l){const R=rec();const k=csKey(d,l);const c=Object.assign({call:null,loc:'',hosp:'',note:'',ord:[],ct:{}},R.pcs[k]||{});const P=csPickups(d,l);P.sort((x,y)=>{const i=c.ord.indexOf(x.id),j=c.ord.indexOf(y.id);return (i<0?999:i)-(j<0?999:j)});
    const W=[];const seen=new Set();P.forEach(p=>(p.who||[]).forEach(w=>{const kk=(w.pid||w.n).toLowerCase();if(!seen.has(kk)){seen.add(kk);W.push(Object.assign({key:kk},w))}}));
    if(!c.loc)c.loc=l||[...new Set(P.map(p=>p.loc).filter(Boolean))].join(' · ');
    // 1.8 home 17: the hospital is the location's (Locations); a place that isn't a location keeps its typed one
    const L=typeof LOCS!=='undefined'&&LOCS[c.loc];c.hosL=L?c.loc:'';if(L&&L.hosp)c.hosp=L.hosp;if(L){c.addr=String(L.address||'').trim();c.park=String(L.parking||'').trim()}return {k,c,P,W}}
  const locList=()=>`<datalist id="psLocs">${typeof LOCS!=='undefined'?Object.keys(LOCS).sort().map(n=>`<option value="${e(n)}">`).join(''):''}</datalist>`;
  function callSheetHTML(o){const {d,l}=o;const {k,c,P,W}=csData(d,l);const ed=canEdit();
    return `<div class="ps-top"><h1>Pickup Call Sheet</h1><span class="sp">${btn('← Finishing',"GrovePost.cs(null)")}${btn('Print',`GrovePost.print('cs',${a(o)})`,{or:1})}</span></div>
      <div class="ps-card"><h2>${e(wmd(d))}${l?' · '+e(l):''}</h2><div class="ps-cf"><label class="ps-f"><span>Crew call</span>${fld(c.call!=null?clk(c.call):'',`GrovePost.csSet(${a(k)},'call',this.value)`,{al:'Crew call',ph:'8:00 AM'})}</label><label class="ps-f w"><span>Location</span>${fld(c.loc,`GrovePost.csSet(${a(k)},'loc',this.value)`,{al:'Location',list:'psLocs'})}</label>${[['addr','Address','address'],['park','Parking','parking']].map(([kk,l,id])=>`<label class="ps-f w"><span>${l}</span>${c.hosL&&window.GroveGo?`<span class="ps-fact">${GroveGo.fact(e(c[kk]||'Add in Locations'),{t:'loc',p:'Shooting Locations',f:'#gpl-'+id,o:{run:['GrovePeople.pickLoc',c.hosL]},title:l+' · Locations'})}</span>`:fld(c[kk],`GrovePost.csSet(${a(k)},'${kk}',this.value)`,{al:l})}</label>`).join('')}<label class="ps-f w"><span>Nearest hospital</span>${c.hosL&&window.GroveGo?`<span class="ps-fact">${GroveGo.fact(e(c.hosp||'Add in Locations'),{t:'loc',p:'Shooting Locations',f:'#gpl-hosp',o:{run:['GrovePeople.pickLoc',c.hosL]},title:'Nearest hospital · Locations'})}</span>`:fld(c.hosp,`GrovePost.csSet(${a(k)},'hosp',this.value)`,{al:'Nearest hospital'})}</label></div>
      <h3>Pickups</h3>${P.length?`<table class="ps-t"><thead><tr><th style="width:40px">#</th><th>Pickup</th><th style="width:90px"></th></tr></thead><tbody>${P.map((p,i)=>`<tr><td>${i+1}</td><td><b>${e(p.n||'')}</b><small>${e((p.who||[]).map(w=>w.n).join(' · '))}</small></td><td>${ed?`<button type="button" class="ps-x" aria-label="Move up" ${i?'':'disabled'} onclick="GrovePost.csMove(${a(k)},${a(p.id)},-1,${a(d)},${a(l)})">↑</button><button type="button" class="ps-x" aria-label="Move down" ${i<P.length-1?'':'disabled'} onclick="GrovePost.csMove(${a(k)},${a(p.id)},1,${a(d)},${a(l)})">↓</button>`:''}</td></tr>`).join('')}</tbody></table>`:'<div class="ps-empty">No scheduled pickups on this date.</div>'}
      <h3>Who's Called</h3>${W.length?`<table class="ps-t"><thead><tr><th>Name</th><th style="width:140px">Call</th></tr></thead><tbody>${W.map(w=>`<tr><td><b>${e(w.n)}</b></td><td>${fld(c.ct[w.key]!=null?clk(c.ct[w.key]):'',`GrovePost.csCt(${a(k)},${a(w.key)},this.value)`,{al:'Call for '+w.n,ph:c.call!=null?clk(c.call):''})}</td></tr>`).join('')}</tbody></table>`:'<div class="ps-empty">Add who\'s needed on the pickups.</div>'}
      <label class="ps-f"><span>Notes</span><textarea class="ps-in" rows="3" ${ed?'':'disabled'} onchange="GrovePost.csSet(${a(k)},'note',this.value)">${e(c.note||'')}</textarea></label></div>${locList()}`}

  // ---------- Print
  function printHTML(){const S=scrsL();const C=pickDays();
    const it=(l,on,dis)=>`<div class="ps-pi"><b>${l}</b>${btn('Print',on,{dis})}</div>`;
    return `<div class="ps-top"><h1>Print</h1></div><div class="ps-card">${it('Post Milestones',"GrovePost.print('cal')",!rec().steps.length)}${it('Editor Hand-Off',"GrovePost.print('turn')")}${it('Drive Log',"GrovePost.print('drives')",!rec().drives.length)}${(()=>{const A=list('padr');if(A.length<2)return it('ADR List',"GrovePost.print('adr')",!A.length);return `<div class="ps-pi"><b>ADR List</b><select class="ps-in" style="width:auto;margin-left:auto;margin-right:8px" aria-label="ADR List for" onchange="GrovePost.adrFor(this.value)"><option value="">For Everyone</option>${A.map(x=>`<option value="${e(x.id)}" ${adrF===x.id?'selected':''}>For ${e(adrWho(x).who||'Actor')}</option>`).join('')}</select>${btn('Print',"GrovePost.print('adr',GrovePost.adrFor())")}</div>`})()}
      ${S.map(s=>it('Feedback form · '+e(s.n||'Screening'),`GrovePost.print('form',${a(s.id)})`)).join('')}${C.map(o=>it('Pickup call sheet · '+e(wmd(o.d))+(o.l?' · '+e(o.l):''),`GrovePost.print('cs',${a(o)})`)).join('')}<div class="ps-pi ps-po">${GroveHouse.toggles()}</div></div>`}
  function pickDays(){const R=rec();const out=[];const by=new Map();puL().filter(p=>p.date&&(+p.st||0)>=2).forEach(p=>{if(!by.has(p.date))by.set(p.date,new Set());by.get(p.date).add(String(p.loc||'').trim())});
    for(const [d,S] of by){const locs=[...S].filter(Boolean);if((R.pcs[d]||{}).split&&locs.length>1)locs.forEach(l=>out.push({d,l}));else out.push({d,l:null})}return out}
  const th=()=>{try{return (window.GroveSheets&&GroveSheets.lay&&GroveSheets.lay().theme)||'#bd5103'}catch(x){return '#bd5103'}};
  
  const ptab=(hd,rows)=>`<table class="ps-pt" style="--th:${th()}"><thead><tr>${hd.map(x=>`<th>${e(x)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
  function src(kind,arg){return ()=>{const R=rec();let out='',lbl='';
    if(kind==='cal'){lbl='Post Milestones';out=GroveHouse.milestones(miles(R))}
    else if(kind==='turn'){lbl='Editor Hand-Off';const D=R.drives,cols=colsOf(R);
      out=GroveHouse.handoff({specs:SPECS.map(([k,l])=>[{fmt:'Recording Format',snd:'Sound'}[k]||GroveHouse.cap(l),R.specs[k]||specAuto(k)||'']),drives:D.map(x=>({n:x.n||'Drive',who:x.who||'',where:GroveHouse.cap(x.where||''),chk:wmd(x.chk||'')})),cols:cols.map(x=>x.n||'Drive'),
        reps:RX.map(([k,n])=>({n:GroveHouse.cap(n.split(' · ')[0]),c:{shot:'Story Order',lined:'Full Script'}[k]||'Every Shoot Day',sent:R.rx[k]?md(R.rx[k]):''})),
        cards:cards(R).map(c=>({n:c.n,from:c.kind==='snd'?'Sound':'Camera '+(c.cam||'A'),day:c.d,on:cols.map(x=>!!c.ticks[x.k])}))})}
    else if(kind==='drives'){lbl='Drive Log';const D=R.drives,cols=colsOf(R),C=cards(R),need=needOf(R),bad=C.filter(c=>cols.filter(x=>c.ticks[x.k]).length<need).length,U=GroveHouse,nm=x=>U.ttl(String(x.n||'Drive').replace(/ · /g,', ')),days=new Map();
      C.forEach(c=>{if(!days.has(c.d))days.set(c.d,[]);days.get(c.d).push(c)});const dt=d=>{try{return wmd((DAYS[d]||{}).iso||'')}catch(x){return ''}};
      out=U.plain({title:'Drive Log',right:`${R.copies?`<b>${plural(need,'Copy','Copies')} of Every Card</b>`:C.length?U.cnt(C.length,'Card'):''}${!C.length?'':bad?`${plural(bad,'Card')} Not on ${plural(need,'Drive')} Yet`:`Every Card Is on ${plural(need,'Drive')}`}`,none:'No Drives Yet',secs:[
        {t:'Drives',cols:[['Drive','minmax(0,1.2fr)'],['Who Has It','minmax(0,1fr)'],['Where It Is','minmax(0,1fr)'],['Last Checked','140px']],g:[['',D.map(x=>[{b:nm(x)},x.who||'',x.where||'',{st:x.chk?wmd(x.chk):'Not Checked Yet'}])]]},
        {t:'Cards',cols:[['Card','110px'],['From','110px'],...cols.map(x=>[nm(x),'minmax(0,1fr)'])],g:[...days].sort((p,q)=>p[0]-q[0]).map(([d,L])=>[`Day ${d}${dt(d)?'|'+dt(d):''}`,L.map(c=>[{b:c.n},c.kind==='snd'?'Sound':'Camera '+(c.cam||'A'),...cols.map(x=>({st:c.ticks[x.k]?'Copied':'Not Copied'}))])])}]})}
    else if(kind==='adr'){lbl='ADR List';out=GroveHouse.adr(list('padr').filter(x=>!arg||x.id===arg).map(x=>{const w=adrWho(x);return {who:w.who,as:w.as,date:x.date||'',time:x.time!=null?clk(x.time):'',at:x.at||'',by:x.who||'',L:adrL(x)}}))}
    else if(kind==='form'){const s=getI(arg);if(s){lbl='Feedback Form';const Q=s.q&&s.q.length?s.q:FQ.map((t,i)=>({id:'q'+i,t}));
      out=`<section class="prpage portrait"><div class="ps-fp"><div class="t">${e(title())}</div><div class="s">Feedback${s.date?' · '+e(wmd(s.date)):''}</div><div class="nm">Name${(s.name||'opt')==='opt'?' (optional)':''}<span></span></div>${Q.map((q,i)=>`<div class="q"><b>${i+1}. ${e(q.t)}</b><i></i><i></i><i></i><i></i></div>`).join('')}</div></section>`}}
    else if(kind==='cs'){const o=arg;const {c,P,W}=csData(o.d,o.l);lbl='Pickup Call Sheet';
      out=`<section class="prpage portrait"><div class="ps-cs" style="--th:${th()}"><div class="hd"><div><h1>${e(title())}</h1><b>PICKUP CALL SHEET</b></div><div class="r"><b>${e(wmd(o.d))}</b>${c.call!=null?`<span>Crew call <b>${e(clk(c.call))}</b></span>`:''}</div></div>
        <div class="g">${c.loc?`<div><span>Location</span><b>${e(c.loc)}</b></div>`:''}${c.addr?`<div><span>Address</span><b>${e(c.addr)}</b></div>`:''}${c.park?`<div><span>Parking</span><b>${e(c.park)}</b></div>`:''}${c.hosp?`<div><span>Nearest hospital</span><b>${e(c.hosp)}</b></div>`:''}</div>
        ${ptab(['#','Pickup','Who'],P.map((p,i)=>`<tr><td>${i+1}</td><td><b>${e(p.n||'')}</b></td><td>${e((p.who||[]).map(w=>w.n).join(' · '))}</td></tr>`).join(''))}
        ${W.length?ptab(['Name','Call'],W.map(w=>`<tr><td><b>${e(w.n)}</b></td><td>${e(clk(c.ct[w.key]!=null?c.ct[w.key]:c.call))}</td></tr>`).join('')):''}${c.note?`<p class="nt">${e(c.note)}</p>`:''}</div></section>`}
    return {h:out,sel:out?[[kind,lbl]]:[],opt:{bw:!!wmCfgB().bw,prep:''},file:typeof groveFile==='function'?groveFile(lbl):lbl}}}

  // ---------- render
  const PAGES={'Timeline':timelineHTML,'Hand-off':handoffHTML,'Cuts':cutsHTML,'Finishing':finishingHTML,'Print':printHTML};
  const css=`
  .ps-wc{display:block;font-size:11.5px;font-weight:700;margin-top:3px}
  .ps{max-width:1320px;margin:0 auto;display:flex;flex-direction:column;gap:14px;font-size:13.5px;color:#111}
  .ps-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.ps-top h1{font:600 32px "EB Garamond",serif;margin:0}.ps-top .sp{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .ps-btn{font:700 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;background:#fff;color:#111;border:1.5px solid #111;white-space:nowrap}.ps-btn.o{background:#bd5103;color:#fff;border-color:#bd5103;font-weight:900}.ps-btn:disabled{cursor:default;opacity:1}
  .ps-x{border:0;background:none;font-weight:900;cursor:pointer;color:#111;font-size:13px;padding:2px 6px}.ps-x:disabled{opacity:1;cursor:default}
  .ps-ln{border:0;background:none;padding:0;font:900 12px Lato,sans-serif;color:#bd5103;cursor:pointer;text-decoration:underline}
  .ps-ln.blk{display:block;margin-top:4px}
  .ps-a{color:#111;font-weight:900;margin-left:8px;white-space:nowrap}
  .ps-add{border:0;background:none;padding:9px 12px;font:900 12.5px Lato,sans-serif;color:#bd5103;cursor:pointer;text-align:left}
  .ps-in{font:inherit;font-size:13px;border:1.5px solid #c9c0b0;background:#fff;padding:5px 7px;color:#111;box-sizing:border-box;width:100%;min-width:0}.ps-in:disabled{background:transparent;border-color:transparent}.ps-in.b{font-weight:900}.ps-in.n{text-align:right;width:80px}.ps-in.sm{width:auto;max-width:160px;padding:3px 6px;font-size:12px}.ps-in.bad{border-color:#b00012;color:#b00012;font-weight:900}
  .ps-in.h2{font:600 24px "EB Garamond",serif;border-color:transparent;padding:2px 4px;flex:1}.ps-in.h2:hover:not(:disabled),.ps-in.h2:focus{border-color:#c9c0b0}
  .ps-in::placeholder{color:#111;opacity:1;font-style:italic}
  .ps-f{display:flex;flex-direction:column;gap:3px;min-width:0}.ps-f>span{font:900 10.5px Lato,sans-serif;text-transform:capitalize}
  .ps-ck{display:inline-flex;gap:6px;align-items:center;font-weight:700;cursor:pointer;white-space:nowrap}.ps-ck input,.ps-cb{accent-color:#bd5103;width:16px;height:16px;margin:0;cursor:pointer}
  .ps-seg{display:inline-flex}.ps-seg button{font:700 12px Lato,sans-serif;padding:5px 10px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer;margin-left:-1.5px}.ps-seg button:first-child{margin-left:0}.ps-seg button.on{background:#111;color:#fff;font-weight:900}.ps-seg.sm button{padding:3px 8px;font-size:11.5px}
  .ps-fx{display:inline-flex;align-items:center;gap:8px;border:1.5px solid #111;padding:3px 8px;font-weight:700}.ps-fx b{font:900 10.5px Lato,sans-serif;text-transform:capitalize}.ps-fx .ps-in{width:auto;padding:2px 4px;border-color:transparent}
  .ps-sp{font-weight:900;padding:4px 9px;border:1.5px solid}.ps-sp.ok{color:#1f5a28;border-color:#1f5a28}.ps-sp.bad{color:#fff;background:#b00012;border-color:#b00012}
  .ps-start{background:#fff;border:1px solid #ddd6c9;padding:22px;display:flex;flex-direction:column;gap:14px}.ps-start h2{font:600 22px "EB Garamond",serif;margin:0}.ps-tp{display:flex;gap:8px;flex-wrap:wrap}
  .ps-row{display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap}.ps-lb{font:900 10.5px Lato,sans-serif;text-transform:capitalize;align-self:center}
  .ps-warn{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#fff;border:1.5px solid #111;border-left:6px solid #b00012;padding:10px 14px}.ps-warn .r{margin-left:auto;display:flex;gap:8px}
  .ps-aff{background:#fff;border:1px solid #ddd6c9;padding:10px 14px;display:flex;flex-direction:column;gap:4px;font-weight:700}.ps-aff b{font-weight:900}
  .ps-lkc{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:#fff;border:1.5px solid #111;padding:9px 14px}.ps-lkc>b{font:600 20px "EB Garamond",serif}.ps-lkc .d{font-weight:900}.ps-lkc .r{margin-left:auto;display:flex;gap:8px}.ps-lkc.on{border-left:6px solid #111}.ps-lkc.ask{border-left:6px solid #b00012}.ps-lkc.ask .ps-aff{border:0;padding:0;flex-basis:100%}
  .ps-lkw{flex-basis:100%;display:flex;gap:10px;align-items:center;border-top:1px solid #ece4d6;padding-top:8px;color:#b00012}
  .ps-tlw{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start}.ps-tlw.pn{grid-template-columns:minmax(0,1fr) 300px}
  .ps-gt{background:#fff;border:1px solid #111;min-width:0}.ps-gsc{overflow-x:auto;position:relative}
  .ps-gh,.ps-gr{display:flex;align-items:center;width:max-content;min-width:100%}
  .ps-gh>span,.ps-gr>span{flex:none;box-sizing:border-box}.gn{width:190px;padding:0 8px;position:sticky;left:0;z-index:3;background:inherit}.gw{width:100px;padding:0 8px}.gd{width:46px;padding:0 8px;text-align:right}.gs{width:62px;padding:0 8px;font-weight:700}
  .ps-gh{background:#111;color:#fff;font:900 10.5px Lato,sans-serif;text-transform:capitalize;height:30px}.ps-gh .gn{background:#111}
  .ps-gh .gt{position:relative;height:30px}.ps-gh .gt span{position:absolute;top:0;height:30px;line-height:30px;padding-left:6px;border-left:1px solid #666;white-space:nowrap;overflow:hidden;text-transform:none;letter-spacing:0;font-size:11.5px}.ps-gh .gt i{position:absolute;bottom:0;height:7px;border-left:1px solid #888}
  .ps-gb{position:relative}.ps-gov{position:absolute;top:0;bottom:0;left:398px;pointer-events:none;z-index:2}
  .ps-vl{position:absolute;top:0;bottom:0;border-left:2px solid #111}.ps-vl i{position:absolute;bottom:3px;left:4px;font:900 10.5px Lato,sans-serif;font-style:normal;white-space:nowrap;background:#fff;padding:0 3px}
  .ps-vl.scr{border-left:3px solid #bd5103}.ps-vl.scr i{left:-6px;transform:translateX(-100%);top:3px;bottom:auto;background:#bd5103;color:#fff;padding:1px 5px}
  .ps-slk{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(135deg,rgba(46,93,57,.13) 0 6px,transparent 6px 12px)}
  .ps-gl{border-top:1px solid #111;background:#fff;position:sticky;left:0;width:max-content;min-width:100%}.ps-lt{border:0;background:#fff;font:600 16px "EB Garamond",serif;padding:6px 8px 3px;cursor:pointer;color:#111;position:sticky;left:0}.ps-lt small{font:900 11px Lato,sans-serif;margin-left:8px}.ps-lt .car,.ps-fold .car{display:inline-block;width:14px;font:900 12px Lato,sans-serif}
  .ps-gr{height:30px;border-top:1px solid #ece4d6;font-size:12.5px;cursor:pointer;background:#fff}.ps-gr>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ps-gr.on{background:#f6ece3}.ps-gr.on .gn{box-shadow:inset 4px 0 0 #bd5103}
  .ps-gr .gt{position:relative;height:30px;overflow:visible}
  .ps-bar{position:absolute;top:9px;height:12px;cursor:grab;touch-action:none}.ps-bar.late{outline:2px solid #b00012;outline-offset:1px}.ps-bar.drag{cursor:grabbing;opacity:.75}
  .ps-hol{position:absolute;top:8px;width:13px;height:13px;border:2px solid;background:#fff;box-sizing:border-box;cursor:grab;touch-action:none}
  .ps-hl{position:absolute;top:7px;font-weight:700;font-size:11px;white-space:nowrap;pointer-events:none}
  .ps-lock{position:absolute;top:8px;width:14px;height:14px;background:#fff;border:2px solid #111;box-sizing:border-box;transform:translateX(-7px) rotate(45deg);cursor:grab;touch-action:none}.ps-lock.on{background:#111}
  .ps-lkl{position:absolute;top:7px;font-weight:900;font-size:11.5px;white-space:nowrap;pointer-events:none}
  .ps-pn{background:#fff;border:1.5px solid #111;padding:0 14px 14px;display:flex;flex-direction:column;gap:10px;position:sticky;top:8px}
  .ps-pnh{display:flex;justify-content:space-between;align-items:center;background:#111;color:#fff;margin:0 -14px;padding:9px 14px}.ps-pnh b{font:600 19px "EB Garamond",serif}.ps-pnh .ps-x{color:#fff}
  .ps-g2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}.ps-pnf{border-top:1px solid #ece4d6;padding-top:10px}
  .ps-note{font-weight:700;font-size:12.5px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.ps-note.bad{color:#b00012}
  .ps-tags{display:flex;gap:5px;flex-wrap:wrap;align-items:center}.ps-tag{display:inline-flex;align-items:center;gap:2px;border:1.5px solid #111;padding:1px 2px 1px 7px;font-weight:700;font-size:12px;background:#fff}.ps-tag i{font-style:normal;font-size:11px}.ps-tag button{border:0;background:none;cursor:pointer;font-weight:900;padding:0 4px;color:#111}
  .ps-card{background:#fff;border:1px solid #ddd6c9;min-width:0}.ps-card>h2{font:600 20px "EB Garamond",serif;margin:0;padding:11px 14px 7px}.ps-card>h3{font:600 17px "EB Garamond",serif;margin:12px 14px 6px}.ps-card>.ps-f,.ps-card>.ps-cf{margin:0 14px 12px}
  .ps-hw{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:14px;align-items:start}
  .ps-as{border:1.5px solid #111;background:#fff;margin:12px 14px 14px}.ps-ah{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) 150px 110px minmax(0,1.4fr) minmax(0,1fr) auto;gap:10px;padding:10px 12px;align-items:end;border-bottom:1.5px solid #111}.ps-ah .ps-f{margin:0;min-width:0}.ps-ah .ps-in,.ps-al .ps-in{width:100%;box-sizing:border-box}.ps-ax{display:flex;gap:4px;align-items:center}.ps-al{display:grid;grid-template-columns:74px minmax(0,2.2fr) minmax(0,1fr) 140px 40px;gap:10px;padding:8px 12px;align-items:end;border-top:1px solid #ece4d6}.ps-ah+.ps-al{border-top:0}.ps-al label{min-width:0}.ps-al label span{display:block;font:700 11.5px Lato,sans-serif;margin-bottom:3px}.ps-as>.ps-add{margin:4px 12px 12px}@media(max-width:1180px){.ps-ah{grid-template-columns:repeat(3,minmax(0,1fr))}.ps-ax{justify-content:flex-end;grid-column:-2/-1}}@media(max-width:700px){.ps-ah{grid-template-columns:repeat(2,minmax(0,1fr))}.ps-ah .w{grid-column:1/-1}.ps-al{grid-template-columns:74px minmax(0,1fr) 40px}.ps-al .l,.ps-al .w{grid-column:1/-1}.ps-al .l{order:2}.ps-al .w{order:3}.ps-al>label:nth-child(4){order:1}.ps-al .ps-x{order:1}}
  table.ps-t{border-collapse:collapse;width:100%}.ps-t th{font:900 10.5px Lato,sans-serif;text-transform:capitalize;text-align:left;padding:6px 12px;background:#111;color:#fff;white-space:nowrap}.ps-t th.c,.ps-t td.c{text-align:center}
  .ps-t td{padding:6px 12px;border-top:1px solid #ece4d6;vertical-align:middle}.ps-t td small{display:block;font-weight:700;font-size:11.5px}.ps-t td b{font-weight:900}
  .ps-ox{overflow-x:auto}.ps-low{color:#b00012;font-weight:900;font-size:12px;white-space:nowrap}
  .ps-bar2{display:flex;gap:10px;align-items:center;padding-right:12px}
  .ps-fact{display:block;padding:7px 0;font-size:13.5px;color:#111}
  .ps-cpy{border-top:1.5px solid #111;padding:9px 14px}.ps-cpy label{display:flex;gap:10px;align-items:center}
  .ps-empty{padding:18px 14px;font-weight:700;text-align:center;background:#fff}
  .ps-fold{background:#fff;border:1px solid #ddd6c9}.ps-fold>summary{list-style:none;cursor:pointer;padding:11px 14px;font:600 19px "EB Garamond",serif}.ps-fold>summary::-webkit-details-marker{display:none}.ps-fold>summary small{font:900 12px Lato,sans-serif;margin-left:8px}.ps-fold[open]>summary .car{transform:rotate(90deg)}
  .ps-specs{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px 14px;padding:0 14px 14px}
  .ps-cw{display:grid;grid-template-columns:260px minmax(0,1fr);gap:18px;align-items:start}
  .ps-cl{background:#fff;border:1px solid #111;display:flex;flex-direction:column}
  .ps-cu{display:flex;flex-direction:column;gap:2px;text-align:left;border:0;border-bottom:1px solid #ece4d6;background:#fff;padding:10px 12px;cursor:pointer;color:#111;font:inherit}.ps-cu b{font:600 17px "EB Garamond",serif}.ps-cu span{font-weight:700;font-size:12px}.ps-cu small{font:900 11px Lato,sans-serif;color:#bd5103}.ps-cu.on{background:#f6ece3;box-shadow:inset 4px 0 0 #bd5103}
  .ps-cg{background:#111;color:#fff;font:900 10.5px Lato,sans-serif;text-transform:capitalize;padding:7px 12px}
  .ps-rt{border-top:1.5px solid #111;padding:10px 12px;display:flex;flex-direction:column;gap:6px;font-weight:700;font-size:12px}.ps-rt b{font:900 10.5px Lato,sans-serif;text-transform:capitalize}.ps-rt label{display:flex;gap:8px;align-items:center;justify-content:space-between}
  .ps-ask{border-top:1px solid #ece4d6;border-left:5px solid #bd5103;padding:10px 12px;display:flex;flex-direction:column;gap:6px;background:#fff}.ps-ask span{font-weight:700;font-size:12px}.ps-ask div{display:flex;gap:6px;flex-wrap:wrap}
  .ps-cd{min-width:0}.ps-cdh{display:flex;align-items:center;gap:10px;margin-bottom:6px}
  .ps-cf{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px}.ps-cf .ps-f{width:150px}.ps-cf .ps-f.w{flex:1;min-width:200px;width:auto}.ps-lk{display:flex;align-items:center}
  .ps-nb{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px}
  .ps-nadd{display:grid;grid-template-columns:170px minmax(0,1fr) auto;gap:8px;margin-bottom:10px}
  .ps-np{font:600 17px "EB Garamond",serif;border-bottom:1.5px solid #111;padding:10px 0 3px}
  .ps-nr{display:grid;grid-template-columns:72px minmax(0,1fr) 110px;gap:10px;padding:9px 0;border-bottom:1px solid #ece4d6;align-items:start}
  .ps-nr .tc{font-weight:900;font-variant-numeric:tabular-nums}.ps-nr .nt small{display:block;font-weight:700;font-size:11.5px;margin-top:2px}
  .ps-nr .rs{margin-top:6px;padding:5px 8px;background:#eef3ee;border-left:3px solid #2e5d39;font-weight:700;font-size:12.5px}.ps-nr .rs b{font-weight:900;margin-right:4px}.ps-nr .rsi{margin-top:6px}
  .ps-fw{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:22px}.ps-fw h3{font:600 19px "EB Garamond",serif;margin:0 0 6px}
  .ps-pr{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:7px 0;border-bottom:1px solid #ece4d6}.ps-pr>b{flex:1;min-width:120px}.ps-ans{flex-basis:100%}.ps-ans summary{cursor:pointer;font-weight:900;font-size:12px;color:#bd5103}.ps-ans .ps-f{margin-top:6px}
  .ps-in.add{margin-top:8px}
  .ps-fq{display:grid;grid-template-columns:20px minmax(0,1fr) auto auto;gap:6px;align-items:center;margin-bottom:6px}.ps-fq .i{font-weight:900}
  .ps-dg td{background:#f6ece3;font-weight:700}.ps-dg .r{float:right;display:inline-flex;gap:8px;align-items:center}
  select.ps-in.st{font-weight:900}select.ps-in.st.s1{background:#111;color:#fff}select.ps-in.st.s2{background:#bd5103;color:#fff}select.ps-in.st.s3{background:#d6ecd9}
  .ps-po{gap:10px 20px;flex-wrap:wrap;justify-content:flex-start!important}.ps-pi{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-top:1px solid #ece4d6}.ps-pi:first-child{border-top:0}
  .ps-ptabs{display:none}
  .ps-prh{display:flex;align-items:baseline;gap:12px;margin-bottom:10px}.ps-prh h1{font:600 22px "EB Garamond",serif;margin:0}.ps-prh b{font:900 11px Lato,sans-serif;text-transform:capitalize}.ps-prh span{font:700 11px Lato,sans-serif;margin-left:auto}
  .ps-ph3{font:600 15px "EB Garamond",serif;margin:12px 0 5px}
  .ps-pt{width:100%;border-collapse:collapse;margin-bottom:10px}.ps-pt th{background:var(--th);color:#fff;font:900 10.5px Lato,sans-serif;text-align:left;padding:5px 7px;border:1px solid var(--th)}.ps-pt td{border:1px solid #d9d2c4;padding:5px 7px;font-size:11px;vertical-align:top}
  .ps-bkr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;border-top:1px solid #ddd6c9;padding:8px 0}.ps-bkr .ps-g2,.ps-bkr .ps-bkc{grid-column:1/-1}.ps-bkr .ps-bkc{justify-self:start}.ps-gr .gs.bad{color:#b00012;font-weight:900}
  .ps-fp .t{font:600 24px "EB Garamond",serif}.ps-fp .s{font:900 11px Lato,sans-serif;text-transform:capitalize;margin-bottom:16px}.ps-fp .nm{display:flex;gap:10px;font-weight:900;margin-bottom:18px}.ps-fp .nm span{flex:1;border-bottom:1px solid #111}
  .ps-fp .q{margin-bottom:14px}.ps-fp .q b{display:block;font-size:12.5px;margin-bottom:4px}.ps-fp .q i{display:block;border-bottom:1px solid #111;height:22px}
  .ps-cs .hd{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid var(--th);padding-bottom:8px;margin-bottom:10px}.ps-cs h1{font:600 24px "EB Garamond",serif;margin:0}.ps-cs .hd>div>b{font:900 11px Lato,sans-serif;letter-spacing:.1em;color:var(--th)}.ps-cs .hd .r{text-align:right;display:flex;flex-direction:column;gap:2px;font-size:12px}
  .ps-cs .g{display:flex;gap:24px;margin-bottom:10px;font-size:12px}.ps-cs .g span{display:block;font:900 9.5px Lato,sans-serif;text-transform:capitalize}.ps-cs .nt{font-size:12px}
  @media (max-width:900px){.ps-tlw.pn{grid-template-columns:minmax(0,1fr)}.ps-pn{position:static}.ps-hw,.ps-fw{grid-template-columns:minmax(0,1fr)}.ps-cw{grid-template-columns:minmax(0,1fr)}}
  @media (max-width:700px){.wrap.ps-on{grid-template-columns:0 1fr auto}.wrap.ps-on .side{overflow:hidden;border:0;padding:0}.wrap.ps-on .main{padding:12px 10px 40px}
    .ps-top h1{font-size:26px}.ps-top .sp{margin-left:0}.ps-fx{flex-wrap:wrap}.ps-ptabs{display:flex;border-bottom:1.5px solid #111;overflow-x:auto}.ps-ptabs button{border:0;background:none;padding:8px 12px;font:900 13px Lato,sans-serif;color:#111;white-space:nowrap}.ps-ptabs button.on{color:#bd5103;box-shadow:inset 0 -3px 0 #bd5103}
    .gw,.gs{display:none}.gn{width:130px}.ps-gov{left:176px}.ps-nadd{grid-template-columns:minmax(0,1fr) auto}.ps-nadd #psTc{grid-column:1/-1}.ps-nr{grid-template-columns:58px minmax(0,1fr)}.ps-nr>.ps-ck{grid-column:2}.ps-cf .ps-f{width:auto;flex:1 1 140px}}`;
  function addCss(){if(document.getElementById('psCss'))return;const s=document.createElement('style');s.id='psCss';s.textContent=css;document.head.appendChild(s)}
  function ptabs(){const P=['Timeline','Hand-off','Cuts','Finishing','Print'];return `<nav class="ps-ptabs">${P.map(p=>`<button type="button" class="${p===page?'on':''}" onclick="go('${p}')">${p}</button>`).join('')}</nav>`}
  {const _r=render;render=function(){
    // a redraw (a save coming back, a teammate's change) keeps the field being typed in
    const ae=document.activeElement;const M0=document.getElementById('main');let keep=null;
    if(ON()&&M0&&ae&&M0.contains(ae)&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&ae.type!=='checkbox'){const L=[...M0.querySelectorAll('input,textarea')].filter(x=>x.getAttribute('aria-label')===ae.getAttribute('aria-label'));keep={l:ae.getAttribute('aria-label'),i:L.indexOf(ae),v:ae.value,s:ae.selectionStart,e:ae.selectionEnd,id:ae.id}}
    _r();{const w=document.querySelector('.wrap');if(w)w.classList.toggle('ps-on',ON())}if(!ON())return;addCss();if(!PAGES[page])page='Timeline';const fn=PAGES[page];const sy=main.scrollTop;const gs=main.querySelector('.ps-gsc');const gx=gs?gs.scrollLeft:null;
    main.innerHTML=`<div class="ps">${ptabs()}${fn()}</div>`;panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';main.scrollTop=sy;
    const g2=main.querySelector('.ps-gsc');if(g2){if(gx!=null)g2.scrollLeft=gx;else{const t=g2.querySelector('.ps-vl');if(t)g2.scrollLeft=Math.max(0,t.offsetLeft-60)}}
    if(keep){const x=keep.id?document.getElementById(keep.id):[...main.querySelectorAll('input,textarea')].filter(y=>y.getAttribute('aria-label')===keep.l)[keep.i];if(x&&!x.disabled){x.value=keep.v;x.focus();try{x.setSelectionRange(keep.s,keep.e)}catch(z){}}}}}

  // ---------- dragging a bar sets a fixed start (listens on the document)
  let dg=null;
  document.addEventListener('pointerdown',ev=>{if(!ON()||page!=='Timeline')return;const b=ev.target.closest&&ev.target.closest('.ps-bar,.ps-hol,.ps-lock');if(!b)return;const R=rec();const s=R.steps.find(x=>x.id===b.dataset.step);if(!s)return;
    if(!canEdit()||(s.lock&&!canLead()))return;ev.preventDefault();const P=plan(R);dg={id:s.id,x:ev.clientX,el:b,left:parseFloat(b.style.left)||0,es:(P.out.get(s.id)||{}).es,ppd:tlZoom==='w'?22:6,moved:false};b.classList.add('drag')});
  document.addEventListener('pointermove',ev=>{if(!dg)return;const dx=ev.clientX-dg.x;if(Math.abs(dx)>3)dg.moved=true;const n=Math.round(dx/dg.ppd);dg.n=n;dg.el.style.left=(dg.left+n*dg.ppd)+'px'});
  document.addEventListener('pointerup',()=>{if(!dg)return;const o=dg;dg=null;o.el.classList.remove('drag');if(!o.moved||!o.n||!o.es){return}
    const R=rec();const s=R.steps.find(x=>x.id===o.id);if(!s)return;const ni=nextW(addD(o.es,o.n),s.wk);
    if(s.lock&&R.lock.on){mut(r=>{r.lock.iso=ni})}else mut(r=>{const x=r.steps.find(y=>y.id===o.id);if(x)x.fix=ni});selStep=o.id;
    window._psDragged=Date.now()});
  document.addEventListener('click',ev=>{if(window._psDragged&&Date.now()-window._psDragged<300&&ev.target.closest&&ev.target.closest('.ps-gr')){ev.stopPropagation();ev.preventDefault()}},true);

  // ---------- Production Timeline + Budget & Books Incoming
  if(window.GroveTL)GroveTL.provide(h=>wh(h,()=>{if(!h.canSee('postsch'))return [];const R=rec(h);if(!R.steps.length&&!R.scr)return [];const P=plan(R);const L=[];const go="GroveShell.tool('postsch','Timeline')";
    for(const s of R.steps){const o=P.out.get(s.id);if(!o||!o.es)continue;if(s.lock)L.push({name:R.lock.on?'Picture locked':'Picture lock',d:o.es,stage:'post',imp:'full',src:'Post Schedule',go});else if(o.d)L.push({name:s.n,d:o.es,d2:o.ef,stage:'post',imp:'desk',src:'Post Schedule',go});
      // a step's bookings: on the Schedule's Calendar too (bk)
      for(const b of s.bk||[]){const w=bkWhen(b,o);if(w.d)L.push({id:'x:bk:'+b.id,name:`${String(b.n||'').trim()||'Booking'} · ${s.n}`,d:w.d,d2:w.d2&&w.d2>w.d?w.d2:null,stage:'post',imp:'meet',bk:1,src:'Post Schedule',go})}}
    if(R.scr)L.push({name:'Final screening',d:R.scr,stage:'post',imp:'full',src:'Post Schedule',go});
    for(const p of list('ppu'))if(p.date&&(+p.st||0)>=1)L.push({name:'Pickup · '+(p.n||''),d:p.date,stage:'post',imp:'shoot',src:'Post Schedule',go:"GroveShell.tool('postsch','Finishing')"});
    for(const x of list('padr'))if(x.date)L.push({name:'ADR · '+(x.actor||''),d:x.date,stage:'post',imp:'meet',src:'Post Schedule',go:"GroveShell.tool('postsch','Finishing')"});return L}));
  function budgetFacts(){const h=H();if(!h||!h.canSee('postsch'))return [];const R=rec();if(!R.steps.length)return [];const P=plan(R);const out=[];const go="GroveShell.tool('postsch','Timeline')";
    const wk=(f)=>{const S=R.steps.filter(f).map(s=>P.out.get(s.id)).filter(o=>o&&o.d);if(!S.length)return null;const a0=S.map(o=>o.es).sort()[0],b0=S.map(o=>o.ef).sort().pop();return Math.ceil((diff(a0,b0)+1)/7)};
    // edit weeks = the picture steps the lock waits on
    const anc=new Set();const by=new Map(R.steps.map(s=>[s.id,s]));const up=id=>{const x=by.get(id);if(!x)return;(x.after||[]).forEach(p=>{if(!anc.has(p)){anc.add(p);up(p)}})};if(P.lk)up(P.lk.id);
    const ed=wk(s=>s.lane==='Picture'&&!s.lock&&(!P.lk||anc.has(s.id)));if(ed)out.push({key:'post.EDWK',from:'Post Schedule',code:'EDWK',what:'Edit weeks (EDWK)',now:ed,go});
    const snd=wk(s=>s.lane==='Sound'||/mix/i.test(s.n));if(snd)out.push({key:'post.SNDWK',from:'Post Schedule',code:'SNDWK',what:'Sound weeks (SNDWK)',now:snd,go});
    const col=R.steps.filter(s=>s.lane==='Color').reduce((n,s)=>n+(+((P.out.get(s.id)||{}).d)||0),0);if(col)out.push({key:'post.COLDAY',from:'Post Schedule',code:'COLDAY',what:'Color days (COLDAY)',now:col,go});
    const all=wk(()=>true);if(all)out.push({key:'post.POST',from:'Post Schedule',code:'POST',what:'Post weeks (POST)',now:all,go});
    const v=list('pvfx').length;if(v)out.push({key:'post.VFXSH',from:'Post Schedule',code:'VFXSH',what:'VFX shots (VFXSH)',now:v,go:"GroveShell.tool('postsch','Finishing')"});
    const pd=new Set(list('ppu').filter(p=>p.date&&(+p.st||0)>=1).map(p=>p.date)).size;if(pd)out.push({key:'post.PICK',from:'Post Schedule',code:'PICK',what:'Pickup days (PICK)',now:pd,go:"GroveShell.tool('postsch','Finishing')"});
    return out}

  // ---------- actions
  const conf=(b)=>{if(b&&!b.dataset.sure){b.dataset.sure=1;b.textContent=b.textContent.length>3?'Delete? Click again':'Sure?';return false}return true};
  if(window.GroveGo&&GroveGo.view)GroveGo.view('postsch','post',()=>({tlZoom,selStep,cutSel,scrSel,noteView}),o=>{({tlZoom=tlZoom,selStep=selStep,cutSel=cutSel,scrSel=scrSel,noteView=noteView}=o)});
  window.GrovePost={rec,plan,addCss,budgetFacts,
    lockIso(h){try{const R=rec(h);if(!R.steps.length)return '';const P=plan(R,h);return P.lock?P.lock.es:''}catch(x){return ''}},
    // Festival Plan's What If on the lock: Keep moves it here, for whoever may move picture lock, and not once it's locked
    canLockTo(){const R=rec();return canLead()&&!R.lock.on&&R.steps.some(s=>s.lock)},
    lockTo(iso){if(!D0(iso)||!GrovePost.canLockTo())return false;const o=rec();const x=o.steps.find(s=>s.lock);x.fix=iso;return put(o)},
    drives(){const R=rec();return R.drives.map(x=>({k:x.k,n:x.n}))},copies(){const n=+rec().copies;return n>0?n:null},need(){return needOf(rec())},cols(){return colsOf(rec()).map(x=>({k:x.k,n:x.n||'Drive'}))},
    sub(h){const R=rec(h);if(!R.steps.length)return 'Timeline · hand-off · cuts';const P=plan(R,h);return R.lock.on?'Picture locked':P.lock&&P.lock.es?`Lock ${md(P.lock.es)}`:'Timeline · hand-off · cuts'},
    due(h){try{return wh(h,()=>{const n=openCount();return n.late+n.notes+n.pu+n.cards})}catch(x){return 0}},open:()=>Object.assign({},openCount()),
    // the same warning on Credits (PD14): picture was unlocked, and the credits and their length are built on it
    lockBar(){const h=H();if(!h||!h.canSee('postsch'))return '';const R=rec();if(R.lock.on||!R.lock.was)return '';addCss();const w=R.lock.was;
      return `<div class="ps-warn"><b>Picture Lock Unlocked</b><span>Was locked ${e(wmd(w.iso))}${w.by?' by '+e(w.by):''}. Unlocked ${e(md(w.un||''))}${w.ub?' by '+e(w.ub):''}.</span><span class="r">${btn('Open Post Schedule',"GroveShell.tool('postsch','Timeline')")}</span></div>`},
    // dates for the Post page's picture (rec 133): cuts, the final screening and the masters
    marks(h){return wh(h,()=>GrovePost._marks(h))},
    _marks(h){const R=rec(h);const out=list('pcut').filter(c=>c.date).map(c=>({n:c.n||'Cut',d:c.date,k:'cut'}));if(R.scr)out.push({n:'Final Screening',d:R.scr,k:'scr'});
      const P=plan(R);for(const s of R.steps)if(/^(final )?masters?$/i.test(String(s.n||'').trim())){const o=P.out.get(s.id);if(o&&o.es)out.push({n:GroveHouse.cap(s.n),d:o.d?o.ef:o.es,k:'master'})}return out},
    // K23: the picked step a day (or a week) earlier or later, without the mouse
    nudge(ev,t){if(t||!ON()||page!=='Timeline'||!selStep||!ev.altKey||ev.metaKey||ev.ctrlKey||!/^Arrow(Left|Right)$/.test(ev.key))return false;const R=rec();const s=R.steps.find(x=>x.id===selStep);if(!s)return false;
      if(!canEdit()){toast('You can view Post Schedule, not change it');return true}if(s.lock&&!canLead()){toast('Only the Producer or the Director moves picture lock');return true}
      const es=(plan(R).out.get(s.id)||{}).es;if(!es)return true;const n=(ev.key==='ArrowRight'?1:-1)*(ev.shiftKey?7:1);const go=n>0?nextW:prevW;const ni=go(addD(es,n),s.wk);
      mut(r=>{if(s.lock&&r.lock.on)r.lock.iso=ni;else{const x=r.steps.find(y=>y.id===s.id);if(x)x.fix=ni}});return true},
    start(t){mut(o=>{o.type=t;o.steps=starter(t)})},
    set(k,v){mut(o=>{if(k==='copies'){const n=parseInt(v,10);o.copies=n>0?n:null}else if(k==='target'){const s=msP(v);if(s===undefined){toast('Type a runtime like 15:00 (min:sec)');return false}o.target=s}else o[k]=v||''})},
    zoom(k){tlZoom=k;render()},fold(L){const F=fold();F[L]=!F[L];setFold(F);render()},foldD(k,shut){const F=fold();if(!!F[k]===!!shut)return;F[k]=!!shut;setFold(F)},
    step(id){selStep=selStep===id&&id?null:id;render()},
    sset(id,k,v){const R=rec();const s=R.steps.find(x=>x.id===id);if(!s)return;if(s.lock&&k!=='n'&&!canLead()){toast('Only the Producer or the Director moves picture lock');return}
      mut(o=>{const x=o.steps.find(y=>y.id===id);if(!x)return false;if(k==='days'){const n=String(v).trim()===''?null:parseInt(v,10);if(n!=null&&(isNaN(n)||n<0)){toast('Type a number of working days');return false}x.days=n}
        else if(k==='fix'){if(x.lock&&o.lock.on){o.lock.iso=v||o.lock.iso;return}x.fix=v||''}else if(k==='wk')x.wk=!!v;else if(k==='n')x.n=String(v).trim()||x.n;else x[k]=v})},
    after(id,p,on){mut(o=>{const x=o.steps.find(y=>y.id===id);if(!x)return false;x.after=(x.after||[]).filter(z=>z!==p);if(on)x.after.push(p)})},
    bkAdd(id){const b='b'+nid();mut(o=>{const x=o.steps.find(y=>y.id===id);if(!x)return false;(x.bk=x.bk||[]).push({id:b,n:'',d:'',d2:''})});setTimeout(()=>{const i=document.querySelector(`input[data-bk="${b}"]`);if(i)i.focus()},60)},
    bkSet(id,b,k,v){mut(o=>{const x=((o.steps.find(y=>y.id===id)||{}).bk||[]).find(z=>z.id===b);if(!x)return false;x[k]=String(v||'').trim();if(x.d&&x.d2&&x.d2<x.d)x[k==='d'?'d2':'d']=x[k]})},
    bkDel(id,b,btn){if(!conf(btn))return;mut(o=>{const x=o.steps.find(y=>y.id===id);if(!x)return false;x.bk=(x.bk||[]).filter(z=>z.id!==b);if(!x.bk.length)delete x.bk})},
    addStep(){const id='s'+nid();mut(o=>{const last=o.steps.filter(s=>!s.lock).slice(-1)[0];o.steps.push({id,n:'New step',lane:'Finish',days:null,after:last?[last.id]:[],fix:'',wk:false,who:'',note:''})});selStep=id},
    sdel(id,b){if(!conf(b))return;mut(o=>{o.steps=o.steps.filter(s=>s.id!==id);o.steps.forEach(s=>s.after=(s.after||[]).filter(z=>z!==id))});selStep=null},
    lock(on,sure){if(!canLead()){toast('Only the Producer or the Director moves picture lock');return}const M=me();
      if(!on&&!sure){unlockAsk=true;render();return}unlockAsk=false;showAff=false;
      mut(o=>{const P=plan(o);const c=P.lock?P.lock.es:today();if(on){o.lock={on:true,iso:today(),by:M.n,at:Date.now(),was:null}}else{o.lock={on:false,iso:'',by:'',at:0,was:{iso:o.lock.iso||c,by:o.lock.by,un:today(),ub:M.n}}}})},
    unAsk(){unlockAsk=false;render()},aff(){showAff=!showAff;render()},
    // Hand-off
    dadd(){mut(o=>{const used=new Set(o.drives.map(x=>x.k));let i=(+o.dkn||0)+1;
      // a third column or later with ticks and no drive was deleted before Dec 27, when keys were still reused
      const old=k=>o.drives.length&&+k.slice(1)>2&&cards(o).some(c=>c.ticks[k]);while(used.has('d'+i)||old('d'+i))i++;const L='ABCDEFGHIJ'[o.drives.length]||String(o.drives.length+1);o.drives.push({id:nid(),k:'d'+i,n:'Drive '+L,who:'',where:'',chk:''})})},
    dset(id,k,v){mut(o=>{const x=o.drives.find(y=>y.id===id);if(!x)return false;x[k]=String(v).trim()})},
    ddel(id,b){if(!conf(b))return;mut(o=>{const x=o.drives.find(y=>y.id===id);if(!x)return false;o.dkn=Math.max(+o.dkn||0,+String(x.k).slice(1)||0);o.drives=o.drives.filter(y=>y.id!==id)})},
    dcheck(){const t=today();mut(o=>{o.drives.forEach(x=>x.chk=t)})},
    ctick(kind,d,cam,n,k){if(window.GroveOnset&&GroveOnset.cardSet)GroveOnset.cardSet(d,kind==='cam'?cam:'',n,k);soon()},
    spec(k,v){mut(o=>{v=String(v).trim();if(!v||v===specAuto(k))delete o.specs[k];else o.specs[k]=v})},
    rx(k,on){mut(o=>{if(on)o.rx[k]=today();else delete o.rx[k]})},
    // Cuts
    cut(id){cutSel=id;scrSel=null;editNote=null;render()},
    cutAdd(bring){if(!canEdit())return;const C=cutsL();const prev=C[C.length-1];
      if(bring===undefined&&prev&&notesOf(prev).some(n=>!n.ad)){ask={prev:prev.id};render();return}
      const id='pcut~'+nid();const notes=bring&&ask?notesOf(getI(ask.prev)||{}).filter(n=>!n.ad).map(n=>{const x=Object.assign({},n,{id:nid(),from:(getI(ask.prev)||{}).n||''});delete x.cm;delete x.rr;return x}):[];
      ask=null;putI(id,'pcut',{n:C.length?'Cut '+(C.length+1):'Assembly',date:today(),rt:null,link:'',seen:'',ord:Date.now(),notes});cutSel=id;scrSel=null;soon()},
    cutDel(id,b){if(!conf(b))return;delI(id);cutSel=null;soon()},
    cset(id,k,v){mutI(id,'pcut',o=>{if(k==='rt'){const s=msP(v);if(s===undefined){toast('Type a runtime like 15:05 (min:sec)');return false}o.rt=s}else o[k]=String(v).trim()})},
    nadd(id){const tcI=document.getElementById('psTc'),ntI=document.getElementById('psNt');const t=ntI?ntI.value.trim():'';if(!t){if(ntI)ntI.focus();return}const tc=msP(tcI?tcI.value:'');if(tc===undefined){toast('Type the time in the cut like 2:14 (min:sec)');return}
      const M=me();const h=H();if(!h||!(canEdit()||h.canTalk('postsch')))return;const o=getI(id);if(!o)return;
      if(canEdit()){(o.notes=o.notes||[]).push({id:nid(),by:M.uid,bn:M.n,at:Date.now(),tc,t,ad:false,rs:'',rb:''});if(!putI(id,'pcut',o))return}
      else{cnOn();if(!h.comments.add('postsch','cut:'+id+':'+(tc??''),t))return}
      // the box is empty for the next one: a second Enter adds nothing
      ntI.value='';if(tcI)tcI.value='';soon();
      setTimeout(()=>{const x=document.getElementById('psNt');if(x)x.focus()},40)},
    nset(id,nidd,k,v){const M=me();
      if(/^cm:/.test(nidd)){const n=notesOf(getI(id)||{}).find(x=>x.id===nidd),C=H().comments;if(!n)return;if(k==='t'){editNote=null;if(n.by===M.uid&&String(v).trim())C.edit(n.cm,String(v).trim());soon();return}if(!canEdit())return;
        if(k==='ad')C.resolve(n.cm,!!v);else if(k==='rs'){v=String(v).trim();let left=!!v;if(!v)for(const r of n.rr){if(r.by===M.uid||H().isOwner())C.remove(r.id).catch(()=>{});else if(r.text)left=true}
          // someone else's response can't be deleted by an editor who isn't an owner: an empty one after it clears it
          if(left)C.add('postsch','cut:'+id+':',v,n.cm)}soon();return}
      mutI(id,'pcut',o=>{const n=(o.notes||[]).find(x=>x.id===nidd);if(!n)return false;if(k==='t'){if(n.by!==M.uid)return false;n.t=String(v).trim()||n.t;editNote=null}else if(k==='ad')n.ad=!!v;else if(k==='rs'){n.rs=String(v).trim();n.rb=n.rs?M.n:''}})},
    noteEd(id){editNote=id;render();if(id)setTimeout(()=>{const x=main.querySelector('.ps-nr .nt input');if(x)x.focus()},30)},
    ndel(id,nidd,b){if(!conf(b))return;const M=me();if(/^cm:/.test(nidd)){const n=notesOf(getI(id)||{}).find(x=>x.id===nidd&&x.by===M.uid);if(n)H().comments.remove(n.cm).catch(()=>{});return}mutI(id,'pcut',o=>{o.notes=(o.notes||[]).filter(n=>!(n.id===nidd&&n.by===M.uid))})},
    nview(k){noteView=k;render()},nopen(v){noteOpen=!!v;render()},
    // screenings
    scr(id){scrSel=id;cutSel=null;render()},
    scrAdd(){if(!canEdit())return;const id='pscr~'+nid();const C=cutsL();putI(id,'pscr',{n:'Feedback screening',date:'',time:null,cut:C.length?C[C.length-1].id:'',ppl:[],q:FQ.map((t,i)=>({id:'q'+i+nid(),t})),name:'opt'});scrSel=id;cutSel=null;soon()},
    scrDel(id,b){if(!conf(b))return;delI(id);scrSel=null;soon()},
    scset(id,k,v){mutI(id,'pscr',o=>{if(k==='time'){const t=tP(v);if(t===undefined){toast('Type a time like 7:00 PM');return false}o.time=t}else o[k]=v})},
    padd(id,v){v=String(v||'').trim();if(!v)return;const p=people().find(x=>x.n.toLowerCase()===v.toLowerCase());mutI(id,'pscr',o=>{(o.ppl=o.ppl||[]).push({id:nid(),n:p?p.n:v,pid:p?p.id:'',inv:true,came:false,ans:{}})});setTimeout(()=>{const x=main.querySelector('.ps-in.add');if(x)x.focus()},40)},
    pset(id,p,k,v){mutI(id,'pscr',o=>{const x=(o.ppl||[]).find(y=>y.id===p);if(!x)return false;x[k]=!!v})},
    pdel(id,p,b){if(!conf(b))return;mutI(id,'pscr',o=>{o.ppl=(o.ppl||[]).filter(y=>y.id!==p)})},
    pans(id,p,q,v){mutI(id,'pscr',o=>{const x=(o.ppl||[]).find(y=>y.id===p);if(!x)return false;x.ans=x.ans||{};x.ans[q]=v})},
    qset(id,q,v){mutI(id,'pscr',o=>{qs(o);const x=(o.q||[]).find(y=>y.id===q);if(!x)return false;x.t=String(v).trim()||x.t})},
    qadd(id){mutI(id,'pscr',o=>{qs(o);(o.q=o.q||[]).push({id:'q'+nid(),t:'New question'})})},
    qdel(id,q){mutI(id,'pscr',o=>{qs(o);o.q=(o.q||[]).filter(y=>y.id!==q)})},
    qmv(id,q,d){mutI(id,'pscr',o=>{qs(o);const i=(o.q||[]).findIndex(y=>y.id===q);const j=i+d;if(i<0||j<0||j>=o.q.length)return false;[o.q[i],o.q[j]]=[o.q[j],o.q[i]]})},
    // Finishing
    iadd(t){if(!canEdit())return;const M=me();const id=t+'~'+nid();const o=t==='ppu'?{n:'',st:0,by:M.uid,bn:M.n,date:'',loc:'',who:[],at:Date.now()}:t==='padr'?{actor:'',av:'',who:'',at:'',date:'',time:null,L:[{id:nid(),sc:'',l:'',why:'',at:''}]}:{shot:'',n:'',who:'',st:'To do',due:''};putI(id,t,o);soon()},
    adrFor(v){if(v===undefined)return list('padr').some(x=>x.id===adrF)?adrF:'';adrF=v;render()},
    lset(id,l,k,v){v=String(v).trim();if(k==='sc')v=v.replace(/^scene\s+/i,'').toUpperCase();lset(id+'|'+l,{[k]:v})},
    ladd(id){const l=nid();mutI(id,'padr',x=>{x.L=adrL(x).map(y=>({...y}));delete x.lines;const p=x.L[x.L.length-1];x.L.push({id:l,sc:p?p.sc:'',l:'',why:'',at:''})});if(window.GrovePick)GrovePick.focus('adrl|'+id+'|'+l,80)},
    ldel(id,l,b){if(!conf(b))return;mutI(id,'padr',x=>{x.L=adrL(x).filter(y=>y.id!==l);delete x.lines})},
    iset(t,id,k,v){mutI(id,t,o=>{if(t==='padr'&&k==='av'){v=String(v).trim();const u=adrAv(Object.assign({},o,{av:''})).auto;o.av=v===u?'':v;return}if(k==='time'){const m=tP(v);if(m===undefined){toast('Type a time like 10:00 AM');return false}o.time=m}else o[k]=v})},
    idel(t,id,b){if(!conf(b))return;delI(id);soon()},
    puset(id,k,v){mutI(id,'ppu',o=>{if(k==='st'){const n=+v;if(n>=1&&(+o.st||0)<1&&!canLead()){toast('Only the Producer or the Director approves a pickup');return false}o.st=n}else o[k]=String(v).trim()})},
    puWho(id,v){mutI(id,'ppu',o=>{o.who=o.who||[];if(typeof v==='number'){o.who.splice(v,1);return}v=String(v||'').trim();if(!v)return false;const p=people().find(x=>x.n.toLowerCase()===v.toLowerCase());if(o.who.some(w=>w.n.toLowerCase()===(p?p.n:v).toLowerCase()))return false;o.who.push({n:p?p.n:v,pid:p?p.id:''})})},
    csSplit(d,on){mut(o=>{o.pcs[d]=Object.assign({},o.pcs[d]||{},{split:!!+on})})},
    cs(d,l){csOpen=d?{d,l:l||null}:null;render()},
    csSet(k,f,v){mut(o=>{const c=o.pcs[k]=Object.assign({},o.pcs[k]||{});if(f==='call'){const t=tP(v);if(t===undefined){toast('Type a time like 8:00 AM');return false}c.call=t}else c[f]=v})},
    csCt(k,w,v){mut(o=>{const c=o.pcs[k]=Object.assign({},o.pcs[k]||{});c.ct=Object.assign({},c.ct||{});const t=tP(v);if(t===undefined){toast('Type a time like 8:00 AM');return false}if(t==null)delete c.ct[w];else c.ct[w]=t})},
    csMove(k,id,dir,d,l){const P=csData(d,l).P.map(p=>p.id);const i=P.indexOf(id),j=i+dir;if(i<0||j<0||j>=P.length)return;[P[i],P[j]]=[P[j],P[i]];mut(o=>{const c=o.pcs[k]=Object.assign({},o.pcs[k]||{});c.ord=P})},
    openShot(id){GroveShell.tool('seq','Shot List');setTimeout(()=>{try{seqSel=id;render()}catch(x){}},60)},
    print(kind,arg){const s=src(kind,arg);if(!s().sel.length){toast('Nothing to print yet');return}GrovePrint.print(s)},
    // tests
    _src:(k,a2)=>src(k,a2)(),_starter:starter,_miles:()=>miles(rec()),_holiday:isHol,_countW:countW};
})();
