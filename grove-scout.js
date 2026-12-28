/* The Grove · Locations · Scouting (agreed with Arsh Dec 8, canvas 57–61 + 59a, 60a).
   Sets to Find come from the script's sets (scene sluglines). A candidate is a real place that could play one or more
   sets; candidates for the same place are compared side by side, each with a scout report in our own ten groups.
     scand~<id>  (area loc) {name, stage Scouting|On Hold|Locked|Dropped, address, owner, sets:[set], free:{day:'y'|'n'}, meet, other,
                  on, at, who, rep:{group:[{id,l,s 'ok'|'p'|'', n note, ph:[img], fo owner, fb by, fd done}]},
                  pwr:[{id,name,kind 'house'|'ext',a,v,set,sent}], ph:[img], loc (the Shooting Location once Locked), lockSets}
     tscout~<id> {loc, date, start, who:[person], also, notes:[{id,dept,n,set,fix,own,by,done,ph:[img]}]}
     scoutcfg    {fx:[{id,n,loc,own,by,done}]}   fixes added by hand
     pwrq        (area base) {q:[{id,cand,name,kind,a,v,loc,set,by,at,ig}]}   power sources waiting in the Lighting Plan
   Locking a candidate writes the Shooting Location (stage Locked), queues scene moves for the Schedule as Locations
   does, and sends its power sources to the Lighting Plan to Accept · Deny · Ignore · Review. A place's Problems reach
   the Fix List only once it is locked. Photos are only ever what someone adds.
   People 63 / 65 (fix-1 1.8, agreed Dec 15 + Dec 20): Scouting owns a place until it's locked. A place the Schedule or Locations
   names with no candidate here shows as one (virtual, id scand~v~<name>, made from what Locations has; written the first time it's
   changed). At Lock the report freezes: its own observations only show, and the facts the location record now holds (address,
   owner, holding, bathroom, hospital, parking, trains) show the record's, each a link to its field; Paperwork shows Clearances,
   Permits and Insurance. Unlocking hands the record's facts back to the report.
   G3 (Dec 26): a place with rooms in Shot Plot shows them (grove-rooms.js), and the lines they answer show their words, read-only. A note
   typed on such a line before the rooms were there stays under them until it's cleared. Lock keeps the answers of that day (rsnap).
   A tech scout's note has a: its answer. Notes with none are the open questions Shot Plot's Tech Scout Sheet prints. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>esc(t);
  const AR=()=>window.GROVE_AR||'';
  const STG=['To find','Scouting','On Hold','Locked'];
  const CST=['Scouting','On Hold','Locked','Dropped'];
  const GROUPS=[['look','Look & story',['Matches the script','What gets dressed','What gets hidden','Sets that double here']],
    ['frame','Frame',['Room for camera','Widest shot','Ceiling','Windows & mirrors','Background we can’t control']],
    ['sound','Sound',['Road & aircraft','Refrigerator & heat','Neighbors & animals','Echo','At the hour we shoot']],
    ['around','Around it',['Neighbors told','Work nearby','People passing','Cell signal']],
    ['light','Light & weather',['Sun at the hour we shoot','Blackout','Rain plan','Night exterior spill']],
    ['power','Power',['Breaker box','Outlets tested','Shared circuits','Outside source allowed']],
    ['space','Space & holding',['Cast holding','Hair, makeup & wardrobe','Video village','Gear staging','Meal']],
    ['park','Parking & load-in',['Vehicles','Load-in path','Stairs & doors','Transit']],
    ['safe','Safety & facilities',['Bathrooms','Nearest hospital','Exits','First aid','Hazards']],
    ['paper','Paperwork',['Owner signs','Agreement','Permit','Insurance certificate','House rules']]];
  const DEPTS=['Camera','Grip','Electric','Sound','Art','Production'];
  let view='Sets to Find',cmp=null,rep=null,selT=null,q='',flt='All';const open=new Map();const busy={};
  let repArea='';

  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const pad=n=>String(n).padStart(2,'0');
  const today=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
  const dt=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const wd=s=>{const d=dt(s);return d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):''};
  const title=()=>{const h=H();return (h&&h.doc&&h.doc.title)||(typeof PROD!=='undefined'&&PROD&&PROD.title)||''};
  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['loc'])};
  const all=t=>{const h=H();return h?h.all(t).map(r=>Object.assign({},JSON.parse(JSON.stringify(r.d||{})),{id:r.id})):[]};
  const get=id=>{const h=H();const r=h&&h.get(id);if(!r&&String(id).startsWith('scand~v~')){const n=vName(id);return n&&placeNames().includes(n)?virt(n):null}return r?Object.assign({},JSON.parse(JSON.stringify(r.d||{})),{id}):null};
  const put=(t,o)=>{const h=H();if(!h||!canEdit())return false;const d=Object.assign({},o);delete d.id;delete d.v;return h.put(o.id,{t,ar:'loc',w:['loc'],d})};
  const cfg=()=>{const c=get('scoutcfg')||{};c.fx=c.fx||[];return c};
  const putCfg=c=>{c.id='scoutcfg';put('scoutcfg',c)};
  const CORD=['Locked','On Hold','Scouting','Dropped'];
  const LCS=()=>typeof LOCS!=='undefined'&&LOCS?LOCS:{};
  const vid=n=>'scand~v~'+encodeURIComponent(n).replace(/\./g,'%2E');
  const vName=id=>{try{return decodeURIComponent(String(id).slice(8).replace(/%2E/g,'.'))}catch(x){return ''}};
  // the fact lines the location record takes over at Lock (the report's own lines, by id)
  const LINEF={space0:'holding',safe0:'bath',safe1:'hosp',park0:'parking',park3:'trains'};
  const lineF=(k,l)=>LINEF[l.id]||'';
  const PAPF={paper0:'rel',paper1:'rel',paper2:'permit',paper3:'coi'};
  const paperF=(k,l)=>k==='paper'?(PAPF[l.id]||''):'';
  function placeNames(){const n=new Set(Object.keys(LCS()));for(const k in S)if(S[k]&&S[k].loc)n.add(S[k].loc);return [...n].filter(Boolean)}
  function virt(n){const o=LCS()[n]||{};const st=o.stage==='Locked'?'Locked':o.stage==='On Hold'||o.stage==='Dropped'?o.stage:'Scouting';
    const ss=[...new Set(Object.keys(S).filter(k=>S[k]&&S[k].loc===n).map(k=>String(S[k].set||'').trim()).filter(Boolean))];
    const w=window.GroveOwner?GroveOwner.of(o):{n:'',p:'',em:''};const r=newRep();
    if(st!=='Locked')for(const k in r)for(const l of r[k]){const f=lineF(k,l);if(f&&o[f])l.n=o[f]}
    const c={id:vid(n),v:1,name:n,stage:st,address:o.address||'',owner:w.n||'',oPh:w.p||'',oEm:w.em||'',sets:ss,free:{},rep:r,pwr:[],ph:[]};if(st==='Locked'){c.loc=n;c.lockSets=ss}return c}
  function virts(R){const out=[];for(const n of placeNames()){if(R.some(c=>c.id===vid(n)||c.loc===n||(!c.loc&&c.name===n)))continue;out.push(virt(n))}return out}
  const scands=()=>{const R=all('scand');return R.concat(virts(R)).sort((a,b)=>CORD.indexOf(a.stage)-CORD.indexOf(b.stage)||(a.name||'').localeCompare(b.name||''))};
  const frozen=c=>!!c&&c.stage==='Locked';
  // a place the script's scenes are at stays a candidate (deleting it would only bring it back)
  const inUse=c=>{const n=c.loc||c.name;return !!n&&Object.keys(S).some(k=>S[k]&&S[k].loc===n)};
  const techs=()=>all('tscout').sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')||(a.loc||'').localeCompare(b.loc||''));
  const crew=()=>{try{return GrovePeople.all().filter(p=>p.kind==='crew'&&p.name).map(p=>({id:p.id,name:p.name,title:((p.roles||[])[0]||{}).title||''}))}catch(x){return []}};
  const pname=id=>{if(!id)return '';const p=crew().find(x=>x.id===id);return p?p.name:String(id).startsWith('pp~')?'':id};
  // G6: what caught an earlier production by surprise (her wrap Check-In answers, kept in her account) joins the last group of every new report
  const lessons=()=>{try{return (GroveData.getPersonal('_hat').lessons||[]).filter(x=>x&&x.t)}catch(x){return []}};
  const newRep=()=>{const r={};for(const [k,,L] of GROUPS)r[k]=L.map((l,i)=>({id:k+i,l,s:'',n:'',ph:[]}));const g=GROUPS[GROUPS.length-1][0];const seen=new Set();lessons().slice(-8).forEach((x,i)=>{const l='From your last shoot: '+x.t;if(seen.has(l))return;seen.add(l);r[g].push({id:g+'ls'+i,l,s:'',n:'',ph:[]})});return r};
  const lines=(c,k)=>((c.rep||{})[k]||[]);
  const tally=(c,k)=>{const fz=frozen(c);const L=(k?[k]:GROUPS.map(g=>g[0])).flatMap(g=>lines(c,g).filter(l=>!(fz&&paperF(g,l))));return {n:L.length,p:L.filter(l=>l.s==='p').length,nc:L.filter(l=>!l.s).length}};
  const photos=c=>[...(c.ph||[]),...GROUPS.flatMap(g=>lines(c,g[0]).flatMap(l=>l.ph||[]))].filter(id=>window.GroveImg&&GroveImg.has(id));

  // ---------- G3: the rooms Shot Plot has for a place
  const GR=()=>window.GroveRooms;
  const ansOf=c=>GR()?GR().answers(c):null;
  const pics=c=>GR()&&GR().canOpen()?GR().pics(c):[];
  const nPh=c=>photos(c).length+pics(c).length;
  const ansHTML=a=>`<div class="sc-an">${a.map(x=>`<div>${x.n?`<b>${e(x.n)}:</b> `:''}${e(x.t)}</div>`).join('')}</div>`;
  // what a problem on a line says elsewhere (the Fix List, the notes at Lock)
  const probT=(c,l,A)=>{const a=GR()?GR().lineOf(c,l,A):null;return a?`${l.l}: ${l.n||GR().say(a)}`:l.n||l.l};
  function roomsHTML(c){const G=GR();if(!G||!G.on())return '';const R=G.rooms(c),can=G.canOpen();if(!R.length&&!can)return '';const go=(p,r)=>`<button class="sc-lk" onclick="GroveScout.openSP(${J(c.id)},${J(p)},${J(r)})">Open In Shot Plot${AR()}</button>`;
    if(!R.length)return grp('g:rooms','Rooms','0',`<div style="padding:10px 14px">${go('','')}</div>`,true);
    return grp('g:rooms','Rooms',String(R.length),tbl([0,120,130,92,76,150,170,176],['Room','Size','Ceiling','Windows','Doors','Outlets','Missing',''],R.map((r,i)=>`<tr><td><b>${e(G.roomN(r,i,R.length))}</b></td><td>${e(G.size(r))}</td><td>${e(G.ceiling(r))}</td><td>${e(G.count(r,'win',r.wins,'Window'))}</td><td>${e(G.count(r,'door',r.doors,'Door'))}</td><td>${e(G.outlet(r))}</td><td>${e(G.missing(r).join(', '))}</td><td>${can?go(r.p,r.id):''}</td></tr>`).join(''),1080),true)}

  // ---------- the script's sets
  const scSort=(a,b)=>(parseFloat(a)||0)-(parseFloat(b)||0)||String(a).localeCompare(String(b));
  const placeOf=set=>String(set||'').split(/\s+[–—-]\s+|\s*\/\s*/)[0].trim().toUpperCase();
  const pgs=n=>{try{return pages(n)}catch(x){return String(n/8)}};
  function daysLabel(ds){if(!ds.length)return '';const out=[];let a=ds[0],b=a;for(let i=1;i<=ds.length;i++){if(ds[i]===b+1){b=ds[i];continue}out.push(a===b?a:a+'–'+b);a=ds[i];b=a}return (ds.length===1?'Day ':'Days ')+out.join(', ')}
  function sets(){const by={};for(const k of Object.keys(S).sort(scSort)){const s=S[k];const n=String(s.set||'').trim();if(!n)continue;const x=by[n]=by[n]||{set:n,ie:[],dn:[],scs:[],e8:0,locs:[]};
      if(s.ie&&!x.ie.includes(s.ie))x.ie.push(s.ie);const dn=String(s.dn||'').toUpperCase();if(dn&&!x.dn.includes(dn))x.dn.push(dn);x.scs.push(k);x.e8+=+s.e8||0;if(s.loc&&!x.locs.includes(s.loc))x.locs.push(s.loc)}
    const out=Object.values(by);for(const x of out){const ds=new Set();const sc=new Set(x.scs.map(String));for(const d in dayBoard())for(const r of dayBoard()[d]||[])if(r.t==='STRIP'&&sc.has(String(r.sc)))ds.add(+d);x.days=[...ds].sort((a,b)=>a-b)}
    const first={};out.forEach((x,i)=>{const k=placeOf(x.set);if(!(k in first))first[k]=i});return out.map((x,i)=>[x,i]).sort((a,b)=>first[placeOf(a[0].set)]-first[placeOf(b[0].set)]||a[1]-b[1]).map(a=>a[0])}
  const dnShort=L=>L.map(v=>v==='DAY'?'D':v==='NIGHT'?'N':v).join(', ');
  function setInfo(x,C){C=(C||scands()).filter(c=>(c.sets||[]).includes(x.set));const lk=C.find(c=>c.stage==='Locked'&&(c.lockSets||c.sets||[]).includes(x.set));
    if(lk)return {n:4,C,where:[{t:lk.name,cand:lk.id}]};const L=x.locs.map(n=>({n,st:(LOCS[n]||{}).stage||''}));
    const ll=L.find(l=>l.st==='Locked');if(ll)return {n:4,C,where:[{t:ll.n,loc:ll.n}]};
    const hold=C.filter(c=>c.stage==='On Hold');if(hold.length)return {n:3,C,where:hold.map(c=>({t:c.name,cand:c.id}))};
    const lh=L.filter(l=>l.st==='On Hold');if(lh.length)return {n:3,C,where:lh.map(l=>({t:l.n,loc:l.n}))};
    if(C.some(c=>c.stage==='Scouting')||L.some(l=>l.st==='Scouting'))return {n:2,C,where:[]};
    return {n:1,C,where:[]}}
  const allLocked=()=>{const X=sets();if(!X.length)return false;const C=scands();return X.every(x=>setInfo(x,C).n===4)};
  const setChip=x=>`${x.ie.join('/')} ${x.set.includes(' – ')||x.set.includes(' - ')?x.set.split(/\s+[–-]\s+/).slice(1).join(' – '):x.set} · SC ${x.scs.join(', ')}${x.days.length?' · '+daysLabel(x.days).toUpperCase():''}`;

  const css=`
  .sc-cmp{border-collapse:collapse;width:100%;font-size:13.5px;table-layout:fixed;background:#fff;border:1px solid #ddd6c9}
  .sc-cmp td,.sc-cmp th{padding:9px 14px;border-bottom:1px solid #ece4d6;vertical-align:top;text-align:left}.sc-cmp tr:last-child td,.sc-cmp tr:last-child th{border-bottom:0}
  .sc-cmp th{background:#fff;color:#111;position:static;white-space:normal;font-size:10.5px;font-weight:900;text-transform:capitalize;width:168px}.sc-cmp td{border-left:1px solid #ece4d6}
  .sc-cmp input{width:100%;box-sizing:border-box;font:inherit;border:1.5px solid transparent;background:transparent;padding:3px 5px;margin:-3px -5px;color:#111}.sc-cmp input:hover,.sc-cmp input:focus{border-color:#c9c0b0;background:#fff;outline:0}
  .sc-ph{border:1.5px dashed #111;background:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;box-sizing:border-box;height:132px;width:100%;cursor:pointer;color:#111;padding:0;overflow:hidden;position:relative}
  .sc-ph img{width:100%;height:100%;object-fit:cover}.sc-ph span{position:absolute;right:6px;bottom:6px;background:#111;color:#fff;font-size:10.5px;font-weight:900;padding:1px 6px}
  .sc-steps{display:flex;padding-left:1.5px}.sc-steps button{flex:1;text-align:center;padding:7px 2px;border:1.5px solid #111;margin-left:-1.5px;font:700 11.5px Lato,sans-serif;background:#fff;color:#111;cursor:pointer}
  .sc-steps button.on{background:#bd5103;border-color:#bd5103;color:#fff;font-weight:900;position:relative;z-index:1}.sc-steps button.on.k{background:#111;border-color:#111}.sc-steps button:disabled{cursor:default}
  .sc-st{display:inline-block;font-size:10.5px;font-weight:900;padding:2px 8px;text-transform:capitalize;white-space:nowrap}
  .sc-st.g{background:#d3ecd2;color:#12501a}.sc-st.r{background:#f8d9dc;color:#8a0010}.sc-st.w{background:#fff;color:#111;box-shadow:inset 0 0 0 1.5px #111}
  select.cl-scs.s0{background-color:#fff;color:#111;box-shadow:inset 0 0 0 1.5px #111}
  .sc-in{width:100%;box-sizing:border-box;font:inherit;border:1.5px solid transparent;background:transparent;padding:4px 6px;color:#111}.sc-in:hover,.sc-in:focus{border-color:#c9c0b0;background:#fff;outline:0}.sc-in.b{font-weight:700}
  .sc-meta{background:#fff;border:1px solid #ddd6c9;padding:14px 16px;display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end}.sc-meta label>span,.sc-lbl{display:block;font-size:10.5px;font-weight:900;text-transform:capitalize;margin-bottom:4px}
  .sc-meta input,.sc-meta select{font:inherit;font-size:13px;border:1.5px solid #c9c0b0;background:#fff;padding:6px 8px;color:#111;box-sizing:border-box;width:100%}
  .sc-rc{display:block;width:100%;box-sizing:border-box;text-align:left;padding:11px 14px;border:1px solid #ddd6c9;background:#fff;color:#111;font:inherit;cursor:pointer}.sc-rc.on{border:1.5px solid #111;box-shadow:inset 4px 0 0 #bd5103}.sc-rc b{font-size:14px}.sc-rc>span{display:block;margin-top:4px}
  .sc-x{background:none;border:0;font:900 15px Lato,sans-serif;cursor:pointer;color:#111;padding:0 4px}
  .sc-lk{color:#bd5103;font-weight:700;cursor:pointer;background:none;border:0;padding:0;font:inherit;font-weight:700;text-align:left}
  .sc-chips{display:flex;gap:6px;flex-wrap:wrap}.sc-chips .cl-chip{margin-left:0}
  .sc-rqh{font:900 11.5px Lato,sans-serif;margin:10px 0 6px;color:#111}.sc-rqh:first-child{margin-top:0}
  .sc-gal{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.sc-gal figure{margin:0;border:1px solid #ddd6c9;position:relative}.sc-gal img{width:100%;height:130px;object-fit:cover;display:block;cursor:zoom-in}.sc-gal figcaption{font-size:11.5px;font-weight:700;padding:4px 6px}
  .sc-gal button{position:absolute;right:4px;top:4px;background:#111;color:#fff;border:0;font:900 12px Lato,sans-serif;width:20px;height:20px;cursor:pointer;padding:0}
  .sc-ck{display:flex;gap:10px;align-items:baseline;padding:7px 0;border-bottom:1px solid #ece4d6}.sc-ck b{width:136px;flex:none}.sc-ck input{align-self:center}
  .sc-bl{break-inside:avoid;margin-bottom:10px}.sc-bl .ln{display:flex;gap:6px;align-items:flex-end;height:19px}.sc-bl .ln i{flex:1;border-bottom:1px solid #111}.hw .sc-bl{margin-bottom:8px}.hw .sc-bl .ln{height:17px}.sc-bx{display:inline-block;width:10px;height:10px;border:1.2px solid #111}
  .sc-fl{display:flex;gap:6px;align-items:flex-end}.sc-fl i{flex:1;border-bottom:1px solid #111;height:16px}
  .sc-ts{display:flex;gap:18px;align-items:flex-start}.sc-tl{width:250px;flex:none;display:flex;flex-direction:column;gap:8px}
  @media(max-width:700px){.sc-ts{flex-direction:column;align-items:stretch}.sc-tl{width:auto}}
  .sc-an{padding:4px 6px;font-size:13px;color:#111}.sc-an div+div{margin-top:3px}
  .sc-fz{display:block;padding:4px 6px;font-size:13px;color:#111;min-height:18px}.sc-meta .sc-fz{padding:6px 0}b.sc-fz{font-weight:700}
  `;
  function addCss(){try{GroveClear.addCss()}catch(x){}if(document.getElementById('scCss'))return;const s=document.createElement('style');s.id='scCss';s.textContent=css;document.head.appendChild(s)}
  const tbl=(w,heads,rows,min,cls)=>`<div class="cl-ox"><table class="cl-t ${cls||''}" style="min-width:${min||w.reduce((a,x)=>a+(x||240),0)}px"><colgroup>${w.map(x=>x?`<col style="width:${x}px">`:'<col>').join('')}</colgroup><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const grp=(key,t,cnt,body,dflt,right)=>{const op=open.has(key)?open.get(key):!!dflt;return `<details class="cl-g" ${op?'open':''} ontoggle="GroveScout.tog('${e(key)}',this.open)"><summary><span class="car">▸</span><b>${t}</b><span class="cnt">${cnt}</span>${right?`<span class="r">${right}</span>`:''}</summary>${body}</details>`};
  const seg=(opts,cur,fn)=>`<div class="cl-seg" role="group">${opts.map(k=>`<button type="button" class="${k===cur?'on':''}" onclick="GroveScout.${fn}('${e(k)}')">${k}</button>`).join('')}</div>`;
  const lad=(n,W)=>`<span class="cl-lad${n===W.length?' done':''}" role="img" aria-label="Step ${n} of ${W.length}">${W.map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}<b>${W[n-1]}</b></span>`;
  const top=(h1,mid,right)=>`<div class="cl-top"><h1>${h1}</h1>${mid||''}<div class="sp">${right||''}</div></div>`;
  const vseg=()=>seg(['Sets to Find','Tech Scouts','Fix List'],view,'view');
  const J=v=>e(JSON.stringify(v));
  const stage=(c,ed)=>`<div class="sc-steps">${CST.map(s=>`<button type="button" class="${c.stage===s?'on'+(s==='Dropped'?' k':''):''}" ${ed?'':'disabled'} onclick="GroveScout.stage('${c.id}','${s}')">${s}</button>`).join('')}</div>`;

  // ---------- 57 Sets to Find
  function setsHTML(){const X=sets(),C=scands(),ed=canEdit();const ql=q.trim().toLowerCase();
    const I=X.map(x=>({x,i:setInfo(x,C)}));const cnt=n=>I.filter(o=>o.i.n===n).length;
    let h=top('Scouting',vseg(),`<input type="search" placeholder="Search" aria-label="Search scouting" value="${e(q)}" oninput="GroveScout.search(this.value)"><button class="cl-btn" onclick="GroveScout.print(['blank'])">Print</button>${ed?`<button class="cl-btn o" onclick="GroveScout.newCand()">+ Candidate</button>`:''}`);
    // places with no set from the script yet (+ New location, or a place named only in Locations) stay reachable here
    const own=C.filter(c=>c.stage!=='Dropped'&&!(c.sets||[]).some(st=>X.some(x=>x.set===st))).filter(c=>!ql||(c.name+' '+(c.address||'')).toLowerCase().includes(ql));
    const ownG=()=>own.length?grp('nos','No Set Yet',String(own.length),tbl([0,150,260],['Candidate','Stage','Address'],own.map(c=>`<tr class="r" onclick="GroveScout.rep('${c.id}')"><td><span class="sc-lk"><b>${e(c.name||'Unnamed')}</b></span></td><td>${e(c.stage)}</td><td>${e(c.address||'')}</td></tr>`).join(''),620),true):'';
    if(!X.length)return h+(own.length?ownG():`<div class="cl-empty">Sets appear here from the script’s scene headings.</div>`);
    h+=`<div class="cl-sum"><span><b>${X.length}</b>set${X.length===1?'':'s'}</span><span><b>${cnt(4)}</b>locked</span><span><b>${cnt(3)}</b>on hold</span><span><b>${cnt(2)}</b>scouting</span><span class="${cnt(1)?'bad':''}"><b>${cnt(1)}</b>to find</span></div>`;
    const W=[0,100,120,70,90,100,150,190],HD=['Set','I/E · D/N','Scenes','Pages','Days','Candidates','Stage','Location'];
    const m=o=>!ql||(o.x.set+' '+o.i.C.map(c=>c.name).join(' ')+' '+o.x.locs.join(' ')).toLowerCase().includes(ql);
    const row=o=>{const x=o.x,i=o.i;const K=J(placeOf(x.set));
      return `<tr class="r" onclick="GroveScout.cmp(${K})"><td><span class="sc-lk"><b>${e(x.set)}</b></span></td><td>${e(x.ie.join('/'))} · ${e(dnShort(x.dn))}</td><td>Sc ${e(x.scs.join(', '))}</td><td>${pgs(x.e8)}</td><td>${daysLabel(x.days)}</td><td>${i.C.length}</td><td>${lad(i.n,STG)}</td>
        <td>${i.where.map(w=>w.cand?`<button class="sc-lk" onclick="event.stopPropagation();GroveScout.rep('${w.cand}')">${e(w.t)}</button>`:`<button class="sc-lk" onclick="event.stopPropagation();GroveScout.goLoc(${J(w.loc)})">${e(w.t)}</button>`).join('<br>')}</td></tr>`};
    const A=I.filter(o=>o.i.n<4).filter(m),B=I.filter(o=>o.i.n===4).filter(m);
    if(A.length)h+=grp('open','Still open',String(A.length),tbl(W,HD,A.map(row).join(''),900),true);
    if(B.length)h+=grp('locked','Locked',String(B.length),tbl(W,HD,B.map(row).join(''),900),true);
    return h+ownG()}

  // ---------- 58 a place's candidates, side by side
  function groupOf(key){const X=sets().filter(x=>placeOf(x.set)===key);const names=new Set(X.map(x=>x.set));const C=scands().filter(c=>(c.sets||[]).some(s=>names.has(s)));return {X,C}}
  const titleCase=s=>String(s||'').toLowerCase().replace(/(^|[\s\-–])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
  function photoBox(c,ed){const P=photos(c),Q=pics(c),n=P.length+Q.length;return `<button type="button" class="sc-ph" onclick="GroveScout.${n?`gallery('${c.id}')`:ed?`addPhoto('${c.id}','')`:'nop()'}">${busy[c.id]?'Shrinking…':n?`<img ${P.length?`data-img="${P[0]}"`:`data-rpic="${e(Q[0].p+'|'+Q[0].k)}"`} alt=""><span>${n} photo${n===1?'':'s'}</span>`:ed?'+ Photo':'No photos'}</button>`}
  function cmpHTML(){const {X,C}=groupOf(cmp);const ed=canEdit(),dis=ed?'':'disabled';
    let h=`<div><button class="sc-lk" onclick="GroveScout.back()">‹ Sets to Find</button></div>`+top(e(titleCase(cmp)),'',ed?`<button class="cl-btn o" onclick="GroveScout.newCand(${J(cmp)})">+ Candidate</button>`:'')+`<div class="sc-chips">${X.map(x=>`<span class="cl-chip">${e(setChip(x).toUpperCase())}</span>`).join('')}</div>`;
    if(!C.length)return h+`<div class="cl-empty">No candidates for this place yet. ${ed?`<button class="cl-a" onclick="GroveScout.newCand(${J(cmp)})">+ Candidate</button>`:''}</div>`;
    const days=[...new Set(X.flatMap(x=>x.days))].sort((a,b)=>a-b);
    const RK={address:'address',owner:'ownn',oPh:'ownp',oEm:'ownem'};
    const inp=(c,k,ph)=>frozen(c)&&c.loc?(RK[k]?recF(c.loc,RK[k]):e(c[k]||'')):`<input ${dis} aria-label="${e(ph)}" placeholder="${e(ph)}" value="${e(c[k]||'')}" onchange="GroveScout.cset('${c.id}','${k}',this.value)">`;
    const R=[];
    R.push(['',C.map(c=>`${photoBox(c,ed)}<div style="margin-top:10px"><button class="sc-lk" style="font:600 22px 'EB Garamond',serif;color:#111" onclick="GroveScout.rep('${c.id}')">${e(c.name||'Unnamed')}</button></div><div style="margin-top:8px">${stage(c,ed)}</div>`)]);
    R.push(['Address',C.map(c=>inp(c,'address','Address'))]);
    R.push(['Sets it covers',C.map(c=>{const miss=X.filter(x=>!(c.sets||[]).includes(x.set));return X.filter(x=>(c.sets||[]).includes(x.set)).map(x=>e(titleCase(x.set.split(/\s+[–-]\s+/).slice(1).join(' – ')||x.set))).join(' · ')+miss.map(x=>`<span class="cl-tg">NO ${e((x.set.split(/\s+[–-]\s+/).slice(1).join(' – ')||x.set).toUpperCase())}</span>`).join('')})]);
    R.push(['Choice',C.map(c=>`<select class="sc-in" aria-label="Choice for ${e(c.name||'this place')}" style="width:56px" ${dis} onchange="GroveScout.rank('${c.id}',${J(cmp)},this.value)">${['',1,2,3].map(n=>`<option value="${n}" ${String((c.rank||{})[cmp]||'')===String(n)?'selected':''}>${n||'–'}</option>`).join('')}</select>`)]);
    {const FH=C.map(c=>{try{return window.GroveHat?GroveHat.fitHTML('place',c,'','GroveScout.fit',ed):''}catch(x){return ''}});if(FH.some(Boolean))R.push(['Requirements',C.map((c,i)=>FH[i]?`<div class="ef-line" style="margin:0 0 6px">${e(GroveHat.fitText('place',c,''))}</div>${FH[i]}`:'')])}
    if(days.length)R.push(['Free '+daysLabel(days),C.map(c=>days.map(d=>{const v=(c.free||{})[d]||'';if(frozen(c))return `<span class="sc-st ${v==='y'?'g':v==='n'?'r':'w'}" style="margin:0 4px 4px 0">Day ${d}${v==='y'?' · free':v==='n'?' · no':''}</span>`;return `<button type="button" class="sc-st ${v==='y'?'g':v==='n'?'r':'w'}" style="border:0;cursor:pointer;margin:0 4px 4px 0" ${dis} title="Click to change" onclick="GroveScout.free('${c.id}',${d})">Day ${d}${v==='y'?' · free':v==='n'?' · no':''}</button>`}).join(''))]);
    R.push(['From the Crew Meet',C.map(c=>inp(c,'meet','e.g. 1 hr 20 min'))]);
    R.push(['To the other location',C.map(c=>inp(c,'other','e.g. 25 min'))]);
    R.push(['Scouted',C.map(c=>[[wd(c.on),c.at].filter(Boolean).join(' · '),c.who].filter(Boolean).map(e).join('<br>'))]);
    R.push(['Owner',C.map(c=>inp(c,'owner','Name'))]);R.push(['Owner phone',C.map(c=>inp(c,'oPh',''))]);R.push(['Owner email',C.map(c=>inp(c,'oEm',''))]);
    if(GR()&&C.some(c=>GR().rooms(c).length))R.push(['Rooms',C.map(c=>{const L=GR().rooms(c);return L.map((r,i)=>`<div>${GR().canOpen()?`<button class="sc-lk" aria-label="Open ${e(GR().roomN(r,i,L.length))} In Shot Plot" onclick="GroveScout.openSP(${J(c.id)},${J(r.p)},${J(r.id)})">${e(GR().roomN(r,i,L.length))}${AR()}</button>`:e(GR().roomN(r,i,L.length))}</div>`).join('')})]);
    for(const [k,l] of GROUPS)R.push([e(l),C.map(c=>{const t=tally(c,k);return t.p?`<span class="sc-st r">${t.p} problem${t.p===1?'':'s'}</span>`:t.nc?`<span class="sc-st w">Not checked</span>`:`<span class="sc-st g">OK</span>`})]);
    R.push(['',C.map(c=>`<div style="display:flex;gap:8px"><button class="cl-btn" onclick="GroveScout.rep('${c.id}')">Open report</button>${ed&&c.stage!=='Locked'&&c.stage!=='Dropped'?`<button class="cl-btn o" onclick="GroveScout.lock('${c.id}')">Lock</button>`:''}</div>`)]);
    return h+`<div class="cl-ox"><table class="sc-cmp" style="min-width:${168+C.length*270}px">${R.map(([l,cs])=>`<tr><th>${l}</th>${cs.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`}

  // ---------- People 63: once locked, the location record holds these facts; the report shows the record's
  const LD=(n,k)=>({t:'loc',p:'Shooting Locations',f:'#gpl-'+k,o:{run:['GrovePeople.pickLoc',n]},title:'Locations'});
  function recV(n,k){const o=LCS()[n]||{};if(/^own/.test(k)){const w=window.GroveOwner?GroveOwner.of(o):{};return w[k.slice(3)]||''}return o[k]||''}
  const goF=(t,d)=>window.GroveGo?GroveGo.fact(t,d):t;
  const recF=(n,k)=>{const v=recV(n,k);return goF(v?e(v):'Add in Locations',LD(n,k))};
  function papV(n,f){try{if(f==='rel'){const R=GroveClear.locRel(n);return R?{t:R.txt||'Not signed',d:R.dest}:null}
      if(f==='permit'){const P=GroveClear.permitsFor(n)||[];return {t:P.length?P.map(p=>p.st).join(' · '):'None',d:P.length===1?{t:'clear',p:'Permits',f:'.clp .nm',o:{run:['GroveClear.ppick',P[0].id]},title:'Permits'}:{t:'clear',p:'Permits',f:'',title:'Permits'}}}
      if(f==='coi'){const C=GroveClear.certsFor?GroveClear.certsFor(n):[];return {t:C.length?C.map(x=>x.st).join(' · '):'None',d:{t:'clear',p:'Insurance',f:C.length?'tr|'+n:'',title:'Insurance'}}}}catch(x){}return null}
  const papF=(n,f)=>{const v=papV(n,f);return v?goF(e(v.t),v.d):''};
  // a locked report as it reads and prints: the record's facts in place of its own
  function shown(c){const o=shown0(c),A=ansOf(c);if(!A)return o;const x=o===c?JSON.parse(JSON.stringify(c)):o;for(const [k] of GROUPS){for(const l of lines(x,k)){const a=GR().lineOf(c,l,A);if(a)l.an=a}if(k==='sound'&&(A.o||[]).length)(x.rep.sound=x.rep.sound||[]).push({id:'snd-o',l:'Other Noise',s:'',n:'',an:A.o,x:1})}
    const C=GR().panelOf(c);x.pwr=C.map(h=>({name:GR().cName(h),kind:'house',a:h.a,v:'',set:''})).concat(GR().typed(c,C));return x}
  function shown0(c){if(!frozen(c)||!c.loc)return c;const n=c.loc;const o=JSON.parse(JSON.stringify(c));o.address=recV(n,'address');o.owner=recV(n,'ownn');o.oPh=recV(n,'ownp');o.oEm=recV(n,'ownem');
    for(const [k] of GROUPS)for(const l of lines(o,k)){const f=lineF(k,l);if(f)l.n=recV(n,f);const pf=paperF(k,l);if(pf){const v=papV(n,pf);if(v){l.s='';l.n=v.t;l.x=1}}}return o}
  // unlocking: the record's facts go back to the report, so nothing typed on the location is lost
  function takeBack(c){const n=c.loc;if(!n||!LCS()[n])return;const v=k=>recV(n,k);if(v('address'))c.address=v('address');if(v('ownn')||v('ownp')||v('ownem')){c.owner=v('ownn');c.oPh=v('ownp');c.oEm=v('ownem')}
    for(const [k] of GROUPS)for(const l of lines(c,k)){const f=lineF(k,l);if(f&&v(f))l.n=v(f)}}

  // ---------- 59 a candidate's scout report
  function repHTML(){const c=get(rep);if(!c){rep=null;return setsHTML()}const ed=canEdit(),fz=frozen(c)&&!!c.loc,dis=ed&&!fz?'':'disabled';const N=c.loc;const X=sets().filter(x=>(c.sets||[]).includes(x.set));const key=X.length?placeOf(X[0].set):null;const NP=nPh(c),A=ansOf(c);
    let h=`<div><button class="sc-lk" onclick="GroveScout.${key?`cmp(${J(key)})`:'back()'}">‹ ${e(key?titleCase(key):'Sets to Find')}</button></div>`
      +`<div class="cl-top">${fz?`<h1 style="font:600 32px 'EB Garamond',serif;margin:0;padding:0 4px">${e(c.name||'')}</h1>`:`<input class="sc-in" aria-label="Name" ${dis} value="${e(c.name||'')}" placeholder="Name of the place" style="font:600 32px 'EB Garamond',serif;width:min(440px,100%);padding:0 4px" onchange="GroveScout.cset('${c.id}','name',this.value)">`}<span style="width:330px">${stage(c,ed)}</span>
        <div class="sp"><button class="cl-btn" onclick="GroveScout.gallery('${c.id}')">Photos · ${NP}</button><button class="cl-btn" onclick="GroveScout.print(['report'])">Print</button>${ed&&c.stage!=='Locked'?`<button class="cl-btn o" onclick="GroveScout.lock('${c.id}')">Lock</button>`:''}</div></div>`
      +`<div class="sc-chips">${X.map(x=>`<span class="cl-chip">${e(setChip(x).toUpperCase())}</span>`).join('')}${ed&&!fz?`<button class="cl-a" onclick="GroveScout.editSets('${c.id}')">${X.length?'Change sets':'Choose its sets'}</button>`:''}</div>`;
    h+=`<div class="sc-chips" data-areas="1"><b style="font-weight:900;margin-right:4px">Other areas</b>${(c.areas||[]).map(a=>`<span class="cl-chip">${e(String(a).toUpperCase())}${ed?` <button class="sc-x" style="margin-left:4px" aria-label="Remove ${e(a)}" onclick="GroveScout.areaDel('${c.id}',${J(a)})">×</button>`:''}</span>`).join('')}${ed?`<input class="cl-add" style="width:190px" aria-label="Add an area" placeholder="Add an area…" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveScout.areaAdd('${c.id}',this.value)">`:''}</div>`;
    const f=(l,inner,w,grow)=>`<label style="${grow?'flex:1;min-width:200px':'width:'+w+'px'}"><span>${l}</span>${inner}</label>`;
    // unlocked, the report is the place's home: its boxes carry the Locations field ids, so a link to a place being scouted lands here
    const IDS={address:'gpl-address',owner:'gpl-ownn',oPh:'gpl-ownp',oEm:'gpl-ownem'};const RK={address:'address',owner:'ownn',oPh:'ownp',oEm:'ownem'};
    const inp=(k,ty)=>fz?(RK[k]?`<span class="sc-fz">${recF(N,RK[k])}</span>`:`<span class="sc-fz">${e(k==='on'?wd(c[k]):c[k]||'')}</span>`):`<input ${IDS[k]?`id="${IDS[k]}"`:''} ${ty?`type="${ty}"`:''} ${dis} value="${e(c[k]||'')}" onchange="GroveScout.cset('${c.id}','${k}',this.value)">`;
    h+=`<div class="sc-meta">${f('Scouted on',inp('on','date'),150)}${f('At',inp('at'),100)}${f('Who came',inp('who'),0,true)}${f('Address',inp('address'),0,true)}${(x=>x?f('City',x,210):'')(!fz&&window.GroveSun&&LCS()[N||c.name]?GroveSun.cityBox(N||c.name,!ed):'')}${f('Owner',inp('owner'),180)}${f('Owner phone',inp('oPh','tel'),150)}${f('Owner email',inp('oEm','email'),210)}</div>`;
    const T=tally(c);
    h+=`<div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap"><div class="cl-sum"><span><b>${T.n}</b>lines</span><span><b>${T.n-T.p-T.nc}</b>OK</span><span class="${T.p?'bad':''}"><b>${T.p}</b>problem${T.p===1?'':'s'}</span><span><b>${T.nc}</b>not checked</span></div><span style="margin-left:auto">${seg(['All','Problems','Not checked'],flt,'flt')}</span></div>`;
    const show=l=>flt==='All'||(flt==='Problems'?l.s==='p':!l.s);
    // requirements: asked once for the place; a requirement only some of its sets have is asked for each of those sets (Dec 21)
    if(flt==='All'&&window.GroveHat){try{const AR2=[...new Set([...(c.lockSets&&c.lockSets.length?c.lockSets:c.sets||[]),...(c.areas||[])].map(x=>String(x).trim()).filter(Boolean))];const multi=AR2.length>1;
        const Lall=GroveHat.fitRows('place',c,'');if(Lall.length){const nc=Lall.filter(x=>!x.v).length;let body='';
          if(!multi)body=GroveHat.fitHTML('place',c,'','GroveScout.fit',ed);
          else{const pl=GroveHat.fitHTML('place',c,'place:','GroveScout.fit',ed);const own=AR2.filter(a=>GroveHat.fitRows('place',c,'set:'+a).length);if(own.length&&!own.includes(repArea))repArea=own[0];
            body=(pl?`<div class="sc-rqh">For the Whole Place</div>${pl}`:'')+(own.length?`<div class="sc-rqh">Set by Set</div><div class="cl-seg" role="group" style="margin-bottom:8px">${own.map(a=>`<button type="button" class="${a===repArea?'on':''}" onclick="GroveScout.repArea(${J(a)})">${e(titleCase(a.replace(/^.*?\s+[–-]\s+/,'')))}</button>`).join('')}</div>${GroveHat.fitHTML('place',c,'set:'+repArea,'GroveScout.fit',ed)}`:'')}
          h+=grp('g:req','Requirements',String(Lall.length),`<div style="padding:10px 14px"><div class="ef-line" style="margin:0 0 8px">${e(GroveHat.fitText('place',c,''))}</div>${body}</div>`,true,nc?`<span class="cnt">${nc} not checked</span>`:'')}}catch(x){}}
    if(flt==='All')h+=roomsHTML(c);
    for(const [k,gl] of GROUPS){const L=lines(c,k);const t=tally(c,k);const vis=L.filter(show);if(flt!=='All'&&!vis.length)continue;
      const right=(t.p?`<span class="cl-tg">${t.p} PROBLEM${t.p===1?'':'S'}</span>`:'')+(t.nc?`<span class="cnt">${t.nc} not checked</span>`:'');
      let body=tbl([250,140,0,90,32],['','Status','Note','Photos',''],vis.map(l=>{const np=(l.ph||[]).filter(id=>GroveImg.has(id)).length;const lf=lineF(k,l),pf=paperF(k,l),an=A?GR().lineOf(c,l,A):null;
        if(fz)return `<tr><td><b class="sc-fz">${e(l.l)}</b></td><td>${pf?`<span class="sc-fz">${papF(N,pf)}</span>`:`<span class="sc-st ${l.s==='ok'?'g':l.s==='p'?'r':'w'}">${l.s==='ok'?'OK':l.s==='p'?'Problem':'Not checked'}</span>`}</td>
          <td>${an?ansHTML(an):''}${an&&!l.n?'':`<span class="sc-fz">${lf?recF(N,lf):pf?'':e(l.n||'')}</span>`}</td>
          <td>${np?`<button class="sc-lk" onclick="GroveScout.gallery('${c.id}','${k}','${l.id}')">${np}${AR()}</button>`:''}${ed?` <button class="cl-btn s" aria-label="Add a photo" onclick="GroveScout.addPhoto('${c.id}','${k}','${l.id}')">${busy[c.id+k+l.id]?'…':'+'}</button>`:''}</td><td></td></tr>`;
        return `<tr><td><input class="sc-in b" aria-label="Line" ${dis} value="${e(l.l)}" onchange="GroveScout.line('${c.id}','${k}','${l.id}','l',this.value)"></td>
          <td><select class="cl-scs ${l.s==='ok'?'s3':l.s==='p'?'s1':'s0'}" aria-label="Status" ${dis} onchange="GroveScout.line('${c.id}','${k}','${l.id}','s',this.value)">${[['ok','OK'],['p','Problem'],['','Not checked']].map(([v,t2])=>`<option value="${v}" ${(l.s||'')===v?'selected':''}>${t2}</option>`).join('')}</select></td>
          <td>${an?ansHTML(an):''}${an&&!l.n?'':`<input class="sc-in" ${lf?`id="gpl-${lf}"`:''} aria-label="Note" ${dis} value="${e(l.n||'')}" onchange="GroveScout.line('${c.id}','${k}','${l.id}','n',this.value)">`}</td>
          <td>${np?`<button class="sc-lk" onclick="GroveScout.gallery('${c.id}','${k}','${l.id}')">${np}${AR()}</button>`:''}${ed?` <button class="cl-btn s" aria-label="Add a photo" onclick="GroveScout.addPhoto('${c.id}','${k}','${l.id}')">${busy[c.id+k+l.id]?'…':'+'}</button>`:''}</td>
          <td>${ed?`<button class="sc-x" aria-label="Remove line" onclick="GroveScout.lineDel('${c.id}','${k}','${l.id}')">×</button>`:''}</td></tr>`}).join('')
        +(k==='sound'&&flt==='All'&&A&&(A.o||[]).length?`<tr><td><b class="sc-fz">Other Noise</b></td><td></td><td>${ansHTML(A.o)}</td><td></td><td></td></tr>`:'')
        +(ed&&!fz&&flt==='All'?`<tr><td colspan="5" style="padding:5px 10px"><input class="cl-add" aria-label="Add a line to ${e(gl)}" placeholder="Add a line…" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveScout.lineAdd('${c.id}','${k}',this.value)"></td></tr>`:''),860);
      if(k==='power'&&flt==='All'){const C=GR()?GR().panelOf(c):[],own=!!A,PW=GR()?GR().typed(c,C):c.pwr||[];const unsent=PW.filter(p=>!p.sent&&p.name).length;
        const CR=C.map(h=>`<tr><td><b class="sc-fz">${e(GR().cName(h))}</b></td><td><span class="sc-fz">House circuit</span></td><td></td><td><span class="sc-fz">${e(h.a)}</span></td><td></td>${fz?'':'<td></td>'}</tr>`).join('');
        body+=`<div style="padding:4px 0 6px">${fz?tbl([0,150,170,90,90],['Power source','Kind','Set','Amps','Volts'],CR+PW.map(p=>`<tr><td><b>${e(p.name||'')}</b></td><td>${p.kind==='ext'?'External':'House circuit'}</td><td>${e(p.set?titleCase(p.set):'All sets')}</td><td>${e(p.a||'')}</td><td>${e(p.v||'')}</td></tr>`).join(''),700):tbl([0,150,170,90,90,32],['Power source','Kind','Set','Amps','Volts',''],CR+PW.map(p=>`<tr><td><input class="sc-in b" aria-label="Power source" ${dis} value="${e(p.name||'')}" onchange="GroveScout.pw('${c.id}','${p.id}','name',this.value)"></td>
          <td><select class="sc-in" aria-label="Kind" ${dis} onchange="GroveScout.pw('${c.id}','${p.id}','kind',this.value)">${own&&p.kind==='ext'?'':`<option value="house" ${p.kind!=='ext'?'selected':''}>House circuit</option>`}<option value="ext" ${p.kind==='ext'?'selected':''}>External</option></select></td>
          <td><select class="sc-in" aria-label="Set" ${dis} onchange="GroveScout.pw('${c.id}','${p.id}','set',this.value)"><option value="">All sets</option>${X.map(x=>`<option value="${e(x.set)}" ${p.set===x.set?'selected':''}>${e(titleCase(x.set))}</option>`).join('')}</select></td>
          <td><input class="sc-in" aria-label="Amps" inputmode="decimal" ${dis} value="${e(p.a||'')}" onchange="GroveScout.pw('${c.id}','${p.id}','a',this.value)"></td><td><input class="sc-in" aria-label="Volts" inputmode="decimal" ${dis} value="${e(p.v||'')}" onchange="GroveScout.pw('${c.id}','${p.id}','v',this.value)"></td>
          <td>${ed?`<button class="sc-x" aria-label="Remove" onclick="GroveScout.pwDel('${c.id}','${p.id}')">×</button>`:''}</td></tr>`).join('')
          +(ed?`<tr><td colspan="6" style="padding:5px 10px"><input class="cl-add" aria-label="Add a power source" placeholder="Add a power source…" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveScout.pwAdd('${c.id}',this.value)"></td></tr>`:''),760)}
          ${ed&&c.stage==='Locked'&&unsent?`<div style="padding:8px 16px 4px"><button class="cl-btn s" onclick="GroveScout.pwSend('${c.id}')">Send ${unsent} to the Lighting Plan</button></div>`:''}</div>`}
      h+=grp('g:'+k,e(gl),String(L.length),body,flt!=='All'||t.p>0||k==='look',right)}
    if(ed&&c.stage!=='Locked'&&!inUse(c))h+=`<div><button class="cl-btn" onclick="GroveScout.cdel('${c.id}',this)">Delete candidate</button></div>`;
    return h}

  // ---------- 60 Tech Scouts
  function techHTML(){const L=techs(),ed=canEdit(),dis=ed?'':'disabled';if(selT&&!L.some(t=>t.id===selT))selT=null;if(!selT&&L.length)selT=L[0].id;const t=L.find(x=>x.id===selT);
    const left=`<div class="sc-tl">${L.map(x=>{const n=(x.notes||[]).length,fx=(x.notes||[]).filter(y=>y.fix).length;
      return `<button type="button" class="sc-rc ${x.id===selT?'on':''}" onclick="GroveScout.tech('${x.id}')"><b>${e(x.loc||'No location')}</b><span>${e([wd(x.date),x.start].filter(Boolean).join(' · ')||'No date')}</span><span style="font-weight:700;margin-top:6px">${n?`${n} note${n===1?'':'s'}${fx?` · ${fx} fix${fx===1?'':'es'}`:''}`:'Planned'}</span></button>`}).join('')}${ed?`<button class="cl-btn" onclick="GroveScout.newTech()">+ Tech scout</button>`:''}</div>`;
    let h=top('Scouting',vseg(),'');
    if(!t)return h+`<div class="sc-ts">${left}<div style="flex:1" class="cl-empty">The walk-through with department heads at a location. ${ed?'<button class="cl-a" onclick="GroveScout.newTech()">+ Tech scout</button>':''}</div></div>`;
    const places=[...new Set(Object.keys(LOCS).filter(n=>(LOCS[n]||{}).stage!=='Dropped').concat(scands().filter(c=>c.stage!=='Dropped'&&!c.loc).map(c=>c.name),t.loc?[t.loc]:[]))].filter(Boolean).sort();
    const CR=crew();const who=new Set(t.who||[]);const setsHere=sets().filter(x=>x.locs.includes(t.loc)||scands().some(c=>(c.loc===t.loc||c.name===t.loc)&&(c.sets||[]).includes(x.set)));
    const cand=scands().find(c=>c.loc===t.loc||c.name===t.loc);
    const setup=`<div class="sc-meta" style="flex-direction:column;align-items:stretch"><div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end"><label style="width:240px"><span>Location</span><select ${dis} onchange="GroveScout.tset('${t.id}','loc',this.value)"><option value="">Choose…</option>${places.map(n=>`<option ${t.loc===n?'selected':''}>${e(n)}</option>`).join('')}</select></label>
        <label style="width:150px"><span>Date</span><input type="date" ${dis} value="${e(t.date||'')}" onchange="GroveScout.tset('${t.id}','date',this.value)"></label><label style="width:100px"><span>Start</span><input ${dis} value="${e(t.start||'')}" placeholder="7:00 AM" onchange="GroveScout.tset('${t.id}','start',this.value)"></label>
        <span style="margin-left:auto;display:flex;gap:8px">${cand?`<button class="cl-btn" onclick="GroveScout.rep('${cand.id}')">Scout report</button>`:''}<button class="cl-btn" onclick="GroveScout.print(['tech'])">Print</button>${ed?`<button class="cl-btn" onclick="GroveScout.techDel('${t.id}',this)">Delete</button>`:''}</span></div>
      <div><span class="sc-lbl" style="margin-bottom:6px">Who came</span>${CR.map(p=>`<label style="display:inline-flex;gap:6px;align-items:center;margin:0 14px 6px 0;width:auto"><input type="checkbox" class="cl-ck" style="width:16px" ${dis} ${who.has(p.id)?'checked':''} onchange="GroveScout.twho('${t.id}','${p.id}',this.checked)"> ${e(p.name)}${p.title?' · '+e(p.title):''}</label>`).join('')||'Add crew in People to tick who came.'}
        <input ${dis} aria-label="Others who came" placeholder="Anyone else" value="${e(t.also||'')}" style="margin-top:4px;max-width:420px" onchange="GroveScout.tset('${t.id}','also',this.value)"></div></div>`;
    let dp='';
    for(const d of DEPTS){const N=(t.notes||[]).filter(n=>n.dept===d);const nf=N.filter(n=>n.fix).length;
      dp+=grp('d:'+d,d,String(N.length),tbl([0,210,120,46,140,76,30],['Note','Answer','Set','Fix','Owner','Photos',''],N.map(n=>{const np=(n.ph||[]).filter(id=>GroveImg.has(id)).length;return `<tr><td><input class="sc-in" aria-label="Note" ${dis} value="${e(n.n||'')}" onchange="GroveScout.note('${t.id}','${n.id}','n',this.value)"></td>
          <td><input class="sc-in" aria-label="Answer" ${dis} value="${e(n.a||'')}" onchange="GroveScout.note('${t.id}','${n.id}','a',this.value)"></td>
          <td><select class="sc-in" aria-label="Set" ${dis} onchange="GroveScout.note('${t.id}','${n.id}','set',this.value)"><option value="">All</option>${setsHere.map(x=>`<option value="${e(x.set)}" ${n.set===x.set?'selected':''}>${e(x.set)}</option>`).join('')}</select></td>
          <td><input type="checkbox" class="cl-ck" aria-label="Fix" ${dis} ${n.fix?'checked':''} onchange="GroveScout.note('${t.id}','${n.id}','fix',this.checked)"></td>
          <td>${n.fix?`<select class="sc-in" aria-label="Owner" ${dis} onchange="GroveScout.note('${t.id}','${n.id}','own',this.value)"><option value=""></option>${CR.map(p=>`<option value="${p.id}" ${n.own===p.id?'selected':''}>${e(p.name)}${p.title?' · '+e(p.title):''}</option>`).join('')}</select>`:''}</td>
          <td>${np?`<button class="sc-lk" onclick="GroveScout.tgallery('${t.id}','${n.id}')">${np}${AR()}</button>`:''}${ed?` <button class="cl-btn s" aria-label="Add a photo" onclick="GroveScout.addNotePhoto('${t.id}','${n.id}')">${busy[t.id+n.id]?'…':'+'}</button>`:''}</td>
          <td>${ed?`<button class="sc-x" aria-label="Remove note" onclick="GroveScout.noteDel('${t.id}','${n.id}')">×</button>`:''}</td></tr>`}).join('')
        +(ed?`<tr><td colspan="7" style="padding:5px 10px"><input class="cl-add" aria-label="Add a note to ${d}" placeholder="Add a note…" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveScout.noteAdd('${t.id}','${d}',this.value)"></td></tr>`:''),880),N.length>0,nf?`<span class="cl-tg a">${nf} FIX${nf===1?'':'ES'}</span>`:'')}
    return h+`<div class="sc-ts">${left}<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:8px">${setup}${dp}</div></div>`}

  /* PL47: a fix's By is a date. Words saved before it was one are kept: "Day 4" is that shoot day's date and moves with it; others show under the box
     until a date is picked. With no By it's due the day before the place shoots next (hers, Dec 27) */
  const isoD=d=>((typeof DAYS!=='undefined'&&DAYS[d])||{}).iso||'';
  const prevDay=s=>{const [y,m,d]=s.split('-').map(Number);const t=new Date(y,m-1,d-1);return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`};
  const todayI=()=>GroveTime.isoDay();
  const byIso=v=>{v=String(v||'').trim();if(/^\d{4}-\d\d-\d\d$/.test(v))return v;const m=/^day\s*(\d+)$/i.exec(v);return m?isoD(+m[1]):''};
  function placeDue(loc){if(!loc||typeof BOARD==='undefined')return '';const L=Object.keys(DAYS).filter(d=>isoD(d)&&(dayBoard()[d]||[]).some(r=>r.t==='STRIP'&&S[r.sc]&&S[r.sc].loc===loc)).map(isoD).sort();const n=L.find(x=>x>=todayI());return n?prevDay(n):''}
  const dueOf=f=>byIso(f.by)||placeDue(f.loc);
  const byTxt=v=>{const i=byIso(v);return i?new Date(i+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):String(v||'')};
  // the open fixes, one entry for each place and date: the Production Timeline and The Squeeze both read this
  function fixDates(){const m=new Map();for(const f of fixes()){if(f.done||!String(f.fix||'').trim())continue;const d=dueOf(f);if(!d)continue;const k=(f.loc||'')+'|'+d;if(!m.has(k))m.set(k,{key:k,loc:f.loc||'',d,L:[],own:new Set()});const g=m.get(k);g.L.push(f.fix);if(f.own)g.own.add(f.own)}
    return [...m.values()].map(g=>Object.assign(g,{own:[...g.own],n:g.L.length,name:(g.L.length===1?`Fix: ${g.L[0]}`:`${g.L.length} fixes`)+(g.loc?` · ${g.loc}`:'')})).sort((a,b)=>a.d.localeCompare(b.d))}
  // ---------- 60a Fix List: Problems at locked places + ticked tech scout notes + fixes added by hand
  function fixes(){const out=[];
    for(const c of scands())if(c.stage==='Locked'){const A=ansOf(c);for(const [k,gl] of GROUPS)for(const l of lines(c,k))if(l.s==='p'&&!paperF(k,l))out.push({k:['r',c.id,k,l.id].join('|'),fix:probT(c,l,A),loc:c.loc||c.name,from:'Scout report · '+gl,own:l.fo||'',by:l.fb||'',done:!!l.fd})}
    for(const t of techs())for(const n of t.notes||[])if(n.fix)out.push({k:['t',t.id,n.id].join('|'),fix:n.n,loc:t.loc||'',from:'Tech scout · '+n.dept,own:n.own||'',by:n.by||'',done:!!n.done});
    for(const f of cfg().fx)out.push({k:'m|'+f.id,fix:f.n,loc:f.loc||'',from:'Added',own:f.own||'',by:f.by||'',done:!!f.done,mine:true});
    // PL37: the same problem at the same place, from the scout's report and from a tech scout, is one fix: whatever is done to it is done to each
    const nm=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(),by=new Map(),L=[];
    for(const f of out){const k=f.loc+'|'+nm(f.fix);const g=nm(f.fix)&&by.get(k);if(!g){by.set(k,f);L.push(f);continue}
      g.ks=(g.ks||[g.k]).concat(f.k);g.done=g.done||f.done;g.own=g.own||f.own;g.by=g.by||f.by;g.mine=g.mine&&f.mine;if(!g.from.split(' + ').includes(f.from))g.from+=' + '+f.from}
    return L}
  function fixHTML(){const F=fixes(),ed=canEdit(),dis=ed?'':'disabled';const CR=crew();const places=Object.keys(LOCS).sort();
    let h=top('Scouting',vseg(),`<button class="cl-btn" onclick="GroveScout.print(['fix'])">Print</button>`);
    const todo=F.filter(f=>!f.done),done=F.filter(f=>f.done);
    h+=`<div class="cl-sum"><span><b>${F.length}</b>fix${F.length===1?'':'es'}</span><span class="${todo.length?'bad':''}"><b>${todo.length}</b>to do</span><span><b>${done.length}</b>done</span></div>`;
    const W=[44,0,180,190,160,150,32],HD=['','Fix','Location','From','Owner','By',''];
    const row=f=>`<tr><td><input type="checkbox" class="cl-ck" aria-label="Done" ${dis} ${f.done?'checked':''} onchange="GroveScout.fix(${J(f.k)},'done',this.checked)"></td>
      <td>${f.mine?`<input class="sc-in b" aria-label="Fix" ${dis} value="${e(f.fix||'')}" onchange="GroveScout.fix(${J(f.k)},'n',this.value)">`:(f.done?e(f.fix):`<b>${e(f.fix)}</b>`)}</td>
      <td>${f.mine?`<select class="sc-in" aria-label="Location" ${dis} onchange="GroveScout.fix(${J(f.k)},'loc',this.value)"><option value=""></option>${places.map(n=>`<option ${f.loc===n?'selected':''}>${e(n)}</option>`).join('')}</select>`:e(f.loc)}</td><td>${e(f.from)}</td>
      <td><select class="sc-in" aria-label="Owner" ${dis} onchange="GroveScout.fix(${J(f.k)},'own',this.value)"><option value=""></option>${CR.map(p=>`<option value="${p.id}" ${f.own===p.id?'selected':''}>${e(p.name)}${p.title?' · '+e(p.title):''}</option>`).join('')}</select></td>
      <td><input type="date" class="sc-in" aria-label="By" ${dis} value="${e(byIso(f.by)||(f.done?'':dueOf(f)))}" ${byIso(f.by)?'':'style="font-style:italic"'} onchange="GroveScout.fix(${J(f.k)},'by',this.value)">${f.by&&!byIso(f.by)?`<b style="display:block">${e(f.by)}</b>`:''}</td><td>${f.mine&&ed?`<button class="sc-x" aria-label="Remove" onclick="GroveScout.fixDel(${J(f.k)})">×</button>`:''}</td></tr>`;
    h+=grp('todo','To do',String(todo.length),tbl(W,HD,todo.map(row).join('')+(ed?`<tr><td colspan="7" style="padding:5px 10px"><input class="cl-add" aria-label="Add a fix" placeholder="Add a fix…" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveScout.fixAdd(this.value)"></td></tr>`:''),940),true);
    if(done.length)h+=grp('done','Done',String(done.length),tbl(W,HD,done.map(row).join(''),940),true);
    return h}

  // ---------- 61 locking a location
  const noteOf=(c,k,label)=>{const l=lines(c,k).find(x=>x.l===label);return l?(l.n||''):''};
  function lockFacts(c){const A=ansOf(c);const probs=GROUPS.flatMap(g=>lines(c,g[0]).filter(l=>l.s==='p').map(l=>probT(c,l,A)));
    return {address:c.address||'',contact:[c.owner,c.oPh,c.oEm].filter(Boolean).join(' · '),holding:noteOf(c,'space','Cast holding'),bath:noteOf(c,'safe','Bathrooms'),hosp:noteOf(c,'safe','Nearest hospital'),parking:noteOf(c,'park','Vehicles'),trains:noteOf(c,'park','Transit'),
      notes:[noteOf(c,'paper','House rules')].concat(probs).filter(Boolean).join(' · ')}}
  const LF=[['address','Address'],['contact','Owner / contact'],['holding','Holding'],['bath','Bathroom'],['hosp','Nearest hospital'],['parking','Parking'],['trains','Nearest trains'],['notes','Internal notes']];
  // PL26: what the location already says for a line of the Lock. The scout's answer is ticked only where it says nothing (notes are added to)
  const recHas=(n,k)=>k==='notes'?false:k==='contact'?['ownn','ownp','ownem'].some(x=>recV(n,x)):!!String(recV(n,k)||'').trim();
  // PL34: the location that takes this name when it locks: the one place these sets sit on, not locked, used by no other scene or place
  function renFrom(id,name,picked){if(!name||LCS()[name])return '';const mine=new Set(sets().filter(x=>picked.includes(x.set)).flatMap(x=>x.scs).map(String));const at=[...new Set([...mine].map(k=>(S[k]||{}).loc).filter(Boolean))];const from=at.length===1?at[0]:'';
    return from&&LCS()[from]&&LCS()[from].stage!=='Locked'&&Object.keys(S).every(k=>S[k].loc!==from||mine.has(k))&&!scands().some(o=>o.id!==id&&!o.v&&o.loc===from)?from:''}
  const setsOn=()=>[...document.querySelectorAll('#mdl .scLS:checked')].map(x=>x.value);
  function lockTo(id){const n=(document.getElementById('scLN')||{}).value;if(n==null)return;const at=renFrom(id,n,setsOn())||n;document.querySelectorAll('#mdl .scLF').forEach(x=>{x.checked=!recHas(at,x.value)})}
  function lockHTML(id){const c=get(id);if(!c)return;const X=sets().filter(x=>(c.sets||[]).includes(x.set));const F=lockFacts(c);const key=X.length?placeOf(X[0].set):null;
    const others=key?groupOf(key).C.filter(o=>o.id!==id&&o.stage!=='Dropped'&&o.stage!=='Locked'):[];const cur=[...new Set(X.flatMap(x=>x.locs))];const np=GROUPS.flatMap(g=>lines(c,g[0]).filter(l=>l.s==='p'&&!paperF(g[0],l))).length;const PW=(GR()?GR().typed(c):c.pwr||[]).filter(p=>p.name);
    const names=[...new Set(cur.concat([c.name]))].filter(Boolean);
    const sec=(t,r)=>`<div style="display:flex;align-items:baseline;gap:8px;margin-top:6px"><span class="sc-lbl" style="margin:0">${t}</span><span style="margin-left:auto">${r||''}</span></div>`;
    modal(`<div class="clp" style="padding:0;gap:8px"><div class="hd"><h2>Lock ${e(c.name)}</h2><button class="cl-btn" aria-label="Close" onclick="closeModal()">✕</button></div>
      ${sec('Sets')}<div class="sc-chips">${X.map(x=>`<label class="cl-chip" style="padding:4px 9px;font-size:12px;display:inline-flex;gap:6px;align-items:center;width:auto"><input type="checkbox" class="cl-ck scLS" style="width:16px" value="${e(x.set)}" checked> ${e(x.set)}</label>`).join('')||'No sets chosen yet.'}</div>
      ${sec('To Shooting Locations')}<div>${names.length>1?`<label class="sc-ck" style="width:auto"><b>Shooting location</b><select id="scLN" style="width:auto;flex:1" onchange="GroveScout.lockTo('${id}')">${names.map(n=>`<option ${n===cur[0]?'selected':''}>${e(n)}</option>`).join('')}</select></label>`:''}
        ${LF.filter(([k])=>F[k]).map(([k,l])=>`<label class="sc-ck" style="width:auto"><input type="checkbox" class="cl-ck scLF" style="width:16px" value="${k}" ${recHas(renFrom(id,cur[0]||c.name,X.map(x=>x.set))||cur[0]||c.name,k)?'':'checked'}><b>${l}</b><i style="font-style:normal">${e(F[k])}</i></label>`).join('')}</div>
      ${PW.length?sec('To the Lighting Plan')+`<div><label class="sc-ck" style="width:auto"><input type="checkbox" class="cl-ck" id="scLP" style="width:16px" checked><b>Power sources</b><i style="font-style:normal">${PW.map(p=>e(p.name)+(p.kind==='ext'?' (external)':p.a?` ${e(p.a)} A`:'')).join(' · ')}</i></label></div>`:''}
      ${others.length?sec('Other candidates')+`<div>${others.map(o=>`<div style="display:flex;gap:10px;align-items:center;padding:6px 0"><b style="flex:1">${e(o.name)}</b><select class="scLO" data-id="${o.id}" style="width:auto;font:inherit;border:1.5px solid #c9c0b0;padding:4px 6px"><option>On Hold</option><option selected>Dropped</option></select></div>`).join('')}</div>`:''}
      <div class="ft"><span style="align-self:center">${np?`<span class="cl-tg a" style="margin:0">${np} PROBLEM${np===1?'':'S'} ${np===1?'GOES':'GO'} TO THE FIX LIST</span>`:''}</span><button class="cl-btn" style="margin-left:auto" onclick="closeModal()">Cancel</button><button class="cl-btn o" onclick="GroveScout.lockGo('${id}')">Lock</button></div></div>`)}
  const LQ=()=>{const h=H();const r=h&&h.get('locq');return (r&&r.d&&r.d.q)||[]};
  function lockGo(id){const c=get(id);if(!c||!canEdit())return;const picked=[...document.querySelectorAll('#mdl .scLS:checked')].map(x=>x.value);const F=lockFacts(c);const patch={};document.querySelectorAll('#mdl .scLF:checked').forEach(x=>patch[x.value]=F[x.value]);if(patch.contact!=null){patch.ownN=c.owner||'';patch.ownP=c.oPh||'';patch.ownE=c.oEm||''}
    const name=((document.getElementById('scLN')||{}).value||[...new Set(sets().filter(x=>picked.includes(x.set)).flatMap(x=>x.locs))][0]||c.name||'').trim();if(!name){toast('Name the place first');return}
    const sendP=!!(document.getElementById('scLP')||{}).checked;const oth=[...document.querySelectorAll('#mdl .scLO')].map(x=>[x.dataset.id,x.value]);
    // PL34: locked under a new name, the location these sets sit on takes that name, unless other scenes use it too
    {const from=renFrom(id,name,picked);if(from){const ls=locSel;renameLoc(from,name);locSel=ls}}
    // notes are added to what is there, never put in its place
    if(patch.notes!=null){const now=String((LOCS[name]||{}).notes||'').trim();const add=patch.notes.split(' · ').filter(x=>x&&!now.includes(x)).join(' · ');patch.notes=[now,add].filter(Boolean).join('\n')}
    // PL32: a day the scout marked no is a day the place can't be used, on the Schedule too
    {const av=((LOCS[name]||{}).av||[]).filter(a=>a.sc!==id);for(const d in c.free||{}){const iso=((typeof DAYS!=='undefined'&&DAYS[d])||{}).iso;if(c.free[d]==='n'&&iso&&!av.some(a=>a.kind==='out'&&a.from<=iso&&(a.to||a.from)>=iso))av.push({kind:'out',from:iso,to:iso,time:null,note:'',sc:id})}if(av.length||((LOCS[name]||{}).av||[]).length)patch.av=av}
    LOCS[name]=Object.assign({},LOCS[name]||{},patch,{stage:'Locked'});
    // scenes of these sets that sit somewhere else wait for the Schedule, the same as assigning a scene in Locations
    const q=LQ().slice();const who=(CFAccount.user()||{}).displayName||'';let moved=0;const at=Date.now();for(const x of sets())if(picked.includes(x.set))for(const sc of x.scs)if(S[sc]&&S[sc].loc!==name){const i=q.findIndex(y=>y.sc===sc);if(i>=0)q.splice(i,1);q.push({sc,to:name,from:S[sc].loc||'',by:who,at});moved++}
    const h=H();if(moved)h.put('locq',{t:'locq',ar:'base',w:['loc','sched'],d:{q}});
    // People 56 (1.8 home 15): the scouted minutes become Travel's remembered drive times for the locked place
    try{const T=window.GroveTravel;const mins=v=>{v=String(v||'').toLowerCase();if(!v.trim())return null;let m=0,hit=false;const h_=/(\d+(?:\.\d+)?)\s*h/.exec(v),n_=/(\d+)\s*m/.exec(v);if(h_){m+=Math.round(+h_[1]*60);hit=true}if(n_){m+=+n_[1];hit=true}if(!hit&&/^\s*\d+\s*$/.test(v))return +v;return hit?m:null};
      if(T&&T.legSet){const ops=(window.GrovePeople&&GrovePeople.ops?GrovePeople.ops():[]).filter(o=>o.type==='Crew Meet');const mt=mins(c.meet);if(mt!=null&&ops.length===1)T.legSet(ops[0].name||ops[0].address,name,'Car',420,mt);
        const mo=mins(c.other);if(mo!=null){const myDays=new Set(sets().filter(x=>picked.includes(x.set)).flatMap(x=>x.days));const others=Object.keys(LOCS).filter(n=>n!==name&&LOCS[n].stage==='Locked'&&sets().some(x=>x.locs.includes(n)&&x.days.some(d=>myDays.has(d))));
          if(others.length===1){T.legSet(name,others[0],'Car',720,mo);T.legSet(others[0],name,'Car',720,mo)}}}}catch(x){}
    // the rooms' answers as they read today stay with the report; the rooms themselves go on changing in Shot Plot
    {const sn=GR()?GR().snap(c):null;if(sn)c.rsnap=sn;else delete c.rsnap}
    c.stage='Locked';c.loc=name;c.lockSets=picked;put('scand',c);for(const [oid,st] of oth){const o=get(oid);if(o){o.stage=st;put('scand',o)}}
    if(sendP)pwSend(id,true);
    // Hub 67: the last set to get its place puts the day on the Production Timeline's Location lock
    try{if(allLocked()&&window.GroveTL)GroveTL.setLock('loc',today(),{actual:true})}catch(x){}
    saveSoon();h.note('loc',`${c.name} locked${name!==c.name?' as '+name:''}`);closeModal();render()}

  // ---------- power sources → the Lighting Plan (they wait there to be accepted)
  const PQ=()=>{const h=H();const r=h&&h.get('pwrq');return (r&&r.d&&r.d.q)||[]};
  const setPQ=q=>{const h=H();if(h)h.put('pwrq',{t:'pwrq',ar:'base',w:['loc','seq'],d:{q}})};
  function pwSend(id,quiet){const c=get(id);if(!c||c.stage!=='Locked')return;const q=PQ().slice();const who=(CFAccount.user()||{}).displayName||'';let n=0;
    const OK=new Set((GR()?GR().typed(c):c.pwr||[]).map(p=>p.id));for(const p of c.pwr||[]){if(p.sent||!p.name||!OK.has(p.id))continue;q.push({id:'q'+nid(),cand:id,name:p.name,kind:p.kind==='ext'?'ext':'house',a:+p.a||(p.kind==='ext'?0:15),v:+p.v||120,loc:c.loc||c.name,set:p.set||'',by:who,at:Date.now()});p.sent=true;n++}
    if(!n)return;setPQ(q);put('scand',c);if(!quiet){toast(`${n} sent to the Lighting Plan`);render()}}
  function pwrHTML(){const q=PQ().filter(x=>!(GR()&&GR().waitDup(x)));if(!q.length)return '';const h=H();const ed=h&&h.canEdit(['seq']);const act=q.filter(x=>!x.ig),ig=q.filter(x=>x.ig);
    const desc=x=>`${x.kind==='ext'?'External source':'House circuit'}${x.a?` · ${x.a} A`:''} · ${x.v||120} V`;
    const card=x=>GroveChange.card({src:'SCOUTING · POWER SOURCE',who:[x.by?GroveChange.short(x.by).toUpperCase():'',x.at?GroveChange.when(x.at).toUpperCase():''].filter(Boolean).join(', '),title:`${e(x.name)} → ${e(x.loc)}`,
      rows:[['LIGHTING PLAN',[e(desc(x)),x.set?`For Light IDs shooting ${e(x.set)}`:`For Light IDs shooting at ${e(x.loc)}`]]],
      btns:[ed&&{l:'Accept',p:1,on:`GroveScout.pq('${x.id}','a')`},ed&&{l:'Deny',on:`GroveScout.pq('${x.id}','d')`},ed&&{l:'Ignore',on:`GroveScout.pq('${x.id}','i')`},{l:'Review Scouting',on:`GroveScout.pq('${x.id}','r')`}]});
    return `<div class="gp-waitc" style="max-width:780px">${act.map(card).join('')}${ig.length?`<details class="gsq-upd"><summary>Waiting from Scouting · ${ig.length}</summary>${ig.map(x=>`<div class="u w"><span><b>${e(x.name)} → ${e(x.loc)}</b> · ${e(desc(x))}</span>${ed?`<span class="gsq-b"><button type="button" class="a" onclick="GroveScout.pq('${x.id}','a')">Accept</button><button type="button" onclick="GroveScout.pq('${x.id}','d')">Deny</button><button type="button" onclick="GroveScout.pq('${x.id}','r')">Review</button></span>`:''}</div>`).join('')}</details>`:''}</div>`}
  function pq(id,a){const q=PQ().slice();const x=q.find(y=>y.id===id);if(!x)return;
    if(a==='r'){view='Sets to Find';rep=x.cand;cmp=null;open.set('g:power',true);GroveShell.tool('loc','Scouting');return}
    if(a==='i'){x.ig=true;setPQ(q);render();return}
    if(a==='a'){SEQ.pwr=SEQ.pwr||{};SEQ.pwr['p'+nid()]={name:x.name,a:x.a||0,v:x.v||120,loc:x.loc,set:x.set||'',kind:x.kind,src:x.cand};const h=H();if(h)h.note('seq',`Power source ${x.name} added from Scouting`);saveSoon()}
    setPQ(q.filter(y=>y.id!==id));render()}

  // ---------- photos (only what someone adds)
  async function shrinkPut(file){const o=await GroveImg.shrink(file,'photo');if(!o)return null;const id='i'+nid();H().put('img~'+id,{t:'img',ar:'loc',w:['loc'],d:{u:o.u,w:o.w,h:o.h,n:String(file.name||'').slice(0,120),k:'scout',at:Date.now()}});return id}
  function pickFiles(cb){const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=true;i.onchange=()=>cb([...(i.files||[])]);i.click()}
  function addPhoto(cid,k,lid){if(!canEdit())return;pickFiles(async files=>{if(!files.length)return;const bk=cid+(k||'')+(lid||'');busy[bk]=true;render();const ids=[];for(const f of files){try{const id=await shrinkPut(f);if(id)ids.push(id)}catch(x){}}busy[bk]=false;
      if(!ids.length){render();toast('This image can’t be opened here. Save it as JPG or PNG and try again.');return}
      const c=get(cid);if(!c)return;if(k){const l=lines(c,k).find(x=>x.id===lid);if(l)l.ph=(l.ph||[]).concat(ids)}else c.ph=(c.ph||[]).concat(ids);put('scand',c);render();H().flush()})}
  function addNotePhoto(tid,nid2){if(!canEdit())return;pickFiles(async files=>{if(!files.length)return;busy[tid+nid2]=true;render();const ids=[];for(const f of files){try{const id=await shrinkPut(f);if(id)ids.push(id)}catch(x){}}busy[tid+nid2]=false;
      const t=get(tid);if(!t)return;const n=(t.notes||[]).find(x=>x.id===nid2);if(n&&ids.length){n.ph=(n.ph||[]).concat(ids);put('tscout',t)}render();H().flush()})}
  function galleryHTML(titleTxt,items,del){const ed=canEdit();const b=modal(`<div class="clp" style="padding:0;gap:14px"><div class="hd"><h2>${e(titleTxt)}</h2><button class="cl-btn" aria-label="Close" onclick="closeModal()">✕</button></div>
      ${items.length?`<div class="sc-gal">${items.map(it=>it.k2?`<figure><img data-rpic="${e(it.p+'|'+it.k2)}" alt="" onclick="if(this.src)window.open(URL.createObjectURL(GroveScout.blob(this.src)))">${it.cap?`<figcaption>${e(it.cap)}</figcaption>`:''}</figure>`:`<figure><img data-img="${it.id}" alt="" onclick="window.open(GroveImg.src('${it.id}'))">${ed?`<button type="button" aria-label="Remove photo" onclick="${del(it)}">×</button>`:''}${it.cap?`<figcaption>${e(it.cap)}</figcaption>`:''}</figure>`).join('')}</div>`:'<div>No photos yet.</div>'}</div>`);
    b.style.width='min(760px,94vw)';GroveImg.fill(b)}
  function gallery(cid,k,lid){const c=get(cid);if(!c)return;const items=[];const ok=id=>GroveImg.has(id);
    if(k){const l=lines(c,k).find(x=>x.id===lid);for(const id of (l&&l.ph)||[])if(ok(id))items.push({id,k,lid})}
    else{for(const id of c.ph||[])if(ok(id))items.push({id});for(const [g,gl] of GROUPS)for(const l of lines(c,g))for(const id of l.ph||[])if(ok(id))items.push({id,k:g,lid:l.id,cap:gl+' · '+l.l});for(const x of pics(c))items.push({p:x.p,k2:x.k,cap:x.cap})}
    galleryHTML(c.name+(k?' · '+((lines(c,k).find(x=>x.id===lid)||{}).l||''):''),items,it=>`GroveScout.photoDel('${cid}','${it.id}','${k||''}','${lid||''}')`)}

  // ---------- printing (through the shared Print panel)
  const L=()=>window.GroveLook,U=()=>GroveHouse;
  const pageH=(th,d,inner)=>GroveHouse.wrap(Object.assign({th},d),`<div class="cs-pr" style="--th:${th}">${inner}</div>`);
  const lns=L4=>L4.filter(Boolean).map(e).join('<br>');
  const blk=(gl,labels,th)=>`<div class="sc-bl"><div class="bar"><span>${e(GroveHouse.ttl(gl))}</span><span style="margin-left:auto;font-size:8.5px;letter-spacing:.04em">OK · Problem</span></div>${labels.map(l=>`<div class="ln"><span class="sc-bx"></span><span class="sc-bx"></span><span style="white-space:nowrap">${e(l)}</span><i></i></div>`).join('')}<div class="ln"><i></i></div></div>`;
  function prBlank(th){const c=rep?get(rep):null;const X=c?sets().filter(x=>(c.sets||[]).includes(x.set)):cmp?groupOf(cmp).X:[];const fl=(l,w)=>`<span class="sc-fl" style="flex:${w}"><b>${l}</b><i></i></span>`;
    const right=X.length?`<b>${e(titleCase(placeOf(X[0].set)))}</b>${X.map(x=>e(`${x.ie.join('/')} ${x.set} · Sc ${x.scs.join(', ')}${x.days.length?' · '+daysLabel(x.days):''} (${dnShort(x.dn)})`)).join('<br>')}`:'';
    return pageH(th,{t:'Location Scout',r:right},`<div style="display:flex;gap:14px;margin-bottom:10px">${fl('Location',2)}${fl('Address',3)}</div><div style="display:flex;gap:14px;margin-bottom:10px">${fl('Date',1)}${fl('Time',1)}${fl('Who came',2)}</div><div style="display:flex;gap:14px;margin-bottom:12px">${fl('Owner / contact',2)}${fl('Phone',1)}</div>
      <div style="columns:2;column-gap:18px">${GROUPS.map(([k,gl,ls])=>blk(gl,c?lines(c,k).map(l=>l.l):ls,th)).join('')}<div class="sc-bl"><div class="bar">Power Sources · Where · Amps</div>${'<div class="ln"><i></i></div>'.repeat(4)}</div></div>`)}
  function prReport(th){const c=shown(get(rep));if(!c)return '';const X=sets().filter(x=>(c.sets||[]).includes(x.set));const ST={ok:'OK',p:'Problem','':'Not Checked'};
    const D={t:'Scout Report',run:'Scout Report, '+c.name,r:`<b>${e(c.name)}, ${e(c.stage)}</b>${lns([c.address,c.owner,[c.oPh,c.oEm].filter(Boolean).join(', '),c.on?'Scouted '+[wd(c.on),c.at].filter(Boolean).join(', ')+(c.who?' by '+String(c.who).replace(/ · /g,', '):''):''])}`};let h='';
    if(X.length)h+=`<p style="font-size:11px"><b>Sets:</b> ${X.map(x=>e(`${x.ie.join('/')} ${x.set} · Sc ${x.scs.join(', ')}${x.days.length?' · '+daysLabel(x.days):''}`)).join(' &nbsp;|&nbsp; ')}</p>`;
    for(const [k,gl] of GROUPS){const Ls=lines(c,k);if(!Ls.length)continue;h+=`<table style="margin-bottom:10px"><colgroup><col style="width:30%"><col style="width:14%"><col></colgroup><thead><tr><th>${e(gl)}</th><th>Status</th><th>Note</th></tr></thead><tbody>${Ls.map(l=>`<tr><td style="height:auto;padding:4px 6px"><b>${e(l.l)}</b></td><td style="height:auto">${l.x?'':l.s==='p'?'<b>Problem</b>':ST[l.s||'']}</td><td style="height:auto;white-space:normal;overflow-wrap:anywhere">${(l.an||[]).map(x=>`<div>${x.n?`<b>${e(x.n)}:</b> `:''}${e(x.t)}</div>`).join('')}${e(l.n||'')}</td></tr>`).join('')}</tbody></table>`;
      if(k==='power'&&(c.pwr||[]).length)h+=`<table style="margin-bottom:10px"><thead><tr><th>Power source</th><th>Kind</th><th>Set</th><th>Amps</th><th>Volts</th></tr></thead><tbody>${c.pwr.map(p=>`<tr><td style="height:auto;padding:4px 6px"><b>${e(p.name)}</b></td><td style="height:auto">${p.kind==='ext'?'External':'House circuit'}</td><td style="height:auto">${e(p.set||'All sets')}</td><td style="height:auto">${e(p.a||'')}</td><td style="height:auto">${e(p.v||(p.kind==='ext'?'':'120'))}</td></tr>`).join('')}</tbody></table>`}
    return pageH(th,D,h)}
  function prTech(th){const t=get(selT);if(!t)return '';const who=(t.who||[]).map(pname).filter(Boolean).concat(t.also?[t.also]:[]).join(', ');
    const D={t:'Tech Scout',run:['Tech Scout',t.loc].filter(Boolean).join(', '),r:`<b>${e(t.loc||'')}</b>${lns([[wd(t.date),t.start].filter(Boolean).join(', '),who])}`};let h='';
    for(const d of DEPTS){const N=(t.notes||[]).filter(n=>n.dept===d);if(!N.length)continue;h+=`<table style="margin-bottom:10px"><colgroup><col><col style="width:26%"><col style="width:16%"><col style="width:18%"></colgroup><thead><tr><th>${d}</th><th>Answer</th><th>Set</th><th>Fix · owner</th></tr></thead><tbody>${N.map(n=>`<tr><td style="height:auto;padding:5px 6px">${e(n.n)}</td><td style="height:auto">${e(n.a||'')}</td><td style="height:auto">${e(n.set||'All')}</td><td style="height:auto">${n.fix?'<b>Fix</b>'+(pname(n.own)?' · '+e(pname(n.own)):''):''}</td></tr>`).join('')}</tbody></table>`}
    return pageH(th,D,h)}
  function prFix(th){const F=fixes();const tb=(t,R)=>R.length?`<table style="margin-bottom:12px"><colgroup><col style="width:5%"><col><col style="width:18%"><col style="width:20%"><col style="width:15%"><col style="width:10%"></colgroup><thead><tr><th></th><th>${t}</th><th>Location</th><th>From</th><th>Owner</th><th>By</th></tr></thead><tbody>${R.map(f=>`<tr><td style="text-align:center">${f.done?'✓':'<span class="sc-bx"></span>'}</td><td style="height:auto;padding:5px 6px"><b>${e(f.fix)}</b></td><td>${e(f.loc)}</td><td>${e(f.from)}</td><td>${e(pname(f.own))}</td><td>${e(byTxt(f.by&&!byIso(f.by)?f.by:f.done?f.by:dueOf(f)))}</td></tr>`).join('')}</tbody></table>`:'';
    const op=F.filter(f=>!f.done);return pageH(th,{t:'Fix List',r:op.length?U().cnt(op.length,'Fix','Fixes')+'Still to Do':''},tb('To Do',op)+tb('Done',F.filter(f=>f.done))||'<p>No Fixes Yet</p>')}
  function printItems(){const its=[{k:'blank',l:'Blank Scout Sheet',fn:prBlank,foot:'Location Scout',file:'Location Scout_Blank'}];const c=rep?get(rep):null;const t=selT?get(selT):null;
    if(c)its.push({k:'report',l:'Scout report · '+c.name,fn:prReport,foot:'Scout Report  ·  '+c.name,file:'Scout Report_'+c.name});
    if(t)its.push({k:'tech',l:'Tech scout notes · '+(t.loc||''),fn:prTech,foot:'Tech Scout  ·  '+(t.loc||''),file:'Tech Scout_'+(t.loc||'')});
    its.push({k:'fix',l:'Fix List',fn:prFix,foot:'Fix List',file:'Fix List'});its.forEach(x=>x.house=1);return its}

  // ---------- actions
  function cupd(id,fn){const c=get(id);if(!c||!canEdit())return null;fn(c);put('scand',c);return c}
  const fzd=id=>frozen(get(id));
  function tupd(id,fn){const t=get(id);if(!t||!canEdit())return null;fn(t);put('tscout',t);return t}
  function newCandGo(){const name=((document.getElementById('scNN')||{}).value||'').trim();if(!name){toast('Name the place');return}const picked=[...document.querySelectorAll('#mdl .scNS:checked')].map(x=>x.value);
    const id='scand~'+nid();put('scand',{id,name,stage:'Scouting',address:((document.getElementById('scNA')||{}).value||'').trim(),owner:'',sets:picked,free:{},rep:newRep(),pwr:[],ph:[]});closeModal();rep=id;cmp=null;view='Sets to Find';render()}
  function setsPick(c,key){const X=sets();const has=new Set((c&&c.sets)||[]);return `<div class="gp-pick" style="max-height:38vh">${X.map(x=>`<label><input type="checkbox" class="scNS" value="${e(x.set)}" ${has.has(x.set)||(!c&&key&&placeOf(x.set)===key)?'checked':''}><span><b>${e(x.set)}</b> · Sc ${e(x.scs.join(', '))}${x.days.length?' · '+daysLabel(x.days):''}</span></label>`).join('')||'<div style="padding:14px">No sets in the script yet.</div>'}</div>`}

  {const _r=render;render=function(){_r();if(typeof PROD==='undefined'||!PROD||GroveBoard.tool()!=='loc'||page!=='Scouting')return;addCss();
    const inner=view==='Tech Scouts'?techHTML():view==='Fix List'?fixHTML():rep?repHTML():cmp?cmpHTML():setsHTML();
    main.innerHTML=`<div class="cl" style="max-width:${view==='Tech Scouts'?1320:cmp&&!rep?1240:1100}px">${inner}</div>`;panel.classList.remove('open');document.getElementById('pp').innerHTML='';if(window.GroveImg)GroveImg.fill(main)}}

  if(window.GroveGo&&GroveGo.view)GroveGo.view('loc','scout',()=>({view,rep,selT,flt,cmp}),o=>{({view=view,rep=rep,selT=selT,flt=flt,cmp=cmp}=o)});
  window.GroveScout={candAddr(n){const c=scands().find(x=>x.loc===n)||scands().find(x=>!x.loc&&x.name===n);return c&&c.address||''},tog(k,on){open.set(k,!!on)},nop(){},redraw(){if(typeof PROD!=='undefined'&&PROD&&GroveBoard.tool()==='loc')render()},
    view(v){view=v;rep=null;cmp=null;render()},search(v){q=v;GroveKeep.calm('.cl-top input[type=search]',render)},
    flt(v){flt=v;render()},back(){rep=null;cmp=null;render()},cmp(k){cmp=k;rep=null;view='Sets to Find';render();main.scrollTop=0},rep(id){rep=id;view='Sets to Find';flt='All';if(GroveBoard.tool()!=='loc'||page!=='Scouting')GroveShell.tool('loc','Scouting');else render();main.scrollTop=0},
    goLoc(n){GroveShell.tool('loc','Shooting Locations');setTimeout(()=>{try{GrovePeople.pickLoc(n)}catch(x){}},60)},
    newCand(key){if(!canEdit())return;modal(`<h2>New candidate</h2><div class="gp-f"><label>Name of the place</label><input id="scNN" placeholder="e.g. Pine Hill house"></div><div style="height:8px"></div><div class="gp-f"><label>Address</label><input id="scNA"></div><div style="height:8px"></div><div class="gp-f"><label>Sets it could play</label></div>${setsPick(null,key)}
      <div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GroveScout.newCandGo()">Add</button></div>`);setTimeout(()=>{const i=document.getElementById('scNN');if(i)i.focus()},20)},
    newCandGo,editSets(id){const c=get(id);if(!c||!canEdit()||frozen(c))return;modal(`<h2>${e(c.name)}</h2><div class="gp-f"><label>Sets it could play</label></div>${setsPick(c)}<div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GroveScout.setsGo('${id}')">Save</button></div>`)},
    setsGo(id){if(fzd(id))return;const picked=[...document.querySelectorAll('#mdl .scNS:checked')].map(x=>x.value);cupd(id,c=>{c.sets=picked;if(c.lockSets)c.lockSets=c.lockSets.filter(s=>picked.includes(s))});closeModal();render()},
    cset(id,k,v){if(fzd(id))return;cupd(id,c=>{c[k]=v});render()},
    // fit against the Brief's requirements: answered once here, read by every option (Meets m · Close c · Misses x · '' not checked)
    fit(id,key,v){cupd(id,c=>{c.fit=Object.assign({},c.fit||{});if(v)c.fit[key]=v;else delete c.fit[key]});render()},
    rank(id,key,v){const n=parseInt(v,10)||0;if(n)for(const o of scands())if(o.id!==id&&+(o.rank||{})[key]===n)cupd(o.id,c=>{c.rank=Object.assign({},c.rank||{});delete c.rank[key]});cupd(id,c=>{c.rank=Object.assign({},c.rank||{});if(n)c.rank[key]=n;else delete c.rank[key]});render()},
    areaAdd(id,v){const t=String(v).trim();if(!t)return;cupd(id,c=>{c.areas=[...new Set((c.areas||[]).concat([t]))]});render();setTimeout(()=>{const i=document.querySelector('.cl-add[aria-label="Add an area"]');if(i)i.focus()},30)},
    areaDel(id,v){cupd(id,c=>{c.areas=(c.areas||[]).filter(a=>a!==v)});render()},
    repArea(v){repArea=v;render()},
    free(id,d){if(fzd(id))return;cupd(id,c=>{c.free=Object.assign({},c.free||{});const v=c.free[d]||'';if(v==='y')c.free[d]='n';else if(v==='n')delete c.free[d];else c.free[d]='y'});render()},
    stage(id,st){const c=get(id);if(!c||!canEdit()||c.stage===st)return;if(st==='Locked'){lockHTML(id);return}const was=c.stage;
      cupd(id,x=>{x.stage=st;if(was==='Locked'){for(const p of x.pwr||[])delete p.sent;takeBack(x);delete x.rsnap}});
      if(was==='Locked'){if(c.loc&&LOCS[c.loc]){{const o=Object.assign({},LOCS[c.loc],{stage:st});if((o.av||[]).some(a=>a.sc===id))o.av=o.av.filter(a=>a.sc!==id);LOCS[c.loc]=o}saveSoon()}const q=PQ().filter(y=>y.cand!==id);if(q.length!==PQ().length)setPQ(q);
        try{if(!allLocked()&&window.GroveTL)GroveTL.setLock('loc','',{undo:true})}catch(x){}}render()},
    lock:lockHTML,lockGo,lockTo,
    openSP(id,p,r){const c=get(id);if(c&&GR())GR().open(c.loc||c.name,p,r)},
    blob(u){const [m,b]=u.split(','),s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:(m.match(/data:([^;]+)/)||[])[1]||'image/jpeg'})},
    cdel(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Delete? Click again';return}const h=H();const c=get(id);if(!h||!canEdit()||!c||inUse(c))return;
      const n=c.loc||c.name;if(n&&LCS()[n]&&LCS()[n].stage!=='Locked'&&(c.v||!scands().some(x=>x.id!==id&&(x.loc===n||x.name===n)))){delete LOCS[n];saveSoon()}if(h.get(id))h.remove(id);rep=null;render()},
    line(id,k,lid,f,v){if(fzd(id))return;cupd(id,c=>{const l=lines(c,k).find(x=>x.id===lid);if(l)l[f]=v});render()},
    lineAdd(id,k,v){if(fzd(id))return;cupd(id,c=>{c.rep=c.rep||{};(c.rep[k]=c.rep[k]||[]).push({id:'u'+nid(),l:String(v).trim(),s:'',n:'',ph:[]})});open.set('g:'+k,true);render();setTimeout(()=>{const g=GROUPS.find(x=>x[0]===k);const i=document.querySelector(`.cl-add[aria-label="Add a line to ${CSS.escape(g[1])}"]`);if(i)i.focus()},30)},
    lineDel(id,k,lid){if(fzd(id))return;cupd(id,c=>{c.rep[k]=lines(c,k).filter(x=>x.id!==lid)});render()},
    pw(id,pid,f,v){if(fzd(id))return;cupd(id,c=>{const p=(c.pwr||[]).find(x=>x.id===pid);if(p){p[f]=v;delete p.sent}});render()},
    pwAdd(id,v){if(fzd(id))return;cupd(id,c=>{c.pwr=(c.pwr||[]).concat([{id:'w'+nid(),name:String(v).trim(),kind:(ansOf(c)||/generator|battery|tie-?in|station/i.test(v))?'ext':'house',a:'',v:'',set:''}])});render();setTimeout(()=>{const i=document.querySelector('.cl-add[aria-label="Add a power source"]');if(i)i.focus()},30)},
    pwDel(id,pid){if(fzd(id))return;cupd(id,c=>{c.pwr=(c.pwr||[]).filter(x=>x.id!==pid)});render()},pwSend,pwrHTML,pq,
    addPhoto,addNotePhoto,gallery,
    tgallery(tid,n2){const t=get(tid);if(!t)return;const n=(t.notes||[]).find(x=>x.id===n2);galleryHTML((t.loc||'Tech scout')+' · '+(n?n.dept:''),((n&&n.ph)||[]).filter(id=>GroveImg.has(id)).map(id=>({id})),it=>`GroveScout.tphotoDel('${tid}','${n2}','${it.id}')`)},
    photoDel(cid,img,k,lid){cupd(cid,c=>{c.ph=(c.ph||[]).filter(x=>x!==img);for(const g of GROUPS)for(const l of lines(c,g[0]))if(l.ph)l.ph=l.ph.filter(x=>x!==img)});const h=H();if(h&&h.get('img~'+img))h.remove('img~'+img);render();gallery(cid,k||undefined,lid||undefined)},
    tphotoDel(tid,n2,img){tupd(tid,t=>{const n=(t.notes||[]).find(x=>x.id===n2);if(n)n.ph=(n.ph||[]).filter(x=>x!==img)});const h=H();if(h&&h.get('img~'+img))h.remove('img~'+img);render();this.tgallery(tid,n2)},
    tech(id){selT=id;render()},
    newTech(){if(!canEdit())return;const id='tscout~'+nid();const lk=Object.keys(LOCS).find(n=>(LOCS[n]||{}).stage==='Locked'&&!techs().some(t=>t.loc===n))||'';put('tscout',{id,loc:lk,date:'',start:'',who:[],also:'',notes:[]});selT=id;render()},
    tset(id,k,v){tupd(id,t=>{t[k]=v});render()},twho(id,pid,on){tupd(id,t=>{const s=new Set(t.who||[]);on?s.add(pid):s.delete(pid);t.who=[...s]});render()},
    techDel(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Delete? Click again';return}const h=H();if(h&&canEdit()){h.remove(id);selT=null;render()}},
    note(id,n2,f,v){tupd(id,t=>{const n=(t.notes||[]).find(x=>x.id===n2);if(n)n[f]=v});render()},
    noteAdd(id,dept,v){tupd(id,t=>{t.notes=(t.notes||[]).concat([{id:'n'+nid(),dept,n:String(v).trim(),set:'',fix:false,own:'',by:'',done:false,ph:[]}])});open.set('d:'+dept,true);render();setTimeout(()=>{const i=document.querySelector(`.cl-add[aria-label="Add a note to ${dept}"]`);if(i)i.focus()},30)},
    noteDel(id,n2){tupd(id,t=>{t.notes=(t.notes||[]).filter(x=>x.id!==n2)});render()},
    fix(k,f,v){const g=f==='n'?null:fixes().find(x=>x.k===k);for(const q of g&&g.ks||[k])this._fix(q,f,v);render()},
    _fix(k,f,v){const p=String(k).split('|');
      if(p[0]==='r')cupd(p[1],c=>{const l=lines(c,p[2]).find(x=>x.id===p[3]);if(l)l[{own:'fo',by:'fb',done:'fd'}[f]]=v});
      else if(p[0]==='t')tupd(p[1],t=>{const n=(t.notes||[]).find(x=>x.id===p[2]);if(n)n[f]=v});
      else{const c=cfg();const x=c.fx.find(y=>y.id===p[1]);if(x){x[f]=v;putCfg(c)}}},
    fixAdd(v){const c=cfg();c.fx.push({id:'f'+nid(),n:String(v).trim(),loc:'',own:'',by:'',done:false});putCfg(c);render();setTimeout(()=>{const i=document.querySelector('.cl-add[aria-label="Add a fix"]');if(i)i.focus()},30)},
    fixDel(k){const c=cfg();c.fx=c.fx.filter(y=>y.id!==String(k).split('|')[1]);putCfg(c);render()},
    print(on){GroveLook.open(printItems(),on,'Scouting')},
    // the one Fix List count (P17): the Hub's Locations tile reads this
    fixDates,byIso,toFix(){view='Fix List';render()},
    fixDue(){try{return fixes().filter(f=>!f.done).length}catch(x){return 0}},
    // for the hub and the sample
    tile(){try{const X=sets();if(!X.length)return '';const C=scands();const n=X.filter(x=>setInfo(x,C).n===4).length;return `${n} of ${X.length} sets locked`}catch(x){return ''}},
    newRep,GROUPS,
    // People 65: the candidate that stands for a place (its own, or the one made from Locations); for the way back, the page
    photosOf(n){const c=scands().find(x=>x.loc===n)||scands().find(x=>!x.loc&&x.name===n);return c?photos(c):[]},
    allLocked,candOf(n){const c=scands().find(x=>x.loc===n)||scands().find(x=>!x.loc&&x.name===n);return c?c.id:null},
    state:()=>({view,rep,cmp,selT,flt}),restore(o){if(!o)return;view=o.view||'Sets to Find';rep=o.rep||null;cmp=o.cmp||null;selT=o.selT||null;flt=o.flt||'All'},
    seed(h,o){const P=(id,t,d)=>h.put(id,{t,ar:'loc',w:['loc'],d});for(const c of o.cands||[]){const d=Object.assign({},c);const id=d.id;delete d.id;P(id,'scand',d)}
      for(const t of o.techs||[]){const d=Object.assign({},t);const id=d.id;delete d.id;P(id,'tscout',d)}if(o.cfg)P('scoutcfg','scoutcfg',o.cfg);
      if(o.pq)h.put('pwrq',{t:'pwrq',ar:'base',w:['loc','seq'],d:{q:o.pq}})}};
  // the Production Book's Location Photos fill from here
  // the pictures on a place's Breaker box line (the Production Book's Breaker Panel Photo)
  GroveScout.panelPh=n=>{try{return [...new Set(scands().filter(c=>c.stage!=='Dropped'&&(c.loc||c.name)===n).flatMap(c=>lines(c,'power').filter(l=>/^breaker box$/i.test(l.l||'')).flatMap(l=>l.ph||[])))].filter(id=>window.GroveImg&&GroveImg.has(id))}catch(x){return []}};
  GroveScout.photosOf=n=>{try{return scands().filter(c=>c.stage!=='Dropped'&&(c.loc||c.name)===n).flatMap(photos)}catch(x){return []}};
  {const reg=n=>{if(!window.GroveTL){if((n||0)<80)setTimeout(()=>reg((n||0)+1),100);return}
    GroveTL.provide(h=>h.canSee('loc')?fixDates().map(g=>({id:'x:fix:'+g.key,name:g.name,d:g.d,stage:'pre',imp:'desk',src:'Fix List',go:"GroveShell.tool('loc','Scouting');GroveScout.toFix()"})):[])};setTimeout(reg,0)}
})();
