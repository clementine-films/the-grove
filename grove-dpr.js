/* The Grove · Physical Production · DPRs (canvas mocks 32 front / 33 back; rebuilt Dec 9).
   One Daily Production Report per shoot day. The page IS the sheet, front and back, typed into directly; the same
   sheet prints. Every part appears only when it's relevant to the production; she can collapse a part, and drag a
   part's bottom edge (height) or side edge (width, 12-column grid) to size it. Sizes and collapsed parts are the
   production's layout for every day (dprcfg); what's typed belongs to that day (dpr~D).
   Source of truth: what she types. Times start from the plan (call sheet / schedule) shown dashed until typed over.
   "What was shot": a past shoot day asks first. Everything starts as Shot, she changes the exceptions, and nothing
   counts until she confirms (dpr~D.ws). On-Set Paperwork only SUGGESTS; the continuity log is shown dashed to confirm.
   Records (area 'dpr'):  dpr~D  the day's answers     dprcfg  {hide, sz}
   Payments are money: sens dprpay~D (k 'money'); they flow into Budget & Books expenses. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const GC=()=>window.GroveCall,GO=()=>window.GroveOnset,GP=()=>window.GrovePeople,GS=()=>window.GroveSign;
  const uid=()=>{const u=window.CFAccount&&CFAccount.user();return u?u.uid:null};
  const sigDate=at=>at?new Date(at).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'';
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const clk=m=>m==null||m===''||isNaN(m)?'':clock(m);
  const parseT=v=>GroveTime.read(v,GroveTime.callOf(day));
  const dur=m=>{if(m==null||isNaN(m))return '';m=Math.max(0,Math.round(m));const h=Math.floor(m/60),n=m%60;return h?`${h} hr${n?' '+n+' min':''}`:`${n} min`};
  const money=n=>(+n||0).toLocaleString('en-US',{style:'currency',currency:'USD'});
  const plural=(n,w,p)=>`${n} ${n===1?w:(p||w+'s')}`;
  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['dpr'])};
  const dis=()=>canEdit()?'':'disabled';
  const days=()=>Object.keys(DAYS).map(Number).sort((x,y)=>x-y);
  const pcCan=k=>{const h=H();return !!h&&h.sensCan('money',k||'v')};
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

  const isFull=r=>/^full crew$/i.test(String((r&&r.who)||'').trim());
  function otX(o){const L=Array.isArray(o.ot)?o.ot:[];const f=L.find(isFull);return {why:o.otWhy!=null?o.otWhy:(f&&f.why)||'',rows:L.filter(r=>!isFull(r))}}
  function otNorm(o){const R=otX(o);if(R.why)o.otWhy=R.why;else delete o.otWhy;o.ot=R.rows.length?R.rows:null;return o.ot||(o.ot=[])}
  const blank=()=>({t:{},sc:{},add:[],re:[],cast:{},crew:{},notes:'',ot:null,media:{},sh:{},cl:{},eqn:null,tal:{},lr:{},meals:{},final:'',weather:null});
  function rec(d){const h=H();const r=h&&h.get('dpr~'+d);return Object.assign(blank(),r&&r.d?clone(r.d):{})}
  function put(d,o){const h=H();if(!h||!canEdit())return false;return h.put('dpr~'+d,{t:'dpr',ar:'dpr',w:['dpr'],d:o})}
  function mut(d,fn,keep){if(!canEdit()){toast('You can view the DPR, not change it');return}const o=rec(d);keepOld(d,o);if(fn(o)===false)return;
    // approved before approvals were kept: it is kept as it stands after this change
    if(o.appr&&!o.frz&&!o._rev)try{o.frz=freezeOf(Object.assign({},X(d),{o}))}catch(x){}delete o._rev;put(d,o);if(!keep)later()}
  function cfg(){const h=H();const r=h&&h.get('dprcfg');return Object.assign({hide:{},sz:{}},r&&r.d?clone(r.d):{})}
  function mutCfg(fn){const h=H();if(!h||!canEdit())return;const c=cfg();fn(c);h.put('dprcfg',{t:'dprcfg',ar:'dpr',w:['dpr'],d:c});render()}
  function pay(d){const h=H();return Object.assign({rows:[]},clone((h&&h.sens('dprpay~'+d))||{}))}
  function mutPay(d,fn,keep){const h=H();if(!h||!pcCan('e')){toast('Payments are for people who can edit budget & money');return}const o=pay(d);if(fn(o)===false)return;h.sensPut('dprpay~'+d,'money',o);if(!keep)later()}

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
  // suggestions: the Day Tracker's actual times first (labelled Day Tracker), else the paperwork's first take
  const LV=d=>{try{return window.GroveLive&&GroveLive.has(d)?GroveLive.facts(d):null}catch(x){return null}};
  function sugg(d,f){f=f||F(d);const L=LV(d);const out={};if(f&&f.first!=null)out.first=f.first;if(L)Object.assign(out,L.t);return out}
  const suggSrc=(d,k)=>{const L=LV(d);return L&&L.t[k]!=null?'Day Tracker':'Paperwork'};
  function times(d,o,m,f){o=o||rec(d);const p=planned(d,m);const s=sugg(d,f);const out={};
    // 1.8 (Shoot 65): when the Day Tracker ran, its actual times fill the DPR (dashed until typed over); the paperwork only suggests
    const L=LV(d);for(const [k] of TIMES){const typed=o.t[k]!==undefined;const tr=L&&L.t[k]!=null?L.t[k]:null;const sg=tr!=null?null:s[k];
      out[k]={v:typed?o.t[k]:(tr!=null?tr:p[k]),typed,plan:p[k],tr,sug:sg,src:sg!=null?'Paperwork':''}}
    const st=out.call.v,en=out.out.v;const total=st!=null&&en!=null?en-st:null;const ot=total!=null?Math.max(0,total-(+P.maxDay||12)*60):0;return {T:out,total,ot}}

  // ---------- "what was shot": her answers are the record; nothing counts until she confirms
  // dpr~D: sc {sc:{st,set,pg,why}} · sh {shotId:'N'} (only the shots NOT shot) · add · re · ws (when she confirmed) · wd (answers in progress)
  // DPRs filed before this step (approved, or with a status typed) count as confirmed and keep reading the way they did.
  const todayIso=()=>{const n=new Date();return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`};
  const past=d=>{const i=(DAYS[d]||{}).iso;return !!i&&i<todayIso()};
  const confirmed=o=>!!o.ws||!!o.appr||Object.values(o.sc||{}).some(x=>x&&x.st)||(o.add||[]).length>0||(o.re||[]).length>0;
  function shotsOf(d){const sd=SEQ&&SEQ.days&&SEQ.days[d];if(!sd)return [];return (sd.rows||[]).filter(r=>r.t==='SHOT'&&SEQ.shots[r.id]).map(r=>SEQ.shots[r.id])}
  const typeTxt=sh=>(Array.isArray(sh.type)?sh.type:[sh.type]).filter(Boolean).join(' / ');
  // added scenes (1.8, home 6): the Day Tracker's when it ran that day, else what's added here; one list
  const LVon=d=>{try{return !!(window.GroveLive&&GroveLive.has(d))}catch(x){return false}};
  function trAdd(d,have){if(!LVon(d))return [];have=have||new Set(sched(d).map(x=>x.sc));return GroveLive.addedSc(d).filter(x=>!have.has(x.sc)).map(x=>({sc:x.sc,pg:(S[x.sc]||{}).e8||0,k:x.k,tr:1}))}
  const joinAdd=(T,L)=>T.concat(L.filter(x=>!T.some(y=>y.sc===x.sc)));
  function answers(d,o,m,f){o=o||rec(d);const L=sched(d,m);const ok=confirmed(o);const old=ok&&!o.ws;const log={};let anyTakes=false;
    if(old){try{const fd=f||F(d)||{};for(const r of fd.rows||[])log[r.sc]=r;anyTakes=!!fd.takes}catch(x){}}
    const rows=L.map(x=>{const A=o.sc[x.sc]||{};const lg=log[x.sc];const sug=old&&anyTakes&&lg?(lg.st==='Complete'?'Shot':lg.st==='Part'?'Part':'Not shot'):null;
      const st=ok?(A.st||sug||'Shot'):null;const pgSug=lg&&lg.st==='Part'&&lg.pg!=null?lg.pg:null;
      const pg=st==='Shot'?x.e8:st==='Part'?(A.pg!=null?A.pg:(pgSug!=null?pgSug:0)):0;
      return Object.assign({},x,{st,typed:!!A.st,sug,pg,pgT:A.pg!=null,pgSug,why:A.why||''})});
    const add=ok?joinAdd(trAdd(d,new Set(L.map(x=>x.sc))),(o.add||[]).map(x=>({sc:String(x.sc),pg:x.pg!=null?x.pg:((S[x.sc]||{}).e8||0)}))):[];
    const re=ok?(o.re||[]).map(x=>String(x)):[];
    return {ok,rows,add,re,today:{n:rows.filter(r=>r.st==='Shot').length+add.length,pg:rows.reduce((s,r)=>s+r.pg,0)+add.reduce((s,r)=>s+r.pg,0)},
      omit:rows.filter(r=>r.st==='Omitted').map(r=>r.sc)}}
  function progress(d){const all=Object.keys(S);const tot={n:new Set(all.map(k=>typeof scBase==='function'?scBase(k):k)).size,pg:all.reduce((s,k)=>s+(typeof onceSkip==='function'&&onceSkip(k)?0:((S[k]||{}).e8||0)),0)};let prev={n:0,pg:0},om=0;
    for(const k of days()){if(k>=d)break;const A=answers(k);prev.n+=A.today.n;prev.pg+=A.today.pg;om+=A.omit.length}
    const A=answers(d);const to={n:prev.n+A.today.n,pg:prev.pg+A.today.pg};om+=A.omit.length;
    return {tot,prev,today:A.today,to,rem:{n:Math.max(0,tot.n-to.n-om),pg:Math.max(0,tot.pg-to.pg)},A}}

  // a DPR filed before this step existed: the first change to it writes down the answers it was already showing, so they stay hers
  function keepOld(d,o){if(o.ws||!confirmed(o))return;const A=answers(d,o);for(const r of A.rows){const x=o.sc[r.sc]=Object.assign({},o.sc[r.sc]||{});x.st=r.st;x.set=true;if(r.st==='Part'&&x.pg==null&&r.pgSug!=null)x.pg=r.pgSug}o.ws=o.appr||Date.now()}
  // the step's working answers: everything starts as Shot, what's already on the DPR carries in
  function start(d,o){const D={sc:{},sh:Object.assign({},o.sh||{}),add:clone(o.add||[]),re:clone(o.re||[]),log:false};const A0=answers(d,o);
    for(const r of A0.rows){const A=o.sc[r.sc]||{};const x=D.sc[r.sc]={st:A.st||r.st||'Shot',set:o.ws?!!A.set:!!(A.st||r.sug)};if(A.pg!=null)x.pg=A.pg;else if(r.st==='Part'&&r.pgSug!=null)x.pg=r.pgSug;if(A.why)x.why=A.why;
      if(x.set&&(x.st==='Not shot'||x.st==='Omitted'))for(const sh of shotsOf(d))if(String(sh.sc)===r.sc)D.sh[sh.id]='N'}
    return D}
  const draft=(d,o)=>o.wd?clone(o.wd):start(d,o);
  // what the continuity log marked, per shot (it has takes or it doesn't) and per scene: shown dashed, never applied by itself
  // the log: the Day Tracker (what was marked Not shot, absorbed, merged or done) over the take log in On-Set Paperwork
  function logMarks(d){const out={on:false,sh:{},sc:{}};try{const r=GO().rec(d);if(r.takes.length){out.on=true;
      for(const s of shotsOf(d))out.sh[s.id]=r.takes.some(t=>t.s===s.id)?'Shot':'Not shot';
      for(const x of (F(d)||{}).rows||[])out.sc[x.sc]={st:x.st==='Complete'?'Shot':x.st==='Part'?'Part':'Not shot',pg:x.st==='Part'&&x.pg!=null?x.pg:null}}}catch(z){}
    const L=LV(d);if(L){out.on=true;for(const s of shotsOf(d))if(L.sh[s.id])out.sh[s.id]=L.sh[s.id];
      // a scene whose every shot was cut from the film: Omitted
      const by={};for(const s of shotsOf(d))(by[s.sc]=by[s.sc]||[]).push(s);for(const sc in by)if(by[sc].every(s=>L.cut[s.id]))out.sc[sc]={st:'Omitted',pg:null}}
    return out}
  function stepModel(d,o){o=o||rec(d);const D=draft(d,o);const SH=shotsOf(d);const LG=D.log?logMarks(d):{on:false,sh:{},sc:{}};let diff=0;
    const rows=sched(d).map(x=>{const shots=SH.filter(s=>String(s.sc)===x.sc);const A=D.sc[x.sc]||{st:'Shot'};const nN=shots.filter(s=>D.sh[s.id]==='N').length;
      const st=A.set||!shots.length?(A.st||'Shot'):(nN===0?'Shot':nN===shots.length?'Not shot':'Part');
      const pg=st==='Shot'?x.e8:st==='Part'?(A.pg!=null?A.pg:0):0;
      const sh=shots.map(s=>{const v=D.sh[s.id]==='N'?'Not shot':'Shot';const lg=LG.on&&LG.sh[s.id]&&LG.sh[s.id]!==v?LG.sh[s.id]:null;if(lg)diff++;return {s,v,lg}});
      const l=LG.on&&(!shots.length||(LG.sc[x.sc]&&LG.sc[x.sc].st==='Omitted'))?LG.sc[x.sc]:null;const lg=l&&l.st!==st?l:null;if(lg)diff++;
      return Object.assign({},x,{st,pg,pgT:A.pg!=null,why:A.why||'',sh,lg})});
    const add=joinAdd(trAdd(d),D.add.map(x=>({sc:String(x.sc),pg:x.pg!=null?x.pg:((S[x.sc]||{}).e8||0)})));
    return {D,rows,add,re:D.re.map(String),diff,hasLog:logMarks(d).on,today:{n:rows.filter(r=>r.st==='Shot').length+add.length,pg:rows.reduce((s,r)=>s+r.pg,0)+add.reduce((s,r)=>s+r.pg,0)}}}
  function mutD(fn){const d=day;mut(d,o=>{const D=draft(d,o);if(fn(D,o)===false)return false;o.wd=D})}

  // ---------- sections (each can be collapsed; each appears only when relevant) and their size on the sheet
  const FRONT=[['times','Recorded Times'],['prog','Script Progress'],['sched','Scheduled Scenes'],['cast','Cast'],['crew','Crew']];
  const BACK=[['notes','Notes / Explanations'],['ot','Overtime'],['media','Media Usage'],['cl','Card Log'],['eqn','Equipment / Tech Notes'],['tal','Talent Releases Log'],['lr','Locations & Releases Log'],['pay','Payments'],['meals','Meals / Catering'],['final','Final Comments'],['appr','Approval']];
  const hidden=k=>!!cfg().hide[k];
  function relevant(d,k,X){switch(k){case 'cast':return X.m&&(X.m.cast.length+X.m.dps.length)>0;case 'ot':return X.tm.ot>0||otX(X.o).rows.length>0;
    case 'tal':return X.m&&(X.m.cast.length+X.m.dps.length)>0;case 'lr':return X.m&&X.m.locs.length>0;case 'pay':return pcCan();default:return true}}
  const film=()=>{try{return GO()?GO().cfg().cams.some(c=>c.fmt==='Film'):false}catch(x){return false}};
  const digital=()=>{try{return GO()?GO().cfg().cams.some(c=>c.fmt!=='Film'):true}catch(x){return true}};
  const COLS=12,MINW=3,GAP=10,QIN=0.25,PGW=8.5*96,LIM=(11-0.4-0.4-0.34)*96-3;
  const Wd=(c,k)=>{const w=+((c.sz||{})[k]||{}).w;return w>=MINW&&w<COLS?w:COLS};
  const Hq=(c,k)=>{const h=+((c.sz||{})[k]||{}).h;return h>0?h:0};
  const wcss=w=>w<COLS?`calc(${w} / ${COLS} * (100% + ${GAP}px) - ${GAP}px)`:'100%';
  const visible=(side,Y,c)=>(side==='front'?FRONT:BACK).map(x=>x[0]).filter(k=>!c.hide[k]&&relevant(Y.d,k,Y));
  function pack(ks,c){const rows=[];let cur=[],sum=0;for(const k of ks){const w=Wd(c,k);if(cur.length&&sum+w>COLS){rows.push(cur);cur=[];sum=0}cur.push(k);sum+=w}if(cur.length)rows.push(cur);return rows}

  let day=null,side='front',stepOpen=null;
  const mem=()=>{try{const o=JSON.parse(localStorage.getItem('g.dpr')||'{}');const h=H();return (h&&o[h.id])||{}}catch(x){return {}}};
  const keep=()=>{try{const h=H();if(!h)return;const o=JSON.parse(localStorage.getItem('g.dpr')||'{}');o[h.id]={day,side};localStorage.setItem('g.dpr',JSON.stringify(o))}catch(x){}};
  function X(d){const o=rec(d);const m=M(d);const f=F(d);return {d,o,m,f,tm:times(d,o,m,f),pr:progress(d)}}
  const theme=()=>{const t=lay().theme||'';return /^#[0-9a-f]{6}$/i.test(t)?t:'#bd5103'};

  // ---------- fields: typed into on the sheet; the same sheet prints as plain text
  const tf=(ed,k,x,fn,lab)=>{const v=x.v;if(!ed)return e(clk(v))||'—';const w=!x.typed;const sug=x.sug!=null&&(v==null||Math.round(x.sug)!==Math.round(v))?x.sug:null;
    return `<input class="dqf${w?' dqw':''}" data-k="${e(k)}" ${dis()} value="${e(clk(v))}" aria-label="${e(lab)}" onchange="${fn}">${sug!=null&&canEdit()?`<button class="dq-sg" onclick="${fn.replace('this.value',a(clk(sug)))}">${e(x.src||'Paperwork')} ${e(clk(sug))}</button>`:''}`};
  const inp=(ed,k,v,fn,o)=>{o=o||{};if(!ed)return e(v??'');return `<input class="dqf${o.w?' dqw':''}" data-k="${e(k)}" ${o.dis!=null?o.dis:dis()} value="${e(v??'')}" ${o.ph?`placeholder="${e(o.ph)}"`:''} aria-label="${e(o.label||k)}" onchange="${fn}">`};
  const area=(ed,k,v,fn,o)=>{o=o||{};if(!ed)return `<div class="dqx">${e(v)}</div>`;return `<textarea class="dqf dqx${o.w?' dqw':''}" data-k="${e(k)}" rows="1" ${dis()} aria-label="${e(o.label||k)}" oninput="GroveDPR.grow(this)" onchange="${fn}">${e(v)}</textarea>`};
  const kv=(n,cells)=>`<div class="dqk" style="grid-template-columns:repeat(${n},1fr)">${cells.map(([l,v])=>`<div><b class="dqkl">${l?e(l):'&nbsp;'}</b>${v}</div>`).join('')}</div>`;
  const tbl=(heads,rows,cls)=>`<table class="dqt${cls?' '+cls:''}"><thead><tr>${heads.map(h=>`<th scope="col"${h[1]?` style="width:${h[1]}"`:''}>${e(h[0])}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;

  // ---------- the sheet (canvas mocks 32 front / 33 back)
  function headHTML(Y,ed){const {d,o,m}=Y;const L=lay();const ks=days();const prods=crewBy(m,/producer/i),ad=crewBy(m,/^1st\s*ad$|first assistant director/i),dir=crewBy(m,/^director$/i);
    const wx=cs(d);const w=o.weather!=null?o.weather:[wx.weather,wx.hi||wx.lo?`${wx.hi||''}° / ${wx.lo||''}°`:''].filter(Boolean).join(' · ');
    const dates=ks.map(k=>DAYS[k]&&DAYS[k].date).filter(Boolean);
    return `<div class="dq-hd sqkeep"><div><div class="dq-co">${e([L.company,L.program].filter(x=>String(x||'').trim()).join(' | '))}</div><div class="dq-ti">${e(PROD.title||'')}</div><div class="dq-dp">DAILY PRODUCTION REPORT</div>
      <div class="dq-pr"><b>DIRECTOR</b>&nbsp; ${e(dir.join(', '))}<br><b>PRODUCERS</b>&nbsp; ${e(prods.join(', '))}<br><b>1ST AD</b>&nbsp; ${e(ad.join(', '))}</div></div>
      <div class="dq-bx"><div><b>DAY</b> Day ${d} of ${ks.length}</div><div><b>SHOOT DATE</b> ${e((DAYS[d]||{}).date||'')}</div><div><b>START</b> ${e(dates[0]||'')} · <b>END</b> ${e(dates.at(-1)||'')}</div>
        <div class="dq-wx"><b>WEATHER</b> ${inp(ed,'wx',w,"GroveDPR.set('weather',this.value)",{w:o.weather==null,label:'Weather'})}</div></div></div>`}
  // an approved DPR keeps what it said when it was approved: its sections and header are kept as they printed then.
  // Signatures and the Approved box stay live. When today's data would say something else, she starts a revision.
  function frzOf(o){return o&&o.appr&&o.frz?o.frz:null}
  function sections(sd,Y,ed){const z=frzOf(Y.o);const live=sections_(sd,Y,ed);if(!z||!z[sd])return live;const c=cfg();const ap=live.find(s=>s.k==='appr');
    return z[sd].filter(s=>!c.hide[s.k]).map(s=>s.k==='appr'?(ap||null):s).filter(Boolean)}
  function freezeOf(Y){const Y0=Object.assign({},Y,{o:Object.assign({},Y.o,{appr:null,frz:null})});const cut=x=>x.map(s=>s.k==='appr'?{k:'appr',t:s.t,body:'',x:''}:s);
    return {front:cut(sections_('front',Y0,false)),back:cut(sections_('back',Y0,false)),head:headHTML(Y0,false),at:Date.now()}}
  // what today's data would print, against what was approved (signatures and the Approved box left out)
  function drift(d){const Y=X(d);const z=frzOf(Y.o);if(!z)return false;const f=freezeOf(Y);const pick=q=>JSON.stringify({a:(q.front||[]).filter(s=>s.k!=='appr').map(s=>[s.k,s.body]),b:(q.back||[]).filter(s=>s.k!=='appr').map(s=>[s.k,s.body]),h:q.head});return pick(f)!==pick(z)}
  function sections_(sd,Y,ed){const {d,o,m,f,tm,pr}=Y;const T=tm.T;const c=cfg();const out=[];const on=k=>!c.hide[k]&&relevant(d,k,Y);const S_=(k,t,body,x)=>out.push({k,t,body,x:x||''});
    if(sd==='front'){
      if(on('times'))S_('times','Recorded Times',kv(6,TIMES.map(([k,l])=>[l,tf(ed,'t:'+k,T[k],`GroveDPR.t('${k}',this.value)`,l)]).concat([['Total day',e(dur(tm.total))||'—'],['Overtime',tm.ot?e(dur(tm.ot)):'—']])));
      if(on('prog')){const A=pr.A;const ls=st=>A.rows.filter(r=>r.st===st).map(r=>r.sc+(r.why?' ('+r.why+')':'')).join(', ')||'—';const part=A.rows.filter(r=>r.st==='Part').map(r=>`${r.sc} (${pages(r.pg)}${r.why?', '+r.why:''})`).join(', ');
        const sp=[['Shot',ls('Shot')]].concat(part?[['Part',part]]:[],[['Not shot',ls('Not shot')],['Added',A.add.map(x=>x.sc).join(', ')||'—'],['Retakes',A.re.join(', ')||'—'],['Omitted',ls('Omitted')]]);
        S_('prog','Script Progress',`<div class="dq-two">${tbl([[''],['Scenes'],['Pages']],[['Script total',pr.tot],['Previously shot',pr.prev],['Today',pr.today],['To date',pr.to],['Remaining',pr.rem]].map(([l,v])=>`<tr><td class="dqu">${l}</td><td>${v.n}</td><td>${pages(v.pg)}</td></tr>`).join(''))}
          ${tbl([['Specifics','28%'],['']],sp.map(([l,v])=>`<tr><td class="dqu">${l}</td><td>${e(v)}</td></tr>`).join(''))}</div>`,ed&&canEdit()?`<button class="dq-ws" onclick="GroveDPR.wsOpen()">What was shot</button>`:'')}
      if(on('sched')){const SS=sched(d,m);S_('sched','Scheduled Scenes',tbl([['Sc.'],['Slug line'],['Synopsis'],['D/N'],['Cast'],['Pages'],['Shots']],SS.map(x=>`<tr><td>${e(x.sc)}</td><td>${e(x.slug)}</td><td>${e(x.syn)}</td><td>${e(x.dn)}</td><td>${e(castNos(x.cast).join(', '))}</td><td>${pages(x.e8)}</td><td>${x.shots||''}</td></tr>`).join('')+`<tr class="dqs"><td colspan="5">TOTAL SCHEDULED</td><td>${pages(SS.reduce((s,x)=>s+x.e8,0))}</td><td></td></tr>`))}
      if(on('cast')){const CF=[['hmu','HMU'],['rep','Report'],['on','On set'],['wrap','Wrap'],['mi','Meal in'],['mo','Meal out'],['leave','Leave loc.']];
        S_('cast','Cast',tbl([['#'],['Cast'],['Character'],['Status']].concat(CF.map(x=>[x[1],'9.5%'])),castRows(Y).map(x=>`<tr><td>${e(x.no)}</td><td>${e(x.name)}</td><td>${e(x.ch)}</td><td>${e(x.status)}</td>${CF.map(([k,l])=>`<td>${tf(ed,'c:'+x.key+':'+k,x.T[k],`GroveDPR.cast(${a(x.key)},'${k}',this.value)`,l)}</td>`).join('')}</tr>`).join('')),'SW Start/Work · W Work · WF Work/Finish · H Hold')}
      if(on('crew')){const CR=crewRows(Y);S_('crew','Crew',tbl([['#','4%'],['Department'],['Title'],['Name'],['In','10%'],['Out','10%'],['Notes','22%']],CR.map((x,i)=>`<tr><td>${i+1}</td><td>${e(x.dept)}</td><td>${e(x.title)}</td><td>${e(x.name)}</td><td>${tf(ed,'w:'+x.id+':in',x.T.in,`GroveDPR.crew(${a(x.id)},'in',this.value)`,'In')}</td><td>${tf(ed,'w:'+x.id+':out',x.T.out,`GroveDPR.crew(${a(x.id)},'out',this.value)`,'Out')}</td><td>${inp(ed,'w:'+x.id+':n',x.note,`GroveDPR.crew(${a(x.id)},'note',this.value)`,{label:'Notes'})}</td></tr>`).join('')+`<tr class="dqs"><td colspan="3">TOTAL CREW (UNIQUE NAMES)</td><td>${new Set(CR.map(x=>x.name)).size}</td><td colspan="3"></td></tr>`))}
      return out}
    if(on('notes'))S_('notes','Notes / Explanations',area(ed,'notes',o.notes,"GroveDPR.set('notes',this.value)",{label:'Notes and explanations'}));
    if(on('ot')){const R=otX(o);const go=(t,f)=>ed&&window.GroveGo?GroveGo.fact(e(t),{t:'dpr',p:'Daily Reports',f:`input[data-k="t:${f}"]`,o:{run:['GroveDPR.side','front']},title:'Recorded Times'}):e(t);
      const full=tm.ot>0?`<tr><td>Full crew</td><td>${go(dur(tm.ot),'out')}</td><td>${inp(ed,'ot:fw',R.why,`GroveDPR.otWhy(this.value)`,{label:'Reason'})}</td>${ed?'<td class="dqd"></td>':''}</tr>`:'';
      S_('ot','Overtime',tbl([['Who'],['How much','22%'],['Reason']].concat(ed?[['','4%']]:[]),full+R.rows.map((r,i)=>`<tr><td>${inp(ed,'ot'+i+':w',r.who,`GroveDPR.ot(${i},'who',this.value)`,{label:'Who'})}</td><td>${inp(ed,'ot'+i+':a',r.amt==null?'':dur(r.amt),`GroveDPR.ot(${i},'amt',this.value)`,{label:'How much'})}</td><td>${inp(ed,'ot'+i+':r',r.why,`GroveDPR.ot(${i},'why',this.value)`,{label:'Reason'})}</td>${ed?`<td class="dqd">${canEdit()?`<button aria-label="Remove" onclick="GroveDPR.otDel(${i})">×</button>`:''}</td>`:''}</tr>`).join(''))+(ed&&canEdit()?`<div class="dq-add"><button onclick="GroveDPR.otAdd()">+ Row</button></div>`:''))}
    if(on('media')){const R=mediaRows(Y);const t=R.today;const fld=(k,v,lab)=>inp(ed,'md:'+k,v,`GroveDPR.media('${k}',this.value)`,{w:!(t.typed[k]!=null&&t.typed[k]!==''),label:lab});let b='';
      if(digital())b+=tbl([[''],['# of cards used'],['Shot (GB)'],['Backup checked?'],['Drives with']],`<tr><td class="dqu">Previously</td><td>${R.prev.cards}</td><td>${R.prev.gb||''}</td><td>${R.prev.bk}</td><td></td></tr><tr><td class="dqu">Today</td><td>${fld('cards',t.cards,'Cards used today')}</td><td>${fld('gb',t.gb||'','Gigabytes shot today')}</td><td>${fld('bk',t.bk,'Backups checked')}</td><td>${inp(ed,'md:drv',t.drv,`GroveDPR.media('drv',this.value)`,{label:'Drives with'})}</td></tr><tr class="dqs"><td>TO DATE</td><td>${R.to.cards}</td><td>${R.to.gb||''}</td><td>${R.to.bk}</td><td></td></tr>`);
      if(film())b+=tbl([[''],['Rolls used'],['Footage exposed (ft)']],`<tr><td class="dqu">Previously</td><td>${R.prev.rolls}</td><td>${R.prev.ft}</td></tr><tr><td class="dqu">Today</td><td>${fld('rolls',t.rolls,'Rolls used today')}</td><td>${fld('ft',t.ft,'Feet exposed today')}</td></tr><tr class="dqs"><td>TO DATE</td><td>${R.to.rolls}</td><td>${R.to.ft}</td></tr>`);
      S_('media','Media Usage',b)}
    if(on('cl')){const L=cardLog(Y);const nt=L.some(x=>String(x.note||'').trim());
      S_('cl','Card Log',tbl([['Card / Roll #','16%'],['Footage description'],['Audio notes']].concat(nt?[['Notes']]:[]),L.map(x=>`<tr><td>${e(x.n)}</td><td>${inp(ed,'cl:'+x.n+':d',x.desc,`GroveDPR.cl(${a(x.n)},'desc',this.value)`,{w:!x.descT,label:'Footage description'})}</td><td>${inp(ed,'cl:'+x.n+':a',x.audio,`GroveDPR.cl(${a(x.n)},'audio',this.value)`,{w:!x.audioT,label:'Audio notes'})}</td>${nt?`<td>${inp(ed,'cl:'+x.n+':n',x.note,`GroveDPR.cl(${a(x.n)},'note',this.value)`,{label:'Notes'})}</td>`:''}</tr>`).join('')||`<tr><td>&nbsp;</td><td></td><td></td></tr>`)+(ed&&canEdit()?`<div class="dq-add"><input class="dqf" data-k="cl:new" placeholder="+ Card or roll #" aria-label="New card or roll" onchange="GroveDPR.clAdd(this.value)"></div>`:''))}
    if(on('eqn')){const sug=(f&&f.loss||[]).map(x=>`${x.item}: ${String(x.kind||'Lost').toLowerCase()}${x.what?' ('+x.what+')':''}`).join('. ');
      S_('eqn','Equipment / Tech Notes',area(ed,'eqn',o.eqn!=null?o.eqn:sug,"GroveDPR.set('eqn',this.value)",{w:o.eqn==null&&!!sug,label:'Equipment and tech notes'}))}
    const missCell=(key,v,miss,why,fn,wM,wY)=>ed?`<span class="dq-ms"><select class="dqf${wM?' dqw':''}" data-k="${e(key+':m')}" ${dis()} aria-label="Any releases missing" onchange="${fn('miss')}">${['','No','Yes'].map(s=>`<option ${miss===s?'selected':''}>${s}</option>`).join('')}</select>${inp(ed,key+':y',why,fn('why'),{w:wY,label:'Why'})}</span>`:e(miss==='Yes'?('Yes'+(why?': '+why:'')):miss==='No'?'—':(why||''));
    if(on('tal')){const L=(m.cast.map(x=>({k:'c'+x.ck,name:x.name,role:x.ch||'Cast'}))).concat(m.dps.map(x=>({k:'d'+x.role,name:x.name,role:`Day Player · ${x.role}`})));
      S_('tal','Talent Releases Log',tbl([['Log #','11%'],['Name'],["Where it's filed"],['Role'],['Any releases missing? Why?','30%']],L.map(x=>{const v=o.tal[x.k]||{};const fn=k=>`GroveDPR.tal(${a(x.k)},'${k}',this.value)`;
        // 1.8 home 7: where it's filed and whether it's missing are Clearances' (a click opens the release there); Log # stays the DPR's
        const R=window.GroveClear&&GroveClear.talRel?GroveClear.talRel(x.k):null;const go=(t,d)=>window.GroveGo&&ed?GroveGo.fact(e(t),d):e(t);
        const where=R?(R.kept?go(R.kept,R.keptDest):R.link?go('Linked',R.keptDest):e(v.where||'')):e(v.where||'');
        const miss=R?(R.miss==='No'?go('No',R.dest):go('Yes · '+R.txt,R.dest)):e(v.miss==='Yes'?('Yes'+(v.why?': '+v.why:'')):v.miss==='No'?'No':'');
        return `<tr><td>${inp(ed,'tl:'+x.k+':l',v.log,fn('log'),{label:'Log number'})}</td><td>${e(x.name||'Not cast yet')}</td><td>${where}</td><td>${e(x.role)}</td><td>${miss}</td></tr>`}).join('')))}
    if(on('lr'))S_('lr','Locations & Releases Log',tbl([['Log #','11%'],['Location'],['Owner name'],['Scenes'],['Any releases missing? Why?','30%']],m.locs.map(x=>{const v=o.lr[x.n]||{};const fn=k=>`GroveDPR.lr(${a(x.n)},'${k}',this.value)`;
      // 1.8 homes 3 and 14: the owner is the location's, the release is Clearances'; both only show here
      const go=(t,d)=>window.GroveGo&&ed?GroveGo.fact(e(t),d):e(t);let own='';try{own=(window.GroveOwner?GroveOwner.of(LOCS[x.n]||{}).n:'')||''}catch(z){}
      const ownC=own?go(own,{t:'loc',p:'Shooting Locations',f:'#gpl-ownn',o:{run:['GrovePeople.pickLoc',x.n]},title:'Owner · Locations'}):e(v.owner||'');
      let R=null;try{R=window.GroveClear&&GroveClear.locRel?GroveClear.locRel(x.n):null}catch(z){}
      const signed=R&&/^Signed/.test(R.txt);const missC=R?(signed?go('No',R.dest):go('Yes · '+(R.txt||'Not sent'),R.dest)):e(v.miss||'');
      return `<tr><td>${inp(ed,'lr:'+x.n+':l',v.log,fn('log'),{label:'Log number'})}</td><td>${e(x.n)}</td><td>${ownC}</td><td>${e(x.scs.join(', '))}</td><td>${missC}</td></tr>`}).join('')));
    // 1.8 (Shoot 65): a payment is edited only in Budget & Books › Expenses › Ledger; the DPR shows the day's, each a way to its line
    if(on('pay')){const p=pay(d);const can=pcCan('e');const tot=p.rows.reduce((s,r)=>s+(+r.amt||0),0);const iso=(DAYS[d]||{}).iso||'';
      const L=p.rows.filter(r=>[r.to,r.what,r.amt,r.rc].some(v=>String(v??'').trim()));
      const go=(t,r,f)=>ed&&window.GroveGo?GroveGo.fact(e(t),{t:'budget',p:null,f:`tr.bb-xe [data-k="x.dpr:${r.id}.${f}"]`,o:{run:['GroveBBX.at','dpr:'+r.id]},title:'Expenses · Ledger'}):e(t);
      S_('pay','Payments',tbl([['To whom'],['For what'],['Amount','16%'],['Rcpt #','14%']],L.map(r=>`<tr><td>${go(r.to||r.what||'Payment',r,'ven')}</td><td>${r.what&&r.to?go(r.what,r,'desc'):''}</td><td>${r.amt?go(money(r.amt),r,'amt'):''}</td><td>${r.rc?go(r.rc,r,'rcn'):''}</td></tr>`).join('')+(L.length?'':'<tr><td>&nbsp;</td><td></td><td></td><td></td></tr>')+`<tr class="dqs"><td colspan="2">TOTAL PAID TODAY</td><td>${money(tot)}</td><td></td></tr>`)+(ed&&can&&iso?`<div class="dq-add"><button onclick='GroveGo.to("budget",null,"",{run:["GroveBBX.addOn",${a(iso)}]})'>+ Payment</button></div>`:''))}
    if(on('meals')){const ml=o.meals||{};const cat=(m&&m.places&&m.places.Catering&&m.places.Catering.op)?(m.places.Catering.op.name||''):'';const crewN=m?m.crew.filter(x=>!x.off).length+m.cast.length+m.dps.length:0;
      const mv=(k,lab,sug)=>inp(ed,'ml:'+k,ml[k]!=null?ml[k]:(sug||''),`GroveDPR.meal('${k}',this.value)`,{w:ml[k]==null&&!!sug,label:lab});const rng=(x,y,k)=>{if(x.v==null)return '—';const t=e(clk(x.v))+' – '+e(clk(y.v));return ed&&window.GroveGo?GroveGo.fact(t,{t:'dpr',p:'Daily Reports',f:`input[data-k="t:${k}"]`,o:{run:['GroveDPR.side','front']},title:'Recorded Times'}):t};
      S_('meals','Meals / Catering',kv(2,[['First meal',rng(T.m1i,T.m1o,'m1i')],['Meals ordered',mv('ord','Meals ordered',crewN||'')],['Second meal / break',rng(T.m2i,T.m2o,'m2i')],['Plate count',mv('plates','Plate count')],['Substantials',mv('subs','Substantials')],['Caterer',mv('cat','Caterer',cat)]]))}
    if(on('final'))S_('final','Final Comments',area(ed,'final',o.final,"GroveDPR.set('final',this.value)",{label:'Final comments'}));
    if(on('appr')){const ad=o.appr?new Date(o.appr).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'';
      // signed by hand: blank signature and date lines, never names filled in. A saved signature is placed only by a
      // "Sign" click in your own box (Producer, Director; or the Director's, held by an owner), which stamps the date.
      const SG=o.sig||{},G=GS(),me=uid(),may=ed&&canEdit();
      S_('appr','Approval',`<div class="dqk dq-sig">${['Director','Producer','1st AD'].map(r=>{const s=SG[r]&&SG[r].img?SG[r]:null;const cn=may&&G&&r!=='1st AD'?G.open2(r,s):null;
        return `<div class="dq-sgc"><b class="dqkl">${r} signature</b>${s?`<img class="dq-si" src="${e(s.img)}" alt="${r} signature">`:''}${cn?`<button class="dq-sn" data-k="sig:${r}" onclick="GroveDPR.sign('${r}')">Sign</button>`:''}${!s&&r==='Director'&&may&&G&&G.inPerson&&H().isOwner()?`<button class="dq-sn" data-k="sigip:${r}" onclick="GroveDPR.signIP('${r}')">Sign in person</button>`:''}${s&&may&&s.by===me?`<button class="dq-sn" data-k="unsig:${r}" onclick="GroveDPR.unsign('${r}')">Remove</button>`:''}</div><div><b class="dqkl">Date</b>${s?`<span class="dq-sd">${e(sigDate(s.at))}</span>`:''}</div>`}).join('')}</div>`+(ed?`<label class="dq-ap"><input type="checkbox" data-k="appr" ${dis()} ${o.appr?'checked':''} onchange="GroveDPR.set('appr',this.checked?Date.now():null)"> Approved${ad?' · '+e(ad):''}</label>`:''))}
    return out}
  function rowsHTML(sd,Y,ed){const c=cfg();const secs=sections(sd,Y,ed);const by={};secs.forEach(s=>by[s.k]=s);const rz=ed&&canEdit();
    return pack(secs.map(s=>s.k),c).map(r=>`<div class="dq-row${r.length>1?' sqkeep':''}">${r.map(k=>{const s=by[k];const w=Wd(c,k),q=Hq(c,k);
      return `<div class="dq-cell${q?' sz':''}" data-s="${k}" style="width:${wcss(w)};${q?`min-height:${q*QIN}in`:''}"><h3 class="dqh"><i>${e(s.t)}</i>${s.x?`<span>${s.x}</span>`:''}${rz?`<button class="dq-col" onclick="GroveDPR.hide('${k}')">Collapse</button>`:''}</h3><div class="dq-b">${s.body}</div>${rz?'<i class="rz rz-r" aria-hidden="true"></i><i class="rz rz-b" aria-hidden="true"></i>':''}</div>`}).join('')}</div>`).join('')}
  const sheetRaw=(sd,Y,ed)=>`<div class="dpp" style="--th:${theme()}">${sd==='front'?(frzOf(Y.o)&&frzOf(Y.o).head!=null?frzOf(Y.o).head:headHTML(Y,ed)):''}${rowsHTML(sd,Y,ed)}</div>`;
  // cells, rows and columns removed from the layout (grove-cut.js). A day that has something typed in one keeps it:
  // that is read off the sheet as it is typed into, so the printed copy agrees with the screen.
  const hasCut=c=>Object.keys(c.cut||{}).some(k=>Object.keys(c.cut[k]||{}).length);
  function sheetHTML(sd,Y,ed){const raw=sheetRaw(sd,Y,ed);const G=window.GroveCut;if(!G)return raw;const c=cfg();const rz=ed&&canEdit();if(!hasCut(c)&&!rz)return raw;
    if(ed)return G.apply(raw,{tool:'dpr',cut:c.cut,edit:rz}).html;
    const keep=hasCut(c)?G.apply(sheetRaw(sd,Y,true),{tool:'dpr',cut:c.cut}).typed:null;return G.apply(raw,{tool:'dpr',cut:c.cut,keep}).html}
  function moved(d,sc){for(const k of days()){if(k===d)continue;const m=M(k);if(m&&m.scenes.some(r=>String(r.sc)===String(sc)))return `e.g. moved to Day ${k}`}return 'Why'}
  function castRows(Y){const {o,m}=Y;if(!m)return [];const mi=planned(Y.d,m).m1i,mo=planned(Y.d,m).m1o;const L=[];
    const T=(key,k,plan)=>{const v=(o.cast[key]||{})[k];return {v:v!==undefined?v:plan,typed:v!==undefined,plan}};
    const eatsAt=(x)=>mi!=null&&x.first<=mi&&x.last>=mo;
    for(const x of m.cast){const key='c'+x.ck;L.push({key,no:castNo(x.ck),name:x.name,ch:x.ch,status:x.status,T:{hmu:T(key,'hmu',x.hmu),rep:T(key,'rep',x.call),on:T(key,'on',x.onset),wrap:T(key,'wrap',x.release),mi:T(key,'mi',eatsAt(x)?mi:null),mo:T(key,'mo',eatsAt(x)?mo:null),leave:T(key,'leave',x.release)}})}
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
      const tk=takes.filter(t=>Object.values(t.cm||{}).some(v=>String((v||{}).card||'').trim()===c.n));const by={};tk.forEach(t=>{(by[t.sc]=by[t.sc]||[]).push(shotNm(t))});
      const desc=Object.entries(by).map(([sc,L2])=>`Sc ${sc} (${[...new Set(L2)].join(', ')})`).join(', ');const x=o.cl[c.n]||{};
      L.push({n:c.n,desc:x.desc!=null?x.desc:desc,descT:x.desc!=null,audio:x.audio!=null?x.audio:(files?`Files ${files}`:''),audioT:x.audio!=null,note:x.note||''})}
    for(const n of Object.keys(o.cl))if(!seen.has(n)){const x=o.cl[n];L.push({n,desc:x.desc||'',descT:true,audio:x.audio||'',audioT:true,note:x.note||''})}
    return L}


  // ---------- the "what was shot" step
  function pick(kind,d,Mo){const have=new Set(sched(d).map(x=>x.sc));const used=kind==='add'?Mo.add.map(x=>x.sc):Mo.re;
    const L=Object.keys(S).filter(k=>(kind==='re'||!have.has(k))&&!used.includes(k)).sort((x,y)=>(typeof scCmp==='function'?scCmp(x,y):String(x).localeCompare(String(y),undefined,{numeric:true})));
    return `<select class="dp-pick" data-k="ws:${kind}" onchange="GroveDPR.${kind==='add'?'wsAdd':'wsRe'}(this.value)" aria-label="${kind==='add'?'Add a scene shot today':'Add a retake'}"><option value="">+ Scene</option>${L.map(k=>`<option>${e(k)}</option>`).join('')}</select>`}
  function stepHTML(Y){const d=Y.d;const Mo=stepModel(d,Y.o);const must=past(d)&&!confirmed(Y.o);const dt=DAYS[d]||{};
    const seg=(cur,opts,fn,lg)=>`<div class="dp-seg">${opts.map(s=>`<button class="${cur===s?'on':''}" onclick="${fn(s)}">${s}</button>`).join('')}</div>${lg?`<button class="dw-lg" onclick="${fn(lg,1)}">Log: ${e(lg)}</button>`:''}`;
    const body=Mo.rows.map(r=>{const scA=a(r.sc);
      let h=`<tr class="dw-sc"><td><b>Sc ${e(r.sc)}</b> ${e(r.slug)}</td><td>${seg(r.st,['Shot','Part','Not shot','Omitted'],(s,l)=>l?`GroveDPR.wsTake('sc',${scA})`:`GroveDPR.wsSc(${scA},'${s}')`,r.lg?r.lg.st:null)}</td>
        <td>${r.st==='Part'?`<input data-k="ws:pg:${e(r.sc)}" value="${r.pgT?e(pages(r.pg)):''}" placeholder="of ${e(pages(r.e8))}" aria-label="Pages shot" onchange="GroveDPR.wsF(${scA},'pg',this.value)">`:e(pages(r.pg))}</td>
        <td>${r.st==='Not shot'||r.st==='Part'?`<input data-k="ws:why:${e(r.sc)}" value="${e(r.why)}" placeholder="${e(moved(d,r.sc))}" aria-label="Why, or where it moved" onchange="GroveDPR.wsF(${scA},'why',this.value)">`:''}</td></tr>`;
      // A(1) (Dec 15): for a scene shot today, "did this land?" (its must-land lines and its elements' Evidence on Screen)
      const LQ=(r.st==='Shot'||r.st==='Part')&&window.GroveHat&&GroveHat.landQs?GroveHat.landQs(r.sc):[];const LD=Y.o.ld||{};
      const lq=LQ.map(q=>{const v=(LD[q.k]||{}).v||'';return `<tr class="dw-ld"><td><span class="dw-lw">${e(q.w)}</span> “${e(q.t)}”</td><td><div class="dp-seg" role="group" aria-label="Did this land: ${e(q.t)}">${[['y','Landed'],['p','Partly'],['n','Didn’t land']].map(([k,n])=>`<button class="${v===k?'on':''}" aria-pressed="${v===k}" onclick="GroveDPR.land(${a(q.k)},'${v===k?'':k}')">${n}</button>`).join('')}</div></td><td colspan="2"><span class="dw-lq">Did this land?</span></td></tr>`}).join('');
      h+=r.sh.map(x=>`<tr class="dw-sh"><td><b>${e(shotNm(x.s))}</b> ${e([typeTxt(x.s),x.s.lens,x.s.act].filter(v=>String(v||'').trim()).join(' · '))}</td><td>${seg(x.v,['Shot','Not shot'],(s,l)=>l?`GroveDPR.wsTake('sh',${a(x.s.id)})`:`GroveDPR.wsSh(${a(x.s.id)},'${s}')`,x.lg)}</td><td></td><td></td></tr>`).join('');
      return h+lq}).join('')||`<tr><td colspan="4" class="dp-none">No scenes were scheduled on this day.</td></tr>`;
    return `<div class="dp-top"><div><h1>Day ${d} · What was shot</h1><div class="dp-sub">${e(dt.date||'')}</div></div>
        <div class="dp-sp">${Mo.hasLog?`<button class="dp-b${Mo.D.log?' k':''}" onclick="GroveDPR.wsLog()">${Mo.D.log?'Hide the continuity log':'Bring in the continuity log'}</button>`:''}${Mo.D.log&&Mo.diff?`<button class="dp-b" onclick="GroveDPR.wsTakeAll()">Take all ${Mo.diff}</button>`:''}${must?'':`<button class="dp-b" onclick="GroveDPR.wsCancel()">Cancel</button>`}<button class="dp-b o" onclick="GroveDPR.wsConfirm()">Confirm</button></div></div>
      <table class="dp-t dw-t"><thead><tr><th>Scene / shot</th><th style="width:340px">Answer</th><th style="width:110px">Pages</th><th style="width:28%">Why / moved to</th></tr></thead><tbody>${body}</tbody></table>
      <div class="dw-ft"><div class="dp-row"><b>Added</b>${Mo.add.map(x=>x.tr&&window.GroveGo?`<span class="dp-chip">${GroveGo.fact(`Sc ${e(x.sc)} · ${pages(x.pg)}`,{t:'live',p:'Today',f:`[data-lk="${x.k}"]`,o:{run:['GroveLive.day',d]},title:'Added in the Day Tracker'})}</span>`:`<span class="dp-chip">Sc ${e(x.sc)} · ${pages(x.pg)}<button aria-label="Remove" onclick="GroveDPR.wsAddDel(${a(x.sc)})">×</button></span>`).join('')}${LVon(d)?'':pick('add',d,Mo)}
        <b style="margin-left:18px">Retakes</b>${Mo.re.map(x=>`<span class="dp-chip">Sc ${e(x)}<button aria-label="Remove" onclick="GroveDPR.wsReDel(${a(x)})">×</button></span>`).join('')}${pick('re',d,Mo)}</div>
        <div class="dw-tot"><span>Today</span><b>${plural(Mo.today.n,'scene')} · ${pages(Mo.today.pg)} pages</b></div></div>`}

  // ---------- the page
  let zoom=1;
  let pidOn=null;
  function revBar(d,Y,ed){const o=Y.o;const z=frzOf(o);const R=o.revs||[];if(!z&&!R.length)return '';const ch=z&&drift(d);
    const when=z?new Date(o.appr).toLocaleDateString('en-US',{month:'short',day:'numeric'}):'';
    return `<div class="dp-revbar" data-k="dprev">${z?`<span><b>Approved ${e(when)}${R.length?' · Rev '+(R.length+1):''}.</b> ${ch?'Today\'s schedule and records would change this report.':'Kept as approved.'}</span>${ed&&canEdit()?`<button class="dp-b${ch?' o':''}" data-k="dprevise" onclick="GroveDPR.revise()">Start Rev ${R.length+2}</button>`:''}`:`<span><b>Rev ${R.length+1}</b></span>`}
      ${R.length?`<select class="dp-b" data-k="dprevs" aria-label="Print an earlier revision" onchange="if(this.value)GroveDPR.printRev(this.value);this.value=''"><option value="">Print an Earlier Revision</option>${R.map(r=>`<option value="${r.n}">Rev ${r.n}${r.appr?' · Approved '+e(new Date(r.appr).toLocaleDateString('en-US',{month:'short',day:'numeric'})):''}</option>`).join('')}</select>`:''}</div>`}
  function pageHTML(){const hh=H();if(hh&&hh.id!==pidOn){pidOn=hh.id;day=null;side='front';stepOpen=null;fitN=0}
    const ks=days();if(!ks.length)return `<div class="dp-empty">No shoot days yet.</div>`;
    if(!ks.includes(day)){const mm=mem();if(ks.includes(+mm.day)){day=+mm.day;side=mm.side==='back'?'back':'front'}else{const done=ks.filter(k=>{const h=H();return h&&h.get('dpr~'+k)});day=done.length?done.at(-1):ks[0]}}
    keep();const Y=X(day);const dt=DAYS[day]||{};const c=cfg();const hid=FRONT.concat(BACK).filter(([k])=>c.hide[k]);const ed=canEdit();const SECN={};FRONT.concat(BACK).forEach(([k,l])=>SECN[k]=l);const cuts=window.GroveCut?GroveCut.list(c.cut):[];
    const rail=`<div class="dp-rail">${ks.map(k=>{const h=H();const has=h&&h.get('dpr~'+k);return `<button class="${k===day?'on':''}" onclick="GroveDPR.day(${k})"><b>Day ${k}</b>${e((DAYS[k]||{}).date||'')}<i>${has&&has.d&&has.d.appr?'Approved':has?'Started':'Not started'}</i></button>`}).join('')}</div>`;
    if(ed&&(stepOpen===day||Y.o.wd||(past(day)&&!confirmed(Y.o))))return `<div class="dp-wrap">${rail}<div class="dp-main">${stepHTML(Y)}</div></div>`;
    const sized=Object.keys(c.sz||{}).length>0;const bw=!!wmCfgB().bw;
    zoom=Math.max(.85,Math.min(1.45,((main.clientWidth||1200)-170-20-56)/PGW));
    return `<div class="dp-wrap">${rail}<div class="dp-main"><div class="dp-top"><div><h1>DPR · Day ${day} of ${ks.length}</h1><div class="dp-sub">${e([dt.date,Y.m?Y.m.locs.map(x=>x.n).join(', '):''].filter(Boolean).join(' · '))}</div></div>
        <div class="dp-sp"><span id="dpFit" class="dp-fit"></span><button class="dp-b" onclick="GroveOnset.open(${day})">Day ${day} packet</button>${GrovePrint.bwToggle()}<button class="dp-b o" onclick="GroveDPR.print()">Print DPR</button></div></div>${revBar(day,Y,ed)}
      <div class="dp-tabs"><button class="${side==='front'?'on':''}" onclick="GroveDPR.side('front')">Front</button><button class="${side==='back'?'on':''}" onclick="GroveDPR.side('back')">Back</button>${hid.length||cuts.length?`<span class="dp-hid">Collapsed: ${hid.map(([k,l])=>`<button ${dis()} onclick="GroveDPR.show('${k}')">${e(l)} ↺</button>`).join('')}${cuts.map(([s2,k,l])=>`<button ${dis()} data-cut="${e(s2+'|'+k)}" onclick="GroveDPR.uncut(${a(s2)},${a(k)})">${e((SECN[s2]||s2)+' · '+l)} ↺</button>`).join('')}</span>`:''}
        ${ed?`<span class="dp-lay">${sized?`<button onclick="GroveDPR.resetSz()">Reset sizes</button>`:''}<button onclick="GroveDPR.saveDef(this)">Use this layout for my new productions</button></span>`:''}</div>
      <div class="dq-stage"><div class="dq-page${bw?' bw':''}" id="dqPage" style="zoom:${zoom.toFixed(3)}">${sheetHTML(side,Y,true)}<div class="dq-ft"><span>${e(PROD.title||'')}  ·  Daily Production Report  ·  Day ${day} of ${ks.length}</span><span>${side==='front'?'Front':'Back'}</span></div><div class="dq-cut" hidden><span>Page ends</span></div></div></div></div></div>`}
  // after a draw: boxes grow to their text, and the page shows where one sheet of paper ends
  function grow(t){if(!t)return;t.style.minHeight='0';t.style.height='0';const h=t.scrollHeight;t.style.height='';t.style.minHeight=h+'px'}
  function over(){const pg=document.getElementById('dqPage');if(!pg)return false;const b=pg.querySelector('.dpp');const z=pg.getBoundingClientRect().width/PGW||1;const h=b.getBoundingClientRect().height/z;const o=h>LIM;
    const cut=pg.querySelector('.dq-cut');if(cut){cut.hidden=!o;cut.style.top=`calc(0.4in + ${LIM}px)`}return o}
  function post(){document.querySelectorAll('#dqPage textarea.dqx').forEach(grow);over()}

  // ---------- Script Progress (every scene, across days)
  function progHTML(){const ks=days();const st={};for(const k of ks){const A=answers(k);for(const r of A.rows){const x=st[r.sc]=st[r.sc]||[];x.push({d:k,st:r.st||'Scheduled',typed:!!r.st})}for(const r of A.add)(st[r.sc]=st[r.sc]||[]).push({d:k,st:'Added',typed:true});for(const sc of A.re)(st[sc]=st[sc]||[]).push({d:k,st:'Retake',typed:true})}
    const all=Object.keys(S).sort((x,y)=>(typeof scCmp==='function'?scCmp(x,y):String(x).localeCompare(String(y),undefined,{numeric:true})));
    const fin=sc=>{const L=st[sc]||[];if(L.some(x=>x.st==='Omitted'))return 'Omitted';if(L.some(x=>x.st==='Shot'||x.st==='Added'))return 'Shot';if(L.some(x=>x.st==='Part'))return 'Part';return L.length?'Not shot yet':'Unscheduled'};
    const n=k=>all.filter(sc=>fin(sc)===k).length;
    return `<div class="dp-top"><div><h1>Script Progress</h1></div></div>
      <div class="dp-sum">${['Shot','Part','Not shot yet','Omitted','Unscheduled'].map(k=>`<div><span>${k}</span><b>${n(k)}</b></div>`).join('')}</div>
      <table class="dp-t"><thead><tr><th style="width:60px">Sc</th><th>Set</th><th style="width:80px">Pages</th><th style="width:130px">Status</th><th>By day</th></tr></thead><tbody>${all.map(sc=>{const s=S[sc]||{};return `<tr><td><b>${e(sc)}</b></td><td>${e([s.ie,s.set].filter(Boolean).join(' '))}</td><td>${pages(s.e8||0)}</td><td><b>${e(fin(sc))}</b></td><td>${(st[sc]||[]).map(x=>`<a class="dp-dl ${x.typed?'':'w'}" onclick="GroveDPR.open(${x.d})">Day ${x.d}: ${e(x.st)}</a>`).join(' ')}</td></tr>`}).join('')}</tbody></table>`}

  // ---------- print: the same sheet, front and back, one page each
  function printHTML(d){const Y=X(d);const ks=days();const foot=e(`${PROD.title||''}  ·  Daily Production Report  ·  Day ${d} of ${ks.length}`);
    return `<section class="prpage portrait" data-foot="${foot}">${sheetHTML('front',Y,false)}</section><section class="prpage portrait" data-foot="${foot}">${sheetHTML('back',Y,false)}</section>`}
  async function build(d){const w=wmCfgB();return GrovePrint.build(printHTML(d),{bw:!!w.bw,prep:'',light:w.seal==='pages'?(w.bw?'wm_closed_bw_r14.png':'wm_closed_r14.png'):''})}
  let fitSeq=0,fitN=0;
  function fitShow(now){const el=document.getElementById('dpFit');if(!el)return;const bad=now||fitN>2;el.textContent=now?'Runs past the page':fitN>2?`Prints on ${fitN} pages`:fitN?'Fits on one page, front and back':'';el.className='dp-fit '+(bad?'bad':'ok')}
  // one measure at a time: two at once shared the hidden measuring area, and the loser left its copy of the sheet behind
  let fitP=Promise.resolve();
  function fit(){const my=++fitSeq;fitP=fitP.then(async()=>{if(my!==fitSeq)return;const d=day;let n=0,okk=true;try{const pages=await build(d);n=pages.length}catch(x){okk=false}
      const m=document.getElementById('prMeasure');if(m)m.innerHTML='';if(!okk||my!==fitSeq)return;fitN=n;fitShow(false)});return fitP}

  // ---------- section size: drag the bottom edge for height, the side edge for width (the sections beside it trade width)
  function sizeW(k,v,ctx){mutCfg(c=>{c.sz=c.sz||{};const set=(key,w)=>{const s=c.sz[key]=c.sz[key]||{};if(w>=COLS)delete s.w;else s.w=w;if(!Object.keys(s).length)delete c.sz[key]};
      if(ctx.nb){if(v>ctx.w0+ctx.wn-MINW){set(k,COLS-ctx.before);set(ctx.nb,COLS)}else{set(k,v);set(ctx.nb,ctx.w0+ctx.wn-v)}}
      else{set(k,v);const rem=COLS-ctx.before-v;if(rem>=MINW&&ctx.next)set(ctx.next,rem)}})}
  function sizeH(k,q){mutCfg(c=>{c.sz=c.sz||{};const s=c.sz[k]=c.sz[k]||{};if(q)s.h=q;else delete s.h;if(!Object.keys(s).length)delete c.sz[k]})}
  function grab(ev){if(ev.button)return;const rz=ev.target.closest&&ev.target.closest('#dqPage .rz');if(!rz||!canEdit())return;ev.preventDefault();
    const cl=rz.closest('.dq-cell'),k=cl.dataset.s,row=cl.parentElement,pg=document.getElementById('dqPage');const z=pg.getBoundingClientRect().width/PGW||1;const dim=rz.classList.contains('rz-r')?'w':'h';const c=cfg();
    const cells=[...row.children];const i=cells.indexOf(cl);const before=cells.slice(0,i).reduce((s,x)=>s+Wd(c,x.dataset.s),0);const nbEl=cells[i+1]||null;const Y=X(day);const order=visible(side,Y,c);
    const ctx={before,nb:nbEl?nbEl.dataset.s:null,w0:Wd(c,k),wn:nbEl?Wd(c,nbEl.dataset.s):0,next:order[order.indexOf(k)+1]||null};
    const rr=row.getBoundingClientRect(),r0=cl.getBoundingClientRect();const gp=GAP*z;
    const mh=cl.style.minHeight,as=cl.style.alignSelf;cl.style.minHeight='';cl.style.alignSelf='flex-start';const nat=cl.getBoundingClientRect().height/z;cl.style.minHeight=mh;cl.style.alignSelf=as;
    let val=null;const tip=document.createElement('div');tip.className='dq-tip';document.body.appendChild(tip);pg.classList.add('drag');cl.classList.add('rzon');
    const mv=e2=>{e2.preventDefault();
      if(dim==='w'){let v=Math.round((e2.clientX-r0.left+gp)/(rr.width+gp)*COLS);v=Math.max(MINW,Math.min(COLS-before,v));
        if(ctx.nb){if(v>ctx.w0+ctx.wn-MINW)v=COLS-before}else{const rem=COLS-before-v;if(rem>0&&rem<MINW)v=rem*2>=MINW?COLS-before-MINW:COLS-before}
        val=v;cl.style.width=wcss(v);if(nbEl){const nw=v>ctx.w0+ctx.wn-MINW?0:ctx.w0+ctx.wn-v;nbEl.style.width=nw?wcss(nw):wcss(ctx.wn);nbEl.style.display=nw?'':'none'}
        tip.textContent=v>=COLS?'Full width':`${v} of ${COLS} columns`}
      else{let q=Math.round((e2.clientY-r0.top)/z/(QIN*96));if(q*QIN*96<nat-2)q=0;val=q;cl.style.minHeight=q?q*QIN+'in':'';cl.classList.toggle('sz',!!q);tip.textContent=q?`${(q*QIN).toFixed(2)} in tall`:'Fits its content'}
      tip.style.left=e2.clientX+14+'px';tip.style.top=e2.clientY+14+'px';fitShow(over())};
    const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);tip.remove();pg.classList.remove('drag');cl.classList.remove('rzon');
      if(val==null)return;if(dim==='w')sizeW(k,val,ctx);else sizeH(k,val)};
    document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)}
  document.addEventListener('pointerdown',grab);
  window.addEventListener('resize',()=>{const pg=document.getElementById('dqPage');if(!pg)return;zoom=Math.max(.85,Math.min(1.45,((main.clientWidth||1200)-170-20-56)/PGW));pg.style.zoom=zoom.toFixed(3)});

  // the sheet itself: shared by the page and the print
  const scss=`
.dpp{font:9.5px/1.3 Lato,sans-serif;color:#111;--th:#bd5103;text-align:left}.pgx.bw .dpp,.dq-page.bw .dpp{--th:#111!important}
.dpp .dq-hd{display:grid;grid-template-columns:1.4fr 1fr;gap:12px;margin-bottom:9px;align-items:start}.dpp .dq-co{font-weight:900;font-size:9.5px;min-height:12px}.dpp .dq-ti{font:600 20px/1.15 "EB Garamond",serif}
.dpp .dq-dp{font-weight:900;font-size:12px;letter-spacing:.06em}.dpp .dq-pr{margin-top:4px;line-height:1.5}.dpp .dq-bx{border:1.5px solid #111;padding:5px 8px;line-height:1.55}.dpp .dq-bx b,.dpp .dq-pr b{font-weight:900}
.dpp .dq-wx{display:flex;gap:4px;align-items:baseline}.dpp .dq-wx input{flex:1}
.dpp .dq-row{display:flex;gap:${GAP}px;align-items:stretch;margin-bottom:6px}.dpp .dq-cell{box-sizing:border-box;min-width:0;flex:0 0 auto;position:relative;display:flex;flex-direction:column}
.dpp .dq-b{flex:1 1 auto;display:flex;flex-direction:column;min-height:0}.dpp .dq-b>.dqt,.dpp .dq-b>.dqk,.dpp .dq-b>.dqx,.dpp .dq-b>.dq-two{flex:1 1 auto}
.dpp h3.dqh{color:var(--th);font:600 14px/1.2 "EB Garamond",serif;letter-spacing:0;text-transform:none;background:none;margin:0 0 2px;padding:1px 0;display:flex;align-items:baseline;gap:8px;border:0}.dpp h3.dqh i{font-style:normal}
.dpp h3.dqh span{margin-left:auto;font:900 9px Lato,sans-serif;color:var(--th)}
.dpp table.dqt{border-collapse:collapse;width:100%;font-size:9.5px;margin:0;table-layout:auto}
.dpp .dqt th{background:var(--th);color:#fff;font:900 7.5px/1.3 Lato,sans-serif;letter-spacing:.04em;text-transform:uppercase;padding:3px 5px;text-align:left;border:0;position:static;white-space:nowrap;height:auto}
.dpp .dqt td{padding:2px 5px;border:0;border-bottom:1px solid #d8cfc0;vertical-align:top;white-space:normal;height:auto;line-height:1.25;font-size:9.5px;text-align:left}
.dpp .dqt th.gx-h,.dpp .dqt td.gx-h{position:relative}.dpp .dqk b.dqkl.gx-h{padding-right:18px}
.dpp .dqt td.dqu,.dpp .dqt tr.dqs td{text-transform:uppercase}.dpp .dqt tr.dqs td{font-weight:900}
.dpp .dq-two{display:grid;grid-template-columns:1fr 1.4fr;gap:10px;align-items:start}
.dpp .dqk{display:grid;border:1px solid #111;border-right:0;border-bottom:0}.dpp .dqk>div{padding:3px 6px;border-right:1px solid #111;border-bottom:1px solid #111;min-height:26px;box-sizing:border-box;min-width:0}
.dpp .dqk b.dqkl{display:block;font:900 7.5px/1.3 Lato,sans-serif;letter-spacing:.04em;text-transform:uppercase;background:var(--th);color:#fff;margin:-3px -6px 2px;padding:2px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dpp .dq-sig{grid-template-columns:repeat(3,2.2fr 1fr)}.dpp .dq-sig>div{min-height:46px}
.dpp .dq-sgc{position:relative}.dpp .dq-si{display:block;height:29px;max-width:calc(100% - 46px);object-fit:contain;object-position:left center;margin-top:1px}.dpp .dq-sd{display:block;font:700 9px Lato,sans-serif;color:#111;margin-top:12px;white-space:nowrap}
.dq-page .dq-sn{border:1px solid #111;background:#fff;color:#111;font:700 8px Lato,sans-serif;padding:2px 7px;cursor:pointer;margin-top:9px}.dq-page .dq-si+.dq-sn{position:absolute;right:4px;bottom:5px;margin:0}.pgx.bw .dq-si,.dq-page.bw .dq-si{filter:grayscale(1)}
.dpp .dqx{border:1px solid #d8cfc0;padding:4px 7px;white-space:pre-wrap;min-height:26px;line-height:1.5;box-sizing:border-box;font-size:9.5px}`;
  const css=`
.dp-wrap{display:flex;gap:20px;align-items:flex-start}.dp-rail{flex:0 0 170px;border-top:1px solid #ddd6c9}
.dp-rail button{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #ddd6c9;padding:8px 12px;font:400 12px Lato,sans-serif;color:#111;cursor:pointer}.dp-rail button b{display:block;font-size:13.5px}.dp-rail button i{display:block;font-style:normal;font-weight:900;font-size:11.5px;margin-top:2px}.dp-rail button.on{background:#fff3e8;box-shadow:inset 3px 0 0 #bd5103}
.dp-main{flex:1;min-width:0;max-width:1240px}
.dp-top{display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;margin-bottom:10px}.dp-top h1{font:600 30px "EB Garamond",serif;margin:0}.dp-sub{font:700 12.5px Lato,sans-serif;margin-top:3px}
.dp-sp{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.dp-revbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 10px;padding:8px 12px;background:#fff;border:1px solid #ddd6c9;box-shadow:inset 3px 0 0 #bd5103;font:400 13px Lato,sans-serif;color:#111}.dp-revbar span{margin-right:auto}
.dp-b{font:700 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;background:#fff;color:#111;border:1.5px solid #111}.dp-b.o{background:#bd5103;color:#fff;border-color:#bd5103;font-weight:900}.dp-b.k{background:#111;color:#fff}.dp-b:disabled{opacity:.5}
.dp-fit{font:900 11.5px Lato,sans-serif}.dp-fit.bad{color:#bd5103}
.dp-tabs{display:flex;align-items:center;margin:4px 0 12px;flex-wrap:wrap;gap:0;row-gap:8px}.dp-tabs>button{border:1.5px solid #111;margin-right:-1.5px;background:#fff;color:#111;font:700 13px Lato,sans-serif;padding:6px 18px;cursor:pointer}.dp-tabs>button.on{background:#111;color:#fff}
.dp-hid{margin-left:18px;font:700 12px Lato,sans-serif;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.dp-hid button{border:1.5px solid #bd5103;color:#bd5103;background:#fff;font:700 11.5px Lato,sans-serif;padding:2px 8px;cursor:pointer}
.dp-lay{margin-left:auto;display:flex;gap:14px;align-items:center}.dp-lay button{border:0;background:none;font:700 12px Lato,sans-serif;color:#111;text-decoration:underline;cursor:pointer;padding:0}.dp-lay button:disabled{text-decoration:none;cursor:default}
.dp-t{width:100%;border-collapse:collapse;font-size:12.5px}.dp-t th{background:#111;color:#fff;font:900 10px Lato,sans-serif;text-transform:capitalize;text-align:left;padding:5px 7px}.dp-t td{padding:4px 7px;border-top:1px solid #eee5d6;vertical-align:middle}
.dp-none{font:700 12.5px Lato,sans-serif;padding:8px}.dp-empty{background:#fff;border:1px solid #ddd6c9;padding:16px;font-size:13px}
.dp-seg{display:inline-flex;border:1.5px solid #111;vertical-align:middle}.dp-seg button{border:0;border-left:1.5px solid #111;background:#fff;color:#111;font:700 12px Lato,sans-serif;padding:4px 10px;cursor:pointer}.dp-seg button:first-child{border-left:0}.dp-seg button.on{background:#111;color:#fff}
.dp-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12.5px}.dp-chip{border:1.5px solid #111;padding:2px 4px 2px 8px;font:700 12px Lato,sans-serif;display:inline-flex;align-items:center;gap:4px;background:#fff}.dp-chip button{border:0;background:none;font-size:15px;cursor:pointer;color:#111}
.dp-pick{font:700 12px Lato,sans-serif;border:1.5px solid #bd5103;color:#bd5103;padding:3px 6px;background:#fff}
.dp-sum{display:flex;border:1.5px solid #111;background:#fff;margin-bottom:12px;flex-wrap:wrap}.dp-sum>div{padding:8px 16px;border-right:1px solid #ddd6c9;display:flex;flex-direction:column}.dp-sum span{font:900 10.5px Lato,sans-serif;text-transform:capitalize}.dp-sum b{font:900 20px Lato,sans-serif}
.dp-dl{color:#bd5103;font-weight:900;cursor:pointer;margin-right:8px;font-size:12px;text-decoration:underline}.dp-dl.w{color:#111;font-weight:700}
.dw-t{background:#fff;border:1px solid #ddd6c9}.dw-t td{padding:6px 9px}.dw-t .dw-sc td{border-top:1.5px solid #111;font-size:13px}.dw-sc td:first-child b{margin-right:8px}.dw-ld td{border-top:1px dashed #ddd6c9;font-size:12.5px}.dw-ld td:first-child{padding-left:30px}.dw-lw{font-weight:900;margin-right:4px}.dw-lq{font-weight:900}.dw-sh td{border-top:1px solid #eee5d6}.dw-sh td:first-child{padding-left:30px}.dw-sh td:first-child b{margin-right:8px}
.dw-t input{font:inherit;font-size:12.5px;border:1px solid #c9c0b0;padding:4px 6px;width:100%;box-sizing:border-box;background:#fff;color:#111}.dw-t input::placeholder{color:#bd5103;opacity:1;font-style:italic}
.dw-lg{margin-left:10px;border:1.5px dashed #bd5103;color:#bd5103;background:#fff;font:900 11.5px Lato,sans-serif;padding:3px 8px;cursor:pointer;vertical-align:middle}
.dw-ft{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-top:12px}.dw-tot{margin-left:auto;display:flex;gap:10px;align-items:baseline;font:700 12.5px Lato,sans-serif}.dw-tot span{font:900 10.5px Lato,sans-serif;text-transform:capitalize}.dw-tot b{font:900 15px Lato,sans-serif}
.dq-stage{overflow-x:auto;padding:2px 2px 30px}
.dq-page{width:8.5in;min-height:11in;box-sizing:border-box;padding:.4in .4in .74in;background:#fff;position:relative;box-shadow:0 2px 10px rgba(0,0,0,.18)}
.dq-ft{position:absolute;left:.4in;right:.4in;bottom:.3in;display:flex;justify-content:space-between;border-top:1.5px solid #111;padding-top:5px;font:700 9px Lato,sans-serif;white-space:pre}
.dq-cut{position:absolute;left:0;right:0;border-top:1.5px dashed #bd5103;pointer-events:none;z-index:3}.dq-cut span{position:absolute;right:6px;top:2px;font:900 8px Lato,sans-serif;color:#bd5103;text-transform:capitalize}.dq-cut[hidden]{display:none}
.dq-page .dqf{font:inherit;color:#111;border:0;border-bottom:1px solid transparent;background:transparent;padding:0;margin:0;width:100%;min-width:0;box-sizing:border-box;height:1.25em;line-height:1.25;outline:0;border-radius:0;display:block;-webkit-appearance:none;appearance:none}
.dq-page select.dqf{-webkit-appearance:auto;appearance:auto;height:auto}.dq-page .dqf.dqw{border-bottom:1px dashed #111}
.dq-page .dqf:not(:disabled):hover{background:#fdf1e7}.dq-page .dqf:focus{background:#fdf1e7;box-shadow:inset 0 -1.5px 0 var(--th)}
.dq-page .dqf::placeholder{color:#bd5103;opacity:1;font-style:italic}
.dq-page textarea.dqf.dqx{height:auto;border:1px solid #d8cfc0;padding:4px 7px;line-height:1.5;resize:none;overflow:hidden;white-space:pre-wrap}.dq-page textarea.dqf.dqx.dqw{border-style:dashed;border-color:#111}
.dq-page .dq-ms{display:flex;gap:4px;align-items:baseline}.dq-page .dq-ms select{flex:0 0 44px;width:44px}.dq-page .dq-ms input{flex:1}
.dq-page .dq-sg{display:block;margin-top:2px;border:1px solid #bd5103;color:#bd5103;background:#fff;font:900 7px Lato,sans-serif;padding:1px 4px;cursor:pointer;white-space:nowrap}
.dq-page .dq-ws{margin-left:auto;border:1px solid #111;background:#111;color:#fff;font:900 8px Lato,sans-serif;letter-spacing:.03em;padding:2px 7px;cursor:pointer}.dq-page h3.dqh span:has(.dq-ws){display:contents}
.dq-page .dq-col{border:0;background:none;font:700 8px Lato,sans-serif;color:#111;text-decoration:underline;cursor:pointer;padding:0;opacity:0}.dq-page h3.dqh span+.dq-col{margin-left:0}.dq-page h3.dqh i+.dq-col{margin-left:auto}
.dq-page .dq-cell:hover .dq-col,.dq-page .dq-col:focus{opacity:1}
.dq-page .dqt td.dqd{padding:1px 0;text-align:center}.dq-page .dqt td.dqd button{border:0;background:none;font-size:12px;line-height:1;color:#111;cursor:pointer;padding:0 3px}
.dq-page .dq-add{margin-top:3px;flex:0 0 auto}.dq-page .dq-add button{border:1px solid #111;background:#fff;color:#111;font:700 8px Lato,sans-serif;padding:2px 6px;cursor:pointer}.dq-page .dq-add input{width:120px;border-bottom:1px solid #c9c0b0}
.dq-page .dq-ap{display:inline-flex;gap:5px;align-items:center;font:900 9.5px Lato,sans-serif;margin-top:5px;flex:0 0 auto;cursor:pointer}.dq-page .dq-ap input{accent-color:#bd5103;margin:0;width:11px;height:11px}
.dq-page .rz{position:absolute;z-index:2;opacity:0;background:var(--th);touch-action:none}.dq-page .rz-r{right:-7px;top:50%;width:5px;height:30px;margin-top:-15px;cursor:ew-resize}.dq-page .rz-b{bottom:-6px;left:50%;width:30px;height:5px;margin-left:-15px;cursor:ns-resize}
.dq-page .rz::after{content:"";position:absolute;inset:-5px}
.dq-page .dq-cell:hover>.rz,.dq-page .dq-cell.rzon>.rz{opacity:1}.dq-page .dq-cell:hover,.dq-page .dq-cell.rzon{outline:1px dashed #111;outline-offset:3px}
.dq-page.drag{user-select:none;background-image:repeating-linear-gradient(to right,rgba(189,81,3,.10) 0 1px,transparent 1px calc((100% - .8in + ${GAP}px) / ${COLS}));background-position:.4in 0;background-repeat:repeat-y;background-size:calc(100% - .8in) 100%}
.dq-tip{position:fixed;z-index:6000;background:#111;color:#fff;font:900 11px Lato,sans-serif;padding:3px 8px;pointer-events:none}`;
  function addCss(){if(document.getElementById('dpCss'))return;const s=document.createElement('style');s.id='dpCss';s.textContent=scss+css;document.head.appendChild(s)}
  addCss();

  let fk=null,rT=0;
  const later=()=>{clearTimeout(rT);rT=setTimeout(render,0)};
  // Never redraw the page between a press and its release: a redraw there (a field saving as she clicks a button, or a
  // save coming back from the server) swaps the button out from under the pointer and the click is lost.
  let downAt=0,pend=false,pT=0;
  let sgAsk=false;
  const held=()=>downAt&&Date.now()-downAt<1500;
  const rel=()=>{downAt=0;if(pend){pend=false;clearTimeout(pT);setTimeout(render,40)}};
  document.addEventListener('pointerdown',()=>{downAt=Date.now()},true);
  document.addEventListener('pointerup',rel,true);document.addEventListener('pointercancel',rel,true);window.addEventListener('blur',rel);
  {const _r=render;render=function(){
    if(held()&&window.GroveBoard&&GroveBoard.tool()==='dpr'&&typeof main!=='undefined'&&main.querySelector('.dp-wrap')){pend=true;clearTimeout(pT);pT=setTimeout(()=>{if(pend){pend=false;render()}},1600);return}
    const x=document.activeElement;fk=x&&x.dataset&&x.dataset.k?x.dataset.k:null;_r();if(typeof PROD==='undefined'||!PROD)return;if(!window.GroveBoard||GroveBoard.tool()!=='dpr')return;
    const h=H();if(h&&h.sensCan('money','v')&&!h._sensOn.money)h.sensLoad('money').then(()=>render());
    if(GS()&&!GS().loaded()&&uid()&&!sgAsk){sgAsk=true;GS().load().then(()=>{sgAsk=false;if(GS().loaded())render()})}
    const sy=main.scrollTop,wy=window.scrollY;
    main.innerHTML=page==='Script Progress'?progHTML():pageHTML();panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';
    post();main.scrollTop=sy;if(window.scrollY!==wy)window.scrollTo(0,wy);
    if(fk){const el=document.querySelector(`[data-k="${CSS.escape(fk)}"]`);if(el&&el!==document.activeElement)el.focus({preventScroll:true})}
    if(page!=='Script Progress'&&document.getElementById('dqPage')){fitShow(false);clearTimeout(window._dpFitT);window._dpFitT=setTimeout(fit,400)}}}

  const tparse=v=>{const t=parseT(v);if(t===undefined){toast('Type a time like 7:52 AM');return undefined}return t};
  const scShots=(sc)=>shotsOf(day).filter(s=>String(s.sc)===String(sc));
  const api={
    // for Budget & Books · Daily Hot Costs: the day's times, progress and media as the DPR has them
    facts(d){const Y=X(d);return {tm:Y.tm,pr:Y.pr,media:mediaOf(d),days:days()}},
    day(k){day=+k;stepOpen=null;render()},side(s){side=s==='back'?'back':'front';render()},getSide:()=>side,getDay:()=>day,open(d){day=+d;stepOpen=null;GroveShell.tool('dpr','Daily Reports')},
    hide(k){mutCfg(c=>{c.hide[k]=true})},show(k){mutCfg(c=>{delete c.hide[k]})},
    // one cell, row or column of a section, off every day's sheet (grove-cut.js); "Collapsed" brings it back
    cut(s,k,l){mutCfg(c=>{c.cut=c.cut||{};(c.cut[s]=c.cut[s]||{})[k]=l||''})},
    uncut(s,k){mutCfg(c=>{if(!c.cut||!c.cut[s])return;delete c.cut[s][k];if(!Object.keys(c.cut[s]).length)delete c.cut[s];if(!Object.keys(c.cut).length)delete c.cut})},
    resetSz(){mutCfg(c=>{delete c.sz})},grow,
    saveDef(btn){if(!window.GroveData||!GroveData.putPersonal)return;const c=cfg();
      Promise.resolve(GroveData.putPersonal('_defaults','dprlay',Object.assign({hide:c.hide||{},sz:c.sz||{}},c.cut?{cut:c.cut}:{}))).then(()=>{if(btn&&btn.isConnected){btn.textContent='Saved for your new productions';btn.disabled=true}})},
    seedNew(h){try{const D=GroveData.getPersonal&&GroveData.getPersonal('_defaults');if(D&&D.dprlay&&h&&!h.get('dprcfg'))h.put('dprcfg',{t:'dprcfg',ar:'dpr',w:['dpr'],d:clone(D.dprlay)})}catch(x){}},
    set(k,v){if(k==='appr'){const d=day;if(v){const f=freezeOf(X(d));mut(d,o=>{o.appr=v;o.frz=f;o._rev=1})}else api.revise(d);return}mut(day,o=>{o[k]=v},k==='notes'||k==='final')},
    // an approved DPR opened up again: the approved copy (with its signatures) is kept as a revision, and the live one is signed again
    revise(d){d=d||day;mut(d,o=>{if(!o.appr)return false;o._rev=1;if(o.frz)o.revs=(o.revs||[]).concat([{n:(o.revs||[]).length+1,frz:o.frz,sig:o.sig||null,appr:o.appr}]);if(o.frz)delete o.sig;delete o.frz;o.appr=null});render()},
    printRev(n){api.print(+n)},
    // a saved signature, placed by its owner's click (never by itself); the date is the day of the click
    sign(r){const G=GS();if(!G)return;const cur=(rec(day).sig||{})[r]||null;const c=G.open2(r,cur&&cur.img?cur:null);if(!c)return;mut(day,o=>{o.sig=Object.assign({},o.sig||{});o.sig[r]=G.mark(c)})},
    signIP(r){const G=GS();if(!G||!G.inPerson)return;const d=day;const nm=G.dirName(H());G.inPerson(r,nm,img=>{mut(d,o=>{o.sig=Object.assign({},o.sig||{});if(o.sig[r])return false;o.sig[r]={img,at:Date.now(),by:uid(),for:nm||r,ip:true}})})},
    unsign(r){const me=uid();mut(day,o=>{if(!o.sig||!o.sig[r]||o.sig[r].by!==me)return false;o.sig=Object.assign({},o.sig);delete o.sig[r];if(!Object.keys(o.sig).length)delete o.sig})},
    t(k,v){const t=tparse(v);if(t===undefined)return later();mut(day,o=>{if(t==null)delete o.t[k];else o.t[k]=t})},
    // what was shot
    wsOpen(){stepOpen=day;render()},
    wsSc(sc,st){mutD(D=>{const x=D.sc[sc]=Object.assign({},D.sc[sc]||{});x.st=st;x.set=true;for(const s of scShots(sc)){if(st==='Shot')delete D.sh[s.id];else if(st==='Not shot'||st==='Omitted')D.sh[s.id]='N'}})},
    wsSh(id,v){const s=SEQ.shots[id];if(!s)return;mutD(D=>{if(v==='Not shot')D.sh[id]='N';else delete D.sh[id];const x=D.sc[String(s.sc)]=Object.assign({st:'Shot'},D.sc[String(s.sc)]||{});x.set=false})},
    wsF(sc,k,v){mutD(D=>{const x=D.sc[sc]=Object.assign({st:'Shot'},D.sc[sc]||{});if(k==='pg'){if(!String(v).trim())delete x.pg;else{const p=pg8(v);if(p==null){toast('Type pages like 4/8 or 1 2/8');later();return false}x.pg=p}}else x.why=v})},
    wsAdd(sc){if(!sc)return;mutD(D=>{if(!D.add.some(x=>String(x.sc)===String(sc)))D.add.push({sc:String(sc)})})},wsAddDel(sc){mutD(D=>{D.add=D.add.filter(x=>String(x.sc)!==String(sc))})},
    wsRe(sc){if(!sc)return;mutD(D=>{if(!D.re.map(String).includes(String(sc)))D.re.push(String(sc))})},wsReDel(sc){mutD(D=>{D.re=D.re.filter(x=>String(x)!==String(sc))})},
    wsLog(){let on=false;mutD(D=>{D.log=on=!D.log});if(on&&!stepModel(day).diff)toast('The log matches your answers')},
    wsTake(kind,id){const L=logMarks(day);if(kind==='sh'){if(L.sh[id])api.wsSh(id,L.sh[id])}else{const l=L.sc[id];if(!l)return;mutD(D=>{const x=D.sc[id]=Object.assign({},D.sc[id]||{});x.st=l.st;x.set=true;if(l.pg!=null)x.pg=l.pg})}},
    wsTakeAll(){const L=logMarks(day);const Mo=stepModel(day);mutD(D=>{for(const r of Mo.rows){for(const x of r.sh)if(x.lg){if(x.lg==='Not shot')D.sh[x.s.id]='N';else delete D.sh[x.s.id];const y=D.sc[r.sc]=Object.assign({st:'Shot'},D.sc[r.sc]||{});y.set=false}
        if(r.lg){const y=D.sc[r.sc]=Object.assign({},D.sc[r.sc]||{});y.st=r.lg.st;y.set=true;if(r.lg.pg!=null)y.pg=r.lg.pg}}})},
    wsConfirm(){const d=day;stepOpen=null;mut(d,o=>{const Mo=stepModel(d,o);const sc=clone(o.sc||{});for(const r of Mo.rows){const A=Mo.D.sc[r.sc]||{};const x=sc[r.sc]={st:r.st,set:!!A.set};if(r.st==='Part'&&A.pg!=null)x.pg=A.pg;if(A.why&&(r.st==='Part'||r.st==='Not shot'))x.why=A.why}
      o.sc=sc;o.sh=Mo.D.sh;o.add=Mo.D.add;o.re=Mo.D.re;o.ws=Date.now();delete o.wd})},
    land(k,v){const d=day;mut(d,o=>{o.ld=Object.assign({},o.ld||{});if(v)o.ld[k]={v,at:Date.now()};else delete o.ld[k]},1);render()},
        wsCancel(){const d=day;stepOpen=null;if(rec(d).wd)mut(d,o=>{delete o.wd});else render()},
    cast(key,k,v){const t=tparse(v);if(t===undefined)return later();mut(day,o=>{const x=o.cast[key]=Object.assign({},o.cast[key]||{});if(t==null)delete x[k];else x[k]=t})},
    crew(id,k,v){if(k==='note')return mut(day,o=>{o.crew[id]=Object.assign({},o.crew[id]||{},{note:v})},true);const t=tparse(v);if(t===undefined)return later();mut(day,o=>{const x=o.crew[id]=Object.assign({},o.crew[id]||{});if(t==null)delete x[k];else x[k]=t})},
    ot(i,k,v){mut(day,o=>{const L=otNorm(o);const r=L[i];if(!r)return false;if(k==='amt'){if(String(v).trim()===''){r.amt=null;return}const m=durParse(v);if(m==null){toast('Type a length like 55 min or 1 hr 10 min');later();return false}r.amt=m}else r[k]=v})},
    otWhy(v){mut(day,o=>{otNorm(o);if(String(v).trim())o.otWhy=v;else delete o.otWhy;if(!o.ot.length)o.ot=null})},
    otAdd(){mut(day,o=>{otNorm(o).push({who:'',amt:null,why:''})});setTimeout(()=>{const L=[...document.querySelectorAll('input[data-k$=":w"][data-k^="ot"]')];const i=L[L.length-1];if(i)i.focus()},60)},
    otDel(i){mut(day,o=>{const L=otNorm(o);L.splice(i,1);if(!L.length)o.ot=null})},
    otDup(i){mut(day,o=>{const L=otNorm(o);const r=L[i];if(!r)return false;L.splice(i+1,0,Object.assign({},r))})},
    otMv(i,dir){mut(day,o=>{const L=otNorm(o);const j=i+dir;if(!L[i]||j<0||j>=L.length)return false;const [r]=L.splice(i,1);L.splice(j,0,r)})},
    media(k,v){mut(day,o=>{o.media=Object.assign({},o.media||{});if(String(v).trim()==='')delete o.media[k];else o.media[k]=v})},
    cl(n,k,v){mut(day,o=>{o.cl[n]=Object.assign({},o.cl[n]||{},{[k]:v})})},clAdd(n){n=String(n||'').trim();if(!n)return;mut(day,o=>{o.cl[n]=Object.assign({desc:'',audio:'',note:''},o.cl[n]||{})})},
    tal(k,f,v){mut(day,o=>{o.tal[k]=Object.assign({},o.tal[k]||{},{[f]:v})},f!=='miss')},
    lr(n,f,v){mut(day,o=>{o.lr[n]=Object.assign({},o.lr[n]||{},{[f]:v})})},
    meal(k,v){mut(day,o=>{o.meals=Object.assign({},o.meals||{});if(String(v).trim()==='')delete o.meals[k];else o.meals[k]=v})},
    pay(i,k,v){mutPay(day,p=>{const r=p.rows[i];if(!r)return false;r[k]=k==='amt'?String(v).replace(/[^0-9.]/g,''):v},k!=='amt')},
    payAdd(){mutPay(day,p=>{p.rows.push({id:nid(),to:'',what:'',amt:'',rc:'',d:day})})},payDel(i){mutPay(day,p=>{p.rows.splice(i,1)})},
    async print(rn){const d=day;let pages;if(rn){const o=rec(d);const r=(o.revs||[]).find(x=>x.n===rn);if(!r||!r.frz)return;const Y=X(d);const Y2=Object.assign({},Y,{o:Object.assign({},Y.o,{appr:r.appr,frz:r.frz,sig:r.sig})});
        const ks=days();const foot=e(`${PROD.title||''}  ·  Daily Production Report  ·  Day ${d} of ${ks.length}  ·  Rev ${r.n}`);const w=wmCfgB();
        pages=await GrovePrint.build(`<section class="prpage portrait" data-foot="${foot}">${sheetHTML('front',Y2,false)}</section><section class="prpage portrait" data-foot="${foot}">${sheetHTML('back',Y2,false)}</section>`,{bw:!!w.bw,prep:''})}else pages=await build(d);let b=document.getElementById('prbody');if(!b){b=document.createElement('div');b.id='prbody';document.body.appendChild(b)}
      b.innerHTML='';pages.forEach(p=>b.appendChild(p));const m=document.getElementById('prMeasure');if(m)m.innerHTML='';document.body.style.page='port';const t=document.title;
      document.title=typeof groveFile==='function'?groveFile('DPR',rn?[d,'Rev '+rn]:[d]):'DPR';document.body.classList.add('printing');
      const done=()=>{document.body.style.page='';document.body.classList.remove('printing');b.innerHTML='';document.title=t;window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);setTimeout(()=>window.print(),80)},
    castTimes(d){const Y=X(d);return castRows(Y).map(r=>({key:r.key,no:r.no,name:r.name,ch:r.ch,T:r.T}))},filed(d){const h=H();const r=h&&h.get('dpr~'+d);return !!(r&&r.d&&(r.d.appr||confirmed(r.d)))},
    // tests
    X,answers,progress,times,build,printHTML,stepModel,confirmed,cfg};
  function pg8(v){v=String(v).trim();let m=v.match(/^(\d+)\s+(\d)\/8$/);if(m)return (+m[1])*8+(+m[2]);m=v.match(/^(\d)\/8$/);if(m)return +m[1];if(/^\d+$/.test(v))return (+v)*8;return null}
  function durParse(v){v=String(v).trim().toLowerCase();if(!v)return 0;let m=v.match(/^(?:(\d+)\s*h(?:r|rs|ours?)?)?\s*(?:(\d+)\s*m(?:in)?s?)?$/);if(m&&(m[1]||m[2]))return (+(m[1]||0))*60+(+(m[2]||0));if(/^\d+$/.test(v))return +v;return null}
  window.GroveDPR=api;
  if(window.GroveCut)GroveCut.handle('dpr',(s,k,l)=>api.cut(s,k,l));
})();
