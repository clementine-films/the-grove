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
    const cc=X.cc.map(z=>({name:`${z.name} ${B().pctS(z.pct)}`,bud:z.amt,act:0,op:0,com:0,tc:z.amt,efc:z.amt,v:0}));
    const tot={bud:X.total,act:0,op:0,com:0,tc:0,efc:0,v:0};for(const g of grp)for(const f of ['act','op','com','tc','efc','v'])tot[f]=r2(tot[f]+g.s[f]);
    for(const f of ['act','op','com','tc','efc'])tot[f]=r2(tot[f]+cont[f]+cc.reduce((s,z)=>s+z[f],0));tot.v=r2(tot.bud-tot.efc);
    return {bv,X,acc,cat,grp,cont,cc,tot,def:X.deferred,c,x}}

  // ---------- page
  let lv='top',det=null,pg='Report';
  const secO=(id,t,cn,body,right)=>`<div class="bb-card" style="margin-bottom:12px"><div class="bb-bar" style="padding:12px 14px 6px;margin:0"><b style="font:600 20px 'EB Garamond',serif">${t}</b><b>${cn||''}</b>${right?`<div class="r">${right}</div>`:''}</div>${body}</div>`;
  function shootDay(){try{const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b);const t=X_().today();const i=ks.findIndex(k=>DAYS[k].iso===t);if(i<0)return '';return `Day ${i+1} of ${ks.length} · ${X_().wmd(t)}`}catch(z){return ''}}
  function html(){X_().addCss();if(snapV)return snapPage();const R=report(),b=B().BB(),th=B().theme(),ti=B().tint(th),ed=B().canEdit(),par=X_().par,tag=X_().tag;const cap=num(b.setup.cap);const vv=b.vers.find(v=>v.id===R.bv)||{};
    let hd0=`<div class="bb-bar"><h1 class="bb-h1">Cost Report</h1><select class="bb-fld" style="font-weight:900" onchange="GroveBBCost.bv(this.value)">${b.vers.map(v=>`<option value="${v.id}" ${v.id===R.bv?'selected':''}>${e(v.name)}${v.locked?' · Locked':''}</option>`).join('')}</select>${vv.locked?tag('LOCKED'):''}<b>${e(shootDay())}</b>
      <div class="r">${ed?`<button class="bb-btn s" style="position:relative" title="${snapDue()?'A DPR was approved since the last snapshot':'Lock today’s numbers'}" onclick="GroveBBCost.snap()">Snapshot${snapDue()?'<span class="bb-dot" style="position:absolute;top:-4px;right:-4px;margin:0;width:9px;height:9px"></span>':''}</button>`:''}${X_().seg([['top','Topsheet'],['acct','Accounts'],['det','Detail']],lv,'GroveBBCost.lv')}<button class="bb-btn s ${R.c.hz?'k':''}" onclick="GroveBBCost.hz()">${R.c.hz?'Show $0 rows':'Hide $0 rows'}</button></div></div>
      <div class="bb-card bb-stats">${X_().stat('Budget',money(R.tot.bud))}${X_().stat('Actual',money(R.tot.act))}${X_().stat('Committed',money(R.tot.op))}${X_().stat('Estimated final',money(R.tot.efc))}${X_().stat('Variance',par(R.tot.v),R.tot.v<0?'bad':'')}${cap!=null?X_().stat('Cap',money(cap)):''}</div>`;let h='';
    const cols=['Budget','Actual','Committed','To complete','Estimated final','Variance'];const F=['bud','act','op','tc','efc','v'];
    const nums=(o,edA)=>F.map(f=>f==='tc'&&edA?`<td style="width:110px"><input class="bb-ci n" data-k="tc.${edA}" value="${money(o.tc)}" ${ed?'':'disabled'} style="${o.typed?'font-weight:900':''}" title="${o.typed?'Typed':'What is left of the budget'}" onchange="GroveBBCost.tc('${edA}',this.value)"></td>`:`<td class="n">${f==='v'?`${par(o.v)}${o.v<-0.004?tag('OVER'):''}`:money(o[f])}</td>`).join('');
    const hz=o=>R.c.hz&&!F.some(f=>Math.abs(o[f])>0.004);
    const head=`<thead><tr><th style="background:${th};width:70px">Acct #</th><th style="background:${th}">Account</th>${cols.map(c=>`<th style="background:${th};text-align:right">${c}${B().info('col',c)}</th>`).join('')}</tr></thead>`;
    const totRow=(l,o,cls)=>`<tr class="${cls||'bb-tot'}"><td style="background:${cls?th:ti}"></td><td style="background:${cls?th:ti}">${l}</td>${F.map(f=>`<td class="n" style="background:${cls?th:ti}">${f==='v'?par(o.v):money(o[f])}</td>`).join('')}</tr>`;
    let body='';
    if(lv==='det')body=detHTML(R,th,ti,ed,nums);
    else{for(const g of R.grp){body+=`<tr class="bb-gh"><td colspan="8" style="background:${th}">${g.l}</td></tr>`;
        for(const k of g.ks){const t=R.cat[k];
          if(lv==='top'){if(hz(t))continue;body+=`<tr><td style="font-weight:900"><a onclick="GroveBBCost.lv('acct')">${k}</a></td><td style="font-weight:700">${e(t.name)}${t.allow?tag('ALLOW'):''}</td>${nums(t)}</tr>`}
          else{body+=`<tr class="bb-sub"><td>${k}</td><td>${e(t.name)}${t.allow?tag('ALLOW'):''}</td>${F.map(f=>`<td class="n">${f==='v'?par(t.v):money(t[f])}</td>`).join('')}</tr>`;
            for(const a of Object.keys(R.acc).filter(a=>R.acc[a].cat===k)){const o=R.acc[a];if(hz(o))continue;body+=`<tr><td><a style="font-weight:900" onclick="GroveBBCost.det('${a}')">${a}</a></td><td><a onclick="GroveBBCost.det('${a}')">${e(o.name)}</a></td>${nums(o,a)}</tr>`}}}
        body+=totRow(g.t,g.s)}
      body+=totRow(`Contingency ${B().pctS(R.X.contPct)}`,R.cont)+R.cc.map(z=>totRow(e(z.name),z)).join('')+totRow('Grand Total',R.tot,'bb-grand');
      if(R.def)body+=`<tr><td></td><td style="font-weight:700">Deferred · not in total</td><td class="n" style="font-weight:700">${money(R.def)}</td><td colspan="3"></td><td class="n" style="font-weight:700">${money(R.def)}</td><td></td></tr>`}
    h+=`<div class="bb-card" style="overflow:visible"><table class="bb-t">${lv==='det'?'':head}<tbody>${body}</tbody></table></div>`;
    const tabs=`<div style="margin:0 0 10px">${X_().seg(['Report','Contingency','Wrap','Versions'],pg,'GroveBBCost.pg')}</div>`;
    if(pg==='Contingency')return hd0+tabs+contHTML(R,th,ti,ed);if(pg==='Wrap')return hd0+tabs+wrapHTML(R,ed);if(pg==='Versions')return hd0+tabs+snapsHTML(R,th)+cmpHTML(R,th);
    return hd0+tabs+h}

  function detHTML(R,th,ti,ed,nums){const keys=Object.keys(R.acc);if(!keys.length)return `<tr><td style="padding:16px 10px;font-weight:700">No accounts in use yet.</td></tr>`;
    if(!det||!R.acc[det])det=keys.find(a=>R.acc[a].act||R.acc[a].op)||keys[0];const o=R.acc[det];const X=R.X;const L=B().LN(R.bv);const x=R.x;const tag=X_().tag;
    const E=X_().entries(x).filter(r=>String(r.acct)===String(det));const V=x.vp.filter(v=>!v.paid&&String(v.acct)===String(det)&&v.kind!=='REFUNDABLE');
    let h=`<tr><td colspan="9" style="padding:10px"><select class="bb-fld" style="font-weight:900" onchange="GroveBBCost.det(this.value)">${keys.map(a=>`<option value="${a}" ${a===det?'selected':''}>${a} ${e(R.acc[a].name)}</option>`).join('')}</select></td></tr>
      <tr><th style="background:${th};width:70px">Acct #</th><th style="background:${th}">Account</th>${['Budget','Actual','Committed','To complete','Estimated final','Variance'].map(c=>`<th style="background:${th};text-align:right">${c}</th>`).join('')}</tr>
      <tr><td style="font-weight:900">${det}</td><td style="font-weight:700">${e(o.name)}</td>${nums(o,det)}</tr>
      <tr class="bb-sub"><td colspan="9">Budget · ${e((B().BB().vers.find(v=>v.id===R.bv)||{}).name||'')}</td></tr>`;
    for(const r of (L.A[det]||[]).filter(r=>r.k==='line')){const z=X.rows[r.id]||{};h+=`<tr><td></td><td>${e(r.d||'')}${(z.tags||[]).map(B().tagHTML).join('')}</td><td class="n">${z.def||z.no?'':money(z.t)}</td><td colspan="5"></td></tr>`}
    h+=`<tr class="bb-sub"><td colspan="9">Actual · Expenses</td></tr>`+(E.map(r=>`<tr><td>${X_().md(r.dt)||'Day '+e(r.dpr||'')}</td><td>${e(r.ven)}${r.desc?' · '+e(r.desc):''}${r.dpr?tag('DPR'):''}</td><td></td><td class="n">${X_().sm(r.amt)}</td><td colspan="4"></td></tr>`).join('')||`<tr><td></td><td colspan="8">None yet</td></tr>`);
    const Q=X_().estimates(x).filter(r=>String(r.acct)===String(det));if(Q.length)h+=`<tr class="bb-sub"><td colspan="9">Committed · Set Needs</td></tr>`+Q.map(r=>`<tr><td>${X_().md(r.dt)}</td><td>${e(r.ven)}${r.desc?' · '+e(r.desc):''} · Estimate</td><td></td><td></td><td class="n">${money(num(r.amt)||0)}</td><td colspan="3"></td></tr>`).join('');
    if(V.length)h+=`<tr class="bb-sub"><td colspan="9">Committed · Vendor payments</td></tr>`+V.map(v=>`<tr><td>${X_().md(v.due)}</td><td>${e(v.ven)}${tag(v.kind||'DUE')}</td><td></td><td></td><td class="n">${money(num(v.amt)||0)}</td><td colspan="3"></td></tr>`).join('');
    return h}

  function contHTML(R,th,ti,ed){const c=R.c;let left=R.cont.all;const rows=c.draws.slice().sort((a,b)=>(a.dt||'').localeCompare(b.dt||'')).map(d=>{left=r2(left-(num(d.amt)||0));
      const inp=(f,v,ph,cls,type)=>`<input class="bb-ci ${cls||''}" ${type?`type="${type}"`:''} data-k="dr.${d.id}.${f}" value="${e(v??'')}" placeholder="${ph}" ${ed?'':'disabled'} onchange="GroveBBCost.draw('${d.id}','${f}',this.value)">`;
      return `<tr><td style="width:130px">${inp('dt',d.dt,'','','date')}</td><td style="width:220px">${d.hold?`<span class="bb-tag" style="background:#2b3a67;margin:0">HELD</span> ${inp('to',d.to,'For')}`:`<select class="bb-sel" ${ed?'':'disabled'} onchange="GroveBBCost.draw('${d.id}','to',this.value)">${X_().acctOpts(d.to)}</select>`}</td><td>${inp('why',d.why,'Reason')}</td><td style="width:110px">${inp('amt',d.amt!=null&&d.amt!==''?money(num(d.amt)):'','$0.00','n')}</td><td class="n" style="width:110px">${money(left)}</td><td style="width:30px">${ed?`<button class="bb-more" style="visibility:visible" aria-label="Delete" onclick="GroveBBCost.drawDel('${d.id}')">✕</button>`:''}</td></tr>`}).join('');
    const body=`<table class="bb-t"><thead><tr>${['Date','To','Reason','Amount','Left',''].map((x,i)=>`<th style="background:${th};${i===3||i===4?'text-align:right':''}">${x}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="6" style="padding:14px 10px;font-weight:700">Untouched.</td></tr>`}
      <tr class="bb-tot"><td colspan="4" style="background:${ti}">Free contingency</td><td class="n" style="background:${ti}">${money(R.cont.free)}</td><td style="background:${ti}"></td></tr></tbody></table>${ed?`<div style="padding:10px 14px;display:flex;gap:8px"><button class="bb-btn s" onclick="GroveBBCost.drawAdd(false)">+ Draw</button><button class="bb-btn s" onclick="GroveBBCost.drawAdd(true)">+ Hold</button></div>`:''}`;
    return secO('crcont','Contingency',`${money(R.cont.used)} of ${money(R.cont.all)} used${R.cont.held?` · ${money(R.cont.held)} held`:''}`,body,'',false)}

  // what's still open at wrap: unpaid vendors, deposits to get back, money owed to people, petty cash to return
  function wrapItems(R){const x=R.x,L=[];
    for(const v of x.vp)if(!v.paid)L.push({k:'vp:'+v.id,l:`${v.ven||'Vendor'}${v.terms?' · '+v.terms:''}`,t:v.kind==='REFUNDABLE'?'REFUNDABLE':v.kind||'DUE',amt:num(v.amt)||0,due:v.due||'',n:v.ven||'Vendor',d:v.terms||'',act:`GroveBBX.vpPaid('${v.id}')`,al:v.kind==='REFUNDABLE'?'Back':'Paid'});
    for(const c of x.cards){const mine=X_().entries(x).filter(r=>r.card===c.id);
      if(c.kind==='PERSONAL'){const ow=r2(mine.filter(r=>!r.reimb&&r.amt>0).reduce((s,r)=>s+r.amt,0));if(ow)L.push({k:'re:'+c.id,l:`Reimbursement · ${c.owner||c.name}`,t:'OWED',amt:ow,act:`GroveBBCost.reimb('${c.id}')`,al:'Reimbursed'})}
      if(c.kind==='PETTY'&&num(c.float)&&!c.back){const P=X_().pettyState(x,c,X_().entries(x));if(P.left)L.push({k:'pc:'+c.id,l:`${c.name||'Petty cash'} · return float`,t:'DUE',amt:P.left,act:`GroveBBCost.floatBack('${c.id}')`,al:'Returned'})}}
    for(const r of X_().entries(x))if(r.retBy&&!r.retDone&&!r.ret)L.push({k:'rb:'+r.id,l:`${r.ven||'Purchase'}${r.desc?' · '+r.desc:''} · return by ${X_().md(r.retBy)}`,t:'RETURN BY',amt:r.amt,due:r.retBy,n:r.ven||'Purchase',d:r.desc||'',act:`GroveBBX.returned('${r.id}')`,al:'Returned'});
    return L}
  function wrapHTML(R,ed){const L=wrapItems(R);if(!L.length)return '';const tag=X_().tag;
    return secO('crwrap','Wrap',`${L.length} open`,`<table class="bb-t"><tbody>${L.map(i=>`<tr><td style="font-weight:700">${e(i.l)}</td><td style="width:110px">${tag(i.t)}</td><td class="n" style="width:120px">${money(i.amt)}</td><td style="width:120px;text-align:right">${ed?`<button class="bb-btn s" onclick="${i.act}">${i.al}</button>`:''}</td></tr>`).join('')}</tbody></table>`,'',false)}

  function cmpHTML(R,th){const b=B().BB();const others=b.vers.filter(v=>v.id!==R.bv);if(!others.length)return '';let o=C().cmp;if(!others.find(v=>v.id===o))o=others[others.length-1].id;
    const A=B().calc(B().LN(o)),Bx=R.X,Ch=B().chart();const ks=Object.keys(Ch).filter(k=>(A.cat[k]&&A.cat[k].t)||(Bx.cat[k]&&Bx.cat[k].t));const nm=id=>e((b.vers.find(v=>v.id===id)||{}).name||'');
    const d=(x,y)=>{const v=r2(y-x);return v?`<span class="${v>0?'bb-bad':'bb-neg'}" style="font-weight:900">${v>0?'+':'−'}${money(Math.abs(v))}</span>`:''};
    const body=`<table class="bb-t"><thead><tr><th style="background:${th};width:70px">Acct #</th><th style="background:${th}">Category</th><th style="background:${th};text-align:right">${nm(o)}</th><th style="background:${th};text-align:right">${nm(R.bv)}</th><th style="background:${th};text-align:right">Change</th></tr></thead><tbody>${ks.map(k=>`<tr><td style="font-weight:900">${k}</td><td>${e(Ch[k].name)}</td><td class="n">${money((A.cat[k]||{}).t)}</td><td class="n">${money((Bx.cat[k]||{}).t)}</td><td class="n">${d((A.cat[k]||{}).t||0,(Bx.cat[k]||{}).t||0)}</td></tr>`).join('')}
      <tr class="bb-tot"><td></td><td>Grand Total</td><td class="n">${money(A.total)}</td><td class="n">${money(Bx.total)}</td><td class="n">${d(A.total,Bx.total)}</td></tr></tbody></table>`;
    return secO('crcmp',`Compare`,'',body,`${nm(R.bv)} vs <select class="bb-fld" onchange="GroveBBCost.cmp(this.value)">${others.map(v=>`<option value="${v.id}" ${v.id===o?'selected':''}>${e(v.name)}</option>`).join('')}</select>`,false)}


  // ---------- snapshots: a button, not automatic (short shoots); a dot on it once a DPR is approved after the last one
  let snapV=null;
  function snapDue(){const c=C();const last=Math.max(0,...(c.snaps||[]).map(z=>z.at||0));const h=H();if(!h)return false;
    try{return h.all('dpr').some(r=>r.d&&r.d.appr&&r.d.appr>last)}catch(z){return false}}
  function snapsHTML(R,th){const L=(C().snaps||[]).slice().sort((a,b)=>(b.at||0)-(a.at||0));if(!L.length)return '';
    const dt=t=>new Date(t).toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
    return secO('crsnap','Snapshots',L.length,`<table class="bb-t"><thead><tr>${['Taken','Label','Budget','Estimated final','Variance',''].map((c,i)=>`<th style="background:${th};${i>=2&&i<=4?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${L.map(z=>{const t=(z.d||{}).tot||{};
      return `<tr><td>${e(dt(z.at))}</td><td><input class="bb-ci" value="${e(z.label||'')}" placeholder="Label" ${B().canEdit()?'':'disabled'} onchange="GroveBBCost.snapLabel('${z.id}',this.value)"></td><td class="n">${z.d?money(t.bud):''}</td><td class="n">${z.d?money(t.efc):''}</td><td class="n">${z.d?X_().par(t.v):''}</td><td style="text-align:right;width:150px">${z.d?`<button class="bb-btn s" onclick="GroveBBCost.snapView('${z.id}')">View</button>`:''}${B().canEdit()?`<button class="bb-more" style="visibility:visible" aria-label="Delete snapshot" onclick="GroveBBCost.snapDel('${z.id}')">✕</button>`:''}</td></tr>`}).join('')}</tbody></table>`,'',false)}
  function snapData(R){const pick=o=>({bud:o.bud,act:o.act,op:o.op,com:o.com,tc:o.tc,efc:o.efc,v:o.v});
    return {bv:R.bv,acc:Object.fromEntries(Object.entries(R.acc).map(([a,o])=>[a,Object.assign({name:o.name,cat:o.cat},pick(o))])),cat:Object.fromEntries(Object.entries(R.cat).map(([k,o])=>[k,Object.assign({name:o.name},pick(o))])),
      grp:R.grp.map(g=>({l:g.l,t:g.t,ks:g.ks,s:pick(g.s)})),cont:pick(R.cont),tot:pick(R.tot)}}
  function snapPage(){const z=(C().snaps||[]).find(q=>q.id===snapV);if(!z||!z.d){snapV=null;return html()}const S=z.d,th=B().theme(),ti=B().tint(th),par=X_().par;const F=['bud','act','op','tc','efc','v'];
    const row=(a,n,o,cls)=>`<tr class="${cls||''}"><td style="font-weight:900">${a}</td><td style="font-weight:700">${e(n)}</td>${F.map(f=>`<td class="n">${f==='v'?par(o.v):money(o[f])}</td>`).join('')}</tr>`;
    let body='';for(const g of S.grp){body+=`<tr class="bb-gh"><td colspan="8" style="background:${th}">${g.l}</td></tr>`;for(const k of g.ks)if(S.cat[k])body+=row(k,S.cat[k].name,S.cat[k]);body+=row('',g.t,g.s,'bb-tot')}
    body+=row('','Contingency',S.cont,'bb-tot')+row('','Grand Total',S.tot,'bb-tot');
    return `<div class="bb-bar"><h1 class="bb-h1">Cost Report <span>Snapshot · ${e(new Date(z.at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}${z.label?' · '+e(z.label):''}</span></h1><div class="r"><button class="bb-btn k" onclick="GroveBBCost.snapView(null)">Back to today</button></div></div>
      <div class="bb-card bb-stats">${X_().stat('Budget',money(S.tot.bud))}${X_().stat('Actual',money(S.tot.act))}${X_().stat('Committed',money(S.tot.op))}${X_().stat('Estimated final',money(S.tot.efc))}${X_().stat('Variance',par(S.tot.v),S.tot.v<0?'bad':'')}</div>
      <div class="bb-card"><table class="bb-t"><thead><tr><th style="background:${th};width:70px">Acct #</th><th style="background:${th}">Category</th>${['Budget','Actual','Committed','To complete','Estimated final','Variance'].map(c=>`<th style="background:${th};text-align:right">${c}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`}
  // BD31: Free Contingency, worked out here only: contingency less what's drawn and held, on the version this report reads
  const free=()=>{const k=report().cont;return {all:k.all,used:k.used,held:k.held,free:k.free}};
  const api={report,free,bver,C,snapDue,wrapOpen(){return wrapItems(report())},pageFor(o){const k=lv,q=pg;lv=o.lv||'top';pg='Report';try{return html()}finally{lv=k;pg=q}},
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
