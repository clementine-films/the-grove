const $=i=>document.getElementById(i),M=$('mn'),K=$('dk'),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IC=%%ICONS%%;
const ph=()=>innerWidth<=900,nr=()=>innerWidth<=1100,cl=o=>JSON.parse(JSON.stringify(o));
const G={face:'<circle cx="12" cy="8" r="4.500"/><path d="M3.500 21c.5-5 4-7 8.500-7s8 2 8.500 7"/>',dp:'<circle cx="12" cy="9.500" r="3.800"/><path d="M6.500 6.500h11M8.500 6.500l1-3.500h5l1 3.500M4 21c.5-4.500 3.800-6.500 8-6.500s7.500 2 8 6.500"/>',crew:'<circle cx="8.500" cy="8" r="3.500"/><circle cx="17" cy="9.500" r="2.500"/><path d="M2 20c.4-4.500 3-6 6.500-6s6 1.500 6.500 6M16 14.500c3.500 0 5.500 1.500 6 5"/>',
 bg:'<circle cx="6" cy="9" r="2.600"/><circle cx="12" cy="7.500" r="2.800"/><circle cx="18" cy="9" r="2.600"/><path d="M1.500 19c.3-3.500 2-5 4.500-5M8 19c.3-4 1.800-5.800 4-5.800s3.700 1.800 4 5.800M18 14c2.500 0 4.200 1.500 4.500 5"/>',
 form:'<path d="M6 2.500h9l4 4V21.500H6z"/><path d="M15 2.500v4h4M9 11h7M9 14.500h7M9 18h4"/>',phone:'<rect x="7" y="2.500" width="10" height="19" rx="2"/><path d="M11 18.500h2"/>',
 print:'<path d="M6.500 9V3h11v6M6.500 17H4V10h16v7h-2.500M6.500 14h11v7h-11z"/>',memo:'<path d="M5 3h14v18H5z"/><path d="M8 7.500h8M8 11h8M8 14.500h5M13.500 19l2-2.500 1.500 1.200L19 15"/>'};
