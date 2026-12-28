/* The Grove · Pre-Production → Post-Production & Distribution · Festival Plan
   Spec: proposal doc PqxwG9v3dohfbXnmqaMAv2 (approved Dec 12, 7:41–7:47 PM) + mock design/festival v2 (ALL AGREED Dec 13, 1:50 AM).
   Pages: Plan (Timeline · Compare · Map · Early plan) · Festivals · Submissions · Screenings · Print.
   It plans, checks and tracks; it never submits or sends anything. Rule sheets are account level (grove-festlib.js):
   warnings and the suggested fit use only Checked, Read, Last year's and Yours rules, never Unconfirmed.
   Starts in Pre-Production as a light early plan (goal, first targets, runtime target, first deadlines, what to protect),
   carries into Post-Production and Distribution as the full plan. A student film is never limited to student festivals:
   only a festival's own sheet can limit it. Edit access: producers and directors.
   Record (area fest): fsp {
     film:{rt,done,student,focus:[],country,lang,genre,city,school,advisor,grade}, early:{ready,rtT,hold,onl},
     plans:[{id,n,goal (before Dec 22: one goal),goals:['d'|'o'|'m'] ranked,extra:[],lock,online,onlWhere,count,t:[{id,fid,sec,rd:'A'|'B'|'C',yo,dl,nt,fs,fe,fee,my,tag,rc}],
       fp:{prem,q1,q2,q3,save,hold,camp,nosub} (Festival Path, grove-festpath.js)}], cur, last:{k,s} (the newest answer),
     subs:[{id,d,tid,fid,sec,kind,cut,fee,plat,st,by,wv,last,notes,ans,wait,dlv,ey (the edition's year),ask:{f,exit,trade},np (no prize)}], pt:{who,link,pw,pwWho},
     scr:[{id,d,fid,where,city,kind,pub,label}], aw:[{id,fid,d,n,kind,cash,laurel}],
     att:{<fid>:{cov,pass,book:[{id,k:'Travel'|'Hotel'|'Meal or Event'|'',n,pl,w,d,d2,t,te,p,conf,cv,terms}],slots:[{id,d,ar,t,venue,qt,qn,qw}],
       ev:[{id,d,t,te,n,pl,k:'Screening'|'Event',st:'Considering'|'Committed',who}],clash (from before ev),inv:[{id,n,sent}],talk,qa:[{id,q,a}],emb,embBy,embT,mkt}},
     KEPT AS STORED, SHOWN BY THEIR NEW NAMES (Dec 22): st Planned = Not Submitted, Offer = Accepted, Accepted = Screening, Declined = Turned Down;
     rd A / B / C = First Choice / Second Choice / Later; tag Reach / Realistic / Safety = Long Shot / Possible / Likely.
     rep:{kind,who,terms,fests:[]}, bud:{<key>:signature accepted}, den:{<key>:signature denied} } */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const L=()=>window.GroveFestLib;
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
  const mdY=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):''};
  const PATH=()=>window.GroveFestPath;
  const planName=x=>`${x.n}${goalName(x)?' · '+goalName(x):''}`;
  const mdS=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{month:'short',day:'numeric'}):''};
  const addY=(s,n)=>{const d=D0(s);if(!d||!n)return s;d.setFullYear(d.getFullYear()+n);return isoD(d)};
  const money=n=>n==null||isNaN(n)?'':'$'+Math.round(n).toLocaleString('en-US');
  const num=v=>{const n=parseFloat(String(v??'').replace(/[^0-9.\-]/g,''));return isNaN(n)?null:n};
  const safe=(f,d)=>{try{const v=f();return v===undefined?d:v}catch(x){return d}};
  const ON=()=>typeof PROD!=='undefined'&&!!PROD&&!!window.GroveBoard&&GroveBoard.tool()==='fest';
  const lvl=()=>{const h=H();return h?h.level('fest'):'n'};
  const canEdit=()=>['e','o'].includes(lvl());
  const doc=()=>(H()&&H().doc)||{};
  const title=()=>doc().title||(typeof PROD!=='undefined'&&PROD&&PROD.title)||'Untitled';
  const stages=()=>doc().stages||{};
  const fname=l=>typeof groveFile==='function'?groveFile(l):(title()+'_'+l);
  let sure=null;
  function sureMark(){if(!sure||Date.now()-sure.at>=5000)return;const b=[...main.querySelectorAll('button[onclick]')].find(x=>x.getAttribute('onclick')===sure.k);if(b){b.textContent='Sure?';b.classList.add('sure')}}
  function conf(b){if(!b)return true;const k=b.getAttribute('onclick');if(sure&&sure.k===k&&Date.now()-sure.at<5000){sure=null;return true}sure={k,at:Date.now()};b.textContent='Sure?';b.classList.add('sure');setTimeout(()=>{if(sure&&sure.k===k&&Date.now()-sure.at>=5000)sure=null},5200);return false}
  let soonT=0;const soon=()=>{clearTimeout(soonT);soonT=setTimeout(()=>{if(ON())render()},0)};

  // ---------- record
  const BLANK=()=>({film:{},early:{},plans:[],cur:'',subs:[],pt:{},scr:[],aw:[],att:{},rep:{},bud:{},den:{}});
  function rec(h){h=h||H();const r=h&&h.get('fsp');const o=Object.assign(BLANK(),r&&r.d?clone(r.d):{});if(!o.plans.length)o.plans=[{id:'p1',n:'Plan 1',goal:'',lock:'',online:'',onlWhere:'',count:'',t:[]}];if(!o.plans.find(p=>p.id===o.cur))o.cur=o.plans[0].id;return o}
  function put(o){const h=H();if(!h||!canEdit())return false;return h.put('fsp',{t:'fsp',ar:'fest',w:['fest'],d:o})}
  function mut(fn,quiet){if(!canEdit()){toast('You can view the Festival Plan, not change it');return}const o=rec();if(fn(o)===false)return;put(o);if(!quiet)soon()}
  const plan=(o,id)=>o.plans.find(p=>p.id===(id||o.cur))||o.plans[0];
  const tg=(o,id)=>{for(const p of o.plans){const t=p.t.find(x=>x.id===id);if(t)return t}return null};

  // ---------- facts from other tools
  const lockIso=()=>safe(()=>GrovePost.lockIso(H()),'')||((doc().settings||{}).keyDates||{}).lock||'';
  // the picture lock lives in Post Schedule (Settings' key date fills a gap); a plan's old typed lock only fills one after that
  const plock=p=>(p&&p.wl)||lockIso()||(p&&p.lock)||'';
  const cuts=()=>{const h=H();if(!h)return [];return h.all('pcut').map(r=>Object.assign({id:r.id},r.d||{})).filter(c=>!c.x).sort((x,y)=>(x.date||'').localeCompare(y.date||''))};
  const lockRt=()=>{const c=cuts().slice(-1)[0];return c&&c.rt!=null?c.rt:null};
  const isNYU=()=>{const s=doc().settings||{};if('school' in s)return s.school==='NYU';return false};
  function film(o){const f=Object.assign({},o.film);if(f.rt==null)f.rt=lockRt();if(f.student==null)f.student=isNYU();if(!f.school&&isNYU())f.school='NYU';if(!f.country)f.country='USA';if(!f.done)f.done=lockIso();f.focus=f.focus||[];f.genre=GroveDetails.get('genre');if(isNYU())f.advisor=GroveDetails.get('advisor');return f}
  // the three ranked goals, and the ones that can be added under them. A plan saved with one goal reads as a ranking with that goal first
  const G3={d:'Premiere at an Indie Darling',o:'Oscar-Qualifying',m:'Screen at More Than One Major'},GX=[['buyers','Buyers and Sales'],['audience','Audiences'],['local','Home City'],['school','School and Grading']];
  const goalsOf=p=>{const g=Array.isArray(p.goals)&&p.goals.length===3?p.goals.slice():p.goal==='awards'?['o','d','m']:['d','o','m'];return {g,x:Array.isArray(p.extra)?p.extra.slice():GX.some(z=>z[0]===p.goal)?[p.goal]:[],set:!!(p.goals||p.goal)}};
  const goalFit=p=>{if(!p.goals)return p.goal;const G=goalsOf(p);return G.g[0]==='o'?'awards':G.x.includes('local')?'local':'premiere'};
  const goalName=p=>{const G=goalsOf(p);return G.set?G3[G.g[0]]:''};
  const RDN={A:'First Choice',B:'Second Choice',C:'Later'},TAGN={Reach:'Long Shot',Realistic:'Possible',Safety:'Likely'};
  const ROUNDS=RDN;
  const people=()=>safe(()=>GrovePeople.all(),[])||[];
  const pname=p=>p?(p.name||[p.first,p.last].filter(Boolean).join(' ')):'';
  const team=()=>{const L2=[];people().forEach(p=>{const n=pname(p);if(n&&!L2.includes(n))L2.push(n)});return L2};
  const industry=()=>safe(()=>L().industry(),[])||[];
  // an award's laurel (and its line in the press kit): ticked for one that was won until somebody ticks or unticks it here (lz)
  const laurelOn=x=>x.lz?!!x.laurel:!!x.laurel||!/nomination|selection/i.test(x.kind||'Jury win');
  // the film's one record of what happened at a festival. It answers for every plan that has the festival
  function subOf(o,p,t){const S=o.subs||[];let L4=S.filter(s=>s.tid===t.id);if(!L4.length)L4=S.filter(s=>s.fid===t.fid&&(s.sec||'')===(t.sec||''));
    if(!L4.length&&p.t.filter(x=>x.fid===t.fid).length<2)L4=S.filter(s=>s.fid===t.fid);return L4[L4.length-1]||null}

  // ---------- one target, worked out: dates (rolled to the edition that's still ahead), fee, state, why
  const sh=fid=>safe(()=>L().sheet(fid),null);
  function work(o,p,t,ctx){const S=sh(t.fid),sec=L().secNow(t.fid,t.sec);const F=film(o);const lock=plock(p)||'';const now=today();const w={t,S,name:S?L().short(S.name):'Festival',sec:sec||'',rd:t.rd||'B',why:[],ref:false};
    if(!S){w.state='cant';w.why.push('No rule sheet');return w}
    let dls=L().deadlines(t.fid,sec);let yo=0;const S2=subOf(o,p,t);w.sub=S2||null;const ent=S2&&!['Planned',''].includes(S2.st||'Planned');w.ent=!!ent;
    const base=dls.length?dls[dls.length-1].d:(S.dates||{}).start||'';w.by=base?+base.slice(0,4):0;
    if(ent&&S2.ey&&w.by)yo=S2.ey-w.by;
    else if(ent&&S2.d&&dls.length){while(addY(base,yo)<S2.d&&yo<4)yo++}
    else{if(dls.length)while(addY(base,yo)<now&&yo<4)yo++;yo+=(+t.yo||0)}
    w.ey=w.by?w.by+yo:0;if(yo&&!ent)w.ref=true;
    dls=dls.map(x=>Object.assign({},x,{d:addY(x.d,yo),ref:x.ref||yo!==0})).map(x=>Object.assign(x,{fee:T(t.fee)||L().feeFor(t.fid,sec,F.rt,x.d,F.student)||x.fee}));w.dls=dls;w.yo=yo;
    let dl=null;if(t.dl){dl={d:t.dl,label:'Typed',fee:'',ref:false,typed:true}}else if(dls.length){dl=dls.find(x=>!lock||x.d>=lock)||null;if(!dl){w.closed=dls[dls.length-1];dl=w.closed}}
    w.dl=dl;if(dl&&dl.ref)w.ref=true;
    const nt=t.nt?{d:t.nt}:L().notification(t.fid,sec);w.nt=nt?(t.nt||nt.abs?nt.d:addY(nt.d,yo)):'';
    // an answer can't come before its own deadline: last cycle's date moves on a year
    if(nt&&!t.nt){const ld=dls.length?dls[dls.length-1].d:'';let y=0;while(ld&&w.nt<ld&&y++<4)w.nt=addY(w.nt,1);w.ntRef=!!(nt.ref||yo&&!nt.abs||y>0);w.ntAbout=!!nt.about;w.ntLab=nt.lab||''}
    const abs=!!(S.dates||{}).abs;let fs=t.fs||((S.dates||{}).start?abs?S.dates.start:addY(S.dates.start,yo):''),fe=t.fe||((S.dates||{}).end?abs?S.dates.end:addY(S.dates.end,yo):'')||fs;
    w.fsRef=!t.fs&&!!fs&&yo!==0&&!abs;for(let y=0;!t.fs&&fs&&dl&&fs<dl.d&&y<(abs?4:1);y++){fs=addY(fs,1);fe=addY(fe,1);w.ref=true;w.fsRef=true}
    // dates not posted yet: the sheet's note may say when the last one ran
    if(!fs){const m=/(20\d\d) ran (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d+)(?:–(?:(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* )?(\d+))?/.exec((S.dates||{}).note||'');
      if(m){const mo=x=>['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].indexOf(x)+1;fs=`${m[1]}-${p2(mo(m[2]))}-${p2(m[3])}`;fe=m[5]?`${m[1]}-${p2(mo(m[4]||m[2]))}-${p2(m[5])}`:fs;const lim=dl?dl.d:now;let y=0;while(fs<lim&&y++<5){fs=addY(fs,1);fe=addY(fe,1)}w.ref=w.fsRef=true}}
    w.fs=fs;w.fe=fe;
    w.fee=T(t.fee)||(dl&&(L().feeFor(t.fid,sec,F.rt,dl.d,F.student)||dl.fee))||'';const feeGap=(S.gaps||[]).find(g=>g.kind==='fee');w.feeNP=!w.fee;w.feeLab=w.fee||(feeGap&&feeGap.state==='hidden-while-closed'?'Fee hidden':'Not posted');
    // fit (checkable facts) and premiere already spent by what plays before it
    const spent=ctx&&ctx.spentFor?ctx.spentFor(w):[];
    w.fit=L().fit(t.fid,sec,F,{goal:goalFit(p),fs,spent:spent.filter(x=>x.hard).map(x=>x.n),city:F.city});
    // state
    if(S2&&S2.st==='Accepted')w.state='in';else if(S2&&['Rejected','Declined','Withdrawn'].includes(S2.st))w.state='out';
    else if(w.fit.mark==='no')w.state='no';
    else if(w.closed&&!t.dl&&!ent){w.state='closed';w.why.push(`Deadline ${mdS(w.closed.d)} is before the lock · next year: ${new Date(addY(w.closed.d,1)+'T12:00').toLocaleDateString('en-US',{month:'short',year:'numeric'})}`)}
    else if(!dl){w.state='cant';w.why.push('Deadline not posted')}
    else if(w.fit.mark==='wait'){w.state='cant';w.why.push(`${w.fit.wait.replace(/^the /,'').replace(/^./,c=>c.toUpperCase())}${w.feeNP?' and fee':''} not posted`)}
    else w.state='open';
    if(['open','cant'].includes(w.state)){const soft=spent.filter(x=>!x.hard);if(soft.length)w.risk=soft[0].why;
      const on=L().online(t.fid,sec);if(on&&on.no&&p.online&&fs&&p.online<=fe){w.risk=w.risk||`Goes online ${mdS(p.online)} before the festival${on.soft?' · it prefers films not online':''}`}
      const rt=L().runtime(t.fid,sec);if(rt&&!rt.none&&F.rt&&F.rt>rt.cap&&F.rt<=rt.max)w.risk=w.risk||`Over the ${Math.round(rt.cap/60)}-min cap for the main category`;
      if(S2&&S2.st==='Offer'){w.state='offer';w.why.push(`Reply Needed${S2.ans?` by ${mdS(S2.ans)}`:''}${S2.wait?` · waiting on ${L().short(L().nameOf(S2.wait))}`:''}`)}
      else if(w.risk&&w.state==='open'){w.state='risk';w.why.push(w.risk)}}
    if(w.fit.mark==='no')w.why.push(w.fit.why[0]);
    if(!['no','out','closed'].includes(w.state)){w.warn=safe(()=>warns(o,p,t,S,S2),[]);if(w.warn.length){w.why.push(...w.warn);if(w.state==='open')w.state='risk'}}
    // rules that fit no kind, not ticked as read yet
    w.other=(S.rows||[]).filter(r=>r.kind==='other'&&r.state==='read').length;
    return w}
  // PD63: a cut sent after the entry, a second entry, laurels in use, a festival that streams the film further than its rights are cleared.
  // Each says the festival's own words; a rule these words don't settle is never guessed at
  const noLaurels=S=>(S&&S.rows||[]).find(r=>/\bno\b[^.;]*laurels?/i.test(r.value||''));
  function warns(o,p,t,S,S2){const out=[],R=k=>(S.rows||[]).filter(r=>r.kind===k&&r.state!=='un'),q=r=>T(String(r.value||'').split(/;|\. /)[0]).replace(/\.$/,'');
    const sent=(o.subs||[]).filter(s=>s.fid===t.fid&&!['Planned',''].includes(s.st||'Planned')).sort((x,y)=>(x.d||'').localeCompare(y.d||'')),last=sent[sent.length-1];
    {const C=cuts(),n=C[C.length-1],r=R('new cut').find(r=>/no (updated|replacement|later|new)|one version|not (be )?(re-?watch|accept|guarant)|aren.t (reviewed|accepted)|doesn.t promise|can.t re-?enter/i.test(r.value));
      if(r&&n&&last&&T(last.cut)&&T(last.cut).toLowerCase()!==T(n.n).toLowerCase()&&C.some(c=>T(c.n).toLowerCase()===T(last.cut).toLowerCase())&&!['Rejected','Declined','Withdrawn'].includes(last.st))out.push(`Entered with ${last.cut}, and ${n.n} is newer · ${q(r)}`)}
    {const L4=R('one entry'),again=L4.find(r=>/previous|before|only once|resubmi|once per|past edition|considered/i.test(r.value)&&!/more than one film/i.test(r.value)),cat=L4.find(r=>/one (category|competition)|enter one/i.test(r.value));
      if(again&&(sent.length>1||sent.length&&['Rejected','Declined','Withdrawn'].includes(last.st)&&(o.subs||[]).some(s=>s.fid===t.fid&&s!==last&&(s.st||'Planned')==='Planned')))out.push(`Already entered${sent[0].d?' '+mdS(sent[0].d):''} · ${q(again)}`);
      if(cat&&p.t.filter(x=>x.fid===t.fid).length>1)out.push(`More than one section on this plan · ${q(cat)}`)}
    {const r=noLaurels(S),n=(o.aw||[]).filter(x=>x.n&&laurelOn(x)).length;if(r&&n)out.push(`${n} laurel${n===1?'':'s'} in use · ${q(r)}`)}
    {const c=safe(()=>GroveRights.cleared(),null),r=(S.rows||[]).find(r=>r.state!=='un'&&/\bstreams?\b|\bstreamed\b|\bstreaming\b|virtual (screening|edition|program|cinema)|video library/i.test(r.value||''));if(c&&c.scope==='Festivals only'&&r)out.push(`Cleared for festivals only · ${q(r)}`)}
    return out}
  // premiere spending: what plays (or goes online) before this festival, against the region its rule names
  const EU=['France','Germany','Italy','Switzerland','Netherlands','UK','Finland','Poland','Spain','Ireland','Austria','Sweden','Bosnia and Herzegovina','Portugal','Denmark','Estonia'];
  function place(fid,city){const S=sh(fid);return S?{city:S.city||'',co:S.country||'',n:L().short(S.name)}:{city:city||'',co:'USA',n:city||''}}
  function hits(pr,pl,F){if(!pr||pr.none||pr.unk)return false;const r=pr.reg;const home=/usa|united states/i.test(F.country||'USA')?'USA':F.country;
    if(r){if(r.city)return r.city.some(c=>pl.city.includes(c));if(r.st)return new RegExp(', '+r.st+'$').test(pl.city);if(r.co)return r.co.includes(pl.co);return false}
    switch(pr.lvl){case 'World':return true;case 'International':return pl.co!==home;case 'European':return EU.includes(pl.co);case 'North American':return ['USA','Canada','Mexico'].includes(pl.co);case 'U.S.':return pl.co==='USA';default:return false}}
  function ctxFor(o,p){const F=film(o);const W={};const shows=[];
    o.scr.filter(s=>s.pub!=='Invite-only'&&s.d).forEach(s=>shows.push({d:s.d,pl:s.fid?place(s.fid):{city:s.city||s.where||'',co:/,\s*[A-Z]{2}$/.test(s.city||'')?'USA':(s.co||'USA'),n:s.where||s.city},online:s.kind==='Online'}));
    return {spentFor(w){const t=w.t;const pr=L().premiere(t.fid,t.sec);if(!pr||pr.none||pr.unk)return [];const out=[];const my=w.fs||'9999';
      const L2=shows.slice();p.t.forEach(x=>{if(x.id===t.id||x.rd==='C')return;const S=sh(x.fid);if(!S)return;const ww=W[x.id];const d=ww?ww.fs:(x.fs||(S.dates||{}).start||'');if(d&&!(ww&&['out','no','closed'].includes(ww.state)))L2.push({d,pl:place(x.fid),plan:true})});
      if(p.online)L2.push({d:p.online,pl:{city:'Online',co:'*',n:'online'},online:true});
      for(const s of L2){if(!(s.d<my))continue;const hit=s.online?['World','International','North American','U.S.','European'].includes(pr.lvl)&&!pr.reg:hits(pr,s.pl,F);if(!hit)continue;
        const n=s.online?`goes online ${mdS(s.d)}`:`${s.plan?'plays':'played'} ${s.pl.n} first`;out.push({n,fn:s.pl.n,d:s.d,online:!!s.online,plan:!!s.plan,hard:!pr.soft&&!s.plan,why:`${s.plan?'Its acceptance would spend':'Already spent:'} the ${pr.lvl} premiere ${L().short(L().nameOf(t.fid))} asks for (${n})`})}
      return out},W}}
  function worked(o,p){p=p||plan(o);const C=ctxFor(o,p);const pass=()=>p.t.map(t=>C.W[t.id]=work(o,p,t,C));pass();return pass()}

  // ---------- UI helpers
  const btn=(l,on,x)=>`<button type="button" class="fp-btn${x&&x.o?' o':''}${x&&x.s?' s':''}" ${x&&x.dis?'disabled':''} ${x&&x.al?`aria-label="${e(x.al)}"`:''} onclick="${on}">${l}</button>`;
  const top=(h1,right)=>`<div class="fp-top"><h1>${h1}</h1><div class="sp">${right||''}</div></div>`;
  const dis=()=>canEdit()?'':'disabled';
  const inp=(al,v,on,x)=>`<input class="fp-in${x&&x.cls?' '+x.cls:''}" aria-label="${e(al)}" ${x&&x.type?`type="${x.type}"`:''} ${x&&x.list?`list="${x.list}"`:''} ${x&&x.ph?`placeholder="${e(x.ph)}"`:''} value="${e(v??'')}" ${dis()} onchange="${on}">`;
  const sel=(al,v,opts,on,cls)=>`<select class="fp-in${cls?' '+cls:''}" aria-label="${e(al)}" ${dis()} onchange="${on}">${opts.map(x=>{const [k,l]=Array.isArray(x)?x:[x,x];return `<option value="${e(k)}" ${String(v??'')===String(k)?'selected':''}>${e(l)}</option>`}).join('')}</select>`;
  const fl=(l,c,cls)=>`<label class="fp-f${cls?' '+cls:''}"><span>${l}</span>${c}</label>`;
  const fold={};const grp=(key,t,cnt,body,dflt)=>{const op=key in fold?fold[key]:dflt;return `<details class="fp-g" ${op?'open':''} ontoggle="GroveFest.fold(${a(key)},this.open)"><summary><span class="car">›</span><b>${t}</b><span class="cnt">${cnt??''}</span></summary>${body}</details>`};
  const STATE={open:['Open','op'],risk:['At Risk','rk'],closed:['Closed','cl'],cant:['Can’t Check','ck'],no:['Not Eligible','cl'],offer:['Accepted','fq-t fq-p2'],in:['Screening','fq-t fq-p3'],out:['Rejected','fq-t fq-p6']};
  // what the record says, by the names on the path (stored words stay as they were)
  const SUBL={Planned:'Not Submitted',Submitted:'Submitted',Offer:'Accepted',Accepted:'Screening',Declined:'Turned Down',Rejected:'Rejected',Withdrawn:'Withdrawn'},SUBC={Planned:'p0',Submitted:'p1',Offer:'p2',Accepted:'p3',Declined:'p7',Rejected:'p6',Withdrawn:'p7'};
  const subL=st=>SUBL[st||'Planned']||st;
  const stChip=(s,w)=>{const z=w&&w.sub&&['offer','in','out'].includes(s)?[subL(w.sub.st),'fq-t fq-'+SUBC[w.sub.st]]:STATE[s];return `<span class="${/^fq/.test(z[1])?'':'fp-st '}${z[1]}">${z[0]}</span>`};
  const rdChip=r=>`<span class="fp-rd r${r}">${RDN[r]||RDN.B}</span>`;
  const RATE=[['','Suggested'],['strong','Strong fit'],['possible','Possible'],['stretch','Stretch'],['no','Not eligible']];
  const TAGS=[['','Not Set'],...Object.entries(TAGN)];const tagChip=t=>t?`<span class="fq-t fq-${({Reach:'l3',Realistic:'l2',Safety:'l1'})[t]}">${TAGN[t]}</span>`:'';
  const fitOf=w=>w.t.my?{mark:w.t.my,why:['Your rating'],mine:true}:w.fit;
  const mm=s=>{const d=D0(s);return d?d.getFullYear()*12+d.getMonth()+(d.getDate()-1)/31:null};

  let page0='Plan',view='Path',fview='Targets',wi=null,selT=null,pick=false,pickQ='',pickSec={},attF='',prF='',ready=false;
  function needLib(){if(L()&&L().ready())return true;if(L()&&!ready){ready=true;L().load().then(()=>{L().heal();if(ON())render();else try{if(['credits','rights','postsch','deliv'].includes(GroveBoard.tool()))render();else GroveShell.fresh&&GroveShell.fresh()}catch(x){}})}return false}
  
  // ---------- Plan · header, KPIs, what-if
  // what 6320 allows for fees: the account without the lines this tool posted there (accepted fees would raise their own limit)
  const mineCl=r=>/^(fee(:|$)|mkt:)/.test(String(r.cl||''));
  function cap(){return safe(()=>{const x=GroveBB.calc();const t=(GroveBB.LN().A['6320']||[]).filter(r=>!mineCl(r)).reduce((s,r)=>s+(((x.rows||{})[r.id]||{}).t||0),0);return t?Math.round(t*100)/100:null},null)}
  // every fee, once (one line in the Budget): what an entry paid, else what a live target will. A fee in another currency counts by its US dollars
  const usdOf=(fee,usd)=>{const f=T(fee);if(!f||/free|none|no fee/i.test(f))return 0;if(/^[$]?\s?[\d.,]+$/.test(f))return num(f)||0;return num(usd)};const foreign=f=>{f=T(f);return !!f&&/\d/.test(f)&&!/^[$]?\s?[\d.,]+$/.test(f)&&!/free|no fee/i.test(f)};
  function feesOf(o,p,W){let sum=0,miss=0,np=0;const add=(fee,usd)=>{const v=usdOf(fee,usd);if(v==null)miss++;else sum+=v};const done=new Set();
    for(const s of o.subs){if(!s.fid||['Planned',''].includes(s.st||'Planned'))continue;done.add(s.tid);const w=W.find(x=>x.t.id===s.tid)||W.find(x=>x.t.fid===s.fid);if(w)done.add(w.t.id);
      const fee=T(s.fee)||(s.kind==='Invitation'||T(s.wv)?'Free':w&&w.fee||'');if(!fee)np++;else add(fee,s.usd||(w&&w.t.usd))}
    for(const w of W){if(done.has(w.t.id)||w.ent||['out','no','closed'].includes(w.state)||w.t.rd==='C')continue;const s=w.sub;const fee=T(s&&s.fee)||(s&&(s.kind==='Invitation'||T(s.wv))?'Free':w.fee);if(!fee)np++;else add(fee,s&&s.usd||w.t.usd)}
    return {sum:Math.round(sum*100)/100,miss,np}}
  function kpis(o,p,W){const live=W.filter(w=>!['out','no','closed'].includes(w.state)&&w.t.rd!=='C');const fees=live.reduce((s,w)=>s+(num(w.fee)&&/^\$/.test(w.fee)?num(w.fee):0),0);const np=live.filter(w=>w.feeNP).length;const other=live.filter(w=>w.fee&&!/^\$/.test(w.fee)&&!/free/i.test(w.fee)).length;
    return {n:live.length,fees,np,other,cap:cap()}}
  function headHTML(o,p,W,path){const ed=canEdit();const K=path?null:kpis(o,p,W);const pick=PATH()?PATH().saveSel(o,p):'';
    return `<div class="fp-hd${path?' ph':''}">${fl('Plan',`<div class="fp-pl">${sel('Plan',p.id,o.plans.map(x=>[x.id,planName(x)]),`GroveFest.pcur(this.value)`)}${ed?btn('+','GroveFest.padd()',{s:1,al:'Add a plan'}):''}</div>`)}
      ${path?pick:''}
      ${fl('Picture Lock',`<span class="fp-fact">${GroveGo.fact(plock(p)?e(mdY(plock(p))):'Set in Post Schedule',{t:'postsch',p:'Timeline',f:'.ps-lkc',o:{},title:'Post Schedule · Picture lock'})}</span>`)}${fl('Planned Online Release',inp('Online date',p.online,`GroveFest.pset('online',this.value)`,{type:'date'}))}
      ${path?'':`<div class="fp-kpi"><b>${K.n}</b><span>${K.n===1?'Festival':'Festivals'}${p.count?` of ${e(p.count)}`:''}</span>${ed?`<input class="fp-in fp-cnt" aria-label="Target count" placeholder="Target" value="${e(p.count||'')}" onchange="GroveFest.pset('count',this.value)">`:''}</div>`}</div>`}
  // picture lock lives in Post Schedule: Keep moves it there, for whoever may move it
  const lockMine=()=>safe(()=>GrovePost.canLockTo(),false);
  const WIF=[['lock','Picture Lock','date'],['rt','Runtime (min:sec)','text'],['online','Planned Online Release','date'],['drop','Drop a Target','sel']];
  function wifHTML(o,p,W){const ed=canEdit();const k=wi?wi.k:'lock';const W2=wi&&wi.v?whatIf(o,p):null;
    const ctl=k==='drop'?`<select class="fp-in" aria-label="What-if value" onchange="GroveFest.wif('v',this.value)"><option value="">Choose…</option>${W.map(w=>`<option value="${e(w.t.id)}" ${wi&&wi.v===w.t.id?'selected':''}>${e(w.name)}</option>`).join('')}</select>`
      :`<input class="fp-in" aria-label="What-if value" ${k==='rt'?'placeholder="12:48"':''} type="${k==='rt'?'text':'date'}" value="${e(wi&&wi.v||(k==='lock'?plock(p):k==='online'?p.online:k==='rt'?L().mmss(film(o).rt):''))}" onchange="GroveFest.wif('v',this.value)">`;
    return `<div class="fp-wif${W2?' on':''}"><b>What if</b><select class="fp-in" aria-label="What if" onchange="GroveFest.wif('k',this.value)">${WIF.map(([x,l])=>`<option value="${x}" ${k===x?'selected':''}>${l}</option>`).join('')}</select>${ctl}
      ${W2?`<span class="fp-dlt">${e(W2.txt)}</span>${ed?(k==='lock'&&lockIso()&&!lockMine()?btn('Open Post Schedule',"GroveShell.tool('postsch','Timeline')"):btn('Keep','GroveFest.wifKeep()',{o:1})):''}${btn('Discard','GroveFest.wifOff()')}`:''}</div>${W2?`<div class="fp-why">${W2.list.length?W2.list.map(x=>`<div>${e(x)}</div>`).join(''):'No Target Changes'}</div>`:''}`}
  function whatIf(o,p){if(!wi||!wi.v)return null;const o2=clone(o);const p2_=plan(o2,p.id);let post='';
    if(wi.k==='lock'){p2_.wl=wi.v;const pl=lockIso();if(pl&&pl!==wi.v)post=` · Post Schedule lock ${mdS(pl)} → ${mdS(wi.v)}`}
    if(wi.k==='online')p2_.online=wi.v;if(wi.k==='rt'){const m=/^(\d+):(\d\d)$/.exec(T(wi.v));if(m)o2.film.rt=+m[1]*60+ +m[2]}
    if(wi.k==='drop')p2_.t=p2_.t.filter(t=>t.id!==wi.v);
    const A=worked(o,p),B=worked(o2,p2_);const ka=kpis(o,p,A),kb=kpis(o2,p2_,B);const op=X=>X.filter(w=>['open','in','offer'].includes(w.state)).length;
    const chg={};B.forEach(w=>{const x=A.find(y=>y.t.id===w.t.id);if(x&&(x.state!==w.state||x.fs!==w.fs))chg[w.t.id]=x});
    const n1=op(A),n2=op(B),pt=n=>`${n} Open Target${n===1?'':'s'}`;const nm=w=>(STATE[w.state]||[''])[0];
    // what changed, by name: the state it goes to, new dates, or that it's gone
    const list=A.map(x=>{const w=B.find(y=>y.t.id===x.t.id);if(!w)return `${x.name}: Dropped`;const L4=[];if(w.state!==x.state)L4.push(`${nm(x)} → ${nm(w)}`);if(w.fs!==x.fs)L4.push(`${mdS(x.fs)||'No Date'} → ${mdS(w.fs)||'No Date'}`);if((w.dl&&w.dl.d||'')!==(x.dl&&x.dl.d||'')&&w.state===x.state)L4.push(`Deadline ${x.dl?mdS(x.dl.d):'Not Posted'} → ${w.dl?mdS(w.dl.d):'Not Posted'}`);if(T(w.fee)!==T(x.fee))L4.push(`Fee ${x.fee||'Not Posted'} → ${w.fee||'Not Posted'}`);return L4.length?`${x.name}: ${L4.join(', ')}`:''}).filter(Boolean);
    return {txt:`${pt(n1)} → ${pt(n2)} · Fees ${money(ka.fees)} → ${money(kb.fees)}${post}`,list,n:[n1,n2],B,chg}}

  // ---------- Plan · Timeline (lanes grouped by round, deadline order inside)
  function timelineHTML(o,p,W){const W2=wi&&wi.v?whatIf(o,p):null;const WW=W2?W2.B:W;const lock=(W2&&wi.k==='lock'?wi.v:'')||plock(p);const onl=W2&&wi.k==='online'?wi.v:p.online;
    const ds=[today(),lock,onl,...WW.flatMap(w=>[w.dl&&w.dl.d,w.nt,w.fs,w.fe])].filter(Boolean).sort();
    const m0=Math.floor(mm(ds[0])),m1=Math.max(m0+6,Math.floor(mm(ds[ds.length-1]))+1);const span=m1-m0+1;const X=s=>((mm(s)-m0)/span*100).toFixed(2);
    const MO=[];for(let i=0;i<span;i++){const y=Math.floor((m0+i)/12),m=(m0+i)%12;MO.push(new Date(y,m,1).toLocaleDateString('en-US',{month:'short'})+(m===0||i===0?` ’${String(y).slice(2)}`:''))}
    const grid=MO.map((m,i)=>`<span class="fp-gl" style="left:${(i/span*100).toFixed(2)}%"></span>`).join('');
    const ax=`<div class="fp-ax"><div class="fp-ln"></div><div class="fp-tg">${MO.map((m,i)=>`<span style="left:${(i/span*100).toFixed(2)}%">${m}</span>`).join('')}${lock?`<span class="fp-mk" style="left:${X(lock)}%"><b>Lock ${mdS(lock)}</b></span>`:''}${onl?`<span class="fp-mk o" style="left:${X(onl)}%"><b>Online ${mdS(onl)}</b></span>`:''}</div></div>`;
    const lane=w=>{const ch=W2&&W2.chg[w.t.id];const why=w.why.concat(w.state==='open'&&w.fit.mark==='wait'?[]:[]);
      const bar=w.fs?`<span class="fp-fb r${w.t.rd}${w.ref?' ref':''} ${w.state}" style="left:${X(w.fs)}%;width:${Math.max(.9,X(w.fe)-X(w.fs)).toFixed(2)}%" title="${e(w.name)} · ${e(mdS(w.fs))}–${e(mdS(w.fe))}"></span>`:'';
      const ghost=ch&&ch.fs&&ch.fs!==w.fs?`<span class="fp-fb gh" style="left:${X(ch.fs)}%;width:${Math.max(.9,X(ch.fe)-X(ch.fs)).toFixed(2)}%"></span>`:'';
      const dl=w.dl?`<span class="fp-dl${w.dl.ref?' ref':''}" style="left:${X(w.dl.d)}%" title="Deadline ${e(md(w.dl.d))}${w.dl.label?' · '+e(w.dl.label):''}"></span>`:'';
      const nt=w.nt?`<span class="fp-nt" style="left:${X(w.nt)}%" title="Notification ${e(md(w.nt))}"></span>`:'';
      return `<div class="fp-lane${ch?' chg':''}${selT===w.t.id?' on':''}" onclick="GroveFest.tsel(${a(w.t.id)})"><div class="fp-ln"><b>${e(w.name)}</b><span class="fp-sec">${e(w.sec)}</span>${stChip(w.state,w)}</div><div class="fp-tg">${grid}${ghost}${bar}${dl}${nt}</div>${why.length?`<div class="fp-why">${e(why.join(' · '))}${w.state==='closed'&&canEdit()?` <button type="button" class="fp-lk" onclick="event.stopPropagation();GroveFest.tset(${a(w.t.id)},'yo',${(+w.t.yo||0)+1})">Move to next year</button>`:''}</div>`:''}</div>`};
    let h='';for(const rd of ['A','B','C']){const R=WW.filter(w=>w.t.rd===rd).sort((x,y)=>((x.dl&&x.dl.d)||'9').localeCompare((y.dl&&y.dl.d)||'9'));
      const online=rd==='C'&&onl?`<div class="fp-lane"><div class="fp-ln"><b>Online${p.onlWhere?' · '+e(p.onlWhere):''}</b><span class="fp-sec">Public</span></div><div class="fp-tg">${grid}<span class="fp-fb onl" style="left:${X(onl)}%;width:${Math.max(1.2,100-+X(onl)).toFixed(2)}%"></span></div></div>`:'';
      if(!R.length&&!online)continue;h+=`<div class="fp-band b${rd}"><b>${ROUNDS[rd]}</b><span>${R.length+(online?1:0)}</span></div>${R.map(lane).join('')}${online}`}
    const key=`<div class="fp-key"><span><i class="k-dl"></i>Deadline</span><span><i class="k-nt"></i>Notification</span><span><i class="k-a"></i><i class="k-b"></i>Festival</span><span><i class="k-ref"></i>Last year’s dates</span></div>`;
    return key+`<div class="fp-tl">${ax}${h||`<div class="fp-empty">No targets yet. ${canEdit()?`<button type="button" class="fp-lk" onclick="GroveFest.go('Festivals');GroveFest.pickOpen()">+ Target</button>`:''}</div>`}</div>`+awardsRoutes(o)}
  // did this award qualify the film? What she marked decides; an award from before that mark is read from its own words
  const qualif=x=>{if(x.q===true)return true;if(x.q===false)return false;const S=sh(x.fid);return !!(S&&S.oscar&&S.oscar.qualifies)&&/jury|win|grand|best/i.test((x.kind||'')+' '+(x.n||''))&&!/audience|mention|nomination|selection/i.test(x.kind||'')};
  // awards routes: a win at an Oscar-qualifying festival starts the clock (qualifying year ends Sep 30)
  function routes(o){const out=[];o.aw.filter(x=>x.fid&&qualif(x)).forEach(x=>{const S=sh(x.fid);if(!S||!S.oscar||!S.oscar.qualifies||!x.d)return;const d=D0(x.d);const end=new Date(d.getMonth()>=9?d.getFullYear()+1:d.getFullYear(),8,30);
      out.push({x,S,end:isoD(end)})});return out}
  function awardsRoutes(o){const R=routes(o);return grp('ar','Awards Routes',R.length?`${R.length} running`:'',`<div class="fp-pad">${R.map(r=>`<div class="fp-rt"><b>${e(L().short(r.S.name))} · ${e(r.x.n||'Win')}</b><span>Qualifies for the Academy Awards (${e(r.S.oscar.awards||'short film')}) · the qualifying year ends ${e(md(r.end))}</span></div>`).join('')||'<div class="fp-d">No qualifying win yet.</div>'}</div>`,R.length>0)}

  // ---------- Plan · Compare
  function cmpData(o){const C=o.plans.map(p=>{const W=worked(o,p);const K=kpis(o,p,W);const live=W.filter(w=>!['out','no','closed'].includes(w.state)&&w.t.rd!=='C');
      const nts=live.map(w=>w.nt||w.fe).filter(Boolean).sort();const lock=plock(p);const wait=lock&&nts.length?Math.max(0,Math.round(mm(nts[nts.length-1])-mm(lock))):null;
      const closed=p.online?live.filter(w=>w.fs&&w.fs>=p.online&&(L().online(w.t.fid,w.t.sec)||{}).no).length:0;
      const prem=live.map(w=>{const pr=L().premiere(w.t.fid,w.t.sec);return pr&&!pr.none&&!pr.unk&&!pr.soft?`${pr.lvl} at ${w.name}`:''}).filter(Boolean);
      const aw=live.filter(w=>w.S&&w.S.oscar&&w.S.oscar.qualifies).length;const A=live.filter(w=>w.t.rd==='A').sort((x,y)=>(x.fs||'9').localeCompare(y.fs||'9'));const B=live.filter(w=>w.t.rd==='B').sort((x,y)=>(x.fs||'9').localeCompare(y.fs||'9'));
      const best=A[0]?`${A[0].name}${A[0].fs?' in '+new Date(A[0].fs+'T12:00').toLocaleDateString('en-US',{month:'short'}):''}${(A[1]||B[0])?' → '+(A[1]||B[0]).name:''}`:'—';
      const lastA=A.map(w=>w.nt||w.fe).filter(Boolean).sort().pop();const worst=A.length?`Every first choice says no${lastA?' by '+mdS(lastA):''} → ${p.online?'online '+mdS(p.online):'second choices'}`:'—';
      return {p,rows:[K.n,`${money(K.fees)}${K.np?` + ${K.np} not posted`:''}`,wait==null?'—':wait,closed?closed:'None',prem.join(' · ')||'None',aw?`${aw} qualifying festival${aw===1?'':'s'}`:'None',best,worst]}});
    const lab=['Targets','Fees','Months Waiting (Worst Case)','Closed by the Online Release','Premieres Spent','Award Routes','Best Case','Worst Case'];return {C,lab}}
  function compareHTML(o){const {C,lab}=cmpData(o);
    return `<div class="fp-ox"><table class="fp-t fp-cmp"><thead><tr><th></th>${C.map(c=>`<th class="${c.p.id===o.cur?'on':''}"><button type="button" class="fp-ph" onclick="GroveFest.pcur(${a(c.p.id)})">${e(planName(c.p))}</button></th>`).join('')}${canEdit()?`<th><button type="button" class="fp-lk" onclick="GroveFest.padd()">+ Plan</button></th>`:''}</tr></thead>
      <tbody>${lab.map((l,i)=>`<tr><td><b>${l}</b></td>${C.map(c=>`<td>${e(c.rows[i])}</td>`).join('')}${canEdit()?'<td></td>':''}</tr>`).join('')}</tbody></table></div>`}

  // ---------- Plan · Map (real outlines; numbered pins in play order, dashed route, abroad inset, run list)
  let MAP=null,mapLoading=false;
  function mapData(){if(MAP)return MAP;if(!mapLoading){mapLoading=true;fetch('data/festival-map.json').then(r=>r.json()).then(j=>{MAP=j;if(ON())render()}).catch(()=>{mapLoading=false})}return null}
  function mapHTML(o,p,W){const M=mapData();const run=W.filter(w=>w.t.rd!=='C'&&!['out','no'].includes(w.state)).sort((x,y)=>(x.fs||'9').localeCompare(y.fs||'9'));
    let k0=0;const list=`<ol class="fp-run">${run.map(w=>`<li class="r${w.t.rd}${w.fs?'':' nd'}"><span class="n">${w.fs?++k0:'·'}</span><div><b>${e(w.name)}</b><span>${e((w.S&&w.S.city)||'')}${w.fs?' · '+e(mdS(w.fs))+(w.fe&&w.fe!==w.fs?'–'+e(mdS(w.fe)):''):''}</span></div>${stChip(w.state,w)}</li>`).join('')}${p.online?`<li class="rC"><span class="n">→</span><div><b>Online${p.onlWhere?' · '+e(p.onlWhere):''}</b><span>${e(mdS(p.online))}</span></div></li>`:''}</ol>`;
    if(!M)return `<div class="fp-mapw"><div class="fp-mapc"><div class="fp-empty">Loading the map…</div></div>${list}</div>`;
    const ab=run.filter(w=>!M.pts[w.t.fid]&&M.ll[w.t.fid]);
    // abroad inset: equirectangular, fitted to the abroad pins
    const IX=990,IY=330,IW=310,IH=270;let inset='',proj=null;
    if(ab.length){const lo=ab.map(w=>M.ll[w.t.fid][0]),la=ab.map(w=>M.ll[w.t.fid][1]);let x0=Math.min(...lo)-8,x1=Math.max(...lo)+8,y0=Math.min(...la)-6,y1=Math.max(...la)+6;
      const k=Math.cos(((y0+y1)/2)*Math.PI/180);let w0=(x1-x0)*k,h0=y1-y0;const s=Math.min(IW/w0,IH/h0);const cx=(x0+x1)/2,cy=(y0+y1)/2;
      proj=(lon,lat)=>[IX+IW/2+(lon-cx)*k*s,IY+IH/2-(lat-cy)*s];
      const land=M.world.map(r=>'M'+r.map(([x,y])=>proj(x,y).map(v=>v.toFixed(0)).join(',')).join('L')+'Z').join('');
      inset=`<clipPath id="fpClip"><rect x="${IX}" y="${IY}" width="${IW}" height="${IH}"/></clipPath><rect class="ib" x="${IX}" y="${IY}" width="${IW}" height="${IH}"/><path class="land" clip-path="url(#fpClip)" d="${land}"/><text class="it" x="${IX+8}" y="${IY+IH-8}">Abroad</text>`}
    const pos=w=>M.pts[w.t.fid]?M.pts[w.t.fid]:(proj&&M.ll[w.t.fid]?proj(...M.ll[w.t.fid]):null);
    const P=[];run.forEach(w=>{const xy=pos(w);if(!xy)return;let [x,y]=xy;let k=0;while(P.some(q=>Math.hypot(q.xy[0]-x,q.xy[1]-y)<26)&&k<6){y+=26;k++}P.push({w,xy:[x,y],nudge:k})});
    let n=0;P.forEach(q=>{q.i=q.w.fs?n++:null});
    const RP=P.filter(q=>q.i!=null);const route=RP.length>1?`<polyline class="tour" points="${RP.map(x=>x.xy.map(v=>(+v).toFixed(1)).join(',')).join(' ')}"/>`:'';
    const pins=P.map(({w,i,xy})=>{const [x,y]=xy;const right=x<870;return `<g class="mp r${w.t.rd}${i==null?' nd':''}"><circle cx="${x}" cy="${y}" r="13"/><text class="mn" x="${x}" y="${y+4.5}">${i==null?'·':i+1}</text><text class="ml" x="${right?x+18:x-18}" y="${y-2}" text-anchor="${right?'start':'end'}">${e(w.name)}</text>${w.fs?`<text class="md" x="${right?x+18:x-18}" y="${y+14}" text-anchor="${right?'start':'end'}">${e(mdS(w.fs))}${w.fe&&w.fe!==w.fs?'–'+e(mdS(w.fe)):''}</text>`:''}</g>`}).join('');
    const svg=`<svg class="fp-svg" viewBox="0 0 1310 610" role="img" aria-label="Map of the festival run"><path class="land" d="${M.nation}"/><path class="bd" d="${M.states}"/>${inset}${route}${pins}</svg>`;
    return `<div class="fp-mapw"><div class="fp-mapc">${svg}${!P.length?'<div class="fp-mnote">No festivals with a city yet.</div>':''}</div>${list}</div>`}

  // ---------- Plan · Early plan (Pre-Production)
  function capsStrip(){const L2=L().all().filter(S=>S.status==='active');const by={};L2.forEach(S=>{const r=L().runtime(S.id,(S.sections[0]||{}).name);if(!r||r.none)return;const m=Math.round(r.max/60);(by[m]=by[m]||[]).push(L().short(S.name))});
    return Object.keys(by).map(Number).sort((x,y)=>x-y).filter(m=>m>=10&&m<=60).map(m=>`<span class="fp-cap"><b>${m} min</b>${e(by[m].length>4?by[m].slice(0,2).join(' · ')+` · ${by[m].length-2} more`:by[m].join(' · '))}</span>`).join('')}
  function earlyHTML(o,p,W){const F=film(o),E=o.early||{};const ed=canEdit();
    const mus=safe(()=>GroveMusic.scope&&GroveMusic.scope(),null);
    const prot=[['Premiere',inp('Premiere hold',E.hold,`GroveFest.eset('hold',this.value)`,{ph:'e.g. No public screening before the first target'})],['Online',inp('Online rule',E.onl,`GroveFest.eset('onl',this.value)`,{ph:'e.g. Trailer and stills OK · the film stays offline until the plan says'})],
      ['Music licenses',mus?e(mus):`<span>Each piece’s license must cover festival and online use · <button type="button" class="fp-lk" onclick="GroveShell.tool('clear','Music')">Clearances › Music</button></span>`],['Captions and format',`<span><button type="button" class="fp-lk" onclick="GroveShell.tool('deliv','Deliveries')">Delivery Checklist</button></span>`]];
    const tgts=W.slice(0,8);
    return `<div class="fp-g2 fp-box">${fl('First Goal',`<button type="button" class="fp-lk fp-g1" onclick="GroveFestPath.tab('set')">${e(goalName(p)||'Rank Your Goals')}</button>`)}${fl('Ready by',inp('Ready by',E.ready||plock(p),`GroveFest.eset('ready',this.value)`,{type:'date'}))}
      ${fl('Runtime target',inp('Runtime target',E.rtT,`GroveFest.eset('rtT',this.value)`,{ph:'e.g. Under 15 minutes'}))}${fl('Student film',sel('Student film',F.student?'1':'0',[['1','Yes'],['0','No']],`GroveFest.fset('student',this.value==='1')`))}</div>
      <div class="fp-caps">${capsStrip()}</div>
      ${grp('ff','Film facts festivals check',4,`<div class="fp-g2 fp-pad">${fl('Focus tags',inp('Focus tags',(F.focus||[]).join(' · '),`GroveFest.fset('focus',this.value)`,{ph:'e.g. Filmmaker of color · New York story'}))}${fl('Country of production',inp('Country',F.country==='USA'?'United States':F.country,`GroveFest.fset('country',this.value)`))}${fl('Language',inp('Language',F.lang,`GroveFest.fset('lang',this.value)`))}<div class="fp-f"><span>Genre</span>${GroveDetails.line('genre',e)}</div>${fl('Home city',inp('Home city',F.city,`GroveFest.fset('city',this.value)`,{ph:'e.g. New York'}))}</div>`,true)}
      ${grp('pn','Protect now',prot.length,`<table class="fp-t"><tbody>${prot.map(([k,v])=>`<tr><td><b>${k}</b></td><td>${v}</td></tr>`).join('')}</tbody></table>`,true)}
      ${grp('st','Student',5,`<div class="fp-g3 fp-pad">${fl('School',inp('School',F.school,`GroveFest.fset('school',this.value)`))}${isNYU()?`<div class="fp-f"><span>Faculty advisor</span><span class="gdl"><span>${e(F.advisor)}</span><button type="button" class="gdl-b" onclick="GroveShell.tool('clear','Production Book')">Production Book</button></span></div><div class="fp-f"><span>Advisor’s Email</span><span class="gdl"><span>${e(GroveDetails.get('advisorEmail'))}</span><button type="button" class="gdl-b" onclick="GroveShell.tool('clear','Production Book')">Production Book</button></span></div>`:fl('Faculty advisor',inp('Faculty advisor',F.advisor,`GroveFest.fset('advisor',this.value)`))+fl('Advisor’s Email',inp('Advisor’s Email',F.advE,`GroveFest.fset('advE',this.value)`,{type:'email'}))}${fl('Grading date',inp('Grading date',F.grade,`GroveFest.fset('grade',this.value)`,{type:'date'}))}${fl('Graduation Date',inp('Graduation Date',F.grad,`GroveFest.fset('grad',this.value)`,{type:'date'}))}</div>`,!!F.student)}
      ${grp('ft','First targets',tgts.length,`<table class="fp-t"><tbody>${tgts.map(w=>`<tr><td><b>${e(w.name)}</b></td><td>${w.dl?e(mdS(w.dl.d))+(w.dl.ref?' · last year’s':''):'Deadline not posted'}${(()=>{const r=L().runtime(w.t.fid,w.t.sec);return r&&!r.none?` · ${r.under?'under':'up to'} ${Math.round(r.max/60)} min`:''})()}</td><td>${L().fitChip(fitOf(w))}</td></tr>`).join('')||`<tr><td>${ed?`<button type="button" class="fp-lk" onclick="GroveFest.go('Festivals');GroveFest.pickOpen()">+ Target</button>`:'No targets yet.'}</td></tr>`}</tbody></table>`,true)}`}

  function planHTML(){if(!needLib())return top('Plan')+'<div class="fp-empty">Loading festivals…</div>';const o=rec(),p=plan(o);
    const V=['Path','Timeline','Compare','Map','Early Plan'];if(!V.includes(view))view='Path';
    const seg=`<span class="fp-seg">${V.map(v=>`<button type="button" class="${view===v?'on':''}" onclick="GroveFest.view(${a(v)})">${v}</button>`).join('')}</span>`;
    if(view==='Path')return top('Festival Path',seg+PATH().undoBtn())+headHTML(o,p,null,1)+PATH().html(o,p);const W=worked(o,p);if(view==='Early Plan')return top('Early Plan',seg)+earlyHTML(o,p,W);
    let h=top('Plan',seg);if(view==='Compare')return h+compareHTML(o);h+=headHTML(o,p,W);
    if(view==='Map')return h+mapHTML(o,p,W);return h+wifHTML(o,p,W)+timelineHTML(o,p,W)+(selT?panelHTML(o,p,W):'')}

  // ---------- Festivals (this film's targets)
  function filmStrip(o){const F=film(o);const pub=o.scr.filter(s=>s.pub!=='Invite-only'&&s.d&&s.d<=today()).length;
    return `<div class="fp-cf"><span class="fp-cfl">This film</span><b>${F.rt?L().mmss(F.rt):'Runtime not set'}${F.student?' · Student film':''}${F.done?' · Completed '+md(F.done):''}</b><span class="${pub?'':'fp-red'}">${pub?pub+' public screening'+(pub===1?'':'s'):'No public screenings yet'}</span>${canEdit()?`<span class="fp-cfe">${fl('Runtime',`<input class="fp-in" aria-label="Runtime" placeholder="${e(lockRt()!=null?L().mmss(lockRt()):'12:48')}" value="${e(o.film.rt!=null?L().mmss(o.film.rt):'')}" onchange="GroveFest.fset('rt',this.value)">`)}${fl('Completed',inp('Completed',o.film.done||'',`GroveFest.fset('done',this.value)`,{type:'date'}))}</span>`:''}</div>`}
  // Festivals: this film's targets, and its own rule sheets (P13, Dec 21: the sheets live with the film; producers and the director edit them)
  const FV=['Targets','Rule Sheets','Awards'];
  const fseg=()=>`<span class="fp-seg">${FV.map(v=>`<button type="button" class="${fview===v?'on':''}" onclick="GroveFest.fview(${a(v)})">${v}</button>`).join('')}</span>`;
  function festsHTML(){if(!needLib())return top('Festivals',fseg())+'<div class="fp-empty">Loading festivals…</div>';
    if(fview!=='Targets')return top('Festivals',fseg())+`<div class="fp-lib">${L().filmHTML(fview==='Awards'?'Awards':'Festivals')}</div>`;
    const o=rec(),p=plan(o);const W=worked(o,p);const ed=canEdit();
    const mix=L().CATS.map(([k,n])=>`<span class="fp-mix"><b>${W.filter(w=>w.S&&w.S.category===k).length}</b>${n}</span>`).join('');
    const row=w=>{const f=fitOf(w);return `<tr class="fp-r${selT===w.t.id?' on':''}" onclick="GroveFest.tsel(${a(w.t.id)},event)"><td class="fp-e ${['risk','cant','closed','no'].includes(w.state)?'bad':''}"></td><td><b>${e(w.name)}</b><div class="fp-d">${e(w.sec)}</div>${rdChip(w.t.rd)}</td><td>${e(L().catName(w.S&&w.S.category))}</td>
      <td>${L().fitChip(f)}${f.mark==='wait'?`<div class="fp-d">${e(f.why[0])}</div>`:f.mark==='no'?`<div class="fp-d">${e(f.why[0])}</div>`:''}</td><td>${w.t.tag?tagChip(w.t.tag):''}</td><td>${stChip(w.state,w)}</td><td>${w.dl?e(mdS(w.dl.d))+(w.dl.ref?' · last year’s':''):'—'}</td><td>${e(w.feeLab)}</td></tr>`};
    let h=top('Festivals',fseg()+(ed?btn('+ Target','GroveFest.pickOpen()',{o:1}):''))+filmStrip(o)+`<div class="fp-mixr">${mix}</div>`+(pick?pickHTML(o,p):'');
    h+=`<div class="fp-two${selT?' has':''}"><div class="fp-tw"><table class="fp-t fp-tt"><thead><tr><th class="fp-e"></th><th>Festival · Section</th><th>Category</th><th>Suggested Fit</th><th>Chances</th><th>State</th><th>Next Deadline</th><th>Fee</th></tr></thead><tbody>${W.map(row).join('')||`<tr><td></td><td colspan="7" class="fp-empty">No targets yet.</td></tr>`}</tbody></table></div>${selT?panelHTML(o,p,W):''}</div>`;
    return h}
  function pickHTML(o,p){const F=film(o);const q=pickQ.toLowerCase();const have=new Set(p.t.map(t=>t.fid+'|'+L().secNow(t.fid,t.sec)));
    const L2=L().all().filter(S=>S.status==='active'&&!S.removed&&(!q||[S.name,S.city,L().catName(S.category)].join(' ').toLowerCase().includes(q)));
    const R=L2.map(S=>{const sec=pickSec[S.id]||((S.sections[0]||{}).name||'');return {S,sec,f:L().fit(S.id,sec,F,{goal:goalFit(p),city:F.city})}});const ord={strong:0,possible:1,stretch:2,wait:3,no:4};R.sort((x,y)=>ord[x.f.mark]-ord[y.f.mark]||x.S.name.localeCompare(y.S.name));
    return `<div class="fp-pick"><div class="fp-ph2"><input class="fp-in" aria-label="Find a festival" placeholder="Find a festival, city or category" value="${e(pickQ)}" oninput="GroveFest.pickQ(this.value)">${btn('Done','GroveFest.pickOpen()')}</div>
      <div class="fp-pl2"><table class="fp-t"><tbody>${R.map(({S,sec,f})=>`<tr><td><b>${e(S.name)}</b><div class="fp-d">${e(L().catName(S.category))} · ${e(S.city||'')}</div></td><td>${S.sections.length>1?`<select class="fp-in" aria-label="Section of ${e(S.name)}" onchange="GroveFest.pickSec(${a(S.id)},this.value)">${S.sections.map(x=>`<option ${x.name===sec?'selected':''}>${e(x.name)}</option>`).join('')}</select>`:e(sec)}</td><td>${L().fitChip(f)}<div class="fp-d">${e(f.why[0]||'')}</div></td>
        <td>${have.has(S.id+'|'+sec)?'<span class="fp-d">In the plan</span>':['A','B','C'].map(r=>`<button type="button" class="fp-btn s" aria-label="Add ${e(S.name)} to ${RDN[r]}" onclick="GroveFest.tadd(${a(S.id)},${a(sec)},'${r}')">${RDN[r]}</button>`).join(' ')}</td></tr>`).join('')}</tbody></table></div></div>`}
  function panelHTML(o,p,W){const w=W.find(x=>x.t.id===selT);if(!w)return '';const t=w.t,S=w.S;const ed=canEdit();const f=fitOf(w);
    const dlo=[['','Auto · first after the lock'],...(w.dls||[]).map(x=>[x.d,`${x.label||'Deadline'} · ${md(x.d)}${x.fee?' · '+x.fee:''}${x.ref?' · last year’s':''}`])];
    const pb=(al,v,k,x)=>`<input class="fp-in" aria-label="${e(al)}" ${x.type?`type="${x.type}"`:''} ${x.ph?`placeholder="${e(x.ph)}"`:''} value="${e(v??'')}" ${ed&&L().ed()?'':'disabled'} onchange="GroveFestLib.panelSet(${a(t.fid)},${a(w.sec)},'${k}',this.value,${a({d:w.dl&&!w.dl.typed?w.dl.d:'',stu:!!film(o).student,fs:w.fs||'',fe:w.fe||''})})">`;
    const rows=S?S.rows.filter(r=>['runtime','premiere','online','completion','student','prior festivals','exhibition format','screener format'].includes(r.kind)).slice(0,9):[];
    return `<aside class="fp-p"><div class="fp-ph"><b>${e(w.name)}</b><span class="sp"></span>${btn('×','GroveFest.tsel(null)',{al:'Close',s:1})}</div>
      ${S&&S.sections.length>1?fl('Section',sel('Section',w.sec,[...new Set(S.sections.map(x=>x.name).concat(w.sec||[]))],`GroveFest.tset(${a(t.id)},'sec',this.value)`)):''}
      <div class="fp-g2">${fl('Your Choice',sel('Your choice',t.rd,Object.entries(RDN),`GroveFest.tset(${a(t.id)},'rd',this.value)`))}${fl('Chances',sel('Chances',t.tag,TAGS,`GroveFest.tset(${a(t.id)},'tag',this.value)`))}</div>
      ${fl('Deadline',sel('Deadline',t.dl&&!(w.dls||[]).some(x=>x.d===t.dl)?'':t.dl||'',dlo,`GroveFest.tset(${a(t.id)},'dl',this.value)`))}
      ${S?`<div class="fp-fx">${ed&&L().ed()&&L().every()?L().applies('GroveFestLib.panelMove',L().panelScope(t.fid,w.sec),a(t.fid)+','+a(w.sec)):''}<div class="fp-g2">${fl('Notification',pb('Notification',w.nt,'nt',{type:'date'}))}${fl('Entry Fee',pb('Fee',w.fee,'fee',{ph:w.feeLab}))}${foreign(w.fee)?fl('US Dollars',inp('Fee in US dollars',t.usd,`GroveFest.tset(${a(t.id)},'usd',this.value)`,{ph:'$'})):''}${fl('Festival Starts',pb('Festival starts',w.fs,'fs',{type:'date'}))}${fl('Festival Ends',pb('Festival ends',w.fe,'fe',{type:'date'}))}</div>${L().panelVers(t.fid,w.sec)}</div>`:''}
      <div class="fp-fit">${fl('Suggested fit',`<span>${L().fitChip(w.fit)}</span>`)}${fl('Your rating',sel('Your rating',t.my,RATE,`GroveFest.tset(${a(t.id)},'my',this.value)`))}</div>
      <details class="fp-pd"><summary>Why</summary><div class="fp-d">${(f.mine?w.fit.why:f.why).map(x=>`<div>${e(x)}</div>`).join('')||'Nothing posted that limits this film.'}${w.why.map(x=>`<div>${e(x)}</div>`).join('')}${w.other?`<div><button type="button" class="fp-lk" onclick="GroveFest.sheet(${a(t.fid)})">${w.other} Other Rule${w.other===1?'':'s'} to Check</button></div>`:''}</div></details>${matsHTML(S)}
      ${rows.length?`<details class="fp-pd" open><summary>Rules</summary><div class="fp-rl">${rows.map(r=>`<div><span class="fp-k">${e(L().KN(r.kind))}</span> ${e(r.value)} ${L().chip(L().kChip(r))}</div>`).join('')}${(S.gaps||[]).filter(g=>['premiere','online','runtime'].includes(g.kind)).map(g=>`<div><span class="fp-k">${e(L().KN(g.kind))}</span> — ${L().chip(L().gapState(g))}</div>`).join('')}</div><button type="button" class="fp-lk" onclick="GroveFest.sheet(${a(t.fid)})">Open the Rule Sheet</button></details>`:''}
      ${ed?`<div class="fp-pa"><button type="button" class="fp-btn" onclick="GroveFest.tdel(${a(t.id)},this)">Remove Target</button></div>`:''}</aside>`}

  // PD62: what Delivery has ready for this festival, against its own limits
  function matsHTML(S){const M=S&&window.GroveDeliv&&GroveDeliv.forFest?safe(()=>GroveDeliv.forFest(S),null):null;if(!M||!M.length)return '';
    return `<details class="fp-pd"><summary>Materials</summary><div class="fp-rl">${M.map(x=>`<div><span class="fp-k">${e(x.n)}</span> ${GroveGo.fact(e(x.t),x.go)}</div>`).join('')}</div></details>`}

  // ---------- Submissions
  // another view starts at its top (moved before the redraw, so the redraw has nothing to put back)
  const atTop=()=>{const m=document.getElementById('main');if(m)m.scrollTop=0;window.scrollTo(0,0)};
  const SUBST=['Planned','Submitted','Offer','Accepted','Declined','Rejected','Withdrawn'];
  const PLAT=['FilmFreeway','Festival site','Shortfilmdepot','Email','Invitation','Other'];
  function screeningText(o){return o.scr.filter(s=>s.pub!=='Invite-only'&&s.d).sort((x,y)=>x.d.localeCompare(y.d)).map(s=>`${md(s.d)} · ${s.fid?L().nameOf(s.fid):s.where}${s.city&&!s.fid?', '+s.city:''}${s.label?' · '+s.label:''}`).concat(o.aw.filter(x=>x.n).map(x=>`${x.fid?L().short(L().nameOf(x.fid)):''} · ${x.n}`)).join('\n')}
  // rec 129: decision order. Offers by when the answer is due, then what's waiting by when it's heard, planned, screening, and the rest
  const SRK={Offer:0,Submitted:1,Planned:2,Accepted:3,Declined:4,Rejected:4,Withdrawn:4};
  function subsOrder(o){const nt=new Map();for(const s of o.subs){if((s.st||'Planned')!=='Submitted')continue;const t=tg(o,s.tid);const W=t?safe(()=>worked(o,o.plans.find(x=>x.t.includes(t))).find(w=>w.t.id===t.id),null):null;nt.set(s.id,W&&W.nt||'')}
    const key=s=>s.st==='Offer'?s.ans||'9':s.st==='Submitted'?nt.get(s.id)||'9':s.d||'9';const rk=s=>SRK[s.st||'Planned']??2;return o.subs.slice().sort((x,y)=>rk(x)-rk(y)||key(x).localeCompare(key(y))||(x.d||'').localeCompare(y.d||''))}
  // its delivery: a draft waiting in Delivery until someone there confirms it, or the delivery itself
  function dlvLine(s){const r=s.st==='Accepted'?dvd(s):null,st=r?r.st||'':'',on=r?st==='ok':!!s.dlv;if(!on&&!(r&&!st))return '';const see=H().canSee('deliv');
    return `<span class="fp-d">${on?'Delivery':'Delivery Draft'}${see?` · <button type="button" class="fp-lk" onclick="GroveShell.tool('deliv','Deliveries')">${on?'Open':'Confirm in Delivery'}</button>`:on?'':' · Waiting in Delivery'}</span>`}
  function subsHTML(){if(!needLib())return top('Submissions')+'<div class="fp-empty">Loading festivals…</div>';const o=rec(),p=plan(o);const ed=canEdit();const pt=o.pt||{};const C=cuts();const I=industry();
    const fests=[['','Choose…'],...p.t.map(t=>[t.id,`${L().short(L().nameOf(t.fid))}${t.sec?' · '+t.sec:''}`]),...(()=>{const here=new Set(p.t.map(t=>t.fid+'|'+(t.sec||'')));const used=new Set((o.subs||[]).map(z=>z.tid));const seen=new Set();return o.plans.filter(x=>x.id!==p.id).flatMap(x=>x.t.map(t=>[t,x])).filter(([t])=>{const k=t.fid+'|'+(t.sec||'');if(used.has(t.id))return true;if(here.has(k)||seen.has(k))return false;seen.add(k);return true}).map(([t,x])=>[t.id,L().short(L().nameOf(t.fid))+(t.sec?' · '+t.sec:'')+' · '+(x.n||'Another plan')])})()];
    const row=s=>{const rough=/rough|assembly|wip|work in progress/i.test(s.cut||'');const t=tg(o,s.tid);const W=t?worked(o,o.plans.find(x=>x.t.includes(t))).find(w=>w.t.id===t.id):null;
      return `<tr class="fp-r"><td>${inp('Date',s.d,`GroveFest.sset(${a(s.id)},'d',this.value)`,{type:'date'})}</td><td>${sel('Festival',fests.some(z=>z[0]===s.tid)?s.tid:'',s.fid&&!fests.some(z=>z[0]&&z[0]===s.tid)?[['',L().short(L().nameOf(s.fid))],...fests.slice(1)]:fests,`GroveFest.sset(${a(s.id)},'tid',this.value)`)}</td><td>${sel('Kind',s.kind||'Entry',['Entry','Invitation'],`GroveFest.sset(${a(s.id)},'kind',this.value)`)}</td>
        <td>${inp('Cut',s.cut,`GroveFest.sset(${a(s.id)},'cut',this.value)`,{list:'fpCuts'})}${rough?'<div><span class="fp-st rk">Rough cut</span></div>':''}</td><td>${inp('Fee',s.fee,`GroveFest.sset(${a(s.id)},'fee',this.value)`,{ph:W?W.feeLab:''})}${foreign(T(s.fee)||(W&&W.fee))?`<div style="margin-top:4px">${inp('Fee in US dollars',s.usd||(t&&t.usd)||'',`GroveFest.sset(${a(s.id)},'usd',this.value)`,{ph:'US $'})}</div>`:''}</td><td>${sel('Platform',s.plat||'FilmFreeway',PLAT,`GroveFest.sset(${a(s.id)},'plat',this.value)`)}</td>
        <td>${sel('Status',s.st||'Planned',SUBST.map(k=>[k,SUBL[k]]),`GroveFest.sset(${a(s.id)},'st',this.value)`,'fp-ss fq-'+(SUBC[s.st||'Planned']||'p0')).replace('<select ',s.fid?'<select ':'<select disabled title="Pick the Festival First" ')}</td><td>${ed?`<button type="button" class="fp-x" aria-label="Remove entry" onclick="GroveFest.sdel(${a(s.id)},this)">×</button>`:''}</td></tr>
        <tr class="fp-sub2"><td></td><td colspan="7"><div class="fp-g4">${fl('Recommended by',inp('Recommended by',s.by,`GroveFest.sset(${a(s.id)},'by',this.value)`,{list:'fpInd'}))}${fl('Waiver code',inp('Waiver code',s.wv,`GroveFest.sset(${a(s.id)},'wv',this.value)`))}${fl('Last contact',inp('Last contact',s.last,`GroveFest.sset(${a(s.id)},'last',this.value)`,{type:'date'}))}${fl('Notes',inp('Notes',s.notes,`GroveFest.sset(${a(s.id)},'notes',this.value)`))}
          ${s.st==='Offer'?fl('Answer by',inp('Answer by',s.ans,`GroveFest.sset(${a(s.id)},'ans',this.value)`,{type:'date'}))+fl('Waiting on',sel('Waiting on',s.wait,[['','Nothing'],...p.t.filter(x=>x.fid!==s.fid).map(x=>[x.fid,L().short(L().nameOf(x.fid))])],`GroveFest.sset(${a(s.id)},'wait',this.value)`)):''}${dlvLine(s)}</div></td></tr>`};
    const R=o.rep||{};const cl=safe(()=>GroveRights.cleared(),null);
    return top('Submissions',btn('Copy screening history','GroveFest.copyHist()')+(ed?btn('+ Entry','GroveFest.sadd()',{o:1}):''))+
      `<div class="fp-cf"><span class="fp-cfl">Point person</span>${ed?`<input class="fp-in fp-big" aria-label="Point person" list="fpTeam" value="${e(pt.who||'')}" onchange="GroveFest.pt('who',this.value)">`:`<b>${e(pt.who||'—')}</b>`}${fl('Screener link',inp('Screener link',pt.link,`GroveFest.pt('link',this.value)`))}${fl('Password with',inp('Password with',pt.pwWho,`GroveFest.pt('pwWho',this.value)`,{ph:'Who has it'}))}</div>
      <datalist id="fpTeam">${team().map(n=>`<option>${e(n)}</option>`).join('')}</datalist><datalist id="fpInd">${I.map(p2=>`<option>${e(p2.name)}</option>`).join('')}</datalist><datalist id="fpCuts">${C.map(c=>`<option>${e(c.n||c.name||'')}</option>`).join('')}</datalist>
      <div class="fp-ox"><table class="fp-t fp-subs"><thead><tr><th>Date</th><th>Festival · Section</th><th>Kind</th><th>Cut</th><th>Fee</th><th>Platform</th><th>Status</th><th></th></tr></thead><tbody>${subsOrder(o).map(row).join('')||`<tr><td colspan="8" class="fp-empty">No entries yet.</td></tr>`}</tbody></table></div>
      ${grp('rep','Representation',R.kind&&R.kind!=='none'?R.kind:'Optional',`<div class="fp-g3 fp-pad">${fl('Kind',sel('Representation kind',R.kind||'none',[['none','None'],['agent','Sales agent'],['dist','Distributor'],['service','Submission service']],`GroveFest.rep('kind',this.value)`))}${fl('Who',inp('Representative',R.who,`GroveFest.rep('who',this.value)`,{list:'fpInd'}))}${fl('Deal terms',inp('Deal terms',R.terms,`GroveFest.rep('terms',this.value)`))}</div>
        <div class="fp-pad"><span class="fp-d">Festivals they handle</span><div class="fp-cks">${p.t.map(t=>`<label><input type="checkbox" ${dis()} ${(R.fests||[]).includes(t.fid)?'checked':''} onchange="GroveFest.repF(${a(t.fid)},this.checked)">${e(L().short(L().nameOf(t.fid)))}</label>`).join('')||'<span class="fp-d">Add targets first.</span>'}</div>
        ${cl?`<div class="fp-d">Rights cleared for: <b>${e(cl.line||'')}</b> · the deal itself lives in <button type="button" class="fp-lk" onclick="GroveShell.tool('rights','Chain')">Rights &amp; Chain of Title</button></div>`:''}</div>`,false)}`}

  // ---------- Screenings: premiere status, the log, awards & laurels, press log, attending
  // rec 132: one rule. A level is used by the first public showing the submission warnings would count against it (hits, ctxFor)
  const PLV=['World','International','North American','U.S.','New York'];
  const PRL={'New York':{lvl:'Regional',reg:{st:'NY'}}};
  function premStatus(o){const F=film(o);const p=plan(o);const t=today();const S=o.scr.filter(s=>s.pub!=='Invite-only'&&s.d&&s.d<=t).map(s=>({d:s.d,pl:s.fid?place(s.fid):{city:s.city||s.where||'',co:/,\s*[A-Z]{2}$/.test(s.city||'')?'USA':(s.co||'USA'),n:s.where||s.city||s.kind||'Screening'},online:s.kind==='Online'}));
    if(p.online&&p.online<=t)S.push({d:p.online,pl:{city:'Online',co:'*',n:'Online'},online:true});S.sort((x,y)=>x.d.localeCompare(y.d));
    const spent={},by={};for(const l of PLV){const pr=PRL[l]||{lvl:l};const s=S.find(x=>x.online?!pr.reg:hits(pr,x.pl,F));spent[l]=!!s;by[l]=s?s.online?'Online':s.pl.n:''}
    const cities=[...new Set(S.filter(s=>!s.online).map(s=>s.pl.city).filter(Boolean).map(c=>c.replace(/,\s*[A-Z]{2}$/,'')))].filter(c=>c!=='New York');return {spent,by,cities}}
  function scrHTML(){if(!needLib())return top('Screenings')+'<div class="fp-empty">Loading festivals…</div>';const o=rec(),p=plan(o);const ed=canEdit();const P=premStatus(o);
    const fopts=[['','Typed place'],...[...new Set(o.plans.flatMap(x=>x.t.map(t=>t.fid)))].map(f=>[f,L().short(L().nameOf(f))])];
    const row=s=>`<tr class="fp-r"><td>${inp('Date',s.d,`GroveFest.cset(${a(s.id)},'d',this.value)`,{type:'date'})}</td><td><div class="fp-wh">${sel('Festival',s.fid,fopts,`GroveFest.cset(${a(s.id)},'fid',this.value)`)}${s.fid?'':inp('Where',s.where,`GroveFest.cset(${a(s.id)},'where',this.value)`,{ph:'Where'})+inp('City',s.city,`GroveFest.cset(${a(s.id)},'city',this.value)`,{ph:'City, ST'})}</div></td>
      <td>${sel('Kind',s.kind||'Festival',['Festival','School','Work in progress','Market','Online','Theatrical','Other'],`GroveFest.cset(${a(s.id)},'kind',this.value)`)}</td><td>${sel('Public or invite-only',s.pub||'Public',['Public','Invite-only'],`GroveFest.cset(${a(s.id)},'pub',this.value)`)}</td>
      <td>${inp('Premiere label',s.label,`GroveFest.cset(${a(s.id)},'label',this.value)`,{ph:'e.g. New York Premiere'})}</td><td>${ed?`<button type="button" class="fp-x" aria-label="Remove screening" onclick="GroveFest.cdel(${a(s.id)},this)">×</button>`:''}</td></tr>`;
    // the final or class screening has its home in the Post Schedule; the same date typed here as a School screening is that one
    const fin=safe(()=>GrovePost.rec().scr,'');const finRow=fin&&!o.scr.some(s=>s.d===fin&&s.kind==='School')?`<tr class="fp-r"><td>${e(md(fin))}</td><td>Final screening</td><td>School</td><td></td><td></td><td><button type="button" class="fp-lk" onclick="GroveShell.tool('postsch','Timeline')">Post Schedule</button></td></tr>`:'';
    const aw=x=>`<tr class="fp-r"><td>${sel('Festival',x.fid,fopts,`GroveFest.aset(${a(x.id)},'fid',this.value)`)}</td><td>${inp('Award',x.n,`GroveFest.aset(${a(x.id)},'n',this.value)`,{ph:'Best Short'})}</td><td>${sel('Award kind',x.kind||'Jury win',['Jury win','Audience award','Honorable mention','Nomination','Official selection'],`GroveFest.aset(${a(x.id)},'kind',this.value)`)}</td>
      <td>${inp('Date',x.d,`GroveFest.aset(${a(x.id)},'d',this.value)`,{type:'date'})}</td><td>${inp('Cash prize',x.cash,`GroveFest.aset(${a(x.id)},'cash',this.value)`,{ph:'$'})}${num(x.cash)?'<div class="fp-d">→ Budget &amp; Books Incoming</div>':''}</td><td>${(()=>{const S=sh(x.fid);return S&&S.oscar&&S.oscar.qualifies||x.q?`<label class="fp-ck"><input type="checkbox" aria-label="Awards qualifying" ${dis()} ${qualif(x)?'checked':''} onchange="GroveFest.aset(${a(x.id)},'q',this.checked)">Awards Qualifying</label>`:''})()}</td><td><label class="fp-ck"><input type="checkbox" ${dis()} ${laurelOn(x)?'checked':''} onchange="GroveFest.aset(${a(x.id)},'laurel',this.checked)">Use laurel</label></td><td>${ed?`<button type="button" class="fp-x" aria-label="Remove award" onclick="GroveFest.adel(${a(x.id)},this)">×</button>`:''}</td></tr>`;
    const clips=safe(()=>GroveDeliv.pressKit().clips,[])||[];
    const acc=[...new Set(o.subs.filter(s=>s.st==='Accepted'&&s.fid).map(s=>s.fid))];if(!acc.includes(attF))attF=acc[0]||'';
    return top('Screenings',ed?btn('+ Screening','GroveFest.cadd()',{o:1}):'')+
      `<div class="fp-cf"><span class="fp-cfl">Premiere status</span>${PLV.map(l=>`<span class="fp-pv${P.spent[l]?' sp':''}" title="${P.spent[l]?'Used':'Available'}">${l} · ${P.spent[l]?`Used${P.by[l]?` by ${e(P.by[l])}`:''}`:'Available'}</span>`).join('')}${P.cities.map(c=>`<span class="fp-pv sp">${e(c)}</span>`).join('')}</div>
      <div class="fp-ox"><table class="fp-t"><thead><tr><th>Date</th><th>Where</th><th>Kind</th><th>Public / Invite-Only</th><th>Label</th><th></th></tr></thead><tbody>${o.scr.slice().sort((x,y)=>(x.d||'').localeCompare(y.d||'')).map(row).join('')+finRow||`<tr><td colspan="6" class="fp-empty">No screenings yet.</td></tr>`}</tbody></table></div>
      ${grp('aw','Awards & laurels',o.aw.length||'',`<div class="fp-ox"><table class="fp-t"><tbody>${o.aw.map(aw).join('')}</tbody></table></div>${ed?`<div class="fp-pad">${btn('+ Award','GroveFest.aadd()',{s:1})}</div>`:''}`,o.aw.length>0)}
      ${grp('pl','Press log',clips.length||'',`<div class="fp-pad">${clips.map(c=>`<div class="fp-cl"><b>${e(c.o||'')}</b><span>${e(c.q||'')}</span><span class="fp-d">${e(md(c.d))}</span><span class="fp-ck">${window.GroveGo?GroveGo.fact(c.ok?'Cleared to use':'Not cleared yet',{t:'deliv',p:'Press Kit',f:`input[data-clid="${c.id}"]`,title:'Cleared to use · Delivery'}):(c.ok?'Cleared to use':'Not cleared yet')}</span></div>`).join('')||''}<div><button type="button" class="fp-lk" onclick="GroveShell.tool('deliv','Press Kit')">Open the press kit</button></div></div>`,false)}
      ${grp('at','Attending',acc.length?L().short(L().nameOf(attF)):'',acc.length?attHTML(o,acc):'<div class="fp-pad fp-d">No Screening Confirmed Yet</div>',false)}`}
  // ---------- Attending one festival
  let ordr={};
  const AT0=()=>({book:[],slots:[],ev:[],inv:[],qa:[]});
  const att=(o,f)=>Object.assign(AT0(),o.att[f]||{});
  // clock times are kept the way she reads them: 7:30 PM. "7pm", "7:30" and "19:30" all become that
  const t12=s=>{const m=/^(\d{1,2})(?::(\d\d))?\s*([ap])?\.?m?\.?$/i.exec(T(s));if(!m||(!m[2]&&!m[3])||+m[1]>23)return T(s);let h=+m[1];const ap=m[3]?m[3].toUpperCase()+'M':(h>=12?'PM':'AM');if(h>12)h-=12;if(h===0)h=12;return `${h}:${m[2]||'00'} ${ap}`};
  const mins=s=>{const m=/^(\d+):(\d\d) ([AP])M$/.exec(t12(s));return m?(+m[1]%12+(m[3]==='P'?12:0))*60+ +m[2]:null};
  const byT=(x,y)=>(x.d||'9').localeCompare(y.d||'9')||(mins(x.t)??-1)-(mins(y.t)??-1);
  // a meal or event booked ahead is a commitment too, typed once: in Bookings
  const booked=A=>A.book.filter(b=>b.k==='Meal or Event'&&b.d&&!A.ev.some(v=>v.d===b.d&&t12(v.t)===t12(b.t)&&T(v.t))).map(b=>({id:b.id,d:b.d,t:b.t,te:b.te,n:T(b.w)||T(b.n),pl:T(b.w)?T(b.n):T(b.pl),who:''}));
  // two commitments at one time, unless different people are going: {row id: [what it overlaps]}
  function overlaps(o,f){const A=att(o,f),rt=Math.ceil((film(o).rt||0)/60);const I=[];const add=(id,d,a1,z,n,who)=>{if(d&&a1!=null)I.push({id,d,a:a1,z:Math.max(a1+1,z||0),n,who:T(who).toLowerCase().split(/\s*(?:,|&|\band\b)\s*/).filter(Boolean)})};
    A.slots.forEach(s=>{const t=mins(s.t);add(s.id,s.d,mins(s.ar)??t,t!=null?t+rt:0,'Screening','');if(T(s.qt))add(s.id,s.d,mins(s.qt),0,'Post-Screening Q&A',s.qw)});
    A.ev.filter(v=>v.st==='Committed').concat(booked(A)).forEach(v=>add(v.id,v.d,mins(v.t),mins(v.te),T(v.n)||'Event',v.who));
    const out={};I.forEach((x,i)=>I.slice(i+1).forEach(y=>{if(x.id===y.id||x.d!==y.d||x.a>=y.z||y.a>=x.z)return;if(x.who.length&&y.who.length&&!x.who.some(w=>y.who.includes(w)))return;[[x,y],[y,x]].forEach(([p,q])=>{const L4=out[p.id]=out[p.id]||[];if(!L4.includes(q.n))L4.push(q.n)})}));return out}
  const BK={'Travel':[['n','Name'],['conf','Confirmation'],['d','Date','date'],['t','Departs'],['te','Arrives'],['cv','Covered by Festival'],['terms','Cancellation Terms']],
    'Hotel':[['n','Hotel'],['pl','Neighborhood or City'],['d','Check-in Date','date'],['d2','Check-out Date','date'],['t','Check-in Time'],['conf','Confirmation'],['cv','Nights Covered by Festival'],['terms','Cancellation Terms']],
    'Meal or Event':[['n','Place'],['pl','Neighborhood or City'],['w','Occasion'],['d','Date','date'],['t','Starts'],['te','Ends'],['p','Party Size'],['conf','Confirmation'],['cv','Covered by Festival'],['terms','Cancellation Terms']],
    '':[['n','Booking'],['conf','Confirmation'],['terms','Cancellation Terms']]};
  function attHTML(o,acc){const A=att(o,attF),f=attF,ed=canEdit(),OV=overlaps(o,f);
    const cell=(k,i,x)=>([c,lab,ty])=>{const on=`GroveFest.atl(${a(f)},'${k}',${i},'${c}',this.value)`;return fl(lab.replace('&','&amp;'),Array.isArray(ty)?sel(lab,x[c]||ty[0],ty,on):inp(lab,x[c],on,{type:ty==='date'?ty:'',list:ty==='who'?'fpWho':''}))};
    const item=(k,x,i,cols)=>`<div class="fp-it"><div class="fp-ig fp-i-${k}">${cols.map(cell(k,i,x)).join('')}</div>${ed?`<button type="button" class="fp-x" aria-label="Remove" onclick="GroveFest.atl(${a(f)},'${k}','del',${i})">×</button>`:''}${OV[x.id]?`<div class="fp-ov" role="alert">Overlaps ${e(OV[x.id].join(', '))}</div>`:''}</div>`;
    // in date order when the page opens; a row stays where it is while it's being typed
    const rows=k=>{const key=f+k,I=ordr[key]=ordr[key]||A[k].slice().sort((p,q)=>p.d||q.d?byT(p,q):0).map(x=>x.id);A[k].forEach(x=>{if(!I.includes(x.id))I.push(x.id)});return I.map(id=>A[k].findIndex(x=>x.id===id)).filter(i=>i>=0).map(i=>[A[k][i],i])};
    const list=(k,add,cols)=>`<div class="fp-pad">${rows(k).map(([x,i])=>item(k,x,i,typeof cols==='function'?cols(x):cols)).join('')}${ed?`<div>${btn('+ '+add,`GroveFest.atl(${a(f)},'${k}','add')`,{s:1})}</div>`:''}</div>`;
    const area=(lab,k)=>fl(lab,`<textarea class="fp-in" aria-label="${lab}" rows="3" ${dis()} onchange="GroveFest.at(${a(f)},'${k}',this.value)">${e(A[k]||'')}</textarea>`);
    const ov=k=>A[k].some(x=>OV[x.id])?`${A[k].length} · <span class="fp-ov">Overlap</span>`:A[k].length||'';
    return `<div class="fp-pad fp-at">${acc.length>1?fl('Festival',sel('Attending which festival',f,acc.map(x=>[x,L().short(L().nameOf(x))]),'GroveFest.attF(this.value)')):''}<datalist id="fpWho">${team().map(n=>`<option value="${e(n)}">`).join('')}</datalist>
      <div class="fp-g3">${fl('Passes',inp('Passes',A.pass,`GroveFest.at(${a(f)},'pass',this.value)`))}${fl('What the Festival Covers',inp('What the festival covers',A.cov,`GroveFest.at(${a(f)},'cov',this.value)`))}${fl('Festival Marketing Allow',inp('Festival marketing Allow',A.mkt,`GroveFest.at(${a(f)},'mkt',this.value)`,{ph:'$'}))}</div>
      ${grp('at-slots','Your Screenings',ov('slots'),list('slots','Screening',[['d','Date','date'],['ar','Arrival Time'],['t','Screening Time'],['venue','Theater'],['qt','Q&A Time'],['qn','Q&A Details'],['qw','Q&A Attendees','who']]),true)}
      ${grp('at-ev','Festival Screenings and Events',ov('ev'),list('ev','Screening or Event',[['d','Date','date'],['t','Starts'],['te','Ends'],['n','Name'],['pl','Place'],['k','Type',['Event','Screening']],['st','Plan',['Considering','Committed']],['who','Attendees','who']])+(T(A.clash)?`<div class="fp-pad">${fl('Clashing Events',inp('Clashing events',A.clash,`GroveFest.at(${a(f)},'clash',this.value)`))}</div>`:''),true)}
      ${grp('at-book','Bookings',ov('book'),list('book','Booking',x=>[['k','Type',BK[x.k]&&x.k?['Travel','Hotel','Meal or Event']:['','Travel','Hotel','Meal or Event']],...(BK[x.k]||BK[''])]),false)}
      ${grp('at-talk','Talking Points and Questions',A.qa.length||'',`<div class="fp-pad">${area('Talking Points','talk')}</div>`+list('qa','Question',[['q','Question'],['a','Answer']]),false)}
      ${grp('at-emb','Embargo',A.emb?e(mdS(A.emb)):'',`<div class="fp-pad"><div class="fp-g2">${fl('Embargo Until',inp('Embargo until',A.emb,`GroveFest.at(${a(f)},'emb',this.value)`,{type:'date'}))}${fl('Set By',sel('Embargo set by',A.embBy||'',['','Festival','Distributor','Sales Agent','Publicist','Production'],`GroveFest.at(${a(f)},'embBy',this.value)`))}</div>${area('News to Keep Private','embT')}</div>`,false)}
      ${grp('at-inv','Invite List',A.inv.length||'',list('inv','Guest',[['n','Name'],['sent','Sent','date']]),false)}
      <div>${btn('Screening Plan',`GroveFest.print('sp',${a(f)})`,{s:1})} ${btn('Stickers',`GroveFest.print('stk',${a(f)})`,{s:1})}</div></div>`}

  // ---------- Print
  function printHTML(){if(!needLib())return top('Print')+'<div class="fp-empty">Loading festivals…</div>';const o=rec(),p=plan(o);const acc=[...new Set(o.subs.filter(s=>s.st==='Accepted'&&s.fid).map(s=>s.fid))];
    const row=(n,d,b)=>`<div class="fp-pi"><div><b>${n}</b><div class="fp-d">${d}</div></div><div class="fp-pb">${b}</div></div>`;
    if(!p.t.find(t=>t.fid===prF))prF=(p.t[0]||{}).fid||'';
    return top('Print',GroveHouse.toggles())+`<div class="fp-card2">${row('Festival Path','The next move, your goals and the next two answers',btn('PDF',"GroveFest.print('path')"))}${row('Festival Plan','Conflicts to settle, deadlines and fees by choice',btn('PDF',"GroveFest.print('plan')"))}
      ${row('Rule sheet beside the film',`One festival’s rules beside this film’s facts ${p.t.length?sel('Which festival',prF,p.t.map(t=>[t.fid,L().short(L().nameOf(t.fid))]),'GroveFest.prF(this.value)','fp-psel'):''}`,btn('PDF',`GroveFest.print('rs')`,{dis:!p.t.length}))}
      ${row('Submissions log','Entries with fees, cut and result',btn('PDF',"GroveFest.print('subs')"))}
      ${row('Screening Plan','Itinerary, bookings, talking points and questions',acc.length?acc.map(f=>btn(e(L().short(L().nameOf(f))),`GroveFest.print('sp',${a(f)})`,{s:1})).join(' '):'<span class="fp-d">Once Screening Is Confirmed</span>')}
      ${row('Stickers','Title, festival, premiere label, date, 12-hour time, venue',acc.length?acc.map(f=>btn(e(L().short(L().nameOf(f))),`GroveFest.print('stk',${a(f)})`,{s:1})).join(' '):'<span class="fp-d">Once Screening Is Confirmed</span>')}</div>`}
  
  const lc=s=>{s=T(s);return /^[A-Z][a-z]/.test(s)?s[0].toLowerCase()+s.slice(1):s};
  const mdS0=mdS;
  const rng=(x,z)=>{const p=D0(x),q=D0(z);return !p?'':!q||x===z?mdS(x):p.getMonth()===q.getMonth()&&p.getFullYear()===q.getFullYear()?`${mdS(x)} to ${q.getDate()}`:`${mdS(x)} to ${mdS(z)}`};
  const rng0=rng;
  // what has to be settled between the festivals on the target list, worked out from the targets themselves
  function conflicts(o,p,W,yr){const y1=d=>d.slice(0,4)>yr?', '+d.slice(0,4):'',mdS=s=>mdS0(s)+y1(s),rng=(x,z)=>rng0(x,z)+y1(z||x);const O=[],n=w=>({b:w.name}),c=ctxFor(o,p);W.forEach(w=>c.W[w.t.id]=w);W=W.filter(w=>!['out','no','closed'].includes(w.state));const AB=W.filter(w=>w.t.rd!=='C');
    AB.forEach(w=>{const H2=c.spentFor(w).filter(x=>!x.online&&x.d);if(!H2.length)return;const pr=L().premiere(w.t.fid,w.t.sec),done=H2.filter(x=>!x.plan),pl=H2.filter(x=>x.plan).sort((x,y)=>x.d.localeCompare(y.d));
      const each=L3=>L3.flatMap((x,i)=>[i?' or ':'',{b:x.fn},` first, on ${mdS(x.d)},`]);
      O.push(['Premiere Eligibility',[n(w),` asks for the ${pr.lvl} premiere. `,...(done.length?['The film already played ',{b:done[0].fn},` on ${mdS(done[0].d)}.`]:pl.length>2?[`${pl.length} first and second choices play before it, and any of them would use it up. The first is `,{b:pl[0].fn},`, on ${mdS(pl[0].d)}.`]:['Playing ',...each(pl),' would use it up.'])]])});
    const K=[];AB.filter(w=>w.fs).sort((x,y)=>x.fs.localeCompare(y.fs)).forEach(w=>{const k=K[K.length-1],z=w.fe||w.fs;if(k&&w.fs<=k.z){k.L.push(w);if(z>k.z)k.z=z}else K.push({L:[w],z})});
    K.filter(k=>k.L.length>1).forEach(k=>{const N=k.L.length;O.push(['Overlapping Dates',[...k.L.flatMap((w,i)=>[i?(i===N-1?' and ':', '):'',n(w),` (${rng(w.fs,w.fe)})`]),' share some of the same days.']])});
    W.filter(w=>w.t.rd==='C'&&w.dl&&!entered(w)).forEach(w=>{const P=AB.filter(x=>x.nt&&x.nt>w.dl.d&&x.state!=='in').sort((x,y)=>y.nt.localeCompare(x.nt));if(!P.length)return;
      O.push(['Late Notification',[n(w),` closes ${mdS(w.dl.d)}, before `,...(P.length<3?P.slice().reverse().flatMap((x,i)=>[i?' and ':'',n(x),` notifies on ${mdS(x.nt)}`]):[`${P.length} first and second choices notify. The last is `,n(P[0]),`, on ${mdS(P[0].nt)}`]),'.']])});
    return O}
  const entered=w=>!!(w.sub&&['Submitted','Offer','Accepted'].includes(w.sub.st));
  function planData(){const o=rec(),p=plan(o),W=worked(o,p),lock=plock(p)||'';/* the picture lock's year goes without saying */const yr=[today(),lock].sort()[1].slice(0,4);const live=W.filter(w=>!['out','no','closed'].includes(w.state));
    const feeOf=w=>entered(w)&&T(w.sub.fee)?T(w.sub.fee):w.fee,free=v=>/^(free|none|no fee|\$?0(\.00)?)$/i.test(T(v));
    const sum=L4=>L4.reduce((s,w)=>s+(/^\$/.test(feeOf(w))?num(feeOf(w))||0:0),0),note=L4=>{const np=L4.filter(w=>!feeOf(w)).length,ot=L4.filter(w=>feeOf(w)&&!/^\$/.test(feeOf(w))&&!free(feeOf(w))).length;return [np?`${np} fee${np===1?'':'s'} not posted`:'',ot?`${ot} in another currency`:''].filter(Boolean)};
    const AB=live.filter(w=>w.t.rd!=='C'),C=live.filter(w=>w.t.rd==='C');const up=live.filter(w=>w.dl&&w.dl.d>=today()&&!entered(w)).sort((x,y)=>x.dl.d.localeCompare(y.dl.d));
    const why=w=>w.why.filter(s=>!/^(Deadline not posted|Its acceptance would spend|Already spent|Goes online|Offer waiting)/.test(s)).map(s=>s.replace(/ and fee not posted$/,' not posted')).slice(0,1);
    const row=w=>{const en=entered(w);return {d:en?subL(w.sub.st):w.dl?mdS(w.dl.d):'Not posted',dn:en?(w.sub.st!=='Accepted'&&w.sub.d?[mdS(w.sub.d)]:[]):[w.dl&&w.dl.d.slice(0,4)>yr?w.dl.d.slice(0,4):'',w.dl&&w.dl.ref?'Last year’s':''].filter(Boolean),n:w.name,sec:w.sec,why:why(w),nt:w.nt?mdS(w.nt)+(w.nt.slice(0,4)>yr&&w.nt.slice(0,4)!==(w.fs||'').slice(0,4)?', '+w.nt.slice(0,4):''):'Not posted',dates:w.fs?rng(w.fs,w.fe):'Not posted',yr:w.fs&&w.fs.slice(0,4)>yr?w.fs.slice(0,4):'',fee:!feeOf(w)?'Not posted':free(feeOf(w))?'No fee':feeOf(w)}};
    return {name:o.plans.length>1?p.n:'',n:live.length,lock,online:p.online||'',next:up.length?{d:up[0].dl.d,n:up.filter(w=>w.dl.d===up[0].dl.d).map(w=>w.name+(w.dl.ref?', last year’s date':''))}:null,
      fees:money(sum(AB)),feeNote:note(AB),cfee:C.length?(sum(C)?money(sum(C))+' more':note(C).length?'Not posted':'No fee'):'',cNote:sum(C)?note(C):[],
      conf:conflicts(o,p,W,yr),rounds:['A','B','C'].map(r=>[r,live.filter(w=>w.t.rd===r).sort((x,y)=>((x.dl||{}).d||'9').localeCompare((y.dl||{}).d||'9')).map(row)]).filter(x=>x[1].length),
      out:W.filter(w=>['out','no','closed'].includes(w.state)).map(w=>[w.name,w.state==='closed'?'deadline is before picture lock':w.state==='out'?({Rejected:'rejected',Declined:'turned down',Withdrawn:'withdrawn'})[(w.sub||{}).st]||'':lc((w.fit.why||[])[0]||'')])}}
  const pPlan=()=>GroveHouse.festival(planData());
  function pRS(){const o=rec();const F=film(o);const fid=prF;const S=sh(fid);if(!S)return '';const p=plan(o);const t=p.t.find(x=>x.fid===fid)||{};const w=worked(o,p).find(x=>x.t.fid===fid)||{};
    const r1=k=>L().rule1(fid,k,t.sec);const g=k=>(S.gaps||[]).find(x=>x.kind===k);const stn=r=>r.lv?(r.ck?'Checked':L().kChip(r)==='film'?'This Film':r.how==='ad'?'Added':'Edited'):({ok:'Checked',read:'Read',ref:'Last year’s'})[r.state];
    const R=[['Runtime',r1('runtime'),F.rt?[Math.floor(F.rt/60)?Math.floor(F.rt/60)+' min':'',Math.round(F.rt%60)?Math.round(F.rt%60)+' sec':''].filter(Boolean).join(' '):'—'],['Completion',r1('completion'),md(F.done)||'—'],['Premiere',r1('premiere'),premStatus(o).spent.World?'Has public screenings':'No public screenings'],['Online',r1('online'),p.online?'Online '+md(p.online):'Not planned'],['Fee',null,w.fee||'—']];
    const U=GroveHouse,ST={'Checked':['Checked','s3'],'Read':['Read','s2'],'Last year’s':['Last Year’s','s1'],'Edited':['Edited','s3'],'Added':['Added','s3'],'This Film':['This Film','s3']},sx=t=>{const z=ST[t];return {st:z?z[0]:U.ttl(t||''),k:z?z[1]:'s0'}},where=[L().catName(S.category),S.city].filter(Boolean).join(', ');
    return U.plain({title:'Rule Sheet',run:'Rule Sheet, '+L().short(S.name),right:`<b>${e(S.name)}</b>${t.sec?e(t.sec)+'<br>':''}${e(where)}`,secs:[
      {t:'Checked Against the Film',cols:[['Rule','110px'],['The Festival’s Rule','minmax(0,1.6fr)'],['The Film','minmax(0,1fr)'],['Status','112px']],g:[['',R.map(([k,r,v])=>{const gp=g(k.toLowerCase());const stt=r?stn(r):k==='Fee'&&w.fee?'Read':gp?(L().gapState(gp)==='fh'?'Fee hidden':'Not posted'):'Not posted';return [{b:({Runtime:'Runtime',Completion:'Completion Date',Premiere:'Premiere Eligibility',Online:'Planned Online Release',Fee:'Entry Fee'})[k]||k},k==='Fee'&&!r?(w.fee||''):r?r.value:'',k==='Fee'?'':v==='—'?'':v,sx(stt)]})]]},
      {t:'Every Rule',cols:[['Rule','150px'],['What It Says','minmax(0,1fr)'],['Status','112px']],g:[['',S.rows.filter(r=>r.state!=='un').map(r=>[{b:L().KN(r.kind),l:[r.section&&!/^all/i.test(r.section)?r.section:'']},String(r.value||'').split(' · '),sx(stn(r)||'')])]]}]})}
  function pSubs(){const o=rec(),U=GroveHouse,L4=o.subs.slice().sort((x,y)=>(x.d||'').localeCompare(y.d||'')),ac=L4.filter(s=>s.st==='Accepted').length;
    return U.plain({title:'Submissions Log',land:1,right:U.cnt(L4.length,'Entry','Entries')+(ac?`${ac} Screening`:''),none:'No Entries Yet',secs:[{cols:[['Entry Date','86px'],['Festival','minmax(0,1.6fr)'],['Cut','78px'],['Entry Fee','66px'],['Submitted Through','116px'],['Status','90px'],['Recommended By','104px'],['Notes','minmax(0,1.25fr)']],
      g:[['',L4.map(s=>[U.dy(s.d),{b:L().nameOf(s.fid),l:[s.sec,s.kind&&s.kind!=='Entry'?s.kind:'']},s.cut||'',s.fee||'',s.plat||'',{st:subL(s.st),k:({Planned:'s1',Submitted:'s2',Offer:'sa',Accepted:'s3',Declined:'sx',Rejected:'sx',Withdrawn:'sx'})[s.st||'Planned']},s.by||'',String(s.notes||'').split('\n')])]]}]})}
  function spData(f){const o=rec(),A=att(o,f),S=sh(f)||{};let w=null;for(const p of [plan(o),...o.plans]){const t=p.t.find(x=>x.fid===f);if(t){w=work(o,p,t,null);break}}
    const D3=A.slots.map(s=>s.d).filter(Boolean).sort(),fs=(w&&w.fs)||D3[0]||'',fe=(w&&w.fs?w.fe:D3[D3.length-1])||fs;
    const R=[];A.slots.filter(s=>s.d||T(s.t)||T(s.venue)).forEach(s=>{if(T(s.ar))R.push({d:s.d,t:t12(s.ar),n:'Arrival',s:T(s.venue)});R.push({d:s.d,t:t12(s.t),n:'Screening',s:T(s.venue),big:1});if(T(s.qt)||T(s.qn))R.push({d:s.d,t:t12(s.qt),n:'Post-Screening Q&A',s:T(s.qn),who:T(s.qw)})});
    A.ev.filter(v=>v.st==='Committed'&&T(v.n)).concat(booked(A)).forEach(v=>R.push({d:v.d,t:t12(v.t),n:T(v.n),s:T(v.pl),who:T(v.who)}));R.sort(byT);
    const days=[...new Set(R.map(r=>r.d||''))].map(d=>({d,r:R.filter(r=>(r.d||'')===d)}));
    const L3=k=>A.ev.filter(v=>v.st!=='Committed'&&(v.k==='Screening')===k&&T(v.n)).sort(byT).map(v=>({d:v.d,t:t12(v.t),n:T(v.n),s:T(v.pl)}));
    const tr=(t,z)=>{t=t12(t);z=t12(z);if(!t||!z)return t||z;return t.slice(-2)===z.slice(-2)&&mins(t)!=null&&mins(z)!=null?`${t.slice(0,-3)}-${z}`:`${t}-${z}`};
    const cv=x=>{const v=T(x.cv);return !v?'':/cover/i.test(v)?v:/^(yes|all|y)$/i.test(v)?'Covered by Festival':`${v} covered by Festival`},cf=x=>T(x.conf)?['Confirmation: '+T(x.conf)]:[];
    const one=x=>x.k==='Travel'?{n:T(x.n),pl:T(x.conf),l:[[mdS(x.d),tr(x.t,x.te)].filter(Boolean).join(' - ')].filter(Boolean),sm:[],cv:cv(x)}
      :x.k==='Hotel'?{n:T(x.n),pl:T(x.pl),l:[x.d&&x.d2?rng(x.d,x.d2).replace(' to ','-'):mdS(x.d||x.d2)].filter(Boolean),sm:[T(x.t)?'Check-in: '+t12(x.t):''].filter(Boolean).concat(cf(x)),cv:cv(x)}
      :x.k==='Meal or Event'?{n:T(x.n)||T(x.w),pl:T(x.pl),l:[T(x.n)?T(x.w):'',[[mdS(x.d),tr(x.t,x.te)].filter(Boolean).join(' - '),T(x.p)?(/^\d+$/.test(T(x.p))?'Party of '+T(x.p):T(x.p)):''].filter(Boolean).join(', ')].filter(Boolean),sm:cf(x),cv:cv(x)}
      :{n:T(x.n),pl:'',l:[],sm:cf(x),cv:''};
    const B=A.book.filter(x=>T(x.n)||T(x.w)).sort(byT),of=k=>B.filter(x=>(x.k||'')===k).map(one),fix=[of('Travel'),of('Hotel'),of('')].filter(x=>x.length),M=of('Meal or Event'),room=Math.max(1,4-fix.length),mc=Array.from({length:Math.min(room,M.length)},()=>[]);M.forEach((x,i)=>mc[i%mc.length].push(x));
    const oth=fix.length&&of('').length?[fix.pop()]:[];
    return {fest:L().nameOf(f),short:L().short(L().nameOf(f)),where:[T(S.city).replace(/,\s*(USA|United States)$/,''),fs?rng(fs,fe):''].filter(Boolean).join(', '),label:T((o.scr.find(s=>s.fid===f&&T(s.label))||{}).label),days,
      lists:[['Screenings to Attend',T(A.pass),L3(true)],['Events to Consider','',L3(false)]],book:[...fix,...mc,...oth],
      talk:String(A.talk||'').split('\n').map(T).filter(Boolean),emb:A.emb?{d:A.emb,by:T(A.embBy).toLowerCase(),l:String(A.embT||'').split('\n').map(T).filter(Boolean)}:null,qa:A.qa.filter(x=>T(x.q)||T(x.a)).map(x=>[T(x.q),T(x.a)])}}
  const pSP=f=>GroveHouse.screening(spData(f));
  function pStk(f){const o=rec();const A=Object.assign({slots:[]},o.att[f]||{});const lbl=(o.scr.find(s=>s.fid===f)||{}).label||'';const S=(A.slots.length?A.slots:[{d:'',t:'',venue:''}]);
    const one=x=>`<div class="fpp-stk"><b>${e(title())}</b><span>${e(L().short(L().nameOf(f)))}</span>${lbl?`<em>${e(lbl)}</em>`:''}<span>${e(x.d?new Date(x.d+'T12:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):'')}${x.t?' · '+e(t12(x.t)):''}</span><span>${e(x.venue||'')}</span></div>`;
    return `<section class="prpage portrait fpp"><div class="fpp-stks">${Array.from({length:Math.max(10,S.length)},(_,i)=>one(S[i%S.length])).join('')}</div></section>`}
  function src(k,f){return ()=>{let h='',lbl='Festival Plan';if(k==='plan'){h=pPlan();lbl='Festival Plan'}else if(k==='rs'){h=pRS();lbl='Rule Sheet_'+L().short(L().nameOf(prF))}else if(k==='subs'){h=pSubs();lbl='Submissions Log'}else if(k==='path'){h=PATH().print();lbl='Festival Path'}else if(k==='sp'){h=pSP(f);lbl='Screening Plan_'+L().short(L().nameOf(f))}else if(k==='stk'){h=pStk(f);lbl='Stickers_'+L().short(L().nameOf(f))}
    return {h,sel:h?[['fsp',lbl]]:[],opt:{bw:!!wmCfgB().bw,prep:''},file:fname(lbl)}}}

  // ---------- Budget & Books Incoming: submission fees and marketing Allows (6320), cash prizes → Financing
  const seeMoney=()=>{const h=H();return !!(h&&(h.canSee?h.canSee('budget'):true))};
  function incFacts(){if(!seeMoney()||!L()||!L().ready())return [];const o=rec();const out=[];const p=plan(o);const W=worked(o,p);const K=feesOf(o,p,W);
    // one fees line for the film. It is settled when the Budget's own line already reads this much (an older one was kept per plan)
    const row=feeRow();if((K.sum>0||row)&&!(row&&num(row.r)===K.sum))out.push({key:'fee',lab:'Festival submission fees',acct:'6320',amt:K.sum,...(K.miss?{nt:`${K.miss} in another currency, no US dollars yet`}:{})});
    Object.entries(o.att||{}).forEach(([f,A])=>{const v=num(A.mkt);if(v)out.push({key:'mkt:'+f,lab:`Festival marketing · ${L().short(L().nameOf(f))}`,acct:'6320',amt:v})});
    o.aw.forEach(x=>{const v=num(x.cash);if(v)out.push({key:'prz:'+x.id,lab:`Festival prize · ${L().short(L().nameOf(x.fid))}${x.n?' · '+x.n:''}`,fin:true,amt:v})});
    return out.map(f=>Object.assign(f,{s:`${f.acct||'fin'}|${f.lab}|${f.amt}`})).filter(f=>o.bud[f.key]!==f.s&&o.den[f.key]!==f.s)}
  const feeRow=()=>safe(()=>{const L4=GroveBB.LN().A;for(const k in L4)for(const r of L4[k])if(/^fee(:|$)/.test(String(r.cl||'')))return r;return null},null);
  function incHTML(ed){const F=incFacts();if(!F.length)return '';const th=safe(()=>GroveBB.theme(),'#bd5103');
    return `<div class="bb-card" style="overflow:visible"><table class="bb-t"><thead><tr>${['From','What','Goes to','Amount',''].map(c=>`<th style="background:${th}">${c}</th>`).join('')}</tr></thead><tbody>${F.map(f=>`<tr><td style="font-weight:900">Festival Plan</td><td>${e(f.lab)}${f.nt?`<div>${e(f.nt)}</div>`:''}</td><td>${f.fin?'Financing · prize':e(safe(()=>GroveBB.acctText(f.acct),'')||f.acct)}</td><td>${money(f.amt)}</td>
      <td style="text-align:right;white-space:nowrap">${ed?`<button class="bb-btn s o" onclick="GroveFest.incAcc(${a(f.key)})">Accept</button> <button class="bb-btn s" onclick="GroveFest.incDeny(${a(f.key)})">Deny</button> `:''}<button class="bb-btn s" onclick="GroveShell.tool('fest','${f.fin?'Screenings':'Plan'}')">Review</button></td></tr>`).join('')}</tbody></table></div>`}
  function incAcc(key){const f=incFacts().find(x=>x.key===key);if(!f)return;const h=H();
    if(f.fin){const o=Object.assign({src:[]},clone((h.sens&&h.sens('bbf'))||{}));const ex=o.src.find(s=>s.fp===key);if(ex){ex.pledged=f.amt;ex.name=f.lab}else o.src.push({id:nid(),name:f.lab,kind:'PRIZE',pledged:f.amt,rc:[],fp:key});h.sensPut('bbf','money',o)}
    else if(GroveBB.locked()){toast('This version is locked. Pick another or unlock it.');return}
    else GroveBB.mutL(Lx=>{let hit=null;for(const k in Lx.A)for(const row of Lx.A[k].slice()){if(row.cl===key||key==='fee'&&/^fee:/.test(String(row.cl||''))){if(hit&&key==='fee'){Lx.A[k]=Lx.A[k].filter(z=>z!==row);continue}hit=row;hit.cl=key}}if(hit){hit.d=f.lab;hit.r=f.amt}else{(Lx.A[f.acct]=Lx.A[f.acct]||[]).push({id:nid(),k:'line',d:f.lab,a:1,u:'Allow',x:1,r:f.amt,cl:key})}},1);
    const o=rec();o.bud[key]=f.s;delete o.den[key];put(o);safe(()=>GroveBB.render2())}
  function incDeny(key){const f=incFacts().find(x=>x.key===key);if(!f)return;const o=rec();o.den[key]=f.s;put(o);safe(()=>GroveBB.render2())}

  // ---------- render hook
  const css=`
  .fp{display:flex;flex-direction:column;gap:14px;font:13.5px Lato,sans-serif;color:#111;min-width:0}
  .fp-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.fp-top h1{font:600 34px/1.1 "EB Garamond",serif;margin:0}.fp-top .sp{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .fp-btn{border:1.5px solid #111;background:#fff;color:#111;font:900 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;white-space:nowrap}.fp-btn.o{background:#bd5103;border-color:#bd5103;color:#fff}.fp-btn.s{padding:3px 9px;font-size:12px}.fp-btn:disabled{opacity:1;cursor:default}.fp-btn.sure,.fp-x.sure{color:#b00012;border-color:#b00012}
  .fp-lk{border:0;background:none;padding:0;font:900 12.5px Lato,sans-serif;color:#bd5103;cursor:pointer}.fp-x{border:0;background:none;font:900 17px Lato,sans-serif;color:#111;cursor:pointer;padding:0 4px}
  .fp-in{font:inherit;font-size:13px;border:1.5px solid #ddd6c9;padding:5px 7px;background:#fff;color:#111;border-radius:0;min-width:0;width:100%;box-sizing:border-box}.fp-in:focus{outline:0;border-color:#bd5103}.fp-in:disabled{border-color:transparent;background:transparent;opacity:1;color:#111}
  .fp-f{display:flex;flex-direction:column;gap:4px;min-width:0}.fp-f>span:not(.gdl){font:900 10.5px Lato,sans-serif;text-transform:capitalize}
  .fp-lib .fl>.fl-top:first-child h1{display:none}.fp-lib .fl{margin-top:4px}
  .fp-seg{display:inline-flex;border:1.5px solid #111;background:#fff}.fp-seg button{border:0;background:#fff;padding:7px 12px;font:900 12.5px Lato,sans-serif;color:#111;cursor:pointer;white-space:nowrap}.fp-seg button+button{border-left:1.5px solid #111}.fp-seg button.on{background:#111;color:#fff}
  .fp-hd{display:grid;grid-template-columns:minmax(230px,1.4fr) 170px 180px minmax(150px,1fr);gap:12px 20px;align-items:end}.fp-hd.ph{grid-template-columns:minmax(230px,1.3fr) minmax(200px,1fr) 170px 180px}.fp-g1{text-align:left;padding:7px 0}.fp-pl{display:flex;gap:4px}
  .fp-kpi{border:1.5px solid #111;background:#fff;padding:7px 11px;display:flex;flex-direction:column;gap:1px;position:relative}.fp-kpi b{font:600 24px/1 "EB Garamond",serif}.fp-kpi span{font-size:12px;font-weight:700}.fp-kpi em{font-style:normal;font:900 11.5px Lato,sans-serif;color:#bd5103}.fp-kpi em.bad{color:#b00012}.fp-cnt{position:absolute;right:6px;top:6px;width:62px;font-size:11.5px;padding:2px 4px}
  .fp-wif{display:flex;gap:10px;align-items:center;border:1.5px dashed #111;background:#fff;padding:8px 12px;flex-wrap:wrap}.fp-wif.on{border:2px solid #bd5103;background:#fff7eb}.fp-wif>b{font-weight:900}.fp-wif .fp-in{width:auto;min-width:140px}.fp-dlt{font-weight:900}
  .fp-key{display:flex;gap:18px;font-size:12px;font-weight:700;flex-wrap:wrap}.fp-key i{display:inline-block;width:12px;height:10px;margin-right:5px;vertical-align:-1px}
  .k-dl{width:0!important;height:0!important;border-left:11px solid #c4001a;border-top:6px solid transparent;border-bottom:6px solid transparent}.k-nt{border:2.5px solid #2456b5;border-radius:50%;width:9px!important;height:9px!important;box-sizing:border-box}.k-a{background:#bd5103;margin-right:0!important}.k-b{background:#111}.k-ref{background:repeating-linear-gradient(45deg,#111 0 2px,#fff 2px 4px);border:1px solid #111}
  .fp-tl{border:1.5px solid #111;background:#fff}.fp-ax,.fp-lane{display:grid;grid-template-columns:290px minmax(0,1fr)}.fp-ax{border-bottom:1.5px solid #111;height:30px}.fp-ax .fp-ln{border-right:1.5px solid #111}
  .fp-tg{position:relative;min-height:34px;border-left:1.5px solid #111}.fp-ax .fp-tg span{position:absolute;top:9px;font:900 11px Lato,sans-serif;padding-left:5px;white-space:nowrap}
  .fp-mk{top:0!important;height:30px;border-left:2px solid #111;padding:0!important}.fp-mk b{position:absolute;top:1px;left:0;background:#111;color:#fff;font:900 10.5px Lato,sans-serif;padding:1px 5px;white-space:nowrap}.fp-mk.o{border-color:#bd5103}.fp-mk.o b{background:#bd5103;transform:translateX(-100%)}
  .fp-gl{position:absolute;top:0;bottom:0;border-left:1px solid #f0e9dd}
  .fp-band{display:flex;gap:10px;align-items:center;background:#f8efe3;padding:7px 10px;border-top:1px solid #ddd6c9;font-size:12.5px}.fp-band b{font-weight:900}.fp-band>span:last-child{font-weight:900}
  .fp-rd{display:inline-block;font:900 11.5px/1.2 Lato,sans-serif;margin-top:4px}
  .fp-lane{border-top:1px solid #ece4d6;cursor:pointer}.fp-lane:hover{background:#fdfaf5}.fp-lane.on{background:#fff7eb}.fp-lane.chg{outline:2px solid #bd5103;outline-offset:-2px;box-shadow:inset 6px 0 0 #b00012}
  .fp-lane .fp-ln{display:flex;gap:6px;align-items:baseline;flex-wrap:wrap;padding:8px 10px;border-right:1.5px solid #111}.fp-lane .fp-ln b{font-weight:900}.fp-sec{font-size:12px}.fp-lane .fp-ln .fp-st{margin-left:auto}
  .fp-why{grid-column:2;padding:0 10px 8px;font:900 12px Lato,sans-serif;color:#8a3a00}
  .fp-fb{position:absolute;top:12px;height:11px;min-width:6px}.fp-fb.rA{background:#bd5103}.fp-fb.rB{background:#111}.fp-fb.ref{background:repeating-linear-gradient(45deg,#111 0 2px,#fff 2px 4px);border:1px solid #111;box-sizing:border-box}.fp-fb.rA.ref{background:repeating-linear-gradient(45deg,#bd5103 0 2px,#fff 2px 4px);border-color:#bd5103}
  .fp-fb.closed,.fp-fb.no,.fp-fb.out{opacity:1}.fp-fb.gh{background:transparent;border:1.5px dashed #888;box-sizing:border-box}.fp-fb.onl{top:12px;height:11px;border:1.5px dashed #111;box-sizing:border-box;background:#fff}
  .fp-dl{position:absolute;top:4px;width:0;height:24px;border-left:2px solid #c4001a}.fp-dl::after{content:'';position:absolute;left:0;top:0;border-left:11px solid #c4001a;border-top:6px solid transparent;border-bottom:6px solid transparent}.fp-dl.ref{border-left-style:dotted;opacity:1}
  .fp-nt{position:absolute;top:10px;width:13px;height:13px;margin-left:-6px;border:2.5px solid #2456b5;border-radius:50%;box-sizing:border-box;background:#fff}
  .fp-st{display:inline-block;font:900 10.5px Lato,sans-serif;text-transform:capitalize;padding:2px 7px;white-space:nowrap}.fp-st.op{background:#d3ecd2;color:#12501a}.fp-st.rk{background:#fff1bf;color:#5a4200}.fp-st.cl{background:#f8d9dc;color:#8a0010}.fp-st.ck{border:1.5px dashed #111;background:#fff}.fp-st.in{background:#12501a;color:#fff}.fp-st.out{background:#eee;color:#111}
  .fp-g{background:#fff;border:1px solid #ddd6c9;min-width:0}.fp-g>summary{display:flex;gap:10px;align-items:baseline;padding:11px 16px;cursor:pointer;list-style:none}.fp-g>summary::-webkit-details-marker{display:none}.fp-g>summary b{font-weight:900;font-size:14px}.fp-g>summary .cnt{font-size:12px;font-weight:700}
  .fp-g .car{display:inline-block;transition:transform .15s;font-weight:900}.fp-g[open]>summary .car{transform:rotate(90deg)}.fp-pad{padding:4px 16px 14px;display:flex;flex-direction:column;gap:10px}
  .fp-wh{display:flex;flex-direction:column;gap:4px;min-width:180px}.fp-pad>.fp-btn{align-self:flex-start}.fp-rt{display:flex;flex-direction:column;gap:2px;border-left:4px solid #bd5103;padding:2px 10px}
  .fp-t{width:100%;border-collapse:collapse;background:#fff}.fp .fp-t th{background:#fff;color:#111;position:static;box-shadow:none;z-index:auto}.fp-t th{font:900 10.5px Lato,sans-serif;text-transform:capitalize;text-align:left;padding:8px 10px;border-bottom:1.5px solid #111;white-space:nowrap}.fp-t td{padding:8px 10px;border-top:1px solid #ece4d6;vertical-align:top}
  .fp-tt .fp-r{cursor:pointer}.fp-tt .fp-r:hover{background:#fdfaf5}.fp-r.on{background:#fff7eb}.fp-e{width:6px;padding:0!important}.fp-e.bad{background:#b00012}
  .fp-cmp th.on .fp-ph{color:#bd5103}.fp-ph{border:0;background:none;font:600 17px "EB Garamond",serif;cursor:pointer;color:#111;padding:0;text-align:left}
  .fp-cf{display:flex;gap:14px;align-items:center;border:1.5px solid #111;background:#fff;padding:10px 14px;flex-wrap:wrap}.fp-cfl{font:900 10.5px Lato,sans-serif;text-transform:capitalize}.fp-cf>b{font:600 20px "EB Garamond",serif}.fp-red{color:#b00012;font-weight:900}.fp-cfe{display:flex;gap:10px;margin-left:auto}.fp-cfe .fp-f{width:130px}.fp-big{font:600 20px "EB Garamond",serif;width:220px}
  .fp-mixr{display:flex;gap:8px;flex-wrap:wrap}.fp-mix{border:1.5px solid #111;background:#fff;padding:5px 10px;font-weight:700;font-size:12.5px}.fp-mix b{font:600 18px "EB Garamond",serif;margin-right:6px}
  .fp-two{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-items:start}.fp-two.has{grid-template-columns:minmax(0,1fr) 360px}.fp-tw{min-width:0;overflow-x:auto}
  .fp-p{border:1.5px solid #111;background:#fff;padding:12px 14px;display:flex;flex-direction:column;gap:10px;position:sticky;top:8px}.fp-ph{display:flex;gap:6px;align-items:center}.fp-ph b{font:600 20px "EB Garamond",serif}.fp-ph .sp{flex:1}
  .fp-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.fp-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.fp-g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.fp-fit{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:end}
  .fp-pd>summary{font-weight:900;cursor:pointer;padding:6px 0;border-top:1px solid #ece4d6}.fp-rl{display:flex;flex-direction:column;gap:6px;padding-bottom:6px}.fp-k{font-weight:900}.fp-pa{border-top:1px solid #ece4d6;padding-top:10px}
  .fp-fx{border:1.5px solid #bd5103;background:#fffaf2;padding:10px;display:flex;flex-direction:column;gap:10px}.fp-d{font-size:12px;margin-top:2px}.fp-empty{padding:14px 4px;font-weight:700}.fp-ox{overflow-x:auto}
  .fp-pick{border:1.5px solid #111;background:#fff;padding:10px 12px;display:flex;flex-direction:column;gap:8px}.fp-ph2{display:flex;gap:8px}.fp-pl2{max-height:420px;overflow:auto}
  .fp-box{border:1.5px solid #111;background:#fff;padding:12px 14px}.fp-caps{display:flex;gap:8px;flex-wrap:wrap}.fp-cap{border:1.5px solid #12501a;background:#fff;padding:4px 9px;font-size:12px;font-weight:700}.fp-cap b{font:600 18px "EB Garamond",serif;margin-right:6px}
  .fp-sub2 td{border-top:0!important;padding-top:0!important}.fp-subs td .fp-in{min-width:90px}.fp-ss{font-weight:900}.fp-ss.fq-p1{background:#ffe99a}.fp-ss.fq-p2{background:#dcefd9}.fp-ss.fq-p3{background:#aed8aa}.fp-ss.fq-p6{background:#d5dbe2}
  .fp-cks{display:flex;gap:6px 16px;flex-wrap:wrap}.fp-cks label,.fp-ck{display:inline-flex;gap:6px;align-items:center;font-weight:700;cursor:pointer}.fp-cks input,.fp-ck input{accent-color:#bd5103;width:16px;height:16px;margin:0}
  .fp-pv{border:1.5px solid #111;padding:2px 9px;font:900 11px Lato,sans-serif;background:#fff}.fp-pv.sp{background:#111;color:#fff}
  .fp-cl{display:grid;grid-template-columns:160px minmax(0,1fr) 110px 140px;gap:10px;align-items:baseline}
  .fp-it{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:end;border-bottom:1px solid #ddd6c9;padding-bottom:10px}.fp-ig{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px 10px}.fp-at .fp-f>span:not(.gdl){text-transform:none}@media (max-width:760px){.fp-ig{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (min-width:1180px){.fp-ig.fp-i-ev{grid-template-columns:128px 82px 82px minmax(0,1.5fr) minmax(0,1.3fr) 100px 116px minmax(0,1fr)}}.fp-ov{color:#b00012;font-weight:900}.fp-it .fp-ov{grid-column:1/-1}
  .fp-lst{display:flex;flex-direction:column;gap:6px}.fp-lh{display:flex;gap:10px;align-items:baseline}.fp-lr{display:flex;gap:6px;align-items:center}
  .fp-mapw{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:14px;align-items:start}.fp-mapc{border:1.5px solid #111;background:#fff;position:relative}.fp-svg{display:block;width:100%;height:auto}
  .fp-svg .land{fill:#efe4d3;stroke:none}.fp-svg .bd{fill:none;stroke:#fff;stroke-width:1}.fp-svg .ib{fill:#fff;stroke:#111;stroke-width:1.5}.fp-svg .it{font:600 16px "EB Garamond",serif;fill:#111}.fp-svg .tour{fill:none;stroke:#111;stroke-width:1.3;stroke-dasharray:4 4}
  .fp-svg .mp circle{fill:#111;stroke:#fff;stroke-width:2}.fp-svg .mp.rA circle{fill:#bd5103}.fp-svg .mp.nd circle{fill:#fff;stroke:#111;stroke-dasharray:3 2}.fp-svg .mp.nd .mn{fill:#111}.fp-svg .mn{font:900 12px Lato,sans-serif;fill:#fff;text-anchor:middle}.fp-svg .ml{font:600 17px "EB Garamond",serif;fill:#111;paint-order:stroke;stroke:#fff;stroke-width:3px}.fp-svg .md{font:900 11px Lato,sans-serif;fill:#111;paint-order:stroke;stroke:#fff;stroke-width:3px}
  .fp-mnote{position:absolute;left:12px;top:10px;font-weight:700}
  .fp-run{list-style:none;margin:0;padding:0;border:1.5px solid #111;background:#fff}.fp-run li{display:flex;gap:10px;align-items:center;padding:9px 11px;border-top:1px solid #ece4d6}.fp-run li:first-child{border-top:0}.fp-run .n{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#111;color:#fff;font:900 12px Lato,sans-serif;flex:none}.fp-run li.rA .n{background:#bd5103}.fp-run li.nd .n{background:#fff;color:#111;border:1.5px dashed #111}.fp-run li.rC .n{background:#fff;color:#111;border:1.5px dashed #111}
  .fp-run div{display:flex;flex-direction:column;flex:1;min-width:0}.fp-run b{font:600 17px "EB Garamond",serif}.fp-run span{font-size:12px}
  .fp-card2{border:1.5px solid #111;background:#fff}.fp-pi{display:flex;gap:16px;align-items:center;padding:14px 16px;border-top:1px solid #ece4d6}.fp-pi:first-child{border-top:0}.fp-pi b{font-size:14px}.fp-pb{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.fp-psel{width:auto;min-width:200px;margin-left:8px}
  .fp-ptabs{display:none}
  .fpp{font:10pt Lato,sans-serif;color:#111}.fpp-hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #bd5103;padding-bottom:6px;margin-bottom:10px;gap:12px}.fpp-hd b{font:600 22pt "EB Garamond",serif}.fpp-hd span{font-size:9.5pt}
  .fpp-o{margin:4px 0 10px}.fpp-s{font:600 14pt "EB Garamond",serif;margin:14px 0 5px;border-bottom:1px solid #111}.fpp-tt{font:600 22pt "EB Garamond",serif}.fpp-bad{color:#b00012;font-weight:900}.fpp-pre{white-space:pre-wrap}
  .fpp-t{width:100%;border-collapse:collapse;font-size:9pt}.fpp-t th{background:#bd5103;color:#fff;text-align:left;padding:4px 6px}.fpp-t td{border-bottom:1px solid #ddd;padding:4px 6px;vertical-align:top}
  .fpp-stks{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.fpp-stk{border:1.5px dashed #111;padding:12px 14px;display:flex;flex-direction:column;gap:2px;min-height:1.6in;justify-content:center}.fpp-stk b{font:600 18pt "EB Garamond",serif}.fpp-stk em{font-style:normal;font-weight:900;color:#bd5103}
  @media (max-width:1100px){.fp-hd{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @media (max-width:900px){.fp-two.has{grid-template-columns:minmax(0,1fr)}.fp-p{position:static}.fp-mapw{grid-template-columns:minmax(0,1fr)}.fp-g4{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:760px){.wrap.fp-on{grid-template-columns:0 1fr auto}.wrap.fp-on .side{overflow:hidden;border:0;padding:0}.wrap.fp-on .main{padding:12px 10px 40px}
    .fp-ptabs{display:flex;border-bottom:1.5px solid #111;overflow-x:auto}.fp-ptabs button{border:0;background:none;padding:8px 12px;font:900 13px Lato,sans-serif;color:#111;white-space:nowrap}.fp-ptabs button.on{color:#bd5103;box-shadow:inset 0 -3px 0 #bd5103}
    .fp-top h1{font-size:26px}.fp-top .sp{margin-left:0}.fp-hd{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.fp-kpi b{font-size:20px}.fp-g2,.fp-g3,.fp-g4,.fp-fit{grid-template-columns:minmax(0,1fr)}.fp-cfe{margin-left:0;flex-wrap:wrap}.fp-seg{overflow-x:auto;max-width:100%}
    .fp-ax,.fp-lane{grid-template-columns:120px minmax(0,1fr)}.fp-lane .fp-ln{padding:6px;font-size:12px}.fp-lane .fp-ln .fp-st{margin-left:0}.fp-mk b{font-size:9.5px}.fp-ax .fp-tg span{font-size:9.5px;padding-left:2px}
    .fp-t:not(.fp-cmp),.fp-t:not(.fp-cmp) tbody{display:block;width:100%}.fp-t:not(.fp-cmp) thead{display:none}.fp-t:not(.fp-cmp) tr{display:flex;flex-wrap:wrap;gap:2px 8px;padding:6px 2px 6px 10px;border-top:1px solid #ece4d6;position:relative}.fp-t:not(.fp-cmp) td{border:0!important;padding:2px 4px;flex:1 1 140px}
    .fp-t td.fp-e{position:absolute;left:0;top:0;bottom:0;width:6px;flex:none}.fp-cl{grid-template-columns:minmax(0,1fr)}.fp-pi{flex-wrap:wrap}.fp-pb{margin-left:0}.fp-psel{min-width:0;width:100%;margin:6px 0 0}.fp-wif .fp-in{min-width:0;flex:1}}`;
  function addCss(){if(window.GroveFestLib)GroveFestLib.addCss();if(document.getElementById('fpCss'))return;const s=document.createElement('style');s.id='fpCss';s.textContent=css;document.head.appendChild(s)}
  addCss();
  const PAGES={'Plan':planHTML,'Festivals':festsHTML,'Submissions':subsHTML,'Screenings':scrHTML,'Print':printHTML};
  function ptabs(){return `<nav class="fp-ptabs">${Object.keys(PAGES).map(p=>`<button type="button" class="${p===page?'on':''}" onclick="go(${a(p)})">${e(p)}</button>`).join('')}</nav>`}
  {const _r=render;render=function(){
    const ae=document.activeElement;const M0=document.getElementById('main');let keep=null;
    if(ON()&&M0&&ae&&M0.contains(ae)&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&!['checkbox','date'].includes(ae.type)){keep={l:ae.getAttribute('aria-label'),v:ae.value,s:ae.selectionStart,e:ae.selectionEnd}}
    _r();{const w=document.querySelector('.wrap');if(w)w.classList.toggle('fp-on',ON())}if(!ON())return;addCss();if(!PAGES[page])page='Plan';safe(dvdHeal);if(page!=='Screenings')ordr={};
    const sy=main.scrollTop,wy=window.scrollY;main.innerHTML=`<div class="fp">${ptabs()}${PAGES[page]()}</div>`;panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';main.scrollTop=sy;if(window.scrollY!==wy)window.scrollTo(0,wy);sureMark();if(page==='Festivals'&&fview!=='Targets')safe(()=>L().lockRO(main));
    if(keep&&keep.l){const x=[...main.querySelectorAll('input,textarea')].find(y=>y.getAttribute('aria-label')===keep.l);if(x&&!x.disabled&&x.value===keep.v){x.focus();try{x.setSelectionRange(keep.s,keep.e)}catch(z){}}}}}

  // ---------- Timeline: deadlines, festival dates, answers due, award clocks, online date
  if(window.GroveTL)GroveTL.provide(h=>L()&&L().using?L().using(h,()=>tlFacts(h)):tlFacts(h));
  function tlFacts(h){if(!h.canSee('fest')||!L()||!L().ready())return [];const o=rec(h);const p=plan(o);const out=[];
    try{const W=worked(o,p);W.filter(w=>!['out','no','closed'].includes(w.state)).forEach(w=>{if(w.dl&&!w.dl.ref)out.push({name:`Festival deadline · ${w.name}`,d:w.dl.d,stage:'dist',imp:'firm',src:'Festival Plan',go:"GroveShell.tool('fest','Plan')"});
      if(w.fs&&!w.ref)out.push({name:`${w.name} · festival`,d:w.fs,stage:'dist',src:'Festival Plan',go:"GroveShell.tool('fest','Plan')"})})}catch(x){}
    o.subs.filter(s=>s.st==='Offer'&&s.ans).forEach(s=>out.push({name:`Answer due · ${L().short(L().nameOf(s.fid))}`,d:s.ans,stage:'dist',imp:'firm',src:'Festival Plan',go:"GroveShell.tool('fest','Submissions')"}));
    routes(o).forEach(r=>out.push({name:`Oscar route · ${L().short(r.S.name)} win · qualifying year ends`,d:r.end,stage:'dist',imp:'firm',src:'Festival Plan',go:"GroveShell.tool('fest','Plan')"}));
    if(p.online)out.push({name:'Film goes online',d:p.online,stage:'dist',src:'Festival Plan',go:"GroveShell.tool('fest','Plan')"});
    Object.entries(o.att||{}).forEach(([f,A])=>{if(A.emb)out.push({name:`Embargo ends · ${L().short(L().nameOf(f))}`,d:A.emb,stage:'dist',src:'Festival Plan',go:"GroveShell.tool('fest','Screenings')"})});return out}

  // accepted → a delivery drafted from the festival's format rows (once), and the festival's screening logged
  function onAccept(o,s){if(!s.fid)return;const S=sh(s.fid);if(!S)return;
    if(!s.dlv){const rows=S.rows.filter(r=>['exhibition format','screener format','subtitles','credit cap'].includes(r.kind)&&r.state!=='un').map(r=>({n:r.kind==='subtitles'?'Closed captions':r.kind==='exhibition format'?'Screening master':r.kind==='screener format'?'Screener':'Final credits',spec:r.value}));
      if(!rows.length)rows.push({n:'Screening master',spec:''});rows.push({n:'Press kit',spec:''},{n:'Stills',spec:''});const t=tg(o,s.tid);const W=t?work(o,o.plans.find(p=>p.t.includes(t)),t,ctxFor(o,plan(o))):null;
      const was=dvd(s);if(!was||was.st==='x'){H().put(dvdId(s),{t:'dvd',ar:'base',w:['fest','deliv'],d:{fid:s.fid,sub:s.id,n:S.name,due:W&&W.fs?W.fs:'',rows,at:Date.now(),st:''}});toast('Drafted a delivery for '+L().short(S.name)+', to confirm in Delivery Checklist')}}
    if(!o.scr.some(x=>x.fid===s.fid)){const t=tg(o,s.tid);const W=t?work(o,o.plans.find(p=>p.t.includes(t)),t,ctxFor(o,plan(o))):null;o.scr.push({id:nid(),d:W&&W.fs?W.fs:'',fid:s.fid,kind:'Festival',pub:'Public',label:'',by:s.id})}}
  /* The drafted delivery (PD55, PD56, hers Dec 27): kept beside both tools (dvd~<entry>~<festival> {fid, sub, n, due, rows, st: '' waiting | 'ok' confirmed |
     'no' dismissed | 'x' taken back}), so it reaches whoever edits Delivery, whoever marked the festival. It's a delivery once confirmed there */
  const dvdId=s=>'dvd~'+s.id+'~'+s.fid;
  const dvd=s=>{const r=s&&s.fid&&H()&&H().get(dvdId(s));return r&&r.d||null};
  // one accepted before this, whose draft could never be saved, gets it now
  function dvdHeal(){const h=H();if(!h||!canEdit()||!L()||!L().ready())return;const o=rec();const D=((h.get('dlv')||{}).d||{}).dl||[];const seeD=h.canSee('deliv');
    for(const s of o.subs)if(s.st==='Accepted'&&s.fid&&!s.dlv&&!dvd(s)&&seeD&&!D.some(d=>d.fid===s.fid)&&!h.all('dvd').some(r=>r.d&&r.d.fid===s.fid)){const c=clone(o);h.quiet(()=>onAccept(c,c.subs.find(x=>x.id===s.id)))}}
  function unAccept(o,s){{const d=dvd(s);if(d&&!d.st)H().put(dvdId(s),{t:'dvd',ar:'base',w:['fest','deliv'],d:Object.assign({},d,{st:'x'})})}o.scr=o.scr.filter(x=>!(x.by===s.id&&x.fid===s.fid&&!T(x.label)&&x.kind==='Festival'))}

  // ---------- API
  function untype(fid,K){mut(o=>{const c=plan(o).t.find(x=>x.fid===fid);if(!c)return false;const was=Object.assign({},c);o.plans.forEach(p=>p.t.forEach(t=>{if(t.fid===fid)K.forEach(k=>{if(p.id===o.cur||t[k]===was[k])t[k]=''})}))},true)}
  if(window.GroveGo&&GroveGo.view)GroveGo.view('fest','fest',()=>({view,fview,selT}),o=>{({view=view,fview=fview,selT=selT}=o)});
  window.GroveFest={
    // what Festival Path works from (grove-festpath.js): the same record, the same facts
    _in:{lockMine,warns:(o,p,t)=>{const S=sh(t.fid);return S?safe(()=>warns(o,p,t,S),[]):[]},rec,mut,plan,work,worked,film,plock,lockIso,cap,canEdit,onAccept,unAccept,subOf,goalsOf,goalFit,goalName,qualif,place,cuts,sh,num,addY,GX,G3,EU,RDN,TAGN,fl,sel,fname,title,nid,today,T,untype,view:()=>view,setView(v){view=v;wi=null}},
    // this film's live targets for other prints (the pitch packet): [{name, when}]
    targets(){try{if(!needLib())return [];const o=rec(),p=plan(o);return worked(o,p).filter(w=>!['out','no','closed'].includes(w.state)).map(w=>({name:w.name,when:w.dl&&w.dl.d?'Deadline '+mdS(w.dl.d)+(w.dl.ref?' · last year’s':''):''}))}catch(x){return []}},
    // Credits' short list (rec 118): the current plan's festivals, each with its sheet's credit cap
    creditTargets(){if(!H()||!H().canSee('fest'))return [];if(!needLib())return [];const o=rec(),p=plan(o);const seen=new Set();return p.t.filter(t=>sh(t.fid)&&!seen.has(t.fid)&&seen.add(t.fid)).map(t=>{const S=sh(t.fid);return {fid:t.fid,n:L().short(S.name),full:S.name,cap:(S.rows||[]).filter(r=>r.kind==='credit cap'&&r.state!=='un').map(r=>r.value).join(' · ')}})},
    // the current plan's festivals still ahead, by when they end (Rights' Runs Out), and their deadlines (the Post page)
    runDates(){if(!H()||!H().canSee('fest')||!needLib())return [];const o=rec(),p=plan(o);return worked(o,p).filter(w=>!['out','no','closed'].includes(w.state)&&w.t.rd!=='C'&&(w.fe||w.fs)).map(w=>({n:w.name,d:w.fe||w.fs}))},
    deadlines(){if(!H()||!H().canSee('fest')||!needLib())return [];const o=rec(),p=plan(o);return worked(o,p).filter(w=>!['out','no','closed','in'].includes(w.state)&&w.dl&&!(w.sub&&w.ent)).map(w=>({n:w.name,d:w.dl.d}))},
    // Post Schedule's timeline (PD11): this plan's deadlines still to meet, the ones the lock misses too, and the ready-by date when one was typed
    postDates(){const h=H();if(!h||!h.canSee('fest')||!needLib())return [];const o=rec(),p=plan(o);const out=worked(o,p).filter(w=>!['out','no','in','offer'].includes(w.state)&&!w.ent&&w.t.rd!=='C'&&(w.dl||w.closed)).map(w=>({n:w.name,d:(w.dl||w.closed).d,ref:!!(w.dl||w.closed).ref}));
      const r=T((o.early||{}).ready);if(D0(r))out.push({n:'Ready By',d:r,ready:1});return out.sort((x,y)=>x.d.localeCompare(y.d))},
    warnOf(tid){const o=rec(),p=plan(o);const w=worked(o,p).find(x=>x.t.id===tid);return w&&w.warn||[]},_dvd:s=>dvd(s),_fees:()=>{const o=rec(),p=plan(o);return feesOf(o,p,worked(o,p))},
    go(p){if(ON()){go(p)}else GroveShell.tool('fest',p)},fold(k,v){fold[k]=!!v},
    view(v){if(v!==view)atTop();view=v;wi=null;render()},
    pset(k,v){mut(o=>{const p=plan(o);p[k]=k==='count'?T(v).replace(/[^0-9]/g,''):T(v)})},
    pcur(id){mut(o=>{o.cur=id})},
    padd(){const id=nid();mut(o=>{const p=plan(o);const c=clone(p);c.id=id;c.n='Plan '+(o.plans.length+1);c.t=c.t.map(t=>Object.assign(t,{id:nid()}));o.plans.push(c);o.cur=id})},
    fset(k,v){mut(o=>{o.film=o.film||{};if(k==='rt'){const s=T(v);if(!s){delete o.film.rt;return}const m=/^(\d+):(\d{1,2})$/.exec(s);const n=/^\d+$/.test(s)?+s*60:null;if(!m&&n==null){toast('Type a runtime like 12:48 (min:sec)');return false}o.film.rt=m?+m[1]*60+ +m[2]:n}
      else if(k==='focus')o.film.focus=String(v||'').split(/\s*[·,;]\s*/).map(T).filter(Boolean);else if(k==='student')o.film.student=!!v;else if(k==='country')o.film.country=/^(united states|us|u\.s\.|usa)$/i.test(T(v))?'USA':T(v);else o.film[k]=T(v)})},
    eset(k,v){mut(o=>{o.early=Object.assign({},o.early,{[k]:T(v)})})},
    // targets
    pickOpen(){pick=!pick;pickQ='';render();if(pick)setTimeout(()=>{const x=main.querySelector('input[aria-label="Find a festival"]');if(x)x.focus()},40)},
    pickQ(v){pickQ=v;GroveKeep.calm('',render)},pickSec(f,s){pickSec[f]=s;render()},
    tadd(fid,sec,rd){const S=sh(fid);if(!S||S.removed||S.status!=='active'){toast('That festival is kept out of + Target');return}const id=nid();mut(o=>{const p=plan(o);if(p.t.some(t=>t.fid===fid&&L().secNow(fid,t.sec)===(sec||'')))return false;p.t.push({id,fid,sec:sec||'',rd:rd||'B',yo:0,dl:'',nt:'',fs:'',fe:'',fee:'',my:'',tag:''})});
      safe(()=>L().target(fid,typeof PROD!=='undefined'&&PROD?PROD.id||(H()&&H().id):'',true))},
    tsel(id,ev){if(ev&&ev.target&&ev.target.closest&&ev.target.closest('a,button,input,select'))return;selT=selT===id?null:id;render()},
    tset(id,k,v){mut(o=>{const t=tg(o,id);if(!t)return false;t[k]=k==='yo'?+v:T(v)})},
    tdel(id,b){if(!conf(b))return;let fid='';mut(o=>{o.plans.forEach(p=>{const t=p.t.find(x=>x.id===id);if(t)fid=t.fid;p.t=p.t.filter(x=>x.id!==id)})});selT=null;const o2=rec();if(fid&&!o2.plans.some(p=>p.t.some(t=>t.fid===fid)))safe(()=>L().target(fid,(H()&&H().id)||'',false))},
    // the rule sheet opens here, in the film (its sheets live with the film)
    sheet(fid){fview='Rule Sheets';selT=null;const run=()=>{safe(()=>L().filmHTML('Festivals'));safe(()=>L().open(fid))};if(ON()){go('Festivals');run()}else{GroveShell.tool('fest','Festivals');setTimeout(run,300)}},
    fview(v){if(v!==fview)atTop();fview=FV.includes(v)?v:'Targets';pick=false;safe(()=>L().filmHTML(fview==='Awards'?'Awards':'Festivals'));safe(()=>L().open(null));render()},
    redraw(){if(ON()&&['Plan','Festivals','Submissions','Screenings','Print'].includes(page))render()},
    // what-if
    wif(k,v){if(k==='k'){wi={k:v,v:''}}else{wi=Object.assign({k:'lock'},wi,{v})}render()},wifOff(){wi=null;render()},
    wifKeep(){if(!wi||!wi.v)return;const w=wi;wi=null;if(w.k==='lock'&&lockIso()){if(GrovePost.lockTo(w.v)===false)toast('Only the Producer or the Director moves picture lock');render()}else if(w.k==='lock'||w.k==='online')GroveFest.pset(w.k,w.v);else if(w.k==='rt')GroveFest.fset('rt',w.v);else if(w.k==='drop')mut(o=>{const p=plan(o);p.t=p.t.filter(t=>t.id!==w.v)})},
    // submissions
    sadd(){mut(o=>{const p=plan(o);const t=p.t[0];o.subs.push({id:nid(),d:today(),tid:'',fid:'',sec:'',kind:'Entry',cut:(cuts().slice(-1)[0]||{}).n||'',fee:'',plat:'FilmFreeway',st:'Planned',by:'',wv:'',last:'',notes:''})})},
    sset(id,k,v){mut(o=>{const s=o.subs.find(x=>x.id===id);if(!s)return false;if(k==='st'&&!s.fid&&v!=='Planned'){toast('Pick the festival first');soon();return false}
      if(k==='tid'){const was=s.fid;const t=tg(o,v);if(s.st==='Accepted'&&was&&was!==(t?t.fid:''))unAccept(o,s);s.tid=v;s.fid=t?t.fid:'';s.sec=t?t.sec:'';
        // accepted before its festival was picked (or moved to another one): the screening and the delivery follow now
        if(s.st==='Accepted'&&s.fid&&s.fid!==was){if(was)delete s.dlv;onAccept(o,s)}}else s[k]=['d','last','ans'].includes(k)?v:T(v);if(k==='st'){if(v==='Accepted')onAccept(o,s);else unAccept(o,s);const r={Offer:'yes',Accepted:'in',Declined:'pass',Rejected:'no'}[v];if(r)o.last={k:s.fid,s:r};if(v==='Planned')delete s.ey}})},
    sdel(id,b){if(!conf(b))return;mut(o=>{o.subs=o.subs.filter(x=>x.id!==id)})},
    pt(k,v){mut(o=>{o.pt=Object.assign({},o.pt,{[k]:T(v)})})},
    rep(k,v){mut(o=>{o.rep=Object.assign({fests:[]},o.rep,{[k]:T(v)})})},repF(f,on){mut(o=>{const R=o.rep=Object.assign({fests:[]},o.rep);R.fests=R.fests.filter(x=>x!==f);if(on)R.fests.push(f)})},
    copyHist(){const t=screeningText(rec());if(!t){toast('No public screenings or awards yet');return}window._fpCopied=t;try{navigator.clipboard.writeText(t).then(()=>toast('Screening history copied'),()=>toast('Screening history copied'))}catch(x){toast('Screening history copied')}},
    // screenings, awards, attending
    cadd(){mut(o=>{o.scr.push({id:nid(),d:'',fid:'',where:'',city:'',kind:'Festival',pub:'Public',label:''})})},
    cset(id,k,v){mut(o=>{const s=o.scr.find(x=>x.id===id);if(!s)return false;s[k]=k==='d'?v:T(v)})},cdel(id,b){if(!conf(b))return;mut(o=>{o.scr=o.scr.filter(x=>x.id!==id)})},
    aadd(){mut(o=>{o.aw.push({id:nid(),fid:'',d:'',n:'',kind:'Jury win',cash:'',laurel:false})})},
    aset(id,k,v){mut(o=>{const x=o.aw.find(y=>y.id===id);if(!x)return false;x[k]=k==='laurel'||k==='q'?!!v:k==='d'?v:T(v);if(k==='laurel')x.lz=1})},adel(id,b){if(!conf(b))return;mut(o=>{o.aw=o.aw.filter(x=>x.id!==id)})},
    attF(f){attF=f;ordr={};render()},
    at(f,k,v){mut(o=>{o.att[f]=Object.assign(AT0(),o.att[f],{[k]:k==='emb'?v:String(v||'').trim()})})},
    atl(f,k,i,c,v){mut(o=>{const A=o.att[f]=Object.assign(AT0(),o.att[f]);const L4=A[k]=A[k]||[];if(i==='add'){L4.push(k==='book'?{id:nid(),k:'Travel'}:k==='ev'?{id:nid(),k:'Event',st:'Considering'}:{id:nid()});fold['at-'+(k==='qa'?'talk':k)]=true}else if(i==='del')L4.splice(c,1);else{if(!L4[i])return false;L4[i][c]=['d','d2','sent'].includes(c)?v:['t','te','ar','qt'].includes(c)?t12(v):T(v)}})},
    // print
    prF(f){prF=f;render()},
    print(k,f){const s=src(k,f);if(!s().sel.length){toast('Nothing to print yet');return}if(k==='sp'&&Object.keys(overlaps(rec(),f)).length){fold.at=true;attF=f;go('Screenings');toast('Two commitments overlap. Settle them first');return}GrovePrint.print(s);if(ON())render()},
    // other tools
    incHTML,incAcc,incDeny,
    screenings(){try{const o=rec();if(!o.scr.length&&!o.aw.length)return null;return o.scr.filter(s=>s.d).map(s=>({id:s.id,d:s.d,n:(s.fid?L().nameOf(s.fid):s.where||'')+(s.label?' · '+s.label:''),k:s.kind==='Online'?'Online':'Screening',pub:s.pub||'Public'})).concat(o.aw.filter(x=>x.n).map(x=>({id:x.id,d:x.d||'',n:`${x.fid?L().short(L().nameOf(x.fid))+' · ':''}${x.n}`,k:'Award',pub:'Public',laurel:laurelOn(x)})))}catch(x){return null}},
    sub(h){try{const o=rec(h);const p=plan(o);if(!p.t.length)return 'Path · festivals · submissions';const ac=o.subs.filter(s=>s.st==='Accepted').length;return `${p.t.length} festival${p.t.length===1?'':'s'}${ac?` · ${ac} screening`:''}`}catch(x){return 'Path · festivals · submissions'}},
    _plan:()=>planData(),_sp:f=>spData(f),_ov:f=>overlaps(rec(),f),_rec:()=>rec(),_worked:()=>worked(rec()),_whatIf:()=>{const o=rec();return whatIf(o,plan(o))},_view:()=>view,_inc:()=>incFacts(),_src:(k,f)=>src(k,f)(),_film:()=>film(rec())};
})();
