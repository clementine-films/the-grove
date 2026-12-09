/* The Grove · Physical Production · DPRs (canvas mocks 32/33, agreed Dec 5–6).
   One Daily Production Report per shoot day, front and back, one page each. Built on her own DPR, refined to last
   beyond school: every part appears only when it's relevant to the production, and she can collapse parts she
   doesn't use (customizing a DPR = condensing / collapsing, never reflowing past one page front and back).
   Source of truth: what she types on the DPR. Times start from the planned times (call sheet / schedule) shown
   dashed until typed over; the day's scenes start as scheduled and she answers Shot / Part / Not shot / Omitted, plus
   Added and Retakes. On-Set Paperwork only SUGGESTS (a "Paperwork" chip she can take); it never overrides an answer.
   Records (area 'dpr'):  dpr~D  the day's answers     dprcfg  collapsed sections
   Payments are money: sens dprpay~D (k 'money'), kept so they flow into Budget & Books expenses once it exists. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const GC=()=>window.GroveCall,GO=()=>window.GroveOnset,GP=()=>window.GrovePeople;
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const clk=m=>m==null||m===''||isNaN(m)?'':clock(m);
  const parseT=v=>{const T=window.GroveTravel;if(T&&T.parseT)return T.parseT(v);const x=toClock(v);return x==null?(String(v).trim()?undefined:null):x};
  const dur=m=>{if(m==null||isNaN(m))return '';m=Math.max(0,Math.round(m));const h=Math.floor(m/60),n=m%60;return h?`${h} hr${n?' '+n+' min':''}`:`${n} min`};
  const money=n=>(+n||0).toLocaleString('en-US',{style:'currency',currency:'USD'});
  const plural=(n,w,p)=>`${n} ${n===1?w:(p||w+'s')}`;
  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['dpr'])};
  const dis=()=>canEdit()?'':'disabled';
  const days=()=>Object.keys(DAYS).map(Number).sort((x,y)=>x-y);
  const pcCan=k=>{const h=H();return !!h&&h.sensCan('money',k||'v')};
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

  const blank=()=>({t:{},sc:{},add:[],re:[],cast:{},crew:{},notes:'',ot:null,media:{},cl:{},eqn:null,tal:{},lr:{},meals:{},final:'',weather:null});
  function rec(d){const h=H();const r=h&&h.get('dpr~'+d);return Object.assign(blank(),r&&r.d?clone(r.d):{})}
  function put(d,o){const h=H();if(!h||!canEdit())return false;return h.put('dpr~'+d,{t:'dpr',ar:'dpr',w:['dpr'],d:o})}
  function mut(d,fn,keep){if(!canEdit()){toast('You can view the DPR, not change it');return}const o=rec(d);if(fn(o)===false)return;put(d,o);if(!keep)render()}
  function cfg(){const h=H();const r=h&&h.get('dprcfg');return Object.assign({hide:{}},r&&r.d?clone(r.d):{})}
  function mutCfg(fn){const h=H();if(!h||!canEdit())return;const c=cfg();fn(c);h.put('dprcfg',{t:'dprcfg',ar:'dpr',w:['dpr'],d:c});render()}
  function pay(d){const h=H();return Object.assign({rows:[]},clone((h&&h.sens('dprpay~'+d))||{}))}
  function mutPay(d,fn,keep){const h=H();if(!h||!pcCan('e')){toast('Payments are for people who can edit budget & money');return}const o=pay(d);if(fn(o)===false)return;h.sensPut('dprpay~'+d,'money',o);if(!keep)render()}

  // ---------- what the day was planned to be
  function M(d){try{return GC()?GC().model(d):null}catch(x){return null}}
  function F(d){try{return GO()?GO().feed(d):null}catch(x){return null}}
  const lay=()=>{const h=H();const r=h&&h.get('cslay');return (r&&r.d)||{}};
  const cs=d=>{const h=H();const r=h&&h.get('cs~'+d);return (r&&r.d)||{}};
  function crewBy(m,re){return m?m.crew.filter(x=>(x.titles||[]).some(t=>re.test(String(t).trim()))).map(x=>x.name).filter(Boolean):[]}
  // the scenes this day was scheduled to shoot (whole scenes, parts summed)
  function sched(d,m){m=m||M(d);const out=[];if(!m)return out;for(const r of m.scenes){const sc=String(r.sc);let x=out.find(y=>y.sc===sc);
      if(!x){const s=S[sc]||{};out.push(x={sc,e8:0,shots:0,cast:[],slug:[s.ie,s.set].filter(Boolean).join(' '),syn:s.syn||'',dn:s.dn||'',parts:0})}
      x.e8+=r.e8||0;x.shots+=+r.shots||0;x.parts++;for(const c of r.cast||[])if(!x.cast.includes(c))x.cast.push(c)}
    return out}

  // ---------- planned times, the paperwork's suggestions, and her answers
  const TIMES=[['call','Crew call'],['shoot','Sched. shooting call'],['first','Actual 1st shot'],['m1i','First meal in'],['m1o','First meal out'],['after','1st shot after lunch'],['m2i','2nd meal in'],['m2o','2nd meal out'],['wrap','Camera wrap'],['out','Last person out']];
  function planned(d,m){m=m||M(d);if(!m)return {};const meals=m.rows.filter(r=>r.kind==='MEAL');const m1=meals[0],m2=meals[1];const after=m1?m.scenes.find(r=>r.start>=m1.end-0.01):null;
    return {call:m.crewCall,shoot:m.first?m.first.start:null,first:m.first?m.first.start:null,m1i:m1?m1.start:null,m1o:m1?m1.end:null,after:after?after.start:null,m2i:m2?m2.start:null,m2o:m2?m2.end:null,wrap:m.wrapStart,out:m.release}}
  function sugg(d,f){f=f||F(d);if(!f)return {};return {first:f.first}}
  function times(d,o,m,f){o=o||rec(d);const p=planned(d,m);const s=sugg(d,f);const out={};
    for(const [k] of TIMES){const typed=o.t[k]!==undefined;out[k]={v:typed?o.t[k]:p[k],typed,plan:p[k],sug:s[k]}}
    const st=out.call.v,en=out.out.v;const total=st!=null&&en!=null?en-st:null;const ot=total!=null?Math.max(0,total-(+P.maxDay||12)*60):0;return {T:out,total,ot}}

  // Shot / Part / Not shot / Omitted for each scheduled scene; the paperwork's log only suggests
  function answers(d,o,m,f){o=o||rec(d);const L=sched(d,m);const log={};try{for(const r of (f||F(d)||{}).rows||[])log[r.sc]=r}catch(x){}
    const anyTakes=!!((f||F(d)||{}).takes);
    const rows=L.map(x=>{const A=o.sc[x.sc]||{};const lg=log[x.sc];const sug=anyTakes&&lg?(lg.st==='Complete'?'Shot':lg.st==='Part'?'Part':'Not shot'):null;
      const st=A.st||sug||'Shot';const pgSug=lg&&lg.st==='Part'&&lg.pg!=null?lg.pg:null;
      const pg=st==='Shot'?x.e8:st==='Part'?(A.pg!=null?A.pg:(pgSug!=null?pgSug:0)):0;
      return Object.assign({},x,{st,typed:!!A.st,sug,pg,pgT:A.pg!=null,pgSug,why:A.why||''})});
    const add=(o.add||[]).map(x=>({sc:String(x.sc),pg:x.pg!=null?x.pg:((S[x.sc]||{}).e8||0)}));
    const re=(o.re||[]).map(x=>String(x));
    return {rows,add,re,today:{n:rows.filter(r=>r.st==='Shot').length+add.length,pg:rows.reduce((s,r)=>s+r.pg,0)+add.reduce((s,r)=>s+r.pg,0)},
      omit:rows.filter(r=>r.st==='Omitted').map(r=>r.sc)}}
  function progress(d){const all=Object.keys(S);const tot={n:all.length,pg:all.reduce((s,k)=>s+((S[k]||{}).e8||0),0)};let prev={n:0,pg:0},om=0;const done=new Set();
    for(const k of days()){if(k>=d)break;const A=answers(k);prev.n+=A.today.n;prev.pg+=A.today.pg;om+=A.omit.length;A.rows.filter(r=>r.st==='Shot').forEach(r=>done.add(r.sc));A.add.forEach(r=>done.add(r.sc))}
    const A=answers(d);const to={n:prev.n+A.today.n,pg:prev.pg+A.today.pg};om+=A.omit.length;
    return {tot,prev,today:A.today,to,rem:{n:Math.max(0,tot.n-to.n-om),pg:Math.max(0,tot.pg-to.pg)},A}}

  // ---------- sections (each can be collapsed; each appears only when relevant)
  const FRONT=[['times','Recorded Times'],['prog','Script Progress'],['sched','Scheduled Scenes'],['cast','Cast'],['crew','Crew']];
  const BACK=[['notes','Notes / Explanations'],['ot','Overtime'],['media','Media Usage'],['cl','Card Log'],['eqn','Equipment / Tech Notes'],['tal','Talent Releases Log'],['lr','Locations & Releases Log'],['pay','Payments'],['meals','Meals / Catering'],['final','Final Comments'],['appr','Approval']];
  const hidden=k=>!!cfg().hide[k];
  function relevant(d,k,X){switch(k){case 'cast':return X.m&&(X.m.cast.length+X.m.dps.length)>0;case 'ot':return X.tm.ot>0||(X.o.ot&&X.o.ot.length);
    case 'tal':return X.m&&(X.m.cast.length+X.m.dps.length)>0;case 'lr':return X.m&&X.m.locs.length>0;case 'pay':return pcCan();default:return true}}
  const film=()=>{try{return GO()?GO().cfg().cams.some(c=>c.fmt==='Film'):false}catch(x){return false}};
  const digital=()=>{try{return GO()?GO().cfg().cams.some(c=>c.fmt!=='Film'):true}catch(x){return true}};

  let day=null,side='front',menu=false;
  function X(d){const o=rec(d);const m=M(d);const f=F(d);return {d,o,m,f,tm:times(d,o,m,f),pr:progress(d)}}

  // ---------- fields
  const tf=(k,x,fn,lab)=>{const w=!x.typed;const v=x.v;const sug=x.sug!=null&&(v==null||Math.round(x.sug)!==Math.round(v))?x.sug:null;
    return `<span class="dp-tf"><input class="${w?'w':''}" data-k="${e(k)}" ${dis()} value="${e(clk(v))}" aria-label="${e(lab)}" title="${w?'Planned time. Type over it to record what happened.':'Recorded'}" onchange="${fn}">${sug!=null&&canEdit()?`<button class="dp-sg" title="On-Set Paperwork suggests this" onclick="${fn.replace('this.value',a(clk(sug)))}">Paperwork ${e(clk(sug))}</button>`:''}</span>`};
  const inp=(k,v,fn,o)=>{o=o||{};return `<input data-k="${e(k)}" class="${o.cls||''}" ${dis()} value="${e(v??'')}" ${o.ph?`placeholder="${e(o.ph)}"`:''} aria-label="${e(o.label||k)}" onchange="${fn}">`};
  const sec=(k,t,body,extra)=>hidden(k)?'':`<section class="dp-sec" data-s="${k}"><div class="dp-sh"><h3>${t}</h3>${extra||''}<button class="dp-col" ${dis()} title="Collapse ${e(t)} on this production's DPR" onclick="GroveDPR.hide('${k}')">Collapse</button></div>${body}</section>`;

  // ---------- the page
  function frontHTML(Y){const {d,o,m,tm,pr}=Y;let h='<div class="dp-g2">';const T=tm.T;
    h+=sec('times','Recorded Times',`<table class="dp-t dp-kv"><tbody>${TIMES.map(([k,l])=>`<tr><td>${e(l)}</td><td>${tf('t:'+k,T[k],`GroveDPR.t('${k}',this.value)`,l)}</td></tr>`).join('')}
      <tr class="dp-tot"><td>Total day</td><td><b>${e(dur(tm.total))}</b></td></tr><tr class="dp-tot"><td>Overtime</td><td><b class="${tm.ot?'dp-o':''}">${tm.ot?e(dur(tm.ot)):'None'}</b></td></tr></tbody></table>
      <p class="dp-fine">Dashed times are the plan. Type over them with what happened; your times are the record.</p>`);
    const p=pr;const A=p.A;
    h+=sec('prog','Script Progress',`<table class="dp-t"><thead><tr><th></th><th>Scenes</th><th>Pages</th></tr></thead><tbody>${[['Script total',p.tot],['Previously shot',p.prev],['Today',p.today],['To date',p.to],['Remaining',p.rem]].map(([l,v])=>`<tr><td><b>${l}</b></td><td>${v.n}</td><td>${pages(v.pg)}</td></tr>`).join('')}</tbody></table>
      <h4>Today, scene by scene</h4><table class="dp-t"><thead><tr><th style="width:56px">Sc</th><th style="width:300px">Answer</th><th style="width:110px">Pages</th><th>If not shot: why / moved to</th></tr></thead><tbody>${A.rows.map(r=>`<tr><td><b>${e(r.sc)}</b></td>
        <td><div class="dp-seg ${r.typed?'':'w'}">${['Shot','Part','Not shot','Omitted'].map(s=>`<button class="${r.st===s?'on':''}" ${dis()} onclick="GroveDPR.sc(${a(r.sc)},'st','${s}')">${s}</button>`).join('')}</div>${!r.typed&&r.sug&&r.sug!=='Shot'?`<small class="dp-sgt">Paperwork suggests ${e(r.sug)}</small>`:''}</td>
        <td>${r.st==='Part'?inp('pg:'+r.sc,r.pgT||r.pgSug!=null?pages(r.pg):'',`GroveDPR.sc(${a(r.sc)},'pg',this.value)`,{cls:r.pgT?'':'w',ph:'e.g. 4/8',label:'Pages shot'}):pages(r.pg)}</td>
        <td>${r.st==='Not shot'||r.st==='Part'?inp('why:'+r.sc,r.why,`GroveDPR.sc(${a(r.sc)},'why',this.value)`,{label:'Why or moved to',ph:moved(d,r.sc)}):''}</td></tr>`).join('')||`<tr><td colspan="4" class="dp-none">No scenes scheduled on this day.</td></tr>`}</tbody></table>
      <div class="dp-row"><b>Added</b>${A.add.map(x=>`<span class="dp-chip">Sc ${e(x.sc)} · ${pages(x.pg)}<button ${dis()} aria-label="Remove" onclick="GroveDPR.addDel(${a(x.sc)})">×</button></span>`).join('')}${scPick('add',d)}
        <b style="margin-left:18px">Retakes</b>${A.re.map(x=>`<span class="dp-chip">Sc ${e(x)}<button ${dis()} aria-label="Remove" onclick="GroveDPR.reDel(${a(x)})">×</button></span>`).join('')}${scPick('re',d)}</div>`);
    h+='</div>';
    h+=sec('sched','Scheduled Scenes',`<table class="dp-t"><thead><tr><th>Sc.</th><th>Slug line</th><th>Synopsis</th><th>D/N</th><th>Cast</th><th>Pages</th><th>Shots</th></tr></thead><tbody>${sched(d,m).map(x=>`<tr><td><b>${e(x.sc)}</b></td><td>${e(x.slug)}</td><td>${e(x.syn)}</td><td>${e(x.dn)}</td><td>${e(x.cast.join(', '))}</td><td>${pages(x.e8)}</td><td>${x.shots||''}</td></tr>`).join('')}
      <tr class="dp-tot"><td colspan="5"><b>Total scheduled</b></td><td><b>${pages(sched(d,m).reduce((s,x)=>s+x.e8,0))}</b></td><td></td></tr></tbody></table>`);
    if(relevant(d,'cast',Y)){const CF=[['hmu','HMU'],['rep','Report'],['on','On set'],['wrap','Wrap'],['mi','Meal in'],['mo','Meal out'],['leave','Leave loc.']];
      h+=sec('cast','Cast',`<table class="dp-t dp-tm"><thead><tr><th>#</th><th>Cast</th><th>Character</th><th>Status</th>${CF.map(c=>`<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${castRows(Y).map(x=>`<tr><td>${e(x.no)}</td><td><b>${e(x.name)}</b></td><td>${e(x.ch)}</td><td>${e(x.status)}</td>${CF.map(([k,l])=>`<td>${tf('c:'+x.key+':'+k,x.T[k],`GroveDPR.cast(${a(x.key)},'${k}',this.value)`,l)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="dp-fine">SW Start/Work · W Work · WF Work/Finish · H Hold</p>`)}
    const CR=crewRows(Y);
    h+=sec('crew','Crew',CR.length?`<table class="dp-t dp-tm"><thead><tr><th>#</th><th>Department</th><th>Title</th><th>Name</th><th>In</th><th>Out</th><th>Notes</th></tr></thead><tbody>${CR.map((x,i)=>`<tr><td>${i+1}</td><td>${e(x.dept)}</td><td>${e(x.title)}</td><td><b>${e(x.name)}</b></td><td>${tf('w:'+x.id+':in',x.T.in,`GroveDPR.crew(${a(x.id)},'in',this.value)`,'In')}</td><td>${tf('w:'+x.id+':out',x.T.out,`GroveDPR.crew(${a(x.id)},'out',this.value)`,'Out')}</td><td>${inp('w:'+x.id+':n',x.note,`GroveDPR.crew(${a(x.id)},'note',this.value)`,{label:'Notes'})}</td></tr>`).join('')}
      <tr class="dp-tot"><td colspan="6"><b>Total crew (unique names)</b></td><td><b>${new Set(CR.map(x=>x.name)).size}</b></td></tr></tbody></table>`:`<div class="dp-none">No crew working this day. Add crew in People.</div>`);
    return h}
  function moved(d,sc){for(const k of days()){if(k===d)continue;const m=M(k);if(m&&m.scenes.some(r=>String(r.sc)===String(sc)))return `e.g. moved to Day ${k}`}return 'Why'}
  function scPick(kind,d){if(!canEdit())return '';const have=new Set(sched(d).map(x=>x.sc));const o=rec(d);const used=kind==='add'?o.add.map(x=>String(x.sc)):o.re.map(String);
    const L=Object.keys(S).filter(k=>(kind==='re'||!have.has(k))&&!used.includes(k)).sort((x,y)=>(typeof scCmp==='function'?scCmp(x,y):String(x).localeCompare(String(y),undefined,{numeric:true})));
    return `<select class="dp-pick" onchange="GroveDPR.${kind}(this.value)" aria-label="${kind==='add'?'Add a scene shot today':'Add a retake'}"><option value="">+ Scene</option>${L.map(k=>`<option>${e(k)}</option>`).join('')}</select>`}
  function castRows(Y){const {o,m}=Y;if(!m)return [];const mi=planned(Y.d,m).m1i,mo=planned(Y.d,m).m1o;const L=[];
    const T=(key,k,plan)=>{const v=(o.cast[key]||{})[k];return {v:v!==undefined?v:plan,typed:v!==undefined,plan}};
    const eatsAt=(x)=>mi!=null&&x.first<=mi&&x.last>=mo;
    for(const x of m.cast){const key='c'+x.ck;L.push({key,no:x.ck,name:x.name,ch:x.ch,status:x.status,T:{hmu:T(key,'hmu',x.hmu),rep:T(key,'rep',x.call),on:T(key,'on',x.onset),wrap:T(key,'wrap',x.release),mi:T(key,'mi',eatsAt(x)?mi:null),mo:T(key,'mo',eatsAt(x)?mo:null),leave:T(key,'leave',x.release)}})}
    for(const x of m.dps){const key='d'+x.role;L.push({key,no:'DP',name:x.name,ch:x.role,status:'',T:{hmu:T(key,'hmu',x.hmu),rep:T(key,'rep',x.call),on:T(key,'on',x.onset),wrap:T(key,'wrap',x.release),mi:T(key,'mi',eatsAt(x)?mi:null),mo:T(key,'mo',eatsAt(x)?mo:null),leave:T(key,'leave',x.release)}})}
    return L}
  function crewRows(Y){const {o,m}=Y;if(!m)return [];const order=GP()&&GP().deptOrder?GP().deptOrder():[];
    // departments and their order follow the call sheet's Crew layout
    let CO=null;try{CO=window.GroveSheets&&GroveSheets.crewOrder?GroveSheets.crewOrder(m.crew.filter(x=>!x.off)):null}catch(z){}const gi=r=>CO?(CO.seq.indexOf(r.g)<0?999:CO.seq.indexOf(r.g)):(r.dept==='PRODUCTION'?-1:order.indexOf(r.dept));
    return m.crew.filter(x=>!x.off).map(x=>{const c=o.crew[x.id]||{};const T=(k,p)=>({v:c[k]!==undefined?c[k]:p,typed:c[k]!==undefined,plan:p});
      const pin=o.t.call!=null&&Math.round(x.call)===Math.round(m.crewCall)?o.t.call:x.call,pout=o.t.out!=null&&Math.round(x.release)===Math.round(m.release)?o.t.out:x.release;
      const g=CO?(CO.of[x.id]||x.dept):x.dept;return {id:x.id,g,dept:CO?CO.name(g):x.dept,title:x.title,name:x.name,T:{in:T('in',pin),out:T('out',pout)},note:c.note||''}}).map((r,n)=>[r,n]).sort((p,q)=>gi(p[0])-gi(q[0])||p[1]-q[1]).map(p=>p[0])}

  function mediaRows(Y){const out=[];let prev={cards:0,gb:0,bk:0,rolls:0,ft:0};
    for(const k of days()){if(k>=Y.d)break;const v=mediaOf(k);prev.cards+=v.cards;prev.gb+=v.gb;prev.bk+=v.bk;prev.rolls+=v.rolls;prev.ft+=v.ft}
    const t=mediaOf(Y.d);return {prev,today:t,to:{cards:prev.cards+t.cards,gb:prev.gb+t.gb,bk:prev.bk+t.bk,rolls:prev.rolls+t.rolls,ft:prev.ft+t.ft}}}
  function mediaOf(d){const o=rec(d);const f=F(d)||{cards:[],rolls:[]};const dg=(f.cards||[]).filter(c=>c.fmt!=='Film');const M_=o.media||{};
    const sCards=dg.length,sGb=dg.reduce((s,c)=>s+(parseFloat(c.gb)||0),0),sBk=dg.filter(c=>c.chk).length;
    const R=f.rolls||[];const sRolls=R.length,sFt=R.reduce((s,r)=>s+(parseFloat(r.good)||0)+(parseFloat(r.ng)||0)+(parseFloat(r.waste)||0),0);
    const pick=(k,s)=>M_[k]!=null&&M_[k]!==''?parseFloat(M_[k])||0:s;
    return {cards:pick('cards',sCards),gb:pick('gb',sGb),bk:pick('bk',sBk),rolls:pick('rolls',sRolls),ft:pick('ft',sFt),drv:M_.drv||'',sug:{cards:sCards,gb:sGb,bk:sBk,rolls:sRolls,ft:sFt},typed:M_}}
  function cardLog(Y){const o=Y.o;const f=Y.f||{cards:[],rolls:[]};let takes=[],files='';try{const r=GO().rec(Y.d);takes=r.takes;files=f.fileRange}catch(x){}
    const L=[];const seen=new Set();for(const c of (f.cards||[])){if(seen.has(c.n))continue;seen.add(c.n);
      const tk=takes.filter(t=>Object.values(t.cm||{}).some(v=>String((v||{}).card||'').trim()===c.n));const by={};tk.forEach(t=>{(by[t.sc]=by[t.sc]||[]).push(t.sc+t.sh)});
      const desc=Object.entries(by).map(([sc,L2])=>`Sc ${sc} (${[...new Set(L2)].join(', ')})`).join(', ');const x=o.cl[c.n]||{};
      L.push({n:c.n,desc:x.desc!=null?x.desc:desc,descT:x.desc!=null,audio:x.audio!=null?x.audio:(files?`Files ${files}`:''),audioT:x.audio!=null,note:x.note||''})}
    for(const n of Object.keys(o.cl))if(!seen.has(n)){const x=o.cl[n];L.push({n,desc:x.desc||'',descT:true,audio:x.audio||'',audioT:true,note:x.note||''})}
    return L}

  function backHTML(Y){const {d,o,m,f,tm}=Y;let h='';
    h+=sec('notes','Notes / Explanations',`<textarea class="dp-ta" data-k="notes" ${dis()} placeholder="Safety meeting, delays and why, anything the reader needs to know" onchange="GroveDPR.set('notes',this.value)">${e(o.notes)}</textarea>`);
    if(relevant(d,'ot',Y)){const R=o.ot||[{who:'Full crew',amt:tm.ot,why:''}];const typed=!!o.ot;
      h+=sec('ot','Overtime',`<table class="dp-t"><thead><tr><th>Who</th><th style="width:150px">How much</th><th>Reason</th><th style="width:26px"></th></tr></thead><tbody>${R.map((r,i)=>`<tr><td>${inp('ot'+i+':w',r.who,`GroveDPR.ot(${i},'who',this.value)`,{cls:typed?'':'w',label:'Who'})}</td><td>${inp('ot'+i+':a',dur(r.amt),`GroveDPR.ot(${i},'amt',this.value)`,{cls:typed?'':'w',label:'How much',ph:'e.g. 55 min'})}</td><td>${inp('ot'+i+':r',r.why,`GroveDPR.ot(${i},'why',this.value)`,{label:'Reason'})}</td><td class="dp-x">${typed&&canEdit()?`<button aria-label="Remove" onclick="GroveDPR.otDel(${i})">×</button>`:''}</td></tr>`).join('')}</tbody></table><div class="dp-row"><button class="dp-b" ${dis()} onclick="GroveDPR.otAdd()">+ Row</button></div>`,'<span class="dp-fine">only when there was overtime</span>')}
    {const R=mediaRows(Y);const t=R.today;const fld=(k,v,sug,lab)=>inp('md:'+k,v,`GroveDPR.media('${k}',this.value)`,{cls:t.typed[k]!=null&&t.typed[k]!==''?'':'w',label:lab})+(t.typed[k]!=null&&t.typed[k]!==''&&+t.typed[k]!==+sug&&sug?`<small class="dp-sgt">Paperwork ${e(sug)}</small>`:'');
      let b='';if(digital())b+=`<table class="dp-t"><thead><tr><th></th><th># of cards used</th><th>Shot (GB)</th><th>Backup checked?</th><th>Drives with</th></tr></thead><tbody>
        <tr><td><b>Previously</b></td><td>${R.prev.cards}</td><td>${R.prev.gb||''}</td><td>${R.prev.bk}</td><td></td></tr>
        <tr><td><b>Today</b></td><td>${fld('cards',t.cards,t.sug.cards,'Cards used today')}</td><td>${fld('gb',t.gb||'',t.sug.gb,'Gigabytes shot today')}</td><td>${fld('bk',t.bk,t.sug.bk,'Backups checked')}</td><td>${inp('md:drv',t.drv,`GroveDPR.media('drv',this.value)`,{label:'Drives with'})}</td></tr>
        <tr class="dp-tot"><td><b>To date</b></td><td><b>${R.to.cards}</b></td><td><b>${R.to.gb||''}</b></td><td><b>${R.to.bk}</b></td><td></td></tr></tbody></table>`;
      if(film())b+=`<table class="dp-t"><thead><tr><th></th><th>Rolls used</th><th>Footage exposed (ft)</th></tr></thead><tbody><tr><td><b>Previously</b></td><td>${R.prev.rolls}</td><td>${R.prev.ft}</td></tr><tr><td><b>Today</b></td><td>${fld('rolls',t.rolls,t.sug.rolls,'Rolls used today')}</td><td>${fld('ft',t.ft,t.sug.ft,'Feet exposed today')}</td></tr><tr class="dp-tot"><td><b>To date</b></td><td><b>${R.to.rolls}</b></td><td><b>${R.to.ft}</b></td></tr></tbody></table>`;
      h+=sec('media','Media Usage',b+`<p class="dp-fine">Dashed numbers come from the Camera Reports' Cards / Rolls &amp; Lab boxes. Type over them to hold your own.</p>`)}
    {const L=cardLog(Y);h+=sec('cl','Card Log',`<table class="dp-t"><thead><tr><th style="width:120px">Card / Roll #</th><th>Footage description</th><th>Audio</th><th>Notes</th></tr></thead><tbody>${L.map(x=>`<tr><td><b>${e(x.n)}</b></td><td>${inp('cl:'+x.n+':d',x.desc,`GroveDPR.cl(${a(x.n)},'desc',this.value)`,{cls:x.descT?'':'w',label:'Footage description'})}</td><td>${inp('cl:'+x.n+':a',x.audio,`GroveDPR.cl(${a(x.n)},'audio',this.value)`,{cls:x.audioT?'':'w',label:'Audio'})}</td><td>${inp('cl:'+x.n+':n',x.note,`GroveDPR.cl(${a(x.n)},'note',this.value)`,{label:'Notes'})}</td></tr>`).join('')||`<tr><td colspan="4" class="dp-none">No cards or rolls logged yet. They come from the Camera Reports, or add one here.</td></tr>`}</tbody></table>${canEdit()?`<div class="dp-row"><input class="dp-new" placeholder="Card or roll #" aria-label="New card or roll" onchange="GroveDPR.clAdd(this.value)"></div>`:''}`)}
    {const sug=(f&&f.loss||[]).map(x=>`${x.item}: ${String(x.kind||'Lost').toLowerCase()}${x.what?' ('+x.what+')':''}`).join('. ');const v=o.eqn!=null?o.eqn:sug;
      h+=sec('eqn','Equipment / Tech Notes',`<textarea class="dp-ta ${o.eqn!=null?'':'w'}" data-k="eqn" ${dis()} placeholder="Missing or damaged gear, tech problems" onchange="GroveDPR.set('eqn',this.value)">${e(v)}</textarea>${o.eqn==null&&sug?'<p class="dp-fine">Dashed: from the Equipment Checklist\'s Loss &amp; Damage.</p>':''}`)}
    if(relevant(d,'tal',Y)){const L=(m.cast.map(x=>({k:'c'+x.ck,name:x.name,role:x.ch||'Cast'}))).concat(m.dps.map(x=>({k:'d'+x.role,name:x.name,role:`Day Player · ${x.role}`})));
      h+=sec('tal','Talent Releases Log',`<table class="dp-t"><thead><tr><th style="width:90px">Log #</th><th>Name</th><th>Where it's filed</th><th>Role</th><th style="width:130px">Any releases missing?</th><th>Why?</th></tr></thead><tbody>${L.map(x=>{const v=o.tal[x.k]||{};const fn=k=>`GroveDPR.tal(${a(x.k)},'${k}',this.value)`;
        return `<tr><td>${inp('tl:'+x.k+':l',v.log,fn('log'),{label:'Log number'})}</td><td><b>${e(x.name||'Not cast yet')}</b></td><td>${inp('tl:'+x.k+':w',v.where,fn('where'),{label:'Where it is filed'})}</td><td>${e(x.role)}</td><td><select ${dis()} onchange="${fn('miss')}">${['','No','Yes'].map(s=>`<option ${v.miss===s?'selected':''}>${s}</option>`).join('')}</select></td><td>${inp('tl:'+x.k+':y',v.why,fn('why'),{label:'Why'})}</td></tr>`}).join('')}</tbody></table>`)}
    if(relevant(d,'lr',Y)){h+=sec('lr','Locations & Releases Log',`<table class="dp-t"><thead><tr><th style="width:90px">Log #</th><th>Location</th><th>Owner name</th><th>Scenes</th><th style="width:130px">Any releases missing?</th><th>Why?</th></tr></thead><tbody>${m.locs.map(x=>{const v=o.lr[x.n]||{};const lo=LOCS[x.n]||{};const sugM=lo.rel==='Signed'?'No':lo.rel?'Yes':'';const miss=v.miss!=null?v.miss:sugM;const fn=k=>`GroveDPR.lr(${a(x.n)},'${k}',this.value)`;
      return `<tr><td>${inp('lr:'+x.n+':l',v.log,fn('log'),{label:'Log number'})}</td><td><b>${e(x.n)}</b></td><td>${inp('lr:'+x.n+':o',v.owner!=null?v.owner:(lo.contact||''),fn('owner'),{cls:v.owner!=null?'':'w',label:'Owner name'})}</td><td>${e(x.scs.join(', '))}</td><td><select class="${v.miss!=null?'':'w'}" ${dis()} onchange="${fn('miss')}">${['','No','Yes'].map(s=>`<option ${miss===s?'selected':''}>${s}</option>`).join('')}</select></td><td>${inp('lr:'+x.n+':y',v.why!=null?v.why:(lo.rel&&lo.rel!=='Signed'?'Release '+lo.rel.toLowerCase():''),fn('why'),{cls:v.why!=null?'':'w',label:'Why'})}</td></tr>`}).join('')}</tbody></table>`)}
    if(relevant(d,'pay',Y)){const p=pay(d);const ed=pcCan('e');const tot=p.rows.reduce((s,r)=>s+(+r.amt||0),0);
      h+=sec('pay','Payments',`<table class="dp-t"><thead><tr><th>To whom</th><th>For what</th><th style="width:130px">Amount</th><th style="width:110px">Rcpt #</th><th style="width:26px"></th></tr></thead><tbody>${p.rows.map((r,i)=>{const fn=k=>`GroveDPR.pay(${i},'${k}',this.value)`;const di=ed?'':'disabled';
        return `<tr><td><input ${di} data-k="py${i}:t" value="${e(r.to)}" aria-label="To whom" onchange="${fn('to')}"></td><td><input ${di} data-k="py${i}:w" value="${e(r.what)}" aria-label="For what" onchange="${fn('what')}"></td><td><input ${di} data-k="py${i}:a" value="${e(r.amt)}" placeholder="$" aria-label="Amount" onchange="${fn('amt')}"></td><td><input ${di} data-k="py${i}:r" value="${e(r.rc)}" aria-label="Receipt number" onchange="${fn('rc')}"></td><td class="dp-x">${ed?`<button aria-label="Remove" onclick="GroveDPR.payDel(${i})">×</button>`:''}</td></tr>`}).join('')}
        <tr class="dp-tot"><td colspan="2"><b>Total paid today</b></td><td><b>${money(tot)}</b></td><td colspan="2"></td></tr></tbody></table><div class="dp-row"><button class="dp-b" ${ed?'':'disabled'} onclick="GroveDPR.payAdd()">+ Payment</button></div>`,'<span class="dp-fine">kept for Budget &amp; Books expenses</span>')}
    {const T=tm.T;const ml=o.meals||{};const cat=(m&&m.places&&m.places.Catering&&m.places.Catering.op)?(m.places.Catering.op.name||''):'';const mv=(k,lab,sug)=>inp('ml:'+k,ml[k]!=null?ml[k]:(sug||''),`GroveDPR.meal('${k}',this.value)`,{cls:ml[k]!=null?'':'w',label:lab});
      const crewN=m?m.crew.filter(x=>!x.off).length+m.cast.length+m.dps.length:0;
      h+=sec('meals','Meals / Catering',`<table class="dp-t dp-kv"><tbody><tr><td>First meal</td><td>${T.m1i.v!=null?e(clk(T.m1i.v))+' – '+e(clk(T.m1o.v)):'—'}</td><td>Meals ordered</td><td>${mv('ord','Meals ordered',crewN||'')}</td></tr>
        <tr><td>Second meal / break</td><td>${T.m2i.v!=null?e(clk(T.m2i.v))+' – '+e(clk(T.m2o.v)):'—'}</td><td>Plate count</td><td>${mv('plates','Plate count')}</td></tr><tr><td>Substantials</td><td>${mv('subs','Substantials')}</td><td>Caterer</td><td>${mv('cat','Caterer',cat)}</td></tr></tbody></table>`)}
    h+=sec('final','Final Comments',`<textarea class="dp-ta" data-k="final" ${dis()} onchange="GroveDPR.set('final',this.value)">${e(o.final)}</textarea>`);
    h+=sec('appr','Approval',`<table class="dp-t dp-kv"><tbody><tr><td>Producer</td><td>${e(crewBy(m,/producer/i).join(', '))}</td><td>Date</td><td></td></tr><tr><td>Director</td><td>${e(crewBy(m,/^director$/i).join(', '))}</td><td></td><td></td></tr><tr><td>1st AD</td><td>${e(crewBy(m,/^1st\s*ad$|first assistant director/i).join(', '))}</td><td>Date</td><td></td></tr></tbody></table><div class="dp-row" style="display:flex;gap:10px;align-items:center"><label style="display:flex;gap:6px;align-items:center;font-weight:900"><input type="checkbox" ${dis()} ${o.appr?'checked':''} onchange="GroveDPR.set('appr',this.checked?Date.now():null)"> Approved</label>${o.appr?`<span class="dp-fine">${e(new Date(o.appr).toLocaleDateString('en-US',{month:'short',day:'numeric'}))}</span>`:''}<span class="dp-fine">Signed on paper.</span></div>`);
    return h}

  function pageHTML(){const ks=days();if(!ks.length)return `<div class="dp-empty">No shoot days yet. Build the Schedule first.</div>`;
    if(!ks.includes(day)){const done=ks.filter(k=>{const h=H();return h&&h.get('dpr~'+k)});day=done.length?done.at(-1):ks[0]}
    const Y=X(day);const dt=DAYS[day]||{};const c=cfg();const hid=FRONT.concat(BACK).filter(([k])=>c.hide[k]);
    const rail=`<div class="dp-rail">${ks.map(k=>{const h=H();const has=h&&h.get('dpr~'+k);return `<button class="${k===day?'on':''}" onclick="GroveDPR.day(${k})"><b>Day ${k}</b>${e((DAYS[k]||{}).date||'')}<i>${has?'Started':'Not started'}</i></button>`}).join('')}</div>`;
    const wx=cs(day);const w=Y.o.weather!=null?Y.o.weather:[wx.weather,wx.hi||wx.lo?`${wx.hi||''}° / ${wx.lo||''}°`:''].filter(Boolean).join(' · ');
    let h=`<div class="dp-top"><div><h1>DPR · Day ${day} of ${ks.length}</h1><div class="dp-sub">${e(dt.date||'')} · ${e(Y.m?Y.m.locs.map(x=>x.n).join(', '):'')} · Weather ${inp('wx',w,"GroveDPR.set('weather',this.value)",{cls:Y.o.weather!=null?'':'w',label:'Weather'})}</div></div>
      <div class="dp-sp"><span id="dpFit" class="dp-fit"></span><button class="dp-b" onclick="GroveOnset.open(${day})">Day ${day} packet</button>${GrovePrint.bwToggle()}<button class="dp-b o" onclick="GroveDPR.print()">Print DPR</button></div></div>
      <div class="dp-tabs"><button class="${side==='front'?'on':''}" onclick="GroveDPR.side('front')">Front</button><button class="${side==='back'?'on':''}" onclick="GroveDPR.side('back')">Back</button>${hid.length?`<span class="dp-hid">Collapsed: ${hid.map(([k,l])=>`<button ${dis()} onclick="GroveDPR.show('${k}')">${e(l)} ↺</button>`).join('')}</span>`:''}</div>`;
    h+=side==='front'?frontHTML(Y):backHTML(Y);
    return `<div class="dp-wrap">${rail}<div class="dp-main">${h}</div></div>`}

  // ---------- Script Progress (every scene, across days)
  function progHTML(){const ks=days();const st={};for(const k of ks){const A=answers(k);for(const r of A.rows){const x=st[r.sc]=st[r.sc]||[];x.push({d:k,st:r.st,typed:r.typed})}for(const r of A.add)(st[r.sc]=st[r.sc]||[]).push({d:k,st:'Added',typed:true});for(const sc of A.re)(st[sc]=st[sc]||[]).push({d:k,st:'Retake',typed:true})}
    const all=Object.keys(S).sort((x,y)=>(typeof scCmp==='function'?scCmp(x,y):String(x).localeCompare(String(y),undefined,{numeric:true})));
    const fin=sc=>{const L=st[sc]||[];if(L.some(x=>x.st==='Omitted'))return 'Omitted';if(L.some(x=>x.st==='Shot'||x.st==='Added'))return 'Shot';if(L.some(x=>x.st==='Part'))return 'Part';return L.length?'Not shot yet':'Unscheduled'};
    const n=k=>all.filter(sc=>fin(sc)===k).length;
    return `<div class="dp-top"><div><h1>Script Progress</h1><div class="dp-sub">From each day's DPR answers. Days without answers count as scheduled.</div></div></div>
      <div class="dp-sum">${['Shot','Part','Not shot yet','Omitted','Unscheduled'].map(k=>`<div><span>${k}</span><b>${n(k)}</b></div>`).join('')}</div>
      <table class="dp-t"><thead><tr><th style="width:60px">Sc</th><th>Set</th><th style="width:80px">Pages</th><th style="width:130px">Status</th><th>By day</th></tr></thead><tbody>${all.map(sc=>{const s=S[sc]||{};return `<tr><td><b>${e(sc)}</b></td><td>${e([s.ie,s.set].filter(Boolean).join(' '))}</td><td>${pages(s.e8||0)}</td><td><b>${e(fin(sc))}</b></td><td>${(st[sc]||[]).map(x=>`<a class="dp-dl ${x.typed?'':'w'}" onclick="GroveDPR.open(${x.d})">Day ${x.d}: ${e(x.st)}</a>`).join(' ')}</td></tr>`}).join('')}</tbody></table>`}

  // ---------- print: front and back, one page each
  const pcss=`<style>
  .dpp{font:9px Lato,sans-serif;color:#111;--th:#bd5103;--lt:#f6e6da}.pgx.bw .dpp{--th:#111!important;--lt:#ececec!important}.dpp table{width:100%;border-collapse:collapse;margin-bottom:5px}.dpp th,.dpp td{border:1px solid #111;padding:2px 4px;text-align:left;vertical-align:middle;font-size:9px;white-space:normal;height:auto;line-height:1.25}.dpp td b{font-weight:900}
  .dpp .hd .r b{font:900 8px Lato,sans-serif;letter-spacing:.06em}.dpp .hd>div:first-child b{font:900 9px Lato,sans-serif}
  .dpp th{position:static;white-space:normal;background:var(--lt);color:#111;font-weight:900;font-size:7.5px;letter-spacing:.04em;text-transform:uppercase}.dpp h3{background:var(--th);color:#fff;font:900 8.5px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin:6px 0 0;padding:3px 5px}
  .dpp .hd{display:grid;grid-template-columns:1fr 1.4fr 1fr;align-items:center;border-bottom:2px solid var(--th);padding-bottom:5px;margin-bottom:5px}.dpp .hd .t{text-align:center}.dpp .hd .t b{display:block;font:600 17px "EB Garamond",serif}.dpp .hd .t span{font:900 10px Lato,sans-serif;letter-spacing:.1em}
  .dpp .hd .r{text-align:right}.dpp .k{font-weight:900;font-size:7.5px;text-transform:uppercase;background:var(--lt)}.dpp .g2{display:grid;grid-template-columns:1fr 1.3fr;gap:8px}
  .dpp .bx{border:1px solid #111;min-height:34px;padding:3px 5px;white-space:pre-wrap;margin-bottom:5px}.dpp .dtt td{font-weight:900;border:1px solid #111;background:#fff}.dpp .ft{display:flex;justify-content:space-between;font-weight:700;font-size:8px;margin-top:4px}</style>`;
  function printHTML(d){const Y=X(d);const {o,m,tm,pr}=Y;const T=tm.T;const L=lay();const ks=days();const thC=/^#[0-9a-f]{6}$/i.test(L.theme||'')?L.theme:'#bd5103';const thS=`--th:${thC};--lt:${'#'+[1,3,5].map(i=>Math.round(parseInt(thC.substr(i,2),16)*0.14+255*0.86).toString(16).padStart(2,'0')).join('')}`;const prods=crewBy(m,/producer/i),ad=crewBy(m,/^1st\s*ad$|first assistant director/i),dir=crewBy(m,/^director$/i);
    const wx=cs(d);const w=o.weather!=null?o.weather:[wx.weather,wx.hi||wx.lo?`${wx.hi||''}° / ${wx.lo||''}°`:''].filter(Boolean).join(' · ');
    const iso=ks.map(k=>DAYS[k]&&DAYS[k].date).filter(Boolean);const H_=(k,t)=>hidden(k)?'':`<h3>${t}</h3>`;
    let f=`<section class="prpage portrait"><div class="dpp" style="${thS}">${pcss}<div class="hd prhd"><div><b>${e([L.company,L.program].filter(x=>String(x||'').trim()).join(' | '))}</b></div><div class="t"><b>${e(PROD.title||'')}</b><span>DAILY PRODUCTION REPORT</span></div><div class="r"><b>PRODUCERS</b> ${e(prods.join(', '))}<br><b>1ST AD</b> ${e(ad.join(', '))}</div></div>
      <table><tbody><tr><td class="k">Day</td><td>Day ${d} of ${ks.length}</td><td class="k">Shoot date</td><td>${e((DAYS[d]||{}).date||'')}</td><td class="k">Start · End</td><td>${e(iso[0]||'')} · ${e(iso.at(-1)||'')}</td></tr><tr><td class="k">Director</td><td>${e(dir.join(', '))}</td><td class="k">Weather</td><td colspan="3">${e(w)}</td></tr></tbody></table>`;
    const showT=!hidden('times'),showP=!hidden('prog');
    if(showT||showP){f+=`<div class="${showT&&showP?'g2':''}">`;
      if(showT)f+=`<div><h3>Recorded times</h3><table><tbody>${TIMES.map(([k,l])=>`<tr><td class="k">${e(l)}</td><td>${e(clk(T[k].v))||'—'}</td></tr>`).join('')}<tr class="dtt"><td class="k">Total day</td><td>${e(dur(tm.total))}</td></tr><tr class="dtt"><td class="k">Overtime</td><td>${tm.ot?e(dur(tm.ot)):'—'}</td></tr></tbody></table></div>`;
      if(showP){const p=pr,A=p.A;const list=st=>A.rows.filter(r=>r.st===st).map(r=>r.sc+(r.why?' ('+r.why+')':''));
        f+=`<div><h3>Script progress</h3><table><thead><tr><th></th><th>Scenes</th><th>Pages</th></tr></thead><tbody>${[['Script total',p.tot],['Previously shot',p.prev],['Today',p.today],['To date',p.to],['Remaining',p.rem]].map(([l,v])=>`<tr><td class="k">${l}</td><td>${v.n}</td><td>${pages(v.pg)}</td></tr>`).join('')}</tbody></table>
          <table><tbody><tr><td class="k">Shot</td><td>${e(list('Shot').join(', ')||'—')}</td></tr><tr><td class="k">Part</td><td>${e(A.rows.filter(r=>r.st==='Part').map(r=>`${r.sc} (${pages(r.pg)}${r.why?', '+r.why:''})`).join(', ')||'—')}</td></tr><tr><td class="k">Not shot</td><td>${e(list('Not shot').join(', ')||'—')}</td></tr><tr><td class="k">Added</td><td>${e(A.add.map(x=>x.sc).join(', ')||'—')}</td></tr><tr><td class="k">Retakes</td><td>${e(A.re.join(', ')||'—')}</td></tr><tr><td class="k">Omitted</td><td>${e(list('Omitted').join(', ')||'—')}</td></tr></tbody></table></div>`}
      f+=`</div>`}
    if(!hidden('sched')){const SS=sched(d,m);f+=`<h3>Scheduled scenes</h3><table><thead><tr><th>Sc.</th><th>Slug line</th><th>Synopsis</th><th>D/N</th><th>Cast</th><th>Pages</th><th>Shots</th></tr></thead><tbody>${SS.map(x=>`<tr><td><b>${e(x.sc)}</b></td><td>${e(x.slug)}</td><td>${e(x.syn)}</td><td>${e(x.dn)}</td><td>${e(x.cast.join(', '))}</td><td>${pages(x.e8)}</td><td>${x.shots||''}</td></tr>`).join('')}<tr class="dtt"><td colspan="5">TOTAL SCHEDULED</td><td>${pages(SS.reduce((s,x)=>s+x.e8,0))}</td><td></td></tr></tbody></table>`}
    if(relevant(d,'cast',Y)&&!hidden('cast'))f+=`<h3>Cast <span style="font-weight:700;letter-spacing:0;text-transform:none">SW Start/Work · W Work · WF Work/Finish · H Hold</span></h3><table><thead><tr><th>#</th><th>Cast</th><th>Character</th><th>Status</th><th>HMU</th><th>Report</th><th>On set</th><th>Wrap</th><th>Meal in</th><th>Meal out</th><th>Leave loc.</th></tr></thead><tbody>${castRows(Y).map(x=>`<tr><td>${e(x.no)}</td><td><b>${e(x.name)}</b></td><td>${e(x.ch)}</td><td>${e(x.status)}</td>${['hmu','rep','on','wrap','mi','mo','leave'].map(k=>`<td>${e(clk(x.T[k].v))||'—'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    if(!hidden('crew')){const CR=crewRows(Y);f+=`<h3>Crew</h3><table><thead><tr><th>#</th><th>Department</th><th>Title</th><th>Name</th><th>In</th><th>Out</th><th>Notes</th></tr></thead><tbody>${CR.map((x,i)=>`<tr><td>${i+1}</td><td>${e(x.dept)}</td><td>${e(x.title)}</td><td>${e(x.name)}</td><td>${e(clk(x.T.in.v))}</td><td>${e(clk(x.T.out.v))}</td><td>${e(x.note)}</td></tr>`).join('')}<tr class="dtt"><td colspan="6">TOTAL CREW (UNIQUE NAMES)</td><td>${new Set(CR.map(x=>x.name)).size}</td></tr></tbody></table>`}
    f+=`</div></section>`;
    // back
    let b=`<section class="prpage portrait"><div class="dpp" style="${thS}">`;
    if(!hidden('notes'))b+=`<h3>Notes / Explanations</h3><div class="bx">${e(o.notes)}</div>`;
    if(relevant(d,'ot',Y)&&!hidden('ot')){const R=o.ot||[{who:'Full crew',amt:tm.ot,why:''}];b+=`<h3>Overtime</h3><table><thead><tr><th>Who</th><th>How much</th><th>Reason</th></tr></thead><tbody>${R.map(r=>`<tr><td>${e(r.who)}</td><td>${e(dur(r.amt))}</td><td>${e(r.why)}</td></tr>`).join('')}</tbody></table>`}
    if(!hidden('media')){const R=mediaRows(Y);b+=`<h3>Media usage</h3>`;if(digital())b+=`<table><thead><tr><th></th><th># of cards used</th><th>Shot (GB)</th><th>Backup checked?</th><th>Drives with</th></tr></thead><tbody><tr><td class="k">Previously</td><td>${R.prev.cards}</td><td>${R.prev.gb||''}</td><td>${R.prev.bk}</td><td></td></tr><tr><td class="k">Today</td><td>${R.today.cards}</td><td>${R.today.gb||''}</td><td>${R.today.bk}</td><td>${e(R.today.drv)}</td></tr><tr class="dtt"><td class="k">To date</td><td>${R.to.cards}</td><td>${R.to.gb||''}</td><td>${R.to.bk}</td><td></td></tr></tbody></table>`;
      if(film())b+=`<table><thead><tr><th></th><th>Rolls used</th><th>Footage exposed (ft)</th></tr></thead><tbody><tr><td class="k">Previously</td><td>${R.prev.rolls}</td><td>${R.prev.ft}</td></tr><tr><td class="k">Today</td><td>${R.today.rolls}</td><td>${R.today.ft}</td></tr><tr class="dtt"><td class="k">To date</td><td>${R.to.rolls}</td><td>${R.to.ft}</td></tr></tbody></table>`}
    if(!hidden('cl')){const L=cardLog(Y);b+=`<h3>Card log</h3><table><thead><tr><th>Card / Roll #</th><th>Footage description</th><th>Audio</th><th>Notes</th></tr></thead><tbody>${L.map(x=>`<tr><td><b>${e(x.n)}</b></td><td>${e(x.desc)}</td><td>${e(x.audio)}</td><td>${e(x.note)}</td></tr>`).join('')||'<tr><td>&nbsp;</td><td></td><td></td><td></td></tr>'}</tbody></table>`}
    if(!hidden('eqn')){const sug=((Y.f&&Y.f.loss)||[]).map(x=>`${x.item}: ${String(x.kind||'Lost').toLowerCase()}${x.what?' ('+x.what+')':''}`).join('. ');b+=`<h3>Equipment / tech notes</h3><div class="bx" style="min-height:20px">${e(o.eqn!=null?o.eqn:sug)}</div>`}
    if(relevant(d,'tal',Y)&&!hidden('tal')){const L=m.cast.map(x=>({k:'c'+x.ck,name:x.name,role:x.ch})).concat(m.dps.map(x=>({k:'d'+x.role,name:x.name,role:'Day Player · '+x.role})));
      b+=`<h3>Talent releases log</h3><table><thead><tr><th>Log #</th><th>Name</th><th>Where it's filed</th><th>Role</th><th>Any releases missing?</th><th>Why?</th></tr></thead><tbody>${L.map(x=>{const v=o.tal[x.k]||{};return `<tr><td>${e(v.log)}</td><td>${e(x.name)}</td><td>${e(v.where)}</td><td>${e(x.role)}</td><td>${e(v.miss||'')}</td><td>${e(v.why)}</td></tr>`}).join('')}</tbody></table>`}
    if(relevant(d,'lr',Y)&&!hidden('lr'))b+=`<h3>Locations &amp; releases log</h3><table><thead><tr><th>Log #</th><th>Location</th><th>Owner name</th><th>Scenes</th><th>Any releases missing?</th><th>Why?</th></tr></thead><tbody>${m.locs.map(x=>{const v=o.lr[x.n]||{};const lo=LOCS[x.n]||{};return `<tr><td>${e(v.log)}</td><td>${e(x.n)}</td><td>${e(v.owner!=null?v.owner:(lo.contact||''))}</td><td>${e(x.scs.join(', '))}</td><td>${e(v.miss!=null?v.miss:(lo.rel==='Signed'?'No':lo.rel?'Yes':''))}</td><td>${e(v.why!=null?v.why:(lo.rel&&lo.rel!=='Signed'?'Release '+lo.rel.toLowerCase():''))}</td></tr>`}).join('')}</tbody></table>`;
    if(relevant(d,'pay',Y)&&!hidden('pay')){const p=pay(d);b+=`<h3>Payments</h3><table><thead><tr><th>To whom</th><th>For what</th><th>Amount</th><th>Rcpt #</th></tr></thead><tbody>${p.rows.map(r=>`<tr><td>${e(r.to)}</td><td>${e(r.what)}</td><td>${e(r.amt?money(r.amt):'')}</td><td>${e(r.rc)}</td></tr>`).join('')||'<tr><td>&nbsp;</td><td></td><td></td><td></td></tr>'}<tr class="dtt"><td colspan="2">TOTAL PAID TODAY</td><td>${money(p.rows.reduce((s,r)=>s+(+r.amt||0),0))}</td><td></td></tr></tbody></table>`}
    if(!hidden('meals')){const ml=o.meals||{};const crewN=m?m.crew.filter(x=>!x.off).length+m.cast.length+m.dps.length:0;const cat=(m&&m.places&&m.places.Catering&&m.places.Catering.op)?(m.places.Catering.op.name||''):'';const v=(k,s)=>e(ml[k]!=null?ml[k]:(s||''));
      b+=`<h3>Meals / catering</h3><table><tbody><tr><td class="k">First meal</td><td>${T.m1i.v!=null?e(clk(T.m1i.v)+' – '+clk(T.m1o.v)):'—'}</td><td class="k">Meals ordered</td><td>${v('ord',crewN||'')}</td></tr><tr><td class="k">Second meal / break</td><td>${T.m2i.v!=null?e(clk(T.m2i.v)+' – '+clk(T.m2o.v)):'—'}</td><td class="k">Plate count</td><td>${v('plates')}</td></tr><tr><td class="k">Substantials</td><td>${v('subs')}</td><td class="k">Caterer</td><td>${v('cat',cat)}</td></tr></tbody></table>`}
    if(!hidden('final'))b+=`<h3>Final comments</h3><div class="bx">${e(o.final)}</div>`;
    if(!hidden('appr'))b+=`<h3>Approval</h3><table><tbody><tr><td class="k">Producer</td><td>${e(prods.join(', '))}</td><td class="k">Signature</td><td style="width:28%"></td><td class="k">Date</td><td style="width:12%"></td></tr><tr><td class="k">Director</td><td>${e(dir.join(', '))}</td><td class="k">Signature</td><td></td><td class="k">Date</td><td></td></tr><tr><td class="k">1st AD</td><td>${e(ad.join(', '))}</td><td class="k">Signature</td><td></td><td class="k">Date</td><td></td></tr></tbody></table>`;
    b+=`</div></section>`;
    return f+b}
  async function build(d){const w=wmCfgB();return GrovePrint.build(printHTML(d),{bw:!!w.bw,prep:'',light:w.seal==='pages'?(w.bw?'wm_closed_bw_r14.png':'wm_closed_r14.png'):''})}
  let fitSeq=0;
  async function fit(){const my=++fitSeq;const d=day;let n=0;try{const pages=await build(d);n=pages.length;const m=document.getElementById('prMeasure');if(m)m.innerHTML=''}catch(x){return}
    if(my!==fitSeq)return;const el=document.getElementById('dpFit');if(!el)return;el.textContent=n<=2?'Fits on one page, front and back':`Prints on ${n} pages: collapse a section to fit front and back`;el.className='dp-fit '+(n<=2?'ok':'bad')}

  const css=`
.dp-wrap{display:flex;gap:20px;align-items:flex-start}.dp-rail{flex:0 0 170px;border-top:1px solid #ddd6c9}
.dp-rail button{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #ddd6c9;padding:8px 12px;font:400 12px Lato,sans-serif;color:#111;cursor:pointer}.dp-rail button b{display:block;font-size:13.5px}.dp-rail button i{display:block;font-style:normal;font-weight:900;font-size:11.5px;margin-top:2px}.dp-rail button.on{background:#fff3e8;box-shadow:inset 3px 0 0 #bd5103}
.dp-main{flex:1;min-width:0;max-width:1180px}
.dp-top{display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;margin-bottom:10px}.dp-top h1{font:600 30px "EB Garamond",serif;margin:0}.dp-sub{font:700 12.5px Lato,sans-serif;margin-top:3px;display:flex;align-items:center;gap:6px;flex-wrap:wrap}.dp-sub input{font:inherit;border:1px solid #c9c0b0;padding:3px 6px;width:200px}
.dp-sp{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.dp-b{font:700 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;background:#fff;color:#111;border:1.5px solid #111}.dp-b.o{background:#bd5103;color:#fff;border-color:#bd5103;font-weight:900}.dp-b:disabled{opacity:.5}
.dp-fit{font:900 11.5px Lato,sans-serif}.dp-fit.bad{color:#bd5103}
.dp-tabs{display:flex;align-items:center;margin:4px 0 12px;flex-wrap:wrap;gap:0}.dp-tabs>button{border:1.5px solid #111;margin-right:-1.5px;background:#fff;color:#111;font:700 13px Lato,sans-serif;padding:6px 18px;cursor:pointer}.dp-tabs>button.on{background:#111;color:#fff}
.dp-hid{margin-left:18px;font:700 12px Lato,sans-serif;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.dp-hid button{border:1.5px solid #bd5103;color:#bd5103;background:#fff;font:700 11.5px Lato,sans-serif;padding:2px 8px;cursor:pointer}
.dp-g2{display:grid;grid-template-columns:minmax(330px,.8fr) minmax(0,1.6fr);gap:12px;align-items:start}.dp-g2>.dp-sec{margin-bottom:12px}@media (max-width:1250px){.dp-g2{grid-template-columns:1fr}}
.dp-sec{background:#fff;border:1px solid #ddd6c9;padding:10px 14px 12px;margin-bottom:12px}.dp-sh{display:flex;align-items:center;gap:10px;margin-bottom:6px}.dp-sh h3{font:900 11.5px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin:0}
.dp-col{margin-left:auto;border:0;background:none;font:700 11.5px Lato,sans-serif;color:#111;text-decoration:underline;cursor:pointer}
.dp-sec h4{font:900 10.5px Lato,sans-serif;letter-spacing:.06em;text-transform:uppercase;margin:12px 0 4px}
.dp-t{width:100%;border-collapse:collapse;font-size:12.5px}.dp-t th{background:#111;color:#fff;font:900 10px Lato,sans-serif;letter-spacing:.05em;text-transform:uppercase;text-align:left;padding:5px 7px}.dp-t td{padding:4px 7px;border-top:1px solid #eee5d6;vertical-align:middle}
.dp-t input,.dp-t select{font:inherit;font-size:12.5px;border:1px solid #c9c0b0;padding:3px 6px;width:100%;box-sizing:border-box;background:#fff;color:#111}.dp-t input::placeholder,.dp-ta::placeholder,.dp-new::placeholder{color:#bd5103;opacity:1;font-style:italic}
.dp-t input:disabled,.dp-t select:disabled{border-color:transparent;background:transparent}
.dp-kv td:first-child,.dp-kv td:nth-child(3){font:900 10.5px Lato,sans-serif;letter-spacing:.04em;text-transform:uppercase;width:24%}.dp-g2 .dp-kv td:first-child{width:46%}
.dp-tm input{min-width:76px}.dp-tf{display:inline-flex;gap:6px;align-items:center}.dp-tf input{width:96px}
input.w,select.w,textarea.w,.dp-seg.w{border-style:dashed!important}.dp-seg.w{border:1.5px dashed #111}
.dp-sg{border:1.5px solid #bd5103;color:#bd5103;background:#fff3e8;font:900 10.5px Lato,sans-serif;padding:2px 6px;cursor:pointer;white-space:nowrap}
.dp-sgt{display:block;font:900 10.5px Lato,sans-serif;color:#bd5103;margin-top:2px}
.dp-tot td{border-top:2px solid #111}.dp-o{color:#bd5103}
.dp-fine{font:700 11.5px Lato,sans-serif;margin:6px 0 0}.dp-none{font:700 12.5px Lato,sans-serif;padding:8px}.dp-empty{background:#fff;border:1px solid #ddd6c9;padding:16px;font-size:13px}
.dp-seg{display:inline-flex;border:1.5px solid #111}.dp-seg button{border:0;border-left:1.5px solid #111;background:#fff;color:#111;font:700 12px Lato,sans-serif;padding:4px 10px;cursor:pointer}.dp-seg button:first-child{border-left:0}.dp-seg button.on{background:#111;color:#fff}
.dp-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px;font-size:12.5px}.dp-chip{border:1.5px solid #111;padding:2px 4px 2px 8px;font:700 12px Lato,sans-serif;display:inline-flex;align-items:center;gap:4px}.dp-chip button{border:0;background:none;font-size:15px;cursor:pointer;color:#111}
.dp-pick{font:700 12px Lato,sans-serif;border:1.5px solid #bd5103;color:#bd5103;padding:3px 6px;background:#fff}
.dp-ta{width:100%;min-height:80px;font:inherit;font-size:13px;border:1px solid #c9c0b0;padding:8px;box-sizing:border-box}
.dp-x button{border:0;background:none;font-size:17px;color:#111;cursor:pointer}.dp-new{font:inherit;border:1px solid #c9c0b0;padding:4px 6px}
.dp-sum{display:flex;border:1.5px solid #111;background:#fff;margin-bottom:12px;flex-wrap:wrap}.dp-sum>div{padding:8px 16px;border-right:1px solid #ddd6c9;display:flex;flex-direction:column}.dp-sum span{font:900 10.5px Lato,sans-serif;letter-spacing:.05em;text-transform:uppercase}.dp-sum b{font:900 20px Lato,sans-serif}
.dp-dl{color:#bd5103;font-weight:900;cursor:pointer;margin-right:8px;font-size:12px;text-decoration:underline}.dp-dl.w{color:#111;font-weight:700}`;
  function addCss(){if(document.getElementById('dpCss'))return;const s=document.createElement('style');s.id='dpCss';s.textContent=css;document.head.appendChild(s)}

  let fk=null;
  {const _r=render;render=function(){const x=document.activeElement;fk=x&&x.dataset&&x.dataset.k?x.dataset.k:null;_r();if(typeof PROD==='undefined'||!PROD)return;if(!window.GroveBoard||GroveBoard.tool()!=='dpr')return;addCss();
    const h=H();if(h&&h.sensCan('money','v')&&!h._sensOn.money)h.sensLoad('money').then(()=>render());
    main.innerHTML=page==='Script Progress'?progHTML():pageHTML();panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';
    if(fk){const el=document.querySelector(`[data-k="${CSS.escape(fk)}"]`);if(el)el.focus()}
    if(page!=='Script Progress'&&days().length)clearTimeout(window._dpFitT),window._dpFitT=setTimeout(fit,400)}}

  const tparse=v=>{const t=parseT(v);if(t===undefined){toast('Type a time like 7:52 AM');return undefined}return t};
  const api={
    // for Budget & Books · Daily Hot Costs: the day's times, progress and media as the DPR has them
    facts(d){const Y=X(d);return {tm:Y.tm,pr:Y.pr,media:mediaOf(d),days:days()}},
    day(k){day=+k;render()},side(s){side=s;render()},open(d){day=+d;GroveShell.tool('dpr','Daily Reports')},
    hide(k){mutCfg(c=>{c.hide[k]=true})},show(k){mutCfg(c=>{delete c.hide[k]})},
    set(k,v){mut(day,o=>{o[k]=v})},
    t(k,v){const t=tparse(v);if(t===undefined)return render();mut(day,o=>{if(t==null)delete o.t[k];else o.t[k]=t})},
    sc(sc,k,v){mut(day,o=>{const x=o.sc[sc]=Object.assign({},o.sc[sc]||{});if(k==='st')x.st=v;else if(k==='pg'){if(!String(v).trim())delete x.pg;else{const p=pg8(v);if(p==null){toast('Type pages like 4/8 or 1 2/8');return false}x.pg=p}}else x.why=v})},
    add(sc){if(!sc)return;mut(day,o=>{o.add=(o.add||[]).concat([{sc:String(sc)}])})},addDel(sc){mut(day,o=>{o.add=(o.add||[]).filter(x=>String(x.sc)!==String(sc))})},
    re(sc){if(!sc)return;mut(day,o=>{o.re=(o.re||[]).concat([String(sc)])})},reDel(sc){mut(day,o=>{o.re=(o.re||[]).filter(x=>String(x)!==String(sc))})},
    cast(key,k,v){const t=tparse(v);if(t===undefined)return render();mut(day,o=>{const x=o.cast[key]=Object.assign({},o.cast[key]||{});if(t==null)delete x[k];else x[k]=t})},
    crew(id,k,v){if(k==='note')return mut(day,o=>{o.crew[id]=Object.assign({},o.crew[id]||{},{note:v})},true);const t=tparse(v);if(t===undefined)return render();mut(day,o=>{const x=o.crew[id]=Object.assign({},o.crew[id]||{});if(t==null)delete x[k];else x[k]=t})},
    ot(i,k,v){const Y=X(day);mut(day,o=>{if(!o.ot)o.ot=[{who:'Full crew',amt:Y.tm.ot,why:''}];const r=o.ot[i];if(!r)return false;if(k==='amt'){const m=durParse(v);if(m==null){toast('Type a length like 55 min or 1 hr 10 min');return false}r.amt=m}else r[k]=v})},
    otAdd(){const Y=X(day);mut(day,o=>{if(!o.ot)o.ot=[{who:'Full crew',amt:Y.tm.ot,why:''}];o.ot.push({who:'',amt:0,why:''})})},otDel(i){mut(day,o=>{if(o.ot){o.ot.splice(i,1);if(!o.ot.length)o.ot=null}})},
    media(k,v){mut(day,o=>{o.media=Object.assign({},o.media||{});if(String(v).trim()==='')delete o.media[k];else o.media[k]=v})},
    cl(n,k,v){mut(day,o=>{o.cl[n]=Object.assign({},o.cl[n]||{},{[k]:v})})},clAdd(n){n=String(n||'').trim();if(!n)return;mut(day,o=>{o.cl[n]=Object.assign({desc:'',audio:'',note:''},o.cl[n]||{})})},
    tal(k,f,v){mut(day,o=>{o.tal[k]=Object.assign({},o.tal[k]||{},{[f]:v})},f!=='miss')},
    lr(n,f,v){mut(day,o=>{o.lr[n]=Object.assign({},o.lr[n]||{},{[f]:v})})},
    meal(k,v){mut(day,o=>{o.meals=Object.assign({},o.meals||{});if(String(v).trim()==='')delete o.meals[k];else o.meals[k]=v})},
    pay(i,k,v){mutPay(day,p=>{const r=p.rows[i];if(!r)return false;r[k]=k==='amt'?String(v).replace(/[^0-9.]/g,''):v},k!=='amt')},
    payAdd(){mutPay(day,p=>{p.rows.push({id:nid(),to:'',what:'',amt:'',rc:'',d:day})})},payDel(i){mutPay(day,p=>{p.rows.splice(i,1)})},
    async print(){const d=day;const pages=await build(d);let b=document.getElementById('prbody');if(!b){b=document.createElement('div');b.id='prbody';document.body.appendChild(b)}
      b.innerHTML='';pages.forEach(p=>b.appendChild(p));const m=document.getElementById('prMeasure');if(m)m.innerHTML='';document.body.style.page='port';const t=document.title;
      document.title=typeof groveFile==='function'?groveFile('DPR',[d]):'DPR';document.body.classList.add('printing');
      const done=()=>{document.body.style.page='';document.body.classList.remove('printing');b.innerHTML='';document.title=t;window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);setTimeout(()=>window.print(),80)},
    // tests
    X,answers,progress,times,build,printHTML};
  function pg8(v){v=String(v).trim();let m=v.match(/^(\d+)\s+(\d)\/8$/);if(m)return (+m[1])*8+(+m[2]);m=v.match(/^(\d)\/8$/);if(m)return +m[1];if(/^\d+$/.test(v))return (+v)*8;return null}
  function durParse(v){v=String(v).trim().toLowerCase();if(!v)return 0;let m=v.match(/^(?:(\d+)\s*h(?:r|rs|ours?)?)?\s*(?:(\d+)\s*m(?:in)?s?)?$/);if(m&&(m[1]||m[2]))return (+(m[1]||0))*60+(+(m[2]||0));if(/^\d+$/.test(v))return +v;return null}
  window.GroveDPR=api;
})();
