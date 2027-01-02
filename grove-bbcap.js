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
   Start From a Cap (bb.an.cap; BD19, Dec 31): Waterfall (the default: Gives first down to its Low first, then Flex) · Even (every
   Allow line by size, whichever its tier) · Ratio (bb.an.ratio, Gives first : Flex: at 3:1 a Gives first dollar gives three times what
   a Flex dollar does). Protect never gives. In all three a department keeps to its own share (BD18).
   What a dollar off a line takes off the total is worked out line by line (muOf): its fringes, contingency, and every charge that counts it.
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
  let tab='Gap',sel={},opt={},tgt={},kindF='All',undo=[],dragA=null,pressA=null;
  const KIND={g:'Structure',days:'Source',borrow:'Source',inkind:'Source',rent:'Source',rate:'Negotiate',allow:'Trim',qty:'Trim',drop:'Drop',cap:'Fund',back:'Restore'};

  // ---------- what could change. One row per line, with the ways it could change (options); a saving is always a full recalculation.
  function floorOf(L){let rng={};try{rng=GroveBBAn.ranges(B().BB().cv).acc}catch(z){}return (a,R)=>{const o=rng[a];if(!o)return 0;return Math.max(0,o.lo-Math.max(0,o.li-R))}}
  // a dollar off a line comes off the total with its contingency and every charge that counts that line (one that leaves out the line's tags doesn't)
  const muOf=X=>{const m=1+(X.contPct+X.cc.reduce((t,z)=>t+(z.flat?0:z.pct),0))/100,ex=X.cc.filter(z=>z.ex&&z.ex.length);
    return R=>ex.length&&R&&R.tags?m-ex.reduce((t,z)=>t+(R.tags.some(q=>z.ex.includes(q))?z.pct:0),0)/100:m};
  // the ratio as typed: 3:1, 3 to 1, 3/1 or 3 (= 3:1). null when it isn't one
  const ratioOf=v=>{const m=String(v??'').trim().match(/^(\d+(?:\.\d+)?)(?:\s*(?::|\/|to)\s*(\d+(?:\.\d+)?))?$/i);if(!m)return null;const g=+m[1],f=m[2]==null?1:+m[2];return g+f>0?[g,f]:null};
  const an=()=>{const o=(B().BB().an)||{};return {rule:['waterfall','even','ratio'].includes(o.cap)?o.cap:'waterfall',ratio:ratioOf(o.ratio)?o.ratio:'2:1'}};
  // BD18: {line id: what it would come down to}. over is what the total is over by. Each department's share is worked out by size (and by
  // the ratio), and stays in the department
  function allowCuts(L,X,over,keep,done,HD,fl){const D={};let all=0;const mu=muOf(X),A=an(),rt=ratioOf(A.ratio);for(const a in L.A){const LK=lockA(a),t0=tierOf(a);const c=String(Math.floor(+a/100)*100);
      for(const r of L.A[a]){const R=num(r.r);if(r.k!=='line'||r.u!=='Allow'||!(R>0)||(r.sub&&r.sub.length)||keep[r.id]||done[r.id])continue;const z=X.rows[r.id];if(!z||z.def||!(z.t>0))continue;const hd=HD[r.id],lock=hd&&(hd.tier==='Protect'||hd.tier==='Fixed');if(lock&&!hd.shared)continue;if(LK&&!own1(hd))continue;const t=own1(hd)?hd.tier:t0;
        const f=Math.min(R,Math.max(fl(a,R),lock&&hd.known!=null?hd.known:0)),first=t==='Gives first',m=z.t/R*mu(z),w=A.rule==='ratio'?rt[first?0:1]:1;(D[c]=D[c]||[]).push({id:r.id,R,m,w,room:w>0?R-f:0,first,cut:0});all+=w*R*m}}
    const out={};if(!(over>0)||!all)return out;
    for(const c in D){let need=over*D[c].reduce((s,x)=>s+x.w*x.R*x.m,0)/all;for(const step of A.rule==='waterfall'?[true,false]:[null]){let P=D[c].filter(x=>(step===null||x.first===step)&&x.room>0.005);
        while(need>0.005&&P.length){const sz=P.reduce((s,x)=>s+x.w*x.R*x.m,0);let took=0;for(const x of P){const v=Math.min(x.room-x.cut,need*x.w*x.R/sz);x.cut+=v;took+=v*x.m}need-=took;P=P.filter(x=>x.room-x.cut>0.005);if(took<0.005)break}}
      for(const x of D[c])out[x.id]=x.cut||0}
    return out}
  // BD3: a Structure move is the Schedule's to make. What was asked waits in this record (capcut) until the Board has done it
  const cutRec=()=>{const h=H();const r=h&&h.get('capcut');return (r&&r.d&&r.d.q)||{}};
  const waits=()=>{const q=cutRec(),o={};let f={};try{f=B().schedFacts()}catch(z){}for(const k in q)if(q[k]&&f[k]!=null&&+f[k]>+q[k].to)o[k]=q[k];return o};
  function askSched(k,o){const h=H();if(!h)return;const q=clone(cutRec());if(o)q[k]=o;else delete q[k];h.put('capcut',{t:'capcut',ar:'sched',w:['sched','seq','budget'],d:{q}})}
  // worked out once for what is picked and typed now
  const movesK=GroveCache.task(()=>moves0()),moves=()=>movesK(JSON.stringify([opt,tgt]));
  function moves0(){const b=B().BB(),L=B().LN(),X=B().calc(L),g=B().G();const out=[];const keep=b.capkeep||{},done=b.capdone||{};const fl=floorOf(L);const cap=num(b.setup.cap);
    const over=cap!=null?Math.max(0,X.total-cap):0;
    const CH=B().chart();const HD=heldOf();const allowTo=allowCuts(L,X,over,keep,done,HD,fl);const WT=waits();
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
    for(const l of list){if(l.kind==='g'){bb.g[l.g]=l.to;continue}if(l.kind==='off'){const s=new Set(bb.off||[]);l.to?s.add(l.g):s.delete(l.g);bb.off=[...s];continue}if(l.kind==='cap'){bb.setup.cap=l.to;continue}const rows=LL.A[l.a]||[];const i=rows.findIndex(r=>r.id===l.line);if(i<0)continue;let r=rows[i];
      if(l.sub){const P=r;const q=(P.sub||[]).find(z=>z.id===l.sub);if(!q)continue;if(l.kind==='drop'||l.kind==='rent'){P.sub=P.sub.filter(z=>z.id!==l.sub);if(!P.sub.length)rows.splice(i,1);if(l.kind==='rent'&&RENT[l.a])(LL.A[RENT[l.a]]=LL.A[RENT[l.a]]||[]).push({id:B().nid(),k:'line',d:q.d,a:q.a,u:q.u,x:q.x,r:l.to,tg:['RENTAL']});continue}r=q}
      if(l.kind==='rent'){r.r=l.to;r.tg=[...new Set((r.tg||[]).concat(['RENTAL']))];if(RENT[l.a]){rows.splice(i,1);(LL.A[RENT[l.a]]=LL.A[RENT[l.a]]||[]).push(r)}continue}
      if(l.kind==='drop')rows.splice(i,1);else if(l.kind==='allow'||l.kind==='rate'||l.kind==='back')r.r=l.to;else if(l.kind==='qty'||l.kind==='days')r.a=l.to;
      else if(l.kind==='borrow'||l.kind==='inkind'){r.r=0;r.tg=[...new Set((r.tg||[]).concat([l.kind==='borrow'?'BORROWED':'IN-KIND']))]}}
    return {L:LL,b:bb}}
  const totalOf=list=>{if(!list.length)return B().calc().total;const A=applied(list);return B().calc(A.L,A.b).total};

  // ---------- the money that can move
  function gap(){const b=B().BB(),L=B().LN(),X=B().calc(L);const cap=num(b.setup.cap);let U={};try{U=X_().used()}catch(z){}
    let prot=0,spent=0,mov=0,movT=0;const mu=muOf(X);for(const a in L.A){const t=(X.acc[a]||{}).t||0;if(!t)continue;const used=Math.min(t,U[a]||0);spent+=used;if(tierOf(a)==='Protect')prot+=t-used;else{mov+=t-used;const rs=L.A[a].map(r=>X.rows[r.id]).filter(z=>z&&z.t);movT+=(t-used)*(rs.length?rs.reduce((q,z)=>q+z.t*mu(z),0)/t:1)}}
    return {cap,total:X.total,over:cap!=null?r2(X.total-cap):null,prot:r2(prot),spent:r2(spent),mov:r2(mov),movT:r2(movT),cont:X.cont,contPct:X.contPct,X}}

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
  const SMALL=/^(a|an|the|of|by|to|and|or|in|on|for|from|at|with)$/i;
  const tc=t=>String(t||'').split(' ').map((w,i)=>i&&SMALL.test(w)?w.toLowerCase():w.charAt(0).toUpperCase()+w.slice(1)).join(' ');
  // a priority as a small mark, named on hover (rec 78)
  const tmk=t=>t?`<span class="bb-ico bu-tm ${String(t).split(' ')[0]}" tabindex="-1" aria-label="${tc(t)}"><i>${t[0]}</i><span class="tip">${tc(t)}</span></span>`:'';
  const nmOf=m=>m.a?m.label:tc(m.label);const val=(o,v)=>o.money?money(v):String(v);
  const wideNow=()=>window.innerWidth>700;
  // where the picks stand: the moves with what each saves, the total they'd leave and the cap it's held against
  let SV={k:null,o:{}};// what each move saves, kept until anything changes: ticking one needn't work the rest out again
  function state(){const G=gap(),base=G.total,cap=G.cap;if(!(G.over>0)){sel={};if(tab==='Routes')tab='Gap'}
    const M=cap==null?[]:moves();const sk=GroveCache.gen+JSON.stringify([B().BB().cv,opt,tgt]);if(SV.k!==sk)SV={k:sk,o:{}};M.forEach(m=>{m.save=SV.o[m.id]??(SV.o[m.id]=r2(base-totalOf([lever(m)])))});for(const k in sel)if(k!=='fund'&&!M.some(m=>m.id===k))delete sel[k];
    const chosen=M.filter(m=>sel[m.id]).map(lever),nt=r2(totalOf(chosen));const fund=sel.fund?num(tgt.fund)??Math.max(0,r2(nt-cap)):0;const capN=cap==null?null:r2(cap+fund);
    return {G,M,chosen,nt,fund,capN,left:cap==null?null:r2(capN-nt),n:chosen.length+(fund?1:0)}}
  // rec 78: one meter. The estimate against the cap; what is picked comes off its end
  function meterHTML(Z){const {G,nt,capN,left,n}=Z;const mx=Math.max(G.total,capN)*1.04||1,w=v=>(Math.max(0,v)/mx*100).toFixed(2)+'%';const ov=-left;
    return `<div class="bu-meter"><div class="hd"><b>${ov>0.004?'Over by '+money(ov):'Room to Put Back '+money(left)}</b>${n?`<span class="gz-tag nc">${n} Picked · ${money(r2(G.total-nt+Z.fund))}</span>`:''}</div>
      <div class="bar" role="img" aria-label="Estimate ${money(nt)}, cap ${money(capN)}"><i style="left:0;width:${w(Math.min(nt,capN))}"></i>${ov>0.004?`<i class="ov" style="left:${w(capN)};width:${w(ov)}"></i>`:''}${G.total-nt>0.004?`<i class="pk" style="left:${w(nt)};width:${w(G.total-nt)}"></i>`:''}<span class="cp" style="left:${w(capN)}"></span></div>
      <div class="lb"><span>Estimate ${money(G.total)}</span>${G.total-nt>0.004?`<span>With Picks ${money(nt)}</span>`:''}<span class="bu-cl">Cap ${money(capN)}</span></div></div>`}
  const capField=(ed,cap)=>`<div><span class="bb-lbl">Cap</span><input class="bb-fld bu-capf" data-k="cap.cap" data-money inputmode="decimal" aria-label="Cap" value="${cap!=null?money(cap):''}" placeholder="$0.00" ${ed?'':'disabled'} onchange="GroveBBCap.cap(this.value)" onkeydown="if(event.key==='Enter')this.blur()"></div>`;
  const swH=(L,cur,fn,k,lab)=>`<span class="gz-sw" role="group" aria-label="${lab}">${L.map(([v,l])=>`<button type="button" data-k="${k}.${v}" aria-pressed="${v===cur}" class="${v===cur?'on':''}" onclick="${fn}('${v}')">${l}</button>`).join('')}</span>`;
  function html(){const b=B().BB(),ed=B().canEdit();const Z=state(),{G,M,chosen,fund}=Z,cap=G.cap,fig=B().fig;const cv=b.vers.find(v=>v.id===b.cv)||{};
    if(cap==null)return `<div class="bb-stats bu-figs">${capField(ed,cap)}${fig('Estimate',money(G.total))}</div>`;
    const A=an(),over=G.over>0;
    let h=`<div class="bb-stats bu-figs bu-capr">${capField(ed,cap)}${over?`<div class="sf"><span class="bb-lbl">Start From a Cap</span><span class="bu-ro">${ed?swH([['waterfall','Waterfall'],['even','Even'],['ratio','Ratio']],A.rule,'GroveBBCap.capRule','cr','Start From a Cap'):`<b>${tc(A.rule)}</b>`}${A.rule==='ratio'?`<label>Gives First : Flex<input class="bb-fld" data-k="cap.ratio" aria-label="Gives First to Flex" value="${e(ratioOf(A.ratio).join(' : '))}" ${ed?'':'disabled'} onchange="GroveBBCap.ratio(this.value)" onkeydown="if(event.key==='Enter')this.blur()"></label>`:''}</span></div>`:''}
      ${fig('Estimate',money(G.total))}${fig(over?'Over Cap':'Room to Put Back',money(Math.abs(G.over)),over?'bad':'ok')}${G.contPct<CONT_MIN?fig('Contingency',B().pctS(G.contPct),'bad'):''}
      ${over||undo.length?`<div class="go"><span class="bu-ro">${undo.length&&ed?`<button class="bb-btn" data-k="cap.undo" onclick="GroveBBCap.undo()">Undo</button>`:''}${over?`<button class="bb-btn" data-k="cap.scen" ${chosen.length&&ed?'':'disabled'} onclick="GroveBBCap.scen()">Save as Scenario</button><button class="bb-btn ${(chosen.length||fund)&&ed?'o':''}" data-k="cap.apply" ${(chosen.length||fund)&&ed?'':'disabled'} onclick="GroveBBCap.apply()">${cv.locked?'Apply as a New Version':'Apply'}</button>`:''}</span></div>`:''}</div>${meterHTML(Z)}`;
    const T=[['Gap','Gap'],['Priorities','Priorities'],['Moves','Moves']].concat(over?[['Routes','Routes']]:[]);if(!T.some(t=>t[0]===tab))tab='Gap';
    h+=`<div class="bu-cst">${swH(T,tab,'GroveBBCap.tab','cs','Cap Solver')}</div>`;
    if(tab==='Priorities')return h+tierHTML(ed);if(tab==='Routes')return h+routesHTML(M,G.total,cap,ed);
    return h+waitHTML(ed)+(tab==='Gap'?gapHTML(G,M,Z):over?movesHTML(M,G,ed):roomHTML(G))}
  // what the Schedule has been asked for and hasn't done yet
  function waitHTML(ed){const W=waits(),k=Object.keys(W);if(!k.length)return '';const g=B().G();
    return `<div class="bb-card bu-sht bu-wait">${k.map(c=>`<div><b>${c==='SD'?'Shoot Days':'Company Moves'}</b><span>${+g[c]||0} → ${W[c].to}</span><span class="gz-tag a">Waiting on the Schedule</span><span class="r">${ed?`<button class="bb-btn s" data-k="un.${c}" onclick="GroveBBCap.unask('${c}')">Take Back</button>`:''}<button class="bb-btn s" onclick="GroveShell.tool('sched','Schedule')">Open Schedule</button></span></div>`).join('')}</div>`}

  function gapHTML(G,M,Z){const need=Math.max(0,G.over||0),find=Math.max(0,-Z.left),short=r2(need-G.movT),fig=B().fig;
    let h=`<div class="bb-stats bu-figs">${fig('Spent and Committed',money(G.spent))}${fig('Protected',money(G.prot))}${fig('Can Move',money(G.mov))}${need>0?fig('To Find',money(find),find>0?'bad':'ok'):''}${need>0&&short>0?fig('Cuts Alone Fall Short By',money(short),'bad'):''}</div>`;
    if(!(need>0))return h+roomHTML(G);
    const by={};for(const m of M){if(m.save<=0.004)continue;const k=KIND[m.o.k];by[k]=by[k]||{n:0,s:0};by[k].n++;by[k].s=r2(by[k].s+m.save)}by.Fund={n:1,s:need};
    return h+`<div class="bb-card bu-sht"><div class="bu-sh"><h3>Ways to Close It</h3></div><table class="bb-t"><thead><tr><th>Way</th><th class="n w2">Moves</th><th class="n w4">Up To</th></tr></thead><tbody>${['Structure','Source','Negotiate','Trim','Drop','Fund'].filter(k=>by[k]).map(k=>`<tr class="bu-go" tabindex="0" data-k="way.${k}" onclick="GroveBBCap.kind('${k}')" onkeydown="if(event.key==='Enter'){event.stopPropagation();GroveBBCap.kind('${k}')}"><td><a class="nm"><b>${k}</b></a></td><td class="n">${by[k].n}</td><td class="n"><b>${money(by[k].s)}</b></td></tr>`).join('')}</tbody></table></div>`}
  // under the cap: how much can go back, and what was taken out
  function roomHTML(G,bare){const R=restores(),ed=B().canEdit();const row=r=>`<div class="rw"><span class="t"><b>${e(r.label)}</b><span>${r.f==='a'?r.now:money(r.now)} → ${r.f==='a'?r.was:money(r.was)}</span></span><b>+${money(r.cost)}</b><button class="bb-btn s" data-k="pb.${r.id}" ${ed&&r.cost<=-G.over+0.004?'':'disabled'} onclick="GroveBBCap.restore('${r.id}')">Put Back</button></div>`;
    if(bare)return R.map(row).join('');if(!R.length)return '';
    return `<div class="bb-card bu-sht bu-room"><div class="bu-sh"><h3>What Was Taken Out</h3><span class="ct">${R.length}</span></div>${R.map(row).join('')}</div>`}
  const lbl=(a,r)=>{const ac=B().acctOf(a);if(!ac)return String(a);const n=fullName((B().chart()[ac.cat]||{}).name,ac.name),d=String(r.d||'').trim();return d&&d.toLowerCase()!==String(ac.name).toLowerCase()&&!/^allowance$/i.test(d)?`${n} · ${d}`:n};
  function restores(){const b=B().BB(),L=B().LN(),X=B().calc(L);const out=[];for(const id in (b.capdone||{})){const d=b.capdone[id];if(!d||d.was==null)continue;let r=null,a=null;for(const k in L.A){const f=(L.A[k]||[]).find(x=>x.id===id);if(f){r=f;a=k;break}}if(!r)continue;
      const l={id,kind:d.f==='a'?'qty':'back',a,line:id,to:d.was};const cost=r2(totalOf([l])-X.total);if(cost>0.004)out.push({id,f:d.f,label:lbl(a,r),now:d.f==='a'?r.a:num(r.r),was:d.was,cost,l})}return out}

  function lateLast(L){const out=L.filter(m=>!m.late);for(const m of L.filter(m=>m.late)){let i=-1;out.forEach((z,j)=>{if(z.a===m.a)i=j});if(i<0)out.push(m);else out.splice(i+1,0,m)}return out}
  const sorted=(M,k)=>lateLast(M.filter(m=>m.save>0.004&&(k==='All'||KIND[m.o.k]===k)).sort((a,b)=>b.save-a.save));
  const notes=m=>`${m.ask?'<span class="gz-tag a">Ask First</span>':''}${m.chk?`<span class="gz-tag a">${e(tc(m.chk))}</span>`:''}${m.late?`<span class="gz-tag l" title="Direct cost of ${e(m.el)}">After the Account’s Other Lines</span>`:''}${m.guard!=null?`<span class="gz-tag l">Never Below ${money(m.guard)} · ${e(m.el)}</span>`:''}`;
  function movesHTML(M,G,ed){const need=Math.max(0,G.over||0);const L=sorted(M,kindF),kinds=['All','Structure','Source','Negotiate','Trim'].concat(M.some(m=>m.save>0.004&&m.o.k==='drop')||kindF==='Drop'?['Drop']:[],['Fund']);
    const row=m=>{const o=m.o,on=!!sel[m.id];
      return `<tr class="${on?'pk':''}" tabindex="0" data-mv="${e(m.id)}" data-k="mr.${e(m.id)}"><td class="k"><input type="checkbox" data-k="pk.${e(m.id)}" ${on?'checked':''} ${ed?'':'disabled'} onchange="GroveBBCap.pick('${m.id}',this.checked)" aria-label="Pick ${e(nmOf(m))}"></td><td class="t"><b>${e(nmOf(m))}</b>${(x=>x?`<span class="nt">${x}</span>`:'')(notes(m))}</td>
        <td data-l="How">${m.opts.length>1?`<select class="bb-fld" data-k="hw.${e(m.id)}" aria-label="How" ${ed?'':'disabled'} onchange="GroveBBCap.opt('${m.id}',this.value)">${m.opts.map(x=>`<option value="${x.k}" ${x.k===o.k?'selected':''}>${e(tc(x.label))}</option>`).join('')}</select>`:e(tc(o.label))}</td>
        <td data-l="Change">${o.to==null?'':`<span class="chg"><span>${val(o,o.from)}${o.unit?' '+e(tc(o.unit)):''} →</span><input class="bb-fld" data-k="mv.${e(m.id)}" aria-label="New amount" ${o.money?'data-money':''} value="${val(o,o.to)}" ${ed?'':'disabled'} onchange="GroveBBCap.to('${m.id}',this.value)"></span>`}</td>
        <td class="ac" data-l="Acct">${m.a}</td><td class="pr">${tmk(m.tier)}</td><td class="n" data-l="Saves"><b>${money(m.save)}</b></td>
        <td class="kp">${m.line&&ed?`<button class="bu-lk" data-k="kp.${e(m.id)}" onclick="GroveBBCap.keep('${m.id}')">Keep</button>`:''}</td></tr>`};
    const fv=num(tgt.fund)??need;const fundRow=kindF==='All'||kindF==='Fund'?`<tr class="${sel.fund?'pk':''}" tabindex="0" data-mv="fund" data-k="mr.fund"><td class="k"><input type="checkbox" data-k="pk.fund" ${sel.fund?'checked':''} ${ed&&need>0?'':'disabled'} onchange="GroveBBCap.pick('fund',this.checked)" aria-label="Pick Raise the Cap"></td><td class="t"><b>Cap</b></td><td data-l="How">Raise the Cap</td><td data-l="Change"><span class="chg"><span>${money(G.cap)} →</span><input class="bb-fld" data-k="mv.fund" data-money aria-label="New cap" value="${money(r2(G.cap+fv))}" ${ed?'':'disabled'} onchange="GroveBBCap.fund(this.value)"></span></td><td class="ac"></td><td class="pr"></td><td class="n" data-l="Adds"><b>${money(fv)}</b></td><td class="kp"></td></tr>`:'';
    return `<div class="bu-cst">${swH(kinds.map(k=>[k,k]),kindF,'GroveBBCap.kind','mk','Kind of Move')}${keptBtn(ed)}</div>
      <div class="bb-card bu-sht"><table class="bb-t bu-mvs"><thead><tr><th class="k"></th><th>Move</th><th class="hw">How</th><th class="cg">Change</th><th class="ac">Acct</th><th class="pr"></th><th class="n sv">Saves</th><th class="kp"></th></tr></thead><tbody>${L.map(row).join('')}${fundRow}${!L.length&&!fundRow?`<tr><td colspan="8" class="none"><b>Nothing Left Here</b></td></tr>`:''}</tbody></table></div>`}
  const keptBtn=ed=>{const n=Object.keys(B().BB().capkeep||{}).length;return n&&ed?`<button class="bb-btn s" data-k="unkeep" onclick="GroveBBCap.unkeep()">${n} Kept Out · Bring Back</button>`:''};

  // the Cap Solver docked beside the Budget (Solve For Cap): the same meter, picks and Apply
  function dock(){const Z=state(),{G,M,chosen,fund}=Z,ed=B().canEdit(),cv=B().BB().vers.find(v=>v.id===B().BB().cv)||{};const over=G.over>0,go=(chosen.length||fund)&&ed;
    const row=(id,t,s,mk,nt,sv)=>`<div class="mv ${sel[id]?'pk':''}" tabindex="0" data-mv="${e(id)}" data-k="mr.${e(id)}"><input type="checkbox" data-k="pk.${e(id)}" aria-label="Pick ${e(t)}" ${sel[id]?'checked':''} ${ed?'':'disabled'} onchange="GroveBBCap.pick('${id}',this.checked)"><span class="t"><b>${e(t)}</b><span>${s}</span>${nt?`<span class="nt">${nt}</span>`:''}</span>${mk}<b class="n">${money(sv)}</b></div>`;
    const body=G.cap==null?`<div class="bu-pb"><label class="bu-f"><span>Cap</span><input class="bb-fld" data-k="cap.cap" data-money inputmode="decimal" placeholder="$0.00" ${ed?'':'disabled'} onchange="GroveBBCap.cap(this.value)" onkeydown="if(event.key==='Enter')this.blur()"></label></div>`
      :`${meterHTML(Z)}<div class="mvl">${over?sorted(M,'All').map(m=>row(m.id,nmOf(m),`${e(tc(m.o.label))}${m.o.to==null?'':` · <i>${val(m.o,m.o.from)} → ${val(m.o,m.o.to)}</i>`}`,tmk(m.tier),notes(m),m.save)).join('')+row('fund','Cap',`Raise the Cap · <i>${money(G.cap)} → ${money(r2(G.cap+(num(tgt.fund)??G.over)))}</i>`,'','',num(tgt.fund)??G.over):`<div class="bu-room">${roomHTML(G,1)}</div>`}</div>`;
    return `<div class="bu-dk"><div class="bu-ph"><div><h2>Solve for Cap</h2><span>${e(cv.name||'')}${cv.locked?' · Locked':''}</span></div><button type="button" class="x" aria-label="Close" data-k="dk.x" onclick="GroveBB.solve()">✕</button></div>${body}
      <div class="bu-pf"><button class="bb-btn s" data-k="dk.open" onclick="GroveBB.solve(1)">Open Cap Solver</button>${G.cap!=null&&over?`${keptBtn(ed)}<span style="flex:1"></span><button class="bb-btn s ${go?'o':''}" data-k="dk.apply" ${go?'':'disabled'} onclick="GroveBBCap.apply()">${cv.locked?'Apply as a New Version':'Apply'}</button>`:''}</div></div>`}

  function routesHTML(M,base,cap,ed){const R=routes(M.filter(m=>m.save>0.004),base,cap);const NM={'Keep the schedule':'Keep the Schedule','One fewer shoot day':'One Fewer Shoot Day','Borrow and negotiate only':'Borrow and Negotiate Only'};
    return `<div class="bu-routes">${R.map((r,i)=>{const ok=r.tot<=cap+0.004;return `<div class="bb-card bu-sht"><div class="bu-sh"><h3>${NM[r.name]||e(r.name)}</h3><span class="r"><b>${money(r.tot)}</b><span class="gz-tag ${ok?'ok':'r'}">${ok?'Under by '+money(r2(cap-r.tot)):'Short by '+money(r2(r.tot-cap))}</span></span></div>
      ${r.ch.map(l=>`<div class="rm"><span><b>${e(nmOf(l.m))}</b><span>${e(tc((l.m.opts.find(o=>o.k===l.kind)||l.m.o).label))}</span></span><b>${money(l.save)}</b></div>`).join('')}
      <div class="rf"><span>${r.ch.length} Move${r.ch.length===1?'':'s'} · <b>${money(r2(base-r.tot))}</b></span><button class="bb-btn s k" data-k="ru.${i}" ${ed?'':'disabled'} onclick="GroveBBCap.useRoute(${i})">Use</button><button class="bb-btn s" data-k="rs.${i}" ${ed?'':'disabled'} onclick="GroveBBCap.useRoute(${i},1)">Save as Scenario</button></div></div>`}).join('')||`<div class="bu-big">Nothing Can Move Yet</div>`}</div>`}

  function heldLines(a,L,X,HD){const out=[];for(const r of L.A[a]||[]){if(r.k!=='line')continue;const per=r.pr?(L.A[a]||[]).find(z=>z.id===r.pr):null;const nm=z=>String(z.d||'').trim()&&!/^(shoot|prep|wrap)$/i.test(String(z.d).trim())?String(z.d).trim():(per?per.d+' · '+(z.d||''):(z.d||'Line'));
      const amt=z=>{const q=X.rows[z.id];return q?(q.def?q.s:q.t):0};
      if(HD[r.id])out.push({d:nm(r),t:amt(r),h:HD[r.id]});
      for(const q of r.sub||[]){const h=HD[r.id+'~'+q.id];if(h){let t=null;try{t=(X.rows[r.id]||{}).no?0:B().subAmt(q)}catch(z){}out.push({d:`${r.d} › ${q.d}`,t,h})}}}return out}
  function tierHTML(ed){const L=B().LN(),C=B().chart(),X=B().calc(L);const TT=['Protect','Flex','Gives first'],T={Protect:[],Flex:[],'Gives first':[]};const HD=heldOf();
    for(const c in C)for(const a in C[c].acc){if(!(L.A[a]||[]).length)continue;T[tierOf(a)].push([a,fullName(C[c].name,C[c].acc[a].name),(X.acc[a]||{}).t||0])}
    const kd=t=>`<i class="bb-kd ${tcls(t)}"></i>`;
    const card=(a,nm,t,k)=>{const hl=heldLines(a,L,X,HD);const lines=(L.A[a]||[]).filter(r=>r.k==='line');const allHeld=lines.length&&lines.every(r=>{const h=HD[r.id];if(h&&(h.tier==='Protect'||h.tier==='Fixed')&&!h.shared)return true;return r.sub&&r.sub.length&&r.sub.every(q=>{const h2=HD[r.id+'~'+q.id];return h2&&(h2.tier==='Protect'||h2.tier==='Fixed')})});const m=markOf(a);
      return `<div class="bb-acc ${k==='Gives first'?'gf':''}" draggable="${ed}" data-acct="${a}" ${ed?`onmousedown="if(!event.button&&!event.target.closest('select,button'))GroveBBCap.dragT('${a}',1)" `:''}ondragstart="GroveBBCap.dragT('${a}')" ondragend="GroveBBCap.dragEnd()"><b class="g">${e(nm)}</b><b>${money(t)}</b><span class="cd">${a}</span><span class="tt">${ed?TT.filter(x=>x!==k).map(x=>`<button class="bu-lk" data-k="tt.${a}.${x[0]}" aria-label="Move ${e(nm)} to ${tc(x)}" onclick="GroveBBCap.tierTo('${a}','${x}')">${tc(x)} ›</button>`).join(''):''}</span>
      <select class="bb-fld" data-k="mk.${a}" aria-label="Mark for ${e(nm)}" ${ed?'':'disabled'} onchange="GroveBBCap.mark('${a}',this.value)"><option value="">No Mark</option><option value="Fixed" ${m==='Fixed'?'selected':''}>Fixed</option><option value="Ask first" ${m==='Ask first'?'selected':''}>Ask First</option></select>${allHeld?'<span class="gz-tag l">No Moves · Every Line Is Held</span>':''}
      ${hl.length?`<div class="bb-hl">${hl.map(l=>`<div>${kd(l.h.tier)}<b>${e(l.d)}</b> ${l.t==null?'Unpriced':money(l.t)} · Direct Cost of <button class="bu-lk" onclick="GroveBBCap.goEl('${e(l.h.id)}')">${e(l.h.n)}</button> · ${e(l.h.shared&&(l.h.tier==='Protect'||l.h.tier==='Fixed')?(l.h.known!=null?'Never Below '+money(l.h.known):'Asks Before Cutting'):tc(fate(l.h.tier)))}${chkTag(l.h)&&l.h.tier!=='Protect'&&l.h.tier!=='Fixed'?` <span class="gz-tag a">${e(tc(chkTag(l.h)))}</span>`:''}</div>`).join('')}</div>`:''}</div>`};
    return `<div class="bu-lanes">${TT.map(k=>`<section class="bu-lane" data-lane="${k}" aria-label="${tc(k)}" ondragover="GroveBBCap.over_(event,true)" ondragleave="GroveBBCap.over_(event,false)" ondrop="GroveBBCap.dropT('${k}')"><div class="bh"><h3>${tc(k)}</h3>${B().info('col',k)}<b>${money(T[k].reduce((s,x)=>s+x[2],0))}</b></div>${T[k].map(([a,nm,t])=>card(a,nm,t,k)).join('')}</section>`).join('')}</div>`}

  const cur=()=>{const M=moves();return M.filter(m=>sel[m.id]).map(lever)};
  function write(L,name){const have=(()=>{try{return B().schedFacts()}catch(z){return {}}})();
    // the Board already has that few (the number here was typed): it's only the budget's own number
    const own=L.filter(l=>l.kind==='g'&&have[l.g]!=null&&+have[l.g]<=+l.to);const asked=clone(cutRec());
    const st=L.filter(l=>l.kind==='g'&&!own.includes(l));for(const l of st){let who='';try{who=(H().member()||{}).n||''}catch(z){}askSched(l.g,{to:+l.to,from:+l.from,at:Date.now(),by:who})}
    L=L.filter(l=>l.kind!=='g');const offs=L.filter(l=>l.kind==='off');if(!L.length&&!sel.fund&&!own.length){if(st.length)undo.push({q:asked});B().render2();return}
    const b=B().BB();const cv=b.vers.find(v=>v.id===b.cv);const before=clone(B().LN());const A=applied(L);const fundTo=sel.fund?r2(num(b.setup.cap)+(num(tgt.fund)??Math.max(0,r2(B().calc(A.L,A.b).total-num(b.setup.cap))))):null;
    undo.push({q:st.length?asked:null,v:b.cv,L:before,off:clone(b.off||[]),g:clone(b.g),cap:b.setup.cap,done:clone(b.capdone||{})});if(undo.length>10)undo.shift();
    const nmd=f=>window.GroveHist?GroveHist.act(name?{d:name,fr:'Scenarios'}:{d:'Cap Solver',fr:'Cap Solver'},f):f();
    nmd(()=>B().mutBB(bb=>{let id=bb.cv;if(cv&&cv.locked){id='v'+B().nid();bb.vers.push({id,name:(cv.name||'Version')+(offs.length===L.length?' · Tag Off':' · fit to cap'),at:Date.now()});bb.cv=id}
      bb.capdone=Object.assign({},bb.capdone||{});for(const l of L){if(l.line)bb.capdone[l.sub?l.id:l.line]={was:l.from,f:l.kind==='qty'||l.kind==='days'?'a':'r',k:l.kind}}
      for(const l of own)bb.g[l.g]=+l.to;if(fundTo!=null)bb.setup.cap=fundTo;if(offs.length)bb.off=A.b.off;H().sensPut('bbl~'+id,'money',A.L)},1))}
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
    capRule(v){GroveBBAn.setAN('cap',v)},ratio(v){const r=ratioOf(v);if(!r){B().render2();return}GroveBBAn.setAN('ratio',r.join(':'))},ratioOf,muOf,tc,cuts:()=>{const L=B().LN(),X=B().calc(L),b=B().BB(),c=num(b.setup.cap);return allowCuts(L,X,c==null?0:Math.max(0,X.total-c),b.capkeep||{},b.capdone||{},heldOf(),floorOf(L))},dock,state,get sel_(){return sel},
    tierTo(a,k){dragA=a;api.dropT(k)},over_(ev,on){const l=ev.currentTarget;if(on)ev.preventDefault();l.classList.toggle('ov',on)},
    tab(t){tab=t;B().render2()},kind(k){kindF=k;tab='Moves';B().render2()},
    applyList(L,name){if(!L.length)return;write(L,name)},
    cap(v){B().mutBB(b=>{const n=num(v);if(String(v).trim()===''){delete b.setup.cap;return}if(n==null)return false;b.setup.cap=n},1)},
    pick(id,on){if(on)sel[id]=1;else delete sel[id];B().render2()},
    opt(id,k){opt[id]=k;B().render2()},
    to(id,v){const n=num(v);if(n==null)return;const m=moves().find(x=>x.id===id);if(!m)return;tgt[id+':'+m.o.k]=n;sel[id]=1;B().render2()},
    fund(v){const n=num(v);const c=num(B().BB().setup.cap);if(n==null||c==null)return;tgt.fund=Math.max(0,r2(n-c));sel.fund=1;B().render2()},
    keep(id){delete sel[id];B().mutBB(b=>{b.capkeep=Object.assign({},b.capkeep||{},{[id]:1})},1)},unkeep(){B().mutBB(b=>{b.capkeep={}},1)},
    dragT(a,press){/* the card that was pressed is the one that moves, even if the page settled under the hand in between */if(press)pressA=a;else dragA=pressA||a;if(!GroveKeep.dragging)GroveKeep.dragging=1},dragEnd(){dragA=pressA=null;const w=GroveKeep.dragging===2;GroveKeep.dragging=0;if(w)B().render2()},dropT(k){if(!dragA)return;const a=dragA;dragA=pressA=null;GroveKeep.dragging=0;sel={};B().mutBB(b=>{b.tier=Object.assign({},b.tier||{},{[a]:k})},1)},
    mark(a,v){B().mutBB(b=>{b.mark=Object.assign({},b.mark||{});b.mark[a]=v||''},1)},
    goEl(id){GroveShell.tool('hat');setTimeout(()=>{if(window.GroveHat)GroveHat.goEl(id)},400)},
    tier(a){B().mutBB(b=>{const o=['Protect','Flex','Gives first'];b.tier=b.tier||{};b.tier[a]=o[(o.indexOf(tierOf(a))+1)%3]},1);sel={}},
    scen(L0,nm){const L=L0||cur();if(!L.length)return;if(!nm){B().ask('Name This Scenario','Under Cap '+((B().BB().scen||[]).length+1),n=>GroveBBCap.scen(L,n));return}
      B().mutBB(b=>{b.scen=(b.scen||[]).concat([{id:B().nid(),name:nm.slice(0,60),at:Date.now(),v:b.cv,levers:L.map(l=>({id:l.id,kind:l.kind,a:l.a,line:l.line||null,sub:l.sub||null,g:l.g||null,from:l.from??null,to:l.to??null,label:l.label}))}])},1);toast('Scenario Saved')},
    apply(){const L=cur();if(!L.length&&!sel.fund)return;write(L);sel={};tgt={};opt={};toast('Applied');B().render2()},
    undo(){const u=undo.pop();if(!u)return;if(u.q)H().put('capcut',{t:'capcut',ar:'sched',w:['sched','seq','budget'],d:{q:u.q}});if(!u.v){B().render2();return}B().mutBB(b=>{b.g=u.g;if(u.off.length||b.off)b.off=u.off;if(u.cap==null)delete b.setup.cap;else b.setup.cap=u.cap;b.capdone=u.done;if(b.vers.find(v=>v.id===u.v))b.cv=u.v;H().sensPut('bbl~'+u.v,'money',u.L)},1)},
    restore(id){const r=restores().find(x=>x.id===id);if(!r)return;write([r.l]);B().mutBB(b=>{if(b.capdone)delete b.capdone[id]},1)},
    useRoute(i,save){const G=gap();const M=moves();M.forEach(m=>{m.save=r2(G.total-totalOf([lever(m)]))});const R=routes(M.filter(m=>m.save>0.004),G.total,G.cap)[i];if(!R)return;
      if(save){api.scen(R.ch.map(l=>{const o=Object.assign({},l);delete o.m;return o}));return}sel={};opt={};for(const l of R.ch){sel[l.id]=1;if(l.m.opts.length>1)opt[l.id]=l.kind}tab='Moves';kindF='All';B().render2()}};
  // the picks by keyboard, on the Moves page and in the docked solver: ↑ ↓ the rows, Space ticks one, K keeps its line out (never while typing)
  const focusMv=id=>setTimeout(()=>{const x=document.querySelector(`[data-mv="${CSS.escape(id)}"]`);if(x&&document.activeElement!==x){x.focus({preventScroll:true});x.scrollIntoView({block:'nearest'})}},30);
  window.addEventListener('keydown',ev=>{const t=ev.target,k=ev.key;if(ev.metaKey||ev.ctrlKey||ev.altKey||ev.shiftKey||!t||!t.closest||!/^(ArrowDown|ArrowUp| |k|K)$/.test(k))return;const row=t.closest('[data-mv]');if(!row||/^(SELECT|TEXTAREA|BUTTON)$/.test(t.tagName)||t.tagName==='INPUT'&&t.type!=='checkbox'||document.querySelector('.bb-ask,.bb-kp,#gkHelp,#gkAsk'))return;
    const id=row.dataset.mv,R=[...row.parentElement.querySelectorAll('[data-mv]')],i=R.indexOf(row);ev.preventDefault();ev.stopImmediatePropagation();
    if(k===' '){if(ev.repeat||!B().canEdit())return;api.pick(id,!sel[id]);focusMv(id);return}
    if(/k/i.test(k)){if(ev.repeat||id==='fund'||!B().canEdit()||!moves().some(m=>m.id===id&&m.line))return;const nx=R[i+1]||R[i-1];api.keep(id);if(nx)focusMv(nx.dataset.mv);return}
    const n=R[i+(k==='ArrowDown'?1:-1)];if(n){n.focus({preventScroll:true});n.scrollIntoView({block:'nearest'})}},true);
  // let go anywhere, by any way: the page may be drawn again (a drag sends no mouse moves, so one with no button down means it's over)
  for(const t of ['mouseup','mousemove','dragend'])window.addEventListener(t,ev=>{if(window.GroveKeep&&GroveKeep.dragging&&(t!=='mousemove'||!ev.buttons))setTimeout(()=>{if(GroveKeep.dragging)api.dragEnd()},0)});
  const reg=()=>{if(!window.GroveKeys||!GroveKeys.add){setTimeout(reg,300);return}GroveKeys.esc(()=>{try{if(GroveBoard.tool()==='budget'&&B().solv_&&document.querySelector('#pp .bu-dk')){B().solve();return true}}catch(x){}return false});GroveKeys.add('budget',[['↑ ↓ (Cap Solver)','The move above or below',null],['Space · K (Cap Solver)','Tick a move · keep its line out',null]])};reg();
  if(window.GroveGo&&GroveGo.view)GroveGo.view('budget','bbcap',()=>({tab,kindF}),o=>{({tab=tab,kindF=kindF}=o)});
  window.GroveBBCap=api;
})();
