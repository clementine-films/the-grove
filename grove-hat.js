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
  // Part 3 (Dec 29): a scene can be split in parts, one to a day. An option names and moves the part on its day, never the whole scene
  const shotD=d=>!!safe(()=>GroveFix.shot(d),false);
  const partOn=(sc,d)=>{const B=BRD();const own=r=>r&&r.t==='STRIP'&&String(r.sc)===String(sc);let n=0;for(const k in B)n+=(B[k]||[]).filter(own).length;return n>1?(B[d]||[]).find(own)||null:null};
  const scP=(sc,d)=>{const r=partOn(sc,d);return r?safe(()=>String(ptLab(sc,r.pt)),String(sc)):String(sc)};
  const dayB=(sc,d,to)=>partOn(sc,d)?{k:'day',v:to,fr:String(d)}:{k:'day',v:to};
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
  // gear saved under NYU's headings is read under the Sequencer's departments, as Production & Set Needs reads it (GS69)
  const ND69={'Lighting':'Electric','Grip & Electric':'Grip'},nd69=n=>{if(n&&ND69[n.dept])n.dept=ND69[n.dept];return n};
  const needs=()=>recs(/^nd~/).map(r=>nd69(Object.assign({id:r.id},r.d||{}))).filter(x=>x.n);
  const needOf=id=>{const r=safe(()=>H().get(id),null);return r&&r.d?nd69(Object.assign({id},r.d)):null};
  const nMoney=id=>safe(()=>(window.GroveNeeds&&GroveNeeds.mny?GroveNeeds.mny(id):H().sens(id))||{},{});
  const NDEPT={'Props':'PROPS','Set Dressing':'SET DRESSING','Wardrobe':'WARDROBE','Hair & Makeup':'HAIR & MAKEUP','Expendables':'ELECTRIC','Set Operations':'PRODUCTION','Craft Service & Catering':'CATERING & CRAFTY','Vehicles':'TRANSPORTATION','Camera':'CAMERA','Electric':'ELECTRIC','Grip':'GRIP','Sound':'SOUND'};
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
    return best==null||x.impNo===best?null:{w:best,from}}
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
    U=Object.assign({k:UK(),tab:'sc',open:null,scOpen:null,ptab:'decide',sf:'',wo:{},go:{},fd:{},dept:'',ess:0,gaps:0,und:0,q:'',tray:0,tick:{},rsc:null,full:null,rv:'sc',addLn:0,ownEd:null},s);U.k=UK();U.ownEd=null;U.addLn=0;U.delAsk=null;delete U.sum;delete U.grp;return U}
  function keep(){try{const s=Object.assign({},U);delete s.ownEd;delete s.k;delete s.tick;delete s.delAsk;delete s.wnx;localStorage.setItem(UK(),JSON.stringify(s))}catch(x){}}
  let rqTyped={},rqEd=null,rqSc=null,RND=0;   // rqEd {el,rid,v}: the requirement being reworded and what is typed so far (kept through a redraw)

  // ---------- small pieces
  /* STAGE C (3) PART 2 (Dec 29, 2026) · the Brief's look, from design/squeeze-look/brief.js. Every input about a scene or an element is on its Decide
     tab; Serves, Departments, Money and Reference are for reading. hb- names on these elements are what the keys and tests find them by; the styles
     are gq- in grove-squeeze.css. */
  const pips=(w,cls,sug,title)=>`<span class="gq-pip gq-lg hb-pip${w==null||!w?' none':''}${cls?' '+cls:''}" title="${e(title||'')}">${[1,2,3,4,5].map(i=>`<i class="${w!=null&&i<=w?(sug?'gq-sg s':'gq-f f'):''}"></i>`).join('')}</span>`;
  const wLn=(L,w)=>w?`${w} · ${L[w][0]}. ${L[w][1]}`:'';
  const bAmt=n=>`<span class="gq-am">${n}</span>`;
  const amb=(o,sc)=>scW(o,sc)>=4&&!((o.sw[sc]||{}).ch||[]).length;

  // ---------- Scenes tab
  // A(3) (Dec 15): a script revision asks to rescore only the scenes it touched. Each weighed scene keeps the fingerprint of its
  // script text as it was when weighed (phb.sw[sc].th); a scene whose text changed since then is "Revised · rescore" until its
  // weight is set again or kept. Scenes weighed before this existed take today's text as their starting point (once, quietly).
  const txH=sc=>{const s=String((safe(()=>SCRIPTS[sc],null)||{}).text||'');if(!s)return '';let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return (h>>>0).toString(36)+'.'+s.length.toString(36)};
  const revised=(o,sc)=>{const SW=o.sw[sc]||{};if(!+SW.w||!SW.th)return false;const h=txH(sc);return !!h&&h!==SW.th};
  let thSeed=0;function seedTh(o){if(thSeed||!canEdit())return;const need=scKeys().filter(sc=>+((o.sw[sc]||{}).w)&&!(o.sw[sc]||{}).th&&txH(sc));if(!need.length)return;thSeed=1;setTimeout(()=>mut(z=>{need.forEach(sc=>{const SW=z.sw[sc]=z.sw[sc]||{};if(!SW.th)SW.th=txH(sc)})},true),0)}
  // A(5) (Dec 15): "N open items ›" on an element: the open decisions and quick fixes on The Squeeze that touch it
  function openFor(id){const C=safe(()=>sqRun(),null);if(!C)return {d:[],q:[]};return {d:C.D.filter(d=>(!d.dec||todoZ(d.dec))&&(d.els||[]).includes(id)),q:C.Q.filter(q=>!q.done&&(q.els||[]).includes(id))}}
  const openN=id=>{const L=openFor(id);return L.d.length+L.q.length};
  // the scenes, folded by weight. A fold is closed until it's opened; with nothing weighed yet the one fold there is stays open
  const wOpen=(o,w)=>{const u=ui();u.wo=u.wo||{};if(u.sf)return (u.wof||{})[w]!==0;return u.wo[w]!=null?!!u.wo[w]:!w&&!scKeys().some(sc=>scW(o,sc))};
  function scenesHTML(o,ed){const ks=scKeys();if(!ks.length)return `<p class="gq-prob hb-empty">No Scenes Yet</p>`;const u=ui();
    const F={'':ks,hi:ks.filter(sc=>scW(o,sc)>=4),amb:ks.filter(sc=>amb(o,sc))};if(!F[u.sf])u.sf='';const R=F[u.sf];const sc0=o.scored;
    seedTh(o);const rv=ks.filter(sc=>revised(o,sc));
    const chip=(v,t)=>`<button type="button" class="${u.sf===v?'on':''}" aria-pressed="${u.sf===v}" onclick="GroveHat.sf(${a(v)})">${t} · ${F[v].length}</button>`;
    return `<div class="gq-bfr hb-sch"><span class="gq-sw hb-scf">${chip('','All')}${chip('hi','Weight 4 – 5')}${chip('amb','Nothing Agreed')}</span><span class="gq-sp"></span>${sc0?`<span class="gq-scd"><b>Scored with ${e(sc0.dir||dirN())}</b> · ${e(atS(sc0.at))}</span>${ed?`<button type="button" class="gq-btn s" onclick="GroveHat.scored(false,this)">Clear</button>`:''}`:ed?`<button type="button" class="gq-btn s" onclick="GroveHat.scored(true)">Mark as Scored with ${e(dirFull()||'the Director')}</button>`:''}</div>
      ${rv.length?`<div class="gq-rvb hb-rev"><b>Script Changed Since Weighed</b>${rv.map(sc=>`<button type="button" class="gq-chp" onclick="GroveHat.goSc(${a(sc)})">Sc ${e(sc)}</button>`).join('')}</div>`:''}`
      +([5,4,3,2,1,0].map(w=>{const L=R.filter(sc=>scW(o,sc)===w);if(!L.length)return '';const op=wOpen(o,w),n=L.filter(sc=>amb(o,sc)).length,r=L.filter(sc=>rv.includes(sc)).length;
        return `<div class="gq-wg hb-wg${op?' op':''}" data-w="${w}"><button type="button" class="gq-wh1 hb-wh" aria-expanded="${op}" onclick="GroveHat.wf(${w})"${w?` title="${e(wLn(WM,w))}"`:''}><span class="gq-ar1">${op?'▾':'▸'}</span>${w?pips(w):''}<span class="gq-g">${w?`${w} · ${WM[w][0]}`:'Not Weighed'}</span><span class="gq-r">${r&&!op?bAmt(r+' to Rescore'):''}${n?bAmt(n+' with Nothing Agreed'):''}${L.length}</span></button>${op?L.map(sc=>scRow(o,sc,rv.includes(sc))).join(''):''}</div>`}).join('')||'<p class="gq-prob hb-none">No Match</p>')}
  function scRow(o,sc,rv){const SW=o.sw[sc]||{};const d=scDay(sc);const sug=suggest(sc,o);const A=amb(o,sc);const u=ui();
    return `<button type="button" class="gq-srw hb-srow${A?' amb':''}${u.scOpen===sc?' sel op':''}" id="bs-${e(sc)}" data-sc="${e(sc)}" onclick="GroveHat.sc(${a(sc)})"><span class="gq-g hb-sn">Sc ${e(sc)}</span><span><b>${e(scSet2(sc))}</b>${d?`<small>${e(dayName(d))}</small>`:''}</span><span class="gq-mlc">${(SW.land||[]).filter(Boolean).map(l=>`<span>“${e(l)}”</span>`).join('')}${SW.why?`<small>${e(SW.why)}</small>`:''}</span><span class="gq-agc">${rv?`<span class="gq-am hb-cx am">Rescore</span>`:''}${A?'<span class="gq-am hb-cx am">Nothing Agreed</span>':''}${(SW.ch||[]).map(c=>chChip(c)).join('')}${sug.length?`<span class="gq-chd hb-cx sg" title="${e(sug.map(x=>gT(kindOf(x.k).n)+(x.det?' · '+x.det:'')).join(', '))}">${sug.length} Suggested</span>`:''}</span></button>`}
  function wPips(sc,w,ed,cls){return `<span class="gq-pps hb-pip hb-sw ${cls}" role="group" aria-label="Weight">${[1,2,3,4,5].map(i=>`<button type="button" class="${i<=w?'f':''}" ${ed?`onclick="GroveHat.w(${a(sc)},${i})"`:'disabled'} title="${e(wLn(WM,i))}" aria-label="Sc ${e(sc)} weight ${i}" aria-pressed="${i===w}"></button>`).join('')}</span>`}
  function chChip(c){const K=kindOf(c.k);return `<span class="gq-chs1 hb-cx">${e(gT(K.n))}${c.det?' · '+e(c.det):''}</span>`}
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
  // the frame an open scene or element wears: its head, the tabs, and the body that scrolls on its own
  const bNav=x=>`<div class="gq-nv"><button type="button" aria-label="Before" onclick="GroveHat.nx(-1)">‹</button><button type="button" aria-label="Next" onclick="GroveHat.nx(1)">›</button><button type="button" class="x" aria-label="Close" onclick="GroveHat.${x}(null)">✕</button></div>`;
  const bFrame=(at,close,hd,tabs,key,body)=>`<section class="gq-stg hb-pan" ${at} aria-label="Details"><div class="gq-sh hb-phd"><button type="button" class="gq-mbk hb-back" onclick="GroveHat.${close}(null)">‹ Producer’s Brief</button>${hd}<div class="gq-hd2">${bNav(close)}</div></div><div class="gq-ptabs hb-ptabs" role="tablist">${tabs}</div><div class="gq-sbd hb-pbody" data-sc="${e(key)}">${body}</div></section>`;
  const bSec=(t,h,x)=>`<div class="gq-dsec hb-fd"><b>${t}</b>${x||''}${h}</div>`;
  const bSgl=(main_,btns)=>`<div class="gq-sgl hb-sgr"><span>${main_}</span>${btns||'<span></span><span></span>'}</div>`;
  const bBtn=(t,fn,o)=>`<button type="button" class="gq-btn s${o&&o.cls?' '+o.cls:''}" ${o&&o.ar?`aria-label="${e(o.ar)}" `:''}onclick="${fn}">${t}</button>`;
  const bX=(t,fn)=>`<button type="button" class="hb-x" aria-label="Remove ${e(t)}" onclick="${fn}">✕</button>`;
  function bFold(id,t,v,h){const u=ui();u.fd=u.fd||{};const op=!!u.fd[id];return `<div class="gq-fd hb-fold" data-fd="${id}"><button type="button" aria-expanded="${op}" onclick="GroveHat.fd('${id}')"><span class="gq-ar1">${op?'▾':'▸'}</span><span class="gq-g">${t}</span><span>${op?'':v}</span></button>${op?`<div>${typeof h==='function'?h():h}</div>`:''}</div>`}
  function scPanel(o,sc,ed){const SW=o.sw[sc]||{};const w=scW(o,sc);const d=scDay(sc);const sug=suggest(sc,o);const els=o.el.filter(x=>(x.srv.sc||[]).includes(sc));const land=(SW.land||[]).filter(Boolean);const u=ui();const use=u.ownEd&&u.ownEd.use?u.ownEd:null;const sel=use&&!use.cid?use.k:'';const dis=ed?'':'disabled';
    const opts=CATS.map(cat=>`<optgroup label="${e(gT(cat))}">${KINDS.filter(k=>k.cat===cat).map(k=>`<option value="${k.k}" ${sel===k.k?'selected':''}>${e(gT(k.n))}</option>`).join('')}${own().filter(k=>k.cat===cat).map(k=>`<option value="${e(k.k)}" ${sel===k.k?'selected':''}>${e(k.n)} · Yours</option>`).join('')}</optgroup>`).join('');
    // the strip's color from the Schedule runs along the top of the head
    const cl=safe(()=>typeof scCell==='function'?scCell(SCN()[sc]):null,null);const S_=u.stab==='script';const more=land.length<3&&(!land.length||u['ml'+sc]);const LD=landHTML(o,[String(sc)],'ml:'+sc);const rv=revised(o,sc);
    const body=S_?scScript(sc):`${bSec('Weight',`<div class="gq-ppr">${wPips(sc,w,ed,'big')}${w?`<span class="hb-mean">${w} · ${WM[w][0]}</span>`:''}${rv?`<span class="gq-am hb-cx am">Script Changed, Rescore</span>${ed?bBtn('Keep '+w,`GroveHat.wKeep(${a(sc)})`):''}`:''}</div>${wPend(o,sc,ed)}`)}
      ${bSec('Why It Matters',`<input class="gq-in" type="text" aria-label="Sc ${e(sc)} why it matters" value="${e(SW.why||'')}" ${dis} onchange="GroveHat.why(${a(sc)},this.value)">`)}
      ${bSec('Must Land',`${land.map((l,i)=>`<div class="gq-adr hb-mlr"><input class="gq-in" aria-label="Sc ${e(sc)} must land ${i+1}" value="${e(l)}" ${dis} onchange="GroveHat.land(${a(sc)},${i},this.value)">${ed?`<button type="button" class="gq-xb" aria-label="Remove must land ${i+1}" onclick="GroveHat.landDel(${a(sc)},${i})">✕</button>`:''}</div>`).join('')}${ed&&more?`<div class="gq-adr hb-mlr"><input class="gq-in" aria-label="Sc ${e(sc)} must land ${land.length+1}" value="" placeholder="What Must Land" onchange="GroveHat.land(${a(sc)},${land.length},this.value)"></div>`:''}${ed&&land.length&&land.length<3&&!u['ml'+sc]?`<div class="gq-adr">${bBtn('+ Add a Line',`GroveHat.landAdd(${a(sc)})`)}</div>`:!ed&&!land.length?'<p>None</p>':''}`)}
      ${LD?bSec('On Screen',LD):''}
      ${bSec('Changes Agreed Ahead',`${(SW.ch||[]).map(c=>bSgl(`<b>${e(gT(kindOf(c.k).n))}${c.det?' · '+e(c.det):''}</b>${c.rw?`<small>Needs New Words · ${e(dirN())}</small>`:''}${c.ov?`<small class="ef-ovr">Agreed with an Override · ${e((c.ov.rq||[]).join(', '))} · ${e(c.ov.why||'')}</small>`:''}`,bBtn('Effects',`GroveHat.chEdit(${a(sc)},${a(c.id)})`,{cls:u.ownEd&&u.ownEd.cid===c.id?'on':''})+(ed?bBtn('Remove',`GroveHat.chDel(${a(sc)},${a(c.id)},this)`):'<span></span>'))).join('')||(amb(o,sc)?bAmt('Nothing Agreed'):'<p>None</p>')}`)}
      ${sug.length?`<div class="gq-sgx hb-sgx">${gH('Suggested')}${sug.map(x=>bSgl(`<b>${e(gT(kindOf(x.k).n))}${x.det?' · '+e(x.det):''}</b><small>${e(x.why)}</small>`,ed?bBtn('Agreed',`GroveHat.sugAcc(${a(sc)},${a(x.key)})`)+bBtn('Reject',`GroveHat.sugRej(${a(sc)},${a(x.key)})`):'')).join('')}</div>`:''}
      ${ed?bSec(`Add a Change Agreed with ${e(dirFull()||'the Director')}`,`<div class="gq-adr"><select class="gq-in" aria-label="Kind of change" id="hbChK" onchange="GroveHat.chKind(${a(sc)},this.value)"><option value="">Kind of Change</option>${opts}<option value="__own">+ Your Own Change</option></select></div><div class="gq-adr"><input class="gq-in" type="text" aria-label="Change detail" id="hbChD" placeholder="Detail" value="${e(use?use.det||'':'')}" onchange="GroveHat.ownSet('det',0,this.value)"></div>
        ${use?ownHTML(sc):''}
        <div class="gq-adr gq-adc"><label class="gq-ckx"><input type="checkbox" class="gq-ck" id="hbChR" ${use&&use.rw?'checked':''} onchange="GroveHat.ownSet('rw',0,this.checked)">Needs New Words</label><span class="gq-sp"></span>${use?`<button type="button" class="gq-btn" onclick="GroveHat.ownClose()">Cancel</button>`:''}<button type="button" class="gq-btn" id="hbChAdd" onclick="GroveHat.chAdd(${a(sc)})">${use&&use.cid?'Update':'Add'}</button></div>`):use?ownHTML(sc):''}
      ${u.ownEd&&!use?ownHTML(sc):''}
      ${bSec('Elements Serving This Scene',els.length?`<div class="gq-tgs hb-elk">${els.map(x=>`<button type="button" class="gq-chp" onclick="GroveHat.goEl(${a(x.id)})">${gtm(x.tier)}${e(x.n)}</button>`).join('')}</div>`:'<p>None</p>')}`;
    return bFrame(`data-scp="${e(sc)}"`,'sc',`${cl?`<i class="gq-stc hb-stc" style="background:${e(cl.bg)}"></i>`:''}<div class="gq-hd1"><h2>Sc ${e(sc)} · ${e(scSet2(sc))}</h2>${d?`<div class="gq-sb hb-dday">${e(dayName(d))}</div>`:''}</div>`,
      [['decide','Decide'],['script','Script']].map(([k,t])=>`<button type="button" role="tab" aria-selected="${(k==='script')===S_}" class="${(k==='script')===S_?'on':''}" onclick="GroveHat.stab('${k}')">${t}</button>`).join(''),`bp:sc:${sc}:${S_?'s':'d'}`,body)}
  function scScript(sc){const B=blocks(scriptOf(sc));return B.length?`<div class="hb-scp">${B.map(b=>`<div class="sp-${b.k}">${e(b.t)}</div>`).join('')}</div>`:'<p class="gq-prob">No Script Text for This Scene</p>'}
  // ---------- Elements tab
  function visible(o){const u=ui();const q=T(u.q).toLowerCase();return o.el.filter(x=>(!q||x.n.toLowerCase().includes(q))&&(!u.ess||essN(x)>0)&&(!u.gaps||gap(x))&&(!u.und||!x.tier))}
  // Hub 67 (fix-1 1.9, her Dec 15 answer): the lock dates live on the Production Timeline; this strip and Scouting write them.
  // A date set here before (o.locks) shows until the Timeline has one. The Location lock is done when Scouting has every set locked.
  function locksOf(o){const out=Object.assign({},(o&&o.locks)||{});const L=safe(()=>GroveTL.locks(),{})||{};for(const k in L)if(L[k].d)out[k]=L[k].d;return out}
  function lockStrip(o,ed){const L=[['script','Script Lock'],['loc','Location Lock'],['sched','Schedule Lock']];const TL=safe(()=>GroveTL.locks(),{})||{};const can=ed&&safe(()=>GroveTL.canLock(),false);const LKS=locksOf(o);
    // done = ✓ · within 7 days, or passed with sets still open = amber · later or no date = plain, and The Squeeze checks again on its day
    const days=v=>{const d=D0(v),t=D0(today());return d&&t?Math.round((d-t)/864e5):null};
    const aa=o.askAbove;
    return `<div class="gq-lks hb-lks${canMoney()?'':' n3'}">${L.map(([k,n])=>{const v=LKS[k]||'';const T=TL[k];const done=k==='loc'?!!(T&&T.done):!!(v&&v<=today());const late=k==='loc'&&!done&&v&&v<today();const dd=v?days(v):null;const soon=v&&!done&&!late&&dd!=null&&dd<=7;
      const txt=t=>T&&!can&&window.GroveGo?GroveGo.fact(t,{t:'tl',p:'Roadmap',f:'.tl-nm',o:{run:['GroveTL.open',T.id]},title:'Production Timeline'}):t;
      return `<label class="${done?'lk-done':soon||late?'at lk-soon':'lk-fut'}"${late?' title="Not All Locked"':v&&!done?` title="Checks again ${e(dS(v))}"`:''}><span>${n}${done?' ✓':late?' · Late':soon?` · ${dd===1?'Tomorrow':`in ${dd} Days`}`:''}</span>${can?`<input class="gq-in${v?'':' nd'}" type="date" aria-label="${n.replace('Lock','lock')} date" value="${e(v)}" onchange="GroveHat.lock('${k}',this.value)">`:`<b>${v?txt(e(dS(v))):'No Date'}</b>`}</label>`}).join('')}${canMoney()?`<label class="hb-ask"><span>Ask Me Above</span>${ed?`<span class="gq-usd${aa!=null&&aa!==''?' v':''}"><input class="gq-in" inputmode="decimal" aria-label="Ask me above amount" placeholder="No Limit" value="${e(aa??'')}" onchange="GroveHat.askAbove(this.value)"></span>`:`<b>${aa!=null&&aa!==''?e(sqMoney(+aa)):'No Limit'}</b>`}</label>`:''}</div>`}
  // the elements, folded by how much they can move
  const GMN={'':'Not Decided Yet',Fixed:'Fixed',Protect:'Protect',Flex:'Flex','Gives first':'Gives First'};
  const GOD={'':1,Fixed:0,Protect:1,Flex:0,'Gives first':0};
  const gOpen=t=>{const u=ui();u.go=u.go||{};return u.dept||u.q||u.ess||u.gaps||u.und?true:u.go[t]!=null?!!u.go[t]:!!GOD[t]};
  function elementsHTML(o,ed){const u=ui();const V=visible(o);const used=[...new Set(o.el.flatMap(x=>[x.home,...touches(o,x).map(t=>t[0])]))].sort((p,q)=>dOrd(p)-dOrd(q));
    const TR=ed?tray(o):[];const fl=u.dept||u.q||u.ess||u.gaps||u.und;
    const chip=(k,cls,t)=>`<button type="button" class="gq-btn s hb-chip ${cls}${u[k]?' on':''}" aria-pressed="${!!u[k]}" onclick="GroveHat.flt('${k}')">${t}</button>`;
    let h=lockStrip(o,ed)+`<div class="gq-bfr hb-flt"><select class="gq-in" aria-label="Department" onchange="GroveHat.flt('dept',this.value)"><option value="">All Departments</option>${used.map(d=>`<option value="${e(d)}" ${u.dept===d?'selected':''}>${e(dN(d))}</option>`).join('')}</select>${chip('ess','ess','Essentials')}${chip('gaps','gap',`No Plan B · ${o.el.filter(gap).length}`)}${chip('und','und',`Undecided · ${o.el.filter(x=>!x.tier).length}`)}<input class="gq-in gq-srch" type="search" aria-label="Search elements" placeholder="Find" value="${e(u.q)}" oninput="GroveHat.q(this.value)"><span class="gq-sp"></span>${ed?`<button type="button" class="gq-btn o s hb-add" onclick="GroveHat.newEl()">+ Element</button>`:''}</div>`;
    if(TR.length&&!fl)h+=`<div class="gq-wg gq-try hb-tray${u.tray?' op':''}"><button type="button" class="gq-wh1 hb-th" aria-expanded="${!!u.tray}" onclick="GroveHat.trayT()"><span class="gq-ar1">${u.tray?'▾':'▸'}</span><span class="gq-g">Suggested Elements</span><span class="gq-r">${bAmt(TR.length)}</span></button>${u.tray?`<div class="gq-trb hb-tb">${TR.map(t=>`<div class="gq-sgl hb-trow"><span><b>${e(t.n)}</b><small>${e((z=>z.startsWith(dN(t.home)+' · ')?z:dN(t.home)+' · '+z)(gT(t.src)))}</small></span>${bBtn('Add',`GroveHat.trayAdd(${a(t.key)})`,{ar:'Add '+t.n})}${bBtn('Dismiss',`GroveHat.trayDis(${a(t.key)})`,{ar:'Dismiss '+t.n})}</div>`).join('')}${TR.length>1?`<div class="gq-sgl hb-tact"><span></span>${bBtn('Add All','GroveHat.trayAdd()')}${bBtn('Dismiss All','GroveHat.trayDis(null,this)')}</div>`:''}</div>`:''}</div>`;
    if(!o.el.length)return h+`<p class="gq-prob hb-empty">No Elements Yet</p>`;
    const sortR=L=>L.slice().sort((x,y)=>(impOf(o,y)??-1)-(impOf(o,x)??-1)||x.n.localeCompare(y.n));let any=0;
    for(const t of ['Fixed','Protect','Flex','Gives first','']){let rows=V.filter(x=>(x.tier||'')===t);let also=[];
      if(u.dept){also=rows.filter(x=>x.home!==u.dept&&touches(o,x).some(d=>d[0]===u.dept));rows=rows.filter(x=>x.home===u.dept)}
      const L=rows.concat(also);if(!L.length)continue;any=1;const op=gOpen(t),g=L.filter(gap).length;
      h+=`<div class="gq-wg hb-grp ${({Fixed:'gq-Fixed',Protect:'gq-Protect',Flex:'gq-Flex','Gives first':'gq-Gives'})[t]||'gq-und'}${op?' op':''}" data-g="${e(t)}"><button type="button" class="gq-wh1 hb-gh" aria-expanded="${op}" title="${e(gT((GROUPS.find(z=>z[0]===t)||[])[2]||''))}" onclick="GroveHat.grp(${a(t)})"><span class="gq-ar1">${op?'▾':'▸'}</span>${t?gtm(t):''}<span class="gq-g">${GMN[t]}</span><span class="gq-r">${g&&!op?bAmt(g+' with No Plan B'):''}<span class="hb-ct">${L.length}</span></span></button>${op?sortR(rows).map(x=>rowHTML(o,x)).join('')+(also.length?`<div class="gq-also hb-also">Also Touches ${e(dN(u.dept))}</div>`+sortR(also).map(x=>rowHTML(o,x)).join(''):''):''}</div>`}
    return h+(any?'':'<p class="gq-prob hb-none">No Match</p>')}
  // department names keep their short forms (VFX) in Title Case
  const dN=d=>tc(d).replace(/\bVfx\b/g,'VFX').replace(/\bDp\b/g,'DP');
  function rowHTML(o,x){const u=ui();const im=impOf(o,x);const sg=x.imp==null&&im!=null;const n=openN(x.id),q=essN(x);const g=gap(x),pk=(x.pb||{}).k;const t0=x.tier==='Fixed'&&!im;
    return `<button type="button" class="gq-er hb-erow${u.open===x.id?' sel op':''}" id="be-${e(x.id)}" data-el="${e(x.id)}" onclick="GroveHat.open(${a(x.id)})"><span class="gq-g hb-nm">${e(x.n)}</span><span class="${im?'':'gq-e0'}">${t0?'':pips(im,'',sg,im?wLn(IM,im):'')}</span><span class="hb-dep">${e(dN(x.home))}</span><span class="${q?'':'gq-e0'}">${q?`<span class="gq-tag i hb-essn">${q} Essential</span>`:''}</span><span class="${g||pk?'':'gq-e0'}">${g?'<span class="gq-am hb-nopb">No Plan B</span>':pk==='none'?'<span class="hb-pbok">None, Accepted</span>':pk?'<span class="hb-pbok">Plan B ✓</span>':''}</span><span class="${n?'':'gq-e0'}">${n?`<span class="gq-oi hb-oi" role="link" tabindex="0" title="${plural(n,'Open Item')}" onclick="event.stopPropagation();GroveHat.openItems(${a(x.id)})">${n} Open ›</span>`:''}</span></button>`}
  // ---------- the open element (side panel)
  // HB54: an importance is suggested from what it serves, or from what The Grove suggests it serves, before Serves is filled. The second one is only an
  // offer on Decide: nothing else counts it until it's accepted
  function impSug(o,x){if(x.imp!=null||x.tier==='Fixed')return null;const s=sugImp(o,x);if(s)return s;const srv={sc:[],day:[],el:[]};srvSug(o,x).forEach(([k])=>{const i=k.indexOf(':');(srv[k.slice(0,i)]||[]).push(k.slice(i+1))});if(!srv.sc.length&&!srv.day.length&&!srv.el.length)return null;return sugImp(o,Object.assign({},x,{srv}))}
  function elPanel(o,x,ed){const u=ui();const im=impOf(o,x),sg=impSug(o,x);const T0=touches(o,x);const hk=holds();const L=(hk.L[x.id]||[]);const mny=canMoney();
    const unsN=L.filter(k=>k.how==='uns').length,goneN=L.filter(k=>k.how==='gone').length;const SS=srvSug(o,x);const F=files(x.id);const c=x.ck?castNow(x.ck):null;const nF=F.length+(c&&c.links?Object.values(c.links).filter(Boolean).length:0);
    const kids=o.el.filter(y=>(y.srv.el||[]).includes(x.id)&&(hk.L[y.id]||[]).some(k=>(hk.M[k.key]||{}).el===y.id));
    const TB=[['decide','Decide',0,0],['serves','Serves',srvKeys(x).length,SS.length],['depts','Departments',T0.length+1,0],...(mny?[['money','Money',L.length-unsN-goneN+kids.length,unsN+goneN]]:[]),['ref','Reference',nF,0]];
    let pt=u.ptab;if(!TB.some(t=>t[0]===pt))pt='decide';const nO=openN(x.id);
    const cwTag=x.cw?`<span class="gq-tag l">${x.their?`${e(x.cw)} Decides`:`Check with ${e(firstName(x.cw))}`}</span>`:'';
    const body=pt==='serves'?servesHTML(o,x,ed,SS):pt==='depts'?deptsHTML(o,x,ed,T0):pt==='money'?moneyHTML(o,x,ed,L,kids):pt==='ref'?refHTML(o,x,ed):decideHTML(o,x,ed,im,sg,{SS,L,kids,T0,F,mny});
    return bFrame(`data-eid="${e(x.id)}"`,'open',`<div class="gq-hd1"><input class="gq-enm hb-en" aria-label="Element name" value="${e(x.n)}" ${ed?'':'disabled'} onchange="GroveHat.set(${a(x.id)},'n',this.value)">${x.ck?`<div class="gq-sb hb-cn">Cast Now: ${c?`${e(c.name)}${c.union?' · '+e(c.union):''}`:'Not Booked'} <button type="button" class="gq-lk hb-lk" onclick="GroveShell.tool('people','Casting')">Casting ›</button></div>`:''}<div class="gq-tags hb-hd"><span class="gq-tag wh">${GMN[x.tier||'']}</span><span class="gq-tag l">${e(dN(x.home))}</span>${cwTag}${nO?`<button type="button" class="gq-tag a" onclick="GroveHat.openItems(${a(x.id)})">${plural(nO,'Open Item')} ›</button>`:''}</div></div>`,
      TB.map(([k,t,n,s])=>`<button type="button" role="tab" aria-selected="${pt===k}" class="${pt===k?'on':''}" data-pt="${k}" onclick="GroveHat.ptab('${k}')">${t}${n?`<span class="gq-n hb-pn">${n}</span>`:''}${s?` <span class="gq-am hb-pn a" title="${k==='money'?`${s} to Pick`:`${s} Suggested`}" aria-label="${k==='money'?`${s} to Pick`:`${s} Suggested`}">${s}</span>`:''}</button>`).join(''),`bp:${x.id}:${pt}`,body)}
  function decideHTML(o,x,ed,im,sg,Z){const id=x.id;const dis=ed?'':'disabled';const u=ui();
    const imP=`<span class="gq-pps hb-pip big" role="group" aria-label="Importance">${[1,2,3,4,5].map(i=>`<button type="button" class="${im!=null&&i<=im?(x.imp==null?'s':'f'):''}" ${ed?`onclick="GroveHat.imp(${a(id)},${i})"`:'disabled'} title="${e(wLn(IM,i))}" aria-label="Importance ${i}" aria-pressed="${x.imp===i}"></button>`).join('')}</span>`;
    const tq=TIERS.map(([t,q])=>`<button type="button" class="${x.tier===t?'on':''}" aria-pressed="${x.tier===t}" title="${e(gT(q))}" data-t="${e(t)}" ${ed?`onclick="GroveHat.tier(${a(id)},${a(t)})"`:'disabled'}>${gtm(t)}${GMN[t]}</button>`).join('');
    const RS=reqSug(x,o);const rqE=ed&&rqEd&&rqEd.el===id?rqEd.rid:null;
    const RW=rqRows(x);const many=x.home==='LOCATIONS'&&RW.some(g=>g.place.length>1);const scpN=g=>g.only?g.only.map(setShort).join(' · '):'All Sets';const lv={E:'i',P:'ip',O:'l'};
    const reqs=RW.map(r=>rqE===r.id?`<span class="gq-tag gq-rq hb-req ed"><input type="text" id="hbRqEd" aria-label="Reword ${e(r.n)}" value="${e(rqEd.v!=null?rqEd.v:r.n)}" size="${Math.max(8,(rqEd.v!=null?rqEd.v:r.n).length+1)}" oninput="this.size=Math.max(8,this.value.length+1);GroveHat.rqDraft(this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();GroveHat.rqName(${a(id)},${a(r.id)},this.value)}else if(event.key==='Escape'){event.preventDefault();event.stopPropagation();GroveHat.rqEdit(null)}" onblur="if(this.isConnected)GroveHat.rqName(${a(id)},${a(r.id)},this.value)"></span>`
      :`<span class="gq-tag gq-rq ${lv[r.lv]} hb-req ${r.lv}"><span>${e(r.n)}</span><button type="button" class="hb-lv" ${ed?`onclick="GroveHat.rqLv(${a(id)},${a(r.id)})"`:'disabled'} aria-label="${e(r.n)} · ${LV[r.lv]}" title="${ed?'Essential, Preferred or Open':''}">${LV[r.lv]}</button>${!ed&&many&&r.only?`<span class="hb-scp on">${e(scpN(r))}</span>`:''}${ed?`<button type="button" class="hb-pen" aria-label="Reword ${e(r.n)}" title="Reword" onclick="GroveHat.rqEdit(${a(id)},${a(r.id)})"><svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.2 1.8l2 2L4 10l-2.6.6L2 8z"/></svg></button>${many?`<button type="button" class="hb-scp${r.only?' on':''}" aria-expanded="${!!(rqSc&&rqSc.el===id&&(r.ids.includes(rqSc.rid)||rqSc.w===words(r.n)))}" title="Which sets it is for" onclick="GroveHat.rqScp(${a(id)},${a(r.id)})">${e(scpN(r))}</button>`:''}<button type="button" class="hb-x" aria-label="Remove ${e(r.n)}" onclick="GroveHat.rqDel(${a(id)},${a(r.id)},this)">✕</button>`:''}</span>`).join('');
    const pbk=[['2nd','Second Choice'],['less','Lesser Version'],['none','None, Accepted']];const ps=ed?pbSug(o,x):null;
    const people=crew();const cwIn=x.cw&&!people.some(p=>p.n===x.cw);const LB=Z.mny&&BBready()?Z.L:[];const uns=LB.filter(k=>k.how==='uns'),gone=LB.filter(k=>k.how==='gone');
    // everything The Grove suggests about it, in one place: requirements, importance, Plan B, which budget line, what it serves
    const SS=Z.SS,sS=SS.filter(s=>/^sc:/.test(s[0])),sO=SS.filter(s=>!/^sc:/.test(s[0]));const src=[...new Set(sS.map(s=>String(s[2]).split(' · ')[0]))];const grp=sS.length>1;
    const sv=s=>bSgl(`<b>Serves ${e(s[1])}</b><small>${e(s[2])}</small>`,ed?bBtn('Accept',`GroveHat.srvAcc(${a(id)},${a(s[0])})`)+bBtn('Reject',`GroveHat.srvRej(${a(id)},${a(s[0])})`):'');
    const sug=[...RS.map(r=>`<div class="gq-sgl hb-sgr hb-rqs"><span><b>${e(r.n)}</b> · ${LV[r.lv||'E']}<small>Requirement · ${e(r.why)}</small></span>${ed?bBtn('Accept',`GroveHat.rqAcc(${a(id)},${a(r.k)})`)+bBtn('Reject',`GroveHat.rqRej(${a(id)},${a(r.k)},this)`):'<span></span><span></span>'}</div>`),
      ...(sg?[bSgl(`<b>${sg.w} · ${IM[sg.w][0]}</b><small>Importance · ${e(impWhy(sg.from))}</small>`,ed?bBtn('Accept',`GroveHat.impAcc(${a(id)},${sg.w})`)+bBtn('Reject',`GroveHat.impRej(${a(id)},${sg.w})`):'')]:[]),
      ...(ps?[bSgl(`<b>${e(ps)}</b><small>Plan B · Second Choice</small>`,bBtn('Use',`GroveHat.pbUse(${a(id)},${a(ps)})`)+'<span></span>')]:[]),
      ...uns.map(k=>`<div class="gq-sgu hb-blr uns"><b>Which Budget Line?</b>${k.cand.map(l=>{const m=lineAmt(l);return bSgl(`<b>${e(lineLabel(l))}</b><small>${e(gT(acctFull(l.a)))} ${e(l.a)}${m.unp?'':' · '+money(m.t)}</small>`,ed?bBtn('Pick',`GroveHat.lnPick(${a(id)},${a(k.key.slice(1))},${a(l.key)})`)+'<span></span>':'')}).join('')}</div>`),
      ...gone.map(k=>bSgl(`<b>${e((k.line||{}).d||'A Budget Line')}</b><small>Not in This Budget Version</small>`,ed?bBtn('Remove',`GroveHat.lnDel(${a(id)},${a(k.key)},this)`)+'<span></span>':'')),
      ...sO.map(sv),...(grp?[bSgl(`<b>Serves ${sS.length} Scenes</b><small>Sc ${sS.map(s=>e(s[0].slice(3))).join(', ')} · ${e(src.join(', '))}</small>`,ed?bBtn('Accept All',`GroveHat.srvAll(${a(id)},1)`)+bBtn('Reject All',`GroveHat.srvAll(${a(id)},0)`):'')+`<button type="button" class="gq-lk hb-obo" aria-expanded="${!!u.so}" onclick="GroveHat.obo()">${u.so?'Hide the Scenes':'One by One'}</button>${u.so?sS.map(sv).join(''):''}`]:sS.map(sv))];
    const F=Z.F;
    return `${u.delAsk===id&&ed?`<div class="gq-askb hb-ask1"><b>Delete ${e(x.n)}?</b>${srvKeys(x).length?`<span>It serves ${e(srvNames(o,x).map(z=>z[1]).join(', '))}</span>`:''}<div class="gq-row0"><button type="button" class="gq-btn gq-red" onclick="GroveHat.del(${a(id)})">Delete</button><button type="button" class="gq-btn" onclick="GroveHat.delAsk(null)">Cancel</button></div></div>`:''}
      ${sug.length?`<div class="gq-sgx hb-sgx">${gH('Suggested')}${sug.join('')}</div>`:''}
      ${bSec('Importance',`<div class="gq-ppr">${imP}<span class="hb-mean">${im?`${im} · ${IM[im][0]}`:'Not Set'}</span></div>`)}
      ${bSec('How Much Can It Move',`<div class="gq-mvs hb-tq">${tq}</div>${x.tier&&ed?`<button type="button" class="gq-lk hb-lk gq-mt6" onclick="GroveHat.tier(${a(id)},'')">Not Decided Yet</button>`:''}`)}
      ${bSec(x.ck?'Role Description · Its Requirements':'Requirements',`<div class="gq-rqs hb-reqs">${reqs||(ed?'':'None')}${(x.ovr||[]).map(v=>`<div class="ef-ovr">Chosen with an Override · ${e(v.rq)} · ${e(v.why)}${v.on?' · '+e(v.on):''}</div>`).join('')}</div>${(()=>{if(!ed||!rqSc||rqSc.el!==id)return '';const g=RW.find(z=>z.ids.includes(rqSc.rid))||RW.find(z=>rqSc.w&&words(z.n)===rqSc.w);if(!g||g.place.length<2)return '';const cur=g.only||g.place;
        return `<div class="gq-scw hb-scrow" role="group" aria-label="Sets for ${e(g.n)}"><span>“${e(g.n)}” Is For</span><button type="button" class="${g.only?'':'on'}" aria-pressed="${!g.only}" onclick="GroveHat.rqSet(${a(id)},${a(g.id)},'*')">All Sets</button>${g.place.map(k=>`<button type="button" class="${g.only&&cur.includes(k)?'on':''}" aria-pressed="${!!(g.only&&cur.includes(k))}" onclick="GroveHat.rqSet(${a(id)},${a(g.id)},${a(k)})">${e(setShort(k))}</button>`).join('')}<button type="button" class="hb-lk" onclick="GroveHat.rqScp(null,null)">Done</button></div>`})()}${ed?`<div class="gq-adr"><input class="gq-in" type="text" aria-label="Add a requirement" placeholder="Requirement" value="${e(rqTyped[id]||'')}" oninput="GroveHat.rqTyp(${a(id)},this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();GroveHat.rqAdd(${a(id)},this.value)}"><button type="button" class="gq-btn" onclick="GroveHat.rqAddB(${a(id)})">Add</button></div>`:''}`)}
      ${bSec('Plan B',`<div class="gq-sw gq-pbk hb-pbk">${pbk.map(([k,t])=>`<button type="button" class="${x.pb.k===k?'on':''}" aria-pressed="${x.pb.k===k}" ${ed?`onclick="GroveHat.pb(${a(id)},'k',${a(k)})"`:'disabled'}>${t}</button>`).join('')}</div>${x.pb.k==='2nd'||x.pb.k==='less'?`<input class="gq-in w" type="text" aria-label="Plan B" value="${e(x.pb.v||'')}" placeholder="${x.pb.k==='2nd'?'Who or What':'What the Lesser Version Is'}" ${dis} onchange="GroveHat.pb(${a(id)},'v',this.value)">`:''}${x.pb.k==='none'?`<input class="gq-in w" type="text" aria-label="Reason for no Plan B" value="${e(x.pb.why||'')}" placeholder="Why Going Without Is OK" ${dis} onchange="GroveHat.pb(${a(id)},'why',this.value)">${!T(x.pb.why)?`<span class="gq-am hb-amb">A Reason Is Needed</span>`:''}`:''}${x.pb.k&&ed?`<button type="button" class="gq-lk hb-lk gq-mt6" onclick="GroveHat.pb(${a(id)},'k','')">Clear Plan B</button>`:''}`,gap(x)?`<span class="gq-am hb-nopb">No Plan B</span>`:'')}
      ${bSec('Check With',`<select class="gq-in w" aria-label="Check with" ${ed&&!x.eth?'':'disabled'} onchange="GroveHat.set(${a(id)},'cw',this.value)"><option value="">No One, ${e(hatN())} Decides</option>${cwIn?`<option selected>${e(x.cw)}</option>`:''}${people.map(p=>`<option value="${e(p.n)}" ${x.cw===p.n?'selected':''}>${e(p.n)} · ${e(p.t)}</option>`).join('')}</select>${x.cw?`<label class="gq-ckx hb-tog"><input type="checkbox" class="gq-ck" aria-label="Their call" ${x.their?'checked':''} ${dis} onchange="GroveHat.set(${a(id)},'their',this.checked)">${e(firstName(x.cw))} Decides</label>`:''}`)}
      ${ed?bFold('srv','Serves',srvKeys(x).length||'Nothing',()=>srvEd(o,x))+bFold('dep','Departments',Z.T0.length+1,()=>depEd(o,x,Z.T0))+(Z.mny?bFold('ln','Budget Lines',LB.length-uns.length-gone.length||'None',()=>lnEd(o,x,LB)):'')+bFold('fl','Files',F.length||'None',()=>`${F.map(f=>`<div class="gq-sgl"><span><b>${e(f.n)}</b><small>${/pdf/.test(f.m)?'PDF':'Image'}</small></span><span></span>${bX(f.n,`GroveHat.fileDel(${a(f.id)},this)`)}</div>`).join('')}${bBtn('+ Attach a File',`GroveHat.fileAdd(${a(id)})`)}`):''}
      ${(h=>ed?bFold('ev','Evidence on Screen',x.ev?'✓':'None',h):bSec('Evidence on Screen',h))(`<input class="gq-in w" type="text" aria-label="Evidence on Screen" value="${e(x.ev||'')}" placeholder="What the Audience Sees" ${dis} onchange="GroveHat.set(${a(id)},'ev',this.value)">${landHTML(o,(x.srv.sc||[]).map(String),'el:'+id)}<label class="gq-ckx hb-tog"><input type="checkbox" class="gq-ck" aria-label="Ethical or representational" ${x.eth?'checked':''} ${dis} onchange="GroveHat.set(${a(id)},'eth',this.checked)">Ethical or Representational</label>`)}
      ${ed?`<div class="gq-fd gq-fdx"><button type="button" class="gq-btn gq-red" onclick="GroveHat.delAsk(${a(id)})">Delete This Element</button></div>`:''}`}
  const impWhy=f=>{const m=/^Sc (\S+) · weight (\d)$/.exec(f);return m?`In Sc ${m[1]}, ${WM[m[2]][0]}`:String(f).replace(/ is weight (\d)/,(z,w)=>` Is ${WM[w][0]}`).replace(/· sc /,'· Sc ')};
  const srvNames=(o,x)=>[...(x.srv.sc||[]).map(sc=>['sc:'+sc,`Sc ${sc} · ${scSet2(sc)}`]),...(x.srv.day||[]).map(d=>['day:'+d,dayName(d)]),...(x.srv.el||[]).map(i=>['el:'+i,(elOf(o,i)||{}).n||'An Element'])];
  // the folds on Decide
  function srvEd(o,x){const id=x.id;const scO=scKeys().filter(sc=>!(x.srv.sc||[]).includes(sc)).map(sc=>{const d=scDay(sc);return `<option value="sc:${e(sc)}">Sc ${e(sc)} · ${e(scSet2(sc))}${d?' · '+e(dayName(d)):''}</option>`}).join('');
    const dO=dayKeys().filter(d=>!(x.srv.day||[]).includes(d)).map(d=>`<option value="day:${e(d)}">${e(dayName(d))}</option>`).join('');
    const eO=o.el.filter(y=>y.id!==id&&!(x.srv.el||[]).includes(y.id)&&!(y.srv.el||[]).includes(id)).map(y=>`<option value="el:${e(y.id)}">${e(y.n)}</option>`).join('');const L=srvNames(o,x);
    return `${L.length?`<div class="gq-rqs">${L.map(([k,t])=>`<span class="gq-tag l hb-srv">${e(t)} ${bX(t,`GroveHat.srvDel(${a(id)},${a(k)},this)`)}</span>`).join('')}</div>`:''}<select class="gq-in w" aria-label="Add what it serves" onchange="GroveHat.srvAdd(${a(id)},this.value)"><option value="">+ Serves</option>${scO?`<optgroup label="Scenes">${scO}</optgroup>`:''}${dO?`<optgroup label="Shoot Days">${dO}</optgroup>`:''}${eO?`<optgroup label="Other Elements">${eO}</optgroup>`:''}</select>`}
  function depEd(o,x,T0){const id=x.id;const opts=DEPTS().filter(d=>d!==x.home&&!T0.some(t=>t[0]===d)).map(d=>`<option value="${e(d)}">${e(dN(d))}</option>`).join('');
    return `<label class="gq-wl">Home<select class="gq-in w" aria-label="Home department" onchange="GroveHat.set(${a(id)},'home',this.value)">${DEPTS().concat(DEPTS().includes(x.home)?[]:[x.home]).map(d=>`<option value="${e(d)}" ${x.home===d?'selected':''}>${e(dN(d))}</option>`).join('')}</select></label>${T0.filter(([d])=>(x.hand||[]).includes(d)).map(([d,w])=>`<div class="gq-sgl"><span><b>${e(dN(d))}</b><small>${e(gT(w))}</small></span><span></span>${bX(dN(d),`GroveHat.handDel(${a(id)},${a(d)})`)}</div>`).join('')}${opts?`<select class="gq-in w" aria-label="Add a department" onchange="GroveHat.handAdd(${a(id)},this.value)"><option value="">+ Department</option>${opts}</select>`:''}`}
  const BBSAY=()=>!canMoney()?'No Access to Budget & Books':BBready._ld===2?'No Budget Yet':'Budget & Books Is Loading';
  function lnEd(o,x,L){const id=x.id;if(!BBready())return `<p>${BBSAY()}</p>`;const hk=holds();const LS=allLines();const accs=[...new Set(LS.map(l=>l.a))].sort();
    return L.filter(k=>k.line&&k.how!=='uns'&&k.how!=='gone').map(k=>{const l=k.line,m=lineAmt(l),own=(hk.M[k.key]||{}).el===id,sh=isShared(x,k);return `<div class="gq-sgl hb-lnr"><span><b>${e(lineLabel(l))}</b><small>${e(gT(acctFull(l.a)))} ${e(l.a)} · ${m.unp?'Unpriced':money(m.t)+(m.def?' Deferred':'')}</small></span>${sh&&own?bBtn('Break Out Its Cost',`GroveHat.breakOut(${a(id)},${a(k.key)})`):'<span></span>'}${/^(hand|pick|name|loc|person|nd)$/.test(k.how)?`<button type="button" class="hb-x" aria-label="Unlink ${e(lineLabel(l))}" onclick="GroveHat.lnDel(${a(id)},${a(k.key)},this)">✕</button>`:'<span></span>'}</div>`}).join('')
      +`<select class="gq-in w" aria-label="Pick a line" onchange="GroveHat.lnAdd(${a(id)},this.value)"><option value="">+ Link a Line</option>${accs.map(ac=>`<optgroup label="${e(gT(acctFull(ac)))} ${e(ac)}">${LS.filter(l=>l.a===ac&&!L.some(k=>k.key===l.key)).map(l=>`<option value="${e(l.key)}">${e(lineLabel(l))}</option>`).join('')}</optgroup>`).join('')}</select>`}
  // the tabs for reading. What waits on Decide is counted here, with the way to it
  const bWait=(n,t,ed)=>n?`<div class="gq-rel hb-wait"><span class="gq-am">${n} ${t}</span><span class="gq-sp"></span>${ed?bBtn('Decide',`GroveHat.ptab('decide')`):''}</div>`:'';
  function servesHTML(o,x,ed,SS){const L=srvNames(o,x);
    return bWait(SS.length,'Suggested',ed)+(L.map(([k,t])=>{const i=k.indexOf(':'),kd=k.slice(0,i),v=k.slice(i+1);const w=kd==='sc'?scW(o,v):0;return `<div class="gq-rel hb-srv"><span class="gq-g">${e(t)}</span><span class="gq-sp"></span>${w?pips(w,'',false,wLn(WM,w)):''}${kd==='sc'&&SCN()[v]?bBtn('Open',`GroveHat.goSc(${a(v)})`,{ar:'Open '+t}):kd==='el'?bBtn('Open',`GroveHat.goEl(${a(v)})`,{ar:'Open '+t}):''}</div>`}).join('')||'<p class="gq-prob">Serves Nothing Yet</p>')}
  function deptsHTML(o,x,ed,T0){return [[x.home,'Home'],...T0].map(([d,w])=>`<div class="gq-rel hb-tchl"><span class="gq-g hb-dep">${e(dN(d))}</span><span class="gq-sp"></span><span>${e(gT(w))}</span></div>`).join('')}
  function moneyHTML(o,x,ed,L,kids){if(!BBready())return `<p class="gq-prob">${BBSAY()}</p>`;const hk=holds();const id=x.id;let tot=0,n=0,al=0,def=0;const wt=L.filter(k=>k.how==='uns'||k.how==='gone').length;
    const rows=L.filter(k=>k.how!=='uns'&&k.how!=='gone').map(k=>{const l=k.line;const held=(hk.M[k.key]||{}).el;const kid=held&&held!==id&&kids.some(y=>y.id===held);if(kid)return '';
      const m=lineAmt(l);if(!m.unp){if(m.def)def+=m.t;else tot+=m.t}n++;if(m.allow)al++;const own=held===id;const sh=isShared(x,k);const kn=known(x);
      return `<div class="gq-rel hb-blr"><span class="gq-mn"><button type="button" class="gq-g gq-ln hb-lk" onclick="GroveHat.goLine(${a(l.a)},${a(l.id)},${a(l.sub||'')})">${e(lineLabel(l))}</button><small>${e(gT(acctFull(l.a)))} ${e(l.a)}${own?'':` · Serves ${e(x.n)}`}</small>${sh&&own&&(x.tier==='Protect'||x.tier==='Fixed')?`<small>${kn!=null?`The Cap Solver Won’t Cut It Below ${money(kn)}`:'The Cap Solver Asks Before Cutting It'}</small>`:''}</span><span class="gq-mr"><b class="gq-g">${m.unp?'Unpriced':`${m.allow?'About ':''}${money(m.t)}${m.def?' Deferred':''}`}</b><small class="hb-rl" title="${own?`Paid from ${e(dN(x.home))}, its home department`:`Paid from ${e(dN(acctDept(l.a)))}, another department`}">${own?'Direct Cost':'Related Cost'}</small></span></div>`}).join('');
    const kr=kids.map(y=>{const yl=(hk.L[y.id]||[]).filter(k=>(hk.M[k.key]||{}).el===y.id);let s=0;yl.forEach(k=>{const m=lineAmt(k.line);if(!m.unp&&!m.def)s+=m.t});tot+=s;return `<div class="gq-rel hb-blr"><span class="gq-mn"><button type="button" class="gq-g gq-ln hb-lk" onclick="GroveHat.goEl(${a(y.id)})">${e(y.n)}</button><small>Its Own Element · ${plural(yl.length,'Line')}</small></span><span class="gq-mr"><b class="gq-g">${money(s)}</b></span></div>`}).join('');
    return `${bWait(wt,'to Pick',ed)}${rows||kr?rows+kr+`<div class="gq-rel gq-tot hb-tot"><span class="gq-g">Total</span><span class="gq-sp"></span><b class="gq-g">${[tot||!def?`${al?'About ':''}${money(tot)}`:'',def?`${money(def)} Deferred`:''].filter(Boolean).join(' + ')}</b><small>${plural(n+kids.length,'Line')}${al?` · ${plural(al,'Allowance')}`:''}</small></div>`:'<p class="gq-prob">No Budget Line Linked</p>'}<button type="button" class="gq-btn gq-mt14" onclick="GroveShell.tool('budget','Budget')">Open Budget & Books</button>`}
  function refHTML(o,x,ed){const u=ui();const st=status(x);const scs=(x.srv.sc||[]).filter(sc=>SCN()[sc]);const w=keyWord(x);
    const who=x.ck?T(((typeof CAST!=='undefined'&&CAST[x.ck])||{}).ch).toUpperCase():'';
    const mention=b=>{if(who)return (b.k==='c'&&b.who===who)||new RegExp('\\b'+roleName(x.ck)+'\\b','i').test(b.t);return w.length>3&&new RegExp('\\b'+w+'s?\\b','i').test(b.t)};
    const hl=t=>{let s=e(t);const ww=x.ck?roleName(x.ck):w;if(ww&&ww.length>3)s=s.replace(new RegExp('\\b('+ww.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+(x.ck?'':'s?')+')\\b','gi'),'<mark>$1</mark>');return s};
    const page=(sc,ex)=>{const B=blocks(scriptOf(sc));if(!B.length)return '<div class="hb-b">No Script Text for This Scene</div>';let keep=B.map((b,i)=>i);
      if(ex){const hit=B.map((b,i)=>mention(b)?i:-1).filter(i=>i>=0);if(hit.length){const K=new Set([0]);hit.forEach(i=>{for(let j=i-2;j<=i+2;j++)if(j>=0&&j<B.length)K.add(j)});keep=[...K].sort((p,q)=>p-q)}}
      let out='',prev=-1;keep.forEach(i=>{if(prev>=0&&i>prev+1)out+='<div class="sp-gap">· · ·</div>';out+=`<div class="sp-${B[i].k}">${hl(B[i].t)}</div>`;prev=i});if(keep.length&&keep[keep.length-1]<B.length-1)out+='<div class="sp-gap">· · ·</div>';
      const cut=keep.length<B.length;return `<div class="hb-scp">${out}</div>${cut||u.full===sc?`<div class="hb-inl" style="margin:0 0 4px"><button type="button" class="gq-lk hb-lk" onclick="GroveHat.full(${a(sc)})">${u.full===sc?'Only Where It’s Mentioned':'Full Scene'}</button></div>`:''}`};
    const pg=sc=>page(sc,u.full!==sc);
    const head=sc=>`<b>Sc ${e(sc)} · ${e(scSet2(sc))}${scDay(sc)?' · '+e(dayName(scDay(sc))):''}</b>${scW(o,sc)?pips(scW(o,sc),'',false,`${scW(o,sc)} · ${WM[scW(o,sc)][0]}`):''}`;
    const landL=sc=>{const L=((o.sw[sc]||{}).land||[]).filter(Boolean);return L.length?`<div class="hb-rml"><b>Must Land</b><ul class="hb-ml">${L.map(l=>`<li>${e(l)}</li>`).join('')}</ul></div>`:''};
    let script;if(!scs.length)script='<p class="gq-prob">It Serves No Scene</p>';
    else{const rv=x.ck&&u.rv==='lines'?'lines':'sc';const seg=x.ck?`<div class="gq-sw gq-pbk hb-pbk"><button type="button" class="${rv==='sc'?'on':''}" onclick="GroveHat.rv('sc')">Scenes</button><button type="button" class="${rv==='lines'?'on':''}" onclick="GroveHat.rv('lines')">${e(roleName(x.ck))}’s Lines</button></div>`:'';
      if(rv==='lines'){const Ls=[];scs.slice().sort((p,q)=>parseFloat(p)-parseFloat(q)).forEach(sc=>{blocks(scriptOf(sc)).forEach(b=>{if(b.k==='d'&&b.who===who)Ls.push([sc,b.t])})});
        script=seg+(Ls.length?`<div class="hb-scp">${Ls.map(([sc,t],i)=>`${i===0||Ls[i-1][0]!==sc?`<div class="sp-h">SC ${e(sc)} · ${e(scSet2(sc).toUpperCase())}</div>`:''}<div class="sp-c">${e(who)}</div><div class="sp-d">${e(t)}</div>`).join('')}</div>`:`<div class="hb-b">${e(roleName(x.ck))} Has No Lines</div>`)}
      else if(scs.reduce((s,sc)=>s+(+(SCN()[sc]||{}).e8||8),0)<=8)script=seg+scs.map(sc=>`<div class="hb-rfs"><div class="hb-irow">${head(sc)}</div>${pg(sc)}${landL(sc)}</div>`).join('');
      else{const R=scs.slice().sort((p,q)=>scW(o,q)-scW(o,p)||parseFloat(p)-parseFloat(q));
        script=seg+`<div class="hb-rsl">${R.map(sc=>{const op=u.rsc===sc;const l1=((o.sw[sc]||{}).land||[]).filter(Boolean)[0]||'';return `<button type="button" class="hb-rsr ${op?'op':''}" onclick="GroveHat.rsc(${a(sc)})"><span>${head(sc)}</span>${l1?`<span class="hb-rsm">${e(l1)}</span>`:''}</button>${op?`<div class="hb-rsp">${pg(sc)}${landL(sc)}</div>`:''}`}).join('')}</div>`}}
    const F=files(x.id);const c=x.ck?castNow(x.ck):null;const LK=c&&c.links?Object.entries(c.links).filter(([k,v])=>v):[];const LKN={head:'Headshot',res:'Résumé',reel:'Reel',tape:'Self-Tape'};
    return `${st?`<div class="gq-rel"><span class="gq-g">Status</span><span class="gq-sp"></span><span><b>${e(st[0])}</b> · ${e(st[1])}</span></div>`:''}${LK.map(([k,v])=>`<div class="gq-rel hb-rfl"><span>${LKN[k]||e(k)} · ${e(c.name)}</span><span class="gq-sp"></span><a class="gq-btn s" href="${e(/^https?:/.test(v)?v:'https://'+v)}" target="_blank" rel="noopener">Open${window.GROVE_AR||''}</a></div>`).join('')}${F.map(f=>`<div class="gq-rel hb-rfl"><span>${e(f.n)}</span><span class="gq-sp"></span>${bBtn('Open',`GroveHat.fileOpen(${a(f.id)})`,{ar:'Open '+f.n})}</div>`).join('')}
      ${gH('Script').replace('gq-sht','gq-sht gq-sc0')}${script}`}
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
  function whatIf(sc,st,base){if(typeof BOARD==='undefined'||typeof S==='undefined'||!S||!S[sc]||typeof evaluate!=='function')return null;const B=clone(base&&base.B?base.B:dayBoard());const s=S[sc];const keep=[];const from=st.fr||dayOfB(B,sc)||scDay(sc);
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
  function runRecipe(o,sc,blk,opt){opt=opt||{};sc=String(sc);const s=SCN()[sc];if(!s)return null;const ch0=opt.chain||null;const E0=ch0&&ch0.E?ch0.E:curE();const B0=ch0&&ch0.B?ch0.B:BRD();const fr0=((blk||[]).find(b=>b.k==='day'&&b.fr)||{}).fr;const d0=fr0&&(B0[fr0]||[]).some(r=>r&&r.t==='STRIP'&&String(r.sc)===sc)?String(fr0):(ch0&&ch0.B?dayOfB(ch0.B,sc):null)||scDay(sc);const MX=maxDay();
    const pd=((ch0&&ch0.pat)||{})[sc]||{};const st={loc:s.loc||'',ie:s.ie||'',dn:String(s.dn||'').toUpperCase(),day:d0,bg:bgOf(s),setups:s.setups,e8:s.e8,cast:(pd.cast||s.cast||[]).slice(),light:lightN(s),tags:[...new Set(tagsOf(sc))],d:clone(pd.d||s.d||{}),cut:false,ch:{},by:{},fr:fr0?d0:''};const ELM=safe(()=>P.elem,{})||{};let slotV='';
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
    if(t==='day')return `<select ${lab} ${on}><option value="">Any day</option>${dayKeys().filter(k=>String(b.v)===String(k)||!shotD(k)).map(k=>`<option value="${e(k)}" ${String(b.v)===String(k)?'selected':''}>${e(dayName(k))}</option>`).join('')}</select>`;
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
    if(u.open&&!elOf(o,u.open))u.open=null;if(u.scOpen&&!SCN()[u.scOpen])u.scOpen=null;if(u.delAsk&&u.delAsk!==u.open)u.delAsk=null;
    const x=u.tab==='el'&&u.open?elOf(o,u.open):null,s=u.tab==='sc'&&u.scOpen?u.scOpen:null;
    const list=u.tab==='sc'?scenesHTML(o,ed):elementsHTML(o,ed);
    const pan=x?elPanel(o,x,ed):s?scPanel(o,s,ed):'';const W=typeof wmCfgB==='function'?wmCfgB():{};
    const tb=(k,t,n)=>`<button type="button" role="tab" aria-selected="${u.tab===k}" class="${u.tab===k?'on':''}" onclick="GroveHat.tab('${k}')">${t}<b class="hb-n">${n||''}</b></button>`;
    return `<div class="gq gq-b${pan?' mo':''}"><div class="gq-tp gq-brh hb-top"><h1>Producer’s Brief</h1><span class="gq-sp"></span><span class="gq-pop1 hb-prp"><button type="button" class="gq-btn" id="hbPrB" aria-expanded="${!!BPR}" onclick="GroveHat.prT()">Print ▾</button>${BPR?`<div><label class="gq-ckx gp-bw"><input type="checkbox" class="gq-ck" ${W.bw?'checked':''} onchange="GrovePrint.setBW(this.checked)">Printing in B&W</label><label class="gq-ckx gp-bw"><input type="checkbox" class="gq-ck" ${W.mark===false?'':'checked'} onchange="GrovePrint.setMark(this.checked)">Clementine Films Credit</label><button type="button" class="gq-btn o" onclick="GroveHat.print()">Print</button></div>`:''}</span></div>
      <div class="gq-btb hb-tabs" role="tablist">${tb('sc','Scenes',scKeys().length)}${tb('el','Elements',o.el.length)}</div>
      <div class="gq-brf${pan?' mo':''}"><div class="gq-bfl hb-lst" data-sc="bfl:${u.tab}">${list}</div>${pan}</div></div>`}
  let BPR=0;
  // Escape closes what is open, one thing at a time; the arrows go from row to row
  document.addEventListener('keydown',ev=>{if(!ON()||!/^Producer.s Brief$/.test(page)||ev.metaKey||ev.ctrlKey||ev.altKey||ev.defaultPrevented)return;const t=ev.target;const main_=document.getElementById('main');if(!main_||!(main_.contains(t)||t===document.body))return;const u=ui();const ty=t.matches&&t.matches('input:not([type=checkbox]),textarea,select');
    if(ev.key==='Escape'){if(ty){t.blur();return}if(BPR){BPR=0;render();const b=document.getElementById('hbPrB');if(b)b.focus({preventScroll:true});return}if(u.delAsk){u.delAsk=null;render();return}if(rqSc){rqSc=null;render();return}
      const k=u.tab==='el'?u.open:u.scOpen;if(k){const id=(u.tab==='el'?'be-':'bs-')+k;if(u.tab==='el')u.open=null;else{u.scOpen=null;u.ownEd=null}render();const r=document.getElementById(id);if(r)r.focus({preventScroll:true})}return}
    if(ev.key==='Enter'&&t.id==='hbChD'){ev.preventDefault();const b=document.getElementById('hbChAdd');GroveHat.ownSet('det',0,t.value);if(b&&document.contains(b))b.click();else{const c=document.getElementById('hbChAdd');if(c)c.click()}return}
    if(ev.key==='Enter'&&t.matches&&t.matches('.hb-oi')){ev.preventDefault();ev.stopPropagation();t.click();return}
    if(/^Arrow(Up|Down)$/.test(ev.key)&&t.matches&&t.matches('.hb-srow,.hb-erow,.hb-wh,.hb-gh')){const L=[...main_.querySelectorAll('.hb-srow,.hb-erow,.hb-wh,.hb-gh')];const n=L[L.indexOf(t)+(ev.key==='ArrowUp'?-1:1)];if(!n)return;ev.preventDefault();
      if(n.id&&(u.tab==='el'?u.open:u.scOpen)&&!isPh()){const id=n.id;if(u.tab==='el')GroveHat.open(n.dataset.el);else GroveHat.sc(n.dataset.sc);const r=document.getElementById(id);if(r){r.focus({preventScroll:true});r.scrollIntoView({block:'nearest'})}}else{n.focus({preventScroll:true});n.scrollIntoView({block:'nearest'})}}});
  document.addEventListener('click',ev=>{if(BPR&&!(ev.target.closest&&ev.target.closest('.hb-prp'))){BPR=0;if(ON())render()}});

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
      <div class="zcib"><button type="button" class="gq-btn o s" data-a="ciadd" data-key="${e(it.key)}"${ok?'':' disabled'}>Add ${it.k==='log'?'to the Decision Log':'as a '+CIK[it.k]}</button><button type="button" class="zb" data-a="cino" data-key="${e(it.key)}">Cancel</button></div></div>`}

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
      // a day a scene can still be moved onto: never one that has been shot, or is being shot (GroveFix.shot)
      free:d=>F.upcoming(d)&&!shotD(d),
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
  const leadOf=dept=>{const l=safe(()=>H().get('needs').d.lead,null)||{},L=l[dept]||l[{Electric:'Lighting',Grip:'Grip & Electric'}[dept]]||[];return L.length?ppName(L[0]):''};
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
    const mv=scs.filter(s=>(SCN()[s]||{}).loc===lc);const need=mv.reduce((a,s)=>a+(F.scDur(d,s)||0),0);const to=F.dk.filter(k=>k!==d&&F.free(k)&&!mv.some(s=>dayScs(k).includes(s))&&dayScs(k).some(s=>(SCN()[s]||{}).loc===lc)&&maxDay()-(F.dLen(k)||0)>=need)[0];if(!to)return null;
    return {t:`Drop ${dayName(d)}’s company move: sc ${mv.map(s=>scP(s,d)).join(', ')} to ${dayName(to)}, already at ${lc}`,kind:'struct',rx:mv.map(s=>({sc:s,blk:[dayB(s,d,to)]})),rows:[]}}
  // A(18): combine setups on the scene with the most of them
  function setupOpt(o,scs){const sc=scs.filter(s=>+((SCN()[s]||{}).setups)>1).sort((p,q)=>+SCN()[q].setups-(+SCN()[p].setups))[0];if(!sc)return null;const n=+SCN()[sc].setups;return {t:`Combine setups on sc ${sc}: ${n} → ${n-1}`,kind:'asked',kd:'Fewer setups',rx:{sc,blk:[{k:'setups',v:n-1}]},kk:'setups',by:'dp',rows:[]}}
  // ---------- the catches
  const CATCHES=[
  // 1 · days past the Fixed count
  function days(o,F,out){const x=limEl(o,'lim:days',/^\d+\s+shoot days?$/i);if(!x||x.tier!=='Fixed')return;const N=parseInt(x.n,10);if(!N)return;const nd=F.dk.length;
    const off=scKeys().filter(sc=>!scDay(sc));if(nd<=N&&!(off.length&&nd>=N))return;
    const ext=nd>N?F.dk.slice(N):[];const onD={};ext.forEach(d=>dayScs(d).forEach(sc=>{onD[sc]=onD[sc]||d}));const extSc=ext.flatMap(d=>dayScs(d)).concat(nd>N?[]:off);if(!extSc.length&&nd<=N)return;
    const MX=maxDay();const room=F.dk.slice(0,N).filter(F.free).map(d=>[d,MX-(F.dLen(d)||0)]).filter(r=>r[1]>0).sort((p,q)=>q[1]-p[1]);
    const need=ext.reduce((s,d)=>s+dayScs(d).reduce((t,sc)=>t+(F.scDur(d,sc)||0),0),0);const low=extSc.slice().sort((p,q)=>scW(o,p)-scW(o,q))[0];
    // C: shift several scenes, as one named stack (each scene to the day with the most room left that takes it)
    const shift=[];{const left=new Map(room.map(r=>[r[0],r[1]]));const at=sc=>onD[sc]||scDay(sc);extSc.slice().sort((p,q)=>(F.scDur(at(q),q)||0)-(F.scDur(at(p),p)||0)).forEach(sc=>{const du=F.scDur(at(sc),sc)||60;const to=[...left.entries()].sort((p,q)=>q[1]-p[1]).find(z=>z[1]>=du);if(to){shift.push({sc,blk:[dayB(sc,at(sc),to[0])]});left.set(to[0],to[1]-du)}})}
    const opts=[];if(room.length)opts.push({t:nd>N?`Shift ${ext.map(dayName).join(' and ')}’s scenes onto ${room.slice(0,2).map(r=>dayName(r[0])).join(' and ')}`:`Place ${plural(off.length,'scene')} on ${room.slice(0,2).map(r=>dayName(r[0])).join(' and ')}`,kind:'struct',rx:shift.length===extSc.length&&shift.length?shift:undefined,kd:shift.length===extSc.length&&shift.length?shift.map(z=>`Sc ${scP(z.sc,onD[z.sc])} → ${dayName(z.blk[0].v)}`).join(' · '):undefined,rows:[...room.slice(0,3).map(r=>['sch',dayName(r[0]),`${hmS(r[1])} of room before ${hmS(MX)}`]),...(need?[['sch','To place',`${plural(extSc.length,'scene')} · ${hmS(need)} on the Board`]]:[]),['sent','Sent','Sent call sheets for the days that change re-send']]});
    if(low&&scW(o,low)>0&&scW(o,low)<=2)opts.push({t:`Cut or merge sc ${low}, the lightest of them`,kind:'asked',kd:'Cut the scene',rx:{sc:low,blk:[{k:'cutsc',v:''}]},kk:'cut',by:'d',rows:[['story','Sc '+low,scW(o,low)?`Weight ${scW(o,low)} · ${WTN[scW(o,low)]}`:'Not weighted yet'],...(need?[['sch','Schedule',`${hmS(F.scDur(scDay(low),low)||0)} off what has to be placed`]]:[])]});
    ext.forEach(d=>trimOpts(o,d,need).forEach(x=>opts.push(x)));{const so=setupOpt(o,extSc);if(so)opts.push(so)}F.dk.filter(F.upcoming).forEach(d=>{if(opts.some(x=>/company move/.test(x.t)))return;const mo=moveOpt(o,F,d);if(mo)opts.push(mo)});
    if(!opts.some(x=>x.kk==='trim'))opts.push({t:'Trim the lowest-priority shots and combine setups',kind:'struct',rows:[['sch','Sequencer','Shots marked lowest priority go first'],['ppl','People',`${dpN()} and ${dirN()} agree the trims`]]});
    const lastD=F.dk.slice(0,N).filter(d=>F.upcoming(d)&&F.dCall(d)!=null).pop(),lastM=lastD?F.dCall(lastD):null;
    out.d.push({id:'days',max:6,k:'knot',t:nd>N?`The Board has ${nd} shoot days and ${N} are Fixed`:`${plural(off.length,'scene')} ${off.length===1?'has':'have'} no day and the ${N} shoot days are Fixed`,els:[x.id,...elsFor(o,{sc:extSc})],/* HB59: the last moment a scene can still go onto one of the days that stay */by:lastM,noTime:lastM==null,lanes:['sch','story','ppl','sent'],scs:extSc,creative:1,
      nothing:'Gear checkout, cast and crew availability, location dates and every sent call sheet are planned for '+plural(N,'day')+'.',rec:room.length&&room.reduce((s,r)=>s+r[1],0)>=need?'A':(low?'B':'A'),note:'Another shoot day isn’t offered: the day count is Fixed.',opts,cell:['Schedule & Shots','prep']})},
  // a shoot day over the production's day limit, 12 hours unless it's set lower (Hard stop; HB62: the limit the options use)
  function len(o,F,out){const MX=maxDay();F.dk.filter(F.upcoming).forEach(d=>{const L=F.dLen(d);if(L==null||L<=MX)return;const over=L-MX;const scs=dayScs(d);
      const days2=F.dk.filter(k=>k!==d&&F.free(k)).map(k=>[k,MX-(F.dLen(k)||0)]);const opts=[];
      scs.slice().sort((p,q)=>scW(o,p)-scW(o,q)).forEach(sc=>{if(opts.length>=2)return;const du=F.scDur(d,sc)||0;if(du<over)return;const loc=(SCN()[sc]||{}).loc;
        const to=days2.filter(r=>r[1]>=du&&!(partOn(sc,d)&&dayScs(r[0]).includes(sc))).sort((p,q)=>(dayScs(q[0]).some(s=>(SCN()[s]||{}).loc===loc)?1:0)-(dayScs(p[0]).some(s=>(SCN()[s]||{}).loc===loc)?1:0)||q[1]-p[1])[0];if(!to)return;
        const same=dayScs(to[0]).some(s=>(SCN()[s]||{}).loc===loc);const who=((SCN()[sc]||{}).cast||[]).map(roleName);
        opts.push({t:`Move sc ${scP(sc,d)} to ${dayName(to[0])}`,kind:'struct',rx:{sc,blk:[dayB(sc,d,to[0])]},rows:[['sch',dayName(d),`${hmS(L-du)} ✓`,hmS(L)],['sch',dayName(to[0]),`${hmS(MX-to[1]+du)} ✓${same?'':' · before any company move'}`,hmS(MX-to[1])],...(who.length?[['ppl','People',`${who.join(', ')} called ${dayName(to[0])}`]]:[]),['story','Sc '+sc,scW(o,sc)?`Weight ${scW(o,sc)} · ${WTN[scW(o,sc)]}`:'Not weighted yet']]})});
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
    const opts=g1.slice(0,2).map(c=>({t:`Let ${c.t} go`,kind:'gf',cvk:c.key,el:c.el,cover:Math.max(0,over-c.amt),back:c.amt,rows:[['bud','Money',`${sqMoney(c.amt)} back${over-c.amt>0?` · ${sqMoney(over-c.amt)} still to cover`:''}`],['story','Brief','It gives first']]}));
    opts.push({t:`Keep everything and cover ${sqMoney(over)}`,kind:'money',cover:over,rows:[['bud','Money',`Cover ${sqMoney(over)} below`],['ppl','People','Whoever’s line gives']]});
    if(!x||x.tier!=='Fixed')opts.push({t:`Raise the cap by ${sqMoney(over)} to ${sqMoney(cap+over)}`,kind:'plain',rows:[['bud','Money',`Cap ${sqMoney(cap)} → ${sqMoney(cap+over)} · where the money comes from goes in Financing`]]});
    // HB72: real choices the option engine and the Cap Solver hold: the largest lines that can move, and the lightest scene
    G.slice(1,3).flatMap(([g,L])=>L.map(c=>Object.assign({g},c))).sort((p,q)=>q.amt-p.amt).filter((c,i,A)=>A.findIndex(z=>z.t===c.t&&z.a===c.a)===i).slice(0,3).forEach(c=>opts.push({t:`${c.t} · ${c.a}`,kind:c.g==='Structure'?'struct':'flex',cvk:c.key,el:c.el||undefined,cover:Math.max(0,over-c.amt)||undefined,back:c.amt,rows:[['bud','Money',`${sqMoney(c.amt)} back${over-c.amt>0?` · ${sqMoney(over-c.amt)} still to cover`:''}`],['ppl','People',c.ask?'Ask before it moves':'Whoever’s line it is']]}));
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
        const later=F.dk.filter(k=>F.dk.indexOf(k)>F.dk.indexOf(d0)&&F.free(k));const opts=[];
        if(nx)opts.push({t:`Offer to ${nx.name}`,kind:'plain',fx:{k:'person',c:nx,ck},rows:[['ppl','Casting',((nx.st||{})['c:'+ck]||{}).choice?`Choice ${((nx.st||{})['c:'+ck]||{}).choice} in ${dirN()}’s ranking`:'Being met'],['sent','Paperwork','Deal memo and release follow']]});
        if(later.length){const first0=scs.filter(sc=>scDay(sc)===d0);const lt=later.slice().sort((p,q)=>(F.dLen(p)||0)-(F.dLen(q)||0))[0];const allD=[...new Set(scs.map(scDay))];
          opts.push({t:`Move ${nm}’s ${dayName(d0)} scenes to ${dayName(lt)}`,kind:'struct',rx:first0.map(sc=>({sc,blk:[dayB(sc,d0,lt)]})),rows:[['sent','Sent','Sent call sheets for the days that change re-send']]});
          if(allD.length>1)opts.push({t:`Split ${nm}’s days: ${dayName(d0)} moves later, ${allD.filter(z=>z!==d0).map(dayName).join(' and ')} stay${allD.length>2?'':'s'}`,kind:'struct',rx:first0.slice(0,1).map(sc=>({sc,blk:[dayB(sc,d0,later[later.length-1])]})),rows:[['ppl','Casting','Cast by the later day']]})}
        opts.push({t:'Open another audition slot',open:1,kind:'plain',rows:[['ppl','Casting',`${plural(ranked.length,'person','people')} being met for ${nm}`]]});
        out.d.push({id:'cast:'+ck,k:'knot',goal:{k:'cast',ck,day:d0,all:1},about:x?[x.id]:[],widen:1,t:`${nm} isn’t cast`,els:x?[x.id]:[],ask:x?null:[dirFull()].filter(Boolean),by,ev:by,evl:`${dWk(by)} · ${dayName(d0)}`,lanes:['ppl','sch','sent'],scs,creative:1,nothing:`${dayName(d0)} arrives with nobody playing ${nm}: ${scs.filter(sc=>scDay(sc)===d0).map(s=>'sc '+s).join(', ')} can’t be shot.`,rec:'A',opts,cell:['Cast',d0]});return}
      if(now&&now.days){const no=ds.filter(d=>now.days[d]==='no');no.forEach(d=>{const free=F.dk.filter(k=>F.free(k)&&now.days[k]==='free'&&k!==d);const sc2=scs.filter(sc=>scDay(sc)===d);const opts=[];
          if(free.length)opts.push({t:`Move ${sc2.map(s=>'sc '+scP(s,d)).join(', ')} to ${dayName(free[0])}`,kind:'struct',rx:sc2.map(s=>({sc:s,blk:[dayB(s,d,free[0])]})),rows:[['sch',dayName(free[0]),`${hmS(F.dLen(free[0])||0)} today · ${hmS(maxDay()-(F.dLen(free[0])||0))} of room`],['ppl','People',`${now.name} is free that day`]]});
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
      const dept=g.dept;const SL=(safe(()=>H().get('needs').d.school.items,[])||[]).map(i=>i.name);const ww=sigW(g.name);const st2=SL.find(n=>sigW(n).some(x=>ww.includes(x)));const by=ds.length?F.dCall(ds[0]):null;const who=leadOf(dept)||(/camera/i.test(g.dept)?dpFull():gaffer())||'';
      if(st2||!ds.length){out.q.push({id:'gear:'+id,t:`${g.name} isn’t on the school list or in Needs`,f:`${g.dept}${ds.length?' · '+dayName(ds[0]):''} · ${st2?'the school’s '+st2+' could stand in':'match it, borrow it or add a Need'}`,o:who,go:['needs','Needs'],by});return}
      // A(18): nothing on the school list stands in, so it costs money: a Trade-off (substitute or borrow before rent)
      const scs=[...new Set(ds.flatMap(dayScs))];out.d.push({id:'gear:'+id,k:'knot',t:`${g.name} isn’t on the school list or in Needs`,els:elsFor(o,{day:ds}),ask:[who].filter(Boolean),by,ev:by,evl:`${dWk(by)} · ${dayName(ds[0])}`,lanes:['sch','bud','ppl'],scs,nothing:`${dayName(ds[0])} has no ${g.name}: the shots and Light IDs that use it can’t be done as planned.`,rec:'A',
        opts:[{t:`Borrow a ${g.name}`,kind:'struct',rows:[['ppl','People',who||'Its department'],['bud','Money','$0']]},{t:`Rework the shots without the ${g.name}`,kind:'asked',kd:'Change how it’s shot',by:'dp',rows:[['ppl','People',`Check with ${dpN()}`]]},{t:`Rent a ${g.name}`,kind:'money',rows:[['bud','Money','It enters Needs, the budget and the Cap Solver']]}],cell:['Gear & Needs',ds[0]]})})},
  // 7 · a term of the chosen agreement is broken (the 12-hour day is its own Hard stop)
  function union(o,F,out){const ag=(doc().settings||{}).agreement;if(!ag)return;(F.E.res||[]).filter(r=>r&&r.st==='FAIL'&&r.src==='Agreement'&&r.k!=='len'&&r.day!=null&&F.upcoming(String(r.day))).forEach(r=>{const d=String(r.day);const scs=dayScs(d);const by=F.dCall(d);
      // C (Dec 15): each term gets its own recipes, and the title names the problem
      const prev=F.dk[F.dk.indexOf(d)-1];const opts=[];let t=T(r.reason||r.text);const first_=scs[0];
      const offDay=sc=>{const du=F.scDur(d,sc)||0;const to=F.dk.filter(k=>k!==d&&F.free(k)&&!(partOn(sc,d)&&dayScs(k).includes(sc))&&maxDay()-(F.dLen(k)||0)>=du).sort((p,q)=>(F.dLen(p)||0)-(F.dLen(q)||0))[0];return to?{t:`Move sc ${scP(sc,d)} off ${dayName(d)} to ${dayName(to)}`,kind:'struct',rx:{sc,blk:[dayB(sc,d,to)]},rows:[]}:null};
      const light=scs.slice().sort((p,q)=>scW(o,p)-scW(o,q))[0];
      if(r.k==='meal'){t=`${dayName(d)} · the meal starts ${T(r.brief||'').replace(/^Meal /,'')}, past ${P.meal||6} hr`;if(first_)opts.push({t:`Move the meal one scene earlier on ${dayName(d)}`,kind:'struct',rx:{sc:first_,blk:[{k:'meal',v:'earlier'}]},rows:[]})}
      else if(r.k==='hasmeal'){t=`${dayName(d)} has no meal and runs past ${P.meal||6} hr`;if(first_)opts.push({t:`Add a meal on ${dayName(d)}`,kind:'struct',rx:{sc:first_,blk:[{k:'meal',v:'add'}]},rows:[]})}
      else if(r.k==='crest'&&prev){const short=Math.max(15,Math.ceil(((+P.turnCrew||10)*60-((F.E.L[d]||{}).call+(typeof dayGap==='function'?dayGap(prev,d):1)*1440-((F.E.L[prev]||{}).wrap||0)))/15)*15);t=`Crew rest ${dayName(prev)} → ${dayName(d)} · ${T(r.brief||'')}, needs ${P.turnCrew||10} hr`;
        trimOpts(o,prev,short).forEach(x=>opts.push(x));{const s2=dayScs(prev).slice().sort((p,q)=>scW(o,p)-scW(o,q))[0];if(s2){const du=F.scDur(prev,s2)||0;const to=F.dk.filter(k=>k!==prev&&k!==d&&F.free(k)&&!(partOn(s2,prev)&&dayScs(k).includes(s2))&&maxDay()-(F.dLen(k)||0)>=du)[0];if(to)opts.push({t:`Wrap ${dayName(prev)} earlier: move sc ${scP(s2,prev)} to ${dayName(to)}`,kind:'struct',rx:{sc:s2,blk:[dayB(s2,prev,to)]},rows:[]})}}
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
  // a decided option can stop being offered (it was applied, or an amount moved): it's still the one that was picked
  function keepPick(d,dn){const fam=t=>T(t).replace(/\$[\d,.]+/g,'$');const m=d.opts.find(x=>/\$/.test(dn.t||'')&&fam(x.t)===fam(dn.t));if(m){m.t=dn.t;m.key=dn.k;return}
    d.opts.splice(Math.min(d.opts.length,Math.max(0,'ABCDEFGH'.indexOf(dn.L))),0,{t:T(dn.t),key:dn.k,kind:'plain',rows:[],fit:[],sum:fitSum([]),T:[],mlL:[],fz:1})}
  function engDecision(C,d){const o=C.o,s=C.s;const scs=(d.gscs||d.scs||[]).map(String).filter(sc=>SCN()[sc]);const g=d.goal||null;const MX=maxDay();const canSort=!d.user||!!d.ciq;
    d.opts.forEach(x=>{if(d.ciq&&(!x.kind||x.kind==='plain'||x.kg)){const K=((s.kd||{})[d.id]||{})[optKey(x)];if(K){x.kind=K;x.kg=0}else{x.kind=guessKind(x.t);x.kg=1}}else if(!x.kind)x.kind='plain'});
    const have=new Set(d.opts.map(x=>x.t));const addO=x=>{if(have.has(x.t))return false;have.add(x.t);d.opts.push(x);return true};
    const run=x=>{if(x.R!==undefined)return x.R;const rx=x.rx;x.R=rx?(Array.isArray(rx)?runMany(o,rx,{min:x.min}):runRecipe(o,rx.sc,rx.blk,{ml:rx.ml,min:rx.min})):null;return x.R};
    const helps=x=>{const R=run(x);if(!R||!g)return false;const rs=R.many||[R];
      if(g.k==='min')return (R.mins[g.day]||0)<=-1;if(g.k==='money')return (R.money||0)<0;if(g.k==='level')return rs.some(r=>r.lv&&r.lv.sa<r.lv.sb);
      if(g.k==='cast'){const need=castScs(g.ck).filter(sc=>g.all||scDay(sc)===String(g.day));const done=new Set(rs.filter(r=>r.cut||(!g.all&&r.day&&String(r.day)!==String(g.day))||!r.st.cast.map(String).includes(String(g.ck))).map(r=>String(r.sc)));return need.length>0&&need.every(sc=>done.has(String(sc)))}
      if(g.k==='thing')return rs.some(r=>r.cut)||[].concat(x.rx).some(q=>(q.blk||[]).some(b=>b.k==='rem'&&((thingOfV(b.v).nd||{}).id===g.nd)));return false};
    // changes agreed ahead on its scenes, and what The Grove would suggest for them, when they move the problem
    // the change this decision itself agreed is its own pick, not another option beside it
    if(g&&scs.length&&!d.dec){const nz=(s.dec[d.id]||{}).nt,own_=new Set(nz?(safe(()=>JSON.parse(nz),[])||[]).map(z=>z.id):[]);const ag=[],sg=[];scs.forEach(sc=>{((o.sw[sc]||{}).ch||[]).filter(c=>!own_.has(c.id)).forEach(c=>{const K=kindOf(c.k);const x={t:`${K.n} on sc ${sc}`,kind:'agreed',kd:`${K.n}${c.det?' · '+c.det:''} · agreed ${atS(c.at||C.now)}`,at:c.at||null,rx:{sc,blk:chBlk(c,sc),ml:c.ml,min:K.min},kk:c.k,by:kindBy(K),rows:[]};if(helps(x))ag.push(x)});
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
    {const cap=Math.max(d.max||4,6);if(d.opts.length>cap){const keep=new Set();['pb','money','fbk'].forEach(k=>{const x=d.opts.find(y=>y.kind===k&&!y.gone);if(x)keep.add(x)});d.opts.filter(y=>y.redo).slice(0,1).forEach(y=>keep.add(y));for(const x of d.opts){if(keep.size>=cap)break;keep.add(x)}d.opts=d.opts.filter(x=>keep.has(x))}}{const dn=s.dec[d.id];if(dn&&dn.L&&dn.k&&!dn.off&&!d.opts.some(x=>optKey(x)===dn.k))keepPick(d,dn)}d.opts.forEach((x,i)=>{x.L='ABCDEFGH'[i];x.rows=x.rows||[];optKey(x);if(!x.fit){x.fit=[];x.sum=fitSum([]);x.T=[];x.mlL=[]}});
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
    {const r=d.rec&&d.opts.find(x=>x.L===d.rec);if(r&&r.fz)d.rec=''}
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
      d.st0=d.st||'';d.dec=s.dec[d.id]&&s.dec[d.id].L&&!s.dec[d.id].off?s.dec[d.id]:null;d.snz=s.snz[d.id]&&s.snz[d.id].until>now?s.snz[d.id]:null}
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
  // Decided, Not Applied: still counted, still in Today, until it's carried out
  const sqTodo=C=>C.D.filter(d=>d.dec&&todoZ(d.dec)),sqWait=C=>sqOpen(C).concat(sqTodo(C));
  // (Dec 28) bands go by the day a thing is due: today or before · the next day and the day after · the four days after those · later
  const dayOff=ts=>Math.round((D0(isoD(new Date(ts)))-D0(today()))/864e5);
  const band=d=>{if(d.by==null||!isFinite(d.by))return 'Later';const n=dayOff(d.by);return n<=0?'Today':n<=2?'Next 48 Hours':n<=6?'This Week':'Later'};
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
  const AV=(k,p)=>{const me=k==='you'||isMe(p);const nm=me?(k==='you'?hatN():meN()):p;return `<span class="zav zav-${me&&k!=='their'?'you':k}" title="${e(nm||'')}" aria-hidden="true">${e(ini(nm))}</span>`};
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

  // ---------- horizon + cards
  const isOpenD=(s,id)=>{const u=sq();const p=u.p[s];return !(s==='d'&&u.adding)&&!!(p&&p.length&&p[0].k==='dec'&&p[0].id===id&&p[p.length-1].k!=='rsv')};
  const wakes=d=>{const now=Date.now();const t0=D0(today()).getTime();const W=[['In 2 hours',now+2*36e5],['Tomorrow morning',t0+864e5+9*36e5],['In 3 days',t0+3*864e5+9*36e5],['Next week',t0+7*864e5+9*36e5]];return W.map(([a,ts])=>[a,`${sameDay(ts,now)?clk(ts)+' today':dLong(ts)+' · '+clk(ts)}`,ts,d.by!=null&&ts>=d.by])};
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

  // ---------- the side panel (decisions, elements, status cells)
  // a typed Check-In option's kind is a guess, dotted until she picks it (Dec 15, her answer 5)
  const KGL=['asked','struct','pb','gf','flex','money'];
  const kgSel=(d,x)=>`<select class="zkg" data-a="kdc" data-id="${e(d.id)}" data-k="${e(x.key)}" aria-label="Kind of option"><option value="" selected>${e(kindWord(x))}</option>${KGL.map(k=>`<option value="${k}">${e(kindWord({kind:k}))}</option>`).join('')}</select>`;
  const needCov=d=>{const x=optOf(d,selOf(d));return d.cover&&x&&x.cover||0};
  const covItems=(C,d)=>{const ct=contOf(C);return (d.cover||[]).map(([g,L])=>[g,g==='Contingency'?(ct&&ct.left?[{key:'cont',t:'From contingency',a:'Contingency',el:'',amt:ct.left}]:[]):L])};
  const covT=(C,d)=>{const c=C.s.cov[d.id]||{};return covItems(C,d).flatMap(([g,L])=>L).reduce((a,x)=>a+(c[x.key]?x.amt:0),0)};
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
  // B: each option's close time: proposed dotted with its source (✓ confirms it), or typed by her; one row per option
  const dtl=ts=>{const d=new Date(ts);return isoD(d)+'T'+p2(d.getHours())+':'+p2(d.getMinutes())};
  const LAREA={sch:['Schedule & Shots','PRODUCTION',()=>ad1()],bud:['Budget','PRODUCTION',()=>meN()],ppl:['People','CAST',()=>dirFull()],story:['Story','STORY',()=>dirFull()],sent:['Sent & Signed','PRODUCTION',()=>ad1()],due:['Paperwork & NYU','PRODUCTION',()=>meN()]};
  function moneyOf(C,d){if(!canMoney()||!BBready())return null;const hk=holds();const L=[];const seen=new Set();
    d.els.forEach(id=>{const x=elOf(C.o,id);if(!x)return;(hk.L[id]||[]).forEach(k=>{if(!k.line||k.how==='uns'||k.how==='gone'||seen.has(k.key+id))return;seen.add(k.key+id);const m=lineAmt(k.line);const own=(hk.M[k.key]||{}).el===id;L.push({d:own,a:k.line.a,acct:acctFull(k.line.a),n:lineLabel(k.line),amt:m.unp?null:m.t,def:m.def,el:id,tier:x.tier,how:own?'':`Paid from ${tc(acctDept(k.line.a))} to serve ${x.n}`})})});
    const accts=[...new Set(L.map(l=>l.a))].map(a=>[acctFull(a),safe(()=>GroveBBCap.tierOf(a),''),safe(()=>GroveBBCap.markOf(a),'')]);return {L,accts}}
  // an element's Reference, read only, inside the panel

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
    sqTodo(C).filter(d=>d.cell).forEach(d=>{const id=cellId(C,d.cell[0],d.cell[1]);const ai=AREAS.indexOf(d.cell[0]);const cell=id&&G[ai]&&G[ai].find(x=>x.id===id);if(cell){cell.s='open';cell.t='Decided, Not Applied';cell.d=d.id;cell.w=1}});
    C.D.filter(d=>d.cell&&!d.dec).forEach(d=>{const id=cellId(C,d.cell[0],d.cell[1]);if(!id)return;const ai=AREAS.indexOf(d.cell[0]);const cell=G[ai]&&G[ai].find(x=>x.id===id);if(!cell||(cell.s==='block'&&d.k!=='gate'))return;cell.s=d.k==='gate'?'block':'risk';cell.t=d.t;cell.d=d.id;cell.w=0});
    return {cols,G,gm}}
  const cellTitle=(C,id)=>{const [gm,ai,ck]=id.split(':');const g=gridOf(C);const c=g.cols.find(x=>x.k===ck);return AREAS[+ai]+' · '+(c?c.n+(c.ms?' · '+dS(c.iso):''):'')};
  const AREAHOME={'Story':['STORY'],'Cast':['CAST'],'Locations':['LOCATIONS'],'Gear & Needs':['CAMERA','ELECTRIC','GRIP','SOUND','PROPS','SET DRESSING','WARDROBE','ART DEPARTMENT'],'Travel':['TRANSPORTATION'],'Budget':['PRODUCTION'],'Crew':[],'Paperwork & NYU':[],'Schedule & Shots':[]};

  // ---------- Decision Log
  function logAll(C){const L=(C.s.log||[]).map(l=>Object.assign({rel:{el:[],sc:[]},who:[]},l));(C.o.log||[]).forEach((l,i)=>L.push({id:'b'+l.at+'-'+i,at:l.at,t:l.t,ch:'',own:'you',who:[meN()],src:'Producer’s Brief',why:l.why||'',rel:{el:[],sc:[]},brief:1}));return L.sort((a2,b2)=>b2.at-a2.at)}
  const FIL={All:()=>1,You:l=>l.own==='you',Joint:l=>l.own==='joint',Theirs:l=>l.own==='their',Overrides:l=>l.ov,Snoozed:l=>l.snz};
  // several changes applied at once print as a list; a closed row shows the first three
  const apL=ch=>{const m=/^Applied · ([\s\S]*)$/.exec(ch||'');const L=m?m[1].split(' + '):[];return L.length>1?L:null};
  const chList=(l,op,f)=>{const L=apL(l.ch);if(!L)return `<span class="zlch">→ ${e(f(l.ch))}</span>`;const V=op||L.length<=4?L:L.slice(0,3);return `<span class="zlch">→ Applied</span><span class="zlls">${V.map(t=>`<span>${e(f(t))}</span>`).join('')}${V.length<L.length?`<i class="zlmr" style="font-style:normal">${L.length-V.length} More</i>`:''}</span>`};
  function logHTML(){const C=sqRun(true);const u=sq();const all=logAll(C);const q=T(u.lq).toLowerCase();const L=all.filter(FIL[u.lf]||FIL.All).filter(l=>!q||[l.t,l.ch,l.why,(l.who||[]).join(' '),l.src].join(' ').toLowerCase().includes(q));const cnt=f=>all.filter(f).length;const re=l=>/^Reopened/.test(l.ch||'');
    const days=[...new Set(L.map(l=>isoD(new Date(l.at))))];const lp=u.p.l;const st=lp&&lp.length;const latest=l=>l.did&&all.find(x=>x.did===l.did)===l;
    const list=L.length?days.map(dy=>`<div class="zldy"><h3>${e(dS(dy))}${dy===C.F.td?' <span>Today</span>':''}</h3>${L.filter(l=>isoD(new Date(l.at))===dy).map(l=>{const lt=latest(l);const op=!!u.lop[l.id];const d=lt?sqD(l.did):null,zd=lt?C.s.dec[l.did]:null;
        return `<div class="zle${l.ov?' ov':''}${lp&&lp[0]&&lp[0].k==='dec'&&lp[0].id===l.did&&lt?' sel':''}"><span class="zldot">${AV(l.own,(l.who||[])[1]||(l.who||[])[0])}</span><button type="button" class="zleh" data-a="lrow" data-id="${e(l.id)}" aria-expanded="${op}"><span class="ldt" style="font-weight:900;font-size:11.5px">${e(clk(l.at))}</span><span class="zlmn"><b>${e((sqD(l.did)||{}).user?l.t:gT(l.t))}</b>${l.ch?chList(l,op,t=>(sqD(l.did)||{}).user?t:gT(t)):''}</span><span class="zlwho" title="${e((l.who||[]).join(' · '))}">${(l.who||[]).map(p=>AV(isMe(p)?'you':l.own==='their'?'their':'joint',p)).join('')}</span><span class="zlbd">${l.ov?'<span class="zovr">Override</span>':''}${l.snz?'<span class="ztk">Snoozed</span>':''}${re(l)?'<span class="ztk">Reopened</span>':''}${lt&&zd&&!zd.off&&todoZ(zd)?'<span class="ztk">Not Applied</span>':''}</span></button>
        ${op?`<div class="zlx"><div><b>Who Decided</b> ${e(l.src==='You decide'?hatN()+' Decides':gT(l.src||''))}${l.ent?` · Entered by ${e(l.ent)}`:''}</div>${l.why?`<div style="margin-top:4px"><b>Why</b> ${e(l.why)}</div>`:''}${(l.left||[]).length?`<div class="zllf"><b>Changed Since, Left as It Is</b><ul>${l.left.map(t=>`<li>${e(t)}</li>`).join('')}</ul></div>`:''}${l.pos?`<div class="zlpos">${l.pos.map(([w,t])=>`<span><em>${e(w)}</em>${e(t)}</span>`).join('')}</div>`:''}${(l.rel.el.length||l.rel.sc.length)?`<div style="margin-top:6px"><b>Relied On, as It Was Then</b><div style="margin-top:3px">${l.rel.el.map(([id,n,t,im])=>elOf(C.o,id)?`<button type="button" class="zel" data-a="ref" data-id="${e(id)}">${tico(t)}${e(n)}${im?`<span class="im">${impN(im)}</span>`:''}</button>`:`<span class="zel" style="cursor:default">${tico(t)}${e(n)}${im?`<span class="im">${impN(im)}</span>`:''}</span>`).join('')}${l.rel.sc.map(([n,w])=>`<span class="zsc">Sc ${e(n)} ${zpips(w)}</span>`).join('')}</div></div>`:''}${d?`<button type="button" class="zb" data-a="open" data-id="${e(l.did)}" style="margin-top:8px">Open the Decision ›</button>`:zd&&zd.na&&canEdit()?`<button type="button" class="zb" data-a="reo" data-id="${e(l.did)}" style="margin-top:8px">Reopen</button>`:''}</div>`:''}</div>`}).join('')}</div>`).join(''):`<p class="znt">${all.length?'Nothing Matches':'Nothing Decided Yet'}</p>`;
    return `<div class="sqz"><div class="zsplit ${st?'po':''}" data-zs="l"><div class="zlist">
      <div class="zhd"><h1>Decision Log</h1><span class="zsub">${plural(all.length,'entry','entries')}</span><span class="zsp"><input class="zsrch" type="search" data-a="lq" placeholder="Search the Log" aria-label="Search the log" value="${e(u.lq)}"></span></div>
      <div class="zlsum">${[[cnt(l=>!l.snz&&!re(l)&&!l.brief),'Decided'],[cnt(l=>l.ov),cnt(l=>l.ov)===1?'Override':'Overrides'],[cnt(l=>l.snz),'Snoozed'],[cnt(re),'Reopened']].map(([n,t])=>`<div class="zlsc"><b>${n}</b><span>${t}</span></div>`).join('')}</div>
      <div class="zchips">${Object.keys(FIL).map(k=>`<button type="button" class="zchip${k===u.lf?' on':''}" data-a="lf" data-k="${k}">${k==='You'?AV('you'):k==='Joint'?'<span class="zav zav-joint"></span>':k==='Theirs'?'<span class="zav zav-their"></span>':''}${k}</button>`).join('')}</div>
      <div id="zloglist">${list}</div></div>${st?`<aside class="zpan gq gq-stg gq-log" aria-label="Decision">${panelHTML(C,'l')}</aside>`:''}</div></div>`}

  // ---------- the page
  function dayLine(C){const F=C.F;const now=dLong(C.now);if(!F.first)return now;const n=Math.round((D0(F.first)-D0(F.td))/864e5);if(n>0)return `${now} · Day 1 in ${plural(n,'day')}`;const d=F.dk.find(k=>F.dIso(k)===F.td);if(d)return `${now} · ${dayName(d)}`;if(F.last&&F.td>F.last)return `${now} · Wrapped`;return now}

  // ---------- STAGE C (3) · THE SQUEEZE'S LOOK (Dec 28, 2026). The spec is design/squeeze-look; styles in grove-squeeze.css (gq-).
  // The wall: bands on the left (Today · Next 48 Hours · This Week · Later), the open decision always on the right, reserves along the
  // bottom. A click on a card changes only what is open: no band, card or reserve moves. Classes that start with z are what the tests
  // (and the keys) find things by; they carry no style of their own here.
  const GQI={clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2.5"/>',fork:'<path d="M6 3v6a2 2 0 0 0 4 0V3M8 3v18M17 21V3c-3 1-4 5-4 9h4"/>',face:'<circle cx="12" cy="8" r="4.5"/><path d="M3.5 21c.5-5 4-7 8.500-7s8 2 8.500 7"/>',crew:'<circle cx="8.5" cy="8" r="3.5"/><circle cx="17" cy="9.5" r="2.5"/><path d="M2 20c.4-4.500 3-6 6.500-6s6 1.500 6.500 6M16 14.500c3.500 0 5.500 1.500 6 5"/>',card:'<path d="M5 3h10l4 4v14H5zM8 3v4M11 3v4M14 4v3M8 12h8v6H8z"/>',cash:'<path d="M2 6h20v12H2z"/><circle cx="12" cy="12" r="3"/><path d="M5 9v0M19 15v0"/>',box:'<path d="M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9"/>',frame:'<path d="M2 5h20v14H2zM9 5v14M15.500 5v14"/>',book:'<path d="M4 3h14a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2zM8 3v18M11.500 8h5M11.500 12h5"/>',house:'<path d="M2.500 12L12 3.500 21.500 12M5 10v11h14V10M10 21v-6h4v6"/>',van:'<path d="M2 6h11v10H2zM13 10h4l4 3v3h-8z"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/>',note:'<path d="M5 3h10l4 4v14H5zM8 10h8M8 14h8M8 18h5"/>',bolt:'<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',seal:'<circle cx="12" cy="9" r="6"/><path d="M8.500 14L7 22l5-3 5 3-1.500-8"/>',umb:'<path d="M2.500 12a9.500 9.500 0 0 1 19 0zM12 12v7a2.300 2.300 0 0 0 4.500 0M12 2.500V1"/>',ret:'<path d="M5 8a8 8 0 1 1-1 6M5 3v5h5"/>',ask:'<path d="M3 4h18v12H11l-5 4.500V16H3zM9.500 8.500a2.500 2.500 0 1 1 3 2.400V12M12.500 14v0"/>',room:'<path d="M3 5v14M21 5v14M6 12h12M9 8.500L5.500 12 9 15.500M15 8.500l3.500 3.500-3.500 3.500"/>',tick:'<path d="M4 12.500l5.500 5.500L20 6.500"/>',zz:'<path d="M4 6h8l-8 9h8M14 12h6l-6 7h6"/>',prep:'<circle cx="7" cy="5" r="3"/><circle cx="13" cy="5" r="3"/><path d="M4.500 8.500h11V14h-11zM15.500 10.500l4.500-2v5.500l-4.500-2M10 14v7M10 14l-5 7M10 14l5 7"/>',hold:'<path d="M6 3h12M6 21h12M7 3c0 5 4 6 5 9-1 3-5 4-5 9M17 3c0 5-4 6-5 9 1 3 5 4 5 9"/>',wrap:'<path d="M3 9.500h18V20H3zM3 5h18v4.500H3zM7 5l-2 4.500M12 5l-2 4.500M17 5l-2 4.500"/>'};
  const gico=(t,z,c)=>`<svg class="gq-gi" width="${z||24}" height="${z||24}" viewBox="0 0 24 24" fill="none" stroke="${c||'currentColor'}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${GQI[t]||GQI.note}</svg>`;
  const ARPIC={'Story':'note','Cast':'face','Crew':'crew','Locations':'house','Paperwork & NYU':'book','Gear & Needs':'card','Travel':'van','Schedule & Shots':'clock','Budget':'cash'};
  const picOf=d=>{const k=String(d.id).split(':')[0];const P_={len:'clock',days:'clock',cap:'cash',cast:'face',bk:'card',cards:'card',drives:'card',permit:'seal',pwr:'bolt',nd:'box',one:'box',gear:'box',ret:'ret',sch:'book',ms:'frame',trv:'van',nyu:'book',fix:'house',nov:'cash',ask:'cash'}[k];if(P_)return P_;if(/meal/i.test(d.t)&&d.rule)return 'fork';if(d.stuck)return /^stuck:loc/.test(d.id)?'house':'face';return d.cell&&ARPIC[d.cell[0]]||'note'};
  // Title Case for what The Grove writes itself; what a person typed stays as typed
  const gT=t=>ttl(t).replace(/(\d) (Hr|Min)\b/g,(m,a2,b)=>a2+' '+b.toLowerCase()).replace(/\bPt (?=\d)/g,'pt ');
  const dT=d=>{if(d.user)return [d.t,''];const m=/^(.{12,}?(?:up|cast|locked|late|open|level)): (.+)$/i.exec(d.t);return m?[gT(m[1]),m[2].charAt(0).toUpperCase()+m[2].slice(1)]:[gT(d.t),'']};
  const oT=(d,x)=>d.user?x.t:gT(x.t);
  // whose Producer Hat it is: the person signed in when they can change it, else the production's owner
  const hatN=()=>canEdit()?meN():((members().find(m=>m.own)||{}).n||'The Producer');
  const ownT=w=>w.k==='you'?`${hatN()} Decides`:w.k==='joint'?`Check with ${w.p}`:`${w.p} Decides`;
  const kT=d=>d.k==='gate'?'Hard Stop':d.k==='knot'?'Trade-Off':'Quick Fix';
  const gtm=t=>`<i class="gq-tm gq-${({'Gives first':'Gives'})[t]||t||'und'}"></i>`,gtml=t=>`<span class="gq-tml">${gtm(t)}${e(gT(t||'To Place'))}</span>`;
  const gchip=(C,id)=>{const x=elOf(C.o,id);if(!x)return '';const im=impOf(C.o,x);return `<button type="button" class="gq-chp zel" data-a="ref" data-id="${e(id)}">${gtm(x.tier)}${e(x.n)}${im?` <small>${impN(im)}</small>`:x.tier==='Fixed'?' <small>Fixed</small>':''}</button>`};
  const gscc=(C,n)=>`<span class="gq-chp">Sc ${e(n)} ${zpips(scW(C.o,n))}</span>`;
  const dBy=d=>{if(d.by==null)return ['No Date',''];const day=dLong(d.by);if(d.h<0)return ['Passed',d.noTime?day:day+' · '+clk(d.by)];if(sameDay(d.by,Date.now()))return [d.noTime?'Today':clk(d.by),(d.noTime?'':'Today · ')+leftT(d)];return d.h<48&&!d.noTime?[clk(d.by),day+' · '+leftT(d)]:[day,(d.noTime?'':clk(d.by)+' · ')+leftT(d)]};
  const leftT=d=>leftS(d).replace(/left$/,'Left').replace(/days/,'Days');
  const fzW=d=>d.by==null?0:Math.max(0,Math.min(100,d.h/d.lead*100));
  const stOf=(C,d)=>{const w=d.own;if(w.k!=='you'&&!posOf(C,d).v){const x=optOf(d,selOf(d));if(!(x&&x.kind==='agreed'))return 'Waiting on '+first(w.p)}return d.st0?gT(d.st0):''};
  // ---- the pieces of the open decision's frame
  function gHead(s,o){const ph=isPh(),cl=o.close||(s!=='d'&&!ph);
    return `<div class="gq-sh zph${o.cls?' '+o.cls:''}"><button type="button" class="gq-mbk zbk" data-a="pclose">${backLbl[s]}</button><div class="gq-hd1"><h2>${o.t}</h2>${o.sub?`<div class="gq-sb">${o.sub}</div>`:''}${o.tags?`<div class="gq-tags">${o.tags}</div>`:''}</div><div class="gq-hd2">${o.nv||cl?`<div class="gq-nv">${o.nv||''}${cl?`<button type="button" class="x" data-a="pclose" aria-label="Close">✕</button>`:''}</div>`:''}${o.fig||''}</div>${o.bar||''}</div>`}
  const gBody=(key,h)=>`<div class="gq-sbd zpb" data-sc="${e(key)}">${h}</div>`;
  const gBk=()=>{const u=sq();const st=u.p[scrKey()]||[];const pv=st[st.length-2];if(!pv)return '';return `<button type="button" class="gq-bk zback" data-a="pback">‹ Back to ${pv.k==='dec'?'the Decision':pv.k==='cell'?'the Cell':'the Element'}</button>`};
  const gH=(t,r)=>`<h3 class="gq-sht">${t}${r?` <span>${r}</span>`:''}</h3>`;

  // ---------- what each option would make, drawn from facts The Grove holds
  const gsvg=(w,h,b)=>`<svg class="gq-dw" viewBox="0 0 ${w} ${h}" style="max-width:${w*1.35}px" aria-hidden="true">${b}</svg>`;
  const gtx=(x,y,t,o='')=>`<text x="${x}" y="${y}" font-family="Lato" font-size="11" ${o}>${e(t)}</text>`;
  const gpers=(t,x,s)=>`<g transform="translate(${x} 0)"><circle cx="19" cy="22" r="17" fill="#f3f0e9" stroke="#111" stroke-width="1.5" ${s?'stroke-dasharray="3 3"':''}/><text x="19" y="27" text-anchor="middle" font-family="EB Garamond" font-weight="600" font-size="15">${e(t)}</text></g>`;
  const dRows=(E,d)=>{const l=E&&E.L&&E.L[d];if(!l||l.wrap==null)return null;return l.rows.filter(r=>r.t!=='DAY'&&r.t!=='END'&&r.end>r.start).map(r=>({t:r.t,sc:r.sc!=null?String(r.sc):'',m:r.end-r.start,n:r.sc!=null?(safe(()=>ptLab(r.sc,r.pt),r.sc)):'',s:r.start}))};
  const ROWN={PREP:'Prep',MEAL:'Meal',MOVE:'Move',HOLD:'Hold',WRAP:'Wrap',RESET:'Reset',NOTE:'Note'};
  // one day as it would run: its strips to scale, what comes off hatched, the day's limit in red
  function dayBar(C,k,E,E0,meal){const R=dRows(E,k);if(!R||!R.length)return '';const tot=dLenOf(E,k),w0=E0?dLenOf(E0,k):0;if(tot==null)return '';const MX=maxDay();const mx=Math.max(tot,w0||0,MX+15)*1.02;const cut=w0&&w0-tot>=1?w0-tot:0;const P_=m=>m/mx*100;const sum=R.reduce((a2,r)=>a2+r.m,0)||1;const bad=tot>MX;const ml=meal?R.find(r=>r.t==='MEAL'):null;const c0=R[0].s;const lim=meal?(+(typeof P!=='undefined'&&P.meal)||6)*60:MX;
    const had=E0?new Set((dRows(E0,k)||[]).map(r=>r.t+r.sc)):null;
    return `<div class="gq-mw" role="img" aria-label="${e(dayName(k))} ${e(hmS(tot))}"><div class="lt"><b>${e(dayName(k))}</b><b class="${bad?'bad':''}">${e(ml?'Meal '+hmS(ml.s-c0)+' after Call':hmS(tot))}</b></div><div class="gq-mini" style="width:${P_(tot+cut)}%">${R.map(r=>{const st=r.t==='STRIP'&&SCN()[r.sc];const nw=had&&!had.has(r.t+r.sc);return `<span style="flex:${r.m} 0 0;${st?`background:${safe(()=>stripColor(SCN()[r.sc]),'#fff')};color:${safe(()=>stripFg(SCN()[r.sc]),'#111')}`:'background:#e4e0d7'}" class="${nw||ml===r?'me':''}" title="${e(st?'Sc '+r.n:ROWN[r.t]||r.t)} · ${e(hmS(r.m))}">${st?(r.m/sum>.08?`<b>${e(String(r.n)).replace(/ (pt \d+)/,'<small> $1</small>')}</b>`:''):r.m>=30&&r.m/mx>.035?gico({PREP:'prep',MEAL:'fork',MOVE:'van',HOLD:'hold',WRAP:'wrap'}[r.t]||'note',13,'#111'):''}</span>`}).join('')}${cut?`<span class="ct" style="flex:${cut} 0 0"></span>`:''}</div><i class="lm" style="left:${P_(lim)}%"></i></div>`}
  const E1of=x=>{const R=x&&x.R;return R?(R.E1||(R.many&&R.many.length&&R.many[R.many.length-1].E1)||null):null};
  const NOWORK=/^(go ahead without|live with it)/i;
  function drawOf(C,d,x,big){const E0=C.F.E,E1=E1of(x);const g=d.goal||{};
    if(E1){const L=C.F.dk.filter(k=>{const a2=dLenOf(E0,k),b=dLenOf(E1,k);return (a2!=null||b!=null)&&Math.abs((a2||0)-(b||0))>=1});if(g.day&&!L.includes(g.day)&&g.k==='min')L.unshift(g.day);L.sort((p,q)=>(q===g.day?1:0)-(p===g.day?1:0));if(L.length)return L.slice(0,big?3:2).map(k=>dayBar(C,k,E1,E0)).join('');
      const bl=[].concat(x.rx||[]).flatMap(r=>(r.blk||[]));const m=bl.find(b=>b.k==='meal');if(m){const k=scDay(String([].concat(x.rx)[0].sc));if(k)return dayBar(C,k,E1,E0,1)}}
    if(/^bk:/.test(d.id)){const H_=cardsHeld(d.id.slice(3));const need=Math.min(3,H_.need||2);const y=/^copy/i.test(x.t);const L=(H_.length?H_.map(c=>T(c.n||c.card||c.r||'')||'Card'):['Cards']).slice(0,3);
      return gsvg(160,L.length*25+3,L.map((c,i)=>`<g transform="translate(0 ${i*25+2})"><path d="M1 0h32l7 6v15H1z" fill="${y?'#fff':'#fcecc0'}" stroke="#111" stroke-width="1.4"/>${gtx(4,15,c.slice(0,5),'font-weight="700" style="font-size:10px"')}<path d="M44 11h13M53 7l5 4-5 4" fill="none" stroke="#111" stroke-width="1.4" ${y?'':'stroke-dasharray="3 3"'}/>${Array.from({length:need},(_,j)=>{const w=96/need;return `<rect x="${61+j*w}" y="0" width="${w-2}" height="21" fill="${y?'#d9ecd9':'#fff'}" stroke="#111" stroke-width="1.4" ${y?'':'stroke-dasharray="4 3"'}/>${gtx(64+j*w,14.5,need>2?String(j+1):'Drive '+(j+1),'style="font-size:10px"')}`}).join('')}</g>`).join(''))}
    if(g.k==='money'){const M=estCap();if(M){const now=M.est;const af=d.dec&&d.dec.ap&&x.L===d.dec.L?now:now-(x.back||0)-covT(C,d)*(x.L===selOf(d)&&x.cover?1:0);const cp=/^raise the cap/i.test(x.t)?now:M.cap;const mx=Math.max(now,cp);const ov=Math.max(0,af-cp);
      return `<div class="gq-mw"><div class="lt"><b>Estimate ${sqMoney(af)}</b><b>Cap ${sqMoney(cp)}</b></div><div class="gq-mini"><span style="flex:${Math.max(1,Math.min(af,cp))} 0 0;background:#2c5e34"></span>${ov>0.5?`<span class="ov" style="flex:${Math.max(ov,mx*.02)} 0 0"></span>`:''}</div></div>`}}
    if(g.k==='level'){const n=lvAfter(x);if(n!=null)return `<div class="gq-mini">${[1,2,3].map(i=>`<span style="flex:1;${i===n?`background:${i>g.N?'#b00012':'#111'};color:#fff`:''}">Level ${i}</span>`).join('')}</div>`}
    if(x.fx&&x.fx.k==='person'&&x.fx.c){const nm=T(x.fx.c.name);const f=(x.fit||[]).slice(0,2);return gsvg(160,Math.max(58,f.length*25+6),`<rect x="2" y="2" width="42" height="53" fill="#f3f0e9" stroke="#111" stroke-width="1.5"/><circle cx="23" cy="21" r="8.5" fill="none" stroke="#111" stroke-width="1.5"/><path d="M8 48c1-10 7-14 15-14s14 4 15 14" fill="none" stroke="#111" stroke-width="1.5"/>`+(f.length?f.map((q,i)=>`<g transform="translate(54 ${i*25+3})"><rect width="104" height="21" fill="${q.v==='m'?'#d9ecd9':q.v==='x'?'#f6d9dc':'#fcecc0'}"/>${gtx(6,15,(FITM[q.v||'']+' '+q.n).slice(0,19),'font-weight="700" style="font-size:10.5px"')}</g>`).join(''):`${gtx(54,30,nm.slice(0,18),'font-weight="700"')}`))}
    if(x.widen||x.kind==='desc'){const y=elOf(C.o,x.widen||x.el);if(y){const R=reqsOf(y);const out=x.widen?R.filter(r=>r.lv==='P'):R.filter(r=>(r.ids||[]).includes(x.rid));const kp=R.filter(r=>!out.includes(r)).slice(0,2);if(R.length)return `<div class="gq-wy gq-wy0">${kp.map(r=>`<span class="gq-tag i">${e(r.n)}</span>`).join('')}${out.slice(0,1).map(r=>`<span class="gq-tag iu"><s>${e(r.n)}</s></span>`).join('')}</div>`}}
    if(/^open another audition/i.test(x.t)){const n=safe(()=>cands().filter(c=>(c.roles||[]).includes('c:'+(d.id.split(':')[1]||''))).length,0);return gsvg(160,44,[0,1,2,3].slice(0,Math.max(1,Math.min(4,n||1))).map(i=>gpers('?',i*36+2,1)).join(''))}
    if(d.id==='sch:pb'){const go=!NOWORK.test(x.t);const n=Math.min(9,(d.kids||[]).length||1);return gsvg(160,50,Array.from({length:n},(_,i)=>`<g transform="translate(${i*17+1} 5)"><path d="M0 0h13v38H0z" fill="${go?'#fff':'#fcecc0'}" stroke="#111" stroke-width="1.3" ${go?'':'stroke-dasharray="3 2"'}/><path d="M3 8h7M3 13h7M3 18h5" stroke="#111"/></g>`).join(''))}
    if(NOWORK.test(x.t))return gsvg(160,44,`<rect x="2" y="6" width="32" height="32" fill="none" stroke="#111" stroke-width="1.5" stroke-dasharray="4 3"/><path d="M44 22h104M141 16l7 6-7 6" fill="none" stroke="#111" stroke-width="1.7" stroke-dasharray="5 4"/>`);
    {const p=(x.rows||[]).find(r=>r[1]==='People');const nm=/takes it back/.test(x.t)?x.t.split(' takes ')[0]:/^do (it|the fix)/i.test(x.t)&&p&&!/^Nobody/.test(p[2])?p[2]:'';if(nm)return gsvg(160,44,gpers(ini(nm),2)+`<path d="M50 22h28M72 16l7 6-7 6" fill="none" stroke="#111" stroke-width="1.7"/><rect x="92" y="6" width="32" height="32" fill="#d9ecd9" stroke="#111" stroke-width="1.5"/><path d="M99 22l7 7 12-14" fill="none" stroke="#1f6b2a" stroke-width="2.5"/>`)}
    const t=(x.T||[]).find(z=>z.d&&!z.req);return t?`<div class="gq-td">${t.d}</div>`:''}
  // the level the chart would read with an option (the same sum the level strip uses)
  function lvAfter(x){const R=x&&x.R;if(!R)return null;const rs=R.many||[R];const ch={};rs.forEach(r=>{if(r&&r.lv&&r.sc!=null)ch[String(r.sc)]=r.lv.sa});return Math.max(0,...scKeys().map(sc=>ch[sc]!=null?ch[sc]:safe(()=>GroveSpecial.scLevel(sc),0)))}
  function resOf(C,d,x){const g=d.goal||{};if(x.gone)return '';if(g.k==='min'&&g.day&&x.R){const af=dLenOf(E1of(x),g.day);if(af!=null)return `${dayName(g.day)} Is ${hmS(af)}`}if(g.k==='level'&&x.R){const af=lvAfter(x);return `${af<=g.N?'Stays':'Still'} Level ${af}`}return ''}
  // the estimate against the cap: the budget's own numbers, nothing kept here
  const estCap=()=>{if(!canMoney()||!BBready())return null;const X=safe(()=>GroveBB.calc(),null);if(!X||!isFinite(X.total))return null;const c=safe(()=>GroveBB.num(GroveBB.BB().setup.cap),null);return {est:Math.round(X.total),cap:c==null||!isFinite(c)?null:c}};

  // ---------- options side by side
  const COSTT=(d,x)=>{const a2=optAmt(x);if(d.goal&&d.goal.k==='money')return x.back>0?['ok',`${sqMoney(x.back)} Back`]:null;if(a2>0)return ['a',`Costs ${sqMoney(a2)}`];if(a2<0)return ['ok',`Saves ${sqMoney(-a2)}`];if(x.amtAsk)return ['a','Cost to Enter'];return x.R?['wh','No Cost']:null};
  const clean=x=>!!x.R&&!(x.R.hold||[]).length&&!(x.T||[]).some(t=>t.bad||t.amb)&&!(x.sum&&x.sum.essX&&x.sum.essX.length);
  function wyOf(C,d,x){let h='';const c=COSTT(d,x);if(c)h+=`<span class="gq-tag ${c[0]}">${e(c[1])}</span>`;if(clean(x))h+='<span class="gq-tag ok">No Conflicts</span>';
    if(x.ess)h+=x.essK==='x'?`<span class="gq-tag r">✕ ${e(x.ess)}</span><span class="gq-tag a">Override with a Reason</span>`:x.essK==='u'?`<span class="gq-tag iu">${e(x.ess)}</span>`:x.essK==='p'||/Misses/.test(x.ess)?`<span class="gq-tag ip">${e(x.ess)}</span>`:`<span class="gq-tag i" title="${e(x.ess)}">Essentials Kept</span>`;
    (x.mlL||[]).forEach(m=>{h+=`<span class="gq-tag ${m.v===1?'k':m.v===0?'a':'d'}">${m.v===1?'Lands':m.v===0?'Loses':'Must Land'} “${e(m.t)}”</span>`});
    if(x.askWho)h+=`<span class="gq-tag l">Ask First · ${e(first(x.askWho))}${askDone(C,d,x)?' ✓':''}</span>`;return h}
  function clsOf(C,d,x,ed){const c=x.cl;const gone=c&&c.ts<C.now;if(d.user&&!d.ciq)return '';if(!ed||d.dec)return c?`<div class="gq-cls"><span${gone?' class="gone"':''}>${gone?'Closed':'Closes'} ${e(dLong(c.ts))} · ${e(clk(c.ts))}</span></div>`:'';
    return `<div class="gq-cls"><label${gone?' class="gone"':''}>${gone?'Closed':'Closes'}<input type="datetime-local" class="gq-in${c&&c.src==='you'?'':' da'}${c?'':' nt'}" data-a="clset" data-id="${e(d.id)}" data-k="${e(x.key)}" value="${c?dtl(c.ts):''}" title="${e(c?c.why||'':'No Close Time')}" aria-label="${e(x.L)}: Close Time"></label>${c&&c.src==='sug'?`<button type="button" class="gq-btn s" data-a="clok" data-id="${e(d.id)}" data-k="${e(x.key)}" data-ts="${c.ts}" aria-label="Confirm ${e(x.L)}’s Close Time">✓</button>`:c&&c.src==='you'?`<button type="button" class="gq-btn s" data-a="clx" data-id="${e(d.id)}" data-k="${e(x.key)}" aria-label="Back to the Worked-Out Time">↺</button>`:''}</div>`}
  function optCard(C,d,x,ed,big){const dn=d.dec,on=selOf(d)===x.L,p=posOf(C,d);const off=!!x.gone||!!dn||!ed;const mine=p.v===x.L&&d.own.k!=='you';const tag=[d.rec===x.L?'Recommended':'',mine?first(d.own.p)+'’s Pick':''].filter(Boolean).join(' · ');
    const kw=kindWord(x);const kt=x.kg&&ed&&!dn?kgSel(d,x):kw?`<b class="gq-kt">${e(gT(kw))}</b>`:'';const res=resOf(C,d,x);
    return `<div class="gq-op1 zopt${big?' zf-oc':''}${on?' on':''}${x.kind==='fbk'?' fb fbk':''}${x.kind==='asked'?' ak sgd':''}${x.gone?' gone':''}${d.rec===x.L?' rec':''}"${off?' aria-disabled="true"':' data-a="opt"'} data-id="${e(d.id)}" data-l="${x.L}" role="radio" aria-checked="${on}" tabindex="${off?-1:0}"><div class="gq-rb${tag?'':' e'}"><span>${e(tag)}</span>${on?`<span>${dn?'Picked ✓':'✓'}</span>`:''}</div><div class="gq-ob">${kt}<div class="gq-hd"><span class="gq-ltr">${x.L}</span><span><span class="gq-tt">${e(oT(d,x))}</span>${x.kd?`<span class="gq-kd">${e(x.kd)}</span>`:''}</span></div>${x.gone?`<b class="gq-gn">${e(x.gone)}</b>`:`${drawOf(C,d,x,big)}${res?`<div class="gq-rs">${e(res)}</div>`:''}${x.rows.length?`<ul>${x.rows.map(([l,a2,t,bf])=>`<li style="--l:var(--${LANE[l]?l:'sch'})" title="${e((LANE[l]||[''])[0])}"><b>${e(a2)}</b>${bf?e(bf)+' → ':''}${e(t)}</li>`).join('')}</ul>`:''}`}${big?`<div class="gq-must zf-wt"><b>What Has to Be True</b>${mustBe(C,d,x).map(t=>`<p>· ${e(t)}</p>`).join('')}</div>`:''}${ed&&!dn&&x.build!=null&&!x.gone?`<span><button type="button" class="gq-lk" data-a="build" data-sc="${e(x.build)}">Build a Change${x.build?' for Sc '+e(x.build):''} ›</button></span>`:''}<div class="gq-wy">${wyOf(C,d,x)}</div>${x.gone?'':clsOf(C,d,x,ed)}</div></div>`}
  const optsH=(C,d,ed,big)=>d.opts.length?`<div class="gq-opw"><div class="gq-ops${big?' big zf-cards':''}${d.opts.length>3?' many':''}" style="--n:${Math.min(3,d.opts.length)}" role="radiogroup" aria-label="Options">${d.opts.map(x=>optCard(C,d,x,ed,big)).join('')}</div></div>`:'<p class="gq-prob">No Options Yet</p>';

  // ---------- the parts of a decision
  const noB=d=>d.nothing&&!d.dec?`<div class="gq-nod zf-nothing${d.k==='gate'?' r':''}"><b>If Nothing Is Decided</b>${e(d.nothing)}</div>`:'';
  const ciqB=d=>d.ciq?`<div class="gq-rec gq-rec0"><b>From the Check-In</b><br>${e(d.ciq)}</div>`:'';
  const recB=d=>{if(d.dec||!d.rec||!d.recWhy)return '';return `<div class="gq-rec zf-rec zrw"><b>${e(d.rec)} Is Recommended.</b> ${e(d.recWhy)}.${d.recFlip?`<br><b>This Would Change If</b> ${e(d.recFlip)}.`:''}</div>`};
  const kidsB=d=>d.kids&&d.kids.length?`${gH('It Holds Up',String(d.kids.length))}<div class="gq-kds zkids">${d.kids.map(k=>{const [a2,...b]=String(k).split(' · ');return `<div><small>Quick Fix</small><b>${e(a2)}</b>${b.length?'<br>'+e(b.join(' · ')):''}</div>`}).join('')}</div>`:'';
  const protB=(C,d)=>{const sc=(d.prot.sc||[]).slice().sort((a2,b)=>scW(C.o,b)-scW(C.o,a2)||parseFloat(a2)-parseFloat(b));if(!d.prot.el.length&&!sc.length)return '';return `<div class="gq-prt zprot"><b>Protects</b>${d.prot.el.map(id=>gchip(C,id)).join('')}${sc.slice(0,8).map(n=>gscc(C,n)).join('')}${sc.length>8?`<button type="button" class="gq-lk" data-a="more" data-id="${e(d.id)}">+${sc.length-8} More</button>`:''}</div>`};
  const lanesB=d=>(d.lanes||[]).length?`<div class="gq-lns">${d.lanes.map(l=>`<span style="--l:var(--${l})">${gT(LANE[l][0])}</span>`).join('')}</div>`:'';
  const exB=d=>{const L=(d.ex||[]).filter(x=>x.src==='auto');return L.length?`<div class="gq-exl">${L.map(x=>`<span class="gq-tag d">${e(x.o)} ${x.gone?'Closed':'Closes'} ${e(dLong(x.ts))} · ${e(gT(x.w||''))}</span>`).join('')}</div>`:''};
  function stuckBlock(C,d,ed){const st=(C.s.stk||{})[d.id]||{};const dis=ed&&!d.dec?'':' disabled';return `<div class="gq-fx gq-stk zstk"><label>What’s Blocking<select class="gq-in" data-a="stkb" data-id="${e(d.id)}" aria-label="What’s blocking"${dis}><option value="">Pick One</option>${STB.map(([v,n])=>`<option value="${v}"${st.b===v?' selected':''}>${e(n)}</option>`).join('')}</select></label><label>Decide By<input class="gq-in" type="date" data-a="stkd" data-id="${e(d.id)}" value="${e(st.by||'')}" aria-label="Decide by"${dis}></label></div>`}
  function ownBlock(C,d,ed){const w=d.own,p=posOf(C,d),dn=d.dec;const els=d.els.map(id=>elOf(C.o,id)).filter(x=>x&&x.cw&&!isMe(x.cw));const nm=first(w.p);const dis=dn||!ed?' disabled':'';
    const src=w.k==='you'?(!d.user&&d.ask&&d.ask.length?`<span class="gq-tag l">Ask ${e(d.ask.join(' and '))}</span>`:''):d.ow&&d.ow!=='auto'?'':els.map(x=>gchip(C,x.id)).join('');
    let h=`<div class="gq-own zwho"><span class="wh">${AV(w.k,w.p)}${e(ownT(w))}</span><span class="gq-ch">${src?(w.k==='you'?'':'<b class="gq-fb">From the Brief</b>')+src:''}</span>`;
    const ag=d.opts.filter(x=>x.kind==='agreed'&&!x.gone);if(ag.length&&w.k!=='you')h+=`<div class="gq-ag">${e(ag.map(x=>x.L).join(' and '))} ${ag.length>1?'were':'was'} agreed ahead, so ${e(hatN())} can settle ${ag.length>1?'them':'it'}</div>`;
    if(w.k!=='you')h+=`<div class="gq-vw zpos"><label>${e(nm)}’s ${w.k==='their'?'Call':'View'}${d.creative&&w.k==='joint'?' · Creative Call':''}<select class="gq-in" data-a="posv" data-id="${e(d.id)}" aria-label="${e(nm)}’s pick"${dis}><option value="">Not in Yet</option>${d.opts.filter(x=>!x.gone).map(x=>`<option value="${x.L}"${p.v===x.L?' selected':''}>${x.L} · ${e(oT(d,x))}</option>`).join('')}</select></label><label>In ${e(nm)}’s Words<input class="gq-in" type="text" data-a="posn" data-id="${e(d.id)}" value="${e(dft('posn',d.id,p.n))}" aria-label="${e(nm)}’s words"${dis}></label><label class="gq-en"><input type="checkbox" class="gq-ck" data-a="pose" data-id="${e(d.id)}"${p.ent?' checked':''}${dis}>Entered by ${e(hatN())} After Talking${p.v&&p.at?' · '+e(dLong(p.at)):''}</label></div>`;
    return h+'</div>'}
  function coverBlock(C,d,ed){const need=needCov(d);if(!need||(d.dec&&d.dec.ap))return '';const c=C.s.cov[d.id]||{},got=covT(C,d),dn=d.dec;const items=covItems(C,d).filter(([g,L])=>L.length);const ons=items.flatMap(([g,L])=>L).filter(x=>c[x.key]);const mx=Math.max(got,need)||1;
    return `<div class="gq-cov zmon"><div class="gq-ch zmet"><span class="gq-g">${sqMoney(Math.min(got,need))} of ${sqMoney(need)}</span><span class="gq-cbar" role="img" aria-label="Covered">${ons.map((x,i)=>`<i style="width:${x.amt/mx*100}%">${i+1}</i>`).join('')}</span><b>${got>=need?(got>need?sqMoney(got-need)+' to Spare':'✓ Covered'):sqMoney(need-got)+' to Go'}</b></div>
      ${items.map(([g,L])=>`<div class="gq-cvh">${g==='Gives first'||g==='Flex'?gtml(g):`<b>${e(g)}</b>`}</div>`+L.map(x=>`<label class="gq-cv zcv"><input type="checkbox" class="gq-ck" data-a="cov" data-id="${e(d.id)}" data-k="${e(x.key)}"${c[x.key]?' checked':''}${dn||!ed?' disabled':''} aria-label="Cover from ${e(x.t)}"><span><b>${e(gT(x.t))}</b><small>${e(x.a)}${x.ask?' · Ask First':''}${x.el&&elOf(C.o,x.el)?` · <button type="button" class="gq-lk" data-a="ref" data-id="${e(x.el)}">Reference</button>`:''}</small></span><span class="gq-am">−${sqMoney(x.amt)}</span></label>`).join('')).join('')||'<div class="gq-non">Nothing Can Cover It</div>'}
      ${(d.never||[]).length?`<div class="gq-cvh">${gtml('Protect')} Never Offered</div>${d.never.map(x=>`<div class="gq-cv no zcv lock"><span></span><span><b>${e(x.t)}</b><small>${e(x.a)}</small></span><b>Held</b></div>`).join('')}`:''}</div>`}
  const goLbl=(d,L)=>{const x=optOf(d,L);return d.own.k==='their'&&!(x&&x.kind==='agreed')?`Record ${first(d.own.p)}’s Call · ${L}`:`Decide ${L} · ${x?oT(d,x):''}`};
  const waitT=t=>gT(t);
  // what the option picked still asks for: a yes, an amount, a reason
  function fixB(C,d,ed){if(d.dec||!ed||!d.opts.length)return '';const cs=callState(C,d);const x=optOf(d,selOf(d));let h='';
    if(x&&x.askWho)h+=`<label class="gq-ckl zask"><input type="checkbox" class="gq-ck" data-a="askok" data-id="${e(d.id)}" data-k="${e(x.key)}"${askDone(C,d,x)?' checked':''} aria-label="${e(first(x.askWho))} agrees"><span>${e(x.askWho)} agrees · entered by ${e(meN())} after talking</span></label>`;
    if(x&&x.amtAsk&&canMoney())h+=`<label>What It Costs<input class="gq-in" type="text" inputmode="decimal" data-a="amt" data-id="${e(d.id)}" data-k="${e(x.key)}" value="${e(((C.s.amt||{})[d.id]||{})[x.key]||'')}" aria-label="What it costs"></label>`;
    if(cs.needR)h+=`<label>${cs.ovE?`Why You’re Choosing It Without ${cs.miss.map(f=>'“'+e(f.n)+'”').join(', ')}${cs.miss.some(f=>f.eth)?` · Note That You Spoke with ${e(dirN())}`:''}`:`Why You’re Overriding ${e(first(d.own.p))}’s Pick`}<input class="gq-in" type="text" data-a="rsn" data-id="${e(d.id)}" value="${e(cs.r)}" aria-label="Override reason"></label>`;
    return h?`<div class="gq-fx zcall">${h}</div>`:''}
  function snzForm(d,ctx){const st=SQT.snz[d.id]||{};return `<div class="gq-snz zsnz" data-zsnz="${e(d.id)}"><b class="gq-g gq-sz1">Snooze Until</b><div class="gq-wk">${wakes(d).map(([a2,b,ts,off],i)=>`<label class="${off?'off':''}${st.w===i&&!off?' on':''}"><input type="radio" name="zwk-${ctx}-${e(d.id)}" value="${i}" data-a="snzw" data-id="${e(d.id)}"${off?' disabled':''}${st.w===i&&!off?' checked':''}><span><b>${gT(a2)}</b>${off?'Past the Decide-By':e(b)}</span></label>`).join('')}</div><label class="gq-wl">Why You’re Waiting<input class="gq-in" type="text" data-a="snzr" data-id="${e(d.id)}" aria-label="Why you’re waiting ${ctx}" value="${e(st.r||'')}"></label><div class="gq-row"><button type="button" class="gq-btn" data-a="snzgo" data-id="${e(d.id)}"${st.w!=null&&T(st.r)?'':' disabled'}>Snooze</button><button type="button" class="gq-btn" data-a="snzx">Cancel</button></div></div>`}
  const scnOk=x=>!!(x&&x.rx&&window.GroveScn&&boardMv(x).length);
  function gFoot(C,d,ed){if(d.dec||!ed||!d.opts.length)return '';const L=selOf(d),x=optOf(d,L),cs=callState(C,d);
    return `<div class="gq-sft zf-bar"><button type="button" class="gq-btn ${cs.wait?'w8':'o'} go" data-a="go" data-id="${e(d.id)}"${cs.wait?' disabled':''}>${e(cs.wait?waitT(cs.wait):goLbl(d,L))}</button>${scnOk(x)?`<button type="button" class="gq-btn" data-a="toscn" data-id="${e(d.id)}" data-l="${e(L)}">Test in Scenarios</button>`:''}<button type="button" class="gq-btn" data-a="psz" data-id="${e(d.id)}">Snooze</button></div>`}
  // ---------- STAGE C (3), PART 3 · DECIDED, NOT APPLIED (Dec 29, 2026; GS63, GS64)
  // A decision is finished once it's carried out. dec[id] holds, beside the pick:
  //   na {s, e, h}   what it takes: s Scenarios applies it · e or it's done by hand (Scenarios can only agree it) · h by hand
  //                  (decisions saved before this have no na: plain Decided, never counted)
  //   mv             the Schedule's moves it makes, as text · nt the notes Decide wrote in the Brief, as text
  //   ap {at,by,s,m,u}  applied: s the Schedule changed, m the budget changed, u what changed (see takeBack in grove-scn.js)
  //   dn {at,by}     marked as done
  // Its money is in the protected record phap: {<decision id>: {ln the lines it lowers, c from contingency, u what Apply changed}}, as text.
  const DONOTHING=/^(go ahead without|live with it|leave the plan as it is$)/i,CANWRITE=new Set(['day','cutsc','setups','light']);
  const sLeft=z=>!!(z.na&&z.na.s&&!z.ap&&!(z.na.e&&z.dn)),hLeft=z=>!!(z.na&&z.na.h&&!z.dn);
  const todoZ=z=>!!z&&(sLeft(z)||hLeft(z));
  const phap=id=>{const r=(safe(()=>H().sens('phap'),null)||{})[id];return r?safe(()=>JSON.parse(r),{})||{}:{}};
  function phapPut(id,o){const h=H();if(!h||!h.sensCan('money','e'))return false;const d=Object.assign({},h.sens('phap')||{});if(o&&Object.keys(o).length)d[id]=JSON.stringify(o);else if(id in d)delete d[id];else return true;return h.sensPut('phap','money',d)}
  // an option's changes to the Schedule, as Scenarios' moves: the part on its day, in the place the option was judged in
  function boardMv(x){const rx=x&&x.rx;if(!rx)return [];const L=[].concat(rx).filter(r=>r&&r.sc!=null&&(r.blk||[]).length&&SCN()[r.sc]);if(!L.length||(Array.isArray(rx)&&!L.every(r=>r.blk.every(b=>CANWRITE.has(b.k)))))return [];const Rs=x.R?(x.R.many||[x.R]):[];
    return L.map(r=>{const sc=String(r.sc),b=r.blk[0];if(r.blk.length===1&&b.k==='day'&&b.v){const E=(Rs.find(q=>String(q.sc)===sc)||{}).E1;const D=(E&&E.B&&E.B[b.v])||[];const i=D.findIndex(q=>q&&q.t==='STRIP'&&String(q.sc)===sc);const nx=i<0?null:D.slice(i+1).find(q=>q&&q.t==='STRIP'&&String(q.sc)!==sc);
        return Object.assign({t:'mv',sc,to:String(b.v),ref:nx?String(nx.sc):''},b.fr?{fr:String(b.fr),pl:scP(sc,b.fr)}:{})}
      return {t:'rx',sc,k:x.kk||'opt',n:(x.kk&&(kindOf(x.kk)||{}).n)||String(x.t||'A change').replace(/\s*(on|of|for)?\s*sc \d+[A-Z]?\b.*$/i,'')||'A change',blk:clone(r.blk)}})}
  // the budget lines it lowers: its own line, and what was ticked to cover it. Contingency has no line
  function coverMv(C,d,x){const c=C.s.cov[d.id]||{};const keys=[];if(x&&x.cvk)keys.push(x.cvk);let cont=0;if(x&&x.cover>0)covItems(C,d).flatMap(([g,L])=>L).forEach(z=>{if(!c[z.key])return;if(z.key==='cont')cont=Math.max(0,Math.min(z.amt,x.cover-covItems(C,d).flatMap(([g,L])=>L).reduce((a2,y)=>a2+(c[y.key]&&y.key!=='cont'?y.amt:0),0)));else if(!keys.includes(z.key))keys.push(z.key)});
    const ln=[];const hk=safe(()=>holds(),null);const Mv=safe(()=>GroveBBCap.moves(),[])||[],Lv=safe(()=>GroveBBCap.levers(),[])||[];
    keys.forEach(k=>{if(/^el:/.test(k)){const id=k.slice(3);(hk&&hk.L[id]||[]).forEach(z=>{if(!z.line||(hk.M[z.key]||{}).el!==id)return;const m=lineAmt(z.line);if(m.unp||m.def||!(m.t>0)||ln.some(q=>q.key===z.key))return;ln.push({t:'ln',key:z.key,to:0})})}
      else if(/^mv:/.test(k)){const i=Mv.findIndex(m=>'mv:'+m.id===k);const l=Lv[i],m=Mv[i];if(!l||l.kind==='cap')return;ln.push({t:'lv',tier:m.tier||'',str:m.o.k==='days'||m.o.k==='step'?1:0,lv:{id:l.id,kind:l.kind,a:l.a,line:l.line||null,sub:l.sub||null,g:l.g||null,from:l.from??null,to:l.to??null,label:l.label,el:m.el||''}})}});
    return {ln,cont}}
  function carry(C,d,x){if(!x||DONOTHING.test(T(x.t))||x.widen||(x.kind==='desc'&&!x.redo))return null;const B=/^bk:/.test(d.id)?[]:boardMv(x);const cv=coverMv(C,d,x);const na={};
    if(B.length||cv.ln.length)na.s=1;if(B.some(m=>m.t==='rx'&&m.blk.some(b=>!CANWRITE.has(b.k))))na.e=1;
    if(cv.cont||(!B.length&&!(d.id==='cap'&&cv.ln.length)))na.h=1;return {na,mv:B,ln:cv.ln,c:cv.cont}}
  // the buttons that finish it: s = small, on the open decision
  function appB(d,cl){const z=d.dec;if(!canEdit()||!todoZ(z))return '';const b=(a2,t)=>`<button type="button" class="${cl}" data-a="${a2}" data-id="${e(d.id)}">${t}</button>`;const sl=sLeft(z),hl=hLeft(z);let h=sl?b('apl','Apply in Scenarios'):'';
    if(hl||z.na.e){const c=hl&&canMoney()?phap(d.id).c:0;if(c)h+=`<span class="gq-frc">From Contingency <b>${sqMoney(c)}</b></span>`;h+=b('mdn','Mark as Done');const A=!sl&&d.cell&&AREATOOL[d.cell[0]];if(A)h+=`<button type="button" class="${cl}" data-a="gotool" data-t="${e(A[0])}" data-p="${e(A[1])}">Open ${e(A[2].replace(/^the /,''))}</button>`}return h}
  const decSt=z=>todoZ(z)?'Decided, Not Applied':z.ap?'Applied':z.dn?'Done':'Decided';
  const decTag=z=>todoZ(z)?'<span class="gq-tag a">Not Applied</span>':z.ap||z.dn?`<span class="gq-tag ok">✓ ${decSt(z)}</span>`:'';
  // what Reopen or Undo left as it is, one to a line
  const leftH=id=>{const L=(sq().left||{})[id];return L&&L.l.length?`<div class="gq-nod gq-lft" data-left="${e(id)}"><button type="button" class="gq-x" data-a="lfx" data-id="${e(id)}" aria-label="Close">✕</button><b>Changed Since, Left as It Is${L.t?' · '+e(L.t):''}</b><ul>${L.l.map(t=>`<li>${e(t)}</li>`).join('')}</ul></div>`:''};
  // the notes a decision wrote in the Brief, taken back where they're as it left them. One saved before this kept no list: they're found
  // by the decision's id, its moment and its words
  function notesOf(o,id,z){if(z.nt)return safe(()=>JSON.parse(z.nt),[])||[];const near=t=>Math.abs((+t||0)-(+z.at||0))<5000;const L=[];
    o.el.forEach(y=>{if((y.ovr||[]).some(v=>v.did===id))L.push({t:'ovr',el:y.id})});
    for(const sc in o.sw)((o.sw[sc]||{}).ch||[]).forEach(c=>{if(c.src==='decision'&&near(c.at))L.push({t:'ch',sc,id:c.id})});
    (o.log||[]).forEach(l=>{if(!near(l.at)||!/^(Decided in The Squeeze|The search widened in The Squeeze)$/.test(l.why||''))return;const m=/^(.*) · “(.*)” (Essential → Preferred|Preferred → Open)$/.exec(l.t||'');const y=m&&o.el.find(q=>q.n===m[1]);if(!y)return;const d3=m[3][0]==='E';const r=(y.req||[]).filter(q=>q.n===m[2]&&q.lv===(d3?'P':'O')).map(q=>q.id);if(r.length)L.push({t:'lv',el:y.id,r,a:d3?'E':'P',b:d3?'P':'O'})});return L}
  const chKey=c=>JSON.stringify([c.k,c.det||'',c.blk||[],c.ml||{}]);
  function notesBack(L,id,z){const left=[];if(!L.length)return left;mut(o=>{let n=0;L.forEach(w=>{
        if(w.t==='ovr'){const y=elOf(o,w.el);if(y&&(y.ovr||[]).some(v=>v.did===id)){y.ovr=y.ovr.filter(v=>v.did!==id);n++;logIt(o,`${y.n} · the override was taken back`,'Reopened in The Squeeze')}}
        else if(w.t==='lv'){const y=elOf(o,w.el);if(!y)return;const R=(y.req||[]).filter(r=>w.r.includes(r.id));if(!R.length)return;const nm=R[0].n;if(R.every(r=>r.lv===w.b)){R.forEach(r=>{r.lv=w.a});n++;logIt(o,`${y.n} · “${nm}” back to ${LV[w.a]}`,'Reopened in The Squeeze')}else if(!R.every(r=>r.lv===w.a))left.push(`Producer’s Brief · ${y.n}, “${nm}”`)}
        else if(w.t==='ch'){const S_=o.sw[w.sc];const c=S_&&(S_.ch||[]).find(q=>q.id===w.id);if(!c)return;const nm=(kindOf(c.k)||{}).n||'A change';if(w.j&&w.j!==chKey(c)){left.push(`Producer’s Brief · Sc ${w.sc}, ${nm}`);return}S_.ch=S_.ch.filter(q=>q!==c);n++;logIt(o,`Sc ${w.sc} · ${nm} is no longer agreed`,'Reopened in The Squeeze')}});if(!n)return false},1);return left}
  function dsBanner(C,d,ed){const dn=d.dec;if(!dn)return '';const x=optOf(d,dn.L);return `<div class="gq-dcd zdsb zf-ds"><b>✓ Decided · ${e(dn.L)} · ${e(x?oT(d,x):gT(dn.t||''))}</b><button type="button" class="gq-btn s" data-a="golog">Decision Log</button>${dn.na?decTag(dn)+appB(d,'gq-btn s'):ed&&scnOk(x)?`<button type="button" class="gq-btn s" data-a="toscn" data-id="${e(d.id)}" data-l="${e(dn.L)}">Apply in Scenarios</button>`:''}${ed?`<button type="button" class="gq-btn s" data-a="reo" data-id="${e(d.id)}">Reopen</button>`:''}</div>`}
  const gTags=(C,d)=>{const st=stOf(C,d);return `<span class="gq-tag ${d.k==='gate'?'r':'wh'}">${kT(d)}</span>${d.rule?`<span class="gq-tag l">${e(gT(d.rule))}</span>`:''}${d.dec?`<span class="gq-tag l">${decSt(d.dec)}</span>`:st?`<span class="gq-tag l">${e(st)}</span>`:''}${d.evl?`<span class="gq-ev">Before ${e(d.evl)}</span>`:''}`};
  const gFig=d=>{const [a2,b]=dBy(d);return `<span class="gq-fgs zf-fz">Decide By<span class="gq-g">${e(a2)}</span>${e(b)}</span>`};
  const gBar=d=>d.by!=null&&d.h<0?'<div class="gq-bar late"></div>':d.by==null?'':`<div class="gq-bar" role="img" aria-label="${e(leftT(d))}"><i style="width:${fzW(d)}%"></i></div>`;

  // ---------- the open decision: Decide · Checks · Money · Reference
  function decPanel(C,s,d){const u=sq();const ed=canEdit();let t=u.ptab[s];const dn=d.dec;const cvL=u.cv[d.id]&&d.opts.find(x=>x.L===u.cv[d.id])?u.cv[d.id]:selOf(d);const x=optOf(d,cvL)||{rows:[]};const CK=checksOf(C,d,x);const ckA=CK.filter(c=>c[0]!=='k').length;const M=moneyOf(C,d);
    const nref=d.els.length+(d.prot.sc||[]).length;const tabs=[['decide','Decide',0],['checks','Checks',ckA],...(M?[['money','Money',0]]:[]),['ref','Reference',nref]];if(!tabs.some(z=>z[0]===t))t='decide';let b='';const [t1,t2]=dT(d);
    if(t==='decide')b=leftH(d.id)+dsBanner(C,d,ed)+(u.psz===d.id&&ed&&!dn?snzForm(d,'p'):'')+lvStrip(C,d,optOf(d,selOf(d)))+noB(d)+ciqB(d)+(d.stuck?stuckBlock(C,d,ed):'')+optsH(C,d,ed)+(d.note?`<p class="gq-nt"><b>${e(d.note)}</b></p>`:'')+exB(d)+recB(d)+coverBlock(C,d,ed)+'<div class="gq-gap"></div>'+ownBlock(C,d,ed)+fixB(C,d,ed)+(d.kids&&d.kids.length?'<div class="gq-gap"></div>'+kidsB(d):'')+protB(C,d)+lanesB(d);
    if(t==='checks'){const Ls=d.opts.filter(o2=>!o2.gone).map(o2=>o2.L);const a2=CK.filter(c=>c[0]==='a').length,k2=CK.filter(c=>c[0]==='k').length,r2=CK.filter(c=>c[0]==='r').length;const none=x.none||[];const who=x.askWho||whoBy(x.by||'d');
      const sm=[r2?`${r2} Held`:'',a2?`${a2} Need${a2===1?'s':''} Attention`:'',k2?`${plural(k2,'Change')}, Fine`:''].filter(Boolean).join(' · ')||'Nothing Needs Attention';
      const tl=(x.T||[]).length?`<div class="et-tiles">${x.T.map(tileH).join('')}</div>`:'';
      b=gH(`What Option ${e(x.L||'')} Changes`,e(sm)).replace('class="gq-sht"','class="gq-sht zcv1"')+`<div class="gq-sw gq-cvb">${Ls.map(l=>`<button type="button" class="${l===x.L?'on bk':''}" data-a="cvb" data-id="${e(d.id)}" data-l="${l}">${l}</button>`).join('')}</div>${tl}${CK.slice().sort((p,q)=>'rak'.indexOf(p[0])-'rak'.indexOf(q[0])).map(([st,area,dep,wh,bf,af])=>`<div class="gq-chk zchk ${st}${st==='k'?'':' at'}"><span class="gq-pc2 gq-pc">${gico(ARPIC[area]||(/Sent/.test(area)?'seal':'note'),22)}</span><div><span class="gq-g">${e(area)}</span> <span class="gq-tag l">${e(tc(dep))}</span>${wh?` <span class="who">Asks ${e(wh)}</span>`:''}<div class="gq-ba">${bf?`<s>${e(bf)}</s><span>→</span>`:''}<b>${e(af)}</b>${st==='a'?'<span class="gq-tag a">Needs Attention</span>':st==='r'?'<span class="gq-tag r">Held</span>':''}</div></div></div>`).join('')}${none.length?`<p class="gq-nc znoch"><b>Checked, No Change</b> ${none.map(e).join(' · ')}</p>`:''}`
        +((x.fit||[]).length?`<div class="gq-blk">${gH('Requirements')}<div class="et-ch">${fitChips(x.fit)}</div>${x.fit.filter(f=>!f.v).map(f=>`<div><span class="gq-tag iu gq-mt6">Not Checked · ${e(f.n)}${f.on?' · '+e(f.on):''}</span></div>`).join('')}</div>`:'')
        +((x.mlL||[]).length?`<div class="gq-blk">${gH('Must Land',(who&&!isMe(who)?e(first(who)):e(hatN()))+'’s Call')}<ul class="et-ml">${x.mlL.map((m,j)=>`<li><button type="button" class="${m.v===1?'y':m.v===0?'n':''}" data-a="mlk" data-id="${e(d.id)}" data-k="${e(x.key)}" data-j="${j}"${x.kind==='agreed'||dn||!ed?' disabled':''} aria-label="Must land ${j+1}: ${m.v===1?'keeps it':m.v===0?'loses it':'not marked'}">${m.v===1?'✓ Keeps It':m.v===0?'✕ Loses It':'Keeps It?'}</button><span>${e(m.t)}</span></li>`).join('')}</ul></div>`:'')}
    if(t==='money'&&M){const mA=optAmt(x),U_=mA?uncom():null;b=(U_?`<div class="gq-blk">${gH('Uncommitted Money','Option '+e(x.L||''))}${DR.money(U_.left,mA,tierFor(C.o,mA))}</div>`:'')+(M.L.length?gH('Budget Lines It Touches')+M.L.map(l=>`<div class="gq-rel zml"><span class="gq-rn"><span class="gq-g">${e(l.acct)}</span><br>${e(l.n)}${l.how?`<br><small>${e(l.how)}</small>`:''}</span><b class="gq-g">${l.amt==null?'':money(l.amt)}${l.def?' Deferred':''}</b><span class="gq-r2"><span class="gq-tag ${l.d?'k':'l'}">${l.d?'Direct Cost':'Related Cost'}</span>${gchip(C,l.el)}${gtml(l.tier)}</span></div>`).join('')+'<div class="gq-gap"></div>'+gH('Account Tiers','Cap Solver')+M.accts.map(([a3,ti,mk])=>`<div class="gq-rel zml"><span class="gq-g">${e(a3)}</span><span class="gq-sp"></span>${mk?`<span class="gq-tag l">${e(mk)}</span>`:''}${gtml(ti)}</div>`).join(''):'<p class="gq-prob">No budget line is linked to it.</p>')}
    if(t==='ref'){const cells=(d.cell?[cellId(C,d.cell[0],d.cell[1])]:[]).filter(Boolean);b=gH('Elements It Touches')+(d.els.length?d.els.map(id=>elRow(C,id)).join(''):'<p>None</p>')
      +((d.prot.sc||[]).length?'<div class="gq-gap"></div>'+gH('Scenes')+d.prot.sc.map(n=>{const ml=((C.o.sw[n]||{}).land||[]).filter(Boolean);return `<div class="gq-rel zrel"><span class="gq-g">Sc ${e(n)} · ${e(scSet2(n))}</span><span class="gq-sp"></span><span>${zpips(scW(C.o,n))} ${WTN[scW(C.o,n)]||''}</span>${ml.length?`<span class="gq-r2">Must Land: ${ml.map(l=>'“'+e(l)+'”').join(' · ')}</span>`:''}</div>`}).join(''):'')
      +(cells.length?'<div class="gq-gap"></div>'+gH('In Status')+cells.map(c=>`<div class="gq-rel zrel"><span class="gq-g">${e(cellTitle(C,c))}</span><span class="gq-sp"></span><button type="button" class="gq-btn s" data-a="cell" data-id="${e(c)}">Open</button></div>`).join(''):'')}
    const nv=`<button type="button" class="gq-fp zf-fpb" data-a="fp" data-id="${e(d.id)}">Full Page</button>${s==='d'?`<button type="button" data-a="nx" data-n="-1" aria-label="Decision Before">‹</button><button type="button" data-a="nx" data-n="1" aria-label="Decision After">›</button>`:''}`;
    return gHead(s,{t:e(t1),sub:t2?e(t2):'',tags:gTags(C,d),nv,fig:gFig(d),bar:gBar(d)})+`<div class="gq-ptabs zptabs" role="tablist">${tabs.map(([k,n,c])=>`<button type="button" role="tab" aria-selected="${t===k}" class="${t===k?'on':''}" data-a="pt" data-k="${k}">${n}${c?`<span class="gq-n${k==='checks'?' a':''}">${c}</span>`:''}</button>`).join('')}</div>`+gBody('stg:'+d.id+':'+t,b)+(t==='decide'?gFoot(C,d,ed):'')}
  const elRow=(C,id)=>{const x=elOf(C.o,id);if(!x)return '';const im=impOf(C.o,x);return `<div class="gq-rel zrel"><span class="gq-g">${e(x.n)}</span><span class="gq-sp"></span><button type="button" class="gq-btn s" data-a="ref" data-id="${e(id)}">Reference</button><span class="gq-r2">${gtml(x.tier)}${im?`<span>${impN(im)}</span>`:''}<span>${e(tc(x.home))}</span>${x.cw?`<span class="gq-tag l">${x.their?e(first(x.cw))+' Decides':'Check with '+e(first(x.cw))}</span>`:''}${essN(x)?`<span class="gq-tag i">${plural(essN(x),'Essential')}</span>`:''}${gap(x)?'<span class="gq-tag a">No Plan B</span>':''}</span></div>`};

  // an element's Reference, read only, inside the panel
  function elRefPanel(C,s,x){const u=sq();const st=status(x);const scs=(x.srv.sc||[]).filter(sc=>SCN()[sc]).sort((a2,b2)=>scW(C.o,b2)-scW(C.o,a2));const sc=scs[0];const w=keyWord(x);const who=x.ck?T(((typeof CAST!=='undefined'&&CAST[x.ck])||{}).ch).toUpperCase():'';let scr='';const im=impOf(C.o,x);
    if(sc){const B=blocks(scriptOf(sc));const hit=b=>who?(b.k==='c'&&b.who===who)||new RegExp('\\b'+roleName(x.ck)+'\\b','i').test(b.t):w.length>3&&new RegExp('\\b'+w+'s?\\b','i').test(b.t);const ww=x.ck?roleName(x.ck):w;const hl=t=>{let z=e(t);if(ww&&ww.length>3)z=z.replace(new RegExp('\\b('+ww.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+(x.ck?'':'s?')+')\\b','gi'),'<mark>$1</mark>');return z};
      if(B.length){let keepI=B.map((b,i)=>i);const full=u.full[x.id];if(!full){const K=new Set([0]);B.forEach((b,i)=>{if(hit(b))for(let j=i-1;j<=i+1;j++)if(j>=0&&j<B.length)K.add(j)});if(K.size>1)keepI=[...K].sort((p,q)=>p-q);else keepI=keepI.slice(0,4)}
        let out='',prev=-1;keepI.forEach(i=>{if(prev>=0&&i>prev+1)out+='<div class="sp-gap">· · ·</div>';out+=`<div class="sp-${B[i].k}">${hl(B[i].t)}</div>`;prev=i});
        scr=`<div class="gq-blk">${gH('Script',`Sc ${e(sc)} ${zpips(scW(C.o,sc))}`)}<div class="hb-scp">${out}</div>${keepI.length<B.length||full?`<button type="button" class="gq-lk" data-a="full" data-id="${e(x.id)}">${full?'Only Where It’s Mentioned':'Full Scene'}</button>`:''}</div>`}}
    const F2=files(x.id);
    return gHead(s,{t:e(x.n),tags:`<span class="gq-tag wh">${e(gT(x.tier||'To Place'))}</span>${im?`<span class="gq-tag l">${impN(im)}</span>`:''}<span class="gq-tag l">${e(tc(x.home))}</span>${x.cw?`<span class="gq-tag l">${x.their?e(first(x.cw))+' Decides':'Check with '+e(first(x.cw))}</span>`:''}`})+gBody('el:'+x.id,gBk()+
      (st?`<div class="gq-blk">${gH('Status')}<b>${e(st[0])}</b> · ${e(st[1])}</div>`:'')
      +`<div class="gq-blk">${gH('Plan B')}${(x.pb||{}).k?(x.pb.k==='none'?`None, Accepted${x.pb.why?' · '+e(x.pb.why):''}`:e(x.pb.v||'')):gap(x)?'<span class="gq-tag a">No Plan B</span>':'None'}</div>`
      +((x.req||[]).length?`<div class="gq-blk">${gH('Requirements')}<div class="gq-wy">${rqRows(x).map(r=>`<span class="gq-tag ${r.lv==='E'?'i':r.lv==='P'?'ip':'l'}">${e(r.n)} · ${LV[r.lv]}${r.only?' · '+e(r.only.map(setShort).join(', ')):''}</span>`).join('')}</div></div>`:'')
      +scr+(F2.length?`<div class="gq-blk">${gH('Files')}${F2.map(f=>`<div><button type="button" class="gq-lk" data-a="file" data-id="${e(f.id)}">${e(f.n)}</button></div>`).join('')}</div>`:'')
      +`<button type="button" class="gq-btn" data-a="brief" data-id="${e(x.id)}">Open in the Brief</button>`)}
  function cellPanel(C,s,id){const g=gridOf(C);const [gm,ai,ck]=id.split(':');const area=AREAS[+ai];const cell=(g.G[+ai]||[]).find(x=>x.id===id);const col=g.cols.find(c=>c.k===ck);if(!cell||!col)return gHead(s,{t:e(area||'Status')})+gBody('cell',gBk()+'<p class="gq-prob">Not on the Grid</p>');const d=cell.d&&sqD(cell.d);
    const scs=col.sd?dayScs(ck):null;const els=(d?d.els:C.o.el.filter(x=>(AREAHOME[area]||[]).includes(x.home)&&(!scs||(x.srv.sc||[]).some(sc=>scs.includes(String(sc)))||(x.srv.day||[]).map(String).includes(String(ck)))).map(x=>x.id)).slice(0,8);
    const st={ready:'Ready',open:'Open',risk:'Needs Attention',block:'Blocked',na:'Not Here'}[cell.s];const tool=AREATOOL[area];
    return gHead(s,{t:e(area),sub:e(colName(C,col)),tags:`<span class="gq-tag ${cell.s==='block'?'r':cell.s==='risk'?'a':cell.s==='ready'?'ok':'wh'}">${st}</span>`})+gBody('cell:'+id,gBk()+`<p class="gq-prob gq-pr0">${cell.s==='ready'?(cell.t?e(gT(cell.t)):'Everything in Place'):d?e(cell.w?'Decided, Not Applied · '+dT(d)[0]:dT(d)[0]):e(gT(cell.t||'Open Items'))}</p>${d?`<div class="gq-snd"><button type="button" class="gq-btn o" data-a="dec" data-id="${e(d.id)}">Open the Decision</button>${AV(d.own.k,d.own.p)}<span>${e(ownT(d.own))} · ${d.h<0?'Passed':'By'} ${e(d.by==null?'No Date':byS(d))}</span></div>`:''}<button type="button" class="gq-btn" data-a="gotool" data-t="${e(tool[0])}" data-p="${e(tool[1])}">Open ${e(tool[2].replace(/^the /,''))}</button>${els.length?'<div class="gq-gap"></div>'+gH('Elements Here')+els.map(i=>elRow(C,i)).join(''):''}`)}
  // initials keep their capitals, small words don't take one
  const msN=n=>gT(String(n).replace(/\b(Nyu|Csi|Coi|Sag|Ad|Dpr|Pa)\b/g,m=>m.toUpperCase()));
  const colName=(C,c)=>c.ms?msN(c.n)+' · '+dS(c.iso):c.sd?dayName(c.k)+(C.F.dIso(c.k)?' · '+dS(C.F.dIso(c.k)):''):c.n;

  // ---------- the wall
  const cardHTML=(C,d,ed)=>{const [t1]=dT(d);const st=stOf(C,d);const late=d.by!=null&&d.h<0;const when=late?`<span class="r">Passed ${e(d.noTime||!sameDay(d.by,Date.now())?dLong(d.by):clk(d.by))}</span>`:d.by==null?'<span>No Date</span>':`<span class="zcd">${e(sameDay(d.by,Date.now())?leftT(d):d.h<48&&!d.noTime?clk(d.by):dLong(d.by))}</span><span class="gq-fz zfb"><i style="width:${fzW(d)}%"></i></span>`;
    return `<div class="gq-cd zdc ${d.k}${isOpenD('d',d.id)?' sel':''}" data-a="open" data-id="${e(d.id)}" role="button" tabindex="0" aria-pressed="${isOpenD('d',d.id)}"><span class="gq-pc">${gico(picOf(d),26)}</span><span><h3 class="gq-g">${e(t1)}</h3><span class="gq-ml">${AV(d.own.k,d.own.p)}<b>${kT(d)}</b>${when}${st?`<span class="gq-st zst">${e(st)}</span>`:''}</span></span></div>`};
  const gfold=(k,pic,t,n,body,def,btn)=>{const u=sq();const op=u.col[k]!=null?!!u.col[k]:!!def;return `<div class="gq-grp zcol" id="zc-${k}"${op?' data-open="1"':''}><div class="gq-ghr"><button type="button" class="gq-gh" data-a="col" data-k="${k}" data-o="${op?1:0}" aria-expanded="${op}"><span class="gq-ar1">${op?'▾':'▸'}</span>${gico(pic,20)}<span class="gq-g">${t}</span><span class="gq-n">${n}</span></button>${btn||''}</div>${op?body():''}</div>`};
  // a Quick Fix sits in the band of the day it's due; one with no date sits in This Week
  const qBand=q=>{if(q.by==null)return 'This Week';const n=dayOff(q.by);return n<=0?'Today':n<=2?'Next 48 Hours':n<=6?'This Week':'Later'};
  function quickB(C,b,ed){const u=sq();const L=qSort(C).filter(q=>qBand(q)===b);if(!L.length)return '';const k='qf'+['Today','Next 48 Hours','This Week','Later'].indexOf(b);const all=(u.qa||{})[k];const V=all?L:L.slice(0,5);const left=L.filter(q=>!q.done&&q.own).length;const ppl=[meN()].concat(crew().map(c=>c.n).filter(n=>!isMe(n)));
    const it=q=>{const m=/^(Return .+?) to (.+)$/.exec(q.t);const t1=m?m[1]:q.t,f=m?'To '+m[2]:(q.f||'');const own=q.own||'';const opts=ppl.includes(own)||!own?ppl:[own].concat(ppl);
      return `<div class="gq-qf zqk${q.done?' done dn':''}${own?'':' noown'}"><input type="checkbox" data-a="qf" data-id="${e(q.id)}"${q.done?' checked':''}${own&&ed?'':' disabled'} aria-label="Done: ${e(q.t)}"><b class="w">${e(q.user||q.ci?t1:gT(t1))}</b><span class="gq-by">${q.by!=null?e(new Date(q.by).toLocaleDateString('en-US',{weekday:'short',day:'numeric'}).replace(/^(\d+) (\w+)$/,'$2 $1')):''}</span>${f||(q.els||[]).length?`<div class="gq-l2"><span>${e(f)}${f&&(q.els||[]).length?' · ':''}${(q.els||[]).map(id=>`<button type="button" class="gq-lk zel" data-a="ref" data-id="${e(id)}">${e((elOf(C.o,id)||{}).n||'')}</button>`).join(' · ')}</span></div>`:''}<div class="gq-l2 zqo"><select data-a="qfsel" data-id="${e(q.id)}" class="${own?'':'no'}" aria-label="Owner: ${e(q.t)}"${ed?'':' disabled'}><option value="">${own?'No Owner':'Assign'}</option>${opts.map(p=>`<option${p===own?' selected':''}>${e(p)}</option>`).join('')}</select><span></span>${q.go?`<button type="button" class="gq-op" data-a="gotool" data-t="${e(q.go[0])}" data-p="${e(q.go[1]||'')}"${q.go[2]?` data-it="${e(q.go[2])}"`:''}>Open</button>`:''}</div></div>`};
    return gfold(k,'ret','Quick Fixes',L.filter(q=>!q.done).length,()=>V.map(it).join('')+(L.length>5?`<button type="button" class="gq-gh gq-qmore zqmore" data-a="qall" data-k="${k}">${all?'Show Fewer':'Show All '+L.length}</button>`:''),b!=='Later',ed?`<button type="button" class="gq-btn s" data-a="doall" data-b="${e(b)}"${left?'':' disabled'}>${left?'Do All '+left:'Done'}</button>`:'')}
  const BANDS=['Today','Next 48 Hours','This Week','Later'];
  function bandDates(C,b){const t0=D0(C.F.td).getTime();const at=n=>t0+n*864e5+36e5*12;const md=ts=>new Date(ts).toLocaleDateString('en-US',{month:'short',day:'numeric'});const dy=ns=>{const L=C.F.dk.filter(k=>ns.some(n=>C.F.dIso(k)===isoD(new Date(at(n)))));return L.length?' · '+(L.length>1?'Days '+dayNum(L[0])+' – '+dayNum(L[L.length-1]):dayName(L[0])):''};
    if(b==='Today')return md(at(0))+dy([0]);if(b==='Next 48 Hours'){const p=md(at(1)),q=md(at(2));return (p.split(' ')[0]===q.split(' ')[0]?p+' – '+q.split(' ')[1]:p+' – '+q)+dy([1,2])}return b==='This Week'?'By '+md(at(6)):'After '+md(at(6))}
  const napH=(C,L)=>gfold('nap','bolt','Decided, Not Applied',L.length,()=>L.map(d=>{const o=optOf(d,d.dec.L);const B=appB(d,'gq-btn');return `<div class="gq-nap"><div class="gq-cd zdc znap${isOpenD('d',d.id)?' sel':''}" data-a="open" data-id="${e(d.id)}" role="button" tabindex="0" aria-pressed="${isOpenD('d',d.id)}"><span class="gq-pc">${gico(picOf(d),26)}</span><span><h3 class="gq-g">${e(o?oT(d,o):gT(d.dec.t||''))}</h3><span class="gq-ml"><span>${e(dT(d)[0])}</span>${d.evl?`<b>Before ${e(d.evl)}</b>`:''}</span></span></div>${B?`<div class="gq-nab">${B}</div>`:''}</div>`}).join(''),true);
  const todoL=C=>sqTodo(C).sort(cmpD(C));
  function bandH(C,b,ed,O){const L=O.filter(d=>band(d)===b);const qk=quickB(C,b,ed);let x='',nt=0;const u0=sq();const td=C.F.td;
    if(b==='Today'){const RM=roomOf(C);if(RM.length)x+=gfold('room','room','Room Found',RM.length,()=>RM.map(r=>`<div class="gq-rm zrm"><span class="gq-g">${e(r.t)}</span>${r.to?`<div class="to">${r.to}</div>`:''}</div>`).join(''),false);
      const nap=todoL(C);nt=nap.length;x=Object.keys(u0.left||{}).filter(id=>!C.D.some(d=>d.id===id)).map(leftH).join('')+(nt?napH(C,nap):'')+ciBox(C,ed)+x;const sn=C.D.filter(d=>d.snz&&!d.dec);if(sn.length)x+=gfold('snz','zz','Snoozed',sn.length,()=>sn.map(d=>`<div class="gq-rm zsnzi"><span class="gq-g">${e(dT(d)[0])}</span>Until ${e(dLong(d.snz.until))} · ${e(clk(d.snz.until))}<br>“${e(d.snz.r)}”${ed?`<div class="gq-row"><button type="button" class="gq-btn s" data-a="wake" data-id="${e(d.id)}">Wake Now</button></div>`:''}</div>`).join(''),true);
      const done=Object.entries(C.s.dec).filter(([id,z])=>z&&z.L&&isoD(new Date(z.at))===td&&!(z.off&&C.D.some(d=>d.id===id))&&!nap.some(d=>d.id===id)).map(([id,z])=>[id,z,C.D.find(d=>d.id===id)]);
      if(done.length)x+=gfold('done','tick','Decided Today',done.length,()=>done.map(([id,z,d])=>{const o=d&&optOf(d,z.L);const t=d?dT(d)[0]:gT(z.q||'');const tx=`${e(z.L)} · ${e(o?oT(d,o):gT(z.t||''))}`;return d?`<div class="gq-cd zsnzi${isOpenD('d',id)?' sel':''}" data-a="open" data-id="${e(id)}" role="button" tabindex="0"><span class="gq-pc gq-gr1">${gico('tick',24)}</span><span><span class="gq-g">${e(t)}</span><span class="gq-ml">${tx}${z.ap||z.dn?decTag(z):''}</span></span></div>`:`<div class="gq-cd gq-cdx zsnzi"><span class="gq-pc gq-gr1">${gico('tick',24)}</span><span><span class="gq-g">${e(t)}</span><span class="gq-ml">${tx}${z.ap||z.dn||(todoZ(z)&&!z.off)?decTag(z):''}${ed&&z.na?`<button type="button" class="gq-btn s" data-a="reo" data-id="${e(id)}">Reopen</button>`:''}</span></span></div>`}).join(''),true)}
    const n=L.length+nt+qSort(C).filter(q=>qBand(q)===b&&!q.done).length;
    return `<section class="gq-bnd" aria-label="${b}"><div class="gq-bh zgrp"><span class="gq-g">${b}</span><span class="gq-dt">${e(bandDates(C,b))}</span><span class="gq-ct gq-g">${n||''}</span></div>${L.map(d=>cardHTML(C,d,ed)).join('')}${!L.length&&!qk&&!nt?'<div class="gq-non">Nothing Open</div>':''}${qk}${x}</section>`}
  const openL=C=>{const O=sqOpen(C).sort(cmpD(C));return BANDS.flatMap(b=>O.filter(d=>band(d)===b))};
  // every card on the wall, in its order: what's open today, what's decided and waits, then the rest
  const wallL=C=>{const O=openL(C);const n=O.filter(d=>band(d)==='Today').length;return O.slice(0,n).concat(todoL(C),O.slice(n))};
  // on a laptop a decision is always open: the one picked, else the first on the wall
  function stageH(C,ed){const u=sq();if(u.adding&&ed)return addForm(C);if(u.auto&&!isPh())u.p.d=null;const st=u.p.d;if(st&&st.length){const h=panelHTML(C,'d');if(h)return h}
    if(isPh())return '';const f=openL(C)[0]||todoL(C)[0];if(!f)return gHead('d',{t:'Nothing Open'})+gBody('none','');u.auto=1;u.p.d=[{k:'dec',id:f.id}];u.ptab.d='decide';return panelHTML(C,'d')}
  function sqDecideHTML(C,ed){const u=sq();const stg=stageH(C,ed);const mo=isPh()&&!!stg;const O=openL(C);
    return `<div class="gq-wall${mo?' mo':''}"><div class="gq-cols"><div class="gq-wcol" id="zdlist" data-sc="w1">${inboxBox()}${bandH(C,'Today',ed,O)}</div><div class="gq-wcol" data-sc="w2">${['Next 48 Hours','This Week','Later'].map(b=>bandH(C,b,ed,O)).join('')}</div></div>${stg?`<section class="gq-stg zpan" aria-label="Open Decision">${stg}</section>`:''}</div>`}
  function ciBox(C,ed){const CI=ciPick(C);if(!CI.list.length)return '';
    return gfold('ci','ask','Check-In',`${CI.list.length} of ${CI.tot}`,()=>CI.list.map(([it,st])=>`<div class="gq-ci zci"><span>${e(it.q)}</span>${st==='row'?(ed?ciRow(C,it):''):st&&st!=='ask'?`<div class="gq-cia">${st==='y'||st==='n'?`${st==='y'?'Yes':'No'}${it.once?'':' · Asked Again Next Week'}`:`${it.trig==='y'?'Yes':'No'} → ${st==='log'?'Added to the Decision Log':'Added as a '+gT(CIK[st]||'')}`}</div>`:ed?`<div class="gq-yn yn"><button type="button" class="gq-btn s" data-a="ci" data-key="${e(it.key)}" data-ans="n">No</button><button type="button" class="gq-btn s" data-a="ci" data-key="${e(it.key)}" data-ans="y">Yes</button></div>`:''}</div>`).join(''),CI.list.some(([,st])=>st==='row'))}

  // ---------- reserves, along the bottom: each opens on the right
  const slB=S=>`<span class="gq-sl" style="--n:${S.length}">${S.map(([d,m])=>{const L=maxDay()-m,mx=maxDay()*1.28;return `<span title="${e(dayName(d))} · ${e(hmS(L))}"><i><u class="${m<0?'o':''}" style="height:${Math.min(100,L/mx*100)}%"></u></i>${dayNum(d)}</span>`}).join('')}</span>`;
  const bkS=(C,bks)=>{const bw=x=>Math.max(1,impOf(C.o,x)||0);const wt=bks.reduce((a2,b)=>a2+bw(b[0]),0)||1;const p=k=>bks.filter(b=>b[1]===k).reduce((a2,b)=>a2+bw(b[0]),0)/wt*100;return {c:p('c'),ac:p('ac'),g:p('g'),L:bks.filter(b=>b[1]==='g').sort((a2,b)=>bw(b[0])-bw(a2[0])).map(b=>b[0])}};
  const bkBar=(B,h)=>`<span class="gq-rbr${h?' tall':''}" role="img" aria-label="${Math.round(B.c)}% has a Plan B">${B.c?`<i style="width:${B.c}%;background:#111"></i>`:''}${B.ac?`<i class="gq-acb" style="width:${B.ac}%"></i>`:''}${B.g?`<i class="gq-gapb" style="width:${B.g}%"></i>`:''}</span>`;
  const ctBar=(ct,h)=>{const t=Math.max(1,ct.left+ct.held+ct.floor);return `<span class="gq-rbr${h?' tall':''}">${ct.left?`<i style="width:${ct.left/t*100}%;background:#2c5e34"></i>`:''}${ct.held?`<i class="gq-ht" style="width:${ct.held/t*100}%"></i>`:''}${ct.floor?`<i style="flex:1;background:#111"></i>`:''}</span>`};
  const esBar=(M,h)=>{const ov=M.cap!=null?Math.max(0,M.est-M.cap):0;const t=Math.max(M.est,M.cap||0,1);return `<span class="gq-rbr${h?' tall':''}"><i style="width:${(M.est-ov)/t*100}%;background:#2c5e34"></i>${ov?`<i style="flex:1;min-width:4px;background:#b00012"></i>`:''}</span>`};
  function rsvHTML(C){const M=estCap(),ct=contOf(C),S=slackOf(C),bks=bksOf(C);const u=sq();const st=(u.p.d||[]);const top=st[st.length-1];const cur=top&&top.k==='rsv'&&!u.adding?top.id:'';const B=[];const add=(id,l,f,pic,x,red)=>B.push(`<button type="button" class="zrv${red?' r':''}${cur===id?' sel':''}" data-a="rsv" data-id="${id}" aria-pressed="${cur===id}"><span class="gq-r1"><span class="gq-lb">${l}</span><span class="gq-g${red?' rd':''}">${f}</span></span><span class="gq-rx">${pic}<span class="gq-x">${x}</span></span></button>`);
    if(M&&(M.est>0||M.cap!=null)){const ov=M.cap!=null?M.est-M.cap:0;add('cap','Estimate',sqMoney(M.est),esBar(M),M.cap==null?'No Cap Set':ov>0?`<b class="rd">${sqMoney(ov)} Over Cap</b>`:ov<0?`${sqMoney(-ov)} Under Cap`:'At the Cap')}
    if(ct&&ct.tot>0)add('cont','Free Contingency',money(ct.free),ctBar(ct),`Left After Risks <b>${sqMoney(ct.left)}</b>`);
    if(S.length){const over=S.filter(s=>s[1]<0);add('slack','Schedule Slack',over.length?(over.length>2?`${over.length} Days Over`:over.map(s=>dayName(s[0])).join(', ')+' Over'):'Every Day Fits',slB(S),'',over.length>0)}
    if(bks.length){const k=bkS(C,bks);add('bk','Backup Coverage',k.L.length?plural(k.L.length,'Gap'):'Covered',bkBar(k),`${Math.round(k.c)}% Has a Plan B`)}
    if(!B.length)return '';const all=!!u.rsAll;return `<div class="gq-rsv zrsv${all?'':' sh0'}" style="--n:${B.length}" aria-label="Reserves">${B.join('')}${B.length>2?`<button type="button" class="gq-mrs" data-a="mrs" aria-expanded="${all}">${all?'▾ Fewer':'▸ All Reserves'}</button>`:''}</div>`}
  function rsvPanel(C,s,id){const key=(L)=>`<div class="gq-key">${L.map(([c,t,v])=>`<i class="${c[0]==='#'?'':c}"${c[0]==='#'?` style="background:${c}"`:''}></i><b>${t}</b><span class="gq-g">${v}</span>`).join('')}</div>`;
    if(id==='cap'){const M=estCap();if(!M)return gHead(s,{t:'Estimate and Cap'})+gBody('r:cap',gBk());const fx=limEl(C.o,'lim:cap',/\bcap$/i);const ov=M.cap!=null?M.est-M.cap:0;const d=C.D.find(x=>x.id==='cap');
      return gHead(s,{t:'Estimate and Cap'})+gBody('r:cap',gBk()+esBar(M,1)+key([['#2c5e34','Estimate',sqMoney(M.est)],...(M.cap!=null?[['#fff',`Cap${fx&&fx.tier?' · '+gT(fx.tier):''}`,sqMoney(M.cap)],ov>0?['#b00012','Over',sqMoney(ov)]:['#fff','Under',sqMoney(-ov)]]:[])])+`<div class="gq-row">${d?`<button type="button" class="gq-btn" data-a="open" data-id="cap">Open the Decision</button>`:''}<button type="button" class="gq-btn" data-a="gotool" data-t="budget" data-p="Budget">Open Budget &amp; Books</button></div>`)}
    if(id==='cont'){const ct=contOf(C);if(!ct)return gHead(s,{t:'Free Contingency'})+gBody('r:cont',gBk());return gHead(s,{t:'Free Contingency',sub:money(ct.free)})+gBody('r:cont',gBk()+ctBar(ct,1)+key([['#2c5e34','Left After Risks',sqMoney(ct.left)],['gq-ht','Set Aside for Possible Risks',sqMoney(ct.held)],['#111','Floor for What Isn’t Spent Yet',sqMoney(ct.floor)],['gq-no','Free Contingency',money(ct.free)],['gq-no','Contingency in Total',sqMoney(ct.tot)]])+(ct.stale.length?`<div class="gq-nod zstale"><b>Floor May Be High</b>${ct.stale.map(e).join('<br>')}</div>`:'')+`<div class="gq-row"><button type="button" class="gq-btn" data-a="goexp">Open Expenses</button></div>`)}
    if(id==='slack'){const S=slackOf(C);const MX=maxDay();const mx=Math.max(MX+140,...S.map(([,m])=>MX-m+20));return gHead(s,{t:'Schedule Slack'})+gBody('r:slack',gBk()+S.map(([d,m])=>{const L=MX-m;return `<div class="gq-dl"><span><span class="gq-g">${e(dayName(d))}</span><br>${C.F.dIso(d)?e(dS(C.F.dIso(d))):''}</span><span class="gq-tr" title="${e(hmS(L))}"><i style="width:${Math.min(L,MX)/mx*100}%"></i>${m<0?`<i class="o" style="left:${MX/mx*100}%;width:${-m/mx*100}%"></i>`:''}<b style="left:${MX/mx*100}%"></b></span><b class="${m<0?'rd':''}">${m<0?hmS(-m)+' Over':hmS(m)+' Left'}</b></div>`}).join('')+`<div class="gq-dl gq-dlx"><span></span><span class="gq-lx"><span style="left:${MX/mx*100}%">${hmS(MX)}</span></span><span></span></div>`)}
    const bks=bksOf(C),k=bkS(C,bks);return gHead(s,{t:'Backup Coverage'})+gBody('r:bk',gBk()+bkBar(k,1)+key([['#111','Has a Plan B',Math.round(k.c)+'%'],['gq-acb','None, Accepted',Math.round(k.ac)+'%'],['gq-gapb','Gap',Math.round(k.g)+'%']])+k.L.map(x=>elRow(C,x.id)).join('')+`<div class="gq-row"><button type="button" class="gq-btn" data-a="gaps">See All Gaps</button></div>`)}

  function addForm(C){const A=adState();const w=ownerOf(C.o,{els:A.els,ow:A.ow});const t0=D0(today()).getTime();const days=[0,1,2,3,4,5,6,7,10,14].map(i=>[i,i===0?'Today':dLong(t0+i*864e5)]);const ppl=crew().map(c=>c.n).filter(n=>!isMe(n));const ok=T(A.t)&&A.o.some(v=>T(v));
    return `<div class="gq-adw" id="zaddf">${gHead('d',{t:'Add a Decision',cls:'gq-adh'})}${gBody('ad',`<div class="gq-frm"><label class="gq-f">The Call<input class="gq-in" type="text" data-a="adt" aria-label="The call" value="${e(A.t)}"></label><div class="gq-rw"><label class="gq-f">Decide By<select class="gq-in" data-a="adday" aria-label="Decide by day">${days.map(([i,n])=>`<option value="${i}"${A.di===i?' selected':''}>${e(n)}</option>`).join('')}</select></label><label class="gq-f">Time<select class="gq-in" data-a="adh" aria-label="Decide by time">${ADH.map(([h,n])=>`<option value="${h}"${A.h===h?' selected':''}>${n}</option>`).join('')}</select></label></div>
      ${C.o.el.length?`<div class="gq-f">What It Touches in the Brief<div class="gq-tgs els">${C.o.el.map(x=>`<label class="${A.els.includes(x.id)?'on':''}"><input type="checkbox" data-a="adel" value="${e(x.id)}"${A.els.includes(x.id)?' checked':''}>${e(x.n)}</label>`).join('')}</div></div>`:''}
      <div class="gq-f">Who Decides<div class="gq-who ownp">${AV(w.k,w.p)}<span class="zow">${e(ownT(w))}</span><select class="gq-in" data-a="adow" aria-label="Who decides"><option value="auto"${A.ow==='auto'?' selected':''}>From the Brief</option><option value="you"${A.ow==='you'?' selected':''}>${e(meN())} Decides</option>${ppl.map(p=>`<option value="joint|${e(p)}"${A.ow==='joint|'+p?' selected':''}>Check with ${e(p)}</option>`).join('')}${ppl.map(p=>`<option value="their|${e(p)}"${A.ow==='their|'+p?' selected':''}>${e(p)} Decides</option>`).join('')}</select></div></div>
      <div class="gq-f">Where It Hits<div class="gq-tgs lnp">${Object.entries(LANE).map(([k,[n]])=>`<label class="${A.l.includes(k)?'on':''}" style="border-left:7px solid var(--${k})"><input type="checkbox" data-a="adl" value="${k}"${A.l.includes(k)?' checked':''}>${gT(n)}</label>`).join('')}</div></div>
      <div class="gq-f">Options<div class="ops">${A.o.map((v,i)=>`<input class="gq-in" type="text" data-a="ado" data-i="${i}" placeholder="${'ABCD'[i]}" aria-label="Option ${'ABCD'[i]}" value="${e(v)}">`).join('')}</div><button type="button" class="gq-btn s gq-mt6" data-a="admore"${A.o.length>=4?' disabled':''}>+ Option</button></div></div>`)}<div class="gq-sft"><button type="button" class="gq-btn o" data-a="adgo"${ok?'':' disabled'}>Add to The Squeeze</button><button type="button" class="gq-btn" data-a="addx">Cancel</button></div></div>`}

  // ---------- the side panel (decisions, elements, status cells, reserves)
  const backLbl={d:'‹ The Squeeze',s:'‹ Status',l:'‹ Decision Log'};
  function panelHTML(C,s){const u=sq();let st=u.p[s];if(!st||!st.length)return '';st=u.p[s]=st.filter(it=>it.k==='dec'?!!sqD(it.id):it.k==='el'?!!elOf(C.o,it.id):true);if(!st.length){u.p[s]=null;return ''}
    const it=st[st.length-1];return it.k==='dec'?(st.length>1?gBk():'')+decPanel(C,s,sqD(it.id)):it.k==='el'?elRefPanel(C,s,elOf(C.o,it.id)):it.k==='rsv'?rsvPanel(C,s,it.id):cellPanel(C,s,it.id)}

  // ---------- Status: the readiness grid and its tabs
  const CHN={LOW:'Unlikely',MED:'Possible',HIGH:'Likely'};const HELD={HIGH:'Base in the budget as an Allow',MED:'High on the contingency log',LOW:'Watched · no money held'};
  function gridH(C){const g=gridOf(C),F=C.F,u=sq();const ms=g.gm==='ms';const sel=(u.p.s||[]).filter(z=>z.k==='cell').map(z=>z.id)[0]||'';if(!(g.cols.length&&(scKeys().length||C.o.el.length)))return '<p class="gq-prob zempty">Nothing to Show Yet</p>';
    const now=c=>!!(c.sd&&F.dIso(c.k)===F.td),slim=(c,i)=>!!(c.sd&&F.dIso(c.k)&&F.dIso(c.k)<F.td&&g.G.every(r=>r[i].s==='ready'||r[i].s==='na'));
    const W=g.cols.map((c,i)=>slim(c,i)?'minmax(0,.34fr)':'minmax(0,1fr)').join(' ');
    let h=`<div class="gq-ch gq-c0"></div>`+g.cols.map((c,i)=>{if(c.ms)return `<div class="gq-ch zms${c.done?' dn':''}"><b>${e(msN(c.n))}</b><br>${c.done?'✓ ':''}${e(dS(c.iso))}</div>`;const n=c.sd?dayNum(c.k):0;const iso=c.sd&&F.dIso(c.k);return `<div class="gq-ch${now(c)?' t':''}${slim(c,i)?' gq-slm':''}" title="${e(colName(C,c))}"><span class="gq-g">${c.sd?(slim(c,i)?'':'<span class="gq-dw1">Day </span>')+n:e(c.n)}</span>${iso?`<span class="gq-dd">${e(dWk(isoTs(iso,0)))}${slim(c,i)?'':`<span class="gq-dl1"> · ${e(new Date(isoTs(iso,0)).toLocaleDateString('en-US',{month:'short',day:'numeric'}))}</span>`}</span>${now(c)?' <span class="gq-tdy">Today</span>':''}`:''}</div>`}).join('');
    AREAS.forEach((n,r)=>{const all=g.G[r].every(c=>c.s==='ready'||c.s==='na');h+=`<div class="gq-ar" title="${e(n)}">${gico(ARPIC[n],21)}<span>${e(n)}</span>${all?'<span class="gq-arx">✓ Ready</span>':''}</div>`+g.G[r].map((c,i)=>{const col=g.cols[i];if(c.s==='na')return '<div class="gq-na zcell na"></div>';const d=c.d&&sqD(c.d);const t=c.s==='ready'?(c.t?gT(c.t):''):c.w?c.t:d?dT(d)[0]:gT(c.t||'Open');
        return `<button type="button" class="gq-c zcell ${c.s}${c.s==='ready'&&t?' w':''}${sel===c.id?' sel':''}${now(col)?' tdc':''}" data-a="cellt" data-id="${e(c.id)}" aria-label="${e(n)}, ${e(colName(C,col))}: ${e(c.s==='ready'?'Ready'+(t?', '+t:''):t)}" title="${e(t||'Ready')}"><span class="gq-md"><b>${e(c.ms?col.n:col.sd?dayName(col.k):col.n)}</b></span><span class="gq-mk1" aria-hidden="true">${c.s==='ready'?'✓':c.s==='block'?'✕':c.s==='risk'?'!':'○'}</span><span class="gq-tx s">${c.s==='ready'&&!t?'✓':e(t)}</span><span class="gq-arx">›</span></button>`}).join('')});
    return `<div class="gq-gw"><div class="gq-gr zrg${ms?' gq-ms':''}" data-n="${g.cols.length}" style="--cols:${W}">${h}</div></div>`}
  function statusHTML(C,ed){const u=sq();const F=C.F;const M=gmOf(C)==='ms';
    // risks (the budget's own, one home: Ranges & Risk)
    const RP=safe(()=>GroveScn.plans(),[])||[];
    const R=canMoney()&&BBready()?(safe(()=>GroveBBAn.risks(),[])||[]):[];const bed=ed&&rkCan();if(R.length)rkSoon();
    const heldNote=r=>{if(r.ch==='HIGH'){const base=r.calc!=null?r.calc:r.amt;return base>0?`${money(base)} · Budget &amp; Books`:'Base to Price First'}if(r.ch==='MED'){const k=rkRead(C.s,r);const v=k.hi!=null&&k.hi!==''?+k.hi:(r.calc!=null?r.calc:r.amt);return v>0?money(v):'High to Type First'}return ''};
    const rPic=n=>/rain|weather|storm|snow/i.test(n)?'umb':/sick|cast|actor|injur/i.test(n)?'face':/gear|camera|equip|card|drive/i.test(n)?'card':/light|power|generator/i.test(n)?'bolt':/sound|audio/i.test(n)?'box':/\b(van|car|travel|truck)/i.test(n)?'van':/place|location|permit/i.test(n)?'house':'cash';
    const risks=()=>`<table class="gq-tb zrisk"><thead><tr>${['Risk','Chance','Low','Base','High','Held','Mitigation'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${R.map(r=>{const k=rkRead(C.s,r);const inp=(f,v)=>`<input type="text" class="gq-in zrin" inputmode="decimal" data-a="rk" data-id="${e(r.id)}" data-f="${f}" value="${e(v??'')}" aria-label="${f==='lo'?'Low':'High'} · ${e(r.name)}"${bed?'':' disabled'}>`;const use=k.p&&RP.some(p=>p.id===k.p)&&r.ch==='HIGH';
      return `<tr${use?' class="zrk-use"':''}><td><span class="gq-rx1">${gico(rPic(r.name||''),24)}<button type="button" class="gq-g gq-rg" data-a="rkgo">${e(r.name?gT(r.name):'A Risk')}</button></span></td><td data-l="Chance"><select class="gq-in zchs${r.ch==='HIGH'?' l':''}" data-a="rkch" data-id="${e(r.id)}" aria-label="Chance · ${e(r.name)}"${bed?'':' disabled'}>${['LOW','MED','HIGH'].map(c=>`<option value="${c}"${c===(r.ch||'MED')?' selected':''}>${CHN[c]}</option>`).join('')}</select></td><td data-l="Low">${inp('lo',k.lo)}</td><td data-l="Base"><b>${r.calc!=null?money(r.calc):'None'}</b></td><td data-l="High">${inp('hi',k.hi)}</td><td data-l="Held" class="full1"><span class="gq-hl"><b>${gT(HELD[r.ch||'MED'].replace(' · ',', '))}</b><span class="zrkh">${heldNote(r)}</span></span></td><td data-l="Mitigation"><input type="text" class="gq-in w zrin" data-a="rk" data-id="${e(r.id)}" data-f="m" value="${e(k.m||'')}" aria-label="Mitigation · ${e(r.name)}"${bed?'':' disabled'}>${RP.length?`<select class="gq-in gq-mt6 zchs zrpl" data-a="rkpl" data-id="${e(r.id)}" aria-label="Ready plan · ${e(r.name)}"${bed?'':' disabled'}><option value="">No Ready Plan</option>${RP.map(p=>`<option value="${e(p.id)}"${k.p===p.id?' selected':''}>${e(p.name)}</option>`).join('')}</select>${use?`<button type="button" class="gq-btn s gq-mt6 zrpu" data-a="rkuse" data-id="${e(k.p)}" data-n="${e(r.name||'')}">Use the Plan</button>`:''}`:''}</td></tr>`}).join('')}</tbody></table>`;
    const rev=F.dk.filter(F.upcoming).map(d=>[d,safe(()=>GroveCall.sentImpact(d),null)]).filter(x=>x[1]&&x[1].sent&&x[1].changed);
    const loose=[];{const no=F.dk.filter(d=>F.upcoming(d)&&dayScs(d).length&&!safe(()=>((SEQ.days||{})[d]||{}).rows.some(r=>r.t==='SHOT'),false));if(no.length)loose.push(['Sequencer',`${no.map(dayName).join(', ')}: no shooting order`,'seq','Day Shooting Order']);
      const nb=needs().filter(n=>!n.cut&&!n.own&&(+n.st||1)<4).length;if(nb)loose.push(['Production & Set Needs',plural(nb,'item')+' with no owner','needs','']);
      const nt=F.dk.filter(d=>F.upcoming(d)&&dayScs(d).length&&!safe(()=>H().get('trv~'+d),null));if(nt.length&&nt.length<F.dk.filter(F.upcoming).length)loose.push(['Travel',`${nt.map(dayName).join(', ')}: not started`,'call','Travel']);
      const sw=(safe(()=>GroveSpecial.waiting(),[])||[]).length;if(sw)loose.push([isNYU()?'Production Book':'Safety',plural(sw,'suggestion')+' waiting','clear',isNYU()?'Production Book':'Safety']);
      const un=scKeys().filter(sc=>!scW(C.o,sc)).length;if(un&&scKeys().length)loose.push(['Producer’s Brief',plural(un,'scene')+' not weighted','hat','Producer’s Brief'])}
    const gaps=C.o.el.filter(gap).sort((a2,b2)=>(impOf(C.o,b2)||0)-(impOf(C.o,a2)||0));const LKS=locksOf(C.o);const lk=[['script','Script'],['loc','Locations'],['sched','Schedule']].filter(([k])=>LKS[k]).map(([k,n])=>`<span><b>${n} Lock</b> ${LKS[k]<=F.td?'✓ ':''}${e(dS(LKS[k]))}</span>`);
    const lim=isoD(new Date(C.now+14*864e5));const due=[];(safe(()=>GroveTL.items(),[])||[]).forEach(i=>{if(i&&i.d&&!i.done&&i.d>=F.td&&i.d<=lim&&i.id!=='x:shoot'&&!/^x:nd:ret/.test(i.id))due.push([i.d,T(i.name)])});(safe(()=>GroveNeeds.wrapFacts().out,[])||[]).forEach(n=>{if(n.ret&&n.ret>=F.td&&n.ret<=lim)due.push([n.ret,`Return ${n.n}${n.from?' to '+n.from:''}`])});due.sort((a2,b2)=>a2[0].localeCompare(b2[0]));
    const ls=(k,L)=>`<div class="gq-ls zbox">${L.join('')}</div>`;const row=x=>`<div class="zit">${x}</div>`;
    const TB={grid:['Readiness','',()=>`<div class="gq-gmr" id="zgm"><span class="gq-sw">${[['ms','Prep Milestones'],['days','Shoot Days']].map(([k,n])=>`<button type="button" class="${(M?'ms':'days')===k?'on':''}" data-a="gm" data-k="${k}">${n}</button>`).join('')}</span>${ed&&F.first&&F.first>F.td?`<label class="gq-gmd zgmd"><b>Shoot Days From</b><input class="gq-in" type="text" inputmode="numeric" data-a="gmd" value="${e(String(C.s.gmDays??7))}" aria-label="Days before Day 1"><b>Days Before Day 1</b></label>`:''}</div>${gridH(C)}`],
      risks:['Risks',R.length,risks],plans:['Ready Plans',RP.length,()=>safe(()=>GroveScn.readyHTML(),'')],
      rev:['Needs Review',rev.length,()=>ls('rev',rev.map(([d,x])=>row(`<span class="gq-g">${e(dayName(d))} Call Sheet Sent</span><span>${plural(x.changed,'change')} since</span><span class="gq-sp"></span><button type="button" class="gq-btn s" data-a="awcall" data-d="${e(d)}">Open</button>`)))],
      loose:['Loose Ends by Tool',loose.length,()=>ls('loose',loose.map(([t,x,tl,pg])=>row(`<span class="gq-g">${e(t)}</span><span>${e(x)}</span><span class="gq-sp"></span><button type="button" class="gq-btn s" data-a="gotool" data-t="${e(tl)}" data-p="${e(pg)}">Open</button>`)))],
      gaps:['Plan B Gaps',gaps.length,()=>ls('gaps',(lk.length?[row(lk.join(''))]:[]).concat(gaps.map(x=>{const im=impOf(C.o,x);return row(`${gtml(x.tier)}<span class="gq-g">${e(x.n)}</span><span>${impN(im)}</span>${essN(x)?`<span class="gq-tag i">${plural(essN(x),'Essential')}</span>`:''}<span class="gq-tag a">No Plan B</span><span class="gq-sp"></span><button type="button" class="gq-btn s" data-a="ref" data-id="${e(x.id)}">Reference</button>`)})))],
      due:['Coming Due',due.length,()=>ls('due',due.map(([d,n])=>row(`<span class="gq-d">${e(dS(d))}</span><span class="gq-g">${e(gT(n))}</span>`)))]};
    const PH=['risks','plans','rev','loose'],PR=['gaps','due'];const has=k=>k==='grid'||TB[k][1]>0;if(!u.st||!TB[u.st]||!has(u.st))u.st='grid';const cur=u.st;
    const tb=k=>has(k)?`<button type="button" role="tab" id="zt-${k}" data-a="stt" data-k="${k}" class="${cur===k?'on':''}" aria-selected="${cur===k}">${TB[k][0]}${TB[k][1]?` <b>${TB[k][1]}</b>`:''}</button>`:'';
    const gA=(M?'':tb('grid'))+PH.map(tb).join(''),gB=(M?tb('grid'):'')+PR.map(tb).join('');const A=gA?`<em class="zstage">Physical Production</em>${gA}`:'',B=gB?`<em class="zstage">Pre-Production</em>${gB}`:'';
    const side=panelHTML(C,'s');
    return `<div class="gq-stabs" role="tablist">${M?B+A:A+B}</div><div class="gq-sts${side?' mo po':''}"><div class="gq-stm" data-sc="stm:${cur}" id="zc-${cur}">${TB[cur][2]()}</div>${side?`<section class="gq-stg gq-sdk zpan" aria-label="Details">${side}</section>`:''}</div>`}
  // how much each cell can say: words when there is room, its mark when there isn't. Every column stays in view, panel open or not
  function gridFit(){const g=main.querySelector('.gq-gr');if(!g)return;g.classList.remove('t1','t2');if(isPh())return;const n=+g.dataset.n||1;const w=g.clientWidth;const c=(w-158)/n;if(c<82)g.classList.add('t1');if((w-128)/n<46)g.classList.add('t2')}

  // ---------- the page
  function squeezeHTML(){{const fp=fpOf();if(fp){const C=sqRun(true);if(fp.v==='resp')return `<div class="sqz gq zf"><div class="gq-doc">${rcvPage(C,fp.id)}</div></div>`;const d=sqD(fp.id);if(d){const u=sq();const po=!!(u.p.d&&u.p.d.length&&u.p.d[u.p.d.length-1].k!=='dec');return `<div class="sqz gq gq-fpw zf"><div class="gq-full${po?' mo':''}">${fpPage(C,d)}${po?`<section class="gq-stg gq-sdk zpan" aria-label="Details">${panelHTML(C,'d')}</section>`:''}</div></div>`}sq().fp=null}}
    const C=sqRun(true);const u=sq();const scr=u.tab==='s'?'s':'d';const ed=canEdit();const body=scr==='d'?sqDecideHTML(C,ed):inboxBox()+statusHTML(C,ed);// every risk's hold is in the count here too, not only once Status has been opened
    if(ed&&scr==='d'&&canMoney()&&BBready()&&(safe(()=>GroveBBAn.risks(),[])||[]).length)rkSoon();const mo=isPh()&&!!(u.p[scr]&&u.p[scr].length||scr==='d'&&u.adding);
    return `<div class="sqz gq gq-${scr}${mo?' mo':''}"><div class="gq-tp zhd"><h1>${fan('sqi')}<em>The Squeeze</em></h1><span class="gq-sub zsub">${e(dayLine(C))}</span><span class="gq-sp"></span>${awBtn()}${scr==='d'&&ed?`<button type="button" class="gq-btn" data-a="add" aria-expanded="${!!u.adding}">+ Add a Decision</button>`:''}<button type="button" class="gq-btn" data-a="prsq">Print</button><span class="gq-sw ztabs"><button type="button" class="${scr==='d'?'on':''}" data-a="tab" data-k="d">Decide</button><button type="button" class="${scr==='s'?'on':''}" data-a="tab" data-k="s">Status</button></span></div><div class="gq-pg">${body}</div>${scr==='d'?rsvHTML(C):''}</div>`}
  // ---------- full page: the same decision with room, and the Shared View beside its options
  function fuseH(d){return gFig(d)}
  function fpHead(C,d,ed,v){const w=d.own;const [t1,t2]=dT(d);const fp=sq().fp||{};const back=fp.from==='l'?'‹ Decision Log':fp.from==='n'?'‹ '+AWP:'‹ The Squeeze';const fix=(d.id==='days'||/^len:/.test(d.id))?limEl(C.o,'lim:days',/^\d+\s+shoot days?$/i):null;
    return `<div class="gq-sh gq-shf zf-dh"><button type="button" class="gq-fbk zf-back" data-a="fpback">${back}</button><div class="gq-hd1"><h2 class="zfh1">${e(t1)}</h2>${t2?`<div class="gq-sb">${e(t2)}</div>`:''}<div class="gq-tags">${gTags(C,d)}${fix&&fix.tier==='Fixed'?`<span class="gq-tag k gq-fxd zf-fixd">${e(gT(fix.n))} · Fixed</span>`:''}</div></div><div class="gq-snd0">${w.k!=='you'?`<span class="gq-sw"><button type="button" class="${v!=='shared'?'on':''}" data-a="fpv" data-v="page">Options</button><button type="button" class="${v==='shared'?'on':''}" data-a="fpv" data-v="shared">Shared View</button></span>`:''}</div>${gFig(d)}${gBar(d)}</div>`}
  function fpPage(C,d){const ed=canEdit();const fp=sq().fp||{};const v=fp.v==='shared'&&d.own.k!=='you'?'shared':'page';const x=optOf(d,selOf(d));const u=sq();
    const now=d.goal&&d.goal.k==='min'&&d.goal.day?dayBar(C,d.goal.day,C.F.E):'';const cov=needCov(d);
    const body=v==='shared'?svPage(C,d):`${now?`${gH(dayName(d.goal.day)+' Now')}<div class="big zf-days">${now}</div><div class="gq-gap"></div>`:d.id==='days'?dayBars(C,d,x):''}${cov?`<div class="gq-two zf-mon"><div>${coverBlock(C,d,ed)}</div><div class="gq-tw2">${optsH(C,d,ed,1)}</div></div>`:optsH(C,d,ed,1)}${d.note?`<p class="gq-nt"><b>${e(d.note)}</b></p>`:''}${exB(d)}${recB(d)}${d.stuck?stuckBlock(C,d,ed):''}${fixB(C,d,ed)}`;
    return `<section class="gq-stg gq-fst" aria-label="Decision">${fpHead(C,d,ed,v)}${gBody('full:'+d.id+':'+v,`${leftH(d.id)}${dsBanner(C,d,ed)}${u.psz===d.id&&ed&&!d.dec?snzForm(d,'p'):''}<div class="gq-snd zf-acts"><span class="gq-wn">${AV(d.own.k,d.own.p)}${e(ownT(d.own))}</span><span class="gq-sp"></span><button type="button" class="gq-btn" data-a="godb" data-id="${e(d.id)}">Decision Brief</button></div>${sendHTML(C,d,v==='shared'?'s':'p')}${protB(C,d)}${lanesB(d)}${lvStrip(C,d,x)}${noB(d)}${ciqB(d)}${body}${d.kids&&d.kids.length?'<div class="gq-gap"></div>'+kidsB(d):''}`)}${gFoot(C,d,ed)}</section>`}
  // the shared view: their side outlined with their name, the producer's solid black, the option letters between
  function svPage(C,d){const ed=canEdit();const w=d.own;const p=posOf(C,d);const dn=d.dec;const S=selOf(d);const dis=dn||!ed?' disabled':'';const O=d.opts.filter(x=>!x.gone);const R=respOf(d.id);const nm=first(w.p);const role=(memberFor(w.p)||{}).r||(T(w.p)===T(dirFull())?'Director':'');
    const rows=O.map(x=>{const ln=laneOf(d,x);const sum=[moneyTxt(d,x)].concat(...['sch','ppl'].map(l=>ln[l].slice(0,1).map(it=>it.c||it.w))).filter(Boolean).join(' · ');const their=p.v===x.L;
      return `<div class="gq-svr row"><div class="gq-s ls${their?' on pick':''}"><button type="button" class="zf-svb" data-a="svl" data-id="${e(d.id)}" data-l="${x.L}"${dis} aria-pressed="${their}"><span class="gq-g">${e(oT(d,x))}</span></button>${their?`${p.n?`<span class="gq-q2 q2">“${e(p.n)}”</span>`:''}<b>${e(nm)}’s Pick</b>`:''}</div><div class="gq-lt op">${x.L}</div><button type="button" class="gq-s gq-sr rs${x.L===S?' on rpick':''}" data-a="opt" data-id="${e(d.id)}" data-l="${x.L}"${dis} aria-pressed="${x.L===S}"><span class="gq-g">${e(oT(d,x))}</span>${sum?`<span>${e(sum)}</span>`:''}${x.L===S?`<b>${dn?'Decided':e(hatN())+'’s Call'}</b>`:''}</button></div>`}).join('');
    const cs=callState(C,d);const st=dn?`Decided · ${dn.L} · Both Positions Logged`:!p.v?`Waiting on ${nm}’s ${w.k==='their'?'Call':'View'}`:p.v===S?`Same as ${nm}, No Reason Needed`:d.creative&&w.k==='joint'?`Overriding ${nm}’s Creative Call, Reason Required`:w.k==='their'?`It’s ${nm}’s Call: Pick ${p.v}`:`Different from ${nm}’s View`;
    return `${R?`<div class="gq-dcd zf-resp"><b>${e(R.resp.by||nm)} answered through the Decision Brief · ${R.resp.L==='x'?'Something Else'+(R.resp.own?': '+e(R.resp.own):''):e(R.resp.L+' · '+(R.resp.t||''))}${R.resp.cost?' · “'+e(R.resp.cost)+'”':''}</b><span>${e(dLong(R.resp.at))} · ${e(clk(R.resp.at))}</span></div>`:''}
      <div class="gq-sv zf-sv"><div class="gq-svl hd l"><h3>${e(w.p)}</h3>${role?`<span class="nm">${e(role)}</span>`:''}<label class="ent"><input type="checkbox" class="gq-ck" data-a="pose" data-id="${e(d.id)}"${p.ent?' checked':''}${dis}>Entered by ${e(hatN())} After Talking</label>${p.v&&p.at?`<span class="dt">${e(dLong(p.at))} · ${e(clk(p.at))}</span>`:''}${p.v?`<input class="gq-in" type="text" data-a="posn" data-id="${e(d.id)}" value="${e(dft('posn',d.id,p.n))}" placeholder="In ${e(nm)}’s Words" aria-label="${e(nm)}’s reason"${dis}>`:''}</div><div class="gq-lt mid"></div><div class="gq-svk hd r"><h3>${e(hatN())}</h3><span>Producer · Money, Schedule, People</span></div>${rows}</div>
      <div class="gq-svb2 zf-svb2">${d.creative&&w.k==='joint'?'<span class="gq-tag l">Creative Call</span>':''}<span class="gq-prob${cs.wait&&!dn?' zf-stw':''}">${e(st)}</span></div>${recB(d)}${fixB(C,d,ed)}`}

  // ---------- actions (one listener on the page: a redraw never leaves a control dead)
  function openPanel(s,item,fresh){const u=sq();const cur=u.p[s];const same=cur&&cur.length&&cur[cur.length-1].k===item.k&&cur[cur.length-1].id===item.id;const keepD=s==='d'&&!isPh()&&!fpOf();
    if(s==='d'){u.adding=false;SQT.ad=null}
    if(fresh&&same&&cur.length===1&&!keepD)u.p[s]=null;else if(fresh){if(!(keepD&&same&&cur.length===1)){u.p[s]=[item];if(!same)u.ptab[s]='decide'}}else{if(same)return render();u.p[s]=[...(cur||[]),item]}u.psz=null;render()}
  function logPush(z,C,d,ch,why,extra){const w=d.own;z.log=z.log||[];z.log.unshift(Object.assign({id:nid(),at:Date.now(),t:d.t,ch,own:w.k,who:w.k==='you'?[meN()]:[meN(),w.p],src:w.k==='you'?'You decide':(w.k==='joint'?'Check with ':'Their call · ')+w.p+(w.from&&elOf(C.o,w.from)?' · from '+elOf(C.o,w.from).n:''),why:why||'',rel:{el:d.els.map(id=>elOf(C.o,id)).filter(Boolean).map(x=>[x.id,x.n,x.tier||'',impOf(C.o,x)||0]),sc:(d.prot.sc||[]).map(n=>[n,scW(C.o,n)])},did:d.id},extra||{}));z.log=z.log.slice(0,600)}
  // what a decision writes back to the Brief: a change agreed inside a decision is added to its scene · a requirement
  // changed for good · a Preferred trait loosened · an override recorded on the element (the requirement stays as written)
  function decideBrief(C,d,x,cs){const now=Date.now();const w=[],nt=[];
    if(cs.ovE)cs.miss.forEach(f=>w.push(o=>{const y=elOf(o,f.el);if(!y)return;y.ovr=(y.ovr||[]).concat([{rq:f.n,rid:f.rid,why:T(cs.r),opt:x.t,on:f.on||'',did:d.id,at:now}]).slice(-20);nt.push({t:'ovr',el:y.id});logIt(o,`${y.n} · chosen with an override · ${f.n}`,T(cs.r))}));
    if(x.kind==='desc'&&x.el)w.push(o=>{const y=elOf(o,x.el);const g=y&&rqRows(y).find(z=>z.ids.includes(x.rid));const r=g&&g.lead;if(r&&g.lv==='E'){g.M.forEach(z=>z.lv='P');nt.push({t:'lv',el:y.id,r:g.M.map(z=>z.id),a:'E',b:'P'});logIt(o,`${y.n} · “${r.n}” Essential → Preferred`,'Decided in The Squeeze')}});
    if(x.widen)w.push(o=>{const y=elOf(o,x.widen);if(!y)return;(y.req||[]).forEach(r=>{if(r.lv==='P'){r.lv='O';nt.push({t:'lv',el:y.id,r:[r.id],a:'P',b:'O'});logIt(o,`${y.n} · “${r.n}” Preferred → Open`,'The search widened in The Squeeze')}})});
    if((x.kind==='asked'||x.kind==='fbk')&&x.rx&&!Array.isArray(x.rx)&&x.kk)w.push(o=>{const sc=x.rx.sc;const SW=o.sw[sc]=o.sw[sc]||{};const ml={};(x.mlL||[]).forEach((m,i)=>{if(m.v!=null)ml[i]=m.v});{const c={id:nid(),k:x.kk,det:x.det||'',blk:clone(x.rx.blk||[]),ml,src:'decision',at:now};(SW.ch=SW.ch||[]).push(c);nt.push({t:'ch',sc,id:c.id,j:chKey(c)})}logIt(o,`Sc ${sc} · agreed ${kindOf(x.kk).n}`,'Agreed inside a decision')});
    if(w.length)mut(o=>{w.forEach(f=>f(o))},1);return nt}
  const scrolls=()=>[...main.querySelectorAll('[data-sc]')].filter(x=>x.scrollTop).map(x=>[x.dataset.sc,x.scrollTop]).concat([['',main.scrollTop]]);
  const toTop=L=>{const put=()=>{main.scrollTop=0;(L||[]).forEach(([k,t])=>{const x=k?main.querySelector(`[data-sc="${CSS.escape(k)}"]`):main;if(x)x.scrollTop=t})};put();setTimeout(put,0)};
  const SQA={
    rkgo(){GroveShell.tool('budget','Budget');setTimeout(()=>safe(()=>{GroveBBAn.page('Ranges & Risk');GroveBB.tab('Analysis')}),60)},
    build(el){const sc=el.dataset.sc;const u=ui();u.tab='sc';u.scOpen=sc&&SCN()[sc]?sc:null;page='Producer’s Brief';if(u.scOpen)GroveHat.ownNew();else render()},
    clok(el){const id=el.dataset.id,k=el.dataset.k,ts=+el.dataset.ts;smut(z=>{z.cl=Object.assign({},z.cl);z.cl[id]=Object.assign({},z.cl[id],{[k]:{ok:ts}})})},
    clx(el){const id=el.dataset.id,k=el.dataset.k;smut(z=>{z.cl=Object.assign({},z.cl);z.cl[id]=Object.assign({},z.cl[id]);delete z.cl[id][k]})},
    tab(el){const u=sq();if(u.tab!==el.dataset.k)main.scrollTop=0;u.tab=el.dataset.k==='s'?'s':'d';render()},
    stt(el){const u=sq();{const t=main.querySelector('.gq-stabs');const y=t?t.getBoundingClientRect().top-main.getBoundingClientRect().top-8:0;if(y<0)main.scrollTop+=y}u.st=el.dataset.k;if(u.p.s&&u.st!=='grid'&&u.p.s[0]&&u.p.s[0].k==='cell')u.p.s=null;render()},
    rsv(el){const u=sq();const cur=u.p.d||[];const top=cur[cur.length-1];u.adding=false;SQT.ad=null;if(top&&top.k==='rsv'&&top.id===el.dataset.id){cur.pop();u.p.d=cur.length?cur:null}else u.p.d=[...cur.filter(z=>z.k==='dec').slice(0,1),{k:'rsv',id:el.dataset.id}];u.psz=null;render()},
    mrs(){const u=sq();u.rsAll=u.rsAll?0:1;render()},
    nx(el){const C=sqRun();const u=sq();const L=wallL(C).map(d=>d.id);if(!L.length)return;const at=u.p.d&&u.p.d[0]&&u.p.d[0].id;const i=L.indexOf(at);const n=L[(i+ +el.dataset.n+L.length)%L.length];u.p.d=[{k:'dec',id:n}];u.ptab.d='decide';u.psz=null;render();const c=main.querySelector(`.zdc[data-id="${CSS.escape(n)}"]`);if(c&&!isPh())c.scrollIntoView({block:'nearest'})},
    col(el,ev){ev.preventDefault();const u=sq();u.col[el.dataset.k]=el.dataset.o==='1'?0:1;render()},
    add(){const u=sq();u.adding=!u.adding;u.psz=null;if(!u.adding)SQT.ad=null;render();if(u.adding)setTimeout(()=>{const i=main.querySelector('#zaddf input[data-a="adt"]');if(i)i.focus()},0)},
    addx(){sq().adding=false;SQT.ad=null;render()},
    admore(){const A=adState();if(A.o.length<4)A.o.push('');render()},
    adgo(){const A=adState();if(!T(A.t)||!A.o.some(v=>T(v)))return;const t0=D0(today()).getTime();const by=Math.max(Date.now()+36e5,t0+A.di*864e5+A.h*36e5);smut(z=>{z.own=(z.own||[]).concat([{id:'u'+nid(),t:T(A.t),by,els:A.els.slice(),ow:A.ow,lanes:A.l.slice(),opts:A.o.map(T).filter(Boolean),at:Date.now()}])},1);{const u=sq();const L=srec().own||[];u.adding=false;SQT.ad=null;SQC=null;const n=L[L.length-1];if(n&&!isPh()&&sqD(n.id))u.p.d=[{k:'dec',id:n.id}];render()}},
    open(el,ev){const s=scrKey();if(s==='s'){SQA.dec(el);return}openPanel(s,{k:'dec',id:el.dataset.id},true)},
    more(el){const s=scrKey();const u=sq();u.p[s]=[{k:'dec',id:el.dataset.id}];u.ptab[s]='ref';render()},
    ref(el){const s=scrKey();const u=sq();const inP=!!el.closest('.zpan');if(!inP&&u.p[s]&&u.p[s].length){const top=u.p[s][u.p[s].length-1];if(top.k==='el'&&top.id===el.dataset.id){u.p[s].pop();if(!u.p[s].length)u.p[s]=null;return render()}if(s==='d'&&!isPh())u.p[s]=u.p[s].filter(z=>z.k==='dec').slice(0,1)}openPanel(s,{k:'el',id:el.dataset.id},!inP&&!(s==='d'&&!isPh()))},
    /* HB77 (Dec 28): a cell opens its decision in one click, on Decide */
    dec(el){const u=sq();if(u.tab!=='d')main.scrollTop=0;page='The Squeeze';u.tab='d';u.fp=null;u.adding=false;u.p.d=[{k:'dec',id:el.dataset.id}];u.ptab.d='decide';u.psz=null;render();const c=main.querySelector(`.zdc[data-id="${CSS.escape(el.dataset.id)}"]`);if(c&&!isPh())c.scrollIntoView({block:'nearest'})},
    cell(el){const u=sq();{if(page!=='The Squeeze')page='The Squeeze';if(u.tab!=='s')main.scrollTop=0;u.fp=null;u.tab='s';u.st='grid';u.p.s=[{k:'cell',id:el.dataset.id}];render()}},
    cellt(el){openPanel('s',{k:'cell',id:el.dataset.id},true)},
    gaps(){const u=sq();main.scrollTop=0;u.p.d=(u.p.d||[]).filter(z=>z.k==='dec').slice(0,1);if(!u.p.d.length)u.p.d=null;u.tab='s';u.st='gaps';u.p.s=null;render()},
    sz(el){const u=sq();u.sz=u.sz===el.dataset.id?null:el.dataset.id;render()},
    psz(el){const u=sq();u.psz=u.psz===el.dataset.id?null:el.dataset.id;render()},
    snzx(){const u=sq();u.sz=null;u.psz=null;render()},
    snzgo(el){const id=el.dataset.id;const st=SQT.snz[id]||{};const d=sqD(id);if(!d||st.w==null||!T(st.r))return;const w=wakes(d)[st.w];if(!w||w[3])return;const C=sqRun();smut(z=>{z.snz[id]={until:w[2],r:T(st.r),at:Date.now()};logPush(z,C,d,'Snoozed until '+w[1],T(st.r),{snz:1})},1);delete SQT.snz[id];const u=sq();u.sz=null;u.psz=null;['d','s','l'].forEach(s=>{const p=u.p[s];if(p&&p[0]&&p[0].id===id)u.p[s]=null});render()},
    wake(el){smut(z=>{delete z.snz[el.dataset.id]})},
    qall(el){const u=sq();u.qa=Object.assign({},u.qa);u.qa[el.dataset.k]=u.qa[el.dataset.k]?0:1;render()},
    doall(el){const C=sqRun();const L=C.Q.filter(q=>qBand(q)===el.dataset.b);L.forEach(q=>{SQT.qj[q.id]=1});smut(z=>{L.forEach(q=>{if(q.own&&!q.done)z.qf[q.id]=Object.assign({},z.qf[q.id],{d:Date.now()})})})},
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
    toscn(el){const d=sqD(el.dataset.id);const x=d&&optOf(d,el.dataset.l);if(scnOk(x))GroveScn.fromOption(d.t,boardMv(x))},
    // the decision's own moves and lines, in Scenarios, where Apply writes them
    apl(el){const C=sqRun(true);const d=sqD(el.dataset.id);const z=d&&d.dec;if(!z||!sLeft(z)||!canEdit()||!window.GroveScn)return;if(z.na.s&&canMoney()&&!BBready()){toast('Budget & Books is still loading');return}
      const M=(z.mv?safe(()=>JSON.parse(z.mv),[]):[]).concat(phap(d.id).ln||coverMv(C,d,optOf(d,z.L)).ln);if(!M.length&&!canMoney()){toast('Applying this needs edit access to Budget & Books');return}
      if(!M.length||!GroveScn.fromOption(d.t,M,d.id)){smut(q=>{const y=q.dec[d.id];if(!y||!y.na)return false;y.na=Object.assign({},y.na,{e:1})});toast('Those lines aren’t in the budget any more')}},
    mdn(el){const C=sqRun(true);const d=sqD(el.dataset.id);if(!d||!d.dec||!todoZ(d.dec)||!canEdit())return;smut(z=>{const y=z.dec[d.id];if(!y)return false;z.dec[d.id]=Object.assign({},y,{dn:{at:Date.now(),by:meN()}});logPush(z,C,d,'Marked as Done','')})},
    lfx(el){const u=sq();if(u.left)delete u.left[el.dataset.id];render()},
    gotool(el){if(el.dataset.t==='exp')return SQA.goexp();if(el.dataset.it&&window.GrovePB)return GrovePB.goItem(el.dataset.it);GroveShell.tool(el.dataset.t,el.dataset.p)},
    pclose(){const u=sq();u.p[scrKey()]=null;u.psz=null;render()},
    pback(){const u=sq();const s=scrKey();if(u.p[s]){u.p[s].pop();if(!u.p[s].length)u.p[s]=null}render()},
    pt(el){sq().ptab[scrKey()]=el.dataset.k;render()},
    opt(el){const u=sq();u.sel[el.dataset.id]=el.dataset.l;pinK(el.dataset.id,'sel',el.dataset.l);u.cv[el.dataset.id]=null;render()},
    mlk(el){const id=el.dataset.id,k=el.dataset.k,j=+el.dataset.j;smut(z=>{z.ml=Object.assign({},z.ml);const M=z.ml[id]=Object.assign({},z.ml[id]);const m=M[k]=Object.assign({},M[k]);if(m[j]===1)m[j]=0;else if(m[j]===0)delete m[j];else m[j]=1})},
    cvb(el){sq().cv[el.dataset.id]=el.dataset.l;pinK(el.dataset.id,'cv',el.dataset.l);render()},
    go(el){const C=sqRun(true);const d=sqD(el.dataset.id);if(!d||d.dec)return;const cs=callState(C,d);if(cs.wait)return;const L=selOf(d),x=optOf(d,L),w=d.own,p=posOf(C,d);const ov=cs.ov;
      const why=cs.ovE?`Override · chosen without ${cs.miss.map(f=>'“'+f.n+'”').join(', ')}: ${T(cs.r)}`:ov?'Override: '+T(cs.r):w.k!=='you'&&p.v===L?first(w.p)+'’s pick, followed.':x.kind==='agreed'?'Agreed ahead.':d.rec?(d.rec===L?'The recommended option.':'Not the recommended option ('+d.rec+').'):'';
      const cr=carry(C,d,x),nt=decideBrief(C,d,x,cs)||[];if(x.redo)setTimeout(()=>GroveHat.goEl(x.redo),0);
      phapPut(d.id,cr&&(cr.ln.length||cr.c)?Object.assign({},cr.ln.length?{ln:cr.ln}:{},cr.c?{c:cr.c}:{}):null);{const u=sq();if(u.left)delete u.left[d.id]}
      smut(z=>{z.dec[d.id]=Object.assign({L,t:x.t,q:d.t,at:Date.now(),k:x.key,na:cr?cr.na:{}},cr&&cr.mv.length?{mv:JSON.stringify(cr.mv)}:{},nt.length?{nt:JSON.stringify(nt)}:{});logPush(z,C,d,L+' · '+x.t,[why,x.ethAsk&&x.askWho?`${x.askWho} agrees, entered by ${meN()} after talking.`:''].filter(Boolean).join(' '),{ov:ov?1:0,miss:cs.ovE?cs.miss.map(f=>f.n):null,ent:w.k!=='you'&&p.v&&p.ent?meN():'',pos:w.k!=='you'?[[w.p,(p.v||'—')+(p.n?' · “'+p.n+'”':'')],[meN(),L]]:null})})},
    // HB46: the requirement is reworded or dropped where it lives
    // Reopen takes back what the decision wrote in the Brief and what was applied from it, where nobody has changed it since
    reo(el){const C=sqRun(true);const id=el.dataset.id;const z=C.s.dec[id];if(!z||!canEdit())return;const d=sqD(id)||{id,t:z.q||'',els:[],own:{k:'you'},prot:{sc:[]}};let left=[];
      if(z.ap){const no=GroveScn.cantBack(z.ap);if(no){toast(no);return}left=GroveScn.takeBack(safe(()=>JSON.parse(z.ap.u),null),phap(id).u)}
      left=left.concat(notesBack(notesOf(rec(),id,z),id,z));if(z.na)phapPut(id,null);if(window.GroveScn)GroveScn.unlink(id);
      {const u=sq();u.left=Object.assign({},u.left);if(left.length)u.left[id]={t:sqD(id)?'':dT(d)[0],l:left};else delete u.left[id]}
      smut(q=>{delete q.dec[id];logPush(q,C,d,'Reopened','',left.length?{left}:{})});if(z.ap)GroveScn.settle()},
    full(el){const u=sq();u.full[el.dataset.id]=!u.full[el.dataset.id];render()},
    brief(el){GroveHat.goEl(el.dataset.id)},
    file(el){GroveHat.fileOpen(el.dataset.id)},
    gm(el){const u=sq();if(u.p.s&&u.p.s[0]&&u.p.s[0].k==='cell')u.p.s=null;smut(z=>{z.gm=el.dataset.k==='ms'?'ms':'days'})},
    lf(el){sq().lf=el.dataset.k;render()},
    lrow(el){const u=sq();u.lop[el.dataset.id]=u.lop[el.dataset.id]?0:1;render()},
    // part 3
    fp(el){const u=sq();const s=scrKey();if(!u.fp)u.fpS=scrolls();main.scrollTop=0;u.fp={id:el.dataset.id,v:'page',from:page===AWP?'n':s==='l'?'l':'d'};u.p[s]=null;u.p.d=null;u.psz=null;u.adding=false;page='The Squeeze';render();toTop()},
    fpback(){const u=sq();const f=u.fp&&u.fp.from;if(!isPh()&&f==='d'&&u.fp&&u.fp.v!=='resp')u.p.d=[{k:'dec',id:u.fp.id}];else u.p.d=null;u.fp=null;u.again=0;u.sndo=null;if(f==='l')page='Decision Log';if(f==='n')page=AWP;const bk=u.fpS;u.fpS=null;main.scrollTop=0;render();toTop(f==='d'?bk:null)},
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
    qfsel(el){const id=el.dataset.id;const v=el.value;smut(z=>{z.qf[id]=Object.assign({},z.qf[id],{o:v})})},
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
    adl(el){adState().l=[...main.querySelectorAll('#zaddf .lnp input:checked')].map(x=>x.value);render()},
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
    rsn(el){SQT.tx['rsn:'+el.dataset.id]=el.value;const C=sqRun();const d=sqD(el.dataset.id);const b=main.querySelector(`[data-a="go"][data-id="${CSS.escape(el.dataset.id)}"]`);if(!d||!b)return;const x=optOf(d,selOf(d));const ok=T(el.value)&&covT(C,d)>=needCov(d)&&(!x.askWho||askDone(C,d,x));b.disabled=!ok;b.textContent=ok?goLbl(d,selOf(d)):waitT(!T(el.value)?(ovNeed(x).length?'Give your reason to override':'Give a reason to override'):x.askWho&&!askDone(C,d,x)?`Ask ${first(x.askWho)} first`:callState(C,d).wait||'');b.classList.toggle('w8',!ok);b.classList.toggle('o',ok)},
    sndn(el){SQT.tx['sndn:'+el.dataset.id]=el.value},
    dbown(el){SQT.tx['dbown:'+el.dataset.id]=el.value;const b=main.querySelector('#zfDbPage .zp-rec b');if(b)b.textContent=T(el.value)||'Something else'},
    dbwhy(el){SQT.tx['dbwhy:'+el.dataset.id]=el.value;const pg=main.querySelector('#zfDbPage .zp-rec');if(!pg)return;let p=pg.querySelector('p');if(!p){p=document.createElement('p');pg.insertBefore(p,pg.querySelector('span'))}p.textContent=el.value},
    rspo(el){SQT.tx['rspo:'+el.dataset.id]=el.value},rspc(el){SQT.tx['rspc:'+el.dataset.id]=el.value},rspn(el){SQT.tx['rspn:'+el.dataset.id]=el.value},
    lq(el){sq().lq=el.value;clearTimeout(SQI._t);SQI._t=setTimeout(()=>{if(ON()&&page==='Decision Log')render()},180)}};
  function sqListen(){if(sqListen.on||typeof main==='undefined'||!main)return;sqListen.on=1;
    // the first decision stays the one open until something on the page is touched
    for(const t of ['pointerdown','keydown','click'])main.addEventListener(t,()=>{const u=sq();if(u.auto)u.auto=0},true);
    {let rz=0,ph0=isPh();window.addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(!ON())return;if(ph0!==isPh()){ph0=isPh();if(ph0)sq().p.d=null;render()}else gridFit()},120)})}
    main.addEventListener('click',ev=>{if(!ON()||!main.querySelector('.sqz'))return;const el=ev.target.closest('[data-a]');if(!el||!main.contains(el))return;const a=el.dataset.a;if(!SQA[a])return;
      if(el.matches('.zopt,.zdc')&&ev.target.closest('input,select,label'))return;if(el.disabled)return;SQA[a](el,ev)});
    main.addEventListener('change',ev=>{if(!ON()||!main.querySelector('.sqz'))return;const el=ev.target.closest('[data-a]');if(el&&SQC_[el.dataset.a])SQC_[el.dataset.a](el,ev)});
    main.addEventListener('input',ev=>{if(!ON()||!main.querySelector('.sqz'))return;const el=ev.target.closest('[data-a]');if(el&&SQI[el.dataset.a])SQI[el.dataset.a](el,ev)});
    main.addEventListener('keydown',ev=>{if(!ON()||!main.querySelector('.sqz')||ev.metaKey||ev.ctrlKey||ev.altKey)return;const t=ev.target;
      if((ev.key==='Enter'||ev.key===' ')&&t.matches('.zdc,.zsnzi[data-a],.zopt')){ev.preventDefault();t.click();return}
      // the arrows go from card to card, option to option and cell to cell
      const go=(L,n,cl)=>{const i=L.indexOf(t);const x=L[i+n];if(!x)return;ev.preventDefault();const id=x.dataset.id,l=x.dataset.l;if(cl)x.click();const y=cl?[...main.querySelectorAll(l?'.zopt':'.zdc')].find(z=>z.dataset.id===id&&(!l||z.dataset.l===l)):x;if(y){y.focus({preventScroll:true});y.scrollIntoView({block:'nearest'})}};
      if(t.matches('.zdc')&&/^Arrow(Up|Down)$/.test(ev.key))return go([...main.querySelectorAll('.zdc')],ev.key==='ArrowUp'?-1:1,!isPh());
      if(t.matches('.zopt')&&/^Arrow(Left|Right)$/.test(ev.key))return go([...main.querySelectorAll('.zopt[data-a]')],ev.key==='ArrowLeft'?-1:1,1);
      if(t.matches('button.zcell')&&/^Arrow/.test(ev.key)){const [,r,c]=t.dataset.id.split(':');const cs=[...main.querySelectorAll('button.zcell')].map(z=>[z,z.dataset.id.split(':')]);const ord=gridOf(sqRun()).cols.map(z=>z.k);const at=ord.indexOf(c);const v=/Up|Down/.test(ev.key),n=/Up|Left/.test(ev.key)?-1:1;
        const L=cs.filter(([z,k])=>v?k[2]===c:k[1]===r).map(([z,k])=>[z,(v?+k[1]-+r:ord.indexOf(k[2])-at)*n]).filter(q=>q[1]>0).sort((p,q)=>p[1]-q[1]);if(L.length){ev.preventDefault();L[0][0].focus({preventScroll:true});L[0][0].scrollIntoView({block:'nearest',inline:'nearest'})}return}
      if(ev.key==='Escape'){const u=sq();const s=scrKey();if(t.matches('input,textarea,select'))return;const p=u.p[s];if(u.psz){u.psz=null;render();return}if(s==='d'&&u.adding){u.adding=false;SQT.ad=null;render();return}
        if(p&&p.length>1){p.pop();render()}else if(p&&(s!=='d'||isPh()||p[0].k!=='dec')){u.p[s]=null;render()}else if(fpOf()&&s==='d')SQA.fpback()}})}

  // ---------- the header button (open count, marks itself when a change makes a new item) and the side nav
  let SQK=null,SQM=null,SQPREV=null;
  // P17 (Dec 21): the header counts every open decision, Later ones too, the same as Decide and The Squeeze Report
  function sqCount(){const C=sqRun();return sqWait(C).length}
  function sqBadge(){if(typeof PROD==='undefined'||!PROD||!H())return;if(!safe(()=>H().canSee('hat'),false))return;let n=0,ids=[];try{const C=sqRun();const O=sqWait(C);n=O.length;ids=O.map(d=>d.id)}catch(x){return}
    const inHat=ON();if(SQK&&!inHat){const nw=ids.find(id=>!SQK.has(id));if(nw)SQM=nw}if(inHat||(SQM&&!ids.includes(SQM)))SQM=null;SQK=new Set(ids);
    document.querySelectorAll('.gstg .hat,.gtop .hat').forEach(b=>{const h=`<span class="hpl">Producer </span>Hat${n?` <span class="hct">${n}</span>`:''}`;if(b.dataset.sq!==h){b.dataset.sq=h;b.innerHTML=h}b.classList.toggle('mark',!!SQM);b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();GroveHat.openSqueeze()}})}
  // outside Producer Hat the count is worked out a moment after the last change, never in the middle of one
  let SQBT=0;function sqBadgeSoon(paint){if(paint&&SQK){const n=SQK.size;document.querySelectorAll('.gstg .hat,.gtop .hat').forEach(b=>{if(!b.dataset.sq){const h=`<span class="hpl">Producer </span>Hat${n?` <span class="hct">${n}</span>`:''}`;b.dataset.sq=h;b.innerHTML=h;b.classList.toggle('mark',!!SQM);b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();GroveHat.openSqueeze()}}})}clearTimeout(SQBT);SQG++;SQBT=setTimeout(()=>{try{sqSlice(()=>{try{sqBadge()}catch(x){}})}catch(x){}},700)}
  // A(14) (Dec 15): what's new since her last visit is a count in the side nav only: open decisions and quick fixes first seen after
  // she last left The Squeeze (kept per device); leaving The Squeeze resets it
  let SQIN=0;
  function sqNav(){if(SQPREV==null){const u=ui();SQPREV=+u.sqLast||0}const C=sqRun();const n=SQPREV?sqOpen(C).filter(d=>d.seen>SQPREV).length+C.Q.filter(q=>!q.done&&(C.s.seen||{})[q.id]>SQPREV).length:0;return {n}}
  function sqNavPaint(){const side=document.querySelector('.wrap .side');if(!side||!ON())return;side.querySelectorAll('button.nav').forEach(b=>{if(b.dataset.p!=='The Squeeze'||b.querySelector('.hsqn'))return;const nv=sqNav();b.classList.add('sqnav');b.innerHTML=`<i class="hsqn">${fan('sqs')}The Squeeze</i>${nv.n?`<span class="cnt">${nv.n} new</span>`:''}`})}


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
      ${op?`<div class="zf-sndp"><label><b>Note to ${e(nm)}</b><input class="zfin" type="text" data-a="sndn" data-id="${e(d.id)}" value="${e(dft('sndn',d.id,(S&&S.note)||`Need your call on this ${d.by!=null?'by '+byS(d):'soon'}.`))}" aria-label="Note to ${e(nm)}"></label><div class="zf-btns"><button type="button" class="gq-btn o s" data-a="sndgo" data-id="${e(d.id)}">Send</button><button type="button" class="zb" data-a="sndx">Cancel</button></div></div>`:''}`}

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
        ${live?`<button type="button" class="gq-btn o" data-a="rspgo" data-id="${e(B.did)}"${pk?'':' disabled'}>Send My Response</button>`:''}</div>`)}
    return out}

  // ---------- full page pieces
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
  // the shared view: their side outlined with their name, hers solid black, the option letters between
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
      <div class="zf-btns"><button type="button" class="zb" data-a="dbprint" data-id="${e(d.id)}">Print</button><button type="button" class="zb" data-a="dbopen" data-id="${e(d.id)}">Open the Decision ›</button></div><div class="zf-bw">${GroveHouse.toggles()}</div>${sendHTML(C,d,'b')}</div>`;
    return `<div class="sqz">${head}${inboxBox()}<div class="zf-dbw">${tool}<div class="zp-sheet zp-db" id="zfDbPage" style="${GroveHouse.vars()}">${dbBlocks(B,v,v==='link'&&R?R.resp:null,1).join('')}</div></div></div>`}
  const dbSrc=id=>()=>{const C=sqRun(true);const d=C.D.find(x=>x.id===id);if(!d)return {h:'',sel:[]};const B=briefData(C,d);
    return {h:GroveHouse.wrap({t:'Decision Brief',r:dbBy(B)},dbBlocks(B,'print').join(''),'zp-db'),sel:[['db','Decision Brief']],opt:{bw:!!wmCfgB().bw,prep:''},file:typeof groveFile==='function'?groveFile('Decision Brief '+d.t.replace(/[^A-Za-z0-9 ]+/g,' ').split(/\s+/).filter(Boolean).slice(0,4).join(' ')):'Decision Brief'}};

  // ---------- Reports · The Squeeze Report (one page summary; detail pages one click away)
  function repBlocks(C,full){const o=C.o,F=C.F;const O=sqOpen(C).sort(cmpD(C));const W=todoL(C),OW=O.concat(W);const near=O.filter(d=>band(d)!=='Later');const Q=qSort(C);const ct=contOf(C),S=slackOf(C),bks=bksOf(C);const out=[];
    const gaps=bks.filter(b=>b[1]==='g').length;const unown=Q.filter(q=>!q.own&&!q.done).length;
    out.push(`<div class="zp-rh"><h1>${fan('zp-fan')}<em>The Squeeze</em></h1><b>${e(dayLine(C))}</b></div>`,`<div class="zp-film">${e(title())}</div>`);
    out.push(`<div class="zp-cnt"><span>${plural(OW.length,'open decision')}</span><span>${plural(OW.filter(d=>d.k==='gate').length,'hard stop')}</span><span>${plural(Q.filter(q=>!q.done).length,'quick fix','quick fixes')}${unown?` · <b class="ak">${unown} no owner</b>`:''}</span><span>${plural(gaps,'backup gap')}</span></div>`);
    const rv=[];if(ct&&ct.tot>0)rv.push(`<div class="zp-rv${ct.left?'':' a'}"><div class="zp-rvh">${zpLn('bud')}Free Contingency</span><b>${money(ct.free)}</b></div><div class="zp-rvh"><span>Left After Risks</span><b>${sqMoney(ct.left)}</b></div><div class="zp-rvb"><i style="width:${ct.left/ct.tot*100}%;background:#2c5e34"></i><i class="held" style="width:${ct.held/ct.tot*100}%"></i><i style="width:${ct.floor/ct.tot*100}%;background:#111"></i></div><div class="zp-rvx">${sqMoney(ct.tot)} total · ${ct.held?sqMoney(ct.held)+' set aside · ':''}${sqMoney(ct.floor)} floor</div></div>`);
    if(S.length){const MX=maxDay(),P=m=>Math.max(0,Math.min(100,(m-MX+240)/360*100));rv.push(`<div class="zp-rv${S.some(s=>s[1]<0)?' r':S.some(s=>s[1]<30)?' a':''}"><div class="zp-rvh">${zpLn('sch')}Schedule Slack</span><b>${S.some(s=>s[1]<0)?'Over '+hmS(MX):'Every day fits'}</b></div>${S.map(([dk,m])=>`<div class="zp-rsl"><span>${e(dayName(dk))}</span><span class="zp-rtr"><i style="width:${P(MX-m)}%;background:${m<0?'#c0000f':m<30?'#e3a400':'#111'}"></i><b style="left:${P(MX)}%"></b></span><span class="${m<0?'zp-red':''}">${m<0?'over '+hmS(-m):hmS(m)+' left'}</span></div>`).join('')}</div>`)}
    if(bks.length){const bw=x=>Math.max(1,impOf(o,x)||0);const wt=bks.reduce((a2,b)=>a2+bw(b[0]),0)||1;const pct=Math.round(bks.filter(b=>b[1]==='c').reduce((a2,b)=>a2+bw(b[0]),0)/wt*100);rv.push(`<div class="zp-rv${gaps?' a':''}"><div class="zp-rvh">${zpLn('story')}Backup Coverage</span><b>${gaps?plural(gaps,'gap'):'Covered'}</b></div><div class="zp-rvb">${['c','ac','g'].map(s=>{const w2=bks.filter(b=>b[1]===s).reduce((a2,b)=>a2+bw(b[0]),0);return w2?`<i class="${s}" style="width:${w2/wt*100}%"></i>`:''}).join('')}</div><div class="zp-rvx">${pct}% of what you protect has a Plan B</div></div>`)}
    if(rv.length)out.push(`<h2 class="zp-h2b">Reserves</h2>`,`<div class="zp-rsv">${rv.join('')}</div>`);
    const row=d=>{const r=optOf(d,d.dec?d.dec.L:d.rec);const fit=r&&r.fit?r.fit.filter(f=>f.lv==='E').slice(0,3):[];const w=d.own;
      return `<tr><td><span class="zp-tk ${d.k}">${kname(d.k)}</span></td><td><span class="zp-av ${w.k==='you'?'you':w.k}">${e(ini(w.k==='you'?meN():w.p))}</span></td><td><b>${e(d.t)}</b>${fit.length?`<div class="zp-rq">${fit.map(f=>`<span class="zp-req${f.v==='x'?' x':''}">${f.v==='m'?'✓':f.v==='x'?'✕':f.v==='c'?'≈':'?'} ${e(f.n)}</span>`).join('')}</div>`:''}</td><td class="zp-by">${e(d.by==null?'No date':d.h<0?'Passed':band(d)==='Today'?(d.noTime?'Today':'Today · '+clk(d.by)):d.h<48?'by '+(d.noTime?dWk(d.by):clk(d.by)+' '+dWk(d.by)):Math.round(d.h/24)+' days')}${d.by!=null&&d.h>=0?`<div class="zp-fb"><i style="width:${Math.max(0,Math.min(100,d.h/d.lead*100))}%"></i></div>`:''}</td><td>${d.dec?`<span class="zp-rl">Decided, Not Applied</span> ${e(d.dec.L)} · ${e(r?r.t:d.dec.t)}`:r&&d.rec?`<span class="zp-rl">Recommended</span> ${e(d.rec)} · ${e(r.t)}`:''}</td></tr>`};
    out.push(`<h2 class="zp-h2b">Open Decisions</h2>`,`<table class="zp-t zp-dt"><tbody>${['Today','Next 48 Hours','This Week'].map(b=>{const L=near.filter(d=>band(d)===b).concat(b==='Today'?W:[]);return L.length?`<tr class="pb"><td colspan="5">${b} · ${L.length}</td></tr>`+L.map(row).join(''):''}).join('')||'<tr><td colspan="5">None open this week.</td></tr>'}${O.length>near.length?`<tr class="pb"><td colspan="5">Later · ${O.length-near.length}</td></tr>`:''}</tbody></table>`);
    const g=gridOf(C);if(g.cols.length&&(scKeys().length||o.el.length)){const MC={ready:'#fff',open:'#fff',risk:'#fcecc0',block:'#c0000f',na:'#f4efe8'};
      out.push(`<h2 class="zp-h2b">${g.gm==='ms'?'Readiness by Milestone':'Readiness by Day'}</h2>`,`<div class="zp-mini" style="grid-template-columns:110px repeat(${g.cols.length},minmax(0,1fr))"><span></span>${g.cols.map(c=>`<span class="hh">${e(c.n)}</span>`).join('')}${AREAS.map((n,r)=>`<span class="rh">${e(n)}</span>`+g.G[r].map(c=>`<span class="${c.s}" style="background:${MC[c.s]}">${c.s==='ready'?'✓':c.s==='na'?'':c.s==='block'?'Blocked':c.s==='risk'?'Attention':'Open'}</span>`).join('')).join('')}</div>`)}
    const RM=roomOf(C);out.push(`<div class="zp-2 hk"><div><h2 class="zp-h2b">Quick Fixes</h2><table class="zp-t">${Q.filter(q=>!q.done).slice(0,5).map(q=>`<tr><td><b>${e(q.t)}</b></td><td style="white-space:nowrap">${q.own?'→ '+e(q.own):'<b class="ak">No owner</b>'}</td></tr>`).join('')||'<tr><td>None open.</td></tr>'}${Q.filter(q=>!q.done).length>5?`<tr><td colspan="2"><b>+${Q.filter(q=>!q.done).length-5} more</b></td></tr>`:''}</table></div><div><h2 class="zp-h2b">Room Found</h2><table class="zp-t">${RM.map(r=>`<tr><td>${e(r.t)}</td><td>${r.to?'→ '+e(String(r.to).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()):''}</td></tr>`).join('')||'<tr><td>None.</td></tr>'}</table></div></div>`);
    const since=repSince(C.s);const Lg=logAll(C).filter(l=>!l.snz&&!l.brief&&(since?l.at>since:true)).slice(0,4);
    out.push(`<h2 class="zp-h2b">${since?'Decided Since the Last Report':'Decided Lately'}</h2>`,`<table class="zp-t">${Lg.map(l=>`<tr><td style="white-space:nowrap">${e(dLong(l.at))}</td><td><b>${e(l.t)}</b>${l.ch?' · '+(apL(l.ch)?`Applied<ul class="zp-ul">${apL(l.ch).map(t=>`<li>${e(t)}</li>`).join('')}</ul>`:e(l.ch)):''}${l.ov?' <span class="zp-ovr">Override</span>':''}</td><td>${e((l.who||[]).join(' · '))}</td></tr>`).join('')||'<tr><td>Nothing yet.</td></tr>'}</table>`);
    if(full&&(O.some(d=>d.opts&&d.opts.length)||(canMoney()&&BBready()&&(safe(()=>GroveBBAn.risks(),[])||[]).length))){out.push('<div class="prbreak"></div>',`<div class="zp-rh"><h1>Detail · Open Decisions</h1><b>${e(title())}</b></div>`);
      O.slice(0,10).forEach(d=>{const B=briefData(C,d);if(!B.opts.length)return;out.push(`<h3 class="zp-h3">${e(d.t)}</h3>`,`<table class="zp-t zp-tot"><thead><tr><th></th>${B.opts.map(x=>`<th>${x.L} · ${e(x.t)}</th>`).join('')}</tr></thead><tbody>${B.tr.map(([n,l,cells])=>`<tr><td>${l?zpLn(l)+e(n)+'</span>':`<b>${e(n)}</b>`}</td>${cells.map(c=>`<td>${(c||[]).map(e).join('<br>')||'—'}</td>`).join('')}</tr>`).join('')}</tbody></table>`)});
      const R=canMoney()&&BBready()?(safe(()=>GroveBBAn.risks(),[])||[]):[];if(R.length)out.push(`<h3 class="zp-h3">Risks</h3>`,`<table class="zp-t"><thead><tr><th>Risk</th><th>Chance</th><th>Base</th><th>High</th><th>Held</th></tr></thead><tbody>${R.map(r=>{const k=rkRead(C.s,r);return `<tr><td>${e(r.name||'A risk')}</td><td>${CHN[r.ch||'MED']}</td><td>${r.calc!=null?money(r.calc):''}</td><td>${k.hi!=null&&k.hi!==''?money(+k.hi||0):''}</td><td>${HELD[r.ch||'MED']}</td></tr>`}).join('')}</tbody></table>`)}
    return out}
  const repSrc=full=>()=>{const C=sqRun(true);return {h:`<section class="prpage portrait zp">${repBlocks(C,full).join('')}</section>`,sel:[['sq','The Squeeze']],opt:{bw:!!wmCfgB().bw,prep:''},file:typeof groveFile==='function'?groveFile(full?'The Squeeze Full':'The Squeeze'):'The Squeeze'}};
  function repHTML(){const u=sq();const full=!!u.repFull;const z=Math.max(.3,Math.min(.9,(Math.min(window.innerWidth,1100)-(isPh()?24:300))/816));
    return `<div class="sqz"><div class="zhd"><h1>${fan('sqi')}<em>The Squeeze</em>&nbsp;Report</h1><span class="zsp zf-bw">${GrovePrint.bwToggle()}<button type="button" class="zb" data-a="prsq">Print</button></span></div>${inboxBox()}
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
  .sqz .zf-snd .zb,.sqz .zf-btns .zb,.sqz .zf-inr .zb,.sqz .zf-dbt .zb{margin-left:0;padding:5px 11px}
  .zf-snd{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px;font-size:12px}.zf-sst{font-weight:900}
  .zf-sndp{border:1.5px solid #111;padding:10px 12px;margin-top:8px;max-width:620px;background:#fff}.zf-sndp label{display:grid;gap:4px}.zf-sndp input{width:100%;border:1.5px solid #111;padding:6px;font:14px Lato,sans-serif}
  .zf-btns{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}
  .zf-it{margin:0 0 8px}.zf-it:last-child{margin-bottom:0}.zf-it>b{display:block;font-size:12px}.zf-it>span{display:block;font-size:12px;margin-top:2px}.zf-it .et-mv,.zf-it .et-ch,.zf-it .et-g,.zf-it .et-w,.zf-it .et-pp{margin-top:4px}
  .zf-it.bad{border-left:4px solid var(--red);padding-left:6px}.zf-it.amb{border-left:4px solid var(--amb);padding-left:6px}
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
  .zf-note{border-left:5px solid var(--or);padding:6px 12px;margin-bottom:12px;background:#fff}
  .zf-inbox{border:2px solid var(--or);margin:0 0 14px;background:#fff}.zf-inbox h4{margin:0;padding:7px 12px;background:var(--or);color:#fff;font:900 13px Lato,sans-serif;display:flex;gap:8px;align-items:center}.zf-inbox h4 span{border:1px solid #fff;padding:0 6px}
  .zf-inr{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:12px;align-items:center;padding:8px 12px;border-top:1px solid var(--ln)}.zf-ok{font-weight:900}
  .zf-dbw{display:grid;grid-template-columns:300px minmax(0,816px);gap:22px;align-items:start}
  .zf-dbt{border:1.5px solid #111;padding:14px;background:#fff;display:flex;flex-direction:column;gap:12px;position:sticky;top:8px}
  .zf-dbt label{display:flex;flex-direction:column;gap:4px}.zf-dbt select,.zf-dbt textarea,.zf-dbt input[type=text]{width:100%;font:14px Lato,sans-serif;border:1.5px solid #111;padding:6px;color:#111;background:#fff}.zf-dbt textarea{min-height:96px}
  .zf-dbr{display:flex;flex-direction:column;gap:5px}.sqz .zf-dbr label{flex-direction:row;align-items:flex-start;gap:6px}.zf-dbt .zchips{margin:0}
  .zf-pages{margin-top:6px}.zf-pc{font-weight:900;margin-left:auto;align-self:center}
  @media (max-width:1100px){.zf-dbw{grid-template-columns:minmax(0,1fr)}.zf-dbt{position:static}}
  @media (max-width:700px){.zf-dax,.zf-dr{grid-template-columns:84px minmax(0,1fr) 96px}.zf-dr .n,.zf-dr .v{padding:6px;font-size:11.5px}.zf-lvl{grid-template-columns:minmax(0,1fr)}.zf-lvl>div{border-left:0;border-top:1px solid #111}.zf-lvl>div:first-child{border-top:0}.zf-inr{grid-template-columns:minmax(0,1fr) auto}}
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
  .zp-rl{display:inline-block;font:900 9.5px Lato,sans-serif;background:#111;color:#fff;padding:0 5px}.zp-ul{margin:2px 0 0;padding-left:14px}.zp-ovr{font:900 9.5px Lato,sans-serif;border:1.5px solid #111;padding:0 4px}
  .zp-mini{display:grid;font:900 10px/1.15 Lato,sans-serif;border:1px solid #111;color:#111}.zp-mini span{padding:2px 4px;border:1px solid #fff;text-align:center}.zp-mini .hh{background:#111;color:#fff}.zp-mini .rh{text-align:left}.zp-mini .block{color:#fff}.zp-mini .risk{color:#5c4200;box-shadow:inset 3px 0 0 #e3a400}.zp-mini .open{outline:1.5px solid #111;outline-offset:-2px}
  .zp-2{display:grid;grid-template-columns:1fr 1fr;gap:18px}
  @media (max-width:700px){.zp-sheet{padding:16px 12px}.zp-rsv,.zp-2{grid-template-columns:minmax(0,1fr)}.zp-opts{grid-template-columns:minmax(0,1fr)!important}.zp-rh{flex-direction:column;align-items:flex-start}.zp-sheet .zp-tot,.zp-sheet .zp-mon{display:block;overflow-x:auto}.zp-fl input,.zp-fl textarea,.zf-dbt select,.zf-dbt textarea,.zf-dbt input[type=text],.zf-sndp input{font-size:16px}}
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
  function awList(C,A){const by=d=>d.by!=null&&d.by<=A.hz;return {open:C.D.filter(d=>!d.dec&&!(d.snz&&(d.snz.until||0)>=A.hz)&&by(d)).sort(cmpD(C)),todo:todoL(C).filter(by),done:C.D.filter(d=>d.dec&&!todoZ(d.dec)&&by(d)&&(d.dec.at||0)>=(A.since||0))}}
  // the countdown on black: "Tonight · 10:30 PM", "By Call · 7:00 AM", or the date
  const awWhen=(d,A)=>{if(d.h<0)return `Passed · ${byS(d)}`;const t=clk(d.by);if(sameDay(d.by,Date.now()))return `${new Date(d.by).getHours()>=17?'Tonight':'Today'} · ${t}`;if(A.nc!=null&&Math.abs(d.by-A.nc)<6e4)return `By Call · ${t}`;return d.by<=A.hz?`${dWk(d.by)} · ${t}`:byS(d)};
  const awLeft=d=>{if(d.by==null)return '';const m=Math.round((d.by-Date.now())/6e4);return m<0?'Passed':m<90?plural(m,'min')+' left':hmS(m)+' Left'};
  // one line under an option: what it costs, then the first thing it does
  function awSub(d,x){const L=laneOf(d,x);const r=LORD.flatMap(l=>L[l]).filter(z=>z.w!=='Cost').slice(0,1).map(z=>z.c?`${z.w} · ${z.c}`:z.w);const m=moneyTxt(d,x);return [m,...r].filter(Boolean).join(' · ')}
  function awOpt(C,d,x,sel,ed){const rec=d.rec===x.L;const gone=!!x.gone;const tg=kindWord(x)?`<em${KINDT[x.kind][3]?` class="${KINDT[x.kind][3]}"`:''}>${e(gT(kindWord(x)))}</em>`:'';
    const mA=optAmt(x);const U=mA?uncom():null;
    return `<button type="button" class="zaw-o${sel?' on':''}${x.kind==='fbk'?' fb':''}${x.kind==='asked'?' sgd':''}" data-a="opt" data-id="${e(d.id)}" data-l="${e(x.L)}"${gone||!ed?' disabled':''}><b>${e(x.L)} · ${e(oT(d,x))}</b>${awSub(d,x)?`<span>${e(awSub(d,x))}</span>`:''}${U?`<span class="zaw-m">${DR.money(U.left,mA,tierFor(C.o,mA))}</span>`:''}${gone?`<span>${e(x.gone)}</span>`:''}${tg}${rec?'<em class="r">Recommended</em>':''}</button>`}
  function awCard(C,d,A,ed){const w=d.own;const x=optOf(d,selOf(d));const cs=callState(C,d);
    const ask=x&&x.askWho?`<label class="zaw-ck"><input type="checkbox" data-a="askok" data-id="${e(d.id)}" data-k="${e(x.key)}"${askDone(C,d,x)?' checked':''} aria-label="${e(first(x.askWho))} agrees"> ${e(x.askWho)} agrees · entered by ${e(meN())} after talking</label>`:'';
    const amt=x&&x.amtAsk&&canMoney()?`<label class="zaw-in"><b>What It Costs</b><input class="zfin" type="text" inputmode="decimal" data-a="amt" data-id="${e(d.id)}" data-k="${e(x.key)}" value="${e(((C.s.amt||{})[d.id]||{})[x.key]||'')}" aria-label="What it costs"></label>`:'';
    const rsn=cs.needR?`<label class="zaw-in"><b>${cs.ovE?`Why You’re Choosing It Without ${cs.miss.map(f=>'“'+e(f.n)+'”').join(', ')}`:`Why You’re Overriding ${e(first(w.p))}’s Pick`}</b><input class="zfin" type="text" data-a="rsn" data-id="${e(d.id)}" value="${e(cs.r)}" aria-label="Override reason"></label>`:'';
    return `<div class="zaw-c" data-zaw="${e(d.id)}"><div class="zaw-t"><span class="ztk ${d.k}">${kT(d)}</span><span class="zaw-cd${d.h<0?' late':''}">${e(awWhen(d,A))}</span></div>
      <b class="zaw-h">${e(dT(d)[0])}</b>${dT(d)[1]?`<span class="zaw-s">${e(dT(d)[1])}</span>`:''}${d.by!=null&&d.h>=0?`<div class="zaw-fb"><span><i style="width:${Math.max(0,Math.min(100,d.h/d.lead*100))}%"></i></span>${e(awLeft(d))}</div>`:''}
      ${d.nothing?`<p>${e(d.nothing)}</p>`:''}${w.k!=='you'?`<p class="zaw-ow">${AV(w.k,w.p)} ${e(ownT(w))}</p>`:''}
      ${d.opts.map(o=>awOpt(C,d,o,o.L===(x||{}).L,ed)).join('')}
      ${ed&&d.opts.length?`${ask}${amt}${rsn}<button type="button" class="zaw-go${cs.wait?' wt':''}" data-a="go" data-id="${e(d.id)}"${cs.wait?' disabled':''}>${e(cs.wait?waitT(cs.wait):goLbl(d,(x||{}).L))}</button>`:''}
      <button type="button" class="zaw-l" data-a="fp" data-id="${e(d.id)}">Open Full Page ›</button></div>`}
  function awDone(C,d,ed){const dn=d.dec;const x=optOf(d,dn.L);return `<div class="zaw-c dn"><div class="zaw-t"><span class="ztk ${d.k}">${kT(d)}</span></div><b class="zaw-h">${e(dT(d)[0])}</b>${dT(d)[1]?`<span class="zaw-s">${e(dT(d)[1])}</span>`:''}
    <div class="zaw-ok">✓ Decided · ${e(dn.L)} · ${e(x?oT(d,x):gT(dn.t||''))}${dn.at?' · '+e(clk(dn.at)):''}${dn.na&&decSt(dn)!=='Decided'?`<b class="zaw-na">${todoZ(dn)?'Not Applied':'✓ '+decSt(dn)}</b>`:''}</div>
    ${ed?`<div class="zaw-btns">${dn.na?appB(d,'zaw-b'):scnOk(x)?`<button type="button" class="zaw-b" data-a="toscn" data-id="${e(d.id)}" data-l="${e(dn.L)}">Apply in Scenarios ›</button>`:''}<button type="button" class="zaw-b" data-a="reo" data-id="${e(d.id)}">Reopen</button></div>`:''}</div>`}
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
    const C=sqRun(true);const {open,todo,done}=awList(C,A);const K=awChecks(A);
    return `<div class="sqz zaw"><div class="zaw-hd"><b>${AWP}</b><span class="zaw-n">${open.length+todo.length}</span>${back}</div><div class="zaw-bd">
      <div class="zaw-d">${e(dayName(A.w))}${A.wrap!=null?` wrapped ${e(mClk(A.wrap))}`:''} · DPR in ✓</div>
      ${open.map(d=>awCard(C,d,A,ed)).join('')}${todo.map(d=>awDone(C,d,ed)).join('')}${!open.length&&!todo.length?`<p class="zaw-e">Nothing to decide before ${A.nc!=null?e(dayName(A.nx))+'’s call':'tomorrow'}.</p>`:''}${done.map(d=>awDone(C,d,ed)).join('')}
      ${K&&K.length?`<div class="zaw-c zaw-k"><b class="zaw-kh">Checked for Tomorrow</b>${K.map(k=>`<p class="${k.ok?'':'bad'}"><span>${k.ok?'✓':'✕'}</span>${e(k.t)}</p>`).join('')}${K.some(k=>!k.ok)?`<button type="button" class="zaw-l" data-a="awcall" data-d="${e(A.nx)}">Open ${e(dayName(A.nx))} in Call Sheets ›</button>`:''}</div>`:''}
      </div></div>`}
  const awBtn=()=>{const A=safe(()=>awState(),null);if(!A)return '';const n=safe(()=>{const L=awList(sqRun(),A);return L.open.length+L.todo.length},0);return `<button type="button" class="zb zaw-btn" data-a="awgo">${AWP}${n?` · ${n}`:''} ›</button>`};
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
  .hb .btn.s{padding:2px 8px;font-size:11.5px}.hb .btn.bk{background:#111;color:#fff;border-color:#111}.hb .btn.sure,.hb button.sure{background:#b00012!important;border-color:#b00012!important;color:#fff!important}
  .hb-lk{border:0;background:none;padding:0;font:900 13px Lato,sans-serif;color:#111;text-decoration:underline;text-underline-offset:2px;cursor:pointer}
  .hb-x{border:0;background:none;padding:0 2px;font:900 11px Lato,sans-serif;color:inherit;cursor:pointer}
  .hb-b{font-weight:700}.hb-r{margin-left:auto;display:flex;gap:6px}.hb-why{font-size:11.5px;font-weight:700}
  .hb-pip{display:inline-flex;gap:3px;vertical-align:middle}.hb-pip i,.hb-pip button{width:11px;height:11px;border:1.5px solid #111;background:#fff;padding:0;display:inline-block;box-sizing:border-box}
  .hb-pip .f{background:#111}.hb-pip .s{border-style:dotted;background:#f1c9a8}.hb-pip.none i{border-style:dashed}.hb-pip button{cursor:pointer}.hb-pip button:disabled{cursor:default}.hb-pip.big button{width:20px;height:20px}
  .hb-rw{display:inline-block;font-weight:900;font-size:10.5px;padding:0 6px;border:1.5px solid #111;background:#fff}
  .hb-req{display:inline-flex;align-items:center;gap:6px;font-weight:900;font-size:11px;padding:2px 7px;margin:2px 4px 2px 0;border:1.5px solid ${IND}}
  .hb-req.E{background:${IND};color:#fff}.hb-req.P{background:#dfe1f5;color:${IND};border-color:#dfe1f5}.hb-req.O{background:#fff;color:${IND};border-style:dashed}.hb-req.sg{background:#fff;color:${IND};border-style:dotted}
  .hb-req .hb-scp{font-weight:700;border-left:1.5px solid currentColor;padding-left:6px;text-decoration:underline;text-underline-offset:2px}.hb-req span.hb-scp{text-decoration:none}
  .hb-scrow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0 2px;font-size:12px;font-weight:700}.hb-scrow button{border:1.5px solid #111;background:#fff;color:#111;font:900 11.5px Lato,sans-serif;padding:3px 9px;cursor:pointer}.hb-scrow button.on{background:#111;color:#fff}.hb-scrow .hb-lk{border:0;text-decoration:underline}
  .hb-req button{border:0;background:none;color:inherit;padding:0;font:900 11px Lato,sans-serif;cursor:pointer}.hb-req.ed{background:#fff!important;border-style:solid;max-width:100%}.hb-req.ed input{border:0;outline:0;background:transparent;color:${IND};-webkit-text-fill-color:${IND};font:900 11px Lato,sans-serif;padding:0;min-width:80px;max-width:100%}.hb-req button:disabled{cursor:default}
  .g-pr{border-color:${OR}!important}
  .hb-di{width:12px;height:12px;flex:none;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
  .hb-irow{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .hb-inl{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px}.hb-inl input[type=text],.hb-inl select{border:1.5px solid #111;padding:4px 7px;font:13px Lato,sans-serif}.hb-inl input[type=text]{flex:1;min-width:150px}
  .hb-tog{display:inline-flex;gap:7px;align-items:center;font-weight:900;cursor:pointer}.hb-tog input{width:16px;height:16px;accent-color:#111}
  .hb-scp{font:13px/1.35 'Courier Prime',Courier,monospace;border:1px solid #111;padding:10px 12px;margin:6px 0;background:#fff}.hb-scp .sp-h{font-weight:700;margin-bottom:6px}.hb-scp .sp-a{margin-bottom:6px}.hb-scp .sp-c{margin:0 0 0 38%}.hb-scp .sp-p{margin:0 0 0 30%}.hb-scp .sp-d{margin:0 12% 6px 20%}.hb-scp .sp-gap{text-align:center;font-weight:700;margin:2px 0 6px;letter-spacing:.2em}
  .hb-scp mark{background:${TINT};color:inherit;text-decoration:underline;text-underline-offset:2px;font-weight:700}
  .hb-rml b{font-weight:900;font-size:11px}.hb-rfs{border-top:1px solid ${LN};padding:7px 0}.hb-rfs:first-of-type{border-top:0;padding-top:0}
  .hb-rsl{border:1px solid #111}.hb-rsr{display:flex;flex-direction:column;gap:2px;width:100%;text-align:left;border:0;border-top:1px solid ${LN};background:#fff;padding:7px 10px;color:#111;cursor:pointer;font:13px Lato,sans-serif}.hb-rsr:first-child{border-top:0}.hb-rsr>span:first-child{display:flex;gap:8px;align-items:center}.hb-rsr.op{background:${TINT}}.hb-rsm{font-size:13px}.hb-rsp{padding:0 10px 8px;background:${TINT}}
  .hb-ml{margin:0;padding:0;list-style:none}.hb-ml li{margin-bottom:2px}
  .hb-own{border:1.5px solid #111;padding:10px 12px;margin:4px 0 14px}.hb-ownh{display:flex;justify-content:space-between;align-items:center}.hb-ownh h3{font:600 19px 'EB Garamond',Garamond,serif;margin:0}
  .hb-f{display:flex;flex-direction:column;gap:3px;margin:8px 0}.hb-f>span{font:900 11.5px Lato,sans-serif}.hb-f input,.hb-f select,.hb-own>select{border:1.5px solid #111;padding:4px 7px;font:13px Lato,sans-serif}
  .hb-sub{font:900 11px Lato,sans-serif;margin:12px 0 5px;text-transform:capitalize}
  .hb-blks{display:flex;flex-direction:column;gap:6px;margin-bottom:8px}.hb-blk{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 20px;gap:8px;align-items:center;border:1px solid #111;padding:5px 8px}.hb-blk b{font:900 12px Lato,sans-serif}.hb-blk input,.hb-blk select{border:1px solid #111;padding:3px 5px;font:12.5px Lato,sans-serif}
  .hb-prh h1{font:600 22px 'EB Garamond',Garamond,serif;margin:0}.hb-prh b{display:block;font:900 12px Lato,sans-serif;color:${OR}}.hb-prh span{font:700 11px Lato,sans-serif}
  .hb-prk{font:600 16px 'EB Garamond',Garamond,serif;margin:12px 0 4px}.hb-prt{width:100%;border-collapse:collapse;font:10px Lato,sans-serif}.hb-prt th{background:#111;color:#fff;text-align:left;padding:4px 6px}.hb-prt td{border-bottom:1px solid #ddd6c9;padding:4px 6px;vertical-align:top}.hb-prm{color:#b00012}
  /* laptop widths: the side panel stays beside the list; the left nav steps aside first. Full screen only on a phone. */
  @media (max-width:1240px){.wrap.hb-on.hb-po{grid-template-columns:0 1fr auto}.wrap.hb-on.hb-po .side{overflow:hidden;border:0;padding:0}}
  @media (max-width:760px){.wrap.hb-on{grid-template-columns:0 1fr auto}.wrap.hb-on .side{overflow:hidden;border:0;padding:0}.wrap.hb-on .main{padding:12px 10px 40px}}
  @media (max-width:640px){.hb-top h1{font-size:26px}
    }
  /* ===== The Squeeze (part 2): ported from design/producer-hat/part2/squeeze-reference.html ===== */
  .sqz{--or:#bd5103;--tint:#f6ece3;--ln:#d9cfc2;--story:#bd5103;--sch:#14666b;--bud:#2c5e34;--ppl:#6d2d62;--sent:#111;--due:#6b4a2b;--amb:#e3a400;--ambt:#fcecc0;--ambk:#5c4200;--ind:#2f3590;--indt:#dfe1f5;--red:#c0000f;--clem:#f28c28;--leaf:#4a7a2c;font:13px/1.45 Lato,sans-serif;color:#111}
  .sqz *{box-sizing:border-box;min-width:0}.sqz h1,.sqz h2,.sqz h3{font-family:'EB Garamond',Garamond,serif;font-weight:600;margin:0;color:#111}.sqz button{font-family:Lato,sans-serif;cursor:pointer}.sqz p{margin:6px 0}
  .sqz input,.sqz select{background:#fff;color:#111}.sqz small{font-size:11.5px}
  .zhd{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;margin:4px 0 14px}.zhd h1{font-size:32px;line-height:1.1;display:flex;align-items:baseline;gap:6px}.zhd h1 em{font-style:italic}
  .zsub{font-weight:900}.zsp{margin-left:auto;display:flex;gap:8px;align-items:center}
  .zb{border:1.5px solid #111;background:#fff;padding:5px 11px;font-weight:900;font-size:12px;color:#111}.zb.bk{background:#111;color:#fff}
  .zln{display:inline-flex;align-items:center;gap:5px;font-weight:900;font-size:11px;padding:1px 7px 1px 0;white-space:nowrap}.zln::before{content:"";width:5px;height:15px;background:var(--c);flex:none}
  .L-story{--c:var(--story)}.L-sch{--c:var(--sch)}.L-bud{--c:var(--bud)}.L-ppl{--c:var(--ppl)}.L-sent{--c:var(--sent)}.L-due{--c:var(--due)}
  .zrl{display:inline-block;font-weight:900;font-size:10.5px;background:#111;color:#fff;padding:0 6px;line-height:17px;white-space:nowrap}
  .sqi{width:1.55em;height:1.55em;flex:none;align-self:center;margin-bottom:-.12em}.sqs{width:20px;height:20px;flex:none}.hsqn{display:inline-flex;gap:7px;align-items:center;font-style:normal}
  .zempty{font-weight:700}
  .zlx{border-top:1px solid var(--ln);padding:9px 12px 12px 94px;font-size:12.5px}
  .sqz select:disabled,.sqz input:disabled{opacity:1}
  .zel,.zlnk,.zb,.zchip,.zleh{color:#111}.zb.bk,.zchip.on{color:#fff}
  .zleh{font:13px/1.45 Lato,sans-serif}
  .zav:empty{min-width:18px}
  .gtop .hat{position:relative}.gstg .hat.mark::after,.gtop .hat.mark::after{content:"";position:absolute;top:-4px;right:-4px;width:11px;height:11px;border-radius:50%;background:#fff;border:2.5px solid #c0000f}
  .side .nav.sqnav{display:flex;justify-content:space-between;align-items:center;gap:6px;white-space:nowrap}.side .nav.sqnav .hsqn{border:0;width:auto;height:auto;min-width:0;padding:0;margin:0;background:none;border-radius:0;display:inline-flex;gap:7px;align-items:center;font-style:normal}
  @media (max-width:1240px){.zsplit.po{grid-template-columns:minmax(0,1fr) minmax(330px,400px)}}
  @media (max-width:700px){.zlx{padding-left:12px}.zhd h1{font-size:26px}.zsplit.po{grid-template-columns:minmax(0,1fr)}}
.zsplit{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;align-items:start}.zsplit.po{grid-template-columns:minmax(0,1fr) minmax(400px,470px)}.zpn{font-size:10.5px;border:1.5px solid currentColor;border-radius:9px;padding:0 6px;line-height:15px}.zpn.a{background:var(--ambt);color:var(--ambk);border-color:var(--amb)}.zp{display:inline-flex;gap:2px;vertical-align:middle}.zp i{width:8px;height:8px;border:1.5px solid #111;background:#fff;display:inline-block}.zp i.f{background:#111}.zk{display:inline-flex;align-items:center;gap:5px;font-weight:900;font-size:11.5px;white-space:nowrap}.zk i{width:12px;height:12px;display:inline-block;flex:none}.zk-Fixed i{background:#111}.zk-Protect i{background:var(--or)}.zk-Flex i{border:3px solid var(--or)}.zk-Gives i{border:2px dotted var(--or)}.zk-und i{border:1.5px solid #111;background:repeating-linear-gradient(45deg,#111 0 1.5px,transparent 1.5px 5px)}.zel{display:inline-flex;align-items:center;gap:6px;border:1.5px solid #111;padding:1px 7px;font-weight:900;font-size:11.5px;background:#fff;margin:2px 4px 2px 0;cursor:pointer;white-space:nowrap}.zel:hover{background:var(--tint)}.zel .im{font-weight:700;font-size:10.5px}.zsc{display:inline-flex;align-items:center;gap:6px;border:1.5px solid #111;padding:1px 7px;font-weight:900;font-size:11.5px;margin:2px 4px 2px 0;white-space:nowrap}.sqz{--clem:#f28c28;--leaf:#4a7a2c;--clemk:#b86e00;--clemt:#fff3e6}.zav{display:inline-grid;place-items:center;flex:none;width:20px;height:20px;border-radius:50%;font:900 8.5px/1 Lato,sans-serif;letter-spacing:.03em;border:1.5px solid #fff;outline:2px dotted var(--clem);outline-offset:0;margin:0 2px;background:var(--leaf);background-clip:padding-box;color:#fff}.zav-you{background:var(--clem);color:#111;border:2.5px solid var(--leaf);outline:none;margin:0}.zav-their{border:2.5px solid var(--clem);outline:none;margin:0}.zav-you{position:relative;overflow:visible}.zav-you::after{content:"";position:absolute;top:-5px;right:-2px;width:9px;height:5px;background:var(--leaf);border-radius:0 100% 0 100%;transform:rotate(-25deg);pointer-events:none}.zldot .zav{width:18px;height:18px;font-size:8px}.zlwho{display:flex;gap:4px;align-items:center}.zchip .zav{width:18px;height:18px;font-size:8px}.zcw{display:inline-block;font-weight:900;font-size:10.5px;padding:0 6px;line-height:17px;border:1.5px solid #111;background:#fff;white-space:nowrap}.zdep{display:inline-block;font-weight:900;font-size:10px;letter-spacing:.05em;padding:0 6px;border:1.5px solid #111;line-height:16px;white-space:nowrap;background:#fff}.zess{display:inline-block;font-weight:900;font-size:10.5px;background:var(--ind);color:#fff;padding:0 6px;line-height:17px;white-space:nowrap}.zessx{display:inline-block;font-weight:900;font-size:10.5px;background:#fff;color:var(--ind);border:1.5px solid var(--ind);padding:0 6px;line-height:15px;white-space:nowrap}.zlnk{border:0;background:none;padding:0;font-weight:900;text-decoration:underline;text-underline-offset:2px;cursor:pointer;font-size:12px}.zlist{container-type:inline-size;min-width:0}@container (max-width:860px){.zrsv{grid-template-columns:1fr 1fr}.zrsv .zrv:nth-child(2){grid-column:1/-1;order:3}.zhz-h,.zhz-r{grid-template-columns:200px minmax(0,1fr)}.zhz-d span{font-size:10.5px;padding:6px 3px}.zhz-lab{font-size:10.5px}}
.zcir{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.zcir select,.zcir input[type=date]{font:13px Lato,sans-serif;border:1.5px solid #111;padding:5px 8px;background:#fff;color:#111;max-width:100%;min-width:0;flex:1 1 130px}
.zcir .zfin{flex:1 1 100%}.zcid{display:flex;align-items:center;gap:6px;font-size:11.5px;flex:1 1 100%}.zcib{display:flex;gap:6px;flex:1 1 100%}
.zfin{font:13px Lato,sans-serif;border:1.5px solid #111;padding:5px 8px;background:#fff;color:#111;width:100%}.zscg{display:inline-flex;font-weight:900;font-size:10.5px;line-height:17px;padding:0 7px;background:#111;color:#fff;border:1.5px solid #111;white-space:nowrap}.zscs{display:inline-flex;font-weight:900;font-size:10.5px;line-height:15px;padding:0 7px;background:#fff;color:#111;border:2px dotted #111;white-space:nowrap}[data-why].sw::after{content:attr(data-why);display:block;font:400 11px/1.35 Lato,sans-serif;color:#111;white-space:normal;margin-top:3px}
.zstr{display:inline-flex;font-weight:900;font-size:10.5px;line-height:15px;padding:0 7px;border:1.5px solid #111;white-space:nowrap}
.zkg{font:900 10.5px Lato,sans-serif;line-height:15px;padding:0 4px;border:1.5px dotted #111;background:#fff;color:#111;cursor:pointer;max-width:100%}.zfbl{display:inline-flex;font-weight:900;font-size:10.5px;line-height:15px;padding:0 7px;border:1.5px dashed #111;background:#fff;white-space:nowrap}.znt{font-size:12px;margin:6px 0 0}.zrp{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:7px 0;border-top:1px solid var(--ln)}.zrp:first-child{border-top:0}.zrp small{flex-basis:100%;font-weight:700}.zrp .zb{margin-left:auto}.zrp .tg{font-weight:900;font-size:10.5px;padding:0 6px;border:1.5px solid #111}.zrp .tg.a{background:var(--ambt);color:var(--ambk);border-color:var(--amb)}.zbox{border:1.5px solid #111}.zsrch{font:13px Lato,sans-serif;border:1.5px solid #111;padding:6px 8px;background:#fff;color:#111;width:240px}.zlsum{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1.5px solid #111;margin-bottom:14px}.zlsc{padding:10px 14px;border-left:1px solid var(--ln);display:flex;gap:8px;align-items:baseline}.zlsc:first-child{border-left:0}.zlsc b{font:600 30px "EB Garamond",serif;line-height:1}.zlsc span{font-weight:900}.zchips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.zchip{border:1.5px solid #111;background:#fff;padding:4px 10px;font-weight:900;font-size:12px;display:inline-flex;gap:6px;align-items:center}.zchip.on{background:#111;color:#fff}.zchip svg{width:12px;height:12px}.zchip.on svg circle,.zchip.on svg path{stroke:#fff}.zchip.on svg [fill="#111"]{fill:#fff}.zldy{position:relative;padding-left:26px;margin-bottom:6px}.zldy::before{content:"";position:absolute;left:8px;top:34px;bottom:4px;width:2px;background:#111}.zldy h3{font-size:20px;margin:10px 0 6px;margin-left:-26px}.zldy h3 span{font:900 11px Lato,sans-serif;background:#111;color:#fff;padding:1px 7px;vertical-align:3px}.zle{position:relative;border:1.5px solid #111;margin-bottom:8px;background:#fff}.zle.ov{box-shadow:inset 5px 0 0 #111}.zle.sel{box-shadow:0 0 0 3px var(--or)}.zldot{position:absolute;left:-26px;top:10px;width:18px;height:18px;background:#fff;display:grid;place-items:center}.zldot svg{width:15px;height:15px}.zleh{display:grid;grid-template-columns:70px minmax(0,1fr) 150px 92px;gap:12px;align-items:center;padding:9px 12px;cursor:pointer;width:100%;border:0;background:none;text-align:left}.zleh:hover{background:var(--tint)}.zlmn b{font:600 18px "EB Garamond",serif;margin-right:8px}.zlch{font-size:12.5px;font-weight:700}.zlls{display:block;font-size:12.5px;font-weight:700;margin-top:3px}.zlls>span{display:block;padding-left:13px;position:relative}.zlls>span::before{content:"•";position:absolute;left:2px}.zlls .zlmr{display:block;padding-left:13px;font-weight:900}.zlwho{font-weight:900;font-size:12px}.zlbd{display:flex;gap:4px;justify-content:flex-end;flex-wrap:wrap}.ztk{display:inline-block;font-weight:900;font-size:10.5px;padding:0 6px;line-height:17px;border:1.5px solid #111;white-space:nowrap}.ztk.knot{background:#111;color:#fff}.ztk.gate{background:var(--red);border-color:var(--red);color:#fff}.zovr{display:inline-block;font-weight:900;font-size:10.5px;padding:0 6px;border:1.5px solid #111;background:#fff;box-shadow:inset 3px 0 0 #111}.zlpos{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}.zlpos span{border:1.5px solid #111;padding:4px 9px;font-size:12.5px;font-weight:700}.zlpos span em{font-style:normal;font-weight:900;display:block;font-size:10.5px;text-transform:capitalize}
@media (max-width:900px){.zleh{grid-template-columns:60px minmax(0,1fr)}.zleh .zlwho,.zleh .zlbd{grid-column:2}.zlbd{justify-content:flex-start}}
@media (max-width:700px){.zsplit.po{grid-template-columns:minmax(0,1fr)}.zsplit.po>.zlist{display:none}.zlsum{grid-template-columns:repeat(2,minmax(0,1fr))}.zlsum .zlsc:nth-child(3){border-left:0}.zlsum .zlsc:nth-child(n+3){border-top:1px solid var(--ln)}.zlsc{padding:8px}.zlsc b{font-size:22px}.zsrch{width:100%}}
.sqz .zb:disabled{opacity:1;background:#fff;color:#111;border:1.5px dashed #111;cursor:not-allowed}.sqi{width:1.7em;height:1.7em;vertical-align:-.45em;margin-right:.2em;flex:none}.sqz input::placeholder{color:#111;font-style:italic;opacity:1}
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
  .zessx.x{box-shadow:inset 0 -3px 0 var(--amb)}.zessu{display:inline-block;font-weight:900;font-size:10.5px;background:var(--ambt,#fcecc0);color:var(--ambk,#5c4200);border:1.5px solid var(--amb,#e3a400);padding:0 6px;line-height:15px}
  .zovr{font-weight:900;font-size:10.5px;background:var(--ambt);color:var(--ambk);border:1.5px solid var(--amb);padding:0 6px;line-height:15px}.zmlc{font-weight:900;font-size:10.5px;border:1.5px solid #111;padding:0 6px;line-height:15px}.zmlc.y{background:#111;color:#fff}.zmlc.n{background:var(--ambt);border-color:var(--amb);color:var(--ambk)}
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
    _r();{const w=document.querySelector('.wrap');if(w){w.classList.toggle('hb-on',ON());if(!ON())w.classList.remove('hb-po','gq-on')}}if(!ON()){sqBadgeSoon();return}addCss();if(!PAGES[page])page='The Squeeze';sqListen();
    const h0=H();if(h0&&h0.sensCan&&h0.sensCan('money','v')&&h0._sensOn&&!h0._sensOn.money&&!render._sl){render._sl=1;h0.sensLoad('money').then(()=>{render._sl=0;soon()})}
    if(page!=='The Squeeze'&&U&&U.sq&&U.sq.fp)U.sq.fp=null;HOLD=null;const sy=main.scrollTop;main.innerHTML=`<div class="hb">${PAGES[page]()}</div>`;panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';main.scrollTop=sy;{const w=document.querySelector('.wrap');if(w){w.classList.toggle('hb-po',!!main.querySelector('.gq-brf.mo,.zsplit.po'));w.classList.toggle('gq-on',!!main.querySelector('.gq:not(.gq-stg)'))}gridFit()}sureMark();sqNavPaint();if(page==='The Squeeze'){sqNav();ui().sqLast=Date.now();SQIN=1}else if(SQIN){SQIN=0;SQPREV=Date.now();const sb=document.querySelector('.wrap .side .sqnav .cnt');if(sb)sb.remove()}keep();sqBadge();try{p3After()}catch(x){if(window.console)console.warn('Producer Hat part 3',x)}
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
      sqLog(t,ch,why,els,scs,did,left){smut(z=>{const o=rec();const d={t,els:(els||[]).filter(id=>elOf(o,id)),own:{k:'you'},prot:{sc:(scs||[]).map(String)},id:did||'scn'};logPush(z,{o},d,ch,why,Object.assign({scn:1},left&&left.length?{left}:{}))},1)},
      // Decided, Not Applied: a decision's state, set by Apply and cleared by Undo in Scenarios
      decOf:id=>{const z=srec().dec[id];return z&&z.L?z:null},shotD,scP,partOn,chKey,notesBack,
      setAp(id,ap,money){phapPut(id,Object.assign({},phap(id),money?{u:money}:{}));smut(z=>{if(!z.dec[id])return false;const y=Object.assign({},z.dec[id],{ap});delete y.off;z.dec[id]=y},1);SQC=null},
      clearAp(id){const p2=phap(id);delete p2.u;phapPut(id,p2);smut(z=>{if(!z.dec[id])return false;const y=Object.assign({},z.dec[id]);delete y.ap;delete y.off;z.dec[id]=y},1);SQC=null},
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
    risks(){page='The Squeeze';const u=sq();u.tab='s';u.fp=null;u.st='risks';u.p.s=null;render()},
    tab(k){const u=ui();if(ON()&&u.tab!==k)main.scrollTop=0;u.tab=k==='el'?'el':'sc';if(!ON())GroveShell.tool('hat','Producer’s Brief');else{page='Producer’s Brief';render()}},
    // scenes
    sf(v){const u=ui();u.sf=u.sf===v?'':v;u.wof={};render()},
    wf(w){const u=ui();const k=u.sf?'wof':'wo';u[k]=u[k]||{};u[k][w]=wOpen(rec(),w)?0:1;render()},
    // ‹ › in an open scene or element: the row before or after it in the list. A scene just weighed moves to another fold; the next one is
    // still the one that followed it where she was
    nx(n){const u=ui();const el=u.tab==='el';const at=String(el?u.open:u.scOpen);let R=[...main.querySelectorAll(el?'.hb-erow':'.hb-srow')].map(x=>el?x.dataset.el:x.dataset.sc);const W=u.wnx;let id;
      if(!el&&W&&W.sc===at&&(W.a||W.b)&&(n>0?W.a:W.b))id=n>0?W.a:W.b;else{if(!R.length)return;const i=R.indexOf(at);id=R[(i+n+R.length)%R.length]}
      if(!id||id===at)return;u.wnx=null;if(el){u.open=id;u.delAsk=null;u.so=0;u.rsc=null;u.full=null}else{u.scOpen=id;u.ownEd=null;const w=scW(rec(),id);u.wo=u.wo||{};if(!wOpen(rec(),w))u[u.sf?'wof':'wo'][w]=1}render();
      const r=document.getElementById((el?'be-':'bs-')+id);if(r&&!isPh())r.scrollIntoView({block:'nearest'})},
    goSc(sc){sc=String(sc);if(!SCN()[sc])return;const u=ui();page='Producer’s Brief';u.tab='sc';u.sf='';u.wo=u.wo||{};u.wo[scW(rec(),sc)]=1;u.scOpen=sc;u.stab='decide';u.ownEd=null;render();const r=document.getElementById('bs-'+sc);if(r&&!isPh())r.scrollIntoView({block:'nearest'})},
    fd(k){const u=ui();u.fd=u.fd||{};u.fd[k]=u.fd[k]?0:1;render()},
    obo(){const u=ui();u.so=u.so?0:1;render()},
    prT(){BPR=BPR?0:1;render()},
    stab(k){ui().stab=k;render()},
    sc(k){const u=ui();u.scOpen=k==null?null:(u.scOpen===k?null:k);u.ownEd=null;u.wnx=null;render()},
    scJump(k){GroveHat.goSc(k)},
    // HB48: the set pip again takes it off
    w(sc,i,ok){const o0=rec();const was=+((o0.sw[sc]||{}).w)||0;if(was===i)i=0;if(was===i)return;const rl=wRelied(sc);const dir=dirFull();
      // A(2): once a decision has relied on the weight, changing it needs the director too (she may enter their yes after talking)
      if(rl.length&&!ok&&dir&&!isMe(dir)){const u=ui();u.wpend={sc:String(sc),w:i};u.tab='sc';u.scOpen=String(sc);render();return}
      {const u=ui();u.wpend=null;const R=[...main.querySelectorAll('.hb-srow')].map(x=>x.dataset.sc),k=R.indexOf(String(sc));if(!(u.wnx&&u.wnx.sc===String(sc)))u.wnx=k<0?null:{sc:String(sc),a:R[k+1]||'',b:R[k-1]||''};
        u.wo=u.wo||{};if(u.wo[0]==null&&wOpen(o0,0))u.wo[0]=1;u.wo[i||0]=1;if(u.sf&&u.wof)u.wof[i||0]=1}
      mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};if(i)SW.w=i;else delete SW.w;const th=txH(sc);if(th&&i)SW.th=th;if(o.scored||rl.length)logIt(o,`Sc ${sc} weight ${was||'—'} → ${i||'—'}`,rl.length?`${dir&&!isMe(dir)?`Agreed with ${dir} · entered by ${meN()} after talking · `:''}${plural(rl.length,'decision')} relied on ${was||'—'}`:'Changed after scoring')});SQC=null},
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
    grp(t){const u=ui();const v=gOpen(t)?0:1;u.go[t]=v;render()},
    open(id){const u=ui();u.open=id==null?null:(u.open===id?null:id);if(u.open&&!isPh()&&u.ptab){/* the tab stays as she reads down the list */}else u.ptab='decide';u.rsc=null;u.rv='sc';u.full=null;u.delAsk=null;u.so=0;render()},
    goEl(id){const o=rec();const x=elOf(o,id);if(!x)return;page='Producer’s Brief';const u=ui();u.tab='el';u.open=id;u.ptab='decide';u.dept='';u.q='';u.ess=u.gaps=u.und=0;u.delAsk=null;u.so=0;u.go=u.go||{};u.go[x.tier||'']=1;render();const r=document.getElementById('be-'+id);if(r&&!isPh())r.scrollIntoView({block:'nearest'})},
    ptab(k){const u=ui();u.ptab=k;u.addLn=0;render()},
    newEl(){const u=ui();let id=null;mut(o=>{id=newEl(o).id},true);if(!id)return;u.open=id;u.ptab='decide';u.go=u.go||{};u.go['']=1;u.dept='';u.q='';u.ess=u.gaps=u.und=0;render();setTimeout(()=>{const i=main.querySelector('.hb-en');if(i){i.focus();i.select()}},50)},
    trayT(){const u=ui();u.tray=u.tray?0:1;render()},
    trayAdd(key){const u=ui();const TR=tray(rec()).filter(t=>!key||t.key===key);if(!TR.length)return;let id=null;u.go=u.go||{};u.go['']=1;
      if(key&&!isPh())u.ptab='decide';mut(o=>{TR.forEach(t=>{const m=t.make||{};const x=newEl(o,Object.assign({n:t.n,home:t.home,src:t.key,cw:m.cw!==undefined?m.cw:cwFor(t.home)},clone(m)));if(m.cw===undefined)x.cw=cwFor(t.home);id=x.id})},!!key);if(key){if(!isPh()){u.open=id;u.delAsk=null}render()}},
    trayDis(key,b){if(!key&&!conf(b))return;const K=key?[key]:tray(rec()).map(t=>t.key);if(!K.length)return;mut(o=>{o.sugNo=o.sugNo||{};K.forEach(k=>o.sugNo[k]=1)})},
    askAbove(v){const n=parseFloat(String(v).replace(/[$,]/g,''));mut(o=>{const was=o.askAbove;if(String(v).trim()===''||isNaN(n)||n<0){if(was==null)return false;delete o.askAbove}else{if(was===n)return false;o.askAbove=n}logIt(o,`Ask me above · ${was!=null?sqMoney(was):'none'} → ${o.askAbove!=null?sqMoney(o.askAbove):'none'}`,'')})},
    lock(k,v){if(!canEdit()||!safe(()=>GroveTL.setLock(k,v),false)){render();return}if((rec().locks||{})[k])mut(o=>{o.locks=Object.assign({},o.locks);delete o.locks[k]});else render()},
    // elements: decide
    set(id,k,v){elMut(id,(x,o)=>{if(k==='n'){const t=T(v);if(!t)return false;x.n=t;delete x.nA}else if(k==='home')x.home=v;else if(k==='cw'){x.cw=v;if(!v)x.their=false}else if(k==='their')x.their=!!v;
      else if(k==='ev'){const t=T(v);if((x.ev||'')===t)return false;x.ev=t||undefined}
      else if(k==='eth'){x.eth=!!v;if(x.eth){x.cw=dirFull()||x.cw||'the director';logIt(o,`${x.n} · flagged ethical or representational`,'')}}})},
    imp(id,i){elMut(id,x=>{x.imp=x.imp===i?null:i;delete x.impNo})},
    impAcc(id,i){elMut(id,x=>{x.imp=i;delete x.impNo})},
    impRej(id,i){elMut(id,x=>{x.impNo=i})},
    tier(id,t){elMut(id,(x,o)=>{if((x.tier||'')===t)return false;const was=x.tier||'Undecided';x.tier=t;logIt(o,`${x.n} · ${was} → ${t||'Undecided'}`,'')});{const u=ui();u.go=u.go||{};if(!u.go[t]){u.go[t]=1;render()}}},
    rqTyp(id,v){rqTyped[id]=v},
    rqAddB(id){const i=main.querySelector('.hb-pan input[aria-label="Add a requirement"]');if(!i)return;if(!T(i.value)){i.focus({preventScroll:true});return}GroveHat.rqAdd(id,i.value)},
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
    delAsk(id){ui().delAsk=id||null;if(id){const p=main.querySelector('.hb-pbody');if(p)p.scrollTop=0}render();if(id){const b=main.querySelector('.hb-ask1 .gq-btn:last-child');if(b)b.focus({preventScroll:true})}},
    del(id,b){if(b&&!conf(b))return;ui().delAsk=null;mut(o=>{const x=elOf(o,id);if(!x)return false;{const m=/^set:(.+)$/.exec(x.src||'');const D=m&&sdSets();const st=D&&D.sets.find(z=>z.k===m[1]);if(st){o.sdN=Object.assign({},o.sdN);o.sdN[st.k]=st.L.map(n=>n.id)}}o.el=o.el.filter(y=>y.id!==id);o.el.forEach(y=>{y.srv.el=(y.srv.el||[]).filter(z=>z!==id)});if(x.src)o.sugNo[x.src]=1;logIt(o,`${x.n} · deleted`,'')});ui().open=null},
    // serves
    srvAdd(id,v){if(!v)return;const [k,...r]=v.split(':');const val=r.join(':');elMut(id,x=>{const L=x.srv[k]=x.srv[k]||[];if(L.includes(val))return false;L.push(val)})},
    srvDel(id,key,b){if(!conf(b))return;const [k,...r]=key.split(':');const val=r.join(':');elMut(id,x=>{x.srv[k]=(x.srv[k]||[]).filter(z=>z!==val);x.srvNo=[...new Set((x.srvNo||[]).concat([key]))]})},
    srvAcc(id,key){GroveHat.srvAdd(id,key)},
    srvAll(id,y){const o0=rec();const x0=elOf(o0,id);if(!x0)return;const K=srvSug(o0,x0).map(z=>z[0]).filter(k=>/^sc:/.test(k));if(!K.length)return;elMut(id,x=>{if(y)x.srv.sc=[...new Set((x.srv.sc||[]).concat(K.map(k=>k.slice(3))))];else x.srvNo=[...new Set((x.srvNo||[]).concat(K))]})},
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
    print(){BPR=0;return GrovePrint.job(async()=>{const x=prSrc();if(!x.h){toast('Nothing to print yet');return}if(ON())render();await GrovePrint.print(()=>x)})},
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
    openItems(id){const L=openFor(id);const d=L.d.slice().sort(cmpD(sqRun()))[0];if(d)SQM=d.id;GroveHat.openSqueeze();
      // only a Quick Fix is open: Decide, with that Quick Fix in view, whatever tab The Squeeze was left on
      if(!d&&L.q.length){const q=L.q[0];const u=sq();u.tab='d';u.p.d=isPh()?null:u.p.d;const k='qf'+['Today','Next 48 Hours','This Week','Later'].indexOf(qBand(q));u.col[k]=1;u.qa=u.qa||{};u.qa[k]=1;render();setTimeout(()=>{const r=main.querySelector(`.zqk input[data-id="${CSS.escape(q.id)}"]`);if(r){r.scrollIntoView({block:'center'});r.focus({preventScroll:true})}},60)}},
    openSqueeze(){const m=SQM;SQM=null;safe(()=>{sq().fp=null});if(m){const s=sq();s.tab='d';s.p.d=[{k:'dec',id:m}];s.ptab.d='decide'}if(ON()){page='The Squeeze';render();if(!m)awJump()}else{AWNO=!!m;GroveShell.tool('hat','The Squeeze');AWNO=false}},
    vfIn(){SQC=null;if(ON())soon();else sqBadgeSoon()},
    // P18: the Hub and the stage pages draw the header too, so they ask for the count (worked out a moment later, painted at once if known)
    badge(){if(typeof PROD!=='undefined'&&PROD){sqBadgeSoon(1);return}clearTimeout(SQBT);SQBT=setTimeout(()=>{try{const h=window.GroveShell&&GroveShell.handle&&GroveShell.handle();if(!h||!h.canSee('hat'))return;
      const n=GroveBoard.peek(h,()=>sqWait(sqRun()).length);if(n==null)return;
      document.querySelectorAll('.gstg .hat,.gtop .hat').forEach(b=>{const t=`<span class="hpl">Producer </span>Hat${n?` <span class="hct">${n}</span>`:''}`;if(b.dataset.sq!==t){b.dataset.sq=t;b.innerHTML=t}b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();GroveHat.openSqueeze()}})}catch(x){}},400)},ciList:()=>ciList(sqRun(true)),ciPin(key){delete SQT.ci[key];SQT.ci=Object.assign({[key]:'ask'},SQT.ci);render()},
    count:()=>safe(()=>sqCount(),0),p3:{brief:id=>{const C=sqRun(true);const d=C.D.find(x=>x.id===id);return d?briefData(C,d):null},inbox:()=>inbox(),sent:id=>sentOf(id),resp:()=>RL.L.slice(),member:n=>memberFor(n),rep:full=>repSrc(!!full)().h,db:id=>dbSrc(id)().h},squeeze:()=>{const C=sqRun(true);return {decisions:C.D,quick:C.Q,rec:C.s,cont:contOf(C)}},
        _reqSug:id=>{const o=rec();const x=elOf(o,id);return x?reqSug(x,o):[]},_suggest:sc=>suggest(sc,rec()),_tray:()=>tray(rec()),_links:id=>{const x=elOf(rec(),id);return x?links(x):[]},_touches:id=>{const o=rec();const x=elOf(o,id);return x?touches(o,x):[]},_ui:()=>ui()};
  {const S0=window.GroveShell;if(S0&&S0.toolChrome&&!S0._sqHook){const tc0=S0.toolChrome;S0.toolChrome=function(){const r=tc0.apply(this,arguments);if(ON()){try{sqBadge()}catch(x){}}else sqBadgeSoon(1);return r};S0._sqHook=1}}
})();
