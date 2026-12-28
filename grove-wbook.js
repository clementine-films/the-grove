/* The Grove · Wrap · Wrap Book (mocked Dec 11, design/wrap/mock.html; her answers 2:05 and 2:11 PM).
   Assembled from what the tools already hold, never typed here. One PDF (print → Save as PDF) and a ZIP of the signed
   copies and permits as their own files. Sections in the order of the shoot, in groups that fold, drag to reorder.
   Signed: the Director (their own saved signature, one an owner holds with their OK, or drawn in person on an owner's
   computer) and the Producer. It is FINAL only once the Producer signs; the Director's box can be filled before or after.
   Nothing locks: a change in a tool after the final shows as "Changed since final"; Make v2 takes it in and both sign
   again. Each recipient has their own selection and a Sent tick (The Grove never sends). Money and contact sections drop
   out by themselves for a recipient who is a member without access to them.
   Record  wbook (area wrap) {ord:[key], off:{key:1}, rc:[{id,n,who,sel:[key]|null,sent}], d:{sig:{Producer,Director}},
                             v:[{n,at,sig,fp:{key:hash},secs:[key],link}], open:bool}  */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const p2=n=>String(n).padStart(2,'0');
  const D0=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const md=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{month:'short',day:'numeric'}):''};
  const dt=at=>at?new Date(at).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):'';
  const dLong=at=>new Date(at||Date.now()).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
  const money=n=>(+n||0).toLocaleString('en-US',{style:'currency',currency:'USD'});
  const plural=(n,w,p)=>`${n} ${n===1?w:(p||w+'s')}`;
  const uid=()=>{const u=window.CFAccount&&CFAccount.user();return u?u.uid:null};
  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['wrap'])};
  const isOwner=()=>{const h=H();return !!h&&h.isOwner()};
  const title=()=>(typeof PROD!=='undefined'&&PROD&&PROD.title)||'Untitled';
  const days=()=>typeof DAYS==='undefined'?[]:Object.keys(DAYS).map(Number).sort((x,y)=>x-y);
  
  const safe=(f,d)=>{try{return f()}catch(x){console.warn('wrap book',x);return d}};
  const hash=s=>{let h=5381;s=String(s);for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)};
  // fingerprints read content only: key order and record order (which a save coming back can change) don't count.
  // Finals made before this (no fpv) are compared the old way.
  let FPV=2;
  // empty values a tool fills in on its own (a blank note, an empty list, a false box, a 0) read the same as nothing,
  // and bookkeeping a tool keeps for itself (version marks, line anchors) doesn't count
  const SKIP=new Set(['tv','lnh','lyMig1']);const DEF={reset:'Normal'};const empty=v=>v==null||v===''||v===false||v===0||(Array.isArray(v)&&!v.length)||(typeof v==='object'&&!Array.isArray(v)&&v&&!Object.keys(v).some(k=>!empty(v[k])));
  const stab=v=>Array.isArray(v)?'['+v.map(stab).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().filter(k=>!SKIP.has(k)&&!empty(v[k])&&!(DEF[k]!==undefined&&v[k]===DEF[k])).map(k=>JSON.stringify(k)+':'+stab(v[k])).join(',')+'}':JSON.stringify(v===undefined?null:v);
  const J=v=>FPV===2?stab(v):JSON.stringify(v);
  // the Schedule's print settings (report picks, stripboard layouts) are kept in its record; printing isn't a change to the schedule
  const PRK=['pr','layouts','layout','lyMig1'];// clc: Script Desk's ids are kept on a clearance by themselves (GS33); keeping them isn't a change to it
  // rts: the option's money moved to the money store (rec 125); wbk is that move's own note of how a signed book reads after it
  const OWN={clc:['cids'],rts:['wbk']};
  const fpClean=(t,d)=>{if(OWN[t]&&d&&OWN[t].some(k=>d[k]!==undefined)){d=Object.assign({},d);for(const k of OWN[t])delete d[k];return d}if(t!=='sched'||!d||!d.P)return d;const P=Object.assign({},d.P);for(const k of PRK)delete P[k];return Object.assign({},d,{P})};
  const recJ=(...T)=>{const h=H();return T.map(t=>{const L=h.all(t);return J(FPV===2?L.slice().sort((x,y)=>String(x.id).localeCompare(String(y.id))).map(r=>fpClean(t,r.d)):L.map(r=>OWN[t]?fpClean(t,r.d):r.d))}).join('|')};
  const sensJ=(...K)=>{const h=H();return K.map(k=>{try{return J(h.sens(k)||null)}catch(x){return ''}}).join('|')};

  // ---------- record
  function rec(h){h=h||H();const r=h&&h.get('wbook');return Object.assign({ord:[],off:{},rc:[],d:{sig:{}},v:[],open:false},r&&r.d?clone(r.d):{})}
  let soonT=0;const soon=()=>{clearTimeout(soonT);soonT=setTimeout(()=>render(),0)};
  function mut(fn){if(!canEdit()){toast('You can view the Wrap Book, not change it');return}const o=rec();if(fn(o)===false)return;const h=H();h.put('wbook',{t:'wbook',ar:'wrap',w:['wrap'],d:o});soon()}

  // ---------- making pages
  const opt=()=>{const w=typeof wmCfgB==='function'?wmCfgB():{};return {bw:!!w.bw,prep:'',light:''}};
  const build=html=>html?GrovePrint.build(html,opt()):Promise.resolve([]);
  const fromSrc=s=>s&&s.h?GrovePrint.build(s.h,Object.assign(opt(),s.opt||{},{prep:''})):Promise.resolve([]);
  const th=()=>{try{return (window.GroveSheets&&GroveSheets.lay&&GroveSheets.lay().theme)||'#bd5103'}catch(x){return '#bd5103'}};
  const head=(t,sub)=>`<div class="prhd wb-ph"><h1>${e(title())}</h1><b>${e(t)}</b>${sub?`<span>${e(sub)}</span>`:''}</div>`;
  
  // an uploaded paper: a picture is one page; a PDF becomes one page per page (drawn with pdf.js)
  let pdfP=null;
  function loadPdf(){if(window.pdfjsLib)return Promise.resolve();if(pdfP)return pdfP;
    pdfP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='vendor/pdf.min.js';s.onload=()=>{try{pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.worker.min.js'}catch(x){}res()};s.onerror=()=>{pdfP=null;rej(new Error('pdf'))};document.head.appendChild(s)});return pdfP}
  const b64=u=>{const s=atob(u.split(',')[1]||'');const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b};
  // each page's picture is a file the browser holds, not text in the page; they go once the print is over
  const PICS=[];window.addEventListener('afterprint',()=>setTimeout(()=>PICS.splice(0).forEach(u=>URL.revokeObjectURL(u)),3000));
  const pic=c=>new Promise(r=>c.toBlob(b=>{if(!b){r(c.toDataURL('image/jpeg',0.86));return}const u=URL.createObjectURL(b);PICS.push(u);r(u)},'image/jpeg',0.86));
  async function filePages(f,label){const cap=`<div class="wb-dh"><b>${e(label)}</b><span>${e(f.n)}${f.file?' · '+e(f.file):''}</span></div>`;
    if(/^data:application\/pdf/.test(f.u)){try{await loadPdf();const pdf=await pdfjsLib.getDocument({data:b64(f.u)}).promise;let h='';const c=document.createElement('canvas');
        for(let i=1;i<=pdf.numPages;i++){const pg=await pdf.getPage(i);const v0=pg.getViewport({scale:1});const v=pg.getViewport({scale:1600/Math.max(v0.width,v0.height)});c.width=Math.round(v.width);c.height=Math.round(v.height);
          const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;const src=await pic(c);try{pg.cleanup()}catch(z){}
          h+=`<section class="prpage ${v.width>v.height?'landscape':'portrait'}"><div class="sqkeep wb-doc${v.width>v.height?' wl':''}">${i===1?cap:''}<div class="wb-di"><img src="${src}" alt=""></div></div></section>`}
        c.width=c.height=0;try{pdf.destroy()}catch(z){}return build(h)}catch(x){return build(`<section class="prpage portrait"><div class="wb-doc">${cap}<p>This PDF could not be opened.</p></div></section>`)}}
    return build(`<section class="prpage portrait"><div class="sqkeep wb-doc">${cap}<div class="wb-di"><img src="${f.u}" alt=""></div></div></section>`)}
  async function filesPages(list,label){let P=[];for(const f of list)P=P.concat(await filePages(f,label));return P}
  const files=g=>safe(()=>GroveClear.files().filter(f=>f.grp===g),[]);
  async function daysPages(fn,ks){let P=[];for(const d of ks){try{P=P.concat(await fn(d)||[])}catch(x){console.warn('wrap book day',d,x)}}return P}
  const osDays=()=>days().filter(d=>safe(()=>GroveOnset.hasDay(d),false));
  const dprDays=()=>{const h=H();return days().filter(d=>h.get('dpr~'+d))};
  const seqOn=()=>safe(()=>GroveSeqPrint.has(),false);
  const rcpts=()=>{const h=H();const x=safe(()=>GroveBBX.X(),null);if(!x)return [];return safe(()=>GroveBBX.entries(x),[]).filter(r=>r.img&&h.get('img~'+r.img)).map(r=>({n:[r.ven,r.desc].filter(Boolean).join(' · ')||'Receipt',file:`${md(r.dt)} · ${money(r.amt)}`,u:h.get('img~'+r.img).d.u}))};

  // ---------- the sections, in the order of the shoot (agreed Dec 11; Day Tracker and crew call sheets stay out)
  const G=[['front','Front'],['script','Script'],['days','Schedule & days'],['shots','Shots'],['set','On set'],['locs','Locations'],['paper','Paperwork'],['union','Union'],['things','Gear & things'],['money','Money'],['people','People']];
  const ON=['cont','cam','snd','eq','loc','inc'];
  const SEC=[
    {k:'close',g:'front',n:'Close-Out',src:'Wrap',tool:'wrap',has:()=>'What was still open',fp:()=>recJ('wrap'),pages:o=>fromSrc(GroveWrap._src(o&&o.mon0?'close0':'close'))},
    {k:'lined',g:'script',n:'Lined Script',src:'Shot List Sequencer',tool:'seq',has:()=>typeof SCRIPTS!=='undefined'&&Object.keys(SCRIPTS).length?'Whole script, lined':'',fp:()=>recJ('script','shot','seq'),pages:()=>fromSrc(GroveSeqPrint.srcFor({sel:['lined']}))},
    {k:'strip',g:'days',n:'Final stripboard',src:'Schedule',tool:'sched',has:()=>days().length?plural(days().length,'day'):'',fp:()=>recJ('day','board','scene','sched'),pages:()=>{applyCal();return withDays(E=>build(`<section class="prpage landscape">${prReport('strip',E)}</section>`))}},
    {k:'call',g:'days',n:'Master call sheets',src:'Call Sheets',tool:'call',has:()=>{const D=days();return D.length>1?`Days ${D[0]}–${D.at(-1)}`:D.length?`Day ${D[0]}`:''},fp:()=>recJ('cs','cslay','day','board'),pages:()=>daysPages(d=>GroveSheets.pagesFor(d,['_master']),days())},
    {k:'dpr',g:'days',n:'DPRs',src:'DPRs',tool:'dpr',has:()=>{const D=dprDays();return D.length?plural(D.length,'day'):''},fp:()=>recJ('dpr','dprcfg'),pages:()=>daysPages(d=>GroveDPR.build(d),dprDays())},
    {k:'prog',g:'days',n:'Script Progress',src:'DPRs',tool:'dpr',has:()=>{const n=typeof S==='undefined'?0:Object.keys(S).length;return n&&dprDays().length?plural(n,'scene'):''},fp:()=>recJ('dpr','os','scene','day'),pages:()=>build(GroveDPR.progDoc())},
    {k:'story',g:'shots',n:'Shot list · story order',src:'Shot List Sequencer',tool:'seq',has:()=>seqOn()?plural(H().all('shot').length,'shot'):'',fp:()=>recJ('shot','seq'),pages:()=>fromSrc(GroveSeqPrint.srcFor({sel:['days'],order:'storyall'}))},
    {k:'order',g:'shots',n:'Shooting order · each day',src:'Shot List Sequencer',tool:'seq',has:()=>seqOn()?'Each sequenced day':'',fp:()=>recJ('shot','seq'),pages:()=>fromSrc(GroveSeqPrint.srcFor({sel:['days'],order:'shoot'}))},
    {k:'lp',g:'shots',n:'Lighting Plan',src:'Shot List Sequencer · with diagrams',tool:'seq',has:()=>{const s=typeof SEQ!=='undefined'?Object.keys(SEQ.key||{}).length:0;return s?plural(s,'Light ID'):''},fp:()=>recJ('seq','img'),pages:()=>fromSrc(GroveSeqPrint.srcFor({sel:['lp'],plots:true}))},
    {k:'kf',g:'shots',n:'Key frames',src:'Storyboard',tool:'sb',off:true,has:()=>{const n=safe(()=>GroveSB.kfN(),0);return n?plural(n,'frame'):''},fp:()=>recJ('sb','sbp'),pages:()=>fromSrc(GroveSB.wrapSrc(['kf']))},
    ...[['cont','Continuity reports'],['cam','Camera reports'],['snd','Sound reports'],['eq','Equipment checklists · loss & damage'],['loc','Location condition · before and after'],['inc','Incident reports']].map(([f,n])=>({k:'os_'+f,g:'set',n,src:'On-Set Paperwork',tool:'onset',
      has:()=>{if(f==='inc'){const n=H().all('os').reduce((s,r)=>s+((r.d&&r.d.inc)||[]).length,0);return n?plural(n,'incident'):''}const D=osDays();return D.length?plural(D.length,'day'):''},
      fp:()=>recJ('os','oscfg',...(H().all('osk').length?['osk']:[])),pages:()=>daysPages(d=>{if(f==='inc'&&!((H().get('os~'+d)||{}).d||{}).inc?.length)return [];return GroveOnset.wrapPages(f,d)},osDays())})),
    {k:'locs',g:'locs',n:'Locations',src:'Locations',tool:'loc',has:()=>{const n=typeof LOCS==='undefined'?0:Object.keys(LOCS).filter(k=>LOCS[k].stage==='Locked').length;return n?plural(n,'locked location'):''},fp:()=>recJ('loc'),pages:()=>build(locsHTML())},
    {k:'perm',g:'locs',n:'Permits',src:'Clearances & Releases · with the permits themselves',tool:'clear',has:()=>{const n=safe(()=>GroveClear.permits().length,0);return n?plural(n,'permit'):''},fp:()=>recJ('clp','clx'),pages:async()=>(await build(permitsHTML())).concat(await filesPages(files('perm'),'Permit'))},
    {k:'rel',g:'paper',n:'Releases log',src:'Clearances & Releases',tool:'clear',has:()=>{const n=safe(()=>GroveClear.relLog().length,0);return n?plural(n,'release'):''},fp:()=>recJ('clr','pp',...(H().all('ppg').length?['ppg']:[])),pages:()=>build(relHTML())},
    {k:'relF',g:'paper',n:'Signed releases',src:'Clearances & Releases · uploaded copies',tool:'clear',sign:1,has:()=>{const n=files('rel').length;return n?plural(n,'signed copy','signed copies'):''},fp:()=>recJ('clx'),pages:()=>filesPages(files('rel'),'Release'),zip:'Signed releases',files:()=>files('rel')},
    {k:'dm',g:'paper',n:'Crew deal memos',src:'Clearances & Releases · uploaded copies',tool:'clear',sign:1,has:()=>{const n=files('dm').length;return n?plural(n,'signed copy','signed copies'):''},fp:()=>recJ('clx'),pages:()=>filesPages(files('dm'),'Crew deal memo'),zip:'Crew deal memos',files:()=>files('dm')},
    {k:'la',g:'paper',n:'Location agreements',src:'Locations · uploaded copies',tool:'clear',sign:1,has:()=>{const n=files('la').length;return n?plural(n,'signed copy','signed copies'):''},fp:()=>recJ('clx'),pages:()=>filesPages(files('la'),'Location agreement'),zip:'Location agreements',files:()=>files('la')},
    {k:'prole',g:'paper',n:'Producer Role',src:'Clearances & Releases · signed copy',tool:'clear',sign:1,has:()=>files('pr').length?'Signed copy':'',fp:()=>recJ('clx'),pages:()=>filesPages(files('pr'),'Producer Role'),zip:'Producer Role',files:()=>files('pr')},
    {k:'chain',g:'paper',n:'Chain of title binder',src:'Rights & Chain of Title · index and every linked paper',tool:'rights',has:()=>window.GroveRights?safe(()=>GroveRights.cleared().line,''):'',fp:()=>recJ('rts','rtx','clx','clm','clr','clc'),pages:()=>GroveRights.prep().then(()=>build(GroveRights.summaryHTML()+GroveRights.indexHTML())),zip:'Chain of title',binder:true},
    {k:'deliv',g:'paper',n:'Delivery paper',src:'Delivery Checklist · what each recipient requires, and papers',tool:'deliv',has:()=>window.GroveDeliv&&GroveDeliv.has()?safe(()=>GroveDeliv.sub(H()),''):'',fp:()=>recJ('dlv','dlx','rts','rtx','clx','crd'),pages:()=>build(GroveDeliv.wbHTML()),zip:'Delivery paper',binder:true,bfn:'GroveDeliv'},
    {k:'clog',g:'paper',n:'Clearances log',src:'Clearances & Releases',tool:'clear',has:()=>{const n=H().all('clc').length;return n?plural(n,'item'):''},fp:()=>recJ('clc'),pages:()=>fromSrc(GroveClear.logSrc())},
    {k:'ucast',g:'union',n:'Cast List',src:'Wrap · Union',tool:'wrap',union:1,has:()=>'Name, role, days worked',fp:()=>recJ('dpr','pp','cast'),pages:()=>fromSrc(GroveWrap._src('cast'))},
    {k:'sag',g:'union',n:'SAG-AFTRA forms',src:'Clearances & Releases · uploaded copies',tool:'clear',union:1,sign:1,has:()=>{const n=files('sag').length;return n?plural(n,'signed copy','signed copies'):''},fp:()=>recJ('cls','clx'),pages:()=>filesPages(files('sag'),'SAG-AFTRA form'),zip:'SAG-AFTRA forms',files:()=>files('sag')},
    {k:'ret',g:'things',n:'Returns',src:'Production & Set Needs',tool:'needs',has:()=>{const n=safe(()=>GroveNeeds.returnsLog().length,0);return n?plural(n,'item'):''},fp:()=>recJ('nd','needs'),pages:()=>build(retHTML())},
    {k:'kept',g:'things',n:'Kept items',src:'Wrap · Close-Out',tool:'wrap',has:()=>{const n=keptRows().length;return n?plural(n,'item'):''},fp:()=>recJ('wrap','nd'),pages:()=>build(keptHTML())},
    {k:'top',g:'money',n:'Final budget · top sheet',src:'Budget & Books',tool:'budget',money:1,has:()=>bbOn()?'Topsheet':'',fp:()=>sensJ('bb'),pages:()=>fromSrc(GroveBBPrint.srcFor(['top']))},
    {k:'cost',g:'money',n:'Cost report',src:'Budget & Books',tool:'budget',money:1,has:()=>bbOn()?'Budget, actual, variance':'',fp:()=>sensJ('bb','bbx','bbc'),pages:()=>fromSrc(GroveBBPrint.srcFor(['cost']))},
    {k:'exp',g:'money',n:'Expenses · petty cash',src:'Budget & Books',tool:'budget',money:1,has:()=>bbOn()?'Ledger and petty cash':'',fp:()=>sensJ('bbx'),pages:()=>fromSrc(GroveBBPrint.srcFor(['exp','petty']))},
    {k:'rcp',g:'money',n:'Receipts',src:'Budget & Books · photos',tool:'budget',money:1,sign:1,has:()=>{const n=rcpts().length;return n?plural(n,'receipt'):''},fp:()=>sensJ('bbx'),pages:()=>filesPages(rcpts(),'Receipt'),zip:'Receipts',files:()=>rcpts()},
    {k:'fin',g:'money',n:'Financing',src:'Budget & Books',tool:'budget',money:1,off:true,has:()=>bbOn()&&(safe(()=>H().sens('bbf'),{})||{}).src?.length?'Sources':'',fp:()=>sensJ('bbf'),pages:()=>fromSrc(GroveBBPrint.srcFor(['fin']))},
    {k:'contacts',g:'people',n:'Cast & crew contact list',src:'People',tool:'people',contacts:1,has:()=>{const n=H().all('pp').length;return n?plural(n,'person','people'):''},fp:()=>recJ('pp'),pages:()=>GroveHouse.loadDir().then(()=>fromSrc(GrovePeople.clSrc()))}];
  const bbOn=()=>!!(window.GroveBBPrint&&safe(()=>GroveBB.BB().setup.done,false));
  const byK=Object.fromEntries(SEC.map(s=>[s.k,s]));

  // who may see a section in this browser (and a member recipient's own access)
  function visible(s,h){h=h||H();if(s.union&&!(window.GroveWrap&&GroveWrap.pageOn('Union')))return false;if(!h.canSee(s.tool))return false;
    if(s.money&&!h.sensCan('money','v'))return false;if(s.contacts&&!h.sensCan('contact','v'))return false;return true}
  function memberSees(s,uidM){const h=H();const m=((h.doc&&h.doc.members)||{})[uidM];if(!m)return true;const own=(h.doc.owners||[]).includes(uidM);if(own)return true;
    const ok=v=>!!v&&v!=='n';if(!m.b||!ok((m.a||{})[s.tool==='fin'?'budget':s.tool]))return false;if(s.money&&!ok((m.s||{}).money))return false;if(s.contacts&&!ok((m.s||{}).contact))return false;return true}
  function order(R){const ks=SEC.map(s=>s.k);const o=(R.ord||[]).filter(k=>byK[k]);for(const k of ks)if(!o.includes(k)){const g=byK[k].g;const at=o.map(x=>byK[x].g).lastIndexOf(g);o.splice(at<0?o.length:at+1,0,k)}
    return G.flatMap(([g])=>o.filter(k=>byK[k].g===g))}
  const listed=()=>order(rec()).filter(k=>visible(byK[k])&&safe(()=>byK[k].has(),''));
  function chosen(R,rc){const L=order(R).filter(k=>visible(byK[k])&&safe(()=>byK[k].has(),''));let sel=L.filter(k=>!R.off[k]&&!(byK[k].off&&R.off[k]===undefined));
    if(rc){if(rc.sel)sel=L.filter(k=>rc.sel.includes(k));if(rc.who)sel=sel.filter(k=>memberSees(byK[k],rc.who))}
    return sel}
  // a signed book holds the sections it was signed with, whatever is ticked or left in the tools since
  function chosenOf(R,rc,F){let L=(F.secs||[]).filter(k=>byK[k]&&visible(byK[k]));if(rc){if(rc.sel)L=L.filter(k=>rc.sel.includes(k));if(rc.who)L=L.filter(k=>memberSees(byK[k],rc.who))}return L}
  const on=(R,k)=>!R.off[k]&&!(byK[k].off&&R.off[k]===undefined);

  // ---------- own printed tables
  const U=()=>GroveHouse;
  function locsHTML(){if(typeof LOCS==='undefined')return '';const L=Object.keys(LOCS).filter(n=>LOCS[n].stage==='Locked');if(!L.length)return '';
    const D=n=>days().filter(d=>(typeof BOARD!=='undefined'?(dayBoard()[d]||[]):[]).some(r=>r.sc!=null&&S[r.sc]&&S[r.sc].loc===n));
    return U().plain({title:'Locations',right:U().cnt(L.length,'Location'),secs:[{cols:[['Location','minmax(0,1.1fr)'],['Address','minmax(0,1.4fr)'],['Owner or Contact','minmax(0,1.1fr)'],['Shoot Days','82px'],['Release','96px']],g:[['',L.map(n=>{const o=LOCS[n];return [{b:n},o.address||'',String(o.contact||'').split(' · '),D(n).join(', '),{st:U().ttl((window.GroveClear&&GroveClear.locSt?GroveClear.locSt(n):o.rel)||'Not Signed')}]})]]}]})}
  function permitsHTML(){const P=safe(()=>GroveClear.permits(),[]);if(!P.length)return '';
    return U().plain({title:'Permits',right:U().cnt(P.length,'Permit'),secs:[{cols:[['Permit','minmax(0,1.2fr)'],['Issued By','minmax(0,1fr)'],['What It Covers','minmax(0,1.1fr)'],['Status','90px'],['Valid','104px'],['Permit Number','96px'],['Copy','minmax(0,0.9fr)']],g:[['',P.map(p=>[{b:p.n,l:[p.kind&&p.kind!=='Permit'?p.kind:'']},p.by||'',(p.locs||[]).concat(p.days?[(/^\d+$/.test(String(p.days).trim())?'Day ':'Days ')+p.days]:[]),{st:U().ttl(p.stN||'')},[...new Set([md(p.from),md(p.to)])].filter(Boolean).join(' to '),p.num||'',p.file?'In the Book':p.link||''])]]}]})}
  function relHTML(){const L=safe(()=>GroveClear.relLog(),[]);if(!L.length)return '';const G2=['Cast','Featured Extras','Background','Locations','Crew Deal Memos'],people=g=>['Cast','Featured Extras','Background'].includes(g),n=L.reduce((s,r)=>s+r.count+(r.ag?1:0),0),ok=L.filter(r=>r.st==='Signed').length+L.filter(r=>r.ag&&r.ag.st===3).length;
    // a person's performer agreement prints right under their media release, only where one exists
    return U().plain({title:'Releases Log',right:U().cnt(n,'Paper')+(ok===n?'All Signed':`${ok} Signed`),secs:[{cols:[['Name','minmax(0,1.3fr)'],['As','minmax(0,1fr)'],['Paper','minmax(0,1.1fr)'],['Status','96px'],['Signed','70px'],['Copy','86px']],g:G2.map(g=>[g,L.filter(r=>r.g===g).flatMap(r=>[[{...(r.gone?{l:['No Longer In People']}:{}),b:r.id?r.n:r.n.replace(' more background · not named in Casting yet',' More Background, Not Named Yet')},g==='Locations'?'':U().tc(r.as),people(g)?'Media Release':g==='Locations'?'Location Release':'Deal Memo',{st:U().ttl(r.st)},r.st==='Signed'?md(r.on):'',r.file?'In the Book':'']].concat(r.ag?[[{b:r.n},U().tc(r.as),r.ag.form,{st:['Not Sent','Sent','Signed'][r.ag.st-1]},r.ag.st===3?md(r.ag.on):'',r.ag.file?'In the Book':'']]:[]))]).filter(g=>g[1].length)}]})}
  function retHTML(){const L=safe(()=>GroveNeeds.returnsLog(),[]);if(!L.length)return '';const out=L.filter(r=>!r.done).length;
    return U().plain({title:'Returns',right:U().cnt(L.length,'Item')+(out?`${out} Still Out`:'All Returned'),secs:[{cols:[['Item','minmax(0,1.4fr)'],['How We Had It','104px'],['From','minmax(0,1fr)'],['Return By','70px'],['Who Returns It','minmax(0,1fr)'],['Returned','90px']],g:[['',L.map(r=>[{b:r.n,q:r.q>1?`(${r.q}x)`:'',l:[r.keep?`Keeping ${r.keep}`:'']},U().ttl(r.src),r.from,md(r.ret),r.who,{st:r.done?md(r.at)||'Returned':'Still Out'}])]]}]})}
  function keptRows(){const W=window.GroveWrap?GroveWrap.rec():{end:{}};const F=safe(()=>GroveNeeds.wrapFacts(),{bought:[],kept:[]});
    return F.bought.filter(b=>W.end[b.id]==='kept').map(b=>({n:b.n,q:b.q,dept:b.dept,from:b.from})).concat(F.kept.map(k=>({n:k.n,q:k.keep,dept:k.dept,from:k.from})))}
  function keptHTML(){const L=keptRows();if(!L.length)return '';return U().plain({title:'Kept Items',right:U().cnt(L.length,'Item'),secs:[{cols:[['Item','minmax(0,1.6fr)'],['Quantity','70px'],['Department','minmax(0,1fr)'],['From','minmax(0,1.2fr)']],g:[['',L.map(r=>[{b:r.n},r.q,U().ttl(r.dept),r.from])]]}]})}

  // ---------- versions and signatures
  const final=R=>R.v.length&&!R.open?R.v[R.v.length-1]:null;
  // a recipient whose book holds no money section (they may not see money, or none is ticked for them) gets the Close-Out without
  // what's owed. The signed book keeps both ways ('close' in the money store, 'close0' beside it)
  const mon0=(R,rc)=>!!rc&&SEC.some(s=>s.money&&visible(s)&&safe(()=>s.has(),''))&&!chosen(R,rc).some(k=>byK[k].money);
  const nextN=R=>R.v.length+(R.open||!R.v.length?1:0)||1;
  function sigsOf(R){const F=final(R);return F?F.sig||{}:R.d.sig||{}}
  function fps(keys,v){const was=FPV;FPV=v||2;try{const o={};for(const k of keys)o[k]=hash(safe(()=>byK[k].fp(),''));return o}finally{FPV=was}}
  function changed(R){const F=final(R);if(!F)return [];const now=fps(F.secs||[],F.fpv||1);const alt=safe(()=>((H().get('rts').d||{}).wbk||{})[F.n],null)||{};return (F.secs||[]).filter(k=>byK[k]&&F.fp&&F.fp[k]!==now[k]&&!(alt[k]&&alt[k]===now[k]))}
  /* What was signed stays as it was signed (Dec 21, hers). When the Producer signs, each section's own pages are kept with the version:
     wbs~<v>~<section> {n, at, z: 'g' gzip | 'p' plain, p: the pages}, read by whoever may see that section's tool. A section that shows
     money or contacts is kept in that locked store instead (wbs~<v>~<section>~<part>). Uploaded papers aren't kept twice: when one of them
     changes, the book prints as the next draft, unsigned (1.1). */
  const NOKEEP=k=>!!byK[k].sign||k==='perm';const SENS={close:'money',top:'money',cost:'money',exp:'money',fin:'money',contacts:'contact',call:'contact'};const SP1=500000,SPN=8;
  const wid=(F,k)=>'wbs~'+F.n+'~'+k;
  const kept0=F=>{const r=F&&H()&&H().get(wid(F,'close0'));return r&&r.d&&r.d.at===F.at?r.d:null};
  function keptOf(F,k){const h=H();if(!F||!h||NOKEEP(k))return null;const s=SENS[k];
    if(!s){const r=h.get(wid(F,k));return r&&r.d&&r.d.at===F.at?r.d:null}
    if(!h.sensCan(s,'v'))return null;const a0=safe(()=>h.sens(wid(F,k)+'~0'),null);if(!a0||a0.at!==F.at)return null;let p='';for(let i=0;i<a0.of;i++){const x=safe(()=>h.sens(wid(F,k)+'~'+i),null);if(!x||x.at!==F.at)return null;p+=x.p}return {n:F.n,at:F.at,z:a0.z,p}}
  // the final as it stands now: what changed since, and which of those can't be printed as signed
  function stands(R,rc){const F=final(R);if(!F)return {F:null,ch:[],bad:[]};const ch=changed(R),m0=mon0(R,rc);return {F,ch,bad:ch.filter(k=>k==='close'&&m0?!kept0(F):!keptOf(F,k))}}
  const flow=(s,T)=>new Response(s.pipeThrough(T));
  async function squeeze(t){if(!window.CompressionStream)return {z:'p',p:t};const b=new Uint8Array(await flow(new Blob([t]).stream(),new CompressionStream('gzip')).arrayBuffer());let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return {z:'g',p:btoa(s)}}
  async function unsqueeze(o){if(o.z!=='g')return o.p;const s=atob(o.p),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return flow(new Blob([b]).stream(),new DecompressionStream('gzip')).text()}
  async function keptPages(o){const t=document.createElement('template');t.innerHTML=await unsqueeze(o);return [...document.importNode(t.content,true).children]}
  async function keep(F,prog){const h=H();const L=(F.secs||[]).filter(k=>byK[k]&&!NOKEEP(k));
    for(let i=0;i<L.length;i++){const k=L[i];if(prog)prog(i,L.length);try{const P=await byK[k].pages()||[];if(!P.length||P.some(p=>p.querySelector('canvas')))continue;const t=P.map(p=>p.outerHTML).join('');if(/["'(]blob:/.test(t))continue;const o=await squeeze(t);
        // a section that changed while the book was being kept isn't the one that was signed
        if(fps([k],2)[k]!==F.fp[k])continue;const s=SENS[k];
        if(!s){if(o.p.length>6e6)continue;h.quiet(()=>h.put(wid(F,k),{t:'wbs',ar:byK[k].tool,w:[byK[k].tool],d:{n:F.n,at:F.at,z:o.z,p:o.p}}))}
        else if(h.sensCan(s,'e')){const of=Math.ceil(o.p.length/SP1);if(of>SPN)continue;for(let j=0;j<of;j++)h.quiet(()=>h.sensPut(wid(F,k)+'~'+j,s,{at:F.at,of,z:o.z,p:o.p.slice(j*SP1,(j+1)*SP1)}))}}catch(x){console.warn('wrap book keep',k,x)}}
    if(L.includes('close'))try{const P=await byK.close.pages({mon0:1})||[];if(P.length&&fps(['close'],2).close===F.fp.close){const o=await squeeze(P.map(p=>p.outerHTML).join(''));if(o.p.length<6e6)h.quiet(()=>h.put(wid(F,'close0'),{t:'wbs',ar:'wrap',w:['wrap'],d:{n:F.n,at:F.at,z:o.z,p:o.p}}))}}catch(x){console.warn('wrap book keep',x)}
    if(prog)prog();if(h.flush)h.flush()}

  // ---------- how many pages each section makes. Laid out one at a time while nobody is typing, kept until the section changes
  let CNT={},cntP='',cntOn=false,frontN=2,cntAt=0;
  ['pointerdown','keydown','wheel','touchmove'].forEach(t=>window.addEventListener(t,()=>{cntAt=Date.now()},{capture:true,passive:true}));
  const cKey=(k,m0)=>k+(m0?'0':'')+'|'+hash(safe(()=>byK[k].fp(),''))+(opt().bw?'b':'');
  const cntLoad=()=>{const id=H()?H().id:'';if(cntP===id)return;cntP=id;CNT={};try{CNT=JSON.parse(sessionStorage.getItem('g.wbn.'+id)||'{}')}catch(x){}};
  const nOf=(k,m0)=>{cntLoad();const v=CNT[cKey(k,m0)];return v==null?null:v};
  const nSum=(L,m0)=>{let n=0;for(const k of L){const v=nOf(k,m0&&k==='close');if(v==null)return null;n+=v}return n};
  const nTxt=n=>n==null?'':plural(n,'page');
  const bookN=(L,m0)=>{const n=L.length?nSum(L,m0):null;return n==null?null:n+frontN};
  async function fileN(L){let n=0;for(const f of L){if(!/^data:application\/pdf/.test(f.u)){n++;continue}try{await loadPdf();const p=await pdfjsLib.getDocument({data:b64(f.u)}).promise;n+=p.numPages;try{p.destroy()}catch(z){}}catch(x){n++}}return n}
  async function pagesN(k,m0){const x=byK[k];if(x.files)return fileN(x.files());if(k==='perm')return (await build(permitsHTML())).length+await fileN(files('perm'));return ((await x.pages({mon0:m0}))||[]).length}
  const cntHere=()=>typeof PROD!=='undefined'&&!!PROD&&!!window.GroveBoard&&GroveBoard.tool()==='wrap'&&page==='Wrap Book';
  async function countAll(){if(cntOn||!cntHere()||!storesIn())return;cntOn=true;const id=H().id;try{const R=rec();const todo=listed().map(k=>[k,false]);if(R.rc.some(x=>mon0(R,x)))todo.push(['close',true]);
      for(const [k,m0] of todo){if(nOf(k,m0)!=null)continue;while(cntHere()&&(document.hidden||busyB||Date.now()-cntAt<900))await new Promise(r=>setTimeout(r,250));if(!cntHere()||H().id!==id)return;
        const key=cKey(k,m0);let n=0;try{n=await GrovePrint.hush(()=>pagesN(k,m0))}catch(x){console.warn('wrap book count',k,x)}if(!H()||H().id!==id)return;CNT[key]=n;try{sessionStorage.setItem('g.wbn.'+id,JSON.stringify(CNT))}catch(x){}fillN()}}finally{cntOn=false}}
  // the numbers go into the page where they stand (no redraw under someone's cursor)
  function fillN(){const R=rec(),rc=pick?R.rc.find(x=>x.id===pick):null,sel=chosen(R,rc),set=(q,t)=>document.querySelectorAll(q).forEach(x=>{if(x.textContent!==t)x.textContent=t});const dot=t=>t?' · '+t:'';
    for(const k of listed())set(`[data-wbn="${k}"]`,dot(nTxt(nOf(k,rc&&k==='close'&&mon0(R,rc)))));for(const [g] of G)set(`[data-wbg="${g}"]`,dot(nTxt((L=>L.length?nSum(L,rc&&mon0(R,rc)):null)(sel.filter(k=>byK[k].g===g)))));
    set('[data-wbt]',dot(nTxt(bookN(sel,rc&&mon0(R,rc)))));for(const x of R.rc)set(`[data-wbr="${x.id}"]`,dot(nTxt(bookN(chosen(R,x),mon0(R,x)))))}

  // ---------- the page
  const open=new Map([['days',true],['set',true]]);let pick=null;
  const css=`
  .wb{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:18px;align-items:start}
  .wb-c{background:#fff;border:1px solid #ddd6c9}.wb-c h3{font:600 20px "EB Garamond",serif;margin:0;padding:12px 16px 6px}.wb-c h3 .wb-n{font:700 13px Lato,sans-serif}
  .wb-st{padding:0 16px 12px;font-weight:700}.wb-st b{font:600 22px "EB Garamond",serif;margin-right:6px}
  .wb-g{border-top:1px solid #ddd6c9}.wb-g>summary{list-style:none;cursor:pointer;display:flex;gap:10px;align-items:baseline;padding:10px 16px;font-weight:900;font-size:13.5px}.wb-g>summary::-webkit-details-marker{display:none}
  .wb-g>summary .car{display:inline-block;width:12px;flex:none;transition:transform .12s}.wb-g[open]>summary .car{transform:rotate(90deg)}.wb-g>summary .c{font-size:12px;white-space:nowrap;flex:none}
  .wb-r{display:grid;grid-template-columns:18px 22px minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:8px 16px;border-top:1px solid #ece4d6;font-size:13px;background:#fff}
  .wb-r .hd{font-weight:900;letter-spacing:-1px;cursor:grab;user-select:none}.wb-r .nm b{font-weight:900}.wb-r .nm small{display:block;font-weight:700;font-size:11.5px}.wb-r .ct{font-weight:700;font-size:12px;text-align:right;white-space:nowrap}
  .wb-r.dr{outline:2px dashed #bd5103;outline-offset:-2px;background:#fff8f1}.wb-r.ov{box-shadow:inset 0 3px 0 #bd5103}
  .wb-r input{width:16px;height:16px;accent-color:#bd5103;margin:0;cursor:pointer}
  .wb-tg{display:inline-block;font-size:9.5px;font-weight:900;letter-spacing:.05em;padding:2px 6px;margin-left:4px;white-space:nowrap;background:#f8d9dc;color:#8a0010}.wb-tg.g{background:#d6ecd9;color:#1f5a28}
  .wb-sig{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:6px 16px 14px}
  .wb-sig>div{border:1.5px solid #111;padding:8px 10px;min-height:104px;display:flex;flex-direction:column;gap:4px}.wb-sig>div>b{font-size:10.5px;text-transform:capitalize}
  .wb-sig img{max-width:100%;max-height:46px;object-fit:contain;align-self:flex-start}.wb-sig small{font-weight:700;font-size:11.5px}.wb-sig .bt{display:flex;gap:6px;flex-wrap:wrap;margin-top:auto}
  .wb-rc{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:8px;align-items:center;padding:9px 16px;border-top:1px solid #ece4d6;font-size:13px;cursor:pointer}
  .wb-rc b{display:block}.wb-rc small{font-weight:700;font-size:11.5px}.wb-rc label{display:inline-flex;gap:6px;align-items:center;font-weight:700;font-size:12px;cursor:pointer}.wb-rc input{accent-color:#bd5103;margin:0}
  .wb-rc.on{background:#f6ece3;box-shadow:inset 4px 0 0 #bd5103}
  .wb-add{width:100%;box-sizing:border-box;font:inherit;border:1.5px solid transparent;background:transparent;padding:8px 16px;color:#111;border-top:1px solid #ece4d6}.wb-add:focus{outline:0;border-color:#bd5103;background:#fff}.wb-add::placeholder{color:#111;font-style:italic;opacity:1}
  .wb-dl{display:flex;gap:8px;padding:12px 16px;border-top:1px solid #ddd6c9;flex-wrap:wrap}
  .wb-chg{background:#fff;border:1.5px solid #111;border-left:6px solid #bd5103;padding:10px 14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-size:13px}.wb-chg .r{margin-left:auto;display:flex;gap:8px;align-items:center}
  .wb-chip{border:1.5px solid #111;font:900 10.5px Lato,sans-serif;padding:1px 6px;letter-spacing:.04em}.wb-chip.k{background:#111;color:#fff}
  .wb-v{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 10px;align-items:center;padding:8px 16px;border-top:1px solid #ece4d6;font-size:12.5px}.wb-v input{font:inherit;font-size:12px;border:1.5px solid #c9c0b0;padding:3px 6px;width:100%;box-sizing:border-box}
  .wb-x{border:0;background:none;font-weight:900;cursor:pointer;color:#111;padding:2px 4px}
  .wb-emp{padding:18px 16px;font-weight:700;border-top:1px solid #ece4d6}
  .wb-pv{position:fixed;inset:0;z-index:4000;background:rgba(17,17,17,.72);display:flex;flex-direction:column}.wb-pv .bar{background:#111;color:#fff;display:flex;gap:10px;align-items:center;padding:10px 16px;font-weight:900}
  .wb-pv .bar .r{margin-left:auto;display:flex;gap:8px}.wb-pv .pg{overflow:auto;flex:1;padding:24px 0;--z:.62}
  /* printed */
  .wb-ph{display:flex;align-items:baseline;gap:12px;margin-bottom:10px}.wb-ph h1{font:600 22px "EB Garamond",serif;margin:0}.wb-ph b{font:900 11px Lato,sans-serif;text-transform:capitalize}.wb-ph span{font:700 11px Lato,sans-serif;margin-left:auto}
  .wb-pt{width:100%;border-collapse:collapse;margin-bottom:12px}.wb-pt th{background:var(--th);color:#fff;font:900 10.5px Lato,sans-serif;text-align:left;padding:5px 7px;border:1px solid var(--th)}.wb-pt td{border:1px solid #d9d2c4;padding:5px 7px;font-size:11px;vertical-align:top}
  .pgx.bw .wb-pt th{background:#111;border-color:#111}
  .wb-h3{font:600 15px "EB Garamond",serif;margin:6px 0 4px}
  .wb-doc .wb-dh{display:flex;gap:10px;align-items:baseline;border-bottom:1.5px solid #111;padding-bottom:4px;margin-bottom:8px;font:700 10px Lato,sans-serif}.wb-doc .wb-dh b{font:600 15px "EB Garamond",serif}
  .wb-doc .wb-di{display:flex;justify-content:center}.wb-doc .wb-di img{max-width:100%;max-height:8.75in;object-fit:contain;border:1px solid #d9d2c4}
  .pgx.landscape .wb-doc .wb-di img,.wb-doc.wl .wb-di img{max-height:6.3in}
  .wb-cv{display:flex;flex-direction:column;height:9.45in;color:#111}.wb-cv .wb-crl{height:7px;background:var(--th);width:1.25in;margin:1.5in 0 .32in}
  .wb-cv .wb-ct{font:600 54px/1.04 "EB Garamond",serif;margin:0}.wb-cv .wb-ck{font:900 13px Lato,sans-serif;text-transform:capitalize;margin-top:16px;color:var(--th)}
  .wb-cv .wb-cst{font:500 21px "EB Garamond",serif;margin-top:.5in}.wb-cv .wb-cfor{font:700 12px Lato,sans-serif;margin-top:8px}
  .wb-cv .wb-csg{margin-top:auto;display:grid;grid-template-columns:1fr 1fr;gap:.5in;margin-bottom:.2in}.wb-cv .wb-csg>div{display:flex;flex-direction:column;justify-content:flex-end;min-height:1.05in}
  .wb-cv .wb-csg img{max-height:.62in;max-width:2.6in;object-fit:contain;object-position:left bottom;margin-bottom:4px;align-self:flex-start}.wb-cv .wb-csg b{border-top:1.5px solid #111;padding-top:6px;font:900 10px Lato,sans-serif;text-transform:capitalize}.wb-cv .wb-csg span{font:700 11px Lato,sans-serif;margin-top:2px;min-height:14px}
  .pgx.bw .wb-cv .wb-crl{background:#111}.pgx.bw .wb-cv .wb-ck{color:#111}
  .wb-tc{color:#111}.wb-tc .wb-th2{font:600 36px "EB Garamond",serif;margin:.2in 0 .2in;padding-bottom:8px;border-bottom:2.5px solid var(--th)}.wb-tc .wb-tgh{font:900 10px Lato,sans-serif;text-transform:capitalize;color:var(--th);margin:11px 0 2px}
  .pgx.bw .wb-tc .wb-tgh{color:#111}.pgx.bw .wb-tc .wb-th2{border-color:#111}
  .wb-tc .wb-ttr{display:flex;align-items:baseline;gap:8px;font:400 12.5px Lato,sans-serif;padding:2px 0}.wb-tc .wb-ttr b{font-weight:700}.wb-tc .wb-ttr i{flex:1;border-bottom:1px dotted #111;transform:translateY(-4px)}.wb-tc .wb-ttr span{font-weight:900;font-variant-numeric:tabular-nums;min-width:28px;text-align:right}
  @media(max-width:900px){.wb{grid-template-columns:minmax(0,1fr)}}
  @media(max-width:700px){.wb-r{grid-template-columns:22px minmax(0,1fr) auto}.wb-r .hd{display:none}.wb-r>span:nth-child(4){grid-column:2/4}.wb-sig{grid-template-columns:1fr}}`;
  function addCss(){if(document.getElementById('wbCss'))return;const s=document.createElement('style');s.id='wbCss';s.textContent=css;document.head.appendChild(s)}

  function sigBox(role,R){const F=final(R);const S=sigsOf(R);const s=S[role];const G2=window.GroveSign;const ed=canEdit();const me=uid();
    const can=ed&&G2&&G2.loaded&&G2.loaded()&&!s&&G2.open2(role,null);const ip=ed&&isOwner()&&G2&&G2.inPerson&&!s&&!(role==='Producer'&&F);
    const who=role==='Director'?safe(()=>G2.dirName(H()),''):((((H().doc||{}).members||{})[(H().doc.owners||[])[0]]||{}).n||'');
    return `<div><b>${role}</b>${s?`<img src="${e(s.img)}" alt="${role} signature"><small>${e(s.for&&s.ip?s.for+' · in person':s.for||'')}${s.for?' · ':''}${e(dt(s.at))}</small>`:`<small>${e(who)}</small><small>${role==='Producer'&&!F?'Signing makes it final':'Not signed yet'}</small>`}
      <span class="bt">${can&&!(role==='Producer'&&F)?`<button class="btn or" onclick="GroveWBook.sign('${role}')">Sign</button>`:''}${ip?`<button class="btn" onclick="GroveWBook.signIP('${role}')">Sign in person</button>`:''}${s&&ed&&s.by===me&&!(role==='Producer'&&F)?`<button class="btn" onclick="GroveWBook.unsign('${role}',this)">Remove</button>`:''}</span></div>`}
  function html(){addCss();const h=H(),R=rec(),ed=canEdit();if(!storesIn())stores().then(()=>{if(storesIn())soon()});if(window.GroveSign&&GroveSign.load&&!GroveSign.loaded())GroveSign.load().then(()=>soon()).catch(()=>{});
    const F=final(R);const n=nextN(R);const rc=pick?R.rc.find(x=>x.id===pick):null;if(pick&&!rc)pick=null;
    const L=order(R).filter(k=>visible(byK[k]));const has={};for(const k of L)has[k]=safe(()=>byK[k].has(),'');const shown=L.filter(k=>has[k]);
    const sel=rc?chosen(R,rc):chosen(R,null);
    let o=`<div class="wr-top"><h1>Wrap Book</h1><span class="wb-chip ${F?'k':''}">${F?`FINAL · v${F.n}`:`DRAFT${R.v.length?' · v'+n:''}`}</span></div>`;
    const ch=F?changed(R):[];
    if(F&&ch.length)o+=`<div class="wb-chg"><b>Changed since final:</b> ${ch.map(k=>e(byK[k].n)).join(' · ')}<span class="r">${ed&&isOwner()?`<button class="wr-btn o" onclick="GroveWBook.v2()">Make v${F.n+1}</button>`:''}</span></div>`;
    if(rc)o+=`<div class="wb-chg"><b>${e(rc.n)}</b><select class="wr-fld" aria-label="Who" ${ed?'':'disabled'} onchange="GroveWBook.rcSet(${a(rc.id)},'who',this.value)"><option value="">Outside The Grove</option>${Object.entries((h.doc&&h.doc.members)||{}).map(([u,m])=>`<option value="${e(u)}" ${rc.who===u?'selected':''}>${e(m.n||m.e||'Member')}${m.r?' · '+e(m.r):''}</option>`).join('')}</select><span class="r"><button class="wr-btn" onclick="GroveWBook.pick(null)">Back to the whole book</button></span></div>`;
    // sections
    setTimeout(()=>{fillN();countAll()},0);
    let s=`<div class="wb-c"><h3>Sections<span class="wb-n" data-wbt></span></h3>`;
    if(!shown.length)s+=`<div class="wb-emp">Nothing to put in yet.</div>`;
    for(const [g,gn] of G){const ks=shown.filter(k=>byK[k].g===g);if(!ks.length)continue;const non=ks.filter(k=>sel.includes(k)).length;
      s+=`<details class="wb-g" data-g="${g}" ${open.get(g)?'open':''} ontoggle="GroveWBook.tog('${g}',this.open)"><summary><span class="car">▸</span>${e(gn)}<span class="c">${non} of ${ks.length}<span data-wbg="${g}"></span></span></summary>${ks.map(k=>{const x=byK[k];const ck=sel.includes(k);const lock=rc&&rc.who&&!memberSees(x,rc.who);
        return `<div class="wb-r" data-k="${k}" data-g="${g}" ${ed&&!rc?'draggable="true" tabindex="0"':''}><span class="hd" aria-hidden="true">${ed&&!rc?'⋮⋮':''}</span><input type="checkbox" aria-label="${e(x.n)}" ${ck?'checked':''} ${ed&&!lock?'':'disabled'} onchange="GroveWBook.tick('${k}',this.checked)"><span class="nm"><b>${e(x.n)}</b><small>${e(x.src)}</small></span><span>${x.money?'<span class="wb-tg">MONEY</span>':''}${x.contacts?'<span class="wb-tg">CONTACTS</span>':''}${x.sign?'<span class="wb-tg g">SIGNED COPIES</span>':''}</span><span class="ct">${e(has[k])}<span data-wbn="${k}"></span></span></div>`}).join('')}</details>`}
    s+=`</div>`;
    // finalize, recipients, versions
    let r=`<div class="wb-c"><h3>Finalize</h3><div class="wb-st"><b>${F?`Final · v${F.n}`:'Draft'}</b>${F?e(dt(F.at)):'Final once the producer signs'}</div><div class="wb-sig">${sigBox('Director',R)}${sigBox('Producer',R)}</div>${F&&!ch.length&&ed&&isOwner()?`<div class="wb-dl"><button class="wr-btn" onclick="GroveWBook.v2()">Make v${F.n+1}</button></div>`:''}</div>`;
    r+=`<div class="wb-c"><h3>Recipients</h3>${R.rc.map(x=>{const k=chosen(R,x);return `<div class="wb-rc ${pick===x.id?'on':''}" onclick="if(!event.target.closest('label,button'))GroveWBook.pick(${a(x.id)})"><span><b>${e(x.n)}</b><small>${x.sel?plural(k.length,'section'):'Whole book'}<span data-wbr="${e(x.id)}"></span></small></span><label><input type="checkbox" ${x.sent?'checked':''} ${ed?'':'disabled'} onchange="GroveWBook.sent(${a(x.id)},this.checked)"> Sent</label><button class="wr-btn" onclick="GroveWBook.pdf(${a(x.id)})">PDF</button>${ed?`<button class="wb-x" aria-label="Delete" onclick="GroveWBook.rcDel(${a(x.id)},this)">✕</button>`:''}</div>`}).join('')}
      ${ed?`<input class="wb-add" aria-label="Add a recipient" placeholder="Add a recipient…" onkeydown="if(event.key==='Enter'&&this.value.trim())GroveWBook.rcAdd(this.value)">`:''}
      <div class="wb-dl"><button class="wr-btn o" ${sel.length?'':'disabled'} onclick="GroveWBook.pdf(${rc?a(rc.id):'null'})">Download PDF</button><button class="wr-btn" onclick="GroveWBook.zip(${rc?a(rc.id):'null'})">Download ZIP</button><button class="wr-btn" ${sel.length?'':'disabled'} onclick="GroveWBook.preview(${rc?a(rc.id):'null'})">Preview</button></div></div>`;
    if(R.v.length)r+=`<div class="wb-c"><h3>Versions</h3>${R.v.slice().reverse().map(v=>`<div class="wb-v"><b>v${v.n}</b><span>${e(dt(v.at))} · ${['Director','Producer'].filter(x=>(v.sig||{})[x]).join(' and ')||'Producer'}</span><span></span><input aria-label="Final copy link, v${v.n}" placeholder="Link to the saved PDF" value="${e(v.link||'')}" ${ed?'':'disabled'} onchange="GroveWBook.link(${v.n},this.value)"></div>`).join('')}</div>`;
    return o+`<div class="wb"><div>${s}</div><div style="display:flex;flex-direction:column;gap:14px">${r}</div></div>`}

  // ---------- building the book
  // after the final, a book whose tools changed is no longer the signed one: it prints as the next draft, unsigned, naming what changed
  function cover(R,rc,toc){const {F:F0,ch,bad}=stands(R,rc);const F=bad.length?null:F0;const S=bad.length?{}:sigsOf(R);const n=F?F.n:F0?F0.n+1:nextN(R);
    const who=s=>s.for||((((H().doc||{}).members||{})[s.by]||{}).n)||'';const sg=r=>{const s=S[r];return `<div>${s?`<img src="${e(s.img)}" alt="">`:''}<b>${r}</b><span>${s?e((who(s)?who(s)+' · ':'')+dLong(s.at)):''}</span></div>`};
    return `<section class="prpage portrait"><div class="wb-cv" style="--th:${th()}"><div class="wb-crl"></div><h1 class="wb-ct">${e(title())}</h1><div class="wb-ck">Wrap Book</div>
      <div class="wb-cst">${F?`Final · v${n} · ${e(dLong(F.at))}`:`Draft · v${n} · ${e(dLong())}`}</div>${bad.length?`<div class="wb-cfor">Changed since v${F0.n} was signed: ${ch.map(k=>e(byK[k].n)).join(' · ')}</div>`:''}${rc?`<div class="wb-cfor">Prepared for ${e(rc.n)}</div>`:''}<div class="wb-csg">${sg('Director')}${sg('Producer')}</div></div></section>`+
      GroveHouse.wrap({t:'Contents',run:'Contents',foot:'Wrap Book'},`<div class="wb-tc" style="--th:${GroveHouse.theme()}">${G.map(([g,gn])=>{const T=toc.filter(t=>byK[t.k].g===g);return T.length?`<div class="wb-tgh">${e(GroveHouse.ttl(gn))}</div>`+T.map(t=>`<div class="wb-ttr"><b>${e(GroveHouse.ttl(byK[t.k].n))}</b><i></i><span>${t.p==null?'':t.p}</span></div>`).join(''):''}).join('')}</div>`)}
  let busyB=false;
  // the money and contact stores a book reads (and the pages kept there) are here before it's made
  const stores=()=>{const h=H();return Promise.all(['money','contact'].map(k=>h&&h.sensCan(k,'v')?h.sensLoad(k):0))};
  const storesIn=()=>{const h=H();return !h||['money','contact'].every(k=>!h.sensCan(k,'v')||(h._sensIn||{})[k])};
  async function book(rcId,prog){await stores();const R=rec();const rc=rcId?R.rc.find(x=>x.id===rcId):null;const st=stands(R,rc),m0=mon0(R,rc),asIs=st.F&&!st.bad.length?st.F:null;const keys=asIs?chosenOf(R,rc,asIs):chosen(R,rc);const out=[];const toc=[];
    for(let i=0;i<keys.length;i++){const k=keys[i];if(prog)prog(i,keys.length,byK[k].n);GrovePrint.step(i,keys.length);let P=[];try{const kp=asIs&&st.ch.includes(k)?(k==='close'&&m0?kept0(asIs):keptOf(asIs,k)):null;P=kp?await keptPages(kp):await byK[k].pages({mon0:m0})||[]}catch(x){console.warn('wrap book',k,x)}if(P.length){toc.push({k,n:P.length});out.push(P)}}
    GrovePrint.step();
    // the front (cover + contents) first with blank numbers to learn its length, then again with them
    let front=await GrovePrint.build(cover(R,rc,toc.map(t=>({k:t.k}))),opt());let at=front.length+1;const T2=toc.map(t=>{const o={k:t.k,p:at};at+=t.n;return o});
    front=await GrovePrint.build(cover(R,rc,T2),opt());frontN=front.length;const pages=front.concat(...out);
    // one numbering for the whole book, in each page's own footer
    pages.forEach((p,i)=>{const n=p.querySelector('.pgf .pn'),m=p.querySelector('.pgf [data-pn]');if(n)n.textContent=i?`${i+1} of ${pages.length}`:'';if(m)m.textContent=`Page ${i+1} of ${pages.length}`});
    return {pages,file:fname(R,rc)}}
  // the ZIP holds the uploaded papers and the binders as they are now: it's the final's only while none of those changed
  function fname(R,rc,z){const st=stands(R,rc),F0=st.F;const F=F0&&!(z?st.ch.filter(k=>byK[k].files||byK[k].binder||k==='perm'):st.bad).length?F0:null;const v='v'+(F?F.n:F0?F0.n+1:nextN(R))+(F?'':'_Draft');let f=typeof groveFile==='function'?groveFile('Wrap Book',null,v):'Wrap Book';
    if(rc)f+='_'+rc.n.split(/\s+/).filter(Boolean).map(x=>x[0]).join('').toUpperCase();return f}
  async function pdf(rcId){if(busyB)return;busyB=true;GrovePrint.busy(true);try{const {pages,file}=await book(rcId);if(!pages.length){toast('Nothing ticked');return}
      await GrovePrint.send(pages,file,'port')}
    finally{busyB=false;GrovePrint.busy(false)}}
  async function preview(rcId){if(busyB)return;busyB=true;GrovePrint.busy(true);let res;try{res=await book(rcId)}finally{busyB=false;GrovePrint.busy(false)}
    const w=document.createElement('div');w.className='wb-pv';w.id='wbPv';w.innerHTML=`<div class="bar">Preview · ${res.pages.length} pages<span class="r"><button class="wr-btn" onclick="document.getElementById('wbPv').remove()">Close</button></span></div><div class="pg prpages"></div>`;
    document.body.appendChild(w);const el=w.querySelector('.pg');res.pages.forEach(p=>{const d=document.createElement('div');d.className='pgw';const L=p.classList.contains('portrait');d.style.width=`calc(${L?8.5:11}in * var(--z))`;d.style.height=`calc(${L?11:8.5}in * var(--z))`;d.appendChild(p);el.appendChild(d)});
    const k=ev=>{if(ev.key==='Escape'){const x=document.getElementById('wbPv');if(x)x.remove();document.removeEventListener('keydown',k)}};document.addEventListener('keydown',k)}

  // ---------- the ZIP: the signed copies and permits as their own files, one folder per section (stored, no compression)
  function zipOf(files){const enc=new TextEncoder();const T=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0}
    const crc=b=>{let c=~0;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return (~c)>>>0};const parts=[],cen=[];let off=0;
    for(const f of files){const nm=enc.encode(f.name),d=f.data,c=crc(d);const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);
      parts.push(new Uint8Array(h.buffer),nm,d);const z=new DataView(new ArrayBuffer(46));z.setUint32(0,0x02014b50,true);z.setUint16(4,20,true);z.setUint16(6,20,true);z.setUint16(8,0x0800,true);z.setUint32(16,c,true);z.setUint32(20,d.length,true);z.setUint32(24,d.length,true);z.setUint16(28,nm.length,true);z.setUint32(42,off,true);cen.push(new Uint8Array(z.buffer),nm);off+=30+nm.length+d.length}
    const cs=cen.reduce((s,x)=>s+x.length,0);const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cs,true);end.setUint32(16,off,true);
    return new Blob([...parts,...cen,new Uint8Array(end.buffer)],{type:'application/zip'})}
  const T_=v=>String(v||'').trim();
  const clean=s=>String(s||'').replace(/[\\/:*?"<>|#&']/g,' ').replace(/\s+/g,' ').trim().slice(0,90);
  function zipFiles(rcId){const R=rec();const rc=rcId?R.rc.find(x=>x.id===rcId):null;const keys=chosen(R,rc);const out=[];const seen=new Set();
    const add=(dir,f)=>{const ext=/^data:application\/pdf/.test(f.u)?'.pdf':/^data:image\/png/.test(f.u)?'.png':'.jpg';let base=clean(f.file?f.file.replace(/\.[a-z0-9]+$/i,''):'')||clean(f.n)||'File';let nm=`${dir}/${base}${ext}`;let i=2;while(seen.has(nm))nm=`${dir}/${base} ${i++}${ext}`;seen.add(nm);out.push({name:nm,data:b64(f.u)})};
    keys.forEach((k,i)=>{const x=byK[k];const dir=`${p2(i+1)} ${clean(x.n)}`;if(x.binder){out.push({dir,binder:true,bfn:x.bfn||''});return}if(x.files)for(const f of x.files())add(dir,f);if(k==='perm'){for(const f of files('perm'))add(dir,f);
        // a permit kept elsewhere goes in as its link
        const L=safe(()=>GroveClear.permits(),[]).filter(p=>!p.file&&T_(p.link));if(L.length)out.push({name:`${dir}/Permit Links.txt`,data:new TextEncoder().encode(L.map(p=>`${p.n||'Permit'}\r\n${T_(p.link)}\r\n`).join('\r\n'))})}});
    return out}
  // the chain of title binder goes in as its own folder (the index PDF plus every linked paper)
  async function zipAll(rcId){await stores();await GrovePrint.filesHere();const F=zipFiles(rcId);const out=[];for(const f of F){if(f.binder){try{(await (f.bfn&&window[f.bfn]?window[f.bfn]:GroveRights).binderFiles(f.dir)).forEach(x=>out.push(x))}catch(x){console.warn('binder',x)}}else out.push(f)}return out}
  async function zip(rcId){const F=await zipAll(rcId);if(!F.length){toast('No signed copies or permits to zip yet');return}const R=rec();const rc=rcId?R.rc.find(x=>x.id===rcId):null;
    const a2=document.createElement('a');a2.href=URL.createObjectURL(zipOf(F));a2.download=fname(R,rc,1)+'.zip';document.body.appendChild(a2);a2.click();setTimeout(()=>{URL.revokeObjectURL(a2.href);a2.remove()},800)}

  // ---------- drag to reorder (inside a group); the listeners sit on the document so a redraw can't drop the drag
  let dragK=null;
  document.addEventListener('dragstart',ev=>{const r=ev.target.closest&&ev.target.closest('.wb-r[draggable]');if(!r)return;dragK=r.dataset.k;r.classList.add('dr');try{ev.dataTransfer.effectAllowed='move';ev.dataTransfer.setData('text/plain',dragK)}catch(x){}});
  document.addEventListener('dragover',ev=>{if(!dragK)return;const r=ev.target.closest&&ev.target.closest('.wb-r');document.querySelectorAll('.wb-r.ov').forEach(x=>x.classList.remove('ov'));if(!r||r.dataset.g!==byK[dragK].g)return;ev.preventDefault();if(r.dataset.k!==dragK)r.classList.add('ov')});
  document.addEventListener('drop',ev=>{if(!dragK)return;const r=ev.target.closest&&ev.target.closest('.wb-r');const k=dragK;dragK=null;document.querySelectorAll('.wb-r.ov,.wb-r.dr').forEach(x=>x.classList.remove('ov','dr'));if(!r||r.dataset.k===k||r.dataset.g!==byK[k].g)return;ev.preventDefault();api.move(k,r.dataset.k)});
  document.addEventListener('dragend',()=>{dragK=null;document.querySelectorAll('.wb-r.ov,.wb-r.dr').forEach(x=>x.classList.remove('ov','dr'))});

  const api={zipOf,zipAll,html,SEC,book,chosen:(rcId)=>{const R=rec();return chosen(R,rcId?R.rc.find(x=>x.id===rcId):null)},rec,changed:()=>changed(rec()),stands:()=>{const s=stands(rec());return {n:s.F?s.F.n:0,ch:s.ch,bad:s.bad}},fps:(k,v)=>fps(k,v),final:()=>final(rec()),zipFiles,listed,
    tog(g,o){open.set(g,!!o)},
    tick(k,v){const R=rec();const rc=pick?R.rc.find(x=>x.id===pick):null;
      if(rc){mut(o=>{const x=o.rc.find(y=>y.id===rc.id);const cur=chosen(o,Object.assign({},x,{who:null}));let s=new Set(x.sel||cur);if(v)s.add(k);else s.delete(k);x.sel=order(o).filter(q=>s.has(q))});return}
      mut(o=>{if(v){if(byK[k].off)o.off[k]=0;else delete o.off[k]}else o.off[k]=1})},
    move(k,before){mut(o=>{const L=order(o).filter(x=>x!==k);const i=L.indexOf(before);L.splice(i<0?L.length:i,0,k);o.ord=L})},
    sign(role){const G2=window.GroveSign;if(!G2)return;const c=G2.open2(role,null);if(!c)return;place(role,G2.mark(c))},
    signIP(role){const G2=window.GroveSign;if(!G2||!G2.inPerson)return;const nm=role==='Director'?G2.dirName(H()):'';G2.inPerson(role,nm,img=>place(role,{img,at:Date.now(),by:uid(),for:nm||(role==='Director'?'Director':''),ip:true}))},
    unsign(role,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove? Click again';return}
      mut(o=>{const F=final(o);if(F){if(role==='Producer')return false;if(!F.sig||!F.sig[role]||F.sig[role].by!==uid())return false;delete F.sig[role];return}if(!o.d.sig[role]||o.d.sig[role].by!==uid())return false;delete o.d.sig[role]})},
    v2(){mut(o=>{if(!final(o))return false;o.open=true;o.d={sig:{}}})},
    link(n,v){mut(o=>{const x=o.v.find(y=>y.n===n);if(!x)return false;x.link=String(v||'').trim()})},
    pick(id){pick=id;soon()},
    rcAdd(n){const id=nid();mut(o=>{o.rc.push({id,n:String(n).trim(),who:'',sel:null,sent:0})});setTimeout(()=>{const i=document.querySelector('.wb-add');if(i)i.focus()},40)},
    rcSet(id,k,v){mut(o=>{const x=o.rc.find(y=>y.id===id);if(!x)return false;x[k]=v})},
    rcDel(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Delete? Click again';return}if(pick===id)pick=null;mut(o=>{o.rc=o.rc.filter(y=>y.id!==id)})},
    sent(id,v){mut(o=>{const x=o.rc.find(y=>y.id===id);if(!x)return false;x.sent=v?Date.now():0})},
    pdf,preview,zip};
  // a signature goes on the draft; the Producer's makes it final (or, after the final, the Director's box can still be filled)
  function place(role,s){let made=null;mut(o=>{const F=final(o);
    if(F){if(role!=='Director'||(F.sig||{}).Director)return false;F.sig=Object.assign({},F.sig||{},{Director:s});return}
    if(o.d.sig[role])return false;o.d.sig[role]=s;
    if(role==='Producer'){const keys=chosen(o,null);o.v.push({n:nextN(o),at:Date.now(),sig:o.d.sig,fp:fps(keys,2),fpv:2,secs:keys,link:''});o.open=false;o.d={sig:{}};made=o.v[o.v.length-1]}});
    if(made){const F=final(rec());if(F&&F.at===made.at&&!busyB){busyB=true;GrovePrint.busy(true);keep(F,(i,n)=>i==null?GrovePrint.step():GrovePrint.step(i,n)).finally(()=>{busyB=false;GrovePrint.busy(false);soon()})}}}
  api._fp=k=>{const was=FPV;FPV=2;try{return byK[k].fp()}finally{FPV=was}};window.GroveWBook=api;
})();
