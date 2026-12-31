/* The Grove · Budget & Books · Analysis (canvas 39–39d, agreed Dec 6–7).
   One page with its own side list: Cap Solver · What Moves the Total · Ranges & Risk · Unit Costs · Scenarios.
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
  const css=`
.an-wrap{display:flex;gap:0;margin:-18px -22px -18px;min-height:calc(100vh - 160px)}
.an-nav{width:200px;flex:none;background:#fff;border-right:1px solid #ddd6c9;padding:12px 0}
.an-nav button{display:block;width:100%;text-align:left;padding:8px 18px;color:#111;font:700 13px Lato,sans-serif;background:#fff;border:0;border-left:4px solid transparent;cursor:pointer}
.an-nav button.on{font-weight:900;background:#f6ece3;border-left-color:#bd5103}
.an-main{flex:1;min-width:0;padding:18px 22px 60px;display:flex;flex-direction:column;gap:14px}
.an-tog{display:inline-flex}.an-tog button{font:700 11.5px Lato,sans-serif;padding:3px 9px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer;margin-left:-1.5px}.an-tog button:first-child{margin-left:0}.an-tog button.on{background:#111;color:#fff}
.an-chip{display:inline-block;font-size:10.5px;font-weight:900;padding:0 6px;border:1.5px solid #111;white-space:nowrap;background:#fff;color:#111;cursor:default}
.an-bar{height:22px;background:#fff;border:1.5px solid #111;display:flex}
.an-tor{display:grid;grid-template-columns:1fr 1fr;gap:0}.an-tor .l{display:flex;justify-content:flex-end}.an-tor .bar{height:18px}
.an-car{display:inline-block;width:14px;font-weight:900;cursor:pointer}`;
  function addCss(){if(document.getElementById('anCss'))return;const s=document.createElement('style');s.id='anCss';s.textContent=css;document.head.appendChild(s)}
  const tog=(opts,cur,fn)=>`<span class="an-tog">${opts.map(([k,l])=>`<button class="${k===cur?'on':''}" onclick="event.stopPropagation();${fn}('${k}')">${l}</button>`).join('')}</span>`;
  const chipC={FIRM:'#1f6b2a',QUOTE:'#1f4e3d',ESTIMATE:'#6b4f1d',ALLOW:'#6b4f1d',UNPRICED:'#b00012',LOW:'#1f6b2a',MED:'#bd5103',HIGH:'#b00012',BOARD:'#3c4650',TYPED:'#5b2a3c',INTERNAL:'#111'};
  const chip=(t,fill)=>`<span class="an-chip" style="border-color:${chipC[t]||'#111'};color:${fill?'#fff':chipC[t]||'#111'};background:${fill?chipC[t]||'#111':'#fff'}">${e(t)}</span>`;
  const verSel=()=>{const b=B().BB();return `<label style="margin-left:auto;display:flex;gap:6px;align-items:center"><span class="bb-lbl">Version</span><select class="bb-fld" style="font-weight:900" onchange="GroveBBAn.ver(this.value)">${b.vers.map(v=>`<option value="${v.id}" ${v.id===ver()?'selected':''}>${e(v.name)}${v.locked?' · Locked':''}</option>`).join('')}</select></label>`};
  const sw=(cls)=>`<div class="bb-card bb-stats">${cls}</div>`;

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
        if([r.a,r.x].some(v=>/\bSD\b/i.test(String(v||'')))){r.a=stepTok(r.a,'SD',1);r.x=stepTok(r.x,'SD',1);continue}
        if([r.a,r.x].some(v=>/\bRBD\b/i.test(String(v||'')))){r.a=stepTok(r.a,'RBD',1);r.x=stepTok(r.x,'RBD',1);continue}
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
    return {acc:out,X,tot:{lo:r2(tot.lo*m+K),li:X.total,hi:r2(tot.hi*m+K)}}}

  // ---------- risks
  // a driver stepped in the lines that use it (each line's own driver), the rest of the budget as is
  function tokStep(L,tok,d){const LL=clone(L);for(const a in LL.A)for(const r of LL.A[a]){if(r.k!=='line')continue;r.a=stepTok(r.a,tok,d);r.x=stepTok(r.x,tok,d);r.r=stepTok(r.r,tok,d)}return B().calc(LL)}
  function oneMoreDay(){const L=B().LN(ver());const base=B().calc(L);return r2(tokStep(L,'SD',1).ab-base.ab)}
  function risks(){const b=B().BB();let R=(b.risks||[]).map(r=>Object.assign({},r));const ext=+B().G().EXT||0;
    if(ext>0&&!R.find(r=>r.auto==='rain')&&!(b.risksOff||{}).rain)R.unshift({id:'auto-rain',name:'Rain day · exteriors',acct:'SD',ch:'MED',auto:'rain'});
    for(const r of R){if(r.auto==='rain'&&(r.amt==null||r.amt===''))r.calc=oneMoreDay();else r.calc=r.amt===''||r.amt==null?null:+r.amt}
    return R}

  // ---------- pages
  function html(){addCss();X_().addCss();const body={'Cap Solver':()=>window.GroveBBCap?GroveBBCap.html():'','What Moves the Total':moves,'Ranges & Risk':rangesHTML,'Unit Costs':units,'Scenarios':scens}[page]||(()=>'');
    return `<div class="an-wrap"><nav class="an-nav" aria-label="Analysis">${PAGES.map(p=>`<button class="${p===page?'on':''}" onclick="GroveBBAn.page('${p}')">${p}</button>`).join('')}</nav><main class="an-main">${body()}</main></div>`}

  function moves(){const b=B().BB(),L=B().LN(ver()),X=B().calc(L),g=B().G(),th=B().theme(),ti=B().tint(th);const cap=num(b.setup.cap);
    const D=[];const add=(k,name,from,step,fn,fmt)=>{if(from==null)return;const dn=from-step>=(k==='CONT'?9:0)?fn(from-step):null,up=fn(from+step);D.push({k,name,from,step,dn,up,fmt:fmt||(v=>String(v))})};
    for(const [k,n] of [['SD','Shoot days'],['PREP','Prep days'],['WRAP','Wrap days'],['POST','Post weeks'],['MOVE','Company moves'],['NIGHT','Night days']]){const f=+g[k]||0;if(!f)continue;D.push({k,name:n,from:f,step:1,dn:f>1?tokStep(L,k,-1):null,up:tokStep(L,k,1),fmt:v=>String(v)})}
    add('CONT','Contingency',X.contPct,1,v=>withCont(L,v),v=>v+'%');
    for(const d of D){d.dv=d.dn?r2(d.dn.total-X.total):0;d.uv=r2(d.up.total-X.total);d.acc=[];for(const a in d.up.acc){const v=r2((d.up.acc[a]||{}).t-((X.acc[a]||{}).t||0));if(Math.abs(v)>0.004)d.acc.push([a,v])}if(d.k==='CONT')d.acc=[['Contingency',r2(d.up.cont-X.cont)]];d.acc.sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]))}
    for(let i=D.length-1;i>=0;i--)if(Math.abs(D[i].uv)<0.005&&Math.abs(D[i].dv)<0.005)D.splice(i,1);
    D.sort((x,y)=>Math.max(Math.abs(y.uv),Math.abs(y.dv))-Math.max(Math.abs(x.uv),Math.abs(x.dv)));const mx=Math.max(1,...D.map(d=>Math.max(Math.abs(d.uv),Math.abs(d.dv))));
    const sd=D.find(d=>d.k==='SD');
    let h=`<div class="bb-bar"><h1 class="bb-h1">What Moves the Total</h1>${verSel()}</div>`+sw(`${X_().stat('Grand total',money(X.total))}${cap!=null?X_().stat('Cap',money(cap))+X_().stat(X.total>cap?'Over cap':'Under cap',money(Math.abs(r2(X.total-cap))),X.total>cap?'bad':''):''}${sd?X_().stat('One shoot day','+'+money(sd.uv)):''}`);
    const nm=a=>a==='Contingency'?'Contingency':`${a} ${e((B().acctOf(a)||{}).name||'')}`;
    const rows=D.map(d=>{const o=openA['d:'+d.k];const wd=v=>Math.round(Math.abs(v)/mx*100);
      return `<tr><td style="width:230px"><span class="an-car" onclick="GroveBBAn.tgl('d:${d.k}')">${o?'▾':'▸'}</span><b>${e(d.name)}</b> ${chip(d.k)}</td>
        <td style="width:38%"><div class="an-tor"><div class="l" style="align-items:center;gap:6px"><span class="n" style="font-weight:900;color:#1f6b2a">${d.dn?'−'+money(Math.abs(d.dv)):''}</span><span class="bar" style="width:${wd(d.dv)}%;background:#1f6b2a;display:inline-block;max-width:70%"></span></div><div style="display:flex;align-items:center;gap:6px;border-left:1.5px solid #111;padding-left:0"><span class="bar" style="width:${wd(d.uv)}%;background:#b00012;display:inline-block;max-width:70%"></span><span class="n" style="font-weight:900;color:#b00012">+${money(Math.abs(d.uv))}</span></div></div></td>
        <td class="n" style="width:110px">${d.dn?e(d.fmt(d.from))+' → '+e(d.fmt(d.from-d.step)):''}</td><td class="n" style="width:110px">${e(d.fmt(d.from))} → ${e(d.fmt(d.from+d.step))}</td></tr>`+
        (o?d.acc.map(([a,v])=>`<tr><td style="padding-left:34px" colspan="3">${nm(a)}</td><td class="n" style="font-weight:700">${v>0?'+':'−'}${money(Math.abs(v))}</td></tr>`).join(''):'')}).join('');
    h+=X_().sec('anmv','Drivers',D.length,`<table class="bb-t"><thead><tr>${['Global','One step down · one step up','Down','Up'].map((c,i)=>`<th style="background:${th};${i>=2?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`);
    // where the money is
    const accs=Object.keys(X.acc).filter(a=>X.acc[a].t>0.004).sort((x,y)=>X.acc[y].t-X.acc[x].t);const tot=X.ab||1;const top=accs.slice(0,8);
    const detail=a=>{const per={};(L.A[a]||[]).forEach(r=>{if(r.k==='person')per[r.id]=r});let fr=0;const rows=(L.A[a]||[]).filter(r=>r.k==='line').map(r=>{const z=X.rows[r.id]||{};fr+=z.fr||0;
        const nm=r.pr&&per[r.pr]?per[r.pr].d:r.d;const how=[r.r!==''&&r.r!=null?(typeof r.r==='number'?money(r.r):e(r.r)):'',r.a!==''&&r.a!=null&&String(r.a)!=='1'?'× '+e(r.a):'',r.x!==''&&r.x!=null&&String(r.x)!=='1'?'× '+e(r.x):''].filter(Boolean).join(' ');
        return `<tr><td></td><td style="padding-left:26px">${e(nm||'')}${how?' · '+how:''}</td><td></td><td class="n">${z.def?'Deferred':z.no?'Nothing Owed':money(z.s||0)}</td></tr>`}).join('');
      return rows+(fr?`<tr><td></td><td style="padding-left:26px">Fringes</td><td></td><td class="n">${money(fr)}</td></tr>`:'')};
    const wr=top.map(a=>{const o=openA['w:'+a];return `<tr><td style="width:70px;font-weight:900"><span class="an-car" onclick="GroveBBAn.tgl('w:${a}')">${o?'▾':'▸'}</span>${a}</td><td style="font-weight:700">${e((B().acctOf(a)||{}).name||'')}</td><td class="n" style="width:90px">${(X.acc[a].t/tot*100).toFixed(1)}%</td><td class="n" style="width:130px;font-weight:900">${money(X.acc[a].t)}</td></tr>`+(o?detail(a):'')}).join('');
    const ts=top.reduce((s,a)=>s+X.acc[a].t,0);
    h+=X_().sec('anwm','Where the money is','',`<table class="bb-t"><thead><tr>${['Acct','Account','Share','Total'].map((c,i)=>`<th style="background:${th};${i>=2?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${wr}<tr class="bb-tot"><td colspan="2" style="background:${ti}">Top ${top.length} of ${accs.length} accounts</td><td class="n" style="background:${ti}">${(ts/tot*100).toFixed(1)}%</td><td class="n" style="background:${ti}">${money(r2(ts))}</td></tr></tbody></table>`);
    return h}

  function rangesHTML(){const b=B().BB(),an=AN(),th=B().theme(),ti=B().tint(th),ed=B().canEdit();const R=ranges();const X=R.X;const cap=num(b.setup.cap);const C=B().chart();
    let h=`<div class="bb-bar"><h1 class="bb-h1">Ranges &amp; Risk</h1>${chip('INTERNAL',true)}${verSel()}</div>`;
    h+=sw(`${X_().stat('Low',`<span style="color:#1f6b2a">${money(R.tot.lo)}</span>`)}${X_().stat('Likely',money(R.tot.li))}${X_().stat('High',money(R.tot.hi),'bad')}${cap!=null?X_().stat('High vs cap',(R.tot.hi>cap?'+':'−')+money(Math.abs(r2(R.tot.hi-cap))),R.tot.hi>cap?'bad':''):''}`);
    // contingency cover
    const K=risks();const priced=r2(K.filter(r=>r.calc!=null).reduce((s,r)=>s+r.calc,0));const unpr=K.filter(r=>r.calc==null).length+Object.values(R.acc).filter(o=>o.unp).length;const cont=X.cont;
    const pct=cont?Math.min(100,priced/cont*100):100;const ok=priced<=cont;
    h+=X_().sec('ancov','Contingency cover','',`<div style="padding:14px 16px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;gap:10px;align-items:center"><b>Contingency</b>${chip(ok?'COVERED':'SHORT',true).replace(/border-color:[^;]*;color:#fff;background:[^"]*/,`border-color:${ok?'#1f6b2a':'#b00012'};color:#fff;background:${ok?'#1f6b2a':'#b00012'}`)}<span class="n" style="margin-left:auto;font-weight:900">${money(priced)} of ${money(cont)}</span></div>
      <div class="an-bar"><span style="width:${pct}%;background:${ok?'#bd5103':'#b00012'}"></span><span style="flex:1;background:${ti}"></span></div><div style="display:flex;gap:18px"><span><b>Left</b> ${X_().sm(r2(cont-priced))}</span><span><b>Unpriced</b> ${unpr}</span></div></div>`);
    // risks
    // HB65: the chance is set in The Squeeze; here it's shown, and a click goes there
    const hd=GroveBoard.handle(),sq=!!(hd&&hd.canSee('hat'));const rk=K.map(r=>{const id=r.id;const auto=!!r.auto;return `<tr><td style="font-weight:700"><input class="bb-ci" style="font-weight:700" value="${e(r.name)}" ${ed?'':'disabled'} onchange="GroveBBAn.risk('${id}','name',this.value)"></td>
      <td style="width:90px"><input class="bb-ci" style="font-weight:900" value="${e(r.acct||'')}" placeholder="Acct" ${ed?'':'disabled'} onchange="GroveBBAn.risk('${id}','acct',this.value)"></td>
      <td style="width:90px"><button class="an-chip" style="cursor:pointer;border-color:${chipC[r.ch||'MED']};color:${chipC[r.ch||'MED']}" ${sq?'':'disabled'} onclick="GroveBBAn.sqRisk()">${e(r.ch||'MED')}</button></td>
      <td class="n" style="width:140px"><input class="bb-ci n" style="${r.amt!=null&&r.amt!==''?'font-weight:900':''}" value="${r.amt!=null&&r.amt!==''?money(+r.amt):''}" placeholder="${r.calc!=null?money(r.calc):'Unpriced'}" ${ed?'':'disabled'} onchange="GroveBBAn.risk('${id}','amt',this.value)"></td>
      <td style="width:26px">${ed?`<button class="bb-more" style="visibility:visible" aria-label="Remove" onclick="GroveBBAn.riskDel('${id}')">×</button>`:''}</td></tr>`}).join('');
    h+=X_().sec('anrisk','Risks',K.length,`<table class="bb-t"><thead><tr>${['Risk','Acct','Chance','If it happens',''].map((c,i)=>`<th style="background:${th};${i===3?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rk}<tr class="bb-tot"><td colspan="3" style="background:${ti}">Priced risks</td><td class="n" style="background:${ti}">${money(priced)}</td><td style="background:${ti}"></td></tr></tbody></table>${ed?`<div style="padding:10px 16px"><button class="bb-btn s" onclick="GroveBBAn.riskAdd()">+ Risk</button></div>`:''}`);
    // ranges by account
    const G=[['ABOVE THE LINE',1100,1999],['PRODUCTION',2000,4999],['POST PRODUCTION',5000,5999],['OTHER COSTS',6000,9999]];
    let rows='';for(const [l,lo,hi] of G){const ks=Object.keys(R.acc).filter(a=>+a>=lo&&+a<=hi).sort((x,y)=>+x-+y);if(!ks.length)continue;
      // accounts roll up to their category's header code
      rows+=`<tr><td colspan="6" style="background:#faf3e6;font-weight:900;letter-spacing:.04em">${l}</td></tr>`;
      for(const a of ks){const o=R.acc[a];const cell=(f,v,dflt,typed)=>`<input class="bb-ci n" style="width:110px;${typed?'font-weight:900':''}" value="${typed?money(v):''}" placeholder="${dflt==null?'':money(dflt)}" ${ed?'':'disabled'} aria-label="${f==='lo'?'Low':'High'} ${e(o.name)}" onchange="GroveBBAn.rng('${a}','${f}',this.value)">`;
        rows+=`<tr><td style="font-weight:900;width:60px">${a}</td><td style="font-weight:700">${e(o.name)}</td><td>${o.bases.map(x=>chip(x)).join(' ')}</td><td class="n">${o.unp?'':cell('lo',o.lo,o.loD,o.loT)}</td><td class="n" style="font-weight:900">${o.unp?'':money(o.li)}</td><td class="n">${o.unp?'':cell('hi',o.hi,o.hiD,o.hiT)}</td></tr>`}}
    rows+=`<tr class="bb-tot"><td colspan="3" style="background:${ti}">Grand total · contingency in</td><td class="n" style="background:${ti}">${money(R.tot.lo)}</td><td class="n" style="background:${ti}">${money(R.tot.li)}</td><td class="n" style="background:${ti}">${money(R.tot.hi)}</td></tr>`;
    h+=X_().sec('anrng','Ranges by account','',`<table class="bb-t"><thead><tr>${['Acct','Account','Basis','Low','Likely','High'].map((c,i)=>`<th style="background:${th};${i>=3?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`,tog([['xday','Extra day'],['ot','Overtime']],an.rng,'GroveBBAn.rngMode'));
    return h}

  // ---------- unit costs
  function boardCounts(){const o={days:0,e8:0,scenes:0};try{const on=new Set();for(const d in dayBoard())for(const r of dayBoard()[d]||[])if(r.t==='STRIP')on.add(String(r.sc));o.days=Object.keys(DAYS).length;o.scenes=on.size;for(const k of on)o.e8+=(+((S[k]||{}).e8)||0)}catch(z){}return o}
  const pages8=e8=>{const w=Math.floor(e8/8),f=e8%8;return (w?w+' ':'')+(f?f+'/8':'')||'0'};
  function units(){const b=B().BB(),L=B().LN(ver()),X=B().calc(L),g=B().G(),th=B().theme(),ti=B().tint(th),ed=B().canEdit();const bc=boardCounts();
    const sd=bc.days||+g.SD||0,pg=bc.e8/8,sc=bc.scenes,rt=num(b.runtime);
    const per=v=>[sd?money(v/sd):'',pg?money(v/pg):'',sc?money(v/sc):'',rt?money(v/rt):''];
    let h=`<div class="bb-bar"><h1 class="bb-h1">Unit Costs</h1>${verSel()}</div>`;
    const st=(l,src,v,n)=>`<div><span class="bb-lbl" style="display:flex;gap:6px;align-items:center">${l} ${chip(src)}</span><b>${v}</b><span class="bb-f">${n}</span></div>`;
    h+=`<div class="bb-card bb-stats">${st('Per shoot day','BOARD',sd?money(X.total/sd):'—',sd+' days')}${st('Per page','BOARD',pg?money(X.total/pg):'—',pages8(bc.e8)+' pages')}${st('Per scene','BOARD',sc?money(X.total/sc):'—',sc+' scenes')}
      <div><span class="bb-lbl" style="display:flex;gap:6px;align-items:center">Per finished minute ${chip('TYPED')}</span><b>${rt?money(X.total/rt):'—'}</b><span class="bb-f">Runtime <input class="bb-ci n" style="width:60px;display:inline-block;font-weight:900" value="${rt!=null?rt:''}" placeholder="min" ${ed?'':'disabled'} onchange="GroveBBAn.runtime(this.value)"> min</span></div></div>`;
    const C=B().chart();const G=[['ABOVE THE LINE','atl',1100,1999],['PRODUCTION','prod',2000,4999],['POST PRODUCTION','post',5000,5999],['OTHER COSTS','other',6000,9999]];
    const td=v=>per(v).map(x=>`<td class="n">${x}</td>`).join('');let rows='';
    for(const [l,k,lo,hi] of G){const cats=Object.keys(X.cat).filter(c=>+c>=lo&&+c<=hi&&X.cat[c].t>0.004).sort((x,y)=>X.cat[y].t-X.cat[x].t);if(!cats.length)continue;const t=X.grp[k];const o=openG[k]!==false&&(openG[k]||k==='atl'||k==='prod');
      rows+=`<tr style="background:#faf3e6;font-weight:900"><td colspan="2"><span class="an-car" onclick="GroveBBAn.tglG('${k}',${!o})">${o?'▾':'▸'}</span>${l}</td><td class="n">${money(t)}</td>${td(t)}</tr>`;
      if(o)for(const c of cats)rows+=`<tr><td style="font-weight:900;width:60px">${c}</td><td style="font-weight:700">${e(C[c]?C[c].name:c)}</td><td class="n">${money(X.cat[c].t)}</td>${td(X.cat[c].t)}</tr>`}
    rows+=`<tr><td colspan="2" style="font-weight:700">Contingency ${B().pctS(X.contPct)}</td><td class="n">${money(X.cont)}</td>${td(X.cont)}</tr><tr class="bb-tot"><td colspan="2" style="background:${ti}">Grand total</td><td class="n" style="background:${ti}">${money(X.total)}</td>${per(X.total).map(x=>`<td class="n" style="background:${ti}">${x}</td>`).join('')}</tr>`;
    h+=X_().sec('anuc','By category','',`<table class="bb-t"><thead><tr>${['Acct','Account','Total','Per shoot day','Per page','Per scene','Per finished minute'].map((c,i)=>`<th style="background:${th};${i>=2?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`);
    // operating units: what one meal, one billing day, one location day costs
    const U=[];const fed=+g.FED||0;const craft=['3207','3506'].filter(a=>X.acc[a]&&X.acc[a].t);if(fed&&sd&&craft.length){const t=craft.reduce((s,a)=>s+X.acc[a].t,0);U.push(['Meal (fed × shoot days)',craft.join(' · '),t,`${fed*sd} meals`,t/(fed*sd)])}
    const rbdA=Object.keys(L.A).filter(a=>(L.A[a]||[]).some(r=>r.k==='line'&&/\bRBD\b/i.test(String(r.a||'')+String(r.x||''))));const rbd=(+g.RBD||0)*(+g.RW||1);if(rbdA.length&&rbd){let t=0;for(const a of rbdA)for(const r of L.A[a])if(r.k==='line'&&/\bRBD\b/i.test(String(r.a||'')+String(r.x||'')))t+=(X.rows[r.id]||{}).t||0;U.push(['Rental billing day',rbdA.join(' · '),t,`${rbd} RBD`,t/rbd])}
    const loc=Object.keys(X.acc).filter(a=>+a>=3500&&+a<3600&&X.acc[a].t);if(loc.length&&sd){const t=loc.reduce((s,a)=>s+X.acc[a].t,0);U.push(['Location day','3500',t,`${sd} SD`,t/sd])}
    if(U.length)h+=X_().sec('anop','Operating units',U.length,`<table class="bb-t"><thead><tr>${['Unit','Acct','Total','Count','Each'].map((c,i)=>`<th style="background:${th};${i===2||i===4?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${U.map(u=>`<tr><td style="font-weight:700">${e(u[0])}</td><td>${e(u[1])}</td><td class="n">${money(u[2])}</td><td>${e(u[3])}</td><td class="n" style="font-weight:900">${money(u[4])}</td></tr>`).join('')}</tbody></table>`,'',false);
    return h}

  // ---------- scenarios (saved from the Cap Solver, or by hand); compare up to three
  function scenTotal(s){const Cp=window.GroveBBCap;if(!Cp)return null;const L=Cp.levers();const pick=(s.levers||[]).map(x=>{const l=L.find(z=>z.id===x.id);return l?Object.assign({},l,{to:x.to??l.to}):(x.kind==='g'||x.line?x:null)}).filter(Boolean);const A=Cp.applied(pick);return {X:B().calc(A.L,A.b),pick}}
  function scens(){const b=B().BB(),th=B().theme(),ti=B().tint(th),ed=B().canEdit();const X=B().calc(B().LN(b.cv));const cap=num(b.setup.cap);const S=(b.scen||[]);
    const T=S.map(s=>Object.assign({s},scenTotal(s)||{}));const low=T.filter(t=>t.X).sort((x,y)=>x.X.total-y.X.total)[0];const cv=b.vers.find(v=>v.id===b.cv)||{};
    let h=`<div class="bb-bar"><h1 class="bb-h1">Scenarios</h1><div class="r"><button class="bb-btn s" onclick="GroveBBAn.page('Cap Solver')">Cap Solver</button></div></div>`;
    h+=sw(`${X_().stat(e(cv.name||'Working'),money(X.total))}${cap!=null?X_().stat('Cap',money(cap)):''}${X_().stat('Saved',S.length)}${low?X_().stat('Lowest',money(low.X.total)):''}`);
    const vs=t=>cap==null?'':t<=cap?`<span class="bb-tag" style="background:#1f6b2a">UNDER CAP</span>`:`<span class="bb-tag" style="background:#b00012">OVER CAP</span>`;
    const rows=T.map(t=>{const s=t.s,o=openSc[s.id];const ch=t.X?r2(t.X.total-X.total):null;const at=new Date(s.at||0).toLocaleDateString('en-US',{month:'short',day:'numeric'});const vn=(b.vers.find(v=>v.id===s.v)||{}).name||'';
      return `<tr><td style="width:26px"><input type="checkbox" ${(cmpSel||S.slice(0,3).map(z=>z.id)).includes(s.id)?'checked':''} aria-label="Compare" onchange="GroveBBAn.cmp('${s.id}',this.checked)"></td><td style="font-weight:700"><span class="an-car" onclick="GroveBBAn.tglS('${s.id}')">${o?'▾':'▸'}</span><input class="bb-ci" style="display:inline-block;width:80%;font-weight:700" value="${e(s.name)}" ${ed?'':'disabled'} onchange="GroveBBAn.scRen('${s.id}',this.value)"></td><td>${e(at)}</td><td>${e(vn)}</td>
        <td class="n" style="font-weight:900;color:${ch<0?'#1f6b2a':'#b00012'}">${ch==null?'':(ch<0?'−':'+')+money(Math.abs(ch))}</td><td class="n" style="font-weight:900">${t.X?money(t.X.total):''}</td><td>${t.X?vs(t.X.total):''}</td>
        <td style="text-align:right;white-space:nowrap">${ed?`<button class="bb-btn s" onclick="GroveBBAn.scApply('${s.id}')">Apply</button><button class="bb-more" style="visibility:visible" aria-label="Delete scenario" onclick="GroveBBAn.scDel('${s.id}')">×</button>`:''}</td></tr>`+
        (o&&t.pick?t.pick.map(l=>{const one=window.GroveBBCap.applied([l]);const sv=r2(B().calc(one.L,one.b).total-X.total);const tr=l.kind==='g'?'Schedule':l.tier||'';
          return `<tr><td></td><td style="padding-left:34px" colspan="2">${e(l.label)}${l.kind==='drop'?'':` · ${l.money?money(l.from):l.from} → ${l.money?money(l.to):l.to}`}</td><td style="font-weight:900">${e(l.a||l.g||'')}</td><td>${tr?`<span class="bb-tier ${String(tr).replace(/\s+/g,'')}">${tr.toUpperCase()}</span>`:''}</td><td class="n" style="font-weight:700">${sv<0?'−':'+'}${money(Math.abs(sv))}</td><td colspan="2"></td></tr>`}).join(''):'')}).join('');
    h+=X_().sec('anscs','Saved',S.length,`<table class="bb-t"><thead><tr>${['','Scenario','Saved','From','Change','New total','Cap',''].map((c,i)=>`<th style="background:${th};${i===4||i===5?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="8" style="padding:16px 10px;font-weight:700">No scenarios yet. Save one from the Cap Solver.</td></tr>`}</tbody></table>`);
    // compare: the working version and up to three scenarios, by group
    const pick=(cmpSel||S.slice(0,3).map(s=>s.id)).map(id=>T.find(t=>t.s.id===id)).filter(t=>t&&t.X).slice(0,3);
    if(pick.length){const G=[['Above the Line','atl'],['Production','prod'],['Post Production','post'],['Other Costs','other']];const cols=[{n:cv.name||'Working',X}].concat(pick.map(t=>({n:t.s.name,X:t.X})));
      const d=(a,b0)=>{const v=r2(b0-a);return Math.abs(v)>0.004?` <span style="font-weight:900;color:${v<0?'#1f6b2a':'#b00012'}">${v<0?'−':'+'}${money(Math.abs(v))}</span>`:''};
      const row=(l,f,cls)=>`<tr class="${cls||''}"><td style="font-weight:700">${l}</td>${cols.map((c,i)=>`<td class="n">${money(f(c.X))}${i?d(f(X),f(c.X)):''}</td>`).join('')}</tr>`;
      let body=G.map(([l,k])=>row(l,x=>x.grp[k])).join('')+row(`Contingency ${B().pctS(X.contPct)}`,x=>x.cont)+row('Grand total',x=>x.total,'bb-tot');
      if(cap!=null)body+=`<tr><td style="font-weight:700">Vs cap</td>${cols.map(c=>`<td class="n" style="font-weight:900">${X_().par(r2(cap-c.X.total))}</td>`).join('')}</tr>`;
      h+=X_().sec('anscc','Compare','',`<table class="bb-t"><thead><tr>${['Category'].concat(cols.map(c=>c.n)).map((c,i)=>`<th style="background:${th};${i?'text-align:right':''}">${e(c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>`)}
    return h}

  const api={html,ranges:GroveCache.task(ranges),risks,AN,setAN,tog,chip,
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
    scApply(id){const s=(B().BB().scen||[]).find(z=>z.id===id);if(!s||!window.GroveBBCap)return;const t=scenTotal(s);if(!t)return;GroveBBCap.applyList(t.pick);toast('Applied')}};
  if(window.GroveGo&&GroveGo.view)GroveGo.view('budget','bbanalysis',()=>({page}),o=>{({page=page}=o)});
  window.GroveBBAn=api;
  const reg=()=>{if(!window.GroveBBMore){setTimeout(reg,50);return}GroveBBMore.reg('Analysis',{html})};reg();
})();
