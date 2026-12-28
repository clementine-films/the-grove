/* The Grove · Post-Production · Credits (agreed with Arsh Dec 8, 6:47 PM; plan Dec 11, 6:37–6:45 PM; mock answered 6:56 PM).
   Builds the credit list from who worked and what was promised, gets it signed, and hands clean TEXT to whoever makes the
   titles. It never designs titles. Pages: Credit List · Promised · Sign-Off · Print.
   Starting order (checked Dec 11 against MasterClass "How to Order Movie Credits" and StudioBinder's credits hierarchy):
     opening = company, "a film by", title, cast, casting, music, costume, editor, production designer, DP, executive producers,
     producers, writers, director. Shorts start with a SHORT opening (company, "a film by", title); everything else is on the
     end cards (her answer). End cards = director, writers, producers, executive producers, DP, production designer, editor,
     music, costume, casting, co-producers (+ Starring on a short). Crawl = cast in order of appearance, featured extras, stunts,
     crew by department, post, music, catering, thanks, legal lines.
   Names: People's credits name (Info Form), cast fallback = legal name (flagged to confirm), crew fallback = Full Name.
   A name retyped here stays in Credits; once the credits are LOCKED (signed by producer and director) it is written to the
   person's credits name in People (her answer, 6:56 PM). Flags have a fix and Clear; a cleared flag stays cleared until the
   thing behind it changes. Promises count as met on CLOSE wording. Festival short-list limits are saved per festival.
   Festival version (Festival Plan proposal, approved Dec 12, 7:41 PM): a short end-credit list for the festival cut beside the
   full one (Chris Gore: 5–15 seconds, major people only). Same lines as the full list, each ticked in or out; starts with the
   opening titles, end cards and copyright line. Exports and previews on its own.
   Records (area credits):
     crd  {L:[line], nc:[person id], clr:{flag:sig}, len (sec), thOrd, fest:[{id,n,cast,prod,titles,names}], fsel, fv:{line id:1|0} (festival version ticks that differ from the start), req:[{id,w,logo,
           place,who}], pdis:{key:1}, lg:{key:{f,p}}, v:[{n,at,snap:[{id,t}],P:{n,at,img},D:{n,at,img,ip}}], wb (names written back)}
     line {id, s 'open'|'end'|'crawl'|'th', k 'p' (role + names) | 'h' heading | 't' text | 'title' | 'm' music | 'thx' thanks,
           r role, who:[{pid} | {pid,n,fv} | {n}], x text, cast:1 on cast lines} */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const p2=n=>String(n).padStart(2,'0');
  const today=()=>{const d=new Date();return `${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`};
  const longD=at=>at?new Date(at).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'}):'';
  const clk=at=>at?new Date(at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):'';
  const ON=()=>typeof PROD!=='undefined'&&!!PROD&&!!window.GroveBoard&&GroveBoard.tool()==='credits';
  const lvl=()=>{const h=H();return h?h.level('credits'):'n'};
  const canEdit=()=>['e','o'].includes(lvl());
  const T=s=>String(s||'').replace(/\s+/g,' ').trim();
  const msP=v=>{v=T(v);if(!v)return null;const m=/^(\d+)(?::(\d{1,2}))?$/.exec(v);if(!m||(m[2]&&+m[2]>59))return undefined;return m[2]!=null?+m[1]*60+ +m[2]:+m[1]*60};
  const msS=s=>s==null?'':`${p2(Math.floor(s/60))}:${p2(s%60)}`;
  const tcase=s=>String(s||'').toLowerCase().replace(/(^|[\s\-'(])([a-z])/g,(m,b,c)=>b+c.toUpperCase());

  // ---------- record
  const BLANK=()=>({L:[],nc:[],clr:{},len:null,thOrd:false,fest:[],fsel:'',req:[],pdis:{},lg:{},v:[],wb:{}});
  function rec(){const h=H();const r=h&&h.get('crd');return Object.assign(BLANK(),r&&r.d?clone(r.d):{})}
  function put(o){const h=H();if(!h||!canEdit())return false;return h.put('crd',{t:'crd',ar:'credits',w:['credits'],d:o})}
  let soonT=0;const soon=()=>{clearTimeout(soonT);soonT=setTimeout(()=>render(),0)};
  function mut(fn,quiet){if(!canEdit()){toast('You can view Credits, not change it');return}const o=rec();if(fn(o)===false)return;put(o);if(!quiet)soon()}

  // ---------- the production
  const doc=()=>(H()&&H().doc)||{};
  const settings=()=>doc().settings||{};
  const title=()=>doc().title||(typeof PROD!=='undefined'&&PROD&&PROD.title)||'Untitled';
  const GP=()=>window.GrovePeople;
  function people(){const out=[];const seen=new Set();let R=[];try{R=GP().all()}catch(x){}
    for(const p of R){seen.add(p.id);out.push(p)}
    // someone who left after working a shoot day keeps their credit (Dec 24)
    try{for(const p of GP().leftWorked()){if(!seen.has(p.id)){seen.add(p.id);out.push(p)}}}catch(x){console.error(x)}
    try{for(const ck of Object.keys(typeof CAST!=='undefined'?CAST:{})){const p=GP().castPP(ck);if(!seen.has(p.id)){seen.add(p.id);out.push(p)}}}catch(x){}
    try{for(const r of GP().dpRoles()){const p=GP().dpPP(r);if(!seen.has(p.id)){seen.add(p.id);out.push(p)}}}catch(x){}
    return out}
  const pmap=()=>new Map(people().map(p=>[p.id,p]));
  const baseName=p=>{if(!p)return '';try{return GP().nameOf(p)}catch(x){return p.name||''}};
  const credName=p=>T(p&&p.credit)||baseName(p);
  const titles=p=>(p.roles||[]).map(r=>T(r.title)).filter(Boolean);
  const isShort=()=>{let t='';try{t=GrovePost.rec().type||''}catch(x){}if(!t)t=settings().type||settings().format||'';return !/feature/i.test(t)};
  const castKeys=()=>{const c=typeof CAST!=='undefined'?CAST:{};const first={};const Sx=typeof S!=='undefined'?S:{};
    Object.keys(Sx).sort((x,y)=>(parseFloat(x)||0)-(parseFloat(y)||0)||String(x).localeCompare(String(y))).forEach((k,i)=>{(Sx[k].cast||[]).forEach(ck=>{if(first[ck]==null)first[ck]=i})});
    return Object.keys(c).sort((x,y)=>(first[x]??1e9)-(first[y]??1e9)||castCmp(x,y))};

  // card roles: who is credited on a card (not in the crawl), and the card's wording
  const CARD=[[/^director$/i,'Directed by'],[/^(writer|screenwriter|written by)$/i,'Written by'],[/^producer$/i,'Produced by'],[/^executive producer$/i,'Executive Producers'],
    [/^co-?producer$/i,'Co-Producers'],[/^(dp|director of photography|cinematographer)$/i,'Director of Photography'],[/^production designer$/i,'Production Designer'],
    [/^editor$/i,'Edited by'],[/^composer$/i,'Music by'],[/^costume designer$/i,'Costume Designer'],[/^casting( director)?$/i,'Casting by']];
  const cardOf=t=>{const c=CARD.find(([re])=>re.test(T(t)));return c?c[1]:null};
  const DEPT=['STUNTS','PRODUCTION','CAMERA','ELECTRIC','GRIP','SOUND','ART DEPARTMENT','SET DRESSING','PROPS','WARDROBE','HAIR & MAKEUP','LOCATIONS','TRANSPORTATION','VFX','POST','OTHER'];
  const DLAB={STUNTS:'Stunts',PRODUCTION:'Production','ART DEPARTMENT':'Art Department','SET DRESSING':'Set Dressing','HAIR & MAKEUP':'Hair & Makeup',POST:'Post-Production','CATERING & CRAFTY':'Catering & Craft Services',VFX:'Visual Effects',OTHER:'Additional Crew'};
  const dlab=d=>DLAB[d]||tcase(d);
  const RANK=[/^(upm|unit production manager|production manager|line producer)/i,/^(1st|first) (ad|assistant director)/i,/^(2nd|second) (ad|assistant director)/i,/^(2nd 2nd|second second)/i,/script supervisor/i,/production coordinator/i,/production assistant|^pa$/i];
  const rank=t=>{const i=RANK.findIndex(re=>re.test(T(t)));return i<0?RANK.length:i};
  const LONG={'1st AD':'1st Assistant Director','2nd AD':'2nd Assistant Director','1st AC':'1st Assistant Camera','2nd AC':'2nd Assistant Camera','PA':'Production Assistant','DP':'Director of Photography','UPM':'Unit Production Manager'};
  const longRole=t=>LONG[T(t)]||T(t);

  // ---------- music, from Clearances & Releases › Music
  function music(){let L=[];try{L=GroveMusic.credits()}catch(x){}return L}
  const andJ=L=>L.length<2?(L[0]||''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];
  // one piece's lines, exactly as the crawl prints them (Music's preview reads this too)
  function songLines(p){const l=[];{const o=musicLines([p])[0];if(o)l.push(o.t,...o.l)}return l}
  function musicLines(M){const out=[];for(const p of M||music()){if(p.src==='Original score')continue;
      const tag=p.st===3||p.st==null?'':p.stx;if(T(p.lw)){out.push({t:`“${p.n}”`,...(tag&&!M?{tag}:{}),l:String(p.lw).split(/\n+/).map(T).filter(Boolean)});continue}
      const W=p.wr||[];const by=r=>W.filter(w=>w.r===r&&T(w.n)).map(w=>T(w.n));const l=[];
      if(p.src==='Public domain')l.push(by('Composer').length?'Written by '+andJ(by('Composer')):'Traditional');else if(by('Composer').length)l.push('Written by '+andJ(by('Composer')));
      if(by('Arranger').length)l.push('Arranged by '+andJ(by('Arranger')));if(by('Publisher').length)l.push('Published by '+andJ(by('Publisher')));
      if(T(p.pf))l.push('Performed by '+T(p.pf));if(T(p.cy))l.push('Courtesy of '+T(p.cy));out.push({t:`“${p.n}”`,...(tag&&!M?{tag}:{}),l})}
    return out}
  const scoreComposers=()=>[...new Set(music().filter(p=>p.src==='Original score').flatMap(p=>(p.wr||[]).filter(w=>w.r==='Composer'&&T(w.n)).map(w=>T(w.n))))];

  // ---------- the starting list (built once, then hers)
  function build(){const P=people();const L=[];const line=(s,k,o)=>L.push(Object.assign({id:'l'+nid()+L.length,s,k},o||{}));
    const crew=P.filter(p=>p.kind!=='cast'&&p.kind!=='dp');const by=w=>crew.filter(p=>titles(p).some(t=>cardOf(t)===w));
    const card=(s,role,ps,names)=>{const who=ps.map(p=>({pid:p.id})).concat((names||[]).map(n=>({n})));if(who.length)line(s,'p',{r:role,who})};
    const co=T(settings().company);const dir=by('Directed by');const short=isShort();
    // GS55: everyone who played the role, the one on the Roster now and anyone who worked a shoot day before being replaced
    const casts=castKeys().flatMap(k=>P.filter(p=>p.kind==='cast'&&String(p.ck)===String(k)));
    const mus=by('Music by');const musN=mus.length?[]:scoreComposers();
    // opening
    if(co)line('open','t',{x:co+' presents'});card('open','a film by',dir);line('open','title',{});
    if(!short){card('open','',casts);card('open','Casting by',by('Casting by'));card('open','Music by',mus,musN);card('open','Costume Designer',by('Costume Designer'));card('open','Edited by',by('Edited by'));
      card('open','Production Designer',by('Production Designer'));card('open','Director of Photography',by('Director of Photography'));card('open','Executive Producers',by('Executive Producers'));
      card('open','Produced by',by('Produced by'));card('open','Written by',by('Written by'));card('open','Directed by',dir)}
    // end cards
    card('end','Directed by',dir);card('end','Written by',by('Written by'));card('end','Produced by',by('Produced by'));card('end','Executive Producers',by('Executive Producers'));
    card('end','Director of Photography',by('Director of Photography'));card('end','Production Designer',by('Production Designer'));card('end','Edited by',by('Edited by'));
    card('end','Music by',mus,musN);card('end','Costume Designer',by('Costume Designer'));card('end','Casting by',by('Casting by'));card('end','Co-Producers',by('Co-Producers'));
    if(short)card('end','Starring',casts);
    // crawl: cast in order of appearance, featured extras, then crew by department
    const dps=P.filter(p=>p.kind==='dp').sort((x,y)=>String(x.role).localeCompare(String(y.role)));
    if(casts.length||dps.length){line('crawl','h',{x:'Cast'});casts.forEach(p=>line('crawl','p',{r:tcase((typeof CAST!=='undefined'&&CAST[p.ck]||{}).ch||''),who:[{pid:p.id}],cast:1}));dps.forEach(p=>line('crawl','p',{r:tcase(p.role||''),who:[{pid:p.id}],cast:1}))}
    const rows=[];for(const p of crew)(p.roles||[]).forEach((r,i)=>{if(!T(r.title)||cardOf(r.title))return;rows.push({p,r,i})});
    const dep=r=>{const d=T(r.dept).toUpperCase()||'OTHER';return d==='CATERING & CRAFTY'?d:(DEPT.includes(d)?d:'OTHER')};
    for(const d of DEPT){const R=rows.filter(x=>dep(x.r)===d).sort((x,y)=>(d==='PRODUCTION'?rank(x.r.title)-rank(y.r.title):0)||((x.r.o??500)-(y.r.o??500)));if(!R.length)continue;
      line('crawl','h',{x:dlab(d)});R.forEach(x=>line('crawl','p',{r:longRole(x.r.title),who:[{pid:x.p.id}],d}))}
    line('crawl','m',{});
    const cat=rows.filter(x=>dep(x.r)==='CATERING & CRAFTY');if(cat.length){line('crawl','h',{x:dlab('CATERING & CRAFTY')});cat.forEach(x=>line('crawl','p',{r:longRole(x.r.title),who:[{pid:x.p.id}],d:'CATERING & CRAFTY'}))}
    line('crawl','thx',{});
    {const pl=plTxt(filmedAt());if(pl)line('crawl','t',{x:pl,pl:1})}
    line('crawl','t',{x:cpLine(co,by),cp:1});
    line('crawl','t',{x:'The characters and events depicted in this film are fictitious. Any similarity to actual persons, living or dead, is purely coincidental.'});
    return L}

  // the order the cards run in: director first at the end, last at the opening of a feature
  const ENDC=['Directed by','Written by','Produced by','Executive Producers','Director of Photography','Production Designer','Edited by','Music by','Costume Designer','Casting by','Co-Producers','Starring'],OPENC=['','Casting by','Music by','Costume Designer','Edited by','Production Designer','Director of Photography','Executive Producers','Produced by','Written by','Directed by'];
  function newCard(o,s,role,pid){const ln={id:'l'+nid(),s,k:'p',r:role,who:[{pid}]};const L=o.L,O=s==='end'?ENDC:OPENC;
    const at=()=>{if(role==='a film by'){const t=L.findIndex(l=>l.s==='open'&&l.k==='title');if(t>=0)return t}
      else{const k=O.indexOf(role);const i=L.findIndex(l=>l.s===s&&l.k==='p'&&O.indexOf(T(l.r))>k);if(i>=0)return i}
      let j=-1;L.forEach((l,i)=>{if(l.s===s)j=i});if(j>=0)return j+1;const n=L.findIndex(l=>s==='open'||l.s==='crawl'||l.s==='th');return n<0?L.length:n};
    L.splice(at(),0,ln)}
  // keeps the list in step with People: someone new is added where they belong; nobody is ever removed by this
  function sync(o){const P=people();const have=new Set();o.L.forEach(l=>(l.who||[]).forEach(w=>w.pid&&have.add(w.pid)));const nc=new Set(o.nc);let ch=false;
    const ins=(after,ln)=>{const i=after<0?o.L.length:after+1;o.L.splice(i,0,ln);ch=true};
    const lastIn=(pred)=>{let j=-1;o.L.forEach((l,i)=>{if(pred(l))j=i});return j};
    const groupEnd=(hx)=>{const i=o.L.findIndex(l=>l.s==='crawl'&&l.k==='h'&&T(l.x).toLowerCase()===hx.toLowerCase());if(i<0)return -1;let j=i;for(let k=i+1;k<o.L.length;k++){const l=o.L[k];if(l.s!=='crawl'||l.k!=='p')break;j=k}return j};
    const beforeMusic=()=>{const i=o.L.findIndex(l=>l.k==='m'||l.k==='thx');return i<0?lastIn(l=>l.s==='crawl'):i-1};
    for(const p of P){if(have.has(p.id)||nc.has(p.id))continue;
      if(p.kind==='cast'||p.kind==='dp'){const r=p.kind==='cast'?tcase((typeof CAST!=='undefined'&&CAST[p.ck]||{}).ch||''):tcase(p.role||'');let j=groupEnd('Cast');
        if(j<0){const at=o.L.findIndex(l=>l.s==='crawl');const hdr={id:'l'+nid(),s:'crawl',k:'h',x:'Cast'};o.L.splice(at<0?o.L.length:at,0,hdr);j=o.L.indexOf(hdr);ch=true}
        ins(j,{id:'l'+nid(),s:'crawl',k:'p',r,who:[{pid:p.id}],cast:1});have.add(p.id);continue}
      const R=(p.roles||[]).filter(r=>T(r.title));if(!R.length)continue;
      // a key person goes on every card for what they do. When the job had nobody until now, its cards are made where the starting list puts them
      for(const r of R){const w=cardOf(r.title);if(w){const is=l=>l.k==='p'&&(l.s==='end'||l.s==='open')&&(T(l.r)===w||w==='Directed by'&&l.s==='open'&&T(l.r).toLowerCase()==='a film by');const C=o.L.filter(is);ch=true;
          if(C.length)for(const c of C){c.who=c.who||[];if(c.who.some(x=>x.pid===p.id))continue;const typed=c.who.find(x=>!x.pid&&[credName(p),baseName(p)].some(n=>n&&T(n).toLowerCase()===T(x.n).toLowerCase()));if(typed){typed.pid=p.id;delete typed.n}else c.who.push({pid:p.id})}
          else{newCard(o,'end',w,p.id);if(OPENC.includes(w)&&!isShort())newCard(o,'open',w,p.id);if(w==='Directed by')newCard(o,'open','a film by',p.id)}
          continue}
        const d=T(r.dept).toUpperCase()||'OTHER';const hx=dlab(DEPT.includes(d)||d==='CATERING & CRAFTY'?d:'OTHER');let j=groupEnd(hx);
        if(j<0){const at=beforeMusic();const hdr={id:'l'+nid(),s:'crawl',k:'h',x:hx};o.L.splice(at+1,0,hdr);j=o.L.indexOf(hdr);ch=true}
        ins(j,{id:'l'+nid(),s:'crawl',k:'p',r:longRole(w||r.title),who:[{pid:p.id}],d})}
      have.add(p.id)}
    return ch}
  function ensure(){const h=H();if(!h||!canEdit())return;const o=rec();if(!o.L.length){o.L=build();put(o);return}if(sync(o))put(o)}

  // ---------- names and flags
  const whoName=(w,P)=>T(w.n)||credName(P.get(w.pid))||'';
  function formRole(pid){const h=H();if(!h)return '';try{const q=((h.get('ifq')||{}).d||{}).crew||[];const qx=q.find(x=>/crew position/i.test(x.f));if(!qx||!qx.id)return '';const A=h.sens('ifa~'+pid)||{};return T(A[qx.id]||(A.ans||{})[qx.id])}catch(x){return ''}}
  function dprDays(){const h=H();const out=new Map();if(!h)return out;for(const [id,r] of h.records){if(!r||r.x||r.t!=='dpr'||!/^dpr~/.test(id))continue;const d=id.slice(4);let W=[];try{W=GroveDPR.onIt(d)}catch(x){console.error(x)}
      for(const pid of W){if(!out.has(pid))out.set(pid,[]);out.get(pid).push(d)}}
    return out}
  const daysTxt=L=>{const n=[...new Set(L.map(Number))].sort((x,y)=>x-y);if(!n.length)return '';return n.length===1?'Day '+n[0]:n.every((x,i)=>!i||x===n[i-1]+1)?`Days ${n[0]}–${n[n.length-1]}`:'Days '+n.join(', ')};
  function flags(o,P){P=P||pmap();const out=new Map();const add=(lid,f)=>{if(o.clr[f.key]===f.sig)return;if(!out.has(lid))out.set(lid,[]);out.get(lid).push(f)};
    o.L.forEach(l=>{(l.who||[]).forEach((w,i)=>{const p=w.pid&&P.get(w.pid);if(!p)return;
        if(p.kind==='cast'&&!T(p.credit)&&!T(w.n))add(l.id,{key:`conf:${p.id}`,sig:baseName(p),t:'Name to confirm',d:'No credits name on the Info Form, so this is the legal name',fix:'Keep this name',act:'clear'});
        if(T(w.n)&&T(p.credit)&&T(p.credit)!==T(w.n)&&T(p.credit)!==T(w.fv))add(l.id,{key:`name:${l.id}:${i}`,sig:T(p.credit),t:'Name differs from form',d:'Form: '+T(p.credit),fix:'Use the form’s name',act:`name:${i}`});
        if(l.k==='p'&&!l.cast&&p.kind!=='cast'){const fr=formRole(p.id);if(fr&&fr.toLowerCase()!==T(l.r).toLowerCase()&&!titles(p).some(t=>t.toLowerCase()===fr.toLowerCase()||longRole(t).toLowerCase()===fr.toLowerCase()))add(l.id,{key:`role:${l.id}`,sig:fr,t:'Role differs from form',d:'Form: '+fr,fix:'Use the form’s role',act:'role:'+fr})}})});
    if(cpNone())o.L.filter(isCp).forEach(l=>add(l.id,{key:'cp',sig:'none',t:'Needs an owner',d:'© Line',fix:'Owner in Rights',act:'rights'}));
    const D=dprDays();o.nc.forEach(pid=>{const L=D.get(pid);if(L&&L.length&&P.has(pid))add('nc:'+pid,{key:`dpr:${pid}`,sig:L.slice().sort().join(','),t:'Worked with no credit',d:'On the DPRs for '+daysTxt(L),fix:'Restore',act:'restore'})});
    return out}

  // ---------- what was promised (met when the wording is close)
  const words=s=>String(s||'').toLowerCase().replace(/[“”"'’.,:;!()]/g,' ').split(/\s+/).filter(w=>w&&!['the','and','of','a','an','by','to','for','in','with','from','special','thanks'].includes(w));
  function close(x,y){const A=words(x),B=words(y);if(!A.length||!B.length)return false;const a=A.join(' '),b=B.join(' ');if(a===b)return true;if(Math.min(A.length,B.length)>=2&&(a.includes(b)||b.includes(a)))return true;const s=new Set(A);const n=B.filter(w=>s.has(w)).length;return n/Math.max(A.length,B.length)>=0.5}
  // rec 117: the exact credit line that meets a promise. k: 'exact' the wording is there · 'close' only something like it is
  const linesOf=(o,P)=>o.L.map(l=>l.k==='p'?{l,t:[T(l.r),(l.who||[]).map(w=>whoName(w,P)).filter(Boolean).join(', ')].filter(Boolean).join(' · ')}:l.k==='t'||l.k==='h'?{l,t:lx(l)}:null).filter(x=>x&&T(x.t));
  const nw=s=>words(s).join(' ');
  function meets(L,w,has){const N=words(has||w);if(!N.length)return null;const all=L.find(x=>{const W=new Set(words(x.t));return N.every(y=>W.has(y))});if(all)return {k:'exact',t:all.t};if(has)return null;const c=L.find(x=>close(x.t,w));return c?{k:'close',t:c.t}:null}
  // the one count of what waits on Credits (Dec 21, P17): the stage badge is these two numbers added, the Credit List shows both
  const flagN=(o,P)=>new Set([...flags(o,P).values()].flat().map(z=>z.key)).size;
  const unmetN=(o,P)=>promises(o,P).filter(x=>!o.pdis[x.key]&&!x.met).length;
  function promises(o,P){P=P||pmap();const h=H();const out=[];const LN=linesOf(o,P);const any=w=>meets(LN,w,w);const near=w=>meets(LN,w);const hasM=o.L.some(l=>l.k==='m');
    // CR7: a memo promises the credit typed on it, or, once it is sent, the person's printed name from People that it carried
    if(h)for(const [id,r] of h.records){if(!r||r.x||!/^clr~dm~/.test(id)||!r.d)continue;const pid=id.slice(7);const c=window.GroveClear&&GroveClear.memoCredit?GroveClear.memoCredit(pid):null;if(!c)continue;const w=T(c.w),p=P.get(pid);if(!p)continue;
      const mine=o.L.filter(l=>l.k==='p'&&(l.who||[]).some(x=>x.pid===pid)),M=linesOf({L:mine},P);const nm=c.nm||[credName(p),baseName(p)].some(n=>n&&close(n,w));const nmOf=l=>(l.who||[]).filter(x=>x.pid===pid).map(x=>whoName(x,P))[0]||'';const at=l=>(M.find(z=>z.l===l)||{}).t||T(l.r);
      const met=(()=>{const x=mine.find(l=>nw(nm?nmOf(l):l.r)===nw(w)||!c.nm&&nw(l.r)===nw(w));if(x)return {k:'exact',t:at(x)};const all=!c.nm&&meets(M,w,w);if(all)return all;const y=mine.find(l=>close(nm?nmOf(l):l.r,w));return y?{k:'close',t:at(y)}:null})();
      out.push({key:'dm:'+pid,from:'Deal memo',who:`${(p.roles||[])[0]?longRole(p.roles[0].title)+' · ':''}${credName(p)}`,w:`“${w}”`,met,add:{k:'dm',pid,w,nm:nm?1:0}})}
    try{const Lx=typeof LOCS!=='undefined'?LOCS:{};for(const [n,x] of Object.entries(Lx)){if((x.stage||'')!=='Locked')continue;const own=T(String(x.contact||'').split(/\s*·\s*/)[0]);const w=own&&!/^\(?\d/.test(own)?`${own} and ${n}`:n;
      out.push({key:'loc:'+n,from:'Location agreement',who:n,w:'Thanks: '+w,met:any(n),add:{k:'th',x:w}})}}catch(x){}
    if(h)for(const r of h.all('nd')){const d=r.d||{};if(d.src!=='borrow'||!T(d.from)||d.cut)continue;const k='nd:'+T(d.from).toLowerCase();if(out.some(z=>z.key===k))continue;out.push({key:k,from:'Borrowed',who:T(d.from),w:'Thanks',met:any(T(d.from)),add:{k:'th',x:T(d.from)}})}
    for(const p of music())if(T(p.lw))out.push({key:'mu:'+p.n,from:'Music license',who:p.n,w:T(String(p.lw).split(/\n+/).map(T).filter(Boolean).join(' / ')),...(()=>{const w=T(String(p.lw).split(/\n+/).map(T).filter(Boolean).join(' '));const score=p.src==='Original score',ok=!score&&(p.st===3||p.st==null);
      // met by this song's own lines (they print once it's cleared), or by the words typed anywhere else in the list
      return {met:hasM&&ok?{k:'exact',t:songLines(p).join(' / ')}:any(w),add:score||hasM&&!ok?{k:'t',x:w}:{k:'m'},...(!score&&!ok?{wait:p.stx||'Not Cleared'}:{})}})()});
    try{const f=h&&h.sens('bbf');for(const s of (f&&f.src)||[]){if(!T(s.name)||!['GRANT','SPONSOR','INVESTOR','IN-KIND'].includes(s.kind))continue;const w=`Made with support from ${T(s.name)}`;out.push({key:'fin:'+s.id,from:'Financing Plan',who:T(s.name),w:`“${w}”`,met:any(T(s.name)),add:{k:'t',x:w}})}}catch(x){}
    try{if(window.GroveBBCash&&h&&h.sensCan&&h.sensCan('money','v')){const K=GroveBBCash.backers();if(K.on.length){const w=`${K.thanks||'With thanks to our backers'}: ${K.on.map(b=>b.n).join(', ')}`;out.push({key:'fin:backers',from:'Financing Plan · Backers',who:`${K.on.length} backer${K.on.length===1?'':'s'}`,w:`“${K.thanks||'With thanks to our backers'}” + names`,met:any(K.on[0].n),add:{k:'t',x:w}})}}}catch(x){}
    try{for(const s of (window.GrovePlace?GrovePlace.credits():[]))out.push({key:'pl:'+s.id,from:'Placement',who:s.who,w:`“${s.w}”`,met:near(s.w),add:{k:'t',x:s.w}})}catch(x){}
    try{for(const s of (window.GroveRights?GroveRights.basedOn():[]))out.push({key:'rt:'+s.id,from:'Rights · Based on',who:s.who,w:`“${s.w}”`,met:near(s.w),add:{k:'t',x:s.w}})}catch(x){}
    let ag=settings().agreement||'';try{if(!ag){const b=h.sens('bb');if(b&&b.setup&&b.setup.ag)ag=b.setup.ag}}catch(x){}
    if(ag==='SPA')out.push({key:'union:spa',from:'SAG-AFTRA Short Project',who:'SAG-AFTRA',w:'“Special thanks to SAG-AFTRA.” + logo',met:any('SAG-AFTRA'),add:{k:'t',x:'Special thanks to SAG-AFTRA.'}});
    for(const q of o.req)if(T(q.w))out.push({key:'req:'+q.id,from:'Your requirement',who:T(q.who)||'',w:`${q.place?q.place+': ':''}“${T(q.w)}”`,met:near(q.w),add:{k:'req',id:q.id},req:q});
    // a close match asks her to accept it once; if the line changes it asks again
    for(const x of out){const m=x.met;x.line=m?m.t:'';x.near=!!(m&&m.k==='close'&&(o.pok||{})[x.key]!==m.t);x.met=!!m}
    return out}
  function logos(o){const L=o.req.filter(q=>q.logo&&T(q.w)).map(q=>({key:'req:'+q.id,n:T(q.lg)||T(q.who)||T(q.w)}));let ag=settings().agreement||'';try{if(!ag){const b=H().sens('bb');if(b&&b.setup&&b.setup.ag)ag=b.setup.ag}}catch(x){}
    if(ag==='SPA')L.unshift({key:'union:spa',n:'SAG-AFTRA logo'});return L.map(x=>Object.assign(x,o.lg[x.key]||{}))}

  // the © line reads the Rights owner and the year of the first public screening (the current year until then). It follows
  // them until she retypes it (agreed Dec 12, 1:45 PM).
  const producedBy=()=>people().filter(p=>titles(p).some(t=>cardOf(t)==='Produced by')).map(credName).filter(Boolean).join(', ');
  // PD42 (hers, Dec 27): nobody to name (no owner in Rights, no company, no Produced By): the line waits in the Credit List and isn't printed
  const cpNone=()=>{let ow='';try{ow=window.GroveRights?T(GroveRights.owner().n):''}catch(x){}return !(ow||T(settings().company)||producedBy())};
  function cpLine(co,by){let ow='';try{ow=window.GroveRights?T(GroveRights.owner().n):''}catch(x){}let y=null;try{y=window.GroveRights?GroveRights.firstYear():null}catch(x){}
    const owner=ow||co||(by?by('Produced by').map(credName).join(', '):producedBy());return `© ${y||new Date().getFullYear()}${owner?' '+owner:''}. All rights reserved.`}
  const isCp=l=>l.k==='t'&&!l.cpx&&(l.cp||/^© \d{4}\b.*All rights reserved\.$/.test(T(l.x)));
  // PD43: the places it was filmed: where the scenes on the schedule are, by their locations' addresses. It follows them until it's retyped.
  // A list signed before Dec 27 keeps the words it was signed with
  const ST2={AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',DC:'District of Columbia',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming'};
  const plTxt=L=>L.length?'Filmed on location in '+L.join(' and '):'';
  const plSet=()=>(doc().places||[]).filter(x=>x.city||x.state);const plName=x=>[x.city,x.state].filter(Boolean).join(', ');
  function filmedAt(){const S0=plSet(),out=[];let used=[];try{const on=new Set();for(const d of Object.keys(BOARD))for(const r of dayBoard()[d]||[])if(r.t==='STRIP'&&S[r.sc]&&S[r.sc].loc)on.add(S[r.sc].loc);used=[...on]}catch(x){}
    const add=t=>{if(t&&!out.includes(t))out.push(t)};const nyc=/^(new york( city)?|nyc|manhattan|brooklyn|queens|bronx|the bronx|staten island)$/i;
    for(const n of used){const a0=T((LOCS[n]||{}).address);const m=/(?:^|,)\s*([A-Za-z][A-Za-z .'’-]*?)\s*,\s*([A-Z]{2})\b(?:\s+\d{5}(?:-\d{4})?)?\s*(?:,\s*(?:USA|United States))?\s*$/.exec(a0);
      const has=x=>!!T(x.city)&&new RegExp('(^|[\\s,])'+T(x.city).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[\\s,])','i').test(a0);
      const hit=S0.find(has)||(m&&S0.find(x=>nyc.test(m[1])&&m[2]==='NY'&&nyc.test(T(x.city)))||m&&S0.find(x=>!T(x.city)&&[m[2],ST2[m[2]]].some(z=>z&&z.toLowerCase()===T(x.state).toLowerCase())));
      if(hit)add(plName(hit));else if(m&&ST2[m[2]])add(m[1].trim()+', '+ST2[m[2]])}
    return out.length?out:S0.map(plName)}
  const plWas=()=>plTxt(plSet().map(plName));
  const isPl=l=>l.k==='t'&&!l.plx&&(l.pl||!!T(l.x)&&T(l.x)===plWas());
  const plOld=()=>{const v=rec().v;const z=v[v.length-1];return !!(z&&z.P&&z.D&&!z.pl)};
  const lx=l=>isCp(l)?cpLine(T(settings().company)):isPl(l)&&!plOld()?plTxt(filmedAt())||T(l.x):T(l.x);
  // ---------- the list as it reads (what Preview, prints and exports use)
  // festival version: opening titles, end cards and the copyright line start in; everything else starts out
  const inF=(o,l)=>{const f=o.fv||{};return l.id in f?!!f[l.id]:(l.s==='open'||l.s==='end'||isCp(l))};
  // CR14 (hers, Dec 27): the Credit List shows every song in the cut with its tag; what is printed, exported or signed holds only the
  // cleared ones. A version signed before then was signed on the full list (no mu mark), so it is still compared with the full list
  const songsIn=all=>musicLines().filter(m=>all||!m.tag);
  function model(o,P,fest){o=o||rec();P=P||pmap();const live0=l=>l.k!=='p'||!(l.who||[]).length||(l.who||[]).some(w=>!w.pid||P.has(w.pid));const live=fest?l=>live0(l)&&inF(o,l):live0;
    // the heading over the songs. A list signed before it was added still reads the way it was signed (no mh mark), until it changes
    const v0=o.v[o.v.length-1],noH=!!(v0&&v0.P&&v0.D&&!v0.mh&&vstate(o,P).locked),noC=cpNone()&&!(v0&&v0.P&&v0.D&&!v0.cn&&vstate(o,P).locked);
    const one=l=>{if(l.k==='title')return {k:'title',x:T(l.x)||title()};if(l.k==='p')return {k:'p',r:T(l.r),n:(l.who||[]).filter(w=>!w.pid||P.has(w.pid)).map(w=>whoName(w,P)).filter(Boolean)};
      if(l.k==='m')return {k:'m',L:songsIn().map(({t,l})=>({t,l}))};if(l.k==='thx')return {k:'thx',L:thanks(o).map(x=>x.x)};return {k:l.k,x:lx(l)}};
    const sec=s=>o.L.filter(l=>l.s===s&&live(l)&&!(noC&&isCp(l))).map(one).filter(x=>!(x.k==='p'&&!x.n.length&&!x.r)&&!(x.k==='m'&&!x.L.length)&&!(x.k==='thx'&&!x.L.length));
    const crawl=sec('crawl');if(!noH)crawl.forEach((x,i)=>{const b=crawl[i-1];if(x.k==='m'&&!(b&&b.k==='h'&&T(b.x).toLowerCase()==='music'))x.h=1});
    return {open:sec('open'),end:sec('end'),crawl}}
  function thanks(o){const L=o.L.filter(l=>l.s==='th');return o.thOrd?L:L.slice().sort((x,y)=>T(x.x).localeCompare(T(y.x)))}
  const lineTxt=x=>x.k==='p'?`${x.r}\t${x.n.join(', ')}`:x.k==='m'?(x.h?'MUSIC\n':'')+x.L.map(m=>[m.t,...m.l].join('\n')).join('\n\n'):x.k==='thx'?['Special Thanks',...x.L].join('\n'):x.k==='h'?x.x.toUpperCase():x.x;
  function snap(o,P,all){P=P||pmap();const out=[];for(const s of ['open','end','crawl','th'])o.L.filter(l=>l.s===s).forEach(l=>{let t='';
      if(l.k==='p')t=`${T(l.r)} · ${(l.who||[]).filter(w=>!w.pid||P.has(w.pid)).map(w=>whoName(w,P)).join(', ')}`;else if(l.k==='title')t='TITLE '+(T(l.x)||title());else if(l.k==='m')t='MUSIC '+songsIn(all).map(m=>[m.t,...(m.l||[])].join(' / ')).join(' | ');else if(l.k==='thx')t='THANKS '+thanks(o).map(x=>T(x.x)).join(' | ');else t=lx(l);
      out.push({id:l.id,s,t})});return out}
  const SECN={open:'Opening titles',end:'End cards',crawl:'Crawl',th:'Thanks'};
  function vstate(o,P){const V=o.v;const last=V[V.length-1];const signed=last&&last.P&&last.D;const cur=snap(o,P,!!last&&!last.mu);
    const old=v=>(v.snap||[]).some(x=>x.t==='MUSIC'||x.t==='THANKS');const norm=(L,v)=>old(v)?L.map(x=>/^MUSIC /.test(x.t)?Object.assign({},x,{t:'MUSIC'}):/^THANKS /.test(x.t)?Object.assign({},x,{t:'THANKS'}):x):L;const sameAs=v=>v&&JSON.stringify(v.snap)===JSON.stringify(norm(cur,v));let dif=null;
    if(signed&&!sameAs(last)){const was=new Map(last.snap.map(x=>[x.id,x]));dif={rows:[],tag:new Map()};for(const x of norm(cur,last)){const w=was.get(x.id);if(!w){dif.rows.push(['Added',x]);dif.tag.set(x.id,'Added')}else{if(w.t!==x.t||w.s!==x.s){dif.rows.push(['Changed',x,w]);dif.tag.set(x.id,'Changed')}was.delete(x.id)}}for(const w of was.values())dif.rows.push(['Removed',w])}
    return {last,signed:!!signed,locked:!!signed&&sameAs(last),dif,cur,moved:!!last&&!signed&&!sameAs(last)}}

  // ---------- page
  let ver='full',fvTip=false;let sec='crawl',why=new Set(),allWhy=false,ncOpen=false,pdOpen=false,add=null,prev=null,editReq=null;
  const open={open:true,end:false,crawl:true,th:true};
  const btn=(l,on,o)=>`<button type="button" class="cr-btn${o&&o.or?' o':''}${o&&o.cls?' '+o.cls:''}" ${o&&o.dis?'disabled':''} ${o&&o.al?`aria-label="${e(o.al)}"`:''} onclick="${on}">${l}</button>`;
  function topHTML(h1,o,right,sum){return `<div class="cr-top"><h1>${h1}</h1>${chip(o)}<div class="sp">${right||''}</div></div>${sum||''}`}
  function chip(o){const V=vstate(o);if(V.locked)return `<span class="cr-st s">v${V.last.n} signed ${e(longD(Math.max(V.last.P.at,V.last.D.at)))}</span>`;if(V.signed)return `<span class="cr-st">Changed since v${V.last.n}</span>`;return V.last&&(V.last.P||V.last.D)?`<span class="cr-st">v${V.last.n} · signing</span>`:`<span class="cr-st">Draft</span>`}
  function listHTML(){const o=rec(),P=pmap(),ed=canEdit(),F=flags(o,P),V=vstate(o,P),fest=ver==='fest',M=model(o,P,fest);
    const nF=new Set([...F.values()].flat().map(z=>z.key)).size;const nC=M.crawl.reduce((s,x)=>s+(x.k==='p'?Math.max(1,x.n.length):x.k==='m'?x.L.length:x.k==='thx'?x.L.length:1),0);
    const sum=`<div class="cr-sum"><span><b>${M.open.length}</b>opening cards</span><span><b>${M.end.length}</b>end cards</span><span><b>${nC}</b>crawl lines</span>
      ${fest?`<span class="cr-fvh">festival version<button type="button" class="cr-i${fvTip?' on':''}" aria-label="What the festival version is" onclick="GroveCredits.fvTip()">i</button></span>`:`<span><label class="cr-len"><input aria-label="Credits length (min:sec)" ${ed?'':'disabled'} value="${e(msS(o.len))}" placeholder="00:00" onchange="GroveCredits.len(this.value)"><span>credits length (min:sec)</span></label></span>`}
      ${nF?`<button type="button" class="cr-bad" data-key="crNeed" onclick="GroveCredits.whyAll()"><b>${nF}</b>need${nF===1?'s':''} something</button>`:''}${(()=>{const nP=unmetN(o,P);return nP?`<button type="button" class="cr-bad" onclick="go('Promised')"><b>${nP}</b>promised, not in yet</button>`:''})()}</div>`;
    const tog=`<div class="cr-ver" role="tablist">${[['full','Full'],['fest','Festival']].map(([k,l])=>`<button type="button" role="tab" class="${ver===k?'on':''}" onclick="GroveCredits.ver('${k}')">${l}</button>`).join('')}</div>`;
    const right=tog+btn('Preview','GroveCredits.preview()')+`<span class="cr-exw">${btn('Export ▾','GroveCredits.exp()',{or:1})}${expOpen?`<div class="cr-menu">${(()=>{const X=[['docx','Word (.docx)'],['pdf','PDF'],['txt','Text (.txt)'],['copy','Copy text']];const L=(kd,pre,dis)=>X.map(([k,l])=>`<button type="button" ${dis?'disabled title="Both Sign First" style="opacity:1;border:1.5px dashed #111;cursor:default"':''} onclick="GroveCredits.out('${kd}','${k}')">${pre}${l}</button>`).join('');return fest?L('fest',''):V.locked?L('final',''):L('draft','Draft · ')+L('final','Final · ',1)})()}</div>`:''}</span>`;
    const bar=(window.GrovePost&&GrovePost.lockBar?GrovePost.lockBar():'')+(V.dif?difBar(o,V,true):'');
    const tipH=fest&&fvTip?`<div class="cr-tip">About 5 to 15 seconds, major people only.</div>`:'';
    return topHTML('Credit List',o,right,sum)+tipH+bar+['open','end','crawl','th'].map(s=>secHTML(s,o,P,F,V,ed)).join('')+ncHTML(o,P,F,ed)}
  function secHTML(s,o,P,F,V,ed){const L=s==='th'?thanks(o):o.L.filter(l=>l.s===s);const live=L.filter(l=>l.k!=='p'||!(l.who||[]).length||(l.who||[]).some(w=>!w.pid||P.has(w.pid)));
    const fest=ver==='fest';const thIn=fest&&o.L.some(l=>l.k==='thx'&&inF(o,l));const cL=fest?(s==='th'?(thIn?live:[]):live.filter(l=>inF(o,l))):live;
    const cnt=s==='crawl'?`${cL.filter(l=>l.k==='p').length} credits`:s==='th'?String(cL.length):`${cL.length} card${cL.length===1?'':'s'}`;
    const rows=live.map(l=>rowHTML(l,o,P,F,V,ed)).join('');
    const addRow=ed?`<tr class="cr-addr"><td></td><td></td><td colspan="3"><div class="cr-adds">${s==='th'?`<input class="cr-in add" aria-label="Add thanks" placeholder="+ Thanks" onchange="GroveCredits.addLine('th',this.value)">`:`<input class="cr-in add" aria-label="Add a credit in ${SECN[s]}" placeholder="${s==='crawl'?'+ Credit (role)':'+ Card (role)'}" onchange="GroveCredits.addLine('${s}',this.value)">${s==='crawl'?`<button type="button" class="cr-a" onclick="GroveCredits.addLine('crawl','','h')">+ Heading</button>`:''}<button type="button" class="cr-a" onclick="GroveCredits.addLine('${s}','','t')">+ Line of text</button>${s!=='crawl'&&!o.L.some(l=>l.k==='title')?`<button type="button" class="cr-a" onclick="GroveCredits.addLine('${s}','','title')">+ Title card</button>`:''}`}</div></td></tr>`:'';
    return `<details class="cr-g" data-sec="${s}" ${open[s]?'open':''} ontoggle="GroveCredits.fold('${s}',this.open)"><summary><span class="car">›</span><b>${SECN[s]}</b><span class="cnt">${cnt}</span></summary>
      <table class="cr-t" data-sec="${s}"><colgroup><col style="width:8px"><col style="width:28px"><col class="cr-cr"><col><col style="width:40px"></colgroup><tbody>${rows||`<tr class="cr-empty" data-sec="${s}"><td></td><td></td><td colspan="3">${s==='th'?'Nobody yet':'Nothing here'}</td></tr>`}${addRow}</tbody></table></details>`}
  function rowHTML(l,o,P,F,V,ed){const f=F.get(l.id)||[];const bad=f.length?' bad':'';const tag=V.dif&&V.dif.tag.get(l.id);const tg=tag?`<span class="cr-new">${tag}</span>`:'';const dis=ed?'':'disabled';
    const fest=ver==='fest';const fin=fest&&l.s!=='th'?inF(o,l):true;
    const h=fest?(l.s==='th'?'<td></td>':`<td class="cr-hc"><input type="checkbox" class="cr-fv" aria-label="In the festival version" ${fin?'checked':''} ${ed?'':'disabled'} onchange="GroveCredits.fv('${l.id}',this.checked)"></td>`):ed?`<td class="cr-hc"><span class="cr-h" data-drag="${l.id}" title="Drag" aria-label="Drag">⠿</span></td>`:'<td></td>';
    const x=ed?`<td class="cr-xc"><button type="button" class="cr-x" aria-label="Remove" onclick="GroveCredits.del('${l.id}',this)">✕</button></td>`:'<td></td>';
    const edge=`<td class="cr-e${bad}" ${f.length?`onclick="GroveCredits.why('${l.id}')"`:''}></td>`;let r='';
    if(l.k==='title')r=`<tr class="cr-r cr-ti" data-id="${l.id}">${edge}${h}<td colspan="2"><span class="cr-tt">Title</span><input class="cr-in tt" ${dis} aria-label="Title card" value="${e(T(l.x)||title())}" onchange="GroveCredits.text('${l.id}',this.value)">${tg}</td>${x}</tr>`;
    else if(l.k==='h')r=`<tr class="cr-r cr-hd" data-id="${l.id}">${edge}${h}<td colspan="2"><input class="cr-in hh" ${dis} aria-label="Heading" value="${e(l.x||'')}" placeholder="Heading" onchange="GroveCredits.text('${l.id}',this.value)">${tg}</td>${x}</tr>`;
    else if(l.k==='t')r=`<tr class="cr-r" data-id="${l.id}">${edge}${h}<td colspan="2"><input class="cr-in" ${dis} aria-label="Line of text" value="${e(lx(l)||'')}" placeholder="Line of text" onchange="GroveCredits.text('${l.id}',this.value)">${tg}</td>${x}</tr>`;
    else if(l.k==='m'){const M=musicLines();r=`<tr class="cr-r cr-mu" data-id="${l.id}">${edge}${h}<td colspan="2"><div class="cr-ml"><span class="cr-tt d">Music</span>${M.length?M.map(m=>`<div><b>${e(m.t)}</b>${m.tag?`<span class="cr-tag no">${e(m.tag)}</span>`:''}${m.l.map(z=>`<span>${e(z)}</span>`).join('')}</div>`).join(''):'<div>No licensed songs in the cut</div>'}<button type="button" class="cr-a" onclick="GroveShell.tool('clear','Music')">Open in Music</button>${tg}</div></td><td></td></tr>`}
    else if(l.k==='thx'){const L=thanks(o);r=`<tr class="cr-r cr-mu" data-id="${l.id}">${edge}${h}<td colspan="2"><span class="cr-tt d">Thanks</span>${L.length?e(L.map(z=>T(z.x)).join(' · ')):'Nobody yet'}${tg}</td><td></td></tr>`}
    else{const W=(l.who||[]).map((w,i)=>({w,i})).filter(z=>!z.w.pid||P.has(z.w.pid));
      const names=W.map(({w,i})=>`<input class="cr-in nm" ${dis} list="crPpl" aria-label="Name" value="${e(whoName(w,P))}" size="${Math.max(6,whoName(w,P).length+1)}" onchange="GroveCredits.name('${l.id}',${i},this.value)">`).join('');
      const plus=ed&&l.s!=='th'?(add===l.id?`<input class="cr-in nm add" id="crAddN" list="crPpl" aria-label="Add a name" placeholder="Name" onkeydown="if(event.key==='Enter')this.blur();else if(event.key==='Escape')GroveCredits.addName('${l.id}','')" onchange="if(this.value.trim())GroveCredits.addName('${l.id}',this.value)" onblur="if(this.isConnected&&this.value.trim())GroveCredits.addName('${l.id}',this.value)">`:`<button type="button" class="cr-pl" aria-label="Add a name" onclick="GroveCredits.plus('${l.id}')">+</button>`):'';
      r=`<tr class="cr-r" data-id="${l.id}">${edge}${h}<td class="cr-role"><input class="cr-in" ${dis} aria-label="Role" value="${e(l.r||'')}" placeholder="${l.s==='open'||l.s==='end'?'':'Role'}" onchange="GroveCredits.role('${l.id}',this.value)">${tg}</td><td class="cr-nm">${names}${plus}</td>${x}</tr>`}
    if(fest&&(l.s==='th'?!o.L.some(z=>z.k==='thx'&&inF(o,z)):!fin))r=r.replace('<tr class="cr-r','<tr class="cr-r cr-off');
    if(f.length&&(allWhy||why.has(l.id)))r+=`<tr class="cr-why"><td colspan="5">${f.map(z=>`<div><b>${e(z.t)}</b><span>${e(z.d)}</span>${ed?btn(e(z.fix),`GroveCredits.fix('${l.id}',${a(z.key)},${a(z.act)})`)+btn('Clear',`GroveCredits.clear(${a(z.key)},${a(z.sig)})`):''}</div>`).join('')}</td></tr>`;
    return r}
  function ncHTML(o,P,F,ed){const L=o.nc.filter(pid=>P.has(pid));if(!L.length)return '';
    return `<details class="cr-g" ${ncOpen?'open':''} ontoggle="GroveCredits.ncFold(this.open)"><summary><span class="car">›</span><b>Not credited</b><span class="cnt">${L.length}</span></summary><table class="cr-t"><colgroup><col style="width:8px"><col style="width:28px"><col class="cr-cr"><col><col style="width:90px"></colgroup><tbody>
      ${L.map(pid=>{const p=P.get(pid);const f=F.get('nc:'+pid)||[];const k='nc:'+pid;return `<tr class="cr-r">${`<td class="cr-e${f.length?' bad':''}" ${f.length?`onclick="GroveCredits.why('${k}')"`:''}></td>`}<td></td><td class="cr-role">${e(p.kind==='cast'?tcase((typeof CAST!=='undefined'&&CAST[p.ck]||{}).ch||''):titles(p).map(longRole).join(' / ')||tcase(p.role||''))}</td><td class="cr-nm"><b>${e(credName(p))}</b></td><td>${ed?btn('Restore',`GroveCredits.restore('${pid}')`):''}</td></tr>
        ${f.length&&(allWhy||why.has(k))?`<tr class="cr-why"><td colspan="5">${f.map(z=>`<div><b>${e(z.t)}</b><span>${e(z.d)}</span>${ed?btn('Restore',`GroveCredits.restore('${pid}')`)+btn('Clear',`GroveCredits.clear(${a(z.key)},${a(z.sig)})`):''}</div>`).join('')}</td></tr>`:''}`}).join('')}</tbody></table></details>`}
  function difBar(o,V,list){const n=t=>V.dif.rows.filter(r=>r[0]===t).length;const parts=[['Added',n('Added')],['Changed',n('Changed')],['Removed',n('Removed')]].filter(x=>x[1]).map(x=>`${x[1]} ${x[0].toLowerCase()}`).join(' · ');
    return `<div class="cr-bar"><div class="cr-bh"><b>Changed since v${V.last.n} was signed</b><span>${parts}</span></div>${list?'':`<table class="cr-dt"><tbody>${V.dif.rows.map(([k,x,w])=>`<tr><td class="cr-k ${k[0].toLowerCase()}">${k}</td><td><b>${SECN[x.s]||''}</b> · ${e(x.t)}${w&&w.t!==x.t?` <span class="cr-was">was ${e(w.t)}</span>`:''}</td></tr>`).join('')}</tbody></table>`}
      ${canEdit()&&!list?'':''}${list?btn('Open Sign-Off',"GroveCredits.go('Sign-Off')"):''}</div>`}

  // ---------- Promised
  function promisedHTML(){const o=rec(),P=pmap(),ed=canEdit();const L=promises(o,P);const on=L.filter(x=>!o.pdis[x.key]),off=L.filter(x=>o.pdis[x.key]);const miss=on.filter(x=>!x.met).length;const G=logos(o);
    const row=x=>`<tr class="cr-r"><td class="cr-e${x.met?'':' bad'}"></td><td>${e(x.from)}</td><td><b>${e(x.who)}</b></td><td>${e(x.w)}${x.met?`<div class="cr-was">In the List: <b>${e(x.line)}</b></div>`:''}</td><td class="cr-pt">${x.near&&ed?btn('Accept',`GroveCredits.pok(${a(x.key)},${a(x.line)})`,{or:1}):x.met?'<span class="cr-tag ok">In the list</span>':`<span class="cr-tag no">${x.wait?e(x.wait):'Not Met'}</span>${x.wait?btn('Open in Music',"GroveShell.tool('clear','Music')"):ed?btn('Add to list',`GroveCredits.padd(${a(x.key)})`):''}`}${x.req&&ed?btn('Edit',`GroveCredits.reqEd('${x.req.id}')`):''}${ed?`<button type="button" class="cr-x" aria-label="Not owed" title="Not owed" onclick="GroveCredits.pdis(${a(x.key)},1)">✕</button>`:''}</td></tr>`;
    const sum=`<div class="cr-sum"><span><b>${on.length}</b>promised</span><span><b>${on.length-miss}</b>in the list</span>${miss?`<span class="cr-bad"><b>${miss}</b>missing</span>`:''}</div>`;
    let h=topHTML('Promised',o,ed?btn('+ Requirement','GroveCredits.reqAdd()',{or:1}):'',sum);
    if(editReq){const q=o.req.find(z=>z.id===editReq);if(q)h+=reqForm(q)}
    h+=`<details class="cr-g" open><summary><span class="car">›</span><b>Promised</b><span class="cnt">${on.length}</span></summary>${on.length?`<table class="cr-t cr-pr"><colgroup><col style="width:8px"><col style="width:170px"><col style="width:26%"><col><col style="width:250px"></colgroup><thead><tr><th></th><th>From</th><th>Who</th><th>Wording</th><th></th></tr></thead><tbody>${on.map(row).join('')}</tbody></table>`:'<div class="cr-none">Nothing promised yet</div>'}</details>`;
    if(G.length)h+=`<details class="cr-g" open><summary><span class="car">›</span><b>Logos</b><span class="cnt">${G.length}</span></summary><table class="cr-t"><colgroup><col style="width:8px"><col><col style="width:170px"><col style="width:200px"></colgroup><tbody>${G.map(g=>`<tr class="cr-r"><td class="cr-e${g.f&&g.p?'':' bad'}"></td><td><b>${e(g.n)}</b></td><td><label class="cr-ck"><input type="checkbox" ${ed?'':'disabled'} ${g.f?'checked':''} onchange="GroveCredits.logo(${a(g.key)},'f',this.checked)">File in hand</label></td><td><label class="cr-ck"><input type="checkbox" ${ed?'':'disabled'} ${g.p?'checked':''} onchange="GroveCredits.logo(${a(g.key)},'p',this.checked)">Permission in hand</label></td></tr>`).join('')}</tbody></table></details>`;
    if(off.length)h+=`<details class="cr-g" ${pdOpen?'open':''} ontoggle="GroveCredits.pdFold(this.open)"><summary><span class="car">›</span><b>Not owed</b><span class="cnt">${off.length}</span></summary><table class="cr-t"><tbody>${off.map(x=>`<tr class="cr-r"><td class="cr-e"></td><td>${e(x.from)}</td><td><b>${e(x.who)}</b></td><td>${e(x.w)}</td><td>${ed?btn('Restore',`GroveCredits.pdis(${a(x.key)},0)`):''}</td></tr>`).join('')}</tbody></table></details>`;
    return h}
  const PLACES=['Opening titles','End cards','Crawl','Thanks'];
  function reqForm(q){return `<div class="cr-card cr-req"><div class="cr-rq"><label class="w"><span>Wording</span><input class="cr-f" aria-label="Wording" value="${e(q.w||'')}" onchange="GroveCredits.reqSet('${q.id}','w',this.value)"></label>
      <label><span>Placement</span><select class="cr-f" aria-label="Placement" onchange="GroveCredits.reqSet('${q.id}','place',this.value)">${['',...PLACES].map(p=>`<option ${p===(q.place||'')?'selected':''}>${p}</option>`).join('')}</select></label>
      <label><span>Who asked</span><input class="cr-f" aria-label="Who asked" value="${e(q.who||'')}" onchange="GroveCredits.reqSet('${q.id}','who',this.value)"></label>
      <label class="cr-ck b"><input type="checkbox" ${q.logo?'checked':''} onchange="GroveCredits.reqSet('${q.id}','logo',this.checked)">Logo</label>${q.logo?`<label><span>Logo</span><input class="cr-f" aria-label="Logo" value="${e(q.lg||'')}" onchange="GroveCredits.reqSet('${q.id}','lg',this.value)"></label>`:''}</div>
      <div class="cr-rb">${btn('Delete',`GroveCredits.reqDel('${q.id}',this)`)}${btn('Done',"GroveCredits.reqEd(null)",{or:1})}</div></div>`}

  // ---------- Sign-Off
  function signHTML(){const o=rec(),P=pmap(),ed=canEdit();const V=vstate(o,P);const h0=H();const mr=String((h0&&h0.member&&h0.member()&&h0.member().r)||'');
    const isP=GroveSign.asProd(h0);const isD=GroveSign.holds(mr,'Director');
    const cur=V.last&&!V.signed?V.last:null;const openN=flagN(o,P),missN=unmetN(o,P);const next=V.last?(V.signed?V.last.n+1:V.last.n):1;
    let h=topHTML('Sign-Off',o,'');if(V.dif)h+=difBar(o,V,false);
    const box=(role,k,s,was)=>`<div class="cr-sg"><div class="l">${role}${was?` · <span class="cr-bad">Signed v${was} · Changed Since</span>`:''}</div>${s?`<div class="s">${s.img?`<img alt="" src="${e(s.img)}">`:e(s.n)}</div><div class="d">${e(s.n)} · ${e(longD(s.at))} · ${e(clk(s.at))}${s.ip?' · in person':''}</div>`:`<div class="s e"></div><div class="d">Not signed</div>`}</div>`;
    if(!V.locked){const can=k=>ed&&(k==='P'?isP:isD||(h0&&h0.isOwner()));const S0=cur||{},old=S0.old||{};const S=V.moved?{}:S0;const was=k=>!S[k]&&(S0[k]||old[k])?S0.n:0;const needs=[openN?`${openN} Open`:'',missN?`${missN} Promised, Not in Yet`:''].filter(Boolean).join(' · ');
      h+=`<div class="cr-card"><div class="cr-vh"><b>v${next}</b><span>${needs?`<b class="cr-bad">${needs}</b>`:cur?'Signing':'Ready to Sign'}</span>${needs?btn('Open',`GroveCredits.go('${openN?'Credit List':'Promised'}')`):''}</div><div class="cr-sgw">${box('Producer','P',S.P,was('P'))}${box('Director','D',S.D,was('D'))}</div>
        <div class="cr-sb">${!S.P&&can('P')?btn('Sign as Producer',"GroveCredits.sign('P')",{or:1}):''}${!S.D&&isD&&ed?btn('Sign as Director',"GroveCredits.sign('D')",{or:1}):''}${!S.D&&!isD&&ed&&h0&&h0.isOwner()?btn('Director signs in person',"GroveCredits.sign('D',1)"):''}</div></div>`}
    const done=o.v.filter(v=>v.P&&v.D).slice().reverse();
    h+=done.map((v,i)=>`<details class="cr-g" ${i===0?'open':''}><summary><span class="car">›</span><b>v${v.n} · ${e(longD(Math.max(v.P.at,v.D.at)))}</b><span class="cnt">Signed by both</span></summary><div class="cr-sgw p">${box('Producer','P',v.P)}${box('Director','D',v.D)}</div><div class="cr-vo">${btn('Download v'+v.n+' (PDF)',`GroveCredits.out('appr','pdf',${v.n})`)}${btn('Word',`GroveCredits.out('final','docx',${v.n})`)}${btn('Text',`GroveCredits.out('final','txt',${v.n})`)}</div></details>`).join('');
    return h}

  // ---------- Print
  // rec 118: the festivals are Festival Plan's current targets. The four numbers a festival's form asks for are kept here, by festival;
  // a festival typed here before that isn't a target stays in the list. Picking one changes only what this person sees
  function fests(o){let T0=[];try{T0=window.GroveFest&&GroveFest.creditTargets?GroveFest.creditTargets():[]}catch(x){}const used=new Set();
    const L=T0.map(t=>{const f=o.fest.find(z=>z.fid===t.fid)||o.fest.find(z=>!z.fid&&!used.has(z.id)&&[t.n,t.full].some(n=>T(n).toLowerCase()===T(z.n).toLowerCase()));if(f)used.add(f.id);return Object.assign({cast:null,prod:null,titles:null,names:null},f||{},{id:'fp:'+t.fid,rid:f?f.id:'',fid:t.fid,n:t.n,cap:t.cap,plan:1})});
    return L.concat(o.fest.filter(f=>!used.has(f.id)).map(f=>Object.assign({},f,{rid:f.id})))}
  let fpick=null;const fkey=()=>'g.crd.fest.'+(H()?H().id:'');
  const pickF=o=>{const L=fests(o);if(fpick==null){try{fpick=localStorage.getItem(fkey())||''}catch(x){fpick=''}}return L.find(f=>f.id===fpick||fpick&&f.rid===fpick)||L.find(f=>f.rid&&f.rid===o.fsel)||L[0]||null};
  function printHTML(){const o=rec(),ed=canEdit();const FL=fests(o),F=pickF(o),lk=vstate(o).locked;
    const row=(n,b)=>`<div class="cr-pi"><b>${n}</b><div class="cr-pb">${b}</div></div>`;const fb=(k,L)=>L.map(([f,l])=>btn(l,`GroveCredits.out('${k}','${f}')`)).join('');
    const fest=`<div class="cr-fs"><select class="cr-f" aria-label="Festival" onchange="GroveCredits.fsel(this.value)">${FL.map(f=>`<option value="${e(f.id)}" ${F&&F.id===f.id?'selected':''}>${e(f.n||'Untitled festival')}</option>`).join('')}${FL.length?'':'<option value="">No Festivals Yet</option>'}</select>${ed&&!FL.some(f=>f.plan)?btn('+ Festival','GroveCredits.fadd()'):''}
      ${F?`${F.plan?'':`<input class="cr-f n" aria-label="Festival name" value="${e(F.n||'')}" ${ed?'':'disabled'} onchange="GroveCredits.fset(${a(F.id)},'n',this.value)">`}${[['cast','Principal cast'],['prod','Producers'],['titles','Titles'],['names','Names']].map(([k,l])=>`<label>${l}<input class="cr-f s" inputmode="numeric" aria-label="${l}" value="${F[k]??''}" ${ed?'':'disabled'} onchange="GroveCredits.fset(${a(F.id)},'${k}',this.value)"></label>`).join('')}${ed&&!F.plan?btn('Delete',`GroveCredits.fdel(${a(F.id)},this)`):''}`:''}</div>${F&&F.cap?`<div class="cr-was"><b>Credit Cap</b> ${e(F.cap)}</div>`:''}`;
    return topHTML('Print',o,GrovePrint.bwToggle())+`<div class="cr-card">${lk?'':row('Draft Credits',fb('draft',[['docx','Word'],['pdf','PDF'],['txt','Text'],['copy','Copy']]))}${row('Final credits',[['docx','Word'],['pdf','PDF'],['txt','Text'],['copy','Copy']].map(([k,l])=>btn(l,`GroveCredits.out('final','${k}')`,{dis:!lk})).join(''))}${row('Approval copy',fb('appr',[['pdf','PDF']]))}
      <div class="cr-pi f"><b>Short list for a festival</b>${fest}<div class="cr-pb">${F?fb('short',[['docx','Word'],['pdf','PDF'],['copy','Copy']]):''}</div></div>
      ${row('Festival version',fb('fest',[['docx','Word'],['pdf','PDF'],['txt','Text'],['copy','Copy']]))}
      ${row('Press-kit credits',fb('press',[['docx','Word'],['copy','Copy']]))}${row('Logo checklist',fb('logo',[['pdf','PDF']]))}</div>`}

  // ---------- outputs
  function shortList(o,M){const F=pickF(o);if(!F)return null;const P=pmap();const cards=M.open.concat(M.end).filter(x=>x.k==='p');
    // day players and featured extras count apart from the principal cast (rec 118)
    const kindOf=w=>{const p=w.pid&&P.get(w.pid);if(!p)return 'P';if(p.kind==='dp')return 'X';try{return p.kind==='cast'&&window.GroveHire&&GroveHire.ofCast(p.ck)==='Day Player'?'D':'P'}catch(x){return 'P'}};
    const castOf=k=>[...new Set(o.L.filter(l=>l.cast).flatMap(l=>(l.who||[]).filter(w=>(!w.pid||P.has(w.pid))&&kindOf(w)===k).map(w=>whoName(w,P))))].filter(Boolean);const castN=castOf('P');
    const prodN=[...new Set(cards.filter(x=>/produc/i.test(x.r)&&!/co-?producer|executive/i.test(x.r)).flatMap(x=>x.n))];
    const seen=new Set();const add=[];let nm=0;for(const c of cards){if(!c.r||/^(produced by|starring)$/i.test(c.r)||c.r==='a film by'||seen.has(c.r))continue;seen.add(c.r);if(F.titles!=null&&add.length>=+F.titles)break;let n=c.n;if(F.names!=null){n=n.slice(0,Math.max(0,+F.names-nm))}if(!n.length)break;nm+=n.length;add.push({r:c.r,n})}
    return {F,cast:F.cast!=null?castN.slice(0,+F.cast):castN,more:[['Day Players',castOf('D')],['Featured Extras',castOf('X')]].filter(x=>x[1].length),prod:F.prod!=null?prodN.slice(0,+F.prod):prodN,add}}
  function press(M){const want=['Directed by','Written by','Produced by','Starring','Director of Photography','Edited by','Production Designer','Music by','Costume Designer'];const C=M.open.concat(M.end).filter(x=>x.k==='p'&&x.n.length);const out=[];
    for(const w of want){const c=C.find(x=>x.r===w)||(w==='Starring'?C.find(x=>!x.r):null);if(c&&!out.some(z=>z[0]===w))out.push([w,c.n.join(', ')])}return out}
  function plain(kind,o,M){const L=[];const sec=(n,A)=>{if(!A.length)return;L.push(n.toUpperCase(),'');A.forEach(x=>{L.push(x.k==='title'?x.x.toUpperCase():lineTxt(x));if(n!=='Crawl')L.push('')});L.push('')};
    if(kind==='final'||kind==='fest'){L.push(`${title()} · ${kind==='fest'?'Festival credits':'Credits'}`,'');sec('Opening titles',M.open);sec('End cards',M.end);sec('Crawl',M.crawl)}
    else if(kind==='press'){L.push(title(),'');press(M).forEach(([r,n])=>L.push(`${r}\t${n}`))}
    else if(kind==='short'){const s=shortList(o,M);if(!s)return '';L.push(`${title()} · Credits for ${s.F.n||'festival'}`,'','PRINCIPAL CAST',...s.cast,'',...s.more.flatMap(([n,L4])=>[n.toUpperCase(),...L4,'']),'PRODUCERS',...s.prod,'','ADDITIONAL CREDITS',...s.add.map(x=>`${x.r}\t${x.n.join(', ')}`))}
    return L.join('\n').replace(/\n{3,}/g,'\n\n').trim()+'\n'}
  // print pages (letter, portrait) through GrovePrint
  const cardH=x=>x.k==='title'?`<div class="crp-c crp-title">${e(x.x)}</div>`:x.k==='p'?`<div class="crp-c">${x.r?`<div class="crp-r">${e(x.r)}</div>`:''}${x.n.map(n=>`<div class="crp-n">${e(n)}</div>`).join('')}</div>`:`<div class="crp-c"><div class="crp-r">${e(x.x)}</div></div>`;
  function crawlH(A){return A.map(x=>x.k==='h'?`<div class="crp-h">${e(x.x)}</div>`:x.k==='p'?`<table class="crp-cr"><tr><td>${e(x.r)}</td><td>${x.n.map(e).join('<br>')}</td></tr></table>`:x.k==='m'?(x.h?'<div class="crp-h">Music</div>':'')+x.L.map(m=>`<div class="crp-mu"><b>${e(m.t)}</b>${m.l.map(z=>`<div>${e(z)}</div>`).join('')}</div>`).join(''):x.k==='thx'?`<div class="crp-h">Special Thanks</div>${x.L.map(z=>`<div class="crp-th">${e(z)}</div>`).join('')}`:`<div class="crp-lg">${e(x.x)}</div>`).join('')}
  const phd=(t,ver)=>`<div class="prhd crp-hd"><span>${e(title())} · ${e(t)}${ver?' · '+e(ver):''} · ${e(longD(Date.now()))}</span></div>`;
  const cards=A=>A.map((x,i)=>`<div class="crp-cw"><span class="crp-k">${i+1}</span>${cardH(x)}</div>`).join('');
  function pdfSrc(kind,o,M,vn,draft){return ()=>{const V=vstate(o);const ver=vn?'v'+vn:V.last?(V.locked?'v'+V.last.n:'v'+(V.signed?V.last.n+1:V.last.n)):'Draft';let h='',lbl='Credits';
    if(kind==='final'||kind==='appr'||kind==='fest'){const vv=vn?o.v.find(v=>v.n===vn):null;const kept=kind!=='fest'&&(vv?vv.M:(V.locked&&V.last&&V.last.M));const MM=kept?kept:vv?signedM(vv):M;lbl=kind==='appr'?'Credits Approval':kind==='fest'?'Credits Festival':'Credits';
      h=`<section class="prpage portrait crp">${phd(kind==='appr'?'Credits for approval':kind==='fest'?'Festival credits':'Credits',ver)}${MM.open.length?`<h2 class="crp-s">Opening Titles</h2>${cards(MM.open)}`:''}${MM.end.length?`<h2 class="crp-s">End Cards</h2>${cards(MM.end)}`:''}${MM.crawl.length?`<h2 class="crp-s">Crawl</h2><div class="crp-crw">${crawlH(MM.crawl)}</div>`:''}
        ${kind==='appr'?`<div class="crp-sgw">${['P','D'].map(k=>{const s=(vv||V.last||{})[k];return `<div class="crp-sg"><div class="crp-sl">${s&&s.img?`<img alt="" src="${e(s.img)}">`:s?e(s.n):''}</div><div class="crp-sn">${k==='P'?'Producer':'Director'}${s?' · '+e(s.n)+' · '+e(longD(s.at)):''}</div></div>`}).join('')}</div>`:''}</section>`}
    else if(kind==='short'){const s=shortList(o,M);lbl='Credits Short List';h=`<section class="prpage portrait crp">${phd('Credits for '+(s.F.n||'festival'),'')}<h2 class="crp-s">Principal Cast</h2>${s.cast.map(n=>`<div class="crp-th">${e(n)}</div>`).join('')}${s.more.map(([t,L4])=>`<h2 class="crp-s">${t}</h2>${L4.map(n=>`<div class="crp-th">${e(n)}</div>`).join('')}`).join('')}<h2 class="crp-s">Producers</h2>${s.prod.map(n=>`<div class="crp-th">${e(n)}</div>`).join('')}<h2 class="crp-s">Additional Credits</h2><div class="crp-crw">${s.add.map(x=>`<table class="crp-cr"><tr><td>${e(x.r)}</td><td>${x.n.map(e).join('<br>')}</td></tr></table>`).join('')}</div></section>`}
    else if(kind==='logo'){lbl='Credits Logo Checklist';const G=logos(o);h=`<section class="prpage portrait crp">${phd('Logo checklist','')}<table class="crp-lt"><thead><tr><th>Logo</th><th>File In Hand</th><th>Permission In Hand</th></tr></thead><tbody>${G.map(g=>`<tr><td><b>${e(g.n)}</b></td><td>${g.f?'☑':'☐'}</td><td>${g.p?'☑':'☐'}</td></tr>`).join('')||'<tr><td colspan="3">No logos</td></tr>'}</tbody></table></section>`}
    return {h,sel:h?[['crd',lbl]]:[],opt:{bw:!!wmCfgB().bw,prep:''},file:typeof groveFile==='function'?groveFile(lbl,null,kind==='final'||kind==='appr'||kind==='fest'?ver:''):lbl}}}
  // a list signed before the site kept the whole page with it: read back from the words that were signed, never from today's list
  function modelFromSnap(v){const kinds=new Map(rec().L.map(l=>[l.id,l.k]));const hd=t=>Object.values(DLAB).concat('Cast',DEPT.map(tcase)).includes(t);const M={open:[],end:[],crawl:[]};const th=(v.snap||[]).filter(x=>x.s==='th').map(x=>x.t);
    for(const x of v.snap||[]){if(!M[x.s])continue;const t=x.t;const k=kinds.get(x.id)||(/^TITLE /.test(t)?'title':/^MUSIC( |$)/.test(t)?'m':/^THANKS( |$)/.test(t)?'thx':/ · /.test(t)?'p':hd(t)?'h':'t');
      if(k==='title')M[x.s].push({k,x:t.replace(/^TITLE /,'')});else if(k==='m'){const L=t.replace(/^MUSIC ?/,'').split(' | ').filter(Boolean).map(m=>{const [a1,...r]=m.split(' / ');return {t:a1,l:r}});if(L.length)M[x.s].push({k,L})}
      else if(k==='thx'){const L=t.replace(/^THANKS ?/,'').split(' | ').filter(Boolean);if(L.length||th.length)M[x.s].push({k,L:L.length?L:th})}
      else if(k==='p'){const i=t.indexOf(' · ');M[x.s].push({k,r:i<0?t:t.slice(0,i),n:i<0?[]:t.slice(i+3).split(', ').filter(Boolean)})}else M[x.s].push({k,x:t})}return M}
  const signedM=v=>v&&(v.M||modelFromSnap(v));

  // Word (.docx): stored ZIP with the four parts Word needs
  function zipOf(files){const enc=new TextEncoder();const Tb=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;Tb[n]=c>>>0}
    const crc=b=>{let c=~0;for(let i=0;i<b.length;i++)c=Tb[(c^b[i])&255]^(c>>>8);return (~c)>>>0};const parts=[],cen=[];let off=0;
    for(const f of files){const nm=enc.encode(f.name),d=enc.encode(f.text),c=crc(d);const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);
      parts.push(new Uint8Array(h.buffer),nm,d);const z=new DataView(new ArrayBuffer(46));z.setUint32(0,0x02014b50,true);z.setUint16(4,20,true);z.setUint16(6,20,true);z.setUint16(8,0x0800,true);z.setUint32(16,c,true);z.setUint32(20,d.length,true);z.setUint32(24,d.length,true);z.setUint16(28,nm.length,true);z.setUint32(42,off,true);cen.push(new Uint8Array(z.buffer),nm);off+=30+nm.length+d.length}
    const cs=cen.reduce((s,x)=>s+x.length,0);const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cs,true);end.setUint32(16,off,true);
    return new Blob([...parts,...cen,new Uint8Array(end.buffer)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
  const X=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  function wP(t,o){o=o||{};const rp=`<w:rPr><w:rFonts w:ascii="${o.f||'Lato'}" w:hAnsi="${o.f||'Lato'}"/>${o.b?'<w:b/>':''}${o.i?'<w:i/>':''}${o.caps?'<w:caps/>':''}<w:sz w:val="${(o.sz||11)*2}"/></w:rPr>`;
    return `<w:p><w:pPr>${o.keep?'<w:keepNext/>':''}<w:spacing w:before="${o.bf||0}" w:after="${o.af??0}"/>${o.c?'<w:jc w:val="center"/>':o.r?'<w:jc w:val="right"/>':''}${o.bd?'<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="111111"/></w:pBdr>':''}</w:pPr>${String(t).split('\n').map((x,i)=>`${i?'<w:r><w:br/></w:r>':''}<w:r>${rp}<w:t xml:space="preserve">${X(x)}</w:t></w:r>`).join('')}</w:p>`}
  function wRow(r,n){const cell=(t,al,b)=>`<w:tc><w:tcPr><w:tcW w:w="4500" w:type="dxa"/></w:tcPr>${(t.length?t:['']).map(x=>wP(x,{r:al==='r',b,caps:b,sz:10.5})).join('')}</w:tc>`;return `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cell([r],'r',false)}${cell(n,'l',true)}</w:tr>`}
  function wTable(rows){return `<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders><w:tblCellMar><w:left w:w="140" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="4500"/><w:gridCol w:w="4500"/></w:tblGrid>${rows}</w:tbl>`}
  function docx(kind,o,M,vn){const V=vstate(o);const ver=vn?'v'+vn:V.last?(V.locked?'v'+V.last.n:'v'+(V.signed?V.last.n+1:V.last.n)):'Draft';let b=wP(`${title()} · ${kind==='press'?'Press-kit credits':kind==='short'?'Credits short list':kind==='fest'?'Festival credits':'Credits'} · ${ver} · ${longD(Date.now())}`,{sz:8,af:240,bd:1});
    const sh=t=>wP(t,{f:'EB Garamond',sz:16,bf:240,af:120,keep:1});
    const card=(x,i)=>{if(x.k==='title')return wP(`${i+1}`,{sz:7,b:1,keep:1})+wP(x.x,{f:'EB Garamond',sz:22,c:1,caps:1,b:1,af:200});if(x.k==='p')return wP(`${i+1}`,{sz:7,b:1,keep:1})+(x.r?wP(x.r,{c:1,caps:1,sz:9,af:40,keep:1}):'')+wP(x.n.join('\n'),{c:1,caps:1,b:1,sz:12,af:200});return wP(`${i+1}`,{sz:7,b:1,keep:1})+wP(x.x,{c:1,caps:1,sz:9,af:200})};
    if(kind==='final'||kind==='fest'){if(M.open.length)b+=sh('Opening titles')+M.open.map(card).join('');if(M.end.length)b+=sh('End cards')+M.end.map(card).join('');
      if(M.crawl.length){b+=sh('Crawl');let rows=[];const flush=()=>{if(rows.length){b+=wTable(rows.join(''));rows=[]}};
        for(const x of M.crawl){if(x.k==='p'){rows.push(wRow(x.r,x.n));continue}flush();if(x.k==='h')b+=wP(x.x,{c:1,caps:1,b:1,sz:10,bf:200,af:80,keep:1});else if(x.k==='m'){if(x.h)b+=wP('Music',{c:1,caps:1,b:1,sz:10,bf:200,af:80,keep:1});x.L.forEach(m=>{b+=wP(m.t,{c:1,b:1,sz:10.5,bf:120,keep:1})+wP(m.l.join('\n'),{c:1,sz:10,af:80})})}else if(x.k==='thx')b+=wP('Special Thanks',{c:1,caps:1,b:1,sz:10,bf:200,af:80,keep:1})+wP(x.L.join('\n'),{c:1,sz:10.5});else b+=wP(x.x,{c:1,sz:9,bf:160})}flush()}}
    else if(kind==='press')b+=wTable(press(M).map(([r,n])=>wRow(r,[n])).join(''));
    else if(kind==='short'){const s=shortList(o,M);b+=sh('Principal Cast')+wP(s.cast.join('\n'),{})+s.more.map(([t,L4])=>sh(t)+wP(L4.join('\n'),{})).join('')+sh('Producers')+wP(s.prod.join('\n'),{})+sh('Additional credits')+wTable(s.add.map(x=>wRow(x.r,x.n)).join(''))}
    const d=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${b}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    return zipOf([{name:'[Content_Types].xml',text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'},
      {name:'_rels/.rels',text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'},
      {name:'word/_rels/document.xml.rels',text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>'},
      {name:'word/document.xml',text:d}])}
  function dl(name,blob){const x=document.createElement('a');x.href=URL.createObjectURL(blob);x.download=name;document.body.appendChild(x);x.click();setTimeout(()=>{URL.revokeObjectURL(x.href);x.remove()},800)}
  let expOpen=false;
  function out(kind,fmt,vn){expOpen=false;const o=rec();const V=vstate(o);const draft=kind==='draft';if(draft)kind='final';
    // rec 116: Final Credits come only from the list both signed; until then what goes out is a draft
    if(kind==='final'&&!draft&&!vn&&!V.locked){toast('Both sign first. Until then, use Draft Credits');render();return}
    const vv=vn?o.v.find(v=>v.n===vn):null;const M=vv?signedM(vv):kind==='final'&&V.locked?signedM(V.last):model(o,undefined,kind==='fest');
    if(kind==='short'&&!pickF(o)){toast('Add a festival first');return}
    if(!M.open.length&&!M.end.length&&!M.crawl.length){toast('Nothing to export yet');render();return}
    const ver=vn?'v'+vn:V.last?(V.locked?'v'+V.last.n:'v'+(V.signed?V.last.n+1:V.last.n)):'Draft';
    const lbl={final:draft&&V.last?'Credits Draft':'Credits',fest:'Credits Festival',press:'Press Kit Credits',short:'Credits Short List'}[kind]||'Credits';const name=typeof groveFile==='function'?groveFile(lbl,null,kind==='final'||kind==='fest'?ver:''):lbl;
    if(fmt==='pdf'){GrovePrint.print(pdfSrc(kind,o,M,vn,draft));render();return}
    if(fmt==='docx'){dl(name+'.docx',docx(kind,o,M,vn));window._crLast={kind,fmt,name:name+'.docx'};render();return}
    const t=plain(kind,o,M);if(fmt==='txt'){dl(name+'.txt',new Blob([t],{type:'text/plain'}));window._crLast={kind,fmt,name:name+'.txt',t};render();return}
    window._crLast={kind,fmt,t};try{navigator.clipboard.writeText(t).then(()=>toast('Copied'),()=>toast('Copy didn’t work in this browser'))}catch(x){toast('Copy didn’t work in this browser')}render()}

  // ---------- Preview: plays the way it would read on screen
  let pv=null;
  function preview(){const M=model(undefined,undefined,ver==='fest');if(!M.open.length&&!M.end.length&&!M.crawl.length){toast('Nothing to preview yet');return}const o=rec();
    let el=document.getElementById('crPv');if(!el){el=document.createElement('div');el.id='crPv';document.body.appendChild(el)}
    el.innerHTML=`<div class="crv-bar"><b>Preview</b>${['Opening titles','End cards','Crawl'].map((n,i)=>`<button type="button" data-j="${i}" onclick="GroveCredits.pvJump(${i})">${n}</button>`).join('')}<span class="sp"></span><button type="button" id="crPvPl" onclick="GroveCredits.pvPlay()">Pause</button><button type="button" onclick="GroveCredits.pvJump(${M.open.length?0:M.end.length?1:2})">Restart</button><button type="button" onclick="GroveCredits.pvClose()">Close</button></div>
      <div class="crv-scr"><div class="crv-card" id="crPvC"></div><div class="crv-roll" id="crPvR"><div class="crv-in">${crawlH(M.crawl)}</div></div></div>`;
    const seq=[];M.open.forEach(x=>seq.push({j:0,x}));M.end.forEach(x=>seq.push({j:1,x}));
    const crawlS=o.len!=null?Math.max(12,o.len-M.end.length*3):null;
    pv={M,seq,i:0,t:0,play:true,crawl:false,y:0,last:performance.now(),crawlS};document.addEventListener('keydown',pvKey);pvJump(M.open.length?0:M.end.length?1:2);requestAnimationFrame(pvTick)}
  function pvShow(){const c=document.getElementById('crPvC'),r=document.getElementById('crPvR');if(!c||!pv)return;const it=pv.seq[pv.i];
    if(!pv.crawl&&it){c.style.display='flex';r.style.display='none';c.innerHTML=cardH(it.x);c.classList.remove('in');void c.offsetWidth;c.classList.add('in')}else{c.style.display='none';r.style.display='block'}
    document.querySelectorAll('#crPv .crv-bar [data-j]').forEach(b=>b.classList.toggle('on',+b.dataset.j===(pv.crawl?2:(it?it.j:2))))}
  function pvTick(now){if(!pv)return;const dt=Math.min(.1,(now-pv.last)/1000);pv.last=now;
    if(pv.play){if(!pv.crawl){pv.t+=dt;if(pv.t>=3){pv.t=0;pv.i++;if(pv.i>=pv.seq.length)pv.crawl=true;pvShow()}}
      else{const r=document.getElementById('crPvR');const inn=r&&r.firstElementChild;if(inn){const H0=r.clientHeight,Hi=inn.scrollHeight;const total=H0+Hi;const v=pv.crawlS?total/pv.crawlS:60;pv.y+=v*dt;if(pv.y>total)pv.y=total;inn.style.transform=`translateY(${H0-pv.y}px)`}}}
    requestAnimationFrame(pvTick)}
  function pvJump(j){if(!pv)return;pv.t=0;pv.y=0;if(j===2){pv.crawl=true;pv.i=pv.seq.length}else{const i=pv.seq.findIndex(s=>s.j===j);if(i<0){pv.crawl=true;pv.i=pv.seq.length}else{pv.crawl=false;pv.i=i}}
    const r=document.getElementById('crPvR');if(r&&r.firstElementChild)r.firstElementChild.style.transform=`translateY(${r.clientHeight}px)`;pv.play=true;const b=document.getElementById('crPvPl');if(b)b.textContent='Pause';pvShow()}
  function pvPlay(){if(!pv)return;pv.play=!pv.play;const b=document.getElementById('crPvPl');if(b)b.textContent=pv.play?'Pause':'Play'}
  function pvClose(){pv=null;document.removeEventListener('keydown',pvKey);const el=document.getElementById('crPv');if(el)el.remove()}
  function pvKey(ev){if(!pv)return;if(ev.key===' '){ev.preventDefault();pvPlay()}else if(ev.key==='Escape')pvClose()}

  // ---------- dragging a row (listens on the document)
  let dg=null;
  document.addEventListener('pointerdown',ev=>{if(!ON()||page!=='Credit List'||!canEdit())return;const hnd=ev.target.closest&&ev.target.closest('.cr-h[data-drag]');if(!hnd)return;ev.preventDefault();
    const tr=hnd.closest('tr');dg={id:hnd.dataset.drag,y:ev.clientY,cy:ev.clientY,cx:ev.clientX,tr,moved:false,mk:null};tr.classList.add('drag');
    // scrolls the page while the pointer sits near the top or bottom edge
    const tick=()=>{if(!dg)return;const m=document.getElementById('main');if(m&&dg.moved){const r=m.getBoundingClientRect();const top=Math.max(r.top,0)+36,bot=Math.min(r.bottom,innerHeight)-36;
      const v=dg.cy<top?-Math.min(24,(top-dg.cy)/2+4):dg.cy>bot?Math.min(24,(dg.cy-bot)/2+4):0;if(v){m.scrollTop+=v;mark(dg.cx,dg.cy)}}requestAnimationFrame(tick)};requestAnimationFrame(tick)});
  function mark(x,y){if(!dg)return;const el=document.elementFromPoint(x,y);const tr=el&&el.closest&&el.closest('tr[data-id],tr.cr-empty,tr.cr-addr');if(dg.mk)dg.mk.classList.remove('cr-ab','cr-bl');dg.tgt=null;
    if(tr&&tr.closest('table')&&tr.closest('table').dataset.sec){const r=tr.getBoundingClientRect();const before=tr.classList.contains('cr-addr')||tr.classList.contains('cr-empty')||y<r.top+r.height/2;tr.classList.add(before?'cr-ab':'cr-bl');dg.mk=tr;dg.tgt={id:tr.dataset.id||null,before,sec:tr.closest('table').dataset.sec}}}
  document.addEventListener('pointermove',ev=>{if(!dg)return;dg.cx=ev.clientX;dg.cy=ev.clientY;if(Math.abs(ev.clientY-dg.y)>3)dg.moved=true;if(!dg.moved)return;ev.preventDefault();mark(ev.clientX,ev.clientY)});
  document.addEventListener('pointerup',()=>{if(!dg)return;const d=dg;dg=null;d.tr.classList.remove('drag');if(d.mk)d.mk.classList.remove('cr-ab','cr-bl');if(!d.moved||!d.tgt||d.tgt.id===d.id)return;
    mut(o=>{const i=o.L.findIndex(l=>l.id===d.id);if(i<0)return false;const ln=o.L[i];const s=d.tgt.sec;if(!s)return false;
      if((ln.k==='m'||ln.k==='thx')&&s!=='crawl')return false;if(ln.k==='title'&&s==='th')return false;
      if(s==='th'||ln.s==='th'){if(ln.k!=='t'&&ln.k!=='p')return false;if(s==='th'&&ln.k==='p'){ln.k='t';ln.x=[ln.r,...(ln.who||[]).map(w=>whoName(w,pmap()))].filter(Boolean).join(' ');delete ln.who;delete ln.r}
        if(s==='th'||ln.s==='th'){if(!o.thOrd){const A=thanks(o).map(l=>l.id);const rest=o.L.filter(l=>l.s!=='th');o.L=rest.concat(A.map(id=>o.L.find(l=>l.id===id)));o.thOrd=true}}}
      const j=o.L.findIndex(l=>l.id===d.id);o.L.splice(j,1);ln.s=s;let at;if(d.tgt.id){at=o.L.findIndex(l=>l.id===d.tgt.id);if(at<0)at=o.L.length;else if(!d.tgt.before)at++}else{const last=o.L.map((l,k)=>l.s===s?k:-1).filter(k=>k>=0).pop();at=last==null?o.L.length:last+1}
      o.L.splice(at,0,ln)})});

  // ---------- CSS
  const css=`
  .cr{max-width:1240px;margin:0 auto;display:flex;flex-direction:column;gap:14px;font-size:13.5px;color:#111}
  .cr-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.cr-top h1{font:600 32px "EB Garamond",serif;margin:0}.cr-top .sp{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .cr-st{font:900 11px Lato,sans-serif;text-transform:capitalize;border:1.5px solid #111;padding:2px 8px;white-space:nowrap}.cr-st.s{background:#111;color:#fff}
  .cr-btn{border:1.5px solid #111;background:#fff;color:#111;font:900 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;border-radius:0}.cr-btn.o{background:#bd5103;border-color:#bd5103;color:#fff}.cr-btn:disabled{opacity:1;cursor:default}.cr-btn[data-sure]{background:#b00012;border-color:#b00012;color:#fff}
  .cr-a{border:0;background:none;font:900 12.5px Lato,sans-serif;color:#bd5103;cursor:pointer;padding:4px 6px}
  .cr-ver{display:inline-flex;border:1.5px solid #111;background:#fff}.cr-ver button{border:0;background:#fff;padding:6px 12px;font:900 12.5px Lato,sans-serif;color:#111;cursor:pointer}.cr-ver button+button{border-left:1.5px solid #111}.cr-ver button.on{background:#111;color:#fff}
  .cr-fv{accent-color:#bd5103;width:16px;height:16px;margin:0;cursor:pointer}.cr-off td{background:#f6f1e8}.cr-off .cr-in,.cr-off b,.cr-off .cr-ml{text-decoration:line-through}
  .cr-fvh{display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:900}.cr-i{display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;border-radius:50%;border:1.5px solid #bd5103;background:#fff;color:#bd5103;font:italic 900 11px Georgia,serif;cursor:pointer;padding:0}.cr-i.on{background:#bd5103;color:#fff}
  .cr-tip{background:#111;color:#fff;font-size:12.5px;line-height:1.4;padding:7px 10px;max-width:560px}
  .cr-sum{display:flex;gap:22px;align-items:baseline;flex-wrap:wrap}.cr-sum>span,.cr-sum>button{display:flex;gap:6px;align-items:baseline;font-size:14px}.cr-sum b{font:600 22px "EB Garamond",serif}
  .cr-bad{border:0;background:none;color:#b00012;cursor:pointer;font:inherit;padding:0}.cr-bad b{color:#b00012}
  .cr-len{display:flex;gap:6px;align-items:baseline}.cr-len input{width:62px;font:600 22px "EB Garamond",serif;border:0;border-bottom:1.5px solid #111;background:transparent;padding:0;color:#111}.cr-len input:focus{outline:0;border-color:#bd5103}
  .cr-exw{position:relative}.cr-menu{position:absolute;right:0;top:38px;z-index:20;width:220px;background:#fff;border:1.5px solid #111;box-shadow:0 10px 24px rgba(0,0,0,.2);display:flex;flex-direction:column}.cr-menu button{border:0;border-top:1px solid #ece4d6;background:#fff;text-align:left;padding:10px 12px;font:900 13px Lato,sans-serif;color:#111;cursor:pointer}.cr-menu button:first-child{border-top:0}.cr-menu button:hover{background:#f6ece3}
  .cr-g{background:#fff;border:1px solid #ddd6c9}.cr-g>summary{display:flex;gap:10px;align-items:baseline;padding:12px 16px;cursor:pointer;list-style:none}.cr-g>summary::-webkit-details-marker{display:none}.cr-g>summary b{font-weight:900;font-size:14px}.cr-g>summary .cnt{font-size:12px;font-weight:700}
  .cr-g .car{display:inline-block;transition:transform .15s;font-weight:900}.cr-g[open]>summary .car{transform:rotate(90deg)}
  .cr-t{width:100%;border-collapse:collapse;table-layout:fixed}.cr-t col.cr-cr{width:42%}.cr-t td,.cr-t th{border-top:1px solid #ece4d6;padding:4px 6px;vertical-align:middle}.cr-t th{font:900 10.5px Lato,sans-serif;text-transform:capitalize;text-align:left;border-top:0;padding:7px 6px;background:#111!important;color:#fff!important}
  .cr-e{padding:0!important}.cr-e.bad{box-shadow:inset 6px 0 0 #b00012;cursor:pointer}.cr-e.bad:hover{box-shadow:inset 9px 0 0 #b00012}
  .cr-hc{text-align:center;padding:0!important}.cr-h{cursor:grab;font-size:16px;display:inline-block;padding:6px 4px;touch-action:none;user-select:none}
  tr.drag td{background:#f6ece3}tr.cr-ab td{box-shadow:inset 0 3px 0 #bd5103}tr.cr-bl td{box-shadow:inset 0 -3px 0 #bd5103}
  .cr-in{width:100%;box-sizing:border-box;font:inherit;font-size:13.5px;border:1.5px solid transparent;background:transparent;padding:5px 6px;color:#111;border-radius:0}.cr-in:hover{border-color:#ddd6c9}.cr-in:focus{outline:0;border-color:#bd5103;background:#fff}.cr-in:disabled{border-color:transparent;color:#111}
  .cr-in.nm{width:auto;max-width:100%;font-weight:900;display:inline-block;margin-right:4px}.cr-nm{line-height:2}
  .cr-in.add{max-width:280px;border-color:#ddd6c9}.cr-adds{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .cr-pl{border:1.5px solid #111;background:#fff;font:900 13px Lato,sans-serif;width:26px;height:26px;cursor:pointer;vertical-align:middle;padding:0;opacity:0}tr.cr-r:hover .cr-pl,.cr-pl:focus-visible{opacity:1}@media (hover:none){.cr-pl{opacity:1}}
  .cr-x{border:0;background:none;font:900 13px Lato,sans-serif;cursor:pointer;color:#111;padding:4px 6px}.cr-x:hover{color:#b00012}.cr-x[data-sure]{color:#b00012;font-size:11.5px}
  .cr-ti td{background:#111}.cr-ti .cr-h,.cr-ti .cr-x{color:#fff}.cr-ti .cr-in.tt{display:inline-block;width:auto;min-width:50%;color:#fff!important;-webkit-text-fill-color:#fff;font:600 19px "EB Garamond",serif;text-transform:capitalize}.cr-ti .cr-in.tt:focus{background:#222}
  .cr-tt{font:900 10px Lato,sans-serif;text-transform:capitalize;border:1.5px solid #fff;color:#fff;padding:1px 6px;margin-right:10px;vertical-align:3px}.cr-tt.d{border-color:#111;color:#111}
  .cr-hd td{border-top:0;padding-top:12px}.cr-in.hh{font:900 11px Lato,sans-serif;text-transform:capitalize;border-bottom:1.5px solid #111}
  .cr-mu td{background:#fbf7f1}.cr-ml{display:flex;flex-wrap:wrap;gap:6px 22px;align-items:baseline;padding:4px 0}.cr-ml>div{display:flex;flex-direction:column;font-size:12.5px}.cr-ml b{font-size:13px}
  .cr-new{display:inline-block;font:900 9.5px Lato,sans-serif;text-transform:capitalize;background:#bd5103;color:#fff;padding:1px 6px;margin-left:6px}
  .cr-why td{border-top:1px dashed #b00012!important;padding:7px 16px 9px 44px!important;background:#fff}.cr-why div{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:2px 0}.cr-why b{color:#b00012;font-size:10.5px;text-transform:capitalize}.cr-why .cr-btn{padding:3px 10px}
  .cr-empty td{padding:12px 6px;font-weight:700}
  .cr-bar{background:#fff;border:1.5px solid #111;border-left:6px solid #bd5103;padding:12px 16px;display:flex;flex-direction:column;gap:10px;align-items:flex-start}.cr-bh{display:flex;gap:14px;align-items:baseline}.cr-bh b{font:600 18px "EB Garamond",serif}
  .cr-dt{border-collapse:collapse;width:100%}.cr-dt td{padding:4px 6px;border-top:1px solid #ece4d6}.cr-bar{max-width:100%;box-sizing:border-box}.cr-dt td{overflow-wrap:anywhere;white-space:normal}.cr-k{width:100px;font-weight:900;font-size:11px;text-transform:capitalize}.cr-k.a{color:#12501a}.cr-k.c{color:#bd5103}.cr-k.r{color:#b00012}.cr-was{font-size:12px}
  .cr-tag{display:inline-block;font:900 10px Lato,sans-serif;text-transform:capitalize;padding:2px 8px;color:#fff}.cr-tag.ok{background:#12501a}.cr-tag.no{background:#b00012}
  .cr-pt{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.cr-pt .cr-btn{padding:3px 10px}.cr-none{padding:12px 16px;font-weight:700}
  .cr-ck{display:inline-flex;gap:6px;align-items:center;font-weight:700;cursor:pointer}.cr-ck input{accent-color:#bd5103;width:16px;height:16px;margin:0}
  .cr-card{background:#fff;border:1px solid #ddd6c9;padding:14px 16px;display:flex;flex-direction:column;gap:12px}
  .cr-rq{display:grid;grid-template-columns:minmax(0,2fr) repeat(3,minmax(0,1fr));gap:12px;align-items:end}.cr-rq label>span{display:block;font:900 10.5px Lato,sans-serif;text-transform:capitalize;margin-bottom:4px}.cr-rb{display:flex;gap:8px;justify-content:flex-end}
  .cr-f{border:1.5px solid #c9c0b0;padding:6px 8px;font:13.5px Lato,sans-serif;color:#111;background:#fff;border-radius:0;box-sizing:border-box;width:100%}.cr-f:focus{outline:0;border-color:#bd5103}.cr-f.s{width:56px}.cr-f.n{width:200px}
  .cr-vh{display:flex;gap:12px;align-items:baseline}.cr-vh b{font:600 24px "EB Garamond",serif}
  .cr-sgw{display:flex;gap:40px;flex-wrap:wrap}.cr-sgw.p{padding:6px 16px 16px}.cr-sg{flex:1;min-width:220px;max-width:380px}.cr-sg .l{font:900 10.5px Lato,sans-serif;text-transform:capitalize}
  .cr-sg .s{font:italic 600 30px "EB Garamond",serif;border-bottom:1.5px solid #111;min-height:52px;display:flex;align-items:flex-end;padding:4px 0}.cr-sg .s img{max-height:56px;max-width:100%}.cr-sg .d{font-size:12px;font-weight:700;margin-top:4px}
  .cr-sb{display:flex;gap:8px;flex-wrap:wrap}.cr-vo{padding:0 16px 14px}
  .cr-pi{display:flex;gap:14px;align-items:center;padding:10px 0;border-top:1px solid #ece4d6;flex-wrap:wrap}.cr-pi:first-child{border-top:0}.cr-pi>b{min-width:200px}.cr-pb{display:flex;gap:6px;margin-left:auto;flex-wrap:wrap}
  .cr-fs{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.cr-fs select{width:auto}.cr-fs label{display:flex;gap:6px;align-items:center;font-weight:700}
  #crPv{position:fixed;inset:0;z-index:400;background:#000;color:#fff;display:flex;flex-direction:column}
  .crv-bar{display:flex;gap:6px;align-items:center;padding:10px 14px;border-bottom:1px solid #333;flex-wrap:wrap}.crv-bar b{font:600 18px "EB Garamond",serif;margin-right:10px}.crv-bar .sp{flex:1}.crv-bar button{background:#000;color:#fff;border:1.5px solid #fff;padding:4px 10px;font:900 12px Lato,sans-serif;cursor:pointer}.crv-bar button.on{background:#fff;color:#000}
  .crv-scr{flex:1;position:relative;overflow:hidden;font-family:Lato,sans-serif}
  .crv-card{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0}.crv-card.in{animation:crIn 3s ease both}
  @keyframes crIn{0%{opacity:0}15%{opacity:1}85%{opacity:1}100%{opacity:0}}
  .crv-card .crp-c{text-align:center}.crv-card .crp-r{font-size:13px;letter-spacing:.16em;text-transform:uppercase;margin-bottom:10px}.crv-card .crp-n{font-size:22px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;line-height:1.4}.crv-card .crp-title{font:600 44px "EB Garamond",serif;letter-spacing:.18em;text-transform:uppercase}
  .crv-roll{position:absolute;inset:0;overflow:hidden}.crv-in{max-width:640px;margin:0 auto;will-change:transform}
  .crv-in .crp-h{text-align:center;font-size:12.5px;letter-spacing:.16em;text-transform:uppercase;margin:28px 0 10px;font-weight:900}
  .crv-in .crp-cr{width:100%;border-collapse:collapse}.crv-in .crp-cr td{width:50%;padding:2px 10px;font-size:14px;vertical-align:top}.crv-in .crp-cr td:first-child{text-align:right}.crv-in .crp-cr td:last-child{font-weight:700;letter-spacing:.06em;text-transform:uppercase}
  .crv-in .crp-mu{text-align:center;font-size:13.5px;margin:12px 0}.crv-in .crp-th{text-align:center;font-size:14px}.crv-in .crp-lg{text-align:center;font-size:12px;margin-top:18px;padding:0 20px}
  @media (prefers-reduced-motion:reduce){.crv-card.in{animation:none;opacity:1}}
  /* print pages */
  .crp{font-family:Lato,sans-serif;color:#111}.crp-hd{font-size:9px;border-bottom:1px solid #111;padding-bottom:6px;margin-bottom:14px}.crp-s{font:600 20px "EB Garamond",serif;margin:16px 0 8px}
  .crp-cw{position:relative;border-bottom:1px solid #e5dccd;padding:10px 0}.crp-k{position:absolute;left:0;top:10px;font-size:9px;font-weight:900}
  .crp .crp-c{text-align:center}.crp .crp-r{font-size:10px;letter-spacing:.14em;text-transform:uppercase;margin-bottom:4px}.crp .crp-n{font-size:13px;letter-spacing:.06em;text-transform:uppercase;font-weight:900}.crp .crp-title{font:600 24px "EB Garamond",serif;letter-spacing:.18em;text-transform:uppercase}
  .crp-crw{max-width:6in;margin:0 auto}.crp .crp-h{text-align:center;font-size:10px;letter-spacing:.14em;text-transform:uppercase;font-weight:900;margin:16px 0 6px}
  .crp .crp-cr{width:100%;border-collapse:collapse}.crp .crp-cr td{width:50%;padding:1px 8px;font-size:11px;vertical-align:top}.crp .crp-cr td:first-child{text-align:right}.crp .crp-cr td:last-child{font-weight:900;letter-spacing:.05em;text-transform:uppercase}
  .crp .crp-mu{text-align:center;font-size:10.5px;margin:8px 0}.crp .crp-th{text-align:center;font-size:11px}.crp .crp-lg{text-align:center;font-size:9.5px;margin-top:12px}
  .crp-sgw{display:flex;gap:30px;margin-top:30px}.crp-sg{flex:1}.crp-sl{border-bottom:1.5px solid #111;min-height:44px;font:italic 600 22px "EB Garamond",serif;display:flex;align-items:flex-end}.crp-sl img{max-height:44px}.crp-sn{font-size:10px;font-weight:900;margin-top:4px}
  .crp-lt{width:100%;border-collapse:collapse;font-size:11px}.crp-lt th{background:#111;color:#fff;text-align:left;padding:5px 6px;font-size:9.5px;letter-spacing:.05em;text-transform:uppercase}.crp-lt td{padding:5px 6px;border-bottom:1px solid #e5dccd}
  .cr-ptabs{display:none}
  @media (max-width:760px){.wrap.cr-on{grid-template-columns:0 1fr auto}.wrap.cr-on .side{overflow:hidden;border:0;padding:0}.wrap.cr-on .main{padding:12px 10px 40px}
    .cr-ptabs{display:flex;border-bottom:1.5px solid #111;overflow-x:auto}.cr-ptabs button{border:0;background:none;padding:8px 12px;font:900 13px Lato,sans-serif;color:#111;white-space:nowrap}.cr-ptabs button.on{color:#bd5103;box-shadow:inset 0 -3px 0 #bd5103}
    .cr-top h1{font-size:26px}.cr-top .sp{margin-left:0}.cr-sum{gap:14px}
    .cr-seg{display:flex;border:1.5px solid #111}.cr-seg button{flex:1;border:0;background:#fff;padding:7px 2px;font:900 12.5px Lato,sans-serif;color:#111}.cr-seg button+button{border-left:1.5px solid #111}.cr-seg button.on{background:#111;color:#fff}
    .cr.ph .cr-g{display:none}.cr.ph .cr-g.cur{display:block}.cr.ph .cr-g.cur>summary{display:none}
    .cr-t,.cr-t tbody,.cr-t thead{display:block;width:100%}.cr-t colgroup,.cr-t thead{display:none}
    .cr-t tr{display:flex;flex-wrap:wrap;align-items:center;width:100%;position:relative;border-top:1px solid #ece4d6;box-sizing:border-box}.cr-t tr>td{border-top:0!important;box-sizing:border-box}.cr-t tr>td:empty:not(.cr-e){display:none}
    .cr-t td.cr-e{position:absolute;left:0;top:0;bottom:0;width:8px}.cr-t tr.cr-r{padding-left:10px}.cr-t td.cr-hc{flex:0 0 30px}.cr-t td.cr-role,.cr-t td[colspan]{flex:1 1 0;min-width:0}.cr-t td.cr-xc{flex:0 0 36px}
    .cr-t td.cr-nm{flex:1 0 100%;padding-left:36px;order:3}.cr-t td.cr-xc{order:2}.cr-seg{width:100%;box-sizing:border-box}.cr-g{max-width:100%;box-sizing:border-box;overflow:hidden}.cr-pt{flex-wrap:wrap}.cr-t tr.cr-why td,.cr-t tr.cr-addr td{flex:1 0 100%}.cr-why td{padding-left:20px!important}
    .cr-pr tr.cr-r>td:not(.cr-e){flex:1 0 100%;padding:3px 10px}.cr-pr tr.cr-r{padding:8px 0}
    .cr-rq{grid-template-columns:minmax(0,1fr)}.cr-pi>b{min-width:0;width:100%}.cr-pb{margin-left:0}.cr-sgw{gap:18px}.cr-f.n{width:100%}}}
  @media (min-width:761px){.cr-seg{display:none}}`;
  function addCss(){if(document.getElementById('crCss'))return;const s=document.createElement('style');s.id='crCss';s.textContent=css;document.head.appendChild(s)}
  const PAGES={'Credit List':listHTML,'Promised':promisedHTML,'Sign-Off':signHTML,'Print':printHTML};
  const phone=()=>window.innerWidth<=760;
  function ptabs(){return `<nav class="cr-ptabs">${Object.keys(PAGES).map(p=>`<button type="button" class="${p===page?'on':''}" onclick="go('${p}')">${p}</button>`).join('')}</nav>`}
  function segHTML(){return `<div class="cr-seg">${[['open','Opening'],['end','End cards'],['crawl','Crawl'],['th','Thanks']].map(([k,l])=>`<button type="button" class="${sec===k?'on':''}" onclick="GroveCredits.seg('${k}')">${l}</button>`).join('')}</div>`}
  {const _r=render;render=function(){
    const ae=document.activeElement;const M0=document.getElementById('main');let keep=null;
    if(ON()&&M0&&ae&&M0.contains(ae)&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&ae.type!=='checkbox'){const L=[...M0.querySelectorAll('input,textarea')].filter(x=>x.getAttribute('aria-label')===ae.getAttribute('aria-label'));keep={l:ae.getAttribute('aria-label'),i:L.indexOf(ae),v:ae.value,s:ae.selectionStart,e:ae.selectionEnd,id:ae.id}}
    _r();{const w=document.querySelector('.wrap');if(w)w.classList.toggle('cr-on',ON())}if(!ON())return;addCss();if(!PAGES[page])page='Credit List';ensure();
    const sy=main.scrollTop;let body=PAGES[page]();
    if(page==='Credit List'&&phone()){body=body.replace(/<details class="cr-g" data-sec="(\w+)"/g,(m,s)=>`<details class="cr-g${s===sec?' cur':''}" data-sec="${s}"`)}
    const ppl=[...new Set(people().map(credName).filter(Boolean))];
    main.innerHTML=`<div class="cr${page==='Credit List'&&phone()?' ph':''}">${ptabs()}${page==='Credit List'&&phone()?body.replace('</div><details',`</div>${segHTML()}<details`):body}<datalist id="crPpl">${ppl.map(n=>`<option value="${e(n)}"></option>`).join('')}</datalist></div>`;
    panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';main.scrollTop=sy;
    if(page==='Credit List'&&phone())main.querySelectorAll('details.cr-g.cur').forEach(d=>d.open=true);
    if(keep){const x=keep.id?document.getElementById(keep.id):[...main.querySelectorAll('input,textarea')].filter(y=>y.getAttribute('aria-label')===keep.l)[keep.i];if(x&&!x.disabled){x.value=keep.v;x.focus();try{x.setSelectionRange(keep.s,keep.e)}catch(z){}}}}}
  document.addEventListener('click',ev=>{if(expOpen&&!(ev.target.closest&&ev.target.closest('.cr-exw'))){expOpen=false;if(ON())render()}});

  // a ✕ that asks once (second click removes)
  function conf(b){if(!b)return true;if(b.dataset.sure)return true;document.querySelectorAll('[data-sure]').forEach(x=>{delete x.dataset.sure;x.textContent=x.dataset.txt||x.textContent});b.dataset.txt=b.textContent;b.dataset.sure='1';b.textContent='Remove?';setTimeout(()=>{if(b.isConnected&&b.dataset.sure){delete b.dataset.sure;b.textContent=b.dataset.txt}},4000);return false}
  const meName=()=>{const h=H();const m=h&&h.member&&h.member();const u=window.CFAccount&&CFAccount.user&&CFAccount.user();return (m&&m.n)||(u&&(u.displayName||u.email))||'Me'};
  function writeBack(o){const P=pmap();const done=o.wb||{};let n=0;o.L.forEach(l=>(l.who||[]).forEach(w=>{if(!w.pid||!T(w.n))return;const p=P.get(w.pid);if(!p||T(p.credit)===T(w.n))return;try{GP().set(w.pid,'credit',T(w.n));w.fv=T(w.n);done[w.pid]=T(w.n);n++}catch(x){}}));o.wb=done;return n}

  if(window.GroveGo&&GroveGo.view)GroveGo.view('credits','credits',()=>({ver,sec}),o=>{({ver=ver,sec=sec}=o)});
  window.GroveCredits={
    go(p){go(p)},
    seg(s){sec=s;render()},fold(s,v){open[s]=!!v},ncFold(v){ncOpen=!!v},pdFold(v){pdOpen=!!v},
    why(id){why.has(id)?why.delete(id):why.add(id);allWhy=false;render()},whyAll(){allWhy=!allWhy;why.clear();render()},
    exp(){expOpen=!expOpen;render()},
    ver(v){ver=v==='fest'?'fest':'full';expOpen=false;fvTip=false;render()},
    fvTip(){fvTip=!fvTip;render()},
    fv(id,on){mut(o=>{const l=o.L.find(x=>x.id===id);if(!l)return false;const f=Object.assign({},o.fv);const d=l.s==='open'||l.s==='end'||isCp(l);if(!!on===d)delete f[id];else f[id]=on?1:0;o.fv=f})},
    len(v){const s=msP(v);if(s===undefined){toast('Type a length like 1:40 (min:sec)');render();return}mut(o=>{o.len=s})},
    // K46 / K47: duplicate a line, move it up or down inside its own section (the keys; there are no buttons for these)
    dup(id){let nw=null;mut(o=>{const i=o.L.findIndex(l=>l.id===id);if(i<0)return false;const l=o.L[i];if(['title','m','thx'].includes(l.k))return false;
      const c=JSON.parse(JSON.stringify(l));c.id='l'+nid();nw=c.id;o.L.splice(i+1,0,c)});return nw},
    mv(id,dir){let ok=false;mut(o=>{const i=o.L.findIndex(l=>l.id===id);if(i<0)return false;const s=o.L[i].s;let j=i+dir;while(j>=0&&j<o.L.length&&o.L[j].s!==s)j+=dir;
      if(j<0||j>=o.L.length||o.L[j].s!==s)return false;const [l]=o.L.splice(i,1);o.L.splice(j,0,l);ok=true});return ok},
    addLine(s,v,k){v=T(v);k=k||(s==='th'?'t':'p');if(k==='p'&&!v)return;if(k==='t'&&s==='th'&&!v)return;const id='l'+nid();
      mut(o=>{const ln={id,s,k};if(k==='p'){ln.r=v;ln.who=[]}else if(k==='title'){ln.x=''}else ln.x=v;
        if(s==='th'){o.L.push(ln);return}let at=-1;o.L.forEach((l,i)=>{if(l.s===s)at=i});if(s==='crawl'){const i=o.L.findIndex(l=>l.s==='crawl'&&l.k==='t'&&/©|fictitious|filmed on location/i.test(l.x||''));if(i>=0)at=i-1}o.L.splice(at+1,0,ln)});
      if(k==='p'){add=id;setTimeout(()=>{const x=document.getElementById('crAddN');if(x)x.focus()},60)}else setTimeout(()=>{const r=document.querySelector(`tr[data-id="${id}"] input`);if(r)r.focus()},60)},
    plus(id){add=id;render();setTimeout(()=>{const x=document.getElementById('crAddN');if(x)x.focus()},30)},
    addName(id,v){if(add!==id)return;add=null;v=T(v);if(!v){render();return}const P=people();const p=P.find(x=>credName(x).toLowerCase()===v.toLowerCase()||baseName(x).toLowerCase()===v.toLowerCase());
      mut(o=>{const l=o.L.find(x=>x.id===id);if(!l)return false;l.who=l.who||[];if(p&&l.who.some(w=>w.pid===p.id))return false;l.who.push(p?{pid:p.id}:{n:v});if(p)o.nc=o.nc.filter(x=>x!==p.id)})},
    name(id,i,v){v=T(v);const P=pmap();mut(o=>{const l=o.L.find(x=>x.id===id);if(!l||!l.who||!l.who[i])return false;const w=l.who[i];
      if(!v){l.who.splice(i,1);if(w.pid&&!o.L.some(x=>(x.who||[]).some(z=>z.pid===w.pid))&&!o.nc.includes(w.pid))o.nc.push(w.pid);if(!l.who.length&&l.s==='crawl'&&l.k==='p')o.L=o.L.filter(x=>x.id!==id);return}
      if(w.pid){const p=P.get(w.pid);if(v===credName(p)&&!T(w.n))return false;if(p&&(v===T(p.credit)||(!T(p.credit)&&v===baseName(p)))){delete w.n;delete w.fv}else{w.n=v;w.fv=T(p&&p.credit)}}
      else{const q=people().find(x=>credName(x).toLowerCase()===v.toLowerCase());if(q&&!l.who.some(z=>z.pid===q.id)){l.who[i]={pid:q.id};o.nc=o.nc.filter(x=>x!==q.id)}else w.n=v}})},
    role(id,v){mut(o=>{const l=o.L.find(x=>x.id===id);if(!l)return false;l.r=T(v)})},
    text(id,v){mut(o=>{const l=o.L.find(x=>x.id===id);if(!l)return false;if(isCp(l)&&T(v)!==lx(l)){delete l.cp;l.cpx=1}if(isPl(l)&&T(v)!==lx(l)){delete l.pl;l.plx=1}l.x=T(v)})},
    del(id,b){const o0=rec();const l=o0.L.find(x=>x.id===id);if(!l)return;const person=l.k==='p'&&(l.who||[]).some(w=>w.pid);if(!person&&!conf(b))return;
      mut(o=>{const i=o.L.findIndex(x=>x.id===id);if(i<0)return false;const ln=o.L[i];o.L.splice(i,1);(ln.who||[]).forEach(w=>{if(w.pid&&!o.L.some(x=>(x.who||[]).some(z=>z.pid===w.pid))&&!o.nc.includes(w.pid))o.nc.push(w.pid)})})},
    restore(pid){mut(o=>{o.nc=o.nc.filter(x=>x!==pid)});ncOpen=false},
    fix(lid,key,act){if(act==='rights'){GroveShell.tool('rights','Owner & Sources');return}if(act==='clear'){const F=flags(rec());const f=[...F.values()].flat().find(z=>z.key===key);if(f)GroveCredits.clear(key,f.sig);return}
      if(act==='restore'){GroveCredits.restore(key.slice(4));return}
      mut(o=>{const l=o.L.find(x=>x.id===lid);if(!l)return false;if(act.startsWith('name:')){const w=l.who[+act.slice(5)];if(!w)return false;delete w.n;delete w.fv}else if(act.startsWith('role:'))l.r=act.slice(5)});why.delete(lid)},
    clear(key,sig){mut(o=>{o.clr[key]=sig})},
    // Promised
    padd(key){const o0=rec();const x=promises(o0).find(z=>z.key===key);if(!x)return;const A=x.add;
      mut(o=>{const id='l'+nid();if(A.k==='dm'&&A.nm){const L=o.L.filter(z=>z.k==='p'&&(z.who||[]).some(w=>w.pid===A.pid));if(L.length)L.forEach(l=>{l.who=l.who.map(w=>w.pid===A.pid?{...w,n:A.w}:w)});else{const p=pmap().get(A.pid)||{};o.L.push({id,s:'crawl',k:'p',r:longRole(((p.roles||[])[0]||{}).title||''),who:[{pid:A.pid,n:A.w}]});o.nc=o.nc.filter(z=>z!==A.pid)}}
        else if(A.k==='dm'){const l=o.L.find(z=>z.k==='p'&&(z.who||[]).some(w=>w.pid===A.pid));if(l)l.r=A.w;else{o.L.push({id,s:'crawl',k:'p',r:A.w,who:[{pid:A.pid}]});o.nc=o.nc.filter(z=>z!==A.pid)}}
        else if(A.k==='th')o.L.push({id,s:'th',k:'t',x:A.x});else if(A.k==='m'){if(!o.L.some(z=>z.k==='m'))o.L.push({id,s:'crawl',k:'m'})}
        else{let x2=A.x,s='crawl';if(A.k==='req'){const q=o.req.find(z=>z.id===A.id);if(!q)return false;x2=T(q.w);s=q.place==='Opening titles'?'open':q.place==='End cards'?'end':q.place==='Thanks'?'th':'crawl'}
          const ln={id,s,k:'t',x:x2};if(s==='crawl'){const i=o.L.findIndex(l=>l.s==='crawl'&&l.k==='t'&&/©|fictitious|filmed on location/i.test(l.x||''));o.L.splice(i<0?o.L.length:i,0,ln)}else o.L.push(ln)}})},
    pok(key,line){mut(o=>{o.pok=Object.assign({},o.pok||{},{[key]:line})})},
    pdis(key,on){mut(o=>{if(on)o.pdis[key]=1;else delete o.pdis[key]})},
    reqAdd(){const id='q'+nid();mut(o=>{o.req.push({id,w:'',place:'End cards',who:'',logo:false})});editReq=id;setTimeout(()=>{const x=document.querySelector('.cr-req input');if(x)x.focus()},60)},
    reqEd(id){editReq=id;render()},
    reqSet(id,k,v){mut(o=>{const q=o.req.find(z=>z.id===id);if(!q)return false;q[k]=typeof v==='boolean'?v:T(v)})},
    reqDel(id,b){if(!conf(b))return;mut(o=>{o.req=o.req.filter(z=>z.id!==id);delete o.pdis['req:'+id];delete o.lg['req:'+id]});editReq=null},
    logo(key,k,v){mut(o=>{o.lg[key]=Object.assign({},o.lg[key]||{},{[k]:!!v})})},
    // Sign-Off
    sign(k,inPerson){const go2=img=>{mut(o=>{const P=pmap();const V=vstate(o,P);const sn=snap(o,P);let v=V.last&&!V.signed?V.last:null;
        if(!v){v={n:(V.last?V.last.n:0)+1,at:Date.now(),snap:sn,mu:1,mh:1,pl:1,cn:1};o.v.push(v)}
        if(V.moved&&v===V.last){/* rec 116: the earlier signature is kept as signed on the list before the change; both sign again */v.old=Object.assign({},v.old||{},v.P?{P:v.P}:{},v.D?{D:v.D}:{});v.snap=sn;v.mu=1;v.pl=1;v.cn=1;delete v.P;delete v.D}
        if(v.old)delete v.old[k];
        const dir=[...P.values()].find(p=>titles(p).some(t=>/^director$/i.test(t)));const S2={n:inPerson?(dir?credName(dir):'Director'):meName(),at:Date.now()};
        if(img)S2.img=img;if(inPerson)S2.ip=1;v[k]=S2;if(v.P&&v.D){v.M=model(o,P);writeBack(o)}})};
      if(inPerson){try{GroveSign.inPerson('Director','',img=>go2(img))}catch(x){go2(null)}return}
      let img=null;try{const c=window.GroveSign&&GroveSign.mine&&GroveSign.mine();if(c&&c.img)img=c.img}catch(x){}go2(img)},
    // Print
    out,
    fadd(){const id='f'+nid();mut(o=>{o.fest.push({id,n:'New festival',cast:null,prod:null,titles:null,names:null})});GroveCredits.fsel(id)},
    fsel(id){fpick=String(id||'');try{localStorage.setItem(fkey(),fpick)}catch(x){}render()},
    fset(id,k,v){mut(o=>{const F=fests(o).find(z=>z.id===id);if(!F)return false;let f=o.fest.find(z=>z.id===F.rid);if(!f){f={id:'f'+nid(),fid:F.fid,n:F.n,cast:null,prod:null,titles:null,names:null};o.fest.push(f)}if(F.fid)f.fid=F.fid;if(k==='n')f.n=T(v)||f.n;else{const n=parseInt(v,10);f[k]=T(v)===''?null:n>=0?n:f[k]}})},
    fdel(id,b){if(!conf(b))return;mut(o=>{o.fest=o.fest.filter(z=>z.id!==id);if(o.fsel===id)o.fsel=(o.fest[0]||{}).id||''})},
    preview,pvJump,pvPlay,pvClose,
    // other tools
    sub(h){try{const o=rec();if(!o.L.length)return 'Credit list';const M=model(o);const n=M.open.length+M.end.length+M.crawl.filter(x=>x.k==='p').length;const V=vstate(o);return V.locked?`v${V.last.n} signed`:`${n} credits`}catch(x){return 'Credit list'}},
    due(h){try{const o=rec();if(!o.L.length)return 0;const P=pmap();return flagN(o,P)+unmetN(o,P)}catch(x){return 0}},
    songLines,
    length(){try{return rec().len}catch(x){return null}},
    facts(){const o=rec();const V=vstate(o);return {lines:o.L.length,len:o.len,locked:V.locked,signed:V.signed,version:V.last?V.last.n:0,unmet:promises(o).filter(x=>!o.pdis[x.key]&&!x.met).map(x=>x.who)}},
    // Delivery's credits file is the signed list as signed; until a list is signed, today's
    plainText(){const o=rec();const V=vstate(o);return plain('final',o,V.signed?signedM(V.last):model())},
    _model:f=>model(undefined,undefined,!!f),_ver:()=>ver,
    festText(){return plain('fest',rec(),model(undefined,undefined,true))},_flags:()=>flags(rec()),_prom:()=>promises(rec()),_build:build,_close:close,_rec:rec,_docx:k=>docx(k||'final',rec(),model())};
})();
