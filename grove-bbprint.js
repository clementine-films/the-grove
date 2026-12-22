/* The Grove · Budget & Books · Print & Reports (canvas 43, agreed Dec 6).
   Pick reports (Budget and Tracking groups), options and watermark; the preview shows the real pages.
   PDF prints those pages; CSV and Excel carry the same tables (several CSVs come zipped; Excel is one workbook,
   one sheet per report). Packets save a set of reports + options (bb.pkts). Short summaries sit at the top of reports.
   Topsheet / Account Detail follow the Movie Magic layout (account numbers, category totals, fringes, grand total). */
(function(){
  'use strict';
  const B=()=>window.GroveBB,X_=()=>window.GroveBBX;const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>B().e(t),money=n=>B().money(n),num=v=>B().num(v);const r2=n=>Math.round(n*100)/100;
  const BUD=[['cover','Cover'],['top','Topsheet'],['acc','Accounts'],['det','Accounts with Detail'],['nyu','NYU Production Review Budget'],['catsum','Category Summary'],['info','Budget Info'],['coa','Chart of Accounts'],['tags','Tag Totals'],['notes','Notes'],['cmp','Budget Comparison'],['setup','Setup · Globals, Fringes, Units']];
  const TRK=[['cost','Cost Report'],['cash','Cash Flow'],['fin','Financing'],['hot','Daily Hot Costs'],['exp','Expenses'],['petty','Petty Cash']];
  const NAME=Object.fromEntries(BUD.concat(TRK));
  // nine presets (agreed Dec 7). $0 lines show in every preset unless she hides them. Production Approval uses the NYU
  // layout on NYU productions (labeled "NYU Production Review"); elsewhere the Movie Magic layout.
  const isNYU=()=>B().school()==='NYU';
  const PRESETS={Investors:()=>({sel:['cover','top','cash','fin']}),
    'Production Approval':()=>isNYU()?{sel:['nyu']}:{sel:['cover','top','det']},
    'Grant Applications':()=>({sel:['cover','top','acc','fin']}),
    'Department Heads':()=>({sel:['det'],cols:['a','u','x','r','s']}),
    'Payroll Service':()=>({sel:['det','setup'],labor:true,cols:['a','u','x','r','s','f']}),
    'Union Signatory':()=>({sel:['cover','info','top','det','setup']}),
    'Permits & Fee Waivers':()=>({sel:['cover','top','det']}),
    'Wrap / Close-out':()=>({sel:['cost','exp','petty','fin']}),
    Bookkeeping:()=>({sel:['exp','petty','cost']})};
  const presetName=n=>n==='Production Approval'&&isNYU()?'NYU Production Review':n;
  const COLS=[['a','Amount'],['u','Unit'],['x','X'],['r','Rate'],['s','Subtotal'],['f','Fringe'],['t','Tags'],['n','Notes']];
  let fmt='PDF';
  let OV=null;
  function cfg(){const b=B().BB();return Object.assign({sel:['top'],v:b.cv,hz:false,def:true,deps:[],cols:['a','u','x','r','s','f'],cmp:null},b.pr||{},OV||{})}
  function setCfg(fn){B().mutBB(b=>{const c=Object.assign({sel:['top'],v:b.cv,hz:false,def:true,deps:[],cols:['a','u','x','r','s','f'],cmp:null},b.pr||{});fn(c);b.pr=c},1);queue()}
  const css=`
.bbp{font:10px/1.35 Lato,sans-serif;color:#111}table.bbp{border-collapse:collapse;width:100%}.bbp td,.bbp th{padding:3px 6px;border-bottom:1px solid #ddd6c9;text-align:left;vertical-align:top}
.bbp th{background:var(--bbth,#3c4650);color:#fff;font-size:8.5px;letter-spacing:.05em;text-transform:uppercase}.bbp .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.prhd.bbp{display:flex;align-items:baseline;gap:12px;margin:0 0 6px;border-bottom:2px solid #111;padding-bottom:4px}.prhd.bbp h1{font:600 20px "EB Garamond",serif;margin:0}.prhd.bbp .s{font-weight:700}.prhd.bbp .d{margin-left:auto;font-weight:700}
.sm.bbp{display:flex;gap:16px;flex-wrap:wrap;margin:0 0 8px;font-weight:700}.sm.bbp b{font-weight:900}
.bbp tr.g td{background:var(--bbth,#3c4650);color:#fff;font:600 11px "EB Garamond",serif;letter-spacing:.08em}.bbp tr.t td{background:var(--bbti,#e2e4e6);font-weight:900}.bbp tr.p td{background:#faf3e6;font-weight:900}.bbp tr.p.nc td{background:#fff;border-top:1.5px solid #111}
.bbp tr.gt td{background:var(--bbth,#3c4650);color:#fff;font-weight:900}h3.bbp{font:600 14px "EB Garamond",serif;margin:8px 0 4px}.bbp .tg{display:inline-block;font-size:7.5px;font-weight:900;color:#fff;padding:0 4px;margin-left:4px}
.pgc table.bbp:not(.fit) td:not(.n){white-space:normal;overflow-wrap:break-word}table.bbp.fit{table-layout:auto!important}table.bbp.fit td,table.bbp.fit th{white-space:normal!important;min-width:0!important;max-width:none!important;overflow:visible!important;text-overflow:clip!important;overflow-wrap:break-word}table.bbp.fit td *{white-space:normal!important;max-width:none!important;overflow:visible!important}table.bbp.fit td.n,table.bbp.fit td.nw{white-space:nowrap!important}table.bbp.fit tr:not(.x) td.nw:not(:first-child){text-align:right}
.bbp-cover{display:flex;flex-direction:column;justify-content:center;height:100%;gap:10px;padding:0 .6in}.bbp-cover h1{font:600 44px "EB Garamond",serif;margin:0}.bbp-cover .s{font:700 14px Lato,sans-serif}
.bbpr{display:grid;grid-template-columns:330px 1fr;gap:16px;align-items:start}.bbpr .pv{background:#e9e3d8;padding:14px;max-height:calc(100vh - 210px);overflow:auto;--z:.72;display:flex;flex-direction:column;gap:12px;align-items:center}
.bbpr .pv .pgw{flex:none;margin:0;box-shadow:0 4px 14px rgba(0,0,0,.2);background:#fff;overflow:hidden;position:relative}.bbpr .pv .pgw>*{transform:scale(var(--z));transform-origin:0 0;zoom:1!important;margin:0!important;box-shadow:none!important;position:absolute;left:0;top:0}
.bbpr .opt label{display:flex;gap:8px;align-items:center;padding:3px 0;font-weight:700;cursor:pointer}.bbpr .chips{display:flex;gap:6px;flex-wrap:wrap;padding:4px 14px 12px}.bbpr .chips button{font:700 12px Lato,sans-serif;border:1.5px solid #111;background:#fff;padding:4px 9px;cursor:pointer}.bbpr .chips button.on{background:#111;color:#fff}`;
  function addCss(){if(document.getElementById('bbpCss'))return;const s=document.createElement('style');s.id='bbpCss';s.textContent=css;document.head.appendChild(s)}

  // ---------- report pieces
  const title=()=>(H()&&H().doc&&H().doc.title)||'Untitled';
  function sub(c){const b=B().BB(),g=B().G();const v=b.vers.find(x=>x.id===c.v)||{};const ty={short:'Short',student:'Student Short',feature:'Feature',custom:'Custom'}[b.setup.type]||'';
    const pl=((H().doc||{}).places||[]).map(p=>p.city||p.state||p.country).filter(Boolean).join(' · ');return [v.name,ty,g.SD?g.SD+' shoot days':'',pl].filter(Boolean).join(' · ')}
  const today=()=>new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
  const TRKN=new Set(['Cost Report','Cash Flow','Financing','Expenses','Petty Cash','Topsheet','Accounts','Account Detail','Budget Comparison','Category Summary','Chart of Accounts','Tag Totals','Notes','Budget Info','Setup']);
  function who(c){const out=[];try{const P=B().people();const nm=re=>[...new Set(P.filter(p=>re.test(p.role||'')&&p.name).map(p=>p.name))];
      if(c.hdir){const d=nm(/^director$/i);if(d.length)out.push('Directed by '+d.join(', '))}if(c.hprod){const d=nm(/^producer$/i);if(d.length)out.push('Produced by '+d.join(', '))}}catch(z){}
    if(c.hco)out.push(c.hco);return out}
  const verName=c=>((B().BB().vers.find(x=>x.id===c.v)||{}).name||'');
  const hd=(c,name)=>`<div class="prhd"><h1>${e(title())}</h1>${who(c).map(w=>`<span class="s">${e(w)}</span>`).join('')}${c.hpk?`<span class="s">${e(c.hpk)}</span>`:''}${name&&!TRKN.has(name)?`<span class="s">${e(name)}</span>`:''}<span class="d">${e(verName(c))}${verName(c)?' · ':''}${today()}</span></div>`;
  const sec=(o,inner)=>`<section class="prpage ${o} bbp">${cfg().nocream?String(inner).replace(/<tr class="p"/g,'<tr class="p nc"').replace(/#faf3e6/gi,'#fff'):inner}</section>`;
  const tagsH=T=>(T||[]).map(t=>`<span class="tg" style="background:${B().TAGC[t]||'#3c4650'}">${e(tagW(t))}</span>`).join('');
  const deps=c=>c.deps&&c.deps.length?c.deps:null;
  function topsheet(c){const X=B().calc(B().LN(c.v)),C=B().chart(),L=B().LN(c.v);const pgc=c.sel.includes('det');const G=[['ABOVE THE LINE',1100,1999,'Total Above-the-Line'],['PRODUCTION',2000,4999,'Total Production'],['POST PRODUCTION',5000,5999,'Total Post Production'],['OTHER COSTS',6000,9999,'Total Other']];
    let r='';for(const [l,lo,hi,t] of G){const ks=Object.keys(X.cat).filter(k=>+k>=lo&&+k<=hi&&(X.cat[k].t||(!c.hz&&Object.values(C[k].acc).some(a=>(L.A[a.code]||[]).length))));if(!ks.length)continue;
      r+=`<tr class="g"><td colspan="9">${l}</td></tr>`+ks.map(k=>`<tr><td style="font-weight:900;width:60px">${k}</td><td>${e(C[k].name)}</td>${pgc?`<td class="n pdfonly" style="width:40px"><span data-pgof="cat${k}"></span></td>`:''}${c.nofr?'':`<td class="n">${X.cat[k].fr?money(X.cat[k].fr):''}</td>`}<td class="n">${money(X.cat[k].t)}</td></tr>`).join('')+`<tr class="t"><td></td><td>${t}</td>${pgc?'<td class="pdfonly"></td>':''}${c.nofr?'':'<td></td>'}<td class="n">${money(ks.reduce((s,k)=>s+X.cat[k].t,0))}</td></tr>`}
    const T=(l,v)=>`<tr class="t"><td></td><td>${l}</td>${pgc?'<td class="pdfonly"></td>':''}${c.nofr?'':'<td></td>'}<td class="n">${money(v)}</td></tr>`;
    r+=T('Total Above-the-Line',X.atl)+T('Total Below-the-Line',X.btl)+T('Total Above &amp; Below the Line',X.ab)+T(`Contingency ${B().pctS(X.contPct)}`,X.cont)+X.cc.map(z=>T(`${e(z.name)} ${B().pctS(z.pct)}`,z.amt)).join('')+`<tr class="gt"><td></td><td>Grand Total</td>${pgc?'<td class="pdfonly"></td>':''}${c.nofr?'':`<td class="n">${money(X.fr)}</td>`}<td class="n">${money(X.total)}</td></tr>`;
    if(c.def&&X.deferred)r+=`<tr><td></td><td style="font-weight:700">Deferred · not in total</td>${pgc?'<td class="pdfonly"></td>':''}${c.nofr?'':'<td></td>'}<td class="n">${money(X.deferred)}</td></tr>`;
    const cap=num(B().BB().setup.cap);
    return sec('portrait',hd(c,'Topsheet')+`<div class="sm"><span>Grand Total <b>${money(X.total)}</b></span>${cap!=null?`<span>Cap <b>${money(cap)}</b></span>`:''}${c.nofr?'':`<span>Fringes <b>${money(X.fr)}</b></span>`}${X.deferred?`<span>Deferred <b>${money(X.deferred)}</b></span>`:''}</div><table><thead><tr><th>Acct #</th><th>Category</th>${pgc?'<th class="n pdfonly">Page</th>':''}${c.nofr?'':'<th class="n">Fringes</th>'}<th class="n">Total</th></tr></thead><tbody>${r}</tbody></table>`)}
  // accounts without line detail, grouped Above / Below the line
  const GRP=[['ABOVE THE LINE',1100,1999],['PRODUCTION',2000,4999],['POST PRODUCTION',5000,5999],['OTHER COSTS',6000,9999]];
  function accounts(c){const L=B().LN(c.v),X=B().calc(L),C=B().chart();const D=deps(c);let r='';const nc=c.nofr?3:4;
    for(const [l,lo,hi] of GRP){let g='';let gt=0;for(const k in C){if(+k<lo||+k>hi||(D&&!D.includes(k)))continue;const accs=Object.values(C[k].acc).filter(a=>(L.A[a.code]||[]).length&&(!c.hz||(X.acc[a.code]||{}).t));if(!accs.length)continue;
        g+=`<tr class="p"><td>${k}</td><td colspan="${nc-1}">${e(C[k].name)}</td></tr>`+accs.map(a=>{const A=X.acc[a.code]||{};return `<tr><td style="font-weight:900;width:60px">${a.code}</td><td>${e(a.name)}</td>${c.nofr?'':`<td class="n">${A.fr?money(A.fr):''}</td>`}<td class="n">${money(A.t)}</td></tr>`}).join('')+`<tr class="t"><td></td><td colspan="${nc-2}">Total ${e(C[k].name)}</td><td class="n">${money(X.cat[k].t)}</td></tr>`;gt+=X.cat[k].t}
      if(g)r+=(c.noatl?'':`<tr class="g"><td colspan="${nc}">${l}</td></tr>`)+g+(c.noatl?'':`<tr class="gt"><td></td><td colspan="${nc-2}">Total ${l.charAt(0)+l.slice(1).toLowerCase().replace(/ (\w)/g,m=>m.toUpperCase()).replace('The','the')}</td><td class="n">${money(gt)}</td></tr>`)}
    if(!D)r+=`<tr class="t"><td></td><td colspan="${nc-2}">Contingency ${B().pctS(X.contPct)}</td><td class="n">${money(X.cont)}</td></tr>`+X.cc.map(z=>`<tr class="t"><td></td><td colspan="${nc-2}">${e(z.name)} ${B().pctS(z.pct)}</td><td class="n">${money(z.amt)}</td></tr>`).join('')+`<tr class="gt"><td></td><td colspan="${nc-2}">Grand Total</td><td class="n">${money(X.total)}</td></tr>`;
    return sec('portrait',hd(c,'Accounts')+`<table><thead><tr><th>Acct #</th><th>Account</th>${c.nofr?'':'<th class="n">Fringes</th>'}<th class="n">Total</th></tr></thead><tbody>${r}</tbody></table>`)}
  function detail(c){const L=B().LN(c.v),X=B().calc(L),C=B().chart();const D=deps(c);const cols=COLS.filter(([k])=>c.cols.includes(k));
    let h=hd(c,'Account Detail')+`<div class="sm"><span>Grand Total <b>${money(X.total)}</b></span><span>${Object.keys(X.cat).filter(k=>X.cat[k].t).length} categories</span></div>`;
    let lastG='';for(const k in C){if(D&&!D.includes(k))continue;const accs=Object.values(C[k].acc).filter(a=>(!c.labor||B().isLabor(a))&&(L.A[a.code]||[]).some(r=>r.k==='line'&&(!c.hz||(X.rows[r.id]||{}).t||(X.rows[r.id]||{}).def)));if(!accs.length)continue;
      {const gl=(GRP.find(([l,lo,hi])=>+k>=lo&&+k<=hi)||[''])[0];if(!c.noatl&&gl!==lastG){lastG=gl;h+=`<table><tbody><tr class="g"><td>${gl}</td></tr></tbody></table>`}}
      h+=`<h3 class="prcat" data-pgcat="cat${k}">${k} · ${e(C[k].name)}</h3>`;
      for(const a of accs){const rows=L.A[a.code]||[];let tb=`<table style="table-layout:fixed"><colgroup><col style="width:52px"><col>${cols.map(([k2])=>`<col style="width:${({a:56,u:58,x:36,r:78,s:84,f:70,t:110,n:130})[k2]||70}px">`).join('')}<col style="width:88px"></colgroup><thead><tr><th>${a.code}</th><th>${e(a.name)}</th>${cols.map(([k2,l])=>`<th class="${['a','x','r','s','f'].includes(k2)?'n':''}">${l}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>`;
        for(const r of rows){const z=X.rows[r.id]||{};if(r.k!=='line'){tb+=`<tr class="p"><td></td><td colspan="${cols.length+2}">${e(r.d||'')}${c.cols.includes('t')?tagsH(r.tg):''}</td></tr>`;continue}
          if(c.hz&&!z.t&&!z.def)continue;if(z.def&&!c.def)continue;
          const nv=v=>{const n=B().evn(v);return n==null?'':String(Math.round(n*100)/100)};const rn=B().evn(r.r);
          const cell={a:`<td class="n">${nv(r.a)}</td>`,u:`<td>${e(r.u||'')}</td>`,x:`<td class="n">${r.sub&&r.sub.length?'':nv(r.x)}</td>`,r:`<td class="n">${rn==null?'':money(rn)}</td>`,s:`<td class="n">${z.unp?'':money(z.s)}</td>`,f:`<td class="n">${z.fr?money(z.fr):''}</td>`,t:`<td>${tagsH(z.tags)}</td>`,n:`<td>${e(r.note||'')}</td>`};
          tb+=`<tr><td></td><td>${e(r.d||'')}</td>${cols.map(([k2])=>cell[k2]).join('')}<td class="n">${z.def?'('+money(z.s)+')':money(z.t)}</td></tr>`;
          if(c.items&&r.sub&&r.sub.length)for(const q of r.sub){const qr=B().evn(q.r);const qa=q.a===''||q.a==null?1:B().evn(q.a),qx=q.x===''||q.x==null?1:B().evn(q.x);const cl={a:`<td class="n">${nv(q.a)}</td>`,u:`<td>${e(q.u||'')}</td>`,x:`<td class="n">${nv(q.x)}</td>`,r:`<td class="n">${qr==null?'':money(qr)}</td>`,s:`<td class="n">${qr==null?'':money(Math.round((qa||0)*(qx||0)*qr*100)/100)}</td>`,f:'<td></td>',t:'<td></td>',n:'<td></td>'};tb+=`<tr><td></td><td style="padding-left:22px">${e(q.d||'')}</td>${cols.map(([k2])=>cl[k2]).join('')}<td></td></tr>`}}
        tb+=`<tr class="t"><td></td><td colspan="${cols.length+1}">Total ${a.code}</td><td class="n">${money((X.acc[a.code]||{}).t)}</td></tr></tbody></table>`;h+=tb}
      h+=`<table style="table-layout:fixed"><colgroup><col><col style="width:120px"></colgroup><tbody><tr class="gt"><td>Total ${k} · ${e(C[k].name)}</td><td class="n">${money(X.cat[k].t)}</td></tr></tbody></table>`}
    return sec('portrait',h)}
  function catsum(c){const L=B().LN(c.v),X=B().calc(L),C=B().chart();let r='';for(const k in X.cat){if(!X.cat[k].t&&c.hz)continue;r+=`<tr class="p"><td>${k}</td><td>${e(C[k].name)}</td><td class="n">${money(X.cat[k].t)}</td></tr>`;
      for(const a of Object.values(C[k].acc)){const t=(X.acc[a.code]||{}).t||0;if(!t&&(c.hz||!(L.A[a.code]||[]).length))continue;r+=`<tr><td>${a.code}</td><td>${e(a.name)}</td><td class="n">${money(t)}</td></tr>`}}
    return sec('portrait',hd(c,'Category Summary')+`<table><thead><tr><th>Acct #</th><th>Account</th><th class="n">Total</th></tr></thead><tbody>${r}<tr class="gt"><td></td><td>Grand Total</td><td class="n">${money(X.total)}</td></tr></tbody></table>`)}
  function cover(c){const X=B().calc(B().LN(c.v));const w=wmCfgB();return `<section class="prpage prcover bbp"><div class="bbp-cover"><h1>${e(title())}</h1>${who(c).map(x=>`<span class="s">${e(x)}</span>`).join('')}${c.hpk?`<span class="s">${e(c.hpk)}</span>`:''}<span class="s">${e(verName(c))}</span><span class="s">${today()}</span>${w.prep&&w.name?`<span class="s">Prepared for ${e(w.name)}</span>`:''}</div></section>`}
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

  // ---------- Budget Narrative: a short paragraph per category (typed in Options, else a starting line from the budget)
  function narrDefault(k,L,X){const C=B().chart();const items=[];for(const a of Object.keys(C[k]?C[k].acc:{})){const per={};(L.A[a]||[]).forEach(r=>{if(r.k==='person')per[r.id]=r});
      for(const r of (L.A[a]||[])){if(r.k==='person'){items.push(r.d);continue}if(r.k!=='line'||r.pr)continue;if(r.d)items.push(r.d)}}
    const def=(X.defCat||{})[k];return `${C[k].name}: ${money(X.cat[k].t)}${items.length?' for '+items.slice(0,6).map(x=>x.charAt(0).toLowerCase()+x.slice(1)).join(', ')+(items.length>6?' and more':''):''}.${def?` ${money(def)} deferred.`:''}`}
  function narr(c){const L=B().LN(c.v),X=B().calc(L),C=B().chart(),N=B().BB().narr||{};const ks=Object.keys(X.cat).filter(k=>X.cat[k].t||(X.defCat||{})[k]||N[k]);
    return sec('portrait',hd(c,'Budget Narrative')+`<div class="sm"><span>Grand Total <b>${money(X.total)}</b></span><span>Contingency <b>${B().pctS(X.contPct)}</b></span></div>`+`<table><tbody>${ks.map(k=>`<tr><td style="padding:6px 6px 8px;border-bottom:1px solid #ddd6c9"><div style="display:flex;font:600 13px 'EB Garamond',serif"><span>${k} · ${e(C[k].name)}</span><span style="margin-left:auto;font:900 10px Lato">${money(X.cat[k].t)}</span></div><div style="font-size:10.5px;line-height:1.5">${e(N[k]||narrDefault(k,L,X))}</div></td></tr>`).join('')}</tbody></table>`)}

  // ---------- NYU Production Review budget (NYU productions): her "SN BUDGET Template" layout. Part 1 is every non-labor
  // cost by NYU's categories (each shows, even at $0); Part 2 is paid cast & crew only. Crosswalk from The Grove's accounts:
  const NYU1=[['Cast','atl'],['Production'],['Camera'],['Grip & Electric'],['Sound'],['Production Design, Wardrobe, Hair & Makeup'],['Animals & Picture Vehicles'],['Stunts & Special Effects'],['Locations'],['Transportation & Travel'],['Food & Lodging'],['Stock & Lab','prodend'],
    ['Editorial','post'],['Music'],['Sound Post'],['Graphics, Animation, Effects'],['Post Production Lab','postend'],['Production Insurance','other'],['Screenings, Festivals, Publicity'],['Legal']];
  function nyuCat(a){a=+B().oldOf(a);const c=Math.floor(a/100)*100;
    if([2808,2215,2510,3015,3315,3415,3416,1602,1604,3602,3604].includes(a))return 'Food & Lodging';
    if([2406,2408].includes(a))return 'Animals & Picture Vehicles';if(a===2404||c===1500||c===3200)return 'Stunts & Special Effects';if(a===4405)return 'Graphics, Animation, Effects';if(a===3720)return 'Stock & Lab';
    return ({1100:'Legal',1200:'Production',1300:'Production',1400:'Cast',1600:'Transportation & Travel',2000:'Cast',2100:'Production',2200:'Production Design, Wardrobe, Hair & Makeup',2300:'Production Design, Wardrobe, Hair & Makeup',2400:'Production Design, Wardrobe, Hair & Makeup',2500:'Production Design, Wardrobe, Hair & Makeup',
      2600:'Camera',2700:'Grip & Electric',2800:'Grip & Electric',2900:'Sound',3000:'Production Design, Wardrobe, Hair & Makeup',3100:'Production Design, Wardrobe, Hair & Makeup',3300:'Transportation & Travel',3400:'Locations',3500:'Production',3600:'Transportation & Travel',3700:'Production',
      4000:'Editorial',4100:'Music',4200:'Graphics, Animation, Effects',4300:'Sound Post',4400:'Post Production Lab',5000:'Screenings, Festivals, Publicity',5100:'Production Insurance',5200:'Legal'})[c]||'Production'}
  const NYU2=[['Cast',a=>[1401,1402,1403,2001,2002,2003,2098,1405].includes(a),a=>({1401:'Principal',1402:'Supporting',1403:'Dayplayers',2001:'Background',2002:'Background',2003:'Background',2098:'Background',1405:'Casting Director'})[a]],
    ['Production Staff',a=>(a>=2101&&a<=2109)||a===1201||a===1202||a===1203||a===1301],['Camera',a=>a>=2601&&a<=2609],['Grip & Electric',a=>(a>=2701&&a<=2705)||(a>=2801&&a<=2807)],['Sound',a=>a>=2901&&a<=2904],
    ['Art',a=>(a>=2201&&a<=2207)||(a>=2301&&a<=2304)||[2401,2402,2407,2409].includes(a)||(a>=2501&&a<=2503)],['Wardrobe',a=>a>=3001&&a<=3006],['Hair & Make-Up',a=>a>=3101&&a<=3106],['Locations Manager',a=>a>=3401&&a<=3405],
    ['Stunts & SFX (incl. Armorer)',a=>[1501,1502,3201,3202,3203,2403].includes(a)],['Animal Wrangler',a=>a===2405],['Other paid crew',()=>true]];
  function nyu(c){const L=B().LN(c.v),X=B().calc(L),C=B().chart(),g=B().G();const nv=v=>{const n=B().evn(v);return n==null?'':String(Math.round(n*100)/100)};
    const head=`<thead><tr><th>Description</th><th class="n">Amount</th><th>Unit</th><th class="n">X</th><th class="n">Rate</th><th class="n">Subtotal</th><th class="n">Total</th></tr></thead>`;
    const lineRow=(r,z,nm)=>{if(r.sub&&r.sub.length)return `<tr><td style="padding-left:14px">${e(nm||r.d||'')}</td><td class="n"></td><td></td><td class="n"></td><td class="n"></td><td class="n">${money(z.s)}</td><td class="n">${money(z.t)}</td></tr>`;const rn=B().evn(r.r);return `<tr><td style="padding-left:14px">${e(nm||r.d||'')}</td><td class="n">${nv(r.a)}</td><td>${e(r.u||'')}</td><td class="n">${nv(r.x)}</td><td class="n">${rn==null?'':money(rn)}</td><td class="n">${z.unp?'':money(z.s)}</td><td class="n">${money(z.t)}</td></tr>`};
    // part 1: non-labor
    const P1={};for(const a in L.A){const ac=B().acctOf(a);if(!ac||B().isLabor(ac))continue;for(const r of L.A[a]){if(r.k!=='line')continue;const z=X.rows[r.id]||{};if(z.def)continue;(P1[nyuCat(a)]=P1[nyuCat(a)]||[]).push(lineRow(r,z,r.d)+'');P1['$'+nyuCat(a)]=(P1['$'+nyuCat(a)]||0)+(z.t||0)}}
    let b1='',run=0;const T3={prod:0,post:0,other:0};const subR=(l,v)=>`<tr class="t"><td colspan="6">${l}</td><td class="n">${money(r2(v))}</td></tr>`;
    NYU1.forEach(([k],i)=>{const grp=i<=11?'prod':i<=16?'post':'other';const t=P1['$'+k]||0;T3[grp]+=t;run+=t;
      b1+=`<tr class="p"><td colspan="6">${e(k.toUpperCase())}${k==='Cast'?' (ATL)':''}</td><td class="n">${money(t)}</td></tr>`+(P1[k]||[]).join('');
      if(i===11)b1+=subR('TOTAL PRODUCTION',T3.prod);if(i===16)b1+=subR('TOTAL POST',T3.post)});
    const oth=T3.other;
    b1+=subR('TOTAL OTHER COSTS',oth);const cont=r2(run*(+B().BB().cont||0)/100);b1+=subR(`CONTINGENCY ${B().pctS(B().BB().cont)}`,cont)+`<tr class="gt"><td colspan="6">GRAND TOTAL (excl. paid cast &amp; crew)</td><td class="n">${money(r2(run+cont))}</td></tr>`;
    // part 2: paid cast & crew (a rate above $0, not deferred)
    const P2={};let paid=0;for(const a in L.A){const ac=B().acctOf(a);if(!ac||!B().isLabor(ac))continue;const per={};L.A[a].forEach(r=>{if(r.k==='person')per[r.id]=r});
      for(const r of L.A[a]){if(r.k!=='line')continue;const z=X.rows[r.id]||{};if(z.def||!(z.t>0))continue;const G=NYU2.find(x=>x[1](+B().oldOf(a)))||NYU2[1];const sub2=G[2]?G[2](+B().oldOf(a)):'';const key=G[0]+(sub2?' · '+sub2:'');
        const nm=r.pr&&per[r.pr]?`${per[r.pr].d}${r.d&&r.d!=='Shoot'?' · '+r.d:''}`:r.d;(P2[key]=P2[key]||{rows:[],t:0}).rows.push(lineRow(r,z,nm));P2[key].t+=z.t;paid+=z.t}}
    const order=NYU2.flatMap(([n,,f])=>f?['Principal','Supporting','Dayplayers','Background','Casting Director'].map(s2=>n+' · '+s2):[n]);
    let b2=order.map(k=>`<tr class="p"><td colspan="6">${e(k.toUpperCase())}</td><td class="n">${money(r2((P2[k]||{t:0}).t))}</td></tr>`+((P2[k]||{rows:[]}).rows.join(''))).join('');
    b2+=`<tr class="gt"><td colspan="6">GRAND TOTAL FOR PAID CAST &amp; CREW</td><td class="n">${money(r2(paid))}</td></tr>`;
    const nm=title();
    return sec('portrait',`<div class="prhd"><h1>${e(nm)}</h1><span class="s">NYU Production Review · Budget</span><span class="s">${e(sub(c))}</span><span class="d">${today()}</span></div>
      <div class="sm"><span>Non-labor + contingency <b>${money(r2(run+cont))}</b></span><span>Paid cast &amp; crew <b>${money(r2(paid))}</b></span>${X.deferred?`<span>Deferred (not paid) <b>${money(X.deferred)}</b></span>`:''}</div>
      <h3>1 · Production costs (excluding paid cast &amp; crew)</h3><table>${head}<tbody>${b1}</tbody></table><div class="prbreak"></div><h3>2 · Paid cast &amp; crew</h3><table>${head}<tbody>${b2}</tbody></table>`)}
  // tracking reports reuse each part's numbers
  // RETURN BY DEC 23 → Return By Dec 23; initials stay as they are
  const INI=/^(DPR|SAG|SAG-AFTRA|NYU|PA|DGA|WGA|IATSE|COI|ADR|VFX|SFX|HMU|DP|AD|ATL|BTL|P&W|PH&W|OT|LLC|II|III|NY|NYC)$/;
  const tagW=s=>String(s||'').replace(/[A-Z][A-Z&’'-]*/g,w=>INI.test(w)||w.length<2?w:w.split('-').map(z=>z.charAt(0)+z.slice(1).toLowerCase()).join('-'));
  const plain=h=>{const t=document.createElement('div');t.innerHTML=h;t.querySelectorAll('button,.bb-plus,.bb-more,svg').forEach(x=>x.remove());t.querySelectorAll('input,select').forEach(i=>{const s=document.createElement('span');s.textContent=i.tagName==='SELECT'?((i.options[i.selectedIndex]||{}).text||''):i.value;i.replaceWith(s)});
    t.querySelectorAll('.bb-tag').forEach(x=>{x.textContent=tagW(x.textContent)});t.querySelectorAll('[style]').forEach(x=>{if(/background/.test(x.getAttribute('style')))x.style.background=''});t.querySelectorAll('table').forEach(x=>x.className='');return t};
  // the screen's column widths are wider than a page: here the columns share the page's width, and a column with nothing in it (the row menus) is left off
  function fitCols(t){t.querySelectorAll('td span').forEach(x=>{if(!x.children.length&&/^[A-Z][a-z]+…$/.test(x.textContent.trim()))x.textContent=''});t.querySelectorAll('td,th,td *,th *').forEach(x=>{['width','minWidth','whiteSpace'].forEach(k=>{if(x.style&&x.style[k])x.style[k]=''})});t.querySelectorAll('table').forEach(tb=>{tb.removeAttribute('style');tb.className='fit';tb.querySelectorAll('colgroup').forEach(x=>x.remove());const R=[...tb.rows];const n=Math.max(0,...R.map(q=>q.cells.length));if(!n)return;R.forEach(q=>[...q.cells].forEach(z=>{if(z.tagName==='TD'&&/^(\(?[−-]?\$[\d,.]+\)?|[A-Z][a-z]{2} \d{1,2})$/.test(z.textContent.trim()))z.classList.add('nw')}));const L=R.filter(q=>q.cells.length===n&&[...q.cells].every(z=>z.colSpan===1));
      if(L.length&&L.every(q=>!q.cells[n-1].textContent.trim()))R.forEach(q=>{const z=q.cells[q.cells.length-1];if(!z)return;if(z.colSpan>1)z.colSpan--;else z.remove()})})}
  function tables(c,name,html,o,fit){const t=plain(html);if(fit)fitCols(t);const T=[...t.querySelectorAll('table')].map(x=>x.outerHTML).join('<div style="height:8px"></div>');const st=t.querySelector('.bb-stats');
    const sm=st?`<div class="sm">${[...st.children].map(d=>{const l=d.querySelector('.bb-lbl'),v=d.querySelector('b');return l&&v?`<span>${e(l.textContent)} <b>${e(v.textContent)}</b></span>`:''}).join('')}</div>`:'';
    return sec(o||'landscape',hd(c,name)+sm+T)}
  const safe=fn=>{try{return fn()}catch(z){return ''}};
  function cost(c){return window.GroveBBCost?safe(()=>tables(c,'Cost Report',GroveBBCost.pageFor({lv:'top'}))):''}
  function cash(c){return window.GroveBBCash?safe(()=>tables(c,'Cash Flow',GroveBBCash.pageFor({sub:'Cash Flow',view:'Plan',gran:'Weekly'}),'portrait')):''}
  function fin(c){return window.GroveBBCash?safe(()=>tables(c,'Financing',GroveBBCash.pageFor({sub:'Financing'}),'portrait',1)):''}
  function hot(c){if(!window.GroveBBCash)return '';let ks=[];try{ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b)}catch(z){}return ks.map(k=>safe(()=>tables(c,`Daily Hot Costs · Day ${ks.indexOf(k)+1}`,GroveBBCash.pageFor({sub:'Daily Hot Costs',hday:k}),'portrait'))).join('')}
  function exp(c){return window.GroveBBX?safe(()=>tables(c,'Expenses',GroveBBX.pageFor({sub:'Ledger',filt:'All'}),'',1)):''}
  function petty(c){const x=X_().X();const P=x.cards.filter(k=>k.kind==='PETTY');if(!P.length)return sec('portrait',hd(c,'Petty Cash')+'<div>No petty cash.</div>');
    return sec('portrait',hd(c,'Petty Cash')+P.map(k=>{const E=X_().entries(x).filter(r=>r.card===k.id);const sp=r2(E.reduce((s,r)=>s+r.amt,0));
      return `<h3>${e(k.name)} · held by ${e(k.holder||'')}</h3><div class="sm"><span>Float <b>${money(num(k.float)||0)}</b></span><span>Spent <b>${money(sp)}</b></span><span>Left <b>${X_().sm(r2((num(k.float)||0)-sp))}</b></span></div><table><thead><tr><th>Date</th><th>Vendor</th><th>What</th><th>Account</th><th>Receipt</th><th class="n">Amount</th></tr></thead><tbody>${E.map(r=>`<tr><td>${X_().md(r.dt)||'Day '+e(r.dpr||'')}</td><td>${e(r.ven)}</td><td>${e(r.desc)}</td><td>${e(X_().acctName(r.acct))}</td><td>${r.rc?'Yes':'No'}</td><td class="n">${X_().sm(r.amt)}</td></tr>`).join('')}</tbody></table>`}).join(''))}
  const BUILD={top:topsheet,acc:accounts,det:detail,nyu,catsum,cover,info,coa,tags,notes,cmp,setup,cost,cash,fin,hot,exp,petty};
  function src(){const c=cfg();const sel=BUD.concat(TRK).map(x=>x[0]).filter(k=>c.sel.includes(k)&&BUILD[k]);
    // the tracking parts render their own pages; keep the person's place in them
    let h=sel.map(k=>BUILD[k](c)).join('');{const t=document.createElement('div');t.innerHTML=h;t.querySelectorAll(':scope>section.prpage>*').forEach(x=>x.classList.add('bbp'));h=t.innerHTML}
    const w=wmCfgB(),bw=!!w.bw;const d=new Date(),date=`${d.getMonth()+1}/${d.getDate()}/${String(d.getFullYear()).slice(2)}`;const th=B().theme();
    document.documentElement.style.setProperty('--bbth',th);document.documentElement.style.setProperty('--bbti',B().tint(th));
    const v=(B().BB().vers.find(x=>x.id===c.v)||{}).name||'';
    return {h,sel:sel.map(k=>[k,NAME[k]]),opt:{bw,prep:w.prep&&w.name?`Prepared for ${e(w.name)} · ${date} · CF`:'',light:w.seal==='pages'?(bw?'wm_closed_bw_r14.png':'wm_closed_r14.png'):''},file:groveFile(sel.length===1?NAME[sel[0]].replace(/ ·.*/,''):'Budget',null,v)}}

  // ---------- CSV / Excel from the same tables
  function tablesOf(){const s=src();const t=document.createElement('div');t.innerHTML=s.h;const out=[];
    for(const sc of t.querySelectorAll('section.prpage')){const nm=(sc.querySelector('.prhd .s')||{}).textContent||'Report';const rows=[];
      for(const tb of sc.querySelectorAll('table'))for(const tr of tb.querySelectorAll('tr'))rows.push([...tr.children].filter(td=>!td.classList.contains('pdfonly')).map(td=>td.textContent.replace(/\s+/g,' ').trim()));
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
  // a real .xlsx workbook (Office Open XML, stored in a plain zip): one sheet per report, money as numbers in $ format
  function xlsx(T){const names=[];const sheets=T.map((t,i)=>{let n=(t.nm||'Sheet').replace(/[\\/?*\[\]:]/g,' ').slice(0,28);while(names.includes(n))n=n.slice(0,26)+' '+(i+1);names.push(n);
      const col=j=>{let s='';j++;while(j){const m=(j-1)%26;s=String.fromCharCode(65+m)+s;j=Math.floor((j-1)/26)}return s};
      const rows=t.rows.map((r,ri)=>`<row r="${ri+1}">${r.map((v,ci)=>{const ref=col(ci)+(ri+1);const isM=/^\(?[−-]?\$[\d,]+(\.\d+)?\)?$/.test(v);const isN=/^[−-]?[\d,]+(\.\d+)?%?$/.test(v)&&!/^0\d/.test(v);
        if(isM){let n=num(v.replace('−','-').replace(/[()]/g,''));if(/^\(/.test(v))n=-Math.abs(n);return `<c r="${ref}" s="${ri===0?2:1}"><v>${n}</v></c>`}
        if(isN&&!v.endsWith('%')){return `<c r="${ref}"${ri===0?' s="2"':''}><v>${num(v.replace('−','-'))}</v></c>`}
        return v===''?'':`<c r="${ref}" t="inlineStr"${ri===0?' s="2"':''}><is><t xml:space="preserve">${xe(v)}</t></is></c>`}).join('')}</row>`).join('');
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="14" customWidth="1"/><col min="2" max="2" width="44" customWidth="1"/><col min="3" max="12" width="16" customWidth="1"/></cols><sheetData>${rows}</sheetData></worksheet>`});
    const files=[{name:'[Content_Types].xml',text:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`},
      {name:'_rels/.rels',text:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`},
      {name:'xl/workbook.xml',text:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${names.map((n,i)=>`<sheet name="${xe(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`},
      {name:'xl/_rels/workbook.xml.rels',text:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${names.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${names.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`},
      {name:'xl/styles.xml',text:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;$&quot;#,##0.00;(&quot;$&quot;#,##0.00)"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf numFmtId="164" applyNumberFormat="1"/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>`}]
      .concat(sheets.map((x,i)=>({name:`xl/worksheets/sheet${i+1}.xml`,text:x})));
    const z=zip(files);return new Blob([z],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}

  function narrEdit(c){const L=B().LN(c.v),X=B().calc(L),C=B().chart(),N=B().BB().narr||{},ed=B().canEdit();const ks=Object.keys(X.cat).filter(k=>X.cat[k].t||(X.defCat||{})[k]);
    return X_().sec('prnarr','Budget Narrative',`${ks.filter(k=>N[k]).length} of ${ks.length} written`,`<div style="padding:0 14px 12px;display:flex;flex-direction:column;gap:8px">${ks.map(k=>`<label style="display:flex;flex-direction:column;gap:3px;font-weight:700">${k} · ${e(C[k].name)}<textarea class="bb-fld" rows="3" style="width:100%;resize:vertical;${N[k]?'font-weight:700':''}" placeholder="${e(narrDefault(k,L,X))}" ${ed?'':'disabled'} onchange="GroveBBPrint.narr('${k}',this.value)">${e(N[k]||'')}</textarea></label>`).join('')}</div>`)}
  // ---------- page
  let qT=null;function queue(){clearTimeout(qT);qT=setTimeout(()=>{const el=document.getElementById('bbPv');if(el&&cfg().sel.length&&fmt==='PDF')GrovePrint.preview(el,src)},60)}
  function html(){addCss();X_().addCss();const c=cfg(),b=B().BB(),ed=B().canEdit(),w=wmCfgB();const C=B().chart(),X=B().calc(B().LN(c.v));
    const box=(k,l)=>`<label><input type="checkbox" ${c.sel.includes(k)?'checked':''} onchange="GroveBBPrint.pick('${k}',this.checked)">${e(l)}</label>`;
    const grp=(id,t,L)=>X_().sec(id,t,`${L.filter(([k])=>c.sel.includes(k)).length} of ${L.length}`,`<div class="opt" style="padding:0 14px 12px">${L.map(([k,l])=>box(k,l)).join('')}</div>`);
    const pk=b.pkts||[];const cats=Object.keys(X.cat).filter(k=>X.cat[k].t);
    const left=`<div style="display:flex;flex-direction:column;gap:12px">
      ${X_().sec('prpk','Packets',pk.length||'',`<div class="chips">${pk.map(p=>`<button onclick="GroveBBPrint.pkt('${p.id}')">${e(p.name)}</button>`).join('')}${ed?`<button onclick="GroveBBPrint.pktAdd()">+ Packet</button>`:''}</div><details style="padding:0 14px 10px"><summary class="bb-lbl" style="cursor:pointer">Suggested</summary><div class="chips" style="padding:8px 0 0">${Object.keys(PRESETS).map(n=>`<button onclick="GroveBBPrint.preset('${n}')">${e(presetName(n))}</button>`).join('')}</div></details>`)}
      ${grp('prbud','Budget',BUD.filter(([k])=>k!=='nyu'||isNYU()))}${grp('prtrk','Tracking',TRK)}
      ${X_().sec('propt','Options','',`<div class="opt" style="padding:0 14px 12px;display:flex;flex-direction:column;gap:8px">
        <label>Version <select class="bb-fld" onchange="GroveBBPrint.set('v',this.value)">${b.vers.map(v=>`<option value="${v.id}" ${v.id===c.v?'selected':''}>${e(v.name)}</option>`).join('')}</select></label>
        ${c.sel.includes('cmp')?`<label>Compare with <select class="bb-fld" onchange="GroveBBPrint.set('cmp',this.value)">${b.vers.filter(v=>v.id!==c.v).map(v=>`<option value="${v.id}" ${v.id===c.cmp?'selected':''}>${e(v.name)}</option>`).join('')}</select></label>`:''}
        <span class="bb-lbl">Header</span><label><input type="checkbox" ${c.hdir?'checked':''} onchange="GroveBBPrint.set('hdir',this.checked)">Director</label><label><input type="checkbox" ${c.hprod?'checked':''} onchange="GroveBBPrint.set('hprod',this.checked)">Producer</label>
        <input class="bb-fld" style="width:100%" placeholder="Production company" value="${e(c.hco||'')}" onchange="GroveBBPrint.set('hco',this.value.trim())"><input class="bb-fld" style="width:100%" placeholder="Packet name" value="${e(c.hpk||'')}" onchange="GroveBBPrint.set('hpk',this.value.trim())">
        <span class="bb-lbl">Show</span><label><input type="checkbox" ${c.nofr?'':'checked'} onchange="GroveBBPrint.set('nofr',!this.checked)">Fringes column</label><label><input type="checkbox" ${c.noatl?'':'checked'} onchange="GroveBBPrint.set('noatl',!this.checked)">Above and below the line</label><label><input type="checkbox" ${c.items?'checked':''} onchange="GroveBBPrint.set('items',this.checked)">Items behind a line</label><label><input type="checkbox" ${c.nocream?'':'checked'} onchange="GroveBBPrint.set('nocream',!this.checked)">Cream rows</label><label><input type="checkbox" ${c.cols.includes('t')?'checked':''} onchange="GroveBBPrint.col('t')">Tags</label>
        <label><input type="checkbox" ${c.hz?'checked':''} onchange="GroveBBPrint.set('hz',this.checked)">Hide $0 lines</label>${c.labor?`<label><input type="checkbox" checked onchange="GroveBBPrint.set('labor',this.checked)">Labor accounts only</label>`:''}<label><input type="checkbox" ${c.def?'checked':''} onchange="GroveBBPrint.set('def',this.checked)">Show deferred</label>
        <span class="bb-lbl">Departments</span><div class="chips" style="padding:0"><button class="${!c.deps.length?'on':''}" onclick="GroveBBPrint.dep('')">All</button>${cats.map(k=>`<button class="${c.deps.includes(k)?'on':''}" onclick="GroveBBPrint.dep('${k}')">${e(C[k].name)}</button>`).join('')}</div>
        <span class="bb-lbl">Columns</span><div class="chips" style="padding:0">${COLS.map(([k,l])=>`<button class="${c.cols.includes(k)?'on':''}" onclick="GroveBBPrint.col('${k}')">${l}</button>`).join('')}</div></div>`,'',false)}
      ${X_().sec('prwm','Watermark',w.seal==='pages'||w.prep?'On':'Off',`<div class="opt" style="padding:0 14px 12px">
        <label><input type="checkbox" ${w.seal==='pages'?'checked':''} onchange="GroveBBPrint.wm('seal',this.checked)">Seal on every page</label><label><input type="checkbox" ${w.prep?'checked':''} onchange="GroveBBPrint.wm('prep',this.checked)">Prepared for</label>
        ${w.prep?`<input class="bb-fld" style="width:100%" placeholder="Name" value="${e(w.name||'')}" onchange="GroveBBPrint.wm('name',this.value)">`:''}<label><input type="checkbox" ${w.bw?'checked':''} onchange="GroveBBPrint.wm('bw',this.checked)">Black &amp; white</label><label><input type="checkbox" ${w.mark===false?'':'checked'} onchange="GroveBBPrint.wm('mark',this.checked)">Clementine Films • The Grove</label></div>`,'',false)}</div>`;
    const s=c.sel.length;
    const right=`<div style="display:flex;flex-direction:column;gap:10px"><div class="bb-bar"><b id="prCount"></b><div class="r"><button class="bb-btn o" ${s?'':'disabled'} onclick="GroveBBPrint.go()">${fmt==='PDF'?'Print or save as PDF':fmt==='CSV'?(s>1?'Download CSVs (zip)':'Download CSV'):'Download Excel'}</button></div></div>
      ${fmt==='PDF'?`<div class="pv" id="bbPv">${s?'':'<div class="bb-empty">Tick a report.</div>'}</div>`:`<div class="bb-card" style="padding:16px;font-weight:700">${s?`${s} report${s===1?'':'s'} · ${fmt==='CSV'?'one .csv each':'one sheet each'}`:'Tick a report.'}</div>`}</div>`;
    setTimeout(queue,0);
    return `<div class="bb-bar"><h1 class="bb-h1">Print &amp; Reports</h1>${X_().seg(['CSV','Excel','PDF'],fmt,'GroveBBPrint.fmt')}</div><div class="bbpr">${left}${right}</div>`}

  const api={src,srcFor(sel){addCss();X_().addCss();try{B().addCss()}catch(x){}OV={sel};try{return src()}finally{OV=null}},
    fmt(f){fmt=f;B().render2()},pick(k,on){setCfg(c=>{const s=new Set(c.sel);on?s.add(k):s.delete(k);c.sel=[...s]})},set(k,v){setCfg(c=>{c[k]=v})},
    dep(k){setCfg(c=>{if(!k){c.deps=[];return}const s=new Set(c.deps);s.has(k)?s.delete(k):s.add(k);c.deps=[...s]})},col(k){setCfg(c=>{const s=new Set(c.cols);s.has(k)?s.delete(k):s.add(k);c.cols=COLS.map(x=>x[0]).filter(x=>s.has(x))})},
    wm(k,v){const w=wmCfgB();if(k==='seal')w.seal=v?'pages':'stamp';else w[k]=v;wmSave(w);B().render2()},
    preset(n){const p=PRESETS[n]();setCfg(c=>{c.sel=p.sel.slice();c.hz=false;c.labor=!!p.labor;c.deps=[];if(p.cols)c.cols=p.cols.slice()})},
    narr(k,v){B().mutBB(b=>{b.narr=Object.assign({},b.narr||{});const t=String(v).trim();if(t)b.narr[k]=t;else delete b.narr[k]},1);queue()},
    pkt(id){const p=(B().BB().pkts||[]).find(x=>x.id===id);if(!p)return;setCfg(c=>{Object.assign(c,JSON.parse(JSON.stringify(p.c)))})},
    pktAdd(nm){if(!nm){B().ask('Name this packet','',n=>GroveBBPrint.pktAdd(n));return}const c=cfg();B().mutBB(b=>{b.pkts=(b.pkts||[]).concat([{id:B().nid(),name:nm.slice(0,40),c:{sel:c.sel,hz:c.hz,def:c.def,deps:c.deps,cols:c.cols}}])},1)},
    go(){if(fmt==='PDF'){const b=document.querySelector('.bbpr .bb-btn.o');if(b){b.textContent='Preparing Pages';b.disabled=true}setTimeout(()=>GrovePrint.print(src).then(()=>B().render2(),()=>B().render2()),30);return}const {T,file}=tablesOf();if(!T.length)return;
      if(fmt==='CSV'){if(T.length===1)dl(file+'.csv',new Blob([csvOf(T[0].rows)],{type:'text/csv'}));else dl(file+'.zip',zip(T.map((t,i)=>({name:`${String(i+1).padStart(2,'0')} ${t.nm.replace(/[\\/:*?"<>|]/g,' ')}.csv`,text:csvOf(t.rows)}))))}
      else dl(file+'.xlsx',xlsx(T))},xlsx,tablesOf};
  window.GroveBBPrint=api;
  const reg=()=>{if(!window.GroveBBMore){setTimeout(reg,50);return}GroveBBMore.reg('Print & Reports',{html})};reg();
})();