const ico=(t,z,c)=>`<svg class="gi" width="${z||22}" height="${z||22}" viewBox="0 0 24 24" fill="none" stroke="${c||'#111'}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${G[t]||G.face}</svg>`;
const LM='<svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="#111" stroke-width="1.600"><path d="M5 7a2.500 2.500 0 0 0 3.500 0l2-2a2.500 2.500 0 0 0-3.500-3.500l-.8.8M7 5a2.500 2.500 0 0 0-3.500 0l-2 2A2.500 2.500 0 0 0 5 10.500l.8-.8"/></svg>';
const lv=(v,home,id)=>`<button class="lv" data-a="home" data-h="${esc(home)}" ${id?`id="${id}"`:''}><span>${v||'&nbsp;'}</span><span class="lm">${LM}${esc(home)}</span></button>`;
const lk=(v,home,id)=>`<button class="lk" data-a="home" data-h="${esc(home)}" ${id?`id="${id}"`:''}>${v}<span class="lm">${LM}</span></button>`;
const MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dt=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const md=s=>{const d=dt(s);return d?MO[d.getMonth()]+' '+d.getDate():''},wd=s=>{const d=dt(s);return d?d.toLocaleDateString('en-US',{weekday:'short'})+', '+md(s):''};
const tc=s=>String(s||'').toLowerCase().replace(/(^|[\s/(&-])(\w)/g,(m,a,b)=>a+b.toUpperCase()).replace(/\bAnd\b/g,'And');
const ini=n=>String(n||'?').split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
const daysL=ds=>{ds=(ds||[]).slice().sort((a,b)=>a-b);if(!ds.length)return 'Not Scheduled';const o=[];let a=ds[0],b=a;for(let i=1;i<=ds.length;i++){if(ds[i]===b+1){b=ds[i];continue}o.push(a===b?a:a+'–'+b);a=ds[i];b=a}return (ds.length===1?'Day ':'Days ')+o.join(', ')};
const DRL={'':'Not Set',no:'No License',yes:'Drives',nc:'Drives, Not Comfortable'};
const PAGES=['Roster','Casting','Contact List','Info Forms'];

// ---- state
function fresh(m){
 const P={};const bl=m==='blank';
 if(!bl){CAST0.forEach(c=>P[c.id]=Object.assign({kind:'cast',pref:'',pron:'',credit:'',email:'',agent:'',emName:'',emRel:'',emCell:'',minor:0,age:'',gName:'',gCell:'',onset:'',start:'hood',addr:'',notes:'',skills:'',av:[],sz:{},nyuAff:'',nyuTr:'',roles:[],photo:0},cl(c)));
  DP0.forEach(c=>P[c.id]=Object.assign({kind:'dp',pref:'',pron:'',credit:'',email:'',agent:'',emName:'',emRel:'',emCell:'',minor:0,age:'',gName:'',gCell:'',onset:'',start:'hood',addr:'',notes:'',skills:'',av:[],sz:{},nyuAff:'',nyuTr:'',roles:[],photo:0},cl(c)));
  CREW0.forEach((c,i)=>P[c.id]=Object.assign({kind:'crew',pref:'',pron:'',credit:'',emName:'',emRel:'',emCell:'',minor:0,age:'',gName:'',gCell:'',onset:'',start:'hood',addr:'',notes:'',nyuAff:'',nyuTr:'',photo:0,off:[]},{id:c.id,name:c.name,union:c.union,cell:c.cell,email:c.email,hood:c.hood,drives:c.drives,book:c.book,memo:c.memo,roles:[{dept:c.dept,title:c.title,o:i}]}));
  P['pp~o3'].photo=1;P['pp~c1'].photo=1;P['pp~c1'].av=[{k:'after',t:'6:00 PM',d:'2026-12-22',n:'Theater show nights'}];P['pp~c2'].sz={h:'6\'1"',shirt:'L',pants:'34 × 32',shoe:'11'};
  P[Object.keys(P).find(k=>P[k].name==='Kai Moreno')].off=[3]}
 const crewDepts=[...new Set(CREW0.map(c=>c.dept))];
 return {m,pg:'Roster',tab:'cast',sel:null,q:'',P,co:bl?[]:CAST0.map(c=>c.id),dpo:bl?[]:DP0.map(c=>c.id),bg:bl?[]:cl(BG0),dord:bl?[]:DEPTS.filter(d=>crewDepts.includes(d)),
  pf:{},md:null,ik:'cast',iv:'Questions',Q:cl(QS0),qf:{},audSz:0,look:{th:'#3c4650',mark:1},ist:bl?{}:Object.fromEntries(Object.entries(IST0).map(([k,v])=>[k,{st:v[0],on:v[1],wait:0,ans:null}])),
  dir:bl?[]:cl(DIR0),lk:{bw:0,credit:1},rv:null,mo:0,today:TODAY,nyu:1,sd:0,newp:null}}
let S=fresh('s'),H=[];
const ed=()=>S.m==='s'||S.m==='blank',cc=()=>S.m!=='names';
let T0;function mark(msg,b){H.push(b);$('un').firstElementChild.textContent=msg;$('un').lastElementChild.style.display='';$('un').classList.add('on');$('uB').style.borderStyle='solid';clearTimeout(T0);T0=setTimeout(()=>$('un').classList.remove('on'),5000)}
function undo(){const b=H.pop();if(!b)return;$('un').classList.remove('on');S=JSON.parse(b);$('uB').style.borderStyle=H.length?'solid':'dashed';main()}
const doEd=(m,f)=>{const b=JSON.stringify(S);f();mark(m,b);main()};
const toast=t=>{$('un').firstElementChild.textContent=t;$('un').lastElementChild.style.display='none';$('un').classList.add('on');clearTimeout(T0);T0=setTimeout(()=>$('un').classList.remove('on'),2200)};
const P_=id=>S.P[id];
const nameOf=p=>p?(p.name||''):'';
const castL=()=>S.co.map(P_).filter(Boolean),dpL=()=>S.dpo.map(P_).filter(Boolean);
const crewRows=()=>{const o=[];for(const p of Object.values(S.P))if(p.kind==='crew'||(p.roles&&p.roles.length&&p.kind!=='crew'))(p.roles||[]).forEach((r,i)=>{if(r.dept||r.title||p.kind==='crew')o.push({p,r,i})});return o};
const deptsUsed=()=>{const u=new Set(crewRows().map(x=>x.r.dept||'OTHER'));const o=S.dord.filter(d=>u.has(d));u.forEach(d=>{if(!o.includes(d))o.push(d)});return o};
const crewIn=d=>crewRows().filter(x=>(x.r.dept||'OTHER')===d).sort((a,b)=>(a.r.o??999)-(b.r.o??999)||nameOf(a.p).localeCompare(nameOf(b.p)));
const crewN=()=>new Set(crewRows().filter(x=>nameOf(x.p)).map(x=>x.p.id)).size;
const workDays=p=>p.kind==='crew'?Object.keys(DAYS0).map(Number).filter(d=>!(p.off||[]).includes(d)):(p.days||[]);
const sub=p=>p.kind==='cast'?`${p.ck} · ${esc(p.ch)} · ${p.sup?'Supporting':'Principal'}`:p.kind==='dp'?`${esc(p.role)} · Day Player`:(p.roles||[]).filter(r=>r.title||r.dept).map(r=>esc(r.title)+(r.dept?' · '+esc(tc(r.dept)):'')).join('<br>')||'Crew';
const bookT=v=>v==='Confirmed'?'<span class="tag ok">Confirmed</span>':v==='Offer Out'?'<span class="tag a">Offer Out</span>':v==='Passed'?'<span class="tag r">Passed</span>':'<span class="tag l">Not Set</span>';
const memoT=m=>!m?'':m[0]==='Signed'?'<span class="tag ok">Signed</span>':m[0]==='Sent'?'<span class="tag y">Sent</span>':'<span class="tag r">Not Sent</span>';
const minorT='<span class="tag mn">Minor</span>';
const matches=p=>{const q=S.q.trim().toLowerCase();return !q||JSON.stringify([nameOf(p),p.ch||'',p.role||'',(p.roles||[]).map(r=>r.title+' '+r.dept)]).toLowerCase().includes(q)};

// ---- shell
const TL=[['call','Call Sheets'],['live','Day Tracker (Live)'],['dpr','DPRs',1],['onset','On-Set Paperwork'],['wrap','Wrap',1]],TR=[['sched','Schedule'],['seq','Shot List Sequencer'],['people','People'],['loc','Locations',3],['clear','Clearances & Releases',5],['needs','Production & Set Needs',5]];
{const it=(l,k)=>l.map(([i,n,b])=>`<button class="t ${i==='people'?'on':''}" data-a="tool" data-t="${n}"><span class="ic ${k?'k':''}" style="${k?'--ink:#f3e7d2;--pap:#111;--acc:#e0752a;--led:#e0752a':'--ink:#111;--pap:#f3e7d2;--acc:#bd5103;--led:#d9401f'}">${IC[i]||''}</span>${n}${b?`<span class="bdg">${b}</span>`:''}</button>`).join('');
$('st').innerHTML=`<button data-a="stage" data-t="Development">Development <b style="color:var(--green)">✓</b></button><button class="a here" id="pp"><i></i>Pre-Production ▾</button><button class="a" data-a="stage" data-t="Physical Production"><i></i>Physical Production ▾</button><button data-a="stage" data-t="Post-Production">Post-Production</button><button data-a="stage" data-t="Distribution">Distribution</button><button class="btn s cmt" data-a="toast" data-t="Comments">Comments</button><button class="ph" data-a="toast" data-t="Producer Hat">Producer Hat</button><div id="menu"><div class="cols"><div>${it(TR)}</div><div>${it(TL,1)}</div></div><div class="ft"><button data-a="tool" data-t="Pre-Production">Pre-Production</button><button data-a="tool" data-t="Budget & Books">Budget & Books</button><button data-a="tool" data-t="Production Timeline">Production Timeline</button></div></div>`;
$('menu').style.left=$('pp').offsetLeft+'px';$('pp').onclick=e=>{e.stopPropagation();$('menu').classList.toggle('on')}}
const SEE=[['s','The Sample'],['view','Leo Marsh · 1st AD (View Only)'],['names','Ada Quinn · Production Designer'],['blank','A Blank Production']];
const seeO=id=>`<label class="f">See This Mock As<select class="in" data-c="see" id="${id}">${SEE.map(([v,l])=>`<option value="${v}" ${S.m===v?'selected':''}>${l}</option>`).join('')}</select></label>`;
function side(){$('sd').innerHTML=`<h4>People</h4>${PAGES.map(n=>`<a href="#" id="nav-${n.replace(/\W/g,'')}" class="${S.pg===n?'on':''}" data-a="pg" data-v="${n}">${n}</a>`).join('')}<div class="see">${seeO('sds')}</div>`;$('av').textContent=S.m==='view'?'LM':S.m==='names'?'AQ':'AD'}

// ---- page heads
function head(){const bl=S.m==='blank';let r='';
 if(S.pg==='Roster')r=`<input class="srch" type="search" placeholder="Search" aria-label="Search people" data-i="q" id="q" value="${esc(S.q)}">${ed()&&S.tab!=='bg'?`<span class="mw"><button class="btn" data-a="addm" id="addB">+ Add ▾</button>${S.md&&S.md.k==='addm'?addMenu():''}</span>`:''}`;
 if(S.pg==='Contact List')r=`<span class="mw"><button class="btn" data-a="prm" id="prB">Print ▾</button>${S.md&&S.md.k==='prm'?printMenu():''}</span>`;
 if(S.pg==='Info Forms')r=`<button class="btn" data-a="fprev" id="fpv">Preview</button><button class="btn" data-a="fdl" id="fdl">Download Blank PDF</button>${ed()?`<span class="mw"><button class="btn" data-a="lookm" id="lookB">Look ▾</button>${S.md&&S.md.k==='look'?lookMenu():''}</span>`:''}`;
 const date=`<span class="sub">${wd(S.today)}${bl?'':' · Day 4'}</span>`;
 return `<div class="tp"><h1>${S.pg}</h1>${date}<span class="sp"></span>${r}<button class="btn" data-a="toast" data-t="Split" id="splitB">Split ▾</button><button class="btn" data-a="keys" id="keysB">⌘ Keys</button></div>${nr()?`<label class="f phpg">Page<select class="in" data-c="page" id="phpg">${PAGES.map(n=>`<option ${S.pg===n?'selected':''}>${n}</option>`).join('')}</select></label>`:''}`}
const addMenu=()=>`<div class="pop" id="addPop">${S.tab==='crew'?`<button data-a="newp" id="mNew">New Person</button>`:''}<button data-a="fromdir" id="mDir">From People &amp; Vendors</button>${S.tab==='crew'?`<button data-a="paste" id="mPaste">Paste A List</button>`:''}</div>`;
const printMenu=()=>`<div class="pop" id="prPop"><label class="ckl"><input type="checkbox" class="ck" data-c="lkf" data-k="bw" id="prBW" ${S.lk.bw?'checked':''}>Black &amp; White</label><label class="ckl"><input type="checkbox" class="ck" data-c="lkf" data-k="credit" id="prCr" ${S.lk.credit?'checked':''}>Clementine Films Credit</label><button class="btn k" data-a="prev" id="prGo">Print Or Save As PDF</button></div>`;
const lookMenu=()=>`<div class="pop" id="lookPop"><label class="f">Theme Color<span style="display:flex;gap:8px;margin-top:4px"><input type="color" aria-label="Theme color" data-c="th" id="thC" value="${S.look.th}" style="width:44px;height:32px;border:1.5px solid #111;padding:0;background:#fff"><input class="in" aria-label="Theme color code" data-c="th" id="thT" value="${S.look.th}" style="width:100px"></span></label><label class="ckl"><input type="checkbox" class="ck" data-c="mark" id="mkC" ${S.look.mark?'checked':''}>Clementine Films In The Corner</label></div>`;

// ---- Roster
function roster(){const bl=S.m==='blank',cast=castL(),dps=dpL(),bgs=S.bg;
 if(S.tab==='bg'&&!bgs.length)S.tab='cast';
 const T=[['cast','Cast',cast.length],['dp','Day Players',dps.length]].concat(bgs.length?[['bg','Background',bgs.length]]:[],[['crew','Crew',crewN()]]);
 let h=`<div class="tabs" role="tablist">${T.map(([k,l,n])=>`<button role="tab" class="${S.tab===k?'on':''}" data-a="tab" data-v="${k}" id="tab-${k}">${l} <span class="n">${n}</span></button>`).join('')}</div>`;
 if(S.tab==='cast'||S.tab==='dp'){const L=(S.tab==='cast'?cast:dps);
  if(!L.length)return h+empty(S.tab==='cast'?'No Cast Yet':'No Day Players Yet',[['sdOpen','Open Script Desk'],['sceneData','Open Scene Data']].concat(ed()?[['fromdir','From People & Vendors']]:[]));
  const bk=L.filter(p=>p.book==='Confirmed').length,mn=L.filter(p=>p.minor).length;
  h+=`<div class="fig"><span><b class="g">${L.length}</b>${S.tab==='cast'?'Cast':'Day Players'}</span><span><b class="g">${bk}</b>Booked</span><span><b class="g">${mn}</b>${mn===1?'Minor':'Minors'}</span></div>`;
  h+=`<div class="lst ${S.tab} ${cc()?'':'nc'}" role="table"><div class="hr" role="row">${S.tab==='cast'?'<span></span><span>ID</span><span class="ct"><span>Character</span><span>Type</span></span>':'<span></span><span>Role</span>'}<span>Actor</span>${cc()?'<span>Cell</span>':''}<span>Starts From</span><span class="wb"><span>Working</span><span>Booking</span></span></div>${L.filter(matches).map(p=>prow(p)).join('')||'<div class="none">No Match</div>'}</div>`}
 else if(S.tab==='bg'){h+=`<div class="fig"><span><b class="g">${bgs.length}</b>Background</span><span><b class="g">${bgs.filter(b=>b.minor).length}</b>Minor</span></div><div class="lst bg ${cc()?'':'nc'}" role="table"><div class="hr" role="row"><span></span><span>Role</span><span>Name</span>${cc()?'<span>Cell</span>':''}<span>Starts From</span><span class="wb"><span>Working</span><span>Booking</span></span></div>${bgs.filter(b=>!S.q.trim()||(b.name+' '+b.role).toLowerCase().includes(S.q.trim().toLowerCase())).map(b=>`<div class="rw" role="row" id="r-${b.id.replace(/\W/g,'')}"><span>${ico('bg',20)}</span><span><b class="g">${esc(b.role)}</b></span><span>${lk(esc(b.name),'Casting','bgn-'+b.id.replace(/\W/g,''))}${b.minor?' '+minorT:''}</span>${cc()?`<span>${esc(b.cell)}</span>`:''}<span>${esc(b.hood)}</span><span class="wb"><span>${lk(daysL(b.days),'Schedule')}</span><span><span class="tag ok">Confirmed</span></span></span></div>`).join('')}</div>`}
 else{const D=deptsUsed();
  if(!crewN())return h+empty('No Crew Yet',ed()?[['newp','New Person'],['fromdir','From People & Vendors'],['paste','Paste A List']]:[]);
  const R=crewRows().filter(x=>nameOf(x.p)),ns=R.filter(x=>x.p.memo&&x.p.memo[0]!=='Signed').length;
  h+=`<div class="fig"><span><b class="g">${crewN()}</b>Crew</span><span><b class="g">${new Set(R.filter(x=>x.p.book==='Confirmed').map(x=>x.p.id)).size}</b>Booked</span><span><b class="g">${ns}</b>Deal Memos Not Signed</span></div>`;
  h+=`<div class="lst crew ${cc()?'':'nc'}" role="table"><div class="hr" role="row"><span></span><span>Title</span><span>Name</span>${cc()?'<span>Cell</span>':''}<span>Starts From</span><span class="wb"><span>Working</span><span>Booking</span></span></div>`;
  for(const d of D){const rows=crewIn(d).filter(x=>matches(x.p)&&nameOf(x.p));if(!rows.length)continue;
   h+=`<div class="band ${S.dsel===d?'on':''}" id="dep-${d.replace(/\W/g,'')}" data-a="dsel" data-v="${esc(d)}" ${ed()?`draggable="true" data-dd="${esc(d)}"`:''}>${ed()?'<span class="grip" aria-hidden="true">⋮⋮</span>':''}<span class="g">${esc(tc(d))}</span><span class="cnt">${rows.length}</span></div>`;
   h+=rows.map(x=>prow(x.p,x)).join('')}
  h+=`</div>`}
 return h}
function prow(p,x){const on=S.sel===p.id,cu=!S.sel&&S.cur===p.id,rid='r-'+p.id.replace(/\W/g,'')+(x?'-'+x.i:'');const g=ed()?`<span class="grip" aria-hidden="true">⋮⋮</span>`:'<span></span>';
 const who=`<span class="who"><b>${esc(nameOf(p))||'<i>Not Cast Yet</i>'}</b>${p.minor?' '+minorT:''}${p.union?`<small>${esc(p.union)}</small>`:''}</span>`;
 const st=`<span class="two">${esc(p.start==='addr'?(cc()?p.addr||'Address':'Home Address · Private'):p.hood)||''}<small>${DRL[p.drives||'']}</small></span>`;
 const wk=`<span>${lk(daysL(workDays(p)),p.kind==='crew'?'Call Sheets':'Schedule')}</span>`;
 const dd=ed()?`draggable="true" data-dp="${p.id}" ${x?`data-di="${x.i}"`:''}`:'';
 if(x)return `<div class="rw ${on?'on':''} ${cu?'cur':''}" role="row" id="${rid}" data-a="pick" data-id="${p.id}" ${dd}>${g}<span><b>${esc(x.r.title)||'<i>No Title</i>'}</b></span>${who}${cc()?`<span>${esc(p.cell)}</span>`:''}${st}<span class="wb">${wk}<span>${bookT(p.book)}</span></span></div>`;
 return `<div class="rw ${on?'on':''} ${cu?'cur':''}" role="row" id="${rid}" data-a="pick" data-id="${p.id}" ${dd}>${g}${p.kind==='cast'?`<span class="g idn">${esc(p.ck)}</span><span class="ct"><span class="g chn">${esc(p.ch)}</span><span class="typ">${p.sup?'Supporting':'Principal'}</span></span>`:`<span class="g chn">${esc(p.role)}</span>`}${who}${cc()?`<span>${esc(p.cell)}</span>`:''}${st}<span class="wb">${wk}<span>${bookT(p.book)}</span></span></div>`}
const empty=(t,acts)=>`<div class="empty"><p class="g">${t}</p><div>${acts.map(([a,l])=>`<button class="btn" data-a="${a}" id="em-${a}">${l}</button>`).join('')}</div></div>`;

// ---- the person panel
const F=(l,inner,full)=>`<label class="f ${full?'full':''}">${l}${inner}</label>`;
function inp(p,k,ph,o){o=o||{};const v=o.v!==undefined?o.v:p[k];if(!ed())return `<div class="ro">${esc(v)||'Not Set'}</div>`;return `<input class="in" data-c="set" data-id="${p.id}" data-k="${k}" id="pf-${k}${o.sfx||''}" value="${esc(v)}" placeholder="${esc(ph||'')}" ${o.a||''}>`}
function sel(p,k,opts,o){o=o||{};const v=p[k]||'';if(!ed())return `<div class="ro">${esc((opts.find(x=>(Array.isArray(x)?x[0]:x)===v)||[v,v])[1]??v)||'Not Set'}</div>`;return `<select class="in" data-c="set" data-id="${p.id}" data-k="${k}" id="pf-${k}" aria-label="${o.l||k}">${opts.map(x=>{const [a,b]=Array.isArray(x)?x:[x,x||'Not Set'];return `<option value="${esc(a)}" ${v===a?'selected':''}>${esc(b)}</option>`}).join('')}</select>`}
const sec=(k,t,closed,body,def)=>{const open=S.pf[k]===undefined?def:S.pf[k];return `<section class="ps ${open?'op':''}" id="ps-${k}"><button class="psh" data-a="pf" data-k="${k}" data-d="${def?1:0}" id="psh-${k}" aria-expanded="${open?'true':'false'}"><span class="g">${t}</span><span class="cv">${open?'':closed}</span><span class="car">${open?'▾':'▸'}</span></button>${open?`<div class="psb">${body}</div>`:''}</section>`};
function panel(id){const p=P_(id);if(!p)return '';const E=ed(),C=cc(),nm=nameOf(p),cast=p.kind!=='crew';
 let h=`<div class="h">${ph()?`<button class="mbk" data-a="close" id="mbk">‹ ${S.pg}</button>`:''}<button class="hs ${p.photo?'':'no'}" data-a="photo" data-id="${p.id}" id="pPhoto" aria-label="${p.photo?'Change picture':'Add a picture'}">${p.photo?ini(nm):E?'Add<br>Photo':ini(nm)}</button>
  <div class="hn">${E?`<input class="nmi" aria-label="Name" data-c="set" data-id="${p.id}" data-k="name" id="pName" value="${esc(nm)}" placeholder="Name">`:`<h2>${esc(nm)}</h2>`}<div class="x">${sub(p)}</div><div class="tags">${bookT(p.book)}${p.minor?minorT:''}${p.pv?'<span class="tag l">People &amp; Vendors</span>':''}</div></div><button class="cl" data-a="close" aria-label="Close" id="pX">✕</button></div><div class="pbd" data-sc="pbd">`;
 if(p.photo&&E)h+=`<div class="pmini"><button data-a="unphoto" data-id="${p.id}" id="pUnphoto">Remove Picture</button></div>`;
 // role
 let r='';
 if(p.kind==='cast')r+=`<div class="g2">${F('Cast ID',E?`<input class="in" inputmode="numeric" data-c="ckset" data-id="${p.id}" id="pf-ck" value="${esc(p.ck)}">`:`<div class="ro">${esc(p.ck)}</div>`)}${F('Character',S.sd?lv(esc(p.ch),'Script Desk','pf-ch'):E?`<input class="in" data-c="set" data-id="${p.id}" data-k="ch" id="pf-ch" value="${esc(p.ch)}">`:`<div class="ro">${esc(p.ch)}</div>`)}
  ${F('Cast Type',E?`<span class="sw sm" role="group" aria-label="Cast type"><button class="${p.sup?'':'on'}" data-a="sup" data-id="${p.id}" data-v="0" id="pSup0">Principal</button><button class="${p.sup?'on':''}" data-a="sup" data-id="${p.id}" data-v="1" id="pSup1">Supporting</button></span>`:`<div class="ro">${p.sup?'Supporting':'Principal'}</div>`)}${F('Credit Name',inp(p,'credit',nm))}</div>`;
 else if(p.kind==='dp')r+=`<div class="g2">${F('Role',`<div class="ro">${esc(p.role)}</div>`)}${F('Credit Name',inp(p,'credit',nm))}</div>`;
 else{r+=`<div class="rl">${(p.roles||[]).map((x,i)=>`<div class="rr">${E?`<select class="in" aria-label="Department" data-c="role" data-id="${p.id}" data-i="${i}" data-k="dept" id="pr-d${i}"><option value="">Department</option>${DEPTS.map(d=>`<option value="${d}" ${x.dept===d?'selected':''}>${tc(d)}</option>`).join('')}</select><input class="in" aria-label="Title" placeholder="Title" data-c="role" data-id="${p.id}" data-i="${i}" data-k="title" id="pr-t${i}" value="${esc(x.title)}">${p.roles.length>1?`<button class="xb" aria-label="Remove role" data-a="roledel" data-id="${p.id}" data-i="${i}" id="pr-x${i}">✕</button>`:'<span></span>'}`:`<div class="ro">${esc(x.title)} · ${esc(tc(x.dept))}</div>`}</div>`).join('')}${E?`<button class="lnk" data-a="roleadd" data-id="${p.id}" id="pRoleAdd">+ Another Role</button>`:''}</div><div class="g2" style="margin-top:10px">${F('Credit Name',inp(p,'credit',nm))}<span></span></div>`}
 r+=`<div class="g2" style="margin-top:10px">${F('Preferred Name',inp(p,'pref'))}${F('Pronouns',inp(p,'pron'))}${F('Union Status',sel(p,'union',(cast?CAST_UNION:CREW_UNION).map(u=>[u,u||'Not Set']),{l:'Union status'}))}${F('Booking',sel(p,'book',BOOK.map(b=>[b,b||'Not Set']),{l:'Booking'}))}</div>`;
 r+=`<div class="minrow">${E?`<label class="ckl"><input type="checkbox" class="ck" data-c="minor" data-id="${p.id}" id="pMinor" ${p.minor?'checked':''}>Under 18</label>`:p.minor?'<b>Under 18</b>':''}${cast&&E&&!(p.roles&&p.roles.length)?`<button class="lnk" data-a="alsocrew" data-id="${p.id}" id="pAlso">+ Also On The Crew</button>`:''}</div>`;
 if(cast&&p.roles&&p.roles.length)r+=`<div class="rl" style="margin-top:8px"><b class="sml">Also On The Crew</b>${p.roles.map((x,i)=>`<div class="rr">${E?`<select class="in" aria-label="Department" data-c="role" data-id="${p.id}" data-i="${i}" data-k="dept" id="pr-d${i}"><option value="">Department</option>${DEPTS.map(d=>`<option value="${d}" ${x.dept===d?'selected':''}>${tc(d)}</option>`).join('')}</select><input class="in" aria-label="Title" placeholder="Title" data-c="role" data-id="${p.id}" data-i="${i}" data-k="title" id="pr-t${i}" value="${esc(x.title)}"><button class="xb" aria-label="Remove role" data-a="roledel" data-id="${p.id}" data-i="${i}" id="pr-x${i}">✕</button>`:`<div class="ro">${esc(x.title)}</div>`}</div>`).join('')}</div>`;
 h+=sec('role',p.kind==='crew'?'Role':p.kind==='cast'?'Cast':'Day Player',`${cast?(p.sup?'Supporting':'Principal')+' · ':''}${esc(p.union||'Union Not Set')}`,r,1);
 if(p.kind==='crew'&&p.memo&&S.m!=='names')h+=`<div class="fact"><span class="g">Paperwork</span><span>Deal Memo</span>${memoT(p.memo)}${p.memo[1]?`<span>${md(p.memo[1])}</span>`:''}${lk('Open',S.nyu?'Production Book':'Releases','pMemo')}</div>`;
 if(C)h+=sec('contact','Contact',esc(p.cell)||'No Cell Yet',`<div class="g2">${F('Cell',inp(p,'cell'))}${F('Email',inp(p,'email'))}${cast?F('Agent / Manager',inp(p,'agent'),1):''}${F('Emergency Contact',inp(p,'emName','Name'))}${F('Relation',inp(p,'emRel'))}${F('Emergency Contact Cell',inp(p,'emCell'),1)}</div>`,1);
 if(p.minor)h+=sec('minor','Minor',esc(p.gName)||'Guardian Not Set',`<div class="g2">${F('Age',inp(p,'age'))}<span></span>${C?F('Parent / Guardian',inp(p,'gName','Name'))+F('Guardian Cell',inp(p,'gCell')):''}${F('On Set With Them',inp(p,'onset','Who Stays With Them'),1)}</div>`,1);
 if(cast){const L=p.av||[];h+=sec('av','Availability',L.length?L.length+(L.length===1?' Conflict':' Conflicts'):'Available Every Day',`${L.length?L.map((a,i)=>`<div class="avr"><b>${esc((AVK.find(k=>k[0]===a.k)||[,''])[1])}${a.t?' '+esc(a.t):''}${a.d?' · '+wd(a.d):''}${a.d2?' To '+wd(a.d2):''}</b>${a.n?`<span>${esc(a.n)}</span>`:''}${E?`<button class="lnk" data-a="avdel" data-id="${p.id}" data-i="${i}" id="avx-${i}">Remove</button>`:''}</div>`).join(''):`<div class="avr"><b>Available Every Day</b></div>`}
  ${E?`<div class="avadd"><select class="in" aria-label="Kind" id="avK" data-c="avk">${AVK.map(([k,l])=>`<option value="${k}" ${S.avk===k?'selected':''}>${l}</option>`).join('')}</select>${S.avk==='after'||S.avk==='before'?'<input class="in" aria-label="Time" id="avT" placeholder="6:00 PM">':''}<input class="in" type="date" aria-label="Date" id="avD">${S.avk==='only'?'<input class="in" type="date" aria-label="To" id="avD2">':''}<input class="in" aria-label="Note" id="avN" placeholder="Note"><button class="btn" data-a="avadd" data-id="${p.id}" id="avAdd">Add</button></div>`:''}`,1)}
 const stv=p.start==='addr'?(C?p.addr||'Address':'Home Address · Private'):p.hood;
 h+=sec('trv','Travel',`${esc(stv)||'Start Not Set'} · ${DRL[p.drives||'']}`,`<div class="f">Starts From${E?`<span class="sw sm" style="margin:4px 0 6px" role="group" aria-label="Starts from"><button class="${p.start!=='addr'?'on':''}" data-a="start" data-id="${p.id}" data-v="hood" id="stH">Neighborhood</button><button class="${p.start==='addr'?'on':''}" data-a="start" data-id="${p.id}" data-v="addr" id="stA">Address</button></span>`:''}${p.start==='addr'?(C?inp(p,'addr','Street Address'):`<div class="ro">Home Address · Private</div>`):inp(p,'hood','Neighborhood')}</div>${F('Driving',sel(p,'drives',DRIVE,{l:'Driving'}))}`,1);
 if(S.nyu)h+=sec('nyu','NYU',`${esc(p.nyuAff||'Affiliation Not Set')} · ${esc(p.nyuTr||'Training Not Set')}`,`<div class="g2">${F('NYU Affiliation',sel(p,'nyuAff',[['','Not Set'],'NYU Student','NYU Alumnus','Non-NYU'],{l:'NYU affiliation'}))}${F('NYU Safety Training',sel(p,'nyuTr',[['','Not Set'],'Completed','Incomplete','Non-NYU'],{l:'NYU safety training'}))}</div>`,0);
 h+=sec('notes','Notes',esc((p.notes||'').slice(0,34))||'None',`${F('Dietary, Allergies',E?`<textarea class="in" rows="2" data-c="set" data-id="${p.id}" data-k="notes" id="pf-notes">${esc(p.notes)}</textarea>`:`<div class="ro">${esc(p.notes)||'None'}</div>`,1)}${cast?F('Special Skills',inp(p,'skills'),1):''}`,0);
 if(cast){const sm=SIZES.filter(([k])=>(p.sz||{})[k]).map(([k,l])=>l+' '+p.sz[k]).join(' · ');h+=sec('sz','Sizes',esc(sm)||'None',`<div class="g2">${SIZES.map(([k,l])=>F(l,E?`<input class="in" data-c="sz" data-id="${p.id}" data-k="${k}" id="sz-${k}" value="${esc((p.sz||{})[k]||'')}">`:`<div class="ro">${esc((p.sz||{})[k])||'Not Set'}</div>`)).join('')}</div>`,0)}
 if(cast&&p.cast)h+=sec('cst','Casting',esc(p.cast[0]+' · '+p.cast[1]),`<dl class="kv"><dt>Booked</dt><dd>${esc(p.cast[0])}</dd><dt>Choice</dt><dd>${esc(p.cast[1])}</dd><dt>Rounds</dt><dd>${esc(p.cast[2])}</dd>${p.cast[3]?`<dt>Offer</dt><dd>${esc(p.cast[3])}</dd>`:''}</dl><div style="margin-top:8px">${lk('Open In Casting','Casting','pCast')}</div>`,0);
 const W=workDays(p);h+=sec('prod','On This Production',daysL(W),`${W.length?W.map(d=>`<div class="wd">${lk(`Day ${d} · ${wd(DAYS0[d])}`,p.kind==='crew'?'Call Sheets':'Schedule','wd-'+d)}</div>`).join(''):'<div class="ro">Not Scheduled</div>'}${p.kind==='crew'&&(p.off||[]).length?`<div class="sml" style="margin-top:6px">Off ${p.off.map(d=>'Day '+d).join(', ')}</div>`:''}`,0);
 h+=`</div>${E&&p.kind==='crew'?`<div class="pft"><button class="btn" data-a="pdel" data-id="${p.id}" id="pDel">Remove From This Production</button></div>`:''}`;
 return h}

// ---- Contact List
function contactRows(){const o=[];const C=castL().filter(p=>nameOf(p)),D=dpL().filter(p=>nameOf(p));
 if(C.length)o.push(['Cast',C.map(p=>[`${p.ck} · ${p.ch}`,p])]);if(D.length)o.push(['Day Players',D.map(p=>[p.role,p])]);if(S.bg.length)o.push(['Background',S.bg.map(b=>[b.role,{id:b.id,name:b.name,cell:b.cell,email:'',bg:1,minor:b.minor}])]);
 for(const d of deptsUsed()){const R=crewIn(d).filter(x=>nameOf(x.p));if(R.length)o.push([tc(d),R.map(x=>[x.r.title,x.p])])}return o}
function contactP(){const G=contactRows();if(!G.length)return empty('No One Yet',[['openRoster','Open Roster']]);
 let h=`<div class="lst cl ${cc()?'':'nc'}" role="table"><div class="hr" role="row"><span>Role</span><span>Name</span>${cc()?'<span>Cell</span><span>Email</span>':''}</div>`;
 for(const [g,R] of G){h+=`<div class="grp"><span class="g">${esc(g)}</span></div>`;h+=R.map(([a,p])=>`<div class="rw ${S.sel===p.id?'on':''}" role="row" id="cl-${String(p.id).replace(/\W/g,'')}"><span><b>${esc(a)}</b></span><span>${p.bg?`<button class="nml" data-a="home" data-h="Casting" id="cln-${p.id.replace(/\W/g,'')}">${esc(p.name)}<span class="lm">${LM}</span></button>`:`<button class="nml" data-a="pick" data-id="${p.id}" id="cln-${p.id.replace(/\W/g,'')}">${esc(nameOf(p))}<span class="lm">${LM}</span></button>`}${p.minor?' '+minorT:''}</span>${cc()?`<span>${esc(p.cell)}</span><span>${esc(p.email)||''}</span>`:''}</div>`).join('')}
 return h+`</div>`}
function printPage(){const G=contactRows();const bw=S.lk.bw;return `<div class="paper prp ${bw?'bw':''}"><div class="prh"><h1 class="g">Orchard Hours</h1><span>Contact List</span><span class="sp"></span><span>${wd(S.today)}</span></div><table><thead><tr><th>Role</th><th>Name</th>${cc()?'<th>Cell</th><th>Email</th>':''}</tr></thead><tbody>${G.map(([g,R])=>`<tr class="pg"><td colspan="${cc()?4:2}">${esc(g)}</td></tr>`+R.map(([a,p])=>`<tr><td>${esc(a)}</td><td>${esc(p.credit||nameOf(p))}</td>${cc()?`<td>${esc(p.cell)}</td><td>${esc(p.email)||''}</td>`:''}</tr>`).join('')).join('')}</tbody></table>${S.lk.credit?'<div class="crd">Clementine Films · The Grove</div>':''}</div>`}

// ---- Info Forms
const qList=k=>k==='aud'&&S.audSz?S.Q.aud.concat(S.Q.audSz):S.Q[k];
const IST=['Not Sent','Sent','Returned'];
function infoPeople(k){const o=[];if(k==='cast'){castL().filter(p=>nameOf(p)).forEach(p=>o.push({p,g:'Cast',as:p.ch}));dpL().filter(p=>nameOf(p)).forEach(p=>o.push({p,g:'Day Players',as:p.role}))}else{const seen=new Set();for(const d of deptsUsed())for(const x of crewIn(d))if(nameOf(x.p)&&!seen.has(x.p.id)){seen.add(x.p.id);o.push({p:x.p,g:tc(d),as:x.r.title})}}return o}
const stOf=id=>S.ist[id]||{st:1,on:'',wait:0,ans:null};
function info(){let h=`<div class="tabs" role="tablist">${[['cast','Cast'],['crew','Crew'],['aud','Audition']].map(([k,l])=>`<button role="tab" class="${S.ik===k?'on':''}" data-a="ik" data-v="${k}" id="ik-${k}">${l}</button>`).join('')}${S.ik!=='aud'?`<span class="sw" role="group" aria-label="View">${['Questions','Sent & Returned'].map(v=>`<button class="${S.iv===v?'on':''}" data-a="iv" data-v="${v}" id="iv-${v.replace(/\W/g,'')}">${v}</button>`).join('')}</span>`:''}</div>`;
 if(S.ik==='aud')h+=`<div class="audsw">${ed()?`<label class="ckl"><input type="checkbox" class="ck" data-c="audsz" id="audSz" ${S.audSz?'checked':''}>Sizes</label>`:''}${lk('Sent &amp; Returned','Casting','audCast')}</div>`;
 if(S.ik==='aud'||S.iv==='Questions')return h+questions();
 return h+sent()}
function questions(){const L=qList(S.ik),secs=[];L.forEach(q=>{if(!secs.includes(q.sec))secs.push(q.sec)});const E=ed();let h='';
 secs.forEach((s,si)=>{const R=L.filter(q=>q.sec===s),on=R.filter(q=>q.inc).length,fk=S.ik+':'+s,op=S.qf[fk]===undefined?si===0:S.qf[fk],sid=(S.ik+s).replace(/\W/g,'');
  h+=`<div class="qs"><button class="grp fb" data-a="qf" data-k="${esc(fk)}" data-d="${si===0?1:0}" id="qs-${sid}" aria-expanded="${op}"><span class="car">${op?'▾':'▸'}</span><span class="g">${esc(s)}</span><span class="cnt">${on===R.length?R.length:on+' Of '+R.length}</span></button>`;
  if(op){h+=`<div class="lst qt" role="table"><div class="hr" role="row"><span>Include</span><span>Question</span><span>Answer</span><span>Options</span><span>Required</span><span></span></div>`+R.map(q=>{const i=L.indexOf(q),ch=['Choose One','Choose Any'].includes(q.t),qid=sid+'-'+i;
    return `<div class="rw" role="row"><span>${E?`<input type="checkbox" class="ck" aria-label="Include" data-c="qset" data-i="${i}" data-k="inc" id="qi-${qid}" ${q.inc?'checked':''}>`:q.inc?'✓':''}</span><span>${E?`<input class="in qf" aria-label="Question" data-c="qset" data-i="${i}" data-k="f" id="qf-${qid}" value="${esc(q.f)}">`:`<b>${esc(q.f)}</b>`}</span><span>${E?`<select class="in" aria-label="Answer type" data-c="qset" data-i="${i}" data-k="t" id="qt-${qid}">${TYPES.map(t=>`<option ${q.t===t?'selected':''}>${t}</option>`).join('')}</select>`:esc(q.t)}</span><span>${ch?(E?`<input class="in" aria-label="Options" placeholder="Options, Separated By ;" data-c="qset" data-i="${i}" data-k="opt" id="qo-${qid}" value="${esc(q.opt)}">`:esc(q.opt)):''}</span><span>${E?`<input type="checkbox" class="ck" aria-label="Required" data-c="qset" data-i="${i}" data-k="req" id="qr-${qid}" ${q.req?'checked':''}>`:q.req?'Required':''}</span><span>${E?`<button class="xb" aria-label="Remove question" data-a="qdel" data-i="${i}" id="qx-${qid}">✕</button>`:''}</span></div>`}).join('')+(E?`<div class="rw add"><span></span><span class="full"><input class="in da" aria-label="Add a question to ${esc(s)}" placeholder="Add A Question…" data-sec="${esc(s)}" id="qa-${sid}"></span></div>`:'')+`</div>`}
  h+=`</div>`});
 if(E)h+=`<input class="in da" aria-label="New section" placeholder="+ Section" id="qsec" style="width:240px;margin-top:10px">`;return h}
function sent(){const L=infoPeople(S.ik);if(!L.length)return empty(S.ik==='cast'?'No Cast Named Yet':'No Crew Yet',[['openRoster','Open Roster']]);
 const n=x=>L.filter(o=>stOf(o.p.id).st===x).length,wt=L.filter(o=>stOf(o.p.id).wait).length;
 const rank=o=>{const s=stOf(o.p.id);return s.wait?0:s.st===1?1:s.st===2?2:3};const R=L.slice().sort((a,b)=>rank(a)-rank(b));
 let h=`<div class="fig"><span><b class="g">${L.length}</b>${S.ik==='cast'?'Cast':'Crew'}</span>${wt?`<span><b class="g">${wt}</b>To Review</span>`:''}<span><b class="g">${n(3)}</b>Returned</span><span><b class="g">${n(2)}</b>Sent</span><span><b class="g">${n(1)}</b>Not Sent</span></div>`;
 h+=`<div class="lst snt" role="table"><div class="hr" role="row"><span>Name</span><span>As</span><span>Group</span><span>Sent</span><span>Status</span><span></span></div>`+R.map(o=>{const s=stOf(o.p.id),id=o.p.id.replace(/\W/g,''),on=S.rv===o.p.id;
  return `<div class="rw ${on?'on':''}" role="row" id="sr-${id}"><span><button class="nml" data-a="openp" data-id="${o.p.id}" id="srn-${id}">${esc(nameOf(o.p))}<span class="lm">${LM}</span></button></span><span>${esc(o.as)}</span><span>${esc(o.g)}</span><span>${md(s.on)}</span><span>${ed()?`<select class="in stt s${s.st}" aria-label="Status" data-c="ist" data-id="${o.p.id}" id="ss-${id}">${IST.map((w,i)=>`<option value="${i+1}" ${s.st===i+1?'selected':''}>${w}</option>`).join('')}</select>`:`<span class="tag ${s.st===3?'ok':s.st===2?'y':'r'}">${IST[s.st-1]}</span>`}</span><span class="act">${s.wait?`<button class="btn s k" data-a="review" data-id="${o.p.id}" id="rv-${id}">Review ${s.wait} ${s.wait===1?'Answer':'Answers'}</button>`:s.ans?`<button class="btn s" data-a="review" data-id="${o.p.id}" id="rv-${id}">Answers</button>`:''}<button class="btn s" data-a="pdf" data-id="${o.p.id}" id="pdf-${id}">PDF</button>${ed()?`<button class="btn s" data-a="upload" data-id="${o.p.id}" id="up-${id}">Upload Filled PDF</button>`:''}</span></div>`}).join('')+`</div>`;return h}
function reviewPanel(id){const p=P_(id),s=stOf(id);if(!p||!s.ans)return '';const E=ed()&&s.wait;const curOf=k=>k==='pron'?p.pron:k==='credit'?p.credit:k==='email'?p.email:k==='notes'?p.notes:'';
 const CH=s.ans.filter(a=>a[2]&&curOf(a[2])!==a[1]),REST=s.ans.filter(a=>!CH.includes(a));
 let h=`<div class="h k2">${ph()?`<button class="mbk" data-a="rvclose" id="rvBack">‹ Info Forms</button>`:''}<div><h2>${esc(nameOf(p))}</h2><div class="x">Returned ${md(s.got||s.on)} · ${S.ik==='cast'?'Cast':'Crew'} Information Form</div></div><button class="cl" data-a="rvclose" aria-label="Close" id="rvX">✕</button></div><div class="pbd" data-sc="rv">`;
 if(CH.length&&E){h+=`<div class="rvh"><span>Field</span><span>They Sent</span><span>Roster Now</span></div>`+CH.map((a,i)=>{const u=(S.ru||{})[i]??1;return `<div class="rvr ${u?'use':''}"><b>${esc(a[0])}</b><span class="snt2">${esc(a[1])}</span><span class="now">${esc(curOf(a[2]))}</span><span class="sw sm" role="group" aria-label="${esc(a[0])}"><button class="${u?'on':''}" data-a="ruse" data-i="${i}" data-v="1" id="ru-${i}-1">Use This</button><button class="${u?'':'on'}" data-a="ruse" data-i="${i}" data-v="0" id="ru-${i}-0">Keep</button></span></div>`}).join('')+`<div class="rvb"><button class="btn" data-a="rall" id="rAll">Use All <span class="kb">⌘Return</span></button><span class="sp"></span><button class="btn" data-a="rskip" id="rSkip">Leave As Is</button><button class="btn k" data-a="rsave" id="rSave">Save</button></div>`}
 else if(!s.wait&&s.ans)h+=`<div class="fit" style="border-color:var(--green)">On The Roster</div>`;
 const op=S.rvo||!CH.length||!E;h+=`<section class="ps ${op?'op':''}"><button class="psh" data-a="rvo" id="rvOther"><span class="g">${CH.length&&E?'Other Answers':'Answers'}</span><span class="cv">${op?'':REST.length}</span><span class="car">${op?'▾':'▸'}</span></button>${op?`<div class="psb"><dl class="kv">${(CH.length&&E?REST:s.ans).map(a=>`<dt>${esc(a[0])}</dt><dd>${esc(a[1])}</dd>`).join('')}</dl></div>`:''}</section></div>`;return h}

// ---- windows
function modal(){const m=S.md,bx=$('mdl').firstElementChild;const on=m&&!['addm','prm','look'].includes(m.k);$('mdl').classList.toggle('on',!!on);if(!on){bx.innerHTML='';return}bx.className='bx'+(m.k==='prev'||m.k==='fprev'?' w':'');let h='';
 if(m.k==='fromdir'){const L=S.dir.filter(o=>S.tab==='crew'?!o.cast:true);const opts=(S.tab==='cast'?castL():S.tab==='dp'?dpL():[]).filter(p=>!nameOf(p));
  if(S.tab!=='crew'&&!opts.length){h=`<div class="mh"><h2>Add From People &amp; Vendors</h2><button class="cl" data-a="mx" id="mx" aria-label="Close">✕</button></div><p class="g" style="font-size:20px;margin:4px 0 12px">Every ${S.tab==='cast'?'Character':'Day Player Role'} Has An Actor</p><div class="mf" style="justify-content:flex-start">${lk('Recast In Casting','Casting','mCasting')}</div>`;bx.innerHTML=h;return}
  h=`<div class="mh"><h2>Add From People &amp; Vendors</h2><button class="cl" data-a="mx" id="mx" aria-label="Close">✕</button></div>${L.length?`<div class="dl">${L.map(o=>`<div class="dr"><label class="ckl"><input type="checkbox" class="ck" data-c="dpick" data-id="${o.id}" id="dk-${o.id}" ${m.pick[o.id]?'checked':''}><span><b>${esc(o.name)}</b><small>${esc(o.roles||(o.cast?'Cast'+(o.union?' · '+o.union:''):''))}</small></span></label>${S.tab!=='crew'?`<select class="in" aria-label="${S.tab==='cast'?'Character':'Role'}" data-c="das" data-id="${o.id}" id="da-${o.id}"><option value="">${S.tab==='cast'?'Character':'Role'}…</option>${opts.map(p=>{const usedBy=Object.entries(m.as).find(([k,v])=>v===p.id&&k!==o.id);const busy=usedBy;return `<option value="${p.id}" ${m.as[o.id]===p.id?'selected':''} ${busy?'disabled':''}>${esc(p.kind==='cast'?p.ck+' · '+p.ch:p.role)}${nameOf(p)?' · '+esc(nameOf(p)):''}</option>`}).join('')}</select>`:''}</div>`).join('')}</div>`:'<p class="g" style="font-size:19px">Everyone In People &amp; Vendors Is Already Here</p>'}<div class="mf"><button class="btn" data-a="mx" id="mCancel">Cancel</button><button class="btn k" data-a="dirgo" id="mAdd">Add</button></div>`}
 if(m.k==='paste'){const lines=(m.t||'').split('\n').map(l=>l.split(',').map(x=>x.trim())).filter(l=>l[0]);h=`<div class="mh"><h2>Paste A List</h2><button class="cl" data-a="mx" id="mx" aria-label="Close">✕</button></div><textarea class="in" rows="7" id="pasteT" data-i="paste" placeholder="Jo Kim, Gaffer, Electric&#10;Name, Title, Department">${esc(m.t||'')}</textarea>${lines.length?`<div class="pv">${lines.map(l=>`<div><b>${esc(l[0])}</b> · ${esc(l[1]||'No Title')}${l[2]?' · '+esc(tc(l[2])):''}</div>`).join('')}</div>`:''}<div class="mf"><button class="btn" data-a="mx" id="mCancel">Cancel</button><button class="btn k" data-a="pastego" id="mAdd">Add ${lines.length||''}</button></div>`}
 if(m.k==='keys')h=`<div class="mh"><h2>Keys</h2><button class="cl" data-a="mx" id="mx" aria-label="Close">✕</button></div><dl class="kv keys"><dt>↑ ↓</dt><dd>Move between people</dd><dt>Return · ⌘I</dt><dd>Open the person</dd><dt>Esc</dt><dd>Close the panel or window, back on the same row</dd><dt>Return In A Field</dt><dd>Save and move down</dd><dt>Tab · ⇧Tab</dt><dd>Save and move across</dd><dt>⌥↑ ⌥↓</dt><dd>Move the selected person, department or question</dd><dt>⌘Return</dt><dd>New person on Crew · a question below · use all answers in a review</dd><dt>⌘Delete</dt><dd>Remove the crew member or question, with Undo</dd><dt>/</dt><dd>Search</dd><dt>G Then R, C, L, I</dt><dd>Roster, Casting, Contact List, Info Forms</dd><dt>⌘Z</dt><dd>Undo</dd></dl>`;
 if(m.k==='prev')h=`<div class="mh"><h2>Contact List</h2><span class="sp"></span><label class="ckl"><input type="checkbox" class="ck" data-c="lkf" data-k="bw" id="pvBW" ${S.lk.bw?'checked':''}>Black &amp; White</label><label class="ckl"><input type="checkbox" class="ck" data-c="lkf" data-k="credit" id="pvCr" ${S.lk.credit?'checked':''}>Credit</label><button class="btn k" data-a="printgo" id="pvGo">Print</button><button class="cl" data-a="mx" id="mx" aria-label="Close">✕</button></div><div class="prw">${printPage()}</div>`;
 if(m.k==='fprev'){const L=qList(S.ik).filter(q=>q.inc),secs=[];L.forEach(q=>{if(!secs.includes(q.sec))secs.push(q.sec)});h=`<div class="mh"><h2>${S.ik==='aud'?'Audition Form':S.ik==='cast'?'Cast Information Form':'Crew Information Form'}</h2><span class="sp"></span><button class="btn" data-a="fdl" id="fpDl">Download Blank PDF</button><button class="cl" data-a="mx" id="mx" aria-label="Close">✕</button></div><div class="prw"><div class="paper fp" style="--th:${S.look.th}"><div class="fph"><h1 class="g">${S.ik==='aud'?'Audition Form':(S.ik==='cast'?'Cast':'Crew')+' Information Form'}</h1><span>Orchard Hours · Director: Max Reyes · Dec 18 – Dec 22</span></div>${secs.map(s=>`<h3>${esc(s)}</h3>${L.filter(q=>q.sec===s).map(q=>`<div class="fq"><span>${esc(q.f)}${q.req?' *':''}</span><i>${q.t==='Yes/No'?'☐ Yes &nbsp; ☐ No':['Choose One','Choose Any'].includes(q.t)?esc(q.opt.split(';').map(x=>'☐ '+x.trim()).join('   ')):''}</i></div>`).join('')}`).join('')}${S.look.mark?'<div class="crd">Clementine Films</div>':''}</div></div>`}
 bx.innerHTML=h}

// ---- draw
function main(){const ae=document.activeElement,fid=ae&&ae.id,ss=ae&&/INPUT|TEXTAREA/.test(ae.tagName)&&!['checkbox','date','color'].includes(ae.type)?[ae.selectionStart,ae.selectionEnd]:null,sc={};document.querySelectorAll('[data-sc]').forEach(e=>sc[e.dataset.sc]=[e.scrollTop,e.scrollLeft]);const mt=M.scrollTop;
 let body=S.pg==='Roster'?roster():S.pg==='Contact List'?contactP():S.pg==='Info Forms'?info():'';
 M.innerHTML=head()+body+(nr()?`<div class="phsee">${seeO('phsee')}</div>`:'');
 let dk='';if(S.pg==='Info Forms'&&S.rv)dk=reviewPanel(S.rv);else if(S.sel&&(S.pg==='Roster'||S.pg==='Contact List'))dk=panel(S.sel);
 K.innerHTML=dk;K.classList.toggle('on',!!dk);document.body.classList.toggle('pon',!!dk);
 document.querySelectorAll('[data-sc]').forEach(e=>{const v=sc[e.dataset.sc];if(v){e.scrollTop=v[0];e.scrollLeft=v[1]}});M.scrollTop=mt;
 if(fid){const e=$(fid);if(e&&e!==document.activeElement){e.focus({preventScroll:true});if(ss&&e.setSelectionRange)try{e.setSelectionRange(...ss)}catch(x){}}}
 side();modal()}

// ---- actions
const dropNew=()=>{if(S.newp&&S.P[S.newp]&&!nameOf(S.P[S.newp]))delete S.P[S.newp];S.newp=null};
const pick=id=>{dropNew();S.sel=id;S.cur=id;S.rv=null};
function rowOrder(){if(S.pg==='Contact List')return contactRows().flatMap(([g,R])=>R.map(x=>x[1])).filter(p=>!p.bg).map(p=>p.id);if(S.tab==='cast')return castL().filter(matches).map(p=>p.id);if(S.tab==='dp')return dpL().filter(matches).map(p=>p.id);if(S.tab==='crew'){const o=[];for(const d of deptsUsed())for(const x of crewIn(d))if(!o.includes(x.p.id)&&nameOf(x.p)&&matches(x.p))o.push(x.p.id);return o}return []}
function renum(id,to){const L=S.co,i=L.indexOf(id);if(i<0)return;to=Math.max(0,Math.min(L.length-1,to));L.splice(i,1);L.splice(to,0,id);L.forEach((k,j)=>{S.P[k].ck=String(j+1)})}
function moveCrew(id,d){const p=P_(id),r=(p.roles||[])[0];if(!r)return;const dep=r.dept||'OTHER',L=crewIn(dep),i=L.findIndex(x=>x.p.id===id);if(i<0)return;const j=i+d;if(j<0||j>=L.length)return;L.forEach((x,k)=>x.r.o=k);const a=L[i].r,b=L[j].r;[a.o,b.o]=[b.o,a.o]}
function moveDept(d,dir){const o=deptsUsed(),i=o.indexOf(d),j=i+dir;if(i<0||j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];S.dord=o}
const A={
 pg(e){S.pg=e.dataset.v==='Casting'?S.pg:e.dataset.v;if(e.dataset.v==='Casting'){toast('Casting has its own approved mock');return}S.sel=null;S.rv=null;S.md=null;S.q='';M.scrollTop=0;main()},
 toast(e){toast(e.dataset.t+' isn’t part of this mock')},tool(e){$('menu').classList.remove('on');toast(e.dataset.t+' opens')},stage(e){toast(e.dataset.t+' opens')},home(e){toast('Opens where it lives: '+e.dataset.h)},
 tab(e){S.tab=e.dataset.v;S.sel=null;S.md=null;M.scrollTop=0;main()},
 pick(e,ev){const t=ev&&ev.target;if(t&&t!==e&&t.closest('.lk,.grip'))return;pick(e.dataset.id);S.dsel=null;main()},
 close(){dropNew();S.cur=S.sel;S.sel=null;main()},
 pf(e){const k=e.dataset.k,d=+e.dataset.d;S.pf[k]=!(S.pf[k]===undefined?d:S.pf[k]);main()},
 sup(e){doEd('Cast Type Changed',()=>{P_(e.dataset.id).sup=+e.dataset.v})},
 start(e){doEd('Starts From Changed',()=>{P_(e.dataset.id).start=e.dataset.v})},
 photo(e){if(!ed()){toast('Picture opens full size');return}const p=P_(e.dataset.id);if(p.photo){toast('Choose a new picture');return}doEd('Picture Added',()=>{p.photo=1})},
 unphoto(e){doEd('Picture Removed',()=>{P_(e.dataset.id).photo=0})},
 roleadd(e){doEd('Role Added',()=>{P_(e.dataset.id).roles.push({dept:'',title:'',o:99})})},
 alsocrew(e){doEd('Also On The Crew',()=>{P_(e.dataset.id).roles=[{dept:'',title:'',o:99}]})},
 roledel(e){doEd('Role Removed',()=>{const p=P_(e.dataset.id);p.roles.splice(+e.dataset.i,1)})},
 avadd(e){const p=P_(e.dataset.id),k=$('avK').value,d=$('avD').value;if(!d){$('avD').focus();toast('Pick a date');return}doEd('Conflict Added',()=>{p.av=(p.av||[]).concat([{k,t:$('avT')?$('avT').value:'',d,d2:$('avD2')?$('avD2').value:'',n:$('avN').value}])})},
 avdel(e){doEd('Conflict Removed',()=>{P_(e.dataset.id).av.splice(+e.dataset.i,1)})},
 pdel(e){const id=e.dataset.id;doEd(nameOf(P_(id))+' Removed',()=>{delete S.P[id];S.sel=null})},
 addm(){S.md=S.md&&S.md.k==='addm'?null:{k:'addm'};main()},
 newp(){const id='pp~n'+Date.now()%1e6;S.P[id]={id,kind:'crew',name:'',roles:[{dept:'',title:'',o:99}],union:'',book:'',cell:'',email:'',hood:'',drives:'',start:'hood',pref:'',pron:'',credit:'',emName:'',emRel:'',emCell:'',minor:0,notes:'',nyuAff:'',nyuTr:'',off:[],memo:['Not sent','']};S.tab='crew';S.sel=id;S.newp=id;S.md=null;main();const n=$('pName');if(n)n.focus()},
 fromdir(){if(S.tab==='bg')S.tab='cast';S.md={k:'fromdir',pick:{},as:{}};main()},
 paste(){S.tab='crew';S.md={k:'paste',t:''};main();$('pasteT').focus()},
 mx(){S.md=null;main()},
 dirgo(){const m=S.md,ids=Object.keys(m.pick).filter(k=>m.pick[k]);if(!ids.length){toast('Tick who to add');return}if(S.tab!=='crew'&&ids.some(k=>!m.as[k])){toast(S.tab==='cast'?'Pick a character for each':'Pick a role for each');return}
  doEd(ids.length+' Added',()=>{for(const k of ids){const o=S.dir.find(x=>x.id===k);if(S.tab==='crew'){const id='pp~v'+k;const [t]=(o.roles||'').split(' · ');S.P[id]={id,kind:'crew',name:o.name,roles:[{dept:'',title:t||'',o:99}],union:'',book:'',cell:'',email:'',hood:'',drives:'',start:'hood',pv:1,memo:['Not sent',''],off:[]}}else{const p=P_(m.as[k]);p.name=o.name;p.union=o.union||p.union;p.pv=1}S.dir=S.dir.filter(x=>x.id!==k)}S.md=null})},
 pastego(){const lines=(S.md.t||'').split('\n').map(l=>l.split(',').map(x=>x.trim())).filter(l=>l[0]);if(!lines.length){$('pasteT').focus();return}doEd(lines.length+' Added',()=>{lines.forEach((l,i)=>{const id='pp~p'+Date.now()%1e6+i;const d=(l[2]||'').toUpperCase();S.P[id]={id,kind:'crew',name:l[0],roles:[{dept:DEPTS.includes(d)?d:d,title:l[1]||'',o:99}],union:'',book:'',cell:'',email:'',hood:'',drives:'',start:'hood',memo:['Not sent',''],off:[]};if(d&&!S.dord.includes(d))S.dord.push(d)});S.md=null})},
 keys(){S.md={k:'keys'};main()},
 prm(){S.md=S.md&&S.md.k==='prm'?null:{k:'prm'};main()},prev(){S.md={k:'prev'};main()},printgo(){S.md=null;main();toast('Sent to print')},
 openRoster(){S.pg='Roster';S.sel=null;main()},sdOpen(){toast('Opens Script Desk')},sceneData(){toast('Opens the Schedule’s Scene Data')},
 dsel(e,ev){if(ev&&ev.target.closest('.grip'))return;S.dsel=S.dsel===e.dataset.v?null:e.dataset.v;main()},
 ik(e){S.ik=e.dataset.v;S.rv=null;S.md=null;M.scrollTop=0;main()},iv(e){S.iv=e.dataset.v;S.rv=null;main()},
 qf(e){const k=e.dataset.k,d=+e.dataset.d;S.qf[k]=!(S.qf[k]===undefined?!!d:S.qf[k]);main()},
 qdel(e){const i=+e.dataset.i;doEd('Question Removed',()=>{const L=qList(S.ik),q=L[i];['aud','audSz','cast','crew'].forEach(k=>{const j=S.Q[k].indexOf(q);if(j>=0)S.Q[k].splice(j,1)})})},
 fprev(){S.md={k:'fprev'};main()},fdl(){toast('Blank '+(S.ik==='aud'?'audition form':S.ik+' information form')+' downloaded')},lookm(){S.md=S.md&&S.md.k==='look'?null:{k:'look'};main()},
 openp(e){S.pg='Roster';const p=P_(e.dataset.id);S.tab=p.kind==='cast'?'cast':p.kind==='dp'?'dp':'crew';pick(e.dataset.id);main()},
 pdf(e){const id=e.dataset.id,s=stOf(id);toast(nameOf(P_(id))+'’s form downloaded, filled in with what’s known');if(ed()&&s.st===1)doEd('Marked Sent',()=>{S.ist[id]=Object.assign(stOf(id),{st:2,on:S.today})})},
 upload(e){const id=e.dataset.id;doEd('Form Returned',()=>{const s=stOf(id);const ans=RET0.map(a=>a.slice());S.ist[id]=Object.assign(s,{st:3,on:s.on||S.today,got:S.today,ans,wait:ans.filter(a=>a[2]).length});S.rv=id;S.ru={};S.rvo=0})},
 review(e){S.rv=e.dataset.id;S.ru={};S.rvo=0;main()},rvclose(){S.rv=null;main()},rvo(){S.rvo=!S.rvo;main()},
 ruse(e){S.ru=S.ru||{};S.ru[e.dataset.i]=+e.dataset.v;main()},
 rall(){S.ru={};applyRv()},rsave(){applyRv()},rskip(){const id=S.rv;doEd('Left As Is',()=>{S.ist[id].wait=0;S.rv=null})}};
function applyRv(){const id=S.rv,s=stOf(id),p=P_(id);const map={pron:'pron',credit:'credit',email:'email',notes:'notes'};const cur=k=>p[k]||'';const CH=s.ans.filter(a=>a[2]&&cur(a[2])!==a[1]);doEd('Answers Saved',()=>{CH.forEach((a,i)=>{if(((S.ru||{})[i]??1)===1)P_(id)[map[a[2]]]=a[1]});S.ist[id].wait=0;S.rv=null})}
const C={see(e){S=fresh(e.value);H=[];$('uB').style.borderStyle='dashed';M.scrollTop=0;main()},page(e){A.pg({dataset:{v:e.value}})},
 set(e){const{id,k}=e.dataset;const p=P_(id);if(!p)return;doEd('Saved',()=>{p[k]=e.value;if(k==='name'&&S.newp===id&&e.value.trim())S.newp=null})},
 ckset(e){const id=e.dataset.id,n=parseInt(e.value,10);if(!n){main();return}doEd('Cast ID Changed',()=>renum(id,n-1))},
 role(e){const{id,i,k}=e.dataset;doEd('Role Changed',()=>{const r=P_(id).roles[+i];r[k]=e.value;if(k==='dept'&&e.value&&!S.dord.includes(e.value))S.dord.push(e.value)})},
 minor(e){const id=e.dataset.id;doEd(e.checked?'Marked Under 18':'Marked 18 Or Over',()=>{P_(id).minor=e.checked?1:0;if(e.checked)S.pf.minor=true})},
 sz(e){const{id,k}=e.dataset;doEd('Size Saved',()=>{const p=P_(id);p.sz=Object.assign({},p.sz||{},{[k]:e.value})})},
 avk(e){S.avk=e.value;main()},
 dpick(e){S.md.pick[e.dataset.id]=e.checked;modal()},das(e){S.md.as[e.dataset.id]=e.value;if(e.value)S.md.pick[e.dataset.id]=true;modal()},
 lkf(e){S.lk[e.dataset.k]=e.checked?1:0;main()},
 th(e){let v=e.value.trim().toLowerCase();if(!v.startsWith('#'))v='#'+v;if(/^#[0-9a-f]{6}$/.test(v))doEd('Theme Color Changed',()=>{S.look.th=v});else main()},mark(e){doEd(e.checked?'Mark On':'Mark Off',()=>{S.look.mark=e.checked?1:0})},
 audsz(e){doEd(e.checked?'Sizes On':'Sizes Off',()=>{S.audSz=e.checked?1:0})},
 qset(e){const i=+e.dataset.i,k=e.dataset.k;doEd('Question Saved',()=>{const q=qList(S.ik)[i];q[k]=e.type==='checkbox'?e.checked:e.value})},
 ist(e){const id=e.dataset.id;doEd('Status Changed',()=>{const s=stOf(id);S.ist[id]=Object.assign(s,{st:+e.value,on:+e.value>1&&!s.on?S.today:s.on})})}};
const I={q(e){S.q=e.value;main()},paste(e){S.md.t=e.value;const L=$('pasteT'),ss=[L.selectionStart,L.selectionEnd];modal();const n=$('pasteT');n.focus();n.setSelectionRange(...ss)}};
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))$('menu').classList.remove('on');if(S.md&&['addm','prm','look'].includes(S.md.k)&&!e.target.closest('.mw')){S.md=null;main()}const x=e.target.closest('[data-a]');if(!x||x.disabled)return;if(x.tagName==='A')e.preventDefault();const f=A[x.dataset.a];if(f)f(x,e)});
document.addEventListener('change',e=>{const x=e.target.closest('[data-c]');if(x&&C[x.dataset.c])C[x.dataset.c](x)});
document.addEventListener('input',e=>{const x=e.target.closest('[data-i]');if(x&&I[x.dataset.i])I[x.dataset.i](x)});
document.addEventListener('keydown',e=>{const t=e.target,typing=/INPUT|TEXTAREA|SELECT/.test(t.tagName);
 if(t.id&&t.id.startsWith('qa-')&&e.key==='Enter'&&t.value.trim()){const sec=t.dataset.sec,v=t.value.trim(),id=t.id;doEd('Question Added',()=>{const L=S.ik==='aud'&&S.Q.audSz.some(q=>q.sec===sec)?S.Q.audSz:S.Q[S.ik];let j=-1;L.forEach((q,i)=>{if(q.sec===sec)j=i});L.splice(j+1,0,{sec,f:v,t:'Short Text',req:false,opt:'',inc:true})});const n=$(id);if(n)n.focus();return}
 if(t.id==='qsec'&&e.key==='Enter'&&t.value.trim()){const v=tc(t.value.trim());doEd('Section Added',()=>{S.Q[S.ik].push({sec:v,f:'',t:'Short Text',req:false,opt:'',inc:true});S.qf[S.ik+':'+v]=true});return}
 if(e.key==='Escape'){if(S.md){S.md=null;main();return}if(S.rv){S.rv=null;main();return}if(S.sel){dropNew();S.cur=S.sel;S.sel=null;main();return}if(S.dsel){S.dsel=null;main();return}}
 if((e.metaKey||e.ctrlKey)&&e.key==='z'&&!typing){e.preventDefault();undo();return}
 // Info Forms questions: the data entry keys (K14, K45, K46, K47)
 if(t.dataset&&t.dataset.c==='qset'&&t.dataset.k&&S.pg==='Info Forms'&&ed()){const i=+t.dataset.i,k=t.dataset.k,L=qList(S.ik),q=L[i];
  const col=t.id.split('-')[0],sameSec=L.map((x,j)=>[x,j]).filter(([x])=>x.sec===q.sec).map(([,j])=>j),pos=sameSec.indexOf(i);
  const go=j=>{const sid=(S.ik+q.sec).replace(/\W/g,'');const n=$(col+'-'+sid+'-'+j);if(n){n.focus();if(n.select&&n.type!=='checkbox')n.select()}};
  if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();if(t.tagName==='INPUT'&&t.type!=='checkbox'&&t.value!==q[k])C.qset(t);doEd('Question Added',()=>{const LL=S.ik==='aud'&&S.Q.audSz.includes(q)?S.Q.audSz:S.Q[S.ik];LL.splice(LL.indexOf(q)+1,0,{sec:q.sec,f:'',t:'Short Text',req:false,opt:'',inc:true})});const sid=(S.ik+q.sec).replace(/\W/g,'');const n=$('qf-'+sid+'-'+(i+1));if(n)n.focus();return}
  if(e.key==='Enter'&&t.tagName==='INPUT'&&t.type!=='checkbox'){e.preventDefault();if(t.value!==String(q[k]))C.qset(t);const nx=sameSec[pos+1];if(nx!=null)go(nx);else{const a2=$('qa-'+(S.ik+q.sec).replace(/\W/g,''));if(a2)a2.focus()}return}
  if((e.key==='Backspace'||e.key==='Delete')&&(e.metaKey||e.ctrlKey)){e.preventDefault();doEd('Question Removed',()=>{['aud','audSz','cast','crew'].forEach(kk=>{const j=S.Q[kk].indexOf(q);if(j>=0)S.Q[kk].splice(j,1)})});return}
  if(e.altKey&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();const to=sameSec[pos+(e.key==='ArrowUp'?-1:1)];if(to==null)return;doEd('Question Moved',()=>{const LL=S.ik==='aud'&&S.Q.audSz.includes(q)?S.Q.audSz:S.Q[S.ik],o=L[to],a1=LL.indexOf(q),b1=LL.indexOf(o);if(a1<0||b1<0)return;[LL[a1],LL[b1]]=[LL[b1],LL[a1]]});go(to);return}}
 // the person panel: Return saves and moves to the next field (K14)
 if(e.key==='Enter'&&!e.metaKey&&t.tagName==='INPUT'&&t.type!=='checkbox'&&t.closest('#dk')&&t.dataset.c){e.preventDefault();const id=t.id;t.dispatchEvent(new Event('change',{bubbles:true}));const L=[...K.querySelectorAll('input:not([type=checkbox]):not([type=date]),select,textarea')].filter(x=>x.getClientRects().length);const now=$(id),j=L.indexOf(now);const nx=j>=0?L[j+1]:null;if(nx)nx.focus();return}
 if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&S.rv&&stOf(S.rv).wait){e.preventDefault();A.rall();return}
 if(typing||S.md)return;
 if(e.key==='/'){const q=$('q');if(q){e.preventDefault();q.focus()}return}
 if(e.key==='g'&&!e.metaKey&&!e.altKey){S.gk=Date.now();return}
 if(S.gk&&Date.now()-S.gk<1500&&/^[rcli]$/.test(e.key)){S.gk=0;const v={r:'Roster',c:'Casting',l:'Contact List',i:'Info Forms'}[e.key];A.pg({dataset:{v}});return}
 if(S.pg==='Roster'&&ed()){
  if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&S.tab==='crew'){e.preventDefault();A.newp();return}
  const cid=S.sel||S.cur,cp=cid&&P_(cid);
  if((e.metaKey||e.ctrlKey)&&(e.key==='Backspace'||e.key==='Delete')&&cp&&cp.kind==='crew'){e.preventDefault();doEd(nameOf(cp)+' Removed',()=>{delete S.P[cid];S.sel=null;S.cur=null});return}}
 if((e.metaKey||e.ctrlKey)&&e.key==='i'&&S.pg==='Roster'&&S.cur&&!S.sel){e.preventDefault();pick(S.cur);main();return}
 if(S.pg==='Roster'&&e.altKey&&(e.key==='ArrowUp'||e.key==='ArrowDown')&&ed()){e.preventDefault();const d=e.key==='ArrowUp'?-1:1;
  if(S.dsel){doEd('Department Moved',()=>moveDept(S.dsel,d));return}const p=P_(S.sel||S.cur);if(!p)return;
  if(p.kind==='cast'){doEd('Cast ID Changed',()=>renum(p.id,S.co.indexOf(p.id)+d));return}if(p.kind==='crew'){doEd('Moved',()=>moveCrew(p.id,d));return}return}
 if((e.key==='ArrowUp'||e.key==='ArrowDown')&&(S.pg==='Roster'||(S.pg==='Contact List'&&S.sel))){const L=rowOrder();if(!L.length)return;const c=S.sel||S.cur,i=L.indexOf(c);const j=i<0?0:i+(e.key==='ArrowUp'?-1:1);if(j>=0&&j<L.length){e.preventDefault();if(S.sel)pick(L[j]);else S.cur=L[j];main();const r=document.querySelector('.rw.on,.rw.cur');if(r)r.scrollIntoView({block:'nearest'})}return}
 if(e.key==='Enter'&&!S.sel&&S.pg==='Roster'){const L=rowOrder();const c=S.cur&&L.includes(S.cur)?S.cur:L[0];if(c){pick(c);main()}}});
