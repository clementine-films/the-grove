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
  const GDEPTS=['Camera','Lighting','Grip & Electric','Sound','SFX','Video Village'];
  const SDMAP={'Props':'Props','Set dressing':'Set Dressing','Wardrobe':'Wardrobe','Makeup & hair':'Hair & Makeup','Vehicles':'Vehicles'};
  // Script Desk's Special equipment and Special effects tags (high-speed camera, car mount, rain towers…, Dec 16) are needs too:
  // camera and rig items go to Gear, effects to Set Operations
  const SDX={'Special equipment':n=>/camera|housing|lens|high-speed|monitor/i.test(n)?['Camera',1]:/light|hmi|led/i.test(n)?['Lighting',1]:['Grip & Electric',1],'Special effects':()=>['Set Operations',0]};
  const sdDept=x=>SDMAP[x.cat]?[SDMAP[x.cat],0]:SDX[x.cat]?SDX[x.cat](x.name):null;
  const SRC=[['buy','Buy'],['rent','Rent'],['bar','Buy and return'],['borrow','Borrow'],['owned','Owned']];
  const SW=Object.fromEntries(SRC);
  const LAD={buy:['Needed','Sourced','Ordered','In hand','Kept'],rent:['Needed','Sourced','Booked','Picked up','Returned'],bar:['Needed','Sourced','Ordered','In hand','Returned'],borrow:['Needed','Asked','Confirmed','In hand','Given back'],owned:['Needed','Sourced','Ordered','In hand','Kept']};
  // where a need lands in the budget (Koster codes): [purchase, rental]. Editable on each need.
  const ACCT={'Props':['2506','2505'],'Set Dressing':['2414','2415'],'Wardrobe':['3314','3313'],'Hair & Makeup':['3410','3416'],'Expendables':['2713','2713'],'Set Operations':['3298','3298'],'Craft Service & Catering':['3207','3207'],'Vehicles':['3606','3606'],
    'Camera':['2613','2611'],'Lighting':['2713','2710'],'Grip & Electric':['2815','2811'],'Sound':['2910','2907'],'SFX':['3008','3008'],'Video Village':['2614','2614']};
  const BACK=s=>s==='rent'||s==='bar'||s==='borrow';
  const kitOpen=new Set();let filt='All',q='',sel=null,day=null,todoBy='person',retF='Still out',dayBy='By department';const open=new Map();

  const css=`
  .nd{max-width:1100px;margin:0 auto;display:flex;flex-direction:column;gap:16px;font-size:13.5px;color:#111}
  .nd-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.nd-top h1{font:600 32px "EB Garamond",serif;margin:0}.nd-top .sp{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .nd-top input[type=search]{font:inherit;font-size:13px;border:1.5px solid #c9c0b0;padding:6px 8px;width:180px}
  .nd-btn{font:700 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;background:#fff;color:#111;border:1.5px solid #111;white-space:nowrap}.nd-btn.o{background:#bd5103;color:#fff;border-color:#bd5103;font-weight:900}.nd-btn.s{padding:3px 8px;font-size:11.5px}
  .nd-seg{display:inline-flex;flex-wrap:wrap}.nd-seg button{font:700 12.5px Lato,sans-serif;padding:6px 12px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer;margin-left:-1.5px}.nd-seg button:first-child{margin-left:0}.nd-seg button.on{background:#111;color:#fff;font-weight:900}
  .nd-sum{display:flex;gap:26px;flex-wrap:wrap;align-items:baseline;font-size:14px}.nd-sum b{font:600 22px "EB Garamond",serif;margin-right:6px}.nd-sum .bad{color:#b00012}.nd-sum .r{margin-left:auto}
  .nd-g{background:#fff;border:1px solid #ddd6c9}.nd-g>summary{cursor:pointer;list-style:none;padding:11px 16px;display:flex;gap:10px;align-items:baseline}.nd-g>summary::-webkit-details-marker{display:none}
  .nd-g>summary .car{display:inline-block;width:14px;font-weight:900;transition:transform .12s}.nd-g[open]>summary .car{transform:rotate(90deg)}.nd-g>summary b{font-size:14px}.nd-g>summary .ndc{font-size:12px;white-space:nowrap}.nd-lead{font:700 13px Lato,sans-serif;border:0;background:transparent;color:#111;text-align:right;cursor:pointer;max-width:260px}.nd-g>summary .r{margin-left:auto;display:flex;gap:10px;align-items:baseline}
  .nd-ox{overflow-x:auto}
  table.nd-t{border-collapse:collapse;width:100%;table-layout:fixed;border:0}
  .nd-t th{background:#fff;color:#111;position:static;font-size:10.5px;font-weight:900;text-align:left;padding:4px 16px 7px;text-transform:capitalize;border-bottom:1.5px solid #111;white-space:nowrap}
  .nd-t td{font-size:13.5px;white-space:normal;padding:10px 16px;border-bottom:1px solid #ece4d6;vertical-align:middle;overflow-wrap:anywhere}.nd-t tr:last-child td{border-bottom:0}
  .nd-t .n{text-align:right;font-variant-numeric:tabular-nums}.nd-t tr.r{cursor:pointer}.nd-t tr.r:hover td{background:#fbf5ec}.nd-t tr.on td{background:#faf3e6}.nd-t tr.cut td{text-decoration:line-through}
  .nd-t tr.dh td{background:#faf3e6;font-weight:900;font-size:10.5px;padding:6px 16px;text-transform:capitalize}
  .nd-q{font-weight:400;white-space:nowrap}
  .nd-tg{display:inline-block;font-size:9.5px;font-weight:900;letter-spacing:.05em;padding:1px 5px;margin-left:6px;vertical-align:1px;white-space:nowrap;background:#f8d9dc;color:#8a0010}.nd-tg.a{background:#fbe3cf;color:#7a3400}
  .nd-lad{display:inline-flex;align-items:center;gap:3px;white-space:nowrap}.nd-lad i{display:inline-block;width:11px;height:11px;border:1.5px solid #111;box-sizing:border-box;background:#fff}.nd-lad i.on{background:#bd5103;border-color:#bd5103}.nd-lad.done i{background:#111;border-color:#111}.nd-lad b{margin-left:6px;font-weight:700}
  .nd-add{width:100%;box-sizing:border-box;font:inherit;border:1.5px solid transparent;background:transparent;padding:6px 8px;color:#111}.nd-add:focus{outline:0;border-color:#bd5103;background:#fff}.nd-add::placeholder{color:#111;font-style:italic;opacity:1}
  .nd-ck{width:16px;height:16px;accent-color:#bd5103;vertical-align:middle;cursor:pointer}
  .nd-days{display:flex;flex-wrap:wrap}.nd-days button{padding:8px 16px;border:1.5px solid #111;margin-left:-1.5px;cursor:pointer;background:#fff;color:#111;font:700 13px Lato,sans-serif}.nd-days button:first-child{margin-left:0}.nd-days button.on{background:#111;color:#fff;font-weight:900}
  .nd-empty{background:#fff;border:1px solid #ddd6c9;padding:22px;text-align:center}
  .nd-late{color:#b00012}
  .nd-fld{font:inherit;font-size:13px;border:1.5px solid #c9c0b0;background:#fff;padding:3px 6px;color:#111;box-sizing:border-box}
  .nd-kit summary{cursor:pointer;list-style:none}.nd-kit summary::-webkit-details-marker{display:none}.nd-kit div{padding:6px 0 0 14px}
  .ndp{padding:22px;display:flex;flex-direction:column;gap:16px;font-size:13.5px;color:#111}
  .ndp h2{font:600 26px "EB Garamond",serif;margin:0;flex:1}.ndp .hd{display:flex;gap:8px;align-items:center}
  .ndp .nm{font:600 24px "EB Garamond",serif;border:1.5px solid transparent;padding:2px 4px;width:100%;box-sizing:border-box;color:#111}.ndp .nm:hover,.ndp .nm:focus{border-color:#c9c0b0;outline:0}
  .ndp .steps{display:flex;padding-left:1.5px}.ndp .steps button{flex:1;text-align:center;padding:8px 2px;border:1.5px solid #111;margin-left:-1.5px;font:700 11.5px Lato,sans-serif;background:#fff;color:#111;cursor:pointer}.ndp .steps button.on{background:#bd5103;border-color:#bd5103;color:#fff;font-weight:900;position:relative;z-index:1}.ndp .steps button.past{background:#111;color:#fff}
  .ndp .g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .ndp label>span{display:block;font-size:10.5px;font-weight:900;text-transform:capitalize;margin-bottom:4px}
  .ndp label input.nd-wo{border-style:dashed;border-color:#111}.ndp label input.nd-wo::placeholder{color:#111;opacity:1}
  .ndp label input,.ndp label select,.ndp textarea{width:100%;box-sizing:border-box;font:400 13.5px Lato,sans-serif;border:1.5px solid #c9c0b0;background:#fff;padding:7px 9px;color:#111}
  .ndp details{border-top:1px solid #ddd6c9;padding-top:12px}.ndp details>summary{cursor:pointer;list-style:none;font-weight:900;font-size:14px}.ndp details>summary::-webkit-details-marker{display:none}.ndp details>.g2,.ndp details>textarea{margin-top:12px}
  .ndp .chips{display:flex;gap:6px;flex-wrap:wrap}.ndp .chip{font-size:11px;font-weight:900;padding:2px 8px;border:1.5px solid #111;background:#faf3e6}
  .ndp .ft{display:flex;gap:8px;border-top:1px solid #ddd6c9;padding-top:14px}
  .nd-po{display:flex;gap:10px 18px;flex-wrap:wrap;align-items:center;border:1.5px solid #111;background:#fff;padding:10px 12px;margin:0 0 12px;font:700 12.5px Lato,sans-serif;color:#111}.nd-po select{font:400 13.5px Lato,sans-serif;border:1.5px solid #c9c0b0;background:#fff;padding:6px 8px;color:#111;max-width:200px;margin-left:4px}.nd-po .d{display:inline-flex;gap:4px;align-items:center;flex-wrap:wrap}.nd-po .d button{border:1.5px solid #111;background:#fff;color:#111;font:700 12.5px Lato,sans-serif;min-width:30px;padding:5px 7px;cursor:pointer}.nd-po .d button.on{background:#111;color:#fff}.nd-po>.nd-btn{margin-left:auto}.nd-po .gp-bw{white-space:normal;min-width:0}`;
  function addCss(){if(document.getElementById('ndCss'))return;const s=document.createElement('style');s.id='ndCss';s.textContent=css;document.head.appendChild(s)}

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
  const cfg=()=>{const h=H();const r=h&&h.get('needs');return Object.assign({lead:{},ign:{},gign:{},glink:{},drop:[]},r&&r.d?JSON.parse(JSON.stringify(r.d)):{})};
  const putCfg=c=>{const h=H();if(h&&canEdit())h.put('needs',{t:'needs',ar:'needs',w:['needs'],d:c})};
  function needs(){const h=H();if(!h)return [];const out=[];for(const [id,r] of h.records)if(r&&!r.x&&r.t==='nd'&&r.d)out.push(relink(Object.assign({},r.d,{id})));return out.sort((a,b)=>(a.at||0)-(b.at||0))}
  const get=id=>{const h=H();const r=h&&h.get(id);return r&&r.d?relink(Object.assign({},r.d,{id})):null};
  // the script's elements get new ids when they're made again (a breakdown opened but never saved): the need keeps its own by name
  const byName=GroveCache.once(()=>{const o={};if(typeof EL!=='undefined')for(const k in EL){const d=sdDept(EL[k]);if(d)o[d[0]+'|'+String(EL[k].name||'').trim().toLowerCase()]=k}return o});
  function relink(n){if(n.el&&typeof EL!=='undefined'&&!EL[n.el]){const k=byName()[n.dept+'|'+String(n.n||'').trim().toLowerCase()];if(k)n.el=k}return n}
  const mny=id=>{const h=H();return (seeMoney()&&h.sens(id))||{}};
  function put(n){const h=H();const d=Object.assign({},n);delete d.id;
    // how many the script called for when this need last agreed with it (BD64)
    if(d.el&&d.elq==null&&typeof EL!=='undefined'&&EL[d.el])d.elq=+EL[d.el].qty||1;h.put(n.id,{t:'nd',ar:'needs',w:['needs'],d})}
  function putM(id,m){const h=H();if(editMoney())h.sensPut(id,'money',m)}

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
  const GDEP={Camera:'Camera',Grip:'Grip & Electric',Electric:'Lighting',Sound:'Sound',SFX:'SFX','Video Village':'Video Village'};
  const itDept=it=>GDEP[it&&it.dept]||'Camera';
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
  const ledger=GroveCache.once(()=>{const m={ex:{},ref:{},vp:{},id:{},vid:{},cards:[]};if(!seeMoney()||!window.GroveBBX)return m;try{const x=GroveBBX.X();m.cards=x.cards;for(const r of GroveBBX.every(x)){m.id[bare(r.id)]=r;if(r.nd)(r.ret?m.ref:m.ex)[r.nd]=(r.ret?m.ref:m.ex)[r.nd]||r}for(const v of x.vp){m.vid[v.id]=v;if(v.nd)m.vp[v.nd]=m.vp[v.nd]||v}}catch(z){console.error(z)}return m});
  const vpOf=(id,m)=>{const L=ledger();return L.vp[id]||(m&&m.vp&&L.vid[m.vp])||null};
  function exOf(id,m){const L=ledger();const r=L.ex[id]||(m&&m.ex&&L.id[bare(m.ex)]);if(r)return r;const v=vpOf(id,m);return v&&v.paid&&L.id[bare(v.paid)]||null}
  function refOf(id,m,n){const L=ledger();if(L.ref[id])return L.ref[id];if(!m||!m.refIn||m.refL)return null;const d=(n||get(id)||{}).n+' · refund';return Object.values(L.id).find(r=>r.ret&&!r.nd&&r.desc===d)||null}
  // Paid: the ledger's amount; blank once that entry is deleted; what was typed on the need before it had one
  function paidOf(id,m){m=m||mny(id);const r=exOf(id,m);if(r)return r.est?null:num(r.amt);return m.ex||m.vp?null:num(m.paid)}
  const refIn=(n,m)=>refOf(n.id,m,n)?true:!!(m.refIn&&!m.refL&&!Object.values(ledger().id).some(r=>r.nd===n.id&&r.ret));
  function refund(n,m){if(n.src!=='bar')return null;const base=paidOf(n.id,m)??num(m.est);if(base==null)return null;const qn=Math.max(1,+n.q||1),k=Math.min(qn,Math.max(0,+n.keep||0));return Math.round(base*(qn-k)/qn*100)/100}
  // BD61: what it costs: all of it while it's out, only what was kept once the rest has gone back
  const keptShare=n=>{if(n.src!=='bar'||st(n)!==5)return 1;const qn=Math.max(1,+n.q||1);return Math.min(qn,Math.max(0,+n.keep||0))/qn};
  function cost(n,m){const base=paidOf(n.id,m)??num(m.est);if(n.cut||n.src==='borrow'||n.src==='owned')return 0;if(base==null)return null;return Math.round(base*keptShare(n)*100)/100}
  const after=(n,m)=>{const base=paidOf(n.id,m)??num(m.est);return n.cut||base==null?0:Math.round((base-(refund(n,m)||0))*100)/100};
  // what the budget should hold for it
  const budAmt=(n,m)=>n.cut||n.src==='borrow'||n.src==='owned'?0:num(m.est)==null?'':Math.round(num(m.est)*keptShare(n)*100)/100;
  const acctFor=n=>{const a=ACCT[n.dept]||ACCT.Props;return n.src==='rent'?a[1]:a[0]};
  

  // every account in the budget's chart, by category
  // the site's one account picker (grove-budget.js): grouped by department, searchable as you type
  function acctSel(id,cur,em){return GroveBB.acctPick(cur,`(v=>GroveNeeds.setM('${id}','acct',v))`,em)}
  // problems: worked out, never statuses
  function tags(n){const T=[];if(n.cut)return T;const s=st(n),t=today();const f=firstIso(n);
    if(s<4&&((f&&f<=t)||(n.by&&n.by<t&&s<3)))T.push(['LATE']);
    if(!n.own)T.push(['NO OWNER']);
    if(seeMoney()&&num(mny(n.id).est)==null&&n.src!=='borrow'&&n.src!=='owned')T.push(['UNPRICED',1]);
    if(s===4&&returns(n)&&n.ret&&n.ret<t)T.push(['RETURN DUE']);
    if(s===5&&n.src==='bar'&&seeMoney()&&!refIn(n,mny(n.id))&&refund(n,mny(n.id)))T.push(['REFUND PENDING',1]);
    if(seeMoney()&&vpDiff(n))T.push(['PRICE CHANGED SINCE PAID',1]);
    return T}
  // BD53: a rental paid at one price and priced differently since (the estimate it was paid on is kept on the payment)
  function vpDiff(n){const m=mny(n.id),v=vpOf(n.id,m);return !!(v&&v.paid&&v.nd&&num(m.est)!=null&&num(v.on)!=null&&num(v.on)!==num(m.est))}
  const tagH=T=>T.map(([t,a])=>`<span class="nd-tg${a?' a':''}">${t}</span>`).join('');
  const lad=n=>{const s=st(n);if(n.cut)return '<b>Cut</b>';return `<span class="nd-lad${s===5?' done':''}" role="img" aria-label="Step ${s} of 5">${[0,1,2,3,4].map(i=>`<i class="${i<s?'on':''}"></i>`).join('')}<b>${LAD[n.src||'buy'][s-1]}</b></span>`};
  const unit=n=>n.u?' '+n.u+((+n.q||1)===1?'':'s'):'';
  const nm=n=>`<b>${e(n.n||'Untitled')}</b>${(+n.q||1)>1||n.u?` <span class="nd-q">× ${e((+n.q||1)+unit(n))}</span>`:''}${n.src==='rent'&&n.from&&window.GroveClear&&GroveClear.coiPending&&GroveClear.coiPending(n.from)?`<span class="nd-tg a" title="Certificate of insurance for ${e(n.from)} not sent yet">COI</span>`:''}`;
  const tbl=(w,heads,rows)=>`<div class="nd-ox"><table class="nd-t" style="min-width:${w.reduce((a,x)=>a+(x||180),0)}px"><colgroup>${w.map(x=>x?`<col style="width:${x}px">`:'<col>').join('')}</colgroup><thead><tr>${heads.map(h=>`<th${h[0]==='$'?' class="n"':''}>${h.replace(/^\$/,'')}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const grp=(key,title,cnt,body,right,dflt)=>{const op=open.has(key)?open.get(key):!!dflt;return `<details class="nd-g" ${op?'open':''} ontoggle="(window.GroveQ||(f=>f()))(()=>GroveNeeds.tog('${e(key)}',this.open))"><summary><span class="car">▸</span><b>${e(title)}</b><span class="ndc">${cnt}</span><span class="r">${right||''}</span></summary>${body}</details>`};
  const seg=(opts,cur,fn)=>`<div class="nd-seg" role="group">${opts.map(o=>`<button type="button" class="${o===cur?'on':''}" onclick="GroveNeeds.${fn}('${o}')">${o}</button>`).join('')}</div>`;
  const pSel=(id,f,v,ph)=>`<select onchange="GroveNeeds.set('${id}','${f}',this.value)"><option value="">${ph||''}</option>${ppl().map(p=>`<option value="${p.id}" ${p.id===v?'selected':''}>${e(whoLong(p.id))}</option>`).join('')}</select>`;

  // what the breakdown says now against what this need was made for. Anything already ordered or booked is only flagged
  function elDiff(n){if(!n.el||n.cut||n.elq==null||typeof EL==='undefined'||!Object.keys(EL).length)return null;const x=EL[n.el];if(!x||!elScenes(n.el).length)return {gone:1,flag:st(n)>=3};
    const q0=+x.qty||1;if(q0===+n.elq||q0===(+n.q||1))return null;const d=q0-(+n.q||1);return {d,q:q0,flag:d<0&&st(n)>=3}}
  function elRow(n,span,ed){const x=elDiff(n);if(!x)return '';return `<tr><td colspan="${span}" style="padding-top:0"><span class="nd-tg${x.gone||x.flag?'':' a'}" style="margin-left:0">${x.gone?'NO LONGER IN THE SCRIPT':(x.d>0?x.d+' MORE':(-x.d)+' FEWER')+' NEEDED'}</span> ${ed?`${x.flag?'':`<button class="nd-btn s o" onclick="GroveNeeds.elTake('${n.id}',1)">${x.gone?'Remove':'Update'}</button> `}<button class="nd-btn s" onclick="GroveNeeds.elTake('${n.id}',0)">Keep</button>`:''}</td></tr>`}
  // ---------- Needs
  function sugg(){if(typeof EL==='undefined')return [];const c=cfg();const N=needs();const linked=new Set(N.map(n=>n.el).filter(Boolean));const have=new Set(N.map(n=>n.dept+'|'+gkey(n.n)));
    return Object.values(EL).filter(x=>sdDept(x)&&!linked.has(x.id)&&!c.ign[x.id]&&!have.has(sdDept(x)[0]+'|'+gkey(x.name))&&elScenes(x.id).length)}
  function show(n){if(!sees(n))return false;if(q&&!String(n.n||'').toLowerCase().includes(q.toLowerCase()))return false;
    if(filt==='Still To Get')return !n.cut&&st(n)<4;if(filt==='Problems')return tags(n).length>0;return true}
  // no longer on the plan, but changed here since (as Equipment does it)
  function reviewHTML(gear,ed){const R=needs().filter(n=>!!n.gear===gear&&sees(n)&&gone(n));if(!R.length)return '';
    return grp('sp:'+(gear?'g':'n'),'Needs Review',R.length,tbl([null,200,200,170],['Item','Department','Status',''],R.map(n=>`<tr><td class="r" style="cursor:pointer" onclick="GroveNeeds.pick('${n.id}')">${nm(n)}</td><td>${e(n.dept)}</td><td>${lad(n)}</td><td style="text-align:right;white-space:nowrap">${ed&&canDept(n.dept)?`<button class="nd-btn s o" onclick="GroveNeeds.planKeep('${n.id}',1)">Keep</button> <button class="nd-btn s" onclick="GroveNeeds.planKeep('${n.id}',0)">Remove</button>`:''}</td></tr>`).join('')),'',true)}
  function needsHTML(){const N=needs().filter(n=>!n.gear&&sees(n)&&!gone(n)),ed=canEdit(),mon=seeMoney();
    const est=N.reduce((s,n)=>s+(n.cut?0:(num(mny(n.id).est)||0)),0);
    const L=myLead();const depts=DEPTS.filter(d=>!L||L.includes(d));
    let h=`<div class="nd-top"><h1>Needs</h1>${seg(['All','Still To Get','Problems'],filt,'filt')}<div class="sp"><input type="search" placeholder="Search" aria-label="Search needs" value="${e(q)}" oninput="GroveNeeds.search(this.value)">${ed?`<button class="nd-btn o" onclick="GroveNeeds.add('${e(depts[0])}')">+ Need</button>`:''}</div></div>`;
    h+=`<div class="nd-sum"><span><b>${N.length}</b>need${N.length===1?'':'s'}</span><span><b>${N.filter(n=>!n.cut&&st(n)<4).length}</b>still to get</span><span class="bad"><b>${N.filter(n=>tags(n).length).length}</b>problem${N.filter(n=>tags(n).length).length===1?'':'s'}</span>${mon?`<span><b>${money(est)}</b>estimate</span>`:''}</div><div style="display:flex;flex-direction:column;gap:8px">`;
    h+=reviewHTML(false,ed);
    const sg=ed?sugg().filter(x=>!L||L.includes(sdDept(x)[0])):[];
    if(sg.length)h+=grp('sd',(H().doc.settings||{}).sd?'From Script Desk':'From the breakdown',`${sg.length} to review`,tbl([null,170,260,150],['Item','Tagged as','Needed',''],sg.map(x=>{const sc=elScenes(x.id).sort((a,b)=>parseFloat(a)-parseFloat(b));const ds=[...new Set(sc.map(s=>dayOf(dayBoard(),s)).filter(Boolean).map(Number))].sort((a,b)=>a-b);
      return `<tr><td><b>${e(x.name)}</b>${x.qty>1?` <span class="nd-q">× ${x.qty}</span>`:''}</td><td>${e(x.cat)}</td><td>${ds.length?`Day${ds.length>1?'s':''} ${runs(ds)} · `:''}Sc ${e(sc.join(', '))}</td><td style="text-align:right;white-space:nowrap"><button class="nd-btn s o" onclick="GroveNeeds.sdAdd('${x.id}')">Add</button> <button class="nd-btn s" onclick="GroveNeeds.sdIgn('${x.id}')">Ignore</button></td></tr>`}).join('')),`<button class="nd-btn s" onclick="event.preventDefault();GroveNeeds.sdAll()">Add all</button>`,false);
    const slim=!!(sel&&get(sel));const W=slim?[null,120,180]:mon?[null,150,130,200,150,90]:[null,160,140,200,170],HD=slim?['Item','Needed','Status']:['Item','Needed','Source','Status','Owner'].concat(mon?['$Estimate']:[]);
    let first=true;for(const d of depts){const R=N.filter(n=>n.dept===d),V=R.filter(show);if((filt!=='All'||q)&&!V.length)continue;const pr=R.filter(n=>tags(n).length).length;const ld=cfg().lead[d]||[];
      const rows=V.map(n=>{const m=mny(n.id);const es=num(m.est);return `<tr class="r${sel===n.id?' on':''}${n.cut?' cut':''}" onclick="GroveNeeds.pick('${n.id}')"><td>${nm(n)}${tagH(tags(n))}</td><td>${e(needed(n))}</td>${slim?'':`<td>${SW[n.src||'buy']}</td>`}<td>${lad(n)}</td>${slim?'':`<td>${e(who(n.own))}</td>${mon?`<td class="n">${n.cut?money(0):es==null?'':money(es)}</td>`:''}`}</tr>`+elRow(n,W.length,ed)}).join('')
        +(ed?`<tr><td colspan="${W.length}" style="padding:4px 8px"><input class="nd-add" placeholder="Add a need…" aria-label="Add a need to ${e(d)}" onkeydown="if(event.key==='Enter'&&this.value.trim()){GroveNeeds.add('${e(d)}',this.value)}"></td></tr>`:'');
      h+=grp('d:'+d,d,R.length,tbl(W,HD,rows),(pr?`<span class="nd-tg" style="margin:0">${pr}</span>`:'')+(H().isOwner()?`<select class="nd-lead" aria-label="${e(d)} lead" onclick="event.stopPropagation()" onchange="GroveNeeds.lead('${e(d)}',this.value)"><option value="">Lead</option>${ppl().map(p=>`<option value="${p.id}" ${ld[0]===p.id?'selected':''}>${e(whoLong(p.id))}</option>`).join('')}</select>`:`<span>${e(who(ld[0]))}</span>`),first&&R.length>0);if(R.length)first=false}
    return h+'</div>'}

  // ---------- the open need
  function panelHTML(id){const n=get(id);if(!n)return '';const ed=canEdit()&&sees(n),s=st(n),W=LAD[n.src||'buy'],m=mny(id),mon=seeMoney(),em=editMoney();const dis=ed?'':'disabled';
    const f=(l,k,v,o)=>`<label><span>${l}</span><input ${o&&o.type?`type="${o.type}"`:''} ${o&&o.wo?'class="nd-wo"':''} value="${e(v??'')}" ${o&&o.ph?`placeholder="${e(o.ph)}"`:''} ${dis} aria-label="${e(l)}" onchange="GroveNeeds.set('${id}','${k}',this.value)"></label>`;
    // a date worked out from the shoot days: shown dashed until typed; cleared, it's worked out again
    const fa=(l,k,v,auto)=>f(l,k,v||auto,{type:'date',wo:!v&&!!auto});
    const fm=(l,k,v,o)=>`<label><span>${l}</span><input value="${e(v??'')}" ${o&&o.ro||!em?'disabled':''} style="text-align:right" onchange="GroveNeeds.setM('${id}','${k}',this.value)"></label>`;
    const ps=(l,k,v)=>`<label><span>${l}</span>${ed?pSel(id,k,v):`<input disabled value="${e(whoLong(v))}">`}</label>`;
    const ds=daysOf(n),scs=scenesOf(n);const chips=ds.map(d=>{const on=scs.filter(x=>+dayOf(dayBoard(),x)===d);return `<span class="chip">Day ${d}${on.length?' · Sc '+e(on.join(', ')):''}</span>`}).join('');
    const depts=n.gear?GDEPTS:DEPTS;const rf=refund(n,m),ct=cost(n,m),pd=paidOf(id,m),X1=exOf(id,m),V1=vpOf(id,m),cd=X1&&X1.card||m.card||'';let cards=[];try{cards=((H().sens('bbx')||{}).cards)||[]}catch(x){}
    return `<div class="ndp"><div class="hd"><input class="nm" aria-label="Item" value="${e(n.n||'')}" ${dis} onchange="GroveNeeds.set('${id}','n',this.value)"><button class="nd-btn" aria-label="Close" onclick="GroveNeeds.pick(null)">✕</button></div>
      <div class="steps">${W.map((w,i)=>`<button type="button" ${dis} class="${n.cut?'':i+1<s?'past':i+1===s?'on':''}" onclick="GroveNeeds.set('${id}','st',${i+1})">${w}</button>`).join('')}</div>
      ${chips?`<div class="chips">${chips}</div>`:''}
      <div class="g2"><label><span>Source</span><select ${dis} onchange="GroveNeeds.set('${id}','src',this.value)">${SRC.map(([k,l])=>`<option value="${k}" ${k===(n.src||'buy')?'selected':''}>${l}</option>`).join('')}</select></label>${f(n.u?`Qty · ${n.u}s`:'Qty','q',n.q??1)}
        <label><span>Department</span><select ${dis} onchange="GroveNeeds.set('${id}','dept',this.value)">${depts.map(d=>`<option ${d===n.dept?'selected':''}>${e(d)}</option>`).join('')}</select></label>${ps('Owner','own',n.own)}
        ${n.el&&typeof EL!=='undefined'&&EL[n.el]?'':f('Scenes','sc',n.sc,onPlan(n)&&!n.sc&&!n.days&&scs.length?{ph:scs.join(', '),wo:1}:{ph:'3, 10'})+f('Days','days',n.days,{ph:n.days?'':(gearDays(n).length?runs(gearDays(n)):'1–5'),wo:!n.days&&gearDays(n).length})}${n.dept==='Vehicles'?f('Holds (lbs)','cap',n.cap):''}</div>
      <details open><summary>Getting It</summary><div class="g2">${window.GroveCombo&&!dis?`<label><span>From</span>${GroveCombo.ext('nd:'+id,'ven',n.from,v=>GroveNeeds.set(id,'from',v),'From')}</label>`:f('From','from',n.from)}${n.src==='rent'||n.src==='borrow'?f('Replacement value','rv',n.rv):''}${ps('Brings it to set','brings',n.brings)}${f(n.src==='rent'?'Book by':n.src==='borrow'?'Ask by':'Order by','by',n.by,{type:'date'})}${fa('Pick up','pu',n.pu,returns(n)||n.src==='rent'?puAuto(n):'')}</div></details>
      ${BACK(n.src)?`<details open><summary>Returning It</summary><div class="g2">${fa('Return by','ret',n.ret,retAuto(n))}${ps('Who returns','retWho',n.retWho)}${n.src==='bar'?f('Keeping','keep',n.keep??0):''}${f('Lost or damaged','lost',n.lost)}</div></details>`:''}
      ${mon?`<details open><summary>Money</summary><div class="g2">${fm('Estimate','est',num(m.est)==null?'':money(num(m.est)))}<label><span>Account</span>${acctSel(id,m.acct||acctFor(n),em)}</label>
        ${fm('Paid','paid',pd==null?'':money(pd))}<label><span>Paid by</span><select ${em?'':'disabled'} onchange="GroveNeeds.setM('${id}','card',this.value)"><option value=""></option>${cards.map(c=>`<option value="${c.id}" ${c.id===cd?'selected':''}>${e(c.name||c.kind||'Card')}</option>`).join('')}</select></label>
        ${n.src==='bar'?fm('Refund expected','x',rf==null?'':money(rf),{ro:1})+`<label><span>Refund in</span><select ${em?'':'disabled'} onchange="GroveNeeds.setM('${id}','refIn',this.value)"><option value="">No</option><option value="1" ${refIn(n,m)?'selected':''}>Yes</option></select></label>`:''}
        ${fm('Cost','x',ct==null?'':money(ct),{ro:1})}<div style="align-self:end;display:flex;gap:12px;flex-wrap:wrap">${X1?`<a style="color:#bd5103;font-weight:700;cursor:pointer" onclick="GroveBBX.at('${e(X1.id)}')">Expense</a>`:V1?`<a style="color:#bd5103;font-weight:700;cursor:pointer" onclick="GroveShell.tool('budget');GroveBB.tab('Expenses')">Vendor payment</a>`:n.src==='rent'&&em&&num(m.est)!=null&&!n.cut&&st(n)>=3?`<button class="nd-btn s" onclick="GroveNeeds.vendPay('${id}')">Add to Vendor Payments</button>`:em&&(pd??num(m.est))!=null&&!n.cut&&n.src!=='borrow'&&n.src!=='owned'?`<button class="nd-btn s" onclick="GroveNeeds.expense('${id}')">Add to Expenses</button>`:''}</div></div></details>`:''}
      ${(()=>{try{const fh=window.GroveHat?GroveHat.fitHTML('need',n,'','GroveNeeds.fit',ed):'';return fh?`<details open><summary>Requirements</summary><div class="ef-line" style="margin:0 0 6px">${e(GroveHat.fitText('need',n,''))}</div>${fh}</details>`:''}catch(x){return ''}})()}
      <details ${n.note?'open':''}><summary>Notes</summary><textarea rows="3" aria-label="Notes" ${dis} onchange="GroveNeeds.set('${id}','note',this.value)">${e(n.note||'')}</textarea></details>
      ${ed?`<div class="ft"><button class="nd-btn" onclick="GroveNeeds.set('${id}','cut',${n.cut?'false':'true'})">${n.cut?'Uncut':'Cut'}</button><button class="nd-btn" onclick="GroveNeeds.dup('${id}')">Duplicate</button><button class="nd-btn" style="margin-left:auto" onclick="GroveNeeds.del('${id}',this)">Delete</button></div>`:''}</div>`}

  // ---------- By Day
  function curDay(){const ks=dayKeys();if(day&&ks.includes(day))return day;const t=today();const up=ks.find(d=>isoOf(d)>=t);return up||ks[ks.length-1]||null}
  function onDay(d){return needs().filter(n=>!n.cut&&!gone(n)&&sees(n)&&daysOf(n).includes(d))}
  function dayInfo(d){let loc='',scs=[];try{const E=dayE();scs=((E.L[d]||{}).rows||[]).filter(r=>r.t==='STRIP').map(r=>r.sc);loc=[...new Set(scs.map(sc=>(S[sc]||{}).loc).filter(Boolean))].join(' · ')}catch(x){}
    return {loc,scs}}
  // the day's needs in the grouping picked on the page (the page and its printout share this)
  function dayGroups(d,N,I){const scOn=n=>scenesOf(n).filter(x=>+dayOf(dayBoard(),x)===d);
    return dayBy==='By scene'?I.scs.map(sc=>['Sc '+sc+((S[sc]||{}).set?' · '+S[sc].set:''),N.filter(n=>scOn(n).includes(String(sc)))]).concat([['All day',N.filter(n=>!scOn(n).length)]])
      :dayBy==='By person'?[...new Set(N.map(n=>n.brings||n.own||''))].map(p=>[p?who(p):'No owner',N.filter(n=>(n.brings||n.own||'')===p)])
      :DEPTS.concat(GDEPTS).map(dp=>[dp,N.filter(n=>n.dept===dp)])}
  function byDayHTML(){const ks=dayKeys();if(!ks.length)return `<div class="nd-top"><h1>By Day</h1></div><div class="nd-empty">No shoot days yet.</div>`;
    const d=curDay(),N=onDay(d),I=dayInfo(d),ed=canEdit(),t=today();
    let h=`<div class="nd-top"><h1>By Day</h1><div class="nd-days" role="tablist">${ks.map(k=>`<button type="button" role="tab" class="${k===d?'on':''}" onclick="GroveNeeds.day(${k})">Day ${k}${isoOf(k)?' · '+md(isoOf(k)):''}</button>`).join('')}</div><div class="sp">${seg(['By department','By scene','By person'],dayBy,'dayBy')}<button class="nd-btn" aria-expanded="${prOpen}" onclick="GroveNeeds.prOpen()">Print ${prOpen?'▴':'▾'}</button></div></div>${prOpen?printOpts():''}`;
    h+=`<div class="nd-sum"><span><b>${e(I.loc||'Day '+d)}</b>${I.scs.length?'Sc '+e(I.scs.join(', ')):''}</span><span class="r"><b>${N.filter(n=>(n.ready||{})[d]).length}</b>of ${N.length} ready</span></div><div style="display:flex;flex-direction:column;gap:8px">`;
    if(!N.length)h+=`<div class="nd-empty">Nothing needed this day.</div>`;
    const W=[38,null,130,280];
    const scOn=n=>scenesOf(n).filter(x=>+dayOf(dayBoard(),x)===d);
    const G=dayGroups(d,N,I);
    for(const [dp,R] of G){if(!R.length)continue;
      h+=grp('y:'+dayBy+dp,dp,R.length,tbl(W,['','Item','Scenes','Brings it'],R.map(n=>{const sc=scenesOf(n).filter(x=>+dayOf(dayBoard(),x)===d);const s=st(n);const hot=isoOf(d)&&isoOf(d)<=addD(t,1);
        return `<tr><td style="padding-right:0"><input type="checkbox" class="nd-ck" aria-label="Ready" ${(n.ready||{})[d]?'checked':''} ${ed?'':'disabled'} onchange="GroveNeeds.ready('${n.id}',${d},this.checked)"></td><td class="r" style="cursor:pointer" onclick="GroveNeeds.pick('${n.id}')">${nm(n)}${s<4?`<span class="nd-tg${hot?'':' a'}">${LAD[n.src||'buy'][s-1].toUpperCase()}</span>`:''}</td><td>${sc.length?'Sc '+e(sc.join(', ')):''}</td><td>${e(who(n.brings||n.own))}</td></tr>`}).join('')),'',true)}
    const last=N.filter(n=>returns(n)&&daysOf(n).slice(-1)[0]===d);
    if(last.length)h+=grp('y:last','Last day on set',last.length,tbl(W,['','Item','Return by','Who returns'],last.map(n=>`<tr><td></td><td>${nm(n)}</td><td>${e(md(n.ret))}</td><td>${e(who(n.retWho||n.own))}</td></tr>`).join('')),'',false);
    return h+'</div>'}
  // the Set Needs print: which days, everyone or one person (their list groups by where they're getting it), grouped as on the page
  let pDays=null,pWho='',prOpen=false;
  const prOn=()=>{const ks=dayKeys();const L=(pDays||[]).filter(d=>ks.includes(d));return L.length?L:[curDay()].filter(Boolean)};
  const bringer=n=>n.brings||n.own||'',taker=n=>n.retWho||n.own||n.brings||'';
  function printOpts(){const ks=dayKeys(),on=prOn();const W=[...new Set(needs().filter(n=>!n.cut&&sees(n)).map(bringer))].filter(Boolean).sort((a,b)=>who(a).localeCompare(who(b)));if(pWho&&!W.includes(pWho))pWho='';
    return `<div class="nd-po"><label>For <select aria-label="Print for" onchange="GroveNeeds.prWho(this.value)"><option value="">Everyone</option>${W.map(w=>`<option value="${w}" ${w===pWho?'selected':''}>${e(who(w))}</option>`).join('')}</select></label>
      <span class="d">Days ${ks.map(d=>`<button type="button" class="${on.includes(d)?'on':''}" aria-pressed="${on.includes(d)}" aria-label="Print Day ${d}" onclick="GroveNeeds.prDay(${d})">${d}</button>`).join('')}<button type="button" class="${on.length===ks.length?'on':''}" aria-pressed="${on.length===ks.length}" onclick="GroveNeeds.prDay('all')">All</button></span>${GroveHouse.toggles()}<button class="nd-btn o" onclick="GroveNeeds.printDay()">Print</button></div>`}
  const where=n=>String(n.from||'').trim()||{owned:'Already Have',buy:'To Buy',borrow:'To Borrow',rent:'To Rent',bar:'To Buy And Return'}[n.src||'buy'];
  const info=w=>{const v=GroveHouse.vendor(w);if(v)return [v.addr,v.phone].filter(Boolean).join(' · ');const o=(typeof LOCS!=='undefined'&&LOCS[w])||null;if(!o)return '';const ow=window.GroveOwner?GroveOwner.of(o):{};return [o.address,ow.n,ow.p].filter(Boolean).join(' · ')};
  // To Do and Returns print for everyone (the master list) or for one person
  const pF={todo:'',ret:''};let pBox='';
  const pBtn=k=>`<button class="nd-btn" aria-expanded="${pBox===k}" onclick="GroveNeeds.pBox('${k}')">Print ${pBox===k?'▴':'▾'}</button>`;
  function pForm(k){if(pBox!==k)return '';const L=k==='todo'?doing().map(x=>x.who):outNow().map(x=>x.who);const W=[...new Set(L)].filter(w=>w&&who(w)).sort((a,b)=>who(a).localeCompare(who(b)));if(pF[k]&&!W.includes(pF[k]))pF[k]='';
    return `<div class="nd-po"><label>For <select aria-label="Print for" onchange="GroveNeeds.pFor('${k}',this.value)"><option value="">Everyone</option>${W.map(w=>`<option value="${w}" ${w===pF[k]?'selected':''}>${e(who(w))}</option>`).join('')}</select></label>${GroveHouse.toggles()}<button class="nd-btn o" onclick="GroveNeeds.pGo('${k}')">Print</button></div>`}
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
    const line=(x,d)=>({q:x.n.q??1,n:x.n.n||'Untitled',sc:scT(x.n,d).join(', '),who:me?(x.D.length>1&&!every(x)&&x.D.some(y=>y!==d)?`Also Day ${runs(x.D.filter(y=>y!==d))}`:''):who(bringer(x.n))});
    const groups=(R,d)=>{const m=new Map(),put=(k,x)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(x)};
      if(me)R.forEach(x=>put(where(x.n),x));
      else if(dayBy==='By scene'){const o=(d?[d]:ks).flatMap(y=>dayInfo(y).scs.map(String));o.forEach(s=>R.forEach(x=>{if(scT(x.n,d).map(String)[0]===s)put('Scene '+s,x)}));R.forEach(x=>{if(!scT(x.n,d).length)put('All Day',x)})}
      else if(dayBy==='By person')R.slice().sort((a,b)=>(who(bringer(a.n))||'~').localeCompare(who(bringer(b.n))||'~')).forEach(x=>put(who(bringer(x.n))||'No One Yet',x));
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
      if(s<3)out.push({n,when:n.by||firstIso(n),verb:src==='rent'?'Book':src==='borrow'?(s===1?'Ask for':'Confirm'):src==='owned'?'Find':'Order',who:n.own,to:3,btn:LAD[src][2],where:n.from||''});
      else if(s===3)out.push({n,when:n.pu||firstIso(n),verb:src==='rent'?'Pick up':src==='borrow'?'Collect':'Get',who:n.brings||n.own,to:4,btn:LAD[src][3],where:n.from||''});
      else if(s===4&&returns(n))out.push({n,when:n.ret||(lastIso(n)?addD(lastIso(n),1):''),verb:src==='borrow'?'Give back':'Return',who:n.retWho||n.own,to:5,btn:LAD[src][4],where:n.from||'',back:1})}
    const c=cfg();if(isNYU()&&c.school&&(c.school.items||[]).length&&!myLead()){const sc=c.school;if(!sc.got)out.push({school:'got',when:sc.out||'',verb:'Pick up',label:'school gear',who:sc.who||'',btn:'Picked up',where:'NYU Production Center'});
      else if(!sc.ret)out.push({school:'ret',when:sc.back||'',verb:'Return',label:'school gear',who:sc.who||'',btn:'Returned',where:'NYU Production Center',back:1})}
    return out.sort((a,b)=>(a.when||'9999').localeCompare(b.when||'9999'))}
  function todoHTML(){const T=tasks(),t=today(),ed=canEdit();const ks=dayKeys();const wrap=ks.length?isoOf(ks[ks.length-1]):'';
    const late=x=>x.when&&x.when<t;
    let h=`<div class="nd-top"><h1>To Do</h1><div class="nd-seg" role="group"><button type="button" class="${todoBy==='person'?'on':''}" onclick="GroveNeeds.todoBy('person')">By person</button><button type="button" class="${todoBy==='date'?'on':''}" onclick="GroveNeeds.todoBy('date')">By date</button></div><div class="sp">${pBtn('todo')}</div></div>${pForm('todo')}`;
    h+=`<div class="nd-sum"><span class="bad"><b>${T.filter(late).length}</b>overdue</span><span><b>${T.filter(x=>x.when===t).length}</b>today</span>${wrap?`<span><b>${T.filter(x=>x.when>t&&x.when<=wrap).length}</b>before wrap</span><span><b>${T.filter(x=>x.when>wrap).length}</b>after wrap</span>`:''}</div><div style="display:flex;flex-direction:column;gap:8px">`;
    if(!T.length)return h+`<div class="nd-empty">Nothing to do right now.</div></div>`;
    const row=x=>`<tr><td class="${late(x)?'nd-late':''}"><b>${e(md(x.when))}</b></td><td${x.n?` class="r" style="cursor:pointer" onclick="GroveNeeds.pick('${x.n.id}')"`:''}><b>${x.verb}</b> ${x.n?e(x.n.n)+((+x.n.q||1)>1?` <span class="nd-q">× ${e(x.n.q)}</span>`:''):e(x.label)}</td><td>${e(x.where)}</td>${todoBy==='date'?`<td>${e(who(x.who))}</td>`:''}<td style="text-align:right">${ed?`<button class="nd-btn s${late(x)?' o':''}" onclick="${x.n?`GroveNeeds.set('${x.n.id}','st',${x.to})`:`GroveNeeds.school('${x.school}',true)`}">${e(x.btn)}</button>`:''}</td></tr>`;
    if(todoBy==='date')h+=`<div class="nd-g">${tbl([90,null,260,170,130],['When','Do','Where','Who',''],T.map(row).join(''))}</div>`;
    else{const by=new Map();for(const x of T){const k=x.who||'';if(!by.has(k))by.set(k,[]);by.get(k).push(x)}
      const keys=[...by.keys()].sort((a,b)=>(a===''?-1:b===''?1:by.get(b).length-by.get(a).length));let i=0;
      for(const k of keys){const L=by.get(k);const nl=L.filter(late).length;h+=grp('t:'+k,k?who(k):'No owner',L.length,tbl([90,null,320,130],['When','Do','Where',''],L.map(row).join('')),nl?`<span class="nd-tg" style="margin:0">${nl} OVERDUE</span>`:'',i++<3)}}
    return h+'</div>'}

  // ---------- Returns
  function returnsHTML(){const N=needs().filter(n=>returns(n)&&st(n)>=4&&sees(n)),ed=canEdit(),mon=seeMoney(),em=editMoney();const done=n=>st(n)===5;
    const V=N.filter(n=>retF==='All'||(retF==='Done')===done(n));const c=cfg();const sch=isNYU()&&c.school&&(c.school.items||[]).length&&c.school.got&&!myLead()?c.school:null;
    let rExp=0,rIn=0,cst=0;for(const n of N.filter(n=>n.src==='bar')){const m=mny(n.id),r=refund(n,m)||0;if(refIn(n,m))rIn+=r;else rExp+=r;cst+=after(n,m)||0}
    const D=myLead()?[]:(c.drop||[]).filter(x=>x.out||x.item),dV=D.filter(x=>retF==='All'||(retF==='Done')===!!x.done);
    let h=`<div class="nd-top"><h1>Returns</h1>${seg(['Still out','Done','All'],retF,'retF')}<div class="sp">${pBtn('ret')}</div></div>${pForm('ret')}`;
    h+=`<div class="nd-sum"><span><b>${N.filter(n=>!done(n)).length+(sch&&!sch.ret?1:0)+D.filter(x=>!x.done).length}</b>still out</span>${mon?`<span><b>${money(rExp)}</b>refunds to come</span><span><b>${money(rIn)}</b>refunds in</span><span><b>${money(cst)}</b>cost after returns</span>`:''}</div><div style="display:flex;flex-direction:column;gap:8px">`;
    const W=[null,180,90,140,110,100,80];
    const row=n=>{const m=mny(n.id),r=refund(n,m),k=+n.keep||0;return `<tr><td class="r" style="cursor:pointer" onclick="GroveNeeds.pick('${n.id}')">${nm(n)}${k?`<span class="nd-tg a">KEEPING ${k}</span>`:''}${n.lost?`<span class="nd-tg">${e(String(n.lost).toUpperCase())}</span>`:''}</td><td>${e(n.from||'')}</td><td class="${!done(n)&&n.ret&&n.ret<today()?'nd-late':''}">${e(md(n.ret))}</td><td>${e(who(n.retWho||n.own))}</td>
      <td><input type="checkbox" class="nd-ck" aria-label="Returned" ${done(n)?'checked':''} ${ed?'':'disabled'} onchange="GroveNeeds.set('${n.id}','st',this.checked?5:4)"> ${done(n)?e(md(n.retAt)):''}</td>
      <td class="n">${mon&&n.src==='bar'&&r!=null?`${money(r)} <input type="checkbox" class="nd-ck" aria-label="Refund in" title="Refund in" ${refIn(n,m)?'checked':''} ${em?'':'disabled'} onchange="GroveNeeds.setM('${n.id}','refIn',this.checked?'1':'')">`:''}</td><td class="n">${mon&&n.src==='bar'&&cost(n,m)!=null?`<b>${money(after(n,m))}</b>`:''}</td></tr>`};
    let any=false;for(const [src,title] of [['bar','Buy and Return'],['rent','Rentals'],['borrow','Borrowed']]){const R=V.filter(n=>n.src===src);if(!R.length)continue;any=true;
      h+=grp('r:'+src,title,R.length,tbl(W,['Item','From','Return by','Who returns','Returned'].concat(src==='bar'&&mon?['$Refund','$Cost']:['','']),R.map(row).join('')),'',true)}
    if(sch&&(retF==='All'||(retF==='Done')===!!sch.ret)){any=true;h+=grp('r:school','School Gear',1,tbl(W,['Item','From','Return by','Who returns','Returned','',''],`<tr><td><b>School gear</b></td><td>NYU Production Center</td><td>${e(md(sch.back))}</td><td>${e(who(sch.who))}</td><td><input type="checkbox" class="nd-ck" aria-label="Returned" ${sch.ret?'checked':''} ${ed?'':'disabled'} onchange="GroveNeeds.school('ret',this.checked)"></td><td></td><td></td></tr>`),'',true)}
    if(dV.length){any=true;h+=grp('r:drop','Drop-In',dV.length,tbl(W,['Item','From','Return by','Who returns','Returned','',''],dV.map(x=>`<tr><td><b>${e(x.item||'Drop-in')}</b>${x.for?` · ${e(x.for)}`:''}</td><td>NYU Production Center</td><td class="${!x.done&&x.back&&x.back<today()?'nd-late':''}">${e(md(x.back))}</td><td></td><td><input type="checkbox" class="nd-ck" aria-label="Returned" ${x.done?'checked':''} ${ed?'':'disabled'} onchange="GroveNeeds.drop('${x.id}','done',this.checked)"></td><td></td><td></td></tr>`).join('')),'',true)}
    if(!any)h+=`<div class="nd-empty">${retF==='Done'?'Nothing has gone back yet.':'Nothing is out.'}</div>`;
    return h+'</div>'}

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
  function gearHTML(){const ed=canEdit(),mon=seeMoney(),c=cfg(),nyu=isNYU(),sch=nyu?c.school:null,items=(sch&&sch.items)||[];
    const G=needs().filter(n=>n.gear&&sees(n)&&!gone(n)),SG=seqGear().filter(it=>canDept(itDept(it)));const cover={};
    // BD44: a cut need covers nothing, so its line is short again. A line some need still covers in part says so on that need
    for(const n of needs().filter(n=>n.gear&&!n.cut&&!gone(n))){const x=lineOf(n.gk,SG);if(x)cover[x.id]=n}
    const allShort=SG.map(it=>({it,school:schoolFor(it,c).q})).filter(x=>!cover[x.it.id]&&(+x.it.q||0)-x.school>0);
    // BD46: ignored at one count, back once it's short by more
    const isIgn=x=>gids(x.it).some(g=>{const v=c.gign[g];return v&&(typeof v!=='object'||(+x.it.q||0)-x.school<=(+v.s||0))});const virt=allShort.filter(x=>!isIgn(x)),ign=allShort.filter(isIgn);
    // BD72: short = what the crew needs, less what school gear and needs in hand cover
    const lack=it=>Math.max(0,(+it.q||0)-schoolFor(it,c).q-onLine(it).filter(n=>st(n)>=4).reduce((s,n)=>s+(+n.q||1),0));
    const covered=SG.filter(it=>schoolFor(it,c).q>=(+it.q||0)).length;const short=SG.filter(it=>lack(it)>0&&!ign.some(x=>x.it.id===it.id)).length+G.filter(n=>!n.cut&&st(n)<4&&!lineOf(n.gk,SG)).length;const igD=[];
    const wt=(()=>{if(!items.length)return null;const tot=(sch.tot)||{};let s=0;for(const d of GDEPTS){if(tot[d]!=null){s+=+tot[d];continue}for(const it of items.filter(x=>x.dept===d))if(it.wt!=null)s+=it.wt*(+it.q||1)}return Math.round(s*100)/100})();
    const cap=needs().filter(n=>n.dept==='Vehicles'&&!n.cut).reduce((s,n)=>s+(num(n.cap)||0)*(+n.q||1),0);
    let h=`<div class="nd-top"><h1>Gear</h1><div class="sp"><button class="nd-btn" onclick="GroveShell.tool('seq','Equipment')">Equipment</button>${nyu&&ed?`<button class="nd-btn" onclick="GroveNeeds.importSheet()">Import picksheet</button>`:''}${ed?`<button class="nd-btn o" onclick="GroveNeeds.addGear()">+ Gear</button>`:''}</div></div>`;
    h+=`<div class="nd-sum">${SG.length?`<span><b>${SG.length}</b>item${SG.length===1?'':'s'} the crew needs</span>`:''}${nyu&&items.length&&SG.length?`<span><b>${covered}</b>covered by school gear</span>`:''}<span><b>${G.length+virt.length}</b>to source</span><span class="${short?'bad':''}"><b>${short}</b>still short</span>${wt!=null?`<span class="${cap&&wt>cap?'bad':''}"><b>${wt.toLocaleString('en-US')} lbs</b>${cap?`of ${cap.toLocaleString('en-US')} lbs the vehicles hold`:'listed on the school sheets'}</span>`:''}</div><div style="display:flex;flex-direction:column;gap:8px">`;
    const slim=!!(sel&&get(sel));const W=slim?[null,90,200]:mon?[null,90,130,200,180,90]:[null,90,140,200,200];
    const rows=G.map(n=>{const it=lineOf(n.gk,SG);const m=mny(n.id),es=num(m.est);const df=it&&!n.cut?gearDiff(n,it,c):null;if(it&&!n.cut&&!df){const d2=gearDiff(Object.assign({},n,{gig:undefined}),it,c);if(d2)igD.push([n,d2])}return `<tr class="r${sel===n.id?' on':''}${n.cut?' cut':''}" onclick="GroveNeeds.pick('${n.id}')"><td><b>${e(n.n)}</b>${tagH(tags(n))}</td><td>${e(n.q??1)}${it?' of '+e(it.q):''}</td>${slim?'':`<td>${SW[n.src||'rent']}</td>`}<td>${lad(n)}</td>${slim?'':`<td>${e(n.from||'')}</td>${mon?`<td class="n">${es==null?'':money(es)}</td>`:''}`}</tr>`
        +(df?`<tr><td colspan="${W.length}" style="padding-top:0"><span class="nd-tg${df.flag?'':' a'}" style="margin-left:0">${df.d>0?df.d+' MORE':df.want?(-df.d)+' FEWER':'NO LONGER'} NEEDED</span> ${ed?`${df.flag?'':`<button class="nd-btn s o" onclick="GroveNeeds.gearUpd('${n.id}')">${df.want?'Update':'Remove'}</button> `}<button class="nd-btn s" onclick="GroveNeeds.gearKeep('${n.id}')">${df.d>0?'Ignore':'Keep'}</button>`:''}</td></tr>`:'')
        // BD45: the Sequencer Equipment line this need came from was deleted: say so, never drop it silently
        +(n.gk&&!it&&!n.cut?`<tr><td colspan="${W.length}" style="padding-top:0"><span class="nd-tg" style="margin-left:0">ITS EQUIPMENT LINE WAS DELETED</span> ${ed&&canDept(n.dept)?`${st(n)>=3?'':`<button class="nd-btn s o" onclick="GroveNeeds.gearGone('${n.id}',1)">Cut It</button> `}<button class="nd-btn s" onclick="GroveNeeds.gearGone('${n.id}',0)">Keep It</button>`:''}</td></tr>`:'')+(df?'':elRow(n,W.length,ed&&canDept(n.dept)))}).join('')
      +virt.map(x=>`<tr><td><b>${e(x.it.name)}</b></td><td>${(+x.it.q||0)-x.school} of ${e(x.it.q)}</td><td colspan="${W.length-2}" style="text-align:right;white-space:nowrap">${ed?`<button class="nd-btn s o" onclick="GroveNeeds.gearSrc('${x.it.id}')">Source</button> ${items.length?`<button class="nd-btn s" onclick="GroveNeeds.match('${x.it.id}')">Match</button> `:''}<button class="nd-btn s" onclick="GroveNeeds.gearIgn('${x.it.id}')">Ignore</button>`:''}</td></tr>`).join('');
    h+=reviewHTML(true,ed);h+=grp('g:src','To Source',G.length+virt.length,rows?tbl(W,slim?['Item','Short','Status']:['Item','Short','Source','Status','From'].concat(mon?['$Estimate']:[]),rows):`<div style="padding:0 16px 14px">Nothing to source.</div>`,'',true);
    // BD47: an ignored difference waits here too, and can come back
    if(ign.length+igD.length)h+=grp('g:ign','Ignored',ign.length+igD.length,tbl([null,120,120],['Item','Short',''],ign.map(x=>`<tr><td><b>${e(x.it.name)}</b></td><td>${(+x.it.q||0)-x.school} of ${e(x.it.q)}</td><td style="text-align:right">${ed?`<button class="nd-btn s" onclick="GroveNeeds.gearIgn('${x.it.id}',1)">Restore</button>`:''}</td></tr>`).join('')+igD.map(([n,d])=>`<tr><td><b>${e(n.n)}</b></td><td>${d.d>0?d.d+' more':d.want?(-d.d)+' fewer':'No longer'} needed</td><td style="text-align:right">${ed&&canDept(n.dept)?`<button class="nd-btn s" onclick="GroveNeeds.gearKeep('${n.id}',1)">Restore</button>`:''}</td></tr>`).join('')),'',false);
    if(nyu){const ld=window.GroveNYUGear||[];
      if(!items.length)h+=grp('g:school','School Gear','',`<div style="padding:0 16px 14px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">${ed?ld.map(s=>`<button class="nd-btn" onclick="GroveNeeds.loadSchool('${s.id}')">Load ${e(s.name)}</button>`).join(''):'No picksheet loaded yet.'}</div>`,'',true);
      else{const dt=`<label style="display:inline-flex;gap:6px;align-items:center" onclick="event.stopPropagation()">Out <input type="date" class="nd-fld" value="${e(sch.out||'')}" ${ed?'':'disabled'} onchange="GroveNeeds.schoolSet('out',this.value)"></label><label style="display:inline-flex;gap:6px;align-items:center" onclick="event.stopPropagation()">Back <input type="date" class="nd-fld" value="${e(sch.back||'')}" ${ed?'':'disabled'} onchange="GroveNeeds.schoolSet('back',this.value)"></label>`;
        let r='';for(const d of GDEPTS){const L=items.filter(x=>x.dept===d);if(!L.length)continue;r+=`<tr class="dh"><td colspan="3">${e(d)}${(sch.tot||{})[d]!=null?` · ${sch.tot[d]} lbs`:''}</td></tr>`+L.map(it=>`<tr><td>${it.kit&&it.kit.length?`<details class="nd-kit" ${kitOpen.has(it.id)?'open':''} ontoggle="(window.GroveQ||(f=>f()))(()=>GroveNeeds.kitTog('${it.id}',this.open))"><summary><b>${e(it.name)}</b> <span class="nd-q">· kit ▸</span></summary><div>${ed?it.kit.map((k,i)=>`<input class="nd-add" style="border-color:#ece4d6;background:#fff;margin-bottom:3px" value="${e(k)}" aria-label="In the kit" onchange="GroveNeeds.kitSet('${it.id}',${i},this.value)">`).join('')+`<input class="nd-add" placeholder="Add to this kit…" aria-label="Add to this kit" onchange="GroveNeeds.kitSet('${it.id}',${it.kit.length},this.value)">`:it.kit.map(e).join('<br>')}</div></details>`:`<b>${e(it.name)}</b>`}</td><td class="n">${e(it.q)}</td><td class="n">${it.wt!=null?it.wt:''}</td></tr>`).join('')}
        h+=grp('g:school','School Gear',items.reduce((s,x)=>s+(+x.q||0),0),tbl([null,80,90],['Item','$Qty','$Lbs each'],r)+`<div style="padding:10px 16px;display:flex;gap:14px;flex-wrap:wrap;align-items:center;border-top:1px solid #ece4d6"><span>${(sch.sheets||[]).map(s=>e(s[0])+' · '+e(s[1])).join(' &nbsp;|&nbsp; ')}</span><label style="display:inline-flex;gap:6px;align-items:center;margin-left:auto">Picks up and returns ${ed?`<select class="nd-fld" onchange="GroveNeeds.schoolSet('who',this.value)"><option value=""></option>${ppl().map(p=>`<option value="${p.id}" ${p.id===sch.who?'selected':''}>${e(whoLong(p.id))}</option>`).join('')}</select>`:e(who(sch.who))}</label>${ed?`<button class="nd-btn s" onclick="GroveNeeds.unloadSchool(this)">Remove</button>`:''}</div>`,dt,false)}
      const D=c.drop||[];
      h+=grp('g:drop','Drop-In',D.length||'',tbl([null,240,130,190,110,48],['For','Item','Out','Back by','Returned',''],D.map(x=>`<tr><td><input class="nd-add" style="border-color:#c9c0b0;background:#fff" list="ndDropFor" value="${e(x.for||'')}" aria-label="For" ${ed?'':'disabled'} onchange="GroveNeeds.drop('${x.id}','for',this.value)"></td><td><input class="nd-add" style="border-color:#c9c0b0;background:#fff" value="${e(x.item||'')}" aria-label="Item" ${ed?'':'disabled'} onchange="GroveNeeds.drop('${x.id}','item',this.value)"></td><td><input type="date" class="nd-fld" value="${e(x.out||'')}" ${ed?'':'disabled'} onchange="GroveNeeds.drop('${x.id}','out',this.value)"></td><td>${e(md(x.back))}${x.ren?' · renewed':ed&&!x.done?` <button class="nd-btn s" onclick="GroveNeeds.drop('${x.id}','ren',1)">Renew</button>`:''}</td><td><input type="checkbox" class="nd-ck" aria-label="Returned" ${x.done?'checked':''} ${ed?'':'disabled'} onchange="GroveNeeds.drop('${x.id}','done',this.checked)"></td><td>${ed?`<button class="nd-btn s" aria-label="Remove" onclick="GroveNeeds.drop('${x.id}','x',1)">✕</button>`:''}</td></tr>`).join('')
        +(ed?`<tr><td colspan="6" style="padding:4px 8px"><button class="nd-btn s" onclick="GroveNeeds.dropAdd()">+ Drop-in</button></td></tr>`:''))+`<datalist id="ndDropFor">${['Rehearsal','Audition','Scouting','Test shoot','Pick-up','Class exercise'].map(x=>`<option>${x}</option>`).join('')}</datalist>`,'',false)}
    return h+'</div>'}
  // two business days after a drop-in goes out
  function biz2(iso){if(!iso)return '';let d=iso,n=0;while(n<2){d=addD(d,1);const w=new Date(d+'T12:00').getDay();if(w!==0&&w!==6)n++}return d}


  // ---------- the Sequencer's Equipment page: what covers each line, and gear that only lives in Needs
  const SEQDEPT={'Camera':'Camera','Lighting':'Electric','Grip & Electric':'Grip','Sound':'Sound','SFX':'SFX','Video Village':'Video Village'};
  function coverText(it){const c=cfg();const items=(isNYU()&&c.school&&c.school.items)||[];const N=onLine(it);if(!items.length&&!N.length)return '';
    const q=+it.q||0,sf=schoolFor(it,c),sq=Math.min(q,sf.q);const P=[];if(sq)P.push('School '+sq);else if(sf.set&&items.length)P.push('Not school gear');for(const n of N)P.push(`${SW[n.src||'rent']} ${n.q??1} · ${LAD[n.src||'rent'][st(n)-1]}`);
    const left=q-sq-N.reduce((s,n)=>s+(+n.q||1),0);if(left>0)P.push(`<b style="color:#b00012">Short ${left}</b>`);const t=P.join(' · ');return items.length&&canEdit()?`<a style="cursor:pointer;color:inherit" title="Match to school gear" onclick="GroveNeeds.match('${it.id}')">${t||'Match'}</a>`:t}
  function extraGear(dept){const ids=new Set(seqGear().flatMap(gids));return needs().filter(n=>n.gear&&!n.cut&&SEQDEPT[n.dept]===dept&&!(n.gk&&ids.has(n.gk))).map(n=>({name:n.n,q:n.q??1,text:`${SW[n.src||'rent']} · ${LAD[n.src||'rent'][st(n)-1]}`,id:n.id}))}

  function onSet(d){const ids=new Set(seqGear().flatMap(gids));return needs().filter(n=>n.gear&&!n.cut&&!(n.gk&&ids.has(n.gk))&&daysOf(n).includes(+d)).map(n=>({id:n.id,name:n.n,q:+n.q||1,dept:SEQDEPT[n.dept]||'Camera',rent:n.src==='rent',from:String(n.from||'').trim()}))}

  // what the Equipment line needs sourced now vs what this need holds. A drop on something already booked is only flagged.
  function gearDiff(n,it,c){if(onPlan(n)&&!n.sp.ad)return null;/* the plan says how many */const want=Math.max(0,(+it.q||0)-schoolFor(it,c).q-onLine(it).filter(x=>x.id!==n.id).reduce((s,x)=>s+(+x.q||1),0)),have=+n.q||1;if(want===have||n.gig===want)return null;return {want,d:want-have,flag:want<have&&st(n)>=3}}
  // pick which school item (or line inside a kit) covers an Equipment line
  let mq='';
  function matchHTML(gid){const c=cfg();const it=seqGear().find(x=>x.id===gid);if(!it)return '';const items=(c.school&&c.school.items)||[];const cur=gl(c,it);const f=t=>!mq||String(t).toLowerCase().includes(mq.toLowerCase());
    const opt=(v,label,sub)=>`<button type="button" class="nd-btn" style="display:block;width:100%;text-align:left;margin-top:-1.5px;${sub?'padding-left:28px;font-weight:400;':''}${cur===v?'background:#111;color:#fff;':''}" onclick="GroveNeeds.matchSet('${gid}','${v}')">${label}</button>`;
    let h='';for(const d of GDEPTS){let b='';for(const x of items.filter(z=>z.dept===d)){const kids=(x.kit||[]).map((k,i)=>[k,i]).filter(([k])=>f(k));if(!f(x.name)&&!kids.length)continue;b+=opt(x.id,`${e(x.name)} × ${e(x.q)}`);for(const [k,i] of kids)b+=opt(x.id+'#'+i,e(k),1)}if(b)h+=`<h3 style="margin:12px 0 6px;font-size:11px;letter-spacing:.06em">${e(d).toUpperCase()}</h3>${b}`}
    return `<h2>${e(it.name)} × ${e(it.q)}</h2><input type="search" id="ndMq" placeholder="Search" aria-label="Search school gear" value="${e(mq)}" oninput="GroveNeeds.matchQ('${gid}',this.value)" style="width:100%;box-sizing:border-box;font:inherit;border:1.5px solid #c9c0b0;padding:7px 9px;margin:8px 0">
      <div style="max-height:52vh;overflow:auto;padding-top:1.5px">${opt('','Match by name')}${opt('none','Not school gear')}${h}</div><div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn" onclick="closeModal()">Close</button></div>`}
  function match(gid){mq='';modal(matchHTML(gid))}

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
      pending={s,si,neu};const li=(t,L,fn)=>L.length?`<h3 style="margin:12px 0 4px">${t}</h3>${L.map(x=>`<div>${fn(x)}</div>`).join('')}`:'';
      modal(`<h2>${e(s.title||f.name)}</h2><div style="font-size:13px;max-height:60vh;overflow:auto">${s.date?`<div>Dated ${e(s.date)}</div>`:''}
        ${si>=0?(add.length||rem.length||chg.length||renL.length?li('Added',add,x=>`<b>${e(x.name)}</b> × ${x.q}`)+li('Removed',rem,x=>`<b>${e(x.name)}</b> × ${x.q}`)+li('Renamed',renL,([a,b])=>`<b>${e(a.name)}</b> → <b>${e(b.name)}</b>${+a.q!==+b.q?` · ${a.q} → ${b.q}`:''}`)+li('Changed',chg,([a,b])=>`<b>${e(b.name)}</b> ${a.q} → ${b.q}${(a.wt??null)!==(b.wt??null)?` · ${a.wt??'—'} → ${b.wt??'—'} lbs`:''}`):'<div style="margin-top:10px">Same as the sheet already loaded.</div>')+li('Kit contents you edited stay',old.filter(x=>x.ke&&B.has(x.dept+'|'+gkey(x.name))),x=>`<b>${e(x.name)}</b>`)
          :Object.entries(s.depts).map(([d,L])=>`<h3 style="margin:12px 0 4px">${e(d)}${s.tot[d]!=null?` · ${s.tot[d]} lbs`:''}</h3>${L.map(x=>`<div><b>${e(x.name)}</b> × ${x.q}${x.wt!=null?` · ${x.wt} lbs`:''}${x.kit?`<div style="padding-left:14px">${x.kit.map(e).join('<br>')}</div>`:''}</div>`).join('')}`).join('')}</div>
        <div style="display:flex;gap:8px;margin-top:14px"><button class="btn or" onclick="GroveNeeds.importGo()">${si>=0?'Replace this sheet':'Add to School Gear'}</button><button class="btn" onclick="closeModal()">Cancel</button></div>`)}}
  function importGo(){if(!pending||!canEdit())return;const {s,si,neu}=pending;pending=null;closeModal();const c=cfg();const sch=c.school=c.school||{sheets:[],tot:{},items:[],out:'',back:'',who:'',got:'',ret:''};sch.sheets=sch.sheets||[];sch.tot=sch.tot||{};
    let k=si;const was=new Map();if(k<0){k=sch.sheets.length;sch.sheets.push([s.title,s.date])}else{sch.sheets[k]=[s.title,s.date];for(const x of (sch.items||[]).filter(x=>x.sh===k))was.set(x.dept+'|'+gkey(x.name),x);sch.items=(sch.items||[]).filter(x=>x.sh!==k)}
    const RP=renPairs([...was.values()],neu);
    sch.items=(sch.items||[]).concat(neu.map(x=>{const o=was.get(x.dept+'|'+gkey(x.name))||RP.get(x);return Object.assign({id:o?o.id:nid(),sh:k},x,o&&o.ke?{kit:o.kit,ke:true}:{})}));Object.assign(sch.tot,s.tot);putCfg(c);open.set('g:school',true);toast('School gear updated');render()}
  // ---------- changes
  function set(id,f,v){const n=get(id);if(!n||!canEdit()||!sees(n))return;const was=st(n),w0=Object.assign({},n);
    // BD66: a cut need comes back only with Uncut
    if(f==='st'&&n.cut)return;
    if(f==='q'||f==='keep'){v=Math.max(0,Math.round(+v||0));if(f==='q'&&!v)v=1}
    if(f==='cap'){v=num(v);if(v==null)v=''}
    if(f==='st'){v=Math.max(1,Math.min(5,+v||1));if(v===5&&BACK(n.src))n.retAt=today();if(v<5)delete n.retAt}
    if(f==='cut')v=v===true||v==='true';
    if(f==='n'){v=String(v).trim();if(!v)return}
    // typed scenes or days take over from an element the script no longer has
    if((f==='sc'||f==='days')&&n.el&&typeof EL!=='undefined'&&!EL[n.el]){delete n.el;delete n.elq}
    // changed here: it no longer goes by itself, and a count typed here no longer follows the plan
    if(n.sp&&f!=='st')n.sp=Object.assign({},n.sp,{ed:1},f==='q'?{tq:1}:{});
    if(f==='st'&&n.sp&&v>=3&&was<3){n.sp=Object.assign({},n.sp,{bk:Date.now()});delete n.sp.ok;delete n.sp.gone}
    n[f]=v;if(f==='src'&&v==='owned'&&st(n)<4)n.st=4;
    put(n);
    // reaching Ordered or Booked posts it; so does a changed source, or coming back from Cut, when it's already past that
    if(['st','src','cut','q','n','from','dept','pu','sc','days'].includes(f))sync(id,(f==='st'&&was<3&&st(n)>=3)||(f==='src'&&w0.src!==n.src&&st(n)>=3)||(f==='cut'&&!!w0.cut!==!!n.cut&&st(n)>=3&&!mny(id).free));
    render()}
  function setM(id,f,v){if(!editMoney())return;const n=get(id);if(!n)return;const m=Object.assign({},mny(id));
    if(f==='paid'){payIt(id,num(v));render();return}
    if(f==='refIn'){refSet(id,!!v);return}
    if(f==='est'){const x=num(v);if(x==null)delete m.est;else m.est=x}else m[f]=String(v).trim();
    putM(id,m);
    if(f==='card'){const r=exOf(id,m);if(r&&r.card!==m.card)GroveBBX.setField(r.id,'card',m.card)}
    // a price typed after it was ordered posts it, unless its entry was deleted by hand
    sync(id,f==='est'&&!m.ex&&!m.vp&&!m.free);render()}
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
  function purge(id){const h=H();if(!h)return;const n=get(id);const m=Object.assign({},(h.sens&&h.sens(id))||{});h.remove(id);
    const c=cfg();let ch=0;if(n&&n.sp&&!n.sp.gone&&st(n)<3){c.spno=Object.assign({},c.spno,{[n.sp.k]:1});ch++}/* deleted here: the plan doesn't bring it back */const strip=o=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){if(o[k]===id||k===id){delete o[k];ch++}else if(Array.isArray(o[k])){const L=o[k].filter(x=>x!==id);if(L.length!==o[k].length){o[k]=L;ch++}}else if(o[k]&&typeof o[k]==='object')strip(o[k])}};strip(c);if(ch)putCfg(c);
    if(window.GroveLinks){GroveLinks.budgetDrop(r=>r.nd===id);{const x=exOf(id,m),v=vpOf(id,m),r=refOf(id,m,n);if(x||v||r)GroveLinks.ledgerDrop([x&&x.id,r&&r.id],[v&&v.id])}}
    if(Object.keys(m).length&&editMoney())h.sensPut(id,'money',{});
    return n}
  function add(dept,name,extra){if(!canEdit()||!canDept(dept))return null;const id='nd~'+nid();const n=Object.assign({id,n:String(name||'').trim()||'New need',q:1,dept,src:'buy',st:1,own:leadOf(dept),at:Date.now()},extra||{});put(n);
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
    for(const k in W){const w=W[k],dept=w.ex?'Expendables':'Lighting';if(!canDept(dept))continue;const L=by[k]||[],bk=L.filter(n=>!n.cut&&st(n)>=3),it=w.ex?null:line(w);let open=L.find(n=>!n.cut&&st(n)<3);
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
    for(const n of needs()){if(!n.gear||n.cut)continue;const s=n.src==='owned'?'own':st(n)>=3?'booked':'';if(s)it.push({id:n.id,n:(n.sp&&n.sp.n)||n.n,q:+n.q||1,d:n.dept,s})}
    if(!it.length)return null;const known=sc&&(window.GroveNYUGear||[]).find(x=>x.id===sc.id);return {n:known?known.name:((sc&&sc.sheets)||[]).map(x=>x[0]).filter(Boolean).join(' + '),it}}

  // ---------- budget: what's waiting in Incoming
  const sig=(n,m)=>[m.acct||acctFor(n),n.n,n.q??1,budAmt(n,m),n.cut?1:0].join('|');
  function incFacts(){if(!seeMoney())return [];const out=[];for(const n of needs()){const m=mny(n.id);const s=sig(n,m);if(s===m.bud||s===m.den)continue;if(!m.bud&&n.cut)continue;out.push({n,m,s,from:m.bud?m.bud.split('|')[0]:''})}return out}
  function incHTML(ed){const F=incFacts();if(!F.length)return '';
    return `<div class="bb-card" style="overflow:visible"><table class="bb-t"><thead><tr>${['From','Need','Account','Was → Now',''].map(c=>`<th style="background:${GroveBB.theme()}">${c}</th>`).join('')}</tr></thead><tbody>${F.map(({n,m,from})=>{const a=m.acct||acctFor(n);const now=n.cut?'Cut':budAmt(n,m)===''?'Unpriced':money(budAmt(n,m));const mv=from&&from!==a?e(GroveBB.acctText(from)||from)+' → ':'';const was=m.bud?(x=>{const c=x[x.length-1],v=x[x.length-2];return c==='1'?'Cut':v===''?'Unpriced':money(+v)})(m.bud.split('|')):'—';
      return `<tr><td style="font-weight:900">Set Needs</td><td>${e(n.n)}${(+n.q||1)>1?' × '+e(n.q):''} · ${e(n.dept)}</td><td>${mv}${mv?'<b>':''}${e(GroveBB.acctText(a)||a)}${mv?'</b>':''}</td><td>${was} → <b>${now}</b></td><td style="text-align:right;white-space:nowrap">${ed?`<button class="bb-btn s o" onclick="GroveNeeds.incAcc('${n.id}')">Accept</button> <button class="bb-btn s" onclick="GroveNeeds.incDeny('${n.id}')">Deny</button> `:''}<button class="bb-btn s" onclick="GroveShell.tool('needs');GroveNeeds.pick('${n.id}')">Review</button></td></tr>`}).join('')}</tbody></table></div>`}
  // accept: the need becomes (or updates) an item behind one "Set Needs" line in its account; she breaks out / folds back by hand
  function incAcc(id){const f=incFacts().find(x=>x.n.id===id);if(!f)return;const {n,m,s}=f;const a=m.acct||acctFor(n);const r=budAmt(n,m);const d=label(n);let ok=false;
    // the account changed (or Buy and Rent switched): the item leaves the old account's Set Needs line for the new one's, in one step
    GroveBB.mutL(L=>{GroveBB.putRow(L,z=>z.nd===id,a,{d,a:1,x:1,r},(M,z)=>{const R=M.A[a]=M.A[a]||[];let y=R.find(q=>q.ndl===n.dept);if(!y){y={id:nid(),k:'line',d:n.dept+' · Set Needs',a:'',u:'',x:1,r:'',ndl:n.dept,sub:[]};R.push(y)}(y.sub=y.sub||[]).push(Object.assign({u:'',nd:id},z))});ok=true},1);
    if(ok){const m2=Object.assign({},m,{bud:s});delete m2.den;putM(id,m2);GroveBB.render2()}}
  function incDeny(id){const f=incFacts().find(x=>x.n.id===id);if(!f)return;putM(id,Object.assign({},f.m,{den:f.s}));GroveBB.render2()}

  // ---------- pages
  const PAGES={'Needs':needsHTML,'By Day':byDayHTML,'To Do':todoHTML,'Returns':returnsHTML,'Gear':gearHTML};
  {const _r=render;render=function(){_r();if(typeof PROD==='undefined'||!PROD||GroveBoard.tool()!=='needs')return;const fn=PAGES[page];if(!fn)return;addCss();const h0=H();
    if(h0&&h0.sensCan('money','v')&&!h0._sensOn.money){h0.sensLoad('money').then(()=>render())}
    main.innerHTML=`<div class="nd">${fn()}</div>`;const pp=document.getElementById('pp');const ph=sel&&get(sel)?panelHTML(sel):'';
    if(ph){panel.classList.add('open');pp.innerHTML=ph}else{sel=null;panel.classList.remove('open');pp.innerHTML=''}}}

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
  if(window.GroveGo&&GroveGo.view)GroveGo.view('needs','needs',()=>({pDays,pWho}),o=>{({pDays=pDays,pWho=pWho}=o)});
  window.GroveNeeds={fromPlans,planKeep,pk,gearDays:id=>gearDays(get(id)),
    paidOf:id=>paidOf(id),onSet,sync,vendPay(id){vendPay(id);render()},
    // for the ledger (BD52): when a need's purchase goes back and whether it has; setting that sets the need
    backOf(id){const n=get(id);if(!n)return null;const r=returns(n);return {by:r?n.ret||retAuto(n):'',done:r&&st(n)===5}},
    back(id,on){const n=get(id);if(n&&!n.cut&&returns(n))set(id,'st',on?5:4)},keepAll(id){const n=get(id);if(n)set(id,'keep',+n.q||1)},
    elTake(id,yes){const n=get(id);if(!n||!canEdit()||!sees(n))return;const x=elDiff(n);if(!x)return;if(x.gone){if(yes&&!x.flag)n.cut=true;else if(!yes){delete n.el;delete n.elq}}else{n.elq=x.q;if(yes&&!x.flag)n.q=x.q}put(n);sync(id);render()},
    // fit against the Brief's requirements for this thing: answered once here, read by every option
    fit(id,key,v){const n=get(id);if(!n||!canEdit()||!sees(n))return;n.fit=Object.assign({},n.fit||{});if(v)n.fit[key]=v;else delete n.fit[key];put(n);render()},
    wrapFacts,returnsLog,
    filt(v){filt=v;render()},search(v){q=v;GroveKeep.calm('.nd-top input[type=search]',render)},
    tog(k,on){open.set(k,!!on)},
    pick(id){sel=id;render()},set,setM,add,expense,
    dup(id){const n=get(id);if(!n||!canEdit()||!sees(n))return;const c=Object.assign({},n,{id:'nd~'+nid(),at:Date.now(),st:1,ready:{}});delete c.retAt;delete c.gk;delete c.sp;put(c);sel=c.id;render()},
    // K46 / K47: move a need up or down among its department's needs (order is when it was added); send it to the Budget
    mv(id,dir){const n=get(id);if(!n||!canEdit())return false;const R=needs().filter(z=>z.dept===n.dept&&!!z.gear===!!n.gear);const i=R.findIndex(z=>z.id===id);if(!R[i+dir])return false;
      // keep the same "added" times, handed out again in the new order (equal times get a millisecond apart so the order holds)
      const T=R.map(z=>z.at||0);for(let k=1;k<T.length;k++)if(T[k]<=T[k-1])T[k]=T[k-1]+1;const L=R.slice();[L[i],L[i+dir]]=[L[i+dir],L[i]];
      L.forEach((z,k)=>{if((z.at||0)!==T[k])put(Object.assign({},z,{at:T[k]}))});render();return true},
    send(id){if(!seeMoney()){toast('Only people who see money can send a need to the Budget');return false}const f=incFacts().find(z=>z.n.id===id);if(!f){toast('Already in the Budget as it is');return false}incAcc(id);render();toast('Sent to the Budget');return true},
    rm(id){const h=H();if(!h||!canEdit())return false;purge(id);if(sel===id)sel=null;render();return true},
    del(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Delete? Click again';return}const h=H();if(h&&canEdit()){purge(id);sel=null;render()}},
    purge,
    lead(d,v){const c=cfg();c.lead[d]=v?[v]:[];putCfg(c);render()},
    sdAdd(el){const x=EL[el];if(!x||!canEdit())return;const [d,g]=sdDept(x)||[];if(!d||!canDept(d))return;add(d,x.name,g?{q:x.qty||1,el,gear:true,src:'rent'}:{q:x.qty||1,el});if(typeof saveSoon==='function')saveSoon()},
    sdAll(){for(const x of sugg())if(canDept((sdDept(x)||[])[0]))GroveNeeds.sdAdd(x.id)},
    sdIgn(el){const c=cfg();c.ign[el]=1;putCfg(c);render()},
    day(d){day=d;render()},dayBy(v){dayBy=v;render()},async ready(id,d,on){let n=get(id);if(!n||!canEdit())return;
      // BD78: ready means it's here
      if(on&&!n.cut&&st(n)<4){const w=LAD[n.src||'buy'][3];const a=await GroveAsk.pick(`Move to ${w.replace(/(^| )(\w)/g,(m,p,c)=>p+c.toUpperCase())}?`,`${n.n} is ${LAD[n.src||'buy'][st(n)-1]}.`,[['y','Move It'],['n','Not Yet']]);if(a!=='y'||!get(id)){render();return}set(id,'st',4);n=get(id)}
      n.ready=Object.assign({},n.ready||{});if(on)n.ready[d]=true;else delete n.ready[d];put(n);render()},
    printDay(){return GroveHouse.loadDir().then(()=>GrovePrint.print(printSrc))},prOpen(){prOpen=!prOpen;render()},pBox(k){pBox=pBox===k?'':k;render()},pFor(k,v){pF[k]=v;render()},pGo(k){return GroveHouse.loadDir().then(()=>GrovePrint.print(k==='todo'?todoSrc:retSrc))},_todo:doing,_out:outNow,prWho(v){pWho=v;render()},
    prDay(d){const ks=dayKeys();let L=prOn();if(d==='all')L=L.length===ks.length?[]:ks.slice();else L=L.includes(d)?(L.length>1?L.filter(x=>x!==d):L):L.concat(d).sort((a,b)=>a-b);pDays=L;render()},
    todoBy(v){todoBy=v;render()},retF(v){retF=v;render()},
    school(f,on){const c=cfg();if(!c.school)return;c.school[f]=on?today():'';putCfg(c);render()},schoolSet(f,v){const c=cfg();if(!c.school)return;c.school[f]=v;putCfg(c);render()},
    loadSchool(id){const s=(window.GroveNYUGear||[]).find(x=>x.id===id);if(!s||!canEdit())return;const c=cfg();const items=[];for(const d in s.depts)for(const it of s.depts[d])items.push(Object.assign({id:nid(),dept:d},it));
      c.school={id:s.id,sheets:s.sheets.map(x=>x.slice()),tot:s.tot,items,out:'',back:'',who:'',got:'',ret:''};putCfg(c);open.set('g:school',true);render()},
    unloadSchool(btn){if(!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove the school gear? Click again';return}const c=cfg();delete c.school;putCfg(c);render()},
    addGear(){const L=myLead();const d=!L?'Camera':GDEPTS.find(x=>L.includes(x));if(!d||!canEdit())return;const id=add(d,'',{gear:true,src:'rent'});sel=id;render()},
    gearSrc(gid){const it=seqGear().find(x=>x.id===gid);if(!it||!canEdit()||!canDept(itDept(it)))return;const c=cfg();const sq=schoolFor(it,c).q;const dept=itDept(it);
      const id=add(dept,it.name,{gear:true,src:'rent',gk:gid,q:Math.max(1,(+it.q||1)-sq)});sel=id;render()},
    gearIgn(gid,back){if(!canEdit()||!canDept(itDept(lineOf(gid))))return;const c=cfg();if(back)for(const g of gids(lineOf(gid)||{id:gid}))delete c.gign[g];else{const it=lineOf(gid);c.gign[gid]={s:Math.max(0,(+(it||{}).q||0)-(it?schoolFor(it,c).q:0))}}putCfg(c);render()},
    gearUpd(id){const n=get(id);const it=n&&lineOf(n.gk);if(!it||!canEdit()||!canDept(n.dept))return;const df=gearDiff(n,it,cfg());if(!df||df.flag)return;if(df.want===0)n.cut=true;else n.q=df.want;delete n.gig;put(n);sync(id);render()},
    gearGone(id,cut){const n=get(id);if(!n||!canEdit()||!canDept(n.dept))return;if(cut)n.cut=true;else{n.gkWas=n.gk;delete n.gk}put(n);sync(id);render()},
    gearKeep(id,back){const n=get(id);const it=n&&lineOf(n.gk);if(!it||!canEdit()||!canDept(n.dept))return;if(back){delete n.gig;put(n);render();return}const df=gearDiff(n,it,cfg());if(!df)return;n.gig=df.want;put(n);render()},
    match,matchQ(gid,v){mq=v;const b=document.querySelector('#mdl .mbox');if(b){b.innerHTML=matchHTML(gid);const i=document.getElementById('ndMq');if(i){i.focus();i.setSelectionRange(v.length,v.length)}}},
    matchSet(gid,v){if(!canEdit()||!canDept(itDept(lineOf(gid))))return;const c=cfg();c.glink=c.glink||{};for(const g of gids(lineOf(gid)||{id:gid}))delete c.glink[g];if(v)c.glink[gid]=v;putCfg(c);closeModal();render()},
    kitTog(id,on){on?kitOpen.add(id):kitOpen.delete(id)},
    kitSet(id,i,v){if(!canEdit())return;const c=cfg();const x=c.school&&(c.school.items||[]).find(z=>z.id===id);if(!x)return;x.kit=x.kit||[];v=String(v).trim();if(v){x.kit[i]=v}else{if(i>=x.kit.length)return;x.kit.splice(i,1);const L=c.glink||{};for(const g in L){const [iid,ix]=String(L[g]).split('#');if(iid===id&&ix!=null){if(+ix===i)delete L[g];else if(+ix>i)L[g]=iid+'#'+(+ix-1)}}}x.ke=true;kitOpen.add(id);putCfg(c);render()},
    drop(id,f,v){const c=cfg();const x=(c.drop||[]).find(z=>z.id===id);if(!x)return;if(f==='x')c.drop=c.drop.filter(z=>z.id!==id);else if(f==='ren'){if(x.ren)return;x.ren=true;x.back=biz2(x.back||today())}else{x[f]=v;if(f==='done'){if(v)x.doneAt=today();else delete x.doneAt}if(f==='out'){x.back=biz2(v);x.ren=false}}putCfg(c);render()},
    dropAdd(){const c=cfg();c.drop=(c.drop||[]).concat([{id:nid(),for:'',item:'',out:today(),back:biz2(today()),done:false}]);open.set('g:drop',true);putCfg(c);render()},
    incN(){try{return incFacts().length}catch(x){return 0}},incFacts,incHTML,incAcc,incDeny,renPairs,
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
    seed(h,o){for(const x of o.needs||[]){const d=Object.assign({},x);const id=d.id;const m=d.m;const acc=d.acc;delete d.id;delete d.m;delete d.acc;if(m&&acc)m.bud=[m.acct||acctFor(d),d.n,d.q??1,budAmt(Object.assign({},d,{id}),m),d.cut?1:0].join('|');h.put(id,{t:'nd',ar:'needs',w:['needs'],d});if(m)h.sensPut(id,'money',m)}if(o.cfg)h.put('needs',{t:'needs',ar:'needs',w:['needs'],d:o.cfg})}};
})();
