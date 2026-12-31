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

  // ---------- data
  function X(){const h=H();return Object.assign({cards:[],ex:[],vp:[],dpr:{},ok:{}},clone((h&&h.sens('bbx'))||{}))}
  function mutX(fn,keep){if(!B().canEdit()){toast('You can view expenses, not change them');return}const x=X();if(fn(x)===false)return;H().sensPut('bbx','money',x);keep?0:B().render2()}
  const nid=()=>B().nid();
  // DPR payments → ledger lines (amounts stay the DPR's)
  function dprRows(x){const h=H();const out=[];if(!h)return out;
    for(const [id,r] of h._sens){if(!id.startsWith('dprpay~'))continue;const d=id.slice(7);const day=(typeof DAYS!=='undefined'&&DAYS[d])||{};
      for(const p of ((r.d||{}).rows||[])){const o=x.dpr[p.id]||{};const mile=o.kind==='mile';const a=num(p.amt)!=null?num(p.amt):mile?mileAmt(o.mi,x):null;if(a==null&&!mile&&!x.dpr[p.id])continue;
        out.push({id:'dpr:'+p.id,pid:p.id,dpr:d,dt:day.iso||'',ven:p.to||'',desc:mile&&(!p.what||p.what==='Mileage')?mileDesc(o):(p.what||''),acct:o.acct||'',card:o.card||((x.cards.find(c=>c.kind==='PETTY')||{}).id)||'',amt:o.ret?-Math.abs(a||0):(a||0),
          rc:!!(String(p.rc||'').trim()||o.rc||o.img),rcn:p.rc||'',img:o.img||'',for:o.for||'',retBy:o.retBy||'',retDone:!!o.retDone,ret:!!o.ret,nd:o.nd||'',tg:[]})}}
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
  function html(){addCss();migrate();setTimeout(()=>{if(window.GroveImg)GroveImg.fill(document.getElementById('main'))},0);const x=X(),ed=B().canEdit();const E=entries(x),ck=checks(x);const miss=E.filter(noRc).length;
    let h=`<div class="bb-bar"><h1 class="bb-h1">Expenses</h1>${seg(['Ledger','Cards','Vendor Payments'],sub,'GroveBBX.sub')}<div class="r">${ed?`<button class="bb-btn o" onclick="GroveBBX.add()">+ Expense</button>`:''}</div></div>
      <div class="bb-card bb-stats">${stat('Actual to date',money(total(x)))}${stat('Owed back',money(owed(x)),owed(x)?'bad':'')}${stat('Receipts missing',miss,miss?'bad':'')}${stat('Needs attention',ck.length,ck.length?'bad':'')}</div>`;
    if(sub==='Ledger')h+=checksHTML(x,ck)+ledgerHTML(x,E,ed);else if(sub==='Cards')h+=cardsHTML(x,E,ed);else h+=vpHTML(x,ed);
    return h+`<datalist id="bbVen">${vendors(x).map(v=>`<option value="${e(v)}">`).join('')}</datalist>`}

  function checksHTML(x,ck){if(!ck.length)return '';const where=r=>[md(r.dt),r.card?e(cardName(cardOf(x,r.card))):'',r.dpr?'DPR Day '+e(r.dpr):''].filter(Boolean).join(' · ');
    const body=ck.map(c=>c.kind==='dup'?`<div class="bb-chk"><span class="w">${e(c.d.a.ven)} · ${money(c.d.a.amt)}</span>${tag('DUPLICATE?')}<span>${where(c.d.a)} = ${where(c.d.b)}</span><span class="r"><button class="bb-btn s" onclick="GroveBBX.same('${c.d.k}')">Same purchase</button><button class="bb-btn s" onclick="GroveBBX.fine('${c.d.k}')">Both real</button><button class="bb-btn s" onclick="GroveBBX.recur('${c.d.k}')">Recurring</button></span></div>`
      :c.kind==='rc'?`<div class="bb-chk"><span class="w">${e(c.r.ven||c.r.desc||'Expense')} · ${money(c.r.amt)}</span>${tag('RECEIPT MISSING')}<span>${where(c.r)}</span><span class="r"><button class="bb-btn s" onclick="GroveBBX.photo('${c.r.id}')">Add photo</button><button class="bb-btn s" onclick="GroveBBX.rc('${c.r.id}',true)">Receipt in</button></span></div>`
      :c.kind==='retby'?`<div class="bb-chk"><span class="w">${e(c.r.ven||c.r.desc||'Purchase')} · ${money(c.r.amt)}</span>${tag('RETURN BY')}<span>${md(c.r.retBy)}${c.r.desc?' · '+e(c.r.desc):''}${c.r.card?' · '+e(cardName(cardOf(x,c.r.card))):''}</span><span class="r"><button class="bb-btn s" onclick="GroveBBX.returned('${c.r.id}')">Returned</button><button class="bb-btn s" onclick="GroveBBX.set('${c.r.id}','retBy','')">Keeping it</button></span></div>`
      :c.kind==='stm'?`<div class="bb-chk"><span class="w">${e(c.m.ven)} · ${sm(c.m.amt)}</span>${tag('NOT ENTERED')}<span>${md(c.m.dt)} · ${e(cardName(cardOf(x,c.m.card)))} statement</span><span class="r"><button class="bb-btn s" onclick="GroveBBX.stmAdd('${c.m.id}')">Add to ledger</button><button class="bb-btn s" onclick="GroveBBX.stmIgnore('${c.m.id}')">Not ours</button></span></div>`
      :`<div class="bb-chk"><span class="w">${e(c.r.ven||c.r.desc||'Expense')} · ${money(c.r.amt)}</span>${tag('NO ACCOUNT')}<span>${where(c.r)}</span><span class="r"><select class="bb-fld" onchange="GroveBBX.set('${c.r.id}','acct',this.value)">${acctOpts('')}</select></span></div>`).join('');
    return sec('chk','Needs attention',ck.length,body)}

  // a receipt: IN / MISSING tag (click to switch) and its photo
  const CAM=`<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3z" fill="#fff" stroke="#111" stroke-width="1.8"/><circle cx="12" cy="13" r="4" fill="none" stroke="#111" stroke-width="1.8"/></svg>`;
  function rcCell(r,ed){const has=r.img&&window.GroveImg&&GroveImg.has(r.img);if(r.ret)return '';
    return `<span style="display:inline-flex;gap:4px;align-items:center"><button class="bb-rc" style="line-height:1.2" ${ed?'':'disabled'} title="${r.rc?'Mark missing':'Mark in'}" onclick="GroveBBX.rc('${r.id}',${!r.rc})">${tag(r.rc?'RECEIPT IN':'RECEIPT MISSING')}</button>${has?`<button class="bb-rc" title="View receipt photo" onclick="GroveBBX.photoView('${r.id}')"><img data-img="${e(r.img)}" alt="Receipt" style="width:22px;height:22px;object-fit:cover;border:1px solid #111"></button>`:ed?`<button class="bb-rc" title="Add a receipt photo" aria-label="Add a receipt photo" onclick="GroveBBX.photo('${r.id}')">${CAM}</button>`:''}</span>`}
  const descOf=r=>r.desc;

  function ledgerHTML(x,E,ed){const th=B().theme(),ti=B().tint(th);
    const F={All:()=>true,'Production cards':r=>{const c=cardOf(x,r.card);return !c||c.kind==='PRODUCTION'},'Personal cards':r=>{const c=cardOf(x,r.card);return c&&c.kind==='PERSONAL'},'Petty cash':r=>{const c=cardOf(x,r.card);return c&&c.kind==='PETTY'},Returns:r=>r.ret||r.amt<0||(r.retBy&&!r.retDone)}[filt]||(()=>true);
    const FF=only?(r=>only.ids.has(r.id)):forF?(r=>forDept(r.for)===forF||r.for===forF):(()=>true);
    const L=every(x).filter(F).filter(FF).reverse();const dts=E.map(r=>r.dt).filter(Boolean).sort();
    const cardSel=r=>`<select class="bb-sel" ${ed?'':'disabled'} onchange="GroveBBX.set('${r.id}','card',this.value)"><option value="">Card…</option>${x.cards.map(c=>`<option value="${c.id}" ${c.id===r.card?'selected':''}>${e(cardName(c))}</option>`).join('')}</select>`;
    const inp=(r,f,v,cls,ph,type)=>`<input class="bb-ci ${cls||''}" ${type?`type="${type}"`:''} ${f==='ven'?'list="bbVen"':''} data-k="x.${r.id}.${f}" value="${e(v??'')}" ${ph?`placeholder="${ph}"`:''} ${ed?'':'disabled'} onchange="GroveBBX.set('${r.id}','${f}',this.value)">`;
    const PROB=['RETURN BY','OWED'],WORD={ESTIMATE:'Estimate',DEPOSIT:'Deposit',RETURN:'Return',RECURRING:'Recurring',REIMBURSED:'Reimbursed'};
    let rows=L.map(r=>{const c=cardOf(x,r.card);const T=look(r,x);
      if(r.id!==editId||!ed){const words=T.filter(t=>WORD[t]).map(t=>WORD[t]);const go=ed?`onclick="GroveBBX.edit('${r.id}',event)"`:'';
        return `<tr class="bb-xr" ${go} style="${ed?'cursor:pointer':''}"><td style="width:128px;white-space:nowrap">${e(md(r.dt)||'')}</td><td style="width:170px;font-weight:700">${e(r.ven||'')}</td>
        <td class="desc">${e(r.desc||'')}${words.length?' · '+words.join(' · '):''} ${T.filter(t=>PROB.includes(t)).map(t=>t==='RETURN BY'?`<span class="bb-tag" style="background:${TC[t]}">RETURN BY ${e(md(r.retBy).toUpperCase())}</span>`:tag(t)).join('')}</td>
        <td style="width:150px">${e(String(r.for||'').toLowerCase().replace(/(^|[\s&])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/^Ad /,'AD '))}</td><td style="width:200px">${r.acct?e(acctName(r.acct)||r.acct):tag('NO ACCOUNT')}</td><td style="width:190px">${e(cardName(c))}</td>
        <td style="width:150px" onclick="event.stopPropagation()">${r.ret||r.nr?'':r.est?rcCell(r,ed):r.rc?`<span style="display:inline-flex;gap:6px;align-items:center"><b title="Receipt in">✓</b>${r.img&&window.GroveImg&&GroveImg.has(r.img)?`<button class="bb-rc" title="View receipt photo" onclick="GroveBBX.photoView('${r.id}')"><img data-img="${e(r.img)}" alt="Receipt" style="width:22px;height:22px;object-fit:cover;border:1px solid #111"></button>`:''}</span>`:rcCell(r,ed)}</td>
        <td class="n" style="width:110px">${r.amt===''||r.amt==null?'':sm(r.amt)}</td>
        <td style="width:30px;text-align:right" onclick="event.stopPropagation()"><button class="bb-more" aria-label="More" onclick="GroveBBX.menu('${r.id}',event)">⋯</button>${mOpen===r.id?menuHTML(r,x):''}</td></tr>`}
      return `<tr class="bb-xe"><td style="width:128px">${inp(r,'dt',r.dt,'','','date')}</td><td style="width:170px">${inp(r,'ven',r.ven,'','Vendor')}</td>
        <td class="desc"><span style="display:flex;align-items:center;flex-wrap:wrap;gap:2px 0"><span style="flex:1 1 150px;min-width:150px">${inp(r,'desc',r.desc,'','Description')}</span>${T.filter(t=>PROB.includes(t)).map(t=>t==='RETURN BY'?`<span class="bb-tag" style="background:${TC[t]}">RETURN BY ${e(md(r.retBy).toUpperCase())}</span>`:tag(t)).join('')}</span></td>
        <td style="width:150px"><select class="bb-sel" style="width:100%" ${ed?'':'disabled'} onchange="GroveBBX.set('${r.id}','for',this.value)">${forOpts(r.for||'')}</select></td>
        <td style="width:200px"><select class="bb-sel" style="width:100%" ${ed?'':'disabled'} onchange="GroveBBX.set('${r.id}','acct',this.value)">${acctOpts(r.acct)}</select></td>
        <td style="width:190px">${cardSel(r)}</td>
        <td style="width:150px">${rcCell(r,ed)}${r.ret?'':`<input class="bb-ci" data-k="x.${r.id}.rcn" value="${e(r.rcn||'')}" placeholder="Receipt #" aria-label="Receipt number" style="display:block;margin-top:4px;width:128px" ${ed?'':'disabled'} onchange="GroveBBX.set('${r.id}','rcn',this.value)">`}</td>
        <td style="width:110px">${inp(r,'amt',r.amt===''||r.amt==null?'':sm(r.amt),'n','$0.00')}</td>
        <td style="width:30px;text-align:right"><button class="bb-more" aria-label="More" onclick="GroveBBX.menu('${r.id}',event)">⋯</button>${mOpen===r.id?menuHTML(r,x):''}</td></tr>`}).join('');
    if(!L.length)rows=`<tr><td colspan="9" style="padding:16px 10px;font-weight:700">${every(x).length?'Nothing here.':'No expenses yet.'}</td></tr>`;
    const tot=Math.round(L.reduce((s,r)=>s+(r.est?0:r.amt),0)*100)/100;
    let side='';if(forF&&!only){const acct=DEPT_ACCT[forF];const cat=acct?String(Math.floor(+acct/100)*100):'';const X=B().calc();const bud=cat&&X.cat[cat]?X.cat[cat].t:0;const C=B().chart();
      side=`<div class="bb-card bb-stats" style="margin:0 14px 10px">${stat(e(title(forF))+' · bought',sm(tot))}${stat('Budget · '+e(cat+' '+((C[cat]||{}).name||'')),money(bud))}${stat('Left',sm(Math.round((bud-tot)*100)/100),bud-tot<0?'bad':'')}</div>`}
    const fsel=`<select class="bb-fld" style="margin-left:8px" onchange="GroveBBX.forF(this.value)"><option value="">For · everyone</option>${DEPTS.map(d=>`<option value="${e(d)}" ${forF===d?'selected':''}>For · ${e(title(d))}</option>`).join('')}</select>`;
    const body=`<div style="padding:0 14px 10px;display:flex;align-items:center;flex-wrap:wrap;gap:6px">${seg(['All','Production cards','Personal cards','Petty cash','Returns'],filt,'GroveBBX.filt')}${only?`<span class="bb-chip" style="margin:0;font-size:12.5px;padding:3px 8px">${e(only.label)} <button type="button" class="bb-more" style="font-size:12px" aria-label="Show Every Expense" onclick="GroveBBX.only(null)">✕</button></span>`:fsel}</div>${side}<div style="overflow:visible"><table class="bb-t"><thead><tr>${['Date','Vendor','Description','For','Account','Card','Receipt','Amount',''].map((c,i)=>`<th style="background:${th};${i===7?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows}
      <tr class="bb-tot"><td colspan="7" style="background:${ti}">${only?'Total · '+e(only.label):filt==='All'&&!forF?'Total to Actual':'Total · '+e([filt!=='All'?filt:'',forF?title(forF):''].filter(Boolean).join(' · '))}</td><td class="n" style="background:${ti}">${sm(tot)}</td><td style="background:${ti}"></td></tr></tbody></table></div>`;
    return sec('ledger','Ledger',`${every(x).length}${dts.length?` · ${md(dts[0])} – ${md(dts[dts.length-1])}`:''}`,body)}
  let mOpen=null,forF='',editId=null,only=null;
  function menuHTML(r,x){const c=cardOf(x,r.card);const ck=(k,l,v)=>`<label><input type="checkbox" ${v?'checked':''} onchange="GroveBBX.set('${r.id}','${k}',this.checked)"><span>${l}</span></label>`;
    return `<div class="bb-pop" style="right:0;top:24px" onclick="event.stopPropagation()"><h4>${e(r.ven||'Expense')}</h4>${r.dpr?`<div class="bb-f" style="padding:0 0 6px">Shoot day ${e(r.dpr)} · also on that day's DPR</div>`:''}
      ${ck('dep','Deposit',r.dep)}${ck('ret','Return · money back',r.ret)}${c&&c.kind==='PERSONAL'?ck('reimb','Reimbursed',r.reimb):''}
      <label style="cursor:default"><span>Return by</span><input type="date" class="bb-fld" style="margin-left:auto" value="${e(r.retBy||'')}" onchange="GroveBBX.set('${r.id}','retBy',this.value)"></label>
      <div class="ft"><button class="bb-btn s" onclick="GroveBBX.del('${r.id}')">Delete</button></div></div>`}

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
  function cardsHTML(x,E,ed){const th=B().theme();const sug=sugFloat(x);
    const rows=x.cards.map(c=>{const mine=E.filter(r=>r.card===c.id);const ch=Math.round(mine.reduce((s,r)=>s+r.amt,0)*100)/100;const rc=mine.filter(r=>r.rc).length,mi=mine.filter(noRc).length;
      const ow=c.kind==='PERSONAL'?Math.round(mine.filter(r=>!r.reimb&&r.amt>0).reduce((s,r)=>s+r.amt,0)*100)/100:0;const P=c.kind==='PETTY'?pettyState(x,c,E):null;
      const inp=(f,v,ph,w)=>`<input class="bb-ci" data-k="cd.${c.id}.${f}" value="${e(v||'')}" placeholder="${ph}" ${ed?'':'disabled'} style="${w?'width:'+w:''}" onchange="GroveBBX.card('${c.id}','${f}',this.value)">`;
      const fl=c.float!=null&&c.float!=='';
      const fi=(f,v,w,ph,bold,type)=>ed?`<input class="bb-fld" ${type?`type="${type}"`:''} style="width:${w};${bold?'font-weight:900':''}" value="${e(v||'')}" placeholder="${ph||''}" onchange="GroveBBX.card('${c.id}','${f}',this.value)">`:`<b>${e(v||'')}</b>`;
      const pet=P?`<tr><td colspan="9" style="background:#faf3e6;padding:6px 14px"><span class="bb-f" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span>Envelope # ${fi('num',c.num,'46px')}</span><span>Float ${fi('float',fl?money(num(c.float)):'','100px',sug!=null?money(sug):'$0.00',fl)}</span>${fl?`<span>Issued ${fi('fdt',c.fdt,'140px','',false,'date')}</span>`:'<span>No float · purchases come out of pocket or the card</span>'}${P.topped?`<span>Topped up ${money(P.topped)}</span>`:''}</span></td></tr>`:'';
      const leftH=P?(fl||P.topped?`<span class="${P.left<0?'bb-bad':''}">${sm(P.left)} left</span>`:''):'';
      return `<tr><td style="font-weight:900">${inp('name',c.name,'Card name')}</td><td><button class="bb-rc" style="line-height:1.2" ${ed?'':'disabled'} title="Production · personal · petty cash" onclick="GroveBBX.card('${c.id}','kind')">${tag(c.kind==='PETTY'?'PETTY CASH':c.kind)}</button></td>
        <td>${inp('owner',c.owner,'Belongs to')}</td><td>${inp('holder',c.holder,'Held by')}</td>
        <td class="n">${money(ch)}</td><td class="n">${rc||''}</td><td class="n ${mi?'bb-bad':''}">${mi||''}</td><td class="n ${ow?'bb-bad':''}">${ow?money(ow):leftH}</td>
        <td style="width:210px;text-align:right">${P&&ed&&fl?`<button class="bb-btn s" ${P.since>0?'':'disabled'} title="Refill by the receipts returned since the last top-up" onclick="GroveBBX.topUp('${c.id}')">Top up ${P.since>0?money(P.since):''}</button>`:''}${ed&&!mine.length?`<button class="bb-more" style="visibility:visible" aria-label="Delete card" onclick="GroveBBX.cardDel('${c.id}')">✕</button>`:''}
          ${ed?`<button class="bb-btn s" style="margin-left:6px" title="Import a card statement (.csv) and match it to the ledger" onclick="GroveBBX.stmPick('${c.id}')">Statement</button>`:''}</td></tr>${pet}`}).join('');
    const miss=E.filter(noRc).length;
    const tops=(x.top||[]).slice().sort((a,b)=>(b.dt||'').localeCompare(a.dt||''));
    let h=sec('cards','Cards',`${x.cards.length}${miss?` · ${miss} missing receipt${miss===1?'':'s'}`:''}`,`<table class="bb-t"><thead><tr>${['Card','','Belongs to','Held by','Charged','Receipts','Missing','Owed back · left',''].map((c,i)=>`<th style="background:${th};${i>=4&&i<=7?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="9" style="padding:16px 10px;font-weight:700">No cards yet.</td></tr>`}</tbody></table>${ed?`<div style="padding:10px 14px;display:flex;gap:8px;align-items:center"><button class="bb-btn s" onclick="GroveBBX.cardAdd()">+ Card</button></div>`:''}`);
    if(tops.length)h+=sec('tops','Top-ups',tops.length,`<table class="bb-t"><thead><tr>${['Date','Card','Amount',''].map((c,i)=>`<th style="background:${th};${i===2?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${tops.map(t=>`<tr><td>${e(wmd(t.dt))}</td><td style="font-weight:700">${e(cardName(cardOf(x,t.card)))}</td><td class="n">${money(+t.amt||0)}</td><td style="width:30px">${ed?`<button class="bb-more" style="visibility:visible" aria-label="Remove top-up" onclick="GroveBBX.topDel('${t.id}')">✕</button>`:''}</td></tr>`).join('')}</tbody></table>`,'',false);
    if((x.stm||[]).length)h+=stmHTML(x,E);
    return h}

  // ---------- card statements: import a CSV, match each charge to the ledger (same card and amount within 7 days)
  const WIN=7; // days; my assumption, editable later if she wants
  function stmMatch(x,E){E=E||entries(x);const used=new Set();const M={};
    for(const m of (x.stm||[]).slice().sort((a,b)=>(a.dt||'').localeCompare(b.dt||''))){if(m.ign)continue;const dm=D(m.dt);
      const c=E.filter(r=>!used.has(r.id)&&r.card===m.card&&Math.abs(r.amt-m.amt)<0.005&&(!dm||!D(r.dt)||Math.abs(D(r.dt)-dm)<=WIN*864e5));
      if(c.length){c.sort((a,b)=>Math.abs(D(a.dt)-dm)-Math.abs(D(b.dt)-dm));used.add(c[0].id);M[m.id]=c[0].id}}
    return M}
  function stmChecks(x){const M=stmMatch(x);return (x.stm||[]).filter(m=>!m.ign&&!M[m.id]).map(m=>({kind:'stm',m}))}
  function stmHTML(x,E){const th=B().theme();const M=stmMatch(x,E);const L=(x.stm||[]).slice().sort((a,b)=>(b.dt||'').localeCompare(a.dt||''));const un=L.filter(m=>!m.ign&&!M[m.id]).length;
    return sec('stm','Card statements',`${L.length} charges${un?` · ${un} not entered`:''}`,`<table class="bb-t"><thead><tr>${['Date','Card','Statement says','Amount','Ledger'].map((c,i)=>`<th style="background:${th};${i===3?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${L.map(m=>{const r=M[m.id]&&E.find(z=>z.id===M[m.id]);
      return `<tr><td>${e(md(m.dt))}</td><td>${e(cardName(cardOf(x,m.card)))}</td><td style="font-weight:700">${e(m.ven)}</td><td class="n">${sm(m.amt)}</td><td>${m.ign?'Not ours':r?`${tag('MATCHED')} ${e(r.ven||r.desc)} · ${e(md(r.dt))}`:`${tag('NOT ENTERED')} <button class="bb-btn s" onclick="GroveBBX.stmAdd('${m.id}')">Add to ledger</button>`}</td></tr>`}).join('')}</tbody></table>`,'',false)}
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

  function vpHTML(x,ed){const th=B().theme();const up=x.vp.filter(v=>!v.paid).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));const paid=x.vp.filter(v=>v.paid);
    const tot=up.reduce((s,v)=>s+(num(v.amt)||0),0);
    const row=v=>{const inp=(f,val,ph,cls,type)=>`<input class="bb-ci ${cls||''}" ${type?`type="${type}"`:''} ${f==='ven'?'list="bbVen"':''} data-k="vp.${v.id}.${f}" value="${e(val??'')}" placeholder="${ph}" ${ed&&!v.paid?'':'disabled'} onchange="GroveBBX.vp('${v.id}','${f}',this.value)">`;
      return `<tr><td style="font-weight:700"><span style="display:flex;align-items:center">${inp('ven',v.ven,'Vendor')}${v.ven&&!B().vendTerms(v.ven)?`<span class="bb-tag" style="background:#b00012" title="Payment terms not known yet">TERMS?</span>`:''}</span></td><td style="width:210px"><select class="bb-sel" style="width:100%" ${ed&&!v.paid?'':'disabled'} onchange="GroveBBX.vp('${v.id}','acct',this.value)">${acctOpts(v.acct)}</select></td>
        <td style="width:130px">${inp('due',v.due,'','','date')}</td><td style="width:110px">${v.paid?tag('PAID'):`<button class="bb-rc" style="line-height:1.2" ${ed?'':'disabled'} title="Due · deposit · refundable" onclick="GroveBBX.vp('${v.id}','kind')">${tag(v.kind||'DUE')}</button>`}</td>
        <td>${v.ven?`<select class="bb-sel" style="width:100%" ${ed&&!v.paid?'':'disabled'} onchange="GroveBB.saveVend(${e(JSON.stringify(v.ven))},{pays:this.value});GroveBB.render2()"><option value="">${e(v.terms||'')}</option>${B().PAYS.map(([k,l])=>`<option value="${k}" ${(B().vendTerms(v.ven)||{}).pays===k?'selected':''}>${l}</option>`).join('')}</select>`:inp('terms',v.terms,'Payment timing')}</td><td style="width:110px">${inp('amt',v.amt!=null&&v.amt!==''?money(num(v.amt)):'','$0.00','n')}</td>
        <td style="width:150px;text-align:right">${!v.paid&&ed?(v.kind==='REFUNDABLE'?`<button class="bb-btn s" onclick="GroveBBX.vpPaid('${v.id}')">Back</button>`:`<button class="bb-btn s" onclick="GroveBBX.vpPaid('${v.id}')">Paid</button>`):''}${ed?`<button class="bb-more" style="visibility:visible" aria-label="Delete" onclick="GroveBBX.vpDel('${v.id}')">✕</button>`:''}</td></tr>`};
    const head=`<thead><tr>${['Vendor','Account','Due','','Payment timing','Amount',''].map((c,i)=>`<th style="background:${th};${i===5?'text-align:right':''}">${c}</th>`).join('')}</tr></thead>`;
    let h=sec('vp','Vendor Payments',`${up.length} upcoming · ${money(tot)}`,`<table class="bb-t">${head}<tbody>${up.map(row).join('')||`<tr><td colspan="7" style="padding:16px 10px;font-weight:700">Nothing upcoming.</td></tr>`}</tbody></table>${ed?`<div style="padding:10px 14px"><button class="bb-btn s" onclick="GroveBBX.vpAdd()">+ Payment</button></div>`:''}`);
    if(paid.length)h+=sec('vpp','Paid',paid.length,`<table class="bb-t">${head}<tbody>${paid.map(row).join('')}</tbody></table>`,'',false);
    return h}

  // ---------- open/close menus
  document.addEventListener('click',ev=>{if(mOpen&&!ev.target.closest('.bb-pop')){mOpen=null;B().render2();return}if(editId&&document.querySelector('tr.bb-xe')&&!ev.target.closest('tr.bb-xe,.bb-pop,.bb-xr')&&document.body.contains(ev.target)){editId=null;B().render2()}});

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
  function setField(id,f,v,more){{const r=every().find(z=>bare(z.id)===bare(id));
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
    H().sensPut('bbx','money',x);mOpen=null;B().render2()}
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

  const api={
    vendorList(){return vendors(X())},
    // a page in a given state, without touching what's on screen (for Print & Reports)
    pageFor(o){const k=[sub,filt,forF,only];only=null;sub=o.sub||'Ledger';filt=o.filt||'All';forF=o.forF||'';try{return html()}finally{[sub,filt,forF,only]=k}},
    // shared with the other parts
    X,mutX,entries,estimates,every,actual,open,used,real,forOf,bare,owed,total,checks,cardOf,cardName,acctName,acctOpts,dprRows,forOpts,forName,forAcct,forDept,DEPTS,DEPT_ACCT,title,
    addPurchase,setField,shootDay,pettyState,sugFloat,mileRate,rcCell,descOf,look,migrate,pickPhoto,dayPay,
    sec,seg,stat,tag,TC,md,wmd,iso,D,today,sm,par,addCss,
    secOpen(id,o,dflt){const cur=B().mv().secs||{};const w=cur[id];if((w==null?dflt:w)===o)return;B().mvSet('secs',Object.assign({},cur,{[id]:o}));const el=event&&event.target;if(el){const c=el.querySelector(':scope>summary .car');if(c)c.textContent=o?'▾':'▸'}},
    sub(t){sub=t;mOpen=null;B().render2()},filt(t){filt=t;B().render2()},
    // the expenses behind one actual (rec 80)
    only(ids,label){only=ids&&ids.length?{ids:new Set(ids),label:String(label||'')}:null;if(only){sub='Ledger';filt='All';forF='';mOpen=null;editId=null;try{const b=B().BB();if(b.secs&&b.secs.ledger===false)b.secs.ledger=true}catch(z){}}else B().render2()},forF(v){forF=v;B().render2()},
    // K62: ⌘Return adds the next expense with the date and account of the one being edited
    cur(){return editId&&editId!=='?'?editId:null},
    addNext(){const r=editId&&editId!=='?'&&entries(X()).find(z=>z.id===editId);this.add(r?{dt:r.dt,acct:r.acct}:null)},
    // K46: ⇧⌘D duplicates the expense being edited (a new line with the same facts; the receipt stays on the first)
    dup(id){if(!moneyOK())return;const x=X();const r=every(x).find(z=>z.id===(id||editId));if(!r)return;
      const nw=addPurchase({dt:r.dt,ven:r.ven||'',desc:r.desc||'',acct:r.acct||'',card:r.card||'',amt:r.amt??'',rc:false},x);editId=nw;H().sensPut('bbx','money',x);B().render2();
      setTimeout(()=>{const i=document.querySelector('tr.bb-xe [data-k$=".ven"]');if(i)i.focus()},60)},
    add(c){only=null;sub='Ledger';filt='All';forF='';if(!moneyOK()){toast('You can view purchases, not add them');return}const x=X();try{const b=B().BB();if(b.secs&&b.secs.ledger===false){b.secs.ledger=true}}catch(z){}const cd=x.cards.find(z=>z.kind==='PRODUCTION')||x.cards[0];const nw=addPurchase({dt:(c&&c.dt)||today(),ven:'',desc:'',acct:(c&&c.acct)||'',card:cd?cd.id:'',amt:'',rc:false},x);editId=nw||'?';H().sensPut('bbx','money',x);B().render2();
      setTimeout(()=>{const d=document.querySelector('details.bb-sec:has([data-k$=".ven"])');if(d&&!d.open)d.open=true;if(editId==='?'){const E=entries(X()).filter(r=>!r.ven&&!r.desc);if(E.length){editId=E[E.length-1].id;B().render2()}}const L=[...document.querySelectorAll('[data-k^="x."][data-k$=".ven"]')].filter(i=>!i.value);const i=L[0];if(i){i.scrollIntoView({block:'center'});i.focus()}},60)},
    // 1.8 (Shoot 65, 74): the ledger is the one place a purchase or a DPR payment is edited; other pages open its line here
    at(id){only=null;sub='Ledger';filt='All';forF='';mOpen=null;editId=id;try{const b=B().BB();if(b.secs&&b.secs.ledger===false)b.secs.ledger=true}catch(z){}if(window.GroveBB)GroveBB.go('Expenses');else B().render2()},
    cardsAt(){sub='Cards';mOpen=null;if(window.GroveBB)GroveBB.go('Expenses');else B().render2()},
    addOn(dt,ret){if(window.GroveBB)GroveBB.go("Expenses");api.add({dt});if(ret&&editId&&editId!=='?')setField(editId,'ret',true)},
    stmRows,edit(id,ev){editId=id;B().render2();const f=ev&&ev.target.closest('td');const i=f?[...f.parentNode.children].indexOf(f):1;setTimeout(()=>{const tr=document.querySelector('tr.bb-xe');const c=tr&&tr.children[i];const el=c&&c.querySelector('input,select');if(el)el.focus()},30)},
    set:setField,
    rc(id,on){setField(id,'rc',!!on)},
    photo(id){if(!moneyOK())return;pickPhoto(pid=>setField(id,'img',pid,{rc:true}))},
    photoView(id){const r=entries().find(z=>z.id===id);if(!r||!r.img||!window.GroveImg||!GroveImg.has(r.img))return;
      modal(`<div class="upv"><div class="hd"><h2>Receipt · ${e(r.ven||r.desc||'')}</h2><button type="button" class="x" aria-label="Close" onclick="closeModal()">×</button></div><div class="im"><img src="${GroveImg.src(r.img)}" alt="Receipt" style="max-width:100%"></div><div class="ft">${B().canEdit()?`<button type="button" class="btn" onclick="closeModal();GroveBBX.photo('${r.id}')">Replace</button>`:''}</div></div>`)},
    returned(id){setField(id,'retDone',true)},
    del(id){if(!moneyOK())return;if(String(id).startsWith('dpr:')){const pid=id.slice(4);const x=X();const r=dprRows(x).find(z=>z.pid===pid);if(!r)return;const p=dayPay(r.dpr);p.rows=p.rows.filter(z=>z.id!==pid);putPay(r.dpr,p);delete x.dpr[pid];H().sensPut('bbx','money',x);mOpen=null;B().render2();return}
      mutX(x=>{x.ex=x.ex.filter(r=>r.id!==id);for(const v of x.vp)if(v.paid===id)v.paid=null});mOpen=null},
    menu(id,ev){ev.stopPropagation();mOpen=mOpen===id?null:id;B().render2()},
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
  if(window.GroveGo&&GroveGo.view)GroveGo.view('budget','bbexp',()=>({sub,filt,showPaid}),o=>{({sub=sub,filt=filt,showPaid=showPaid}=o)});
  window.GroveBBX=api;
  const reg=()=>{if(!window.GroveBBMore){setTimeout(reg,50);return}GroveBBMore.reg('Expenses',{html})};reg();
})();
