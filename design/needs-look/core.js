const $=i=>document.getElementById(i),M=$('mn'),K=$('dk'),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IC=%%ICONS%%;
const ph=()=>innerWidth<=900,nr=()=>innerWidth<=1100,cl=o=>JSON.parse(JSON.stringify(o));
const LM='<svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.600"><path d="M5 7a2.500 2.500 0 0 0 3.500 0l2-2a2.500 2.500 0 0 0-3.500-3.500l-.8.8M7 5a2.500 2.500 0 0 0-3.500 0l-2 2A2.500 2.500 0 0 0 5 10.500l.8-.8"/></svg>';
const LOCK='<svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.500"><rect x="2" y="5.500" width="8" height="5"/><path d="M4 5.500V4a2 2 0 0 1 4 0v1.500"/></svg>';
const MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],pad=n=>String(n).padStart(2,'0');
const dt=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null},isoD=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const md=s=>{const d=dt(s);return d?MO[d.getMonth()]+' '+d.getDate():''},wd=s=>{const d=dt(s);return d?d.toLocaleDateString('en-US',{weekday:'short'})+', '+md(s):''},dy=s=>{const d=dt(s);return d?md(s)+', '+d.getFullYear():''};
const addD=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return isoD(d)},biz2=s=>{let n=0;while(n<2){s=addD(s,1);const w=dt(s).getDay();if(w&&w!==6)n++}return s};
const money=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),sgn=n=>(n>0?'+':'')+money(n);
const num=v=>{const n=parseFloat(String(v??'').replace(/[$,\s]/g,''));return isNaN(n)?null:Math.round(n*100)/100},r2=n=>Math.round(n*100)/100;
const ttl=s=>GroveHouse.ttl(String(s||'')).replace(/\bW\//g,'w/');

const DEPTS=['Props','Set Dressing','Wardrobe','Hair & Makeup','Expendables','Set Operations','Craft Service & Catering','Vehicles'],GDEPTS=['Camera','Grip','Electric','Sound','SFX','Video Village'];
const SRC=[['buy','Buy'],['rent','Rent'],['bar','Buy and Return'],['borrow','Borrow'],['owned','Owned']],SW=Object.fromEntries(SRC);
const LAD={buy:['Needed','Sourced','Ordered','In Hand','Kept'],rent:['Needed','Sourced','Booked','Picked Up','Returned'],bar:['Needed','Sourced','Ordered','In Hand','Returned'],borrow:['Needed','Asked','Confirmed','In Hand','Given Back'],owned:['Needed','Sourced','Ordered','In Hand','Kept']};
const ACCT={'Props':['2506','2505'],'Set Dressing':['2414','2415'],'Wardrobe':['3314','3313'],'Hair & Makeup':['3410','3416'],'Expendables':['2713','2713'],'Set Operations':['3298','3298'],'Craft Service & Catering':['3207','3207'],'Vehicles':['3606','3606'],'Camera':['2613','2611'],'Electric':['2713','2710'],'Grip':['2815','2811'],'Sound':['2910','2907'],'SFX':['3008','3008'],'Video Village':['2614','2614']};
const CARDS=['Production Card','Petty Cash','Arsh Dhillon · Owed Back'],DROPF=['Rehearsal','Audition','Scouting','Test Shoot','Pick-Up','Class Exercise'];
const PAGES=['Needs','By Day','To Do','Returns','Gear'];
const TODAY=D0.today;

// ---- state. "See This Mock As" picks one of five people or productions
const SEE=[['s','The Sample'],['lead',''],['view',''],['out','Not an NYU Production'],['blank','A Blank Production']];
const pp=id=>D0.ppl.find(p=>p.id===id),who=id=>(pp(id)||{}).n||'';
SEE[1][1]=who(D0.asLead[0])+' · '+D0.asLead[1]+' Lead';SEE[2][1]=who(D0.asView)+' · View Only';
function fresh(m){const bl=m==='blank';
 return {lp:bl?[]:[['Aputure 300X',2,'Electric'],['Quasar Q20 Tube',4,'Electric'],['Duvetyne, 12 x 12',1,'Grip']],m,nyu:m!=='out',pg:'Needs',N:bl?[]:cl(D0.needs),sug:bl?[]:cl(D0.sug),sugIg:[],lead:bl?{}:cl(D0.lead),eq:bl?[]:D0.eq.map((e,i)=>({id:'e'+i,n:e[0],q:e[1],d:e[2],days:e[3],ok:i<3})),match:bl?{}:cl(D0.match),eqIg:bl?{}:Object.fromEntries(D0.ign.map(x=>[x,1])),
  sch:bl||m==='out'?null:cl(D0.school),drop:bl||m==='out'?[]:cl(D0.drop),cert:{},flt:'All',q:'',sel:null,cur:null,day:null,by:'Department',tb:'Person',rf:'Still Out',gt:'Gear',sq:'',fo:{},dn:{},ord:null,md:null,hist:[],it:'Changes',iv:'work',day0:bl?[]:D0.days,now:bl?0:D0.now,cap:bl?null:D0.cap,pr:{who:'',days:null,ph:0,bw:0,mk:0},kit:{},seq:100}}
let S=fresh('s'),H=[];
const DAYS=()=>S.day0,isoOf=d=>(DAYS().find(x=>x.n===d)||{}).iso||'';
const ed=()=>S.m!=='view',seeM=()=>S.m!=='view'&&S.m!=='lead',myDept=()=>S.m==='lead'?D0.asLead[1]:null,can=dept=>ed()&&(!myDept()||myDept()===dept),sees=n=>!myDept()||n.dept===myDept();
const N=()=>S.N.filter(sees),get=id=>S.N.find(n=>n.id===id);

let T0;function say(t,un){const u=$('un');u.firstElementChild.textContent=t;u.lastElementChild.style.display=un?'':'none';u.classList.add('on');clearTimeout(T0);T0=setTimeout(()=>u.classList.remove('on'),un?5000:2200)}
const toast=t=>say(t,0);
function undo(){const b=H.pop();if(!b)return;const pg=S.pg;S=JSON.parse(b);S.md=null;S.pg=pg;draw();say('Undone',H.length)}
// one step of Undo for everything f changes
const act=(msg,f)=>{const b=JSON.stringify(S);f();if(JSON.stringify(S)!==b){H.push(b);if(H.length>60)H.shift();if(msg)say(msg,1)}draw()};

// ---- a need: scenes, days, steps, money
const scDay=s=>{const d=DAYS().find(x=>x.sc.includes(String(s)));return d?d.n:null};
const scs=n=>String(n.sc||'').split(/[,;]\s*/).map(s=>s.trim()).filter(Boolean);
function pdays(t){t=String(t||'').trim().toLowerCase();const ks=DAYS().map(d=>d.n);if(!t)return [];if(t==='all')return ks;const o=new Set();for(const p of t.split(/[,;]+/)){const m=p.match(/(\d+)\s*[-–]\s*(\d+)/);if(m){for(let i=+m[1];i<=+m[2];i++)if(ks.includes(i))o.add(i)}else if(ks.includes(parseInt(p,10)))o.add(parseInt(p,10))}return [...o].sort((a,b)=>a-b)}
const eqOf=n=>n.gear&&n.gk?S.eq.find(e=>e.n===n.gk):null;
function daysOf(n){const o=new Set(pdays(n.days));scs(n).forEach(s=>{const d=scDay(s);if(d)o.add(d)});if(!o.size&&eqOf(n))pdays(eqOf(n).days).forEach(d=>o.add(d));return [...o].sort((a,b)=>a-b)}
const runs=a=>{const o=[];for(let i=0;i<a.length;i++){let j=i;while(j+1<a.length&&a[j+1]===a[j]+1)j++;o.push(j>i+1?a[i]+'–'+a[j]:j>i?a[i]+', '+a[j]:''+a[i]);i=j}return o.join(', ')};
const dayW=a=>a.length?`Day${a.length>1?'s':''} ${runs(a)}`:'No Day Yet';
const first=n=>{const d=daysOf(n);return d.length?isoOf(d[0]):''},last=n=>{const d=daysOf(n);return d.length?isoOf(d.at(-1)):''};
const st=n=>n.cut?0:n.st,words=n=>n.meal?LAD[n.src].slice(0,4).concat('Served'):LAD[n.src],step=n=>n.cut?'Cut':words(n)[n.st-1],qn=n=>Math.max(1,+n.q||1);
const back=n=>['rent','bar','borrow'].includes(n.src)&&!n.cut&&(n.src!=='bar'||qn(n)-(+n.keep||0)>0),over=n=>n.cut||n.st===5;
const retD=n=>n.ret||(last(n)?addD(last(n),1):''),puD=n=>n.pu||first(n);
const free=n=>n.src==='borrow'||n.src==='owned';
const tot=n=>n.each!=null?r2(n.each*qn(n)):n.est??null,eaOf=n=>n.each!=null?n.each:n.est!=null?r2(n.est/qn(n)):null;
const base=n=>n.paid??tot(n),keptS=n=>n.src!=='bar'||n.st!==5?1:Math.min(qn(n),+n.keep||0)/qn(n);
const cost=n=>n.cut||free(n)?0:base(n)==null?null:r2(base(n)*keptS(n)),refund=n=>n.src!=='bar'||base(n)==null?null:r2(base(n)*(qn(n)-Math.min(qn(n),+n.keep||0))/qn(n));
const budA=n=>n.cut||free(n)?0:tot(n)==null?null:r2(tot(n)*keptS(n));
const acct=n=>n.acct||(ACCT[n.dept]||ACCT.Props)[n.src==='rent'?1:0],acctT=a=>D0.acct[a]||a;
// paid at one price, priced differently since (BD53)
const owed=n=>{if(n.src!=='rent'||n.cut||n.paid==null||tot(n)==null)return 0;return r2(tot(n)-n.paid-(n.pay2||0))};
const verb3={buy:'Order',bar:'Order',rent:'Book',borrow:'Ask',owned:'Find'};
// problems, in short red words
function probs(n){const L=[];if(n.cut)return L;const s=n.st,f=daysOf(n)[0],fi=first(n);if(s<4&&fi&&fi<=TODAY)L.push('Late for Day '+f);else if(s<3&&n.by&&n.by<TODAY)L.push(`${verb3[n.src]} By Was ${md(n.by)}`);
 if(s<5&&!n.own)L.push('No Owner');if(seeM()&&s<5&&!free(n)&&tot(n)==null)L.push('Unpriced');if(s===4&&back(n)&&n.ret&&n.ret<TODAY)L.push('Return Was Due '+md(n.ret));
 if(seeM()&&s===5&&n.src==='bar'&&!n.refIn&&refund(n))L.push('Refund Not In');const o=seeM()&&(n.ig||{}).o!==tot(n)?owed(n):0;if(o)L.push(`${money(Math.abs(o))} ${o>0?'Owed':'Overpaid'}`);return L}
const certV=n=>n.src==='rent'&&n.from&&!n.cut&&n.st<5&&n.dept!=='Vehicles'&&!S.cert[n.from],agr=n=>S.nyu&&n.src==='borrow'&&n.from&&!n.cut&&n.st<5&&(n.gear||['Props','Set Dressing'].includes(n.dept));
// what changed since: in the script, on Equipment, or on the day's call. k names it, w says it
function diffs(n){const L=[];if(over(n))return L;const ig=n.ig||{},add=(k,want,more,few,gone)=>{const d=want-qn(n);if(!d)return;const flag=d<0&&n.st>=3;L.push({k,want,ig:ig[k]===want,w:want===0?gone:d>0?`${d} ${more}`:`${-d} ${few}`,yes:flag?'':want===0?'Remove':'Update',no:d>0?'Ignore':'Keep'})};
 if(n.el&&n.scq!=null&&n.scq!==n.elq)add('s',n.scq,'More in the Script','Fewer in the Script','No Longer in the Script');
 if(n.meal&&n.called!=null&&n.st>=3)add('h',n.called,'More Called','Fewer Called','');
 const e=eqOf(n);if(e&&!n.sp)add('e',Math.max(0,e.q-school(e)-S.N.filter(x=>x!==n&&!x.cut&&x.gk===e.n).reduce((a,x)=>a+qn(x),0)),'More on Equipment','Fewer on Equipment','No Longer on Equipment');
 if(n.gkGone)L.push({k:'g',w:'Equipment Line Deleted',yes:n.st>=3?'':'Remove',no:'Keep'});return L}
const live=n=>diffs(n).filter(d=>!d.ig);
const gone=n=>!!(n.sp&&n.gone&&!n.cut&&n.st<3);

// ---- gear: what the crew needs, what covers it, what's short
const xk=t=>String(t||'').toLowerCase().replace(/[^a-z0-9.]+/g,' ').trim(),kq=c=>{const m=/^(\d+)\s*x\s+(.*)$/i.exec(c);return m?[+m[1],m[2]]:[1,c]};
function schoolM(e){const it=(S.sch||{}).items||[],m=S.match[e.n];if(m==='none')return {q:0};if(m){const [nm,ix]=m.split('#'),x=it.find(i=>i.n===nm);if(x)return ix==null?{q:x.q,n:x.n}:{q:kq(x.kit[ix]||'')[0]*x.q,n:x.kit[ix]}}
 let q=0,nm='';for(const i of it){if(xk(i.n)===xk(e.n)){q+=i.q;nm=i.n}else for(const c of i.kit||[]){const [k,t]=kq(c);if(xk(t)===xk(e.n)){q+=k*i.q;nm=i.n}}}return {q,n:nm}}
const school=e=>schoolM(e).q;
// one row for each Equipment line, and one for each piece of gear that is only here
function gearRows(){const R=[];for(const e of S.eq){if(myDept()&&myDept()!==e.d)continue;const ns=S.N.filter(n=>n.gear&&!n.cut&&!gone(n)&&n.gk===e.n),sq=Math.min(e.q,school(e)),got=ns.filter(n=>n.st>=4).reduce((a,n)=>a+qn(n),0);R.push({id:'eq:'+e.n,e,ns,n:ns[0],nm:e.n,d:e.d,need:e.q,sq,short:Math.max(0,e.q-sq-got),open:Math.max(0,e.q-sq-ns.reduce((a,n)=>a+qn(n),0))})}
 for(const n of N().filter(n=>n.gear&&!gone(n)&&!eqOf(n)))R.push({id:n.id,ns:[n],n,nm:n.n,d:n.dept,need:qn(n),sq:0,short:n.cut||n.st>=4?0:qn(n),open:0});return R}
const isIg=r=>r.e&&!r.ns.length&&S.eqIg[r.e.n]!=null&&(S.eqIg[r.e.n]===1||r.short<=S.eqIg[r.e.n]);
const weight=()=>{if(!S.sch)return 0;let s=0;for(const d of new Set(S.sch.items.map(i=>i.d)))s+=S.sch.tot[d]??S.sch.items.filter(i=>i.d===d&&i.wt!=null).reduce((a,i)=>a+i.wt*i.q,0);return r2(s)},holds=()=>S.N.filter(n=>n.dept==='Vehicles'&&!n.cut).reduce((a,n)=>a+(+n.cap||0)*qn(n),0);

// ---- what's waiting in the Budget's Incoming
const sigOf=n=>({a:acct(n),amt:budA(n),cut:n.cut?1:0});
const wasOf=n=>n.bud||null;
const seed=()=>{for(const n of S.N)if(n.bud===undefined){n.bud=n.was?Object.assign({cut:0},n.was):n.fresh||free(n)?null:sigOf(n);delete n.was;delete n.fresh}};seed();
function incL(){if(!seeM())return [];const L=[];for(const n of S.N){if(gone(n))continue;const w=wasOf(n),s=sigOf(n);if(!w&&(n.cut||free(n)))continue;if(w&&w.a===s.a&&w.amt===s.amt&&w.cut===s.cut)continue;if(n.den===JSON.stringify(s))continue;L.push({n,w,s,eff:r2((s.amt||0)-((w&&w.amt)||0))})}return L}

// ---- errands
function tasks(){const L=[];for(const n of N()){if(n.cut||gone(n))continue;const s=n.st;if(s<3)L.push({n,when:n.by||first(n),v:n.src==='rent'?'Book':n.src==='borrow'?(s===1?'Ask For':'Confirm'):n.src==='owned'?'Find':'Order',who:n.own,to:3,at:n.from||''});
  else if(s===3)L.push({n,when:puD(n),v:n.src==='rent'?'Pick Up':n.src==='borrow'?'Collect':'Get',who:n.brings||n.own,to:4,at:n.from||''});else if(s===4&&back(n))L.push({n,when:retD(n),v:n.src==='borrow'?'Give Back':'Return',who:n.retWho||n.own,to:5,at:n.from||'',back:1})}
 if(S.sch&&!myDept()){if(!S.sch.got)L.push({sch:'got',when:S.sch.out,v:'Pick Up',who:S.sch.who,at:'NYU Production Center'});else if(!S.sch.ret)L.push({sch:'ret',when:S.sch.back,v:'Return',who:S.sch.who,at:'NYU Production Center',back:1})}
 return L.sort((a,b)=>(a.when||'9')<(b.when||'9')?-1:(a.when||'9')>(b.when||'9')?1:0)}
const wrapD=()=>DAYS().length?DAYS().at(-1).iso:'';