// drag: people within their list, departments among themselves (desktop)
let DG=null;document.addEventListener('dragstart',e=>{const r=e.target.closest('[data-dp],[data-dd]');if(!r)return;DG=r.dataset.dp?{p:r.dataset.dp}:{d:r.dataset.dd};e.dataTransfer.setData('text/plain','x')});
document.addEventListener('dragover',e=>{if(DG&&e.target.closest('.rw,.band'))e.preventDefault()});
document.addEventListener('drop',e=>{const t=e.target.closest('.rw,.band');if(!DG||!t)return;e.preventDefault();const g=DG;DG=null;
 if(g.d&&t.dataset.dd&&t.dataset.dd!==g.d){doEd('Department Moved',()=>{const o=deptsUsed().filter(x=>x!==g.d);o.splice(o.indexOf(t.dataset.dd),0,g.d);S.dord=o});return}
 if(g.p&&t.dataset.dp&&t.dataset.dp!==g.p){const a=P_(g.p),b=P_(t.dataset.dp);if(a.kind==='cast'&&b.kind==='cast'){doEd('Cast ID Changed',()=>renum(a.id,S.co.indexOf(b.id)));return}
  if(a.kind==='crew'){doEd('Moved',()=>{const r=a.roles[0];r.dept=(b.roles[+t.dataset.di||0]||{}).dept||r.dept;const L=crewIn(r.dept);const tgt=L.findIndex(x=>x.p.id===b.id);const rest=L.filter(x=>x.p.id!==a.id);rest.splice(tgt,0,{p:a,r});rest.forEach((x,k)=>x.r.o=k)})}}
 else if(g.p&&t.dataset.dd){const a=P_(g.p);if(a.kind==='crew')doEd('Moved',()=>{a.roles[0].dept=t.dataset.dd;a.roles[0].o=-1})}});
$('uB').onclick=undo;$('un').lastElementChild.onclick=undo;addEventListener('resize',()=>main());
main();
