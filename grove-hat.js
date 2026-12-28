/* The Grove · Producer Hat. Part 2, The Squeeze (Decide · Status · Decision Log + the catch engine, Dec 14), is further down:
   search "PART 2 · THE SQUEEZE" (spec: design/producer-hat/part2/SPEC.md).
   Part 3, the decision pages (full page, Shared View, Send, Decision Brief, The Squeeze Report, Dec 14): search "PART 3 · DECISION PAGES".
   Part 4, Scenarios (Dec 14), is its own file: grove-scn.js. It reads this file through GroveHat._x (search "_x:{").
   Part 1: the Producer's Brief (rebuilt Dec 14 to the agreed mock, design/producer-brief/mock.html).
   Two tabs, Scenes first. A row opens a side panel on the right (under 900 px the panel takes the screen).
     Scenes     one row per scene: weight 1–5 (Essential · Major · Supporting · Minor · Optional, meaning on hover), why it
                matters, 1–3 must-land lines, changes agreed ahead (solid) and The Grove's suggestions from facts (dotted,
                Accept / Reject, both logged). Weight 4–5 with nothing agreed = amber. "Scenes by weight" summary + filter chips.
     Elements   one compact row per element: name · importance (Critical · Major · Supporting · Minor · Optional) · ONE home
                department · Essentials · Plan B mark. Groups by tier: To place (Undecided) · Fixed · Protect · Flex · Gives first;
                department sub-labels when a group has more than 6 rows. Lock strip, filters, Suggested tray (facts only).
                Panel tabs: Decide (every input that's hers) · Serves · Departments · Money · Reference (read only).
   Each thing has ONE home: requirements live on their element (a role's traits are its requirements), money tiers for
   accounts live only in the Cap Solver (its own marks: Fixed / Ask first), scene weights only on Scenes.
   Budget lines: an element links to the lines / sub-lines it depends on (found from Needs, cast, names; uncertain ones wait
   for a Pick). A line is HELD (direct cost) by the most specific element whose home department matches the line's account
   department; every other link is a related cost. The Cap Solver reads GroveHat.holds(): Protect held lines are skipped,
   Fixed never touched, Flex cut only after the account's other lines, Check-with lines tagged, and a protected element
   sharing an undivided line keeps the line above its known cost (or asks first).
   Record (area hat): phb {v:2, el:[E], sw:{sc:{w,why,land[≤3],ch[{id,k,det,rw,src,at}],sug{key:'acc'|'rej'}}}, scored:{at,dir},
     locks:{script,loc,sched}, sugNo:{trayKey:1}, log:[{at,t,why}], old (part 1 record, kept untouched after migrating)}
   E = {id,n,home,tier ''|Fixed|Protect|Flex|Gives first, imp 1–5|null, srv:{sc:[],day:[],el:[]}, srvNo:[], req:[{id,n,lv E|P|O,sg}],
     reqNo:[], pb:{k ''|2nd|less|none, v, why}, cw (a person's name), their, eth, hand:[dept], ln:[{a,id,sub}] linked by hand or
     picked, lnNo:[key], src (tray key), ck (cast key), lk (location key), nd:[need ids], pid, clc, at}
   Files attached on Reference: phf~<id> {el, n, m (mime), u (data URL), at}. Her own kinds of change: personal '_hat'.own. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const T=s=>String(s??'').replace(/\s+/g,' ').trim();
  const p2=n=>String(n).padStart(2,'0');
  const isoD=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
  const today=()=>isoD(new Date());
  const D0=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const dS=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',Object.assign({weekday:'short',month:'short',day:'numeric'},d.getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})):''};
  const atS=t=>new Date(t).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
  const safe=(f,d)=>{try{const v=f();return v===undefined?d:v}catch(x){return d}};
  const ON=()=>typeof PROD!=='undefined'&&!!PROD&&!!window.GroveBoard&&GroveBoard.tool()==='hat';
  const lvl=()=>{const h=H();return h?h.level('hat'):'n'};
  const canEdit=()=>['e','o'].includes(lvl());
  const doc=()=>(H()&&H().doc)||{};
  const title=()=>doc().title||(typeof PROD!=='undefined'&&PROD&&PROD.title)||'Untitled';
  const money=n=>'$'+(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:Number.isInteger(Math.round(n*100)/100)?0:2,maximumFractionDigits:2});
  let sure=null;
  function sureMark(){if(!sure||Date.now()-sure.at>=5000)return;const b=[...main.querySelectorAll('button[onclick]')].find(x=>x.getAttribute('onclick')===sure.k);if(b){b.textContent='Sure?';b.classList.add('sure')}}
  function conf(b){if(!b)return true;const k=b.getAttribute('onclick');if(sure&&sure.k===k&&Date.now()-sure.at<5000){sure=null;return true}sure={k,at:Date.now()};b.textContent='Sure?';b.classList.add('sure');setTimeout(()=>{if(sure&&sure.k===k&&Date.now()-sure.at>=5000){sure=null;if(ON())render()}},5200);return false}
  let soonT=0;const soon=()=>{clearTimeout(soonT);soonT=setTimeout(()=>{if(ON())render()},0)};

  // ---------- scales
  const WM={5:['Essential','The film doesn’t work without it.'],4:['Major','The film is clearly weaker without it.'],3:['Supporting','It matters, but could be reshaped or shortened.'],2:['Minor','Adds texture and could be trimmed hard.'],1:['Optional','Could go without the audience noticing.']};
  const IM={5:['Critical','Losing it breaks the film or the plan.'],4:['Major','Losing it is a real compromise.'],3:['Supporting','A weaker version still works.'],2:['Minor','A small loss.'],1:['Optional','Nice to have.']};
  const TIERS=[['Fixed','Never moves'],['Protect','Keep it as is'],['Flex','It can change within what it needs'],['Gives first','It goes first']];
  const GROUPS=[['','To place','Not decided yet'],['Fixed','Fixed','Never moves'],['Protect','Protect','Keep it as is'],['Flex','Flex','It can change within what it needs'],['Gives first','Gives first','It goes first']];
  const LV={E:'Essential',P:'Preferred',O:'Open'};
  const tcls=t=>t==='Gives first'?'gf':t==='Fixed'?'fx':t==='Protect'?'pr':t==='Flex'?'fl':'ud';
  const PDEPTS=()=>safe(()=>GrovePeople.DEPTS.slice(),null)||['PRODUCTION','ART DEPARTMENT','SET DRESSING','PROPS','CAMERA','ELECTRIC','GRIP','SOUND','VFX','CATERING & CRAFTY','WARDROBE','HAIR & MAKEUP','LOCATIONS','TRANSPORTATION','STUNTS','POST'];
  const DEPTS=()=>['STORY','CAST'].concat(PDEPTS().filter(d=>d!=='CAST'),['MUSIC','DISTRIBUTION']);
  const dOrd=d=>{const i=DEPTS().indexOf(d);return i<0?99:i};

  // ---------- record (and the move from part 1's model)
  const BLANK=()=>({v:2,el:[],sw:{},scored:null,locks:{},sugNo:{},log:[]});
  const OLDDEPT={'Cast':'CAST','Camera & Lighting':'CAMERA','Art':'ART DEPARTMENT','Wardrobe & Makeup':'WARDROBE','Locations':'LOCATIONS','Sound & Music':'SOUND','Post':'POST'};
  function migrate(r){const o=BLANK();o.sw=r.sw||{};o.scored=r.scored||null;o.locks=r.locks||{};o.log=r.log||[];
    o.old={core:r.core||[],kinds:r.kinds||[],roles:r.roles||{},dayreq:r.dayreq||{},acm:r.acm||{}};
    const req=(L,p)=>(L||[]).map((x,i)=>({id:x.id||p+'r'+i,n:x.n,lv:x.lv||'P'}));
    const pbOf=(bk,fb)=>bk&&bk.v?{k:'2nd',v:bk.v}:bk&&bk.acc?{k:'none',why:bk.why||''}:fb?{k:'less',v:fb}:{k:''};
    const dirName=dirFull();
    (r.core||[]).forEach((c,ci)=>{const L=c.links||{};const sc=new Set((L.sc||[]).map(String));
      (L.role||[]).forEach(k=>scKeys().forEach(s=>{if(((SCN()[s]||{}).cast||[]).map(String).includes(String(k)))sc.add(s)}));
      (L.loc||[]).forEach(l=>scKeys().forEach(s=>{if((SCN()[s]||{}).loc===l)sc.add(s)}));
      const cr=+c.cr||0,ad=+c.ad||0;const tier=cr<=2?'Gives first':ad<=2?'Protect':'Flex';
      const cw=c.own==='joint'?dirName:c.own==='theirs'?(T(c.ownW)||dirName):'';
      o.el.push({id:c.id||'mcore'+ci,n:c.n||'Untitled',home:OLDDEPT[c.dept]||'PRODUCTION',tier,imp:cr||null,srv:{sc:[...sc],day:[],el:[]},req:req(c.req,'mcore'+ci),
        pb:pbOf(c.bk,c.fb),cw,their:c.own==='theirs',eth:!!T(c.eth),ethN:T(c.eth)||undefined,ev:c.ev||undefined,at:0})});
    for(const k in r.roles||{}){const L=r.roles[k]||[];if(!L.length)continue;const bk=L.find(x=>x.bk);
      o.el.push({id:'mrole'+k,n:roleName(k),home:'CAST',tier:'',imp:null,ck:String(k),src:'cast:'+k,srv:{sc:scKeys().filter(s=>((SCN()[s]||{}).cast||[]).map(String).includes(String(k))),day:[],el:[]},req:req(L,'mrole'+k),pb:pbOf(bk&&bk.bk),cw:dirName,at:0})}
    for(const k in r.dayreq||{}){const L=r.dayreq[k]||[];if(!L.length)continue;const bk=L.find(x=>x.bk);
      o.el.push({id:'mday'+k,n:dayName(k),home:'PRODUCTION',tier:'',imp:null,srv:{sc:[],day:[String(k)],el:[]},req:req(L,'mday'+k),pb:pbOf(bk&&bk.bk),cw:'',at:0})}
    (r.kinds||[]).forEach((x,xi)=>{const t=['Fixed','Protect','Flex','Gives first'].includes(x.kind)?x.kind:'';
      o.el.push({id:x.id||'mkind'+xi,n:x.n,home:'PRODUCTION',tier:t,imp:null,srv:{sc:[],day:[],el:[]},req:[],pb:{k:''},cw:x.kind==='Ask first'?(personByName(x.who)||dirName):'',at:0})});
    return o}
  function norm(o){o.el=(o.el||[]).map(x=>Object.assign({srv:{},req:[],pb:{k:''},cw:'',tier:'',imp:null},x));
    o.el.forEach(x=>{x.srv=Object.assign({sc:[],day:[],el:[]},x.srv||{});x.srv.sc=x.srv.sc.map(String);x.srv.day=x.srv.day.map(String);x.pb=x.pb||{k:''};x.req=x.req||[]});
    o.sw=o.sw||{};o.locks=o.locks||{};o.sugNo=o.sugNo||{};o.log=o.log||[];return o}
  function rec(h){h=h||H();const r=h&&h.get('phb');const d=r&&r.d?clone(r.d):null;if(!d)return BLANK();return norm(d.v===2?Object.assign(BLANK(),d):migrate(d))}
  function put(o){const h=H();if(!h||!canEdit())return false;const r=h.put('phb',{t:'phb',ar:'hat',w:['hat'],d:o});holdsOut();return r}
  function mut(fn,quiet){if(!canEdit()){toast('You can view the Producer’s Brief, not change it');return}const o=rec();if(fn(o)===false)return;try{needSync(o)}catch(x){}try{placeSync(o)}catch(x){}put(o);needsOut();if(!quiet)soon()}
  const logIt=(o,t,why)=>{o.log=(o.log||[]);o.log.unshift({at:Date.now(),t,why:why||''});o.log=o.log.slice(0,400)};
  const elOf=(o,id)=>o.el.find(x=>x.id===id)||(o.elTo&&o.elTo[id]?o.el.find(x=>x.id===o.elTo[id]):undefined);

  // ---------- facts from the production
  const SCN=()=>typeof S!=='undefined'&&S?S:{};
  const scKeys=()=>{const ks=Object.keys(SCN());return typeof scCmp==='function'?ks.sort(scCmp):ks.sort((x,y)=>parseFloat(x)-parseFloat(y)||x.localeCompare(y))};
  const tc=s=>String(s).toLowerCase().replace(/(^|[\s(–-])([a-z])/g,(m,p,c)=>p+c.toUpperCase()).replace(/\b(A|An|The|Of|And|In|On|At|To)\b/g,(m,x,i)=>i?x.toLowerCase():x).replace(/’S\b|'S\b/g,m=>m.toLowerCase());
  const scSet=sc=>tc(T((SCN()[sc]||{}).set||''))||'Scene '+sc;
  const scSet2=sc=>scSet(sc).replace(/\s+–\s+/g,' · ');
  const BRD=()=>typeof BOARD!=='undefined'&&BOARD?dayBoard():{};
  const dayKeys=()=>{const D=typeof DAYS!=='undefined'&&DAYS?DAYS:{};return Object.keys(D).sort((x,y)=>((D[x]||{}).iso||'').localeCompare((D[y]||{}).iso||'')||parseFloat(x)-parseFloat(y))};
  const dayNum=k=>dayKeys().indexOf(String(k))+1;
  const dayName=k=>`Day ${dayNum(k)||k}`;
  function scDay(sc){const B=BRD();for(const d in B)if((B[d]||[]).some(r=>r&&r.t==='STRIP'&&String(r.sc)===String(sc)))return d;return null}
  const dayScs=d=>((BRD()[d]||[]).filter(r=>r&&r.t==='STRIP').map(r=>String(r.sc))).filter(sc=>SCN()[sc]);
  const castKeys=()=>typeof CAST!=='undefined'&&CAST?castKs():[];
  const roleName=k=>{const c=(typeof CAST!=='undefined'&&CAST&&CAST[k])||{};const n=T(c.ch||'');return n?n.charAt(0)+n.slice(1).toLowerCase().replace(/(\s)([a-z])/g,(m,s,x)=>s+x.toUpperCase()):'Role '+k};
  const castScs=k=>scKeys().filter(s=>((SCN()[s]||{}).cast||[]).map(String).includes(String(k)));
  const LOCS_=()=>typeof LOCS!=='undefined'&&LOCS?LOCS:{};
  const locScs=l=>scKeys().filter(s=>(SCN()[s]||{}).loc===l);
  const recs=re=>safe(()=>H().all().filter(r=>re.test(r.id)),[]);
  function crew(){return safe(()=>GrovePeople.crewRoles().map(x=>({id:x.p&&x.p.id||x.p,n:GrovePeople.nameOf(x.p)||'',t:String(x.r.title||'').trim(),d:String(x.r.dept||'').toUpperCase()})).filter(x=>x.n),[])}
  function crewWith(re){const c=crew().find(x=>re.test(x.t));return c?c.n:''}
  const dirFull=()=>crewWith(/^director$/i);
  const dpFull=()=>crewWith(/^(dp|director of photography|cinematographer)$/i);
  const firstName=n=>{const t=T(n);return t?t.split(' ')[0]:''};
  const dirN=()=>firstName(dirFull())||'the director';
  const dpN=()=>firstName(dpFull())||'the DP';
  const personByName=n=>{n=T(n).toLowerCase();if(!n)return '';const c=crew().find(x=>x.n.toLowerCase()===n||x.n.toLowerCase().split(' ')[0]===n||x.t.toLowerCase()===n);return c?c.n:''};
  const isNYU=()=>safe(()=>GroveShell.isNYU(H()),false);
  const nyuLevel=()=>safe(()=>window.GroveSpecial?GroveSpecial.prodLevel():0,0);
  const tagsOf=sc=>safe(()=>window.GroveSpecial?GroveSpecial.tagsOf(sc).map(t=>t.cat):[],[]).concat(((SCN()[sc]||{}).hz)||[]);
  function turns(sc){return safe(()=>Object.values(SEQ.shots||{}).some(x=>x&&String(x.sc)===String(sc)&&x.light&&(SEQ.key[x.light]||{}).turn),false)}
  const scriptOf=sc=>safe(()=>String(SCRIPTS[sc].text||''),'');
  function hasLines(sc){const t=scriptOf(sc);if(!t)return null;return blocks(t).some(b=>b.k==='d')}
  // a scene's script as blocks: h heading, a action, c character cue, p parenthetical, d dialogue
  function blocks(t){const out=[];const P=String(t).replace(/\r/g,'').split(/\n\s*\n/);P.forEach((p,i)=>{const L=p.split('\n').map(x=>x.trim()).filter(Boolean);if(!L.length)return;
      if(i===0&&/^(INT|EXT|I\/E|INT\/EXT)\b/i.test(L[0])){out.push({k:'h',t:L.join(' ')});return}
      const c=L[0].replace(/\s*\(.*?\)\s*/g,'');if(L.length>1&&c&&c.length<40&&c===c.toUpperCase()&&/[A-Z]/.test(c)&&!/^(INT|EXT|CUT|FADE|DISSOLVE)\b/.test(c)){out.push({k:'c',t:L[0],who:c.trim()});let rest=L.slice(1);if(/^\(.*\)$/.test(rest[0]||'')){out.push({k:'p',t:rest[0]});rest=rest.slice(1)}if(rest.length)out.push({k:'d',t:rest.join(' '),who:c.trim()});return}
      out.push({k:'a',t:L.join(' ')})});return out}
  const needs=()=>recs(/^nd~/).map(r=>Object.assign({id:r.id},r.d||{})).filter(x=>x.n);
  const needOf=id=>{const r=safe(()=>H().get(id),null);return r&&r.d?Object.assign({id},r.d):null};
  const nMoney=id=>safe(()=>H().sens(id)||{},{});
  const NDEPT={'Props':'PROPS','Set Dressing':'SET DRESSING','Wardrobe':'WARDROBE','Hair & Makeup':'HAIR & MAKEUP','Expendables':'ELECTRIC','Set Operations':'PRODUCTION','Craft Service & Catering':'CATERING & CRAFTY','Vehicles':'TRANSPORTATION','Camera':'CAMERA','Lighting':'ELECTRIC','Grip & Electric':'GRIP','Sound':'SOUND'};
  const NLAD={buy:['Needed','Sourced','Ordered','In hand','Kept'],rent:['Needed','Sourced','Booked','Picked up','Returned'],bar:['Needed','Sourced','Ordered','In hand','Returned'],borrow:['Needed','Asked','Confirmed','In hand','Given back'],owned:['Needed','Sourced','Ordered','In hand','Kept']};
  const ndScs=n=>scNums(n.sc).filter(s=>SCN()[s]);
  const cands=()=>recs(/^cand~/).map(r=>Object.assign({id:r.id},r.d||{}));
  const scouts=()=>recs(/^scand~/).map(r=>Object.assign({id:r.id},r.d||{}));
  const castcfg=()=>safe(()=>H().get('castcfg').d,{})||{};
  const ROUNDS=['Reached out','Audition','Callback','Offer','Confirmed'];
  const castNow=ck=>{const c=cands().find(x=>(x.roles||[]).includes('c:'+ck)&&((x.st||{})['c:'+ck]||{}).round===4&&!((x.st||{})['c:'+ck]||{}).out);return c||null};
  const castSecond=ck=>{const L=cands().filter(x=>(x.roles||[]).includes('c:'+ck)&&!((x.st||{})['c:'+ck]||{}).out);const c=L.find(x=>+((x.st||{})['c:'+ck]||{}).choice===2);return c||null};
  const clears=()=>recs(/^clc~/).map(r=>Object.assign({id:r.id},r.d||{}));
  const canMoney=()=>{const h=H();return !!(h&&window.GroveBB&&h.canSee('budget')&&h.sensLevel('money')!=='n')};

  // ---------- budget lines (read from Budget & Books; nothing typed twice)
  const BBready=()=>{if(!canMoney())return false;const C=safe(()=>GroveBB.chart(),{})||{};if(!Object.keys(C).length){if(!BBready._ld){BBready._ld=1;const fin=()=>{BBready._ld=2;soon()};safe(()=>GroveBB.load?GroveBB.load().then(fin,fin):fin())}return false}return true};
  const CATDEPT={'1100':'STORY','1200':'STORY','1300':'STORY','1400':'PRODUCTION','1500':'PRODUCTION','1600':'CAST','1700':'PRODUCTION','2100':'PRODUCTION','2200':'ART DEPARTMENT','2300':'ART DEPARTMENT','2400':'SET DRESSING','2500':'PROPS','2600':'CAMERA','2700':'ELECTRIC','2800':'GRIP','2900':'SOUND','3000':'VFX','3100':'VFX','3200':'PRODUCTION','3300':'WARDROBE','3400':'HAIR & MAKEUP','3500':'LOCATIONS','3600':'TRANSPORTATION','3700':'CAMERA','3800':'LOCATIONS','3900':'CAST','4000':'CAMERA','4100':'CAMERA','4200':'PRODUCTION','5100':'POST','5200':'POST','5300':'POST','5400':'MUSIC','5500':'POST','5600':'POST','5700':'POST','5800':'POST','5900':'POST','6100':'PRODUCTION','6200':'PRODUCTION','6300':'DISTRIBUTION','6400':'PRODUCTION'};
  const ACCDEPT={'3207':'CATERING & CRAFTY','3506':'CATERING & CRAFTY'};
  const acctDept=a=>ACCDEPT[a]||CATDEPT[String(Math.floor(+a/100)*100)]||'PRODUCTION';
  const catName=a=>safe(()=>(GroveBB.chart()[String(Math.floor(+a/100)*100)]||{}).name,'')||'';
  const accName=a=>safe(()=>GroveBB.acctOf(a).name,'')||a;
  // an account always reads with its department (her rule, Dec 14)
  const acctFull=a=>{const c=T(catName(a)),n=T(accName(a));if(!c)return n;const cw=c.toLowerCase().split(/[\s&,/-]+/).filter(w=>w.length>3);return cw.some(w=>n.toLowerCase().includes(w))?n:`${c} · ${n}`};
  // a budget not yet opened since the Koster chart (Dec 8) still carries old codes: read them as Budget & Books will
  const kCode=a=>safe(()=>GroveBB.BB().kv===2?String(a):String(GroveBB.K(a)),String(a));
  function allLines(){if(!BBready())return [];const L=safe(()=>GroveBB.LN().A,{})||{};const out=[];
    for(const ac0 in L){const R=L[ac0]||[];const ac=kCode(ac0);for(const r of R){if(r.k!=='line')continue;const per=r.pr?R.find(z=>z.id===r.pr):null;
      out.push({key:r.id,a:ac,id:r.id,d:T(r.d),per:per?T(per.d):'',r,nd:r.nd||null,hasSub:!!(r.sub&&r.sub.length)});
      for(const z of r.sub||[])out.push({key:r.id+'~'+z.id,a:ac,id:r.id,sub:z.id,d:T(z.d),pd:T(r.d),per:per?T(per.d):'',r:z,nd:z.nd||null})}}return out}
  function lineAmt(l){const g=safe(()=>GroveBB.G(),{})||{};const X=safe(()=>GroveBB.calc(),null);
    if(!l.sub){const z=X&&X.rows[l.id];if(z)return {t:z.def?z.s:z.t,def:!!z.def,unp:!!z.unp,allow:l.r.u==='Allow'||!!l.hasSub&&(l.r.sub||[]).some(q=>q.u==='Allow')};return {t:0,unp:true}}
    // HB47: Budget & Books prices a sub-line; nothing here works it out again
    const z=l.r,row=(X&&X.rows[l.id])||{};const t=row.no?0:safe(()=>GroveBB.subAmt(z,g),null);
    if(t==null)return {t:0,unp:true,allow:z.u==='Allow'};return {t,def:!!row.def,allow:z.u==='Allow'}}
  const lineLabel=l=>l.sub?`${l.pd} › ${l.d||'Item'}`:(l.d&&!/^(shoot|prep|wrap)$/i.test(l.d)?l.d:(l.per?`${l.per} · ${l.d}`:l.d||'Line'));
  const words=s=>T(String(s).replace(/\(.*?\)/g,'')).toLowerCase();
  // the lines an element depends on: [{key,how,line,cand}] (cand = a choice waiting for her pick)
  function links(x,LS){LS=LS||allLines();if(!LS.length)return [];const out=[];const seen=new Set();const no=new Set(x.lnNo||[]);
    const add=(l,how)=>{if(!l||seen.has(l.key)||no.has(l.key))return;seen.add(l.key);out.push({key:l.key,how,line:l})};
    (x.ln||[]).forEach(k=>{const key=k.sub?k.id+'~'+k.sub:k.id;const l=LS.find(z=>z.key===key);if(l)add(l,k.pick?'pick':'hand');else if(!no.has(key)){seen.add(key);out.push({key,how:'gone',line:{key,a:k.a,id:k.id,sub:k.sub,d:k.d||'Line',r:{}}})}});
    (x.nd||[]).forEach(id=>LS.filter(l=>l.nd===id).forEach(l=>add(l,'nd')));
    if(x.ck){const c=(typeof CAST!=='undefined'&&CAST[x.ck])||{};const A_=typeof actorOf==='function'?actorOf(x.ck):c.actor;const nm=[T(A_),T(c.ch)].filter(Boolean).map(s=>s.toLowerCase());
      LS.filter(l=>l.per&&nm.some(n=>l.per.toLowerCase().includes(n))).forEach(l=>add(l,'person'));
      const act=T(A_).toLowerCase();if(act)LS.filter(l=>!l.per&&l.d.toLowerCase().includes(act)).forEach(l=>add(l,'name'))}
    if(x.pid){const nm=T(x.n.split('·').pop()).toLowerCase();if(nm.length>3)LS.filter(l=>l.per&&l.per.toLowerCase().includes(nm)).forEach(l=>add(l,'person'))}
    if(x.lk){const k=String(x.lk).toLowerCase();LS.filter(l=>l.d.toLowerCase().startsWith(k)).forEach(l=>add(l,'loc'))}
    if(!x.ck&&!x.pid&&!x.lk){const w=words(x.n);if(w.length>=4){const hit=LS.filter(l=>!seen.has(l.key)&&!no.has(l.key)&&l.d&&(words(l.d)===w||words(l.d).includes(w)||(words(l.d).length>=5&&w.includes(words(l.d))&&!/^(shoot|prep|wrap|gas|allowance)$/i.test(l.d))));
      const exact=hit.filter(l=>words(l.d)===w);
      if(exact.length===1)add(exact[0],'name');else if(hit.length===1)add(hit[0],'name');else if(hit.length>1){const P0=x.lnPick||{};const pk=P0[w]||Object.values(P0).find(v=>hit.some(l=>l.key===v));const ch=pk&&hit.find(l=>l.key===pk);if(ch)add(ch,'pick');else{const k='?'+w;if(!no.has(k))out.push({key:k,how:'uns',cand:hit})}}}}
    return out}
  // who holds each line: the most specific element whose home department matches the line's account department
  let HOLD=null,HOLDat=0;
  function holdsOf(o){const LS=allLines();const M={};const L={};
    for(const x of o.el){L[x.id]=links(x,LS);for(const k of L[x.id]){if(k.how==='uns'||k.how==='gone')continue;if(acctDept(k.line.a)!==x.home)continue;
      const sc=(k.line.sub?3:0)+({nd:2,person:2,hand:2,pick:2,loc:1,name:1}[k.how]||0);const cur=M[k.key];
      if(!cur||sc>cur.sc||(sc===cur.sc&&L[x.id].length<L[cur.el].length))M[k.key]={el:x.id,sc}}}
    return {M,L}}
  function holds(){const o=rec();const now=Date.now();if(HOLD&&now-HOLDat<400)return HOLD;HOLD=holdsOf(o);HOLD.o=o;HOLDat=now;return HOLD}
  let hoT=0;function holdsOut(){clearTimeout(hoT);hoT=setTimeout(()=>safe(()=>{const h=H();if(!h||!canEdit()||!h.sensCan('money','e')||!(h._sensIn||{}).money||!BBready())return;const d={h:GroveHat.holds()};if(JSON.stringify(h.sens('phold')||null)!==JSON.stringify(d))h.quiet(()=>h.sensPut('phold','money',d))}),900)}
  const known=x=>{let s=0,any=false;(x.nd||[]).forEach(id=>{const v=safe(()=>GroveBB.num(nMoney(id).est),null);if(v!=null){s+=v;any=true}});return any?s:null};
  // HB40 (hers, Dec 27): a line linked by hand is shared only when it's an allowance, or another element or a Need is on it too.
  // Otherwise it's that element's own line, whatever it's called
  const isShared=(x,k)=>{if((k.how!=='hand'&&k.how!=='pick')||k.line.sub||k.line.hasSub||words(k.line.d).includes(words(x.n))||(x.nd||[]).includes(k.line.nd))return false;
    if((k.line.r||{}).u==='Allow'||k.line.nd)return true;const L=holds().L;return Object.keys(L).some(id=>id!==x.id&&L[id].some(z=>z.key===k.key&&z.how!=='uns'&&z.how!=='gone'))};

  // ---------- the kinds of change (fixed set, grouped by category)
  const CATS=['Story and words','People','Coverage','Place','Time and light','Action, props and hazards','Sound and music'];
  const KINDS=[
    ['trim','Trim lines or action',0,'d'],['cut','Cut the scene',0,'d'],['combine','Combine two scenes',0,'d'],['fold','Fold a cut scene’s beat into another',0,'d'],['after','Show the aftermath',0,'d'],['call','Make it a call',0,'d'],['fewdays','Fewer story days',0,'d'],['vo','Play it as VO',0,'d',1],
    ['merge','Merge or drop a minor character',1,'d'],['fewer','Fewer people in the scene',1,'d'],['crowd','Thin the crowd',1,'m'],['older','Older actor for a child’s role',1,'d'],['animal','Animal off screen',1,'d'],
    ['setups','Fewer setups',2,'p'],['cheat','Cheat the reverse',2,'p'],['oneside','Shoot one side first',2,'p'],['double','Swap for a double on the risky beat',2,'p'],['pickup','Send part to a pickup',2,'p'],
    ['restage','Re-stage',3,'m'],['lss','Re-stage to Limited Size & Scope',3,'m'],['inside','Bring it inside',3,'m'],['corner','Shrink the set to its corner',3,'m'],['useset','Use a set we already have',3,'m'],
    ['tod','Shift time of day',4,'d'],['avail','Play it in available light',4,'p'],
    ['hear','Hear it, don’t show it',5,'d'],['offscr','Move action off screen',5,'d'],['lower','Lower the NYU level',5,'m'],['park','Park the car',5,'m'],['docked','Keep the boat docked',5,'m'],['prop','Swap a prop',5,'m'],
    ['music','Music in post, not on set',6,'m']].map(([k,n,c,by,hand])=>({k,n,cat:CATS[c],by,hand:!!hand}));
  const own=()=>safe(()=>(GroveData.getPersonal('_hat').own||[]).filter(x=>x&&x.n),[]);
  const kindOf=k=>KINDS.find(x=>x.k===k)||own().find(x=>x.k===k)||{k,n:k,cat:CATS[0]};
  // The Grove's suggestions for a scene, from facts it already has (never MOS; VO never suggested)
  function suggest(sc,o){const s=SCN()[sc]||{};const w=+((o.sw[sc]||{}).w)||0;const out=[];const tg=tagsOf(sc);const cast=(s.cast||[]).length;
    const add=(k,det,why)=>out.push({key:k+':'+sc,k,det,why});
    if(w&&w<=2)add('cut','','Weight '+w);
    if(cast===1&&hasLines(sc)===false)add('setups','a oner','One actor, no lines');
    if(cast===2&&turns(sc))add('cheat','both singles from one side','Two actors, one lighting turnaround');
    // HB43: the triggers agreed for step 2, read from what the tools hold now
    if(cast>=2&&trig('turn',sc,s,tg,w))add('oneside','',`${dayName(scDay(sc))} runs over ${hmS(maxDay())} and turns the lighting around`);
    if(trApart(s))add('oneside','','Its actors are never free the same day'),add('call','','Its actors are never free the same day');
    if(cast>1&&trig('onecast',sc,s,tg,w))add('fewer','','An actor is called for this scene only');
    if(rainOn(sc,s))add('inside','',`Rain forecast on ${dayName(scDay(sc))}`);
    if(trPower(sc))add('avail','','More power than its source');
    if(trSdays(s))add('fewdays','','Its cast plays 4 or more story days');
    {const m=musicOpen(sc);if(m)add('music','',`${m} isn’t cleared`)}
    if(tg.includes('stunts'))add('after','','Stunt tag'),add('double','','Stunt tag');
    if(tg.includes('weapons')||tg.includes('fire'))add('hear','',tg.includes('weapons')?'Weapon tag':'Fire tag');
    if(tg.includes('vehicles'))add('park','','Moving vehicle tag');
    if(tg.includes('water'))add('docked','','Water tag');
    if(tg.includes('animals'))add('animal','','Animal tag');
    // HB42: NYU's list has no minors category; People and Casting know who is a child
    {const kid=kidIn(sc,s);if(tg.includes('minors')||kid)add('older','',kid?`${kid} is a minor`:'Minor tag')}
    if(isNYU()&&safe(()=>GroveSpecial.scLevel(sc),0)>=2)add('lower','',`NYU Level ${GroveSpecial.scLevel(sc)}`);
    const bg=Math.max(+s.bg||0,parseInt(String((s.d||{})['Background']||(s.d||{})['Extras']||'').match(/\d+/)||0,10));if(bg>=4)add('crowd','',`${bg} background`),add('corner','',`${bg} background`);
    if(s.loc&&scKeys().filter(k=>(SCN()[k]||{}).loc===s.loc).length===1)add('useset','','Only scene at its location');
    own().filter(K=>K.when&&K.when!=='never').forEach(K=>{if(trig(K.when,sc,s,tg,w))add(K.k,'',K.n+' · yours')});
    const SW=o.sw[sc]||{};const had=new Set((SW.ch||[]).map(c=>c.k));return out.filter((x,i)=>!(SW.sug||{})[x.key]&&!had.has(x.k)&&out.findIndex(z=>z.key===x.key)===i)}
  // a child in the scene: a role marked under 18 in People (or its confirmed actor in Casting), or a background role marked as one
  function kidIn(sc,s){for(const c of s.cast||[]){const p=safe(()=>GrovePeople.castPP(c),null);if((p&&p.minor)||(castNow(c)||{}).minor)return roleName(c)}
    const ks=safe(()=>GroveCast.bgConfirmed(),[])||[];const d=scDay(sc);const b=bgOf(s)>0?ks.find(k=>k.minor&&(!(k.days||[]).length||(k.days||[]).map(String).includes(String(d)))):null;return b?b.name||b.role||'Background':''}
  // rain on an exterior scene's day: the typed weather, else the forecast (as an option that moves a scene reads it)
  const RAINY=t=>/\b(rain|thunderstorms?|snow)\b/i.test(t)&&!/slight chance/i.test(t);
  function rainOn(sc,s){const d=scDay(sc);if(!d||!/EXT/.test(s.ie||'')||!window.GroveWeather)return false;return safe(()=>{const r=H().get('cs~'+d);const L=(dayE().L||{})[d]||{};return RAINY(T((GroveWeather.eff(d,(r&&r.d)||{},L.call,L.wrap)||{}).weather))},false)}
  // a piece of music in the scene that isn't cleared
  function musicOpen(sc){return safe(()=>{const c=H().all('clc').map(r=>Object.assign({id:r.id},r.d)).find(c=>c.kind==='Music'&&!c.nn&&GroveClear._k.cst(c)!==3&&GroveClear._k.cScenes(c).map(String).includes(String(sc)));return c?c.n||'Its music':''},'')}
  const TRIG=[['stunt','Stunt, fight or special-scene tag'],['turn','Turnaround over 12 hours'],['onecast','One actor called for one scene'],['bg','Background in the scene'],['oneloc','Location used for one scene'],['weather','Exterior scene'],['power','Power over a circuit or generator'],['apart','Its actors are never free the same day'],['sdays','Its cast plays 4 or more story days'],['risk','Driving, water, minor or animal tag'],['level','The scene raises the NYU level'],['music','Source music in the scene'],['low','Weight 1 or 2']];
  // A(6–7) (Dec 15): the triggers part 1 left for later
  // power: a Light ID on the scene draws more than the source its fixtures are on (the Lighting Plan's power panel), or than the
  // scouted power at its location
  // a scouted place's sources: its rooms' circuits in Shot Plot and what was typed here, each once
  const pwrOf=c=>c?safe(()=>GroveRooms.power(c),c.pwr)||[]:[];
  function trPower(sc){const K=safe(()=>SEQ.key,{})||{};const PW=safe(()=>SEQ.pwr,{})||{};const LIB=safe(()=>SEQ.lib.fix,{})||{};const ids=[...new Set(Object.values(safe(()=>SEQ.shots,{})||{}).filter(x=>x&&String(x.sc)===String(sc)&&x.light).map(x=>x.light))];if(!ids.length)return false;
    const W=f=>(+f.w||+LIB[f.n]||+((String(f.n).match(/(\d+)\s*W\b/i)||[])[1])||0)*(+f.q||1);
    return ids.some(L=>{const use={};let all=0;((K[L]||{}).rows||[]).forEach(r=>(r.fix||[]).forEach(f=>{if(f.bat)return;const w=W(f);all+=w;if(r.pwr)use[r.pwr]=(use[r.pwr]||0)+w}));if(Object.keys(use).some(pid=>{const s=PW[pid];const cap=s?(+s.a||0)*(+s.v||120):0;return cap&&use[pid]>cap}))return true;
      const loc=(SCN()[sc]||{}).loc;const c=loc?scouts().find(z=>z.loc===loc&&z.stage==='Locked'):null;const cap=pwrOf(c).reduce((t,p)=>t+(+p.a||0)*(+p.v||120),0);return cap>0&&all>cap})}
  // two or more of its actors, each marked in Casting, with no shoot day when all of them are free
  function trApart(s){const C=(s.cast||[]).map(c=>castNow(c)).filter(x=>x&&x.days&&Object.keys(x.days).length);if(C.length<2)return false;return !dayKeys().some(d=>C.every(x=>x.days[d]==='free'))}
  // its cast plays 4 or more story days across the script (each a wardrobe and continuity change)
  function trSdays(s){const cs=new Set((s.cast||[]).map(String));if(!cs.size)return false;const sd=new Set(scKeys().map(k=>SCN()[k]||{}).filter(z=>(z.cast||[]).some(c=>cs.has(String(c)))&&T(z.story)).map(z=>T(z.story).toUpperCase()));return sd.size>=4}
  function trig(k,sc,s,tg,w){if(k==='stunt')return tg.includes('stunts');if(k==='bg')return /\d/.test(String((s.d||{})['Background']||''))||+s.bg>0;if(k==='oneloc')return !!s.loc&&scKeys().filter(x=>(SCN()[x]||{}).loc===s.loc).length===1;
    if(k==='risk')return ['vehicles','water','minors','animals'].some(x=>tg.includes(x))||!!kidIn(sc,s);if(k==='level')return isNYU()&&safe(()=>GroveSpecial.scLevel(sc),0)>=2;if(k==='low')return w>0&&w<=2;if(k==='weather')return /EXT/.test(s.ie||'');
    if(k==='power')return trPower(sc);if(k==='apart')return trApart(s);if(k==='sdays')return trSdays(s);
    if(k==='turn'){const d=scDay(sc);if(!d||!turns(sc))return false;const T_=safe(()=>GroveCall.dayT(d),null);return !!T_&&T_.release!=null&&T_.call!=null&&T_.release-T_.call>maxDay()}if(k==='onecast')return (s.cast||[]).some(c=>scKeys().filter(x=>((SCN()[x]||{}).cast||[]).map(String).includes(String(c))).length===1);if(k==='music')return /music|song|radio/i.test(JSON.stringify(s.d||{})+scriptOf(sc));return false}

  // ---------- elements: importance, gaps, what it serves, departments, status
  let WOVR=null;// A(2): a weight being tried before it's agreed (which decisions would flip)
  const scW=(o,sc)=>WOVR&&String(WOVR.sc)===String(sc)?WOVR.w:+((o.sw[sc]||{}).w)||0;
  const dayW=(o,d)=>Math.max(0,...dayScs(d).map(sc=>scW(o,sc)));
  function sugImp(o,x,seen){seen=seen||{};if(seen[x.id])return null;seen[x.id]=1;let best=null,from='';const s=x.srv||{};
    (s.sc||[]).forEach(sc=>{const w=scW(o,sc);if(w&&(best==null||w>best)){best=w;from=`Sc ${sc} · weight ${w}`}});
    (s.day||[]).forEach(d=>{const w=dayW(o,d);if(w&&(best==null||w>best)){const sc=dayScs(d).find(k=>scW(o,k)===w);best=w;from=`${dayName(d)} · sc ${sc} is weight ${w}`}});
    (s.el||[]).forEach(id=>{const y=elOf(o,id);if(!y)return;const w=impOf(o,y,seen);if(w!=null&&(best==null||w>best)){best=w;from=y.n}});
    return best==null?null:{w:best,from}}
  function impOf(o,x,seen){if(x.imp!=null)return +x.imp;const s=sugImp(o,x,seen);return s?s.w:null}
  const essN=x=>rqRows(x).filter(r=>r.lv==='E').length;
  const gap=x=>(x.tier==='Protect'||essN(x)>0)&&!(x.pb||{}).k;
  const srvKeys=x=>[...(x.srv.sc||[]).map(s=>'sc:'+s),...(x.srv.day||[]).map(d=>'day:'+d),...(x.srv.el||[]).map(i=>'el:'+i)];
  const keyWord=x=>{const w=words(x.n).split(/[\s·]+/).filter(z=>z.length>3&&!/^(the|with|from|scene|shoot|days?)$/.test(z));return w.length?w[w.length-1].replace(/[’']s$/,'').replace(/[^a-z]/g,''):''};
  // what it serves: suggestions from facts (the Board, the script, Scouting, Casting, Needs, the Scenes tab, other elements)
  function srvSug(o,x){if(x.tier==='Fixed')return [];const have=new Set(srvKeys(x));const no=new Set(x.srvNo||[]);const out=[];
    const add=(k,t,why)=>{if(have.has(k)||no.has(k)||out.some(z=>z[0]===k))return;out.push([k,t,why])};
    const addSc=(sc,why)=>{if(SCN()[sc])add('sc:'+sc,`Sc ${sc} · ${scSet2(sc)}`,why)};
    if(x.ck)castScs(x.ck).forEach(sc=>addSc(sc,`From the Schedule · ${roleName(x.ck)} is in it`));
    if(x.lk)locScs(x.lk).forEach(sc=>addSc(sc,`From Locations · sc ${sc} is set there`));
    (x.nd||[]).forEach(id=>{const n=needOf(id);if(n)ndScs(n).forEach(sc=>addSc(sc,`From Needs · ${n.n}`))});
    if(x.srv.day.length&&x.srv.day.length<=2)x.srv.day.forEach(d=>dayScs(d).forEach(sc=>addSc(sc,`From the Board · shoots ${dayName(d)}`)));
    const w=keyWord(x);if(w.length>3&&!x.ck&&!x.lk){const re=new RegExp('\\b'+w+'s?\\b','i');scKeys().forEach(sc=>{const s=SCN()[sc]||{};const SW=o.sw[sc]||{};
      if(re.test(scriptOf(sc))||re.test(s.syn||''))addSc(sc,`From the script · sc ${sc} names it`);
      else if((SW.land||[]).some(l=>re.test(l)))addSc(sc,`From the Scenes tab · a must-land line in sc ${sc} names it`);
      else if(Object.values(s.d||{}).some(v=>re.test(String(v))))addSc(sc,`From the sc ${sc} breakdown`)})}
    o.el.forEach(y=>{if(y.id===x.id)return;const yn=T(y.n);if(yn.length>2&&(new RegExp('^'+yn.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(’s|\'s| ·)','i')).test(x.n))add('el:'+y.id,y.n,`From its name · part of ${y.n}`)});
    return out}
  // the departments it touches, from its links (never shown as tags on the row)
  function touches(o,x){const m=new Map();const put=(d,w)=>{if(d&&d!==x.home&&!m.has(d))m.set(d,w)};
    const hk=holds();(hk.L[x.id]||[]).forEach(k=>{if(k.how!=='uns'&&k.how!=='gone')put(acctDept(k.line.a),'Budget line · '+acctFull(k.line.a))});
    (x.nd||[]).forEach(id=>{const n=needOf(id);if(n)put(NDEPT[n.dept],'Needs · '+n.n)});
    const nm=x.ck?roleName(x.ck).toLowerCase():'';if(nm)needs().forEach(n=>{if(T(n.n).toLowerCase().startsWith(nm+' ·')||T(n.n).toLowerCase().startsWith(nm+'’s'))put(NDEPT[n.dept],'Needs · '+n.n)});
    if(x.ck){put('WARDROBE','Wardrobe for '+roleName(x.ck));put('HAIR & MAKEUP','Hair and makeup for '+roleName(x.ck))}
    if(x.lk){if(safe(()=>scouts().some(s=>s.loc===x.lk&&pwrOf(s).length),false))put('ELECTRIC','Scouted power');put('TRANSPORTATION','Travel plan')}
    if(x.srv.day.length){put('TRANSPORTATION','Travel plan · '+x.srv.day.map(dayName).join(', '));put('CATERING & CRAFTY','Meals · '+x.srv.day.map(dayName).join(', '))}
    const w=keyWord(x);if(w.length>3&&!x.ck&&!x.lk)(x.srv.sc||[]).forEach(sc=>{const d=(SCN()[sc]||{}).d||{};const re=new RegExp('\\b'+w+'s?\\b','i');const BKD={'Props':'PROPS','Wardrobe':'WARDROBE','Set dressing':'SET DRESSING','Makeup & hair':'HAIR & MAKEUP','Vehicles':'TRANSPORTATION','Stunts':'STUNTS','Special effects':'VFX','Sound':'SOUND','Music':'MUSIC','Animals':'PRODUCTION','Light / weather':'ELECTRIC'};for(const k in d)if(re.test(String(d[k])))put(BKD[k],`Sc ${sc} breakdown · ${k}`)});
    (x.hand||[]).forEach(d=>put(d,'Added by you'));
    return [...m.entries()]}
  // its status in its home department, read only
  function status(x){if(x.ck){const c=castNow(x.ck);if(c)return ['Booked',`Casting · ${c.name}`];const L=cands().filter(z=>(z.roles||[]).includes('c:'+x.ck));if(L.length){const r=Math.max(...L.map(z=>+((z.st||{})['c:'+x.ck]||{}).round||0));return [ROUNDS[r]||'Open','Casting · '+L.length+' being met']}return null}
    if(x.lk){const l=LOCS_()[x.lk]||{};const s=scouts().find(z=>z.loc===x.lk&&z.stage==='Locked')||scouts().find(z=>z.stage==='Locked'&&T(z.name).toLowerCase().includes(String(x.lk).toLowerCase()));return l.stage||s?[l.stage||'Locked',`Locations · ${s?s.name:x.lk}`]:null}
    if((x.nd||[]).length){const n=needOf(x.nd[0]);if(n){const st=(NLAD[n.src]||NLAD.buy)[(+n.st||1)-1]||'Needed';return [st,`Needs · ${n.n}`]}}
    if(x.clc){const c=clears().find(z=>z.id===x.clc);if(c)return [c.plan||'Listed','Clearances · '+c.n]}
    if(x.pid){const c=crew().find(z=>z.id===x.pid);if(c)return ['On the crew',`People · ${c.t}`]}
    return null}
  /* PL16: a role's age range and special requirements live in the Casting breakdown only. A copy accepted here before Dec 27 goes when it still
     reads as the Breakdown does; one reworded here is a requirement of its own */
  function castCopies(o){let ch=false;for(const x of o.el){if(!(x.req||[]).some(r=>/^cast:/.test(r.sg||'')))continue;const R=(castcfg().roles||{})['c:'+x.ck]||{};const same=new Set([words('Age '+T(R.age))].concat(String(R.req||'').split(/(?<=[.;])\s+/).map(T).filter(Boolean).map(s=>words(s.replace(/\.$/,'')))));
      x.req=x.req.filter(r=>!/^cast:/.test(r.sg||'')||!same.has(words(r.n)));x.req.forEach(r=>{if(/^cast:/.test(r.sg||''))delete r.sg});ch=true}return ch}
  // suggested requirements (dotted until accepted), from facts only
  // HB51: each says the level Accept gives it (a real-light scene and a set's need from Script Desk are Essential, a note is Preferred until she sets it)
  function reqSug(x,o){const out=[];const no=new Set(x.reqNo||[]);const have=new Set((x.req||[]).map(r=>r.sg).filter(Boolean));const add=(k,n,why)=>{if(!no.has(k)&&!have.has(k))out.push({k,n,why,lv:'E'})};
    if(x.lk||x.srv.sc.length&&x.home==='LOCATIONS')(x.srv.sc||[]).forEach(sc=>{const s=SCN()[sc]||{};const dn=String(s.dn||'').toUpperCase();if(/DUSK|DAWN|MAGIC|SUNSET|SUNRISE/.test(dn)){const d=scDay(sc);add('light:'+sc,`Sc ${sc} ${dn.toLowerCase()} light${d?', '+dayName(d):''}`,'From the Board · real light')}});
    if(x.home==='LOCATIONS')sdOffers(o||rec(),x).forEach(f=>out.push(Object.assign({lv:'E'},f)));
    noteSug(x).forEach(f=>{if(!no.has(f.k)&&!have.has(f.k)&&!(x.req||[]).some(r=>words(r.n)===words(f.n)&&!noteOn(r,f)))out.push(f)});
    return out}
  /* IM13 (hers, Dec 27): an item's note, and its note in one scene, offered as a requirement. The words it was taken from are in its key, so new words are
     offered once more: Accept puts them in the requirement's place at the level it has, Reject keeps what's there. Nothing changes by itself.
     Read from EL[id].notes and S[scene].eld[id].n, never notesN (Script Desk's, waiting for her answer) */
  const hashS=t=>{let z=5381;for(const c of String(t))z=(z*33^c.codePointAt(0))>>>0;return z.toString(36)};
  const noteOn=(r,f)=>!!f.b&&String(r.sg||'').startsWith(f.b+':');
  function noteSug(x){const EL_=typeof EL==='object'&&EL?EL:{};const ids=new Set((x.nd||[]).map(i=>(needOf(i)||{}).el).filter(i=>i&&EL_[i]));const w=words(x.n);if(!x.ck&&!x.pid&&!x.lk&&w)Object.keys(EL_).forEach(i=>{if(words(EL_[i].name)===w)ids.add(i)});
    const out=[];const add=(b,n,why)=>{n=T(String(n||'').replace(/\s+/g,' '));if(n)out.push({k:b+':'+hashS(n),b,n,why,lv:'P'})};
    ids.forEach(i=>{add('note:el~'+i,EL_[i].notes,`${EL_[i].name} · its note`);(safe(()=>elScenes(i),[])||[]).map(String).forEach(sc=>{const t=(((SCN()[sc]||{}).eld||{})[i]||{}).n;if(T(t))add('note:sc~'+sc+'~'+i,`Sc ${sc} · ${t}`,`${EL_[i].name} · its note in sc ${sc}`)})});return out}

  // =====================================================================================================================
  // SCRIPT DESK'S LOCATION NEEDS (Dec 14, agreed 5:41 – 5:43 PM). One list, two tools.
  // Script Desk sends each set's needs in its copy (`sdsrc`.d.o.needs = [{set, L:[{id,x,q,sc,ed,gEd}]}], needsGone = ids removed there).
  // Here a need is a requirement on the set's location element: offered dotted, Essential on Accept, the level hers to change.
  //   req {id:'sd_<need id>', n, lv, sg:'sd:<need id>', set:<SET>, ed?: reworded / added here at (waiting for Script Desk), gn?: made here, not in Script Desk yet}
  // A set with needs and no location element in the Brief gets one made (To place, home LOCATIONS, serving that set's scenes; src 'set:<SET>').
  // A requirement typed here on a set's element goes to Script Desk the same way (needsOut → g_<script id> {n:[{set,id,x,ed}], nx:[ids removed here]};
  // Script Desk takes it in with the same ids, see linkPull there). Removing in either tool removes in both. Fit answers hang on the
  // requirement's id, so a reworded requirement keeps them.
  // =====================================================================================================================
  const setK=v=>String(v||'').toUpperCase().trim();
  // Script Desk's stable id for a set (needs[].sk, Dec 21): the element a set's needs live on keeps it (x.sk), so the needs stay with it
  // whatever the set is called
  const sdCopy=()=>{const r=safe(()=>H().get('sdsrc'),null);const d=r&&r.d;return d&&d.id&&d.id!=='fd'&&d.o&&Array.isArray(d.o.needs)?d:null};
  function sdSets(){const d=sdCopy();if(!d)return null;const by={};
    scKeys().forEach(sc=>{const s=SCN()[sc]||{};if(s.src!=='sd'||s.cut)return;const k=setK(s.set);if(!k)return;(by[k]=by[k]||{k,set:s.set,scs:[],L:[]}).scs.push(String(sc))});
    const all=new Map();(d.o.needs||[]).forEach(n=>{const k=setK(n&&n.set);const L=((n&&n.L)||[]).filter(z=>z&&z.id&&T(z.x)).map(z=>({id:String(z.id),x:T(z.x),ed:+z.ed||0,gEd:+z.gEd||0,sc:z.sc,q:z.q||''}));L.forEach(z=>all.set(z.id,[k,z]));if(by[k]){by[k].L=L;if(n.sk)by[k].sk=String(n.sk)}});
    return {id:d.id,sets:Object.values(by),all,gone:new Set(d.o.needsGone||[])}}
  // the one element a set's needs live on: the one made for the set, else the one already carrying them, else the location element serving most of its scenes
  function setOwner(o,st){const cov=x=>{const A=new Set([...(x.srv.sc||[]),...(x.lk?locScs(x.lk):[])].map(String));return st.scs.filter(sc=>A.has(sc)).length};
    return st.sk&&o.el.find(x=>(x.sk||[]).includes(st.sk))||o.el.find(x=>x.src==='set:'+st.k)||o.el.find(x=>x.home==='LOCATIONS'&&(x.pl||[]).includes(st.k))||o.el.find(x=>x.home==='LOCATIONS'&&(x.req||[]).some(r=>r.set===st.k&&/^sd:/.test(r.sg||'')))||o.el.filter(x=>x.home==='LOCATIONS'&&cov(x)>0).sort((p,q)=>cov(q)-cov(p))[0]||null}
  const sdGoneIds=o=>new Set((o.sdX||[]).map(z=>z.id));
  // needs not yet accepted or removed, for the element they belong on
  function sdOffers(o,x){const D=sdSets();if(!D)return [];const no=sdGoneIds(o);const have=new Set(o.el.flatMap(y=>(y.req||[]).map(r=>r.sg)).filter(Boolean));const out=[];
    D.sets.forEach(st=>{if(!st.L.length||(setOwner(o,st)||{}).id!==x.id)return;st.L.forEach(n=>{if(!no.has(n.id)&&!have.has('sd:'+n.id))out.push({k:'sd:'+n.id,n:n.x,why:'From Script Desk · Location Needs',set:st.k,rid:'sd_'+n.id})})});return out}
  // bring the Brief in line with Script Desk's list. Returns true when it changed something.
  function needSync(o){const D=sdSets();if(!D)return false;let ch=false;o.sdX=o.sdX||[];
    // removed here: forgotten once Script Desk no longer holds it
    {const k=o.sdX.filter(z=>D.all.has(z.id)||Date.now()-(z.at||0)<6e5);if(k.length!==o.sdX.length){o.sdX=k;ch=true}}
    const X=sdGoneIds(o);
    o.el.forEach(x=>{const keep=[];(x.req||[]).forEach(r=>{const m=/^sd:(.+)$/.exec(r.sg||'');if(!m){keep.push(r);return}const hit=D.all.get(m[1]);
        if(!hit){if(r.gn&&!D.gone.has(m[1])){keep.push(r);return}ch=true;logIt(o,`${x.n} · “${r.n}” removed`,'Removed in Script Desk');return}
        const n=hit[1];if(r.gn){delete r.gn;ch=true}
        if(r.ed){if(n.gEd>=r.ed||n.ed>r.ed){delete r.ed;if(r.n!==n.x)r.n=n.x;ch=true}}
        else if(r.n!==n.x){logIt(o,`${x.n} · “${r.n}” reworded to “${n.x}”`,'Reworded in Script Desk');r.n=n.x;ch=true}
        if(r.set!==hit[0]){r.set=hit[0];ch=true}keep.push(r)});
      if(keep.length!==(x.req||[]).length)x.req=keep});
    // every set with needs has its element
    D.sets.forEach(st=>{const ids=st.L.map(n=>n.id).filter(id=>!X.has(id));if(!ids.length)return;const key='set:'+st.k;let x=setOwner(o,st);
      if(!x){const known=new Set((o.sdN||{})[st.k]||[]);if(o.sugNo[key]&&ids.every(id=>known.has(id)))return;delete o.sugNo[key];
        x=newEl(o,{n:tc(T(st.set)),home:'LOCATIONS',src:key,srv:{sc:st.scs.slice(),day:[],el:[]}});logIt(o,`${x.n} · added for its Location Needs`,'From Script Desk');ch=true}});
    D.sets.forEach(st=>{if(!st.sk||!st.L.length)return;const x=setOwner(o,st);if(x&&!(x.sk||[]).includes(st.sk)){x.sk=(x.sk||[]).concat(st.sk);ch=true}});
    // the element made for a set follows the script's scenes for that set
    D.sets.forEach(st=>{const x=o.el.find(y=>y.src==='set:'+st.k||(y.home==='LOCATIONS'&&(y.pl||[]).includes(st.k)));if(!x)return;const no=new Set(x.srvNo||[]);const nx=[...new Set([...x.srv.sc.filter(sc=>SCN()[sc]),...st.scs.filter(sc=>!no.has('sc:'+sc))])];if(nx.join('|')!==x.srv.sc.join('|')){x.srv.sc=nx;ch=true}});
    // a requirement typed here on a set's element is a Location Need too
    o.el.forEach(x=>{if(x.home!=='LOCATIONS')return;const SS=D.sets.filter(z=>setOwner(o,z)===x);if(!SS.length)return;const add=[];
      (x.req||[]).forEach(r=>{if(r.sg||!T(r.n))return;const multi=SS.length>1;const tgt=SS.filter(z=>!r.only||!r.only.length||r.only.map(setK).includes(z.k));const T_=tgt.length?tgt:[SS[0]];
        T_.forEach((st,i)=>{const m=i?{id:nid(),n:r.n,lv:r.lv}:r;m.sg='sd:g'+m.id;m.set=st.k;m.gn=1;m.ed=Date.now();if(multi)m.only=[st.k];if(i)add.push(m)});ch=true});
      if(add.length)x.req=x.req.concat(add)});
    return ch}
  // tell Script Desk what was added, reworded or removed here (the person's own Script Desk storage, like special scene tags)
  let gnT=0,gnLast=null;
  function needsOut(){clearTimeout(gnT);gnT=setTimeout(()=>{try{const d=sdCopy();if(!d||!window.CFAccount||!canEdit())return;if(!GroveSD.refs().length)return;const o=rec();const N=[];
      o.el.forEach(x=>(x.req||[]).forEach(r=>{const m=/^sd:(.+)$/.exec(r.sg||'');if(m&&r.ed&&r.set){const st=(sdSets()||{sets:[]}).sets.find(z=>z.k===r.set);N.push(Object.assign({set:st?st.set:r.set,id:m[1],x:r.n,ed:r.ed},st&&st.sk?{sk:st.sk}:{}))}}));
      const NX=(o.sdX||[]).map(z=>z.id);const sig=d.id+JSON.stringify([N,NX]);if(sig===gnLast)return;const ref=GroveSD.refs()[0];
      const write=()=>GroveSD.leave({n:N,nx:NX}).then(()=>{gnLast=sig});
      if(gnLast===null&&!N.length&&!NX.length)ref.get().then(g=>{const q=(g.exists&&g.data())||{};if((q.n||[]).length||(q.nx||[]).length)return write();gnLast=sig}).catch(()=>{});else write().catch(()=>{})}catch(x){}},1500)}
  // =====================================================================================================================
  // PLACE REQUIREMENTS (Dec 21, agreed 12:51 AM + her answers 1:05 AM). Requirements are written ONCE on the place, shared by every set it
  // covers: one level and one Meets / Close / Misses per place. A set-only requirement (r.only = [SET, …]) is asked only for those sets.
  // Sets share a place when a live Scouting candidate (not On Hold / Dropped) covers them together, or the Schedule puts their scenes at
  // the same location. Location elements of one place merge into one (placeSync); duplicates merge (same words, strongest level, marks kept).
  // A Script Desk need for one set lands set-only; when every set of the place has the same words it is one shared requirement (rqRows
  // groups members with the same words: each keeps its own Script Desk link). A shared requirement typed here goes to every set in Script Desk.
  // =====================================================================================================================
  const LVR={E:3,P:2,O:1};const VR={x:3,c:2,m:1};
  function placeGroups(){const P={};const f=k=>{while(P[k]!==k){P[k]=P[P[k]];k=P[k]}return k};const add=k=>{if(!(k in P))P[k]=k};const join=(a,b)=>{add(a);add(b);const x=f(a),y=f(b);if(x!==y)P[y]=x};
    scouts().filter(c=>c.stage!=='Dropped'&&c.stage!=='On Hold').forEach(c=>{const A=candAreas(c).map(setK).filter(Boolean);A.forEach(add);for(let i=1;i<A.length;i++)join(A[0],A[i])});
    const byLoc={};scKeys().forEach(sc=>{const s=SCN()[sc]||{};const k=setK(s.set);if(!k)return;add(k);if(s.loc){if(byLoc[s.loc])join(byLoc[s.loc],k);else byLoc[s.loc]=k}});
    const G={};Object.keys(P).forEach(k=>{const r=f(k);(G[r]=G[r]||[]).push(k)});const out={};Object.values(G).forEach(L=>{L.sort();L.forEach(k=>out[k]=L)});return out}
  // the sets an element is for (its scenes', its location's, the set it was made for and the sets merged into it)
  function elSets(x){const S=new Set();[...((x.srv||{}).sc||[]),...(x.lk?locScs(x.lk):[])].forEach(sc=>{const k=setK((SCN()[sc]||{}).set);if(k)S.add(k)});
    const m=/^set:(.+)$/.exec(x.src||'');if(m)S.add(m[1]);(x.pl||[]).forEach(k=>S.add(setK(k)));return [...S]}
  // the sets of the place an element belongs to
  function elPlace(x,PG){PG=PG||placeGroups();const S=new Set();elSets(x).forEach(k=>(PG[k]||[k]).forEach(z=>S.add(z)));return [...S].sort()}
  // a requirement row: members with the same words (each may carry its own Script Desk link), one level, one scope
  function rqRows(x,PG){const by=new Map();const place=x.home==='LOCATIONS'?elPlace(x,PG):[];
    (x.req||[]).forEach(r=>{const w=words(r.n);if(!w)return;let g=by.get(w);if(!g){g={lead:r,ids:[],M:[],lv:r.lv,sh:false,only:new Set()};by.set(w,g)}g.ids.push(r.id);g.M.push(r);
      if((LVR[r.lv]||0)>(LVR[g.lv]||0))g.lv=r.lv;if(r.only&&r.only.length&&place.length>1)r.only.forEach(k=>g.only.add(setK(k)));else g.sh=true});
    return [...by.values()].map(g=>{const only=g.sh||!place.length||place.every(k=>g.only.has(k))?null:[...g.only].sort();return {id:g.lead.id,n:g.lead.n,lv:g.lv,sg:g.lead.sg,lead:g.lead,ids:g.ids,M:g.M,only,place}})}
  const setShort=k=>tc(String(k||'').replace(/^.*?\s+[–-]\s+/,''));
  // merge the location elements of one place into one, and same-word duplicates into one requirement. Returns true when it changed something.
  function placeSync(o){let ch=false;const PG=placeGroups();const L=o.el.filter(x=>x.home==='LOCATIONS');const done=new Set();const rekey={};
    L.forEach(x=>{if(done.has(x.id))return;const pl=elPlace(x,PG);if(pl.length<2)return;const pS=new Set(pl);
      const mine=L.filter(y=>!done.has(y.id)&&elSets(y).length&&elSets(y).every(k=>pS.has(k)));mine.forEach(y=>done.add(y.id));if(mine.length<2)return;
      const canon=mine.find(y=>y.lk)||mine.slice().sort((p,q)=>elSets(q).length-elSets(p).length||(p.at||0)-(q.at||0))[0];
      const others=mine.filter(y=>y!==canon);const before=elSets(canon);
      (canon.req||[]).forEach(r=>{if(!r.only&&before.length<pl.length&&before.length)r.only=before.slice()});
      others.forEach(y=>{const ys=elSets(y);(y.req||[]).forEach(r=>{const r2=Object.assign({},r);if(!r2.only||!r2.only.length)r2.only=ys.slice();if(canon.req.some(z=>z.id===r2.id))r2.id=r2.id+'_'+nid();rekey[y.id+'.'+r.id]=canon.id+'.'+r2.id;canon.req.push(r2)});
        canon.srv.sc=[...new Set([...(canon.srv.sc||[]),...((y.srv||{}).sc||[])].map(String))];canon.srv.day=[...new Set([...(canon.srv.day||[]),...((y.srv||{}).day||[])])];canon.srv.el=[...new Set([...(canon.srv.el||[]),...((y.srv||{}).el||[])])].filter(z=>z!==canon.id&&z!==y.id);
        canon.pl=[...new Set([...(canon.pl||[]),...ys])];if((y.sk||[]).length)canon.sk=[...new Set([...(canon.sk||[]),...y.sk])];['imp','tier','cw'].forEach(k=>{if((canon[k]==null||canon[k]==='')&&y[k]!=null&&y[k]!=='')canon[k]=y[k]});if(!(canon.pb||{}).k&&(y.pb||{}).k)canon.pb=y.pb;
        if((y.ovr||[]).length)canon.ovr=(canon.ovr||[]).concat(y.ovr);o.elTo=Object.assign({},o.elTo,{[y.id]:canon.id});if(y.src)o.sugNo=Object.assign({},o.sugNo,{[y.src]:1})});
      canon.pl=[...new Set([...(canon.pl||[]),...before])];
      const ids=new Set(others.map(y=>y.id));o.el=o.el.filter(y=>!ids.has(y.id));o.el.forEach(y=>{y.srv.el=(y.srv.el||[]).map(z=>ids.has(z)?canon.id:z).filter((z,i,A)=>z!==y.id&&A.indexOf(z)===i)});
      if(!canon.lk&&/^set:/.test(canon.src||'')){canon.n=autoPlaceName(pl);canon.nA=1}
      logIt(o,`${canon.n} · one place for ${pl.map(setShort).join(', ')}`,'Its requirements are written once for the place');ch=true});
    // same words twice on one element, neither linked to Script Desk: one requirement (strongest level, the sets of both)
    o.el.forEach(x=>{if(x.home!=='LOCATIONS'||!(x.req||[]).length)return;const pl=elPlace(x,PG);const seen=new Map();const keep=[];
      x.req.forEach(r=>{const w=words(r.n);const p=seen.get(w);if(!p||/^sd:/.test(r.sg||'')||/^sd:/.test(p.sg||'')){if(w&&!seen.has(w))seen.set(w,r);keep.push(r);return}
        if((LVR[r.lv]||0)>(LVR[p.lv]||0))p.lv=r.lv;if(!p.only||!r.only)delete p.only;else p.only=[...new Set([...p.only,...r.only])];if(p.only&&pl.every(k=>p.only.includes(k)))delete p.only;rekey[x.id+'.'+r.id]=x.id+'.'+p.id;ch=true});
      if(keep.length!==x.req.length)x.req=keep;
      x.req.forEach(r=>{if(r.only&&(pl.length<2||pl.every(k=>r.only.map(setK).includes(k)))){delete r.only;ch=true}})});
    // her answer (Dec 21, 3:50 AM): a place element's name is the sets' common start ("Farmhouse") until the place is locked, then the
    // locked location's name. Only names The Grove gave (nA) change; a name she types stays (set() clears nA).
    o.el.forEach(x=>{if(x.home!=='LOCATIONS'||x.lk)return;const pl=elPlace(x,PG);if(pl.length<2)return;
      if(!x.nA&&/^set:/.test(x.src||'')&&x.n===autoPlaceName(pl))x.nA=1;if(!x.nA)return;const nm=lockedPlaceName(pl)||autoPlaceName(pl);if(nm&&x.n!==nm){x.n=nm;ch=true}});
    if(Object.keys(rekey).length)rekeyFits(rekey);
    return ch}
  function autoPlaceName(pl){const pre=pl.map(k=>(/^(.*?)\s+[–-]\s+/.exec(k)||[])[1]).filter(Boolean);return pre.length===pl.length&&pre.every(p=>p===pre[0])?tc(pre[0]):pl.map(setShort).join(' · ')}
  // the locked location covering every set of the place: a Locked Scouting candidate covering them, or the Schedule's location for all their scenes when it's locked
  function lockedPlaceName(pl){const c=scouts().find(z=>z.stage==='Locked'&&(()=>{const A=candAreas(z).map(setK);return pl.every(k=>A.includes(k))})());if(c)return T(c.loc)||candName(c);
    const L=new Set();scKeys().forEach(sc=>{const s=SCN()[sc]||{};if(pl.includes(setK(s.set)))L.add(s.loc||'')});if(L.size!==1)return '';const l=[...L][0];return l&&(LOCS_()[l]||{}).stage==='Locked'?l:''}
  // fit answers hang on element.requirement[@set]: carry them to where the requirement now lives (a mark already made is kept; two marks → the worse)
  function rekeyFits(M){safe(()=>{const h=H();scouts().forEach(c=>{const F=c.fit||{};let ch=false;const N=Object.assign({},F);
      Object.keys(F).forEach(k=>{const at=k.indexOf('@');const base=at<0?k:k.slice(0,at),ar=at<0?'':k.slice(at);let to=M[base];if(!to)return;for(let i=0;i<9&&M[to];i++)to=M[to];const nk=to+ar;const v=F[k];delete N[k];if(!N[nk]||(VR[v]||0)>(VR[N[nk]]||0))N[nk]=v;ch=true});
      if(ch){const r=h.get(c.id);if(r)h.put(c.id,Object.assign({},r,{d:Object.assign({},r.d,{fit:N})}))}})},null)}
  // called whenever Script Desk's copy or the Brief changes, and when Scouting reads requirements
  let niT=0;function needsSoon(){clearTimeout(niT);niT=setTimeout(needsIn,400)}
  function needsIn(){try{if(typeof PROD==='undefined'||!PROD||!H()||!sdCopy())return;if(canEdit()){const o=rec();if(needSync(o)){put(o);if(ON())soon();else safe(()=>{if(GroveBoard.tool()==='loc'&&window.GroveScout&&GroveScout.redraw)GroveScout.redraw()})}}needsOut()}catch(x){}}
  {let hk=null;GroveBoard.opened(()=>{const h=H();if(!h||hk===h)return;hk=h;gnLast=null;try{if(canEdit()){const o=rec();if(castCopies(o))h.quiet(()=>put(o))}}catch(x){console.error(x)}h.on(ids=>{if(ids.includes('sdsrc')||ids.includes('phb'))needsSoon();if(ids.some(i=>/^scand~/.test(i)||i==='phb'||i==='board'||i==='sched'))placeSoon()});needsSoon();placeSoon()})}
  // sets that come to share a place (Scouting, the Schedule) get one place element in the Brief
  let plT=0;function placeSoon(){clearTimeout(plT);plT=setTimeout(()=>{try{if(typeof PROD==='undefined'||!PROD||!H()||!canEdit())return;const o=rec();if(!o.el.some(x=>x.home==='LOCATIONS'))return;if(placeSync(o)){put(o);if(ON())soon();else safe(()=>{if(GroveBoard.tool()==='loc'&&window.GroveScout&&GroveScout.redraw)GroveScout.redraw()})}}catch(x){}},600)}
  // Plan B candidates from facts
  function pbSug(o,x){if((x.pb||{}).k)return null;if(x.ck){const c=castSecond(x.ck);if(c)return `${c.name} · ranked second in Casting`}
    if(x.lk){const lk=String(x.lk).toLowerCase();const sets=new Set(locScs(x.lk).map(sc=>T((SCN()[sc]||{}).set)));const fits=z=>z.stage!=='Dropped'&&z.stage!=='Locked'&&(z.sets||[]).some(s=>sets.has(T(s)));const r2=scouts().find(z=>fits(z)&&Object.values(z.rank||{}).some(v=>+v===2));if(r2)return `${r2.name} · choice 2 in Scouting`;const c=scouts().find(z=>z.stage==='On Hold'&&(z.sets||[]).some(s=>sets.has(T(s))));if(c)return `${c.name} · On Hold in Scouting`}
    return null}

  // ---------- the Suggested tray: facts The Grove already has, never invented
  const KEYCREW=/^(director|dp|director of photography|cinematographer|sound mixer|production designer|costume designer|editor|composer|gaffer)$/i;
  function tray(o){const have=new Set(o.el.map(x=>x.src).filter(Boolean));const no=o.sugNo||{};const out=[];const add=(k,it)=>{if(have.has(k)||no[k])return;out.push(Object.assign({key:k},it))};
    const dirName=dirFull(),dp=dpFull();
    castKeys().forEach(ck=>{const c=castNow(ck);const sec=castSecond(ck);add('cast:'+ck,{n:roleName(ck),home:'CAST',src:c?`Casting · ${c.name} booked`:'Schedule · cast list',make:{ck:String(ck),srv:{sc:castScs(ck)},pb:sec?{k:'2nd',v:`${sec.name} · ranked second in Casting`}:{k:''},cw:dirName}})});
    Object.keys(LOCS_()).forEach(lk=>{const l=LOCS_()[lk]||{};const s=scouts().find(z=>z.stage==='Locked'&&(z.sets||[]).some(st=>locScs(lk).some(sc=>T((SCN()[sc]||{}).set)===T(st))));
      const sets=new Set(locScs(lk).map(sc=>T((SCN()[sc]||{}).set)));const alt=scouts().find(z=>z.stage==='On Hold'&&(z.sets||[]).some(st=>sets.has(T(st))));
      add('loc:'+lk,{n:s?s.name:lk,home:'LOCATIONS',src:`Locations · ${l.stage||'listed'}`,make:{lk,srv:{sc:locScs(lk)},pb:alt?{k:'2nd',v:`${alt.name} · On Hold in Scouting`}:{k:''}}})});
    const hi=new Set(scKeys().filter(sc=>scW(o,sc)>=4));
    needs().forEach(n=>{if(n.cut)return;const scs=ndScs(n);const d=NDEPT[n.dept];if(!d)return;
      if(['PROPS','WARDROBE','SET DRESSING','HAIR & MAKEUP'].includes(d)){const top=scs.filter(sc=>hi.has(sc));if(!top.length)return;const w=Math.max(...top.map(sc=>scW(o,sc)));add('nd:'+n.id,{n:n.n,home:d,src:`Sc ${top[0]} breakdown · weight ${w}`,make:{nd:[n.id],srv:{sc:scs}}});return}
      if(d==='TRANSPORTATION'||n.gear)add('nd:'+n.id,{n:n.n,home:d,src:n.gear?'Needs · gear':'Needs · vehicles',make:{nd:[n.id],srv:scs.length?{sc:scs}:{day:Object.keys(n.ready||{})}}})});
    crew().filter(c=>KEYCREW.test(c.t)).forEach(c=>{const d=c.d&&DEPTS().includes(c.d)?c.d:'PRODUCTION';add('crew:'+c.id,{n:`${c.t} · ${c.n}`,home:/director/i.test(c.t)&&!/photo/i.test(c.t)?'STORY':d,src:'People · key crew',make:{pid:c.id,srv:{day:dayKeys()}}})});
    clears().filter(c=>c.kind==='Music'&&!c.cutOut).forEach(c=>add('clc:'+c.id,{n:c.n,home:'MUSIC',src:`Clearances · ${c.plan||'Music'}`,make:{clc:c.id,srv:{sc:scNums(c.sc).filter(s=>SCN()[s])}}}));
    safe(()=>(GrovePost.rec().steps||[]).filter(s=>/colou?r|grade|mix|score|compos|music/i.test(s.n)).forEach(s=>add('post:'+s.id,{n:s.n,home:/score|compos|music/i.test(s.n)?'MUSIC':'POST',src:'Post Schedule',make:{}})));
    const nd=dayKeys().length;if(nd)add('lim:days',{n:`${nd} shoot day${nd===1?'':'s'}`,home:'PRODUCTION',src:'The Board · shoot days',make:{}});
    const cap=canMoney()?safe(()=>GroveBB.num(GroveBB.BB().setup.cap),null):null;if(cap!=null)add('lim:cap',{n:`${money(cap)} cap`,home:'PRODUCTION',src:'Budget & Books · Setup',make:{}});
    const lv=nyuLevel();if(isNYU()&&lv>=2)add('lim:nyu',{n:`Stay at NYU Level ${lv}`,home:'PRODUCTION',src:'Special scenes · project level',make:{}});
    return out}
  function cwFor(home){const dp=dpFull(),dir=dirFull();return ['CAMERA','ELECTRIC','GRIP'].includes(home)?dp:['CAST','STORY'].includes(home)?dir:''}

  // ---------- page state (kept across refreshes, per production)
  const UK=()=>'grove-hat-ui~'+(safe(()=>H().id,'')||'');
  let U=null;
  function ui(){if(U&&U.k===UK())return U;let s={};try{s=JSON.parse(localStorage.getItem(UK())||'{}')}catch(x){}
    U=Object.assign({k:UK(),tab:'sc',open:null,scOpen:null,ptab:'decide',sf:'',sum:1,dept:'',ess:0,gaps:0,und:0,q:'',tray:0,tick:{},grp:{'':1,Fixed:1,Protect:1,Flex:0,'Gives first':0},rsc:null,full:null,rv:'sc',addLn:0,ownEd:null},s);U.k=UK();U.ownEd=null;U.addLn=0;return U}
  function keep(){try{const s=Object.assign({},U);delete s.ownEd;delete s.k;delete s.tick;localStorage.setItem(UK(),JSON.stringify(s))}catch(x){}}
  let rqTyped={},rqEd=null,rqSc=null,RND=0;   // rqEd {el,rid,v}: the requirement being reworded and what is typed so far (kept through a redraw)

  // ---------- small pieces
  const pips=(w,cls,sug,title)=>`<span class="hb-pip ${w==null?'none':''} ${cls||''}" title="${e(title||'')}">${[1,2,3,4,5].map(i=>`<i class="${w!=null&&i<=w?(sug?'s':'f'):''}"></i>`).join('')}</span>`;
  const kd=t=>`<i class="hb-k ${tcls(t)}"></i>`;
  const dtag=d=>`<span class="hb-dep">${e(d)}</span>`;
  // department icons: on the sub-labels only (row tags stay text)
  const DICON={'STORY':'<path d="M8 4v10M8 4C6 3 4 3 2 3.5v10C4 13 6 13 8 14c2-1 4-1 6-.5v-10C12 3 10 3 8 4"/>','CAST':'<circle cx="8" cy="5" r="2.5"/><path d="M3 14c0-3 2.2-5 5-5s5 2 5 5"/>','PRODUCTION':'<path d="M2 7h12v7H2zM2 7l11.5-3.5M6 5.8l1.2-2.6M10 4.6l1.2-2.6"/>','ART DEPARTMENT':'<path d="M8 2a6 6 0 100 12c1 0 1.5-.7 1.5-1.5S9 11 9 10.2 9.8 9 10.8 9H12a2 2 0 002-2C14 4.2 11.3 2 8 2z"/><circle cx="5" cy="7" r=".8"/><circle cx="8" cy="5" r=".8"/>','SET DRESSING':'<path d="M2 7v6h12V7M4 7V4h8v3M2 10h12"/>','PROPS':'<path d="M8 2l6 3v6l-6 3-6-3V5zM2 5l6 3 6-3M8 8v6"/>','CAMERA':'<path d="M2 5h9v7H2zM11 8l3-2v6l-3-2"/>','ELECTRIC':'<path d="M9 1L3 9h4l-1 6 6-8H8z"/>','GRIP':'<path d="M10 2a3 3 0 00-2.8 4L2 11.2 4.8 14 10 8.8A3 3 0 0014 6l-2 1-1.5-1.5 1-2A3 3 0 0010 2z"/>','SOUND':'<rect x="6" y="2" width="4" height="7" rx="2"/><path d="M4 8a4 4 0 008 0M8 12v2M6 14h4"/>','VFX':'<path d="M8 2v12M2 8h12M4 4l8 8M12 4l-8 8"/>','CATERING & CRAFTY':'<path d="M3 5h8v5a3 3 0 01-3 3H6a3 3 0 01-3-3zM11 6h1.5a1.5 1.5 0 010 3H11"/>','WARDROBE':'<path d="M6.5 3.5A1.5 1.5 0 118 5v1l-6 5h12L8 6"/>','HAIR & MAKEUP':'<circle cx="4" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><path d="M5.5 10.5L12 2M10.5 10.5L4 2"/>','LOCATIONS':'<path d="M8 14s-5-4.5-5-8a5 5 0 0110 0c0 3.5-5 8-5 8z"/><circle cx="8" cy="6" r="1.8"/>','TRANSPORTATION':'<path d="M1 4h9v7H1zM10 7h3l2 2v2h-5"/><circle cx="4" cy="12.5" r="1.5"/><circle cx="12" cy="12.5" r="1.5"/>','STUNTS':'<path d="M8 2l6.5 11h-13zM8 6v3.5M8 11.5v.2"/>','POST':'<path d="M2 3h12v8H2zM6 14h4M8 11v3"/>','MUSIC':'<path d="M6 12V3l7-1.5v9"/><circle cx="4.5" cy="12" r="1.5"/><circle cx="11.5" cy="10.5" r="1.5"/>','DISTRIBUTION':'<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c2 2 2 10 0 12M8 2c-2 2-2 10 0 12"/>'};
  const dIcon=d=>DICON[d]?`<svg class="hb-di" viewBox="0 0 16 16" aria-hidden="true">${DICON[d]}</svg>`:'';
  const amb=(o,sc)=>scW(o,sc)>=4&&!((o.sw[sc]||{}).ch||[]).length;

  // ---------- Scenes tab
  // A(3) (Dec 15): a script revision asks to rescore only the scenes it touched. Each weighed scene keeps the fingerprint of its
  // script text as it was when weighed (phb.sw[sc].th); a scene whose text changed since then is "Revised · rescore" until its
  // weight is set again or kept. Scenes weighed before this existed take today's text as their starting point (once, quietly).
  const txH=sc=>{const s=String((safe(()=>SCRIPTS[sc],null)||{}).text||'');if(!s)return '';let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return (h>>>0).toString(36)+'.'+s.length.toString(36)};
  const revised=(o,sc)=>{const SW=o.sw[sc]||{};if(!+SW.w||!SW.th)return false;const h=txH(sc);return !!h&&h!==SW.th};
  let thSeed=0;function seedTh(o){if(thSeed||!canEdit())return;const need=scKeys().filter(sc=>+((o.sw[sc]||{}).w)&&!(o.sw[sc]||{}).th&&txH(sc));if(!need.length)return;thSeed=1;setTimeout(()=>mut(z=>{need.forEach(sc=>{const SW=z.sw[sc]=z.sw[sc]||{};if(!SW.th)SW.th=txH(sc)})},true),0)}
  // A(5) (Dec 15): "N open items ›" on an element: the open decisions and quick fixes on The Squeeze that touch it
  function openFor(id){const C=safe(()=>sqRun(),null);if(!C)return {d:[],q:[]};return {d:C.D.filter(d=>!d.dec&&(d.els||[]).includes(id)),q:C.Q.filter(q=>!q.done&&(q.els||[]).includes(id))}}
  const openN=id=>{const L=openFor(id);return L.d.length+L.q.length};
  function scenesHTML(o,ed){const ks=scKeys();if(!ks.length)return `<div class="hempty">No scenes yet.</div>`;const u=ui();
    const hiN=ks.filter(sc=>scW(o,sc)>=4).length,amN=ks.filter(sc=>amb(o,sc)).length;
    const R=ks.filter(sc=>!u.sf||(u.sf==='hi'?scW(o,sc)>=4:amb(o,sc)));
    const chip=(v,t)=>`<button type="button" class="hb-chip ${u.sf===v?'on':''}" onclick="GroveHat.sf(${a(v)})">${t}</button>`;
    const sc0=o.scored;
    seedTh(o);const rv=ks.filter(sc=>revised(o,sc));
    let h=`${rv.length?`<div class="hb-rev"><b>The script changed ${rv.map(sc=>'sc '+e(sc)).join(', ')} since ${rv.length>1?'they were':'it was'} weighed</b><span>Rescore only ${rv.length>1?'these':'this one'}: set the weight again, or keep it.</span></div>`:''}<div class="hb-sch">${sc0?`<span class="hb-tag bk">Scored with ${e(sc0.dir||dirN())} · ${e(atS(sc0.at))}</span>${ed?`<button type="button" class="btn s" onclick="GroveHat.scored(false,this)">Clear</button>`:''}`:ed?`<button type="button" class="btn" onclick="GroveHat.scored(true)">Mark as scored with ${e(dirN())}</button>`:''}
      <span class="hb-scf">${chip('',`All · ${ks.length}`)}${chip('hi',`Weight 4–5 · ${hiN}`)}${chip('amb',`Nothing agreed · ${amN}`)}</span></div>
      <div class="hb-sum ${u.sum?'op':''}"><button type="button" class="hb-sh" onclick="GroveHat.sumT()">Scenes by weight<span class="hb-sm">${ks.length} scenes · ${hiN} at weight 4–5 · ${amN} with nothing agreed</span></button>
      ${u.sum?[5,4,3,2,1].map(w=>{const g=ks.filter(sc=>scW(o,sc)===w);return `<div class="hb-sumr"><span class="hb-wl" title="${e(WM[w][1])}">${pips(w)} ${w} · ${WM[w][0]}</span><span class="hb-wc">${g.length} scene${g.length===1?'':'s'}</span><div>${g.length?g.map(sc=>`<button type="button" class="hb-scc ${amb(o,sc)?'amb':''} ${u.scOpen===sc?'on':''}" onclick="GroveHat.scJump(${a(sc)})">Sc ${e(sc)} · ${e(scSet2(sc))}${amb(o,sc)?' · nothing agreed':''}</button>`).join(''):'<span class="hb-wc">None</span>'}</div></div>`}).join('')+(()=>{const g=ks.filter(sc=>!scW(o,sc));return g.length?`<div class="hb-sumr"><span class="hb-wl">${pips(null)} Not weighed</span><span class="hb-wc">${g.length} scene${g.length===1?'':'s'}</span><div>${g.map(sc=>`<button type="button" class="hb-scc ${u.scOpen===sc?'on':''}" onclick="GroveHat.scJump(${a(sc)})">Sc ${e(sc)} · ${e(scSet2(sc))}</button>`).join('')}</div></div>`:''})():''}</div>
      <div class="hb-sth"><span>Scene</span><span>Weight</span><span>Why it matters</span><span>Must land</span><span>Changes agreed ahead</span><span></span></div>`;
    h+=R.length?'':'<div class="hb-none">No scenes with this filter.</div>';
    h+=R.map(sc=>{const SW=o.sw[sc]||{};const w=scW(o,sc);const d=scDay(sc);const sug=suggest(sc,o);const A=amb(o,sc);
      return `<div class="hb-srow ${A?'amb':''} ${u.scOpen===sc?'op':''}" data-sc="${e(sc)}" onclick="GroveHat.sc(${a(sc)})"><div class="hb-sn"><b>Sc ${e(sc)}</b><span>${e(scSet2(sc))}</span>${d?`<span>${e(dayName(d))}</span>`:''}</div>
        <div>${wPips(sc,w,ed,'')}${revised(o,sc)?`<span class="hb-cx am">Revised · rescore</span>${ed?`<button type="button" class="btn s" onclick="event.stopPropagation();GroveHat.wKeep(${a(sc)})">Keep ${w}</button>`:''}`:''}</div><div>${e(SW.why||'')}</div><div><ul class="hb-ml">${(SW.land||[]).filter(Boolean).map(l=>`<li>${e(l)}</li>`).join('')}</ul></div>
        <div>${(SW.ch||[]).map(c=>chChip(c)).join('')}${sug.map(x=>`<span class="hb-cx sg">${e(kindOf(x.k).n)}${x.det?' · '+e(x.det):''}</span>`).join('')}${A?'<span class="hb-cx am">Nothing agreed yet</span>':''}</div></div>`}).join('');
    return h}
  function wPips(sc,w,ed,cls){return `<span class="hb-pip hb-sw ${cls}">${[1,2,3,4,5].map(i=>`<button type="button" class="${i<=w?'f':''}" ${ed?`onclick="event.stopPropagation();GroveHat.w(${a(sc)},${i})"`:'disabled'} title="${i} · ${e(WM[i][0])}. ${e(WM[i][1])}" aria-label="Sc ${e(sc)} weight ${i}"></button>`).join('')}</span>`}
  function chChip(c,sc,ed){const K=kindOf(c.k);return `<span class="hb-cx">${e(K.n)}${c.det?' · '+e(c.det):''}${c.rw?` <span class="hb-rw">Rewrite needed · ${e(dirN())}</span>`:''}${ed?` <button type="button" class="hb-x" aria-label="Remove ${e(K.n)}" onclick="GroveHat.chDel(${a(sc)},${a(c.id)},this)">✕</button>`:''}</span>`}
  // A(1) (Dec 15): Evidence on Screen. After a shoot day the DPR asks "did this land?" for each scene shot: its must-land lines and
  // the elements serving it that name what the audience sees (Evidence on Screen). Answers live on that day's DPR (dpr~D.ld).
  function landQs(sc){const o=rec();sc=String(sc);const SW=o.sw[sc]||{};const out=(SW.land||[]).filter(Boolean).map((t,i)=>({k:'ml:'+sc+':'+i,t,w:'Must land'}));
    o.el.filter(x=>T(x.ev)&&((x.srv.sc||[]).map(String).includes(sc)||(x.ck&&((SCN()[sc]||{}).cast||[]).map(String).includes(String(x.ck)))||(x.lk&&(SCN()[sc]||{}).loc===x.lk))).forEach(x=>out.push({k:'el:'+x.id+':'+sc,t:x.ev,w:'Evidence on Screen · '+x.n}));return out}
  const LANDN={y:'Landed',p:'Partly',n:'Didn’t land'};
  function landAns(){const out=[];dayKeys().forEach(d=>{const r=safe(()=>H().get('dpr~'+d),null);const L=(r&&r.d&&r.d.ld)||{};for(const k in L)if(L[k]&&L[k].v)out.push({k,v:L[k].v,d,at:L[k].at||0})});return out}
  function landHTML(o,scs,pre){const A=landAns().filter(z=>z.k.startsWith(pre)&&scs.some(sc=>pre.startsWith('ml:')||z.k.endsWith(':'+sc)));if(!A.length)return '';
    return `<div class="hb-land">${A.map(z=>{const sc=pre.startsWith('ml:')?pre.slice(3):z.k.split(':').pop();const i=pre.startsWith('ml:')?+z.k.split(':').pop():null;const ln=i!=null?((o.sw[sc]||{}).land||[])[i]:'';
      return `<span class="hb-ld ${z.v}">${e(dayName(z.d))} · Sc ${e(sc)}${ln?' · “'+e(ln)+'”':''} · <b>${LANDN[z.v]||''}</b></span>`}).join('')}</div>`}
  // A(2): decided decisions whose log entry relied on this scene's weight (as it was then), and which of them a new weight would flip
  function wRelied(sc){const s=srec();sc=String(sc);const seen=new Set();return (s.log||[]).filter(L=>L.did&&s.dec[L.did]&&!s.dec[L.did].off&&!seen.has(L.did)&&((L.rel||{}).sc||[]).some(z=>String(z[0])===sc)&&seen.add(L.did)).map(L=>({did:L.did,t:L.t,w:(((L.rel||{}).sc||[]).find(z=>String(z[0])===sc)||[])[1],L:s.dec[L.did].L}))}
  function wFlips(sc,w){const rl=wRelied(sc);if(!rl.length)return [];const was=WOVR;let C=null;try{WOVR={sc:String(sc),w};SQC=null;C=sqRun(true)}finally{WOVR=was;SQC=null}
    return rl.filter(z=>{const d=C.D.find(y=>y.id===z.did);return d&&d.rec&&d.rec!==z.L}).map(z=>{const d=C.D.find(y=>y.id===z.did);return Object.assign({},z,{nw:d.rec,nwT:(optOf(d,d.rec)||{}).t||''})})}
  function wPend(o,sc,ed){const p=ui().wpend;if(!p||String(p.sc)!==String(sc)||!ed)return '';const rl=wRelied(sc);const fl=wFlips(sc,p.w);const dir=dirFull();
    return `<div class="hb-wpend"><b>Weight ${scW(o,sc)||'—'} → ${p.w||'—'} needs ${e(dir)} too</b><div>${plural(rl.length,'decision')} relied on weight ${rl.map(z=>z.w||'—').filter((v,i,A)=>A.indexOf(v)===i).join(' / ')}: ${rl.map(z=>`<span class="hb-wr">${e(z.t)}</span>`).join(' ')}</div>
      ${fl.length?`<div class="hb-wfl">It would flip ${fl.map(z=>`<span class="hb-wr">${e(z.t)} · ${e(z.L)} → ${e(z.nw)}${z.nwT?' · '+e(z.nwT):''}</span>`).join(' ')}</div>`:'<div>It flips none of them.</div>'}
      <div class="hb-inl"><button type="button" class="btn or" onclick="GroveHat.w(${a(sc)},${p.w},1)">${e(first(dir))} agrees · change it</button><button type="button" class="btn" onclick="GroveHat.wNo()">Cancel</button></div><div class="hb-b">Entered by ${e(meN())} after talking · logged</div></div>`}
  function scPanel(o,sc,ed){const SW=o.sw[sc]||{};const w=scW(o,sc);const d=scDay(sc);const sug=suggest(sc,o);const els=o.el.filter(x=>(x.srv.sc||[]).includes(sc));const land=(SW.land||[]).filter(Boolean);const u=ui();const use=u.ownEd&&u.ownEd.use?u.ownEd:null;const sel=use&&!use.cid?use.k:'';
    const opts=CATS.map(cat=>`<optgroup label="${e(cat)}">${KINDS.filter(k=>k.cat===cat).map(k=>`<option value="${k.k}" ${sel===k.k?'selected':''}>${e(k.n)}</option>`).join('')}${own().filter(k=>k.cat===cat).map(k=>`<option value="${e(k.k)}" ${sel===k.k?'selected':''}>${e(k.n)} · yours</option>`).join('')}</optgroup>`).join('');
    const nl=land.length?land:[''];
    const cl=safe(()=>typeof scCell==='function'?scCell(SCN()[sc]):null,null);const hs=cl?` style="background:${e(cl.bg)};color:${e(cl.fg)}"`:'';
    return `<aside class="hb-pan" data-scp="${e(sc)}"><div class="hb-phd"${hs}><button type="button" class="btn s hb-back" onclick="GroveHat.sc(null)">‹ All scenes</button><h2>Sc ${e(sc)} · ${e(scSet2(sc))}</h2>${d?`<span class="hb-dday">${e(dayName(d))}</span>`:''}<button type="button" class="btn s" aria-label="Close" onclick="GroveHat.sc(null)">✕</button></div>
      <div class="hb-ptabs"><button type="button" class="${u.stab!=='script'?'on':''}" onclick="GroveHat.stab('decide')">Decide</button><button type="button" class="${u.stab==='script'?'on':''}" onclick="GroveHat.stab('script')">Script</button></div>
      <div class="hb-pbody">${u.stab==='script'?scScript(sc):`
      <div class="hb-fd"><h4>Weight</h4><div class="hb-irow">${wPips(sc,w,ed,'big')}${w?`<span class="hb-mean">${w} · ${WM[w][0]}. ${e(WM[w][1])}</span>`:''}</div>${wPend(o,sc,ed)}</div>
      <div class="hb-fd"><h4>Why it matters</h4><div class="hb-inl"><input type="text" aria-label="Sc ${e(sc)} why it matters" value="${e(SW.why||'')}" ${ed?'':'disabled'} onchange="GroveHat.why(${a(sc)},this.value)"></div></div>
      <div class="hb-fd"><h4>Must land <span class="hb-h4n">· 1 to 3 lines</span></h4>${nl.map((l,i)=>`<div class="hb-mlr"><input aria-label="Sc ${e(sc)} must land ${i+1}" value="${e(l)}" ${ed?'':'disabled'} onchange="GroveHat.land(${a(sc)},${i},this.value)">${ed&&land.length>1?`<button type="button" class="btn s" aria-label="Remove must land ${i+1}" onclick="GroveHat.landDel(${a(sc)},${i})">✕</button>`:''}</div>`).join('')}${ed&&land.length&&land.length<3&&!u['ml'+sc]?`<button type="button" class="btn s" onclick="GroveHat.landAdd(${a(sc)})">+ Add a line</button>`:''}${u['ml'+sc]&&land.length<3?`<div class="hb-mlr"><input aria-label="Sc ${e(sc)} must land ${land.length+1}" value="" onchange="GroveHat.land(${a(sc)},${land.length},this.value)"></div>`:''}</div>
      ${landHTML(o,[String(sc)],'ml:'+sc)?`<div class="hb-fd"><h4>On Screen</h4>${landHTML(o,[String(sc)],'ml:'+sc)}</div>`:''}
      <div class="hb-fd"><h4>Elements serving this scene</h4><div class="hb-elk">${els.length?els.map(x=>`<button type="button" class="hb-lk" onclick="GroveHat.goEl(${a(x.id)})">${e(x.n)}</button>`).join(' · '):'None yet'}</div></div>
      <div class="hb-fd"><h4>Changes agreed ahead</h4>${(SW.ch||[]).length?(SW.ch||[]).map(c=>`<div class="hb-sgr">${chChip(c)}${c.ov?`<span class="ef-ovr">Agreed with an override · ${e((c.ov.rq||[]).join(', '))} · ${e(c.ov.why||'')}</span>`:''}<span class="hb-r"><button type="button" class="btn s ${u.ownEd&&u.ownEd.cid===c.id?'bk':''}" onclick="GroveHat.chEdit(${a(sc)},${a(c.id)})">Effects</button>${ed?`<button type="button" class="btn s" onclick="GroveHat.chDel(${a(sc)},${a(c.id)},this)">Remove</button>`:''}</span></div>`).join(''):'<div class="hb-b">Nothing agreed yet.</div>'}</div>
      ${sug.length?`<div class="hb-fd"><h4>The Grove suggests</h4>${sug.map(x=>`<div class="hb-sgr"><span class="hb-cx sg">${e(kindOf(x.k).n)}${x.det?' · '+e(x.det):''}</span><span class="hb-why">${e(x.why)}</span>${ed?`<span class="hb-r"><button type="button" class="btn s" onclick="GroveHat.sugAcc(${a(sc)},${a(x.key)})">Accept</button><button type="button" class="btn s" onclick="GroveHat.sugRej(${a(sc)},${a(x.key)})">Reject</button></span>`:''}</div>`).join('')}</div>`:''}
      ${ed?`<div class="hb-fd"><h4>Add a change agreed with ${e(dirFull()||'the director')}</h4><div class="hb-inl"><select aria-label="Kind of change" id="hbChK" onchange="GroveHat.chKind(${a(sc)},this.value)"><option value="">Kind of change…</option>${opts}<option value="__own">+ Your own change…</option></select><input type="text" aria-label="Change detail" id="hbChD" placeholder="Detail" value="${e(use?use.det||'':'')}" onchange="GroveHat.ownSet('det',0,this.value)"></div>
        ${use?ownHTML(sc):''}
        <div class="hb-inl"><label class="hb-tog"><input type="checkbox" id="hbChR" ${use&&use.rw?'checked':''} onchange="GroveHat.ownSet('rw',0,this.checked)"> Needs new words</label>${use?`<button type="button" class="btn" onclick="GroveHat.ownClose()">Cancel</button>`:''}<button type="button" class="btn bk" id="hbChAdd" style="margin-left:auto" onclick="GroveHat.chAdd(${a(sc)})">${use&&use.cid?'Update':'Add'}</button></div></div>`:use?ownHTML(sc):''}
      ${u.ownEd&&!use?ownHTML(sc):''}`}</div></aside>`}
  function scScript(sc){const B=blocks(scriptOf(sc));return `<div class="hb-fd"><h4>Script</h4>${B.length?`<div class="hb-scp">${B.map(b=>`<div class="sp-${b.k}">${e(b.t)}</div>`).join('')}</div>`:'<div class="hb-b">No script text for this scene.</div>'}</div>`}

  // ---------- Elements tab
  function visible(o){const u=ui();const q=T(u.q).toLowerCase();return o.el.filter(x=>(!q||x.n.toLowerCase().includes(q))&&(!u.ess||essN(x)>0)&&(!u.gaps||gap(x))&&(!u.und||!x.tier))}
  // Hub 67 (fix-1 1.9, her Dec 15 answer): the lock dates live on the Production Timeline; this strip and Scouting write them.
  // A date set here before (o.locks) shows until the Timeline has one. The Location lock is done when Scouting has every set locked.
  function locksOf(o){const out=Object.assign({},(o&&o.locks)||{});const L=safe(()=>GroveTL.locks(),{})||{};for(const k in L)if(L[k].d)out[k]=L[k].d;return out}
  function lockStrip(o,ed){const L=[['script','Script lock'],['loc','Location lock'],['sched','Schedule lock']];const TL=safe(()=>GroveTL.locks(),{})||{};const can=ed&&safe(()=>GroveTL.canLock(),false);const LKS=locksOf(o);
    // fill by state: locked = black · within 7 days = amber · later or no date = white
    const days=v=>{const d=D0(v),t=D0(today());return d&&t?Math.round((d-t)/864e5):null};
    const aa=o.askAbove;
    return `<div class="hb-lks">${L.map(([k,n])=>{const v=LKS[k]||'';const T=TL[k];const done=k==='loc'?!!(T&&T.done):!!(v&&v<=today());const late=k==='loc'&&!done&&v&&v<today();const dd=v?days(v):null;const soon=v&&!done&&!late&&dd!=null&&dd<=7;
      const txt=t=>T&&!can&&window.GroveGo?GroveGo.fact(t,{t:'tl',p:'Roadmap',f:'.tl-nm',o:{run:['GroveTL.open',T.id]},title:'Production Timeline'}):t;
      return `<div class="${done?'lk-done':soon||late?'lk-soon':''}"><b>${n}</b>${v?(done?`<span class="hb-done">✓ ${k==='loc'&&T&&!T.sc&&v>today()?'All locked':txt(e(dS(v)))}</span>`:late?`<span class="hb-done">${txt(e(dS(v)))} · not all locked</span>`:soon?`<span class="hb-done">${txt(e(dS(v)))} · ${dd===1?'tomorrow':`in ${dd} days`}</span>`:`<span class="hb-fut">${txt(e(dS(v)))} · checks again</span>`):''}${can?`<input type="date" aria-label="${n} date" value="${e(v)}" onchange="GroveHat.lock('${k}',this.value)">`:''}</div>`}).join('')}${canMoney()?`<div class="hb-ask"><b>Ask me above</b>${aa!=null&&aa!==''?`<span class="hb-fut">Unplanned spend over ${e(sqMoney(+aa))} comes to you</span>`:''}${ed?`<span class="hb-askf">$<input inputmode="decimal" aria-label="Ask me above amount" value="${e(aa??'')}" onchange="GroveHat.askAbove(this.value)"></span>`:''}</div>`:''}</div>`}
  function elementsHTML(o,ed){const u=ui();const V=visible(o);const used=[...new Set(o.el.flatMap(x=>[x.home,...touches(o,x).map(t=>t[0])]))].sort((p,q)=>dOrd(p)-dOrd(q));
    const TR=ed?tray(o):[];const tk=Object.keys(u.tick||{}).filter(k=>u.tick[k]&&TR.some(t=>t.key===k));
    let h=lockStrip(o,ed)+`<div class="hb-flt"><select aria-label="Department" onchange="GroveHat.flt('dept',this.value)"><option value="">All departments</option>${used.map(d=>`<option ${u.dept===d?'selected':''}>${e(d)}</option>`).join('')}</select>
      <button type="button" class="hb-chip ess ${u.ess?'on':''}" onclick="GroveHat.flt('ess')">Essentials</button><button type="button" class="hb-chip gap ${u.gaps?'on':''}" onclick="GroveHat.flt('gaps')">Gaps · ${o.el.filter(gap).length}</button><button type="button" class="hb-chip und ${u.und?'on':''}" onclick="GroveHat.flt('und')">${kd('')}Undecided · ${o.el.filter(x=>!x.tier).length}</button>
      <input type="search" aria-label="Search elements" placeholder="Search elements" value="${e(u.q)}" oninput="GroveHat.q(this.value)">${ed?`<button type="button" class="btn or hb-add" onclick="GroveHat.newEl()">+ Element</button>`:''}</div>`;
    if(TR.length)h+=`<div class="hb-tray ${u.tray?'op':''}"><button type="button" class="hb-th" onclick="GroveHat.trayT()">Suggested · ${TR.length}<span class="hb-sm">From what The Grove already knows</span></button>${u.tray?`<div class="hb-tb">${TR.map(t=>`<label class="hb-trow"><input type="checkbox" aria-label="Pick ${e(t.n)}" ${u.tick[t.key]?'checked':''} onchange="GroveHat.tick(${a(t.key)},this.checked)"><b>${e(t.n)}</b><span>${dtag(t.home)}</span><span class="hb-src">${e(t.src)}</span></label>`).join('')}
      <div class="hb-tact"><button type="button" class="btn bk" ${tk.length?'':'disabled'} onclick="GroveHat.trayAdd()">Add${tk.length?' '+tk.length:''}</button><button type="button" class="btn" ${tk.length?'':'disabled'} onclick="GroveHat.trayDis()">Dismiss</button><button type="button" class="btn" onclick="GroveHat.tickAll()">${TR.every(t=>u.tick[t.key])?'Untick all':'Tick all'}</button></div></div>`:''}</div>`;
    if(!o.el.length)return h+`<div class="hempty">No elements yet.</div>`;
    const sortR=L=>L.slice().sort((x,y)=>(impOf(o,y)??-1)-(impOf(o,x)??-1)||x.n.localeCompare(y.n));
    for(const [t,label,mean] of GROUPS){let rows=V.filter(x=>(x.tier||'')===t);let also=[];
      if(u.dept){also=rows.filter(x=>x.home!==u.dept&&touches(o,x).some(d=>d[0]===u.dept));rows=rows.filter(x=>x.home===u.dept)}
      const all=o.el.filter(x=>(x.tier||'')===t).length;if(t===''&&!all)continue;
      const open=t===''?(u.grp['']!==0):!!u.grp[t];let inner='';
      if(open){const R=sortR(rows);
        if(R.length>6){for(const d of DEPTS().concat([...new Set(R.map(x=>x.home))].filter(d=>!DEPTS().includes(d)))){const g=R.filter(x=>x.home===d);if(g.length)inner+=`<div class="hb-subl"><span class="hb-depb">${dIcon(d)}${e(d)}</span><span>${g.length} element${g.length===1?'':'s'}</span></div>`+g.map(x=>rowHTML(o,x,1)).join('')}}
        else inner=R.map(x=>rowHTML(o,x)).join('');
        if(also.length)inner+=`<div class="hb-also">Also touches ${e(u.dept)}</div>`+sortR(also).map(x=>rowHTML(o,x)).join('');
        if(!R.length&&!also.length)inner=`<div class="hb-none">Nothing here${u.dept||u.q||u.ess||u.gaps||u.und?' with these filters':''}.</div>`}
      const n=rows.length+also.length;
      h+=`<div class="hb-grp g-${tcls(t)} ${open?'op':''}" data-g="${e(t)}"><button type="button" class="hb-gh" onclick="GroveHat.grp(${a(t)})"><span class="hb-gn">${label}</span><span class="hb-gm">${e(mean)}</span><span class="hb-ct">${n}${n!==all?' of '+all:''}</span></button>${inner}</div>`}
    return h}
  function rowHTML(o,x,inSub){const u=ui();const im=impOf(o,x);const sg=x.imp==null&&im!=null;const pb=gap(x)?'<span class="hb-nopb">No Plan B</span>':x.pb.k==='none'?'<span class="hb-pbok">No Plan B · accepted</span>':x.pb.k?'<span class="hb-pbok">Plan B ✓</span>':'<span></span>';
    return `<button type="button" class="hb-erow ${u.open===x.id?'op':''}" data-el="${e(x.id)}" onclick="GroveHat.open(${a(x.id)})"><span class="hb-nm">${e(x.n)}</span><span class="hb-mk2">${pips(im,'',sg,im?`${im} · ${IM[im][0]}. ${IM[im][1]}`:'')}<span>${inSub?'':dtag(x.home)}</span><span>${essN(x)?`<span class="hb-essn">${essN(x)} Essential</span>`:''}</span>${pb}${(()=>{const n=openN(x.id);return n?`<span class="hb-oi" role="link" tabindex="0" onclick="event.stopPropagation();GroveHat.openItems(${a(x.id)})">${plural(n,'open item')} ›</span>`:''})()}</span></button>`}

  // ---------- the open element (side panel)
  function elPanel(o,x,ed){const u=ui();const im=impOf(o,x),sg=sugImp(o,x);const T0=touches(o,x);const hk=holds();const L=(hk.L[x.id]||[]);const mny=canMoney();
    const unsN=L.filter(k=>k.how==='uns').length,goneN=L.filter(k=>k.how==='gone').length;const nSrv=srvKeys(x).length;
    const kids=o.el.filter(y=>(y.srv.el||[]).includes(x.id)&&(hk.L[y.id]||[]).some(k=>(hk.M[k.key]||{}).el===y.id));
    const TB=[['decide','Decide',''],['serves','Serves',String(nSrv)],['depts','Departments',String(T0.length+1)],...(mny?[['money','Money',unsN||goneN?'!':String(L.length+kids.length)]]:[]),['ref','Reference','']];
    let pt=u.ptab;if(!TB.some(t=>t[0]===pt))pt='decide';
    const cwTag=x.cw?(x.their?`<span class="hb-tag bk">${e(x.cw)} decides</span>`:`<span class="hb-tag">Check with ${e(firstName(x.cw))}</span>`):'';
    const c=x.ck?castNow(x.ck):null;
    const body=pt==='serves'?servesHTML(o,x,ed):pt==='depts'?deptsHTML(o,x,ed,T0):pt==='money'?moneyHTML(o,x,ed,L,kids):pt==='ref'?refHTML(o,x,ed):decideHTML(o,x,ed,im,sg);
    return `<aside class="hb-pan" data-eid="${e(x.id)}"><div class="hb-phd"><button type="button" class="btn s hb-back" onclick="GroveHat.open(null)">‹ All elements</button><input class="hb-en" aria-label="Element name" value="${e(x.n)}" ${ed?'':'disabled'} onchange="GroveHat.set(${a(x.id)},'n',this.value)">${openN(x.id)?`<button type="button" class="btn s" onclick="GroveHat.openItems(${a(x.id)})">${plural(openN(x.id),'open item')} ›</button>`:''}<button type="button" class="btn s" aria-label="Close" onclick="GroveHat.open(null)">✕</button></div>
      <div class="hb-hd"><select aria-label="Home department" ${ed?'':'disabled'} onchange="GroveHat.set(${a(x.id)},'home',this.value)">${DEPTS().concat(DEPTS().includes(x.home)?[]:[x.home]).map(d=>`<option ${x.home===d?'selected':''}>${e(d)}</option>`).join('')}</select>${x.ck?`<span class="hb-cn">Cast now: ${c?`${e(c.name)}${c.union?' · '+e(c.union):''}`:'not booked'}</span><button type="button" class="hb-lk" onclick="GroveShell.tool('people','Casting')">Casting ›</button>`:''}${cwTag}</div>
      <div class="hb-ptabs">${TB.map(([k,t,n])=>`<button type="button" class="${pt===k?'on':''}" onclick="GroveHat.ptab('${k}')">${t}${n&&n!=='0'?`<span class="hb-pn ${n==='!'?'a':''}">${n==='!'?'Pick':n}</span>`:''}</button>`).join('')}</div>
      <div class="hb-pbody">${body}</div>
      ${ed?`<div class="hb-ef"><button type="button" class="btn s" onclick="GroveHat.del(${a(x.id)},this)">Delete element</button></div>`:''}</aside>`}
  function decideHTML(o,x,ed,im,sg){const id=x.id;const dis=ed?'':'disabled';
    const imP=`<span class="hb-pip big">${[1,2,3,4,5].map(i=>`<button type="button" class="${im!=null&&i<=im?(x.imp==null?'s':'f'):''}" ${ed?`onclick="GroveHat.imp(${a(id)},${i})"`:'disabled'} title="${i} · ${IM[i][0]}. ${IM[i][1]}" aria-label="Importance ${i}"></button>`).join('')}</span>`;
    const tq=TIERS.map(([t,q])=>`<button type="button" class="${x.tier===t?'on':''}" ${ed?`onclick="GroveHat.tier(${a(id)},${a(t)})"`:'disabled'}>${kd(t)}<span><b>${e(q)}</b>${e(t)}</span></button>`).join('');
    const RS=reqSug(x,o);const rqE=ed&&rqEd&&rqEd.el===id?rqEd.rid:null;
    const RW=rqRows(x);const many=x.home==='LOCATIONS'&&RW.some(g=>g.place.length>1);const scpN=g=>g.only?g.only.map(setShort).join(' · '):'All sets';
    const reqs=RW.map(r=>rqE===r.id?`<span class="hb-req ${r.lv} ed"><input type="text" id="hbRqEd" aria-label="Reword ${e(r.n)}" value="${e(rqEd.v!=null?rqEd.v:r.n)}" size="${Math.max(8,(rqEd.v!=null?rqEd.v:r.n).length+1)}" oninput="this.size=Math.max(8,this.value.length+1);GroveHat.rqDraft(this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();GroveHat.rqName(${a(id)},${a(r.id)},this.value)}else if(event.key==='Escape'){event.preventDefault();GroveHat.rqEdit(null)}" onblur="if(this.isConnected)GroveHat.rqName(${a(id)},${a(r.id)},this.value)"></span>`
      :`<span class="hb-req ${r.lv}"><button type="button" ${ed?`onclick="GroveHat.rqLv(${a(id)},${a(r.id)})"`:'disabled'} title="${ed?'Click to change':''}">${e(r.n)} · ${LV[r.lv]}</button>${!ed&&many&&r.only?`<span class="hb-scp on">${e(scpN(r))}</span>`:''}${ed?`<button type="button" class="hb-pen" aria-label="Reword ${e(r.n)}" title="Reword" onclick="GroveHat.rqEdit(${a(id)},${a(r.id)})"><svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.2 1.8l2 2L4 10l-2.6.6L2 8z"/></svg></button>${many?`<button type="button" class="hb-scp${r.only?' on':''}" aria-expanded="${!!(rqSc&&rqSc.el===id&&(r.ids.includes(rqSc.rid)||rqSc.w===words(r.n)))}" title="Which sets it is for" onclick="GroveHat.rqScp(${a(id)},${a(r.id)})">${e(scpN(r))}</button>`:''}<button type="button" class="hb-x" aria-label="Remove ${e(r.n)}" onclick="GroveHat.rqDel(${a(id)},${a(r.id)},this)">✕</button>`:''}</span>`).join('')
      +RS.map(r=>`<span class="hb-req sg" title="${e(r.why)}">${e(r.n)} · ${LV[r.lv||'E']}${ed?` <button type="button" onclick="GroveHat.rqAcc(${a(id)},${a(r.k)})">Accept</button> <button type="button" onclick="GroveHat.rqRej(${a(id)},${a(r.k)},this)">Reject</button>`:''}</span>`).join('')+(x.ovr||[]).map(v=>`<div class="ef-ovr">Chosen with an override · ${e(v.rq)} · ${e(v.why)}${v.on?' · '+e(v.on):''}</div>`).join('');
    const pbk=[['2nd','Second choice'],['less','A lesser version'],['none','None · accepted']];const ps=pbSug(o,x);
    const people=crew();const cwIn=x.cw&&!people.some(p=>p.n===x.cw);
    return `<div class="hb-fd"><h4>Importance</h4><div class="hb-irow">${imP}<span class="hb-mean"${x.imp==null&&sg?` title="Suggested from ${e(sg.from)}"`:''}>${im?`${im} · ${IM[im][0]}`:'Not set'}</span></div></div>
      <div class="hb-fd"><h4>How much can it move?</h4><div class="hb-tq">${tq}</div>${x.tier&&ed?`<div class="hb-inl"><button type="button" class="hb-lk" onclick="GroveHat.tier(${a(id)},'')">Not decided yet</button></div>`:''}</div>
      <div class="hb-fd"><h4>${x.ck?'Role description · its requirements':'Requirements'}</h4><div class="hb-reqs">${reqs||'<span class="hb-b">None yet</span>'}</div>${(()=>{if(!ed||!rqSc||rqSc.el!==id)return '';const g=RW.find(z=>z.ids.includes(rqSc.rid))||RW.find(z=>rqSc.w&&words(z.n)===rqSc.w);if(!g||g.place.length<2)return '';const cur=g.only||g.place;
        return `<div class="hb-scrow" role="group" aria-label="Sets for ${e(g.n)}"><span>“${e(g.n)}” is for</span><button type="button" class="${g.only?'':'on'}" aria-pressed="${!g.only}" onclick="GroveHat.rqSet(${a(id)},${a(g.id)},'*')">All sets</button>${g.place.map(k=>`<button type="button" class="${g.only&&cur.includes(k)?'on':''}" aria-pressed="${!!(g.only&&cur.includes(k))}" onclick="GroveHat.rqSet(${a(id)},${a(g.id)},${a(k)})">${e(setShort(k))}</button>`).join('')}<button type="button" class="hb-lk" onclick="GroveHat.rqScp(null,null)">Done</button></div>`})()}${ed?`<div class="hb-inl"><input type="text" aria-label="Add a requirement" placeholder="Add a requirement" value="${e(rqTyped[id]||'')}" oninput="GroveHat.rqTyp(${a(id)},this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();GroveHat.rqAdd(${a(id)},this.value)}"></div>`:''}</div>
      <div class="hb-fd"><h4>Plan B</h4><div class="hb-pbk">${pbk.map(([k,t])=>`<button type="button" class="${x.pb.k===k?'on':''}" ${ed?`onclick="GroveHat.pb(${a(id)},'k',${a(k)})"`:'disabled'}>${t}</button>`).join('')}</div>
        ${x.pb.k==='2nd'||x.pb.k==='less'?`<div class="hb-inl"><input type="text" aria-label="Plan B" value="${e(x.pb.v||'')}" placeholder="${x.pb.k==='2nd'?'Who or what':'What the lesser version is'}" ${dis} onchange="GroveHat.pb(${a(id)},'v',this.value)"></div>`:''}
        ${x.pb.k==='none'?`<div class="hb-inl"><input type="text" aria-label="Reason for no Plan B" value="${e(x.pb.why||'')}" placeholder="Why going without is OK" ${dis} onchange="GroveHat.pb(${a(id)},'why',this.value)"></div>${!T(x.pb.why)?'<div class="hb-amb">A reason is needed</div>':''}`:''}
        ${ps&&ed?`<div class="hb-sgr"><span class="hb-cx sg">${e(ps)}</span><span class="hb-r"><button type="button" class="btn s" onclick="GroveHat.pbUse(${a(id)},${a(ps)})">Use</button></span></div>`:''}
        ${x.pb.k&&ed?`<div class="hb-inl"><button type="button" class="hb-lk" onclick="GroveHat.pb(${a(id)},'k','')">Clear Plan B</button></div>`:''}</div>
      <div class="hb-fd"><h4>Evidence on Screen</h4><div class="hb-inl"><input type="text" aria-label="Evidence on Screen" value="${e(x.ev||'')}" placeholder="What the audience sees if it landed" ${dis} onchange="GroveHat.set(${a(id)},'ev',this.value)"></div>${landHTML(o,(x.srv.sc||[]).map(String),'el:'+id)}</div>
      <div class="hb-fd"><h4>Check with</h4><div class="hb-inl" style="margin:0"><select aria-label="Check with" ${ed&&!x.eth?'':'disabled'} onchange="GroveHat.set(${a(id)},'cw',this.value)"><option value="">No one · you decide</option>${cwIn?`<option selected>${e(x.cw)}</option>`:''}${people.map(p=>`<option value="${e(p.n)}" ${x.cw===p.n?'selected':''}>${e(p.n)} · ${e(p.t)}</option>`).join('')}</select>
        ${x.cw?`<label class="hb-tog"><input type="checkbox" aria-label="Their call" ${x.their?'checked':''} ${dis} onchange="GroveHat.set(${a(id)},'their',this.checked)"> Their call</label>`:''}<label class="hb-tog"><input type="checkbox" aria-label="Ethical or representational" ${x.eth?'checked':''} ${dis} onchange="GroveHat.set(${a(id)},'eth',this.checked)"> Ethical or representational</label></div></div>`}
  function servesHTML(o,x,ed){const id=x.id;const ch=[...(x.srv.sc||[]).map(sc=>['sc:'+sc,`Sc ${sc} · ${scSet2(sc)}`]),...(x.srv.day||[]).map(d=>['day:'+d,dayName(d)]),...(x.srv.el||[]).map(i=>['el:'+i,(elOf(o,i)||{}).n||'An element'])];
    const scO=scKeys().filter(sc=>!(x.srv.sc||[]).includes(sc)).map(sc=>{const d=scDay(sc);return `<option value="sc:${e(sc)}">Sc ${e(sc)} · ${e(scSet2(sc))}${d?' · '+e(dayName(d)):''}</option>`}).join('');
    const dO=dayKeys().filter(d=>!(x.srv.day||[]).includes(d)).map(d=>`<option value="day:${e(d)}">${e(dayName(d))}</option>`).join('');
    const eO=o.el.filter(y=>y.id!==id&&!(x.srv.el||[]).includes(y.id)&&!(y.srv.el||[]).includes(id)).map(y=>`<option value="el:${e(y.id)}">${e(y.n)}</option>`).join('');
    const SS=srvSug(o,x);
    return `<div class="hb-fd"><h4>What it serves</h4>${ch.length?ch.map(([k,t])=>`<span class="hb-srv">${e(t)}${ed?` <button type="button" class="hb-x" aria-label="Remove ${e(t)}" onclick="GroveHat.srvDel(${a(id)},${a(k)},this)">✕</button>`:''}</span>`).join(''):'<span class="hb-b">Nothing</span>'}
      ${ed?`<div class="hb-inl"><select aria-label="Add what it serves" onchange="GroveHat.srvAdd(${a(id)},this.value)"><option value="">+ Serves…</option>${scO?`<optgroup label="Scenes">${scO}</optgroup>`:''}${dO?`<optgroup label="Shoot days">${dO}</optgroup>`:''}${eO?`<optgroup label="Other elements">${eO}</optgroup>`:''}</select></div>`:''}</div>
      ${SS.length?`<div class="hb-fd"><h4>The Grove suggests</h4>${SS.map(([k,t,w])=>`<div class="hb-sgr"><span class="hb-cx sg">${e(t)}</span><span class="hb-why">${e(w)}</span>${ed?`<span class="hb-r"><button type="button" class="btn s" onclick="GroveHat.srvAcc(${a(id)},${a(k)})">Accept</button><button type="button" class="btn s" onclick="GroveHat.srvRej(${a(id)},${a(k)})">Reject</button></span>`:''}</div>`).join('')}</div>`:''}`}
  function deptsHTML(o,x,ed,T0){const id=x.id;const opts=DEPTS().filter(d=>d!==x.home&&!T0.some(t=>t[0]===d)).map(d=>`<option>${e(d)}</option>`).join('');
    return `<div class="hb-fd"><h4>Departments it touches</h4><div class="hb-tchl"><span>${dtag(x.home)}</span><span class="hb-why">Home</span><span></span></div>${T0.map(([d,w])=>`<div class="hb-tchl"><span>${dtag(d)}</span><span class="hb-why">${e(w)}</span>${ed&&(x.hand||[]).includes(d)?`<button type="button" class="hb-x" aria-label="Remove ${e(d)}" onclick="GroveHat.handDel(${a(id)},${a(d)})">✕</button>`:'<span></span>'}</div>`).join('')}
      ${ed&&opts?`<div class="hb-inl"><select aria-label="Add a department" onchange="GroveHat.handAdd(${a(id)},this.value)"><option value="">+ Add a department</option>${opts}</select></div>`:''}</div>`}
  function moneyHTML(o,x,ed,L,kids){const id=x.id;const u=ui();if(!BBready())return `<div class="hb-b">${!canMoney()?'You don’t have access to Budget & Books.':BBready._ld===2?'No budget yet.':'Budget & Books is loading.'}</div>`;const hk=holds();let tot=0,n=0,al=0,def=0;
    const rows=L.map(k=>{if(k.how==='uns')return `<div class="hb-blr uns"><span><b>Which line?</b><br>${k.cand.map(l=>`<button type="button" class="btn s" ${ed?`onclick="GroveHat.lnPick(${a(id)},${a(k.key.slice(1))},${a(l.key)})"`:'disabled'}>${e(acctFull(l.a))} <small>${e(l.a)}</small> · ${e(lineLabel(l))}${(()=>{const m=lineAmt(l);return m.unp?'':' · '+money(m.t)})()}</button>`).join('')}</span><span></span><span class="hb-rl o">Not sure</span></div>`;
      const l=k.line;if(k.how==='gone')return `<div class="hb-blr gone"><span><b>${e(l.d||'A line')}</b><br><span class="hb-an">Not in this budget version</span></span><span class="hb-amt"></span><span>${ed?`<button type="button" class="btn s" onclick="GroveHat.lnDel(${a(id)},${a(k.key)},this)">Remove</button>`:''}</span></div>`;
      const held=(hk.M[k.key]||{}).el;const kid=held&&held!==id&&kids.some(y=>y.id===held);if(kid)return '';
      const m=lineAmt(l);if(!m.unp){if(m.def)def+=m.t;else tot+=m.t}n++;if(m.allow)al++;const own=held===id;const sh=isShared(x,k);const kn=known(x);
      return `<div class="hb-blr"><span><button type="button" class="hb-lk" onclick="GroveHat.goLine(${a(l.a)},${a(l.id)},${a(l.sub||'')})"><b>${e(lineLabel(l))}</b></button><br><span class="hb-an">${e(acctFull(l.a))} <small>${e(l.a)}</small></span>${!own?`<br><span class="hb-an">Paid from ${e(acctFull(l.a))} to serve ${e(x.n)}</span>`:''}${sh&&ed&&own?`<br><button type="button" class="btn s" style="margin-top:4px" onclick="GroveHat.breakOut(${a(id)},${a(k.key)})">Break out its cost</button>`:''}${sh&&own&&(x.tier==='Protect'||x.tier==='Fixed')?`<br><span class="hb-an">${kn!=null?`The Cap Solver won’t cut it below ${money(kn)}`:'The Cap Solver asks before cutting it'}</span>`:''}</span>
        <span class="hb-amt">${m.unp?'Unpriced':`${m.allow?'about ':''}${money(m.t)}${m.def?' deferred':''}`}</span><span class="hb-rlc"><span class="hb-rl ${own?'h':''}" title="${own?`Paid from ${e(x.home)}, its home department`:`Paid from ${e(acctDept(l.a))}, another department`}">${own?'Direct cost':'Related cost'}</span>${ed&&(k.how==='hand'||k.how==='pick'||k.how==='name'||k.how==='loc'||k.how==='person'||k.how==='nd')?`<button type="button" class="hb-x" aria-label="Unlink ${e(lineLabel(l))}" onclick="GroveHat.lnDel(${a(id)},${a(k.key)},this)">✕</button>`:''}</span></div>`}).join('');
    const kr=kids.map(y=>{const yl=(hk.L[y.id]||[]).filter(k=>(hk.M[k.key]||{}).el===y.id);let s=0;yl.forEach(k=>{const m=lineAmt(k.line);if(!m.unp&&!m.def)s+=m.t});tot+=s;return `<div class="hb-blr"><span><button type="button" class="hb-lk" onclick="GroveHat.goEl(${a(y.id)})">${e(y.n)}</button><br><span class="hb-an">its own element · ${yl.length} line${yl.length===1?'':'s'}</span></span><span class="hb-amt">${money(s)}</span><span class="hb-rl o">Its own element</span></div>`}).join('');
    const LS=allLines();const accs=[...new Set(LS.map(l=>l.a))].sort();
    const picker=u.addLn===id?`<div class="hb-inl"><select aria-label="Pick a line" onchange="GroveHat.lnAdd(${a(id)},this.value)"><option value="">Pick a line or item…</option>${accs.map(ac=>`<optgroup label="${e(acctFull(ac))} · ${e(ac)}">${LS.filter(l=>l.a===ac&&!L.some(k=>k.key===l.key)).map(l=>`<option value="${e(l.key)}">${e(lineLabel(l))}</option>`).join('')}</optgroup>`).join('')}</select><button type="button" class="btn s" onclick="GroveHat.lnHand(null)">Cancel</button></div>`:ed?`<div class="hb-inl"><button type="button" class="btn s" onclick="GroveHat.lnHand(${a(id)})">+ Link a line by hand</button></div>`:'';
    return `<div class="hb-fd"><h4>Budget lines</h4>${rows||kr?`<div class="hb-bl">${rows}${kr}<div class="hb-tot"><span>${e(x.n)}: ${[tot||!def?`${al?'about ':''}${money(tot)}`:'',def?`${money(def)} deferred`:''].filter(Boolean).join(' + ')} across ${n+kids.length} line${n+kids.length===1?'':'s'}${al?` · ${al} allowance${al===1?'':'s'}`:''}</span></div></div>`:'<div class="hb-b">No budget lines found.</div>'}${picker}</div>`}
  function refHTML(o,x,ed){const u=ui();const st=status(x);const scs=(x.srv.sc||[]).filter(sc=>SCN()[sc]);const w=keyWord(x);
    const who=x.ck?T(((typeof CAST!=='undefined'&&CAST[x.ck])||{}).ch).toUpperCase():'';
    const mention=b=>{if(who)return (b.k==='c'&&b.who===who)||new RegExp('\\b'+roleName(x.ck)+'\\b','i').test(b.t);return w.length>3&&new RegExp('\\b'+w+'s?\\b','i').test(b.t)};
    const hl=t=>{let s=e(t);const ww=x.ck?roleName(x.ck):w;if(ww&&ww.length>3)s=s.replace(new RegExp('\\b('+ww.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+(x.ck?'':'s?')+')\\b','gi'),'<mark>$1</mark>');return s};
    const page=(sc,ex)=>{const B=blocks(scriptOf(sc));if(!B.length)return '<div class="hb-b">No script text for this scene.</div>';let keep=B.map((b,i)=>i);
      if(ex){const hit=B.map((b,i)=>mention(b)?i:-1).filter(i=>i>=0);if(hit.length){const K=new Set([0]);hit.forEach(i=>{for(let j=i-2;j<=i+2;j++)if(j>=0&&j<B.length)K.add(j)});keep=[...K].sort((p,q)=>p-q)}}
      let out='',prev=-1;keep.forEach(i=>{if(prev>=0&&i>prev+1)out+='<div class="sp-gap">· · ·</div>';out+=`<div class="sp-${B[i].k}">${hl(B[i].t)}</div>`;prev=i});if(keep.length&&keep[keep.length-1]<B.length-1)out+='<div class="sp-gap">· · ·</div>';
      const cut=keep.length<B.length;return `<div class="hb-scp">${out}</div>${cut||u.full===sc?`<div class="hb-inl" style="margin:0 0 4px"><button type="button" class="hb-lk" onclick="GroveHat.full(${a(sc)})">${u.full===sc?'Only where it’s mentioned':'Full scene'}</button></div>`:''}`};
    const pg=sc=>page(sc,u.full!==sc);
    const head=sc=>`<b>Sc ${e(sc)} · ${e(scSet2(sc))}${scDay(sc)?' · '+e(dayName(scDay(sc))):''}</b>${scW(o,sc)?pips(scW(o,sc),'',false,`${scW(o,sc)} · ${WM[scW(o,sc)][0]}`):''}`;
    const landL=sc=>{const L=((o.sw[sc]||{}).land||[]).filter(Boolean);return L.length?`<div class="hb-rml"><b>Must land</b><ul class="hb-ml">${L.map(l=>`<li>${e(l)}</li>`).join('')}</ul></div>`:''};
    let script;if(!scs.length)script='<div class="hb-b">It serves no scene.</div>';
    else{const rv=x.ck&&u.rv==='lines'?'lines':'sc';const seg=x.ck?`<div class="hb-pbk" style="margin-bottom:8px"><button type="button" class="${rv==='sc'?'on':''}" onclick="GroveHat.rv('sc')">Scenes</button><button type="button" class="${rv==='lines'?'on':''}" onclick="GroveHat.rv('lines')">${e(roleName(x.ck))}’s lines</button></div>`:'';
      if(rv==='lines'){const Ls=[];scs.slice().sort((p,q)=>parseFloat(p)-parseFloat(q)).forEach(sc=>{blocks(scriptOf(sc)).forEach(b=>{if(b.k==='d'&&b.who===who)Ls.push([sc,b.t])})});
        script=seg+(Ls.length?`<div class="hb-scp">${Ls.map(([sc,t],i)=>`${i===0||Ls[i-1][0]!==sc?`<div class="sp-h">SC ${e(sc)} · ${e(scSet2(sc).toUpperCase())}</div>`:''}<div class="sp-c">${e(who)}</div><div class="sp-d">${e(t)}</div>`).join('')}</div>`:`<div class="hb-b">${e(roleName(x.ck))} has no lines.</div>`)}
      else if(scs.reduce((s,sc)=>s+(+(SCN()[sc]||{}).e8||8),0)<=8)script=seg+scs.map(sc=>`<div class="hb-rfs"><div class="hb-irow">${head(sc)}</div>${pg(sc)}${landL(sc)}</div>`).join('');
      else{const R=scs.slice().sort((p,q)=>scW(o,q)-scW(o,p)||parseFloat(p)-parseFloat(q));
        script=seg+`<div class="hb-rsl">${R.map(sc=>{const op=u.rsc===sc;const l1=((o.sw[sc]||{}).land||[]).filter(Boolean)[0]||'';return `<button type="button" class="hb-rsr ${op?'op':''}" onclick="GroveHat.rsc(${a(sc)})"><span>${head(sc)}</span>${l1?`<span class="hb-rsm">${e(l1)}</span>`:''}</button>${op?`<div class="hb-rsp">${pg(sc)}${landL(sc)}</div>`:''}`}).join('')}</div>`}}
    const F=files(x.id);const c=x.ck?castNow(x.ck):null;const LK=c&&c.links?Object.entries(c.links).filter(([k,v])=>v):[];const LKN={head:'Headshot',res:'Résumé',reel:'Reel',tape:'Self-tape'};
    return `${st?`<div class="hb-fd"><h4>Status</h4><div class="hb-irow"><span class="hb-tag bk">${e(st[0])}</span><span class="hb-mean">${e(st[1])}</span></div></div>`:''}
      <div class="hb-fd"><h4>Script</h4>${script}</div>
      <div class="hb-fd"><h4>Files</h4>${F.length||LK.length?`<div class="hb-rfl">${LK.map(([k,v])=>`<div><a href="${e(/^https?:/.test(v)?v:'https://'+v)}" target="_blank" rel="noopener"><b>${e(LKN[k]||k)} · ${e(c.name)}</b>${window.GROVE_AR||''}</a><span>Casting</span></div>`).join('')}${F.map(f=>`<div><button type="button" class="hb-lk" onclick="GroveHat.fileOpen(${a(f.id)})">${e(f.n)}</button><span>${/pdf/.test(f.m)?'PDF':'Image'}${ed?` <button type="button" class="hb-x" aria-label="Remove ${e(f.n)}" onclick="GroveHat.fileDel(${a(f.id)},this)">✕</button>`:''}</span></div>`).join('')}</div>`:'<div class="hb-b">None attached.</div>'}${ed?`<div class="hb-inl"><button type="button" class="btn s" onclick="GroveHat.fileAdd(${a(x.id)})">+ Attach a file</button></div>`:''}</div>`}
  const files=id=>recs(/^phf~/).filter(r=>r.d&&r.d.el===id).map(r=>({id:r.id,n:r.d.n,m:r.d.m||'',at:r.d.at})).sort((p,q)=>(p.at||0)-(q.at||0));

  // =====================================================================================================================
  // THE OPTION ENGINE (Dec 14, plan of 3:25 PM + her answers of 3:45 – 3:51 PM). ONE place works out what a change does.
  // In: a recipe (building blocks with values) on a scene. Out: tiles, one per area that changes (drawn by the kind of
  // measure; anything that fits no drawing is a plain before → after tile, never dropped) · the FIT against the
  // requirements of the elements it touches · the scene's must-land lines (marked by a person, never calculated) · the
  // departments it changes with the person asked · the areas checked with no change · what it HOLDS.
  // Fit is a degree per criterion: Meets · Close · Misses, Not checked until someone looks. The answer is recorded ONCE,
  // in the thing's home (a Scouting candidate's `fit`, a Casting candidate's `fit`, a Need's `fit`; key = element id + '.'
  // + requirement id, + '@' + area where a place has more than one area in play), and every option reads it. The Grove
  // fills what it already holds (free days, union, minor, travel minutes, scout report lines, release, permits, the
  // Schedule's times and light windows) and proposes from notes, dotted until someone answers.
  // NOTHING is dropped or blocked for missing an Essential: it shows what it misses, ranks below what fits, is never
  // suggested or recommended while something that fits exists, and choosing it takes a one-line override reason (logged;
  // the requirement stays as written). Only a Fixed limit or a rule holds anything (her Scenarios Apply rule).
  // The Brief's "Try it on", every Squeeze option and the homes' fit lines all run through this section.
  // =====================================================================================================================
  const BLOCKS=[['Place and time',[['room','Move to a room or location','place'],['ie','Interior or exterior','ie'],['tod','Time of day','tod'],['day','Shoot day','day']]],
    ['People',[['castout','Take a cast member out','role'],['bg','Background count','num'],['double','Swap for a double','role']]],
    ['Things',[['add','Add a prop, wardrobe, vehicle, animal or gear','thing+'],['rem','Remove a prop, wardrobe, vehicle, animal or gear','thing']]],
    ['Shooting',[['slot','Where in the day','slot'],['setups','Setups','num'],['e8','Length in eighths','num'],['light','Lighting','light'],['pickup','Send part to a small-unit pickup','text']]],
    ['Tags',[['tagadd','Add a tag','tag'],['tagrem','Remove a tag','tag']]],
    ['Words',[['words','Needs new words',''],['cutl','Cut existing lines','text'],['cutsc','Cut the scene',''],['other','Something else','text']]]];
  // a tag or thing that carries the Schedule's element time (P.elem), so taking it out saves that time (E3, Dec 15)
  const TAGEL={stunts:'Stunts',animals:'Animals',vehicles:'Vehicles',intimacy:'Intimacy',minors:'Minors',fire:'Special effects'};
  const BLK={};BLOCKS.forEach(([g,L])=>L.forEach(([k,n,t])=>BLK[k]={n,t,g}));
  // C (Dec 15): the building blocks the catches use to turn a sentence option into a recipe. Not offered in the builder's list:
  // each carries what a catch knows ("<id>|<how>"); the engine works out what it does like any other block.
  const PLANBLK=[['shot','Drop or shave a shot','shot'],['meal','Move the meal','meal'],['callsh','Move a day’s call','callsh'],['travel','Change the travel plan','travel'],['need','Change a Need','need'],['filing','A school filing','filing'],['ms','Move a milestone','ms'],['crew','Give it to someone','crew'],['permit','A permit','permit'],['agree','Change the agreement','agree']];
  PLANBLK.forEach(([k,n,t])=>BLK[k]={n,t,g:'Plan',hid:1});
  const HOWN={drop:'Drop it',fold:'Fold it into another setup',rig:'A simpler rig or move',cheat:'A lighting cheat instead of a turnaround',takes:'One take fewer'};
  const PRIN={E:'Essential',W:'Want',I:'If time'};
  const shotPri=id=>safe(()=>((H().get('prio')||{}).d||{}).pri[id],'')||'';
  // what the Sequencer times a shot at, and what a shave saves of it (its own numbers; nothing invented)
  function shotTime(id){const s=safe(()=>SEQ.shots[id],null);if(!s)return null;const d=scDay(String(s.sc));if(!d)return null;const C=safe(()=>seqCalc(d),null);const o=C&&C.rows.find(x=>x.r&&x.r.t==='SHOT'&&x.r.id===id);if(!o)return null;
    const rf=C.rows.find(x=>x.r&&x.r.t==='SHOT'&&x.kind==='reframe'&&x.L===o.L);return {s,d,o,tot:o.tot||0,v:o.v||{},kind:o.kind,reframeL:rf?(rf.v||{}).l:null}}
  function shaveMin(T_,how){if(!T_)return null;const v=T_.v;if(how==='drop')return T_.tot;if(how==='fold')return (+v.l||0)+(+v.r||0);if(how==='rig')return +v.r||0;
    if(how==='cheat')return T_.kind==='turn'&&T_.reframeL!=null?Math.max(0,(+v.l||0)-T_.reframeL):null;if(how==='takes'){const n=+T_.s.tk||3;return n>1?Math.round((+v.k||0)/n):null}return null}
  const shotN=s=>s?`${s.sc}${s.sh||''}`:'';
  const TAGS=()=>safe(()=>(isNYU()?GroveSpecial.RISK.map(r=>[r[0],GroveSpecial.RISK_SHORT[r[0]]||r[1]]):GroveSpecial.SAFE.map(r=>[r[0],r[1]])),[]);
  const tagName=k=>{const t=TAGS().find(x=>x[0]===k);return t?t[1]:k};
  const LIGHTS=['Natural light','Minimal lighting','Full lighting'];
  const lightN=s=>safe(()=>lightOf(s),'')||s.light||'Full lighting';
  const bgOf=s=>Math.max(+s.bg||0,parseInt(String((s.d||{})['Background']||(s.d||{})['Extras']||'').match(/\d+/)||0,10)||0);
  const maxDay=()=>Math.round((safe(()=>P.maxDay,12)||12)*60);const dayRule=()=>`${+(maxDay()/60).toFixed(2)}-hour day`;
  const realLight=s=>window.GroveSun?GroveSun.real(s):(s.rl?s.rl==='real':/EXT/.test(s.ie||'')&&/^(MAGIC HOUR|DUSK)$/i.test(String(s.dn||'').trim()));

  // ---------- real places and things (a typed word can't be read against anything)
  const candName=c=>T(c.name)||'Unnamed place';
  const candAreas=c=>[...new Set([...((c.lockSets&&c.lockSets.length?c.lockSets:c.sets)||[]),...(c.areas||[])].map(T).filter(Boolean))];
  function places(){const out=[];const C=scouts().filter(c=>c.stage!=='Dropped');const used=new Set();
    Object.keys(LOCS_()).sort().forEach(n=>{const c=C.find(z=>z.loc===n&&z.stage==='Locked')||null;if(c)used.add(c.id);out.push({v:'loc:'+n,n,loc:n,c,g:'Shooting Locations'})});
    C.filter(c=>!used.has(c.id)).forEach(c=>out.push({v:'cand:'+c.id,n:candName(c),loc:c.loc&&LOCS_()[c.loc]?c.loc:'',c,g:'Scouting'}));return out}
  function placeOfV(v){v=String(v||'');if(!v)return null;const at=v.indexOf('@');const base=at<0?v:v.slice(0,at),area=at<0?'':v.slice(at+1);const p=places().find(x=>x.v===base);const nm=base.replace(/^(loc|cand):/,'');
    return p?Object.assign({},p,{area,full:p.n+(area?' · '+tc(area.replace(/^.*?\s+[–-]\s+/,'')):'')}):{v,n:nm,loc:'',c:null,area:'',full:nm,typed:1}}
  function curPlace(sc){const s=SCN()[sc]||{};if(!s.loc)return null;const p=places().find(x=>x.loc===s.loc);return p?Object.assign({},p,{area:T(s.set),full:p.n}):{v:'loc:'+s.loc,n:s.loc,loc:s.loc,c:null,area:T(s.set),full:s.loc}}
  function thingsOf(sc){const s=SCN()[sc]||{};const out=[];const EL_=typeof EL==='object'&&EL?EL:{};
    (s.els||[]).forEach(id=>{const x=EL_[id];if(x&&T(x.name))out.push({v:'el:'+id,n:T(x.name),cat:x.cat||''})});
    needs().forEach(n=>{if(n.cut)return;if(ndScsAll(n).includes(String(sc))&&!out.some(z=>words(z.n)===words(n.n)))out.push({v:'nd:'+n.id,n:n.n,cat:n.dept||'',nd:n})});return out}
  function thingOfV(v){v=String(v||'');if(/^el:/.test(v)){const x=(typeof EL==='object'&&EL&&EL[v.slice(3)])||null;const nd=x?needs().find(n=>String(n.el)===v.slice(3)||words(n.n)===words(x.name)):null;return x?{n:T(x.name),cat:x.cat||'',nd:nd||null}:{n:v.slice(3),cat:''}}
    if(/^nd:/.test(v)){const n=needOf(v.slice(3));return n?{n:n.n,cat:n.dept||'',nd:n}:{n:'A Need that was removed',cat:''}}return {n:v,cat:'',typed:1}}

  // ---------- fit: Meets · Close · Misses · Not checked
  const FITN={m:'Meets',c:'Close',x:'Misses','':'Not checked'};
  const FITM={m:'✓',c:'≈',x:'✕','':'?'};
  const fitKey=(x,r,area)=>x.id+'.'+r.id+(area?'@'+area:'');
  const reqsOf=x=>rqRows(x).filter(r=>r.lv!=='O'&&T(r.n));
  const minsOf=t=>{t=String(t||'').toLowerCase();let m=0,hit=0;const h=/(\d+(?:\.\d+)?)\s*(?:hrs?|hours?|h)\b/.exec(t);if(h){m+=parseFloat(h[1])*60;hit=1}const mi=/(\d+)\s*(?:mins?|minutes?|m)\b/.exec(t);if(mi){m+=+mi[1];hit=1}if(!hit&&/^\s*\d+\s*$/.test(t)){m=+t;hit=1}return hit?Math.round(m):null};
  const clkOf=t=>{const m=/(\d{1,2})(?::(\d\d))?\s*([ap])\.?m\b/i.exec(String(t||''));if(!m)return null;let h=+m[1]%12;if(/p/i.test(m[3]))h+=12;return h*60+(+(m[2]||0))};
  const sigW=t=>words(t).replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w.length>2&&!/^(the|and|for|with|from|that|this|has|have|are|its|not)$/.test(w));
  let ENGE=null;const curE=()=>{const now=Date.now();if(ENGE&&now-ENGE.at<400)return ENGE.E;const E=safe(()=>schedE(),null)||{L:{},res:[],ct:{}};ENGE={at:now,E};return E};
  const rowOf=(L,d,sc)=>{const R=((L||{})[d]||{}).rows||[];const rs=R.filter(r=>r.t==='STRIP'&&String(r.sc)===String(sc));return rs.length?[rs[0].start,rs[rs.length-1].end]:null};
  const LWORD=/\b(dusk|dawn|magic hour|golden hour|sunset|sunrise|morning)\b/i;
  // a requirement about a clock time or a light window is read from the Schedule (the what-if's times when there is one)
  function timeFit(o,x,r,ctx,onlySc){const n=T(r.n);ctx=ctx||{};const L=ctx.L||curE().L;const scs=onlySc?[String(onlySc)]:ctx.sc?[String(ctx.sc)]:[...new Set([...(x.srv.sc||[]),...(x.srv.day||[]).flatMap(dayScs),...(x.lk?locScs(x.lk):[])].map(String))];
    const bf=/\b(before|by|until)\b[^0-9]*(\d{1,2}(?::\d\d)?\s*[ap]\.?m\b)/i.exec(n),af=/\bafter\b[^0-9]*(\d{1,2}(?::\d\d)?\s*[ap]\.?m\b)/i.exec(n);const lw=LWORD.exec(n)||(onlySc?LWORD.exec(String((SCN()[onlySc]||{}).dn||'')):null);
    if(!bf&&!af&&!lw)return null;let any=0,bad='',good='';
    scs.forEach(sc=>{const d=String(ctx.sc)===String(sc)&&ctx.day?ctx.day:scDay(sc);if(!d||(ctx.cut&&String(ctx.sc)===String(sc)))return;const rw=rowOf(L,d,sc);if(!rw)return;any=1;const run=`Sc ${sc} runs ${mClk(rw[0])} – ${mClk(rw[1])}, ${dayName(d)}`;let ok=true;
      if(bf)ok=rw[1]<=clkOf(bf[2]);else if(af)ok=rw[0]>=clkOf(af[1]);
      else{const nm=lw[1].toUpperCase().replace('GOLDEN HOUR','MAGIC HOUR');if(nm==='MORNING')ok=rw[1]<=12*60;else{const W=safe(()=>GroveSun.windows(d,nm,sc),[])||[];if(!W.length){any=0;return}ok=W.some(([p,q])=>(rw[0]>=p&&rw[1]<=q)||(rw[0]+1440>=p&&rw[1]+1440<=q))}}
      if(ok)good=good||run;else bad=bad||run});
    if(!any)return null;return {v:bad?'x':'m',src:'auto',why:'From the Schedule · '+(bad||good)}}
  // what The Grove already holds about a place, a person or a thing
  function autoFit(o,x,r,S,ctx){const n=T(r.n),l=n.toLowerCase();const A=(v,why)=>({v,src:'auto',why}),G=(v,why)=>({v,src:'sug',why});
    const sgL=/^light:(.+)$/.exec(r.sg||'');
    if(x.home!=='CAST'&&(sgL||/\b(before|by|until|after)\b[^0-9]*\d{1,2}(:\d\d)?\s*[ap]\.?m\b/i.test(n)||LWORD.test(n))){const t=timeFit(o,x,r,ctx,sgL&&sgL[1]);if(t)return t}
    if(S.k==='person'){const c=S.c||{};const ds=[...new Set(castScs(S.ck).map(scDay).filter(Boolean))];
      if(/\b(free|available)\b/.test(l)&&ds.length){const dd=c.days||{};if(ds.some(d=>dd[d]==='no'))return A('x','From Casting · not free '+ds.filter(d=>dd[d]==='no').map(dayName).join(', '));if(ds.every(d=>dd[d]==='free'))return A('m','From Casting · free every shoot day');return null}
      if(/\bnon[- ]?union\b/.test(l)){if(!T(c.union)||/eligible/i.test(c.union))return null;return /non/i.test(c.union)?A('m','From Casting · '+c.union):A('x','From Casting · '+c.union)}
      if(/\b(sag|aftra|union|equity)\b/.test(l)){if(!T(c.union)||/eligible/i.test(c.union))return null;return /non/i.test(c.union)?A('x','From Casting · '+c.union):A('m','From Casting · '+c.union)}
      if(/\b(adult|18\s*\+|over 18|18 or over|not a minor)\b/.test(l))return c.minor?A('x','From Casting · under 18'):A('m','From Casting · not marked under 18');
      if(/\b(minor|under 18|child)\b/.test(l))return c.minor?A('m','From Casting · under 18'):null;
      if(/\blocal\b/.test(l))return c.hire==='Travels'?A('x','From Casting · travels'):A('m','From Casting · local hire');
      const sk=words(((c.info||{}).skills||'')+' '+(c.home||''));const W=sigW(n);if(W.length&&sk&&W.every(w=>sk.includes(w)))return G('m','Their skills say “'+T((c.info||{}).skills)+'”');
      return null}
    if(S.k==='place'){const c=S.c;const loc=S.loc&&LOCS_()[S.loc]?LOCS_()[S.loc]:null;
      const within=/\bwithin\s+(\d+)\s*(?:min|minutes)\b/.exec(l)||/\b(\d+)\s*(?:min|minutes)\s+(?:or less|max)\b/.exec(l);
      if(within&&c){const other=/\bother\b|\bnext location\b/.test(l);const src=other?c.other:c.meet;const m=minsOf(src);if(m!=null)return A(m<=+within[1]?'m':'x',`From Scouting · ${other?'to the other location':'from the Crew Meet'} ${hmS(m)}`);return null}
      if(/\b(free|available)\b/.test(l)&&c){const ds=[...new Set(((ctx&&ctx.scs)||placeScs(S)).map(sc=>ctx&&String(ctx.sc)===String(sc)&&ctx.day?ctx.day:scDay(sc)).filter(Boolean))];const f=c.free||{};if(ds.length){if(ds.some(d=>f[d]==='n'))return A('x','From Scouting · not free '+ds.filter(d=>f[d]==='n').map(dayName).join(', '));if(ds.every(d=>f[d]==='y'))return A('m','From Scouting · free '+ds.map(dayName).join(', '))}return null}
      if(/\b(release|agreement)\b.*\b(signed|in hand)\b|\bsigned\b.*\b(release|agreement)\b/.test(l)&&loc){const v=safe(()=>GroveClear.locSt(S.loc),loc.rel);return v==='Signed'?A('m','From Locations · release signed'):A('x','From Locations · release '+(v==='Sent'?'sent, not signed':'not sent'))}
      if(/\bpermit\b/.test(l)&&S.loc){const Pm=safe(()=>GroveClear.permitsFor(S.loc),[])||[];if(Pm.length)return Pm.every(p=>/approved|in hand|issued/i.test(p.st||''))?A('m','From Clearances · '+Pm.map(p=>p.n).join(', ')):A('x','From Clearances · '+Pm.map(p=>`${p.n} ${String(p.st||'').toLowerCase()}`).join(', '))}
      if(c){const LL=Object.values(c.rep||{}).flat().filter(z=>z&&T(z.l));const hit=LL.find(z=>{const a2=T(z.l).toLowerCase();return a2.length>3&&(l.includes(a2)||a2.includes(l))});
        if(hit){if(hit.s==='ok')return A('m','From its scout report · '+hit.l+' OK'+(hit.n?' · '+hit.n:''));if(hit.s==='p')return A('x','From its scout report · '+hit.l+' is a problem'+(hit.n?' · '+hit.n:''));return null}
        const W=sigW(n);const notes=words(LL.map(z=>z.n||'').join(' · ')+' · '+(c.address||'')+' · '+candName(c)+' · '+(c.areas||[]).join(' '));
        if(W.length&&W.every(w=>notes.includes(w))){const neg=new RegExp('\\b(no|not|without|isn’t|isn\'t)\\s+(a |an |any |the )?'+W[0]).test(notes);return G(neg?'x':'m','Its scout notes mention it')}}
      return null}
    if(S.k==='need'){const nd=S.n||{};const W=sigW(n);const tx=words((nd.n||'')+' '+(nd.notes||'')+' '+(nd.note||''));if(W.length&&W.every(w=>tx.includes(w)))return G('m','The Need’s own words say it');return null}
    return null}
  const placeScs=S=>{const sets=new Set(S.area?[T(S.area)]:S.c?candAreas(S.c):[]);return scKeys().filter(sc=>{const s=SCN()[sc]||{};return (S.loc&&s.loc===S.loc)||sets.has(T(s.set))})};
  function subjEls(o,S,ctx){if(S.k==='person')return o.el.filter(x=>String(x.ck)===String(S.ck));if(S.k==='need')return o.el.filter(x=>(x.nd||[]).includes(S.n.id));
    const scs=new Set(((ctx&&ctx.scs)||placeScs({c:S.c,loc:S.loc,area:''})).map(String));return o.el.filter(x=>x.home==='LOCATIONS'&&(((x.srv.sc||[]).some(s=>scs.has(String(s))))||(x.lk&&locScs(x.lk).some(s=>scs.has(String(s))))||(!ctx&&x.lk&&S.loc&&x.lk===S.loc)))}
  // where a requirement is asked on a place: once ('') when it is for every set the candidate covers, else once per set it is for
  function fitAreas(x,r,S){if(S.k!=='place')return [''];const A=S.c?candAreas(S.c):[];const only=r.only?new Set(r.only.map(setK)):null;
    let L;if(A.length<2){if(only&&A.length&&!A.some(a=>only.has(setK(a))))return [];L=['']}else{const rel=only?A.filter(a=>only.has(setK(a))):A;L=!rel.length?[]:rel.length===A.length?['']:rel}
    if(S.part==='place')return L.filter(a=>!a);if(S.part==='set')return L.filter(a=>a&&setK(a)===setK(S.area));if(S.area&&A.length>1)return L.filter(a=>!a||setK(a)===setK(S.area));return L}
  function fitRead(o,x,r,S,ctx,area){const rc=S.k==='need'?S.n:S.c;const F_=(rc&&rc.fit)||{};if(area===undefined)area=S.k==='place'&&S.c&&S.area&&candAreas(S.c).length>1?S.area:'';
    let hv=F_[fitKey(x,r,area)];
    // a mark made before the place shared its requirements: any member's, on any of its sets (two different → the worse)
    if(!hv&&S.k==='place'){const A=area?[area]:['',...(S.c?candAreas(S.c):[])];(r.ids||[r.id]).forEach(id=>A.forEach(a=>{const v=F_[x.id+'.'+id+(a?'@'+a:'')];if(v&&(VR[v]||0)>(VR[hv]||0))hv=v}))}
    if(hv)return {v:hv,src:'you',why:''};return autoFit(o,x,r,S.k==='place'?Object.assign({},S,{area}):S,ctx)||{v:'',src:'',why:''}}
  function fitList(o,S,ctx){const out=[];subjEls(o,S,ctx).forEach(x=>reqsOf(x).forEach(r=>fitAreas(x,r,S).forEach(ar=>{const f=fitRead(o,x,r,S,ctx,ar);
      out.push({key:fitKey(x,r,ar),el:x.id,eln:x.n,eth:!!x.eth,rid:r.id,n:r.n,lv:r.lv,v:f.v||'',src:f.src||'',why:f.why||'',area:ar,on:S.k==='place'?(S.c?candName(S.c):S.loc||''):S.k==='person'?((S.c||{}).name||''):((S.n||{}).n||'')})})));return out}
  function fitSum(L){const E=L.filter(f=>f.lv==='E'),Pf=L.filter(f=>f.lv==='P');const pt=f=>f.v==='m'?1:f.v==='c'?.5:0;const tot=E.length*2+Pf.length;
    return {n:L.length,m:L.filter(f=>f.v==='m').length,c:L.filter(f=>f.v==='c'),x:L.filter(f=>f.v==='x'),u:L.filter(f=>!f.v),essX:E.filter(f=>f.v==='x'),essU:E.filter(f=>!f.v),essC:E.filter(f=>f.v==='c'),prefX:Pf.filter(f=>f.v==='x'),hasE:E.length>0,
      score:tot?(E.reduce((s,f)=>s+2*pt(f),0)+Pf.reduce((s,f)=>s+pt(f),0))/tot:null}}
  // "Meets 4 of 5 · close on Age 28 to 35" — the line beside a candidate or a place
  function fitText(L){if(!L.length)return '';const s=fitSum(L);const b=[`Meets ${s.m} of ${s.n}`];if(s.c.length)b.push('close on '+s.c.map(f=>f.n).join(', '));if(s.x.length)b.push('misses '+s.x.map(f=>f.n).join(', '));if(s.u.length)b.push(`${s.u.length} not checked`);return b.join(' · ')}
  // the one line an option carries
  function essLine(L){if(!L.length)return null;const s=fitSum(L);const q=A=>A.map(f=>'“'+f.n+'”').join(', ');
    if(s.essX.length)return {k:'x',t:'Misses Essential '+q(s.essX)+(s.essU.length?' · not checked '+q(s.essU):'')};
    if(s.essU.length)return {k:'u',t:'Not checked · '+s.essU.map(f=>f.n+(f.on?' · '+f.on:'')).join(' · ')};
    const b=[];if(s.essC.length)b.push('close on '+q(s.essC));if(s.prefX.length)b.push('misses Preferred '+q(s.prefX));
    if(!s.hasE)return s.prefX.length?{k:'p',t:'Misses Preferred '+q(s.prefX)}:s.u.length?{k:'u',t:'Not checked · '+s.u.map(f=>f.n).join(' · ')}:{k:'ok',t:'Meets what it needs'};
    return {k:b.length?'p':'ok',t:'Meets every Essential'+(b.length?' · '+b.join(' · '):'')}}
  const fitChips=L=>L.map(f=>`<span class="ef-c ${f.lv} v${f.v||'u'}${f.src==='sug'?' sg':''}" title="${e(f.eln+' · '+LV[f.lv]+' · '+FITN[f.v||'']+(f.why?' · '+f.why:''))}" data-why="${e(f.eln+' · '+FITN[f.v||'']+(f.why?' · '+f.why:''))}"><i>${FITM[f.v||'']}</i>${e(f.n)}</span>`).join('');

  // ---------- drawings, by the kind of measure (the mock's library)
  const DR={
    move:(x,y)=>`<div class="et-mv"><span class="et-c todo">${e(x)}</span><b>→</b><span class="et-c nw">${e(y)}</span></div>`,
    chips:L=>`<div class="et-ch">${L.map(([t,st])=>`<span class="et-c ${st||'todo'}">${e(t)}</span>`).join('')}</div>`,
    dur:(v,lim,lab)=>{const sc=Math.max(v,lim)*1.25||1;return `<div class="et-g"><span class="et-gl">${e(lab)}</span><div class="et-gb"><i style="width:${Math.min(v,lim)/sc*100}%"></i>${v>lim?`<i class="ovr" style="left:${lim/sc*100}%;width:${(v-lim)/sc*100}%"></i>`:''}<b style="left:${lim/sc*100}%"></b></div></div>`},
    win:(w,blk)=>{const lo=Math.floor((Math.min(w[0],blk[0])-45)/60)*60,hi=Math.ceil((Math.max(w[1],blk[1])+45)/60)*60;const X=m=>(m-lo)/(hi-lo)*100;const ok=blk[0]>=w[0]&&blk[1]<=w[1];
      return `<div class="et-w"><div class="et-wa"><span class="et-ww" style="left:${X(w[0])}%;width:${X(w[1])-X(w[0])}%"></span><span class="et-wb${ok?'':' bad'}" style="left:${X(blk[0])}%;width:${Math.max(1.5,X(blk[1])-X(blk[0]))}%"></span></div><div class="et-wx"><span>${mClk((lo+1440)%1440)}</span><span>${mClk((hi+1440)%1440)}</span></div></div>`},
    pips:(n,w)=>`<div class="et-pp"><b>${e(n)}</b> ${zpips(w)}</div>`,
    // D (Dec 15): the money not committed yet (cap − actuals − open vendor payments) and what this takes from it, by the tier that covers it
    money:(left,cost,tier)=>{const back=cost<0;const c=Math.abs(cost);const tot=Math.max(1,back?left+c:Math.max(left,c));const keep=back?left:Math.max(0,left-c);const over=!back&&c>left;
      return `<div class="et-dm${over?' ovr':''}"><i style="width:${keep/tot*100}%"></i>${c?`<i class="${back?'bk':'cut'}" style="width:${Math.min(c,back?c:left)/tot*100}%"></i>`:''}</div><div class="et-dmx"><span>${sqMoney(back?left+c:Math.max(0,left-c))} left${over?` · ${sqMoney(c-left)} over`:''}</span>${c?`<span>${back?'+'+sqMoney(c)+' back':'−'+sqMoney(c)+(tier?' · '+e(tier):'')}</span>`:''}</div>`}};
  // money nobody has committed yet: the cap less what Expenses has paid or signed (actuals + open vendor payments). No cap → null.
  function uncom(){if(!canMoney()||!BBready()||!window.GroveBBX)return null;const cap=safe(()=>GroveBB.num(GroveBB.BB().setup.cap),null);if(cap==null)return null;
    const x=safe(()=>GroveBBX.X(),null);if(!x)return null;const A=safe(()=>GroveBBX.actual(x),{})||{},O=safe(()=>GroveBBX.open(x),{})||{};let c=0;for(const k in A)c+=+A[k]||0;for(const k in O)c+=+O[k]||0;c=Math.round(c*100)/100;return {cap,com:c,left:Math.round((cap-c)*100)/100}}
  // the tier a cost comes from, in the Brief's order (the first pool that holds it; Contingency last)
  function tierFor(o,cost){if(!(cost>0))return '';const P_=safe(()=>coverPool(o),null);if(!P_)return '';for(const [n,L] of P_.G){const t=L.reduce((s,c)=>s+(+c.amt||0),0);if(t>=cost)return n}return 'Contingency'}
  // a money tile's drawing: the uncommitted bar when a cap is set, else a plain before → after
  const moneyD=(o,cost,bf,af)=>{const U=uncom();return U?DR.money(U.left,cost,tierFor(o,cost)):DR.move(bf,af)};
  const tileH=t=>`<div class="et-t${t.bad?' bad':''}${t.amb?' amb':''}"><div class="et-th"><span class="zln ${LANE[t.l][1]}">${LANE[t.l][0]}</span>${(t.e||[]).map(x=>`<span class="et-n">${x}</span>`).join('')}</div><b class="et-tw">${e(t.w)}</b>${t.d||''}<div class="et-tc">${e(t.cap||'')}</div></div>`;

  // ---------- the Schedule's own checks, re-run on a copy of the Board with this scene's facts changed (nothing is saved)
  // base = what earlier recipes in the same stack already changed ({B, pat}), so stacked moves are judged together (E1, Dec 15)
  // st.slot = the row index on the new day the scene goes in front of (E2: the best slot, or the one she picked)
  function whatIf(sc,st,base){if(typeof BOARD==='undefined'||typeof S==='undefined'||!S||!S[sc]||typeof evaluate!=='function')return null;const B=clone(base&&base.B?base.B:dayBoard());const s=S[sc];const keep=[];const from=dayOfB(B,sc)||scDay(sc);
    if(st.cut){for(const d in B)B[d]=B[d].filter(r=>!(r.t==='STRIP'&&String(r.sc)===String(sc)))}
    else if(st.day&&from&&String(st.day)!==String(from)&&B[st.day]){const rows=B[from].filter(r=>r.t==='STRIP'&&String(r.sc)===String(sc));B[from]=B[from].filter(r=>!rows.includes(r));const D=B[st.day];let i=D.findIndex(r=>r.t==='WRAP');if(i<0)i=D.length;if(st.slot!=null&&st.slot>=0&&st.slot<=i)i=st.slot;D.splice(i,0,...rows)}
    // C: a scene reordered inside its own day (first · last · after sc N)
    if(st.reord&&from&&B[from]){const D=B[from];const rows=D.filter(r=>r.t==='STRIP'&&String(r.sc)===String(sc));if(rows.length){B[from]=D.filter(r=>!rows.includes(r));const D2=B[from];let i=D2.findIndex(r=>r.t==='WRAP');if(i<0)i=D2.length;
      if(st.reord==='first'){const f=D2.findIndex(r=>r.t==='STRIP');if(f>=0)i=f}else if(/^after\s*(sc\s*)?/.test(st.reord)){const n=st.reord.replace(/^after\s*(sc\s*)?/,'');const j=D2.findIndex(r=>r.t==='STRIP'&&String(r.sc).toLowerCase()===n);if(j>=0)i=j+1}D2.splice(i,0,...rows)}}
    // C: the day's meal moved one scene earlier, after a scene, or added where it starts inside the limit
    if(st.meal&&B[st.meal.d]){const D=B[st.meal.d];const mi=D.findIndex(r=>r.t==='MEAL');const v=st.meal.v;const strips=()=>D.map((r,i)=>[r,i]).filter(([r])=>r.t==='STRIP');
      if(v==='earlier'&&mi>=0){const prev=strips().filter(([r,i])=>i<mi).pop();if(prev){const [m]=D.splice(mi,1);D.splice(prev[1],0,m)}}
      else if(/^after:/.test(v)){const n=v.slice(6);const row=mi>=0?D.splice(mi,1)[0]:{t:'MEAL',label:'MEAL'};const j=D.findIndex(r=>r.t==='STRIP'&&String(r.sc)===n);D.splice(j>=0?j+1:D.length,0,row)}
      else if(v==='add'&&mi<0){const L0=((curE().L||{})[st.meal.d]||{});const lim=(L0.call||0)+((+P.meal||6)*60);const rs=(L0.rows||[]).filter(r=>r.t==='STRIP');let at=null;rs.forEach(r=>{if(r.start!=null&&r.start<=lim)at=r.sc});
        const j=at!=null?D.findIndex(r=>r.t==='STRIP'&&String(r.sc)===String(at)):-1;const k=j>=0&&j>0?j:D.findIndex(r=>r.t==='STRIP');D.splice(k<0?D.length:k,0,{t:'MEAL',label:'MEAL'})}}
    const patch={};if(st.ch.setups)patch.setups=st.setups;if(st.ch.e8)patch.e8=st.e8;if(st.ch.light)patch.light=st.light;if(st.ch.cast)patch.cast=st.cast;if(st.ch.place&&st.loc)patch.loc=st.loc;if(st.ch.d)patch.d=st.d;if(st.ch.adj){const a0=parseInt(String((S[sc]||{}).adj||'').replace('+',''),10)||0;const n=a0+st.adjv;patch.adj=n?(n>0?'+':'')+n:''}
    const pat=Object.assign({},(base&&base.pat)||{});pat[sc]=Object.assign({},pat[sc]||{},patch);
    const DK=typeof DAYS==='object'&&DAYS?DAYS:{};
    // HB81: every value tried is noted before it's set, and everything noted is put back whatever happens, a field that wasn't there taken off again
    const tryV=(z,k,v)=>{keep.push([z,k,z[k],k in z]);z[k]=v};
    try{for(const d in (st.calls||{}))if(DK[d])tryV(DK[d],'call',(+DK[d].call||0)+st.calls[d]);
      for(const k2 in pat){const z=S[k2];if(!z)continue;for(const k in pat[k2])tryV(z,k,pat[k2][k])}const E=evaluate(B);E.B=B;E.pat=pat;return E}catch(x){return null}finally{for(let j=keep.length-1;j>=0;j--){const [z,k,v,had]=keep[j];if(had)z[k]=v;else delete z[k]}}}
  const lexLess=(a,b)=>{for(let j=0;j<a.length;j++)if(a[j]!==b[j])return a[j]<b[j];return false};
  const dayOfB=(B,sc)=>{for(const d in B||{})if((B[d]||[]).some(r=>r.t==='STRIP'&&String(r.sc)===String(sc)))return d;return null};
  // E2: where a moved scene goes on its new day. Each slot is tried: no new hold → inside its light window → no added company move → shortest day
  function bestSlot(sc,st,base,E0){const B0=base&&base.B?base.B:dayBoard();const D=B0[st.day]||[];let w=D.findIndex(r=>r.t==='WRAP');if(w<0)w=D.length;const s=SCN()[sc]||{};
    const C=[];for(let i=0;i<=w;i++){if(i<w&&D[i].t!=='STRIP')continue;C.push(i)}if(C.length>9)C.splice(1,C.length-9);if(C.length<=1)return {i:C[0]!=null?C[0]:w,E:null};
    const MX=maxDay();const fk=r=>r.k+'|'+(r.day==null?'':r.day);const was=new Map(((E0&&E0.res)||[]).map(r=>[fk(r),r.st]));
    const nm=/DUSK|DAWN|MAGIC|SUNSET|SUNRISE/.test(st.dn)?(/DAWN|SUNRISE/.test(st.dn)?'DAWN':/MAGIC/.test(st.dn)?'MAGIC HOUR':'DUSK'):/NIGHT/.test(st.dn)?'NIGHT':'DAY';const W=realLight(s)?(safe(()=>GroveSun.windows(st.day,nm,sc),[])||[]):[];
    let best=null;C.forEach(i=>{const E=whatIf(sc,Object.assign({},st,{slot:i}),base);if(!E)return;const len=dLenOf(E,st.day);const bad=(len!=null&&len>MX?1:0)+(E.res||[]).filter(r=>r.st==='FAIL'&&was.get(fk(r))!=='FAIL'&&r.k!=='len'&&r.k!=='once').length;
      const rw=rowOf(E.L,st.day,sc);const lt=W.length&&rw?(W.some(([p,q])=>rw[0]>=p&&rw[1]<=q)?0:1):0;const mv=locSeq(E.B,st.day,null,null).length;const sco=[bad,lt,mv,len==null?0:len];
      if(!best||lexLess(sco,best.sco))best={i,E,sco}});
    return best||{i:w,E:null}}
  const estWith=(sc,patch)=>{if(typeof est!=='function'||typeof S==='undefined'||!S||!S[sc])return null;const s=S[sc];const keep=[];try{for(const k in patch){keep.push([k,s[k],k in s]);s[k]=patch[k]}return est(sc).total}catch(x){return null}finally{for(const [k,v,had] of keep)if(had)s[k]=v;else delete s[k]}};
  const dtS=(b,a2)=>b==null||a2==null?'':a2<b-0.5?`Saves ${hmS(b-a2)}`:a2>b+0.5?`Adds ${hmS(a2-b)}`:'No change in time';
  // a what-if is timed on the Board; a day whose call sheet runs longer or shorter than the Board's estimate keeps that difference
  const lenBoard=(E,d)=>{const L=E&&E.L&&E.L[d];return L&&L.wrap!=null&&L.call!=null?L.wrap-L.call:null};
  const lenOff=d=>{const T=safe(()=>GroveCall.dayT(d),null);const b=safe(()=>lenBoard(dayE(),d),null);return T&&T.release!=null&&T.call!=null&&b!=null?Math.round(T.release-T.call-b):0};
  const dLenOf=(E,d)=>{const b=lenBoard(E,d);if(b==null)return null;const n=safe(()=>Object.keys(dayE().L||{}).length,0);return Object.keys(E.L).length===n?b+lenOff(d):b};
  const locSeq=(B,d,sc,swap)=>{const out=[];((B||{})[d]||[]).forEach(r=>{if(!r||r.t!=='STRIP')return;const k=String(r.sc);const n=swap!=null&&k===String(sc)?swap:T((SCN()[k]||{}).loc);if(n&&out[out.length-1]!==n)out.push(n)});return out};
  // who is asked for a department: the Check-with person of a Brief element there that the scene rests on, else its lead
  function deptAsk(o,sc,dept){const x=o.el.find(y=>y.cw&&!isMe(y.cw)&&((y.srv.sc||[]).map(String).includes(String(sc))||(y.ck&&((SCN()[sc]||{}).cast||[]).map(String).includes(String(y.ck)))||(y.lk&&(SCN()[sc]||{}).loc===y.lk))&&(y.home===dept||touches(o,y).some(t=>t[0]===dept)));if(x)return x.cw;
    if(dept==='CAMERA')return dpFull();if(dept==='ELECTRIC'||dept==='GRIP')return gaffer()||dpFull();if(dept==='STORY'||dept==='CAST')return dirFull();if(dept==='LOCATIONS')return crewWith(/location/i)||'';if(dept==='TRANSPORTATION')return crewWith(/driver|transport/i)||ad1()||'';if(dept==='PRODUCTION')return ad1()||'';
    const c=crew().find(z=>z.d===dept);return c?c.n:''}
  const whoBy=by=>by==='p'||by==='dp'?dpFull():by==='m'?'':dirFull();

  const tagMaxLv=cat=>safe(()=>Math.max(...Object.values(GroveSpecial.RISKM[cat].subs).map(sb=>sb.lvl===23?3:(+sb.lvl||1))),0)||0;
  const tagMinLv=cat=>safe(()=>Math.min(...Object.values(GroveSpecial.RISKM[cat].subs).map(sb=>sb.lvl===23?2:(+sb.lvl||1))),0)||0;
  const dayCount=B=>Object.keys(B||{}).filter(d=>(B[d]||[]).some(r=>r.t==='STRIP')).length;
  function perDayOf(l){if(!l||l.sub)return null;const g=safe(()=>GroveBB.G(),{})||{};const a=safe(()=>GroveBB.ev(l.r.a,g),null);const n=a!=null?+a:+l.r.a;if(!(n>0))return null;const t=lineAmt(l).t;return t>0?t/n:null}
  function dayMoney(E0,E1,B0){const out=[];const LS=allLines();if(!LS.length)return out;const used=new Set();
    const cast=new Set([...Object.values(E0.ct||{}),...Object.values(E1.ct||{})].flatMap(m=>Object.keys(m||{})));
    cast.forEach(c=>{const n0=Object.keys(E0.ct||{}).filter(d=>(E0.ct[d]||{})[c]).length,n1=Object.keys(E1.ct||{}).filter(d=>(E1.ct[d]||{})[c]).length;if(n0===n1)return;
      const act=T(((typeof CAST!=='undefined'&&CAST[c])||{}).actor).toLowerCase();if(!act)return;const l=LS.find(z=>z.per&&z.per.toLowerCase().includes(act)&&/^shoot/i.test(z.d));const per=perDayOf(l);if(per==null)return;used.add(l.key);const dl=Math.round((n1-n0)*per);
      out.push({v:dl,w:'Cast days · '+roleName(c),bf:plural(n0,'work day'),af:plural(n1,'work day'),cap:`${dl<0?sqMoney(-dl)+' back':'+'+sqMoney(dl)} · ${sqMoney(per)} a day with fringes · ${acctFull(l.a)}`,dept:'CAST'})});
    const b=dayCount(B0),a=dayCount(E1.B);if(a!==b){let per=0;LS.forEach(l=>{if(used.has(l.key)||!/\bSD\b/.test(String((l.r||{}).a||'')))return;const p=perDayOf(l);if(p)per+=p});
      if(per>0){const dl=Math.round((a-b)*per);out.push({v:dl,w:'Shoot days',bf:plural(b,'shoot day'),af:plural(a,'shoot day'),cap:`${dl<0?sqMoney(-dl)+' back':'+'+sqMoney(dl)} · ${sqMoney(per)} a shoot day on the lines counted by shoot days`,dept:'PRODUCTION'})}}
    return out}
  // ---------- the engine: a recipe on a scene → what it does
  function runRecipe(o,sc,blk,opt){opt=opt||{};sc=String(sc);const s=SCN()[sc];if(!s)return null;const ch0=opt.chain||null;const E0=ch0&&ch0.E?ch0.E:curE();const B0=ch0&&ch0.B?ch0.B:BRD();const d0=(ch0&&ch0.B?dayOfB(ch0.B,sc):null)||scDay(sc);const MX=maxDay();
    const pd=((ch0&&ch0.pat)||{})[sc]||{};const st={loc:s.loc||'',ie:s.ie||'',dn:String(s.dn||'').toUpperCase(),day:d0,bg:bgOf(s),setups:s.setups,e8:s.e8,cast:(pd.cast||s.cast||[]).slice(),light:lightN(s),tags:[...new Set(tagsOf(sc))],d:clone(pd.d||s.d||{}),cut:false,ch:{},by:{}};const ELM=safe(()=>P.elem,{})||{};let slotV='';
    const P0=curPlace(sc);let P1=P0;const Tl=[];const hold=[];let money=null;const mAdd=v=>{money=(money||0)+v};const ed=k=>st.by[k]!=null?[st.by[k]+1]:[];
    const push=t=>{Tl.push(t);return t};const out=[],addT=[],remT=[],tagA=[],tagR=[],shX=[],callX=[],trvX=[],ndX=[],planX=[];let mealI=null;let dbl=[],wordsN=0,cutL=[],oth=[],pick=null;const n0=s.setups!=null&&s.setups!==''?+s.setups:null;
    (blk||[]).forEach((b,i)=>{const v=b.v;const mark=k=>{st.ch[k]=1;if(st.by[k]==null)st.by[k]=i};
      if(b.k==='room'){mark('place');const p=placeOfV(v);P1=p||{v:'',n:'',full:'',loc:'',c:null,area:'',none:1};if(p&&p.loc)st.loc=p.loc}
      else if(b.k==='ie'){if(v&&v!==st.ie){mark('ie');st.ie=v}}
      else if(b.k==='tod'){if(v&&String(v).toUpperCase()!==st.dn){mark('tod');st.dn=String(v).toUpperCase()}}
      else if(b.k==='day'){if(v&&String(v)!==String(st.day)&&dayKeys().includes(String(v))){mark('day');st.day=String(v)}}
      else if(b.k==='castout'){if(v!==''&&v!=null){mark('cast');const had=st.cast.map(String).includes(String(v));out.push([String(v),had,i]);st.cast=st.cast.filter(c=>String(c)!==String(v))}}
      else if(b.k==='double'){if(v!==''&&v!=null){dbl.push([String(v),i])}}
      else if(b.k==='bg'){const n=parseInt(v,10);if(!isNaN(n)&&n>=0&&n!==st.bg){mark('bg');st.bg2=n}}
      else if(b.k==='add'){if(T(v)){addT.push([v,i]);const t=thingOfV(v);if(t.cat&&t.cat in ELM&&!T(st.d[t.cat])){st.d[t.cat]=t.n;mark('d')}}}
      else if(b.k==='rem'){if(T(v)){remT.push([v,i]);const t=thingOfV(v);const EL_=typeof EL==='object'&&EL?EL:{};if(t.cat&&t.cat in ELM&&T(st.d[t.cat])&&!(s.els||[]).some(id=>EL_[id]&&EL_[id].cat===t.cat&&'el:'+id!==String(v)&&words(EL_[id].name)!==words(t.n))){st.d[t.cat]='';mark('d')}}}
      else if(b.k==='slot'){slotV=T(v)}
      else if(b.k==='setups'){const n=parseInt(v,10);if(!isNaN(n)&&n>=0&&n!==n0){mark('setups');st.setups=n}}
      else if(b.k==='e8'){const n=parseFloat(v);if(!isNaN(n)&&n>0&&n!==+s.e8){mark('e8');st.e8=n}}
      else if(b.k==='light'){if(v&&v!==st.light){mark('light');st.light=v}}
      else if(b.k==='tagadd'){if(v&&!st.tags.includes(v)){st.tags.push(v);tagA.push([v,i]);const c2=TAGEL[v];if(c2&&c2 in ELM&&!T(st.d[c2])){st.d[c2]=tagName(v);mark('d')}}}
      else if(b.k==='tagrem'){if(v){const had=st.tags.includes(v);st.tags=st.tags.filter(t=>t!==v);tagR.push([v,i,had]);const c2=TAGEL[v];if(had&&c2&&c2 in ELM&&T(st.d[c2])){st.d[c2]='';mark('d')}}}
      else if(b.k==='words'){wordsN++;if(st.by.words==null)st.by.words=i}
      else if(b.k==='cutl'){cutL.push([T(v),i])}
      else if(b.k==='cutsc'){st.cut=true;mark('cut')}
      else if(b.k==='pickup'){pick=[T(v),i]}
      // C: plan blocks (from the catches)
      else if(b.k==='shot'){const [id,how]=String(v||'').split('|');const TT=shotTime(id);if(TT&&String(TT.s.sc)===sc&&how){const m=shaveMin(TT,how);shX.push({id,how,TT,m,i});if(m>0){st.adjv=(st.adjv||0)-m;mark('adj')}}else if(id)shX.push({id,how,TT,m:null,i})}
      else if(b.k==='meal'){if(v&&st.day){st.meal={d:String(st.day),v:String(v)};mark('meal');mealI=i}}
      else if(b.k==='callsh'){const [dd,m]=String(v||'').split('|');if(dd&&+m&&dayKeys().includes(String(dd))){st.calls=Object.assign({},st.calls,{[dd]:(+((st.calls||{})[dd])||0)+(+m)});mark('call');callX.push([dd,+m,i])}}
      else if(b.k==='travel'){const [dd,act]=String(v||'').split('|');if(dd&&act)trvX.push([String(dd),act,i])}
      else if(b.k==='need'){const [id,act]=String(v||'').split('|');if(id&&act)ndX.push([id,act,i])}
      else if(b.k==='filing'||b.k==='ms'||b.k==='crew'||b.k==='permit'||b.k==='agree'){planX.push([b.k,String(v||''),i])}
      else oth.push([T(v)||(BLK[b.k]||{}).n||b.k,i,b.k])});
    let slotT='';if(st.ch.day&&!st.cut){const D=B0[st.day]||[];let w=D.findIndex(r=>r.t==='WRAP');if(w<0)w=D.length;
      if(/^first$/i.test(slotV)){const f=D.findIndex(r=>r.t==='STRIP');st.slot=f<0?w:f;slotT='first'}else if(slotV){const n=String(slotV).replace(/^sc\s*/i,'');const j=D.findIndex(r=>r.t==='STRIP'&&String(r.sc)===n);if(j>=0){st.slot=j+1;slotT='after sc '+n}}
      if(st.slot==null){const bs=bestSlot(sc,st,ch0,E0);st.slot=bs.i;slotT='best'}}
    else if(slotV&&!st.cut&&d0&&B0[d0]){st.reord=String(slotV).toLowerCase();st.ch.reord=1;slotT=st.reord}
    const E1=(st.ch.day||st.ch.setups||st.ch.e8||st.ch.light||st.ch.cast||st.ch.cut||st.ch.d||st.ch.adj||st.ch.meal||st.ch.call||st.ch.reord||(st.ch.place&&st.loc!==(s.loc||'')))?whatIf(sc,st,ch0):null;const L1=E1?E1.L:E0.L;const dN=st.day;
    // place
    if(st.ch.place){if(P1.none)push({l:'sch',w:'Location',e:ed('place'),amb:1,d:DR.chips([['Pick a place','todo']]),cap:'No place picked yet',area:'Locations',dept:'LOCATIONS'});
      else{const same=P0&&P1.n===P0.n;push({l:'sch',w:'Location',e:ed('place'),amb:P1.typed?1:0,d:DR.move(P0?P0.full:(s.set?tc(s.set):'Not placed'),P1.full),cap:P1.typed?'Not a place The Grove knows':same?'Same place':'New place · '+P1.n,area:'Locations',dept:'LOCATIONS',bf:P0?P0.full:'',af:P1.full})}}
    if(st.ch.day){const rw=rowOf(L1,dN,sc);const prev=E1?((E1.B[dN]||[]).filter(r=>r.t==='STRIP').map(r=>String(r.sc))):[];const ix=prev.indexOf(sc);const where=ix>0?`After sc ${prev[ix-1]}`:'First scene';var slotCap=`${where}${rw?' · '+mClk(rw[0]):''}${slotT==='best'?' · best fit on the day':''}`}
    if(st.ch.reord&&E1){const prev=((E1.B[d0]||[]).filter(r=>r.t==='STRIP').map(r=>String(r.sc)));const ix=prev.indexOf(sc);const rw=rowOf(E1.L,d0,sc);push({l:'sch',w:'Order · '+dayName(d0),e:ed('reord'),d:DR.move(rowOf(E0.L,d0,sc)?mClk(rowOf(E0.L,d0,sc)[0]):'',rw?mClk(rw[0]):''),cap:ix>0?`After sc ${prev[ix-1]}`:'First scene of the day',area:'Schedule & Shots',dept:'PRODUCTION'})}
    if(st.ch.day)push({l:'sch',w:'Shoot day',e:ed('day'),d:DR.move(d0?dayName(d0):'No day',dayName(dN)),cap:slotCap,area:'Schedule & Shots',dept:'PRODUCTION',bf:d0?dayName(d0):'',af:dayName(dN)});
    // company moves, on the day it leaves and the day it lands
    if((st.ch.place&&!P1.none)||st.ch.day||st.ch.cut){const nm=st.ch.place&&!P1.none?(P1.loc||P1.n):null;const ds=[...new Set([d0,st.cut?null:dN].filter(Boolean))];const mv=safe(()=>P.rows.MOVE,null);
      ds.forEach(d=>{const b4=Math.max(0,locSeq(B0,d,sc,null).length-1),af=Math.max(0,locSeq(E1?E1.B:B0,d,sc,st.cut||d!==dN?null:nm).length-1);if(b4===af)return;
        push({l:'ppl',w:'Company moves · '+dayName(d),e:ed(st.ch.place?'place':st.ch.day?'day':'cut'),amb:af>b4?1:0,d:DR.move(plural(b4,'move'),plural(af,'move')),cap:(af<b4?`${plural(b4-af,'move')} saved`:`Adds ${plural(af-b4,'company move')}`)+(mv?` · ${mv} min each on the Board`:''),area:'Travel',dept:'TRANSPORTATION',bf:plural(b4,'move'),af:plural(af,'move')})})}
    // day length against the limit, from the Schedule's own estimate
    const mins={};let timed=false;
    if(E1){[...new Set([d0,dN].concat(Object.keys(st.calls||{})).filter(Boolean))].forEach(d=>{const b4=dLenOf(E0,d),af=dLenOf(E1,d);if(b4==null||af==null||Math.abs(af-b4)<1)return;timed=true;mins[d]=af-b4;const over=af>MX;const worse=over&&af>b4;
        if(worse)hold.push({k:'rule',t:`${dayName(d)} goes to ${hmS(af)}, past the ${hmS(MX)} day`});
        push({l:'sch',w:'Day length · '+dayName(d),e:ed(st.ch.day?'day':st.ch.setups?'setups':st.ch.e8?'e8':st.ch.light?'light':st.ch.cut?'cut':st.ch.d?'d':'cast'),bad:worse?1:0,amb:over&&!worse?1:0,d:DR.dur(af,MX,hmS(af)),cap:`${hmS(b4)} → ${hmS(af)}${over?(worse?'':' · '+hmS(af-MX)+' left to cut'):' ✓'}`,area:'Schedule & Shots',dept:'PRODUCTION',bf:`${dayName(d)} ${hmS(b4)}`,af:hmS(af)})});
      // rules the change breaks or clears (the Schedule's built-in checks and her own rules)
      const fk=r=>r.k+'|'+(r.day==null?'':r.day);const was=new Map((E0.res||[]).map(r=>[fk(r),r.st]));
      (E1.res||[]).forEach(r=>{if(r.k==='len'||r.k==='once')return;const b4=was.get(fk(r));const f=r.st==='FAIL',w=r.st==='WARN';if((f||w)&&b4!=='FAIL'&&b4!=='WARN'&&b4!=='ACC'){if(f)hold.push({k:'rule',t:T(r.text)});push({l:'due',w:f?'A rule breaks':'A rule to watch',e:[],bad:f?1:0,amb:f?0:1,d:DR.chips([[T(r.brief||r.text),f?'block':'todo']]),cap:T(r.reason||r.text),area:'Schedule & Shots',dept:'PRODUCTION',af:T(r.text)})}
        else if(r.st==='PASS'&&(b4==='FAIL'||b4==='WARN'))push({l:'due',w:'A rule clears',e:[],d:DR.chips([[T(r.text),'done']]),cap:T(r.reason||'It holds now'),area:'Schedule & Shots',dept:'PRODUCTION',af:T(r.text)+' ✓'})});
      // who is called on which day
      const ds=[...new Set([d0,dN].filter(Boolean))];const ch=[];ds.forEach(d=>{const a0=Object.keys((E0.ct||{})[d]||{}),a1=Object.keys((E1.ct||{})[d]||{});a1.filter(c=>!a0.includes(c)).forEach(c=>{const now=castNow(c);const no=now&&(now.days||{})[d]==='no';ch.push([`${roleName(c)} called ${dayName(d)}${no?' · marked not free':''}`,no?'block':'todo',no])});a0.filter(c=>!a1.includes(c)).forEach(c=>ch.push([`${roleName(c)} not called ${dayName(d)}`,'void']))});
      if(ch.length)push({l:'ppl',w:'Cast calls',e:ed(st.ch.day?'day':st.ch.cast?'cast':'cut'),amb:ch.some(c=>c[2])?1:0,d:DR.chips(ch),cap:ch.some(c=>c[2])?'Someone is marked not free in Casting':'Deal memos and call sheets follow',area:'Cast',dept:'CAST',af:ch.map(c=>c[0]).join(' · ')})}
    if(!timed&&+opt.min>0&&!st.cut){push({l:'sch',w:'Time',e:[],d:DR.chips([['Your estimate','todo']]),cap:`Saves about ${opt.min} min until the shot list has numbers`,area:'Schedule & Shots',dept:'PRODUCTION',af:`about ${opt.min} min saved`});if(d0)mins[d0]=-(+opt.min)}
    if(st.ch.setups)push({l:'sch',w:'Setups',e:ed('setups'),d:DR.move(n0==null?'No count yet':plural(n0,'setup'),plural(st.setups,'setup')),cap:dtS(estWith(sc,{}),estWith(sc,{setups:st.setups}))||'The Schedule has no time for it yet',area:'Schedule & Shots',dept:'CAMERA',bf:n0==null?'No count yet':plural(n0,'setup'),af:plural(st.setups,'setup')});
    if(st.ch.e8)push({l:'story',w:'Length',e:ed('e8'),d:DR.move(`${s.e8||0}/8`,`${st.e8}/8`),cap:'A suggested revision · Script Desk',area:'Story',dept:'STORY',bf:`${s.e8||0}/8`,af:`${st.e8}/8`});
    if(st.ch.light)push({l:'sch',w:'Lighting',e:ed('light'),amb:st.light==='Natural light'&&!realLight(s)?1:0,d:DR.move(lightN(s),st.light),cap:[st.light==='Natural light'?'Available light only':'Lighting Plan entry',n0!=null?dtS(estWith(sc,{}),estWith(sc,{light:st.light})):''].filter(Boolean).join(' · '),area:'Gear & Needs',dept:'ELECTRIC',bf:lightN(s),af:st.light});
    // light: a real-light scene against its window, where the day, the hour or the place moved
    if(!st.cut&&dN&&(st.ch.tod||st.ch.day||st.ch.place||st.ch.setups||st.ch.e8)&&(realLight(s)||st.ch.tod)){const nm=/DUSK|DAWN|MAGIC|SUNSET|SUNRISE/.test(st.dn)?(/DAWN|SUNRISE/.test(st.dn)?'DAWN':/MAGIC/.test(st.dn)?'MAGIC HOUR':'DUSK'):/NIGHT/.test(st.dn)?'NIGHT':'DAY';const W=safe(()=>GroveSun.windows(dN,nm,sc),[])||[];const rw=rowOf(L1,dN,sc);
      if(W.length&&rw){const w=W.find(([p,q])=>rw[0]>=p&&rw[1]<=q)||W.slice().sort((p,q)=>Math.abs(p[0]-rw[0])-Math.abs(q[0]-rw[0]))[0];const ok=rw[0]>=w[0]&&rw[1]<=w[1];
        push({l:'sch',w:'Light',e:ed(st.ch.tod?'tod':st.ch.day?'day':st.ch.place?'place':'setups'),amb:ok?0:1,d:DR.win([w[0],w[1]],rw),cap:ok?`Inside ${nm.toLowerCase()} · ${mClk((w[0]+1440)%1440)} – ${mClk((w[1]+1440)%1440)}`:`Runs ${mClk(rw[0])} – ${mClk(rw[1])} · ${nm.toLowerCase()} is ${mClk((w[0]+1440)%1440)} – ${mClk((w[1]+1440)%1440)}`,area:'Schedule & Shots',dept:'CAMERA',af:ok?'Inside the window':'Outside the window'})}
      else if(st.ch.tod)push({l:'sch',w:'Time of day',e:ed('tod'),d:DR.move(String(s.dn||'').toUpperCase()||'Not set',st.dn),cap:'The strip and the Lighting Plan follow',area:'Schedule & Shots',dept:'CAMERA',bf:String(s.dn||'').toUpperCase(),af:st.dn})}
    // E (Dec 15): an exterior scene landing on a day reads that day's weather (her typed box, else the forecast) and the place's
    // scout report "Rain plan"; an exterior on a rain day is amber
    const isExt=/EXT/.test(st.ie||'');if(!st.cut&&dN&&isExt&&(st.ch.day||st.ch.ie||st.ch.place)){const W=safe(()=>{const r=H().get('cs~'+dN);const L=(L1||{})[dN]||{};return window.GroveWeather?GroveWeather.eff(dN,(r&&r.d)||{},L.call,L.wrap):null},null)||{};const wl=T(W.weather);const rain=/\b(rain|thunderstorms?|snow)\b/i.test(wl)&&!/slight chance/i.test(wl);
      const c=(P1&&P1.c)||(scouts().find(z=>z.loc===st.loc&&z.stage!=='Dropped')||null);const rp=c?Object.values(c.rep||{}).flat().find(z=>z&&/rain/i.test(z.l||'')):null;
      push({l:'sch',w:'Weather · '+dayName(dN),e:ed(st.ch.day?'day':st.ch.ie?'ie':'place'),amb:rain?1:0,d:DR.chips([[wl||'No forecast yet',rain?'block':'todo'],...(rp?[[`Rain plan · ${rp.s==='ok'?'OK':rp.s==='p'?'a problem':'not checked'}${rp.n?' · '+rp.n:''}`,rp.s==='ok'?'done':'todo']]:[])]),cap:rain?`An exterior on a rain day${rp&&rp.n?'':' · no rain plan in its scout report'}`:wl?`${W.hi?W.hi+'° · ':''}${(W.f||{}).st==='ok'&&!W.weatherF?'':'Forecast · '}from Call Sheets`:'The forecast fills in within 16 days',area:'Schedule & Shots',dept:'PRODUCTION',af:wl||'No forecast'})}
    else     if(st.ch.ie)push({l:'sch',w:'Weather',e:ed('ie'),amb:/EXT/.test(st.ie)?1:0,d:DR.chips([[`Rain risk${dN?' on '+dayName(dN):''}`,/INT/.test(st.ie)&&!/EXT/.test(st.ie)?'void':'todo']]),cap:/INT/.test(st.ie)&&!/EXT/.test(st.ie)?'Rain no longer matters':'Now open to rain',area:'Schedule & Shots',dept:'PRODUCTION',bf:s.ie||'',af:st.ie});
    // the new place's paperwork, travel and power, from its own records
    if(st.ch.place&&!P1.none&&!P1.typed&&!(P0&&P1.n===P0.n)){const c=P1.c;const loc=P1.loc?LOCS_()[P1.loc]||{}:null;const ch=[];
      if(loc){const v=safe(()=>GroveClear.locSt(P1.loc),loc.rel);ch.push([`Location release · ${P1.n}${v==='Sent'?' · sent':''}`,v==='Signed'?'done':'todo']);(safe(()=>GroveClear.permitsFor(P1.loc),[])||[]).forEach(p=>ch.push([`${p.n} · ${p.st||''}`,/approved|in hand|issued/i.test(p.st||'')?'done':'todo']))}
      else if(c){const LL=Object.values(c.rep||{}).flat();['Owner signs','Agreement','Permit','Insurance certificate'].forEach(k=>{const l2=LL.find(z=>z&&z.l===k);if(l2)ch.push([`${k} · ${l2.s==='ok'?'OK':l2.s==='p'?'a problem':'not checked'}`,l2.s==='ok'?'done':l2.s==='p'?'block':'todo'])})}
      if(ch.length){const todo=ch.filter(x=>x[1]!=='done').length;push({l:'sent',w:'Paperwork',e:ed('place'),amb:todo?1:0,d:DR.chips(ch),cap:todo?`${plural(todo,'thing')} to sign or file`:'Already signed',area:'Paperwork & NYU',dept:'PRODUCTION',af:todo?`${plural(todo,'thing')} to sign or file`:'Already signed'})}
      if(c&&(T(c.meet)||T(c.other))){const b=[];if(T(c.meet))b.push(['From the Crew Meet · '+T(c.meet),'todo']);if(T(c.other))b.push(['To the other location · '+T(c.other),'todo']);push({l:'ppl',w:'Travel',e:ed('place'),d:DR.chips(b),cap:'The Travel plan follows',area:'Travel',dept:'TRANSPORTATION',af:b.map(x=>x[0]).join(' · ')})}
      if(c&&dN&&(c.free||{})[dN]==='n'){push({l:'sch',w:'The place’s days',e:ed('place'),amb:1,d:DR.chips([[`${candName(c)} · not free ${dayName(dN)}`,'block']]),cap:'Marked not free in Scouting',area:'Locations',dept:'LOCATIONS',af:'Not free '+dayName(dN)})}
      const PW=pwrOf(c).filter(p=>+p.a>0&&(!p.set||!P1.area||T(p.set)===T(P1.area)));const use=safe(()=>{const K=SEQ.key||{},LIB=(SEQ.lib||{}).fix||{};const ids=[...new Set(Object.values(SEQ.shots||{}).filter(x=>x&&String(x.sc)===sc&&x.light).map(x=>x.light))];return Math.max(0,...ids.map(L=>((K[L]||{}).rows||[]).reduce((t,r)=>t+(r.fix||[]).filter(f=>!f.bat).reduce((u,f)=>u+(+f.w||+LIB[f.n]||+((String(f.n).match(/(\d+)\s*W\b/i)||[])[1])||0)*(+f.q||1),0),0)))},0);
      if(PW.length&&use>0&&st.light!=='Natural light'){const cap=PW.reduce((t,p)=>t+(+p.a)*(+p.v||120),0);push({l:'sch',w:'Power',e:ed('place'),amb:use>cap?1:0,d:DR.dur(use,cap,`${Math.round(use)} W`),cap:use>cap?`${Math.round(use-cap)} W over its scouted sources`:`Inside its scouted ${Math.round(cap)} W`,area:'Gear & Needs',dept:'ELECTRIC',af:`${Math.round(use)} W of ${Math.round(cap)} W`})}}
    // people
    out.forEach(([c,had,i])=>{const other=castScs(c).filter(k=>k!==sc);push({l:'ppl',w:'Cast',e:[i+1],amb:!had||!other.length?1:0,d:DR.chips([[had?roleName(c):`${roleName(c)} isn’t in sc ${sc}`,had?'void':'todo']]),cap:!had?'Nothing to take out':other.length?`${roleName(c)} out of sc ${sc}`:`${roleName(c)} has no other scene: out of the film`,area:'Cast',dept:'CAST',bf:had?roleName(c)+' in sc '+sc:'',af:had?'out':'no change'})});
    dbl.forEach(([c,i])=>push({l:'ppl',w:'Double',e:[i+1],d:DR.move(roleName(c),'A double'),cap:'On the risky beat only · a double to find',area:'Cast',dept:'CAST',bf:roleName(c),af:'a double on the risky beat'}));
    if(st.ch.bg){const v=st.bg2,b4=st.bg;push({l:'ppl',w:'Background',e:ed('bg'),d:DR.move(`${b4} background`,`${v} background`),cap:b4>v?`${b4-v} fewer releases and meals`:`${v-b4} more releases and meals`,area:'Cast',dept:'CAST',bf:`${b4} background`,af:`${v} background`});
      const onDay=n=>{const t=String(n.days||'').toLowerCase().trim();if(!t)return false;if(t==='all')return true;return t.split(/[,\s]+/).some(p=>{const m=/^(\d+)\s*[–-]\s*(\d+)$/.exec(p);return m?(+dN>=+m[1]&&+dN<=+m[2]):p===String(dN)})};const cat=dN?needs().find(n=>!n.cut&&n.dept==='Craft Service & Catering'&&onDay(n)&&+n.q>0):null;const est=cat?safe(()=>GroveBB.num(nMoney(cat.id).est),null):null;
      if(cat&&est!=null&&canMoney()){const per=est/(+cat.q);const dl=Math.round((v-b4)*per);mAdd(dl);push({l:'bud',w:'Meals · '+dayName(dN),e:ed('bg'),d:moneyD(o,dl,sqMoney(est),sqMoney(est+dl)),cap:dl<0?`${sqMoney(-dl)} back · ${sqMoney(per)} a head in Needs`:`+${sqMoney(dl)} · ${sqMoney(per)} a head in Needs`,area:'Budget',dept:'CATERING & CRAFTY',bf:sqMoney(est),af:sqMoney(est+dl)})}}
    // things
    const elHit=n=>o.el.find(x=>words(x.n)===words(n)||(words(n).length>3&&words(x.n).includes(words(n))));
    remT.forEach(([v,i])=>{const t=thingOfV(v);const x=elHit(t.n);const pr=x&&['Fixed','Protect'].includes(x.tier);push({l:'story',w:'Things',e:[i+1],amb:pr?1:0,d:DR.chips([[t.n,'void']]),cap:pr?`${x.tier} in the Brief · ${x.n}`:`Out of sc ${sc}`,area:'Gear & Needs',dept:NDEPT[t.cat]||'PROPS',bf:t.n,af:'removed'});
      const est=t.nd&&canMoney()?safe(()=>GroveBB.num(nMoney(t.nd.id).est),null):null;const still=t.nd?ndScsAll(t.nd).filter(k=>k!==sc).length:1;if(est!=null&&est>0&&!still){mAdd(-est);push({l:'bud',w:'Money',e:[i+1],d:moneyD(o,-est,sqMoney(est),'$0'),cap:`${sqMoney(est)} back · ${t.n} serves no other scene`,area:'Budget',dept:'PRODUCTION',bf:sqMoney(est),af:'$0'})}});
    addT.forEach(([v,i])=>{const t=thingOfV(v);const est=t.nd&&canMoney()?safe(()=>GroveBB.num(nMoney(t.nd.id).est),null):null;push({l:'story',w:'Things',e:[i+1],amb:t.typed?1:0,d:DR.chips([[t.n,'todo']]),cap:t.typed?'A new Need to add, with its cost':`Into sc ${sc}`,area:'Gear & Needs',dept:NDEPT[t.cat]||'PROPS',bf:'',af:t.n+' added'});
      // HB44: what it costs. A Need the film already has for another scene costs nothing more; one with no price says so
      if(!canMoney())return;const here=t.nd?ndScsAll(t.nd).filter(k=>k!==sc).length:0;const free=t.nd&&['borrow','owned'].includes(t.nd.src);
      if(t.nd&&(here||free))push({l:'bud',w:'Money',e:[i+1],d:moneyD(o,0,'$0','$0'),cap:free?`${t.n} is ${t.nd.src==='borrow'?'borrowed':'already owned'}`:`${t.n} is already on the film for ${plural(here,'other scene')}`,area:'Budget',dept:NDEPT[t.cat]||'PROPS',bf:'',af:'$0'});
      else if(est!=null){mAdd(est);push({l:'bud',w:'Money',e:[i+1],d:moneyD(o,est,'$0','+'+sqMoney(est)),cap:`+${sqMoney(est)} · ${t.n} in Needs`,area:'Budget',dept:NDEPT[t.cat]||'PROPS',bf:'$0',af:'+'+sqMoney(est)})}
      else push({l:'bud',w:'Money',e:[i+1],amb:1,d:DR.chips([[`What ${t.n} costs`,'todo']]),cap:'Not priced yet',area:'Budget',dept:NDEPT[t.cat]||'PROPS',bf:'',af:'to price'})});
    if(canMoney())dbl.forEach(([c,i])=>push({l:'bud',w:'Money',e:[i+1],amb:1,d:DR.chips([[`What a double for ${roleName(c)} costs`,'todo']]),cap:'Not priced yet',area:'Budget',dept:'CAST',bf:'',af:'to price'}));
    // HB45: a scene that changes place: what each place's site fee does to the budget, from Locations
    let feeCk=false;if(st.ch.place&&!P1.none&&canMoney()&&!(P0&&P1.n===P0.n)){const B1=E1?E1.B:B0;const feeAt=(l,B,mv)=>{const f=l?safe(()=>GroveCosts.siteFee(l),null):null;if(!f)return null;const ds=Object.keys(B||{}).filter(d=>(B[d]||[]).some(r=>r.t==='STRIP'&&(mv&&String(r.sc)===sc?(st.cut?'':mv):T((SCN()[String(r.sc)]||{}).loc))===l)).length;return f.per==='Day'?f.v*ds:ds?f.v:0};
      const n1=P1.loc||'',n0=P0?P0.loc:'';const a1=n1?feeAt(n1,B1,n1):null,b1=n1?feeAt(n1,B0,''):null,a0=n0?feeAt(n0,B1,n1||P1.n):0,b0=n0?feeAt(n0,B0,''):0;
      if(a1==null||a0==null){const who=a1==null?P1.n:P0.n;push({l:'bud',w:'Site Fee',e:ed('place'),amb:1,d:DR.chips([[`${who}’s site fee`,'todo']]),cap:'No site fee typed in Locations',area:'Budget',dept:'LOCATIONS',bf:'',af:'to price'})}
      else{feeCk=true;const dl=Math.round((a1+a0)-(b1+b0));if(dl){mAdd(dl);push({l:'bud',w:'Site Fee',e:ed('place'),d:moneyD(o,dl,sqMoney(b1+b0),sqMoney(a1+a0)),cap:`${dl<0?sqMoney(-dl)+' back':'+'+sqMoney(dl)} · from Locations`,area:'Budget',dept:'LOCATIONS',bf:sqMoney(b1+b0),af:sqMoney(a1+a0)})}}}
    // tags and the NYU level
    if(tagA.length||tagR.length){const ch=tagR.map(([v,i,had])=>[tagName(v)+(had?'':' · not on this scene'),'void']).concat(tagA.map(([v])=>[tagName(v),'todo']));let cap=tagR.length&&!tagA.length?'Removed':tagA.length&&!tagR.length?'Added':'Changed';let bad=0,amb=0,lv=null;
      if(isNYU()){const it=safe(()=>GroveSpecial.items(sc),[])||[];const b4=Math.max(0,...it.map(x=>x.lv||0));const gone=new Set(tagR.filter(x=>x[2]).map(x=>x[0]));const af=Math.max(0,...it.filter(x=>!gone.has(x.cat)).map(x=>x.lv||0));const pb=nyuLevel();const rest=Math.max(1,...scKeys().filter(k=>k!==sc).map(k=>safe(()=>GroveSpecial.scLevel(k),0)));const pa=Math.max(rest,af,tagA.length?b4:0);lv={b:pb,a:pa,sb:b4,sa:af};
        // A(17) (Dec 15): warn BEFORE a change flips the level: a tag added at its lowest level on the chart already lifts it
        const nMin=tagA.length?Math.max(0,...tagA.map(([v])=>tagMinLv(v))):0,nMax=tagA.length?Math.max(0,...tagA.map(([v])=>tagMaxLv(v))):0;if(nMin>pb)lv.a=nMin;
        cap+=tagA.length?(nMin>pb?` · it takes the production from NYU Level ${pb} to Level ${nMin}${nMin>=3?' · Risk Management first':''}`:nMax>pb?` · it could take the production to NYU Level ${nMax}, by the type chosen`:' · NYU level unchanged'):pa<pb?` · the production drops to NYU Level ${pa}`:af<b4?` · sc ${sc} drops to Level ${af||1}`:' · NYU level unchanged';amb=tagA.length&&nMax>pb?1:0;
        const lim=limEl(o,'lim:nyu',/^stay at nyu level \d/i);const N=lim&&lim.tier==='Fixed'?parseInt((lim.n.match(/level (\d)/i)||[])[1],10):0;if(tagA.length&&N){amb=1;const mn=Math.min(...tagA.map(([v])=>tagMinLv(v)));if(mn>N){bad=1;hold.push({k:'lim',t:`It takes the production past NYU Level ${N}, Fixed in the Brief`})}}}
      const t=push({l:'due',w:'Tags',e:[...tagR,...tagA].map(x=>x[1]+1),bad,amb,d:DR.chips(ch),cap,area:'Paperwork & NYU',dept:'PRODUCTION',af:cap});t.lv=lv}
    // words
    if(wordsN)push({l:'story',w:'Script',e:ed('words'),amb:1,d:DR.chips([[`Rewrite needed · ${dirN()}`,'todo']]),cap:`${dirN()} writes the new words`,area:'Story',dept:'STORY',af:'Rewrite needed'});
    cutL.forEach(([v,i])=>push({l:'story',w:'Script',e:[i+1],d:DR.chips([['Cut · '+(v||'lines to name'),'todo']]),cap:'A suggested revision · Script Desk',area:'Story',dept:'STORY',af:'Cut · '+(v||'lines to name')}));
    if(st.cut){const w=scW(o,sc);push({l:'story',w:'The scene',e:ed('cut'),amb:w>=4?1:0,d:w?DR.pips('Sc '+sc,w):DR.chips([['Sc '+sc,'void']]),cap:w?`Weight ${w} · ${WTN[w]} · off the Board`:'Off the Board',area:'Story',dept:'STORY',bf:'Sc '+sc,af:'cut'})}
    if(pick){const sh=safe(()=>Object.values(SEQ.shots||{}).filter(x=>x&&String(x.sc)===sc),[])||[];push({l:'sch',w:'Pickup',e:[pick[1]+1],amb:1,d:DR.chips([[pick[0]||'Shots to name','todo'],['Doesn’t count against the shoot days','done']]),cap:`A small unit after the last day · ${dirN()} and ${dpN()}${sh.length?` · ${plural(sh.length,'shot')} on the list`:''}`,area:'Schedule & Shots',dept:'CAMERA',af:'A small-unit pickup'})}
    // C: what the plan blocks do
    shX.forEach(z=>{const s2=z.TT&&z.TT.s;const nm=s2?'Shot '+shotN(s2):'A shot';const pr=PRIN[shotPri(z.id)]||'';
      push({l:'sch',w:nm,e:[z.i+1],amb:z.how==='drop'?1:0,d:z.TT?(z.how==='drop'?DR.chips([[nm+' · '+(s2.act||'').slice(0,40),'void']]):DR.move(hmS(z.TT.tot),z.m!=null?hmS(Math.max(0,z.TT.tot-z.m)):'?')):DR.chips([['Not on the shot list','todo']]),
        cap:`${HOWN[z.how]||z.how}${z.m!=null?' · saves '+hmS(z.m)+' on the shot list':' · to time in the Sequencer'}${pr?' · priority '+pr:''}`,area:'Schedule & Shots',dept:'CAMERA',bf:z.TT?hmS(z.TT.tot):'',af:z.how==='drop'?'dropped':z.m!=null?hmS(Math.max(0,z.TT.tot-z.m)):'shaved'})});
    if(st.meal&&E1){const d=st.meal.d;const m0=((E0.L||{})[d]||{}).meal,m1=((E1.L||{})[d]||{}).meal;const c1=((E1.L||{})[d]||{}).call;
      push({l:'sch',w:'Meal · '+dayName(d),e:mealI!=null?[mealI+1]:[],d:DR.move(m0?mClk(m0.start):'No meal',m1?mClk(m1.start):'No meal'),cap:m1&&c1!=null?`Starts ${hmS(m1.start-c1)} after call${m1.start-c1<=(+P.meal||6)*60?' ✓':` · over ${P.meal||6} hr`}`:'The Board follows',area:'Schedule & Shots',dept:'PRODUCTION',bf:m0?mClk(m0.start):'No meal',af:m1?mClk(m1.start):'No meal'})}
    callX.forEach(([dd,m,i])=>{const c0=((E0.L||{})[dd]||{}).call,c1=E1?((E1.L||{})[dd]||{}).call:null;push({l:'sch',w:'Call · '+dayName(dd),e:[i+1],d:DR.move(c0!=null?mClk(c0):'?',c1!=null?mClk(c1):'?'),cap:`${m>0?hmS(m)+' later':hmS(-m)+' earlier'} · every call sheet that day follows`,area:'Schedule & Shots',dept:'PRODUCTION',bf:c0!=null?mClk(c0):'',af:c1!=null?mClk(c1):''})});
    trvX.forEach(([dd,act,i])=>{const R2=safe(()=>H().get('trv~'+dd)?GroveTravel.compute(GroveTravel.facts(+dd)):null,null);const late=R2?(R2.late||[]):[];const lt=o2=>{const r=R2.P[o2.id]||{};return r.arrive!=null&&o2.setBy!=null?r.arrive-o2.setBy:0};
      const [kind,arg]=String(act).split(':');const n=+arg||0;let after=null;if(R2&&(kind==='earlier'||kind==='call'))after=late.filter(o2=>lt(o2)>n).length;
      const W_={reassign:'Reassign riders · Suggest plan searches every seat',earlier:`Pickups leave ${hmS(n)} earlier`,call:`Crew call ${hmS(n)} later`,straight:'People who live near set go straight there',veh:'Add a vehicle or a rideshare'}[kind]||act;

      push({l:'ppl',w:'Travel · '+dayName(dd),e:[i+1],amb:after?1:0,d:after!=null?DR.move(plural(late.length,'person','people')+' late',after?plural(after,'person','people')+' late':'Everyone on time'):DR.chips([[W_,'todo']]),cap:after!=null?W_:`${W_} · the Travel plan follows`,area:'Travel',dept:'TRANSPORTATION',bf:R2?plural(late.length,'late'):'',af:after!=null?plural(after,'late'):W_});
      if(kind==='veh'&&canMoney()){const rc=rideRate();push({l:'bud',w:'Money',e:[i+1],amb:rc==null?1:0,d:rc!=null?moneyD(o,rc.v,'$0','+'+sqMoney(rc.v)):DR.chips([['What it costs to type','todo']]),cap:rc?rc.why:'Nothing in The Grove prices it yet',area:'Budget',dept:'TRANSPORTATION',af:rc?'+'+sqMoney(rc.v):'to price'});if(rc)mAdd(rc.v)}});
    ndX.forEach(([id,act,i])=>{const n=needOf(id);if(!n)return;const [kind,arg]=String(act).split(':');const est=canMoney()?safe(()=>GroveBB.num(nMoney(id).est),null):null;
      if(kind==='ret')push({l:'due',w:'Return · '+n.n,e:[i+1],d:DR.move(n.ret?dS(n.ret):'No date',dS(arg)),cap:`Back to ${n.from||'its owner'}`,area:'Gear & Needs',dept:'PRODUCTION',bf:n.ret?dS(n.ret):'',af:dS(arg)});
      else if(kind==='part')push({l:'due',w:'Return · '+n.n,e:[i+1],d:DR.chips([[n.n+' · back early','done']]),cap:'What isn’t needed again goes back first · one trip fewer later',area:'Gear & Needs',dept:'PRODUCTION',af:'back early'});
      else if(kind==='ext'){push({l:'due',w:'Return · '+n.n,e:[i+1],d:DR.move(n.ret?dS(n.ret):'No date',n.ret?dS(isoD(new Date(D0(n.ret).getTime()+(+arg||1)*864e5))):plural(+arg||1,'more day')),cap:'Extended with the vendor',area:'Gear & Needs',dept:'PRODUCTION',af:'extended'});push({l:'bud',w:'Money',e:[i+1],amb:1,d:DR.chips([['What one more day costs, from the vendor','todo']]),cap:'Against the trip it saves',area:'Budget',dept:'PRODUCTION',af:'to price'})}
      else if(kind==='second'){if(est!=null){mAdd(est);push({l:'bud',w:'Money',e:[i+1],d:moneyD(o,est,'$0','+'+sqMoney(est)),cap:`A second ${n.n} · ${sqMoney(est)} in Needs`,area:'Budget',dept:'PRODUCTION',af:'+'+sqMoney(est)})}push({l:'story',w:'Things',e:[i+1],d:DR.chips([[n.n+' × 2','todo']]),cap:'A second one, in the same account',area:'Gear & Needs',dept:'PROPS',af:n.n+' × 2'})}
      else push({l:'due',w:n.n,e:[i+1],d:DR.chips([[act,'todo']]),cap:'Needs follows',area:'Gear & Needs',dept:'PRODUCTION',af:act})});
    planX.forEach(([k,v,i])=>{const [x2,y2]=v.split('|');
      if(k==='crew')push({l:'ppl',w:'Who',e:[i+1],amb:x2?0:1,d:DR.chips([[(x2||'Nobody named')+(y2?' · '+y2:''),x2?'todo':'block']]),cap:x2?`${first(x2)||x2} does it`:'Assign someone',area:'Crew',dept:'PRODUCTION',af:x2||'Nobody named'});
      else if(k==='filing'){const it=(safe(()=>GroveTL.items(),[])||[]).find(z=>z.id===x2)||(safe(()=>GrovePB.holds(),[])||[]).find(z=>z.id===x2)||{};push({l:'sent',w:'Filing',e:[i+1],d:DR.chips([[T(it.name||it.n||'The filing')+' · '+(y2==='send'?'what’s ready goes now':y2==='hold'?'held until every piece is in':y2),'todo']]),cap:it.d||it.due?'Due '+dS(it.d||it.due):'',area:'Paperwork & NYU',dept:'PRODUCTION',af:y2})}
      else if(k==='ms'){const it=(safe(()=>GroveTL.items(),[])||[]).find(z=>z.id===x2)||{};const kids=(safe(()=>GroveTL.items(),[])||[]).filter(z=>z&&z.m&&z.m.rule&&z.m.rule.a===x2&&!z.done);push({l:'due',w:'Milestone',e:[i+1],d:y2&&D0(y2)?DR.move(it.d?dS(it.d):'No date',dS(y2)):DR.chips([[T(it.name||'The milestone')+' · '+(y2||''),'todo']]),cap:kids.length?`${plural(kids.length,'date')} counted from it move${kids.length===1?'s':''} with it`:'Nothing else is counted from it',area:'Paperwork & NYU',dept:'PRODUCTION',af:y2&&D0(y2)?dS(y2):y2})}
      else if(k==='permit'){if(x2==='withdraw')push({l:'sent',w:'Permit',e:[i+1],d:DR.chips([['Withdraw · '+y2,'todo']]),cap:'Clearances follows',area:'Paperwork & NYU',dept:'LOCATIONS',af:'withdraw'});
        else if(x2==='lss'){const R_=lssRules(sc);push({l:'sent',w:'Limited Size & Scope',e:[i+1],amb:R_.ok&&!R_.miss?0:1,bad:R_.miss?1:0,d:DR.chips(R_.L.slice(0,6)),cap:R_.ok?'From Union & Permit Rules · the scene has to meet every condition':'The rule set isn’t verified: check MOME’s own page before relying on it',area:'Paperwork & NYU',dept:'LOCATIONS',af:'re-staged'})}}
      else if(k==='agree')push({l:'sent',w:'Agreement',e:[i+1],amb:1,d:DR.chips([[x2||'Another agreement','todo']]),cap:'Every rate, term and form the agreement sets follows',area:'Paperwork & NYU',dept:'CAST',af:x2})});
    oth.forEach(([v,i])=>push({l:'story',w:'Change',e:[i+1],d:DR.move('As written',v||'To name'),cap:'Not something The Grove tracks',area:'Story',dept:'STORY',bf:'As written',af:v}));
    if(st.ch.d){const b=estWith(sc,{}),a2=estWith(sc,{d:st.d});const tx=dtS(b,a2);if(b!=null&&a2!=null&&Math.abs(a2-b)>=1)push({l:'sch',w:'Time',e:ed('d'),d:DR.move(hmS(b),hmS(a2)),cap:`${tx} · sc ${sc}’s element time on the Schedule`,area:'Schedule & Shots',dept:'PRODUCTION',bf:hmS(b),af:hmS(a2)})}
    // E6: the days the Schedule drives, priced from that person's own Budget & Books lines (no line → no number)
    if(E1&&canMoney()&&BBready())dayMoney(E0,E1,B0).forEach(t=>{mAdd(t.v);push({l:'bud',w:t.w,e:ed(st.ch.day?'day':st.ch.cut?'cut':'cast'),d:moneyD(o,t.v,t.bf,t.af),cap:t.cap,area:'Budget',dept:t.dept,bf:t.bf,af:t.af})});
    // E4: every Fixed limit in the Brief holds, read from the what-if
    if(E1){const lim=limEl(o,'lim:days',/^\d+\s+shoot days?$/i);if(lim&&lim.tier==='Fixed'){const N=parseInt(lim.n,10);const a2=dayCount(E1.B),b=dayCount(B0);if(N>0&&a2>N&&a2>b)hold.push({k:'lim',t:`${plural(a2,'shoot day')}: ${lim.n} are Fixed in the Brief`})}}
    if(money>0.5&&BBready()){const lc=limEl(o,'lim:cap',/\bcap$/i);if(lc&&lc.tier==='Fixed'){const cap=safe(()=>GroveBB.num(GroveBB.BB().setup.cap),null);const X=safe(()=>GroveBB.calc(),null);if(cap!=null&&X&&X.total+money>cap+0.5)hold.push({k:'lim',t:`${sqMoney(X.total+money)} is over the ${sqMoney(cap)} cap, Fixed in the Brief`})}}
    // fit: the requirements of what the change touches
    const fit=[];const ctx={sc,scs:[sc],L:L1,day:dN,cut:st.cut};const seen=new Set();const addF=f=>{if(!seen.has(f.key)){seen.add(f.key);fit.push(f)}};
    if(st.ch.place&&!P1.none)fitList(o,{k:'place',c:P1.c,loc:P1.loc,area:P1.area,typed:P1.typed},ctx).forEach(addF);
    if(!st.cut&&(st.ch.day||st.ch.tod||st.ch.setups||st.ch.e8||st.ch.light||st.ch.place))o.el.filter(x=>(x.srv.sc||[]).map(String).includes(sc)||(dN&&(x.srv.day||[]).map(String).includes(String(dN)))||(x.lk&&x.lk===(s.loc||''))).forEach(x=>reqsOf(x).forEach(r=>{const sg=/^light:(.+)$/.exec(r.sg||'');if(sg&&sg[1]!==sc)return;const t=timeFit(o,x,r,ctx,sg&&sg[1]);if(t)addF({key:fitKey(x,r,''),el:x.id,eln:x.n,eth:!!x.eth,rid:r.id,n:r.n,lv:r.lv,v:t.v,src:t.src,why:t.why,on:''})}));
    out.filter(z=>z[1]).forEach(([c])=>{const x=o.el.find(y=>String(y.ck)===c);if(x&&['Fixed','Protect'].includes(x.tier))push({l:'story',w:'Brief',e:[],amb:1,d:DR.chips([[x.n+' · '+x.tier,'todo']]),cap:`${x.tier} in the Brief`,area:'Story',dept:'STORY',af:x.n+' · '+x.tier})});
    if(fit.length){const sm=fitSum(fit);const ln=essLine(fit);push({l:'story',w:'Requirements',e:[],amb:sm.essX.length||sm.essU.length?1:0,req:1,d:`<div class="et-ch">${fitChips(fit)}</div>`,cap:ln?ln.t:'',area:'Story',dept:'STORY',af:ln?ln.t:''})}
    // must-land: marked by whoever agrees, never worked out
    const land=((o.sw[sc]||{}).land||[]).filter(Boolean);const ml=land.map((t,i)=>({t,v:opt.ml&&opt.ml[i]!=null?opt.ml[i]:null}));
    Tl.sort((p,q)=>(q.bad?2:q.amb?1:0)-(p.bad?2:p.amb?1:0));
    // by department, with the person asked
    const by=new Map();Tl.forEach(t=>{const k=(t.area||'Story')+'|'+(t.dept||'PRODUCTION');const g=by.get(k)||{area:t.area||'Story',dept:t.dept||'PRODUCTION',st:'k',it:[]};if(t.bad)g.st='r';else if(t.amb&&g.st!=='r')g.st='a';g.it.push([t.bf||'',t.af||t.cap||t.w]);by.set(k,g)});
    const ck=[...by.values()].map(g=>g.it.length===1?[g.st,g.area,g.dept,deptAsk(o,sc,g.dept)||'',g.it[0][0],g.it[0][1]]:[g.st,g.area,g.dept,deptAsk(o,sc,g.dept)||'','',g.it.map(([b,a2])=>b?`${b} → ${a2}`:a2).join(' · ')]);
    // HB45: "Checked · no change" names an area only when the change was really worked out there and came to nothing
    const chk=new Set();if(E1){chk.add('Schedule & Shots');chk.add('Cast')}if((st.ch.place&&!P1.none)||st.ch.day||st.ch.cut)chk.add('Travel');
    if(canMoney()&&BBready()&&(E1&&(!st.ch.place||feeCk)||feeCk))chk.add('Budget');
    if(!st.cut&&dN&&(st.ch.day||st.ch.tod||st.ch.place)&&o.el.some(x=>(x.srv.sc||[]).map(String).includes(sc)&&reqsOf(x).length)&&fit.length)chk.add('Story');
    const none=AREAS.filter(a2=>chk.has(a2)&&!Tl.some(t=>t.area===a2));const lvT=Tl.find(t=>t.lv);
    return {sc,T:Tl,fit,ess:essLine(fit),sum:fitSum(fit),ml,ck,none,chk:[...chk],hold,mins,money,lv:lvT?lvT.lv:null,st,blocks:(blk||[]).length,E1,chain:E1?{B:E1.B,pat:E1.pat,E:E1}:ch0,cut:st.cut,place:st.ch.place&&!P1.none?P1:null,day:dN}}
  // the recipe a built-in kind makes on a scene, pre-filled from facts (she changes any value)
  function kindBlk(k,sc,det){const s=SCN()[sc]||{};const tg=tagsOf(sc);const has=re=>tg.find(t=>re.test(t))||'';const n=s.setups!=null&&s.setups!==''?+s.setups:null;const dn=(/\b(DAY|NIGHT|MORNING|DUSK|DAWN|MAGIC HOUR)\b/i.exec(det||'')||[])[1];const K=own().find(x=>x.k===k);if(K)return clone(K.blk||[]);
    const top=()=>{const it=safe(()=>GroveSpecial.items(sc),[])||[];const m=it.slice().sort((p,q)=>(q.lv||0)-(p.lv||0))[0];return m?m.cat:''};
    switch(k){case 'trim':return [{k:'cutl',v:det||''}];case 'cut':return [{k:'cutsc',v:''}];case 'combine':return [{k:'setups',v:n&&n>1?n-1:''},{k:'other',v:det||'Two scenes play as one'}];case 'fold':return [{k:'cutsc',v:''},{k:'words',v:''}];
      case 'after':return [{k:'tagrem',v:has(/stunt/i)},{k:'words',v:''}];case 'call':return [{k:'words',v:''},{k:'other',v:'Each side shot alone'}];case 'fewdays':return [{k:'other',v:det||'Fewer story days'}];case 'vo':return [{k:'other',v:'Plays as voice-over'},{k:'words',v:''}];
      case 'merge':case 'fewer':return [{k:'castout',v:''}];case 'crowd':return [{k:'bg',v:''}];case 'older':return has(/minor/i)?[{k:'tagrem',v:has(/minor/i)}]:[{k:'other',v:'An older actor plays the child'}];case 'animal':return [{k:'tagrem',v:has(/animal/i)}];
      case 'setups':return [{k:'setups',v:/oner|one shot|one setup/i.test(det||'')?1:(n&&n>1?n-1:'')}];case 'cheat':return [{k:'setups',v:n&&n>1?n-1:''}];case 'oneside':return [{k:'other',v:'One side shot first'}];case 'double':return [{k:'double',v:''}];case 'pickup':return [{k:'pickup',v:det||''}];
      case 'restage':case 'useset':return [{k:'room',v:''}];case 'lss':return [{k:'permit',v:'lss|'},{k:'other',v:det||'Hand-held or a tripod, no holding the sidewalk, no production parking'}];case 'inside':return [{k:'room',v:''},{k:'ie',v:'INT'}];case 'corner':return [{k:'bg',v:''},{k:'other',v:'The set shrinks to its corner'}];
      case 'tod':return [{k:'tod',v:dn?dn.toUpperCase():''}];case 'avail':return [{k:'light',v:'Natural light'}];
      case 'hear':return [{k:'tagrem',v:has(/weapon|fire|stunt/i)},{k:'other',v:'Heard, not shown'}];case 'offscr':return [{k:'other',v:'The action moves off screen'}];case 'lower':return [{k:'tagrem',v:top()}];case 'park':return [{k:'tagrem',v:has(/vehicle/i)}];case 'docked':return [{k:'tagrem',v:has(/water/i)}];
      case 'prop':return [{k:'rem',v:''},{k:'add',v:''}];case 'music':return [{k:'other',v:'The music goes in during the edit'}];default:return []}}
  // the recipe a change agreed on a scene runs (its own values, else the kind's)
  const chBlk=(c,sc)=>c.blk&&c.blk.length?c.blk:kindBlk(c.k,sc,c.det);
  const kindBy=K=>K.by==='p'||K.by==='dp'?'dp':K.by==='m'?'m':'dir';
  // several scenes at once (a move of two scenes, a light change on every scene of a Light ID): one result
  function runMany(o,L,opt){let chain=null;const Rs=L.map(r=>{const R=runRecipe(o,r.sc,r.blk,Object.assign({},opt,{ml:r.ml||(opt||{}).ml,chain}));if(R)chain=R.chain;return R}).filter(Boolean);if(!Rs.length)return null;if(Rs.length===1)return Rs[0];
    const R=Object.assign({},Rs[0]);R.T=Rs.flatMap(r=>r.T.map(t=>Object.assign({},t,{w:t.req||/·/.test(t.w)?t.w:`${t.w} · sc ${r.sc}`})));R.T.sort((p,q)=>(q.bad?2:q.amb?1:0)-(p.bad?2:p.amb?1:0));
    const seen=new Set();R.fit=Rs.flatMap(r=>r.fit).filter(f=>!seen.has(f.key)&&seen.add(f.key));R.ess=essLine(R.fit);R.sum=fitSum(R.fit);R.hold=Rs.flatMap(r=>r.hold);R.ml=Rs.flatMap(r=>r.ml.map(m=>Object.assign({sc:r.sc},m)));
    R.mins={};Rs.forEach(r=>{for(const d in r.mins)R.mins[d]=(R.mins[d]||0)+r.mins[d]});R.money=Rs.some(r=>r.money!=null)?Rs.reduce((s,r)=>s+(r.money||0),0):null;
    const by=new Map();Rs.flatMap(r=>r.ck).forEach(c=>{const k=c[1]+'|'+c[2];const g=by.get(k);if(!g)by.set(k,c.slice());else{if('rak'.indexOf(c[0])<'rak'.indexOf(g[0]))g[0]=c[0];g[5]+=' · '+c[5]}});R.ck=[...by.values()];R.chk=[...new Set(Rs.flatMap(r=>r.chk))];R.none=AREAS.filter(a2=>Rs.every(r=>r.chk.includes(a2))&&!R.T.some(t=>t.area===a2));R.many=Rs;R.E1=chain&&chain.E?chain.E:R.E1;R.chain=chain;return R}

  // ---------- your own kinds of change, and a built-in kind being agreed on a scene: the same builder, with Try it on
  function placeSel(i,b,lab,on){const Pl=places();const cur=String(b.v||'');const known=!cur||Pl.some(p=>cur===p.v||cur.startsWith(p.v+'@'));const groups=[...new Set(Pl.map(p=>p.g))];
    if(b.nw)return `<input ${lab} placeholder="Name the place, then Return" value="" onkeydown="if(event.key==='Enter'&&this.value.trim()){event.preventDefault();GroveHat.ownSet('newplace',${i},this.value)}else if(event.key==='Escape'){event.stopPropagation();GroveHat.ownSet('nwoff',${i})}">`;
    const opt=p=>{const A=p.c?candAreas(p.c):[];return `<option value="${e(p.v)}" ${cur===p.v?'selected':''}>${e(p.n)}</option>`+(A.length>1?A.map(ar=>`<option value="${e(p.v+'@'+ar)}" ${cur===p.v+'@'+ar?'selected':''}>${e(p.n)} · ${e(tc(ar.replace(/^.*?\s+[–-]\s+/,'')))}</option>`).join(''):'')};
    return `<select ${lab} ${on}><option value="">Pick a place</option>${groups.map(g=>`<optgroup label="${e(g)}">${Pl.filter(p=>p.g===g).map(opt).join('')}</optgroup>`).join('')}${known?'':`<option value="${e(cur)}" selected>${e(cur)} · not a place The Grove knows</option>`}<option value="__new">+ New place…</option></select>`}
  function thingSel(i,b,lab,on,sc,plus){const here=sc?thingsOf(sc):[];const cur=String(b.v||'');let L=here;
    if(plus){const hs=new Set(here.map(t=>words(t.n)));L=needs().filter(n=>!n.cut&&!hs.has(words(n.n))).map(n=>({v:'nd:'+n.id,n:n.n,cat:n.dept||''}))}
    if(b.nw)return `<input ${lab} placeholder="Name it" value="${e(/^(el|nd):/.test(cur)?'':cur)}" onchange="GroveHat.ownSet('blk',${i},this.value)">`;
    const known=!cur||L.some(t=>t.v===cur);return `<select ${lab} ${on}><option value="">${plus?'Pick from Needs':'Pick from the scene'}</option>${L.map(t=>`<option value="${e(t.v)}" ${cur===t.v?'selected':''}>${e(t.n)}</option>`).join('')}${known?'':`<option value="${e(cur)}" selected>${e(thingOfV(cur).n)}</option>`}${plus?'<option value="__new">+ Something new…</option>':''}</select>`}
  function blkInput(i,b,sc){const t=(BLK[b.k]||{}).t;if((BLK[b.k]||{}).hid)return `<span class="hb-blv">${e(planLbl(b))}</span>`;const on=`onchange="GroveHat.ownSet('blk',${i},this.value)"`;const lab=`aria-label="${e((BLK[b.k]||{}).n||'')} value"`;
    if(t==='place')return placeSel(i,b,lab,on);if(t==='thing')return thingSel(i,b,lab,on,sc,false);if(t==='thing+')return thingSel(i,b,lab,on,sc,true);
    if(t==='text')return `<input ${lab} value="${e(b.v||'')}" ${on}>`;
    if(t==='slot')return `<input ${lab} placeholder="Best fit · first · or a scene" value="${e(b.v||'')}" ${on}>`;if(t==='num')return `<input ${lab} inputmode="numeric" value="${e(b.v??'')}" ${on}>`;
    if(t==='ie')return `<select ${lab} ${on}><option value="">Pick one</option>${['INT','EXT'].map(x=>`<option ${b.v===x?'selected':''}>${x}</option>`).join('')}</select>`;
    if(t==='tod')return `<select ${lab} ${on}><option value="">Pick one</option>${['DAY','NIGHT','MORNING','DUSK','DAWN','MAGIC HOUR'].map(x=>`<option ${b.v===x?'selected':''}>${x}</option>`).join('')}</select>`;
    if(t==='light')return `<select ${lab} ${on}><option value="">Pick one</option>${LIGHTS.map(x=>`<option ${b.v===x?'selected':''}>${x}</option>`).join('')}</select>`;
    if(t==='day')return `<select ${lab} ${on}><option value="">Any day</option>${dayKeys().map(k=>`<option value="${e(k)}" ${String(b.v)===String(k)?'selected':''}>${e(dayName(k))}</option>`).join('')}</select>`;
    if(t==='role')return `<select ${lab} ${on}><option value="">Pick a role</option>${castKeys().map(k=>`<option value="${e(k)}" ${String(b.v)===String(k)?'selected':''}>${e(roleName(k))}</option>`).join('')}</select>`;
    if(t==='tag')return `<select ${lab} ${on}><option value="">Pick a tag</option>${TAGS().map(([k,n])=>`<option value="${e(k)}" ${b.v===k?'selected':''}>${e(n)}</option>`).join('')}</select>`;return ''}
  // NYC Limited Size & Scope (no film permit): the rule set in Rules & Requirements › Permits (data/permit-rules.js, read from
  // MOME's own page), relied on only once she has ticked it Verified. Each condition is checked against the scene where The Grove
  // holds the fact (its shots' camera support, its tags); the rest stay to check.
  let VFR=null,vfP=null;function vfRules(){if(!VFR&&!vfP){try{vfP=CFAccount.collection('grove').doc('vf_rules').get().then(d=>{VFR=(d.exists&&d.data().v)||{};SQC=null;soon()}).catch(()=>{VFR={}})}catch(x){VFR={}}}return VFR||{}}
  function lssRules(sc){const R=(window.GROVE_PERMITS||{}).nyc_lss;if(!R)return {ok:false,L:[['No rule set','todo']],miss:0};const ok=!!vfRules()['permit.nyc_lss'];const tg=sc?tagsOf(sc):[];
    const rigs=sc?[...new Set((safe(()=>Object.values(SEQ.shots||{}),[])||[]).filter(z=>z&&String(z.sc)===String(sc)).map(z=>String(z.rig||'').trim()).filter(Boolean))]:[];const free=/^(hand-?held|handheld|sticks|tripod)$/i;
    let miss=0;const L=R.cond.map(c=>{let st='todo';if(sc){if(c.k==='camera'&&rigs.length){st=rigs.every(r=>free.test(r))?'done':'block'}else if(c.k==='props'){st=tg.some(x=>/weapon|vehicle/i.test(x))?'block':'done'}else if(c.k==='stunts'){st=tg.some(x=>/stunt/i.test(x))?'block':'done'}}if(st==='block')miss++;return [c.t+(st==='block'&&c.k==='camera'?' · '+rigs.filter(r=>!free.test(r)).join(', '):''),st]});return {ok,L,miss}}
  // what a rideshare costs, from what The Grove holds: a budget line for rideshares (its rate), else rideshares paid in Expenses
  function rideRate(){const RE=/\b(rideshares?|car service|uber|lyft|taxi|cab)\b/i;if(BBready()){const l=allLines().find(z=>RE.test(lineLabel(z)));if(l){const r=+((l.r||{}).r);const v=r>0?r:lineAmt(l).t;if(v>0)return {v:Math.round(v),why:`From Budget & Books · ${acctFull(l.a)} · ${lineLabel(l)}`}}}
    const E=safe(()=>GroveBBX.entries(GroveBBX.X()).filter(r=>RE.test((r.desc||'')+' '+(r.ven||''))&&+r.amt>0),[])||[];if(E.length)return {v:Math.round(E.reduce((s,r)=>s+(+r.amt),0)/E.length),why:`From Expenses · the rideshares paid so far`};return null}
  function planLbl(b){const [x,y]=String(b.v||'').split('|');if(b.k==='shot'){const s=safe(()=>SEQ.shots[x],null);return `${s?'Shot '+shotN(s):'A shot'} · ${HOWN[y]||y||''}`}if(b.k==='meal')return x==='add'?'Add a meal':x==='earlier'?'One scene earlier':/^after:/.test(x)?'After sc '+x.slice(6):x;
    if(b.k==='callsh')return `${dayName(x)} call ${+y>0?hmS(+y)+' later':hmS(-y)+' earlier'}`;if(b.k==='travel')return `${dayName(x)} · ${y}`;if(b.k==='need')return `${(needOf(x)||{}).n||'A Need'} · ${y||''}`;return String(b.v||'')}
  const byName=by=>by==='m'?'':by==='dp'||by==='p'?dpFull():dirFull();
  // Try it on: the engine's answer for this recipe on one scene
  function tryHTML(o,x,sc,ed){if(!sc||!SCN()[sc])return '';const R=runRecipe(o,sc,x.blk||[],{ml:(x.ml||{})[sc],min:x.min});if(!R)return '';const held=R.hold.length,att=R.T.filter(t=>t.amb&&!t.bad).length;const who=byName(x.by);
    const bar=`<div class="et-bar"><span class="et-cnt${held?' bad':att?' amb':''}">${held?`${held} held`:att?`${att} to look at`:'No problems'}</span><span>${plural(R.blocks,'block')}</span>${R.fit.length?`<span class="et-req">${fitChips(R.fit)}</span>`:''}</div>`;
    const ml=R.ml.length?`<div class="hb-sub">Must Land · ${who?e(first(who))+'’s call':'your call'}</div><ul class="et-ml">${R.ml.map((m,j)=>`<li><button type="button" class="${m.v===1?'y':m.v===0?'n':''}" ${ed?'':'disabled'} aria-label="Must land ${j+1}: ${m.v===1?'keeps it':m.v===0?'loses it':'not marked'}" onclick="GroveHat.ownSet('ml',${j})">${m.v===1?'✓ Keeps it':m.v===0?'✕ Loses it':'Keeps it?'}</button><span>${e(m.t)}</span></li>`).join('')}</ul>`:'';
    const hd=held?`<div class="et-hold">${R.hold.map(h=>`<div><b>Held</b> ${e(h.t)}</div>`).join('')}</div>`:'';
    const ov=R.sum.essX.length&&ed?`<label class="hb-f et-ov"><span>Why it’s agreed without ${R.sum.essX.map(f=>'“'+e(f.n)+'”').join(', ')}${R.sum.essX.some(f=>f.eth)?` · note that you spoke with ${e(dirN())}`:''}</span><input id="hbOvWhy" aria-label="Override reason" value="${e(x.why||'')}" oninput="GroveHat.ownSet('why',0,this.value)"></label>`:'';
    return `<div class="hb-try" data-try="${e(sc)}">${bar}${hd}${ml}<div class="et-tiles">${R.T.length?R.T.map(tileH).join(''):'<div class="hb-b">Add a block, or give a block its value.</div>'}</div>${R.none.length&&R.T.length?`<div class="et-none"><b>Checked · no change:</b> ${R.none.map(e).join(' · ')}</div>`:''}${ov}</div>`}
  function ownHTML(sc){const x=ui().ownEd;if(!x)return '';const L=own();const o=rec();const ed=canEdit();const tsc=x.tsc&&SCN()[x.tsc]?x.tsc:sc;const use=!!x.use;const mine=L.some(y=>y.k===x.k);
    const R=tsc?runRecipe(o,tsc,x.blk||[],{ml:(x.ml||{})[tsc],min:x.min}):null;const held=R&&R.hold.length;const needWhy=R&&R.sum.essX.length&&!T(x.why);
    const blocks=`<div class="hb-sub">What It Does</div>
      <div class="hb-blks">${(x.blk||[]).map((b,i)=>`<div class="hb-blk"><span class="et-n">${i+1}</span><b>${e((BLK[b.k]||{}).n||b.k)}</b>${blkInput(i,b,tsc)}<button type="button" class="hb-x" aria-label="Remove block ${i+1}" onclick="GroveHat.ownSet('blkdel',${i})">✕</button></div>`).join('')}</div>
      <select aria-label="Add a building block" onchange="GroveHat.ownSet('blkadd',0,this.value)"><option value="">+ Building block…</option>${BLOCKS.map(([g,L2])=>`<optgroup label="${e(g)}">${L2.map(([k,n])=>`<option value="${k}">${e(n)}</option>`).join('')}</optgroup>`).join('')}</select>`;
    const trySel=use?'':`<label class="hb-f"><span>Try it on</span><select aria-label="Try it on" onchange="GroveHat.ownSet('tsc',0,this.value)">${scKeys().map(k=>`<option value="${e(k)}" ${String(tsc)===String(k)?'selected':''}>Sc ${e(k)} · ${e(scSet2(k))}</option>`).join('')}</select></label>`;
    if(use)return `<div class="hb-own use" data-use="${e(x.k)}">${blocks}${tryHTML(o,x,tsc,ed)}</div>`;
    return `<div class="hb-own"><div class="hb-ownh"><h3>${mine?'Edit Your Change':'Your Own Change'}</h3><button type="button" class="hb-x" aria-label="Close your change" onclick="GroveHat.ownClose()">✕</button></div>
      <label class="hb-f"><span>Name</span><input aria-label="Change name" value="${e(x.n||'')}" onchange="GroveHat.ownSet('n',0,this.value)"></label>
      <label class="hb-f"><span>Category</span><select aria-label="Change category" onchange="GroveHat.ownSet('cat',0,this.value)">${CATS.map(c=>`<option ${x.cat===c?'selected':''}>${e(c)}</option>`).join('')}</select></label>
      <label class="hb-f"><span>Who agrees</span><select aria-label="Who agrees" onchange="GroveHat.ownSet('by',0,this.value)">${[['dir',dirN()],['dp',dpN()+' (DP)'],['m','Just me']].map(([k,n])=>`<option value="${k}" ${x.by===k?'selected':''}>${e(n)}</option>`).join('')}</select></label>
      ${blocks}
      <label class="hb-f"><span>Suggest it when</span><select aria-label="Suggest it when" onchange="GroveHat.ownSet('when',0,this.value)"><option value="never" ${!x.when||x.when==='never'?'selected':''}>Never</option>${TRIG.map(([k,n])=>`<option value="${k}" ${x.when===k?'selected':''}>${e(n)}</option>`).join('')}</select></label>
      <label class="hb-f"><span>Saves about (min)</span><input aria-label="Saves about minutes" inputmode="numeric" value="${e(x.min??'')}" onchange="GroveHat.ownSet('min',0,this.value)"></label>
      ${trySel}${tryHTML(o,x,tsc,ed)}
      <div class="hb-inl"><button type="button" class="btn or" onclick="GroveHat.ownSave()">Save</button><button type="button" class="btn" id="hbOwnUse" ${held||needWhy?'disabled':''} onclick="GroveHat.ownSave(${a(tsc)})">${held?'Held · it breaks a rule':'Save and agree it for sc '+e(tsc)}</button>${mine?`<button type="button" class="btn" onclick="GroveHat.ownDel(this)">Delete</button>`:''}</div>
      ${L.length?`<div class="hb-sub">Yours</div><div class="hb-inl">${L.map(y=>`<button type="button" class="btn s ${y.k===x.k?'bk':''}" onclick="GroveHat.ownEdit(${a(y.k)})">${e(y.n)}</button>`).join('')}</div>`:''}</div>`}

  // ---------- fit in the homes: Casting (a candidate), Scouting (a place) and Needs read and write through these
  function fitSubj(kind,rc,extra){if(kind==='person')return {k:'person',c:rc,ck:String(extra||'').replace(/^c:/,'')};if(kind==='need')return {k:'need',n:rc};const m=/^(place|set):(.*)$/.exec(extra||'');return {k:'place',c:rc,loc:rc.loc&&LOCS_()[rc.loc]?rc.loc:'',area:m?m[2]:extra||'',part:m?m[1]:''}}
  function fitRows(kind,rc,extra,offered){const o=rec();const S=fitSubj(kind,rc,extra);const L=fitList(o,S);if(kind==='place')needsSoon();if(!offered||kind!=='place')return L;
    subjEls(o,S).forEach(x=>{const pl=elPlace(x).length>1;sdOffers(o,x).forEach(f=>{const r={id:f.rid,n:f.n,lv:'E',only:pl&&f.set?[f.set]:null};fitAreas(x,r,S).forEach(ar=>{const v=fitRead(o,x,r,S,null,ar);L.push({key:fitKey(x,r,ar),el:x.id,eln:x.n,eth:!!x.eth,rid:r.id,n:r.n,lv:'E',v:v.v||'',src:v.src||'',why:v.why||'',area:ar,on:S.c?candName(S.c):S.loc||'',off:1})})})});return L}
  // rows for a home: requirement · level · Meets / Close / Misses (click the lit one again to clear it)
  function fitHTML(kind,rc,extra,fn,ed){const L=fitRows(kind,rc,extra,true);if(!L.length)return '';const o=rec();const ov=ovrOn(o,kind==='place'?candName(rc):rc.name||rc.n||'');
    return `<div class="ef-rows">${L.map(f=>`<div class="ef-row${f.src==='sug'?' sg':''}"><span class="ef-n"><span class="hb-req ${f.off?'sg':f.lv}"${f.off?' title="From Script Desk · not accepted in the Brief yet"':''}>${LV[f.lv]}</span><b>${e(f.n)}</b>${f.why&&f.src!=='you'&&words(factOf(f.why))!==words(f.n)?`<small title="${e(f.why)}" data-why="${e(f.why)}" tabindex="0">${e(factOf(f.why))}</small>`:''}</span><span class="ef-seg" role="group" aria-label="${e(f.n)}">${[['m','Meets'],['c','Close'],['x','Misses']].map(([v,n])=>`<button type="button" class="${f.v===v?'on v'+v+(f.src==='sug'?' sg':''):''}" ${ed?'':'disabled'} aria-pressed="${f.v===v&&f.src==='you'}" onclick="event.stopPropagation();${fn}('${e(rc.id)}','${e(f.key)}','${f.v===v&&f.src==='you'?'':v}')">${n}</button>`).join('')}</span></div>`).join('')}${ov.map(v=>`<div class="ef-ovr">Chosen with an override · ${e(v.rq)} · ${e(v.why)}</div>`).join('')}</div>`}
  const factOf=w=>{const t=String(w||'');const m=/^From [^·]+ · (.+)$/.exec(t);const x=m?m[1]:t;return x.charAt(0).toUpperCase()+x.slice(1)};
  const ovrOn=(o,name)=>{name=T(name).toLowerCase();if(!name)return [];return o.el.flatMap(x=>(x.ovr||[]).filter(v=>T(v.on).toLowerCase()===name))};

  // ---------- page
  function briefHTML(){const o=rec();const ed=canEdit();const u=ui();if(u.tab!=='sc'&&u.tab!=='el')u.tab='sc';
    if(u.open&&!elOf(o,u.open))u.open=null;if(u.scOpen&&!SCN()[u.scOpen])u.scOpen=null;
    const x=u.tab==='el'&&u.open?elOf(o,u.open):null,s=u.tab==='sc'&&u.scOpen?u.scOpen:null;
    const list=u.tab==='sc'?scenesHTML(o,ed):elementsHTML(o,ed);
    const pan=x?elPanel(o,x,ed):s?scPanel(o,s,ed):'';
    return `<div class="hb-top"><h1>Producer’s Brief</h1><span class="zf-bw">${GrovePrint.bwToggle()}<button type="button" class="btn" onclick="GroveHat.print()">Print</button></span></div>
      <nav class="hb-tabs"><button type="button" class="${u.tab==='sc'?'on':''}" onclick="GroveHat.tab('sc')">Scenes<span class="hb-n">${scKeys().length}</span></button><button type="button" class="${u.tab==='el'?'on':''}" onclick="GroveHat.tab('el')">Elements<span class="hb-n">${o.el.length}</span></button></nav>
      <div class="hb-split ${pan?'po':''}"><div class="hb-lst">${list}</div>${pan}</div>`}

  // =====================================================================================================================
  // PART 2 · THE SQUEEZE (Dec 14): Decide · Status · Decision Log and the catch engine. Spec: design/producer-hat/part2/SPEC.md,
  // drawing code and CSS ported from design/producer-hat/part2/squeeze-reference.html (prefix z).
  // Record (area hat): phs {v:1, dec:{id:{L,t,at}}, snz:{id:{until,r,at}}, pos:{id:{v,n,ent,at}}, cov:{id:{key:1}}, rsn:{id:text},
  //   own:[{id,t,by,els,ow,lanes,opts,at}] her own decisions, qf:{id:{d,o}} quick-fix ticks and owners, qx:[{id,t,f,at}] quick fixes
  //   from the old check-in, ci:{question id (+'@'+day for a shoot-day question):{a,at}}, cx:[{id,q,k,t,x,pk,f,o,go,by,at}] what a
  //   Check-In answer became, stk:{stuck id:{b what's blocking, by her own decide-by date}}, rk:{riskId:{lo,hi,m}}, seen:{id:first seen}, gm ''|ms|days, gmDays, log:[entry]}.
  // Nothing that can be recalculated is stored: decisions come from the catches below every time the page draws.
  // A catch = one small function (o, F, out) that reads facts already in The Grove and pushes a decision (out.d) or a
  // quick fix (out.q). It stays silent when its facts aren't there. Add new ones to CATCHES.
  // =====================================================================================================================
  const SQB=()=>({v:1,dec:{},snz:{},pos:{},cov:{},rsn:{},own:[],qf:{},qx:[],ci:{},cx:[],stk:{},rk:{},seen:{},ask:{},ml:{},amt:{},gm:'',gmDays:7,log:[]});
  function srec(){const r=safe(()=>H().get('phs'),null);return Object.assign(SQB(),r&&r.d?clone(r.d):{})}
  function sput(o){const h=H();if(!h||!canEdit())return false;return h.put('phs',{t:'phs',ar:'hat',w:['hat'],d:o})}
  function smut(fn,quiet){if(!canEdit()){toast('You can view The Squeeze, not change it');return}const o=srec();if(fn(o)===false)return;sput(o);if(!quiet)soon()}
  const meN=()=>T(safe(()=>H().myName(),''))||'You';
  const isMe=p=>!p||T(p).toLowerCase()===meN().toLowerCase();
  const first=n=>firstName(n)||'';
  const ini=n=>String(n||'').split(/\s+/).filter(Boolean).map(w=>w[0]).join('').slice(0,2).toUpperCase();
  const hmS=m=>{const s=m<0?'−':'';m=Math.abs(Math.round(m));return s+(m>=60?Math.floor(m/60)+' hr'+(m%60?' '+m%60+' min':''):m+' min')};
  const clk=ts=>new Date(ts).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
  const dWk=ts=>new Date(ts).toLocaleDateString('en-US',{weekday:'short'});
  const dLong=ts=>new Date(ts).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
  const sameDay=(a,b)=>isoD(new Date(a))===isoD(new Date(b));
  const isoTs=(iso,min)=>{const d=D0(iso);return d?d.getTime()+(min==null?0:min)*6e4:null};
  const endOf=iso=>{const d=D0(iso);return d?d.getTime()+(23*60+59)*6e4:null};
  const mClk=min=>{const h=Math.floor(min/60)%24,m=Math.round(min%60);return `${h%12||12}:${p2(m)} ${h<12?'AM':'PM'}`};
  const plural=(n,w,ws)=>`${n} ${n===1?w:(ws||w+'s')}`;
  const WTN=['','Optional','Minor','Supporting','Major','Essential'];
  const LANE={story:['Story','L-story'],sch:['Schedule','L-sch'],bud:['Budget','L-bud'],ppl:['People','L-ppl'],sent:['Sent & signed','L-sent'],due:['Deadlines','L-due']};
  const AREAS=['Story','Cast','Crew','Locations','Paperwork & NYU','Gear & Needs','Travel','Schedule & Shots','Budget'];
  const AREATOOL={'Story':['hat','Producer’s Brief','the Producer’s Brief'],'Cast':['people','Casting','Casting'],'Crew':['people','Roster','People'],'Locations':['loc','Shooting Locations','Locations'],'Paperwork & NYU':['clear','Releases','Clearances & Releases'],'Gear & Needs':['needs','Needs','Production & Set Needs'],'Travel':['call','Days','Call Sheets · Travel'],'Schedule & Shots':['sched','Schedule','the Schedule and Sequencer'],'Budget':['budget','Budget','Budget & Books']};
  // The Check-In set (Part 2B, Dec 14): the Claude Doc "The Squeeze: Check-In questions for NYU grad productions", with her
  // edits of 1:19 PM (no gear checkout questions; outside rentals and gear hand-offs between productions instead).
  // [id (stable, the key in phs.ci), stage, flags, question, what the triggering answer asks for, kind, what it becomes, options, tool]
  //   stage: dev · dev>pre · pre · pre>prod · prod (asked only the day after a shoot day) · prod>post · post · post>dist · dist · any
  //   flags: n = triggers on No (every other one on Yes) · u = names NYU / the school (asked on school productions only) · x = needs a next shoot day
  //   kind: q Quick fix · k Trade-off · g Hard stop · log straight to the Decision Log · stuck the Stuck item
  const CHECKIN=[
    ['d1','dev','u','Has a faculty member or your Production Advisor asked for a script change that isn’t in the current draft?','Which scene, what change','q','Scene marked unstable; script lock date checked'],
    ['d2','dev','','Is the script still being rewritten after the date you planned to lock it?','Which scenes, final by when','k','Script lock moves; everything counted from it moves',['Move the script lock to the new date','Lock the scenes that are final and carry the rest with their own date','Hold the lock and stop the rewrite']],
    ['d3','dev','u','Does the script include something NYU treats as a special scene that isn’t tagged yet?','Which scene, what','q','Tag suggested; production level rechecked'],
    ['d4','dev','','Does the script use a real brand, real music, a real person or a recognizable private place that isn’t in Clearances?','Which scene, what','q','Clearance item',null,['clear','Releases']],
    ['d5','dev','','Is the script based on someone else’s story, life or material without a signed agreement?','What material, who holds it','g','Hard stop in Rights before money is committed',['Get the agreement signed before anything is booked','Rewrite so it no longer rests on the material']],
    ['d6','dev','','Have you and the director disagreed on what the film must keep, in a way the Brief’s scene weights don’t show?','Which scene or element','q','Brief opens on it to rescore',null,['hat','Producer’s Brief']],
    ['d7','dev','','Is any money you’re counting on (your own, the director’s, family, a grant, crowdfunding) not confirmed or not yet received?','Which source, how much, when','k','Trade-off before anything is booked',['Hold bookings until it’s confirmed','Plan to the money that’s confirmed','Book now and name what gives if it doesn’t arrive']],
    ['d8','dev','n','Have the crew roles been decided for each production?','Which positions are open','q','Open position item, dated before the tech scout',null,['people','Roster']],
    ['d9','dev','nu','Is the script going to be in its final draft form by NYU’s deadline?','Which scenes are open, the date it will be final','k','Trade-off: what the deadline gates, and what can lock without those scenes',['Lock what’s final and carry the open scenes with their own date','Hold everything until the script is final','Cut or simplify the open scenes']],
    ['t1','dev>pre','u','Are your shoot dates still unconfirmed against the program’s shooting window?','Which dates are in doubt','g','Hard stop on booking until confirmed',['Confirm the dates before anything is booked','Move the shoot inside the window']],
    ['t2','dev>pre','','Has the director changed the scope (more locations, more cast, more days) since the budget cap was set?','What grew','q','Checked against the Fixed days and cap'],
    ['t3','dev>pre','','Has anyone been offered a role or a crew position by text or in person that Casting or People doesn’t show?','Who, which role','q','Quick fix: record or withdraw'],
    ['t4','dev>pre','','Is the script you’re about to break down still changing scene order?','Which scenes','q','Breakdown held for those scenes'],
    ['t5','dev>pre','','Are there any creative / production decisions that the Director has said are “musts”? (specific locations, role descriptions, props, etc.)','What, which scene or role','q','Brief element suggested as Protect, Check with the director',null,['hat','Producer’s Brief']],
    ['p1','pre','u','Has your Production Advisor asked for a change, a document or a meeting that isn’t in the Production Book?','What, by when','q','Deadline item with its missing pieces'],
    ['p2','pre','u','Has Risk Management questioned or declined something in a special scene form or the Safety Plan?','Which scene, what they said','g','Hard stop on that scene: change it or resubmit',['Change the scene','Resubmit with what they asked for']],
    ['p3','pre','','Is a certificate of insurance requested but not yet in hand for a location or a vendor that needs it before pickup or load-in?','Which location or vendor, date needed','q','Quick fix with the request date'],
    ['p4','pre','u','Has the plan changed (a location, a vehicle, a stunt, a prop weapon, the day count) since the Production Book was shared?','What changed','q','Flag: the Book no longer matches; what must be resent'],
    ['p5','pre','','Does a location need a city or village permit that nobody has applied for?','Which location, first day there','q','Permit item with its filing date',null,['clear','Releases']],
    ['p6','pre','','For a SAG-AFTRA member, is any relevant paperwork not yet submitted or acknowledged?','Who, which form','g','Hard stop on that actor’s first day',['Submit it before their first day','Move their scenes until it’s acknowledged']],
    ['p7','pre','','Is a minor cast without the guardian, permit or hours confirmed in writing?','Who, what’s missing','g','Hard stop on their scenes',['Get it confirmed in writing before their scenes','Move their scenes until it is']],
    ['p8','pre','','Has an actor or their agent set a condition (pay, travel, meals, a day off, billing) that isn’t in their deal memo?','Who, what','q','Checked against budget, credits and the day'],
    ['p9','pre','','Has a cast member given you new dates or hours that Casting doesn’t show?','Who, which day, the hours','q','Checked against that day’s order'],
    ['p10','pre','','Has an actor raised a concern about a scene (intimacy, a stunt, an animal, smoking, hair or appearance changes)?','Who, which scene','k','Trade-off with the director; special scene check',['Change the scene with the director','Keep the scene as written, with what they asked for in place']],
    ['p11','pre','','Are background performers promised by a friend or a group with no names or releases yet?','Which scene, how many','q','Quick fix: names and releases before the day'],
    ['p12','pre','','Has someone on the crew told you they may drop out, or can only work part of the shoot?','Who, which days','k','Trade-off on that position',['Replace them','Cover those days with someone already on the crew','Move the work to the days they can do']],
    ['p13','pre','','Does a cast or crew member have a class, an exam or another shoot on a day they’re scheduled?','Who, which day, which hours','q','Checked against that day’s order'],
    ['p14','pre','','Have you promised to crew on someone else’s film on dates that touch your own prep or shoot?','Which dates','q','Timeline conflict on your own tasks'],
    ['p15','pre','','Has a location owner, a building manager or a co-op board asked for something beyond the agreement (a fee, a deposit, shorter hours, their own insurance wording)?','Which location, what','k','Trade-off with that location’s Plan B',['Agree to what they asked','Negotiate it down','Go to the location’s Plan B']],
    ['p16','pre','','Is a location confirmed only by a tenant, a friend or an employee, not the person who can sign?','Which location, who can sign','q','Quick fix: signature before the lock'],
    ['p17','pre','','Has a location’s backup choice gone cold or been lost?','Which location','q','Plan B gap reopens on that element',null,['hat','Producer’s Brief']],
    ['p18','pre','','Has anything changed at a locked location since its scout (construction, new neighbors, access, noise, a schedule conflict)?','Which location, what','q','Flag on that location’s days'],
    ['p19','pre','','Is there a location the director hasn’t seen in person?','Which location','q','Quick fix before the tech scout'],
    ['p20','pre','','Do neighbors or a business next to a location need notice that nobody has given?','Which location, which day','q','Quick fix: notice posted'],
    ['p21','pre','','Has the DP or a department head asked for gear that isn’t on the pick sheets and isn’t in Needs?','What, which days','q','Substitute, borrow or rent, with the cost',null,['needs','Needs']],
    ['p22','pre','','Is there gear you need or want to rent from outside the school with no vendor, price or dates confirmed yet?','Which item, which days','q','Need added with its cost; cap check',null,['needs','Needs']],
    ['p23','pre','u','Is school gear passing between your production and another crew member’s with no hand-off time, place and person agreed?','Which gear, who hands it to whom, when','q','Quick fix with an owner'],
    ['p24','pre','','Has a vendor given you a price, a deposit or a pickup time by phone or email that isn’t in Needs or the budget?','Which vendor, what','q','Need and budget updated; cap check',null,['needs','Needs']],
    ['p25','pre','','Is a borrowed item promised by word only (a car, furniture, an instrument, a piece of gear)?','Which item, from whom','q','Quick fix: dates and return confirmed'],
    ['p26','pre','','Is there no confirmed place to store gear, props or wardrobe overnight between shoot days?','Which nights','q','Quick fix with an owner'],
    ['p27','pre','','Has the director or DP asked for something (a shot, a look, a setup) that the shot list or Lighting Plan doesn’t show?','Which scene, what','q','Checked against the day, the power and the budget'],
    ['p28','pre','','Does the director think a scene needs more time than the Board gives it?','Which scene, how much more','q','Checked against that day’s 12 hours'],
    ['p29','pre','','Are you and the director searching for something (a person, a place, a prop, money) with no confirmed option yet?','What, which milestone','stuck','The Stuck item'],
    ['p30','pre','','Have you agreed to pay for something that has no budget line?','What, how much, which department','q','Over-the-cap check',null,['budget','Budget']],
    ['p31','pre','','Have you or the director paid for something that isn’t in Expenses?','Who, what, how much','q','Expense to enter; floor recalculated',null,['exp']],
    ['p32','pre','','Is a deposit or a payment due before money you’re waiting on arrives?','Which payment, which date','k','Trade-off on Cash Flow',['Ask to move the payment date','Cover it from money in hand and name what waits','Drop or swap what the payment is for']],
    ['p33','pre','','Has someone been promised a credit, pay, a meal, a ride or a copy of the film that isn’t recorded?','Who, what','q','Quick fix in Credits, Budget or Travel'],
    ['p34','pre','','Is the meal plan for a shoot day unconfirmed, or missing a dietary need someone has told you about?','Which day, what','q','Quick fix before the call sheet'],
    ['p35','pre','u','Is someone planned as a driver who shouldn’t be (the director, someone without the right license, or a vehicle from a company NYU doesn’t accept)?','Who, which vehicle','g','Hard stop in the Travel plan',['Assign another driver','Change the vehicle']],
    ['p36','pre','','Does a cast or crew member have no way to get to a location at the hour they’re called?','Who, which day','q','Quick fix in the Travel plan'],
    ['p37','pre','','Is there a safety concern about a scene, a location or a person that isn’t tagged in Special Scenes?','Which scene, what','q','Tag suggested; NYU level rechecked'],
    ['x1','pre>prod','u','Is any part of the Production Book not yet approved with Day 1 inside a week?','Which piece','g','Hard stop with who holds it',['Get it approved before Day 1','Send what’s ready now and carry the open piece with its own date']],
    ['x2','pre>prod','','Is anything for Day 1 confirmed only by word of mouth (a location, a vehicle, a rental, a person)?','What, who confirmed it','q','Quick fix: written confirmation'],
    ['x3','pre>prod','','Has any cast or crew member not acknowledged their Day 1 call?','Who','q','Quick fix with an owner'],
    ['x4','pre>prod','','Is any gear, vehicle or key prop for the first days untested?','Which item','q','Quick fix or its Plan B'],
    ['x5','pre>prod','','Has the tech scout raised a problem (power, sound, access, parking) that has no owner yet?','Which location, what','q','Fix List item with an owner'],
    ['x6','pre>prod','','Has the director not signed off on the shot list or the shooting order for Day 1?','Which day','g','Hard stop on that day’s call sheet',['Get the sign-off before the call sheet goes out','Move what isn’t signed off to a later day']],
    ['x7','pre>prod','','Is the money for the first days’ cash costs (meals, gas, tolls, petty cash) not in hand?','How much, which day','g','Hard stop on Cash Flow',['Get the cash in hand before the day','Move the costs to a card someone holds']],
    ['s1','prod','','Did the director or script supervisor flag a take, a performance or a continuity error on [Day 3] that needs a reshoot?','Which scene, what','k','Trade-off: reshoot, cover in the edit, or accept',['Reshoot','Cover it in the edit','Accept it']],
    ['s2','prod','','Did sound or camera report a technical problem with [Day 3]’s footage (noise, focus, exposure, a corrupt card)?','Which scene, what','k','Trade-off: reshoot, ADR or fix in post',['Reshoot','ADR','Fix it in post']],
    ['s3','prod','','Did the director change a scene on [Day 3] (cut lines, combined shots, changed the action) in a way the script and shot list don’t show?','Which scene, what','q','Script and continuity flagged for the edit'],
    ['s4','prod','','Did the director or DP decide on [Day 3] to change how a coming scene is shot?','Which scene, what change','q','Checked against that day and the budget'],
    ['s5','prod','','Is there footage from [Day 3] that nobody has watched, from a location or with an actor you can’t get back?','Which scene','q','Quick fix before that location or actor is released'],
    ['s6','prod','x','Is [Day 4]’s plan depending on something that went wrong on [Day 3] being fixed overnight?','What','g','Hard stop on [Day 4] until it’s confirmed',['Confirm the fix before [Day 4]’s call','Re-plan [Day 4] without it']],
    ['s7','prod','','Has a cast or crew member said they may not work a remaining shoot day?','Who, which day','k','Trade-off on that role or position',['Replace them','Move their work to a day they can do','Cover the day without them']],
    ['s8','prod','','Did someone not show up or arrive late on [Day 3] without telling you first?','Who','k','Trade-off: replace, or confirm them for [Day 4]',['Replace them','Confirm them for [Day 4]']],
    ['s9','prod','','Did someone work a position on [Day 3] who isn’t on the Roster or has no deal memo?','Who, which position','q','Quick fix: added and signed',null,['people','Roster']],
    ['s10','prod','','Did someone appear on camera on [Day 3] without a signed release?','Who','q','Quick fix before they’re hard to reach',null,['clear','Releases']],
    ['s11','prod','','Did an actor ask to change or stop something in a scene on [Day 3] or for a coming scene?','Who, which scene','k','Trade-off with the director',['Change the scene with the director','Keep the scene as written, with what they asked for in place']],
    ['s12','prod','','Was anyone hurt, or was there a near miss, on [Day 3] that isn’t in the DPR?','Who, what','q','Incident in Wrap; what NYU must be told'],
    ['s13','prod','u','Did something happen on [Day 3] that wasn’t in the approved Safety Plan or special scene forms?','Which scene, what','q','Flag: what NYU approved against what was shot'],
    ['s14','prod','u','Did the director drive, or did anyone drive past the hours NYU allows, on [Day 3]?','Who','g','Hard stop in [Day 4]’s Travel plan',['Assign another driver for [Day 4]','Change the travel plan so the hours hold']],
    ['s15','prod','','Did the police, a neighbor, building staff or a passerby stop or challenge the shoot on [Day 3]?','Where, what was said','k','Trade-off on returning to that location',['Go back with what they asked for in place','Move the remaining scenes to another location','Cut what’s left there']],
    ['s16','prod','','Did anyone promise the owner of [location] something on [Day 3] (a repair, a payment, a return visit)?','What, by when','q','Quick fix with an owner'],
    ['s17','prod','','Was [location] left with damage, mess or something of yours behind on [Day 3]?','What','q','Quick fix before the owner finds it'],
    ['s18','prod','','Was anything damaged or lost on [Day 3], whether school gear, a rental or a borrowed item?','What, whose','q','Loss and damage; deposit flagged'],
    ['s19','prod','','Did a piece of gear, a vehicle or a prop fail on [Day 3] that is needed again?','Which item, next day needed','q','Quick fix or its Plan B'],
    ['s20','prod','','Was something borrowed or bought on the spot on [Day 3] that isn’t in Needs?','What, from whom','q','Need added with its return date',null,['needs','Needs']],
    ['s21','prod','','Did anything unplanned end up on camera on [Day 3] that needs clearing (a logo, a passerby, music, artwork)?','Which scene, what','q','Clearance item',null,['clear','Releases']],
    ['s22','prod','','Are all the drives from [Day 3] in the same place tonight?','Who has them','q','Quick fix: split them'],
    ['s23','prod','','Did anyone pay for something on [Day 3] that isn’t in Expenses?','Who, what, how much','q','Expense to enter; floor recalculated',null,['exp']],
    ['s24','prod','','Did [Day 3] cost more than planned in a way that repeats on the remaining days (meals, transport, expendables)?','What, how much a day','q','Over-the-cap check on the days left',null,['budget','Budget']],
    ['w1','prod>post','u','Is any school gear not ready to go back clean, complete and on the return date?','Which item, what’s wrong','q','Return item',null,['needs','Needs']],
    ['w2','prod>post','','Is a Location Condition Report or a walkthrough with the owner still not done for a location you’ve left?','Which location','q','Quick fix before a damage claim'],
    ['w3','prod>post','','Does anyone still hold receipts, petty cash or a production card?','Who','q','Quick fix before the final budget'],
    ['w4','prod>post','','Does the director already want a pickup or a reshoot?','Which scene, why','q','Pickup in Post Schedule; budget and gear check',null,['postsch','Timeline']],
    ['w5','prod>post','','Has the editor, composer, sound designer or colorist changed their start date or availability?','Who, new dates','q','Post Schedule recalculated',null,['postsch','Timeline']],
    ['w6','prod>post','','Are the script supervisor’s notes, sound reports or camera reports not yet with the editor?','Which, who has them','q','Quick fix before the assembly'],
    ['o1','post','u','Has a faculty member or a class screening given a note that needs new material (a pickup, ADR, a VFX shot)?','Which scene, what','k','Trade-off with cost and schedule',['Shoot or record the new material','Solve it in the edit','Leave the cut as it is']],
    ['o2','post','','Has the director asked for more time or another pass beyond the Post Schedule?','Which step, how long','k','Trade-off against picture lock and the final screening',['Give the time and move picture lock','Hold picture lock and limit the pass']],
    ['o3','post','','Does the cut use music, footage or an image that isn’t cleared or isn’t in the cue sheet?','What, where in the cut','q','Clearance item; replace clock starts',null,['clear','Releases']],
    ['o4','post','','Has the cut dropped or reordered a scene tied to a promise (a placement, a credit, a location owner, a backer reward)?','Which scene','q','Flag on that promise'],
    ['o5','post','u','Is school post equipment or a booking you need (an edit suite, a mix room, a color session) not confirmed for the date in the Post Schedule?','Which step, which date','k','Trade-off: move the step or go outside',['Move the step','Go outside the school']],
    ['o6','post','','Has a post collaborator quoted a cost or a delivery date that isn’t in the budget or Post Schedule?','Who, what','q','Budget and schedule check'],
    ['r1','post>dist','','Has any part of the film, a clip or a still been posted or shown outside class?','What, where, when','q','Premiere-status check across the Festival Plan'],
    ['r2','post>dist','','Is any license or clearance limited to student or festival use only?','Which one','q','Flag on any wider release'],
    ['r3','post>dist','','Has anyone asked for a change after picture lock?','Who, what','k','Trade-off: reopen the lock or decline',['Reopen the lock','Decline']],
    ['r4','post>dist','','Is a deliverable (captions, a master, a poster, stills, a cue sheet) being made by someone with no date agreed?','Which item, who','q','Delivery item with an owner'],
    ['r5','post>dist','','Are the credits missing wording that NYU, the union or a placement requires?','Which credit','q','Quick fix in Credits'],
    ['i1','dist','','Has a festival, a programmer or a distributor contacted you with an invitation, an offer or a condition that isn’t in the Festival Plan?','Who, what, reply by','k','Trade-off against premiere status and other submissions',['Accept','Ask for time and check the other submissions first','Decline']],
    ['i2','dist','','Have you accepted, or been asked to hold, a screening that affects another festival’s premiere rule?','Which festival','q','Premiere conflict check'],
    ['i3','dist','','Does a backer, a brand, a location owner or a cast or crew member still expect something promised (a credit, a screening, a copy, a reward)?','Who, what','q','Quick fix with an owner'],
    ['i4','dist','','Are festival fees, travel or delivery costs being paid outside the budget?','What, how much','q','Expense to enter',null,['exp']],
    ['i5','dist','','Has someone raised a rights or likeness complaint about the finished film?','Who, what','g','Hard stop on that scene',['Clear it with them before any further screening','Cut or change the scene']],
    // G6 (Dec 15): at wrap, what bit the production (never in those words); each answer is kept in her account and becomes a line on the next production's scout reports
    ['w7','prod>post','','What caused a problem on this shoot that nobody saw coming?','What it was, where','lesson','Kept in your account: your next production’s scout reports ask about it'],
    ['a1','any','','Have you and the director made a decision by text, call or in person that isn’t in the Decision Log?','What, what it affects','log','Logged'],
    ['a2','any','','Has someone told you they’re leaving the production or reducing their role?','Who, from when','k','Trade-off on what they hold',['Replace them','Split what they hold across the team','Reduce the work to what the team can carry']],
    ['a3','any','','Are two people refusing to work together on something that’s coming up?','Who, on what','k','Trade-off: separate, replace or talk first',['Separate them','Replace one of them','Talk first']],
    ['a4','any','','Is there a task that belongs to you that has no date and no place in The Grove?','What','q','Quick fix on the Timeline']];
  const CIQ=id=>{const q=CHECKIN.find(x=>x[0]===id);return q?{id:q[0],st:q[1],fl:q[2],q:q[3],ask:q[4],k:q[5],f:q[6],o:q[7]||null,go:q[8]||null}:null};
  const CIK={q:'Quick fix',k:'Trade-off',g:'Hard stop',log:'Decision Log entry',stuck:'Stuck item',lesson:'Kept for next time'};
  // the ask → picks (a scene, a person, a location, a shoot day) and one typed line for the rest
  function ciAsk(ask){const pk=[];const rest=[];String(ask).split(/,\s*/).forEach(t=>{const k=/^which scenes?( or element)?$/i.test(t)?'sc':/^who$/i.test(t)?'who':/^(which location( or vendor)?|where)$/i.test(t)?'loc':/^which (days?|nights)$/i.test(t)?'day':'';if(k&&!pk.includes(k))pk.push(k);else rest.push(t)});
    return {pk,ph:rest.length?rest.map((t,i)=>i?t:t.charAt(0).toUpperCase()+t.slice(1)).join(', '):'Anything to add'}}
  const ciPeople=()=>[...new Set(crew().map(c=>c.n).concat(castKeys().map(ck=>{const c=castNow(ck);return c?c.name:T(((typeof CAST!=='undefined'&&CAST[ck])||{}).actor)||roleName(ck)})).filter(Boolean))];
  const whoEls=(o,who)=>{who=T(who).toLowerCase();if(!who)return [];return o.el.filter(x=>(x.pid&&ppName(x.pid).toLowerCase()===who)||(x.ck&&[roleName(x.ck),T(((typeof CAST!=='undefined'&&CAST[x.ck])||{}).actor),(castNow(x.ck)||{}).name||''].some(n=>T(n).toLowerCase()===who))).map(x=>x.id)};
  // which questions are up: the day after a shoot day first, then a transition about a week away, then the stages that are
  // on in the header, then the ones for any stage. Two at a time.
  function ciList(C){const F=C.F,o=C.o,td=F.td;const stg=doc().stages||{};const on=k=>stg[k]==='on';const nyu=isNYU();
    const near=(iso,b,a2)=>{const d=D0(iso);if(!d)return false;const n=Math.round((d-D0(td))/864e5);return n<=b&&n>=-a2};
    const yd=isoD(new Date(D0(td).getTime()-864e5));const d3=F.dk.find(d=>F.dIso(d)===yd);const d4=d3?F.dk.filter(d=>F.dIso(d)>yd)[0]:null;
    const sets=[];if(d3)sets.push('prod');
    if((on('dev')||on('pre'))&&near(locksOf(o).script,7,7))sets.push('dev>pre');if((on('pre')||on('phys'))&&near(F.first,7,0))sets.push('pre>prod');
    if((on('phys')||on('post'))&&near(F.last,7,7))sets.push('prod>post');if((on('post')||on('dist'))&&near(safe(()=>GrovePost.lockIso(H()),''),7,7))sets.push('post>dist');
    [['dev','dev'],['pre','pre'],['post','post'],['dist','dist']].forEach(([k,s])=>{if(on(k))sets.push(s)});sets.push('any');
    const locs=d3?[...new Set(dayScs(d3).map(sc=>(SCN()[sc]||{}).loc).filter(Boolean))]:[];
    const fill=t=>String(t||'').replace(/\[Day 3\]/g,d3?dayName(d3):'').replace(/\[Day 4\]/g,d4?dayName(d4):'the next shoot day').replace(/\[location\]/g,locs.length?locs.join(' and '):'the location');
    const out=[];sets.forEach(s=>CHECKIN.forEach(r=>{if(r[1]!==s)return;const fl=r[2];if(fl.includes('u')&&!nyu)return;if(fl.includes('x')&&!d4)return;
      out.push({key:r[0]+(s==='prod'?'@'+d3:''),id:r[0],day:s==='prod',/* HB68 (hers, Dec 27): the day after a shoot day and a change of stage are asked once; a stage's own questions come back each week it's on */once:s==='prod'||s.includes('>'),d3,d4,trig:fl.includes('n')?'n':'y',q:fill(r[3]),ask:r[4],k:r[5],f:fill(r[6]),o:(r[7]||[]).map(fill),go:r[8]||null})}));
    return out}
  function ciPick(C){const all=ciList(C);const wk=7*864e5;const L=[];all.forEach(it=>{const just=SQT.ci[it.key];if(just){L.push([it,just]);return}const a=C.s.ci[it.key];if(a&&(it.once||C.now-a.at<wk))return;L.push([it,''])});
    const act=x=>x[1]==='row'||x[1]==='ask';const open=L.filter(act).concat(L.filter(x=>!x[1])).slice(0,2);const done=L.filter(x=>x[1]&&!act(x));const last=Object.keys(SQT.ci).reverse().map(k=>done.find(x=>x[0].key===k)).find(Boolean);
    return {list:(last?[last]:[]).concat(open),tot:all.length}}
  // the short pick-and-type row a triggering answer opens
  function ciRow(C,it){const st=SQT.cir[it.key]||(SQT.cir[it.key]={});const A=ciAsk(it.ask);const F=C.F;
    const sel=(f,lab,opts)=>`<select data-a="cip" data-key="${e(it.key)}" data-f="${f}" aria-label="${lab}: ${e(it.q)}"><option value="">${lab}…</option>${opts.map(([v,n])=>`<option value="${e(v)}"${String(st[f]||'')===String(v)?' selected':''}>${e(n)}</option>`).join('')}</select>`;
    const P={sc:()=>sel('sc','Scene',scKeys().map(s=>[s,`Sc ${s} · ${scSet2(s)}`])),who:()=>sel('who','Who',ciPeople().map(n=>[n,n])),loc:()=>sel('loc','Location',Object.keys(LOCS_()).map(n=>[n,n])),day:()=>sel('day','Day',F.dk.map(d=>[d,dayName(d)+(F.dIso(d)?' · '+dS(F.dIso(d)):'')]))};
    const ok=T(st.x)||A.pk.some(k=>st[k]);const dec=it.k==='k'||it.k==='g'||it.k==='stuck';
    return `<div class="zcir" data-key="${e(it.key)}">${A.pk.filter(k=>k!=='who'||ciPeople().length).filter(k=>k!=='loc'||Object.keys(LOCS_()).length).filter(k=>k!=='sc'||scKeys().length).filter(k=>k!=='day'||F.dk.length).map(k=>P[k]()).join('')}
      <input class="zfin" type="text" data-a="cix" data-key="${e(it.key)}" placeholder="${e(A.ph)}" aria-label="${e(A.ph)}: ${e(it.q)}" value="${e(st.x||'')}">
      ${it.k==='stuck'?`<select data-a="cip" data-key="${e(it.key)}" data-f="b" aria-label="What’s blocking: ${e(it.q)}"><option value="">What’s blocking…</option>${STB.map(([v,n])=>`<option value="${v}"${st.b===v?' selected':''}>${e(n)}</option>`).join('')}</select>`:''}
      ${dec?`<label class="zcid"><b>Decide by</b><input type="date" data-a="cip" data-key="${e(it.key)}" data-f="by" min="${today()}" value="${e(st.by||'')}" aria-label="Decide by: ${e(it.q)}"></label>`:''}
      <div class="zcib"><button type="button" class="zb bk" data-a="ciadd" data-key="${e(it.key)}"${ok?'':' disabled'}>Add ${it.k==='log'?'to the Decision Log':'as a '+CIK[it.k]}</button><button type="button" class="zb" data-a="cino" data-key="${e(it.key)}">Cancel</button></div></div>`}
  function ciBox(C,ed){const CI=ciPick(C);if(!CI.list.length)return '';
    return `<div class="zbx"><h4>Check-In <span style="font-weight:700">${CI.list.length} of ${CI.tot}</span></h4><div class="zbd">${CI.list.map(([it,st])=>`<div class="zci"><b>${e(it.q)}</b>${st==='row'?(ed?ciRow(C,it):''):st&&st!=='ask'?`<div style="margin-top:4px;font-weight:900">${st==='y'||st==='n'?`${st==='y'?'Yes':'No'}${it.once?'':' · asked again next week'}`:`${it.trig==='y'?'Yes':'No'} → ${st==='log'?'added to the Decision Log':'added as a '+CIK[st]}`}</div>`:ed?`<div class="yn"><button type="button" class="zb" data-a="ci" data-key="${e(it.key)}" data-ans="n">No</button><button type="button" class="zb" data-a="ci" data-key="${e(it.key)}" data-ans="y">Yes</button></div>`:''}</div>`).join('')}</div></div>`}

  // ---------- facts for the catches
  function sqFacts(){const E=safe(()=>dayE(),{L:{},res:[]})||{L:{},res:[]};const now=Date.now();
    const D=typeof DAYS!=='undefined'&&DAYS?DAYS:{};const dk=dayKeys();const td=today();
    const F={E,now,td,dk,D,
      dIso:d=>(D[d]||{}).iso||'',
      // P18 (Dec 21): a day the Day Tracker is running reads the tracker's own projection (actual times so far + what is left), not the plan
      // HB4 (Dec 25): every other day is read as its call sheet is timed (from the Day Shooting Order when it has one), so its hours here,
      // its card on the Hub and its call sheet are one figure
      dLen:d=>{const T=safe(()=>GroveCall.dayT(d,E.L&&Object.keys(E.L).length?E:null),null);if(T&&T.release!=null&&T.call!=null)return Math.round(T.release-T.call);const L=(E.L||{})[d];return L&&L.wrap!=null&&L.call!=null?L.wrap-L.call:null},
      dCall:d=>{const L=(E.L||{})[d];const iso=(D[d]||{}).iso;return iso?isoTs(iso,L&&L.call!=null?L.call:(D[d]||{}).call||0):null},
      upcoming:d=>{const iso=(D[d]||{}).iso;return !iso||iso>=td},
      scDur:(d,sc)=>{const L=(E.L||{})[d];const r=L&&(L.rows||[]).find(x=>x.t==='STRIP'&&String(x.sc)===String(sc));return r?r.dur:null},
      first:dk.length?(D[dk[0]]||{}).iso||'':'',last:dk.length?(D[dk[dk.length-1]]||{}).iso||'':''};
    return F}
  function elsFor(o,q){const S_=SCN();const scs=(q.sc||[]).map(String);const cks=new Set((q.ck||[]).map(String));const lks=new Set(q.lk||[]);
    scs.forEach(sc=>{const s=S_[sc]||{};(s.cast||[]).forEach(c=>cks.add(String(c)));if(s.loc)lks.add(s.loc)});
    return o.el.filter(x=>(q.src||[]).includes(x.src)||(x.ck&&cks.has(String(x.ck)))||(x.lk&&lks.has(x.lk))||(x.srv.sc||[]).some(s=>scs.includes(String(s)))||(q.day||[]).some(d=>(x.srv.day||[]).map(String).includes(String(d)))||(q.nd||[]).some(n=>(x.nd||[]).includes(n))||(q.id||[]).includes(x.id)).map(x=>x.id).reduce((L,id)=>{if(!L.includes(id))L.push(id);((elOf(o,id)||{srv:{}}).srv.el||[]).forEach(k=>{if(elOf(o,k)&&!L.includes(k))L.push(k)});return L},[])}
  // elements a deadline, a milestone or a piece of kit names
  const elsNamed=(o,t)=>{const w=words(t);return o.el.filter(x=>{const k=keyWord(x);return k.length>3&&new RegExp('\\b'+k+'s?\\b','i').test(w)}).map(x=>x.id)};
  const elsMedia=o=>o.el.filter(y=>/\b(cards?|drives?|media|footage|camera package|camera)\b/i.test(y.n)||(y.pid&&crew().some(c=>c.id===y.pid&&/^(dp|director of photography|cinematographer|dit)\b/i.test(c.t)))).map(y=>y.id);
  const limEl=(o,src,re)=>o.el.find(x=>x.src===src||re.test(x.n));
  const protOf=(o,ids,scs)=>({el:ids.map(id=>elOf(o,id)).filter(x=>x&&['Fixed','Protect'].includes(x.tier)).sort((p,q)=>(impOf(o,q)||0)-(impOf(o,p)||0)).slice(0,3).map(x=>x.id),sc:(scs||[]).map(String)});
  const roleOf=re=>crewWith(re);
  const ad1=()=>roleOf(GrovePeople.AD1);
  const gaffer=()=>roleOf(/^gaffer$/i);
  const ppName=id=>{if(!id)return '';return safe(()=>{const p=GrovePeople.get(id);return p?GrovePeople.nameOf(p)||'':''},'')||''};
  const leadOf=dept=>{const L=safe(()=>H().get('needs').d.lead[dept],null)||[];return L.length?ppName(L[0]):''};
  const sqMoney=n=>money(Math.round(n));

  // what an amount can be covered from, in the Brief's order (Gives first → structure → Flex → contingency above its floor)
  const capMoves=GroveCache.still(()=>safe(()=>GroveBBCap.moves(),[]));
  function coverPool(o){const hk=holds();const heldAmt=el=>(hk.L[el.id]||[]).filter(k=>(hk.M[k.key]||{}).el===el.id&&k.line).reduce((s,k)=>{const m=lineAmt(k.line);return s+(m.unp||m.def?0:m.t)},0);
    const mv=capMoves()||[];const G=[['Gives first',[]],['Structure',[]],['Flex',[]],['Contingency',[]]];
    o.el.filter(y=>y.tier==='Gives first').forEach(y=>{const a=heldAmt(y);if(a>0)G[0][1].push({key:'el:'+y.id,t:y.n,a:(hk.L[y.id]||[]).filter(k=>(hk.M[k.key]||{}).el===y.id&&k.line).map(k=>acctFull(k.line.a))[0]||'',el:y.id,amt:Math.round(a)})});
    mv.forEach(m=>{const op=m.o||{};if(!op.money||op.from==null||op.to==null)return;const amt=Math.round(op.from-op.to);if(amt<=0)return;const g=m.tier==='Gives first'?0:(op.k==='days'||op.k==='step')?1:m.tier==='Flex'?2:-1;if(g<0)return;G[g][1].push({key:'mv:'+m.id,t:`${op.label}: ${T(String(m.label).split(' · ').pop())}`,a:acctFull(m.a),el:m.el||'',amt,ask:m.ask?1:0})});
    const never=o.el.filter(y=>y.tier==='Protect').map(y=>({t:y.n,a:(hk.L[y.id]||[]).filter(k=>(hk.M[k.key]||{}).el===y.id&&k.line).map(k=>acctFull(k.line.a))[0]||'',amt:Math.round(heldAmt(y))})).filter(y=>y.amt>0);return {G,never}}

  // C (Dec 15): Trim → Drop or Shave, per shot on the day. Drop the lowest Sequencer priority first (If time, then Want; an
  // Essential shot is never offered to drop); Shave reworks how it's executed, priced from the Sequencer's own timing. Ask first ·
  // the DP and the director; the scene's must-land lines come with it.
  function trimOpts(o,d,need){const C=safe(()=>seqCalc(d),null);if(!C)return [];const R=C.rows.filter(x=>x.r&&x.r.t==='SHOT'&&x.sh);if(!R.length)return [];const out=[];const rk={I:0,W:1,'':2,E:3};
    const drop=R.filter(x=>shotPri(x.r.id)!=='E').sort((p,q)=>(rk[shotPri(p.r.id)]??2)-(rk[shotPri(q.r.id)]??2)||(q.tot||0)-(p.tot||0))[0];
    if(drop)out.push({t:`Drop shot ${shotN(drop.sh)}${PRIN[shotPri(drop.r.id)]?' ('+PRIN[shotPri(drop.r.id)]+')':''} on ${dayName(d)}`,kind:'asked',kd:`Drop · ${drop.sh.act||''}`.slice(0,90),rx:{sc:String(drop.sh.sc),blk:[{k:'shot',v:drop.r.id+'|drop'}]},kk:'trim',by:'dp',rows:[]});
    const SV=[];R.forEach(x=>['fold','cheat','rig','takes'].forEach(h=>{const m=shaveMin(shotTime(x.r.id),h);if(m>0)SV.push({x,h,m})}));const nd=need||0;const best=SV.filter(z=>z.m>=nd).sort((p,q)=>p.m-q.m)[0]||SV.sort((p,q)=>q.m-p.m)[0];
    if(best)out.push({t:`Shave shot ${shotN(best.x.sh)}: ${HOWN[best.h].toLowerCase()}`,kind:'asked',kd:`Saves ${hmS(best.m)} on the shot list`,rx:{sc:String(best.x.sh.sc),blk:[{k:'shot',v:best.x.r.id+'|'+best.h}]},kk:'trim',by:'dp',rows:[]});
    return out}
  // A(18): drop a company move on a day: the scenes at the place visited the least go to a day already there, with room
  function moveOpt(o,F,d){const scs=dayScs(d);const locs=[...new Set(scs.map(sc=>(SCN()[sc]||{}).loc).filter(Boolean))];if(locs.length<2)return null;const lc=locs.slice().sort((p,q)=>scs.filter(s=>(SCN()[s]||{}).loc===p).reduce((a,s)=>a+(F.scDur(d,s)||0),0)-scs.filter(s=>(SCN()[s]||{}).loc===q).reduce((a,s)=>a+(F.scDur(d,s)||0),0))[0];
    const mv=scs.filter(s=>(SCN()[s]||{}).loc===lc);const need=mv.reduce((a,s)=>a+(F.scDur(d,s)||0),0);const to=F.dk.filter(k=>k!==d&&F.upcoming(k)&&dayScs(k).some(s=>(SCN()[s]||{}).loc===lc)&&maxDay()-(F.dLen(k)||0)>=need)[0];if(!to)return null;
    return {t:`Drop ${dayName(d)}’s company move: sc ${mv.join(', ')} to ${dayName(to)}, already at ${lc}`,kind:'struct',rx:mv.map(s=>({sc:s,blk:[{k:'day',v:to}]})),rows:[]}}
  // A(18): combine setups on the scene with the most of them
  function setupOpt(o,scs){const sc=scs.filter(s=>+((SCN()[s]||{}).setups)>1).sort((p,q)=>+SCN()[q].setups-(+SCN()[p].setups))[0];if(!sc)return null;const n=+SCN()[sc].setups;return {t:`Combine setups on sc ${sc}: ${n} → ${n-1}`,kind:'asked',kd:'Fewer setups',rx:{sc,blk:[{k:'setups',v:n-1}]},kk:'setups',by:'dp',rows:[]}}
  // ---------- the catches
  const CATCHES=[
  // 1 · days past the Fixed count
  function days(o,F,out){const x=limEl(o,'lim:days',/^\d+\s+shoot days?$/i);if(!x||x.tier!=='Fixed')return;const N=parseInt(x.n,10);if(!N)return;const nd=F.dk.length;
    const off=scKeys().filter(sc=>!scDay(sc));if(nd<=N&&!(off.length&&nd>=N))return;
    const ext=nd>N?F.dk.slice(N):[];const extSc=ext.flatMap(d=>dayScs(d)).concat(nd>N?[]:off);if(!extSc.length&&nd<=N)return;
    const MX=maxDay();const room=F.dk.slice(0,N).filter(F.upcoming).map(d=>[d,MX-(F.dLen(d)||0)]).filter(r=>r[1]>0).sort((p,q)=>q[1]-p[1]);
    const need=ext.reduce((s,d)=>s+dayScs(d).reduce((t,sc)=>t+(F.scDur(d,sc)||0),0),0);const low=extSc.slice().sort((p,q)=>scW(o,p)-scW(o,q))[0];
    // C: shift several scenes, as one named stack (each scene to the day with the most room left that takes it)
    const shift=[];{const left=new Map(room.map(r=>[r[0],r[1]]));extSc.slice().sort((p,q)=>(F.scDur(scDay(q),q)||0)-(F.scDur(scDay(p),p)||0)).forEach(sc=>{const du=F.scDur(scDay(sc),sc)||60;const to=[...left.entries()].sort((p,q)=>q[1]-p[1]).find(z=>z[1]>=du);if(to){shift.push({sc,blk:[{k:'day',v:to[0]}]});left.set(to[0],to[1]-du)}})}
    const opts=[];if(room.length)opts.push({t:nd>N?`Shift ${ext.map(dayName).join(' and ')}’s scenes onto ${room.slice(0,2).map(r=>dayName(r[0])).join(' and ')}`:`Place ${plural(off.length,'scene')} on ${room.slice(0,2).map(r=>dayName(r[0])).join(' and ')}`,kind:'struct',rx:shift.length===extSc.length&&shift.length?shift:undefined,kd:shift.length===extSc.length&&shift.length?shift.map(z=>`Sc ${z.sc} → ${dayName(z.blk[0].v)}`).join(' · '):undefined,rows:[...room.slice(0,3).map(r=>['sch',dayName(r[0]),`${hmS(r[1])} of room before ${hmS(MX)}`]),...(need?[['sch','To place',`${plural(extSc.length,'scene')} · ${hmS(need)} on the Board`]]:[]),['sent','Sent','Sent call sheets for the days that change re-send']]});
    if(low&&scW(o,low)>0&&scW(o,low)<=2)opts.push({t:`Cut or merge sc ${low}, the lightest of them`,kind:'asked',kd:'Cut the scene',rx:{sc:low,blk:[{k:'cutsc',v:''}]},kk:'cut',by:'d',rows:[['story','Sc '+low,scW(o,low)?`Weight ${scW(o,low)} · ${WTN[scW(o,low)]}`:'Not weighted yet'],...(need?[['sch','Schedule',`${hmS(F.scDur(scDay(low),low)||0)} off what has to be placed`]]:[])]});
    ext.forEach(d=>trimOpts(o,d,need).forEach(x=>opts.push(x)));{const so=setupOpt(o,extSc);if(so)opts.push(so)}F.dk.filter(F.upcoming).forEach(d=>{if(opts.some(x=>/company move/.test(x.t)))return;const mo=moveOpt(o,F,d);if(mo)opts.push(mo)});
    if(!opts.some(x=>x.kk==='trim'))opts.push({t:'Trim the lowest-priority shots and combine setups',kind:'struct',rows:[['sch','Sequencer','Shots marked lowest priority go first'],['ppl','People',`${dpN()} and ${dirN()} agree the trims`]]});
    const lastD=F.dk.slice(0,N).filter(d=>F.upcoming(d)&&F.dCall(d)!=null).pop(),lastM=lastD?F.dCall(lastD):null;
    out.d.push({id:'days',max:6,k:'knot',t:nd>N?`The Board has ${nd} shoot days and ${N} are Fixed`:`${plural(off.length,'scene')} ${off.length===1?'has':'have'} no day and the ${N} shoot days are Fixed`,els:[x.id,...elsFor(o,{sc:extSc})],/* HB59: the last moment a scene can still go onto one of the days that stay */by:lastM,noTime:lastM==null,lanes:['sch','story','ppl','sent'],scs:extSc,creative:1,
      nothing:'Gear checkout, cast and crew availability, location dates and every sent call sheet are planned for '+plural(N,'day')+'.',rec:room.length&&room.reduce((s,r)=>s+r[1],0)>=need?'A':(low?'B':'A'),note:'Another shoot day isn’t offered: the day count is Fixed.',opts,cell:['Schedule & Shots','prep']})},
  // a shoot day over the production's day limit, 12 hours unless it's set lower (Hard stop; HB62: the limit the options use)
  function len(o,F,out){const MX=maxDay();F.dk.filter(F.upcoming).forEach(d=>{const L=F.dLen(d);if(L==null||L<=MX)return;const over=L-MX;const scs=dayScs(d);
      const days2=F.dk.filter(k=>k!==d&&F.upcoming(k)).map(k=>[k,MX-(F.dLen(k)||0)]);const opts=[];
      scs.slice().sort((p,q)=>scW(o,p)-scW(o,q)).forEach(sc=>{if(opts.length>=2)return;const du=F.scDur(d,sc)||0;if(du<over)return;const loc=(SCN()[sc]||{}).loc;
        const to=days2.filter(r=>r[1]>=du).sort((p,q)=>(dayScs(q[0]).some(s=>(SCN()[s]||{}).loc===loc)?1:0)-(dayScs(p[0]).some(s=>(SCN()[s]||{}).loc===loc)?1:0)||q[1]-p[1])[0];if(!to)return;
        const same=dayScs(to[0]).some(s=>(SCN()[s]||{}).loc===loc);const who=((SCN()[sc]||{}).cast||[]).map(roleName);
        opts.push({t:`Move sc ${sc} to ${dayName(to[0])}`,kind:'struct',rx:{sc,blk:[{k:'day',v:to[0]}]},rows:[['sch',dayName(d),`${hmS(L-du)} ✓`,hmS(L)],['sch',dayName(to[0]),`${hmS(MX-to[1]+du)} ✓${same?'':' · before any company move'}`,hmS(MX-to[1])],...(who.length?[['ppl','People',`${who.join(', ')} called ${dayName(to[0])}`]]:[]),['story','Sc '+sc,scW(o,sc)?`Weight ${scW(o,sc)} · ${WTN[scW(o,sc)]}`:'Not weighted yet']]})});
      trimOpts(o,d,over).forEach(x=>opts.push(x));{const mo=moveOpt(o,F,d);if(mo)opts.push(mo)}{const so=setupOpt(o,scs);if(so)opts.push(so)}
      if(!opts.length)opts.push({t:`Re-plan ${dayName(d)} in the Schedule`,open:1,kind:'struct',rows:[['sch',dayName(d),`${hmS(over)} has to come out`,hmS(L)]]});
      const ids=elsFor(o,{sc:scs,day:[d],src:['lim:days']});
      out.d.push({id:'len:'+d,k:'gate',rule:dayRule(),goal:{k:'min',day:d,need:over,pick:1},t:`${dayName(d)} is ${hmS(L)}`,els:ids,by:F.dCall(d),ev:F.dCall(d),evl:`${dWk(F.dCall(d))} · ${dayName(d)}`,lanes:['sch','story','ppl','sent'],scs,creative:1,
        nothing:`${dayName(d)}’s call sheet goes out at ${hmS(L)} and breaks the ${dayRule()}. A rule: it can’t go out that way.`,rec:'A',opts,cell:['Schedule & Shots',d]})})},
  // the NYU level (Hard stop): the chart's level only, never "approved"
  function nyu(o,F,out){if(!isNYU())return;const x=limEl(o,'lim:nyu',/^stay at nyu level \d/i);if(!x||x.tier!=='Fixed')return;const N=parseInt((x.n.match(/level (\d)/i)||[])[1],10);const lv=nyuLevel();if(!N||lv<=N)return;
    const scs=scKeys().filter(sc=>safe(()=>GroveSpecial.scLevel(sc),0)>N);const due=safe(()=>GroveSpecial.rmDue(),'')||safe(()=>GroveSpecial.paDue(),'');// HB59: the chart's own date (even once it has passed), else the first of its scenes to shoot; no date held, none invented
    const d1=scs.map(scDay).filter(d=>d&&F.upcoming(d)).sort((p,q)=>F.dk.indexOf(p)-F.dk.indexOf(q))[0];const by=due?endOf(due):d1?F.dCall(d1):null;
    const vf=safe(()=>GroveSpecial.nyuVerified(),null);const cant=vf===false;
    out.d.push({id:'nyu',k:'gate',rule:`NYU Level ${N}`,goal:{k:'level',N},st:cant?'Can’t check':'',t:cant?`Can’t check the NYU level: the chart reads Level ${lv}, the Brief holds Level ${N}`:`The production is at NYU Level ${lv} and the Brief holds it at Level ${N}`,els:[x.id,...elsFor(o,{sc:scs})],by,lanes:['due','story','sch'],scs,creative:1,
      nothing:cant?`The NYU rule set isn’t marked Verified, so Level ${lv} is what the chart reads, not a level to rely on.`:`The Production Book is reviewed at Level ${lv}.`,rec:'A',opts:(cant?[{t:'Check the NYU rule set against the school’s current rules and tick Verified',kind:'plain',rows:[['due','NYU','School rules · Verified']]}]:[]).concat(scs.slice(0,cant?2:3).map(sc=>({t:`Change sc ${sc} so it stays at Level ${N}`,kind:'asked',rx:{sc,blk:(safe(()=>GroveSpecial.items(sc),[])||[]).filter(i=>(i.lv||0)>N).map(i=>({k:'tagrem',v:i.cat}))},kk:'lower',by:'d',kd:safe(()=>GroveSpecial.tagsOf(sc).map(t=>GroveSpecial.RISK_SHORT[t.cat]||t.cat).join(', '),''),rows:[['story','Sc '+sc,scW(o,sc)?`Weight ${scW(o,sc)} · ${WTN[scW(o,sc)]}`:'Not weighted yet'],['due','NYU',`Level ${N} on the chart`]]})).concat(scs.length?[]:[{t:'Review the special scene tags',kind:'struct',rows:[['due','NYU',`Level ${lv} on the chart`]]}])),cell:['Paperwork & NYU','prep']})},
  // 2 · estimate over the cap
  function cap(o,F,out){if(!BBready())return;const cap=safe(()=>GroveBB.num(GroveBB.BB().setup.cap),null);if(cap==null)return;const X=safe(()=>GroveBB.calc(),null);if(!X||!(X.total>cap+0.5))return;const over=Math.ceil(X.total-cap);
    const x=limEl(o,'lim:cap',/\bcap$/i);const {G,never}=coverPool(o);
    const g1=G[0][1].slice().sort((p,q)=>q.amt-p.amt);const one=g1.find(c=>c.amt>=over);const byN=needs().map(n=>n.by||n.pu).filter(d=>d&&d>=F.td).sort()[0];
    if(one){out.q.push({id:'cap',t:`The estimate is ${sqMoney(over)} over the cap`,f:`${one.t} goes first and covers it`,o:meN(),go:['budget','Budget'],by:byN?endOf(byN):null});return}
    const opts=g1.slice(0,2).map(c=>({t:`Let ${c.t} go`,kind:'gf',el:c.el,cover:Math.max(0,over-c.amt),back:c.amt,rows:[['bud','Money',`${sqMoney(c.amt)} back${over-c.amt>0?` · ${sqMoney(over-c.amt)} still to cover`:''}`],['story','Brief','It gives first']]}));
    opts.push({t:`Keep everything and cover ${sqMoney(over)}`,kind:'money',cover:over,rows:[['bud','Money',`Cover ${sqMoney(over)} below`],['ppl','People','Whoever’s line gives']]});
    if(!x||x.tier!=='Fixed')opts.push({t:`Raise the cap by ${sqMoney(over)} to ${sqMoney(cap+over)}`,kind:'plain',rows:[['bud','Money',`Cap ${sqMoney(cap)} → ${sqMoney(cap+over)} · where the money comes from goes in Financing`]]});
    // HB72: real choices the option engine and the Cap Solver hold: the largest lines that can move, and the lightest scene
    G.slice(1,3).flatMap(([g,L])=>L.map(c=>Object.assign({g},c))).sort((p,q)=>q.amt-p.amt).filter((c,i,A)=>A.findIndex(z=>z.t===c.t&&z.a===c.a)===i).slice(0,3).forEach(c=>opts.push({t:`${c.t} · ${c.a}`,kind:c.g==='Structure'?'struct':'flex',el:c.el||undefined,cover:Math.max(0,over-c.amt)||undefined,back:c.amt,rows:[['bud','Money',`${sqMoney(c.amt)} back${over-c.amt>0?` · ${sqMoney(over-c.amt)} still to cover`:''}`],['ppl','People',c.ask?'Ask before it moves':'Whoever’s line it is']]}));
    {const lt=scKeys().filter(sc=>scW(o,sc)>0&&scW(o,sc)<=2&&(!scDay(sc)||F.upcoming(scDay(sc)))).sort((p,q)=>scW(o,p)-scW(o,q)||(+SCN()[q].e8||0)-(+SCN()[p].e8||0))[0];if(lt)opts.push({t:`Cut sc ${lt}, the lightest scene`,kind:'asked',kd:'Cut the scene',rx:{sc:lt,blk:[{k:'cutsc',v:''}]},kk:'cut',by:'d',rows:[]})}
    if(opts.length<2)opts.push({t:'Go through the Cap Solver line by line',open:1,kind:'struct',rows:[['bud','Money',`${sqMoney(over)} to find`]]});
    out.d.push({id:'cap',max:6,k:'knot',goal:{k:'money',need:over},gscs:scKeys(),t:`The estimate is ${sqMoney(over)} over the cap`,els:[...(x?[x.id]:[]),...g1.map(c=>c.el)],by:byN?endOf(byN):null,noTime:1,lanes:['bud','story','ppl'],scs:[],st:'Money to confirm',
      nothing:`The estimate stays ${sqMoney(over)} over the cap${x&&x.tier==='Fixed'?'. The cap is Fixed, so nothing else can be booked until it’s covered.':'.'}`,rec:'A',note:x&&x.tier==='Fixed'?'Raising the cap isn’t offered: it’s Fixed.':'',opts,cover:G,never,cell:['Budget','prep']})},
  // 2b · Needs over what their account holds
  function needsOver(o,F,out){if(!BBready())return;const X=safe(()=>GroveBB.calc(),null);if(!X)return;const by={};needs().forEach(n=>{if(n.cut)return;const m=nMoney(n.id);/* HB60: what the budget would take for it (an estimate is for the whole quantity, less what goes back) */const est=safe(()=>GroveNeeds.budAmt(n.id),null);const ac=m.acct||safe(()=>GroveNeeds.acctOf(n),'');if(est===''||est==null||!ac||m.bud)return;const a=kCode(ac);(by[a]=by[a]||{t:0,n:[],dept:n.dept,by:[]}).t+=est;by[a].n.push(n.n);[n.by,n.pu].forEach(d=>{if(d&&d>=F.td)by[a].by.push(d)})});
    for(const a in by){const tot=(X.acc[a]||{}).t||0;if(!tot||by[a].t<=tot)continue;const ov=Math.ceil(by[a].t-tot);out.q.push({id:'nov:'+a,t:`${acctFull(a)}: Needs are ${sqMoney(ov)} over the account`,f:by[a].n.slice(0,3).join(', '),o:leadOf(by[a].dept)||meN(),go:['needs','Needs'],by:by[a].by.length?endOf(by[a].by.sort()[0]):null})}},
  // 3 · a role isn't cast · an actor isn't free on a day they work
  function cast(o,F,out){castKeys().forEach(ck=>{const scs=castScs(ck).filter(sc=>scDay(sc));if(!scs.length)return;const ds=[...new Set(scs.map(scDay))].sort((p,q)=>F.dk.indexOf(p)-F.dk.indexOf(q)).filter(F.upcoming);if(!ds.length)return;
      const C=(typeof CAST!=='undefined'&&CAST[ck])||{};const now=castNow(ck);const x=o.el.find(y=>String(y.ck)===String(ck));const nm=roleName(ck);
      const ranked=cands().filter(c=>!c.bg&&(c.roles||[]).includes('c:'+ck)&&!((c.st||{})['c:'+ck]||{}).out&&c!==now).sort((p,q)=>(+((p.st||{})['c:'+ck]||{}).choice||9)-(+((q.st||{})['c:'+ck]||{}).choice||9));
      if(!T(C.actor)&&!now){const d0=ds[0];const by=F.dCall(d0);const nx=ranked[0];const short=by!=null&&by-F.now<48*36e5;
        if(nx&&!short){out.q.push({id:'cast:'+ck,t:`${nm} isn’t cast`,f:`Offer to ${nx.name}${((nx.st||{})['c:'+ck]||{}).choice?`, choice ${((nx.st||{})['c:'+ck]||{}).choice}`:''} · first works ${dayName(d0)}`,o:dirFull()||meN(),go:['people','Casting'],by});return}
        const later=F.dk.filter(k=>F.dk.indexOf(k)>F.dk.indexOf(d0)&&F.upcoming(k));const opts=[];
        if(nx)opts.push({t:`Offer to ${nx.name}`,kind:'plain',fx:{k:'person',c:nx,ck},rows:[['ppl','Casting',((nx.st||{})['c:'+ck]||{}).choice?`Choice ${((nx.st||{})['c:'+ck]||{}).choice} in ${dirN()}’s ranking`:'Being met'],['sent','Paperwork','Deal memo and release follow']]});
        if(later.length){const first0=scs.filter(sc=>scDay(sc)===d0);const lt=later.slice().sort((p,q)=>(F.dLen(p)||0)-(F.dLen(q)||0))[0];const allD=[...new Set(scs.map(scDay))];
          opts.push({t:`Move ${nm}’s ${dayName(d0)} scenes to ${dayName(lt)}`,kind:'struct',rx:first0.map(sc=>({sc,blk:[{k:'day',v:lt}]})),rows:[['sent','Sent','Sent call sheets for the days that change re-send']]});
          if(allD.length>1)opts.push({t:`Split ${nm}’s days: ${dayName(d0)} moves later, ${allD.filter(z=>z!==d0).map(dayName).join(' and ')} stay${allD.length>2?'':'s'}`,kind:'struct',rx:first0.slice(0,1).map(sc=>({sc,blk:[{k:'day',v:later[later.length-1]}]})),rows:[['ppl','Casting','Cast by the later day']]})}
        opts.push({t:'Open another audition slot',open:1,kind:'plain',rows:[['ppl','Casting',`${plural(ranked.length,'person','people')} being met for ${nm}`]]});
        out.d.push({id:'cast:'+ck,k:'knot',goal:{k:'cast',ck,day:d0,all:1},about:x?[x.id]:[],widen:1,t:`${nm} isn’t cast`,els:x?[x.id]:[],ask:x?null:[dirFull()].filter(Boolean),by,ev:by,evl:`${dWk(by)} · ${dayName(d0)}`,lanes:['ppl','sch','sent'],scs,creative:1,nothing:`${dayName(d0)} arrives with nobody playing ${nm}: ${scs.filter(sc=>scDay(sc)===d0).map(s=>'sc '+s).join(', ')} can’t be shot.`,rec:'A',opts,cell:['Cast',d0]});return}
      if(now&&now.days){const no=ds.filter(d=>now.days[d]==='no');no.forEach(d=>{const free=F.dk.filter(k=>F.upcoming(k)&&now.days[k]==='free'&&k!==d);const sc2=scs.filter(sc=>scDay(sc)===d);const opts=[];
          if(free.length)opts.push({t:`Move ${sc2.map(s=>'sc '+s).join(', ')} to ${dayName(free[0])}`,kind:'struct',rx:sc2.map(s=>({sc:s,blk:[{k:'day',v:free[0]}]})),rows:[['sch',dayName(free[0]),`${hmS(F.dLen(free[0])||0)} today · ${hmS(maxDay()-(F.dLen(free[0])||0))} of room`],['ppl','People',`${now.name} is free that day`]]});
          if(ranked[0])opts.push({t:`Recast ${nm} with ${ranked[0].name}${+((ranked[0].st||{})['c:'+ck]||{}).choice===2?' (its Plan B)':''}`,kind:'pb',fx:{k:'person',c:ranked[0],ck},rows:[['ppl','Casting',((ranked[0].st||{})['c:'+ck]||{}).choice?`Choice ${((ranked[0].st||{})['c:'+ck]||{}).choice}`:'Being met'],['sent','Paperwork','A new deal memo and release']]});
          if(!opts.length)opts.push({t:`Ask ${first(now.name)} about ${dayName(d)}`,open:1,kind:'plain',rows:[['ppl','People','Marked not free in Casting']]});
          out.d.push({id:'avail:'+ck+':'+d,k:'knot',goal:{k:'cast',ck,day:d},about:x?[x.id]:[],t:`${now.name} (${nm}) isn’t free on ${dayName(d)}`,els:x?[x.id]:[],by:F.dCall(d),ev:F.dCall(d),evl:`${dWk(F.dCall(d))} · ${dayName(d)}`,lanes:['ppl','sch','story','sent'],scs:sc2,creative:1,nothing:`${dayName(d)} runs in Board order and ${sc2.map(s=>'sc '+s).join(', ')} can’t be shot.`,rec:'A',opts,cell:['Cast',d]})})}})},
  // 4 · a permit against a location that isn't decided, or not approved by its first day
  function permit(o,F,out){const P=safe(()=>GroveClear.permits(),[])||[];
    // C (Dec 15): a filming permit stops being needed when its places no longer have an exterior scene to shoot (moved, made INT,
    // cut) or every such scene is agreed to play inside NYC Limited Size & Scope. Filed or approved → withdraw it; never filed → nothing.
    const needed=p=>{if(!/permit/i.test(p.kind||''))return true;const scs=(p.locs||[]).flatMap(locScs).filter(sc=>/EXT/.test((SCN()[sc]||{}).ie||''));if(!scs.length)return false;return !scs.every(sc=>((o.sw[sc]||{}).ch||[]).some(c=>c.k==='lss'))};
    P.forEach(p=>{if(!p.from)return;
      // HB61: its first day has passed and it still isn't approved: up for as long as a day at its places is left to shoot
      const past=p.from<F.td;const nxD=past&&+p.st<3?F.dk.filter(d=>F.upcoming(d)&&(!p.to||!F.dIso(d)||F.dIso(d)<=p.to)&&dayScs(d).some(sc=>(p.locs||[]).includes((SCN()[sc]||{}).loc)))[0]:null;if(past&&!nxD)return;
      if(!needed(p)){if(+p.st===2||+p.st===3)out.q.push({id:'permitx:'+p.id,t:`Withdraw the permit for ${(p.locs||[]).join(' and ')}`,f:`${p.n} isn’t needed any more · ${p.stN}`,o:meN(),go:['clear','Permits'],by:isoTs(p.from,0)});return}
      const open=(p.locs||[]).filter(l=>(LOCS_()[l]||{}).stage&&(LOCS_()[l]||{}).stage!=='Locked');const by=nxD?F.dCall(nxD):isoTs(p.from,0);
      if(open.length){const scs=open.flatMap(locScs);const sc0=scs.find(sc=>/EXT/.test((SCN()[sc]||{}).ie||''))||scs[0];const sets=new Set(scs.map(sc=>T((SCN()[sc]||{}).set)));
        // the other places scouted for those sets (her Scouting Choice first), each judged by the engine (its paperwork, fit, travel)
        const cand=scouts().filter(c=>c.stage!=='Dropped'&&c.loc!==open[0]&&(c.sets||[]).some(st=>sets.has(T(st)))).sort((p2,q2)=>(Math.min(9,...Object.values(p2.rank||{}).map(Number)))-(Math.min(9,...Object.values(q2.rank||{}).map(Number))));
        const opts=[{t:`Lock ${open[0]} and keep the filing`,kind:'struct',rows:[['due','Permit',p.stN||''],['sent','Follows','Insurance certificate, parking and the call sheet address']]}];
        cand.slice(0,2).forEach(c=>{if(sc0)opts.push({t:`Choose another location: ${candName(c)}`,kind:'struct',fx:{k:'place',c},rx:scs.slice(0,4).map(sc=>({sc,blk:[{k:'room',v:'cand:'+c.id}]})),rows:[]})});
        if(cand.length)opts.push({t:`File for both ${open[0]} and ${candName(cand[0])}`,kind:'money',rows:[['due','Permit','Two filings, one is withdrawn once a place is locked'],['bud','Money','The second filing’s fee, if there is one']]});
        if(sc0&&/EXT/.test((SCN()[sc0]||{}).ie||''))opts.push({t:`Re-stage sc ${scs.filter(sc=>/EXT/.test((SCN()[sc]||{}).ie||'')).slice(0,3).join(', ')} to Limited Size & Scope`,kind:'asked',kd:'No film permit needed',rx:scs.filter(sc=>/EXT/.test((SCN()[sc]||{}).ie||'')).slice(0,3).map(sc=>({sc,blk:kindBlk('lss',sc,'')})),kk:'lss',by:'d',rows:[]});
        opts.push({t:'Move the scenes to a later day',kind:'struct',rows:[['sch','Schedule',scs.map(s=>'Sc '+s).join(', ')]]});
        out.d.push({id:'permit:'+p.id,k:'knot',t:`${p.n}: ${open.join(' and ')} isn’t locked yet`,els:elsFor(o,{lk:open}),about:o.el.filter(x=>x.lk&&open.includes(x.lk)).map(x=>x.id).slice(0,1),by,ev:by,evl:dLong(by),noTime:1,lanes:['due','sch','sent'],scs,nothing:`The permit window opens ${dLong(by)} for a place that may change.`,rec:'A',opts,cell:['Locations','prep']})}
      else if(+p.st<3)out.q.push({id:'permit:'+p.id,t:`${p.n} isn’t approved`,f:`${(p.locs||[]).join(', ')} · needed ${dLong(by)}`,o:meN(),go:['clear','Releases'],by})})},
  // 5 · the Lighting Plan draws more than the scouted power
  function power(o,F,out){const K=safe(()=>SEQ.key,{})||{};const PW=safe(()=>SEQ.pwr,{})||{};const LIB=safe(()=>SEQ.lib.fix,{})||{};const shots=Object.values(safe(()=>SEQ.shots,{})||{});
    for(const L in K){const rows=(K[L]||{}).rows||[];const use={};rows.forEach(r=>{if(!r.pwr||!PW[r.pwr])return;(r.fix||[]).forEach(f=>{if(f.bat)return;const w=+f.w||+LIB[f.n]||+((String(f.n).match(/(\d+)\s*W\b/i)||[])[1])||0;use[r.pwr]=(use[r.pwr]||0)+w*(+f.q||1)})});
      for(const pid in use){const s=PW[pid];const cap=(+s.a||0)*(+s.v||120);if(!cap||use[pid]<=cap)continue;if(s.loc&&(LOCS_()[s.loc]||{}).stage&&(LOCS_()[s.loc]||{}).stage!=='Locked')continue;
        const scs=[...new Set(shots.filter(x=>x&&x.light===L).map(x=>String(x.sc)))].filter(sc=>scDay(sc)&&F.upcoming(scDay(sc)));if(!scs.length)continue;const d=scs.map(scDay).sort((p,q)=>F.dk.indexOf(p)-F.dk.indexOf(q))[0];const by=F.dCall(d);
        const amps=Math.round(use[pid]/(+s.v||120)*10)/10;const oth=Object.keys(PW).filter(k=>k!==pid&&(!PW[k].loc||PW[k].loc===s.loc)&&(!PW[k].set||!s.set||PW[k].set===s.set));const spare=oth.reduce((t,k)=>t+Math.max(0,(+PW[k].a||0)*(+PW[k].v||120)-(use[k]||0)),0);const ov=use[pid]-cap;
        const t=`Light ID ${L} draws ${amps} A on ${s.name}, a ${s.a} A source`;
        if(spare>=ov){out.q.push({id:'pwr:'+L+':'+pid,t,f:`Move a fixture to ${PW[oth[0]].name} · ${dayName(d)}`,o:gaffer()||dpFull()||'',go:['seq','Lighting Plan'],by});continue}
        out.d.push({id:'pwr:'+L+':'+pid,k:'knot',t,els:elsFor(o,{sc:scs}),ask:[dpFull(),gaffer()].filter(Boolean),by,ev:by,evl:`${dWk(by)} · ${dayName(d)}`,lanes:['sch','bud','ppl'],scs,creative:1,nothing:`The setups on Light ID ${L} trip the source on ${dayName(d)}.`,rec:'A',
          opts:[...(oth.length&&spare>0?[{t:`Spread fixtures onto ${PW[oth[0]].name} (${Math.round(spare)} W spare) and swap the rest`,kind:'struct',rows:[['sch','Lighting Plan',`${Math.round(ov)} W has to come off ${s.name}`],['ppl','People',`${first(gaffer()||dpFull())||'The gaffer'} moves the fixtures`]]}]:[]),{t:`Swap to lower-draw fixtures on Light ID ${L}`,kind:'struct',rows:[['sch','Lighting Plan',`${Math.round(ov)} W has to come off ${s.name}`],['ppl','People',`${dpN()}’s call on the look`]]},{t:`Go natural light on Light ID ${L}`,kind:'asked',kd:'Play it in available light',rx:scs.map(x=>({sc:x,blk:[{k:'light',v:'Natural light'}]})),kk:'avail',by:'p',rows:[['story','Scenes',scs.map(x=>'Sc '+x).join(', ')],['ppl','People',`Check with ${dpN()}`]]},{t:'Add an outside power source',kind:'money',lv:isNYU()?{b:nyuLevel(),a:Math.max(nyuLevel(),use[pid]>7000?3:2)}:null,rows:[['bud','Money','A cost, a Need and the location’s permission'],...(isNYU()?[['due','NYU',nyuLevel()>=(use[pid]>7000?3:2)?'NYU level unchanged':`A generator${use[pid]>7000?' over 7000 W':''} takes the production to NYU Level ${use[pid]>7000?3:2}`]]:[])]}],cell:['Gear & Needs',d]})}}},
  // 6 · gear that isn't on the school list or in Needs
  function gear(o,F,out){const G=Object.entries(safe(()=>(typeof GEAR!=='undefined'&&GEAR?GEAR:SEQ.gear).items,{})||{}).filter(([id,g])=>g&&!g.hide&&g.name);if(!G.length)return;const school=(safe(()=>H().get('needs').d.school.items,[])||[]).flatMap(i=>[i.name].concat(i.kit||[])).map(n=>words(n));const N=needs();
    G.forEach(([id,g])=>{const w=words(g.name);if(!w)return;if(school.some(s=>s.includes(w)||w.includes(s)))return;if(N.some(n=>n.gk===id||(g.was||[]).includes(n.gk)||(n.gear&&words(n.n).includes(w))))return;const kd=Object.keys(Object.assign({},g.days,g.od));const ds=kd.filter(d=>F.upcoming(d)&&eqOn(g,d)>0).sort((p,q)=>F.dk.indexOf(p)-F.dk.indexOf(q));if(!ds.length&&kd.length)return;
      const dept=g.dept==='Electric'||g.dept==='Grip'?'Grip & Electric':g.dept;const SL=(safe(()=>H().get('needs').d.school.items,[])||[]).map(i=>i.name);const ww=sigW(g.name);const st2=SL.find(n=>sigW(n).some(x=>ww.includes(x)));const by=ds.length?F.dCall(ds[0]):null;const who=leadOf(dept)||(/camera/i.test(g.dept)?dpFull():gaffer())||'';
      if(st2||!ds.length){out.q.push({id:'gear:'+id,t:`${g.name} isn’t on the school list or in Needs`,f:`${g.dept}${ds.length?' · '+dayName(ds[0]):''} · ${st2?'the school’s '+st2+' could stand in':'match it, borrow it or add a Need'}`,o:who,go:['needs','Needs'],by});return}
      // A(18): nothing on the school list stands in, so it costs money: a Trade-off (substitute or borrow before rent)
      const scs=[...new Set(ds.flatMap(dayScs))];out.d.push({id:'gear:'+id,k:'knot',t:`${g.name} isn’t on the school list or in Needs`,els:elsFor(o,{day:ds}),ask:[who].filter(Boolean),by,ev:by,evl:`${dWk(by)} · ${dayName(ds[0])}`,lanes:['sch','bud','ppl'],scs,nothing:`${dayName(ds[0])} has no ${g.name}: the shots and Light IDs that use it can’t be done as planned.`,rec:'A',
        opts:[{t:`Borrow a ${g.name}`,kind:'struct',rows:[['ppl','People',who||'Its department'],['bud','Money','$0']]},{t:`Rework the shots without the ${g.name}`,kind:'asked',kd:'Change how it’s shot',by:'dp',rows:[['ppl','People',`Check with ${dpN()}`]]},{t:`Rent a ${g.name}`,kind:'money',rows:[['bud','Money','It enters Needs, the budget and the Cap Solver']]}],cell:['Gear & Needs',ds[0]]})})},
  // 7 · a term of the chosen agreement is broken (the 12-hour day is its own Hard stop)
  function union(o,F,out){const ag=(doc().settings||{}).agreement;if(!ag)return;(F.E.res||[]).filter(r=>r&&r.st==='FAIL'&&r.src==='Agreement'&&r.k!=='len'&&r.day!=null&&F.upcoming(String(r.day))).forEach(r=>{const d=String(r.day);const scs=dayScs(d);const by=F.dCall(d);
      // C (Dec 15): each term gets its own recipes, and the title names the problem
      const prev=F.dk[F.dk.indexOf(d)-1];const opts=[];let t=T(r.reason||r.text);const first_=scs[0];
      const offDay=sc=>{const du=F.scDur(d,sc)||0;const to=F.dk.filter(k=>k!==d&&F.upcoming(k)&&maxDay()-(F.dLen(k)||0)>=du).sort((p,q)=>(F.dLen(p)||0)-(F.dLen(q)||0))[0];return to?{t:`Move sc ${sc} off ${dayName(d)} to ${dayName(to)}`,kind:'struct',rx:{sc,blk:[{k:'day',v:to}]},rows:[]}:null};
      const light=scs.slice().sort((p,q)=>scW(o,p)-scW(o,q))[0];
      if(r.k==='meal'){t=`${dayName(d)} · the meal starts ${T(r.brief||'').replace(/^Meal /,'')}, past ${P.meal||6} hr`;if(first_)opts.push({t:`Move the meal one scene earlier on ${dayName(d)}`,kind:'struct',rx:{sc:first_,blk:[{k:'meal',v:'earlier'}]},rows:[]})}
      else if(r.k==='hasmeal'){t=`${dayName(d)} has no meal and runs past ${P.meal||6} hr`;if(first_)opts.push({t:`Add a meal on ${dayName(d)}`,kind:'struct',rx:{sc:first_,blk:[{k:'meal',v:'add'}]},rows:[]})}
      else if(r.k==='crest'&&prev){const short=Math.max(15,Math.ceil(((+P.turnCrew||10)*60-((F.E.L[d]||{}).call+(typeof dayGap==='function'?dayGap(prev,d):1)*1440-((F.E.L[prev]||{}).wrap||0)))/15)*15);t=`Crew rest ${dayName(prev)} → ${dayName(d)} · ${T(r.brief||'')}, needs ${P.turnCrew||10} hr`;
        trimOpts(o,prev,short).forEach(x=>opts.push(x));{const s2=dayScs(prev).slice().sort((p,q)=>scW(o,p)-scW(o,q))[0];if(s2){const du=F.scDur(prev,s2)||0;const to=F.dk.filter(k=>k!==prev&&k!==d&&F.upcoming(k)&&maxDay()-(F.dLen(k)||0)>=du)[0];if(to)opts.push({t:`Wrap ${dayName(prev)} earlier: move sc ${s2} to ${dayName(to)}`,kind:'struct',rx:{sc:s2,blk:[{k:'day',v:to}]},rows:[]})}}
        if(first_)opts.push({t:`Call ${dayName(d)} ${hmS(short)} later`,kind:'struct',rx:{sc:first_,blk:[{k:'callsh',v:d+'|'+short}]},rows:[]})}
      else if(r.k==='castrest'&&prev){const c=(/cast #(\d+)/.exec(r.text||'')||[])[1];const nm=c?(T(((typeof CAST!=='undefined'&&CAST[c])||{}).actor)||roleName(c)):'A cast member';t=`${nm} · ${T(String(r.brief||'').split('·').pop())} rest, needs ${P.turnCast||12} hr`;
        if(c){const inA=dayScs(prev).filter(sc=>((SCN()[sc]||{}).cast||[]).map(String).includes(c)),inB=scs.filter(sc=>((SCN()[sc]||{}).cast||[]).map(String).includes(c));
          if(inA.length)opts.push({t:`Shoot ${first(nm)||nm}’s sc ${inA.join(', ')} first on ${dayName(prev)}`,kind:'struct',rx:inA.slice().reverse().map(sc=>({sc,blk:[{k:'slot',v:'first'}]})),rows:[]});
          if(inB.length)opts.push({t:`Shoot ${first(nm)||nm}’s sc ${inB.join(', ')} last on ${dayName(d)}`,kind:'struct',rx:inB.map(sc=>({sc,blk:[{k:'slot',v:'last'}]})),rows:[]});
          const mv=inB[0]?offDay(inB[0]):null;if(mv)opts.push(mv)}}
      if(!opts.length&&light){const mv=offDay(light);if(mv)opts.push(mv)}
      if(!opts.length)opts.push({t:`Change ${dayName(d)} so it holds`,kind:'struct',rows:[['sch',dayName(d),T(r.brief||r.reason||'')],['sent','Sent','A sent call sheet for the day re-sends']]});
      // A(18): another agreement, with what else that changes
      opts.push({t:'Move to a different agreement',kind:'plain',open:1,rx:first_?{sc:first_,blk:[{k:'agree',v:'Another SAG-AFTRA agreement'}]}:undefined,rows:[['sent','Settings','Its rates, terms and forms replace these']]});
      out.d.push({id:'un:'+r.k+':'+d,k:'knot',rule:'Agreement term',t,els:elsFor(o,{day:[d],sc:scs}),by,ev:by,evl:`${dWk(by)} · ${dayName(d)}`,lanes:['sch','ppl','sent'],scs,nothing:`${dayName(d)} runs as planned and the term is broken: ${T(r.text)}.`,rec:'A',opts,cell:['Schedule & Shots',d]})})},
  // 8 · school deadlines (school productions only), counted back from each one
  function school(o,F,out){if(!isNYU())return;const lim=isoD(new Date(F.now+14*864e5));const it=safe(()=>GroveTL.items(),[])||[];const seen=new Set();
    const holds=safe(()=>GrovePB.holds(),[])||[];
    const add=(id,n,iso,kids,go)=>{if(!iso||iso<F.td||iso>lim||seen.has(n+iso))return;seen.add(n+iso);const by=endOf(iso);
      if(kids&&kids.length>3){out.d.push({id:'sch:'+id,k:'knot',t:`${n}: ${plural(kids.length,'piece')} still missing`,els:elsNamed(o,n),by,noTime:1,lanes:['due','ppl'],scs:[],kids:kids.slice(0,6).map(k=>k.doc),nothing:`${n} arrives ${dLong(by)} without them.`,rec:'A',opts:[{t:'Send what’s ready now, the rest as it lands',kind:'plain',rx:scKeys()[0]?{sc:scKeys()[0],blk:[{k:'filing',v:id+'|send'},...kids.slice(0,3).map(k=>({k:'crew',v:(k.who||'')+'|'+k.doc}))]}:undefined,rows:[]},{t:'Hold it until every piece is in',open:1,wait:1,kind:'plain',rx:scKeys()[0]?{sc:scKeys()[0],blk:[{k:'filing',v:id+'|hold'}]}:undefined,rows:[['due','NYU',dLong(by)]]}],cell:['Paperwork & NYU','prep']})}
      else out.q.push({id:'sch:'+id,t:n,f:`${dLong(by)}${kids&&kids.length?' · missing '+kids.map(k=>k.doc).join(', '):''}`,o:meN(),go,by})};
    it.filter(i=>i&&!i.done&&(i.src==='Schedule Calendar')&&(/nyu|school|book|form|checkout|gear/i.test(i.name))).forEach(i=>add(i.id,T(i.name),i.d,i.src==='Production Book'||null,['sched','Calendar']));
    holds.forEach(x=>{const n=T(x.n);if(!x.due||seen.has(n+x.due))return;seen.add(n+x.due);out.q.push({id:'sch:pb:'+x.id,t:n,f:(x.late?'Late · was due ':'Due ')+dLong(endOf(x.due)),o:meN(),go:['clear','Production Book',x.id],by:endOf(x.due)})});
    const sc=safe(()=>H().get('needs').d.school,null);if(sc&&sc.out&&!sc.got)add('out','Equipment checkout',sc.out,null,['needs','Needs'])},
  // 9 · the travel plan can't make crew call
  // PL47: open fixes at a place, from a week before they're due. One line for each place and date
  function fixesOpen(o,F,out){const lim=isoD(new Date(F.now+7*864e5));(safe(()=>GroveScout.fixDates(),[])||[]).forEach(g=>{if(g.d>lim)return;const late=g.d<F.td;
      out.q.push({id:'fix:'+g.key,t:g.n===1?`${g.L[0]}${g.loc?' at '+g.loc:''} isn’t fixed`:`${plural(g.n,'fix','fixes')} open${g.loc?' at '+g.loc:''}`,f:`${late?'Was due ':'By '}${dLong(endOf(g.d))}${g.n>1?' · '+g.L.slice(0,3).join(', ')+(g.n>3?` +${g.n-3}`:''):''}`,o:ppName(g.own[0])||'',go:['loc','Scouting'],by:endOf(g.d),late:late?1:undefined})})},
  function travel(o,F,out){F.dk.filter(F.upcoming).forEach(d=>{if(!safe(()=>H().get('trv~'+d),null))return;const R=safe(()=>GroveTravel.compute(GroveTravel.facts(d)),null);if(!R)return;const late=(R.late||[]).length,miss=(R.missing||[]).length;if(!late&&!miss)return;const by=F.dCall(d);
      if(!late){out.q.push({id:'trv:'+d,t:`${dayName(d)} travel: ${plural(miss,'leg')} with no minutes`,f:'Type the travel minutes in the Travel plan',o:ad1()||meN(),go:['call','Days'],by});return}
      out.d.push({id:'trv:'+d,k:'knot',t:`${dayName(d)}: ${plural(late,'person','people')} can’t make crew call`,els:elsFor(o,{day:[d]}),by,ev:by,evl:`${dWk(by)} · ${dayName(d)}`,lanes:['ppl','sch','sent','bud'],scs:dayScs(d),nothing:`${dayName(d)}’s call sheet goes out with ${plural(late,'person','people')} arriving after call.`,rec:'A',
        opts:(()=>{const sc0=dayScs(d)[0];const mx=Math.max(15,...(R.late||[]).map(o2=>{const r2=R.P[o2.id]||{};return r2.arrive!=null&&o2.setBy!=null?Math.ceil((r2.arrive-o2.setBy)/5)*5:15}));const T_=(v)=>sc0?{sc:sc0,blk:[{k:'travel',v:d+'|'+v}]}:undefined;
          return [{t:'Reassign riders',kind:'struct',rx:T_('reassign'),rows:[['bud','Money','$0']]},{t:`Pickups leave ${hmS(mx)} earlier`,kind:'struct',rx:T_('earlier:'+mx),rows:[]},
            {t:'Send people who live near set straight there',kind:'struct',rx:T_('straight'),rows:[]},{t:`Move crew call ${hmS(mx)} later`,kind:'struct',rx:sc0?{sc:sc0,blk:[{k:'travel',v:d+'|call:'+mx},{k:'callsh',v:d+'|'+mx}]}:undefined,rows:[['sent','Sent','A sent call sheet re-sends']]},
            {t:'Add a vehicle or a rideshare',kind:'money',rx:T_('veh'),cover:(rideRate()||{}).v,rows:[]}]})(),cell:['Travel',d]})})},
  // 10 · returns and late fees: one trip per place and date
  function returns(o,F,out){const W=safe(()=>GroveNeeds.wrapFacts().out,[])||[];const G={};W.forEach(n=>{if(!n.ret)return;const k=(n.from||'')+'|'+n.ret;(G[k]=G[k]||{from:n.from||'',ret:n.ret,it:[],who:new Set()}).it.push(n);const r=needOf(n.id)||{};const w=ppName(r.retWho)||ppName(r.own)||(n.who?crewWith(new RegExp('^'+String(n.who).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','i')):'')||'';if(w)G[k].who.add(w)});
    const sc=safe(()=>H().get('needs').d.school,null);if(sc&&sc.back&&sc.got&&!sc.ret)G['school|'+sc.back]={from:'the school',ret:sc.back,it:[{n:'School gear'}],who:new Set([ppName(sc.who)].filter(Boolean))};
    const lim=isoD(new Date(F.now+10*864e5));for(const k in G){const g=G[k];if(g.ret>lim)continue;const by=endOf(g.ret);const who=[...g.who];const shoot=F.dk.some(d=>F.dIso(d)===g.ret);const names=g.it.map(i=>i.n);const late=g.ret<F.td;
      const t=`${late?'Late: return':'Return'} ${names.length>2?plural(names.length,'item'):names.join(' and ')} to ${g.from||'its owner'}`;
      if((shoot||!who.length)&&!late){out.d.push({id:'ret:'+k,k:'knot',t:`${t}${shoot?', on a shoot day':''}`,els:elsFor(o,{nd:g.it.map(i=>i.id).filter(Boolean)}),by,ev:by,evl:dLong(by),noTime:1,lanes:['due','ppl','bud'],scs:[],kids:names.length>2?names:null,nothing:'The deposit refund, close-out and the next checkout from there wait on it.',rec:'A',
          opts:(()=>{const id0=(g.it.find(i=>i.id)||{}).id;const sc0=id0?ndScsAll(needOf(id0)||{}).filter(Boolean)[0]||scKeys()[0]:scKeys()[0];const R_=blk=>sc0&&id0?{sc:sc0,blk}:undefined;
            return [{t:who.length?`${who[0]} takes it back, with a vehicle`:'Assign a person and a vehicle',kind:'plain',rx:R_([{k:'crew',v:(who[0]||'')+'|Return to '+(g.from||'its owner')}]),rows:[...(shoot?[['sch','Schedule',`${dayName(F.dk.find(d=>F.dIso(d)===g.ret))} is a shoot day`]]:[])]},
              {t:'Return part of it early',kind:'struct',rx:R_(g.it.filter(i=>i.id).slice(0,3).map(i=>({k:'need',v:i.id+'|part'}))),rows:[]},{t:'Ask what one more day costs',open:1,wait:1,kind:'money',rx:R_([{k:'need',v:id0+'|ext:1'}]),rows:[]}]})(),cell:['Gear & Needs','wrap']})}
      else out.q.push({id:'ret:'+k,t,f:`${late?'Was due ':'By '}${dLong(by)}${names.length>2?' · '+names.slice(0,3).join(', ')+(names.length>3?` +${names.length-3}`:''):''}`,o:who[0]||'',go:['needs','Needs'],by,late})}},
  // A(13) · unplanned spend over the Brief's "ask me above" amount: a Need priced over it that the budget hasn't taken in, or an
  // expense over it that takes its account past what the budget holds (a trigger, not a verdict)
  function askAbove(o,F,out){const A=+o.askAbove;if(!(A>0)||!canMoney())return;
    needs().forEach(n=>{if(n.cut)return;const m=nMoney(n.id);const est=safe(()=>GroveBB.num(m.est),null);if(est==null||est<=A||T(m.bud))return;const by=ndBy(n,F,null);
      out.d.push({id:'ask:nd:'+n.id,k:'knot',t:`${n.n} is ${sqMoney(est)}, over your ${sqMoney(A)}`,els:elsFor(o,{nd:[n.id]}),by,noTime:!by,lanes:['bud','ppl'],scs:ndScsAll(n),st:'Money to confirm',nothing:`${n.n} isn’t in the budget and it’s over what you asked to see first.`,rec:'A',
        opts:[{t:`Spend it · ${n.n} goes into the budget`,kind:'money',cover:est,nd:n.id,rows:[['bud','Money',`${sqMoney(est)} in ${n.dept||'Needs'}`]]},{t:'Find it cheaper, borrow it or use what’s owned',kind:'struct',nd:n.id,rows:[['ppl','People',ppName(n.own)||leadOf(n.dept)||'Its department']]},{t:`Do without ${n.n}`,kind:'plain',rows:[['story','Scenes',ndScsAll(n).map(s=>'Sc '+s).join(', ')||'No scene named']]}],cell:['Budget','prep']})});
    if(!BBready()||!window.GroveBBX)return;const x=safe(()=>GroveBBX.X(),null);if(!x)return;const X=safe(()=>GroveBB.calc(),null);const act=safe(()=>GroveBBX.actual(x),{})||{},opn=safe(()=>GroveBBX.open(x),{})||{};const wk=isoD(new Date(F.now-14*864e5));
    (safe(()=>GroveBBX.entries(x),[])||[]).forEach(r=>{if(!(+r.amt>A)||!r.acct||(r.dt||'')<wk)return;const bud=((X&&X.acc[r.acct])||{}).t||0;const com=(+act[r.acct]||0)+(+opn[r.acct]||0);if(com<=bud+0.5)return;
      out.d.push({id:'ask:ex:'+r.id,k:'knot',t:`${sqMoney(+r.amt)} at ${r.ven||'a vendor'} takes ${acctFull(r.acct)} over its budget`,els:[],by:F.now+24*36e5,noTime:1,lanes:['bud'],scs:[],st:'Money to confirm',nothing:`${acctFull(r.acct)} stays ${sqMoney(com-bud)} over what the budget holds.`,rec:'A',
        opts:[{t:`Keep it and cover ${sqMoney(com-bud)}`,kind:'money',cover:Math.ceil(com-bud),rows:[['bud','Money',`${acctFull(r.acct)} · ${sqMoney(com)} of ${sqMoney(bud)}`]]},{t:'Return it or ask for a refund',kind:'struct',rows:[['bud','Expenses',`${r.desc||''} · ${r.dt||''}`]]}],cell:['Budget','prep']})})},
  // A(3) · a script revision touched weighed scenes: rescore only those
  function rescore(o,F,out){const L=scKeys().filter(sc=>revised(o,sc));if(!L.length)return;const d0=L.map(scDay).filter(d=>d&&F.upcoming(d)).sort((p,q)=>F.dk.indexOf(p)-F.dk.indexOf(q))[0];
    out.q.push({id:'rescore',t:`The script changed ${L.map(s=>'sc '+s).join(', ')} since ${L.length>1?'they were':'it was'} weighed`,f:`Rescore only ${L.length>1?'those':'that one'} with ${dirN()} in the Producer’s Brief`,o:meN(),go:['hat','Producer’s Brief'],by:d0?F.dCall(d0):null,els:[]})},
  // A(4) · the script is locked and broken down: the scoring session with the director is due
  function scoring(o,F,out){const lk=locksOf(o).script;if(!lk||lk>F.td||o.scored)return;const ks=scKeys();if(!ks.length)return;
    const broken=ks.filter(sc=>{const s=SCN()[sc]||{};return (s.els||[]).length||Object.values(s.d||{}).some(v=>T(v))}).length;if(broken<Math.ceil(ks.length*0.8))return;
    const un=ks.filter(sc=>!scW(o,sc)).length;out.q.push({id:'scoring',t:`Score the scenes with ${dirFull()||'the director'}`,f:`The script locked ${dS(lk)} and is broken down${un?` · ${plural(un,'scene')} not weighed yet`:''} · weights, must-land lines and changes agreed ahead`,o:meN(),go:['hat','Producer’s Brief'],by:F.first?isoTs(F.first,0):null,els:[]})},
  // a Need wanted by a date that has passed, for a scene still to shoot
  function needLate(o,F,out){needs().forEach(n=>{if(n.cut||!n.by||n.by>=F.td||(+n.st||1)>=4)return;const ds=ndScs(n).map(scDay).filter(d=>d&&F.upcoming(d)).sort((p,q)=>F.dk.indexOf(p)-F.dk.indexOf(q));if(!ds.length)return;
      out.q.push({id:'nd:'+n.id,t:`${n.n} isn’t in hand`,f:`Wanted ${dS(n.by)} · ${dayName(ds[0])}`,o:ppName(n.own)||leadOf(n.dept)||'',go:['needs','Needs'],by:ndBy(n,F,F.dCall(ds[0]))})})},
  // a late milestone that other milestones are counted from (one cause, its consequences under it)
  function stalled(o,F,out){const it=safe(()=>GroveTL.items(),[])||[];it.filter(i=>i&&!i.ro&&!i.done&&i.d&&i.d<F.td).forEach(i=>{const kids=it.filter(k=>k&&k.m&&k.m.rule&&k.m.rule.a===i.id&&!k.done);const late=Math.round((D0(F.td)-D0(i.d))/864e5);const who=(i.own||[]).map(r=>crewWith(new RegExp('^'+r.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','i'))).filter(Boolean);
      const nxt=kids.map(k=>k.d).filter(d=>d>=F.td).sort()[0];const by=endOf(nxt||i.d);
      if(!kids.length){out.q.push({id:'ms:'+i.id,t:`${i.name} is ${plural(late,'day')} late`,f:`Was due ${dS(i.d)}`,o:who[0]||'',go:['tl','Roadmap'],by,late:1});return}
      out.d.push({id:'ms:'+i.id,k:'knot',t:`${i.name} is ${plural(late,'day')} late`,els:elsNamed(o,i.name),ask:who,by,noTime:1,lanes:['due','sch','ppl'],scs:[],kids:kids.map(k=>`${k.name} · ${dS(k.d)}`),nothing:`${plural(kids.length,'thing')} stay${kids.length===1?'s':''} stuck behind it.`,rec:'A',
        opts:(()=>{const sc0=scKeys()[0];const R_=blk=>sc0?{sc:sc0,blk}:undefined;const nd2=nxt||isoD(new Date(F.now+864e5));
          return [{t:`Ask ${who.length?who.map(first).join(' and '):'its owner'} for it${nxt?' by '+dS(nxt):' now'}`,kind:'plain',wait:1,rx:R_([{k:'crew',v:(who[0]||'')+'|'+i.name},{k:'ms',v:i.id+'|'+nd2}]),rows:[['due','Deadlines',kids.map(k=>k.name).slice(0,3).join(', ')]]},
            {t:'Go ahead without it and adjust later',open:1,kind:'plain',rx:R_([{k:'ms',v:i.id+'|without it'}]),rows:[['due','Deadlines','What’s counted from it moves on its own date']]}]})(),cell:['Schedule & Shots','prep']})})},
  // ---------- PART 2B (Dec 14): the five catches that were wrongly left out. Fields checked in the tools themselves:
  // Needs nd~ (q, by, pu, el, st) · Schedule elements EL[id].qty · DPR dpr~D.media (cards, bk, drv) · On-Set Paperwork's Cards
  // table (GroveOnset.feed / cardsAll) · Post Schedule Hand-off (drives, copies, sd) · the NYU rule set's Verified tick.
  // one-of-a-kind: a Need of quantity 1 a Brief element rests on, no Plan B, for a scene still to shoot
  function oneOnly(o,F,out){o.el.forEach(x=>{if((x.pb||{}).k||!(x.nd||[]).length)return;x.nd.forEach(id=>{const n=needOf(id);if(!n||n.cut||n.gear||(+n.st||1)>=5)return;
      const eq=parseFloat(((typeof EL==='object'&&EL&&EL[n.el])||{}).qty);if((+(n.q??1)||1)!==1||eq>1)return;
      const scs=ndScsAll(n).filter(sc=>{const d=scDay(sc);return !d||F.upcoming(d)});if(!scs.length)return;const w=Math.max(0,...scs.map(sc=>scW(o,sc)),impOf(o,x)||0);
      const d0=scs.map(scDay).filter(Boolean).sort((p,q)=>F.dk.indexOf(p)-F.dk.indexOf(q))[0];const by=ndBy(n,F,d0?F.dCall(d0):null);const top=scs.slice().sort((p,q)=>scW(o,q)-scW(o,p))[0];
      const t=`${n.n} is one of a kind and has no Plan B`;
      if(w<4){out.q.push({id:'one:'+n.id,t,f:`${scs.map(s=>'Sc '+s).slice(0,3).join(', ')}${d0?' · '+dayName(d0):''} · name a Plan B in the Brief or add a second one`,o:ppName(n.own)||leadOf(n.dept)||'',go:['needs','Needs'],by});return}
      out.d.push({id:'one:'+n.id,k:'knot',goal:{k:'thing',nd:n.id},about:[x.id],t,els:[x.id],by,ev:d0?F.dCall(d0):null,evl:d0?`${dWk(F.dCall(d0))} · ${dayName(d0)}`:'',noTime:!!(n.by||n.pu),lanes:['story','bud','sch'],scs,creative:1,
        nothing:`If it breaks or goes missing, sc ${top} can’t be shot as written. Sc ${top} is weight ${scW(o,top)} · ${WTN[scW(o,top)]}.`,rec:'A',
        opts:[{t:`Get a second ${n.n}`,kind:'money',nd:n.id,cover:(canMoney()&&safe(()=>GroveBB.num(nMoney(n.id).est),null))||undefined,rows:[['bud','Needs','A second one, in the same account'],['story','Sc '+top,`Weight ${scW(o,top)} · ${WTN[scW(o,top)]}`]]},
          {t:'Name a Plan B in the Brief',kind:'struct',rows:[['story','Brief',`${x.n} has no Plan B`]]},
          {t:`Change sc ${top} so it doesn’t rest on it`,kind:'asked',kd:'Swap a prop',rx:{sc:top,blk:[{k:'rem',v:'nd:'+n.id}]},kk:'prop',by:'d',rows:[['story','Sc '+top,`Weight ${scW(o,top)} · ${WTN[scW(o,top)]}`],['ppl','People',`Check with ${dirN()}`]]}],cell:['Gear & Needs',d0||'prep']})})})},
  // cards and drives: cards free to reuse against what a shoot day uses · drives named against the copies wanted
  function media(o,F,out){const nx=F.dk.filter(d=>F.dIso(d)&&F.dIso(d)>=F.td)[0];const by=nx?F.dCall(nx):null;const who=crewWith(/\b(dit|media manager|loader|data wrangler|2nd ac|second ac)\b/i)||dpFull()||'';
    const drv=safe(()=>GrovePost.drives(),[])||[];const copies=safe(()=>GrovePost.copies()||(drv.length?GrovePost.need():null),null);
    if(copies&&drv.length<copies&&(nx||F.dk.length))out.q.push({id:'drives',t:`The footage needs ${plural(copies,'copy','copies')} and ${drv.length?plural(drv.length,'drive')+' '+(drv.length===1?'is':'are'):'no drive is'} named`,f:'Name the drives in the Post Schedule’s Hand-off',o:who,go:['postsch','Hand-off'],by});
    if(!nx)return;const own=cardsOwned();if(!own)return;const shot=F.dk.filter(d=>F.dIso(d)&&F.dIso(d)<=F.td).map(d=>[d,cardsUsed(d)]).filter(r=>r[1]>0);if(!shot.length)return;
    const per=Math.max(...shot.map(r=>r[1]));const held=cardsHeld();const free=Math.max(0,own-held.length);if(free>=per)return;
    out.q.push({id:'cards:'+nx,t:`${dayName(nx)}: ${plural(free,'card')} free and a shoot day has used ${per}`,f:`${plural(own,'card')} on the pick sheet and in Needs · ${held.length} still hold${held.length===1?'s':''} footage that isn’t on ${held.need===1?'a drive':plural(held.need,'drive')}`,o:who,go:['postsch','Hand-off'],by})},
  // a shot day whose cards aren't all checked or aren't on every drive: a Hard stop at that day's wrap
  function backup(o,F,out){F.dk.forEach(d=>{const iso=F.dIso(d);if(!iso||iso>F.td)return;const used=cardsUsed(d);if(!used)return;const m=dprMedia(d);const L=(F.E.L||{})[d]||{};
      const bk=m.bk!=null?m.bk:camCards(d).filter(c=>c.chk).length;const H_=cardsHeld(d);if(bk>=used&&!H_.length)return;
      // HB70, HB71: decided before a card could next be shot over: the next shoot day still ahead, the one date the card, the fuse and Status all read;
      // after the last one, before the school's gear goes back
      const nx=F.dk.filter(k=>F.dIso(k)>iso&&F.dCall(k)!=null&&F.dCall(k)>F.now)[0];const sg=safe(()=>H().get('needs').d.school,null);const by=nx?F.dCall(nx):sg&&sg.back&&sg.got&&!sg.ret&&sg.back>=F.td?endOf(sg.back):null;const who=T(m.drv)||crewWith(/\b(dit|media manager|loader|data wrangler|2nd ac|second ac)\b/i)||'';
      const what=bk<used?`${bk} of ${plural(used,'card')} checked`:`${H_.map(c=>c.n).slice(0,3).join(', ')} ${H_.length===1?'isn’t':'aren’t'} on ${H_.need===1?'a drive':plural(H_.need,'drive')}`;
      out.d.push({id:'bk:'+d,k:'gate',rule:'Footage backup',t:`${dayName(d)}’s footage isn’t backed up: ${what}`,els:elsMedia(o),ask:[dpFull()].filter(Boolean),by,noTime:!nx,ev:by,evl:nx?`${dWk(by)} · ${dayName(nx)}`:'',lanes:['sch','ppl'],scs:dayScs(d),
        nothing:`${dayName(d)} exists on its cards only. A card reused or lost takes the day’s footage with it.`,rec:'A',
        opts:[{t:'Copy and check every card before any is reused',kind:'struct',rx:dayScs(d)[0]?{sc:dayScs(d)[0],blk:[{k:'crew',v:who+'|Copy and check '+what}]}:undefined,rows:[['sch','Cards',what],...(H_.length?[['sch','Drives',`${H_.map(c=>c.n).join(', ')} · not on ${H_.need===1?'a drive':plural(H_.need,'drive')}`]]:[])]},
          ...(nx?[{t:`Hold these cards and shoot ${dayName(nx)} on others`,kind:'struct',rx:dayScs(nx)[0]?{sc:dayScs(nx)[0],blk:[{k:'crew',v:who+'|Hold '+what}]}:undefined,rows:[['sch','Cards',`${plural(Math.max(0,cardsOwned()-cardsHeld().length),'card')} free to use`]]}]:[]),
          ...((()=>{const cn=needs().find(n=>!n.cut&&CARDRE.test(n.n));return cn?[{t:`Get more cards: a second ${cn.n}`,kind:'money',nd:cn.id,rx:{sc:dayScs(d)[0]||scKeys()[0],blk:[{k:'need',v:cn.id+'|second'}]},rows:[]}]:[]})())],cell:['Gear & Needs',d]})})},
  // the Stuck item: a milestone is close and what it needs is far from done (close = inside 7 days: my assumption)
  function stuck(o,F,out){const lim=isoD(new Date(F.now+7*864e5));const it=safe(()=>GroveTL.items(),[])||[];const later=d=>F.dk.filter(k=>F.dk.indexOf(k)>F.dk.indexOf(d)&&F.upcoming(k)).length>0;
    const push=(id,t,x,name,scs,ms,kids,cell,ask)=>{const st=(F.s.stk||{})[id]||{};const d0=scs.map(scDay).filter(Boolean).sort((p,q)=>F.dk.indexOf(p)-F.dk.indexOf(q))[0];
      out.d.push({id,k:'knot',st:'Stuck',stuck:1,about:x?[x.id]:[],t,els:x?[x.id]:[],ask:x?null:ask,by:st.by?endOf(st.by):endOf(ms.d),noTime:1,lanes:['ppl','sch','story'],scs,creative:1,kids,max:6,
        nothing:`${ms.name} ${ms.d<F.td?'passed':'arrives'} ${dS(ms.d)} with ${name} still open.`,rec:'',opts:stuckOpts(o,x,name,scs,st.b,d0&&later(d0)),cell})};
    const cm=it.filter(i=>i&&!i.done&&i.d&&i.d>=F.td&&i.d<=lim&&castMs(i.name)).sort((p,q)=>p.d.localeCompare(q.d))[0];
    if(cm)castKeys().forEach(ck=>{const C_=(typeof CAST!=='undefined'&&CAST[ck])||{};if(T(C_.actor)||castNow(ck))return;const scs=castScs(ck);if(!scs.length)return;
        const L=cands().filter(c=>!c.bg&&(c.roles||[]).includes('c:'+ck)&&!((c.st||{})['c:'+ck]||{}).out);const top=Math.max(-1,...L.map(c=>+((c.st||{})['c:'+ck]||{}).round||0));if(top>=2)return;
        const x=o.el.find(y=>String(y.ck)===String(ck));const nm=roleName(ck);const kids=it.filter(k=>k&&k.m&&k.m.rule&&k.m.rule.a===cm.id&&!k.done).map(k=>`${k.name} · ${dS(k.d)}`);const d0=scs.map(scDay).filter(Boolean).sort((p,q)=>F.dk.indexOf(p)-F.dk.indexOf(q))[0];if(d0)kids.push(`${scs.filter(s=>scDay(s)===d0).map(s=>'Sc '+s).join(', ')} · ${dayName(d0)}`);
        push('stuck:cast:'+ck,`${nm}: ${L.length?'nobody is past a first audition':'nobody is being met'} and ${cm.name} is ${dS(cm.d)}`,x,nm,scs,cm,kids,['Cast','prep'],[dirFull()].filter(Boolean))});
    const ll=locksOf(o).loc;if(ll&&ll<=lim&&!(safe(()=>GroveTL.locks(),{}).loc||{}).done)Object.keys(LOCS_()).forEach(lk=>{const l=LOCS_()[lk]||{};if(!l.stage||l.stage==='Locked')return;const scs=locScs(lk);if(!scs.length)return;const sets=new Set(scs.map(sc=>T((SCN()[sc]||{}).set)));
        if(scouts().some(z=>(z.stage==='On Hold'||z.stage==='Locked')&&(z.sets||[]).some(st=>sets.has(T(st)))))return;const x=o.el.find(y=>y.lk===lk);
        const kids=(safe(()=>GroveClear.permits(),[])||[]).filter(p=>(p.locs||[]).includes(lk)).map(p=>`${p.n}${p.from?' · '+dS(p.from):''}`);const d0=scs.map(scDay).filter(Boolean).sort((p,q)=>F.dk.indexOf(p)-F.dk.indexOf(q))[0];if(d0)kids.push(`${scs.filter(s=>scDay(s)===d0).map(s=>'Sc '+s).join(', ')} · ${dayName(d0)}`);
        push('stuck:loc:'+lk,`${lk}: no place is On Hold and the Location lock is ${dS(ll)}`,x,lk,scs,{name:'The Location lock',d:ll},kids,['Locations','prep'],[dirFull()].filter(Boolean))})}
  ];
  // helpers for the catches above
  const ndScsAll=n=>{const L=n.el&&typeof EL==='object'&&EL&&EL[n.el]?safe(()=>elScenes(n.el).map(String),[]):[];return (L.length?L:ndScs(n)).filter(s=>SCN()[s])};
  // decide-by from a Need's own dates ("get it by" / "pick up"), the soonest one still ahead; otherwise what the catch had
  const ndBy=(n,F,fb)=>{const L=[n.by,n.pu].filter(Boolean).sort();const up=L.find(d=>d>=F.td);return up?endOf(up):L.length?endOf(L[L.length-1]):fb};
  const CARDRE=/\b(cards?|cfast|cfexpress|sdxc|sdhc|micro ?sd|ssd|mags?)\b/i;
  const cardsOwned=()=>{let n=0;const sc=safe(()=>H().get('needs').d.school,null);((sc&&sc.items)||[]).forEach(i=>{if(CARDRE.test(i.name))n+=+i.q||1;(i.kit||[]).forEach(k=>{const m=String(k).match(/^(\d+)\s*x\s+(.*)$/i);if(CARDRE.test(m?m[2]:k))n+=(m?+m[1]:1)*(+i.q||1)})});needs().forEach(x=>{if(!x.cut&&CARDRE.test(x.n))n+=+(x.q??1)||1});return n};
  const camCards=d=>{if(!safe(()=>H().get('os~'+d),null))return [];return (safe(()=>GroveOnset.feed(+d).cards,[])||[]).filter(c=>c.fmt!=='Film')};
  const dprMedia=d=>{const r=safe(()=>H().get('dpr~'+d),null);const m=(r&&r.d&&r.d.media)||{};const nv=k=>m[k]!=null&&m[k]!==''?parseFloat(m[k])||0:null;return {cards:nv('cards'),bk:nv('bk'),drv:m.drv||''}};
  const cardsUsed=d=>{const m=dprMedia(d);return m.cards!=null?m.cards:camCards(d).length};
  // cards whose footage isn't on enough drives yet (the copies wanted in Post Schedule's Hand-off, one rule for every tool)
  function cardsHeld(day){const ks=(safe(()=>GrovePost.cols(),[])||[]).map(x=>x.k);const need=safe(()=>GrovePost.need(),2);
    const L=(safe(()=>GroveOnset.cardsAll(),[])||[]).filter(c=>day==null||String(c.d)===String(day)).filter(c=>{const tk=c.x||{};return ks.filter(k=>tk[k]).length<need});L.need=need;return L}
  // HB69: a milestone about who plays the parts, whatever it's called (Cast locked, Lock actors, Talent, Roles filled), never its paperwork or fittings
  const castMs=n=>/\b(cast(ing)?|actors?|actress(es)?|talent|performers?|auditions?|callbacks?)\b|\broles?\b.*\b(cast|filled|locked|set)\b/i.test(String(n))&&!/\b(release|memo|deal|contract|paperwork|form|fitting|wardrobe|travel|call sheet|hair|makeup)s?\b/i.test(String(n));
  const STB=[['none','Nobody suitable found yet'],['no','Found, but they said no or went quiet'],['dir','Found, but the director hasn’t chosen'],['cost','Found, but it costs more than the line'],['days','Found, but not free on the days needed']];
  // the Stuck item's options, in the Brief's order. A Preferred trait may loosen; an Essential or an ethical element never does.
  function stuckOpts(o,x,name,scs,blk,canLater){const out=[];const pr=x&&!x.eth?rqRows(x).find(r=>r.lv==='P'&&T(r.n)):null;
    if(pr)out.push({t:`Widen the search: loosen “${pr.n}”`,kind:'struct',rows:[['story','Brief','A Preferred trait. Essentials stay as they are.']]});
    // C (Dec 15): the scene changes the Brief already has for the scenes it serves (agreed ahead first, then The Grove's suggestions)
    {let n=0;scs.slice(0,4).forEach(sc=>{((o.sw[sc]||{}).ch||[]).forEach(c=>{if(n>=2)return;const K=kindOf(c.k);out.push({t:`${K.n} on sc ${sc}`,kind:'agreed',kd:`${K.n}${c.det?' · '+c.det:''} · agreed ${atS(c.at||Date.now())}`,at:c.at||null,rx:{sc,blk:chBlk(c,sc),ml:c.ml,min:K.min},kk:c.k,by:kindBy(K),rows:[]});n++})});
      scs.slice(0,4).forEach(sc=>{safe(()=>suggest(sc,o),[]).forEach(z=>{if(n>=3)return;const K=kindOf(z.k);if(K.hand)return;out.push({t:`${K.n} on sc ${sc}`,kind:'asked',kd:`${K.n}${z.det?' · '+z.det:''} · ${z.why}`,rx:{sc,blk:kindBlk(z.k,sc,z.det),min:K.min},kk:z.k,det:z.det||'',by:kindBy(K),rows:[]});n++})});
      if(!n)out.push({t:scs.length?`Change sc ${scs.slice(0,3).join(', ')} so ${scs.length>1?'they need':'it needs'} less`:'Change the scene so it needs less',kind:'asked',kd:'Change the scene',build:scs[0]||'',rows:scs.slice(0,3).map(sc=>['story','Sc '+sc,scW(o,sc)?`Weight ${scW(o,sc)} · ${WTN[scW(o,sc)]}`:'Not weighted yet'])})}
    if(canLater)out.push({t:`Move ${name}’s scenes later in the shoot`,kind:'struct',rows:[['sch','Schedule',scs.map(s=>'Sc '+s).join(', ')],['sent','Sent','Sent call sheets for the days that change re-send']]});
    out.push({t:`Lock what’s ready and carry ${name} with its own date`,kind:'struct',rows:[['due','Deadlines','Everything else locks on the date']]});
    if(x&&x.pb&&x.pb.k&&x.pb.k!=='none')out.push({t:`Use the Plan B${x.pb.v?': '+x.pb.v:''}`,kind:'pb',rows:[['story','Brief','Named ahead']]});
    if(blk==='cost')out.push({t:'Spend more on it',kind:'money',rows:[['bud','Money','Checked against the cap']]});
    return out}
  // (still no field anywhere: lead times and vendor hours · a verified flag on the Schedule's Agreement checks)

  // ---------- every Squeeze option runs through the option engine (search "THE OPTION ENGINE")
  // An option carries rx (a recipe on a scene, or a list of them) and / or fx (a person or a place being chosen). The engine
  // gives it its fit line, must-land lines, tiles, departments with the person asked and what it holds. Options are then put
  // in the Brief's order: change the scene → structure → Plan B → Gives first → Flex → money (a fallback last), anything
  // missing an Essential below what fits, and the recommendation follows that order with its reason.
  const ORD={agreed:0,asked:1,struct:2,plain:2,pb:3,gf:4,flex:5,money:6,desc:7,fbk:9};
  const optKey=x=>x.key||(x.key=(x.kind||'')+':'+words(x.t).replace(/[^a-z0-9]+/g,'-').slice(0,70));
  const guessKind=t=>{t=String(t).toLowerCase();if(/\bplan b\b|\bbackup\b|second choice|understudy/.test(t))return 'pb';if(/\b(pay|spend|rent|buy|hire another|book now|add money|cost|fee|deposit)\b/.test(t))return 'money';
    if(/\b(change|rewrite|trim|simplify|cut|reshape|re-?stage|shorten)\b.*\b(scene|scenes|lines|shots|script)\b|^cut or simplify/.test(t))return 'asked';return 'struct'};
  const addsDay=t=>/\b(reshoot|re-shoot|another (shoot )?day|add(ing)? a (shoot )?day|an extra (shoot )?day)\b/i.test(String(t));
  function widenOpt(o,x){if(!x||x.eth)return null;const pr=rqRows(x).filter(r=>r.lv==='P'&&T(r.n));if(!pr.length)return null;return {t:`Widen the search: loosen ${pr.slice(0,3).map(r=>'“'+r.n+'”').join(', ')}`,open:1,kind:'struct',rows:[['story','Brief',`${pr.length>1?'Preferred traits':'A Preferred trait'} of ${x.n}. Essentials stay as written.`]],widen:x.id}}
  // a whole scene a small unit could pick up later: proposed from facts, the DP confirms
  const pickupSafe=sc=>{const s=SCN()[sc]||{};if((s.cast||[]).length>1||bgOf(s)>0)return false;if(tagsOf(sc).length)return false;return lightN(s)==='Natural light'||(/EXT/.test(s.ie||'')&&!/NIGHT/i.test(s.dn||''))};
  function checksOf(C,d,x){if(x.ck&&x.ck.length)return x.ck;const o=C.o;const AOD=dp=>dp==='CAST'?'Cast':dp==='STORY'||dp==='MUSIC'?'Story':dp==='LOCATIONS'?'Locations':dp==='TRANSPORTATION'?'Travel':dp==='PRODUCTION'||dp==='DISTRIBUTION'||dp==='POST'?'Schedule & Shots':'Gear & Needs';
    if(!(x.rows||[]).length){const out=[];const seen=new Set();const E_=(x.el?[x.el]:d.els).map(id=>elOf(o,id)).filter(Boolean);E_.forEach(y=>{const k=AOD(y.home)+'|'+y.home;if(!seen.has(k)){seen.add(k);out.push(['a',AOD(y.home),y.home,y.cw&&!isMe(y.cw)?y.cw:(deptAsk(o,(d.scs||[])[0]||'',y.home)||''),'',`${y.n}${y.tier?' · '+y.tier:''}`])}
        touches(o,y).forEach(([dp,why])=>{const k2=AOD(dp)+'|'+dp;if(seen.has(k2))return;seen.add(k2);out.push(['k',AOD(dp),dp,deptAsk(o,(d.scs||[])[0]||'',dp)||'','',why])})});return out}
    return (x.rows||[]).map(([l,a2,t,bf])=>{const A=LAREA[l];const el=d.els.map(id=>elOf(o,id)).find(y=>y&&y.cw&&!isMe(y.cw)&&(y.home===A[1]||touches(o,y).some(z=>z[0]===A[1])));
      return [l==='ppl'||l==='sent'||l==='story'?'a':'k',A[0],A[1],el?el.cw:(A[2]()||''),bf||'',`${a2}: ${t}`]})}
  // ---------- B (Dec 15): an option's close time = the EARLIEST of the facts it depends on, proposed with its source; she confirms it
  // or types her own. Nothing held → no close time (never invented). phs.cl[decision id][option key] = {ts} typed by her | {ok:ts} confirmed.
  const bback=(iso,n)=>{if(isNYU()&&window.GroveDates&&GroveDates.nyuBack)return GroveDates.nyuBack(iso,n);const d=D0(iso);if(!d)return '';let k=0;while(k<n){d.setDate(d.getDate()-1);if(d.getDay()%6)k++}return isoD(d)};
  const addDaysI=(iso,n)=>{const d=D0(iso);if(!d)return '';d.setDate(d.getDate()+n);return isoD(d)};
  // vendors' lead times live in her People & Vendors (account level), read once
  let VLEAD=null,vlP=null;function vendLead(name){const k=T(name).toLowerCase();if(!k)return null;if(!VLEAD&&!vlP){try{const c=CFAccount.collection('grove');vlP=c.where('kind','==','pv').get().then(q=>{const M={};q.docs.forEach(d=>{const o=d.data();if(o.type!=='vendor')return;const n=T(o.company||o.contact).toLowerCase();const v=parseFloat(o.lead);if(n&&v>=0)M[n]=v});VLEAD=M;SQC=null;soon()}).catch(()=>{VLEAD={}})}catch(x){VLEAD={}}}return VLEAD&&VLEAD[k]!=null?VLEAD[k]:null}
  // how long before call this production's call sheets go out (the median of every day sent so far); null before any has gone out
  function sendLead(F){const L=[];dayKeys().forEach(d=>{const r=safe(()=>H().get('cs~'+d),null);const hs=((r&&r.d&&r.d.hist)||[]).map(z=>+z.at).filter(Boolean);const ts=F.dCall(d);if(hs.length&&ts!=null){const h=(ts-Math.min(...hs))/36e5;if(h>0)L.push(h)}});if(!L.length)return null;L.sort((p,q)=>p-q);return L[Math.floor(L.length/2)]}
  function closeFacts(C,d,x){const out=[];const add=(ts,why)=>{if(ts!=null&&!isNaN(ts))out.push({ts,why})};const R=x.R;const Rs=R?(R.many||[R]):[];
    if(x.fx&&x.fx.k==='person'&&x.fx.c){const by=(x.fx.c.offer||{}).by;if(by)add(endOf(by),`From Casting · ${x.fx.c.name}’s answer is due ${dS(by)}`)}
    const nds=[];if(x.nd)nds.push(needOf(x.nd));[].concat(x.rx||[]).forEach(q=>(q&&q.blk||[]).forEach(b=>{if(b.k==='add'||b.k==='rem'){const t=thingOfV(b.v);if(t.nd)nds.push(t.nd)}}));
    nds.filter(Boolean).forEach(n=>{[['by','get it by'],['pu','pick up']].forEach(([k,w])=>{if(n[k])add(endOf(n[k]),`From Needs · ${n.n} · ${w} ${dS(n[k])}`)});
      const ld=vendLead(n.from);if(ld!=null){const d0=ndScsAll(n).map(scDay).filter(Boolean).sort((p,q)=>dayKeys().indexOf(p)-dayKeys().indexOf(q))[0];const iso=d0&&(C.F.D[d0]||{}).iso;if(iso)add(isoTs(addDaysI(iso,-ld),9*60),`From People & Vendors · ${n.from} needs ${plural(ld,'day')} ahead of ${dayName(d0)}`)}});
    if(isNYU()&&Rs.some(r=>r.place)&&C.F.first){add(isoTs(bback(C.F.first,10),17*60),'From the Production Book · Contract Review, 10 business days before Day 1');add(isoTs(bback(C.F.first,5),17*60),'From the Production Book · insurance certificates, 5 business days before Day 1')}
    if(isNYU()&&Rs.map(r=>r.lv).concat(x.lv?[x.lv]:[]).some(l=>l&&l.a>=3&&l.b<3)){const due=safe(()=>GroveSpecial.rmDue(),'');if(due)add(endOf(due),`From the Special Scene chart · a Level 3 production goes to Risk Management by ${dS(due)}`)}
    const sl=sendLead(C.F);if(sl!=null)[...new Set(Rs.filter(r=>r.st&&r.st.ch&&r.st.ch.day&&r.day).map(r=>String(r.day)))].forEach(dd=>{const sent=safe(()=>((H().get('cs~'+dd)||{}).d||{}).hist||[],[]);const ts=C.F.dCall(dd);if(!sent.length&&ts!=null)add(Math.round((ts-sl*36e5)/9e5)*9e5,`From Call Sheets · ${dayName(dd)}’s sheet goes out about ${Math.round(sl)} hr before call`)});
    return out.sort((p,q)=>p.ts-q.ts)}
  function optClose(C,d,x){const st=((C.s.cl||{})[d.id]||{})[x.key]||null;if(st&&st.ts)return {ts:st.ts,why:`Typed by ${meN()}`,src:'you'};const f=closeFacts(C,d,x)[0];if(!f)return null;return {ts:f.ts,why:f.why,src:st&&st.ok===f.ts?'ok':'sug'}}
  function engDecision(C,d){const o=C.o,s=C.s;const scs=(d.gscs||d.scs||[]).map(String).filter(sc=>SCN()[sc]);const g=d.goal||null;const MX=maxDay();const canSort=!d.user||!!d.ciq;
    d.opts.forEach(x=>{if(d.ciq&&(!x.kind||x.kind==='plain'||x.kg)){const K=((s.kd||{})[d.id]||{})[optKey(x)];if(K){x.kind=K;x.kg=0}else{x.kind=guessKind(x.t);x.kg=1}}else if(!x.kind)x.kind='plain'});
    const have=new Set(d.opts.map(x=>x.t));const addO=x=>{if(have.has(x.t))return false;have.add(x.t);d.opts.push(x);return true};
    const run=x=>{if(x.R!==undefined)return x.R;const rx=x.rx;x.R=rx?(Array.isArray(rx)?runMany(o,rx,{min:x.min}):runRecipe(o,rx.sc,rx.blk,{ml:rx.ml,min:rx.min})):null;return x.R};
    const helps=x=>{const R=run(x);if(!R||!g)return false;const rs=R.many||[R];
      if(g.k==='min')return (R.mins[g.day]||0)<=-1;if(g.k==='money')return (R.money||0)<0;if(g.k==='level')return rs.some(r=>r.lv&&r.lv.sa<r.lv.sb);
      if(g.k==='cast'){const need=castScs(g.ck).filter(sc=>g.all||scDay(sc)===String(g.day));const done=new Set(rs.filter(r=>r.cut||(!g.all&&r.day&&String(r.day)!==String(g.day))||!r.st.cast.map(String).includes(String(g.ck))).map(r=>String(r.sc)));return need.length>0&&need.every(sc=>done.has(String(sc)))}
      if(g.k==='thing')return rs.some(r=>r.cut)||[].concat(x.rx).some(q=>(q.blk||[]).some(b=>b.k==='rem'&&((thingOfV(b.v).nd||{}).id===g.nd)));return false};
    // changes agreed ahead on its scenes, and what The Grove would suggest for them, when they move the problem
    if(g&&scs.length&&!d.dec){const ag=[],sg=[];scs.forEach(sc=>{((o.sw[sc]||{}).ch||[]).forEach(c=>{const K=kindOf(c.k);const x={t:`${K.n} on sc ${sc}`,kind:'agreed',kd:`${K.n}${c.det?' · '+c.det:''} · agreed ${atS(c.at||C.now)}`,at:c.at||null,rx:{sc,blk:chBlk(c,sc),ml:c.ml,min:K.min},kk:c.k,by:kindBy(K),rows:[]};if(helps(x))ag.push(x)});
        suggest(sc,o).forEach(z=>{const K=kindOf(z.k);if(K.hand)return;const x={t:`${K.n} on sc ${sc}`,kind:'asked',kd:`${K.n}${z.det?' · '+z.det:''} · ${z.why}`,rx:{sc,blk:kindBlk(z.k,sc,z.det),min:K.min},kk:z.k,det:z.det||'',by:kindBy(K),rows:[]};if(helps(x)&&!x.R.hold.length&&!x.R.sum.essX.length&&!x.R.T.some(t=>t.w==='Brief'||/^(Fixed|Protect) in the Brief/.test(t.cap||'')))sg.push(x)})});
      const gain=x=>{const R=x.R;return g.k==='min'?(R.mins[g.day]||0):g.k==='money'?(R.money||0):0};ag.sort((p,q)=>gain(p)-gain(q)).slice(0,2).forEach(addO);sg.sort((p,q)=>gain(p)-gain(q)).slice(0,2).forEach(addO)}
    // what the decision is about: its Plan B is always an option, and a role's description can widen
    (d.about||[]).map(id=>elOf(o,id)).filter(Boolean).forEach(x=>{const pb=x.pb||{};if((pb.k==='2nd'||pb.k==='less')&&T(pb.v)){const same=d.opts.find(y=>y.fx&&y.fx.c&&T(y.fx.c.name)&&pb.v.toLowerCase().includes(T(y.fx.c.name).toLowerCase()));if(same&&same.kind!=='pb'){same.kind='pb';same.t+=' (its Plan B)'}}
      if((pb.k==='2nd'||pb.k==='less')&&T(pb.v)&&!d.opts.some(y=>y.kind==='pb'||(y.el===x.id&&/plan b/i.test(y.t)))){const c2=x.ck?castSecond(x.ck):null;addO({t:`Use its Plan B: ${pb.v}`,kind:'pb',el:x.id,less:pb.k==='less',fx:c2&&pb.k==='2nd'?{k:'person',c:c2,ck:x.ck}:null,rows:[['story','Brief',`${x.n} · named ahead`]]})}
      if(d.widen&&!d.opts.some(y=>y.widen)){const w=widenOpt(o,x);if(w)addO(w)}});
    // a small-unit pickup, only as a fallback
    if(g&&g.k==='min'&&g.pick&&!d.opts.some(y=>y.kind==='fbk')){const last=C.F.dk[C.F.dk.length-1];const sc=scs.filter(pickupSafe).sort((p,q)=>(C.F.scDur(g.day,q)||0)-(C.F.scDur(g.day,p)||0))[0];
      if(sc)addO({t:`Small-unit pickup of sc ${sc} after ${dayName(last)}: ${dirN()} and ${dpN()}${((SCN()[sc]||{}).cast||[]).length?' with '+((SCN()[sc]||{}).cast||[]).map(roleName).join(', '):''}`,kind:'fbk',rx:{sc,blk:[{k:'pickup',v:'The whole scene'},{k:'cutsc',v:''}]},by:'dp',rows:[]})
      // single shots the DP marked (or The Grove proposes) Pickup-safe, from scenes that aren't safe whole
      const SH=safe(()=>Object.values(SEQ.shots||{}).filter(Boolean),[])||[];const pk=z=>z.pk===1||(z.pk==null&&safe(()=>window.pkProp(z),false));
      const cand=scs.filter(k=>k!==sc&&!pickupSafe(k)).map(k=>{const all=SH.filter(z=>String(z.sc)===k);const ok=all.filter(pk);const dur=C.F.scDur(g.day,k)||0;return {k,ok,n:all.length,min:all.length?Math.round(dur*ok.length/all.length):0}}).filter(z=>z.ok.length&&z.ok.length<z.n).sort((p,q)=>q.min-p.min)[0];
      if(cand){const nm=cand.ok.map(z=>`${z.sc}${z.sh||''}`).join(', ');addO({t:`Small-unit pickup of ${cand.ok.length>1?'shots':'shot'} ${nm} after ${dayName(last)}: ${dirN()} and ${dpN()}`,kind:'fbk',rx:{sc:cand.k,blk:[{k:'pickup',v:(cand.ok.length>1?'Shots ':'Shot ')+nm}],min:cand.min},min:cand.min,by:'dp',rows:[]})}}
    // run every option
    d.opts.forEach(x=>{optKey(x);const R=run(x);let fit=R?R.fit.slice():[];if(x.fx&&x.fx.c){const S_=x.fx.k==='person'?{k:'person',c:x.fx.c,ck:x.fx.ck}:{k:'place',c:x.fx.c,loc:x.fx.c.loc&&LOCS_()[x.fx.c.loc]?x.fx.c.loc:'',area:''};fit=fit.concat(fitList(o,S_))}
      x.fit=fit;x.sum=fitSum(fit);const ln=essLine(fit);if(ln){x.ess=ln.t;x.essK=ln.k}else if(R||x.fx){const E_=d.els.map(id=>elOf(o,id)).filter(y=>y&&essN(y));if(E_.length){x.ess=`Leaves ${E_.slice(0,2).map(y=>y.n).join(' and ')}’s Essentials as they are`;x.essK='ok'}}
      x.T=R?R.T:[];x.mlL=R?(R.ml||[]):[];if(R&&R.ck.length){x.ck=R.ck;x.none=R.none}
      if(R&&R.hold.length&&!x.gone)x.gone='Held · '+R.hold[0].t;
      if(!x.gone&&addsDay(x.t)){const lim=limEl(o,'lim:days',/^\d+\s+shoot days?$/i);if(lim&&lim.tier==='Fixed')x.gone=`Held · ${lim.n} are Fixed in the Brief`}
      if(R&&!(x.rows||[]).length)x.rows=R.T.filter(t=>!t.req).slice(0,5).map(t=>[t.l,t.w.split(' · ')[0],t.cap,'']);
      if(x.kind==='asked'||x.kind==='fbk'){const w=whoBy(x.by||'d');x.askWho=w&&!isMe(w)?w:''}
      // HB50: going without an Essential on an ethical or representational element needs the director's yes, theirs or entered after talking
      if((x.sum.essX||[]).some(f=>f.eth)){const w=dirFull();if(w&&!isMe(w))x.askWho=w;x.ethAsk=1}
      // her marks on the must-land lines of a change not agreed yet live with the decision
      if(x.kind!=='agreed'&&x.mlL.length){const M=((s.ml||{})[d.id]||{})[x.key]||{};x.mlL=x.mlL.map((m,i)=>Object.assign({},m,{v:M[i]!=null?M[i]:m.v}))}});
    // a Hard stop never shows an option that leaves it open
    if(d.k==='gate'&&g&&g.k==='min'){const keep=d.opts.filter(x=>{const R=x.R;if(!R)return true;const af=dLenOf(R.E1||(R.many&&R.many[R.many.length-1].E1),g.day);return af==null||af<=MX});if(keep.length)d.opts=keep}
    // choosing something that misses an Essential is an override; changing the requirement for good is its own option beside it
    {const seen=new Set();d.opts.slice().forEach(x=>(x.sum.essX||[]).forEach(f=>{if(f.eth||seen.has(f.key)||seen.size>=2)return;seen.add(f.key);const y=elOf(o,f.el);if(!y)return;if(!d.els.includes(y.id))d.els.push(y.id);addO({t:`Change what ${y.n} needs: “${f.n}” becomes Preferred`,kind:'desc',el:y.id,rid:f.rid,rows:[['story','Brief','For good: it applies to the next choice, the Plan B and a recast']],fit:[],sum:fitSum([]),T:[],mlL:[],key:'desc:'+f.key})}))}
    // HB46: changing what a role or a place needs is always an option, never on an ethical trait; the one just above already is, where there is one
    (d.about||[]).map(id=>elOf(o,id)).filter(Boolean).forEach(x=>{if((x.ck||x.lk)&&!x.eth&&reqsOf(x).length&&!d.opts.some(y=>y.kind==='desc'&&y.el===x.id))addO({t:`Reword or drop what ${x.n} needs`,kind:'desc',redo:x.id,el:x.id,open:1,rows:[['story','Brief',reqsOf(x).slice(0,3).map(r=>'“'+r.n+'”').join(', ')]],fit:[],sum:fitSum([]),T:[],mlL:[],key:'desc:redo:'+x.id})});
    // the Brief's order
    // E5: a must-land line marked Loses it ranks an option below the ones that keep everything
    const loses=x=>(x.mlL||[]).some(m=>m.v===0);const keeper=d.opts.some(x=>!x.gone&&!loses(x)&&!(x.sum&&x.sum.essX.length)&&x.kind!=='fbk'&&x.kind!=='desc');
    if(canSort){const rk=x=>(x.gone?100:0)+((x.sum&&x.sum.essX.length)?20:0)+(keeper&&loses(x)?8:0)+(d.k==='gate'&&x.kind==='pb'&&x.less?-5:0)+(ORD[x.kind]!=null?ORD[x.kind]:2);d.opts=d.opts.map((x,i)=>[x,i]).sort((p,q)=>rk(p[0])-rk(q[0])||p[1]-q[1]).map(p=>p[0])}
    // E7: trimming to the cap keeps the best of each kind the Brief names (Plan B, money, fallback); extra scene changes go first
    {const cap=Math.max(d.max||4,6);if(d.opts.length>cap){const keep=new Set();['pb','money','fbk'].forEach(k=>{const x=d.opts.find(y=>y.kind===k&&!y.gone);if(x)keep.add(x)});d.opts.filter(y=>y.redo).slice(0,1).forEach(y=>keep.add(y));for(const x of d.opts){if(keep.size>=cap)break;keep.add(x)}d.opts=d.opts.filter(x=>keep.has(x))}}d.opts.forEach((x,i)=>{x.L='ABCDEFGH'[i];x.rows=x.rows||[];optKey(x);if(!x.fit){x.fit=[];x.sum=fitSum([]);x.T=[];x.mlL=[]}});
    // B: each option's close time (struck once passed; a closed option is no longer recommended)
    d.opts.forEach(x=>{x.cl=safe(()=>optClose(C,d,x),null);x.closed=!!(x.cl&&x.cl.ts<C.now)});d.ex=d.opts.filter(x=>x.cl).map(x=>({o:x.L,ts:x.cl.ts,w:x.cl.why,gone:x.closed,src:x.cl.src}));
    // A(12): a "wait" option carries a cutoff: its own close time, else the decision's decide-by; it shows on the option and on the fuse
    d.opts.forEach(x=>{if(!(x.wait||(x.open&&/^(hold|wait|ask|keep looking|open another)\b/i.test(x.t))))return;const cut=x.cl?x.cl.ts:d.by;if(cut==null||!isFinite(cut))return;x.cut=cut;if(!(x.rows||[]).some(r=>r[1]==='Cutoff'))x.rows=(x.rows||[]).concat([['due','Cutoff',`Waits until ${dLong(cut)} · ${clk(cut)}${x.cl?'':' · the decide-by'}`]]);if(!x.cl){d.ex.push({o:x.L,ts:cut,w:'waiting ends',gone:cut<C.now,src:'auto'});if(cut<C.now)x.closed=true}});
    // the recommendation follows the order: the first that fits, isn't held and (where The Grove can tell) clears it
    if(canSort){const ok=x=>!x.gone&&!x.closed&&x.kind!=='fbk'&&x.kind!=='desc'&&!x.sum.essX.length;const clears=x=>{const R=x.R;if(!g||!R)return null;if(g.k==='min'){const af=dLenOf(R.E1||(R.many&&R.many[R.many.length-1].E1),g.day);return af==null?((R.mins[g.day]||0)<=-g.need):af<=MX}if(g.k==='money')return -(R.money||0)>=g.need;return true};
      const L0=d.opts.filter(ok);const L=L0.some(x=>!loses(x))?L0.filter(x=>!loses(x)):L0;const pick=L.find(x=>clears(x)===true)||L.find(x=>clears(x)!==false&&!x.open)||L.find(x=>clears(x)!==false)||L[0];
      if(pick&&d.opts.length>1||pick&&d.rec){d.rec=pick.L;const why={agreed:'A change to the scene agreed ahead comes before moving the plan or spending',asked:`A change to the scene comes first${pick.askWho?'; it needs '+first(pick.askWho)+'’s yes':''}`,struct:'It moves the plan, not the money',plain:'',pb:'It is the Plan B named in the Brief',gf:'It gives first in the Brief',flex:'It can change within what it needs',money:'Nothing ahead of it in the Brief’s order clears this'}[pick.kind]||'';
        const land=pick.mlL&&pick.mlL[0]?pick.mlL[0].t:'';const flip=pick.kind==='agreed'||pick.kind==='asked'?(land?`${first(whoBy(pick.by||'d'))||'whoever agrees'} says it loses “${land}”`:`${first(whoBy(pick.by||'d'))||'whoever agrees'} says no`):pick.kind==='struct'&&pick.R&&pick.R.day?`${dayName(pick.R.day)} loses the room it has today`:pick.kind==='pb'?'the first choice comes back':pick.kind==='gf'?'it turns out the film needs it':pick.kind==='money'?'a change to the scene or the plan turns up that clears it':'';
        const kinds=new Set(d.opts.filter(y=>!y.gone).map(y=>ORD[y.kind]!=null?ORD[y.kind]:2));d.recWhy=kinds.size>1||['agreed','asked','pb','gf'].includes(pick.kind)?why:'';d.recFlip=d.recWhy?flip:''}else if(!pick)d.rec=''}
    else if(d.rec&&!d.opts.find(x=>x.L===d.rec))d.rec=d.opts[0]?d.opts[0].L:'';
    if(d.rec&&!d.opts.find(x=>x.L===d.rec))d.rec='';
    // money options carry their amount (hers when The Grove holds none) and are covered the same way as the cap item
    d.opts.forEach(x=>{if(x.kind!=='money')return;const a2=((s.amt||{})[d.id]||{})[x.key];if(x.cover==null){x.amtAsk=1;if(a2>0)x.cover=a2}});
    if(!d.cover&&d.opts.some(x=>x.kind==='money'&&(x.cover>0||x.amtAsk))&&BBready()){const Pl=safe(()=>coverPool(o),null);if(Pl){d.cover=Pl.G;d.never=Pl.never}}
    // D (Dec 15): an option with a cost and no money tile of its own gets the uncommitted bar (the engine's own money tiles already draw it)
    {const U=uncom();if(U)d.opts.forEach(x=>{if((x.T||[]).some(t=>t.l==='bud'))return;const c=x.back>0?-x.back:x.cover>0?x.cover:0;if(!c)return;x.T=(x.T||[]).concat([{l:'bud',w:'Uncommitted money',e:[],d:DR.money(U.left,c,tierFor(o,c)),cap:c<0?`${sqMoney(-c)} back`:`+${sqMoney(c)}`,area:'Budget',dept:'PRODUCTION',af:c<0?sqMoney(-c)+' back':'+'+sqMoney(c)}])})}
    // a decided option is found again by what it is, not by its letter
    const dn=s.dec[d.id];if(dn&&dn.k){const m=d.opts.find(x=>x.key===dn.k);if(m&&m.L!==dn.L)s.dec[d.id]=Object.assign({},dn,{L:m.L})}
    // the option open in the panel, her pick and a person's position follow the option, not its letter (marks can reorder them)
    const ps=(s.pos||{})[d.id];if(ps&&ps.k){const m=d.opts.find(x=>x.key===ps.k);if(m&&m.L!==ps.v)s.pos[d.id]=Object.assign({},ps,{v:m.L})}
    const u=safe(()=>sq(),null);if(u)['cv','sel'].forEach(f=>{const K=(u[f+'K']||{})[d.id];if(!K||!u[f])return;const m=d.opts.find(x=>x.key===K);if(m)u[f][d.id]=m.L})}
  function pinK(id,f,L){const u=sq();const d=sqD(id);const x=d&&d.opts.find(y=>y.L===L);u[f+'K']=u[f+'K']||{};u[f+'K'][id]=x?x.key:''}
  // who has to say yes to a scene change that isn't agreed yet (entered by her after talking)
  const askDone=(C,d,x)=>!x.askWho||!!(((C.s.ask||{})[d.id]||{})[x.key])||(d.own.k!=='you'&&T(d.own.p).toLowerCase()===T(x.askWho).toLowerCase()&&posOf(C,d).v===x.L);
  const ovNeed=x=>x&&x.sum&&x.sum.essX&&x.sum.essX.length?x.sum.essX:[];

  // ---------- run the engine
  let SQC=null;
  function ownerOf(o,d){if(d.ow&&d.ow!=='auto'){if(d.ow==='you')return {k:'you'};const i=d.ow.indexOf('|');return {k:d.ow.slice(0,i),p:d.ow.slice(i+1)}}
    let best={k:'you'};(d.els||[]).forEach(id=>{const x=elOf(o,id);if(!x||!x.cw||isMe(x.cw))return;const k=x.their?'their':'joint';if(k==='their'&&best.k!=='their'||best.k==='you')best={k,p:x.cw,from:id}});return best}
  // the answer holds until something it reads changes: a saved record, the schedule on the page, or a minute going by
  const snapNow=GroveCache.once(()=>safe(()=>dataSnap(),''));
  const sqFresh=()=>!!SQC&&SQC.key===safe(()=>H().id,'')&&Math.abs(Date.now()-SQC.at)<60000&&SQC.rev===GroveCache.rev&&SQC.snap===snapNow();
  function sqRun(force){if(!force&&sqFresh())return SQC;const G=sqGen();let r;do{r=G.next()}while(!r.done);return r.value}
  // the same work in short pieces, for the header's count: the page answers between them, and a change starts it over
  let SQG=0;function sqSlice(done){const my=++SQG;if(sqFresh()){done();return}let G=sqGen(),rev=GroveCache.rev,snap=snapNow(),gen=GroveCache.gen;
    const later=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:600}):setTimeout(f,24);
    const step=()=>{if(my!==SQG||typeof PROD==='undefined'||!PROD||!H())return;if(gen!==GroveCache.gen){gen=GroveCache.gen;if(rev!==GroveCache.rev||snap!==snapNow()){sqSlice(done);return}}
      const t0=performance.now();let r;try{do{r=G.next()}while(!r.done&&performance.now()-t0<20)}catch(x){return}if(r.done)done();else later(step)};later(step)}
  function* sqGen(){const key=safe(()=>H().id,'');const now=Date.now(),rev0=GroveCache.rev,snap0=snapNow();
    const o=rec();const s=srec();const F=sqFacts();F.s=s;const out={d:[],q:[]};
    let sound=true;yield;for(const fn of CATCHES){try{fn(o,F,out)}catch(x){sound=false;if(window.console)console.warn('Squeeze catch',fn.name,x)}yield}
    const caught=new Set(out.d.concat(out.q).map(z=>z.id));
    (s.own||[]).forEach(u=>out[u.opts&&u.opts.length>1?'d':'q'].push(u.opts&&u.opts.length>1?{id:u.id,k:'knot',t:u.t,els:(u.els||[]).filter(id=>elOf(o,id)),ow:u.ow,by:u.by,lanes:u.lanes&&u.lanes.length?u.lanes:['due'],scs:[],nothing:'',rec:'',user:1,opts:u.opts.map(t=>({t,kind:'plain',rows:[]}))}:{id:u.id,t:u.t,f:(u.opts||[])[0]||'',o:(()=>{const w=ownerOf(o,{els:u.els,ow:u.ow});return w.k==='you'?meN():w.p})(),by:u.by,user:1}));
    (s.qx||[]).forEach(q=>out.q.push({id:q.id,t:q.t,f:q.f||'',o:'',ci:1}));
    // what Check-In answers became: linked to the Brief elements the picks touch, so who decides is worked out the usual way
    (s.cx||[]).forEach(c=>{const pk=c.pk||{};const scs=(pk.sc?[String(pk.sc)]:[]).filter(x=>SCN()[x]);const d0=pk.day&&F.dk.includes(String(pk.day))?String(pk.day):(scs[0]&&scDay(scs[0]))||'';
      const els=[...new Set(elsFor(o,{sc:scs,lk:pk.loc?[pk.loc]:[],day:pk.day?[String(pk.day)]:[]}).concat(whoEls(o,pk.who)))];const dc=d0&&F.upcoming(d0)?F.dCall(d0):null;const by=c.by?endOf(c.by):dc;
      const sub=[pk.sc?'Sc '+pk.sc:'',pk.who||'',pk.loc||'',pk.day?dayName(pk.day):'',T(c.x)].filter(Boolean).join(' · ');
      if(c.k==='q'){out.q.push({id:c.id,t:c.t,f:[sub,c.f].filter(Boolean).join(' → '),o:'',ci:1,by,go:c.go&&c.go.length>1?c.go:null});return}
      const lanes=[...new Set([pk.sc?'story':'',pk.who?'ppl':'',d0?'sch':'','due'].filter(Boolean))];const base={id:c.id,t:sub||c.t.replace(/\?$/,''),ciq:c.t,els,by,noTime:!!c.by||!dc,lanes,scs,user:1,rec:''};
      if(c.k==='stuck'){const st=(s.stk||{})[c.id]||{};out.d.push(Object.assign(base,{k:'knot',st:'Stuck',stuck:1,max:6,by:st.by?endOf(st.by):by,noTime:1,nothing:'',about:els.slice(0,1),opts:stuckOpts(o,els.map(id=>elOf(o,id)).find(y=>y&&(y.ck||y.lk))||elOf(o,els[0])||null,T(c.x)||'it',scs,st.b,false)}));return}
      out.d.push(Object.assign(base,{k:c.k==='g'?'gate':'knot',by:by!=null?by:(c.k==='g'?c.at:null),nothing:c.f||'',opts:(c.o||[]).map(t=>({t,kind:'plain',rows:[]}))}))});
    // A(9) (Dec 15): any quick fix becomes a Trade-off when its time runs short (under 24 hours left, or passed, and not done) or its
    // fix didn't clear it (ticked done more than 15 minutes ago and still caught). Her own and Check-In quick fixes stay as they are.
    {const QA_={cast:'Cast',one:'Cast',nd:'Gear & Needs',gear:'Gear & Needs',ret:'Gear & Needs',nov:'Budget',cap:'Budget',permit:'Paperwork & NYU',sch:'Paperwork & NYU',pwr:'Gear & Needs',trv:'Travel',cards:'Gear & Needs',drives:'Gear & Needs',ms:'Schedule & Shots'};
      out.q=out.q.filter(q=>{if(q.user||q.ci)return true;const st=s.qf[q.id]||{};const h=q.by==null?Infinity:(q.by-now)/36e5;const failed=!!st.d&&now-st.d>15*6e4;const short=!st.d&&h<24;if(!failed&&!short)return true;
        const who=st.o!=null?st.o:(q.o||'');const area=QA_[(String(q.id).split(':')[0])]||'Schedule & Shots';
        out.d.push({id:q.id,k:'knot',st:failed?'The fix didn’t clear it':'Time is short',promo:1,t:q.t,els:q.els||elsNamed(o,q.t),by:q.by!=null?q.by:now,noTime:1,lanes:['due','ppl','sch'],scs:[],
          nothing:failed?`${q.f?q.f+' was':'It was'} marked done ${atS(st.d)} and it is still caught.`:`${q.f||'The fix'} isn’t done and ${h<0?'its time has passed':'under 24 hours are left'}.`,rec:'A',
          opts:[{t:`${failed?'Do the fix again':'Do it now'}${who?' · '+(isMe(who)?'you':first(who)):''}`,kind:'plain',rows:[...(q.f?[['due','The fix',q.f]]:[]),['ppl','People',who||'Nobody owns it yet'],...(q.go?[['due','Where',q.go[1]||q.go[0]]]:[])]},
            ...(who&&!isMe(who)?[{t:`Do it yourself instead of ${first(who)}`,kind:'plain',rows:[['ppl','People',meN()]]}]:[]),
            {t:'Go ahead without it',open:1,kind:'plain',rows:[['due','Deadlines','What waits on it waits longer']]}],cell:[area,'prep']});return false})}
    // one cause: the Production Book's late items become one Trade-off with each item listed under it
    {const pb=out.d.filter(d=>d.promo&&/^sch:pb:/.test(d.id));if(pb.length>1){const top=pb.slice().sort((p2,q2)=>(p2.by||0)-(q2.by||0))[0];out.d=out.d.filter(d=>!pb.includes(d)||d===top);
      Object.assign(top,{id:'sch:pb',t:`${plural(pb.length,'Production Book item')} ${pb.some(d=>d.st==='Time is short'&&d.by<now)?'late or due':'due'}`,kids:pb.map(d=>d.t),opts:[{t:'Send what’s ready now, the rest as it lands',kind:'plain',rows:[['due','Production Book',plural(pb.length,'item')]]},{t:'Go ahead without them',open:1,kind:'plain',rows:[['due','Deadlines','NYU dates never block anything; late shows amber']]}],nothing:'The Production Book review waits on them.',cell:['Paperwork & NYU','prep']})}}
    // a role or a place that is Stuck is one item, not two
    {const stk=new Set(out.d.filter(d=>d.stuck&&/^stuck:/.test(d.id)).map(d=>d.id.replace(/^stuck:/,'')));if(stk.size){out.d=out.d.filter(d=>!stk.has(d.id));out.q=out.q.filter(q=>!stk.has(q.id))}}
    // A(11) (Dec 15): one cause = one decision, with what's stuck behind it listed under it (beyond late milestones)
    {const byId=new Map(out.d.map(d=>[d.id,d]));const kid=(d,tx)=>{d.kids=d.kids||[];if(!d.kids.includes(tx))d.kids.push(tx)};const gone=new Set();
      // a one-of-a-kind Need that also isn't in hand: one item
      out.q=out.q.filter(q=>{const m=/^nd:(.+)$/.exec(q.id);if(m&&byId.has('one:'+m[1])){kid(byId.get('one:'+m[1]),[q.t,q.f].filter(Boolean).join(' · '));return false}return true});
      out.d.forEach(d=>{const m=/^nd:(.+)$/.exec(d.id);if(m&&byId.has('one:'+m[1])){kid(byId.get('one:'+m[1]),d.t);gone.add(d.id)}});
      // permits waiting on the same unlocked place: one decision, about the place
      const P=safe(()=>GroveClear.permits(),[])||[];const pOf=id=>P.find(z=>'permit:'+z.id===id);const grp={};
      out.d.filter(d=>/^permit:/.test(d.id)).forEach(d=>{const p=pOf(d.id);if(!p)return;const k=(p.locs||[]).filter(l=>(LOCS_()[l]||{}).stage&&(LOCS_()[l]||{}).stage!=='Locked').sort().join('|');if(k)(grp[k]=grp[k]||[]).push(d)});
      Object.values(grp).forEach(L=>{if(L.length<2)return;L.sort((p2,q2)=>(p2.by||0)-(q2.by||0));L.slice(1).forEach(d=>{kid(L[0],d.t);gone.add(d.id)})});
      // a Stuck place takes the permits that wait on it
      out.d.filter(d=>/^stuck:loc:/.test(d.id)).forEach(st=>{const lk=st.id.slice(10);out.d.forEach(d=>{const p=/^permit:/.test(d.id)?pOf(d.id):null;if(p&&(p.locs||[]).includes(lk)){kid(st,d.t);gone.add(d.id)}});
        out.q=out.q.filter(q=>{const p=/^permit:/.test(q.id)?pOf(q.id):null;if(p&&(p.locs||[]).includes(lk)){kid(st,[q.t,q.f].filter(Boolean).join(' · '));return false}return true})});
      out.d=out.d.filter(d=>!gone.has(d.id))}
    const seenNew={};
    const C0={o,s,F,now};
    for(const d of out.d){yield;d.els=[...new Set(d.els||[])].filter(id=>elOf(o,id));d.opts.forEach(x=>{x.rows=x.rows||[]});
      try{engDecision(C0,d)}catch(x){if(window.console)console.warn('Squeeze engine',d.id,x);d.opts.forEach((y,i)=>{y.L='ABCDEFGH'[i];y.fit=y.fit||[];y.sum=y.sum||fitSum([]);y.T=y.T||[];y.mlL=y.mlL||[];optKey(y)})}
      if(d.rec&&!d.opts.find(x=>x.L===d.rec))d.rec=d.opts[0]?d.opts[0].L:'';
      d.els=[...new Set(d.els||[])].filter(id=>elOf(o,id));d.own=ownerOf(o,d);d.prot=protOf(o,d.els,d.scs);if(!d.prot.el.length)d.prot.el=d.els.slice().sort((p,q)=>(impOf(o,elOf(o,q))||0)-(impOf(o,elOf(o,p))||0)).slice(0,3);
      d.h=d.by==null?Infinity:(d.by-now)/36e5;const sn=s.seen[d.id];if(!sn)seenNew[d.id]=now;d.seen=sn||now;d.lead=d.by==null?0:Math.max(1,(d.by-d.seen)/36e5);
      d.st0=d.st||'';d.dec=s.dec[d.id]&&!s.dec[d.id].off?s.dec[d.id]:null;d.snz=s.snz[d.id]&&s.snz[d.id].until>now?s.snz[d.id]:null}
    yield;out.q.forEach(q=>{const st=s.qf[q.id]||{};q.own=st.o!=null?st.o:(q.o||'');q.done=!!st.d;if(!s.seen[q.id])seenNew[q.id]=now;
      if(!q.els){const m=/^(cast|one|nd|gear|permit|pwr|ret|sch|ms|trv|cards|drives|nov|cap):?(.*)$/.exec(q.id)||[];const k=m[1],v=m[2]||'';q.els=k==='cast'?o.el.filter(x=>String(x.ck)===v).map(x=>x.id):k==='one'||k==='nd'?elsFor(o,{nd:[v]}):k==='cards'||k==='drives'?elsMedia(o):k==='trv'?elsFor(o,{day:[v]}):k==='cap'?o.el.filter(x=>x.src==='lim:cap').map(x=>x.id):elsNamed(o,q.t)}q.els=(q.els||[]).filter(id=>elOf(o,id)).slice(0,2)});
    // HB57, HB58: a decision stays decided, and a fix stays ticked, only while what caused it is still there; if it comes back it's open again.
    // HB64: nothing is taken for gone until everything the catches read has loaded, and only by an owner, who sees all of it
    out.d.concat(out.q).forEach(z=>caught.add(z.id));const whole=sound&&!WOVR&&H().isOwner()&&sqIn();const gone=whole?{dec:Object.keys(s.dec).filter(k=>!caught.has(k)&&!s.dec[k].off),qf:Object.keys(s.qf).filter(k=>!caught.has(k)&&(s.qf[k]||{}).d),seen:Object.keys(s.seen).filter(k=>!caught.has(k))}:{dec:[],qf:[],seen:[]};
    if(canEdit()&&!WOVR&&(ON()&&(Object.keys(seenNew).length||gone.seen.length)||gone.dec.length||gone.qf.length)){clearTimeout(sqRun._t);sqRun._t=setTimeout(()=>{if(safe(()=>H().id,'')!==key||!canEdit())return;const z=srec();let ch=0;if(ON())for(const k in seenNew)if(!z.seen[k]){z.seen[k]=seenNew[k];ch=1}
      gone.dec.forEach(k=>{if(z.dec[k]&&z.dec[k].at===(s.dec[k]||{}).at){z.dec[k]=Object.assign({},z.dec[k],{off:now});ch=1}});gone.qf.forEach(k=>{if(z.qf[k]&&z.qf[k].d===s.qf[k].d){z.qf[k]=Object.assign({},z.qf[k]);delete z.qf[k].d;ch=1}});
      if(ON()||gone.dec.length)gone.seen.forEach(k=>{if(z.seen[k]){delete z.seen[k];ch=1}});if(ch)H().quiet(()=>sput(z))},600)}
    SQC={key,at:now,rev:rev0,snap:snap0,o,s,F,D:out.d,Q:out.q,now};return SQC}
  // everything the catches read is here: the budget's protected data, the budget's chart, the school's rule set and her own ticks
  const sqIn=()=>{const h=H();if(!h)return false;if(h.sensCan('money','v')&&!(h._sensIn||{}).money)return false;if(canMoney()&&!BBready()&&BBready._ld!==2)return false;if(isNYU()&&safe(()=>GroveSpecial.nyuVerified(),null)===null)return false;vfRules();return !!VFR};
  const sqD=id=>sqRun().D.find(d=>d.id===id);
  const sqOpen=C=>C.D.filter(d=>!d.dec&&!d.snz);
  const band=d=>d.h<12||sameDay(d.by,Date.now())||d.h<0?'Today':d.h<48?'Next 48 Hours':d.h<168?'This Week':'Later';
  // A(10) (Dec 15): a small thing on a shoot day ranks above its size (right after Hard stops)
  const onShoot=(C,ts)=>ts!=null&&isFinite(ts)&&C.F.dk.some(k=>C.F.dIso(k)===isoD(new Date(ts)));
  const rankKey=(C,d)=>{const fp=d.els.some(id=>['Fixed','Protect'].includes((elOf(C.o,id)||{}).tier));const st=(d.prot.sc||[]).reduce((a,n)=>a+scW(C.o,n),0)+(d.prot.el||[]).reduce((a,id)=>a+(impOf(C.o,elOf(C.o,id))||0),0);return [d.k==='gate'?0:1,onShoot(C,d.by)||onShoot(C,d.ev)?0:1,fp?0:1,d.h,-st]};
  // HB78: Quick Fixes in one order, on The Squeeze and on its Report: still to do first, then the ones on a shoot day, then by date
  const qSort=C=>C.Q.slice().sort((p,q)=>(p.done&&!SQT.qj[p.id]?1:0)-(q.done&&!SQT.qj[q.id]?1:0)||(onShoot(C,p.by)?0:1)-(onShoot(C,q.by)?0:1)||(p.by==null?9e15:p.by)-(q.by==null?9e15:q.by));
  const cmpD=C=>(a,b)=>{const x=rankKey(C,a),y=rankKey(C,b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]-y[i];return 0};

  const SQFAN='<g transform="translate(9 4) scale(.82)"><path d="M34.7 68.5L-2.6 45.1A62 62 0 0 1 11.8 29.1L38.9 63.8A18 18 0 0 0 34.7 68.5Z" fill="#151515"/><circle cx="4.1" cy="43.4" r="1.4" fill="#f3e7d2"/><circle cx="7.3" cy="39.5" r="1.4" fill="#f3e7d2"/><circle cx="10.8" cy="35.9" r="1.4" fill="#f3e7d2"/><path d="M28.7 63.1L7.3 48.3L16.0 38.7L33.0 58.3Z" fill="#2a2a2a"/><path d="M39.9 63.1L15.3 26.6A62 62 0 0 1 35.0 17.8L45.6 60.5A18 18 0 0 0 39.9 63.1Z" fill="#151515"/><circle cx="22.1" cy="27.7" r="1.4" fill="#f3e7d2"/><circle cx="26.6" cy="25.5" r="1.4" fill="#f3e7d2"/><circle cx="31.3" cy="23.6" r="1.4" fill="#f3e7d2"/><path d="M36.6 55.7L23.1 33.5L34.9 28.2L42.5 53.1Z" fill="#2a2a2a"/><path d="M46.9 60.3L39.2 16.9A62 62 0 0 1 60.8 16.9L53.1 60.3A18 18 0 0 0 46.9 60.3Z" fill="#c4580f"/><circle cx="45.0" cy="20.7" r="1.4" fill="#f3e7d2"/><circle cx="50.0" cy="20.5" r="1.4" fill="#f3e7d2"/><circle cx="55.0" cy="20.7" r="1.4" fill="#f3e7d2"/><path d="M46.8 52.2L43.5 26.4L56.5 26.4L53.2 52.2Z" fill="#e9823a"/><path d="M54.4 60.5L65.0 17.8A62 62 0 0 1 84.7 26.6L60.1 63.1A18 18 0 0 0 54.4 60.5Z" fill="#151515"/><circle cx="68.7" cy="23.6" r="1.4" fill="#f3e7d2"/><circle cx="73.4" cy="25.5" r="1.4" fill="#f3e7d2"/><circle cx="77.9" cy="27.7" r="1.4" fill="#f3e7d2"/><path d="M57.5 53.1L65.1 28.2L76.9 33.5L63.4 55.7Z" fill="#2a2a2a"/><path d="M61.1 63.8L88.2 29.1A62 62 0 0 1 102.6 45.1L65.3 68.5A18 18 0 0 0 61.1 63.8Z" fill="#151515"/><circle cx="89.2" cy="35.9" r="1.4" fill="#f3e7d2"/><circle cx="92.7" cy="39.5" r="1.4" fill="#f3e7d2"/><circle cx="95.9" cy="43.4" r="1.4" fill="#f3e7d2"/><path d="M67.0 58.3L84.0 38.7L92.7 48.3L71.3 63.1Z" fill="#2a2a2a"/><path d="M50 78m-14 0a14 14 0 0 1 28 0z" fill="#151515"/><path d="M56 12c3-6 11-7 15-4-3 6-11 7-15 4z" fill="#7d9a6a"/><clipPath id="gcfan"><path d="M34.7 68.5L-2.6 45.1A62 62 0 0 1 11.8 29.1L38.9 63.8A18 18 0 0 0 34.7 68.5Z" fill="#151515"/><circle cx="4.1" cy="43.4" r="1.4" fill="#f3e7d2"/><circle cx="7.3" cy="39.5" r="1.4" fill="#f3e7d2"/><circle cx="10.8" cy="35.9" r="1.4" fill="#f3e7d2"/><path d="M28.7 63.1L7.3 48.3L16.0 38.7L33.0 58.3Z" fill="#2a2a2a"/><path d="M39.9 63.1L15.3 26.6A62 62 0 0 1 35.0 17.8L45.6 60.5A18 18 0 0 0 39.9 63.1Z" fill="#151515"/><circle cx="22.1" cy="27.7" r="1.4" fill="#f3e7d2"/><circle cx="26.6" cy="25.5" r="1.4" fill="#f3e7d2"/><circle cx="31.3" cy="23.6" r="1.4" fill="#f3e7d2"/><path d="M36.6 55.7L23.1 33.5L34.9 28.2L42.5 53.1Z" fill="#2a2a2a"/><path d="M46.9 60.3L39.2 16.9A62 62 0 0 1 60.8 16.9L53.1 60.3A18 18 0 0 0 46.9 60.3Z" fill="#c4580f"/><circle cx="45.0" cy="20.7" r="1.4" fill="#f3e7d2"/><circle cx="50.0" cy="20.5" r="1.4" fill="#f3e7d2"/><circle cx="55.0" cy="20.7" r="1.4" fill="#f3e7d2"/><path d="M46.8 52.2L43.5 26.4L56.5 26.4L53.2 52.2Z" fill="#e9823a"/><path d="M54.4 60.5L65.0 17.8A62 62 0 0 1 84.7 26.6L60.1 63.1A18 18 0 0 0 54.4 60.5Z" fill="#151515"/><circle cx="68.7" cy="23.6" r="1.4" fill="#f3e7d2"/><circle cx="73.4" cy="25.5" r="1.4" fill="#f3e7d2"/><circle cx="77.9" cy="27.7" r="1.4" fill="#f3e7d2"/><path d="M57.5 53.1L65.1 28.2L76.9 33.5L63.4 55.7Z" fill="#2a2a2a"/><path d="M61.1 63.8L88.2 29.1A62 62 0 0 1 102.6 45.1L65.3 68.5A18 18 0 0 0 61.1 63.8Z" fill="#151515"/><circle cx="89.2" cy="35.9" r="1.4" fill="#f3e7d2"/><circle cx="92.7" cy="39.5" r="1.4" fill="#f3e7d2"/><circle cx="95.9" cy="43.4" r="1.4" fill="#f3e7d2"/><path d="M67.0 58.3L84.0 38.7L92.7 48.3L71.3 63.1Z" fill="#2a2a2a"/><path d="M50 78m-14 0a14 14 0 0 1 28 0z" fill="#f3e7d2"  stroke-width="2"/><path d="M56 12c3-6 11-7 15-4-3 6-11 7-15 4z" fill="#7d9a6a"/></clipPath><g clip-path="url(#gcfan)"><g fill="#f3e7d2" opacity=".5"><circle cx="86.5" cy="74.7" r="0.27"/><circle cx="16.8" cy="67.6" r="0.47"/><circle cx="63.6" cy="34.4" r="0.43"/><circle cx="58.5" cy="51.6" r="0.30"/><circle cx="44.5" cy="39.8" r="0.47"/><circle cx="89.6" cy="74.8" r="0.41"/><circle cx="45.6" cy="31.9" r="0.26"/><circle cx="12.2" cy="44.3" r="0.35"/><circle cx="40.4" cy="71.2" r="0.41"/><circle cx="54.8" cy="29.9" r="0.26"/><circle cx="36.0" cy="23.6" r="0.40"/><circle cx="89.9" cy="57.5" r="0.30"/><circle cx="81.5" cy="65.2" r="0.47"/><circle cx="82.5" cy="63.1" r="0.49"/><circle cx="38.3" cy="76.8" r="0.54"/><circle cx="22.9" cy="62.5" r="0.46"/><circle cx="46.9" cy="48.4" r="0.40"/><circle cx="84.0" cy="46.6" r="0.50"/><circle cx="38.3" cy="70.6" r="0.52"/><circle cx="46.9" cy="50.8" r="0.53"/><circle cx="67.9" cy="45.7" r="0.32"/><circle cx="36.0" cy="59.1" r="0.30"/><circle cx="82.6" cy="31.9" r="0.52"/><circle cx="34.8" cy="75.3" r="0.46"/><circle cx="50.3" cy="47.6" r="0.45"/><circle cx="57.0" cy="34.6" r="0.31"/><circle cx="51.0" cy="73.9" r="0.44"/><circle cx="16.0" cy="66.7" r="0.47"/><circle cx="82.6" cy="27.1" r="0.47"/><circle cx="14.7" cy="56.1" r="0.33"/><circle cx="28.1" cy="70.2" r="0.28"/><circle cx="51.8" cy="68.8" r="0.32"/><circle cx="26.8" cy="70.5" r="0.38"/><circle cx="67.4" cy="17.0" r="0.36"/><circle cx="23.8" cy="57.4" r="0.27"/><circle cx="86.4" cy="16.6" r="0.47"/><circle cx="11.7" cy="31.1" r="0.49"/><circle cx="22.6" cy="26.6" r="0.46"/><circle cx="40.8" cy="17.7" r="0.55"/><circle cx="22.1" cy="17.3" r="0.35"/><circle cx="59.2" cy="61.8" r="0.28"/><circle cx="37.0" cy="16.9" r="0.38"/><circle cx="71.3" cy="61.6" r="0.52"/><circle cx="70.5" cy="69.3" r="0.46"/><circle cx="47.8" cy="29.2" r="0.45"/><circle cx="35.3" cy="21.4" r="0.38"/><circle cx="80.0" cy="23.0" r="0.43"/><circle cx="41.4" cy="47.4" r="0.29"/><circle cx="86.8" cy="31.3" r="0.43"/><circle cx="43.6" cy="16.1" r="0.42"/><circle cx="21.2" cy="18.6" r="0.26"/><circle cx="22.9" cy="21.0" r="0.44"/><circle cx="50.7" cy="77.0" r="0.53"/><circle cx="89.6" cy="29.6" r="0.38"/><circle cx="30.1" cy="52.2" r="0.44"/><circle cx="74.0" cy="59.7" r="0.33"/><circle cx="43.8" cy="48.1" r="0.25"/><circle cx="12.8" cy="40.7" r="0.28"/><circle cx="67.9" cy="30.2" r="0.28"/><circle cx="24.5" cy="29.6" r="0.32"/><circle cx="51.7" cy="44.3" r="0.34"/><circle cx="61.3" cy="28.4" r="0.52"/><circle cx="87.0" cy="60.9" r="0.38"/><circle cx="50.9" cy="51.6" r="0.27"/><circle cx="43.4" cy="48.1" r="0.30"/><circle cx="17.5" cy="65.6" r="0.36"/><circle cx="51.5" cy="73.1" r="0.43"/><circle cx="33.2" cy="77.0" r="0.36"/><circle cx="11.5" cy="58.2" r="0.28"/><circle cx="34.5" cy="68.0" r="0.45"/></g></g></g>';

  // ---------- The Squeeze · page state and small pieces
  let SQT={ad:null,snz:{},ci:{},cir:{},tx:{},qj:{}};const dft=(k,id,v)=>SQT.tx[k+':'+id]!=null?SQT.tx[k+':'+id]:v;
  function sq(){const u=ui();if(!u.sq)u.sq={};const s=u.sq;s.p=s.p||{d:null,s:null,l:null};s.ptab=s.ptab||{d:'decide',s:'decide',l:'decide'};s.sel=s.sel||{};s.cv=s.cv||{};s.full=s.full||{};s.col=s.col||{};s.lop=s.lop||{};s.lf=s.lf||'All';s.lq=s.lq||'';if(s.tab!=='s')s.tab='d';return s}
  const scrKey=()=>page==='Decision Log'?'l':sq().tab==='s'?'s':'d';
  const AV=(k,p)=>{const me=k==='you'||isMe(p);const nm=me?meN():p;return `<span class="zav zav-${me&&k!=='their'?'you':k}" title="${e(nm||'')}" aria-hidden="true">${e(ini(nm))}</span>`};
  const zpips=w=>w?`<span class="zp" title="${WTN[w]} · ${e((WM[w]||[])[1]||'')}">${[1,2,3,4,5].map(i=>`<i${i<=w?' class="f"':''}></i>`).join('')}</span>`:'';
  const tierK=t=>t==='Gives first'?'Gives':t||'und';
  const tmark=t=>`<span class="zk zk-${tierK(t)}"><i></i>${e(t||'To place')}</span>`;
  const tico=t=>`<span class="zk zk-${tierK(t)}" title="${e(t||'To place')}"><i></i></span>`;
  const impN=n=>n?(IM[n]||[])[0]||'':'';
  const ownLine=w=>w.k==='you'?`${AV('you')}You decide`:w.k==='joint'?`${AV('joint',w.p)}Check with ${e(w.p)}`:`${AV('their',w.p)}${e(w.p)} decides`;
  const kname=k=>k==='knot'?'Trade-off':k==='gate'?'Hard stop':'Quick fix';
  const tk=k=>`<span class="ztk ${k}">${kname(k)}</span>`;
  let FANN=0;const fan=cls=>{const id='gcfan'+(++FANN);return `<svg class="${cls}" aria-hidden="true" viewBox="0 0 100 100">${SQFAN.replace(/gcfan/g,id)}</svg>`};
  const byS=d=>d.by==null?'':d.noTime?dLong(d.by):sameDay(d.by,Date.now())?`Today · ${clk(d.by)}`:`${dLong(d.by)} · ${clk(d.by)}`;
  const cdn=d=>d.by==null?'<span class="zcd">No date</span>':d.h<0?`<span class="zcd late">Passed · ${e(byS(d))}</span>`:band(d)==='Today'?`<span class="zcd now">${e(d.noTime?'Today':'Today · '+clk(d.by))}</span>`:d.h<48?`<span class="zcd">by ${e(d.noTime?dWk(d.by):clk(d.by)+' '+dWk(d.by))}</span>`:`<span class="zcd">${Math.round(d.h/24)} days</span>`;
  const leftS=d=>d.by==null?'':d.h<0?'Passed':d.h<48?Math.max(0,Math.round(d.h))+' hr left':Math.round(d.h/24)+' days left';
  const optOf=(d,L)=>d.opts.find(x=>x.L===L)||d.opts[0];
  const selOf=d=>{const u=sq();const want=d.dec?d.dec.L:u.sel[d.id];const ok=L=>L&&d.opts.find(x=>x.L===L&&(!x.gone||d.dec));return ok(want)?want:ok(d.rec)?d.rec:(d.opts.find(x=>!x.gone)||d.opts[0]||{}).L||''};
  const posOf=(C,d)=>Object.assign({v:'',n:'',ent:true},C.s.pos[d.id]||{});
  const elChip=(C,id)=>{const x=elOf(C.o,id);if(!x)return '';const im=impOf(C.o,x);return `<button type="button" class="zel" data-a="ref" data-id="${e(id)}" title="Open its Reference">${tico(x.tier)}${e(x.n)}${im?`<span class="im">${impN(im)}</span>`:''}</button>`};
  const scChip=(C,n)=>`<span class="zsc">Sc ${e(n)} ${zpips(scW(C.o,n))}</span>`;
  const scTop=(C,d)=>{const L=(d.prot.sc||[]).slice().sort((a,b)=>scW(C.o,b)-scW(C.o,a)||parseFloat(a)-parseFloat(b));return L.slice(0,3).map(n=>scChip(C,n)).join('')+(L.length>3?`<button type="button" class="zlnk" data-a="more" data-id="${e(d.id)}">+${L.length-3} more ›</button>`:'')};

  // ---------- reserves
  // The contingency floor is CALCULATED, never typed (her yes, Dec 14, 11:41 AM): contingency % (Budget Setup) × the part of
  // the estimate not yet spent (Expenses ledger), account by account. A High she typed in Ranges & Risk raises an unspent
  // account's share to High − estimate, never lowers it. Free = contingency − floor − set aside for Possible risks.
  function floorOf(X){const A=safe(()=>GroveBBX.actual(),{})||{};const pct=(+X.contPct||0)/100;const rng=safe(()=>GroveBB.BB().rng,{})||{};let f=0;
    for(const a in X.acc){const t=(X.acc[a]||{}).t||0;const sp=+A[a]||+A[kCode(a)]||0;const un=Math.max(0,t-sp);if(!un)continue;const hi=(rng[a]||{}).hi;f+=Math.max(pct*un,!sp&&hi!=null&&hi!==''?(+hi||0)-t:0)}
    return Math.round(f)}
  // why the floor may be out of date (unrecorded spending keeps it high)
  function floorStale(C){const F=C.F,td=F.td;const out=[];const E=safe(()=>GroveBBX.entries(),[])||[];
    const past=F.dk.filter(d=>F.dIso(d)&&F.dIso(d)<td);const dl=past[past.length-1];
    if(dl){const iso=F.dIso(dl),t0=isoTs(iso,0);if(!E.some(r=>(r.dt&&r.dt>=iso)||(+r.at||0)>=t0))out.push(`${dayName(dl)} has passed with no expense entered since`)}
    const nb=safe(()=>GroveNeeds.unposted().length,0);if(nb)out.push(`${plural(nb,'purchase')} not in Expenses yet`);
    const vp=(safe(()=>GroveBBX.X().vp,[])||[]).filter(v=>!v.paid&&v.due&&v.due<td).length;if(vp)out.push(`${plural(vp,'payment')} past due and not marked paid`);
    return out}
  // A(16) (Dec 15): Held stops being only a label. Likely = Base goes into Budget & Books now as an Allow line in its account;
  // Possible = High goes on the Cost Report's contingency log, held; Unlikely = watched, nothing held. Kept in step whenever a
  // risk's chance or numbers change (lines and log entries carry rk:<risk id>, so they are found again, changed or taken out).
  // HB65 (hers, Dec 27): one risk, one record: the budget's (bb.risks). Its chance, low, high, mitigation and ready plan are set here, in The Squeeze;
  // its name, account and amount in Budget & Books › Ranges & Risk. What was typed here before then (phs.rk) reads until the risk is next changed, then moves over
  const RKF=['lo','hi','m','p'];
  const rkRead=(s,r)=>{const o=Object.assign({},(s.rk||{})[r.id]);RKF.forEach(f=>{if(r[f]!==undefined)o[f]=r[f]});return o};
  const rkCan=()=>canEdit()&&safe(()=>GroveBB.canEdit()&&GroveBB.BB().kv===2,false);
  function rkWrite(id,fn){if(!rkCan())return false;const was=(srec().rk||{})[id];GroveBB.mutBB(b=>{b.risks=(b.risks||[]).map(r=>Object.assign({},r));let r=b.risks.find(z=>z.id===id);if(!r&&id==='auto-rain'){r={id:'k'+GroveBB.nid(),name:'Rain day · exteriors',acct:'SD',ch:'MED',auto:'rain'};b.risks.unshift(r)}if(!r)return false;
      if(was)RKF.forEach(f=>{if(r[f]===undefined&&was[f]!==undefined)r[f]=was[f]});fn(r)},1);if(was)H().quiet(()=>smut(z=>{delete z.rk[id]},1));return true}
  function rkSync(){if(!canEdit()||!canMoney()||!BBready()||!safe(()=>GroveBB.canEdit(),false))return;const R=safe(()=>GroveBBAn.risks(),[])||[];const s=srec();const h=H();
    const L=safe(()=>GroveBB.LN(),null);if(!L)return;const Ch=safe(()=>GroveBB.chart(),{})||{};const acctOf=a=>{a=String(a||'');if(L.A[a])return a;if(Ch[a]&&Ch[a].acc)return Object.keys(Ch[a].acc)[0]||null;for(const k in Ch)if((Ch[k].acc||{})[a])return a;return null};
    const want={};R.forEach(r=>{if(r.ch!=='HIGH')return;const base=r.calc!=null?+r.calc:+r.amt;const a=acctOf(r.acct);if(!(base>0)||!a)return;want[r.id]={a,base:Math.round(base*100)/100,n:r.name||'A risk'}});
    const cur={};for(const a in L.A)(L.A[a]||[]).forEach(row=>{if(row&&row.rk)cur[row.rk]={a,row}});
    if(Object.keys(want).some(id=>!cur[id]||cur[id].a!==want[id].a||+cur[id].row.r!==want[id].base)||Object.keys(cur).some(id=>!want[id]))
      GroveBB.mutL(L2=>{for(const a in L2.A)L2.A[a]=(L2.A[a]||[]).filter(r=>!r||!r.rk||(want[r.rk]&&want[r.rk].a===a));for(const id in want){const w=want[id];const rows=L2.A[w.a]=L2.A[w.a]||[];const x=rows.find(r=>r&&r.rk===id);if(x){x.r=w.base;x.d=`Risk · ${w.n}`}else rows.push({id:'rk'+id,k:'line',d:`Risk · ${w.n}`,a:1,u:'Allow',x:1,r:w.base,rk:id})}},1);
    const hi={};R.forEach(r=>{if(r.ch!=='MED')return;const k=rkRead(s,r);const v=k.hi!=null&&k.hi!==''?+k.hi:(r.calc!=null?+r.calc:+r.amt);if(v>0)hi[r.id]={amt:Math.round(v*100)/100,n:r.name||'A risk',to:acctOf(r.acct)||''}});
    const c0=Object.assign({tc:{},draws:[],wrap:{}},clone(h.sens('bbc')||{}));const dr=(c0.draws||[]).filter(z=>z.rk);
    if(Object.keys(hi).some(id=>{const z=dr.find(y=>y.rk===id);return !z||+z.amt!==hi[id].amt})||dr.some(z=>!hi[z.rk])){c0.draws=(c0.draws||[]).filter(z=>!z.rk||hi[z.rk]);for(const id in hi){const z=c0.draws.find(y=>y.rk===id);if(z){z.amt=hi[id].amt;z.why=`Risk · ${hi[id].n} · High, held`}else c0.draws.push({id:'rk'+id,dt:today(),to:hi[id].to,why:`Risk · ${hi[id].n} · High, held`,amt:hi[id].amt,hold:true,rk:id})}h.sensPut('bbc','money',c0)}}
  let rkT=0;const rkSoon=()=>{clearTimeout(rkT);rkT=setTimeout(()=>{const ae=document.activeElement;if(ae&&ae.closest&&ae.closest('.zrisk')){rkSoon();return}safe(()=>rkSync())},700)};// waits while she's still typing in Risks
  const contOf=C=>{if(C._ct!==undefined)return C._ct;if(!BBready())return C._ct=null;const X=safe(()=>GroveBB.calc(),null);if(!X)return C._ct=null;const R=safe(()=>GroveBBAn.risks(),[])||[];const inB=new Set();safe(()=>{const L=GroveBB.LN();for(const ac in L.A)(L.A[ac]||[]).forEach(row=>{if(row&&row.rk)inB.add(row.rk)})});
    // P18 (Dec 21): a Likely (HIGH) risk is held in the budget as an Allow line; one that isn't there yet (no account, no base) is held here, so no risk drops out of the count
    const held=Math.round(R.filter(r=>r.ch==='MED').reduce((a,r)=>{const k=rkRead(C.s,r);const hi=k.hi!=null&&k.hi!==''?+k.hi:(r.calc||0);return a+(+hi||0)},0)+R.filter(r=>r.ch==='HIGH'&&!inB.has(r.id)).reduce((a,r)=>{const k=rkRead(C.s,r);const v=r.calc!=null?+r.calc:+r.amt;const hi=k.hi!=null&&k.hi!==''?+k.hi:0;return a+(+(v>0?v:hi)||0)},0));
    // BD31 (Arsh Dhillon, Dec 24): Free Contingency is the Cost Report's own number. Left After Risks = that, less the floor and the
    // risks not already among its holds; a decision spends only what's left
    const K=safe(()=>GroveBBCost.free(),null)||{all:X.cont||0,used:0,held:0,free:X.cont||0};const inD=safe(()=>(GroveBBCost.C().draws||[]).filter(z=>z.hold&&z.rk).reduce((a,z)=>a+(+z.amt||0),0),0);
    const tot=Math.round(K.all),free=Math.max(0,Math.round(K.free*100)/100);const floor=Math.min(free,floorOf(X));const hd=Math.min(Math.round(free-floor),Math.max(0,Math.round(held-inD)));
    return C._ct={tot,floor,held:hd,out:Math.max(0,Math.round(tot-free)),free,left:Math.max(0,Math.floor(free-floor-hd)),stale:tot>0?floorStale(C):[]}};
  const slackOf=C=>C.F.dk.filter(d=>dayScs(d).length).map(d=>[d,C.F.dLen(d)]).filter(r=>r[1]!=null).map(([d,L])=>[d,maxDay()-L]);
  const bksOf=C=>C.o.el.filter(x=>x.tier==='Protect'||essN(x)>0).map(x=>[x,(x.pb||{}).k==='none'?'ac':(x.pb||{}).k?'c':'g']);
  function rsvHTML(C){const ct=contOf(C),S=slackOf(C),bks=bksOf(C);if(!ct&&!S.length&&!bks.length)return '';const bw=x=>Math.max(1,impOf(C.o,x)||0);let h='';
    if(ct&&ct.tot>0)h+=`<div class="zrv${ct.left&&!ct.stale.length?'':' a'}"><div class="zrvh"><span class="zln L-bud">Free Contingency</span><b>${money(ct.free)}</b></div><div class="zrvh"><span>Left After Risks</span><b>${sqMoney(ct.left)}</b></div><div class="zrvb"><i style="width:${ct.left/ct.tot*100}%;background:var(--bud)"></i><i class="held" style="width:${ct.held/ct.tot*100}%"></i><i class="flr" style="width:${ct.floor/ct.tot*100}%"></i></div><div class="zrvk"><span><i style="background:var(--bud)"></i>${sqMoney(ct.left)} left</span><span><i class="held"></i>${sqMoney(ct.held)} set aside for possible risks</span><span><i class="flr"></i>${sqMoney(ct.floor)} floor for what isn’t spent yet</span></div><div class="zrvx"><span>Out of ${sqMoney(ct.tot)} in total</span></div>${ct.stale.length?`<div class="zstale"><b>Floor may be high:</b> ${e(ct.stale.join(' · '))} <button type="button" class="zlnk" data-a="goexp">Open Expenses ›</button></div>`:''}</div>`;
    if(S.length){const over=S.filter(s=>s[1]<0);const MX=maxDay(),P=x=>Math.max(0,Math.min(100,(x-MX+240)/360*100));h+=`<div class="zrv${over.length?' r':S.some(s=>s[1]<30)?' a':''}"><div class="zrvh"><span class="zln L-sch">Schedule Slack</span><b>${over.length?over.map(s=>dayName(s[0])).join(', ')+' over '+hmS(MX):'Every day fits'}</b></div><div class="zsl">${S.map(([d,m])=>{const L=MX-m,c=m<0?' r':m<30?' a':'';return `<span>${e(dayName(d))}</span><span class="tr${c}" title="${e(dayName(d))} runs ${hmS(L)}"><i style="width:${m<0?P(MX):P(L)}%"></i>${m<0?`<em style="left:${P(MX)}%;width:${P(L)-P(MX)}%"></em>`:''}<b></b></span><span class="v${c}">${m<0?'over '+hmS(-m):hmS(m)+' left'}</span>`}).join('')}<span class="ax"><span style="left:0;transform:none">${hmS(MX-240)}</span><span style="left:33.33%">${hmS(MX-120)}</span><span style="left:66.67%">${hmS(MX)} limit</span><span style="left:100%;transform:translateX(-100%)">${hmS(MX+120)}</span></span></div></div>`}
    if(bks.length){const wt=bks.reduce((a,b)=>a+bw(b[0]),0)||1;const gl=bks.filter(b=>b[1]==='g').sort((a,b)=>bw(b[0])-bw(a[0]));const cov=bks.filter(b=>b[1]==='c').length,acc=bks.filter(b=>b[1]==='ac').length;const pct=Math.round(bks.filter(b=>b[1]==='c').reduce((a,b)=>a+bw(b[0]),0)/wt*100);
      h+=`<div class="zrv${gl.length?' a':''}" data-a="gaps" role="button" tabindex="0"><div class="zrvh"><span class="zln L-story">Backup Coverage</span><b>${gl.length?plural(gl.length,'gap'):'Covered'}</b></div><div class="zcbar" role="img" aria-label="${pct}% of what you protect has a Plan B">${['c','ac','g'].map(s=>{const w=bks.filter(b=>b[1]===s).reduce((a,b)=>a+bw(b[0]),0);return w?`<i class="${s}" style="width:${w/wt*100}%"></i>`:''}).join('')}</div><div class="zrvx"><span>${pct}% of what you protect, by importance, has a Plan B</span></div>${gl.length?`<div class="zgl">${gl.slice(0,3).map(([x])=>`<div class="zgr">${elChip(C,x.id)}<span>no Plan B</span></div>`).join('')}${gl.length>3?`<span class="zrvx">+${gl.length-3} more</span>`:''}</div>`:''}<div class="zrvx"><span>${cov} with a Plan B · ${acc} accepted without</span><span class="zlnk">See the gaps ›</span></div></div>`}
    if(!h)return '';const flags=(h.match(/class="zrv (a|r)"/g)||[]).length;return window.innerWidth<=700?det('rsv','Reserves',flags||'',`<div class="zrsv">${h}</div>`,false):`<div class="zrsv">${h}</div>`}

  // ---------- horizon + cards
  function hzHTML(C,near){const t0=D0(C.F.td).getTime();const X=ts=>Math.max(0,Math.min(7,(ts-t0)/864e5))/7*100;const DY=[0,1,2,3,4,5,6].map(i=>{const ts=t0+i*864e5;const iso=isoD(new Date(ts));const d=C.F.dk.find(k=>C.F.dIso(k)===iso);return [`${dWk(ts)} ${new Date(ts).getDate()}${d?' · D'+dayNum(d):''}`,d?1:0]});const n=X(C.now);
    const row=d=>{const x=X(d.by),ev=d.ev!=null?X(d.ev):x;return `<button type="button" class="zhz-r${isOpenD('d',d.id)?' sel':''}" data-a="open" data-id="${e(d.id)}"><span class="zhz-n">${AV(d.own.k,d.own.p)}<span>${e(d.t)}</span></span><span class="zhz-g"><span class="cols">${DY.map(([,s])=>`<i class="${s?'sd':''}"></i>`).join('')}</span><span class="zhz-now" style="left:${n}%"></span><span class="zfuse${d.k==='gate'?' gate':''}" style="left:${Math.min(n,x)}%;width:${Math.max(0,x-n)}%"></span>${ev>x+2?`<span class="ztail" style="left:${x+1}%;width:${ev-x-1}%"><b></b></span>`:''}${d.evl&&x<70?`<span class="zhz-lab" style="left:${Math.max(x,ev)+2}%">${e(d.evl)}</span>`:''}${(d.ex||[]).map(x2=>`<span class="zxt" style="left:${X(x2.ts)}%" title="${e(x2.o)} ${x2.gone?'closed':'closes'} ${e(dLong(x2.ts))} · ${e(x2.w||'')}"><span class="zxo${x2.gone?' gone':''}">${e(x2.o)}</span></span>`).join('')}</span></button>`};
    return `<div class="zhz"><div class="zhz-h"><span style="padding:6px 12px">Decide by → what it protects</span><span class="zhz-d">${DY.map(([d,s])=>`<span class="${s?'sd':''}">${e(d)}</span>`).join('')}</span></div>${near.length?near.slice().sort((a,b)=>a.h-b.h).map(row).join(''):'<div class="zhz-r"><span class="zhz-n">Nothing open this week</span><span></span></div>'}</div>`}
  const isOpenD=(s,id)=>{const p=sq().p[s];return !!(p&&p.length&&p[0].k==='dec'&&p[0].id===id)};
  const ownChip=(C,d)=>{const w=d.own;const fx=w.from&&elOf(C.o,w.from);return `<span class="zow">${ownLine(w)}</span>${fx?`<span class="zcw" title="From the Brief: ${e(fx.n)}">from ${e(fx.n)}</span>`:d.ask&&d.ask.length&&w.k==='you'?`<span class="zcw">ask ${e(d.ask.map(first).join(' and '))}</span>`:''}`};
  const statusOf=(C,d)=>{const w=d.own,p=posOf(C,d);if(w.k!=='you'&&!p.v){const x=optOf(d,selOf(d));if(!(x&&x.kind==='agreed'))return `<span class="zst">Waiting on ${e(first(w.p))}</span>`}return d.st0?`<span class="zst">${e(d.st0)}</span>`:''};
  const wakes=d=>{const now=Date.now();const t0=D0(today()).getTime();const W=[['In 2 hours',now+2*36e5],['Tomorrow morning',t0+864e5+9*36e5],['In 3 days',t0+3*864e5+9*36e5],['Next week',t0+7*864e5+9*36e5]];return W.map(([a,ts])=>[a,`${sameDay(ts,now)?clk(ts)+' today':dLong(ts)+' · '+clk(ts)}`,ts,d.by!=null&&ts>=d.by])};
  function snzForm(d,ctx){const st=SQT.snz[d.id]||{};return `<div class="zsnz" data-zsnz="${e(d.id)}"><b>Snooze until</b><div class="zwk">${wakes(d).map(([a,b,ts,off],i)=>`<label class="${off?'off':''}"><input type="radio" name="zwk-${ctx}-${e(d.id)}" value="${i}" data-a="snzw" data-id="${e(d.id)}"${off?' disabled':''}${st.w===i&&!off?' checked':''}><span><b>${a}</b> ${e(b)}</span></label>`).join('')}</div><input class="zfin" type="text" data-a="snzr" data-id="${e(d.id)}" placeholder="Why you’re waiting (required)" aria-label="Why you’re waiting ${ctx}" value="${e(st.r||'')}"><div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="zb bk" data-a="snzgo" data-id="${e(d.id)}"${st.w!=null&&T(st.r)?'':' disabled'}>Snooze</button><button type="button" class="zb" data-a="snzx">Cancel</button></div></div>`}
  function cardHTML(C,d,ed){const u=sq();const r=optOf(d,d.rec);return `<div class="zdc ${d.k}${band(d)==='Today'?' today':''}${isOpenD('d',d.id)?' sel':''}" data-a="open" data-id="${e(d.id)}" role="button" tabindex="0"><div class="u"></div><div class="in"><div class="t">${tk(d.k)}<h3>${e(d.t)}</h3>${statusOf(C,d)}</div>
      ${d.ciq?`<div class="zciq">Check-In · ${e(d.ciq)}</div>`:''}<div class="zmeta">${ownChip(C,d)}<span>Decide ${cdn(d)}</span>${ed?`<button type="button" class="zb zsnzb" data-a="sz" data-id="${e(d.id)}">Snooze</button>`:''}</div>
      ${d.by!=null&&d.h>=0?`<div class="zfb"><span><i style="width:${Math.max(0,Math.min(100,d.h/d.lead*100))}%"></i></span>${leftS(d)}</div>`:''}
      ${d.prot.el.length||d.prot.sc.length||d.rule?`<div class="zprot"><b>Protects</b>${d.prot.el.map(id=>elChip(C,id)).join('')}${scTop(C,d)}${d.rule?`<span class="ztk gate" style="margin-left:4px">${e(d.rule)}</span>`:''}</div>`:''}
      <div class="zlns">${d.lanes.map(l=>`<span class="zln ${LANE[l][1]}">${LANE[l][0]}</span>`).join('')}</div>
      ${d.ex&&d.ex.length?`<div class="zexl">${d.ex.map(x=>`<span class="zexc${x.gone?' gone':''}"><span class="zxo${x.gone?' gone':''}">${e(x.o)}</span>${x.gone?'closed':'closes'} ${e(dLong(x.ts))}</span>`).join('')}</div>`:''}
      ${d.kids&&d.kids.length?`<ul class="zkids">${d.kids.map(k=>`<li><span class="ztk">Quick fix</span>${e(k)}</li>`).join('')}</ul>`:''}
      ${r&&d.rec?`<div class="zrec"><span class="zrl">Recommended</span><span>${e(d.rec)} · ${e(r.t)}</span></div>`:''}${u.sz===d.id&&ed?snzForm(d,'c'):''}</div></div>`}
  const det=(k,title,n,body,defOpen)=>{const u=sq();const op=u.col[k]!=null?!!u.col[k]:!!defOpen;return `<details class="zcol" id="zc-${k}"${op?' open':''}><summary data-a="col" data-k="${k}" data-o="${op?1:0}">${title} <span class="c">${n}</span></summary>${op?body:''}</details>`};
  function sqDecideHTML(C,ed){const u=sq();const O=sqOpen(C).sort(cmpD(C)),near=O.filter(d=>band(d)!=='Later'),later=O.filter(d=>band(d)==='Later'),snz=C.D.filter(d=>d.snz&&!d.dec);const td=C.F.td;
    const done=Object.entries(C.s.dec).filter(([id,x])=>x&&isoD(new Date(x.at))===td&&!(x.off&&C.D.some(d=>d.id===id))).map(([id,x])=>[id,x,C.D.find(d=>d.id===id)]);
    const QA=qSort(C);const Q=u.qall?QA:QA.slice(0,5);const qleft=QA.filter(q=>!q.done&&q.own).length,qun=QA.filter(q=>!q.own&&!q.done).length;const ppl=[meN()].concat(crew().map(c=>c.n).filter(n=>!isMe(n)));
    const quick=QA.length?`<div class="zbx"><h4>Quick Fixes ${ed?`<button type="button" class="zb" data-a="doall"${qleft?'':' disabled'}>${qleft?'Do all '+qleft:'Done'}</button>`:''}</h4><div class="zbd">${Q.map(q=>`<div class="zqk${q.done?' done':''}${q.own?'':' noown'}"><input type="checkbox" data-a="qf" data-id="${e(q.id)}"${q.done?' checked':''}${q.own&&ed?'':' disabled'} aria-label="Done: ${e(q.t)}"><span><b>${e(q.t)}</b> ${e(q.f||'')}${(q.els||[]).map(id=>` <button type="button" class="zel" data-a="ref" data-id="${e(id)}">${e(elOf(C.o,id).n)}</button>`).join('')}<span class="zqo">${q.own?`<span class="zdep">→ ${e(q.own)}</span>${ed?` <button type="button" class="zlnk" data-a="qfch" data-id="${e(q.id)}">change</button>`:''}`:`<span class="znoo">No owner</span>${ed?` <select data-a="qfsel" data-id="${e(q.id)}" aria-label="Assign an owner: ${e(q.t)}"><option value="">Assign…</option>${ppl.map(p=>`<option>${e(p)}</option>`).join('')}</select>`:''}`}${q.go?` <button type="button" class="zlnk" data-a="gotool" data-t="${e(q.go[0])}" data-p="${e(q.go[1]||'')}"${q.go[2]?` data-it="${e(q.go[2])}"`:''}>Open ›</button>`:''}</span></span></div>`).join('')}${qun?`<p class="znt"><b>${qun} need${qun>1?'':'s'} an owner</b></p>`:''}${QA.length>5?`<button type="button" class="zb zqmore" data-a="qall">${u.qall?'Show fewer':'Show all '+QA.length}</button>`:''}</div></div>`:'';
    const RM=roomOf(C);const room=RM.length?`<div class="zbx"><h4>Room Found</h4><div class="zbd">${RM.map(r=>`<div class="zrm"><b>${e(r.t)}</b>${r.to?`<div class="to">→ ${r.to}</div>`:''}</div>`).join('')}</div></div>`:'';
    const check=ciBox(C,ed);
    const bands=['Today','Next 48 Hours','This Week'].map(b=>{const L=near.filter(d=>band(d)===b);return L.length?`<div class="zgrp">${b} <span class="c">${L.length}</span></div>`+L.map(d=>cardHTML(C,d,ed)).join(''):''}).join('');
    const rail=quick+room+check;
    return hzHTML(C,near)+`<div class="zdg${rail?'':' norail'}"><div id="zdlist">${u.adding&&ed?addForm(C):''}${bands||(O.length?'':'<p class="zempty">Nothing open.</p>')}
      ${later.length?det('later','Later',later.length,later.map(d=>cardHTML(C,d,ed)).join(''),false):''}
      ${snz.length?det('snz','Snoozed',snz.length,snz.map(d=>`<div class="zsnzi">${tk(d.k)}<b>${e(d.t)}</b><span>until ${e(dLong(d.snz.until))} · ${e(clk(d.snz.until))} · “${e(d.snz.r)}”</span>${ed?`<button type="button" class="zb" data-a="wake" data-id="${e(d.id)}">Wake now</button>`:''}</div>`).join(''),true):''}
      ${done.length?det('done','Decided Today',done.length,done.map(([id,x,d])=>`<div class="zsnzi"><span class="zdone">✓ ${e(d?d.t:x.q||'')}</span><span>${e(x.L)} · ${e(x.t||'')}</span>${d?`<button type="button" class="zb" data-a="open" data-id="${e(id)}">Open</button>`:''}</div>`).join(''),true):''}</div>
      ${rail?`<div class="zrail">${rail}</div>`:''}</div>`}
  function roomOf(C){const out=[];const up=slackOf(C).filter(([d,m])=>C.F.upcoming(d)&&m>=30).sort((a,b)=>b[1]-a[1])[0];
    if(up){const scs=dayScs(up[0]).filter(sc=>scW(C.o,sc)).sort((a,b)=>scW(C.o,b)-scW(C.o,a));out.push({t:`${dayName(up[0])} runs ${hmS(up[1])} under ${+(maxDay()/60).toFixed(2)} hours.`,to:scs.length?`<span class="zsc">Sc ${e(scs[0])} ${zpips(scW(C.o,scs[0]))} ${WTN[scW(C.o,scs[0])]}</span>`:''})}
    // A(15) (Dec 15): a person already called. An actor called on an upcoming day with room left on it, whose scene on another day could
    // join them there (one work day fewer). Where the Brief would spend it: the heaviest scene that day could take the time instead.
    {const E=C.F.E;const sl=new Map(slackOf(C).filter(([d])=>C.F.upcoming(d)).map(([d,m])=>[String(d),m]));const seen=new Set();
      C.F.dk.filter(d=>C.F.upcoming(d)&&(sl.get(String(d))||0)>=30).forEach(d=>{Object.keys((E.ct||{})[d]||{}).forEach(c=>{if(seen.has(c)||out.length>=4)return;const days=C.F.dk.filter(k=>((E.ct||{})[k]||{})[c]);if(days.length<2)return;
        const other=days.filter(k=>k!==d).map(k=>[k,dayScs(k).filter(sc=>((SCN()[sc]||{}).cast||[]).map(String).includes(String(c)))]).find(([k,L])=>L.length&&C.F.upcoming(k)&&L.reduce((s2,sc)=>s2+(C.F.scDur(k,sc)||0),0)<=(sl.get(String(d))||0));if(!other)return;seen.add(c);
        const nm=roleName(c);const act=T(((typeof CAST!=='undefined'&&CAST[c])||{}).actor);out.push({t:`${act||nm} is already called ${dayName(d)}, with ${hmS(sl.get(String(d)))} of room. ${other[1].map(s=>'Sc '+s).join(', ')} on ${dayName(other[0])} could join ${act?first(act):nm} there: one work day fewer.`,to:other[1].map(sc=>`<span class="zsc">Sc ${e(sc)} ${zpips(scW(C.o,sc))}</span>`).join(' ')})})})}
    if(BBready()){const cap=safe(()=>GroveBB.num(GroveBB.BB().setup.cap),null);const X=safe(()=>GroveBB.calc(),null);if(cap!=null&&X&&cap-X.total>=1){const g=bksOf(C).filter(b=>b[1]==='g').sort((a,b)=>(impOf(C.o,b[0])||0)-(impOf(C.o,a[0])||0))[0];out.push({t:`The estimate is ${sqMoney(cap-X.total)} under the cap.`,to:g?elChip(C,g[0].id)+' a Plan B':''})}}
    return out}

  // ---------- + Add a decision
  const ADH=[[9,'9:00 AM'],[12,'12:00 PM'],[15,'3:00 PM'],[18,'6:00 PM'],[21,'9:00 PM']];
  const adState=()=>SQT.ad||(SQT.ad={t:'',di:0,h:18,els:[],ow:'auto',l:[],o:['','']});
  function addForm(C){const A=adState();const w=ownerOf(C.o,{els:A.els,ow:A.ow});const t0=D0(today()).getTime();const days=[0,1,2,3,4,5,6,7,10,14].map(i=>[i,i===0?'Today':dLong(t0+i*864e5)]);const ppl=crew().map(c=>c.n).filter(n=>!isMe(n));const fx=w.from&&elOf(C.o,w.from);
    return `<div class="zadd" id="zaddf"><div class="hh"><h3>Add a Decision</h3><button type="button" class="zb" data-a="addx">Cancel</button></div>
      <label class="f"><b>The call</b><input type="text" data-a="adt" aria-label="The call" value="${e(A.t)}"></label>
      <div class="fr"><label class="f"><b>Decide by</b><select data-a="adday" aria-label="Decide by day">${days.map(([i,n])=>`<option value="${i}"${A.di===i?' selected':''}>${e(n)}</option>`).join('')}</select></label><label class="f"><b>Time</b><select data-a="adh" aria-label="Decide by time">${ADH.map(([h,n])=>`<option value="${h}"${A.h===h?' selected':''}>${n}</option>`).join('')}</select></label></div>
      ${C.o.el.length?`<div class="f"><b>What it touches in the Brief</b><div class="els">${C.o.el.map(x=>`<label class="${A.els.includes(x.id)?'on':''}"><input type="checkbox" data-a="adel" value="${e(x.id)}"${A.els.includes(x.id)?' checked':''}>${e(x.n)}</label>`).join('')}</div></div>`:''}
      <div class="ownp"><span class="zow">${ownLine(w)}</span>${A.ow==='auto'&&fx?`<span class="zcw">from ${e(fx.n)}</span>`:''}<select data-a="adow" aria-label="Who decides" style="margin-left:auto;width:auto"><option value="auto"${A.ow==='auto'?' selected':''}>From the Brief</option><option value="you"${A.ow==='you'?' selected':''}>You decide</option>${ppl.map(p=>`<option value="joint|${e(p)}"${A.ow==='joint|'+p?' selected':''}>Check with ${e(p)}</option>`).join('')}${ppl.map(p=>`<option value="their|${e(p)}"${A.ow==='their|'+p?' selected':''}>${e(p)} decides</option>`).join('')}</select></div>
      <div class="f"><b>Where it hits</b><div class="lnp">${Object.entries(LANE).map(([k,[n,c]])=>`<label><input type="checkbox" data-a="adl" value="${k}"${A.l.includes(k)?' checked':''}><span class="zln ${c}">${n}</span></label>`).join('')}</div></div>
      <div class="f"><b>Options</b><div class="ops">${A.o.map((v,i)=>`<input type="text" data-a="ado" data-i="${i}" placeholder="${'ABCD'[i]} ·" aria-label="Option ${'ABCD'[i]}" value="${e(v)}">`).join('')}</div><button type="button" class="zb" data-a="admore" style="margin-top:6px;align-self:flex-start"${A.o.length>=4?' disabled':''}>+ Option</button></div>
      <button type="button" class="zb bk" data-a="adgo"${T(A.t)&&A.o.some(v=>T(v))?'':' disabled'}>Add to The Squeeze</button></div>`}

  // ---------- the side panel (decisions, elements, status cells)
  const backLbl={d:'‹ The Squeeze',s:'‹ Status',l:'‹ Decision Log'};
  const head=(s,title,pre)=>`<div class="zph"><div style="flex:1;min-width:0"><button type="button" class="zbk" data-a="pclose">${backLbl[s]}</button>${pre||''}<h2>${title}</h2></div><button type="button" class="x" data-a="pclose" aria-label="Close">✕</button></div>`;
  function panelHTML(C,s){const u=sq();let st=u.p[s];if(!st||!st.length)return '';st=u.p[s]=st.filter(it=>it.k==='dec'?!!sqD(it.id):it.k==='el'?!!elOf(C.o,it.id):true);if(!st.length){u.p[s]=null;return ''}
    const it=st[st.length-1];const pv=st[st.length-2];const back=pv?`<button type="button" class="zback" data-a="pback">‹ Back to ${pv.k==='dec'?'the decision':pv.k==='cell'?e(cellTitle(C,pv.id)):'the element'}</button>`:'';
    return back+(it.k==='dec'?decPanel(C,s,sqD(it.id)):it.k==='el'?elRefPanel(C,s,elOf(C.o,it.id)):cellPanel(C,s,it.id))}
  function ownBlock(C,d,ed){const w=d.own,p=posOf(C,d),dn=d.dec;const els=d.els.map(id=>elOf(C.o,id)).filter(x=>x&&x.cw&&!isMe(x.cw));const sel=optOf(d,selOf(d));
    const src=w.k==='you'?(d.user?'':d.ask&&d.ask.length?`Ask ${e(d.ask.join(' and '))}`:''):d.ow&&d.ow!=='auto'?'':`From the Brief: ${els.map(x=>`<b>${e(x.n)}</b> (${x.their?'Their call':'Check with '+e(first(x.cw))})`).join(' · ')}`;
    let h=`<div class="zwho"><div class="l1"><span class="zow">${ownLine(w)}</span></div>${src?`<div class="src">${src}</div>`:''}`;
    const ag=d.opts.filter(x=>x.kind==='agreed'&&!x.gone);if(ag.length&&w.k!=='you')h+=`<div class="agr">${e(ag.map(x=>x.L).join(' and '))} ${ag.length>1?'are changes':'is a change'} agreed ahead, so you can settle ${ag.length>1?'them':'it'} yourself.</div>`;
    if(w.k!=='you'){const nm=first(w.p);const dis=dn||!ed?' disabled':'';
      h+=`<div class="zpos"><b>${e(w.p)}’s ${w.k==='their'?'call':'view'}</b>${d.creative&&w.k==='joint'?' <span class="zcw">Creative call · their pick is the default</span>':''}<div class="row"><select data-a="posv" data-id="${e(d.id)}" aria-label="${e(nm)}’s pick"${dis}><option value="">Not in yet</option>${d.opts.filter(x=>!x.gone).map(x=>`<option value="${x.L}"${p.v===x.L?' selected':''}>${x.L} · ${e(x.t)}</option>`).join('')}</select><input type="text" data-a="posn" data-id="${e(d.id)}" value="${e(dft('posn',d.id,p.n))}" aria-label="${e(nm)}’s reason"${dis}></div>
      <label><input type="checkbox" data-a="pose" data-id="${e(d.id)}"${p.ent?' checked':''}${dis}> Entered by ${e(meN())} after talking${p.v&&p.at?' · '+e(dLong(p.at)):''}</label></div>`}
    return h+'</div>'}
  // a typed Check-In option's kind is a guess, dotted until she picks it (Dec 15, her answer 5)
  const KGL=['asked','struct','pb','gf','flex','money'];
  const kgSel=(d,x)=>`<select class="zkg" data-a="kdc" data-id="${e(d.id)}" data-k="${e(x.key)}" aria-label="Kind of option"><option value="" selected>${e(kindWord(x))}</option>${KGL.map(k=>`<option value="${k}">${e(kindWord({kind:k}))}</option>`).join('')}</select>`;
  function optCard(C,d,x,ed){const sel=selOf(d)===x.L,dn=d.dec;const p=posOf(C,d);const kt=x.kg&&ed&&!dn?kgSel(d,x):kindTag(x);
    const essH=x.ess?`<div class="zfitl">${x.essK==='x'?`<span class="zessx x">✕ ${e(x.ess)}</span><span class="zovr">Override with a reason</span>`:x.essK==='u'?`<span class="zessu">${e(x.ess)}</span>`:x.essK==='p'||/Misses/.test(x.ess)?`<span class="zessx">${e(x.ess)}</span>`:`<span class="zess">✓ ${e(x.ess)}</span>`}</div>`:'';
    const mlH=(x.mlL||[]).length?`<div class="zmll">${x.mlL.map(m=>`<span class="zmlc${m.v===1?' y':m.v===0?' n':''}">${m.v===1?'Must land ✓':m.v===0?'Must land ✕':'Must land ?'} “${e(m.t)}”</span>`).join('')}</div>`:'';
    const askH=x.askWho?`<span class="zcw">Ask first · ${e(first(x.askWho))}${askDone(C,d,x)?' ✓':''}</span>`:'';
    return `<button type="button" class="zopt${sel?' on':''}${x.kind==='asked'?' sgd':''}${x.kind==='fbk'?' fbk':''}${x.gone?' gone':''}" data-a="opt" data-id="${e(d.id)}" data-l="${x.L}"${x.gone||dn||!ed?' disabled':''} aria-pressed="${sel}"><span class="kt">${kt}${d.rec===x.L?'<span class="zrl">Recommended</span>':''}${askH}${p.v===x.L&&d.own.k!=='you'?`<span class="zcw">${e(first(d.own.p))}’s pick</span>`:''}</span><h3>${x.L} · ${e(x.t)}</h3>${x.kd?`<div class="znt" style="margin:0 0 4px"><b>${e(x.kd)}</b></div>`:''}${x.gone?`<div class="znt"><b>${e(x.gone)}</b></div>`:`${x.rows.length?`<ul>${x.rows.map(([l,a2,t,bf])=>`<li><span><span class="zln ${LANE[l][1]}">${e(a2)}</span></span><span>${bf?e(bf)+' → ':''}${e(t)}</span></li>`).join('')}</ul>`:''}${essH}${mlH}`}</button>`}
  const needCov=d=>{const x=optOf(d,selOf(d));return d.cover&&x&&x.cover||0};
  const covItems=(C,d)=>{const ct=contOf(C);return (d.cover||[]).map(([g,L])=>[g,g==='Contingency'?(ct&&ct.left?[{key:'cont',t:'From contingency',a:'Contingency',el:'',amt:ct.left}]:[]):L])};
  const covT=(C,d)=>{const c=C.s.cov[d.id]||{};return covItems(C,d).flatMap(([g,L])=>L).reduce((a,x)=>a+(c[x.key]?x.amt:0),0)};
  function coverBlock(C,d,ed){const need=needCov(d);if(!need)return '';const c=C.s.cov[d.id]||{},got=covT(C,d),dn=d.dec;
    return `<div class="zmon"><div class="zmon-h"><h3>Cover ${sqMoney(need)}</h3></div><div class="zmon-b">${covItems(C,d).filter(([g,L])=>L.length).map(([g,L])=>`<div class="zcvh">${g==='Gives first'||g==='Flex'?tmark(g):g}</div>`+L.map(x=>`<label class="zcv"><input type="checkbox" data-a="cov" data-id="${e(d.id)}" data-k="${e(x.key)}"${c[x.key]?' checked':''}${dn||!ed?' disabled':''} aria-label="Cover from ${e(x.t)}"><span><b>${e(x.t)}</b><small>${e(x.a)}${x.ask?' · ask first':''}${x.el&&elOf(C.o,x.el)?` · <button type="button" class="zlnk" data-a="ref" data-id="${e(x.el)}">Reference ›</button>`:''}</small></span><span class="amt">−${sqMoney(x.amt)}</span></label>`).join('')).join('')}
      ${(d.never||[]).length?`<div class="zcvh">${tmark('Protect')} never offered</div>${d.never.map(x=>`<div class="zcv lock"><span></span><span><b>${e(x.t)}</b><small>${e(x.a)}</small></span><span class="amt">held</span></div>`).join('')}`:''}
      <div class="zmet"><span>${sqMoney(Math.min(got,need))} of ${sqMoney(need)}</span><span class="bar"><i style="width:${Math.min(100,got/need*100)}%"></i></span><span>${got>=need?'✓ Covered':sqMoney(need-got)+' to go'}</span></div></div></div>`}
  // HB50: a change agreed on a scene in the Brief is agreed with the director; on an ethical element the log says so
  const ethNote=miss=>miss.some(f=>f.eth)&&dirFull()&&!isMe(dirFull())?` · ${dirFull()} agrees, entered by ${meN()} after talking`:'';
  function callState(C,d){const w=d.own,L=selOf(d),x=optOf(d,L),p=posOf(C,d);let wait='',needR=false,lbl=`Decide ${L} · ${x?x.t:''}`;const agreed=x&&x.kind==='agreed';
    if(w.k==='their'&&!agreed){if(!p.v)wait=`Waiting on ${first(w.p)}’s call`;else if(p.v!==L)wait=`It’s ${first(w.p)}’s call: pick ${p.v}`;else lbl=`Record ${first(w.p)}’s call · ${L}`}
    if(w.k==='joint'&&!p.v&&!agreed)wait=`Waiting on ${first(w.p)}’s view`;
    if(w.k==='joint'&&p.v&&p.v!==L&&d.creative)needR=true;
    if(needCov(d)>covT(C,d))wait=wait||`Cover ${sqMoney(needCov(d)-covT(C,d))} more first`;
    if(x&&x.askWho&&!askDone(C,d,x))wait=wait||`Ask ${first(x.askWho)} first`;
    const miss=ovNeed(x);const ovE=miss.length>0;if(ovE)needR=true;
    const r=dft('rsn',d.id,C.s.rsn[d.id]||'');if(needR&&!T(r))wait=wait||(ovE?'Give your reason to override':'Give a reason to override');return {wait,needR,lbl,r,ov:needR,ovE,miss,ovP:w.k==='joint'&&p.v&&p.v!==L&&d.creative}}
  function callBlock(C,d,ed){if(d.dec||!ed||!d.opts.length)return '';const u=sq();const cs=callState(C,d);
    const x=optOf(d,selOf(d));const ask=x&&x.askWho?`<label class="zask"><input type="checkbox" data-a="askok" data-id="${e(d.id)}" data-k="${e(x.key)}"${askDone(C,d,x)?' checked':''} aria-label="${e(first(x.askWho))} agrees"> ${e(x.askWho)} agrees · entered by ${e(meN())} after talking</label>`:'';
    const amt=x&&x.amtAsk&&canMoney()?`<label class="rsn"><b>What it costs</b><input class="zfin" type="text" inputmode="decimal" data-a="amt" data-id="${e(d.id)}" data-k="${e(x.key)}" value="${e(((C.s.amt||{})[d.id]||{})[x.key]||'')}" aria-label="What it costs"></label>`:'';
    return `<div class="zcall">${ask}${amt}${cs.needR?`<label class="rsn"><b>${cs.ovE?`Why you’re choosing it without ${cs.miss.map(f=>'“'+e(f.n)+'”').join(', ')}${cs.miss.some(f=>f.eth)?` · note that you spoke with ${e(dirN())}`:''}`:`Why you’re overriding ${e(first(d.own.p))}’s pick`}</b><input class="zfin" type="text" data-a="rsn" data-id="${e(d.id)}" value="${e(cs.r)}" aria-label="Override reason"></label>`:''}
      <button type="button" class="zb bk go" data-a="go" data-id="${e(d.id)}"${cs.wait?' disabled':''}>${e(cs.wait||cs.lbl)}</button>
      <div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="zb" data-a="psz" data-id="${e(d.id)}">Snooze</button></div>${u.psz===d.id?snzForm(d,'p'):''}</div>`}
  // B: each option's close time: proposed dotted with its source (✓ confirms it), or typed by her; one row per option
  const dtl=ts=>{const d=new Date(ts);return isoD(d)+'T'+p2(d.getHours())+':'+p2(d.getMinutes())};
  function closeBlock(C,d,ed){if(!d.opts.length||d.user&&!d.ciq)return '';const L=d.opts.filter(x=>x.cl||ed);if(!L.length||!(d.ex||[]).length&&!ed)return '';
    return `<div class="zfd zcl"><h4>Options Close</h4>${L.map(x=>{const c=x.cl;const tx=c?`${c.ts<C.now?'Closed':'Closes'} ${dLong(c.ts)} · ${clk(c.ts)}`:'No close time';
      return `<div class="zclr${c&&c.ts<C.now?' gone':''}"><span class="zxo${c&&c.ts<C.now?' gone':''}">${e(x.L)}</span><span class="zclt${c&&c.src==='sug'?' sg':''}"${c?` data-why="${e(c.why)}" title="${e(c.why)}" tabindex="0"`:''}>${e(tx)}</span>${ed&&c&&c.src==='sug'?`<button type="button" class="zb s" data-a="clok" data-id="${e(d.id)}" data-k="${e(x.key)}" data-ts="${c.ts}" aria-label="Confirm ${e(x.L)}’s close time">✓</button>`:''}${ed?`<input type="datetime-local" class="zcli" data-a="clset" data-id="${e(d.id)}" data-k="${e(x.key)}" value="${c&&c.src==='you'?dtl(c.ts):''}" aria-label="${e(x.L)}: type a close time">`:''}${ed&&c&&c.src==='you'?`<button type="button" class="zb s" data-a="clx" data-id="${e(d.id)}" data-k="${e(x.key)}" aria-label="Back to the proposed close time">↺</button>`:''}</div>`}).join('')}</div>`}
  const fuseBlock=d=>`<div class="zfd"><h4>Decide ${band(d)==='Today'&&d.h>=0?'today':'by'}</h4><div style="display:flex;gap:10px;align-items:baseline;flex-wrap:wrap">${cdn(d)}${d.by!=null&&d.h>=48?`<span>${e(byS(d))}</span>`:''}${d.h>=0&&d.h<48?`<span>${leftS(d)}</span>`:''}</div>${d.by!=null&&d.h>=0?`<div class="zfb"><span><i style="width:${Math.max(0,Math.min(100,d.h/d.lead*100))}%"></i></span></div>`:''}${(d.ex||[]).length?`<div class="zexl">${d.ex.slice().sort((a,b)=>a.ts-b.ts).map(x=>`<span class="zexc${x.gone?' gone':''}"><span class="zxo${x.gone?' gone':''}">${e(x.o)}</span>${x.gone?'Closed':'Closes'} ${e(dLong(x.ts))} · ${e(x.w||'')}</span>`).join('')}</div>`:''}</div>`;
  const LAREA={sch:['Schedule & Shots','PRODUCTION',()=>ad1()],bud:['Budget','PRODUCTION',()=>meN()],ppl:['People','CAST',()=>dirFull()],story:['Story','STORY',()=>dirFull()],sent:['Sent & Signed','PRODUCTION',()=>ad1()],due:['Paperwork & NYU','PRODUCTION',()=>meN()]};
  function moneyOf(C,d){if(!canMoney()||!BBready())return null;const hk=holds();const L=[];const seen=new Set();
    d.els.forEach(id=>{const x=elOf(C.o,id);if(!x)return;(hk.L[id]||[]).forEach(k=>{if(!k.line||k.how==='uns'||k.how==='gone'||seen.has(k.key+id))return;seen.add(k.key+id);const m=lineAmt(k.line);const own=(hk.M[k.key]||{}).el===id;L.push({d:own,a:k.line.a,acct:acctFull(k.line.a),n:lineLabel(k.line),amt:m.unp?null:m.t,def:m.def,el:id,tier:x.tier,how:own?'':`Paid from ${tc(acctDept(k.line.a))} to serve ${x.n}`})})});
    const accts=[...new Set(L.map(l=>l.a))].map(a=>[acctFull(a),safe(()=>GroveBBCap.tierOf(a),''),safe(()=>GroveBBCap.markOf(a),'')]);return {L,accts}}
  function stuckBlock(C,d,ed){const st=(C.s.stk||{})[d.id]||{};const dis=ed&&!d.dec?'':' disabled';
    return `<div class="zfd zstk"><h4>What’s Blocking</h4><select data-a="stkb" data-id="${e(d.id)}" aria-label="What’s blocking"${dis}><option value="">Pick one…</option>${STB.map(([v,n])=>`<option value="${v}"${st.b===v?' selected':''}>${e(n)}</option>`).join('')}</select><label><b>Decide by</b><input type="date" data-a="stkd" data-id="${e(d.id)}" value="${e(st.by||'')}" aria-label="Decide by"${dis}></label></div>`}
  function decPanel(C,s,d){const u=sq();const ed=canEdit();let t=u.ptab[s];const dn=d.dec;const cvL=u.cv[d.id]&&d.opts.find(x=>x.L===u.cv[d.id])?u.cv[d.id]:selOf(d);const x=optOf(d,cvL)||{rows:[]};const CK=checksOf(C,d,x);const ckA=CK.filter(c=>c[0]!=='k').length;const M=moneyOf(C,d);
    const tabs=[['decide','Decide'],['checks','Checks',ckA?`<span class="zpn a">${ckA}</span>`:''],...(M?[['money','Money']]:[]),['ref','Reference',`<span class="zpn">${d.els.length+(d.prot.sc||[]).length}</span>`]];if(!tabs.some(z=>z[0]===t))t='decide';let b='';
    if(t==='decide'){b=(dn?`<div class="zdsb"><span>✓ Decided · ${e(dn.L)} · ${e((optOf(d,dn.L)||{}).t||dn.t||'')}</span>${ed?`<button type="button" class="zb" data-a="reo" data-id="${e(d.id)}">Reopen</button>`:''}</div>`:'')+fuseBlock(d)+closeBlock(C,d,ed&&!dn)+(d.nothing&&!dn?`<div class="zfd"><h4>If nothing is decided</h4><div style="border-left:5px solid ${d.k==='gate'?'var(--red)':'var(--amb)'};padding:4px 10px">${e(d.nothing)}</div></div>`:'')+(d.ciq?`<div class="zfd"><h4>From the Check-In</h4><div>${e(d.ciq)}</div></div>`:'')+(d.stuck?stuckBlock(C,d,ed):'')+ownBlock(C,d,ed)+(d.kids&&d.kids.length?`<div class="zfd"><h4>It holds up</h4><ul class="zkids" style="border:0">${d.kids.map(k=>`<li><span class="ztk">Quick fix</span>${e(k)}</li>`).join('')}</ul></div>`:'')+`<div class="zfd"><h4>Options</h4>${d.opts.map(o2=>optCard(C,d,o2,ed)).join('')}${ed?d.opts.filter(o2=>o2.build!=null&&!o2.gone).map(o2=>`<button type="button" class="zlnk" data-a="build" data-sc="${e(o2.build)}">Build a Change${o2.build?' for sc '+e(o2.build):''} ›</button>`).join(''):''}${d.rec&&d.recWhy&&!dn?`<p class="znt zrw"><b>${e(d.rec)} is recommended.</b> ${e(d.recWhy)}.${d.recFlip?` This would change if ${e(d.recFlip)}.`:''}</p>`:''}${d.note?`<p class="znt"><b>${e(d.note)}</b></p>`:''}</div>`+coverBlock(C,d,ed)+callBlock(C,d,ed)}
    if(t==='checks'){const Ls=d.opts.filter(o2=>!o2.gone).map(o2=>o2.L);const a2=CK.filter(c=>c[0]==='a').length,k2=CK.filter(c=>c[0]==='k').length;const none=x.none||[];const r2=CK.filter(c=>c[0]==='r').length;const who=x.askWho||whoBy(x.by||'d');
      const mlB=(x.mlL||[]).length?`<div class="zfd"><h4>Must Land · ${who&&!isMe(who)?e(first(who))+'’s call':'your call'}</h4><ul class="et-ml">${x.mlL.map((m,j)=>`<li><button type="button" class="${m.v===1?'y':m.v===0?'n':''}" data-a="mlk" data-id="${e(d.id)}" data-k="${e(x.key)}" data-j="${j}"${x.kind==='agreed'||dn||!ed?' disabled':''} aria-label="Must land ${j+1}: ${m.v===1?'keeps it':m.v===0?'loses it':'not marked'}">${m.v===1?'✓ Keeps it':m.v===0?'✕ Loses it':'Keeps it?'}</button><span>${e(m.t)}</span></li>`).join('')}</ul></div>`:'';
      const fitB=(x.fit||[]).length?`<div class="zfd"><h4>Requirements</h4><div class="et-ch">${fitChips(x.fit)}</div>${x.fit.filter(f=>!f.v).map(f=>`<div class="zessu" style="margin-top:6px">Not checked · ${e(f.n)}${f.on?' · '+e(f.on):''}</div>`).join('')}</div>`:'';
      const tlB=(x.T||[]).length?`<div class="et-tiles">${x.T.map(tileH).join('')}</div>`:'';
      b=`<div class="zfd"><h4>What option ${e(x.L||'')} changes, by department</h4><div style="display:flex;gap:6px;margin-bottom:10px">${Ls.map(l=>`<button type="button" class="zb${l===x.L?' bk':''}" data-a="cvb" data-id="${e(d.id)}" data-l="${l}">${l}</button>`).join('')}</div><div class="zsum">${r2?`<span class="r">${r2} held</span>`:''}<span class="a">${a2} need${a2===1?'s':''} attention</span><span>${k2} change${k2===1?'':'s'}, fine</span></div>${tlB}${CK.slice().sort((p,q)=>'rak'.indexOf(p[0])-'rak'.indexOf(q[0])).map(([st,area,dep,who,bf,af])=>`<div class="zchk ${st}"><div class="h">${e(area)} <span class="zdep">${e(dep)}</span>${who?`<span class="who">asks ${e(who)}</span>`:''}</div><div class="d"><span class="ba">${bf?`<s>${e(bf)}</s><span class="zar">→</span>`:''}<b>${e(af)}</b></span></div></div>`).join('')}${none.length?`<div class="znoch"><b>Checked · no change:</b> ${none.map(e).join(' · ')}</div>`:''}</div>${fitB}${mlB}`}
    if(t==='money'&&M){const mA=optAmt(x),U_=mA?uncom():null;b=(U_?`<div class="zfd"><h4>Uncommitted Money · ${e(x.L||'')}</h4>${DR.money(U_.left,mA,tierFor(C.o,mA))}</div>`:'')+(M.L.length?`<div class="zfd"><h4>Budget lines it touches</h4>${M.L.map(l=>`<div class="zml"><span class="ty"><span class="k${l.d?' d':''}">${l.d?'Direct cost':'Related cost'}</span><span class="acct">${e(l.acct)}</span></span><span>${e(l.n)}${l.how?`<br><small>${e(l.how)}</small>`:''}</span><span class="amt">${l.amt==null?'':money(l.amt)}${l.def?' deferred':''}</span><span class="ty"><button type="button" class="zel" data-a="ref" data-id="${e(l.el)}">${e((elOf(C.o,l.el)||{}).n||'')}</button>${tmark(l.tier)}</span></div>`).join('')}</div><div class="zfd"><h4>Account tiers · Cap Solver</h4>${M.accts.map(([a2,ti,mk])=>`<div class="zml"><span class="acct">${e(a2)}</span><span>${tmark(ti)}${mk?` <span class="zcw">${e(mk)}</span>`:''}</span></div>`).join('')}</div>`:`<p>No budget line is linked to what it touches.</p>`)}
    if(t==='ref'){const cells=d.cell?[cellId(C,d.cell[0],d.cell[1])]:[];b=`<div class="zfd"><h4>Elements it touches</h4>${d.els.length?d.els.map(id=>{const x2=elOf(C.o,id);const im=impOf(C.o,x2);return `<div class="zrel"><span class="nm">${e(x2.n)}</span><button type="button" class="zb" data-a="ref" data-id="${e(id)}">Reference ›</button><span class="zsb">${tmark(x2.tier)}${im?`<span>${impN(im)}</span>`:''}<span class="zdep">${e(x2.home)}</span>${x2.cw?`<span class="zcw">${x2.their?e(first(x2.cw))+' decides':'Check with '+e(first(x2.cw))}</span>`:''}${essN(x2)?`<span class="zess">${plural(essN(x2),'Essential')}</span>`:''}${gap(x2)?'<span class="zgap">No Plan B</span>':''}</span></div>`}).join(''):'<p>None.</p>'}</div>
      ${(d.prot.sc||[]).length?`<div class="zfd"><h4>Scenes</h4>${d.prot.sc.map(n=>{const ml=((C.o.sw[n]||{}).land||[]).filter(Boolean);return `<div class="zrel"><span class="nm">Sc ${e(n)} · ${e(scSet2(n))}</span><span>${zpips(scW(C.o,n))} ${WTN[scW(C.o,n)]||''}</span>${ml.length?`<span class="zsb">Must land: ${ml.map(l=>'“'+e(l)+'”').join(' · ')}</span>`:''}</div>`}).join('')}</div>`:''}
      ${cells.filter(Boolean).length?`<div class="zfd"><h4>In Status</h4>${cells.filter(Boolean).map(c=>`<div class="zrel"><span class="nm">${e(cellTitle(C,c))}</span><button type="button" class="zlnk" data-a="cell" data-id="${e(c)}">Open ›</button></div>`).join('')}</div>`:''}`}
    return head(s,e(d.t),`<button type="button" class="zb zf-fpb" data-a="fp" data-id="${e(d.id)}">Open Full Page ›</button><div style="display:flex;gap:8px;align-items:center;margin-bottom:4px">${tk(d.k)}${d.rule?`<span class="zcw">${e(d.rule)}</span>`:''}</div>`)+`<div class="zptabs">${tabs.map(([k,n,c])=>`<button type="button" class="${t===k?'on':''}" data-a="pt" data-k="${k}">${n}${c||''}</button>`).join('')}</div><div class="zpb">${b}</div>`}
  // an element's Reference, read only, inside the panel
  function elRefPanel(C,s,x){const u=sq();const st=status(x);const scs=(x.srv.sc||[]).filter(sc=>SCN()[sc]).sort((a2,b2)=>scW(C.o,b2)-scW(C.o,a2));const sc=scs[0];const w=keyWord(x);const who=x.ck?T(((typeof CAST!=='undefined'&&CAST[x.ck])||{}).ch).toUpperCase():'';let scr='';const im=impOf(C.o,x);
    if(sc){const B=blocks(scriptOf(sc));const hit=b=>who?(b.k==='c'&&b.who===who)||new RegExp('\\b'+roleName(x.ck)+'\\b','i').test(b.t):w.length>3&&new RegExp('\\b'+w+'s?\\b','i').test(b.t);const ww=x.ck?roleName(x.ck):w;const hl=t=>{let z=e(t);if(ww&&ww.length>3)z=z.replace(new RegExp('\\b('+ww.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+(x.ck?'':'s?')+')\\b','gi'),'<mark>$1</mark>');return z};
      if(B.length){let keepI=B.map((b,i)=>i);const full=u.full[x.id];if(!full){const K=new Set([0]);B.forEach((b,i)=>{if(hit(b))for(let j=i-1;j<=i+1;j++)if(j>=0&&j<B.length)K.add(j)});if(K.size>1)keepI=[...K].sort((p,q)=>p-q);else keepI=keepI.slice(0,4)}
        let out='',prev=-1;keepI.forEach(i=>{if(prev>=0&&i>prev+1)out+='<div class="sp-gap">· · ·</div>';out+=`<div class="sp-${B[i].k}">${hl(B[i].t)}</div>`;prev=i});
        scr=`<div class="zfd"><h4>Script · sc ${e(sc)} ${zpips(scW(C.o,sc))}</h4><div class="hb-scp">${out}</div>${keepI.length<B.length||full?`<button type="button" class="zlnk" data-a="full" data-id="${e(x.id)}" style="margin-top:6px">${full?'Only where it’s mentioned':'Full scene'}</button>`:''}</div>`}}
    const F2=files(x.id);
    return head(s,e(x.n),`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px">${tmark(x.tier)}${im?`<span><b>${impN(im)}</b></span>`:''}<span class="zdep">${e(x.home)}</span>${x.cw?`<span class="zcw">${x.their?e(first(x.cw))+' decides':'Check with '+e(first(x.cw))}</span>`:''}</div>`)+`<div class="zptabs"><button type="button" class="on">Reference</button></div><div class="zpb">
      ${st?`<div class="zfd"><h4>Status</h4><b>${e(st[0])}</b> · ${e(st[1])}</div>`:''}
      <div class="zfd"><h4>Plan B</h4>${(x.pb||{}).k?(x.pb.k==='none'?`None, accepted${x.pb.why?' · '+e(x.pb.why):''}`:e(x.pb.v||'')):gap(x)?'<span class="zgap">No Plan B</span>':'—'}</div>
      ${(x.req||[]).length?`<div class="zfd"><h4>Requirements</h4>${rqRows(x).map(r=>`<span class="hb-req ${r.lv}">${e(r.n)} · ${LV[r.lv]}${r.only?' · '+e(r.only.map(setShort).join(', ')):''}</span>`).join('')}</div>`:''}
      ${scr}
      ${F2.length?`<div class="zfd"><h4>Files</h4>${F2.map(f=>`<div class="zfile"><i></i><button type="button" class="zlnk" data-a="file" data-id="${e(f.id)}">${e(f.n)}</button></div>`).join('')}</div>`:''}
      <button type="button" class="zb" data-a="brief" data-id="${e(x.id)}">Open in the Brief ›</button></div>`}

  // ---------- Status
  const gmOf=C=>{if(C.s.gm==='ms'||C.s.gm==='days')return C.s.gm;const f=C.F.first;if(!f)return 'ms';return (D0(f)-D0(C.F.td))/864e5<=(+C.s.gmDays||7)?'days':'ms'};
  const MSAREA=[[/script|story|board|rehears/i,['Story']],[/cast|audition|callback|rehears|offer|self-tape/i,['Cast']],[/crew|deal memo/i,['Crew']],[/location|scout|permit/i,['Locations']],[/book|nyu|form|insurance|release|permit|risk|advisor/i,['Paperwork & NYU']],[/gear|checkout|equipment|needs|prop|wardrobe/i,['Gear & Needs']],[/travel|vehicle/i,['Travel']],[/schedule|shot|board|lighting/i,['Schedule & Shots']],[/budget|financ|estimate/i,['Budget']]];
  function colsOf(C){const F=C.F;if(gmOf(C)==='days')return [{k:'prep',n:'Prep'},...F.dk.map(d=>({k:d,n:`${dayName(d)}${F.dIso(d)?' · '+dWk(isoTs(F.dIso(d),0)):''}`,sd:1})),{k:'wrap',n:'Wrap'}];
    const M=[];const add=(n,iso,done)=>{if(!iso||M.some(m=>m.n===n))return;M.push({n,iso,done:!!done||iso<F.td})};
    [['script','Script Lock'],['loc','Location Lock'],['sched','Schedule Lock']].forEach(([k,n])=>add(n,locksOf(C.o)[k]));
    (safe(()=>GroveTL.items(),[])||[]).filter(i=>i&&i.d&&i.stage==='pre'&&(isNYU()||!/nyu|school/i.test(i.name))&&!/^x:(cs|Storyboard|nd|coi|per)\b/.test(i.id)&&(!F.first||i.d<=F.first)).forEach(i=>add(tc(T(i.name)),i.d,i.done));
    if(F.first)add('Day 1',F.first,false);M.sort((a2,b2)=>a2.iso.localeCompare(b2.iso));const past=M.filter(m=>m.done),fut=M.filter(m=>!m.done);const L=past.slice(-Math.max(2,7-fut.length)).concat(fut).slice(0,8);
    return L.map((m,i)=>({k:'m'+i,n:m.n,iso:m.iso,done:m.done,ms:1,areas:m.n==='Day 1'?AREAS:[...new Set(MSAREA.filter(([re])=>re.test(m.n)).flatMap(z=>z[1]))]}))}
  function baseCell(C,area,col){const F=C.F,o=C.o;const isDay=col!=='prep'&&col!=='wrap';const past=isDay&&F.dIso(col)&&F.dIso(col)<F.td;const scs=isDay?dayScs(col):[];const dn=isDay?dayNum(col):0;
    const W=C._w||(C._w=safe(()=>GroveClear.wrapFacts(),[])||[]);const sig=(gs,d)=>W.filter(x=>gs.includes(x.g)&&+x.st<3&&(d?(x.days||[]).map(Number).includes(d):true)).reduce((a2,x)=>a2+(+x.count||1),0);
    if(isDay&&!scs.length)return ['na'];if(past)return ['ready'];
    if(area==='Story'){if(col==='wrap')return ['na'];const L=col==='prep'?scKeys():scs;if(!L.length)return ['na'];const un=L.filter(sc=>!scW(o,sc)).length;return un?['open',plural(un,'scene')+' not weighted']:['ready']}
    if(area==='Cast'){if(col==='prep'){if(!castKeys().length)return ['na'];const un=castKeys().filter(k=>!T(((typeof CAST!=='undefined'&&CAST[k])||{}).actor)&&!castNow(k)).length;return un?['open',plural(un,'role')+' not cast']:['ready']}const n=sig(['Cast','Featured Extras','Background'],isDay?dn:0);return n?['open',plural(n,'release')+' to sign']:col==='wrap'?['na']:['ready']}
    if(area==='Crew'){if(col==='prep')return crew().length?['ready']:['na'];const n=sig(['Crew Deal Memos'],isDay?dn:0);return n?['open',plural(n,'deal memo')+' to sign']:col==='wrap'?['na']:['ready']}
    if(area==='Locations'){if(col==='wrap')return ['na'];const ls=col==='prep'?Object.keys(LOCS_()):[...new Set(scs.map(sc=>(SCN()[sc]||{}).loc).filter(Boolean))];if(!ls.length)return col==='prep'?['na']:['open','No location'];const nl=ls.filter(l=>(LOCS_()[l]||{}).stage&&LOCS_()[l].stage!=='Locked');if(nl.length)return ['open',nl[0]+' not locked'];const nr=ls.filter(l=>(LOCS_()[l]||{}).rel&&LOCS_()[l].rel!=='Signed');return nr.length?['open',`${nr[0]} release ${String(LOCS_()[nr[0]].rel).toLowerCase()}`]:['ready']}
    if(area==='Paperwork & NYU'){if(col==='prep'){if(!isNYU())return ['na'];const m=(safe(()=>GrovePB.holds(),[])||[]).length;return m?['open',plural(m,'Book deadline')+' open']:['ready']}
      if(col==='wrap'){const dl=(safe(()=>GroveWrap.rec().dl,[])||[]).filter(x=>!x.done).length;return dl?['open',plural(dl,'wrap deadline')]:['na']}
      const ls=new Set(scs.map(sc=>(SCN()[sc]||{}).loc));const P=(safe(()=>GroveClear.permits(),[])||[]).filter(p=>(p.locs||[]).some(l=>ls.has(l))&&+p.st<3);return P.length?['open',P[0].n+' not approved']:['ready']}
    if(area==='Gear & Needs'){if(col==='prep')return ['na'];if(col==='wrap'){const n=(safe(()=>GroveNeeds.wrapFacts().out,[])||[]).length;return n?['open',plural(n,'item')+' to return']:['na']}const n=needs().filter(x=>!x.cut&&(+x.st||1)<4&&ndScs(x).some(sc=>scs.includes(sc))).length;return n?['open',plural(n,'need')+' not in hand']:['ready']}
    if(area==='Travel'){if(!isDay)return ['na'];const t=safe(()=>GroveTravel.dayState(col),null)||{st:'open',why:'Not started'};return t.st==='ready'?['ready']:['open',t.why]}
    // her answer (Dec 21, 3:50 AM; Shoot Day 57): a day the Day Tracker is running shows what's shot and how far behind it is
    if(area==='Schedule & Shots'&&isDay){const M=safe(()=>window.GroveLive&&GroveLive.has(col)?GroveLive.model(col):null,null);if(M&&(M.done||M.cur)){const sh=`${M.done} of ${plural(M.count,'shot')} done`;
      return M.behind>=5?['open',`${hmS(M.behind)} behind · ${sh}`]:['ready',M.behind<=-5?`${hmS(-M.behind)} ahead · ${sh}`:`On time · ${sh}`]}}
    if(area==='Schedule & Shots'){if(col==='wrap')return ['na'];if(col==='prep'){const off=scKeys().filter(sc=>!scDay(sc)).length;return scKeys().length?(off?['open',plural(off,'scene')+' with no day']:['ready']):['na']}const has=safe(()=>((SEQ.days||{})[col]||{}).rows.some(r=>r.t==='SHOT'),false);return has?['ready']:['open','No shooting order']}
    if(area==='Budget'){if(!canMoney())return ['na'];if(col==='prep')return BBready()?['ready']:['na'];if(col==='wrap')return ['open','Actuals'];return ['na']}
    return ['na']}
  const cellId=(C,area,colk)=>{const cols=colsOf(C);const ai=AREAS.indexOf(area);if(ai<0)return '';const gm=gmOf(C);let ck=colk;if(gm==='ms'){const day=colk!=='prep'&&colk!=='wrap';const c=cols.filter(c2=>(c2.areas||[]).includes(area)&&!c2.done);const pick=(day?c[c.length-1]:c[0])||cols[cols.length-1];if(!pick)return '';ck=pick.k}else if(!cols.some(c2=>c2.k===ck))return '';return gm+':'+ai+':'+ck};
  function gridOf(C){const cols=colsOf(C);const gm=gmOf(C);const G=AREAS.map((area,ai)=>cols.map(c=>{let cell;if(c.ms){if(!(c.areas||[]).includes(area))cell=['na'];else if(c.done)cell=['ready'];else{const b=baseCell(C,area,'prep');cell=b[0]==='na'?['open','Due '+dS(c.iso)]:b}}else cell=baseCell(C,area,c.k);return {id:gm+':'+ai+':'+c.k,s:cell[0],t:cell[1]||'',d:null}}));
    C.D.filter(d=>d.cell&&!d.dec).forEach(d=>{const id=cellId(C,d.cell[0],d.cell[1]);if(!id)return;const ai=AREAS.indexOf(d.cell[0]);const cell=G[ai]&&G[ai].find(x=>x.id===id);if(!cell||(cell.s==='block'&&d.k!=='gate'))return;cell.s=d.k==='gate'?'block':'risk';cell.t=d.t;cell.d=d.id});
    return {cols,G,gm}}
  const cellTitle=(C,id)=>{const [gm,ai,ck]=id.split(':');const g=gridOf(C);const c=g.cols.find(x=>x.k===ck);return AREAS[+ai]+' · '+(c?c.n+(c.ms?' · '+dS(c.iso):''):'')};
  const AREAHOME={'Story':['STORY'],'Cast':['CAST'],'Locations':['LOCATIONS'],'Gear & Needs':['CAMERA','ELECTRIC','GRIP','SOUND','PROPS','SET DRESSING','WARDROBE','ART DEPARTMENT'],'Travel':['TRANSPORTATION'],'Budget':['PRODUCTION'],'Crew':[],'Paperwork & NYU':[],'Schedule & Shots':[]};
  function cellPanel(C,s,id){const g=gridOf(C);const [gm,ai,ck]=id.split(':');const area=AREAS[+ai];const cell=(g.G[+ai]||[]).find(x=>x.id===id);if(!cell)return head(s,e(area||'Status'),'')+`<div class="zpb"><p>Not on the grid.</p></div>`;const d=cell.d&&sqD(cell.d);const isDay=g.cols.find(c=>c.k===ck&&c.sd);
    const scs=isDay?dayScs(ck):null;const els=(d?d.els:C.o.el.filter(x=>(AREAHOME[area]||[]).includes(x.home)&&(!scs||(x.srv.sc||[]).some(sc=>scs.includes(String(sc)))||(x.srv.day||[]).map(String).includes(String(ck)))).map(x=>x.id)).slice(0,8);
    const st={ready:'Ready',open:'Open',risk:'Needs attention',block:'Blocked',na:'Not here'}[cell.s];const tool=AREATOOL[area];
    return head(s,e(cellTitle(C,id)),`<div style="margin-bottom:4px"><span class="${cell.s==='block'?'zst r':cell.s==='risk'?'zst':'zcw'}">${st}</span></div>`)+`<div class="zpb">
      <div class="zfd"><h4>What’s Here</h4>${cell.s==='ready'?(cell.t?`<b>${e(cell.t)}</b>`:'<b>Everything in place</b>'):`<b>${e(cell.t||'Open items')}</b>`}<div style="margin-top:8px"><button type="button" class="zb" data-a="gotool" data-t="${e(tool[0])}" data-p="${e(tool[1])}">Open ${e(tool[2])} ›</button></div></div>
      ${d?`<div class="zfd"><h4>Decision</h4><div class="zrel"><span class="nm">${tk(d.k)} ${e(d.t)}</span><button type="button" class="zb" data-a="dec" data-id="${e(d.id)}">Open ›</button><span class="zsb"><span class="zow">${ownLine(d.own)}</span>${d.dec?'<b>✓ Decided</b>':`<span>Decide ${cdn(d)}</span>`}</span></div></div>`:''}
      ${els.length?`<div class="zfd"><h4>Elements Here</h4>${els.map(eid=>{const x=elOf(C.o,eid);if(!x)return '';const im=impOf(C.o,x);return `<div class="zrel"><span class="nm">${e(x.n)}</span><button type="button" class="zb" data-a="ref" data-id="${e(eid)}">Reference ›</button><span class="zsb">${tmark(x.tier)}${im?`<span>${impN(im)}</span>`:''}${gap(x)?'<span class="zgap">No Plan B</span>':''}</span></div>`}).join('')}</div>`:''}</div>`}
  const CHN={LOW:'Unlikely',MED:'Possible',HIGH:'Likely'};const HELD={HIGH:'Base in the budget as an Allow',MED:'High on the contingency log',LOW:'Watched · no money held'};
  function statusHTML(C,ed){const u=sq();const g=gridOf(C);const F=C.F;const M=g.gm==='ms';const sel=u.p.s&&u.p.s[0]&&u.p.s[0].k==='cell'?u.p.s[0].id:'';
    let grid=`<div class="hh">Area</div>`+g.cols.map(c=>c.ms?`<div class="hh zms${c.done?' dn':''}"><b>${e(c.n)}</b><small>${c.done?'✓ ':''}${e(dS(c.iso))}</small></div>`:`<div class="hh${c.sd?' sd':''}">${e(c.n)}</div>`).join('');
    AREAS.forEach((n,r)=>{grid+=`<div class="rh">${n}</div>`+g.G[r].map(c=>c.s==='na'?`<div class="zcell na"></div>`:`<div><button type="button" class="zcell ${c.s}${sel===c.id?' sel':''}" data-a="cellt" data-id="${e(c.id)}"><span class="s">${c.s==='ready'?(c.t?e(c.t):'Ready'):e(c.t||'Open')}</span>${c.d?`<span class="dk">Decision ›</span>`:''}</button></div>`).join('')});
    const any=g.cols.length>0&&(scKeys().length||C.o.el.length);
    const top=`<div class="zchips" id="zgm">${[['ms','Prep Milestones'],['days','Shoot Days']].map(([k,n])=>`<button type="button" class="zchip${g.gm===k?' on':''}" data-a="gm" data-k="${k}">${n}</button>`).join('')}${ed&&F.first&&F.first>F.td?`<label class="zgmd">Shoot Days from <input type="text" inputmode="numeric" data-a="gmd" value="${e(String(C.s.gmDays??7))}" aria-label="Days before Day 1"> days before Day 1</label>`:''}</div>`;
    // risks (the budget's own, one home: Ranges & Risk)
    const RP=safe(()=>GroveScn.plans(),[])||[];
    const R=canMoney()&&BBready()?(safe(()=>GroveBBAn.risks(),[])||[]):[];const bed=ed&&rkCan();
    if(R.length)rkSoon();const heldNote=r=>{if(r.ch==='HIGH'){const base=r.calc!=null?r.calc:r.amt;return base>0?`<small class="zrkh">${money(base)} · Budget & Books</small>`:'<small class="zrkh">Base to price first</small>'}if(r.ch==='MED'){const k=rkRead(C.s,r);const v=k.hi!=null&&k.hi!==''?+k.hi:(r.calc!=null?r.calc:r.amt);return v>0?`<small class="zrkh">${money(v)} · contingency log</small>`:'<small class="zrkh">High to type first</small>'}return ''};
    const risks=R.length?det('risks','Risks',R.length,`<div style="overflow-x:auto"><table class="zrisk"><thead><tr><th>Risk</th><th>Chance</th><th>Low</th><th>Base</th><th>High</th><th>Held</th><th>Mitigation</th></tr></thead><tbody>${R.map(r=>{const k=rkRead(C.s,r);const inp=(f,v)=>`<input type="text" class="zrin" inputmode="decimal" data-a="rk" data-id="${e(r.id)}" data-f="${f}" value="${e(v??'')}" aria-label="${f==='lo'?'Low':'High'} · ${e(r.name)}"${bed?'':' disabled'}>`;
      return `<tr${k.p&&RP.some(p=>p.id===k.p)&&r.ch==='HIGH'?' class="zrk-use"':''}><td><button type="button" class="zlnk" data-a="rkgo"><b>${e(r.name||'A risk')}</b></button></td><td><select class="zchs${r.ch==='HIGH'?' l':''}" data-a="rkch" data-id="${e(r.id)}" aria-label="Chance · ${e(r.name)}"${bed?'':' disabled'}>${['LOW','MED','HIGH'].map(c=>`<option value="${c}"${c===(r.ch||'MED')?' selected':''}>${CHN[c]}</option>`).join('')}</select></td><td>${inp('lo',k.lo)}</td><td>${r.calc!=null?money(r.calc):''}</td><td>${inp('hi',k.hi)}</td><td><b>${HELD[r.ch||'MED']}</b>${heldNote(r)}</td><td><input type="text" class="zrin w" data-a="rk" data-id="${e(r.id)}" data-f="m" value="${e(k.m||'')}" aria-label="Mitigation · ${e(r.name)}"${bed?'':' disabled'}>${RP.length?`<select class="zchs zrpl" data-a="rkpl" data-id="${e(r.id)}" aria-label="Ready plan · ${e(r.name)}"${bed?'':' disabled'}><option value="">No ready plan</option>${RP.map(p=>`<option value="${e(p.id)}"${k.p===p.id?' selected':''}>${e(p.name)}</option>`).join('')}</select>${k.p&&RP.some(p=>p.id===k.p)&&r.ch==='HIGH'?`<button type="button" class="zb zrpu" data-a="rkuse" data-id="${e(k.p)}" data-n="${e(r.name||'')}">Use the Plan</button>`:''}`:''}</td></tr>`}).join('')}</tbody></table></div>`,true):'';
    const rev=F.dk.filter(F.upcoming).map(d=>[d,safe(()=>GroveCall.sentImpact(d),null)]).filter(x=>x[1]&&x[1].sent&&x[1].changed).map(([d,x])=>`<div class="zit onew"><b>${e(dayName(d))} call sheet sent</b> ${plural(x.changed,'change')} since</div>`);
    const loose=[];{const no=F.dk.filter(d=>F.upcoming(d)&&dayScs(d).length&&!safe(()=>((SEQ.days||{})[d]||{}).rows.some(r=>r.t==='SHOT'),false));if(no.length)loose.push(['Sequencer',`${no.map(dayName).join(', ')}: no shooting order`]);
      const nb=needs().filter(n=>!n.cut&&!n.own&&(+n.st||1)<4).length;if(nb)loose.push(['Production & Set Needs',plural(nb,'item')+' with no owner']);
      const nt=F.dk.filter(d=>F.upcoming(d)&&dayScs(d).length&&!safe(()=>H().get('trv~'+d),null));if(nt.length&&nt.length<F.dk.filter(F.upcoming).length)loose.push(['Travel',`${nt.map(dayName).join(', ')}: not started`]);
      const sw=(safe(()=>GroveSpecial.waiting(),[])||[]).length;if(sw)loose.push([isNYU()?'Production Book':'Safety',plural(sw,'suggestion')+' waiting']);
      const un=scKeys().filter(sc=>!scW(C.o,sc)).length;if(un&&scKeys().length)loose.push(['Producer’s Brief',plural(un,'scene')+' not weighted'])}
    const gaps=C.o.el.filter(gap).sort((a2,b2)=>(impOf(C.o,b2)||0)-(impOf(C.o,a2)||0));const LKS=locksOf(C.o);const lk=[['script','Script'],['loc','Locations'],['sched','Schedule']].filter(([k])=>LKS[k]).map(([k,n])=>`${n} ${(LKS[k]<=F.td?'✓ ':'')+dS(LKS[k])}`);
    const lim=isoD(new Date(C.now+14*864e5));const due=[];(safe(()=>GroveTL.items(),[])||[]).forEach(i=>{if(i&&i.d&&!i.done&&i.d>=F.td&&i.d<=lim&&i.id!=='x:shoot'&&!/^x:nd:ret/.test(i.id))due.push([i.d,T(i.name)])});(safe(()=>GroveNeeds.wrapFacts().out,[])||[]).forEach(n=>{if(n.ret&&n.ret>=F.td&&n.ret<=lim)due.push([n.ret,`Return ${n.n}${n.from?' to '+n.from:''}`])});due.sort((a2,b2)=>a2[0].localeCompare(b2[0]));
        const gridH=any?`<div class="zstw"><div class="zrg" style="grid-template-columns:150px repeat(${g.cols.length},minmax(${g.cols.length>7?'84px':'0'},1fr))">${grid}</div></div>`:'<p class="zempty">Nothing to show yet.</p>';
    const ready=RP.length?det('plans','Ready Plans',RP.length,safe(()=>GroveScn.readyHTML(),''),false):'';
    const A=risks+ready+(rev.length?det('rev','Needs Review',rev.length,`<div class="zbox">${rev.join('')}</div>`,false):'')+(loose.length?det('loose','Loose Ends by Tool',loose.length,`<div class="zbox">${loose.map(([t,x])=>`<div class="zit"><b>${e(t)}</b> ${e(x)}</div>`).join('')}</div>`,false):'');
    const B=(gaps.length?det('gaps','Plan B Gaps',gaps.length,`<div class="zbox">${lk.length?`<div class="zit"><span><b>Checked again at each lock</b> · ${e(lk.join(' · '))}</span></div>`:''}${gaps.map(x=>{const im=impOf(C.o,x);return `<div class="zit">${tmark(x.tier)}<b>${e(x.n)}</b><span>${impN(im)}</span>${essN(x)?`<span class="zess">${plural(essN(x),'Essential')}</span>`:''}<span class="zgap">No Plan B</span><button type="button" class="zb" data-a="ref" data-id="${e(x.id)}" style="margin-left:auto">Reference ›</button></div>`}).join('')}</div>`,true):'')+(due.length?det('due','Coming Due',due.length,`<div class="zbox">${due.slice(0,12).map(([d,n])=>`<div class="zit"><b>${e(dS(d))}</b> ${e(n)}</div>`).join('')}</div>`,false):'');
    const stg=(n,gap2)=>`<div class="zstage"${gap2?' style="margin-top:22px"':''}>${n}</div>`;
    return top+(M?stg('Pre-Production')+gridH+B+(A?stg('Physical Production',1)+A:''):stg('Physical Production')+gridH+A+(B?stg('Pre-Production',1)+B:''))}

  // ---------- Decision Log
  function logAll(C){const L=(C.s.log||[]).map(l=>Object.assign({rel:{el:[],sc:[]},who:[]},l));(C.o.log||[]).forEach((l,i)=>L.push({id:'b'+l.at+'-'+i,at:l.at,t:l.t,ch:'',own:'you',who:[meN()],src:'Producer’s Brief',why:l.why||'',rel:{el:[],sc:[]},brief:1}));return L.sort((a2,b2)=>b2.at-a2.at)}
  const FIL={All:()=>1,You:l=>l.own==='you',Joint:l=>l.own==='joint',Theirs:l=>l.own==='their',Overrides:l=>l.ov,Snoozed:l=>l.snz};
  function logHTML(){const C=sqRun(true);const u=sq();const all=logAll(C);const q=T(u.lq).toLowerCase();const L=all.filter(FIL[u.lf]||FIL.All).filter(l=>!q||[l.t,l.ch,l.why,(l.who||[]).join(' '),l.src].join(' ').toLowerCase().includes(q));const cnt=f=>all.filter(f).length;const re=l=>/^Reopened/.test(l.ch||'');
    const days=[...new Set(L.map(l=>isoD(new Date(l.at))))];const lp=u.p.l;const st=lp&&lp.length;const latest=l=>l.did&&all.find(x=>x.did===l.did)===l;
    const list=L.length?days.map(dy=>`<div class="zldy"><h3>${e(dS(dy))}${dy===C.F.td?' <span>today</span>':''}</h3>${L.filter(l=>isoD(new Date(l.at))===dy).map(l=>{const lt=latest(l);const op=!!u.lop[l.id];const d=lt?sqD(l.did):null;
        return `<div class="zle${l.ov?' ov':''}${lp&&lp[0]&&lp[0].k==='dec'&&lp[0].id===l.did&&lt?' sel':''}"><span class="zldot">${AV(l.own,(l.who||[])[1]||(l.who||[])[0])}</span><button type="button" class="zleh" data-a="lrow" data-id="${e(l.id)}" aria-expanded="${op}"><span class="ldt" style="font-weight:900;font-size:11.5px">${e(clk(l.at))}</span><span class="zlmn"><b>${e(l.t)}</b>${l.ch?`<span class="zlch">→ ${e(l.ch)}</span>`:''}</span><span class="zlwho" title="${e((l.who||[]).join(' · '))}">${(l.who||[]).map(p=>AV(isMe(p)?'you':l.own==='their'?'their':'joint',p)).join('')}</span><span class="zlbd">${l.ov?'<span class="zovr">Override</span>':''}${l.snz?'<span class="ztk">Snoozed</span>':''}${re(l)?'<span class="ztk">Reopened</span>':''}</span></button>
        ${op?`<div class="zlx"><div><b>Who decided</b> ${e(l.src||'')}${l.ent?` · entered by ${e(l.ent)}`:''}</div>${l.why?`<div style="margin-top:4px"><b>Why</b> ${e(l.why)}</div>`:''}${l.pos?`<div class="zlpos">${l.pos.map(([w,t])=>`<span><em>${e(w)}</em>${e(t)}</span>`).join('')}</div>`:''}${(l.rel.el.length||l.rel.sc.length)?`<div style="margin-top:6px"><b>Relied on, as it was then</b><div style="margin-top:3px">${l.rel.el.map(([id,n,t,im])=>elOf(C.o,id)?`<button type="button" class="zel" data-a="ref" data-id="${e(id)}">${tico(t)}${e(n)}${im?`<span class="im">${impN(im)}</span>`:''}</button>`:`<span class="zel" style="cursor:default">${tico(t)}${e(n)}${im?`<span class="im">${impN(im)}</span>`:''}</span>`).join('')}${l.rel.sc.map(([n,w])=>`<span class="zsc">Sc ${e(n)} ${zpips(w)}</span>`).join('')}</div></div>`:''}${d?`<button type="button" class="zb" data-a="open" data-id="${e(l.did)}" style="margin-top:8px">Open the decision ›</button>`:''}</div>`:''}</div>`}).join('')}</div>`).join(''):`<p class="znt">${all.length?'Nothing matches.':'Nothing decided yet.'}</p>`;
    return `<div class="sqz"><div class="zsplit ${st?'po':''}" data-zs="l"><div class="zlist">
      <div class="zhd"><h1>Decision Log</h1><span class="zsub">${plural(all.length,'entry','entries')}</span><span class="zsp"><input class="zsrch" type="search" data-a="lq" placeholder="Search the log" aria-label="Search the log" value="${e(u.lq)}"></span></div>
      <div class="zlsum">${[[cnt(l=>!l.snz&&!re(l)&&!l.brief),'decided'],[cnt(l=>l.ov),cnt(l=>l.ov)===1?'override':'overrides'],[cnt(l=>l.snz),'snoozed'],[cnt(re),'reopened']].map(([n,t])=>`<div class="zlsc"><b>${n}</b><span>${t}</span></div>`).join('')}</div>
      <div class="zchips">${Object.keys(FIL).map(k=>`<button type="button" class="zchip${k===u.lf?' on':''}" data-a="lf" data-k="${k}">${k==='You'?AV('you'):k==='Joint'?'<span class="zav zav-joint"></span>':k==='Theirs'?'<span class="zav zav-their"></span>':''}${k}</button>`).join('')}</div>
      <div id="zloglist">${list}</div></div>${st?`<aside class="zpan" aria-label="Decision">${panelHTML(C,'l')}</aside>`:''}</div></div>`}

  // ---------- the page
  function dayLine(C){const F=C.F;const now=dLong(C.now);if(!F.first)return now;const n=Math.round((D0(F.first)-D0(F.td))/864e5);if(n>0)return `${now} · Day 1 in ${plural(n,'day')}`;const d=F.dk.find(k=>F.dIso(k)===F.td);if(d)return `${now} · ${dayName(d)}`;if(F.last&&F.td>F.last)return `${now} · Wrapped`;return now}
  function squeezeHTML(){{const fp=fpOf();if(fp){const C=sqRun(true);if(fp.v==='resp')return `<div class="sqz zf">${rcvPage(C,fp.id)}</div>`;const d=sqD(fp.id);if(d){const u=sq();const po=!!(u.p.d&&u.p.d.length);return `<div class="sqz zf"><div class="zsplit ${po?'po':''}" data-zs="d"><div class="zlist">${fp.v==='shared'&&d.own.k!=='you'?svPage(C,d):fpPage(C,d)}</div>${po?`<aside class="zpan" aria-label="Details">${panelHTML(C,'d')}</aside>`:''}</div></div>`}sq().fp=null}}
    const C=sqRun(true);const u=sq();const scr=u.tab==='s'?'s':'d';const ed=canEdit();const st=u.p[scr]&&u.p[scr].length;const pan=st?panelHTML(C,scr):'';const po=!!(u.p[scr]&&u.p[scr].length);
    return `<div class="sqz"><div class="zsplit ${po?'po':''}" data-zs="${scr}"><div class="zlist">
      <div class="zhd"><h1>${fan('sqi')}<em>The Squeeze</em></h1><span class="zsub">${e(dayLine(C))}</span><span class="zsp">${awBtn()}${scr==='d'&&ed?`<button type="button" class="zb" data-a="add">+ Add a decision</button>`:''}<button type="button" class="zb" data-a="prsq">Print</button></span></div>
      ${inboxBox()}${scr==='d'?rsvHTML(C):''}
      <div class="ztabs"><button type="button" class="${scr==='d'?'on':''}" data-a="tab" data-k="d">Decide</button><button type="button" class="${scr==='s'?'on':''}" data-a="tab" data-k="s">Status</button></div>
      ${scr==="d"?sqDecideHTML(C,ed):statusHTML(C,ed)}
      </div>${po?`<aside class="zpan" aria-label="Details">${pan}</aside>`:''}</div></div>`}

  // ---------- actions (one listener on the page: a redraw never leaves a control dead)
  function openPanel(s,item,fresh){const u=sq();const cur=u.p[s];if(fresh&&cur&&cur.length===1&&cur[0].k===item.k&&cur[0].id===item.id){u.p[s]=null}else if(fresh){u.p[s]=[item];u.ptab[s]='decide'}else{const top=cur&&cur[cur.length-1];if(top&&top.k===item.k&&top.id===item.id)return render();u.p[s]=[...(cur||[]),item]}u.psz=null;render();
    setTimeout(()=>{const p=main.querySelector('.zpan');if(p){p.scrollTop=0;if(window.innerWidth<=700)main.scrollTop=0}},0)}
  function logPush(z,C,d,ch,why,extra){const w=d.own;z.log=z.log||[];z.log.unshift(Object.assign({id:nid(),at:Date.now(),t:d.t,ch,own:w.k,who:w.k==='you'?[meN()]:[meN(),w.p],src:w.k==='you'?'You decide':(w.k==='joint'?'Check with ':'Their call · ')+w.p+(w.from&&elOf(C.o,w.from)?' · from '+elOf(C.o,w.from).n:''),why:why||'',rel:{el:d.els.map(id=>elOf(C.o,id)).filter(Boolean).map(x=>[x.id,x.n,x.tier||'',impOf(C.o,x)||0]),sc:(d.prot.sc||[]).map(n=>[n,scW(C.o,n)])},did:d.id},extra||{}));z.log=z.log.slice(0,600)}
  // what a decision writes back to the Brief: a change agreed inside a decision is added to its scene · a requirement
  // changed for good · a Preferred trait loosened · an override recorded on the element (the requirement stays as written)
  function decideBrief(C,d,x,cs){const now=Date.now();const w=[];
    if(cs.ovE)cs.miss.forEach(f=>w.push(o=>{const y=elOf(o,f.el);if(!y)return;y.ovr=(y.ovr||[]).concat([{rq:f.n,rid:f.rid,why:T(cs.r),opt:x.t,on:f.on||'',did:d.id,at:now}]).slice(-20);logIt(o,`${y.n} · chosen with an override · ${f.n}`,T(cs.r))}));
    if(x.kind==='desc'&&x.el)w.push(o=>{const y=elOf(o,x.el);const g=y&&rqRows(y).find(z=>z.ids.includes(x.rid));const r=g&&g.lead;if(r&&g.lv==='E'){g.M.forEach(z=>z.lv='P');logIt(o,`${y.n} · “${r.n}” Essential → Preferred`,'Decided in The Squeeze')}});
    if(x.widen)w.push(o=>{const y=elOf(o,x.widen);if(!y)return;(y.req||[]).forEach(r=>{if(r.lv==='P'){r.lv='O';logIt(o,`${y.n} · “${r.n}” Preferred → Open`,'The search widened in The Squeeze')}})});
    if((x.kind==='asked'||x.kind==='fbk')&&x.rx&&!Array.isArray(x.rx)&&x.kk)w.push(o=>{const sc=x.rx.sc;const SW=o.sw[sc]=o.sw[sc]||{};const ml={};(x.mlL||[]).forEach((m,i)=>{if(m.v!=null)ml[i]=m.v});(SW.ch=SW.ch||[]).push({id:nid(),k:x.kk,det:x.det||'',blk:clone(x.rx.blk||[]),ml,src:'decision',at:now});logIt(o,`Sc ${sc} · agreed ${kindOf(x.kk).n}`,'Agreed inside a decision')});
    if(w.length)mut(o=>{w.forEach(f=>f(o))},1)}
  const SQA={
    rkgo(){GroveShell.tool('budget','Budget');setTimeout(()=>safe(()=>{GroveBBAn.page('Ranges & Risk');GroveBB.tab('Analysis')}),60)},
    build(el){const sc=el.dataset.sc;const u=ui();u.tab='sc';u.scOpen=sc&&SCN()[sc]?sc:null;page='Producer’s Brief';if(u.scOpen)GroveHat.ownNew();else render()},
    clok(el){const id=el.dataset.id,k=el.dataset.k,ts=+el.dataset.ts;smut(z=>{z.cl=Object.assign({},z.cl);z.cl[id]=Object.assign({},z.cl[id],{[k]:{ok:ts}})})},
    clx(el){const id=el.dataset.id,k=el.dataset.k;smut(z=>{z.cl=Object.assign({},z.cl);z.cl[id]=Object.assign({},z.cl[id]);delete z.cl[id][k]})},
    tab(el){const u=sq();u.tab=el.dataset.k==='s'?'s':'d';render()},
    col(el,ev){ev.preventDefault();const u=sq();u.col[el.dataset.k]=el.dataset.o==='1'?0:1;render()},
    add(){const u=sq();u.adding=!u.adding;if(!u.adding)SQT.ad=null;render();if(u.adding)setTimeout(()=>{const i=main.querySelector('#zaddf input[data-a="adt"]');if(i)i.focus()},0)},
    addx(){sq().adding=false;SQT.ad=null;render()},
    admore(){const A=adState();if(A.o.length<4)A.o.push('');render()},
    adgo(){const A=adState();if(!T(A.t)||!A.o.some(v=>T(v)))return;const t0=D0(today()).getTime();const by=Math.max(Date.now()+36e5,t0+A.di*864e5+A.h*36e5);smut(z=>{z.own=(z.own||[]).concat([{id:'u'+nid(),t:T(A.t),by,els:A.els.slice(),ow:A.ow,lanes:A.l.slice(),opts:A.o.map(T).filter(Boolean),at:Date.now()}])},1);SQT.ad=null;sq().adding=false;render()},
    open(el,ev){const s=scrKey();openPanel(s,{k:'dec',id:el.dataset.id},true)},
    more(el){const s=scrKey();const u=sq();u.p[s]=[{k:'dec',id:el.dataset.id}];u.ptab[s]='ref';render()},
    ref(el){const s=scrKey();openPanel(s,{k:'el',id:el.dataset.id},!el.closest('.zpan'))},
    dec(el){openPanel(scrKey(),{k:'dec',id:el.dataset.id},false)},
    cell(el){const u=sq();if(scrKey()==='s')openPanel('s',{k:'cell',id:el.dataset.id},false);else{if(page!=='The Squeeze')page='The Squeeze';u.tab='s';u.p.s=[{k:'cell',id:el.dataset.id}];render()}},
    cellt(el){openPanel('s',{k:'cell',id:el.dataset.id},true)},
    gaps(el,ev){const u=sq();u.tab='s';u.col.gaps=1;render();setTimeout(()=>{const g=main.querySelector('#zc-gaps');if(g)g.scrollIntoView({block:'center'})},30)},
    sz(el){const u=sq();u.sz=u.sz===el.dataset.id?null:el.dataset.id;render()},
    psz(el){const u=sq();u.psz=u.psz===el.dataset.id?null:el.dataset.id;render()},
    snzx(){const u=sq();u.sz=null;u.psz=null;render()},
    snzgo(el){const id=el.dataset.id;const st=SQT.snz[id]||{};const d=sqD(id);if(!d||st.w==null||!T(st.r))return;const w=wakes(d)[st.w];if(!w||w[3])return;const C=sqRun();smut(z=>{z.snz[id]={until:w[2],r:T(st.r),at:Date.now()};logPush(z,C,d,'Snoozed until '+w[1],T(st.r),{snz:1})},1);delete SQT.snz[id];const u=sq();u.sz=null;u.psz=null;['d','s','l'].forEach(s=>{const p=u.p[s];if(p&&p[0]&&p[0].id===id)u.p[s]=null});render()},
    wake(el){smut(z=>{delete z.snz[el.dataset.id]})},
    qall(){const u=sq();u.qall=u.qall?0:1;render()},
    doall(){const C=sqRun();C.Q.forEach(q=>{SQT.qj[q.id]=1});smut(z=>{C.Q.forEach(q=>{if(q.own&&!q.done)z.qf[q.id]=Object.assign({},z.qf[q.id],{d:Date.now()})})})},
    qfch(el){smut(z=>{z.qf[el.dataset.id]={o:''}})},
    ci(el){const key=el.dataset.key,ans=el.dataset.ans;const Q=CIQ(key.split('@')[0]);if(!Q)return;if(ans===(Q.fl.includes('n')?'n':'y')){SQT.ci[key]='row';render();setTimeout(()=>{const r=[...main.querySelectorAll('.zcir')].find(x=>x.dataset.key===key);const i=r&&r.querySelector('select,input');if(i)i.focus()},0);return}
      SQT.ci[key]=ans;smut(z=>{for(const k in z.ci)if(/^\d+$/.test(k))delete z.ci[k];z.ci[key]={a:ans,at:Date.now()}})},
    cino(el){delete SQT.ci[el.dataset.key];delete SQT.cir[el.dataset.key];render()},
    ciadd(el){const key=el.dataset.key;const C=sqRun();const it=ciList(C).find(x=>x.key===key);const st=SQT.cir[key]||{};if(!it||!(T(st.x)||['sc','who','loc','day'].some(k=>st[k])))return;
      const id='c'+nid();const now=Date.now();const pk={};['sc','who','loc','day'].forEach(k=>{if(st[k])pk[k]=st[k]});if(it.day&&it.d3&&!pk.day&&!pk.sc)pk.day=/\[Day 4\]/.test((CIQ(it.id)||{}).f||'')&&it.d4?it.d4:'';if(!pk.day)delete pk.day;
      smut(z=>{for(const k in z.ci)if(/^\d+$/.test(k))delete z.ci[k];z.ci[key]={a:it.trig,at:now};
        if(it.k==='lesson'){const L=safe(()=>GroveData.getPersonal('_hat').lessons,[])||[];GroveData.putPersonal('_hat','lessons',L.concat([{t:T(st.x),loc:st.loc||'',prod:title(),at:now}]).slice(-40));z.log=z.log||[];z.log.unshift({id:nid(),at:now,t:'Nobody saw it coming',ch:T(st.x),own:'you',who:[meN()],src:'Check-In · at wrap',why:'Kept for the next production’s scout reports',rel:{el:[],sc:[]}});return}
        if(it.k==='log'){z.log=z.log||[];z.log.unshift({id:nid(),at:now,t:T(st.x),ch:'Decided outside The Grove · logged from the Check-In',own:'you',who:[meN()],src:'Check-In',why:'',rel:{el:[],sc:[]}});return}
        z.cx=(z.cx||[]).concat([{id,q:it.id,k:it.k,t:it.q,x:T(st.x),pk,f:it.f,o:it.o,go:it.go,by:st.by||'',at:now}]);if(it.k==='stuck'){z.stk=Object.assign({},z.stk);z.stk[id]={b:st.b||'',by:st.by||''}}});
      if(/Brief element suggested/i.test(it.f||'')&&T(st.x)){const scs=pk.sc?[String(pk.sc)]:[];mut(o=>{if(o.el.some(y=>words(y.n)===words(st.x)))return false;newEl(o,{n:T(st.x),home:'STORY',cw:dirFull(),srv:{sc:scs,day:[],el:[]}});logIt(o,`${T(st.x)} · added from the Check-In`,`${dirN()} calls it a must`)},1)}
      SQT.ci[key]=it.k;delete SQT.cir[key]},
    goexp(){GroveShell.tool('budget');safe(()=>GroveBB.go('Expenses'))},
    rkuse(el){if(window.GroveScn)GroveScn.usePlan(el.dataset.id,el.dataset.n)},
    rpopen(el){if(window.GroveScn)GroveScn.usePlan(el.dataset.id,'')},
    awgo(){awSetShut(false);sq().fp=null;page=AWP;render();setTimeout(()=>{main.scrollTop=0},0)},
    awx(){awSetShut(true);sq().fp=null;page='The Squeeze';render();setTimeout(()=>{main.scrollTop=0},0)},
    awcall(el){GroveShell.tool('call','Days');setTimeout(()=>{safe(()=>GroveCall.setDay(el.dataset.d))},0)},
    toscn(el){const d=sqD(el.dataset.id);const x=d&&optOf(d,el.dataset.l);if(x&&x.rx&&window.GroveScn)GroveScn.fromOption(d.t,x)},
    gotool(el){if(el.dataset.t==='exp')return SQA.goexp();if(el.dataset.it&&window.GrovePB)return GrovePB.goItem(el.dataset.it);GroveShell.tool(el.dataset.t,el.dataset.p)},
    pclose(){const u=sq();u.p[scrKey()]=null;u.psz=null;render()},
    pback(){const u=sq();const s=scrKey();if(u.p[s]){u.p[s].pop();if(!u.p[s].length)u.p[s]=null}render()},
    pt(el){sq().ptab[scrKey()]=el.dataset.k;render()},
    opt(el){const u=sq();u.sel[el.dataset.id]=el.dataset.l;pinK(el.dataset.id,'sel',el.dataset.l);u.cv[el.dataset.id]=null;render()},
    mlk(el){const id=el.dataset.id,k=el.dataset.k,j=+el.dataset.j;smut(z=>{z.ml=Object.assign({},z.ml);const M=z.ml[id]=Object.assign({},z.ml[id]);const m=M[k]=Object.assign({},M[k]);if(m[j]===1)m[j]=0;else if(m[j]===0)delete m[j];else m[j]=1})},
    cvb(el){sq().cv[el.dataset.id]=el.dataset.l;pinK(el.dataset.id,'cv',el.dataset.l);render()},
    go(el){const C=sqRun(true);const d=sqD(el.dataset.id);if(!d||d.dec)return;const cs=callState(C,d);if(cs.wait)return;const L=selOf(d),x=optOf(d,L),w=d.own,p=posOf(C,d);const ov=cs.ov;
      const why=cs.ovE?`Override · chosen without ${cs.miss.map(f=>'“'+f.n+'”').join(', ')}: ${T(cs.r)}`:ov?'Override: '+T(cs.r):w.k!=='you'&&p.v===L?first(w.p)+'’s pick, followed.':x.kind==='agreed'?'Agreed ahead.':d.rec?(d.rec===L?'The recommended option.':'Not the recommended option ('+d.rec+').'):'';
      decideBrief(C,d,x,cs);if(x.redo)setTimeout(()=>GroveHat.goEl(x.redo),0);
      smut(z=>{z.dec[d.id]={L,t:x.t,q:d.t,at:Date.now(),k:x.key};logPush(z,C,d,L+' · '+x.t,[why,x.ethAsk&&x.askWho?`${x.askWho} agrees, entered by ${meN()} after talking.`:''].filter(Boolean).join(' '),{ov:ov?1:0,miss:cs.ovE?cs.miss.map(f=>f.n):null,ent:w.k!=='you'&&p.v&&p.ent?meN():'',pos:w.k!=='you'?[[w.p,(p.v||'—')+(p.n?' · “'+p.n+'”':'')],[meN(),L]]:null})})},
    // HB46: the requirement is reworded or dropped where it lives
    reo(el){const C=sqRun(true);const d=sqD(el.dataset.id);if(!d||!d.dec)return;smut(z=>{delete z.dec[d.id];logPush(z,C,d,'Reopened','')})},
    full(el){const u=sq();u.full[el.dataset.id]=!u.full[el.dataset.id];render()},
    brief(el){GroveHat.goEl(el.dataset.id)},
    file(el){GroveHat.fileOpen(el.dataset.id)},
    gm(el){const u=sq();if(u.p.s&&u.p.s[0]&&u.p.s[0].k==='cell')u.p.s=null;smut(z=>{z.gm=el.dataset.k==='ms'?'ms':'days'})},
    lf(el){sq().lf=el.dataset.k;render()},
    lrow(el){const u=sq();u.lop[el.dataset.id]=u.lop[el.dataset.id]?0:1;render()},
    // part 3
    fp(el){const u=sq();const s=scrKey();u.fp={id:el.dataset.id,v:'page',from:page===AWP?'n':s==='l'?'l':'d'};u.p[s]=null;u.p.d=null;u.psz=null;page='The Squeeze';render();setTimeout(()=>{main.scrollTop=0},0)},
    fpback(){const u=sq();const f=u.fp&&u.fp.from;u.fp=null;u.again=0;u.sndo=null;if(f==='l')page='Decision Log';if(f==='n')page=AWP;render();setTimeout(()=>{main.scrollTop=0},0)},
    fpv(el){const u=sq();if(!u.fp)return;u.fp.v=el.dataset.v==='shared'?'shared':'page';u.sndo=null;render();setTimeout(()=>{main.scrollTop=0},0)},
    golog(){const u=sq();u.fp=null;page='Decision Log';render()},
    godb(el){const u=sq();u.dbid=el.dataset.id;u.fp=null;page='Decision Brief';render();setTimeout(()=>{main.scrollTop=0},0)},
    dbopen(el){const u=sq();u.fp={id:el.dataset.id,v:'page',from:'d'};u.p.d=null;page='The Squeeze';render();setTimeout(()=>{main.scrollTop=0},0)},
    svl(el){const id=el.dataset.id,v=el.dataset.l;const d=sqD(id);if(!d||d.dec)return;const u=sq();if(d.creative||d.own.k==='their')u.sel[id]=v;pinK(id,'sel',v);const cur=srec().pos[id]||{};if(cur.v===v&&cur.ent!==false){render();return}smut(z=>{z.pos[id]=Object.assign({v:'',n:'',ent:true},z.pos[id],{v,at:Date.now(),ent:true})})},
    sndo(el){const u=sq();const k=el.dataset.id+':'+el.dataset.c;u.sndo=u.sndo===k?null:k;render();if(u.sndo)setTimeout(()=>{const i=main.querySelector('.zf-sndp input');if(i)i.focus()},0)},
    sndx(){sq().sndo=null;render()},
    sndgo(el){const C=sqRun(true);const d=sqD(el.dataset.id);const h=H();if(!d||!h||d.dec||!canEdit())return;const m=memberFor(d.own.p);if(!canAnswer(m))return;
      const note=T(dft('sndn',d.id,`Need your call on this ${d.by!=null?'by '+byS(d):'soon'}.`));const B=briefData(C,d);
      h.put('phsend~'+d.id,{t:'phsend',ar:'hat',w:['hat'],d:{did:d.id,to:m.n||d.own.p,uid:m.uid,note,by:meN(),at:Date.now(),B}});delete SQT.tx['sndn:'+d.id];sq().sndo=null;
      smut(z=>{logPush(z,C,d,`Sent to ${m.n||d.own.p}`,note,{})})},
    team(){if(window.GroveTeam)GroveTeam.members()},
    prsq(){printSq()},
    repm(el){sq().repFull=el.dataset.k==='1'?1:0;render()},
    dbv(el){sq().dbv=el.dataset.k==='link'?'link':'print';render()},
    dbprint(el){if(window.GrovePrint)GrovePrint.print(dbSrc(el.dataset.id))},
    rcv(el){const u=sq();u.fp={id:el.dataset.id,v:'resp',from:'d'};u.again=0;page='The Squeeze';render();setTimeout(()=>{main.scrollTop=0},0)},
    rspagain(){sq().again=1;render()},
    rspgo(el){const id=el.dataset.id;const S=inbox().find(z=>z.did===id);const h=H();if(!S||!h||!h.comments)return;const pk=dft('rspk',id,'');if(!pk)return;const o=S.B.opts.find(x=>x.L===pk);
      const r={did:id,k:o?o.k:'',L:pk,t:o?o.t:'',own:T(dft('rspo',id,'')),cost:T(dft('rspc',id,'')),note:T(dft('rspn',id,'')),at:Date.now(),by:meN()};
      const cid=h.comments.add('hat','dec:'+id,`${pk==='x'?'Something else'+(r.own?': '+r.own:''):pk+' · '+r.t}${r.cost?' · '+r.cost:''}`,'',[],'',{resp:r});
      if(!cid){toast('Your answer couldn’t be sent: it needs Producer Hat set to Comment');return}
      RL.L=RL.L.concat([{id:cid,resp:r}]);['rspk','rspo','rspc','rspn'].forEach(k=>delete SQT.tx[k+':'+id]);sq().again=0;render()}};
  const SQC_={ // change events
    kdc(el){const v=el.value;if(!v)return;const id=el.dataset.id,k=el.dataset.k;smut(z=>{z.kd=Object.assign({},z.kd);z.kd[id]=Object.assign({},z.kd[id],{[k]:v})});SQC=null},
    clset(el){const id=el.dataset.id,k=el.dataset.k;const v=el.value;const m=/^(\d{4}-\d\d-\d\d)T(\d\d):(\d\d)$/.exec(v);smut(z=>{z.cl=Object.assign({},z.cl);z.cl[id]=Object.assign({},z.cl[id]);if(m)z.cl[id][k]={ts:isoTs(m[1],+m[2]*60+(+m[3]))};else delete z.cl[id][k]})},
    qf(el){const id=el.dataset.id;SQT.qj[id]=1;smut(z=>{z.qf[id]=Object.assign({},z.qf[id],{d:el.checked?Date.now():0})})},
    qfsel(el){if(!el.value)return;const id=el.dataset.id;const v=el.value;smut(z=>{z.qf[id]=Object.assign({},z.qf[id],{o:v})})},
    cip(el){const key=el.dataset.key;(SQT.cir[key]=SQT.cir[key]||{})[el.dataset.f]=el.value;const st=SQT.cir[key];const r=el.closest('.zcir');const b=r&&r.querySelector('[data-a="ciadd"]');if(b)b.disabled=!(T(st.x)||['sc','who','loc','day'].some(k=>st[k]))},
    stkb(el){const id=el.dataset.id,v=el.value;smut(z=>{z.stk=Object.assign({},z.stk);z.stk[id]=Object.assign({},z.stk[id],{b:v})})},
    stkd(el){const id=el.dataset.id,v=el.value;if(v&&!D0(v))return render();smut(z=>{z.stk=Object.assign({},z.stk);z.stk[id]=Object.assign({},z.stk[id],{by:v})})},
    snzw(el){const id=el.dataset.id;(SQT.snz[id]=SQT.snz[id]||{}).w=+el.value;render()},
    amt(el){const id=el.dataset.id,k=el.dataset.k;const n=safe(()=>GroveBB.num(el.value),null);smut(z=>{z.amt=Object.assign({},z.amt);const A=z.amt[id]=Object.assign({},z.amt[id]);if(n>0)A[k]=n;else delete A[k]})},
    askok(el){const id=el.dataset.id,k=el.dataset.k,on=el.checked;smut(z=>{z.ask=Object.assign({},z.ask);const A=z.ask[id]=Object.assign({},z.ask[id]);if(on)A[k]={by:meN(),at:Date.now()};else delete A[k]})},
    cov(el){const id=el.dataset.id,k=el.dataset.k,on=el.checked;smut(z=>{z.cov[id]=Object.assign({},z.cov[id]);if(on)z.cov[id][k]=1;else delete z.cov[id][k]})},
    posv(el){const id=el.dataset.id,v=el.value;const d=sqD(id);const u=sq();if(v&&d&&!d.dec&&(d.creative||d.own.k==='their'))u.sel[id]=v;pinK(id,'sel',v);smut(z=>{z.pos[id]=Object.assign({v:'',n:'',ent:true},z.pos[id],{v,k:((d&&d.opts.find(y=>y.L===v))||{}).key||'',at:Date.now()})})},
    posn(el){const id=el.dataset.id,v=el.value;delete SQT.tx['posn:'+id];smut(z=>{z.pos[id]=Object.assign({v:'',n:'',ent:true},z.pos[id],{n:v})},1)},
    pose(el){const id=el.dataset.id,on=el.checked;smut(z=>{z.pos[id]=Object.assign({v:'',n:'',ent:true},z.pos[id],{ent:on})})},
    rsn(el){const id=el.dataset.id,v=el.value;delete SQT.tx['rsn:'+id];smut(z=>{z.rsn[id]=v},1)},
    adday(el){adState().di=+el.value},adh(el){adState().h=+el.value},
    adel(el){const A=adState();A.els=[...main.querySelectorAll('#zaddf .els input:checked')].map(x=>x.value);render()},
    adow(el){adState().ow=el.value;render()},
    adl(el){adState().l=[...main.querySelectorAll('#zaddf .lnp input:checked')].map(x=>x.value)},
    rkch(el){const v=el.value;if(!rkWrite(el.dataset.id,r=>{r.ch=v}))return;safe(()=>rkSync());soon()},
    rkpl(el){const v=el.value;rkWrite(el.dataset.id,r=>{r.p=v});soon()},
    rk(el){const id=el.dataset.id,f=el.dataset.f;let v=el.value;if(f!=='m'){const n=safe(()=>GroveBB.num(v),null);v=T(v)===''?'':(n==null?null:n);if(v===null)return render()}if(!rkWrite(id,r=>{r[f]=v}))return;if(f==='hi')safe(()=>rkSync());soon()},
    gmd(el){const n=parseInt(el.value,10);if(!(n>=0))return render();smut(z=>{z.gmDays=n;z.gm=''})},
    dbsel(el){sq().dbid=el.value;render()},
    dbrc(el){const id=el.dataset.id,v=el.value;smut(z=>{z.br=Object.assign({},z.br);z.br[id]=Object.assign({},z.br[id],{rc:v==='x'?'x':v})})},
    dbown(el){const id=el.dataset.id,v=el.value;delete SQT.tx['dbown:'+id];smut(z=>{z.br=Object.assign({},z.br);z.br[id]=Object.assign({},z.br[id],{own:v})},1)},
    dbwhy(el){const id=el.dataset.id,v=el.value;delete SQT.tx['dbwhy:'+id];smut(z=>{z.br=Object.assign({},z.br);z.br[id]=Object.assign({},z.br[id],{why:v})},1)},
    rspk(el){SQT.tx['rspk:'+el.dataset.id]=el.value;render()}};
  const SQI={ // typed: kept as it's typed, drawn only where something depends on it
    adt(el){adState().t=el.value;const b=main.querySelector('[data-a="adgo"]');if(b)b.disabled=!(T(el.value)&&adState().o.some(v=>T(v)))},
    ado(el){const A=adState();A.o[+el.dataset.i]=el.value;const b=main.querySelector('[data-a="adgo"]');if(b)b.disabled=!(T(A.t)&&A.o.some(v=>T(v)))},
    snzr(el){const id=el.dataset.id;(SQT.snz[id]=SQT.snz[id]||{}).r=el.value;const st=SQT.snz[id];const f=el.closest('.zsnz');const b=f&&f.querySelector('[data-a="snzgo"]');if(b)b.disabled=!(st.w!=null&&T(st.r))},
    cix(el){const key=el.dataset.key;(SQT.cir[key]=SQT.cir[key]||{}).x=el.value;const st=SQT.cir[key];const r=el.closest('.zcir');const b=r&&r.querySelector('[data-a="ciadd"]');if(b)b.disabled=!(T(st.x)||['sc','who','loc','day'].some(k=>st[k]))},
    posn(el){SQT.tx['posn:'+el.dataset.id]=el.value},
    rsn(el){SQT.tx['rsn:'+el.dataset.id]=el.value;const C=sqRun();const d=sqD(el.dataset.id);const b=main.querySelector(`[data-a="go"][data-id="${CSS.escape(el.dataset.id)}"]`);if(!d||!b)return;const x=optOf(d,selOf(d));const ok=T(el.value)&&covT(C,d)>=needCov(d)&&(!x.askWho||askDone(C,d,x));b.disabled=!ok;b.textContent=ok?`Decide ${selOf(d)} · ${x.t}`:!T(el.value)?(ovNeed(x).length?'Give your reason to override':'Give a reason to override'):x.askWho&&!askDone(C,d,x)?`Ask ${first(x.askWho)} first`:b.textContent},
    sndn(el){SQT.tx['sndn:'+el.dataset.id]=el.value},
    dbown(el){SQT.tx['dbown:'+el.dataset.id]=el.value;const b=main.querySelector('#zfDbPage .zp-rec b');if(b)b.textContent=T(el.value)||'Something else'},
    dbwhy(el){SQT.tx['dbwhy:'+el.dataset.id]=el.value;const pg=main.querySelector('#zfDbPage .zp-rec');if(!pg)return;let p=pg.querySelector('p');if(!p){p=document.createElement('p');pg.insertBefore(p,pg.querySelector('span'))}p.textContent=el.value},
    rspo(el){SQT.tx['rspo:'+el.dataset.id]=el.value},rspc(el){SQT.tx['rspc:'+el.dataset.id]=el.value},rspn(el){SQT.tx['rspn:'+el.dataset.id]=el.value},
    lq(el){sq().lq=el.value;clearTimeout(SQI._t);SQI._t=setTimeout(()=>{if(ON()&&page==='Decision Log')render()},180)}};
  function sqListen(){if(sqListen.on||typeof main==='undefined'||!main)return;sqListen.on=1;
    main.addEventListener('click',ev=>{if(!ON()||!main.querySelector('.sqz'))return;const el=ev.target.closest('[data-a]');if(!el||!main.contains(el))return;const a=el.dataset.a;if(!SQA[a])return;
      if(el.matches('.zdc,.zrv')&&ev.target.closest('button,input,select,label,a,.zsnz')&&ev.target.closest('[data-a]')!==el)return;if(el.matches('.zdc')&&ev.target.closest('.zsnz'))return;if(el.disabled)return;SQA[a](el,ev)});
    main.addEventListener('change',ev=>{if(!ON()||!main.querySelector('.sqz'))return;const el=ev.target.closest('[data-a]');if(el&&SQC_[el.dataset.a])SQC_[el.dataset.a](el,ev)});
    main.addEventListener('input',ev=>{if(!ON()||!main.querySelector('.sqz'))return;const el=ev.target.closest('[data-a]');if(el&&SQI[el.dataset.a])SQI[el.dataset.a](el,ev)});
    main.addEventListener('keydown',ev=>{if(!ON()||!main.querySelector('.sqz'))return;if(ev.key==='Enter'&&ev.target.matches('.zdc,.zrv[data-a]')){ev.target.click()}if(ev.key==='Escape'){const u=sq();const s=scrKey();if(u.p[s]){u.p[s]=null;render()}}})}

  // ---------- the header button (open count, marks itself when a change makes a new item) and the side nav
  let SQK=null,SQM=null,SQPREV=null;
  // P17 (Dec 21): the header counts every open decision, Later ones too, the same as Decide and The Squeeze Report
  function sqCount(){const C=sqRun();return sqOpen(C).length}
  function sqBadge(){if(typeof PROD==='undefined'||!PROD||!H())return;if(!safe(()=>H().canSee('hat'),false))return;let n=0,ids=[];try{const C=sqRun();const O=sqOpen(C);n=O.length;ids=O.map(d=>d.id)}catch(x){return}
    const inHat=ON();if(SQK&&!inHat){const nw=ids.find(id=>!SQK.has(id));if(nw)SQM=nw}if(inHat||(SQM&&!ids.includes(SQM)))SQM=null;SQK=new Set(ids);
    document.querySelectorAll('.gstg .hat').forEach(b=>{const h=`Producer Hat${n?` <span class="hct">${n}</span>`:''}`;if(b.dataset.sq!==h){b.dataset.sq=h;b.innerHTML=h}b.classList.toggle('mark',!!SQM);b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();GroveHat.openSqueeze()}})}
  // outside Producer Hat the count is worked out a moment after the last change, never in the middle of one
  let SQBT=0;function sqBadgeSoon(paint){if(paint&&SQK){const n=SQK.size;document.querySelectorAll('.gstg .hat').forEach(b=>{if(!b.dataset.sq){const h=`Producer Hat${n?` <span class="hct">${n}</span>`:''}`;b.dataset.sq=h;b.innerHTML=h;b.classList.toggle('mark',!!SQM);b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();GroveHat.openSqueeze()}}})}clearTimeout(SQBT);SQG++;SQBT=setTimeout(()=>{try{sqSlice(()=>{try{sqBadge()}catch(x){}})}catch(x){}},700)}
  // A(14) (Dec 15): what's new since her last visit is a count in the side nav only: open decisions and quick fixes first seen after
  // she last left The Squeeze (kept per device); leaving The Squeeze resets it
  let SQIN=0;
  function sqNav(){if(SQPREV==null){const u=ui();SQPREV=+u.sqLast||0}const C=sqRun();const n=SQPREV?sqOpen(C).filter(d=>d.seen>SQPREV).length+C.Q.filter(q=>!q.done&&(C.s.seen||{})[q.id]>SQPREV).length:0;return {n}}
  function sqNavPaint(){const side=document.querySelector('.wrap .side');if(!side||!ON())return;side.querySelectorAll('button.nav').forEach(b=>{if(b.dataset.p!=='The Squeeze'||b.querySelector('.sqn'))return;const nv=sqNav();b.classList.add('sqnav');b.innerHTML=`<i class="sqn">${fan('sqs')}The Squeeze</i>${nv.n?`<span class="cnt">${nv.n} new</span>`:''}`})}


  // =====================================================================================================================
  // PART 3 · DECISION PAGES (Dec 14). Mock screens 2, 3, 5, 6, 10, 11 (design/producer-hat/mock.html), agreed Dec 13 7:16 PM;
  // her answers Dec 14 7:04 PM: the person a decision is sent to signs in to The Grove (no sign-in-free link) · "Open Full
  // Page ›" at the top of the side panel · day bars only on a day over 12 hours and too many shoot days · phone built directly.
  //   Full page    option grid (one column per option, one row per lane, "What has to be true" last; a header previews it) ·
  //                Hard stops as cards (the NYU level strip, or day bars) · "If nothing is decided" above the options · Cover
  //                money panel with its meter · Recommended in black · Decide, then Reopen. Once decided the page rebuilds
  //                around the option PICKED (its money only, hidden at $0; the pick highlighted; their pick stays as theirs).
  //   Shared view  their side outlined with their name, hers solid black, option letters in the middle, "Entered by …" with
  //                the date, a reason when she overrides a creative call; a response sent from the Brief lands here.
  //   Send         record phsend~<decision id> {did,to,uid,note,by,at,B (the Decision Brief, plain data, no HTML)} in area hat.
  //                The person opens it signed in, with Producer Hat set to Comment (an existing level) and answers; the
  //                answer is a comment in area hat carrying resp {did,k,L,t,own,cost,note,at,by}. It becomes their
  //                position on her side (phs.pos, ent false; phs.rsp {did: at} so it's applied once).
  //   Brief        Reports › Decision Brief: the problem · if nothing is decided · the options · trade-offs (with the money)
  //                · her recommendation (an option or "Something else", with her reason: phs.br {did:{rc,own,why}}) · their
  //                response. Printed Letter portrait.
  //   Report       Reports › The Squeeze Report (and Print on The Squeeze): one page summary by default, "Summary + Detail
  //                Pages" adds the open decisions' trade-offs and the risks. phs.repAt = when it was last printed.
  // =====================================================================================================================
  const LORD=['story','sch','bud','ppl','sent','due'];
  const isPh=()=>window.innerWidth<=700;
  const fpOf=()=>{const u=sq();return u.fp&&u.fp.id?u.fp:null};
  // HB74: what each kind of option is called, written once: [its name, its class on a card, its color, its class on Tonight's Calls]
  const KINDT={agreed:['Change the scene · agreed ahead','zscg','','sa'],asked:['Change the scene · not yet asked','zscs','','ss'],struct:['Structure','zstr','','sk'],pb:['Plan B','zstr','','sk'],fbk:['Fallback · only if necessary','zfbl','',''],gf:['Gives first','','','sk'],flex:['Flex','','','sk'],desc:['Change the requirement','zstr','--ind','sk'],money:['Money','zstr','--bud','sk']};
  const kindWord=x=>(KINDT[x.kind]||[''])[0];
  const kindTag=x=>{const K=KINDT[x.kind];return !K?'':!K[1]?tmark(K[0]):`<span class="${K[1]}"${K[2]?` style="border-color:var(${K[2]});color:var(${K[2]})"`:''}>${K[0]}</span>`};
  const optAmt=x=>x.cover>0?x.cover:x.R&&x.R.money?Math.round(x.R.money):0;
  const moneyTxt=(d,x)=>{const a=optAmt(x);if(a>0)return `+${sqMoney(a)}${d.cover&&x.cover>0?' · to cover':''}`;if(a<0)return `Saves ${sqMoney(-a)}`;if(x.amtAsk)return 'What it costs is still to enter';return x.R?'$0':''};
  // what an option does, lane by lane: the engine's tiles where it has them, the option's own rows otherwise
  function laneOf(d,x){const out={};LORD.forEach(l=>out[l]=[]);const tl=new Set();
    (x.T||[]).filter(t=>!t.req).forEach(t=>{const l=LANE[t.l]?t.l:'sch';tl.add(l);out[l].push({w:t.w,c:t.cap||'',bad:!!t.bad,amb:!!t.amb,d:t.d||''})});
    (x.rows||[]).forEach(([l,a2,t,bf])=>{if(!LANE[l])l='sch';if(tl.has(l))return;out[l].push({w:a2,c:(bf?bf+' → ':'')+t})});
    const m=moneyTxt(d,x);if(m)out.bud.unshift({w:'Cost',c:m});return out}
  // what has to be true for an option to work, from facts The Grove holds
  // "What has to be true" (her wording, Dec 15 11:12 AM): no "You" anywhere (the director reads the page too), full names
  function mustBe(C,d,x){if(x.gone)return [x.gone];const L=[];const p=posOf(C,d);const me=meN();
    if(x.askWho&&!askDone(C,d,x))L.push(`${x.askWho} agrees`);
    (x.mlL||[]).forEach(m=>{if(m.v!==0)L.push(`It still lands “${m.t}”`)});
    (x.fit||[]).filter(f=>!f.v&&f.lv==='E').slice(0,2).forEach(f=>L.push(`“${f.n}” is checked${f.on?' at '+f.on:''} and meets it`));
    ovNeed(x).forEach(f=>L.push(`Override “${f.n}” with a reason`));
    if(x.cover>0||x.amtAsk)L.push(`${x.cover>0?sqMoney(x.cover):'Its cost'} is covered from Gives first or Flex, not Protect`);
    if(x.kind==='pb'&&x.fx&&x.fx.c)L.push(`${T(x.fx.c.name)||'The Plan B'} is free and says yes`);
    if(x.kind==='fbk')L.push(`${dpFull()||dpN()} (DP) confirms it can be picked up later`);
    if(x.kind==='desc'){const y=elOf(C.o,x.el);const r=y&&(y.req||[]).find(q=>q.id===x.rid);const cw=y&&y.cw&&!isMe(y.cw)?y.cw:'';L.push(`${me}${cw?' and '+cw:''} agree${cw?'':'s'} “${r?r.n:'the requirement'}” becomes Preferred`)}
    if(x.kind==='agreed')L.push(`It plays as agreed with ${whoBy(x.by||'d')||dirFull()||'the director'}${x.at?' on '+atS(x.at):''}`);
    if(x.open)L.push(`A fit is found by ${byS(d)||'the decide-by'}`);
    if(d.own.k!=='you'&&d.creative&&p.v&&p.v!==x.L)L.push(`${me} overrides ${d.own.p}’s pick, with a reason`);
    if(!L.length)L.push('Nothing. It settles it');return L}
  const itemH=it=>`<div class="zf-it${it.bad?' bad':it.amb?' amb':''}"><b>${e(it.w)}</b>${it.d||''}${it.c?`<span>${e(it.c)}</span>`:''}</div>`;
  const essH=x=>x.ess?(x.essK==='x'?`<span class="zessx x">✕ ${e(x.ess)}</span>`:x.essK==='u'?`<span class="zessu">${e(x.ess)}</span>`:x.essK==='p'||/Misses/.test(x.ess)?`<span class="zessx">${e(x.ess)}</span>`:`<span class="zess">✓ ${e(x.ess)}</span>`):'';
  const mlH=x=>(x.mlL||[]).map(m=>`<span class="zmlc${m.v===1?' y':m.v===0?' n':''}">${m.v===1?'Must land ✓':m.v===0?'Must land ✕':'Must land ?'} “${e(m.t)}”</span>`).join('');

  // ---------- the people a decision is sent to
  function members(){const h=H();if(!h||!h.doc)return [];const M=h.doc.members||{};const own=h.doc.owners||[];return Object.entries(M).map(([uid,m])=>({uid,n:T(m.n),r:m.r||'',a:m.a||{},b:!!m.b,own:own.includes(uid),me:m===h.member()}))}
  function memberFor(name){const n=T(name).toLowerCase();if(!n)return null;const L=members();const ex=L.find(m=>m.n.toLowerCase()===n);if(ex)return ex;const f=first(name).toLowerCase();const F=L.filter(m=>first(m.n).toLowerCase()===f);return F.length===1?F[0]:null}
  const canAnswer=m=>!!m&&(m.own||(m.b&&['c','e','o'].includes(m.a.hat)));
  const myUid=()=>(members().find(m=>m.me)||{}).uid||'';
  const sentOf=id=>{const r=safe(()=>H().get('phsend~'+id),null);return r&&!r.x&&r.d?r.d:null};
  function inbox(){const h=H();if(!h)return [];const me=meN().toLowerCase(),uid=myUid();return (safe(()=>h.all('phsend'),[])||[]).filter(r=>r.d&&r.d.B&&((uid&&r.d.uid===uid)||T(r.d.to).toLowerCase()===me)).map(r=>r.d).sort((a2,b2)=>(b2.at||0)-(a2.at||0))}
  // answers come back as comments in area hat carrying resp
  let RL={k:null,u:null,L:[]};
  function respListen(){const h=H();if(!h||!h.comments)return;const k=safe(()=>h.id,'')||'';if(RL.k===k)return;if(RL.u)try{RL.u()}catch(x){}RL={k,u:null,L:[]};if(!safe(()=>h.canSee('hat'),false))return;
    RL.u=h.comments.listen('hat',L=>{RL.L=(L||[]).filter(c=>c&&c.resp&&c.resp.did&&!c.del);if(ON())soon()})}
  const respOf=did=>RL.L.filter(c=>c.resp.did===did).sort((a2,b2)=>(b2.resp.at||0)-(a2.resp.at||0))[0]||null;
  // an answer becomes their position on her side, once
  let RAP=0;function respApply(){if(!canEdit()||RAP)return;const s=srec();const last={};RL.L.forEach(c=>{const r=c.resp;if(!last[r.did]||(last[r.did].at||0)<(r.at||0))last[r.did]=r});
    const todo=Object.values(last).filter(r=>!/^scn:/.test(r.did)&&(r.at||0)>((s.rsp||{})[r.did]||0));if(!todo.length)return;RAP=1;const C=sqRun(true);
    smut(z=>{z.rsp=Object.assign({},z.rsp);todo.forEach(r=>{z.rsp[r.did]=r.at||Date.now();const d=C.D.find(y=>y.id===r.did);const m=d&&d.opts.find(x=>x.key===r.k);
      const n=T([r.cost,r.L==='x'&&r.own?'Something else: '+r.own:'',r.note].filter(Boolean).join(' · '));z.pos[r.did]=Object.assign({v:'',n:'',ent:true},z.pos[r.did],{v:m&&!m.gone?m.L:'',n,ent:false,at:r.at||Date.now(),via:1});
      if(d)logPush(z,C,d,`${r.by||first(d.own.p)} answered through the Decision Brief`,r.L==='x'?'Something else':(m?m.L+' · '+m.t:r.t||''),{})})},1);setTimeout(()=>{RAP=0},800)}

  // ---------- Send to <name>
  function sendHTML(C,d,ctx){const w=d.own;if(w.k==='you')return '';const S=sentOf(d.id);const m=memberFor(w.p);const nm=first(w.p);const u=sq();const R=respOf(d.id);const own=safe(()=>H().isOwner(),false);
    if(!m)return `<div class="zf-snd"><span class="zcw">${e(w.p)} isn’t a member of this production</span>${own?`<button type="button" class="zb" data-a="team">Members &amp; Access ›</button>`:''}</div>`;
    if(!canAnswer(m))return `<div class="zf-snd"><span class="zcw">${e(nm)} needs Producer Hat set to Comment to open it</span>${own?`<button type="button" class="zb" data-a="team">Members &amp; Access ›</button>`:''}</div>`;
    const op=u.sndo===d.id+':'+ctx&&canEdit()&&!d.dec;
    return `<div class="zf-snd">${canEdit()&&!d.dec?`<button type="button" class="zb${S?'':' bk'}" data-a="sndo" data-id="${e(d.id)}" data-c="${ctx}">${S?`Sent to ${e(nm)} · ${e(dLong(S.at))} · Resend`:`Send to ${e(nm)}`}</button>`:S?`<span class="zcw">Sent to ${e(nm)} · ${e(dLong(S.at))}</span>`:''}${S?`<span class="zf-sst">${R&&(R.resp.at||0)>=(S.at||0)?`${e(nm)} answered · ${e(dLong(R.resp.at))} · ${e(clk(R.resp.at))}`:`Waiting on ${e(nm)}`}</span>`:''}</div>
      ${op?`<div class="zf-sndp"><label><b>Note to ${e(nm)}</b><input class="zfin" type="text" data-a="sndn" data-id="${e(d.id)}" value="${e(dft('sndn',d.id,(S&&S.note)||`Need your call on this ${d.by!=null?'by '+byS(d):'soon'}.`))}" aria-label="Note to ${e(nm)}"></label><div class="zf-btns"><button type="button" class="zb bk" data-a="sndgo" data-id="${e(d.id)}">Send</button><button type="button" class="zb" data-a="sndx">Cancel</button></div></div>`:''}`}

  // ---------- the Decision Brief's content (plain data: it is also what is sent)
  function brOf(C,d){const b=(C.s.br||{})[d.id]||{};const why0=d.recWhy?`${d.recWhy}.${d.recFlip?' This would change if '+d.recFlip+'.':''}`:'';
    return {rc:b.rc!=null&&(b.rc==='x'||d.opts.some(x=>x.L===b.rc))?b.rc:(d.rec||''),own:dft('dbown',d.id,b.own||''),why:dft('dbwhy',d.id,b.why!=null?b.why:why0)}}
  function ntOf(C,d){const o=C.o;const out=[];const scs=(d.prot.sc||[]).slice().sort((a2,b2)=>scW(o,b2)-scW(o,a2)).slice(0,3);
    if(scs.length)out.push({a:'Story',l:'story',k:'pips',items:scs.map(n=>[`Sc ${n} · ${scSet2(n)}`,scW(o,n)]),cap:d.dec?'':plural(scs.length,'scene')+' it protects'});
    const g=d.goal||{};if(g.k==='min'&&g.day){const L=C.F.dLen(g.day);if(L!=null)out.push({a:'Schedule',l:'sch',k:'dur',v:L,lim:maxDay(),lab:`${dayName(g.day)} · ${hmS(L)}`,cap:L>maxDay()?`Over the ${hmS(maxDay())} day by ${hmS(L-maxDay())}`:''})}
    if(g.k==='level'){const lv=nyuLevel();out.push({a:'Paperwork & NYU',l:'due',k:'chips',items:[[`Level ${g.N} · held in the Brief`,'done'],[`Level ${lv} · now`,'block']],cap:''})}
    if(g.k==='money'&&g.need)out.push({a:'Budget',l:'bud',k:'chips',items:[[`${sqMoney(g.need)} over the cap`,'block']],cap:''});
    const els=(d.prot.el||[]).map(id=>elOf(o,id)).filter(Boolean);if(els.length)out.push({a:'Producer’s Brief',l:'story',k:'chips',items:els.map(x=>[`${x.n}${x.tier?' · '+x.tier:''}`,x.tier==='Fixed'||x.tier==='Protect'?'done':'todo']),cap:''});
    return out.slice(0,4)}
  function briefData(C,d){const o=C.o;const br=brOf(C,d);const O=d.opts.filter(x=>!x.gone);const w=d.own;const to=w.k!=='you'?w.p:(dirFull()||'');
    const ln={};O.forEach(x=>ln[x.L]=laneOf(d,x));const tr=[];
    LORD.forEach(l=>{if(!O.some(x=>ln[x.L][l].length))return;tr.push([l==='bud'?'Cost':LANE[l][0],l,O.map(x=>ln[x.L][l].map(it=>it.w==='Cost'?it.c:it.w&&it.c?`${it.w}: ${it.c}`:it.w||it.c))])});
    if(O.some(x=>x.ess||(x.mlL||[]).length))tr.push(['Requirements','',O.map(x=>[x.ess?(x.essK==='x'?'✕ ':x.essK==='u'||x.essK==='p'||/Misses/.test(x.ess)?'':'✓ ')+x.ess:''].concat((x.mlL||[]).map(m=>`Must land ${m.v===1?'✓':m.v===0?'✕':'?'} “${m.t}”`)).filter(Boolean))]);
    if(O.some(x=>x.askWho))tr.push(['Ask first','',O.map(x=>x.askWho?[x.askWho]:[])]);
    tr.push(['What has to be true','',O.map(x=>mustBe(C,d,x))]);
    const M=moneyOf(C,d);const mon=M?M.L.map(l=>({d:l.d?'Direct cost':'Related cost',acct:l.acct,n:l.n,amt:l.amt==null?'':money(l.amt)+(l.def?' deferred':'')})):[];
    const els=(d.els||[]).map(id=>elOf(o,id)).filter(Boolean);
    const p=`${d.t}.${d.rule?` ${d.rule} is a rule: it isn’t traded, only cleared.`:''}${els.length?` It touches ${els.slice(0,3).map(x=>x.n+(x.tier?' ('+x.tier+')':'')).join(', ')}${els.length>3?' and more':''}.`:''}${d.ciq?` From the Check-In: ${d.ciq}`:''}`;
    return {did:d.id,t:d.t,film:title(),to,from:meN(),at:Date.now(),by:d.by!=null?byS(d):'',k:d.k,rule:d.rule||'',p,nothing:d.nothing||'',nt:ntOf(C,d),
      opts:O.map(x=>({L:x.L,k:x.key,t:x.t,kd:kindWord(x),line:[moneyTxt(d,x)].concat(ln[x.L].sch.slice(0,1).map(it=>it.c||it.w),ln[x.L].story.slice(0,1).map(it=>it.c||it.w)).filter(Boolean).join(' · ')})),
      tr,money:mon,rec:{rc:br.rc,own:br.own,why:br.why}}}
  // drawn with print-safe classes (zp-): the same blocks print, show on screen, and show to the person it is sent to
  const zpLn=l=>`<span class="zp-ln" style="--c:${{story:'#bd5103',sch:'#14666b',bud:'#2c5e34',ppl:'#6d2d62',sent:'#111',due:'#6b4a2b'}[l]||'#111'}">`;
  const zpPips=w=>`<span class="zp-pp">${[1,2,3,4,5].map(i=>`<i${i<=w?' class="f"':''}></i>`).join('')}</span>`;
  function ntH(t,nz){nz=nz||e;let dr='';if(t.k==='pips')dr=t.items.map(([n,w])=>`<div class="zp-pr"><b>${nz(n)}</b>${zpPips(w)}</div>`).join('');
    else if(t.k==='chips')dr=`<div class="zp-chs">${t.items.map(([n,st])=>`<span class="zp-ch ${st}">${nz(n)}</span>`).join('')}</div>`;
    else if(t.k==='dur'){const sc=Math.max(t.v,t.lim)*1.15||1;dr=`<div class="zp-du"><span class="lb">${nz(t.lab)}</span><div class="bar"><i style="width:${Math.min(t.v,t.lim)/sc*100}%"></i>${t.v>t.lim?`<i class="ov" style="left:${t.lim/sc*100}%;width:${(t.v-t.lim)/sc*100}%"></i>`:''}<b style="left:${t.lim/sc*100}%"></b></div></div>`}
    return `<div class="zp-tile">${zpLn(t.l)}${e(t.a)}</span>${dr}${t.cap?`<span class="cap">${e(t.cap)}</span>`:''}</div>`}
  // an amount says which way it goes: + adds cost, − saves
  const amtS=v=>{v=String(v||'');return !v||/^[+−-]/.test(v)?v.replace(/^-/,'−'):/^\$0(\.00)?(\s|$)/.test(v)?v:'+'+v};
  const zpL=L=>{L=(L||[]).map(x=>String(x||'').trim()).filter(Boolean);return L.length>1?`<ul>${L.map(x=>`<li>${e(x)}</li>`).join('')}</ul>`:e(L[0]||'')};
  const dbBy=B=>{const [d,...t]=String(B.by||'').split(' · ');return d?`<b>${/^No date/i.test(d)?e(ttl(d)):'Decide by '+e(d)}</b>${e(t.join(', '))}`:''};
  const ttl=t=>GroveHouse.ttl(t);
  function dbBlocks(B,mode,R,scr){const L=B.opts;const nm=first(B.to)||'the director';const rec=B.rec||{};const rcT=rec.rc==='x'?(T(rec.own)||'Something Else'):(L.find(x=>x.L===rec.rc)?rec.rc+' · '+ttl(L.find(x=>x.L===rec.rc).t):'');const nz=t=>e(String(t||'').replace(/^Sc (?=\S)/,'Scene ').replace(/ · /g,', '));
    const out=mode==='print'&&!scr?[]:[`<div class="zp-hd"><div><h1>Decision Brief</h1><i>${e(B.film)}</i></div><div class="zp-hr">${dbBy(B)}</div></div>`];
    out.push(`<h2 class="zp-ques">${e(ttl(B.t))}</h2><div class="zp-ft">${B.to?`<div><span>For</span> ${e(B.to)}</div>`:''}<div><span>From</span> ${e(B.from)}</div></div>`);
    const h2=t=>`<h2 class="zp-h2">${t}</h2>`;
    out.push(h2('The Problem'),`<p class="zp-p zp-prob">${e(B.p)}</p>`);
    if(B.nothing||B.nt.length){out.push(h2('If Nothing Is Decided'));if(B.nothing)out.push(`<p class="zp-p">${e(B.nothing)}</p>`);if(B.nt.length)out.push(`<div class="zp-tiles">${B.nt.map(t=>ntH(t,nz)).join('')}</div>`)}
    out.push(h2('The Options'),`<div class="zp-opts" style="grid-template-columns:repeat(${Math.min(3,Math.max(1,L.length))},minmax(0,1fr))">${L.map(x=>`<div><b>${x.L} · ${e(ttl(x.t))}</b>${x.kd?`<span class="zp-kd">${e(ttl(x.kd))}</span>`:''}${x.line?zpL(x.line.split(' · ')):''}</div>`).join('')||'<div>No Options Yet</div>'}</div>`);
    if(L.length)out.push(h2('Trade-Offs'),`<table class="zp-t zp-tot"><thead><tr><th></th>${L.map(x=>`<th${x.L===rec.rc?' class="rec"':''}>Option ${x.L}</th>`).join('')}</tr></thead><tbody>${B.tr.map(([n,l,cells])=>`<tr><td>${l?zpLn(l)+e(ttl(n))+'</span>':`<b>${e(ttl(n))}</b>`}</td>${cells.map(c=>`<td>${zpL(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
    if((B.money||[]).length)out.push(`<table class="zp-t zp-mon"><thead><tr><th>Budget Lines Affected</th><th>Account</th><th>Kind</th><th>Amount</th></tr></thead><tbody>${B.money.map(m=>`<tr><td><b>${e(m.n)}</b></td><td>${e(m.acct)}</td><td>${e(ttl(m.d))}</td><td><b>${e(amtS(m.amt))}</b></td></tr>`).join('')}</tbody></table>`);
    out.push(h2('My Recommendation'),`<div class="zp-rec"><b>${e(rcT||'Not Chosen Yet')}</b>${rec.why?`<p>${e(rec.why)}</p>`:''}<span>${e(B.from)}</span></div>`);
    out.push(h2(`${e(nm)}’s Response`));
    if(mode==='print')out.push(`<div class="zp-resp hk"><div class="zp-cbx">${L.map(x=>`<span><i></i>${x.L}</span>`).join('')}<span><i></i>Something Else</span></div><div class="zp-lnr"><b>What It Costs Creatively</b><i></i><i></i></div><div class="zp-lnr"><b>Notes</b><i></i><i></i></div><div class="zp-sgl"><span>${e(B.to||'')}</span><span>Date</span></div></div>`);
    else if(R)out.push(`<div class="zp-resp done"><b>✓ ${e(R.by||nm)} answered · ${e(atS(R.at))} · ${e(clk(R.at))}</b><p>${R.L==='x'?'Something else'+(R.own?': '+e(R.own):''):e(R.L+' · '+(R.t||''))}${R.cost?' · “'+e(R.cost)+'”':''}${R.note?'<br>'+e(R.note):''}</p>${mode==='resp'?`<button type="button" class="zb" data-a="rspagain" data-id="${e(B.did)}">Change my answer</button>`:''}</div>`);
    else{const live=mode==='resp';const dis=live?'':' disabled';const K='rsp:'+B.did;const pk=dft('rspk',B.did,'');
      out.push(`<div class="zp-resp live"><div class="zp-rr">${L.map(x=>`<label><input type="radio" name="${e(K)}" value="${x.L}" data-a="rspk" data-id="${e(B.did)}"${pk===x.L?' checked':''}${dis}> ${x.L} · ${e(x.t)}</label>`).join('')}<label><input type="radio" name="${e(K)}" value="x" data-a="rspk" data-id="${e(B.did)}"${pk==='x'?' checked':''}${dis}> Something else</label></div>
        ${pk==='x'?`<label class="zp-fl"><b>What you’d do</b><input type="text" data-a="rspo" data-id="${e(B.did)}" value="${e(dft('rspo',B.did,''))}" aria-label="What you’d do"${dis}></label>`:''}
        <label class="zp-fl"><b>What it costs creatively</b><textarea data-a="rspc" data-id="${e(B.did)}" aria-label="What it costs creatively"${dis}>${e(dft('rspc',B.did,''))}</textarea></label><label class="zp-fl"><b>Notes</b><textarea data-a="rspn" data-id="${e(B.did)}" aria-label="Notes"${dis}>${e(dft('rspn',B.did,''))}</textarea></label>
        ${live?`<button type="button" class="zb bk" data-a="rspgo" data-id="${e(B.did)}"${pk?'':' disabled'}>Send My Response</button>`:''}</div>`)}
    return out}

  // ---------- full page pieces
  function fuseH(d){return `<div class="zf-fz${band(d)==='Today'?' now':''}"><b>Decide by</b><span class="big">${d.by==null?'No date':e(byS(d))}</span>${d.by!=null&&d.h>=0?`<div class="bar"><i style="width:${Math.max(0,Math.min(100,d.h/d.lead*100))}%"></i></div><b>${e(leftS(d))}${d.evl?' · '+e(d.evl):''}</b>`:d.h<0?'<b class="zf-late">Passed</b>':''}</div>`}
  // a day over 12 hours, or too many shoot days: the days as bars against the day limit, and what the option picked does to them
  function dayBars(C,d,x){const g=d.goal||{};const isLen=g.k==='min'&&/^len:/.test(d.id);const isDays=d.id==='days';if(!isLen&&!isDays)return '';const F=C.F;const MX=maxDay();
    const R=x&&x.R;const E1=R&&(R.E1||(R.many&&R.many.length&&R.many[R.many.length-1].E1));const lim=isDays?limEl(C.o,'lim:days',/^\d+\s+shoot days?$/i):null;const N=lim?parseInt(lim.n,10):0;
    const days=F.dk.filter(k=>F.upcoming(k)&&(dayScs(k).length||F.dLen(k)!=null));if(!days.length)return '';
    const rows=days.map(k=>{const b=F.dLen(k)||0;const a2=E1?dLenOf(E1,k):b;return {k,b,a:a2==null?0:a2,past:isDays&&N&&F.dk.indexOf(k)>=N}});const top=Math.max(MX+120,...rows.map(r=>Math.max(r.b,r.a)+30));const P=m=>Math.max(0,Math.min(100,m/top*100));
    const ticks=[];for(let h=0;h*60<=top;h+=2)ticks.push(h);
    return `<div class="zf-days" role="img" aria-label="Shoot day lengths against the ${hmS(MX)} day"><div class="zf-dax"><span>Day</span><span class="tk">${ticks.map(h=>`<i style="left:${P(h*60)}%">${h} hr</i>`).join('')}</span><span>Length</span></div>${rows.map(r=>{const lo=Math.min(r.b,r.a),ch=Math.abs(r.a-r.b)>=1;
      return `<div class="zf-dr${r.past?' past':''}"><span class="n">${e(dayName(r.k))}${F.dIso(r.k)?' · '+e(dWk(isoTs(F.dIso(r.k),0))):''}${r.past?'<small>Past the Fixed count</small>':''}</span><span class="tr"><span class="seg" style="width:${P(Math.min(lo,MX))}%"></span>${lo>MX?`<span class="ov" style="left:${P(MX)}%;width:${P(lo)-P(MX)}%"></span>`:''}${ch&&r.a>r.b?`<span class="add${r.a>MX?' bad':''}" style="left:${P(r.b)}%;width:${P(r.a)-P(r.b)}%"></span>`:''}${ch&&r.a<r.b?`<span class="cut" style="left:${P(r.a)}%;width:${P(r.b)-P(r.a)}%"></span>`:''}<b class="lim" style="left:${P(MX)}%"></b></span><span class="v${r.a>MX?' r':''}">${ch?`<s>${e(hmS(r.b))}</s> → ${e(hmS(r.a))}${r.b>MX&&r.a<=MX?' ✓':''}`:e(hmS(r.b))}</span></div>`}).join('')}</div>`}
  // the NYU level strip: the chart's level and its date, never "approved"
  function lvStrip(C,d,x){const g=d.goal||{};if(g.k!=='level')return '';const lv=nyuLevel();const N=g.N;const R=x&&x.R;let after=null;
    if(R){const rs=R.many||[R];const ch={};rs.forEach(r=>{if(r&&r.lv&&r.sc!=null)ch[String(r.sc)]=r.lv.sa});after=Math.max(0,...scKeys().map(sc=>ch[sc]!=null?ch[sc]:safe(()=>GroveSpecial.scLevel(sc),0)))}
    const due={2:safe(()=>GroveSpecial.paDue(),''),3:safe(()=>GroveSpecial.rmDue(),'')};const LB={1:'No special scenes',2:'Production Advisor',3:'Risk Management'};
    return `<div class="zf-lvl">${[1,2,3].map(n=>`<div class="${n===lv?'cur':''}${n>N&&n===lv?' over':''}${after!=null&&n===after&&after!==lv?' to':''}"><h3>Level ${n}${n===lv?' · now':''}</h3><span>${LB[n]}</span>${n===N?'<span class="zcw">Held in the Brief</span>':''}${due[n]&&n>1?`<span class="${due[n]<C.F.td?'zf-cl':'zf-du'}">${due[n]<C.F.td?'Window closed ':'Due '}${e(dS(due[n]))}</span>`:''}${after!=null&&n===after&&after!==lv?`<span class="zrl">Option ${e(x.L)}</span>`:''}</div>`).join('')}</div>`}
  function fpMoney(C,d,ed){const need=needCov(d);if(!need)return '';const L=selOf(d),x=optOf(d,L),p=posOf(C,d),w=d.own,dn=d.dec;const c=C.s.cov[d.id]||{},got=covT(C,d);
    const head=dn?`${e(L)} · ${e(x.t)} · ${got>=need?'Covered':'Money to cover'}`:w.k!=='you'&&p.v===L?`${e(first(w.p))} picked: ${e(x.t)} · Confirm the Money`:`${e(L)} · ${e(x.t)} · Confirm the Money`;
    const items=covItems(C,d).filter(([g,Li])=>Li.length);const ons=items.flatMap(([g,Li])=>Li).filter(it=>c[it.key]);const sc=Math.max(got,need)||1;
    return `<div class="zf-mon"><div class="zf-mh"><h3>${head}</h3>${w.k!=='you'&&p.v===L&&p.at?`<span>${p.ent?'Entered by '+e(meN())+' after talking with '+e(first(w.p)):e(first(w.p))+'’s own answer'} · ${e(dLong(p.at))}</span>`:''}</div>
      <div class="zf-mb"><div><b class="zf-mt">Ways to cover ${sqMoney(need)} · in Brief order</b>${items.map(([g,Li])=>`<div class="zcvh">${g==='Gives first'||g==='Flex'?tmark(g):e(g)}</div>`+Li.map(it=>`<label class="zcv"><input type="checkbox" data-a="cov" data-id="${e(d.id)}" data-k="${e(it.key)}"${c[it.key]?' checked':''}${dn||!ed?' disabled':''} aria-label="Cover from ${e(it.t)}"><span><b>${e(it.t)}</b><small>${e(it.a)}${it.ask?' · ask first':''}</small></span><span class="amt">−${sqMoney(it.amt)}</span></label>`).join('')).join('')||'<p>Nothing in Gives first, Structure, Flex or contingency can cover it.</p>'}
        ${(d.never||[]).length?`<div class="zcvh">${tmark('Protect')} never offered</div>${d.never.map(it=>`<div class="zcv lock"><span></span><span><b>${e(it.t)}</b><small>${e(it.a)}</small></span><span class="amt">held</span></div>`).join('')}`:''}</div>
        <div class="zf-meter"><b>Covered</b><span class="big">${sqMoney(Math.min(got,need))} of ${sqMoney(need)}</span><div class="bar">${ons.map((it,i)=>`<i style="width:${it.amt/sc*100}%">${i+1}</i>`).join('')}${got<need?`<i class="gap" style="width:${(need-got)/sc*100}%">?</i>`:''}</div>
          <div class="zf-key">${ons.map((it,i)=>`<div><span class="mk">${i+1}</span><span>${e(it.t)}</span><b>${sqMoney(it.amt)}</b></div>`).join('')}${got<need?`<div class="zf-kg"><span class="mk gap"></span><span>Still to find</span><b>${sqMoney(need-got)}</b></div>`:''}<div class="zf-kt"><span></span><span>${got>=need?(got>need?'Covered · '+sqMoney(got-need)+' to spare':'Fully covered'):'Covered so far'}</span><b>${sqMoney(got)}</b></div></div></div></div></div>`}
  function optHead(C,d,x,ed){const sel=selOf(d)===x.L,dn=d.dec,p=posOf(C,d);const pick=d.own.k!=='you'&&p.v===x.L;
    return `<button type="button" class="oh${sel?' sel':''}${x.gone?' gone':''}${x.kind==='asked'?' sgd':''}${x.kind==='fbk'?' fbk':''}" data-a="opt" data-id="${e(d.id)}" data-l="${x.L}"${x.gone||dn||!ed?' disabled':''} aria-pressed="${sel}"><span class="kt">${kindTag(x)}</span><h3>${x.L} · ${e(x.t)}</h3><span class="lb">${d.rec===x.L?'<span class="zrl">Recommended</span>':''}${pick?`<span class="zrl">${e(first(d.own.p))}’s pick</span>`:''}${x.askWho?`<span class="zcw">Ask first · ${e(first(x.askWho))}${askDone(C,d,x)?' ✓':''}</span>`:''}</span>${x.gone?`<span class="zf-gn">${e(x.gone)}</span>`:`<span class="pv">${dn?(sel?'Picked':''):sel?'Previewing':'Preview'}</span>`}</button>`}
  function optGrid(C,d,ed){const O=d.opts;if(!O.length)return '<p class="zempty">No options yet.</p>';const ln={};O.forEach(x=>ln[x.L]=laneOf(d,x));const S=selOf(d);
    const lanes=LORD.filter(l=>(d.lanes||[]).includes(l)||O.some(x=>ln[x.L][l].length));let h=`<div class="c0">Option</div>`+O.map(x=>optHead(C,d,x,ed)).join('');
    lanes.forEach(l=>{h+=`<div class="lh"><span class="zln ${LANE[l][1]}">${l==='bud'?'Budget':LANE[l][0]}</span></div>`+O.map(x=>`<div class="${x.L===S?'sel':''}${x.gone?' gone':''}">${ln[x.L][l].map(itemH).join('')||'<span class="zf-nc">No change</span>'}</div>`).join('')});
    if(O.some(x=>x.ess||(x.mlL||[]).length))h+=`<div class="lh">Requirements</div>`+O.map(x=>`<div class="${x.L===S?'sel':''}${x.gone?' gone':''}"><div class="zf-req">${essH(x)}${mlH(x)}</div></div>`).join('');
    h+=`<div class="lh">What has to be true</div>`+O.map(x=>`<div class="zf-wt${x.L===S?' sel':''}${x.gone?' gone':''}">${mustBe(C,d,x).map(t=>`<span>${e(t)}</span>`).join('')}</div>`).join('');
    return `<div class="zf-gw"><div class="zf-og" style="grid-template-columns:128px repeat(${O.length},minmax(${O.length>3?190:210}px,1fr))">${h}</div></div>`}
  function optCards(C,d,ed){const O=d.opts;if(!O.length)return '<p class="zempty">No options yet.</p>';const S=selOf(d);const g=d.goal||{};const MX=maxDay();
    return `<div class="zf-cards">${O.map(x=>{const sel=x.L===S;const ln=laneOf(d,x);const p=posOf(C,d);let badge='';
      if(g.k==='min'&&g.day&&x.R){const E1=x.R.E1||(x.R.many&&x.R.many.length&&x.R.many[x.R.many.length-1].E1);const af=dLenOf(E1,g.day);if(af!=null)badge=`<span class="zf-bdg${af>MX?' r':''}">${e(dayName(g.day))} → ${e(hmS(af))}${af<=MX?' ✓':''}</span>`}
      if(g.k==='level'&&x.R){const rs=x.R.many||[x.R];const ch={};rs.forEach(r=>{if(r&&r.lv&&r.sc!=null)ch[String(r.sc)]=r.lv.sa});const af=Math.max(0,...scKeys().map(sc=>ch[sc]!=null?ch[sc]:safe(()=>GroveSpecial.scLevel(sc),0)));badge=`<span class="zf-bdg${af>g.N?' r':''}">${af<=g.N?'Stays':'Still'} Level ${af}</span>`}
      return `<button type="button" class="zf-oc${sel?' on':''}${x.kind==='fbk'?' fbk':''}${x.kind==='asked'?' sgd':''}${d.rec===x.L?' rec':''}${x.gone?' gone':''}" data-a="opt" data-id="${e(d.id)}" data-l="${x.L}"${x.gone||d.dec||!ed?' disabled':''} aria-pressed="${sel}"><span class="kt">${kindTag(x)}${d.own.k!=='you'&&p.v===x.L?`<span class="zrl">${e(first(d.own.p))}’s pick</span>`:''}</span><h3>${x.L} · ${e(x.t)}</h3>${badge}${x.askWho?`<span class="zcw">Ask first · ${e(first(x.askWho))}${askDone(C,d,x)?' ✓':''}</span>`:''}${x.gone?`<span class="zf-gn">${e(x.gone)}</span>`:''}
        ${LORD.filter(l=>ln[l].length).map(l=>`<p><span class="zln ${LANE[l][1]}">${l==='bud'?'Budget':LANE[l][0]}</span> ${ln[l].slice(0,2).map(it=>e(it.c?(it.w&&!/^(Cost|Change)$/.test(it.w)?it.w+': ':'')+it.c:it.w)).join(' · ')}</p>`).join('')}
        ${x.ess||(x.mlL||[]).length?`<div class="zf-req">${essH(x)}${mlH(x)}</div>`:''}<div class="zf-wt"><b>What has to be true</b>${mustBe(C,d,x).map(t=>`<span>${e(t)}</span>`).join('')}</div>${d.rec===x.L?'<span class="zrl zf-rcl">Recommended</span>':''}</button>`}).join('')}</div>`}
  function prevLine(C,d){const L=selOf(d),x=optOf(d,L);if(!x||d.dec)return '';const ln=laneOf(d,x);const p=posOf(C,d);const ov=d.own.k!=='you'&&d.creative&&p.v&&p.v!==L;
    const bits=[moneyTxt(d,x)].concat(...LORD.filter(l=>l!=='bud').map(l=>ln[l].slice(0,1).map(it=>it.c||it.w))).filter(Boolean).slice(0,4);
    return `<div class="zf-prev"><span><b>${e(L)} · ${e(x.t)}.</b> ${e(bits.join(' · '))}${bits.length?'.':''}${ov?` Choosing it overrides ${e(first(d.own.p))}’s pick, so it needs a reason.`:''}</span>${d.own.k!=='you'?`<button type="button" class="zlnk" data-a="fpv" data-v="shared">${ov?`Decide ${e(L)} on the Shared View ›`:'Shared View ›'}</button>`:''}</div>`}
  function recBox(d){if(d.dec||!d.rec)return '';const x=optOf(d,d.rec);if(!x)return '';return `<div class="zf-rec"><span class="zrl">Recommended</span><div><b>${e(x.L)} · ${e(x.t)}</b>${d.recWhy?` ${e(d.recWhy)}.`:''}${d.recFlip?` <b>This would change if</b> ${e(d.recFlip)}.`:''}</div></div>`}
  function decBar(C,d,ed){if(d.dec||!ed||!d.opts.length)return '';const L=selOf(d),x=optOf(d,L);
    return `<div class="zf-bar"><div class="zf-bs"><b>Selected · ${e(L)} · ${e(x?x.t:'')}</b>${x&&x.kind==='fbk'?'<span class="zfbl">Fallback · only if necessary</span>':''}${x&&x.rx&&x.rx.sc&&(x.rx.blk||[]).length&&window.GroveScn?`<button type="button" class="zlnk" data-a="toscn" data-id="${e(d.id)}" data-l="${e(L)}">Test in Scenarios ›</button>`:''}</div>${callBlock(C,d,ed)}</div>`}
  function dsBanner(C,d,ed){const dn=d.dec;if(!dn)return '';const x=optOf(d,dn.L);return `<div class="zf-ds"><span>✓ Decided · ${e(dn.L)} · ${e((x||{}).t||dn.t||'')}${dn.at?' · '+e(dLong(dn.at)):''}</span><button type="button" class="zlnk" data-a="golog">Decision Log ›</button>${ed&&x&&x.rx&&x.rx.sc&&(x.rx.blk||[]).length&&window.GroveScn?`<button type="button" class="zb" data-a="toscn" data-id="${e(d.id)}" data-l="${e(dn.L)}">Apply in Scenarios ›</button>`:''}${ed?`<button type="button" class="zb" data-a="reo" data-id="${e(d.id)}">Reopen</button>`:''}</div>`}
  function fpHead(C,d,ed,v){const w=d.own;const fix=(d.id==='days'||/^len:/.test(d.id))?limEl(C.o,'lim:days',/^\d+\s+shoot days?$/i):null;
    return `<div class="zf-dh"><div><h1>${e(d.t)}${v==='shared'?' · Shared View':''}</h1><div class="zf-tags">${tk(d.k)}<span class="zow">${ownLine(w)}</span>${d.rule?`<span class="zcw">${e(d.rule)}</span>`:''}${(d.lanes||[]).map(l=>`<span class="zln ${LANE[l][1]}">${LANE[l][0]}</span>`).join('')}${fix&&fix.tier==='Fixed'?`<span class="zf-fixd">${e(fix.n)} · Fixed</span>`:''}</div>
      ${d.prot.el.length||(d.prot.sc||[]).length?`<div class="zprot"><b>Protects</b>${d.prot.el.map(id=>elChip(C,id)).join('')}${scTop(C,d)}</div>`:''}
      <div class="zf-acts">${v!=='shared'&&w.k!=='you'?`<button type="button" class="zb" data-a="fpv" data-v="shared">Shared View ›</button>`:''}<button type="button" class="zb" data-a="godb" data-id="${e(d.id)}">Decision Brief ›</button></div>${sendHTML(C,d,v==='shared'?'s':'p')}
      ${d.nothing&&!d.dec?`<div class="zf-nothing${d.k==='gate'?' r':''}"><b>If nothing is decided:</b> ${e(d.nothing)}</div>`:''}</div>${fuseH(d)}</div>`}
  function fpPage(C,d){const ed=canEdit();const u=sq();const fp=u.fp;const x=optOf(d,selOf(d));const back=fp.from==='l'?'‹ Decision Log':fp.from==='n'?'‹ '+AWP:'‹ The Squeeze';
    const gate=d.k==='gate';const body=gate||isPh()?optCards(C,d,ed):optGrid(C,d,ed);
    return `<button type="button" class="zf-back" data-a="fpback">${back}</button>${fpHead(C,d,ed,'page')}${dsBanner(C,d,ed)}${lvStrip(C,d,x)}${dayBars(C,d,x)}${fpMoney(C,d,ed)}${body}${prevLine(C,d)}${recBox(d)}${decBar(C,d,ed)}`}
  // the shared view: their side outlined with their name, hers solid black, the option letters between
  function svPage(C,d){const ed=canEdit();const w=d.own;const p=posOf(C,d);const dn=d.dec;const S=selOf(d);const dis=dn||!ed?' disabled':'';const O=d.opts.filter(x=>!x.gone);const R=respOf(d.id);const nm=first(w.p);const role=(memberFor(w.p)||{}).r||(T(w.p)===T(dirFull())?'Director':'');
    const rows=O.map(x=>{const ln=laneOf(d,x);const sum=[moneyTxt(d,x)].concat(...['sch','ppl'].map(l=>ln[l].slice(0,1).map(it=>it.c||it.w))).filter(Boolean).join(' · ');const their=p.v===x.L;
      return `<div class="row"><div class="ls${their?' pick':''}"><button type="button" class="zf-svb" data-a="svl" data-id="${e(d.id)}" data-l="${x.L}"${dis} aria-pressed="${their}"><b>${e(x.t)}</b></button>${their?`${p.n?`<span class="q2">“${e(p.n)}”</span>`:''}<span class="zrl">${e(nm)}’s pick</span>`:''}</div><div class="op">${x.L}</div><button type="button" class="rs${x.L===S?' rpick':''}" data-a="opt" data-id="${e(d.id)}" data-l="${x.L}"${dis} aria-pressed="${x.L===S}"><b>${e(x.t)}</b>${sum?`<span>${e(sum)}</span>`:''}${x.L===S?`<b class="yc">${dn?'Decided':'Your call'}</b>`:''}</button></div>`}).join('');
    const cs=callState(C,d);const st=dn?`Decided · ${dn.L} · both positions logged`:!p.v?`Waiting on ${nm}’s ${w.k==='their'?'call':'view'}`:p.v===S?`Same as ${nm} · no reason needed`:d.creative&&w.k==='joint'?`Overriding ${nm}’s creative call · reason required`:w.k==='their'?`It’s ${nm}’s call: pick ${p.v}`:`Different from ${nm}’s view`;
    return `<button type="button" class="zf-back" data-a="fpv" data-v="page">‹ ${e(d.t)}</button>${fpHead(C,d,ed,'shared')}${dsBanner(C,d,ed)}
      ${R?`<div class="zf-resp"><span>${e(R.resp.by||nm)} answered through the Decision Brief · ${R.resp.L==='x'?'Something else'+(R.resp.own?': '+e(R.resp.own):''):e(R.resp.L+' · '+(R.resp.t||''))}${R.resp.cost?' · “'+e(R.resp.cost)+'”':''}</span><span>${e(dLong(R.resp.at))} · ${e(clk(R.resp.at))}</span></div>`:''}
      <div class="zf-sv"><div class="hd l"><h3>${e(w.p)}${role?`<span class="nm">${e(role)}</span>`:''}</h3><label class="ent"><input type="checkbox" data-a="pose" data-id="${e(d.id)}"${p.ent?' checked':''}${dis}> Entered by ${e(meN())} after talking</label>${p.v&&p.at?`<span class="dt">${e(dLong(p.at))} · ${e(clk(p.at))}</span>`:''}${p.v?`<input class="zfin" type="text" data-a="posn" data-id="${e(d.id)}" value="${e(dft('posn',d.id,p.n))}" placeholder="In ${e(nm)}’s words" aria-label="${e(nm)}’s reason"${dis}>`:''}</div><div class="mid"></div><div class="hd r"><h3>Producer · ${e(meN())}</h3><span>Money, schedule, people</span></div>${rows}</div>
      <div class="zf-svb2"><b>${d.creative&&w.k==='joint'?'Creative call · the director’s pick leads':w.k==='their'?`${e(nm)}’s call`:`Check with ${e(nm)}`}</b><span class="${cs.wait&&!dn?'zf-stw':''}">${e(st)}</span></div>${decBar(C,d,ed)}`}
  // what the person it was sent to sees (signed in, Producer Hat at Comment)
  function rcvPage(C,id){const S=inbox().find(z=>z.did===id);if(!S)return `<button type="button" class="zf-back" data-a="fpback">‹ The Squeeze</button><p class="zempty">This decision isn’t shared with you anymore.</p>`;const R=respOf(id);const mine=R&&(R.resp.at||0)>=(S.at||0)&&!sq().again?R.resp:null;
    return `<button type="button" class="zf-back" data-a="fpback">‹ The Squeeze</button>${S.note?`<div class="zf-note"><b>${e(S.by)}:</b> ${e(S.note)}</div>`:''}<div class="zp-sheet zp-db" style="${GroveHouse.vars()}">${dbBlocks(S.B,'resp',mine).join('')}</div>`}
  function inboxBox(){return inboxBox0()+safe(()=>GroveScn.inboxHTML(),'')}
  function inboxBox0(){const L=inbox();if(!L.length)return '';return `<div class="zf-inbox"><h4>Sent to You <span>${L.length}</span></h4>${L.map(S=>{const R=respOf(S.did);const done=R&&(R.resp.at||0)>=(S.at||0);return `<div class="zf-inr"><b>${e(S.B.t)}</b><span>from ${e(S.by)}${S.B.by?' · decide by '+e(S.B.by):''}</span><span class="${done?'zf-ok':'zst'}">${done?'✓ Answered':'Waiting on you'}</span><button type="button" class="zb" data-a="rcv" data-id="${e(S.did)}">Open ›</button></div>`}).join('')}</div>`}

  // ---------- Reports · Decision Brief
  function dbHTML(){const C=sqRun(true);const u=sq();const ed=canEdit();const L=C.D.slice().sort((a2,b2)=>(a2.dec?1:0)-(b2.dec?1:0)||cmpD(C)(a2,b2));
    const head=`<div class="zhd"><h1>Decision Brief</h1></div>`;if(!L.length)return `<div class="sqz">${head}${inboxBox()}<p class="zempty">Nothing to brief yet.</p></div>`;
    const d=L.find(x=>x.id===u.dbid)||L.find(x=>!x.dec)||L[0];u.dbid=d.id;const B=briefData(C,d);const br=B.rec;const v=u.dbv==='link'&&d.own.k!=='you'?'link':'print';const nm=first(d.own.k!=='you'?d.own.p:dirFull())||'the director';const R=respOf(d.id);
    const tool=`<div class="zf-dbt"><label><b>Decision</b><select data-a="dbsel" aria-label="Decision">${L.map(x=>`<option value="${e(x.id)}"${x.id===d.id?' selected':''}>${x.dec?'✓ ':''}${e(x.t)}</option>`).join('')}</select></label>
      <div class="zf-dbr"><b>Your Recommendation</b>${B.opts.map(x=>`<label><input type="radio" name="zdbrc" value="${x.L}" data-a="dbrc" data-id="${e(d.id)}"${br.rc===x.L?' checked':''}${ed?'':' disabled'}> ${x.L} · ${e(x.t)}</label>`).join('')}<label><input type="radio" name="zdbrc" value="x" data-a="dbrc" data-id="${e(d.id)}"${br.rc==='x'?' checked':''}${ed?'':' disabled'}> Something else</label>${br.rc==='x'?`<input class="zfin" type="text" data-a="dbown" data-id="${e(d.id)}" value="${e(br.own)}" placeholder="Your own solution" aria-label="Your own solution"${ed?'':' disabled'}>`:''}</div>
      <label><b>Your Reason</b><textarea class="zfin" data-a="dbwhy" data-id="${e(d.id)}" aria-label="Your reason"${ed?'':' disabled'}>${e(br.why)}</textarea></label>
      ${d.own.k!=='you'?`<div class="zchips">${[['print','Printed Page'],['link',`What ${nm} Sees`]].map(([k,n])=>`<button type="button" class="zchip${v===k?' on':''}" data-a="dbv" data-k="${k}">${e(n)}</button>`).join('')}</div>`:''}
      <div class="zf-btns"><button type="button" class="zb bk" data-a="dbprint" data-id="${e(d.id)}">Print</button><button type="button" class="zb" data-a="dbopen" data-id="${e(d.id)}">Open the Decision ›</button></div><div class="zf-bw">${GroveHouse.toggles()}</div>${sendHTML(C,d,'b')}</div>`;
    return `<div class="sqz">${head}${inboxBox()}<div class="zf-dbw">${tool}<div class="zp-sheet zp-db" id="zfDbPage" style="${GroveHouse.vars()}">${dbBlocks(B,v,v==='link'&&R?R.resp:null,1).join('')}</div></div></div>`}
  const dbSrc=id=>()=>{const C=sqRun(true);const d=C.D.find(x=>x.id===id);if(!d)return {h:'',sel:[]};const B=briefData(C,d);
    return {h:GroveHouse.wrap({t:'Decision Brief',r:dbBy(B)},dbBlocks(B,'print').join(''),'zp-db'),sel:[['db','Decision Brief']],opt:{bw:!!wmCfgB().bw,prep:''},file:typeof groveFile==='function'?groveFile('Decision Brief '+d.t.replace(/[^A-Za-z0-9 ]+/g,' ').split(/\s+/).filter(Boolean).slice(0,4).join(' ')):'Decision Brief'}};

  // ---------- Reports · The Squeeze Report (one page summary; detail pages one click away)
  function repBlocks(C,full){const o=C.o,F=C.F;const O=sqOpen(C).sort(cmpD(C));const near=O.filter(d=>band(d)!=='Later');const Q=qSort(C);const ct=contOf(C),S=slackOf(C),bks=bksOf(C);const out=[];
    const gaps=bks.filter(b=>b[1]==='g').length;const unown=Q.filter(q=>!q.own&&!q.done).length;
    out.push(`<div class="zp-rh"><h1>${fan('zp-fan')}<em>The Squeeze</em></h1><b>${e(dayLine(C))}</b></div>`,`<div class="zp-film">${e(title())}</div>`);
    out.push(`<div class="zp-cnt"><span>${plural(O.length,'open decision')}</span><span>${plural(O.filter(d=>d.k==='gate').length,'hard stop')}</span><span>${plural(Q.filter(q=>!q.done).length,'quick fix','quick fixes')}${unown?` · <b class="ak">${unown} no owner</b>`:''}</span><span>${plural(gaps,'backup gap')}</span></div>`);
    const rv=[];if(ct&&ct.tot>0)rv.push(`<div class="zp-rv${ct.left?'':' a'}"><div class="zp-rvh">${zpLn('bud')}Free Contingency</span><b>${money(ct.free)}</b></div><div class="zp-rvh"><span>Left After Risks</span><b>${sqMoney(ct.left)}</b></div><div class="zp-rvb"><i style="width:${ct.left/ct.tot*100}%;background:#2c5e34"></i><i class="held" style="width:${ct.held/ct.tot*100}%"></i><i style="width:${ct.floor/ct.tot*100}%;background:#111"></i></div><div class="zp-rvx">${sqMoney(ct.tot)} total · ${ct.held?sqMoney(ct.held)+' set aside · ':''}${sqMoney(ct.floor)} floor</div></div>`);
    if(S.length){const MX=maxDay(),P=m=>Math.max(0,Math.min(100,(m-MX+240)/360*100));rv.push(`<div class="zp-rv${S.some(s=>s[1]<0)?' r':S.some(s=>s[1]<30)?' a':''}"><div class="zp-rvh">${zpLn('sch')}Schedule Slack</span><b>${S.some(s=>s[1]<0)?'Over '+hmS(MX):'Every day fits'}</b></div>${S.map(([dk,m])=>`<div class="zp-rsl"><span>${e(dayName(dk))}</span><span class="zp-rtr"><i style="width:${P(MX-m)}%;background:${m<0?'#c0000f':m<30?'#e3a400':'#111'}"></i><b style="left:${P(MX)}%"></b></span><span class="${m<0?'zp-red':''}">${m<0?'over '+hmS(-m):hmS(m)+' left'}</span></div>`).join('')}</div>`)}
    if(bks.length){const bw=x=>Math.max(1,impOf(o,x)||0);const wt=bks.reduce((a2,b)=>a2+bw(b[0]),0)||1;const pct=Math.round(bks.filter(b=>b[1]==='c').reduce((a2,b)=>a2+bw(b[0]),0)/wt*100);rv.push(`<div class="zp-rv${gaps?' a':''}"><div class="zp-rvh">${zpLn('story')}Backup Coverage</span><b>${gaps?plural(gaps,'gap'):'Covered'}</b></div><div class="zp-rvb">${['c','ac','g'].map(s=>{const w2=bks.filter(b=>b[1]===s).reduce((a2,b)=>a2+bw(b[0]),0);return w2?`<i class="${s}" style="width:${w2/wt*100}%"></i>`:''}).join('')}</div><div class="zp-rvx">${pct}% of what you protect has a Plan B</div></div>`)}
    if(rv.length)out.push(`<h2 class="zp-h2b">Reserves</h2>`,`<div class="zp-rsv">${rv.join('')}</div>`);
    const row=d=>{const r=optOf(d,d.rec);const fit=r&&r.fit?r.fit.filter(f=>f.lv==='E').slice(0,3):[];const w=d.own;
      return `<tr><td><span class="zp-tk ${d.k}">${kname(d.k)}</span></td><td><span class="zp-av ${w.k==='you'?'you':w.k}">${e(ini(w.k==='you'?meN():w.p))}</span></td><td><b>${e(d.t)}</b>${fit.length?`<div class="zp-rq">${fit.map(f=>`<span class="zp-req${f.v==='x'?' x':''}">${f.v==='m'?'✓':f.v==='x'?'✕':f.v==='c'?'≈':'?'} ${e(f.n)}</span>`).join('')}</div>`:''}</td><td class="zp-by">${e(d.by==null?'No date':d.h<0?'Passed':band(d)==='Today'?(d.noTime?'Today':'Today · '+clk(d.by)):d.h<48?'by '+(d.noTime?dWk(d.by):clk(d.by)+' '+dWk(d.by)):Math.round(d.h/24)+' days')}${d.by!=null&&d.h>=0?`<div class="zp-fb"><i style="width:${Math.max(0,Math.min(100,d.h/d.lead*100))}%"></i></div>`:''}</td><td>${r&&d.rec?`<span class="zp-rl">Recommended</span> ${e(d.rec)} · ${e(r.t)}`:''}</td></tr>`};
    out.push(`<h2 class="zp-h2b">Open Decisions</h2>`,`<table class="zp-t zp-dt"><tbody>${['Today','Next 48 Hours','This Week'].map(b=>{const L=near.filter(d=>band(d)===b);return L.length?`<tr class="pb"><td colspan="5">${b} · ${L.length}</td></tr>`+L.map(row).join(''):''}).join('')||'<tr><td colspan="5">None open this week.</td></tr>'}${O.length>near.length?`<tr class="pb"><td colspan="5">Later · ${O.length-near.length}</td></tr>`:''}</tbody></table>`);
    const g=gridOf(C);if(g.cols.length&&(scKeys().length||o.el.length)){const MC={ready:'#fff',open:'#fff',risk:'#fcecc0',block:'#c0000f',na:'#f4efe8'};
      out.push(`<h2 class="zp-h2b">${g.gm==='ms'?'Readiness by Milestone':'Readiness by Day'}</h2>`,`<div class="zp-mini" style="grid-template-columns:110px repeat(${g.cols.length},minmax(0,1fr))"><span></span>${g.cols.map(c=>`<span class="hh">${e(c.n)}</span>`).join('')}${AREAS.map((n,r)=>`<span class="rh">${e(n)}</span>`+g.G[r].map(c=>`<span class="${c.s}" style="background:${MC[c.s]}">${c.s==='ready'?'✓':c.s==='na'?'':c.s==='block'?'Blocked':c.s==='risk'?'Attention':'Open'}</span>`).join('')).join('')}</div>`)}
    const RM=roomOf(C);out.push(`<div class="zp-2 hk"><div><h2 class="zp-h2b">Quick Fixes</h2><table class="zp-t">${Q.filter(q=>!q.done).slice(0,5).map(q=>`<tr><td><b>${e(q.t)}</b></td><td style="white-space:nowrap">${q.own?'→ '+e(q.own):'<b class="ak">No owner</b>'}</td></tr>`).join('')||'<tr><td>None open.</td></tr>'}${Q.filter(q=>!q.done).length>5?`<tr><td colspan="2"><b>+${Q.filter(q=>!q.done).length-5} more</b></td></tr>`:''}</table></div><div><h2 class="zp-h2b">Room Found</h2><table class="zp-t">${RM.map(r=>`<tr><td>${e(r.t)}</td><td>${r.to?'→ '+e(String(r.to).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()):''}</td></tr>`).join('')||'<tr><td>None.</td></tr>'}</table></div></div>`);
    const since=repSince(C.s);const Lg=logAll(C).filter(l=>!l.snz&&!l.brief&&(since?l.at>since:true)).slice(0,4);
    out.push(`<h2 class="zp-h2b">${since?'Decided Since the Last Report':'Decided Lately'}</h2>`,`<table class="zp-t">${Lg.map(l=>`<tr><td style="white-space:nowrap">${e(dLong(l.at))}</td><td><b>${e(l.t)}</b>${l.ch?' · '+e(l.ch):''}${l.ov?' <span class="zp-ovr">Override</span>':''}</td><td>${e((l.who||[]).join(' · '))}</td></tr>`).join('')||'<tr><td>Nothing yet.</td></tr>'}</table>`);
    if(full&&(O.some(d=>d.opts&&d.opts.length)||(canMoney()&&BBready()&&(safe(()=>GroveBBAn.risks(),[])||[]).length))){out.push('<div class="prbreak"></div>',`<div class="zp-rh"><h1>Detail · Open Decisions</h1><b>${e(title())}</b></div>`);
      O.slice(0,10).forEach(d=>{const B=briefData(C,d);if(!B.opts.length)return;out.push(`<h3 class="zp-h3">${e(d.t)}</h3>`,`<table class="zp-t zp-tot"><thead><tr><th></th>${B.opts.map(x=>`<th>${x.L} · ${e(x.t)}</th>`).join('')}</tr></thead><tbody>${B.tr.map(([n,l,cells])=>`<tr><td>${l?zpLn(l)+e(n)+'</span>':`<b>${e(n)}</b>`}</td>${cells.map(c=>`<td>${(c||[]).map(e).join('<br>')||'—'}</td>`).join('')}</tr>`).join('')}</tbody></table>`)});
      const R=canMoney()&&BBready()?(safe(()=>GroveBBAn.risks(),[])||[]):[];if(R.length)out.push(`<h3 class="zp-h3">Risks</h3>`,`<table class="zp-t"><thead><tr><th>Risk</th><th>Chance</th><th>Base</th><th>High</th><th>Held</th></tr></thead><tbody>${R.map(r=>{const k=rkRead(C.s,r);return `<tr><td>${e(r.name||'A risk')}</td><td>${CHN[r.ch||'MED']}</td><td>${r.calc!=null?money(r.calc):''}</td><td>${k.hi!=null&&k.hi!==''?money(+k.hi||0):''}</td><td>${HELD[r.ch||'MED']}</td></tr>`}).join('')}</tbody></table>`)}
    return out}
  const repSrc=full=>()=>{const C=sqRun(true);return {h:`<section class="prpage portrait zp">${repBlocks(C,full).join('')}</section>`,sel:[['sq','The Squeeze']],opt:{bw:!!wmCfgB().bw,prep:''},file:typeof groveFile==='function'?groveFile(full?'The Squeeze Full':'The Squeeze'):'The Squeeze'}};
  function repHTML(){const u=sq();const full=!!u.repFull;const z=Math.max(.3,Math.min(.9,(Math.min(window.innerWidth,1100)-(isPh()?24:300))/816));
    return `<div class="sqz"><div class="zhd"><h1>${fan('sqi')}<em>The Squeeze</em>&nbsp;Report</h1><span class="zsp zf-bw">${GrovePrint.bwToggle()}<button type="button" class="zb bk" data-a="prsq">Print</button></span></div>${inboxBox()}
      <div class="zchips" id="zfRepM">${[['0','Summary Only'],['1','Summary + Detail Pages']].map(([k,n])=>`<button type="button" class="zchip${(full?'1':'0')===k?' on':''}" data-a="repm" data-k="${k}">${n}</button>`).join('')}<span id="prCount" class="zf-pc"></span></div>
      <div class="prpages zf-pages" id="zfRepPrev" style="--z:${z.toFixed(2)}"></div></div>`}
  function p3After(){respListen();respApply();if(page==='The Squeeze Report'){const el=document.getElementById('zfRepPrev');if(el&&window.GrovePrint)GrovePrint.preview(el,repSrc(!!sq().repFull))}}
  /* HB67: a browser never says whether its print window was cancelled, so a report opened again the same day still counts from the last one of
     an earlier day (repWas): a cancelled print hides nothing from the one that follows it. Undo takes the stamp back too */
  const repSince=s=>{const at=+s.repAt||0;return at&&sameDay(at,Date.now())?+s.repWas||0:at};
  function printSq(){const u=sq();const full=!!u.repFull;if(!window.GrovePrint)return;GrovePrint.print(repSrc(full));if(canEdit())smut(z=>{const now=Date.now();if(z.repAt&&!sameDay(z.repAt,now))z.repWas=z.repAt;z.repAt=now},1)}

  const P3CSS=`
  .hb-oi{font:900 11px Lato,sans-serif;text-decoration:underline;margin-left:6px;cursor:pointer;white-space:nowrap}
  .hb-ask{display:flex;flex-direction:column;gap:2px}.hb-askf{display:inline-flex;align-items:center;gap:3px;font-weight:900}.hb-askf input{width:90px}
  .zrkh{display:block;font:700 11px Lato,sans-serif;margin-top:2px}
  .hb-rev{border:2.5px solid #e3a400;padding:8px 12px;margin:0 0 10px;display:flex;flex-direction:column;gap:2px;font-size:13px}
  .hb-wpend{border:2.5px solid #e3a400;padding:8px 10px;margin-top:8px;display:flex;flex-direction:column;gap:6px;font-size:12.5px}.hb-wr{display:inline-block;border:1.5px solid #111;padding:1px 6px;margin:2px 4px 0 0;font-weight:700}.hb-wfl{font-weight:900}
  .hb-land{display:flex;flex-direction:column;gap:3px;margin-top:6px}.hb-ld{font:700 12px Lato,sans-serif;border-left:4px solid #111;padding:1px 8px}.hb-ld.y{border-color:#2c5e34}.hb-ld.p{border-color:#e3a400}.hb-ld.n{border-color:#c0000f}
  .zcl .zclr{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0;font-size:12.5px}.zcl .zclr.gone .zclt{text-decoration:line-through}.zcl .zclt.sg{border-bottom:2px dotted #111}.zcl .zcli{font:12px Lato,sans-serif;border:1.5px solid #111;padding:2px 5px;background:#fff;color:#111;max-width:100%}
  .sqz .zf-fpb{margin:0 0 8px;display:inline-block}
  .zf-back{border:0;background:none;font:900 13px Lato,sans-serif;padding:0;margin:0 0 10px;color:#111;text-decoration:underline;text-underline-offset:2px;cursor:pointer}
  .zf-dh{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px;align-items:start;margin-bottom:14px}.zf-dh h1{font-size:32px;line-height:1.08}
  .zf-tags{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}.zf-dh .zprot{margin-top:8px}
  .zf-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.sqz .zf-acts .zb,.sqz .zf-snd .zb,.sqz .zf-btns .zb,.sqz .zf-inr .zb,.sqz .zf-ds .zb,.sqz .zf-dbt .zb{margin-left:0;padding:5px 11px}
  .zf-snd{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px;font-size:12px}.zf-sst{font-weight:900}
  .zf-sndp{border:1.5px solid #111;padding:10px 12px;margin-top:8px;max-width:620px;background:#fff}.zf-sndp label{display:grid;gap:4px}.zf-sndp input{width:100%;border:1.5px solid #111;padding:6px;font:14px Lato,sans-serif}
  .zf-btns{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}
  .zf-nothing{border-left:5px solid var(--amb);background:var(--ambt);padding:6px 12px;margin-top:12px}.zf-nothing b{color:var(--ambk)}.zf-nothing.r{border-color:var(--red);background:#f6d5d8}.zf-nothing.r b{color:var(--red)}
  .zf-fz{border:1.5px solid #111;padding:8px 12px;min-width:240px;background:#fff}.zf-fz b{display:block;font-size:11.5px}.zf-fz .big{font:600 22px 'EB Garamond',serif;display:block}.zf-fz .bar{height:8px;background:#eee3dc;margin:6px 0 4px;position:relative}.zf-fz .bar i{position:absolute;left:0;top:0;bottom:0;background:#111}.zf-fz.now{border-width:3.5px}.zf-late{color:var(--red)}
  .zf-ds{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:#111;color:#fff;padding:8px 12px;margin-bottom:14px;font-weight:900}.sqz .zf-ds .zlnk{color:#fff}.sqz .zf-ds .zb{margin-left:auto}
  .zf-fixd{display:inline-flex;font-weight:900;font-size:11px;background:#111;color:#fff;padding:1px 8px}
  .zf-gw{overflow-x:auto}.zf-og{display:grid;border:1.5px solid #111;background:#fff}
  .zf-og>*{padding:9px 11px;border-top:1px solid var(--ln);border-left:1px solid var(--ln);background:#fff}
  .zf-og .c0{border-top:0;border-left:0;background:#111;color:#fff;font-weight:900;font-size:11px;display:flex;align-items:flex-end}
  .zf-og .oh{border:0;border-left:1px solid var(--ln);text-align:left;display:flex;flex-direction:column;gap:5px;align-items:flex-start;font:inherit;color:#111}
  .zf-og .oh h3{font-size:19px;line-height:1.15}.zf-og .oh .kt,.zf-og .oh .lb{display:flex;gap:5px;flex-wrap:wrap}
  .zf-og .oh .pv{font-weight:900;font-size:10.5px;text-decoration:underline;text-underline-offset:2px}
  .zf-og .oh.sel{background:#111;color:#fff}.zf-og .oh.sel h3{color:#fff}.zf-og .oh.sel .pv{text-decoration:none}
  .zf-og .oh.sel .zrl,.zf-og .oh.sel .zstr,.zf-og .oh.sel .zscs,.zf-og .oh.sel .zfbl,.zf-og .oh.sel .zcw,.zf-og .oh.sel .zscg{background:#fff;color:#111;border-color:#fff}
  .zf-og .oh:not(.sel):not(:disabled):hover{background:var(--tint)}.zf-og .oh:disabled{cursor:default}.zf-og .oh.gone h3{text-decoration:line-through}
  .zf-og .lh{border-left:0;font-weight:900}.zf-og>div.sel{box-shadow:inset 2px 0 0 #111,inset -2px 0 0 #111;background:var(--tint)}
  .zf-og>div.gone{background:repeating-linear-gradient(45deg,#f4efe8 0 6px,#fff 6px 12px)}
  .zf-it{margin:0 0 8px}.zf-it:last-child{margin-bottom:0}.zf-it>b{display:block;font-size:12px}.zf-it>span{display:block;font-size:12px;margin-top:2px}.zf-it .et-mv,.zf-it .et-ch,.zf-it .et-g,.zf-it .et-w,.zf-it .et-pp{margin-top:4px}
  .zf-it.bad{border-left:4px solid var(--red);padding-left:6px}.zf-it.amb{border-left:4px solid var(--amb);padding-left:6px}
  .zf-nc{font-size:12px;font-style:italic}
  .zf-wt{display:flex;flex-direction:column;gap:4px}.zf-wt>b{font-size:11.5px}.zf-wt span{font-size:12px;padding-left:12px;position:relative}.zf-wt span::before{content:"";position:absolute;left:0;top:6px;width:6px;height:6px;background:#111}
  .zf-req{display:flex;flex-direction:column;gap:4px;align-items:flex-start}
  .zf-prev{border:1.5px solid #111;border-top:0;padding:9px 14px;background:var(--tint);display:flex;gap:12px;flex-wrap:wrap;align-items:baseline}.sqz .zf-prev .zlnk{margin-left:auto;color:#111}
  .zf-rec{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;border:1.5px solid #111;border-top:0;padding:12px 14px;background:#fff}.zf-rec .zrl{align-self:start;margin-top:2px}
  .zf-cards~.zf-prev,.zf-cards~.zf-rec{border-top:1.5px solid #111;margin-top:12px}.zf-cards~.zf-rec{margin-top:0;border-top:0}.zf-cards~.zf-prev~.zf-rec{border-top:0}.zf-cards+.zf-rec{border-top:1.5px solid #111;margin-top:12px}
  .zf-bar{border:1.5px solid #111;padding:12px 14px;margin-top:14px;background:#fff}.zf-bs{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.zf-bar .zcall{margin-top:8px}
  .zf-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}
  .zf-oc{border:1.5px solid #111;background:#fff;padding:12px;display:flex;flex-direction:column;gap:6px;text-align:left;font:inherit;color:#111;align-items:flex-start}
  .zf-oc.on{box-shadow:inset 0 5px 0 #111;background:var(--tint)}.zf-oc.rec{border-width:2.5px}.zf-oc.fbk{background:#ececec;border-style:dashed}.zf-oc.sgd{border-style:dotted;border-width:2px}.zf-oc.gone h3{text-decoration:line-through}.zf-oc:disabled{cursor:default}
  .zf-oc h3{font-size:19px;line-height:1.15}.zf-oc p{margin:0;font-size:12.5px}.zf-oc .kt{display:flex;gap:5px;flex-wrap:wrap}.zf-oc .zf-rcl{margin-top:auto}.zf-oc .zf-wt{margin-top:4px}
  .zf-bdg{display:inline-block;font-weight:900;font-size:11px;border:1.5px solid #111;padding:0 6px}.zf-bdg.r{border-color:var(--red);color:var(--red)}
  .zf-gn{font-weight:900;font-size:11.5px;color:var(--red)}
  .zf-lvl{display:grid;grid-template-columns:repeat(3,1fr);border:1.5px solid #111;margin-bottom:14px;background:#fff}
  .zf-lvl>div{padding:12px 14px;border-left:1px solid #111;display:flex;flex-direction:column;gap:4px;align-items:flex-start}.zf-lvl>div:first-child{border-left:0}.zf-lvl h3{font-size:22px}
  .zf-lvl .cur{background:#111;color:#fff}.zf-lvl .cur h3{color:#fff}.zf-lvl .cur.over{background:repeating-linear-gradient(45deg,#f6d5d8 0 6px,#fff 6px 12px);color:#111}.zf-lvl .cur.over h3{color:var(--red)}
  .zf-lvl .to{box-shadow:inset 0 0 0 3px #111}
  .zf-cl{display:inline-block;background:var(--red);color:#fff;font-weight:900;font-size:11px;padding:1px 7px}.zf-du{font-weight:900;font-size:11.5px}
  .zf-days{border:1.5px solid #111;margin-bottom:14px;background:#fff}
  .zf-dax,.zf-dr{display:grid;grid-template-columns:150px minmax(0,1fr) 170px}
  .zf-dax{background:#111;color:#fff;font-size:11px;font-weight:900}.zf-dax>span{padding:5px 8px}.zf-dax .tk{position:relative;height:24px;margin:0 8px;padding:0}.zf-dax .tk i{position:absolute;top:5px;transform:translateX(-50%);font-style:normal;white-space:nowrap}.zf-dax .tk i:first-child{transform:none}
  .zf-dr{align-items:center;border-top:1px solid var(--ln);min-height:44px}.zf-dr .n{padding:6px 12px;font-weight:900}.zf-dr .n small{display:block;color:var(--ambk)}.zf-dr.past{background:var(--ambt)}
  .zf-dr .tr{position:relative;height:24px;margin:0 8px}
  .zf-dr .seg,.zf-dr .ov,.zf-dr .add,.zf-dr .cut{position:absolute;top:3px;height:18px}.zf-dr .seg{left:0;background:var(--sch)}.zf-dr .ov{background:var(--amb)}
  .zf-dr .add{background:repeating-linear-gradient(45deg,var(--sch) 0 3px,#fff 3px 7px);outline:1.5px solid var(--sch);outline-offset:-1.5px}.zf-dr .add.bad{background:repeating-linear-gradient(45deg,var(--red) 0 3px,#fff 3px 7px);outline-color:var(--red)}
  .zf-dr .cut{border:1.5px dashed #111;background:#fff}.zf-dr .lim{position:absolute;top:-4px;bottom:-4px;width:2px;background:#111}
  .zf-dr .v{padding:6px 12px;font-weight:900;font-variant-numeric:tabular-nums}.zf-dr .v.r{color:var(--red)}
  .zf-mon{border:2px solid var(--amb);margin-bottom:16px;background:#fff}
  .zf-mh{background:var(--ambt);color:var(--ambk);border-bottom:2px solid var(--amb);padding:9px 14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}.sqz .zf-mh h3{font-size:21px;color:var(--ambk)}.zf-mh span{margin-left:auto;font-weight:700;font-size:12px}
  .zf-mb{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:18px;padding:14px}.zf-mt{display:block;margin-bottom:4px}
  .zf-meter{border:1.5px solid #111;padding:12px;align-self:start}.zf-meter>b{display:block}.zf-meter .big{font:600 26px 'EB Garamond',serif;display:block}
  .zf-meter .bar{height:20px;border:1.5px solid #111;margin:8px 0;display:flex}.zf-meter .bar i{display:grid;place-items:center;background:var(--bud);color:#fff;font:900 11px Lato,sans-serif;font-style:normal;border-right:2px solid #fff;overflow:hidden;flex:none}.zf-meter .bar i.gap{background:var(--ambt);color:var(--ambk);border-right:0}
  .zf-meter .zf-key{display:flex;flex-direction:column;gap:5px;font-size:12px;border:0;padding:0;background:none}.zf-meter .zf-key>div{border:0;padding:0;background:none;display:grid;grid-template-columns:18px minmax(0,1fr) auto;gap:8px;align-items:center}.zf-meter .mk{width:18px;height:18px;background:var(--bud);color:#fff;font-weight:900;font-size:10.5px;display:grid;place-items:center}.zf-meter .mk.gap{background:var(--ambt);border:1.5px solid var(--amb)}.sqz .zf-meter .zf-kg{color:var(--ambk);font-weight:900}.sqz .zf-meter .zf-kt{border-top:1.5px solid #111;padding-top:5px;font-weight:900}
  .zf-sv{display:grid;grid-template-columns:minmax(0,1fr) 64px minmax(0,1fr);border:1.5px solid #111;background:#fff}
  .zf-sv .hd{padding:12px 16px;display:flex;flex-direction:column;gap:6px;align-items:flex-start}.zf-sv .hd h3{font-size:22px}
  .zf-sv .hd.l{box-shadow:inset 0 0 0 3px #111}.zf-sv .hd.r{background:#111;color:#fff}.sqz .zf-sv .hd.r h3{color:#fff}
  .zf-sv .hd .nm{display:inline-block;font:900 10.5px Lato,sans-serif;border:1.5px solid #111;padding:0 6px;margin-left:8px;vertical-align:middle}
  .zf-sv .ent{display:flex;gap:6px;align-items:center;font-weight:900;font-size:12px}.zf-sv .ent input{accent-color:#111;width:15px;height:15px}.zf-sv .dt{font-size:12px;font-weight:700}
  .zf-sv .hd .zfin{width:100%;border:1.5px solid #111;padding:6px;font:14px Lato,sans-serif}
  .zf-sv .mid{border-left:1px solid #111;border-right:1px solid #111}.zf-sv .row{display:contents}.zf-sv .row>*{padding:11px 16px;border-top:1px solid var(--ln)}
  .zf-sv .ls{display:flex;flex-direction:column;gap:5px;align-items:flex-start}.zf-sv .ls.pick{box-shadow:inset 0 0 0 3px #111}
  .zf-svb{border:0;background:none;padding:0;text-align:left;font:inherit;color:#111}.zf-svb:not(:disabled):hover b{text-decoration:underline}
  .zf-sv .q2{font-style:italic;font-family:'EB Garamond',serif;font-size:16px}
  .zf-sv .op{text-align:center;padding:11px 4px;font:600 22px 'EB Garamond',serif;border-left:1px solid #111;border-right:1px solid #111}
  .zf-sv .rs{border:0;border-top:1px solid var(--ln);background:#fff;text-align:left;font:inherit;color:#111;display:flex;flex-direction:column;gap:4px;align-items:flex-start}
  .zf-sv .rs.rpick{box-shadow:inset 0 0 0 3px #111;background:var(--tint)}.zf-sv .rs:not(:disabled):hover{background:var(--tint)}.zf-sv .rs:disabled{cursor:default}.zf-sv .yc{font-size:11px}
  .zf-svb2{border:1.5px solid #111;border-top:0;padding:10px 16px;display:flex;gap:16px;flex-wrap:wrap;align-items:center;background:#fff}.zf-stw{color:var(--ambk);font-weight:900}
  .zf-resp{display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap;background:#111;color:#fff;padding:8px 12px;margin-bottom:12px;font-weight:900}
  .zf-note{border-left:5px solid var(--or);padding:6px 12px;margin-bottom:12px;background:#fff}
  .zf-inbox{border:2px solid var(--or);margin:0 0 14px;background:#fff}.zf-inbox h4{margin:0;padding:7px 12px;background:var(--or);color:#fff;font:900 13px Lato,sans-serif;display:flex;gap:8px;align-items:center}.zf-inbox h4 span{border:1px solid #fff;padding:0 6px}
  .zf-inr{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:12px;align-items:center;padding:8px 12px;border-top:1px solid var(--ln)}.zf-ok{font-weight:900}
  .zf-dbw{display:grid;grid-template-columns:300px minmax(0,816px);gap:22px;align-items:start}
  .zf-dbt{border:1.5px solid #111;padding:14px;background:#fff;display:flex;flex-direction:column;gap:12px;position:sticky;top:8px}
  .zf-dbt label{display:flex;flex-direction:column;gap:4px}.zf-dbt select,.zf-dbt textarea,.zf-dbt input[type=text]{width:100%;font:14px Lato,sans-serif;border:1.5px solid #111;padding:6px;color:#111;background:#fff}.zf-dbt textarea{min-height:96px}
  .zf-dbr{display:flex;flex-direction:column;gap:5px}.sqz .zf-dbr label{flex-direction:row;align-items:flex-start;gap:6px}.zf-dbt .zchips{margin:0}
  .zf-pages{margin-top:6px}.zf-pc{font-weight:900;margin-left:auto;align-self:center}
  @media (max-width:1100px){.zf-dbw{grid-template-columns:minmax(0,1fr)}.zf-dbt{position:static}}
  @media (max-width:700px){.zf-dh{grid-template-columns:minmax(0,1fr)}.zf-dh h1{font-size:25px}.zf-mb{grid-template-columns:minmax(0,1fr)}.zf-sv{grid-template-columns:minmax(0,1fr) 30px minmax(0,1fr)}.zf-sv .row>*{padding:9px 8px}.zf-sv .op{padding:9px 2px;font-size:18px}.zf-sv .hd{padding:10px 8px}.zf-sv .hd h3{font-size:17px}.zf-sv .hd .nm{margin-left:0}.zf-dax,.zf-dr{grid-template-columns:84px minmax(0,1fr) 96px}.zf-dr .n,.zf-dr .v{padding:6px;font-size:11.5px}.zf-lvl{grid-template-columns:minmax(0,1fr)}.zf-lvl>div{border-left:0;border-top:1px solid #111}.zf-lvl>div:first-child{border-top:0}.zf-inr{grid-template-columns:minmax(0,1fr) auto}.zf-cards{grid-template-columns:minmax(0,1fr)}.zf-fz{min-width:0}.zf-svb2{padding:10px 8px}}
  .zp-sheet{background:#fff;border:1.5px solid #111;padding:36px 44px;max-width:816px;font:12.5px/1.45 Lato,sans-serif;color:#111;box-sizing:border-box}
  .zp-rh{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;border-bottom:3px solid #bd5103;padding-bottom:8px;margin-bottom:6px;font:12px Lato,sans-serif;color:#111}
  .zp-rh h1{font:600 34px/1 'EB Garamond',Garamond,serif;margin:0;display:flex;align-items:flex-end;gap:8px;color:#111}.zp-rh h1 em{font-style:italic}.zp-fan{width:1.5em;height:1.5em}
  .zp-dbh{align-items:flex-start}.zp-dbh h1{font-size:28px}.zp-dbm{font:900 11px Lato,sans-serif;margin-top:4px}
  .zp-dbfz{border:1.5px solid #111;padding:6px 10px;min-width:170px}.zp-dbfz b{display:block;font:900 10.5px Lato,sans-serif}.zp-dbfz span{font:600 17px 'EB Garamond',serif}
  /* the Decision Brief: its accent follows the page's color (black until one is picked) */
  .zf-bw{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.sqz .zf-bw .gp-bw,.hb .zf-bw .gp-bw{flex-direction:row;align-items:center;gap:6px;width:auto}
  .zp-db .zp-hd{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;border-bottom:2px solid var(--t);padding-bottom:10px;margin-bottom:14px}.zp-db .zp-hd h1{font:600 44px/1 'EB Garamond',serif;margin:0;color:#111}.zp-db .zp-hd i{display:block;font:italic 600 20px/1.2 'EB Garamond',serif;margin-top:5px}.zp-db .zp-hr{text-align:right;font:700 13px/1.45 Lato,sans-serif}.zp-db .zp-hr b{display:block;font:600 24px/1.15 'EB Garamond',serif}
  .zp-db .zp-ques{font:600 29px/1.12 'EB Garamond',serif;margin:0 0 5px;text-wrap:balance;color:#111}.zp-db .zp-ft{font:700 13px/1.4 Lato,sans-serif;display:flex;flex-wrap:wrap;gap:2px 26px;margin-bottom:4px}.zp-db .zp-ft span{font-weight:400}
  .zp-db .zp-prob{border:1.5px solid #111;padding:8px 10px}.zp-db .zp-pp i{border-color:var(--t)}.zp-db .zp-pp i.f{background:var(--t)}
  .zp-db .zp-opts ul,.zp-db table.zp-t ul{margin:0;padding:0 0 0 15px;list-style:disc}.zp-db .zp-opts li,.zp-db table.zp-t li{padding:0 0 1px}
  .zp-db table.zp-t th{background:var(--t)}.zp-db table.zp-tot th:not(.rec){background:var(--t2);color:#111}.zp-db table.zp-tot th{text-align:center}.zp-db table.zp-tot th:first-child{background:none}.zp-db table.zp-tot th+th{border-left:5px solid #fff}
  .zp-db table.zp-tot tbody tr:first-child td{background:linear-gradient(var(--t),var(--t)) top/100% 2px no-repeat;padding-top:7px}
  .zp-db table.zp-mon th:nth-child(2){background:var(--t2);color:#111}.zp-db table.zp-mon th:nth-child(n+3){background:none;color:#111}.zp-db table.zp-mon td b{font-weight:900}.zp-db table.zp-mon th{border-bottom:2px solid var(--t)}
  @media (max-width:700px){.zp-db .zp-hd h1{font-size:32px}.zp-db .zp-hr b{font-size:19px}.zp-db .zp-ques{font-size:24px}}
  .zp-film{font:600 24px/1.15 'EB Garamond',Garamond,serif;margin:6px 0 2px;color:#111}
  .zp-cnt{display:flex;gap:16px;flex-wrap:wrap;font:900 11.5px Lato,sans-serif;margin:4px 0;color:#111}.zp-cnt .ak,.zp-t .ak{color:#5c4200}
  .zp-t td.zp-by,.prpage .zp-t td.zp-by{white-space:nowrap;overflow-wrap:normal;word-break:normal;width:1%;min-width:62px!important}
  h2.zp-h2,h2.zp-h2b{font:600 18px 'EB Garamond',Garamond,serif;margin:14px 0 6px;color:#111;display:flex;gap:9px;align-items:center}
  h3.zp-h3{font:600 16px 'EB Garamond',Garamond,serif;margin:12px 0 4px;color:#111}
  .zp-p{margin:0 0 6px;font:12.5px/1.45 Lato,sans-serif;color:#111}
  .zp-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
  .zp-tile{border:1.5px solid #111;padding:7px 9px;font:900 11px Lato,sans-serif;display:flex;flex-direction:column;gap:5px;color:#111}.zp-tile .cap{font-weight:700}
  .zp-ln{display:inline-flex;align-items:center;gap:5px;font:900 10.5px Lato,sans-serif;white-space:nowrap;color:#111}.zp-ln::before{content:"";width:4px;height:13px;background:var(--c)}
  .zp-pr{display:flex;gap:8px;align-items:center;justify-content:space-between;font-weight:700}
  .zp-pp{display:inline-flex;gap:2px}.zp-pp i{width:7px;height:7px;border:1.2px solid #bd5103}.zp-pp i.f{background:#bd5103}
  .zp-chs{display:flex;gap:4px;flex-wrap:wrap}.zp-ch{border:1.5px solid #111;padding:0 5px;font-weight:900}.zp-ch.done{background:#111;color:#fff}.zp-ch.block{background:#c0000f;border-color:#c0000f;color:#fff}
  .zp-du .lb{display:block;margin-bottom:3px}.zp-du .bar{height:10px;border:1.5px solid #111;position:relative}.zp-du .bar i{position:absolute;top:0;bottom:0;left:0;background:#14666b}.zp-du .bar i.ov{background:#c0000f}.zp-du .bar b{position:absolute;top:-4px;bottom:-4px;width:2px;background:#111}
  .zp-opts{display:grid;gap:8px;font:12px Lato,sans-serif;color:#111}.zp-opts>div{border:1.5px solid #111;padding:7px 9px;display:flex;flex-direction:column;gap:3px}.zp-kd{font-weight:900;font-size:10.5px}
  table.zp-t{width:100%;border-collapse:collapse;font:11.5px/1.35 Lato,sans-serif;color:#111;table-layout:auto}table.zp-t th{background:#bd5103;color:#fff;text-align:left;padding:5px 6px;font-weight:900;white-space:normal}table.zp-t td{padding:5px 6px;border-bottom:1px solid #d9cfc2;vertical-align:top;white-space:normal;overflow-wrap:anywhere;max-width:none;overflow:visible;text-overflow:clip}
  table.zp-tot td:first-child{white-space:nowrap;width:1%;overflow-wrap:normal}.zp-mon{margin-top:8px}
  .zp-rec{border:2.5px solid #111;padding:10px 12px;font:12.5px Lato,sans-serif;color:#111}.zp-rec b{font:600 18px 'EB Garamond',serif}.zp-rec p{margin:4px 0}.zp-rec>span{display:block;text-align:right;font-weight:900;font-size:11px}
  .zp-resp{border:1.5px solid #111;padding:10px 12px;font:12.5px Lato,sans-serif;display:flex;flex-direction:column;gap:8px;color:#111}.zp-resp p{margin:0}.zp-resp.done{background:#111;color:#fff}.zp-resp .zb{align-self:flex-start;margin:0;border:1.5px solid #111;background:#fff;color:#111;font:900 12px Lato,sans-serif;padding:5px 11px;cursor:pointer}.zp-resp .zb.bk{background:#111;color:#fff}.zp-resp .zb:disabled{opacity:1;background:#ececec;color:#111;cursor:default}
  .zp-cbx{display:flex;gap:16px;flex-wrap:wrap;font-weight:900}.zp-cbx i{display:inline-block;width:13px;height:13px;border:1.5px solid #111;margin-right:5px;vertical-align:-2px}
  .zp-lnr b{font-size:11px}.zp-lnr i{display:block;height:20px;border-bottom:1px solid #111}
  .zp-sgl{display:grid;grid-template-columns:2fr 1fr;gap:20px;margin-top:10px;font-size:11px;font-weight:900}.zp-sgl span{border-top:1px solid #111;padding-top:3px}
  .zp-rr{display:flex;flex-direction:column;gap:6px}.zp-rr label{display:flex;gap:6px;align-items:flex-start;font-weight:700}
  .zp-fl{display:flex;flex-direction:column;gap:4px}.zp-fl input,.zp-fl textarea{font:14px Lato,sans-serif;border:1.5px solid #111;padding:6px;width:100%;box-sizing:border-box;color:#111;background:#fff}.zp-fl textarea{min-height:54px}
  .zp-rsv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
  .zp-rv{border:1.5px solid #111;padding:6px 8px;font:11px Lato,sans-serif;display:flex;flex-direction:column;gap:4px;color:#111}.zp-rv.a{border-color:#e3a400;box-shadow:inset 4px 0 0 #e3a400}.zp-rv.r{border-color:#c0000f;box-shadow:inset 4px 0 0 #c0000f}
  .zp-rvh{display:flex;justify-content:space-between;gap:6px;font-weight:900}.zp-rvb{height:10px;border:1.5px solid #111;display:flex}.zp-rvb i{display:block;height:100%}.zp-rvb i.held{background:repeating-linear-gradient(45deg,#2c5e34 0 2px,#fff 2px 5px)}.zp-rvb i.c{background:#111}.zp-rvb i.ac{background:repeating-linear-gradient(45deg,#111 0 1.5px,#fff 1.5px 4px)}.zp-rvb i.g{background:#fcecc0}.zp-rvx{font:700 11px/1.3 Lato,sans-serif}
  .zp-rsl{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:5px;align-items:center;font-weight:700;white-space:nowrap}.zp-rtr{height:7px;border:1px solid #111;position:relative}.zp-rtr i{position:absolute;left:0;top:0;bottom:0}.zp-rtr b{position:absolute;top:-3px;bottom:-3px;width:1.5px;background:#111}.zp-red{color:#c0000f}
  .zp-dt .pb td{background:#111;color:#fff;font-weight:900;padding:3px 6px}
  .zp-tk{display:inline-block;font:900 10px Lato,sans-serif;padding:0 5px;border:1.5px solid #111;white-space:nowrap}.zp-tk.knot{background:#111;color:#fff}.zp-tk.gate{background:#c0000f;border-color:#c0000f;color:#fff}
  .zp-av{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;font:900 9px Lato,sans-serif;color:#111;background:#f28c28}.zp-av.joint{background:#4a7a2c;color:#fff;outline:1.5px dotted #f28c28;outline-offset:1.5px}.zp-av.their{background:#4a7a2c;color:#fff;box-shadow:0 0 0 2px #f28c28}
  .zp-rq{margin-top:2px;display:flex;gap:3px;flex-wrap:wrap}.zp-req{font:900 9.5px Lato,sans-serif;padding:0 5px;background:#2f3590;color:#fff}.zp-req.x{background:#fff;color:#c0000f;box-shadow:inset 0 0 0 1.2px #c0000f}
  .zp-fb{height:5px;border:1px solid #111;margin-top:3px;position:relative}.zp-fb i{position:absolute;left:0;top:0;bottom:0;background:#111}
  .zp-rl{display:inline-block;font:900 9.5px Lato,sans-serif;background:#111;color:#fff;padding:0 5px}.zp-ovr{font:900 9.5px Lato,sans-serif;border:1.5px solid #111;padding:0 4px}
  .zp-mini{display:grid;font:900 10px/1.15 Lato,sans-serif;border:1px solid #111;color:#111}.zp-mini span{padding:2px 4px;border:1px solid #fff;text-align:center}.zp-mini .hh{background:#111;color:#fff}.zp-mini .rh{text-align:left}.zp-mini .block{color:#fff}.zp-mini .risk{color:#5c4200;box-shadow:inset 3px 0 0 #e3a400}.zp-mini .open{outline:1.5px solid #111;outline-offset:-2px}
  .zp-2{display:grid;grid-template-columns:1fr 1fr;gap:18px}
  @media (max-width:700px){.zp-sheet{padding:16px 12px}.zp-rsv,.zp-2{grid-template-columns:minmax(0,1fr)}.zp-opts{grid-template-columns:minmax(0,1fr)!important}.zp-rh{flex-direction:column;align-items:flex-start}.zp-sheet .zp-tot,.zp-sheet .zp-mon{display:block;overflow-x:auto}.zp-fl input,.zp-fl textarea,.zf-dbt select,.zf-dbt textarea,.zf-dbt input[type=text],.zf-sndp input,.zf-sv .hd .zfin{font-size:16px}}
`;

  // =====================================================================================================================
  // PART 5 · AFTER WRAP (Dec 15). Mock screen 13, the third phone ("After wrap · tonight", design/producer-hat/mock.html);
  // the black ground was her answer 5 (Dec 13, 7:16 PM). Once the day's DPR is in, Producer Hat on a phone opens straight to
  // Tonight's Calls: the open decisions due before the next call, each with its options to tap and Decide (the same callState,
  // the same "go" action, so the log entry and everything Decide writes is the desktop's), then Checked for Tomorrow (crew and
  // cast rest from the DPR's real times against the next day's call sheet, P.turnCrew / P.turnCast).
  // The window: the last shoot day whose call has passed has its DPR in (GroveDPR.filed), until the next shoot day's call or
  // 12:00 PM the day after the wrap day, whichever comes first. Nothing stored: worked out every time the page draws.
  // =====================================================================================================================
  const AWP='Tonight’s Calls';let AWNO=false;
  // on a phone, landing on The Squeeze (not a decision or full page) inside the window goes to Tonight's Calls
  const awJump=()=>{if(ON()&&page==='The Squeeze'&&isPh()&&!(U&&U.sq&&U.sq.fp)&&awOn()&&!awShut()){page=AWP;render()}};
  function awState(){const F=sqFacts();const now=Date.now();const st=F.dk.filter(d=>{const c=F.dCall(d);return c!=null&&c<=now});if(!st.length)return null;
    const w=st[st.length-1];if(!safe(()=>GroveDPR.filed(w),false))return null;const nx=F.dk[F.dk.indexOf(w)+1]||'';const nc=nx?F.dCall(nx):null;
    const noon=isoTs(F.dIso(w),36*60);const end=nc!=null&&nc>now?Math.min(nc,noon):noon;if(now>=end)return null;
    const tm=safe(()=>GroveDPR.facts(w).tm.T,null)||{};const wv=tm.wrap&&tm.wrap.v!=null?tm.wrap.v:null;
    return {F,w,nx,nc,end,hz:nc!=null&&nc>now?nc:end,since:F.dCall(w),wrap:wv}}
  const awOn=()=>!!safe(()=>awState(),null);
  // closing Tonight's Calls closes it for the rest of that wrap window on this device (her condition, Dec 15); a new window starts open
  const awKey=A=>'grove-awx:'+safe(()=>H().id,'')+':'+A.w+':'+A.since;
  const awShut=()=>{const A=safe(()=>awState(),null);if(!A)return false;try{return localStorage.getItem(awKey(A))==='1'}catch(x){return false}};
  const awSetShut=v=>{const A=safe(()=>awState(),null);if(!A)return;try{v?localStorage.setItem(awKey(A),'1'):localStorage.removeItem(awKey(A))}catch(x){}};
  function awList(C,A){const by=d=>d.by!=null&&d.by<=A.hz;return {open:C.D.filter(d=>!d.dec&&!(d.snz&&(d.snz.until||0)>=A.hz)&&by(d)).sort(cmpD(C)),done:C.D.filter(d=>d.dec&&by(d)&&(d.dec.at||0)>=(A.since||0))}}
  // the countdown on black: "Tonight · 10:30 PM", "By Call · 7:00 AM", or the date
  const awWhen=(d,A)=>{if(d.h<0)return `Passed · ${byS(d)}`;const t=clk(d.by);if(sameDay(d.by,Date.now()))return `${new Date(d.by).getHours()>=17?'Tonight':'Today'} · ${t}`;if(A.nc!=null&&Math.abs(d.by-A.nc)<6e4)return `By Call · ${t}`;return d.by<=A.hz?`${dWk(d.by)} · ${t}`:byS(d)};
  const awLeft=d=>{if(d.by==null)return '';const m=Math.round((d.by-Date.now())/6e4);return m<0?'Passed':m<90?plural(m,'min')+' left':hmS(m)+' left'};
  // one line under an option: what it costs, then the first thing it does
  function awSub(d,x){const L=laneOf(d,x);const r=LORD.flatMap(l=>L[l]).filter(z=>z.w!=='Cost').slice(0,1).map(z=>z.c?`${z.w} · ${z.c}`:z.w);const m=moneyTxt(d,x);return [m,...r].filter(Boolean).join(' · ')}
  function awOpt(C,d,x,sel,ed){const rec=d.rec===x.L;const gone=!!x.gone;const tg=kindWord(x)?`<em${KINDT[x.kind][3]?` class="${KINDT[x.kind][3]}"`:''}>${e(kindWord(x))}</em>`:'';
    const mA=optAmt(x);const U=mA?uncom():null;
    return `<button type="button" class="zaw-o${sel?' on':''}${x.kind==='fbk'?' fb':''}${x.kind==='asked'?' sgd':''}" data-a="opt" data-id="${e(d.id)}" data-l="${e(x.L)}"${gone||!ed?' disabled':''}><b>${e(x.L)} · ${e(x.t)}</b>${awSub(d,x)?`<span>${e(awSub(d,x))}</span>`:''}${U?`<span class="zaw-m">${DR.money(U.left,mA,tierFor(C.o,mA))}</span>`:''}${gone?`<span>${e(x.gone)}</span>`:''}${tg}${rec?'<em class="r">Recommended</em>':''}</button>`}
  function awCard(C,d,A,ed){const w=d.own;const x=optOf(d,selOf(d));const cs=callState(C,d);
    const ask=x&&x.askWho?`<label class="zaw-ck"><input type="checkbox" data-a="askok" data-id="${e(d.id)}" data-k="${e(x.key)}"${askDone(C,d,x)?' checked':''} aria-label="${e(first(x.askWho))} agrees"> ${e(x.askWho)} agrees · entered by ${e(meN())} after talking</label>`:'';
    const amt=x&&x.amtAsk&&canMoney()?`<label class="zaw-in"><b>What It Costs</b><input class="zfin" type="text" inputmode="decimal" data-a="amt" data-id="${e(d.id)}" data-k="${e(x.key)}" value="${e(((C.s.amt||{})[d.id]||{})[x.key]||'')}" aria-label="What it costs"></label>`:'';
    const rsn=cs.needR?`<label class="zaw-in"><b>${cs.ovE?`Why you’re choosing it without ${cs.miss.map(f=>'“'+e(f.n)+'”').join(', ')}`:`Why you’re overriding ${e(first(w.p))}’s pick`}</b><input class="zfin" type="text" data-a="rsn" data-id="${e(d.id)}" value="${e(cs.r)}" aria-label="Override reason"></label>`:'';
    return `<div class="zaw-c" data-zaw="${e(d.id)}"><div class="zaw-t"><span class="ztk ${d.k}">${kname(d.k)}</span><span class="zaw-cd${d.h<0?' late':''}">${e(awWhen(d,A))}</span></div>
      <b class="zaw-h">${e(d.t)}</b>${d.by!=null&&d.h>=0?`<div class="zaw-fb"><span><i style="width:${Math.max(0,Math.min(100,d.h/d.lead*100))}%"></i></span>${e(awLeft(d))}</div>`:''}
      ${d.nothing?`<p>${e(d.nothing)}</p>`:''}${w.k!=='you'?`<p class="zaw-ow">${ownLine(w)}</p>`:''}
      ${d.opts.map(o=>awOpt(C,d,o,o.L===(x||{}).L,ed)).join('')}
      ${ed&&d.opts.length?`${ask}${amt}${rsn}<button type="button" class="zaw-go${cs.wait?' wt':''}" data-a="go" data-id="${e(d.id)}"${cs.wait?' disabled':''}>${e(cs.wait||cs.lbl)}</button>`:''}
      <button type="button" class="zaw-l" data-a="fp" data-id="${e(d.id)}">Open Full Page ›</button></div>`}
  function awDone(C,d,ed){const dn=d.dec;const x=optOf(d,dn.L);return `<div class="zaw-c dn"><div class="zaw-t"><span class="ztk ${d.k}">${kname(d.k)}</span></div><b class="zaw-h">${e(d.t)}</b>
    <div class="zaw-ok">✓ Decided · ${e(dn.L)} · ${e((x||{}).t||dn.t||'')}${dn.at?' · '+e(clk(dn.at)):''}</div>
    ${ed?`<div class="zaw-btns">${x&&x.rx&&x.rx.sc&&(x.rx.blk||[]).length&&window.GroveScn?`<button type="button" class="zaw-b" data-a="toscn" data-id="${e(d.id)}" data-l="${e(dn.L)}">Apply in Scenarios ›</button>`:''}<button type="button" class="zaw-b" data-a="reo" data-id="${e(d.id)}">Reopen</button></div>`:''}</div>`}
  // rest before the next call: the DPR's real last-person-out and cast release against the next day's call sheet
  function awChecks(A){if(!A.nx)return null;const M=safe(()=>GroveCall.model(A.nx),null);if(!M)return null;const tm=safe(()=>GroveDPR.facts(A.w).tm.T,null)||{};
    const gap=Math.round((D0(A.F.dIso(A.nx))-D0(A.F.dIso(A.w)))/864e5)||1;const L=[];const tc=+((typeof P!=='undefined'&&P.turnCrew)||10),tcs=+((typeof P!=='undefined'&&P.turnCast)||12);
    const out=tm.out&&tm.out.v!=null?tm.out.v:tm.wrap&&tm.wrap.v!=null?tm.wrap.v:null;
    if(out!=null&&M.crewCall!=null){const r=gap*1440+M.crewCall-out;L.push({ok:r>=tc*60,t:r>=tc*60?`${dayName(A.nx)} crew call ${mClk(M.crewCall)} holds · ${hmS(r)} rest after last person out, needs ${tc} hr`:`${dayName(A.nx)} crew call ${mClk(M.crewCall)} leaves ${hmS(Math.max(0,r))} rest after last person out · needs ${tc} hr`})}
    const ct=safe(()=>GroveDPR.castTimes(A.w),[])||[];
    (M.cast||[]).forEach(x=>{const y=ct.find(z=>String(z.no)===String(x.ck));if(!y||x.call==null)return;const rel=y.T&&y.T.leave&&y.T.leave.v!=null?y.T.leave.v:y.T&&y.T.wrap?y.T.wrap.v:null;if(rel==null)return;
      const r=gap*1440+x.call-rel;const nm=T(x.name)||T(y.name)||T(y.ch)||'Cast';L.push({ok:r>=tcs*60,t:`${nm} · ${hmS(Math.max(0,r))} rest before the ${mClk(x.call)} call · needs ${tcs} hr`})});
    return L}
  function awHTML(){const A=awState();const ed=canEdit();const back=`<button type="button" class="zaw-x" data-a="awx">The Squeeze ›</button><button type="button" class="zaw-x zaw-cl" data-a="awx" aria-label="Close Tonight’s Calls">✕</button>`;
    if(!A)return `<div class="sqz zaw"><div class="zaw-hd"><b>${AWP}</b>${back}</div><div class="zaw-bd"><p class="zaw-e">No DPR in for this day yet.</p></div></div>`;
    const C=sqRun(true);const {open,done}=awList(C,A);const K=awChecks(A);
    return `<div class="sqz zaw"><div class="zaw-hd"><b>${AWP}</b><span class="zaw-n">${open.length}</span>${back}</div><div class="zaw-bd">
      <div class="zaw-d">${e(dayName(A.w))}${A.wrap!=null?` wrapped ${e(mClk(A.wrap))}`:''} · DPR in ✓</div>
      ${open.map(d=>awCard(C,d,A,ed)).join('')}${!open.length?`<p class="zaw-e">Nothing to decide before ${A.nc!=null?e(dayName(A.nx))+'’s call':'tomorrow'}.</p>`:''}${done.map(d=>awDone(C,d,ed)).join('')}
      ${K&&K.length?`<div class="zaw-c zaw-k"><b class="zaw-kh">Checked for Tomorrow</b>${K.map(k=>`<p class="${k.ok?'':'bad'}"><span>${k.ok?'✓':'✕'}</span>${e(k.t)}</p>`).join('')}${K.some(k=>!k.ok)?`<button type="button" class="zaw-l" data-a="awcall" data-d="${e(A.nx)}">Open ${e(dayName(A.nx))} in Call Sheets ›</button>`:''}</div>`:''}
      </div></div>`}
  const awBtn=()=>{const A=safe(()=>awState(),null);if(!A)return '';const n=safe(()=>awList(sqRun(),A).open.length,0);return `<button type="button" class="zb zaw-btn" data-a="awgo">${AWP}${n?` · ${n}`:''} ›</button>`};
  const P5CSS=`
  #main:has(> .hb > .zaw){background:#111;padding:0}
  .zaw{background:#111;color:#fff;padding:0 0 48px}
  .zaw .zaw-hd{position:sticky;top:0;z-index:3;background:#000;display:flex;gap:10px;align-items:center;padding:16px 16px 12px;max-width:520px;margin:0 auto}
  .zaw .zaw-hd>b{font:600 22px "EB Garamond",serif;line-height:1.1;color:#fff}
  .zaw .zaw-n{background:#bd5103;color:#fff;font:900 12px Lato,sans-serif;min-width:24px;height:24px;border-radius:12px;display:grid;place-items:center;padding:0 6px}
  .zaw .zaw-x{margin-left:auto;background:transparent;color:#fff;border:1.5px solid #fff;font:900 12px Lato,sans-serif;padding:6px 10px;cursor:pointer}.zaw-x.zaw-cl{margin-left:6px;padding:6px 9px}
  .zaw .zaw-bd{max-width:520px;margin:0 auto;padding:4px 14px}
  .zaw .zaw-d{font:900 13px Lato,sans-serif;margin:4px 0 12px;color:#fff}
  .zaw .zaw-e{font-size:14px;color:#fff;margin:14px 0}
  .zaw .zaw-c{border:1.5px solid #3a3a3a;padding:14px;margin-bottom:14px;background:#111}
  .zaw .zaw-c.dn{border-color:#2f2f2f}
  .zaw .zaw-c p{margin:6px 0;font-size:13.5px;color:#fff;line-height:1.4}
  .zaw .zaw-t{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .zaw .ztk{background:transparent;color:#fff;border-color:#fff}.zaw .ztk.knot{background:#fff;color:#111;border-color:#fff}.zaw .ztk.gate{background:#c8102e;color:#fff;border-color:#c8102e}
  .zaw .zaw-cd{font:900 11.5px Lato,sans-serif;background:#fff;color:#111;padding:2px 8px}.zaw .zaw-cd.late{background:#c8102e;color:#fff}
  .zaw .zaw-h{display:block;font:600 21px/1.2 "EB Garamond",serif;margin:8px 0 4px;color:#fff}
  .zaw .zaw-fb{display:flex;align-items:center;gap:8px;font:900 11.5px Lato,sans-serif;margin:6px 0 4px}.zaw .zaw-fb span{flex:1;height:8px;border:1.5px solid #fff;position:relative}.zaw .zaw-fb i{position:absolute;left:0;top:0;bottom:0;background:#fff}
  .zaw .zaw-ow{font-weight:900}.zaw .zaw-ow svg{width:12px;height:12px;vertical-align:-1px;margin-right:4px}.zaw .zaw-ow svg *{stroke:#fff}.zaw .zaw-ow svg [fill="#111"]{fill:#fff}
  .zaw .zaw-m{display:block;margin-top:2px}.zaw .et-dm{border-color:#fff;background:#111}.zaw .et-dmx{color:#fff}.zaw .zaw-o.on .et-dm{border-color:#111;background:#fff}.zaw .zaw-o.on .et-dmx{color:#111}.zaw .zaw-o{display:flex;flex-direction:column;gap:3px;width:100%;text-align:left;background:#111;color:#fff;border:1.5px solid #fff;padding:12px;margin-top:8px;font:13px Lato,sans-serif;cursor:pointer}
  .zaw .zaw-o b{font:600 17px/1.2 "EB Garamond",serif}
  .zaw .zaw-o em{font-style:normal;font-weight:900;font-size:11px;align-self:flex-start}
  .zaw .zaw-o em.r{background:#fff;color:#111;padding:0 6px}.zaw .zaw-o em.sa,.zaw .zaw-o em.sk{border:1.5px solid currentColor;padding:0 6px}.zaw .zaw-o em.ss{border:2px dotted currentColor;padding:0 6px}
  .zaw .zaw-o.on{background:#fff;color:#111;box-shadow:inset 6px 0 0 #bd5103}.zaw .zaw-o.on em.r{background:#111;color:#fff}
  .zaw .zaw-o.sgd{border-style:dotted;border-width:2px}
  .zaw .zaw-o.fb{border-style:dashed;background:#2a2a2a}.zaw .zaw-o.fb.on{background:#ececec;color:#111}
  .zaw .zaw-o:disabled{cursor:default}.zaw .zaw-o:disabled:not(.on){text-decoration:line-through}
  .zaw .zaw-ck{display:flex;gap:8px;align-items:flex-start;font:900 13px Lato,sans-serif;margin:12px 0 0;color:#fff}.zaw .zaw-ck input{width:20px;height:20px;accent-color:#bd5103;flex:none}
  .zaw .zaw-in{display:flex;flex-direction:column;gap:4px;font:900 13px Lato,sans-serif;margin:10px 0 0;color:#fff}
  .zaw .zaw-in input{font:700 16px Lato,sans-serif;padding:8px;border:1.5px solid #fff;background:transparent;color:#fff;width:100%;box-sizing:border-box}
  .zaw .zaw-go{width:100%;margin-top:12px;padding:14px;background:#bd5103;color:#fff;border:0;font:900 15px Lato,sans-serif;cursor:pointer}
  .zaw .zaw-go.wt{background:transparent;color:#fff;border:2px dashed #fff;cursor:default}
  .zaw .zaw-l{background:none;border:0;color:#fff;font:900 12.5px Lato,sans-serif;text-decoration:underline;text-underline-offset:3px;padding:10px 0 0;cursor:pointer;display:block}
  .zaw .zaw-ok{font:900 13.5px Lato,sans-serif;margin:8px 0 2px;color:#fff}
  .zaw .zaw-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.zaw .zaw-b{background:transparent;color:#fff;border:1.5px solid #fff;font:900 12.5px Lato,sans-serif;padding:8px 12px;cursor:pointer}
  .zaw .zaw-kh{display:block;font:600 19px "EB Garamond",serif;margin-bottom:4px;color:#fff}
  .zaw .zaw-k p{display:flex;gap:8px}.zaw .zaw-k p span{font-weight:900;flex:none;width:16px}.zaw .zaw-k p.bad span{color:#fff;background:#c8102e;text-align:center}
  .zaw-btn{background:#111!important;color:#fff!important;border-color:#111!important}
`;

  const PAGES={[AWP]:awHTML,'Scenarios':()=>window.GroveScn?GroveScn.pageHTML():'','The Squeeze':squeezeHTML,'Producer’s Brief':briefHTML,"Producer's Brief":briefHTML,'Decision Log':logHTML,'The Squeeze Report':repHTML,'Decision Brief':dbHTML};

  // ---------- print: the Brief (portrait)
  function prSrc(){const o=rec();const ph=t=>`<div class="prhd hb-prh"><h1>${e(title())}</h1><b>Producer’s Brief</b><span>${e(t)}</span></div>`;let out='';
    const ks=scKeys();if(ks.length)out+=`<section class="prpage portrait">${ph('Scenes')}<table class="hb-prt"><thead><tr><th>Sc</th><th>Weight</th><th>Why it matters</th><th>Must land</th><th>Agreed ahead</th></tr></thead><tbody>${ks.map(sc=>{const SW=o.sw[sc]||{};const w=scW(o,sc);return `<tr><td><b>${e(sc)}</b> ${e(scSet2(sc))}</td><td>${w?`${w} · ${WM[w][0]}`:''}</td><td>${e(SW.why||'')}</td><td>${(SW.land||[]).filter(Boolean).map(e).join('<br>')}</td><td>${(SW.ch||[]).map(c=>e(kindOf(c.k).n)+(c.det?' · '+e(c.det):'')+(c.rw?' · Rewrite needed':'')).join('<br>')}</td></tr>`}).join('')}</tbody></table></section>`;
    if(o.el.length)out+=`<section class="prpage portrait">${ph('Elements')}${GROUPS.map(([t,label])=>{const L=o.el.filter(x=>(x.tier||'')===t).sort((p,q)=>(impOf(o,q)??-1)-(impOf(o,p)??-1)||p.n.localeCompare(q.n));return L.length?`<h3 class="hb-prk">${label}</h3><table class="hb-prt"><thead><tr><th>Element</th><th>Department</th><th>Importance</th><th>Essentials</th><th>Plan B</th><th>Check with</th></tr></thead><tbody>${L.map(x=>{const im=impOf(o,x);return `<tr><td><b>${e(x.n)}</b>${x.eth?'<br><small>Ethical or representational</small>':''}</td><td>${e(x.home)}</td><td>${im?`${im} · ${IM[im][0]}`:''}</td><td>${(x.req||[]).filter(r=>r.lv==='E').map(r=>e(r.n)).join('<br>')}</td><td>${x.pb.k==='none'?'None · accepted'+(x.pb.why?' · '+e(x.pb.why):''):x.pb.k?e(x.pb.v||''):gap(x)?'<b class="hb-prm">None yet</b>':''}</td><td>${x.cw?e(x.cw)+(x.their?' decides':''):''}</td></tr>`}).join('')}</tbody></table>`:''}).join('')}</section>`;
    return {h:out,sel:[['brief','Producer’s Brief']],opt:{bw:!!wmCfgB().bw,prep:''},file:typeof groveFile==='function'?groveFile('Producers Brief'):'Producers Brief'}}

  // ---------- css
  const IND='#2f3590',OR='#bd5103',AMB='#e3a400',AMBT='#fcecc0',AMBK='#5c4200',LN='#d9cfc2',TINT='#f6ece3';
  const css=`
  .wrap.hb-on .panel{display:none}
  .hb{font:13px/1.45 Lato,sans-serif;color:#111}
  .hb input,.hb select{background:#fff;color:#111}
  .hb-top{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin:4px 0 12px}.hb-top h1{font:600 32px 'EB Garamond',Garamond,serif;margin:0;color:#111}
  .hb-tabs{display:flex;border-bottom:1.5px solid #111;margin-bottom:14px;overflow-x:auto}.hb-tabs button{padding:8px 16px;font:900 13px Lato,sans-serif;border:1.5px solid transparent;border-bottom:0;margin-bottom:-1.5px;background:none;color:#111;white-space:nowrap}
  .hb-tabs button.on{border-color:#111;background:#fff;color:${OR}}.hb-n{font-size:11px;border:1.5px solid currentColor;border-radius:9px;padding:0 6px;margin-left:6px}
  .hb .btn.s{padding:2px 8px;font-size:11.5px}.hb .btn.bk{background:#111;color:#fff;border-color:#111}.hb .btn.sure,.hb button.sure{background:#b00012!important;border-color:#b00012!important;color:#fff!important}
  .hb-lk{border:0;background:none;padding:0;font:900 13px Lato,sans-serif;color:#111;text-decoration:underline;text-underline-offset:2px;cursor:pointer}
  .hb-x{border:0;background:none;padding:0 2px;font:900 11px Lato,sans-serif;color:inherit;cursor:pointer}
  .hb-b{font-weight:700}.hb-r{margin-left:auto;display:flex;gap:6px}.hb-why{font-size:11.5px;font-weight:700}
  .hb-pip{display:inline-flex;gap:3px;vertical-align:middle}.hb-pip i,.hb-pip button{width:11px;height:11px;border:1.5px solid #111;background:#fff;padding:0;display:inline-block;box-sizing:border-box}
  .hb-pip .f{background:#111}.hb-pip .s{border-style:dotted;background:#f1c9a8}.hb-pip.none i{border-style:dashed}.hb-pip button{cursor:pointer}.hb-pip button:disabled{cursor:default}.hb-pip.big button{width:20px;height:20px}
  .hb-dep{display:inline-block;font-weight:900;font-size:10.5px;padding:0 6px;border:1.5px solid #111;line-height:16px;white-space:nowrap;background:#fff}
  .hb-k{display:inline-block;width:13px;height:13px;flex:none;box-sizing:border-box;vertical-align:-2px}.hb-k.fx{background:#111}.hb-k.pr{background:${OR}}.hb-k.fl{border:3px solid ${OR}}.hb-k.gf{border:2px dotted ${OR}}.hb-k.ud{border:1.5px solid #111;background:repeating-linear-gradient(45deg,#111 0 1.5px,#fff 1.5px 5px)}
  .hb-tag{display:inline-block;font-weight:900;font-size:10.5px;padding:0 6px;line-height:17px;border:1.5px solid #111;white-space:nowrap}.hb-tag.bk{background:#111;color:#fff}
  .hb-rw{display:inline-block;font-weight:900;font-size:10.5px;padding:0 6px;border:1.5px solid #111;background:#fff}
  .hb-req{display:inline-flex;align-items:center;gap:6px;font-weight:900;font-size:11px;padding:2px 7px;margin:2px 4px 2px 0;border:1.5px solid ${IND}}
  .hb-req.E{background:${IND};color:#fff}.hb-req.P{background:#dfe1f5;color:${IND};border-color:#dfe1f5}.hb-req.O{background:#fff;color:${IND};border-style:dashed}.hb-req.sg{background:#fff;color:${IND};border-style:dotted}
  .hb-req .hb-scp{font-weight:700;border-left:1.5px solid currentColor;padding-left:6px;text-decoration:underline;text-underline-offset:2px}.hb-req span.hb-scp{text-decoration:none}
  .hb-scrow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0 2px;font-size:12px;font-weight:700}.hb-scrow button{border:1.5px solid #111;background:#fff;color:#111;font:900 11.5px Lato,sans-serif;padding:3px 9px;cursor:pointer}.hb-scrow button.on{background:#111;color:#fff}.hb-scrow .hb-lk{border:0;text-decoration:underline}
  .hb-req button{border:0;background:none;color:inherit;padding:0;font:900 11px Lato,sans-serif;cursor:pointer}.hb-req .hb-pen{display:inline-flex;align-items:center;opacity:1}.hb-req.ed{background:#fff!important;border-style:solid;max-width:100%}.hb-req.ed input{border:0;outline:0;background:transparent;color:${IND};-webkit-text-fill-color:${IND};font:900 11px Lato,sans-serif;padding:0;min-width:80px;max-width:100%}.hb-req button:disabled{cursor:default}
  .hb-essn{display:inline-block;font-weight:900;font-size:10.5px;background:${IND};color:#fff;padding:0 6px;line-height:17px;white-space:nowrap}
  .hb-nopb,.hb-amb{display:inline-block;font-weight:900;font-size:10.5px;background:${AMBT};color:${AMBK};border:1.5px solid ${AMB};padding:0 6px;line-height:15px;white-space:nowrap}
  .hb-pbok{font-weight:900;font-size:10.5px;white-space:nowrap}
  .hb-chip{border:1.5px solid #111;background:#fff;padding:4px 10px;font:900 12px Lato,sans-serif;color:#111;display:inline-flex;align-items:center;gap:6px;cursor:pointer}.hb-chip.on{background:#111;color:#fff}
  .hb-chip.ess{border-color:${IND};color:${IND}}.hb-chip.ess.on{background:${IND};color:#fff}.hb-chip.gap{background:${AMBT};border-color:${AMB};color:${AMBK}}.hb-chip.gap.on{background:${AMB};color:#111;border-color:${AMBK}}.hb-chip.und.on .hb-k{background-color:#fff;border-color:#fff}
  .hb-lks{display:flex;border:1.5px solid #111;margin-bottom:10px;flex-wrap:wrap;background:#fff}.hb-lks>div{flex:1;min-width:170px;padding:7px 12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;border-right:1.5px solid #111}.hb-lks>div:last-child{border-right:0}
  .hb-lks b{font-weight:900}.hb-done{font-weight:900}.hb-fut{border:1.5px dashed #111;padding:0 6px;font-weight:900;font-size:11px;white-space:nowrap}.hb-lks input{border:1px solid #111;padding:1px 4px;font-size:12px;width:132px}
  .hb-flt{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}.hb-flt select,.hb-flt input[type=search]{border:1.5px solid #111;padding:4px 8px;font:700 13px Lato,sans-serif}.hb-flt input[type=search]{width:200px}.hb-add{margin-left:auto}
  .hb-tray{border:1.5px dotted #111;margin-bottom:14px;background:#fff}.hb-th{width:100%;text-align:left;border:0;background:#fff;padding:8px 12px;font:900 13px Lato,sans-serif;display:flex;gap:10px;align-items:center;color:#111;cursor:pointer}
  .hb-th::after,.hb-gh::after,.hb-sh::after{content:"›";margin-left:auto;font-weight:900;transition:transform .15s}.hb-gh::after{margin-left:12px}.hb-tray.op .hb-th::after,.hb-grp.op .hb-gh::after,.hb-sum.op .hb-sh::after{transform:rotate(90deg)}
  .hb-sm{font-weight:700;font-size:12px}.hb-tb{padding:4px 12px 12px}
  .hb-trow{display:grid;grid-template-columns:24px minmax(0,1.2fr) 160px minmax(0,1.4fr);gap:10px;align-items:center;padding:6px 0;border-top:1px solid ${LN};cursor:pointer}.hb-src{font-size:12px;font-weight:700}
  .hb-tact{display:flex;gap:8px;margin-top:10px}
  .hb-grp{border:1.5px solid #111;margin-bottom:12px;background:#fff}.hb-gh{width:100%;border:0;background:#fff;padding:9px 12px;display:flex;gap:10px;align-items:center;text-align:left;color:#111;cursor:pointer}
  .hb-gn{font:600 21px 'EB Garamond',Garamond,serif}.hb-gm{font-weight:700;font-size:12px}.hb-ct{margin-left:auto;font-weight:900;border:1.5px solid #111;border-radius:10px;padding:0 8px;font-size:11.5px}.hb-grp.op .hb-gh{border-bottom:1.5px solid #111}
  .lk-done{background:#111;color:#fff}.lk-done input{color-scheme:dark;background:#111!important;color:#fff!important;border-color:#fff!important}.lk-soon{background:${AMBT};color:${AMBK};box-shadow:inset 0 0 0 2px ${AMB}}
  .hb-grp.g-fx{border-color:#111}.g-fx .hb-gh{background:#111;color:#fff}.g-pr{border-color:${OR}!important}.g-pr .hb-gh{background:${OR};color:#fff}.hb-grp.g-pr.op .hb-gh{border-bottom-color:${OR}}
  .g-fx .hb-ct,.g-pr .hb-ct{border-color:#fff}
  .hb-grp.g-fl{border:3px solid ${OR}}.hb-grp.g-fl.op .hb-gh{border-bottom:1.5px solid ${OR}}.hb-grp.g-gf{border:2px dotted ${OR}}.hb-grp.g-gf.op .hb-gh{border-bottom:2px dotted ${OR}}
  .hb-grp.g-ud{border-left:8px solid transparent;background:linear-gradient(#fff,#fff) padding-box,repeating-linear-gradient(45deg,#111 0 2px,#fff 2px 6px) border-box}
  .g-fx .hb-erow{border-left:6px solid #111;padding-left:8px}.g-pr .hb-erow{border-left:6px solid ${OR};padding-left:8px}.g-fl .hb-erow{border-left:6px double ${OR};padding-left:8px}.g-gf .hb-erow{border-left:4px dotted ${OR};padding-left:10px}
  .hb-subl{display:flex;gap:8px;align-items:center;font-weight:700;font-size:11.5px;padding:7px 12px;border-top:1.5px solid #111}.hb-grp .hb-subl:nth-child(2){border-top:0}
  .hb-depb{display:inline-flex;align-items:center;gap:5px;background:#111;color:#fff;font-weight:900;font-size:10.5px;padding:0 6px;line-height:18px;letter-spacing:.06em}.hb-di{width:12px;height:12px;flex:none;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
  .hb-erow{display:grid;grid-template-columns:minmax(0,1fr) 78px 150px 92px 128px 14px;gap:10px;align-items:center;padding:7px 12px;border:0;border-top:1px solid ${LN};cursor:pointer;background:#fff;width:100%;text-align:left;color:#111;font:13px Lato,sans-serif}
  .hb-subl+.hb-erow{border-top:0}.hb-erow:hover{background:#fbf7f2}.hb-erow::after{content:"›";font-weight:900}.hb-erow.op{background:${TINT};box-shadow:inset 0 0 0 2px ${OR}}
  .hb-nm{font-weight:900;font-size:13.5px}.hb-mk2{display:contents}.hb-mk2>*{justify-self:start}
  .hb-also{border-top:3px double #111;padding:6px 12px 2px;font-weight:900;font-size:11.5px}
  .hb-none{padding:14px 12px;font-weight:700}
  .hb-split{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start}.hb-split.po{grid-template-columns:minmax(0,1fr) minmax(360px,450px)}
  .hb-pan{position:sticky;top:8px;max-height:calc(100vh - 120px);overflow:auto;border:1.5px solid #111;background:#fff}
  .hb-phd{display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1.5px solid #111;background:#fff;position:sticky;top:0;z-index:2}.hb-phd h2{font:600 21px 'EB Garamond',Garamond,serif;margin:0;flex:1}.hb-dday{font-weight:900}
  .hb-en{flex:1;min-width:0;font:600 22px 'EB Garamond',Garamond,serif;border:0;border-bottom:1.5px solid #111;padding:0 2px;background:#fff;color:#111}
  .hb-back{display:none}
  .hb-hd{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 12px}.hb-hd select{border:1.5px solid #111;padding:2px 6px;font:900 11.5px Lato,sans-serif}.hb-cn{font-weight:900}
  .hb-ptabs{display:flex;border-bottom:1.5px solid #111;padding:0 8px;overflow-x:auto}.hb-ptabs button{border:0;background:none;padding:8px 10px;font:900 13px Lato,sans-serif;color:#111;border-bottom:3px solid transparent;margin-bottom:-1.5px;white-space:nowrap;display:flex;gap:6px;align-items:center;cursor:pointer}
  .hb-ptabs button.on{border-bottom-color:${OR};color:${OR}}.hb-pn{font-size:10.5px;border:1.5px solid currentColor;border-radius:9px;padding:0 6px;line-height:15px}.hb-pn.a{background:${AMBT};color:${AMBK};border-color:${AMB}}
  .hb-pbody{padding:12px 14px 4px}
  .hb-fd{margin-bottom:14px}.hb-fd>h4{margin:0 0 6px;font:900 11px Lato,sans-serif;text-transform:capitalize;display:flex;gap:8px;align-items:center}.hb-h4n{font-weight:700;letter-spacing:0;text-transform:none}
  .hb-irow{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.hb-mean{font-weight:700;font-size:12px}
  .hb-tq{display:grid;grid-template-columns:1fr 1fr;gap:6px}.hb-tq button{border:1.5px solid #111;background:#fff;padding:7px 10px;text-align:left;font:700 12.5px Lato,sans-serif;color:#111;display:flex;gap:8px;align-items:flex-start;cursor:pointer}
  .hb-tq button b{display:block;font-weight:900}.hb-tq button.on{background:#111;color:#fff}.hb-tq button.on .hb-k{outline:1.5px solid #fff}
  .hb-inl{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px}.hb-inl input[type=text],.hb-inl select{border:1.5px solid #111;padding:4px 7px;font:13px Lato,sans-serif}.hb-inl input[type=text]{flex:1;min-width:150px}
  .hb-pbk{display:flex;border:1.5px solid #111;width:max-content;max-width:100%;flex-wrap:wrap}.hb-pbk button{border:0;border-right:1.5px solid #111;background:#fff;padding:4px 10px;font:900 12px Lato,sans-serif;color:#111;cursor:pointer}.hb-pbk button:last-child{border-right:0}.hb-pbk button.on{background:#111;color:#fff}
  .hb-tog{display:inline-flex;gap:7px;align-items:center;font-weight:900;cursor:pointer}.hb-tog input{width:16px;height:16px;accent-color:#111}
  .hb-srv{display:inline-flex;align-items:center;gap:6px;border:1.5px solid #111;padding:1px 7px;font-weight:900;font-size:11.5px;margin:2px 4px 2px 0}
  .hb-cx{display:inline-block;font-weight:900;font-size:11px;padding:1px 7px;margin:2px 4px 2px 0;border:1.5px solid #111;background:#fff}.hb-cx.sg{border-style:dotted}.hb-cx.am{border-color:${AMB};background:${AMBT};color:${AMBK}}
  .hb-sgr{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:4px 0;border-top:1px solid ${LN}}.hb-fd>.hb-sgr:first-of-type{border-top:0}
  .hb-tchl{display:grid;grid-template-columns:150px minmax(0,1fr) 18px;gap:6px;align-items:center;padding:3px 0;border-top:1px solid ${LN}}.hb-tchl:first-of-type{border-top:0}
  .hb-bl{border:1.5px solid #111}.hb-blr{display:grid;grid-template-columns:minmax(0,1fr) 100px 118px;gap:8px;padding:6px 10px;border-top:1px solid ${LN};align-items:center}.hb-blr:first-child{border-top:0}
  .hb-blr.uns{border:1.5px dotted #111;margin:4px}.hb-blr.uns .btn{margin:3px 4px 0 0;text-align:left}.hb-blr.gone{background:${AMBT}}.hb-an{font-size:11.5px;font-weight:700}.hb-amt{text-align:right;font-weight:900}
  .hb-rlc{display:flex;gap:4px;align-items:center;justify-content:flex-end}.hb-rl{font-weight:900;font-size:10.5px;padding:0 6px;line-height:17px;border:1.5px solid #111;text-align:center;white-space:nowrap}.hb-rl.h{background:#111;color:#fff}.hb-rl.o{border-style:dashed}
  .hb-tot{background:${OR};color:#fff;font-weight:900;padding:6px 10px}
  .hb-scp{font:13px/1.35 'Courier Prime',Courier,monospace;border:1px solid #111;padding:10px 12px;margin:6px 0;background:#fff}.hb-scp .sp-h{font-weight:700;margin-bottom:6px}.hb-scp .sp-a{margin-bottom:6px}.hb-scp .sp-c{margin:0 0 0 38%}.hb-scp .sp-p{margin:0 0 0 30%}.hb-scp .sp-d{margin:0 12% 6px 20%}.hb-scp .sp-gap{text-align:center;font-weight:700;margin:2px 0 6px;letter-spacing:.2em}
  .hb-scp mark{background:${TINT};color:inherit;text-decoration:underline;text-underline-offset:2px;font-weight:700}
  .hb-rml b{font-weight:900;font-size:11px}.hb-rfs{border-top:1px solid ${LN};padding:7px 0}.hb-rfs:first-of-type{border-top:0;padding-top:0}
  .hb-rsl{border:1px solid #111}.hb-rsr{display:flex;flex-direction:column;gap:2px;width:100%;text-align:left;border:0;border-top:1px solid ${LN};background:#fff;padding:7px 10px;color:#111;cursor:pointer;font:13px Lato,sans-serif}.hb-rsr:first-child{border-top:0}.hb-rsr>span:first-child{display:flex;gap:8px;align-items:center}.hb-rsr.op{background:${TINT}}.hb-rsm{font-size:13px}.hb-rsp{padding:0 10px 8px;background:${TINT}}
  .hb-rfl>div{display:flex;justify-content:space-between;gap:8px;border-top:1px solid ${LN};padding:5px 0}.hb-rfl>div:first-child{border-top:0}.hb-rfl span{font-weight:700;font-size:12px}.hb-rfl a{color:#111}
  .hb-ef{display:flex;gap:8px;justify-content:flex-end;border-top:1px solid ${LN};padding:10px 12px}
  .hb-sch{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.hb-scf{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}
  .hb-sum{border:1.5px solid #111;margin-bottom:12px;background:#fff}.hb-sh{width:100%;text-align:left;border:0;background:#fff;padding:8px 12px;font:900 13px Lato,sans-serif;color:#111;display:flex;gap:10px;align-items:center;flex-wrap:wrap;cursor:pointer}
  .hb-sumr{display:grid;grid-template-columns:200px 70px minmax(0,1fr);gap:10px;align-items:center;padding:6px 12px;border-top:1px solid ${LN}}.hb-wl{display:flex;gap:8px;align-items:center;font-weight:900}.hb-wc{font-weight:700;font-size:12px}
  .hb-scc{border:1.5px solid #111;background:#fff;padding:1px 7px;font:900 11.5px Lato,sans-serif;color:#111;margin:2px 4px 2px 0;cursor:pointer}.hb-scc.amb{background:${AMBT};border-color:${AMB};color:${AMBK}}.hb-scc.on{outline:2px solid ${OR};outline-offset:1px}
  .hb-sth,.hb-srow{display:grid;grid-template-columns:150px 74px minmax(0,1fr) minmax(0,1.25fr) minmax(0,1.2fr) 14px;gap:12px;align-items:start}
  .hb-sth{background:${OR};color:#fff;font-weight:900;font-size:11.5px;padding:7px 12px}
  .hb-srow{padding:9px 12px;border:1px solid ${LN};border-top:0;background:#fff;cursor:pointer}.hb-srow.amb{background:${AMBT};border-left:6px solid ${AMB};padding-left:6px}.hb-srow::after{content:"›";font-weight:900}.hb-srow.op{box-shadow:inset 0 0 0 2px ${OR}}
  .hb-sn b{display:block;font-weight:900}.hb-sn span{display:block;font-size:11.5px;font-weight:700}.hb-sw{margin-top:3px}
  .hb-ml{margin:0;padding:0;list-style:none}.hb-ml li{margin-bottom:2px}
  .hb-mlr{display:flex;gap:6px;margin-bottom:5px}.hb-mlr input{flex:1;border:1.5px solid #111;padding:4px 7px;font:13px Lato,sans-serif}
  .hb-elk{display:flex;gap:6px;flex-wrap:wrap}
  .hb-own{border:1.5px solid #111;padding:10px 12px;margin:4px 0 14px}.hb-ownh{display:flex;justify-content:space-between;align-items:center}.hb-ownh h3{font:600 19px 'EB Garamond',Garamond,serif;margin:0}
  .hb-f{display:flex;flex-direction:column;gap:3px;margin:8px 0}.hb-f>span{font:900 11.5px Lato,sans-serif}.hb-f input,.hb-f select,.hb-own>select{border:1.5px solid #111;padding:4px 7px;font:13px Lato,sans-serif}
  .hb-sub{font:900 11px Lato,sans-serif;margin:12px 0 5px;text-transform:capitalize}
  .hb-blks{display:flex;flex-direction:column;gap:6px;margin-bottom:8px}.hb-blk{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 20px;gap:8px;align-items:center;border:1px solid #111;padding:5px 8px}.hb-blk b{font:900 12px Lato,sans-serif}.hb-blk input,.hb-blk select{border:1px solid #111;padding:3px 5px;font:12.5px Lato,sans-serif}
  .hb-prh h1{font:600 22px 'EB Garamond',Garamond,serif;margin:0}.hb-prh b{display:block;font:900 12px Lato,sans-serif;color:${OR}}.hb-prh span{font:700 11px Lato,sans-serif}
  .hb-prk{font:600 16px 'EB Garamond',Garamond,serif;margin:12px 0 4px}.hb-prt{width:100%;border-collapse:collapse;font:10px Lato,sans-serif}.hb-prt th{background:#111;color:#fff;text-align:left;padding:4px 6px}.hb-prt td{border-bottom:1px solid #ddd6c9;padding:4px 6px;vertical-align:top}.hb-prm{color:#b00012}
  .gstg .hat.cur,.gstg button.hat.cur{background:${OR}!important;color:#fff!important;opacity:1!important}
  .hb-lst{container-type:inline-size}
  @container (max-width:900px){.hb-erow{grid-template-columns:minmax(0,1fr) 70px 130px 84px 110px 14px}.hb-sth,.hb-srow{grid-template-columns:120px 74px minmax(0,1fr) minmax(0,1.1fr) minmax(0,1.1fr) 14px}}
  @container (max-width:640px){.hb-lks>div{min-width:100%;border-right:0;border-bottom:1px solid #111}.hb-lks>div:last-child{border-bottom:0}.hb-flt input[type=search]{width:100%}.hb-add{margin-left:0}
    .hb-erow{grid-template-columns:minmax(0,1fr) 14px;gap:4px 8px}.hb-erow::after{grid-column:2;grid-row:1}.hb-mk2{display:flex;gap:6px;flex-wrap:wrap;align-items:center;grid-column:1}
    .hb-trow{grid-template-columns:24px minmax(0,1fr)}.hb-trow>*:nth-child(n+3){grid-column:2}
    .hb-sth{display:none}.hb-srow{grid-template-columns:minmax(0,1fr) 14px;gap:6px}.hb-srow>div{grid-column:1}.hb-srow::after{grid-column:2;grid-row:1}
    .hb-sumr{grid-template-columns:minmax(0,1fr) auto}.hb-sumr>div:last-child{grid-column:1/-1}.hb-scf{margin-left:0}}
  /* laptop widths: the side panel stays beside the list; the left nav steps aside first. Full screen only on a phone. */
  @media (max-width:1240px){.wrap.hb-on.hb-po{grid-template-columns:0 1fr auto}.wrap.hb-on.hb-po .side{overflow:hidden;border:0;padding:0}.hb-split.po{grid-template-columns:minmax(0,1fr) minmax(330px,400px)}.hb-ptabs{padding:0 4px}.hb-ptabs button{padding:8px 6px}}
  @media (max-width:760px){.wrap.hb-on{grid-template-columns:0 1fr auto}.wrap.hb-on .side{overflow:hidden;border:0;padding:0}.wrap.hb-on .main{padding:12px 10px 40px}}
  @media (max-width:700px){.hb-split.po{grid-template-columns:minmax(0,1fr)}.hb-split.po .hb-lst{display:none}.hb-pan{position:static;max-height:none}.hb-back{display:inline-block}}
  @media (max-width:640px){.hb-top h1{font-size:26px}.hb-tq{grid-template-columns:1fr}
    .hb-blr{grid-template-columns:minmax(0,1fr) 84px}.hb-blr .hb-rlc{grid-column:1/-1;justify-content:flex-start}.hb-tchl{grid-template-columns:minmax(0,1fr) 18px}.hb-tchl .hb-why{grid-column:1}}
  /* ===== The Squeeze (part 2): ported from design/producer-hat/part2/squeeze-reference.html ===== */
  .sqz{--or:#bd5103;--tint:#f6ece3;--ln:#d9cfc2;--story:#bd5103;--sch:#14666b;--bud:#2c5e34;--ppl:#6d2d62;--sent:#111;--due:#6b4a2b;--amb:#e3a400;--ambt:#fcecc0;--ambk:#5c4200;--ind:#2f3590;--indt:#dfe1f5;--red:#c0000f;--clem:#f28c28;--leaf:#4a7a2c;font:13px/1.45 Lato,sans-serif;color:#111}
  .sqz *{box-sizing:border-box;min-width:0}.sqz h1,.sqz h2,.sqz h3{font-family:'EB Garamond',Garamond,serif;font-weight:600;margin:0;color:#111}.sqz button{font-family:Lato,sans-serif;cursor:pointer}.sqz p{margin:6px 0}
  .sqz input,.sqz select{background:#fff;color:#111}.sqz small{font-size:11.5px}
  .zhd{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;margin:4px 0 14px}.zhd h1{font-size:32px;line-height:1.1;display:flex;align-items:baseline;gap:6px}.zhd h1 em{font-style:italic}
  .zsub{font-weight:900}.zsp{margin-left:auto;display:flex;gap:8px;align-items:center}
  .zb{border:1.5px solid #111;background:#fff;padding:5px 11px;font-weight:900;font-size:12px;color:#111}.zb.bk{background:#111;color:#fff}
  .ztabs{display:flex;border-bottom:1.5px solid #111;margin-bottom:16px}.ztabs button{padding:8px 16px;font-weight:900;font-size:13px;border:1.5px solid transparent;border-bottom:0;margin-bottom:-1.5px;background:none;color:#111}.ztabs button.on{border-color:#111;background:#fff;color:var(--or)}
  .zln{display:inline-flex;align-items:center;gap:5px;font-weight:900;font-size:11px;padding:1px 7px 1px 0;white-space:nowrap}.zln::before{content:"";width:5px;height:15px;background:var(--c);flex:none}
  .L-story{--c:var(--story)}.L-sch{--c:var(--sch)}.L-bud{--c:var(--bud)}.L-ppl{--c:var(--ppl)}.L-sent{--c:var(--sent)}.L-due{--c:var(--due)}
  .zrl{display:inline-block;font-weight:900;font-size:10.5px;background:#111;color:#fff;padding:0 6px;line-height:17px;white-space:nowrap}
  .sqi{width:1.55em;height:1.55em;flex:none;align-self:center;margin-bottom:-.12em}.sqs{width:20px;height:20px;flex:none}.sqn{display:inline-flex;gap:7px;align-items:center;font-style:normal}
  .zempty{font-weight:700}.zcd.late{background:var(--red);color:#fff;padding:2px 8px}.zdg.norail{grid-template-columns:minmax(0,1fr)}
  .zlx{border-top:1px solid var(--ln);padding:9px 12px 12px 94px;font-size:12.5px}
  .zgmd{display:inline-flex;gap:6px;align-items:center;font-weight:700;font-size:12px;margin-left:auto}.zgmd input{width:38px;border:1.5px solid #111;padding:2px 4px;font:900 12px Lato,sans-serif;text-align:center}
  .zrin{width:64px;border:1.5px solid #111;padding:2px 5px;font:13px Lato,sans-serif}.zrin.w{width:100%;min-width:150px}.zrisk{min-width:620px}
  .zrg>div{background:#fff;display:flex}.zrg>div>.zcell{flex:1;height:auto}.zrg .zcell.na{flex:1}.sqz select.zchs.l{background:#111!important;color:#fff!important;-webkit-text-fill-color:#fff}.sqz select:disabled,.sqz input:disabled{opacity:1}.zqmore{margin-top:8px}
  .zel,.zlnk,.zb,.zchip,.zopt,.zdc,.zcell,.zleh,.zhz-r,.zplh,.zback,.zbk{color:#111}.zb.bk,.zchip.on{color:#fff}.zcell.block{color:#fff}
  .zstw{overflow-x:auto}.zrg{--zr:150px;--zc:0px}.zrg.wide{--zc:84px}.zstage{font-style:italic}
  .sqz .zrsv{grid-template-columns:repeat(auto-fit,minmax(250px,1fr))!important}.sqz .zrsv .zrv:nth-child(2){grid-column:auto!important;order:0!important}
  .sqz .zpan{top:8px;max-height:calc(100vh - 120px)}.zhz-n>span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.zhz-r{font:13px/1.45 Lato,sans-serif}
  .zdc,.zopt,.zleh,.zplh{font:13px/1.45 Lato,sans-serif}
  .zcell .s{overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
  .zadd .f input[type=text],.zadd .f select{font:13px Lato,sans-serif;border:1.5px solid #111;padding:5px 8px;width:100%}
  .zpos input[type=checkbox],.zcv input,.zqk input{flex:none}.zav:empty{min-width:18px}
  .gstg .hat{position:relative}.gstg .hat.mark::after{content:"";position:absolute;top:-4px;right:-4px;width:11px;height:11px;border-radius:50%;background:#fff;border:2.5px solid #c0000f}
  .gstg .hat .hct{background:#fff;color:#bd5103;font:900 11px Lato,sans-serif;min-width:20px;height:20px;border-radius:10px;display:inline-grid;place-items:center;padding:0 5px;border:0}
  .side .nav.sqnav{display:flex;justify-content:space-between;align-items:center;gap:6px;white-space:nowrap}.side .nav.sqnav .sqn{border:0;width:auto;height:auto;min-width:0;padding:0;margin:0;background:none;border-radius:0;display:inline-flex;gap:7px;align-items:center;font-style:normal}
  @media (max-width:1240px){.zsplit.po{grid-template-columns:minmax(0,1fr) minmax(330px,400px)}}
  @media (max-width:900px){.zrg{--zr:110px;--zc:74px}}
  @media (max-width:700px){.zrg{--zr:96px;--zc:70px}.zlx{padding-left:12px}.zhd h1{font-size:26px}.zgmd{margin-left:0}.zsplit.po{grid-template-columns:minmax(0,1fr)}.zmeta .zsnzb{margin-left:0}.zwk{grid-template-columns:1fr}.zpos .row{grid-template-columns:1fr}.zopt li{grid-template-columns:84px minmax(0,1fr)}}
.zmain{padding:22px 26px 40px}.zsplit{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;align-items:start}.zsplit.po{grid-template-columns:minmax(0,1fr) minmax(400px,470px)}.zpan{display:none;position:sticky;top:58px;max-height:calc(100vh - 74px);overflow:auto;border:1.5px solid #111;background:#fff}.zsplit.po .zpan{display:block}.zph{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-bottom:1.5px solid #111;background:#fff;position:sticky;top:0;z-index:3}.zph h2{font-size:22px;line-height:1.1;flex:1}.zph .x{border:1.5px solid #111;background:#fff;font-weight:900;width:28px;height:28px;flex:none}.zbk{display:none;border:0;background:none;font-weight:900;padding:0;margin-bottom:4px;text-decoration:underline;text-underline-offset:2px}.zback{border:0;background:none;font-weight:900;padding:8px 12px 0;text-decoration:underline;text-underline-offset:2px;display:block}.zptabs{display:flex;border-bottom:1.5px solid #111;padding:0 8px;overflow-x:auto;background:#fff;position:sticky;top:0}.zptabs button{border:0;background:none;padding:8px 10px;font-weight:900;border-bottom:3px solid transparent;margin-bottom:-1.5px;white-space:nowrap;display:flex;gap:6px;align-items:center}.zptabs button.on{border-bottom-color:var(--or);color:var(--or)}.zpn{font-size:10.5px;border:1.5px solid currentColor;border-radius:9px;padding:0 6px;line-height:15px}.zpn.a{background:var(--ambt);color:var(--ambk);border-color:var(--amb)}.zpb{padding:12px 14px 16px}.zfd{margin-bottom:16px}.zfd>h4{margin:0 0 7px;font:900 11px Lato,sans-serif;text-transform:capitalize;display:flex;gap:8px;align-items:center}.zp{display:inline-flex;gap:2px;vertical-align:middle}.zp i{width:8px;height:8px;border:1.5px solid #111;background:#fff;display:inline-block}.zp i.f{background:#111}.zk{display:inline-flex;align-items:center;gap:5px;font-weight:900;font-size:11.5px;white-space:nowrap}.zk i{width:12px;height:12px;display:inline-block;flex:none}.zk-Fixed i{background:#111}.zk-Protect i{background:var(--or)}.zk-Flex i{border:3px solid var(--or)}.zk-Gives i{border:2px dotted var(--or)}.zk-und i{border:1.5px solid #111;background:repeating-linear-gradient(45deg,#111 0 1.5px,transparent 1.5px 5px)}.zel{display:inline-flex;align-items:center;gap:6px;border:1.5px solid #111;padding:1px 7px;font-weight:900;font-size:11.5px;background:#fff;margin:2px 4px 2px 0;cursor:pointer;white-space:nowrap}.zel:hover{background:var(--tint)}.zel .im{font-weight:700;font-size:10.5px}.zsc{display:inline-flex;align-items:center;gap:6px;border:1.5px solid #111;padding:1px 7px;font-weight:900;font-size:11.5px;margin:2px 4px 2px 0;white-space:nowrap}.zow{display:inline-flex;align-items:center;gap:6px;font-weight:900;font-size:12px}.zow svg{width:14px;height:14px;flex:none}.sqz{--clem:#f28c28;--leaf:#4a7a2c;--clemk:#b86e00;--clemt:#fff3e6}.zav{display:inline-grid;place-items:center;flex:none;width:20px;height:20px;border-radius:50%;font:900 8.5px/1 Lato,sans-serif;letter-spacing:.03em;border:1.5px solid #fff;outline:2px dotted var(--clem);outline-offset:0;margin:0 2px;background:var(--leaf);background-clip:padding-box;color:#fff}.zav-you{background:var(--clem);color:#111;border:2.5px solid var(--leaf);outline:none;margin:0}.zav-their{border:2.5px solid var(--clem);outline:none;margin:0}.zav-you{position:relative;overflow:visible}.zav-you::after{content:"";position:absolute;top:-5px;right:-2px;width:9px;height:5px;background:var(--leaf);border-radius:0 100% 0 100%;transform:rotate(-25deg);pointer-events:none}.zldot .zav{width:18px;height:18px;font-size:8px}.zlwho{display:flex;gap:4px;align-items:center}.zchip .zav{width:18px;height:18px;font-size:8px}.zcw{display:inline-block;font-weight:900;font-size:10.5px;padding:0 6px;line-height:17px;border:1.5px solid #111;background:#fff;white-space:nowrap}.zst{font-weight:900;font-size:11.5px;background:var(--ambt);color:var(--ambk);border:1.5px solid var(--amb);padding:1px 8px;white-space:nowrap}.zst.r{background:var(--red);color:#fff;border-color:var(--red)}.zdep{display:inline-block;font-weight:900;font-size:10px;letter-spacing:.05em;padding:0 6px;border:1.5px solid #111;line-height:16px;white-space:nowrap;background:#fff}.zess{display:inline-block;font-weight:900;font-size:10.5px;background:var(--ind);color:#fff;padding:0 6px;line-height:17px;white-space:nowrap}.zessx{display:inline-block;font-weight:900;font-size:10.5px;background:#fff;color:var(--ind);border:1.5px solid var(--ind);padding:0 6px;line-height:15px;white-space:nowrap}.zgap{display:inline-block;font-weight:900;font-size:10.5px;background:var(--ambt);color:var(--ambk);border:1.5px solid var(--amb);padding:0 6px;line-height:15px;white-space:nowrap}.zlnk{border:0;background:none;padding:0;font-weight:900;text-decoration:underline;text-underline-offset:2px;cursor:pointer;font-size:12px}.zrsv{display:grid;grid-template-columns:1fr 1.25fr 1fr;gap:12px;margin-bottom:16px}.zrv{border:1.5px solid #111;padding:9px 12px;display:flex;flex-direction:column;gap:6px;background:#fff}.zrv.a{border-left:6px solid var(--amb)}.zrv.r{border-left:6px solid var(--red)}.zrv[data-go]{cursor:pointer}.zrv[data-go]:hover{background:var(--tint)}.zrvh{display:flex;justify-content:space-between;align-items:center;gap:8px}.zrvh b{font:600 18px "EB Garamond",serif}.zrvb{display:flex;height:14px;border:1.5px solid #111}.zrvb i{display:block;height:100%}.zrvb i.held{background:repeating-linear-gradient(90deg,var(--bud) 0 2px,#fff 2px 5px)}.zrvk{display:flex;flex-direction:column;gap:2px;font-size:11.5px;font-weight:700}.zrvk span{display:flex;align-items:center;gap:6px}.zrvk i{width:12px;height:12px;border:1.5px solid #111;flex:none;display:inline-block}.zrvk i.held{background:repeating-linear-gradient(90deg,var(--bud) 0 2px,#fff 2px 5px)}.zrvx{display:flex;justify-content:space-between;font-size:11px;font-weight:900;gap:8px;flex-wrap:wrap}.zsl{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 8px;align-items:center;font-size:10.5px;font-weight:900}.zsl .tr{position:relative;height:12px;border:1.5px solid #111;background:#fff}.zsl .tr i{position:absolute;left:0;top:0;bottom:0;background:#111}.zsl .tr.a i{background:var(--amb)}.zsl .tr em{position:absolute;top:0;bottom:0;background:var(--red)}.zsl .tr b{position:absolute;top:-4px;bottom:-4px;left:66.67%;width:2px;background:#111}.zsl .v{text-align:right;white-space:nowrap}.zsl .ax{grid-column:2;position:relative;height:13px;font-size:10px}.zsl .ax span{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap}.zsl div{display:flex;flex-direction:column;gap:3px;font-size:10.5px;font-weight:900;text-align:center}.zsl .bar{height:36px;border:1.5px solid #111;position:relative;background:#fff}.zsl .bar i{position:absolute;left:0;right:0;bottom:0;background:#111}.zsl .bar.a i{background:var(--amb)}.zsl .bar.r{border-color:var(--red);background:var(--red)}.zsl .bar.r::after{content:"over";position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-size:10px}.zsl .v.r{color:var(--red)}.zsl .v.a{color:var(--ambk)}.zcbar{display:flex;height:14px;border:1.5px solid #111}.zcbar i{display:block;height:100%}.zcbar i.c{background:#111}.zcbar i.ac{background:repeating-linear-gradient(45deg,#111 0 1.5px,#fff 1.5px 5px)}.zcbar i.g{background:var(--ambt);box-shadow:inset 0 0 0 2px var(--amb)}.zgl{display:flex;flex-direction:column;gap:4px}.zgr{display:flex;gap:8px;align-items:center;justify-content:space-between;font-weight:900;font-size:11px;color:var(--ambk)}.zgr .zel{white-space:normal;text-align:left;margin:0}.zbc{display:flex;gap:4px;flex-wrap:wrap}.zbc i{width:18px;height:18px;display:block}.zbc i.c{background:#111}.zbc i.ac{border:2px solid #111;background:repeating-linear-gradient(45deg,#111 0 1.5px,transparent 1.5px 5px)}.zbc i.g{border:2px solid var(--amb);background:var(--ambt)}.zhz{border:1.5px solid #111;margin-bottom:18px}.zhz-h{display:grid;grid-template-columns:270px minmax(0,1fr);background:#111;color:#fff;font-weight:900;font-size:11.5px}.zhz-d{display:grid;grid-template-columns:repeat(7,1fr)}.zhz-d span{padding:6px 6px;border-left:1px solid #444;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.zhz-d span.sd{background:var(--or)}.zhz-r{display:grid;grid-template-columns:270px minmax(0,1fr);border-top:1px solid var(--ln);cursor:pointer;min-height:40px;width:100%;border-left:0;border-right:0;border-bottom:0;background:#fff;text-align:left;padding:0}.zhz-r:hover,.zhz-r.sel{background:var(--tint)}.zhz-n{padding:8px 12px;font-weight:900;display:flex;gap:8px;align-items:center}.zhz-n svg{width:13px;height:13px;flex:none}.zhz-g{position:relative}.zhz-g .cols{position:absolute;inset:0;display:grid;grid-template-columns:repeat(7,1fr)}.zhz-g .cols i{border-left:1px solid var(--ln)}.zhz-g .cols i.sd{background:rgba(189,81,3,.07)}.zhz-now{position:absolute;top:0;bottom:0;width:2px;background:#111}.zfuse{position:absolute;top:12px;height:14px;background:#111}.zfuse.gate{background:var(--red)}.zfuse::after{content:"";position:absolute;right:-7px;top:-4px;width:12px;height:22px;background:inherit;clip-path:polygon(0 0,100% 50%,0 100%)}.ztail{position:absolute;top:18px;height:0;border-top:2px dotted #111}.ztail b{position:absolute;right:-4px;top:-9px;width:16px;height:16px;border-radius:50%;background:#fff;border:2px solid #111}.zhz-lab{position:absolute;top:11px;font-weight:900;font-size:11px;white-space:nowrap;background:#fff;padding:0 3px}.zxt{position:absolute;top:3px;transform:translateX(-50%);z-index:2}.zxo{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:50%;background:#fff;color:#111;border:1.5px solid #111;font-size:10px;font-weight:900}.zxo.gone{background:#e4e4e4;border-color:#e4e4e4;color:#2a2a2a;text-decoration:line-through}.zdg{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:22px;align-items:start}.zsplit.po .zdg{grid-template-columns:minmax(0,1fr)}.zlist{container-type:inline-size;min-width:0}@container (max-width:860px){.zrsv{grid-template-columns:1fr 1fr}.zrsv .zrv:nth-child(2){grid-column:1/-1;order:3}.zhz-h,.zhz-r{grid-template-columns:200px minmax(0,1fr)}.zhz-d span{font-size:10.5px;padding:6px 3px}.zhz-lab{font-size:10.5px}}
.zsplit.po .zrail{display:none}.zgrp{font:600 20px "EB Garamond",serif;margin:2px 0 8px;display:flex;align-items:baseline;gap:10px}.zgrp .c{font:900 12px Lato,sans-serif}.zdc{border:1.5px solid #111;margin-bottom:12px;display:grid;grid-template-columns:8px minmax(0,1fr);cursor:pointer;background:#fff;width:100%;text-align:left;padding:0}.zdc>.u{background:#111}.zdc.gate>.u{background:var(--red)}.zdc .in{padding:12px 14px}.zdc.today{border-width:3px}.zdc.sel{box-shadow:0 0 0 3px var(--or)}.zdc.done{opacity:1}.zdc.done .in{background:#fff}.zdc .t{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.zdc .t h3{font-size:21px;line-height:1.15}.zdc .t .zst{margin-left:auto}.zmeta{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-top:6px}.zcd{font-weight:900}.zcd.now{background:#111;color:#fff;padding:2px 8px}.zfb{display:flex;align-items:center;gap:8px;font-weight:900;font-size:11px;margin-top:6px}.zfb span{flex:1;height:8px;border:1.5px solid #111;position:relative}.zfb span i{position:absolute;left:0;top:0;bottom:0;background:#111}.zprot{display:flex;flex-wrap:wrap;align-items:center;gap:0;margin-top:8px;padding-top:6px;border-top:1px solid var(--ln)}.zprot>b{font-size:11px;margin-right:8px}.zlns{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px}.zexl{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}.zexc{font-weight:900;font-size:11px;display:inline-flex;gap:5px;align-items:center}.zexc.gone{text-decoration:line-through}.zrec{margin-top:8px;padding-top:8px;border-top:1px solid var(--ln);display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.zkids{margin:8px 0 0;padding:0;list-style:none;border-top:1px solid var(--ln)}.zkids li{display:flex;gap:10px;align-items:center;padding:5px 0;border-bottom:1px solid var(--ln)}.zsnzb{margin-left:auto;padding:2px 9px}.zdone{display:flex;gap:10px;align-items:center;font-weight:900}details.zcol>summary{list-style:none;cursor:pointer;font:600 20px "EB Garamond",serif;display:flex;gap:10px;align-items:baseline;margin:16px 0 8px}details.zcol>summary::-webkit-details-marker{display:none}details.zcol>summary::before{content:"›";font:900 16px Lato,sans-serif;transition:transform .15s}details.zcol[open]>summary::before{transform:rotate(90deg)}details.zcol>summary .c{font:900 12px Lato,sans-serif}.zsnzi{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 0;border-bottom:1px solid var(--ln)}.zsnzi .zb{margin-left:auto}.zrail .zbx{border:1.5px solid #111;margin-bottom:14px}.zrail .zbx h4{margin:0;background:#111;color:#fff;font-weight:900;font-size:12.5px;padding:7px 12px;display:flex;justify-content:space-between;align-items:center}.zrail .zbx h4 .zb{color:#111;padding:2px 8px}.zrail .zbx .zbd{padding:10px 12px}.zqk{display:grid;grid-template-columns:18px minmax(0,1fr);gap:8px;padding:7px 0;border-bottom:1px solid var(--ln)}.zqk:last-child{border:0}.zqk input{width:16px;height:16px;accent-color:#111;margin-top:2px}.zqk.done>span>b{text-decoration:line-through}.zqk.noown{background:linear-gradient(90deg,var(--ambt),transparent 60%)}.zqo{display:flex;gap:6px;align-items:center;margin-top:4px;flex-wrap:wrap}.zqo select{font:900 11.5px Lato,sans-serif;border:1.5px solid #111;padding:2px 4px;background:#fff;color:#111}.zrm{padding:8px 0;border-bottom:1px solid var(--ln)}.zrm:last-child{border:0}.zrm .to{display:flex;gap:6px;align-items:center;margin-top:4px;font-weight:900;font-size:12px;flex-wrap:wrap}.zci{padding:8px 0;border-bottom:1px solid var(--ln)}.zci:last-child{border:0}.zci .yn{display:flex;gap:6px;margin-top:6px}
.zcir{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.zcir select,.zcir input[type=date],.zstk select,.zstk input[type=date]{font:13px Lato,sans-serif;border:1.5px solid #111;padding:5px 8px;background:#fff;color:#111;max-width:100%;min-width:0;flex:1 1 130px}
.zcir .zfin{flex:1 1 100%}.zcid,.zstk label{display:flex;align-items:center;gap:6px;font-size:11.5px;flex:1 1 100%}.zcib{display:flex;gap:6px;flex:1 1 100%}
.zstk{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.zstk h4{flex:1 1 100%}.zstk label{flex:0 1 auto}.zstk input[type=date]{flex:0 1 auto}
.zciq{font-size:11.5px;font-weight:700;margin:2px 0 6px}
.zrvb i.flr,.zrvk i.flr{background:#111}
.zstale{margin-top:6px;padding:5px 8px;font-size:11.5px;font-weight:700;background:var(--ambt);color:var(--ambk);border:1.5px solid var(--amb)}.zstale .zlnk{color:var(--ambk)}.znoo{display:inline-block;font-weight:900;font-size:10.5px;background:var(--ambt);color:var(--ambk);border:1.5px solid var(--amb);padding:0 6px}.zwho{border:1.5px solid #111;padding:9px 11px;margin-bottom:14px}.zwho .l1{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.zwho .src{font-size:12px;margin-top:4px}.zwho .agr{margin-top:6px;font-weight:900;font-size:12px;border-left:4px solid #111;padding-left:8px}.zpos{margin-top:8px;border-top:1px solid var(--ln);padding-top:8px}.zpos label{display:flex;gap:6px;align-items:center;font-weight:700;font-size:12px;margin-top:6px}.zpos select,.zpos input[type=text],.zfin,.zadd input,.zadd select{font:13px Lato,sans-serif;border:1.5px solid #111;padding:5px 8px;background:#fff;color:#111;width:100%}.zpos .row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:8px;margin-top:6px}.zopt{border:1.5px solid #111;margin-bottom:10px;padding:10px 12px;cursor:pointer;background:#fff;width:100%;text-align:left;display:block;position:relative}.zopt.on{box-shadow:inset 0 0 0 2px #111;border-width:2px}.zopt.on::before{content:"";position:absolute;left:-2px;top:-2px;bottom:-2px;width:6px;background:#111}.zopt.sgd{border:2px dotted #111}.zopt.fbk{background:#f1f1f1;border-style:dashed}.zopt.gone{cursor:not-allowed;background:#f1f1f1}.zopt.gone h3{text-decoration:line-through}.zopt h3{font-size:19px;line-height:1.15;margin:2px 0 4px}.zopt .kt{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.zopt ul{margin:6px 0 0;padding:0;list-style:none}.zopt li{display:grid;grid-template-columns:96px minmax(0,1fr);gap:8px;padding:3px 0;border-top:1px solid var(--ln);font-size:12.5px}.zopt li .zln{font-size:10.5px}.zopt .bad{color:var(--red);font-weight:900}.zscg{display:inline-flex;font-weight:900;font-size:10.5px;line-height:17px;padding:0 7px;background:#111;color:#fff;border:1.5px solid #111;white-space:nowrap}.zscs{display:inline-flex;font-weight:900;font-size:10.5px;line-height:15px;padding:0 7px;background:#fff;color:#111;border:2px dotted #111;white-space:nowrap}[data-why].sw::after{content:attr(data-why);display:block;font:400 11px/1.35 Lato,sans-serif;color:#111;white-space:normal;margin-top:3px}
.zstr{display:inline-flex;font-weight:900;font-size:10.5px;line-height:15px;padding:0 7px;border:1.5px solid #111;white-space:nowrap}
.zkg{font:900 10.5px Lato,sans-serif;line-height:15px;padding:0 4px;border:1.5px dotted #111;background:#fff;color:#111;cursor:pointer;max-width:100%}.zfbl{display:inline-flex;font-weight:900;font-size:10.5px;line-height:15px;padding:0 7px;border:1.5px dashed #111;background:#fff;white-space:nowrap}.zmon{border:2px solid var(--amb);margin:4px 0 14px}.zmon-h{background:var(--ambt);color:var(--ambk);border-bottom:2px solid var(--amb);padding:7px 11px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-weight:900}.zmon-h h3{font-size:19px}.zmon-b{padding:8px 11px}.zcv{display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--ln)}.zcv input{width:16px;height:16px;accent-color:var(--bud)}.zcv .amt{font-weight:900;font-variant-numeric:tabular-nums}.zcv small{display:block;font-size:11.5px}.zcv.lock{background:repeating-linear-gradient(45deg,#f4efe8 0 4px,#fff 4px 8px)}.zcvh{font:900 11px Lato,sans-serif;text-transform:capitalize;margin:8px 0 2px}.zmet{display:flex;align-items:center;gap:10px;margin-top:8px;font-weight:900}.zmet .bar{flex:1;height:14px;border:1.5px solid #111;position:relative}.zmet .bar i{position:absolute;left:0;top:0;bottom:0;background:var(--bud)}.zcall{border-top:1.5px solid #111;padding-top:12px;margin-top:4px}.zcall .rsn{margin:8px 0}.zcall .go{width:100%;padding:9px}.zdsb{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#111;color:#fff;padding:9px 12px;margin-bottom:12px;font-weight:900}.zdsb .zb{margin-left:auto;background:#fff;color:#111}.zsnz{border:1.5px solid #111;padding:10px 12px;margin-top:10px;background:#fff}.zwk{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:6px 0}.zwk label{display:flex;gap:7px;align-items:flex-start;border:1.5px solid #111;padding:6px 8px;cursor:pointer;font-size:12px}.zwk label.off{background:#ececec;border-color:#ececec;cursor:not-allowed;text-decoration:line-through}.zwk input{accent-color:#111;margin-top:2px}.znt{font-size:12px;margin:6px 0 0}.zchk{border:1.5px solid #111;margin-bottom:8px;border-left-width:6px}.zchk.r{border-left-color:var(--red)}.zchk.a{border-left-color:var(--amb)}.zchk.k{border-left-color:#111}.zchk .h{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:7px 10px;font-weight:900}.zchk .h .who{margin-left:auto;font-size:11.5px}.zchk .d{padding:0 10px 8px;font-size:12.5px}.zchk .d .ba{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.zchk .d .ba s{text-decoration-thickness:2px}.zchk .d .zar{font-weight:900}.znoch{border:1.5px dashed #111;padding:7px 10px;font-size:12px}.zsum{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.zsum span{font-weight:900;font-size:11.5px;border:1.5px solid #111;padding:1px 8px}.zsum .r{background:var(--red);border-color:var(--red);color:#fff}.zsum .a{background:var(--ambt);border-color:var(--amb);color:var(--ambk)}.zml{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;padding:7px 0;border-bottom:1px solid var(--ln);font-size:12.5px}.zml .k{font-weight:900;font-size:10.5px;padding:0 6px;border:1.5px solid #111;white-space:nowrap;justify-self:start}.zml .k.d{background:#111;color:#fff}.zml .amt{font-weight:900;font-variant-numeric:tabular-nums;text-align:right}.zml .acct{font-weight:900}.zml .ty{grid-column:1/-1;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.zrel{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--ln)}.zrel .nm{font-weight:900;font-size:13.5px}.zrel .zsb{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:12px}.zscr{font:13px/1.45 "Courier Prime",Courier,monospace;border:1.5px solid #111;padding:10px 14px;white-space:pre-wrap;background:#fff}.zscr .slg{font-weight:700}.zscr mark{background:var(--ambt);color:#111}.zscr .gap2{letter-spacing:.3em}.zfile{display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--ln);font-weight:700}.zfile i{width:22px;height:26px;border:1.5px solid #111;display:inline-block;flex:none;position:relative}.zfile i::after{content:"";position:absolute;top:-1.5px;right:-1.5px;border-top:7px solid #fff;border-left:7px solid #111}.zadd{border:3px solid #111;padding:14px;margin-bottom:16px;background:#fff}.zadd .hh{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.zadd .hh h3{font-size:22px}.zadd .f{display:flex;flex-direction:column;gap:3px;margin-bottom:10px}.zadd .f>b{font-size:11.5px}.zadd .fr{display:grid;grid-template-columns:1fr 1fr;gap:10px}.zadd .els{display:flex;flex-wrap:wrap;gap:6px}.zadd .els label{display:inline-flex;gap:6px;align-items:center;border:1.5px solid #111;padding:2px 8px;font-weight:900;font-size:11.5px;cursor:pointer}.zadd .els label.on{background:#111;color:#fff}.zadd .els input{display:none}.zadd .ops{display:grid;grid-template-columns:1fr 1fr;gap:6px}.zadd .ownp{border:1.5px solid #111;padding:7px 10px;font-weight:900;display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.zadd .lnp{display:flex;flex-wrap:wrap;gap:10px}.zadd .lnp label{display:flex;gap:5px;align-items:center;cursor:pointer}.zadd .lnp input{accent-color:#111;width:auto}.zstage{font:italic 500 18px "EB Garamond",serif;color:var(--or);margin:4px 0 8px;display:flex;gap:10px;align-items:baseline}.zstage b{font:900 11px Lato,sans-serif;color:#111;border:1.5px solid #111;padding:0 6px;font-style:normal}.zrg{display:grid;grid-template-columns:150px repeat(7,minmax(0,1fr));border:1.5px solid #111}.zrg>div{border-top:1px solid var(--ln);border-left:1px solid var(--ln);min-height:46px}.zrg .hh{background:#111;color:#fff;font-weight:900;font-size:12px;padding:8px 8px;border-top:0;min-height:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.zrg .hh.sd{background:var(--or)}.zrg .rh{border-left:0;padding:10px 12px;font-weight:900;display:flex;align-items:center}.zcell{padding:7px 8px;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;gap:4px;font-size:11.5px;border:0;text-align:left;width:100%;background:#fff}.zcell .s{font-weight:900;font-size:11.5px}.zcell.ready .s::before{content:"✓ "}.zcell.open{box-shadow:inset 0 0 0 1.5px #111}.zcell.risk{background:var(--ambt);box-shadow:inset 5px 0 0 var(--amb)}.zcell.risk .s{color:var(--ambk)}.zcell.block{background:var(--red);color:#fff}.zcell.na{background:repeating-linear-gradient(45deg,#f4efe8 0 4px,#fff 4px 8px);cursor:default}.zcell.sel{outline:3px solid var(--or);outline-offset:-3px}.zcell .dk{font-weight:900;font-size:10.5px;text-decoration:underline;text-underline-offset:2px}.zrisk{width:100%;border-collapse:collapse;margin-top:6px}.zrisk tr.zrk-use td{background:var(--ambt)}.zrisk .zrpl{display:block;margin-top:4px;max-width:100%}.zrisk .zrpu{margin-top:4px}.zrp{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:7px 0;border-top:1px solid var(--ln)}.zrp:first-child{border-top:0}.zrp small{flex-basis:100%;font-weight:700}.zrp .zb{margin-left:auto}.zrp .tg{font-weight:900;font-size:10.5px;padding:0 6px;border:1.5px solid #111}.zrp .tg.a{background:var(--ambt);color:var(--ambk);border-color:var(--amb)}.zrisk th{background:#111;color:#fff;text-align:left;padding:6px 8px;font-size:11.5px}.zrisk td{padding:7px 8px;border-bottom:1px solid var(--ln)}.zrisk tr.hot td{background:var(--ambt)}.zrisk tr.hot td:first-child{box-shadow:inset 5px 0 0 var(--amb)}.zchs{font:900 11px Lato,sans-serif;border:1.5px solid #111;padding:1px 2px;background:#fff;color:#111}.zchs.l{background:#111;color:#fff}.zit{padding:9px 12px;border-top:1px solid var(--ln);display:flex;gap:10px;align-items:center;flex-wrap:wrap}.zit:first-child{border-top:0}.zit.onew{position:relative}.zit.onew::after{content:"";position:absolute;top:0;right:0;border-top:10px solid #111;border-left:10px solid transparent}.zbox{border:1.5px solid #111}.zpl{border:1.5px solid #111;margin:8px 0}.zplh{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 12px;cursor:pointer;width:100%;border:0;background:#fff;text-align:left}.zple{display:none;margin:0;padding:4px 12px 10px 34px;border-top:1px solid var(--ln)}.zpl.op .zple{display:block}.zsrch{font:13px Lato,sans-serif;border:1.5px solid #111;padding:6px 8px;background:#fff;color:#111;width:240px}.zlsum{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1.5px solid #111;margin-bottom:14px}.zlsc{padding:10px 14px;border-left:1px solid var(--ln);display:flex;gap:8px;align-items:baseline}.zlsc:first-child{border-left:0}.zlsc b{font:600 30px "EB Garamond",serif;line-height:1}.zlsc span{font-weight:900}.zchips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.zchip{border:1.5px solid #111;background:#fff;padding:4px 10px;font-weight:900;font-size:12px;display:inline-flex;gap:6px;align-items:center}.zchip.on{background:#111;color:#fff}.zchip svg{width:12px;height:12px}.zchip.on svg circle,.zchip.on svg path{stroke:#fff}.zchip.on svg [fill="#111"]{fill:#fff}.zldy{position:relative;padding-left:26px;margin-bottom:6px}.zldy::before{content:"";position:absolute;left:8px;top:34px;bottom:4px;width:2px;background:#111}.zldy h3{font-size:20px;margin:10px 0 6px;margin-left:-26px}.zldy h3 span{font:900 11px Lato,sans-serif;background:#111;color:#fff;padding:1px 7px;vertical-align:3px}.zle{position:relative;border:1.5px solid #111;margin-bottom:8px;background:#fff}.zle.ov{box-shadow:inset 5px 0 0 #111}.zle.sel{box-shadow:0 0 0 3px var(--or)}.zldot{position:absolute;left:-26px;top:10px;width:18px;height:18px;background:#fff;display:grid;place-items:center}.zldot svg{width:15px;height:15px}.zleh{display:grid;grid-template-columns:70px minmax(0,1fr) 150px 92px;gap:12px;align-items:center;padding:9px 12px;cursor:pointer;width:100%;border:0;background:none;text-align:left}.zleh:hover{background:var(--tint)}.zlmn b{font:600 18px "EB Garamond",serif;margin-right:8px}.zlch{font-size:12.5px;font-weight:700}.zlwho{font-weight:900;font-size:12px}.zlbd{display:flex;gap:4px;justify-content:flex-end;flex-wrap:wrap}.ztk{display:inline-block;font-weight:900;font-size:10.5px;padding:0 6px;line-height:17px;border:1.5px solid #111;white-space:nowrap}.ztk.knot{background:#111;color:#fff}.ztk.gate{background:var(--red);border-color:var(--red);color:#fff}.zovr{display:inline-block;font-weight:900;font-size:10.5px;padding:0 6px;border:1.5px solid #111;background:#fff;box-shadow:inset 3px 0 0 #111}.zlpos{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}.zlpos span{border:1.5px solid #111;padding:4px 9px;font-size:12.5px;font-weight:700}.zlpos span em{font-style:normal;font-weight:900;display:block;font-size:10.5px;text-transform:capitalize}@media (max-width:1100px){.zdg{grid-template-columns:minmax(0,1fr)}}
@media (max-width:900px){.zrg{grid-template-columns:110px repeat(7,minmax(74px,1fr));overflow-x:auto}.zstw{overflow-x:auto}.zleh{grid-template-columns:60px minmax(0,1fr)}.zleh .zlwho,.zleh .zlbd{grid-column:2}.zlbd{justify-content:flex-start}}
@media (max-width:700px){.zmain{padding:14px 12px 30px}.zsplit.po{grid-template-columns:minmax(0,1fr)}.zsplit.po>.zlist{display:none}.zsplit.po .zpan{position:static;max-height:none;border:0}.zbk{display:block}.zph{position:static}.zhz{display:none}.zrisk{min-width:620px}.zrsv{grid-template-columns:1fr!important}.zrsv .zrv:nth-child(2){grid-column:auto!important;order:0!important}.zhz-h,.zhz-r{grid-template-columns:120px minmax(0,1fr)}.zhz-d span{font-size:9.5px;padding:6px 2px}.zhz-lab{display:none}.zhz-n{font-size:11.5px;padding:6px 8px}.zlsum{grid-template-columns:repeat(2,minmax(0,1fr))}.zlsum .zlsc:nth-child(3){border-left:0}.zlsum .zlsc:nth-child(n+3){border-top:1px solid var(--ln)}.zlsc{padding:8px}.zlsc b{font-size:22px}.zsrch{width:100%}.zadd .fr,.zadd .ops{grid-template-columns:1fr}.zrg{grid-template-columns:96px repeat(7,minmax(70px,1fr))}}
.sqz .zb:disabled{opacity:1;background:#fff;color:#111;border:1.5px dashed #111;cursor:not-allowed}.sqi{width:1.7em;height:1.7em;vertical-align:-.45em;margin-right:.2em;flex:none}.zrg .hh.zms{display:flex;flex-direction:column;gap:1px;white-space:normal;line-height:1.15}.zrg .hh.zms small{font-weight:700;font-size:10.5px}.zrg .hh.zms.dn{background:#3a3a3a}.zrg .hh.zms.nx{box-shadow:inset 0 -4px 0 var(--or)}.sqz input::placeholder{color:#111;font-style:italic;opacity:1}
  .ef-rows{display:flex;flex-direction:column;gap:5px;max-width:100%;min-width:0}.ef-row{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;border:1px solid #111;padding:5px 8px;background:#fff}
  .ef-row.sg{border-style:dotted;border-width:2px}.ef-n{display:flex;gap:6px;align-items:center;flex-wrap:wrap;min-width:0;font:13px/1.35 Lato,sans-serif;color:#111}.ef-n b{font-weight:900}.ef-n small{font-size:11px;font-weight:700;color:#111;flex-basis:100%;overflow-wrap:anywhere;white-space:normal}.ef-row{min-width:0}.ef-n b{overflow-wrap:anywhere}
  .ef-n .hb-req{display:inline-flex;font-weight:900;font-size:10.5px;padding:0 6px;margin:0;border:1.5px solid #2f3590;line-height:16px}.ef-n .hb-req.E{background:#2f3590;color:#fff}.ef-n .hb-req.P{background:#dfe1f5;color:#2f3590;border-color:#dfe1f5}
  .ef-seg{display:inline-flex;border:1.5px solid #111;flex:none}@media(max-width:700px){.ef-seg{flex:1 1 100%;max-width:100%}.ef-seg button{flex:1 1 0;min-width:0;padding:3px 1px!important;font-size:10px!important;text-align:center}}.ef-seg button{border:0;border-left:1.5px solid #111;background:#fff;color:#111;font:900 11.5px Lato,sans-serif;padding:3px 9px;cursor:pointer}.ef-seg button:first-child{border-left:0}
  .ef-seg button.on.vm{background:#111;color:#fff}.ef-seg button.on.vc{background:#fcecc0;color:#5c4200}.ef-seg button.on.vx{background:#2f3590;color:#fff}.ef-seg button.on.sg{background:#fff;color:#111;box-shadow:inset 0 0 0 2px #111;text-decoration:underline dotted}.ef-seg button:disabled{cursor:default}
  .ef-ovr{font:900 11.5px Lato,sans-serif;color:#5c4200;background:#fcecc0;border:1.5px solid #e3a400;padding:2px 8px;margin-top:4px;display:block;white-space:normal;overflow-wrap:anywhere}
  .ef-line{font:700 11.5px Lato,sans-serif;color:#2f3590;margin-top:2px;white-space:normal;overflow-wrap:anywhere}
  .ef-c{display:inline-flex;align-items:center;gap:4px;font:900 10.5px Lato,sans-serif;padding:0 6px 0 0;line-height:17px;border:1.5px solid #2f3590;color:#2f3590;background:#fff;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
  .ef-c i{font-style:normal;display:inline-grid;place-items:center;width:17px;height:17px;background:#2f3590;color:#fff;flex:none}.ef-c.E.vm{background:#2f3590;color:#fff}.ef-c.E.vm i{background:#fff;color:#2f3590}.ef-c.P{border-color:#dfe1f5;background:#dfe1f5}
  .ef-c.vx{border-style:solid;background:#fff;color:#2f3590}.ef-c.vx i{background:#fff;color:#2f3590;border-right:1.5px solid #2f3590}.ef-c.E.vx{box-shadow:inset 0 -3px 0 #e3a400}.ef-c.vc i{background:#fcecc0;color:#5c4200}.ef-c.vu{border-style:dashed;background:#fff}.ef-c.vu i{background:#fcecc0;color:#5c4200}.ef-c.sg{border-style:dotted}
  .et-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin:8px 0}
  .et-t{--story:#bd5103;--sch:#14666b;--bud:#2c5e34;--ppl:#6d2d62;--sent:#111;--due:#6b4a2b;border:1.5px solid #111;padding:8px 10px;display:flex;flex-direction:column;gap:6px;background:repeating-linear-gradient(45deg,rgba(17,17,17,.05) 0 3px,transparent 3px 9px),#fff;min-width:0;font:13px/1.4 Lato,sans-serif;color:#111}
  .et-t.bad{border:2.5px solid #c0000f}.et-t.amb{border:2.5px solid #e3a400}.et-th{display:flex;gap:6px;align-items:center}.et-t .zln{display:inline-flex;align-items:center;gap:5px;font-weight:900;font-size:11px;padding:1px 7px 1px 0;white-space:nowrap}.et-t .zln::before{content:"";width:5px;height:15px;background:var(--c);flex:none}
  .et-t .L-story{--c:var(--story)}.et-t .L-sch{--c:var(--sch)}.et-t .L-bud{--c:var(--bud)}.et-t .L-ppl{--c:var(--ppl)}.et-t .L-sent{--c:var(--sent)}.et-t .L-due{--c:var(--due)}
  .et-n{width:19px;height:19px;border-radius:50%;background:#111;color:#fff;font:900 11px Lato,sans-serif;display:inline-grid;place-items:center;flex:none}
  .et-tw{font:600 17px 'EB Garamond',Garamond,serif;line-height:1.15}.et-tc{font-weight:900;font-size:12.5px}.et-t.bad .et-tc{color:#c0000f}.et-t.amb .et-tc{color:#5c4200}
  .et-ch{display:flex;flex-wrap:wrap;gap:5px}.et-mv{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.et-mv b{font-weight:900}
  .et-c{font:900 11px Lato,sans-serif;padding:2px 7px;border:1.5px solid #111;background:#fff;color:#111;max-width:100%;overflow-wrap:anywhere}.et-c.done{background:#111;color:#fff}.et-c.nw{background:repeating-linear-gradient(45deg,rgba(17,17,17,.1) 0 3px,#fff 3px 8px)}.et-c.block{background:#c0000f;border-color:#c0000f;color:#fff}.et-c.void{text-decoration:line-through;background:#e4e4e4;border-color:#e4e4e4;color:#2a2a2a}
  .et-dm{display:flex;height:16px;border:1.5px solid #111;background:#fff;margin-top:2px}.et-dm i{display:block;background:var(--bud,#2f6b3a)}.et-dm i.cut{background:repeating-linear-gradient(45deg,var(--bud,#2f6b3a) 0 2px,#fff 2px 6px)}.et-dm i.bk{background:#fff;box-shadow:inset 0 0 0 2px var(--bud,#2f6b3a)}.et-dm.ovr{border-color:#c0000f}.et-dm.ovr i.cut{background:repeating-linear-gradient(45deg,#c0000f 0 2px,#fff 2px 6px)}.et-dmx{display:flex;justify-content:space-between;gap:8px;font:900 11px Lato,sans-serif;margin-top:3px}.et-g{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px;align-items:center;font:900 11px Lato,sans-serif}.et-gb{position:relative;height:16px;border:1.5px solid #111;background:#fff}.et-gb i{position:absolute;top:0;bottom:0;left:0;background:#111}.et-gb i.ovr{background:#c0000f}.et-t.amb .et-gb i.ovr{background:#e3a400}.et-gb b{position:absolute;top:-5px;bottom:-5px;width:3px;background:#111}
  .et-w{display:flex;flex-direction:column;gap:3px}.et-wa{position:relative;height:26px;border:1.5px solid #111;background:#fff}.et-ww{position:absolute;top:0;bottom:0;background:#f6ece3;border-left:1.5px dashed #111;border-right:1.5px dashed #111}.et-wb{position:absolute;top:6px;height:12px;background:#111}.et-wb.bad{background:#e3a400}.et-wx{display:flex;justify-content:space-between;font:900 10.5px Lato,sans-serif}
  .et-pp{font-weight:900;font-size:12px;display:flex;gap:6px;align-items:center}
  .et-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 10px;border:1.5px solid #111;font:900 12px Lato,sans-serif;background:#fff;margin-top:10px}.et-cnt{padding:2px 9px;border:1.5px solid #111}.et-cnt.bad{background:#c0000f;border-color:#c0000f;color:#fff}.et-cnt.amb{background:#fcecc0;border-color:#e3a400;color:#5c4200}.et-req{display:flex;gap:4px;flex-wrap:wrap;margin-left:auto}
  .et-ml{list-style:none;margin:0 0 8px;padding:0}.et-ml li{display:flex;gap:8px;align-items:center;padding:3px 0;font:13px Lato,sans-serif}.et-ml button{border:1.5px solid #111;background:#fff;color:#111;font:900 11px Lato,sans-serif;padding:2px 8px;white-space:nowrap;cursor:pointer}.et-ml button.y{background:#111;color:#fff}.et-ml button.n{background:#fcecc0;border-color:#e3a400;color:#5c4200}.et-ml button:disabled{cursor:default}
  .et-hold{border:2.5px solid #c0000f;padding:6px 10px;margin:8px 0;font-weight:900}.et-hold b{background:#c0000f;color:#fff;padding:0 6px;margin-right:6px}.et-none{border:1.5px dashed #111;padding:6px 10px;font-size:12px;margin:6px 0}.et-ov input{border:1.5px solid #e3a400;padding:4px 7px;font:13px Lato,sans-serif}
  .hb-own.use{border-style:dashed;margin:8px 0}.hb-own select,.hb-own input{max-width:100%;box-sizing:border-box}.hb-own>select{width:100%}.hb-blk{grid-template-columns:19px minmax(0,1fr) minmax(0,1fr) 20px}.hb-try{margin-top:4px}
  .zfitl{margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}.zfitl .zess,.zfitl .zessx,.zfitl .zessu{white-space:normal}.zessx.x{box-shadow:inset 0 -3px 0 var(--amb)}.zessu{display:inline-block;font-weight:900;font-size:10.5px;background:var(--ambt,#fcecc0);color:var(--ambk,#5c4200);border:1.5px solid var(--amb,#e3a400);padding:0 6px;line-height:15px}
  .zovr{font-weight:900;font-size:10.5px;background:var(--ambt);color:var(--ambk);border:1.5px solid var(--amb);padding:0 6px;line-height:15px}.zmll{margin-top:6px;display:flex;gap:5px;flex-wrap:wrap}.zmlc{font-weight:900;font-size:10.5px;border:1.5px solid #111;padding:0 6px;line-height:15px}.zmlc.y{background:#111;color:#fff}.zmlc.n{background:var(--ambt);border-color:var(--amb);color:var(--ambk)}
  .zask{display:flex;gap:8px;align-items:center;font-weight:900;margin-bottom:8px}.zrw{border-left:5px solid #111;padding:2px 10px;margin-top:8px}
`;
  const FITCSS=`[data-why].sw::after{content:attr(data-why);display:block;font:400 11px/1.35 Lato,sans-serif;color:#111;white-space:normal;margin-top:3px}
  .ef-rows{display:flex;flex-direction:column;gap:5px;max-width:100%;min-width:0}.ef-row{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;border:1px solid #111;padding:5px 8px;background:#fff}
  .ef-row.sg{border-style:dotted;border-width:2px}.ef-n{display:flex;gap:6px;align-items:center;flex-wrap:wrap;min-width:0;font:13px/1.35 Lato,sans-serif;color:#111}.ef-n b{font-weight:900}.ef-n small{font-size:11px;font-weight:700;color:#111;flex-basis:100%;overflow-wrap:anywhere;white-space:normal}.ef-row{min-width:0}.ef-n b{overflow-wrap:anywhere}
  .ef-n .hb-req{display:inline-flex;font-weight:900;font-size:10.5px;padding:0 6px;margin:0;border:1.5px solid #2f3590;line-height:16px}.ef-n .hb-req.E{background:#2f3590;color:#fff}.ef-n .hb-req.P{background:#dfe1f5;color:#2f3590;border-color:#dfe1f5}
  .ef-seg{display:inline-flex;border:1.5px solid #111;flex:none}@media(max-width:700px){.ef-seg{flex:1 1 100%;max-width:100%}.ef-seg button{flex:1 1 0;min-width:0;padding:3px 1px!important;font-size:10px!important;text-align:center}}.ef-seg button{border:0;border-left:1.5px solid #111;background:#fff;color:#111;font:900 11.5px Lato,sans-serif;padding:3px 9px;cursor:pointer}.ef-seg button:first-child{border-left:0}
  .ef-seg button.on.vm{background:#111;color:#fff}.ef-seg button.on.vc{background:#fcecc0;color:#5c4200}.ef-seg button.on.vx{background:#2f3590;color:#fff}.ef-seg button.on.sg{background:#fff;color:#111;box-shadow:inset 0 0 0 2px #111;text-decoration:underline dotted}.ef-seg button:disabled{cursor:default}
  .ef-ovr{font:900 11.5px Lato,sans-serif;color:#5c4200;background:#fcecc0;border:1.5px solid #e3a400;padding:2px 8px;margin-top:4px;display:block;white-space:normal;overflow-wrap:anywhere}
  .ef-line{font:700 11.5px Lato,sans-serif;color:#2f3590;margin-top:2px;white-space:normal;overflow-wrap:anywhere}
  .ef-c{display:inline-flex;align-items:center;gap:4px;font:900 10.5px Lato,sans-serif;padding:0 6px 0 0;line-height:17px;border:1.5px solid #2f3590;color:#2f3590;background:#fff;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
  .ef-c i{font-style:normal;display:inline-grid;place-items:center;width:17px;height:17px;background:#2f3590;color:#fff;flex:none}.ef-c.E.vm{background:#2f3590;color:#fff}.ef-c.E.vm i{background:#fff;color:#2f3590}.ef-c.P{border-color:#dfe1f5;background:#dfe1f5}
  .ef-c.vx{border-style:solid;background:#fff;color:#2f3590}.ef-c.vx i{background:#fff;color:#2f3590;border-right:1.5px solid #2f3590}.ef-c.E.vx{box-shadow:inset 0 -3px 0 #e3a400}.ef-c.vc i{background:#fcecc0;color:#5c4200}.ef-c.vu{border-style:dashed;background:#fff}.ef-c.vu i{background:#fcecc0;color:#5c4200}.ef-c.sg{border-style:dotted}`;
  function addCss(){if(document.getElementById('hbCss'))return;const s=document.createElement('style');s.id='hbCss';s.textContent=css+P3CSS+P5CSS;document.head.appendChild(s)}
  addCss();

  {const _r0=render;const _r=function(){RND++;try{return _r0.apply(this,arguments)}finally{RND--}};render=function(){RND++;try{return rnd()}finally{RND--}};const rnd=function(){
    const ae=document.activeElement;const M0=document.getElementById('main');let kp=null;
    if(ON()&&M0&&ae&&M0.contains(ae)&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&!['checkbox','date'].includes(ae.type)){kp={l:ae.getAttribute('aria-label'),v:ae.value,s:ae.selectionStart,e:ae.selectionEnd}}
    _r();{const w=document.querySelector('.wrap');if(w){w.classList.toggle('hb-on',ON());if(!ON())w.classList.remove('hb-po')}}if(!ON()){sqBadgeSoon();return}addCss();if(!PAGES[page])page='The Squeeze';sqListen();
    const h0=H();if(h0&&h0.sensCan&&h0.sensCan('money','v')&&h0._sensOn&&!h0._sensOn.money&&!render._sl){render._sl=1;h0.sensLoad('money').then(()=>{render._sl=0;soon()})}
    if(page!=='The Squeeze'&&U&&U.sq&&U.sq.fp)U.sq.fp=null;HOLD=null;const sy=main.scrollTop;main.innerHTML=`<div class="hb">${PAGES[page]()}</div>`;panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';main.scrollTop=sy;{const w=document.querySelector('.wrap');if(w)w.classList.toggle('hb-po',!!main.querySelector('.hb-split.po,.zsplit.po'))}sureMark();sqNavPaint();if(page==='The Squeeze'){sqNav();ui().sqLast=Date.now();SQIN=1}else if(SQIN){SQIN=0;SQPREV=Date.now();const sb=document.querySelector('.wrap .side .sqnav .cnt');if(sb)sb.remove()}keep();sqBadge();try{p3After()}catch(x){if(window.console)console.warn('Producer Hat part 3',x)}
    if(kp&&kp.l){const x=[...main.querySelectorAll('input,textarea')].find(y=>y.getAttribute('aria-label')===kp.l);if(x&&!x.disabled&&x.value===kp.v){x.focus();try{x.setSelectionRange(kp.s,kp.e)}catch(z){}}}}}

  function elMut(id,fn,quiet){mut(o=>{const x=elOf(o,id);if(!x)return false;return fn(x,o)},quiet)}
  function newEl(o,it){const x=Object.assign({id:nid(),n:'New element',home:'PRODUCTION',tier:'',imp:null,srv:{sc:[],day:[],el:[]},req:[],pb:{k:''},cw:'',at:Date.now()},it||{});x.srv=Object.assign({sc:[],day:[],el:[]},x.srv||{});x.srv.sc=x.srv.sc.map(String);x.srv.day=(x.srv.day||[]).map(String);o.el.push(x);return x}
  function scrollPan(){setTimeout(()=>{const p=main.querySelector('.hb-pan');if(!p)return;const r=p.getBoundingClientRect();if(r.top<0||r.top>window.innerHeight-80)p.scrollIntoView({block:'start'})},30)}

  // ---------- API
  // a fit row's source on a tap (phones have no hover): tapping a fact or a chip shows its source under it
  if(!window.__groveWhy){window.__groveWhy=1;document.addEventListener('click',ev=>{const el=ev.target.closest&&ev.target.closest('[data-why]');document.querySelectorAll('[data-why].sw').forEach(z=>{if(z!==el)z.classList.remove('sw')});if(el)el.classList.toggle('sw')},true)}
  function fitCss(){if(document.getElementById('hbFitCss'))return;const st=document.createElement('style');st.id='hbFitCss';st.textContent=FITCSS;document.head.appendChild(st)}
  // part 5: entering Producer Hat on its first page (stage pages, ⌘K, a refresh, the header button) opens Tonight's Calls on a phone after wrap
  if(window.GroveBoard&&GroveBoard.show&&!GroveBoard.show._aw){const _sh=GroveBoard.show;GroveBoard.show=function(h,tool,pg){const go=tool==='hat'&&!AWNO&&(!pg||pg==='The Squeeze'||pg===AWP);const r=_sh.apply(this,arguments);if(go)safe(()=>awJump());return r};GroveBoard.show._aw=1}
  window.GroveHat={
    // part 4 · Scenarios (grove-scn.js) reads the Brief, the engine and the catches through this
    _x:{H,rec,mut,locksOf,srec,smut,sput,ui,canEdit,runRecipe,blkInput,BLK,rkSync:()=>rkSync(),uncom,tierFor,DRmoney:(l,c,t2)=>DR.money(l,c,t2),kindBlk,chBlk,kindOf,kinds:()=>KINDS.concat(own()),CATCHES,sqFacts,sqRun,ownerOf,elOf,scW,impOf,holds,allLines,lineAmt,acctFull,lineLabel,coverPool,suggest,elsFor,limEl,ciList,ciPick,qSort,repSince,KINDT,
      AREAS,AREATOOL,meN,isMe,first,dirFull,dpFull,ad1:()=>ad1(),members,memberFor,canAnswer,myUid,resp:()=>RL.L.slice(),respListen:()=>respListen(),nid,hmS,mClk,sqMoney,dayKeys,dayName,dayNum,dayScs,scDay,scKeys,scSet2,roleName,castKeys,castScs,castNow,needs,isNYU,canMoney,BBready,zpips,tierK:t=>tcls(t),logIt,WTN,SCN,maxDay,dS,dLong,clk,plural,tileH,T,e,safe,
      sqLog(t,ch,why,els,scs){smut(z=>{const o=rec();const d={t,els:(els||[]).filter(id=>elOf(o,id)),own:{k:'you'},prot:{sc:(scs||[]).map(String)},id:'scn'};logPush(z,{o},d,ch,why,{scn:1})},1)},
      addOwn(t,opts,els,ow,by){let id='u'+nid();smut(z=>{z.own=(z.own||[]).concat([{id,t:T(t),by:by||null,els:(els||[]).slice(),ow:ow||'auto',lanes:['sch','bud'],opts:opts.map(T).filter(Boolean),at:Date.now(),scn:1}])},1);SQC=null;return id},
      goPage(p){page=p;render()},page:()=>page},
    // the option engine, for the homes (Casting, Scouting, Needs) and for tests
    engineMany(L,opt){const R=runMany(rec(),L,opt||{});return R?{tiles:R.T.map(t=>({w:t.w,cap:t.cap,bad:!!t.bad,amb:!!t.amb})),hold:R.hold,mins:R.mins,money:R.money}:null},
    engine(sc,blk,opt){const R=runRecipe(rec(),sc,blk,opt||{});return R?{tiles:R.T.map(t=>({w:t.w,cap:t.cap,bad:!!t.bad,amb:!!t.amb,area:t.area,dept:t.dept,e:t.e})),fit:R.fit,ess:R.ess,hold:R.hold,ml:R.ml,ck:R.ck,none:R.none,mins:R.mins,money:R.money,lv:R.lv}:null},
    landQs(sc){return safe(()=>landQs(sc),[])},LANDN,
    kindBlk(k,sc,det){return kindBlk(k,sc,det)},places(){return places().map(p=>({v:p.v,n:p.n,g:p.g,areas:p.c?candAreas(p.c):[]}))},
    fitRows(kind,rc,extra){return fitRows(kind,rc,extra,true)},fitText(kind,rc,extra){return fitText(fitRows(kind,rc,extra))},fitScore(kind,rc,extra){return fitSum(fitRows(kind,rc,extra)).score},
    fitHTML(kind,rc,extra,fn,ed){fitCss();return fitHTML(kind,rc,extra,fn,ed)},fitCss,
    _p18(){const C=sqRun(true);return {cell:(ar,col)=>baseCell(C,ar,String(col)),slack:slackOf(C),cont:(()=>{const c=contOf(C);return c?{held:c.held,stale:c.stale,free:c.free,left:c.left,floor:c.floor,tot:c.tot}:null})(),q:C.Q.map(q=>({id:q.id,t:q.t}))}},
    _place(){return {groups:placeGroups(),sd:sdSets(),rows:rec().el.filter(x=>x.home==='LOCATIONS').map(x=>({id:x.id,place:elPlace(x),rows:rqRows(x).map(g=>({n:g.n,lv:g.lv,only:g.only,ids:g.ids})),offers:sdOffers(rec(),x)}))}},
    // The Squeeze › Status › Risks (HB65)
    risks(){page='The Squeeze';const u=sq();u.tab='s';u.fp=null;u.col.risks=1;render();const x=document.getElementById('zc-risks');if(x)x.scrollIntoView({block:'center'})},
    tab(k){const u=ui();u.tab=k==='el'?'el':'sc';if(!ON())GroveShell.tool('hat','Producer’s Brief');else{page='Producer’s Brief';render()}},
    // scenes
    sf(v){const u=ui();u.sf=u.sf===v?'':v;render()},
    sumT(){const u=ui();u.sum=u.sum?0:1;render()},
    stab(k){ui().stab=k;render()},
    sc(k){const u=ui();u.scOpen=k==null?null:(u.scOpen===k?null:k);u.ownEd=null;render();if(u.scOpen)scrollPan()},
    scJump(k){const u=ui();u.sf='';u.scOpen=u.scOpen===k?null:k;u.ownEd=null;render();if(u.scOpen){const r=main.querySelector(`.hb-srow[data-sc="${CSS.escape(k)}"]`);if(r&&window.innerWidth>900)r.scrollIntoView({block:'center'});else scrollPan()}},
    // HB48: the set pip again takes it off
    w(sc,i,ok){const o0=rec();const was=+((o0.sw[sc]||{}).w)||0;if(was===i)i=0;if(was===i)return;const rl=wRelied(sc);const dir=dirFull();
      // A(2): once a decision has relied on the weight, changing it needs the director too (she may enter their yes after talking)
      if(rl.length&&!ok&&dir&&!isMe(dir)){const u=ui();u.wpend={sc:String(sc),w:i};u.tab='sc';u.scOpen=String(sc);render();return}
      ui().wpend=null;mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};if(i)SW.w=i;else delete SW.w;const th=txH(sc);if(th&&i)SW.th=th;if(o.scored||rl.length)logIt(o,`Sc ${sc} weight ${was||'—'} → ${i||'—'}`,rl.length?`${dir&&!isMe(dir)?`Agreed with ${dir} · entered by ${meN()} after talking · `:''}${plural(rl.length,'decision')} relied on ${was||'—'}`:'Changed after scoring')});SQC=null},
    wNo(){ui().wpend=null;render()},
    wKeep(sc){mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};const th=txH(sc);if(!th||SW.th===th)return false;SW.th=th;logIt(o,`Sc ${sc} weight ${SW.w} kept after a script revision`,'')})},
    why(sc,v){mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};const t=T(v);if(t)SW.why=t;else delete SW.why})},
    land(sc,i,v){const u=ui();delete u['ml'+sc];mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};const L=(SW.land||[]).slice();L[i]=T(v);SW.land=L.filter(Boolean).slice(0,3)})},
    landAdd(sc){ui()['ml'+sc]=1;render();setTimeout(()=>{const L=main.querySelectorAll('.hb-mlr input');if(L.length)L[L.length-1].focus()},30)},
    landDel(sc,i){mut(o=>{const SW=o.sw[sc];if(!SW)return false;SW.land=(SW.land||[]).filter((x,j)=>j!==i)})},
    scored(on,b){if(!on&&!conf(b))return;mut(o=>{if(on){o.scored={at:Date.now(),dir:dirFull()||dirN()};logIt(o,`Story weights scored with ${dirN()}`,'')}else{o.scored=null;logIt(o,'Scoring mark cleared','')}})},
    sugAcc(sc,key){const x=suggest(sc,rec()).find(y=>y.key===key);if(!x)return;mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};SW.sug=Object.assign({},SW.sug,{[key]:'acc'});(SW.ch=SW.ch||[]).push({id:nid(),k:x.k,det:x.det||'',src:'suggested',at:Date.now()});logIt(o,`Sc ${sc} · accepted ${kindOf(x.k).n}`,x.why)})},
    sugRej(sc,key){const x=suggest(sc,rec()).find(y=>y.key===key);mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};SW.sug=Object.assign({},SW.sug,{[key]:'rej'});logIt(o,`Sc ${sc} · rejected ${x?kindOf(x.k).n:'a suggestion'}`,x?x.why:'')})},
    // picking a kind shows its recipe (pre-filled from facts) with Try it on, before it is added
    chKind(sc,k){const u=ui();if(k==='__own'){GroveHat.ownNew();return}if(!k){u.ownEd=null;render();return}const K=kindOf(k);const det=T((document.getElementById('hbChD')||{}).value||'');
      u.ownEd={use:1,k,n:K.n,by:kindBy(K),blk:kindBlk(k,sc,det),tsc:sc,ml:{},det,rw:!!(document.getElementById('hbChR')||{}).checked,min:K.min||''};render()},
    chEdit(sc,id){const u=ui();const c=((rec().sw[sc]||{}).ch||[]).find(x=>x.id===id);if(!c)return;if(u.ownEd&&u.ownEd.cid===id){u.ownEd=null;render();return}const K=kindOf(c.k);
      u.ownEd={use:1,cid:id,k:c.k,n:K.n,by:kindBy(K),blk:clone(chBlk(c,sc)),tsc:sc,ml:{[sc]:Object.assign({},c.ml||{})},det:c.det||'',rw:!!c.rw,min:K.min||'',why:(c.ov||{}).why||''};render()},
    chAdd(sc){const u=ui();const use=u.ownEd&&u.ownEd.use?u.ownEd:null;const k=use?use.k:((document.getElementById('hbChK')||{}).value||'');if(k==='__own'){GroveHat.ownNew();return}if(!k){toast('Pick a kind of change');return}
      const det=T((document.getElementById('hbChD')||{}).value||'');const rw=!!(document.getElementById('hbChR')||{}).checked;const blk=use?clone(use.blk||[]):kindBlk(k,sc,det);const ml=use?Object.assign({},(use.ml||{})[sc]||{}):{};
      const R=runRecipe(rec(),sc,blk,{ml});if(R&&R.hold.length){toast('Held: '+R.hold[0].t);return}const miss=R?R.sum.essX:[];const why=T((use||{}).why||'');
      if(miss.length&&!why){toast('Give your reason to agree it without “'+miss[0].n+'”');const i=document.getElementById('hbOvWhy');if(i)i.focus();return}
      const ov=miss.length?{rq:miss.map(f=>f.n),why}:null;
      mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};SW.ch=SW.ch||[];const c=Object.assign({id:use&&use.cid?use.cid:nid(),k,det,blk,ml,src:'session',at:Date.now()},rw?{rw:1}:{},ov?{ov}:{});
        const i=use&&use.cid?SW.ch.findIndex(x=>x.id===use.cid):-1;if(i>=0){c.src=SW.ch[i].src||'session';c.at=SW.ch[i].at||c.at;SW.ch[i]=c}else SW.ch.push(c);
        logIt(o,`Sc ${sc} · ${i>=0?'updated':'agreed'} ${kindOf(k).n}${det?' · '+det:''}`,ov?`Override · without ${ov.rq.map(n=>'“'+n+'”').join(', ')}: ${ov.why}${ethNote(miss)}`:'');
        if(ov)miss.forEach(f=>{const y=elOf(o,f.el);if(y)y.ovr=(y.ovr||[]).concat([{rq:f.n,rid:f.rid,why,opt:`${kindOf(k).n} on sc ${sc}`,on:f.on||'',at:Date.now()}]).slice(-20)})});u.ownEd=null},
    chDel(sc,id,b){if(!conf(b))return;mut(o=>{const SW=o.sw[sc];if(!SW)return false;const c=(SW.ch||[]).find(x=>x.id===id);SW.ch=(SW.ch||[]).filter(x=>x.id!==id);if(c)logIt(o,`Sc ${sc} · removed ${kindOf(c.k).n}`,'')})},
    // your own kinds
    ownNew(){const u=ui();u.ownEd={k:'own_'+nid(),n:'',cat:CATS[3],by:'dir',blk:[],when:'never',min:'',ml:{},tsc:u.scOpen||''};render();setTimeout(()=>{const i=main.querySelector('input[aria-label="Change name"]');if(i){i.focus();i.scrollIntoView({block:'nearest'})}},40)},
    ownEdit(k){const x=own().find(y=>y.k===k);if(!x)return;const u=ui();u.ownEd=Object.assign({ml:{},tsc:u.scOpen||''},clone(x));render()},
    ownClose(){ui().ownEd=null;render()},
    ownSet(k,i,v){const u=ui();const x=u.ownEd;if(!x)return;const sc=x.tsc&&SCN()[x.tsc]?x.tsc:u.scOpen;
      if(k==='blk'){const b=x.blk[i];if(!b)return;if(v==='__new'){b.nw=1;b.v='';render();setTimeout(()=>{const el=main.querySelectorAll('.hb-blk')[i];const inp=el&&el.querySelector('input');if(inp)inp.focus()},30);return}b.v=v}
      else if(k==='nwoff'){if(x.blk[i])delete x.blk[i].nw}
      else if(k==='newplace'){const b=x.blk[i];const name=T(v);if(!b||!name)return;const h=H();if(!h||!h.canEdit(['loc'])){toast('Adding a place needs edit access to Locations');return}const id='scand~'+nid();const sets=sc?[T((SCN()[sc]||{}).set)].filter(Boolean):[];
        h.put(id,{t:'scand',ar:'loc',w:['loc'],d:{name,stage:'Scouting',address:'',owner:'',sets,free:{},rep:safe(()=>GroveScout.newRep(),{}),pwr:[],ph:[]}});delete b.nw;b.v='cand:'+id}
      else if(k==='blkdel')x.blk.splice(i,1);else if(k==='blkadd'){if(v)x.blk.push({k:v,v:v==='light'?'Natural light':''})}
      else if(k==='min'){const n=parseInt(String(v).replace(/[^0-9]/g,''),10);x.min=isNaN(n)?'':n}
      else if(k==='ml'){if(!sc)return;x.ml=x.ml||{};const m=x.ml[sc]=Object.assign({},x.ml[sc]);if(m[i]===1)m[i]=0;else if(m[i]===0)delete m[i];else m[i]=1}
      else if(k==='why'){x.why=v;const o=rec();const R=sc?runRecipe(o,sc,x.blk||[],{}):null;const b=document.getElementById('hbOwnUse');if(b&&R&&!R.hold.length){b.disabled=!!(R.sum.essX.length&&!T(v))}return}
      else if(k==='det'||k==='rw'){x[k]=v;return}
      else x[k]=k==='n'?T(v):v;
      if(k==='n')return;soon()},
    ownSave(sc){const x=ui().ownEd;if(!x)return;if(!T(x.n)){toast('Name your change');return}if(!x.blk.length){toast('Add at least one building block');return}
      const blk=x.blk.map(b=>({k:b.k,v:b.v}));const K={k:x.k,n:x.n,cat:x.cat,by:x.by,blk,when:x.when,min:x.min};let ov=null,miss=[];
      if(sc){const R=runRecipe(rec(),sc,blk,{});if(R&&R.hold.length){toast('Held: '+R.hold[0].t);return}miss=R?R.sum.essX:[];if(miss.length&&!T(x.why)){toast('Give your reason to agree it without “'+miss[0].n+'”');const i=document.getElementById('hbOvWhy');if(i)i.focus();return}if(miss.length)ov={rq:miss.map(f=>f.n),why:T(x.why)}}
      const L=own().filter(y=>y.k!==x.k).concat([K]);GroveData.putPersonal('_hat','own',L);const ml=Object.assign({},(x.ml||{})[sc]||{});ui().ownEd=null;
      if(sc)mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};(SW.ch=SW.ch||[]).push(Object.assign({id:nid(),k:x.k,det:'',blk:clone(blk),ml,src:'session',at:Date.now()},ov?{ov}:{}));logIt(o,`Sc ${sc} · agreed ${x.n}`,ov?`Your own change · override without ${ov.rq.map(n=>'“'+n+'”').join(', ')}: ${ov.why}${ethNote(miss)}`:'Your own change');
        if(ov)miss.forEach(f=>{const y=elOf(o,f.el);if(y)y.ovr=(y.ovr||[]).concat([{rq:f.n,rid:f.rid,why:ov.why,opt:`${x.n} on sc ${sc}`,on:f.on||'',at:Date.now()}]).slice(-20)})});else render()},
    ownDel(b){const x=ui().ownEd;if(!x||!conf(b))return;GroveData.putPersonal('_hat','own',own().filter(y=>y.k!==x.k));ui().ownEd=null;render()},
    // elements: list
    flt(k,v){const u=ui();if(k==='dept')u.dept=v||'';else u[k]=u[k]?0:1;render()},
    q(v){ui().q=v;GroveKeep.calm('',render)},
    grp(t){const u=ui();u.grp[t]=(t===''?u.grp['']!==0:!!u.grp[t])?0:1;render()},
    open(id){const u=ui();u.open=id==null?null:(u.open===id?null:id);u.ptab='decide';u.rsc=null;u.rv='sc';u.full=null;u.addLn=0;render();if(u.open)scrollPan()},
    goEl(id){const o=rec();const x=elOf(o,id);if(!x)return;page='Producer’s Brief';const u=ui();u.tab='el';u.open=id;u.ptab='decide';u.dept='';u.q='';u.ess=u.gaps=u.und=0;u.grp[x.tier||'']=1;render();scrollPan()},
    ptab(k){const u=ui();u.ptab=k;u.addLn=0;render()},
    newEl(){const u=ui();let id=null;mut(o=>{id=newEl(o).id},true);if(!id)return;u.open=id;u.ptab='decide';u.grp['']=1;u.dept='';u.q='';u.ess=u.gaps=u.und=0;render();scrollPan();setTimeout(()=>{const i=main.querySelector('.hb-en');if(i){i.focus();i.select()}},50)},
    trayT(){const u=ui();u.tray=u.tray?0:1;render()},
    tick(k,on){const u=ui();u.tick=u.tick||{};if(on)u.tick[k]=1;else delete u.tick[k];render()},
    tickAll(){const u=ui();const TR=tray(rec());const all=TR.every(t=>u.tick[t.key]);u.tick={};if(!all)TR.forEach(t=>u.tick[t.key]=1);render()},
    trayAdd(){const u=ui();const o0=rec();const TR=tray(o0).filter(t=>u.tick[t.key]);if(!TR.length)return;
      mut(o=>{TR.forEach(t=>{const m=t.make||{};const x=newEl(o,Object.assign({n:t.n,home:t.home,src:t.key,cw:m.cw!==undefined?m.cw:cwFor(t.home)},clone(m)));if(m.cw===undefined)x.cw=cwFor(t.home)})});u.tick={};u.grp['']=1;render()},
    trayDis(){const u=ui();const keys=Object.keys(u.tick||{}).filter(k=>u.tick[k]);if(!keys.length)return;mut(o=>{keys.forEach(k=>o.sugNo[k]=1)});u.tick={}},
    askAbove(v){const n=parseFloat(String(v).replace(/[$,]/g,''));mut(o=>{const was=o.askAbove;if(String(v).trim()===''||isNaN(n)||n<0){if(was==null)return false;delete o.askAbove}else{if(was===n)return false;o.askAbove=n}logIt(o,`Ask me above · ${was!=null?sqMoney(was):'none'} → ${o.askAbove!=null?sqMoney(o.askAbove):'none'}`,'')})},
    lock(k,v){if(!canEdit()||!safe(()=>GroveTL.setLock(k,v),false)){render();return}if((rec().locks||{})[k])mut(o=>{o.locks=Object.assign({},o.locks);delete o.locks[k]});else render()},
    // elements: decide
    set(id,k,v){elMut(id,(x,o)=>{if(k==='n'){const t=T(v);if(!t)return false;x.n=t;delete x.nA}else if(k==='home')x.home=v;else if(k==='cw'){x.cw=v;if(!v)x.their=false}else if(k==='their')x.their=!!v;
      else if(k==='ev'){const t=T(v);if((x.ev||'')===t)return false;x.ev=t||undefined}
      else if(k==='eth'){x.eth=!!v;if(x.eth){x.cw=dirFull()||x.cw||'the director';logIt(o,`${x.n} · flagged ethical or representational`,'')}}})},
    imp(id,i){elMut(id,x=>{x.imp=x.imp===i?null:i})},
    tier(id,t){elMut(id,(x,o)=>{if((x.tier||'')===t)return false;const was=x.tier||'Undecided';x.tier=t;logIt(o,`${x.n} · ${was} → ${t||'Undecided'}`,'')});ui().grp[t]=1},
    rqTyp(id,v){rqTyped[id]=v},
    rqAdd(id,v){const n=T(v);if(!n)return;rqTyped[id]='';{const x0=elOf(rec(),id);const off=x0&&reqSug(x0).find(r=>/^sd:/.test(r.k)&&words(r.n)===words(n));if(off){GroveHat.rqAcc(id,off.k);return}}elMut(id,x=>{if(x.req.some(r=>words(r.n)===words(n)))return false;x.req.push({id:nid(),n,lv:'E'})});setTimeout(()=>{const i=main.querySelector('input[aria-label="Add a requirement"]');if(i)i.focus()},30)},
    rqLv(id,rid){elMut(id,x=>{const g=rqRows(x).find(z=>z.ids.includes(rid));if(!g)return false;const v={E:'P',P:'O',O:'E'}[g.lv]||'E';g.M.forEach(r=>r.lv=v)})},
    rqDel(id,rid,b){if(!conf(b))return;elMut(id,(x,o)=>{const g=rqRows(x).find(z=>z.ids.includes(rid));const ids=g?g.ids:[rid];x.req.filter(z=>ids.includes(z.id)).forEach(r=>{/* a note's requirement taken off isn't offered again until its words change */if(/^note:/.test(r.sg||''))x.reqNo=[...new Set((x.reqNo||[]).concat([r.sg]))];const m=/^sd:(.+)$/.exec(r.sg||'');if(m)o.sdX=(o.sdX||[]).filter(z=>z.id!==m[1]).concat([{id:m[1],at:Date.now()}])});x.req=x.req.filter(z=>!ids.includes(z.id))})},
    rqAcc(id,k){const o0=rec();const x0=elOf(o0,id);const s=x0&&reqSug(x0,o0).find(r=>r.k===k);if(!s)return;elMut(id,x=>{if(x.req.some(r=>r.sg===k))return false;const old=s.b&&x.req.find(r=>noteOn(r,s));if(old){old.n=s.n;old.sg=k;return}x.req.push(Object.assign({id:s.rid||nid(),n:s.n,lv:s.lv||'E',sg:k},s.set?{set:s.set}:{},s.set&&elPlace(x).length>1?{only:[s.set]}:{}))})},
    rqRej(id,k,b){const m=/^sd:(.+)$/.exec(k);if(m){if(!conf(b))return;elMut(id,(x,o)=>{o.sdX=(o.sdX||[]).filter(z=>z.id!==m[1]).concat([{id:m[1],at:Date.now()}])});return}elMut(id,x=>{x.reqNo=[...new Set((x.reqNo||[]).concat([k]))]})},
    rqEdit(id,rid){rqEd=id?{el:id,rid}:null;render();if(id)setTimeout(()=>{const i=document.getElementById('hbRqEd');if(i){i.focus();i.select()}},30)},
    rqDraft(v){if(rqEd)rqEd.v=v},
    rqName(id,rid,v){if(RND||!rqEd||rqEd.el!==id||rqEd.rid!==rid)return;rqEd=null;const n=T(v);const x0=elOf(rec(),id);const r0=x0&&x0.req.find(z=>z.id===rid);const g0=x0&&rqRows(x0).find(z=>z.ids.includes(rid));const mem=g0?g0.ids:[rid];if(!r0||!n||n===r0.n||x0.req.some(z=>!mem.includes(z.id)&&words(z.n)===words(n))){render();return}
      elMut(id,x=>{const R_=x.req.filter(z=>mem.includes(z.id));if(!R_.length)return false;R_.forEach(r=>{r.n=n;if(/^sd:/.test(r.sg||''))r.ed=Date.now()})})},
    // which sets a requirement is for, on a place that covers several (none picked = every set: shared)
    rqScp(id,rid){const x0=id&&elOf(rec(),id);const r0=x0&&x0.req.find(z=>z.id===rid);rqSc=!id||(rqSc&&rqSc.el===id&&rqSc.rid===rid)?null:{el:id,rid,w:r0?words(r0.n):''};render()},
    rqSet(id,rid,k){elMut(id,(x,o)=>{const g=rqRows(x).find(z=>z.ids.includes(rid));if(!g)return false;const pl=g.place;let cur=g.only?g.only.slice():pl.slice();
      if(k==='*'){if(!g.only)return false;cur=pl.slice()}else if(!g.only)cur=[k];else if(cur.includes(k)){if(cur.length===1)return false;cur=cur.filter(z=>z!==k)}else cur=cur.concat([k]);const sh=pl.every(z=>cur.includes(z));
      if(!g.M.some(r=>/^sd:/.test(r.sg||''))){g.M.forEach((r,i)=>{if(i){x.req=x.req.filter(z=>z!==r);return}if(sh)delete r.only;else r.only=cur.slice()});return}
      // linked to Script Desk: one member per set, so each set's need stays its own there; a set taken out loses it in Script Desk too
      const have=new Set();g.M.forEach(r=>{const k2=setK(r.set||((r.only||[])[0])||'');if(!cur.includes(k2)){x.req=x.req.filter(z=>z!==r);const m=/^sd:(.+)$/.exec(r.sg||'');if(m)o.sdX=(o.sdX||[]).filter(z=>z.id!==m[1]).concat([{id:m[1],at:Date.now()}]);return}r.only=[k2];have.add(k2)});
      cur.forEach(k2=>{if(!have.has(k2))x.req.push({id:nid(),n:g.n,lv:g.lv,only:[k2]})})})},
    needsIn(){needsSoon()},
    pb(id,k,v){elMut(id,(x,o)=>{if(k==='k'){if(x.pb.k===v)return false;x.pb={k:v,v:'',why:''}}else if(k==='v')x.pb.v=T(v);else if(k==='why'){x.pb.why=T(v);if(x.pb.why)logIt(o,`${x.n} · accepted with no Plan B`,x.pb.why)}})},
    pbUse(id,v){elMut(id,x=>{x.pb={k:'2nd',v,why:''}})},
    del(id,b){if(!conf(b))return;mut(o=>{const x=elOf(o,id);if(!x)return false;{const m=/^set:(.+)$/.exec(x.src||'');const D=m&&sdSets();const st=D&&D.sets.find(z=>z.k===m[1]);if(st){o.sdN=Object.assign({},o.sdN);o.sdN[st.k]=st.L.map(n=>n.id)}}o.el=o.el.filter(y=>y.id!==id);o.el.forEach(y=>{y.srv.el=(y.srv.el||[]).filter(z=>z!==id)});if(x.src)o.sugNo[x.src]=1;logIt(o,`${x.n} · deleted`,'')});ui().open=null},
    // serves
    srvAdd(id,v){if(!v)return;const [k,...r]=v.split(':');const val=r.join(':');elMut(id,x=>{const L=x.srv[k]=x.srv[k]||[];if(L.includes(val))return false;L.push(val)})},
    srvDel(id,key,b){if(!conf(b))return;const [k,...r]=key.split(':');const val=r.join(':');elMut(id,x=>{x.srv[k]=(x.srv[k]||[]).filter(z=>z!==val);x.srvNo=[...new Set((x.srvNo||[]).concat([key]))]})},
    srvAcc(id,key){GroveHat.srvAdd(id,key)},
    srvRej(id,key){elMut(id,x=>{x.srvNo=[...new Set((x.srvNo||[]).concat([key]))]})},
    handAdd(id,d){if(!d)return;elMut(id,x=>{x.hand=[...new Set((x.hand||[]).concat([d]))]})},
    handDel(id,d){elMut(id,x=>{x.hand=(x.hand||[]).filter(z=>z!==d)})},
    // money
    lnHand(id){ui().addLn=id||0;render()},
    lnAdd(id,key){if(!key)return;const l=allLines().find(z=>z.key===key);if(!l)return;ui().addLn=0;elMut(id,x=>{x.lnNo=(x.lnNo||[]).filter(k=>k!==key);x.ln=(x.ln||[]).filter(k=>(k.sub?k.id+'~'+k.sub:k.id)!==key).concat([{a:l.a,id:l.id,sub:l.sub||undefined,d:lineLabel(l)}])})},
    lnPick(id,w,key){const l=allLines().find(z=>z.key===key);if(!l)return;elMut(id,x=>{x.lnPick=Object.assign({},x.lnPick,{[w]:key})})},
    lnDel(id,key,b){if(!conf(b))return;elMut(id,x=>{x.ln=(x.ln||[]).filter(k=>(k.sub?k.id+'~'+k.sub:k.id)!==key);x.lnNo=[...new Set((x.lnNo||[]).concat([key]))];if(x.lnPick)for(const w in x.lnPick)if(x.lnPick[w]===key)delete x.lnPick[w]})},
    breakOut(id,key){const o=rec();const x=elOf(o,id);if(!x||!window.GroveBB)return;if(!safe(()=>GroveBB.canEdit(),false)){toast('You can view the budget, not change it');return}const kn=known(x);let sub=null;
      GroveBB.mutL(L=>{for(const ac in L.A){const r=(L.A[ac]||[]).find(z=>z.id===key);if(!r)continue;if(r.sub&&r.sub.length)return false;const R=GroveBB.num(r.r);const rest=R!=null&&kn!=null?Math.max(0,Math.round((R-kn)*100)/100):r.r;
        sub=nid();r.sub=[{id:nid(),d:r.d||'',a:r.a,u:r.u,x:r.x,r:rest},{id:sub,d:x.n,a:1,u:r.u==='Allow'?'Allow':'Flat',x:1,r:kn!=null?kn:''}];r.a='';r.u='';r.x=1;r.r='';sub={a:ac,id:r.id,sub};return}return false},1);
      if(!sub)return;elMut(id,y=>{y.ln=(y.ln||[]).filter(k=>k.id!==key||k.sub).concat([{a:sub.a,id:sub.id,sub:sub.sub,d:x.n}]);y.lnNo=[...new Set((y.lnNo||[]).concat([key]))]});toast('Broken out in Budget & Books')},
    // reference
    rsc(sc){const u=ui();u.rsc=u.rsc===sc?null:sc;u.full=null;render()},
    full(sc){const u=ui();u.full=u.full===sc?null:sc;render()},
    rv(v){ui().rv=v;render()},
    fileAdd(id){const i=document.createElement('input');i.type='file';i.accept='image/*,application/pdf';i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;let u='';
      try{if(/^image\//.test(f.type)&&window.GroveImg&&GroveImg.shrink){const r=await GroveImg.shrink(f,'photo');u=typeof r==='string'?r:(r&&r.u)||''}}catch(x){}
      if(!u)u=await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(String(fr.result||''));fr.onerror=()=>res('');fr.readAsDataURL(f)});
      if(!u){toast('That file could not be read');return}if(u.length>450000){toast('That file is too large to keep here');return}
      const h=H();if(!h||!canEdit())return;h.put('phf~'+nid(),{t:'phf',ar:'hat',w:['hat'],d:{el:id,n:f.name,m:f.type||'',u,at:Date.now()}});soon()};i.click()},
    fileOpen(fid){const r=safe(()=>H().get(fid),null);if(!r||!r.d||!r.d.u)return;const m=r.d.m||(r.d.u.match(/^data:([^;]+)/)||[])[1]||'';
      if(/pdf/.test(m)&&window.GroveForms&&GroveForms.show){GroveForms.show(GroveForms.fromB64(r.d.u),m,r.d.n);return}const w=window.open();if(w)w.document.write(`<img src="${r.d.u}" style="max-width:100%">`)},
    fileDel(fid,b){if(!conf(b))return;const h=H();if(h&&canEdit()){h.remove(fid);soon()}},
    print(){return GrovePrint.job(async()=>{const x=prSrc();if(!x.h){toast('Nothing to print yet');return}if(ON())render();await GrovePrint.print(()=>x)})},
    // read by the Cap Solver and later parts
    rec:()=>rec(),
    elements:()=>rec().el,
    impOf:x=>impOf(rec(),x),
    // HB39: the lines the Brief holds, kept with the budget's protected data, for someone who has the budget and not Producer Hat
    shareHolds(){holdsOut()},
    holds(){const hk=holds();const o=hk.o;const out={};for(const key in hk.M){const x=elOf(o,hk.M[key].el);if(!x)continue;const k=(hk.L[x.id]||[]).find(z=>z.key===key);out[key]={id:x.id,n:x.n,tier:x.tier||'',cw:x.cw||'',their:!!x.their,shared:!!(k&&isShared(x,k)),known:known(x)}}return out},
    // the line's own place in Budget & Books (HB47)
    goLine(ac,id,sub){GroveShell.tool('budget','Budget');setTimeout(()=>safe(()=>GroveBB.openLine(ac,id,sub)),60)},
    acctMark:code=>safe(()=>{const r=H().get('phb');const d=r&&r.d;const m=d&&(d.v===2?(d.old||{}).acm:d.acm)||{};return m[code]==='Fixed'||m[code]==='Ask first'?m[code]:''},''),
    kinds:()=>KINDS.concat(own()),scW:sc=>scW(rec(),sc),
    // part 2 · The Squeeze
    aw:()=>{const A=safe(()=>awState(),null);return A?{w:A.w,nx:A.nx,nc:A.nc,end:A.end,hz:A.hz,wrap:A.wrap}:null},
    openItems(id){const L=openFor(id);const d=L.d.slice().sort(cmpD(sqRun()))[0];if(d)SQM=d.id;GroveHat.openSqueeze()},
    openSqueeze(){const m=SQM;SQM=null;safe(()=>{sq().fp=null});if(m){const s=sq();s.tab='d';s.p.d=[{k:'dec',id:m}];s.ptab.d='decide'}if(ON()){page='The Squeeze';render();if(!m)awJump()}else{AWNO=!!m;GroveShell.tool('hat','The Squeeze');AWNO=false}},
    vfIn(){SQC=null;if(ON())soon();else sqBadgeSoon()},
    // P18: the Hub and the stage pages draw the header too, so they ask for the count (worked out a moment later, painted at once if known)
    badge(){if(typeof PROD!=='undefined'&&PROD){sqBadgeSoon(1);return}clearTimeout(SQBT);SQBT=setTimeout(()=>{try{const h=window.GroveShell&&GroveShell.handle&&GroveShell.handle();if(!h||!h.canSee('hat'))return;
      const n=GroveBoard.peek(h,()=>sqOpen(sqRun()).length);if(n==null)return;
      document.querySelectorAll('.gstg .hat').forEach(b=>{const t=`Producer Hat${n?` <span class="hct">${n}</span>`:''}`;if(b.dataset.sq!==t){b.dataset.sq=t;b.innerHTML=t}b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();GroveHat.openSqueeze()}})}catch(x){}},400)},ciList:()=>ciList(sqRun(true)),ciPin(key){delete SQT.ci[key];SQT.ci=Object.assign({[key]:'ask'},SQT.ci);render()},
    count:()=>safe(()=>sqCount(),0),p3:{brief:id=>{const C=sqRun(true);const d=C.D.find(x=>x.id===id);return d?briefData(C,d):null},inbox:()=>inbox(),sent:id=>sentOf(id),resp:()=>RL.L.slice(),member:n=>memberFor(n),rep:full=>repSrc(!!full)().h,db:id=>dbSrc(id)().h},squeeze:()=>{const C=sqRun(true);return {decisions:C.D,quick:C.Q,rec:C.s,cont:contOf(C)}},
        _reqSug:id=>{const o=rec();const x=elOf(o,id);return x?reqSug(x,o):[]},_suggest:sc=>suggest(sc,rec()),_tray:()=>tray(rec()),_links:id=>{const x=elOf(rec(),id);return x?links(x):[]},_touches:id=>{const o=rec();const x=elOf(o,id);return x?touches(o,x):[]},_ui:()=>ui()};
  {const S0=window.GroveShell;if(S0&&S0.toolChrome&&!S0._sqHook){const tc0=S0.toolChrome;S0.toolChrome=function(){const r=tc0.apply(this,arguments);if(ON()){try{sqBadge()}catch(x){}}else sqBadgeSoon(1);return r};S0._sqHook=1}}
})();
