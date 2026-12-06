/* The Grove · Call Sheets · printed sheets (Dec 6).
   Every sheet is built from the same day model as the Days page (GroveCall.model), laid out by her call sheet
   template: Master (producers, director, 1st AD), Cast (personal) and Crew (personal).
   Front: header → time strip → Locations → Reminders → Today's Schedule → Cast. The front always ends after Cast.
   Back: Day Players / Background → Crew → Elements → Movement plan (Master) → Advance (optional).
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
  const SEC={loc:'Locations',rem:'Reminders',sched:"Today's Schedule",cast:'Cast',dpbg:'Day Players / Background',crew:'Crew',el:'Elements',move:'Movement plan',adv:'Advance'};
  const FRONT=['loc','rem','sched','cast'],BACK=['dpbg','crew','el','move','adv'];
  const SRC={call:'Crew call',onset:'On-set crew call',shoot:'Shooting call',meal:'Meal',wrap:'Est. wrap',meet:'Crew meet'};
  const UNDER={place:'Place',name:'Place name',typed:'Typed',none:'Nothing'};
  const ALL={M:1,C:1,X:1};

  // ---------- layout record
  function defLay(){return {theme:'#bd5103',hi:'#fff1a8',company:'',program:'',office:'',standing:'',
    strip:[{id:'s1',k:'call',label:'Crew Call',under:'place',on:clone(ALL)},{id:'s2',k:'shoot',label:'Shooting Call',under:'name',on:clone(ALL)},{id:'s3',k:'meal',label:'Meal',under:'typed',typed:'',on:clone(ALL)},{id:'s4',k:'wrap',label:'Est. Wrap',under:'name',on:clone(ALL)}],
    front:FRONT.slice(),back:BACK.slice(),secs:{move:{on:{M:1,C:0,X:0}},el:{on:clone(ALL)}},txt:{},letters:{M:1,C:0,X:1},phones:{M:1,C:0,X:1},adv:false,synLines:2}}
  function lay(){const h=H();const r=h&&h.get('cslay');const d=defLay();if(!(r&&r.d))return d;const o=Object.assign(d,clone(r.d));
    // sections added in later builds join their page
    for(const k of FRONT)if(!o.front.includes(k)&&!o.back.includes(k))o.front.splice(o.front.indexOf('cast')<0?o.front.length:o.front.indexOf('cast'),0,k);
    for(const k of BACK)if(!o.front.includes(k)&&!o.back.includes(k))o.back.push(k);
    // Cast always ends the front
    o.front=o.front.filter(k=>k!=='cast').concat(['cast']);return o}
  function putLay(L){const h=H();if(h&&canEdit())h.put('cslay',{t:'cslay',ar:'call',w:['call'],d:L})}
  const secOn=(L,k,t)=>{const s=(L.secs||{})[k];if(!s||!s.on)return true;return !!s.on[t]};
  const secTitle=(L,k)=>((L.secs||{})[k]||{}).title||(L.txt&&L.txt[k]?L.txt[k].title:SEC[k])||'';
  // theme: bars and titles in the color, light blocks a tint of it
  function tint(hex,f){const m=/^#?([0-9a-f]{6})$/i.exec(String(hex||''));if(!m)return '#f8e7da';const n=parseInt(m[1],16);const c=[n>>16,n>>8&255,n&255].map(v=>Math.round(v+(255-v)*f));return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')}

  // ---------- people helpers
  const contact=id=>{const h=H();return (h&&h.sens&&h.sens(id))||{}};
  const phoneOf=id=>contact(id).cell||'';
  const titled=(M,re)=>M.crew.filter(x=>!x.off||true).filter(x=>x.titles.some(t=>re.test(String(t).trim()))).map(x=>x.name);
  const locAddr=n=>((LOCS||{})[n]||{}).address||'';
  const tag=k=>`<span class="cx-tag">${e(k)}</span>`;
  const fmtLen=m=>m>=60?`${Math.floor(m/60)} hr${m%60?' '+Math.round(m%60)+' min':''}`:`${Math.round(m)} min`;

  // next day this person works (cached per build)
  let MC=null;
  function mOf(d){if(!MC)MC=new Map();if(!MC.has(d)){let M=null;try{M=GC().model(d)}catch(x){}MC.set(d,M)}return MC.get(d)}
  function nextFor(d,kind,id){for(const k of days().filter(k=>k>d)){const M=mOf(k);if(!M)continue;
      if(kind==='cast'){const x=M.cast.find(y=>y.id===id)||M.dps.find(y=>y.id===id);if(x)return {d:k,t:x.call,where:x.rep==='meet'?M.meetName:(M.locs[0]?M.locs[0].n:'')}}
      else{const x=M.crew.find(y=>y.id===id&&!y.off);if(x)return {d:k,t:x.call,where:x.rep==='meet'?M.meetName:(M.locs[0]?M.locs[0].n:'')}}
      if(kind==='master')return {d:k,t:M.crewCall,where:M.meetName||(M.locs[0]?M.locs[0].n:'')}}
    return null}

  // ---------- the sheet
  // rc: a recipient from GroveCall.recipients (sheet Master / Cast / Crew)
  function sheetHTML(M,rc,L){L=L||lay();const t=rc.sheet==='Master'?'M':rc.sheet==='Cast'?'C':'X';const x=rc.x;const th=L.theme||'#bd5103',lt=tint(th,0.86),md=tint(th,0.68),hiC=L.hi||'#fff1a8';
    const nT=days().length;const c=M.c;const cast=t==='C',crewS=t==='X',master=t==='M';
    const pid=rc.id;const sentRev=c.rev?`<div class="cx-rev">REVISED · Rev ${c.rev} · ${e(clk((()=>{const d=new Date(c.revAt||Date.now());return d.getHours()*60+d.getMinutes()})()))}</div>`:'';
    const pgs=M.scenes.reduce((s,r)=>s+(r.e8||0),0);const nSc=new Set(M.scenes.map(r=>String(r.sc))).size;
    const firstLoc=M.locs[0]?M.locs[0].n:'';const lastSc=M.scenes[M.scenes.length-1];const lastLoc=lastSc?((S[lastSc.sc]||{}).loc||firstLoc):firstLoc;
    const meetLine=M.meetOp?`${e(M.meetOp.name||'Crew Meet')}${M.meetOp.address?' · '+e(M.meetOp.address):''}`:(firstLoc?`${e(firstLoc)}${locAddr(firstLoc)?' · '+e(locAddr(firstLoc)):''}`:'TBD');
    // personal times
    const myCall=master?M.crewCall:x.call;const myWrap=cast?x.release:(x.wrapE!=null?x.wrapE:M.wrapStart);
    const myRepTxt=master?meetLine:(x.rep==='meet'&&M.meetOp?meetLine:(firstLoc?`${e(firstLoc)}${locAddr(firstLoc)?' · '+e(locAddr(firstLoc)):''}`:'Set'));
    // header
    const dir=titled(M,/^director$/i),prod=titled(M,/producer/i),ad=titled(M,/^(1st\s*ad|first assistant director)$/i);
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
    const wx=[c.weather?`<b>${e(c.weather)}</b>`:'<b>Weather TBD</b>',(c.hi||c.lo||c.feel)?`High ${tbd(c.hi)}°  ·  Low ${tbd(c.lo)}°  ·  RealFeel ${tbd(c.feel)}°`:'',
      (c.sunO||M.sunTxt)?`Sunrise · Sunset ${e(c.sunO||M.sunTxt)}`:'',(c.lightO||M.lightTxt)?e(c.lightO||M.lightTxt):'',c.walkies?`Walkies: ${e(c.walkies)}`:''].filter(Boolean).join('<br>');
    const right=`<div class="cx-hr"><div class="cx-date">${tbd(M.date)}</div><div class="cx-dn" style="color:${th}">Day ${M.d} of ${nT}</div>${wx}</div>`;
    let h=`${sentRev}<div class="cx-head">${left}${mid}${right}</div>`;
    // time strip
    const blocks=(L.strip||[]).filter(b=>!b.on||b.on[t]);
    if(blocks.length){h+=`<div class="cx-strip" style="grid-template-columns:repeat(${blocks.length},1fr)">${blocks.map(b=>{let tm=null,un='';const lab=b.k==='call'&&!master&&/crew call/i.test(b.label)?'Your Call':b.k==='wrap'&&!master&&/wrap/i.test(b.label)?(cast?'Est. Release':b.label):b.label;
        if(b.k==='call'){tm=myCall;un=master?(M.meetOp?meetLine:'Set'):myRepTxt}else if(b.k==='onset'){tm=M.onset;un=firstLoc?e(firstLoc):''}else if(b.k==='shoot'){tm=M.first?M.first.start:null;un=e(firstLoc)}
        else if(b.k==='meal'){tm=M.meal?M.meal.start:null}else if(b.k==='wrap'){tm=master?M.wrapStart:myWrap;un=e(lastLoc)}else if(b.k==='meet'){tm=M.crewCall;un=M.meetOp?meetLine:'No crew meet'}
        if(b.k==='call'||b.k==='onset'||b.k==='shoot'||b.k==='wrap'){const n=b.k==='wrap'?lastLoc:b.k==='call'?null:firstLoc;if(b.under==='place'&&n)un=`${e(n)}${locAddr(n)?' · '+e(locAddr(n)):''}`}
        if(b.under==='typed')un=e(b.typed||'');if(b.under==='none')un='';
        return `<div><div class="cx-sb"><span>◷  ${e(lab)}</span><span>${clk(tm)}</span></div><div class="cx-su">${un||'&nbsp;'}</div></div>`}).join('')}</div>`}
    // sections
    const S_=(k,inner,right)=>inner?`<div class="cx-sec"><div class="cx-st" style="background:${th}">${e(secTitle(L,k)).toUpperCase()}${right?`<span>${right}</span>`:''}</div>${inner}</div>`:'';
    const TH=cols=>`<thead><tr style="background:${lt}">${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead>`;
    const F={
      loc(){if(!M.locs.length)return S_('loc',`<div class="cx-p">Location TBD</div>`);
        const hold=M.places.Holding&&M.places.Holding.op?M.places.Holding.op.name:'';const park=M.places['Crew Parking']&&M.places['Crew Parking'].op?M.places['Crew Parking'].op:null;
        return S_('loc',`<table class="cx-t">${TH(['Set Location','Holding / Bathroom','Nearest Hospital','Parking / Transit','Scene(s)'])}<tbody>${M.locs.map(Lc=>{const o=(LOCS||{})[Lc.n]||{};const v=locBits(M,Lc.n);
          return `<tr><td><b>${e(Lc.n)}</b>${o.address?'<br>'+e(o.address):''}</td><td>Holding: ${tbd(hold||o.holding)}<br>Bathroom: ${tbd(v.bath)}</td><td>${tbd(v.hosp)}</td><td>${e([park?(park.name+(park.address?' · '+park.address:'')):o.parking,c.trains].filter(Boolean).join(' · '))||'TBD'}</td><td><b>${e(Lc.scs.join(', '))}</b></td></tr>`}).join('')}</tbody></table>`)},
      rem(){let list=[];try{list=GR()?GR().forSheet(M,rc):[]}catch(er){}if(L.standing)list.push({txt:L.standing});if(!list.length)return '';
        return S_('rem',`<div class="cx-rem">${list.map(r=>r.safety?`<div><b>⚠  ${e(r.txt)}</b></div>`:`<div>${e(r.txt)}</div>`).join('')}</div>`)},
      sched(){const W=[6,4.5,15,12,22.5,5,5,6,8.5,15.5];const lt2=L.letters?!!L.letters[t]:!cast;
        const rows=M.rows.map(r=>{if(r.kind==='SCENE'){const s=S[r.sc]||{};const col=`background:${stripColor(s)}`;
            return `<tr><td style="${col}"><b style="white-space:nowrap">${e(r.lab)}</b>${lt2&&r.letters?`<div class="cx-let">${e(r.letters)}</div>`:''}</td><td style="${col}">${e(s.ie||'')}</td><td style="${col}"><b>${e(s.set||'')}</b></td><td style="${col}">${e(s.dn||'')}</td><td>${L.synLines?`<div class="cx-syn" style="-webkit-line-clamp:${L.synLines}">${e(s.syn||'')}</div>`:e(s.syn||'')}</td><td style="white-space:nowrap!important">${e(pages(r.e8||0))}</td><td style="text-align:center">${r.shots??''}</td><td>${e((r.cast||[]).join(', '))}</td><td><b>${clk(r.start)}</b></td><td>${e(s.loc||'')}</td></tr>`}
          const tg=r.kind==='SMOVE'?'MOVE':r.kind==='PREP'?'PREP':r.kind;const blk=r.kind==='PREP'||r.kind==='WRAP';const bg=blk?'#1a1a1a;color:#fff':r.kind==='MEAL'?'#eeece1':'#d6d6d6';
          const txt=r.kind==='WRAP'?`Est. Crew load-out (${fmtLen(r.dur)}) · ${clk(r.end)} release`:`${e(r.label)}${r.dur?`  <i>(${fmtLen(r.dur)})</i>`:''}`;
          return `<tr class="cx-ban${blk?' blk':''}"><td colspan="8" style="background:${bg}">${tag(tg)}  ${txt}</td><td style="background:${bg}"><b>${clk(r.start)}</b></td><td style="background:${bg}"></td></tr>`}).join('');
        return S_('sched',`<table class="cx-t fx"><colgroup>${W.map(w=>`<col style="width:${w}%">`).join('')}</colgroup>${TH(['Sc.','I/E','Set','D/N','Synopsis','Pgs','Shots','Cast','Est. Time','Location'])}<tbody>${rows}</tbody></table>`,`Scenes ${nSc}  ·  Pages ${e(pages(pgs))}  ·  Est. Wrap ${clk(M.release)}`)},
      cast(){if(!M.cast.length)return S_('cast',`<div class="cx-p">No cast today.</div>`,'Total Cast 0');const ph=master&&!!(L.phones||{}).M;
        return S_('cast',`<table class="cx-t">${TH(['ID','Actor','Character'].concat(ph?['Phone']:[]).concat(['Status','Call','Wdrb / HMU','On Set','Scenes Today','Remarks']))}<tbody>${M.cast.map(y=>`<tr class="${!master&&y.id===pid?'cx-hi':''}"><td>${e(y.ck)}</td><td>${tbd(y.name)}</td><td>${e(y.ch)}</td>${ph?`<td>${e(phoneOf(y.id))}</td>`:''}<td>${stc(y.status)}</td><td><b>${clk(y.call)}</b></td><td>${clk(y.hmu)}</td><td>${clk(y.onset)}</td><td>${e(y.scs.join(', '))}</td><td>${e(y.rem||'')}${y.minor?`${y.rem?' · ':''}Minor`:''}</td></tr>`).join('')}</tbody></table>`,`Total Cast ${M.cast.length}`)},
      dpbg(){let o='';if(M.dps.length)o+=S_('dpbg',`<table class="cx-t">${TH(['Name','Role','Scene(s)','Call','Wdrb / HMU','On Set','Report To','Wardrobe / Remarks'])}<tbody>${M.dps.map(y=>`<tr class="${y.id===pid?'cx-hi':''}"><td>${tbd(y.name)}</td><td>${e(y.role)}</td><td>${e(y.scs.join(', '))}</td><td><b>${clk(y.call)}</b></td><td>${clk(y.hmu)}</td><td>${clk(y.onset)}</td><td>${rep(M,y.rep)}</td><td>${e(y.rem||'')}</td></tr>`).join('')}</tbody></table>`,`Total Day Players ${M.dps.length}`).replace(e(secTitle(L,'dpbg')).toUpperCase(),'DAY PLAYERS');
        if(M.bg.length)o+=S_('dpbg',`<table class="cx-t">${TH(['Qty','Description','Scene(s)','Call','Report To','Remarks'])}<tbody>${M.bg.map(y=>`<tr><td>${tbd(y.qty)}</td><td>${tbd(y.desc)}</td><td>${tbd(y.scs)}</td><td><b>${clk(y.call)}</b></td><td>${rep(M,y.rep)}</td><td>${e(y.rem||'')}</td></tr>`).join('')}</tbody></table>`).replace(e(secTitle(L,'dpbg')).toUpperCase(),'BACKGROUND');
        return o},
      crew(){const on=M.crew.filter(y=>!y.off);if(!on.length)return '';const ph=!!(L.phones||{})[t];const mine=crewS?new Set(x.depts):new Set();
        const order=GP()?GP().deptOrder():[];const by={};on.forEach(y=>y.depts.forEach((dp,i)=>{(by[dp]=by[dp]||[]).push({y,title:y.titles[i]||''})}));
        const lines=[];order.concat(Object.keys(by).filter(k=>!order.includes(k))).filter(dp=>by[dp]).forEach(dp=>{lines.push({hd:dp});by[dp].forEach(r=>lines.push({r,dp}))});
        // two balanced columns (a department heading never ends a column)
        let cut=Math.ceil(lines.length/2);while(cut<lines.length&&lines[cut-1]&&lines[cut-1].hd)cut++;if(lines.length<=6)cut=lines.length;
        const col=ls=>`<table class="cx-t cx-crew">${TH(['Title','Name'].concat(ph?['Phone']:[]).concat(['Call']))}<tbody>${ls.map(l=>l.hd?`<tr class="cx-dh"><td colspan="${ph?4:3}">${e(l.hd)}</td></tr>`:`<tr class="${!master&&(mine.has(l.dp)||l.r.y.id===pid)?'cx-hi':''}"><td>${e(l.r.title)}</td><td>${e(l.r.y.name)}</td>${ph?`<td>${e(phoneOf(l.r.y.id))}</td>`:''}<td><b>${clk(l.r.y.call)}</b>${l.r.y.wrapE!=null&&!master?'':''}</td></tr>`).join('')}</tbody></table>`;
        return S_('crew',`<div class="cx-cols">${col(lines.slice(0,cut))}${cut<lines.length?col(lines.slice(cut)):'<div></div>'}</div>`,`Total Crew ${on.length}`)},
      el(){let L2=elements(M);if(cast){const mine=new Set((x.scs||[]).map(s=>String(s).split(' ')[0]));L2=L2.filter(r=>/wardrobe|costume|makeup|hair/i.test(r.cat)&&r.scs.some(s=>mine.has(String(s).split(' ')[0])))}
        if(!L2.length)return '';const md=crewS?x.depts:[];
        // department of each item, in People's print order; categories with no department keep their own name
        const DL=['PRODUCTION','AD DEPARTMENT','SCRIPT','CAMERA','GRIP','ELECTRIC','SOUND','ART DEPARTMENT','PROPS','WARDROBE','HAIR & MAKEUP','SPECIAL EFFECTS','STUNTS','TRANSPORTATION'];const o0=GP()?GP().deptOrder():[];const order=o0.concat(DL.filter(d=>!o0.includes(d)));const dOf=cat=>{const m=DMAP.find(([re])=>re.test(cat));return m?m[1]:String(cat).toUpperCase()};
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
      move(){const o=mvOn();return movement(M,L,th,lt,o.inn,o.home)},
      adv(){if(!L.adv)return '';const nd=days().find(k=>k>M.d);if(nd==null)return '';const N=mOf(nd);if(!N)return '';
        const cp=!!L.compact;return S_('adv',`<table class="cx-t">${TH(cp?['Sc.','I/E','Set','D/N','Cast','Pgs']:['Sc.','I/E','Set','D/N','Synopsis','Cast','Pgs','Location'])}<tbody>${N.scenes.map(r=>{const s=S[r.sc]||{};return `<tr><td><b>${e(r.lab)}</b></td><td>${e(s.ie||'')}</td><td>${e(s.set||'')}</td><td>${e(s.dn||'')}</td>${cp?'':`<td>${e(s.syn||'')}</td>`}<td style="white-space:nowrap!important">${e((r.cast||[]).join(', '))}</td><td style="white-space:nowrap!important">${e(pages(r.e8||0))}</td>${cp?'':`<td>${e(s.loc||'')}</td>`}</tr>`}).join('')}</tbody></table>`,`Day ${nd}${N.date?' · '+e(N.date):''}  ·  Crew Call ${clk(N.crewCall)}`).replace(e(secTitle(L,'adv')).toUpperCase(),`${e(secTitle(L,'adv')).toUpperCase()}  ·  DAY ${nd}`)}};
    const txtSec=k=>{const T=(L.txt||{})[k];if(!T||!String(T.body||'').trim())return '';return S_(k,`<div class="cx-p">${e(T.body).replace(/\n/g,'<br>')}</div>`)};
    const mvOn=()=>{const dv=drivers(M).includes(pid);const inn=t==='X'?mvCrew(L,pid):secOn(L,'move',t);return {inn,home:master?secOn(L,'move','M'):dv}};
    const run=list=>list.filter(k=>k==='move'?(()=>{const o=mvOn();return o.inn||o.home})():secOn(L,k,t)).map(k=>F[k]?F[k]():txtSec(k)).join('');
    h+=run(L.front)+'<div class="prbreak"></div>'+`<div class="cx-backhd">${e(PROD.title||'')}  ·  Day ${M.d}  ·  ${master?'Master':e(rc.name||'')}</div>`+run(L.back);
    return `<section class="prpage portrait"><div class="cx${L.compact?' cmp':''}" style="--th:${th};--lt:${lt};--hi:${hiC};--md:${md}">${h.replace('<div class="prbreak"></div>','</div><div class="prbreak"></div><div class="cx" style="--th:'+th+';--lt:'+lt+';--hi:'+hiC+';--md:'+md+'" data-c="'+(L.compact?1:0)+'">')}</div></section>`}

  function rep(M,r){return r==='meet'&&M.meetOp?e(M.meetOp.name||'Crew Meet'):'Set'}
  function locBits(M,n){const b=(LOCS||{})[n]||{},o=((M.c.locO||{})[n])||{};return {bath:o.bath!=null?o.bath:(b.bath||''),hosp:o.hosp!=null?o.hosp:(b.hosp||'')}}
  function travelTxt(M,id){try{return GT()&&GT().line?GT().line(M.d,id):''}catch(x){return ''}}
  const DMAP=[[/prop/i,'PROPS'],[/wardrobe|costume/i,'WARDROBE'],[/makeup|hair/i,'HAIR & MAKEUP'],[/set dress|art|greens/i,'ART DEPARTMENT'],[/camera/i,'CAMERA'],[/sound|music/i,'SOUND'],[/grip/i,'GRIP'],[/electric|light/i,'ELECTRIC'],[/vehicle|transport/i,'TRANSPORTATION'],[/stunt/i,'STUNTS'],[/effect|sfx/i,'SPECIAL EFFECTS']];
  function deptMatch(cat,dept){const D=String(dept||'').toUpperCase();if(String(cat).toUpperCase()===D)return true;return DMAP.some(([re,d])=>re.test(cat)&&d===D)}
  function elements(M){const out={};const skip=/^(cast|background|day players?|extras|production notes|permit \/ insurance)$/i;
    for(const r of M.scenes){const s=S[r.sc]||{};
      for(const [cat,v] of Object.entries(s.d||{})){if(skip.test(cat))continue;String(v||'').split(/\s*[,;·\n]\s*/).map(t=>t.trim()).filter(Boolean).forEach(nm=>{const id=cat+'|'+nm.toLowerCase();const o=out[id]||(out[id]={cat,name:nm,scs:[],qty:'',notes:'',for:'',at:r.start});o.at=Math.min(o.at,r.start);if(!o.scs.includes(r.lab))o.scs.push(r.lab)})}for(const id of s.els||[]){const x=(typeof EL==='object'&&EL||{})[id];if(!x||skip.test(x.cat||''))continue;const o=out[id]||(out[id]={cat:x.cat||'',name:x.name||'',scs:[],qty:x.qty||'',notes:x.notes||'',for:'',at:r.start});o.at=Math.min(o.at,r.start);if(!o.scs.includes(r.lab))o.scs.push(r.lab)}}
    return Object.values(out)}

  // Movement plan (Master back): one lane per vehicle, stops left to right with times; then everyone getting there their own way
  const mvCrew=(L,pid)=>{const m=L.mv||{};return m.crew==='all'||(m.crew==='some'&&(m.ppl||[]).includes(pid))};
  function drivers(M){if(!GT()||!GT().facts)return [];try{const F=GT().facts(M.d);const R=GT().compute(F);return Object.values(R.V).map(V=>V.drv&&V.drv.id).filter(Boolean)}catch(x){return []}}
  // Movement plan: getting in drawn as one lane per vehicle; going home as a compact table (Master and drivers only)
  function movement(M,L,th,lt,inn,home){if(!GT()||!GT().facts)return '';let F,R;try{F=GT().facts(M.d);R=GT().compute(F)}catch(x){return ''}
    const vs=(F.plan.veh||[]);const own=F.people.filter(o=>['set','meetown'].includes((R.P[o.id]||{}).way));if(!vs.length&&!own.length)return '';
    const first=n=>String(n||'').split(' ')[0];const both=inn&&home;
    let h='';
    if(inn){if(both)h+=`<div class="mv-sh">GETTING IN</div>`;
      vs.forEach((v,i)=>{const V=R.V[v.id];if(!V)return;const col=v.color||VCOL[i%VCOL.length];const times=[];if(V.dep!=null){let t=V.dep;times.push(t);V.segs.forEach(m=>{t+=m||0;times.push(t)})}
      const stops=V.stops.map((s,j)=>{const who=s.kind==='pick'?s.who.map(o=>first(o.name)).join(', '):s.kind==='set'?'':j===0?(V.aboard.filter(o=>!V.picks.includes(o)).map(o=>first(o.name)).join(', ')):'';
        // the place's own name is the label; a kind label only where it adds something
        const lab=s.kind==='set'?'Set':s.kind==='pick'?'Pick up':s.kind==='meet'?'':'Start';
        return `<div class="mv-st"><div class="mv-dot" style="border-color:${col}${s.kind==='set'||j===0?';background:'+col:''}"></div><div class="mv-t">${clk(times[j])}</div>${lab?`<div class="mv-l">${lab}</div>`:''}<div class="mv-a">${e(s.at||'TBD')}</div>${who?`<div class="mv-w">${e(who)}</div>`:''}</div>${j<V.stops.length-1?`<div class="mv-leg" style="background:${col}"><span>${V.segs[j]!=null?V.segs[j]+' min':'? min'}</span></div>`:''}`}).join('');
      h+=`<div class="mv-v"><div class="mv-h" style="border-left:6px solid ${col}"><b>${e(v.name||'Vehicle')}</b>  ·  ${V.drv?'Driver '+e(V.drv.name):'Driver TBD'}  ·  ${V.aboard.length}${v.seats?' / '+v.seats:''} seats${V.arr!=null?`  ·  Arrives ${clk(V.arr)}`:''}</div><div class="mv-row">${stops}</div></div>`});
      if(own.length)h+=`<div class="mv-own"><b>Own way</b>  ${own.map(o=>{const r=R.P[o.id];return `${e(o.name)} (${e(String(r.mode||'own way').toLowerCase())} → ${r.way==='meetown'?'Crew Meet':'set'} by ${clk(r.reach)})`}).join('  ·  ')}</div>`}
    if(home){const rows=vs.map((v,i)=>{const V=R.V[v.id];if(!V||!V.home||!V.home.length||V.hDep==null)return '';const col=v.color||VCOL[i%VCOL.length];
        const stops=(V.hStops||[]).slice(1).map((s,j)=>{const t=(V.hTimes||[])[j+1];const who=s.kind==='drop'?s.who.map(o=>first(o.name)).join(', '):s.kind==='meet'?V.home.filter(o=>!(V.hStops||[]).some(x=>x.who&&x.who[0]===o)&&o!==V.drv).map(o=>first(o.name)).join(', '):'';
          return `<b>${clk(t)}</b> ${s.kind==='drop'?'Drop off ':''}${e(s.at||'TBD')}${who?` (${e(who)})`:''}`}).join('<span class="sep">→</span>');
        return `<tr><td><span class="mv-sw" style="background:${col}"></span><b>${e(v.name||'Vehicle')}</b></td><td>${V.drv?e(V.drv.name):'TBD'}</td><td><b>${clk(V.hDep)}</b> ${e(F.lastSet||'')}</td><td>${stops||'TBD'}</td></tr>`}).join('');
      if(rows)h+=`<div class="mv-sh">GOING HOME</div><table class="cx-t mv-home"><thead><tr style="background:${lt}"><th style="width:15%">Vehicle</th><th style="width:15%">Driver</th><th style="width:20%">Leaves set</th><th>Stops</th></tr></thead><tbody>${rows}</tbody></table><div class="mv-own" style="margin-top:3px">Times can change on the day.</div>`}
    if(!h)return '';
    return `<div class="cx-sec"><div class="cx-st" style="background:${th}">${e(secTitle(L,'move')).toUpperCase()}<span>${vs.length} vehicle${vs.length===1?'':'s'}${F.meet?'  ·  Crew Meet: '+e(F.meet.name||''):''}</span></div><div class="mv">${h}</div></div>`}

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
  .cx-let{font-size:7.5px;font-weight:700}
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
  .mv-own{margin-top:8px;font-size:9.5px;line-height:1.5}
  .cx[data-c="1"] .mv{padding:4px 8px}.cx[data-c="1"] .mv-v+.mv-v{margin-top:4px}.cx[data-c="1"] .mv-st{padding-top:12px}.cx[data-c="1"] .mv-a,.cx[data-c="1"] .mv-w{font-size:8.5px}.cx[data-c="1"] .mv-own{margin-top:4px}.cx[data-c="1"] .cx-t td{padding:2px 5px}
  .mv-sh{background:var(--md);font:900 8.5px Lato,sans-serif;letter-spacing:.06em;padding:2px 5px;margin:6px -8px 6px}.mv>.mv-sh:first-child{margin-top:-6px}
  .mv-home .sep{color:var(--th);font-weight:900;padding:0 4px}.mv-sw{display:inline-block;width:9px;height:9px;margin-right:5px;vertical-align:-1px}
  .cx-wm.can{height:.36in;width:auto;display:block}.cx-wm.nm{font:italic 600 13px 'EB Garamond',serif;color:#bd5103;letter-spacing:0;white-space:nowrap}
  /* Sheet Layout page */
  .sl-wrap{display:flex;gap:22px;align-items:flex-start;padding:4px 0 30px}
  .sl-prev{flex:1 1 auto;min-width:0;background:#ece6db;padding:14px;--z:.82}
  .sl-side{flex:0 0 370px;display:flex;flex-direction:column;gap:12px}
  .sl-card{background:#fff;border:1px solid #ddd6c9;padding:12px 14px}
  .sl-card h3{font:900 11.5px Lato,sans-serif;letter-spacing:.04em;margin:0 0 8px;color:#111}
  .sl-card label{display:block;font:900 10.5px Lato,sans-serif;letter-spacing:.04em;margin:8px 0 3px;color:#111}
  .sl-card input:not([type]),.sl-card input[type=text],.sl-card textarea,.sl-card select{width:100%;box-sizing:border-box;border:1.5px solid #c9c0b0;padding:5px 7px;font:400 12.5px Lato,sans-serif;color:#111;background:#fff}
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
  async function pagesFor(d,ids,o){o=o||{};MC=null;addCss();const M=GC().model(d);if(!M)return [];const L=o.L||lay();
    const R=GC().recipients(M);let list=ids==='all'?R:R.filter(r=>ids.includes(r.id));
    if(!list.length&&ids.includes('_master'))list=[masterRc(M)];
    const out=[];for(const rc of list){let ps=await GrovePrint.build(sheetHTML(M,rc,L),{prep:footer(M,rc),noMark:true});
      if(ps.length>2){const p2=await GrovePrint.build(sheetHTML(M,rc,Object.assign({},L,{compact:true})),{prep:footer(M,rc),noMark:true});if(p2.length<ps.length)ps=p2}
      if(L.wm==='can'||L.wm==='name')ps.forEach(p=>{const f=p.querySelector('.pgf>span');if(!f)return;f.innerHTML=L.wm==='can'?'<img class="cx-wm can" src="wm_closed_r14.png" alt="">':'<span class="cx-wm nm">Clementine Films</span>'});
      if(o.even&&ps.length%2){const b=ps[ps.length-1].cloneNode(false);b.innerHTML='';out.push(...ps,b)}else out.push(...ps)}
    MC=null;return out}
  // a Master even when no producer / director / 1st AD is on the day yet
  function masterRc(M){const x=M.crew.find(y=>!y.off)||{id:'_master',name:'',title:'',titles:[],depts:[],call:M.crewCall,rep:M.meetOp?'meet':'set',release:M.release};return {id:'_master',name:'Master',sub:'',sheet:'Master',x}}
  function printPages(pages,file){let b=document.getElementById('prbody');if(!b){b=document.createElement('div');b.id='prbody';document.body.appendChild(b)}
    b.innerHTML='';pages.forEach(p=>b.appendChild(p));const pm=document.getElementById('prMeasure');if(pm)pm.innerHTML='';document.body.style.page='port';
    const t=document.title;document.title=file;document.body.classList.add('printing');
    const done=()=>{document.body.style.page='';document.body.classList.remove('printing');b.innerHTML='';document.title=t;window.removeEventListener('afterprint',done)};
    window.addEventListener('afterprint',done);setTimeout(()=>window.print(),80)}
  const fname=(d,label)=>groveFile(label,[d],'');
  async function print(d,ids,label){const ps=await pagesFor(d,ids,{even:ids==='all'||ids.length>1});if(!ps.length)return;printPages(ps,fname(d,label))}
  async function fill(el,d,ids,o){const my=(fill.n=(fill.n||0)+1);const ps=await pagesFor(d,ids,o);if(my!==fill.n)return;el.innerHTML='';
    if(!ps.length){el.innerHTML='<div class="cs-empty">No one is working this day yet, so there is no sheet to show.</div>';return}
    ps.forEach(p=>{const w=document.createElement('div');w.className='pgw';w.style.width='calc(8.5in * var(--z))';w.style.height='calc(11in * var(--z))';w.appendChild(p);el.appendChild(w)});
    const pm=document.getElementById('prMeasure');if(pm)pm.innerHTML=''}

  // Days page: preview one person's sheet in a modal
  function preview(d,id){addCss();const M=GC().model(d);const R=GC().recipients(M);const rc=R.find(r=>r.id===id)||(id==='_master'?masterRc(M):null);if(!rc)return;
    const m=modal(`<h2 style="margin:0 0 4px">${e(rc.sheet==='Master'?'Master':rc.name)} · ${e(rc.sheet)} sheet · Day ${d}</h2><div class="sl-btns" style="margin:8px 0 10px"><button class="btn or" onclick="GroveSheets.print(${d},${a([id])},${a('Call Sheet_'+sheetName(rc))})">Print or save as PDF</button><button class="btn" onclick="closeModal();GroveSheets.layout(${a(rc.sheet)},${a(id)})">Change the layout</button><button class="btn" onclick="closeModal()">Close</button></div><div class="shp-pages prpages" id="shpP">Laying out the pages…</div>`);
    m.parentNode.classList.add('shp-m');fill(document.getElementById('shpP'),d,[id])}

  // ---------- Sheet Layout page
  let pv={t:'Master',d:null,id:null};
  function pvRc(M){const R=GC().recipients(M);const of=R.filter(r=>r.sheet===pv.t);let rc=of.find(r=>r.id===pv.id)||of[0];if(!rc&&pv.t==='Master')rc=masterRc(M);return {rc,of}}
  function sideHTML(L,M){const ed=canEdit(),dis=ed?'':'disabled';const ks=days();
    const {rc,of}=M?pvRc(M):{rc:null,of:[]};
    let h=`<div class="sl-card"><h3>PREVIEWING</h3><div class="sl-seg">${['Master','Cast','Crew'].map(k=>`<button class="${pv.t===k?'on':''}" onclick="GroveSheets.pv('t',${a(k)})">${k}</button>`).join('')}</div>
      <div class="sl-pv"><div><label>DAY</label><select onchange="GroveSheets.pv('d',+this.value)">${ks.map(k=>`<option value="${k}" ${k===pv.d?'selected':''}>Day ${k}${DAYS[k]&&DAYS[k].date?' · '+e(DAYS[k].date):''}</option>`).join('')}</select></div>
      ${pv.t!=='Master'?`<div><label>PERSON</label><select onchange="GroveSheets.pv('id',this.value)">${of.map(r=>`<option value="${e(r.id)}" ${rc&&r.id===rc.id?'selected':''}>${e(r.name||'Unnamed')}</option>`).join('')||'<option>No one today</option>'}</select></div>`:''}</div>
      <div class="sl-btns" style="margin-top:10px"><button class="btn or" onclick="GroveSheets.printPv()">Print this sheet</button><button class="btn" onclick="GroveSheets.print(${pv.d},'all','Call Sheets_All')">Print all sheets for Day ${pv.d}</button></div></div>`;
    h+=`<div class="sl-card"><h3>THEME COLOR</h3><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${THEMES.map(([n,c])=>`<button class="sl-sw ${String(L.theme).toLowerCase()===c?'on':''}" ${dis} style="background:${c}" title="${n}" aria-label="${n}" onclick="GroveSheets.set('theme',${a(c)})"></button>`).join('')}<input type="text" ${dis} style="width:96px" value="${e(String(L.theme).toUpperCase())}" aria-label="Theme color hex" onchange="GroveSheets.hex(this.value)"></div>
      <div class="sl-note" style="display:flex;gap:8px;align-items:center"><span style="width:40px;height:16px;background:${e(L.theme)}"></span>Bars and titles<span style="width:40px;height:16px;background:${tint(L.theme,0.86)};border:1px solid #d8cfc0;margin-left:6px"></span>Light blocks</div>
      <label>HIGHLIGHT · A PERSON'S OWN ROWS</label><div style="display:flex;gap:8px;align-items:center">${['#fff1a8','#d9ecd0','#d6e6f5','#f3d9e6'].map(c=>`<button class="sl-sw ${String(L.hi||'').toLowerCase()===c?'on':''}" ${dis} style="background:${c}" aria-label="Highlight ${c}" onclick="GroveSheets.set('hi',${a(c)})"></button>`).join('')}<input type="text" ${dis} style="width:96px" value="${e(String(L.hi||'').toUpperCase())}" aria-label="Highlight hex" onchange="GroveSheets.hiHex(this.value)"></div></div>`;
    h+=`<div class="sl-card"><h3>WATERMARK</h3><div class="sl-seg">${[['none','None'],['can','Closed can'],['name','Clementine Films']].map(([k,l])=>`<button class="${(L.wm||'none')===k?'on':''}" ${dis} onclick="GroveSheets.set('wm','${k}')">${l}</button>`).join('')}</div><div class="sl-note">Bottom left of every page. "Clementine Films" prints in italic Garamond, burnt orange.</div></div>`;
    const crewPpl=[];const seen=new Set();(GP()?GP().crewRoles():[]).forEach(x=>{if(seen.has(x.p.id))return;seen.add(x.p.id);crewPpl.push(x.p)});const mv=L.mv||{};const mc=mv.crew||'none';
    h+=`<div class="sl-card"><h3>MOVEMENT PLAN</h3><div class="sl-note" style="margin:0 0 8px">Getting in prints on the Master and the crew sheets you choose. Going home prints only on the Master and each driver's sheet.</div>
      <label>ON CREW SHEETS</label><div class="sl-seg">${[['none','No one'],['all','Every crew sheet'],['some','Chosen people']].map(([k,l])=>`<button class="${mc===k?'on':''}" ${dis} onclick="GroveSheets.mvCrew('${k}')">${l}</button>`).join('')}</div>
      ${mc==='some'?`<div style="margin-top:8px;max-height:220px;overflow:auto">${crewPpl.map(p=>`<div><label class="sl-ck"><input type="checkbox" ${dis} ${(mv.ppl||[]).includes(p.id)?'checked':''} onchange="GroveSheets.mvPerson(${a(p.id)},this.checked)">${e(GP().nameOf(p)||'Unnamed')} <span style="font-weight:400">· ${e((p.roles||[]).map(r=>r.title).filter(Boolean).join(' / '))}</span></label></div>`).join('')||'<div class="sl-note">No crew in People yet.</div>'}</div>`:''}</div>`;
    h+=`<div class="sl-card"><h3>HEADER</h3><label>COMPANY LINE</label><input type="text" ${dis} value="${e(L.company)}" placeholder="e.g. Clementine Films" onchange="GroveSheets.set('company',this.value)">
      <label>PROGRAM LINE</label><input type="text" ${dis} value="${e(L.program)}" placeholder="e.g. NYU Tisch Grad Film" onchange="GroveSheets.set('program',this.value)">
      <label>PRODUCTION OFFICE / SAFETY CONTACTS</label><textarea ${dis} rows="5" placeholder="One per line, e.g. Campus Safety: 212.998.2222" onchange="GroveSheets.set('office',this.value)">${e(L.office)}</textarea>
      <label>STANDING NOTE (EVERY DAY)</label><textarea ${dis} rows="2" onchange="GroveSheets.set('standing',this.value)">${e(L.standing)}</textarea>
      <div class="sl-note">Director, Producer(s) and 1st AD come from People.</div></div>`;
    const ck=(on,fn,lab)=>`<label class="sl-ck"><input type="checkbox" ${dis} ${on?'checked':''} onchange="${fn}">${lab}</label>`;
    h+=`<div class="sl-card"><h3>TIME STRIP</h3>${(L.strip||[]).map((b,i)=>`<div class="sl-b"><div class="sl-r"><input type="text" ${dis} value="${e(b.label)}" aria-label="Label" onchange="GroveSheets.blk(${i},'label',this.value)">${ed?`<button class="sl-x" title="Remove block" onclick="GroveSheets.blkDel(${i})">✕</button>`:''}</div>
      <div class="sl-r"><select ${dis} aria-label="Time" onchange="GroveSheets.blk(${i},'k',this.value)">${Object.entries(SRC).map(([k,l])=>`<option value="${k}" ${b.k===k?'selected':''}>Time: ${l}</option>`).join('')}</select><select ${dis} aria-label="Line under" onchange="GroveSheets.blk(${i},'under',this.value)">${Object.entries(UNDER).map(([k,l])=>`<option value="${k}" ${b.under===k?'selected':''}>Under: ${l}</option>`).join('')}</select></div>
      ${b.under==='typed'?`<div class="sl-r"><input type="text" ${dis} value="${e(b.typed||'')}" placeholder="Line under, e.g. Lunch at holding" aria-label="Line under" onchange="GroveSheets.blk(${i},'typed',this.value)"></div>`:''}
      <div>${['M','C','X'].map(k=>ck(!b.on||b.on[k],`GroveSheets.blkOn(${i},'${k}',this.checked)`,{M:'Master',C:'Cast',X:'Crew'}[k])).join('')}</div></div>`).join('')}
      ${ed?`<a class="sl-a" onclick="GroveSheets.blkAdd()">+ Block</a>`:''}<div class="sl-note">On personal sheets, Crew Call reads "Your Call" and Est. Wrap shows that person's wrap.</div></div>`;
    const row=(k,side,i,n)=>{const isT=!!(L.txt||{})[k];const on=((L.secs||{})[k]||{}).on;const fixed=k==='cast';
      return `<tr><td><b>${e(secTitle(L,k))}</b>${fixed?'<br><small>Always ends the front</small>':''}${isT?`<textarea ${dis} rows="2" style="margin-top:3px" placeholder="What it says" onchange="GroveSheets.txt(${a(k)},'body',this.value)">${e(L.txt[k].body||'')}</textarea>`:''}</td>
        <td style="white-space:nowrap">${['M','C','X'].map(t=>k==='move'&&t==='X'?`<span class="sl-c3" title="Set under Movement plan">—</span>`:`<span class="sl-c3"><input type="checkbox" ${dis} ${!on||on[t]?'checked':''} aria-label="${({M:'Master',C:'Cast',X:'Crew'})[t]}" onchange="GroveSheets.secOn(${a(k)},'${t}',this.checked)"></span>`).join('')}</td>
        <td style="white-space:nowrap">${ed&&!fixed?`${i>0?`<button class="sl-mv" title="Up" onclick="GroveSheets.mv(${a(side)},${i},-1)">↑</button>`:''}${i<n-1&&!(side==='front'&&i===n-2)?`<button class="sl-mv" title="Down" onclick="GroveSheets.mv(${a(side)},${i},1)">↓</button>`:''}<button class="sl-mv" title="${side==='front'?'Move to the back':'Move to the front'}" onclick="GroveSheets.flip(${a(k)})">${side==='front'?'→ Back':'→ Front'}</button>${isT?`<button class="sl-x" title="Remove section" onclick="GroveSheets.txtDel(${a(k)})">✕</button>`:''}`:''}</td></tr>`};
    h+=`<div class="sl-card"><h3>SECTIONS</h3><div class="sl-h">FRONT</div><table class="sl-t"><thead><tr><td></td><td style="white-space:nowrap">${['Master','Cast','Crew'].map(x=>`<span class="sl-c3 h">${x}</span>`).join('')}</td><td></td></tr></thead><tbody>${L.front.map((k,i)=>row(k,'front',i,L.front.length)).join('')}</tbody></table>
      <div class="sl-h">BACK</div><table class="sl-t"><thead><tr><td></td><td style="white-space:nowrap">${['Master','Cast','Crew'].map(x=>`<span class="sl-c3 h">${x}</span>`).join('')}</td><td></td></tr></thead><tbody>${L.back.map((k,i)=>row(k,'back',i,L.back.length)).join('')}</tbody></table>
      <div class="sl-h">COLUMNS</div><div>${['M','C','X'].map(t=>ck(!!(L.phones||{})[t],`GroveSheets.col('phones','${t}',this.checked)`,({M:'Master',C:'Cast',X:'Crew'})[t])).join('')} <b style="font-size:11px">Phone numbers on the Crew list</b></div><div class="sl-note" style="margin:2px 0 6px">Cast phone numbers print on the Master only.</div>
      <div>${['M','C','X'].map(t=>ck(!!(L.letters||{})[t],`GroveSheets.col('letters','${t}',this.checked)`,({M:'Master',C:'Cast',X:'Crew'})[t])).join('')} <b style="font-size:11px">Shot letters under split scenes</b></div>
      <div style="margin-top:6px">${ck(L.elMerge!==false,`GroveSheets.set('elMerge',this.checked)`,'Elements: items in the same department and scenes share one line')}</div><label style="margin-top:8px">TODAY'S SCHEDULE · SYNOPSIS</label><div class="sl-seg">${[[1,'1 line'],[2,'2 lines'],[3,'3 lines'],[0,'Full']].map(([k,l])=>`<button class="${(L.synLines??2)===k?'on':''}" ${dis} onclick="GroveSheets.set('synLines',${k})">${l}</button>`).join('')}</div><div class="sl-note" style="margin:2px 0 6px">Longer synopses end with "…" so rows stay short.</div><div style="margin-top:4px">${ck(L.adv,`GroveSheets.set('adv',this.checked)`,'Advance schedule (next day)')}</div>
      ${ed?`<div style="margin-top:8px"><a class="sl-a" onclick="GroveSheets.txtAdd()">+ Text section</a></div>`:''}</div>`;
    h+=`<div class="sl-card"><button class="btn" ${dis} onclick="GroveSheets.saveDef(this)">Use this layout for my new productions</button></div>`;
    return h}
  function pageHTML(){addCss();const ks=days();if(!ks.length)return `<div class="cs-empty">No shoot days yet. Build the Schedule first.</div>`;if(!ks.includes(pv.d))pv.d=ks[0];
    let M=null;try{M=GC().model(pv.d)}catch(x){console.error(x)}const L=lay();
    return `<div class="ph1"><h1>Sheet Layout</h1></div><div class="sl-wrap"><div class="sl-prev prpages" id="slPrev">Laying out the pages…</div><div class="sl-side">${sideHTML(L,M)}</div></div>`}
  function drawPrev(){const el=document.getElementById('slPrev');if(!el)return;const M=GC().model(pv.d);if(!M){el.innerHTML=`<div class="cs-empty">Day ${pv.d} has nothing scheduled yet.</div>`;return}const {rc}=pvRc(M);if(!rc){el.innerHTML=`<div class="cs-empty">No ${pv.t.toLowerCase()} sheets on Day ${pv.d}.</div>`;return}fill(el,pv.d,[rc.id])}

  const upd=fn=>{if(!canEdit())return;const L=lay();fn(L);putLay(L);render()};
  const api={sheetHTML,pagesFor,preview,print,lay,
    printPv(){const M=GC().model(pv.d);const {rc}=pvRc(M);if(rc)print(pv.d,[rc.id],'Call Sheet_'+sheetName(rc))},
    layout(t,id){pv.t=t||'Master';pv.id=id||null;GroveShell.tool('call','Sheet Layout')},
    pv(k,v){pv[k]=v;if(k==='t')pv.id=null;render()},
    set(k,v){upd(L=>{L[k]=v})},mvCrew(k){upd(L=>{L.mv=Object.assign({ppl:[]},L.mv||{},{crew:k})})},
    mvPerson(id,v){upd(L=>{L.mv=Object.assign({crew:'some',ppl:[]},L.mv||{});const s2=new Set(L.mv.ppl);v?s2.add(id):s2.delete(id);L.mv.ppl=[...s2]})},
    hiHex(v){const s=String(v||'').trim();if(!/^#?[0-9a-f]{6}$/i.test(s)){render();return}upd(L=>{L.hi=(s[0]==='#'?s:'#'+s).toLowerCase()})},
    hex(v){const s=String(v||'').trim();if(!/^#?[0-9a-f]{6}$/i.test(s)){render();return}upd(L=>{L.theme=(s[0]==='#'?s:'#'+s).toLowerCase()})},
    blk(i,k,v){upd(L=>{const b=L.strip[i];if(!b)return;b[k]=v;if(k==='k'&&!String(b.label||'').trim())b.label=SRC[v]})},
    blkOn(i,t,v){upd(L=>{const b=L.strip[i];if(!b)return;b.on=Object.assign(clone(ALL),b.on||{});b.on[t]=v?1:0})},
    blkDel(i){upd(L=>{L.strip.splice(i,1)})},blkAdd(){upd(L=>{L.strip.push({id:'s'+Date.now().toString(36),k:'meet',label:'Crew Meet',under:'place',on:clone(ALL)})})},
    secOn(k,t,v){upd(L=>{L.secs=L.secs||{};const s=L.secs[k]=L.secs[k]||{};s.on=Object.assign(clone(ALL),s.on||{});s.on[t]=v?1:0})},
    mv(side,i,dir){upd(L=>{const A=L[side];const j=i+dir;if(j<0||j>=A.length||A[i]==='cast'||A[j]==='cast')return;[A[i],A[j]]=[A[j],A[i]]})},
    flip(k){upd(L=>{if(k==='cast')return;if(L.front.includes(k)){L.front=L.front.filter(x=>x!==k);L.back.unshift(k)}else{L.back=L.back.filter(x=>x!==k);L.front.splice(L.front.length-1,0,k)}})},
    col(k,t,v){upd(L=>{L[k]=Object.assign({},L[k]||{});L[k][t]=v?1:0})},
    txtAdd(){upd(L=>{const k='t'+Date.now().toString(36);L.txt=L.txt||{};L.txt[k]={title:'Notes',body:''};L.back.push(k)})},
    txt(k,f,v){upd(L=>{if(L.txt&&L.txt[k])L.txt[k][f]=v})},
    txtDel(k){upd(L=>{if(L.txt)delete L.txt[k];L.front=L.front.filter(x=>x!==k);L.back=L.back.filter(x=>x!==k)})},
    saveDef(btn){if(!window.GroveData||!GroveData.setPersonal)return;const L=lay();const base=(GroveData.getPersonal&&GroveData.getPersonal('_defaults'))||{};
      Promise.resolve(GroveData.setPersonal('_defaults',Object.assign({},base,{cslay:L}))).then(()=>{if(btn){btn.textContent='Saved for your new productions';btn.disabled=true}})},
    seedNew(h){try{const D=GroveData.getPersonal&&GroveData.getPersonal('_defaults');if(D&&D.cslay&&h&&!h.get('cslay'))h.put('cslay',{t:'cslay',ar:'call',w:['call'],d:D.cslay})}catch(x){}}};
  window.GroveSheets=api;

  // ---------- page hook
  {const _r=render;render=function(){_r();if(typeof PROD==='undefined'||!PROD)return;if(!window.GroveBoard||GroveBoard.tool()!=='call'||page!=='Sheet Layout')return;addCss();
    const h0=H();if(h0&&h0.sensCan&&h0.sensCan('contact','v')&&!h0._sensOn.contact)h0.sensLoad('contact').then(()=>render());
    main.innerHTML=pageHTML();panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';drawPrev()}}
})();
