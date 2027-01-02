/* The Grove · Budget & Books · Analysis (canvas 39–39d, agreed Dec 6–7).
   One page, five tabs: Cap Solver · What Moves the Total · Ranges & Risk · Unit Costs · Scenarios. Its look is in grove-bud.css (bu-).
   Everything here reads the budget and never changes it, except Apply (Cap Solver, Scenarios), which writes into the
   working version (or a new version when it's locked).
   Defaults agreed Dec 7 (all editable; typed values bold, clearing a typed value returns the default):
     Ranges · High = each line one step up on its own driver (SD+1, RBD+1, qty+1); FIRM/QUOTE lines with no driver and
       Allow lines stay at Likely; UNPRICED lines stay blank. Crew/cast lines: "Extra day" (default) or "Overtime"
       (blank until overtime rules are wired). Low = Likely for schedule/quantity lines; Allow lines and Gives first accounts
       Low = spent + committed (Expenses actual + open vendor payments).
     Risks · Rain day for exterior days (from the Schedule), priced as one more shoot day.
   Rule switches live on the page as small header toggles, saved per production in bb.an. */
(function(){
  'use strict';
  const B=()=>window.GroveBB,X_=()=>window.GroveBBX;
  const e=t=>B().e(t),money=n=>B().money(n),num=v=>B().num(v);
  const clone=o=>JSON.parse(JSON.stringify(o)),r2=n=>Math.round(n*100)/100;
  const PAGES=['Cap Solver','What Moves the Total','Ranges & Risk','Unit Costs','Scenarios'];
  let page='Cap Solver',av=null,openA={},openG={},cmpSel=null,openSc={};
  const AN=()=>Object.assign({lev:'size',cap:'waterfall',ratio:'2:1',rng:'xday'},B().BB().an||{});
  function setAN(k,v){B().mutBB(b=>{b.an=Object.assign({},b.an||{},{[k]:v})},1)}
  const ver=()=>{const b=B().BB();return av&&b.vers.find(v=>v.id===av)?av:b.cv};
  // ---------- the budget with one change, re-run whole (fringes, globals, contingency)
  
  function withCont(L,p){const b=clone(B().BB());b.cont=p;return B().calc(L,b)}
  // replace one driver token in a line's cells (a line's "own driver" step)
  const stepTok=(v,tok,d)=>typeof v==='string'&&new RegExp('\\b'+tok+'\\b','i').test(v)?v.replace(new RegExp('\\b'+tok+'\\b','gi'),`(${tok}${d>0?'+':'-'}${Math.abs(d)})`):v;

  // ---------- Ranges by account
  function committedBy(){try{return X_().used()}catch(z){return {}}}
  function ranges(vid){const L=B().LN(vid||ver()),X=B().calc(L),C=B().chart(),g=B().G(),an=AN(),b=B().BB();const com=committedBy();const out={};
    const tierOf=a=>window.GroveBBCap?GroveBBCap.tierOf(a):'Flex';
    for(const a in L.A){const ac=B().acctOf(a);if(!ac)continue;const rows=L.A[a].filter(r=>r.k==='line');if(!rows.length)continue;const per={};L.A[a].forEach(r=>{if(r.k==='person')per[r.id]=r});
      const li=(X.acc[a]||{}).t||0;const bases=new Set();let unp=false,crewBlank=false;
      // High: step each line's own driver once, re-run the account
      const LH=clone(L);for(const r of LH.A[a]){if(r.k!=='line')continue;const z=X.rows[r.id]||{};const bs=B().basis(r,z);bases.add(bs);if(z.unp){unp=true;continue}
        const isPerson=!!(r.pr&&per[r.pr]);if(isPerson&&an.rng==='ot'){crewBlank=true;continue}
        if([r.a,r.x,r.y].some(v=>/\bSD\b/i.test(String(v||'')))){r.a=stepTok(r.a,'SD',1);r.x=stepTok(r.x,'SD',1);if(r.y)r.y=stepTok(r.y,'SD',1);continue}
        if([r.a,r.x,r.y].some(v=>/\bRBD\b/i.test(String(v||'')))){r.a=stepTok(r.a,'RBD',1);r.x=stepTok(r.x,'RBD',1);if(r.y)r.y=stepTok(r.y,'RBD',1);continue}
        if(r.u==='Allow'||bs==='FIRM'||bs==='QUOTE'&&!/[A-Z]/i.test(String(r.a||'')))continue;
        if(typeof r.a==='number'&&r.a>=1&&r.u!=='Flat')r.a=r.a+1;else if(/^\d+$/.test(String(r.a||''))&&r.u!=='Flat')r.a=String(+r.a+1)}
      const hiD=crewBlank?null:((B().calc(LH).acc[a]||{}).t||0);
      // Low: allow lines (and Gives first accounts) at what's spent + committed, the rest at Likely
      const allowT=rows.filter(r=>r.u==='Allow').reduce((s,r)=>s+((X.rows[r.id]||{}).t||0),0);const skim=tierOf(a)==='Gives first';
      let lo=li;if(skim)lo=Math.min(li,com[a]||0);else if(allowT)lo=r2(li-allowT+Math.min(allowT,com[a]||0));
      const ty=(b.rng||{})[a]||{};
      out[a]={a,name:ac.name,cat:ac.cat,li:r2(li),loD:r2(lo),hiD:hiD==null?null:r2(hiD),lo:ty.lo!=null?+ty.lo:r2(lo),hi:ty.hi!=null?+ty.hi:(hiD==null?null:r2(hiD)),loT:ty.lo!=null,hiT:ty.hi!=null,
        bases:[...bases].sort((x,y)=>B().BASES.indexOf(x)-B().BASES.indexOf(y)),unp:unp&&!li}}
    const tot={lo:0,li:0,hi:0};for(const a in out){const o=out[a];tot.lo+=o.unp?0:o.lo;tot.li+=o.li;tot.hi+=o.hi==null?o.li:o.hi}
    const m=1+(X.contPct+X.cc.reduce((s,z)=>s+z.pct,0))/100;
    // a flat charge, and what a charge leaves out, stay the same at every end
    const K=X.cc.some(z=>z.flat||z.ex)?X.total-X.ab*m:0;
    // (what moves in an account that a charge leaves out doesn't carry that charge)
    let kl=0,kh=0;if(X.cc.some(z=>z.ex)&&window.GroveBBCap){const mu=GroveBBCap.muOf(X);for(const a in out){const o=out[a];if(o.unp)continue;const R=L.A[a].map(r=>X.rows[r.id]).filter(z=>z&&z.t),t=R.reduce((q,z)=>q+z.t,0);if(!t)continue;const x=R.reduce((q,z)=>q+z.t*mu(z),0)/t-m;kl+=(o.lo-o.li)*x;kh+=((o.hi==null?o.li:o.hi)-o.li)*x}}
    return {acc:out,X,tot:{lo:r2(tot.lo*m+K+kl),li:X.total,hi:r2(tot.hi*m+K+kh)}}}

  // ---------- risks
  // a driver stepped in the lines that use it (each line's own driver), the rest of the budget as is
  function tokStep(L,tok,d){const LL=clone(L);for(const a in LL.A)for(const r of LL.A[a]){if(r.k!=='line')continue;r.a=stepTok(r.a,tok,d);r.x=stepTok(r.x,tok,d);if(r.y)r.y=stepTok(r.y,tok,d);r.r=stepTok(r.r,tok,d)}return B().calc(LL)}
  function oneMoreDay(){const L=B().LN(ver());const base=B().calc(L);return r2(tokStep(L,'SD',1).ab-base.ab)}
  function risks(){const b=B().BB();let R=(b.risks||[]).map(r=>Object.assign({},r));const ext=+B().G().EXT||0;
    if(ext>0&&!R.find(r=>r.auto==='rain')&&!(b.risksOff||{}).rain)R.unshift({id:'auto-rain',name:'Rain day · exteriors',acct:'SD',ch:'MED',auto:'rain'});
    for(const r of R){if(r.auto==='rain'&&(r.amt==null||r.amt===''))r.calc=oneMoreDay();else r.calc=r.amt===''||r.amt==null?null:+r.amt}
    return R}

  // ---------- pages: each leads with one picture, its tables folded under it (rec 79)
  const fig=(...a)=>B().fig(...a);
  // a table folded under the picture: open or shut is each person's own. val = what it says while it's shut
  const isOpen=(id,d)=>{const o=(B().BB().secs||{})[id];return o==null?!!d:o};
  const fold=(id,ic,t,ct,val,body,d)=>{const o=isOpen(id,d);return `<div class="bb-card bu-sht"><button type="button" class="bu-sh bt" data-k="fd.${id}" aria-expanded="${o}" onclick="GroveBBAn.fold('${id}',${!o},${!!d})"><span class="ar">${o?'▾':'▸'}</span>${ic?B().ico(ic,20):''}<h3>${t}</h3>${ct!==''&&ct!=null?`<span class="ct">${ct}</span>`:''}${val?`<span class="r">${val}</span>`:''}</button>${o?body():''}</div>`};
  const sheet=(ic,t,ct,body,r)=>`<div class="bb-card bu-sht"><div class="bu-sh">${ic?B().ico(ic,20):''}<h3>${t}</h3>${ct!==''&&ct!=null?`<span class="ct">${ct}</span>`:''}${r?`<span class="r">${r}</span>`:''}</div>${body}</div>`;
  // an account is always read with its department (her rule)
  const catOf=a=>{const ac=B().acctOf(a);return ac?(B().chart()[ac.cat]||{}).name||'':''};
  const full=a=>{const ac=B().acctOf(a);if(!ac)return String(a);const c=catOf(a);return !c||c.toLowerCase()===String(ac.name).toLowerCase()?ac.name:c+' · '+ac.name};
  const goA=a=>`<button type="button" class="bu-lk nw" onclick="GroveBBAn.goAcct('${a}')">${e(full(a))}</button>`;
  const hasLines=vid=>{const L=B().LN(vid);return Object.values(L.A).some(R=>R.some(r=>r.k==='line'))};
  const sgn=v=>(v<0?'−':'+')+money(Math.abs(v));
  const verSel=()=>{const b=B().BB();const v=b.vers.find(x=>x.id===ver())||{};return `<span class="bu-ver">${v.locked?B().ico('lock',18):''}<select class="bb-fld" data-k="anver" aria-label="Version" onchange="GroveBBAn.ver(this.value)">${b.vers.map(v=>`<option value="${v.id}" ${v.id===ver()?'selected':''}>${e(v.name)}${v.locked?' · Locked':''}</option>`).join('')}</select></span>`};
  function html(){X_().addCss();const own=/^(Cap Solver|Scenarios)$/.test(page);
    const top=B().pageTop('Analysis',(own?B().verPick():verSel())+(page==='Ranges & Risk'?'<span class="gz-tag nc">Internal</span>':''),'')+`<nav class="gz-tabs" role="tablist">${PAGES.map(p=>`<button type="button" role="tab" data-k="an.${e(p)}" aria-selected="${p===page}" class="${p===page?'on':''}" onclick="GroveBBAn.page(${e(JSON.stringify(p))})">${e(p)}</button>`).join('')}</nav>`;
    if(!hasLines(own?undefined:ver()))return top+(page==='Cap Solver'&&window.GroveBBCap?GroveBBCap.html():'')+'<p class="bu-big">Analysis Opens Once the Budget Has Lines</p>';
    return top+({'Cap Solver':()=>window.GroveBBCap?GroveBBCap.html():'','What Moves the Total':moves,'Ranges & Risk':rangesHTML,'Unit Costs':units,'Scenarios':scens}[page]||(()=>''))()}

  // each driver is changed in its own home (BD15): the Schedule's, Setup's charges, or Globals
  const HOME={SD:['Schedule',1],MOVE:['Schedule',1],NIGHT:['Schedule',1],CONT:['Charges',0]};
  const homeOf=k=>{const h=HOME[k];if(k==='CONT')return 'Charges';return h&&h[1]&&B().BB().setup.sched==='in'?'Schedule':'Globals'};
  function moves(){const b=B().BB(),L=B().LN(ver()),X=B().calc(L),g=B().inVer(ver(),()=>B().G());const cap=num(b.setup.cap);
    const D=[];for(const [k,n] of [['SD','Shoot Days'],['PREP','Prep Days'],['WRAP','Wrap Days'],['POST','Post Weeks'],['MOVE','Company Moves'],['NIGHT','Night Days']]){const f=+g[k]||0;if(!f)continue;D.push({k,name:n,from:f,step:1,dn:f>1?tokStep(L,k,-1):null,up:tokStep(L,k,1),fmt:v=>String(v)})}
    if(X.contPct!=null)D.push({k:'CONT',name:'Contingency',from:X.contPct,step:1,dn:X.contPct-1>=9?withCont(L,X.contPct-1):null,up:withCont(L,X.contPct+1),fmt:v=>v+'%'});
    for(const d of D){d.dv=d.dn?r2(d.dn.total-X.total):0;d.uv=r2(d.up.total-X.total);d.acc=[];for(const a in d.up.acc){const v=r2((d.up.acc[a]||{}).t-((X.acc[a]||{}).t||0));if(Math.abs(v)>0.004)d.acc.push([a,v])}if(d.k==='CONT')d.acc=[];d.acc.sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]))}
    for(let i=D.length-1;i>=0;i--)if(Math.abs(D[i].uv)<0.005&&Math.abs(D[i].dv)<0.005)D.splice(i,1);
    D.sort((x,y)=>Math.max(Math.abs(y.uv),Math.abs(y.dv))-Math.max(Math.abs(x.uv),Math.abs(x.dv)));const mx=Math.max(1,...D.map(d=>Math.max(Math.abs(d.uv),Math.abs(d.dv))));
    const sd=D.find(d=>d.k==='SD');
    let h=`<div class="bb-stats bu-figs">${fig('Grand Total',money(X.total),'big')}${cap!=null?fig('Cap',money(cap))+fig(X.total>cap?'Over Cap':'Under Cap',money(Math.abs(r2(X.total-cap))),X.total>cap?'bad':'ok'):''}${sd?fig('One Shoot Day',sgn(sd.uv)):''}</div>`;
    const side=(v,step,dir)=>`<span class="${dir}">${v==null?'':`<span class="v"><b>${sgn(v)}</b><small>${e(step)}</small></span><i style="width:${(Math.abs(v)/mx*100).toFixed(1)}%"></i>`}</span>`;
    const rows=D.map(d=>{const o=openA['d:'+d.k],hm=homeOf(d.k);
      return `<div class="b ${o?'op':''}"><button type="button" class="nm" data-k="drv.${d.k}" aria-expanded="${!!o}" onclick="GroveBBAn.tgl('d:${d.k}')"><span class="ar">${o?'▾':'▸'}</span><b>${e(d.name)}</b><span class="bb-src">${d.k}</span></button>${side(d.dn?d.dv:null,`${d.fmt(d.from)} → ${d.fmt(d.from-d.step)}`,'dn')}${side(d.uv,`${d.fmt(d.from)} → ${d.fmt(d.from+d.step)}`,'up')}</div>`+
        (o?`<div class="ex">${d.acc.map(([a,v])=>`<div>${goA(a)}<b>${sgn(v)}</b></div>`).join('')}<div class="ft"><button type="button" class="bb-btn s" data-k="dh.${d.k}" onclick="GroveBBAn.goDrv('${d.k}')">Open ${hm} ›</button></div></div>`:'')}).join('');
    h+=sheet('scale','Drivers',D.length,D.length?`<div class="bu-drv"><div class="b hd"><span></span><span class="dn">One Step Down</span><span class="up">One Step Up</span></div>${rows}</div>`:'<p class="none">No Global Moves This Version</p>');
    // where the money is
    const accs=Object.keys(X.acc).filter(a=>X.acc[a].t>0.004).sort((x,y)=>X.acc[y].t-X.acc[x].t);const tot=X.ab||1;const top=accs.slice(0,8);
    const detail=a=>{const per={};(L.A[a]||[]).forEach(r=>{if(r.k==='person')per[r.id]=r});let fr=0;const rows=(L.A[a]||[]).filter(r=>r.k==='line').map(r=>{const z=X.rows[r.id]||{};fr+=z.fr||0;
        const nm=r.pr&&per[r.pr]?per[r.pr].d:r.d;const how=[r.r!==''&&r.r!=null?(typeof r.r==='number'?money(r.r):e(r.r)):'',r.a!==''&&r.a!=null&&String(r.a)!=='1'?'× '+e(r.a):'',r.x!==''&&r.x!=null&&String(r.x)!=='1'?'× '+e(r.x):''].filter(Boolean).join(' ');
        return `<tr class="sub"><td class="cd"></td><td class="t">${e(nm||'')}${how?' · '+how:''}</td><td class="n"></td><td class="n">${z.def?'Deferred':z.off?'Off':z.no?'Nothing Owed':money(z.s||0)}</td></tr>`}).join('');
      return rows+(fr?`<tr class="sub"><td class="cd"></td><td class="t">Fringes</td><td class="n"></td><td class="n">${money(fr)}</td></tr>`:'')};
    const ts=top.reduce((s,a)=>s+X.acc[a].t,0),pc=(ts/tot*100).toFixed(1)+'%';
    h+=fold('a2wm','coin','Where the Money Is','',`Top ${top.length} of ${accs.length} Accounts <b>${pc}</b>`,()=>`<table class="bb-t bu-ta"><thead><tr><th class="w2">Acct</th><th>Account</th><th class="n w2">Share</th><th class="n w4">Total</th></tr></thead><tbody>${top.map(a=>{const o=openA['w:'+a];return `<tr class="bu-go" onclick="if(!event.target.closest('.nw'))GroveBBAn.tgl('w:${a}')"><td class="cd"><button type="button" class="bb-more bu-fold" data-k="wm.${a}" aria-expanded="${!!o}" aria-label="${o?'Close':'Open'} ${e(full(a))}">${o?'▾':'▸'}</button>${a}</td><td class="t">${goA(a)}</td><td class="n">${(X.acc[a].t/tot*100).toFixed(1)}%</td><td class="n"><b>${money(X.acc[a].t)}</b></td></tr>`+(o?detail(a):'')}).join('')}<tr class="bb-tot"><td class="cd"></td><td class="t">Top ${top.length} of ${accs.length} Accounts</td><td class="n">${pc}</td><td class="n">${money(r2(ts))}</td></tr></tbody></table>`);
    return h}

  function rangesHTML(){const b=B().BB(),an=AN(),ed=B().canEdit();const R=ranges();const X=R.X,T=R.tot;const cap=num(b.setup.cap);
    let h=`<div class="bb-stats bu-figs">${fig('Low',money(T.lo))}${fig('Likely',money(T.li),'big')}${fig('High',money(T.hi))}${cap!=null?fig('High vs Cap',sgn(r2(T.hi-cap)),T.hi>cap?'bad':'ok'):''}</div>`;
    // the band: low to high, where it's likely to land, and the cap
    const V=[T.lo,T.hi,T.li].concat(cap!=null?[cap]:[]),mn=Math.min(...V),mxx=Math.max(...V),pad=(mxx-mn||mxx||1)*0.12,p=v=>((v-mn+pad)/(mxx-mn+pad*2)*100).toFixed(2);
    const marks=[['Low',T.lo,''],['Likely',T.li,''],['High',T.hi,'']].concat(cap!=null?[['Cap',cap,'bu-cl']]:[]).sort((x,y)=>x[1]-y[1]);
    h+=sheet('scale','The Range','',`<div class="bu-band"><div class="bar" role="img" aria-label="Low ${money(T.lo)}, likely ${money(T.li)}, high ${money(T.hi)}"><i style="left:${p(T.lo)}%;width:${(p(T.hi)-p(T.lo)).toFixed(2)}%"></i><span class="lk" style="left:${p(T.li)}%"></span>${cap!=null?`<span class="cp" style="left:${p(cap)}%"></span>`:''}</div><div class="lb">${marks.map(([l,v,c])=>`<span class="${c}">${l} ${money(v)}</span>`).join('')}</div></div>`);
    // contingency cover
    const K=risks();const priced=r2(K.filter(r=>r.calc!=null).reduce((s,r)=>s+r.calc,0));const unpr=K.filter(r=>r.calc==null).length+Object.values(R.acc).filter(o=>o.unp).length;const cont=X.cont,ok=priced<=cont;
    h+=sheet('','Contingency Cover','',`<div class="bu-cov"><div class="bar"><i class="${ok?'':'r'}" style="width:${cont?Math.min(100,priced/cont*100).toFixed(1):100}%"></i></div><div class="bu-cf"><span>Priced Risks <b>${money(priced)}</b> of <b>${money(cont)}</b></span><span>Left <b class="${ok?'':'up'}">${X_().sm(r2(cont-priced))}</b></span><span>Unpriced <b>${unpr}</b></span></div></div>`,`<span class="gz-tag ${ok?'ok':'r'}">${ok?'Covered':'Short'}</span>`);
    // HB65: the chance is set in The Squeeze; here it's shown, and a click goes there
    const hd=GroveBoard.handle(),sq=!!(hd&&hd.canSee('hat'));const CH={LOW:'Low',MED:'Med',HIGH:'High'};const aName=c=>{c=String(c||'').trim();if(!c)return '';if(B().acctOf(c))return full(c);const d=B().gDefs().flatMap(x=>x.rows).find(r=>r[0]===c.toUpperCase());return d?GroveBBCap.tc(d[1]):(B().chart()[c]||{}).name||''};
    const rk=()=>K.map(r=>{const id=r.id;return `<tr><td class="t" data-l="Risk"><input class="bb-ci" data-k="rk.${id}.n" aria-label="Risk" placeholder="Risk" value="${e(r.name)}" ${ed?'':'disabled'} onchange="GroveBBAn.risk('${id}','name',this.value)"></td>
      <td class="a2" data-l="Acct"><span class="ra"><input class="bb-ci" data-k="rk.${id}.a" aria-label="Account" value="${e(r.acct||'')}" ${ed?'':'disabled'} onchange="GroveBBAn.risk('${id}','acct',this.value)"><small>${e(aName(r.acct))}</small></span></td>
      <td data-l="Chance">${sq?`<button type="button" class="bu-chn ${r.ch||'MED'}" data-k="rk.${id}.c" onclick="GroveBBAn.sqRisk()">${CH[r.ch||'MED']||e(r.ch)} ›</button>`:`<span class="bu-chn ${r.ch||'MED'}">${CH[r.ch||'MED']||e(r.ch)}</span>`}</td>
      <td class="n" data-l="If It Happens"><input class="bb-ci n ${r.amt!=null&&r.amt!==''?'b':''}" data-k="rk.${id}.v" data-money aria-label="If it happens" value="${r.amt!=null&&r.amt!==''?money(+r.amt):''}" placeholder="${r.calc!=null?money(r.calc):'Unpriced'}" ${ed?'':'disabled'} onchange="GroveBBAn.risk('${id}','amt',this.value)"></td>
      <td class="x">${ed?`<button class="bb-more" data-k="rk.${id}.x" aria-label="Remove ${e(r.name||'risk')}" onclick="GroveBBAn.riskDel('${id}')">✕</button>`:''}</td></tr>`}).join('');
    h+=fold('a2rk','','Risks',K.length,`Priced <b>${money(priced)}</b>`,()=>`<table class="bb-t bu-ta bu-rk"><thead><tr><th>Risk</th><th class="a2">Acct</th><th class="w3">Chance</th><th class="n w4">If It Happens</th><th class="w0"></th></tr></thead><tbody>${rk()}<tr class="bb-tot"><td class="t">Priced Risks</td><td></td><td></td><td class="n">${money(priced)}</td><td></td></tr></tbody></table>${ed?`<div class="bu-ftr"><button class="bb-btn s" data-k="radd" onclick="GroveBBAn.riskAdd()">+ Risk</button></div>`:''}`);
    // ranges by account
    const G=[['Above the Line',1100,1999],['Production',2000,4999],['Post Production',5000,5999],['Other Costs',6000,9999]];const nA=Object.keys(R.acc).length;const BS={FIRM:'Firm',QUOTE:'Quote',ESTIMATE:'Estimate',ALLOW:'Allow',UNPRICED:'Unpriced'};
    const body=()=>{let rows='';for(const [l,lo,hi] of G){const ks=Object.keys(R.acc).filter(a=>+a>=lo&&+a<=hi).sort((x,y)=>+x-+y);if(!ks.length)continue;rows+=`<tr class="bb-gh"><td colspan="6">${l}</td></tr>`;
      for(const a of ks){const o=R.acc[a];const cell=(f,v,dflt,typed)=>`<input class="bb-ci n ${typed?'b':''}" data-k="rg.${a}.${f}" data-money value="${typed?money(v):''}" placeholder="${dflt==null?'':money(dflt)}" ${ed?'':'disabled'} aria-label="${f==='lo'?'Low':'High'} ${e(full(a))}" onchange="GroveBBAn.rng('${a}','${f}',this.value)">`;
        rows+=`<tr><td class="cd">${a}</td><td class="t">${goA(a)}</td><td class="bs">${o.bases.map(x=>`<span class="gz-tag ${x==='UNPRICED'?'r':'l'}">${BS[x]||e(x)}</span>`).join(' ')}</td><td class="n" data-l="Low">${o.unp?'':cell('lo',o.lo,o.loD,o.loT)}</td><td class="n" data-l="Likely">${o.unp?'':money(o.li)}</td><td class="n" data-l="High">${o.unp?'':cell('hi',o.hi,o.hiD,o.hiT)}</td></tr>`}}
      return `<div class="bu-ftr tp"><span class="gz-sw" role="group" aria-label="High Counts">${[['xday','Extra Day'],['ot','Overtime']].map(([k,l])=>`<button type="button" data-k="rm.${k}" aria-pressed="${an.rng===k}" class="${an.rng===k?'on':''}" onclick="GroveBBAn.rngMode('${k}')">${l}</button>`).join('')}</span></div><table class="bb-t bu-ta bu-rg"><thead><tr><th class="w1">Acct</th><th>Account</th><th class="bs">Basis</th><th class="n w3">Low</th><th class="n w3">Likely</th><th class="n w3">High</th></tr></thead><tbody>${rows}<tr class="bb-tot"><td class="cd"></td><td class="t">Grand Total · Contingency In</td><td></td><td class="n" data-l="Low">${money(T.lo)}</td><td class="n" data-l="Likely">${money(T.li)}</td><td class="n" data-l="High">${money(T.hi)}</td></tr></tbody></table>`};
    return h+fold('a2rg','','Ranges by Account',nA,'',body)}

  // ---------- unit costs
  function boardCounts(){const o={days:0,e8:0,scenes:0};try{const on=new Set();for(const d in dayBoard())for(const r of dayBoard()[d]||[])if(r.t==='STRIP')on.add(String(r.sc));o.days=Object.keys(DAYS).length;o.scenes=on.size;for(const k of on)o.e8+=(+((S[k]||{}).e8)||0)}catch(z){}return o}
  const pages8=e8=>{const w=Math.floor(e8/8),f=e8%8;return (w?w+' ':'')+(f?f+'/8':'')||'0'};
  function units(){const b=B().BB(),L=B().LN(ver()),X=B().calc(L),g=B().inVer(ver(),()=>B().G()),ed=B().canEdit();const bc=boardCounts();
    const sd=bc.days||+g.SD||0,pg=bc.e8/8,sc=bc.scenes,rt=num(b.runtime);const LB=['Per Shoot Day','Per Page','Per Scene','Per Finished Minute'];
    const per=v=>[sd?money(v/sd):'',pg?money(v/pg):'',sc?money(v/sc):'',rt?money(v/rt):''];
    // ranked, the costliest unit first; one that can't be worked out yet goes last
    const src=(t,typed)=>typed?`<span class="gz-tag nc">${t}</span>`:`<span class="bb-src">${t}</span>`;
    const U0=[[LB[0],src(bc.days?'Schedule':'Globals'),sd?X.total/sd:null,`${sd} Day${sd===1?'':'s'}`],[LB[1],src('Schedule'),pg?X.total/pg:null,`${pages8(bc.e8)} Pages`],[LB[2],src('Schedule'),sc?X.total/sc:null,`${sc} Scene${sc===1?'':'s'}`],
      [LB[3],src('Typed',1),rt?X.total/rt:null,`<label>Runtime <input class="bb-fld" data-k="runtime" inputmode="decimal" aria-label="Runtime in minutes" value="${rt!=null?rt:''}" ${ed?'':'disabled'} onchange="GroveBBAn.runtime(this.value)" onkeydown="if(event.key==='Enter')this.blur()"> Min</label>`]].sort((x,y)=>(y[2]??-1)-(x[2]??-1));const mx=Math.max(1,...U0.map(u=>u[2]||0));
    let h=sheet('scale','Ranked','',`<div class="bu-rnk">${U0.map(u=>`<div class="b"><span class="nm"><b>${u[0]}</b>${u[1]}</span><span class="br"><i style="width:${((u[2]||0)/mx*100).toFixed(1)}%"></i></span><span class="v"><b>${u[2]==null?'—':money(u[2])}</b><span>${u[3]}</span></span></div>`).join('')}</div>`);
    const C=B().chart();const G=[['Above the Line','atl',1100,1999],['Production','prod',2000,4999],['Post Production','post',5000,5999],['Other Costs','other',6000,9999]];
    const td=v=>per(v).map((x,i)=>`<td class="n" data-l="${LB[i]}">${x}</td>`).join('');const tt=v=>`<td class="n" data-l="Total"><b>${money(v)}</b></td>`;
    const body=()=>{let rows='';for(const [l,k,lo,hi] of G){const cats=Object.keys(X.cat).filter(c=>+c>=lo&&+c<=hi&&X.cat[c].t>0.004).sort((x,y)=>X.cat[y].t-X.cat[x].t);if(!cats.length)continue;const t=X.grp[k];const o=openG[k]!==false&&(openG[k]||k==='atl'||k==='prod');
        rows+=`<tr class="gr bu-go" onclick="GroveBBAn.tglG('${k}',${!o})"><td class="cd"><button type="button" class="bb-more bu-fold" data-k="uc.${k}" aria-expanded="${!!o}" aria-label="${o?'Close':'Open'} ${l}">${o?'▾':'▸'}</button></td><td class="t"><span class="g">${l}</span></td>${tt(t)}${td(t)}</tr>`;
        if(o)for(const c of cats)rows+=`<tr><td class="cd">${c}</td><td class="t">${e(C[c]?C[c].name:c)}</td>${tt(X.cat[c].t)}${td(X.cat[c].t)}</tr>`}
      if(X.cont)rows+=`<tr><td class="cd"></td><td class="t">Contingency ${B().pctS(X.contPct)}</td>${tt(X.cont)}${td(X.cont)}</tr>`;for(const c of X.cc)rows+=`<tr><td class="cd"></td><td class="t">${e(B().ccLab(c))}</td>${tt(c.amt)}${td(c.amt)}</tr>`;
      return `<table class="bb-t bu-ta bu-uc"><thead><tr><th class="w0">Acct</th><th>Account</th><th class="n">Total</th>${LB.map(l=>`<th class="n">${l}</th>`).join('')}</tr></thead><tbody>${rows}<tr class="bb-tot bb-grand"><td class="cd"></td><td class="t">Grand Total</td>${tt(X.total)}${td(X.total)}</tr></tbody></table>`};
    h+=fold('a2uc','','By Category','',`Grand Total <b>${money(X.total)}</b>`,body);
    // operating units: what one meal, one billing day, one location day costs
    const U=[];const fed=+g.FED||0;const craft=['3207','3506'].filter(a=>X.acc[a]&&X.acc[a].t);if(fed&&sd&&craft.length){const t=craft.reduce((s,a)=>s+X.acc[a].t,0);U.push(['Meal (Fed × Shoot Days)',craft,t,`${fed*sd} Meals`,t/(fed*sd)])}
    const rbdA=Object.keys(L.A).filter(a=>(L.A[a]||[]).some(r=>r.k==='line'&&/\bRBD\b/i.test(String(r.a||'')+String(r.x||'')+String(r.y||''))));const rbd=(+g.RBD||0)*(+g.RW||1);if(rbdA.length&&rbd){let t=0;for(const a of rbdA)for(const r of L.A[a])if(r.k==='line'&&/\bRBD\b/i.test(String(r.a||'')+String(r.x||'')+String(r.y||'')))t+=(X.rows[r.id]||{}).t||0;U.push(['Rental Billing Day',rbdA,t,`${rbd} Day${rbd===1?'':'s'}`,t/rbd])}
    const loc=Object.keys(X.acc).filter(a=>+a>=3500&&+a<3600&&X.acc[a].t);if(loc.length&&sd){const t=loc.reduce((s,a)=>s+X.acc[a].t,0);U.push(['Location Day',null,t,`${sd} Shoot Day${sd===1?'':'s'}`,t/sd])}
    if(U.length)h+=fold('a2op','','Operating Units',U.length,'',()=>`<table class="bb-t bu-ta bu-op"><thead><tr><th>Unit</th><th>Accounts</th><th class="n w3">Total</th><th class="w4">Count</th><th class="n w3">Each</th></tr></thead><tbody>${U.map(u=>`<tr><td class="t"><b>${e(u[0])}</b></td><td class="t2">${u[1]?u[1].map(a=>`<span>${goA(a)} ${a}</span>`).join(''):`<span>${e((C[3500]||{}).name||'Location Department')} 3500</span>`}</td><td class="n" data-l="Total">${money(u[2])}</td><td data-l="Count">${e(u[3])}</td><td class="n" data-l="Each"><b>${money(u[4])}</b></td></tr>`).join('')}</tbody></table>`);
    return h}

  // ---------- scenarios (saved from the Cap Solver, or by hand); compare up to three
  function scenTotal(s){const Cp=window.GroveBBCap;if(!Cp)return null;const L=Cp.levers();const pick=(s.levers||[]).map(x=>{const l=L.find(z=>z.id===x.id);return l?Object.assign({},l,{to:x.to??l.to}):(x.kind==='g'||x.kind==='off'||x.line?x:null)}).filter(Boolean);const A=Cp.applied(pick);return {X:B().calc(A.L,A.b),pick}}
  /* Tag Off (Jan 2): the budget without a tag's lines, tried here first. Applied, the lines stay in their accounts, marked Off, at $0.00 (bb.off,
     each version's own). offSel = the tags switched here and not applied yet */
  const offSel=new Set();const offNow=()=>new Set(B().BB().off||[]);
  const offLev=()=>{const now=offNow();return [...offSel].map(t=>({id:'off:'+t,kind:'off',g:t,from:null,to:now.has(t)?0:1,label:(now.has(t)?'Tag On · ':'Tag Off · ')+B().tagName(t)}))};
  const offName=()=>{const now=offNow();for(const t of offSel)now.has(t)?now.delete(t):now.add(t);return now.size?'Without '+[...now].map(t=>B().tagName(t)).join(' and '):'With Every Tag'};
  function tagsOff(b,ed){const now=offNow(),bb=JSON.parse(JSON.stringify(b));bb.off=[];const L=B().LN(b.cv),X=B().calc(L,bb),T={};for(const id in X.rows){const z=X.rows[id];for(const t of new Set(z.tags||[])){const q=T[t]=T[t]||{n:0,t:0};q.n++;q.t+=z.t||0}}
    for(const t of now)if(!T[t])T[t]={n:0,t:0};const K=Object.keys(T).sort((x,y)=>T[y].t-T[x].t||(x<y?-1:1));if(!K.length)return '';
    return fold('a2tg','tag','Tags',K.length,'',()=>`<table class="bb-t bu-ta bu-tgo"><thead><tr><th>Tag</th><th class="n w2">Lines</th><th class="n w4">In the Total</th><th class="w6">Counts</th></tr></thead><tbody>${K.map(t=>{const off=now.has(t)!==offSel.has(t),never=t==='DEFERRED',nm=B().tagName(t);return `<tr><td class="t">${B().ico('tag',17,B().tagColor(t))} <b>${e(nm)}</b>${now.has(t)?' <span class="offt">Off in the Budget</span>':''}</td><td class="n" data-l="Lines">${T[t].n}</td><td class="n" data-l="In the Total">${never?'Not in Total':off?`<s>${money(r2(T[t].t))}</s>`:money(r2(T[t].t))}</td><td class="sw" data-l="Counts">${never?'Never':`<button type="button" class="tsw ${off?'off':''}" role="switch" aria-checked="${!off}" aria-label="${e(nm)}" data-k="tof.${e(t)}" ${ed?'':'disabled'} onclick="GroveBBAn.tagOff(${e(JSON.stringify(t))})"><i></i></button>`}</td></tr>`}).join('')}</tbody></table>`,true)}
  function scens(){const b=B().BB(),ed=B().canEdit();const X=B().calc(B().LN(b.cv));const cap=num(b.setup.cap);const S=(b.scen||[]);
    const T=S.map(s=>Object.assign({s},scenTotal(s)||{}));const low=T.filter(t=>t.X).sort((x,y)=>x.X.total-y.X.total)[0];const cv=b.vers.find(v=>v.id===b.cv)||{};
    const LV=offLev(),dirty=LV.length>0,Z=dirty?(()=>{const A=GroveBBCap.applied(LV);return B().calc(A.L,A.b)})():null,dz=Z?r2(Z.total-X.total):0;
    let h=`<div class="bb-stats bu-figs">${fig(e(cv.name||'Working'),money(X.total),'big')}${dirty?fig(e(offName()),money(Z.total),cap!=null?Z.total>cap+0.004?'bad':'ok':'')+fig('Change',dz?(dz>0?'+':'−')+money(Math.abs(dz)):money(0)):''}${cap!=null?fig('Cap',money(cap)):''}${dirty?'':fig('Saved',S.length)+(low?fig('Lowest',money(low.X.total)):'')}<div class="go"><span class="bu-ro"><button class="bb-btn" data-k="toCap" onclick="GroveBBAn.page('Cap Solver')">Cap Solver</button>${dirty&&ed?`<button class="bb-btn" data-k="offS" onclick="GroveBBAn.offSave()">Save as Scenario</button><button class="bb-btn o" data-k="offA" onclick="GroveBBAn.offApply()">${cv.locked?'Apply as a New Version':'Apply'}</button>`:''}</span></div></div>`;
    // the picture: where this version and each scenario land against the cap
    const P=[{n:cv.name||'Working',t:X.total,me:1}].concat(dirty?[{n:offName(),t:Z.total,ho:1}]:[],T.filter(t=>t.X).map(t=>({n:t.s.name,t:t.X.total})));const mx=Math.max(...P.map(p=>p.t),cap||0)*1.04||1;
    h+=sheet('scale',cap!=null?'Against the Cap':'Side by Side','',`<div class="bu-rnk sc">${P.map(p=>`<div class="b"><span class="nm"><b>${e(p.n)}</b></span><span class="br"><i class="${p.me?'me':p.ho?'ho':''}" style="width:${(Math.min(p.t,cap??p.t)/mx*100).toFixed(2)}%"></i>${cap!=null&&p.t>cap+0.004?`<i class="ov" style="width:${((p.t-cap)/mx*100).toFixed(2)}%"></i>`:''}${cap!=null?`<span class="cp" style="left:${(cap/mx*100).toFixed(2)}%"></span>`:''}</span><span class="v"><b>${money(p.t)}</b>${cap!=null?`<span class="${p.t>cap+0.004?'up':''}">${p.t>cap+0.004?'Over by ':'Under by '}${money(Math.abs(r2(p.t-cap)))}</span>`:''}</span></div>`).join('')}</div>`);
    h+=tagsOff(b,ed);if(!S.length)return h;
    const picked=cmpSel||S.slice(0,3).map(z=>z.id);
    const rows=()=>T.map(t=>{const s=t.s,o=openSc[s.id];const ch=t.X?r2(t.X.total-X.total):null;const at=new Date(s.at||0).toLocaleDateString('en-US',{month:'short',day:'numeric'});const vn=(b.vers.find(v=>v.id===s.v)||{}).name||'';
      return `<tr><td class="ck" data-l="Compare"><input type="checkbox" data-k="cm.${s.id}" ${picked.includes(s.id)?'checked':''} aria-label="Compare ${e(s.name)}" onchange="GroveBBAn.cmp('${s.id}',this.checked)"></td><td class="t"><span class="sn"><button type="button" class="bb-more bu-fold" data-k="sf.${s.id}" aria-expanded="${!!o}" aria-label="${o?'Close':'Open'} ${e(s.name)}" onclick="GroveBBAn.tglS('${s.id}')">${o?'▾':'▸'}</button><input class="bb-ci" data-k="sn.${s.id}" aria-label="Scenario Name" value="${e(s.name)}" ${ed?'':'disabled'} onchange="GroveBBAn.scRen('${s.id}',this.value)"></span></td><td data-l="Saved">${e(at)}</td><td data-l="From">${e(vn)}</td>
        <td class="n" data-l="Change">${ch==null?'':`<b class="${ch<0?'dn':'up'}">${sgn(ch)}</b>`}</td><td class="n" data-l="New Total"><b>${t.X?money(t.X.total):''}</b></td>
        <td class="ap">${ed?`<button class="bb-btn s k" data-k="sa.${s.id}" onclick="GroveBBAn.scApply('${s.id}')">Apply</button><button class="bb-more" data-k="sx.${s.id}" aria-label="Delete ${e(s.name)}" onclick="GroveBBAn.scDel('${s.id}')">✕</button>`:''}</td></tr>`+
        (o&&t.pick?t.pick.map(l=>{const one=GroveBBCap.applied([l]);const sv=r2(B().calc(one.L,one.b).total-X.total);const mo=v=>v==null?'':/^(allow|rate|rent|back|cap)$/.test(l.kind)?money(v):v;
          return `<tr class="sub"><td class="ck"></td><td class="t" colspan="3">${e(l.kind==='g'?GroveBBCap.tc(l.label):l.label)}${l.to==null||l.kind==='off'?'':` · ${mo(l.from)} → ${mo(l.to)}`}</td><td class="n" data-l="Change">${sgn(sv)}</td><td class="n"></td><td class="ap">${l.tier?`<span class="gz-tag l">${e(l.tier==='Gives first'?'Gives First':l.tier)}</span>`:''}</td></tr>`}).join(''):'')}).join('');
    h+=fold('a2sc','','Saved',S.length,'',()=>`<table class="bb-t bu-ta bu-sv"><thead><tr><th class="ck">Compare</th><th>Scenario</th><th class="w2">Saved</th><th class="w3">From</th><th class="n w3">Change</th><th class="n w3">New Total</th><th class="ap"></th></tr></thead><tbody>${rows()}</tbody></table>`,true);
    // compare: the working version and up to three scenarios, by group
    const pick=picked.map(id=>T.find(t=>t.s.id===id)).filter(t=>t&&t.X).slice(0,3);
    if(pick.length)h+=fold('a2cp','','Compare',pick.length+1,'',()=>{const G=[['Above the Line','atl'],['Production','prod'],['Post Production','post'],['Other Costs','other']];const cols=[{n:cv.name||'Working',X}].concat(pick.map(t=>({n:t.s.name,X:t.X})));
      const d=(a,b0)=>{const v=r2(b0-a);return Math.abs(v)>0.004?` <b class="${v<0?'dn':'up'}">${sgn(v)}</b>`:''};
      const row=(l,f,cls)=>`<tr class="${cls||''}"><td class="t">${l}</td>${cols.map((c,i)=>`<td class="n" data-l="${e(c.n)}">${money(f(c.X))}${i&&!cls?d(f(X),f(c.X)):i?` <b>${Math.abs(r2(f(c.X)-f(X)))>0.004?sgn(r2(f(c.X)-f(X))):''}</b>`:''}</td>`).join('')}</tr>`;
      let body=G.map(([l,k])=>row(l,x=>x.grp[k])).join('')+row(`Contingency ${B().pctS(X.contPct)}`,x=>x.cont)+X.cc.map((c,i)=>row(e(B().ccLab(c)),x=>(x.cc[i]||{}).amt||0)).join('')+row('Grand Total',x=>x.total,'bb-tot bb-grand');
      if(cap!=null)body+=`<tr class="bb-tot"><td class="t">vs Cap</td>${cols.map(c=>`<td class="n" data-l="${e(c.n)}">${X_().par(r2(cap-c.X.total))}</td>`).join('')}</tr>`;
      return `<table class="bb-t bu-ta bu-cp"><thead><tr>${['Category'].concat(cols.map(c=>c.n)).map((c,i)=>`<th class="${i?'n':''}">${e(c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>`});
    return h}

  const api={html,get PAGE_(){return page},ranges:GroveCache.task(ranges),risks,AN,setAN,
    fold(id,o,d){X_().secOpen(id,o,d);B().render2()},goAcct(a){B().go('Budget','acct',String(a))},
    goDrv(k){const h=homeOf(k);if(h==='Schedule'){GroveShell.tool('sched','Schedule');return}if(h==='Charges'){B().tab('Setup');GroveBBSetup.sec('Charges');return}
      B().tab('Budget');if(!B().panel_)B().panel();setTimeout(()=>{B().pq('');const x=document.querySelector(`#pp [data-k="g.${k}"]`);if(!x)return;const d=x.closest('details');if(d&&!d.open)d.open=true;x.focus();x.scrollIntoView({block:'center'})},260)},
    page(p){page=p;B().render2();const m=document.getElementById('main');if(m)m.scrollTop=0},ver(v){av=v;B().render2()},
    tgl(k){openA[k]=!openA[k];B().render2()},tglG(k,o){openG[k]=o;B().render2()},tglS(id){openSc[id]=!openSc[id];B().render2()},
    rngMode(m){setAN('rng',m)},
    rng(a,f,v){B().mutBB(b=>{b.rng=Object.assign({},b.rng||{});const o=Object.assign({},b.rng[a]||{});const s=String(v).trim();if(s==='')delete o[f];else{const n=num(s);if(n==null)return false;o[f]=n}b.rng[a]=o},1)},
    risk(id,f,v){B().mutBB(b=>{b.risks=(b.risks||[]).slice();let r=b.risks.find(z=>z.id===id);if(!r&&id==='auto-rain'){r={id:'k'+B().nid(),name:'Rain day · exteriors',acct:'SD',ch:'MED',auto:'rain'};b.risks.unshift(r)}if(!r)return false;
      if(f==='ch')return false;if(f==='amt'){const s=String(v).trim();r.amt=s===''?null:num(s)}else r[f]=v},1)},
    sqRisk(){GroveShell.tool('hat','The Squeeze');setTimeout(()=>{try{GroveHat.risks()}catch(z){}},60)},
    riskAdd(){B().mutBB(b=>{b.risks=(b.risks||[]).concat([{id:'k'+B().nid(),name:'',acct:'',ch:'MED',amt:null}])},1)},
    riskDel(id){B().mutBB(b=>{if(id==='auto-rain'){b.risksOff=Object.assign({},b.risksOff||{},{rain:1});return}const r=(b.risks||[]).find(z=>z.id===id);if(r&&r.auto)b.risksOff=Object.assign({},b.risksOff||{},{[r.auto]:1});b.risks=(b.risks||[]).filter(z=>z.id!==id)},1)},
    runtime(v){B().mutBB(b=>{const n=num(v);if(String(v).trim()===''){delete b.runtime;return}if(n==null||n<=0)return false;b.runtime=n},1)},
    cmp(id,on){const S=(B().BB().scen||[]).map(s=>s.id);let c=cmpSel||S.slice(0,3);c=c.filter(x=>x!==id);if(on)c.push(id);cmpSel=c.slice(-3);B().render2()},
    scRen(id,v){B().mutBB(b=>{const s=(b.scen||[]).find(z=>z.id===id);if(s)s.name=String(v).slice(0,60)},1)},
    scDel(id){B().mutBB(b=>{b.scen=(b.scen||[]).filter(z=>z.id!==id)},1)},
    scApply(id){const s=(B().BB().scen||[]).find(z=>z.id===id);if(!s||!window.GroveBBCap)return;const t=scenTotal(s);if(!t)return;offSel.clear();GroveBBCap.applyList(t.pick,s.name);toast('Applied')},
    tagOff(t){offSel.has(t)?offSel.delete(t):offSel.add(t);B().render2()},offSave(){const L=offLev();if(!L.length)return;B().ask('Name This Scenario',offName(),n=>{offSel.clear();GroveBBCap.scen(L,n)})},offApply(){const L=offLev(),n=offName();if(!L.length)return;offSel.clear();GroveBBCap.applyList(L,L.length===1?(L[0].to?'Tag Off: ':'Tag On: ')+B().tagName(L[0].g):n);toast('Applied')}};
  if(window.GroveGo&&GroveGo.view)GroveGo.view('budget','bbanalysis',()=>({page}),o=>{({page=page}=o)});
  window.GroveBBAn=api;
  const reg=()=>{if(!window.GroveBBMore){setTimeout(reg,50);return}GroveBBMore.reg('Analysis',{html})};reg();
})();
