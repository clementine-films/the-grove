/* The Grove · Call Sheets · printed sheets (Dec 6).
   Every sheet is built from the same day model as the Days page (GroveCall.model), laid out by her call sheet
   template: Master (producers, director, 1st AD), Cast (personal) and Crew (personal).
   Front: header → time strip → Locations → Reminders → Today's Schedule → Cast. Locations, Reminders and Today's
   Schedule always sit above Cast; any other section moved to the front can go above or below Cast (Dec 6).
   Back: Featured Extras / Background → Crew → Elements → Movement plan (Master) → Advance (optional).
   One layout per production (record 'cslay'), with per-section Master / Cast / Crew visibility. Labels and
   arrangement belong to the layout (every day); typed values are that day's data. Blank values print TBD.
   Page: "Sheet Layout" (Call Sheets → Sheets), a live preview of the real pages with the layout controls beside it.
   Days page: Preview per person, Print Master, Print all (each sheet starts on a front page). */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const GC=()=>window.GroveCall,GP=()=>window.GrovePeople,GT=()=>window.GroveTravel,GR=()=>window.GroveRemind;
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // DOOD status chip, same colors as the Board's DOOD
  const stc=t=>{const c=String(t||'');if(!c)return '';const b=c.split('/')[0].replace(/^P/,'').replace(/D$/,'');const k=b==='SWF'?'swf':b==='SW'?'sw':b==='WF'?'wf':b==='W'?'w':b==='H'?'h':'';return k?`<span class="cx-stat ${k}">${e(c)}</span>`:e(c)};
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const clk=m=>m==null||isNaN(m)?'TBD':clock(m);
  const tbd=v=>String(v??'').trim()?e(v):'TBD';
  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['call'])};
  const days=()=>Object.keys(DAYS).map(Number).sort((x,y)=>x-y);
  const VCOL=['#2f5d8a','#bd5103','#3f7a4a','#7a3f7a','#8a6d1f','#1f6f7a'];
  const THEMES=[['Burnt Orange','#bd5103'],['Maroon','#7a2e22'],['Navy','#1f3a5f'],['Forest','#2f5233'],['Charcoal','#333333'],['Plum','#5b2a5e']];
  const SEC={loc:'Locations',rem:'Reminders',sched:"Today's Schedule",cast:'Cast',dpbg:'Featured Extras / Background',crew:'Crew',el:'Elements',map:'Map',adv:'Advance'};
  const FRONT=['loc','rem','sched','cast'],BACK=['dpbg','crew','el','map','adv'];
  const SRC={call:'Crew call',onset:'On-set crew call',shoot:'Shooting call',meal:'Meal',wrap:'Est. wrap',meet:'Crew meet'};
  const UNDER={place:'Place',name:'Place name',typed:'Typed',none:'Nothing'};
  const ALL={M:1,C:1,X:1};

  // ---------- layout record
  function defLay(){return {theme:'#bd5103',hi:'#fff1a8',company:'',program:'',office:'',standing:'',
    strip:[{id:'s1',k:'call',label:'Crew Call',under:'place',on:clone(ALL)},{id:'s2',k:'shoot',label:'Shooting Call',under:'name',on:clone(ALL)},{id:'s3',k:'meal',label:'Meal',under:'typed',typed:'',on:clone(ALL)},{id:'s4',k:'wrap',label:'Est. Wrap',under:'name',on:clone(ALL)}],
    front:FRONT.slice(),back:BACK.slice(),secs:{el:{on:clone(ALL)}},txt:{},letters:{M:1,C:0,X:1},phones:{M:1,C:0,X:1},adv:false,synLines:2}}
  function lay(){const h=H();const r=h&&h.get('cslay');const d=defLay();if(!(r&&r.d))return d;const o=Object.assign(d,clone(r.d));
    // the Movement Plan left the call sheet on Dec 8: what an older layout still holds for it goes (a renamed title stays with the print)
    if(o.secs&&o.secs.move){if(String(o.secs.move.title||'').trim())o.mvTitle=o.secs.move.title;delete o.secs.move}delete o.mv;
    // sections added in later builds join their page
    for(const k of FRONT)if(!o.front.includes(k)&&!o.back.includes(k))o.front.splice(o.front.indexOf('cast')<0?o.front.length:o.front.indexOf('cast'),0,k);
    for(const k of BACK)if(!o.front.includes(k)&&!o.back.includes(k)){const ai=o.back.indexOf('adv');if(k==='map'&&ai>=0)o.back.splice(ai,0,k);else o.back.push(k)}
    // Cast is always on the front; Locations / Reminders / Today's Schedule stay above it, other sections may sit below it
    o.front=normFront(o.front).filter(k=>k!=='move');o.back=o.back.filter(k=>k!=='cast'&&k!=='move');return o}
  const ABOVE=['loc','rem','sched'];
  function normFront(F){F=F.filter((k,i)=>F.indexOf(k)===i);if(!F.includes('cast'))F.push('cast');const ci=F.indexOf('cast');
    const after=F.slice(ci+1).filter(k=>ABOVE.includes(k));if(!after.length)return F;
    const rest=F.filter(k=>!after.includes(k));rest.splice(rest.indexOf('cast'),0,...after);return rest}
  function putLay(L){const h=H();if(h&&canEdit())h.put('cslay',{t:'cslay',ar:'call',w:['call'],d:L})}
  // ---------- crew on the sheet: two columns of groups, arranged in Sheet Layout (L.cw = {left:[group], right:[group], ppl:{personId|roleIndex: group}, staff: name}).
  // Call sheet only: People and the budget keep their own departments. Production stays top left, Camera top right.
  const STAFF='~staff',STAFF_RE=/^(key )?(2nd|second)( 2nd| second)? (ad|assistant director)$|production assistant|^(key |set |office )?pa$/i;
  const LEFT0=['PRODUCTION',STAFF,'WARDROBE','HAIR & MAKEUP','SET DRESSING','LOCATIONS','TRANSPORTATION','CATERING & CRAFTY'],RIGHT0=['CAMERA','ELECTRIC','GRIP','SOUND','ART DEPARTMENT','PROPS','STUNTS','VFX','POST'];
  const cgName=(L,g)=>g===STAFF?(String((L.cw||{}).staff||'').trim()||'PRODUCTION STAFF'):g;
  const cgDef=x=>x.dept==='PRODUCTION'&&STAFF_RE.test(String(x.title||'').trim())?STAFF:x.dept;
  function crewCols(L,ents){const C=L.cw||{};const by={};ents.forEach(x=>{const g=(C.ppl||{})[x.key]||cgDef(x);(by[g]=by[g]||[]).push(x)});
    const left=(C.left||[]).slice(),right=(C.right||[]).slice();const has=g=>left.includes(g)||right.includes(g);
    LEFT0.forEach(g=>{if(!has(g))left.push(g)});RIGHT0.forEach(g=>{if(!has(g))right.push(g)});Object.keys(by).forEach(g=>{if(!has(g))left.push(g)});
    return {left,right,by}}
  // the same groups and order for lists that follow the call sheet (Today's Calls, the DPR): left column first, then right
  function crewOrder(crew,L){L=L||lay();const ents=crew.map(y=>({y,title:(y.titles||[])[0]||y.title||'',dept:(y.depts||[])[0]||y.dept||'OTHER',key:y.id+'|0'}));const CC=crewCols(L,ents);const of={};for(const g in CC.by)CC.by[g].forEach(x=>{of[x.y.id]=g});
    return {seq:CC.left.concat(CC.right),of,name:g=>cgName(L,g)}}
  const secOn=(L,k,t)=>{const s=(L.secs||{})[k];if(!s||!s.on)return true;return !!s.on[t]};
  const secTitle=(L,k)=>((L.secs||{})[k]||{}).title||(L.txt&&L.txt[k]?L.txt[k].title:L.img&&L.img[k]?L.img[k].title:SEC[k])||'';
  // a single day's own labels (cs~D.lab: section key → title, 's:'+strip id → label) over the every-day layout
  function dayLay(L,c){const lab=(c&&c.lab)||{};const ks=Object.keys(lab).filter(k=>String(lab[k]||'').trim());if(!ks.length)return L;L=clone(L);
    for(const k of ks){if(k.startsWith('s:')){const b=(L.strip||[]).find(x=>x.id===k.slice(2));if(b)b.label=lab[k]}else{L.secs=L.secs||{};L.secs[k]=Object.assign({},L.secs[k],{title:lab[k]})}}return L}
  const SW0=(L,k)=>Math.min(6,Math.max(1,((L.secs||{})[k]||{}).w||6)),SW=SW0,SH=(L,k)=>((L.secs||{})[k]||{}).h||0;
  // theme: bars and titles in the color, light blocks a tint of it
  function tint(hex,f){const m=/^#?([0-9a-f]{6})$/i.exec(String(hex||''));if(!m)return '#f8e7da';const n=parseInt(m[1],16);const c=[n>>16,n>>8&255,n&255].map(v=>Math.round(v+(255-v)*f));return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')}

  // ---------- people helpers
  const contact=id=>{const h=H();return (h&&h.sens&&h.sens(id))||{}};
  const phoneOf=id=>{try{return GrovePeople.phoneFor(id)}catch(x){return contact(id).cell||''}};
  const titled=(M,re)=>M.crew.filter(x=>!x.off||true).filter(x=>x.titles.some(t=>re.test(String(t).trim()))).map(x=>x.name);
  const locAddr=n=>((LOCS||{})[n]||{}).address||'';
  const tag=k=>`<span class="cx-tag">${e(k)}</span>`;
  const fmtLen=m=>m>=60?`${Math.floor(m/60)} hr${m%60?' '+Math.round(m%60)+' min':''}`:`${Math.round(m)} min`;

  // next day this person works (cached per build)
  let MC=null;
  function mOf(d){if(!MC)MC=new Map();if(!MC.has(d)){let M=null;try{M=GC().model(d)}catch(x){}MC.set(d,M)}return MC.get(d)}
  function nextFor(d,kind,id){for(const k of days().filter(k=>k>d)){const M=mOf(k);if(!M)continue;
      if(kind==='cast'){const x=M.cast.find(y=>y.id===id)||M.dps.find(y=>y.id===id);if(x)return {d:k,t:x.call,where:x.rep==='meet'?M.meetName:(x.at||(M.locs[0]?M.locs[0].n:''))}}
      else{const x=M.crew.find(y=>y.id===id&&!y.off);if(x)return {d:k,t:x.call,where:x.rep==='meet'?M.meetName:(x.at||(M.locs[0]?M.locs[0].n:''))}}
      if(kind==='master')return {d:k,t:M.crewCall,where:M.meetName||(M.locs[0]?M.locs[0].n:'')}}
    return null}

  // ---------- the sheet
  // rc: a recipient from GroveCall.recipients (sheet Master / Cast / Crew)
  function sheetHTML(M,rc,L,o){o=o||{};L=dayLay(L||lay(),M.c);const t=rc.sheet==='Master'?'M':rc.sheet==='Cast'?'C':'X';const x=rc.x;const th=L.theme||'#bd5103',lt=tint(th,0.86),md=tint(th,0.68),hiC=L.hi||'#fff1a8';
    const nT=days().length;const c=M.c;const cast=t==='C',crewS=t==='X',master=t==='M';
    const pid=rc.id;const sentRev=c.rev?`<div class="cx-rev">REVISED · Rev ${c.rev} · ${e(clk((()=>{const d=new Date(c.revAt||Date.now());return d.getHours()*60+d.getMinutes()})()))}</div>`:'';
    const pgs=M.scenes.reduce((s,r)=>s+(r.e8||0),0);const nSc=new Set(M.scenes.map(r=>String(r.sc))).size;
    const firstLoc=M.locs[0]?M.locs[0].n:'';const lastSc=M.scenes[M.scenes.length-1];const lastLoc=!master&&x.out?x.out:lastSc?((S[lastSc.sc]||{}).loc||firstLoc):firstLoc;
    // CT17: where this person starts and ends: their own first and last set, not the day's
    const myLoc=!master&&x.at?x.at:firstLoc;
    // a Crew Meet at someone's home: the address prints only on the sheet of a person who reports there
    const mAd=M.meetOp?(!master&&x.rep==='meet'&&GP()?GP().meetAddr(M.meetOp):M.meetOp.address):'';
    const meetLine=M.meetOp?`${e(M.meetOp.name||'Crew Meet')}${mAd?' · '+e(mAd):''}`:(firstLoc?`${e(firstLoc)}${locAddr(firstLoc)?' · '+e(locAddr(firstLoc)):''}`:'TBD');
    // personal times
    const myCall=master?M.crewCall:x.call;const myWrap=cast?x.release:(x.wrapE!=null?x.wrapE:M.wrapStart);
    const myRepTxt=master?meetLine:(x.rep==='meet'&&M.meetOp?meetLine:(myLoc?`${e(myLoc)}${locAddr(myLoc)?' · '+e(locAddr(myLoc)):''}`:'Set'));
    // header
    const dir=titled(M,/^director$/i),prod=titled(M,/producer/i),ad=titled(M,GP().AD1);
    const co=[L.company,L.program].filter(x=>String(x||'').trim()).map(e).join(' | ');
    const office=String(L.office||'').split('\n').map(s=>s.trim()).filter(Boolean);
    const left=`<div class="cx-hl">${co?`<b>${co}</b><br>`:''}Director: ${tbd(dir.join(', '))}<br>Producer(s): ${tbd(prod.join(', '))}<br>1st AD: ${tbd(ad.join(', '))}${office.length?`<div class="cx-off">${office.map(e).join('<br>')}</div>`:''}</div>`;
    const nx=nextFor(M.d,master?'master':cast?'cast':'crew',pid);
    let mid=`<div class="cx-hc"><div class="cx-bar" style="background:${th}">CALL SHEET  ·  ${master?'MASTER':cast?'CAST':'CREW'}</div><div class="cx-ttl" style="background:${lt};color:${th}">${e(PROD.title||'Untitled')}</div>`;
    mid+=`<div class="cx-k">${master?'CREW CALL':'YOUR CALL'}</div><div class="cx-big">${clk(myCall)}</div>`;
    if(master)mid+=`<div class="cx-sub" style="color:${th}">Shooting call ${clk(M.first?M.first.start:null)}  ·  Scenes ${nSc}  ·  Pages ${e(pages(pgs))}</div>`;
    else mid+=`<div class="cx-who">${cast?`${e(x.name||castName(x.role||x.ch))} as <span style="color:${th}">${e(x.role||x.ch)}</span>`:`${e(x.name)} · ${e(x.title||'')}`}</div>`;
    mid+=`<div class="cx-ln">${master?'Crew meet':'Report to'}: ${master?(M.meetOp?meetLine:'Set · '+meetLine):myRepTxt}</div>`;
    if(!master){const tv=travelTxt(M,pid);if(tv)mid+=`<div class="cx-ln">Your travel: ${e(tv)}</div>`}
    if(c.label)mid+=`<div class="cx-ln"><b>${e(c.label)}</b></div>`;
    if(cast&&(x.status==='WF'||x.status==='SWF'))mid+=`<div class="cx-ln"><b>You wrap from the show today. Thank you!</b></div>`;
    else if(nx)mid+=`<div class="cx-ln">Next: Day ${nx.d} · ${clk(nx.t)}</div>`;
    mid+='</div>';
    const W=M.wx||c;const wx=[W.weather?`<b>${e(W.weather)}</b>`:'<b>Weather TBD</b>',(W.hi||W.lo||W.feel)?`High ${tbd(W.hi)}°  ·  Low ${tbd(W.lo)}°  ·  Feels Like ${tbd(W.feel)}°`:'',
      (c.sunO||M.sunTxt)?`Sunrise · Sunset ${e(c.sunO||M.sunTxt)}`:'',(c.lightO||M.lightTxt)?e(c.lightO||M.lightTxt):'',c.walkies?`Walkies: ${e(c.walkies)}`:''].filter(Boolean).join('<br>');
    const right=`<div class="cx-hr"><div class="cx-date">${tbd(M.date)}</div><div class="cx-dn" style="color:${th}">Day ${M.d} of ${nT}</div>${wx}</div>`;
    let h=`${sentRev}<div class="cx-head">${left}${mid}${right}</div>`;
    // time strip
    const blocks=(L.strip||[]).filter(b=>!b.on||b.on[t]);
    if(blocks.length){h+=`<div class="cx-strip" style="grid-template-columns:repeat(${blocks.length},1fr)">${blocks.map(b=>{let tm=null,un='';const lab=b.k==='call'&&!master&&/crew call/i.test(b.label)?'Your Call':b.k==='wrap'&&!master&&/wrap/i.test(b.label)?(cast?'Est. Release':b.label):b.label;
        if(b.k==='call'){tm=myCall;un=master?(M.meetOp?meetLine:'Set'):myRepTxt}else if(b.k==='onset'){tm=M.onset;un=firstLoc?e(firstLoc):''}else if(b.k==='shoot'){tm=M.first?M.first.start:null;un=e(firstLoc)}
        else if(b.k==='meal'){tm=M.meal?M.meal.start:null;const LN=lunchOf(M.d);un=e(b.under==='name'?LN.n:LN.full)}else if(b.k==='wrap'){tm=master?M.wrapStart:myWrap;un=e(lastLoc)}else if(b.k==='meet'){tm=M.crewCall;un=M.meetOp?meetLine:'No crew meet'}
        if(b.k==='call'||b.k==='onset'||b.k==='shoot'||b.k==='wrap'){const n=b.k==='wrap'?lastLoc:b.k==='call'?null:firstLoc;if(b.under==='place'&&n)un=`${e(n)}${locAddr(n)?' · '+e(locAddr(n)):''}`}
        if(b.under==='typed'&&(b.k!=='meal'||String(b.typed||'').trim()))un=e(b.typed||'');if(b.under==='none')un='';
        return `<div><div class="cx-sb" data-sb="${e(b.id||'')}"><span>◷  ${e(lab)}</span><span>${clk(tm)}</span></div><div class="cx-su">${un||'&nbsp;'}</div></div>`}).join('')}</div>`}
    // sections
    const S_=(k,inner,right)=>inner?`<div class="cx-sec"><div class="cx-st" style="background:${th}">${e(secTitle(L,k)).toUpperCase()}${right?`<span>${right}</span>`:''}</div>${inner}</div>`:'';
    const TH=cols=>`<thead><tr style="background:${lt}">${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead>`;
    // the day's map from Travel: a quarter page (half width), a half page, or its own extra sheet after the back
    let TMr=null;try{TMr=window.GroveTMap?GroveTMap.printHTML(M.d,{bw:!!wmCfgB().bw,size:o.mapX?'x':undefined}):null}catch(x){TMr=null}
    const SW=(L_,k)=>k==='map'&&TMr?(TMr.size==='q'?3:6):SW0(L_,k);
    const F={
      map(){if(!TMr||TMr.size==='x')return '';return `<div class="sqkeep">${S_('map',TMr.html)}</div>`},
      loc(){if(!M.locs.length)return S_('loc',`<div class="cx-p">Location TBD</div>`);
        // People 64: the location's holding and parking, or the day's own spot from its Map
        const SP=M.spots||{};const spot=(lab,n)=>{const L=SP[lab]||[];const t=L.find(x=>x.today);const x=t?L.filter(y=>y.today):L.filter(y=>y.loc===n);return x.map(y=>[y.name,y.addr&&y.addr!==y.name?y.addr:''].filter(Boolean).join(' · ')).filter(Boolean).join(' · ')};
        return S_('loc',`<table class="cx-t">${TH(['Set Location','Holding / Bathroom','Nearest Hospital','Parking / Transit','Scene(s)'])}<tbody>${M.locs.map(Lc=>{const o=(LOCS||{})[Lc.n]||{};const v=locBits(M,Lc.n);
          return `<tr><td><b>${GC().setNos(M,Lc.n)?'Set '+GC().setNos(M,Lc.n)+' · ':''}${e(Lc.n)}</b>${o.address?'<br>'+e(o.address):''}</td><td>Holding: ${tbd(spot('Holding',Lc.n))}<br>Bathroom: ${tbd(v.bath)}</td><td>${tbd(v.hosp)}</td><td>${e([spot('Parking',Lc.n),v.trains].filter(Boolean).join(' · '))||'TBD'}</td><td><b>${e(Lc.scs.join(', '))}</b></td></tr>`}).join('')}</tbody></table>`)},
      rem(){const list=remList(M,rc,L);if(!list.length)return '';
        return S_('rem',`<div class="cx-rem">${list.map(r=>r.safety?`<div><b>⚠  ${e(r.txt)}</b></div>`:`<div>${e(r.txt)}</div>`).join('')}</div>`)},
      sched(){const W=[6,4.5,15,12,22,5,5,6,10.5,14];const lt2=L.letters?!!L.letters[t]:!cast;
        const rows=M.rows.map(r=>{if(r.kind==='SCENE'){const s=S[r.sc]||{};const col=`background:${stripColor(s)}`;
            return `<tr><td style="${col}"><b style="white-space:nowrap">${e(r.lab)}</b>${lt2&&r.letters?`<div class="cx-let">${e(r.letters)}</div>`:''}</td><td style="${col}">${e(s.ie||'')}</td><td style="${col}"><b>${e(s.set||'')}</b>${closed(r.sc)?'<div class="cx-let">CLOSED SET</div>':''}</td><td style="${col}">${e(dnTxt(s))}</td><td>${L.synLines?`<div class="cx-syn" style="-webkit-line-clamp:${L.synLines}">${e(s.syn||'')}</div>`:e(s.syn||'')}</td><td style="white-space:nowrap!important">${e(pages(r.e8||0))}</td><td style="text-align:center">${r.shots??''}</td><td>${e(castNos(r.cast).join(', '))}</td><td class="cx-nw"><b>${clk(r.start)}</b></td><td>${e(s.loc||'')}</td></tr>`}
          const tg=r.kind==='SMOVE'?'MOVE':r.kind==='PREP'?'PREP':r.kind;const blk=r.kind==='PREP'||r.kind==='WRAP';const bg=blk?'#1a1a1a;color:#fff':r.kind==='MEAL'?'#eeece1':'#d6d6d6';
          const txt=r.kind==='WRAP'?`Est. Crew load-out (${fmtLen(r.dur)}) · ${clk(r.end)} release`:`${e(r.label)}${r.dur?`  <i>(${fmtLen(r.dur)})</i>`:''}`;
          return `<tr class="cx-ban${blk?' blk':''}"><td colspan="8" style="background:${bg}">${tag(tg)}  ${txt}</td><td class="cx-nw" style="background:${bg}"><b>${clk(r.start)}</b></td><td style="background:${bg}"></td></tr>`}).join('');
        return S_('sched',`<table class="cx-t fx"><colgroup>${W.map(w=>`<col style="width:${w}%">`).join('')}</colgroup>${TH(['Sc.','I/E','Set','D/N','Synopsis','Pgs','Shots','Cast','Est. Time','Location'])}<tbody>${rows}</tbody></table>`,`Scenes ${nSc}  ·  Pages ${e(pages(pgs))}  ·  Est. Wrap ${clk((M.rows.find(r=>r.kind==='WRAP')||{start:M.release}).start)}`)},
      cast(){if(!M.cast.length)return S_('cast',`<div class="cx-p">No cast today.</div>`,'Total Cast 0');const ph=master&&!!(L.phones||{}).M;
        return S_('cast',`<table class="cx-t">${TH(['ID','Actor','Character'].concat(ph?['Phone']:[]).concat(['Status','Call','Wdrb / HMU','On Set','Scenes Today','Remarks']))}<tbody>${M.cast.map(y=>`<tr class="${!master&&y.id===pid?'cx-hi':''}"><td>${e(castNo(y.ck))}</td><td style="white-space:nowrap!important">${tbd(y.name)}</td><td>${e(y.ch)}</td>${ph?`<td style="white-space:nowrap!important">${e(phoneOf(y.gid||y.id))}</td>`:''}<td>${stc(y.status)}</td><td style="white-space:nowrap!important"><b>${clk(y.call)}</b></td><td style="white-space:nowrap!important">${clk(y.hmu)}</td><td style="white-space:nowrap!important">${clk(y.onset)}</td><td>${e(y.scs.join(', '))}</td><td>${e(y.rem||'')}${y.minor?`${y.rem?' · ':''}Minor`:''}</td></tr>`).join('')}</tbody></table>`,`Total Cast ${new Set(M.cast.map(y=>y.id)).size}`)},
      dpbg(){let o='';if(M.dps.length)o+=S_('dpbg',`<table class="cx-t">${TH(['Name','Role','Scene(s)','Call','Wdrb / HMU','On Set','Report To','Wardrobe / Remarks'])}<tbody>${M.dps.map(y=>`<tr class="${y.id===pid?'cx-hi':''}"><td>${tbd(y.name)}</td><td>${e(y.role)}</td><td>${e(y.scs.join(', '))}</td><td><b>${clk(y.call)}</b></td><td>${clk(y.hmu)}</td><td>${clk(y.onset)}</td><td>${rep(M,y.rep)}</td><td>${e(y.rem||'')}</td></tr>`).join('')}</tbody></table>`,`Total Featured Extras ${M.dps.length}`).replace(e(secTitle(L,'dpbg')).toUpperCase(),'FEATURED EXTRAS');
        if(M.bg.length)o+=S_('dpbg',`<table class="cx-t">${TH(['Qty','Description','Scene(s)','Call','Report To','Remarks'])}<tbody>${M.bg.map(y=>`<tr><td>${tbd(y.qty)}</td><td>${tbd(y.desc)}</td><td>${tbd(y.scs)}</td><td><b>${clk(y.call)}</b></td><td>${rep(M,y.rep)}</td><td>${e(y.rem||'')}</td></tr>`).join('')}</tbody></table>`).replace(e(secTitle(L,'dpbg')).toUpperCase(),'BACKGROUND');
        return o},
      crew(){const on=M.crew.filter(y=>!y.off);if(!on.length)return '';const ph=!!(L.phones||{})[t];const mine=crewS?new Set(x.depts):new Set();
        const ents=[];on.forEach(y=>y.depts.forEach((dp,i)=>ents.push({y,title:y.titles[i]||'',dept:dp,key:y.id+'|'+i})));const CC=crewCols(L,ents);
        const side=list=>{const ls=[];list.filter(g=>CC.by[g]).forEach(g=>{ls.push({hd:cgName(L,g)});CC.by[g].forEach(r=>ls.push({r,dp:r.dept}))});return ls};
        const col=ls=>`<table class="cx-t cx-crew">${TH(['Title','Name'].concat(ph?['Phone']:[]).concat(['Call']))}<tbody>${ls.map(l=>l.hd?`<tr class="cx-dh"><td colspan="${ph?4:3}">${e(l.hd)}</td></tr>`:l.sp?`<tr><td>${e(l.sp.title)}</td><td>${e(l.sp.name||'')}</td>${ph?'<td></td>':''}<td></td></tr>`:`<tr class="${!master&&(mine.has(l.dp)||l.r.y.id===pid)?'cx-hi':''}"><td>${e(l.r.title)}</td><td>${e(l.r.y.name)}</td>${ph?`<td>${e(phoneOf(l.r.y.gid||l.r.y.id))}</td>`:''}<td><b>${clk(l.r.y.call)}</b></td></tr>`).join('')}</tbody></table>`;
        const A=side(CC.left),B=side(CC.right);
        // specialists the day's scene hazards need (Schedule), as slots on the crew list; filled when a name is typed
        try{if(window.GroveSafety){const have=new Set(on.flatMap(y=>y.titles.map(t=>String(t).trim().toLowerCase())));const sp=GroveSafety.sheetSpecs(M.d,M.c).filter(x=>!have.has(x.title.toLowerCase()));
          if(sp.length){const T=B.length<=A.length?B:A;T.push({hd:'SAFETY'});sp.forEach(x=>T.push({sp:x}))}}}catch(er){}
        return S_('crew',`<div class="cx-cols">${A.length?col(A):'<div></div>'}${B.length?col(B):'<div></div>'}</div>`,`Total Crew ${on.length}`)},
      el(){let L2=elements(M);if(cast){const mine=new Set((x.scs||[]).map(s=>String(s).split(' ')[0]));L2=L2.filter(r=>/wardrobe|costume|makeup|hair/i.test(r.cat)&&r.scs.some(s=>mine.has(String(s).split(' ')[0])))}
        if(!L2.length)return '';const md=crewS?x.depts:[];
        // department of each item, in People's print order; categories with no department keep their own name
        const DL=['PRODUCTION','ART DEPARTMENT','PROPS','CAMERA','ELECTRIC','GRIP','SOUND','SPECIAL EFFECTS','WARDROBE','HAIR & MAKEUP','TRANSPORTATION','STUNTS'];const o0=GP()?GP().deptOrder():[];const order=o0.concat(DL.filter(d=>!o0.includes(d)));const dOf=cat=>{const m=DMAP.find(([re])=>re.test(cat));return m?m[1]:String(cat).toUpperCase()};
        const G={};L2.forEach(r=>{const d=dOf(r.cat);(G[d]=G[d]||[]).push(r)});
        const ds=Object.keys(G).sort((p,q)=>{const i=order.indexOf(p),j=order.indexOf(q);return (i<0?99:i)-(j<0?99:j)||Math.min(...G[p].map(r=>r.at))-Math.min(...G[q].map(r=>r.at))});
        const merge=L.elMerge!==false;const lines=[];
        for(const d of ds){let it=G[d].slice().sort((p,q)=>p.at-q.at);
          if(merge){const by=new Map();it.forEach(r=>{const k=r.scs.join('|')+'#'+(r.qty||'')+'#'+(r.for||'')+'#'+(r.notes||'');if(!by.has(k))by.set(k,Object.assign({},r,{names:[]}));by.get(k).names.push(r.name)});it=[...by.values()]}
          else it=it.map(r=>Object.assign({},r,{names:[r.name]}));
          lines.push({hd:d});it.forEach(r=>lines.push({r,d}))}
        const has=k=>L2.some(r=>String(r[k]||'').trim());const extra=[['qty','Qty'],['for','For'],['notes','Notes']].filter(([k])=>has(k));
        const n=2+extra.length;const hi=d=>md.some(m=>deptMatch(d,m)||String(m).toUpperCase()===d);
        const tbl=ls=>`<table class="cx-t cx-el">${TH(['Item / Description','Scene(s)'].concat(extra.map(x=>x[1])))}<tbody>${ls.map(l=>l.hd?`<tr class="cx-dh"><td colspan="${n}">${e(l.hd)}</td></tr>`:`<tr class="${hi(l.d)?'cx-hi':''}"><td class="it">${l.r.names.map(e).join('<span class="sep">·</span>')}</td><td style="white-space:nowrap!important">${e(l.r.scs.join(', '))}</td>${extra.map(([k])=>`<td>${e(l.r[k]||'')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
        // two columns once the list runs long (a department heading never ends a column)
        if(lines.length<=12)return S_('el',tbl(lines));
        let cut=Math.ceil(lines.length/2);while(cut<lines.length&&lines[cut-1].hd)cut++;while(cut<lines.length-1&&!lines[cut].hd&&!lines[cut-1].hd&&lines[cut].d===lines[cut-1].d&&cut-Math.ceil(lines.length/2)<3)cut++;
        return S_('el',`<div class="cx-cols">${tbl(lines.slice(0,cut))}${tbl(lines.slice(cut))}</div>`)},
      adv(){if(!L.adv)return '';const nd=days().find(k=>k>M.d);if(nd==null)return '';const N=mOf(nd);if(!N)return '';
        const cp=!!L.compact;return S_('adv',`<table class="cx-t">${TH(cp?['Sc.','I/E','Set','D/N','Cast','Pgs']:['Sc.','I/E','Set','D/N','Synopsis','Cast','Pgs','Location'])}<tbody>${N.scenes.map(r=>{const s=S[r.sc]||{};return `<tr><td><b>${e(r.lab)}</b></td><td>${e(s.ie||'')}</td><td>${e(s.set||'')}</td><td>${e(dnTxt(s))}</td>${cp?'':`<td>${e(s.syn||'')}</td>`}<td style="white-space:nowrap!important">${e(castNos(r.cast).join(', '))}</td><td style="white-space:nowrap!important">${e(pages(r.e8||0))}</td>${cp?'':`<td>${e(s.loc||'')}</td>`}</tr>`}).join('')}</tbody></table>`,`Day ${nd}${N.date?' · '+e(N.date):''}  ·  Crew Call ${clk(N.crewCall)}`).replace(e(secTitle(L,'adv')).toUpperCase(),`${e(secTitle(L,'adv')).toUpperCase()}  ·  DAY ${nd}`)}};
    const txtSec=k=>{const T=(L.txt||{})[k];if(!T||!String(T.body||'').trim())return '';return S_(k,`<div class="cx-p">${e(T.body).replace(/\n/g,'<br>')}</div>`)};
    const imgSec=k=>{const T=(L.img||{})[k];if(!T)return '';const id=((c.img||{})[k])||T.id;const src=id&&window.GroveImg?GroveImg.src(id):'';
      if(!src)return o.ed?S_(k,`<div class="cx-imgph" data-imgk="${e(k)}">Add an image · prints once one is added</div>`):'';
      const q=SH(L,k);return S_(k,`<div class="cx-img"><img src="${src}" alt="" style="max-height:${q?`calc(${q*0.25}in - 30px)`:'3.5in'}">${T.cap?`<div class="cx-cap">${e(T.cap)}</div>`:''}</div>`)};
    // sections on a 6-column grid: full width alone, narrower ones side by side in a row that stays together
    const cell=(k,x)=>{const w=SW(L,k),q=SH(L,k);return `<div class="cx-cell${q?' sz':''}" data-k="${e(k)}" style="${w<6?`width:calc(${w} / 6 * (100% + 10px) - 10px);`:''}${q?`min-height:${q*0.25}in;`:''}">${x}</div>`};
    const run=list=>{const ps=list.filter(k=>secOn(L,k,t)).map(k=>[k,F[k]?F[k]():(L.img||{})[k]?imgSec(k):txtSec(k)]).filter(p=>p[1]);
      let out='',row=[],sum=0;const flush=()=>{if(row.length)out+=`<div class="cx-row sqkeep">${row.map(p=>cell(...p)).join('')}</div>`;row=[];sum=0};
      for(const p of ps){const w=SW(L,p[0]);if(w===6){flush();out+=cell(...p);continue}if(sum+w>6)flush();row.push(p);sum+=w}flush();return out};
    h+=run(L.front)+'<div class="prbreak"></div>'+`<div class="cx-backhd">${e(PROD.title||'')}  ·  Day ${M.d}  ·  ${master?'Master':e(rc.name||'')}</div>`+run(L.back);
    // columns removed from the layout (grove-cut.js) are off every sheet, every day
    if(L.cut&&window.GroveCut)h=GroveCut.apply(h,{tool:'cs',cut:L.cut}).html;
    const xMap=TMr&&TMr.size==='x'&&secOn(L,'map',t)?`<div class="prbreak"></div><div class="cx" style="--th:${th};--lt:${lt};--hi:${hiC};--md:${md}"><div class="cx-backhd">${e(PROD.title||'')}  ·  Day ${M.d}  ·  Map</div>${S_('map',TMr.html)}</div>`:'';
    return `<section class="prpage portrait"><div class="cx${L.compact?' cmp':''}" style="--th:${th};--lt:${lt};--hi:${hiC};--md:${md}">${h.replace('<div class="prbreak"></div>','</div><div class="prbreak"></div><div class="cx" style="--th:'+th+';--lt:'+lt+';--hi:'+hiC+';--md:'+md+'" data-c="'+(L.compact?1:0)+'">')}</div>${xMap}</section>`}

  // what Reminders prints on one person's sheet, in order (CT6: Who Sees What reads this too). Nothing when the section is off that sheet
  function remList(M,rc,L){L=L||lay();if(!secOn(L,'rem',rc.sheet==='Master'?'M':rc.sheet==='Cast'?'C':'X'))return [];let list=[];try{list=GR()?GR().forSheet(M,rc,{noSafe:L.safe===false}):[]}catch(er){}
    if(L.standing)list.push({txt:L.standing});if(L.cover!==false&&window.coverLine){const cv=coverLine(M.d);if(cv)list.push({txt:cv})}return list}
  // CT5: the same lines as a sent sheet keeps them ('_S' says it did)
  function standLines(M){const L=lay();const o={_S:'1','Safety officer':'','Cover set':'','Standing note':String(L.standing||'').trim()};
    try{if(L.safe!==false&&window.GroveSafety)for(const x of GroveSafety.sheetLines(M.d,M.c).on){if(x.key==='off'){o['Safety officer']=x.txt;continue}const [sc,...k]=x.key.split('|');o[`Hazard · Sc ${sc} · ${x.lab||k.join('|')}`]=x.txt}}catch(er){}
    if(L.cover!==false&&window.coverLine)o['Cover set']=coverLine(M.d)||'';return o}
  // where lunch is: the day's Lunch place on its Map, and where it's picked up. A line typed under Meal stays until it's cleared
  function lunchOf(d){let x=null;try{x=window.GroveTMap&&GroveTMap.lunch?GroveTMap.lunch(d):null}catch(er){}if(!x)return {n:'',full:''};
    const at=[x.name,x.addr&&x.addr!==x.name?x.addr:''].filter(Boolean).join(' · ');return {n:x.name||x.addr||'',full:[at,x.pick?'Pick up at '+x.pick:''].filter(Boolean).join(' · ')}}
  function mealAt(M){const b=(lay().strip||[]).find(z=>z.k==='meal');if(!b||b.under==='none')return '';const t=b.under==='typed'?String(b.typed||'').trim():'';const L=lunchOf(M.d);return t||(b.under==='name'?L.n:L.full)}
  function rep(M,r){return r==='meet'&&M.meetOp?e(M.meetOp.name||'Crew Meet'):'Set'}

  // ---------- Today's Calls (Dec 6): everyone working the day, their call and where they report. Portrait, sheet theme.
  function callsHTML(M,L){L=L||lay();const th=L.theme||'#bd5103',lt=tint(th,0.86),md=tint(th,0.68);const c=M.c;
    const firstLoc=M.locs[0]?M.locs[0].n:'';
    const where=(r,at)=>{const firstLoc=at||(M.locs[0]?M.locs[0].n:'');if(r==='meet'&&M.meetOp)return `<b>${e(M.meetOp.name||'Crew Meet')}</b>${M.meetOp.address?'<br>'+e(M.meetOp.address):''}`;
      return firstLoc?`<b>Set · ${e(firstLoc)}</b>${locAddr(firstLoc)?'<br>'+e(locAddr(firstLoc)):''}`:'<b>Set</b>'};
    const byCall=(x,y)=>(x.call??9e9)-(y.call??9e9)||String(x.name||'').localeCompare(String(y.name||''));
    const groups=[];const on=M.crew.filter(y=>!y.off);
    const CO=crewOrder(on,L);const order=CO.seq;const by={};on.forEach(y=>{const dp=CO.of[y.id]||'CREW';(by[dp]=by[dp]||[]).push(y)});
    order.concat(Object.keys(by).filter(k=>!order.includes(k))).filter(dp=>by[dp]).forEach(dp=>groups.push({hd:CO.name(dp),rows:by[dp].sort(byCall).map(y=>({name:y.name,role:y.titles.join(' / '),call:y.call,rep:y.rep,at:y.at,note:y.wrapE!=null?'Early wrap '+clk(y.wrapE):''}))}));
    if(M.cast.length)groups.push({hd:'CAST',rows:M.cast.filter((y,i,L)=>L.findIndex(z=>z.id===y.id)===i).sort(byCall).map(y=>({name:y.name||castName(y.ch),role:M.cast.filter(z=>z.id===y.id).map(z=>`${z.ck?z.ck+' · ':''}${z.ch||''}`).join(', '),call:y.call,rep:y.rep,at:y.at,note:[y.hmu!=null?'Wdrb / HMU '+clk(y.hmu):'',y.onset!=null?'On set '+clk(y.onset):'',y.minor?'Minor':''].filter(Boolean).join(' · ')}))});
    if(M.dps.length)groups.push({hd:'FEATURED EXTRAS',rows:M.dps.slice().sort(byCall).map(y=>({name:y.name||castName(y.role),role:y.role||'',call:y.call,rep:y.rep,at:y.at,note:y.onset!=null?'On set '+clk(y.onset):''}))});
    if(M.bg.length)groups.push({hd:'BACKGROUND',rows:M.bg.map(y=>({name:`${y.qty?e(y.qty)+' × ':''}${y.desc||'Background'}`,role:y.scs?'Sc '+y.scs:'',call:y.call,rep:y.rep,at:y.at,note:y.rem||'',raw:1}))});
    const n=groups.reduce((t,g)=>t+(g.hd==='BACKGROUND'?g.rows.reduce((u,r,i)=>u+(+M.bg[i].qty||1),0):g.rows.length),0);
    const hasNote=groups.some(g=>g.rows.some(r=>r.note));
    const rows=groups.map(g=>`<tr class="cx-dh"><td colspan="${hasNote?5:4}">${e(g.hd)}  ·  ${g.rows.length}</td></tr>`+g.rows.map(r=>`<tr><td><b>${r.raw?r.name:e(r.name||'TBD')}</b></td><td>${e(r.role)}</td><td style="white-space:nowrap!important"><b>${clk(r.call)}</b></td><td>${where(r.rep,r.at)}</td>${hasNote?`<td>${e(r.note)}</td>`:''}</tr>`).join('')).join('');
    const W=hasNote?[22,19,9,30,20]:[26,24,10,40];
    const h=`${c.rev?`<div class="cx-rev">REVISED · Rev ${c.rev}</div>`:''}<div class="cx-head" style="grid-template-columns:1fr 1.4fr 1fr"><div class="cx-hl">${[L.company,L.program].filter(x=>String(x||'').trim()).map(e).join(' | ')||''}</div>
      <div class="cx-hc"><div class="cx-bar" style="background:${th}">TODAY'S CALLS</div><div class="cx-ttl" style="background:${lt};color:${th}">${e(PROD.title||'Untitled')}</div><div class="cx-k">CREW CALL</div><div class="cx-big">${clk(M.crewCall)}</div><div class="cx-sub" style="color:${th}">${n} working  ·  Shooting call ${clk(M.first?M.first.start:null)}</div></div>
      <div class="cx-hr"><div class="cx-date">${tbd(M.date)}</div><div class="cx-dn" style="color:${th}">Day ${M.d} of ${days().length}</div>${M.meetOp?`Crew Meet: ${e(M.meetOp.name||'')}`:''}${firstLoc?`<br>Set: ${e(firstLoc)}`:''}</div></div>
      <div class="cx-sec"><div class="cx-st" style="background:${th}">EVERYONE WORKING TODAY<span>Sorted by department, then call</span></div><table class="cx-t fx"><colgroup>${W.map(w=>`<col style="width:${w}%">`).join('')}</colgroup><thead><tr style="background:${lt}"><th>Name</th><th>Role</th><th>Call</th><th>Report to</th>${hasNote?'<th>Notes</th>':''}</tr></thead><tbody>${rows||`<tr><td colspan="4">No one is working this day yet.</td></tr>`}</tbody></table></div>`;
    return `<section class="prpage portrait"><div class="cx" style="--th:${th};--lt:${lt};--hi:${L.hi||'#fff1a8'};--md:${md}">${h}</div></section>`}
  async function callsPages(d,o){o=o||{};addCss();const M=GC().model(d);if(!M)return [];const L=lay();
    const ps=await GrovePrint.build(callsHTML(M,L),{prep:`${e(PROD.title||'')}  ·  Today's Calls  ·  Day ${M.d} of ${days().length}${M.date?'  ·  '+e(M.date):''}`,noMark:true,bw:!!wmCfgB().bw});
    if(L.wm==='can'||L.wm==='name')ps.forEach(p=>{const f=p.querySelector('.pgf>span');if(f)f.innerHTML=L.wm==='can'?'<img class="cx-wm can" src="wm_closed_r14.png" alt="">':'<span class="cx-wm nm">Clementine Films</span>'});
    if(o.even&&ps.length%2){const b=ps[ps.length-1].cloneNode(false);b.innerHTML='';ps.push(b)}return ps}
  function moveSrc(d){addCss();const M=GC().model(d);if(!M)return null;const L=lay();const th=L.theme||'#bd5103',lt=tint(th,0.86),md=tint(th,0.68);const body=movement(M,L,th,lt,true,true);if(!body)return null;
    const hd=`<div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid ${th};padding-bottom:6px;margin-bottom:10px"><h1 style="font:600 26px 'EB Garamond',serif;margin:0">${e(PROD.title||'')}</h1><div style="font:700 11.5px Lato,sans-serif;text-align:right">Day ${M.d} of ${days().length}${M.date?'<br>'+e(M.date):''}<br>Crew Call ${clk(M.crewCall)}</div></div>`;
    return {h:`<section class="prpage portrait"><style>.mvp .mv table{table-layout:auto!important;width:100%!important}.mvp .mv td,.mvp .mv th{white-space:normal!important;overflow-wrap:anywhere}.mvp .mv td:first-child,.mvp .mv td:nth-child(2),.mvp .mv td:nth-child(3){white-space:nowrap!important}</style><div class="cx mvp" style="--th:${th};--lt:${lt};--hi:${L.hi||'#fff1a8'};--md:${md}">${hd}${body}</div></section>`,sel:[['mv','Movement Plan']],opt:{bw:!!wmCfgB().bw,prep:`${e(PROD.title||'')}  ·  Movement Plan  ·  Day ${M.d}`},file:groveFile('Movement Plan',[d])}}
  async function calls(d){const ps=await callsPages(d);if(ps.length)printPages(ps,fname(d,"Today's Calls"))}
  function callsPreview(d){addCss();const m=modal(`<h2 style="margin:0 0 4px">Today's Calls · Day ${d}</h2><div class="sl-btns" style="margin:8px 0 10px"><button class="btn or" onclick="GroveSheets.calls(${d})">Print or save as PDF</button><button class="btn" onclick="closeModal()">Close</button></div><div class="shp-pages prpages" id="shpP">Laying out the pages…</div>`);
    m.parentNode.classList.add('shp-m');callsPages(d).then(ps=>{const el=document.getElementById('shpP');if(!el)return;el.innerHTML='';ps.forEach(p=>{const w=document.createElement('div');w.className='pgw';w.style.width='calc(8.5in * var(--z))';w.style.height='calc(11in * var(--z))';w.appendChild(p);el.appendChild(w)});const pm=document.getElementById('prMeasure');if(pm)pm.innerHTML=''})}
  function locBits(M,n){const b=(LOCS||{})[n]||{},o=((M.c.locO||{})[n])||{};const old=o.trains==null&&M.c.trains&&M.locs[0]&&M.locs[0].n===n?M.c.trains:null;return {bath:o.bath!=null?o.bath:(b.bath||''),hosp:o.hosp!=null?o.hosp:(b.hosp||''),trains:o.trains!=null?o.trains:old!=null?old:(b.trains||'')}}
  function travelTxt(M,id){try{return GT()&&GT().line?GT().line(M.d,id):''}catch(x){return ''}}
  const DMAP=[[/prop/i,'PROPS'],[/wardrobe|costume/i,'WARDROBE'],[/makeup|hair/i,'HAIR & MAKEUP'],[/set dress|art|greens/i,'ART DEPARTMENT'],[/camera/i,'CAMERA'],[/sound|music/i,'SOUND'],[/grip/i,'GRIP'],[/electric|light/i,'ELECTRIC'],[/vehicle|transport/i,'TRANSPORTATION'],[/stunt/i,'STUNTS'],[/effect|sfx/i,'SPECIAL EFFECTS']];
  function deptMatch(cat,dept){const D=String(dept||'').toUpperCase();if(String(cat).toUpperCase()===D)return true;return DMAP.some(([re,d])=>re.test(cat)&&d===D)}
  // seen live Dec 20: an element typed in the breakdown and the same one in the element list printed twice: one line per category + name
  const K=(cat,nm)=>String(cat||'').trim().toLowerCase()+'|'+String(nm||'').trim().toLowerCase();
  function elements(M){const out={};const skip=/^(cast|background|featured extras?|extras|production notes|permit \/ insurance|light \/ weather)$/i;
    for(const r of M.scenes){const s=S[r.sc]||{};
      for(const [cat,v] of Object.entries(s.d||{})){if(skip.test(cat))continue;String(v||'').split(/\s*[,;·\n]\s*/).map(t=>t.trim()).filter(Boolean).forEach(nm=>{const id=K(cat,nm);const o=out[id]||(out[id]={cat,name:nm,scs:[],qty:'',notes:'',for:'',at:r.start});o.at=Math.min(o.at,r.start);if(!o.scs.includes(r.lab))o.scs.push(r.lab)})}for(const eid of s.els||[]){const x=(typeof EL==='object'&&EL||{})[eid];if(!x||skip.test(x.cat||''))continue;const id=K(x.cat||'',x.name||'');const o=out[id]||(out[id]={cat:x.cat||'',name:x.name||'',scs:[],qty:x.qty||'',notes:x.notes||'',for:'',at:r.start});if(!o.qty&&x.qty)o.qty=x.qty;if(!o.notes&&x.notes)o.notes=x.notes;o.at=Math.min(o.at,r.start);if(!o.scs.includes(r.lab))o.scs.push(r.lab)}}
    try{if(window.GrovePlace)GrovePlace.elements(M).forEach(o=>{out['pl|'+o.k]=o})}catch(x){}
    return Object.values(out)}

  // Movement plan (Master back): one lane per vehicle, stops left to right with times; then everyone getting there their own way
  // Movement plan: getting in drawn as one lane per vehicle; going home as a compact table (Master and drivers only)
  function movement(M,L,th,lt,inn,home){if(!GT()||!GT().facts)return '';let F,R;try{F=GT().facts(M.d);R=GT().compute(F)}catch(x){return ''}
    const vs=(F.plan.veh||[]);const own=F.people.filter(o=>['set','meetown'].includes((R.P[o.id]||{}).way));if(!vs.length&&!own.length)return '';
    const first=n=>String(n||'').split(' ')[0];const both=inn&&home;
    // the producer's copy carries the home addresses; anyone else's says whose home it is
    const at=(s,V)=>GT().placeText(s,{prod:1});const setR=(i,out)=>{const q=F.runs[i];return 'Set'+(F.visits.length>1&&q?' '+(out?q.nums[q.nums.length-1]:q.nums[0]):'')};
    // CT21: a rideshare has no driver of ours: it says who rides
    const riders=V=>V.aboard.map(o=>o.name).join(', ');
    let h='';
    if(inn){if(both)h+=`<div class="mv-sh">GETTING IN</div>`;
      vs.forEach((v,i)=>{const V=R.V[v.id];if(!V)return;const col=v.color||VCOL[i%VCOL.length];const times=V.ar&&V.ar[0]!=null?V.ar.slice():[];if(!times.length&&V.dep!=null){let t=V.dep;times.push(t);V.segs.forEach(m=>{t+=m||0;times.push(t)})}
      const stops=V.stops.map((s,j)=>{const who=s.kind==='set'?'':(s.who||[]).map(o=>first(o.name)).join(', ');
        // the place's own name is the label; a kind label only where it adds something
        const lab=s.kind==='set'?setR(V.di,0):s.kind==='pick'?'Pick up':s.kind==='meet'?'':'Start';
        return `<div class="mv-st"><div class="mv-dot" style="border-color:${col}${s.kind==='set'||j===0?';background:'+col:''}"></div><div class="mv-t">${clk(times[j])}</div>${lab?`<div class="mv-l">${lab}</div>`:''}<div class="mv-a">${e(at(s,V)||'TBD')}</div>${who?`<div class="mv-w">${e(who)}</div>`:''}</div>${j<V.stops.length-1?`<div class="mv-leg" style="background:${col}"><span>${V.segs[j]!=null?V.segs[j]+' min':'? min'}</span></div>`:''}`}).join('');
      h+=`<div class="mv-v"><div class="mv-h" style="border-left:6px solid ${col}"><b>${e(v.name||'Vehicle')}</b>  ·  ${v.kind==='Rideshare'?e(riders(V)||'No rider yet'):(V.drv?'Driver '+e(V.drv.name):'Driver TBD')+`  ·  ${V.aboard.length}${v.seats?' / '+v.seats:''} seats`}${V.arr!=null?`  ·  Arrives ${clk(V.arr)}`:''}</div><div class="mv-row">${stops}</div></div>`});
      // everyone getting there their own way: one row per way, place and time, never a paragraph
      if(own.length){const G={};for(const o of own){const r=R.P[o.id];const meet=r.way==='meetown';const k=[r.reach??r.by,meet?'m':'s'+(o.ri||0),String(r.mode||''),meet?r.arrive:''].join('|');(G[k]=G[k]||{r,meet,ri:o.ri||0,ps:[]}).ps.push(o)}
        const rows=Object.values(G).sort((a,b)=>(a.r.reach??a.r.by??1e9)-(b.r.reach??b.r.by??1e9)||(a.meet?0:1)-(b.meet?0:1));const any2=rows.some(g=>g.meet&&g.r.arrive!=null);
        h+=`<table class="mv-own"><thead><tr><th>Be there by</th><th>Where</th><th>How</th>${any2?'<th>At set</th>':''}<th>Who</th></tr></thead><tbody>${rows.map(g=>`<tr><td class="n">${clk(g.r.reach??g.r.by)}</td><td class="k">${g.meet?'Crew Meet':F.runs.length>1?setR(g.ri,0):'Set'}</td><td class="k">${e(g.r.mode||'Own way')}</td>${any2?`<td class="k">${g.meet&&g.r.arrive!=null?clk(g.r.arrive):''}</td>`:''}<td><b>${g.ps.length}</b>  ·  ${g.ps.map(o=>e(o.name)).join(', ')}</td></tr>`).join('')}</tbody></table>`}}
    if(home){const rows=vs.map((v,i)=>{const V=R.V[v.id];if(!V||!V.home||!V.home.length||V.hDep==null)return '';const col=v.color||VCOL[i%VCOL.length];
        const stops=(V.hStops||[]).slice(1).map((s,j)=>{const t=(V.hTimes||[])[j+1];const who=s.kind==='drop'?s.who.map(o=>first(o.name)).join(', '):s.kind==='meet'?V.home.filter(o=>!(V.hStops||[]).some(x=>x.who&&x.who[0]===o)&&o!==V.drv).map(o=>first(o.name)).join(', '):'';
          return `<b>${clk(t)}</b> ${s.kind==='drop'?'Drop off ':''}${e(at(s,V)||'TBD')}${who?` (${e(who)})`:''}`}).join('<span class="sep">→</span>');
        return `<tr><td><span class="mv-sw" style="background:${col}"></span><b>${e(v.name||'Vehicle')}</b></td><td>${V.drv?e(V.drv.name):'TBD'}</td><td><b>${clk(V.hDep)}</b> ${F.visits.length>1?setR(V.hi,1)+' · ':''}${e((F.runs[V.hi]||{}).loc||F.lastSet||'')}</td><td>${stops||'TBD'}</td></tr>`}).join('');
      if(rows)h+=`<div class="mv-sh">GOING HOME</div><table class="cx-t mv-home"><thead><tr style="background:${lt}"><th style="width:15%">Vehicle</th><th style="width:15%">Driver</th><th style="width:20%">Leaves set</th><th>Stops</th></tr></thead><tbody>${rows}</tbody></table><div class="mv-own" style="margin-top:3px">Times can change on the day.</div>`}
    if(!h)return '';
    return `<div class="cx-sec"><div class="cx-st" style="background:${th}">${e(L.mvTitle||'Movement Plan').toUpperCase()}<span>${[[vs.filter(v=>v.kind!=='Rideshare').length,'vehicle'],[vs.filter(v=>v.kind==='Rideshare').length,'rideshare']].filter((x,i)=>x[0]||(!i&&!vs.length)).map(x=>`${x[0]} ${x[1]}${x[0]===1?'':'s'}`).join('  ·  ')}${F.meet?'  ·  Crew Meet: '+e(F.meet.name||''):''}</span></div><div class="mv">${h}</div></div>`}

  const css=`
  .cx{font:400 10px/1.35 Lato,sans-serif;color:#111}
  .cx b{font-weight:900}
  .cx-rev{display:inline-block;background:#111;color:#fff;font:900 9px Lato,sans-serif;letter-spacing:.06em;padding:2px 8px;margin-bottom:5px}
  .cx-head{display:grid;grid-template-columns:1fr 1.25fr 1fr;gap:12px;align-items:start}
  .cx-hl{font-size:9.5px;line-height:1.55}.cx-off{margin-top:6px;font-size:8.5px;line-height:1.45}
  .cx-hc{text-align:center}.cx-bar{color:#fff;font:600 13px 'EB Garamond',serif;letter-spacing:.06em;padding:3px}
  .cx-ttl{font:600 24px 'EB Garamond',serif;padding:2px 4px}
  .cx-k{font-size:9px;font-weight:900;margin-top:5px}.cx-big{font:600 32px/1.05 'EB Garamond',serif}
  .cx-sub{font-size:10px;font-weight:900}.cx-ln{font-size:10px;margin-top:2px}
  .cx-hr{text-align:right;font-size:9.5px;line-height:1.6}.cx-date{font-size:12px;font-weight:900}.cx-dn{font:600 13px 'EB Garamond',serif}
  .cx-me{border:2px solid;padding:5px 8px;margin-top:8px;font-size:10px;line-height:1.5}.cx-mn{font:600 15px 'EB Garamond',serif}
  .cx-tv{margin-top:2px}
  .cx-strip{display:grid;margin-top:10px}.cx-strip>div+div{border-left:2px solid #fff}
  .cx-sb{background:#1a1a1a;color:#fff;display:flex;align-items:baseline;padding:3px 7px;font-weight:900;font-size:10.5px}.cx-sb span+span{margin-left:auto}
  .cx-su{padding:3px 7px;font-size:9.5px}
  .cx-sec{margin-top:8px}
  .cx-st{color:#fff;font:600 13px 'EB Garamond',serif;letter-spacing:.04em;padding:2px 7px;display:flex;align-items:baseline}
  .cx-st span{margin-left:auto;font:900 9.5px Lato,sans-serif;letter-spacing:0}
  .cx-t{border-collapse:collapse;width:100%;font-size:9.5px}.cx-t.fx{table-layout:fixed}
  .cx-t th{background:transparent!important;color:#111;font-size:9px;font-weight:900;padding:3px 5px;text-align:left;white-space:nowrap;border:0;position:static!important;box-shadow:none!important;letter-spacing:0;text-transform:none;vertical-align:bottom}
  .cx-t td{padding:3px 5px;border-bottom:1px solid #d8cfc0;border-top:0;border-left:0!important;border-right:0!important;vertical-align:top;overflow-wrap:break-word;white-space:normal!important;max-width:none!important;min-width:0!important}
  .cx-t.fx th{white-space:normal}.cx-t.fx td{vertical-align:middle}
  .cx-syn{display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}
  .cx-ban td{font-weight:400}.cx-ban.blk td{border-bottom-color:#1a1a1a}.cx-ban.blk .cx-tag{border-color:#fff}.cx-tag{font-weight:900;border:1px solid #111;padding:0 4px;font-size:8.5px}
  .cx-let{font-size:7.5px;font-weight:700}.cx-memo{text-align:center}.cx-memo img{max-width:100%;max-height:9.6in;object-fit:contain}
  .cx-hi td{background:var(--hi)!important;font-weight:900}
  .cx-stat{display:inline-block;min-width:26px;padding:0 4px;text-align:center;font-weight:900;-webkit-print-color-adjust:exact;print-color-adjust:exact}.cx-stat.sw{background:#d3ead8;color:#14532d}.cx-stat.w{background:#ffe38a;color:#111}.cx-stat.wf{background:#f3d6d8;color:#7a1f26}.cx-stat.swf{background:#1a1a1a;color:#fff}.cx-stat.h{background:#d4d4d4;color:#111}
  .cx-who{font:600 15px 'EB Garamond',serif;margin-top:2px}
  .cx-rem{font-size:9.5px;line-height:1.55;padding:2px}
  .cx-p{font-size:9.5px;padding:3px 2px}
  .cx-cols{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}
  .cx-dh td{font-weight:900;font-size:8.5px;letter-spacing:.06em;background:var(--md);color:#111;border-bottom:0;padding:2px 5px}
  .cx-el td.it{line-height:1.4}.cx-el .sep{color:var(--th);font-weight:900;padding:0 3px}
  .cx-backhd{font:900 9px Lato,sans-serif;letter-spacing:.06em;text-transform:uppercase;margin-bottom:2px}
  .mv{border:1px solid #d8cfc0;border-top:0;padding:6px 8px}
  .mv-v+.mv-v{margin-top:8px}.mv-h{padding:1px 0 3px 7px;font-size:10px}
  .mv-row{display:flex;align-items:flex-start;padding:4px 0 0 2px}
  .mv-st{flex:0 0 auto;width:108px;position:relative;padding-top:15px}
  .mv-dot{position:absolute;top:0;left:0;width:10px;height:10px;border-radius:50%;border:3px solid;background:#fff;box-sizing:border-box}
  .mv-t{font-weight:900}.mv-l{font-size:8px;font-weight:900;letter-spacing:.05em;text-transform:uppercase}.mv-a{font-size:9px}.mv-w{font-size:9px;font-weight:700}
  .mv-leg{flex:1 1 auto;height:4px;margin:3px -96px 0 -94px;position:relative;min-width:30px}
  .mv-leg span{position:absolute;left:50%;top:-12px;transform:translateX(-50%);font-size:8px;font-weight:900;white-space:nowrap;background:#fff;padding:0 2px}
  .cx-t td.cx-nw{white-space:nowrap!important}
  .mv-own{margin-top:8px;width:100%;border-collapse:collapse;font-size:9.5px;line-height:1.35}.mv-own th{text-align:left;font-size:8px;letter-spacing:.6px;text-transform:uppercase;padding:2px 6px;border-bottom:1.5px solid #111}.mv-own td{padding:3px 6px;border-bottom:1px solid #d8cfc0;vertical-align:top}.mv-own td.n{white-space:nowrap;font-weight:900}.mv-own td.k{white-space:nowrap}
  .cx[data-c="1"] .mv{padding:4px 8px}.cx[data-c="1"] .mv-v+.mv-v{margin-top:4px}.cx[data-c="1"] .mv-st{padding-top:12px}.cx[data-c="1"] .mv-a,.cx[data-c="1"] .mv-w{font-size:8.5px}.cx[data-c="1"] .mv-own{margin-top:4px}.cx[data-c="1"] .cx-t td{padding:2px 5px}
  .mv-sh{background:var(--md);font:900 8.5px Lato,sans-serif;letter-spacing:.06em;padding:2px 5px;margin:6px -8px 6px}.mv>.mv-sh:first-child{margin-top:-6px}
  .mv-home .sep{color:var(--th);font-weight:900;padding:0 4px}.mv-sw{display:inline-block;width:9px;height:9px;margin-right:5px;vertical-align:-1px}
  .cx-wm.can{height:.36in;width:auto;display:block}.cx-wm.nm{font:italic 600 13px 'EB Garamond',serif;color:#bd5103;letter-spacing:0;white-space:nowrap}
  .cx-row{display:flex;gap:10px;align-items:stretch}.cx-row>.cx-cell{flex:none}
  .cx-cell{display:flex;flex-direction:column}.cx-cell>.cx-sec{flex:1 1 auto}
  .cx-cell.sz>.cx-sec{display:flex;flex-direction:column}.cx-cell.sz>.cx-sec>.cx-t,.cx-cell.sz>.cx-sec>.cx-cols{flex:1 1 auto}.cx-cell.sz>.cx-sec>.cx-cols>.cx-t{height:100%}
  .cx-cell.sz>.cx-sec>.cx-rem,.cx-cell.sz>.cx-sec>.cx-p,.cx-cell.sz>.cx-sec>.mv{flex:1 1 auto}
  .cx-img{text-align:center;padding:4px 0}.cx-img img{max-width:100%;height:auto;object-fit:contain;display:inline-block}.cx-cap{font-size:9px;margin-top:2px;text-align:left}
  .cx-imgph{border:2px dashed #bd5103;color:#111;font:900 11px Lato,sans-serif;text-align:center;padding:22px 8px;cursor:pointer}
  /* Sheet Layout: editing on the sheet */
  .sl-ed .cx-cell{position:relative}.sl-ed .cx-cell>.cx-sec>.cx-st{cursor:grab}.sl-ed .cx-cell:hover{outline:1.5px dashed #bd5103;outline-offset:2px}
  .sl-ed .cx-cell.on{outline:2.5px solid #bd5103;outline-offset:2px}
  .sl-ed .rz{position:absolute;z-index:3;background:#bd5103;opacity:0;border:2px solid #fff;box-sizing:border-box}.sl-ed .cx-cell:hover>.rz,.sl-ed .cx-cell.on>.rz{opacity:1}
  .sl-ed .rz-r{right:0;top:50%;width:10px;height:34px;margin-top:-17px;cursor:ew-resize}.sl-ed .rz-b{bottom:0;left:50%;width:34px;height:10px;margin-left:-17px;cursor:ns-resize}
  .sl-ed .cx-sb[data-sb],.sl-ed .cx-st{user-select:none}
  .sl-grid .cx{background-image:repeating-linear-gradient(to right,rgba(189,81,3,.16) 0 1px,transparent 1px calc((100% + 10px) / 6)),repeating-linear-gradient(to bottom,rgba(189,81,3,.10) 0 1px,transparent 1px .25in)}
  .sl-ghost{position:fixed;z-index:10000;pointer-events:none;background:#111;color:#fff;font:900 11px Lato,sans-serif;padding:4px 9px}
  .sl-drop{position:fixed;z-index:9999;pointer-events:none;background:#bd5103;display:none}
  .sl-tip{position:fixed;z-index:10000;pointer-events:none;background:#bd5103;color:#fff;font:900 11px Lato,sans-serif;padding:3px 8px}
  .sl-room{margin-top:8px;border:2px dashed #bd5103;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font:900 12px Lato,sans-serif;color:#111;box-sizing:border-box;min-height:.35in}
  .sl-room select{font:700 12px Lato,sans-serif;border:1.5px solid #111;padding:3px 6px;background:#fff;color:#111}
  .sl-tb{position:sticky;top:0;z-index:6;background:#fff;border:1.5px solid #111;padding:7px 10px;margin:0 0 12px;display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;font:700 12px Lato,sans-serif;color:#111}
  .sl-tb b{font-weight:900}.sl-tb button{font:700 12px Lato,sans-serif;border:1.5px solid #111;background:#fff;color:#111;padding:3px 9px;cursor:pointer}.sl-tb .sl-ck{display:inline-flex;gap:4px;align-items:center}.sl-tb .sl-ck input{accent-color:#bd5103;margin:0}
  .sl-tb .warn{color:#b3261e;font-weight:900;flex-basis:100%}
  .sl-pop{position:fixed;z-index:10001;background:#fff;border:1.5px solid #111;box-shadow:0 6px 18px rgba(0,0,0,.25);padding:10px 12px;width:280px;font:400 12px Lato,sans-serif;color:#111}
  .sl-pop input{width:100%;box-sizing:border-box;border:1.5px solid #c9c0b0;padding:5px 7px;font:400 13px Lato,sans-serif;margin:6px 0 8px}
  /* Sheet Layout page */
  .sl-wrap{display:flex;gap:22px;align-items:flex-start;padding:4px 0 30px}
  .sl-prev{flex:1 1 auto;min-width:0;background:#ece6db;padding:14px;--z:.82}
  .sl-side{flex:0 0 370px;display:flex;flex-direction:column;gap:12px}
  .sl-card{background:#fff;border:1px solid #ddd6c9;padding:12px 14px}
  .sl-cut{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 8px}.sl-cut button{border:1.5px solid #111;background:#fff;color:#111;font:700 11px Lato,sans-serif;padding:3px 8px;cursor:pointer}
  .sl-ed .cx-t th.gx-h{position:relative}.sl-ed .gx{width:13px;height:13px;line-height:11px;font-size:10px}
  .sl-card h3{font:900 11.5px Lato,sans-serif;letter-spacing:.04em;margin:0 0 8px;color:#111}
  .sl-cw{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}.sl-cc{display:flex;flex-direction:column;gap:6px;min-height:120px;padding-bottom:30px}
  .sl-cg{border:1.5px solid #111;background:#fff;padding:0 0 6px;font:11.5px Lato,sans-serif;color:#111}.sl-cg.ov{box-shadow:0 -3px 0 #bd5103}.sl-cgh{display:flex;align-items:center;gap:6px;background:#111;color:#fff;padding:5px 7px;cursor:grab}.sl-cgh i{font-style:normal;font-weight:900;letter-spacing:-2px}.sl-cgh b{font-weight:900;font-size:11px;letter-spacing:.04em}.sl-cp{margin-left:6px;margin-right:6px}
  .sl-card .sl-cg input.sl-cgn{flex:1;min-width:0;width:auto;height:auto;box-sizing:border-box;font:900 11px Lato,sans-serif!important;letter-spacing:.04em;border:0;background:#fff;color:#111;padding:2px 4px!important;margin:0;text-transform:uppercase}
  .sl-cp{margin-top:4px;padding:3px 5px;background:#f6ece3;cursor:grab;font-weight:700;line-height:1.3}.sl-cp span{font-weight:400}
  .sl-card label{display:block;font:900 10.5px Lato,sans-serif;letter-spacing:.04em;margin:8px 0 3px;color:#111}
  .sl-card input:not([type]),.sl-card input[type=text],.sl-card textarea,.sl-card select{width:100%;box-sizing:border-box;border:1.5px solid #c9c0b0;padding:5px 7px;font:400 12.5px Lato,sans-serif;color:#111;background:#fff}
  .sl-tabs{display:flex;border-bottom:2px solid #111;margin:2px 0 0}.sl-tabs button{flex:1;font:900 12px Lato,sans-serif;padding:8px 6px;border:0;background:none;color:#111;cursor:pointer;white-space:nowrap}.sl-tabs button.on{background:#111;color:#fff}
  .sl-seg{display:inline-flex;border:1.5px solid #111}.sl-seg button{font:700 12px Lato,sans-serif;padding:5px 11px;border:0;background:#fff;color:#111;cursor:pointer}.sl-seg button+button{border-left:1.5px solid #111}.sl-seg button.on{background:#111;color:#fff}
  .sl-sw{width:28px;height:28px;border:2px solid #fff;outline:1.5px solid #111;cursor:pointer;padding:0}.sl-sw.on{outline:3px solid #111}
  .sl-t{width:100%;border-collapse:collapse;font-size:12px}.sl-t td{padding:4px 3px;border-top:1px solid #eee5d6;vertical-align:middle}
  .sl-t input,.sl-t select{padding:3px 5px!important;font-size:12px!important}
  .sl-card label.sl-ck{display:inline-flex;align-items:center;gap:4px;font:700 11.5px Lato,sans-serif;margin:0 10px 0 0;letter-spacing:0;cursor:pointer;color:#111}
  .sl-b{border-top:1px solid #eee5d6;padding:8px 0}.sl-b:first-child{border-top:0;padding-top:0}.sl-r{display:flex;gap:6px;align-items:center;margin-bottom:5px}.sl-r>*{flex:1 1 0;min-width:0}.sl-r>.sl-x{flex:0 0 24px}
  .sl-ck input{margin:0;accent-color:#bd5103}
  .sl-x{border:1.5px solid #111;background:#fff;color:#111;font:900 11px Lato,sans-serif;width:24px;height:24px;cursor:pointer}
  .sl-mv{border:0;background:none;color:#111;font:900 12px Lato,sans-serif;cursor:pointer;padding:0 3px}
  .sl-c3{display:inline-block;width:44px;text-align:center}.sl-c3.h{font:900 10px Lato,sans-serif}.sl-c3 input{accent-color:#bd5103}
  .sl-a{color:#bd5103;font-weight:900;cursor:pointer}
  .sl-h{font:900 10.5px Lato,sans-serif;letter-spacing:.05em;margin:10px 0 2px;color:#111}
  .sl-note{font-size:12px;font-weight:700;color:#111;margin-top:6px}
  .sl-pv{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.sl-pv>div{flex:1 1 140px}
  .sl-btns{display:flex;gap:8px;flex-wrap:wrap}
  .shp-m .mbox{max-width:980px!important;width:94vw}
  .shp-pages{background:#ece6db;padding:14px;max-height:72vh;overflow:auto;--z:.86}`;
  function addCss(){if(document.getElementById('shCss'))return;const s=document.createElement('style');s.id='shCss';s.textContent=css;document.head.appendChild(s)}

  // ---------- building and printing
  const sheetName=rc=>rc.sheet==='Master'?'Master':`${String(rc.name||'').replace(/[^\p{L}\p{N} ._-]/gu,'')}`;
  function footer(M,rc){return `${e(PROD.title||'')}  ·  Call Sheet  ·  ${rc.sheet==='Master'?'Master':e(rc.name||'')+(rc.sheet==='Cast'&&rc.x&&(rc.x.ch||rc.x.role)?' · '+e(rc.x.ch||rc.x.role):rc.x&&rc.x.title?' · '+e(rc.x.title):'')}  ·  Day ${M.d} of ${days().length}${M.date?'  ·  '+e(M.date):''}`}
  /* CR53, her answer (Dec 27): a scene tagged Nudity / Simulated Sex says Closed Set, and the Closed Set Memo in the Production Book is the last page of
     that day's sheets. Not in the Book yet: printing or ticking Sent says so and goes ahead */
  const closed=sc=>{try{return GroveSpecial.closedSet(sc)}catch(x){return false}};
  const closedDay=M=>!!M&&M.scenes.some(r=>closed(r.sc));
  function noMemo(M){try{const h=H();if(!closedDay(M)||!h||!h.canSee('clear'))return '';const f=GrovePB.memo();if(f&&f.u)return '';return f&&f.link?`Day ${M.d}: the Closed Set Memo is a link, so send it with the sheet`:`Day ${M.d} has a closed set. Its memo isn’t in the Production Book yet`}catch(x){return ''}}
  async function memoPages(M){try{if(!closedDay(M))return [];await GrovePrint.filesHere();const f=GrovePB.memo();if(!f||!f.u)return [];const P=await GroveForms.pics(f.u);
      return await GrovePrint.build(P.map(p=>`<section class="prpage ${p.w>p.h?'landscape':'portrait'}"><div class="cx-memo"><img src="${p.src}" alt="Closed Set Memo"></div></section>`).join(''),{noMark:true,prep:`Day ${M.d} · Closed Set Memo`})}catch(x){console.error(x);return []}}
  async function pagesFor(d,ids,o){o=o||{};MC=null;addCss();const M=GC().model(d);if(!M)return [];const L=o.L||lay();
    try{if(window.GroveTMap){const r=GroveTMap.printHTML(d,{});if(r)await GroveTMap.prefetch(r.urls,4000)}}catch(x){}
    const R=GC().recipients(M);let list=ids==='all'?R:R.filter(r=>ids.includes(r.id));
    if(!list.length&&ids.includes('_master'))list=[masterRc(M)];
    const mp=o.ed?[]:await memoPages(M);const out=[];for(const rc of list){if(list.length>1)GrovePrint.step(list.indexOf(rc),list.length);let ps=await GrovePrint.build(sheetHTML(M,rc,L,o),{prep:footer(M,rc),noMark:true,bw:!!wmCfgB().bw});
      if(ps.length>2){const p2=await GrovePrint.build(sheetHTML(M,rc,Object.assign({},L,{compact:true}),o),{prep:footer(M,rc),noMark:true,bw:!!wmCfgB().bw});if(p2.length<ps.length)ps=p2}
      // the map never runs off the back: when it doesn't fit there, it gets its own sheet
      const over=P=>P.some(p=>{const c=p.querySelector('.pgc');return c&&c._lim&&c.scrollHeight>c._lim+3});
      if(over(ps)&&ps.some(p=>p.querySelector('.tmx'))){const o2=Object.assign({},o,{mapX:true});ps=await GrovePrint.build(sheetHTML(M,rc,L,o2),{prep:footer(M,rc),noMark:true,bw:!!wmCfgB().bw});
        if(ps.length>3){const p2=await GrovePrint.build(sheetHTML(M,rc,Object.assign({},L,{compact:true}),o2),{prep:footer(M,rc),noMark:true,bw:!!wmCfgB().bw});if(p2.length<ps.length)ps=p2}}
      if(L.wm==='can'||L.wm==='name')ps.forEach(p=>{const f=p.querySelector('.pgf>span');if(!f)return;f.innerHTML=L.wm==='can'?'<img class="cx-wm can" src="wm_closed_r14.png" alt="">':'<span class="cx-wm nm">Clementine Films</span>'});
      if(mp.length)ps=ps.concat(mp.map(p=>p.cloneNode(true)));
      if(o.even&&ps.length%2){const b=ps[ps.length-1].cloneNode(false);b.innerHTML='';out.push(...ps,b)}else out.push(...ps)}
    if(list.length>1)GrovePrint.step();MC=null;return out}
  // a Master even when no producer / director / 1st AD is on the day yet
  function masterRc(M){const x=M.crew.find(y=>!y.off)||{id:'_master',name:'',title:'',titles:[],depts:[],call:M.crewCall,rep:M.meetOp?'meet':'set',release:M.release};return {id:'_master',name:'Master',sub:'',sheet:'Master',x}}
  // a section made taller than its table: the extra height is shared evenly by the rows (text stays the same size)
  function even(root){root.querySelectorAll('.cx-cell.sz').forEach(cl=>{const ts=[...cl.querySelectorAll(':scope>.cx-sec>.cx-t,:scope>.cx-sec>.cx-cols>.cx-t')];if(!ts.length)return;
    const rs=ts.map(t=>[...t.querySelectorAll('tbody>tr')]);rs.flat().forEach(r=>r.style.height='');const F=ts.map(t=>t.offsetHeight);
    const box=ts.map(t=>t.parentElement.classList.contains('cx-cols')?t.parentElement:t);box.forEach(x=>x.style.flex='none');ts.forEach(t=>t.style.height='auto');
    const N=rs.map(r=>r.map(x=>x.offsetHeight));const T=ts.map(t=>t.offsetHeight);ts.forEach(t=>t.style.height='');box.forEach(x=>x.style.flex='');
    ts.forEach((t,i)=>{const extra=F[i]-T[i];if(extra<2||!rs[i].length)return;const add=extra/rs[i].length;rs[i].forEach((r,j)=>r.style.height=(N[i][j]+add)+'px')})})}
  function printPages(pages,file){return GrovePrint.send(pages,file,'port',even)}
  const fname=(d,label)=>groveFile(label,[d],'');
  function print(d,ids,label){return GrovePrint.job(()=>print0(d,ids,label))}
  async function print0(d,ids,label){const ps=await pagesFor(d,ids,{even:ids==='all'||ids.length>1});if(!ps.length)return;{const t=noMemo(GC().model(d));if(t)toast(t,5000)}
    if(ids==='all'){const cp=await callsPages(d,{even:true});ps.unshift(...cp)}await printPages(ps,fname(d,label))}
  async function fill(el,d,ids,o){const my=(fill.n=(fill.n||0)+1);const ps=await pagesFor(d,ids,o);if(my!==fill.n)return;el.innerHTML='';
    if(!ps.length){el.innerHTML='<div class="cs-empty">No one is working this day yet, so there is no sheet to show.</div>';return}
    ps.forEach(p=>{const w=document.createElement('div');w.className='pgw';w.style.width='calc(8.5in * var(--z))';w.style.height='calc(11in * var(--z))';w.appendChild(p);el.appendChild(w)});
    even(el);const pm=document.getElementById('prMeasure');if(pm)pm.innerHTML='';if(o&&o.ed)decorate(el)}

  // Days page: preview one person's sheet in a modal
  function preview(d,id){addCss();const M=GC().model(d);const R=GC().recipients(M);const rc=R.find(r=>r.id===id)||(id==='_master'?masterRc(M):null);if(!rc)return;
    const m=modal(`<h2 style="margin:0 0 4px">${e(rc.sheet==='Master'?'Master':rc.name)} · ${e(rc.sheet)} sheet · Day ${d}</h2><div class="sl-btns" style="margin:8px 0 10px"><button class="btn or" onclick="GroveSheets.print(${d},${a([id])},${a('Call Sheet_'+sheetName(rc))})">Print or save as PDF</button><button class="btn" onclick="closeModal();GroveSheets.layout(${a(rc.sheet)},${a(id)},${d})">Change the layout</button><button class="btn" onclick="closeModal()">Close</button></div><div class="shp-pages prpages" id="shpP">Laying out the pages…</div>`);
    m.parentNode.classList.add('shp-m');fill(document.getElementById('shpP'),d,[id])}

  // ---------- Sheet Layout page
  let pv={t:'Master',d:null,id:null},slTab='Sections';
  function pvRc(M){const R=GC().recipients(M);const of=R.filter(r=>r.sheet===pv.t);let rc=of.find(r=>r.id===pv.id)||of[0];if(!rc&&pv.t==='Master')rc=masterRc(M);return {rc,of}}
  function sideHTML(L,M){const ed=canEdit(),dis=ed?'':'disabled';const ks=days();const cutL=window.GroveCut?GroveCut.list(L.cut):[];
    const {rc,of}=M?pvRc(M):{rc:null,of:[]};
    let h=`<div class="sl-card"><h3>PREVIEWING</h3><div class="sl-seg">${['Master','Cast','Crew'].map(k=>`<button class="${pv.t===k?'on':''}" onclick="GroveSheets.pv('t',${a(k)})">${k}</button>`).join('')}</div>
      <div class="sl-pv"><div><label>DAY</label><select onchange="GroveSheets.pv('d',+this.value)">${ks.map(k=>`<option value="${k}" ${k===pv.d?'selected':''}>Day ${k}${DAYS[k]&&DAYS[k].date?' · '+e(DAYS[k].date):''}</option>`).join('')}</select></div>
      ${pv.t!=='Master'?`<div><label>PERSON</label><select onchange="GroveSheets.pv('id',this.value)">${of.map(r=>`<option value="${e(r.id)}" ${rc&&r.id===rc.id?'selected':''}>${e(r.name||'Unnamed')}</option>`).join('')||'<option>No one today</option>'}</select></div>`:''}</div>
      <div class="sl-btns" style="margin-top:10px">${GrovePrint.bwToggle()}<button class="btn or" onclick="GroveSheets.printPv()">Print this sheet</button><button class="btn" onclick="GroveSheets.print(${pv.d},'all','Call Sheets_All')">Print all sheets for Day ${pv.d}</button></div></div>`;
    h+=`<div class="sl-card"><h3>THEME COLOR</h3><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${THEMES.map(([n,c])=>`<button class="sl-sw ${String(L.theme).toLowerCase()===c?'on':''}" ${dis} style="background:${c}" title="${n}" aria-label="${n}" onclick="GroveSheets.set('theme',${a(c)})"></button>`).join('')}<input type="text" ${dis} style="width:96px" value="${e(String(L.theme).toUpperCase())}" aria-label="Theme color hex" onchange="GroveSheets.hex(this.value)"></div>
      <div class="sl-note" style="display:flex;gap:8px;align-items:center"><span style="width:40px;height:16px;background:${e(L.theme)}"></span>Bars and titles<span style="width:40px;height:16px;background:${tint(L.theme,0.86)};border:1px solid #d8cfc0;margin-left:6px"></span>Light blocks</div>
      <label>HIGHLIGHT · A PERSON'S OWN ROWS</label><div style="display:flex;gap:8px;align-items:center">${['#fff1a8','#d9ecd0','#d6e6f5','#f3d9e6'].map(c=>`<button class="sl-sw ${String(L.hi||'').toLowerCase()===c?'on':''}" ${dis} style="background:${c}" aria-label="Highlight ${c}" onclick="GroveSheets.set('hi',${a(c)})"></button>`).join('')}<input type="text" ${dis} style="width:96px" value="${e(String(L.hi||'').toUpperCase())}" aria-label="Highlight hex" onchange="GroveSheets.hiHex(this.value)"></div></div>`;
    h+=`<div class="sl-card"><h3>WATERMARK</h3><div class="sl-seg">${[['none','None'],['can','Closed can'],['name','Clementine Films']].map(([k,l])=>`<button class="${(L.wm||'none')===k?'on':''}" ${dis} onclick="GroveSheets.set('wm','${k}')">${l}</button>`).join('')}</div></div>`;
    {const ents=[],seen=new Set();(GP()?GP().crewRoles():[]).forEach(x=>{const key=x.p.id+'|'+x.i;if(seen.has(key))return;seen.add(key);ents.push({key,title:x.r.title||'',dept:x.r.dept||'OTHER',name:GP().creditName(x.p)||'Unnamed'})});
      const CC=crewCols(L,ents);const blk=(g,sd)=>`<div class="sl-cg" ondragover="event.preventDefault();this.classList.add('ov')" ondragleave="this.classList.remove('ov')" ondrop="event.stopPropagation();GroveSheets.cwDrop(event,'${sd}',${a(g)})">
          <div class="sl-cgh" ${ed?`draggable="true" ondragstart="GroveSheets.cwDrag(event,'g',${a(g)})"`:''}><i aria-hidden="true">⋮⋮</i>${g===STAFF?`<input type="text" class="sl-cgn" ${dis} value="${e(cgName(L,g))}" aria-label="Group name" onchange="GroveSheets.cwName(this.value)">`:`<b>${e(g)}</b>`}</div>
          ${(CC.by[g]||[]).map(x=>`<div class="sl-cp" ${ed?`draggable="true" ondragstart="event.stopPropagation();GroveSheets.cwDrag(event,'p',${a(x.key)})"`:''}>${e(x.title||'—')} <span>${e(x.name)}</span></div>`).join('')}</div>`;
      const colH=(list,sd,lab)=>`<div class="sl-cc" ondragover="event.preventDefault()" ondrop="GroveSheets.cwDrop(event,'${sd}',null)"><div class="sl-h">${lab}</div>${list.filter(g=>CC.by[g]||g===STAFF).map(g=>blk(g,sd)).join('')}</div>`;
      h+=`<div class="sl-card"><h3>CREW</h3><div class="sl-cw">${colH(CC.left,'left','LEFT')}${colH(CC.right,'right','RIGHT')}</div>${ed&&L.cw?`<button class="sl-a" style="background:none;border:0;padding:0;margin-top:10px;cursor:pointer;font:inherit" onclick="GroveSheets.cwReset(this)">Reset</button>`:''}</div>`}
    h+=`<div class="sl-card"><h3>HEADER</h3><label>COMPANY LINE</label><input type="text" ${dis} value="${e(L.company)}" placeholder="e.g. Clementine Films" onchange="GroveSheets.set('company',this.value)">
      <label>PROGRAM LINE</label><input type="text" ${dis} value="${e(L.program)}" placeholder="e.g. NYU Tisch Grad Film" onchange="GroveSheets.set('program',this.value)">
      <label>PRODUCTION OFFICE / SAFETY CONTACTS</label><textarea ${dis} rows="5" placeholder="One per line, e.g. Campus Safety: 212.998.2222" onchange="GroveSheets.set('office',this.value)">${e(L.office)}</textarea>
      <label>STANDING NOTE (EVERY DAY)</label><textarea ${dis} rows="2" onchange="GroveSheets.set('standing',this.value)">${e(L.standing)}</textarea></div>`;
    const ck=(on,fn,lab)=>`<label class="sl-ck"><input type="checkbox" ${dis} ${on?'checked':''} onchange="${fn}">${lab}</label>`;
    h+=`<div class="sl-card"><h3>TIME STRIP</h3>${(L.strip||[]).map((b,i)=>`<div class="sl-b"><div class="sl-r"><input type="text" ${dis} value="${e(b.label)}" aria-label="Label" onchange="GroveSheets.blk(${i},'label',this.value)">${ed?`<button class="sl-x" title="Remove block" onclick="GroveSheets.blkDel(${i})">✕</button>`:''}</div>
      <div class="sl-r"><select ${dis} aria-label="Time" onchange="GroveSheets.blk(${i},'k',this.value)">${Object.entries(SRC).map(([k,l])=>`<option value="${k}" ${b.k===k?'selected':''}>Time: ${l}</option>`).join('')}</select><select ${dis} aria-label="Line under" onchange="GroveSheets.blk(${i},'under',this.value)">${Object.entries(UNDER).map(([k,l])=>`<option value="${k}" ${b.under===k?'selected':''}>Under: ${l}</option>`).join('')}</select></div>
      ${b.under==='typed'?`<div class="sl-r"><input type="text" ${dis} value="${e(b.typed||'')}" placeholder="Line under, e.g. Lunch at holding" aria-label="Line under" onchange="GroveSheets.blk(${i},'typed',this.value)"></div>`:''}
      <div>${['M','C','X'].map(k=>ck(!b.on||b.on[k],`GroveSheets.blkOn(${i},'${k}',this.checked)`,{M:'Master',C:'Cast',X:'Crew'}[k])).join('')}</div></div>`).join('')}
      ${ed?`<a class="sl-a" onclick="GroveSheets.blkAdd()">+ Block</a>`:''}</div>`;
    const row=(k,side,i,n)=>{const isT=!!(L.txt||{})[k],isI=!!(L.img||{})[k];const I=isI?L.img[k]:null;const dI=isI?((dayRec(pv.d).img||{})[k]||''):'';const on=((L.secs||{})[k]||{}).on;const fixed=k==='cast';const pinned=ABOVE.includes(k);
      return `<tr><td><b>${e(secTitle(L,k))}</b>${fixed?'<br><small>Always on the front</small>':''}${isT?`<textarea ${dis} rows="2" style="margin-top:3px" placeholder="What it says" onchange="GroveSheets.txt(${a(k)},'body',this.value)">${e(L.txt[k].body||'')}</textarea>`:''}${isI?`<div style="margin-top:4px;font-size:12px;line-height:1.7">Every day: <a class="sl-a" onclick="GroveSheets.imgPick(${a(k)},0)">${I.id?'Replace image':'Choose image'}</a>${I.id?` · <a class="sl-a" onclick="GroveSheets.imgClear(${a(k)})">Remove</a>`:''}<br>Day ${pv.d}: ${dI?`its own image · <a class="sl-a" onclick="GroveSheets.imgPick(${a(k)},${pv.d})">Replace</a> · <a class="sl-a" onclick="GroveSheets.imgDay(${a(k)},${pv.d})">Use the every-day image</a>`:`<a class="sl-a" onclick="GroveSheets.imgPick(${a(k)},${pv.d})">Use a different image this day</a>`}</div><input type="text" ${dis} style="margin-top:3px" value="${e(I.cap||'')}" placeholder="Caption (optional)" aria-label="Caption" onchange="GroveSheets.imgCap(${a(k)},this.value)">`:''}</td>
        <td style="white-space:nowrap">${['M','C','X'].map(t=>`<span class="sl-c3"><input type="checkbox" ${dis} ${!on||on[t]?'checked':''} aria-label="${({M:'Master',C:'Cast',X:'Crew'})[t]}" onchange="GroveSheets.secOn(${a(k)},'${t}',this.checked)"></span>`).join('')}</td>
        <td style="white-space:nowrap">${ed&&!fixed?`${i>0?`<button class="sl-mv" title="Up" onclick="GroveSheets.mv(${a(side)},${i},-1)">↑</button>`:''}${i<n-1&&!(side==='front'&&pinned&&L.front[i+1]==='cast')?`<button class="sl-mv" title="Down" onclick="GroveSheets.mv(${a(side)},${i},1)">↓</button>`:''}<button class="sl-mv" title="${side==='front'?'Move to the back':'Move to the front'}" onclick="GroveSheets.flip(${a(k)})">${side==='front'?'→ Back':'→ Front'}</button>${isT||isI?`<button class="sl-x" title="Remove section" onclick="GroveSheets.txtDel(${a(k)})">✕</button>`:''}`:''}</td></tr>`};
    h+=`<div class="sl-card"><h3>SECTIONS</h3><div class="sl-h">FRONT</div><table class="sl-t"><thead><tr><td></td><td style="white-space:nowrap">${['Master','Cast','Crew'].map(x=>`<span class="sl-c3 h">${x}</span>`).join('')}</td><td></td></tr></thead><tbody>${L.front.map((k,i)=>row(k,'front',i,L.front.length)).join('')}</tbody></table>
      <div class="sl-h">BACK</div><table class="sl-t"><thead><tr><td></td><td style="white-space:nowrap">${['Master','Cast','Crew'].map(x=>`<span class="sl-c3 h">${x}</span>`).join('')}</td><td></td></tr></thead><tbody>${L.back.map((k,i)=>row(k,'back',i,L.back.length)).join('')}</tbody></table>
      <div class="sl-h">COLUMNS</div>${cutL.length?`<div class="sl-cut">${cutL.map(([s2,k,l])=>`<button ${dis} data-cut="${e(s2+'|'+k)}" onclick="GroveSheets.uncut(${a(s2)},${a(k)})">${e(secTitle(L,s2)+' · '+l)} ↺</button>`).join('')}</div>`:''}<div>${['M','C','X'].map(t=>ck(!!(L.phones||{})[t],`GroveSheets.col('phones','${t}',this.checked)`,({M:'Master',C:'Cast',X:'Crew'})[t])).join('')} <b style="font-size:11px">Phone numbers on the Crew list</b></div>
      <div>${['M','C','X'].map(t=>ck(!!(L.letters||{})[t],`GroveSheets.col('letters','${t}',this.checked)`,({M:'Master',C:'Cast',X:'Crew'})[t])).join('')} <b style="font-size:11px">Shot letters under split scenes</b></div>
      <div style="margin-top:6px">${ck(L.safe!==false,`GroveSheets.set('safe',this.checked)`,'Reminders: the safety officer and the day’s scene hazards')}</div><div style="margin-top:6px">${ck(L.cover!==false,`GroveSheets.set('cover',this.checked)`,'Reminders: the day’s cover set, when it has one')}</div><div style="margin-top:6px">${ck(L.elMerge!==false,`GroveSheets.set('elMerge',this.checked)`,'Elements: items in the same department and scenes share one line')}</div><label style="margin-top:8px">TODAY'S SCHEDULE · SYNOPSIS</label><div class="sl-seg">${[[1,'1 line'],[2,'2 lines'],[3,'3 lines'],[0,'Full']].map(([k,l])=>`<button class="${(L.synLines??2)===k?'on':''}" ${dis} onclick="GroveSheets.set('synLines',${k})">${l}</button>`).join('')}</div><div class="sl-note" style="margin:2px 0 6px">Longer synopses end with "…" so rows stay short.</div><div style="margin-top:4px">${ck(L.adv,`GroveSheets.set('adv',this.checked)`,'Advance schedule (next day)')}</div>
      ${ed?`<div style="margin-top:8px"><a class="sl-a" onclick="GroveSheets.txtAdd()">+ Text section</a>  ·  <a class="sl-a" onclick="GroveSheets.imgAdd()">+ Image section</a></div>`:''}</div>`;
    h+=`<div class="sl-card"><button class="btn" ${dis} onclick="GroveSheets.saveDef(this)">Use this layout for my new productions</button></div>`;
    // one tab at a time instead of one long column: what's on the sheet, its times and travel, its header, its look
    const cards=h.split('<div class="sl-card">').slice(1).map(c=>'<div class="sl-card">'+c);const by=t=>cards.filter(c=>t.some(x=>c.startsWith(`<div class="sl-card"><h3>${x}</h3>`)));
    const TABS={Sections:by(['SECTIONS']),Crew:by(['CREW']),'Time strip':by(['TIME STRIP']),Header:by(['HEADER']),Style:by(['THEME COLOR','WATERMARK']).concat(cards.slice(-1))};if(!TABS[slTab])slTab='Sections';
    return by(['PREVIEWING']).join('')+`<div class="sl-tabs">${Object.keys(TABS).map(t=>`<button class="${t===slTab?'on':''}" onclick="GroveSheets.tab(${a(t)})">${t}</button>`).join('')}</div>`+TABS[slTab].join('')}
  function pageHTML(){addCss();const ks=days();if(!ks.length)return `<div class="cs-empty">No shoot days yet. Build the Schedule first.</div>`;if(!ks.includes(pv.d))pv.d=ks[0];
    let M=null;try{M=GC().model(pv.d)}catch(x){console.error(x)}const L=lay();
    return `<div class="ph1"><h1>Sheet Layout</h1></div><div class="sl-wrap"><div class="sl-prev prpages" id="slPrev">Laying out the pages…</div><div class="sl-side">${sideHTML(L,M)}</div></div>`}
  function drawPrev(){const el=document.getElementById('slPrev');if(!el)return;const M=GC().model(pv.d);if(!M){el.innerHTML=`<div class="cs-empty">Day ${pv.d} has nothing scheduled yet.</div>`;return}const {rc}=pvRc(M);if(!rc){el.innerHTML=`<div class="cs-empty">No ${pv.t.toLowerCase()} sheets on Day ${pv.d}.</div>`;return}fill(el,pv.d,[rc.id],{ed:canEdit()})}

  // ---------- Sheet Layout: editing on the sheet itself
  // Click selects a section · drag its title bar to move it (front ↔ back too; Cast always ends the front) ·
  // drag its right edge for width (6-column grid) or bottom edge for height (0.25 in steps, never below its content) ·
  // double-click a title or a time-strip label to rename it for every day or one day.
  let sel=null,justMoved=0,fitK=null,fitN=0;
  const FR={1:'1/6 width',2:'1/3 width',3:'1/2 width',4:'2/3 width',5:'5/6 width',6:'Full width'};
  const mk=(c,t)=>{const d=document.createElement('div');d.className=c;if(t)d.textContent=t;return d};
  const custom=(L,k)=>!!((L.txt||{})[k]||(L.img||{})[k]);
  function dayRec(d){const h=H();const r=h&&h.get('cs~'+d);return r&&r.d?clone(r.d):{}}
  function putDay(d,fn){const h=H();if(!h||!canEdit())return;const o=dayRec(d);fn(o);h.put('cs~'+d,{t:'cs',ar:'call',w:['call'],d:o})}
  function grid(el,on){el.classList.toggle('sl-grid',on)}
  function toolbar(el,frontPages){const L=lay();let h='';
    if(sel&&(L.front.includes(sel)||L.back.includes(sel))){const on=((L.secs||{})[sel]||{}).on;const side=L.front.includes(sel)?'front':'back';const w=SW(L,sel),q=SH(L,sel);
      h=`<b>${e(secTitle(L,sel))}</b>${['M','C','X'].map(t=>`<label class="sl-ck"><input type="checkbox" ${!on||on[t]?'checked':''} onchange="GroveSheets.secOn(${a(sel)},'${t}',this.checked)">${({M:'Master',C:'Cast',X:'Crew'})[t]}</label>`).join('')}
        <span>${FR[w]}${q?' · '+(q*0.25).toFixed(2)+' in tall':''}</span>${w<6||q?`<button onclick="GroveSheets.size(${a(sel)})">Reset size</button>`:''}
        <button onclick="GroveSheets.rename(event,'sec',${a(sel)})">Rename</button>${sel!=='cast'?`<button onclick="GroveSheets.flip(${a(sel)})">${side==='front'?'Move to the back':'Move to the front'}</button>`:''}
        ${custom(L,sel)?`<button onclick="if(this.dataset.ok){GroveSheets.txtDel(${a(sel)})}else{this.dataset.ok=1;this.textContent='Confirm remove'}">Remove section</button>`:''}`}
    else h=`<span>Drag a section's title bar to move it · drag its edges to resize · double-click a title to rename it</span>`;
    if(frontPages>1)h+=`<span class="warn">The front runs onto ${frontPages} pages on this sheet. Move a section to the back or make one narrower.</span>`;
    let tb=el.querySelector(':scope>.sl-tb');if(!tb){tb=mk('sl-tb');el.prepend(tb)}tb.innerHTML=h}
  function scaleOf(n){const pg=n.closest('.pgw>*')||n;const r=pg.getBoundingClientRect();return pg.offsetWidth?r.width/pg.offsetWidth:1}
  function roomBox(el){const ws=[...el.querySelectorAll(':scope>.pgw')];const bi=ws.findIndex(w=>w.querySelector('.cx-backhd'));const fp=bi<0?ws.length:bi;if(!fp)return 0;
    const c=ws[fp-1].querySelector('.pgc');if(!c)return fp;const kids=[...c.children];const last=kids[kids.length-1];const s=scaleOf(c);
    const used=last?(last.getBoundingClientRect().bottom-c.getBoundingClientRect().top)/s:0;const free=c.offsetHeight-used-10;
    if(fp===1&&free>=34){const L=lay();const opts=L.back.filter(k=>k!=='cast').map(k=>`<option value="${e(k)}">Move up: ${e(secTitle(L,k))}</option>`).join('');
      const b=mk('sl-room');b.style.height=free+'px';b.innerHTML=`<span>Room left on the front · ${(free/96).toFixed(2)} in</span><select onchange="GroveSheets.room(this.value)"><option value="">Add a section here…</option>${opts}<option value="+txt">New text section</option><option value="+img">New image section</option></select>`;c.appendChild(b)}
    return fp}
  function decorate(el){el.classList.add('sl-ed');
    el.querySelectorAll('.cx-cell[data-k]').forEach(c=>{c.insertAdjacentHTML('beforeend','<i class="rz rz-r" title="Width"></i><i class="rz rz-b" title="Height"></i>');if(c.dataset.k===sel)c.classList.add('on')});
    const fp=roomBox(el);
    if(fitK&&canEdit()){const L=lay();const k=fitK;
      if(fp>1&&L.front.includes(k)){if(fitN===0){fitN=1;upd(L2=>{L2.front=L2.front.filter(x=>x!==k);L2.front.push(k)});return}
        fitK=null;upd(L2=>{L2.front=L2.front.filter(x=>x!==k);L2.back.unshift(k)});toast(`${secTitle(L,k)} doesn't fit on the front, so it starts the back`);return}
      fitK=null}
    toolbar(el,fp);
    if(canEdit()&&window.GroveCut)GroveCut.tools(el,{tool:'cs',cut:lay().cut});
    if(el._ed)return;el._ed=1;
    el.addEventListener('pointerdown',ev=>{if(ev.button)return;const cl=ev.target.closest('.cx-cell[data-k]');if(!cl)return;const k=cl.dataset.k;
      const rz=ev.target.closest('.rz');if(rz){ev.preventDefault();resize(ev,el,cl,k,rz.classList.contains('rz-r')?'w':'h');return}
      if(ev.target.closest('.cx-st')&&k!=='cast'){ev.preventDefault();drag(ev,el,k)}});
    el.addEventListener('click',ev=>{if(Date.now()-justMoved<300)return;if(ev.target.closest('.sl-tb,.sl-room'))return;
      const ph=ev.target.closest('.cx-imgph');if(ph){api.imgPick(ph.dataset.imgk,0);return}
      const cl=ev.target.closest('.cx-cell[data-k]');sel=cl?cl.dataset.k:null;el.querySelectorAll('.cx-cell').forEach(c=>c.classList.toggle('on',!!sel&&c.dataset.k===sel));
      toolbar(el,(()=>{const ws=[...el.querySelectorAll(':scope>.pgw')];const bi=ws.findIndex(w=>w.querySelector('.cx-backhd'));return bi<0?ws.length:bi})())});
    el.addEventListener('dblclick',ev=>{const sb=ev.target.closest('.cx-sb[data-sb]');if(sb&&sb.dataset.sb){api.rename(ev,'strip',sb.dataset.sb);return}
      const st=ev.target.closest('.cx-st');const cl=st&&st.closest('.cx-cell[data-k]');if(cl)api.rename(ev,'sec',cl.dataset.k)})}
  function dropAt(el,x,y,k){const n=document.elementFromPoint(x,y);if(!n||!el.contains(n))return null;
    const rm=n.closest('.sl-room');if(rm)return {room:1,rect:rm.getBoundingClientRect()};
    const cl=n.closest('.cx-cell[data-k]');if(!cl||cl.dataset.k===k)return null;const r=cl.getBoundingClientRect();const vert=cl.parentElement.classList.contains('cx-row');
    return {k:cl.dataset.k,vert,after:vert?x>r.left+r.width/2:y>r.top+r.height/2,rect:r}}
  // while dragging near the top or bottom of the window, scroll so the other side of the sheet can be reached
  function scroller(n){for(let x=n;x&&x!==document.body;x=x.parentElement){const o=getComputedStyle(x).overflowY;if((o==='auto'||o==='scroll')&&x.scrollHeight>x.clientHeight)return x}return document.scrollingElement}
  function drag(ev,el,k){const x0=ev.clientX,y0=ev.clientY;let on=false,g,ln,tg=null,lx=0,ly=0,raf=0;const sc=scroller(el);
    const tick=()=>{if(!on)return;const r=sc===document.scrollingElement?{top:0,bottom:innerHeight}:sc.getBoundingClientRect();const v=ly<r.top+60?-14:ly>r.bottom-60?14:0;if(v){sc.scrollTop+=v;place(lx,ly)}raf=requestAnimationFrame(tick)};
    const place=(x,y)=>{tg=dropAt(el,x,y,k);if(!tg){ln.style.display='none';return}const r=tg.rect;ln.style.display='block';
      Object.assign(ln.style,tg.room?{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:'3px'}:tg.vert?{left:(tg.after?r.right+4:r.left-7)+'px',top:r.top+'px',width:'3px',height:r.height+'px'}:{left:r.left+'px',top:(tg.after?r.bottom+4:r.top-7)+'px',width:r.width+'px',height:'3px'})};
    const mv=e2=>{if(!on){if(Math.hypot(e2.clientX-x0,e2.clientY-y0)<5)return;on=true;g=mk('sl-ghost',secTitle(lay(),k));ln=mk('sl-drop');document.body.append(g,ln);grid(el,true);raf=requestAnimationFrame(tick)}
      e2.preventDefault();lx=e2.clientX;ly=e2.clientY;g.style.left=lx+12+'px';g.style.top=ly+12+'px';place(lx,ly)};
    const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);cancelAnimationFrame(raf);if(!on)return;on=false;justMoved=Date.now();g.remove();ln.remove();grid(el,false);if(tg)api.place(k,tg)};
    document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up)}
  function resize(ev,el,cl,k,dim){const cx=cl.closest('.cx');const s=scaleOf(cl);const cr=cx.getBoundingClientRect();const r0=cl.getBoundingClientRect();
    const mh=cl.style.minHeight;cl.style.minHeight='';const nat=cl.offsetHeight;cl.style.minHeight=mh;
    let val=null;const tip=mk('sl-tip');document.body.appendChild(tip);grid(el,true);
    const mv=e2=>{e2.preventDefault();if(dim==='w'){const gp=10*s;val=Math.min(6,Math.max(1,Math.round((e2.clientX-cr.left+gp)/(cr.width+gp)*6)));
        cl.style.width=val<6?`calc(${val} / 6 * (100% + 10px) - 10px)`:'';tip.textContent=FR[val]}
      else{let q=Math.round((e2.clientY-r0.top)/s/24);if(q*24<nat-2)q=0;val=q;cl.style.minHeight=q?q*0.25+'in':'';tip.textContent=q?`${(q*0.25).toFixed(2)} in tall`:'Fits its content'}
      tip.style.left=e2.clientX+14+'px';tip.style.top=e2.clientY+14+'px'};
    const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);tip.remove();grid(el,false);justMoved=Date.now();if(val==null)return;sel=k;
      upd(L=>{L.secs=L.secs||{};const S2=L.secs[k]=L.secs[k]||{};if(dim==='w'){if(val>=6)delete S2.w;else S2.w=val}else{if(val)S2.h=val;else delete S2.h}})};
    document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up)}
  function closePop(){const p2=document.getElementById('slPop');if(p2){p2.remove();document.removeEventListener('pointerdown',popAway,true)}}
  function popAway(ev){if(!ev.target.closest('#slPop'))closePop()}
  let popS=null;
  function popHTML(){const {kind,key,scope}=popS;const L=lay();const d=pv.d;const lab=dayRec(d).lab||{};const dk=kind==='strip'?'s:'+key:key;
    const every=kind==='strip'?(((L.strip||[]).find(b=>b.id===key)||{}).label||''):secTitle(L,key);const own=String(lab[dk]||'').trim();
    const v=scope==='day'?(own||every):every;
    return `<b>${kind==='strip'?'Time strip label':'Section title'}</b><input id="slPopIn" value="${e(v)}" aria-label="Label" onchange="GroveSheets.relabel(this.value)">
      <div class="sl-seg"><button class="${scope==='all'?'on':''}" onclick="GroveSheets.popScope('all')">Every day</button><button class="${scope==='day'?'on':''}" onclick="GroveSheets.popScope('day')">Day ${d} only</button></div>
      ${own?`<div class="sl-note">Day ${d} reads "${e(own)}". <a class="sl-a" onclick="GroveSheets.relabelClear()">Use the every-day label</a></div>`:''}`}
  const upd=fn=>{if(!canEdit())return;const L=lay();fn(L);putLay(L);render()};
  const api={sheetHTML,pagesFor,preview,print,lay,callsHTML,callsPages,calls,callsPreview,moveSrc,
    rename(ev,kind,key){if(!canEdit())return;closePop();const lab=dayRec(pv.d).lab||{};popS={kind,key,scope:String(lab[kind==='strip'?'s:'+key:key]||'').trim()?'day':'all'};
      const p2=mk('sl-pop');p2.id='slPop';p2.innerHTML=popHTML();document.body.appendChild(p2);
      const x=Math.min(ev.clientX,innerWidth-300),y=Math.min(ev.clientY+8,innerHeight-170);p2.style.left=x+'px';p2.style.top=y+'px';
      setTimeout(()=>{document.addEventListener('pointerdown',popAway,true);const i=document.getElementById('slPopIn');if(i){i.focus();i.select()}},0)},
    popScope(sc){if(!popS)return;popS.scope=sc;const p2=document.getElementById('slPop');if(p2)p2.innerHTML=popHTML()},
    relabel(v){if(!popS)return;const {kind,key,scope}=popS;v=String(v||'').trim();const dk=kind==='strip'?'s:'+key:key;
      if(scope==='day'){putDay(pv.d,o=>{o.lab=o.lab||{};if(v)o.lab[dk]=v;else delete o.lab[dk]});render();setTimeout(()=>{const p2=document.getElementById('slPop');if(p2)p2.innerHTML=popHTML()},0);return}
      upd(L=>{if(kind==='strip'){const b=(L.strip||[]).find(x=>x.id===key);if(b)b.label=v||SRC[b.k]||b.label;return}
        if(L.txt&&L.txt[key]){L.txt[key].title=v||'Notes';return}if(L.img&&L.img[key]){L.img[key].title=v||'Image';return}
        L.secs=L.secs||{};const S2=L.secs[key]=L.secs[key]||{};if(v&&v!==SEC[key])S2.title=v;else delete S2.title});setTimeout(()=>{const p2=document.getElementById('slPop');if(p2)p2.innerHTML=popHTML()},0)},
    relabelClear(){if(!popS)return;const dk=popS.kind==='strip'?'s:'+popS.key:popS.key;putDay(pv.d,o=>{if(o.lab)delete o.lab[dk]});popS.scope='all';render();setTimeout(()=>{const p2=document.getElementById('slPop');if(p2)p2.innerHTML=popHTML()},0)},
    size(k){upd(L=>{const S2=(L.secs||{})[k];if(S2){delete S2.w;delete S2.h}})},
    place(k,tg){sel=k;upd(L=>{L.front=L.front.filter(x=>x!==k);L.back=L.back.filter(x=>x!==k);
      if(tg.room){L.front.splice(L.front.indexOf('cast'),0,k);fitK=k;fitN=0}else{const A=L.front.includes(tg.k)?L.front:L.back;A.splice(A.indexOf(tg.k)+(tg.after?1:0),0,k);if(A===L.front){fitK=k;fitN=0}}
      L.front=normFront(L.front)})},
    // added from "Room left on the front": goes above Cast; if that pushes the front past one page it moves below Cast,
    // and if it still doesn't fit it goes to the top of the back (nothing is shrunk)
    room(v){if(!v)return;if(v==='+txt'||v==='+img'){upd(L=>{const k=(v==='+txt'?'t':'i')+Date.now().toString(36);if(v==='+txt'){L.txt=L.txt||{};L.txt[k]={title:'Notes',body:''}}else{L.img=L.img||{};L.img[k]={title:'Image',id:'',cap:''}}L.front.splice(L.front.indexOf('cast'),0,k);sel=k;fitK=k;fitN=0});return}
      upd(L=>{L.back=L.back.filter(x=>x!==v);L.front.splice(L.front.indexOf('cast'),0,v);sel=v;fitK=v;fitN=0})},
    imgAdd(){upd(L=>{const k='i'+Date.now().toString(36);L.img=L.img||{};L.img[k]={title:'Image',id:'',cap:''};L.back.push(k);sel=k})},
    imgCap(k,v){upd(L=>{if(L.img&&L.img[k])L.img[k].cap=String(v||'')})},
    // day 0 = every day; otherwise that day only
    imgPick(k,day){if(!canEdit()||!window.GroveImg||!GroveImg.shrink)return;const i=document.createElement('input');i.type='file';i.accept='image/*,application/pdf,.pdf';
      i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;let out=null;try{out=await GroveImg.shrink(f,'any')}catch(x){toast('This file can’t be opened here. Save it as JPG or PNG and try again.');return}
        if(!out){toast('This image is too detailed to keep at a readable size. Export a smaller version and try again.');return}
        const h=H();if(!h)return;const id='i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
        h.put('img~'+id,{t:'img',ar:'call',w:['call'],d:{u:out.u,w:out.w,h:out.h,n:String(f.name||'').slice(0,120),k:'cs',at:Date.now()}});
        if(day){let old='';putDay(day,o=>{o.img=o.img||{};old=o.img[k]||'';o.img[k]=id});if(old&&h.get('img~'+old))h.remove('img~'+old);render()}
        else{const L=lay();const old=L.img&&L.img[k]?L.img[k].id:'';upd(L2=>{if(L2.img&&L2.img[k])L2.img[k].id=id});if(old&&h.get('img~'+old))h.remove('img~'+old)}
        if(h.flush)h.flush()};i.click()},
    imgDay(k,d){putDay(d,o=>{const h=H();const old=o.img&&o.img[k];if(old&&h&&h.get('img~'+old))h.remove('img~'+old);if(o.img)delete o.img[k]});render()},
    imgClear(k){const L=lay();const old=L.img&&L.img[k]?L.img[k].id:'';upd(L2=>{if(L2.img&&L2.img[k])L2.img[k].id=''});const h=H();if(old&&h&&h.get('img~'+old))h.remove('img~'+old)},
    printPv(){const M=GC().model(pv.d);const {rc}=pvRc(M);if(rc)print(pv.d,[rc.id],'Call Sheet_'+sheetName(rc))},
    layout(t,id,d){pv.t=t||'Master';pv.id=id||null;if(d!=null&&DAYS[d])pv.d=+d;GroveShell.tool('call','Sheet Layout')},
    pv(k,v){pv[k]=v;if(k==='t')pv.id=null;render()},
    set(k,v){upd(L=>{L[k]=v;if(k==='theme')L.themeOn=true})},
    hiHex(v){const s=String(v||'').trim();if(!/^#?[0-9a-f]{6}$/i.test(s)){render();return}upd(L=>{L.hi=(s[0]==='#'?s:'#'+s).toLowerCase()})},
    hex(v){const s=String(v||'').trim();if(!/^#?[0-9a-f]{6}$/i.test(s)){render();return}upd(L=>{L.theme=(s[0]==='#'?s:'#'+s).toLowerCase()})},
    blk(i,k,v){upd(L=>{const b=L.strip[i];if(!b)return;b[k]=v;if(k==='k'&&!String(b.label||'').trim())b.label=SRC[v]})},
    blkOn(i,t,v){upd(L=>{const b=L.strip[i];if(!b)return;b.on=Object.assign(clone(ALL),b.on||{});b.on[t]=v?1:0})},
    blkDel(i){upd(L=>{L.strip.splice(i,1)})},blkAdd(){upd(L=>{L.strip.push({id:'s'+Date.now().toString(36),k:'meet',label:'Crew Meet',under:'place',on:clone(ALL)})})},
    secOn(k,t,v){upd(L=>{L.secs=L.secs||{};const s=L.secs[k]=L.secs[k]||{};s.on=Object.assign(clone(ALL),s.on||{});s.on[t]=v?1:0})},
    mv(side,i,dir){upd(L=>{const A=L[side];const j=i+dir;if(j<0||j>=A.length||A[i]==='cast')return;if(A[j]==='cast'&&ABOVE.includes(A[i]))return;[A[i],A[j]]=[A[j],A[i]];if(side==='front')L.front=normFront(L.front)})},
    flip(k){upd(L=>{if(k==='cast')return;if(L.front.includes(k)){L.front=L.front.filter(x=>x!==k);L.back.unshift(k)}else{L.back=L.back.filter(x=>x!==k);L.front.splice(L.front.length-1,0,k)}})},
    col(k,t,v){upd(L=>{L[k]=Object.assign({},L[k]||{});L[k][t]=v?1:0})},
    txtAdd(){upd(L=>{const k='t'+Date.now().toString(36);L.txt=L.txt||{};L.txt[k]={title:'Notes',body:''};L.back.push(k)})},
    txt(k,f,v){upd(L=>{if(L.txt&&L.txt[k])L.txt[k][f]=v})},
    txtDel(k){const L0=lay();const old=L0.img&&L0.img[k]?L0.img[k].id:'';upd(L=>{if(L.txt)delete L.txt[k];if(L.img)delete L.img[k];if(L.secs)delete L.secs[k];L.front=L.front.filter(x=>x!==k);L.back=L.back.filter(x=>x!==k)});const h=H();if(old&&h&&h.get('img~'+old))h.remove('img~'+old);if(sel===k)sel=null},
    saveDef(btn){if(!window.GroveData||!GroveData.putPersonal)return;const L=lay();
      Promise.resolve(GroveData.putPersonal('_defaults','cslay',L)).then(()=>{if(btn){btn.textContent='Saved for your new productions';btn.disabled=true}})},
    seedNew(h){try{const D=GroveData.getPersonal&&GroveData.getPersonal('_defaults');if(D&&D.cslay&&h&&!h.get('cslay'))h.put('cslay',{t:'cslay',ar:'call',w:['call'],d:D.cslay})}catch(x){}}};
  api.tab=t=>{slTab=t;render()};
  // crew columns: drag a group to reorder it or move it across; drag a person onto another group
  let cwD=null;
  api.cwDrag=(ev,kind,id)=>{cwD={kind,id};try{ev.dataTransfer.effectAllowed='move';ev.dataTransfer.setData('text/plain',id)}catch(x){}};
  api.cwDrop=(ev,side,before)=>{if(ev)ev.preventDefault();const d=cwD;cwD=null;if(!d)return;
    upd(L=>{const ents=[];(GP()?GP().crewRoles():[]).forEach(x=>ents.push({key:x.p.id+'|'+x.i,title:x.r.title||'',dept:x.r.dept||'OTHER'}));const CC=crewCols(L,ents);const C=L.cw=Object.assign({},L.cw||{});C.left=CC.left;C.right=CC.right;
      if(d.kind==='p'){if(!before)return;const x=ents.find(z=>z.key===d.id);if(!x)return;C.ppl=Object.assign({},C.ppl||{});if(cgDef(x)===before)delete C.ppl[d.id];else C.ppl[d.id]=before;return}
      if(d.id===before)return;C.left=C.left.filter(g=>g!==d.id);C.right=C.right.filter(g=>g!==d.id);const T=C[side];const at=before?T.indexOf(before):-1;T.splice(at<0?T.length:at,0,d.id)})};
  api.cwName=v=>upd(L=>{L.cw=Object.assign({},L.cw||{},{staff:String(v||'').trim().toUpperCase()})});
  api.cwReset=b=>{if(b&&!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirm reset';return}upd(L=>{delete L.cw})};
  api.crewCols=crewCols;api.crewOrder=crewOrder;
  // one column of a section's table, off every sheet; the COLUMNS list brings it back
  api.cut=(s2,k,l)=>upd(L=>{L.cut=L.cut||{};(L.cut[s2]=L.cut[s2]||{})[k]=l||''});
  api.uncut=(s2,k)=>upd(L=>{if(!L.cut||!L.cut[s2])return;delete L.cut[s2][k];if(!Object.keys(L.cut[s2]).length)delete L.cut[s2];if(!Object.keys(L.cut).length)delete L.cut});
  if(window.GroveCut)GroveCut.handle('cs',(s2,k,l)=>api.cut(s2,k,l));
  api.pagesFor=pagesFor;api.noMemo=noMemo;
  if(window.GroveGo&&GroveGo.view)GroveGo.view('call','sheets',()=>({pv,slTab}),o=>{({pv=pv,slTab=slTab}=o)});
  api.remList=remList;api.standLines=standLines;api.mealAt=mealAt;api.lunchOf=lunchOf;
  window.GroveSheets=api;

  // ---------- page hook
  {const _r=render;render=function(){_r();if(typeof PROD==='undefined'||!PROD)return;if(!window.GroveBoard||GroveBoard.tool()!=='call'||page!=='Sheet Layout')return;addCss();
    const h0=H();if(h0&&h0.sensCan&&h0.sensCan('contact','v')&&!h0._sensOn.contact)h0.sensLoad('contact').then(()=>render());
    main.innerHTML=pageHTML();panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';drawPrev()}}
})();
