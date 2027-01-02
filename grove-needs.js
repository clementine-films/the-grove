/* The Grove · Production & Set Needs (designed Dec 8, mocks 44–48).
   A need is the thing; its money lives elsewhere, nothing typed twice.
     nd~id   one need (area 'needs'): n name, q qty, dept, src (buy / rent / bar = buy and return / borrow / owned), st 1–5,
             cut, own / brings / retWho (a person id from People), from, by / pu / ret (ISO dates: get it by, pick up, return by),
             keep (kept out of a buy-and-return), el (Schedule element it follows) or sc / days typed by hand, ready {day:true},
             gear (lives on the Gear page), gk (the Sequencer Equipment line it covers), note, retAt.
     sens nd~id (k 'money'): est, acct, paid, card, ex (ledger id), refIn, bud / den (what the budget accepted / denied).
     needs   settings: lead {dept:[person ids]}, ign {element id:1}, school {id,out,back,got,ret,items}, drop [], gign {gear id:1}.
             G2 (Dec 25), a line a linked Shot Plot plan asked for: sp {k its key, p plan, id, ex:1 an expendable, su [its setups],
             n the plan's name, q the plan's count as last seen, ow, ed:1 = changed here, tq:1 = its count was, ad:1 = it was here before the plan asked, bk when it was booked,
             ok:1 = the plan has heard it's booked, gone:1 = no longer on the plan, waits under Needs Review} · u Sheet or Roll.
   Scenes and days come from the Schedule (they move when it moves). Estimates reach the budget through its Incoming
   (GroveNeeds.incHTML); a buy that reaches Ordered posts to the Expenses ledger. Prices and the budget link show only to
   people who can see money. A person who leads departments sees and edits those; everyone else with access sees all. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const DEPTS=['Props','Set Dressing','Wardrobe','Hair & Makeup','Expendables','Set Operations','Craft Service & Catering','Vehicles'];
  // GS69 (Jan 1): gear sits under the Sequencer's own departments. Lighting and Grip & Electric are NYU's headings and stay inside School Gear
  // (NYU); a need or a lead saved under them before is read as Electric or Grip (gd), and written so the next time it changes.
  const GDEPTS=['Camera','Grip','Electric','Sound','SFX','Video Village'],NYU=['Camera','Lighting','Grip & Electric','Sound','SFX','Video Village'];
  const GWAS={'Lighting':'Electric','Grip & Electric':'Grip'},gd=d=>GWAS[d]||d;
  const SDMAP={'Props':'Props','Set dressing':'Set Dressing','Wardrobe':'Wardrobe','Makeup & hair':'Hair & Makeup','Vehicles':'Vehicles'};
  // Script Desk's Special equipment and Special effects tags (high-speed camera, car mount, rain towers…, Dec 16) are needs too:
  // camera and rig items go to Gear, effects to Set Operations
  const SDX={'Special equipment':n=>/camera|housing|lens|high-speed|monitor/i.test(n)?['Camera',1]:/light|hmi|led/i.test(n)?['Electric',1]:['Grip',1],'Special effects':()=>['Set Operations',0]};
  const sdDept=x=>SDMAP[x.cat]?[SDMAP[x.cat],0]:SDX[x.cat]?SDX[x.cat](x.name):null;
  const SRC=[['buy','Buy'],['rent','Rent'],['bar','Buy and return'],['borrow','Borrow'],['owned','Owned']];
  const SW=Object.fromEntries(SRC);
  const LAD={buy:['Needed','Sourced','Ordered','In Hand','Kept'],rent:['Needed','Sourced','Booked','Picked Up','Returned'],bar:['Needed','Sourced','Ordered','In Hand','Returned'],borrow:['Needed','Asked','Confirmed','In Hand','Given Back'],owned:['Needed','Sourced','Ordered','In Hand','Kept']};
  // a meal: one the + Need window made by headcount (meal: its name), or one typed for a single day by its name
  const isMeal=n=>!!n.meal||n.dept==='Craft Service & Catering'&&(n.src||'buy')==='buy'&&/^(breakfast|lunch|dinner|supper|second meal|walking meal)\b/i.test(String(n.n||'').trim())&&/^\d+$/.test(String(n.days||'').trim());
  const words=n=>isMeal(n)?LAD[n.src||'buy'].slice(0,4).concat('Served'):LAD[n.src||'buy'];
  // where a need lands in the budget (Koster codes): [purchase, rental]. Editable on each need.
  const ACCT={'Props':['2506','2505'],'Set Dressing':['2414','2415'],'Wardrobe':['3314','3313'],'Hair & Makeup':['3410','3416'],'Expendables':['2713','2713'],'Set Operations':['3298','3298'],'Craft Service & Catering':['3207','3207'],'Vehicles':['3606','3606'],
    'Camera':['2613','2611'],'Electric':['2713','2710'],'Grip':['2815','2811'],'Sound':['2910','2907'],'SFX':['3008','3008'],'Video Village':['2614','2614']};
  const BACK=s=>s==='rent'||s==='bar'||s==='borrow';
  const kitOpen=new Set();let filt='All',q='',sel=null,day=null,todoBy='Person',retF='Still Out',dayBy='Department';const open=new Map();

  // ---------- helpers
  const e=t=>esc(t);
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const pad=n=>String(n).padStart(2,'0');
  const today=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
  const md=s=>{if(!s)return '';if(s===today())return 'Today';const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-US',{month:'short',day:'numeric'})};
  const addD=(s,n)=>{const [y,m,d]=s.split('-').map(Number);const x=new Date(y,m-1,d);x.setDate(x.getDate()+n);return `${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}`};
  const money=n=>Number(n).toLocaleString('en-US',{style:'currency',currency:'USD'});
  const num=v=>{if(v===''||v==null)return null;const n=parseFloat(String(v).replace(/[$,\s]/g,''));return isNaN(n)?null:Math.round(n*100)/100};
  const dayKeys=()=>typeof DAYS==='undefined'?[]:Object.keys(DAYS).map(Number).sort((a,b)=>a-b);
  const isoOf=d=>(DAYS[d]&&DAYS[d].iso)||'';
  const isNYU=()=>{try{return GroveShell.isNYU()}catch(x){return false}};
  const lvl=()=>{const h=H();return h?h.level('needs'):'n'};
  const canEdit=()=>['e','o'].includes(lvl());
  const seeMoney=()=>{const h=H();return !!h&&h.sensCan('money','v')};
  const editMoney=()=>{const h=H();return !!h&&h.sensCan('money','e')};
  const cfg=()=>{const h=H();const r=h&&h.get('needs');const c=Object.assign({lead:{},ign:{},gign:{},glink:{},drop:[]},r&&r.d?JSON.parse(JSON.stringify(r.d)):{});for(const k in GWAS)if(c.lead[k]){const a=GWAS[k];if(!(c.lead[a]||[]).length)c.lead[a]=c.lead[k];delete c.lead[k]}return c};
  const putCfg=c=>{const h=H();if(h&&canEdit())h.put('needs',{t:'needs',ar:'needs',w:['needs'],d:c})};
  function needs(){const h=H();if(!h)return [];const out=[];for(const [id,r] of h.records)if(r&&!r.x&&r.t==='nd'&&r.d)out.push(relink(Object.assign({},r.d,{id})));return out.sort((a,b)=>(a.at||0)-(b.at||0))}
  const get=id=>{const h=H();const r=h&&h.get(id);return r&&r.d?relink(Object.assign({},r.d,{id})):null};
  // the script's elements get new ids when they're made again (a breakdown opened but never saved): the need keeps its own by name
  const byName=GroveCache.once(()=>{const o={};if(typeof EL!=='undefined')for(const k in EL){const d=sdDept(EL[k]);if(d)o[d[0]+'|'+String(EL[k].name||'').trim().toLowerCase()]=k}return o});
  function relink(n){n.dept=gd(n.dept);if(n.el&&typeof EL!=='undefined'&&!EL[n.el]){const k=byName()[n.dept+'|'+String(n.n||'').trim().toLowerCase()];if(k)n.el=k}
    // BD59: a day's meal is named by its day, and until it's ordered it is for whoever is called
    if(n.meal){const d=parseDays(n.days)[0];if(d){if(n.n===n.meal||/ · Day \d+$/.test(n.n))n.n=`${n.meal} · Day ${d}`;if(n.auto&&!n.cut&&(+n.st||1)<3){const c=called(d);if(c)n.q=c}}}return n}
  // how many are called on a shoot day: the call sheet's crew and cast, counted as the DPR counts its meals
  const callN=GroveCache.once(()=>({}));
  function called(d){const o=callN();if(d in o)return o[d];let c=0;try{const M=window.GroveCall&&GroveCall.model&&GroveCall.model(d);if(M)c=M.crew.filter(x=>!x.off).length+new Set(M.cast.concat(M.dps||[]).map(x=>x.id)).size}catch(x){}return o[d]=c}
  /* GS68: a new quantity keeps the price of each and moves the total. est is always the total, for eq of them (a record from before
     has none: it was for q0, how many there were when the quantity first changed, else for what it says now); ea is the price of each
     once it is known, never rounded. Anyone who can change how many may, without money: whoever reads the price works it out. */
  const mny=id=>{const h=H();const m=(seeMoney()&&h.sens(id))||{};const t=num(m.est);if(t==null)return m;const n=get(id);if(!n)return m;const qn0=Math.max(1,+n.q||1),b=+m.eq||+n.q0||qn0;if(b===qn0)return m;const ea=m.ea!=null?+m.ea:t/b;return Object.assign({},m,{est:Math.round(ea*qn0*100)/100,eq:qn0,ea})};
  function put(n){const h=H();const d=Object.assign({},n);delete d.id;
    // how many the script called for when this need last agreed with it (BD64)
    if(d.el&&d.elq==null&&typeof EL!=='undefined'&&EL[d.el])d.elq=+EL[d.el].qty||1;
    {const r=h.get(n.id),q0=r&&r.d&&!r.x?Math.max(1,+r.d.q||1):0;if(q0&&d.q0==null&&q0!==Math.max(1,+d.q||1))d.q0=q0}h.put(n.id,{t:'nd',ar:'needs',w:['needs'],d});freeSoon()}
  function putM(id,m){const h=H();if(editMoney())h.sensPut(id,'money',m)}
  // what costs nothing goes into the budget in the same step as the change that made it so, and one Undo takes back both
  let freeT=0;function freeSoon(){clearTimeout(freeT);freeT=setTimeout(()=>{try{addFree()}catch(x){console.error(x)}},0)}

  // people
  const ppl=()=>{try{return GrovePeople.all().filter(p=>p.kind==='crew')}catch(x){return []}};
  const pOf=id=>{if(!id)return null;try{return GrovePeople.get(id)}catch(x){return null}};
  const who=id=>{const p=pOf(id);if(!p)return '';const r=(p.roles||[])[0];return p.name||(r&&r.title)||''};
  const whoLong=id=>{const p=pOf(id);if(!p)return '';const r=(p.roles||[])[0];return r&&r.title?`${r.title} · ${p.name||''}`:(p.name||'')};
  // the person record that is me (matched by name on the member list), and the departments I lead
  function myLead(){const h=H();if(!h||h.isOwner())return null;const m=h.member()||{};const nm=String(h.fullName?h.fullName(m.n||m.name||''):(m.n||m.name||'')).trim().toLowerCase();if(!nm)return null;
    const me=ppl().find(p=>String(p.name||'').trim().toLowerCase()===nm);if(!me)return null;const L=cfg().lead;const mine=Object.keys(L).filter(d=>(L[d]||[]).includes(me.id));return mine.length?mine:null}
  const sees=n=>{const L=myLead();return !L||L.includes(n.dept)};
  // BD55 / BD56: a department lead changes only their own departments, on Needs, Gear and Add All alike
  const canDept=dept=>{const L=myLead();return !L||L.includes(dept)};
  const itDept=it=>it&&GDEPTS.includes(it.dept)?it.dept:'Camera';
  const leadOf=dept=>(cfg().lead[dept]||[])[0]||'';

  // scenes and days: from the Schedule when the need follows an element, typed otherwise
  function scenesOf(n){if(n.el&&typeof EL!=='undefined'&&EL[n.el])return elScenes(n.el).sort((a,b)=>parseFloat(a)-parseFloat(b));
    if(onPlan(n)&&!String(n.sc||'').trim()&&!String(n.days||'').trim())return planScenes(n);
    return scNums(n.sc).filter(x=>x&&typeof S!=='undefined'&&S[x])}
  // a line from a plan is needed where its setups are, until scenes or days are typed
  const onPlan=n=>!!(n&&n.sp&&!n.sp.gone);const gone=n=>!!(n&&n.sp&&n.sp.gone&&!n.cut&&st(n)<3);
  const suScenes=GroveCache.once(()=>{const o={};if(window.GroveSPI)for(const l of GroveSPI.links())for(const {sc,su} of GroveSPI.setups(l.id)){const k=GroveSPI.sceneOf(l.id,sc).k;if(k!=null)o[l.id+'~'+su.id]=String(k)}return o});
  const planScenes=n=>[...new Set((n.sp.su||[]).map(s=>suScenes()[n.sp.p+'~'+s]).filter(Boolean))].sort((a,b)=>parseFloat(a)-parseFloat(b));
  function parseDays(t){const ks=dayKeys();t=String(t||'').trim().toLowerCase();if(!t)return [];if(t==='all')return ks;const out=new Set();
    for(const part of t.split(/[,;]+/)){const m=part.match(/(\d+)\s*[-–]\s*(\d+)/);if(m){for(let d=+m[1];d<=+m[2];d++)if(ks.includes(d))out.add(d)}else{const d=parseInt(part,10);if(ks.includes(d))out.add(d)}}
    return [...out].sort((a,b)=>a-b)}
  function daysOf(n){const sc=scenesOf(n);const out=new Set(parseDays(n.days));if(typeof BOARD!=='undefined')for(const s of sc){const d=dayOf(dayBoard(),s);if(d)out.add(+d)}if(!out.size)for(const d of gearDays(n))out.add(d);return [...out].sort((a,b)=>a-b)}
  // 1.8 home 10: sourced gear with no days typed is on the shoot days its Equipment line is used (Equipment holds only on-set days)
  function gearDays(n){if(!n||!n.gear||!n.gk||typeof DAYS==='undefined'||!window.eqOn)return [];const it=lineOf(n.gk);if(!it)return [];
    return Object.keys(DAYS).map(Number).filter(d=>{try{return eqOn(it,d)>0}catch(x){return false}}).sort((a,b)=>a-b)}
  // pickup and return: worked out from those days (dashed) until typed (solid)
  const puAuto=n=>firstIso(n),retAuto=n=>{const l=lastIso(n);return l?addD(l,1):''};
  function runs(a){const out=[];for(let i=0;i<a.length;i++){let j=i;while(j+1<a.length&&a[j+1]===a[j]+1)j++;out.push(j>i+1?`${a[i]}–${a[j]}`:j>i?`${a[i]}, ${a[j]}`:`${a[i]}`);i=j}return out.join(', ')}
  function needed(n){const d=daysOf(n),sc=scenesOf(n);const a=d.length?`Day${d.length>1?'s':''} ${runs(d)}`:'';const b=sc.length?`Sc ${sc.join(', ')}`:'';return [a,b].filter(Boolean).join(' · ')}
  const firstIso=n=>{const d=daysOf(n);return d.length?isoOf(d[0]):''};
  const lastIso=n=>{const d=daysOf(n);return d.length?isoOf(d[d.length-1]):''};
  const st=n=>n.cut?0:Math.max(1,Math.min(5,+n.st||1));
  const returns=n=>BACK(n.src)&&!n.cut&&(n.src!=='bar'||(+n.q||1)-(+n.keep||0)>0);

  /* money on a need. What was paid has one home, the ledger: a need has one purchase entry, one vendor payment and one refund there,
     each with the need's id (nd), found here (BD43, BD77). An entry made before that is found by the id the need kept. */
  const X0=()=>{const h=H();return Object.assign({cards:[],ex:[],vp:[],dpr:{},ok:{}},JSON.parse(JSON.stringify((h&&h.sens('bbx'))||{})))};
  const bare=id=>String(id||'').replace(/^dpr:/,'');
  const ledger=GroveCache.once(()=>{const m={ex:{},ref:{},vp:{},id:{},vid:{},p2:{},cards:[]};if(!seeMoney()||!window.GroveBBX)return m;try{const x=GroveBBX.X();m.cards=x.cards;for(const r of GroveBBX.every(x)){m.id[bare(r.id)]=r;if(r.nd)(r.ret?m.ref:m.ex)[r.nd]=(r.ret?m.ref:m.ex)[r.nd]||r}for(const v of x.vp){m.vid[v.id]=v;if(v.nd2)(m.p2[v.nd2]=m.p2[v.nd2]||[]).push(v);if(v.nd)m.vp[v.nd]=m.vp[v.nd]||v}}catch(z){console.error(z)}return m});
  const vpOf=(id,m)=>{const L=ledger();return L.vp[id]||(m&&m.vp&&L.vid[m.vp])||null};
  function exOf(id,m){const L=ledger();const r=L.ex[id]||(m&&m.ex&&L.id[bare(m.ex)]);if(r)return r;const v=vpOf(id,m);return v&&v.paid&&L.id[bare(v.paid)]||null}
  function refOf(id,m,n){const L=ledger();if(L.ref[id])return L.ref[id];if(!m||!m.refIn||m.refL)return null;const d=(n||get(id)||{}).n+' · refund';return Object.values(L.id).find(r=>r.ret&&!r.nd&&r.desc===d)||null}
  // Paid: the ledger's amount; blank once that entry is deleted; what was typed on the need before it had one
  function paidOf(id,m){m=m||mny(id);const r=exOf(id,m);if(r)return r.est?null:num(r.amt);return m.ex||m.vp?null:num(m.paid)}
  const refIn=(n,m)=>refOf(n.id,m,n)?true:!!(m.refIn&&!m.refL&&!Object.values(ledger().id).some(r=>r.nd===n.id&&r.ret));
  function refund(n,m){if(n.src!=='bar')return null;const base=paidOf(n.id,m)??num(m.est);if(base==null)return null;const qn=Math.max(1,+n.q||1),k=Math.min(qn,Math.max(0,+n.keep||0));return Math.round(base*(qn-k)/qn*100)/100}
  // BD61: what it costs: all of it while it's out, only what was kept once the rest has gone back
  const keptShare=n=>{if(n.src!=='bar'||st(n)!==5)return 1;const qn=Math.max(1,+n.q||1);return Math.min(qn,Math.max(0,+n.keep||0))/qn};
  function cost(n,m){const base=paidOf(n.id,m)??num(m.est);if(n.cut||n.src==='borrow'||n.src==='owned')return 0;if(base==null)return null;return Math.round((base*keptShare(n)+(n.src==='rent'?pay2(n.id):0))*100)/100}
  const after=(n,m)=>{const base=paidOf(n.id,m)??num(m.est);return n.cut||base==null?0:Math.round((base-(refund(n,m)||0))*100)/100};
  // BD53: what a rental owes (or was overpaid) once its price changes after it's paid. What's added to pay it is a second vendor payment (nd2)
  const pay2=id=>(ledger().p2[id]||[]).reduce((s,v)=>s+(num(v.amt)||0),0);
  function owed(n){if(n.src!=='rent'||n.cut||!seeMoney()||!vpDiff(n))return 0;const m=mny(n.id),p=paidOf(n.id,m);return p==null?0:Math.round((num(m.est)-p-pay2(n.id))*100)/100}
  // what the budget should hold for it
  const budAmt=(n,m)=>n.cut||n.src==='borrow'||n.src==='owned'?0:num(m.est)==null?'':Math.round(num(m.est)*keptShare(n)*100)/100;
  const acctFor=n=>{const a=ACCT[n.dept]||ACCT.Props;return n.src==='rent'?a[1]:a[0]};
  

  // every account in the budget's chart, by category
  // the site's one account picker (grove-budget.js): grouped by department, searchable as you type
  function acctSel(id,cur,em){return GroveBB.acctPick(cur,`(v=>GroveNeeds.setM('${id}','acct',v))`,em)}
  // BD53: a rental paid at one price and priced differently since (the estimate it was paid on is kept on the payment)
  function vpDiff(n){const m=mny(n.id),v=vpOf(n.id,m);return !!(v&&v.paid&&v.nd&&num(m.est)!=null&&num(v.on)!=null&&num(v.on)!==num(m.est))}
  // what the breakdown says now against what this need was made for. Anything already ordered or booked is only flagged
  function elDiff(n){const x=elRaw(n);return x&&!x.gone&&n.igs===x.q?null:x}
  function elRaw(n){if(!n.el||n.cut||n.elq==null||typeof EL==='undefined'||!Object.keys(EL).length)return null;const x=EL[n.el];if(!x||!elScenes(n.el).length)return {gone:1,flag:st(n)>=3};
    const q0=+x.qty||1;if(q0===+n.elq||q0===(+n.q||1))return null;const d=q0-(+n.q||1);return {d,q:q0,flag:d<0&&st(n)>=3}}
  // ---------- Needs
  // kept by its name too: an element not saved yet gets a new id each time the script is read
  const igd=(c,x)=>Object.keys(c.ign).filter(k=>k===x.id||c.ign[k]&&c.ign[k].n&&c.ign[k].c===x.cat&&gkey(c.ign[k].n)===gkey(x.name))[0];
  function sugg(){if(typeof EL==='undefined')return [];const c=cfg();const N=needs();const linked=new Set(N.map(n=>n.el).filter(Boolean));const have=new Set(N.map(n=>n.dept+'|'+gkey(n.n)));
    return Object.values(EL).filter(x=>sdDept(x)&&!linked.has(x.id)&&!igd(c,x)&&!have.has(sdDept(x)[0]+'|'+gkey(x.name))&&elScenes(x.id).length)}
  // ---------- By Day
  function curDay(){const ks=dayKeys();if(day&&ks.includes(day))return day;const t=today();const up=ks.find(d=>isoOf(d)>=t);return up||ks[ks.length-1]||null}
  function onDay(d){return needs().filter(n=>!n.cut&&!gone(n)&&sees(n)&&daysOf(n).includes(d))}
  function dayInfo(d){let loc='',scs=[];try{const E=dayE();scs=((E.L[d]||{}).rows||[]).filter(r=>r.t==='STRIP').map(r=>r.sc);loc=[...new Set(scs.map(sc=>(S[sc]||{}).loc).filter(Boolean))].join(' · ')}catch(x){}
    return {loc,scs}}
  // the day's needs in the grouping picked on the page (the page and its printout share this)
  function dayGroups(d,N,I){const scOn=n=>scenesOf(n).filter(x=>+dayOf(dayBoard(),x)===d);
    return dayBy==='Scene'?I.scs.map(sc=>['Sc '+sc+((S[sc]||{}).set?' · '+S[sc].set:''),N.filter(n=>scOn(n).includes(String(sc)))]).concat([['All Day',N.filter(n=>!scOn(n).length)]])
      :dayBy==='Person'?[...new Set(N.map(n=>n.brings||n.own||''))].map(p=>[p?who(p):'No One Yet',N.filter(n=>(n.brings||n.own||'')===p)])
      :DEPTS.concat(GDEPTS).map(dp=>[dp,N.filter(n=>n.dept===dp)])}
  // the Set Needs print: which days, everyone or one person (their list groups by where they're getting it), grouped as on the page
  let pDays=null,pWho='';
  const prOn=()=>{const ks=dayKeys();const L=(pDays||[]).filter(d=>ks.includes(d));return L.length?L:[curDay()].filter(Boolean)};
  const bringer=n=>n.brings||n.own||'',taker=n=>n.retWho||n.own||n.brings||'';
  const where=n=>String(n.from||'').trim()||{owned:'Already Have',buy:'To Buy',borrow:'To Borrow',rent:'To Rent',bar:'To Buy And Return'}[n.src||'buy'];
  const info=w=>{const v=GroveHouse.vendor(w);if(v)return [v.addr,v.phone].filter(Boolean).join(' · ');const o=(typeof LOCS!=='undefined'&&LOCS[w])||null;if(!o)return '';const ow=window.GroveOwner?GroveOwner.of(o):{};return [o.address,ow.n,ow.p].filter(Boolean).join(' · ')};
  // To Do and Returns print for everyone (the master list) or for one person
  const pF={todo:'',ret:''};
  const group=(L,f)=>{const m=new Map();L.forEach(x=>{const k=f(x);if(!m.has(k))m.set(k,[]);m.get(k).push(x)});return [...m]};
  // things going back print on Returns, never here
  const doing=()=>tasks().filter(x=>!x.back);
  function todoSrc(){const Hs=GroveHouse,me=pF.todo,t=today();const L=doing().filter(x=>!me||x.who===me);const late=x=>x.when&&x.when<t;
    const line=x=>({v:Hs.cap(x.verb),q:x.n?x.n.q||1:1,n:x.n?x.n.n||'Untitled':Hs.cap(x.label),note:x.n?String(x.n.note||'').trim():'',at:x.where?Hs.cap(x.where):'',who:who(x.who),due:late(x)?x.when:''});
    const place=x=>x.n?where(x.n):x.where;const secs=[];
    const put=(title,R,over)=>{if(!R.length)return;const G=me?group(R,place):over?group(R,x=>x.when):[['',R]];secs.push({t:title,groups:G.map(([k,r])=>({g:me?Hs.cap(k):over?Hs.wd(k):'',info:me?info(k):'',r:r.map(line)}))})};
    put('Overdue',L.filter(late),true);group(L.filter(x=>x.when&&!late(x)),x=>x.when).forEach(([d,r])=>put(d===t?'Today · '+Hs.wd(d):Hs.wd(d),r));put('No Date Yet',L.filter(x=>!x.when));
    return {h:Hs.todo({who:me?who(me):'',now:t,secs}),sel:[['td','To Do']],opt:{bw:!!wmCfgB().bw,prep:''},file:groveFile('To Do'+(me?' '+who(me):''))}}
  function outNow(){const c=cfg();const L=needs().filter(n=>returns(n)&&st(n)>=3&&st(n)<5&&sees(n)).map(n=>({d:n.ret||retAuto(n),p:String(n.from||'').trim(),q:n.src==='bar'?Math.max(1,(+n.q||1)-(+n.keep||0)):+n.q||1,n:n.n||'Untitled',lost:String(n.lost||'').trim(),who:n.retWho||n.own}));
    if(isNYU()&&c.school&&(c.school.items||[]).length&&c.school.got&&!c.school.ret&&!myLead())L.push({d:c.school.back||'',p:'NYU Production Center',q:1,n:'School Gear',lost:'',who:c.school.who||''});
    return L.sort((a,b)=>(a.d||'9999').localeCompare(b.d||'9999')||(a.p||'~').localeCompare(b.p||'~'))}
  function retSrc(){const Hs=GroveHouse,me=pF.ret;const L=outNow().filter(x=>!me||x.who===me);const ds=L.map(x=>x.d).filter(Boolean);
    const days=group(L,x=>x.d).map(([d,R])=>({t:d?'Return By '+Hs.wd(d):'No Date Yet',stops:group(R,x=>x.p).map(([p,r])=>({g:p?Hs.cap(p):'No Place Yet',info:p?info(p):'',r:r.map(x=>({q:x.q,n:x.n,lost:x.lost,who:who(x.who)||'No One Yet'}))}))}));
    return {h:Hs.returns({who:me?who(me):'',range:ds.length?ds[0]===ds.at(-1)?Hs.md(ds[0]):Hs.md(ds[0])+' – '+(ds[0].slice(0,7)===ds.at(-1).slice(0,7)?+ds.at(-1).slice(8):Hs.md(ds.at(-1))):'',days}),sel:[['rt','Returns']],opt:{bw:!!wmCfgB().bw,prep:''},file:groveFile('Returns'+(me?' '+who(me):''))}}
  function printSrc(){const Hs=GroveHouse,ks=dayKeys(),days=prOn(),me=pWho;const W1=n=>me?(bringer(n)===me||n.own===me):true;
    const all=needs().filter(n=>!n.cut&&sees(n)).map(n=>({n,D:daysOf(n)}));const L=all.filter(x=>x.D.length&&W1(x.n));const every=x=>ks.length>1&&x.D.length===ks.length;
    const scT=(n,d)=>scenesOf(n).filter(s=>!d||+dayOf(dayBoard(),s)===d);const VB={buy:'Buy',rent:'Rent',borrow:'Borrow',bar:'Buy And Return'};
    const line=(x,d)=>({q:x.n.q??1,n:x.n.n||'Untitled',ph:pPh&&x.n.ph&&window.GroveImg&&GroveImg.has(x.n.ph)?GroveImg.rec(x.n.ph).d.u:'',sc:scT(x.n,d).join(', '),who:me?(x.D.length>1&&!every(x)&&x.D.some(y=>y!==d)?`Also Day ${runs(x.D.filter(y=>y!==d))}`:''):who(bringer(x.n))});
    const groups=(R,d)=>{const m=new Map(),put=(k,x)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(x)};
      if(me)R.forEach(x=>put(where(x.n),x));
      else if(dayBy==='Scene'){const o=(d?[d]:ks).flatMap(y=>dayInfo(y).scs.map(String));o.forEach(s=>R.forEach(x=>{if(scT(x.n,d).map(String)[0]===s)put('Scene '+s,x)}));R.forEach(x=>{if(!scT(x.n,d).length)put('All Day',x)})}
      else if(dayBy==='Person')R.slice().sort((a,b)=>(who(bringer(a.n))||'~').localeCompare(who(bringer(b.n))||'~')).forEach(x=>put(who(bringer(x.n))||'No One Yet',x));
      else [...new Set(DEPTS.concat(GDEPTS))].forEach(dp=>R.forEach(x=>{if(x.n.dept===dp)put(Hs.cap(dp),x)}));
      return [...m].map(([k,r])=>{const s=new Set(r.map(x=>x.n.src||'buy'));const vb=me&&s.size===1&&r[0].n.from?VB[[...s][0]]:'';return {g:k+(vb?' · '+vb:''),info:me?info(k):'',r:r.map(x=>line(x,d))}})};
    const out=[];const E1=L.filter(every);if(E1.length)out.push({t:'Every Day',groups:groups(E1,0)});const seen=new Set();
    for(const d of days){let R=L.filter(x=>!every(x)&&x.D.includes(d));if(me)R=R.filter(x=>!seen.has(x.n.id)&&seen.add(x.n.id));const I=dayInfo(d);
      const back=all.filter(x=>returns(x.n)&&x.D.at(-1)===d&&(!me||taker(x.n)===me)).map(x=>({q:(x.n.src==='bar'?Math.max(1,(+x.n.q||1)-(+x.n.keep||0)):x.n.q)??1,n:x.n.n||'Untitled',w:[[x.n.from,x.n.ret?'by '+Hs.md(x.n.ret):''].filter(Boolean).join(', '),me?'':who(taker(x.n))].filter(Boolean).join(' · ')}));
      out.push({t:`Day ${d}${isoOf(d)?' · '+Hs.wd(isoOf(d)):''}`,info:[I.loc,I.scs.length?'Sc '+I.scs.join(', '):''].filter(Boolean).join(' · '),groups:groups(R,d),back:{t:`Goes Back After Day ${d}`,r:back}})}
    const a=days[0],z=days.at(-1),one=days.length<2,run=z-a+1===days.length;const dt=one?[a?`Day ${a} of ${ks.length}`:'',a?Hs.wd(isoOf(a)):'']:[run?`Days ${a} – ${z}`:`Days ${days.join(', ')}`,[isoOf(a),isoOf(z)].filter(Boolean).map(Hs.md).join(' – ')];
    const h=Hs.needs({title:me?who(me):'Set Needs',sub:me?`Set Needs · ${Hs.film()}`:Hs.film(),dates:dt,run:'Set Needs'+(me?' · '+who(me):''),days:out});
    return {h,sel:[['nd','Set Needs']],opt:{bw:!!wmCfgB().bw,prep:''},file:groveFile('Set Needs'+(me?' '+who(me):''),days)}}

  // ---------- To Do
  function tasks(){const out=[];for(const n of needs()){if(n.cut||gone(n)||!sees(n))continue;const s=st(n),src=n.src||'buy';
      if(s<3)out.push({n,when:n.by||firstIso(n),verb:src==='rent'?'Book':src==='borrow'?(s===1?'Ask for':'Confirm'):src==='owned'?'Find':'Order',who:n.own,to:3,btn:words(n)[2],where:n.from||''});
      else if(s===3)out.push({n,when:n.pu||firstIso(n),verb:src==='rent'?'Pick up':src==='borrow'?'Collect':'Get',who:n.brings||n.own,to:4,btn:words(n)[3],where:n.from||''});
      else if(s===4&&returns(n))out.push({n,when:n.ret||(lastIso(n)?addD(lastIso(n),1):''),verb:src==='borrow'?'Give back':'Return',who:n.retWho||n.own,to:5,btn:words(n)[4],where:n.from||'',back:1})}
    const c=cfg();if(isNYU()&&c.school&&(c.school.items||[]).length&&!myLead()){const sc=c.school;if(!sc.got)out.push({school:'got',when:sc.out||'',verb:'Pick up',label:'school gear',who:sc.who||'',btn:'Picked up',where:'NYU Production Center'});
      else if(!sc.ret)out.push({school:'ret',when:sc.back||'',verb:'Return',label:'school gear',who:sc.who||'',btn:'Returned',where:'NYU Production Center',back:1})}
    return out.sort((a,b)=>(a.when||'9999').localeCompare(b.when||'9999'))}
  // ---------- Gear
  const gkey=t=>String(t).toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\b(kit|w|with|lb|lbs)\b/g,' ').replace(/s\b/g,'').replace(/\s+/g,' ').trim();
  function seqGear(){try{const I=(SEQ.gear&&SEQ.gear.items)||{};return Object.keys(I).filter(id=>!I[id].hide&&!I[id].review).map(id=>Object.assign({id},I[id]))}catch(x){return []}}
  // a merged Equipment line answers for every line it took in: its links are found by any of their ids
  const gids=it=>[it.id,...(it.was||[]).filter(x=>x!==it.id)];
  const lineOf=(gid,SG)=>gid?(SG||seqGear()).find(x=>x.id===gid||(x.was||[]).includes(gid)):undefined;
  const onLine=it=>needs().filter(n=>n.gear&&n.gk&&!n.cut&&gids(it).includes(n.gk));
  const gl=(c,it)=>{for(const g of gids(it))if((c.glink||{})[g])return c.glink[g];return ''};
  // BD48: by itself only the same name counts (spaces, capitals and punctuation aside); anything else is matched by hand
  const xkey=t=>String(t||'').toLowerCase().replace(/[^a-z0-9.]+/g,' ').trim();
  function schoolQty(name,items){const k=xkey(name);if(!k)return 0;let n=0;for(const it of items||[]){if(xkey(it.name)===k)n+=+it.q||0;else for(const c of it.kit||[]){const [cn,ct]=cq(c);if(xkey(ct)===k)n+=cn*(+it.q||1)}}return n}
  const cq=c=>{const m=String(c).match(/^(\d+)\s*x\s+(.*)$/i);return m?[+m[1],m[2]]:[1,String(c)]};
  function schoolFor(it,c){c=c||cfg();const items=(isNYU()&&c.school&&c.school.items)||[];const L=gl(c,it);
    if(L==='none')return {q:0,set:true};
    if(L){const [iid,ix]=String(L).split('#');const x=items.find(z=>z.id===iid);if(x){if(ix==null)return {q:+x.q||0,set:true,name:x.name};const k=(x.kit||[])[+ix];if(k!=null){const [n,nm2]=cq(k);return {q:n*(+x.q||1),set:true,name:nm2}}}}
    return {q:schoolQty(it.name,items)}}
  // two business days after a drop-in goes out
  function biz2(iso){if(!iso)return '';let d=iso,n=0;while(n<2){d=addD(d,1);const w=new Date(d+'T12:00').getDay();if(w!==0&&w!==6)n++}return d}


  // ---------- the Sequencer's Equipment page: what covers each line, and gear that only lives in Needs
  // the words, and what is short of a line: the same count Gear shows
  function coverText(it){const c=cfg(),items=(isNYU()&&c.school&&c.school.items)||[],N=onLine(it),sf=schoolFor(it,c),sc=Math.min(+it.q||0,sf.q);
    return [sc?'School '+sc:sf.set&&items.length&&!N.length?'Not School Gear':'',...N.map(n=>`${T(SW[n.src||'rent'])} ${qn(n)} · ${word(n)}`)].filter(Boolean).join(' · ')}
  const shortOf=it=>Math.max(0,(+it.q||0)-Math.min(+it.q||0,schoolFor(it).q)-onLine(it).filter(n=>st(n)>=4).reduce((s,n)=>s+qn(n),0));
  function extraGear(dept){const ids=new Set(seqGear().flatMap(gids));return needs().filter(n=>n.gear&&!n.cut&&itDept(n)===dept&&!(n.gk&&ids.has(n.gk))).map(n=>({name:n.n,q:n.q??1,text:`${SW[n.src||'rent']} · ${LAD[n.src||'rent'][st(n)-1]}`,id:n.id,cov:`${T(SW[n.src||'rent'])} ${qn(n)} · ${word(n)}`,days:daysOf(n),short:st(n)>=4?0:qn(n)}))}

  function onSet(d){const ids=new Set(seqGear().flatMap(gids));return needs().filter(n=>n.gear&&!n.cut&&!(n.gk&&ids.has(n.gk))&&daysOf(n).includes(+d)).map(n=>({id:n.id,name:n.n,q:+n.q||1,dept:itDept(n),rent:n.src==='rent',from:String(n.from||'').trim()}))}

  // what the Equipment line needs sourced now vs what this need holds. A drop on something already booked is only flagged.
  function gearDiff(n,it,c){if(onPlan(n)&&!n.sp.ad)return null;/* the plan says how many */const want=Math.max(0,(+it.q||0)-schoolFor(it,c).q-onLine(it).filter(x=>x.id!==n.id).reduce((s,x)=>s+(+x.q||1),0)),have=+n.q||1;if(want===have||n.gig===want)return null;return {want,d:want-have,flag:want<have&&st(n)>=3}}
  // pick which school item (or line inside a kit) covers an Equipment line
  let mq='';
  function matchHTML(gid){const c=cfg(),it=seqGear().find(x=>x.id===gid);if(!it)return '';const items=(c.school&&c.school.items)||[],cur=gl(c,it),f=t=>!mq||String(t).toLowerCase().includes(mq.toLowerCase());
    const opt=(v,l,sub,n)=>`<button type="button" class="nx-mo${sub?' sub':''}${cur===v?' on':''}" aria-pressed="${cur===v}" onclick="GroveNeeds.matchSet('${gid}','${v}')"><span>${l}</span>${n!=null?`<span>${e(n)}</span>`:''}</button>`;
    let h='';for(const d of [...new Set(NYU.concat(items.map(x=>x.dept)))]){let b='';for(const x of items.filter(z=>z.dept===d)){const kids=(x.kit||[]).map((k,i)=>[k,i]).filter(([k])=>f(k));if(!f(x.name)&&!kids.length)continue;b+=opt(x.id,e(T(x.name)),0,x.q);for(const [k,i] of kids)b+=opt(x.id+'#'+i,e(T(k)),1)}if(b)h+=`<h3>${e(d)}</h3>${b}`}
    return `<div class="nx-mh"><h2>${e(T(it.name))} · ${e(it.q)} Needed</h2><button type="button" class="x" aria-label="Close" onclick="closeModal()">✕</button></div><input type="search" class="nx-srch xw" id="ndMq" placeholder="Search School Gear" aria-label="Search School Gear" value="${e(mq)}" oninput="GroveNeeds.matchQ('${gid}',this.value)"><div class="nx-mol">${mq?'':opt('','Match by Name')+opt('none','Not School Gear')}${h||noneH('No Matches')}</div>`}
  function match(gid){mq='';const b=modal(matchHTML(gid));if(b)b.classList.add('nx-mb','s');const i=document.getElementById('ndMq');if(i&&innerWidth>700)i.focus()}

  // ---------- read a picksheet PDF: departments, "Nx item (lbs each)", kits with their contents
  let pdfP=null;const loadPdf=()=>window.pdfjsLib?Promise.resolve():(pdfP=pdfP||new Promise((res,rej)=>{const s=document.createElement('script');s.src='vendor/pdf.min.js';s.onload=()=>{try{pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.worker.min.js'}catch(x){}res()};s.onerror=rej;document.head.appendChild(s)}));
  const DEPTRX=/^(camera|lighting|grip\s*(?:&|and)\s*electric|grip|electric|sound)$/i;
  const deptName=t=>{t=t.toLowerCase();return t.startsWith('cam')?'Camera':t.startsWith('light')?'Lighting':t.startsWith('sound')?'Sound':'Grip & Electric'};
  const clean=t=>String(t).replace(/[​‌‍﻿]/g,'').replace(/\s+/g,' ').trim();
  const WT=/\(\s*([\d.]+)\s*lbs?\.?(?:\s*each)?\s*\)/i;
  async function parseSheet(buf){await loadPdf();const pdf=await pdfjsLib.getDocument({data:buf}).promise;const out={title:'',date:'',tot:{},depts:{}};const head=[];let dept=null,bullets=false,secL=[],secR=[];const all=[];
    for(let p=1;p<=pdf.numPages;p++){const page=await pdf.getPage(p);const W=page.getViewport({scale:1}).width;const tc=await page.getTextContent();
      const its=tc.items.filter(i=>i.str&&clean(i.str)).map(i=>{const t=i.str.replace(/[\s\u200b]+$/,'');return {s:i.str,x:i.transform[4],y:i.transform[5],w:(i.width||0)*(i.str.length?t.length/i.str.length:1)}}).sort((a,b)=>b.y-a.y||a.x-b.x);
      const lines=[];for(const i of its){const l=lines[lines.length-1];if(l&&Math.abs(l.y-i.y)<3)l.items.push(i);else lines.push({y:i.y,items:[i]})}
      for(const l of lines){l.items.sort((a,b)=>a.x-b.x);all.push({p,W,y:l.y,items:l.items})}}
    if(all.reduce((s,l)=>s+l.items.length,0)<10)throw new Error('This PDF has no readable text.');
    if(all.some(l=>/^[●•◦▪]/.test(clean(l.items[0].s))))bullets=true;
    // split each line into its left and right column (a gap wider than 30 past the middle starts the right column)
    const RX={};const split=l=>{const rx=RX[l.p];const segs=[];let cur=null;for(const i of l.items){if(cur&&((i.x-cur.x2>30&&i.x>l.W*0.42)||(rx&&i.x>=rx-3&&cur.x<rx-20&&i.x-cur.x2>4))){segs.push(cur);cur=null}if(!cur)cur={x:i.x,x2:i.x+i.w,t:i.s};else{cur.t+=(i.x-cur.x2>1.5?' ':'')+i.s;cur.x2=i.x+i.w}}if(cur)segs.push(cur);return segs.map(s=>({x:s.x,x2:s.x2,t:clean(s.t),y:l.y,p:l.p,W:l.W}))};
    const flush=()=>{if(!dept){secL=[];secR=[];return}const L=out.depts[dept]=out.depts[dept]||[];
      const run=(rows,owner)=>{if(!rows.length)return;const base=Math.min(...rows.map(r=>r.x));let cur=null,kits=false,last=null;
        for(const r of rows){let t=r.t;const bul=/^[●•◦▪]\s*/.test(t);const ind=r.x-base>8;if(bul)t=clean(t.replace(/^[●•◦▪]\s*/,''));
          if(!t||/^\*\*/.test(t))continue;if(/^kits?$/i.test(t)){kits=true;cur=null;continue}
          if(/^\(required item\)$/i.test(t)){if(cur)cur.name+=' (required)';continue}
          if(/^\(?\s*[\d.]+\s*lbs?\.?\s*\)?$/i.test(t)&&!ind&&!bul){const m=t.match(/[\d.]+/);if(!L.length&&!cur)out.tot[dept]=+m[0];continue}
          const head=bullets&&!bul&&ind&&!(cur&&cur.kit.length);if((bul||ind)&&!head){const tgt=cur||owner(r);if(!tgt)continue;if(/^w\//i.test(t)&&!tgt.kit.length&&!bul){tgt.name+=' '+t;continue}if(!bul&&last&&tgt.kit.length&&(bullets||(/^[a-z]/.test(t)&&last.length>28))){tgt.kit[tgt.kit.length-1]+=' '+t;last=tgt.kit[tgt.kit.length-1]}else{tgt.kit.push(t);last=t}continue}
          const m=t.match(/^(\d+)\s*x\s+(.+)$/i);const w=t.match(WT);const name=clean((m?m[2]:t).replace(WT,''));
          cur={name,q:m?+m[1]:1,wt:w?+w[1]:null,kit:[],y:r.y,p:r.p};last=null;L.push(cur)}};
      const before=L.length;run(secL,()=>null);const lefts=L.slice(before);
      run(secR,r=>{let o=null;for(const k of lefts)if(k.p===r.p&&k.y>=r.y-1)o=k;return o});secL=[];secR=[]};
    // where the right column starts on each page: the leftmost start of a second segment
    for(const l of all){const g=split(l);if(g.length>1)RX[l.p]=Math.min(RX[l.p]||1e9,g[1].x)}
    for(const l of all){const segs=split(l);const whole=clean(l.items.map(i=>i.s).join(' '));const d=whole.match(/\b(\d{1,2}\/\d{1,2}\/\d{2,4})\b/);
      if(d&&whole.replace(d[1],'').trim().length<3){out.date=d[1];continue}if(/^\d{1,2}$/.test(whole))continue;
      const dm=whole.replace(/[^A-Za-z& ]/g,'').trim().match(DEPTRX);
      if(dm&&segs.length===1){flush();dept=deptName(dm[1]);const w=whole.match(/([\d.]+)\s*lbs/i);if(w)out.tot[dept]=+w[1];continue}
      if(!dept){head.push(whole);continue}
      if(segs.length===1&&!secL.length&&!secR.length&&/^\(?\s*[\d.]+\s*lbs?\.?\s*\)?$/i.test(whole)){out.tot[dept]=+whole.match(/[\d.]+/)[0];continue}
      for(const s of segs)(s.x>=(RX[l.p]||1e9)-5?secR:secL).push(s)}
    flush();out.title=clean(head.join(' '));
    // a heading whose bullets carry their own weights is a list of single items, not a kit
    for(const dname in out.depts){const L=[];for(const it of out.depts[dname]){if(it.wt==null&&it.kit.length&&it.kit.some(k=>WT.test(k))){for(const k of it.kit){const m=k.match(/^(\d+)\s*x\s+(.+)$/i),w=k.match(WT);L.push({name:clean((m?m[2]:k).replace(WT,'')),q:m?+m[1]:1,wt:w?+w[1]:null})}}
        else L.push(Object.assign({name:it.name,q:it.q,wt:it.wt},it.kit.length?{kit:it.kit}:{}))}out.depts[dname]=L}
    return out}
  const skey=t=>String(t).toLowerCase().replace(/[^a-z0-9]/g,'');
  let pending=null;
  /* a picksheet item whose name changed on the new sheet (P10): within a department, when the items that left and the items
     that arrived pair up one for one, each is the same item renamed, so it keeps its id (and the hand match made to it) */
  function renPairs(old,neu){const key=x=>x.dept+'|'+gkey(x.name);const A=new Set(old.map(key)),B=new Set(neu.map(key));const out=new Map();const depts=new Set(old.map(x=>x.dept));
    for(const d of depts){const go=old.filter(x=>x.dept===d&&!B.has(key(x))),come=neu.filter(x=>x.dept===d&&!A.has(key(x)));if(go.length&&go.length===come.length)come.forEach((x,i)=>out.set(x,go[i]))}
    return out}
  function importSheet(){const i=document.createElement('input');i.type='file';i.accept='.pdf,application/pdf';i.onchange=async()=>{const f=i.files&&i.files[0];if(f)review(await f.arrayBuffer(),f)};i.click()}
  async function review(buf,f){{
      let s;try{s=await parseSheet(buf)}catch(x){toast(x.message||'That PDF could not be read');return}
      const n=Object.values(s.depts).reduce((a,L)=>a+L.length,0);if(!n){toast('No gear found on that sheet');return}
      const c=cfg();const sch=c.school;const si=sch?(sch.sheets||[]).findIndex(x=>{const p=skey(x[0]),q2=skey(s.title);return p&&q2&&(p===q2||p.includes(q2)||q2.includes(p))}):-1;const old=si>=0?(sch.items||[]).filter(x=>x.sh===si):[];
      const neu=[];for(const d in s.depts)for(const it of s.depts[d])neu.push(Object.assign({dept:d},it));
      const km=L=>{const m=new Map();for(const x of L)m.set(x.dept+'|'+gkey(x.name),x);return m};const A=km(old),B=km(neu);
      const RP=renPairs(old,neu);const renL=[...RP].map(([x,o])=>[o,x]);const rn=new Set([...RP.keys()]),ro=new Set([...RP.values()]);
      const add=[...B.keys()].filter(k=>!A.has(k)).map(k=>B.get(k)).filter(x=>!rn.has(x)),rem=[...A.keys()].filter(k=>!B.has(k)).map(k=>A.get(k)).filter(x=>!ro.has(x)),chg=[...B.keys()].filter(k=>A.has(k)&&(+A.get(k).q!==+B.get(k).q||(A.get(k).wt??null)!==(B.get(k).wt??null))).map(k=>[A.get(k),B.get(k)]);
      pending={s,si,neu};const li=(t,L,fn)=>L.length?`<h3>${t}</h3>${L.map(x=>`<div class="xir">${fn(x)}</div>`).join('')}`:'',same=si>=0&&!(add.length||rem.length||chg.length||renL.length),lb=v=>v??'None';
      const b=modal(`<div class="nx-mh"><h2>${e(T(s.title||f.name))}</h2><button type="button" class="x" aria-label="Close" onclick="closeModal()">✕</button></div>${s.date?`<p class="xdt">Dated ${e(shD(s.date))}${si>=0&&sch.sheets[si][1]?` · Loaded Now Is ${e(shD(sch.sheets[si][1]))}`:''}</p>`:''}<div class="nx-mol">
        ${si>=0?(same?'<p>Same as the sheet already loaded.</p>':li('Added',add,x=>`<b>${e(x.name)}</b> × ${x.q}`)+li('Removed',rem,x=>`<b>${e(x.name)}</b> × ${x.q}`)+li('Renamed',renL,([a,b])=>`<b>${e(a.name)}</b> → <b>${e(b.name)}</b>${+a.q!==+b.q?` · ${a.q} → ${b.q}`:''}`)+li('Changed',chg,([a,b])=>`<b>${e(b.name)}</b> ${a.q} → ${b.q}${(a.wt??null)!==(b.wt??null)?` · ${lb(a.wt)} → ${lb(b.wt)} lbs`:''}`))+li('Kit Contents You Edited Stay',old.filter(x=>x.ke&&B.has(x.dept+'|'+gkey(x.name))),x=>`<b>${e(x.name)}</b>`)
          :Object.entries(s.depts).map(([d,L])=>`<h3>${e(d)}${s.tot[d]!=null?` · ${s.tot[d]} lbs`:''}</h3>${L.map(x=>`<div class="xir"><b>${e(x.name)}</b> × ${x.q}${x.wt!=null?` · ${x.wt} lbs`:''}${x.kit?`<div class="xik">${x.kit.map(e).join('<br>')}</div>`:''}</div>`).join('')}`).join('')}</div>
        <div class="nx-mf"><button type="button" class="gz-btn" onclick="closeModal()">Cancel</button><button type="button" class="gz-btn o" onclick="GroveNeeds.importGo()">${si>=0?'Replace This Sheet':'Add to School Gear'}</button></div>`);if(b)b.classList.add('nx-mb','s')}}
  function importGo(){if(!pending||!canEdit())return;const {s,si,neu}=pending;pending=null;closeModal();const c=cfg();const sch=c.school=c.school||{sheets:[],tot:{},items:[],out:'',back:'',who:'',got:'',ret:''};sch.sheets=sch.sheets||[];sch.tot=sch.tot||{};
    let k=si;const was=new Map();if(k<0){k=sch.sheets.length;sch.sheets.push([s.title,s.date,s.tot])}else{sch.sheets[k]=[s.title,s.date,s.tot];for(const x of (sch.items||[]).filter(x=>x.sh===k))was.set(x.dept+'|'+gkey(x.name),x);sch.items=(sch.items||[]).filter(x=>x.sh!==k)}
    const RP=renPairs([...was.values()],neu);
    sch.items=(sch.items||[]).concat(neu.map(x=>{const o=was.get(x.dept+'|'+gkey(x.name))||RP.get(x);return Object.assign({id:o?o.id:nid(),sh:k},x,o&&o.ke?{kit:o.kit,ke:true}:{})}));Object.assign(sch.tot,s.tot);putCfg(c);gt='School Gear';render();said('School Gear Updated')}
  // ---------- changes
  function set(id,f,v){const n=get(id);if(!n||!canEdit()||!sees(n))return;const was=st(n),w0=Object.assign({},n);
    // BD66: a cut need comes back only with Uncut
    if(f==='st'&&n.cut)return;
    if(f==='q'||f==='keep'){v=Math.max(0,Math.round(num(v)||0));if(f==='q'&&!v)v=1;if(f==='keep')v=Math.min(v,Math.max(1,+n.q||1))}
    if(f==='q'&&n.auto)delete n.auto;if(f==='n'&&n.meal&&String(v).trim()!==n.n)delete n.meal,delete n.auto;
    // a date or days shown worked out, left as they were, stay worked out
    if(f==='pu'&&!n.pu&&v===puAuto(n)||f==='ret'&&!n.ret&&v===retAuto(n)||f==='days'&&!String(n.days||'').trim()&&v===runs(daysOf(n))){render();return}
    if(f==='cap'){v=num(v);if(v==null)v=''}
    if(f==='st'){v=Math.max(1,Math.min(5,+v||1));if(v===5&&BACK(n.src))n.retAt=today();if(v<5)delete n.retAt}
    if(f==='cut')v=v===true||v==='true';if(f==='dept')v=gd(v);
    if(f==='n'){v=String(v).trim();if(!v)return}
    // typed scenes or days take over from an element the script no longer has
    if((f==='sc'||f==='days')&&n.el&&typeof EL!=='undefined'&&!EL[n.el]){delete n.el;delete n.elq}
    // changed here: it no longer goes by itself, and a count typed here no longer follows the plan
    if(n.sp&&f!=='st')n.sp=Object.assign({},n.sp,{ed:1},f==='q'?{tq:1}:{});
    if(f==='st'&&n.sp&&v>=3&&was<3){n.sp=Object.assign({},n.sp,{bk:Date.now()});delete n.sp.ok;delete n.sp.gone}
    n[f]=v;if(f==='src'&&v==='owned'&&st(n)<4)n.st=4;
    put(n);
    if(f==='q'&&editMoney()&&num(mny(id).est)!=null)putM(id,mny(id));
    // reaching Ordered or Booked posts it; so does a changed source, or coming back from Cut, when it's already past that
    if(['st','src','cut','q','n','from','dept','pu','sc','days'].includes(f))sync(id,(f==='st'&&was<3&&st(n)>=3)||(f==='src'&&w0.src!==n.src&&st(n)>=3)||(f==='cut'&&!!w0.cut!==!!n.cut&&st(n)>=3&&!mny(id).free));
    render()}
  function setM(id,f,v){if(!editMoney())return;const n=get(id);if(!n)return;const m=Object.assign({},mny(id));
    if(f==='paid'){payIt(id,num(v));render();return}
    if(f==='refIn'){refSet(id,!!v);return}
    if(f==='est'||f==='each'){const x=num(v),k=Math.max(1,+n.q||1);delete m.ea;if(x==null){delete m.est;delete m.eq}else{m.eq=k;if(f==='each')m.ea=x;m.est=f==='each'?Math.round(x*k*100)/100:x}}else m[f]=String(v).trim();
    putM(id,m);
    if(f==='card'){const r=exOf(id,m);if(r&&r.card!==m.card)GroveBBX.setField(r.id,'card',m.card)}
    // a price typed after it was ordered posts it, unless its entry was deleted by hand
    sync(id,(f==='est'||f==='each')&&!m.ex&&!m.vp&&!m.free);render()}
  const label=n=>n.n+((+n.q||1)>1?' × '+n.q:'');
  const isBuy=n=>(n.src||'buy')==='buy'||n.src==='bar';
  /* BD4, BD5, BD42, BD53, BD77: the ledger kept in step with a need. While its entry is an Estimate (or its vendor payment unpaid),
     price, account, vendor and words follow the need; once paid, nothing here changes it. A need cut, moved back before Ordered, or
     switched between buying and renting takes its own unpaid entry away. post = make one if there is none. */
  function sync(id,post,man){const n=get(id);if(!n||!editMoney()||!window.GroveBBX)return false;const m=Object.assign({},mny(id));const m0=JSON.stringify(m);const x=X0();const x0=JSON.stringify(x);
    const amt=num(m.est),acct=m.acct||acctFor(n);if(man)m.man=1;
    const old=exOf(id,m),ov=vpOf(id,m);let r=old&&x.ex.find(z=>z.id===old.id),v=ov&&x.vp.find(z=>z.id===ov.id);
    // the entry it had was deleted in the ledger: free to post again, when she asks
    if((m.ex&&!old)||(m.vp&&!ov)){delete m.ex;delete m.vp;m.free=1}
    const on=!n.cut&&(st(n)>=3||m.man);
    if(r&&!r.nd&&!r.ret)r.nd=id;if(old&&!r&&x.dpr[bare(old.id)]&&!old.nd)x.dpr[bare(old.id)].nd=id;if(v&&!v.nd)v.nd=id;
    if(r&&r.est){if(!on||!(isBuy(n)||m.man)||amt==null){x.ex=x.ex.filter(z=>z!==r);r=null;delete m.ex}else follow(r,{amt,acct,ven:n.from||'',desc:label(n),for:GroveBBX.forOf(n.dept)})}
    if(v&&!v.paid){if(!on||n.src!=='rent'||amt==null){x.vp=x.vp.filter(z=>z!==v);v=null;delete m.vp}else{follow(v,{amt,acct,ven:n.from||n.n,terms:label(n),due:dueOf(n)});v.on=amt}}
    else if(v&&v.paid&&v.on==null)v.on=num(v.amt);
    // the second payment follows too, until it's paid: what is still owed, or nothing
    {const P2=x.vp.filter(z=>z.nd2===id),u=P2.find(z=>!z.paid);if(u){const p=paidOf(id,m),rem=!on||n.src!=='rent'||amt==null||p==null?0:Math.round((amt-p-P2.filter(z=>z!==u).reduce((s,z)=>s+(num(z.amt)||0),0))*100)/100;if(rem>0){u.amt=rem;u.acct=acct}else x.vp=x.vp.filter(z=>z!==u)}}
    const has=(old&&!(old.est&&!r))||v;
    if((post||man)&&on&&!has&&amt!=null){delete m.free;const key=id.replace(/^nd~/,'');
      if(isBuy(n)||(man&&n.src!=='borrow'&&n.src!=='owned')&&n.src!=='rent'){const paid=num(m.paid);const card=m.card||((x.cards.find(c=>c.kind==='PRODUCTION')||x.cards[0]||{}).id)||'';
        m.ex=GroveBBX.addPurchase(Object.assign({id:'nx'+key,nd:id,dt:today(),ven:n.from||'',desc:label(n),acct,card,amt:paid??amt,rc:false,for:GroveBBX.forOf(n.dept)},paid==null?{est:true,sn:{amt,acct,ven:n.from||'',desc:label(n),for:GroveBBX.forOf(n.dept)}}:{}),x)}
      else if(n.src==='rent'){const vid='nv'+key;x.vp.push({id:vid,nd:id,ven:n.from||n.n,acct,due:dueOf(n),kind:'DUE',amt,on:amt,terms:label(n),sn:{amt,acct,ven:n.from||n.n,terms:label(n),due:dueOf(n)}});m.vp=vid}}
    if(m.ex||m.vp||old)delete m.paid;
    if(JSON.stringify(x)!==x0)H().sensPut('bbx','money',x);if(JSON.stringify(m)!==m0)putM(id,m);return true}
  // what changed on the need since is written; what was typed in the ledger itself stays (an entry from before keeps its due date)
  function follow(r,now){const was=r.sn||{due:now.due};for(const k in now)if(was[k]!==now[k])r[k]=now[k];r.sn=now}
  const dueOf=n=>n.pu||firstIso(n)||today();
  // Paid typed on a need is written in the ledger
  function payIt(id,amt){const n=get(id);if(!n||!editMoney()||!window.GroveBBX)return;const m=Object.assign({},mny(id));let r=exOf(id,m);const v=vpOf(id,m);
    if(r){if(amt==null){if(r.est||String(r.id).startsWith('dpr:')||num(m.est)==null)return;const x=X0();const z=x.ex.find(q=>q.id===r.id);if(z){z.est=true;z.amt=num(m.est);H().sensPut('bbx','money',x)}return}GroveBBX.setField(r.id,'amt',String(amt));return}
    if(amt==null){if(m.paid!=null){delete m.paid;putM(id,m)}return}
    const x=X0();
    if(v){const z=x.vp.find(q=>q.id===v.id);const c=x.cards.find(q=>q.kind==='PRODUCTION')||x.cards[0];const pid='nx'+id.replace(/^nd~/,'');x.ex.push({id:pid,at:Date.now(),nd:id,dt:today(),ven:z.ven,desc:z.terms||n.n,acct:z.acct,card:m.card||(c?c.id:''),amt,rc:false,for:GroveBBX.forOf(n.dept)});z.paid=pid}
    else{const card=m.card||((x.cards.find(c=>c.kind==='PRODUCTION')||x.cards[0]||{}).id)||'';m.ex=GroveBBX.addPurchase({id:'nx'+id.replace(/^nd~/,''),nd:id,dt:today(),ven:n.from||'',desc:label(n),acct:m.acct||acctFor(n),card,amt,rc:false,for:GroveBBX.forOf(n.dept)},x);m.man=1}
    delete m.paid;delete m.free;H().sensPut('bbx','money',x);putM(id,m)}
  // Add to Expenses / Add to Vendor Payments, pressed
  function expense(id,quiet){const n=get(id);if(!n||!editMoney()||!window.GroveBBX)return;const m=mny(id);if(exOf(id,m)||vpOf(id,m))return;if(num(m.paid)==null&&num(m.est)==null){if(!quiet)toast('Type what was paid first');return}
    if(num(m.est)==null||n.src==='rent')payIt(id,num(m.paid)??num(m.est));else sync(id,true,true);if(!quiet){toast('Added to Expenses');render()}}
  function vendPay(id){sync(id,true)}
  /* BD50, BD51: one refund a need. Off takes it out of the ledger, on again brings the same one back, on the card the purchase was
     paid with; when nobody has said which card that is, it asks. */
  async function refSet(id,on){const n=get(id);if(!n||!editMoney()||!window.GroveBBX)return;let m=Object.assign({},mny(id));const cur=refOf(id,m,n);
    if(!on){const x=X0();if(cur){const b=bare(cur.id);const z=x.ex.find(q=>q.id===cur.id);
          if(z){m.refE=Object.assign({},z);x.ex=x.ex.filter(q=>q!==z)}
          else if(String(cur.id).startsWith('dpr:')){const p=GroveBBX.dayPay(cur.dpr);p.rows=p.rows.filter(q=>q.id!==b);H().sensPut('dprpay~'+cur.dpr,'money',p);m.refE={id:b,at:Date.now(),dt:cur.dt,ven:cur.ven,desc:cur.desc,acct:cur.acct,card:cur.card,amt:cur.amt,ret:true,rc:false};delete x.dpr[b]}
          H().sensPut('bbx','money',x)}
      m.refIn='';m.refL=1;putM(id,m);render();return}
    if(cur){render();return}
    const r=refund(n,m);if(!r){render();return}
    const pe=exOf(id,m);let card=(pe&&pe.card)||m.card||(m.refE&&m.refE.card)||'';const cards=X0().cards;
    if(!card&&cards.length){card=await GroveAsk.pick('Which Card Does the Refund Go To?',label(n),cards.map(c=>[c.id,c.name||c.kind||'Card']));if(!card||!get(id)){render();return}m=Object.assign({},mny(id),{card});if(refOf(id,m,n)){render();return}}
    const x=X0();{const b=pe&&x.ex.find(q=>q.id===pe.id);if(b&&b.est)delete b.est}// money came back, so it was paid
    x.ex.push(Object.assign({dt:today(),at:Date.now()},m.refE||{},{id:(m.refE&&m.refE.id)||'nr'+id.replace(/^nd~/,''),nd:id,ven:n.from||'',desc:n.n+' · refund',acct:(pe&&pe.acct)||m.acct||acctFor(n),card,amt:-Math.abs(m.refE?num(m.refE.amt)||r:r),ret:true,rc:false}));
    delete m.refE;m.refIn=today();m.refL=1;H().sensPut('bbx','money',x);putM(id,m);render()}
  /* a deleted need takes its pieces with it (P11): its line in the Budget (every unlocked version), its purchase and vendor
     payment in Expenses, its money record, and any setting that names it. All of it is one Undo step with the delete. */
  function purge(id){const h=H();if(!h)return;const n=get(id);const m=Object.assign({},(h.sens&&h.sens(id))||{});h.remove(id);if(n&&n.ph&&h.get('img~'+n.ph))h.remove('img~'+n.ph);
    const c=cfg();let ch=0;if(n&&n.sp&&!n.sp.gone&&st(n)<3){c.spno=Object.assign({},c.spno,{[n.sp.k]:1});ch++}/* deleted here: the plan doesn't bring it back */const strip=o=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){if(o[k]===id||k===id){delete o[k];ch++}else if(Array.isArray(o[k])){const L=o[k].filter(x=>x!==id);if(L.length!==o[k].length){o[k]=L;ch++}}else if(o[k]&&typeof o[k]==='object')strip(o[k])}};strip(c);if(ch)putCfg(c);
    if(window.GroveLinks){GroveLinks.budgetDrop(r=>r.nd===id);{const x=exOf(id,m),v=vpOf(id,m),r=refOf(id,m,n);const p2=(ledger().p2[id]||[]).map(z=>z.id);if(x||v||r||p2.length)GroveLinks.ledgerDrop([x&&x.id,r&&r.id],[v&&v.id,...p2])}}
    if(Object.keys(m).length&&editMoney())h.sensPut(id,'money',{});
    return n}
  function add(dept,name,extra){dept=gd(dept);if(!canEdit()||!canDept(dept))return null;const id='nd~'+nid();const n=Object.assign({id,n:String(name||'').trim()||'New need',q:1,dept,src:'buy',st:1,own:leadOf(dept),at:Date.now()},extra||{});put(n);
    open.set('d:'+dept,true);if(!name)sel=id;render();
    if(name)setTimeout(()=>{const i=document.querySelector(`.nd-add[aria-label="Add a need to ${CSS.escape(dept)}"]`);if(i)i.focus()},30);return id}

  /* ---------- from Shot Plot (GS19). What a linked plan has to rent becomes a rental on the Gear page, and what it uses up an
     Expendable, with no price. A line nobody changed follows the plan. One changed here keeps what was typed and waits under Needs
     Review when the plan drops it. A booked one stays: the plan stops asking because it is booked (it reads pk, below).
     Sheets add up over the setups. A roll goes from setup to setup, so it's the most any one of them needs. */
  const hsh=s=>{let h=0x811c9dc5;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,0x01000193)}return (h>>>0).toString(36)};
  function planAsks(){const W={},on=new Set(),up={};if(!window.GroveSPI||!window.GroveSPD)return {W,on,up};
    for(const l of GroveSPI.links()){const ix=GroveSPD.idx(l.id);if(!ix||GroveSPI.isOld(l.id))continue;on.add(l.id);up[l.id]=+ix.up||0;const S1=GroveSPI.setups(l.id);
      for(const r of ix.rent||[]){if(!r.id||!r.n||!(+r.q>0))continue;const old=new Set([r.n]);for(const {su} of S1)for(const x of (su.lt||[]).concat((su.sx||[]).flatMap(s=>s.ge||[])))if((x.nm||x.ty)===r.n)old.add(x.n);W['r~'+l.id+'~'+r.id]={p:l.id,id:r.id,n:r.n,q:+r.q,su:r.su||[],old:[...old]};
        // a unit Shot Plot has no figures for (gx_) is never found in the package, so it is asked for even once it's booked (GS53, Shot Plot)
        if(/^gx_/.test(r.id)){const c=L=>(L||[]).filter(x=>(x.nm||x.ty)===r.n).length;W['r~'+l.id+'~'+r.id].all=Math.max(0,...S1.map(({su})=>c(su.lt)+Math.max(0,...(su.sx||[]).map(s=>c(s.ge)))))}}
      for(const {su} of S1)for(const x of su.exp||[]){if(!x.n||!(+x.q>0))continue;const k='x~'+l.id+'~'+hsh(x.n);const w=W[k]=W[k]||{p:l.id,id:x.n,n:x.n,q:0,su:[],ex:1,u:x.u||'',old:[x.n]};w.q=x.u==='Roll'?Math.max(w.q,+x.q):w.q+ +x.q;w.su.push(su.id)}}
    return {W,on,up}}
  // changed by hand since the plan made it
  const worked=n=>{const s=n.sp;if(s.ad||s.ed||+n.q!==+s.q||n.n!==s.n||st(n)>1||(n.src||'buy')!==(s.ex?'buy':'rent')||(n.own||'')!==(s.ow||''))return true;if(['from','by','pu','ret','note','brings','retWho','rv','sc','days','lost'].some(f=>String(n[f]||'').trim())||Object.keys(n.fit||{}).length||Object.keys(n.ready||{}).length)return true;
    return !seeMoney()||num(mny(n.id).est)!=null||!!mny(n.id).acct};
  // the plan has been sent since it could read that this one is booked
  const heard=(p,id,u)=>{const r=H().get('sps~'+p),d=r&&r.d;return !!(d&&d.pk&&(d.pk.it||[]).some(x=>x.id===id)&&u>(+d.at||0))};
  function fromPlans(){const h=H();if(!h||!canEdit())return false;const {W,on,up}=planAsks();const N=needs(),c=cfg(),no=c.spno||{};let did=false;
    const by={};for(const n of N)if(n.sp)(by[n.sp.k]=by[n.sp.k]||[]).push(n);const J=JSON.stringify;const save=(n,was)=>{if(J(n)!==was){put(n);did=true}};
    const SG=seqGear(),line=w=>SG.find(it=>[it.key,...(it.keys||[])].some(k=>w.old.some(o=>k==='fix:'+o))||w.old.some(o=>xkey(it.name)===xkey(o)));
    for(const k in W){const w=W[k],dept=w.ex?'Expendables':'Electric';if(!canDept(dept))continue;const L=by[k]||[],bk=L.filter(n=>!n.cut&&st(n)>=3),it=w.ex?null:line(w);let open=L.find(n=>!n.cut&&st(n)<3);
      // what was bought already counts; a rental the plan asks for is always on top of what is booked
      const had=bk.reduce((s,n)=>s+(+n.q||1),0),q=w.ex?w.q-had:w.all!=null?Math.min(w.q,w.all-had):w.q;
      if(open){const was=J(open),s=open.sp=Object.assign({},open.sp,{su:w.su});delete s.gone;if(q>0){if(!s.ad&&!s.tq&&+open.q===+s.q)open.q=q;s.q=q}if(!s.ad){if(open.n===s.n)open.n=w.n;s.n=w.n;if(!w.ex){if(it)open.gk=it.id;else delete open.gk}}save(open,was);continue}
      if(q<=0||no[k]||L.some(n=>n.cut))continue;
      // just booked: until the plan has read that, it asks for the same ones again
      if(!w.ex&&bk.length){const b=bk[bk.length-1],s=b.sp;const t=s.bk||0,u=up[w.p];if(!s.ok&&(u<t||u<t+20000&&+s.q===w.q))continue}
      // already here, typed by hand: that is the line
      const mineN=!L.length&&N.find(n=>!n.sp&&!n.cut&&!(st(n)>=3&&heard(w.p,n.id,up[w.p]))&&!!n.gear===!w.ex&&(w.ex?n.dept===dept:true)&&(w.old.some(o=>xkey(o)===xkey(n.n))||it&&n.gk&&gids(it).includes(n.gk)));
      if(mineN){const was=J(mineN);mineN.sp={k,p:w.p,id:w.id,su:w.su,n:w.n,q,ad:1,...(w.ex?{ex:1}:{})};if(st(mineN)>=3)mineN.sp.bk=Date.now();save(mineN,was);continue}
      const own=leadOf(dept);let i=bk.length,id;do{id='nd~sp'+hsh(k)+(i?'-'+i:'');i++}while(get(id));
      put(Object.assign({id,n:w.n,q,dept,src:w.ex?'buy':'rent',st:1,own,at:Date.now(),sp:{k,p:w.p,id:w.id,su:w.su,n:w.n,q,ow:own,...(w.ex?{ex:1}:{})}},w.ex?(w.u?{u:w.u}:{}):Object.assign({gear:true},it?{gk:it.id}:{})));did=true}
    for(const n of N){const s=n.sp;if(!s||W[s.k]||!on.has(s.p)||!canDept(n.dept))continue;const was=J(n);
      if(st(n)>=3){if(!s.ok){n.sp=Object.assign({},s,{ok:1});save(n,was)}}
      else if(n.cut)continue;else if(worked(n)){if(!s.gone){n.sp=Object.assign({},s,{gone:1});save(n,was)}}
      else{h.remove(n.id);did=true}}
    // once the plan has dropped a line that was deleted here, it may ask for it again one day
    const dead=Object.keys(no).filter(k=>!W[k]&&on.has(k.split('~')[1]));if(dead.length){const o=Object.assign({},no);dead.forEach(k=>delete o[k]);c.spno=o;putCfg(c)}
    return did}
  function planKeep(id,yes){const n=get(id);if(!n||!n.sp||!canEdit()||!canDept(n.dept))return;if(yes){delete n.sp;put(n)}else{purge(id);if(sel===id)sel=null}render()}
  /* the package a linked plan reads (GS17): the imported picksheet, own kit, and what is booked. Never a price. A kit's own list says
     what is in it, one line each ("2x 650W Fresnel"); a bulb kit is only bulbs */
  function pk(){const c=cfg(),sc=(isNYU()&&c.school)||null,items=(sc&&sc.items)||[],it=[];
    for(const x of items){const q=Math.max(1,+x.q||1),one=[];if((x.kit||[]).length&&/^(Lighting|Grip & Electric)$/.test(x.dept)&&!/bulb|globe/i.test(x.name)){const base=x.dept==='Lighting'?'':clean(String(x.name).replace(/\(.*?\)/g,'').replace(/\bkits?\b/ig,''));
        for(const l of x.kit)if(/\b\d+\s*x\s+\S/i.test(l))for(const t of clean(l).split(/,\s*/)){const m=/^(\d+)\s*x\s+(.+)$/i.exec(t),nm=m?m[2]:t;if(m||base)one.push([base&&!base.toLowerCase().endsWith(nm.toLowerCase())?base+' '+nm:base||nm,m?+m[1]:1])}}
      if(one.length)one.forEach(([n,k],i)=>it.push({id:x.id+'#'+i,n,q:k*q,d:x.dept,s:'pick'}));else it.push({id:String(x.id),n:x.name,q,d:x.dept,s:'pick'})}
    for(const n of needs()){if(!n.gear||n.cut)continue;const s=n.src==='owned'?'own':st(n)>=3?'booked':'';if(s)it.push({id:n.id,n:(n.sp&&n.sp.n)||n.n,q:+n.q||1,d:Object.keys(GWAS).find(k=>GWAS[k]===n.dept)||n.dept/* Shot Plot reads NYU's headings */,s})}
    if(!it.length)return null;const known=sc&&(window.GroveNYUGear||[]).find(x=>x.id===sc.id);return {n:known?known.name:((sc&&sc.sheets)||[]).map(x=>x[0]).filter(Boolean).join(' + '),it}}

  // ---------- budget: what's waiting in Incoming
  const sig=(n,m)=>[m.acct||acctFor(n),n.n,n.q??1,budAmt(n,m),n.cut?1:0].join('|');
  /* GS99 (her answer, Jan 2): free things belong in the budget. One that's owned or borrowed goes onto its account at $0.00 by itself, with nothing
     waiting in Incoming; so does a later change to it that costs nothing. Never into a locked version: it goes in once there's one that isn't */
  const isFree=f=>!f.n.cut&&(f.n.src==='owned'||f.n.src==='borrow')&&(!f.m.bud||!(+f.m.bud.split('|').slice(-2)[0]>0)&&f.m.bud.split('|').pop()!=='1')&&!f.m.den;
  function addFree(own){if(!editMoney()||!window.GroveBB||!GroveBB.BB().setup.done||(H().sens('bb')||{}).kv!==2||GroveBB.locked()||!GroveBB.canEdit())return;const L=factsAll().filter(isFree);if(!L.length)return;const h=H(),go=()=>{for(const f of L)incAcc(f.n.id,1)};const q=()=>own?h.quiet(go):h.joinStep(go);window.GroveHist?GroveHist.act({d:L.length===1?T(L[0].n.n):'Owned and Borrowed Items Added',fr:'Set Needs'},q):q();if(!own&&GroveBoard.tool()==='budget')GroveBB.render2()}
  const incFacts=()=>factsAll().filter(f=>!isFree(f));
  function factsAll(){if(!seeMoney())return [];const out=[];for(const n of needs()){const m=mny(n.id);const s=sig(n,m);if(s===m.bud||s===m.den)continue;if(!m.bud&&n.cut)continue;out.push({n,m,s,from:m.bud?m.bud.split('|')[0]:''})}return out}
  // the rows for Budget › Incoming (grove-bbsetup.js draws them): n0 and n1 the amounts, fnd the budget row it already has
  function incRows(){return incFacts().map(({n,m,from})=>{const a=m.acct||acctFor(n),v=budAmt(n,m);const o=m.bud?m.bud.split('|'):null;const was=o?(o[o.length-1]==='1'?0:o[o.length-2]):'';
    return {id:n.id,t:'Set Needs',what:T(n.n)+((+n.q||1)>1?' × '+n.q:''),sub:n.dept+' · '+(o&&from&&from!==a?'Account Moved':n.cut?'Cut':!o?'New':n.src==='bar'&&st(n)===5?(+n.keep?`Kept ${n.keep} of ${+n.q||1}`:'All Returned'):'Price Changed'),acct:a,opts:editMoney()&&!n.cut?'all':'',set:v=>setM(n.id,'acct',v),from:from||'',was:o?o[o.length-1]==='1'?'Cut':was===''?'Unpriced':money(+was):'—',now:n.cut?'Cut':v===''?'Unpriced':money(v),n0:was,n1:n.cut?0:v,fnd:z=>z.nd===n.id,acc:()=>incAcc(n.id),deny:()=>incDeny(n.id),go:`GroveShell.tool('needs');GroveNeeds.pick('${n.id}')`}})}
  // accept: the need becomes (or updates) an item behind one "Set Needs" line in its account; she breaks out / folds back by hand
  function incAcc(id,own){const f=factsAll().find(x=>x.n.id===id);if(!f)return;const {n,m,s}=f;const a=m.acct||acctFor(n);const r=budAmt(n,m);const d=label(n);let ok=false;
    // the account changed (or Buy and Rent switched): the item leaves the old account's Set Needs line for the new one's, in one step
    GroveBB.mutL(L=>{GroveBB.putRow(L,z=>z.nd===id,a,{d,a:1,x:1,r},(M,z)=>{const R=M.A[a]=M.A[a]||[];let y=R.find(q=>gd(q.ndl)===n.dept);if(!y){y={id:nid(),k:'line',d:n.dept+' · Set Needs',a:'',u:'',x:1,r:'',ndl:n.dept,sub:[]};R.push(y)}(y.sub=y.sub||[]).push(Object.assign({u:'',nd:id},z))});ok=true},1);
    if(ok){const m2=Object.assign({},m,{bud:s});delete m2.den;putM(id,m2);if(!own)GroveBB.render2()}}
  function incDeny(id){const f=incFacts().find(x=>x.n.id===id);if(!f)return;putM(id,Object.assign({},f.m,{den:f.s}));GroveBB.render2()}

  /* ---------- Stage C (6) Part 1, Production & Set Needs' screens (Jan 1, 2027). The spec is design/needs-look.
     Needs, the need panel, By Day, To Do and Returns are drawn here under .nx (grove-nd.css). Gear, School Gear and Drop-In too (Part 2); the Sequencer's Equipment page (grove-gear.js) borrows the same styles.
     Nothing moves while someone is on a page: the order of the groups, which ones start open, and what counts as Done are
     worked out when the page opens (enter). Open or shut by hand is each person's own. */
  const LM='<svg class="nx-lm" aria-hidden="true" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 7a2.5 2.5 0 0 0 3.5 0l2-2a2.5 2.5 0 0 0-3.5-3.5l-.8.8M7 5a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 5 10.5l.8-.8"/></svg>';
  const LOCK='<svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="5.5" width="8" height="5"/><path d="M4 5.5V4a2 2 0 0 1 4 0v1.5"/></svg>';
  const T=s=>GroveHouse.ttl(String(s||'')).replace(/\bW\//g,'w/');
  const r2=n=>Math.round(n*100)/100,qn=n=>Math.max(1,+n.q||1),J=v=>e(JSON.stringify(v)),kx=s=>String(s).replace(/[^\w~:.-]/g,c=>'_'+c.charCodeAt(0));
  const wd=s=>!s?'':s===today()?'Today':GroveHouse.wd(s),sd=s=>GroveHouse.md(s);
  const can=dept=>canEdit()&&canDept(dept),free=n=>n.src==='borrow'||n.src==='owned';
  const word=n=>n.cut?'Cut':words(n)[st(n)-1],over=n=>!!n.cut||st(n)===5;
  const V3={buy:'Order',bar:'Order',rent:'Book',borrow:'Ask',owned:'Find'};
  const puD=n=>n.pu||(returns(n)||n.src==='rent'?puAuto(n):''),retD=n=>n.ret||retAuto(n);
  const dayW=a=>a.length?`Day${a.length>1?'s':''} ${runs(a)}`:'No Day Yet';
  const hst=()=>{const h=H();return {h,step(f){if(h.undoStep)h.undoStep();return h.joinStep?h.joinStep(f):f()}}};
  const step=f=>hst().step(f);
  const said=t=>setTimeout(()=>{try{GroveKeys._g.undoBar(t)}catch(x){}},120);

  // ---- what changed since: in the script, on Equipment, on the day's call. k names it, w says it
  function diffs(n){const L=[];if(n.cut)return L;
    const x=elRaw(n);if(x){const ig=!x.gone&&n.igs===x.q;L.push(x.gone?{k:'s',w:'No Longer in the Script',yes:x.flag?'':'Remove',no:'Keep',q:0}:{k:'s',w:x.d>0?`${x.d} More in the Script`:`${-x.d} Fewer in the Script`,yes:x.flag?'':'Update',no:x.d>0?'Ignore':'Keep',q:x.q,ig})}
    if(n.meal&&st(n)>=3&&st(n)<5){const c=called(daysOf(n)[0]);if(c&&c!==qn(n)){const d=c-qn(n);L.push({k:'h',w:d>0?`${d} More Called`:`${-d} Fewer Called`,yes:'Update',no:d>0?'Ignore':'Keep',q:c,ig:n.igh===c})}}
    if(n.gear&&n.gk){const it=lineOf(n.gk);if(!it)L.push({k:'g',w:'Equipment Line Deleted',yes:st(n)>=3?'':'Remove',no:'Keep'});
      else{const c=cfg(),d=gearDiff(Object.assign({},n,{gig:undefined}),it,c);if(d)L.push({k:'e',w:d.d>0?`${d.d} More on Equipment`:d.want?`${-d.d} Fewer on Equipment`:'No Longer on Equipment',yes:d.flag?'':d.want?'Update':'Remove',no:d.d>0?'Ignore':'Keep',q:d.want,ig:n.gig===d.want})}}
    return L}
  const live=n=>diffs(n).filter(d=>!d.ig);
  const owedOn=n=>{const o=owed(n);return o&&num(mny(n.id).oig)!==num(mny(n.id).est)?o:0};
  const owedW=o=>`${money(Math.abs(o))} ${o>0?'Owed':'Overpaid'}`;
  // problems, in short red words
  function probs(n){const L=[];if(n.cut)return L;const s=st(n),t=today(),f=daysOf(n)[0],fi=f?isoOf(f):'';
    if(s<4&&fi&&fi<=t)L.push('Late for Day '+f);else if(s<3&&n.by&&n.by<t)L.push(`${V3[n.src||'buy']} By Was ${sd(n.by)}`);
    if(s<5&&!n.own)L.push('No Owner');const mon=seeMoney(),m=mon?mny(n.id):{};
    if(mon&&s<5&&!free(n)&&num(m.est)==null)L.push('Unpriced');
    if(s===4&&returns(n)&&n.ret&&n.ret<t)L.push('Return Was Due '+sd(n.ret));
    if(mon&&s===5&&n.src==='bar'&&!refIn(n,m)&&refund(n,m))L.push('Refund Not In');
    const o=mon?owedOn(n):0;if(o)L.push(owedW(o));return L}
  const coi=n=>n.src==='rent'&&n.from&&!n.cut&&window.GroveClear&&GroveClear.coiOf?GroveClear.coiOf(n.from):null;
  // the lender's Equipment Rental Agreement is the Production Book's record
  const era=n=>{if(n.src!=='borrow'||n.cut||!String(n.from||'').trim()||!isNYU()||!window.GrovePB||!H().canSee('clear'))return null;const id='era|'+String(n.from).trim();try{const it=GrovePB.items().find(x=>x.id===id);return it?{id,s:GrovePB.stOf(it).s||0}:null}catch(x){return null}};

  // ---- pieces
  const fo=(k,d)=>open.has(k)?open.get(k):!!d;
  const stop='onclick="event.stopPropagation()"';
  const lk=(v,act,k,t)=>`<button type="button" class="nx-lk" data-k="${kx(k)}" ${t?`title="${e(t)}"`:''} onclick="event.stopPropagation();${act}">${v}${LM}</button>`;
  const btn=(t,act,k,c)=>`<button type="button" class="gz-btn ${c||''}" data-k="${kx(k)}" onclick="event.stopPropagation();${act}">${t}</button>`;
  const stT=n=>`<span class="nx-st s${n.cut?'x':st(n)}">${word(n)}</span>`;
  const red=L=>L.length?`<span class="nx-pr">${L.map(e).join(' · ')}</span>`:'';
  const tabsH=(L,cur,fn)=>`<div class="gz-tabs nx-tabs" role="tablist">${L.map(([v,n,bad])=>`<button type="button" role="tab" data-k="${fn}.${kx(v)}" class="${v===cur?'on':''}" aria-selected="${v===cur}" onclick="GroveNeeds.${fn}('${v}')">${v}${n==null?'':` <span class="${bad&&n?'nx-rd':''}">${n}</span>`}</button>`).join('')}</div>`;
  const swH=(L,cur,fn)=>`<div class="gz-sw" role="group">${L.map(v=>`<button type="button" data-k="${fn}.${v}" class="${v===cur?'on':''}" aria-pressed="${v===cur}" onclick="GroveNeeds.${fn}('${v}')">${v}</button>`).join('')}</div>`;
  const grpH=(k,t,right,body,d,lead)=>{const o=fo(k,d);return `<section class="nx-g${o?'':' shut'}"><div class="nx-gh"><button type="button" class="nx-gb" data-k="g.${kx(k)}" aria-expanded="${o}" onclick="GroveNeeds.fold(${J(k)},${d?1:0})"><span class="nx-car">${o?'▾':'▸'}</span><span class="nx-gt">${e(t)}</span></button>${lead||''}<span class="nx-cnt">${right||''}</span></div>${o?body():''}</section>`};
  const hr=L=>`<div class="nx-hr">${L.map(x=>typeof x==='string'?`<span>${x}</span>`:`<span class="${x[1]}">${x[0]}</span>`).join('')}</div>`;
  const keysB=()=>`<button type="button" class="gz-btn nx-keys" data-k="keys" onclick="GroveKeys.help()">⌘ Keys</button>`;
  const headH=(t,sub,btns)=>`<div class="nx-tp"><h1>${t}</h1>${sub?`<span class="nx-sub">${sub}</span>`:''}<span class="nx-bt">${btns||''}${keysB()}</span></div>`;
  const noneH=t=>`<p class="nx-none">${t}</p>`;
  const figs=L=>`<div class="nx-fig">${L.filter(Boolean).map(([v,t,c])=>`<span class="${c||''}"><b>${v}</b>${t}</span>`).join('')}</div>`;
  const grow=n=>`GroveNeeds.${n.gear&&page!=='Gear'?'toGear':'pick'}('${n.id}')`;
  const rowA=n=>`tabindex="0" data-nd="${n.id}" data-k="r.${n.id}" onclick="${grow(n)}"`;
  const rc=n=>`nx-rw${sel===n.id?' on':''}${n.cut?' xcut':''}`;
  const nameH=n=>e(T(n.n||'Untitled'))+(n.gear&&page!=='Gear'?' '+LM:'');
  const xq=(n,q)=>(q=q??qn(n),q>1||n.u?` <span class="nx-x">× ${q}${n.u?' '+e(n.u)+(q===1?'':'s'):''}</span>`:'');
  const srcL=n=>`${T(SW[n.src||'buy'])}${n.from?' · '+e(T(n.from)):''}`;
  const linksOf=n=>{const c=coi(n),a=era(n);return (c&&c.st<4&&st(n)<5?lk('Certificate Not Sent',`GroveClear.open('Insurance',${J(c.id)})`,'ct.'+n.id,'Certificate of Insurance · '+n.from):'')+(a&&a.s<2&&st(n)<5?lk('Agreement Not Signed',`GrovePB.goItem(${J(a.id)})`,'ag.'+n.id,'Equipment Rental Agreement · '+n.from):'')};
  // quantity × each = total
  function costH(n){const u=n.u?' '+e(n.u)+(qn(n)===1?'':'s'):'',Q=qn(n)+u;const t=seeMoney()&&!free(n)&&!n.cut?num(mny(n.id).est):null;if(t==null)return `<span class="nx-cx"><span>${Q}</span></span>`;const ea=eachOf(n);
    return `<span class="nx-cx"><span>${ea!=null?`${Q} × ${money(ea)}`:`${Q} for`}</span>${ea!=null?'<span class="eq">=</span>':''}<b>${money(t)}</b></span>`}
  // the price of each, when it comes out even
  function eachOf(n){const t=num(mny(n.id).est);if(t==null)return null;const a=r2(t/qn(n));return r2(a*qn(n))===t?a:null}
  const diffH=(n,L)=>L.map(d=>`<span class="nx-df" ${stop}><b class="nx-rd">${d.w}</b>${can(n.dept)?`${d.yes?btn(d.yes,`GroveNeeds.dyes('${n.id}','${d.k}')`,`dy.${n.id}.${d.k}`,'s k'):''}${btn(d.no,`GroveNeeds.dno('${n.id}','${d.k}')`,`dn.${n.id}.${d.k}`,'s')}`:''}</span>`).join('');
  function rowH(n){const d=daysOf(n),sc=scenesOf(n),P=probs(n),L=linksOf(n);
    return `<div class="${rc(n)}" ${rowA(n)}><span class="xit"><span class="xnm">${nameH(n)}</span><span class="xsl">${srcL(n)}</span>${P.length||L?`<span class="xsl">${red(P)}${L}</span>`:''}</span><span class="xwb"><span class="xdy"><span>${n.cut?'':dayW(d)}</span>${sc.length?`<small>Sc ${e(sc.join(', '))}</small>`:''}</span><span>${e(who(n.own))}</span></span>${costH(n)}${stT(n)}${diffH(n,live(n))}</div>`}
  const NH=()=>hr(['Item',['<span>Needed</span><span>Owner</span>','xwb'],[seeMoney()?'Quantity × Each = Total':'Quantity','xr'],'Status']);
  const gridC=()=>`nx-l${seeMoney()?'':' xnc'}`;

  // ---- when a page opens
  const VW={at:'',gimp:{},dn:{},ord:null,imp:{},ydf:{},T0:null,tord:null,tdf:{},rv0:null,n0:0};
  function enter(){const N=needs();Object.assign(VW,{dn:{},ydf:{},T0:null,tord:null,tdf:{},n0:N.length});for(const n of N)if(over(n))VW.dn[n.id]=1;
    const im=d=>{const L=N.filter(n=>!n.gear&&n.dept===d&&!gone(n));return L.some(n=>probs(n).length||live(n).length)?2:L.some(n=>!n.cut&&st(n)<4)?1:0};const D=DEPTS.filter(canDept);VW.imp={};for(const d of D)VW.imp[d]=im(d);VW.ord=D.slice().sort((a,b)=>VW.imp[b]-VW.imp[a]||DEPTS.indexOf(a)-DEPTS.indexOf(b));
    VW.gimp={};if(page==='Gear')for(const r of gearRows())VW.gimp[r.id]=r.short>0?1:0;rv0();heal()}
  const rv0=()=>{VW.rv0={};for(const n of needs())if(returns(n)&&st(n)>=4)VW.rv0[n.id]=st(n)<5};
  // a lead without money changed how many: the unpaid entry catches up when someone who can see money opens the page
  function heal(){if(!editMoney()||!window.GroveBBX)return;try{for(const n of needs()){const m=mny(n.id),r=exOf(n.id,m),v=vpOf(n.id,m);if(r&&r.est&&r.sn&&r.sn.amt!==num(m.est)||v&&!v.paid&&v.sn&&v.sn.amt!==num(m.est))sync(n.id)}}catch(x){console.error(x)}}
  const isDone=n=>VW.dn[n.id]&&over(n);
  const hitQ=n=>!q||(n.n+' '+(n.from||'')+' '+who(n.own)).toLowerCase().includes(q.toLowerCase());
  const FL={'All':()=>true,'Still to Get':n=>!n.cut&&st(n)<4,'Problems':n=>probs(n).length>0||live(n).length>0};
  // BD63: what an account's needs add up to, past what the latest locked version holds for it
  const overL=GroveCache.once(()=>{if(!seeMoney()||!window.GroveBB||!H().canSee('budget'))return {v:null,L:[]};try{if(!Object.keys(GroveBB.chart()||{}).length){if(!overL._ld){overL._ld=1;GroveBB.load().then(()=>{GroveCache.gen++;if(GroveBoard.tool()==='needs')render()})}return {v:null,L:[],w:1}}
      const id=GroveBB.lastLocked();if(!id)return {v:null,L:[]};const X=GroveBB.inVer(id,()=>GroveBB.calc(GroveBB.LN(id)));const BA={},old=GroveBB.BB().kv!==2;for(const k in X.acc){const a=old?String(GroveBB.K(k)):String(k);BA[a]=(BA[a]||0)+(X.acc[k].t||0)}/* a budget not opened since the Koster chart still has its old codes */const B={};
      for(const n of needs()){if(gone(n)||!sees(n))continue;const v=budAmt(n,mny(n.id));if(!v)continue;const a=String(mny(n.id).acct||acctFor(n));(B[a]=B[a]||{a,t:0,N:[]}).t+=v;B[a].N.push(n.id)}
      const ver=GroveBB.BB().vers.find(z=>z.id===id);return {v:ver,L:Object.values(B).map(x=>{const b=r2(BA[x.a]||0);return Object.assign(x,{t:r2(x.t),b,o:r2(x.t-b)})}).filter(x=>x.o>0).sort((a,b)=>b.o-a.o)}}catch(x){console.error(x);return {v:null,L:[]}}});

  // ---- Needs
  function reviewH(ed,gear){const R=needs().filter(n=>!!n.gear===!!gear&&sees(n)&&gone(n));if(!R.length)return '';const pl=n=>{const l=((window.GroveSPD&&GroveSPD.links())||[]).find(x=>x.id===n.sp.p);return l?lk(e(T(l.n||l.name||'Shot Plot')),`GroveNeeds.plan('${n.id}')`,'pl.'+n.id):''};
    return grpH(gear?'revg':'rev','Needs Review',R.length,()=>`<div class="nx-l xrv">${R.map(n=>`<div class="${rc(n)}" ${rowA(n)}><span class="xit"><span class="xnm">${nameH(n)}</span><span class="xsl">${srcL(n)} · ${e(n.dept)}</span><span class="xsl"><span class="nx-pr">No Longer on the Plan</span>${pl(n)}</span></span>${costH(n)}<span class="xac">${ed&&canDept(n.dept)?btn('Remove',`GroveNeeds.planKeep('${n.id}',0)`,'px.'+n.id,'s k')+btn('Keep',`GroveNeeds.planKeep('${n.id}',1)`,'pk.'+n.id,'s'):''}</span></div>`).join('')}</div>`,true)}
  function sugH(ed){if(!ed)return '';const L=sugg().filter(x=>canDept((sdDept(x)||[])[0]));if(!L.length)return '';
    return grpH('sug',(H().doc.settings||{}).sd?'From Script Desk':'From the Breakdown',L.length,()=>`<div class="nx-l xsg">${L.map(x=>{const sc=elScenes(x.id).sort((a,b)=>parseFloat(a)-parseFloat(b)),ds=[...new Set(sc.map(s=>dayOf(dayBoard(),s)).filter(Boolean).map(Number))].sort((a,b)=>a-b);
      return `<div class="nx-rw still"><span class="xit"><span class="xnm">${e(T(x.name))}</span><span class="xsl">${e(sdDept(x)[0])}</span></span><span class="xdy"><span>${dayW(ds)}</span><small>Sc ${e(sc.join(', '))}</small></span><span class="nx-cx"><span>${+x.qty||1}</span></span><span class="xac">${btn('Add',`GroveNeeds.sdAdd('${x.id}')`,'sa.'+x.id,'s k')}${btn('Ignore',`GroveNeeds.sdIgn('${x.id}')`,'si.'+x.id,'s')}</span></div>`}).join('')}</div>`,false,btn('Add All','GroveNeeds.sdAll()','sall','s'))}
  // on Gear, lines: the Equipment lines ignored there
  function ignoredH(ed,lines){const c=cfg(),L=[];for(const r of lines||[])L.push([r.nm,`${r.open} Short`,'eq',r.e.id,r.d]);if(!lines&&ed&&typeof EL!=='undefined')for(const x of Object.values(EL)){const id=x.id;if(igd(c,x)&&sdDept(x)&&canDept(sdDept(x)[0])&&elScenes(id).length&&!needs().some(n=>n.el===id))L.push([x.name,'From the Breakdown','sug',id])}
    for(const n of needs()){if(!!n.gear!==!!lines||!sees(n)||gone(n))continue;for(const d of diffs(n))if(d.ig)L.push([n.n,d.w,d.k,n.id,n.dept]);if(seeMoney()){const o=owed(n);if(o&&!owedOn(n))L.push([n.n,owedW(o),'o',n.id,n.dept])}}
    if(!L.length)return '';return grpH('ign','Ignored',L.length,()=>`<div class="nx-l xig">${L.map(([t,w,k,id,dp])=>`<div class="nx-rw still"><span class="xit"><span class="xnm">${e(T(t))}</span></span><span>${e(w)}</span><span class="xac">${ed&&(!dp||canDept(dp))&&(k!=='o'||editMoney())?btn('Restore',`GroveNeeds.restore('${k}','${id}')`,`rs.${k}.${id}`,'s'):''}</span></div>`).join('')}</div>`,false)}
  function needsHTML(){const ed=canEdit(),mon=seeMoney(),N=needs().filter(n=>sees(n)&&!gone(n));if(!VW.ord||!VW.n0&&N.length)enter();const O=overL();
    if(filt==='Over Budget'&&!mon)filt='All';const c=k=>N.filter(FL[k]).length,inc=mon?incFacts().length:0;
    let h=headH('Needs','',`<input class="nx-srch" type="search" data-k="q" placeholder="Search" aria-label="Search needs" value="${e(q)}" oninput="GroveNeeds.search(this.value)">${ed?btn('+ Need','GroveNeeds.newNeed()','new','o'):''}`)
      +tabsH([['All',N.length],['Still to Get',c('Still to Get')],['Problems',c('Problems'),1]].concat(mon?[['Over Budget',O.L.length,1]]:[]),filt,'filt')
      +(mon?`<div class="nx-fig"><span><b>${money(N.reduce((s,n)=>s+(n.cut||free(n)?0:num(mny(n.id).est)||0),0))}</b>Estimate</span>${inc?lk(`<b>${inc}</b> Waiting in Incoming`,'GroveNeeds.toInc()','inc'):''}${filt==='Over Budget'&&O.v?`<span class="nx-vs">Against ${e(O.v.n||O.v.name||'Locked')} ${LOCK}</span>`:''}</div>`:'');
    if(filt==='Over Budget'){const L=O.L.map(x=>[x,x.N.map(get).filter(n=>n&&hitQ(n))]).filter(x=>x[1].length);
      return h+(L.length?L.map(([x,V],i)=>grpH('ov:'+x.a,GroveBB.acctText(x.a)||x.a,`<span class="nx-ov">Needs ${money(x.t)} · Budget ${money(x.b)} · <b class="nx-rd">${money(x.o)} Over</b></span>`,()=>`<div class="nx-l">${NH()}${V.map(rowH).join('')}</div>`,i<2,lk('Open Account',`GroveNeeds.toAcct('${x.a}')`,'oa.'+x.a))).join(''):noneH(O.w?'Budget & Books Is Loading':q&&O.L.length?'No Matches':O.v?'Nothing Is Over Budget':'No Locked Version Yet'))}
    const all=filt==='All'&&!q,f=n=>FL[filt](n)&&hitQ(n);let any=0;if(all)h+=reviewH(ed)+sugH(ed);
    for(const d of VW.ord){const A=N.filter(n=>!n.gear&&n.dept===d),R=A.filter(f);if(!all&&!R.length)continue;any=1;const On=all?R.filter(n=>!isDone(n)):R,Dn=all?R.filter(isDone):[],g=A.filter(FL['Still to Get']).length,p=A.filter(FL.Problems).length,ld=(cfg().lead[d]||[])[0]||'';
      const lead=H().isOwner()?`<label class="nx-ld">Lead<select data-k="ld.${kx(d)}" aria-label="${e(d)} lead" onchange="GroveNeeds.lead('${e(d)}',this.value)"><option value=""></option>${ppl().map(x=>`<option value="${x.id}" ${x.id===ld?'selected':''}>${e(who(x.id))}</option>`).join('')}</select></label>`:ld&&who(ld)?`<span class="nx-ld">Lead <b>${e(who(ld))}</b></span>`:'';const dk='dn:'+d,dop=fo(dk,false);
      h+=grpH('d:'+d,d,[p?`<b class="nx-rd">${p} Problem${p>1?'s':''}</b>`:'',g?`${g} to Get`:'',!g&&!p?(A.length?'All Here':'None Yet'):''].filter(Boolean).join(' · '),()=>`<div class="${gridC()}">${On.length?NH()+On.map(rowH).join(''):''}${all&&can(d)?`<div class="nx-add"><input class="nd-add" data-k="add.${kx(d)}" placeholder="Add a Need" aria-label="Add a need to ${e(d)}" onkeydown="if(event.key==='Enter'&&!event.metaKey&&!event.ctrlKey&&this.value.trim()){event.preventDefault();GroveNeeds.add('${e(d)}',this.value)}"></div>`:''}</div>${Dn.length?`<div class="nx-dn"><button type="button" class="nx-gb" data-k="g.${kx(dk)}" aria-expanded="${dop}" onclick="GroveNeeds.fold(${J(dk)},0)"><span class="nx-car">${dop?'▾':'▸'}</span><span><b>Done</b> ${Dn.length}</span></button>${dop?`<div class="${gridC()}">${Dn.map(rowH).join('')}</div>`:''}</div>`:''}`,!all||VW.imp[d]===2||d===VW.ord[0],lead)}
    const G=N.filter(n=>n.gear&&f(n));if(G.length){any=1;const gg=G.filter(FL['Still to Get']).length,p=G.filter(FL.Problems).length;h+=grpH('gear','Gear',[p?`<b class="nx-rd">${p} Problem${p>1?'s':''}</b>`:'',gg?gg+' to Get':''].filter(Boolean).join(' · '),()=>`<div class="${gridC()}">${NH()}${G.map(rowH).join('')}</div>`,!all,lk('Open Gear',"go('Gear')",'gG'))}
    if(!any)h+=noneH(q?'No Matches':filt==='Problems'?'No Problems':filt==='Still to Get'?'Nothing Left to Get':'No Needs Yet');
    return h+(all?ignoredH(ed):'')}

  // ---- the need panel. Its sections open by what comes next; one shut shows its value
  function panelHTML(id){const n=get(id);if(!n)return '';const c=canEdit()&&sees(n)&&!n.cut,s=st(n),m=mny(id),mon=seeMoney(),em=editMoney()&&!n.cut,P=probs(n),L=live(n);
    const ro=v=>`<span class="nx-ro">${v||'Not Set'}</span>`,F=(l,h,x)=>`<label class="nx-f ${x||''}"><span>${l}</span>${h}</label>`;
    const inp=(l,k,v,o)=>{o=o||{};const on=o.m?em:c;return F(l,on&&!o.ro?`<input class="nx-in${o.da?' da':''}${o.m?' xr':''}" data-k="p.${k}" ${o.type?`type="${o.type}"`:'autocomplete="off"'} ${o.num?'inputmode="decimal"':''} value="${e(v??'')}" ${o.ph?`placeholder="${e(o.ph)}"`:''} aria-label="${e(l.replace(/<.*/,''))}" onchange="GroveNeeds.${o.m?'setM':'set'}('${id}','${k}',this.value)">`:ro(o.type==='date'?e(wd(v)):e(v??'')),o.c)};
    const date=(l,k,v,auto)=>inp(l,k,v||auto,{type:'date',da:!v&&!!auto});
    const sel_=(l,k,O,v,t)=>F(l,c?`<select class="nx-in" data-k="p.${k}" aria-label="${e(l)}" onchange="GroveNeeds.set('${id}','${k}',this.value)">${O.map(([a,b])=>`<option value="${e(a)}" ${a===v?'selected':''}>${e(b)}</option>`).join('')}</select>`:ro(e(t)));
    const person=(l,k,v,alt)=>sel_(l,k,[['','']].concat(ppl().map(p=>[p.id,whoLong(p.id)])),v||'',who(v)||alt||'');
    const sec=(k,t,val,body,d)=>{const o=fo('p:'+k,d);return `<section class="nx-ps"><button type="button" class="nx-psh" data-k="ps.${k}" aria-expanded="${o}" onclick="GroveNeeds.fold('p:${k}',${d?1:0})"><span class="nx-gt">${t}</span><span class="xcv">${o?'':val||''}</span><span class="nx-car">${o?'▾':'▸'}</span></button>${o?`<div class="nx-psb">${body()}</div>`:''}</section>`};
    const lv=(v,act,k)=>`<button type="button" class="nx-lv" data-k="p.${k}" onclick="${act}"><span>${v}</span>${LM}</button>`;
    const ds=daysOf(n),scs=scenesOf(n),W=words(n),meal=isMeal(n);
    let h=`<div class="nx-pn"><div class="nx-ph"><button type="button" class="nx-bk" data-k="pback" onclick="GroveNeeds.pick(null)">‹ ${page}</button><div class="nx-pt">${c?`<span class="nx-nmw" data-v="${e(T(n.n||''))}"><textarea class="nx-nm" rows="1" data-k="p.n" aria-label="Item" oninput="this.parentNode.dataset.v=this.value" onkeydown="if(event.key==='Enter'){event.preventDefault();event.stopPropagation();this.blur()}" onchange="GroveNeeds.set('${id}','n',this.value.replace(/\\s+/g,' ').trim())">${e(T(n.n||''))}</textarea></span>`:`<h2>${e(T(n.n))}</h2>`}<div>${e(n.dept)}${who(n.own)?' · '+e(who(n.own)):''}</div><div class="xtg">${stT(n)}${P.map(p=>`<span class="gz-tag p">${e(p)}</span>`).join('')}</div></div><button type="button" class="x" aria-label="Close" data-k="pclose" onclick="GroveNeeds.pick(null)">✕</button></div>`;
    if(!n.cut)h+=`<div class="nx-steps steps" role="group" aria-label="Step">${W.map((w,i)=>`<button type="button" data-k="ps${i}" ${c?'':'disabled'} aria-pressed="${i+1===s}" class="${i+1===s?'on':i+1<s?'past':''}" onclick="GroveNeeds.set('${id}','st',${i+1})">${w}</button>`).join('')}</div>`;
    const o=mon?owedOn(n):0;
    if(L.length||gone(n)||o)h+=`<div class="nx-pdf">${diffH(n,L)}${gone(n)?`<span class="nx-df"><b class="nx-rd">No Longer on the Plan</b>${c?btn('Remove',`GroveNeeds.planKeep('${id}',0)`,'ppx','s k')+btn('Keep',`GroveNeeds.planKeep('${id}',1)`,'ppk','s'):''}</span>`:''}${o?`<span class="nx-df"><b class="nx-rd">${owedW(o)}</b><span>Paid ${money(paidOf(id,m)+pay2(id))} · Now ${money(num(m.est))}</span>${em?`${o>0?btn('Add Payment',`GroveNeeds.addPay('${id}')`,'pay2','s k'):''}${btn('Ignore',`GroveNeeds.oig('${id}')`,'oig','s')}`:''}</span>`:''}</div>`;
    // What and When
    const chips=ds.length&&scs.length?`<div class="nx-chips">${ds.map(d=>{const on=scs.filter(x=>+dayOf(dayBoard(),x)===d);return lk(`Day ${d}${on.length?' · Sc '+e(on.join(', ')):''}`,`GroveNeeds.toDay(${d})`,'dc.'+d)}).join('')}</div>`:'';
    const byEl=n.el&&typeof EL!=='undefined'&&EL[n.el],DL=n.gear?GDEPTS:DEPTS,planS=onPlan(n)&&!n.sc&&!n.days&&scs.length;
    h+=sec('item','What and When',`${qn(n)} · ${dayW(ds)}`,()=>`<div class="nx-g2">${sel_('Source','src',SRC.map(([k,l])=>[k,T(l)]),n.src||'buy',T(SW[n.src||'buy']))}${inp(n.meal?'Headcount':'Quantity'+(n.u?` · ${e(n.u)}s`:''),'q',qn(n),{num:1,da:!!(n.meal&&n.auto)})}${sel_('Department','dept',DL.map(d=>[d,d]),n.dept,n.dept)}${person('Owner','own',n.own)}${byEl?`<div class="nx-f full"><span>Scenes and Days</span>${chips||ro(scs.length?'Sc '+e(scs.join(', ')):'Not in the Script')}</div>`:inp('Scenes','sc',n.sc||(planS?scs.join(', '):''),{ph:'3, 10',da:!!planS})+inp('Days','days',n.days||(ds.length?runs(ds):''),{ph:'1-5',da:!n.days&&ds.length>0})}${n.dept==='Vehicles'?inp('Vehicle Holds (lbs)','cap',n.cap,{num:1}):''}</div>${byEl?'':chips}`,true);
    if(n.gear){const it=lineOf(n.gk),sf=it?schoolFor(it,cfg()):null,has=isNYU()&&((cfg().school||{}).items||[]).length,er=it?{e:it,sf,sc:Math.min(+it.q||0,sf.q)}:null;h+=sec('cov','Equipment Line',it?`${+it.q||0} Needed`:'None',()=>it?`<div class="nx-g2"><div class="nx-f"><span>Needed</span>${lv(+it.q||0,"GroveShell.tool('seq','Equipment')",'eq')}</div>${has?`<div class="nx-f"><span>School Gear Covers</span>${schoolB(er,c)}</div>`:''}</div>`:`<div class="nx-g2">${F('Needed',ro(qn(n)))}</div>`,s<3)}
    const pu=n.pu||(returns(n)||n.src==='rent'?puAuto(n):'');
    h+=sec('get','Getting It',[n.from?e(T(n.from)):'',s<3&&n.by?`${V3[n.src||'buy']} By ${sd(n.by)}`:pu?`${n.src==='borrow'?'Collect':'Pick Up'} ${sd(pu)}`:''].filter(Boolean).join(' · '),()=>`<div class="nx-g2">${c&&window.GroveCombo?F('From',GroveCombo.ext('nd:'+id,'ven',n.from,v=>GroveNeeds.set(id,'from',v),'From')):inp('From','from',n.from)}${person('Brings It to Set','brings',n.brings,who(n.own))}${inp(V3[n.src||'buy']+' By','by',n.by,{type:'date'})}${date(n.src==='borrow'?'Collect On':'Pick Up On','pu',n.pu,returns(n)||n.src==='rent'?puAuto(n):'')}</div>`,s<4);
    if(BACK(n.src))h+=sec('ret','Returning It',s===5?'Back'+(n.retAt?' '+sd(n.retAt):''):[retD(n)?'By '+sd(retD(n)):'',e(who(n.retWho||n.own))].filter(Boolean).join(' · '),()=>`<div class="nx-g2">${date('Return By','ret',n.ret,retAuto(n))}${person('Who Returns It','retWho',n.retWho,who(n.own))}${n.src==='bar'?inp('Keeping','keep',n.keep??0,{num:1}):inp('Replacement Value','rv',n.rv)}${inp('Lost or Damaged','lost',n.lost,{c:'full'})}</div>`,s===4);
    if(mon){const X1=exOf(id,m),V1=vpOf(id,m),pd=paidOf(id,m),rf=refund(n,m),ct=cost(n,m),tot=num(m.est),ea=tot==null?null:eachOf(n)??r2(tot/qn(n)),a=m.acct||acctFor(n),w=incFacts().some(x=>x.n.id===id),cd=X1&&X1.card||m.card||'',cards=ledger().cards||[],b0=m.bud&&!/\|1$/.test(m.bud),pv=b0&&window.GroveBB?(GroveBB.BB().vers||[]).find(v=>v.id===GroveBB.BB().cv):null;const A=c&&em;
      h+=sec('mny','Money',free(n)?'No Cost':pd!=null?money(pd)+' Paid':tot!=null?money(tot)+' Estimate':'Unpriced',()=>free(n)?ro('No Cost'):`<div class="nx-g2">${inp('Each','each',ea==null?'':money(ea),{m:1,da:tot!=null&&m.ea==null})}${inp('Estimate','est',tot==null?'':money(tot),{m:1,da:m.ea!=null})}<div class="nx-f full"><span>Account</span>${acctSel(id,a,A)}</div>${inp('Paid','paid',pd==null?'':money(pd),{m:1})}${F('Paid By',em?`<select class="nx-in" data-k="p.card" aria-label="Paid By" onchange="GroveNeeds.setM('${id}','card',this.value)"><option value=""></option>${cards.map(x=>`<option value="${x.id}" ${x.id===cd?'selected':''}>${e(x.name||T(x.kind)||'Card')}</option>`).join('')}</select>`:ro(e((cards.find(x=>x.id===cd)||{}).name||'')))}${n.src==='bar'?F('Refund Expected',`<span class="nx-in da xr">${rf==null?'&nbsp;':money(rf)}</span>`)+`<div class="nx-f"><span>Refund In</span><label class="nx-ck nx-ro"><input type="checkbox" data-k="p.rf" ${refIn(n,m)?'checked':''} ${em&&rf?'':'disabled'} onchange="GroveNeeds.setM('${id}','refIn',this.checked?'1':'')">${refIn(n,m)?'In':'Not Yet'}</label></div>`:''}${F('Cost',`<span class="nx-in da xr">${ct==null?'&nbsp;':money(ct)}</span>`)}</div>
        <div class="nx-ml">${X1&&!V1?lk(X1.est?'Expense · Estimate':'Expense · Paid',`GroveBBX.at(${J(X1.id)})`,'led'):V1?lk(V1.paid?'Vendor Payment · Paid':`Vendor Payment · Due ${sd(V1.due)}`,`GroveNeeds.toVp(${J(V1.id)})`,'led'):A&&(tot!=null||pd!=null)?n.src==='rent'?s>=3?btn('Add to Vendor Payments',`GroveNeeds.vendPay('${id}')`,'padd','s'):'':btn('Add to Expenses',`GroveNeeds.expense('${id}')`,'padd','s'):''}${(ledger().p2[id]||[]).map(v=>lk(`Vendor Payment · ${money(num(v.amt)||0)} ${v.paid?'Paid':'Due'}`,`GroveNeeds.toVp(${J(v.id)})`,'p2.'+v.id)).join('')}${w?lk('Waiting in Incoming','GroveNeeds.toInc()','linc')+(A&&H().canEdit(['budget'])?btn('Send to Budget',`GroveNeeds.send('${id}')`,'send','s'):''):pv?lk('In '+e(pv.n||pv.name||'the Budget'),`GroveNeeds.toAcct('${a}')`,'lbud'):''}</div>`,s===3)}
    {let fh='',ft='';try{if(window.GroveHat){fh=GroveHat.fitHTML('need',n,'','GroveNeeds.fit',c);ft=GroveHat.fitText('need',n,'')}}catch(x){}if(fh)h+=sec('req','Requirements',e(T(ft)),()=>fh,false)}
    {const C=coi(n),A=era(n);if(C||A)h+=sec('pap','Paperwork',C&&C.st<4?'Certificate Not Sent':A&&A.s<2?'Agreement Not Signed':C?'Certificate Sent':'Agreement Signed',()=>(C?`<div class="nx-f full"><span>Certificate of Insurance · ${e(T(n.from))}</span>${lv(C.st<4?'<b class="nx-rd">Not Sent</b>':'Sent',`GroveClear.open('Insurance',${J(C.id)})`,'ct')}</div>`:'')+(A?`<div class="nx-f full"><span>Equipment Rental Agreement · ${e(T(n.from))}</span>${lv(A.s<2?'<b class="nx-rd">Not Signed</b>':'Signed',`GrovePB.goItem(${J(A.id)})`,'ag')}</div>`:''),false)}
    const hasP=n.ph&&window.GroveImg&&GroveImg.has(n.ph);
    h+=sec('note','Notes and Photo',[n.note?'Note':'',n.ph?'Photo':''].filter(Boolean).join(' · ')||'None',()=>`<div class="nx-np">${c?`<textarea class="nx-in" rows="4" data-k="p.note" aria-label="Notes" placeholder="Notes" onchange="GroveNeeds.set('${id}','note',this.value)">${e(n.note||'')}</textarea>`:`<p>${e(n.note||'No Notes')}</p>`}${hasP?`<span class="nx-phx"><img src="${GroveImg.src(n.ph)}" alt="${e(n.n)}" onclick="window.open(this.src)">${c?`<button type="button" aria-label="Remove Photo" data-k="phx" onclick="GroveNeeds.noPhoto('${id}')">✕</button>`:''}</span>`:c?`<button type="button" class="nx-phb" data-k="phb" ${phBusy===id?'disabled':''} onclick="GroveNeeds.photo('${id}')">${phBusy===id?'Adding':'+ Photo'}</button>`:''}</div>`,!!n.note);
    if(canEdit()&&sees(n))h+=`<div class="nx-ft">${n.cut?btn('Restore',`GroveNeeds.cut('${id}',0)`,'pcut','s k'):btn('Cut',`GroveNeeds.cut('${id}',1)`,'pcut','s')+btn('Duplicate',`GroveNeeds.dup('${id}')`,'pdup','s')}<span class="sp"></span>${btn('Delete',`GroveNeeds.del('${id}')`,'pdel','s')}</div>`;
    return h+'</div>'}

  // ---- By Day
  function byDayHTML(){const ks=dayKeys();if(!ks.length)return headH('By Day')+noneH('No Shoot Days Yet');const d=curDay(),N=onDay(d),I=dayInfo(d),rdy=(n,x)=>!!(n.ready||{})[x];
    let h=headH('By Day',[`Day ${d}`,wd(isoOf(d)),e(I.loc),I.scs.length?'Sc '+e(I.scs.join(', ')):''].filter(Boolean).join(' · '),swH(['Department','Scene','Person'],dayBy,'dayBy')+prBtn('day'))
      +`<div class="nx-dys" role="tablist">${ks.map(x=>{const A=onDay(x),k=A.filter(n=>rdy(n,x)).length;return `<button type="button" role="tab" data-k="day.${x}" class="nx-dc${x===d?' on':''}" aria-selected="${x===d}" onclick="GroveNeeds.day(${x})"><span><b>${x}</b> ${isoOf(x)?isoOf(x)===today()?'Today':sd(isoOf(x)):''}</span><small>${A.length?k===A.length?'All Ready':`${k} of ${A.length} Ready`:'Nothing Needed'}</small></button>`}).join('')}</div>`;
    if(!N.length)return h+noneH('Nothing Needed This Day');
    for(const [t,R] of dayGroups(d,N,I)){if(!R.length)continue;const k=R.filter(n=>rdy(n,d)).length,key=d+dayBy+t;if(!(key in VW.ydf))VW.ydf[key]=k<R.length;
      h+=grpH('y:'+dayBy+t,t,k===R.length?'All Ready':`${k} of ${R.length} Ready`,()=>`<div class="nx-l xbd">${hr(['Ready','Item','Scenes','Brings It'])}${R.map(n=>{const sc=scenesOf(n).filter(x=>+dayOf(dayBoard(),x)===d),w=who(bringer(n));return `<div class="${rc(n)}" ${rowA(n)}><label class="nx-ckc" ${stop}><input type="checkbox" data-k="rd.${n.id}" aria-label="${e(n.n)} Ready" ${rdy(n,d)?'checked':''} ${can(n.dept)?'':'disabled'} onchange="GroveNeeds.ready('${n.id}',${d},this.checked)"></label><span class="xit"><span class="xnm">${nameH(n)}${xq(n)}</span>${st(n)<4?`<span class="xsl">${stT(n)}${red(probs(n).filter(p=>/^Late|Owner/.test(p)))}</span>`:''}</span><span>${sc.length?'Sc '+e(sc.join(', ')):'All Day'}</span><span>${w?e(w):'<b class="nx-rd">No One Yet</b>'}</span></div>`}).join('')}</div>`,VW.ydf[key])}
    const B=N.filter(n=>returns(n)&&st(n)<5&&daysOf(n).at(-1)===d);if(B.length)h+=grpH('y:back','Goes Back After Day '+d,B.length,()=>`<div class="nx-l xbk">${hr(['Item','From','Return By','Who Returns It'])}${B.map(n=>`<div class="nx-rw" data-nd="${n.id}" onclick="${grow(n)}"><span class="xit"><span class="xnm">${nameH(n)}</span></span><span>${e(T(n.from))}</span><span>${e(wd(retD(n)))}</span><span>${e(who(n.retWho||n.own))}</span></div>`).join('')}</div>`,false);
    return h}

  // ---- To Do: the errands as they were when the page opened. One that's done stays in its place, marked, until you leave
  const tkey=x=>x.n?x.n.id+x.to:'sch'+x.school;
  function tlist(){const A=tasks(),sch=(cfg().school||{});if(!VW.T0)VW.T0=A.map(x=>({k:tkey(x),id:x.n&&x.n.id,when:x.when,verb:x.verb,who:x.who,where:x.where,to:x.to,school:x.school,label:x.label,back:x.back}));
    const O=VW.T0.map(o=>{const l=A.find(x=>tkey(x)===o.k);if(l)return l;const n=o.id&&get(o.id);if(n&&!n.cut&&st(n)>=o.to)return Object.assign({},o,{n,done:1});if(o.school&&sch[o.school])return Object.assign({},o,{done:1});return null}).filter(Boolean);
    const h=new Set(O.map(x=>x.n?x.n.id:'sch'));return O.concat(A.filter(x=>!h.has(x.n?x.n.id:'sch')))}
  const todoN=()=>{const t=today();return tasks().filter(x=>x.when&&x.when<=t).length};
  function todoHTML(){const A=tlist(),t=today(),ks=dayKeys(),wrap=ks.length?isoOf(ks.at(-1)):'',late=x=>x.when&&x.when<t;
    const when=x=>late(x)?'Overdue':x.when===t?'Today':!x.when?'No Date Yet':!wrap||x.when<=wrap?'Before Wrap':'After Wrap',c=k=>A.filter(x=>!x.done&&when(x)===k).length;
    let h=headH('To Do','',swH(['Person','Date'],todoBy,'todoBy')+prBtn('todo'))+figs([c('Overdue')?[c('Overdue'),'Overdue','nx-rd']:null,[c('Today'),'Today'],[c('Before Wrap'),'Before Wrap'],[c('After Wrap'),'After Wrap']]);
    if(!A.length)return h+noneH('Nothing to Do Right Now');
    const row=x=>{const n=x.n,id=n?n.id:'sch',w=who(x.who);return `<div class="nx-rw${n&&sel===n.id?' on':''}" ${n?rowA(n):`tabindex="0" data-k="r.sch" onclick="GroveNeeds.toSchool()"`}><span class="${late(x)&&!x.done?'nx-rd xb':''}">${x.when?e(wd(x.when)):'No Date Yet'}</span><span class="xit"><span class="xnm"><span class="xvb">${GroveHouse.cap(x.verb)}</span> ${n?nameH(n)+xq(n):'School Gear '+LM}</span>${n&&n.note?`<span class="xsl">${e(n.note)}</span>`:''}</span><span>${e(T(x.where))}</span>${todoBy==='Date'?`<span>${w?e(w):'<b class="nx-rd">No One Yet</b>'}</span>`:''}<span class="xac">${x.done?n?stT(n):'<span class="nx-st s4">Done</span>':(n?can(n.dept):canEdit())?btn('Mark '+(n?words(n)[x.to-1]:x.school==='got'?'Picked Up':'Returned'),n?`GroveNeeds.set('${id}','st',${x.to})`:`GroveNeeds.school('${x.school}',true)`,'st.'+id,'s'):''}</span></div>`};
    const H1=hr(['When','Errand','Where'].concat(todoBy==='Date'?['Who','']:['']));
    if(todoBy==='Date'){for(const k of ['Overdue','Today','No Date Yet','Before Wrap','After Wrap']){const R=A.filter(x=>when(x)===k);if(R.length)h+=grpH('t:'+k,k,R.length,()=>`<div class="nx-l xtd xdt">${H1}${R.map(row).join('')}</div>`,k!=='After Wrap')}return h}
    const by={};for(const x of A)(by[who(x.who)?x.who:'']=by[who(x.who)?x.who:'']||[]).push(x);const old=(VW.tord||[]).filter(k=>by[k]);const n_=(k,f)=>by[k].filter(f).length;
    VW.tord=old.concat(Object.keys(by).filter(k=>!old.includes(k)).sort((a,b)=>(b==='')-(a==='')||n_(b,late)-n_(a,late)||n_(b,x=>x.when===t)-n_(a,x=>x.when===t)||by[b].length-by[a].length));
    const quiet=!A.some(x=>!x.done&&x.when&&x.when<=t);VW.tord.forEach((k,i)=>{const R=by[k],l=R.filter(x=>!x.done&&late(x)).length,y=R.filter(x=>!x.done&&x.when===t).length;if(!(k in VW.tdf))VW.tdf[k]=!!(l||y)||quiet&&!i;
      h+=grpH('t:'+k,k?who(k):'No One Yet',[l?`<b class="nx-rd">${l} Overdue</b>`:'',y?`${y} Today`:'',!l&&!y?`${R.filter(x=>!x.done).length} Coming Up`:''].filter(Boolean).join(' · '),()=>`<div class="nx-l xtd">${H1}${R.map(row).join('')}</div>`,VW.tdf[k])});
    return h}

  // ---- Returns
  function returnsHTML(){const ed=canEdit(),mon=seeMoney(),em=editMoney(),c=cfg(),t=today();const A=needs().filter(n=>returns(n)&&st(n)>=4&&sees(n)),out=n=>st(n)<5,sch=isNYU()&&c.school&&(c.school.items||[]).length&&c.school.got&&!myLead()?c.school:null,D=myLead()||!isNYU()?[]:(c.drop||[]).filter(x=>x.out||x.item);
    const nO=A.filter(out).length+(sch&&!sch.ret?1:0)+D.filter(x=>!x.done).length,nD=A.filter(n=>!out(n)).length+(sch&&sch.ret?1:0)+D.filter(x=>x.done).length,inF=o=>retF==='All'||(retF==='Still Out')===!!o,V=n=>inF(VW.rv0&&n.id in VW.rv0?VW.rv0[n.id]:out(n));
    let a=0,b=0,z=0;for(const n of A)if(n.src==='bar'){const m=mny(n.id),r=refund(n,m)||0;if(refIn(n,m))b+=r;else a+=r;z+=after(n,m)||0}
    let h=headH('Returns','',prBtn('ret'))+tabsH([['Still Out',nO],['Done',nD],['All',nO+nD]],retF,'retF')+(mon&&A.some(n=>n.src==='bar')?figs([[money(a),'Refunds to Come'],[money(b),'Refunds In'],[money(z),'Cost After Returns']]):''),any=0;
    const ck=(k,l,on,dis,act)=>`<label class="nx-ckc" ${stop}><input type="checkbox" data-k="${k}" aria-label="${e(l)}" ${on?'checked':''} ${dis?'disabled':''} onchange="${act}"></label>`;
    const row=n=>{const m=mny(n.id),r=refund(n,m),k=+n.keep||0,late=out(n)&&retD(n)&&retD(n)<t,w=who(n.retWho||n.own);return `<div class="${rc(n)}" ${rowA(n)}>${ck('rt.'+n.id,`${n.n} ${n.src==='borrow'?'Given Back':'Returned'}`,!out(n),!can(n.dept),`GroveNeeds.set('${n.id}','st',this.checked?5:4)`)}<span class="xit"><span class="xnm">${nameH(n)}${xq(n,Math.max(1,qn(n)-(n.src==='bar'?k:0)))}</span>${k&&n.src==='bar'||n.lost?`<span class="xsl">${k&&n.src==='bar'?`<span>Keeping ${k}</span>`:''}${n.lost?red(['Lost or Damaged: '+T(n.lost)]):''}</span>`:''}</span><span>${e(T(n.from))}</span><span class="${late?'nx-rd xb':''}">${out(n)?e(wd(retD(n))):n.retAt?'Back '+sd(n.retAt):'Back'}</span><span>${w?e(w):'<b class="nx-rd">No One Yet</b>'}</span>${n.src==='bar'&&mon?`<span class="xr xrf"><small>Refund</small><b>${r==null?'':money(r)}</b><label class="nx-ck" ${stop}><input type="checkbox" data-k="ri.${n.id}" aria-label="${e(n.n)} Refund In" ${refIn(n,m)?'checked':''} ${em&&r?'':'disabled'} onchange="GroveNeeds.setM('${n.id}','refIn',this.checked?'1':'')">In</label></span><span class="xr"><small>Cost</small>${cost(n,m)==null?'':money(after(n,m))}</span>`:''}</div>`};
    const HR=['Back','Item','From','Return By'];
    for(const [k,l] of [['bar','Buy and Return'],['rent','Rentals'],['borrow','Borrowed']]){const R=A.filter(n=>n.src===k&&V(n)).sort((x,y)=>(retD(x)||'9')<(retD(y)||'9')?-1:1);if(!R.length)continue;any=1;const o=R.filter(out),nx=o.find(n=>retD(n)),bar=k==='bar'&&mon;
      h+=grpH('r:'+k,l,o.length?`${o.length} Out${nx?' · Next '+sd(retD(nx)):''}`:'All Back',()=>`<div class="nx-l xrt${bar?' xbar':''}">${hr(HR.concat('Who Returns It',bar?[['Refund','xr'],['Cost','xr']]:[]))}${R.map(row).join('')}</div>`,true)}
    if(sch&&inF(!sch.ret)){any=1;h+=grpH('r:school','School Gear',sch.ret?'All Back':`1 Out${sch.back?' · Next '+sd(sch.back):''}`,()=>`<div class="nx-l xrt">${hr(HR.concat('Who Returns It'))}<div class="nx-rw" tabindex="0" data-k="r.sch" onclick="GroveNeeds.toSchool()">${ck('rt.sch','School Gear Returned',!!sch.ret,!ed,"GroveNeeds.school('ret',this.checked)")}<span class="xit"><span class="xnm">School Gear ${LM}</span></span><span>NYU Production Center</span><span class="${!sch.ret&&sch.back&&sch.back<t?'nx-rd xb':''}">${sch.ret?'Back '+sd(sch.ret):e(wd(sch.back))}</span><span>${e(who(sch.who))}</span></div></div>`,true)}
    const DV=D.filter(x=>inF(!x.done));if(DV.length){any=1;const o=DV.filter(x=>!x.done).sort((x,y)=>(x.back||'9')<(y.back||'9')?-1:1);h+=grpH('r:drop','Drop-In',o.length?`${o.length} Out${o[0].back?' · Next '+sd(o[0].back):''}`:'All Back',()=>`<div class="nx-l xrt">${hr(HR.concat('Used For'))}${DV.map(x=>`<div class="nx-rw still">${ck('rt.'+x.id,(x.item||'Drop-In')+' Returned',!!x.done,!ed,`GroveNeeds.drop('${x.id}','done',this.checked)`)}<span class="xit"><span class="xnm">${e(T(x.item||'Drop-In'))}</span></span><span>NYU Production Center</span><span class="${!x.done&&x.back&&x.back<t?'nx-rd xb':''}">${x.done?'Back'+(x.doneAt?' '+sd(x.doneAt):''):e(wd(x.back))}</span><span>${e(T(x.for))}</span></div>`).join('')}</div>`,true)}
    return h+(any?'':noneH(retF==='Done'?'Nothing Has Gone Back Yet':'Nothing Is Out'))}

  /* ---- Gear (Stage C (6) Part 2, Jan 1): one line an item, with what the crew needs, what covers it and what is short (rec 75).
     A row is an Equipment line (e), with the needs that cover it, or a need that lives only here. short = not covered by school gear or
     by something in hand; open = nothing here covers it yet, so it can be sourced. Cut needs keep a row of their own, to be restored. */
  let gt='Gear',sq='';
  const gDept=d=>{const i=GDEPTS.indexOf(d);return i<0?99:i};
  function gearRows(){const c=cfg(),all=needs().filter(n=>n.gear&&!gone(n)),on=all.filter(n=>!n.cut),SG=seqGear(),R=[],has=new Set();
    for(const e of SG){const g=gids(e),A=on.filter(n=>n.gk&&g.includes(n.gk));A.forEach(n=>has.add(n.id));if(!canDept(itDept(e)))continue;
      const need=+e.q||0,sf=schoolFor(e,c),sc=Math.min(need,sf.q),L=A.filter(sees);const sum=x=>x.reduce((s,n)=>s+qn(n),0);
      const r={id:'eq:'+e.id,e,ns:L,n:L[0]||null,nm:e.name,d:itDept(e),need,sf,sc,short:Math.max(0,need-sc-sum(A.filter(n=>st(n)>=4))),open:Math.max(0,need-sc-sum(A)),bare:!A.length,at:L[0]?L[0].at||0:Infinity};
      r.ig=r.bare&&r.open>0&&g.some(x=>{const v=c.gign[x];return v&&(typeof v!=='object'||r.open<=(+v.s||0))});R.push(r)}
    for(const n of all)if(sees(n)&&!has.has(n.id))R.push({id:n.id,ns:[n],n,nm:n.n,d:n.dept,need:n.cut?0:qn(n),sc:0,short:n.cut||st(n)>=4?0:qn(n),open:0,at:n.at||0});
    return R.sort((a,b)=>gDept(a.d)-gDept(b.d)||(a.at===b.at?String(a.nm).localeCompare(String(b.nm),undefined,{numeric:true}):a.at-b.at))}
  const rowOfId=id=>gearRows().find(r=>r.id===id||r.ns.some(n=>n.id===id));
  const isShort=r=>r.id in VW.gimp?!!VW.gimp[r.id]:r.short>0;
  const srcQ=n=>`${T(SW[n.src||'rent'])} ${qn(n)}`;
  // what the listed gear weighs, and what the vehicles hold
  function weight(c){const s=isNYU()&&c.school,L=(s&&s.items)||[];if(!L.length)return null;const t=s.tot||{};let w=0;for(const d of NYU){if(t[d]!=null){w+=+t[d];continue}for(const x of L)if(x.dept===d&&x.wt!=null)w+=x.wt*(+x.q||1)}return r2(w)}
  const holds=()=>needs().filter(n=>n.dept==='Vehicles'&&!n.cut).reduce((s,n)=>s+(num(n.cap)||0)*qn(n),0);
  const lbs=w=>w.toLocaleString('en-US');
  const ngs=(a,b,c)=>`<span class="xng"><span class="xr"><small>Needed</small>${a}</span><span class="xr"><small>Covered</small>${b}</span><span class="xr${c?' nx-rd xb':''}"><small>Short</small>${c}</span></span>`;
  function gRowH(r){const n=r.n,ed=can(r.d),P=n?probs(n):[],L=n?linksOf(n):'',id=n?n.id:r.id;
    const one=(n,first)=>{const P=probs(n),L=linksOf(n);return `<div class="${rc(n)}" ${rowA(n)}><span class="xit"><span class="xnm">${e(T(r.nm!==n.n&&!r.e?n.n:r.nm))}</span><span class="xsl">${e(r.d)}${n.from?' · '+e(T(n.from)):''}</span>${P.length||L?`<span class="xsl">${red(P)}${L}</span>`:''}</span>${first&&!n.cut?ngs(r.need,r.need-r.short,r.short):'<span class="xng"></span>'}<span class="xcb">${first?[r.sc?`School ${r.sc}`:'',...r.ns.map(srcQ)].filter(Boolean).join(' · '):srcQ(n)}</span>${stT(n)}${diffH(n,live(n))}</div>`};
    if(n)return r.ns.map((x,i)=>one(x,!i)).join('');
    return `<div class="nx-rw${sel===r.id?' on':''}" tabindex="0" data-nd="${r.id}" data-k="r.${r.id}" onclick="GroveNeeds.pick('${r.id}')"><span class="xit"><span class="xnm">${e(T(r.nm))}</span><span class="xsl">${e(r.d)}</span></span>${ngs(r.need,r.need-r.short,r.short)}<span class="xcb">${r.sc?`School ${r.sc}`:''}</span><span class="xac">${ed&&r.open?btn('Source',`GroveNeeds.gearSrc('${r.e.id}')`,'so.'+r.e.id,'s k')+btn('Ignore',`GroveNeeds.gearIgn('${r.e.id}')`,'ei.'+r.e.id,'s'):''}</span></div>`}
  function gearHTML(){const ed=canEdit(),c=cfg(),nyu=isNYU();if(!nyu)gt='Gear';if(!VW.ord)enter();const R=gearRows(),A=R.filter(r=>!r.ig),I=R.filter(r=>r.ig),items=(nyu&&c.school&&c.school.items)||[],wt=weight(c),hd=holds();
    const b=`<button type="button" class="gz-btn" data-k="eqB" onclick="GroveShell.tool('seq','Equipment')">Equipment ${LM}</button>`+(!ed?'':gt==='Gear'?GDEPTS.some(canDept)?btn('+ Gear','GroveNeeds.addGear()','newg','o'):'':gt==='School Gear'?btn('Import Picksheet','GroveNeeds.importSheet()','imp'):btn('+ Drop-In','GroveNeeds.dropAdd()','dropadd','o'));
    let h=headH('Gear','',b)+(nyu?tabsH([['Gear',A.length],['School Gear',items.reduce((s,x)=>s+(+x.q||0),0)],['Drop-In',(c.drop||[]).length]],gt,'gt'):'');
    if(gt==='School Gear')return h+schoolH(c,ed,wt);if(gt==='Drop-In')return h+dropH(c,ed);
    const sum=f=>A.reduce((s,r)=>s+f(r),0),sh=sum(r=>r.short);
    h+=figs([[sum(r=>r.need),'Needed'],[sum(r=>r.need-r.short),'Covered'],[sh,'Short',sh?'nx-rd':''],wt?[lbs(wt),hd?`of ${lbs(hd)} lbs the Vehicles Hold`:'lbs of School Gear',hd&&wt>hd?'nx-rd':'']:null])+reviewH(ed,true);
    if(!A.length)h+=noneH('No Gear Yet');const H1=hr(['Item',['<span class="xr">Needed</span><span class="xr">Covered</span><span class="xr">Short</span>','xng'],'Covered By','Status']);
    const S1=A.filter(isShort),S2=A.filter(r=>!isShort(r));
    if(S1.length)h+=grpH('g:short','Short',S1.length,()=>`<div class="nx-l xgr">${H1}${S1.map(gRowH).join('')}</div>`,true);
    if(S2.length)h+=grpH('g:ok','Covered',S2.length,()=>`<div class="nx-l xgr">${H1}${S2.map(gRowH).join('')}</div>`,!S1.length);
    return h+ignoredH(ed,I)}
  // an Equipment line nothing here covers yet: what it is, its days, what the school has of it
  function lineH(r){const it=r.e,ed=can(r.d),has=isNYU()&&((cfg().school||{}).items||[]).length,ds=dayKeys().filter(d=>{try{return eqOn(it,d)>0}catch(x){return false}}),o=fo('p:cov',true);
    const lv=(v,k)=>`<button type="button" class="nx-lv" data-k="p.${k}" onclick="GroveShell.tool('seq','Equipment')"><span>${v}</span>${LM}</button>`;
    return `<div class="nx-pn"><div class="nx-ph"><button type="button" class="nx-bk" data-k="pback" onclick="GroveNeeds.pick(null)">‹ ${page}</button><div class="nx-pt"><h2>${e(T(r.nm))}</h2><div>${e(r.d)}</div><div class="xtg">${r.short?`<span class="gz-tag p">${r.short} Short</span>`:'<span class="nx-st s4">Covered</span>'}</div></div><button type="button" class="x" aria-label="Close" data-k="pclose" onclick="GroveNeeds.pick(null)">✕</button></div>
      <section class="nx-ps"><button type="button" class="nx-psh" data-k="ps.cov" aria-expanded="${o}" onclick="GroveNeeds.fold('p:cov',1)"><span class="nx-gt">Equipment Line</span><span class="xcv">${o?'':`${r.need} Needed`}</span><span class="nx-car">${o?'▾':'▸'}</span></button>${o?`<div class="nx-psb"><div class="nx-g2"><div class="nx-f"><span>Needed</span>${lv(r.need,'eq')}</div><div class="nx-f"><span>Days</span>${lv(dayW(ds),'eqd')}</div>${has?`<div class="nx-f full"><span>School Gear Covers</span>${schoolB(r,ed)}</div>`:''}</div></div>`:''}</section>
      ${ed&&r.open&&r.bare?`<div class="nx-ft">${btn('Source '+r.open,`GroveNeeds.gearSrc('${it.id}')`,'psrc','s k')}${r.ig?btn('Restore',`GroveNeeds.gearIgn('${it.id}',1)`,'pun','s'):btn('Ignore',`GroveNeeds.gearIgn('${it.id}')`,'pig','s')}</div>`:''}</div>`}
  // School Gear Covers: the count and what it was matched to; a press opens the list to match it by hand
  const schoolB=(r,ed)=>{const v=`${r.sc}${r.sf.set&&!r.sf.name?' · Not School Gear':r.sf.name?' · '+e(T(r.sf.name)):''}`;return ed?`<button type="button" class="nx-lv" data-k="p.mt" onclick="GroveNeeds.match('${r.e.id}')"><span>${v}</span><span class="nx-car">▾</span></button>`:`<span class="nx-ro">${v}</span>`};

  // ---- School Gear: the picksheets, and everything on them under NYU's own headings
  const shD=t=>{const m=/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/.exec(String(t||'').trim());return m?`${sd(`${m[3].length<3?2000+ +m[3]:m[3]}-${pad(+m[1])}-${pad(+m[2])}`)}, ${m[3].length<3?2000+ +m[3]:m[3]}`:String(t||'')};
  function schoolH(c,ed,wt){const s=c.school,L=(s&&s.items)||[];
    if(!L.length)return `<div class="nx-emp">${noneH('No Picksheet Loaded Yet')}${ed?`<div>${(window.GroveNYUGear||[]).map(x=>btn('Load '+e(x.name),`GroveNeeds.loadSchool('${x.id}')`,'ld.'+x.id,'o')).join('')}${btn('Import Picksheet','GroveNeeds.importSheet()','imp2')}</div>`:''}</div>`;
    const dv=(l,k)=>`<label class="nx-f"><span>${l}</span>${ed?`<input type="date" class="nx-in" data-k="sc.${k}" aria-label="${l}" value="${e(s[k]||'')}" onchange="GroveNeeds.schoolSet('${k}',this.value)">`:`<span class="nx-ro">${e(wd(s[k]))||'Not Set'}</span>`}</label>`,f=t=>!sq||String(t).toLowerCase().includes(sq.toLowerCase());
    const sh=(s.sheets||[]).length?s.sheets:[['School Gear','']];
    let h=`<div class="nx-meta">${dv('Checkout','out')}${dv('Return By','back')}<label class="nx-f"><span>Picks Up and Returns It</span>${ed?`<select class="nx-in" data-k="sc.who" aria-label="Picks Up and Returns It" onchange="GroveNeeds.schoolSet('who',this.value)"><option value=""></option>${ppl().map(p=>`<option value="${p.id}" ${p.id===s.who?'selected':''}>${e(whoLong(p.id))}</option>`).join('')}</select>`:`<span class="nx-ro">${e(who(s.who))||'Not Set'}</span>`}</label><div class="nx-f"><span>Weight</span><span class="nx-ro"><b>${lbs(wt||0)} lbs</b></span></div><div class="nx-f xsh"><span>Picksheets</span>${sh.map((x,i)=>`<span class="xs1"><span><b>${e(T(x[0]))}</b>${x[1]?` Dated ${e(shD(x[1]))}`:''}</span>${ed?`<button type="button" class="nx-xb" data-k="shx.${i}" aria-label="Remove ${e(x[0])}" onclick="GroveNeeds.sheetRm(${i})">✕</button>`:''}</span>`).join('')}</div></div><input class="nx-srch xw" type="search" data-k="sq" placeholder="Search School Gear" aria-label="Search School Gear" value="${e(sq)}" oninput="GroveNeeds.searchS(this.value)">`,any=0;
    for(const d of [...new Set(NYU.concat(L.map(x=>x.dept)))]){const D=L.filter(x=>x.dept===d),R=D.filter(x=>f(x.name)||(x.kit||[]).some(f));if(!R.length)continue;any=1;const n=D.reduce((a,x)=>a+(+x.q||0),0),tt=(s.tot||{})[d];
      h+=grpH((sq?'sq:':'s:')+d,d,`${n} Item${n===1?'':'s'}${tt!=null?` · ${lbs(+tt)} lbs`:''}`,()=>`<table class="nx-l xsc"><thead><tr class="nx-hr"><th>Item</th><th class="xr">Quantity</th><th class="xr">Lbs Each</th></tr></thead><tbody>${R.map(x=>{const K=x.kit||[],o=!!K.length&&(kitOpen.has(x.id)||!!sq&&K.some(f));
        return `<tr class="nx-rw still"><td class="xit">${K.length?`<button type="button" class="nx-gb xk" data-k="kt.${x.id}" aria-expanded="${o}" onclick="GroveNeeds.kitTog('${x.id}',${!o})"><span class="nx-car">${o?'▾':'▸'}</span><span class="xnm">${e(T(x.name))}</span></button>`:`<span class="xnm xnk">${e(T(x.name))}</span>`}${o?`<span class="xkits">${K.map((k,j)=>ed?`<input class="nx-bare" data-k="ks.${x.id}.${j}" value="${e(k)}" aria-label="In ${e(x.name)}" onchange="GroveNeeds.kitSet('${x.id}',${j},this.value)">`:`<span>${e(k)}</span>`).join('')}${ed?`<input class="nx-bare" data-k="ks.${x.id}.n" placeholder="Add to This Kit" aria-label="Add to ${e(x.name)}" onchange="const v=this.value;this.value='';GroveNeeds.kitSet('${x.id}',${K.length},v)">`:''}</span>`:''}</td><td class="xr">${e(x.q)}</td><td class="xr">${x.wt!=null?e(x.wt):''}</td></tr>`}).join('')}</tbody></table>`,!!sq)}
    return h+(any?'':noneH('No Matches'))}

  // ---- Drop-In: gear signed out for a day or two
  const DROPF=['Rehearsal','Audition','Scouting','Test Shoot','Pick-Up','Class Exercise'];
  function dropH(c,ed){const D=c.drop||[],t=today();if(!D.length)return noneH('No Drop-In Gear Yet');const i=(x,k,l,a)=>`<input class="nx-in" data-k="dp.${x.id}.${k}" aria-label="${l}" ${a||'autocomplete="off"'} value="${e(k==='out'?x.out||'':T(x[k]||''))}" onchange="GroveNeeds.drop('${x.id}','${k}',this.value)">`;
    return `<section class="nx-g"><table class="nx-l xdi"><thead><tr class="nx-hr"><th>Item</th><th>Used For</th><th>Out</th><th>Back By</th><th>Returned</th><th></th></tr></thead><tbody>${D.map(x=>`<tr class="nx-rw still"><td class="xit">${ed?i(x,'item','Item'):`<span class="xnm">${e(T(x.item||'Drop-In'))}</span>`}</td><td class="xuf">${ed?i(x,'for','Used For','list="ndDropFor"'):e(T(x.for))}</td><td class="xou"><small>Out</small>${ed?i(x,'out','Out','type="date"'):e(wd(x.out))}</td><td class="xba"><small>Back By</small><span class="${!x.done&&x.back&&x.back<t?'nx-rd xb':''}">${e(wd(x.back))}</span>${x.ren?'<span>Renewed Once</span>':ed&&!x.done?btn('Renew',`GroveNeeds.drop('${x.id}','ren',1)`,'rn.'+x.id,'s'):''}</td><td class="xre"><label class="nx-ck"><input type="checkbox" data-k="dp.${x.id}.done" aria-label="${e(x.item||'Drop-In')} Returned" ${x.done?'checked':''} ${ed?'':'disabled'} onchange="GroveNeeds.drop('${x.id}','done',this.checked)"><small>Returned</small></label></td><td class="xxx">${ed?`<button type="button" class="nx-xb" data-k="dx.${x.id}" aria-label="Remove ${e(x.item||'Drop-In')}" onclick="GroveNeeds.drop('${x.id}','x',1)">✕</button>`:''}</td></tr>`).join('')}</tbody></table><datalist id="ndDropFor">${DROPF.map(x=>`<option>${x}</option>`).join('')}</datalist></section>`}

  // ---- a row shown on Gear, from anywhere: its tab, its group opened, the row in view
  function showGear(id){page='Gear';gt='Gear';sel=id||null;enter();VW.at='';const r=id&&rowOfId(id);if(r){if(r.ig)open.set('ign',true);else open.set(isShort(r)?'g:short':'g:ok',true)}render();
    setTimeout(()=>{const x=id&&document.querySelector(`#main [data-nd="${CSS.escape(id)}"]`);if(x)x.scrollIntoView({block:'nearest'})},60)}

  // ---- the print window: who it's for, which days, and the pages as they will print
  let pm='',pPh=false;const prBtn=k=>btn('Print ▾',`GroveNeeds.prOpen('${k}')`,'print');
  const prSrc=()=>pm==='todo'?todoSrc:pm==='ret'?retSrc:printSrc;
  function prDlg(){if(!pm)return;const L=pm==='day'?needs().filter(n=>!n.cut&&sees(n)).map(bringer):pm==='todo'?doing().map(x=>x.who):outNow().map(x=>x.who);const W=[...new Set(L)].filter(w=>w&&who(w)).sort((a,b)=>who(a).localeCompare(who(b)));const cur=pm==='day'?pWho:pF[pm];if(cur&&!W.includes(cur)){if(pm==='day')pWho='';else pF[pm]=''}
    const on=pm==='day'?prOn():[],ks=dayKeys(),f=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#nxPr')?document.activeElement.dataset.k:'',old=document.getElementById('nxPr'),sc=old&&old.querySelector('.nx-prv')?old.querySelector('.nx-prv').scrollTop:0;
    const body=`<div id="nxPr" class="nx-pr0" data-pr="${pm}"><div class="nx-mh"><h2>${pm==='day'?'Print Set Needs':pm==='todo'?'Print To Do':'Print Returns'}</h2><button type="button" class="x" aria-label="Close" data-k="prx" onclick="closeModal()">✕</button></div><div class="nx-po"><label class="nx-f"><span>For</span><select class="nx-in" data-k="pr.who" aria-label="Print for" onchange="GroveNeeds.${pm==='day'?'prWho(this.value)':`pFor('${pm}',this.value)`}"><option value="">Everyone</option>${W.map(w=>`<option value="${w}" ${w===(pm==='day'?pWho:pF[pm])?'selected':''}>${e(who(w))}</option>`).join('')}</select></label>${pm==='day'?`<div class="nx-f"><span>Days</span><div class="gz-sw xdy">${ks.map(d=>`<button type="button" data-k="pr.d${d}" class="${on.includes(d)?'on':''}" aria-pressed="${on.includes(d)}" aria-label="Print Day ${d}" onclick="GroveNeeds.prDay(${d})">${d}</button>`).join('')}<button type="button" data-k="pr.all" class="${on.length===ks.length?'on':''}" aria-pressed="${on.length===ks.length}" onclick="GroveNeeds.prDay('all')">All</button></div></div>${pWho?'':`<div class="nx-f"><span>Grouped By</span>${swH(['Department','Scene','Person'],dayBy,'dayBy')}</div>`}`:''}<div class="nx-pck">${pm==='day'?`<label class="gp-bw"><input type="checkbox" data-k="pr.ph" ${pPh?'checked':''} onchange="GroveNeeds.prPh(this.checked)"> Photos</label>`:''}${GroveHouse.toggles()}</div><button type="button" class="gz-btn o" data-k="pr.go" onclick="GroveNeeds.prGo()">Print</button></div><div class="nx-prv prprev" id="nxPv"></div></div>`;
    if(old)old.outerHTML=body;else{const b=modal(body);b.classList.add('nx-mb')}const bx=document.getElementById('nxPr');if(f){const i=bx.querySelector(`[data-k="${f}"]`);if(i)i.focus({preventScroll:true})}
    const el=document.getElementById('nxPv');el.style.setProperty('--z',Math.min(.9,(el.clientWidth-30)/816).toFixed(3));GroveHouse.loadDir().then(()=>{if(el.isConnected)return GrovePrint.preview(el,prSrc())}).then(()=>{if(sc&&el.isConnected)el.scrollTop=sc}).catch(x=>console.error(x))}

  // ---- + Need: the one place a need is made with everything at once (catering: one for each shoot day, by headcount)
  let nf=null;
  function newDlg(){const v=nf;if(!v)return;const cat=v.dept==='Craft Service & Catering',mon=editMoney()&&!['borrow','owned'].includes(v.src),f=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#nxNw')?document.activeElement.dataset.k:'';
    const i=(l,k,o)=>{o=o||{};return `<label class="nx-f ${o.c||''}"><span>${l}</span><input class="nx-in" data-k="nn.${k}" autocomplete="off" aria-label="${l}" value="${e(v[k])}" ${o.ph?`placeholder="${e(o.ph)}"`:''} ${o.list?`list="${o.list}"`:''} oninput="GroveNeeds.nf('${k}',this.value)"></label>`},s=(l,k,O)=>`<label class="nx-f"><span>${l}</span><select class="nx-in" data-k="nn.${k}" aria-label="${l}" onchange="GroveNeeds.nf('${k}',this.value,1)">${O.map(([a,b])=>`<option value="${e(a)}" ${a===v[k]?'selected':''}>${e(b)}</option>`).join('')}</select></label>`;
    let ven=[];try{ven=GroveBB.vendorNames()}catch(x){}ven=[...new Set(ven.concat(needs().map(n=>String(n.from||'').trim())).filter(Boolean))].sort();
    const body=`<form id="nxNw" class="nx-nw" onsubmit="event.preventDefault();GroveNeeds.nfGo()"><div class="nx-mh"><h2>${v.gear?'New Gear':'New Need'}</h2><button type="button" class="x" aria-label="Close" data-k="nnx" onclick="closeModal()">✕</button></div><div class="nx-g2">${i('Item','n',{c:'full'})}${s('Department','dept',(v.gear?GDEPTS:DEPTS).filter(canDept).map(d=>[d,d]))}${s('Source','src',SRC.map(([a,b])=>[a,T(b)]))}${cat&&dayKeys().length?`<label class="nx-ck full"><input type="checkbox" data-k="nn.meal" ${v.meal?'checked':''} onchange="GroveNeeds.nf('meal',this.checked,1)">One for Each Shoot Day, by Headcount</label>`:''}${cat&&v.meal?'':i('Quantity','q')+i('Days or Scenes','days',{ph:'Day 2, or Sc 14'})}${mon?i('Each','each'):''}${i('From','from',{list:'nxVen'})}</div><datalist id="nxVen">${ven.map(x=>`<option>${e(x)}</option>`).join('')}</datalist><div class="nx-mf"><button type="button" class="gz-btn" data-k="nnc" onclick="closeModal()">Cancel</button><button type="submit" class="gz-btn o" data-k="nng">Add</button></div></form>`;
    const old=document.getElementById('nxNw');if(old)old.outerHTML=body;else modal(body).classList.add('nx-mb','s');const t=document.querySelector(`#nxNw [data-k="${f||'nn.n'}"]`);if(t)t.focus()}
  function nfGo(){const v=nf,x=document.querySelector('#nxNw [data-k="nn.n"]');if(!v)return;const nm=v.n.trim();if(!nm){x.classList.add('bad');x.focus();return}if(!canDept(v.dept)||!canEdit())return;
    const mk=o=>{const id='nd~'+nid();const n=Object.assign({id,n:nm,q:Math.max(1,Math.round(num(v.q)||1)),dept:v.dept,src:v.src,st:v.src==='owned'?4:1,own:leadOf(v.dept),at:Date.now()},v.gear?{gear:true}:{},v.from.trim()?{from:v.from.trim()}:{},o);put(n);const ea=num(v.each);if(ea!=null&&editMoney()&&!free(n))putM(id,{est:r2(ea*n.q),eq:n.q,ea});return id};
    let id;step(()=>{if(v.meal&&v.dept==='Craft Service & Catering'&&dayKeys().length){let k=0;for(const d of dayKeys()){const j=mk({n:`${nm} · Day ${d}`,q:called(d)||1,days:String(d),meal:nm,auto:1,at:Date.now()+k++});id=id||j}}
      else{const t=v.days.trim();id=mk(/^sc/i.test(t)?{sc:t.replace(/^sc(enes?)?\.?\s*/i,'')}:t?{days:t.replace(/^days?\s*/i,'')}:{})}});
    nf=null;closeModal();if(v.gear){showGear(id);said(`${T(nm)} Added`);return}open.set('d:'+v.dept,true);filt='All';q='';sel=id;render();said(`${T(nm)} Added`);setTimeout(()=>{const r=document.querySelector(`.nx [data-nd="${id}"]`);if(r)r.scrollIntoView({block:'nearest'})},60)}

  // ---- a need's photo: its own picture record, beside the need
  let phBusy='';
  function photo(id){const n0=get(id);if(!n0||!can(n0.dept)||!window.GroveImg)return;const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;phBusy=id;render();let o=null;try{o=await GroveImg.shrink(f,'photo')}catch(x){}phBusy='';
      const n=get(id);if(!o||!n){toast(o?'':'This picture can’t be opened here. Save it as JPG or PNG and try again.');render();return}
      step(()=>{const pid='i'+nid();H().put('img~'+pid,{t:'img',ar:'needs',w:['needs'],d:{u:o.u,w:o.w,h:o.h,n:String(f.name||'').slice(0,120),k:'need',at:Date.now()}});if(n.ph)H().remove('img~'+n.ph);n.ph=pid;put(n)});open.set('p:note',true);render();said('Photo Added')};i.click()}
  function noPhoto(id){const n=get(id);if(!n||!n.ph||!can(n.dept))return;step(()=>{H().remove('img~'+n.ph);delete n.ph;put(n)});render();said('Photo Removed')}

  // ---- the rows' keys (the list is in ⌘ Keys; grove-morekeys.js has the ones Gear shares)
  const nxRows=()=>[...document.querySelectorAll('#main .nx .nx-rw[tabindex]')].filter(x=>x.getClientRects().length);

  // ---------- pages
  const PAGES={'Needs':needsHTML,'By Day':byDayHTML,'To Do':todoHTML,'Returns':returnsHTML,'Gear':gearHTML};
  {const _r=render;render=function(){_r();if(typeof PROD==='undefined'||!PROD||GroveBoard.tool()!=='needs'){VW.at='';return}const fn=PAGES[page];if(!fn)return;const h0=H();
    if(h0&&h0.sensCan('money','v')&&!h0._sensOn.money){h0.sensLoad('money').then(()=>render())}
    {const at=page+'|'+(typeof PROD!=='undefined'&&PROD?PROD.title:'');if(VW.at!==at){VW.at=at;enter()}}badge();
    main.innerHTML=`<div class="nx">${fn()}</div>`;const pp=document.getElementById('pp');
    // a line someone has sourced since shows the need that covers it
    if(/^eq:/.test(sel||'')){const r=page==='Gear'&&gearRows().find(r=>r.id===sel);if(!r)sel=null;else if(r.n)sel=r.n.id}
    const ph=!sel?'':/^eq:/.test(sel)?lineH(gearRows().find(r=>r.id===sel)):get(sel)?panelHTML(sel):'';
    if(ph){panel.classList.add('open');pp.innerHTML=ph}else{sel=null;panel.classList.remove('open');pp.innerHTML=''}
    if(document.getElementById('nxPr'))prDlg();else pm=''}}
  // To Do's count in the side menu: what is overdue or due today
  function badge(){const b=document.querySelector('#side .nav[data-p="To Do"]');if(!b)return;let n=0;try{n=todoN()}catch(x){}const o=b.querySelector('.badge');if(!n){if(o)o.remove();return}if(o){if(o.textContent!==String(n))o.textContent=n}else b.insertAdjacentHTML('beforeend',`<span class="badge">${n}</span>`)}

  // Wrap's Close-Out reads these. Bought items leave out what is used up (expendables, food).
  const USED_UP=['Expendables','Craft Service & Catering'];
  function wrapFacts(){const N=needs().filter(n=>!n.cut&&sees(n)),t=today(),mon=seeMoney();const c=cfg();
    const out=N.filter(n=>returns(n)&&st(n)>=4&&st(n)<5).map(n=>({id:n.id,n:n.n,q:+n.q||1,src:n.src,from:n.from||'',ret:n.ret||'',who:who(n.retWho||n.own),late:!!(n.ret&&n.ret<t)}));
    const sc=isNYU()&&c.school&&(c.school.items||[]).length&&c.school.got&&!c.school.ret&&!myLead()?{back:c.school.back||'',who:who(c.school.who),late:!!(c.school.back&&c.school.back<t)}:null;
    const val=n=>{if(!mon)return null;const m=mny(n.id);return paidOf(n.id,m)??num(m.est)};
    const bought=N.filter(n=>n.src==='buy'&&!n.gift&&st(n)>=3&&!USED_UP.includes(n.dept)).map(n=>{const m=mon?mny(n.id):{};return {id:n.id,n:n.n,q:+n.q||1,dept:n.dept,st:st(n),from:n.from||'',cost:val(n),acct:m.acct||acctFor(n),card:m.card||''}});
    const kept=N.filter(n=>n.src==='bar'&&(+n.keep||0)>0).map(n=>({id:n.id,n:n.n,q:+n.q||1,keep:Math.min(+n.q||1,+n.keep||0),dept:n.dept,from:n.from||''})).concat(N.filter(n=>n.gift&&st(n)>=3).map(n=>({id:n.id,n:n.n,q:+n.q||1,keep:+n.q||1,dept:n.dept,from:n.from||'',gift:1})));
    return {out,school:sc,bought,kept}}
  // the Wrap Book's returns log: everything that went back (or still has to)
  function returnsLog(){const N=needs().filter(n=>!n.cut&&returns(n)&&st(n)>=4&&sees(n));const S={rent:'Rented',bar:'Buy and return',borrow:'Borrowed'};
    const L=N.map(n=>({n:n.n,q:+n.q||1,src:S[n.src]||'',from:n.from||'',ret:n.ret||'',who:who(n.retWho||n.own),done:st(n)===5,at:n.retAt||'',keep:+n.keep||0}));
    const c=cfg();if(isNYU()&&c.school&&(c.school.items||[]).length&&c.school.got)L.push({n:'School gear',q:1,src:'School',from:'NYU Production Center',ret:c.school.back||'',who:who(c.school.who),done:!!c.school.ret,at:c.school.ret||''});
    if(!myLead())for(const x of c.drop||[])if(x.out||x.item)L.push({n:(x.item||'Drop-in')+(x.for?' · '+x.for:''),q:1,src:'Drop-In',from:'NYU Production Center',ret:x.back||'',who:'',done:!!x.done,at:x.doneAt||'',keep:0});
    return L}
  // Production Timeline (HB25): what's picked up from and goes back to each vendor or lender, one line a day
  const tlItems=h=>{if(!h.canSee('needs'))return [];const G=new Map();const put=(k,v,d,n,done)=>{if(!d)return;const id=k+'~'+(v||n.id);const g=G.get(id+'|'+d)||{k,v,d,n:[],done:true,id};g.n.push(n);g.done=g.done&&done;G.set(id+'|'+d,g)};
    for(const n of needs()){if(n.cut||!sees(n)||!['rent','borrow'].includes(n.src))continue;const v=String(n.from||'').trim();put('pu',v,n.pu||puAuto(n),n,st(n)>=4);if(returns(n))put('ret',v,n.ret||retAuto(n),n,st(n)===5)}
    const seen={};return [...G.values()].sort((a,b)=>a.d.localeCompare(b.d)).map(g=>{const i=seen[g.id]=(seen[g.id]||0)+1;const w=g.v||g.n[0].n||'Untitled';
      return {id:`x:nd:${g.id}${i>1?'~'+i:''}`,name:`${g.k==='pu'?'Pick Up':'Return'} · ${w}`,d:g.d,stage:g.k==='pu'?'pre':'phys',done:g.done,src:'Production & Set Needs',go:`GroveShell.tool('needs','${g.k==='pu'?'To Do':'Returns'}')`}})};
  GroveLoad.after('grove-timeline.js',()=>GroveTL.provide(tlItems));
  if(window.GroveGo&&GroveGo.view)GroveGo.view('needs','needs',()=>({pDays,pWho,filt,day,dayBy,todoBy,retF,gt,op:[...open].filter(([k])=>/^(p|d|dn|y|t|r|g|s):|^(gear|rev|revg|sug|ign)$/.test(k)).slice(-80)}),o=>{({pDays=pDays,pWho=pWho,filt=filt,day=day,dayBy=dayBy,todoBy=todoBy,retF=retF,gt=gt}=o);for(const [k,v] of o.op||[])open.set(k,!!v)});
  window.GroveNeeds={newNeed(dept){const L=DEPTS.filter(canDept);if(!canEdit()||!L.length)return;const n=sel&&get(sel);nf={n:'',dept:dept||(n&&!n.gear&&L.includes(n.dept)?n.dept:VW.ord&&VW.ord[0]||L[0]),src:'buy',q:'1',days:'',each:'',from:'',meal:false};newDlg()},nf(k,v,re){if(!nf)return;nf[k]=v;if(re)newDlg()},nfGo,
    photo,noPhoto,rows:nxRows,mny,todoN,called,
    cut(id,on){const n=get(id);if(!n||!canEdit()||!sees(n))return;set(id,'cut',!!on);if(!on)delete VW.dn[id];said(T(n.n)+(on?' Cut':' Restored'))},
    toGear:showGear,
    // from Equipment: the line's own row on Gear. Its word and count are the ones Gear shows
    toLine(gid){GroveShell.tool('needs','Gear');const r=rowOfId('eq:'+gid);showGear(r?(r.n?r.n.id:r.id):null)},shortOf,
    toSchool(){GroveShell.tool('needs','Gear');GroveNeeds.gt('School Gear')},
    gt(v){gt=v;sel=null;enter();render();const m=document.getElementById('main');if(m)m.scrollTop=0},searchS(v){sq=v;GroveKeep.calm('.nx-srch',render)},
    // ⌘Return: what this tab adds
    addHere(){if(!canEdit())return false;if(page==='Gear'){if(gt==='Gear')GroveNeeds.addGear();else if(gt==='Drop-In')GroveNeeds.dropAdd();else return false;return true}return false},
    sheetRm(i){const c=cfg(),s=c.school;if(!s||!canEdit())return;const sh=s.sheets||[];if(sh.length<2)delete c.school;
      else{const out=(s.items||[]).filter(x=>(x.sh??0)===i),t=sh[i][2];s.items=(s.items||[]).filter(x=>(x.sh??0)!==i).map(x=>(x.sh??0)>i?Object.assign({},x,{sh:x.sh-1}):x);s.sheets=sh.filter((x,k)=>k!==i);
        // a printed department total goes with the sheet that printed it: the one that gave weights
        const no=!s.items.some(x=>x.wt!=null);for(const d in s.tot||{})if(t?d in t:no&&out.some(x=>x.dept===d))delete s.tot[d]}
      putCfg(c);render();said('Picksheet Removed')},
    toInc(){GroveShell.tool('budget');GroveBB.go('Incoming')},toAcct(a){GroveShell.tool('budget');GroveBB.go('Budget','acct',a)},toVp(id){GroveShell.tool('budget');GroveBBX.vpAt(id)},toDay(d){GroveGo.to('sched','Schedule',null,{schTab:'Board',selDay:+d})},
    plan(id){const n=get(id);if(n&&n.sp&&window.GroveSPD)GroveSPD.go({key:n.sp.p})},
    dyes(id,k){const n=get(id);if(!n||!can(n.dept))return;const d=diffs(n).find(x=>x.k===k);if(!d||!d.yes)return;if(k==='s')GroveNeeds.elTake(id,1);else if(k==='e')GroveNeeds.gearUpd(id);else if(k==='g')GroveNeeds.gearGone(id,1);else if(k==='h'){delete n.igh;n.q=d.q;delete n.auto;put(n);if(editMoney()&&num(mny(id).est)!=null)putM(id,mny(id));sync(id);render()}said(d.yes==='Remove'?T(n.n)+' Cut':`${T(n.n)} · ${d.q}`)},
    dno(id,k){const n=get(id);if(!n||!can(n.dept))return;const d=diffs(n).find(x=>x.k===k);if(!d)return;if(k==='s')GroveNeeds.elTake(id,0);else if(k==='e')GroveNeeds.gearKeep(id);else if(k==='g')GroveNeeds.gearGone(id,0);else{n.igh=d.q;put(n);render()}said(d.no==='Ignore'?'Ignored':'Kept')},
    restore(k,id){if(k==='eq'){GroveNeeds.gearIgn(id,1);return}if(k==='sug'){const c=cfg();if(!canEdit())return;const x=EL[id];for(let i;i=x?igd(c,x):null;)delete c.ign[i];putCfg(c);render()}else{const n=get(id);if(!n||!can(n.dept))return;if(k==='o'){if(!editMoney())return;const m=Object.assign({},mny(id));delete m.oig;putM(id,m)}else{delete n[{s:'igs',h:'igh',e:'gig'}[k]];put(n)}render()}said('Restored')},
    oig(id){if(!editMoney())return;const m=Object.assign({},mny(id));m.oig=num(m.est);putM(id,m);render();said('Ignored')},
    addPay(id){const n=get(id);if(!n||!editMoney())return;const o=owed(n);if(!(o>0))return;const m=mny(id),x=X0(),P2=x.vp.filter(z=>z.nd2===id),u=P2.find(z=>!z.paid);if(u)u.amt=Math.round((num(u.amt)+o)*100)/100;else x.vp.push({id:'nw'+id.replace(/^nd~/,'')+(P2.length?'-'+P2.length:''),nd2:id,ven:n.from||n.n,acct:m.acct||acctFor(n),due:today(),kind:'DUE',amt:o,terms:label(n)+' · difference'});H().sensPut('bbx','money',x);render();said('Vendor Payment Added · '+money(o))},
    fromPlans,planKeep,pk,gearDays:id=>gearDays(get(id)),
    paidOf:id=>paidOf(id),onSet,sync,vendPay(id){vendPay(id);render()},
    // for the ledger (BD52): when a need's purchase goes back and whether it has; setting that sets the need
    backOf(id){const n=get(id);if(!n)return null;const r=returns(n);return {by:r?n.ret||retAuto(n):'',done:r&&st(n)===5}},
    back(id,on){const n=get(id);if(n&&!n.cut&&returns(n))set(id,'st',on?5:4)},keepAll(id){const n=get(id);if(n)set(id,'keep',+n.q||1)},
    elTake(id,yes){const n=get(id);if(!n||!canEdit()||!sees(n))return;const x=elDiff(n);if(!x)return;if(x.gone){if(yes&&!x.flag)n.cut=true;else if(!yes){delete n.el;delete n.elq}}else if(yes&&!x.flag){n.elq=x.q;delete n.igs;n.q=x.q}else n.igs=x.q;put(n);if(yes&&editMoney()&&num(mny(id).est)!=null)putM(id,mny(id));sync(id);render()},
    // fit against the Brief's requirements for this thing: answered once here, read by every option
    fit(id,key,v){const n=get(id);if(!n||!canEdit()||!sees(n))return;n.fit=Object.assign({},n.fit||{});if(v)n.fit[key]=v;else delete n.fit[key];put(n);render()},
    wrapFacts,returnsLog,
    filt(v){filt=v;enter();render()},search(v){q=v;GroveKeep.calm('.nx-srch',render)},fold(k,d){open.set(k,!fo(k,d));render()},
    tog(k,on){open.set(k,!!on)},
    pick(id){sel=id;render()},set,setM,add,expense,
    dup(id){const n=get(id);if(!n||!canEdit()||!sees(n))return;const c=Object.assign({},n,{id:'nd~'+nid(),at:Date.now(),st:1,ready:{}});for(const k of ['retAt','gk','sp','igs','igh','gig','q0','auto','ph'])delete c[k];step(()=>{if(n.ph&&window.GroveImg&&GroveImg.has(n.ph)){const r=GroveImg.rec(n.ph);c.ph='i'+nid();H().put('img~'+c.ph,{t:'img',ar:'needs',w:['needs'],d:Object.assign({},r.d,{at:Date.now()})})}put(c);const m=mny(id);if(editMoney()&&num(m.est)!=null)putM(c.id,Object.assign({est:m.est,eq:+c.q||1},m.ea!=null?{ea:m.ea}:{},m.acct?{acct:m.acct}:{}))});sel=c.id;render();said(T(c.n)+' Duplicated')},
    // K46 / K47: move a need up or down among its department's needs (order is when it was added); send it to the Budget
    mv(id,dir){const n=get(id);if(!n||!canEdit())return false;const R=n.gear?(r=>r?gearRows().filter(z=>z.n&&z.d===r.d&&!z.ig&&isShort(z)===isShort(r)).flatMap(z=>z.ns):[])(rowOfId(id)):needs().filter(z=>z.dept===n.dept&&!z.gear&&(z.id===id||!isDone(z)));const i=R.findIndex(z=>z.id===id);if(!R[i+dir])return false;
      // keep the same "added" times, handed out again in the new order (equal times get a millisecond apart so the order holds)
      const T=R.map(z=>z.at||0);for(let k=1;k<T.length;k++)if(T[k]<=T[k-1])T[k]=T[k-1]+1;const L=R.slice();[L[i],L[i+dir]]=[L[i+dir],L[i]];
      L.forEach((z,k)=>{if((z.at||0)!==T[k])put(Object.assign({},z,{at:T[k]}))});render();return true},
    send(id){if(!seeMoney()){toast('Only people who see money can send a need to the Budget');return false}const f=factsAll().find(z=>z.n.id===id);if(!f){toast('Already in the Budget as it is');return false}incAcc(id);render();toast('Sent to the Budget');return true},
    rm(id){const h=H();if(!h||!canEdit())return false;purge(id);if(sel===id)sel=null;render();return true},
    del(id){const h=H(),n=get(id);if(h&&n&&canEdit()&&sees(n)){step(()=>purge(id));sel=null;render();said(T(n.n)+' Deleted')}},
    purge,
    lead(d,v){const c=cfg();c.lead[d]=v?[v]:[];putCfg(c);render()},
    sdAdd(el){const x=EL[el];if(!x||!canEdit())return;const [d,g]=sdDept(x)||[];if(!d||!canDept(d))return;add(d,x.name,g?{q:x.qty||1,el,gear:true,src:'rent'}:{q:x.qty||1,el});if(typeof saveSoon==='function')saveSoon()},
    sdAll(){const L=sugg().filter(x=>canDept((sdDept(x)||[])[0]));step(()=>{for(const x of L)GroveNeeds.sdAdd(x.id)});said(L.length+' Added')},
    sdIgn(el){const c=cfg(),x=EL[el];if(!x||!canEdit())return;c.ign[el]={c:x.cat,n:x.name};putCfg(c);render();said('Ignored')},
    day(d){day=d;render()},dayBy(v){dayBy=v;render()},async ready(id,d,on){let n=get(id);if(!n||!canEdit())return;
      // BD78: ready means it's here
      if(on&&!n.cut&&st(n)<4){const w=LAD[n.src||'buy'][3];const a=await GroveAsk.pick(`Move to ${w.replace(/(^| )(\w)/g,(m,p,c)=>p+c.toUpperCase())}?`,`${n.n} is ${LAD[n.src||'buy'][st(n)-1]}.`,[['y','Move It'],['n','Not Yet']]);if(a!=='y'||!get(id)){render();return}set(id,'st',4);n=get(id)}
      n.ready=Object.assign({},n.ready||{});if(on)n.ready[d]=true;else delete n.ready[d];put(n);render()},
    printDay(){return GroveHouse.loadDir().then(()=>GrovePrint.print(printSrc))},prOpen(k){pm=k;prDlg()},pFor(k,v){pF[k]=v;prDlg()},prPh(v){pPh=!!v;prDlg()},prGo(){const f=prSrc();closeModal();pm='';return GroveHouse.loadDir().then(()=>GrovePrint.print(f))},pGo(k){return GroveHouse.loadDir().then(()=>GrovePrint.print(k==='todo'?todoSrc:retSrc))},_todo:doing,_out:outNow,prWho(v){pWho=v;prDlg()},
    prDay(d){const ks=dayKeys();let L=prOn();if(d==='all')L=L.length===ks.length?[]:ks.slice();else L=L.includes(d)?(L.length>1?L.filter(x=>x!==d):L):L.concat(d).sort((a,b)=>a-b);pDays=L;prDlg()},
    todoBy(v){todoBy=v;VW.T0=null;VW.tord=null;VW.tdf={};render()},retF(v){retF=v;rv0();render()},
    school(f,on){const c=cfg();if(!c.school)return;c.school[f]=on?today():'';putCfg(c);render()},schoolSet(f,v){const c=cfg();if(!c.school)return;c.school[f]=v;putCfg(c);render()},
    loadSchool(id){const s=(window.GroveNYUGear||[]).find(x=>x.id===id);if(!s||!canEdit())return;const c=cfg();const items=[];for(const d in s.depts)for(const it of s.depts[d])items.push(Object.assign({id:nid(),dept:d},it));
      c.school={id:s.id,sheets:s.sheets.map(x=>x.slice()),tot:s.tot,items,out:'',back:'',who:'',got:'',ret:''};putCfg(c);gt='School Gear';render();said('School Gear Loaded')},
    addGear(){const L=GDEPTS.filter(canDept);if(!canEdit()||!L.length)return;const n=sel&&get(sel);nf={gear:1,n:'',dept:n&&n.gear&&L.includes(n.dept)?n.dept:L[0],src:'rent',q:'1',days:'',each:'',from:'',meal:false};newDlg()},
    gearSrc(gid){const it=seqGear().find(x=>x.id===gid);if(!it||!canEdit()||!canDept(itDept(it)))return;const c=cfg();const sq=schoolFor(it,c).q;const dept=itDept(it);
      const q0=Math.max(1,(+it.q||1)-sq);const id=step(()=>{if(gids(it).some(g=>c.gign[g])){for(const g of gids(it))delete c.gign[g];putCfg(c)}return add(dept,it.name,{gear:true,src:'rent',gk:gid,q:q0})});sel=id;render();said(`${T(it.name)} · ${q0} to Source`)},
    gearIgn(gid,back){if(!canEdit()||!canDept(itDept(lineOf(gid))))return;const c=cfg();if(back)for(const g of gids(lineOf(gid)||{id:gid}))delete c.gign[g];else{const it=lineOf(gid);c.gign[gid]={s:Math.max(0,(+(it||{}).q||0)-(it?schoolFor(it,c).q:0))};if(sel==='eq:'+gid)sel=null}putCfg(c);enter();render();said(back?'Restored':'Ignored')},
    gearUpd(id){const n=get(id);const it=n&&lineOf(n.gk);if(!it||!canEdit()||!canDept(n.dept))return;const df=gearDiff(n,it,cfg());if(!df||df.flag)return;if(df.want===0)n.cut=true;else n.q=df.want;delete n.gig;put(n);sync(id);render()},
    gearGone(id,cut){const n=get(id);if(!n||!canEdit()||!canDept(n.dept))return;if(cut)n.cut=true;else{n.gkWas=n.gk;delete n.gk}put(n);sync(id);render()},
    gearKeep(id,back){const n=get(id);const it=n&&lineOf(n.gk);if(!it||!canEdit()||!canDept(n.dept))return;if(back){delete n.gig;put(n);render();return}const df=gearDiff(n,it,cfg());if(!df)return;n.gig=df.want;put(n);render()},
    match,matchQ(gid,v){mq=v;const b=document.querySelector('#mdl .mbox');if(b){b.innerHTML=matchHTML(gid);const i=document.getElementById('ndMq');if(i){i.focus();i.setSelectionRange(v.length,v.length)}}},
    matchSet(gid,v){if(!canEdit()||!canDept(itDept(lineOf(gid))))return;const c=cfg();c.glink=c.glink||{};for(const g of gids(lineOf(gid)||{id:gid}))delete c.glink[g];if(v)c.glink[gid]=v;putCfg(c);closeModal();enter();render();said(v==='none'?'Not School Gear':'Matched')},
    kitTog(id,on){on?kitOpen.add(id):kitOpen.delete(id);render()},
    kitSet(id,i,v){if(!canEdit())return;const c=cfg();const x=c.school&&(c.school.items||[]).find(z=>z.id===id);if(!x)return;x.kit=x.kit||[];v=String(v).trim();if(v){x.kit[i]=v}else{if(i>=x.kit.length)return;x.kit.splice(i,1);const L=c.glink||{};for(const g in L){const [iid,ix]=String(L[g]).split('#');if(iid===id&&ix!=null){if(+ix===i)delete L[g];else if(+ix>i)L[g]=iid+'#'+(+ix-1)}}}x.ke=true;kitOpen.add(id);putCfg(c);render()},
    drop(id,f,v){const c=cfg();const x=(c.drop||[]).find(z=>z.id===id);if(!x||!canEdit())return;if(f==='x')c.drop=c.drop.filter(z=>z.id!==id);else if(f==='ren'){if(x.ren)return;x.ren=true;x.back=biz2(x.back||today())}else{x[f]=v;if(f==='done'){if(v)x.doneAt=today();else delete x.doneAt}if(f==='out'){x.back=biz2(v);x.ren=false}}putCfg(c);render();if(f==='x')said('Drop-In Removed')},
    dropAdd(){const c=cfg();if(!canEdit())return;const nw=nid();c.drop=(c.drop||[]).concat([{id:nw,for:'',item:'',out:today(),back:biz2(today()),done:false}]);gt='Drop-In';putCfg(c);render();const f=document.querySelector(`[data-k="dp.${nw}.item"]`);if(f)f.focus()},
    incN(){try{return incFacts().length}catch(x){return 0}},incFacts,incRows,incAcc,incDeny,addFree,renPairs,
    coverText,extraGear,importSheet,importGo,_parse:parseSheet,_review:review,
    // for the hub, the Sequencer and call sheets
    // P18 (Dec 21): the one test for a need that reached Ordered (or later) and isn't in Expenses yet: a buy or buy-and-return with no
    // purchase line, a rental with no vendor payment, exactly when expense() / vendPay() would have posted it. Producer Hat reads this.
    // the account a need's money goes to: the one picked, else its department's default (the same one expense() posts to)
    // what the budget takes for a need: its estimate, for the whole quantity, less the share that goes back ('' when unpriced)
    budAmt(id){const n=get(id);return n?budAmt(n,mny(id)):null},
    acctOf(id){const n=typeof id==='object'?id:get(id);if(!n)return '';return mny(n.id).acct||acctFor(n)},
    unposted(){try{return needs().filter(n=>!n.cut&&st(n)>=3&&(isBuy(n)||n.src==='rent')&&!exOf(n.id,mny(n.id))&&!vpOf(n.id,mny(n.id)))}catch(x){return []}},
    all:needs,daysOf,scenesOf,due(){try{const t=addD(today(),7);return tasks().filter(x=>!x.back&&x.when&&x.when<=t).length}catch(x){return 0}},
    covers(gid){const n=onLine(lineOf(gid)||{id:gid})[0];return n?{q:+n.q||1,st:st(n),word:LAD[n.src||'rent'][st(n)-1]}:null},
    seed(h,o){for(const x of o.needs||[]){const d=Object.assign({},x);const id=d.id;const m=d.m;const acc=d.acc;delete d.id;delete d.m;delete d.acc;if(m&&acc&&d.src!=='borrow'&&d.src!=='owned')m.bud=[m.acct||acctFor(d),d.n,d.q??1,budAmt(Object.assign({},d,{id}),m),d.cut?1:0].join('|');h.put(id,{t:'nd',ar:'needs',w:['needs'],d});if(m)h.sensPut(id,'money',m)}if(o.cfg)h.put('needs',{t:'needs',ar:'needs',w:['needs'],d:o.cfg})}};
})();
