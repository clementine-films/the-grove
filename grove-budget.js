/* The Grove · Pre-Production · Budget & Books (canvas 34–43, agreed Dec 6).
   The Grove is the budget's source of truth. Three levels, always: Topsheet → Account → Detail.
   Everything is money, so it lives in sensitive records (k 'money'):
     bb        setup, chart changes, globals, fringe changes, versions, user-added items
     bbl~V     the line items of version V, by account code
   Built-in chart + items: data/budget-items.json. Verified rates (source + as-of): data/budget-rates.json.
   Fringes follow each line's pay year; a person's cutoff counts every line of theirs across the budget. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const money=n=>(+n||0).toLocaleString('en-US',{style:'currency',currency:'USD'});
  const num=v=>{const n=parseFloat(String(v??'').replace(/[$,\s]/g,''));return isFinite(n)?n:null};
  const pctS=v=>(+v||0).toLocaleString('en-US',{maximumFractionDigits:3})+'%';

  // ---------- reference data
  let ITEMS=null,RATES=null,SAG=null,loading=null;
  function load(){if(loading)return loading;loading=Promise.all(['data/budget-items.json','data/budget-rates.json','data/sag-aftra-rates-2026.json'].map(u=>fetch(u).then(r=>r.json()).catch(()=>null)))
    .then(([a,b,c])=>{ITEMS=a;RATES=b;SAG=c;render2()});return loading}
  const GROUPS=[['atl','ABOVE THE LINE',1100,1999],['prod','PRODUCTION',2000,4999],['post','POST PRODUCTION',5000,5999],['other','OTHER COSTS',6000,9999]];
  
  const THEMES=['#3c4650','#bd5103','#1f4e3d','#5b2a3c','#2b3a67','#6b4f1d'];
  const AGS=[['MICRO','Micro-Budget'],['STUDENT','Student Film'],['SPA','Short Project'],['UPA','Ultra Low Budget'],['MPA','Moderate Low Budget'],['LBA','Low Budget']];
  const UNITS=['Allow','Flat','Days','Weeks','Hours','Each','Miles','Feet','%'];
  const TAGC={DEFERRED:'#5b2a3c','SAG-AFTRA':'#2b3a67','OUTSIDE CREW':'#1f4e3d','IN-KIND':'#6b4f1d'};

  // ---------- globals (core groups + production specifics). f = formula, s = source word. Never "Board".
  const GL=[
    ['Schedule',[['SD','Shoot days',null,'Schedule',null,'Days'],['PREP','Prep days',null,null,null,'Days'],['WRAP','Wrap days',null,null,null,'Days'],['PICK','Pickup days',null,null,null,'Days'],['TSD','Total shoot days','SD + PICK',null,null,'Days'],['DPW','Days per shoot week',null,null,5,'Days'],
      ['SW','Shoot weeks','SD ÷ DPW',null,null,'Weeks'],['POST','Post weeks',null,null,null,'Weeks'],['NIGHT','Night days',null,'Schedule',null,'Days'],['EXT','Exterior days',null,'Schedule',null,'Days'],['MOVE','Company moves',null,'Schedule',null,'Moves'],['DEVW','Development weeks',null,null,null,'Weeks']]],
    ['Cast',[['PRIN','Principal cast',null,'Schedule',null,'People'],['PDAY','Principal cast days',null,'Schedule',null,'Days'],['SUPP','Supporting cast',null,'Schedule',null,'People'],['SUDAY','Supporting cast days',null,'Schedule',null,'Days'],['DAYP','Day players',null,'Schedule',null,'People'],['DPDAY','Day player days',null,'Schedule',null,'Days'],['FEAT','Featured extras',null,'Schedule',null,'People'],['BG','Background / day',null,'Schedule',null,'People'],['STAND','Stand-ins / day',null,'Schedule',null,'People']]],
    ['Crew',[['PWG','Paid wages',null,'Budget',null,'$'],['PAID','Crew · paid',null,'People',null,'People'],['UNPD','Crew · unpaid',null,'People',null,'People'],['CREW','Crew headcount','PAID + UNPD',null,null,'People'],['OTB','Overtime basis',null,null,'Daily',''],['STDH','Standard day',null,null,12,'Hours'],['OTH','Overtime / day',null,null,null,'Hours'],['PAW','PA wage','MINW',null,null,'Hour']]],
    ['Locations',[['LOCS','Locations',null,'Locations',null,'Locations'],['SETS','Sets',null,'Locations',null,'Sets'],['PARK','Parking days',null,null,null,'Days'],['PERM','Permitted days',null,null,null,'Days']]],
    ['Meals & Transport',[['FED','People fed / day','CREW + PRIN + SUPP + DAYP + FEAT + BG + STAND',null,null,'People'],['VEH','Vehicles',null,'Call Sheets',null,'Vehicles'],['VAND','Van days',null,null,null,'Days']]],
    ['Rentals',[['RW','Rental weeks','ROUNDUP(SW)',null,null,'Weeks'],['RBD','Billing days / week',null,null,3,'Days'],['RWE','Billing days / weekend',null,null,1,'Days']]]];
  const SPEC=[
    ['SAG','SAG-AFTRA',[['HOLD','Hold days'],['FITD','Fitting days'],['REHD','Rehearsal days']]],
    ['NY','New York · NYC',[['MINW','NYC minimum wage',null,'Rules'],['STAX','Sales tax %',null,'Rules'],['MILE','IRS mileage',null,'Rules'],['TOLL','Toll & congestion days']]],
    ['NYU','NYU',[['CAGE','Cage pickup & return days']]],
    ['TRAVEL','Distant Location',[['TRAV','Travelers'],['PDD','Per diem days'],['HOTN','Hotel nights','TRAV × PDD']]]];

  // ---------- state
  let SHOWF=false;let tab='Budget',lvl='top',cur=null,curA=null,panel=false,ptab='Globals',pq='',hl=null,view={},cmp=null,addAt=null,addFor=null,menu=null,fs=null,curS=null;
  try{view=JSON.parse(localStorage.getItem('g.bbview')||'{}')}catch(x){}
  const bbRaw=()=>{const h=H();return h&&h.sens('bb')};
  // P13 (fix-1 2.5, Budget 69): which rows, groups and sections are open is your own view (GroveMine 'bb'), never
  // everyone's. What the shared record already held for these is where a person with no choice of their own starts.
  const MV=['shut','gopen','sopen','secs','adv'];
  const pidOf=()=>{const h=H();return h&&h.id};
  function mv(){const raw=bbRaw()||{};const m=(window.GroveMine&&pidOf()&&GroveMine.get(pidOf(),'bb'))||{};
    const o={shut:raw.shut,gopen:raw.gopen,sopen:raw.sopen,secs:raw.secs,adv:(raw.setup||{}).adv};for(const k of MV)if(m[k]!==undefined)o[k]=m[k];return o}
  function mvSet(k,v){const pid=pidOf();if(!pid||!window.GroveMine)return;const m=GroveMine.get(pid,'bb')||{};m[k]=v;GroveMine.put(pid,'bb',m)}
  /* Globals gap 6 (Dec 24): each version keeps its own globals, fringes and contingency (vers[i].own). b.g, b.fr… on what BB()
     returns are the current version's; the shared record's own copies stay equal to them. A version saved before this has no
     own yet and reads the shared ones; the first save after it gives every version its copy, so none can move another. */
  const OWN=['g','fr','pk','cf','cg','cont','cc'];
  const DERV=['TSD','SW','RW','CREW','FED','HOTN'];
  const ownPick=o=>{const p={};for(const k of OWN)if(o&&o[k]!==undefined)p[k]=clone(o[k]);return p};
  // what a version holds: its own; a version locked before this, what it was locked with; else the shared copies
  function ownFor(raw,x){if(x&&x.own)return x.own;if(x&&x.locked&&x.frz){const p=Object.assign(ownPick(raw),ownPick(x.frz));if(p.g)for(const c of DERV)delete p.g[c];return p}return ownPick(raw)}
  function BB(vid){const b=BB0();const raw=bbRaw()||{};const id=vid||b.cv;const x=(b.vers||[]).find(z=>z.id===id);if(x&&x.own){for(const k of OWN)delete b[k];Object.assign(b,{g:{},fr:{},cont:10},clone(x.own))}
    Object.defineProperty(b,'_of',{value:id,enumerable:false,writable:true});Object.defineProperty(b,'_raw',{value:raw,enumerable:false});return b}
  function BB0(){const b=Object.assign({setup:{},chart:{cats:{},accts:{}},g:{},fr:{},items:{},vers:[{id:'v1',name:'Prelim v1',at:Date.now()}],cv:'v1',tier:{},cont:10,tags:[]},clone(bbRaw()||{}));
    b.chart=Object.assign({cats:{},accts:{}},b.chart||{});const raw=bbRaw();b.kv=raw?raw.kv:2;
    const m=mv();b.shut=m.shut;b.gopen=m.gopen;b.sopen=m.sopen;b.secs=m.secs;b.setup=Object.assign({},b.setup,{adv:m.adv});for(const k of ['shut','gopen','sopen','secs'])if(b[k]===undefined)delete b[k];if(b.setup.adv===undefined)delete b.setup.adv;return b}
  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['budget'])&&h.sensCan('money','e')};
  function saveBB(b){const h=H();if(!h||!canEdit())return false;if(b._frz)return false;
    const of=b._of,raw0=b._raw||bbRaw()||{};
    // a version locked before locks were kept: it keeps what it shows at the first save after this
    for(const x of b.vers||[])if(x.locked&&!x.frz){const prev=FZ;FZ=null;try{x.frz=freezeNow()}finally{FZ=prev}}
    // the view keys go back to what the shared record holds: a save never carries one person's open / closed choices
    {const raw=bbRaw()||{};b=Object.assign({},b);for(const k of ['shut','gopen','sopen','secs']){if(raw[k]!==undefined)b[k]=raw[k];else delete b[k]}
      b.setup=Object.assign({},b.setup||{});const ra=(raw.setup||{}).adv;if(ra!==undefined)b.setup.adv=ra;else delete b.setup.adv}
    // each version's own globals, fringes and contingency: what was changed goes to the version it was read from (never a
    // locked one), or to the version just made from it; every other version keeps what it had
    if(of!==undefined){const now=ownPick(b);b.vers=(b.vers||[]).map(x=>{const old=(raw0.vers||[]).find(z=>z.id===x.id);const isNew=!old&&(raw0.vers||[]).length>0;
        const moved=b.cv!==of&&!(raw0.vers||[]).some(z=>z.id===b.cv);let own;
        if(isNew)own=now;else if(x.id===of&&!moved&&!(old&&old.locked))own=now;else own=ownFor(raw0,old||x);return Object.assign({},x,{own:clone(own)})});
      const cur=b.vers.find(x=>x.id===b.cv);if(cur){for(const k of OWN)delete b[k];Object.assign(b,clone(cur.own))}}
    h.sensPut('bb','money',b);return true}
  function mutBB(fn,keep){if(!canEdit()){toast('You can view the budget, not change it');return}const b=BB();if(fn(b)===false)return;saveBB(b);keep?render2():rerender()}
  const V=()=>BB().cv;
  function LN(v){const h=H();const id=v||V();const r=h&&h.sens('bbl~'+id);const L=Object.assign({A:{}},r?clone(r):{});Object.defineProperty(L,'_v',{value:id,enumerable:false});return L}
  function locked(v){const x=BB().vers.find(z=>z.id===(v||V()));return !!(x&&x.locked)}
  // a locked version keeps what it was locked with (globals, fringes, chart, contingency): it never rebuilds from today's
  // schedule or rates. What changed since then is offered as a new version (see lockBar).
  const FROZEN=['gone','who','mx','vend','g','fr','pk','cf','cg','gn','chart','setup','cont','cc','tier'];let FZ=null;
  function frozenFor(v){const b=BB(v);const x=b.vers.find(z=>z.id===(v||b.cv));if(!x||!x.locked||!x.frz)return null;const f=clone(x.frz);for(const k of FROZEN)if(k in f)b[k]=f[k];b._frz=true;b._mx=+f.mx||1;return b}
  const BBr0=GroveCache.once(()=>frozenFor()||BB());
  // the budget as it stands, to read (never to change): the same copy for everyone who asks in the same moment
  const BBr=()=>FZ||BBr0();
  function freezeNow(){const b=BB();const prev=FZ;FZ=b;try{const g=G(b);const spec={};for(const [k] of SPEC)spec[k]=specOn(k);
      const f={};for(const k of FROZEN)if(b[k]!==undefined)f[k]=clone(b[k]);f.g=g;f.setup=Object.assign({},clone(b.setup||{}),{py:payYear(),spec,ag:agreement()||undefined});f.gone=goneMap(LN());f.mx=2;f.who=whoMap(LN());f.vend=vendFreeze(LN());return f}finally{FZ=prev}}
  function mutL(fn,keep){if(!canEdit()){toast('You can view the budget, not change it');return}if(locked()){toast('This version is locked. Pick another or unlock it.');return}
    const L=LN();if(fn(L)===false)return;H().sensPut('bbl~'+V(),'money',L);keep?render2():rerender()}

  // ---------- production facts
  const S0=()=>(H()&&H().doc&&H().doc.settings)||{};
  const school=()=>{const s=S0();if('school' in s)return s.school||'';return BB().setup.type==='student'?'NYU':''};
  const places=()=>((H()&&H().doc&&H().doc.places)||[]).filter(p=>p&&(p.city||p.state||p.country));
  const inNY=()=>{const P=places();return !P.length||P.some(p=>/new york|^ny$/i.test(p.state||'')||/new york|nyc|brooklyn|queens|bronx|manhattan|staten/i.test(p.city||''))};
  // the union agreement lives in Settings › Production Details (1.8 home 13); a budget from before keeps its own until that's set
  const agreement=()=>{const b=BBr();if(b._frz)return b.setup.ag||null;const s=S0();if(typeof s.agreement==='string')return s.agreement||null;return s.agreement||b.setup.ag||null};
  function payYear(){const b=BBr();if(b.setup.py)return +b.setup.py;const f=(window.GroveDates&&GroveDates.first(H()))||'';const y=+(String(f).match(/\d{4}/)||[])[0];return y||new Date().getFullYear()}
  function payDate(){const f=window.GroveDates&&GroveDates.first(H());return f&&/\d{4}-\d\d-\d\d/.test(f)?f:payYear()+'-01-01'}

  // ---------- chart (built-in + this production's changes)
  // worked out again only when something it is made of changed; shared, so nobody changes what it returns
  const anyMinor=GroveCache.once(()=>{try{return (H().all('pp')||[]).some(r=>r.d&&r.d.minor&&(!window.GroveGone||GroveGone.live(r.id)))}catch(x){return false}});
  let CH=null;const chart0=GroveCache.once(()=>chartOf(BBr0()));
  function chart(){return FZ?chartOf(FZ):chart0()}
  function chartOf(b){if(!ITEMS)return {};const nyu=school()==='NYU',minors=anyMinor();const pw=paycoOut();const k=JSON.stringify([b.chart,b.setup.type,nyu,minors,pw]);
    if(!CH||CH.items!==ITEMS)CH={items:ITEMS,m:new Map()};let C=CH.m.get(k);if(!C){if(CH.m.size>8)CH.m.clear();C=chartNew(b,nyu,minors,pw);CH.m.set(k,C)}return C}
  // CR55: the payroll company and whether it carries workers' comp. Not money, so everyone reads it: Insurance and the Production Book do too
  const payco=()=>{const h=H();const r=h&&h.get('payco');return Object.assign({n:'',wc:0},r&&r.d||{})};
  // on an NYU film that names one that doesn't carry it, the account workers' comp is in stays in the chart
  const paycoOut=()=>{const p=payco();return !!p.n&&!p.wc};
  function chartNew(b,nyu,minors,pw){const C={};const SET=new Set((ITEMS.sets||{})[b.setup.type]||[]);
    for(const [c,cat] of Object.entries(ITEMS.categories)){const oc=b.chart.cats[c]||{};if(oc.del)continue;C[c]={code:c,name:oc.name||cat.name,hide:!!oc.hide,show:!!oc.show,acc:{}};
      for(const [a,ac] of Object.entries(cat.accounts)){const oa=b.chart.accts[a]||{};if(oa.del)continue;
        if(ac.hide==='NYU'&&nyu&&!oa.show&&!(pw&&(ac.items||[]).some(i=>i.name==='Workers\' Comp')))continue;if(ac.show==='minors'&&!minors&&!oa.show)continue;
        C[c].acc[a]=Object.assign({},ac,{code:a,cat:c,name:oa.name||ac.name,hide:!!oa.hide,show:!!oa.show,on:SET.has(a)&&oa.show!==false})}}
    for(const [c,oc] of Object.entries(b.chart.cats))if(!C[c]&&!oc.del&&oc.added)C[c]={code:c,name:oc.name||'New category',hide:!!oc.hide,show:true,acc:{},added:true};
    for(const [a,oa] of Object.entries(b.chart.accts))if(oa.added&&!oa.del&&C[oa.cat]&&!C[oa.cat].acc[a])C[oa.cat].acc[a]={code:a,cat:oa.cat,name:oa.name||'New account',items:[],added:true,show:true};
    const sortK=o=>Object.fromEntries(Object.entries(o).sort((x,y)=>+x[0]-+y[0]));
    for(const c in C)C[c].acc=sortK(C[c].acc);return sortK(C)}
  const AIX=new WeakMap();const acctOf=a=>{const C=chart();let m=AIX.get(C);if(!m){m={};for(const c in C)for(const k in C[c].acc)if(!m[k])m[k]=C[c].acc[k];AIX.set(C,m)}return m[a]||null};
  const isLabor=ac=>!!(ac&&(ac.labor||ac.person));

  // ---------- globals: values and expressions
  function gDefs(){const b=BBr();const gn=b.gn||{};const nm=r=>gn[r[0]]?[r[0],gn[r[0]]].concat(r.slice(2)):r;const L=GL.map(([g,rows])=>({g,rows:rows.map(nm),spec:null}));const late=[];
    for(const [k,n,rows] of SPEC)if(specOn(k))late.push({g:n,rows:rows.map(nm),spec:k});
    for(const [c,o] of Object.entries(b.cg||{})){const cat=o.cat||'Custom';let grp=L.concat(late).find(x=>x.g===cat);if(!grp){grp={g:cat,rows:[],spec:null,custom:true};L.push(grp)}grp.rows.push([c,o.name||c,o.f||null,null,null,o.unit||'',true])}
    return L.concat(late)}
  function specOn(k){const s=BBr().setup.spec||{};if(k in s)return !!s[k];if(k==='SAG')return !!agreement();if(k==='NY')return inNY();if(k==='NYU')return school()==='NYU';if(k==='TRAVEL')return !!S0().travel;return false}
  function rate(id,year){const r=RATES&&RATES.rates.find(x=>x.id===id);if(!r)return null;const ov=(BBr().fr[id]||{})[year];
    if(r.byYear){const o=Object.assign({},r.byYear[year]||{},ov||{});return {pct:o.pct!=null?o.pct:(r.byYear[year]?r.pct:null),cutoff:r.noCutoff?null:o.cutoff,v:o.v,review:o.review&&!ov}}
    if(r.periods){const d=payDate();const p=r.periods.find(x=>d>=x.from&&d<=x.to)||r.periods[r.periods.length-1];return {v:ov&&ov.v!=null?ov.v:p.v,review:p.review&&!ov}}
    return {pct:ov&&ov.pct!=null?ov.pct:r.pct,cutoff:ov&&ov.cutoff!=null?ov.cutoff:(r.cutoff??null)}}
  // CR55: the wages a payroll company would pay: every line of someone with a fringe package (not a loan-out, not unpaid, not deferred)
  function wagesOf(L,g){let t=0;try{const P=new Set(pkgs().filter(p=>(p.fringes||[]).length).map(p=>p.id));for(const a in L.A||{}){const per={};for(const r of L.A[a])if(r.k==='person')per[r.id]={r,s:0,pc:0};
        for(const r of L.A[a]){if(r.k!=='line'||!r.pr||!per[r.pr])continue;const p=per[r.pr];if(!P.has(r.f||p.r.f)||(r.tg||[]).concat(p.r.tg||[]).includes('DEFERRED'))continue;const gn=goneOf(p.r);if(r.no&&gn&&gn.key===r.no)continue;if(r.u==='%')p.pc+=ev(r.a,g)||0;else p.s+=sub(r,g)||0}
        for(const k in per)t+=per[k].s*(1+per[k].pc/100)}}catch(x){console.error(x)}return Math.round(t*100)/100}
  function G(b0){const b=b0||BBr(),y=payYear(),g={};if(b._frz)Object.assign(g,b.g);for(const {rows} of gDefs())for(const [c,,f,,d] of rows){if(b.g[c]!=null&&b.g[c]!=='')g[c]=c==='OTB'?b.g[c]:+b.g[c];else if(d!=null)g[c]=d}
    const n=k=>+g[k]||0;g.TSD=n('SD')+n('PICK');g.SW=n('DPW')?Math.round(n('SD')/n('DPW')*100)/100:0;g.RW=Math.ceil(g.SW||0);g.CREW=n('PAID')+n('UNPD');g.FED=g.CREW+n('PRIN')+n('SUPP')+n('DAYP')+n('FEAT')+n('BG')+n('STAND');g.HOTN=n('TRAV')*n('PDD');
    if(b.g.MINW==null){const m=rate('nyc-minwage',y);if(m&&m.v!=null)g.MINW=m.v}
    if(b.g.STAX==null){const t=rate('nyc-salestax',y);if(t)g.STAX=t.pct}
    if(b.g.MILE==null){const m=rate('irs-mileage',y);if(m&&m.v!=null)g.MILE=m.v}
    if(b.g.PH==null){const a=agreement();const A=SAG&&a&&SAG.agreements[a];if(A&&A.ph)g.PH=A.ph.performers_pct}
    if(b.g.PAW==null&&g.MINW!=null)g.PAW=g.MINW;
    if(!b._frz)g.PWG=wagesOf(LN(),g);
    const cgs=Object.entries(b.cg||{}).filter(([,o])=>o.f);for(const [c] of cgs)delete g[c];Object.defineProperty(g,'_bad',{value:new Set(cgs.map(z=>z[0])),enumerable:false});for(let p=0;p<=cgs.length&&cgs.length;p++)for(const [c,o] of cgs){const v=ev(o.f,g);if(v!=null){g[c]=Math.round(v*10000)/10000;g._bad.delete(c)}}
    return g}
  const derived=new Set(['PWG','TSD','SW','RW','CREW','FED','HOTN']);
  // a cell: a number, a global code, or a small expression of both (SD + PICK, RW * 2)
  // a formula is anything that isn't a plain number (a global code or arithmetic)
  const isFx=v=>v!=null&&typeof v!=='number'&&String(v).trim()!==''&&!/^[$\d.,\s-]+$/.test(String(v).trim());
  // a rate always reads as money, whether it was saved as a number or as plain digits
  const rateShow=v=>v===''||v==null?v:typeof v==='number'?money(v):(!isFx(v)&&num(v)!=null?money(num(v)):v);
  const fxShow=(f,n)=>n==null?'':f==='r'?money(n):String(Math.round(n*100)/100);
  // a code the budget knows: one with a value, or a built-in or a global of hers that's still blank (that one is 0)
  const CODES=new Set(GL.concat(SPEC.map(s=>[s[1],s[2]])).flatMap(z=>z[1].map(r=>r[0])).concat(['PH']));
  const known=(t,g)=>!(g._bad&&g._bad.has(t))&&(g[t]!=null||CODES.has(t)||!!(BBr().cg||{})[t]);
  // null = can't be worked out (a code that doesn't exist, a circle, a division by zero): the line counts as Unpriced
  function ev(v,g){if(v==null)return null;const s=String(v).trim();if(s==='')return null;const n=num(s);if(n!=null&&/^[$\d.,\s-]+$/.test(s))return n;
    const toks=s.toUpperCase().replace(/×/g,'*').replace(/÷/g,'/').match(/[A-Z][A-Z0-9_]*|\d+(?:\.\d+)?|[-+*/()]/g);if(!toks||toks.join('')!==s.toUpperCase().replace(/×/g,'*').replace(/÷/g,'/').replace(/[\s$,]/g,''))return null;
    let i=0;const P=()=>{let x=T();while(toks[i]==='+'||toks[i]==='-'){const o=toks[i++],y=T();x=o==='+'?x+y:x-y}return x},
      T=()=>{let x=F();while(toks[i]==='*'||toks[i]==='/'){const o=toks[i++],y=F();x=o==='*'?x*y:x/y}return x},
      F=()=>{const t=toks[i++];if(t==='('){const x=P();i++;return x}if(t==='-')return -F();if(/^\d/.test(t))return +t;if(t==='ROUNDUP'){i++;const x=P();i++;return Math.ceil(x)}if(!/^[A-Z]/.test(t||'')||!known(t,g))throw 0;return +(g[t]||0)};
    try{const r=P();return i>=toks.length&&isFinite(r)?r:null}catch(x){return null}}
  const usesG=(r,c)=>[r.a,r.x,r.r].some(v=>new RegExp('\\b'+c+'\\b','i').test(String(v||'')));

  // ---------- fringes
  function pkgs(){const P=clone((RATES&&RATES.packages)||[]);const b=BBr();for(const p of P){const o=(b.pk||{})[p.id];if(o)Object.assign(p,o)}
    for(const [id,o] of Object.entries((b.pk||{})))if(o.added&&!P.find(p=>p.id===id))P.push(Object.assign({id},o));return P}
  
  function frList(pk){const p=pkgs().find(x=>x.id===pk);if(!p)return [];const y=payYear(),L=[];
    for(const id of p.fringes){const r=RATES.rates.find(x=>x.id===id);const v=rate(id,y);const nm=r&&(r.id==='fica-ss'?'FICA':r.id==='ny-sui'?'NY SUI':r.id==='futa'?'FUTA':r.name);if(r&&v&&v.pct!=null)L.push({id,name:nm,pct:v.pct,cutoff:v.cutoff});else if(r&&id==='ny-sui'&&!inNY());else if(r)L.push({id,name:nm,pct:0,cutoff:null,review:true})}
    for(const id of p.fringes){const c=(BBr().cf||{})[id];if(c)L.push({id,name:c.name,pct:c.flat?0:+c.pct||0,flat:c.flat?+c.amt||0:0,cutoff:num(c.cutoff)})}
    if(p.ph){const g=G();const a=agreement();const A=SAG&&a&&SAG.agreements[a];const ph=p.id==='bg-u'?(A&&A.ph&&A.ph.background_pct):g.PH;if(ph)L.push({id:'ph',name:'P&H',pct:+ph,cutoff:null})}
    return L}

  // ---------- lines of people who left (Dec 24, hers): they stay, marked No Longer In People, and count while they're Still Owed. A line's
  // r.no = Nothing Owed, for the leaving it was set in (grove-gone.js); a locked version keeps what it was locked with
  const whoIs=r=>{try{return window.GroveGone?GroveGone.of(r,RN):null}catch(x){console.error(x);return null}};
  const goneOf=r=>{const w=whoIs(r);return w&&w.gone||null};
  function goneMap(L){const o={};for(const a in L.A)for(const r of L.A[a])if(r.k==='person'){const g=goneOf(r);if(g)o[r.id]=g.key}return o}
  // {block id: the leaving's key} for a version's lines
  function goneIn(L){const x=L._v&&BB().vers.find(z=>z.id===L._v);return x&&x.locked&&x.frz?x.frz.gone||{}:goneMap(L)}
  const oweSt=(rows,id,key)=>{const R=rows.filter(z=>z.k==='line'&&z.pr===id);const n=R.filter(z=>key!=null&&z.no===key).length;return !n?'Still Owed':n===R.length?'Nothing Owed':'Partly Owed'};
  const leftTag=()=>`<span class="bb-tag bb-left">No Longer In People</span>`;
  const oweBtn=(id,st,ed)=>`<button type="button" class="bb-owe${st==='Nothing Owed'?' n':''}" data-k="${id}.owe" ${ed?'':'disabled'} onclick="event.stopPropagation();GroveBB.owe('${id}')">${st}</button>`;

  // whose wages a line is, for cutoffs (BD9): the person in People, so two blocks, two accounts or two roles count one cutoff.
  // {block id: key}; a locked version keeps who was who when it was locked
  const nmOf=GroveCache.once(()=>{const m={};try{for(const p of people())if(String(p.name||'').trim())m[p.id]='n:'+String(p.name).trim().toLowerCase().replace(/\s+/g,' ')}catch(x){}return m});
  function whoMap(L){const o={},N=nmOf();for(const a in L.A)for(const r of L.A[a])if(r.k==='person'){const w=whoIs(r);const id=w&&w.pid||r.pid;if(id)o[r.id]=N[id]||'p:'+id}return o}
  function vendFreeze(L){const o=clone(BB().vend||{});for(const a in L.A)for(const r of L.A[a])if(r.vn&&!Object.keys(o).some(k=>vkey(k)===vkey(r.vn))){const t=vendTerms(r.vn);if(t)o[r.vn]=clone(t)}return o}

  // ---------- the calculation
  function calc(Lx,b0){const L=Lx||LN();const prev=FZ;FZ=b0||(L._v?frozenFor(L._v):null)||(L._v?BB(L._v):null);try{return calc_(L,b0||FZ)}finally{FZ=prev}}
  function calc_(L,b0){const C=chart(),g=G(b0);if(!(FZ&&FZ._frz))g.PWG=wagesOf(L,g);const out={gpar:{},acc:{},cat:{},rows:{},unpriced:0,deferred:0,fr:0,sub:0,unpCat:{},defCat:{},defAcc:{},unpAcc:{}};const cum={};const v1=!!(FZ&&FZ._frz&&FZ._mx<2);const WH=v1?{}:FZ&&FZ._frz?FZ.who||{}:whoMap(L);const GN=FZ&&FZ._frz?FZ.gone||{}:goneMap(L);const not=r=>!!(r.no&&r.pr&&GN[r.pr]!=null&&GN[r.pr]===r.no);
    for(const c in C){let ct=0,cf=0;for(const a in C[c].acc){const rows=(L.A[a]||[]);let at=0,af=0,ad=0,au=0;const per={};let above=0;const gab={};
        // person headers carry the fringe package and tags for their lines
        rows.forEach(r=>{if(r.k==='person')per[r.id]=r});
        const base={};rows.forEach(r=>{if(r.k==='line'&&r.u!=='%'&&r.pr&&!not(r)){const s=sub(r,g);base[r.pr]=(base[r.pr]||0)+(s||0)}});
        let gst=[];
        for(const r of rows){if(r.k!=='line'){if(r.k==='group'){const pr=r.pr||'';const par=gst.filter(g=>g.plain&&!g.pr||g.pr===pr).map(g=>g.id);out.gpar[r.id]=par;
              if(+r.n>0)gst.push({id:r.id,left:+r.n,pr});else gst=gst.filter(g=>g.left!==Infinity).concat([{id:r.id,left:Infinity,pr,plain:true}])}continue}
          const rp=r.pr||'';const gs=gst.filter(g=>(g.plain&&!g.pr)||g.pr===rp).map(g=>g.id);const grp=gs[gs.length-1]||null;
          for(const g of gst)if(g.left!==Infinity&&g.pr===rp)g.left--;gst=gst.filter(g=>g.left>0);
          const p=r.pr&&per[r.pr];const tags=[...(r.tg||[]),...((p&&p.tg)||[])];const def=tags.includes('DEFERRED');
          if(not(r)){const v=r.u==='%'?0:sub(r,g)||0;out.rows[r.id]={s:v,fr:0,t:0,unp:false,def:false,br:[],tags,pk:null,grp,gs,su:0,no:true};continue}
          // a % line takes its share of its person's lines; under no one, of the lines above it in its group or its account (BD11).
          // A minus is a discount. A version locked before this keeps the $0.00 it was locked with
          const pc=r.u==='%'?ev(r.a,g):null;let s=r.u!=='%'?sub(r,g):v1?((pc||0)/100)*(base[r.pr]||0):pc==null?(r.a===''||r.a==null?0:null):Math.round(pc*(r.pr?base[r.pr]||0:grp?gab[grp]||0:above))/100;const unp=s==null;if(unp){au++;s=0}const su=(r.sub||[]).filter(z=>String(z.d||'').trim()&&sub1(z,g)==null).length;au+=su;
          const pk=r.f||(p&&p.f)||null;let fr=0;const br=[];
          if(!def&&pk&&s){const who=WH[r.pr]||r.pr||r.id;for(const f of frList(pk)){const k=who+'|'+f.id;const done=cum[k]||0;const room=f.cutoff==null?s:Math.max(0,Math.min(s,f.cutoff-done));cum[k]=done+s;const amt=f.flat?(done?0:f.flat):Math.round(room*f.pct)/100;if(f.flat)cum[k]=1;if(f.review)br.push([f.name,null]);else if(amt){fr+=amt;br.push([f.name,amt])}}}
          out.rows[r.id]={s,fr,t:def?0:s+fr,unp,def,br,tags,pk,grp,gs,su};
          if(def){ad+=s}else{at+=s+fr;af+=fr;above+=s;for(const q of gs)gab[q]=(gab[q]||0)+s}}
        out.acc[a]={t:at,fr:af,def:ad,unp:au,n:rows.length};ct+=at;cf+=af;out.deferred+=ad;out.unpriced+=au;out.defCat[c]=(out.defCat[c]||0)+ad;out.unpCat[c]=(out.unpCat[c]||0)+au}
      out.cat[c]={t:ct,fr:cf};out.fr+=cf}
    const gt={};for(const [k,,lo,hi] of GROUPS)gt[k]=Object.keys(out.cat).filter(c=>+c>=lo&&+c<=hi).reduce((s,c)=>s+out.cat[c].t,0);
    out.grp=gt;out.atl=gt.atl;out.btl=gt.prod+gt.post+gt.other;out.ab=out.atl+out.btl;const b=b0||BB();out.contPct=+b.cont||0;out.cont=Math.round(out.ab*out.contPct)/100;out.cc=(b.cc||[]).filter(x=>x.on!==false&&+x.pct).map(x=>({name:x.name,pct:+x.pct,amt:Math.round(out.ab*x.pct)/100}));out.total=out.ab+out.cont+out.cc.reduce((s,x)=>s+x.amt,0);return out}
  function sub(r,g){if(r.sub&&r.sub.length)return Math.round(r.sub.reduce((t,z)=>t+(sub1(z,g)||0),0)*100)/100;return sub1(r,g)}
  // HB47: one line or sub-line priced the way the budget prices it (null = Unpriced), for every other place that shows it
  const subAmt=(r,g)=>sub1(r,g||G());
  function sub1(r,g){const R=ev(r.r,g);if(R==null)return null;const A=r.a===''||r.a==null?1:ev(r.a,g),X=r.x===''||r.x==null?1:ev(r.x,g);if(A==null||X==null)return null;return Math.round((A||0)*(X||0)*R*100)/100}
  const inUse=(a,L,x)=>(L.A[a]||[]).length>0||x.show||x.on;
  function catInUse(c,C,L){return C[c].show||Object.values(C[c].acc).some(x=>inUse(x.code,L,x))}

  // ---------- css
  const css=`
body.bbmode .wrap{grid-template-columns:1fr auto}body.bbmode .side{display:none}
.bb{font:13px/1.45 Lato,sans-serif;color:#111;display:flex;flex-direction:column;gap:14px;min-width:0}
.bb-tabs{display:flex;background:#fff;border-bottom:1px solid #ddd6c9;margin:-18px -22px 4px;padding:0 20px;flex-wrap:wrap}
.bb-tabs button{display:flex;gap:7px;align-items:center;padding:11px 15px;background:none;border:0;border-bottom:3px solid transparent;font:700 13px Lato,sans-serif;color:#111;cursor:pointer}
.bb-tabs button.on{font-weight:900;border-bottom-color:#bd5103}
.bb-badge{background:#b00012;color:#fff;font-size:10.5px;font-weight:900;padding:1px 6px}
.bb-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.bb-lockbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:8px 14px;border-bottom:1px solid #ddd6c9;background:#fff;box-shadow:inset 3px 0 0 #bd5103;font:400 13px Lato,sans-serif;color:#111}.bb-lockbar .bb-btn{margin-left:auto}.bb-bar .r{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap;position:relative}
.bb-btn{font:700 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;background:#fff;color:#111;border:1.5px solid #111;white-space:nowrap}
.bb-btn.s{padding:3px 8px;font-size:11.5px}.bb-btn.o{background:#bd5103;color:#fff;border-color:#bd5103;font-weight:900}.bb-btn.k{background:#111;color:#fff}
.bb-btn:disabled{opacity:.5;cursor:default}
.bb-lbl{font-size:11px;font-weight:900;text-transform:capitalize}
.bb-fld{border:1.5px solid #111;background:#fff;padding:5px 8px;font:13px Lato,sans-serif;color:#111;box-sizing:border-box;border-radius:0}
.bb-fld:focus{outline:0;border-color:#bd5103}
.bb-crumb{display:flex;gap:6px;align-items:center;font-weight:900}.bb-crumb a{color:#bd5103;cursor:pointer}
.bb-card{background:#fff;border:1px solid #ddd6c9}
.bb-stats{display:flex;align-items:center;padding:12px 0;flex-wrap:wrap;gap:10px 0}
.bb-stats>div{display:flex;flex-direction:column;gap:1px;padding:0 18px;border-left:1px solid #ddd6c9}.bb-stats>div:first-child{border-left:0}
.bb-stats b{font:600 24px "EB Garamond",serif;font-variant-numeric:tabular-nums}.bb-stats b.bad{color:#b00012}.bb-stats .go{margin-left:auto;border:0}
.bb-t{border-collapse:collapse;width:100%;font-size:12.5px}
.bb-t td{padding:6px 10px;border-bottom:1px solid #ece4d6;white-space:nowrap;position:relative}
.bb-t th{color:#fff;font-size:11px;font-weight:900;text-transform:capitalize;text-align:left;padding:7px 10px}
.bb-t .n{text-align:right;font-variant-numeric:tabular-nums}.bb-t a{color:#111;cursor:pointer}
.bb-t tr.bb-gh td{color:#fff;font:600 15px "EB Garamond",serif;letter-spacing:.08em;padding:7px 10px}
.bb-t tr.bb-tot td{font-weight:900}.bb-t tr.bb-grand td{color:#fff;font-weight:900;font-size:13.5px}
.bb-t tr.bb-ph td{background:#faf3e6;font-weight:900}.bb-t tr.bb-gr td{background:#faf3e6;font-weight:900}
.bb-t tr.bb-hl td{box-shadow:inset 0 0 0 9999px rgba(189,81,3,.10)}
.bb-t td.desc{white-space:normal;min-width:220px}
.bb-ci{font:inherit;color:#111;background:transparent;border:1px solid transparent;padding:2px 4px;box-sizing:border-box;width:100%}
.bb-ci:hover{border-color:#b9b0a0;background:#fff}.bb-ci:focus{outline:0;border-color:#bd5103;background:#fff}.bb-ci.n{text-align:right}.bb-ci::placeholder{color:#111;opacity:1;font-style:italic}
.bb-ci:disabled{border-color:transparent;background:transparent}
.bb-chip{display:inline-block;font-size:10.5px;font-weight:900;padding:0 6px;border:1.5px solid #111;white-space:nowrap;background:#fff;color:#111;margin-left:6px}
.bb-tag{display:inline-block;font-size:10px;font-weight:900;padding:0 5px;color:#fff;margin-left:6px;letter-spacing:.03em;white-space:nowrap}.bb-left{background:#111;letter-spacing:0}.bb-owe{font:900 10.5px Lato,sans-serif;border:1.5px solid #bd5103;background:#fff;color:#bd5103;padding:1px 7px;margin-left:6px;cursor:pointer;white-space:nowrap;flex:none;min-width:94px;text-align:center}.bb-owe.n{border-color:#111;color:#111}.bb-owe:disabled{cursor:default}
.bb-src{display:inline-block;font-size:10px;font-weight:900;padding:0 5px;border:1.5px solid #3c4650;color:#3c4650;margin-left:6px}
.bb-nofr td:nth-child(3):not([colspan]),.bb-nofr th:nth-child(3){display:none}
.bb-nav tr.bb-sel>td{box-shadow:inset 0 2px 0 #bd5103,inset 0 -2px 0 #bd5103}
.bb-tdot{display:inline-block;width:11px;height:11px;border-radius:50%;border:1px solid #111}
.bb-t td{vertical-align:middle}.bb-t td .bb-ci{margin:0 -5px;width:calc(100% + 10px);line-height:inherit}.bb-t td>span>.bb-ci,.bb-t td.desc .bb-ci{margin:0 -5px}.bb-t td select.bb-ci{margin:0 -1px;width:calc(100% + 2px)}
.bb-usel{appearance:auto;-webkit-appearance:menulist;padding:2px 0;cursor:pointer}
.bb-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#bd5103;margin-left:7px;vertical-align:middle}
.bb-ico{display:inline-flex;gap:4px;align-items:center;position:relative}
.bb-keys{margin-left:auto;align-self:center;position:relative;border:1.5px solid #111;padding:3px 9px;font:900 11.5px Lato,sans-serif;color:#111;cursor:pointer;background:#fff;white-space:nowrap;outline:0;background:#fff}
.bb-keys:hover,.bb-keys:focus{background:#111;color:#fff}
.bb-keyp{display:none;position:absolute;right:-1.5px;top:calc(100% + 6px);z-index:80;width:330px;background:#fff;color:#111;border:1.5px solid #111;box-shadow:0 10px 26px rgba(0,0,0,.22);padding:10px 14px 12px;cursor:default;white-space:normal;text-align:left}
.bb-keys:hover .bb-keyp,.bb-keys:focus .bb-keyp{display:block}
.bb-keyp .g{display:block;font:900 10.5px Lato,sans-serif;text-transform:capitalize;color:#bd5103;margin:8px 0 4px}.bb-keyp .g:first-child{margin-top:0}
.bb-keyp .r{display:flex;gap:12px;align-items:baseline;padding:3px 0;font:400 12.5px Lato,sans-serif}.bb-keyp kbd{flex:none;width:112px;font:900 12px Lato,sans-serif;color:#111}
.bb-ico .tip{display:none;position:absolute;left:0;top:20px;z-index:20;background:#111;color:#fff;padding:6px 9px;font-size:12px;white-space:nowrap;line-height:1.6}
.bb-ico:hover .tip,.bb-ico:focus .tip{display:block}
.bb-i{margin-left:7px;cursor:help;vertical-align:middle;outline:0}.bb-i>i{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;border:1.3px solid currentColor;border-radius:50%;font:italic 700 10px Georgia,serif;line-height:1}
.bb-i .tip{white-space:normal;width:270px;font:400 12.5px/1.5 Helvetica,Arial,sans-serif;text-transform:none;letter-spacing:0;text-align:left;color:#fff}
.bb-one{background:#fff;border:1px solid #ddd6c9}.bb-one>.bb-bar{padding:9px 14px;border-bottom:1px solid #ddd6c9}.bb-one>.bb-stats{border:0;margin:0}
.bb-gp{position:fixed;z-index:60;background:#fff;border:1.5px solid #111;max-height:230px;overflow:auto;min-width:250px;box-shadow:0 6px 18px rgba(0,0,0,.18)}.bb-gp button{display:flex;gap:10px;width:100%;border:0;background:#fff;padding:6px 10px;font:inherit;text-align:left;cursor:pointer;color:#111}.bb-gp button:hover{background:#f3efe7}.bb-gp b{min-width:58px}.bb-gp span:last-child{margin-left:auto;font-weight:700}
.bb-ask{position:fixed;inset:0;z-index:90;background:rgba(17,17,17,.35);display:flex;align-items:flex-start;justify-content:center;padding-top:22vh}.bb-ask>div{background:#fff;border:1.5px solid #111;padding:16px;width:380px;display:flex;flex-direction:column;gap:10px}
.bb-askl{max-height:260px;overflow:auto;border:1px solid #ddd6c9}.bb-askl[hidden]{display:none}.bb-askl button{display:flex;gap:10px;align-items:baseline;width:100%;text-align:left;background:#fff;border:0;border-bottom:1px solid #eee6d8;padding:7px 9px;font:13px Lato,sans-serif;color:#111;cursor:pointer}.bb-askl button:last-child{border-bottom:0}.bb-askl button:hover{background:#f6ece3}.bb-askl button span{font-weight:700;font-size:11.5px}
.bb-plus{position:absolute;left:-11px;bottom:-11px;width:20px;height:20px;border-radius:50%;background:#bd5103;color:#fff;border:0;font:900 14px Lato,sans-serif;line-height:1;cursor:pointer;display:none;z-index:6;padding:0}
.bb-t tr:hover>td:first-child .bb-plus,.bb-t thead tr:hover .bb-plus{display:block}
.bb-grip{cursor:grab;user-select:none;font-size:12px}
.bb-more{border:0;background:none;font:900 15px Lato,sans-serif;cursor:pointer;color:#111;padding:0 4px}
.bb-t tr:hover .bb-more,.bb-more:focus{visibility:visible}
.bb-more:focus-visible{outline:2px solid #bd5103;outline-offset:1px}
.bb-pop{position:absolute;z-index:30;background:#fff;border:1.5px solid #111;box-shadow:0 8px 24px rgba(0,0,0,.2);padding:12px 14px;min-width:260px;font-size:13px;white-space:normal;text-align:left}
.bb-pop.bb-drawer{position:fixed;top:0;right:0;bottom:0;width:min(380px,100vw);overflow:auto;z-index:300;border-width:0 0 0 1.5px;box-shadow:-10px 0 28px rgba(0,0,0,.22);padding:0 14px 14px}
.bb-drawer .bb-dh{position:sticky;top:0;background:#fff;display:flex;align-items:center;gap:8px;padding:14px 0 10px;margin:0;z-index:1}.bb-drawer .bb-dh h4{margin:0;flex:1;font-size:15px}
.bb-pop .bb-sec:focus-within>button,.bb-pop .bb-sec>button:focus-visible{outline:none}.bb-pop .bb-sec>button:focus-visible{box-shadow:inset 0 0 0 2px #bd5103}
.bb-pop .bb-sec{border-top:1.5px solid #111;margin:0 -14px}.bb-pop .bb-sec>button{width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px;border:0;background:#fff;padding:8px 14px;font:900 11px Lato,sans-serif;text-transform:capitalize;color:#111;cursor:pointer}
.bb-pop .bb-sec>button::after{content:"›";font-size:14px;transition:transform .15s}.bb-pop .bb-sec.op>button::after{transform:rotate(90deg)}
.bb-pop .bb-sec>button .n{font-size:10.5px;border:1.5px solid #111;border-radius:9px;padding:0 6px;letter-spacing:0;margin-left:auto;margin-right:6px}
.bb-pop .bb-sec>div{padding:0 14px 10px}
.bb-pop select.bb-fld{appearance:none;-webkit-appearance:none;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23111' stroke-width='1.6'/%3E%3C/svg%3E") no-repeat right 8px center;padding-right:24px}
.bb-pop h4{margin:0 0 8px;font-size:13px;font-weight:900}
.bb-pop label{display:flex;gap:8px;align-items:center;padding:3px 0;cursor:pointer}.bb-pop label .d{margin-left:auto;font-size:12px}
.bb-pop .done{display:flex;gap:8px;padding:3px 0}.bb-pop .done b{color:#1f6b2a}
.bb-pop .ft{display:flex;gap:8px;margin-top:10px;justify-content:flex-end}
.bb-pop .lst{max-height:300px;overflow:auto}
.bb-pop button.it{display:block;width:100%;text-align:left;border:0;background:#fff;padding:7px 8px;font:13px Lato,sans-serif;cursor:pointer;color:#111}.bb-pop button.it:hover{background:#f6ece3}
.bb-wrap{display:flex;gap:16px;align-items:flex-start;min-width:0}.bb-wrap>.l{flex:1;min-width:0;display:flex;flex-direction:column;gap:14px}
.bb-side{width:330px;flex:none;background:#fff;border:1px solid #ddd6c9;position:sticky;top:8px;max-height:calc(100vh - 140px);overflow:auto}
.bb-side .hd{display:flex;gap:0;padding:10px;border-bottom:1px solid #ddd6c9;position:sticky;top:0;background:#fff;z-index:2}.bb-side .hd .bb-btn{margin-left:-1.5px}.bb-side .hd .x{margin-left:auto}
.bb-side .bb-btn.on{background:#111;color:#fff}
.bb-side details{border-bottom:1px solid #ece4d6}.bb-side summary{cursor:pointer;list-style:none;display:flex;gap:8px;align-items:baseline;padding:8px 12px}.bb-side summary::-webkit-details-marker{display:none}
.bb-side summary .c{margin-left:auto;font-size:12px}.bb-side .car{width:12px;font-weight:900}
.bb-side table{width:100%;border-collapse:collapse;font-size:12px}.bb-side td{padding:4px 6px;border-top:1px solid #f1ebe0}
.bb-side td.cd{font-weight:900;cursor:pointer;width:46px}.bb-side td.cd:hover{color:#bd5103}.bb-side tr.on td{background:#f6ece3}
.bb-side table{table-layout:fixed}.bb-side td{overflow:hidden;text-overflow:ellipsis}.bb-side td input{width:100%;text-align:right;padding:3px 5px}.bb-side summary .c{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;text-align:right;min-width:0}.bb-side .sl{padding:10px 12px 4px}
.bb-f{font-size:11.5px;font-weight:700}
.bb-h1{font:600 30px/1.1 "EB Garamond",serif;margin:0;display:flex;gap:10px;align-items:baseline}.bb-h1 span{font:900 14px Lato,sans-serif}
.bb-cmp td{font-size:12.5px}.bb-cmp .up{color:#b00012;font-weight:900}.bb-cmp .dn{color:#1f6b2a;font-weight:900}
.bb-tier{font-size:10px;font-weight:900;padding:0 5px;border:1.5px solid #111;cursor:pointer;background:#fff}
.bb-tier.Protect{background:#111;color:#fff}.bb-tier.Skim,.bb-tier.Givesfirst{border-style:dashed}.bb-mk{display:inline-block;border:1px solid #111;font:900 10px Lato,sans-serif;padding:0 5px;margin-left:4px;vertical-align:1px}.bb-mk.ask{background:#fcecc0;border-color:#e3a400}
.bb-fo{display:grid;grid-template-columns:1fr 300px;gap:20px;align-items:start}
.bb-fo details{background:#fff;border:1px solid #ddd6c9;margin-bottom:12px}.bb-fo summary{list-style:none;cursor:pointer;display:flex;gap:12px;align-items:baseline;padding:14px 18px}.bb-fo summary::-webkit-details-marker{display:none}
.bb-fo summary .n{font:900 13px Lato,sans-serif;width:20px}.bb-fo summary b{font:600 21px "EB Garamond",serif}.bb-fo summary .v{margin-left:auto;font-weight:700}
.bb-fo .in{padding:0 18px 16px;display:flex;flex-direction:column;gap:12px}
.bb-types{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
.bb-types button{display:flex;flex-direction:column;gap:2px;text-align:left;border:1.5px solid #111;background:#fff;padding:10px 12px;cursor:pointer;font:12px Lato,sans-serif;color:#111}
.bb-types button b{font-size:14px}.bb-types button.on{background:#bd5103;border-color:#bd5103;color:#fff}
.bb-sw{display:flex;gap:8px}.bb-sw button{width:28px;height:28px;border:2px solid #fff;outline:1.5px solid #c9c0b0;cursor:pointer}.bb-sw button.on{outline:2.5px solid #111}
.bb-row{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-end}.bb-row label{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700}
.bb-deps{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.bb-dep{border:1px solid #ddd6c9;padding:10px 12px;display:flex;flex-direction:column;gap:6px;background:#fff}
.bb-dep .t{display:flex;gap:8px;align-items:baseline}.bb-dep .t .bb-tier{margin-left:auto}
.bb-dep table{border-collapse:collapse;font-size:12px}.bb-dep th{font-size:10.5px;text-align:right;padding:0 4px}.bb-dep td{padding:2px 4px}.bb-dep input{width:44px;text-align:right}
.bb-aside{position:sticky;top:8px;background:#fff;border:1.5px solid #111;padding:16px 18px;display:flex;flex-direction:column;gap:10px}
.bb-aside .big{font:600 30px "EB Garamond",serif}.bb-aside .ln{display:flex;justify-content:space-between}
.bb-empty{background:#fff;border:1px dashed #111;padding:26px;text-align:center;font-weight:700}
@media print{.bb-tabs,.bb-bar,.bb-side,.bb-plus,.bb-more{display:none!important}}`;
  function addCss(){if(document.getElementById('bbCss'))return;const s=document.createElement('style');s.id='bbCss';s.textContent=css;document.head.appendChild(s)}
  const theme=()=>BB().setup.theme||THEMES[0];
  function tint(c){c=c.replace('#','');const m=i=>Math.round(parseInt(c.substr(i,2),16)*0.16+255*0.84).toString(16).padStart(2,'0');return '#'+m(0)+m(2)+m(4)}
  const FR_ICON=`<svg width="15" height="15" viewBox="0 0 24 24" aria-label="Fringes"><path d="M4 20V9l8-5 8 5v11z" fill="#3c4650" stroke="#111" stroke-width="1.4"/><path d="M9 20v-6h6v6" fill="#fff"/></svg>`;
  const TAG_ICON=`<svg width="15" height="15" viewBox="0 0 24 24" aria-label="Tagged"><path d="M3 3h9l9 9-9 9-9-9z" fill="#bd5103" stroke="#111" stroke-width="1.6"/><circle cx="8" cy="8" r="1.6" fill="#fff"/></svg>`;
  const unitOpts=u=>{const L=UNITS.concat(BB().units||[]);if(u&&!L.includes(u))L.push(u);return '<option value=""></option>'+L.map(x=>`<option ${x===u?'selected':''}>${e(x)}</option>`).join('')};
  const phOf=ac=>{const p=(ac.phases||[]).concat(ac.extras||[]);return p.length?p:(ac.items||[]).map(x=>x.name)};
  const TAGPAL=['#3c4650','#bd5103','#2b3a67','#1f4e3d','#5b2a3c','#6b4f1d','#b00012','#5a3d8a'];
  const tagColor=t=>(BB().tagc||{})[t]||TAGC[t]||'#3c4650';
  const tagSvg=c=>`<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h9l9 9-9 9-9-9z" fill="${c}" stroke="#111" stroke-width="1.6"/><circle cx="8" cy="8" r="1.6" fill="#fff"/></svg>`;
  const FX_ICON=`<svg width="15" height="15" viewBox="0 0 24 24" aria-label="Uses a global"><circle cx="12" cy="12" r="9.2" fill="#fff" stroke="#111" stroke-width="1.6"/><path d="M2.800 12h18.400M12 2.800c-5 5-5 13.400 0 18.400M12 2.800c5 5 5 13.400 0 18.400" fill="none" stroke="#111" stroke-width="1.400"/></svg>`;
  const gTip=(vals,g)=>{const names={};for(const d of gDefs())for(const r of d.rows)names[r[0]]=r[1];const out=[];for(const v of vals)for(const c of (String(v).toUpperCase().match(/[A-Z][A-Z0-9_]*/g)||[]))if(names[c]&&!out.find(o=>o[0]===c))out.push([c,names[c],g[c]]);return out.map(([c,n,v])=>`${e(n)} · ${v==null?'':+v}`).join('<br>')};
  const NOTE_ICON=`<svg width="15" height="15" viewBox="0 0 24 24" aria-label="Note"><path d="M4 3h12l4 4v14H4z" fill="#faf3e6" stroke="#111" stroke-width="1.6"/><path d="M8 10h8M8 14h8M8 18h5" stroke="#111" stroke-width="1.5"/></svg>`;
  const tagDot=t=>`<span class="bb-ico">${tagSvg(tagColor(t))}<span class="tip">${e(String(t).charAt(0)+String(t).slice(1).toLowerCase())}</span></span>`;
  const tagHTML=t=>`<span class="bb-tag" style="background:${tagColor(t)}">${e(t)}</span>`;

  // ---------- vendors and their payment terms (agreed Dec 7). A line can name its vendor (vn) and when it pays (py).
  // A vendor's terms are saved with the production (bb.vend) and in the person's own account, so they're reused on
  // every production. A line with a vendor whose terms aren't known pays at booking and shows TERMS?.
  const PAYS=[['booking','At booking'],['pickup','At pickup'],['first','First shoot day'],['each','Each shoot day'],['wrap','At wrap · return'],['net15','Net 15 after wrap'],['net30','Net 30 after wrap'],['post','Across post'],['delivery','At delivery']];
  let AV=null;
  function acctVend(){if(AV)return AV;AV={};try{const c=window.CFAccount&&CFAccount.collection('grove');if(c)c.doc('vendterms').get().then(d=>{AV=Object.assign(AV,(d.exists&&d.data().v)||{});render2()}).catch(()=>{})}catch(z){}return AV}
  const vkey=n=>String(n||'').trim().toLowerCase();
  function vendTerms(n){if(!n)return null;const b=FZ||BBr();const own=Object.entries(b.vend||{}).find(([k])=>vkey(k)===vkey(n));if(own)return own[1];if(b._frz&&b._mx>=2)return null;const a=acctVend();const k=Object.keys(a).find(k=>vkey(k)===vkey(n));return k?a[k]:null}
  function saveVend(n,o){n=String(n||'').trim();if(!n)return;mutBB(b=>{b.vend=Object.assign({},b.vend||{});const cur=Object.keys(b.vend).find(k=>vkey(k)===vkey(n))||n;b.vend[cur]=Object.assign({},b.vend[cur]||{},o)},1);
    const a=acctVend();a[n]=Object.assign({},a[n]||{},o);try{const c=window.CFAccount&&CFAccount.collection('grove');if(c)c.doc('vendterms').set({kind:'vendterms',v:a},{merge:true}).catch(()=>{})}catch(z){}}
  // a fee paid in parts (r.py 'parts', r.pp [{p: %, at: milestone}]); parts that don't add to 100% show amber, never block
  const MILES=[['sign','Signing'],['first','First shoot day'],['wrap','Wrap'],['dcut','Director’s cut'],['lock','Picture lock'],['mix','Final mix'],['delivery','Delivery']];
  const PPRE=[['50 / 50',[[50,'sign'],[50,'delivery']],'signing · delivery'],['50 / 50',[[50,'sign'],[50,'first']],'signing · first shoot day'],['20 / 60 / 10 / 10',[[20,'sign'],[60,'first'],[10,'lock'],[10,'delivery']],'signing · first shoot day · picture lock · delivery']];
  const partsSum=r=>Math.round((r.pp||[]).reduce((a,x)=>a+(+x.p||0),0)*100)/100;
  function partsHTML(r,id){const P=r.pp||[];const t=partsSum(r);
    return `<div class="bb-lbl" style="margin-top:8px">Parts</div><div style="display:flex;gap:4px;flex-wrap:wrap;margin:4px 0">${PPRE.map(([l,,w],i)=>`<button class="bb-btn s" title="${w}" onclick="GroveBB.parts('${id}','pre',${i})">${l}<span style="font-weight:400"> · ${w.split(' · ').length===2?w:'director'}</span></button>`).join('')}</div>
      ${P.map((x,i)=>`<div style="display:flex;gap:4px;align-items:center;margin-top:4px"><input class="bb-fld" style="width:56px;text-align:right" aria-label="Percent" value="${e(x.p??'')}" onchange="GroveBB.parts('${id}','p',${i},this.value)"><span>%</span><select class="bb-fld" style="flex:1;min-width:0" aria-label="When" onchange="GroveBB.parts('${id}','at',${i},this.value)">${MILES.map(([k,l])=>`<option value="${k}" ${x.at===k?'selected':''}>${l}</option>`).join('')}</select><button class="bb-more" style="visibility:visible" aria-label="Remove part" onclick="GroveBB.parts('${id}','del',${i})">✕</button></div>`).join('')}
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><button class="bb-btn s" onclick="GroveBB.parts('${id}','add')">+ Part</button><b style="${P.length&&t!==100?'color:#fff;background:#b86e00;padding:1px 6px':''}">${t}%${P.length&&t!==100?' · not 100%':''}</b></div>`}
  // the account's Rate Library (read once): a line whose rate matches a library rate for its vendor / person that isn't
  // confirmed in writing gets a small amber mark
  let LIB=null,libP=null;function lib(){if(LIB||libP)return LIB||[];try{const c=CFAccount.collection('grove');libP=Promise.all([c.where('kind','==','rt').get(),c.where('kind','==','pv').get()]).then(([q,qp])=>{const P={};qp.docs.forEach(d=>{const o=d.data();P[d.id.slice(3)]=o.type==='vendor'?(o.company||o.contact||''):(o.name||'')});LIB=q.docs.map(d=>{const o=d.data();return Object.assign({},o,{who:o.pvId&&P[o.pvId]?P[o.pvId]:(o.who||'')})});render2()}).catch(()=>{LIB=[]})}catch(x){LIB=[]}return []}
  function unconfirmed(r,who){const L=lib();if(!L.length||r.r==null||r.r==='')return null;const rate=+ev(r.r,G());if(!rate)return null;const W=[r.vn,who].filter(Boolean).map(x=>String(x).trim().toLowerCase());if(!W.length)return null;
    return L.find(x=>!x.cw&&Math.abs((+x.amount||0)-rate)<0.005&&W.includes(String(x.who||'').trim().toLowerCase()))||null}
  // run fn reading the budget as version v has it
  function inVer(v,fn){const prev=FZ;FZ=frozenFor(v)||BB(v);try{return fn()}finally{FZ=prev}}
  const lastLocked=()=>{const L=BB().vers.filter(v=>v.locked).sort((x,y)=>(y.lat||y.at||0)-(x.lat||x.at||0));return L.length?L[0].id:null};
  function linePays(r){if(r.py==='parts')return {pays:'parts',parts:(r.pp||[]).filter(x=>+x.p>0),src:'line'};if(r.py)return {pays:r.py,src:'line'};const t=vendTerms(r.vn);if(t&&t.pays)return {pays:t.pays,dep:+t.dep||0,src:'vendor'};if(r.vn)return {pays:'booking',src:'unknown'};return null}
  // basis of a line, for Ranges & Risk: typed, else ALLOW (Allow unit), UNPRICED (no rate), QUOTE (a vendor with terms), ESTIMATE
  const BASES=['FIRM','QUOTE','ESTIMATE','ALLOW','UNPRICED'];
  function basis(r,z){if(r.bs)return r.bs;if(z&&z.unp)return 'UNPRICED';if(r.u==='Allow')return 'ALLOW';if((r.tg||[]).includes('DEFERRED'))return 'FIRM';return 'ESTIMATE'}

  // ---------- render
  const TABS=['Budget','Setup'];
  // every tab, in the approved order; a tab shows once its part is built (parts register in GroveBBMore)
  const ORDER=['Budget','Analysis','Expenses','Cost Report','Cash Flow & Financing','Setup','Print & Reports'];
  const PARTS={};
  window.GroveBBMore={reg(t,o){PARTS[t]=o},tabs(){return Object.keys(PARTS)},page(t){const p=PARTS[t];return p?p.html():null},get solver(){return !!PARTS.Analysis},part:t=>PARTS[t]};
  function rerender(){if(typeof render==='function')render()}
  // ---------- Koster chart: old account codes → Koster's, once per production
  const K=a=>(ITEMS&&ITEMS.remap&&ITEMS.remap[a])||a;let INV=null;
  function oldOf(n){n=String(n);if(!ITEMS||!ITEMS.remap)return n;if(!INV){INV={};for(const o in ITEMS.remap)if(!INV[ITEMS.remap[o]])INV[ITEMS.remap[o]]=o}if(INV[n])return INV[n];const c=String(Math.floor(+n/100)*100);const oc=(ITEMS.catOld||{})[c];return oc?String(+oc+98):n}
  // BD39: Post Schedule used to send Post Weeks as POSTWK and Pickup Days as PUDAY; they are POST and PICK
  const TWIN={POSTWK:'POST',PUDAY:'PICK'};
  function untwin(){const h=H(),raw=bbRaw();if(!h||!raw||!canEdit())return;const rx=/\b(POSTWK|PUDAY)\b/i,fix=v=>typeof v==='string'&&rx.test(v)?v.replace(/\b(POSTWK|PUDAY)\b/gi,m=>TWIN[m.toUpperCase()]):v;let ch=false;const b=clone(raw);
    const one=o=>{if(!o)return;for(const t in TWIN){const to=TWIN[t];if(o.g&&t in o.g){if(o.g[to]==null||o.g[to]==='')o.g[to]=o.g[t];delete o.g[t];ch=true}if(o.cg&&o.cg[t]){delete o.cg[t];ch=true}}for(const c in o.cg||{}){const n=fix(o.cg[c].f);if(n!==o.cg[c].f){o.cg[c].f=n;ch=true}}};
    one(b);for(const v of b.vers||[]){if(v.locked)continue;one(v.own);const L=h.sens('bbl~'+v.id);if(!L||!L.A)continue;const LL=clone(L);let c=false;for(const a in LL.A)for(const r of LL.A[a])for(const z of [r].concat(r.sub||[]))for(const k of ['a','x','r']){const n=fix(z[k]);if(n!==z[k]){z[k]=n;c=true}}if(c)h.sensPut('bbl~'+v.id,'money',LL)}
    for(const t in TWIN)if(b.inc&&b.inc['post.'+t]){b.inc['post.'+TWIN[t]]=b.inc['post.'+t];delete b.inc['post.'+t];ch=true}
    if(ch)h.sensPut('bb','money',b)}
  // names corrected in People by someone who can't change the budget
  function lateNames(){const h=H(),raw=bbRaw();if(!h||!raw||!canEdit())return;const r=h.get('ppn');const L=((r&&r.d&&r.d.L)||[]).filter(x=>x.at>(raw.nmAt||0));if(!L.length)return;for(const x of L)renamed(x.id,x.was,x.now);const b=clone(bbRaw());b.nmAt=Math.max(...L.map(x=>x.at));h.sensPut('bb','money',b)}
  function migrate(){const h=H();untwin();lateNames();if(!h||!ITEMS||!ITEMS.remap)return;const raw=bbRaw();if(!raw||raw.kv===2||!canEdit())return;const M=Object.assign({},raw.kv===1?(ITEMS.fix2||{}):ITEMS.remap);const K=a=>M[a]||a;const catOf=a=>String(Math.floor(+a/100)*100);
    const CM={};for(const o in M){const oc=catOf(o),nc=catOf(M[o]);(CM[oc]=CM[oc]||{})[nc]=((CM[oc]||{})[nc]||0)+1}const CK=c=>{const m=CM[c];return m?Object.keys(m).sort((x,y)=>m[y]-m[x])[0]:c};
    const km=(o,f)=>{const n={};for(const k in o||{}){const nk=f(k);if(Array.isArray(n[nk])&&Array.isArray(o[k]))n[nk]=n[nk].concat(o[k]);else if(!(nk in n))n[nk]=o[k]}return n};
    const b=clone(raw);const built=new Set();for(const c in ITEMS.categories)for(const a in ITEMS.categories[c].accounts)built.add(a);
    {const A={};const acc=(b.chart||{}).accts||{};for(const a in acc){const o=acc[a];if(!o.added)continue;const nc=CK(o.cat);let code=a;if(built.has(code)||catOf(code)!==nc){code=String(+nc+60);while(built.has(code)||A[code])code=String(+code+1)}A[code]=Object.assign({},o,{cat:nc});M[a]=code}
      for(const a in acc){const o=acc[a];if(!o.added&&!A[K(a)])A[K(a)]=o}
      const Cc={};for(const c in (b.chart||{}).cats||{}){const o=b.chart.cats[c];Cc[o.added?c:CK(c)]=o}b.chart={cats:Cc,accts:A}}
    b.tier=km(b.tier,k=>M[k]||(+k%100===0?CK(k):k));b.items=km(b.items,K);b.rng=km(b.rng,K);
    if(b.setup&&b.setup.dep&&b.setup.done)delete b.setup.dep;if(b.pr&&b.pr.deps)b.pr.deps=[...new Set(b.pr.deps.map(CK))];if(b.pr&&b.pr.sel)b.pr.sel=b.pr.sel.filter(k=>k!=='narr');
    for(const s of b.scen||[])for(const l of s.levers||[])if(l.a)l.a=K(l.a);
    for(const v of b.vers||[]){const L=h.sens('bbl~'+v.id);if(!L||!L.A)continue;const LL=clone(L);LL.A=km(LL.A,K);h.sensPut('bbl~'+v.id,'money',LL)}
    const fix=(id,fn)=>{const o=h.sens(id);if(!o)return;const c=clone(o);fn(c);h.sensPut(id,'money',c)};
    fix('bbx',x=>{for(const r of x.ex||[])if(r.acct)r.acct=K(String(r.acct));for(const r of x.vp||[])if(r.acct)r.acct=K(String(r.acct));for(const k in x.dpr||{})if(x.dpr[k].acct)x.dpr[k].acct=K(String(x.dpr[k].acct))});
    fix('bbc',c=>{c.tc=km(c.tc,K);for(const d of c.draws||[])if(d.to)d.to=K(String(d.to));for(const z of c.snaps||[]){const d=z.d;if(!d)continue;const add=(o,k,v)=>{if(!o[k]){o[k]=v;return}for(const q of ['bud','act','op','com','tc','efc','v'])o[k][q]=Math.round(((+o[k][q]||0)+(+v[q]||0))*100)/100};
        const nmC=k=>(ITEMS.categories[k]||{}).name,A={},C={};for(const k in d.acc||{}){const n=K(k);add(A,n,Object.assign({},d.acc[k],{cat:catOf(n)}))}
        for(const k in A){const cc=A[k].cat;add(C,cc,Object.assign({},A[k],{name:nmC(cc)||(d.cat[cc]||{}).name||'',cat:undefined}))}
        if(Object.keys(A).length){d.acc=A;for(const k in C)delete C[k].cat;d.cat=C;const R0=[['ABOVE THE LINE',1100,1999,'Total Above the Line'],['PRODUCTION',2000,4999,'Total Production'],['POST PRODUCTION',5000,5999,'Total Post Production'],['OTHER COSTS',6000,9999,'Total Other Costs']];
          d.grp=R0.map(([l,lo,hi,t])=>{const ks=Object.keys(C).filter(k=>+k>=lo&&+k<=hi);const s={bud:0,act:0,op:0,com:0,tc:0,efc:0,v:0};for(const k of ks)for(const q in s)s[q]=Math.round((s[q]+(+C[k][q]||0))*100)/100;return {l,t,ks,s}}).filter(g=>g.ks.length)}}});
    fix('bbcf',c=>{c.t=km(c.t,K)});fix('bbf',f=>{for(const s of f.src||[])if(s.acct)s.acct=K(String(s.acct))});
    b.kv=2;h.sensPut('bb','money',b)}
  function render2(){if(window.GroveScn&&GroveScn.embeds()==='budget'&&window.GroveBoard&&GroveBoard.tool()==='hat'){if(typeof render==='function')render();return}if(!window.GroveBoard||GroveBoard.tool()!=='budget')return;try{const hq=H();hq&&hq.quiet?hq.quiet(migrate):migrate()}catch(z){console.error(z)}const m=document.getElementById('main');if(!m||drawing)return;
    const a=document.activeElement,k0=a&&a.dataset&&a.dataset.k,want=wantK&&Date.now()-wantAt<700?wantK:null,k=want||k0,same=!!k0&&k===k0,pos=same?a.selectionStart:null,pe=same?a.selectionEnd:null,typed=same&&a.tagName==='INPUT'?a.value:null;
    const inPop=popWant||(a&&a.closest&&a.closest('.bb-pop')?(a.getAttribute('aria-label')||a.getAttribute('data-sec')||''):(!a||a===document.body?popLast:null));
    drawing=true;try{m.innerHTML=pageHTML()}finally{drawing=false}
    const pop=document.querySelector('.bb-pop.bb-drawer');
    if(pop&&(inPop!=null||popFocusFirst)){let el=null;if(inPop)el=pop.querySelector(`[aria-label="${CSS.escape(inPop)}"],[data-sec="${CSS.escape(inPop)}"]`);if(!el)el=pop.querySelector('.bb-sec.op select')||pop.querySelector('.bb-sec.op input')||pop.querySelector('.bb-sec>button');popFocusFirst=false;popWant=null;if(el){el.focus();return}}
    if(k){const el=document.querySelector(`[data-k="${CSS.escape(k)}"]`);if(el){restoring=true;try{el.focus()}finally{restoring=false}if(typed!=null)el.value=typed;else if(el.dataset.f!=null)el.value=el.dataset.f;try{if(pos!=null)el.setSelectionRange(pos,pe==null?pos:pe);else if(el.select&&el.tagName==='INPUT')el.select()}catch(x){}}}}
  let drawing=false,restoring=false,wantK=null,wantAt=0;
  // clicking into a number selects it, so typing replaces it instead of landing in the middle of $300.00
  document.addEventListener('focusin',ev=>{const t=ev.target;if(restoring||!t||t.tagName!=='INPUT'||!t.classList||!t.classList.contains('bb-ci')||!t.classList.contains('n')||!t.closest('.bb-t'))return;const key=t.dataset.k;setTimeout(()=>{const el=key?document.querySelector('.bb-t [data-k="'+CSS.escape(key)+'"]'):t;if(el&&document.activeElement===el)try{el.select()}catch(x){}},0);const up=e=>{e.preventDefault();t.removeEventListener('mouseup',up)};t.addEventListener('mouseup',up);setTimeout(()=>t.removeEventListener('mouseup',up),400)});const wantF=el=>{if(el&&el.dataset&&el.dataset.k){wantK=el.dataset.k;wantAt=Date.now()}};
  document.addEventListener('mousedown',ev=>{const el=ev.target&&ev.target.closest&&ev.target.closest('[data-k]');if(el)wantF(el)},true);
  // leaving a Rate field: show it as money straight away. (A redraw while typing swaps the field for a new one, so the browser
  // no longer reports a change on leaving and the typed digits stayed bare until the page was drawn again.)
  document.addEventListener('focusout',ev=>{const t=ev.target;if(restoring||drawing||!t||t.tagName!=='INPUT'||!t.dataset||!/\.r$/.test(t.dataset.k||'')||!t.closest('.bb-t')||t.dataset.f!=null)return;const s=t.value.trim();if(s&&/^[$\d.,\s-]+$/.test(s)&&num(s)!=null)t.value=money(num(s))});
  function pageHTML(){const h=H();if(!h)return '';
    if(!h.sensCan('money','v'))return `<div class="bb"><h1 class="bb-h1">Budget &amp; Books</h1><div class="bb-empty">Budget &amp; money is closed to you on this production.</div></div>`;
    if(!h._sensOn.money||!ITEMS)return `<div class="bb"><div class="bb-empty">Opening the budget…</div></div>`;
    const b=BB();if(!b.setup.done&&tab==='Budget')return `<div class="bb">${tabsHTML()}${firstHTML()}</div>`;
    return `<div class="bb">${tabsHTML()}${tab==='Setup'&&window.GroveBBSetup?GroveBBSetup.html():tab==='Incoming'&&window.GroveBBSetup?`<div class="bb-incw">${GroveBBSetup.incHTML()}</div>`:window.GroveBBMore&&GroveBBMore.page(tab)!=null?GroveBBMore.page(tab):budgetHTML()}</div>`}
  function tabsHTML(){const T=ORDER.filter(t=>TABS.includes(t)||PARTS[t]);const inc=window.GroveBBSetup?GroveBBSetup.incoming():0;
    return `<nav class="bb-tabs">${T.map(t=>`<button class="${tab===t||(t==='Budget'&&tab==='Incoming')?'on':''}" onclick="GroveBB.tab('${t}')">${t}</button>`).join('')}${keysHTML()}</nav>`}
  // keyboard shortcuts, shown on hover (or focus) from the tab row
  const KEYS=[['Moving',[['↑ ↓','Select a row'],['return','Open it'],['esc','Back up a level'],['tab · ⇧ tab','Next or previous field'],['⌘ ↓','Open a line’s items'],['⌘ ↑','Back to the account']]],
    ['Lines',[['⌘ return','New line'],['⌘ D','Fill down from the line above'],['⇧ ⌘ D','Duplicate'],['⌘ delete','Remove'],['⌥ ↑ · ⌥ ↓','Move a line'],['⌘ I','Line details'],['⌘ C · ⌘ V','Copy and paste a line, or an account’s lines']]],
    ['Amounts',[['Type a name','Pick a global in Amount, X or Rate']]]];
  function keysHTML(){return `<button type="button" class="bb-keys" aria-label="Keyboard shortcuts" onclick="window.GroveKeys&&GroveKeys.help()">⌘ Keys</button>`}

  function statsHTML(X){const b=BB();const cap=num(b.setup.cap);const over=cap!=null?X.total-cap:null;
    return `<div class="bb-card bb-stats"><div><span class="bb-lbl">Estimate</span><b>${money(X.total)}</b></div>${cap!=null?`<div><span class="bb-lbl">Cap</span><b>${money(cap)}</b></div><div><span class="bb-lbl">${over>0?'Over cap':'Under cap'}</span><b class="${over>0?'bad':''}">${money(Math.abs(over))}</b></div>`:''}
      <div><span class="bb-lbl">Unpriced</span><b>${X.unpriced}</b></div>${X.deferred?`<div><span class="bb-lbl">Deferred</span><b>${money(X.deferred)}</b></div>`:''}${sagWarn(X)}
      ${window.GroveBBMore&&GroveBBMore.solver?`<div class="go"><button class="bb-btn o" onclick="GroveBB.solve()">Solve for cap</button></div>`:''}</div>`}
  function sagWarn(X){const a=agreement();const r=SAG&&a&&SAG.rules[a];if(!r||!r.budget_max)return '';if(X.total<r.budget_max*0.9)return '';
    return `<div><span class="bb-lbl">SAG-AFTRA cap</span><b class="${X.total>r.budget_max?'bad':''}">${money(r.budget_max)}</b></div>`}

  function barHTML(){const b=BB();const C=chart();const crumbs=[['Topsheet',"GroveBB.lvl('top')"]];
    if(lvl!=='top'&&C[cur])crumbs.push([`${C[cur].name} (${cur})`,"GroveBB.lvl('cat','"+cur+"')"]);if((lvl==='acct'||lvl==='sub')&&curA){const ac=acctOf(curA);if(ac)crumbs.push([`${ac.name} (${curA})`,"GroveBB.lvl('acct','"+curA+"')"])}if(lvl==='sub'){const r=(LN().A[curA]||[]).find(z=>z.id===curS);crumbs.push([(r&&r.d)||'Line',null])}
    const vs=b.vers;const lk=locked();
    return `<div class="bb-bar"><label style="display:inline-flex;gap:6px;align-items:center"><span class="bb-lbl">Version</span><select class="bb-fld" style="font-weight:900" onchange="GroveBB.ver(this.value)">${vs.map(v=>`<option value="${v.id}" ${v.id===b.cv?'selected':''}>${e(v.name)}${v.locked?' · Locked':''}</option>`).join('')}<option value="+">New version…</option></select></label>
      <button class="bb-btn s" onclick="GroveBB.lock()" ${canEdit()?'':'disabled'}>${lk?'Unlock':'Lock'}</button><button class="bb-btn s ${cmp?'k':''}" onclick="GroveBB.cmp()">Compare</button>
      <span style="width:1px;height:22px;background:#ddd6c9"></span>
      <nav class="bb-crumb">${crumbs.map(([t,fn],i)=>(i?'<span>›</span>':'')+(fn&&i<crumbs.length-1?`<a onclick="${fn}">${e(t)}</a>`:`<span>${e(t)}</span>`)).join('')}</nav>
      <div class="r">${window.GroveBBSetup?`<button class="bb-btn s" onclick="GroveBB.tab('Incoming')" style="display:inline-flex;gap:6px">Incoming${GroveBBSetup.incoming()?` <span class="bb-badge">${GroveBBSetup.incoming()}</span>`:''}</button>`:''}
        <button class="bb-btn s" onclick="GroveBB.pop('as',event)">Assumptions</button><button class="bb-btn s" onclick="GroveBB.pop('view',event)">View ▾</button>
        <button class="bb-btn s ${panel?'k':''}" onclick="GroveBB.panel()">Globals | Fringes</button>${menu&&menu.at==='bar'?menu.html:''}</div></div>${lockBar()}`}
  // a locked version shows what it was locked with; when today's schedule, globals or rates would change it, say by how much
  // a locked version with today's schedule and rates: its own typed globals, the Schedule's numbers as they are now
  function todayFor(){const b=BB();try{if(b.setup.sched==='in'||(b.hist||[]).some(z=>z.from==='Schedule'&&z.st==='a')){const fz=((b.vers.find(z=>z.id===b.cv)||{}).frz||{}).g||{};const fs=schedFacts();for(const k in fs)if(fz[k]!=null&&+fz[k]!==+fs[k])b.g[k]=fs[k]}}catch(x){}return b}
  function lockBar(){const b=BB();const x=b.vers.find(z=>z.id===b.cv);if(!x||!x.locked||!x.frz)return '';let a,t;try{a=calc().total;t=calc(LN(),todayFor()).total}catch(err){return ''}
    if(Math.abs(a-t)<0.5)return '';const when=x.lat?new Date(x.lat).toLocaleDateString('en-US',{month:'short',day:'numeric'}):'';
    return `<div class="bb-lockbar" data-k="lockbar"><span><b>Locked${when?' '+e(when):''} at ${money(a)}.</b> Today's schedule, globals and rates make it ${money(t)}.</span>${canEdit()?`<button class="bb-btn s k" data-k="lockrev" onclick="GroveBB.revise()">New Version From Today</button>`:''}</div>`}

  function budgetHTML(){const X=calc();const C=chart();if(lvl!=='top'&&!C[cur])lvl='top';if(lvl==='acct'&&!acctOf(curA))lvl=C[cur]?'cat':'top';
    if(lvl==='sub'&&!((LN().A[curA]||[]).find(z=>z.id===curS)||{}).sub)lvl='acct';const body=lvl==='top'?topHTML(X,C):lvl==='cat'?catHTML(X,C):lvl==='sub'?subHTML(X):acctHTML(X);
    return `<div class="bb-one">${barHTML()}${statsHTML(X)}</div>${cmp?cmpHTML():''}<div class="bb-wrap"><div class="l">${body}</div>${panel?sideHTML():''}</div>`}

  const info=(k,key,name)=>{if(view.noinfo||!window.GroveBBInfo)return '';const t=GroveBBInfo.get(k,key,name);return t?`<span class="bb-ico bb-i" tabindex="0" onclick="event.stopPropagation()"><i>i</i><span class="tip">${e(t)}</span></span>`:''};
  // opts (optional): [{l, s, fn}] things to pick instead of typing; the list narrows as you type
  function ask(label,def,cb,opts){const old=document.querySelector('.bb-ask');if(old)old.remove();const w=document.createElement('div');w.className='bb-ask';opts=opts||[];
    w.innerHTML=`<div><b>${e(label)}</b><input type="search" class="bb-fld" style="width:100%" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" name="grove-q-${Date.now()}" data-1p-ignore data-lpignore="true" data-form-type="other" aria-label="${e(label)}" value="${e(def||'')}">${opts.length?'<div class="bb-askl"></div>':''}<div style="display:flex;gap:8px;justify-content:flex-end"><button class="bb-btn s" data-x="0">Cancel</button><button class="bb-btn s o" data-x="1">Add</button></div></div>`;
    const i=w.querySelector('input');const done=ok=>{const v=i.value.trim();w.remove();if(ok&&v)cb(v)};
    const draw=()=>{const box=w.querySelector('.bb-askl');if(!box)return;const q=i.value.trim().toLowerCase();const L=opts.map((o,n)=>[o,n]).filter(([o])=>!q||(o.l+' '+(o.s||'')).toLowerCase().includes(q));box.innerHTML=L.map(([o,n])=>`<button type="button" data-o="${n}"><b>${e(o.l)}</b>${o.s?`<span>${e(o.s)}</span>`:''}</button>`).join('');box.hidden=!L.length};
    w.addEventListener('click',ev=>{if(ev.target===w){done(false);return}const ob=ev.target.closest('[data-o]');if(ob){const o=opts[+ob.dataset.o];w.remove();o.fn();return}const x=ev.target.dataset&&ev.target.dataset.x;if(x!=null)done(x==='1')});
    i.addEventListener('input',draw);i.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter')done(true);if(ev.key==='Escape')done(false)});document.body.appendChild(w);draw();i.focus();i.select()}
  function plus(where,arg){return canEdit()&&!locked()?`<button class="bb-plus" aria-label="Add here" onclick="event.stopPropagation();GroveBB.add('${where}','${arg}',event)">+</button>`:''}
  function topHTML(X,C){const L=LN(),th=theme(),ti=tint(th);let h=`<div class="bb-card" style="overflow:visible"><table class="bb-t bb-nav ${view.nofr?'bb-nofr':''}"><thead><tr><th style="background:${th};width:80px">Acct #</th><th style="background:${th}">Account</th><th class="n" style="background:${th};text-align:right">Fringes${info('col','Fringes')}</th><th style="background:${th};text-align:right">Total</th></tr></thead><tbody>`;
    for(const [k,label,lo,hi] of GROUPS){const cats=Object.keys(C).filter(c=>+c>=lo&&+c<=hi&&catInUse(c,C,L));if(!cats.length&&k!=='atl')continue;
      h+=`<tr class="bb-gh"><td colspan="4" style="background:${th}">${label}${k==='atl'?info('col','Above the line'):k==='prod'?info('col','Below the line'):''}</td></tr>`;
      for(const c of cats){const x=C[c];const sd=Object.values(x.acc).some(ac=>(L.A[ac.code]||[]).some(r=>usesG(r,'SD')));
        h+=`<tr class="${hl&&Object.values(x.acc).some(ac=>(L.A[ac.code]||[]).some(r=>usesG(r,hl)))?'bb-hl':''}"><td style="font-weight:900">${plus('cat',c)}<a onclick="GroveBB.lvl('cat','${c}')">${c}</a></td><td><a style="font-weight:700" onclick="GroveBB.lvl('cat','${c}')">${e(x.name)}</a>${info('cat',c)}${X.defCat[c]?`<span class="bb-chip">Deferred ${money(X.defCat[c])}</span>`:''}${X.unpCat[c]?`<span class="bb-chip">${X.unpCat[c]} unpriced</span>`:''}</td><td class="n">${X.cat[c].fr?money(X.cat[c].fr):''}</td><td class="n" style="font-weight:700">${money(X.cat[c].t)}</td></tr>`}
      h+=`<tr class="bb-tot"><td style="background:${ti}"></td><td style="background:${ti}">Total ${label.toLowerCase().replace(/\b\w/g,m=>m.toUpperCase()).replace('The','the')}</td><td style="background:${ti}"></td><td class="n" style="background:${ti}">${money(X.grp[k])}</td></tr>`}
    const T=(l,v,f)=>`<tr class="bb-tot"><td style="background:${ti}"></td><td style="background:${ti}">${l}</td><td class="n" style="background:${ti}">${f||''}</td><td class="n" style="background:${ti}">${v}</td></tr>`;
    h+=T('Total Below the Line',money(X.btl))+T('Total Above &amp; Below the Line',money(X.ab))+T(`Contingency ${pctS(X.contPct)}${info('col','Contingency')}`,money(X.cont))+X.cc.map(c=>T(`${e(c.name)} ${pctS(c.pct)}`,money(c.amt))).join('');
    h+=`<tr class="bb-grand"><td style="background:${th}"></td><td style="background:${th}">Grand Total</td><td class="n" style="background:${th}">${money(X.fr)}</td><td class="n" style="background:${th}">${money(X.total)}</td></tr>`;
    if(X.deferred)h+=`<tr><td></td><td style="font-weight:700">Deferred · not in total</td><td></td><td class="n" style="font-weight:700">${money(X.deferred)}</td></tr>`;
    const hid=Object.keys(C).filter(c=>!catInUse(c,C,L)).length;
    h+=`</tbody></table></div>`;if(hid&&canEdit())h+=`<div><button class="bb-btn s" onclick="GroveBB.pop('showcat',event)">+ Category · ${hid} empty, hidden</button>${menu&&menu.at==='showcat'?menu.html:''}</div>`;
    return h}
  function catHTML(X,C){const L=LN(),th=theme(),ti=tint(th),c=cur,x=C[c];const acc=Object.values(x.acc).filter(a=>inUse(a.code,L,a));
    let h=`<h1 class="bb-h1">${e(x.name)} <span>${c}</span>${info('cat',c)}</h1><div class="bb-card" style="overflow:visible"><table class="bb-t bb-nav ${view.nofr?'bb-nofr':''}"><thead><tr><th style="background:${th};width:80px">${plus('acct0',c)}Acct #</th><th style="background:${th}">Account</th><th style="background:${th};text-align:right">Fringes</th><th style="background:${th};text-align:right">Total</th></tr></thead><tbody>`;
    for(const a of acc){const A=X.acc[a.code]||{t:0,fr:0};
      h+=`<tr class="${hl&&(L.A[a.code]||[]).some(r=>usesG(r,hl))?'bb-hl':''}"><td style="font-weight:900">${plus('acct',a.code)}<a onclick="GroveBB.lvl('acct','${a.code}')">${a.code}</a></td><td><a style="font-weight:700" onclick="GroveBB.lvl('acct','${a.code}')">${e(a.name)}</a>${info('acct',a.code,a.name)}${A.def?`<span class="bb-tag" style="background:${TAGC.DEFERRED}">DEFERRED</span>`:''}${A.unp?`<span class="bb-chip">${A.unp} unpriced</span>`:''}</td><td class="n">${A.fr?money(A.fr):''}</td><td class="n" style="font-weight:700">${money(A.t)}</td></tr>`}
    if(!acc.length)h+=`<tr><td colspan="4" style="padding:16px 10px;font-weight:700"></td></tr>`;
    h+=`<tr class="bb-tot"><td colspan="3" style="background:${ti}">Total ${e(x.name)}</td><td class="n" style="background:${ti}">${money(X.cat[c].t)}</td></tr>`;
    if(X.defCat[c])h+=`<tr><td colspan="3" style="font-weight:700">Deferred · not in total</td><td class="n" style="font-weight:700">${money(X.defCat[c])}</td></tr>`;
    h+=`</tbody></table></div>`;const hid=Object.values(x.acc).filter(a=>!inUse(a.code,L,a));
    if(hid.length&&canEdit())h+=`<div style="position:relative"><button class="bb-btn s" onclick="GroveBB.pop('showacct',event)">+ Account · ${hid.length} empty, hidden</button>${menu&&menu.at==='showacct'?menu.html:''}</div>`;return h}

  function acctHTML(X){const L=LN(),th=theme(),ti=tint(th),a=curA,ac=acctOf(a),rows=L.A[a]||[],g=G(),ed=canEdit()&&!locked();const V2=view;
    const cols=['','Status','Description','Amount','Unit','X','Rate','Subtotal'].concat(V2.efp?['Fringe %']:[]).concat(V2.note?['Note']:[]).concat(['Total','']);
    // Amount, X and Rate can be typed as a formula (SD, RW*2…); the field shows the number it works out to, the formula only while editing
    const inp=(r,f,v,cls,ph)=>{const fx=(f==='a'||f==='x'||f==='r')&&isFx(v);const shown=fx?(SHOWF||ev(v,g)==null?v:fxShow(f,ev(v,g))):v;
      // a note can hold several lines (⌥Return starts a new one)
      if(f==='note')return `<textarea class="bb-ci bb-note" rows="${Math.max(1,String(v||'').split('\n').length)}" data-k="${r.id}.note" ${ed?'':'disabled'} oninput="this.rows=Math.max(1,this.value.split('\\n').length);GroveBB.cell('${r.id}','note',this.value)" onchange="GroveBB.cell('${r.id}','note',this.value,1)">${e(v??'')}</textarea>`;
      return `<input class="bb-ci ${cls||''}" data-k="${r.id}.${f}" value="${e(shown??'')}" ${fx?`data-f="${e(v)}" data-v="${e(shown??'')}" onfocus="this.value=this.dataset.f" onblur="if(this.dataset.v!=null&&this.value===this.dataset.f)this.value=this.dataset.v"`:''} ${ph?`placeholder="${ph}"`:''} ${ed?'':'disabled'} oninput="GroveBB.cell('${r.id}','${f}',this.value)" onchange="GroveBB.cell('${r.id}','${f}',this.value,1)">`};
    let h=`<h1 class="bb-h1">${e(ac.name)} <span>${a}</span>${info('acct',a,ac.name)}</h1><div class="bb-card" style="overflow:visible"><table class="bb-t"><thead><tr>${cols.map((c,i)=>`<th style="background:${th};${['Amount','X','Rate','Subtotal','Total','Fringe %'].includes(c)?'text-align:right':''}">${i===0?plus('line',''):''}${c}${c?info('col',c):''}</th>`).join('')}</tr></thead><tbody>`;
    const nc=cols.length;const GN=goneIn(L),GO={};for(const r of rows)if(r.k==='person'){const g=goneOf(r);if(g||GN[r.id]!=null)GO[r.id]=GN[r.id]!=null?GN[r.id]:''}const shut=new Set(BB().shut||[]);let inShut=null;
    for(const r of rows){const R=X.rows[r.id]||{};
      if(r.k==='person'||r.k==='group'){if(r.k==='group'&&((r.pr&&shut.has(r.pr))||(X.gpar[r.id]||[]).some(x=>shut.has(x))))continue;inShut=shut.has(r.id)?r.id:null;const sum=rows.filter(z=>(r.k==='person'?z.pr===r.id:X.rows[z.id]&&(X.rows[z.id].gs||[]).includes(r.id))).reduce((s,z)=>s+((X.rows[z.id]||{}).t||0),0);
        h+=`<tr class="${r.k==='person'?'bb-ph':'bb-gr'}"><td>${plus('line',r.id)}<span class="bb-grip" draggable="${ed}" ondragstart="GroveBB.drag('${r.id}')" ondragover="event.preventDefault()" ondrop="GroveBB.drop('${r.id}')">⠿</span></td><td colspan="${nc-3}"><span style="display:inline-flex;gap:8px;align-items:center;width:100%"><input class="bb-ci" style="font-weight:900;max-width:360px" data-k="${r.id}.d" value="${e(r.d||'')}" ${ed?'':'disabled'} onchange="GroveBB.cell('${r.id}','d',this.value,1)">${view.notags?'':(r.tg||[]).map(tagDot).join('')}${GO[r.id]!=null?leftTag()+oweBtn(r.id,oweSt(rows,r.id,GO[r.id]),ed):''}</span></td>
          <td class="n">${money(sum)}</td><td style="text-align:right;white-space:nowrap"><button class="bb-more" aria-label="More" onclick="GroveBB.pop('row:${r.id}',event)">⋯</button><button class="bb-more" style="visibility:visible" aria-label="${shut.has(r.id)?'Expand':'Collapse'}" onclick="GroveBB.shut('${r.id}')">${shut.has(r.id)?'▸':'▾'}</button>${menu&&menu.at==='row:'+r.id?menu.html:''}</td></tr>`;continue}
      if((r.pr&&shut.has(r.pr))||(R.gs||[]).some(x=>shut.has(x)))continue;
      const fi=R.br&&R.br.length?`<span class="bb-ico">${FR_ICON}<span class="tip">${R.br.map(([n,v])=>v==null?`${e(n)} <b>NEEDS REVIEW</b>`:`${e(n)} ${money(v)}`).join('<br>')}</span></span>`:'';
      const fxs=['a','x','r'].map(f=>r[f]).filter(isFx);const ti2=(view.notags?'':(r.tg||[]).map(tagDot).join(''))+(fxs.length?`<span class="bb-ico">${FX_ICON}<span class="tip">${gTip(fxs,g)}</span></span>`:'')+(r.note?`<span class="bb-ico">${NOTE_ICON}<span class="tip">${e(r.note)}</span></span>`:'');const isHL=hl&&usesG(r,hl);
      h+=`<tr class="${isHL?'bb-hl':''}" ondblclick="if(!event.target.closest('.bb-pop'))GroveBB.pop('row:${r.id}',event)"><td>${plus('line',r.id)}<span class="bb-grip" draggable="${ed}" ondragstart="GroveBB.drag('${r.id}')" ondragover="event.preventDefault()" ondrop="GroveBB.drop('${r.id}')">⠿</span></td><td style="white-space:nowrap"><span style="display:inline-flex;gap:5px;align-items:center">${fi}${ti2}</span></td>
        <td class="desc"><span style="display:flex;align-items:center">${inp(r,'d',r.d,'','Description')}${r.vn&&!r.py&&!vendTerms(r.vn)?`<span class="bb-tag" style="background:#b00012" title="${e(r.vn)} · payment terms not known yet, so it pays at booking">TERMS?</span>`:''}${(()=>{const u=unconfirmed(r,r.pr&&rows.find(x=>x.id===r.pr)?rows.find(x=>x.id===r.pr).d:'');return u?`<span class="bb-tag" style="background:#b86e00" title="Rate Library: ${e(u.what||'')} ${money(+u.amount)}${u.qb?' · quoted by '+e(u.qb):''} · not confirmed in writing">QUOTE</span>`:''})()}${r.py==='parts'&&(r.pp||[]).length&&partsSum(r)!==100?`<span class="bb-tag" style="background:#b86e00" title="Paid in parts · the parts add to ${partsSum(r)}%">PARTS ${partsSum(r)}%</span>`:''}${r.pr&&GO[r.pr]!=null?oweBtn(r.id,R.no?'Nothing Owed':'Still Owed',ed):''}</span></td>
        ${r.sub&&r.sub.length?`<td colspan="4" style="text-align:right"><button class="bb-btn s" onclick="GroveBB.sheet('${r.id}')">${r.sub.length} item${r.sub.length===1?'':'s'}${R.su?` · ${R.su} unpriced`:''} ▸</button></td>`:`<td style="width:70px">${inp(r,'a',r.a,'n',r.u==='%'?'%':'1')}</td><td style="width:84px"><select class="bb-ci bb-usel" data-k="${r.id}.u" ${ed?'':'disabled'} onchange="GroveBB.cell('${r.id}','u',this.value,1)">${unitOpts(r.u)}</select></td>
        <td style="width:56px">${inp(r,'x',r.x,'n','1')}</td><td style="width:104px">${r.u==='%'?`<span class="bb-f" >${money((R.s||0)/((ev(r.a,g)||100)/100)||0)}</span>`:inp(r,'r',rateShow(r.r),'n','Unpriced')}</td>`}
        <td class="n">${R.unp?'':money(R.s)}</td>${V2.efp?`<td class="n">${R.s?pctS(R.fr/R.s*100):''}</td>`:''}${V2.note?`<td>${inp(r,'note',r.note,'','')}</td>`:''}<td class="n" style="font-weight:700">${R.def?`<span title="Deferred · not in total">${money(R.s)}</span>`:money(R.t)}</td>
        <td style="text-align:right"><button class="bb-more" aria-label="More" onclick="GroveBB.pop('row:${r.id}',event)">⋯</button>${menu&&menu.at==='row:'+r.id?menu.html:''}</td></tr>`}
    if(!rows.length)h+=`<tr><td colspan="${nc}" style="padding:16px 10px;font-weight:700">${ed?`<button class="bb-btn s o" aria-label="Add" onclick="GroveBB.add('line','')">+</button><button class="bb-btn s" style="margin-left:8px" onclick="GroveBB.unshow('${a}')">Remove account</button>`:''}</td></tr>`;
    if(addAt&&addAt.acct===a)h+=`<tr><td colspan="${nc}" style="padding:0;border:0">${addPopHTML(ac,rows)}</td></tr>`;
    h+=`<tr class="bb-tot"><td colspan="${nc-2}" style="background:${ti}">Total ${e(ac.name)}</td><td class="n" style="background:${ti}">${money((X.acc[a]||{}).t)}</td><td style="background:${ti}"></td></tr>`;
    if((X.acc[a]||{}).def)h+=`<tr><td colspan="${nc-2}" style="font-weight:700">Deferred · not in total</td><td class="n" style="font-weight:700">${money(X.acc[a].def)}</td><td></td></tr>`;
    h+=`</tbody></table></div>`;if(rows.length&&ed)h+=`<div><select class="bb-fld" aria-label="Copy this account's lines to" onchange="GroveBB.copyAcct(this.value);this.value=''"><option value="">Copy lines to…</option>${acctOptsAll(chart(),L)}</select></div>`;return h}

  // ---------- the "+" pop-up at detail level: built-in items (or a person's phases), new item, group
  function people(){const h=H(),out=[];try{for(const r of h.all('pp')){if(window.GroveGone&&!GroveGone.live(r.id))continue;const d=r.d||{};if(window.GrovePeople&&GrovePeople.passed(d))continue;if(d.kind==='crew'){const nm=d.name||'';(d.roles||[]).forEach(x=>out.push({id:r.id,name:nm,role:x.title||'',dept:x.dept||'',kind:'crew',union:d.union||''}))}
        else if(d.kind==='cast'){const c=(typeof CAST!=='undefined'&&CAST[d.ck])||{};out.push({id:r.id,name:d.name||c.actor||'',role:c.ch||d.role||'',kind:'cast',ck:d.ck,sup:castSup(d.ck),hire:GroveHire.ofCast(d.ck),union:d.union||''})}else if(d.role)out.push({id:r.id,name:d.name||'',role:d.role,kind:'dp',hire:GroveHire.ofRole(d.role),union:d.union||''})}}catch(x){}
    try{for(const k in CAST)if(!out.find(p=>p.kind==='cast'&&String(p.ck)===String(k)))out.push({id:'cast:'+k,name:CAST[k].actor||'',role:CAST[k].ch||'',kind:'cast',ck:k,sup:castSup(k),hire:GroveHire.ofCast(k),union:''})}catch(x){}
    return out.filter(p=>p.name||p.role)}
  // who belongs to an account: the role that matches its name; failing that, the account's department
  const RN=t=>String(t||'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\b1st\b/g,'first').replace(/\b2nd\b/g,'second').replace(/\b3rd\b/g,'third').replace(/\bad\b/g,'assistant director').replace(/\bac\b/g,'assistant camera').replace(/\b(dp|dop)\b/g,'director of photography').replace(/\bupm\b/g,'unit production manager').replace(/\bpa\b/g,'production assistant').replace(/\bgaffer\b/g,'chief lighting technician').replace(/\bassistant cameraman\b/g,'assistant camera').replace(/\b(key|the|and|of)\b/g,' ').replace(/s\b/g,'').replace(/\s+/g,' ').trim();
  const CATDEPT={2100:'PRODUCTION',2200:'ART DEPARTMENT',2400:'SET DRESSING',2500:'PROPS',2600:'CAMERA',2700:'ELECTRIC',2800:'GRIP',2900:'SOUND',3100:'VFX',3300:'WARDROBE',3400:'HAIR & MAKEUP',3500:'LOCATIONS',3600:'TRANSPORTATION'};
  function forAcct(ac,P){if(!ac)return P;const cat=+ac.cat,an=RN(ac.name);
    if(cat===1600){if(/day player/.test(an))return P.filter(p=>p.hire==='Day Player'||(p.kind==='dp'&&!p.hire));if(/stunt/.test(an))return P.filter(p=>/stunt/i.test(p.role));const c=P.filter(p=>p.kind==='cast');const t=/supporting/.test(an)?c.filter(p=>p.sup):/principal/.test(an)?c.filter(p=>p.hire==='Principal'):[];return t.length?t:c.length?c:P}
    if(cat===3900){const w=/featured extra/.test(an)?'Featured Extra':/general extra|background/.test(an)?'Background':'';const L=w?P.filter(p=>p.hire===w):[];if(L.length)return L}
    const crew=P.filter(p=>p.kind==='crew');let L=crew.filter(p=>RN(p.role)===an);if(L.length)return L;
    const C=chart();const names=new Set();try{for(const k in C)for(const a in C[k].acc)if(String(a)!==String(ac.code))names.add(RN(C[k].acc[a].name))}catch(x){}
    L=crew.filter(p=>{const r=RN(p.role);return r&&!names.has(r)&&(new RegExp('\\b'+an.replace(/[.*+?^${}()|[\]\\]/g,'')+'\\b').test(r)||new RegExp('\\b'+r.replace(/[.*+?^${}()|[\]\\]/g,'')+'\\b').test(an))});if(L.length)return L;
    const dp=CATDEPT[cat];if(dp){L=crew.filter(p=>String(p.dept).toUpperCase()===dp&&!names.has(RN(p.role)));if(L.length)return L}
    return []}
  function castDays(ck){try{const E=dayE(),ks=new Set(castSame(ck));let n=0;for(const d in E.L)if(E.L[d].rows.some(r=>r.t==='STRIP'&&S[r.sc]&&(S[r.sc].cast||[]).some(x=>ks.has(String(x)))))n++;return n||null}catch(x){return null}}
  function phaseDays(ph,p){const g=G();if(ph==='Shoot'){if(p&&p.ck!=null)return castDays(p.ck)||'SD';if(p&&p.kind==='dp')try{return GrovePeople.dpDays(dayE(),p.role).length||'SD'}catch(x){}return 'SD'};if(ph==='Prep')return 'PREP';if(ph==='Wrap')return 'WRAP';if(ph==='Post')return 'POST';if(ph==='Hold')return g.HOLD?'HOLD':'';if(ph==='Fitting')return g.FITD?'FITD':1;if(ph==='Rehearsal')return g.REHD?'REHD':1;if(ph==='Travel Day')return 1;return ''}
  function addPopHTML(ac,rows){const labor=isLabor(ac);const st=addAt;
    if(labor&&!st.person){const P=people();const q=(st.q||'').toLowerCase();const L=q?P.filter(p=>(p.name+' '+p.role).toLowerCase().includes(q)):forAcct(ac,P);
      return `<div class="bb-pop" style="position:relative;margin:6px 0 6px 30px;max-width:420px"><h4>Who?</h4><input type="search" autocomplete="off" data-1p-ignore data-lpignore="true" class="bb-fld" style="width:100%" data-k="bbpq" placeholder="Name or role" value="${e(st.q||'')}" oninput="GroveBB.addQ(this.value)"><div class="lst">${L.map(p=>`<button class="it" onclick="GroveBB.addWho('${p.id}')"><b>${e(p.role)}</b>${p.name?' · '+e(p.name):''}</button>`).join('')}${st.q&&!L.length?`<button class="it" onclick="GroveBB.addWho('',GroveBB._q)"><b>${e(st.q)}</b></button>`:''}</div><div class="ft"><button class="bb-btn s" onclick="GroveBB.addCancel()">Cancel</button></div></div>`}
    if(labor){const p=st.person;const ph=phOf(ac);const have=new Set(rows.filter(r=>r.pr&&r.pr===st.block).map(r=>r.ph));
      return `<div class="bb-pop" style="position:relative;margin:6px 0 6px 30px;max-width:440px"><h4>${e(p.role||'')}${p.name?' · '+e(p.name):''}</h4>
        <label><input type="checkbox" data-k="bbadd.all" ${ph.filter(x=>!have.has(x)).length&&ph.filter(x=>!have.has(x)).every(x=>st.pick.includes(x))?'checked':''} onchange="GroveBB.addAll(this.checked)"><span>All</span></label>
        ${ph.map((x,pi)=>have.has(x)?`<div class="done"><b>✓</b><span>${e(x)}</span></div>`:`<label><input type="checkbox" data-k="bbadd.${pi}" ${st.pick.includes(x)?'checked':''} onchange="GroveBB.addPick('${e(x)}',this.checked)"><span>${e(x)}</span><span class="d">${x==='Agent Fee'?'10%':(()=>{const it=!(ac.phases||[]).length&&(ac.items||[]).find(z=>z.name===x);if(it)return e(it.unit||'');let d=phaseDays(x,p);if(typeof d==='string'&&d)d=ev(d,G());const w=x==='Post'?' wk':' day';return d===''||d==null?'':d+w+(+d===1?'':'s')})()}</span></label>`).join('')}
        <div class="bb-row" style="margin-top:6px"><span class="bb-lbl">Pay</span><button class="bb-btn s ${st.unpaid?'':'k'}" data-k="bbadd.paid" onclick="GroveBB.addPaid(false)">Paid</button><button class="bb-btn s ${st.unpaid?'k':''}" data-k="bbadd.unpaid" onclick="GroveBB.addPaid(true)">Unpaid</button></div>
        <div class="ft"><button class="bb-btn s" onclick="GroveBB.addCancel()">Cancel</button><button class="bb-btn s o" onclick="GroveBB.addGo()">Add ${st.pick.length||''}</button></div></div>`}
    const items=(ac.items||[]).concat((BB().items[ac.code]||[]).map(x=>Object.assign({mine:true},x)));const sch=school();
    const spec=sch&&ITEMS.productionSpecifics[sch]&&ITEMS.productionSpecifics[sch][ac.code]||[];const all=items.concat(spec);
    return `<div class="bb-pop" style="position:relative;margin:6px 0 6px 30px;max-width:440px"><h4>${e(ac.name)}</h4>${all.length?`<label><input type="checkbox" data-k="bbadd.all" ${all.every(x=>st.pick.includes(itName(x)))?'checked':''} onchange="GroveBB.addAll(this.checked)"><span>All</span></label>`:''}
      <div class="lst">${all.map((x,xi)=>`<label><input type="checkbox" data-k="bbadd.${xi}" ${st.pick.includes(itName(x))?'checked':''} onchange="GroveBB.addPick(${e(JSON.stringify(itName(x)))},this.checked)"><span>${e(itName(x))}</span><span class="d">${e(x.unit||'')}${x.group?' · group':''}</span></label>`).join('')}</div>
      <input class="bb-fld" style="width:100%;margin-top:6px" data-k="bbnew" placeholder="New item" value="${e(st.q||'')}" oninput="GroveBB.addQ(this.value,1)" onkeydown="if(event.key==='Enter')GroveBB.addGo()">
      <div class="ft"><button class="bb-btn s" onclick="GroveBB.addGroup()">Group</button><span style="flex:1"></span><button class="bb-btn s" onclick="GroveBB.addCancel()">Cancel</button><button class="bb-btn s o" onclick="GroveBB.addGo()" ${st.pick.length||st.q?'':'disabled'}>Add ${st.pick.length+(st.q?1:0)||''}</button></div></div>`}

  // ---------- side panel: Globals | Fringes
  function sideHTML(){const b=BBr(),g=G(),q=pq.trim().toLowerCase(),ed=canEdit()&&!locked();
    let h=`<aside class="bb-side"><div class="hd"><button class="bb-btn s ${ptab==='Globals'?'on':''}" data-k="pt.Globals" role="tab" aria-selected="${ptab==='Globals'}" onclick="GroveBB.ptab('Globals')">Globals</button><button class="bb-btn s ${ptab==='Fringes'?'on':''}" data-k="pt.Fringes" role="tab" aria-selected="${ptab==='Fringes'}" onclick="GroveBB.ptab('Fringes')">Fringes</button><button class="bb-btn s x" data-k="pt.x" aria-label="Close panel" onclick="GroveBB.panel()">✕</button></div>
      <div style="padding:8px 10px"><input type="search" class="bb-fld" style="width:100%" placeholder="Search" data-k="bbps" value="${e(pq)}" oninput="GroveBB.pq(this.value)"></div>`;
    if(ptab==='Globals'){const open=new Set(b.gopen||['Schedule']);let first=true;
      for(const {g:grp,rows,spec} of gDefs()){if(spec&&first){h+=`<div class="sl bb-lbl">Production Specifics</div>`;first=false}
        const R=rows.filter(([c,n])=>!q||(c+' '+n).toLowerCase().includes(q));if(!R.length)continue;const summ=gSum(grp,g);
        h+=`<details ${q||open.has(grp)?'open':''} ontoggle="(window.GroveQ||(f=>f()))(()=>GroveBB.gopen('${e(grp)}',this.open))"><summary data-k="gs.${e(grp)}"><span class="car">${q||open.has(grp)?'▾':'▸'}</span><b>${e(grp)}</b><span class="c">${e(summ)}</span></summary><table><colgroup><col style="width:52px"><col><col style="width:88px"><col style="width:64px"></colgroup>`+
          R.map(([c,n,f,s])=>{const isD=derived.has(c)||!!((b.cg||{})[c]||{}).f;const v=g[c];return `<tr class="${hl===c?'on':''}"><td class="cd" style="width:52px" tabindex="0" data-g="${c}" data-k="gc.${c}" onclick="GroveBB.hl('${c}')" title="Show the lines that use ${c}">${c}</td><td>${e(n)}</td><td class="bb-f">${f?e(f):s?`<span class="bb-src">${e(s.toUpperCase())}</span>`:''}</td><td style="text-align:right">${isD?`<b>${v==null?'':+v}</b>`:`<input class="bb-fld" data-k="g.${c}" value="${b.g[c]!=null?e(b.g[c]):v!=null?e(v):''}" ${ed?'':'disabled'} oninput="GroveBB.gset('${c}',this.value)">`}</td></tr>`}).join('')+`</table></details>`}}
    else{const y=payYear();h+=`<div class="sl"><span class="bb-lbl">Pay year</span> <input class="bb-fld" style="width:70px" data-k="py" value="${y}" ${ed?'':'disabled'} onchange="GroveBB.py(this.value)"></div>`;
      for(const r of (RATES?RATES.rates:[]).filter(r=>r.kind==='fringe'&&(!q||r.name.toLowerCase().includes(q)))){const v=rate(r.id,y)||{};
        h+=`<details open><summary data-k="fs.${r.id}"><span class="car">▾</span><b>${e(r.name)}</b><span class="c">${v.review?'<span class="bb-badge">REVIEW</span>':''}</span></summary><table><tr><td>Rate %</td><td style="text-align:right"><input class="bb-fld" data-k="fr.${r.id}.pct" value="${v.pct??''}" ${ed?'':'disabled'} oninput="GroveBB.fset('${r.id}','pct',this.value)"></td></tr>${r.noCutoff?'':`<tr><td>Cutoff ${y}</td><td style="text-align:right"><input class="bb-fld" data-k="fr.${r.id}.cutoff" value="${v.cutoff??''}" ${ed?'':'disabled'} oninput="GroveBB.fset('${r.id}','cutoff',this.value)"></td></tr>`}</table></details>`}
      h+=`<div class="sl bb-lbl">Packages</div><table>${pkgs().map(p=>{const L=frList(p.id);return `<tr><td><b>${e(p.name)}</b></td><td class="bb-f" style="text-align:right">${L.length?L.map(f=>e(f.name)).join(' · ')+' · '+pctS(L.reduce((s,f)=>s+f.pct,0)):'0%'}</td></tr>`}).join('')}</table>`}
    return h+`</aside>`}
  function gSum(grp,g){const f=(c,w)=>g[c]!=null?`${+g[c]} ${w}`:'';const pick={Schedule:[f('SD','shoot days'),f('POST','post wks')],Cast:[f('PRIN','principal'),+g.SUPP?f('SUPP','supporting'):'',f('BG','BG/day')],Crew:[f('PAID','paid'),f('UNPD','unpaid')],Locations:[f('LOCS','locations'),f('PARK','parking days')],'Meals & Transport':[f('FED','fed / day')],Rentals:[f('RW','wk'),f('RBD','days / wk')],
      'SAG-AFTRA':[(AGS.find(a=>a[0]===agreement())||[,''])[1]],'New York · NYC':[g.MINW!=null?'Min wage '+money(g.MINW):''],NYU:[]}[grp]||[];return pick.filter(Boolean).join(' · ')}

  // ---------- compare two versions
  function cmpHTML(){const b=BB();const other=b.vers.find(v=>v.id===cmp)||b.vers.find(v=>v.id!==b.cv);if(!other)return `<div class="bb-card" style="padding:12px 16px;font-weight:700">Make a second version to compare.</div>`;
    const A=calc(LN(other.id)),B=calc(),C=chart();const rows=Object.keys(C).filter(c=>(A.cat[c]&&A.cat[c].t)||(B.cat[c]&&B.cat[c].t));
    const d=(x,y)=>{const v=y-x;return v?`<span class="${v>0?'up':'dn'}">${v>0?'+':'−'}${money(Math.abs(v)).replace('$','$')}</span>`:''};
    return `<div class="bb-card bb-cmp" style="padding:10px 14px"><div class="bb-bar" style="margin-bottom:6px"><span class="bb-lbl">Compare</span><select class="bb-fld" onchange="GroveBB.cmpWith(this.value)">${b.vers.filter(v=>v.id!==b.cv).map(v=>`<option value="${v.id}" ${v.id===other.id?'selected':''}>${e(v.name)}</option>`).join('')}</select><span>with ${e((b.vers.find(v=>v.id===b.cv)||{}).name||'')}</span></div>
      <table class="bb-t"><tbody>${rows.map(c=>`<tr><td style="font-weight:900;width:70px">${c}</td><td>${e(C[c].name)}</td><td class="n">${money((A.cat[c]||{}).t)}</td><td class="n">${money((B.cat[c]||{}).t)}</td><td class="n">${d((A.cat[c]||{}).t||0,(B.cat[c]||{}).t||0)}</td></tr>`).join('')}
      <tr class="bb-tot"><td></td><td>Grand Total</td><td class="n">${money(A.total)}</td><td class="n">${money(B.total)}</td><td class="n">${d(A.total,B.total)}</td></tr></tbody></table></div>`}

  // ---------- first open (34): optional; skip opens a blank budget on her chart
  // departments prefilled from the production's People (agreed Dec 6): each person counts once, on the account their role names;
  // performers on the account of what they're hired as (Casting), anyone else on their department's first labor account. Counts stay editable.
  const laborAccts=()=>{const C=chart();const A=[];for(const c in C)for(const a in C[c].acc){const ac=C[c].acc[a];if(isLabor(ac))A.push(ac)}return A};
  // the account a person's role belongs on (one rule for setup counts, Start and Incoming)
  const HACC={Principal:[1600,/principal/],Supporting:[1600,/supporting/],'Day Player':[1600,/day player/],'Featured Extra':[3900,/featured extra/],Background:[3900,/general extra|background/]};
  const hireAcct=(h,A)=>{const w=HACC[h];return w&&(A||laborAccts()).find(a=>+a.cat===w[0]&&w[1].test(RN(a.name)))||null};
  function acctForPerson(p,A){A=A||laborAccts();const r=RN(p.role);let ac=r?A.find(a=>RN(a.name)===r):null;
    if(!ac&&(p.kind==='cast'||p.kind==='dp'))ac=hireAcct(p.hire,A);
    if(!ac&&p.kind==='cast')ac=A.find(a=>+a.cat===1600&&/principal/.test(RN(a.name)))||A.find(a=>+a.cat===1600&&!/day player|stunt|background|extra/.test(RN(a.name)));
    if(!ac&&p.kind==='crew'&&r)ac=A.find(a=>{if(+a.cat===1600)return false;const an=RN(a.name);return an&&(an.includes(r)||r.includes(an))});
    if(!ac&&p.kind==='crew'){const cat=Object.keys(CATDEPT).find(k=>CATDEPT[k]===String(p.dept||'').toUpperCase());if(cat)ac=A.find(a=>+a.cat===+cat)}
    return ac||null}
  const pKey=p=>p.id+'|'+RN(p.role);
  function depFromPeople(){const P=people();const A=laborAccts();if(!A.length||!P.length)return {};
    const out={};const seen=new Set();
    for(const p of P){const key=pKey(p);if(seen.has(key))continue;seen.add(key);const ac=acctForPerson(p,A);
      if(!ac)continue;const c=String(ac.cat);const d=out[c]=out[c]||{r:{}};const x=d.r[ac.code]=d.r[ac.code]||{p:0,u:0};x.p++}
    return out}
  // People in the budget: a person block carries pid (and prl, the role it's for)
  function inBudget(p,L){L=L||LN();const n=people().filter(x=>x.id===p.id).length;const rl=RN(p.role);
    for(const a in L.A)for(const r of L.A[a])if(r.k==='person'&&r.pid&&(w=>w&&w.pid===p.id&&!w.gone)(whoIs(r))&&(r.prl?r.prl===rl:(n<=1||RN(r.d).includes(rl))))return true;return false}
  // a counted placeholder ("Director of Photography 1") in that account, not yet anyone's
  const isHolder=(r,ac)=>r.k==='person'&&!r.pid&&new RegExp('^'+String(ac.name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' \\d+$').test(r.d||'');
  // put a person in an account: they take over a placeholder (keeping its lines and rates), or get a block with a Shoot line
  function placePerson(L,p,code,linkOnly){const ac=acctOf(code);if(!ac)return false;const rows=L.A[code]=L.A[code]||[];const nm=[p.role,p.name].filter(Boolean).join(' · ');
    const h=rows.find(r=>isHolder(r,ac));if(h){h.pid=p.id;h.pt=Date.now();h.prl=RN(p.role);h.d=nm;return true}if(linkOnly)return false;
    // their own lines from before they left (someone removed before their name was kept): linked again, never a second set
    const low=x=>String(x||'').trim().toLowerCase();const old=p.name&&rows.find(r=>r.k==='person'&&goneOf(r)&&!goneOf(r).n&&low(r.d)===low(nm));if(old){old.pid=p.id;old.pt=Date.now();old.prl=RN(p.role);return true}
    const nyu=school()==='NYU';const castA=ac.labor==='cast';const sagM=castA&&agreement()&&/SAG-AFTRA Member/i.test(p.union||'');const pid=nid();
    rows.push({id:pid,k:'person',pid:p.id,pt:Date.now(),prl:RN(p.role),d:nm,f:sagM?'sag':ac.package||(ac.labor==='bg'?'bg-nu':'crew-nu'),tg:sagM&&agreement()==='STUDENT'?['DEFERRED','SAG-AFTRA']:sagM?['SAG-AFTRA']:nyu&&!castA?['OUTSIDE CREW']:[]});
    rows.push({id:nid(),k:'line',pr:pid,ph:'Shoot',d:'Shoot',a:phaseDays('Shoot',p),u:'Days',x:1,r:''});return true}
  // everyone in People not yet in the budget, with the account they'd go on
  function peopleWaiting(){const b=BB();if(!b.setup.done)return [];const L=LN(),A=laborAccts(),inc=b.inc||{};const seen=new Set(),out=[];
    for(const p of people()){const k='pp.'+pKey(p);if(seen.has(k))continue;seen.add(k);if(inc[k]&&inc[k].deny)continue;
      // an actor's second role is the same person, already here under the first
      if(p.kind==='cast'&&p.name&&castLead(p.ck)!==String(p.ck))continue;if(inBudget(p,L))continue;const ac=acctForPerson(p,A);out.push({key:k,p,acct:ac?ac.code:''})}
    return out}
  const depOf=s=>s.dep&&Object.keys(s.dep).length?s.dep:depFromPeople();
  function firstHTML(){const b=BB(),s=b.setup,g=G(),ed=canEdit();const X=calc();const ty=s.type||(school()?'student':'');
    const hasSched=typeof DAYS!=='undefined'&&Object.keys(S||{}).length&&Object.keys(DAYS||{}).length;const sc=hasSched?schedFacts():null;
    const C=chart();const deps=Object.values(C).filter(c=>Object.values(c.acc).some(isLabor)||['3500'].includes(c.code));const D=depOf(s);
    const typeB=(k,t,sub)=>`<button class="${ty===k?'on':''}" onclick="GroveBB.fo('type','${k}')" ${ed?'':'disabled'}><b>${t}</b>${sub}</button>`;
    const nP=Object.values(D).reduce((a,d)=>a+Object.values(d.r||{}).reduce((x,r)=>x+(+r.p||0),0),0),nU=Object.values(D).reduce((a,d)=>a+Object.values(d.r||{}).reduce((x,r)=>x+(+r.u||0),0),0);
    return `<div class="bb-bar"><h1 class="bb-h1">Set up the budget</h1><div class="r"><button class="bb-btn" onclick="GroveBB.fo('skip')" ${ed?'':'disabled'}>Skip · blank budget</button></div></div><div class="bb-fo"><div>
      <details open><summary><span class="n">1</span><b>Production type</b><span class="v">${e({short:'Short',student:'Student Short',feature:'Indie Feature',custom:'Custom',copy:'From another budget'}[ty]||'')}</span></summary><div class="in"><div class="bb-types">
        ${typeB('short','Short','Standard chart')}${typeB('student','Student Short',school()?e(school())+' · from settings':'School production')}${typeB('feature','Indie Feature','Full chart')}${typeB('custom','Custom','Blank, full chart')}${typeB('copy','From another budget','Copies structure')}</div>
        ${ty==='student'?`<div class="bb-row"><label>School<select class="bb-fld" onchange="GroveBB.fo('school',this.value)" ${ed?'':'disabled'}><option value="NYU" ${school()==='NYU'?'selected':''}>NYU</option></select></label></div>`:''}</div></details>
      <details open><summary><span class="n">2</span><b>Schedule</b><span class="v">${hasSched?'Schedule':''}</span></summary><div class="in">${hasSched?`<div class="bb-row"><button class="bb-btn ${s.sched==='in'?'k':''}" onclick="GroveBB.fo('sched','in')" ${ed?'':'disabled'}>Bring in Schedule</button><button class="bb-btn ${s.sched==='type'?'k':''}" onclick="GroveBB.fo('sched','type')" ${ed?'':'disabled'}>Type instead</button></div>
        <div class="bb-row">${[['Shoot days',sc.SD],['Night',sc.NIGHT],['Exterior',sc.EXT],['Company moves',sc.MOVE],['Cast',sc.PRIN+(sc.SUPP||0)]].map(([l,v])=>`<span><span class="bb-lbl">${l}</span> <b>${v}</b></span>`).join('')}</div>`:`<div class="bb-f">No Schedule yet. Type the shoot days below.</div>`}</div></details>
      <details open><summary><span class="n">3</span><b>Details</b></summary><div class="in"><div class="bb-row">
        <label>Shoot days<input class="bb-fld" style="width:80px" data-k="fo.sd" value="${g.SD??''}" ${ed?'':'disabled'} oninput="GroveBB.gset('SD',this.value)"></label>
        <label>Cap<input class="bb-fld" style="width:130px" data-k="fo.cap" data-money placeholder="Optional" value="${s.cap!=null?e(money(s.cap)):''}" ${ed?'':'disabled'} oninput="GroveBB.fo('cap',this.value)"></label>
        <label>Shoot places<span style="font-weight:400;padding:6px 0">${places().map(p=>e([p.city,p.state||p.country].filter(Boolean).join(', '))).join(' · ')||'—'} <a style="color:#bd5103;font-weight:900;cursor:pointer" onclick="GroveTeam.settings()">+ Place</a></span></label></div>
        <div class="bb-row"><label>Theme color<span class="bb-sw">${THEMES.map(c=>`<button style="background:${c}" class="${theme()===c?'on':''}" aria-label="Theme ${c}" onclick="GroveBB.fo('theme','${c}')" ${ed?'':'disabled'}></button>`).join('')}</span></label></div>
        <div><span class="bb-lbl">Guilds &amp; unions</span><div class="bb-row" style="margin-top:6px">
          <span class="bb-agf" style="align-self:center">${window.GroveDetails?GroveDetails.fact(GroveDetails.agName(agreement())+(agreement()&&SAG&&SAG.rules[agreement()]&&SAG.rules[agreement()].budget_max?' · up to '+money(SAG.rules[agreement()].budget_max).replace('.00',''):''),'details','select[data-f="agreement"]',e):''}</span>
          ${['DGA','WGA','IATSE','Teamsters'].map(u=>`<label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" ${(s.unions||[]).includes(u)?'checked':''} onchange="GroveBB.fo('union','${u}',this.checked)" ${ed?'':'disabled'}><b>${u}</b></label>`).join('')}</div></div></div></details>
      <details ${s.adv?'open':''} ontoggle="(window.GroveQ||(f=>f()))(()=>GroveBB.fo('adv',this.open,1))"><summary><span class="n"></span><b>Advanced · optional</b><span class="v">Departments ${nP} paid · ${nU} unpaid</span></summary><div class="in"><div class="bb-deps">
        ${deps.map(c=>{const d=D[c.code]||{};const roles=Object.values(c.acc).filter(isLabor).slice(0,6);const tier=(t=>t==='Skim'?'Gives first':t)(b.tier[c.code]||defTier(c.code));
          return `<div class="bb-dep"><div class="t"><b>${c.code}</b><b>${e(c.name)}</b><button class="bb-tier ${tier.replace(/\s+/g,'')}" onclick="GroveBB.tier('${c.code}')" ${ed?'':'disabled'}>${tier.toUpperCase()}</button></div>
            ${roles.length?`<table><tr><th></th><th>Paid</th><th>Unpaid</th></tr>${roles.map(r=>{const v=(d.r||{})[r.code]||{};return `<tr><td>${e(r.name)}</td><td><input class="bb-fld" data-k="dp.${r.code}.p" value="${v.p||''}" ${ed?'':'disabled'} oninput="GroveBB.dep('${c.code}','${r.code}','p',this.value)"></td><td><input class="bb-fld" data-k="dp.${r.code}.u" value="${v.u||''}" ${ed?'':'disabled'} oninput="GroveBB.dep('${c.code}','${r.code}','u',this.value)"></td></tr>`}).join('')}</table>`:''}
            ${c.code==='1600'?'':`<label class="bb-f" style="display:flex;gap:8px;align-items:center">Allow<input class="bb-fld" style="width:110px" data-k="dp.${c.code}.allow" placeholder="Unpriced" value="${e(d.allow??'')}" ${ed?'':'disabled'} oninput="GroveBB.dep('${c.code}','','allow',this.value)"></label>`}</div>`}).join('')}</div></div></details></div>
      <aside class="bb-aside"><span class="bb-lbl">First estimate</span><span class="big">${money(firstEst(X))}</span>${num(s.cap)!=null?`<div class="ln"><span>Cap</span><b>${money(num(s.cap))}</b></div>`:''}<div class="ln"><span>Contingency</span><b>${pctS(b.cont)}</b></div>
        <button class="bb-btn o" onclick="GroveBB.fo('start')" ${ed?'':'disabled'}>Start budgeting</button></aside></div>`}
  // a built-in item: a line, or a group (name in "group") with its lines; unpriced unless the item carries a rate
  const itName=x=>String(x&&(x.name||x.group)||'');
  function itRows(it){if(it.group||Array.isArray(it.items)){const out=[{id:nid(),k:'group',d:itName(it)}];for(const z of it.items||[])out.push({id:nid(),k:'line',d:z.name,a:z.qty||(z.unit==='Allow'?1:''),u:z.unit||'',x:1,r:z.rate??''});return out}
    return [{id:nid(),k:'line',d:itName(it),a:it.qty||(it.unit==='Allow'?1:''),u:it.unit||'',x:1,r:it.rate??''}]}
  // Budget presets (Arsh, Dec 16): a Short, Student Short or Indie Feature lays in the typical lines of every account its preset turns on,
  // from her template's built-in items, wherever the account has nothing yet. People counts, Allows and schedule facts come first and win.
  const PRESETS=['short','student','feature'];
  function presetFill(L,type){const SET=ITEMS&&(ITEMS.sets||{})[type];if(!SET)return 0;const sch=school();let n=0;
    for(const code of SET){const ac=acctOf(code);if(!ac||isLabor(ac)||(L.A[code]||[]).length)continue;const spec=sch&&ITEMS.productionSpecifics[sch]&&ITEMS.productionSpecifics[sch][code]||[];
      const its=(ac.items||[]).concat(spec);if(!its.length)continue;L.A[code]=its.flatMap(itRows);n++}return n}
  function defTier(c){return ['1600','2600','2900','3500'].includes(c)?'Protect':'Flex'}
  function firstEst(X){const b=BB(),D=depOf(b.setup);let t=0;for(const c in D)t+=num(D[c].allow)||0;return Math.round(t*(1+(+b.cont||0)/100)*100)/100}
  function schedFacts(){const o={SD:0,NIGHT:0,EXT:0,MOVE:0,PRIN:0};try{const E=dayE();const days=Object.keys(E.L);o.SD=days.length;const cast=new Set();
      for(const d of days){const st=E.L[d].rows.filter(r=>r.t==='STRIP').map(r=>S[r.sc]).filter(Boolean);if(st.some(s=>/NIGHT/i.test(s.dn||'')))o.NIGHT++;if(st.some(s=>/EXT/i.test(s.ie||'')))o.EXT++;
        // 4.9 (her Dec 15 answer): company moves are only her Company Move banners, never worked out from places
        o.MOVE+=E.L[d].rows.filter(r=>r.t==='MOVE').length;st.forEach(s=>(s.cast||[]).forEach(c=>cast.add(castLead(c))))}const dp=[...cast].filter(k=>GroveHire.ofCast(k)==='Day Player').length,su=[...cast].filter(k=>GroveHire.ofCast(k)==='Supporting').length;o.PRIN=cast.size-su-dp;if(su||+G().SUPP)o.SUPP=su}catch(x){}return o}
  // Hired As changed in Casting: the person's block, with its lines, rates and amounts, moves to that account in every version that
  // isn't locked. A block put on any other account by hand stays there. to = {pid, role, was} when the role itself moved.
  async function hireMove(ids,nms,hire,to){const h=H();if(!h||!canEdit()||!h.sensCan('money','e'))return;try{await h.sensLoad('money')}catch(x){}
    // the Budget may not have been opened yet: its chart is read, and a budget still on the old account numbers is brought up to date first
    try{await load();h.quiet?h.quiet(migrate):migrate()}catch(x){console.error(x)}
    if(!BB().setup.done)return;const A=laborAccts();const tac=hireAcct(hire,A);const tc=tac&&String(tac.code);const from=Object.keys(HACC).map(k=>hireAcct(k,A)).filter(Boolean).map(a=>String(a.code));
    ids=new Set(ids);const nm=new Set((nms||[]).map(x=>String(x||'').trim().toLowerCase()).filter(Boolean));
    for(const v of BB().vers){if(v.locked)continue;const L0=h.sens('bbl~'+v.id);if(!L0||!L0.A)continue;const L=JSON.parse(JSON.stringify(L0));let n=0;
      // a block typed by hand for them ("Walt · Harold Brenner") counts as theirs too
      const mv=[];for(const a of Object.keys(L.A)){const P=new Set((L.A[a]||[]).filter(r=>r.k==='person'&&!goneOf(r)&&(ids.has(r.pid)||(!r.pid&&from.includes(a)&&nm.has(String(r.d||'').trim().toLowerCase())))).map(r=>r.id));if(!P.size)continue;
        for(const r of L.A[a])if(P.has(r.id)&&to&&r.pid){r.pid=to.pid;r.pt=Date.now();r.prl=RN(to.role);n++}
        if(!tc||a===tc||!from.includes(a))continue;const mine=r=>P.has(r.id)||P.has(r.pr);mv.push(...L.A[a].filter(mine));L.A[a]=L.A[a].filter(r=>!mine(r));n++}
      if(mv.length)L.A[tc]=(L.A[tc]||[]).concat(mv);if(n)h.sensPut('bbl~'+v.id,'money',L)}
    if(window.GroveBoard&&GroveBoard.tool()==='budget')render()}
  function start(){mutBB(b=>{const s=b.setup;s.done=true;if(s.sched==='in'){const f=schedFacts();for(const k in f)b.g[k]=f[k]}
      const L=LN(b.cv);const C=chart();const D=depOf(s);const nyu=(S0().school||(s.type==='student'?'NYU':''))==='NYU';
      for(const c in D){const d=D[c];for(const [code,v] of Object.entries(d.r||{})){const ac=acctOf(code);if(!ac)continue;const rows=L.A[code]=L.A[code]||[];
          const one=(paid,i)=>{const pid=nid();const castA=ac.labor==='cast';rows.push({id:pid,k:'person',d:`${ac.name} ${i}`,f:paid?(castA&&agreement()?'sag':'crew-nu'):(nyu?'school':'loanout'),tg:paid&&nyu&&!castA?['OUTSIDE CREW']:castA&&agreement()==='STUDENT'?['DEFERRED','SAG-AFTRA']:[]});
            rows.push({id:nid(),k:'line',pr:pid,ph:'Shoot',d:'Shoot',a:'SD',u:'Days',x:1,r:paid?'':0})};
          for(let i=1;i<=(+v.p||0);i++)one(true,i);for(let i=1;i<=(+v.u||0);i++)one(false,(+v.p||0)+i)}
        const al=num(d.allow);if(al!=null){const tgt=Object.values((C[c]||{}).acc||{}).find(a=>!isLabor(a));if(tgt){(L.A[tgt.code]=L.A[tgt.code]||[]).unshift({id:nid(),k:'line',d:(C[c]||{}).name||'Allowance',a:1,u:'Allow',x:1,r:al})}}}
      // the placeholders counted from People are those people: link each (counts typed by hand beyond them stay placeholders)
      {const A=laborAccts();const seen=new Set();for(const p of people()){const k=pKey(p);if(seen.has(k))continue;seen.add(k);const ac=acctForPerson(p,A);if(ac)placePerson(L,p,ac.code,true)}}
      const ty=s.type||(school()?'student':'');if(PRESETS.includes(ty)){s.type=ty;presetFill(L,ty)}
      H().sensPut('bbl~'+b.cv,'money',L)});
    // BD13: everything already waiting in Incoming is part of the first estimate, and History says so
    try{if(BB().setup.done&&window.GroveBBSetup)GroveBBSetup.takeAll()}catch(x){console.error(x)}}

  // ---------- pop-ups (assumptions, view, row menu, show hidden)
  let rowSec='money',newVend=null,rowId=null,popFocusFirst=false,popWant=null,popLast=null,popK=null;
  document.addEventListener('focusin',ev=>{const t=ev.target;if(t&&t.closest&&t.closest('.bb-pop.bb-drawer'))popLast=t.getAttribute('aria-label')||t.getAttribute('data-sec')||null});
  function popAt(at,html,ev){const dr=at.startsWith('row:');menu={at,html:`<div class="bb-pop${dr?' bb-drawer':''}" ${dr?'role="dialog" aria-label="Line details"':''} style="${at==='bar'?'right:0;top:34px':dr?'':'left:0;top:30px'}" onclick="event.stopPropagation()">${html}</div>`};rerender()}
  function acctOptsAll(C,L){return Object.values(C).map(c=>{const A=Object.values(c.acc).filter(a=>inUse(a.code,L,a));return A.length?`<optgroup label="${c.code} ${e(c.name)}">${A.map(a=>`<option value="${a.code}">${e(api.acctText(a.code))}</option>`).join('')}</optgroup>`:''}).join('')}
  function copyRows(src,to,after){const map={};const out=src.map(r=>{const n=clone(r);n.id=nid();map[r.id]=n.id;return n});out.forEach(n=>{if(n.pr)n.pr=map[n.pr]||''});mutL(L=>{const rows=L.A[to]=L.A[to]||[];let i=after?rows.findIndex(r=>r.id===after):-1;if(i<0){rows.push(...out)}else{const r=rows[i];const pr=r.k==='person'?r.id:r.pr;if(pr){while(i+1<rows.length&&rows[i+1].pr===pr)i++}else if(r.k==='group'){while(i+1<rows.length&&rows[i+1].k==='line'&&!rows[i+1].pr)i++}rows.splice(i+1,0,...out)}},1);if(!after||to!==curA){const ac=acctOf(to);toast(`Copied to ${to} ${ac?ac.name:''}`)}return out[0]&&out[0].id}
  const locTags=()=>{try{return typeof LOCS!=='undefined'?Object.keys(LOCS).filter(Boolean).map(n=>n.toUpperCase()):[]}catch(x){return []}};
  const locName=t=>{try{return Object.keys(LOCS).find(n=>n.toUpperCase()===t)||t}catch(x){return t}};
  function subHTML(X){const L=LN(),th=theme(),ti=tint(th),g=G(),ed=canEdit()&&!locked();const r=(L.A[curA]||[]).find(z=>z.id===curS);const R=X.rows[curS]||{};
    const inp=(z,f,v,cls,ph)=>{const k=curS+'~'+z.id;const fx=(f==='a'||f==='x'||f==='r')&&isFx(v);const shown=fx?(ev(v,g)==null?v:fxShow(f,ev(v,g))):v;
      return `<input class="bb-ci ${cls||''}" data-k="${k}.${f}" value="${e(shown??'')}" ${fx?`data-f="${e(v)}" data-v="${e(shown??'')}" onfocus="this.value=this.dataset.f" onblur="if(this.dataset.v!=null&&this.value===this.dataset.f)this.value=this.dataset.v"`:''} ${ph?`placeholder="${ph}"`:''} ${ed?'':'disabled'} oninput="GroveBB.cell('${k}','${f}',this.value)" onchange="GroveBB.cell('${k}','${f}',this.value,1)">`};
    const cols=['Description','Amount','Unit','X','Rate','Total',''];
    let h=`<h1 class="bb-h1">${e(r.d||'Line')} <span>${curA}</span></h1><div class="bb-card" style="overflow:visible"><table class="bb-t"><thead><tr>${cols.map(c=>`<th style="background:${th};${['Amount','X','Rate','Total'].includes(c)?'text-align:right':''}">${c}</th>`).join('')}</tr></thead><tbody>`;
    for(const z of r.sub){const t=sub1(z,g);h+=`<tr><td class="desc">${inp(z,'d',z.d,'','Description')}</td><td style="width:70px">${inp(z,'a',z.a,'n','1')}</td><td style="width:84px"><select class="bb-ci bb-usel" data-k="${curS}~${z.id}.u" ${ed?'':'disabled'} onchange="GroveBB.cell('${curS}~${z.id}','u',this.value,1)">${unitOpts(z.u)}</select></td><td style="width:56px">${inp(z,'x',z.x,'n','1')}</td><td style="width:104px">${inp(z,'r',rateShow(z.r),'n','Unpriced')}</td><td class="n" style="font-weight:700;width:120px">${t==null?'':money(t)}</td>
      <td style="width:150px;text-align:right;white-space:nowrap">${ed?`<button class="bb-btn s" onclick="GroveBB.sout('${z.id}')">Break out</button><button class="bb-more" style="visibility:visible" aria-label="Delete" onclick="GroveBB.sdel('${z.id}')">✕</button>`:''}</td></tr>`}
    if(ed)h+=`<tr><td colspan="7"><button class="bb-btn s o" aria-label="Add" onclick="GroveBB.srow()">+</button></td></tr>`;
    h+=`<tr class="bb-tot"><td colspan="5" style="background:${ti}">Total ${e(r.d||'')}</td><td class="n" style="background:${ti}">${money(R.s||0)}</td><td style="background:${ti}"></td></tr></tbody></table></div>`;return h}
  let popBtn=false;// the line panel was opened from its own ⋯
  function pop(k,ev){if(ev){ev.stopPropagation();popBtn=!!(ev.isTrusted&&ev.target&&ev.target.closest&&ev.target.closest('.bb-more'))}if(menu&&menu.k===k){menu=null;rerender();return}const b=BB(),C=chart(),L=LN();
    if(k==='as'){const ag=(AGS.find(a=>a[0]===agreement())||[,''])[1];popAt('bar',`<h4>Assumptions</h4><div class="bb-f" style="line-height:1.9">
      <div><span class="bb-lbl">Shoot places</span> ${e(places().map(p=>[p.city,p.state||p.country].filter(Boolean).join(', ')).join(' · ')||'—')}</div>
      <div><span class="bb-lbl">School</span> ${e(school()||'—')}</div><div><span class="bb-lbl">SAG-AFTRA</span> ${e(ag||'—')}</div>
      <div><span class="bb-lbl">Unions</span> ${e((b.setup.unions||[]).join(' · ')||'—')}</div><div><span class="bb-lbl">Pay year</span> ${payYear()}</div>
      <div><span class="bb-lbl">Contingency</span> ${pctS(b.cont)}</div></div>`)}
    else if(k==='view'){const o=(key,l,inv)=>`<label><input type="checkbox" ${(inv?!view[key]:view[key])?'checked':''} onchange="GroveBB.view('${key}',${inv?'!':''}this.checked)"><span>${l}</span></label>`;
      popAt('bar',`<h4>Show</h4>${lvl==='acct'?o('notags','Tags',1)+o('efp','Fringe %')+o('note','Note'):o('nofr','Fringes',1)}${o('noinfo','Info dots',1)}`)}
    else if(k==='showcat')popAt('showcat',`<div class="lst">${Object.values(C).filter(c=>!catInUse(c.code,C,L)).map(c=>`<button class="it" onclick="GroveBB.show('cat','${c.code}')"><b>${c.code}</b> ${e(c.name)}</button>`).join('')}</div>`);
    else if(k==='showacct')popAt('showacct',`<div class="lst">${Object.values(C[cur].acc).filter(a=>!inUse(a.code,L,a)).map(a=>`<button class="it" onclick="GroveBB.show('acct','${a.code}')"><b>${a.code}</b> ${e(a.name)}</button>`).join('')}</div>`);
    else if(k.startsWith('row:')){const id=k.slice(4);const r=(L.A[curA]||[]).find(x=>x.id===id);if(!r)return;const tg=r.tg||[];
      const sec=(key,label,n,body)=>`<div class="bb-sec${rowSec===key?' op':''}"><button type="button" data-sec="${key}" aria-expanded="${rowSec===key}" onclick="GroveBB.rsec('${id}','${key}')">${label}${n?`<span class="n">${n}</span>`:''}</button>${rowSec===key?`<div>${body}</div>`:''}</div>`;
      const tcase=s=>String(s||'').charAt(0)+String(s||'').slice(1).toLowerCase();
      const base=['DEFERRED','SAG-AFTRA','OUTSIDE CREW','IN-KIND'].concat((b.tags||[]));const LT=locTags().filter(t=>!base.includes(t));
      const tagRow=(t,nm)=>`<label><input type="checkbox" aria-label="${e(nm)}" ${tg.includes(t)?'checked':''} onchange="GroveBB.tag('${id}',${e(JSON.stringify(t))},this.checked)"><span>${e(nm)}</span><button style="margin-left:auto;cursor:pointer;border:0;background:none;padding:0;line-height:0" tabindex="-1" aria-label="Color ${e(nm)}" onclick="event.preventDefault();event.stopPropagation();GroveBB.tagc(${e(JSON.stringify(t))})">${tagSvg(tagColor(t))}</button></label>`;
      const vend=vendorNames();
      const vendF=newVend===id?`<input class="bb-fld" style="width:100%" aria-label="New vendor" placeholder="Vendor name" onkeydown="if(event.key==='Enter')this.blur();if(event.key==='Escape'){GroveBB.vnew('')}" onchange="GroveBB.vset('${id}',this.value.trim())" autofocus>`
        :`<select class="bb-fld" style="width:100%" aria-label="Vendor" onchange="GroveBB.vset('${id}',this.value)"><option value="">None</option>${vend.map(v=>`<option value="${e(v)}" ${r.vn===v?'selected':''}>${e(v)}</option>`).join('')}<option value="+">New vendor…</option></select>`;
      const money=`${r.k!=='group'?`<div class="bb-lbl" style="margin-top:2px">Fringes</div><select class="bb-fld" style="width:100%" aria-label="Fringes" onchange="GroveBB.cell('${id}','f',this.value,1)"><option value="">${r.k==='line'&&r.pr?'Same as person':'None'}</option>${pkgs().map(p=>`<option value="${p.id}" ${r.f===p.id?'selected':''}>${e(p.name)}</option>`).join('')}</select>`:''}
        ${r.k==='line'?`<div class="bb-lbl" style="margin-top:8px">Vendor</div>${vendF}
          <div class="bb-lbl" style="margin-top:8px">Pays</div><select class="bb-fld" style="width:100%" aria-label="Pays" onchange="GroveBB.cell('${id}','py',this.value,1);GroveBB.parts('${id}','open')"><option value="">${(()=>{const t=r.vn&&vendTerms(r.vn);return t&&t.pays?'Vendor terms · '+((PAYS.find(p=>p[0]===t.pays)||[,''])[1]):r.vn?'At booking · terms not known':'Account timing'})()}</option>${PAYS.map(([k,l])=>`<option value="${k}" ${r.py===k?'selected':''}>${l}</option>`).join('')}<option value="parts" ${r.py==='parts'?'selected':''}>In parts</option></select>${r.py==='parts'?partsHTML(r,id):''}
          <div class="bb-lbl" style="margin-top:8px">Basis</div><select class="bb-fld" style="width:100%" aria-label="Basis" onchange="GroveBB.cell('${id}','bs',this.value,1)"><option value="">${tcase(basis(Object.assign({},r,{bs:''}),calc().rows[r.id]))}</option>${BASES.map(k=>`<option value="${k}" ${r.bs===k?'selected':''}>${tcase(k)}</option>`).join('')}</select>`:''}`;
      const tags=`${base.map(t=>tagRow(t,tcase(t))).join('')}<input class="bb-fld" style="width:100%;margin-top:4px" aria-label="New tag" placeholder="New tag" onkeydown="if(event.key==='Enter'){GroveBB.tag('${id}',this.value.toUpperCase(),true,1)}">${LT.length?`<div class="bb-lbl" style="margin-top:8px">Locations</div>`+LT.map(t=>tagRow(t,locName(t))).join(''):''}`;
      const more=`${r.k==='line'&&r.u!=='%'?`<div class="bb-lbl" style="margin-top:2px">Items</div><div style="display:flex;gap:6px"><button class="bb-btn s" aria-label="Items" onclick="GroveBB.sheet('${id}')">${r.sub&&r.sub.length?'Open':'Break down'}</button><select class="bb-fld" style="flex:1;min-width:0" aria-label="Fold into" onchange="GroveBB.fold('${id}',this.value)"><option value="">Fold into…</option>${(L.A[curA]||[]).filter(x=>x.k==='line'&&x.id!==id&&x.sub&&x.sub.length&&(x.pr||'')===(r.pr||'')).map(x=>`<option value="${x.id}">${e(x.d||'Line')}</option>`).join('')}<option value="+">New line…</option></select></div>`:''}
        <div class="bb-lbl" style="margin-top:8px">Copy to</div><select class="bb-fld" style="width:100%" aria-label="Copy to" onchange="GroveBB.copyRow('${id}',this.value)"><option value="">Account…</option>${acctOptsAll(C,L)}</select>
        <div class="ft"><button class="bb-btn s" aria-label="Delete line" onclick="GroveBB.del('${id}')">Delete</button></div>`;
      const nTag=tg.length;
      if(!menu||menu.k!==k)popFocusFirst=true;if(popK!==k){popK=k;popLast=null}
      popAt(k,`<div class="bb-dh"><h4>${e(r.d||'Item')}</h4><button type="button" class="bb-btn s" aria-label="Close" onclick="GroveBB.pclose()">✕</button></div>${sec('money',r.k==='line'?'Money':'Fringes','',money)}${sec('tags','Tags',nTag?String(nTag):'',tags)}${sec('more','More','',more)}`)}
    menu.k=k}

  function vendorNames(){const S=new Set(Object.keys(BB().vend||{}).concat(Object.keys(acctVend())));const L=LN();for(const a in L.A)for(const r of L.A[a])if(r.vn)S.add(r.vn);try{for(const v of (window.GroveBBX?GroveBBX.X().vp:[]))if(v.ven)S.add(v.ven)}catch(z){}return [...S].filter(Boolean).sort()}
  // ---------- open: the tool takes over the page
  // another production opens Budget & Books on its Budget tab at the Topsheet (the tab, account and pops belonged to the last one)
  let lastProd=null;
  {const _r=render;render=function(){_r();if(typeof PROD==='undefined'||!PROD)return;if(PROD.id!==lastProd){if(lastProd!=null){tab='Budget';lvl='top';cur=null;curA=null;curS=null;menu=null;addAt=null;cmp=null}lastProd=PROD.id}const on=window.GroveBoard&&GroveBoard.tool()==='budget';document.body.classList.toggle('bbmode',!!on);if(!on)return;addCss();
    const h=H();if(h&&h.sensCan('money','v')&&!h._sensOn.money)h.sensLoad('money').then(()=>render2());if(!ITEMS)load();
    panelOff();render2()}}
  function panelOff(){const p=document.getElementById('panel');if(p)p.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML=''}
  document.addEventListener('click',ev=>{if(menu&&!ev.target.closest('.bb-pop')){menu=null;render2()}});

  let dragId=null,gT=null,cT=null;
  /* one cost another tool holds, as one row (or one item behind a line): found again wherever it sits; a changed account moves it,
     money and all, and the line it leaves goes too once nothing is behind it (BD6, BD41). is = the test, to = the account it belongs
     to now, v = what it reads now, mk(L,row) puts it in place when it moves or is new */
  function putRow(L,is,to,v,mk){let hit=null,at=null,par=null;for(const k in L.A)for(const row of L.A[k]){if(is(row)){hit=row;at=k;par=null}for(const z of row.sub||[])if(is(z)){hit=z;at=k;par=row}}
    if(!hit){mk(L,Object.assign({id:nid()},v));return}
    Object.assign(hit,v);if(String(at)===String(to))return;
    if(par){par.sub=par.sub.filter(z=>z!==hit);if(!par.sub.length&&par.ndl)L.A[at]=L.A[at].filter(z=>z!==par);mk(L,hit)}
    else{L.A[at]=L.A[at].filter(z=>z!==hit);delete hit.pr;(L.A[to]=L.A[to]||[]).push(hit)}
    if(!L.A[at].length)delete L.A[at]}
  // GS42: a name corrected in People is corrected on their block, in every version that isn't locked
  function renamed(pid,was,now){const h=H();was=String(was||'').trim();now=String(now||'').trim();if(!h||!was||!now||was===now||!canEdit())return;const raw=bbRaw();if(!raw)return;
    const twin=h.all('pp').some(x=>x.id!==pid&&x.d&&!x.x&&String(x.d.n||'').trim()===was);
    for(const v of BB().vers){if(v.locked)continue;const L0=h.sens('bbl~'+v.id);if(!L0||!L0.A)continue;const L=clone(L0);let n=0;
      for(const a in L.A)for(const r of L.A[a]){if(r.k!=='person')continue;
          // a row that only has the name (not picked from People) follows when nobody else has that name, and is linked from then on
          if(r.pid){const w=whoIs(r);if((w&&w.pid||r.pid)!==pid||!w||w.gone)continue}else if(twin)continue;const d=String(r.d||'');const i=d.lastIndexOf(was);if(i<0||(i&&!/[\s·]/.test(d[i-1]))||(d[i+was.length]&&/\w/.test(d[i+was.length])))continue;r.d=d.slice(0,i)+now+d.slice(i+was.length);if(!r.pid)r.pid=pid;n++}
      if(n)h.sensPut('bbl~'+v.id,'money',L)}}
  /* the fee is one line, in every version that isn't locked: a share of the paid wages, or the amount typed. It follows by itself */
  function payLine(o){const h=H(),n=payco().n,v=num(o.v);if(!h||!canEdit())return;for(const x of BB().vers){if(x.locked)continue;const L0=h.sens('bbl~'+x.id);const L=clone(x.id===V()?LN():L0||{A:{}});if(!L.A)continue;let at=null;for(const a in L.A)if(L.A[a].some(z=>z.src==='payco'||(z.sub||[]).some(q=>q.src==='payco')))at=a;
      if(!n){if(!at)continue;L.A[at]=L.A[at].filter(z=>z.src!=='payco');L.A[at].forEach(z=>{if(z.sub)z.sub=z.sub.filter(q=>q.src!=='payco')});if(!L.A[at].length)delete L.A[at]}
      else{const to=at||'6401';putRow(L,z=>z.src==='payco',to,{d:'Payroll Service Fee · '+n,a:1,u:'Flat',x:1,r:v==null?'':o.k==='flat'?v:`PWG * ${v} / 100`,src:'payco'},(M,z)=>(M.A[to]=M.A[to]||[]).push(Object.assign({k:'line'},z)))}
      delete L._v;h.sensPut('bbl~'+x.id,'money',L)}}
  function setPay(k,v){if(!canEdit()){toast('You can view the budget, not change it');return}const h=H();h.joinStep(()=>{const p=payco();
      if(k==='n'||k==='wc'){p[k]=k==='n'?String(v||'').trim():v?1:0;if(!p.n)p.wc=0;h.put('payco',{t:'payco',ar:'base',w:['budget'],d:{n:p.n,wc:p.wc}})}
      else{const b=BB();b.setup.pay=Object.assign({k:'pct'},b.setup.pay||{},{[k]:k==='v'?num(String(v??'').replace('%','')):v});saveBB(b)}
      if(k!=='wc')payLine(Object.assign({k:'pct'},BB().setup.pay||{}))});render2()}
  const api={payco,setPay,schedFacts,putRow,renamed,inVer,lastLocked,known:t=>known(String(t).toUpperCase(),G()),agreement:()=>agreement(),PAYS,MILES,partsSum,vendTerms,saveVend,linePays,
    // Still Owed (counts) or Nothing Owed (stays, out of the total): the person's row sets all their lines, a line sets itself
    owe(id){mutL(L=>{const rows=L.A[curA]||[];const r=rows.find(x=>x.id===id);if(!r)return false;const blk=r.k==='person'?r:rows.find(x=>x.id===r.pr);const g=blk&&goneOf(blk);if(!g)return false;
      const set=r.k==='person'?rows.filter(x=>x.k==='line'&&x.pr===r.id):[r];const off=set.every(x=>x.no===g.key);for(const x of set)if(off)delete x.no;else x.no=g.key},1)},
    parts(id,k,i,v){if(!canEdit())return;const L=LN(),rows=L.A[curA]||[];const r0=rows.find(x=>x.id===id);if(!r0)return;if(k==='open'){menu=null;pop('row:'+id);return}mutL(Lx=>{const r=(Lx.A[curA]||[]).find(x=>x.id===id);if(!r)return;let P=(r.pp||[]).map(x=>Object.assign({},x));
      if(k==='pre'){P=PPRE[i][1].map(([p,at])=>({p,at}))}else if(k==='add'){const left=Math.max(0,100-P.reduce((a,x)=>a+(+x.p||0),0));P.push({p:left||0,at:'delivery'})}else if(k==='del')P.splice(i,1);else if(k==='p'){const n=parseFloat(String(v).replace(/[%\s]/g,''));P[i].p=isNaN(n)?0:Math.max(0,Math.round(n*100)/100)}else if(k==='at')P[i].at=v;
      r.pp=P;r.py='parts'},1);menu=null;pop('row:'+id)},basis,BASES,vendorNames,
    evn(v){return typeof v==='number'?v:ev(v,G())},
    tab(t){tab=t;menu=null;addAt=null;if(window.GroveBBSetup&&GroveBBSetup.onTab)GroveBBSetup.onTab(t);const P=PARTS[t];if(P&&P.onTab)P.onTab();render2();const m=document.getElementById('main');if(m)m.scrollTop=0},
    sheet(id){const rows=LN().A[curA]||[];const r=rows.find(x=>x.id===id);if(!r||r.k!=='line')return;if(!(r.sub&&r.sub.length)&&canEdit()&&!locked()){mutL(L=>{const x=(L.A[curA]||[]).find(z=>z.id===id);const has=x.r!==''&&x.r!=null;x.sub=[has?{id:nid(),d:x.d||'',a:x.a,u:x.u,x:x.x,r:x.r}:{id:nid(),d:'',a:'',u:'',x:1,r:''}];x.a='';x.u='';x.x=1;x.r=''},1)}curS=id;lvl='sub';addAt=null;menu=null;render2();setTimeout(()=>{const i=document.querySelector('.bb-t [data-k$=".d"]');if(i)i.focus()},40)},
    srow(){mutL(L=>{const x=(L.A[curA]||[]).find(z=>z.id===curS);if(!x)return false;const n=nid();(x.sub=x.sub||[]).push({id:n,d:'',a:'',u:'',x:1,r:''});setTimeout(()=>{const i=document.querySelector('.bb-t [data-k="'+curS+'~'+n+'.d"]');if(i)i.focus()},60)},1)},
    sdel(sid){mutL(L=>{const x=(L.A[curA]||[]).find(z=>z.id===curS);if(!x)return false;x.sub=(x.sub||[]).filter(z=>z.id!==sid);if(!x.sub.length){delete x.sub}},1);if(!((LN().A[curA]||[]).find(z=>z.id===curS)||{}).sub)api.lvl('acct',curA)},
    sout(sid){mutL(L=>{const R=L.A[curA]||[];const i=R.findIndex(z=>z.id===curS);if(i<0)return false;const x=R[i];const z=(x.sub||[]).find(q=>q.id===sid);if(!z)return false;x.sub=x.sub.filter(q=>q.id!==sid);if(!x.sub.length)delete x.sub;R.splice(i+1,0,Object.assign({id:nid(),k:'line',d:z.d,a:z.a,u:z.u,x:z.x,r:z.r},z.nd?{nd:z.nd}:{},x.pr?{pr:x.pr}:{}))},1);if(!((LN().A[curA]||[]).find(z=>z.id===curS)||{}).sub)api.lvl('acct',curA)},
    fold(id,to){if(!to)return;menu=null;if(to==='+'){ask('Name the line','',n=>api.fold(id,'+'+n));return}mutL(L=>{const R=L.A[curA]||[];const i=R.findIndex(z=>z.id===id);if(i<0)return false;const x=R[i];const part=(x.sub&&x.sub.length)?x.sub:[Object.assign({id:nid(),d:x.d||'',a:x.a,u:x.u,x:x.x,r:x.r},x.nd?{nd:x.nd}:{})];
        if(to[0]==='+'){R.splice(i,1,Object.assign({id:nid(),k:'line',d:to.slice(1),a:'',u:'',x:1,r:'',sub:part},x.pr?{pr:x.pr}:{}));return}const y=R.find(z=>z.id===to);if(!y)return false;y.sub=(y.sub||[]).concat(part);R.splice(i,1)},1)},
    lvl(l,c){lvl=l;if(l==='cat')cur=c;if(l==='acct'){curA=c;const a=acctOf(c);if(a)cur=a.cat}addAt=null;menu=null;render2();const m=document.getElementById('main');if(m)m.scrollTop=0},
    solve(){try{if(window.GroveBBAn)GroveBBAn.page('Cap Solver')}catch(x){}api.tab('Analysis')},
    tagc(t){mutBB(b=>{b.tagc=Object.assign({},b.tagc||{});const i=TAGPAL.indexOf(tagColor(t));b.tagc[t]=TAGPAL[(i+1)%TAGPAL.length]},1);const k=menu&&menu.k;menu=null;if(k)api.pop(k)},
    panel(){panel=!panel;render2()},ptab(t){ptab=t;render2()},pq(v){pq=v;GroveKeep.calm('',render2)},hl(c){hl=hl===c?null:c;render2()},
    gopen(g,o){try{const sm=document.querySelector(`.bb-side summary[data-k="gs.${CSS.escape(g)}"] .car`);if(sm)sm.textContent=o?'▾':'▸'}catch(x){}const s=new Set(mv().gopen||['Schedule']);if(o)s.add(g);else s.delete(g);mvSet('gopen',[...s])},
    gset(c,v){clearTimeout(gT);if(locked()){toast('This version is locked. Pick another or unlock it.');render2();return}const b=BB();if(String(v).trim()==='')delete b.g[c];else if(c==='OTB')b.g[c]=/^w/i.test(v)?'Weekly':'Daily';else{const n=num(v);if(n==null)return;b.g[c]=n}if(!canEdit())return;saveBB(b);gT=setTimeout(render2,250)},
    fset(id,k,v){if(locked()){toast('This version is locked. Pick another or unlock it.');render2();return}const b=BB();const y=payYear();b.fr[id]=b.fr[id]||{};b.fr[id][y]=Object.assign({},b.fr[id][y]||{});const n=num(v);if(n==null)delete b.fr[id][y][k];else b.fr[id][y][k]=n;if(!canEdit())return;saveBB(b);clearTimeout(gT);gT=setTimeout(render2,250)},
    py(v){mutBB(b=>{const n=+v;if(!n||n<2000||n>2100)return false;b.setup.py=n},1)},
    view(k,on){view[k]=on;try{localStorage.setItem('g.bbview',JSON.stringify(view))}catch(x){}menu=null;api.pop('view')},
    pop,
    ver(v,nm){if(v==='+'&&!nm){render2();ask('Name this version','Prelim v'+(BB().vers.length+1),n=>api.ver('+',n));return}if(v==='+'){
        mutBB(b=>{const id='v'+nid();const L=LN(b.cv);b.vers.push({id,name:nm.slice(0,60),at:Date.now()});H().sensPut('bbl~'+id,'money',L);b.cv=id},1);return}
      mutBB(b=>{b.cv=v},1)},
    lock(){const f=locked()?null:freezeNow();mutBB(b=>{const x=b.vers.find(z=>z.id===b.cv);if(!x)return false;x.locked=!x.locked;if(x.locked){x.frz=f;x.lat=Date.now()}else{delete x.frz;delete x.lat}},1)},
    // a locked version whose schedule, globals or rates have moved on: the same lines with today's facts, as a new version
    revise(){const b=BB();const x=b.vers.find(z=>z.id===b.cv);if(!x)return;const base=String(x.name).replace(/ Rev \d+$/,'');const n=b.vers.filter(v=>v.name===base||v.name.indexOf(base+' Rev ')===0).length+1;
      render2();ask('Name the new version',base+' Rev '+n,nm=>{const t=todayFor().g;mutBB(b=>{const id='v'+nid();const L=LN(b.cv);b.vers.push({id,name:nm.slice(0,60),at:Date.now()});H().sensPut('bbl~'+id,'money',L);b.g=t;b.cv=id},1)})},
    cmp(){cmp=cmp?null:((BB().vers.find(v=>v.id!==BB().cv)||{}).id||'none');render2()},cmpWith(v){cmp=v;render2()},
    retag(a,b){a=String(a).toUpperCase();b=String(b).toUpperCase();const h=H();if(!h||a===b||!canEdit())return;const raw=bbRaw();if(!raw)return;for(const v of raw.vers||[]){const L=h.sens('bbl~'+v.id);if(!L||!L.A)continue;let ch=false;const LL=clone(L);for(const k in LL.A)for(const r of LL.A[k])if(r.tg&&r.tg.includes(a)){r.tg=[...new Set(r.tg.map(t=>t===a?b:t))];ch=true}if(ch)h.sensPut('bbl~'+v.id,'money',LL)}
      const bb=clone(raw);let ch=false;if(bb.tagc&&bb.tagc[a]){bb.tagc[b]=bb.tagc[a];delete bb.tagc[a];ch=true}if((bb.tags||[]).includes(a)){bb.tags=bb.tags.map(t=>t===a?b:t);ch=true}if(ch)h.sensPut('bb','money',bb)},
    copyRow(id,to){if(!to)return;const rows=LN().A[curA]||[];const i=rows.findIndex(r=>r.id===id);if(i<0)return;const r=rows[i];let src=[r];
      if(r.k==='person')src=src.concat(rows.filter(x=>x.pr===id));else if(r.k==='group')src=src.concat(grpRows(rows,i));menu=null;copyRows(src,to)},
    copyAcct(to){if(!to)return;menu=null;copyRows(LN().A[curA]||[],to)},info,ask,
    unshow(c){mutBB(b=>{const a=b.chart.accts[c]||{};if(a.added)delete b.chart.accts[c];else b.chart.accts[c]=Object.assign({},a,{show:false})},1);lvl='cat';render2()},
    show(k,c){mutBB(b=>{if(k==='cat'){b.chart.cats[c]=Object.assign({},b.chart.cats[c],{show:true,hide:false})}else b.chart.accts[c]=Object.assign({},b.chart.accts[c],{show:true,hide:false})},1);menu=null},
    cell(id,f,v,commit){const L=LN(),rows=L.A[curA]||[];let r;if(String(id).includes('~')){const [pid,sid]=id.split('~');const pr=rows.find(x=>x.id===pid);r=pr&&(pr.sub||[]).find(z=>z.id===sid)}else r=rows.find(x=>x.id===id);if(!r)return;
      if(['a','x','r'].includes(f)){const s=String(v).trim();r[f]=s===''?'':(num(s)!=null&&/^[$\d.,\s-]+$/.test(s)?num(s):s.toUpperCase())}else r[f]=v;
      if(f==='u'&&v==='Allow'&&(r.a===''||r.a==null))r.a=1;
      if(!canEdit()||locked())return;H().sensPut('bbl~'+V(),'money',L);clearTimeout(cT);if(commit)render2();else cT=setTimeout(render2,300)},
    rsec(id,key){popWant=key;rowSec=rowSec===key?'':key;rowId=id;newVend=null;menu=null;pop('row:'+id)},
    pclose(){const mk=menu&&menu.k;menu=null;newVend=null;popK=null;popLast=null;render2();if(mk&&mk.startsWith('row:'))setTimeout(()=>{const b=document.querySelector(`button[onclick="GroveBB.pop('${mk}',event)"]`);if(b)b.focus()},40)},
    vnew(id){newVend=id||null;const k=menu&&menu.k;menu=null;if(k)pop(k)},
    vset(id,v){if(v==='+'){newVend=id;popWant='New vendor';menu=null;pop('row:'+id);return}newVend=null;popWant='Vendor';api.cell(id,'vn',v,1);menu=null;pop('row:'+id)},
    tag(id,t,on,clear){t=String(t||'').trim().toUpperCase();if(!t)return;mutL(L=>{const r=(L.A[curA]||[]).find(x=>x.id===id);if(!r)return false;const s=new Set(r.tg||[]);on?s.add(t):s.delete(t);r.tg=[...s]},1);
      if(clear){mutBB(b=>{b.tags=b.tags||[];if(!b.tags.includes(t)&&!TAGC[t])b.tags.push(t)},1);popWant='New tag'}const mk=menu&&menu.k;menu=null;if(mk)pop(mk);else render2()},
    del(id){mutL(L=>{const rows=L.A[curA]||[];const r=rows.find(x=>x.id===id);if(!r)return false;L.A[curA]=rows.filter(x=>x.id!==id&&!(r.k==='person'&&x.pr===id))},1);menu=null;render2()},
    shut(id){const s=new Set(mv().shut||[]);s.has(id)?s.delete(id):s.add(id);mvSet('shut',[...s]);render2()},mv,mvSet,
    drag(id){dragId=id},drop(id){if(!dragId||dragId===id)return;const a=dragId;dragId=null;mutL(L=>{const rows=L.A[curA]||[];const i=rows.findIndex(x=>x.id===a);if(i<0)return false;const mv=rows[i];
      const blk=mv.k==='person'?rows.filter(x=>x.pr===mv.id):[];const rest=rows.filter(x=>x!==mv&&!blk.includes(x));const j=rest.findIndex(x=>x.id===id);const tgt=rest[j];
      if(mv.k==='line'){mv.pr=tgt.k==='person'?tgt.id:tgt.pr||null}rest.splice(j+1,0,mv,...blk);L.A[curA]=rest},1)},
    // adding
    add(where,arg,ev){if(where==='cat'||where==='acct'||where==='acct0'){menu=null;if(where==='cat'){popAt('showcat',`<button class="it" onclick="GroveBB.addCat('${arg}')"><b>Category</b></button><button class="it" onclick="GroveBB.addAcct('${arg}',1)"><b>Account</b></button>`);menu.k='showcat';return}
        api.addAcct(arg,0);return}
      const ac=acctOf(curA);addAt={acct:curA,after:arg,pick:[],q:'',person:null,unpaid:false};render2();setTimeout(()=>{const i=document.querySelector('[data-k="bbpq"]')||document.querySelector('.bb-pop [data-k^="bbadd."]')||document.querySelector('[data-k="bbnew"]');if(i)i.focus()},20)},
    addCat(after,nm){const b=BB(),C=chart();const gr=GROUPS.find(g=>+after>=g[2]&&+after<=g[3])||GROUPS[3];let code=+after+100;while(C[code]&&code+100<=gr[3])code+=100;while(C[code])code+=10;if(!nm){menu=null;ask('Category name','',n=>api.addCat(after,n));return}mutBB(b=>{b.chart.cats[code]={name:nm.slice(0,60),added:true,show:true}},1);menu=null},
    addAcct(after,top,nm){const C=chart();const cat=top?after:(acctOf(after)||{}).cat||after;const used=Object.keys(C[cat].acc).map(Number);let code=top?Math.max(...used.concat(+cat))+1:+after+1;while(used.includes(code))code++;
      if(!nm){menu=null;const L0=LN();const hid=Object.values(C[cat].acc).filter(x=>!inUse(x.code,L0,x)).sort((p,q)=>+p.code-+q.code).map(x=>({l:x.name,s:String(x.code),fn:()=>api.show('acct',x.code)}));ask('Account name','',n=>api.addAcct(after,top,n),hid);return}mutBB(b=>{b.chart.accts[code]={name:nm.slice(0,60),cat,added:true,show:true}},1);menu=null;if(top){lvl='cat';cur=cat}},
    addQ(v,isNew){addAt.q=v;api._q=v;GroveKeep.calm('',()=>{if(addAt)render2()})},_q:'',
    addWho(pid,typed){const P=people();const p=pid?P.find(x=>x.id===pid):{id:'',name:typed||'',role:typed||'',kind:'crew'};const ac=acctOf(curA);const L=LN();const ex=(L.A[curA]||[]).find(r=>r.k==='person'&&pid&&(w=>w&&w.pid===pid&&!w.gone)(whoIs(r)));
      addAt.person=p;addAt.block=ex?ex.id:null;addAt.pick=[];addAt.unpaid=false;render2()},
    addPick(x,on){const s=new Set(addAt.pick);on?s.add(x):s.delete(x);addAt.pick=[...s];render2()},
    addAll(on){const ac=acctOf(curA);if(isLabor(ac)){const L=LN();const have=new Set((L.A[curA]||[]).filter(r=>r.pr&&r.pr===addAt.block).map(r=>r.ph));addAt.pick=on?phOf(ac).filter(x=>!have.has(x)):[]}
      else{const sch=school();const spec=sch&&ITEMS.productionSpecifics[sch]&&ITEMS.productionSpecifics[sch][curA]||[];addAt.pick=on?(ac.items||[]).concat(BB().items[curA]||[]).concat(spec).map(itName):[]}render2()},
    addPaid(u){addAt.unpaid=u;render2()},addCancel(){addAt=null;render2()},
    addGroup(nm){nm=nm||(addAt.q||'').trim();if(!nm){ask('Group name','',n=>api.addGroup(n));return}mutL(L=>{const rows=L.A[curA]=L.A[curA]||[];const i=rows.findIndex(x=>x.id===addAt.after);rows.splice(i+1,0,{id:nid(),k:'group',d:nm});addAt=null},1)},
    addGo(){const ac=acctOf(curA);const st=addAt;if(!st)return;const g=G();
      mutL(L=>{const rows=L.A[curA]=L.A[curA]||[];let i=st.after?rows.findIndex(x=>x.id===st.after):-1;const ins=[];
        if(isLabor(ac)){const p=st.person;const nyu=school()==='NYU';const castA=ac.labor==='cast';const sagM=castA&&agreement()&&/SAG-AFTRA Member/i.test(p.union||'');let blk=st.block;
          if(!blk){blk=nid();ins.push({id:blk,k:'person',pid:p.id||'',...(p.id?{pt:Date.now()}:{}),d:[p.role,p.name].filter(Boolean).join(' · '),f:st.unpaid?(nyu?'school':'loanout'):(sagM?'sag':ac.package||(ac.labor==='bg'?'bg-nu':'crew-nu')),
            tg:st.unpaid?[]:(sagM&&agreement()==='STUDENT'?['DEFERRED','SAG-AFTRA']:sagM?['SAG-AFTRA']:nyu&&!castA?['OUTSIDE CREW']:[])})}
          for(const ph of st.pick){const it=!(ac.phases||[]).length&&(ac.items||[]).find(x=>x.name===ph);if(it){const wk=/week/i.test(it.unit||'');ins.push({id:nid(),k:'line',pr:blk,ph,d:ph,a:it.unit==='Allow'?1:wk?(ph==='Shoot'?'SW':ph==='Post'?'POST':''):phaseDays(ph,p),u:it.unit==='Allow'?'Allow':wk?'Weeks':'Days',x:1,r:st.unpaid?0:''});continue}
            const isW=ph==='Post';const d=phaseDays(ph,p);
            ins.push(ph==='Agent Fee'?{id:nid(),k:'line',pr:blk,ph,d:ph,a:10,u:'%',x:'',r:''}:{id:nid(),k:'line',pr:blk,ph,d:ph,a:d===''?'':d,u:ph==='Kit Rental'?'Days':isW?'Weeks':'Days',x:ph==='6th Day'?1.5:1,r:st.unpaid?0:''})}
          if(st.block){const last=rows.map((r,k)=>r.pr===blk||r.id===blk?k:-1).filter(k=>k>=0).pop();i=last}}
        else{const sch=school();const spec=sch&&ITEMS.productionSpecifics[sch]&&ITEMS.productionSpecifics[sch][curA]||[];const all=(ac.items||[]).concat(BB().items[curA]||[]).concat(spec);
          for(const nm of st.pick){const it=all.find(x=>itName(x)===nm)||{name:nm};ins.push(...itRows(it))}
          const q=(st.q||'').trim();if(q){const m=all.find(x=>itName(x).toLowerCase()===q.toLowerCase());if(m&&m.group){ins.push(...itRows(m))}else ins.push({id:nid(),k:'line',d:m?itName(m):q,a:m&&m.unit==='Allow'?1:'',u:m?m.unit||'':'',x:1,r:''})}}
        rows.splice(i+1,0,...ins);addAt=null},1)},
    // first open
    fo(k,v,x){if(k==='adv'){mvSet('adv',!!v);return}
      if(k==='skip'){mutBB(b=>{b.setup.done=true;b.setup.skipped=true},1);return}
      if(k==='start'){start();return}
      if(k==='cap'){const b=BB();b.setup.cap=num(v);if(String(v).trim()==='')delete b.setup.cap;if(!canEdit())return;saveBB(b);clearTimeout(gT);gT=setTimeout(render2,300);return}
      if(k==='union'){mutBB(b=>{const s=new Set(b.setup.unions||[]);x?s.add(v):s.delete(v);b.setup.unions=[...s]},1);return}
      if(k==='sag'){mutBB(b=>{b.setup.sagOn=v;if(!v){b.setup.ag=null;if(H().isOwner())H().update({settings:Object.assign({},S0(),{agreement:null})})}},1);return}
      if(k==='ag'){mutBB(b=>{b.setup.ag=v||null},1);if(H().isOwner())H().update({settings:Object.assign({},S0(),{agreement:v||null})});return}
      if(k==='school'||(k==='type'&&v==='student')){if(H().isOwner())H().update({settings:Object.assign({},S0(),{school:k==='school'?v:'NYU'})})}
      if(k==='type'&&v!=='student'&&S0().school&&H().isOwner())H().update({settings:Object.assign({},S0(),{school:null})});
      mutBB(b=>{b.setup[k==='school'?'school':k]=v},1)},
    tier(c){mutBB(b=>{const o=['Protect','Flex','Gives first'];const t=(x=>x==='Skim'?'Gives first':x)(b.tier[c]||defTier(c));b.tier[c]=o[(o.indexOf(t)+1)%3]},1)},
    dep(c,role,f,v){const b=BB();const D=b.setup.dep=b.setup.dep&&Object.keys(b.setup.dep).length?b.setup.dep:JSON.parse(JSON.stringify(depFromPeople()));const d=D[c]=D[c]||{r:{}};if(f==='allow'){const n=num(v);if(String(v).trim()==='')delete d.allow;else if(n!=null)d.allow=n}else{d.r[role]=Object.assign({},d.r[role]||{},{[f]:Math.max(0,parseInt(v)||0)})}
      if(!canEdit())return;saveBB(b);clearTimeout(gT);gT=setTimeout(render2,300)},
    // for other parts of Budget & Books
    pane:()=>{addCss();try{const hq=H();hq&&hq.quiet?hq.quiet(migrate):migrate()}catch(z){}return pageHTML()},addCss,K,oldOf,BB,LN,calc,subAmt,chart,acctOf,G,ev,GL,SPEC,gDefs,derived,usesG,schedFacts,specOn,RATES:()=>RATES,SAG:()=>SAG,THEMES,UNITS,TAGC,tagHTML,pctS,canEdit2:canEdit,load,rate,payYear,school,people,castDays,agreement,canEdit,saveBB,mutBB,mutL,render2,money,num,e,theme,tint,isLabor,pkgs,frList,people,nid,
    get tab_(){return tab},hireMove,presetFill,PRESETS,peopleWaiting,placePerson,laborAccts,whoIs,goneOf,goneIn,oweSt,get popBtn_(){return popBtn},get menuK_(){return menu&&menu.k||null},set popWant_(v){popWant=v||null},get addAt_(){return addAt},get ptab_(){return ptab},get lvl_(){return lvl},get cur_(){return cur},get curA_(){return curA},get panel_(){return panel},get showF_(){return SHOWF},locked,copyRows,grpRows,inUse,
    showF(){SHOWF=!SHOWF;render2()},navTo(code){const R=navRows();selI=R.findIndex(r=>r.innerText.trim().replace(/^\+\s*/,'').startsWith(String(code)));markSel()},
    // open a line where it lives (a sub-line on its Detail)
    openLine(code,id,sub){tab='Budget';api.lvl('acct',String(code));if(sub)api.sheet(id);setTimeout(()=>{const x=document.querySelector(`.bb-t [data-k="${CSS.escape((sub?id+"~"+sub:id)+".d")}"]`);if(x)x.scrollIntoView({block:'center'})},60)},
    go(t,l,c){tab=t||'Budget';if(l)api.lvl(l,c);else render2()}};
  let selI=-1;
  function navRows(){return [...document.querySelectorAll('.bb-nav tbody tr')].filter(r=>r.querySelector('a[onclick]'))}
  function markSel(){const R=navRows();R.forEach((r,i)=>r.classList.toggle('bb-sel',i===selI));if(R[selI])R[selI].scrollIntoView({block:'nearest'})}
  document.addEventListener('keydown',ev=>{if(!window.GroveBoard||GroveBoard.tool()!=='budget'||tab!=='Budget'||ev.metaKey||ev.ctrlKey||ev.altKey)return;const t=ev.target,typing=t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName);
    if(ev.key==='Escape'){if(menu||addAt){const mk=menu&&menu.k;menu=null;addAt=null;render2();if(mk&&mk.startsWith('row:'))setTimeout(()=>{const b=document.querySelector(`button[onclick="GroveBB.pop('${mk}',event)"]`);if(b)b.focus()},40);return}if(typing){t.blur();return}if(lvl==='sub'){api.lvl('acct',curA);return}if(lvl==='acct'){const a=curA;api.lvl('cat',cur);setTimeout(()=>{selI=navRows().findIndex(r=>r.innerText.trim().startsWith(a));markSel()},30)}else if(lvl==='cat'){const c=cur;api.lvl('top');setTimeout(()=>{selI=navRows().findIndex(r=>r.innerText.trim().startsWith(c));markSel()},30)}return}
    if(ev.key==='Enter'&&t&&t.tagName==='BUTTON')return;
    if(t&&t.closest&&t.closest('.bb-pop'))return;
    if(lvl==='acct'||lvl==='sub'){if(!typing&&(ev.key==='ArrowDown'||ev.key==='ArrowUp'||ev.key==='Enter')){ev.preventDefault();const back=lastRow&&lastRow.a===curA&&document.querySelector('.bb-t [data-k="'+lastRow.id+'.d"]');const el=back||document.querySelector('.bb-t [data-k$=".d"]');if(el){el.focus();if(el.select)el.select()}else if(canEdit()&&!locked()){lvl==='sub'?api.srow():api.add('line','')}return}if(!typing||!t.dataset.k||(ev.key!=='ArrowDown'&&ev.key!=='ArrowUp'&&ev.key!=='Enter'))return;if(ev.altKey||ev.shiftKey&&ev.key!=='Enter')return;if(t.tagName==='TEXTAREA'&&ev.key!=='Enter')return;if(t.tagName==='SELECT'&&ev.key!=='Enter')return;const f=t.dataset.k.split('.')[1];const all=[...document.querySelectorAll('.bb-t [data-k$=".'+f+'"]')];const i=all.indexOf(t);const n=all[i+(ev.key==='ArrowUp'||ev.key==='Enter'&&ev.shiftKey?-1:1)];if(n){ev.preventDefault();wantF(n);n.focus();if(n.select)n.select()}return}
    if(typing)return;const R=navRows();if(!R.length)return;
    if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();selI=Math.max(0,Math.min(R.length-1,selI+(ev.key==='ArrowDown'?1:-1)));markSel()}
    else if(ev.key==='Enter'&&R[selI]){ev.preventDefault();const a=R[selI].querySelector('a[onclick]');selI=0;a.click();setTimeout(()=>{markSel();if(lvl==='acct'){const el=document.querySelector('.bb-t [data-k$=".d"]');if(el){el.focus();if(el.select)el.select()}}},40)}});
  // ---------- one account label and one account picker for every tool (P24 / rec 6): an account always shows its
  // department, never a bare code and name; the picker is grouped by department and searchable as you type
  const acctInfo=code=>{const C=chart();for(const c in C){const a=C[c].acc[code];if(a)return {code:String(code),name:a.name||'',dept:C[c].name||'',cat:c}}return code?{code:String(code),name:'',dept:'',cat:''}:null};
  api.acctInfo=acctInfo;
  api.acctTag=code=>{const i=acctInfo(code);if(!i)return '';return `<span class="gacct"><span class="gacct-d">${e(i.dept||'No Department')}</span> ${e(i.code)}${i.name?' '+e(i.name):''}</span>`};
  api.acctText=code=>{const i=acctInfo(code);if(!i)return '';return `${i.dept?i.dept+' · ':''}${i.code}${i.name?' '+i.name:''}`};
  // a typed or picked value back to its account code ("Camera · 2300 Camera Rentals" → 2300)
  api.acctCode=v=>{const s=String(v||'').trim();if(!s)return '';const m=s.match(/(?:^|·\s*)(\d{3,5})\b/);if(m)return m[1];const C=chart();const q=s.toLowerCase();
    for(const c in C)for(const a in C[c].acc){const x=C[c].acc[a];if(String(x.name||'').toLowerCase()===q)return a}return s};
  api.acctPick=(cur,fn,on,label)=>{const C=chart();const id='gAcL';if(!document.getElementById(id)){const d=document.createElement('datalist');d.id=id;document.body.appendChild(d)}
    const dl=document.getElementById(id);const opts=[];for(const c in C)for(const a in C[c].acc){const x=C[c].acc[a];opts.push(`<option value="${e((C[c].name||'')+' · '+a+' '+(x.name||''))}"></option>`)}const html=opts.join('');if(dl._h!==html){dl.innerHTML=html;dl._h=html}
    if(!Object.keys(C).length)return `<input class="gacct-in" value="${e(cur||'')}" ${on?'':'disabled'} aria-label="${e(label||'Account')}" onchange="${fn}(this.value)">`;
    return `<input class="gacct-in" list="${id}" value="${e(cur?api.acctText(cur):'')}" placeholder="Account" ${on?'':'disabled'} aria-label="${e(label||'Account')}" onfocus="this.select()" onchange="${fn}(GroveBB.acctCode(this.value))">`};
  (function(){if(document.getElementById('gAcCss'))return;const st=document.createElement('style');st.id='gAcCss';st.textContent='.gacct{white-space:nowrap}.gacct-d{display:inline-block;font:900 10.5px Lato,sans-serif;border:1px solid #111;padding:0 4px;margin-right:3px;vertical-align:1px}.gacct-in{min-width:220px;font:inherit}';document.head.appendChild(st)})();
  if(window.GroveGo&&GroveGo.view)GroveGo.view('budget','budget',()=>({tab,lvl,cur,curA,curS,panel,ptab}),o=>{({tab=tab,lvl=lvl,cur=cur,curA=curA,curS=curS,panel=panel,ptab=ptab}=o)});
  window.GroveBB=api;
  document.addEventListener('keydown',ev=>{if(ev.key!=='Tab')return;const d=document.querySelector('.bb-pop.bb-drawer');if(!d||!d.contains(document.activeElement))return;const f=[...d.querySelectorAll('button,select,input,[tabindex]')].filter(x=>!x.disabled&&x.offsetParent!==null);if(!f.length)return;const i=f.indexOf(document.activeElement);ev.preventDefault();ev.stopPropagation();const n=i<0?f[0]:f[(i+(ev.shiftKey?-1:1)+f.length)%f.length];n.focus()},true);
  // Tab moves between fields by hand: a changed field redraws the page, and the browser's own Tab would then lose its place and land on the first tab
  document.addEventListener('keydown',ev=>{if(ev.key!=='Tab'||ev.metaKey||ev.ctrlKey||ev.altKey||!window.GroveBoard||GroveBoard.tool()!=='budget')return;const t=ev.target;const m=document.getElementById('main');if(!t||!t.dataset||!t.dataset.k||!m||!m.contains(t))return;
    const all=[...m.querySelectorAll('[data-k]')].filter(el=>!el.disabled&&el.offsetParent!==null);const i=all.indexOf(t);const n=all[i+(ev.shiftKey?-1:1)];if(!n)return;ev.preventDefault();wantF(n);n.focus();if(n.select&&n.tagName==='INPUT')try{n.select()}catch(x){}},true);
  // ---------- ⌘C / ⌘V: a line (with its person or group), or a whole account's lines
  let clip=null;const rowSrc=(rows,id)=>{const i=rows.findIndex(r=>r.id===id);if(i<0)return [];const r=rows[i];let src=[r];if(r.k==='person')src=src.concat(rows.filter(x=>x.pr===id));else if(r.k==='group')src=src.concat(grpRows(rows,i));return src};
  // the rows a group holds: a ⌘G group (n) its next n lines of the same person (and any groups among them); a plain group the lines up to the next group
  function grpRows(rows,i){const r=rows[i],out=[];if(+r.n>0){let left=+r.n;for(let j=i+1;j<rows.length&&left>0;j++){const z=rows[j];if((z.pr||'')!==(r.pr||'')||z.k==='person')break;out.push(z);if(z.k==='line')left--}return out}
    for(let j=i+1;j<rows.length&&rows[j].k==='line'&&!rows[j].pr;j++)out.push(rows[j]);return out}
  const selAcct=()=>{const R=navRows();const r=R[selI];const m=r&&/^\+?\s*(\d{4})/.exec(r.innerText.trim());return m&&acctOf(m[1])?m[1]:null};
  document.addEventListener('keydown',ev=>{if(!window.GroveBoard||GroveBoard.tool()!=='budget'||tab!=='Budget'||!(ev.metaKey||ev.ctrlKey)||ev.shiftKey||ev.altKey)return;const k=ev.key.toLowerCase();if(k!=='c'&&k!=='v')return;
    const t=ev.target,typing=t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName);if(document.querySelector('.bb-ask'))return;
    if(k==='c'){if(typing&&t.tagName!=='SELECT'&&t.selectionStart!==t.selectionEnd)return;if(!typing&&String(window.getSelection()||'').trim())return;const L=LN();
      if(lvl==='acct'){const id=typing&&t.dataset.k?t.dataset.k.split('.')[0]:null;const src=id?rowSrc(L.A[curA]||[],id):(L.A[curA]||[]);if(!src.length)return;clip=clone(src);toast(id?(src.length>1?`Copied ${src.length} lines`:'Copied line'):`Copied ${src.length} lines from ${curA}`)}
      else if(lvl==='cat'){const a=selAcct();if(!a||!(L.A[a]||[]).length)return;clip=clone(L.A[a]);toast(`Copied ${clip.length} lines from ${a}`)}
      return}
    if(typing||!clip||!canEdit()||locked())return;const to=lvl==='acct'?curA:lvl==='cat'?selAcct():null;if(!to)return;ev.preventDefault();copyRows(clip,to,lvl==='acct'&&lastRow&&lastRow.a===curA?lastRow.id:null)});
  // ---------- line keys: ⌘Return new line · ⌘I panel · ⌘D duplicate · ⌥↑/↓ move · ⌘Delete remove
  let lastRow=null;document.addEventListener('focusin',ev=>{const t=ev.target;if(t&&t.dataset&&t.dataset.k&&t.closest('.bb-t')&&tab==='Budget'&&lvl==='acct'&&/^[^.]+\.[a-z]+$/.test(t.dataset.k))lastRow={id:t.dataset.k.split('.')[0],a:curA}});
  const focusCell=(id,f)=>setTimeout(()=>{const el=document.querySelector('.bb-t [data-k="'+id+'.'+f+'"]')||document.querySelector('.bb-t [data-k="'+id+'.d"]');if(el){el.focus();if(el.select&&el.tagName==='INPUT')el.select()}},40);
  document.addEventListener('keydown',ev=>{if(!window.GroveBoard||GroveBoard.tool()!=='budget'||tab!=='Budget'||document.querySelector('.bb-ask'))return;if(lvl==='sub'){const c=(ev.metaKey||ev.ctrlKey)&&!ev.altKey&&!ev.shiftKey;if(c&&ev.key==='ArrowUp'){ev.preventDefault();ev.stopPropagation();api.lvl('acct',curA)}else if(c&&ev.key==='Enter'&&canEdit()&&!locked()){ev.preventDefault();ev.stopPropagation();if(ev.target.blur)ev.target.blur();api.srow()}return}if(lvl!=='acct')return;const t=ev.target;const cmd=(ev.metaKey||ev.ctrlKey)&&!ev.altKey&&!ev.shiftKey,opt=ev.altKey&&!ev.metaKey&&!ev.ctrlKey;const k=ev.key;let key=t&&t.dataset&&t.dataset.k&&t.closest('.bb-t')?t.dataset.k:null;
    if(cmd&&k.toLowerCase()==='i'){const rid=key?key.split('.')[0]:lastRow&&lastRow.a===curA?lastRow.id:null;if(!rid)return;ev.preventDefault();if(menu&&menu.at==='row:'+rid){menu=null;render2();focusCell(rid,'d')}else pop('row:'+rid);return}
    if(lvl==='acct'&&cmd&&k==='ArrowDown'&&key){ev.preventDefault();ev.stopPropagation();t.blur();api.sheet(key.split('.')[0]);return}
    if(!key)return;const [id,f]=key.split('.');
    if(!canEdit()||locked())return;const rows=LN().A[curA]||[];const i=rows.findIndex(r=>r.id===id);if(i<0)return;const r=rows[i];
    if(cmd&&k==='Enter'){ev.preventDefault();ev.stopPropagation();t.blur();const nw=nid();const pr=r.k==='person'?r.id:r.pr||'';mutL(L=>{const R=L.A[curA];let j=R.findIndex(x=>x.id===id);if(R[j].k==='group'){}R.splice(j+1,0,Object.assign({id:nw,k:'line',d:'',a:'',u:'',x:1,r:''},pr?{pr}:{}))},1);focusCell(nw,'d');return}
    if((ev.metaKey||ev.ctrlKey)&&ev.shiftKey&&!ev.altKey&&k.toLowerCase()==='d'){ev.preventDefault();t.blur();const nw=copyRows(rowSrc(rows,id),curA,id);if(nw)focusCell(nw,f);return}
    if(cmd&&(k==='Backspace'||k==='Delete')){ev.preventDefault();const nx=rows[i+1]||rows[i-1];t.blur();api.del(id);if(nx)focusCell(nx.id,f);return}
    if(opt&&(k==='ArrowUp'||k==='ArrowDown')&&r.k==='line'){ev.preventDefault();ev.stopPropagation();const j=i+(k==='ArrowUp'?-1:1);const n=rows[j];if(!n||n.k!=='line'||(n.pr||'')!==(r.pr||''))return;t.blur();mutL(L=>{const R=L.A[curA];const x=R[i];R[i]=R[j];R[j]=x},1);focusCell(id,f)}},true);
  // ---------- globals picker: start typing a name or code in Amount, X or Rate
  let gp=null;const gpOff=()=>{if(gp){gp.remove();gp=null}};
  document.addEventListener('input',ev=>{const t=ev.target;if(!t||!t.dataset||!t.dataset.k||!/\.(a|x|r)$/.test(t.dataset.k)||!t.closest('.bb-t')||tab!=='Budget'){return}
    const m=/[A-Za-z_][A-Za-z0-9_ ]*$/.exec(t.value);gpOff();if(!m)return;const q=m[0].trim().toLowerCase();if(!q)return;const g=G();
    const L=gDefs().flatMap(d=>d.rows).filter(r=>r[0].toLowerCase().startsWith(q)||String(r[1]).toLowerCase().includes(q)).slice(0,12);if(!L.length||(L.length===1&&L[0][0].toLowerCase()===q))return;
    gp=document.createElement('div');gp.className='bb-gp';gp.innerHTML=L.map(r=>`<button data-c="${r[0]}"><b>${r[0]}</b><span>${e(r[1])}</span><span>${g[r[0]]==null?'':+g[r[0]]}</span></button>`).join('');
    const b=t.getBoundingClientRect();gp.style.left=Math.min(b.left,window.innerWidth-270)+'px';gp.style.top=(b.bottom+2)+'px';document.body.appendChild(gp);
    const key=t.dataset.k,val=t.value;gp.addEventListener('mousedown',e2=>{const bt=e2.target.closest('button');if(!bt)return;e2.preventDefault();const el=document.querySelector('.bb-t [data-k="'+key+'"]')||t;el.value=val.slice(0,m.index)+bt.dataset.c;gpOff();el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))})});
  document.addEventListener('focusout',()=>setTimeout(()=>{const a=document.activeElement;if(!(a&&a.dataset&&a.dataset.k&&/\.(a|x|r)$/.test(a.dataset.k)))gpOff()},160));document.addEventListener('scroll',gpOff,true);
  load();
})();
