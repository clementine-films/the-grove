/* The Grove · four prints in one look: Chain Of Title, Set Needs, Contact List, Scene Breakdown.
   Approved by Arsh Dhillon Dec 21, 2026 (8:09 PM); the mock design/print-four is the spec.
   White header with one line under it, half-inch margins, black and cream until a theme color is applied for the
   production's sheets (then the color takes over), one small line on later pages, and the footer. The Clementine Films tag
   in these prints' footer has its own switch and starts off (wm.markH); every other print keeps wm.mark.
   A tool hands over its data; GroveHouse.sec(doc) returns a <section> GrovePrint lays out through GroveHouse.lay, so a
   preview, a package, the Wrap Book and Delivery Paper all get the same pages.
     doc {run, foot, soft, b:[{k:'bar'|'sub'|'ch'|'row'|'end'|'page'|'', h}], fill(page)}
   Kinds: bar = a section, sub = a group, ch = column heads. They come along onto the next page ("Continued") and never sit
   alone at the foot of one. */
(function(){
  'use strict';
  const e=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const T=s=>String(s==null?'':s).replace(/\s+/g,' ').trim();
  const cap=s=>String(s||'').replace(/(^|[\s(/–-])([a-zà-ÿ])/g,(m,a,b)=>a+b.toUpperCase());
  // set names and statuses typed in capitals read in Title Case; words with their own capitals are left alone
  const tc=s=>{s=String(s||'');return s===s.toUpperCase()?cap(s.toLowerCase()):cap(s)};
  const D0=s=>/^\d{4}-\d\d-\d\d/.test(s||'')?new Date(String(s).slice(0,10)+'T12:00'):null;
  const fd=(s,o)=>{const d=D0(s);return d?d.toLocaleDateString('en-US',o):''};
  const md=s=>fd(s,{month:'short',day:'numeric'}),wd=s=>fd(s,{weekday:'short',month:'short',day:'numeric'}),dy=s=>fd(s,{month:'short',day:'numeric',year:'numeric'});
  const nowD=()=>new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
  const film=()=>(typeof PROD!=='undefined'&&PROD&&PROD.title)||'Untitled';
  const wm=()=>{try{return wmCfgB()}catch(x){return {}}};
  // black and cream until a color is picked for the production's sheets
  function theme(){try{const h=GroveShell.handle(),r=h&&h.get('cslay'),d=r&&r.d;if(d&&/^#[0-9a-f]{6}$/i.test(d.theme||'')&&(d.themeOn||d.theme.toLowerCase()!=='#bd5103'))return d.theme.toLowerCase()}catch(x){}return '#111111'}

  // ---------- options kept on this computer: the credit tag, the watermarks, the signed papers
  const DEF={markH:false,conf:true,rDraft:true,rConf:false,rPap:true};
  const on=k=>{const v=wm()[k];return v==null?DEF[k]:!!v};
  function opt(k,v){const w=wm();w[k]=!!v;wmSave(w);render()}
  const LAB={markH:'Clementine Films Credit',conf:'Confidential Watermark',rDraft:'Draft Watermark',rConf:'Confidential Watermark',rPap:'Signed Papers Behind It'};
  const ck=k=>`<label class="gp-bw"><input type="checkbox" ${on(k)?'checked':''} onchange="GroveHouse.opt('${k}',this.checked)"> ${LAB[k]}</label>`;
  const toggles=ks=>`<label class="gp-bw"><input type="checkbox" ${wm().bw?'checked':''} onchange="GrovePrint.setBW(this.checked)"> Black &amp; White</label>`+(ks||['markH']).map(ck).join('');

  // ---------- the person's own vendor list (their account only): address, phone and email for the lists that need them
  let DIR=null;
  const cur=a=>{if(!Array.isArray(a))return T(a);const x=a.find(y=>y&&y.cur)||a[0];return x?T(x.v!=null?x.v:x):''};
  async function loadDir(){try{const c=window.CFAccount&&CFAccount.collection('grove');if(!c){DIR=DIR||{};return DIR}const q=await Promise.race([c.where('kind','==','pv').get(),new Promise((r,j)=>setTimeout(()=>j(new Error('slow')),4000))]);const M={};
      q.docs.forEach(d=>{const o=d.data();if(o.type!=='vendor')return;const n=T(o.company||o.contact);if(n)M[n.toLowerCase()]={n,type:T(o.vtype),contact:T(o.contact),phone:cur(o.phone),email:cur(o.email),addr:cur(o.address)}});DIR=M}catch(x){DIR=DIR||{}}return DIR}
  const vendor=n=>(DIR||{})[T(n).toLowerCase()]||null;

  // ---------- look: every class is prefixed so no screen style reaches a page
  const css=`.G{font-family:"EB Garamond",Garamond,serif;font-weight:600}
.hd{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;border-bottom:2px solid var(--t);padding-bottom:10px;margin-bottom:14px}
.hd h1{font:600 44px/1 "EB Garamond",serif;margin:0;letter-spacing:-.2px}.hd .s{font:italic 600 20px/1.2 "EB Garamond",serif;margin-top:5px}
.hd .r{text-align:right;font:700 13px/1.45 Lato,sans-serif;flex:none}.hd .r b{display:block;font:600 24px/1.15 "EB Garamond",serif}
.draft{color:#b00012;font:italic 600 38px/1 "EB Garamond",serif}
.run{display:flex;justify-content:space-between;font:700 11.5px Lato,sans-serif;border-bottom:1.5px solid var(--t);padding-bottom:6px;margin-bottom:12px}
.bar{background:var(--t);color:#fff;display:flex;justify-content:space-between;align-items:center;padding:4px 9px;font:600 18.5px/1.15 "EB Garamond",serif;margin-top:11px}.bar span{font:700 12px Lato,sans-serif}.pgc>.bar:first-child,.hd+.bar,.run+.bar{margin-top:0}
.sub{background:var(--t2);padding:4px 9px;font:900 12px/1.3 Lato,sans-serif;display:flex;justify-content:space-between;gap:12px}.sub span{font-weight:700}
.ch{background:var(--t1);font:700 11px/1.3 Lato,sans-serif;padding:4px 9px}.row{border-bottom:1px solid var(--ln);padding:6px 9px;align-items:start}.row small{display:block;font-size:11.5px}
.ch,.row{display:grid;gap:10px}
.facts{display:grid;grid-template-columns:118px 1fr 90px 1fr;border:1px solid #111;border-width:1px 0 0 1px;margin-bottom:14px}.facts>*{border:1px solid #111;border-width:0 1px 1px 0;padding:4px 9px}.facts dt{background:var(--t);color:#fff;border-bottom-color:var(--ln);font:700 11.5px/1.4 Lato,sans-serif}.facts dt:nth-last-of-type(-n+2){border-bottom-color:#111}.facts dd{margin:0;font-size:13px}.facts dd.big{font:600 18px/1.1 "EB Garamond",serif}
/* chain */
.soft .bar{background:var(--t2);color:#111;border-top:1.5px solid var(--t)}
.cg{grid-template-columns:36px 74px 142px 132px 116px 1fr;gap:8px}.cg .no{font:600 21px/1 "EB Garamond",serif}.row.cg{padding:3.5px 9px;font-size:12px}
.say{border:1px solid #111;padding:7px 11px;font:600 15.5px/1.3 "EB Garamond",serif}
.stamp{position:absolute;right:0;top:0;background:var(--t);color:#fff;padding:8px 16px;font:600 24px/1 "EB Garamond",serif}.papr{position:relative;height:914px}.papr img{display:block;max-width:100%;max-height:914px;margin:0 auto}.papr p{margin:0;padding-top:120px;text-align:center;font-size:15px;overflow-wrap:anywhere}.papr p b{display:block;font:600 26px/1.2 "EB Garamond",serif;margin-bottom:14px}
/* needs */
.ng{grid-template-columns:20px 38px 1fr 92px 150px;align-items:center}.row.ng{padding:4.5px 9px;font-size:13px}.ng .n{font-weight:700;font-size:14.5px}.ng .q{font:600 20px/1 "EB Garamond",serif;text-align:right}.bx{width:17px;height:17px;border:1.5px solid #111;display:block}
.back{border:1.5px solid #111;margin-top:10px}.back>b{display:block;padding:5px 9px;font:900 12px Lato,sans-serif;border-bottom:1.5px solid #111}.back .row{padding:4.5px 9px}.back .row:last-child{border:0}.bg2{grid-template-columns:20px 38px 1fr 252px;align-items:center}
/* contacts */
.lg{grid-template-columns:216px 160px 116px 1fr}.row.lg{padding:3.1px 9px;font-size:13px}.lg .k{font-weight:700}
/* breakdown */
.tl{display:flex;justify-content:space-between;align-items:baseline;gap:24px;margin-bottom:9px;font:600 21px/1.1 "EB Garamond",serif}.tl i{display:inline-block;width:13px;height:13px;margin-right:8px}.tl em{font-style:italic}
.sh{display:grid;grid-template-columns:auto minmax(0,1fr) 184px;gap:18px;align-items:center;border-bottom:2px solid var(--t);padding-bottom:12px;margin-bottom:12px}.sh .no{min-width:104px;height:88px;border:1.5px solid #111;padding:0 14px;display:grid;place-items:center;font:600 66px/1 "EB Garamond",serif}.sh h1{font:600 29px/1.05 "EB Garamond",serif;margin:0;text-wrap:balance}.sh h1.long{font-size:24px}.sh h1 span{display:inline-block;max-width:100%;overflow-wrap:anywhere}.sh .s{font:700 14px/1.4 Lato,sans-serif;margin-top:7px;display:flex;flex-wrap:wrap;gap:2px 24px}.sh .s span{white-space:nowrap}.sh .s i{font-style:normal;font-weight:400}
.f5{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;border:1px solid #111;margin-bottom:12px}.f5 div{padding:5px 9px;border-left:1px solid #111;font-size:13.5px;font-weight:700}.f5 div:first-child{border:0}.f5 span{display:block;font:700 11px Lato,sans-serif;font-weight:400}
.sh .ct{align-self:stretch;border-left:1px solid #111;padding-left:14px;font-size:13.5px}.sh .ct span{display:block;font-size:11px}.sh .ct b{display:block}.sh .ct.two{columns:2;column-gap:8px;font-size:12px}.sh .ct.two span{column-span:all}
/* typed by hand on the page */
.f5>div{min-width:0}.f5 p{margin:0;min-height:18px;font-weight:400;white-space:pre-wrap;overflow-wrap:anywhere}
.nyu p{margin:0;min-height:18px;font-size:13.5px;white-space:pre-wrap;overflow-wrap:anywhere}
/* safety, its own full-width section under the departments */
.ft{margin-top:6px}.ft .dc{margin:0}.nyu{padding:6px 8px 0}.nyu.big{display:grid;grid-template-columns:48px minmax(0,1fr) minmax(0,1.4fr);gap:14px}.nyu span{display:block;font-size:11px}
.lv{font:700 15px/1.3 Lato,sans-serif}
.dn{font-weight:700}
.syn{font:600 20px/1.3 "EB Garamond",serif;margin:0 0 14px}
.qq{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:12px;align-items:end;padding-top:7px}.qq b{font:600 19.5px/1.2 "EB Garamond",serif}.qq i{border-bottom:1px solid #111;height:22px}
.tb{display:grid;grid-template-columns:150px 74px 104px 98px 112px 1fr;border:1px solid #111;border-width:1px 0 0 1px}.tb>*{border:1px solid #111;border-width:0 1px 1px 0;padding:9px 8px;min-height:48px;font-size:14px}.tb .h{background:var(--t);color:#fff;font:700 12.5px Lato,sans-serif;min-height:0;padding:5px 8px}.tb .i{font-weight:700;font-size:15.5px}.tb .i small{display:block;font:400 12px Lato,sans-serif}
.h3{color:var(--t);font:600 21px/1 "EB Garamond",serif;margin:17px 0 7px}
.wl i{display:block;border-bottom:1px solid #111;height:27px}
.sumline{font:700 13px Lato,sans-serif;margin:10px 0 0}.nt.at{position:absolute;left:0;right:0;bottom:0;margin:0}
/* departments, three across */
.c3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 21px;align-items:start}.dc{margin-bottom:16px}.dc h3{margin:0;border-bottom:2px solid var(--t);padding:0 8px 5px;font:600 21px/1.1 "EB Garamond",serif;display:flex;align-items:center;gap:8px}.dc h3 i{width:11px;height:11px;flex:none}
.dc .it{padding:8px 8px 0;font-size:14px;line-height:1.35}.dc .it b{font-size:15px}.dc .it p{margin:2px 0 0;font-size:13.5px}.dc .it.s{padding-top:5px}.dc .im{display:grid;grid-template-columns:20px minmax(0,1fr);gap:6px;padding-top:7px}.dc .im>span{font-weight:700;font-size:15px;text-align:right}.dc .im p{font-size:13px;margin-top:1px}.dc h4{margin:8px 8px 0;padding-bottom:2px;border-bottom:1px solid var(--ln);font:900 12px/1.3 Lato,sans-serif}.dc h4+.im{padding-top:4px}.dc .dn{margin:8px 8px 0;font-size:13.5px}
/* questions for every department, last on the page, each with a full line under it */
.qr{display:grid;grid-template-columns:112px minmax(0,1fr);gap:0 12px;align-items:baseline;padding-top:8px}.qr span{font-weight:700;font-size:13px}.qr b{font:600 18px/1.2 "EB Garamond",serif}.qr i{grid-column:1/-1;border-bottom:1px solid #111;height:27px}
`;
  const pre=c=>c.replace(/\/\*[\s\S]*?\*\//g,'').split('}').map(r=>{const i=r.indexOf('{');if(i<0)return '';const sel=r.slice(0,i).trim();if(!sel)return '';
    return sel.split(',').map(s=>{s=s.trim().replace(/\.(?!pgc\b)([a-zA-Z][\w-]*)/g,'.hz-$1');return s.startsWith('.hz-soft ')?'.pgx.hz'+s:'.pgx.hz '+s}).join(',')+r.slice(i)+'}'}).join('\n').replace(/\.pgx\.hz\.hz-soft/g,'.pgx.hz.hz-soft');
  const RESET=`.pgx.hz{--ln:#cfc4b4;color:#111;font:400 12.5px/1.35 Lato,sans-serif;font-variant-numeric:lining-nums tabular-nums;padding:0!important}
.pgx.hz.ink{--t1:#f7f1e4;--t2:#e9dfca}
.pgx.hz .pgc{position:absolute;left:48px;right:48px;top:48px;height:918px;overflow:visible;display:block}
.pgx.hz .pgc *{box-sizing:border-box;letter-spacing:0;text-transform:none}
.pgx.hz .pgc :where(h1,h2,h3,h4,p,dl,dt,dd,header,section){background:none;border:0;padding:0;margin:0;color:inherit;min-width:0;max-width:none;box-shadow:none;position:static;height:auto}
.pgx.hz .pgc :where(b,i,em,span,small){color:inherit}
.pgx.hz .pgf{left:48px;right:48px;bottom:36px;height:auto;padding:0;display:flex;align-items:center;gap:16px;font:700 10.5px Lato,sans-serif;color:#111}
.pgx.hz .pgf .mk{background:var(--t);color:#fff;padding:4px 9px;font:700 10.5px Lato,sans-serif;letter-spacing:0}.pgx.hz.ink .pgf .mk{background:#bd5103}.pgx.hz.bw .pgf .mk{background:#111}
.pgx.hz .pgf .nm{flex:1;text-align:center;color:#111}.pgx.hz .pgf .nm:first-child{text-align:left}`;
  {const s=document.createElement('style');s.textContent=RESET+'\n'+pre(css);document.head.appendChild(s)}
  const px=h=>String(h).replace(/(<[a-z][^>]*?\sclass=")([^"]*)"/g,(m,a,c)=>a+c.split(/\s+/).filter(Boolean).map(k=>k.startsWith('hz-')?k:'hz-'+k).join(' ')+'"');

  // ---------- pages
  const DOCS=new Map();let dn=0;
  function sec(doc){const id='h'+(++dn);DOCS.set(id,doc);if(DOCS.size>60)DOCS.delete(DOCS.keys().next().value);return `<section class="prpage portrait" data-hs="${id}"></section>`}
  const LIM=918;
  // the color's two lighter tints, as plain colors so Black & White can turn them gray
  const mix=(h,f)=>'#'+[1,3,5].map(i=>Math.round(255+(parseInt(h.slice(i,i+2),16)-255)*f).toString(16).padStart(2,'0')).join('');
  function newPage(host,bw,soft){const t=theme();const p=document.createElement('section');p.className='prpage pgx portrait hz'+(bw?' bw':'')+(t==='#111111'?' ink':'')+(soft?' hz-soft':'');p.style.cssText=`width:8.5in;height:11in;min-height:11in;--t:${t}${t==='#111111'?'':`;--t1:${mix(t,.13)};--t2:${mix(t,.32)}`}`;
    const c=document.createElement('div');c.className='pgc';c._h=LIM+'px';p.appendChild(c);host.appendChild(p);return {p,c,ori:'portrait'}}
  async function lay(id,host,bw,tick){const doc=DOCS.get(id);if(!doc)return [];const out=[];let pg,pc,bar='',sub='',ch='';
    const fresh=first=>{pg=newPage(host,bw,doc.soft);pc=pg.c;out.push(pg);if(!first)add(`<div class="run"><span>${e(doc.run)}</span><span>${e(film())}</span></div>`)};
    const add=h=>{pc.insertAdjacentHTML('beforeend',px(h));return pc.lastElementChild};
    const H=()=>{const l=pc.lastElementChild;return l?l.offsetTop+l.offsetHeight:0};
    const more=z=>{const n=[...z.childNodes].find(x=>x.textContent.trim());if(n)n.textContent+=' · Continued'};
    // departments in columns: as many as fit here, the rest on the next page
    const place=L=>{L=L.flatMap(short);while(L.length){let n=L.length;while(n){add(cols(L.slice(0,n)));if(H()<=LIM+14)break;pc.lastElementChild.remove();n--}
        if(!n){const c=pc.children;if(c.length===0||(c.length===1&&c[0].classList.contains('hz-run'))){add(cols(L.slice(0,1)));n=1}else{const hd=pc.lastElementChild,own=hd&&hd.classList.contains('hz-h3');if(own)hd.remove();fresh(false);if(own)pc.appendChild(hd);continue}}
        L=L.slice(n);if(L.length)fresh(false)}};
    fresh(true);
    for(let i=0;i<doc.b.length;i++){const b=doc.b[i];if(b.k==='page'){if(pc.children.length)fresh(true);bar=sub=ch='';if(tick)await tick(i/doc.b.length);continue}
      if(b.cols){place(b.cols);continue}
      // a heading needs the row after it on the same page
      const test=[];let x=i;do{test.push(doc.b[x].cols?{h:cols(doc.b[x].cols.slice(0,3))}:doc.b[x]);x++}while(x<doc.b.length&&['bar','sub','ch'].includes(doc.b[x-1].k)&&doc.b[x].k!=='page');
      const n0=pc.children.length;test.forEach(z=>add(z.h));const over=H()>LIM;while(pc.children.length>n0)pc.lastElementChild.remove();
      if(b.k==='bar'){bar=b.h;sub=ch=''}
      if(over&&n0>=1&&!(n0===1&&pc.firstElementChild.classList.contains('hz-run'))){fresh(false);if(b.k!=='bar'&&bar)more(add(bar));if(b.k!=='bar'&&b.k!=='ch'&&ch)add(ch);if(b.k==='row'&&sub)more(add(sub))}
      if(b.k==='sub')sub=b.h;if(b.k==='ch')ch=b.h;if(b.k==='end')sub='';
      add(b.h);if(tick&&i%25===24)await tick(i/doc.b.length)}
    out.forEach(o=>{if(doc.fill)doc.fill(o.p);o.foot=doc.foot||doc.run;o.house=1});return out}
  const foot=(b,i,n,prep)=>`${on('markH')?'<span class="mk">Clementine Films • The Grove</span>':''}<span class="nm">${e(film())} · ${e(b.foot)}${prep&&/^Prepared/.test(prep)?' · '+prep:''}</span><span>${nowD()}</span><span>Page ${i+1} of ${n}</span>`;
  const head=(t,s,r)=>`<header class="hd"><div><h1>${e(t)}</h1><div class="s">${e(s)}</div></div><div class="r">${r||''}</div></header>`;

  // ---------- Contact List {conf, secs:[{n, first, r:[{g, a, sm, n, cell, email}]}]}
  function contact(d){const b=[{h:head('Contact List',film(),(on('conf')?'<b>Confidential</b>':'')+nowD())}];
    for(const s of d.secs){if(!s.r.length)continue;b.push({k:'bar',h:`<div class="bar">${e(s.n)}</div>`},{k:'ch',h:`<div class="ch lg"><span>${e(s.first||'Role')}</span><span>Name</span><span>Cell</span><span>Email</span></div>`});let g='';
      for(const r of s.r){if((r.g||'')!==g){g=r.g||'';if(g)b.push({k:'sub',h:`<div class="sub"><b>${e(g)}</b></div>`})}
        b.push({k:'row',h:`<div class="row lg"><span class="k">${e(r.a)}${r.sm?`<small style="font-weight:400">${e(r.sm)}</small>`:''}</span><span>${e(r.n)}</span><span>${e(r.cell)}</span><span style="overflow-wrap:anywhere">${e(r.email)}</span></div>`})}}
    if(b.length===1)b.push({h:'<p class="syn">No One With A Name Yet</p>'});
    return sec({run:'Contact List'+(on('conf')?' · Confidential':''),b})}

  // ---------- Set Needs {title, sub, dates:[big, small], run, days:[{t, info, groups:[{g, info, r:[{q,n,sc,who}]}], back:{t, r:[{q,n,w}]}}]}
  function needs(d){const b=[{h:head(d.title,d.sub,`<b>${e(d.dates[0])}</b>${e(d.dates[1])}`)}];
    const row=r=>({k:'row',h:`<div class="row ng"><i class="bx"></i><span class="q">${e(r.q)}</span><span class="n">${e(r.n)}</span><span>${r.sc?'Sc '+e(r.sc):''}</span><span>${e(r.who)}</span></div>`});
    for(const y of d.days){if(!y.groups.length&&!(y.back&&y.back.r.length))continue;b.push({k:'bar',h:`<div class="bar">${e(y.t)}<span>${e(y.info||'')}</span></div>`});
      for(const g of y.groups){b.push({k:'sub',h:`<div class="sub"><b>${e(g.g)}</b><span>${e(g.info||'')}</span></div>`});g.r.forEach(r=>b.push(row(r)))}
      if(y.back&&y.back.r.length){const R=y.back.r;for(let i=0;i<R.length;i+=12)b.push({k:'end',h:`<div class="back"><b>${e(y.back.t)}${i?' · Continued':''}</b>${R.slice(i,i+12).map(r=>`<div class="row bg2"><i class="bx"></i><span class="G" style="font-size:20px;line-height:1;text-align:right">${e(r.q)}</span><span style="font-weight:700;font-size:14px">${e(r.n)}</span><span>${e(r.w)}</span></div>`).join('')}</div>`})}}
    if(b.length===1)b.push({h:'<p class="syn">Nothing Is Needed On Set Yet</p>'});
    return sec({run:d.run,b})}

  // ---------- Chain Of Title {mark, draft, facts:[[l,v,big]], steps, crew, reg, lim:[{no,d,f,t,p,r}], clear, pages:[{no,p,img|link}]}
  function chain(d){const col=x=>({k:'ch',h:`<div class="ch cg">${x.map(y=>`<span>${y}</span>`).join('')}</div>`});
    const row=x=>({k:'row',h:`<div class="row cg"><span class="no">${x.no||''}</span><span>${e(x.d)}</span><b>${e(x.f)}</b><span>${e(x.t)}</span><span>${e(x.p)}</span><span>${e(x.r)}</span></div>`});
    const b=[{h:head(film(),'Chain Of Title',d.mark==='Draft'?'<div class="draft">Draft</div>':d.mark?`<b>${e(d.mark)}</b>`:'')},
      {h:`<dl class="facts">${d.facts.map(([l,v,big])=>`<dt>${e(l)}</dt><dd${big?' class="big"':''}>${v}</dd>`).join('')}</dl>`}];
    const S=(n,h,R)=>{if(R.length)b.push({k:'bar',h:`<div class="bar">${n}</div>`},col(h),...R.map(row))};
    const H=['Paper','Signed','From','To','Signed Paper','Rights'];S('Story And Screenplay',H,d.steps);S('Other Creative Work',H,d.crew);
    S('Registrations',['Paper','Date','Registered With','Work','Kind','Number'],d.reg);S('Limits On Use',['Paper','Ends','What','Limit','Signed Paper',''],d.lim);
    if(d.clear)b.push({k:'bar',h:'<div class="bar">Clearances</div>'},{h:`<div class="say">${e(d.clear)}</div>`});
    for(const x of d.pages||[])b.push({k:'page'},{h:`<div class="papr">${x.img?`<img src="${x.img}" alt="">`:`<p><b>${e(x.p)}</b>${e(x.link||'')}</p>`}<div class="stamp">Paper ${x.no}</div></div>`});
    return sec({soft:1,run:'Chain Of Title'+(d.mark?' · '+d.mark:''),b})}

  // ---------- Scene Breakdown: meeting pages (dep '') or one department's packet
  const catCol=c=>(typeof CATCOL!=='undefined'&&CATCOL[c])||'#111';
  // a department with more items than a column holds carries on in another
  function short(x){const d=document.createElement('div');d.innerHTML=x.h;const K=[...d.children];if(K.length<=16)return [x];const out=[];let c=null,n=0,g=null;
    for(const k of K){if(k.tagName==='H4')g=k;if(!c||n>=16){c=document.createElement('div');out.push(c);if(n>=16&&g&&k!==g)c.appendChild(g.cloneNode(true));n=0}c.appendChild(k);n++}
    return out.map((c2,i)=>({c:x.c,n:x.n+(i?' · Continued':''),h:c2.innerHTML}))}
  // departments as Script Desk's breakdown sheet sets them: the name on top, its items under it, three across, each into the shortest column
  function cols(L){const Hh=[0,0,0],C=['','',''];let h=document.getElementById('prMeasure');const own=!h;if(own){h=document.createElement('div');h.style.cssText='position:absolute;left:-20000px;top:0;visibility:hidden';document.body.appendChild(h)}
    const m=document.createElement('section');m.className='pgx hz ink';m.style.cssText='--t:#111;width:816px;height:1056px';m.innerHTML='<div class="pgc"></div>';h.appendChild(m);
    L.forEach(x=>{const s=`<section class="dc"><h3>${x.c?`<i style="background:${catCol(x.c)}"></i>`:''}${e(x.n)}</h3>${x.h}</section>`;m.firstChild.innerHTML=`<div style="width:226px">${px(s)}</div>`;const t=m.firstChild.firstChild.offsetHeight,i=Hh.indexOf(Math.min(...Hh));C[i]+=s;Hh[i]+=t+16});m.remove();if(own)h.remove();
    return `<div class="c3">${C.map(c=>`<div>${c}</div>`).join('')}</div>`}
  const NONE=['Props','Wardrobe','Makeup & hair','Set dressing','Vehicles','Special equipment','Sound & music'];
  const SAFE='Safety / NYU level';
  const elsOf=sc=>((S[sc]||{}).els||[]).map(i=>EL[i]).filter(Boolean);
  const cats=()=>ECATS.map(c=>c.name);
  // which departments have something tagged anywhere, for the packet list
  function packets(){const u=new Set();for(const sc in S)elsOf(sc).forEach(x=>u.add(x.cat));return cats().filter(c=>u.has(c)&&!['Background','Day Players',SAFE].includes(c))}
  const detOf=(sc,id)=>((S[sc]||{}).eld||{})[id]||{};
  const counted=x=>{const c=ECATS.find(y=>y.name===x.cat)||{};return (+x.qty>1)||!!c.auto&&!['Production notes','Light / weather','Permit / insurance','Minors','Intimacy'].includes(x.cat)};
  const lowFirst=(t,i)=>i&&/^[A-Z][a-z]/.test(t)?t[0].toLowerCase()+t.slice(1):t;
  const pgT=n=>{n=+n||0;return ((n>=8?Math.floor(n/8)+' ':'')+(n%8?n%8+'/8':'')).trim()||'0'};
  function bgText(s,sc){const names=elsOf(sc).filter(x=>x.cat==='Background').map(x=>x.name).join(', ')||T((s.d||{}).Background);const n=+s.bg||0;return names?(/^\d/.test(names)||!n?names:n+' '+names):n?n+' Background':''}
  // NYU Special Scene Risk: the scene's own special scene tags (level, risk, note); a plain level typed as an element counts too
  function risks(sc){let ny=false;try{ny=GroveShell.isNYU()}catch(x){}if(!ny)return [];let R=[];try{R=GroveSpecial.items(sc).filter(x=>x.lv).map(x=>({lv:x.lv,risk:x.lab.replace(' — ',': '),note:x.note}))}catch(x){}
    for(const x of elsOf(sc).filter(y=>y.cat===SAFE)){const m=/(?:level|l)\s*([123])/i.exec(x.name)||/^([123])$/.exec(x.name.trim());const lv=m?+m[1]:0;const t=T(x.name.replace(/(?:nyu\s*)?(?:level|\bl)\s*[123]\s*[:·–—-]?\s*/i,''));if(!R.length||t)R.push({lv,risk:t,note:T(((S[sc]||{}).dnote||{})[SAFE])})}
    return R.sort((a,b)=>b.lv-a.lv)}
  function scenes(o){const dep=o.dep||'';const b=[];const day=sc=>{try{return dayOf(BOARD,sc)}catch(x){return null}};
    const depN=cap(dep);
    o.scs.forEach((sc,i)=>{const s=S[sc];const by={};elsOf(sc).forEach(x=>(by[x.cat]=by[x.cat]||[]).push(x));const bg=bgText(s,sc);const DN=s.dnote||{},Q=s.qs||{};
      const cast=(s.cast||[]).slice().sort(castCmp).filter(c=>CAST[c]).map(c=>castNo(c)+' - '+String(CAST[c].ch||'').toUpperCase()).concat((by['Day Players']||[]).map(x=>x.name.toUpperCase()));
      const slug=[`${T(s.ie)}. ${tc(T(s.set))}`.replace(/\s+[–-]\s+/g,' – '),tc(T(s.dn))].filter(Boolean).join(' – ');const st=T(s.story);const d=day(sc);const iso=d&&DAYS[d]&&DAYS[d].iso;
      const facts=[`<span>${pgT(s.e8)} ${+s.e8===8?'pg':'pgs'}</span>`,st?`<span><i>Story Day</i> ${e(st.replace(/^(day|night)\s*(?=\d)/i,'').replace(/\d+/g,m=>(/NIGHT/i.test(s.dn)?'N':'D')+m))}</span>`:'',s.pg?`<span><i>Script Page${/[-–]/.test(s.pg)?'s':''}</i> ${e(String(s.pg).replace(/\s*[-–]\s*/,' – '))}</span>`:'',s.loc&&!String(s.set).toLowerCase().includes(String(s.loc).toLowerCase())?`<span><i>Location</i> ${e(s.loc)}</span>`:'',o.shoot&&d?`<span><i>Shoot Day</i> ${d}${iso?', '+e(md(iso)):''}</span>`:''].join('');
      if(i)b.push({k:'page'});
      b.push({h:`<div class="tl"><span>${dep?`<i style="background:${catCol(dep)}"></i>`:''}Scene Breakdown${dep?' · '+e(depN):''}</span><em>${e(film())}</em></div>`},
        {h:`<header class="sh"><div class="no" style="background:${stripColor(s)};color:${stripFg(s)}${String(sc).length>3?';font-size:44px':''}">${e(sc)}</div><div><h1${slug.length>52?' class="long"':''}>${slug.split(' – ').map((x,j,a)=>`<span>${e(x)}${j<a.length-1?' –':''}</span>`).join(' ')}</h1><div class="s">${facts}</div></div><div class="ct${cast.length>4?' two':''}">${cast.length?`<span>Cast</span>${cast.map(c=>`<b>${e(c)}</b>`).join('')}`:''}</div></header>`});
      if(T(s.syn))b.push({h:`<p class="syn">${e(T(s.syn))}</p>`});
      if(T(s.setg)||T(s.kreq))b.push({h:`<div class="f5"><div><span>Setting</span><p>${e(s.setg||'')}</p></div><div><span>Key Requirements</span><p>${e(s.kreq||'')}</p></div></div>`});
      const R=risks(sc);const rb=R.length?`<div class="ft"><section class="dc"><h3><i style="background:${catCol(SAFE)}"></i>NYU Special Scene Risk</h3>${R.map(r=>`<div class="nyu${r.lv!==1||r.risk?' big':''}"><div><b class="lv">${r.lv?'L'+r.lv:''}</b></div>${r.lv!==1||r.risk?`<div><span>Risk</span><p>${e(r.risk)}</p></div><div><span>Note</span><p>${e(r.note)}</p></div>`:''}</div>`).join('')}</section></div>`:'';
      const nm=c=>cats().filter(x=>by[x]&&!['Background','Day Players',SAFE].includes(x)&&x!==c);
      if(!dep){const cs=nm('');const who=(s.cast||[]).filter(c=>CAST[c]).map(c=>String(CAST[c].ch||'')).filter(Boolean).sort((x,y)=>y.length-x.length);
        const its=c=>{let L=by[c].map(x=>{let w='',n=x.name;if(c==='Wardrobe'){const m=/^(.+?)[’']s\s+(.+)$/.exec(n)||/^(.+?)\s+·\s+(.+)$/.exec(n);if(m){w=m[1];n=m[2]}else{const k=who.find(z=>n.toLowerCase().startsWith(z.toLowerCase()+' '));if(k){w=tc(k);n=n.slice(k.length+1)}}}return {x,w:tc(w),n:n?n[0].toUpperCase()+n.slice(1):n}});
          if(c==='Wardrobe'){const G=[...new Set(L.map(y=>y.w))].sort((p,q)=>(p?0:1)-(q?0:1));L=G.flatMap(g=>L.filter(y=>y.w===g))}
          let wr='';return L.map(({x,w,n})=>{const t=detOf(sc,x.id);const look=[t.a,t.c,t.s,t.k].map(T).filter(Boolean).map(lowFirst).join(', ');const hw=w&&w!==wr?`<h4>${e(w)}</h4>`:'';wr=w;return `${hw}<div class="it im"><span>${counted(x)?x.qty||1:''}</span><div><b>${e(n)}</b>${look?`<p>${e(look)}</p>`:''}${T(t.w)?`<p>${e(T(t.w))}</p>`:''}</div></div>`}).join('')};
        const note=c=>T(DN[c])?`<p class="dn">Note: ${e(T(DN[c]))}</p>`:'';
        // a department note with nothing tagged still prints, under its department
        const all=cats().filter(c=>!['Background','Day Players',SAFE].includes(c)&&(by[c]||T(DN[c])));
        const L=all.map(c=>({c,n:cap(c),h:(by[c]?its(c):'')+note(c)}));
        if(bg){const m=/^(\d+) (.+)$/.exec(bg);const t=m?m[2]:bg;L.push({c:'Background',n:'Background',h:`<div class="it im"><span>${m?m[1]:''}</span><div><b>${e(t[0].toUpperCase()+t.slice(1))}</b></div></div>`+note('Background')})}
        if(L.length)b.push({cols:L});
        if(T(s.snote))b.push({h:`<p class="sumline">Scene Note: ${e(T(s.snote))}</p>`});if(rb)b.push({h:rb});
        const none=NONE.filter(c=>cats().includes(c)&&!cs.includes(c));if(none.length)b.push({h:`<p class="sumline nt">Nothing Tagged Yet: ${none.map(c=>e(cap(c))).join(', ')}</p>`});
        const ql=cats().concat(Object.keys(Q).filter(c=>!cats().includes(c))).flatMap(c=>(Q[c]||[]).map(T).filter(Boolean).map((q,j)=>`<div class="qr"><span>${j?'':e(cap(c))}</span><b>${e(q)}</b><i></i></div>`)).join('');
        b.push({k:'sub',h:`<div class="qs" data-k="${e(sc)}"><h2 class="h3">Questions</h2>${ql}</div>`},{h:`<div class="wl">${'<i></i>'.repeat(4)}</div>`})}
      else{const it=by[dep]||[];const HD=`<div class="tb">${['Item','Age','Color','Size','Condition','What It Does'].map(x=>`<div class="h">${x}</div>`).join('')}`;
        const cell=x=>{const t=detOf(sc,x.id);return `<div class="i">${e(x.name)}${counted(x)?`<small>Quantity ${x.qty||1}</small>`:''}</div>${['a','c','s','k','w'].map(f=>`<div>${e(T(t[f]))}</div>`).join('')}`};
        const bl='<div></div>'.repeat(6);const RW=it.map(cell).concat(Array.from({length:it.length?2:4},()=>bl));for(let j=0;j<RW.length;j+=7)b.push({h:HD+RW.slice(j,j+7).join('')+'</div>'});
        if(T(DN[dep]))b.push({h:`<p class="sumline">Note: ${e(T(DN[dep]))}</p>`});
        const q=(Q[dep]||[]).map(T).filter(Boolean);b.push({k:'sub',h:'<h2 class="h3">Questions</h2>'},{h:`<div>${q.map(z=>`<div class="qq"><b>${e(z)}</b><i></i></div>`).join('')}<div class="wl"><i></i><i></i></div></div>`});
        const ot=nm(dep).map(c=>({c,n:cap(c),h:by[c].map(x=>`<div class="it s">${e(x.name)}</div>`).join('')}));if(bg)ot.push({c:'Background',n:'Background',h:`<div class="it s">${e(bg)}</div>`});if(T(s.snote))ot.push({n:'Scene Note',h:`<div class="it s">${e(T(s.snote))}</div>`});
        if(ot.length)b.push({k:'sub',h:'<h2 class="h3">Other Departments</h2>'},{cols:ot});if(rb)b.push({h:rb});
        b.push({k:'sub',h:`<div class="qs" data-k="${e(sc)}"><h2 class="h3">Notes</h2></div>`},{h:'<div class="wl"><i></i></div>'})}});
    if(!b.length)b.push({h:head('Scene Breakdown',film(),'')},{h:'<p class="syn">No Scenes Yet</p>'});
    return sec({run:'Scene Breakdown'+(dep?' · '+depN:''),b,
      // the last line stays at the foot of the page; blank lines fill the room above it
      fill(p){const c=p.querySelector('.pgc');const rn=c.querySelector('.hz-run span'),no=c.querySelector('.hz-sh .hz-no');if(no)this.at=no.textContent;if(rn&&this.at)rn.textContent+=' · Scene '+this.at;
        const nt=c.querySelector('.hz-nt'),lim=916-(nt?nt.offsetHeight+10:0);if(nt)nt.remove();const w=c.lastElementChild&&c.lastElementChild.classList.contains('hz-wl')?c.lastElementChild:null;
        if(w)while(w.offsetTop+w.offsetHeight+27<=lim)w.insertAdjacentHTML('beforeend','<i></i>');if(nt){nt.classList.add('hz-at');c.appendChild(nt)}}})}

  // ---------- the scene panel's typed parts (Schedule › a scene › Elements)
  const FLD=[['a','Age'],['c','Color'],['s','Size'],['k','Condition'],['w','What It Does']];
  const q1=v=>e(JSON.stringify(v));
  const openS={};
  const save=()=>{try{saveSoon()}catch(x){}};
  function setBox(sc){const s=S[sc];return `<div class="shsec"><div class="f"><label>Setting</label><textarea rows="2" onchange="GroveHouse.put(${q1(sc)},'setg',this.value)">${e(s.setg||'')}</textarea></div><div class="f" style="margin-top:8px"><label>Key Requirements</label><textarea rows="2" onchange="GroveHouse.put(${q1(sc)},'kreq',this.value)">${e(s.kreq||'')}</textarea></div></div>`}
  const dt=(sc,k,t,n,body)=>`<details class="ngrp" ${openS[k]?'open':''} ontoggle="GroveHouse.fold(${q1(k)},this.open)"><summary><b>${t}</b>${n?' · '+n:''}</summary>${body}</details>`;
  const sumOf=t=>FLD.map(([k])=>T(t[k])).filter(Boolean).join(', ');
  function detBox(sc){const L=elsOf(sc).filter(x=>!['Background','Day Players',SAFE].includes(x.cat));const Q=S[sc].qs||{};const nQ=Object.values(Q).flat().filter(x=>T(x)).length;const nD=L.filter(x=>sumOf(detOf(sc,x.id))).length;
    const items=cats().filter(c=>L.some(x=>x.cat===c)).map(c=>`<div class="hz-sg">${e(cap(c))}</div>`+L.filter(x=>x.cat===c).map(x=>{const t=detOf(sc,x.id);const k=sc+'|'+x.id;return `<details class="hz-si" ${openS[k]?'open':''} ontoggle="GroveHouse.fold(${q1(k)},this.open)"><summary><b>${e(x.name)}</b><span>${e(sumOf(t))}</span></summary><div class="hz-sf">${FLD.map(([f,l])=>`<label class="${f==='w'?'all':''}">${l}<input value="${e(t[f]||'')}" data-k="${e(k)}" data-f="${f}" onchange="GroveHouse.det(${q1(sc)},${q1(x.id)},'${f}',this.value)"></label>`).join('')}</div></details>`}).join('')).join('');
    const DQ=cats().filter(c=>!['Background','Day Players',SAFE].includes(c));const uQ=DQ.filter(c=>(Q[c]||[]).length);
    const qs=uQ.map(c=>`<div class="hz-sg">${e(cap(c))}</div>`+Q[c].map((t,i)=>`<div class="hz-sq"><textarea rows="2" aria-label="Question ${i+1} for ${e(cap(c))}" data-k="${e(sc+c)}" data-f="${i}" onchange="GroveHouse.ask(${q1(sc)},${q1(c)},${i},this.value)">${e(t)}</textarea><button type="button" aria-label="Remove question ${i+1} for ${e(cap(c))}" onclick="GroveHouse.unask(${q1(sc)},${q1(c)},${i})">✕</button></div>`).join('')).join('');
    return `<div class="shsec hz-sp">${L.length?dt(sc,'det','Item Details',nD?`${nD} of ${L.length}`:'',items):''}${dt(sc,'qs','Questions',nQ||'',qs+`<select class="adddept" aria-label="Add a question" onchange="if(this.value)GroveHouse.addQ(${q1(sc)},this.value)"><option value="">+ Question For…</option>${DQ.map(c=>`<option value="${e(c)}">${e(cap(c))}</option>`).join('')}</select>`)}</div>`}
  {const s=document.createElement('style');s.textContent=`.hz-sp{display:flex;flex-direction:column;gap:8px}.hz-sg{font:900 12px Lato,sans-serif;margin:10px 0 4px;color:#111}.hz-si{border:1px solid #ddd6c9;background:#fff;margin-bottom:4px}.hz-si>summary{cursor:pointer;padding:7px 9px;display:flex;gap:10px;align-items:baseline;font-size:13px;color:#111;list-style:none}.hz-si>summary::-webkit-details-marker{display:none}.hz-si>summary b{flex:none;max-width:60%}.hz-si>summary span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px}
.hz-sf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:2px 9px 10px}.hz-sf label{font:700 11.5px Lato,sans-serif;color:#111;min-width:0}.hz-sf .all{grid-column:1/-1}.hz-sf input,.hz-sq textarea{display:block;width:100%;box-sizing:border-box;margin-top:3px;border:1px solid #c9c0b0;background:#fff;padding:5px 7px;font:400 13px Lato,sans-serif;color:#111}
.hz-sq{display:flex;gap:6px;align-items:flex-start;margin-bottom:6px}.hz-sq textarea{margin:0;flex:1;min-width:0}.hz-sq button{border:0;background:none;color:#111;font-size:14px;cursor:pointer;padding:6px}.hz-sp .ngrp>summary{cursor:pointer}
@media(max-width:700px){.hz-sf input,.hz-sq textarea{font-size:16px}.hz-sf{grid-template-columns:minmax(0,1fr)}.hz-si>summary{flex-wrap:wrap}.hz-si>summary b{max-width:100%}
#main:has(.sheetv){padding:12px 10px 40px}.sheetv{display:block!important}.sheetv .slist{position:static!important;max-height:190px;overflow:auto;margin-bottom:12px}.sheetv .sheet{min-width:0}.sheetv .shb,.sheetv .shh{padding:12px 10px}.hz-sp .adddept{max-width:100%}.sheetv .shmeta{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}.sheetv .shh>div:first-child{flex-wrap:wrap;gap:4px}}`;document.head.appendChild(s)}
  // the Elements tab: Setting under the synopsis, item details and questions under the departments
  if(typeof sheetTab==='function'){const _st=sheetTab;sheetTab=function(sc,E){let h=_st(sc,E);if(curTab(sc)!=='Breakdown'||!S[sc])return h;
    const k='<div class="shsec"><h3>Cast, day players and background';const i=h.indexOf(k);h=i<0?h+setBox(sc):h.slice(0,i)+setBox(sc)+h.slice(i);return h+detBox(sc)}}
  // two elements merged into one: the details typed on either are kept
  function moved(from,to){for(const sc in S){const d=S[sc].eld;if(d&&d[from]){d[to]=Object.assign({},d[from],d[to]||{});delete d[from]}}}
  if(typeof elMerge==='function'){const _m=elMerge;elMerge=function(a,b){const r=_m(a,b);if(EL[a]&&!EL[b])moved(b,a);else if(EL[b]&&!EL[a])moved(a,b);save();return r}}

  window.GroveHouse={sec,lay,foot,opt,on,toggles,theme,contact,needs,chain,scenes,packets,risks,loadDir,vendor,moved,film,tc,cap,md,wd,dy,e,_docs:DOCS,
    fold(k,v){openS[k]=!!v},
    put(sc,k,v){if(!S[sc])return;v=String(v).replace(/\s+$/,'');if(v)S[sc][k]=v;else delete S[sc][k];render()},
    det(sc,id,f,v){const s=S[sc];if(!s)return;s.eld=s.eld||{};const t=s.eld[id]=s.eld[id]||{};v=T(v);if(v)t[f]=v;else delete t[f];if(!Object.keys(t).length)delete s.eld[id];if(!Object.keys(s.eld).length)delete s.eld;render()},
    addQ(sc,c){const s=S[sc];if(!s)return;s.qs=s.qs||{};(s.qs[c]=s.qs[c]||[]).push('');openS.qs=true;render();setTimeout(()=>{const L=document.querySelectorAll('.hz-sq textarea');for(const x of L)if(x.dataset.k===sc+c&&+x.dataset.f===s.qs[c].length-1){x.focus();break}},30)},
    ask(sc,c,i,v){const s=S[sc];if(!s||!s.qs||!s.qs[c])return;s.qs[c][i]=T(v);render()},
    unask(sc,c,i){const s=S[sc];if(!s||!s.qs||!s.qs[c])return;s.qs[c].splice(i,1);if(!s.qs[c].length)delete s.qs[c];if(!Object.keys(s.qs).length)delete s.qs;render()}};
})();
