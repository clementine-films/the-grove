/* The Grove · Budget & Books · Analysis · Cap Solver (canvas 39, approved Dec 6).
   Fit this budget: levers that bring the estimate under the cap, ranked by what they save. Every lever's target is
   editable; savings are worked out by re-running the whole budget (fringes, globals and contingency included).
   Protect accounts never offer levers. Tiers (Protect · Flex · Gives first; Gives first was "Skim" until Dec 14) are set per category or per account.
   Account marks (Fixed: never moved, like Protect · Ask first: moves flagged) are set here on the Priorities cards (bb.mark, Dec 14).
   The Producer's Brief elements hold lines as their direct cost (GroveHat.holds()): Protect skipped, Fixed never, Flex after the
   account's other lines, Check-with tagged; a protected element sharing an undivided line keeps it above its known cost or asks first.
   Fit (agreed Dec 7; within departments since Dec 24, BD18): over the cap, each department takes its share of the overage (before
   contingency) by the size of its Allow lines; inside it, Gives first lines go first down to their Low, then Flex, by size, rounded
   to $10 and never below a line's Ranges Low. What a department can't give up is never moved to another; under the cap
   there's no suggestion. Step levers keep n → n−1.
   Start from a cap: Waterfall (default: Gives first down to its Low first, then Flex, Protect never) · Even · Ratio (Gives first : Flex).
   Apply writes the selected levers into the working version (or a new one if it's locked); scenarios are kept in bb.scen. */
