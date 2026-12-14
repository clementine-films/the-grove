/* The Grove · Producer Hat · part 1: the Producer's Brief (rebuilt Dec 14 to the agreed mock, design/producer-brief/mock.html).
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
  function put(o){const h=H();if(!h||!canEdit())return false;return h.put('phb',{t:'phb',ar:'hat',w:['hat'],d:o})}
  function mut(fn,quiet){if(!canEdit()){toast('You can view the Producer’s Brief, not change it');return}const o=rec();if(fn(o)===false)return;put(o);if(!quiet)soon()}
  const logIt=(o,t,why)=>{o.log=(o.log||[]);o.log.unshift({at:Date.now(),t,why:why||''});o.log=o.log.slice(0,400)};
  const elOf=(o,id)=>o.el.find(x=>x.id===id);

  // ---------- facts from the production
  const SCN=()=>typeof S!=='undefined'&&S?S:{};
  const scKeys=()=>{const ks=Object.keys(SCN());return typeof scCmp==='function'?ks.sort(scCmp):ks.sort((x,y)=>parseFloat(x)-parseFloat(y)||x.localeCompare(y))};
  const tc=s=>String(s).toLowerCase().replace(/(^|[\s(–-])([a-z])/g,(m,p,c)=>p+c.toUpperCase()).replace(/\b(A|An|The|Of|And|In|On|At|To)\b/g,(m,x,i)=>i?x.toLowerCase():x).replace(/’S\b|'S\b/g,m=>m.toLowerCase());
  const scSet=sc=>tc(T((SCN()[sc]||{}).set||''))||'Scene '+sc;
  const scSet2=sc=>scSet(sc).replace(/\s+–\s+/g,' · ');
  const BRD=()=>typeof BOARD!=='undefined'&&BOARD?BOARD:{};
  const dayKeys=()=>{const D=typeof DAYS!=='undefined'&&DAYS?DAYS:{};return Object.keys(D).sort((x,y)=>((D[x]||{}).iso||'').localeCompare((D[y]||{}).iso||'')||parseFloat(x)-parseFloat(y))};
  const dayNum=k=>dayKeys().indexOf(String(k))+1;
  const dayName=k=>`Day ${dayNum(k)||k}`;
  function scDay(sc){const B=BRD();for(const d in B)if((B[d]||[]).some(r=>r&&r.t==='STRIP'&&String(r.sc)===String(sc)))return d;return null}
  const dayScs=d=>((BRD()[d]||[]).filter(r=>r&&r.t==='STRIP').map(r=>String(r.sc))).filter(sc=>SCN()[sc]);
  const castKeys=()=>Object.keys(typeof CAST!=='undefined'&&CAST?CAST:{}).sort((x,y)=>parseFloat(x)-parseFloat(y));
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
  const isNYU=()=>{const s=doc().settings||{};return s.school==='NYU'};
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
  const ndScs=n=>String(n.sc||'').split(/[,\s]+/).map(T).filter(s=>SCN()[s]);
  const cands=()=>recs(/^cand~/).map(r=>Object.assign({id:r.id},r.d||{}));
  const scouts=()=>recs(/^scand~/).map(r=>Object.assign({id:r.id},r.d||{}));
  const castcfg=()=>safe(()=>H().get('castcfg').d,{})||{};
  const ROUNDS=['Reached out','Audition','Callback','Offer','Confirmed'];
  const castNow=ck=>{const c=cands().find(x=>(x.roles||[]).includes('c:'+ck)&&((x.st||{})['c:'+ck]||{}).round===4&&!((x.st||{})['c:'+ck]||{}).out);return c||null};
  const castSecond=ck=>{const L=cands().filter(x=>(x.roles||[]).includes('c:'+ck)&&!((x.st||{})['c:'+ck]||{}).out);const c=L.find(x=>+((x.st||{})['c:'+ck]||{}).choice===2);return c||null};
  const clears=()=>recs(/^clc~/).map(r=>Object.assign({id:r.id},r.d||{}));
  const canMoney=()=>{const h=H();return !!(h&&window.GroveBB&&h.canSee('budget')&&h.sensLevel('money')!=='n')};

  // ---------- budget lines (read from Budget & Books; nothing typed twice)
  const BBready=()=>{if(!canMoney())return false;const C=safe(()=>GroveBB.chart(),{})||{};if(!Object.keys(C).length){if(!BBready._ld){BBready._ld=1;safe(()=>GroveBB.load&&GroveBB.load().then(soon))}return false}return true};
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
    const z=l.r;const n=v=>{const x=safe(()=>GroveBB.ev(v,g),null);return x==null?(v===''||v==null?1:+v||0):x};const r=safe(()=>GroveBB.num(z.r),null);
    if(r==null)return {t:0,unp:true,allow:z.u==='Allow'};return {t:Math.round(n(z.a)*n(z.x)*r*100)/100,allow:z.u==='Allow'}}
  const lineLabel=l=>l.sub?`${l.pd} › ${l.d||'Item'}`:(l.d&&!/^(shoot|prep|wrap)$/i.test(l.d)?l.d:(l.per?`${l.per} · ${l.d}`:l.d||'Line'));
  const words=s=>T(String(s).replace(/\(.*?\)/g,'')).toLowerCase();
  // the lines an element depends on: [{key,how,line,cand}] (cand = a choice waiting for her pick)
  function links(x,LS){LS=LS||allLines();if(!LS.length)return [];const out=[];const seen=new Set();const no=new Set(x.lnNo||[]);
    const add=(l,how)=>{if(!l||seen.has(l.key)||no.has(l.key))return;seen.add(l.key);out.push({key:l.key,how,line:l})};
    (x.ln||[]).forEach(k=>{const key=k.sub?k.id+'~'+k.sub:k.id;const l=LS.find(z=>z.key===key);if(l)add(l,k.pick?'pick':'hand');else if(!no.has(key)){seen.add(key);out.push({key,how:'gone',line:{key,a:k.a,id:k.id,sub:k.sub,d:k.d||'Line',r:{}}})}});
    (x.nd||[]).forEach(id=>LS.filter(l=>l.nd===id).forEach(l=>add(l,'nd')));
    if(x.ck){const c=(typeof CAST!=='undefined'&&CAST[x.ck])||{};const nm=[T(c.actor),T(c.ch)].filter(Boolean).map(s=>s.toLowerCase());
      LS.filter(l=>l.per&&nm.some(n=>l.per.toLowerCase().includes(n))).forEach(l=>add(l,'person'));
      const act=T(c.actor).toLowerCase();if(act)LS.filter(l=>!l.per&&l.d.toLowerCase().includes(act)).forEach(l=>add(l,'name'))}
    if(x.pid){const nm=T(x.n.split('·').pop()).toLowerCase();if(nm.length>3)LS.filter(l=>l.per&&l.per.toLowerCase().includes(nm)).forEach(l=>add(l,'person'))}
    if(x.lk){const k=String(x.lk).toLowerCase();LS.filter(l=>l.d.toLowerCase().startsWith(k)).forEach(l=>add(l,'loc'))}
    if(!x.ck&&!x.pid&&!x.lk){const w=words(x.n);if(w.length>=4){const hit=LS.filter(l=>!seen.has(l.key)&&!no.has(l.key)&&l.d&&(words(l.d)===w||words(l.d).includes(w)||(words(l.d).length>=5&&w.includes(words(l.d))&&!/^(shoot|prep|wrap|gas|allowance)$/i.test(l.d))));
      const exact=hit.filter(l=>words(l.d)===w);
      if(exact.length===1)add(exact[0],'name');else if(hit.length===1)add(hit[0],'name');else if(hit.length>1){const pk=(x.lnPick||{})[w];const ch=pk&&hit.find(l=>l.key===pk);if(ch)add(ch,'pick');else{const k='?'+w;if(!no.has(k))out.push({key:k,how:'uns',cand:hit})}}}}
    return out}
  // who holds each line: the most specific element whose home department matches the line's account department
  let HOLD=null,HOLDat=0;
  function holdsOf(o){const LS=allLines();const M={};const L={};
    for(const x of o.el){L[x.id]=links(x,LS);for(const k of L[x.id]){if(k.how==='uns'||k.how==='gone')continue;if(acctDept(k.line.a)!==x.home)continue;
      const sc=(k.line.sub?3:0)+({nd:2,person:2,hand:2,pick:2,loc:1,name:1}[k.how]||0);const cur=M[k.key];
      if(!cur||sc>cur.sc||(sc===cur.sc&&L[x.id].length<L[cur.el].length))M[k.key]={el:x.id,sc}}}
    return {M,L}}
  function holds(){const o=rec();const now=Date.now();if(HOLD&&now-HOLDat<400)return HOLD;HOLD=holdsOf(o);HOLD.o=o;HOLDat=now;return HOLD}
  const known=x=>{let s=0,any=false;(x.nd||[]).forEach(id=>{const v=safe(()=>GroveBB.num(nMoney(id).est),null);if(v!=null){s+=v;any=true}});return any?s:null};
  const isShared=(x,k)=>(k.how==='hand'||k.how==='pick')&&!k.line.sub&&!k.line.hasSub&&!words(k.line.d).includes(words(x.n))&&!(x.nd||[]).includes(k.line.nd);

  // ---------- the kinds of change (fixed set, grouped by category)
  const CATS=['Story and words','People','Coverage','Place','Time and light','Action, props and hazards','Sound and music'];
  const KINDS=[
    ['trim','Trim lines or action',0,'d'],['cut','Cut the scene',0,'d'],['combine','Combine two scenes',0,'d'],['fold','Fold a cut scene’s beat into another',0,'d'],['after','Show the aftermath',0,'d'],['call','Make it a call',0,'d'],['fewdays','Fewer story days',0,'d'],['vo','Play it as VO',0,'d',1],
    ['merge','Merge or drop a minor character',1,'d'],['fewer','Fewer people in the scene',1,'d'],['crowd','Thin the crowd',1,'m'],['older','Older actor for a child’s role',1,'d'],['animal','Animal off screen',1,'d'],
    ['setups','Fewer setups',2,'p'],['cheat','Cheat the reverse',2,'p'],['oneside','Shoot one side first',2,'p'],['double','Swap for a double on the risky beat',2,'p'],['pickup','Send part to a pickup',2,'p'],
    ['restage','Re-stage',3,'m'],['inside','Bring it inside',3,'m'],['corner','Shrink the set to its corner',3,'m'],['useset','Use a set we already have',3,'m'],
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
    if(tg.includes('stunts'))add('after','','Stunt tag'),add('double','','Stunt tag');
    if(tg.includes('weapons')||tg.includes('fire'))add('hear','',tg.includes('weapons')?'Weapon tag':'Fire tag');
    if(tg.includes('vehicles'))add('park','','Moving vehicle tag');
    if(tg.includes('water'))add('docked','','Water tag');
    if(tg.includes('animals'))add('animal','','Animal tag');
    if(tg.includes('minors'))add('older','','Minor tag');
    if(isNYU()&&safe(()=>GroveSpecial.scLevel(sc),0)>=2)add('lower','',`NYU Level ${GroveSpecial.scLevel(sc)}`);
    const bg=Math.max(+s.bg||0,parseInt(String((s.d||{})['Background']||(s.d||{})['Extras']||'').match(/\d+/)||0,10));if(bg>=4)add('crowd','',`${bg} background`);
    if(s.loc&&scKeys().filter(k=>(SCN()[k]||{}).loc===s.loc).length===1)add('useset','','Only scene at its location');
    own().filter(K=>K.when&&K.when!=='never').forEach(K=>{if(trig(K.when,sc,s,tg,w))add(K.k,'',K.n+' · yours')});
    const SW=o.sw[sc]||{};const had=new Set((SW.ch||[]).map(c=>c.k));return out.filter(x=>!(SW.sug||{})[x.key]&&!had.has(x.k))}
  const TRIG=[['stunt','Stunt, fight or special-scene tag'],['turn','Turnaround over 12 hours'],['onecast','One actor called for one scene'],['bg','Background in the scene'],['oneloc','Location used for one scene'],['weather','Exterior scene'],['power','Power over a circuit or generator'],['risk','Driving, water, minor or animal tag'],['level','The scene raises the NYU level'],['music','Source music in the scene'],['low','Weight 1 or 2']];
  function trig(k,sc,s,tg,w){if(k==='stunt')return tg.includes('stunts');if(k==='bg')return /\d/.test(String((s.d||{})['Background']||''))||+s.bg>0;if(k==='oneloc')return !!s.loc&&scKeys().filter(x=>(SCN()[x]||{}).loc===s.loc).length===1;
    if(k==='risk')return ['vehicles','water','minors','animals'].some(x=>tg.includes(x));if(k==='level')return isNYU()&&safe(()=>GroveSpecial.scLevel(sc),0)>=2;if(k==='low')return w>0&&w<=2;if(k==='weather')return /EXT/.test(s.ie||'');
    if(k==='turn')return turns(sc);if(k==='onecast')return (s.cast||[]).some(c=>scKeys().filter(x=>((SCN()[x]||{}).cast||[]).map(String).includes(String(c))).length===1);if(k==='music')return /music|song|radio/i.test(JSON.stringify(s.d||{})+scriptOf(sc));return false}

  // ---------- elements: importance, gaps, what it serves, departments, status
  const scW=(o,sc)=>+((o.sw[sc]||{}).w)||0;
  const dayW=(o,d)=>Math.max(0,...dayScs(d).map(sc=>scW(o,sc)));
  function sugImp(o,x,seen){seen=seen||{};if(seen[x.id])return null;seen[x.id]=1;let best=null,from='';const s=x.srv||{};
    (s.sc||[]).forEach(sc=>{const w=scW(o,sc);if(w&&(best==null||w>best)){best=w;from=`Sc ${sc} · weight ${w}`}});
    (s.day||[]).forEach(d=>{const w=dayW(o,d);if(w&&(best==null||w>best)){const sc=dayScs(d).find(k=>scW(o,k)===w);best=w;from=`${dayName(d)} · sc ${sc} is weight ${w}`}});
    (s.el||[]).forEach(id=>{const y=elOf(o,id);if(!y)return;const w=impOf(o,y,seen);if(w!=null&&(best==null||w>best)){best=w;from=y.n}});
    return best==null?null:{w:best,from}}
  function impOf(o,x,seen){if(x.imp!=null)return +x.imp;const s=sugImp(o,x,seen);return s?s.w:null}
  const essN=x=>(x.req||[]).filter(r=>r.lv==='E').length;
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
    if(x.lk){if(safe(()=>scouts().some(s=>s.loc===x.lk&&(s.pwr||[]).length),false))put('ELECTRIC','Scouted power');put('TRANSPORTATION','Travel plan')}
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
  // suggested requirements (dotted until accepted), from facts only
  function reqSug(x){const out=[];const no=new Set(x.reqNo||[]);const have=new Set((x.req||[]).map(r=>r.sg).filter(Boolean));const add=(k,n,why)=>{if(!no.has(k)&&!have.has(k))out.push({k,n,why})};
    if(x.ck){const R=(castcfg().roles||{})['c:'+x.ck]||{};if(T(R.age))add('cast:age','Age '+T(R.age),'From the Casting breakdown');
      String(R.req||'').split(/(?<=[.;])\s+/).map(T).filter(Boolean).forEach((s,i)=>add('cast:req:'+i,s.replace(/\.$/,''),'From the Casting breakdown'))}
    if(x.lk||x.srv.sc.length&&x.home==='LOCATIONS')(x.srv.sc||[]).forEach(sc=>{const s=SCN()[sc]||{};const dn=String(s.dn||'').toUpperCase();if(/DUSK|DAWN|MAGIC|SUNSET|SUNRISE/.test(dn)){const d=scDay(sc);add('light:'+sc,`Sc ${sc} ${dn.toLowerCase()} light${d?', '+dayName(d):''}`,'From the Board · real light')}});
    return out}
  // Plan B candidates from facts
  function pbSug(o,x){if((x.pb||{}).k)return null;if(x.ck){const c=castSecond(x.ck);if(c)return `${c.name} · ranked second in Casting`}
    if(x.lk){const lk=String(x.lk).toLowerCase();const sets=new Set(locScs(x.lk).map(sc=>T((SCN()[sc]||{}).set)));const c=scouts().find(z=>z.stage==='On Hold'&&(z.sets||[]).some(s=>sets.has(T(s))));if(c)return `${c.name} · On Hold in Scouting`}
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
    clears().filter(c=>c.kind==='Music'&&!c.cutOut).forEach(c=>add('clc:'+c.id,{n:c.n,home:'MUSIC',src:`Clearances · ${c.plan||'Music'}`,make:{clc:c.id,srv:{sc:String(c.sc||'').split(/[,\s]+/).map(T).filter(s=>SCN()[s])}}}));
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
  let rqTyped={};

  // ---------- small pieces
  const pips=(w,cls,sug,title)=>`<span class="hb-pip ${w==null?'none':''} ${cls||''}" title="${e(title||'')}">${[1,2,3,4,5].map(i=>`<i class="${w!=null&&i<=w?(sug?'s':'f'):''}"></i>`).join('')}</span>`;
  const kd=t=>`<i class="hb-k ${tcls(t)}"></i>`;
  const dtag=d=>`<span class="hb-dep">${e(d)}</span>`;
  // department icons: on the sub-labels only (row tags stay text)
  const DICON={'STORY':'<path d="M8 4v10M8 4C6 3 4 3 2 3.5v10C4 13 6 13 8 14c2-1 4-1 6-.5v-10C12 3 10 3 8 4"/>','CAST':'<circle cx="8" cy="5" r="2.5"/><path d="M3 14c0-3 2.2-5 5-5s5 2 5 5"/>','PRODUCTION':'<path d="M2 7h12v7H2zM2 7l11.5-3.5M6 5.8l1.2-2.6M10 4.6l1.2-2.6"/>','ART DEPARTMENT':'<path d="M8 2a6 6 0 100 12c1 0 1.5-.7 1.5-1.5S9 11 9 10.2 9.8 9 10.8 9H12a2 2 0 002-2C14 4.2 11.3 2 8 2z"/><circle cx="5" cy="7" r=".8"/><circle cx="8" cy="5" r=".8"/>','SET DRESSING':'<path d="M2 7v6h12V7M4 7V4h8v3M2 10h12"/>','PROPS':'<path d="M8 2l6 3v6l-6 3-6-3V5zM2 5l6 3 6-3M8 8v6"/>','CAMERA':'<path d="M2 5h9v7H2zM11 8l3-2v6l-3-2"/>','ELECTRIC':'<path d="M9 1L3 9h4l-1 6 6-8H8z"/>','GRIP':'<path d="M10 2a3 3 0 00-2.8 4L2 11.2 4.8 14 10 8.8A3 3 0 0014 6l-2 1-1.5-1.5 1-2A3 3 0 0010 2z"/>','SOUND':'<rect x="6" y="2" width="4" height="7" rx="2"/><path d="M4 8a4 4 0 008 0M8 12v2M6 14h4"/>','VFX':'<path d="M8 2v12M2 8h12M4 4l8 8M12 4l-8 8"/>','CATERING & CRAFTY':'<path d="M3 5h8v5a3 3 0 01-3 3H6a3 3 0 01-3-3zM11 6h1.5a1.5 1.5 0 010 3H11"/>','WARDROBE':'<path d="M6.5 3.5A1.5 1.5 0 118 5v1l-6 5h12L8 6"/>','HAIR & MAKEUP':'<circle cx="4" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><path d="M5.5 10.5L12 2M10.5 10.5L4 2"/>','LOCATIONS':'<path d="M8 14s-5-4.5-5-8a5 5 0 0110 0c0 3.5-5 8-5 8z"/><circle cx="8" cy="6" r="1.8"/>','TRANSPORTATION':'<path d="M1 4h9v7H1zM10 7h3l2 2v2h-5"/><circle cx="4" cy="12.5" r="1.5"/><circle cx="12" cy="12.5" r="1.5"/>','STUNTS':'<path d="M8 2l6.5 11h-13zM8 6v3.5M8 11.5v.2"/>','POST':'<path d="M2 3h12v8H2zM6 14h4M8 11v3"/>','MUSIC':'<path d="M6 12V3l7-1.5v9"/><circle cx="4.5" cy="12" r="1.5"/><circle cx="11.5" cy="10.5" r="1.5"/>','DISTRIBUTION':'<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c2 2 2 10 0 12M8 2c-2 2-2 10 0 12"/>'};
  const dIcon=d=>DICON[d]?`<svg class="hb-di" viewBox="0 0 16 16" aria-hidden="true">${DICON[d]}</svg>`:'';
  const amb=(o,sc)=>scW(o,sc)>=4&&!((o.sw[sc]||{}).ch||[]).length;

  // ---------- Scenes tab
  function scenesHTML(o,ed){const ks=scKeys();if(!ks.length)return `<div class="hempty">Scenes come from the Schedule.</div>`;const u=ui();
    const hiN=ks.filter(sc=>scW(o,sc)>=4).length,amN=ks.filter(sc=>amb(o,sc)).length;
    const R=ks.filter(sc=>!u.sf||(u.sf==='hi'?scW(o,sc)>=4:amb(o,sc)));
    const chip=(v,t)=>`<button type="button" class="hb-chip ${u.sf===v?'on':''}" onclick="GroveHat.sf(${a(v)})">${t}</button>`;
    const sc0=o.scored;
    let h=`<div class="hb-sch">${sc0?`<span class="hb-tag bk">Scored with ${e(sc0.dir||dirN())} · ${e(atS(sc0.at))}</span>${ed?`<button type="button" class="btn s" onclick="GroveHat.scored(false,this)">Clear</button>`:''}`:ed?`<button type="button" class="btn" onclick="GroveHat.scored(true)">Mark as scored with ${e(dirN())}</button>`:''}
      <span class="hb-scf">${chip('',`All · ${ks.length}`)}${chip('hi',`Weight 4–5 · ${hiN}`)}${chip('amb',`Nothing agreed · ${amN}`)}</span></div>
      <div class="hb-sum ${u.sum?'op':''}"><button type="button" class="hb-sh" onclick="GroveHat.sumT()">Scenes by weight<span class="hb-sm">${ks.length} scenes · ${hiN} at weight 4–5 · ${amN} with nothing agreed</span></button>
      ${u.sum?[5,4,3,2,1].map(w=>{const g=ks.filter(sc=>scW(o,sc)===w);return `<div class="hb-sumr"><span class="hb-wl" title="${e(WM[w][1])}">${pips(w)} ${w} · ${WM[w][0]}</span><span class="hb-wc">${g.length} scene${g.length===1?'':'s'}</span><div>${g.length?g.map(sc=>`<button type="button" class="hb-scc ${amb(o,sc)?'amb':''} ${u.scOpen===sc?'on':''}" onclick="GroveHat.scJump(${a(sc)})">Sc ${e(sc)} · ${e(scSet2(sc))}${amb(o,sc)?' · nothing agreed':''}</button>`).join(''):'<span class="hb-wc">None</span>'}</div></div>`}).join('')+(()=>{const g=ks.filter(sc=>!scW(o,sc));return g.length?`<div class="hb-sumr"><span class="hb-wl">${pips(null)} Not weighed</span><span class="hb-wc">${g.length} scene${g.length===1?'':'s'}</span><div>${g.map(sc=>`<button type="button" class="hb-scc ${u.scOpen===sc?'on':''}" onclick="GroveHat.scJump(${a(sc)})">Sc ${e(sc)} · ${e(scSet2(sc))}</button>`).join('')}</div></div>`:''})():''}</div>
      <div class="hb-sth"><span>Scene</span><span>Weight</span><span>Why it matters</span><span>Must land</span><span>Changes agreed ahead</span><span></span></div>`;
    h+=R.length?'':'<div class="hb-none">No scenes with this filter.</div>';
    h+=R.map(sc=>{const SW=o.sw[sc]||{};const w=scW(o,sc);const d=scDay(sc);const sug=suggest(sc,o);const A=amb(o,sc);
      return `<div class="hb-srow ${A?'amb':''} ${u.scOpen===sc?'op':''}" data-sc="${e(sc)}" onclick="GroveHat.sc(${a(sc)})"><div class="hb-sn"><b>Sc ${e(sc)}</b><span>${e(scSet2(sc))}</span>${d?`<span>${e(dayName(d))}</span>`:''}</div>
        <div>${wPips(sc,w,ed,'')}</div><div>${e(SW.why||'')}</div><div><ul class="hb-ml">${(SW.land||[]).filter(Boolean).map(l=>`<li>${e(l)}</li>`).join('')}</ul></div>
        <div>${(SW.ch||[]).map(c=>chChip(c)).join('')}${sug.map(x=>`<span class="hb-cx sg">${e(kindOf(x.k).n)}${x.det?' · '+e(x.det):''}</span>`).join('')}${A?'<span class="hb-cx am">Nothing agreed yet</span>':''}</div></div>`}).join('');
    return h}
  function wPips(sc,w,ed,cls){return `<span class="hb-pip hb-sw ${cls}">${[1,2,3,4,5].map(i=>`<button type="button" class="${i<=w?'f':''}" ${ed?`onclick="event.stopPropagation();GroveHat.w(${a(sc)},${i})"`:'disabled'} title="${i} · ${e(WM[i][0])}. ${e(WM[i][1])}" aria-label="Sc ${e(sc)} weight ${i}"></button>`).join('')}</span>`}
  function chChip(c,sc,ed){const K=kindOf(c.k);return `<span class="hb-cx">${e(K.n)}${c.det?' · '+e(c.det):''}${c.rw?` <span class="hb-rw">Rewrite needed · ${e(dirN())}</span>`:''}${ed?` <button type="button" class="hb-x" aria-label="Remove ${e(K.n)}" onclick="GroveHat.chDel(${a(sc)},${a(c.id)},this)">✕</button>`:''}</span>`}
  function scPanel(o,sc,ed){const SW=o.sw[sc]||{};const w=scW(o,sc);const d=scDay(sc);const sug=suggest(sc,o);const els=o.el.filter(x=>(x.srv.sc||[]).includes(sc));const land=(SW.land||[]).filter(Boolean);const u=ui();
    const opts=CATS.map(cat=>`<optgroup label="${e(cat)}">${KINDS.filter(k=>k.cat===cat).map(k=>`<option value="${k.k}">${e(k.n)}</option>`).join('')}${own().filter(k=>k.cat===cat).map(k=>`<option value="${e(k.k)}">${e(k.n)} · yours</option>`).join('')}</optgroup>`).join('');
    const nl=land.length?land:[''];
    const cl=safe(()=>typeof scCell==='function'?scCell(SCN()[sc]):null,null);const hs=cl?` style="background:${e(cl.bg)};color:${e(cl.fg)}"`:'';
    return `<aside class="hb-pan" data-scp="${e(sc)}"><div class="hb-phd"${hs}><button type="button" class="btn s hb-back" onclick="GroveHat.sc(null)">‹ All scenes</button><h2>Sc ${e(sc)} · ${e(scSet2(sc))}</h2>${d?`<span class="hb-dday">${e(dayName(d))}</span>`:''}<button type="button" class="btn s" aria-label="Close" onclick="GroveHat.sc(null)">✕</button></div>
      <div class="hb-ptabs"><button type="button" class="${u.stab!=='script'?'on':''}" onclick="GroveHat.stab('decide')">Decide</button><button type="button" class="${u.stab==='script'?'on':''}" onclick="GroveHat.stab('script')">Script</button></div>
      <div class="hb-pbody">${u.stab==='script'?scScript(sc):`
      <div class="hb-fd"><h4>Weight</h4><div class="hb-irow">${wPips(sc,w,ed,'big')}${w?`<span class="hb-mean">${w} · ${WM[w][0]}. ${e(WM[w][1])}</span>`:''}</div></div>
      <div class="hb-fd"><h4>Why it matters</h4><div class="hb-inl"><input type="text" aria-label="Sc ${e(sc)} why it matters" value="${e(SW.why||'')}" ${ed?'':'disabled'} onchange="GroveHat.why(${a(sc)},this.value)"></div></div>
      <div class="hb-fd"><h4>Must land <span class="hb-h4n">· 1 to 3 lines</span></h4>${nl.map((l,i)=>`<div class="hb-mlr"><input aria-label="Sc ${e(sc)} must land ${i+1}" value="${e(l)}" ${ed?'':'disabled'} onchange="GroveHat.land(${a(sc)},${i},this.value)">${ed&&land.length>1?`<button type="button" class="btn s" aria-label="Remove must land ${i+1}" onclick="GroveHat.landDel(${a(sc)},${i})">✕</button>`:''}</div>`).join('')}${ed&&land.length&&land.length<3&&!u['ml'+sc]?`<button type="button" class="btn s" onclick="GroveHat.landAdd(${a(sc)})">+ Add a line</button>`:''}${u['ml'+sc]&&land.length<3?`<div class="hb-mlr"><input aria-label="Sc ${e(sc)} must land ${land.length+1}" value="" onchange="GroveHat.land(${a(sc)},${land.length},this.value)"></div>`:''}</div>
      <div class="hb-fd"><h4>Elements serving this scene</h4><div class="hb-elk">${els.length?els.map(x=>`<button type="button" class="hb-lk" onclick="GroveHat.goEl(${a(x.id)})">${e(x.n)}</button>`).join(' · '):'None yet'}</div></div>
      <div class="hb-fd"><h4>Changes agreed ahead</h4>${(SW.ch||[]).length?(SW.ch||[]).map(c=>`<div class="hb-sgr">${chChip(c)}${ed?`<span class="hb-r"><button type="button" class="btn s" onclick="GroveHat.chDel(${a(sc)},${a(c.id)},this)">Remove</button></span>`:''}</div>`).join(''):'<div class="hb-b">Nothing agreed yet.</div>'}</div>
      ${sug.length?`<div class="hb-fd"><h4>The Grove suggests</h4>${sug.map(x=>`<div class="hb-sgr"><span class="hb-cx sg">${e(kindOf(x.k).n)}${x.det?' · '+e(x.det):''}</span><span class="hb-why">${e(x.why)}</span>${ed?`<span class="hb-r"><button type="button" class="btn s" onclick="GroveHat.sugAcc(${a(sc)},${a(x.key)})">Accept</button><button type="button" class="btn s" onclick="GroveHat.sugRej(${a(sc)},${a(x.key)})">Reject</button></span>`:''}</div>`).join('')}</div>`:''}
      ${ed?`<div class="hb-fd"><h4>Add a change agreed with ${e(dirFull()||'the director')}</h4><div class="hb-inl"><select aria-label="Kind of change" id="hbChK"><option value="">Kind of change…</option>${opts}<option value="__own">+ Your own change…</option></select><input type="text" aria-label="Change detail" id="hbChD" placeholder="Detail"></div>
        <div class="hb-inl"><label class="hb-tog"><input type="checkbox" id="hbChR"> Needs new words</label><button type="button" class="btn bk" style="margin-left:auto" onclick="GroveHat.chAdd(${a(sc)})">Add</button></div></div>`:''}
      ${u.ownEd?ownHTML(sc):''}`}</div></aside>`}
  function scScript(sc){const B=blocks(scriptOf(sc));return `<div class="hb-fd"><h4>Script</h4>${B.length?`<div class="hb-scp">${B.map(b=>`<div class="sp-${b.k}">${e(b.t)}</div>`).join('')}</div>`:'<div class="hb-b">No script text for this scene.</div>'}</div>`}

  // ---------- Elements tab
  function visible(o){const u=ui();const q=T(u.q).toLowerCase();return o.el.filter(x=>(!q||x.n.toLowerCase().includes(q))&&(!u.ess||essN(x)>0)&&(!u.gaps||gap(x))&&(!u.und||!x.tier))}
  function lockStrip(o,ed){const L=[['script','Script lock'],['loc','Location lock'],['sched','Schedule lock']];
    // fill by state: locked = black · within 7 days = amber · later or no date = white
    const days=v=>{const d=D0(v),t=D0(today());return d&&t?Math.round((d-t)/864e5):null};
    return `<div class="hb-lks">${L.map(([k,n])=>{const v=(o.locks||{})[k]||'';const past=v&&v<=today();const dd=v?days(v):null;const soon=v&&!past&&dd!=null&&dd<=7;
      return `<div class="${past?'lk-done':soon?'lk-soon':''}"><b>${n}</b>${v?(past?`<span class="hb-done">✓ ${e(dS(v))}</span>`:soon?`<span class="hb-done">${e(dS(v))} · ${dd===1?'tomorrow':`in ${dd} days`}</span>`:`<span class="hb-fut">${e(dS(v))} · checks again</span>`):''}${ed?`<input type="date" aria-label="${n} date" value="${e(v)}" onchange="GroveHat.lock('${k}',this.value)">`:''}</div>`}).join('')}</div>`}
  function elementsHTML(o,ed){const u=ui();const V=visible(o);const used=[...new Set(o.el.flatMap(x=>[x.home,...touches(o,x).map(t=>t[0])]))].sort((p,q)=>dOrd(p)-dOrd(q));
    const TR=ed?tray(o):[];const tk=Object.keys(u.tick||{}).filter(k=>u.tick[k]&&TR.some(t=>t.key===k));
    let h=lockStrip(o,ed)+`<div class="hb-flt"><select aria-label="Department" onchange="GroveHat.flt('dept',this.value)"><option value="">All departments</option>${used.map(d=>`<option ${u.dept===d?'selected':''}>${e(d)}</option>`).join('')}</select>
      <button type="button" class="hb-chip ess ${u.ess?'on':''}" onclick="GroveHat.flt('ess')">Essentials</button><button type="button" class="hb-chip gap ${u.gaps?'on':''}" onclick="GroveHat.flt('gaps')">Gaps · ${o.el.filter(gap).length}</button><button type="button" class="hb-chip und ${u.und?'on':''}" onclick="GroveHat.flt('und')">${kd('')}Undecided · ${o.el.filter(x=>!x.tier).length}</button>
      <input type="search" aria-label="Search elements" placeholder="Search elements" value="${e(u.q)}" oninput="GroveHat.q(this.value)">${ed?`<button type="button" class="btn or hb-add" onclick="GroveHat.newEl()">+ Element</button>`:''}</div>`;
    if(TR.length)h+=`<div class="hb-tray ${u.tray?'op':''}"><button type="button" class="hb-th" onclick="GroveHat.trayT()">Suggested · ${TR.length}<span class="hb-sm">From what The Grove already knows</span></button>${u.tray?`<div class="hb-tb">${TR.map(t=>`<label class="hb-trow"><input type="checkbox" aria-label="Pick ${e(t.n)}" ${u.tick[t.key]?'checked':''} onchange="GroveHat.tick(${a(t.key)},this.checked)"><b>${e(t.n)}</b><span>${dtag(t.home)}</span><span class="hb-src">${e(t.src)}</span></label>`).join('')}
      <div class="hb-tact"><button type="button" class="btn bk" ${tk.length?'':'disabled'} onclick="GroveHat.trayAdd()">Add${tk.length?' '+tk.length:''}</button><button type="button" class="btn" ${tk.length?'':'disabled'} onclick="GroveHat.trayDis()">Dismiss</button><button type="button" class="btn" onclick="GroveHat.tickAll()">${TR.every(t=>u.tick[t.key])?'Untick all':'Tick all'}</button></div></div>`:''}</div>`;
    if(!o.el.length)return h+`<div class="hempty">${ed?'Nothing here yet. Add from Suggested, or + Element.':'No elements yet.'}</div>`;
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
    return `<button type="button" class="hb-erow ${u.open===x.id?'op':''}" data-el="${e(x.id)}" onclick="GroveHat.open(${a(x.id)})"><span class="hb-nm">${e(x.n)}</span><span class="hb-mk2">${pips(im,'',sg,im?`${im} · ${IM[im][0]}. ${IM[im][1]}`:'')}<span>${inSub?'':dtag(x.home)}</span><span>${essN(x)?`<span class="hb-essn">${essN(x)} Essential</span>`:''}</span>${pb}</span></button>`}

  // ---------- the open element (side panel)
  function elPanel(o,x,ed){const u=ui();const im=impOf(o,x),sg=sugImp(o,x);const T0=touches(o,x);const hk=holds();const L=(hk.L[x.id]||[]);const mny=canMoney();
    const unsN=L.filter(k=>k.how==='uns').length,goneN=L.filter(k=>k.how==='gone').length;const nSrv=srvKeys(x).length;
    const kids=o.el.filter(y=>(y.srv.el||[]).includes(x.id)&&(hk.L[y.id]||[]).some(k=>(hk.M[k.key]||{}).el===y.id));
    const TB=[['decide','Decide',''],['serves','Serves',String(nSrv)],['depts','Departments',String(T0.length+1)],...(mny?[['money','Money',unsN||goneN?'!':String(L.length+kids.length)]]:[]),['ref','Reference','']];
    let pt=u.ptab;if(!TB.some(t=>t[0]===pt))pt='decide';
    const cwTag=x.cw?(x.their?`<span class="hb-tag bk">${e(x.cw)} decides</span>`:`<span class="hb-tag">Check with ${e(firstName(x.cw))}</span>`):'';
    const c=x.ck?castNow(x.ck):null;
    const body=pt==='serves'?servesHTML(o,x,ed):pt==='depts'?deptsHTML(o,x,ed,T0):pt==='money'?moneyHTML(o,x,ed,L,kids):pt==='ref'?refHTML(o,x,ed):decideHTML(o,x,ed,im,sg);
    return `<aside class="hb-pan" data-eid="${e(x.id)}"><div class="hb-phd"><button type="button" class="btn s hb-back" onclick="GroveHat.open(null)">‹ All elements</button><input class="hb-en" aria-label="Element name" value="${e(x.n)}" ${ed?'':'disabled'} onchange="GroveHat.set(${a(x.id)},'n',this.value)"><button type="button" class="btn s" aria-label="Close" onclick="GroveHat.open(null)">✕</button></div>
      <div class="hb-hd"><select aria-label="Home department" ${ed?'':'disabled'} onchange="GroveHat.set(${a(x.id)},'home',this.value)">${DEPTS().concat(DEPTS().includes(x.home)?[]:[x.home]).map(d=>`<option ${x.home===d?'selected':''}>${e(d)}</option>`).join('')}</select>${x.ck?`<span class="hb-cn">Cast now: ${c?`${e(c.name)}${c.union?' · '+e(c.union):''}`:'not booked'}</span><button type="button" class="hb-lk" onclick="GroveShell.tool('people','Casting')">Casting ›</button>`:''}${cwTag}</div>
      <div class="hb-ptabs">${TB.map(([k,t,n])=>`<button type="button" class="${pt===k?'on':''}" onclick="GroveHat.ptab('${k}')">${t}${n&&n!=='0'?`<span class="hb-pn ${n==='!'?'a':''}">${n==='!'?'Pick':n}</span>`:''}</button>`).join('')}</div>
      <div class="hb-pbody">${body}</div>
      ${ed?`<div class="hb-ef"><button type="button" class="btn s" onclick="GroveHat.del(${a(x.id)},this)">Delete element</button></div>`:''}</aside>`}
  function decideHTML(o,x,ed,im,sg){const id=x.id;const dis=ed?'':'disabled';
    const imP=`<span class="hb-pip big">${[1,2,3,4,5].map(i=>`<button type="button" class="${im!=null&&i<=im?(x.imp==null?'s':'f'):''}" ${ed?`onclick="GroveHat.imp(${a(id)},${i})"`:'disabled'} title="${i} · ${IM[i][0]}. ${IM[i][1]}" aria-label="Importance ${i}"></button>`).join('')}</span>`;
    const tq=TIERS.map(([t,q])=>`<button type="button" class="${x.tier===t?'on':''}" ${ed?`onclick="GroveHat.tier(${a(id)},${a(t)})"`:'disabled'}>${kd(t)}<span><b>${e(q)}</b>${e(t)}</span></button>`).join('');
    const RS=reqSug(x);
    const reqs=(x.req||[]).map(r=>`<span class="hb-req ${r.lv}"><button type="button" ${ed?`onclick="GroveHat.rqLv(${a(id)},${a(r.id)})"`:'disabled'} title="${ed?'Click to change':''}">${e(r.n)} · ${LV[r.lv]}</button>${ed?`<button type="button" class="hb-x" aria-label="Remove ${e(r.n)}" onclick="GroveHat.rqDel(${a(id)},${a(r.id)},this)">✕</button>`:''}</span>`).join('')
      +RS.map(r=>`<span class="hb-req sg" title="${e(r.why)}">${e(r.n)} · Essential${ed?` <button type="button" onclick="GroveHat.rqAcc(${a(id)},${a(r.k)})">Accept</button> <button type="button" onclick="GroveHat.rqRej(${a(id)},${a(r.k)})">Reject</button>`:''}</span>`).join('');
    const pbk=[['2nd','Second choice'],['less','A lesser version'],['none','None · accepted']];const ps=pbSug(o,x);
    const people=crew();const cwIn=x.cw&&!people.some(p=>p.n===x.cw);
    return `<div class="hb-fd"><h4>Importance</h4><div class="hb-irow">${imP}<span class="hb-mean"${x.imp==null&&sg?` title="Suggested from ${e(sg.from)}"`:''}>${im?`${im} · ${IM[im][0]}`:'Not set'}</span></div></div>
      <div class="hb-fd"><h4>How much can it move?</h4><div class="hb-tq">${tq}</div>${x.tier&&ed?`<div class="hb-inl"><button type="button" class="hb-lk" onclick="GroveHat.tier(${a(id)},'')">Not decided yet</button></div>`:''}</div>
      <div class="hb-fd"><h4>${x.ck?'Role description · its requirements':'Requirements'}</h4><div class="hb-reqs">${reqs||'<span class="hb-b">None yet</span>'}</div>${ed?`<div class="hb-inl"><input type="text" aria-label="Add a requirement" placeholder="Add a requirement" value="${e(rqTyped[id]||'')}" oninput="GroveHat.rqTyp(${a(id)},this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();GroveHat.rqAdd(${a(id)},this.value)}"></div>`:''}</div>
      <div class="hb-fd"><h4>Plan B</h4><div class="hb-pbk">${pbk.map(([k,t])=>`<button type="button" class="${x.pb.k===k?'on':''}" ${ed?`onclick="GroveHat.pb(${a(id)},'k',${a(k)})"`:'disabled'}>${t}</button>`).join('')}</div>
        ${x.pb.k==='2nd'||x.pb.k==='less'?`<div class="hb-inl"><input type="text" aria-label="Plan B" value="${e(x.pb.v||'')}" placeholder="${x.pb.k==='2nd'?'Who or what':'What the lesser version is'}" ${dis} onchange="GroveHat.pb(${a(id)},'v',this.value)"></div>`:''}
        ${x.pb.k==='none'?`<div class="hb-inl"><input type="text" aria-label="Reason for no Plan B" value="${e(x.pb.why||'')}" placeholder="Why going without is OK" ${dis} onchange="GroveHat.pb(${a(id)},'why',this.value)"></div>${!T(x.pb.why)?'<div class="hb-amb">A reason is needed</div>':''}`:''}
        ${ps&&ed?`<div class="hb-sgr"><span class="hb-cx sg">${e(ps)}</span><span class="hb-r"><button type="button" class="btn s" onclick="GroveHat.pbUse(${a(id)},${a(ps)})">Use</button></span></div>`:''}
        ${x.pb.k&&ed?`<div class="hb-inl"><button type="button" class="hb-lk" onclick="GroveHat.pb(${a(id)},'k','')">Clear Plan B</button></div>`:''}</div>
      <div class="hb-fd"><h4>Check with</h4><div class="hb-inl" style="margin:0"><select aria-label="Check with" ${ed&&!x.eth?'':'disabled'} onchange="GroveHat.set(${a(id)},'cw',this.value)"><option value="">No one · you decide</option>${cwIn?`<option selected>${e(x.cw)}</option>`:''}${people.map(p=>`<option value="${e(p.n)}" ${x.cw===p.n?'selected':''}>${e(p.n)} · ${e(p.t)}</option>`).join('')}</select>
        ${x.cw?`<label class="hb-tog"><input type="checkbox" aria-label="Their call" ${x.their?'checked':''} ${dis} onchange="GroveHat.set(${a(id)},'their',this.checked)"> Their call</label>`:''}<label class="hb-tog"><input type="checkbox" aria-label="Ethical or representational" ${x.eth?'checked':''} ${dis} onchange="GroveHat.set(${a(id)},'eth',this.checked)"> Ethical or representational</label></div></div>`}
  function servesHTML(o,x,ed){const id=x.id;const ch=[...(x.srv.sc||[]).map(sc=>['sc:'+sc,`Sc ${sc} · ${scSet2(sc)}`]),...(x.srv.day||[]).map(d=>['day:'+d,dayName(d)]),...(x.srv.el||[]).map(i=>['el:'+i,(elOf(o,i)||{}).n||'An element'])];
    const scO=scKeys().filter(sc=>!(x.srv.sc||[]).includes(sc)).map(sc=>{const d=scDay(sc);return `<option value="sc:${e(sc)}">Sc ${e(sc)} · ${e(scSet2(sc))}${d?' · '+e(dayName(d)):''}</option>`}).join('');
    const dO=dayKeys().filter(d=>!(x.srv.day||[]).includes(d)).map(d=>`<option value="day:${e(d)}">${e(dayName(d))}</option>`).join('');
    const eO=o.el.filter(y=>y.id!==id&&!(x.srv.el||[]).includes(y.id)&&!(y.srv.el||[]).includes(id)).map(y=>`<option value="el:${e(y.id)}">${e(y.n)}</option>`).join('');
    const SS=srvSug(o,x);const SRC='The Grove looks in the Board, the script, Scouting, Casting, People, the Sequencer, the scene breakdowns, the Scenes tab, its requirements and budget lines, and other elements.';
    return `<div class="hb-fd"><h4>What it serves</h4>${ch.length?ch.map(([k,t])=>`<span class="hb-srv">${e(t)}${ed?` <button type="button" class="hb-x" aria-label="Remove ${e(t)}" onclick="GroveHat.srvDel(${a(id)},${a(k)},this)">✕</button>`:''}</span>`).join(''):'<span class="hb-b">Nothing</span>'}
      ${ed?`<div class="hb-inl"><select aria-label="Add what it serves" onchange="GroveHat.srvAdd(${a(id)},this.value)"><option value="">+ Serves…</option>${scO?`<optgroup label="Scenes">${scO}</optgroup>`:''}${dO?`<optgroup label="Shoot days">${dO}</optgroup>`:''}${eO?`<optgroup label="Other elements">${eO}</optgroup>`:''}</select></div>`:''}</div>
      ${SS.length?`<div class="hb-fd"><h4 title="${e(SRC)}">The Grove suggests</h4>${SS.map(([k,t,w])=>`<div class="hb-sgr"><span class="hb-cx sg">${e(t)}</span><span class="hb-why">${e(w)}</span>${ed?`<span class="hb-r"><button type="button" class="btn s" onclick="GroveHat.srvAcc(${a(id)},${a(k)})">Accept</button><button type="button" class="btn s" onclick="GroveHat.srvRej(${a(id)},${a(k)})">Reject</button></span>`:''}</div>`).join('')}</div>`:''}`}
  function deptsHTML(o,x,ed,T0){const id=x.id;const opts=DEPTS().filter(d=>d!==x.home&&!T0.some(t=>t[0]===d)).map(d=>`<option>${e(d)}</option>`).join('');
    return `<div class="hb-fd"><h4>Departments it touches</h4><div class="hb-tchl"><span>${dtag(x.home)}</span><span class="hb-why">Home</span><span></span></div>${T0.map(([d,w])=>`<div class="hb-tchl"><span>${dtag(d)}</span><span class="hb-why">${e(w)}</span>${ed&&(x.hand||[]).includes(d)?`<button type="button" class="hb-x" aria-label="Remove ${e(d)}" onclick="GroveHat.handDel(${a(id)},${a(d)})">✕</button>`:'<span></span>'}</div>`).join('')}
      ${ed&&opts?`<div class="hb-inl"><select aria-label="Add a department" onchange="GroveHat.handAdd(${a(id)},this.value)"><option value="">+ Add a department</option>${opts}</select></div>`:''}</div>`}
  function moneyHTML(o,x,ed,L,kids){const id=x.id;const u=ui();if(!BBready())return `<div class="hb-b">Budget & Books is loading.</div>`;const hk=holds();let tot=0,n=0,al=0,def=0;
    const rows=L.map(k=>{if(k.how==='uns')return `<div class="hb-blr uns"><span><b>Which line?</b><br>${k.cand.map(l=>`<button type="button" class="btn s" ${ed?`onclick="GroveHat.lnPick(${a(id)},${a(k.key.slice(1))},${a(l.key)})"`:'disabled'}>${e(acctFull(l.a))} <small>${e(l.a)}</small> · ${e(lineLabel(l))}${(()=>{const m=lineAmt(l);return m.unp?'':' · '+money(m.t)})()}</button>`).join('')}</span><span></span><span class="hb-rl o">Not sure</span></div>`;
      const l=k.line;if(k.how==='gone')return `<div class="hb-blr gone"><span><b>${e(l.d||'A line')}</b><br><span class="hb-an">Not in this budget version</span></span><span class="hb-amt"></span><span>${ed?`<button type="button" class="btn s" onclick="GroveHat.lnDel(${a(id)},${a(k.key)},this)">Remove</button>`:''}</span></div>`;
      const held=(hk.M[k.key]||{}).el;const kid=held&&held!==id&&kids.some(y=>y.id===held);if(kid)return '';
      const m=lineAmt(l);if(!m.unp){if(m.def)def+=m.t;else tot+=m.t}n++;if(m.allow)al++;const own=held===id;const sh=isShared(x,k);const kn=known(x);
      return `<div class="hb-blr"><span><b>${e(lineLabel(l))}</b><br><span class="hb-an">${e(acctFull(l.a))} <small>${e(l.a)}</small></span>${!own?`<br><span class="hb-an">Paid from ${e(acctFull(l.a))} to serve ${e(x.n)}</span>`:''}${sh&&ed&&own?`<br><button type="button" class="btn s" style="margin-top:4px" onclick="GroveHat.breakOut(${a(id)},${a(k.key)})">Break out its cost</button>`:''}${sh&&own&&(x.tier==='Protect'||x.tier==='Fixed')?`<br><span class="hb-an">${kn!=null?`The Cap Solver won’t cut it below ${money(kn)}`:'The Cap Solver asks before cutting it'}</span>`:''}</span>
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

  // ---------- your own kinds of change (account level)
  const BLOCKS=[['Place and time',[['room','Move to a room or location','text'],['ie','Interior or exterior','ie'],['tod','Time of day','tod'],['day','Shoot day','day']]],
    ['People',[['castout','Take a cast member out','role'],['bg','Background count','num'],['double','Swap for a double','role']]],
    ['Things',[['add','Add a prop, wardrobe, vehicle, animal or gear','text'],['rem','Remove a prop, wardrobe, vehicle, animal or gear','text']]],
    ['Shooting',[['setups','Setups','num'],['e8','Length in eighths','num']]],
    ['Tags',[['tagadd','Add a tag','tag'],['tagrem','Remove a tag','tag']]],
    ['Words',[['words','Needs new words',''],['cutl','Cut existing lines','text']]]];
  const BLK={};BLOCKS.forEach(([g,L])=>L.forEach(([k,n,t])=>BLK[k]={n,t,g}));
  const TAGS=()=>safe(()=>(isNYU()?GroveSpecial.RISK.map(r=>[r[0],GroveSpecial.RISK_SHORT[r[0]]||r[1]]):GroveSpecial.SAFE.map(r=>[r[0],r[1]])),[]);
  function blkInput(i,b){const t=(BLK[b.k]||{}).t;const on=`onchange="GroveHat.ownSet('blk',${i},this.value)"`;const lab=`aria-label="${e((BLK[b.k]||{}).n||'')} value"`;
    if(t==='text')return `<input ${lab} value="${e(b.v||'')}" ${on}>`;if(t==='num')return `<input ${lab} inputmode="numeric" value="${e(b.v??'')}" ${on}>`;
    if(t==='ie')return `<select ${lab} ${on}>${['INT','EXT'].map(x=>`<option ${b.v===x?'selected':''}>${x}</option>`).join('')}</select>`;
    if(t==='tod')return `<select ${lab} ${on}>${['DAY','NIGHT','MORNING','DUSK','DAWN','MAGIC HOUR'].map(x=>`<option ${b.v===x?'selected':''}>${x}</option>`).join('')}</select>`;
    if(t==='day')return `<select ${lab} ${on}><option value="">Any day</option>${dayKeys().map(k=>`<option value="${e(k)}" ${b.v===k?'selected':''}>${e(dayName(k))}</option>`).join('')}</select>`;
    if(t==='role')return `<select ${lab} ${on}><option value="">Pick a role</option>${castKeys().map(k=>`<option value="${e(k)}" ${String(b.v)===String(k)?'selected':''}>${e(roleName(k))}</option>`).join('')}</select>`;
    if(t==='tag')return `<select ${lab} ${on}><option value="">Pick a tag</option>${TAGS().map(([k,n])=>`<option value="${e(k)}" ${b.v===k?'selected':''}>${e(n)}</option>`).join('')}</select>`;return ''}
  function ownHTML(sc){const x=ui().ownEd;if(!x)return '';const L=own();
    return `<div class="hb-own"><div class="hb-ownh"><h3>${L.some(y=>y.k===x.k)?'Edit your change':'Your own change'}</h3><button type="button" class="hb-x" aria-label="Close your change" onclick="GroveHat.ownClose()">✕</button></div>
      <label class="hb-f"><span>Name</span><input aria-label="Change name" value="${e(x.n||'')}" onchange="GroveHat.ownSet('n',0,this.value)"></label>
      <label class="hb-f"><span>Category</span><select aria-label="Change category" onchange="GroveHat.ownSet('cat',0,this.value)">${CATS.map(c=>`<option ${x.cat===c?'selected':''}>${e(c)}</option>`).join('')}</select></label>
      <label class="hb-f"><span>Who agrees</span><select aria-label="Who agrees" onchange="GroveHat.ownSet('by',0,this.value)">${[['dir',dirN()],['dp',dpN()+' (DP)'],['m','Just me']].map(([k,n])=>`<option value="${k}" ${x.by===k?'selected':''}>${e(n)}</option>`).join('')}</select></label>
      <div class="hb-sub">What it does</div>
      <div class="hb-blks">${(x.blk||[]).map((b,i)=>`<div class="hb-blk"><b>${e((BLK[b.k]||{}).n||b.k)}</b>${blkInput(i,b)}<button type="button" class="hb-x" aria-label="Remove block ${i+1}" onclick="GroveHat.ownSet('blkdel',${i})">✕</button></div>`).join('')}</div>
      <select aria-label="Add a building block" onchange="GroveHat.ownSet('blkadd',0,this.value)"><option value="">+ Building block…</option>${BLOCKS.map(([g,L2])=>`<optgroup label="${e(g)}">${L2.map(([k,n])=>`<option value="${k}">${e(n)}</option>`).join('')}</optgroup>`).join('')}</select>
      <label class="hb-f"><span>Suggest it when</span><select aria-label="Suggest it when" onchange="GroveHat.ownSet('when',0,this.value)"><option value="never" ${!x.when||x.when==='never'?'selected':''}>Never</option>${TRIG.map(([k,n])=>`<option value="${k}" ${x.when===k?'selected':''}>${e(n)}</option>`).join('')}</select></label>
      <label class="hb-f"><span>Saves about (min)</span><input aria-label="Saves about minutes" inputmode="numeric" value="${e(x.min??'')}" onchange="GroveHat.ownSet('min',0,this.value)"></label>
      <div class="hb-inl"><button type="button" class="btn or" onclick="GroveHat.ownSave()">Save</button><button type="button" class="btn" onclick="GroveHat.ownSave(${a(sc)})">Save and agree it for sc ${e(sc)}</button>${L.some(y=>y.k===x.k)?`<button type="button" class="btn" onclick="GroveHat.ownDel(this)">Delete</button>`:''}</div>
      ${L.length?`<div class="hb-sub">Yours</div><div class="hb-inl">${L.map(y=>`<button type="button" class="btn s ${y.k===x.k?'bk':''}" onclick="GroveHat.ownEdit(${a(y.k)})">${e(y.n)}</button>`).join('')}</div>`:''}</div>`}

  // ---------- page
  function briefHTML(){const o=rec();const ed=canEdit();const u=ui();if(u.tab!=='sc'&&u.tab!=='el')u.tab='sc';
    if(u.open&&!elOf(o,u.open))u.open=null;if(u.scOpen&&!SCN()[u.scOpen])u.scOpen=null;
    const x=u.tab==='el'&&u.open?elOf(o,u.open):null,s=u.tab==='sc'&&u.scOpen?u.scOpen:null;
    const list=u.tab==='sc'?scenesHTML(o,ed):elementsHTML(o,ed);
    const pan=x?elPanel(o,x,ed):s?scPanel(o,s,ed):'';
    return `<div class="hb-top"><h1>Producer’s Brief</h1><button type="button" class="btn" onclick="GroveHat.print()">Print</button></div>
      <nav class="hb-tabs"><button type="button" class="${u.tab==='sc'?'on':''}" onclick="GroveHat.tab('sc')">Scenes<span class="hb-n">${scKeys().length}</span></button><button type="button" class="${u.tab==='el'?'on':''}" onclick="GroveHat.tab('el')">Elements<span class="hb-n">${o.el.length}</span></button></nav>
      <div class="hb-split ${pan?'po':''}"><div class="hb-lst">${list}</div>${pan}</div>`}
  const PAGES={'Producer’s Brief':briefHTML,"Producer's Brief":briefHTML};

  // ---------- print: the Brief (portrait)
  function prSrc(){const o=rec();const ph=t=>`<div class="prhd hb-prh"><h1>${e(title())}</h1><b>Producer’s Brief</b><span>${e(t)}</span></div>`;let out='';
    const ks=scKeys();if(ks.length)out+=`<section class="prpage portrait">${ph('Scenes')}<table class="hb-prt"><thead><tr><th>Sc</th><th>Weight</th><th>Why it matters</th><th>Must land</th><th>Agreed ahead</th></tr></thead><tbody>${ks.map(sc=>{const SW=o.sw[sc]||{};const w=scW(o,sc);return `<tr><td><b>${e(sc)}</b> ${e(scSet2(sc))}</td><td>${w?`${w} · ${WM[w][0]}`:''}</td><td>${e(SW.why||'')}</td><td>${(SW.land||[]).filter(Boolean).map(e).join('<br>')}</td><td>${(SW.ch||[]).map(c=>e(kindOf(c.k).n)+(c.det?' · '+e(c.det):'')+(c.rw?' · Rewrite needed':'')).join('<br>')}</td></tr>`}).join('')}</tbody></table></section>`;
    if(o.el.length)out+=`<section class="prpage portrait">${ph('Elements')}${GROUPS.map(([t,label])=>{const L=o.el.filter(x=>(x.tier||'')===t).sort((p,q)=>(impOf(o,q)??-1)-(impOf(o,p)??-1)||p.n.localeCompare(q.n));return L.length?`<h3 class="hb-prk">${label}</h3><table class="hb-prt"><thead><tr><th>Element</th><th>Department</th><th>Importance</th><th>Essentials</th><th>Plan B</th><th>Check with</th></tr></thead><tbody>${L.map(x=>{const im=impOf(o,x);return `<tr><td><b>${e(x.n)}</b>${x.eth?'<br><small>Ethical or representational</small>':''}</td><td>${e(x.home)}</td><td>${im?`${im} · ${IM[im][0]}`:''}</td><td>${(x.req||[]).filter(r=>r.lv==='E').map(r=>e(r.n)).join('<br>')}</td><td>${x.pb.k==='none'?'None · accepted'+(x.pb.why?' · '+e(x.pb.why):''):x.pb.k?e(x.pb.v||''):gap(x)?'<b class="hb-prm">None yet</b>':''}</td><td>${x.cw?e(x.cw)+(x.their?' decides':''):''}</td></tr>`}).join('')}</tbody></table>`:''}).join('')}</section>`;
    return {h:out,sel:[['brief','Producer’s Brief']],opt:{bw:false,prep:''},file:typeof groveFile==='function'?groveFile('Producers Brief'):'Producers Brief'}}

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
  .hb-req button{border:0;background:none;color:inherit;padding:0;font:900 11px Lato,sans-serif;cursor:pointer}.hb-req button:disabled{cursor:default}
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
  .hb-fd{margin-bottom:14px}.hb-fd>h4{margin:0 0 6px;font:900 11px Lato,sans-serif;letter-spacing:.07em;text-transform:uppercase;display:flex;gap:8px;align-items:center}.hb-h4n{font-weight:700;letter-spacing:0;text-transform:none}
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
  .hb-sub{font:900 11px Lato,sans-serif;margin:12px 0 5px;text-transform:uppercase;letter-spacing:.07em}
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
    .hb-blr{grid-template-columns:minmax(0,1fr) 84px}.hb-blr .hb-rlc{grid-column:1/-1;justify-content:flex-start}.hb-tchl{grid-template-columns:minmax(0,1fr) 18px}.hb-tchl .hb-why{grid-column:1}}`;
  function addCss(){if(document.getElementById('hbCss'))return;const s=document.createElement('style');s.id='hbCss';s.textContent=css;document.head.appendChild(s)}
  addCss();

  {const _r=render;render=function(){
    const ae=document.activeElement;const M0=document.getElementById('main');let kp=null;
    if(ON()&&M0&&ae&&M0.contains(ae)&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&!['checkbox','date'].includes(ae.type)){kp={l:ae.getAttribute('aria-label'),v:ae.value,s:ae.selectionStart,e:ae.selectionEnd}}
    _r();{const w=document.querySelector('.wrap');if(w){w.classList.toggle('hb-on',ON());if(!ON())w.classList.remove('hb-po')}}if(!ON())return;addCss();if(!PAGES[page])page='Producer’s Brief';
    const h0=H();if(h0&&h0.sensCan&&h0.sensCan('money','v')&&h0._sensOn&&!h0._sensOn.money&&!render._sl){render._sl=1;h0.sensLoad('money').then(()=>{render._sl=0;soon()})}
    HOLD=null;const sy=main.scrollTop;main.innerHTML=`<div class="hb">${PAGES[page]()}</div>`;panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';main.scrollTop=sy;{const w=document.querySelector('.wrap');if(w)w.classList.toggle('hb-po',!!main.querySelector('.hb-split.po'))}sureMark();keep();
    if(kp&&kp.l){const x=[...main.querySelectorAll('input,textarea')].find(y=>y.getAttribute('aria-label')===kp.l);if(x&&!x.disabled&&x.value===kp.v){x.focus();try{x.setSelectionRange(kp.s,kp.e)}catch(z){}}}}}

  function elMut(id,fn,quiet){mut(o=>{const x=elOf(o,id);if(!x)return false;return fn(x,o)},quiet)}
  function newEl(o,it){const x=Object.assign({id:nid(),n:'New element',home:'PRODUCTION',tier:'',imp:null,srv:{sc:[],day:[],el:[]},req:[],pb:{k:''},cw:'',at:Date.now()},it||{});x.srv=Object.assign({sc:[],day:[],el:[]},x.srv||{});x.srv.sc=x.srv.sc.map(String);x.srv.day=(x.srv.day||[]).map(String);o.el.push(x);return x}
  function scrollPan(){setTimeout(()=>{const p=main.querySelector('.hb-pan');if(!p)return;const r=p.getBoundingClientRect();if(r.top<0||r.top>window.innerHeight-80)p.scrollIntoView({block:'start'})},30)}

  // ---------- API
  window.GroveHat={
    tab(k){const u=ui();u.tab=k==='el'?'el':'sc';if(!ON())GroveShell.tool('hat');else render()},
    // scenes
    sf(v){const u=ui();u.sf=u.sf===v?'':v;render()},
    sumT(){const u=ui();u.sum=u.sum?0:1;render()},
    stab(k){ui().stab=k;render()},
    sc(k){const u=ui();u.scOpen=k==null?null:(u.scOpen===k?null:k);u.ownEd=null;render();if(u.scOpen)scrollPan()},
    scJump(k){const u=ui();u.sf='';u.scOpen=u.scOpen===k?null:k;u.ownEd=null;render();if(u.scOpen){const r=main.querySelector(`.hb-srow[data-sc="${CSS.escape(k)}"]`);if(r&&window.innerWidth>900)r.scrollIntoView({block:'center'});else scrollPan()}},
    w(sc,i){mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};const was=+SW.w||0;if(was===i)return false;SW.w=i;if(o.scored)logIt(o,`Sc ${sc} weight ${was||'—'} → ${i}`,'Changed after scoring')})},
    why(sc,v){mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};const t=T(v);if(t)SW.why=t;else delete SW.why})},
    land(sc,i,v){const u=ui();delete u['ml'+sc];mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};const L=(SW.land||[]).slice();L[i]=T(v);SW.land=L.filter(Boolean).slice(0,3)})},
    landAdd(sc){ui()['ml'+sc]=1;render();setTimeout(()=>{const L=main.querySelectorAll('.hb-mlr input');if(L.length)L[L.length-1].focus()},30)},
    landDel(sc,i){mut(o=>{const SW=o.sw[sc];if(!SW)return false;SW.land=(SW.land||[]).filter((x,j)=>j!==i)})},
    scored(on,b){if(!on&&!conf(b))return;mut(o=>{if(on){o.scored={at:Date.now(),dir:dirFull()||dirN()};logIt(o,`Story weights scored with ${dirN()}`,'')}else{o.scored=null;logIt(o,'Scoring mark cleared','')}})},
    sugAcc(sc,key){const x=suggest(sc,rec()).find(y=>y.key===key);if(!x)return;mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};SW.sug=Object.assign({},SW.sug,{[key]:'acc'});(SW.ch=SW.ch||[]).push({id:nid(),k:x.k,det:x.det||'',src:'suggested',at:Date.now()});logIt(o,`Sc ${sc} · accepted ${kindOf(x.k).n}`,x.why)})},
    sugRej(sc,key){const x=suggest(sc,rec()).find(y=>y.key===key);mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};SW.sug=Object.assign({},SW.sug,{[key]:'rej'});logIt(o,`Sc ${sc} · rejected ${x?kindOf(x.k).n:'a suggestion'}`,x?x.why:'')})},
    chAdd(sc){const k=(document.getElementById('hbChK')||{}).value||'';if(k==='__own'){GroveHat.ownNew();return}if(!k){toast('Pick a kind of change');return}
      const det=T((document.getElementById('hbChD')||{}).value||'');const rw=!!(document.getElementById('hbChR')||{}).checked;
      mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};(SW.ch=SW.ch||[]).push(Object.assign({id:nid(),k,det,src:'session',at:Date.now()},rw?{rw:1}:{}));logIt(o,`Sc ${sc} · agreed ${kindOf(k).n}${det?' · '+det:''}`,'')})},
    chDel(sc,id,b){if(!conf(b))return;mut(o=>{const SW=o.sw[sc];if(!SW)return false;const c=(SW.ch||[]).find(x=>x.id===id);SW.ch=(SW.ch||[]).filter(x=>x.id!==id);if(c)logIt(o,`Sc ${sc} · removed ${kindOf(c.k).n}`,'')})},
    // your own kinds
    ownNew(){ui().ownEd={k:'own_'+nid(),n:'',cat:CATS[3],by:'dir',blk:[],when:'never',min:''};render();setTimeout(()=>{const i=main.querySelector('input[aria-label="Change name"]');if(i){i.focus();i.scrollIntoView({block:'nearest'})}},40)},
    ownEdit(k){const x=own().find(y=>y.k===k);if(!x)return;ui().ownEd=clone(x);render()},
    ownClose(){ui().ownEd=null;render()},
    ownSet(k,i,v){const x=ui().ownEd;if(!x)return;if(k==='blk'){if(x.blk[i])x.blk[i].v=v}else if(k==='blkdel')x.blk.splice(i,1);else if(k==='blkadd'){if(v)x.blk.push({k:v,v:''})}else if(k==='min'){const n=parseInt(String(v).replace(/[^0-9]/g,''),10);x.min=isNaN(n)?'':n}else x[k]=k==='n'?T(v):v;if(!['n','min','blk'].includes(k))soon()},
    ownSave(sc){const x=ui().ownEd;if(!x)return;if(!T(x.n)){toast('Name your change');return}if(!x.blk.length){toast('Add at least one building block');return}
      const L=own().filter(y=>y.k!==x.k).concat([x]);GroveData.putPersonal('_hat','own',L);ui().ownEd=null;
      if(sc)mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};(SW.ch=SW.ch||[]).push({id:nid(),k:x.k,det:'',src:'session',at:Date.now()});logIt(o,`Sc ${sc} · agreed ${x.n}`,'Your own change')});else render()},
    ownDel(b){const x=ui().ownEd;if(!x||!conf(b))return;GroveData.putPersonal('_hat','own',own().filter(y=>y.k!==x.k));ui().ownEd=null;render()},
    // elements: list
    flt(k,v){const u=ui();if(k==='dept')u.dept=v||'';else u[k]=u[k]?0:1;render()},
    q(v){ui().q=v;render()},
    grp(t){const u=ui();u.grp[t]=(t===''?u.grp['']!==0:!!u.grp[t])?0:1;render()},
    open(id){const u=ui();u.open=id==null?null:(u.open===id?null:id);u.ptab='decide';u.rsc=null;u.rv='sc';u.full=null;u.addLn=0;render();if(u.open)scrollPan()},
    goEl(id){const o=rec();const x=elOf(o,id);if(!x)return;const u=ui();u.tab='el';u.open=id;u.ptab='decide';u.dept='';u.q='';u.ess=u.gaps=u.und=0;u.grp[x.tier||'']=1;render();scrollPan()},
    ptab(k){const u=ui();u.ptab=k;u.addLn=0;render()},
    newEl(){const u=ui();let id=null;mut(o=>{id=newEl(o).id},true);if(!id)return;u.open=id;u.ptab='decide';u.grp['']=1;u.dept='';u.q='';u.ess=u.gaps=u.und=0;render();scrollPan();setTimeout(()=>{const i=main.querySelector('.hb-en');if(i){i.focus();i.select()}},50)},
    trayT(){const u=ui();u.tray=u.tray?0:1;render()},
    tick(k,on){const u=ui();u.tick=u.tick||{};if(on)u.tick[k]=1;else delete u.tick[k];render()},
    tickAll(){const u=ui();const TR=tray(rec());const all=TR.every(t=>u.tick[t.key]);u.tick={};if(!all)TR.forEach(t=>u.tick[t.key]=1);render()},
    trayAdd(){const u=ui();const o0=rec();const TR=tray(o0).filter(t=>u.tick[t.key]);if(!TR.length)return;
      mut(o=>{TR.forEach(t=>{const m=t.make||{};const x=newEl(o,Object.assign({n:t.n,home:t.home,src:t.key,cw:m.cw!==undefined?m.cw:cwFor(t.home)},clone(m)));if(m.cw===undefined)x.cw=cwFor(t.home)})});u.tick={};u.grp['']=1;render()},
    trayDis(){const u=ui();const keys=Object.keys(u.tick||{}).filter(k=>u.tick[k]);if(!keys.length)return;mut(o=>{keys.forEach(k=>o.sugNo[k]=1)});u.tick={}},
    lock(k,v){mut(o=>{o.locks=Object.assign({},o.locks);if(v)o.locks[k]=v;else delete o.locks[k]})},
    // elements: decide
    set(id,k,v){elMut(id,(x,o)=>{if(k==='n'){const t=T(v);if(!t)return false;x.n=t}else if(k==='home')x.home=v;else if(k==='cw'){x.cw=v;if(!v)x.their=false}else if(k==='their')x.their=!!v;
      else if(k==='eth'){x.eth=!!v;if(x.eth){x.cw=dirFull()||x.cw||'the director';logIt(o,`${x.n} · flagged ethical or representational`,'')}}})},
    imp(id,i){elMut(id,(x,o)=>{if(x.imp===i)return false;x.imp=i})},
    tier(id,t){elMut(id,(x,o)=>{if((x.tier||'')===t)return false;const was=x.tier||'Undecided';x.tier=t;logIt(o,`${x.n} · ${was} → ${t||'Undecided'}`,'')});ui().grp[t]=1},
    rqTyp(id,v){rqTyped[id]=v},
    rqAdd(id,v){const n=T(v);if(!n)return;rqTyped[id]='';elMut(id,x=>{x.req.push({id:nid(),n,lv:'E'})});setTimeout(()=>{const i=main.querySelector('input[aria-label="Add a requirement"]');if(i)i.focus()},30)},
    rqLv(id,rid){elMut(id,x=>{const r=x.req.find(z=>z.id===rid);if(!r)return false;r.lv={E:'P',P:'O',O:'E'}[r.lv]||'E'})},
    rqDel(id,rid,b){if(!conf(b))return;elMut(id,x=>{x.req=x.req.filter(z=>z.id!==rid)})},
    rqAcc(id,k){const o0=rec();const x0=elOf(o0,id);const s=x0&&reqSug(x0).find(r=>r.k===k);if(!s)return;elMut(id,x=>{x.req.push({id:nid(),n:s.n,lv:'E',sg:k})})},
    rqRej(id,k){elMut(id,x=>{x.reqNo=[...new Set((x.reqNo||[]).concat([k]))]})},
    pb(id,k,v){elMut(id,(x,o)=>{if(k==='k'){if(x.pb.k===v)return false;x.pb={k:v,v:'',why:''}}else if(k==='v')x.pb.v=T(v);else if(k==='why'){x.pb.why=T(v);if(x.pb.why)logIt(o,`${x.n} · accepted with no Plan B`,x.pb.why)}})},
    pbUse(id,v){elMut(id,x=>{x.pb={k:'2nd',v,why:''}})},
    del(id,b){if(!conf(b))return;mut(o=>{const x=elOf(o,id);if(!x)return false;o.el=o.el.filter(y=>y.id!==id);o.el.forEach(y=>{y.srv.el=(y.srv.el||[]).filter(z=>z!==id)});if(x.src)o.sugNo[x.src]=1;logIt(o,`${x.n} · deleted`,'')});ui().open=null},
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
      if(/pdf/.test(m)&&window.GroveForms&&GroveForms.show){GroveForms.show(GroveForms.fromB64(r.d.u),m);return}const w=window.open();if(w)w.document.write(`<img src="${r.d.u}" style="max-width:100%">`)},
    fileDel(fid,b){if(!conf(b))return;const h=H();if(h&&canEdit()){h.remove(fid);soon()}},
    print(){const s=prSrc;if(!s().h){toast('Nothing to print yet');return}GrovePrint.print(s);if(ON())render()},
    // read by the Cap Solver and later parts
    rec:()=>rec(),
    elements:()=>rec().el,
    impOf:x=>impOf(rec(),x),
    holds(){const hk=holds();const o=hk.o;const out={};for(const key in hk.M){const x=elOf(o,hk.M[key].el);if(!x)continue;const k=(hk.L[x.id]||[]).find(z=>z.key===key);out[key]={id:x.id,n:x.n,tier:x.tier||'',cw:x.cw||'',their:!!x.their,shared:!!(k&&isShared(x,k)),known:known(x)}}return out},
    acctMark:code=>safe(()=>{const r=H().get('phb');const d=r&&r.d;const m=d&&(d.v===2?(d.old||{}).acm:d.acm)||{};return m[code]==='Fixed'||m[code]==='Ask first'?m[code]:''},''),
    kinds:()=>KINDS.concat(own()),scW:sc=>scW(rec(),sc),
    _suggest:sc=>suggest(sc,rec()),_tray:()=>tray(rec()),_links:id=>{const x=elOf(rec(),id);return x?links(x):[]},_touches:id=>{const o=rec();const x=elOf(o,id);return x?touches(o,x):[]},_ui:()=>ui()};
})();
