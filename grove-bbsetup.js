/* The Grove · Budget & Books · Setup (38) and Incoming (37).
   Setup: Globals (core + Production Specifics + her own), Fringes & packages, Contractual Charges, built-in items she adds,
   Units & Tags, Theme. Incoming: plan changes from other tools wait here to be accepted or denied; nothing changes the
   budget by itself. Once decided, an item leaves the list (History keeps the record). */
(function(){
  'use strict';
  const B=()=>window.GroveBB;
  const e=t=>B().e(t),money=n=>B().money(n),num=v=>B().num(v);
  let sec='Globals',q='',shutAll=false,openInc={},histOpen=false,newG=false,newP=false,newF=false,itemAcct='';
  const SECS=['Globals','Fringes','Charges','Items','Units & Tags','Theme'];
  const ed=()=>B().canEdit();
  function usedIn(code){const L=B().LN();let n=0;for(const a in L.A)for(const r of L.A[a])if(r.k==='line'&&B().usesG(r,code))n++;return n}

  // ---------- Setup
  function html(){return `<div class="bb-bar"><h1 class="bb-h1">Setup</h1><div class="r">${SECS.map(s=>`<button class="bb-btn s ${sec===s?'k':''}" onclick="GroveBBSetup.sec('${s}')">${s}</button>`).join('')}</div></div>`+
    ({Globals:globals,Fringes:fringes,Charges:charges,Items:items,'Units & Tags':unitsTags,Theme:themeH}[sec]||globals)()}
  function globals(){const b=B().BB(),g=B().G(),ql=q.trim().toLowerCase(),th=B().theme();const open=new Set(b.sopen||['Schedule']);const defs=B().gDefs();const cg=b.cg||{};
    let h=`<div class="bb-bar"><input type="search" class="bb-fld" style="width:240px" placeholder="Search" data-k="bbsq" value="${e(q)}" oninput="GroveBBSetup.q(this.value)"><button class="bb-btn s" onclick="GroveBBSetup.all()">${open.size?'Collapse all':'Expand all'}</button>${ed()?`<button class="bb-btn s" onclick="GroveBBSetup.newG()">+ Global</button>`:''}
      <div class="r" style="display:flex;gap:14px;align-items:center">${B().SPEC.map(([k,n])=>`<label style="display:flex;gap:6px;align-items:center;font-weight:700"><input type="checkbox" ${B().specOn(k)?'checked':''} ${ed()?'':'disabled'} onchange="GroveBBSetup.spec('${k}',this.checked)">${e(n)}</label>`).join('')}</div></div>`;
    const fld=(l,id,w,x)=>`<label class="bb-f" style="display:flex;flex-direction:column;gap:4px">${l}<input class="bb-fld" id="${id}" style="width:${w}px" ${x||''}></label>`;
    if(newG)h+=`<div class="bb-card" style="padding:12px 14px;display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap">${fld('Code','bbgC',110,'style="text-transform:uppercase"')}${fld('Name','bbgN',220)}${fld('Category','bbgCat',170,'list="bbCats"')}${fld('Unit','bbgU',100,'list="bbUnits2"')}${fld('Value or formula','bbgV',170,'placeholder="12 or SD * 2"')}<button class="bb-btn s o" onclick="GroveBBSetup.addG()">Add</button><button class="bb-btn s" onclick="GroveBBSetup.newG()">Cancel</button><datalist id="bbUnits2">${['Days','Weeks','People','Hours','Each','Miles'].map(u=>`<option>${u}</option>`).join('')}</datalist><datalist id="bbCats">${defs.map(d=>`<option>${e(d.g)}</option>`).join('')}</datalist></div>`;
    let first=true;
    for(const {g:grp,rows,spec} of defs){if(spec&&first){h+=`<div class="bb-lbl" style="margin-top:6px">Production Specifics</div>`;first=false}
      const R=rows.filter(([c,n])=>!ql||(c+' '+n).toLowerCase().includes(ql));if(!R.length)continue;const isOpen=ql||open.has(grp);
      h+=`<details class="bb-card" ${isOpen?'open':''} ontoggle="GroveBBSetup.open('${e(grp)}',this.open)" style="margin:0"><summary style="list-style:none;cursor:pointer;display:flex;gap:10px;align-items:baseline;padding:11px 14px"><b style="width:14px">${isOpen?'▾':'▸'}</b><b style="font:600 19px 'EB Garamond',serif">${e(grp)}</b><span class="bb-f">${R.length}</span></summary>
        <table class="bb-t"><thead><tr>${['Code','Global','Value','Unit','Formula','Used in',''].map(c=>`<th style="background:${th};${['Value','Used in'].includes(c)?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>`+
        R.map(([c,n,f,s,d,u,mine])=>{const v=g[c];const o=cg[c]||{};const isD=B().derived.has(c)||!!o.f;const used=usedIn(c);
          return `<tr><td style="font-weight:900;width:110px">${c}</td><td><input class="bb-ci" data-k="gn.${c}" value="${e(n)}" ${ed()?'':'disabled'} onchange="GroveBBSetup.gname('${c}',this.value)"></td><td style="width:120px">${isD?`<div class="n" style="font-weight:900">${v==null?'':+v}</div>`:
            `<input class="bb-fld n" style="width:100%;text-align:right" data-k="sg.${c}" value="${b.g[c]!=null?e(c==='PAW'?money(b.g[c]):b.g[c]):v!=null?e(c==='PAW'?money(v):v):''}" ${ed()?'':'disabled'} oninput="GroveBB.gset('${c}',this.value)">`}</td>
            <td style="width:110px">${mine?`<input class="bb-ci" list="bbUnits2" value="${e(u||'')}" ${ed()?'':'disabled'} onchange="GroveBBSetup.gcus('${c}','unit',this.value)">`:e(u||'')}</td>
            <td>${mine?`<input class="bb-ci" placeholder="Formula" value="${e(o.f||'')}" ${ed()?'':'disabled'} onchange="GroveBBSetup.gcus('${c}','f',this.value)">`:f?`<span class="bb-f">${e(f)}</span>`:s?`<span class="bb-src">${e(s.toUpperCase())}</span>`:''}</td><td class="n" style="width:70px">${used||''}</td>
            <td style="width:190px;text-align:right;white-space:nowrap">${mine&&ed()?`<select class="bb-sel" style="max-width:140px" aria-label="Category" onchange="GroveBBSetup.gcat('${c}',this.value)">${defs.filter(d=>!d.spec).map(d=>`<option ${d.g===(o.cat||'Custom')?'selected':''}>${e(d.g)}</option>`).join('')}${defs.some(d=>d.g==='Custom')?'':'<option>Custom</option>'}<option value="+">New category…</option></select><button class="bb-more" aria-label="Delete" onclick="GroveBBSetup.delG('${c}')">✕</button>`:''}</td></tr>`}).join('')+`</tbody></table></details>`}
    return h+`<datalist id="bbUnits2">${['Days','Weeks','People','Hours','Each','Miles'].map(u=>`<option>${u}</option>`).join('')}</datalist>`}

  function fringes(){const b=B().BB(),y=B().payYear(),th=B().theme(),R=B().RATES();if(!R)return '';
    const fr=R.rates.filter(r=>r.kind==='fringe');const cf=Object.entries(b.cf||{});
    let h=`<div class="bb-bar"><span class="bb-lbl">Pay year</span><input class="bb-fld" style="width:72px" data-k="spy" value="${y}" ${ed()?'':'disabled'} onchange="GroveBB.py(this.value)">${ed()?`<div class="r"><button class="bb-btn s" onclick="GroveBBSetup.newF()">+ Fringe</button><button class="bb-btn s" onclick="GroveBBSetup.newP()">+ Package</button></div>`:''}</div>`;
    if(newF)h+=`<div class="bb-card" style="padding:12px 14px;display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap"><label class="bb-f" style="display:flex;flex-direction:column;gap:4px">Fringe<input class="bb-fld" id="bbfN" style="width:220px"></label><label class="bb-f" style="display:flex;flex-direction:column;gap:4px">Kind<select class="bb-fld" id="bbfK"><option value="pct">%</option><option value="flat">Flat per person</option></select></label><label class="bb-f" style="display:flex;flex-direction:column;gap:4px">Rate / amount<input class="bb-fld" id="bbfV" style="width:100px"></label><label class="bb-f" style="display:flex;flex-direction:column;gap:4px">Cutoff<input class="bb-fld" id="bbfC" style="width:100px"></label><button class="bb-btn s o" onclick="GroveBBSetup.addF()">Add</button><button class="bb-btn s" onclick="GroveBBSetup.newF()">Cancel</button></div>`;
    h+=`<div class="bb-card"><table class="bb-t"><thead><tr>${['Fringe','','Rate','Cutoff','As of',''].map((c,i)=>`<th style="background:${th};${i>=2&&i<=3?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>`+
      fr.map(r=>{const v=B().rate(r.id,y)||{};return `<tr><td style="font-weight:900">${e(r.name)}</td><td><span class="bb-src">${e(r.group.toUpperCase())}</span>${v.review?'<span class="bb-badge" style="margin-left:6px">NEEDS REVIEW</span>':''}</td>
        <td style="width:110px"><input class="bb-ci n" data-k="sf.${r.id}.pct" value="${v.pct??''}" placeholder="%" ${ed()?'':'disabled'} oninput="GroveBB.fset('${r.id}','pct',this.value)"></td>
        <td style="width:130px">${r.noCutoff?'<div class="n">None</div>':`<input class="bb-ci n" data-k="sf.${r.id}.c" value="${v.cutoff!=null?e(money(v.cutoff)):''}" ${ed()?'':'disabled'} oninput="GroveBB.fset('${r.id}','cutoff',this.value)">`}</td>
        <td><a href="${e(r.url)}" target="_blank" rel="noopener" title="${e(r.source)}" style="color:#bd5103;font-weight:700">${e(new Date(r.asOf+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}))}</a></td><td></td></tr>`}).join('')+
      cf.map(([id,c])=>`<tr><td style="font-weight:900">${e(c.name)}</td><td><span class="bb-src">${c.flat?'FLAT':'YOURS'}</span></td><td style="width:110px"><input class="bb-ci n" data-k="cf.${id}" value="${e(c.flat?money(c.amt):(c.pct??''))}" ${ed()?'':'disabled'} oninput="GroveBBSetup.cf('${id}',this.value)"></td><td class="n">${c.cutoff?money(c.cutoff):''}</td><td></td><td style="width:30px">${ed()?`<button class="bb-more" style="visibility:visible" aria-label="Delete" onclick="GroveBBSetup.delF('${id}')">✕</button>`:''}</td></tr>`).join('')+`</tbody></table></div>`;
    const P=B().pkgs();const all=fr.map(r=>[r.id,r.id==='fica-ss'?'FICA':r.id==='ny-sui'?'NY SUI':r.id==='futa'?'FUTA':r.name]).concat(cf.map(([id,c])=>[id,c.name]));
    if(newP)h+=`<div class="bb-card" style="padding:12px 14px;display:flex;gap:10px;align-items:flex-end"><label class="bb-f" style="display:flex;flex-direction:column;gap:4px">Package<input class="bb-fld" id="bbpN" style="width:220px"></label><button class="bb-btn s o" onclick="GroveBBSetup.addP()">Add</button><button class="bb-btn s" onclick="GroveBBSetup.newP()">Cancel</button></div>`;
    h+=`<div class="bb-card"><table class="bb-t"><thead><tr><th style="background:${th}">Package</th>${all.map(([,n])=>`<th style="background:${th};text-align:center">${e(n)}</th>`).join('')}<th style="background:${th};text-align:center">P&amp;H</th><th style="background:${th};text-align:right">Total</th></tr></thead><tbody>`+
      P.map(p=>{const L=B().frList(p.id);return `<tr><td style="font-weight:900">${e(p.name)}</td>${all.map(([id])=>`<td style="text-align:center"><input type="checkbox" ${p.fringes.includes(id)?'checked':''} ${ed()?'':'disabled'} onchange="GroveBBSetup.pk('${p.id}','${id}',this.checked)"></td>`).join('')}<td style="text-align:center"><input type="checkbox" ${p.ph?'checked':''} ${ed()?'':'disabled'} onchange="GroveBBSetup.pk('${p.id}','ph',this.checked)"></td><td class="n" style="font-weight:700">${B().pctS(L.reduce((s,f)=>s+(f.pct||0),0))}</td></tr>`}).join('')+`</tbody></table></div>`;
    return h}

  function charges(){const b=B().BB(),X=B().calc(),th=B().theme();const cc=b.cc||[];
    return `<div class="bb-card"><table class="bb-t"><thead><tr><th style="background:${th}">Charge</th><th style="background:${th};text-align:right">%</th><th style="background:${th};text-align:right">Amount</th><th style="background:${th}"></th></tr></thead><tbody>
      <tr><td style="font-weight:900">Contingency</td><td style="width:110px"><input class="bb-ci n" data-k="cc.cont" value="${e(b.cont)}" ${ed()?'':'disabled'} oninput="GroveBBSetup.cont(this.value)"></td><td class="n">${money(X.cont)}</td><td></td></tr>
      ${cc.map((c,i)=>`<tr><td><input class="bb-ci" style="font-weight:900" data-k="cc.n${i}" value="${e(c.name)}" ${ed()?'':'disabled'} onchange="GroveBBSetup.cc(${i},'name',this.value)"></td><td style="width:110px"><input class="bb-ci n" data-k="cc.p${i}" value="${e(c.pct??'')}" ${ed()?'':'disabled'} oninput="GroveBBSetup.cc(${i},'pct',this.value)"></td><td class="n">${money((X.cc.find(z=>z.name===c.name)||{}).amt)}</td><td style="width:30px">${ed()?`<button class="bb-more" style="visibility:visible" aria-label="Delete" onclick="GroveBBSetup.ccDel(${i})">✕</button>`:''}</td></tr>`).join('')}
      </tbody></table></div>${ed()?`<div class="bb-bar">${['Insurance','Production Fee','Overhead'].filter(n=>!cc.some(c=>c.name===n)).map(n=>`<button class="bb-btn s" style="border-style:dashed" onclick="GroveBBSetup.ccAdd('${n}')">+ ${n}</button>`).join('')}<button class="bb-btn s" onclick="GroveBBSetup.ccAdd('')">+ Charge</button></div>`:''}`}

  function items(){const C=B().chart(),b=B().BB(),th=B().theme();const accts=[];for(const c in C)for(const a in C[c].acc)if(!B().isLabor(C[c].acc[a]))accts.push(C[c].acc[a]);
    if(!itemAcct||!accts.find(a=>a.code===itemAcct))itemAcct=(Object.keys(b.items||{}).find(k=>(b.items[k]||[]).length))||accts[0].code;const ac=accts.find(a=>a.code===itemAcct);const mine=(b.items||{})[itemAcct]||[];
    return `<div class="bb-bar"><span class="bb-lbl">Account</span><select class="bb-fld" onchange="GroveBBSetup.ia(this.value)">${accts.map(a=>`<option value="${a.code}" ${a.code===itemAcct?'selected':''}>${a.code} · ${e(a.name)}${((b.items||{})[a.code]||[]).length?' ●':''}</option>`).join('')}</select></div>
      <div class="bb-card"><table class="bb-t"><thead><tr><th style="background:${th}">Item</th><th style="background:${th}">Unit</th><th style="background:${th}"></th></tr></thead><tbody>
      ${(ac.items||[]).map(x=>`<tr><td>${e(x.name)}</td><td>${e(x.unit||'')}</td><td><span class="bb-src">BUILT-IN</span></td></tr>`).join('')}
      ${mine.map((x,i)=>`<tr><td><input class="bb-ci" style="font-weight:700" data-k="it.n${i}" value="${e(x.name)}" ${ed()?'':'disabled'} onchange="GroveBBSetup.item(${i},'name',this.value)"></td><td style="width:140px"><input class="bb-ci" list="bbUnits3" data-k="it.u${i}" value="${e(x.unit||'')}" ${ed()?'':'disabled'} onchange="GroveBBSetup.item(${i},'unit',this.value)"></td><td style="width:30px">${ed()?`<button class="bb-more" style="visibility:visible" aria-label="Delete" onclick="GroveBBSetup.itemDel(${i})">✕</button>`:''}</td></tr>`).join('')}
      ${ed()?`<tr><td colspan="3"><input class="bb-ci" placeholder="New item" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveBBSetup.itemAdd(this.value)"></td></tr>`:''}</tbody></table><datalist id="bbUnits3">${B().UNITS.map(u=>`<option>${u}</option>`).join('')}</datalist></div>`}

  function unitsTags(){const b=B().BB(),th=B().theme();const T=Object.keys(B().TAGC).concat(b.tags||[]);
    return `<div class="bb-card" style="padding:12px 14px"><div class="bb-lbl" style="margin-bottom:8px">Units</div><div class="bb-bar">${B().UNITS.concat(b.units||[]).map(u=>`<span class="bb-chip" style="margin:0">${e(u)}${(b.units||[]).includes(u)&&ed()?` <a style="cursor:pointer" onclick="GroveBBSetup.unitDel(${e(JSON.stringify(u))})">✕</a>`:''}</span>`).join('')}${ed()?`<input class="bb-fld" style="width:140px" placeholder="New unit" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveBBSetup.unitAdd(this.value)">`:''}</div></div>
      <div class="bb-card" style="padding:12px 14px"><div class="bb-lbl" style="margin-bottom:8px">Tags</div><div class="bb-bar">${T.map(t=>`<span style="display:inline-flex;align-items:center">${B().tagHTML(t)}${(b.tags||[]).includes(t)&&ed()?` <a style="cursor:pointer;margin-left:4px" onclick="GroveBBSetup.tagDel(${e(JSON.stringify(t))})">✕</a>`:''}</span>`).join('')}${ed()?`<input class="bb-fld" style="width:160px" placeholder="New tag" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveBBSetup.tagAdd(this.value)">`:''}</div></div>`}
  function themeH(){return `<div class="bb-card" style="padding:14px"><div class="bb-lbl" style="margin-bottom:8px">Theme color</div><div class="bb-sw">${B().THEMES.map(c=>`<button style="background:${c}" class="${B().theme()===c?'on':''}" aria-label="Theme ${c}" ${ed()?'':'disabled'} onclick="GroveBB.fo('theme','${c}')"></button>`).join('')}</div></div>`}

  // ---------- Incoming (37)
  function facts(){const out=[];const g=B().G();const h=B();
    try{if(typeof DAYS!=='undefined'&&Object.keys(S||{}).length){const f=h.schedFacts();const E=window._E||evaluate(BOARD);let pday=0;const pc=new Set();
        for(const d in E.L){const cs=new Set();E.L[d].rows.filter(r=>r.t==='STRIP').forEach(r=>((S[r.sc]||{}).cast||[]).forEach(c=>cs.add(String(c))));pday+=cs.size;cs.forEach(c=>pc.add(c))}
        f.PDAY=pday;[['SD','Shoot days'],['NIGHT','Night days'],['EXT','Exterior days'],['MOVE','Company moves'],['PRIN','Principal cast'],['PDAY','Principal cast days']].forEach(([c,n])=>out.push({key:'sched.'+c,from:'Schedule',code:c,what:`${n} (${c})`,now:f[c],go:"GroveShell.tool('sched','Schedule')"}))}}catch(x){}
    try{if(typeof LOCS!=='undefined'){const n=Object.keys(LOCS).length;if(n)out.push({key:'loc.LOCS',from:'Locations',code:'LOCS',what:'Locations (LOCS)',now:n,go:"GroveShell.tool('loc')"});
        const sets=new Set(Object.values(S||{}).map(s=>s&&s.set).filter(Boolean));if(sets.size)out.push({key:'loc.SETS',from:'Locations',code:'SETS',what:'Sets (SETS)',now:sets.size,go:"GroveShell.tool('loc')"})}}catch(x){}
    try{const pp=(GroveBoard.handle().all('pp')||[]).filter(r=>r.d&&r.d.kind==='crew');if(pp.length){out.push({key:'pp.CREW',from:'People',code:null,what:'Crew in People',now:pp.length,info:true})}}catch(x){}
    const b=B().BB(),inc=b.inc||{};
    return out.filter(o=>!o.info&&o.now!=null&&+o.now!==+(g[o.code]??NaN)&&!(inc[o.key]&&inc[o.key].deny===o.now)).map(o=>Object.assign(o,{was:g[o.code]}))}
  function incoming(){try{if(!B().BB().setup.done)return 0;return facts().length}catch(x){return 0}}
  function delta(list){const b=B().BB();const b2=JSON.parse(JSON.stringify(b));for(const o of list)b2.g[o.code]=o.now;const A=B().calc(null,b),Z=B().calc(null,b2);return {A,Z,d:Z.total-A.total}}
  function lines(o){const {A,Z}=delta([o]);const L=B().LN(),out=[];for(const a in L.A)for(const r of L.A[a]){const x=A.rows[r.id],y=Z.rows[r.id];if(x&&y&&Math.abs(y.t-x.t)>.004)out.push([a,r,y.t-x.t])}return out}
  function incHTML(){const F=facts(),b=B().BB(),th=B().theme(),X=B().calc();const by={};F.forEach(o=>(by[o.from]=by[o.from]||[]).push(o));const all=delta(F);
    const sg=d=>d?`<span style="font-weight:900;color:${d>0?'#b00012':'#1f6b2a'}">${d>0?'+':'−'}${money(Math.abs(d))}</span>`:'<span class="bb-f">$0.00</span>';const ver=(b.vers.find(v=>v.id===b.cv)||{}).name||'';
    let h=`<div class="bb-bar"><a style="color:#bd5103;font-weight:900;cursor:pointer" onclick="GroveBB.tab('Budget')">‹ Budget</a><h1 class="bb-h1">Incoming</h1><span class="bb-f">${e(ver)}</span><div class="r">${F.length&&ed()?`<button class="bb-btn s o" onclick="GroveBBSetup.acceptAll()">Accept all</button>`:''}</div></div>`;
    if(!F.length)h+=`<div class="bb-empty">Nothing waiting. The budget matches the Schedule, Locations and People.</div>`;
    else{h+=`<div class="bb-card" style="overflow:visible"><table class="bb-t"><thead><tr>${['','From','Change','Was → Now','Grand total',''].map((c,i)=>`<th style="background:${th};${i===4?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>`;
      for(const [from,L] of Object.entries(by))for(const o of L){const d=delta([o]).d;const op=openInc[o.key];
        h+=`<tr><td style="width:20px"><a style="cursor:pointer;font-weight:900" onclick="GroveBBSetup.openInc('${o.key}')">${op?'▾':'▸'}</a></td><td style="font-weight:900">${e(from)}</td><td>${e(o.what)}</td><td>${o.was??'—'} → <b>${o.now}</b></td><td class="n">${sg(d)}</td>
          <td style="text-align:right;white-space:nowrap">${ed()?`<button class="bb-btn s o" onclick="GroveBBSetup.acc('${o.key}')">Accept</button> <button class="bb-btn s" onclick="GroveBBSetup.deny('${o.key}')">Deny</button> `:''}<button class="bb-btn s" onclick="${o.go}">Review</button></td></tr>`;
        if(op){const ls=lines(o);h+=ls.length?ls.map(([a,r,dd])=>`<tr><td></td><td style="font-weight:900">${a}</td><td colspan="2">${e(r.d||'')}</td><td class="n">${sg(dd)}</td><td></td></tr>`).join(''):`<tr><td></td><td colspan="5" class="bb-f">No line uses ${e(o.code)} yet.</td></tr>`}}
      h+=`</tbody></table></div><div class="bb-card bb-stats"><div><span class="bb-lbl">Now</span><b>${money(X.total)}</b></div><div><span class="bb-lbl">If all accepted</span><b>${money(all.Z.total)}</b></div>${num(b.setup.cap)!=null?`<div><span class="bb-lbl">Cap</span><b>${money(num(b.setup.cap))}</b></div>`:''}</div>`}
    const H=b.hist||[];if(H.length)h+=`<details class="bb-card" ${histOpen?'open':''} ontoggle="GroveBBSetup.hist(this.open)" style="padding:0"><summary style="list-style:none;cursor:pointer;padding:11px 14px;display:flex;gap:10px"><b>${histOpen?'▾':'▸'}</b><b>History</b><span class="bb-f">${H.length} decided</span></summary>
      <table class="bb-t"><tbody>${H.slice().reverse().slice(0,80).map(x=>`<tr><td>${e(new Date(x.at).toLocaleDateString('en-US',{month:'short',day:'numeric'}))}</td><td style="font-weight:900">${e(x.from)}</td><td>${e(x.what)}</td><td>${x.was??'—'} → ${x.now}</td><td><span class="bb-chip" style="margin:0">${x.st==='a'?'ACCEPTED':'DENIED'}</span></td></tr>`).join('')}</tbody></table></details>`;
    return h}
  function decide(keys,st){const F=facts().filter(o=>keys.includes(o.key));if(!F.length)return;
    B().mutBB(b=>{b.hist=b.hist||[];b.inc=b.inc||{};for(const o of F){if(st==='a'){b.g[o.code]=o.now;delete b.inc[o.key]}else b.inc[o.key]={deny:o.now};b.hist.push({at:Date.now(),from:o.from,what:o.what,was:o.was??null,now:o.now,st})}if(b.hist.length>300)b.hist=b.hist.slice(-300)},1)}

  const r2=()=>B().render2();
  window.GroveBBSetup={html,incHTML,incoming,
    sec(s){sec=s;r2()},q(v){q=v;r2()},
    open(g,o){const b=B().BB();const s=new Set(b.sopen||['Schedule']);o?s.add(g):s.delete(g);if(ed()){b.sopen=[...s];B().saveBB(b)}},
    all(){B().mutBB(b=>{const s=b.sopen||['Schedule'];b.sopen=s.length?[]:B().gDefs().map(x=>x.g)},1)},
    spec(k,on){B().mutBB(b=>{b.setup.spec=Object.assign({},b.setup.spec||{},{[k]:on})},1)},
    newG(){newG=!newG;r2()},addG(){const val=id=>(document.getElementById(id).value||'').trim();const c=val('bbgC').toUpperCase().replace(/[^A-Z0-9_]/g,''),n=val('bbgN'),u=val('bbgU'),cat=val('bbgCat'),raw=val('bbgV'),v=num(raw);
      if(!/^[A-Z][A-Z0-9_]{0,15}$/.test(c)){toast('A code starts with a letter, then letters, numbers or _');return}if(B().gDefs().some(x=>x.rows.some(r=>r[0]===c))||c==='ROUNDUP'){toast('That code is taken');return}
      const isF=raw&&!/^[$\d.,\s-]+$/.test(raw);if(isF&&B().ev(raw,B().G())==null){toast('That formula has a code or symbol I can’t read');return}
      newG=false;B().mutBB(b=>{b.cg=Object.assign({},b.cg||{},{[c]:Object.assign({name:n||c,unit:u},cat?{cat}:{},isF?{f:raw.toUpperCase()}:{})});if(!isF&&v!=null)b.g[c]=v},1)},
    gname(c,v){v=String(v||'').trim();B().mutBB(b=>{if((b.cg||{})[c]){b.cg[c].name=v||c;return}b.gn=Object.assign({},b.gn||{});if(v)b.gn[c]=v;else delete b.gn[c]},1)},
    gcus(c,k,v){v=String(v||'').trim();if(k==='f'&&v&&B().ev(v,B().G())==null){toast('That formula has a code or symbol I can’t read');r2();return}B().mutBB(b=>{const o=(b.cg||{})[c];if(!o)return false;if(k==='f'){if(v){o.f=v.toUpperCase();delete b.g[c]}else delete o.f}else o[k]=v},1)},
    gcat(c,v){if(v==='+'){v=(prompt('Category name','')||'').trim();if(!v){r2();return}}B().mutBB(b=>{const o=(b.cg||{})[c];if(!o)return false;o.cat=v.slice(0,40)},1)},
    delG(c){B().mutBB(b=>{if(b.cg)delete b.cg[c];delete b.g[c]},1)},
    newF(){newF=!newF;r2()},addF(){const n=document.getElementById('bbfN').value.trim();if(!n)return;const k=document.getElementById('bbfK').value,v=num(document.getElementById('bbfV').value),c=num(document.getElementById('bbfC').value);newF=false;
      B().mutBB(b=>{b.cf=Object.assign({},b.cf||{},{['cf'+B().nid()]:k==='flat'?{name:n,flat:true,amt:v||0}:{name:n,pct:v||0,cutoff:c}})},1)},
    cf(id,v){const b=B().BB();const c=(b.cf||{})[id];if(!c)return;const n=num(v);if(c.flat)c.amt=n||0;else c.pct=n||0;if(ed()){B().saveBB(b);clearTimeout(window._bbT);window._bbT=setTimeout(r2,300)}},
    delF(id){B().mutBB(b=>{delete b.cf[id];for(const k in b.pk||{})if(b.pk[k].fringes)b.pk[k].fringes=b.pk[k].fringes.filter(x=>x!==id)},1)},
    newP(){newP=!newP;r2()},addP(){const n=document.getElementById('bbpN').value.trim();if(!n)return;newP=false;B().mutBB(b=>{b.pk=Object.assign({},b.pk||{},{['pk'+B().nid()]:{name:n,fringes:[],added:true}})},1)},
    pk(id,f,on){B().mutBB(b=>{const P=B().pkgs().find(p=>p.id===id);b.pk=b.pk||{};const o=b.pk[id]=Object.assign({},b.pk[id]||{});if(f==='ph'){o.ph=on;return}const s=new Set(o.fringes||P.fringes);on?s.add(f):s.delete(f);o.fringes=[...s]},1)},
    cont(v){const b=B().BB();const n=num(v);b.cont=n==null?0:n;if(ed()){B().saveBB(b);clearTimeout(window._bbT);window._bbT=setTimeout(r2,300)}},
    cc(i,k,v){const b=B().BB();const c=(b.cc||[])[i];if(!c)return;c[k]=k==='pct'?num(v):v;if(ed()){B().saveBB(b);clearTimeout(window._bbT);window._bbT=setTimeout(r2,k==='pct'?300:0)}},
    ccAdd(n){B().mutBB(b=>{b.cc=(b.cc||[]).concat([{name:n||'Charge',pct:null}])},1)},ccDel(i){B().mutBB(b=>{b.cc.splice(i,1)},1)},
    ia(v){itemAcct=v;r2()},itemAdd(v){B().mutBB(b=>{b.items=b.items||{};b.items[itemAcct]=(b.items[itemAcct]||[]).concat([{name:v.trim().slice(0,80),unit:''}])},1)},
    item(i,k,v){B().mutBB(b=>{const L=(b.items||{})[itemAcct];if(!L||!L[i])return false;L[i][k]=v},1)},itemDel(i){B().mutBB(b=>{b.items[itemAcct].splice(i,1)},1)},
    unitAdd(v){B().mutBB(b=>{b.units=[...new Set((b.units||[]).concat([v.trim()]))]},1)},unitDel(v){B().mutBB(b=>{b.units=(b.units||[]).filter(x=>x!==v)},1)},
    tagAdd(v){B().mutBB(b=>{b.tags=[...new Set((b.tags||[]).concat([v.trim().toUpperCase()]))]},1)},tagDel(v){B().mutBB(b=>{b.tags=(b.tags||[]).filter(x=>x!==v)},1)},
    openInc(k){openInc[k]=!openInc[k];r2()},hist(o){histOpen=o},
    acc(k){decide([k],'a')},deny(k){decide([k],'d')},acceptAll(){decide(facts().map(o=>o.key),'a')}};
})();
