/* The Grove · Budget & Books · Cost Report (canvas 41, agreed Dec 6).
   Budget (a saved version, usually the locked Shooting Budget) against Actual (Expenses) and Open (unpaid vendor
   payments). Committed = Actual + Open. To complete defaults to what's left of the budget and can be typed over.
   EFC = Committed + To complete. Variance = Budget − EFC, in parentheses when over. Three levels like the budget.
   Sens bbc (money): bv (budget version), tc {acct: typed To complete}, draws [{id,dt,to,why,amt,hold}], wrap {key:1}. */
(function(){
  'use strict';
  const B=()=>window.GroveBB,X_=()=>window.GroveBBX;const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>B().e(t),money=n=>B().money(n),num=v=>B().num(v);
  const clone=o=>JSON.parse(JSON.stringify(o));const r2=n=>Math.round(n*100)/100;
  function C(){const h=H();return Object.assign({tc:{},draws:[],wrap:{},hz:false},clone((h&&h.sens('bbc'))||{}))}
  function mutC(fn,keep){if(!B().canEdit()){toast('You can view the cost report, not change it');return}const c=C();if(fn(c)===false)return;H().sensPut('bbc','money',c);keep?0:B().render2()}
  // the Budget column: the chosen version, else the newest locked one, else the working version
  function bver(){const b=B().BB(),c=C();if(c.bv&&b.vers.find(v=>v.id===c.bv))return c.bv;const lk=b.vers.filter(v=>v.locked).sort((x,y)=>(y.at||0)-(x.at||0))[0];return lk?lk.id:b.cv}

  // ---------- the numbers
  function report(){const bv=bver();const L=B().LN(bv);const X=B().calc(L);const Ch=B().chart();const x=X_().X();const A=X_().actual(x),O=X_().open(x);const c=C();
    const acc={},cat={};const allow={};
    for(const k in Ch)for(const a in Ch[k].acc){const bud=(X.acc[a]||{}).t||0,act=A[a]||0,op=O[a]||0;if(!bud&&!act&&!op&&!(L.A[a]||[]).length)continue;
      const com=r2(act+op);const typed=c.tc[a]!=null&&c.tc[a]!=='';const tc=typed?+c.tc[a]:Math.max(0,r2(bud-com));const efc=r2(com+tc);
      acc[a]={a,cat:k,name:Ch[k].acc[a].name,bud,act,op,com,tc,typed,efc,v:r2(bud-efc)};
      if((L.A[a]||[]).some(r=>r.k==='line'&&r.u==='Allow'))allow[k]=1}
    for(const a in acc){const r=acc[a];const t=cat[r.cat]=cat[r.cat]||{k:r.cat,name:Ch[r.cat].name,bud:0,act:0,op:0,com:0,tc:0,efc:0,v:0,allow:!!allow[r.cat]};for(const f of ['bud','act','op','com','tc','efc','v'])t[f]=r2(t[f]+r[f])}
    const G=[['ABOVE THE LINE',1100,1999,'Total Above the Line'],['PRODUCTION',2000,3999,'Total Production'],['POST PRODUCTION',4000,4999,'Total Post Production'],['OTHER COSTS',5000,9999,'Total Other Costs']];
    const grp=G.map(([l,lo,hi,t])=>{const ks=Object.keys(cat).filter(k=>+k>=lo&&+k<=hi);const s={bud:0,act:0,op:0,com:0,tc:0,efc:0,v:0};ks.forEach(k=>{for(const f in s)s[f]=r2(s[f]+cat[k][f])});return {l,t,ks,s}}).filter(g=>g.ks.length);
    const used=r2(c.draws.filter(d=>!d.hold).reduce((s,d)=>s+(num(d.amt)||0),0)),held=r2(c.draws.filter(d=>d.hold).reduce((s,d)=>s+(num(d.amt)||0),0));
    const cont={bud:X.cont,act:used,op:0,com:used,tc:r2(X.cont-used),efc:X.cont,v:0,held,free:r2(X.cont-used-held)};
    const cc=X.cc.map(z=>({name:`${z.name} ${B().pctS(z.pct)}`,bud:z.amt,act:0,op:0,com:0,tc:z.amt,efc:z.amt,v:0}));
    const tot={bud:X.total,act:0,op:0,com:0,tc:0,efc:0,v:0};for(const g of grp)for(const f of ['act','op','com','tc','efc','v'])tot[f]=r2(tot[f]+g.s[f]);
    for(const f of ['act','op','com','tc','efc'])tot[f]=r2(tot[f]+cont[f]+cc.reduce((s,z)=>s+z[f],0));tot.v=r2(tot.bud-tot.efc);
    return {bv,X,acc,cat,grp,cont,cc,tot,def:X.deferred,c,x}}

  // ---------- page
  let lv='top',det=null;
  function shootDay(){try{const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b);const t=X_().today();const i=ks.findIndex(k=>DAYS[k].iso===t);if(i<0)return '';return `Day ${i+1} of ${ks.length} · ${X_().wmd(t)}`}catch(z){return ''}}
  function html(){X_().addCss();const R=report(),b=B().BB(),th=B().theme(),ti=B().tint(th),ed=B().canEdit(),par=X_().par,tag=X_().tag;const cap=num(b.setup.cap);const vv=b.vers.find(v=>v.id===R.bv)||{};
    let h=`<div class="bb-bar"><h1 class="bb-h1">Cost Report</h1><select class="bb-fld" style="font-weight:900" onchange="GroveBBCost.bv(this.value)">${b.vers.map(v=>`<option value="${v.id}" ${v.id===R.bv?'selected':''}>${e(v.name)}${v.locked?' · Locked':''}</option>`).join('')}</select>${vv.locked?tag('LOCKED'):''}<b>${e(shootDay())}</b>
      <div class="r">${X_().seg([['top','Topsheet'],['acct','Accounts'],['det','Detail']],lv,'GroveBBCost.lv')}<button class="bb-btn s ${R.c.hz?'k':''}" onclick="GroveBBCost.hz()">${R.c.hz?'Show $0 rows':'Hide $0 rows'}</button></div></div>
      <div class="bb-card bb-stats">${X_().stat('Budget',money(R.tot.bud))}${X_().stat('Actual',money(R.tot.act))}${X_().stat('Committed',money(R.tot.com))}${X_().stat('EFC',money(R.tot.efc))}${X_().stat('Variance',par(R.tot.v),R.tot.v<0?'bad':'')}${cap!=null?X_().stat('Cap',money(cap),R.tot.efc>cap?'bad':''):''}</div>`;
    const cols=['Budget','Actual','Open','Committed','To complete','EFC','Variance'];const F=['bud','act','op','com','tc','efc','v'];
    const nums=(o,edA)=>F.map(f=>f==='tc'&&edA?`<td style="width:110px"><input class="bb-ci n" data-k="tc.${edA}" value="${money(o.tc)}" ${ed?'':'disabled'} style="${o.typed?'font-weight:900':''}" title="${o.typed?'Typed':'What is left of the budget'}" onchange="GroveBBCost.tc('${edA}',this.value)"></td>`:`<td class="n">${f==='v'?`${par(o.v)}${o.v<-0.004?tag('OVER'):''}`:money(o[f])}</td>`).join('');
    const hz=o=>R.c.hz&&!F.some(f=>Math.abs(o[f])>0.004);
    const head=`<thead><tr><th style="background:${th};width:70px">Acct #</th><th style="background:${th}">Account</th>${cols.map(c=>`<th style="background:${th};text-align:right">${c}</th>`).join('')}</tr></thead>`;
    const totRow=(l,o,cls)=>`<tr class="${cls||'bb-tot'}"><td style="background:${cls?th:ti}"></td><td style="background:${cls?th:ti}">${l}</td>${F.map(f=>`<td class="n" style="background:${cls?th:ti}">${f==='v'?par(o.v):money(o[f])}</td>`).join('')}</tr>`;
    let body='';
    if(lv==='det')body=detHTML(R,th,ti,ed,nums);
    else{for(const g of R.grp){body+=`<tr class="bb-gh"><td colspan="9" style="background:${th}">${g.l}</td></tr>`;
        for(const k of g.ks){const t=R.cat[k];
          if(lv==='top'){if(hz(t))continue;body+=`<tr><td style="font-weight:900"><a onclick="GroveBBCost.lv('acct')">${k}</a></td><td style="font-weight:700">${e(t.name)}${t.allow?tag('ALLOW'):''}</td>${nums(t)}</tr>`}
          else{body+=`<tr class="bb-sub"><td>${k}</td><td>${e(t.name)}${t.allow?tag('ALLOW'):''}</td>${F.map(f=>`<td class="n">${f==='v'?par(t.v):money(t[f])}</td>`).join('')}</tr>`;
            for(const a of Object.keys(R.acc).filter(a=>R.acc[a].cat===k)){const o=R.acc[a];if(hz(o))continue;body+=`<tr><td><a style="font-weight:900" onclick="GroveBBCost.det('${a}')">${a}</a></td><td><a onclick="GroveBBCost.det('${a}')">${e(o.name)}</a></td>${nums(o,a)}</tr>`}}}
        body+=totRow(g.t,g.s)}
      body+=totRow(`Contingency ${B().pctS(R.X.contPct)}`,R.cont)+R.cc.map(z=>totRow(e(z.name),z)).join('')+totRow('Grand Total',R.tot,'bb-grand');
      if(R.def)body+=`<tr><td></td><td style="font-weight:700">Deferred · not in total</td><td class="n" style="font-weight:700">${money(R.def)}</td><td colspan="4"></td><td class="n" style="font-weight:700">${money(R.def)}</td><td></td></tr>`}
    h+=`<div class="bb-card" style="overflow:visible"><table class="bb-t">${lv==='det'?'':head}<tbody>${body}</tbody></table></div>`;
    h+=contHTML(R,th,ti,ed)+wrapHTML(R,ed)+cmpHTML(R,th);
    return h}

  function detHTML(R,th,ti,ed,nums){const keys=Object.keys(R.acc);if(!keys.length)return `<tr><td style="padding:16px 10px;font-weight:700">No accounts in use yet.</td></tr>`;
    if(!det||!R.acc[det])det=keys.find(a=>R.acc[a].act||R.acc[a].op)||keys[0];const o=R.acc[det];const X=R.X;const L=B().LN(R.bv);const x=R.x;const tag=X_().tag;
    const E=X_().entries(x).filter(r=>String(r.acct)===String(det));const V=x.vp.filter(v=>!v.paid&&String(v.acct)===String(det)&&v.kind!=='REFUNDABLE');
    let h=`<tr><td colspan="9" style="padding:10px"><select class="bb-fld" style="font-weight:900" onchange="GroveBBCost.det(this.value)">${keys.map(a=>`<option value="${a}" ${a===det?'selected':''}>${a} ${e(R.acc[a].name)}</option>`).join('')}</select></td></tr>
      <tr><th style="background:${th};width:70px">Acct #</th><th style="background:${th}">Account</th>${['Budget','Actual','Open','Committed','To complete','EFC','Variance'].map(c=>`<th style="background:${th};text-align:right">${c}</th>`).join('')}</tr>
      <tr><td style="font-weight:900">${det}</td><td style="font-weight:700">${e(o.name)}</td>${nums(o,det)}</tr>
      <tr class="bb-sub"><td colspan="9">Budget · ${e((B().BB().vers.find(v=>v.id===R.bv)||{}).name||'')}</td></tr>`;
    for(const r of (L.A[det]||[]).filter(r=>r.k==='line')){const z=X.rows[r.id]||{};h+=`<tr><td></td><td>${e(r.d||'')}${(z.tags||[]).map(B().tagHTML).join('')}</td><td class="n">${z.def?'':money(z.t)}</td><td colspan="6"></td></tr>`}
    h+=`<tr class="bb-sub"><td colspan="9">Actual · Expenses</td></tr>`+(E.map(r=>`<tr><td>${X_().md(r.dt)||'Day '+e(r.dpr||'')}</td><td>${e(r.ven)}${r.desc?' · '+e(r.desc):''}${r.dpr?tag('DPR'):''}</td><td></td><td class="n">${X_().sm(r.amt)}</td><td colspan="5"></td></tr>`).join('')||`<tr><td></td><td colspan="8">None yet</td></tr>`);
    if(V.length)h+=`<tr class="bb-sub"><td colspan="9">Open · Vendor payments</td></tr>`+V.map(v=>`<tr><td>${X_().md(v.due)}</td><td>${e(v.ven)}${tag(v.kind||'DUE')}</td><td></td><td></td><td class="n">${money(num(v.amt)||0)}</td><td colspan="4"></td></tr>`).join('');
    return h}

  function contHTML(R,th,ti,ed){const c=R.c;let left=R.cont.bud;const rows=c.draws.slice().sort((a,b)=>(a.dt||'').localeCompare(b.dt||'')).map(d=>{left=r2(left-(num(d.amt)||0));
      const inp=(f,v,ph,cls,type)=>`<input class="bb-ci ${cls||''}" ${type?`type="${type}"`:''} data-k="dr.${d.id}.${f}" value="${e(v??'')}" placeholder="${ph}" ${ed?'':'disabled'} onchange="GroveBBCost.draw('${d.id}','${f}',this.value)">`;
      return `<tr><td style="width:130px">${inp('dt',d.dt,'','','date')}</td><td style="width:220px">${d.hold?`<span class="bb-tag" style="background:#2b3a67;margin:0">HELD</span> ${inp('to',d.to,'For')}`:`<select class="bb-sel" ${ed?'':'disabled'} onchange="GroveBBCost.draw('${d.id}','to',this.value)">${X_().acctOpts(d.to)}</select>`}</td><td>${inp('why',d.why,'Reason')}</td><td style="width:110px">${inp('amt',d.amt!=null&&d.amt!==''?money(num(d.amt)):'','$0.00','n')}</td><td class="n" style="width:110px">${money(left)}</td><td style="width:30px">${ed?`<button class="bb-more" style="visibility:visible" aria-label="Delete" onclick="GroveBBCost.drawDel('${d.id}')">✕</button>`:''}</td></tr>`}).join('');
    const body=`<table class="bb-t"><thead><tr>${['Date','To','Reason','Amount','Left',''].map((x,i)=>`<th style="background:${th};${i===3||i===4?'text-align:right':''}">${x}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="6" style="padding:14px 10px;font-weight:700">Untouched.</td></tr>`}
      <tr class="bb-tot"><td colspan="4" style="background:${ti}">Free contingency</td><td class="n" style="background:${ti}">${money(R.cont.free)}</td><td style="background:${ti}"></td></tr></tbody></table>${ed?`<div style="padding:10px 14px;display:flex;gap:8px"><button class="bb-btn s" onclick="GroveBBCost.drawAdd(false)">+ Draw</button><button class="bb-btn s" onclick="GroveBBCost.drawAdd(true)">+ Hold</button></div>`:''}`;
    return X_().sec('crcont','Contingency',`${money(R.cont.act)} of ${money(R.cont.bud)} used${R.cont.held?` · ${money(R.cont.held)} held`:''}`,body,'',false)}

  // what's still open at wrap: unpaid vendors, deposits to get back, money owed to people, petty cash to return
  function wrapItems(R){const x=R.x,L=[];
    for(const v of x.vp)if(!v.paid)L.push({k:'vp:'+v.id,l:`${v.ven||'Vendor'}${v.terms?' · '+v.terms:''}`,t:v.kind==='REFUNDABLE'?'REFUNDABLE':v.kind||'DUE',amt:num(v.amt)||0,act:`GroveBBX.vpPaid('${v.id}')`,al:v.kind==='REFUNDABLE'?'Back':'Paid'});
    for(const c of x.cards){const mine=X_().entries(x).filter(r=>r.card===c.id);
      if(c.kind==='PERSONAL'){const ow=r2(mine.filter(r=>!r.reimb&&r.amt>0).reduce((s,r)=>s+r.amt,0));if(ow)L.push({k:'re:'+c.id,l:`Reimbursement · ${c.owner||c.name}`,t:'OWED',amt:ow,act:`GroveBBCost.reimb('${c.id}')`,al:'Reimbursed'})}
      if(c.kind==='PETTY'&&num(c.float)&&!c.back){const left=r2((num(c.float)||0)-mine.reduce((s,r)=>s+r.amt,0));if(left)L.push({k:'pc:'+c.id,l:`${c.name||'Petty cash'} · return float`,t:'DUE',amt:left,act:`GroveBBCost.floatBack('${c.id}')`,al:'Returned'})}}
    return L}
  function wrapHTML(R,ed){const L=wrapItems(R);if(!L.length)return '';const tag=X_().tag;
    return X_().sec('crwrap','Wrap',`${L.length} open`,`<table class="bb-t"><tbody>${L.map(i=>`<tr><td style="font-weight:700">${e(i.l)}</td><td style="width:110px">${tag(i.t)}</td><td class="n" style="width:120px">${money(i.amt)}</td><td style="width:120px;text-align:right">${ed?`<button class="bb-btn s" onclick="${i.act}">${i.al}</button>`:''}</td></tr>`).join('')}</tbody></table>`,'',false)}

  function cmpHTML(R,th){const b=B().BB();const others=b.vers.filter(v=>v.id!==R.bv);if(!others.length)return '';let o=C().cmp;if(!others.find(v=>v.id===o))o=others[others.length-1].id;
    const A=B().calc(B().LN(o)),Bx=R.X,Ch=B().chart();const ks=Object.keys(Ch).filter(k=>(A.cat[k]&&A.cat[k].t)||(Bx.cat[k]&&Bx.cat[k].t));const nm=id=>e((b.vers.find(v=>v.id===id)||{}).name||'');
    const d=(x,y)=>{const v=r2(y-x);return v?`<span class="${v>0?'bb-bad':'bb-neg'}" style="font-weight:900">${v>0?'+':'−'}${money(Math.abs(v))}</span>`:''};
    const body=`<table class="bb-t"><thead><tr><th style="background:${th};width:70px">Acct #</th><th style="background:${th}">Category</th><th style="background:${th};text-align:right">${nm(o)}</th><th style="background:${th};text-align:right">${nm(R.bv)}</th><th style="background:${th};text-align:right">Change</th></tr></thead><tbody>${ks.map(k=>`<tr><td style="font-weight:900">${k}</td><td>${e(Ch[k].name)}</td><td class="n">${money((A.cat[k]||{}).t)}</td><td class="n">${money((Bx.cat[k]||{}).t)}</td><td class="n">${d((A.cat[k]||{}).t||0,(Bx.cat[k]||{}).t||0)}</td></tr>`).join('')}
      <tr class="bb-tot"><td></td><td>Grand Total</td><td class="n">${money(A.total)}</td><td class="n">${money(Bx.total)}</td><td class="n">${d(A.total,Bx.total)}</td></tr></tbody></table>`;
    return X_().sec('crcmp',`Compare`,'',body,`${nm(R.bv)} vs <select class="bb-fld" onchange="GroveBBCost.cmp(this.value)">${others.map(v=>`<option value="${v.id}" ${v.id===o?'selected':''}>${e(v.name)}</option>`).join('')}</select>`,false)}

  const api={report,bver,C,pageFor(o){const k=lv;lv=o.lv||'top';try{return html()}finally{lv=k}},
    bv(v){mutC(c=>{c.bv=v})},lv(l){lv=l;B().render2()},det(a){det=a;lv='det';B().render2()},hz(){mutC(c=>{c.hz=!c.hz})},cmp(v){mutC(c=>{c.cmp=v})},
    tc(a,v){mutC(c=>{const s=String(v).trim();if(s===''){delete c.tc[a];return}const n=num(s);if(n==null)return false;c.tc[a]=n})},
    drawAdd(hold){mutC(c=>{c.draws.push({id:B().nid(),dt:X_().today(),to:hold?'Post':'',why:hold?'POST RESERVE':'',amt:null,hold:!!hold})})},
    draw(id,f,v){mutC(c=>{const d=c.draws.find(z=>z.id===id);if(!d)return false;d[f]=f==='amt'?num(v):v})},drawDel(id){mutC(c=>{c.draws=c.draws.filter(z=>z.id!==id)})},
    reimb(cid){X_().mutX(x=>{for(const r of x.ex)if(r.card===cid&&r.amt>0)r.reimb=true})},
    floatBack(cid){X_().mutX(x=>{const c=x.cards.find(z=>z.id===cid);if(c)c.back=true})}};
  window.GroveBBCost=api;
  const reg=()=>{if(!window.GroveBBMore){setTimeout(reg,50);return}GroveBBMore.reg('Cost Report',{html})};reg();
})();
