/* The Grove · Clearances & Releases › Music (agreed with Arsh Dec 8, 7:16 PM and Dec 11, 5:33–5:57 PM; mock design/music).
   Every piece of music in the cut, who wrote and publishes it, how it is used and for how long, and the ASCAP cue sheet
   (Excel cell for cell from ASCAP's own template, data/ascap-cue-template.xlsx, plus a PDF of the same sheet).
   It reports music; licenses stay on the Clearances side. The Grove never sends anything: she logs sends herself.
   A piece IS its Music clearance (clc~, kind Music): src, tf (Temp / Final) and wr [{id, r, n, so, ipi, sh}] live on it.
     clq~<id>   a cue: p (piece), s (sheet id), u (usage), i / o (sec in the cut), d (length typed alone, sec), at
     clmus      sheets [{id, n, h {cls, date, cat, dur, title, co, by, email, ver, air, net, aka, ep, epaka, epno, prodno, addr},
                sent [{id, d, to, cut, as, snap}], exp {at, lk, snap, cls}}]
   Out of date: Post Schedule's picture lock changed since the last export or print → a bar with what changed since the
   sheet last sent (or exported). The next export / print clears it; once a send is logged the sheet goes out as a Revision.
   Rows that need something carry a red left edge; clicking the edge shows what, under the row. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const pad=n=>String(n).padStart(2,'0');
  const isoD=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const today=()=>isoD(new Date());
  const md=s=>{if(!s)return '';const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-US',{month:'short',day:'numeric'})};
  const longD=s=>{if(!s)return '';const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})};
  const USAGE=[['BI','Background Instrumental'],['BV','Background Vocal'],['VI','Visual Instrumental'],['VV','Visual Vocal'],['MT','Main Title Theme'],['ET','End Title Theme'],['Logo','Logo']];
  const UW=Object.fromEntries(USAGE);
  const ROLES=['Composer','Publisher','Arranger'];
  const SRC=['Original score','Licensed','Library','Public domain'];
  // ASCAP's own lists, read from its template's hidden sheet (Version, Category, Affiliation in its order and groups)
  const VERS=['(Unknown)','Airline','Cable','Edited for TV','Home Video','Internet','Music Video','Network','New Media','Non Broadcast','Non US','PBS','Syndicated','Theatrical','Theme Park','US'];
  const CATS="Arts|Broadcast|Broadcast Series|Cartoon|Cartoon Series|Children's Show|Children's Special|Cinema|Daytime Soap|Entertainment News|Finance|First Run Syndicated|Game Show|Health|Hobbies/Craft|Instructional|Magazine News|Mini-Series|Movie|Music|Music Special|Music Video|Music Video Series|News|Non Broadcast|Non Broadcast Series|Novela|Paid Programs|Pelicula|Play-off Sport|Pseudo-Sport|Public Affairs|Reality|Religious|Religious Special|Seasonal Special|Series|Special|Sporting Event|Sports|Sports Anthology|Sports Related|Syndicated|Talk Show|Team vs. Team Sport|Theme Park|Theme Park Series|Trailer|TV Movie".split('|');
  const AFFG=[['ASCAP','BMI','SESAC'],['SOCAN','PRS','NS','PD','Unknown'],"ABRAMUS|ACAM|ACDAM|ACUM|ADAGP|ADDAF|AEPI|AGADU|AGAYC|AKKA|AKM|ALBAUTOR|ALCS|AMAR|AMCOS|AMRA|APA|APDASPAC|APDAYC|APRA|ARGENTOR|ARS|ARTISJUS|ASCAP|ASSIM|AUME|AWA|BBDA|BCDA|BEELDRECH|BGDA|BILD-KUN|BMDA|BMI|BNDA|BONO|BSCAP|BSDA|BUBEDRA|BUCUDA|BUMA|BUMDA|BURIDA|BUS|BUTODRA|CAPAC|CASH|CASP|CHA|CMRRA|COMPASS|COPY-DAN|COSCAP|COSGA|COSOMA|COTT|DACS|DALRO|DPRS|DSS|EAU|ECCO|FILMAUTOR|FILSCAP|FOX|GEMA|GESATCH|GMR|HAA|HDS|HUNGART|IMRO|IPRS|JACAP|JASRAC|KCI|KODA|KOMCA|KOPIOSTO|LAA|LATGA|MACP|MASA|MCPS|MCSC|MCSK|MCSN|MCT|MESAM|MRS|MSG|MUSICAUT|MUST|NASCAM|NCB|NS|OMDA|ONDA|OSA|PD|PROCAN|PRS|RAO|SABAM|SACD|SACEM|SACERAU|SACM|SACVEN|SADA|SADAIC|SADEMBRA|SADH|SAMRO|SARRAL|SAYCE|SAYCO|SAZAS|SBACEM|SBAT|SCAU|SCD|SDRM|SESAC|SGAE|SIAE|SICAM|SLPRS|SOBODAYC|SOCAN|SOCINADA|SOCINPRO|SODACT|SODART|SODRAC|SOFAM|SOKOJ|SOMAAP|SONECA|SOZA|SPA|SPAC|SPACEM|SPACEMF|STEF|STEMRA|STIM|SUISA|TEATERAU|TEOSTO|TONO|UACRR|UBC|UCMR|Unknown|VAGA|VBK|VCPMC|VEGAP|VISCOPY|WORT|ZAIKS|ZAMCOPS|ZAMP|ZIMRA".split('|')];
  // rec 89: each society is listed once, under the first group that has it. The codes kept on a piece are unchanged
  AFFG.forEach((g,i)=>{const had=new Set(AFFG.slice(0,i).flat());AFFG[i]=g.filter(x=>!had.has(x))});
  const AFFN={NS:'NS (No Society)',PD:'PD (Public domain)'};
  const CST=['To do','Planned','Cleared','Not cleared'];
  let psel=null,cur='main',mtab='Cues',cmpOpen=true,allWhy=false;const why=new Set();

  // ---------- records
  const lvl=()=>{const h=H();return h?h.level('clear'):'n'};
  const canEdit=()=>['e','o'].includes(lvl());
  const all=t=>{const h=H();if(!h)return [];const out=[];for(const [id,r] of h.records)if(r&&!r.x&&r.t===t&&r.d)out.push(Object.assign({},r.d,{id}));return out.sort((a,b)=>(a.at||0)-(b.at||0))};
  const get=id=>{const h=H();const r=h&&h.get(id);return r&&r.d&&!r.x?Object.assign({},r.d,{id}):null};
  function put(t,o){const h=H();if(!h||!canEdit())return;const d=Object.assign({},o);delete d.id;h.put(o.id,{t,ar:'clear',w:['clear'],d})}
  const DEFS=()=>({id:'main',n:'',h:{},sent:[],exp:null});
  function cfg(){const h=H();const r=h&&h.get('clmus');const c=r&&r.d?JSON.parse(JSON.stringify(r.d)):{};if(!Array.isArray(c.sheets)||!c.sheets.length)c.sheets=[DEFS()];c.sheets.forEach(s=>{s.h=s.h||{};s.sent=s.sent||[]});return c}
  function putCfg(c){const h=H();if(h&&canEdit())h.put('clmus',{t:'clmus',ar:'clear',w:['clear'],d:c})}
  const sheet=c=>{c=c||cfg();return c.sheets.find(s=>s.id===cur)||(cur=c.sheets[0].id,c.sheets[0])};
  // rec 120: a licensed song is two licenses, sync and master, and shows the less finished of the two (the rule Clearances uses)
  const st1=c=>Math.max(1,Math.min(4,+c.st||1)),st2=c=>Math.max(1,Math.min(4,+((c.m2||{}).st)||1)),lic2=c=>srcOf(c)==='Licensed';
  const cst=c=>{const x=st1(c);if(!lic2(c))return x;const y=st2(c);return x===4||y===4?4:Math.min(x,y)};
  const cstTxt=c=>{const T=s=>GroveHouse.cap(CST[s-1]);return lic2(c)?`Sync ${T(st1(c))} · Master ${T(st2(c))}`:T(st1(c))};
  const pieces=()=>all('clc').filter(c=>c.kind==='Music'&&!c.nn);
  const srcOf=p=>p.src||(p.plan==='Original'?'Original score':p.plan==='License'?'Licensed':'');
  const cueLen=q=>q.i!=null&&q.o!=null&&q.o>q.i?q.o-q.i:(q.d!=null?q.d:null);
  function cuesOf(sid){const P=new Map(pieces().map(p=>[p.id,p]));return all('clq').filter(q=>(q.s||'main')===sid&&P.has(q.p)).sort((a,b)=>(a.i==null)-(b.i==null)||(a.i??0)-(b.i??0)||(a.at||0)-(b.at||0)).map((q,k)=>Object.assign(q,{no:k+1,pc:P.get(q.p)}))}
  const allCues=()=>{const P=new Set(pieces().map(p=>p.id));return all('clq').filter(q=>P.has(q.p))};

  // ---------- time: In / Out h:mm:ss, Length min:sec
  function tP(v){v=String(v??'').trim();if(!v)return null;if(!/^\d+(:\d{1,2}){0,2}$/.test(v))return undefined;const p=v.split(':').map(Number);if(p.slice(1).some(x=>x>59))return undefined;return p.reduce((a,x)=>a*60+x,0)}
  const hms=s=>s==null?'':`${Math.floor(s/3600)}:${pad(Math.floor(s%3600/60))}:${pad(s%60)}`;
  const ms=s=>s==null?'':`${pad(Math.floor(s/60))}:${pad(s%60)}`;

  // ---------- Post Schedule: picture lock and the locked cut
  const post=()=>{try{return GrovePost.rec()}catch(x){return null}};
  function lockSig(){const R=post();const L=R&&R.lock;if(!L)return '';if(L.on)return `L|${L.iso||''}|${L.at||0}`;return L.was?`U|${L.was.un||''}|${L.was.iso||''}`:''}
  function lockLine(){const R=post();const L=R&&R.lock;if(!L)return '';if(L.on)return `Picture was ${L.was||(sheet().exp&&sheet().exp.lk)?'locked again':'locked'} on ${md(L.iso)}.`;return L.was?`Picture was unlocked on ${md(L.was.un)}.`:''}
  function lockedCut(){const h=H();if(!h)return null;const C=[];for(const [id,r] of h.records)if(r&&!r.x&&r.t==='pcut'&&r.d)C.push(Object.assign({},r.d,{id}));C.sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.ord||0)-(b.ord||0));
    const R=post();let li='';try{li=R&&R.lock&&R.lock.on?R.lock.iso:GrovePost.lockIso()}catch(x){}
    const L=li?C.filter(c=>c.date&&c.date<=li):C;return L.length?L[L.length-1]:null}

  // ---------- the sheet's header (defaults filled in from the production)
  function creator(){const h=H();const d=h&&h.doc;const m=d&&d.members&&d.members[d.creator]||{};return {n:m.n||'',e:m.e||''}}
  const prodTitle=()=>{const h=H();return (h&&h.doc&&h.doc.title)||(typeof PROD!=='undefined'&&PROD&&PROD.title)||''};
  const company=()=>{const h=H();return ((h&&h.doc&&h.doc.settings)||{}).company||''};
  function hdr(s){const h=s.h||{},cr=creator(),lc=lockedCut();
    return {cls:h.cls||(s.sent.length?'Revision':'Original'),date:h.date||(s.exp?isoD(new Date(s.exp.at)):today()),cat:h.cat||'Movie',dur:h.dur!=null?h.dur:(lc&&lc.rt!=null?+lc.rt:null),
      title:h.title||prodTitle(),co:h.co||company(),by:h.by||cr.n,email:h.email||cr.e,ver:h.ver||'Non Broadcast',air:h.air||'',net:h.net||'',aka:h.aka||'',ep:h.ep||'',epaka:h.epaka||'',epno:h.epno||'',prodno:h.prodno||'',addr:h.addr||''}}
  const MAND=[['cls','Classification'],['date','Date prepared'],['cat','Category'],['dur','Program duration'],['title','Program title'],['co','Production company'],['by','Prepared by'],['email','Email']];
  const hdrIss=s=>{const x=hdr(s);return MAND.filter(([k])=>x[k]==null||x[k]==='').map(([,l])=>`${l} is empty`)};

  // ---------- what needs something
  const affOk=v=>v&&v!=='Unknown';
  function pieceIss(p,cues,anyCues){const out=[];const src=srcOf(p);const W=p.wr||[];
    if(anyCues&&!cues.length)out.push('In Clearances but not in the cut');
    if(!cues.length)return out;
    if(cst(p)!==3)out.push(lic2(p)?cstTxt(p):cst(p)===4?'Not cleared':'License not cleared yet');
    if(p.tf==='Temp')out.push('Temp music still in the cut');
    if(!W.some(w=>w.r!=='Publisher'&&String(w.n||'').trim()))out.push('No composer yet');
    if(src==='Public domain'&&!W.some(w=>w.r==='Arranger'))out.push('Public domain with no arranger');
    if(src!=='Licensed'){const wsum=W.filter(w=>w.r!=='Publisher'&&w.sh!=null).reduce((a,w)=>a+(+w.sh||0),0),psum=W.filter(w=>w.r==='Publisher'&&w.sh!=null).reduce((a,w)=>a+(+w.sh||0),0);
      if(W.some(w=>w.r!=='Publisher')&&Math.round(wsum*100)!==10000)out.push(`Composers at ${+wsum.toFixed(2)}%`);
      if(W.some(w=>w.r==='Publisher')&&Math.round(psum*100)!==10000)out.push(`Publishers at ${+psum.toFixed(2)}%`)}
    const unk=W.filter(w=>String(w.n||'').trim()&&!affOk(w.so)).map(w=>w.n);if(unk.length)out.push(`Society unknown: ${unk.join(', ')}`);
    return out}
  function cueIss(q,pi){const out=[];if(!q.u)out.push('Usage missing');if(q.i!=null&&q.o!=null&&q.o<=q.i)out.push('Out is before In');else if(cueLen(q)==null)out.push('Length missing');return out.concat(pi.filter(x=>x!=='In Clearances but not in the cut'))}

  // ---------- compare against the last sent (or exported) sheet
  const snapOf=Q=>Q.map(q=>({id:q.id,n:q.pc.n||'',u:q.u||'',i:q.i??null,o:q.o??null,l:cueLen(q),no:q.no}));
  function base(s){const L=s.sent.filter(x=>x.snap);if(L.length){const b=L[L.length-1];return {snap:b.snap,txt:`Since the sheet sent ${md(b.d)}`}}return s.exp&&s.exp.snap?{snap:s.exp.snap,txt:`Since the sheet exported ${md(isoD(new Date(s.exp.at)))}`}:null}
  function diff(s,Q){const b=base(s);if(!b)return null;const now=snapOf(Q),was=new Map(b.snap.map(x=>[x.id,x])),out={txt:b.txt,rows:[],tag:new Map()};
    for(const x of now){const w=was.get(x.id);if(!w){out.rows.push(['Added',x]);out.tag.set(x.id,'Added');continue}
      const ch=[];if(w.n!==x.n)ch.push(`was ${w.n}`);if(w.u!==x.u)ch.push(`usage ${w.u||'—'} → ${x.u||'—'}`);if(w.i!==x.i||w.o!==x.o)ch.push(`${hms(w.i)||'—'} → ${hms(w.o)||'—'} now ${hms(x.i)||'—'} → ${hms(x.o)||'—'}`);else if(w.l!==x.l)ch.push(`length ${ms(w.l)||'—'} → ${ms(x.l)||'—'} (min:sec)`);
      if(ch.length){out.rows.push(['Changed',x,ch.join(' · ')]);out.tag.set(x.id,'Changed')}was.delete(x.id)}
    for(const w of was.values())out.rows.push(['Removed',w]);return out}
  const stale=s=>!!(s.exp&&s.exp.lk!==lockSig());
  function markExported(){if(!canEdit())return;const c=cfg(),s=sheet(c);const Q=cuesOf(s.id);const x=hdr(s);s.exp={at:Date.now(),lk:lockSig(),snap:snapOf(Q),cls:x.cls};if(!s.h.date)s.h.date=today();putCfg(c)}

  // ---------- CSS
  const css=`
  .mu-need{border:0;background:none;padding:0;margin:0;font:inherit;color:#b00012;cursor:pointer;text-align:left}.mu-need b{color:#b00012}
  .mu-st{display:inline-block;font:900 11px Lato,sans-serif;text-transform:capitalize;border:1.5px solid #111;padding:2px 8px;white-space:nowrap}.mu-st.s{background:#111;color:#fff}
  .mu-u{display:inline-block;font:900 10.5px Lato,sans-serif;border:1.5px solid #111;padding:0 5px;margin-right:4px;vertical-align:1px}
  .mu-t td{padding:6px 10px}.mu-t td.ed{padding:3px 4px}
  .mu-in{width:100%;box-sizing:border-box;font:inherit;font-size:13.5px;border:1.5px solid transparent;background:transparent;padding:5px 6px;color:#111;border-radius:0}.mu-in:hover{border-color:#ddd6c9}.mu-in:focus{outline:0;border-color:#bd5103;background:#fff}.mu-in:disabled{border-color:transparent}
  .mu-in.n{text-align:right;font-variant-numeric:tabular-nums}.mu-in.b{font-weight:700}
  select.mu-in{appearance:none;-webkit-appearance:none;cursor:pointer;padding-right:4px}
  .mu-us{display:flex;align-items:center}.mu-us select{flex:1;min-width:0}.mu-t.nar .mu-us select{font-weight:900}.mu-t.nar th{white-space:normal}
  .mu-len{display:block;text-align:right;font-weight:900;font-variant-numeric:tabular-nums;padding:5px 6px}
  .cl-t td.mu-e{position:relative;cursor:pointer}.cl-t td.mu-e.bad{box-shadow:inset 6px 0 0 #b00012}.cl-t td.mu-e.bad:hover{box-shadow:inset 9px 0 0 #b00012}
  .mu-why td{border-top:1px dashed #b00012!important;padding:7px 16px 9px 22px!important;font-size:13px;background:#fff}.mu-why b{color:#b00012;font-size:10.5px;text-transform:capitalize;margin-right:10px}.mu-why span+span:before{content:" · "}
  .mu-new{display:inline-block;font:900 9.5px Lato,sans-serif;text-transform:capitalize;background:#bd5103;color:#fff;padding:1px 6px;margin-left:6px;vertical-align:1px}
  tr.mu-ch td{background:#fdf3ea}
  .mu-x{border:0;background:none;font:900 13px Lato,sans-serif;cursor:pointer;color:#111;padding:4px 6px;opacity:1}.mu-x:hover{opacity:1;color:#b00012}.mu-x[data-sure]{opacity:1;color:#b00012;font-size:11.5px}
  .mu-bar{background:#fff;border:1.5px solid #111;border-left:6px solid #bd5103;padding:12px 16px;display:flex;flex-direction:column;gap:10px}
  .mu-bar .cmp{display:flex;gap:14px;align-items:baseline;cursor:pointer;background:none;border:0;padding:0;text-align:left;font:inherit;color:#111}.mu-bar .cmp b{font:600 18px "EB Garamond",serif}
  .mu-k{width:110px;white-space:nowrap;font-weight:900;font-size:11px;text-transform:capitalize}.mu-k.a{color:#12501a}.mu-k.c{color:#bd5103}.mu-k.d{color:#b00012}
  .mu-cr{display:flex;flex-direction:column;gap:10px;margin-top:10px}.mu-cr span{display:block;font-size:10.5px;font-weight:900;text-transform:capitalize;margin-bottom:3px}.mu-cr input,.mu-cr textarea{width:100%;box-sizing:border-box;border:1.5px solid #c9c0b0;padding:6px 8px;font:13px Lato,sans-serif}
  .mu-hd{padding:4px 16px 16px}.mu-g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
  .mu-g4 label>span,.mu-lb{display:block;font-size:10.5px;font-weight:900;text-transform:capitalize;margin-bottom:4px}
  .mu-g4 input,.mu-g4 select{width:100%;box-sizing:border-box;font:400 13.5px Lato,sans-serif;border:1.5px solid #c9c0b0;background:#fff;padding:7px 9px;color:#111}
  .mu-g4 label.bad input,.mu-g4 label.bad select{border-color:#b00012}
  .mu-more{margin-top:14px}.mu-more>summary{font-weight:900;cursor:pointer;margin-bottom:10px;list-style:none}.mu-more>summary::-webkit-details-marker{display:none}
  .mu-where{padding:10px 16px 14px;display:flex;flex-direction:column;gap:4px;border-top:1px solid #ece4d6}.mu-where>b{font-size:10.5px;text-transform:capitalize}
  .mu-wl{display:flex;flex-direction:column;margin-top:10px;border-top:1.5px solid #111}.mu-w{padding:10px 0;border-bottom:1px solid #ece4d6;display:flex;flex-direction:column;gap:6px}
  .mu-w .r1{display:grid;grid-template-columns:118px minmax(0,1fr) 28px;gap:6px;align-items:center}.mu-w .r2{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) 76px;gap:6px}
  .mu-w input,.mu-w select{width:100%;box-sizing:border-box;border:1.5px solid #c9c0b0;padding:6px 7px;font:13.5px Lato,sans-serif;background:#fff;color:#111}.mu-w .r1 input{font-weight:700}.mu-w .n{text-align:right}
  .mu-w label>span{display:block;font-size:10px;font-weight:900;text-transform:capitalize;margin-bottom:2px}
  .mu-add{display:flex;gap:14px;flex-wrap:wrap;margin-top:8px}.mu-tot{display:flex;gap:18px;margin-top:8px;font-weight:700}.mu-tot b{color:#12501a}.mu-tot b.off{color:#b00012}
  .mu-cl{display:flex;flex-direction:column;gap:4px;margin-top:10px;font-weight:700}.mu-cl>div{display:flex;align-items:center;gap:8px}.mu-cl b{display:inline-block;min-width:22px}
  .mu-seg2{display:flex;border:1.5px solid #111}.mu-seg2 button{flex:1;font:900 13px Lato,sans-serif;padding:8px;border:0;background:#fff;color:#111;cursor:pointer}.mu-seg2 button+button{border-left:1.5px solid #111}.mu-seg2 button.on{background:#111;color:#fff}
  .mu-pc{border-bottom:1px solid #ece4d6;padding:10px 2px 10px 10px;display:flex;flex-direction:column;gap:6px;background:#fff}.mu-pc.bad{box-shadow:inset 5px 0 0 #b00012}.mu-pc .tp{display:flex;gap:8px;align-items:baseline;cursor:pointer}
  .mu-pc .g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.mu-pc .g3 input{width:100%;box-sizing:border-box;border:1.5px solid #c9c0b0;padding:6px;font:15px Lato,sans-serif;text-align:right}
  .mu-pc .g3 label>span{display:block;font-size:10px;font-weight:900;text-transform:capitalize;margin-bottom:2px}.mu-pc select{border:1.5px solid #c9c0b0;padding:6px;font:15px Lato,sans-serif;width:100%;background:#fff}
  .mu-pwhy{font-size:12.5px;border-top:1px dashed #b00012;padding-top:6px}
  .mu-pr .hg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px 16px;flex:1;font:11px Lato,sans-serif}.mu-pr .hg b{display:block;font-size:8.5px;letter-spacing:.06em;text-transform:uppercase}
  .mu-pr table{width:100%;border-collapse:collapse;font:10px Lato,sans-serif}.mu-pr th{background:#111;color:#fff;font-size:8.5px;text-align:left;padding:4px;letter-spacing:.03em;text-transform:uppercase;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .mu-pr td{padding:3px 4px;border-bottom:1px solid #e5dccd;vertical-align:top}.mu-pr tr.f td{border-top:1.5px solid #111}
  .mu-ptab{display:flex;overflow-x:auto;border-bottom:1.5px solid #111;margin:-4px 0 4px}.mu-ptab button{flex:none;font:900 13px Lato,sans-serif;padding:10px 12px;border:0;background:none;color:#111;cursor:pointer;white-space:nowrap}.mu-ptab button.on{color:#bd5103;box-shadow:inset 0 -3px 0 #bd5103}
  @media(max-width:760px){.mu-g4{grid-template-columns:repeat(2,minmax(0,1fr))}.wrap.mu-on{grid-template-columns:0 1fr auto}.wrap.mu-on .side{overflow:hidden;border:0;padding:0}.wrap.mu-on .main{padding:12px 10px 40px}.wrap.mu-on .gp-bw{display:none}.mu-ph .cl-top h1{font-size:28px}}`;
  function addCss(){if(document.getElementById('muCss'))return;const s=document.createElement('style');s.id='muCss';s.textContent=css;document.head.appendChild(s)}

  // ---------- the page
  const tagSt=p=>{const st=cst(p);return `<span class="cl-sc s${st===3?3:st===2?2:1}"${lic2(p)?' style="white-space:normal;text-align:left"':''}>${e(cstTxt(p))}</span>`};
  const isPhone=()=>window.innerWidth<=760;
  const affSel=(v,on)=>`<option value=""></option>${AFFG.map((g,i)=>`<optgroup label="${['Most used','Also common','All societies'][i]}">${g.map(a=>`<option value="${a}" ${a===v?'selected':''}>${e(AFFN[a]||a)}</option>`).join('')}</optgroup>`).join('')}`;
  const usageOpts=(v,sh)=>`<option value="" ${v?'':'selected'}></option>`+USAGE.map(([k,w])=>`<option value="${k}" ${k===v?'selected':''}>${e(sh?k:w)}</option>`).join('');
  const whyRow=(key,iss,n)=>why.has(key)||allWhy?`<tr class="mu-why"><td colspan="${n}"><b>Needs</b>${iss.map(x=>`<span>${e(x)}</span>`).join('')}</td></tr>`:'';
  const pList=()=>`<datalist id="muPcs">${pieces().map(p=>`<option value="${e(p.n||'')}"></option>`).join('')}</datalist>`;

  function cueTable(s,Q,PI,D,ed){const tag=D&&stale(s)?D.tag:new Map();
    const rows=Q.map(q=>{const iss=cueIss(q,PI.get(q.p)||[]);const key='q:'+q.id,t=tag.get(q.id);const both=q.i!=null&&q.o!=null;const L=cueLen(q);
      return `<tr class="r${psel===q.p?' on':''}${t?' mu-ch':''}" data-q="${q.id}" onclick="GroveMusic.rowPick(event,'${q.p}')"><td class="n mu-e${iss.length?' bad':''}" ${iss.length?`title="What it needs" onclick="event.stopPropagation();GroveMusic.why('${key}')"`:''}>${q.no}</td>
        <td class="ed"><input class="mu-in b" list="muPcs" aria-label="Cue ${q.no} piece" value="${e(q.pc.n||'')}" ${ed?'':'disabled'} data-keep="mq:${q.id}:p" onchange="GroveMusic.qPiece('${q.id}',this.value)">${t?`<span class="mu-new">${t}</span>`:''}</td>
        <td class="ed"><div class="mu-us">${q.u&&!psel?`<span class="mu-u">${e(q.u)}</span>`:''}<select class="mu-in" aria-label="Usage" ${ed?'':'disabled'} onchange="GroveMusic.qset('${q.id}','u',this.value)">${usageOpts(q.u,!!psel)}</select></div></td>
        <td class="ed"><input class="mu-in n" aria-label="In (h:mm:ss)" value="${hms(q.i)}" ${ed?'':'disabled'} data-keep="mq:${q.id}:i" onchange="GroveMusic.qset('${q.id}','i',this.value)"></td>
        <td class="ed"><input class="mu-in n" aria-label="Out (h:mm:ss)" value="${hms(q.o)}" ${ed?'':'disabled'} data-keep="mq:${q.id}:o" onchange="GroveMusic.qset('${q.id}','o',this.value)"></td>
        <td class="ed">${both?`<span class="mu-len">${ms(L)}</span>`:`<input class="mu-in n" style="font-weight:900" aria-label="Length (min:sec)" value="${ms(q.d)}" ${ed?'':'disabled'} data-keep="mq:${q.id}:d" onchange="GroveMusic.qset('${q.id}','d',this.value)">`}</td>
        <td>${tagSt(q.pc)}</td><td class="act">${ed?`<button class="mu-x" aria-label="Remove cue ${q.no}" onclick="event.stopPropagation();GroveMusic.qdel('${q.id}',this)">✕</button>`:''}</td></tr>${whyRow(key,iss,8)}`}).join('');
    const add=ed?`<tr><td></td><td colspan="7" class="ed"><input class="cl-add" list="muPcs" aria-label="Add a cue" placeholder="+ Cue: type a piece’s name" onchange="if(this.value.trim()){const v=this.value;this.value='';GroveMusic.qadd(v)}"></td></tr>`:'';
    const nar=!!psel;return `<div class="cl-ox"><table class="cl-t mu-t${nar?' nar':''}" style="min-width:${nar?600:860}px"><colgroup><col style="width:46px"><col><col style="width:${nar?78:230}px"><col style="width:${nar?84:100}px"><col style="width:${nar?84:100}px"><col style="width:${nar?84:120}px"><col style="width:${nar?92:104}px"><col style="width:${nar?30:40}px"></colgroup>
      <thead><tr><th class="n">#</th><th>Cue</th><th>Usage</th><th class="n">In${nar?'':' (h:mm:ss)'}</th><th class="n">Out${nar?'':' (h:mm:ss)'}</th><th class="n">${nar?'Length':'Length (min:sec)'}</th><th>License</th><th></th></tr></thead><tbody>${rows}${add}</tbody></table></div>`}
  function pieceTable(P,QA,PI,ed){const inCut=p=>QA.filter(q=>q.p===p.id).length;const L=P.slice().sort((a,b)=>(!inCut(a))-(!inCut(b)));
    const rows=L.map(p=>{const iss=PI.get(p.id)||[];const key='p:'+p.id;const who=(p.wr||[]).filter(w=>w.r!=='Publisher'&&String(w.n||'').trim()).map(w=>w.n).join(', ');
      return `<tr class="r${psel===p.id?' on':''}" onclick="GroveMusic.pick('${p.id}')"><td class="mu-e${iss.length?' bad':''}" ${iss.length?`title="What it needs" onclick="event.stopPropagation();GroveMusic.why('${key}')"`:''} style="padding-left:16px"><b>${e(p.n||'Untitled')}</b></td><td>${e(srcOf(p))}</td><td>${e(who)}</td><td class="n">${inCut(p)}</td><td>${tagSt(p)}</td></tr>${whyRow(key,iss,5)}`}).join('');
    const add=ed?`<tr><td colspan="5" class="ed"><input class="cl-add" aria-label="Add a piece" placeholder="+ Piece" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveMusic.padd(this.value)"></td></tr>`:'';
    return `<div class="cl-ox"><table class="cl-t mu-t" style="min-width:640px"><colgroup><col><col style="width:150px"><col style="width:250px"><col style="width:64px"><col style="width:104px"></colgroup><thead><tr><th>Piece</th><th>Source</th><th>Written By</th><th class="n">Cues</th><th>License</th></tr></thead><tbody>${rows}${add}</tbody></table></div>`}
  function sheetBody(c,s,ed){const x=hdr(s),dis=ed?'':'disabled';const bad=k=>x[k]==null||x[k]===''?' class="bad"':'';
    const I=(l,k,o)=>`<label${MAND.some(m=>m[0]===k)?bad(k):''}><span>${l}</span><input ${o&&o.type?`type="${o.type}"`:''} value="${e(o&&o.v!=null?o.v:x[k])}" ${dis} data-keep="mh:${k}" onchange="GroveMusic.hset('${k}',this.value)"></label>`;
    const S=(l,k,L,lab)=>`<label${bad(k)}><span>${l}</span><select ${dis} onchange="GroveMusic.hset('${k}',this.value)">${L.map(v=>`<option ${v===x[k]?'selected':''}>${e(v)}</option>`).join('')}</select></label>`;
    let h=`<div class="mu-hd"><div class="mu-g4">${S('Classification','cls',['Original','Revision'])}${I('Date prepared','date',{type:'date'})}${S('Category','cat',CATS)}${I('Program duration (min:sec)','dur',{v:ms(x.dur)})}
      ${I('Program title','title')}${I('Production company','co')}${I('Prepared by','by')}${I('Email','email',{type:'email'})}${S('Version','ver',VERS)}</div>
      <details class="mu-more"><summary>More Fields (optional)</summary><div class="mu-g4">${I('Initial airdate','air',{type:'date'})}${I('Network / source','net')}${I('Program title AKA','aka')}${I('Episode title','ep')}${I('Episode title AKA','epaka')}${I('Episode number','epno')}${I('Production number','prodno')}${I('Mailing address','addr')}</div></details>`;
    if(c.sheets.length>1)h+=`<div class="mu-g4" style="margin-top:14px">${I('Sheet name','n',{v:s.n||''})}</div>`;
    if(ed)h+=`<div style="display:flex;gap:8px;margin-top:14px"><button class="cl-btn s" onclick="GroveMusic.sheetAdd()">+ Sheet for another cut</button>${c.sheets.length>1&&s.id!=='main'?`<button class="cl-btn s" onclick="GroveMusic.sheetDel(this)">Delete this sheet</button>`:''}</div>`;
    return h+'</div>'}
  function sentBody(s,ed,Q){const L=s.sent;const cutN=(()=>{const lc=lockedCut();return lc?`${lc.n||'Cut'}${lc.rt!=null?' · '+ms(+lc.rt)+' (min:sec)':''}`:''})();
    const rows=L.map(x=>`<tr><td>${e(longD(x.d))}</td><td><b>${e(x.to||'')}</b></td><td>${e(x.cut||'')}</td><td>${e(x.as||'')}</td><td class="act">${ed?`<button class="mu-x" aria-label="Remove this send" onclick="GroveMusic.sdel('${x.id}',this)">✕</button>`:''}</td></tr>`).join('');
    const add=ed?`<tr><td class="ed"><input class="mu-in" type="date" id="muSd" value="${today()}" aria-label="Date sent"></td><td class="ed"><input class="mu-in" id="muSt" list="muTo" placeholder="Sent to" aria-label="Sent to"><datalist id="muTo"><option value="ASCAP · BMI (cuesheets@rapidcue.com)"></option><option value="SESAC"></option><option value="Composer"></option><option value="NYU"></option></datalist></td><td class="ed"><input class="mu-in" id="muSc" value="${e(cutN)}" aria-label="Cut"></td><td>${e(hdr(s).cls)}</td><td class="act"><button class="cl-btn s o" onclick="GroveMusic.slog()">Log</button></td></tr>`:'';
    const so=new Set();for(const q of Q)for(const w of q.pc.wr||[])if(w.so)so.add(w.so);
    const where=[so.has('ASCAP')||so.has('BMI')?'<span>ASCAP and BMI: <b>cuesheets@rapidcue.com</b> (one email reaches both)</span>':'',so.has('SESAC')?'<span>SESAC: by email to SESAC</span>':''].filter(Boolean).join('');
    return `<div class="cl-ox"><table class="cl-t mu-t" style="min-width:640px"><colgroup><col style="width:150px"><col><col style="width:200px"><col style="width:100px"><col style="width:64px"></colgroup><thead><tr><th>Date</th><th>Sent To</th><th>Cut</th><th>As</th><th></th></tr></thead><tbody>${rows}${add}</tbody></table></div>${where?`<div class="mu-where"><b>Where it goes</b>${where}</div>`:''}`}
  function html(){addCss();const ed=canEdit();const c=cfg(),s=sheet(c);const P=pieces(),Q=cuesOf(s.id),QA=allCues();const anyC=QA.length>0;
    const PI=new Map(P.map(p=>[p.id,pieceIss(p,QA.filter(q=>q.p===p.id),anyC)]));if(psel&&!P.some(p=>p.id===psel))psel=null;
    const tot=Q.reduce((a,q)=>a+(cueLen(q)||0),0),x=hdr(s);const D=diff(s,Q);
    const nIss=Q.filter(q=>cueIss(q,PI.get(q.p)||[]).length).length+P.filter(p=>(PI.get(p.id)||[]).length).length+(hdrIss(s).length?1:0);
    const chip=s.sent.length?`<span class="mu-st s">Sent ${md(s.sent[s.sent.length-1].d)}${s.sent[s.sent.length-1].cut?' · '+e(String(s.sent[s.sent.length-1].cut).split(' · ')[0]):''}</span>`:`<span class="mu-st">Draft</span>`;
    const ph=isPhone();{const wr=document.querySelector('.wrap');if(wr)wr.classList.add('mu-on')}
    let h=`${pList()}${ph?`<div class="mu-ptab" role="tablist">${['Releases','Clearances','Music','Permits','Insurance','Forms'].concat(window.GroveClear&&GroveClear.pageOn('SAG-AFTRA')?['SAG-AFTRA']:[]).map(t=>`<button class="${t==='Music'?'on':''}" onclick="go('${t}')">${t}</button>`).join('')}</div>`:''}<div class="cl-top${ph?' mu-ph':''}"><h1>Music</h1>${chip}<div class="sp">${Q.length?`${GrovePrint.bwToggle()}<button class="cl-btn" onclick="GroveMusic.print()">Print</button><button class="cl-btn o" onclick="GroveMusic.excel(this)">Export Excel</button>`:''}</div></div>`;
    if(c.sheets.length>1)h+=`<div class="cl-seg" role="group">${c.sheets.map((t,i)=>`<button type="button" class="${t.id===s.id?'on':''}" onclick="GroveMusic.sheetGo('${t.id}')">${e(t.n||(i?'Sheet '+(i+1):'Main sheet'))}</button>`).join('')}</div>`;
    h+=`<div class="cl-sum"><span><b>${Q.length}</b>cue${Q.length===1?'':'s'}</span><span><b>${ms(tot)||'00:00'}</b>music (min:sec)</span>${x.dur!=null?`<span><b>${ms(x.dur)}</b>program (min:sec)</span>`:''}${nIss?`<button type="button" id="muNeed" class="mu-need" aria-pressed="${allWhy}" onclick="GroveMusic.whyAll()"><b>${nIss}</b>need${nIss===1?'s':''} something</button>`:''}</div>`;
    if(stale(s)){h+=`<div class="mu-bar"><div><b>${e(lockLine())}</b>${s.exp?` The cue sheet was last made on ${md(isoD(new Date(s.exp.at)))}.`:''}</div>`;
      if(D&&D.rows.length){const cnt=k=>D.rows.filter(r=>r[0]===k).length;const sum=[['Added','added'],['Changed','changed'],['Removed','removed']].filter(([k])=>cnt(k)).map(([k,l])=>`${cnt(k)} ${k==='Added'?'cue'+(cnt(k)===1?'':'s')+' ':''}${l}`).join(' · ');
        h+=`<button class="cmp" onclick="GroveMusic.cmp()"><b>${e(D.txt)}</b><span>${sum}</span><span>${cmpOpen?'▾':'▸'}</span></button>`;
        if(cmpOpen)h+=`<table class="cl-t"><tbody>${D.rows.map(([k,r,t])=>`<tr><td class="mu-k ${k==='Added'?'a':k==='Changed'?'c':'d'}">${k}</td><td><b>${k==='Removed'?'':'#'+r.no+' '}${e(r.n)}</b>${[k==='Removed'?`was #${r.no}`:'',r.u,k==='Changed'?t:r.i!=null&&r.o!=null?`${hms(r.i)} → ${hms(r.o)}`:r.l!=null?`${ms(r.l)} (min:sec)`:''].filter(Boolean).map(x=>' · '+e(x)).join('')}</td></tr>`).join('')}</tbody></table>`}
      h+=`${s.sent.length?'<div>It goes out as a Revision.</div>':''}</div>`}
    if(ph){h+=`<div class="mu-seg2" role="group">${['Cues','Pieces','Sheet'].map(t=>`<button class="${t===mtab?'on':''}" onclick="GroveMusic.mtab('${t}')">${t}</button>`).join('')}</div>`;
      if(mtab==='Cues')h+=phoneCues(Q,PI,D&&stale(s)?D.tag:new Map(),ed);else if(mtab==='Pieces')h+=`<div class="cl-g" style="border:1px solid #ddd6c9">${pieceTable(P,QA,PI,ed)}</div>`;else h+=`<div class="cl-g">${sheetBody(c,s,ed)}</div><details class="cl-g" open><summary><span class="car">▸</span><b>Sent log</b><span class="cnt">${s.sent.length}</span></summary>${sentBody(s,ed,Q)}</details>`;
      return h}
    const G=(k,t,cnt,body,dflt,bad)=>{let op=dflt;try{const o=JSON.parse(localStorage.getItem('muOpen')||'{}');if(k in o)op=o[k]}catch(x){}return `<details class="cl-g" ${op?'open':''} ontoggle="GroveMusic.fold('${k}',this.open)"><summary${bad?` style="box-shadow:inset 6px 0 0 #b00012"`:''}><span class="car">▸</span><b>${t}</b><span class="cnt">${cnt}</span></summary>${body}</details>`};
    h+=G('cues','Cues',`${Q.length} · ${ms(tot)||'00:00'} (min:sec) of music`,cueTable(s,Q,PI,D,ed),true);
    h+=G('pcs','Pieces',`${P.filter(p=>QA.some(q=>q.p===p.id)).length} in the cut${P.some(p=>!QA.some(q=>q.p===p.id))?` · ${P.filter(p=>!QA.some(q=>q.p===p.id)).length} not`:''}`,pieceTable(P,QA,PI,ed),true);
    const hi=hdrIss(s);h+=G('sh','Sheet details',[x.cls,x.cat,x.dur!=null?ms(x.dur)+' (min:sec)':'',hi.length?`${hi.length} field${hi.length===1?'':'s'} empty`:''].filter(Boolean).join(' · '),sheetBody(c,s,ed),false,hi.length);
    h+=G('log','Sent log',String(s.sent.length),sentBody(s,ed,Q),false);
    return h}
  function phoneCues(Q,PI,tag,ed){const dis=ed?'':'disabled';return Q.map(q=>{const iss=cueIss(q,PI.get(q.p)||[]);const both=q.i!=null&&q.o!=null;const t=tag.get(q.id);
      return `<div class="mu-pc${iss.length?' bad':''}"><div class="tp" onclick="GroveMusic.pick('${q.p}')"><b>${q.no}</b><span style="flex:1">${e(q.pc.n||'')}${t?`<span class="mu-new">${t}</span>`:''}</span>${tagSt(q.pc)}</div>
        <select ${dis} aria-label="Usage" onchange="GroveMusic.qset('${q.id}','u',this.value)">${USAGE.map(([k,w])=>`<option value="${k}" ${k===q.u?'selected':''}>${k} · ${e(w)}</option>`).join('')}${q.u?'':'<option value="" selected>Usage</option>'}</select>
        <div class="g3"><label><span>In (h:mm:ss)</span><input inputmode="numeric" value="${hms(q.i)}" ${dis} onchange="GroveMusic.qset('${q.id}','i',this.value)"></label><label><span>Out (h:mm:ss)</span><input inputmode="numeric" value="${hms(q.o)}" ${dis} onchange="GroveMusic.qset('${q.id}','o',this.value)"></label><label><span>Length (min:sec)</span>${both?`<span class="mu-len">${ms(cueLen(q))}</span>`:`<input inputmode="numeric" value="${ms(q.d)}" ${dis} onchange="GroveMusic.qset('${q.id}','d',this.value)">`}</label></div>
        ${iss.length?`<div class="mu-pwhy"><b style="color:#b00012">Needs</b> ${iss.map(e).join(' · ')}</div>`:''}</div>`}).join('')+(ed?`<div style="padding:10px 0"><input class="cl-add" list="muPcs" aria-label="Add a cue" placeholder="+ Cue: type a piece’s name" onchange="if(this.value.trim()){const v=this.value;this.value='';GroveMusic.qadd(v)}"></div>`:'')}

  // ---------- side panel: a piece
  function panelHTML(){const p=psel&&get(psel);if(!p)return '';const ed=canEdit(),dis=ed?'':'disabled';const s=sheet();const Q=cuesOf(s.id).filter(q=>q.p===p.id);const W=p.wr||[];const src=srcOf(p);
    const ppl=(()=>{try{return GrovePeople.all().map(x=>x.name).filter(Boolean)}catch(x){return []}})();
    const wsum=W.filter(w=>w.r!=='Publisher'&&w.sh!=null).reduce((a,w)=>a+(+w.sh||0),0),psum=W.filter(w=>w.r==='Publisher'&&w.sh!=null).reduce((a,w)=>a+(+w.sh||0),0);
    const rows=W.map(w=>`<div class="mu-w"><div class="r1"><select ${dis} aria-label="Role" onchange="GroveMusic.wset('${p.id}','${w.id}','r',this.value)">${ROLES.map(r=>`<option ${r===w.r?'selected':''}>${r}</option>`).join('')}</select>
      <input ${dis} aria-label="Name" placeholder="${w.r==='Publisher'?'Publisher':'Name'}" ${w.r!=='Publisher'?'list="muPpl"':''} value="${e(w.n||'')}" data-keep="mw:${w.id}:n" onchange="GroveMusic.wset('${p.id}','${w.id}','n',this.value)">${ed?`<button class="mu-x" aria-label="Remove" onclick="GroveMusic.wdel('${p.id}','${w.id}')">✕</button>`:''}</div>
      <div class="r2"><label><span>Society</span><select ${dis} aria-label="Society" onchange="GroveMusic.wset('${p.id}','${w.id}','so',this.value)">${affSel(w.so)}</select></label>
      <label><span>IPI #</span><input ${dis} aria-label="IPI #" value="${e(w.ipi||'')}" data-keep="mw:${w.id}:ipi" onchange="GroveMusic.wset('${p.id}','${w.id}','ipi',this.value)"></label>
      <label><span>Share %</span><input class="n" ${dis} aria-label="Share %" inputmode="decimal" value="${w.sh==null?'':w.sh}" data-keep="mw:${w.id}:sh" onchange="GroveMusic.wset('${p.id}','${w.id}','sh',this.value)"></label></div></div>`).join('');
    const off=(n,has)=>has&&src!=='Licensed'&&Math.round(n*100)!==10000;
    const hasW=W.some(w=>w.r!=='Publisher'&&(w.sh!=null||src!=='Licensed')),hasP=W.some(w=>w.r==='Publisher'&&(w.sh!=null||src!=='Licensed'));
    return `<div class="clp"><div class="hd"><input class="nm" aria-label="Piece" value="${e(p.n||'')}" ${dis} onchange="GroveMusic.pset('${p.id}','n',this.value)"><button class="cl-btn" aria-label="Close" onclick="GroveMusic.pick(null)">✕</button></div>
      <div class="chips">${tagSt(p)}<button class="cl-a" onclick="GroveShell.tool('clear','Clearances');GroveClear.cpick('${p.id}')">Open in Clearances</button></div>
      <div class="g2"><label><span>Source</span><select ${dis} onchange="GroveMusic.pset('${p.id}','src',this.value)"><option value=""></option>${SRC.map(x=>`<option ${x===src?'selected':''}>${x}</option>`).join('')}</select></label><label><span>Temp or final</span><select ${dis} onchange="GroveMusic.pset('${p.id}','tf',this.value)">${['','Temp','Final'].map(x=>`<option ${x===(p.tf||'')?'selected':''}>${x}</option>`).join('')}</select></label></div>
      <details open><summary>Written And Published By</summary><datalist id="muPpl">${ppl.map(n=>`<option value="${e(n)}"></option>`).join('')}</datalist>
        ${W.length?`<div class="mu-wl">${rows}</div>`:''}
        ${ed?`<div class="mu-add">${ROLES.map(r=>`<button class="cl-a" onclick="GroveMusic.wadd('${p.id}','${r}')">+ ${r}</button>`).join('')}</div>`:''}
        ${hasW||hasP?`<div class="mu-tot">${hasW?`<span>Composers <b class="${off(wsum,1)?'off':''}">${+wsum.toFixed(2)}%</b></span>`:''}${hasP?`<span>Publishers <b class="${off(psum,1)?'off':''}">${+psum.toFixed(2)}%</b></span>`:''}</div>`:''}</details>
      <details open><summary>Cues</summary>${Q.length?`<div class="mu-cl">${Q.map(q=>`<div><b>${q.no}</b><span style="flex:1">${[q.i!=null&&q.o!=null?`${hms(q.i)} → ${hms(q.o)}`:'',q.u,cueLen(q)!=null?ms(cueLen(q))+' (min:sec)':''].filter(Boolean).map(e).join(' · ')||'Not timed yet'}</span>${ed?`<button class="mu-x" aria-label="Remove cue ${q.no}" onclick="GroveMusic.qdel('${q.id}',this)">✕</button>`:''}</div>`).join('')}</div>`:''}${ed?`<div class="mu-add"><button class="cl-a" onclick="GroveMusic.qaddP('${p.id}')">+ Cue</button></div>`:''}</details>
      <details ${p.pf||p.cy||p.lw?'open':''}><summary>Credits</summary><div class="mu-cr"><label><span>Performed by</span><input ${dis} aria-label="Performed by" value="${e(p.pf||'')}" onchange="GroveMusic.pset('${p.id}','pf',this.value.trim())"></label><label><span>Courtesy of</span><input ${dis} aria-label="Courtesy of" value="${e(p.cy||'')}" onchange="GroveMusic.pset('${p.id}','cy',this.value.trim())"></label><label><span>License wording</span><textarea rows="3" ${dis} aria-label="License wording" onchange="GroveMusic.pset('${p.id}','lw',this.value.trim())">${e(p.lw||'')}</textarea></label></div></details>
      <details ${p.note?'open':''}><summary>Notes</summary><textarea rows="3" ${dis} onchange="GroveMusic.pset('${p.id}','note',this.value)">${e(p.note||'')}</textarea></details></div>`}

  // ---------- actions
  function rerender(){render()}
  function qset(id,k,v){const q=get(id);if(!q||!canEdit())return;if(k==='u')q.u=v||'';else{const s=tP(v);if(s===undefined){toast(k==='d'?'Type a length like 01:45 (min:sec)':'Type a time like 0:05:40 (h:mm:ss)');rerender();return}if(s==null)delete q[k];else q[k]=s;if(k!=='d'&&q.i!=null&&q.o!=null)delete q.d}
    put('clq',q);rerender()}
  function findOrMake(name){const n=String(name||'').trim();if(!n)return null;const P=pieces();const hit=P.find(p=>String(p.n||'').trim().toLowerCase()===n.toLowerCase());if(hit)return hit.id;
    const old=all('clc').find(c=>c.kind==='Music'&&c.nn&&String(c.n||'').trim().toLowerCase()===n.toLowerCase());if(old){old.nn=false;put('clc',old);return old.id}
    const id='clc~'+nid();put('clc',{id,n,kind:'Music',plan:'',st:1,at:Date.now()});return id}
  function newCue(pid){const p=get(pid);if(!p)return;const s=sheet();const first=!all('clq').some(q=>q.p===pid);const q={id:'clq~'+nid(),p:pid,s:s.id,u:'',at:Date.now()};
    if(first&&p.tc){const t=tP(String(p.tc).replace(/^(\d+):(\d+)$/,'0:$1:$2'));if(t!=null&&t!==undefined)q.i=t}put('clq',q)}
  function wmut(pid,f){const p=get(pid);if(!p||!canEdit())return;p.wr=(p.wr||[]).map(w=>Object.assign({},w));f(p);put('clc',p);rerender()}
  const sure=b=>{if(b&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Remove?';return false}return true};

  // ---------- printing (the same sheet as a PDF, ASCAP's columns)
  function nameSplit(n){const t=String(n||'').trim().split(/\s+/);if(t.length<2)return ['',t[0]||''];return [t.slice(0,-1).join(' '),t[t.length-1]]}
  function lines(Q){const out=[];for(const q of Q){const W=(q.pc.wr||[]).filter(w=>String(w.n||'').trim()||w.so);const L=cueLen(q);const both=q.i!=null&&q.o!=null;
      (W.length?W:[{r:'',n:'',so:'',sh:null}]).forEach((w,k)=>{const [f,l]=w.r==='Publisher'?['','']:nameSplit(GroveHouse.blank(w.n));out.push({first:k===0,q,L,both,role:w.r||'',f,l,pub:w.r==='Publisher'?GroveHouse.blank(w.n):'',ipi:w.ipi||'',so:w.so||'',sh:w.sh})})}return out}
  function src(){addCss();const s=sheet(),x=hdr(s),Q=cuesOf(s.id);const tot=Q.reduce((a,q)=>a+(cueLen(q)||0),0);const mmss=v=>v==null?'':`${Math.floor(v/60)} min ${v%60} sec`;
    const hg=[['Classification',x.cls],['Date prepared',longD(x.date)],['Category',x.cat],['Program duration',mmss(x.dur)],['Production company',x.co],['Prepared by',GroveHouse.blank([x.by,x.email].filter(Boolean).join(' · '))],['Version',x.ver],['Total music duration',mmss(tot)]]
      .concat([['Initial airdate',longD(x.air)],['Network / source',x.net],['Program title AKA',x.aka],['Episode',[x.ep,x.epno].filter(Boolean).join(' · ')],['Production number',x.prodno],['Mailing address',x.addr]].filter(r=>r[1]));
    const td='padding:3px 4px;border-bottom:1px solid #e5dccd;vertical-align:top;font:10px Lato,sans-serif';const rows=lines(Q).map(r=>`<tr${r.first?' style="border-top:1.5px solid #111"':''}>${[r.first?r.q.no:'',r.first?e(r.q.pc.n):'',r.first?e(r.q.u||''):'',r.first&&r.q.i!=null?hms(r.q.i):'',r.first&&r.q.o!=null?hms(r.q.o):'',r.first&&r.L!=null?Math.floor(r.L/60):'',r.first&&r.L!=null?r.L%60:'',e(r.role),e(r.f),e(r.l),e(r.pub),e(r.ipi),e(r.so),r.sh==null?'':+r.sh].map((v,k)=>`<td style="${td}${k===1&&r.first?';font-weight:700':''}">${v}</td>`).join('')}</tr>`).join('');
    const h=`<section class="prpage landscape mu-pr"><div style="display:flex;gap:26px;border-bottom:2.5px solid #111;padding-bottom:10px;margin-bottom:12px;align-items:flex-start"><div style="flex:0 0 30%"><div style="font:900 10px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase">${x.cls==='Revision'?'Revised Music Cue Sheet':'Music Cue Sheet'}</div><h1 style="font:600 28px 'EB Garamond',serif;margin:0;line-height:1.1">${e([x.title,x.ep].filter(Boolean).join(', '))}</h1></div><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px 16px;flex:1;font:11px Lato,sans-serif">${hg.map(([a,b])=>`<span><b style="display:block;font-size:8.5px;letter-spacing:.06em;text-transform:uppercase">${e(a)}</b>${e(b||'')}</span>`).join('')}</div></div>
      <table style="width:100%;border-collapse:collapse"><thead><tr><th style="width:4%">Seq.</th><th>Cue Title</th><th style="width:5%">Usage</th><th style="width:7%">Time In</th><th style="width:7%">Time Out</th><th style="width:4%">Min</th><th style="width:4%">Sec</th><th style="width:7%">Role</th><th>First Name</th><th>Last Name</th><th>Publisher</th><th style="width:6%">IPI #</th><th style="width:7%">Affiliation</th><th style="width:5%">% Share</th></tr></thead><tbody>${rows}</tbody></table></section>`;
    return {h,sel:[['mu','Music Cue Sheet']],opt:{bw:!!(typeof wmCfgB==='function'&&wmCfgB().bw),prep:''},file:fname()}}
  const fname=()=>{const x=hdr(sheet());try{return groveFile('Music Cue Sheet',null,x.cls)}catch(err){return `${prodTitle()}_Music Cue Sheet_${x.cls}_${today()}`}};

  // ---------- Excel: ASCAP's own workbook, its cells filled in (zip read with the browser's own inflate)
  const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}})();
  const pipe=async(u8,ds)=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(ds)).arrayBuffer());
  function unzip(buf){const u=new Uint8Array(buf),dv=new DataView(buf);let p=u.length-22;while(p>=0&&dv.getUint32(p,true)!==0x06054b50)p--;if(p<0)throw new Error('zip');
    const n=dv.getUint16(p+10,true);let q=dv.getUint32(p+16,true);const td=new TextDecoder(),out=[];
    for(let i=0;i<n;i++){const m=dv.getUint16(q+10,true),crc=dv.getUint32(q+16,true),cs=dv.getUint32(q+20,true),us=dv.getUint32(q+24,true),nl=dv.getUint16(q+28,true),el=dv.getUint16(q+30,true),cl=dv.getUint16(q+32,true),lo=dv.getUint32(q+42,true);
      const name=td.decode(u.subarray(q+46,q+46+nl));const s=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);out.push({name,m,crc,cs,us,data:u.slice(s,s+cs)});q+=46+nl+el+cl}return out}
  function zipUp(E){const te=new TextEncoder(),parts=[],cen=[];let off=0;
    for(const f of E){const nm=te.encode(f.name);const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(8,f.m,true);h.setUint32(14,f.crc,true);h.setUint32(18,f.cs,true);h.setUint32(22,f.us,true);h.setUint16(26,nm.length,true);
      parts.push(new Uint8Array(h.buffer),nm,f.data);const z=new DataView(new ArrayBuffer(46));z.setUint32(0,0x02014b50,true);z.setUint16(4,20,true);z.setUint16(6,20,true);z.setUint16(10,f.m,true);z.setUint32(16,f.crc,true);z.setUint32(20,f.cs,true);z.setUint32(24,f.us,true);z.setUint16(28,nm.length,true);z.setUint32(42,off,true);cen.push(new Uint8Array(z.buffer),nm);off+=30+nm.length+f.data.length}
    const cs=cen.reduce((a,b)=>a+b.length,0);const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,E.length,true);end.setUint16(10,E.length,true);end.setUint32(12,cs,true);end.setUint32(16,off,true);
    return new Blob([...parts,...cen,new Uint8Array(end.buffer)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
  const xe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const serial=iso=>{if(!iso)return null;const [y,m,d]=iso.split('-').map(Number);return Math.round((Date.UTC(y,m-1,d)-Date.UTC(1899,11,30))/864e5)};
  function cells(){const s=sheet(),x=hdr(s),Q=cuesOf(s.id);const E=new Map();const S=(r,v)=>{if(v!=null&&v!=='')E.set(r,{k:'s',v:String(v)})},N=(r,v)=>{if(v!=null&&v!=='')E.set(r,{k:'n',v:+v})},F=(r,v,str)=>E.set(r,{k:'f',v,str});
    S('D4',x.cls);N('D5',serial(x.date));N('D8',serial(x.air));S('D9',x.cat);S('D10',x.ver);S('D11',x.net);if(x.dur!=null){N('D13',Math.floor(x.dur/60));N('F13',x.dur%60)}
    S('N4',x.title);S('N5',x.aka);S('N6',x.ep);S('N7',x.epaka);S('N8',x.epno);S('N9',x.prodno);S('N11',x.co);S('N12',x.addr);S('N13',x.by);S('N14',x.email);
    F('A1',x.title?(x.ep?x.title+', '+x.ep:x.title):'Music Cue Sheet Template',1);F('A2',x.title?(x.cls==='Revision'?'Revised Music Cue Sheet':'Music Cue Sheet'):'',1);
    const tot=Q.reduce((a,q)=>a+(cueLen(q)||0),0);if(tot){F('D14',Math.floor(tot/60));F('E14','min.',1);F('F14',tot%60);F('G14','sec.',1);F('H14','(auto calc.)',1)}
    let r=20;for(const l of lines(Q)){if(r>999)break;if(l.first){F('A'+r,l.q.no);S('B'+r,l.q.pc.n);S('C'+r,l.q.u);
        if(l.q.i!=null){N('D'+r,Math.floor(l.q.i/3600));N('E'+r,Math.floor(l.q.i%3600/60));N('F'+r,l.q.i%60)}if(l.q.o!=null){N('G'+r,Math.floor(l.q.o/3600));N('H'+r,Math.floor(l.q.o%3600/60));N('I'+r,l.q.o%60)}
        if(l.L!=null){if(l.both){F('J'+r,Math.floor(l.L/60));F('K'+r,l.L%60)}else{N('J'+r,Math.floor(l.L/60));N('K'+r,l.L%60)}}}
      S('L'+r,l.role);S('M'+r,l.f);S('N'+r,l.l);S('O'+r,l.pub);S('P'+r,l.ipi);S('Q'+r,l.so);if(l.sh!=null&&l.sh!=='')N('R'+r,Math.round((+l.sh)*100)/10000);r++}
    return E}
  function fillSheet(xml,E){return xml.replace(/<c r="([A-Z]+\d+)"([^>]*?)(\/>|>([\s\S]*?)<\/c>)/g,(all0,ref,at,_t,inner)=>{const c=E.get(ref);if(!c)return all0;const a=at.replace(/\s*t="[^"]*"/,'');
      if(c.k==='s')return `<c r="${ref}"${a} t="inlineStr"><is><t xml:space="preserve">${xe(c.v)}</t></is></c>`;
      if(c.k==='n')return `<c r="${ref}"${a}><v>${c.v}</v></c>`;
      const f=inner&&(inner.match(/<f[^>]*\/>|<f[^>]*>[\s\S]*?<\/f>/)||[])[0];if(!f)return c.str?`<c r="${ref}"${a} t="inlineStr"><is><t xml:space="preserve">${xe(c.v)}</t></is></c>`:`<c r="${ref}"${a}><v>${c.v}</v></c>`;
      return `<c r="${ref}"${a}${c.str?' t="str"':''}>${f}<v>${xe(c.v)}</v></c>`})}
  // the cue sheet file(s), one for each sheet with cues, for Delivery's ZIP. Making them there doesn't count as exporting
  async function xlsx(){const out=[],was=cur;for(const s of cfg().sheets){if(!cuesOf(s.id).length)continue;const r=await fetch('data/ascap-cue-template.xlsx');if(!r.ok)throw new Error('template');const Z=unzip(await r.arrayBuffer());let E,n;cur=s.id;try{E=cells();n='Music Cue Sheet'+(s.id==='main'?'':' '+(s.n||'Sheet'))}finally{cur=was}
      for(const z of Z){if(z.name!=='xl/worksheets/sheet1.xml')continue;const raw=z.m===8?await pipe(z.data,new DecompressionStream('deflate-raw')):z.data;const t=new TextEncoder().encode(fillSheet(new TextDecoder().decode(raw),E));z.crc=CRC(t);z.us=t.length;z.data=await pipe(t,new CompressionStream('deflate-raw'));z.cs=z.data.length;z.m=8}
      out.push({n,data:new Uint8Array(await zipUp(Z).arrayBuffer())})}return out}
  async function excel(btn){if(typeof DecompressionStream==='undefined'||typeof CompressionStream==='undefined'){toast('This browser can’t make the Excel file. Try Chrome or Safari.');return}
    const lbl=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent='Making the file…'}
    try{const r=await fetch('data/ascap-cue-template.xlsx');if(!r.ok)throw new Error('template');const Z=unzip(await r.arrayBuffer());const E=cells();
      for(const z of Z){if(z.name!=='xl/worksheets/sheet1.xml')continue;const raw=z.m===8?await pipe(z.data,new DecompressionStream('deflate-raw')):z.data;
        const out=new TextEncoder().encode(fillSheet(new TextDecoder().decode(raw),E));z.crc=CRC(out);z.us=out.length;z.data=await pipe(out,new CompressionStream('deflate-raw'));z.cs=z.data.length;z.m=8}
      const blob=zipUp(Z);const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fname()+'.xlsx';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);markExported()}
    catch(x){console.error(x);toast('The Excel file could not be made. Check your connection and try again.')}
    finally{if(btn&&btn.isConnected){btn.disabled=false;btn.textContent=lbl}rerender()}}

  if(window.GroveGo&&GroveGo.view)GroveGo.view('clear','music',()=>({psel,cur,mtab}),o=>{({psel=psel,cur=cur,mtab=mtab}=o)});
  window.GroveMusic={xlsx,addCss,html,panel:panelHTML,src,cells,lockSig,
    has(){return pieces().length>0||all('clq').length>0},
    // other tools read these: Clearances (a piece's cues), Post Schedule's lock card, the hub badge, Credits / Delivery later
    cuesFor(pid){const P=new Map(pieces().map(p=>[p.id,p]));if(!P.has(pid))return [];const out=[];for(const s of cfg().sheets)for(const q of cuesOf(s.id))if(q.p===pid)out.push({no:q.no,i:q.i,o:q.o,u:q.u,l:cueLen(q),sheet:s.id});return out},
    outOfDate(){try{return cfg().sheets.some(s=>stale(s))?1:0}catch(x){return 0}},
    facts(){try{const c=cfg();return c.sheets.map(s=>{const Q=cuesOf(s.id);return {sheet:s.n||'Main sheet',cues:Q.length,sent:s.sent.length,stale:stale(s),gaps:Q.filter(q=>cueLen(q)==null||!q.u).length}})}catch(x){return []}},
    // what still needs something, over every sheet (the same count the page shows)
    needs(){try{const P=pieces(),QA=allCues(),c=cfg();if(!QA.length&&!P.length)return 0;const PI=new Map(P.map(p=>[p.id,pieceIss(p,QA.filter(q=>q.p===p.id),QA.length>0)]));return c.sheets.reduce((n,s)=>n+cuesOf(s.id).filter(q=>cueIss(q,PI.get(q.p)||[]).length).length+(hdrIss(s).length?1:0),0)+P.filter(p=>(PI.get(p.id)||[]).length).length}catch(x){return 0}},
    // exported since the last change to picture lock
    exported(){try{return cfg().sheets.filter(s=>cuesOf(s.id).length).every(s=>s.exp&&!stale(s))}catch(x){return false}},
    lines(p){return window.GroveCredits?GroveCredits.songLines(p):[]},
    credits(){const Q=all('clq');const first=p=>Math.min(...Q.filter(q=>q.p===p.id).map(q=>q.i??1e9));return pieces().filter(p=>Q.some(q=>q.p===p.id)).sort((x,y)=>first(x)-first(y)).map(p=>({id:p.id,n:p.n,src:srcOf(p),wr:(p.wr||[]).map(w=>({r:w.r,n:w.n})),pf:p.pf||'',cy:p.cy||'',lw:p.lw||'',st:cst(p),stx:cstTxt(p),lic:lic2(p)}))},
    pick(id){psel=id;rerender()},rowPick(ev,pid){if(ev.target.closest('input,select,button'))return;psel=pid;rerender()},
    why(k){why.has(k)?why.delete(k):why.add(k);allWhy=false;rerender()},whyAll(){allWhy=!allWhy;why.clear();rerender()},
    cmp(){cmpOpen=!cmpOpen;rerender()},mtab(t){mtab=t;rerender()},
    fold(k,on){try{const o=JSON.parse(localStorage.getItem('muOpen')||'{}');o[k]=!!on;localStorage.setItem('muOpen',JSON.stringify(o))}catch(x){}},
    qset,qdel(id,b){if(!canEdit()||!sure(b))return;const h=H();if(h)h.remove(id);rerender()},
    qadd(name){if(!canEdit())return;const pid=findOrMake(name);if(!pid)return;newCue(pid);rerender();setTimeout(()=>{const i=document.querySelector('input[aria-label="Add a cue"]');if(i){i.value='';i.focus()}},30)},
    qaddP(pid){if(!canEdit())return;newCue(pid);rerender()},
    qPiece(id,name){const q=get(id);if(!q||!canEdit())return;if(!String(name||'').trim()){rerender();return}const pid=findOrMake(name);if(pid){q.p=pid;put('clq',q)}rerender()},
    padd(name){if(!canEdit())return;const pid=findOrMake(name);if(pid)psel=pid;rerender();setTimeout(()=>{const i=document.querySelector('input[aria-label="Add a piece"]');if(i){i.value='';i.focus()}},30)},
    pset(id,k,v){const p=get(id);if(!p||!canEdit())return;if(k==='n'){const n=String(v).trim();if(!n){rerender();return}p.n=n}else p[k]=v;put('clc',p);rerender()},
    wadd(pid,r){wmut(pid,p=>{const W=p.wr;const same=W.filter(w=>(w.r==='Publisher')===(r==='Publisher'));const d={id:nid(),r,n:'',so:'',ipi:'',sh:null};if(!same.length&&srcOf(p)!=='Licensed')d.sh=100;W.push(d)});
      setTimeout(()=>{const L=document.querySelectorAll('.mu-w input[aria-label="Name"]');if(L.length)L[L.length-1].focus()},40)},
    wset(pid,wid,k,v){wmut(pid,p=>{const w=p.wr.find(x=>x.id===wid);if(!w)return;if(k==='sh'){const s=String(v).replace('%','').trim();const n=s===''?null:parseFloat(s);w.sh=n==null||isNaN(n)?null:Math.max(0,Math.min(100,n))}else w[k]=v})},
    wdel(pid,wid){wmut(pid,p=>{p.wr=p.wr.filter(x=>x.id!==wid)})},
    hset(k,v){if(!canEdit())return;const c=cfg(),s=sheet(c);if(k==='n'){s.n=String(v).trim()}else if(k==='dur'){const t=tP(v);if(t===undefined){toast('Type a runtime like 14:52 (min:sec)');rerender();return}if(t==null)delete s.h.dur;else s.h.dur=t}
      else{const t=String(v).trim();if(t)s.h[k]=t;else delete s.h[k]}putCfg(c);rerender()},
    slog(){if(!canEdit())return;const d=(document.getElementById('muSd')||{}).value||today(),to=((document.getElementById('muSt')||{}).value||'').trim(),cut=((document.getElementById('muSc')||{}).value||'').trim();
      if(!to){const i=document.getElementById('muSt');if(i)i.focus();return}const c=cfg(),s=sheet(c);const x=hdr(s);s.sent.push({id:nid(),d,to,cut,as:x.cls,snap:snapOf(cuesOf(s.id))});
      // a sheet logged as sent since picture lock last changed is made on this lock, like an Excel export
      const L=(post()||{}).lock||{},ch=L.on?(L.at?isoD(new Date(L.at)):L.iso||''):(L.was&&L.was.un)||'';if(!ch||d>=ch)s.exp={at:Date.now(),lk:lockSig(),snap:snapOf(cuesOf(s.id)),cls:x.cls};putCfg(c);rerender()},
    sdel(id,b){if(!canEdit()||!sure(b))return;const c=cfg(),s=sheet(c);s.sent=s.sent.filter(x=>x.id!==id);putCfg(c);rerender()},
    sheetGo(id){cur=id;psel=null;rerender()},
    sheetAdd(){if(!canEdit())return;const c=cfg();const id='s'+nid();c.sheets.push({id,n:'Sheet '+(c.sheets.length+1),h:{},sent:[],exp:null});putCfg(c);cur=id;rerender()},
    sheetDel(b){if(!canEdit())return;if(b&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Delete? Click again';return}const c=cfg();const s=sheet(c);if(s.id==='main')return;c.sheets=c.sheets.filter(x=>x.id!==s.id);const h=H();for(const q of all('clq'))if(q.s===s.id)h.remove(q.id);putCfg(c);cur='main';rerender()},
    // printing never counts as exported: the browser doesn't say whether a print was canceled (hers, Dec 27)
    print(){GrovePrint.print(src)},
    excel,
    seed(h,o){for(const x of o.cues||[]){const d=Object.assign({},x);const id=d.id;delete d.id;h.put(id,{t:'clq',ar:'clear',w:['clear'],d})}if(o.cfg)h.put('clmus',{t:'clmus',ar:'clear',w:['clear'],d:o.cfg})}};
})();
