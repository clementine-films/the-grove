/* The Grove · Producer Hat · part 1: the Producer's Brief (agreed mock, Dec 13 7:16 PM; design/producer-hat/mock.html).
   Producer Hat is the producer's right hand. Its Brief is what everything else reads (The Squeeze, decisions, the what-if):
     What we protect   her Creative Core: elements with Critical × Adaptable meters (tier comes from the two, never set twice:
                       critical ≤2 → Gives first; else adaptable ≤2 → Protect; else Flex), department tags, decision owner,
                       fallback, evidence on screen, ethical / representational flag, links to scenes / roles / locations,
                       requirements (Essential · Preferred · Open) and a second choice.
     What's fixed and what gives   six kinds: Fixed · Protect · Flex · Gives first · Ask first · Undecided. Core elements land
                       by their tier; her own items by the kind she picks; NYU's project level is Fixed (a rule gate); budget
                       accounts in use are the Cap Solver's money view (same tiers, set in either place; Skim is now Gives first).
     Requirements      every element's, every role's traits, and days (e.g. Day 3 light before 9:30 AM).
     Scene weights     one story weight 1–5 per scene + why + 1–3 must-land lines + changes agreed ahead (solid = agreed,
                       dotted = The Grove's suggestion from facts, Accept / Reject, both logged). Weight 4–5 with nothing
                       agreed = amber. Never suggests MOS; VO only by hand. Role traits below. Her own kinds of change.
     Backups           the gap check at each lock: every Protect element and Essential requirement with no second choice.
   Weight and Creative Core show ONLY in Producer Hat (never on strips or in the Sequencer).
   Record (area hat):  phb {core:[{id,n,dept,cr,ad,own,ownW,fb,ev,eth,links:{sc:[],role:[],loc:[]},req:[{id,n,lv}],bk}],
     kinds:[{id,n,note,kind,who}], acm:{acct:'Fixed'|'Ask first'|'Undecided'}, sw:{sc:{w,why,land:[],ch:[{id,k,det,rw,src,at}],
     sug:{key:'acc'|'rej'}}}, scored:{at,dir}, locks:{script,loc,sched}, roles:{castKey:[{id,n,lv,bk}]}, dayreq:{dayKey:[{id,n,lv,bk}]},
     log:[{at,t,why}]}   bk = {v} second choice or {acc:1,why,at} accepted without one.
   Her own kinds of change are account level (personal '_hat'.own), kept for later productions. */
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
  const atS=t=>{const d=new Date(t);return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})};
  const safe=(f,d)=>{try{const v=f();return v===undefined?d:v}catch(x){return d}};
  const ON=()=>typeof PROD!=='undefined'&&!!PROD&&!!window.GroveBoard&&GroveBoard.tool()==='hat';
  const lvl=()=>{const h=H();return h?h.level('hat'):'n'};
  const canEdit=()=>['e','o'].includes(lvl());
  const doc=()=>(H()&&H().doc)||{};
  const title=()=>doc().title||(typeof PROD!=='undefined'&&PROD&&PROD.title)||'Untitled';
  let sure=null;
  function sureMark(){if(!sure||Date.now()-sure.at>=5000)return;const b=[...main.querySelectorAll('button[onclick]')].find(x=>x.getAttribute('onclick')===sure.k);if(b){b.textContent='Sure?';b.classList.add('sure')}}
  function conf(b){if(!b)return true;const k=b.getAttribute('onclick');if(sure&&sure.k===k&&Date.now()-sure.at<5000){sure=null;return true}sure={k,at:Date.now()};b.textContent='Sure?';b.classList.add('sure');setTimeout(()=>{if(sure&&sure.k===k&&Date.now()-sure.at>=5000)sure=null},5200);return false}
  let soonT=0;const soon=()=>{clearTimeout(soonT);soonT=setTimeout(()=>{if(ON())render()},0)};

  // ---------- record
  const BLANK=()=>({core:[],kinds:[],acm:{},sw:{},scored:null,locks:{},roles:{},dayreq:{},log:[]});
  function rec(h){h=h||H();const r=h&&h.get('phb');const o=Object.assign(BLANK(),r&&r.d?clone(r.d):{});o.core=o.core||[];o.kinds=o.kinds||[];return o}
  function put(o){const h=H();if(!h||!canEdit())return false;return h.put('phb',{t:'phb',ar:'hat',w:['hat'],d:o})}
  function mut(fn,quiet){if(!canEdit()){toast('You can view the Producer’s Brief, not change it');return}const o=rec();if(fn(o)===false)return;put(o);if(!quiet)soon()}
  const logIt=(o,t,why)=>{o.log=(o.log||[]);o.log.unshift({at:Date.now(),t,why:why||''});o.log=o.log.slice(0,400)};

  // ---------- facts from the production
  const SCN=()=>typeof S!=='undefined'&&S?S:{};
  const scKeys=()=>{const ks=Object.keys(SCN());return typeof scCmp==='function'?ks.sort(scCmp):ks.sort((x,y)=>parseFloat(x)-parseFloat(y))};
  const scSet=sc=>{const s=SCN()[sc]||{};return T(s.set||'')};
  const tc=s=>String(s).toLowerCase().replace(/(^|[\s(–-])([a-z])/g,(m,p,c)=>p+c.toUpperCase()).replace(/\b(A|An|The|Of|And|In|On|At|To)\b/g,(m,x,i)=>i?x.toLowerCase():x).replace(/’S\b|'S\b/g,m=>m.toLowerCase());
  const scShort=sc=>tc(scSet(sc));
  const castKeys=()=>Object.keys(typeof CAST!=='undefined'&&CAST?CAST:{}).sort((x,y)=>parseFloat(x)-parseFloat(y));
  const roleName=k=>{const c=(typeof CAST!=='undefined'&&CAST&&CAST[k])||{};const n=T(c.ch||'');return n?n.charAt(0)+n.slice(1).toLowerCase().replace(/\b([a-z])/g,(m,x,i,s)=>s[i-1]===' '?x.toUpperCase():x):'Role '+k};
  const locKeys=()=>Object.keys(typeof LOCS!=='undefined'&&LOCS?LOCS:{}).sort();
  const dayKeys=()=>{const D=typeof DAYS!=='undefined'&&DAYS?DAYS:{};return Object.keys(D).sort((x,y)=>((D[x]||{}).iso||'').localeCompare((D[y]||{}).iso||'')||parseFloat(x)-parseFloat(y))};
  const dayName=k=>{const D=typeof DAYS!=='undefined'&&DAYS?DAYS:{};const i=dayKeys().indexOf(k);const iso=(D[k]||{}).iso;return `Day ${i+1}${iso?' · '+dS(iso):''}`};
  function crewWith(re){try{const G=window.GrovePeople;for(const x of G.crewRoles())if(re.test(String(x.r.title||'').trim()))return G.nameOf(x.p)||''}catch(x){}return ''}
  const dirFull=()=>crewWith(/^director$/i);
  const dpFull=()=>crewWith(/^(dp|director of photography|cinematographer)$/i);
  const firstName=n=>{const t=T(n);return t?t.split(' ')[0]:''};
  const dirN=()=>firstName(dirFull())||'the director';
  const dpN=()=>firstName(dpFull())||'the DP';
  const isNYU=()=>{const s=doc().settings||{};return s.school==='NYU'};
  const nyuLevel=()=>safe(()=>window.GroveSpecial?GroveSpecial.prodLevel():0,0);
  const tagsOf=sc=>safe(()=>window.GroveSpecial?GroveSpecial.tagsOf(sc).map(t=>t.cat):[],[]).concat(((SCN()[sc]||{}).hz)||[]);
  // a lighting turnaround on any of the scene's shots (Sequencer › Lighting Plan)
  function turns(sc){return safe(()=>Object.values(SEQ.shots||{}).some(x=>x&&String(x.sc)===String(sc)&&x.light&&(SEQ.key[x.light]||{}).turn),false)}
  // a scene's script text has dialogue when a character cue (a line in capitals) is followed by a spoken line
  function hasLines(sc){const t=safe(()=>SCRIPTS[sc].text,'');if(!t)return null;const L=String(t).split('\n').slice(1).map(x=>x.trim());
    for(let i=0;i<L.length-1;i++){const c=L[i].replace(/\s*\(.*?\)\s*/g,'');if(c&&c.length<40&&c===c.toUpperCase()&&/[A-Z]/.test(c)&&!/^(INT|EXT|I\/E|CUT|FADE|DISSOLVE)\b/.test(c)&&L[i+1]&&!/^\(.*\)$/.test(L[i+1]))return true}return false}

  // ---------- the kinds of change (fixed set, grouped by category; owners apply inside decisions, not here)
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
  const byOf=K=>K.by==='d'?dirN():K.by==='p'?dpN():K.by==='m'?'':K.by==='dir'?dirN():K.by==='dp'?dpN():'';

  // The Grove's suggestions from facts it already has (never MOS; VO never suggested)
  function suggest(sc,o){const s=SCN()[sc]||{};const w=+((o.sw[sc]||{}).w)||0;const out=[];const tg=tagsOf(sc);const cast=(s.cast||[]).length;
    const add=(k,det,why)=>out.push({key:k+':'+sc,k,det,why});
    if(w&&w<=2)add('cut','','Weight '+w);
    if(cast===1&&hasLines(sc)===false)add('setups','a oner','One actor, no lines');
    if(cast===2&&turns(sc))add('cheat','both singles from one side','Two actors, one lighting turnaround');
    if(tg.includes('stunts'))add('after','',`Stunt tag`),add('double','','Stunt tag');
    if(tg.includes('weapons')||tg.includes('fire'))add('hear','',tg.includes('weapons')?'Weapon tag':'Fire tag');
    if(tg.includes('vehicles'))add('park','','Moving vehicle tag');
    if(tg.includes('water'))add('docked','','Water tag');
    if(tg.includes('animals'))add('animal','','Animal tag');
    if(tg.includes('minors'))add('older','','Minor tag');
    if(isNYU()&&safe(()=>GroveSpecial.scLevel(sc),0)>=2)add('lower','',`NYU Level ${GroveSpecial.scLevel(sc)}`);
    const bg=parseInt(String((s.d||{})['Background']||(s.d||{})['Extras']||'').match(/\d+/)||0,10);if(bg>=4)add('crowd','',`${bg} background`);
    if(s.loc&&scKeys().filter(k=>(SCN()[k]||{}).loc===s.loc).length===1)add('useset','','Only scene at its location');
    own().filter(K=>K.when&&K.when!=='never').forEach(K=>{if(trig(K.when,sc,s,tg,w))add(K.k,'',K.n+' · yours')});
    const SW=o.sw[sc]||{};const had=new Set((SW.ch||[]).map(c=>c.k));return out.filter(x=>!(SW.sug||{})[x.key]&&!had.has(x.k))}
  const TRIG=[['stunt','Stunt, fight or special-scene tag'],['turn','Turnaround over 12 hours'],['onecast','One actor called for one scene'],['bg','Background in the scene'],['oneloc','Location used for one scene'],['weather','Exterior scene'],['power','Power over a circuit or generator'],['risk','Driving, water, minor or animal tag'],['level','The scene raises the NYU level'],['music','Source music in the scene'],['low','Weight 1 or 2']];
  function trig(k,sc,s,tg,w){if(k==='stunt')return tg.includes('stunts');if(k==='bg')return /\d/.test(String((s.d||{})['Background']||''));if(k==='oneloc')return !!s.loc&&scKeys().filter(x=>(SCN()[x]||{}).loc===s.loc).length===1;
    if(k==='weather')return s.ie==='EXT';if(k==='risk')return ['vehicles','water','minors','animals'].some(x=>tg.includes(x));if(k==='level')return isNYU()&&safe(()=>GroveSpecial.scLevel(sc),0)>=2;if(k==='low')return w>0&&w<=2;
    if(k==='turn')return turns(sc);if(k==='onecast')return (s.cast||[]).some(c=>scKeys().filter(x=>((SCN()[x]||{}).cast||[]).map(String).includes(String(c))).length===1);if(k==='music')return /music|song|radio/i.test(JSON.stringify(s.d||{}));return false}

  // ---------- tiers and scores
  const tierOf=c=>(+c.cr||0)<=2?'Gives first':(+c.ad||0)<=2?'Protect':'Flex';
  const scW=(o,sc)=>+((o.sw[sc]||{}).w)||0;
  function elScenes(o,c){const L=c.links||{};const set=new Set((L.sc||[]).map(String));
    (L.role||[]).forEach(k=>scKeys().forEach(sc=>{if(((SCN()[sc]||{}).cast||[]).map(String).includes(String(k)))set.add(sc)}));
    (L.loc||[]).forEach(l=>scKeys().forEach(sc=>{if((SCN()[sc]||{}).loc===l)set.add(sc)}));return [...set].filter(sc=>SCN()[sc])}
  function hiW(o,c){const ws=elScenes(o,c).map(sc=>scW(o,sc)).filter(Boolean);return {hi:ws.length?Math.max(...ws):0,avg:ws.length?Math.round(ws.reduce((s,x)=>s+x,0)/ws.length*10)/10:0}}
  const pips=(w,click)=>`<span class="hb-pip">${[1,2,3,4,5].map(i=>click?`<button type="button" class="${i<=w?'f':''}" aria-label="Weight ${i}" onclick="${click(i)}"></button>`:`<i class="${i<=w?'f':''}"></i>`).join('')}</span>`;
  const DEPTS=['Cast','Camera & Lighting','Art','Wardrobe & Makeup','Locations','Sound & Music','Post'];
  const LV={E:'Essential',P:'Preferred',O:'Open'};
  const KMARK={'Fixed':'<i class="hb-k fx"></i>','Protect':'<i class="hb-k pr"></i>','Flex':'<i class="hb-k fl"></i>','Gives first':'<i class="hb-k gf"></i>','Ask first':'<i class="hb-k af"></i>','Undecided':'<i class="hb-k ud"></i>'};
  const SIX=['Fixed','Protect','Flex','Gives first','Ask first','Undecided'];

  // ---------- budget accounts: the Cap Solver's money view (tiers live in the budget; marks live here)
  const BBok=()=>{const h=H();return !!(h&&window.GroveBB&&h.canSee('budget')&&h.sensLevel('money')!=='n')};
  const bbEd=()=>safe(()=>GroveBB.canEdit(),false);
  function accts(){if(!BBok())return [];const C=safe(()=>GroveBB.chart(),{});if(!Object.keys(C).length){safe(()=>GroveBB.load&&GroveBB.load().then(soon));return []}
    const b=safe(()=>GroveBB.BB(),{tier:{}});const LA=safe(()=>GroveBB.LN().A,{})||{};const out=[];Object.values(C).forEach(c=>{if(c.hide)return;Object.values(c.acc||{}).forEach(x=>{if(x.hide||!(LA[x.code]||[]).length)return;out.push({code:x.code,name:x.name,catN:c.name,cat:c.code,tier:acctTier(x.code,b)})})});return out}
  function acctTier(code,b){b=b||safe(()=>GroveBB.BB(),{tier:{}});const t=safe(()=>window.GroveBBCap&&GroveBBCap.tierOf?GroveBBCap.tierOf(code):null,null)||(b.tier||{})[code]||(b.tier||{})[String(Math.floor(+code/100)*100)]||'Flex';return t==='Skim'?'Gives first':t}

  // ---------- page state
  let tab='core',dept='All',sel=null,selSc=null,addRq={},ownEd=null,bkEd=null,accOpen={},kEd=null,kAdd=null;
  const TABS=[['core','What we protect'],['kinds','What’s fixed and what gives'],['rq','Requirements'],['w','Scene weights'],['bk','Backups']];

  // ---------- What we protect
  function meter(id,k,v,ed){return `<span class="hb-m">${[1,2,3,4,5].map(i=>`<button type="button" class="${i<=v?'f':''}" ${ed?`onclick="GroveHat.cset(${a(id)},'${k}',${i})"`:'disabled'} aria-label="${k==='cr'?'Critical':'Adaptable'} ${i}"></button>`).join('')}</span>`}
  function card(o,c,ed){const w=hiW(o,c);const t=tierOf(c);
    return `<div class="hb-card ${t==='Protect'?'t-pr':t==='Flex'?'t-fl':'t-gf'} ${sel===c.id?'sel':''}"><div class="hb-ct"><button type="button" class="hb-cn" onclick="GroveHat.open(${a(c.id)})">${e(c.n||'Untitled')}</button>${w.hi?pips(w.hi):''}</div>
      ${c.dept?`<span class="hb-dt">${e(c.dept)}</span>`:''}
      <div class="hb-mr"><b>Critical</b>${meter(c.id,'cr',+c.cr||0,ed)}</div><div class="hb-mr"><b>Adaptable</b>${meter(c.id,'ad',+c.ad||0,ed)}</div>
      ${c.fb?`<div class="hb-fb"><b>Fallback</b> ${e(c.fb)}</div>`:''}${c.eth?`<span class="hb-eth">Ethical flag · ${e(c.eth)}</span>`:''}
      ${landOf(o,c)}</div>`}
  function landOf(o,c){const L=elScenes(o,c);if(!L.length||L.length>3)return '';const rows=L.map(sc=>((o.sw[sc]||{}).land||[]).filter(Boolean).map(l=>`<li><b>Sc ${e(sc)}</b> ${e(l)}</li>`).join('')).join('');return rows?`<ul class="hb-land">${rows}</ul>`:''}
  function coreHTML(o,ed){const C=o.core.filter(c=>dept==='All'||c.dept===dept);const col=(k,sub)=>{const L=C.filter(c=>tierOf(c)===k);
      return `<div class="hb-col ${k==='Protect'?'t-pr':k==='Flex'?'t-fl':'t-gf'}"><div class="hb-ch">${KMARK[k]}<h3>${k}</h3><span>${L.length}</span></div><div class="hb-cs">${sub}</div>${L.map(c=>card(o,c,ed)).join('')||'<div class="hb-none">None yet</div>'}</div>`};
    const used=[...new Set(o.core.map(c=>c.dept).filter(Boolean))];
    return `<div class="hb-bar"><div class="hb-chips">${['All'].concat(DEPTS.filter(d=>used.includes(d))).map(d=>`<button type="button" class="${dept===d?'on':''}" onclick="GroveHat.dept(${a(d)})">${e(d)}</button>`).join('')}</div>${ed?`<button type="button" class="btn or" onclick="GroveHat.cadd()">+ Element</button>`:''}</div>
      ${o.core.length?`<div class="hb-cols">${col('Protect','Critical · hard to adapt')}${col('Flex','Critical · the fallback is the plan')}${col('Gives first','Less critical')}</div>`:`<div class="hempty">${ed?'Add what the film can’t lose: a performance, a casting choice, a location’s feel, a prop, a piece of music.':'Nothing in the Creative Core yet.'}</div>`}`}
  // the element panel
  function chipTog(id,k,v,on,label,ed){return `<button type="button" class="hb-tg ${on?'on':''}" ${ed?`onclick="GroveHat.link(${a(id)},'${k}',${a(v)})"`:'disabled'}>${e(label)}</button>`}
  function rqChips(path,L,ed){return `<span class="hb-rqs">${(L||[]).map((r,i)=>`<span class="hb-rq ${r.lv||'P'}"><button type="button" class="hb-rqb" ${ed?`onclick="GroveHat.rqLv(${a(path)},${a(r.id)})" title="${LV[r.lv||'P']} · click to change"`:'disabled'}>${e(r.n)} · ${LV[r.lv||'P']}</button>${ed?`<button type="button" class="hb-rqx" aria-label="Remove ${e(r.n)}" onclick="GroveHat.rqDel(${a(path)},${a(r.id)})">✕</button>`:''}</span>`).join('')}
    ${ed?`<span class="hb-rqa"><input aria-label="New requirement ${e(path)}" placeholder="+ Requirement" value="${e(addRq[path]||'')}" oninput="GroveHat.rqTyp(${a(path)},this.value)" onkeydown="if(event.key==='Enter'){GroveHat.rqAdd(${a(path)});}"><select aria-label="Level ${e(path)}" onchange="GroveHat.rqAdd(${a(path)},this.value);this.value=''"><option value="">Add as…</option><option value="E">Essential</option><option value="P">Preferred</option><option value="O">Open</option></select></span>`:''}</span>`}
  function panelHTML(o,ed){const c=o.core.find(x=>x.id===sel);if(!c)return '';const L=c.links||{};const w=hiW(o,c);const dis=ed?'':'disabled';
    const f=(lab,k,ph)=>`<label class="hb-f"><span>${lab}</span><input aria-label="${e(lab)}" value="${e(c[k]||'')}" placeholder="${e(ph||'')}" ${dis} onchange="GroveHat.cset(${a(c.id)},'${k}',this.value)"></label>`;
    return `<aside class="hb-pan"><div class="hb-ph"><h3>${e(c.n||'Untitled')}</h3><button type="button" class="hb-x" aria-label="Close" onclick="GroveHat.open(null)">✕</button></div>
      <span class="hb-tier">${KMARK[tierOf(c)]}${tierOf(c)}</span>${w.hi?`<span class="hb-hi">Highest scene ${pips(w.hi)}${w.avg&&w.avg!==w.hi?` · average ${w.avg}`:''}</span>`:''}
      ${f('Name','n')}
      <label class="hb-f"><span>Department</span><select aria-label="Department" ${dis} onchange="GroveHat.cset(${a(c.id)},'dept',this.value)"><option value="">—</option>${DEPTS.map(d=>`<option ${c.dept===d?'selected':''}>${e(d)}</option>`).join('')}</select></label>
      <div class="hb-mr"><b>Critical</b>${meter(c.id,'cr',+c.cr||0,ed)}</div><div class="hb-mr"><b>Adaptable</b>${meter(c.id,'ad',+c.ad||0,ed)}</div>
      <label class="hb-f"><span>Decision owner</span><select aria-label="Decision owner" ${dis} onchange="GroveHat.cset(${a(c.id)},'own',this.value)">${[['mine','Mine'],['joint','Joint · '+dirN()],['theirs','Theirs']].map(([k,n])=>`<option value="${k}" ${(c.own||'mine')===k?'selected':''}>${e(n)}</option>`).join('')}</select></label>
      ${c.own==='theirs'?f('Who decides','ownW'):''}
      ${f('Fallback','fb','Written early, e.g. battery lights only')}
      ${f('Evidence on screen','ev','What we’ll see when it lands')}
      ${f('Ethical or representational consideration','eth','Leave blank if none')}
      ${c.eth?'<div class="hb-note">Any change to it is joint, and Producer Hat never suggests loosening it.</div>':''}
      <div class="hb-sub">Scenes</div><div class="hb-tgs">${scKeys().map(sc=>chipTog(c.id,'sc',sc,(L.sc||[]).map(String).includes(sc),'Sc '+sc,ed)).join('')||'<span class="hb-none">No scenes yet</span>'}</div>
      ${castKeys().length?`<div class="hb-sub">Roles</div><div class="hb-tgs">${castKeys().map(k=>chipTog(c.id,'role',k,(L.role||[]).map(String).includes(String(k)),roleName(k),ed)).join('')}</div>`:''}
      ${locKeys().length?`<div class="hb-sub">Locations</div><div class="hb-tgs">${locKeys().map(k=>chipTog(c.id,'loc',k,(L.loc||[]).includes(k),k,ed)).join('')}</div>`:''}
      ${landOf(o,c)?`<div class="hb-sub">Must land</div>${landOf(o,c)}`:''}
      <div class="hb-sub">Requirements</div>${rqChips('core:'+c.id,c.req,ed)}
      <div class="hb-sub">Second choice</div>${bkCell('core:'+c.id,c.bk,ed)}
      ${ed?`<div class="hb-pf"><button type="button" class="btn danger" onclick="GroveHat.cdel(${a(c.id)},this)">Delete</button></div>`:''}</aside>`}

  // ---------- What's fixed and what gives
  function kindsHTML(o,ed){const A=accts();const acm=o.acm||{};const lv=nyuLevel();
    const box=k=>{const core=['Protect','Flex','Gives first'].includes(k)?o.core.filter(c=>tierOf(c)===k):[];const mine=o.kinds.filter(x=>x.kind===k);
      const auto=k==='Fixed'&&isNYU()&&lv>=2?[{n:`NYU Level ${lv}`,note:'Rule gate'}]:[];
      const ac=A.filter(x=>acm[x.code]?acm[x.code]===k:x.tier===k);
      return `<div class="hb-kb"><div class="hb-kh">${KMARK[k]}<h3>${k}</h3>${ed?`<button type="button" class="hb-ka" aria-label="Add to ${k}" onclick="GroveHat.kadd(${a(k)})">+</button>`:''}</div>
        ${auto.map(x=>`<div class="hb-ki"><b>${e(x.n)}</b><small>${e(x.note)}</small></div>`).join('')}
        ${core.map(c=>`<div class="hb-ki"><button type="button" class="hb-kl" onclick="GroveHat.tab('core');GroveHat.open(${a(c.id)})">${e(c.n)}</button></div>`).join('')}
        ${mine.map(x=>kEd===x.id&&ed?kForm(x):`<div class="hb-ki"><button type="button" class="hb-kl" ${ed?`onclick="GroveHat.kedit(${a(x.id)})"`:'disabled'}>${e(x.n)}</button>${x.note||x.who?`<small>${e([x.note,k==='Ask first'&&x.who?x.who:''].filter(Boolean).join(' · '))}</small>`:''}</div>`).join('')}
        ${kAdd===k&&ed?kForm({id:'',n:'',note:'',kind:k,who:''}):''}
        ${ac.length?`<details class="hb-acc" ${accOpen[k]?'open':''} ontoggle="GroveHat.accT(${a(k)},this.open)"><summary>Budget · ${ac.length} account${ac.length===1?'':'s'}</summary>${ac.map((x,i)=>`${i===0||ac[i-1].cat!==x.cat?`<div class="hb-acat">${e(x.catN)}</div>`:''}<div class="hb-ar"><span><b>${e(x.name)}</b> <small>${e(x.code)}</small></span><select aria-label="Kind for ${e(x.code)}" title="${e(x.catN)} · ${e(x.name)}" ${bbEd()&&ed?'':'disabled'} onchange="GroveHat.acct(${a(x.code)},this.value)">${SIX.map(s=>`<option ${(acm[x.code]||x.tier)===s?'selected':''}>${s}</option>`).join('')}</select></div>`).join('')}</details>`:''}
        ${!auto.length&&!core.length&&!mine.length&&!ac.length&&kAdd!==k?'<div class="hb-none">Nothing yet</div>':''}</div>`};
    return `<div class="hb-kg">${SIX.map(box).join('')}</div>`}
  function kForm(x){const id=x.id;return `<div class="hb-kf"><input aria-label="Item name" placeholder="What it is" value="${e(x.n)}" id="hbKn"><input aria-label="Item note" placeholder="Note, e.g. hard maximum" value="${e(x.note||'')}" id="hbKo">
    <div class="hb-kfr"><select aria-label="Kind" id="hbKk">${SIX.map(s=>`<option ${x.kind===s?'selected':''}>${s}</option>`).join('')}</select><input aria-label="Ask who" placeholder="Ask who (Ask first)" value="${e(x.who||'')}" id="hbKw"></div>
    <div class="hb-kfr"><button type="button" class="btn or" onclick="GroveHat.ksave(${a(id)})">Save</button><button type="button" class="btn" onclick="GroveHat.kcancel()">Cancel</button>${id?`<button type="button" class="btn danger" onclick="GroveHat.kdel(${a(id)},this)">Delete</button>`:''}</div></div>`}

  // ---------- Requirements
  function rqHTML(o,ed){const rows=[];
    o.core.forEach(c=>rows.push(`<div class="hb-rr"><div><b class="hb-rn">${e(c.n||'Untitled')}</b>${c.dept?`<span class="hb-dt">${e(c.dept)}</span>`:''}</div>${rqChips('core:'+c.id,c.req,ed)}</div>`));
    castKeys().forEach(k=>{const L=o.roles[k]||[];if(!L.length&&!ed)return;rows.push(`<div class="hb-rr"><div><b class="hb-rn">${e(roleName(k))}</b><span class="hb-dt">Role traits</span></div>${rqChips('role:'+k,L,ed)}</div>`)});
    dayKeys().forEach(k=>{const L=o.dayreq[k]||[];if(!L.length&&!ed)return;rows.push(`<div class="hb-rr"><div><b class="hb-rn">${e(dayName(k))}</b><span class="hb-dt">Schedule</span></div>${rqChips('day:'+k,L,ed)}</div>`)});
    return rows.length?`<div class="hb-rl">${rows.join('')}</div><div class="hb-lg"><span class="hb-rq E"><b>Essential</b></span><span class="hb-rq P"><b>Preferred</b></span><span class="hb-rq O"><b>Open</b></span></div>`:`<div class="hempty">Add elements to the Creative Core, cast to the Schedule, or shoot days, and their requirements go here.</div>`}

  // ---------- Scene weights
  function chChip(c,sc,ed){const K=kindOf(c.k);return `<span class="hb-cc">${e(K.n)}${c.det?` <i>· ${e(c.det)}</i>`:''}${c.rw?`<em>Rewrite needed · ${e(dirN())}</em>`:''}${ed&&selSc===sc?`<button type="button" class="hb-ccx" aria-label="Remove ${e(K.n)}" onclick="GroveHat.chDel(${a(sc)},${a(c.id)},this)">✕</button>`:''}</span>`}
  function wHTML(o,ed){const ks=scKeys();if(!ks.length)return `<div class="hempty">Scenes come from the Schedule. Add or link a script there, then score them here.</div>`;
    let nSug=0,nAmb=0;const rows=ks.map(sc=>{const SW=o.sw[sc]||{};const w=+SW.w||0;const sug=suggest(sc,o);nSug+=sug.length;const amb=w>=4&&!(SW.ch||[]).length;if(amb)nAmb++;const op=selSc===sc;
      return `<tr class="${amb?'amb':''} ${op?'op':''}"><td class="hb-sn"><button type="button" class="hb-scb" onclick="GroveHat.sc(${a(sc)})"><b>Sc ${e(sc)}</b><span>${e(scShort(sc))}</span></button></td>
        <td class="hb-sw">${pips(w,ed?i=>`GroveHat.w(${a(sc)},${i})`:null)}<span class="hb-wb" style="width:${w*15}px"></span></td>
        <td class="hb-ml">${[0,1,2].map(i=>{const v=(SW.land||[])[i]||'';if(!ed)return v?`<div class="hb-l">${e(v)}</div>`:'';if(i>0&&!(SW.land||[])[i-1]&&!v)return '';return `<input class="hb-li" aria-label="Sc ${e(sc)} must land ${i+1}" placeholder="${i?'Another line it must land':'What this scene has to do'}" value="${e(v)}" onchange="GroveHat.land(${a(sc)},${i},this.value)">`}).join('')}</td>
        <td><div class="hb-chs">${(SW.ch||[]).map(c=>chChip(c,sc,ed)).join('')}${sug.map(x=>`<span class="hb-sg"><b>${e(kindOf(x.k).n)}</b>${x.det?` · ${e(x.det)}`:''} <i>${e(x.why)}</i>${ed?`<button type="button" class="btn s" onclick="GroveHat.sugAcc(${a(sc)},${a(x.key)})">Accept</button><button type="button" class="btn s" onclick="GroveHat.sugRej(${a(sc)},${a(x.key)})">Reject</button>`:''}</span>`).join('')}${amb?`<span class="hb-amb">Nothing agreed ahead yet</span>`:''}</div></td></tr>
        ${op?`<tr class="hb-op"><td colspan="4">${scOpen(o,sc,ed)}</td></tr>`:''}`}).join('');
    const sc0=o.scored;const lk=(o.locks||{}).sched;
    return `<div class="hb-bar"><div class="hb-chips">
        ${sc0?`<button type="button" class="hb-st on" ${ed?`onclick="GroveHat.scored(false,this)"`:'disabled'}>✓ Scored with ${e(sc0.dir||dirN())} · ${e(atS(sc0.at))}</button>`:ed?`<button type="button" class="hb-st" onclick="GroveHat.scored(true)">Mark scored with ${e(dirN())}</button>`:''}
        ${nSug?`<span class="hb-st dot">${nSug} suggested · accept or reject</span>`:''}${nAmb?`<span class="hb-st amb">${nAmb} weight 4–5 scene${nAmb===1?'':'s'} with nothing agreed ahead</span>`:''}
        ${lk?`<span class="hb-st ${lk<=today()?'on':'dash'}">Schedule lock · ${e(dS(lk))}${lk>today()?' · checks again':''}</span>`:''}</div>
        ${ed?`<button type="button" class="btn" onclick="GroveHat.ownNew()">+ Your own change</button>`:''}</div>
      <table class="hb-wt"><thead><tr><th>Scene</th><th>Weight</th><th>Must land</th><th>Changes agreed ahead</th></tr></thead><tbody>${rows}</tbody></table>
      ${rolesHTML(o,ed)}`}
  function scOpen(o,sc,ed){const SW=o.sw[sc]||{};const s=SCN()[sc]||{};const els=o.core.filter(c=>elScenes(o,c).includes(sc));
    const opts=CATS.map(cat=>`<optgroup label="${e(cat)}">${KINDS.filter(k=>k.cat===cat).map(k=>`<option value="${k.k}">${e(k.n)}</option>`).join('')}${own().filter(k=>k.cat===cat).map(k=>`<option value="${e(k.k)}">${e(k.n)} · yours</option>`).join('')}</optgroup>`).join('');
    return `<div class="hb-so"><div class="hb-so1"><div class="hb-sub">${e(scSet(sc)||'Scene '+sc)}</div>${s.syn?`<p class="hb-syn">${e(s.syn)}</p>`:''}
        <label class="hb-f"><span>Why it matters</span><input aria-label="Sc ${e(sc)} why it matters" value="${e(SW.why||'')}" ${ed?'':'disabled'} onchange="GroveHat.why(${a(sc)},this.value)"></label>
        ${els.length?`<div class="hb-sub">Creative Core</div>${els.map(c=>`<button type="button" class="hb-kl" onclick="GroveHat.tab('core');GroveHat.open(${a(c.id)})">${KMARK[tierOf(c)]}${e(c.n)}</button>`).join('')}`:''}</div>
      ${ed?`<div class="hb-so2"><div class="hb-sub">Add a change agreed with ${e(dirN())}</div><div class="hb-addc"><select aria-label="Kind of change" id="hbChK"><option value="">Kind of change…</option>${opts}<option value="__own">+ Your own change…</option></select>
        <input aria-label="Change detail" id="hbChD" placeholder="Detail, e.g. the wide only"><label class="hb-cb"><input type="checkbox" id="hbChR"> Needs new words</label><button type="button" class="btn or" onclick="GroveHat.chAdd(${a(sc)})">Add</button></div></div>`:''}</div>`}
  function rolesHTML(o,ed){const ks=castKeys();if(!ks.length)return '';return `<h2 class="hb-h2">Role traits</h2><div class="hb-rl">${ks.map(k=>`<div class="hb-rr"><div><b class="hb-rn">${e(roleName(k))}</b></div>${rqChips('role:'+k,o.roles[k],ed)}</div>`).join('')}</div>`}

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
  function ownHTML(){const x=ownEd;if(!x)return '';const L=own();
    return `<div class="hb-own"><div class="hb-ph"><h3>${x.k&&L.some(y=>y.k===x.k)?'Edit your change':'Your own change'}</h3><button type="button" class="hb-x" aria-label="Close" onclick="GroveHat.ownClose()">✕</button></div>
      <div class="hb-og"><label class="hb-f"><span>Name</span><input aria-label="Change name" value="${e(x.n||'')}" placeholder="e.g. Move it to the stairwell" onchange="GroveHat.ownSet('n',0,this.value)"></label>
      <label class="hb-f"><span>Category</span><select aria-label="Change category" onchange="GroveHat.ownSet('cat',0,this.value)">${CATS.map(c=>`<option ${x.cat===c?'selected':''}>${e(c)}</option>`).join('')}</select></label>
      <label class="hb-f"><span>Who agrees</span><select aria-label="Who agrees" onchange="GroveHat.ownSet('by',0,this.value)">${[['dir',dirN()],['dp',dpN()+' (DP)'],['m','Just me']].map(([k,n])=>`<option value="${k}" ${x.by===k?'selected':''}>${e(n)}</option>`).join('')}</select></label></div>
      <div class="hb-sub">What it does</div>
      <div class="hb-blks">${(x.blk||[]).map((b,i)=>`<div class="hb-blk"><span class="hb-bg">${e((BLK[b.k]||{}).g||'')}</span><b>${e((BLK[b.k]||{}).n||b.k)}</b>${blkInput(i,b)}<button type="button" class="hb-x" aria-label="Remove block ${i+1}" onclick="GroveHat.ownSet('blkdel',${i})">✕</button></div>`).join('')||'<div class="hb-none">Pick building blocks below</div>'}</div>
      <select aria-label="Add a building block" onchange="GroveHat.ownSet('blkadd',0,this.value);this.value=''"><option value="">+ Building block…</option>${BLOCKS.map(([g,L])=>`<optgroup label="${e(g)}">${L.map(([k,n])=>`<option value="${k}">${e(n)}</option>`).join('')}</optgroup>`).join('')}</select>
      <div class="hb-og"><label class="hb-f"><span>Suggest it when</span><select aria-label="Suggest it when" onchange="GroveHat.ownSet('when',0,this.value)"><option value="never" ${!x.when||x.when==='never'?'selected':''}>Never</option>${TRIG.map(([k,n])=>`<option value="${k}" ${x.when===k?'selected':''}>${e(n)}</option>`).join('')}</select></label>
      <label class="hb-f"><span>Saves about (min)</span><input aria-label="Saves about minutes" inputmode="numeric" value="${e(x.min??'')}" onchange="GroveHat.ownSet('min',0,this.value)"></label></div>
      <div class="hb-pf"><button type="button" class="btn or" onclick="GroveHat.ownSave()">Save</button>${selSc?`<button type="button" class="btn" onclick="GroveHat.ownSave(${a(selSc)})">Save and agree it for sc ${e(selSc)}</button>`:''}${L.some(y=>y.k===x.k)?`<button type="button" class="btn danger" onclick="GroveHat.ownDel(this)">Delete</button>`:''}</div>
      ${L.length?`<div class="hb-sub">Yours</div><div class="hb-tgs">${L.map(y=>`<button type="button" class="hb-tg ${y.k===x.k?'on':''}" onclick="GroveHat.ownEdit(${a(y.k)})">${e(y.n)} · ${e(y.cat)}</button>`).join('')}</div>`:''}</div>`}

  // ---------- Backups
  function bkCell(path,bk,ed){bk=bk||{};if(bk.v)return `<span class="hb-bk ok">✓ ${e(bk.v)}</span>${ed?`<button type="button" class="hb-lnk" onclick="GroveHat.bk(${a(path)},'clear')">change</button>`:''}`;
    if(bk.acc)return `<span class="hb-bk">Accepted without · ${e(bk.why)} · ${e(atS(bk.at))}</span>${ed?`<button type="button" class="hb-lnk" onclick="GroveHat.bk(${a(path)},'clear')">change</button>`:''}`;
    if(ed&&bkEd&&bkEd.p===path)return `<span class="hb-bkf"><input aria-label="${bkEd.k==='v'?'Second choice':'Reason'}" id="hbBk" placeholder="${bkEd.k==='v'?'The second choice':'Why going without is OK'}" onkeydown="if(event.key==='Enter')GroveHat.bk(${a(path)},'save')"><button type="button" class="btn or" onclick="GroveHat.bk(${a(path)},'save')">Save</button><button type="button" class="btn" onclick="GroveHat.bk(${a(path)},'cancel')">Cancel</button></span>`;
    return `<span class="hb-amb">No second choice</span>${ed?`<button type="button" class="btn" onclick="GroveHat.bk(${a(path)},'v')">Add a second choice</button><button type="button" class="btn" onclick="GroveHat.bk(${a(path)},'acc')">Accept without</button>`:''}`}
  function gaps(o){const R=[];o.core.forEach(c=>{if(tierOf(c)==='Protect')R.push({p:'core:'+c.id,n:c.n||'Untitled',tag:'Protect',bk:c.bk});
      (c.req||[]).filter(r=>r.lv==='E').forEach(r=>R.push({p:'core:'+c.id+':'+r.id,n:`${c.n||'Untitled'} · ${r.n}`,tag:'Essential',bk:r.bk}))});
    castKeys().forEach(k=>{const E=(o.roles[k]||[]).filter(r=>r.lv==='E');if(E.length){const m=Object.assign({},(o.roles[k]||[]).find(r=>r.lv==='E')||{});R.push({p:'role:'+k+':'+E[0].id,n:`${roleName(k)} · Essential traits`,tag:'Essential',bk:m.bk})}});
    dayKeys().forEach(k=>(o.dayreq[k]||[]).filter(r=>r.lv==='E').forEach(r=>R.push({p:'day:'+k+':'+r.id,n:`${dayName(k).split(' · ')[0]} · ${r.n}`,tag:'Essential',bk:r.bk})));return R}
  function lockChip(k,n,o,ed){const v=(o.locks||{})[k]||'';const done=v&&v<=today();
    return `<span class="hb-lk ${done?'on':v?'dash':''}">${done?'✓ ':''}${n}${v?' · '+e(dS(v)):''}${v&&!done?' · checks again':''}${ed?`<input type="date" aria-label="${e(n)} date" value="${e(v)}" onchange="GroveHat.lock('${k}',this.value)">`:''}</span>`}
  function bkHTML(o,ed){const R=gaps(o);const miss=R.filter(r=>!(r.bk&&(r.bk.v||r.bk.acc)));const has=R.filter(r=>r.bk&&r.bk.v).length,acc=R.filter(r=>r.bk&&r.bk.acc).length;
    const S4=scKeys().filter(sc=>scW(o,sc)>=4);const sm=S4.filter(sc=>!((o.sw[sc]||{}).ch||[]).length);
    return `<div class="hb-locks">${lockChip('script','Script lock',o,ed)}${lockChip('loc','Location lock',o,ed)}${lockChip('sched','Schedule lock',o,ed)}</div>
      ${R.length?`<div class="hb-sum ${miss.length?'amb':''}"><h3>${miss.length?`${miss.length} Protect or Essential item${miss.length===1?' has':'s have'} no second choice`:'Every Protect and Essential item is covered'}</h3><span>${has} with a second choice · ${acc} accepted without one</span></div>
      <div class="hb-bl">${R.map(r=>{const ok=r.bk&&(r.bk.v||r.bk.acc);return `<div class="hb-br ${ok?'':'amb'}"><div><b>${e(r.n)}</b>${r.tag==='Protect'?`<span class="hb-tier">${KMARK.Protect}Protect</span>`:'<span class="hb-rq E"><b>Essential</b></span>'}</div><div class="hb-bc">${bkCell(r.p,r.bk,ed)}</div></div>`}).join('')}</div>`:`<div class="hempty">Protect elements and Essential requirements show here with their second choices.</div>`}
      ${S4.length?`<h2 class="hb-h2">Scenes · weight 4 or 5</h2><div class="hb-sum ${sm.length?'amb':''}"><h3>${sm.length?`${sm.length} scene${sm.length===1?' has':'s have'} no change agreed ahead`:'Every weight 4–5 scene has a change agreed ahead'}</h3>${sm.length?`<span>Mark them with ${e(dirN())} on Scene weights</span>`:''}</div>
        <div class="hb-bl">${S4.map(sc=>{const ch=(o.sw[sc]||{}).ch||[];return `<div class="hb-br ${ch.length?'':'amb'}"><div><b>Sc ${e(sc)} · ${e(scShort(sc))}</b>${pips(scW(o,sc))}</div><div class="hb-bc">${ch.length?ch.map(c=>chChip(c,sc,false)).join(''):`<span class="hb-amb">Nothing agreed ahead</span><button type="button" class="btn" onclick="GroveHat.tab('w');GroveHat.sc(${a(sc)})">Open Scene weights</button>`}</div></div>`}).join('')}</div>`:''}`}

  // ---------- page
  function briefHTML(){const o=rec();const ed=canEdit();const body={core:coreHTML,kinds:kindsHTML,rq:rqHTML,w:wHTML,bk:bkHTML}[tab](o,ed);
    const side=tab==='core'&&sel?panelHTML(o,ed):'';
    return `<div class="hb-top"><h1>Producer’s Brief</h1><button type="button" class="btn" onclick="GroveHat.print()">Print</button></div>
      <nav class="hb-tabs">${TABS.map(([k,n])=>`<button type="button" class="${tab===k?'on':''}" onclick="GroveHat.tab('${k}')">${n}</button>`).join('')}</nav>
      ${ownEd?ownHTML():''}<div class="hb-main ${side?'wp':''}"><div class="hb-body">${body}</div>${side}</div>`}
  const PAGES={'Producer’s Brief':briefHTML,"Producer's Brief":briefHTML};

  // ---------- print: the Brief (portrait)
  function prSrc(){const o=rec();const ph=t=>`<div class="prhd hb-prh"><h1>${e(title())}</h1><b>Producer’s Brief</b><span>${e(t)}</span></div>`;let out='';
    const L=k=>o.core.filter(c=>tierOf(c)===k);
    out+=`<section class="prpage portrait">${ph('What we protect')}${['Protect','Flex','Gives first'].map(k=>L(k).length?`<h3 class="hb-prk">${k}</h3><table class="hb-prt"><thead><tr><th>Element</th><th>Dept.</th><th>Critical</th><th>Adaptable</th><th>Fallback</th></tr></thead><tbody>${L(k).map(c=>`<tr><td><b>${e(c.n)}</b>${c.eth?`<br><small>Ethical flag · ${e(c.eth)}</small>`:''}</td><td>${e(c.dept||'')}</td><td>${+c.cr||0} of 5</td><td>${+c.ad||0} of 5</td><td>${e(c.fb||'')}</td></tr>`).join('')}</tbody></table>`:'').join('')}
      <h3 class="hb-prk">What’s fixed and what gives</h3><table class="hb-prt"><tbody>${SIX.map(k=>{const its=(['Protect','Flex','Gives first'].includes(k)?L(k).map(c=>c.n):[]).concat(o.kinds.filter(x=>x.kind===k).map(x=>x.n+(x.note?' ('+x.note+')':'')));return its.length?`<tr><td><b>${k}</b></td><td>${its.map(e).join(' · ')}</td></tr>`:''}).join('')}</tbody></table></section>`;
    const ks=scKeys().filter(sc=>scW(o,sc)||((o.sw[sc]||{}).land||[]).some(Boolean));
    if(ks.length)out+=`<section class="prpage portrait">${ph('Scene weights')}<table class="hb-prt"><thead><tr><th>Sc</th><th>Weight</th><th>Must land</th><th>Agreed ahead</th></tr></thead><tbody>${ks.map(sc=>{const SW=o.sw[sc]||{};return `<tr><td><b>${e(sc)}</b> ${e(scShort(sc))}</td><td>${pips(+SW.w||0)}</td><td>${(SW.land||[]).filter(Boolean).map(e).join('<br>')}</td><td>${(SW.ch||[]).map(c=>e(kindOf(c.k).n)+(c.det?' · '+e(c.det):'')+(c.rw?' · Rewrite needed':'')).join('<br>')}</td></tr>`}).join('')}</tbody></table></section>`;
    const R=gaps(o);if(R.length)out+=`<section class="prpage portrait">${ph('Backups')}<table class="hb-prt"><thead><tr><th>Item</th><th></th><th>Second choice</th></tr></thead><tbody>${R.map(r=>`<tr><td><b>${e(r.n)}</b></td><td>${r.tag}</td><td>${r.bk&&r.bk.v?e(r.bk.v):r.bk&&r.bk.acc?'Accepted without · '+e(r.bk.why):'<b class="hb-prm">None yet</b>'}</td></tr>`).join('')}</tbody></table></section>`;
    return {h:out,sel:[['brief','Producer’s Brief']],opt:{bw:false,prep:''},file:typeof groveFile==='function'?groveFile('Producers Brief'):'Producers Brief'}}

  // ---------- css
  const IND='#2f3590';
  const css=`
  .wrap.hb-on .panel{display:none}
  .hb-top{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin:4px 0 14px}.hb-top h1{font:600 34px 'EB Garamond',Garamond,serif;margin:0;color:#111}
  .hb-tabs{display:flex;border-bottom:1.5px solid #111;overflow-x:auto;margin-bottom:14px}.hb-tabs button{border:1.5px solid transparent;border-bottom:0;background:none;padding:9px 16px;font:900 13px Lato,sans-serif;color:#111;white-space:nowrap;margin-bottom:-1.5px}
  .hb-tabs button.on{border-color:#111;background:#fff;color:#bd5103}
  .hb-main{display:block}.hb-main.wp{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px;align-items:start}
  .hb-bar{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:12px;flex-wrap:wrap}.hb-chips{display:flex;gap:6px;flex-wrap:wrap}
  .hb-chips>button{border:1.5px solid #111;background:#fff;padding:5px 10px;font:700 12.5px Lato,sans-serif;color:#111}.hb-chips>button.on{background:#111;color:#fff}
  .hb-cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:start}
  .hb-col{border:1.5px solid #111;background:#fff;padding-bottom:10px}.hb-ch{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid #111}.hb-ch h3{font:600 22px 'EB Garamond',Garamond,serif;margin:0;flex:1}.hb-ch span{font:900 12px Lato,sans-serif}
  .hb-col.t-pr .hb-ch{background:#bd5103;color:#fff;border-color:#bd5103}.hb-col.t-pr .hb-ch .hb-k.pr{background:#fff}
  .hb-cs{font:900 11.5px Lato,sans-serif;padding:7px 12px;border-bottom:1px solid #ddd6c9;color:#111}
  .hb-k{display:inline-block;width:14px;height:14px;flex:none;vertical-align:-2px;margin-right:6px;box-sizing:border-box}.hb-k.fx{background:#111}.hb-k.pr{background:#bd5103}.hb-k.fl{border:2.5px solid #bd5103}
  .hb-k.gf{border:2px dotted #bd5103}.hb-k.af{border:2px solid #111}.hb-k.ud{background:repeating-linear-gradient(45deg,#111 0 1.5px,#fff 1.5px 4px);border:1px solid #111}
  .hb-card{margin:10px 10px 0;border:1px solid #111;border-left:5px solid #bd5103;padding:9px 11px;background:#fff}.hb-card.t-fl{border-left:5px double #bd5103}.hb-card.t-gf{border-left:3px dotted #bd5103}.hb-card.sel{box-shadow:0 0 0 2px #111}
  .hb-ct{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}.hb-cn{border:0;background:none;padding:0;text-align:left;font:600 19px 'EB Garamond',Garamond,serif;color:#111;cursor:pointer}.hb-cn:hover{text-decoration:underline}
  .hb-dt{display:inline-block;border:1px solid #111;font:900 10.5px Lato,sans-serif;padding:1px 6px;margin:5px 6px 6px 0;color:#111}
  .hb-mr{display:grid;grid-template-columns:78px minmax(0,1fr);align-items:center;gap:8px;margin:5px 0}.hb-mr b{font:900 11.5px Lato,sans-serif}
  .hb-m{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}.hb-m button{height:13px;border:1px solid #111;background:#fff;padding:0;cursor:pointer}.hb-m button.f{background:#111}.hb-m button:disabled{cursor:default}
  .hb-fb{font:12.5px Lato,sans-serif;margin-top:8px;color:#111}.hb-fb b{font-weight:900}
  .hb-eth{display:inline-block;border:1.5px solid #111;font:900 11px Lato,sans-serif;padding:2px 7px;margin-top:8px}
  .hb-land{list-style:none;margin:8px 0 0;padding:0}.hb-land li{font:15px 'EB Garamond',Garamond,serif;color:#111;margin:2px 0}.hb-land b{font:900 10.5px Lato,sans-serif;margin-right:4px}
  .hb-pip{display:inline-flex;gap:3px;align-items:center;vertical-align:middle}.hb-pip i,.hb-pip button{width:10px;height:10px;border-radius:50%;border:1.5px solid #bd5103;background:#fff;padding:0;box-sizing:border-box}
  .hb-pip i.f,.hb-pip button.f{background:#bd5103}.hb-pip button{width:14px;height:14px;cursor:pointer}
  .hb-none{font:700 12px Lato,sans-serif;color:#111;padding:10px 12px}
  .hb-pan{border:1.5px solid #111;background:#fff;padding:12px 14px;position:sticky;top:8px;max-height:calc(100vh - 140px);overflow:auto}
  .hb-ph{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}.hb-ph h3{font:600 22px 'EB Garamond',Garamond,serif;margin:0}
  .hb-x{border:0;background:none;font:900 14px Lato,sans-serif;color:#111;cursor:pointer;padding:2px 4px}
  .hb-tier{display:inline-flex;align-items:center;font:900 11.5px Lato,sans-serif;margin:6px 10px 4px 0}.hb-hi{font:700 12px Lato,sans-serif}
  .hb-f{display:flex;flex-direction:column;gap:3px;margin:8px 0}.hb-f>span{font:900 11.5px Lato,sans-serif;color:#111}.hb-f input,.hb-f select{border:1.5px solid #111;padding:5px 7px;font:13px Lato,sans-serif;background:#fff;color:#111}
  .hb-sub{font:900 11.5px Lato,sans-serif;margin:12px 0 5px;text-transform:uppercase;letter-spacing:.4px;color:#111}
  .hb-note{font:700 12px Lato,sans-serif;border-left:3px solid #111;padding-left:7px}
  .hb-tgs{display:flex;flex-wrap:wrap;gap:5px}.hb-tg{border:1px solid #111;background:#fff;font:700 11.5px Lato,sans-serif;padding:3px 7px;color:#111;cursor:pointer}.hb-tg.on{background:#111;color:#fff}
  .hb-rqs{display:flex;flex-wrap:wrap;gap:5px;align-items:center}
  .hb-rq{display:inline-flex;align-items:stretch;font:900 11.5px Lato,sans-serif}.hb-rq b{padding:3px 8px}
  .hb-rq.E{background:${IND};color:#fff}.hb-rq.P{background:#dfe1f3;color:${IND}}.hb-rq.O{border:1.5px dashed ${IND};color:${IND};background:#fff}
  .hb-rqb{border:0;background:none;color:inherit;font:inherit;padding:3px 8px;cursor:pointer}.hb-rqb:disabled{cursor:default}.hb-rqx{border:0;background:none;color:inherit;font:900 10px Lato,sans-serif;padding:0 6px 0 0;cursor:pointer}
  .hb-rqa{display:inline-flex;gap:4px}.hb-rqa input{border:1px solid ${IND};padding:3px 6px;font:12px Lato,sans-serif;width:150px}.hb-rqa select{border:1px solid ${IND};font:700 11.5px Lato,sans-serif;color:${IND};background:#fff}
  .hb-pf{display:flex;gap:6px;margin-top:14px;flex-wrap:wrap}
  .hb-kg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .hb-kb{border:1.5px solid #111;background:#fff;padding:10px 12px;min-height:150px}.hb-kh{display:flex;align-items:center;gap:4px;border-bottom:1px solid #ddd6c9;padding-bottom:8px;margin-bottom:4px}.hb-kh h3{font:600 21px 'EB Garamond',Garamond,serif;margin:0;flex:1}
  .hb-ka{border:1.5px solid #111;background:#fff;font:900 13px Lato,sans-serif;width:24px;height:24px;padding:0;cursor:pointer}
  .hb-ki{border-bottom:1px solid #ddd6c9;padding:7px 0}.hb-ki b,.hb-kl{font:900 13px Lato,sans-serif;color:#111}.hb-ki small{display:block;font:700 11px Lato,sans-serif;color:#111;margin-top:2px}
  .hb-kl{border:0;background:none;padding:0;text-align:left;cursor:pointer;display:inline-flex;align-items:center;margin:2px 10px 2px 0}.hb-kl:hover:not(:disabled){text-decoration:underline}.hb-kl:disabled{cursor:default}
  .hb-kf{border:1.5px solid #111;padding:8px;margin:8px 0;display:flex;flex-direction:column;gap:6px}.hb-kf input,.hb-kf select{border:1px solid #111;padding:4px 6px;font:12.5px Lato,sans-serif;min-width:0}.hb-kfr{display:flex;gap:6px;flex-wrap:wrap}.hb-kfr input{flex:1}
  .hb-acc{margin-top:8px}.hb-acc summary{font:900 12px Lato,sans-serif;cursor:pointer;padding:4px 0}.hb-ar{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:3px 0;font:12px Lato,sans-serif;border-top:1px solid #ddd6c9}.hb-acat{font:900 11px Lato,sans-serif;text-transform:uppercase;letter-spacing:.4px;padding:8px 0 3px;border-top:1.5px solid #111;margin-top:4px}.hb-ar small{font:700 10.5px Lato,sans-serif;color:#111}.hb-ar select{font:700 11.5px Lato,sans-serif;border:1px solid #111;background:#fff}
  .hb-rl{border:1.5px solid #111;background:#fff}.hb-rr{display:grid;grid-template-columns:240px minmax(0,1fr);gap:12px;padding:10px 12px;border-top:1px solid #ddd6c9;align-items:center}.hb-rr:first-child{border-top:0}
  .hb-rn{font:600 18px 'EB Garamond',Garamond,serif;display:block}
  .hb-lg{display:flex;gap:8px;margin-top:10px}
  .hb-st{border:1.5px solid #111;background:#fff;font:900 11.5px Lato,sans-serif;padding:5px 9px;color:#111}.hb-st.on{background:#111;color:#fff}.hb-st.dot{border-style:dotted}.hb-st.dash{border-style:dashed}
  .hb-st.amb,.hb-amb{background:#fcecc0;border:1.5px solid #e3a400;color:#111;font:900 11px Lato,sans-serif;padding:3px 7px;display:inline-block}
  .hb-wt{width:100%;border-collapse:collapse;background:#fff;border:1.5px solid #111}.hb-wt th{background:#111;color:#fff;font:900 12px Lato,sans-serif;text-align:left;padding:8px 10px}
  .hb-wt td{border-top:1px solid #ddd6c9;padding:10px;vertical-align:top}.hb-wt tr.amb td:first-child{box-shadow:inset 5px 0 0 #e3a400}.hb-wt tr.op td{background:#fbf6ee}
  .hb-scb{border:0;background:none;padding:0;text-align:left;cursor:pointer;display:grid;grid-template-columns:46px minmax(0,1fr);gap:6px;font:13px Lato,sans-serif;color:#111;width:100%}.hb-scb b{font-weight:900}
  .hb-sn{width:240px}.hb-sw{width:110px}.hb-wb{display:block;height:6px;background:#bd5103;margin-top:6px}
  .hb-ml{width:34%}.hb-l{font:16px 'EB Garamond',Garamond,serif}.hb-li{display:block;width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #ddd6c9;font:16px 'EB Garamond',Garamond,serif;padding:3px 0;background:transparent;color:#111}
  .hb-li:focus{outline:0;border-bottom-color:#111}
  .hb-chs{display:flex;flex-direction:column;gap:6px;align-items:flex-start}
  .hb-cc{background:#111;color:#fff;font:900 12px Lato,sans-serif;padding:5px 9px;display:inline-flex;align-items:center;flex-wrap:wrap;gap:6px}.hb-cc i{font-style:normal;font-weight:700}.hb-cc em{font-style:normal;background:#fff;color:#111;padding:1px 7px;font-size:11px}
  .hb-ccx{border:0;background:none;color:#fff;font:900 11px Lato,sans-serif;cursor:pointer;padding:0 2px}
  .hb-sg{border:2px dotted #111;font:900 12px Lato,sans-serif;padding:5px 8px;display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}.hb-sg i{font-style:normal;font-weight:900;font-size:11px}
  .btn.s{padding:1px 7px;font-size:11px}
  .hb-so{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px}.hb-syn{font:15px 'EB Garamond',Garamond,serif;margin:0 0 6px}
  .hb-addc{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.hb-addc select,.hb-addc input{border:1.5px solid #111;padding:4px 6px;font:12.5px Lato,sans-serif;background:#fff;min-width:0}.hb-addc input{flex:1}
  .hb-cb{font:700 12px Lato,sans-serif;display:inline-flex;gap:4px;align-items:center}
  .hb-h2{font:600 24px 'EB Garamond',Garamond,serif;margin:22px 0 10px}
  .hb-own{border:1.5px solid #111;background:#fff;padding:12px 14px;margin-bottom:14px}.hb-og{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
  .hb-blks{display:flex;flex-direction:column;gap:6px;margin-bottom:8px}.hb-blk{display:grid;grid-template-columns:110px minmax(0,1fr) minmax(0,1fr) 24px;gap:8px;align-items:center;border:1px solid #111;padding:5px 8px}
  .hb-blk b{font:900 12.5px Lato,sans-serif}.hb-bg{font:900 10.5px Lato,sans-serif;border:1px solid #111;padding:1px 5px;justify-self:start}.hb-blk input,.hb-blk select,.hb-own>select{border:1px solid #111;padding:4px 6px;font:12.5px Lato,sans-serif;background:#fff}
  .hb-locks{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.hb-lk{border:1.5px solid #111;background:#fff;font:900 12px Lato,sans-serif;padding:5px 9px;display:inline-flex;align-items:center;gap:8px}
  .hb-lk.on{background:#111;color:#fff}.hb-lk.on input{color-scheme:dark}.hb-lk.dash{border-style:dashed}.hb-lk input{border:1px solid currentColor;font:11px Lato,sans-serif;background:transparent;color:inherit;padding:1px 3px}
  .hb-sum{border:1.5px solid #111;background:#fff;padding:10px 14px;display:flex;gap:12px;align-items:baseline;flex-wrap:wrap;margin-bottom:10px}.hb-sum.amb{box-shadow:inset 5px 0 0 #e3a400}.hb-sum h3{font:600 21px 'EB Garamond',Garamond,serif;margin:0}.hb-sum span{font:700 12.5px Lato,sans-serif}
  .hb-bl{border:1.5px solid #111;background:#fff}.hb-br{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:12px;padding:10px 12px;border-top:1px solid #ddd6c9;align-items:center}.hb-br:first-child{border-top:0}.hb-br.amb{background:#fdf3d6;box-shadow:inset 5px 0 0 #e3a400}
  .hb-br b{font:900 13px Lato,sans-serif;display:block;margin-bottom:4px}.hb-bc{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.hb-bk{font:900 12.5px Lato,sans-serif}
  .hb-bkf{display:inline-flex;gap:6px;flex-wrap:wrap}.hb-bkf input{border:1.5px solid #111;padding:4px 6px;font:12.5px Lato,sans-serif;min-width:200px}
  .hb-lnk{border:0;background:none;font:700 12px Lato,sans-serif;text-decoration:underline;color:#111;cursor:pointer}
  .hb-prh h1{font:600 22px 'EB Garamond',Garamond,serif;margin:0}.hb-prh b{display:block;font:900 12px Lato,sans-serif;color:#bd5103}.hb-prh span{font:700 11px Lato,sans-serif}
  .hb-prk{font:600 16px 'EB Garamond',Garamond,serif;margin:12px 0 4px}.hb-prt{width:100%;border-collapse:collapse;font:10px Lato,sans-serif}.hb-prt th{background:#111;color:#fff;text-align:left;padding:4px 6px}.hb-prt td{border-bottom:1px solid #ddd6c9;padding:4px 6px;vertical-align:top}.hb-prm{color:#b00012}
  .gstg .hat.cur,.gstg button.hat.cur{background:#bd5103!important;color:#fff!important;opacity:1!important}.sp-hat{background:#bd5103;color:#fff;border:0;font:900 13px Lato,sans-serif;padding:7px 12px;cursor:pointer}
  @media (max-width:900px){.hb-main.wp{grid-template-columns:minmax(0,1fr)}.hb-pan{position:static;max-height:none}.hb-cols,.hb-kg{grid-template-columns:minmax(0,1fr)}.hb-og{grid-template-columns:minmax(0,1fr)}}
  @media (max-width:760px){.wrap.hb-on{grid-template-columns:0 1fr auto}.wrap.hb-on .side{overflow:hidden;border:0;padding:0}.wrap.hb-on .main{padding:12px 10px 40px}}
  @media (max-width:700px){.hb-top h1{font-size:27px}.hb-rr,.hb-br{grid-template-columns:minmax(0,1fr)}.hb-so{grid-template-columns:minmax(0,1fr)}
    .hb-wt thead{display:none}.hb-wt,.hb-wt tbody,.hb-wt tr,.hb-wt td{display:block;width:auto!important}.hb-wt tr{border-top:1px solid #111;position:relative}.hb-wt td{border:0;padding:6px 10px}
    .hb-blk{grid-template-columns:minmax(0,1fr) 24px}.hb-blk .hb-bg{display:none}.hb-blk b{grid-column:1}.hb-blk>input,.hb-blk>select{grid-column:1}.hb-rqa input{width:120px}}`;
  function addCss(){if(document.getElementById('hbCss'))return;const s=document.createElement('style');s.id='hbCss';s.textContent=css;document.head.appendChild(s)}
  addCss();

  {const _r=render;render=function(){
    const ae=document.activeElement;const M0=document.getElementById('main');let keep=null;
    if(ON()&&M0&&ae&&M0.contains(ae)&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&!['checkbox','date'].includes(ae.type)){keep={l:ae.getAttribute('aria-label'),v:ae.value,s:ae.selectionStart,e:ae.selectionEnd}}
    _r();{const w=document.querySelector('.wrap');if(w)w.classList.toggle('hb-on',ON())}if(!ON())return;addCss();if(!PAGES[page])page='Producer’s Brief';
    const sy=main.scrollTop;main.innerHTML=`<div class="hb">${PAGES[page]()}</div>`;panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';main.scrollTop=sy;sureMark();
    if(keep&&keep.l){const x=[...main.querySelectorAll('input,textarea')].find(y=>y.getAttribute('aria-label')===keep.l);if(x&&!x.disabled&&x.value===keep.v){x.focus();try{x.setSelectionRange(keep.s,keep.e)}catch(z){}}}}}

  // ---------- paths for requirements and backups: core:<id>[:<reqId>] · role:<castKey>[:<reqId>] · day:<dayKey>[:<reqId>]
  function rqList(o,path,make){const [k,id]=path.split(':');if(k==='core'){const c=o.core.find(x=>x.id===id);if(!c)return null;if(make)c.req=c.req||[];return c.req||[]}
    const M=k==='role'?o.roles:o.dayreq;if(make&&!M[id])M[id]=[];return M[id]||[]}
  function bkObj(o,path){const P=path.split(':');if(P[0]==='core'&&P.length===2){const c=o.core.find(x=>x.id===P[1]);return c?{t:c}:null}
    const L=rqList(o,P.slice(0,2).join(':'));const r=L&&L.find(x=>x.id===P[2]);return r?{t:r}:null}

  // ---------- API
  window.GroveHat={
    tab(k){tab=k;if(k!=='core')sel=null;if(k!=='w'){selSc=null}ownEd=null;bkEd=null;kEd=null;kAdd=null;if(!ON())GroveShell.tool('hat');else render()},
    dept(d){dept=d;render()},
    open(id){sel=id;render();if(id)setTimeout(()=>{const p=main.querySelector('.hb-pan');if(p&&p.getBoundingClientRect().top<0)p.scrollIntoView({block:'nearest'})},30)},
    cadd(){const id=nid();mut(o=>{o.core.push({id,n:'New element',dept:'',cr:4,ad:3,own:'mine',links:{sc:[],role:[],loc:[]},req:[]})});sel=id;tab='core';
      setTimeout(()=>{const i=main.querySelector('.hb-pan input[aria-label="Name"]');if(i){i.focus();i.select()}},50)},
    cset(id,k,v){mut(o=>{const c=o.core.find(x=>x.id===id);if(!c)return false;if(k==='cr'||k==='ad'){c[k]=+v}else if(k==='n'){c.n=T(v)||'Untitled'}else{const t=T(v);if(t)c[k]=t;else delete c[k]}})},
    cdel(id,b){if(!conf(b))return;mut(o=>{o.core=o.core.filter(x=>x.id!==id)});sel=null},
    link(id,k,v){mut(o=>{const c=o.core.find(x=>x.id===id);if(!c)return false;c.links=Object.assign({sc:[],role:[],loc:[]},c.links||{});const L=c.links[k].map(String);const s=String(v);c.links[k]=L.includes(s)?L.filter(x=>x!==s):L.concat(s)})},
    rqTyp(p,v){addRq[p]=v},
    rqAdd(p,lv){const n=T(addRq[p]||'');if(!n){if(lv)toast('Type the requirement first');return}addRq[p]='';mut(o=>{const L=rqList(o,p,true);if(!L)return false;L.push({id:nid(),n,lv:lv||'E'})})},
    rqLv(p,id){mut(o=>{const L=rqList(o,p);const r=L&&L.find(x=>x.id===id);if(!r)return false;r.lv={E:'P',P:'O',O:'E'}[r.lv||'P']})},
    rqDel(p,id){mut(o=>{const [k,key]=p.split(':');const L=rqList(o,p);if(!L)return false;const i=L.findIndex(x=>x.id===id);if(i<0)return false;L.splice(i,1);if(k==='role'&&!L.length)delete o.roles[key];if(k==='day'&&!L.length)delete o.dayreq[key]})},
    // fixed and what gives
    kadd(k){kAdd=k;kEd=null;render();setTimeout(()=>{const i=document.getElementById('hbKn');if(i)i.focus()},30)},
    kedit(id){kEd=id;kAdd=null;render();setTimeout(()=>{const i=document.getElementById('hbKn');if(i)i.focus()},30)},
    kcancel(){kEd=null;kAdd=null;render()},
    ksave(id){const g=x=>T((document.getElementById(x)||{}).value||'');const n=g('hbKn');if(!n){toast('Name it first');return}const it={n,note:g('hbKo'),kind:(document.getElementById('hbKk')||{}).value||'Flex',who:g('hbKw')};
      mut(o=>{if(id){const x=o.kinds.find(y=>y.id===id);if(!x)return false;Object.assign(x,it)}else o.kinds.push(Object.assign({id:nid()},it))});kEd=null;kAdd=null},
    kdel(id,b){if(!conf(b))return;mut(o=>{o.kinds=o.kinds.filter(x=>x.id!==id)});kEd=null},
    accT(k,v){accOpen[k]=!!v},
    acct(code,v){if(!bbEd()){toast('You can view the budget, not change it');return}
      if(['Protect','Flex','Gives first'].includes(v)){safe(()=>GroveBB.mutBB(b=>{b.tier=b.tier||{};b.tier[code]=v},1));mut(o=>{if(!o.acm[code])return false;delete o.acm[code]},true)}
      else mut(o=>{o.acm[code]=v},true);accOpen[v]=true;setTimeout(soon,30)},
    // scene weights
    sc(k){selSc=selSc===k?null:k;ownEd=null;render()},
    w(sc,i){mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};const was=+SW.w||0;if(was===i)return false;SW.w=i;if(o.scored)logIt(o,`Sc ${sc} weight ${was||'—'} → ${i}`,'Changed after scoring')})},
    why(sc,v){mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};const t=T(v);if(t)SW.why=t;else delete SW.why})},
    land(sc,i,v){mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};const L=(SW.land||[]).slice();L[i]=T(v);SW.land=L.filter(Boolean).slice(0,3)})},
    scored(on,b){if(!on&&!conf(b))return;mut(o=>{if(on){o.scored={at:Date.now(),dir:dirN()};logIt(o,`Story weights scored with ${dirN()}`,'')}else{o.scored=null;logIt(o,'Scoring mark cleared','')}})},
    sugAcc(sc,key){const x=suggest(sc,rec()).find(y=>y.key===key);if(!x)return;mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};SW.sug=Object.assign({},SW.sug,{[key]:'acc'});(SW.ch=SW.ch||[]).push({id:nid(),k:x.k,det:x.det||'',src:'suggested',at:Date.now()});logIt(o,`Sc ${sc} · accepted ${kindOf(x.k).n}`,x.why)})},
    sugRej(sc,key){const x=suggest(sc,rec()).find(y=>y.key===key);mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};SW.sug=Object.assign({},SW.sug,{[key]:'rej'});logIt(o,`Sc ${sc} · rejected ${x?kindOf(x.k).n:'a suggestion'}`,x?x.why:'')})},
    chAdd(sc){const k=(document.getElementById('hbChK')||{}).value||'';if(k==='__own'){GroveHat.ownNew();return}if(!k){toast('Pick a kind of change');return}
      const det=T((document.getElementById('hbChD')||{}).value||'');const rw=!!(document.getElementById('hbChR')||{}).checked;
      mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};(SW.ch=SW.ch||[]).push(Object.assign({id:nid(),k,det,src:'session',at:Date.now()},rw?{rw:1}:{}));logIt(o,`Sc ${sc} · agreed ${kindOf(k).n}${det?' · '+det:''}`,'')})},
    chDel(sc,id,b){if(!conf(b))return;mut(o=>{const SW=o.sw[sc];if(!SW)return false;const c=(SW.ch||[]).find(x=>x.id===id);SW.ch=(SW.ch||[]).filter(x=>x.id!==id);if(c)logIt(o,`Sc ${sc} · removed ${kindOf(c.k).n}`,'')})},
    // your own kinds
    ownNew(){ownEd={k:'own_'+nid(),n:'',cat:CATS[3],by:'dir',blk:[],when:'never',min:''};render();setTimeout(()=>{const i=main.querySelector('input[aria-label="Change name"]');if(i){i.focus();i.scrollIntoView({block:'nearest'})}},40)},
    ownEdit(k){const x=own().find(y=>y.k===k);if(!x)return;ownEd=clone(x);render()},
    ownClose(){ownEd=null;render()},
    ownSet(k,i,v){if(!ownEd)return;const x=ownEd;if(k==='blk'){if(x.blk[i])x.blk[i].v=v}else if(k==='blkdel')x.blk.splice(i,1);else if(k==='blkadd'){if(v)x.blk.push({k:v,v:''})}else if(k==='min'){const n=parseInt(String(v).replace(/[^0-9]/g,''),10);x.min=isNaN(n)?'':n}else x[k]=k==='n'?T(v):v;if(!['n','min','blk'].includes(k))soon()},
    ownSave(sc){const x=ownEd;if(!x)return;if(!T(x.n)){toast('Name your change');return}if(!x.blk.length){toast('Add at least one building block');return}
      const L=own().filter(y=>y.k!==x.k).concat([x]);GroveData.putPersonal('_hat','own',L);ownEd=null;
      if(sc)mut(o=>{const SW=o.sw[sc]=o.sw[sc]||{};(SW.ch=SW.ch||[]).push({id:nid(),k:x.k,det:'',src:'session',at:Date.now()});logIt(o,`Sc ${sc} · agreed ${x.n}`,'Your own change')});else render();toast('Saved to your changes')},
    ownDel(b){if(!ownEd||!conf(b))return;GroveData.putPersonal('_hat','own',own().filter(y=>y.k!==ownEd.k));ownEd=null;render()},
    // backups and locks
    bk(path,k){if(k==='v'||k==='acc'){bkEd={p:path,k};render();setTimeout(()=>{const i=document.getElementById('hbBk');if(i)i.focus()},30);return}
      if(k==='cancel'){bkEd=null;render();return}
      if(k==='clear'){mut(o=>{const r=bkObj(o,path);if(!r)return false;delete r.t.bk});return}
      if(k==='save'&&bkEd){const v=T((document.getElementById('hbBk')||{}).value||'');if(!v){toast(bkEd.k==='v'?'Type the second choice':'A reason is required');return}const kk=bkEd.k;bkEd=null;
        mut(o=>{const r=bkObj(o,path);if(!r)return false;r.t.bk=kk==='v'?{v}:{acc:1,why:v,at:Date.now()};if(kk==='acc')logIt(o,'Accepted without a second choice','' +v)})}},
    lock(k,v){mut(o=>{o.locks=Object.assign({},o.locks);if(v)o.locks[k]=v;else delete o.locks[k]})},
    print(){const s=prSrc;if(!s().h){toast('Nothing to print yet');return}GrovePrint.print(s);if(ON())render()},
    // for other tools and later parts
    rec:()=>rec(),tierOf,acctMark:code=>safe(()=>(rec().acm||{})[code]||'',''),kinds:()=>KINDS.concat(own()),scW:sc=>scW(rec(),sc),
    _suggest:sc=>suggest(sc,rec()),_gaps:()=>gaps(rec())};
})();
