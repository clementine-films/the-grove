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
  const TC={DEPOSIT:'#2b3a67',OWED:'#b00012',REIMBURSED:'#1f6b2a',RETURN:'#6b4f1d','DUPLICATE?':'#b00012','NO RECEIPT':'#b00012',PRODUCTION:'#3c4650',PERSONAL:'#5b2a3c','PETTY CASH':'#1f4e3d',DPR:'#bd5103',DUE:'#b00012',REFUNDABLE:'#1f4e3d',OVER:'#b00012',ALLOW:'#6b4f1d',LOCKED:'#111',PAID:'#1f6b2a','NO ACCOUNT':'#b00012'};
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
    return `<details class="bb-sec" ${open?'open':''} ontoggle="GroveBBX.secOpen('${id}',this.open,${dflt!==false})"><summary><span class="car">${open?'▾':'▸'}</span><b class="t">${title}</b><span class="cn">${count||''}</span>${right?`<span class="r" onclick="event.stopPropagation()">${right}</span>`:''}</summary>${body}</details>`}
  const stat=(l,v,cls)=>`<div><span class="bb-lbl">${l}</span><b class="${cls||''}">${v}</b></div>`;

  // ---------- data
  function X(){const h=H();return Object.assign({cards:[],ex:[],vp:[],dpr:{},ok:{}},clone((h&&h.sens('bbx'))||{}))}
  function mutX(fn,keep){if(!B().canEdit()){toast('You can view expenses, not change them');return}const x=X();if(fn(x)===false)return;H().sensPut('bbx','money',x);keep?0:B().render2()}
  const nid=()=>B().nid();
  // DPR payments → ledger lines (amounts stay the DPR's)
  function dprRows(x){const h=H();const out=[];if(!h)return out;
    for(const [id,r] of h._sens){if(!id.startsWith('dprpay~'))continue;const d=id.slice(7);const day=(typeof DAYS!=='undefined'&&DAYS[d])||{};
      for(const p of ((r.d||{}).rows||[])){const a=num(p.amt);if(a==null)continue;const o=x.dpr[p.id]||{};
        out.push({id:'dpr:'+p.id,pid:p.id,dpr:d,dt:day.iso||'',ven:p.to||'',desc:p.what||'',acct:o.acct||'',card:o.card||((x.cards.find(c=>c.kind==='PETTY')||{}).id)||'',amt:a,rc:!!String(p.rc||'').trim(),tg:[]})}}
    return out}
  function cardOf(x,id){return x.cards.find(c=>c.id===id)||null}
  const cardName=c=>c?c.name||'Card':'';
  function entries(x){x=x||X();return x.ex.map(r=>Object.assign({},r)).concat(dprRows(x)).sort((a,b)=>(a.dt||'0').localeCompare(b.dt||'0')||(a.at||0)-(b.at||0))}
  // what each entry shows: tags, owed back
  function look(r,x){const c=cardOf(x,r.card);const T=[];if(r.dep)T.push('DEPOSIT');if(r.ret)T.push('RETURN');
    if(c&&c.kind==='PERSONAL'&&r.amt>0){T.push(r.reimb?'REIMBURSED':'OWED')}if(r.dpr)T.push('DPR');if(!r.rc&&!r.ret)T.push('NO RECEIPT');return T}
  function owed(x){let t=0;for(const r of entries(x)){const c=cardOf(x,r.card);if(c&&c.kind==='PERSONAL'&&!r.reimb&&r.amt>0)t+=r.amt}return Math.round(t*100)/100}
  // possible duplicates: same vendor and amount within 3 days, not already marked fine
  function dups(x){const E=entries(x).filter(r=>!r.ret&&r.amt>0&&r.ven);const out=[];
    for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const a=E[i],b=E[j];if(a.ven.trim().toLowerCase()!==b.ven.trim().toLowerCase()||Math.abs(a.amt-b.amt)>0.004)continue;
      const da=D(a.dt),db=D(b.dt);if(da&&db&&Math.abs(db-da)>3*864e5)continue;if(a.card===b.card&&(a.desc||'').trim().toLowerCase()!==(b.desc||'').trim().toLowerCase())continue;const k=[a.id,b.id].sort().join('|');if(x.ok[k])continue;out.push({k,a,b})}return out}
  function checks(x){const L=[];for(const d of dups(x))L.push({kind:'dup',d});for(const r of entries(x)){if(!r.rc&&!r.ret)L.push({kind:'rc',r});if(!r.acct)L.push({kind:'acct',r})}return L}
  function actual(x){x=x||X();const A={};for(const r of entries(x)){if(!r.acct)continue;A[r.acct]=Math.round(((A[r.acct]||0)+r.amt)*100)/100}return A}
  function open(x){x=x||X();const O={};for(const v of x.vp){if(v.paid||v.kind==='REFUNDABLE'||!v.acct)continue;O[v.acct]=Math.round(((O[v.acct]||0)+(num(v.amt)||0))*100)/100}return O}
  function total(x){return Math.round(entries(x).reduce((s,r)=>s+r.amt,0)*100)/100}
  function vendors(x){const s=new Set();try{for(const r of H().all('pp')){const d=r.d||{};if(d.kind==='vendor'&&(d.company||d.name))s.add(d.company||d.name)}}catch(z){}for(const r of entries(x))if(r.ven)s.add(r.ven);for(const v of x.vp)if(v.ven)s.add(v.ven);return [...s].sort()}
  function acctOpts(sel){const C=B().chart();let h=`<option value="">Account…</option>`;for(const c in C){const acc=Object.values(C[c].acc).filter(a=>!a.hide);if(!acc.length)continue;
      h+=`<optgroup label="${c} ${e(C[c].name)}">${acc.map(a=>`<option value="${a.code}" ${String(sel)===String(a.code)?'selected':''}>${a.code} ${e(a.name)}</option>`).join('')}</optgroup>`}return h}
  const acctName=a=>{const ac=a&&B().acctOf(a);return ac?`${a} ${ac.name}`:''};

  // ---------- page
  let sub='Ledger',filt='All',showPaid=false;
  function html(){addCss();const x=X(),ed=B().canEdit();const E=entries(x),ck=checks(x);const miss=E.filter(r=>!r.rc&&!r.ret).length;
    let h=`<div class="bb-bar"><h1 class="bb-h1">Expenses</h1>${seg(['Ledger','Cards','Vendor Payments'],sub,'GroveBBX.sub')}<div class="r">${ed?`<button class="bb-btn o" onclick="GroveBBX.add()">+ Expense</button>`:''}</div></div>
      <div class="bb-card bb-stats">${stat('Actual to date',money(total(x)))}${stat('Owed back',money(owed(x)),owed(x)?'bad':'')}${stat('Missing receipts',miss,miss?'bad':'')}${stat('Check',ck.length,ck.length?'bad':'')}</div>`;
    if(sub==='Ledger')h+=checksHTML(x,ck)+ledgerHTML(x,E,ed);else if(sub==='Cards')h+=cardsHTML(x,E,ed);else h+=vpHTML(x,ed);
    return h+`<datalist id="bbVen">${vendors(x).map(v=>`<option value="${e(v)}">`).join('')}</datalist>`}

  function checksHTML(x,ck){if(!ck.length)return '';const where=r=>[md(r.dt),r.card?e(cardName(cardOf(x,r.card))):'',r.dpr?'DPR Day '+e(r.dpr):''].filter(Boolean).join(' · ');
    const body=ck.map(c=>c.kind==='dup'?`<div class="bb-chk"><span class="w">${e(c.d.a.ven)} · ${money(c.d.a.amt)}</span>${tag('DUPLICATE?')}<span>${where(c.d.a)} = ${where(c.d.b)}</span><span class="r"><button class="bb-btn s" onclick="GroveBBX.same('${c.d.k}')">Same purchase</button><button class="bb-btn s" onclick="GroveBBX.fine('${c.d.k}')">Both real</button></span></div>`
      :c.kind==='rc'?`<div class="bb-chk"><span class="w">${e(c.r.ven||c.r.desc||'Expense')} · ${money(c.r.amt)}</span>${tag('NO RECEIPT')}<span>${where(c.r)}</span><span class="r">${c.r.dpr?'':`<button class="bb-btn s" onclick="GroveBBX.rc('${c.r.id}',true)">Receipt in</button>`}</span></div>`
      :`<div class="bb-chk"><span class="w">${e(c.r.ven||c.r.desc||'Expense')} · ${money(c.r.amt)}</span>${tag('NO ACCOUNT')}<span>${where(c.r)}</span><span class="r"><select class="bb-fld" onchange="GroveBBX.set('${c.r.id}','acct',this.value)">${acctOpts('')}</select></span></div>`).join('');
    return sec('chk','Check',ck.length,body)}

  function ledgerHTML(x,E,ed){const th=B().theme(),ti=B().tint(th);
    const F={All:()=>true,'Production cards':r=>{const c=cardOf(x,r.card);return !c||c.kind!=='PERSONAL'},'Personal cards':r=>{const c=cardOf(x,r.card);return c&&c.kind==='PERSONAL'},Returns:r=>r.ret||r.amt<0}[filt]||(()=>true);
    const L=E.filter(F);const dts=E.map(r=>r.dt).filter(Boolean).sort();
    const cardSel=r=>`<select class="bb-sel" ${ed?'':'disabled'} onchange="GroveBBX.set('${r.id}','card',this.value)"><option value="">Card…</option>${x.cards.map(c=>`<option value="${c.id}" ${c.id===r.card?'selected':''}>${e(cardName(c))}</option>`).join('')}</select>`;
    const inp=(r,f,v,cls,ph,type)=>`<input class="bb-ci ${cls||''}" ${type?`type="${type}"`:''} ${f==='ven'?'list="bbVen"':''} data-k="x.${r.id}.${f}" value="${e(v??'')}" ${ph?`placeholder="${ph}"`:''} ${ed&&!r.dpr?'':'disabled'} onchange="GroveBBX.set('${r.id}','${f}',this.value)">`;
    let rows=L.map(r=>{const c=cardOf(x,r.card);const T=look(r,x).filter(t=>t!=='NO RECEIPT'&&t!=='OWED'&&t!=='REIMBURSED');const T2=look(r,x).filter(t=>t==='NO RECEIPT'||t==='OWED'||t==='REIMBURSED');
      return `<tr><td style="width:128px">${r.dpr&&!r.dt?`<span style="padding:0 4px;font-weight:700">Day ${e(r.dpr)}</span>`:inp(r,'dt',r.dt,'','','date')}</td><td style="width:180px">${inp(r,'ven',r.ven,'','Vendor')}</td>
        <td class="desc"><span style="display:flex;align-items:center">${inp(r,'desc',r.desc,'','Description')}${T.concat(T2).map(tag).join('')}</span></td>
        <td style="width:210px"><select class="bb-sel" style="width:100%" ${ed?'':'disabled'} onchange="GroveBBX.set('${r.id}','acct',this.value)">${acctOpts(r.acct)}</select></td>
        <td style="width:190px">${cardSel(r)}${c?tag(c.kind==='PETTY'?'PETTY CASH':c.kind):''}</td>
        <td style="width:28px">${r.ret?'':`<button class="bb-rc" ${ed&&!r.dpr?'':'disabled'} aria-label="${r.rc?'Receipt in':'No receipt'}" title="${r.rc?'Receipt in':'No receipt'}" onclick="GroveBBX.rc('${r.id}',${!r.rc})">${r.rc?RC_ON:RC_OFF}</button>`}</td>
        <td style="width:110px">${r.dpr?`<div class="n mono" style="font-weight:700">${sm(r.amt)}</div>`:inp(r,'amt',r.amt===''||r.amt==null?'':sm(r.amt),'n','$0.00')}</td>
        <td style="width:30px;text-align:right">${r.dpr?'':`<button class="bb-more" aria-label="More" onclick="GroveBBX.menu('${r.id}',event)">⋯</button>`}${mOpen===r.id?menuHTML(r,x):''}</td></tr>`}).join('');
    if(!L.length)rows=`<tr><td colspan="8" style="padding:16px 10px;font-weight:700">${E.length?'Nothing here.':'No expenses yet.'}</td></tr>`;
    const tot=Math.round(L.reduce((s,r)=>s+r.amt,0)*100)/100;
    const body=`<div style="padding:0 14px 10px">${seg(['All','Production cards','Personal cards','Returns'],filt,'GroveBBX.filt')}</div><div style="overflow:visible"><table class="bb-t"><thead><tr>${['Date','Vendor','Description','Account','Card','','Amount',''].map((c,i)=>`<th style="background:${th};${i===6?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows}
      <tr class="bb-tot"><td colspan="6" style="background:${ti}">${filt==='All'?'Total to Actual':'Total · '+e(filt)}</td><td class="n" style="background:${ti}">${sm(tot)}</td><td style="background:${ti}"></td></tr></tbody></table></div>`;
    return sec('ledger','Ledger',`${E.length}${dts.length?` · ${md(dts[0])} – ${md(dts[dts.length-1])}`:''}`,body)}
  const RC_ON=`<svg width="16" height="16" viewBox="0 0 24 24"><path d="M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2z" fill="#fff" stroke="#111" stroke-width="1.6"/><path d="M8 11l3 3 5-6" fill="none" stroke="#1f6b2a" stroke-width="2.4"/></svg>`;
  const RC_OFF=`<svg width="16" height="16" viewBox="0 0 24 24"><path d="M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2z" fill="#fff" stroke="#b00012" stroke-width="1.6" stroke-dasharray="3 2"/><path d="M9 9l6 6M15 9l-6 6" stroke="#b00012" stroke-width="2"/></svg>`;
  let mOpen=null;
  function menuHTML(r,x){const c=cardOf(x,r.card);const ck=(k,l,v)=>`<label><input type="checkbox" ${v?'checked':''} onchange="GroveBBX.set('${r.id}','${k}',this.checked)"><span>${l}</span></label>`;
    return `<div class="bb-pop" style="right:0;top:24px" onclick="event.stopPropagation()"><h4>${e(r.ven||'Expense')}</h4>${ck('dep','Deposit',r.dep)}${ck('ret','Return · refund',r.ret)}${c&&c.kind==='PERSONAL'?ck('reimb','Reimbursed',r.reimb):''}${ck('rc','Receipt in',r.rc)}<div class="ft"><button class="bb-btn s" onclick="GroveBBX.del('${r.id}')">Delete</button></div></div>`}

  function cardsHTML(x,E,ed){const th=B().theme(),ti=B().tint(th);
    const rows=x.cards.map(c=>{const mine=E.filter(r=>r.card===c.id);const ch=Math.round(mine.reduce((s,r)=>s+r.amt,0)*100)/100;const rc=mine.filter(r=>r.rc).length,mi=mine.filter(r=>!r.rc&&!r.ret).length;
      const ow=c.kind==='PERSONAL'?Math.round(mine.filter(r=>!r.reimb&&r.amt>0).reduce((s,r)=>s+r.amt,0)*100)/100:0;const left=c.kind==='PETTY'?(num(c.float)||0)-ch:null;
      const inp=(f,v,ph,w)=>`<input class="bb-ci" data-k="cd.${c.id}.${f}" value="${e(v||'')}" placeholder="${ph}" ${ed?'':'disabled'} style="${w?'width:'+w:''}" onchange="GroveBBX.card('${c.id}','${f}',this.value)">`;
      return `<tr><td style="font-weight:900">${inp('name',c.name,'Card name')}</td><td><button class="bb-rc" style="line-height:1.2" ${ed?'':'disabled'} title="Production · personal · petty cash" onclick="GroveBBX.card('${c.id}','kind')">${tag(c.kind==='PETTY'?'PETTY CASH':c.kind)}</button></td>
        <td>${inp('owner',c.owner,'Belongs to')}</td><td>${inp('holder',c.holder,'Held by')}</td>
        <td class="n">${money(ch)}${c.kind==='PETTY'?`<div class="bb-f">Float ${ed?`<input class="bb-ci n" style="width:90px;display:inline-block" data-k="cd.${c.id}.float" value="${c.float!=null&&c.float!==''?money(num(c.float)):''}" placeholder="$0.00" onchange="GroveBBX.card('${c.id}','float',this.value)">`:money(num(c.float)||0)}</div>`:''}</td>
        <td class="n">${rc||''}</td><td class="n ${mi?'bb-bad':''}">${mi||''}</td><td class="n ${ow?'bb-bad':''}">${ow?money(ow):left!=null?`<span title="Left in the float">${sm(left)} left</span>`:''}</td>
        <td style="width:30px">${ed&&!mine.length?`<button class="bb-more" aria-label="Delete card" onclick="GroveBBX.cardDel('${c.id}')">✕</button>`:''}</td></tr>`}).join('');
    const miss=E.filter(r=>!r.rc&&!r.ret).length;
    return sec('cards','Cards',`${x.cards.length}${miss?` · ${miss} missing receipt${miss===1?'':'s'}`:''}`,`<table class="bb-t"><thead><tr>${['Card','','Belongs to','Held by','Charged','Receipts','Missing','Owed back',''].map((c,i)=>`<th style="background:${th};${i>=4&&i<=7?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="9" style="padding:16px 10px;font-weight:700">No cards yet.</td></tr>`}</tbody></table>${ed?`<div style="padding:10px 14px"><button class="bb-btn s" onclick="GroveBBX.cardAdd()">+ Card</button></div>`:''}`)}

  function vpHTML(x,ed){const th=B().theme();const up=x.vp.filter(v=>!v.paid).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));const paid=x.vp.filter(v=>v.paid);
    const tot=up.reduce((s,v)=>s+(num(v.amt)||0),0);
    const row=v=>{const inp=(f,val,ph,cls,type)=>`<input class="bb-ci ${cls||''}" ${type?`type="${type}"`:''} ${f==='ven'?'list="bbVen"':''} data-k="vp.${v.id}.${f}" value="${e(val??'')}" placeholder="${ph}" ${ed&&!v.paid?'':'disabled'} onchange="GroveBBX.vp('${v.id}','${f}',this.value)">`;
      return `<tr><td style="font-weight:700">${inp('ven',v.ven,'Vendor')}</td><td style="width:210px"><select class="bb-sel" style="width:100%" ${ed&&!v.paid?'':'disabled'} onchange="GroveBBX.vp('${v.id}','acct',this.value)">${acctOpts(v.acct)}</select></td>
        <td style="width:130px">${inp('due',v.due,'','','date')}</td><td style="width:110px">${v.paid?tag('PAID'):`<button class="bb-rc" style="line-height:1.2" ${ed?'':'disabled'} title="Due · deposit · refundable" onclick="GroveBBX.vp('${v.id}','kind')">${tag(v.kind||'DUE')}</button>`}</td>
        <td>${inp('terms',v.terms,'Payment timing')}</td><td style="width:110px">${inp('amt',v.amt!=null&&v.amt!==''?money(num(v.amt)):'','$0.00','n')}</td>
        <td style="width:150px;text-align:right">${!v.paid&&ed?(v.kind==='REFUNDABLE'?`<button class="bb-btn s" onclick="GroveBBX.vpPaid('${v.id}')">Back</button>`:`<button class="bb-btn s" onclick="GroveBBX.vpPaid('${v.id}')">Paid</button>`):''}${ed?`<button class="bb-more" style="visibility:visible" aria-label="Delete" onclick="GroveBBX.vpDel('${v.id}')">✕</button>`:''}</td></tr>`};
    const head=`<thead><tr>${['Vendor','Account','Due','','Payment timing','Amount',''].map((c,i)=>`<th style="background:${th};${i===5?'text-align:right':''}">${c}</th>`).join('')}</tr></thead>`;
    let h=sec('vp','Vendor Payments',`${up.length} upcoming · ${money(tot)}`,`<table class="bb-t">${head}<tbody>${up.map(row).join('')||`<tr><td colspan="7" style="padding:16px 10px;font-weight:700">Nothing upcoming.</td></tr>`}</tbody></table>${ed?`<div style="padding:10px 14px"><button class="bb-btn s" onclick="GroveBBX.vpAdd()">+ Payment</button></div>`:''}`);
    if(paid.length)h+=sec('vpp','Paid',paid.length,`<table class="bb-t">${head}<tbody>${paid.map(row).join('')}</tbody></table>`,'',false);
    return h}

  // ---------- open/close menus
  document.addEventListener('click',ev=>{if(mOpen&&!ev.target.closest('.bb-pop')){mOpen=null;B().render2()}});

  const api={
    // a page in a given state, without touching what's on screen (for Print & Reports)
    pageFor(o){const k=[sub,filt];sub=o.sub||'Ledger';filt=o.filt||'All';try{return html()}finally{[sub,filt]=k}},
    // shared with the other parts
    X,mutX,entries,actual,open,owed,total,checks,cardOf,cardName,acctName,acctOpts,dprRows,
    sec,seg,stat,tag,TC,md,wmd,iso,D,today,sm,par,addCss,
    secOpen(id,o,dflt){const b=B().BB();const w=(b.secs||{})[id];if((w==null?dflt:w)===o)return;b.secs=Object.assign({},b.secs||{},{[id]:o});if(B().canEdit())B().saveBB(b);const el=event&&event.target;if(el){const c=el.querySelector(':scope>summary .car');if(c)c.textContent=o?'▾':'▸'}},
    sub(t){sub=t;mOpen=null;B().render2()},filt(t){filt=t;B().render2()},
    add(){sub='Ledger';filt='All';mutX(x=>{const c=x.cards.find(z=>z.kind==='PRODUCTION')||x.cards[0];x.ex.push({id:nid(),at:Date.now(),dt:today(),ven:'',desc:'',acct:'',card:c?c.id:'',amt:'',rc:false})});
      setTimeout(()=>{const L=[...document.querySelectorAll('[data-k$=".ven"]')].filter(i=>!i.value);const i=L[L.length-1];if(i)i.focus()},30)},
    set(id,f,v){if(String(id).startsWith('dpr:')){const pid=id.slice(4);if(f!=='acct'&&f!=='card')return;mutX(x=>{x.dpr[pid]=Object.assign({},x.dpr[pid]||{},{[f]:v})});return}
      mutX(x=>{const r=x.ex.find(z=>z.id===id);if(!r)return false;if(f==='amt'){const s=String(v).trim();const n=num(s.replace('−','-'));r.amt=s===''?'':n==null?r.amt:n;if(r.ret&&r.amt>0)r.amt=-r.amt}
        else if(f==='ret'){r.ret=!!v;if(typeof r.amt==='number')r.amt=v?-Math.abs(r.amt):Math.abs(r.amt)}else r[f]=v});mOpen=null},
    rc(id,on){if(String(id).startsWith('dpr:'))return;api.set(id,'rc',!!on)},
    del(id){mutX(x=>{x.ex=x.ex.filter(r=>r.id!==id);for(const v of x.vp)if(v.paid===id)v.paid=null});mOpen=null},
    menu(id,ev){ev.stopPropagation();mOpen=mOpen===id?null:id;B().render2()},
    same(k){const [a,b]=k.split('|');const x=X();const E=entries(x);const ra=E.find(r=>r.id===a),rb=E.find(r=>r.id===b);
      // keep the earlier one; a DPR payment always stays (its amount belongs to the DPR)
      let drop=(ra&&rb&&(ra.dt||'')>(rb.dt||''))?ra:rb;if(drop&&drop.dpr)drop=drop===ra?rb:ra;if(!drop||drop.dpr){api.fine(k);return}
      mutX(x=>{x.ex=x.ex.filter(r=>r.id!==drop.id)});toast(`Removed the ${md(drop.dt)} entry`)},
    fine(k){mutX(x=>{x.ok[k]=1})},
    card(id,f,v){mutX(x=>{const c=x.cards.find(z=>z.id===id);if(!c)return false;if(f==='kind'){const o=['PRODUCTION','PERSONAL','PETTY'];c.kind=o[(o.indexOf(c.kind)+1)%3]}else if(f==='float'){c.float=num(v)}else c[f]=v})},
    cardAdd(){mutX(x=>{x.cards.push({id:nid(),name:'',kind:'PRODUCTION',owner:'',holder:''})});setTimeout(()=>{const L=[...document.querySelectorAll('[data-k$=".name"]')].filter(i=>!i.value);if(L[0])L[0].focus()},30)},
    cardDel(id){mutX(x=>{x.cards=x.cards.filter(c=>c.id!==id)})},
    vp(id,f,v){mutX(x=>{const p=x.vp.find(z=>z.id===id);if(!p)return false;if(f==='kind'){const o=['DUE','DEPOSIT','REFUNDABLE'];p.kind=o[(o.indexOf(p.kind||'DUE')+1)%3]}else if(f==='amt')p.amt=num(v);else p[f]=v})},
    vpAdd(){mutX(x=>{x.vp.push({id:nid(),ven:'',acct:'',due:'',kind:'DUE',amt:null,terms:''})})},
    vpDel(id){mutX(x=>{x.vp=x.vp.filter(v=>v.id!==id)})},
    // paid: the payment posts to Actual as a ledger line (a refundable deposit coming back closes it with no expense)
    vpPaid(id){mutX(x=>{const v=x.vp.find(z=>z.id===id);if(!v)return false;if(v.kind==='REFUNDABLE'){v.paid='back';return}
      const c=x.cards.find(z=>z.kind==='PRODUCTION')||x.cards[0];const r={id:nid(),at:Date.now(),dt:today(),ven:v.ven,desc:v.terms||'',acct:v.acct,card:c?c.id:'',amt:num(v.amt)||0,rc:false,dep:v.kind==='DEPOSIT'};x.ex.push(r);v.paid=r.id})}};
  window.GroveBBX=api;
  const reg=()=>{if(!window.GroveBBMore){setTimeout(reg,50);return}GroveBBMore.reg('Expenses',{html})};reg();
})();
