/* The Grove · Budget & Books · Analysis · Cap Solver (canvas 39, approved Dec 6).
   Fit this budget: levers that bring the estimate under the cap, ranked by what they save. Every lever's target is
   editable; savings are worked out by re-running the whole budget (fringes, globals and contingency included).
   Protect accounts never offer levers. Tiers (Protect · Flex · Skim) are set per category or per account.
   Fit (agreed Dec 7): over the cap, each Allow line's suggested cut is its share of the overage (before contingency),
   by size (or evenly) among the Allow lines of its tier, rounded to $10 and never below its Ranges Low; under the cap
   there's no suggestion. Step levers keep n → n−1.
   Start from a cap: Waterfall (default: Skim down to its Low first, then Flex, Protect never) · Even · Ratio (Skim : Flex).
   Apply writes the selected levers into the working version (or a new one if it's locked); scenarios are kept in bb.scen. */
(function(){
  'use strict';
  const B=()=>window.GroveBB,X_=()=>window.GroveBBX;const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>B().e(t),money=n=>B().money(n),num=v=>B().num(v);
  const clone=o=>JSON.parse(JSON.stringify(o)),r2=n=>Math.round(n*100)/100;
  const defTier=c=>['1400','2600','2900','3400'].includes(c)?'Protect':['2800','4000'].includes(c)?'Skim':'Flex';
  function tierOf(a){const b=B().BB();const c=String(Math.floor(+a/100)*100);return (b.tier||{})[a]||(b.tier||{})[c]||defTier(c)}
  let mode='fit',sel={},tgt={},all=false;

  // ---------- levers
  // each Allow line's suggested target: its share of the overage (pre-contingency) among its tier's Allow lines,
  // by size or evenly, rounded to $10, never below the Low that Ranges & Risk gives its account
  function allowCuts(L,X){const b=B().BB();const cap=num(b.setup.cap);const out={};if(cap==null||X.total<=cap)return out;
    const mult=1+(X.contPct+X.cc.reduce((s,z)=>s+z.pct,0))/100;const over=(X.total-cap)/mult;const how=(window.GroveBBAn?GroveBBAn.AN().lev:'size');
    let rng={};try{rng=GroveBBAn.ranges(b.cv).acc}catch(z){}
    const T={};for(const a in L.A){const tier=tierOf(a);if(tier==='Protect')continue;for(const r of L.A[a]){if(r.k!=='line'||r.u!=='Allow')continue;const R=num(r.r);if(R==null||R<=0)continue;(T[tier]=T[tier]||[]).push({r,a,R})}}
    for(const tier in T){const list=T[tier];const tot=list.reduce((s,x)=>s+x.R,0);for(const x of list){const share=how==='even'?over/list.length:over*x.R/tot;
      const o=rng[x.a];const acctLo=o?o.lo:0;const other=o?Math.max(0,o.li-x.R):0;const floor=Math.max(0,acctLo-other);
      let to=Math.round((x.R-share)/10)*10;if(to<floor)to=Math.ceil(floor/10)*10;if(to<x.R)out[x.r.id]=Math.min(x.R,to)}}
    return out}
  let allowCut={};
  function levers(){const b=B().BB(),L=B().LN(),X=B().calc(L),g=B().G();const out=[];allowCut=allowCuts(L,X);
    for(const a in L.A){const ac=B().acctOf(a);if(!ac)continue;const tier=tierOf(a);if(tier==='Protect')continue;
      for(const r of L.A[a]){if(r.k!=='line')continue;const z=X.rows[r.id];if(!z||z.def||!z.t)continue;const nm=r.d||ac.name;
        const R=num(r.r);
        if(tier==='Skim')out.push({id:'drop:'+r.id,a,tier,kind:'drop',line:r.id,label:`Drop ${nm}`});
        if(/\bRBD\b/i.test(String(r.a||''))&&(+g.RBD||0)>1)out.push({id:'rbd:'+r.id,a,tier,kind:'rbd',line:r.id,from:+g.RBD,to:+g.RBD-1,label:`${nm} · billing days`,unit:''});
        else if(r.u==='Allow'&&R!=null&&R>0){if(allowCut[r.id]!=null)out.push({id:'allow:'+r.id,a,tier,kind:'allow',line:r.id,from:R,to:allowCut[r.id],label:`${nm} · Allow`,money:true})}
        else if(typeof r.a==='number'&&r.a>1&&R!=null)out.push({id:'qty:'+r.id,a,tier,kind:'qty',line:r.id,from:r.a,to:r.a-1,label:`${nm}`,unit:r.u||''})}}
    if((+g.SD||0)>1)out.push({id:'g:SD',a:'',tier:'',kind:'g',g:'SD',from:+g.SD,to:+g.SD-1,label:'Shoot days',sched:true});
    if((+g.MOVE||0)>0)out.push({id:'g:MOVE',a:'',tier:'',kind:'g',g:'MOVE',from:+g.MOVE,to:0,label:'Company moves',sched:true});
    for(const l of out)if(tgt[l.id]!=null)l.to=tgt[l.id];
    return out}
  // the budget with these levers applied → {L, b}
  function applied(list){const b=B().BB(),L=B().LN();const LL=clone(L),bb=clone(b);
    for(const l of list){if(l.kind==='g'){bb.g[l.g]=l.to;continue}const rows=LL.A[l.a]||[];const i=rows.findIndex(r=>r.id===l.line);if(i<0)continue;const r=rows[i];
      if(l.kind==='drop')rows.splice(i,1);else if(l.kind==='rbd')r.a=String(r.a).replace(/\bRBD\b/gi,String(l.to));else if(l.kind==='allow')r.r=l.to;else if(l.kind==='qty')r.a=l.to}
    return {L:LL,b:bb}}
  function save1(l,base){const A=applied([l]);return r2(base-B().calc(A.L,A.b).total)}

  // ---------- page
  function html(){X_().addCss();const b=B().BB(),ed=B().canEdit(),th=B().theme(),ti=B().tint(th);const X=B().calc();const cap=num(b.setup.cap);
    let h=`<div class="bb-bar"><h1 class="bb-h1">Cap Solver</h1>${X_().seg([['fit','Fit this budget'],['cap','Start from a cap']],mode,'GroveBBCap.mode')}
      <label style="display:inline-flex;gap:6px;align-items:center;margin-left:8px"><span class="bb-lbl">Cap</span><input class="bb-fld" style="width:130px;font-weight:900" data-k="cap.cap" value="${cap!=null?money(cap):''}" placeholder="$0.00" ${ed?'':'disabled'} onchange="GroveBBCap.cap(this.value)"></label></div>`;
    if(cap==null)return h+`<div class="bb-empty">Type a cap to solve for.</div>`;
    return h+(mode==='fit'?fitHTML(X,cap,th,ti,ed):capHTML(X,cap,th,ti,ed))+tierHTML(ed)}

  function fitHTML(X,cap,th,ti,ed){const base=X.total;const Lv=levers();Lv.forEach(l=>{l.save=save1(l,base)});const L=Lv.filter(l=>l.save>0.004&&!l.sched).sort((a,b)=>b.save-a.save);const S=Lv.filter(l=>l.sched&&l.save>0.004);
    const chosen=Lv.filter(l=>sel[l.id]);const A=applied(chosen);const nt=chosen.length?B().calc(A.L,A.b).total:base;const saved=r2(base-nt);const over=r2(base-cap),left=r2(cap-nt);
    const b=B().BB();const cv=b.vers.find(v=>v.id===b.cv)||{};
    let h=`<div class="bb-card bb-stats">${X_().stat('Estimate',money(base))}${X_().stat(over>0?'Over cap':'Under cap now',money(Math.abs(over)),over>0?'bad':'')}${X_().stat('Selected',saved?'−'+money(saved):money(0))}${X_().stat('New total',money(nt))}${X_().stat(left>=0?'Under cap':'Over cap',money(Math.abs(left)),left<0?'bad':'')}
      <div class="go" style="display:flex;gap:8px;padding-right:16px"><button class="bb-btn" ${chosen.length&&ed?'':'disabled'} onclick="GroveBBCap.scen()">Save as scenario</button><button class="bb-btn o" ${chosen.length&&ed?'':'disabled'} onclick="GroveBBCap.apply()">${cv.locked?'Apply as a new version':'Apply to '+e(cv.name||'')}</button></div></div>`;
    const shown=all?L:L.slice(0,12);
    const row=(l,i)=>{const unit=l.money?'':l.unit?' '+e(l.unit):'';const to=l.kind==='drop'?'':`<span style="white-space:nowrap">${l.money?money(l.from):l.from}${unit} → <input class="bb-ci" style="width:${l.money?100:50}px;display:inline-block;font-weight:900;border-color:#c9c0b0;background:#fff" data-k="lv.${l.id}" value="${l.money?money(l.to):l.to}" onchange="GroveBBCap.to('${l.id}',this.value)">${unit}</span>`;
      return `<tr class="${sel[l.id]?'bb-hl':''}"><td style="width:30px"><input type="checkbox" ${sel[l.id]?'checked':''} onchange="GroveBBCap.pick('${l.id}',this.checked)" aria-label="Use this lever"></td><td style="width:30px;font-weight:900">${i==null?'':i+1}</td><td><b>${e(l.label)}</b> ${to}</td><td style="width:70px;font-weight:900">${l.a}</td><td style="width:80px">${l.tier?`<span class="bb-tier ${l.tier}">${l.tier.toUpperCase()}</span>`:''}</td><td class="n" style="width:110px;font-weight:900">${money(l.save)}</td></tr>`};
    h+=X_().sec('cslev','Levers',`${L.length} · ranked by savings`,`<table class="bb-t"><thead><tr>${['','#','Lever','Acct','Tier','Saves'].map((c,i)=>`<th style="background:${th};${i===5?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${shown.map(row).join('')||`<tr><td colspan="6" style="padding:16px 10px;font-weight:700">No Flex or Skim lines to work with.</td></tr>`}</tbody></table>${L.length>12?`<div style="padding:10px 14px"><button class="bb-btn s" onclick="GroveBBCap.all()">${all?'Top 12':'All '+L.length}</button></div>`:''}`,window.GroveBBAn?GroveBBAn.tog([['size','By size'],['even','Even']],GroveBBAn.AN().lev,'GroveBBCap.lev'):'');
    if(S.length)h+=X_().sec('cssch','Schedule',S.length,`<table class="bb-t"><tbody>${S.map(l=>row(l,null)).join('')}</tbody></table>`);
    return h}

  function capHTML(X,cap,th,ti,ed){const C=B().chart();const L=B().LN();const cats=Object.keys(X.cat).filter(c=>X.cat[c].t);
    // what each tier holds, then the cut: Protect whole, Skim weighted 2, Flex 1 (never below zero)
    const t=c=>{const accs=Object.keys(C[c]?C[c].acc:{}).filter(a=>(L.A[a]||[]).length);const ts=new Set(accs.map(tierOf));return ts.size===1?[...ts][0]:accs.length?(ts.has('Flex')?'Flex':ts.has('Skim')?'Skim':'Protect'):tierOf(c)};
    const mult=1+(X.contPct+X.cc.reduce((s,z)=>s+z.pct,0))/100;const need=Math.max(0,r2(X.total-cap))/mult;const an=window.GroveBBAn?GroveBBAn.AN():{cap:'waterfall',ratio:'2:1'};
    // each category's floor: the sum of its accounts' Lows (Ranges & Risk)
    let rng={};try{rng=GroveBBAn.ranges().acc}catch(z){}const floor=c=>{const ks=Object.keys(rng).filter(a=>String(Math.floor(+a/100)*100)===c);return ks.length?ks.reduce((s,a)=>s+(rng[a].unp?0:rng[a].lo),0):0};
    const cut={};let rest=need;
    const share=(list,amt,cap_)=>{let left=amt;for(let k=0;k<5&&left>0.01;k++){const live=list.filter(c=>cap_(c)-(cut[c]||0)>0.01);const pool=live.reduce((s,c)=>s+X.cat[c].t,0);if(!pool)break;let used=0;for(const c of live){const x=Math.min(cap_(c)-(cut[c]||0),left*X.cat[c].t/pool);cut[c]=(cut[c]||0)+x;used+=x}left-=used}return left};
    if(an.cap==='waterfall'){const sk=cats.filter(c=>t(c)==='Skim'),fl=cats.filter(c=>t(c)==='Flex');
      rest=share(sk,rest,c=>Math.max(0,X.cat[c].t-floor(c)));if(rest>0.01)rest=share(fl,rest,c=>Math.max(0,X.cat[c].t-floor(c)));
      if(rest>0.01){rest=share(sk,rest,c=>X.cat[c].t);if(rest>0.01)rest=share(fl,rest,c=>X.cat[c].t)}}
    else{const rr=String(an.ratio||'2:1').split(/[:\s/]+/).map(Number);const w=an.cap==='even'?{Protect:0,Flex:1,Skim:1}:{Protect:0,Flex:rr[1]||1,Skim:rr[0]||1};let pool=cats.reduce((s,c)=>s+w[t(c)]*X.cat[c].t,0);
      for(let k=0;k<4&&rest>0.01&&pool>0;k++){let used=0,np=0;for(const c of cats){const tt=w[t(c)];if(!tt)continue;const can=X.cat[c].t-(cut[c]||0);if(can<=0)continue;const x=Math.min(can,rest*tt*X.cat[c].t/pool);cut[c]=(cut[c]||0)+x;used+=x;if(can-x>0.01)np+=tt*X.cat[c].t}rest-=used;pool=np}}
    let nowT=0,atT=0;const rows=cats.map(c=>{const now=X.cat[c].t,at=r2(now-(cut[c]||0));nowT+=now;atT+=at;const tr=t(c);return `<tr><td style="font-weight:900;width:70px">${c}</td><td style="font-weight:700">${e(C[c]?C[c].name:c)}</td><td><span class="bb-tier ${tr}">${tr.toUpperCase()}</span></td><td class="n">${money(now)}</td><td class="n" style="font-weight:900">${money(at)}</td><td class="n">${cut[c]?`<span class="bb-neg" style="font-weight:900">−${money(r2(cut[c]))}</span>`:''}</td></tr>`}).join('');
    const newTot=r2(atT*mult);
    let h=`<div class="bb-card bb-stats">${X_().stat('Cap',money(cap))}${X_().stat('Estimate',money(X.total))}${X_().stat('At cap',money(newTot),newTot>cap+0.01?'bad':'')}${rest>0.01?X_().stat('Still over',money(r2(rest*mult)),'bad'):''}
      <div class="go" style="padding-right:16px"><button class="bb-btn o" ${ed&&need>0?'':'disabled'} onclick="GroveBBCap.capVer()">New version at cap</button></div></div>`;
    const capTog=window.GroveBBAn?GroveBBAn.tog([['waterfall','Waterfall'],['even','Even'],['ratio','Ratio']],an.cap,'GroveBBCap.capRule')+(an.cap==='ratio'?` <span class="bb-f">Skim : Flex <input class="bb-ci" style="width:60px;display:inline-block;font-weight:900" value="${e(an.ratio||'2:1')}" onchange="GroveBBCap.ratio(this.value)"></span>`:''):'';
    h+=X_().sec('cscap','By category',cats.length,`<table class="bb-t"><thead><tr>${['Acct #','Category','Tier','Now','At cap','Change'].map((c,i)=>`<th style="background:${th};${i>=3?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows}
      <tr class="bb-tot"><td colspan="3" style="background:${ti}">Total Above &amp; Below the Line</td><td class="n" style="background:${ti}">${money(r2(nowT))}</td><td class="n" style="background:${ti}">${money(r2(atT))}</td><td class="n" style="background:${ti}">${atT<nowT?'−'+money(r2(nowT-atT)):''}</td></tr></tbody></table>`,capTog);
    api._cut=cut;return h}

  function tierHTML(ed){const L=B().LN(),C=B().chart();const T={Protect:[],Flex:[],Skim:[]};let n=0;
    for(const c in C)for(const a in C[c].acc){if(!(L.A[a]||[]).length)continue;n++;T[tierOf(a)].push([a,C[c].acc[a].name])}
    const title=(H()&&H().doc&&H().doc.title)||'';
    const col=k=>`<div style="flex:1;min-width:220px;display:flex;flex-direction:column;gap:6px"><span class="bb-tier ${k}" style="align-self:flex-start;font-size:11px;padding:1px 8px">${k.toUpperCase()}</span>${T[k].map(([a,nm])=>`<button class="bb-btn s" style="text-align:left;border-width:1px;${k==='Skim'?'border-style:dashed':''}" ${ed?'':'disabled'} onclick="GroveBBCap.tier('${a}')"><b>${a}</b> ${e(nm)}</button>`).join('')||''}</div>`;
    return X_().sec('cstier',`In use on ${e(title)}`,`${n} accounts`,`<div style="display:flex;gap:18px;padding:4px 16px 16px;flex-wrap:wrap">${col('Protect')}${col('Flex')}${col('Skim')}</div>`)}

  const api={levers,tierOf,html,applied,
    lev(v){GroveBBAn.setAN('lev',v)},capRule(v){GroveBBAn.setAN('cap',v)},ratio(v){if(/^\s*\d+(\.\d+)?\s*:\s*\d+(\.\d+)?\s*$/.test(v))GroveBBAn.setAN('ratio',v.replace(/\s/g,''))},
    applyList(L){if(!L.length)return;const b=B().BB();const cv=b.vers.find(v=>v.id===b.cv);const A=applied(L);B().mutBB(bb=>{let id=bb.cv;if(cv&&cv.locked){id='v'+B().nid();bb.vers.push({id,name:(cv.name||'Version')+' · scenario',at:Date.now()});bb.cv=id}for(const l of L)if(l.kind==='g')bb.g[l.g]=l.to;H().sensPut('bbl~'+id,'money',A.L)},1)},
    mode(m){mode=m;B().render2()},all(){all=!all;B().render2()},
    cap(v){B().mutBB(b=>{const n=num(v);if(String(v).trim()===''){delete b.setup.cap;return}if(n==null)return false;b.setup.cap=n},1)},
    pick(id,on){if(on)sel[id]=1;else delete sel[id];B().render2()},
    to(id,v){const n=num(v);if(n==null)return;tgt[id]=n;sel[id]=1;B().render2()},
    tier(a){B().mutBB(b=>{const o=['Protect','Flex','Skim'];b.tier=b.tier||{};b.tier[a]=o[(o.indexOf(tierOf(a))+1)%3]},1);sel={}},
    scen(){const L=levers().filter(l=>sel[l.id]);if(!L.length)return;const nm=prompt('Name this scenario','Under cap '+((B().BB().scen||[]).length+1));if(!nm)return;
      B().mutBB(b=>{b.scen=(b.scen||[]).concat([{id:B().nid(),name:nm.slice(0,60),at:Date.now(),v:b.cv,levers:L.map(l=>({id:l.id,kind:l.kind,a:l.a,line:l.line||null,g:l.g||null,from:l.from??null,to:l.to??null,label:l.label}))}])},1);toast('Scenario saved')},
    apply(){const L=levers().filter(l=>sel[l.id]);if(!L.length)return;const b=B().BB();const cv=b.vers.find(v=>v.id===b.cv);const A=applied(L);
      B().mutBB(bb=>{let id=bb.cv;if(cv&&cv.locked){id='v'+B().nid();bb.vers.push({id,name:(cv.name||'Version')+' · fit to cap',at:Date.now()});bb.cv=id}
        for(const l of L)if(l.kind==='g')bb.g[l.g]=l.to;H().sensPut('bbl~'+id,'money',A.L)},1);sel={};tgt={};toast('Applied')},
    capVer(){const cut=api._cut||{};const X=B().calc();const b=B().BB();const L=clone(B().LN());const C=B().chart();
      for(const c in cut){const np=Object.keys((C[c]||{acc:{}}).acc).filter(a=>tierOf(a)!=='Protect').reduce((s,a)=>s+((X.acc[a]||{}).t||0),0);if(!np)continue;const f=Math.max(0,1-cut[c]/np);for(const a in (C[c]||{acc:{}}).acc){if(tierOf(a)==='Protect')continue;for(const r of (L.A[a]||[])){if(r.k==='line'&&typeof r.r==='number')r.r=r2(r.r*f)}}}
      const nm=`${(b.vers.find(v=>v.id===b.cv)||{}).name||'Version'} · at cap`;B().mutBB(bb=>{const id='v'+B().nid();bb.vers.push({id,name:nm.slice(0,60),at:Date.now()});H().sensPut('bbl~'+id,'money',L);bb.cv=id},1);toast('New version made')}};
  window.GroveBBCap=api;
})();
