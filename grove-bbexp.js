/* The Grove · Budget & Books · Expenses (canvas 40, agreed Dec 6): Ledger · Cards · Vendor Payments.
   Receipts and payments post straight to Actual. DPR payments (sens dprpay~D) feed the ledger; their amounts stay the
   DPR's, only the account and card are set here. Money lives in sensitive records (k 'money'):
     bbx   cards, expenses, vendor payments, the account/card picked for each DPR payment, checks marked fine
   Also the shared pieces the other Budget & Books parts use (sections, sub-tabs, money in parentheses). */
(function(){
  'use strict';
  const B=()=>window.GroveBB;const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>B().e(t),money=n=>B().money(n),num=v=>B().num(v);
  const clone=o=>JSON.parse(JSON.stringify(o));
  const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const D=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const md=s=>{const d=D(s);return d?`${MON[d.getMonth()]} ${d.getDate()}`:''};
  const wmd=s=>{const d=D(s);return d?`${WD[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`:''};
  const today=()=>iso(new Date());
  const sm=n=>(n<0?'−':'')+money(Math.abs(n));                 // −$86.40
  const par=n=>Math.round(n*100)===0?money(0):n<0?`(${money(-n)})`:money(n);   // ($120.43)
  const TC={'DEPOSIT':'#3c4650','OWED':'#b00012','REIMBURSED':'#1f6b2a','RETURN':'#3c4650','DUPLICATE?':'#b00012','NO RECEIPT':'#b00012','PRODUCTION':'#3c4650','PERSONAL':'#3c4650','PETTY CASH':'#3c4650','DPR':'#3c4650','DUE':'#b00012','REFUNDABLE':'#1f6b2a','OVER':'#b00012','ALLOW':'#3c4650','LOCKED':'#3c4650','PAID':'#1f6b2a','NO ACCOUNT':'#b00012','RECEIPT IN':'#1f6b2a','RECEIPT MISSING':'#b00012','RETURN BY':'#b00012','RECURRING':'#3c4650','MILEAGE':'#3c4650','NOT ENTERED':'#b00012','MATCHED':'#1f6b2a','TERMS?':'#b00012'};
  const tag=t=>`<span class="bb-tag" style="background:${TC[t]||'#3c4650'}">${e(t)}</span>`;

  // ---------- shared look for the money parts
  const css=`
.bb-seg{display:inline-flex}.bb-seg button{font:700 12.5px Lato,sans-serif;padding:6px 13px;background:#fff;color:#111;border:1.5px solid #111;margin-left:-1.5px;cursor:pointer;white-space:nowrap}
.bb-seg button:first-child{margin-left:0}.bb-seg button.on{background:#111;color:#fff;font-weight:900}
.bb-sec{background:#fff;border:1px solid #ddd6c9}.bb-sec>summary{list-style:none;cursor:pointer;display:flex;gap:10px;align-items:baseline;padding:11px 14px}.bb-sec>summary::-webkit-details-marker{display:none}
.bb-sec>summary .car{width:12px;font-weight:900}.bb-sec>summary b.t{font:600 19px "EB Garamond",serif}.bb-sec>summary .cn{font-weight:700;white-space:nowrap}
.bb-ci[type=date]{width:100%}.bb-ci[type=date]::-webkit-calendar-picker-indicator{opacity:0;cursor:pointer}.bb-ci[type=date]:hover::-webkit-calendar-picker-indicator,.bb-ci[type=date]:focus::-webkit-calendar-picker-indicator{opacity:1}.bb-sec>summary .r{margin-left:auto;display:flex;gap:8px;align-items:center}
.bb-sec .bb-t th{position:sticky;top:0;z-index:1}
.bb-chk{display:flex;gap:10px;align-items:center;padding:9px 14px;border-top:1px solid #ece4d6;flex-wrap:wrap}.bb-chk .w{font-weight:900}.bb-chk .r{margin-left:auto;display:flex;gap:8px}
.bb-sel{font:inherit;color:#111;background:transparent;border:1px solid transparent;padding:2px 2px;max-width:100%}.bb-sel:hover{border-color:#b9b0a0;background:#fff}.bb-sel:focus{outline:0;border-color:#bd5103;background:#fff}
.bb-rc{border:0;background:none;cursor:pointer;padding:0 4px;line-height:0}
.bb-neg{color:#1f6b2a}.bb-bad{color:#b00012;font-weight:900}
.bb-t tr.bb-sub td{font-weight:900;background:#faf3e6}
.bb-t td.mono{font-variant-numeric:tabular-nums}`;
  function addCss(){if(document.getElementById('bbxCss'))return;const s=document.createElement('style');s.id='bbxCss';s.textContent=css;document.head.appendChild(s)}
  const seg=(opts,cur,fn)=>`<span class="bb-seg">${opts.map(o=>{const [k,l]=Array.isArray(o)?o:[o,o];return `<button class="${k===cur?'on':''}" onclick="${fn}('${k}')">${e(l)}</button>`}).join('')}</span>`;
  // a collapsible section; open state kept per production
  function sec(id,title,count,body,right,dflt){const b=B().BB();const o=(b.secs||{})[id];const open=o==null?dflt!==false:o;
    return `<details class="bb-sec" ${open?'open':''} ontoggle="(window.GroveQ||(f=>f()))(()=>GroveBBX.secOpen('${id}',this.open,${dflt!==false}))"><summary><span class="car">${open?'▾':'▸'}</span><b class="t">${title}</b><span class="cn">${count||''}</span>${right?`<span class="r" onclick="event.stopPropagation()">${right}</span>`:''}</summary>${body}</details>`}
  const stat=(l,v,cls)=>`<div><span class="bb-lbl">${l}</span><b class="${cls||''}">${v}</b></div>`;

  // ---------- the books' screens (Stage C (5) Part 3): the pieces Expenses, Cost Report, Cash Flow & Financing and Print & Reports share.
  // Their prints are laid out from printHTML() in each file, which the look never touches
  const TCLS={OWED:'r',DUE:'r','RETURN BY':'r','DUPLICATE?':'r','NO RECEIPT':'r','NO ACCOUNT':'r','RECEIPT MISSING':'r','NOT ENTERED':'r','TERMS?':'r',OVER:'r',PAID:'ok',MATCHED:'ok',REIMBURSED:'ok','RECEIPT IN':'ok',PRODUCTION:'k'};
  const tw=t=>String(t).toLowerCase().replace(/(^|[\s·?-])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/(?<=\S )(By|In|Of|The)(?= )/g,m=>m.toLowerCase()).replace(/\bDpr\b/,'DPR');
  const J=v=>e(JSON.stringify(v));
  const ui={tw,
    tg:(t,c,txt)=>`<span class="gz-tag ${c||TCLS[t]||'nc'}">${txt||e(tw(t))}</span>`,
    // a switch: opts [[key, label]], keeps the cursor after a redraw
    sw:(id,opts,cur,fn,lab,cls)=>`<span class="gz-sw ${cls||''}" role="group" aria-label="${e(lab||'')}">${opts.map(o=>{const [k,l]=Array.isArray(o)?o:[o,o];return `<button type="button" data-k="${id}.${e(k)}" aria-pressed="${k===cur}" class="${k===cur?'on':''}" onclick="${fn}(${J(k)})">${e(l)}</button>`}).join('')}</span>`,
    tabs:(id,L,cur,fn)=>`<nav class="gz-tabs" role="tablist">${L.map(p=>`<button type="button" role="tab" data-k="${id}.${e(p)}" aria-selected="${p===cur}" class="${p===cur?'on':''}" onclick="${fn}(${J(p)})">${e(p)}</button>`).join('')}</nav>`,
    isOpen:(id,d)=>{const o=(B().BB().secs||{})[id];return o==null?d!==false:o},
    fold(id,ic,t,ct,body,right,d){const o=ui.isOpen(id,d);return `<div class="bb-card bu-sht" data-sec-id="${id}"><div class="bu-sh ${o?'':'sh'}"><button type="button" class="bu-shb bt" data-k="fd.${id}" aria-expanded="${o}" onclick="GroveBBX.fold('${id}',${!o},${d!==false})"><span class="ar">${o?'▾':'▸'}</span>${ic?B().ico(ic,20):''}<h3>${t}</h3>${ct!==''&&ct!=null?`<span class="ct">${ct}</span>`:''}</button>${right?`<span class="r">${right}</span>`:''}</div>${o?body():''}</div>`},
    sheet:(ic,t,ct,body,right)=>`<div class="bb-card bu-sht"><div class="bu-sh">${ic?B().ico(ic,20):''}<h3>${t}</h3>${ct!==''&&ct!=null?`<span class="ct">${ct}</span>`:''}${right?`<span class="r">${right}</span>`:''}</div>${body}</div>`,
    figs:L=>`<div class="bb-stats bu-figs">${L.filter(Boolean).map(f=>B().fig(...f)).join('')}</div>`,
    // the version a page reads, with its lock: picked here, or only named where another page picks it
    ver(id,fn,lab){const b=B().BB();const v=b.vers.find(x=>x.id===id)||{};const lk=v.locked?B().ico('lock',18):'';return fn?`<span class="bu-ver">${lk}<select class="bb-fld" data-k="bkver" aria-label="${lab||'Version'}" onchange="${fn}(this.value)">${b.vers.map(x=>`<option value="${x.id}" ${x.id===id?'selected':''}>${e(x.name)}${x.locked?' · Locked':''}</option>`).join('')}</select></span>`:`<span class="bu-ver bu-vn">${lk}<b>${e(v.name||'')}${v.locked?' · Locked':''}</b></span>`},
    // a code opens its account, or its category, in the Budget (BD36)
    code(a,cat){return `<button type="button" class="bu-lk bu-cd" data-k="cd.${a}" aria-label="Open ${e(cat?(B().chart()[a]||{}).name||a:B().acctText(a)||a)} in the Budget" onclick="GroveBB.go('Budget','${cat?'cat':'acct'}','${a}')">${a}</button>`},
    dept(a){const i=B().acctInfo(a);return i?i.dept:''},
    // an actual opens the entries behind it (rec 80)
    act(v,ids,label,k){return ids&&ids.length?`<button type="button" class="bu-lk" data-k="ac.${k}" aria-label="Open the ${ids.length} ${ids.length===1?'entry':'entries'} behind ${e(label)}" onclick="GroveBBX.open2(${J(ids)},${J(label)})">${v}</button>`:v},
    info:c=>B().info?B().info('col',c):''};
  // ---------- data
  function X(){const h=H();return Object.assign({cards:[],ex:[],vp:[],dpr:{},ok:{}},clone((h&&h.sens('bbx'))||{}))}
  function mutX(fn,keep){if(!B().canEdit()){toast('You can view expenses, not change them');return}const x=X();if(fn(x)===false)return;H().sensPut('bbx','money',x);keep?0:B().render2()}
  const nid=()=>B().nid();
  // DPR payments → ledger lines (amounts stay the DPR's)
  function dprRows(x){const h=H();const out=[];if(!h)return out;
    for(const [id,r] of h._sens){if(!id.startsWith('dprpay~'))continue;const d=id.slice(7);const day=(typeof DAYS!=='undefined'&&DAYS[d])||{};
      for(const p of ((r.d||{}).rows||[])){const o=x.dpr[p.id]||{};const mile=o.kind==='mile';const a=num(p.amt)!=null?num(p.amt):mile?mileAmt(o.mi,x):null;if(a==null&&!mile&&!x.dpr[p.id])continue;
        out.push({id:'dpr:'+p.id,pid:p.id,dpr:d,dt:day.iso||'',ven:p.to||'',desc:mile&&(!p.what||p.what==='Mileage')?mileDesc(o):(p.what||''),acct:o.acct||'',card:o.card||((x.cards.find(c=>c.kind==='PETTY')||{}).id)||'',amt:o.ret?-Math.abs(a||0):(a||0),
          rc:!!(String(p.rc||'').trim()||o.rc||o.img),rcn:p.rc||'',img:o.img||'',for:o.for||'',retBy:o.retBy||'',retDone:!!o.retDone,ret:!!o.ret,dep:!!o.dep,reimb:!!o.reimb,nd:o.nd||'',tg:[]})}}
    return out}
  // Mileage is not paid by default (gas receipts are): mileage rows made before Dec 7 keep their records but show,
  // and are saved once, as plain purchases. Their amount is fixed at what the rate worked out to.
  const mileDesc=r=>`Mileage · ${r.from||'?'} → ${r.to||'?'} · ${r.mi||0} mi`;
  function mileRate(x){const g=B().G();return +g.MILE||num((x||X()).mrate)||0}
  function mileAmt(mi,x){const m=num(mi);return m==null?0:Math.round(m*mileRate(x)*100)/100}
  // the shoot day a date falls on (purchases made on a shoot day live in that day's DPR payments)
  function shootDay(dt){if(!dt||typeof DAYS==='undefined')return null;for(const k in DAYS)if(DAYS[k].iso===dt)return k;return null}
  // "For": a department or a person → the account it usually buys into (editable on each purchase)
  const DEPT_ACCT={'PRODUCTION':'2130','AD DEPARTMENT':'2130','SCRIPT':'2130','CAMERA':'2613','GRIP':'2815','ELECTRIC':'2713','SOUND':'2910','ART DEPARTMENT':'2212','PROPS':'2506','SET DRESSING':'2414','WARDROBE':'3314','HAIR & MAKEUP':'3410','LOCATIONS':'3534','TRANSPORTATION':'3619','CATERING & CRAFTY':'3207','SET OPERATIONS':'3298','STUNTS':'1620','VFX':'3123','POST':'5124'};
  const DEPTS=Object.keys(DEPT_ACCT);
  // BD58: a Production & Set Needs department in this list's words (entries posted before this read right too)
  const FORMAP={'EXPENDABLES':'ELECTRIC','CRAFT SERVICE & CATERING':'CATERING & CRAFTY','VEHICLES':'TRANSPORTATION','LIGHTING':'ELECTRIC','GRIP & ELECTRIC':'GRIP','SFX':'SET OPERATIONS','VIDEO VILLAGE':'CAMERA'};
  const forOf=d=>{const k=String(d||'').toUpperCase();return FORMAP[k]||(DEPT_ACCT[k]?k:d||'')};
  const title=t=>String(t||'').toLowerCase().replace(/(^|[\s&·])(\w)/g,(m,a,b)=>a+b.toUpperCase());
  function people(){try{return GrovePeople.named().filter(p=>p.kind!=='vendor').map(p=>({id:p.id,name:p.name,dept:((p.roles||[])[0]||{}).dept||'',title:((p.roles||[])[0]||{}).title||(p.kind==='cast'?'Cast':p.role||'')}))}catch(z){return []}}
  function forDept(f){if(!f)return '';if(DEPT_ACCT[f])return f;const p=people().find(z=>z.id===f);return p?p.dept:''}
  function forName(f){if(!f)return '';if(DEPT_ACCT[f])return title(f);const p=people().find(z=>z.id===f);return p?p.name:''}
  function forAcct(f){const d=forDept(f);return DEPT_ACCT[d]||''}
  function forOpts(sel){return `<option value="">For…</option><optgroup label="Department">${DEPTS.map(d=>`<option value="${e(d)}" ${sel===d?'selected':''}>${e(title(d))}</option>`).join('')}</optgroup><optgroup label="Person">${people().map(p=>`<option value="${e(p.id)}" ${sel===p.id?'selected':''}>${e(p.name)}${p.title?' · '+e(p.title):''}</option>`).join('')}</optgroup>`}
  function cardOf(x,id){return x.cards.find(c=>c.id===id)||null}
  const cardName=c=>c?c.name||'Card':'';
  // what was paid. An entry a need made before its receipt is in (est) isn't paid: it's in estimates(), counts as Committed, never as Actual
  function entries(x){return every(x).filter(r=>!r.est)}
  function estimates(x){return every(x).filter(r=>r.est)}
  // BD52: a purchase made for a need goes back when the need does: its Return By and Returned are the need's
  function ofNeed(r){if(r.for&&FORMAP[r.for])r=Object.assign({},r,{for:FORMAP[r.for]});if(!r.nd||r.ret||!window.GroveNeeds)return r;let n=null;try{n=GroveNeeds.backOf(r.nd)}catch(z){}return n?Object.assign({},r,{retBy:n.by,retDone:n.done}):r}
  // lines Wrap's Close-Out writes: a refund or sale counts only while its item is still marked Returned or Sold there (someone who
  // can't edit Budget may change that), and a settled loss has no receipt to ask for (its paper is the Loss & Damage report)
  function wrEnd(){const h=H(),r=h&&h.get('wrap');return r&&r.d?r.d.end||{}:null}
  function ofWrap(L){const E=wrEnd();return L.map(r=>{const w=String(r.wr||'');if(w.startsWith('ld:'))return Object.assign({},r,{nr:!r.rc});if(!E||!w.startsWith('end:'))return r;const v=E[w.slice(4)];
    return v!=='ret'&&v!=='sold'?null:Object.assign({},r,{desc:String(r.desc||'').replace(/ · (sold|returned)$/,v==='sold'?' · sold':' · returned')})}).filter(Boolean)}
  const noRc=r=>!r.rc&&!r.ret&&!r.nr;
  function every(x){x=x||X();return ofWrap(x.ex).map(r=>r.kind==='mile'?Object.assign({},r,{kind:'',amt:num(r.amt)!=null?num(r.amt):mileAmt(r.mi,x),desc:r.desc&&r.desc!=='Mileage'?r.desc:mileDesc(r)}):r).concat(dprRows(x)).map(ofNeed).sort((a,b)=>(a.dt||'0').localeCompare(b.dt||'0')||(a.at||0)-(b.at||0))}
  // what each entry shows: tags, owed back
  function look(r,x){const c=cardOf(x,r.card);const T=[];if(r.est){T.push('ESTIMATE');return T}if(r.dep)T.push('DEPOSIT');if(r.ret)T.push('RETURN');if((x.recur||{})[recKey(r)])T.push('RECURRING');
    if(r.retBy&&!r.retDone&&!r.ret)T.push('RETURN BY');
    if(c&&c.kind==='PERSONAL'&&r.amt>0){T.push(r.reimb?'REIMBURSED':'OWED')}if(r.dpr)T.push('DPR');return T}
  function owed(x){let t=0;for(const r of entries(x)){const c=cardOf(x,r.card);if(c&&c.kind==='PERSONAL'&&!r.reimb&&r.amt>0)t+=r.amt}return Math.round(t*100)/100}
  // possible duplicates: same vendor and amount within 3 days, not already marked fine
  function dups(x){const E=entries(x).filter(r=>!r.ret&&r.amt>0&&r.ven);const out=[];
    for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const a=E[i],b=E[j];if(a.ven.trim().toLowerCase()!==b.ven.trim().toLowerCase()||Math.abs(a.amt-b.amt)>0.004)continue;
      const da=D(a.dt),db=D(b.dt);if(da&&db&&Math.abs(db-da)>3*864e5)continue;if(a.card===b.card&&(a.desc||'').trim().toLowerCase()!==(b.desc||'').trim().toLowerCase())continue;const k=[a.id,b.id].sort().join('|');if(x.ok[k]||(x.recur||{})[recKey(a)])continue;out.push({k,a,b})}return out}
  const recKey=r=>String(r.ven||'').trim().toLowerCase()+'|'+(Math.round(r.amt*100)/100)
  function checks(x){const L=[];for(const d of dups(x))L.push({kind:'dup',d});for(const r of entries(x)){if(!r.ven&&!r.desc&&!(+r.amt))continue;if(noRc(r))L.push({kind:'rc',r});if(!r.acct)L.push({kind:'acct',r});if(r.retBy&&!r.retDone&&!r.ret)L.push({kind:'retby',r})}for(const m of stmChecks(x))L.push(m);return L}
  function actual(x){x=x||X();const A={};for(const r of entries(x)){if(!r.acct)continue;A[r.acct]=Math.round(((A[r.acct]||0)+r.amt)*100)/100}return A}
  // Committed: vendor payments not paid yet, and what needs have ordered with no receipt yet
  function open(x){x=x||X();const O={};for(const r of estimates(x))if(r.acct)O[r.acct]=Math.round(((O[r.acct]||0)+(num(r.amt)||0))*100)/100;for(const v of x.vp){if(v.paid||v.kind==='REFUNDABLE'||!v.acct)continue;O[v.acct]=Math.round(((O[v.acct]||0)+(num(v.amt)||0))*100)/100}return O}
  // BD30: spent and committed together, by account: the one place it's added up
  function used(x){x=x||X();const A=actual(x),O=open(x),out={};for(const a of new Set(Object.keys(A).concat(Object.keys(O))))out[a]=Math.round(((A[a]||0)+(O[a]||0))*100)/100;return out}
  function total(x){return Math.round(entries(x).reduce((s,r)=>s+r.amt,0)*100)/100}
  function vendors(x){const s=new Set();try{for(const r of H().all('pp')){const d=r.d||{};if(d.kind==='vendor'&&(d.company||d.name))s.add(d.company||d.name)}}catch(z){}for(const r of entries(x))if(r.ven)s.add(r.ven);for(const v of x.vp)if(v.ven)s.add(v.ven);return [...s].sort()}
  function acctOpts(sel){const C=B().chart();let h=`<option value="">Account…</option>`;for(const c in C){const acc=Object.values(C[c].acc).filter(a=>!a.hide);if(!acc.length)continue;
      h+=`<optgroup label="${c} ${e(C[c].name)}">${acc.map(a=>`<option value="${a.code}" ${String(sel)===String(a.code)?'selected':''}>${e(B().acctText(a.code))}</option>`).join('')}</optgroup>`}return h}
  const acctName=a=>{if(!a)return '';const ac=B().acctOf(a);return ac?(B().acctText(a)||`${a} ${ac.name}`):''};

  // ---------- page
  let sub='Ledger',filt='All',showPaid=false;
  // what the Expenses report prints: the whole ledger, newest first (grove-bbprint.js reads its table and figures)
  function printHTML(){const x=X();const E=entries(x),ck=checks(x);const miss=E.filter(noRc).length;
    return `<div class="bb-card bb-stats">${stat('Actual to date',money(total(x)))}${stat('Owed back',money(owed(x)),owed(x)?'bad':'')}${stat('Receipts missing',miss,miss?'bad':'')}${stat('Needs attention',ck.length,ck.length?'bad':'')}</div>`+printLedger(x)}
  const FILT=['All','Production Cards','Personal Cards','Petty Cash','Returns'];
  function html(){addCss();migrate();setTimeout(()=>{if(window.GroveImg)for(const q of ['main','pp'])GroveImg.fill(document.getElementById(q))},0);const x=X(),ed=B().canEdit();const E=entries(x),ck=checks(x);const miss=E.filter(noRc).length;
    let h=B().pageTop('Expenses',ui.ver(B().BB().cv),ed?`<button type="button" class="bb-btn o" data-k="xadd" onclick="GroveBBX.add()">+ Expense</button>`:'')+ui.tabs('xs',['Ledger','Cards','Vendor Payments'],sub,'GroveBBX.sub')+
      ui.figs([['Actual to Date',money(total(x)),'big'],['Owed Back',money(owed(x)),owed(x)?'bad':''],['Receipts Missing',miss,miss?'bad':''],['Needs Attention',ck.length,ck.length?'bad':'']]);
    if(sub==='Ledger')h+=checksHTML(x,ck,ed)+ledgerHTML(x,E,ed);else if(sub==='Cards')h+=cardsHTML(x,E,ed);else h+=vpHTML(x,ed);
    return h+`<datalist id="bbVen">${vendors(x).map(v=>`<option value="${e(v)}">`).join('')}</datalist>`}

  function checksHTML(x,ck,ed){if(!ck.length)return '';const where=r=>[md(r.dt),r.card?e(cardName(cardOf(x,r.card))):'',r.dpr?'DPR Day '+e(r.dpr):''].filter(Boolean).join(' · ');
    const bt=(l,fn,k)=>ed?`<button type="button" class="bb-btn s" data-k="ck.${k}" onclick="${fn}">${l}</button>`:'';
    const row=(t,amt,tg,w,btn)=>`<div class="bu-ckr"><b>${t} · ${amt}</b>${ui.tg(tg)}<span class="w">${w}</span><span class="rr">${btn}</span></div>`;
    return ui.fold('chk','paper','Needs Attention',ck.length,()=>ck.map(c=>c.kind==='dup'?row(e(c.d.a.ven),money(c.d.a.amt),'DUPLICATE?',`${where(c.d.a)} = ${where(c.d.b)}`,bt('Same Purchase',`GroveBBX.same('${c.d.k}')`,c.d.k+'s')+bt('Both Real',`GroveBBX.fine('${c.d.k}')`,c.d.k+'f')+bt('Recurring',`GroveBBX.recur('${c.d.k}')`,c.d.k+'r'))
      :c.kind==='rc'?row(e(c.r.ven||c.r.desc||'Expense'),money(c.r.amt),'RECEIPT MISSING',where(c.r),bt('Add Photo',`GroveBBX.photo('${c.r.id}')`,c.r.id+'p')+bt('Receipt In',`GroveBBX.rc('${c.r.id}',true)`,c.r.id+'i'))
      :c.kind==='retby'?row(e(c.r.ven||c.r.desc||'Purchase'),money(c.r.amt),'RETURN BY',`${md(c.r.retBy)}${c.r.desc?' · '+e(c.r.desc):''}${c.r.card?' · '+e(cardName(cardOf(x,c.r.card))):''}`,bt('Returned',`GroveBBX.returned('${c.r.id}')`,c.r.id+'b')+bt('Keeping It',`GroveBBX.set('${c.r.id}','retBy','')`,c.r.id+'k'))
      :c.kind==='stm'?row(e(c.m.ven),sm(c.m.amt),'NOT ENTERED',`${md(c.m.dt)} · ${e(cardName(cardOf(x,c.m.card)))} statement`,bt('Add to Ledger',`GroveBBX.stmAdd('${c.m.id}')`,c.m.id+'a')+bt('Not Ours',`GroveBBX.stmIgnore('${c.m.id}')`,c.m.id+'n'))
      :row(e(c.r.ven||c.r.desc||'Expense'),money(c.r.amt),'NO ACCOUNT',where(c.r),ed?`<select class="bb-fld" data-k="ck.${c.r.id}ac" aria-label="Account" onchange="GroveBBX.set('${c.r.id}','acct',this.value)">${acctOpts('')}</select>`:'')).join(''))}

  // a receipt: in, or missing with a camera that adds its photo
  const CAM=`<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3z" fill="#fff" stroke="#111" stroke-width="1.8"/><circle cx="12" cy="13" r="4" fill="none" stroke="#111" stroke-width="1.8"/></svg>`;
  const hasImg=r=>!!(r.img&&window.GroveImg&&GroveImg.has(r.img));
  const thumb=(r,z)=>`<button type="button" class="bb-rc" data-k="rv.${bare(r.id)}" aria-label="View the receipt photo" onclick="event.stopPropagation();GroveBBX.photoView('${r.id}')"><img data-img="${e(r.img)}" alt="Receipt" style="width:${z}px;height:${z}px;object-fit:cover;border:1px solid #111"></button>`;
  function rcCell(r,ed){if(r.ret||r.nr)return '';
    return `<span class="bu-rc">${r.rc?'<b aria-label="Receipt in">✓</b>':r.est?'':ui.tg('RECEIPT MISSING','r','Missing')}${hasImg(r)?thumb(r,22):ed&&!r.rc&&!r.est?`<button type="button" class="bb-rc" data-k="rp.${bare(r.id)}" aria-label="Add a receipt photo" onclick="event.stopPropagation();GroveBBX.photo('${r.id}')">${CAM}</button>`:''}</span>`}
  const descOf=r=>r.desc;
  const forWords=r=>DEPT_ACCT[r.for]?title(r.for).replace(/^Ad /,'AD '):forName(r.for)||String(r.for||'').toLowerCase().replace(/(^|[\s&])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
  const filtFn=(x,f)=>({All:()=>true,'Production Cards':r=>{const c=cardOf(x,r.card);return !c||c.kind==='PRODUCTION'},'Personal Cards':r=>{const c=cardOf(x,r.card);return c&&c.kind==='PERSONAL'},'Petty Cash':r=>{const c=cardOf(x,r.card);return c&&c.kind==='PETTY'},Returns:r=>r.ret||r.amt<0||(r.retBy&&!r.retDone)}[f]||(()=>true));
  // a week starts on Monday, as in Cash Flow
  const wkOf=s=>{const d=D(s);if(!d)return '';d.setDate(d.getDate()-(d.getDay()+6)%7);return iso(d)};
  let wkO={};
  const wkTag=(r,t)=>t==='RETURN BY'?ui.tg(t,'r','Return By '+e(md(r.retBy))):ui.tg(t,t==='OWED'?'r':t==='REIMBURSED'?'ok':'nc');
  function ledgerHTML(x,E,ed){const all=every(x);const FF=only?(r=>only.ids.has(r.id)):forF?(r=>forDept(r.for)===forF||r.for===forF):(()=>true);
    const L=all.filter(filtFn(x,filt)).filter(FF).reverse();const dts=E.map(r=>r.dt).filter(Boolean).sort();const narrow=!!(only||forF||filt!=='All');
    const W=new Map();for(const r of L){const w=wkOf(r.dt);W.has(w)?W.get(w).push(r):W.set(w,[r])}
    const now=wkOf(today()),ks=[...W.keys()];const first=ks.includes(now)?now:ks.find(w=>w&&w<=now)||ks[0];
    const row=r=>{const c=cardOf(x,r.card),T=look(r,x).filter(t=>t!=='DPR'),on=editId&&bare(editId)===bare(r.id);
      return `<tr class="bu-go bb-xr ${on?'bu-on':''}" data-x="${e(bare(r.id))}" tabindex="0" onclick="GroveBBX.edit('${r.id}',event)"><td class="dt">${e(md(r.dt)||'')}</td><td class="ve">${e(r.ven||'')}</td><td class="de">${e(r.desc||'')}${T.length?' ':''}${T.map(t=>wkTag(r,t)).join(' ')}</td>
        <td class="fo" data-l="For">${e(forWords(r))}</td><td class="ac" data-l="Account">${r.acct?e(acctName(r.acct)||r.acct):ui.tg('NO ACCOUNT')}</td><td class="ca" data-l="Card">${e(cardName(c))}</td><td class="re" data-l="Receipt">${rcCell(r,ed)}</td><td class="n bam">${r.amt===''||r.amt==null?'':sm(r.amt)}</td><td class="mo"><button type="button" class="bb-more" tabindex="-1" aria-label="Open ${e(r.ven||'this expense')}">⋯</button></td></tr>`};
    const body=ks.map(w=>{const R=W.get(w),mine=editId&&R.some(r=>bare(r.id)===bare(editId));const o=mine||(wkO[w]!=null?wkO[w]:narrow||w===first);const t=Math.round(R.reduce((s,r)=>s+(r.est?0:+r.amt||0),0)*100)/100;
      return `<tr class="bu-wk"><td colspan="7"><button type="button" class="bt" data-k="wk.${w}" aria-expanded="${!!o}" onclick="GroveBBX.week('${w}',${!o})"><span class="ar">${o?'▾':'▸'}</span><span class="g">${w?'Week of '+md(w):'No Date Yet'}</span><b>${R.length}</b></button></td><td class="n"><b>${sm(t)}</b></td><td class="mo"></td></tr>`+(o?R.map(row).join(''):'')}).join('');
    const tot=Math.round(L.reduce((s,r)=>s+(r.est?0:+r.amt||0),0)*100)/100;
    let side='';if(forF&&!only){const acct=DEPT_ACCT[forF];const cat=acct?String(Math.floor(+acct/100)*100):'';const X=B().calc();const bud=cat&&X.cat[cat]?X.cat[cat].t:0;const C=B().chart();
      side=`<div class="bu-in">${ui.figs([[e(title(forF))+' · Bought',sm(tot)],['Budget · '+e(cat+' '+((C[cat]||{}).name||'')),money(bud)],['Left',sm(Math.round((bud-tot)*100)/100),bud-tot<0?'bad':'']])}</div>`}
    return ui.fold('ledger','paper','Ledger',`${all.length}${dts.length?` · ${md(dts[0])} – ${md(dts[dts.length-1])}`:''}`,()=>`<div class="bu-ftb">${only?`<span class="bu-chip">${e(only.label)} <button type="button" data-k="xonly" aria-label="Show every expense" onclick="GroveBBX.only(null)">✕</button></span>`:ui.sw('xf',FILT,filt,'GroveBBX.filt','Show','sm')+`<select class="bb-fld" data-k="xfor" aria-label="For" onchange="GroveBBX.forF(this.value)"><option value="">For · Everyone</option>${DEPTS.map(d=>`<option value="${e(d)}" ${forF===d?'selected':''}>For · ${e(title(d))}</option>`).join('')}</select>`}</div>${side}
      <table class="bb-t bu-led"><thead><tr><th class="dt">Date</th><th class="ve">Vendor</th><th class="de">Description</th><th class="fo">For</th><th class="ac">Account</th><th class="ca">Card</th><th class="re">Receipt</th><th class="n bam">Amount</th><th class="mo"></th></tr></thead><tbody>${body||`<tr><td colspan="9" class="t">${all.length?'Nothing Here':'No Expenses Yet'}</td></tr>`}
      ${L.length?`<tr class="bb-tot"><td colspan="7" class="t">${only?'Total · '+e(only.label):!narrow?'Total to Actual':'Total · '+e([filt!=='All'?filt:'',forF?title(forF):''].filter(Boolean).join(' · '))}</td><td class="n bam">${sm(tot)}</td><td class="mo"></td></tr>`:''}</tbody></table>`)}

  // the ledger as it prints
  function printLedger(x){const L=every(x).slice().reverse();const PROB=['RETURN BY','OWED'],WORD={ESTIMATE:'Estimate',DEPOSIT:'Deposit',RETURN:'Return',RECURRING:'Recurring',REIMBURSED:'Reimbursed'};
    const rows=L.map(r=>{const c=cardOf(x,r.card);const T=look(r,x);const words=T.filter(t=>WORD[t]).map(t=>WORD[t]);
      return `<tr><td>${e(md(r.dt)||'')}</td><td style="font-weight:700">${e(r.ven||'')}</td><td class="desc">${e(r.desc||'')}${words.length?' · '+words.join(' · '):''} ${T.filter(t=>PROB.includes(t)).map(t=>t==='RETURN BY'?`<span class="bb-tag">RETURN BY ${e(md(r.retBy).toUpperCase())}</span>`:tag(t)).join('')}</td>
        <td>${e(String(r.for||'').toLowerCase().replace(/(^|[\s&])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/^Ad /,'AD '))}</td><td>${r.acct?e(acctName(r.acct)||r.acct):tag('NO ACCOUNT')}</td><td>${e(cardName(c))}</td>
        <td>${r.ret||r.nr||r.est||!r.rc?'':'<span><b>✓</b></span>'}</td><td class="n">${r.amt===''||r.amt==null?'':sm(r.amt)}</td><td></td></tr>`}).join('')||`<tr><td colspan="9" style="padding:16px 10px;font-weight:700">No expenses yet.</td></tr>`;
    const tot=Math.round(L.reduce((s,r)=>s+(r.est?0:r.amt),0)*100)/100;
    return `<table><thead><tr>${['Date','Vendor','Description','For','Account','Card','Receipt','Amount',''].map((c,i)=>`<th style="${i===7?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows}<tr class="bb-tot"><td colspan="7">Total to Actual</td><td class="n">${sm(tot)}</td><td></td></tr></tbody></table>`}

  let forF='',editId=null,only=null,retFoc=null;
  // ---------- an expense, docked beside the ledger
  const curRow=()=>{if(!editId)return null;const b=bare(editId);return every().find(z=>bare(z.id)===b)||null};
  function panHTML(){const r=curRow();if(!r)return '';const x=X(),c=cardOf(x,r.card),ed=B().canEdit()&&moneyOK(),dis=ed?'':'disabled',b=bare(r.id),T=look(r,x);
    const f=(k,l,v,o={})=>`<label class="bu-f ${o.w?'w':''}"><span>${l}</span><input class="bb-fld" ${o.type?`type="${o.type}"`:''} ${o.list?`list="${o.list}"`:''} data-k="x.${b}.${k}" value="${e(v??'')}" ${o.ph?`placeholder="${o.ph}"`:''} ${dis} onchange="GroveBBX.set('${r.id}','${k}',this.value)"></label>`;
    const s=(k,l,opts,w)=>`<label class="bu-f ${w?'w':''}"><span>${l}</span><select class="bb-fld" data-k="x.${b}.${k}" ${dis} onchange="GroveBBX.set('${r.id}','${k}',this.value)">${opts}</select></label>`;
    const ck=(k,l,v,fn)=>`<label class="bu-ck"><input type="checkbox" data-k="x.${b}.${k}" ${v?'checked':''} ${dis} onchange="${fn||`GroveBBX.set('${r.id}','${k}',this.checked)`}"><span>${l}</span></label>`;
    return `<div class="bu-ph"><div><h2>${e(r.ven||'New Expense')}</h2><span>${[r.amt===''||r.amt==null?'':sm(r.amt),e(cardName(c)),r.dpr?'Shoot Day '+e(r.dpr)+' · On Its DPR':''].filter(Boolean).join(' · ')}</span></div><button type="button" class="x" aria-label="Close" data-k="xx" onclick="GroveBBX.close()">✕</button></div>
      <div class="bu-pb bu-xp">${T.filter(t=>t!=='DPR').length?`<div class="w tg">${T.filter(t=>t!=='DPR').map(t=>wkTag(r,t)).join(' ')}</div>`:''}${f('dt','Date',r.dt,{type:'date'})}${f('amt','Amount',r.amt===''||r.amt==null?'':sm(r.amt),{ph:'$0.00'})}${f('ven','Vendor',r.ven,{w:1,list:'bbVen'})}${f('desc','Description',r.desc,{w:1})}
      ${s('for','For',forOpts(r.for||''))}${s('card','Card',`<option value="">Card…</option>${x.cards.map(k=>`<option value="${k.id}" ${k.id===r.card?'selected':''}>${e(cardName(k))}</option>`).join('')}`)}${s('acct','Account',acctOpts(r.acct),1)}
      ${r.ret||r.nr?'':`${f('rcn','Receipt #',r.rcn)}<div class="bu-f rcp">${hasImg(r)?thumb(r,40)+(ed?`<button type="button" class="bb-btn s" data-k="x.${b}.ph" onclick="GroveBBX.photo('${r.id}')">Replace</button>`:''):ed?`<button type="button" class="bb-btn s" data-k="x.${b}.ph" onclick="GroveBBX.photo('${r.id}')">Add Receipt Photo</button>`:''}</div>`}
      ${f('retBy','Return By',r.retBy,{type:'date'})}<div class="w cks">${r.ret||r.nr?'':ck('rc','Receipt In',r.rc)}${ck('dep','Deposit',r.dep)}${ck('ret','Return · Money Back',r.ret)}${c&&c.kind==='PERSONAL'?ck('reimb','Reimbursed',r.reimb):''}${r.ven&&r.amt?ck('rcr','Recurring',(x.recur||{})[recKey(r)],`GroveBBX.recurOn('${r.id}',this.checked)`):''}</div></div>
      ${ed?`<div class="bu-pf"><button type="button" class="bb-btn s" data-k="x.${b}.dup" onclick="GroveBBX.dup('${r.id}')">Duplicate</button><button type="button" class="bb-btn s end" data-k="x.${b}.del" onclick="GroveBBX.del('${r.id}')">Delete</button></div>`:''}`}

  // ---------- cards (Producer / Director cards are the main buyers; petty cash cards carry set cash, float optional)
  // suggested float: budgeted cash-type purchases (expendables, craft, parking, mileage, small props) for the shoot days
  // still ahead, split across the petty cash cards. No published % exists (checked Dec 7), so it comes from the budget.
  const CASHY=['2130','3207','2506','3530','3620','2414'];
  function sugFloat(x){const X=B().calc();let t=0;for(const a of CASHY)t+=(X.acc[a]||{}).t||0;const g=B().G();const sd=+g.SD||0;if(!sd)return null;
    let left=sd;try{const td=today();left=Object.keys(DAYS).filter(k=>DAYS[k].iso&&DAYS[k].iso>=td).length}catch(z){}
    const n=Math.max(1,x.cards.filter(c=>c.kind==='PETTY').length);return Math.round(t/sd*left/n/10)*10}
  function pettyState(x,c,E){const mine=E.filter(r=>r.card===c.id);const spent=Math.round(mine.reduce((s,r)=>s+r.amt,0)*100)/100;const tops=(x.top||[]).filter(t=>t.card===c.id);
    const topped=Math.round(tops.reduce((s,t)=>s+(+t.amt||0),0)*100)/100;const last=tops.length?tops.map(t=>t.dt).sort().pop():'';
    const since=Math.round(mine.filter(r=>!last||(r.dt||'')>last).reduce((s,r)=>s+r.amt,0)*100)/100;const fl=num(c.float)||0;
    return {spent,topped,left:Math.round((fl+topped-spent)*100)/100,since,mine}}
  const KIND={PRODUCTION:['Production','k'],PERSONAL:['Personal','nc'],PETTY:['Petty Cash','nc']};
  function cardsHTML(x,E,ed){const sug=sugFloat(x),dis=ed?'':'disabled';
    const rows=x.cards.map(c=>{const mine=E.filter(r=>r.card===c.id);const ch=Math.round(mine.reduce((s,r)=>s+r.amt,0)*100)/100;const rc=mine.filter(r=>r.rc).length,mi=mine.filter(noRc).length;
      const ow=c.kind==='PERSONAL'?Math.round(mine.filter(r=>!r.reimb&&r.amt>0).reduce((s,r)=>s+r.amt,0)*100)/100:0;const P=c.kind==='PETTY'?pettyState(x,c,E):null;
      const inp=(f,v,ph,cls)=>`<input class="bb-ci ${cls||''}" data-k="cd.${c.id}.${f}" aria-label="${ph}" value="${e(v||'')}" placeholder="${ph}" ${dis} onchange="GroveBBX.card('${c.id}','${f}',this.value)">`;
      const fl=c.float!=null&&c.float!=='';const fi=(f,v,w,ph,lab,type)=>`<label>${lab} <input class="bb-fld" ${type?`type="${type}"`:''} data-k="cd.${c.id}.${f}" style="width:${w}" value="${e(v||'')}" placeholder="${ph||''}" ${dis} onchange="GroveBBX.card('${c.id}','${f}',this.value)"></label>`;
      const [kn,kc]=KIND[c.kind]||KIND.PRODUCTION;const left=P&&(fl||P.topped)?`<span class="${P.left<0?'bb-bad':''}">${sm(P.left)} Left</span>`:'';
      return `<tr class="${P?'pt':''}"><td class="t">${inp('name',c.name,'Card Name','b')}</td><td class="kd"><button type="button" class="bb-rc" data-k="cd.${c.id}.kind" ${dis} aria-label="Kind: ${kn}. Change it" onclick="GroveBBX.card('${c.id}','kind')">${ui.tg(kn,kc)}</button></td><td class="w3" data-l="Belongs To">${inp('owner',c.owner,'Belongs To')}</td><td class="w3" data-l="Held By">${inp('holder',c.holder,'Held By')}</td>
        <td class="n" data-l="Charged">${money(ch)}</td><td class="n" data-l="Receipts">${rc||''}</td><td class="n ${mi?'bb-bad':''}" ${mi?'data-l="Missing"':''}>${mi||''}</td><td class="n ${ow?'bb-bad':''}" ${ow||left?`data-l="${ow?'Owed Back':'Petty Cash'}"`:''}>${ow?money(ow):left}</td>
        <td class="ap">${P&&ed&&fl?`<button type="button" class="bb-btn s" data-k="cd.${c.id}.top" ${P.since>0?'':'disabled'} onclick="GroveBBX.topUp('${c.id}')">Top Up${P.since>0?' '+money(P.since):''}</button>`:''}${ed?`<button type="button" class="bb-btn s" data-k="cd.${c.id}.stm" aria-label="Import a statement for ${e(c.name||'this card')} (CSV)" onclick="GroveBBX.stmPick('${c.id}')">Statement</button>`:''}${ed&&!mine.length?`<button type="button" class="bb-more" aria-label="Delete card" onclick="GroveBBX.cardDel('${c.id}')">✕</button>`:''}</td></tr>`+
        (P?`<tr class="sub"><td colspan="9" class="t"><span class="bu-pty">${fi('num',c.num,'52px','','Envelope #')}${fi('float',fl?money(num(c.float)):'','104px',sug!=null?money(sug):'$0.00','Float')}${fl?fi('fdt',c.fdt,'146px','','Issued','date'):'<span>No Float</span>'}${P.topped?`<span>Topped Up <b>${money(P.topped)}</b></span>`:''}</span></td></tr>`:'')}).join('');
    const miss=E.filter(noRc).length;const tops=(x.top||[]).slice().sort((a,b)=>(b.dt||'').localeCompare(a.dt||''));
    let h=ui.sheet('coin','Cards',`${x.cards.length}${miss?` · ${miss} Missing Receipt${miss===1?'':'s'}`:''}`,`<table class="bb-t bu-ta bu-crd"><thead><tr><th>Card</th><th class="kd"></th><th class="w3">Belongs To</th><th class="w3">Held By</th><th class="n">Charged</th><th class="n">Receipts</th><th class="n">Missing</th><th class="n">Owed Back · Left</th><th class="ap"></th></tr></thead><tbody>${rows||`<tr><td colspan="9" class="t">No Cards Yet</td></tr>`}</tbody></table>`,ed?`<button type="button" class="bb-btn s" data-k="cadd" onclick="GroveBBX.cardAdd()">+ Card</button>`:'');
    if(tops.length)h+=ui.fold('tops','','Top-Ups',tops.length,()=>`<table class="bb-t bu-ta"><thead><tr><th class="w4">Date</th><th>Card</th><th class="n w3">Amount</th><th class="w0"></th></tr></thead><tbody>${tops.map(t=>`<tr><td>${e(wmd(t.dt))}</td><td class="t"><b>${e(cardName(cardOf(x,t.card)))}</b></td><td class="n">${money(+t.amt||0)}</td><td>${ed?`<button type="button" class="bb-more" aria-label="Remove top-up" onclick="GroveBBX.topDel('${t.id}')">✕</button>`:''}</td></tr>`).join('')}</tbody></table>`,'',false);
    if((x.stm||[]).length)h+=stmHTML(x,E,ed);
    return h}

  // ---------- card statements: import a CSV, match each charge to the ledger (same card and amount within 7 days)
  const WIN=7; // days; my assumption, editable later if she wants
  function stmMatch(x,E){E=E||entries(x);const used=new Set();const M={};
    for(const m of (x.stm||[]).slice().sort((a,b)=>(a.dt||'').localeCompare(b.dt||''))){if(m.ign)continue;const dm=D(m.dt);
      const c=E.filter(r=>!used.has(r.id)&&r.card===m.card&&Math.abs(r.amt-m.amt)<0.005&&(!dm||!D(r.dt)||Math.abs(D(r.dt)-dm)<=WIN*864e5));
      if(c.length){c.sort((a,b)=>Math.abs(D(a.dt)-dm)-Math.abs(D(b.dt)-dm));used.add(c[0].id);M[m.id]=c[0].id}}
    return M}
  function stmChecks(x){const M=stmMatch(x);return (x.stm||[]).filter(m=>!m.ign&&!M[m.id]).map(m=>({kind:'stm',m}))}
  function stmHTML(x,E,ed){const M=stmMatch(x,E);const L=(x.stm||[]).slice().sort((a,b)=>(b.dt||'').localeCompare(a.dt||''));const un=L.filter(m=>!m.ign&&!M[m.id]).length;
    return ui.fold('stm','','Card Statements',`${L.length} Line${L.length===1?'':'s'}${un?` · ${un} Not Entered`:''}`,()=>`<table class="bb-t bu-ta"><thead><tr><th class="w2">Date</th><th>Card</th><th>Statement Says</th><th class="n w3">Amount</th><th class="ld">Ledger</th></tr></thead><tbody>${L.map(m=>{const r=M[m.id]&&E.find(z=>z.id===M[m.id]);
      return `<tr><td>${e(md(m.dt))}</td><td class="ca">${e(cardName(cardOf(x,m.card)))}</td><td class="t"><b>${e(m.ven)}</b>${m.amt<0?' '+ui.tg('Refund','nc'):''}</td><td class="n">${sm(m.amt)}</td><td class="ld">${m.ign?'Not Ours':r?`${ui.tg('MATCHED')} <button type="button" class="bu-lk nw" data-k="sm.${m.id}" onclick="GroveBBX.at('${r.id}')">${e(r.ven||r.desc)} · ${e(md(r.dt))}</button>`:`${ui.tg('NOT ENTERED')} ${ed?`<button type="button" class="bb-btn s" data-k="sa.${m.id}" onclick="GroveBBX.stmAdd('${m.id}')">Add to Ledger</button>`:''}`}</td></tr>`}).join('')}</tbody></table>`,'',false)}
  function parseCSV(t){const rows=[];let r=[],f='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=ch}else if(ch==='"')q=true;else if(ch===','){r.push(f);f=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(f);rows.push(r);r=[];f=''}else f+=ch}
    if(f!==''||r.length){r.push(f);rows.push(r)}return rows.filter(x=>x.some(v=>String(v).trim()))}
  // BD22: which way this bank signs its amounts is read from the file: two columns (debit, credit), else a Type column, else the card's
  // own payments (money back has their sign), else words like Refund, else the sign most rows have is a charge
  function stmRows(text,card){const R=parseCSV(text);if(R.length<2)return [];const hd=R[0].map(v=>v.trim().toLowerCase());
    const ci=re=>hd.findIndex(h=>re.test(h));const di=ci(/date/),vi=ci(/desc|merchant|payee|name|detail/),cr=ci(/credit(?!.*card)|deposit|money in/),db=ci(/debit|withdraw|money out|^charge/),am=ci(/^amount|amount/),ai=am>=0&&!(db>=0&&cr>=0)?am:db,ty=ci(/^type$|transaction type|debit\/credit|dr\/cr/);
    const pd=v=>{v=String(v||'').trim();let m=/^(\d{4})-(\d\d)-(\d\d)/.exec(v);if(m)return `${m[1]}-${m[2]}-${m[3]}`;m=/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/.exec(v);if(m){const y=m[3].length===2?'20'+m[3]:m[3];return `${y}-${m[1].padStart(2,'0')}-${m[2].padStart(2,'0')}`}return ''};
    const sg=v=>{const s=String(v??'').trim();const n=num(s.replace(/^\((.*)\)$/,'-$1').replace('−','-'));return n};
    const PAY=/payment|thank you|autopay/i,BACK=/refund|return|reversal|credit (adj|voucher|memo)|merchandise credit/i;
    const two=cr>=0&&ai>=0&&cr!==ai&&cr!==ty;const L=[];for(const row of R.slice(1)){const ven=String(row[vi]||'').trim(),t=String(ty>=0?row[ty]||'':'').trim();let a=null,back=null;
      if(two){const d=sg(row[ai]),c=sg(row[cr]);if(d){a=Math.abs(d);back=d<0&&!(c)?null:false}else if(c){a=Math.abs(c);back=true}if(a==null)continue;if(back==null)back=false}
      else{a=sg(row[ai]);if(a==null||!a)continue;if(/return|refund|credit|^cr$/i.test(t)&&!/card/i.test(t))back=true;else if(/sale|purchase|debit|charge|^dr$/i.test(t))back=false}
      L.push({row,ven,a,back,pay:PAY.test(ven)||/payment/i.test(t)})}
    if(!two){const S=L.filter(z=>!z.pay);const sgn=z=>z.a<0?-1:1;let ch=0;const kn=S.find(z=>z.back!=null);const p=L.find(z=>z.pay);const w=S.find(z=>BACK.test(z.ven));const neg=S.filter(z=>z.a<0).length,pos=S.length-neg;
      if(kn)ch=kn.back?-sgn(kn):sgn(kn);else if(!neg||!pos)ch=S.length&&S.every(z=>BACK.test(z.ven))?-sgn(S[0]):neg?-1:1;else if(p)ch=-sgn(p);else if(w)ch=-sgn(w);else ch=neg>pos?-1:1;
      for(const z of S)if(z.back==null)z.back=(sgn(z)!==ch)||(!(neg&&pos)&&BACK.test(z.ven))}
    return L.filter(z=>!z.pay).map(z=>({id:nid(),card,dt:pd(z.row[di]),ven:z.ven.slice(0,80),amt:Math.round(Math.abs(z.a)*100)/100*(z.back?-1:1)}))}

  const VK={DUE:['Due','r'],DEPOSIT:['Deposit','nc'],REFUNDABLE:['Refundable','nc']};
  function vpHTML(x,ed){const up=x.vp.filter(v=>!v.paid).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));const paid=x.vp.filter(v=>v.paid);
    const tot=up.reduce((s,v)=>s+(num(v.amt)||0),0);
    const row=v=>{const on=ed&&!v.paid,dis=on?'':'disabled';const inp=(f,val,ph,cls,type)=>`<input class="bb-ci ${cls||''}" ${type?`type="${type}"`:''} ${f==='ven'?'list="bbVen"':''} aria-label="${ph}" data-k="vp.${v.id}.${f}" value="${e(val??'')}" placeholder="${f==='amt'?'$0.00':ph}" ${dis} onchange="GroveBBX.vp('${v.id}','${f}',this.value)">`;
      const [kn,kc]=VK[v.kind]||VK.DUE;
      return `<tr><td class="t"><span class="bu-vn2">${inp('ven',v.ven,'Vendor','b')}${v.ven&&!B().vendTerms(v.ven)?ui.tg('TERMS?'):''}</span></td><td class="ac" data-l="Account"><select class="bb-ci" data-k="vp.${v.id}.acct" aria-label="Account" ${dis} onchange="GroveBBX.vp('${v.id}','acct',this.value)">${acctOpts(v.acct)}</select></td>
        <td class="du" data-l="Due">${inp('due',v.due,'Due','','date')}</td><td class="kd">${v.paid?ui.tg('PAID'):`<button type="button" class="bb-rc" data-k="vp.${v.id}.kind" ${dis} aria-label="Kind: ${kn}. Change it" onclick="GroveBBX.vp('${v.id}','kind')">${ui.tg(kn,kc)}</button>`}</td>
        <td class="tm" data-l="Payment Timing">${v.ven?`<select class="bb-ci" data-k="vp.${v.id}.pays" aria-label="Payment Timing" ${dis} onchange="GroveBB.saveVend(${J(v.ven)},{pays:this.value});GroveBB.render2()"><option value="">${e(v.terms||'Not Known')}</option>${B().PAYS.map(([k,l])=>`<option value="${k}" ${(B().vendTerms(v.ven)||{}).pays===k?'selected':''}>${l}</option>`).join('')}</select>`:inp('terms',v.terms,'Payment Timing')}</td><td class="n bam" data-l="Amount">${inp('amt',v.amt!=null&&v.amt!==''?money(num(v.amt)):'','Amount','n')}</td>
        <td class="ap">${on?`<button type="button" class="bb-btn s k" data-k="vp.${v.id}.pd" onclick="GroveBBX.vpPaid('${v.id}')">${v.kind==='REFUNDABLE'?'Back':'Paid'}</button>`:''}${ed?`<button type="button" class="bb-more" aria-label="Delete this payment" onclick="GroveBBX.vpDel('${v.id}')">✕</button>`:''}</td></tr>`};
    const tbl=L=>`<table class="bb-t bu-ta bu-vp"><thead><tr><th>Vendor</th><th class="ac">Account</th><th class="du">Due</th><th class="kd"></th><th class="tm">Payment Timing</th><th class="n bam">Amount</th><th class="ap"></th></tr></thead><tbody>${L.map(row).join('')||`<tr><td colspan="7" class="t">Nothing Upcoming</td></tr>`}</tbody></table>`;
    let h=ui.sheet('van','Vendor Payments',`${up.length} Upcoming · ${money(tot)}`,tbl(up),ed?`<button type="button" class="bb-btn s" data-k="vadd" onclick="GroveBBX.vpAdd()">+ Payment</button>`:'');
    if(paid.length)h+=ui.fold('vpp','','Paid',paid.length,()=>tbl(paid),'',false);
    return h}

  // ---------- keys in the ledger: ↑ ↓ pick an expense, Return opens it, Esc closes it. With one open, ↑ ↓ show the next one beside it
  const onLed=()=>{try{return GroveBoard.tool()==='budget'&&B().tab_==='Expenses'}catch(z){return false}};
  const focRow=b=>{const el=document.querySelector(`#main tr[data-x="${CSS.escape(b)}"]`);if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'})}return el};
  document.addEventListener('keydown',ev=>{if(!onLed()||ev.metaKey||ev.ctrlKey||ev.altKey||ev.shiftKey||document.querySelector('.bb-ask,.bb-kp,#gkHelp,#gkAsk,#mbg.on'))return;const t=ev.target,k=ev.key;const stop=()=>{ev.preventDefault();ev.stopImmediatePropagation()};
    if(k==='Escape'&&editId){stop();if(t&&/^(INPUT|TEXTAREA)$/.test(t.tagName)&&t.closest('#pp'))t.blur();api.close();return}
    if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t&&t.closest&&t.closest('#pp'))return;if(sub!=='Ledger')return;
    const R=[...document.querySelectorAll('#main tr[data-x]')];const cur=t&&t.closest&&t.closest('tr[data-x]')||(editId&&R.find(r=>r.dataset.x===bare(editId)));const i=R.indexOf(cur);
    if((k==='ArrowDown'||k==='ArrowUp')&&R.length){if(t&&t.tagName==='BUTTON'&&!t.closest('tr[data-x]'))return;stop();const n=R[Math.max(0,Math.min(R.length-1,i<0?0:i+(k==='ArrowDown'?1:-1)))].dataset.x;if(editId&&n!==bare(editId)){editId=n;B().render2()}focRow(n);return}
    if(k==='Enter'&&cur&&t.tagName!=='BUTTON'){stop();api.edit(cur.dataset.x,null,1)}},true);

  // ---------- one purchase, two homes: a shoot day's purchases are that day's DPR payments (sens dprpay~D, meta in
  // bbx.dpr); every other date is a ledger line (bbx.ex). Moving the date moves it. Amounts on a DPR stay the DPR's.
  const META=['acct','card','for','retBy','retDone','ret','img','kind','mi','from','to','rc','dep','reimb','nd'];
  function dayPay(d){const h=H();return Object.assign({rows:[]},clone((h&&h.sens('dprpay~'+d))||{}))}
  // SY13: never written before the saved payments have arrived
  function putPay(d,o){if(!H()._sensIn.money)return;H().sensPut('dprpay~'+d,'money',o)}
  function moneyOK(){const h=H();return !!h&&h.sensCan('money','e')}
  function addPurchase(o,x){const k=o.est?null:shootDay(o.dt);const id=o.id||nid();o=Object.assign({},o);delete o.id;
    if(k){const p=dayPay(k);p.rows.push({id,to:o.ven||'',what:o.desc||'',amt:o.amt===''||o.amt==null?'':String(o.ret?Math.abs(o.amt):o.amt),rc:''});putPay(k,p);
      x.dpr[id]=Object.fromEntries(META.filter(f=>o[f]!=null&&o[f]!=='').map(f=>[f,o[f]]));return 'dpr:'+id}
    x.ex.push(Object.assign({id,at:Date.now()},o));return id}
  // move a purchase between a shoot day's DPR and the ledger (or another shoot day) when its date changes
  function moveTo(x,r,dt){const pid=r.pid||r.id;const k=shootDay(dt);
    if(r.dpr){if(k===r.dpr)return;const p=dayPay(r.dpr);const row=p.rows.find(z=>z.id===pid);p.rows=p.rows.filter(z=>z.id!==pid);putPay(r.dpr,p);const meta=x.dpr[pid]||{};
      if(k){const q=dayPay(k);q.rows.push(row);putPay(k,q)}else{delete x.dpr[pid];x.ex.push(Object.assign({id:pid,at:Date.now(),dt,ven:row.to,desc:row.what,amt:num(row.amt)??'',rcn:row.rc},meta,{rc:!!(row.rc||meta.rc||meta.img)}))}}
    else if(k){const i=x.ex.findIndex(z=>z.id===pid);const o=x.ex[i];x.ex.splice(i,1);const p=dayPay(k);p.rows.push({id:pid,to:o.ven||'',what:o.desc||'',amt:o.amt===''||o.amt==null?'':String(o.amt),rc:o.rcn||''});putPay(k,p);
      x.dpr[pid]=Object.fromEntries(META.filter(f=>o[f]!=null&&o[f]!==''&&o[f]!==false).map(f=>[f,o[f]]))}}
  // the real amount or the receipt is in: no longer an estimate. On a shoot day it becomes that day's DPR payment
  function real(x,r){if(!r.est)return r.id;delete r.est;if(shootDay(r.dt)){moveTo(x,r,r.dt);return 'dpr:'+r.id}return r.id}
  const bare=id=>String(id||'').replace(/^dpr:/,'');
  function setField(id,f,v,more){if(f==='dt'&&v&&v<'1950')return;// a year still being typed
    {const r=every().find(z=>bare(z.id)===bare(id));
      if(r&&r.nd&&!r.ret&&window.GroveNeeds&&GroveNeeds.backOf(r.nd)){if(f==='retDone'){GroveNeeds.back(r.nd,!!v);B().render2();return}if(f==='retBy'){if(v)GroveNeeds.set(r.nd,'ret',v);else GroveNeeds.keepAll(r.nd);B().render2();return}}}
    if(!moneyOK()){toast('You can view purchases, not change them');return}
    const x=X();if(String(id).startsWith('dpr:')){const pid=id.slice(4);const r=dprRows(x).find(z=>z.pid===pid);if(!r)return;
      if(f==='dt'){moveTo(x,r,v);H().sensPut('bbx','money',x);B().render2();return}
      if(['ven','desc','amt','rcn'].includes(f)){const p=dayPay(r.dpr);const row=p.rows.find(z=>z.id===pid);if(!row)return;const k={ven:'to',desc:'what',amt:'amt',rcn:'rc'}[f];
        let val=v;if(f==='amt'){const n=num(String(v).replace('−','-'));val=n==null?'':String(Math.abs(n))}row[k]=val;putPay(r.dpr,p);B().render2();return}
      const m=x.dpr[pid]=Object.assign({},x.dpr[pid]||{});m[f]=v;if(more)Object.assign(m,more);if(f==='for'&&v&&!m.acct){const a=forAcct(v);if(a)m.acct=a}
      if(f==='ret'&&v){const p=dayPay(r.dpr);const row=p.rows.find(z=>z.id===pid);if(row){/* a return is money back: the DPR keeps it positive, the ledger shows it negative */}}
      H().sensPut('bbx','money',x);B().render2();return}
    const r=x.ex.find(z=>z.id===id);if(!r)return;
    if(f==='dt'){r.dt=v;moveTo(x,r,v);H().sensPut('bbx','money',x);B().render2();return}
    if(f==='amt'){const t=String(v).trim();const n=num(t.replace('−','-'));r.amt=t===''?'':n==null?r.amt:n;if(r.ret&&r.amt>0)r.amt=-r.amt}
    else if(f==='ret'){r.ret=!!v;if(typeof r.amt==='number')r.amt=v?-Math.abs(r.amt):Math.abs(r.amt)}
    else{r[f]=v;if(more)Object.assign(r,more);if(f==='for'&&v&&!r.acct){const a=forAcct(v);if(a)r.acct=a}}
    if(r.est&&((f==='amt'&&r.amt!=='')||((f==='rc'||f==='img')&&v)||(f==='rcn'&&String(v).trim()))){const n=real(x,r);if(editId===id)editId=n}
    H().sensPut('bbx','money',x);B().render2()}
  // receipts: a photo of the receipt kept as an image record (area budget); adding one marks the receipt in
  function pickPhoto(cb){const i=document.createElement('input');i.type='file';i.accept='image/*';
    i.onchange=async()=>{const f=i.files&&i.files[0];if(!f||!window.GroveImg)return;let o=null;try{o=await GroveImg.shrink(f,'photo')}catch(z){toast('This file can’t be opened here. Save it as JPG or PNG and try again.');return}
      if(!o){toast('This image is too detailed to keep. Try a smaller photo.');return}const id='i'+nid();H().put('img~'+id,{t:'img',ar:'budget',w:['budget','onset'],d:{u:o.u,w:o.w,h:o.h,n:String(f.name||'').slice(0,120),k:'rcpt',at:Date.now()}});H().flush();cb(id)};i.click()}
  // a petty cash card's own state, shared with On-Set → Purchases & Receipts
  function unMile(){const h=H();if(!h||!moneyOK()||!B().canEdit())return;const x=X();let ch=false;
    for(const r of x.ex)if(r.kind==='mile'){r.amt=num(r.amt)!=null?num(r.amt):mileAmt(r.mi,x);if(!r.desc||r.desc==='Mileage')r.desc=mileDesc(r);delete r.kind;ch=true}
    const days=new Set();for(const [id,r] of h._sens)if(id.startsWith('dprpay~'))for(const p of ((r.d||{}).rows||[])){const o=x.dpr[p.id];if(!o||o.kind!=='mile')continue;
      if(num(p.amt)==null)p.amt=String(mileAmt(o.mi,x));if(!p.what||p.what==='Mileage')p.what=mileDesc(o);delete o.kind;days.add(id.slice(7));ch=true}
    for(const d of days){const p=dayPay(d);putPay(d,p)}
    if(ch)h.sensPut('bbx','money',x)}
  function migrate(){unMile();const h=H();if(!h||!moneyOK())return false;const o=h.sens('os~pc');if(!o||o.moved||(!(o.env||[]).length&&!(o.rc||[]).length))return false;
    const x=X();const CAT={'Catering & Craft Services':'3207','Transportation':'3620','Mileage':'3620','Props':'2506','Wardrobe':'3314','Set Dressing':'2414','Hair & Makeup':'3410','Expendables':'2130','Equipment Rental':'2811','Locations':'3534','Office & Admin':'2130'};
    const nm=pid=>{try{const r=h.get(pid);return r&&r.d&&r.d.name||''}catch(z){return ''}};
    (o.env||[]).forEach((v,i)=>{if(!x.cards.find(c=>c.id==='pc_'+v.id))x.cards.push({id:'pc_'+v.id,name:'Petty cash · '+(nm(v.who)||'envelope '+(i+1)),kind:'PETTY',owner:'Production',holder:nm(v.who),float:num(v.fl),num:String(i+1)})});
    for(const r of (o.rc||[])){const k=String(r.d||'');if(!k)continue;const p=dayPay(k);const id='m'+r.id;if(p.rows.find(z=>z.id===id))continue;
      const mi=r.kind==='mile';p.rows.push({id,to:mi?'':String(r.what||''),what:mi?mileDesc(r):String(r.what||''),amt:mi?String(Math.round((num(r.mi)||0)*(num(o.rate)||mileRate(x))*100)/100):String(r.amt||''),rc:''});putPay(k,p);
      x.dpr[id]=Object.assign({card:r.env?'pc_'+r.env:'',acct:CAT[r.cat||suggestCat(r.what,r.kind)]||'',rc:!!r.photo},r.photo?{img:r.photo}:{},{})}
    h.sensPut('bbx','money',x);h.sensPut('os~pc','money',Object.assign({},o,{moved:Date.now()}));return true}
  function suggestCat(t,kind){if(kind==='mile')return 'Transportation';t=String(t||'').toLowerCase();if(/lunch|food|coffee|snack|craft|water|meal/.test(t))return 'Catering & Craft Services';if(/gas|toll|parking|uber|lyft|taxi/.test(t))return 'Transportation';if(/prop/.test(t))return 'Props';return ''}

  const unfold=()=>{const S=B().mv().secs||{};if(S.ledger===false)B().mvSet('secs',Object.assign({},S,{ledger:true}))};
  const foc=f=>{const go=()=>{const b=editId&&bare(editId);const el=b&&document.querySelector(`#pp [data-k="x.${CSS.escape(b)}.${f}"]`);if(el&&!el.disabled){el.focus({preventScroll:true});if(el.select&&el.type!=='date')try{el.select()}catch(z){}const r=document.querySelector(`#main tr[data-x="${CSS.escape(b)}"]`);if(r)r.scrollIntoView({block:'nearest'})}};setTimeout(go,40)};
  const api={
    vendorList(){return vendors(X())},
    // a page in a given state, without touching what's on screen (for Print & Reports)
    pageFor(){return printHTML()},
    // shared with the other parts
    X,mutX,entries,estimates,every,actual,open,used,real,forOf,bare,owed,total,checks,cardOf,cardName,acctName,acctOpts,dprRows,forOpts,forName,forAcct,forDept,DEPTS,DEPT_ACCT,title,
    addPurchase,setField,shootDay,pettyState,sugFloat,mileRate,rcCell,descOf,look,migrate,pickPhoto,dayPay,
    sec,seg,stat,tag,TC,md,wmd,iso,D,today,sm,par,addCss,
    secOpen(id,o,dflt){const cur=B().mv().secs||{};const w=cur[id];if((w==null?dflt:w)===o)return;B().mvSet('secs',Object.assign({},cur,{[id]:o}));const el=event&&event.target;if(el){const c=el.querySelector(':scope>summary .car');if(c)c.textContent=o?'▾':'▸'}},
    fold(id,o,d){api.secOpen(id,o,d);B().render2()},ui,
    sub(t){sub=t;if(t!=='Ledger')editId=null;B().render2()},filt(t){filt=t;B().render2()},week(w,o){wkO[w]=o;if(!o&&editId){const r=curRow();if(r&&wkOf(r.dt)===w)editId=null}B().render2()},
    // the expenses behind one actual (rec 80)
    only(ids,label){only=ids&&ids.length?{ids:new Set(ids),label:String(label||'')}:null;if(only){sub='Ledger';filt='All';forF='';editId=null;unfold()}else B().render2()},
    open2(ids,label){api.only(ids,label);B().tab('Expenses')},forF(v){forF=v;B().render2()},
    // the entries on these accounts
    idsOn(A,x){const S=new Set(A.map(String));return entries(x).filter(r=>S.has(String(r.acct))).map(r=>r.id)},
    // the docked panel: what's open, its words, and closing it (the cursor goes back to its row)
    panOn:()=>sub==='Ledger'&&!!curRow(),panHTML,leave(){editId=null},reset(){editId=null;only=null;forF='';filt='All';wkO={}},
    close(){const b=editId&&bare(editId);editId=null;B().render2();if(b)setTimeout(()=>focRow(b),30)},
    // K62: ⌘Return adds the next expense with the date and account of the one being edited
    cur(){return editId&&editId!=='?'?editId:null},
    addNext(){const r=editId&&editId!=='?'&&curRow();this.add(r?{dt:r.dt,acct:r.acct}:null)},
    // K46: ⇧⌘D duplicates the expense being edited (a new line with the same facts; the receipt stays on the first)
    dup(id){if(!moneyOK())return;const x=X();const r=every(x).find(z=>bare(z.id)===bare(id||editId));if(!r)return;
      const nw=addPurchase({dt:r.dt,ven:r.ven||'',desc:r.desc||'',acct:r.acct||'',card:r.card||'',amt:r.amt??'',rc:false},x);editId=nw;H().sensPut('bbx','money',x);B().render2();
      foc('ven')},
    add(c){only=null;sub='Ledger';filt='All';forF='';if(!moneyOK()){toast('You can view purchases, not add them');return}const x=X();unfold();const cd=x.cards.find(z=>z.kind==='PRODUCTION')||x.cards[0];const nw=addPurchase({dt:(c&&c.dt)||today(),ven:'',desc:'',acct:(c&&c.acct)||'',card:cd?cd.id:'',amt:'',rc:false},x);editId=nw;H().sensPut('bbx','money',x);B().render2();foc('ven')},
    // 1.8 (Shoot 65, 74): the ledger is the one place a purchase or a DPR payment is edited; other pages open its line here
    at(id){only=null;sub='Ledger';filt='All';forF='';editId=id;unfold();if(window.GroveBB)GroveBB.go('Expenses');else B().render2();setTimeout(()=>{const b=document.querySelector(`#main tr[data-x="${CSS.escape(bare(id))}"]`);if(b)b.scrollIntoView({block:'center'})},60)},
    vpAt(id){sub='Vendor Payments';editId=null;B().go('Expenses');setTimeout(()=>{const el=document.querySelector(`#main [data-k="vp.${CSS.escape(id)}.ven"]`);if(el){el.scrollIntoView({block:'center'});el.focus({preventScroll:true})}},60)},
    cardsAt(){sub='Cards';editId=null;if(window.GroveBB)GroveBB.go('Expenses');else B().render2()},
    addOn(dt,ret){if(window.GroveBB)GroveBB.go("Expenses");api.add({dt});if(ret&&editId)setField(editId,'ret',true)},
    // an expense opens in the docked panel, with the cursor in what was clicked (not on a phone, where the keyboard would cover it)
    stmRows,edit(id,ev,key){const tg=ev&&ev.target&&ev.target.closest?ev.target:null;const td=tg&&tg.closest('td');const f=key?'ven':td&&!tg.closest('.mo')?{dt:'dt',ve:'ven',de:'desc',fo:'for',ac:'acct',ca:'card',re:'rcn',n:'amt'}[td.classList[0]]:'';sub='Ledger';editId=id;B().render2();
      if(f&&window.innerWidth>700&&B().canEdit())foc(f);else if(window.innerWidth>700)focRow(bare(id))},
    recurOn(id,on){const r=every().find(z=>z.id===id);if(!r)return;mutX(x=>{const q=Object.assign({},x.recur||{});if(on)q[recKey(r)]=1;else delete q[recKey(r)];x.recur=q})},
    set:setField,
    rc(id,on){setField(id,'rc',!!on)},
    photo(id){if(!moneyOK())return;pickPhoto(pid=>setField(id,'img',pid,{rc:true}))},
    photoView(id){const r=entries().find(z=>z.id===id);if(!r||!r.img||!window.GroveImg||!GroveImg.has(r.img))return;
      modal(`<div class="upv"><div class="hd"><h2>Receipt · ${e(r.ven||r.desc||'')}</h2><button type="button" class="x" aria-label="Close" onclick="closeModal()">×</button></div><div class="im"><img src="${GroveImg.src(r.img)}" alt="Receipt" style="max-width:100%"></div><div class="ft">${B().canEdit()?`<button type="button" class="btn" onclick="closeModal();GroveBBX.photo('${r.id}')">Replace</button>`:''}</div></div>`)},
    returned(id){setField(id,'retDone',true)},
    del(id){if(!moneyOK())return;if(String(id).startsWith('dpr:')){const pid=id.slice(4);const x=X();const r=dprRows(x).find(z=>z.pid===pid);if(!r)return;const p=dayPay(r.dpr);p.rows=p.rows.filter(z=>z.id!==pid);putPay(r.dpr,p);delete x.dpr[pid];H().sensPut('bbx','money',x);editId=null;B().render2();return}
      editId=null;mutX(x=>{x.ex=x.ex.filter(r=>r.id!==id);for(const v of x.vp)if(v.paid===id)v.paid=null})},

    same(k){const [a,b]=k.split('|');const x=X();const E=every(x);const ra=E.find(r=>r.id===a),rb=E.find(r=>r.id===b);
      // keep the earlier one; a DPR payment always stays (its amount belongs to the DPR)
      let drop=(ra&&rb&&(ra.dt||'')>(rb.dt||''))?ra:rb;if(drop&&drop.dpr)drop=drop===ra?rb:ra;if(!drop||drop.dpr){api.fine(k);return}
      mutX(x=>{x.ex=x.ex.filter(r=>r.id!==drop.id)});toast(`Removed the ${md(drop.dt)} entry`)},
    fine(k){mutX(x=>{x.ok[k]=1})},
    // a vendor + amount that repeats on purpose (a subscription): never flagged as a duplicate
    recur(k){const [a]=k.split('|');const r=entries().find(z=>z.id===a);if(!r)return;mutX(x=>{x.recur=Object.assign({},x.recur||{},{[recKey(r)]:1})})},
    card(id,f,v){mutX(x=>{const c=x.cards.find(z=>z.id===id);if(!c)return false;if(f==='kind'){const o=['PRODUCTION','PERSONAL','PETTY'];c.kind=o[(o.indexOf(c.kind)+1)%3]}else if(f==='float'){const s=String(v).trim();c.float=s===''?null:num(s);if(c.float!=null&&!c.fdt)c.fdt=today()}else c[f]=v})},
    cardAdd(){mutX(x=>{x.cards.push({id:nid(),name:'',kind:'PRODUCTION',owner:'',holder:''})});setTimeout(()=>{const L=[...document.querySelectorAll('[data-k$=".name"]')].filter(i=>!i.value);if(L[0])L[0].focus()},30)},
    cardDel(id){mutX(x=>{x.cards=x.cards.filter(c=>c.id!==id)})},
    // imprest: refill a petty cash card by the receipts returned since its last top-up
    topUp(id){const x=X();const c=cardOf(x,id);if(!c)return;const P=pettyState(x,c,entries(x));if(!(P.since>0))return;mutX(x=>{x.top=(x.top||[]).concat([{id:nid(),card:id,dt:today(),amt:P.since}])});toast(`Topped up ${money(P.since)}`)},
    topDel(id){mutX(x=>{x.top=(x.top||[]).filter(t=>t.id!==id)})},
    stmPick(card){const i=document.createElement('input');i.type='file';i.accept='.csv,text/csv';i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;const t=await f.text();const R=stmRows(t,card);
      if(!R.length){toast('No charges found. The file needs Date, Description and Amount columns.');return}
      mutX(x=>{const have=new Set((x.stm||[]).map(m=>m.card+'|'+m.dt+'|'+m.amt+'|'+m.ven));x.stm=(x.stm||[]).concat(R.filter(m=>!have.has(m.card+'|'+m.dt+'|'+m.amt+'|'+m.ven)))});sub='Cards';toast(`${R.length} charges read`)};i.click()},
    stmAdd(mid){const x=X();const m=(x.stm||[]).find(z=>z.id===mid);if(!m)return;const ven=m.ven.replace(/\s*#\d+.*$/,'').replace(/\*.*$/,'').trim();
      addPurchase({dt:m.dt,ven:title(ven),desc:'',acct:'',card:m.card,amt:m.amt,ret:m.amt<0||undefined,rc:false},x);H().sensPut('bbx','money',x);B().render2()},
    stmIgnore(mid){mutX(x=>{const m=(x.stm||[]).find(z=>z.id===mid);if(m)m.ign=true})},
    vp(id,f,v){mutX(x=>{const p=x.vp.find(z=>z.id===id);if(!p)return false;if(f==='kind'){const o=['DUE','DEPOSIT','REFUNDABLE'];p.kind=o[(o.indexOf(p.kind||'DUE')+1)%3]}else if(f==='amt')p.amt=num(v);else p[f]=v})},
    vpAdd(){mutX(x=>{x.vp.push({id:nid(),ven:'',acct:'',due:'',kind:'DUE',amt:null,terms:''})})},
    vpDel(id){mutX(x=>{x.vp=x.vp.filter(v=>v.id!==id)})},
    // paid: the payment posts to Actual as a ledger line (a refundable deposit coming back closes it with no expense)
    vpPaid(id){mutX(x=>{const v=x.vp.find(z=>z.id===id);if(!v)return false;if(v.kind==='REFUNDABLE'){v.paid='back';return}
      const c=x.cards.find(z=>z.kind==='PRODUCTION')||x.cards[0];const r={id:nid(),at:Date.now(),dt:today(),ven:v.ven,desc:v.terms||'',acct:v.acct,card:c?c.id:'',amt:num(v.amt)||0,rc:false,dep:v.kind==='DEPOSIT'};if(v.nd)r.nd=v.nd;x.ex.push(r);v.paid=r.id})}};
  if(window.GroveGo&&GroveGo.view)GroveGo.view('budget','bbexp',()=>({sub,filt,showPaid}),o=>{({sub=sub,filt=filt,showPaid=showPaid}=o);filt=FILT.find(z=>z.toLowerCase()===String(filt).toLowerCase())||'All'});
  window.GroveBBX=api;
  const reg=()=>{if(!window.GroveBBMore){setTimeout(reg,50);return}GroveBBMore.reg('Expenses',{html})};reg();
})();
