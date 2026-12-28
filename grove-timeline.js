/* The Grove · Production Timeline (agreed with Arsh Dec 11, 8:51–9:07 AM). One plan with every date of a production.
   Sits in the header row next to Budget & Books. Pages: Roadmap (lanes by stage, months ↔ weeks) · Month (calendar) ·
   Plan (her Week-by-Week: loose windows early, week by week from T–5, day by day at the end, a column per owner) · Print.
   T = the first shoot day.
   A milestone's rule: Fixed date · Counted from the first shoot day / last shoot day / another milestone · Window
   (e.g. T–10 to T–7). Guardrails: not before / not after (a date or a milestone), skip weekends, skip holidays (a date
   that lands on one rolls away from its anchor: earlier when it's before, later when it's after).
   Firm or Target: Firm is ALWAYS a flag, never a block. Done ticks by hand, or by itself when the linked tool says so.
   A date moved by hand stays where it was put and shows its default beside it. Moving the first shoot day moves
   everything counted from it.
   Dates that live in other tools show read-only and open their tool (shoot days, Settings' key dates, the Schedule
   Calendar's events and deadlines, Casting, the program calendar). Later tools add theirs with GroveTL.provide(fn).
   ONLY OWNERS (of the production or of this tool) add, change or move milestones; Edit can tick Done.
   Pencilled dates from the Production Slate (a cadence) are accepted one by one.
   Records:  tl (area tl)  {ms:[milestone], prog:{school,name,win,hol,fixed}|null, cd:{role}}
     milestone {id,name,stage,rule:{k:'fix'|'from'|'win', date,date2, a:'T'|'L'|msId, off,off2}, nb,na ('YYYY-MM-DD' or
                'ms:<id>'), skipW,skipH, firm, imp 'shoot'|'full'|'meet'|'nice'|'desk', own:[role], done, auto, hand, note, cad}
   Owners also keep a copy of the computed dates in their own account (tls_<pid>) for the Production Slate.
   Hub 67 (fix-1 1.9, her Dec 15 answer): the lock dates (Script / Location / Schedule lock) live here as milestones with
   lk:'script'|'loc'|'sched'. Producer Hat's lock strip writes them (setLock). The Location lock ticks itself when every set
   is locked in Scouting (auto 'locs'), and Scouting's Lock puts the day it happened on it (hand date, sc:1; the planned
   date shows beside it); unlocking takes that back. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const p2=n=>String(n).padStart(2,'0');
  const D0=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const I=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
  const add=(s,n)=>{const d=D0(s);if(!d)return null;d.setDate(d.getDate()+n);return I(d)};
  const diff=(x,y)=>Math.round((D0(y)-D0(x))/864e5);
  const today=()=>I(new Date());
  const fmt=(s,o)=>{const d=D0(s);return d?d.toLocaleDateString('en-US',o||{weekday:'short',month:'short',day:'numeric'}):''};
  const sh=s=>fmt(s,{month:'short',day:'numeric'});
  const nid=()=>'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const IMP=[['shoot','Shoot','#bd5103'],['full','Full day','#111111'],['meet','Meeting','#1f3863'],['nice','Nice','#2e5d39'],['desk','Desk','#5b2a4f']];
  const impC=k=>(IMP.find(x=>x[0]===k)||IMP[4])[2],impN=k=>(IMP.find(x=>x[0]===k)||IMP[4])[1];
  const STG=[['dev','Development'],['pre','Pre-Production'],['phys','Physical Production'],['post','Post-Production'],['dist','Distribution']];
  const LK=[['script','Script lock'],['loc','Location lock'],['sched','Schedule lock']];
  const AUTO=[['','By hand'],['locs','Every set’s location locked in Scouting'],['master','Master call sheet sent (Day 1)'],['locrel','Every locked location’s release signed'],['boards','Boards approved (every boarded scene)'],['permits','Every permit approved'],['shots','Shot List done (every scene has a shot)'],['pb1','Production Info folder done in the Production Book']];
  // a milestone named for approved boards ticks itself from the Storyboard even before "Ticks itself when" is set
  // D4: the first Production Book review ticks itself when the Book's Folder 1 is done
  const autoOf=m=>m.auto||(m.id==='pbrev'?'pb1':/\b(story)?boards?\b.*\b(approved|locked|signed off)\b/i.test(m.name||'')?'boards':/\bpermits?\b.*\b(approved|in hand)\b/i.test(m.name||'')?'permits':/^shot ?lists?( is)? (done|finished|complete)$/i.test(String(m.name||'').trim())?'shots':'');
  const roles=()=>{const R=(window.GroveData&&GroveData.ROLES||[]).filter(r=>r!=='Other');return R};
  const tOff=n=>n===0?'T':n<0?`T–${-n}`:`T+${n}`;

  // ---------- reading the production (records only, so the Hub and stage pages can use it without opening the tool)
  // a note The Grove wrote before Dec 23 ended with words that are gone now
  const nTxt=n=>String(n||'').replace(' · yours to move or remove','');
  function rec(h){h=h||H();const r=h&&h.get('tl');return Object.assign({ms:[],prog:null,cd:{role:'Director'}},r&&r.d?clone(r.d):{})}
  
  function calOf(h){return GroveDates.calOf(h)}
  function shootDays(h){return GroveDates.shootDays(h).map(d=>({k:d.k,iso:d.iso}))}
  function ctxOf(h){const SD=shootDays(h);const isos=SD.map(d=>d.iso).filter(Boolean).sort();const st=h.doc.settings||{};
    let T=isos[0]||st.first||'';let last=isos.length?isos[isos.length-1]:(T&&st.days?add(T,(+st.days||1)-1):T);
    const R=rec(h);const c=calOf(h);const hol=new Set([...(c.holidays||[]),...((R.prog&&R.prog.hol)||[]).map(x=>x.iso)]);
    return {T,last,SD,shoot:isos,hol,R,cal:c,set:st}}
  const myRole=h=>{const m=h.member&&h.member();return (m&&m.r)||''};
  const canAdd=h=>{h=h||H();return !!h&&(h.isOwner()||h.level('tl')==='o')};
  const canTick=h=>{h=h||H();return !!h&&(canAdd(h)||h.level('tl')==='e')};

  // ---------- the date engine
  function compute(ms,ctx){const by={};ms.forEach(m=>by[m.id]=m);const memo={},busy={};
    const at=id=>{if(memo[id])return memo[id];if(busy[id]||!by[id])return null;busy[id]=1;const r=one(by[id]);memo[id]=r;busy[id]=0;return r};
    const base=x=>x==='L'?ctx.last:x==='T'||!x?ctx.T:((at(x)||{}).d||null);
    const ref=v=>!v?null:String(v).startsWith('ms:')?((at(String(v).slice(3))||{}).d||null):v;
    const bad=(s,m)=>{const d=D0(s);return (m.skipW&&(d.getDay()===0||d.getDay()===6))||(m.skipH&&ctx.hol.has(s))};
    const roll=(s,dir,m)=>{if(!s)return s;let g=0;while(g++<21&&bad(s,m))s=add(s,dir);return s};
    function one(m){const R=m.rule||{k:'from',a:'T',off:0};let d=null,d2=null;
      if(R.k==='fix'){d=R.date||null;d2=R.date2||null}
      else{const b=base(R.a);if(b){d=add(b,+R.off||0);if(R.k==='win')d2=add(b,+(R.off2!=null?R.off2:R.off)||0)}}
      const dir=R.k!=='fix'&&(+R.off||0)<0?-1:1;d=roll(d,dir,m);d2=roll(d2,dir,m);
      let gv=null;const nb=ref(m.nb),na=ref(m.na);if(d&&nb&&d<nb){d=nb;gv='nb'}if(d&&na&&d>na){d=na;gv='na'}if(d2&&d&&d2<d)d2=d;
      const def=d,def2=d2;if(m.hand&&D0(m.hand)){const span=d&&d2?diff(d,d2):0;d=m.hand;if(d2||span)d2=add(m.hand,span)}
      return {d,d2,def,def2,gv}}
    const out={};for(const m of ms)out[m.id]=at(m.id)||{d:null};return out}
  // done by itself: what the linked tool says
  function autoDone(h,k,ctx){try{if(k==='master'){const d1=(ctx.SD[0]||{}).k;if(d1==null)return false;const r=h.get('cs~'+d1);return !!(r&&r.d&&(r.d.hist||[]).some(x=>x.sheet==='Master'))}
      if(k==='boards')return !!(window.GroveSB&&GroveSB.approved(h));
      if(k==='locs')return GroveBoard.handle()===h&&!!window.GroveScout&&!!GroveScout.allLocked&&GroveScout.allLocked();
      if(k==='pb1')return GroveBoard.handle()===h&&h.canSee('clear')&&!!window.GrovePB&&!!(GrovePB.folders().find(F=>F.f==='F1')||{}).done;
      // HB33: every scene that isn't cut has at least one shot
      if(k==='shots'){const has=new Set(h.all('shot').map(r=>String((r.d||{}).sc)));const L=h.all('scene').map(r=>r.d).filter(d=>d&&d.s&&!d.s.cut);return L.length>0&&L.every(d=>has.has(String(d.k)))}
      if(k==='permits'){const P=h.all('clp').map(r=>r.d||{}).filter(p=>+p.st!==4);return P.length>0&&P.every(p=>+p.st===3)}
      if(k==='locrel'){const own=GroveBoard.handle()===h&&window.GroveClear&&GroveClear.locSt;const L=h.all('loc').filter(r=>((r.d&&r.d.s)||{}).stage==='Locked');return L.length>0&&L.every(r=>r.d.s.rel==='Signed'||!!own&&GroveClear.locSt(r.d.k)==='Signed')}}catch(x){}return false}
  const providers=[];
  // every dated thing: milestones, then read-only dates from other tools
  function items(h,opt){h=h||H();opt=opt||{};if(!h)return [];const ctx=opt.ctx||ctxOf(h);const R=ctx.R;const C=compute(R.ms,ctx);const me=myRole(h);const td=today();const out=[];
    for(const m of R.ms){const c=C[m.id]||{};const ak=autoOf(m);const auto=ak?autoDone(h,ak,ctx):false;const done=!!m.done||auto;
      const stage=m.stage||(!c.d||!ctx.T?'pre':c.d<ctx.T?'pre':ctx.last&&c.d<=ctx.last?'phys':'post');
      const moved=!!(m.hand&&c.def&&m.hand!==c.def);
      const late=!done&&c.d&&(c.d2||c.d)<td&&(m.own||[]).includes(me);
      const flag=m.firm&&((moved&&c.d>c.def)||(c.gv==='na')||(!done&&c.d&&(c.d2||c.d)<td))?'Firm':'';
      out.push({id:m.id,m,name:m.name||'Untitled',d:c.d,d2:c.d2,def:c.def,moved,stage,imp:m.imp||'desk',firm:!!m.firm,own:m.own||[],done,auto,late,flag,ro:false})}
    const ro=(o)=>out.push(Object.assign({ro:true,imp:'desk',own:[],done:false,firm:false},o));
    if(ctx.T)ro({id:'x:shoot',name:'Shoot',d:ctx.T,d2:ctx.last!==ctx.T?ctx.last:null,stage:'phys',imp:'shoot',src:'Schedule',go:"GroveShell.tool('sched','Schedule')"});
    const kd=(ctx.set.keyDates)||{};[['prep','Prep start','pre'],['lock','Picture lock','post'],['deliv','Delivery','dist']].forEach(([k,n,s])=>{if(k==='lock'&&window.GrovePost&&GrovePost.lockIso(h))return;if(kd[k])ro({id:'x:kd:'+k,name:n,d:kd[k],stage:s,src:'Settings',go:'GroveTeam.settings()'})});
    (ctx.cal.events||[]).forEach(v=>{if(v.iso)ro({id:'x:ev:'+(v.id||v.iso),name:v.type||'Event',d:v.iso,stage:'pre',imp:'meet',src:'Schedule Calendar',go:"GroveTL.goCal()"})});
    (ctx.cal.deadlines||[]).forEach((x,i)=>{if(!x.name)return;let d=x.fixed||null;if(!d){const s=ctx.SD.find(y=>String(y.k)===String(x.day));if(s&&s.iso&&x.days){d=s.iso;let n=+x.days;while(n>0){d=add(d,-1);if(!x.biz||D0(d).getDay()%6!==0)n--}}}if(d)ro({id:'x:dl:'+i,name:x.name,d,stage:'pre',src:'Schedule Calendar',go:"GroveTL.goCal()"})});
    if(GroveBoard.handle()===h&&window.GroveCast)try{const CC=GroveCast.calItems();CC.dl.forEach((x,i)=>ro({id:'x:cd:'+i,name:x.name,d:x.iso,stage:'pre',src:'Casting',go:"GroveCast.goDates()"}));CC.ses.forEach((x,i)=>ro({id:'x:cs:'+i,name:x.kind,d:x.iso,stage:'pre',imp:'meet',src:'Casting',go:"GroveCast.goSes('"+x.id+"')"}))}catch(x){}
    const P=R.prog;if(P){(P.win||[]).forEach((w,i)=>{if(w.from)ro({id:'x:pw:'+i,name:w.name||'Production window',d:w.from,d2:w.to||null,stage:'phys',src:'Program calendar',win:true})});
      (P.fixed||[]).forEach((f,i)=>{if(f.d)ro({id:'x:pf:'+i,name:f.name,d:f.d,stage:f.stage||'pre',imp:f.imp||'desk',firm:!!f.firm,src:'Program calendar'})})}
    // the tools read their own open production: on the Hub, and for the Slate, it's read out of sight, so the dates are the same everywhere
    const ask=()=>{for(const fn of providers)try{(fn(h,ctx)||[]).forEach(o=>ro(Object.assign({id:'x:'+(o.src||'p')+':'+(o.name||'')+(o.d||'')},o)))}catch(x){}};
    if(GroveBoard.peek)GroveBoard.peek(h,ask);else ask();
    return out.filter(x=>x.d||!x.ro)}
  const pencils=new Map();

  // ---------- writing
  function put(o){const h=H();if(!h)return false;return h.put('tl',{t:'tl',ar:'tl',w:['tl'],d:o})}
  function mut(fn,tick){const h=H();if(!(tick?canTick(h):canAdd(h))){toast(tick?'You can view the timeline, not change it':'Only owners change milestones');return}const o=rec(h);if(fn(o)===false)return;put(o);render()}
  function mutM(id,fn,tick){mut(o=>{const m=o.ms.find(x=>x.id===id);if(!m)return false;return fn(m,o)},tick)}

  // ---------- page state
  const ss=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(x){return null}};
  let zoom=ss('g.tlZoom')==='w'?'w':'m',sel=null,dSel=null,mBack=0,mFwd=0,prSel=null,prRole=null,pz=0.6;
  const PX=()=>zoom==='w'?22:6;

  // ---------- layout helpers: lane rows for a list of items on a day axis
  function stack(list,x0,px){const rows=[];for(const it of list){const x=diff(x0,it.d)*px;const xe=it.d2?diff(x0,it.d2)*px+px:x+px;const lw=Math.max(xe-x,0)+String(it.name).length*7.2+78+(it.ro?String(it.src||'').length*6+24:0)+(it.moved||it.flag?90:0);
      let r=rows.findIndex(end=>end<x-6);if(r<0){rows.push(0);r=rows.length-1}rows[r]=x+lw;it._x=x;it._w=xe-x;it._r=r}return rows.length||1}
  function range(L,ctx){const ds=L.flatMap(x=>[x.d,x.d2]).filter(Boolean).concat(ctx.T?[ctx.T]:[],today()).sort();if(!ds.length)return null;
    let s=add(ds[0],-10),t=add(ds[ds.length-1],24);const d=D0(s);d.setDate(1);s=I(d);return {s,t,n:diff(s,t)+1}}
  function axis(rg,px,ctx,print){let h='';const d=D0(rg.s);const end=D0(rg.t);
    while(d<=end){const s=I(d);const x=diff(rg.s,s)*px;const n=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();h+=`<div class="tl-mo" style="left:${x}px;width:${n*px}px">${e(d.toLocaleDateString('en-US',{month:print||zoom==='w'?'long':'short',year:'numeric'}))}</div>`;d.setMonth(d.getMonth()+1);d.setDate(1)}
    if(px>=14){let w=D0(rg.s);while(w.getDay()!==1)w.setDate(w.getDate()+1);while(w<=end){const s=I(w);h+=`<div class="tl-wk" style="left:${diff(rg.s,s)*px}px">${w.getDate()}${ctx.T?`<i>${tOff(diff(ctx.T,s))}</i>`:''}</div>`;w.setDate(w.getDate()+7)}}
    return h}
  function marks(rg,px,ctx,top,hgt){let h='';const td=today();if(td>=rg.s&&td<=rg.t)h+=`<div class="tl-today" style="left:${diff(rg.s,td)*px+px/2}px;top:${top}px;height:${hgt}px"><b>TODAY</b></div>`;
    if(ctx.T&&ctx.T>=rg.s&&ctx.T<=rg.t)h+=`<div class="tl-t" style="left:${diff(rg.s,ctx.T)*px}px;top:${top}px;height:${hgt}px"><b>T · DAY 1</b></div>`;return h}
  function chip(it,px,ed,print){const c=impC(it.imp);const cls=['tl-it',it.ro?'ro':'',it.done?'done':'',it.late?'late':'',sel===it.id&&!print?'on':'',it.d2?'win':'pt'].join(' ');
    const mk=it.d2?`<span class="bar" style="width:${Math.max(it._w,px)}px;background:${it.ro?'transparent':c};border-color:${c}"></span>`:it.firm?`<svg class="fl" viewBox="0 0 12 14" aria-hidden="true"><path d="M1.5 0v14" stroke="${c}" stroke-width="1.8"/><path d="M2.4 1h9l-2.6 3.4 2.6 3.4h-9z" fill="${it.ro?'#fff':c}" stroke="${c}" stroke-width="1.2"/></svg>`:`<i class="dm" style="background:${it.ro?'#fff':c};border-color:${c}"></i>`;
    const lbl=`<span class="lb">${it.done?'<b class="ck">✓</b>':''}${it.d2&&it.firm?'<b class="fx">⚑</b>':''}${e(it.name)} <small>${sh(it.d)}${it.d2?' – '+sh(it.d2):''}</small>${it.flag?`<em>${it.moved?'Firm · was '+e(sh(it.def)):'Firm'}</em>`:it.moved&&!print?`<small class="mv">default ${e(sh(it.def))}</small>`:''}${it.ro&&!print?`<u>${e(it.src)}</u>`:''}</span>`;
    return `<div class="${cls}" ${print?'':`data-id="${e(it.id)}" ${ed&&!it.ro?'data-drag="1"':''} tabindex="0"`} style="${print&&it._fl?`right:${Math.max(0,it._fl)}px;flex-direction:row-reverse`:`left:${it._x}px`};top:${it._r*26+4}px">${mk}${lbl}</div>`}
  function roadmap(L,ctx,o){o=o||{};const px=o.px||PX();const rg=o.rg||range(L,ctx);if(!rg)return '';const W=rg.n*px;const ed=!o.print&&canAdd();
    const lanes=o.lanes||STG.map(([k,n])=>{const li=L.filter(x=>x.stage===k&&x.d&&(x.d2||x.d)>=rg.s&&x.d<=rg.t).sort((p,q)=>p.d<q.d?-1:p.d>q.d?1:(q.d2?1:0)-(p.d2?1:0));const nr=stack(li,rg.s,px);return {k,n,li,hh:nr*26+10}});
    const H0=o.print?30:44;let y=H0;const tot=lanes.reduce((s,l)=>s+l.hh,0);
    let body='';for(const l of lanes){body+=`<div class="tl-lane" style="top:${y}px;height:${l.hh}px"></div><div class="tl-ln" style="top:${y}px;height:${l.hh}px">${l.li.map(it=>chip(it,px,ed,o.print)).join('')}</div>`;l.y=y;y+=l.hh}
    const names=lanes.map(l=>`<div class="tl-lname" style="top:${l.y}px;height:${l.hh}px"><b>${e(l.n)}</b></div>`).join('');
    return `<div class="tl-rm ${o.print?'pr':''}"><div class="tl-names" style="height:${y}px">${names}</div><div class="tl-sc" ${o.print?'':'id="tlSc"'}><div class="tl-cv" style="width:${W}px;height:${y}px" data-s="${rg.s}" data-px="${px}">${axis(rg,px,ctx,o.print)}${marks(rg,px,ctx,H0-8,tot+8)}${body}</div></div></div>`}

  // printed: a chart taller than the page carries its stages onto the next one (it printed blank), and the days fit the page's width
  const PW=846,PH=575;
  function roadPages(L,ctx,rg,px){const rows=h=>Math.round((h-10)/26);// a name that would run off the page's right edge is written to the left of its mark, on a row of its own
    const mk=(k,n,li)=>{if(li.length)stack(li,rg.s,px);const fl=li.filter(x=>{x._fl=0;return (x.d2||x.d)<=rg.t&&x._x+x._w+String(x.name).length*5.6+(x.d2?110:62)>rg.n*px});const re=li.filter(x=>!fl.includes(x));let nr=re.length?stack(re,rg.s,px):fl.length?0:1;for(const x of fl){x._fl=rg.n*px-x._x-x._w;x._r=nr++}return {k,n,li,hh:nr*26+10}};const max=Math.floor((PH-30-10)/26);const parts=[];
    for(const [k,n] of STG){const li=L.filter(x=>x.stage===k&&x.d&&(x.d2||x.d)>=rg.s&&x.d<=rg.t).sort((p,q)=>p.d<q.d?-1:p.d>q.d?1:(q.d2?1:0)-(p.d2?1:0));let l=mk(k,n,li);if(rows(l.hh)<=max){parts.push(()=>mk(k,n,li));parts.at(-1).hh=l.hh;continue}
      let cur=[],i=0;for(const x of li){if(rows(mk(k,n,cur.concat(x)).hh)>max){const c=cur,j=i++;parts.push(()=>mk(k,n+(j?' · Continued':''),c));parts.at(-1).hh=mk(k,n,c).hh;cur=[]}cur.push(x)}
      if(cur.length){const c=cur;parts.push(()=>mk(k,n+' · Continued',c));parts.at(-1).hh=mk(k,n,c).hh}}
    // more than one page: a stage with nothing in these dates isn't carried
    let use=parts;if(parts.reduce((n,p)=>n+p.hh,30)>PH){const f=parts.filter(p=>p().li.length);if(f.length)use=f}
    const pages=[];let g=[],h=30;for(const p of use){if(g.length&&h+p.hh>PH){pages.push(g);g=[];h=30}g.push(p);h+=p.hh}pages.push(g);
    return pages.map(g=>roadmap(L,ctx,{print:true,px,rg,lanes:g.map(f=>f())}))}

  // ---------- pencilled dates from the Production Slate (owners only; read from their own account)
  let pen=null,penAt=0,penBusy=false;
  function loadPen(force){const h=H();if(!h||!h.isOwner()||!window.GroveSlate||penBusy)return;const v=GroveSlate.ver();if(!force&&pen&&pen.pid===h.id&&pen.ver===v)return;penBusy=true;
    GroveSlate.forProd(h.id).then(x=>{pen=Object.assign({pid:h.id,ver:v},x||{});penAt=Date.now();penBusy=false;syncProg(h);render()}).catch(()=>{penBusy=false})}
  function penRows(L,ctx){if(!pen||!pen.plan||pen.pid!==(H()||{}).id)return [];const P=pen.plan,cad=pen.cad;if(!cad)return [];const acc=P.acc||{};const have=new Set(rec().ms.map(m=>m.cad).filter(Boolean));
    return (cad.ev||[]).filter(v=>v.imp!=='shoot'&&!acc[v.id]&&!have.has(cad.id+':'+v.id)).map(v=>{const d=ctx.T?add(ctx.T,+v.s||0):null;const d2=ctx.T&&v.e!=null&&+v.e!==+v.s?add(ctx.T,+v.e):null;return {v,d,d2}})}
  // the program calendar (her account) is copied into the production so everyone on it reads the same holidays and dates
  function syncProg(h){if(!h||!h.isOwner()||!pen)return;const st=h.doc.settings||{};const P=pen.prog;const R=rec(h);
    // HB30 (hers, Dec 27): the creator's Slate is the one that counts (the first owner's, once the creator has left), and an empty one wipes nothing
    const uid=(CFAccount.user()||{}).uid,ow=h.doc.owners||[];if((ow.includes(h.doc.creator)?h.doc.creator:ow[0])!==uid)return;
    if(!(P&&(P.win||[]).length+(P.hol||[]).length+(P.fixed||[]).length)&&R.prog&&st.school&&(!R.prog.school||R.prog.school===st.school))return;
    const want=P&&(P.win||[]).length+(P.hol||[]).length+(P.fixed||[]).length&&st.school&&(!P.school||P.school===st.school)?{school:P.school||'',name:P.name||'',win:P.win||[],hol:P.hol||[],fixed:P.fixed||[]}:null;
    if(JSON.stringify(want)!==JSON.stringify(R.prog||null)){R.prog=want;put(R)}}
  function accept(evId){const h=H();if(!canAdd(h)||!pen||!pen.plan||!pen.cad)return;const v=(pen.cad.ev||[]).find(x=>x.id===evId);if(!v)return;
    const o=rec(h);const win=v.e!=null&&+v.e!==+v.s;o.ms.push({id:nid(),name:v.name,stage:v.stage||'',rule:win?{k:'win',a:'T',off:+v.s,off2:+v.e}:{k:'from',a:'T',off:+v.s},skipW:!!v.biz,skipH:!!v.biz,firm:!!v.firm,imp:v.imp||'desk',own:(v.own||[]).slice(),cad:pen.cad.id+':'+v.id});
    put(o);GroveSlate.mark(pen.plan.id,evId,'a');pen.plan.acc=Object.assign({},pen.plan.acc||{},{[evId]:'a'});render()}
  function skip(evId){if(!canAdd()||!pen||!pen.plan)return;GroveSlate.mark(pen.plan.id,evId,'s');pen.plan.acc=Object.assign({},pen.plan.acc||{},{[evId]:'s'});render()}

  // ---------- a copy of the dates in each person's own account, for their Production Slate (HB29: everyone who sees the timeline, not owners only)
  const snapLast={};
  function snap(h){try{h=h||H();if(!h||!h.canSee('tl')||!window.CFAccount)return;const c=CFAccount.collection('grove');if(!c)return;const ctx=ctxOf(h);
      const L=items(h,{ctx}).filter(x=>x.d&&!/^x:(shoot|nd:)/.test(x.id)&&!(x.ro&&x.src==='Program calendar')).map(x=>({n:x.name,d:x.d,d2:x.d2||null,imp:x.imp,own:x.own||[],firm:!!x.firm}));
      const o={kind:'tls',pid:h.id,title:h.doc.title||'',T:ctx.T||'',last:ctx.last||'',days:ctx.shoot.length||(+(h.doc.settings||{}).days||0),items:L};const j=JSON.stringify(o);if(snapLast[h.id]===j)return o;snapLast[h.id]=j;
      c.doc('tls_'+h.id).set(Object.assign({at:Date.now()},o)).catch(()=>{});return o}catch(x){}}

  // ---------- pages
  function topBar(t){const ed=canAdd();return `<nav class="tl-ptabs">${['Roadmap','Month','Plan','Print'].map(p=>`<button class="${p===t?'on':''}" onclick="go('${p}')">${p}</button>`).join('')}</nav><div class="tl-top"><h1>${t}</h1>${t==='Roadmap'?`<div class="seg"><button class="${zoom==='m'?'on':''}" onclick="GroveTL.zoom('m')">Months</button><button class="${zoom==='w'?'on':''}" onclick="GroveTL.zoom('w')">Weeks</button></div>`:''}
    <span class="tl-r">${ed?`<button class="btn or" onclick="GroveTL.addM()">+ Milestone</button>`:''}${ed&&window.GroveSlate?`<button class="btn" onclick="GroveTL.cadPick()">Pencil in a cadence</button>`:''}<button class="btn" onclick="GroveTL.ics()">Calendar file (.ics)</button></span></div>`}
  function penHTML(L,ctx){const P=penRows(L,ctx);if(!P.length)return '';const ed=canAdd();
    return `<div class="tl-pen"><h3>Pencilled from your Production Slate <i>${P.length}</i>${pen.cad?` <span>${e(pen.cad.name)}</span>`:''}</h3>${!ctx.T?'<div class="tl-pn">Set the first shoot day and these get their dates.</div>':''}<div class="tl-pl">${P.map(x=>`<div class="tl-pr"><b>${e(x.v.name)}</b><span>${x.d?e(fmt(x.d))+(x.d2?' – '+e(fmt(x.d2)):''):''} · ${e(tOff(+x.v.s))}${x.d2?' to '+e(tOff(+x.v.e)):''}</span><span class="tl-tag" style="border-color:${impC(x.v.imp)};color:${impC(x.v.imp)}">${e(impN(x.v.imp))}</span>${x.v.firm?'<span class="tl-tag">Firm</span>':''}${ed?`<button class="btn or" onclick="GroveTL.accept(${a(x.v.id)})">Accept</button><button class="btn" onclick="GroveTL.skip(${a(x.v.id)})">Skip</button>`:''}</div>`).join('')}</div></div>`}
  function legend(){return `<div class="tl-lg">${IMP.map(([k,n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join('')}<span><svg class="fl" viewBox="0 0 12 14"><path d="M1.5 0v14" stroke="#111" stroke-width="1.8"/><path d="M2.4 1h9l-2.6 3.4 2.6 3.4h-9z" fill="#111"/></svg>Firm</span><span><i class="ro"></i>From another tool</span></div>`}
  function roadmapHTML(){const h=H();const ctx=ctxOf(h);const L=items(h,{ctx});const s=L.find(x=>x.id===sel);if(sel&&!s)sel=null;
    const body=L.length?roadmap(L,ctx):`<div class="hempty">No milestones yet.</div>`;
    return `<div class="tl ${sel?'tl-wed':''}">${topBar('Roadmap')}${penHTML(L,ctx)}${!ctx.T?`<div class="tl-note">No first shoot day yet. Set it <a onclick="GroveTL.goCal()">in the Schedule’s Calendar</a>.</div>`:''}
      <div class="tl-main"><div class="tl-left">${body}${L.length?legend():''}</div>${sel?`<aside class="tl-ed">${editor(s,L,ctx)}</aside>`:''}</div></div>`}

  // ---------- the milestone panel
  function editor(it,L,ctx){if(!it)return '';const x=`<button class="tl-x" onclick="GroveTL.close()" aria-label="Close">✕</button>`;
    if(it.ro)return `${x}<h2>${e(it.name)}</h2><div class="tl-when">${e(fmt(it.d))}${it.d2?' – '+e(fmt(it.d2)):''}</div><div class="tl-src">From ${e(it.src)}</div>${it.go?`<button class="btn or" onclick="${e(it.go)}">Open ${e(it.src.replace(' Calendar',''))}</button>`:''}`;
    const m=it.m,R=m.rule||{k:'from',a:'T',off:0},ed=canAdd(),dis=ed?'':'disabled',tk=canTick()?'':'disabled';const ID=a(m.id);
    const others=rec().ms.filter(y=>y.id!==m.id);
    const anc=`<select ${dis} onchange="GroveTL.rule(${ID},'a',this.value)">${[['T','first shoot day'],['L','last shoot day']].concat(others.map(y=>[y.id,y.name||'Untitled'])).map(([v,n])=>`<option value="${e(v)}" ${(R.a||'T')===v?'selected':''}>${e(n)}</option>`).join('')}</select>`;
    const ba=(k,v)=>`<select ${dis} aria-label="Before or after" onchange="GroveTL.rule(${ID},'${k}',(+this.previousElementSibling.value||0)*(+this.value))"><option value="-1" ${v<0?'selected':''}>before</option><option value="1" ${v>=0?'selected':''}>after</option></select>`;
    const num=(k,v)=>`<input type="number" min="0" ${dis} value="${Math.abs(+v||0)}" style="width:62px" aria-label="Days" onchange="GroveTL.rule(${ID},'${k}',(+this.value||0)*(+this.nextElementSibling.value))">`;
    let rule='';if(R.k==='fix')rule=`<div class="tl-f"><label>Date</label><input type="date" ${dis} value="${e(R.date||'')}" onchange="GroveTL.rule(${ID},'date',this.value)"></div><div class="tl-f"><label>Ends (optional)</label><input type="date" ${dis} value="${e(R.date2||'')}" onchange="GroveTL.rule(${ID},'date2',this.value)"></div>`;
    else if(R.k==='win')rule=`<div class="tl-f"><label>From · days</label><span class="tl-i">${num('off',R.off)}${ba('off',+R.off)}</span></div><div class="tl-f"><label>To · days</label><span class="tl-i">${num('off2',R.off2)}${ba('off2',+R.off2)}</span></div><div class="tl-f"><label>Counted from</label>${anc}</div>`;
    else rule=`<div class="tl-f"><label>Counted · days</label><span class="tl-i">${num('off',R.off)}${ba('off',+R.off)} ${anc}</span></div>`;
    const gsel=(k)=>{const v=m[k]||'';const isMs=String(v).startsWith('ms:');return `<span class="tl-i"><select ${dis} onchange="GroveTL.guard(${ID},'${k}',this.value)"><option value="" ${!v?'selected':''}>None</option><option value="date" ${v&&!isMs?'selected':''}>A date</option>${others.map(y=>`<option value="ms:${e(y.id)}" ${v==='ms:'+y.id?'selected':''}>${e(y.name||'Untitled')}</option>`).join('')}</select>${v&&!isMs?`<input type="date" ${dis} value="${e(v)}" onchange="GroveTL.guard(${ID},'${k}',this.value)">`:''}</span>`};
    return `${x}<input class="tl-nm" ${dis} value="${e(m.name||'')}" aria-label="Name" onchange="GroveTL.set(${ID},'name',this.value)">
     <div class="tl-when ${it.late?'late':''}">${it.d?e(fmt(it.d,{weekday:'long',month:'long',day:'numeric',year:'numeric'}))+(it.d2?' – '+e(fmt(it.d2,{weekday:'short',month:'short',day:'numeric'})):''):'Needs the first shoot day'}${ctx.T&&it.d?` <small>${e(tOff(diff(ctx.T,it.d)))}</small>`:''}</div>
     ${it.moved?`<div class="tl-mvd">Moved by hand · default ${e(fmt(it.def))} ${ed?`<button class="lnk" onclick="GroveTL.unhand(${ID})">Put back</button>`:''}</div>`:''}${it.flag?`<div class="tl-flag">⚑ Firm date ${it.moved?'moved later':'is past and not done'}</div>`:''}
     <div class="tl-f"><label>Move to</label><input type="date" ${dis} value="${e(m.hand||'')}" onchange="GroveTL.hand(${ID},this.value)"></div>
     <h3>Rule</h3><div class="seg tl-seg">${[['fix','Fixed date'],['from','Counted'],['win','Window']].map(([k,n])=>`<button ${dis} class="${(R.k||'from')===k?'on':''}" onclick="GroveTL.rule(${ID},'k','${k}')">${n}</button>`).join('')}</div>${rule}
     <h3>Guardrails</h3><div class="tl-f"><label>Not before</label>${gsel('nb')}</div><div class="tl-f"><label>Not after</label>${gsel('na')}</div>
     <label class="chk"><input type="checkbox" ${dis} ${m.skipW?'checked':''} onchange="GroveTL.set(${ID},'skipW',this.checked)"> Skip weekends</label><label class="chk"><input type="checkbox" ${dis} ${m.skipH?'checked':''} onchange="GroveTL.set(${ID},'skipH',this.checked)"> Skip holidays</label>
     <h3>Firm Or Target</h3><div class="seg tl-seg"><button ${dis} class="${m.firm?'on':''}" onclick="GroveTL.set(${ID},'firm',true)">Firm</button><button ${dis} class="${!m.firm?'on':''}" onclick="GroveTL.set(${ID},'firm',false)">Target</button></div>
     <h3>Importance</h3><div class="seg tl-seg tl-imp">${IMP.map(([k,n,c])=>`<button ${dis} class="${(m.imp||'desk')===k?'on':''}" style="${(m.imp||'desk')===k?`background:${c};border-color:${c}`:''}" onclick="GroveTL.set(${ID},'imp','${k}')">${n}</button>`).join('')}</div>
     <h3>Lane</h3><select ${dis} onchange="GroveTL.set(${ID},'stage',this.value)"><option value="" ${!m.stage?'selected':''}>By its date</option>${STG.map(([k,n])=>`<option value="${k}" ${m.stage===k?'selected':''}>${n}</option>`).join('')}</select>
     <h3>Owners</h3><div class="tl-own">${roles().map(r=>`<button ${dis} class="${(m.own||[]).includes(r)?'on':''}" onclick="GroveTL.own(${ID},${a(r)})">${e(r)}</button>`).join('')}</div>
     <h3>Done</h3><label class="chk"><input type="checkbox" ${tk} ${it.done?'checked':''} ${it.auto&&!m.done?'disabled':''} onchange="GroveTL.done(${ID},this.checked)"> Done${it.auto?' · ticked by '+e((AUTO.find(z=>z[0]===autoOf(m))||['',''])[1].replace(/ \(Day 1\)/,'')):''}</label>
     <div class="tl-f"><label>Ticks itself when</label><select ${dis} onchange="GroveTL.set(${ID},'auto',this.value)">${AUTO.map(([k,n])=>`<option value="${k}" ${(m.auto||'')===k?'selected':''}>${e(n)}</option>`).join('')}</select></div>
     <h3>Note</h3><textarea ${dis} rows="3" onchange="GroveTL.set(${ID},'note',this.value)">${e(nTxt(m.note))}</textarea>
     ${ed?`<div class="tl-del"><button class="btn danger" onclick="GroveTL.del(${ID})">Delete milestone</button></div>`:''}`}

  // ---------- Month
  function monthHTML(){const h=H();const ctx=ctxOf(h);const L=items(h,{ctx});const c=ctx.cal;const td=today();
    const ds=L.flatMap(x=>[x.d,x.d2]).filter(Boolean).concat(ctx.T?[ctx.T]:[td]).sort();const m0=D0(ds[0]),m1=D0(ds[ds.length-1]);m0.setDate(1);m1.setDate(1);m0.setMonth(m0.getMonth()-mBack);m1.setMonth(m1.getMonth()+mFwd);
    const on=s=>L.filter(x=>x.d&&(x.d===s||(x.d2&&x.d<=s&&x.d2>=s)));const sd={};ctx.SD.forEach(x=>{if(x.iso)sd[x.iso]=x.k});
    const mn=n=>{const d=new Date(m0.getFullYear(),m0.getMonth()+n,1);return d.toLocaleDateString('en-US',{month:'long',year:'numeric'})};
    let out=`<div class="tl tl-mon ${dSel?'tl-wed':''}">${topBar('Month')}<div class="tl-main"><div class="tl-left"><button class="btn sm" onclick="GroveTL.more(-1)">‹ ${mn(-1)}</button>`;let k=0;const W=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    for(const d=new Date(m0);d<=m1;d.setMonth(d.getMonth()+1),k++){const y=d.getFullYear(),mo=d.getMonth();const n=new Date(y,mo+1,0).getDate();const f=new Date(y,mo,1).getDay();
      out+=`<div class="tl-cal"><h3>${e(new Date(y,mo,1).toLocaleDateString('en-US',{month:'long',year:'numeric'}))}</h3><div class="tl-g">${W.map(w=>`<div class="w">${w}</div>`).join('')}${'<div class="c x"></div>'.repeat(f)}`;
      for(let i=1;i<=n;i++){const s=I(new Date(y,mo,i));const it=on(s).filter(x=>x.id!=='x:shoot');const hol=(c.holidays||[]).includes(s)||((ctx.R.prog&&ctx.R.prog.hol)||[]).some(z=>z.iso===s);const off=(c.off||[]).includes(s);
        out+=`<button class="c ${sd[s]?'sd':''} ${hol||off?'blk':''} ${s===td?'td':''} ${dSel===s?'on':''}" onclick="GroveTL.day('${s}')"><span class="dn">${i}</span>${sd[s]?`<span class="sdl">Day ${e(sd[s])}</span>`:''}${hol?'<span class="tg">Holiday</span>':off?'<span class="tg">Off day</span>':''}${it.slice(0,4).map(x=>`<span class="ci ${x.ro?'ro':''} ${x.done?'done':''} ${x.late?'late':''}" style="border-left-color:${impC(x.imp)}">${x.firm?'⚑ ':''}${e(x.name)}</span>`).join('')}${it.length>4?`<span class="more">+${it.length-4} more</span>`:''}</button>`}
      out+='</div></div>'}
    out+=`<button class="btn sm" onclick="GroveTL.more(1)">${mn(k)} ›</button></div>${dSel?`<aside class="tl-ed">${dayPanel(dSel,L,ctx)}</aside>`:''}</div></div>`;return out}
  function dayPanel(s,L,ctx){const c=ctx.cal;const sd=ctx.SD.find(x=>x.iso===s);const h=H();
    const it=L.filter(x=>x.d&&(x.d===s||(x.d2&&x.d<=s&&x.d2>=s)));const ID=a(s);
    return `<button class="tl-x" onclick="GroveTL.day(null)" aria-label="Close">✕</button><h2>${e(fmt(s,{weekday:'long',month:'long',day:'numeric'}))}</h2><div class="tl-when">${sd?`<b>Shoot Day ${e(sd.k)}</b>`:'No shooting'}${ctx.T?` · ${e(tOff(diff(ctx.T,s)))}`:''}</div>
     <div class="tl-when">${window.GroveGo?GroveGo.fact(e({h:'Holiday',o:'Off day',t:'Company travel',w:'Working day',n:'Not in the working week'}[GroveDates.status(s,h)]),GroveDates.cal(s)):''}</div>
     <div class="tl-dl">${it.length?it.map(x=>`<button class="tl-di" onclick="GroveTL.open(${a(x.id)})"><i style="background:${impC(x.imp)}"></i><span><b>${x.done?'✓ ':''}${x.firm?'⚑ ':''}${e(x.name)}</b><small>${x.ro?'From '+e(x.src):e(impN(x.imp))+(x.own.length?' · '+e(x.own.join(', ')):'')}</small></span></button>`).join(''):'<div class="tl-pn">Nothing on this day.</div>'}</div>
     ${canAdd()?`<button class="btn or" onclick="GroveTL.addM(${ID})">+ Milestone on this day</button>`:''}`}

  // ---------- Plan (her Week-by-Week)
  function planModel(L,ctx){if(!ctx.T)return null;const T=ctx.T;const M=L.filter(x=>x.d&&x.id!=='x:shoot'&&!x.win);
    const own=[];const pushO=r=>{if(!own.includes(r))own.push(r)};['Director','Producer'].forEach(r=>{if(M.some(x=>x.own.includes(r)))pushO(r)});M.forEach(x=>x.own.forEach(pushO));const none=M.some(x=>!x.own.length);
    const rows=[];const sec=t=>rows.push({sec:t});
    const pre=M.filter(x=>x.d<add(T,-35)).sort((p,q)=>p.d<q.d?-1:1);const by={};pre.forEach(x=>{const k=x.d.slice(0,7);(by[k]=by[k]||[]).push(x)});
    if(pre.length){sec('Windows · loose on purpose');Object.keys(by).sort().forEach(k=>{const L2=by[k];const d=D0(k+'-01');const last=L2.map(x=>x.d).sort().pop();rows.push({n:d.toLocaleDateString('en-US',{month:'long',year:'numeric'}),dt:`${sh(L2[0].d)} – ${sh(last)}`,L:L2})})}
    const wk=[];for(let w=5;w>=2;w--){const s=add(T,-7*w),t=w===2?add(T,-11):add(T,-7*w+6);const L2=M.filter(x=>x.d>=s&&x.d<=t);wk.push({n:`Week T–${w}`,dt:`${sh(s)} – ${sh(t)}`,L:L2})}
    sec('Week by week');wk.forEach(r=>rows.push(r));
    sec('Day by day · the final stretch');for(let n=10;n>=1;n--){const s=add(T,-n);const L2=M.filter(x=>x.d===s);if(L2.length)rows.push({n:tOff(-n),dt:fmt(s),L:L2})}
    rows.push({n:'SHOOT',dt:`${sh(T)}${ctx.last&&ctx.last!==T?' – '+sh(ctx.last):''}`,L:M.filter(x=>x.d>=T&&x.d<=(ctx.last||T)),shoot:true});
    const post=M.filter(x=>x.d>(ctx.last||T));if(post.length){sec('After the shoot');const bp={};post.forEach(x=>{const k=x.d.slice(0,7);(bp[k]=bp[k]||[]).push(x)});Object.keys(bp).sort().forEach(k=>rows.push({n:D0(k+'-01').toLocaleDateString('en-US',{month:'long',year:'numeric'}),dt:'',L:bp[k]}))}
    return {own:own.concat(none?['—']:[]),rows}}
  function planTable(Mo,print){const cell=(L,r)=>L.filter(x=>r==='—'?!x.own.length:x.own.includes(r)).map(x=>`<div class="pi ${x.done?'done':''} ${x.late&&!print?'late':''}">${x.done?'✓ ':''}${x.firm?'⚑ ':''}${e(x.name)}${x.d2?` <small>to ${e(sh(x.d2))}</small>`:''}${x.ro?` <small>· ${e(x.src)}</small>`:''}</div>`).join('');
    return `<table class="tl-pt ${print?'pr':''}"><thead><tr><th>Stage</th><th>Dates</th>${Mo.own.map(r=>`<th>${r==='—'?'No owner':e(r)}</th>`).join('')}<th>Firm This Stage</th></tr></thead><tbody>${Mo.rows.map(r=>r.sec?`<tr class="sec"><td colspan="${Mo.own.length+3}">${e(r.sec)}</td></tr>`:`<tr class="${r.shoot?'shoot':''}"><td><b>${e(r.n)}</b></td><td>${e(r.dt)}</td>${Mo.own.map(o=>`<td>${cell(r.L,o)}</td>`).join('')}<td>${r.L.filter(x=>x.firm).map(x=>e(x.name)).join('; ')}</td></tr>`).join('')}</tbody></table>`}
  function planHTML(){const h=H();const ctx=ctxOf(h);const L=items(h,{ctx});const Mo=planModel(L,ctx);
    return `<div class="tl">${topBar('Plan')}${!Mo?`<div class="hempty">No first shoot day yet. Set it <a onclick="GroveTL.goCal()">in the Schedule’s Calendar</a>.</div>`:`<div class="tl-ph"><b>T = first shoot day · ${e(fmt(ctx.T,{weekday:'long',month:'long',day:'numeric',year:'numeric'}))}</b></div><div class="tl-pw">${planTable(Mo)}</div>`}</div>`}

  // ---------- printing: landscape roadmap, the countdown for one role, the Week-by-Week plan
  const REP=[['rm','Roadmap','landscape'],['cd','Countdown','portrait'],['wk','Week-by-Week plan','landscape']];
  const title=()=>{const h=H();return (h&&h.doc&&h.doc.title)||(typeof PROD!=='undefined'&&PROD&&PROD.title)||''};
  const phd=(t,sub)=>`<div class="prhd tl-prh"><h1>${e(title())}</h1><b>${e(t)}</b>${sub?`<span>${e(sub)}</span>`:''}</div>`;
  function prSrc(){const h=H();const ctx=ctxOf(h);const L=items(h,{ctx});const R=rec(h);const S=prSel||['rm'];const role=prRole||R.cd.role||'Director';let out='';
    if(S.includes('rm')&&L.length){const all=range(L,ctx);const px=Math.max(10,Math.floor(PW/all.n));const per=Math.floor(PW/px);let s=all.s;let n=0;
      while(s<=all.t&&n<12){const t=add(s,per-1)<all.t?add(s,per-1):all.t;const rg={s,t,n:diff(s,t)+1};for(const R1 of roadPages(L,ctx,rg,px))out+=`<section class="prpage landscape" data-foot="">${phd('Production Timeline',`${fmt(s,{month:'short',day:'numeric',year:'numeric'})} – ${fmt(t,{month:'short',day:'numeric',year:'numeric'})}`)}${R1}</section>`;s=add(t,1);n++}}
    if(S.includes('cd')){const M=L.filter(x=>x.d&&(x.own.includes(role)||x.id==='x:shoot')).sort((p,q)=>p.d<q.d?-1:1);
      out+=`<section class="prpage portrait">${phd('Countdown · '+role,ctx.T?'T = first shoot day · '+fmt(ctx.T,{weekday:'long',month:'long',day:'numeric'}):'')}<table class="tl-cdt"><thead><tr><th>T</th><th>Date</th><th>What</th><th>Firm</th><th>Done</th></tr></thead><tbody>${M.map(x=>`<tr class="${x.id==='x:shoot'?'shoot':''}"><td><b>${ctx.T?e(tOff(diff(ctx.T,x.d))):''}</b></td><td>${e(fmt(x.d))}${x.d2?' – '+e(sh(x.d2)):''}</td><td><b>${e(x.name)}</b>${x.m&&x.m.note?`<div>${e(nTxt(x.m.note))}</div>`:''}</td><td>${x.firm?'Firm':''}</td><td>${x.done?'✓':'<span class="bx"></span>'}</td></tr>`).join('')||'<tr><td colspan="5">Nothing owned by '+e(role)+' yet.</td></tr>'}</tbody></table></section>`}
    if(S.includes('wk')){const Mo=planModel(L,ctx);if(Mo)out+=`<section class="prpage landscape">${phd('Week-by-Week plan','T = first shoot day · '+fmt(ctx.T,{weekday:'long',month:'long',day:'numeric'}))}${planTable(Mo,true)}</section>`}
    const sel=REP.filter(r=>S.includes(r[0])).map(r=>[r[0],r[1]]);const w=typeof wmCfgB==='function'?wmCfgB():{};
    return {h:out,sel:out?sel:[],opt:{bw:!!w.bw,prep:''},file:typeof groveFile==='function'?groveFile(sel.length===1?(sel[0][0]==='cd'?'Countdown_'+role:sel[0][1]):'Timeline'):'Timeline'}}
  function printHTML(){const R=rec();const S=prSel||['rm'];const role=prRole||R.cd.role||'Director';const {sel,file}=prSrc();
    return `<div class="tl"><nav class="tl-ptabs">${['Roadmap','Month','Plan','Print'].map(p=>`<button class="${p==='Print'?'on':''}" onclick="go('${p}')">${p}</button>`).join('')}</nav></div><div class="ph1"><h1>Print</h1></div><div class="prwrap"><div class="prctl"><div class="sec"><h3>Reports</h3>${REP.map(([k,n,o])=>`<div class="prr"><label><input type="checkbox" ${S.includes(k)?'checked':''} onchange="GroveTL.prTog('${k}',this.checked)"> ${n} <small>· ${o}</small></label></div>`).join('')}</div>
      ${S.includes('cd')?`<div class="sec"><h3>Countdown</h3><div class="f"><label>For</label><select onchange="GroveTL.prRole(this.value)">${roles().map(r=>`<option ${r===role?'selected':''}>${e(r)}</option>`).join('')}</select></div></div>`:''}
      <div class="sec">${window.GrovePrint?GrovePrint.bwToggle():''}</div>
      <div class="sec prgo"><div class="why">File: <b>${e(file)}.pdf</b></div><button class="btn or" ${sel.length?'':'disabled'} onclick="GrovePrint.print(GroveTL._src)">Print or save as PDF</button><button class="btn" style="margin-top:8px" onclick="GroveTL.ics()">Calendar file (.ics)</button></div></div>
      <div class="prprev"><div class="przoom"><span id="prCount" style="margin-right:auto"></span><button class="lnk" onclick="GroveTL.pz(-.1)">−</button><span>${Math.round(pz*100)}%</span><button class="lnk" onclick="GroveTL.pz(.1)">+</button></div><div class="prpages" id="tlPages" style="--z:${pz}">${sel.length?'':'<div class="hempty">Tick a report to see it here.</div>'}</div></div></div>`}

  // ---------- one-way calendar file
  function ics(){const h=H();if(!h)return;const L=items(h).filter(x=>x.d);const st=s=>s.replace(/-/g,'');const esc2=t=>String(t).replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');const now=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
    // HB32: an event's own number never holds its date or its place in a list, so a date that moved replaces the one imported before
    const seen={};const uid=x=>{const own=!x.ro||/^x:(shoot$|kd:|ev:|nd:|coi:|per:|bk:)/.test(x.id);let k=own?x.id:'x:'+x.src+':'+x.name;
      if(!own){const n=seen[k]=(seen[k]||0)+1;if(n>1)k+='~'+n}
      let z=0;for(const c of k)z=(z*31+c.codePointAt(0))>>>0;return `${(k+'-'+h.id).replace(/[^\w-]/g,'')}${own&&/^[\w:-]+$/.test(k)?'':'-'+z.toString(36)}@the-grove`};
    const sq=Math.floor((Date.now()-Date.UTC(2026,0,1))/6e4);
    const ev=L.map(x=>['BEGIN:VEVENT',`UID:${uid(x)}`,`SEQUENCE:${sq}`,`DTSTAMP:${now}`,`DTSTART;VALUE=DATE:${st(x.d)}`,`DTEND;VALUE=DATE:${st(add(x.d2||x.d,1))}`,`SUMMARY:${esc2((h.doc.title||'')+': '+(x.firm?'⚑ ':'')+x.name)}`,`DESCRIPTION:${esc2([impN(x.imp),x.own.join(', '),x.ro?'From '+x.src:'',x.m&&nTxt(x.m.note)||''].filter(Boolean).join(' · '))}`,'END:VEVENT'].join('\r\n'));
    const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Clementine Films//The Grove//EN','CALSCALE:GREGORIAN',`X-WR-CALNAME:${esc2(h.doc.title||'Production Timeline')}`].concat(ev,['END:VCALENDAR']).join('\r\n');
    const b=new Blob([txt],{type:'text/calendar'});const u=URL.createObjectURL(b);const l=document.createElement('a');l.href=u;l.download=(typeof groveFile==='function'?groveFile('Timeline'):'Timeline')+'.ics';document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(u);l.remove()},400)}

  // ---------- render hook
  const css=`
  .tl{max-width:1500px}.tl-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px}.tl-top h1{font:600 30px "EB Garamond",serif;margin:0}.tl-r{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
  .tl .btn{padding:5px 11px;font-size:12.5px}.tl .btn.sm{padding:3px 9px;font-size:12px}
  .tl-main{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start}.tl-wed .tl-main{grid-template-columns:minmax(0,1fr) 340px}
  .tl-note{background:#fff;border:1px solid #d9d2c4;border-left:4px solid #bd5103;padding:9px 12px;margin-bottom:12px}.tl-note a,.tl a{color:#bd5103;font-weight:900;cursor:pointer;text-decoration:underline}
  .tl-rm{display:grid;grid-template-columns:150px minmax(0,1fr);background:#fff;border:1.5px solid #111}.tl-names{position:relative;border-right:1.5px solid #111;background:#fff}
  .tl-lname{position:absolute;left:0;right:0;display:flex;align-items:flex-start;padding:8px 10px;box-sizing:border-box;border-top:1px solid #d9d2c4;font:900 12px Lato,sans-serif}
  .tl-sc{overflow-x:auto;overflow-y:hidden}.tl-cv{position:relative;min-width:100%}
  .tl-mo{position:absolute;top:0;height:22px;border-left:1.5px solid #111;padding:3px 6px;box-sizing:border-box;font:900 11.5px Lato,sans-serif;white-space:nowrap;overflow:hidden;background:#111;color:#fff}
  .tl-wk{position:absolute;top:22px;height:22px;border-left:1px solid #111;padding:3px 3px;font:700 10.5px Lato,sans-serif;white-space:nowrap}.tl-wk i{font-style:normal;color:#bd5103;margin-left:4px;font-weight:900}
  .tl-lane{position:absolute;left:0;right:0;border-top:1px solid #d9d2c4}
  .tl-ln{position:absolute;left:0;right:0}
  .tl-today{position:absolute;border-left:2px solid #b00012;z-index:2;pointer-events:none}.tl-today b{position:absolute;top:-12px;left:3px;font:900 9px Lato,sans-serif;color:#b00012;letter-spacing:.06em;white-space:nowrap;background:#fff;padding:0 2px}
  .tl-t{position:absolute;border-left:2px dashed #bd5103;z-index:1;pointer-events:none}.tl-t b{position:absolute;top:-12px;left:3px;font:900 9px Lato,sans-serif;color:#bd5103;letter-spacing:.06em;white-space:nowrap;background:#fff;padding:0 2px}
  .tl-it{position:absolute;display:flex;align-items:center;gap:5px;height:22px;white-space:nowrap;cursor:pointer;z-index:3;font-size:12px;color:#111;touch-action:none}
  .tl-it:focus{outline:none}.tl-it.on .lb{background:#111;color:#fff}.tl-it.on .lb small,.tl-it.on .lb u{color:#fff}
  .tl-it .dm{width:10px;height:10px;transform:rotate(45deg);border:1.5px solid;flex:none;margin:0 2px}.tl-it .fl{width:12px;height:15px;flex:none}
  .tl-it .bar{height:10px;border:1.5px solid;box-sizing:border-box;flex:none}.tl-it.win .lb{margin-left:2px}.tl-it.ro .bar{border-style:dashed}.tl-it.ro .dm{border-style:solid}
  .tl-it .lb{padding:1px 5px;background:rgba(255,255,255,.92)}.tl-it .lb small{font-size:10.5px;margin-left:2px;font-weight:700}.tl-it .lb u{text-decoration:none;font:700 10px Lato,sans-serif;border:1px dashed #111;padding:0 4px;margin-left:5px}
  .tl-it .lb em{font-style:normal;font:900 10px Lato,sans-serif;color:#fff;background:#b00012;padding:0 4px;margin-left:5px}.tl-it .lb .mv{color:#bd5103}.tl-it .lb .ck,.tl-pt .done,.tl-di b{color:#1f6b2a}.tl-it .lb .fx{color:#111;margin-right:3px}
  .tl-it.done .lb{text-decoration:line-through;text-decoration-thickness:1px}.tl-it.late .lb{color:#b00012;font-weight:900}.tl-it.dragging{opacity:.75;z-index:9}
  .tl-lg{display:flex;flex-wrap:wrap;gap:16px;margin-top:10px;font:700 12px Lato,sans-serif}.tl-lg span{display:inline-flex;gap:6px;align-items:center}.tl-lg i{width:10px;height:10px;transform:rotate(45deg);display:inline-block}.tl-lg i.ro{background:#fff;border:1.5px dashed #111;transform:none}.tl-lg .fl{width:11px;height:13px}
  .tl-ed{background:#fff;border:1.5px solid #111;padding:16px 16px 18px;position:sticky;top:8px;max-height:calc(100vh - 150px);overflow:auto;box-sizing:border-box}
  .tl-ed h2{font:600 24px "EB Garamond",serif;margin:0 26px 4px 0}.tl-ed h3{font:900 11px Lato,sans-serif;text-transform:capitalize;margin:16px 0 6px}
  .tl-x{position:absolute;right:10px;top:10px;border:1.5px solid #111;background:#fff;width:26px;height:26px;font-weight:900;cursor:pointer}
  .tl-nm{font:600 22px "EB Garamond",serif;border:0;border-bottom:1.5px solid #111;width:calc(100% - 34px);padding:2px 0;margin-bottom:6px;background:#fff;color:#111}
  .tl-when{font-weight:900}.tl-when small{color:#bd5103;margin-left:6px;font-size:12px}.tl-when.late{color:#b00012}.tl-src{margin:6px 0 12px}
  .tl-mvd{margin-top:6px;font-weight:700;color:#bd5103}.tl-mvd .lnk,.tl .lnk{border:0;background:none;color:#bd5103;font-weight:900;text-decoration:underline;cursor:pointer;padding:0 4px}
  .tl-flag{margin-top:6px;background:#b00012;color:#fff;font-weight:900;padding:4px 8px;display:inline-block}
  .tl-f{display:flex;flex-direction:column;gap:3px;margin:8px 0}.tl-f label{font:900 11px Lato,sans-serif}.tl-i{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
  .tl-ed input,.tl-ed select,.tl-ed textarea{font:13px Lato,sans-serif;border:1.5px solid #111;padding:4px 6px;background:#fff;color:#111;box-sizing:border-box}.tl-ed textarea{width:100%}.tl-ed select{max-width:100%}
  .tl-seg{flex-wrap:wrap}.tl-seg button{padding:5px 10px}.tl-seg button:disabled,.tl-own button:disabled{cursor:default}.tl-imp button.on{color:#fff}
  .tl-own{display:flex;flex-wrap:wrap;gap:5px}.tl-own button{border:1.5px solid #111;background:#fff;padding:3px 8px;font:700 12px Lato,sans-serif;cursor:pointer;color:#111}.tl-own button.on{background:#111;color:#fff}
  .tl-ed .chk{display:flex;gap:7px;align-items:center;margin:5px 0;font-weight:700}.tl-ed .chk input{accent-color:#bd5103;width:15px;height:15px}.tl-del{margin-top:18px;border-top:1px solid #d9d2c4;padding-top:12px}
  .tl-pen{background:#fff;border:1.5px solid #111;margin-bottom:14px}.tl-pen h3{margin:0;background:#111;color:#fff;font:900 12px Lato,sans-serif;text-transform:capitalize;padding:8px 12px}.tl-pen h3 i{font-style:normal;background:#bd5103;padding:0 6px;margin-left:6px}.tl-pen h3 span{text-transform:none;letter-spacing:0;font-weight:700;margin-left:6px}
  .tl-pl{max-height:260px;overflow:auto}.tl-pr{display:flex;gap:10px;align-items:center;padding:7px 12px;border-top:1px solid #d9d2c4;flex-wrap:wrap}.tl-pr b{min-width:220px}.tl-pr .btn:first-of-type{margin-left:auto}.tl-pn{padding:8px 12px}
  .tl-tag{border:1.5px solid #111;font:900 10.5px Lato,sans-serif;padding:0 6px}
  .tl-cal{margin:10px 0 18px}.tl-cal h3{font:600 22px "EB Garamond",serif;margin:0 0 6px}.tl-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border-left:1px solid #d9d2c4;border-top:1px solid #d9d2c4}
  .tl-g .w{font:900 11px Lato,sans-serif;padding:4px 6px;background:#111;color:#fff;border-right:1px solid #111}.tl-g .c{-webkit-appearance:none;appearance:none;margin:0;width:100%;box-sizing:border-box;border:0;border-radius:0;justify-self:stretch;align-items:stretch;min-height:92px;border-right:1px solid #d9d2c4;border-bottom:1px solid #d9d2c4;background:#fff;text-align:left;padding:4px 5px;display:flex;flex-direction:column;gap:2px;font:12px Lato,sans-serif;color:#111;cursor:pointer;min-width:0}
  .tl-g .c.x{background:#f4f1ea;cursor:default}.tl-g .c.sd{background:#fbeadb}.tl-g .c.blk{background:repeating-linear-gradient(135deg,#fff 0 6px,#efe8dc 6px 8px)}.tl-g .c.on{outline:2.5px solid #111;outline-offset:-2px}.tl-g .c.td .dn{background:#b00012;color:#fff;padding:0 4px}
  .tl-g .dn{font-weight:900;align-self:flex-start}.tl-g .sdl{font:900 11px Lato,sans-serif;color:#bd5103}.tl-g .tg{font:900 10px Lato,sans-serif}
  .tl-g .ci{display:block;max-width:100%;box-sizing:border-box;border-left:4px solid;padding:0 4px;font-size:11px;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:#fbf9f5}.tl-g .ci.ro{border-left-style:dashed}.tl-g .ci.done{text-decoration:line-through}.tl-g .ci.late{color:#b00012;font-weight:900}.tl-g .more{font:900 10.5px Lato,sans-serif}
  .tl-dl{margin:12px 0;display:flex;flex-direction:column;gap:6px}.tl-di{-webkit-appearance:none;appearance:none;border-radius:0;margin:0;display:flex;gap:8px;align-items:flex-start;text-align:left;border:1.5px solid #111;background:#fff;padding:6px 8px;cursor:pointer;font:13px Lato,sans-serif;color:#111}.tl-di i{width:9px;height:9px;transform:rotate(45deg);flex:none;margin-top:4px}.tl-di small{display:block}.tl-di b{color:#111}
  .tl-ph{margin-bottom:10px}.tl-pw{overflow-x:auto}
  .tl-pt{border-collapse:collapse;background:#fff;width:100%;min-width:900px}.tl-pt th{background:#bd5103;color:#fff;font:900 12px Lato,sans-serif;text-align:left;padding:7px 9px;border:1px solid #bd5103}
  .tl-pt td{border:1px solid #d9d2c4;padding:6px 9px;vertical-align:top;font-size:12.5px}.tl-pt tr.sec td{background:#111;color:#fff;font:900 11px Lato,sans-serif;text-transform:capitalize}
  .tl-pt tr.shoot td{background:#fbeadb;font-weight:900}.tl-pt .pi+.pi{margin-top:4px}.tl-pt .pi.done{text-decoration:line-through}.tl-pt .pi.late{color:#b00012;font-weight:900}.tl-pt td:first-child{white-space:nowrap}
  .prr small{font-weight:400}
  .tl-prh{display:flex;align-items:baseline;gap:12px;margin-bottom:10px}.tl-prh h1{font:600 22px "EB Garamond",serif;margin:0}.tl-prh b{font:900 11px Lato,sans-serif;text-transform:capitalize}.tl-prh span{font:700 11px Lato,sans-serif;margin-left:auto}
  .tl-rm.pr{grid-template-columns:110px minmax(0,1fr);border-width:1px}.tl-rm.pr .tl-sc{overflow:hidden}.tl-rm.pr .tl-lname{font-size:10.5px;padding:6px}.tl-rm.pr .tl-it{font-size:10px}.tl-rm.pr .tl-mo{height:18px;font-size:10px}
  .tl-pt.pr{min-width:0}.tl-pt.pr td,.tl-pt.pr th{font-size:10px;padding:4px 6px}
  .tl-cdt{width:100%;border-collapse:collapse}.tl-cdt th{background:#bd5103;color:#fff;font:900 11px Lato,sans-serif;text-align:left;padding:6px 8px}.tl-cdt td{border-bottom:1px solid #d9d2c4;padding:6px 8px;font-size:11.5px;vertical-align:top}.tl-cdt tr.shoot td{background:#fbeadb;font-weight:900}.tl-cdt .bx{display:inline-block;width:12px;height:12px;border:1.5px solid #111}
.tl-ptabs{display:none}
  @media(max-width:700px){.wrap.tl-on{grid-template-columns:0 1fr auto}.wrap.tl-on .side{overflow:hidden;border:0;padding:0}.wrap.tl-on .main{padding:12px 10px 40px}
   .tl-ptabs{display:flex;border-bottom:2px solid #111;margin-bottom:10px}.tl-ptabs button{flex:1;border:0;background:none;font:700 13px Lato,sans-serif;padding:9px 4px;border-bottom:4px solid transparent;margin-bottom:-2px;color:#111}.tl-ptabs button.on{border-bottom-color:#bd5103}
   .prwrap{grid-template-columns:1fr}}
  @media(max-width:900px){.tl-wed .tl-main{grid-template-columns:minmax(0,1fr)}.tl-ed{position:relative;top:0;max-height:none}}
  @media(max-width:700px){.tl-rm{grid-template-columns:96px minmax(0,1fr)}.tl-lname{font-size:10.5px;padding:6px}.tl-top h1{font-size:24px}.tl-g .c{min-height:64px}.tl-g .ci{font-size:10px}.tl-r{margin-left:0}}`;
  function addCss(){if(document.getElementById('tlCss'))return;const s=document.createElement('style');s.id='tlCss';s.textContent=css;document.head.appendChild(s)}
  let scrollX=null;
  {const _r=render;render=function(){const sc=document.getElementById('tlSc');if(sc)scrollX=sc.scrollLeft;_r();{const w=document.querySelector('.wrap');if(w)w.classList.toggle('tl-on',typeof PROD!=='undefined'&&!!PROD&&!!window.GroveBoard&&GroveBoard.tool()==='tl')}if(typeof PROD==='undefined'||!PROD||!window.GroveBoard||GroveBoard.tool()!=='tl')return;addCss();loadPen();
    const sy=main.scrollTop;main.innerHTML=page==='Month'?monthHTML():page==='Plan'?planHTML():page==='Print'?printHTML():roadmapHTML();panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';main.scrollTop=sy;
    const s2=document.getElementById('tlSc');if(s2){if(scrollX!=null)s2.scrollLeft=scrollX;else{const h=H();const ctx=ctxOf(h);const cv=s2.querySelector('.tl-cv');const td=today();if(cv&&cv.dataset.s){const x=diff(cv.dataset.s,ctx.T&&ctx.T>td?td:(ctx.T||td))*+cv.dataset.px;s2.scrollLeft=Math.max(0,x-200)}}}
    if(page==='Print'){const el=document.getElementById('tlPages');if(el&&prSrc().sel.length)GrovePrint.preview(el,prSrc)}
    snap()}}
  // drag a milestone along the roadmap (owners). The listeners sit on the document, so a save redrawing the page mid-drag can't drop it.
  let drag=null;
  document.addEventListener('pointerdown',ev=>{const it=ev.target.closest&&ev.target.closest('.tl-cv .tl-it[data-id]');if(!it||ev.button)return;const cv=it.closest('.tl-cv');
    drag={id:it.dataset.id,x0:ev.clientX,px:+cv.dataset.px,can:!!it.dataset.drag,moved:false,el:it,left:parseFloat(it.style.left)}},true);
  document.addEventListener('pointermove',ev=>{if(!drag||!drag.can)return;const dx=ev.clientX-drag.x0;if(!drag.moved&&Math.abs(dx)<5)return;drag.moved=true;
    const el=document.querySelector(`.tl-cv .tl-it[data-id="${CSS.escape(drag.id)}"]`)||drag.el;el.classList.add('dragging');el.style.left=(drag.left+Math.round(dx/drag.px)*drag.px)+'px'});
  document.addEventListener('pointerup',ev=>{if(!drag)return;const g=drag;drag=null;
    if(!g.moved){sel=sel===g.id?null:g.id;dSel=null;render();return}
    const n=Math.round((ev.clientX-g.x0)/g.px);if(!n){render();return}const h=H();const it=items(h).find(x=>x.id===g.id);if(!it||!it.d){render();return}const to=add(it.d,n);
    mutM(g.id,m=>{m.hand=to===it.def?null:to;if(!m.hand)delete m.hand})});
  document.addEventListener('keydown',ev=>{if(!window.GroveBoard||GroveBoard.tool()!=='tl')return;const t=ev.target;if(ev.key==='Escape'&&(sel||dSel)&&!(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))){sel=null;dSel=null;render()}
    if(ev.key==='Enter'&&t&&t.classList&&t.classList.contains('tl-it')){sel=t.dataset.id;render()}});
  // K23: ⌥← ⌥→ move the selected item a day, ⇧⌥← ⇧⌥→ a week, exactly as dragging it does. What a drag can't move, a key can't
  function nudge(ev,typing){if(typing||!ev.altKey||ev.metaKey||ev.ctrlKey||!/^Arrow(Left|Right)$/.test(ev.key))return false;const a=document.activeElement;const id=a&&a.classList&&a.classList.contains('tl-it')?a.dataset.id:sel;if(!id)return false;
    const el=document.querySelector(`.tl-cv .tl-it[data-id="${CSS.escape(id)}"]`);if(!el||!el.dataset.drag)return false;const it=items(H()).find(x=>x.id===id);if(!it||!it.d)return false;
    const to=add(it.d,(ev.key==='ArrowRight'?1:-1)*(ev.shiftKey?7:1));mutM(id,m=>{m.hand=to===it.def?null:to;if(!m.hand)delete m.hand});
    const n=document.querySelector(`.tl-cv .tl-it[data-id="${CSS.escape(id)}"]`);if(n){if(a&&a.classList&&a.classList.contains('tl-it'))n.focus({preventScroll:true});n.scrollIntoView({block:'nearest',inline:'nearest'})}return true}

  // ---------- the Schedule's Calendar shows the shoot-related milestones (Pre-Production and Physical Production lanes)
  function calItems(){const h=H();if(!h||!h.canSee('tl'))return [];try{return items(h).filter(x=>x.d&&(x.bk||(!x.ro&&(x.stage==='pre'||x.stage==='phys')))).map(x=>({name:x.name,iso:x.d,iso2:x.d2,firm:x.firm,done:x.done,id:x.id}))}catch(x){return []}}
  // what's next, for the Hub, stage pages (and later The Squeeze): milestones, program dates, and the other tools' firm deadlines and full days (HB26)
  function upcoming(h){try{if(!h.canSee('tl'))return [];return items(h).filter(x=>x.d&&!x.done&&(!x.ro||x.src==='Program calendar'||x.firm||x.imp==='full'&&x.name!=='Picture locked'&&x.name!=='Picture lock')&&!x.win).map(x=>[x.name,x.d])}catch(x){return []}}

  // ---------- the lock dates (Hub 67)
  function locks(h){h=h||H();const out={};if(!h)return out;let I=[];try{I=items(h)}catch(x){}
    for(const [k] of LK){const it=I.find(x=>!x.ro&&x.m&&x.m.lk===k);if(it)out[k]={d:it.d,done:it.done,id:it.id,def:it.def,moved:it.moved,sc:!!it.m.sc}}return out}
  function setLock(k,v,o){o=o||{};const h=H();if(!h||!canAdd(h))return false;const L=LK.find(z=>z[0]===k);if(!L)return false;const R=rec(h);let m=R.ms.find(x=>x.lk===k);
    if(o.actual){// Scouting: the day every set got its place
      if(!m){m={id:'mslk_'+k,lk:k,name:L[1],stage:'pre',rule:{k:'fix',date:v},imp:'desk',own:[],auto:'locs'};R.ms.push(m)}else{if(k==='loc')m.auto='locs';m.hand=v;m.sc=1}
      m.done=true;m.doneAt=Date.now();if(!m.hand)m.sc=1}
    else if(o.undo){if(!m||!m.sc)return false;delete m.hand;delete m.sc;delete m.done;delete m.doneAt}
    else if(!m){if(!v)return false;m={id:'mslk_'+k,lk:k,name:L[1],stage:k==='script'?'dev':'pre',rule:{k:'fix',date:v},imp:'desk',own:[]};if(k==='loc')m.auto='locs';R.ms.push(m)}
    else if(v){m.rule={k:'fix',date:v};if(!m.sc)delete m.hand}
    else{if(m.sc)return false;R.ms=R.ms.filter(x=>x!==m)}
    return put(R)!==false}
  if(window.GroveGo&&GroveGo.view)GroveGo.view('tl','timeline',()=>({zoom,sel,mBack,mFwd,prSel}),o=>{({zoom=zoom,sel=sel,mBack=mBack,mFwd=mFwd,prSel=prSel}=o)});
  window.GroveTL={nudge,items,compute,calItems,upcoming,snap,provide:fn=>providers.push(fn),_src:()=>prSrc(),ctxOf,locks,setLock,canLock:()=>canAdd(),LK,
    zoom(z){zoom=z;ss('g.tlZoom',z);scrollX=null;render()},close(){sel=null;render()},open(id){sel=id;dSel=null;page='Roadmap';scrollX=null;render()},
    goCal(){if(window.GroveShell)GroveShell.tool('sched','Schedule');setTimeout(()=>{try{schTab='Calendar';render()}catch(x){}},50)},
    addM(iso){if(!canAdd()){toast('Only owners add milestones');return}const id=nid();const ctx=ctxOf(H());
      const rule=iso?{k:'fix',date:iso}:ctx.T?{k:'from',a:'T',off:-7}:{k:'fix',date:today()};
      mut(o=>{o.ms.push({id,name:'New milestone',rule,imp:'desk',own:[],firm:false})});sel=id;dSel=null;if(page!=='Roadmap'){page='Roadmap';scrollX=null}render();setTimeout(()=>{const i=document.querySelector('.tl-nm');if(i){i.focus();i.select()}},40)},
    set(id,k,v){mutM(id,m=>{if(v===''||v==null||v===false&&k!=='firm')delete m[k];else m[k]=k==='name'?String(v).trim()||'Untitled':v},k==='done')},
    rule(id,k,v){mutM(id,m=>{const R=m.rule=Object.assign({k:'from',a:'T',off:0},m.rule||{});const ctx=ctxOf(H());const cur=items(H()).find(x=>x.id===id)||{};
      if(k==='k'){if(v===R.k)return false;if(v==='fix'){m.rule={k:'fix',date:cur.d||today(),date2:cur.d2||''}}else{const base=ctx.T;const off=base&&cur.d?diff(base,cur.d):-7;m.rule={k:v,a:'T',off,off2:v==='win'?(cur.d2&&base?diff(base,cur.d2):off+3):undefined}}delete m.hand;return}
      if(k==='off'||k==='off2'){R[k]=+v||0}
      else if(k==='a'){R.a=v}else R[k]=v;if(k==='date2'&&!v)delete R.date2;delete m.hand})},
    guard(id,k,v){mutM(id,m=>{if(v==='date')m[k]=(items(H()).find(x=>x.id===id)||{}).d||today();else if(!v)delete m[k];else m[k]=v})},
    hand(id,v){mutM(id,m=>{if(v&&D0(v))m.hand=v;else delete m.hand})},unhand(id){mutM(id,m=>{delete m.hand})},
    own(id,r){mutM(id,m=>{m.own=(m.own||[]).includes(r)?m.own.filter(x=>x!==r):(m.own||[]).concat(r)})},
    done(id,v){mutM(id,m=>{if(v){m.done=true;m.doneAt=Date.now()}else{delete m.done;delete m.doneAt}},true)},
    del(id){const m=rec().ms.find(x=>x.id===id);if(!m)return;modal(`<h2>Delete ${e(m.name||'this milestone')}?</h2><div>${rec().ms.some(x=>(x.rule||{}).a===id||x.nb==='ms:'+id||x.na==='ms:'+id)?'Milestones counted from it will need a new anchor.':''}</div><div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn danger" onclick="GroveTL.delGo(${a(id)})">Delete</button></div>`)},
    delGo(id){closeModal();sel=null;mut(o=>{o.ms=o.ms.filter(x=>x.id!==id);o.ms.forEach(x=>{if(x.rule&&x.rule.a===id)x.rule.a='T';if(x.nb==='ms:'+id)delete x.nb;if(x.na==='ms:'+id)delete x.na})})},
    day(s){dSel=s;sel=null;render()},more(n){if(n<0)mBack++;else mFwd++;render()},
    accept,skip,
    cadPick(){if(!window.GroveSlate)return;GroveSlate.cads().then(L=>{if(!L.length){modal(`<h2>No Cadences Yet</h2><div>Cadences are saved in your Production Slate.</div><div class="mf"><button class="btn" onclick="closeModal()">Close</button><button class="btn or" onclick="closeModal();GroveShell.home();setTimeout(()=>GroveHome.tab('slate'),300)">Open Production Slate</button></div>`);return}
      modal(`<h2>Pencil In A Cadence</h2><div style="margin-bottom:10px">Dates come in pencilled.</div>${L.map(c=>`<button class="tl-di" style="width:100%;margin-bottom:6px" onclick="GroveTL.cadGo(${a(c.id)})"><span><b>${e(c.name)}</b><small>${(c.ev||[]).length} dates${c.type?' · '+e(c.type):''}</small></span></button>`).join('')}<div class="mf"><button class="btn" onclick="closeModal()">Cancel</button></div>`)})},
    cadGo(cid){closeModal();const h=H();if(!h)return;GroveSlate.linkCad(h.id,h.doc.title||'',cid,ctxOf(h).T).then(()=>loadPen(true))},
    prTog(k,on){const S=(prSel||['rm']).slice();prSel=on?REP.map(r=>r[0]).filter(x=>x===k||S.includes(x)):S.filter(x=>x!==k);render()},
    prRole(r){prRole=r;if(canAdd()){const o=rec();o.cd=Object.assign({},o.cd||{},{role:r});put(o)}render()},
    pz(d){pz=Math.min(1.2,Math.max(0.3,Math.round((pz+d)*10)/10));render()},ics};
})();