(function(){
  'use strict';
  const B=()=>window.GroveBB,X_=()=>window.GroveBBX;const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>B().e(t),money=n=>B().money(n),num=v=>B().num(v);
  const clone=o=>JSON.parse(JSON.stringify(o)),r2=n=>Math.round(n*100)/100;
  // starting tiers: cast, camera, sound, locations and feeding the crew are protected; everything else can flex. Gives first is hers to fill.
  const PROT_A=['3204','3205','3207','3506','3533'];
  const defTier=a=>{a=String(a);const c=String(Math.floor(+a/100)*100);return PROT_A.includes(a)||['1600','2600','2900','3500'].includes(c)?'Protect':'Flex'};
  function tierOf(a){const b=B().BB();const c=String(Math.floor(+a/100)*100);const t=(b.tier||{})[a]||(a!==c&&PROT_A.includes(String(a))?'Protect':(b.tier||{})[c])||defTier(a);return t==='Skim'?'Gives first':t}
  // account marks live here (set on the Priorities cards); a mark set in the Brief before Dec 14 still reads until one is set here
  const markOf=a=>{try{const m=B().BB().mark||{};a=String(a);const c=String(Math.floor(+a/100)*100);if(m[a]!=null)return m[a];if(m[c]!=null)return m[c];return window.GroveHat?GroveHat.acctMark(a)||GroveHat.acctMark(c):''}catch(x){return ''}};
  // the Producer's Brief: lines an element holds as its direct cost (key = line id, or line~sub)
  // HB39: someone without Producer Hat reads the copy the Brief keeps with the budget's protected data
  const heldOf=()=>{try{const h=H();if(h&&!h.canSee('hat'))return (h.sens('phold')||{}).h||{};if(!window.GroveHat||!GroveHat.holds)return {};GroveHat.shareHolds();return GroveHat.holds()}catch(x){return {}}};
  // HB41: an element's tier governs its own line, the account's tier the rest
  const own1=hd=>!!(hd&&!hd.shared&&(hd.tier==='Flex'||hd.tier==='Gives first'));const lockA=a=>tierOf(a)==='Protect'||markOf(a)==='Fixed';
  const fate=t=>t==='Protect'?'Skipped':t==='Fixed'?'Never touched':t==='Flex'?'After the account’s other lines':t==='Gives first'?'Cut with the account':'Not placed yet';
  const chkTag=h=>h&&h.cw?(h.their?`${h.cw.split(' ')[0]} decides`:`Check with ${h.cw.split(' ')[0]}`):'';
  // an account always reads with its department, so "Purchases" is never on its own (her rule, Dec 14)
  const fullName=(cat,acc)=>{const c=String(cat||'').trim(),n=String(acc||'').trim();return !c||n.toLowerCase()===c.toLowerCase()?n:`${c} · ${n}`};
  const tcls=t=>String(t||'').replace(/\s+/g,'');
  const CONT_MIN=9;
  let tab='Gap',sel={},opt={},tgt={},kindF='All',undo=[],dragA=null;
  const KIND={g:'Structure',days:'Source',borrow:'Source',inkind:'Source',rent:'Source',rate:'Negotiate',allow:'Trim',qty:'Trim',drop:'Drop',cap:'Fund',back:'Restore'};

  // ---------- what could change. One row per line, with the ways it could change (options); a saving is always a full recalculation.
  function floorOf(L){let rng={};try{rng=GroveBBAn.ranges(B().BB().cv).acc}catch(z){}return (a,R)=>{const o=rng[a];if(!o)return 0;return Math.max(0,o.lo-Math.max(0,o.li-R))}}
  // BD18: {line id: the share it would come down by}, worked out inside each department
  function allowCuts(L,over,keep,done,HD,fl){const D={};let all=0;for(const a in L.A){const LK=lockA(a),t0=tierOf(a);const c=String(Math.floor(+a/100)*100);
      for(const r of L.A[a]){const R=num(r.r);if(r.k!=='line'||r.u!=='Allow'||!(R>0)||(r.sub&&r.sub.length)||keep[r.id]||done[r.id])continue;const hd=HD[r.id],lock=hd&&(hd.tier==='Protect'||hd.tier==='Fixed');if(lock&&!hd.shared)continue;if(LK&&!own1(hd))continue;const t=own1(hd)?hd.tier:t0;
        const f=Math.min(R,Math.max(fl(a,R),lock&&hd.known!=null?hd.known:0));(D[c]=D[c]||[]).push({id:r.id,R,room:R-f,first:t==='Gives first'});all+=R}}
    const out={};if(!(over>0)||!all)return out;
    for(const c in D){let need=over*D[c].reduce((s,x)=>s+x.R,0)/all;for(const first of [true,false]){let P=D[c].filter(x=>x.first===first);for(const x of P)x.cut=0;
        while(need>0.005&&P.length){const sz=P.reduce((s,x)=>s+x.R,0);let took=0;for(const x of P){const v=Math.min(x.room-x.cut,need*x.R/sz);x.cut+=v;took+=v}need-=took;P=P.filter(x=>x.room-x.cut>0.005);if(took<0.005)break}}
      for(const x of D[c])out[x.id]=x.cut||0}
    return out}
  // BD3: a Structure move is the Schedule's to make. What was asked waits in this record (capcut) until the Board has done it
  const cutRec=()=>{const h=H();const r=h&&h.get('capcut');return (r&&r.d&&r.d.q)||{}};
  const waits=()=>{const q=cutRec(),o={};let f={};try{f=B().schedFacts()}catch(z){}for(const k in q)if(q[k]&&f[k]!=null&&+f[k]>+q[k].to)o[k]=q[k];return o};
  function askSched(k,o){const h=H();if(!h)return;const q=clone(cutRec());if(o)q[k]=o;else delete q[k];h.put('capcut',{t:'capcut',ar:'sched',w:['sched','seq','budget'],d:{q}})}
  const moves=GroveCache.task(moves0);
  function moves0(){const b=B().BB(),L=B().LN(),X=B().calc(L),g=B().G();const out=[];const keep=b.capkeep||{},done=b.capdone||{};const fl=floorOf(L);const cap=num(b.setup.cap);
    const mult=1+(X.contPct+X.cc.reduce((s,z)=>s+(z.ex?0:z.pct),0))/100;const over=cap!=null?Math.max(0,(X.total-cap)/mult):0;
    const CH=B().chart();const HD=heldOf();const allowTo=allowCuts(L,over,keep,done,HD,fl);const WT=waits();
    for(const a in L.A){const ac=B().acctOf(a);if(!ac)continue;const LK=lockA(a),tierA=tierOf(a);const ask0=markOf(a)==='Ask first';
      for(const p0 of L.A[a]){if(p0.k!=='line')continue;const z=X.rows[p0.id];if(!z||z.def||!z.t)continue;const cands=p0.sub&&p0.sub.length?p0.sub.map(q=>Object.assign({},q,{id:p0.id+'~'+q.id,_p:p0.id,_s:q.id,pr:p0.pr,d:q.d||p0.d})):[p0];
      for(const r of cands){if(keep[r.id]||done[r.id])continue;const R=num(r.r);if(r._s&&!(R>0))continue;const labor=!!r.pr;const O=[];
        const hd=HD[r.id]||(r._p?HD[r._p]:null);if(hd&&(hd.tier==='Protect'||hd.tier==='Fixed')&&!hd.shared)continue;
        if(LK&&!own1(hd))continue;const tier=own1(hd)?hd.tier:tierA;
        let ask=ask0,late=!!(hd&&hd.tier==='Flex'),chk=chkTag(hd),guard=null;if(hd&&hd.shared&&(hd.tier==='Protect'||hd.tier==='Fixed')){if(hd.known!=null&&r.u==='Allow')guard=hd.known;else ask=true}
        const an=fullName((Object.values(CH).find(c=>c.acc&&c.acc[a])||{}).name,ac.name);const nm=r.d&&r.d.toLowerCase()!==ac.name.toLowerCase()&&!/^allowance$/i.test(r.d)?`${an} · ${r.d}`:an;
        const amt=B().ev?B().ev(r.a,g):null;const dayU=/day|week/i.test(r.u||'');
        if(r.u==='Allow'&&R>0){const f=Math.max(fl(a,R),guard||0);let to=over>0&&allowTo[r.id]!=null?Math.round((R-allowTo[r.id])/10)*10:Math.round(R*0.9/10)*10;if(to<f)to=Math.ceil(f/10)*10;if(to<R)O.push({k:'allow',label:'Lower the allowance',from:R,to,money:true,min:f})}
        if(!labor&&R>0&&r.u!=='Allow'&&guard==null){O.push({k:'rate',label:'Ask for a lower rate',from:R,to:r2(Math.round(R*0.9)),money:true});if(RENT[a]&&!(r.tg||[]).some(t=>/RENT/i.test(t))&&!/\brent/i.test(r.d||''))O.push({k:'rent',label:'Rent it instead',from:R,to:r2(Math.round(R*0.5)),money:true});O.push({k:'borrow',label:'Borrow it'});O.push({k:'inkind',label:'Get it in kind'})}
        // BD17: billing days are the vendor's terms, never a lever, typed as a number or not
        const hire=dayU&&!labor&&(/rental/i.test(ac.name)||(r.tg||[]).some(t=>/RENT/i.test(t))||/\brent|\brental/i.test(r.d||'')||Object.values(RENT).includes(String(a)));
        if(typeof r.a==='number'&&r.a>1&&R!=null&&r.u!=='Allow'&&!hire)O.push({k:dayU?'days':'qty',label:dayU?`Fewer ${String(r.u).toLowerCase()}`:'Fewer',from:r.a,to:r.a-1,unit:String(r.u||'').toLowerCase()});
        if(tier==='Gives first'&&!labor&&guard==null&&!(hd&&hd.shared))O.push({k:'drop',label:'Drop it'});
        if(!O.length)continue;if(tier==='Gives first'){const i=O.findIndex(o=>o.k==='borrow');if(i>0)O.unshift(O.splice(i,1)[0])}
        out.push({id:r.id,a,line:r._p||r.id,sub:r._s||null,tier,ask,late,chk,guard,el:hd?hd.n:'',label:nm,opts:O})}}}
    if((+g.SD||0)>1&&!WT.SD)out.push({id:'g:SD',a:'',tier:'',label:'Shoot days',opts:[{k:'g',g:'SD',label:'One fewer shoot day',from:+g.SD,to:+g.SD-1,unit:'days'}]});
    if((+g.MOVE||0)>0&&!WT.MOVE)out.push({id:'g:MOVE',a:'',tier:'',label:'Company moves',opts:[{k:'g',g:'MOVE',label:'No company moves',from:+g.MOVE,to:0,unit:'moves'}]});
    for(const m of out){m.o=m.opts.find(o=>o.k===opt[m.id])||m.opts[0];const t=tgt[m.id+':'+m.o.k];if(t!=null&&m.o.to!=null)m.o=Object.assign({},m.o,{to:m.o.min!=null?Math.max(m.o.min,t):t})}
    return out}
  const RENT={'2506':'2505','2414':'2415','3314':'3313'};
  const lever=m=>({id:m.id,kind:m.o.k,a:m.a,line:m.line||null,sub:m.sub||null,g:m.o.g||null,from:m.o.from??null,to:m.o.to??null,label:`${m.label} · ${m.o.label}`,tier:m.tier});
  // kept for Scenarios and the other analysis pages: the same list in lever form
  function levers(){return moves().map(lever)}
  function applied(list){const b=B().BB(),L=B().LN();const LL=clone(L),bb=clone(b);
    for(const l of list){if(l.kind==='g'){bb.g[l.g]=l.to;continue}if(l.kind==='cap'){bb.setup.cap=l.to;continue}const rows=LL.A[l.a]||[];const i=rows.findIndex(r=>r.id===l.line);if(i<0)continue;let r=rows[i];
      if(l.sub){const P=r;const q=(P.sub||[]).find(z=>z.id===l.sub);if(!q)continue;if(l.kind==='drop'||l.kind==='rent'){P.sub=P.sub.filter(z=>z.id!==l.sub);if(!P.sub.length)rows.splice(i,1);if(l.kind==='rent'&&RENT[l.a])(LL.A[RENT[l.a]]=LL.A[RENT[l.a]]||[]).push({id:B().nid(),k:'line',d:q.d,a:q.a,u:q.u,x:q.x,r:l.to,tg:['RENTAL']});continue}r=q}
      if(l.kind==='rent'){r.r=l.to;r.tg=[...new Set((r.tg||[]).concat(['RENTAL']))];if(RENT[l.a]){rows.splice(i,1);(LL.A[RENT[l.a]]=LL.A[RENT[l.a]]||[]).push(r)}continue}
      if(l.kind==='drop')rows.splice(i,1);else if(l.kind==='allow'||l.kind==='rate'||l.kind==='back')r.r=l.to;else if(l.kind==='qty'||l.kind==='days')r.a=l.to;
      else if(l.kind==='borrow'||l.kind==='inkind'){r.r=0;r.tg=[...new Set((r.tg||[]).concat([l.kind==='borrow'?'BORROWED':'IN-KIND']))]}}
    return {L:LL,b:bb}}
  const totalOf=list=>{if(!list.length)return B().calc().total;const A=applied(list);return B().calc(A.L,A.b).total};

  // ---------- the money that can move
  function gap(){const b=B().BB(),L=B().LN(),X=B().calc(L);const cap=num(b.setup.cap);let U={};try{U=X_().used()}catch(z){}
    let prot=0,spent=0,mov=0;for(const a in L.A){const t=(X.acc[a]||{}).t||0;if(!t)continue;const used=Math.min(t,U[a]||0);spent+=used;if(tierOf(a)==='Protect')prot+=t-used;else mov+=t-used}
    return {cap,total:X.total,over:cap!=null?r2(X.total-cap):null,prot:r2(prot),spent:r2(spent),mov:r2(mov),cont:X.cont,contPct:X.contPct,X}}

  // ---------- routes: whole paths to the cap, each built by adding the biggest savings first, then taking back what turned out not to be needed
  function build(pool,first,cap){const ch=first.slice();let tot=totalOf(ch);for(const m of pool.filter(m=>!ch.includes(m)).sort((x,y)=>((x.m&&x.m.late)?1:0)-((y.m&&y.m.late)?1:0)||y.save-x.save)){if(tot<=cap+0.004)break;ch.push(m);tot=totalOf(ch)}
    for(const m of ch.slice().sort((x,y)=>x.save-y.save)){if(first.includes(m)||ch.length<2)continue;const t=totalOf(ch.filter(x=>x!==m));if(t<=cap+0.004){ch.splice(ch.indexOf(m),1);tot=t}}return {ch,tot:r2(tot)}}
  function routes(M,base,cap){const lv=M.map(m=>Object.assign(lever(m),{save:m.save,m}));const non=lv.filter(l=>l.kind!=='g');const out=[];
    out.push(Object.assign({name:'Keep the schedule'},build(non,[],cap)));
    const sd=lv.find(l=>l.id==='g:SD');if(sd)out.push(Object.assign({name:'One fewer shoot day'},build(non,[sd],cap)));
    const soft=M.map(m=>{const o=m.opts.find(o=>['borrow','rate','inkind'].includes(o.k)&&(m.tier==='Gives first'||o.k!=='borrow'))||m.opts.find(o=>o.k==='borrow');if(!o)return null;const l=lever(Object.assign({},m,{o}));l.save=r2(base-totalOf([l]));l.m=m;l.ok=o.k;return l}).filter(l=>l&&l.save>0.004);
    if(soft.length)out.push(Object.assign({name:'Borrow and negotiate only'},build(soft,[],cap)));
    return out.filter((r,i,a)=>r.ch.length&&a.findIndex(z=>z.ch.map(c=>c.id+c.kind).sort().join()===r.ch.map(c=>c.id+c.kind).sort().join())===i)}

  // ---------- page
  function html(){X_().addCss();const b=B().BB(),ed=B().canEdit()&&!((b.vers.find(v=>v.id===b.cv)||{}).locked&&false),th=B().theme(),ti=B().tint(th);const G=gap();const cap=G.cap;
    let h=`<div class="bb-bar"><h1 class="bb-h1">Cap Solver</h1>${X_().seg(['Gap','Priorities','Moves','Routes'],tab,'GroveBBCap.tab')}
      <label style="display:inline-flex;gap:6px;align-items:center;margin-left:8px"><span class="bb-lbl">Cap</span><input class="bb-fld" style="width:130px;font-weight:900" data-k="cap.cap" data-money value="${cap!=null?money(cap):''}" placeholder="$0.00" ${ed?'':'disabled'} onchange="GroveBBCap.cap(this.value)"></label></div>`;
    if(cap==null)return h+`<div class="bb-empty">Type a cap to solve for.</div>`;
    if(!(G.over>0)){sel={};if(tab==='Routes')tab='Gap'}
    const base=G.total;const M=moves();M.forEach(m=>{m.save=r2(base-totalOf([lever(m)]))});const chosen=M.filter(m=>sel[m.id]).map(lever);const fund=sel['fund']?num(tgt['fund'])??Math.max(0,r2(totalOf(chosen)-cap)):0;
    const nt=r2(totalOf(chosen));const capN=r2(cap+fund);const left=r2(capN-nt);const cv=b.vers.find(v=>v.id===b.cv)||{};
    h+=`<div class="bb-card bb-stats">${X_().stat('Estimate',money(base))}${X_().stat(G.over>0?'Over cap':'Under cap',money(Math.abs(G.over)),G.over>0?'bad':'')}${chosen.length||fund?X_().stat('Selected',`${chosen.length+(fund?1:0)} · −${money(r2(base-nt+fund))}`)+X_().stat(left>=0?'Lands under':'Still over',money(Math.abs(left)),left<0?'bad':''):''}
      ${G.contPct<CONT_MIN?X_().stat('Contingency',B().pctS(G.contPct),'bad'):''}
      <div class="go" style="display:flex;gap:8px;padding-right:16px">${undo.length&&ed?`<button class="bb-btn" onclick="GroveBBCap.undo()">Undo</button>`:''}<button class="bb-btn" ${chosen.length&&ed?'':'disabled'} onclick="GroveBBCap.scen()">Save as scenario</button><button class="bb-btn o" ${(chosen.length||fund)&&ed?'':'disabled'} onclick="GroveBBCap.apply()">${cv.locked?'Apply as a new version':'Apply'}</button></div></div>`;
    if(tab==='Gap')return h+waitHTML(ed)+gapHTML(G,M,th,ti);if(tab==='Priorities')return h+tierHTML(ed);if(tab==='Routes')return h+routesHTML(M,base,cap,th,ti,ed);
    return h+waitHTML(ed)+(G.over>0?movesHTML(M,G,th,ed):roomHTML(G,th))}
  // what the Schedule has been asked for and hasn't done yet
  function waitHTML(ed){const W=waits(),k=Object.keys(W);if(!k.length)return '';const g=B().G();
    return `<div class="bb-card"><table class="bb-t"><tbody>${k.map(c=>`<tr><td><b>${c==='SD'?'Shoot Days':'Company Moves'}</b> ${+g[c]||0} → ${W[c].to}</td><td style="font-weight:900">Waiting on the Schedule</td><td style="text-align:right">${ed?`<button class="bb-btn s" onclick="GroveBBCap.unask('${c}')">Take Back</button> `:''}<button class="bb-btn s" onclick="GroveShell.tool('sched','Schedule')">Open Schedule</button></td></tr>`).join('')}</tbody></table></div>`}

  function gapHTML(G,M,th,ti){const need=Math.max(0,G.over||0);const mult=G.total&&G.X.ab?G.total/G.X.ab:1;const movT=r2(G.mov*mult);const short=r2(need-movT);const tot=G.spent+G.prot+G.mov||1;
    const seg=(v,c,l)=>v>0?`<div style="flex:${v/tot};background:${c};height:26px" title="${l} ${money(v)}"></div>`:'';
    let h=`<div class="bb-card" style="padding:14px 16px"><div style="display:flex;border:1.5px solid #111">${seg(G.spent,'#111','Spent and Committed')}${seg(G.prot,th,'Protected')}${seg(G.mov,'#bd5103','Can move')}</div>
      <div class="bb-stats" style="border:0;padding:12px 0 0">${X_().stat('Spent and Committed',money(G.spent))}${X_().stat('Protected',money(G.prot))}${X_().stat('Can move',money(G.mov))}${need>0?X_().stat('To find',money(need),'bad'):''}${need>0&&short>0?X_().stat('Cuts alone fall short by',money(short),'bad'):''}</div></div>`;
    const by={};for(const m of M){if(m.save<=0.004)continue;const k=KIND[m.o.k];by[k]=by[k]||{n:0,s:0};by[k].n++;by[k].s=r2(by[k].s+m.save)}
    const rows=['Structure','Source','Negotiate','Trim','Drop'].filter(k=>by[k]).map(k=>`<tr><td style="font-weight:900"><a onclick="GroveBBCap.kind('${k}')">${k}</a></td><td class="n">${by[k].n}</td><td class="n" style="font-weight:900">${money(by[k].s)}</td></tr>`).join('');
    if(need>0)h+=`<div class="bb-card"><table class="bb-t"><thead><tr><th style="background:${th}">Ways to close it</th><th style="background:${th};text-align:right">Moves</th><th style="background:${th};text-align:right">Up to</th></tr></thead><tbody>${rows}<tr><td style="font-weight:900"><a onclick="GroveBBCap.kind('Fund')">Fund</a></td><td class="n">1</td><td class="n" style="font-weight:900">${money(need)}</td></tr></tbody></table></div>`;
    else h+=roomHTML(G,th);
    return h}
  // under the cap: how much can go back, and what was taken out
  function roomHTML(G,th){let h='';{const R=restores();h+=`<div class="bb-card"><table class="bb-t"><thead><tr><th style="background:${th}">Room to Put Back</th><th style="background:${th};text-align:right">${money(-G.over)}</th><th style="background:${th}"></th></tr></thead><tbody>${R.map(r=>`<tr><td><b>${e(r.label)}</b> ${money(r.now)} → ${money(r.was)}</td><td class="n" style="font-weight:900">+${money(r.cost)}</td><td style="text-align:right;width:110px"><button class="bb-btn s" ${r.cost<=-G.over+0.004?'':'disabled'} onclick="GroveBBCap.restore('${r.id}')">Put back</button></td></tr>`).join('')||`<tr><td colspan="3" style="padding:14px 10px;font-weight:700">${G.X.unpriced?`${G.X.unpriced} unpriced`:''}</td></tr>`}</tbody></table></div>`}
    return h}
  function restores(){const b=B().BB(),L=B().LN(),X=B().calc(L);const out=[];for(const id in (b.capdone||{})){const d=b.capdone[id];if(!d||d.was==null)continue;let r=null,a=null;for(const k in L.A){const f=(L.A[k]||[]).find(x=>x.id===id);if(f){r=f;a=k;break}}if(!r)continue;
      const l={id,kind:d.f==='a'?'qty':'back',a,line:id,to:d.was};const cost=r2(totalOf([l])-X.total);if(cost>0.004)out.push({id,label:(B().acctOf(a)||{}).name||a,now:d.f==='a'?r.a:num(r.r),was:d.was,cost,l})}return out}

  function lateLast(L){const out=L.filter(m=>!m.late);for(const m of L.filter(m=>m.late)){let i=-1;out.forEach((z,j)=>{if(z.a===m.a)i=j});if(i<0)out.push(m);else out.splice(i+1,0,m)}return out}
  function movesHTML(M,G,th,ed){const need=Math.max(0,G.over||0);const L=lateLast(M.filter(m=>m.save>0.004&&(kindF==='All'||KIND[m.o.k]===kindF)).sort((a,b)=>b.save-a.save));
    const kinds=['All','Structure','Source','Negotiate','Trim','Fund'];
    const row=m=>{const o=m.o;const u=o.unit?' '+e(o.unit):'';const to=o.to==null?'':`<span style="white-space:nowrap">${o.money?money(o.from):o.from}${u} → <input class="bb-fld" style="width:${o.money?104:56}px;font-weight:900" data-k="mv.${m.id}" value="${o.money?money(o.to):o.to}" ${ed?'':'disabled'} onchange="GroveBBCap.to('${m.id}',this.value)"></span>`;
      return `<tr class="${sel[m.id]?'bb-hl':''}"><td style="width:30px"><input type="checkbox" ${sel[m.id]?'checked':''} ${ed?'':'disabled'} onchange="GroveBBCap.pick('${m.id}',this.checked)" aria-label="Use this move"></td><td><b>${e(m.label)}</b></td>
        <td style="width:230px">${m.opts.length>1?`<select class="bb-sel" style="width:100%" ${ed?'':'disabled'} onchange="GroveBBCap.opt('${m.id}',this.value)">${m.opts.map(x=>`<option value="${x.k}" ${x.k===o.k?'selected':''}>${e(x.label)}</option>`).join('')}</select>`:e(o.label)}</td><td style="width:210px">${to}</td>
        <td style="width:70px;font-weight:900">${m.a}</td><td style="width:90px">${m.tier?`<span class="bb-tier ${tcls(m.tier)}" style="cursor:default">${m.tier.toUpperCase()}</span>`:''}${m.ask?` <span class="bb-mk ask">Ask first</span>`:''}${m.chk?` <span class="bb-mk">${e(m.chk)}</span>`:''}${m.late?` <span class="bb-mk" title="Direct cost of ${e(m.el)}">After the account’s other lines</span>`:''}${m.guard!=null?` <span class="bb-mk">Never below ${money(m.guard)} · ${e(m.el)}</span>`:''}</td><td class="n" style="width:110px;font-weight:900">${money(m.save)}</td>
        <td style="width:74px;text-align:right">${m.line&&ed?`<button class="bb-btn s" title="Leave this one alone" onclick="GroveBBCap.keep('${m.id}')">Keep</button>`:''}</td></tr>`};
    const fundRow=kindF==='All'||kindF==='Fund'?`<tr class="${sel.fund?'bb-hl':''}"><td><input type="checkbox" ${sel.fund?'checked':''} ${ed&&need>0?'':'disabled'} onchange="GroveBBCap.pick('fund',this.checked)" aria-label="Raise the cap"></td><td><b>Cap</b></td><td>Raise the cap</td><td><span style="white-space:nowrap">${money(G.cap)} → <input class="bb-fld" style="width:104px;font-weight:900" data-k="mv.fund" value="${money(r2(G.cap+(num(tgt.fund)??need)))}" ${ed?'':'disabled'} onchange="GroveBBCap.fund(this.value)"></span></td><td></td><td></td><td class="n" style="font-weight:900">${money(num(tgt.fund)??need)}</td><td></td></tr>`:'';
    const kept=Object.keys(B().BB().capkeep||{}).length;
    return `<div style="display:flex;gap:10px;align-items:center;margin:0 0 10px">${X_().seg(kinds,kindF,'GroveBBCap.kind')}${kept&&ed?`<button class="bb-btn s" onclick="GroveBBCap.unkeep()">${kept} kept · show again</button>`:''}</div>
      <div class="bb-card" style="overflow:visible"><table class="bb-t"><thead><tr>${['','Move','How','','Acct','Tier','Saves',''].map((c,i)=>`<th style="background:${th};${i===6?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>${L.map(row).join('')}${fundRow}${!L.length&&!fundRow?`<tr><td colspan="8" style="padding:16px 10px;font-weight:700">Nothing left here.</td></tr>`:''}</tbody></table></div>`}

  function routesHTML(M,base,cap,th,ti,ed){if(base<=cap+0.004)return `<div class="bb-empty">Under the cap.</div>`;const R=routes(M.filter(m=>m.save>0.004),base,cap);
    return `<div style="display:grid;grid-template-columns:repeat(${Math.max(1,R.length)},minmax(0,1fr));gap:14px;align-items:start">${R.map((r,i)=>{const ok=r.tot<=cap+0.004;return `<div class="bb-card"><div style="padding:12px 14px 8px;display:flex;flex-direction:column;gap:4px"><b style="font:600 20px 'EB Garamond',serif">${e(r.name)}</b><span style="font-weight:900">${money(r.tot)} · <span class="${ok?'':'bb-neg'}" style="${ok?'':'color:#b00012'}">${ok?'under by '+money(r2(cap-r.tot)):'short by '+money(r2(r.tot-cap))}</span></span></div>
      <table class="bb-t"><tbody>${r.ch.map(l=>`<tr><td><b>${e(l.m.label)}</b><br>${e((l.m.opts.find(o=>o.k===l.kind)||l.m.o).label)}</td><td class="n" style="font-weight:900;width:96px">${money(l.save)}</td></tr>`).join('')}<tr class="bb-tot"><td style="background:${ti}">${r.ch.length} move${r.ch.length===1?'':'s'}</td><td class="n" style="background:${ti}">${money(r2(base-r.tot))}</td></tr></tbody></table>
      <div style="padding:10px 14px;display:flex;gap:8px"><button class="bb-btn s o" ${ed?'':'disabled'} onclick="GroveBBCap.useRoute(${i})">Use</button><button class="bb-btn s" ${ed?'':'disabled'} onclick="GroveBBCap.useRoute(${i},1)">Save as scenario</button></div></div>`}).join('')||`<div class="bb-empty">Nothing can move yet. Open Priorities.</div>`}</div>`}

  function heldLines(a,L,X,HD){const out=[];for(const r of L.A[a]||[]){if(r.k!=='line')continue;const per=r.pr?(L.A[a]||[]).find(z=>z.id===r.pr):null;const nm=z=>String(z.d||'').trim()&&!/^(shoot|prep|wrap)$/i.test(String(z.d).trim())?String(z.d).trim():(per?per.d+' · '+(z.d||''):(z.d||'Line'));
      const amt=z=>{const q=X.rows[z.id];return q?(q.def?q.s:q.t):0};
      if(HD[r.id])out.push({d:nm(r),t:amt(r),h:HD[r.id]});
      for(const q of r.sub||[]){const h=HD[r.id+'~'+q.id];if(h){let t=null;try{t=(X.rows[r.id]||{}).no?0:B().subAmt(q)}catch(z){}out.push({d:`${r.d} › ${q.d}`,t,h})}}}return out}
  function tierHTML(ed){const L=B().LN(),C=B().chart(),X=B().calc(L);const T={Protect:[],Flex:[],'Gives first':[]};const HD=heldOf();const mk=B().BB().mark||{};
    for(const c in C)for(const a in C[c].acc){if(!(L.A[a]||[]).length)continue;T[tierOf(a)].push([a,fullName(C[c].name,C[c].acc[a].name),(X.acc[a]||{}).t||0])}
    const kd=t=>`<i class="bb-kd ${tcls(t)}"></i>`;
    const card=(a,nm,t,k)=>{const hl=heldLines(a,L,X,HD);const lines=(L.A[a]||[]).filter(r=>r.k==='line');const allHeld=lines.length&&lines.every(r=>{const h=HD[r.id];if(h&&(h.tier==='Protect'||h.tier==='Fixed')&&!h.shared)return true;return r.sub&&r.sub.length&&r.sub.every(q=>{const h2=HD[r.id+'~'+q.id];return h2&&(h2.tier==='Protect'||h2.tier==='Fixed')})});const m=markOf(a);
      return `<div class="bb-acc ${k==='Gives first'?'gf':''}" draggable="${ed}" ondragstart="GroveBBCap.dragT('${a}')"><div class="bb-ah"><b>${e(nm)} <small>${a}</small></b><span>${money(t)}</span></div>
      <div class="bb-am"><span>Mark</span><select aria-label="Mark for ${e(nm)}" ${ed?'':'disabled'} onchange="GroveBBCap.mark('${a}',this.value)"><option value="">None</option><option ${m==='Fixed'?'selected':''}>Fixed</option><option ${m==='Ask first'?'selected':''}>Ask first</option></select>${m?`<span class="bb-mk ${m==='Fixed'?'fx':''}">${e(m)}</span>`:''}${allHeld?'<span>No moves · every line is held</span>':''}</div>
      ${hl.length?`<div class="bb-hl">${hl.map(l=>`<div>${kd(l.h.tier)}<b>${e(l.d)}</b> ${l.t==null?'Unpriced':money(l.t)} · direct cost of <a onclick="GroveBBCap.goEl('${e(l.h.id)}')">${e(l.h.n)}</a> · ${e(l.h.shared&&(l.h.tier==='Protect'||l.h.tier==='Fixed')?(l.h.known!=null?'Never below '+money(l.h.known):'Asks before cutting'):fate(l.h.tier))}${chkTag(l.h)&&l.h.tier!=='Protect'&&l.h.tier!=='Fixed'?` <span class="bb-mk">${e(chkTag(l.h))}</span>`:''}</div>`).join('')}</div>`:''}</div>`};
    const col=k=>`<div class="bb-card" style="flex:1;min-width:240px;padding:12px;display:flex;flex-direction:column;gap:6px;min-height:220px" ondragover="event.preventDefault()" ondrop="GroveBBCap.dropT('${k}')"><div style="display:flex;justify-content:space-between;align-items:center"><span class="bb-tier ${tcls(k)}" style="cursor:default;font-size:11px;padding:1px 8px;margin:0">${k.toUpperCase()}</span>${B().info('col',k)}<b style="margin-left:auto">${money(T[k].reduce((s,x)=>s+x[2],0))}</b></div>
      ${T[k].map(([a,nm,t])=>card(a,nm,t,k)).join('')}</div>`;
    return `<style>.bb-acc{border:1px solid #111;padding:7px 9px;background:#fff;cursor:grab;text-align:left}.bb-acc.gf{border-style:dashed}.bb-ah{display:flex;gap:8px;align-items:baseline}.bb-ah b{flex:1}.bb-ah small{font-size:10.5px}.bb-ah>span{font-weight:900}
      .bb-am{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:5px;font-size:11.5px;font-weight:700}.bb-am select{border:1.5px solid #111;padding:1px 4px;font-weight:900;font-size:11.5px;background:#fff;color:#111}
      .bb-mk.fx{background:#111;color:#fff}.bb-hl{margin-top:6px;border-top:1px solid #d9cfc2;padding-top:5px;display:grid;gap:4px}.bb-hl div{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px}.bb-hl a{font-weight:900;text-decoration:underline;cursor:pointer}
      .bb-kd{display:inline-block;width:12px;height:12px;flex:none;box-sizing:border-box}.bb-kd.Protect{background:#bd5103}.bb-kd.Fixed{background:#111}.bb-kd.Flex{border:3px solid #bd5103}.bb-kd.Givesfirst{border:2px dotted #bd5103}.bb-kd{border:1.5px solid #111}.bb-kd.Protect,.bb-kd.Fixed{border:0}</style>
      <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:stretch">${col('Protect')}${col('Flex')}${col('Gives first')}</div>`}

  const cur=()=>{const M=moves();return M.filter(m=>sel[m.id]).map(lever)};
  function write(L){const have=(()=>{try{return B().schedFacts()}catch(z){return {}}})();
    // the Board already has that few (the number here was typed): it's only the budget's own number
    const own=L.filter(l=>l.kind==='g'&&have[l.g]!=null&&+have[l.g]<=+l.to);const asked=clone(cutRec());
    const st=L.filter(l=>l.kind==='g'&&!own.includes(l));for(const l of st){let who='';try{who=(H().member()||{}).n||''}catch(z){}askSched(l.g,{to:+l.to,from:+l.from,at:Date.now(),by:who})}
    L=L.filter(l=>l.kind!=='g');if(!L.length&&!sel.fund&&!own.length){if(st.length)undo.push({q:asked});B().render2();return}
    const b=B().BB();const cv=b.vers.find(v=>v.id===b.cv);const before=clone(B().LN());const A=applied(L);const fundTo=sel.fund?r2(num(b.setup.cap)+(num(tgt.fund)??Math.max(0,r2(B().calc(A.L,A.b).total-num(b.setup.cap))))):null;
    undo.push({q:st.length?asked:null,v:b.cv,L:before,g:clone(b.g),cap:b.setup.cap,done:clone(b.capdone||{})});if(undo.length>10)undo.shift();
    B().mutBB(bb=>{let id=bb.cv;if(cv&&cv.locked){id='v'+B().nid();bb.vers.push({id,name:(cv.name||'Version')+' · fit to cap',at:Date.now()});bb.cv=id}
      bb.capdone=Object.assign({},bb.capdone||{});for(const l of L){if(l.line)bb.capdone[l.sub?l.id:l.line]={was:l.from,f:l.kind==='qty'||l.kind==='days'?'a':'r',k:l.kind}}
      for(const l of own)bb.g[l.g]=+l.to;if(fundTo!=null)bb.setup.cap=fundTo;H().sensPut('bbl~'+id,'money',A.L)},1)}
  /* on the Schedule page: the card that asks for it. Shoot days: which day to cut (its scenes go to the boneyard, as Delete This Day
     does); company moves: taken out on the Board. It's gone once the Board has done it, or she keeps them */
  function schedCard(){const q=cutRec();const h=H();if(!h||!Object.keys(q).length||!window.GroveChange||(typeof SCN!=='undefined'&&SCN))return '';const f=B()&&B().schedFacts?B().schedFacts():{};const ed=h.canEdit(['sched']);let out='';
    for(const k of ['SD','MOVE']){const w=q[k];if(!w||f[k]==null)continue;
      // done on the Board: the ask is over, so adding a day later doesn't bring it back
      if(+f[k]<=+w.to){if(ed){const go=()=>askSched(k,null);setTimeout(()=>{if(cutRec()[k])h.quiet?h.quiet(go):go()},0)}continue}const n=+f[k]-+w.to;
      const o={src:'CAP SOLVER · '+(k==='SD'?'SHOOT DAYS':'COMPANY MOVES'),who:[w.by?GroveChange.short(w.by).toUpperCase():'',w.at?GroveChange.when(w.at).toUpperCase():''].filter(Boolean).join(', '),title:k==='SD'?(n===1?'Cut One Shoot Day':`Cut ${n} Shoot Days`):'Take Out The Company Moves',btns:[]};
      if(k==='SD'){const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b);const L={};try{const E=dayE();for(const d of ks)L[d]=((E.L[d]||{}).rows||[]).filter(r=>r.t==='STRIP').map(r=>r.sc)}catch(z){}
        o.rows=[['',[`<select class="bb-fld" id="capCut" aria-label="Day to cut" ${ed?'':'disabled'} style="font:inherit;border:1.5px solid #111;padding:6px 8px;width:100%;box-sizing:border-box;max-width:440px"><option value="">Which Day?</option>${ks.map(d=>`<option value="${d}">Day ${d}${DAYS[d].iso?' · '+e(new Date(DAYS[d].iso+'T12:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})):''}${(L[d]||[]).length?' · Sc '+e(L[d].join(', ')):' · No Scenes'}</option>`).join('')}</select>`]]];
        o.btns=[{l:'Cut This Day',p:1,on:'GroveBBCap.cutDay()',dis:!ed},{l:'Keep Every Day',on:"GroveBBCap.unask('SD')",dis:!ed}]}
      else o.btns=[{l:'Keep Them',on:"GroveBBCap.unask('MOVE')",dis:!ed}];
      out+=GroveChange.card(o)}
    return out}
  const api={schedCard,waits,cutDay(){const s=document.getElementById('capCut');if(!s||!s.value){if(s)s.focus();return}const d=s.value,w=cutRec().SD;let n=0;try{n=+B().schedFacts().SD}catch(z){}if(w&&n-1<=+w.to)askSched('SD',null);delDay(d)},unask(k){askSched(k,null);if(typeof render==='function')render();B().render2()},levers,moves,tierOf,markOf,html,applied,
    lev(v){GroveBBAn.setAN('lev',v)},capRule(v){GroveBBAn.setAN('cap',v)},ratio(){},
    tab(t){tab=t;B().render2()},kind(k){kindF=k;tab='Moves';B().render2()},
    applyList(L){if(!L.length)return;write(L)},
    cap(v){B().mutBB(b=>{const n=num(v);if(String(v).trim()===''){delete b.setup.cap;return}if(n==null)return false;b.setup.cap=n},1)},
    pick(id,on){if(on)sel[id]=1;else delete sel[id];B().render2()},
    opt(id,k){opt[id]=k;B().render2()},
    to(id,v){const n=num(v);if(n==null)return;const m=moves().find(x=>x.id===id);if(!m)return;tgt[id+':'+m.o.k]=n;sel[id]=1;B().render2()},
    fund(v){const n=num(v);const c=num(B().BB().setup.cap);if(n==null||c==null)return;tgt.fund=Math.max(0,r2(n-c));sel.fund=1;B().render2()},
    keep(id){delete sel[id];B().mutBB(b=>{b.capkeep=Object.assign({},b.capkeep||{},{[id]:1})},1)},unkeep(){B().mutBB(b=>{b.capkeep={}},1)},
    dragT(a){dragA=a},dropT(k){if(!dragA)return;const a=dragA;dragA=null;sel={};B().mutBB(b=>{b.tier=Object.assign({},b.tier||{},{[a]:k})},1)},
    mark(a,v){B().mutBB(b=>{b.mark=Object.assign({},b.mark||{});b.mark[a]=v||''},1)},
    goEl(id){GroveShell.tool('hat');setTimeout(()=>{if(window.GroveHat)GroveHat.goEl(id)},400)},
    tier(a){B().mutBB(b=>{const o=['Protect','Flex','Gives first'];b.tier=b.tier||{};b.tier[a]=o[(o.indexOf(tierOf(a))+1)%3]},1);sel={}},
    scen(L0,nm){const L=L0||cur();if(!L.length)return;if(!nm){B().ask('Name this scenario','Under cap '+((B().BB().scen||[]).length+1),n=>GroveBBCap.scen(L,n));return}
      B().mutBB(b=>{b.scen=(b.scen||[]).concat([{id:B().nid(),name:nm.slice(0,60),at:Date.now(),v:b.cv,levers:L.map(l=>({id:l.id,kind:l.kind,a:l.a,line:l.line||null,sub:l.sub||null,g:l.g||null,from:l.from??null,to:l.to??null,label:l.label}))}])},1);toast('Scenario saved')},
    apply(){const L=cur();if(!L.length&&!sel.fund)return;write(L);sel={};tgt={};opt={};toast('Applied')},
    undo(){const u=undo.pop();if(!u)return;if(u.q)H().put('capcut',{t:'capcut',ar:'sched',w:['sched','seq','budget'],d:{q:u.q}});if(!u.v){B().render2();return}B().mutBB(b=>{b.g=u.g;if(u.cap==null)delete b.setup.cap;else b.setup.cap=u.cap;b.capdone=u.done;if(b.vers.find(v=>v.id===u.v))b.cv=u.v;H().sensPut('bbl~'+u.v,'money',u.L)},1)},
    restore(id){const r=restores().find(x=>x.id===id);if(!r)return;write([r.l]);B().mutBB(b=>{if(b.capdone)delete b.capdone[id]},1)},
    useRoute(i,save){const G=gap();const M=moves();M.forEach(m=>{m.save=r2(G.total-totalOf([lever(m)]))});const R=routes(M.filter(m=>m.save>0.004),G.total,G.cap)[i];if(!R)return;
      if(save){api.scen(R.ch.map(l=>{const o=Object.assign({},l);delete o.m;return o}));return}sel={};opt={};for(const l of R.ch){sel[l.id]=1;if(l.m.opts.length>1)opt[l.id]=l.kind}tab='Moves';kindF='All';B().render2()}};
  if(window.GroveGo&&GroveGo.view)GroveGo.view('budget','bbcap',()=>({tab,kindF}),o=>{({tab=tab,kindF=kindF}=o)});
  window.GroveBBCap=api;
})();
