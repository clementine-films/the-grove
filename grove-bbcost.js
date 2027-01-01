/* The Grove · Budget & Books · Cost Report (canvas 41, agreed Dec 6).
   Budget (a saved version, usually the locked Shooting Budget) against Actual (Expenses) and Open (unpaid vendor
   payments and what needs have ordered) = Committed. To complete defaults to what's left of the budget and can be typed over.
   EFC = Actual + Committed + To complete. A contingency draw moves budget from Contingency to its account, and is never Actual
   (Arsh Dhillon, Dec 24): only Expenses is. Variance = Budget − EFC, in parentheses when over. Three levels like the budget.
   Sens bbc (money): bv (budget version), tc {acct: typed To complete}, draws [{id,dt,to,why,amt,hold}], wrap {key:1}. */
(function(){
  'use strict';
  const B=()=>window.GroveBB,X_=()=>window.GroveBBX;const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>B().e(t),money=n=>B().money(n),num=v=>B().num(v);
  const clone=o=>JSON.parse(JSON.stringify(o));const r2=n=>Math.round(n*100)/100;
  function C(){const h=H();return Object.assign({tc:{},draws:[],wrap:{},hz:false},clone((h&&h.sens('bbc'))||{}))}
  function mutC(fn,keep){if(!B().canEdit()){toast('You can view the cost report, not change it');return}const c=C();if(fn(c)===false)return;H().sensPut('bbc','money',c);keep?0:B().render2()}
  // the Budget column: the chosen version, else the newest locked one, else the working version
  function bver(){const b=B().BB(),c=C();if(c.bv&&b.vers.find(v=>v.id===c.bv))return c.bv;return B().lastLocked()||b.cv}

  // ---------- the numbers
  function report(){const bv=bver();const L=B().LN(bv);const X=B().calc(L);const Ch=B().chart();const x=X_().X();const A=X_().actual(x),O=X_().open(x);const c=C();
    const DR={};let drawn=0;for(const d of c.draws)if(!d.hold&&d.to&&B().acctOf(d.to)&&num(d.amt)){DR[d.to]=r2((DR[d.to]||0)+num(d.amt));drawn=r2(drawn+num(d.amt))}
    const acc={},cat={};const allow={};
    for(const k in Ch)for(const a in Ch[k].acc){const bud=r2(((X.acc[a]||{}).t||0)+(DR[a]||0)),act=A[a]||0,op=O[a]||0;if(!bud&&!act&&!op&&!(L.A[a]||[]).length)continue;
      const com=r2(act+op);const typed=c.tc[a]!=null&&c.tc[a]!=='';const tc=typed?+c.tc[a]:Math.max(0,r2(bud-com));const efc=r2(com+tc);
      acc[a]={a,cat:k,name:Ch[k].acc[a].name,bud,act,op,com,tc,typed,efc,v:r2(bud-efc)};
      if((L.A[a]||[]).some(r=>r.k==='line'&&r.u==='Allow'))allow[k]=1}
    for(const a in acc){const r=acc[a];const t=cat[r.cat]=cat[r.cat]||{k:r.cat,name:Ch[r.cat].name,bud:0,act:0,op:0,com:0,tc:0,efc:0,v:0,allow:!!allow[r.cat]};for(const f of ['bud','act','op','com','tc','efc','v'])t[f]=r2(t[f]+r[f])}
    const G=[['ABOVE THE LINE',1100,1999,'Total Above the Line'],['PRODUCTION',2000,4999,'Total Production'],['POST PRODUCTION',5000,5999,'Total Post Production'],['OTHER COSTS',6000,9999,'Total Other Costs']];
    const grp=G.map(([l,lo,hi,t])=>{const ks=Object.keys(cat).filter(k=>+k>=lo&&+k<=hi);const s={bud:0,act:0,op:0,com:0,tc:0,efc:0,v:0};ks.forEach(k=>{for(const f in s)s[f]=r2(s[f]+cat[k][f])});return {l,t,ks,s}}).filter(g=>g.ks.length);
    const used=r2(c.draws.filter(d=>!d.hold).reduce((s,d)=>s+(num(d.amt)||0),0)),held=r2(c.draws.filter(d=>d.hold).reduce((s,d)=>s+(num(d.amt)||0),0));
    // a draw with no account yet is still Contingency's money, and already spoken for
    const cont={bud:r2(X.cont-drawn),act:0,op:0,com:0,tc:r2(X.cont-drawn),efc:r2(X.cont-drawn),v:0,all:X.cont,used,held,free:r2(X.cont-used-held)};
    const cc=X.cc.map(z=>({name:B().ccLab(z),bud:z.amt,act:0,op:0,com:0,tc:z.amt,efc:z.amt,v:0}));
    const tot={bud:X.total,act:0,op:0,com:0,tc:0,efc:0,v:0};for(const g of grp)for(const f of ['act','op','com','tc','efc','v'])tot[f]=r2(tot[f]+g.s[f]);
    for(const f of ['act','op','com','tc','efc'])tot[f]=r2(tot[f]+cont[f]+cc.reduce((s,z)=>s+z[f],0));tot.v=r2(tot.bud-tot.efc);
    return {bv,X,acc,cat,grp,cont,cc,tot,def:X.deferred,c,x}}

  // ---------- page
  let lv='top',det=null,pg='Report';const U=()=>X_().ui;
  const F=['bud','act','op','tc','efc','v'],COLS=['Budget','Actual','Committed','To Complete','Estimated Final','Variance'];
  function shootDay(){try{const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b);const t=X_().today();const i=ks.findIndex(k=>DAYS[k].iso===t);if(i<0)return '';return `Day ${i+1} of ${ks.length} · ${X_().wmd(t)}`}catch(z){return ''}}
  // the Cost Report as it prints: the Topsheet level, grand total and figures (grove-bbprint.js reads its table)
  function printHTML(){const R=report(),b=B().BB(),par=X_().par,tag=X_().tag;const cap=num(b.setup.cap);const st=(l,v)=>X_().stat(l,v);
    const cols=['Budget','Actual','Committed','To complete','Estimated final','Variance'];const nums=o=>F.map(f=>`<td class="n">${f==='v'?`${par(o.v)}${o.v<-0.004?tag('OVER'):''}`:money(o[f])}</td>`).join('');
    const hz=o=>R.c.hz&&!F.some(f=>Math.abs(o[f])>0.004);const totRow=(l,o,cls)=>`<tr class="${cls||'bb-tot'}"><td></td><td>${l}</td>${F.map(f=>`<td class="n">${f==='v'?par(o.v):money(o[f])}</td>`).join('')}</tr>`;let body='';
    for(const g of R.grp){body+=`<tr class="bb-gh"><td colspan="8">${g.l}</td></tr>`;for(const k of g.ks){const t=R.cat[k];if(hz(t))continue;body+=`<tr><td style="font-weight:900"><a>${k}</a></td><td style="font-weight:700">${e(t.name)}${t.allow?tag('ALLOW'):''}</td>${nums(t)}</tr>`}body+=totRow(g.t,g.s)}
    body+=totRow(`Contingency ${B().pctS(R.X.contPct)}`,R.cont)+R.cc.map(z=>totRow(e(z.name),z)).join('')+totRow('Grand Total',R.tot,'bb-grand');
    if(R.def)body+=`<tr><td></td><td style="font-weight:700">Deferred · not in total</td><td class="n" style="font-weight:700">${money(R.def)}</td><td colspan="3"></td><td class="n" style="font-weight:700">${money(R.def)}</td><td></td></tr>`;
    return `<div class="bb-card bb-stats">${st('Budget',money(R.tot.bud))}${st('Actual',money(R.tot.act))}${st('Committed',money(R.tot.op))}${st('Estimated final',money(R.tot.efc))}${st('Variance',par(R.tot.v))}${cap!=null?st('Cap',money(cap)):''}</div>
      <table><thead><tr><th style="width:70px">Acct #</th><th>Account</th>${cols.map(c=>`<th style="text-align:right">${c}${B().info('col',c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>`}

  // ---------- the screens
  const figs=(t,cap)=>U().figs([['Budget',money(t.bud)],['Actual',money(t.act)],['Committed',money(t.op)],['Estimated Final',money(t.efc),'big'],['Variance',X_().par(t.v),t.v<-0.004?'bad':''],cap!=null&&['Cap',money(cap)]]);
  const INF={'To Complete':'To complete','Estimated Final':'Estimated final'};
  const head=(first,tc)=>`<thead><tr><th class="a1">Acct #</th><th>${first||'Account'}</th>${COLS.map((c,i)=>`<th class="n ${i===5?'vr':''}">${c}${first?'':U().info(INF[c]||c)}</th>`).join('')}</tr></thead>`;
  const vCell=v=>`<td class="n vr ${v<-0.004?'bb-bad':''}" data-l="Variance">${X_().par(v)}${v<-0.004?' '+U().tg('OVER'):''}</td>`;
  // the six numbers of a row. ids = the entries behind its actual; acct = an account whose To Complete can be typed
  const nums=(o,x)=>F.map((f,i)=>f==='v'?vCell(o.v):f==='tc'&&x&&x.acct?`<td class="n toc" data-l="To Complete"><input class="bb-ci n ${o.typed?'b':''}" data-k="tc.${x.acct}" aria-label="To Complete, ${e(B().acctText(x.acct))}${o.typed?', typed':''}" value="${money(o.tc)}" ${x.ed?'':'disabled'} onchange="GroveBBCost.tc('${x.acct}',this.value)"></td>`
    :`<td class="n" data-l="${COLS[i]}">${f==='act'&&x?U().act(money(o.act),x.ids,x.lab,x.k):money(o[f])}</td>`).join('');
  const totRow=(l,o,cls)=>`<tr class="bb-tot ${cls||''}"><td class="a1"></td><td class="t">${l}</td>${F.map((f,i)=>`<td class="n" data-l="${COLS[i]}">${f==='v'?X_().par(o.v):money(o[f])}</td>`).join('')}</tr>`;
  const allow=t=>t.allow?' '+U().tg('Allow','nc'):'';
  function html(){X_().addCss();if(snapV)return snapPage();const R=report(),b=B().BB(),ed=B().canEdit();const cap=num(b.setup.cap),sd=shootDay(),due=snapDue();
    const top=B().pageTop('Cost Report',U().ver(R.bv,'GroveBBCost.bv')+(sd?`<span class="gz-tag nc">${e(sd)}</span>`:''),ed?`<button type="button" class="bb-btn" data-k="snap" ${due?'aria-label="Snapshot. A DPR was approved since the last one"':''} style="position:relative" onclick="GroveBBCost.snap()">Snapshot${due?'<span class="bu-dot"></span>':''}</button>`:'')+U().tabs('cr',['Report','Contingency','Wrap','Versions'],pg,'GroveBBCost.pg')+figs(R.tot,cap);
    return top+(pg==='Contingency'?contHTML(R,ed):pg==='Wrap'?wrapHTML(R,ed):pg==='Versions'?snapsHTML()+cmpHTML(R):repHTML(R,ed))}
  function repHTML(R,ed){const bar=`<div class="bu-ftb out">${U().sw('crl',[['top','Topsheet'],['acct','Accounts'],['det','Detail']],lv,'GroveBBCost.lv','Level')}${lv==='det'?'':`<label class="bu-ck"><input type="checkbox" data-k="crz" ${R.c.hz?'':'checked'} onchange="GroveBBCost.hz()"><b>Show $0 Rows</b></label>`}</div>`;
    if(lv==='det')return bar+detHTML(R,ed);
    const hz=o=>R.c.hz&&!F.some(f=>Math.abs(o[f])>0.004);const accs=k=>Object.keys(R.acc).filter(a=>R.acc[a].cat===k);const ids=A=>X_().idsOn(A,R.x);let body='';
    for(const g of R.grp){let rows='';for(const k of g.ks){const t=R.cat[k];
        if(lv==='top'){if(hz(t))continue;rows+=`<tr><td class="a1">${U().code(k,1)}</td><td class="t"><button type="button" class="bu-lk nw" data-k="crc.${k}" onclick="GroveBBCost.cat('${k}')">${e(t.name)}</button>${allow(t)}</td>${nums(t,{ids:ids(accs(k)),lab:t.name,k})}</tr>`}
        else{const A=accs(k).filter(a=>!hz(R.acc[a]));if(!A.length&&hz(t))continue;rows+=`<tr class="bu-ct" data-cat="${k}"><td class="a1">${U().code(k,1)}</td><td class="t"><span class="g">${e(t.name)}</span>${allow(t)}</td>${nums(t,{ids:[],k})}</tr>`+A.map(a=>{const o=R.acc[a];return `<tr class="sub"><td class="a1">${U().code(a)}</td><td class="t"><button type="button" class="bu-lk nw" data-k="crd.${a}" onclick="GroveBBCost.det('${a}')">${e(o.name)}</button></td>${nums(o,{acct:a,ed,ids:ids([a]),lab:B().acctText(a),k:a})}</tr>`}).join('')}}
      if(rows)body+=`<tr class="bb-gh"><td class="a1"></td><td class="t" colspan="7">${X_().ui.tw(g.l)}</td></tr>`+rows+totRow(g.t,g.s)}
    body+=totRow(`Contingency ${B().pctS(R.X.contPct)}`,R.cont)+R.cc.map(z=>totRow(e(z.name),z)).join('')+totRow('Grand Total',R.tot,'bb-grand');
    if(R.def)body+=`<tr class="bu-def"><td class="a1"></td><td class="t">Deferred · Not in Total</td><td class="n" data-l="Budget">${money(R.def)}</td><td></td><td></td><td></td><td class="n" data-l="Estimated Final">${money(R.def)}</td><td></td></tr>`;
    return bar+`<div class="bb-card bu-sht"><table class="bb-t bu-ta bu-cr">${head()}<tbody>${body}</tbody></table></div>`}

  function detHTML(R,ed){const keys=Object.keys(R.acc);if(!keys.length)return `<p class="bu-big">No Accounts in Use Yet</p>`;
    if(!det||!R.acc[det])det=keys.find(a=>R.acc[a].act||R.acc[a].op)||keys[0];const o=R.acc[det];const X=R.X;const L=B().LN(R.bv);const x=R.x;
    const E=X_().entries(x).filter(r=>String(r.acct)===String(det));const V=x.vp.filter(v=>!v.paid&&String(v.acct)===String(det)&&v.kind!=='REFUNDABLE');const Q=X_().estimates(x).filter(r=>String(r.acct)===String(det));
    const gs={};for(const a of keys)(gs[R.acc[a].cat]=gs[R.acc[a].cat]||[]).push(a);
    const tb=(t,rows,tot)=>`<div class="bb-card bu-sht"><div class="bu-sh"><h3>${t}</h3><span class="r"><b>${tot}</b></span></div><table class="bb-t bu-ta bu-dt"><tbody>${rows||`<tr><td class="a1"></td><td class="t">None Yet</td><td class="n"></td></tr>`}</tbody></table></div>`;
    const ln=(a,t,n)=>`<tr><td class="a1">${a}</td><td class="t">${t}</td><td class="n">${n}</td></tr>`;
    const open=(r,t)=>`<button type="button" class="bu-lk nw" data-k="cre.${X_().bare(r.id)}" onclick="GroveBBX.at('${r.id}')">${t}</button>`;
    const nm=r=>`${e(r.ven||'')}${r.desc?(r.ven?' · ':'')+e(r.desc):''}`||'Expense';
    const line=(L.A[det]||[]).filter(r=>r.k==='line').map(r=>{const z=X.rows[r.id]||{};return ln('',`${e(r.d||'')} ${(z.tags||[]).map(B().tagHTML).join('')}`,z.def?'Deferred':z.no?'Nothing Owed':money(z.t))}).join('');
    return `<div class="bu-ftb out"><label class="bu-f"><span>Account</span><select class="bb-fld" data-k="crdet" onchange="GroveBBCost.det(this.value)">${Object.keys(gs).map(k=>`<optgroup label="${k} ${e(R.cat[k].name)}">${gs[k].map(a=>`<option value="${a}" ${a===det?'selected':''}>${e(B().acctText(a))}</option>`).join('')}</optgroup>`).join('')}</select></label></div>
      <div class="bb-card bu-sht"><table class="bb-t bu-ta bu-cr">${head()}<tbody><tr><td class="a1">${U().code(det)}</td><td class="t"><b>${e(U().dept(det))} · ${e(o.name)}</b></td>${nums(o,{acct:det,ed,ids:X_().idsOn([det],x),lab:B().acctText(det),k:det})}</tr></tbody></table></div>
      ${tb('Budget',line,money(o.bud))}${tb('Actual',E.map(r=>ln(X_().md(r.dt)||'Day '+e(r.dpr||''),open(r,nm(r))+(r.dpr?' '+U().tg('DPR','nc'):''),X_().sm(r.amt))).join(''),money(o.act))}
      ${Q.length||V.length?tb('Committed',Q.map(r=>ln(X_().md(r.dt),open(r,nm(r))+' '+U().tg('ESTIMATE','nc'),money(num(r.amt)||0))).join('')+V.map(v=>ln(X_().md(v.due),`<button type="button" class="bu-lk nw" data-k="crv.${v.id}" onclick="GroveBBX.vpAt('${v.id}')">${e(v.ven||'Vendor')}</button> ${U().tg(v.kind||'DUE')}`,money(num(v.amt)||0))).join(''),money(o.op)):''}`}

  function contHTML(R,ed){const c=R.c,dis=ed?'':'disabled';let left=R.cont.all;const rows=c.draws.slice().sort((a,b)=>(a.dt||'').localeCompare(b.dt||'')).map(d=>{left=r2(left-(num(d.amt)||0));
      const inp=(f,v,ph,cls,type)=>`<input class="bb-ci ${cls||''}" ${type?`type="${type}"`:''} data-k="dr.${d.id}.${f}" aria-label="${ph}" value="${e(v??'')}" placeholder="${f==='amt'?'$0.00':ph}" ${dis} onchange="GroveBBCost.draw('${d.id}','${f}',this.value)">`;
      return `<tr><td class="du" data-l="Date">${inp('dt',d.dt,'Date','','date')}</td><td class="to" data-l="${d.hold?'Held For':'To'}">${d.hold?`<span class="bu-vn2">${U().tg('Held','nc')}${inp('to',d.to,'For')}</span>`:`<select class="bb-ci" data-k="dr.${d.id}.to" aria-label="To" ${dis} onchange="GroveBBCost.draw('${d.id}','to',this.value)">${X_().acctOpts(d.to)}</select>`}</td><td class="t" data-l="Reason">${inp('why',d.why,'Reason')}</td><td class="n bam" data-l="Amount">${inp('amt',d.amt!=null&&d.amt!==''?money(num(d.amt)):'','Amount','n')}</td><td class="n bam" data-l="Left">${money(left)}</td><td class="w0">${ed?`<button type="button" class="bb-more" aria-label="Delete" onclick="GroveBBCost.drawDel('${d.id}')">✕</button>`:''}</td></tr>`}).join('');
    return U().sheet('coin','Contingency',`${money(R.cont.used)} of ${money(R.cont.all)} Used${R.cont.held?` · ${money(R.cont.held)} Held`:''}`,`<table class="bb-t bu-ta bu-dw"><thead><tr><th class="du">Date</th><th class="to">To</th><th>Reason</th><th class="n bam">Amount</th><th class="n bam">Left</th><th class="w0"></th></tr></thead><tbody>${rows||`<tr><td colspan="6" class="t">Nothing Drawn</td></tr>`}
      <tr class="bb-tot"><td colspan="4" class="t">Free Contingency</td><td class="n">${money(R.cont.free)}</td><td class="w0"></td></tr></tbody></table>`,ed?`<button type="button" class="bb-btn s" data-k="dradd" onclick="GroveBBCost.drawAdd(false)">+ Draw</button><button type="button" class="bb-btn s" data-k="drhold" onclick="GroveBBCost.drawAdd(true)">+ Hold</button>`:'')}

  // what's still open at wrap: unpaid vendors, deposits to get back, money owed to people, petty cash to return
  function wrapItems(R){const x=R.x,L=[];
    for(const v of x.vp)if(!v.paid)L.push({k:'vp:'+v.id,l:`${v.ven||'Vendor'}${v.terms?' · '+v.terms:''}`,t:v.kind==='REFUNDABLE'?'REFUNDABLE':v.kind||'DUE',amt:num(v.amt)||0,due:v.due||'',n:v.ven||'Vendor',d:v.terms||'',act:`GroveBBX.vpPaid('${v.id}')`,al:v.kind==='REFUNDABLE'?'Back':'Paid'});
    for(const c of x.cards){const mine=X_().entries(x).filter(r=>r.card===c.id);
      if(c.kind==='PERSONAL'){const ow=r2(mine.filter(r=>!r.reimb&&r.amt>0).reduce((s,r)=>s+r.amt,0));if(ow)L.push({k:'re:'+c.id,l:`Reimbursement · ${c.owner||c.name}`,t:'OWED',amt:ow,act:`GroveBBCost.reimb('${c.id}')`,al:'Reimbursed'})}
      if(c.kind==='PETTY'&&num(c.float)&&!c.back){const P=X_().pettyState(x,c,X_().entries(x));if(P.left)L.push({k:'pc:'+c.id,l:`${c.name||'Petty cash'} · return float`,t:'DUE',amt:P.left,act:`GroveBBCost.floatBack('${c.id}')`,al:'Returned'})}}
    for(const r of X_().entries(x))if(r.retBy&&!r.retDone&&!r.ret)L.push({k:'rb:'+r.id,l:`${r.ven||'Purchase'}${r.desc?' · '+r.desc:''} · return by ${X_().md(r.retBy)}`,t:'RETURN BY',amt:r.amt,due:r.retBy,n:r.ven||'Purchase',d:r.desc||'',act:`GroveBBX.returned('${r.id}')`,al:'Returned'});
    return L}
  function wrapHTML(R,ed){const L=wrapItems(R);
    return U().sheet('post','Wrap',L.length?`${L.length} Open`:'',L.length?L.map(i=>`<div class="bu-ckr wr"><span class="g">${e(i.l)}</span>${U().tg(i.t)}<span class="rr"><b>${money(i.amt)}</b>${ed?`<button type="button" class="bb-btn s k" data-k="wr.${e(i.k)}" onclick="${i.act}">${i.al}</button>`:''}</span></div>`).join(''):'<p class="none">Nothing Open</p>')}

  function cmpHTML(R){const b=B().BB();const others=b.vers.filter(v=>v.id!==R.bv);if(!others.length)return '';let o=C().cmp;if(!others.find(v=>v.id===o))o=others[others.length-1].id;
    const A=B().calc(B().LN(o)),Bx=R.X,Ch=B().chart();const ks=Object.keys(Ch).filter(k=>(A.cat[k]&&A.cat[k].t)||(Bx.cat[k]&&Bx.cat[k].t));const nm=id=>e((b.vers.find(v=>v.id===id)||{}).name||'');
    const d=(x,y)=>{const v=r2(y-x);return v?`<b class="${v>0?'up':'dn'}">${v>0?'+':'−'}${money(Math.abs(v))}</b>`:''};
    const row=(a,n,x,y,cls)=>`<tr class="${cls||''}"><td class="a1">${a}</td><td class="t">${n}</td><td class="n" data-l="${nm(o)}">${money(x)}</td><td class="n" data-l="${nm(R.bv)}">${money(y)}</td><td class="n" ${r2(y-(x||0))?'data-l="Change"':''}>${d(x||0,y||0)}</td></tr>`;
    return U().sheet('scale','Compare','',`<table class="bb-t bu-ta bu-cp2"><thead><tr><th class="a1">Acct #</th><th>Category</th><th class="n w4">${nm(o)}</th><th class="n w4">${nm(R.bv)}</th><th class="n w4">Change</th></tr></thead><tbody>${ks.map(k=>row(U().code(k,1),e(Ch[k].name),(A.cat[k]||{}).t,(Bx.cat[k]||{}).t)).join('')}${row('','Grand Total',A.total,Bx.total,'bb-tot bb-grand')}</tbody></table>`,`<label class="bu-inl">${nm(R.bv)} Against <select class="bb-fld" data-k="crcmp" onchange="GroveBBCost.cmp(this.value)">${others.map(v=>`<option value="${v.id}" ${v.id===o?'selected':''}>${e(v.name)}${v.locked?' · Locked':''}</option>`).join('')}</select></label>`)}


  // ---------- snapshots: a button, not automatic (short shoots); a dot on it once a DPR is approved after the last one
  let snapV=null;
  function snapDue(){const c=C();const last=Math.max(0,...(c.snaps||[]).map(z=>z.at||0));const h=H();if(!h)return false;
    try{return h.all('dpr').some(r=>r.d&&r.d.appr&&r.d.appr>last)}catch(z){return false}}
  const when=t=>new Date(t).toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  function snapsHTML(){const L=(C().snaps||[]).slice().sort((a,b)=>(b.at||0)-(a.at||0)),ed=B().canEdit();
    return U().sheet('sched','Snapshots',L.length||'',L.length?`<table class="bb-t bu-ta bu-sn"><thead><tr><th class="tk">Taken</th><th>Label</th><th class="n w4">Budget</th><th class="n w4">Estimated Final</th><th class="n w4">Variance</th><th class="ap"></th></tr></thead><tbody>${L.map(z=>{const t=(z.d||{}).tot||{};
      return `<tr><td class="tk">${e(when(z.at))}</td><td class="t"><input class="bb-ci b" data-k="sn.${z.id}" aria-label="Label" value="${e(z.label||'')}" placeholder="Label" ${ed?'':'disabled'} onchange="GroveBBCost.snapLabel('${z.id}',this.value)"></td><td class="n" data-l="Budget">${z.d?money(t.bud):''}</td><td class="n" data-l="Estimated Final">${z.d?money(t.efc):''}</td><td class="n ${t.v<-0.004?'bb-bad':''}" data-l="Variance">${z.d?X_().par(t.v):''}</td><td class="ap">${z.d?`<button type="button" class="bb-btn s" data-k="sv.${z.id}" onclick="GroveBBCost.snapView('${z.id}')">View</button>`:''}${ed?`<button type="button" class="bb-more" aria-label="Delete snapshot" onclick="GroveBBCost.snapDel('${z.id}')">✕</button>`:''}</td></tr>`}).join('')}</tbody></table>`:'<p class="none">No Snapshots Yet</p>')}
  function snapData(R){const pick=o=>({bud:o.bud,act:o.act,op:o.op,com:o.com,tc:o.tc,efc:o.efc,v:o.v});
    return {bv:R.bv,acc:Object.fromEntries(Object.entries(R.acc).map(([a,o])=>[a,Object.assign({name:o.name,cat:o.cat},pick(o))])),cat:Object.fromEntries(Object.entries(R.cat).map(([k,o])=>[k,Object.assign({name:o.name},pick(o))])),
      grp:R.grp.map(g=>({l:g.l,t:g.t,ks:g.ks,s:pick(g.s)})),cont:pick(R.cont),tot:pick(R.tot)}}
  function snapPage(){const z=(C().snaps||[]).find(q=>q.id===snapV);if(!z||!z.d){snapV=null;return html()}const S=z.d;
    const row=(a,n,o)=>`<tr><td class="a1"><b>${a}</b></td><td class="t">${e(n)}</td>${nums(o)}</tr>`;
    let body='';for(const g of S.grp){body+=`<tr class="bb-gh"><td class="a1"></td><td class="t" colspan="7">${U().tw(g.l)}</td></tr>`;for(const k of g.ks)if(S.cat[k])body+=row(k,S.cat[k].name,S.cat[k]);body+=totRow(g.t,g.s)}
    body+=totRow('Contingency',S.cont)+totRow('Grand Total',S.tot,'bb-grand');
    return B().pageTop('Cost Report',`${U().ver(S.bv)}<span class="gz-tag nc">Snapshot · ${e(when(z.at))}${z.label?' · '+e(z.label):''}</span>`,`<button type="button" class="bb-btn k" data-k="snback" onclick="GroveBBCost.snapView(null)">Back to Today</button>`)+figs(S.tot)+`<div class="bb-card bu-sht"><table class="bb-t bu-ta bu-cr">${head('Category')}<tbody>${body}</tbody></table></div>`}
  // BD31: Free Contingency, worked out here only: contingency less what's drawn and held, on the version this report reads
  const free=()=>{const k=report().cont;return {all:k.all,used:k.used,held:k.held,free:k.free}};
  const api={report,free,bver,C,snapDue,wrapOpen(){return wrapItems(report())},pageFor(){return printHTML()},cat(k){lv='acct';B().render2();setTimeout(()=>{const r=document.querySelector(`#main tr[data-cat="${k}"]`);if(r)r.scrollIntoView({block:'start'})},30)},
    pg(v){pg=v;B().render2()},bv(v){mutC(c=>{c.bv=v})},lv(l){lv=l;B().render2()},det(a){det=a;lv='det';B().render2()},hz(){mutC(c=>{c.hz=!c.hz})},cmp(v){mutC(c=>{c.cmp=v})},
    tc(a,v){mutC(c=>{const s=String(v).trim();if(s===''){delete c.tc[a];return}const n=num(s);if(n==null)return false;c.tc[a]=n})},
    drawAdd(hold){mutC(c=>{c.draws.push({id:B().nid(),dt:X_().today(),to:hold?'Post':'',why:hold?'POST RESERVE':'',amt:null,hold:!!hold})})},
    draw(id,f,v){mutC(c=>{const d=c.draws.find(z=>z.id===id);if(!d)return false;d[f]=f==='amt'?num(v):v})},drawDel(id){mutC(c=>{c.draws=c.draws.filter(z=>z.id!==id)})},
    reimb(cid){X_().mutX(x=>{for(const r of x.ex)if(r.card===cid&&r.amt>0)r.reimb=true;for(const r of X_().dprRows(x))if(r.card===cid&&r.amt>0)x.dpr[r.pid]=Object.assign({},x.dpr[r.pid]||{},{reimb:true})})},
    snap(){const R=report();mutC(c=>{c.snaps=(c.snaps||[]).concat([{id:B().nid(),at:Date.now(),label:'',d:snapData(R)}])});toast('Snapshot taken')},
    snapView(id){snapV=id;B().render2()},snapDel(id){mutC(c=>{c.snaps=(c.snaps||[]).filter(z=>z.id!==id)})},snapLabel(id,v){mutC(c=>{const z=(c.snaps||[]).find(q=>q.id===id);if(z)z.label=v},1)},
    floatBack(cid){X_().mutX(x=>{const c=x.cards.find(z=>z.id===cid);if(c)c.back=true})}};
  if(window.GroveGo&&GroveGo.view)GroveGo.view('budget','bbcost',()=>({lv,det,pg,snapV}),o=>{({lv=lv,det=det,pg=pg,snapV=snapV}=o)});
  window.GroveBBCost=api;
  const reg=()=>{if(!window.GroveBBMore){setTimeout(reg,50);return}GroveBBMore.reg('Cost Report',{html})};reg();
})();
