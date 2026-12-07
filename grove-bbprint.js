/* The Grove · Budget & Books · Print & Reports (canvas 43, agreed Dec 6).
   Pick reports (Budget and Tracking groups), options and watermark; the preview shows the real pages.
   PDF prints those pages; CSV and Excel carry the same tables (several CSVs come zipped; Excel is one workbook,
   one sheet per report). Packets save a set of reports + options (bb.pkts). Short summaries sit at the top of reports.
   Topsheet / Account Detail follow the Movie Magic layout (account numbers, category totals, fringes, grand total). */
(function(){
  'use strict';
  const B=()=>window.GroveBB,X_=()=>window.GroveBBX;const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>B().e(t),money=n=>B().money(n),num=v=>B().num(v);const r2=n=>Math.round(n*100)/100;
  const BUD=[['top','Topsheet'],['det','Account Detail'],['catsum','Category Summary'],['cover','Cover'],['info','Budget Info'],['coa','Chart of Accounts'],['tags','Tag Totals'],['notes','Notes'],['cmp','Budget Comparison'],['setup','Setup · Globals, Fringes, Units']];
  const TRK=[['cost','Cost Report'],['cash','Cash Flow'],['fin','Financing'],['hot','Daily Hot Costs'],['exp','Expenses'],['petty','Petty Cash']];
  const NAME=Object.fromEntries(BUD.concat(TRK));
  const PRESETS={Investor:{sel:['cover','top','cash','fin']},'Department heads':{sel:['det'],cols:['a','u','x','r','s']},School:{sel:['cover','info','top','det']}};
  const COLS=[['a','Amount'],['u','Unit'],['x','X'],['r','Rate'],['s','Subtotal'],['f','Fringe'],['t','Tags'],['n','Notes']];
  let fmt='PDF';
  function cfg(){const b=B().BB();return Object.assign({sel:['top'],v:b.cv,hz:true,def:true,deps:[],cols:['a','u','x','r','s','f'],cmp:null},b.pr||{})}
  function setCfg(fn){B().mutBB(b=>{const c=Object.assign({sel:['top'],v:b.cv,hz:true,def:true,deps:[],cols:['a','u','x','r','s','f'],cmp:null},b.pr||{});fn(c);b.pr=c},1);queue()}
  const css=`
.bbp{font:10px/1.35 Lato,sans-serif;color:#111}table.bbp{border-collapse:collapse;width:100%}.bbp td,.bbp th{padding:3px 6px;border-bottom:1px solid #ddd6c9;text-align:left;vertical-align:top}
.bbp th{background:var(--bbth,#3c4650);color:#fff;font-size:8.5px;letter-spacing:.05em;text-transform:uppercase}.bbp .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.prhd.bbp{display:flex;align-items:baseline;gap:12px;margin:0 0 6px;border-bottom:2px solid #111;padding-bottom:4px}.prhd.bbp h1{font:600 20px "EB Garamond",serif;margin:0}.prhd.bbp .s{font-weight:700}.prhd.bbp .d{margin-left:auto;font-weight:700}
.sm.bbp{display:flex;gap:16px;flex-wrap:wrap;margin:0 0 8px;font-weight:700}.sm.bbp b{font-weight:900}
.bbp tr.g td{background:var(--bbth,#3c4650);color:#fff;font:600 11px "EB Garamond",serif;letter-spacing:.08em}.bbp tr.t td{background:var(--bbti,#e2e4e6);font-weight:900}.bbp tr.p td{background:#faf3e6;font-weight:900}
.bbp tr.gt td{background:var(--bbth,#3c4650);color:#fff;font-weight:900}h3.bbp{font:600 14px "EB Garamond",serif;margin:8px 0 4px}.bbp .tg{display:inline-block;font-size:7.5px;font-weight:900;color:#fff;padding:0 4px;margin-left:4px}
.bbp-cover{display:flex;flex-direction:column;justify-content:center;height:100%;gap:10px;padding:0 .6in}.bbp-cover h1{font:600 44px "EB Garamond",serif;margin:0}.bbp-cover .s{font:700 14px Lato,sans-serif}
.bbpr{display:grid;grid-template-columns:330px 1fr;gap:16px;align-items:start}.bbpr .pv{background:#e9e3d8;padding:14px;max-height:calc(100vh - 210px);overflow:auto;--z:.72;display:flex;flex-direction:column;gap:12px;align-items:center}
.bbpr .pv .pgw{flex:none;margin:0}
.bbpr .opt label{display:flex;gap:8px;align-items:center;padding:3px 0;font-weight:700;cursor:pointer}.bbpr .chips{display:flex;gap:6px;flex-wrap:wrap;padding:4px 14px 12px}.bbpr .chips button{font:700 12px Lato,sans-serif;border:1.5px solid #111;background:#fff;padding:4px 9px;cursor:pointer}.bbpr .chips button.on{background:#111;color:#fff}`;
  function addCss(){if(document.getElementById('bbpCss'))return;const s=document.createElement('style');s.id='bbpCss';s.textContent=css;document.head.appendChild(s)}

  // ---------- report pieces
  const title=()=>(H()&&H().doc&&H().doc.title)||'Untitled';
  function sub(c){const b=B().BB(),g=B().G();const v=b.vers.find(x=>x.id===c.v)||{};const ty={short:'Short',student:'Student Short',feature:'Feature',custom:'Custom'}[b.setup.type]||'';
    const pl=((H().doc||{}).places||[]).map(p=>p.city||p.state||p.country).filter(Boolean).join(' · ');return [v.name,ty,g.SD?g.SD+' shoot days':'',pl].filter(Boolean).join(' · ')}
  const today=()=>new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
  const hd=(c,name)=>`<div class="prhd"><h1>${e(title())}</h1><span class="s">${e(name)}</span><span class="s">${e(sub(c))}</span><span class="d">${today()}</span></div>`;
  const sec=(o,inner)=>`<section class="prpage ${o} bbp">${inner}</section>`;
  const tagsH=T=>(T||[]).map(t=>`<span class="tg" style="background:${B().TAGC[t]||'#3c4650'}">${e(t)}</span>`).join('');
  const deps=c=>c.deps&&c.deps.length?c.deps:null;
  function topsheet(c){const X=B().calc(B().LN(c.v)),C=B().chart(),L=B().LN(c.v);const G=[['ABOVE THE LINE',1100,1999,'Total Above-the-Line'],['PRODUCTION',2000,3999,'Total Production'],['POST PRODUCTION',4000,4999,'Total Post Production'],['OTHER COSTS',5000,9999,'Total Other']];
    let r='';for(const [l,lo,hi,t] of G){const ks=Object.keys(X.cat).filter(k=>+k>=lo&&+k<=hi&&(X.cat[k].t||(!c.hz&&Object.values(C[k].acc).some(a=>(L.A[a.code]||[]).length))));if(!ks.length)continue;
      r+=`<tr class="g"><td colspan="4">${l}</td></tr>`+ks.map(k=>`<tr><td style="font-weight:900;width:60px">${k}</td><td>${e(C[k].name)}</td><td class="n">${X.cat[k].fr?money(X.cat[k].fr):''}</td><td class="n">${money(X.cat[k].t)}</td></tr>`).join('')+`<tr class="t"><td></td><td>${t}</td><td></td><td class="n">${money(ks.reduce((s,k)=>s+X.cat[k].t,0))}</td></tr>`}
    const T=(l,v)=>`<tr class="t"><td></td><td>${l}</td><td></td><td class="n">${money(v)}</td></tr>`;
    r+=T('Total Above-the-Line',X.atl)+T('Total Below-the-Line',X.btl)+T('Total Above &amp; Below the Line',X.ab)+T(`Contingency ${B().pctS(X.contPct)}`,X.cont)+X.cc.map(z=>T(`${e(z.name)} ${B().pctS(z.pct)}`,z.amt)).join('')+`<tr class="gt"><td></td><td>Grand Total</td><td class="n">${money(X.fr)}</td><td class="n">${money(X.total)}</td></tr>`;
    if(c.def&&X.deferred)r+=`<tr><td></td><td style="font-weight:700">Deferred · not in total</td><td></td><td class="n">${money(X.deferred)}</td></tr>`;
    const cap=num(B().BB().setup.cap);
    return sec('portrait',hd(c,'Topsheet')+`<div class="sm"><span>Grand Total <b>${money(X.total)}</b></span>${cap!=null?`<span>Cap <b>${money(cap)}</b></span>`:''}<span>Fringes <b>${money(X.fr)}</b></span>${X.deferred?`<span>Deferred <b>${money(X.deferred)}</b></span>`:''}</div><table><thead><tr><th>Acct #</th><th>Category</th><th class="n">Fringes</th><th class="n">Total</th></tr></thead><tbody>${r}</tbody></table>`)}
  function detail(c){const L=B().LN(c.v),X=B().calc(L),C=B().chart();const D=deps(c);const cols=COLS.filter(([k])=>c.cols.includes(k));
    let h=hd(c,'Account Detail')+`<div class="sm"><span>Grand Total <b>${money(X.total)}</b></span><span>${Object.keys(X.cat).filter(k=>X.cat[k].t).length} categories</span></div>`;
    for(const k in C){if(D&&!D.includes(k))continue;const accs=Object.values(C[k].acc).filter(a=>(L.A[a.code]||[]).some(r=>r.k==='line'&&(!c.hz||(X.rows[r.id]||{}).t||(X.rows[r.id]||{}).def)));if(!accs.length)continue;
      h+=`<h3 class="prcat">${k} · ${e(C[k].name)}</h3>`;
      for(const a of accs){const rows=L.A[a.code]||[];let tb=`<table><thead><tr><th style="width:52px">${a.code}</th><th>${e(a.name)}</th>${cols.map(([k2,l])=>`<th class="${['a','x','r','s','f'].includes(k2)?'n':''}">${l}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>`;
        for(const r of rows){const z=X.rows[r.id]||{};if(r.k!=='line'){tb+=`<tr class="p"><td></td><td colspan="${cols.length+2}">${e(r.d||'')}${tagsH(r.tg)}</td></tr>`;continue}
          if(c.hz&&!z.t&&!z.def)continue;if(z.def&&!c.def)continue;
          const nv=v=>{const n=B().evn(v);return n==null?'':String(Math.round(n*100)/100)};const rn=B().evn(r.r);
          const cell={a:`<td class="n">${nv(r.a)}</td>`,u:`<td>${e(r.u||'')}</td>`,x:`<td class="n">${nv(r.x)}</td>`,r:`<td class="n">${rn==null?'':money(rn)}</td>`,s:`<td class="n">${z.unp?'':money(z.s)}</td>`,f:`<td class="n">${z.fr?money(z.fr):''}</td>`,t:`<td>${tagsH(z.tags)}</td>`,n:`<td>${e(r.note||'')}</td>`};
          tb+=`<tr><td></td><td>${e(r.d||'')}${c.cols.includes('t')?'':tagsH(r.tg)}</td>${cols.map(([k2])=>cell[k2]).join('')}<td class="n">${z.def?'('+money(z.s)+')':money(z.t)}</td></tr>`}
        tb+=`<tr class="t"><td></td><td colspan="${cols.length+1}">Total ${a.code}</td><td class="n">${money((X.acc[a.code]||{}).t)}</td></tr></tbody></table>`;h+=tb}
      h+=`<table><tbody><tr class="gt"><td>Total ${k} · ${e(C[k].name)}</td><td class="n">${money(X.cat[k].t)}</td></tr></tbody></table>`}
    return sec('portrait',h)}
  function catsum(c){const L=B().LN(c.v),X=B().calc(L),C=B().chart();let r='';for(const k in X.cat){if(!X.cat[k].t&&c.hz)continue;r+=`<tr class="p"><td>${k}</td><td>${e(C[k].name)}</td><td class="n">${money(X.cat[k].t)}</td></tr>`;
      for(const a of Object.values(C[k].acc)){const t=(X.acc[a.code]||{}).t||0;if(!t&&(c.hz||!(L.A[a.code]||[]).length))continue;r+=`<tr><td>${a.code}</td><td>${e(a.name)}</td><td class="n">${money(t)}</td></tr>`}}
    return sec('portrait',hd(c,'Category Summary')+`<table><thead><tr><th>Acct #</th><th>Account</th><th class="n">Total</th></tr></thead><tbody>${r}<tr class="gt"><td></td><td>Grand Total</td><td class="n">${money(X.total)}</td></tr></tbody></table>`)}
  function cover(c){const X=B().calc(B().LN(c.v));const w=wmCfgB();return `<section class="prpage prcover bbp"><div class="bbp-cover"><span class="s">BUDGET</span><h1>${e(title())}</h1><span class="s">${e(sub(c))}</span><span class="s">Grand Total ${money(X.total)}</span><span class="s">${today()}</span>${w.prep&&w.name?`<span class="s">Prepared for ${e(w.name)}</span>`:''}</div></section>`}
  function info(c){const b=B().BB(),g=B().G();const ag=(B().agreement&&B().agreement())||'';const kv=(k,v)=>v===''||v==null?'':`<tr><td style="font-weight:900;width:200px">${k}</td><td>${e(v)}</td></tr>`;const pl=((H().doc||{}).places||[]).map(p=>[p.city,p.state||p.country].filter(Boolean).join(', ')).join(' · ');
    return sec('portrait',hd(c,'Budget Info')+`<table><tbody>${kv('Production type',{short:'Short',student:'Student Short',feature:'Feature',custom:'Custom'}[b.setup.type]||'')}${kv('School',B().school())}${kv('SAG-AFTRA agreement',ag)}${kv('Shoot places',pl)}${kv('Shoot days',g.SD)}${kv('Prep days',g.PREP)}${kv('Wrap days',g.WRAP)}${kv('Post weeks',g.POST)}${kv('Pay year',B().payYear())}${kv('Contingency',B().pctS(b.cont))}${kv('Cap',num(b.setup.cap)!=null?money(num(b.setup.cap)):'')}${kv('Version',(b.vers.find(v=>v.id===c.v)||{}).name)}</tbody></table>`)}
  function coa(c){const C=B().chart(),L=B().LN(c.v);let r='';for(const k in C){const acc=Object.values(C[k].acc).filter(a=>!c.hz||(L.A[a.code]||[]).length);if(!acc.length)continue;r+=`<tr class="p"><td>${k}</td><td>${e(C[k].name)}</td></tr>`+acc.map(a=>`<tr><td>${a.code}</td><td>${e(a.name)}</td></tr>`).join('')}
    return sec('portrait',hd(c,'Chart of Accounts')+`<table><thead><tr><th style="width:70px">Acct #</th><th>Account</th></tr></thead><tbody>${r}</tbody></table>`)}
  function tags(c){const L=B().LN(c.v),X=B().calc(L);const T={};for(const id in X.rows){const z=X.rows[id];for(const t of new Set(z.tags||[]))T[t]=(T[t]||0)+(z.s||0)+(z.def?0:z.fr||0)}
    return sec('portrait',hd(c,'Tag Totals')+`<table><thead><tr><th>Tag</th><th class="n">Total</th></tr></thead><tbody>${Object.entries(T).map(([t,v])=>`<tr><td>${tagsH([t])}</td><td class="n">${money(r2(v))}</td></tr>`).join('')||'<tr><td colspan="2">No tags</td></tr>'}</tbody></table>`)}
  function notes(c){const L=B().LN(c.v);let r='';for(const a in L.A)for(const x of L.A[a])if(x.note)r+=`<tr><td style="width:60px;font-weight:900">${a}</td><td>${e(x.d||'')}</td><td>${e(x.note)}</td></tr>`;
    return sec('portrait',hd(c,'Notes')+`<table><thead><tr><th>Acct #</th><th>Item</th><th>Note</th></tr></thead><tbody>${r||'<tr><td colspan="3">No notes</td></tr>'}</tbody></table>`)}
  function cmp(c){const b=B().BB();const o=c.cmp&&b.vers.find(v=>v.id===c.cmp)?c.cmp:(b.vers.find(v=>v.id!==c.v)||{}).id;if(!o)return '';const A=B().calc(B().LN(o)),Bx=B().calc(B().LN(c.v)),C=B().chart();const nm=id=>e((b.vers.find(v=>v.id===id)||{}).name||'');
    const ks=Object.keys(C).filter(k=>(A.cat[k]||{}).t||(Bx.cat[k]||{}).t);const d=(x,y)=>{const v=r2(y-x);return v?(v>0?'+':'−')+money(Math.abs(v)):''};
    return sec('portrait',hd(c,'Budget Comparison')+`<table><thead><tr><th>Acct #</th><th>Category</th><th class="n">${nm(o)}</th><th class="n">${nm(c.v)}</th><th class="n">Change</th></tr></thead><tbody>${ks.map(k=>`<tr><td>${k}</td><td>${e(C[k].name)}</td><td class="n">${money((A.cat[k]||{}).t)}</td><td class="n">${money((Bx.cat[k]||{}).t)}</td><td class="n">${d((A.cat[k]||{}).t||0,(Bx.cat[k]||{}).t||0)}</td></tr>`).join('')}<tr class="gt"><td></td><td>Grand Total</td><td class="n">${money(A.total)}</td><td class="n">${money(Bx.total)}</td><td class="n">${d(A.total,Bx.total)}</td></tr></tbody></table>`)}
  function setup(c){const g=B().G();let r='';for(const {g:grp,rows} of B().gDefs()){const R=rows.filter(([k])=>g[k]!=null&&g[k]!=='');if(!R.length)continue;r+=`<tr class="p"><td colspan="4">${e(grp)}</td></tr>`+R.map(([k,n,f,,, u])=>`<tr><td style="font-weight:900">${k}</td><td>${e(n)}</td><td class="n">${e(g[k])}</td><td>${e(u||'')}${f?' · '+e(f):''}</td></tr>`).join('')}
    const P=B().pkgs().map(p=>{const L=B().frList(p.id);return `<tr><td style="font-weight:900">${e(p.name)}</td><td>${L.map(f=>`${e(f.name)} ${f.review?'NEEDS REVIEW':f.flat?money(f.flat):B().pctS(f.pct)}${f.cutoff?' to '+money(f.cutoff):''}`).join(' · ')||'0%'}</td></tr>`}).join('');
    return sec('portrait',hd(c,'Setup')+`<h3>Globals</h3><table><thead><tr><th>Code</th><th>Global</th><th class="n">Value</th><th>Unit</th></tr></thead><tbody>${r}</tbody></table><h3>Fringes · pay year ${B().payYear()}</h3><table><thead><tr><th>Package</th><th>Fringes</th></tr></thead><tbody>${P}</tbody></table><h3>Units</h3><div>${e(B().UNITS.concat(B().BB().units||[]).join(' · '))}</div>`)}
  // tracking reports reuse each part's numbers
  const plain=h=>{const t=document.createElement('div');t.innerHTML=h;t.querySelectorAll('button,.bb-plus,.bb-more,svg').forEach(x=>x.remove());t.querySelectorAll('input,select').forEach(i=>{const s=document.createElement('span');s.textContent=i.tagName==='SELECT'?((i.options[i.selectedIndex]||{}).text||''):i.value;i.replaceWith(s)});
    t.querySelectorAll('[style]').forEach(x=>{if(/background/.test(x.getAttribute('style')))x.style.background=''});t.querySelectorAll('table').forEach(x=>x.className='');return t};
  function tables(c,name,html,o){const t=plain(html);const T=[...t.querySelectorAll('table')].map(x=>x.outerHTML).join('<div style="height:8px"></div>');const st=t.querySelector('.bb-stats');
    const sm=st?`<div class="sm">${[...st.children].map(d=>{const l=d.querySelector('.bb-lbl'),v=d.querySelector('b');return l&&v?`<span>${e(l.textContent)} <b>${e(v.textContent)}</b></span>`:''}).join('')}</div>`:'';
    return sec(o||'landscape',hd(c,name)+sm+T)}
  const safe=fn=>{try{return fn()}catch(z){return ''}};
  function cost(c){return window.GroveBBCost?safe(()=>tables(c,'Cost Report',GroveBBCost.pageFor({lv:'top'}))):''}
  function cash(c){return window.GroveBBCash?safe(()=>tables(c,'Cash Flow',GroveBBCash.pageFor({sub:'Cash Flow',view:'Plan',gran:'Weekly'}),'portrait')):''}
  function fin(c){return window.GroveBBCash?safe(()=>tables(c,'Financing',GroveBBCash.pageFor({sub:'Financing'}),'portrait')):''}
  function hot(c){if(!window.GroveBBCash)return '';let ks=[];try{ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b)}catch(z){}return ks.map(k=>safe(()=>tables(c,`Daily Hot Costs · Day ${ks.indexOf(k)+1}`,GroveBBCash.pageFor({sub:'Daily Hot Costs',hday:k}),'portrait'))).join('')}
  function exp(c){return window.GroveBBX?safe(()=>tables(c,'Expenses',GroveBBX.pageFor({sub:'Ledger',filt:'All'}))):''}
  function petty(c){const x=X_().X();const P=x.cards.filter(k=>k.kind==='PETTY');if(!P.length)return sec('portrait',hd(c,'Petty Cash')+'<div>No petty cash.</div>');
    return sec('portrait',hd(c,'Petty Cash')+P.map(k=>{const E=X_().entries(x).filter(r=>r.card===k.id);const sp=r2(E.reduce((s,r)=>s+r.amt,0));
      return `<h3>${e(k.name)} · held by ${e(k.holder||'')}</h3><div class="sm"><span>Float <b>${money(num(k.float)||0)}</b></span><span>Spent <b>${money(sp)}</b></span><span>Left <b>${X_().sm(r2((num(k.float)||0)-sp))}</b></span></div><table><thead><tr><th>Date</th><th>Vendor</th><th>What</th><th>Account</th><th>Receipt</th><th class="n">Amount</th></tr></thead><tbody>${E.map(r=>`<tr><td>${X_().md(r.dt)||'Day '+e(r.dpr||'')}</td><td>${e(r.ven)}</td><td>${e(r.desc)}</td><td>${e(X_().acctName(r.acct))}</td><td>${r.rc?'Yes':'No'}</td><td class="n">${X_().sm(r.amt)}</td></tr>`).join('')}</tbody></table>`}).join(''))}
  const BUILD={top:topsheet,det:detail,catsum,cover,info,coa,tags,notes,cmp,setup,cost,cash,fin,hot,exp,petty};
  function src(){const c=cfg();const sel=BUD.concat(TRK).map(x=>x[0]).filter(k=>c.sel.includes(k));
    // the tracking parts render their own pages; keep the person's place in them
    let h=sel.map(k=>BUILD[k](c)).join('');{const t=document.createElement('div');t.innerHTML=h;t.querySelectorAll(':scope>section.prpage>*').forEach(x=>x.classList.add('bbp'));h=t.innerHTML}
    const w=wmCfgB(),bw=!!w.bw;const d=new Date(),date=`${d.getMonth()+1}/${d.getDate()}/${String(d.getFullYear()).slice(2)}`;const th=B().theme();
    document.documentElement.style.setProperty('--bbth',th);document.documentElement.style.setProperty('--bbti',B().tint(th));
    const v=(B().BB().vers.find(x=>x.id===c.v)||{}).name||'';
    return {h,sel:sel.map(k=>[k,NAME[k]]),opt:{bw,prep:w.prep&&w.name?`Prepared for ${e(w.name)} · ${date} · CF`:'',light:w.seal==='pages'?(bw?'wm_closed_bw_r14.png':'wm_closed_r14.png'):''},file:groveFile(sel.length===1?NAME[sel[0]].replace(/ ·.*/,''):'Budget',null,v)}}

  // ---------- CSV / Excel from the same tables
  function tablesOf(){const s=src();const t=document.createElement('div');t.innerHTML=s.h;const out=[];
    for(const sc of t.querySelectorAll('section.prpage')){const nm=(sc.querySelector('.prhd .s')||{}).textContent||'Report';const rows=[];
      for(const tb of sc.querySelectorAll('table'))for(const tr of tb.querySelectorAll('tr'))rows.push([...tr.children].map(td=>td.textContent.replace(/\s+/g,' ').trim()));
      if(rows.length)out.push({nm,rows})}return {T:out,file:s.file}}
  const csvOf=rows=>rows.map(r=>r.map(v=>/[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v).join(',')).join('\r\n');
  function dl(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
  // a plain ZIP (stored, no compression)
  function zip(files){const enc=new TextEncoder();const crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
    const crc=b=>{let c=~0;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return (~c)>>>0};const parts=[],cen=[];let off=0;
    for(const f of files){const nm=enc.encode(f.name),d=enc.encode(f.text),c=crc(d);const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);
      parts.push(new Uint8Array(h.buffer),nm,d);const z=new DataView(new ArrayBuffer(46));z.setUint32(0,0x02014b50,true);z.setUint16(4,20,true);z.setUint16(6,20,true);z.setUint32(16,c,true);z.setUint32(20,d.length,true);z.setUint32(24,d.length,true);z.setUint16(28,nm.length,true);z.setUint32(42,off,true);cen.push(new Uint8Array(z.buffer),nm);off+=30+nm.length+d.length}
    const cs=cen.reduce((s,a)=>s+a.length,0);const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cs,true);end.setUint32(16,off,true);
    return new Blob([...parts,...cen,new Uint8Array(end.buffer)],{type:'application/zip'})}
  const xe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function excel(T){const ws=T.map((t,i)=>`<Worksheet ss:Name="${xe((t.nm||'Sheet').replace(/[\\/?*\[\]:]/g,' ').slice(0,28)+(T.filter(x=>x.nm===t.nm).length>1?' '+(i+1):''))}"><Table>${t.rows.map(r=>`<Row>${r.map(v=>{const n=/^[−-]?\$?[\d,]+(\.\d+)?$/.test(v)?num(v.replace('−','-')):null;return n!=null&&v!==''?`<Cell><Data ss:Type="Number">${n}</Data></Cell>`:`<Cell><Data ss:Type="String">${xe(v)}</Data></Cell>`}).join('')}</Row>`).join('')}</Table></Worksheet>`).join('');
    return `<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">${ws}</Workbook>`}

  // ---------- page
  let qT=null;function queue(){clearTimeout(qT);qT=setTimeout(()=>{const el=document.getElementById('bbPv');if(el&&cfg().sel.length&&fmt==='PDF')GrovePrint.preview(el,src)},60)}
  function html(){addCss();X_().addCss();const c=cfg(),b=B().BB(),ed=B().canEdit(),w=wmCfgB();const C=B().chart(),X=B().calc(B().LN(c.v));
    const box=(k,l)=>`<label><input type="checkbox" ${c.sel.includes(k)?'checked':''} onchange="GroveBBPrint.pick('${k}',this.checked)">${e(l)}</label>`;
    const grp=(id,t,L)=>X_().sec(id,t,`${L.filter(([k])=>c.sel.includes(k)).length} of ${L.length}`,`<div class="opt" style="padding:0 14px 12px">${L.map(([k,l])=>box(k,l)).join('')}</div>`);
    const pk=b.pkts||[];const cats=Object.keys(X.cat).filter(k=>X.cat[k].t);
    const left=`<div style="display:flex;flex-direction:column;gap:12px">
      ${X_().sec('prpk','Packets',pk.length||'',`<div class="chips">${pk.map(p=>`<button onclick="GroveBBPrint.pkt('${p.id}')">${e(p.name)}</button>`).join('')}${ed?`<button onclick="GroveBBPrint.pktAdd()">+ Packet</button>`:''}</div><div class="chips" style="padding-top:0"><span class="bb-lbl" style="align-self:center">Try</span>${Object.keys(PRESETS).map(n=>`<button onclick="GroveBBPrint.preset('${n}')">${n}</button>`).join('')}</div>`)}
      ${grp('prbud','Budget',BUD)}${grp('prtrk','Tracking',TRK)}
      ${X_().sec('propt','Options','',`<div class="opt" style="padding:0 14px 12px;display:flex;flex-direction:column;gap:8px">
        <label>Version <select class="bb-fld" onchange="GroveBBPrint.set('v',this.value)">${b.vers.map(v=>`<option value="${v.id}" ${v.id===c.v?'selected':''}>${e(v.name)}</option>`).join('')}</select></label>
        ${c.sel.includes('cmp')?`<label>Compare with <select class="bb-fld" onchange="GroveBBPrint.set('cmp',this.value)">${b.vers.filter(v=>v.id!==c.v).map(v=>`<option value="${v.id}" ${v.id===c.cmp?'selected':''}>${e(v.name)}</option>`).join('')}</select></label>`:''}
        <label><input type="checkbox" ${c.hz?'checked':''} onchange="GroveBBPrint.set('hz',this.checked)">Hide $0 lines</label><label><input type="checkbox" ${c.def?'checked':''} onchange="GroveBBPrint.set('def',this.checked)">Show deferred</label>
        <span class="bb-lbl">Departments</span><div class="chips" style="padding:0"><button class="${!c.deps.length?'on':''}" onclick="GroveBBPrint.dep('')">All</button>${cats.map(k=>`<button class="${c.deps.includes(k)?'on':''}" onclick="GroveBBPrint.dep('${k}')">${e(C[k].name)}</button>`).join('')}</div>
        <span class="bb-lbl">Columns</span><div class="chips" style="padding:0">${COLS.map(([k,l])=>`<button class="${c.cols.includes(k)?'on':''}" onclick="GroveBBPrint.col('${k}')">${l}</button>`).join('')}</div></div>`,'',false)}
      ${X_().sec('prwm','Watermark',w.seal==='pages'||w.prep?'On':'Off',`<div class="opt" style="padding:0 14px 12px">
        <label><input type="checkbox" ${w.seal==='pages'?'checked':''} onchange="GroveBBPrint.wm('seal',this.checked)">Seal on every page</label><label><input type="checkbox" ${w.prep?'checked':''} onchange="GroveBBPrint.wm('prep',this.checked)">Prepared for</label>
        ${w.prep?`<input class="bb-fld" style="width:100%" placeholder="Name" value="${e(w.name||'')}" onchange="GroveBBPrint.wm('name',this.value)">`:''}<label><input type="checkbox" ${w.bw?'checked':''} onchange="GroveBBPrint.wm('bw',this.checked)">Black &amp; white</label></div>`,'',false)}</div>`;
    const s=c.sel.length;
    const right=`<div style="display:flex;flex-direction:column;gap:10px"><div class="bb-bar"><b id="prCount"></b><div class="r"><button class="bb-btn o" ${s?'':'disabled'} onclick="GroveBBPrint.go()">${fmt==='PDF'?'Print or save as PDF':fmt==='CSV'?(s>1?'Download CSVs (zip)':'Download CSV'):'Download Excel'}</button></div></div>
      ${fmt==='PDF'?`<div class="pv" id="bbPv">${s?'':'<div class="bb-empty">Tick a report.</div>'}</div>`:`<div class="bb-card" style="padding:16px;font-weight:700">${s?`${s} report${s===1?'':'s'} · ${fmt==='CSV'?'one .csv each':'one sheet each'}`:'Tick a report.'}</div>`}</div>`;
    setTimeout(queue,0);
    return `<div class="bb-bar"><h1 class="bb-h1">Print &amp; Reports</h1>${X_().seg(['CSV','Excel','PDF'],fmt,'GroveBBPrint.fmt')}</div><div class="bbpr">${left}${right}</div>`}

  const api={src,
    fmt(f){fmt=f;B().render2()},pick(k,on){setCfg(c=>{const s=new Set(c.sel);on?s.add(k):s.delete(k);c.sel=[...s]})},set(k,v){setCfg(c=>{c[k]=v})},
    dep(k){setCfg(c=>{if(!k){c.deps=[];return}const s=new Set(c.deps);s.has(k)?s.delete(k):s.add(k);c.deps=[...s]})},col(k){setCfg(c=>{const s=new Set(c.cols);s.has(k)?s.delete(k):s.add(k);c.cols=COLS.map(x=>x[0]).filter(x=>s.has(x))})},
    wm(k,v){const w=wmCfgB();if(k==='seal')w.seal=v?'pages':'stamp';else w[k]=v;wmSave(w);B().render2()},
    preset(n){const p=PRESETS[n];setCfg(c=>{c.sel=p.sel.slice();if(p.cols)c.cols=p.cols.slice()})},
    pkt(id){const p=(B().BB().pkts||[]).find(x=>x.id===id);if(!p)return;setCfg(c=>{Object.assign(c,JSON.parse(JSON.stringify(p.c)))})},
    pktAdd(){const nm=prompt('Name this packet','');if(!nm)return;const c=cfg();B().mutBB(b=>{b.pkts=(b.pkts||[]).concat([{id:B().nid(),name:nm.slice(0,40),c:{sel:c.sel,hz:c.hz,def:c.def,deps:c.deps,cols:c.cols}}])},1)},
    go(){if(fmt==='PDF'){GrovePrint.print(src);return}const {T,file}=tablesOf();if(!T.length)return;
      if(fmt==='CSV'){if(T.length===1)dl(file+'.csv',new Blob([csvOf(T[0].rows)],{type:'text/csv'}));else dl(file+'.zip',zip(T.map((t,i)=>({name:`${String(i+1).padStart(2,'0')} ${t.nm.replace(/[\\/:*?"<>|]/g,' ')}.csv`,text:csvOf(t.rows)}))))}
      else dl(file+'.xls',new Blob([excel(T)],{type:'application/vnd.ms-excel'}))}};
  window.GroveBBPrint=api;
  const reg=()=>{if(!window.GroveBBMore){setTimeout(reg,50);return}GroveBBMore.reg('Print & Reports',{html})};reg();
})();
