/* The Grove · Development + Post-Production · Rights & Chain of Title
   (agreed with Arsh Dec 8, 7:28 PM; plan answers Dec 12, 1:45 PM; mock design/rights answered 1:50 PM).
   Shows, link by link, how every piece of the film reaches its owner on signed paper, and where a link is missing.
   The Grove tracks papers; it never writes or judges them (not legal advice).
   Pages: Owner & Sources · Chain · Registrations · Print.
   Signed files are kept ONCE, where they already live: releases, deal memos, location agreements and music licenses stay
   in Clearances & Releases (and Locations) and the Chain opens them there. Only papers with no home elsewhere (source
   papers, writer papers, marketing papers, title search report, registration certificates) are uploaded here.
   Crew, composer and editor on her NYU films are covered by their agreement as NYU students: nothing is added or flagged
   for them. "Papers by role" (none ticked) makes a ticked role's people sign a paper made with "Your own form" in
   Clearances & Releases (Releases › Rights Papers), and only those count in the Chain.
   Gaps (her answer): unsigned cast releases, clearances at To do / Planned; background is covered on a day whose crowd
   notice is Posted; Not cleared counts only while the item is still in the cut. The "Cleared for" line always shows,
   from the narrowest "Where it can show" on what is cleared, with the open count.
   Records (area rights):
     rts   {own:{k:'auto'|'p'|'n'|'c', pid, n}, st:'Original'|'Based on', src:[{id,kind,what,holder,paper,signed,exp,lim,cr}],
            wr:[{id,n,dr,pt}] (empty = the owner wrote it), roles:{role:1}, mk:[{id,n,what}], ts:{by,date,res},
            reg:[{id,k:'reg'|'rec',org,what,no,date,exp}], fy:'YYYY-MM-DD' (first public screening)}
     rtx~<key>  an uploaded paper {u, n, at}: s<src id>, w<writer id>, m<marketing id>, ts, r<registration id>
     Dec 21 (Chain Of Title print, approved): src and wr also hold to, rg (the rights that pass) and wr holds signed;
     stp:[{id,f,t,d,p,rg}] steps with no other home, file rtx~p<id>; cw:{release id: rights}; ct: the contact's person id
     sens rtm~<id> (money)  {fee, acct, bud, den}: option payments (account 1200) and registration fees → Budget Incoming */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const p2=n=>String(n).padStart(2,'0');
  const isoD=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
  const today=()=>isoD(new Date());
  const D0=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  const md=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'}):''};
  const T=s=>String(s||'').replace(/\s+/g,' ').trim();
  const money=n=>(+n||0).toLocaleString('en-US',{style:'currency',currency:'USD'});
  const num=v=>{if(v===''||v==null)return null;const n=parseFloat(String(v).replace(/[$,\s]/g,''));return isNaN(n)?null:Math.round(n*100)/100};
  const ON=()=>typeof PROD!=='undefined'&&!!PROD&&!!window.GroveBoard&&GroveBoard.tool()==='rights';
  const lvl=()=>{const h=H();return h?h.level('rights'):'n'};
  const canEdit=()=>['e','o'].includes(lvl());
  const seeMoney=()=>{const h=H();return !!h&&!!h.sensCan&&h.sensCan('money','v')};
  const editMoney=()=>{const h=H();return !!h&&!!h.sensCan&&h.sensCan('money','e')};
  const safe=(f,d)=>{try{const v=f();return v===undefined?d:v}catch(x){return d}};
  const doc=()=>(H()&&H().doc)||{};
  const settings=()=>doc().settings||{};
  const title=()=>doc().title||(typeof PROD!=='undefined'&&PROD&&PROD.title)||'Untitled';
  const fname=l=>typeof groveFile==='function'?groveFile(l):(title()+'_'+l);
  // a remove asks once more; the second click counts even if the page redrew in between (the ask is kept by the button's action)
  let sure=null;
  function conf(b){if(!b)return true;const k=b.getAttribute('onclick');if(sure&&sure.k===k&&Date.now()-sure.at<5000){sure=null;return true}sure={k,at:Date.now()};document.querySelectorAll('.rt [data-sure]').forEach(x=>{delete x.dataset.sure;x.textContent=x.dataset.txt||x.textContent});b.dataset.txt=b.textContent;b.dataset.sure='1';b.textContent=b.classList.contains('rt-x')?'Remove?':'Remove? Click again';return false}
  function sureMark(){if(!sure||Date.now()-sure.at>=5000)return;const b=[...main.querySelectorAll('button[onclick]')].find(x=>x.getAttribute('onclick')===sure.k);if(b){b.dataset.txt=b.textContent;b.dataset.sure='1';b.textContent=b.classList.contains('rt-x')?'Remove?':'Remove? Click again'}}

  // ---------- record
  const BLANK=()=>({own:{k:'auto'},st:'Original',src:[],wr:[],roles:{},mk:[],ts:{},reg:[],fy:'',stp:[],cw:{}});
  function rec(h){h=h||H();const r=h&&h.get('rts');return Object.assign(BLANK(),r&&r.d?clone(r.d):{})}
  function put(o){const h=H();if(!h||!canEdit())return false;return h.put('rts',{t:'rts',ar:'rights',w:['rights'],d:o})}
  let soonT=0;const soon=()=>{clearTimeout(soonT);soonT=setTimeout(()=>{if(ON())render()},0)};
  function mut(fn,quiet){if(!canEdit()){toast('You can view Rights, not change it');return}const o=rec();if(fn(o)===false)return;put(o);if(!quiet)soon()}
  const fileRec=k=>{const h=H();const r=h&&h.get('rtx~'+k);return r&&r.d&&(r.d.u||r.d.link)?r.d:null};
  const mny=id=>{const h=H();return Object.assign({},(h&&h.sens&&h.sens('rtm~'+id))||{})};

  // rec 125: a source's money (extension fee, financing costs, % of the budget, floor, ceiling, bonus) is a money record, beside the option
  // payment: read and changed only with money access. Amounts saved on the source before this move there the first time someone who may
  // change both opens Rights. A final Wrap Book that matched keeps matching: what the two sections read as after the move is kept with it
  const PMK=['xf','fc','pp','fl','ce','bl','ba'];
  const pmo=s=>{const o={};if(!seeMoney())return o;const pm=mny(s.id).pm||{};Object.assign(o,pm);for(const k of PMK)if(!(k in pm)&&s[k]!=null)o[k]=s[k];return o};
  let moving=false;
  function moneyHome(){const h=H();if(moving||!h||!canEdit()||!editMoney()||!(h._sensIn&&h._sensIn.money))return;const o=rec();const L=o.src.filter(s=>PMK.some(k=>s[k]!=null));if(!L.length)return;moving=true;
    try{const W=window.GroveWBook,F=W&&W.final?W.final():null;const ch=F?W.changed():[];const K=F?['chain','deliv'].filter(k=>(F.secs||[]).includes(k)&&!ch.includes(k)):[];
      const run=()=>{for(const s of L){const m=mny(s.id);m.pm=Object.assign({},m.pm||{},pmo(s));if(h.sensPut('rtm~'+s.id,'money',m)===false)return;for(const k of PMK)delete s[k]}put(o);
        if(K.length){const now=W.fps(K,F.fpv||1);const o2=rec();o2.wbk=Object.assign({},o2.wbk||{},{[F.n]:Object.assign({},(o2.wbk||{})[F.n]||{},now)});put(o2)}};
      if(h.quiet)h.quiet(run);else run()}finally{moving=false}}

  // ---------- people
  const GP=()=>window.GrovePeople;
  const people=()=>safe(()=>GP().all(),[]);
  const nameOf=p=>p?safe(()=>GP().nameOf(p),p.name||'')||p.name||'':'';
  const titles=p=>(p.roles||[]).map(r=>T(r.title)).filter(Boolean);
  const director=()=>people().find(p=>p.kind==='crew'&&titles(p).some(t=>/^director$/i.test(t)))||null;
  // the owner: the production's Director by default (her films), or a person or company she picks
  function owner(o){o=o||rec();const w=o.own||{k:'auto'};
    if(w.k==='p'){const p=people().find(x=>x.id===w.pid);if(p)return {n:nameOf(p),role:titles(p)[0]||'',k:'p',pid:p.id}}
    if((w.k==='n'||w.k==='c')&&T(w.n))return {n:T(w.n),role:w.k==='c'?'Company':'',k:w.k};
    const d=director();return d?{n:nameOf(d),role:'Director',k:'auto',pid:d.id}:{n:'',role:'Director',k:'auto'}}
  const same=(x,y)=>T(x).toLowerCase()===T(y).toLowerCase()&&!!T(x);
  const draft=()=>{const sd=(typeof PROD!=='undefined'&&PROD&&PROD.sd)||settings().sd||null;return sd?T(sd.draft||''):''};
  const writers=o=>{const ow=owner(o);return o.wr.length?o.wr:[{id:'own',n:ow.n,dr:'',pt:'',auto:true}]};
  const PT=[['cert','Certificate of authorship'],['collab','Collaboration agreement'],['assign','Assignment'],['wfh','Work For Hire']];
  const SPP=[['',''],['Option','Option Agreement'],['Purchase','Purchase Agreement'],['Life rights','Life Rights Agreement'],['Assignment','Assignment'],['Work For Hire','Work For Hire'],['License','License'],['Other','Other']];
  const sppName=k=>(SPP.find(x=>x[0]===k)||['',k||''])[1];
  // the steps from the first author to the owner: each source's paper, each writer's paper, then the steps typed here
  function steps(o){const ow=owner(o).n;const L=[];
    if(o.st==='Based on')o.src.forEach(x=>L.push({k:'src',id:x.id,key:'s'+x.id,f:T(x.holder),t:T(x.to)||ow,to:T(x.to),d:x.signed||'',p:sppName(x.paper),r:T(x.rg)}));
    o.wr.filter(w=>!same(w.n,ow)).forEach(w=>L.push({k:'wr',id:w.id,key:'w'+w.id,f:T(w.n),role:'Writer',t:T(w.to)||ow,to:T(w.to),d:w.signed||'',p:GroveHouse.cap(ptName(w.pt)),r:T(w.rg)}));
    o.stp.forEach(x=>L.push({k:'stp',id:x.id,key:'p'+x.id,f:T(x.f),t:T(x.t)||ow,to:T(x.t),d:x.d||'',p:sppName(x.p),r:T(x.rg)}));return L}
  // other creative work: the rights papers and signed deal memos kept in Releases
  const KEYR=/^(director|co-?director|dp|director of photography|cinematographer|production designer|costume designer|editor|composer|sound designer|colorist|storyboard artist|animator|vfx supervisor)$/i;
  const relHome=id=>safe(()=>GroveClear.relHome(id),'')||'Releases';
  function crewWork(o){const ow=owner(o).n;const R=(safe(()=>GroveClear.rows(),[])||[]).filter(r=>r.id&&!r.nn&&r.n&&!same(r.n,ow));const RP=R.filter(r=>r.g==='Rights Papers');
    return RP.concat(R.filter(r=>r.g==='Crew Deal Memos'&&+r.st===3&&KEYR.test(T(r.as))&&!RP.some(x=>same(x.n,r.n)))).map(r=>({id:r.id,f:r.n,role:T(r.as),t:ow,d:+r.st===3?r.so||'':'',ok:+r.st===3,st:+r.st||1,p:GroveHouse.cap(safe(()=>GroveClear.formName(r),'')||(r.g==='Rights Papers'?'Rights Paper':'Crew Deal Memo')),r:T((o.cw||{})[r.id])}))}
  const ptName=k=>(PT.find(x=>x[0]===k)||PT[0])[1];
  const ROLES0=['Producer','Co-producer','Director','1st AD','DP','Production Designer','Editor','Composer','Storyboard Artist','Sound Designer','Colorist'];
  const roleList=()=>{const s=new Set(ROLES0);people().filter(p=>p.kind==='crew').forEach(p=>titles(p).forEach(t=>s.add(t)));return [...s]};

  // ---------- the chain, worked out from what the tools already hold
  const WH=['Festivals only','Festivals and online','All media'];
  const TAG={ok:['Signed','s3'],sent:['Sent','s2'],ns:['Not sent','s1'],cl:['Cleared','s3'],pl:['Planned','s2'],todo:['To do','s1'],no:['Not cleared','s1'],none:['No paper needed','s3'],post:['Notice posted','s3'],up:['Paper uploaded','s3'],miss:['No paper yet','s1'],over:['Option ended','s1']};
  const CTAG=['todo','pl','cl','no'];
  const relTag=st=>st>=3?'ok':st===2?'sent':'ns';
  function firstShoot(){return safe(()=>GroveTL.ctxOf(H()).T,'')||''}
  const lockIso=()=>safe(()=>GrovePost.lockIso(H()),'')||'';
  // an option's dates: start (signed) → ends → extension (paid before it ends) → deemed exercised at the first shoot day →
  //   price due N business days later → reversion if photography hasn't started N years after the start
  const addM=(iso,m)=>{const d=D0(iso);if(!d||!m)return iso;const x=new Date(d);x.setMonth(x.getMonth()+(+m||0));return isoD(x)};
  const addY=(iso,y)=>{const d=D0(iso);if(!d||!y)return '';const x=new Date(d);x.setFullYear(x.getFullYear()+(+y||0));return isoD(x)};
  const addBD=(iso,n)=>{const d=D0(iso);if(!d)return '';const x=new Date(d);let k=0;while(k<(+n||0)){x.setDate(x.getDate()+1);const w=x.getDay();if(w&&w<6)k++}return isoD(x)};
  const endOf=s=>s.exp?(s.xp&&+s.xm?addM(s.exp,s.xm):s.exp):'';
  function optDates(s){const fs=firstShoot();const end=endOf(s);const out=[];const st=s.signed||'';
    if(st)out.push(['Start',st]);if(s.exp)out.push(['Option ends',s.exp]);if(+s.xm)out.push([s.xp?'Extended to':'Extension (if paid)',addM(s.exp,s.xm)]);
    if(fs)out.push(['Deemed exercised · first shoot day',fs]);if(fs&&s.due!=null&&s.due!=='')out.push(['Price due',addBD(fs,s.due)]);if(st&&+s.rev)out.push(['Reversion',addY(st,s.rev)]);
    return {L:out.filter(x=>x[1]).sort((a,b)=>a[1].localeCompare(b[1])),late:!!(end&&fs&&end<fs),end}}
  // rec 123: every dated end, soonest first, and what still needs the paper after it: the current festival plan's festivals and each delivery
  function runsOut(o){o=o||rec();const out=[];const t=today(),fs=firstShoot();const add=(d,w,k,src,go)=>{if(D0(d))out.push({d,w,k,src,go})};const OS="GroveRights.go('Owner & Sources')";
    if(o.st==='Based on')o.src.forEach(s=>{const w=T(s.what)||'Source';const E=endOf(s);const used=(s.paper==='Option'||s.paper==='Purchase')&&fs&&E&&fs<=E&&fs<=t;
      if(E&&!used)add(E,w,`${sppName(s.paper)||'Paper'} Ends`,'Owner & Sources',OS);if(+s.xm&&!s.xp&&s.exp&&!used)add(s.exp,w,'Extension Fee Due','Owner & Sources',OS);
      if((s.paper==='Option'||s.paper==='Purchase')&&fs&&s.due!=null&&s.due!=='')add(addBD(fs,s.due),w,'Purchase Price Due','Owner & Sources',OS)});
    o.reg.forEach(r=>add(r.exp,T(r.what)||title(),`${r.k==='rec'?'Recorded Document':'Registration'} Expires`,'Registrations',"GroveRights.go('Registrations')"));
    const U=x=>safe(()=>GroveClear.until(x),{})||{};
    (safe(()=>GroveClear.items(),[])||[]).filter(c=>!c.nn).forEach(c=>{const go=`GroveClear.open('Clearances',${JSON.stringify(c.id)})`;const nm=l=>c.kind==='Music'?(l?l+' License Ends':'License Ends'):`${c.plan==='License'?'License':'Permission'} Ends`;
      if(c.st1===3)add(U(c).d,T(c.n)||'Item',nm(c.lic?'Sync':''),'Clearances',go);if(c.lic&&c.st2===3)add(U(c.m2||{}).d,T(c.n)||'Music',nm('Master'),'Clearances',go)});
    const N=(safe(()=>GroveFest.runDates(),[])||[]).concat(safe(()=>GroveDeliv.dues(),[])||[]).filter(x=>x.d&&x.d>=t).sort((x,y)=>x.d.localeCompare(y.d));
    for(const x of out){const due=/Due$/.test(x.k);x.past=x.d<t;x.cut=due?[]:N.filter(z=>z.d>x.d);x.bad=due?x.past:x.past||x.cut.length>0}
    return out.sort((x,y)=>x.d.localeCompare(y.d)||x.w.localeCompare(y.w))}
  // purchase price: % of the final budget less contingency and financing costs, kept between floor and ceiling, plus a bonus
  //   at a set budget level, minus option fees paid when they apply against the price
  function priceOf(s0){const s=Object.assign({},s0,pmo(s0));let X=null;try{X=GroveBB.calc()}catch(x){}const bud=X?X.total:0,cont=X?(X.cont||0)+((X.cc||[]).reduce((a,z)=>a+z.amt,0)):0;const fc=num(s.fc)||0;const base=Math.max(0,bud-cont-fc);
    let p=base*(num(s.pp)||0)/100;const fl0=num(s.fl),ce=num(s.ce);if(fl0!=null)p=Math.max(p,fl0);if(ce!=null)p=Math.min(p,ce);const bon=num(s.bl)!=null&&bud>=num(s.bl)?(num(s.ba)||0):0;p+=bon;
    const opt=s.ap!==false&&seeMoney()?(num(mny(s.id).fee)||0)+(s.xa&&s.xp?(num(s.xf)||0):0):0;const price=Math.max(0,Math.round((p-opt)*100)/100);
    return {bud,cont,fc,base,bon,opt,price,set:num(s.pp)!=null||fl0!=null}}
  function model(o){o=o||rec();const ow=owner(o);const links=[];
    const L=(k,name,rows,cnt)=>{links.push({k,name,rows,cnt:cnt||''})};
    // 1 · sources
    if(o.st!=='Based on'||!o.src.length)L('src','Sources',[{w:'Original story',d:ow.n||'The owner',tag:'none'}],'Original');
    else{const fs=firstShoot(),lk=lockIso(),t=today();
      L('src','Sources',o.src.map(s=>{const f=fileRec('s'+s.id);let gap='',tag=f||s.signed?'ok':'miss';
        const E=endOf(s);if(E&&E<t){tag='over';gap=`The ${(s.paper||'option').toLowerCase()} ended ${md(E)}`}
        else if(!f&&!s.signed)gap=`${s.paper||'The paper'} for ${T(s.what)||'this source'} isn’t signed yet`;
        else if(E&&((fs&&E<fs)||(lk&&E<lk)))gap=`The ${(s.paper||'option').toLowerCase()} ends ${md(E)}, before ${fs&&E<fs?'the first shoot day':'picture lock'}`;
        return {w:T(s.what)||'Source',i:{who:T(s.holder),cov:[sppName(s.paper),s.kind]},d:[s.kind,s.holder,s.paper].filter(Boolean).join(' · '),tag,gap,home:'Owner & Sources',go:"GroveRights.go('Owner & Sources')",key:'s'+s.id}}).flatMap((row,i)=>{const s=o.src[i];const ts=s.kind==='A real person’s life'||s.ts;
        // rec 124: each real person depicted is a row of their own, with their release
        return [row].concat(ts?(s.ppl||[]).filter(p=>T(p.n)).map(p=>{const st=(+p.st||0)+1;return {w:'Person Depicted',i:{p:'Person Depicted',who:T(p.n),cov:[T(p.sc),T(s.what)]},d:[T(p.n),T(p.sc)].filter(Boolean).join(' · '),tag:relTag(st),gap:st<3?(st===2?'Sent · release not signed back':'Release not sent'):'',home:'Owner & Sources',go:"GroveRights.go('Owner & Sources')"}}):[])}),`${o.src.length} source${o.src.length===1?'':'s'}`)}
    // 2 · script
    {const W=writers(o);const rows=W.map(w=>{const own=w.auto||same(w.n,ow.n);const f=fileRec('w'+w.id);
        return {w:'Written by',i:{p:ptName(w.pt),who:T(w.n),cov:[T(w.dr)||draft()]},d:`${T(w.n)||'Writer'}${own?' · the owner':''}${T(w.dr)?' · '+T(w.dr):draft()?' · '+draft():''}`,tag:own?'none':f?'up':'miss',gap:own||f?'':`${ptName(w.pt)} from ${T(w.n)||'this writer'} isn’t uploaded`,home:own?'':'Owner & Sources',go:"GroveRights.go('Owner & Sources')",key:'w'+w.id}});
      o.stp.forEach(x=>{const f=fileRec('p'+x.id);rows.push({w:sppName(x.p)||'Step',i:{who:[T(x.f),T(x.t)||ow.n],cov:[T(x.rg)]},d:[T(x.f),T(x.t)||ow.n].filter(Boolean).join(' → '),tag:f||x.d?'ok':'miss',gap:f||x.d?'':`${sppName(x.p)||'The paper'}${T(x.f)?' from '+T(x.f):''} isn’t signed yet`,home:'Owner & Sources',go:"GroveRights.go('Owner & Sources')",key:'p'+x.id})});
      const ownOnly=W.every(w=>w.auto||same(w.n,ow.n));L('script','Script',rows,ownOnly&&W.length===1?'1 writer · the owner':`${W.length} writer${W.length===1?'':'s'}`)}
    // 3 · cast (releases, featured extras, background)
    const R=safe(()=>GroveClear.rows(),[])||[];const posted=d=>safe(()=>GroveClear.posted(d),false);
    {const C=R.filter(r=>['Cast','Featured Extras','Background'].includes(r.g)&&!r.nn);
      const rows=C.map(r=>{const st=Math.max(1,Math.min(3,+r.st||1));let tag=relTag(st),gap='';
        if(st<3&&r.g==='Background'&&(r.days||[]).length&&(r.days||[]).every(posted))tag='post';
        else if(st<3)gap=st===2?`Sent${r.on?' '+md(r.on):''} · not signed back`:'Release not sent';
        const who=r.g==='Background'?(r.n||'Background'):r.n;const fn=r.g==='Background'?'':safe(()=>GroveClear.formName(r),'');const tc=x=>String(x||'').toLowerCase().replace(/(^|[\s\-'(])([a-z])/g,(m,b,c)=>b+c.toUpperCase());
        const dl=(r.days||[]).length?`Day${r.days.length>1?'s':''} ${r.days.join(', ')}`:'';
        return {i:{p:r.g==='Background'?'Background':tc(r.as)||(r.g==='Cast'?'Cast':'Featured Extra'),who:r.g==='Background'&&!r.n?'':who,cov:[r.g==='Featured Extras'?'Featured Extra':'',r.g==='Cast'?'':dl,fn]},w:r.g==='Cast'?(tc(r.as)||'Cast'):r.g==='Featured Extras'?`Featured extra · ${tc(r.as)}`:`Background${(r.days||[]).length?' · Day '+(r.days||[]).join(', '):''}`,d:`${who}${fn?' · '+fn:''}`,tag,gap,home:r.id?relHome(r.id):'',go:r.id?`GroveClear.open('Releases',${JSON.stringify(r.id)})`:"GroveShell.tool('clear','Releases')"}});
      // the performer agreement is its own paper, listed only where one exists
      safe(()=>GroveClear.agrs(),[]).forEach(x=>{const r=C.find(y=>y.id===x.id);if(!r)return;const at=C.indexOf(r);const row={i:rows[at].i?{...rows[at].i,who:x.n,cov:[x.form]}:undefined,w:rows[at].w,d:`${x.n} · ${x.form}`,tag:relTag(x.st),gap:x.st<3?(x.st===2?'Sent · agreement not signed back':'Agreement not sent'):'',home:rows[at].home,go:rows[at].go};(row.at=at,rows.ag=rows.ag||[]).push(row)});
      if(rows.ag){const A=rows.ag;const all2=rows.flatMap((z,i)=>[z].concat(A.filter(q=>q.at===i)));rows.length=0;rows.push(...all2);delete rows.ag}
      if(rows.length){const K=safe(()=>GroveClear.relCount(['Cast','Featured Extras','Background']),null);L('cast','Cast',rows,K?`${K.signed} of ${K.n} signed${K.posted?` · ${K.posted} covered by a posted crowd notice`:''}`:'')}}
    // 4 · contributors: only the roles she ticked
    {const C=R.filter(r=>r.g==='Rights Papers'&&!r.nn);if(Object.keys(o.roles||{}).length){const rows=C.map(r=>{const st=Math.max(1,Math.min(3,+r.st||1));return {w:r.as||'Contributor',i:{who:r.n,cov:[safe(()=>GroveClear.formName(r),'')||'Rights Paper']},d:`${r.n} · ${safe(()=>GroveClear.formName(r),'')||'Rights paper'}`,tag:relTag(st),gap:st<3?(st===2?'Sent · not signed back':'Rights paper not sent'):'',home:relHome(r.id),go:`GroveClear.open('Releases',${JSON.stringify(r.id)})`}});
      L('contrib','Contributors',rows.length?rows:[{w:'Papers by role',d:Object.keys(o.roles).join(', ')+' · nobody in People yet',tag:'none'}],rows.length?`${rows.filter(x=>!x.gap).length} of ${rows.length} signed`:'')}}
    // 5 · music  ·  6 · on screen
    const I=safe(()=>GroveClear.items(),[])||[];const lims=[],nosc=[];// rec 122: cleared with no "Where it can show"
    {const M=I.filter(c=>c.kind==='Music'&&!c.nn);const rows=[];
      for(const c of M){const src=c.srcK;
        if(src==='Original score'||src==='Public domain'){rows.push({w:c.n||'Music',d:src+(c.by?' · '+c.by:''),tag:'none',home:'Music',go:`GroveClear.open('Music',${JSON.stringify(c.id)})`});continue}
        const one=(lab,st,holder,where,file)=>{let tag=CTAG[st-1],gap='';if(st<3)gap=`${st===2?'Planned':'To do'} · no signed ${lab?lab.toLowerCase()+' ':''}license yet`;else if(st===4&&c.cut)gap='Not cleared and still in the cut';if(st===3)(where?lims:nosc).push({w:where,n:c.n+(lab?' · '+lab:'')});
          return {w:(c.n||'Music')+(lab?' · '+lab:''),i:{p:c.n||'Music',who:holder,cov:[lab?lab+' License':'License',src==='Library'?'Library':'',st===3&&where?where:'']},d:[holder,src==='Library'?'Library':'',st===3&&where?where:''].filter(Boolean).join(' · ')||src||'License',tag,gap,home:'Clearances',go:`GroveClear.open('Clearances',${JSON.stringify(c.id)})`,file}};
        if(c.lic){rows.push(one('Sync',c.st1,c.holder,c.where,c.file));rows.push(one('Master',c.st2,(c.m2||{}).holder||c.side2||'',(c.m2||{}).where,c.mfile))}
        else rows.push(one('',c.st1,c.holder,c.where,c.file))}
      if(rows.length)L('music','Music',rows,`${M.length} piece${M.length===1?'':'s'}${rows.filter(x=>x.gap).length?' · '+rows.filter(x=>x.gap).length+' open':''}`)}
    {const C=I.filter(c=>c.kind!=='Music'&&!c.nn);const rows=C.map(c=>{const st=c.st1;let gap='';if(st<3)gap=`${st===2?'Planned':'To do'} · ${['License','Permission'].includes(c.plan)?'permission not in hand':'not done yet'}`;else if(st===4&&c.cut)gap='Not cleared and still in the cut';
        if(st===3&&['License','Permission'].includes(c.plan))(c.where?lims:nosc).push({w:c.where,n:c.n});
        return {w:c.n||'Item',i:{l:[c.kind],who:T(c.holder),cov:[c.plan,st===3&&c.where?c.where:'']},d:[c.kind,c.plan,st===3&&c.where?c.where:''].filter(Boolean).join(' · '),tag:CTAG[st-1],gap,home:'Clearances',go:`GroveClear.open('Clearances',${JSON.stringify(c.id)})`}});
      if(rows.length)L('screen','On screen',rows,`${C.length} item${C.length===1?'':'s'}${rows.filter(x=>x.gap).length?' · '+rows.filter(x=>x.gap).length+' open':''}`)}
    // 7 · locations
    {const C=R.filter(r=>r.g==='Locations'&&!r.nn);const rows=C.map(r=>{const st=Math.max(1,Math.min(3,+r.st||1));return {w:r.n,i:{who:T((safe(()=>LOCS[r.n],null)||{}).contact).split(' · '),cov:[(r.days||[]).length?`Day${r.days.length>1?'s':''} ${r.days.join(', ')}`:'']},d:'Location agreement',tag:relTag(st),gap:st<3?(st===2?'Sent · not signed back':'Agreement not sent'):'',home:'Locations',go:`GroveShell.tool('loc','Shooting Locations');GrovePeople.pickLoc(${JSON.stringify(r.n)})`}});
      if(rows.length)L('locs','Locations',rows,`${rows.filter(x=>!x.gap).length} of ${rows.length} signed`)}
    // 8 · marketing (only when someone is listed)
    if(o.mk.length)L('mk','Marketing',o.mk.map(m=>{const f=fileRec('m'+m.id);return {w:T(m.what)||'Marketing',i:{who:T(m.n)},d:T(m.n)||'Someone',tag:f?'up':'miss',gap:f?'':'No signed paper uploaded',home:'Owner & Sources',go:"GroveRights.go('Owner & Sources')",key:'m'+m.id}}),`${o.mk.length}`);
    links.forEach((l,i)=>{l.no=i+1;l.gaps=l.rows.filter(r=>r.gap).length});
    const open=links.reduce((s,l)=>s+l.gaps,0);
    lims.sort((x,y)=>WH.indexOf(x.w)-WH.indexOf(y.w));const lim=lims[0]&&lims[0].w!=='All media'?lims[0]:null;
    return {links,open,owner:ow,cleared:nosc.length?'':lim?lim.w:'All media',lim:nosc.length?null:lim,nosc}}
  // the scope in words: the narrowest place when every cleared item has one, otherwise how many have none
  const scopeOf=M=>M.cleared?M.cleared:`${M.nosc.length} With No Scope`;
  const clearedLine=M=>[M.open?`${M.open} open`:'',M.cleared?`${M.open?'cleared':'Cleared'} for ${M.cleared.toLowerCase()}`:`${M.nosc.length} with no scope`].filter(Boolean).join(' · ');

  // ---------- page
  let rid=null,why=new Set(),fold={};
  const btn=(l,on,o)=>`<button type="button" class="rt-btn${o&&o.or?' o':''}${o&&o.s?' s':''}" ${o&&o.dis?'disabled':''} ${o&&o.al?`aria-label="${e(o.al)}"`:''} onclick="${on}">${l}</button>`;
  const tagH=k=>{const t=TAG[k]||TAG.none;return `<span class="rt-sc ${t[1]}">${t[0]}</span>`};
  const top=(h1,right)=>`<div class="rt-top"><h1>${h1}</h1><div class="sp">${right||''}</div></div>`;
  const grp=(key,t,cnt,body,dflt,cls)=>{const op=key in fold?fold[key]:dflt;return `<details class="rt-g${cls?' '+cls:''}" ${op?'open':''} ontoggle="GroveRights.fold(${a(key)},this.open)"><summary><span class="car">›</span><b>${t}</b><span class="cnt">${e(cnt)}</span></summary>${body}</details>`};
  function chainHTML(){const o=rec();const M=model(o);
    const cf=`<div class="rt-cf">${M.open?`<button type="button" class="rt-op" data-key="rtOpen" onclick="GroveRights.whyAll()"><b>${M.open} Open</b></button>`:'<span class="rt-ok">Nothing Open</span>'}<span class="rt-cfl">Cleared for</span>${M.cleared?`<b>${e(GroveHouse.cap(M.cleared))}</b>${M.lim?`<span class="rt-lim">Narrowest: <b>${e(M.lim.n)}</b></span>`:''}`:`<span style="border:1.5px dashed #111;padding:3px 9px;font-weight:900" title="${e(M.nosc.map(x=>x.n).join(', '))}">${M.nosc.length} With No Scope</span>`}</div>`;
    let h=top('Chain of Title',btn('Print','GroveRights.go(\'Print\')')+btn('Chain binder','GroveRights.binder()',{or:1}))+cf+'<div class="rt-ch">';
    for(const l of M.links){const rows=l.rows.map((r,i)=>{const key=l.k+':'+i;const op=why.has(key)||why.has('*');
        return `<tr class="rt-r"><td class="rt-e${r.gap?' bad':''}" ${r.gap?`onclick="GroveRights.why(${a(key)})" title="What’s missing"`:''}></td><td class="rt-w"><b>${e(r.w)}</b></td><td>${e(r.d)}</td><td class="rt-tg">${tagH(r.tag)}</td><td class="rt-h">${r.home?`<button type="button" class="rt-a" onclick="${e(r.go)}">${e(r.home)}</button>`:''}</td></tr>`+
          (r.gap&&op?`<tr class="rt-why"><td colspan="5"><b>Missing link</b><span>${e(r.gap)}</span>${r.home?btn('Open in '+e(r.home),e(r.go),{s:1}):''}</td></tr>`:'')}).join('');
      const body=`<table class="rt-t"><colgroup><col style="width:8px"><col style="width:26%"><col><col style="width:140px"><col style="width:128px"></colgroup><tbody>${rows}</tbody></table>`;
      h+=`<div class="rt-lk"><span class="rt-n${l.gaps?' bad':''}">${l.no}</span>${grp('c:'+l.k,e(l.name),l.cnt,body,l.gaps>0)}</div>`}
    {const R=runsOut(o);if(R.length){const nb=R.filter(x=>x.bad).length;h+=`<div class="rt-lk"><span class="rt-n${nb?' bad':''}">${M.links.length+1}</span>${grp('c:ro','Runs Out',`${R.length} date${R.length===1?'':'s'}${nb?` · ${nb} too soon`:''}`,`<table class="rt-t"><colgroup><col style="width:8px"><col style="width:26%"><col><col style="width:170px"><col style="width:110px"></colgroup><tbody>${R.map(x=>`<tr class="rt-r"><td class="rt-e${x.bad?' bad':''}"></td><td class="rt-w"><b>${e(x.w)}</b></td><td>${e(x.k)}${x.cut.length?` <b style="color:#b00012">Before ${e(x.cut[0].n)}</b>${x.cut.length>1?` and ${x.cut.length-1} more`:''}`:''}</td><td${x.bad?' style="color:#b00012;font-weight:900"':''}>${e(md(x.d))}</td><td class="rt-h"><button type="button" class="rt-a" onclick="${e(x.go)}">${e(x.src)}</button></td></tr>`).join('')}</tbody></table>`,nb>0)}</div>`}}
    h+=`<div class="rt-lk end"><span class="rt-n own">✓</span><div class="rt-own"><span>Owner</span><b>${e(M.owner.n||'No owner yet')}</b>${M.owner.role?`<em>${e(M.owner.role)}</em>`:''}${canEdit()?`<button type="button" class="rt-a" onclick="GroveRights.go('Owner &amp; Sources')">Change</button>`:''}</div></div></div>`;
    return h}

  // Owner & Sources
  const inp=(al,v,on,o)=>`<input class="rt-in${o&&o.cls?' '+o.cls:''}" aria-label="${e(al)}" ${o&&o.type?`type="${o.type}"`:''} ${o&&o.ph?`placeholder="${e(o.ph)}"`:''} value="${e(v??'')}" ${canEdit()?'':'disabled'} onchange="${on}">`;
  const sel=(al,v,opts,on)=>`<select class="rt-in" aria-label="${e(al)}" ${canEdit()?'':'disabled'} onchange="${on}">${opts.map(x=>{const [k,l]=Array.isArray(x)?x:[x,x];return `<option value="${e(k)}" ${k===v?'selected':''}>${e(l)}</option>`}).join('')}</select>`;
  const fl=(l,c)=>`<label class="rt-f"><span>${l}</span>${c}</label>`;
  function upCell(key,label){const f=fileRec(key);const ed=canEdit();
    if(f)return `<span class="rt-file">${f.link&&!f.u?`<a class="rt-a" href="${e(f.link)}" target="_blank" rel="noopener">${e(f.n||'Signed · kept elsewhere')}${window.GROVE_AR||''}</a>`:`<button type="button" class="rt-a" onclick="GroveRights.view(${a(key)})">${e(f.n||label||'Paper')}</button>`}${ed?`<button type="button" class="rt-x" aria-label="Remove the paper" onclick="GroveRights.unfile(${a(key)},this)">✕</button>`:''}</span>`;
    return ed?btn('Upload signed',`GroveRights.upload(${a(key)})`,{s:1})+' '+btn('Link',`GroveRights.linkIt(${a(key)})`,{s:1}):'<span>None</span>'}
  function ownerHTML(){const o=rec(),ed=canEdit(),ow=owner(o);const w=o.own||{k:'auto'};const P=people().filter(p=>p.kind==='crew'&&nameOf(p));
    const cur=w.k==='p'?'p:'+w.pid:w.k==='n'?'n':w.k==='c'?'c':'auto';const d=director();
    const opts=[['auto',d?`${nameOf(d)} · Director`:'The Director (from People)'],...P.filter(p=>!d||p.id!==d.id).map(p=>['p:'+p.id,`${nameOf(p)}${titles(p)[0]?' · '+titles(p)[0]:''}`]),['n','Another person…'],['c','A company…']];
    let h=top('Owner &amp; Sources')+`<div class="rt-card"><div class="rt-ck"><span>Owner</span><b>${e(ow.n||'No owner yet')}</b><em>${e(ow.k==='auto'?'Director · from People':ow.role||'')}</em></div><div class="rt-ca">${sel('Owner',cur,opts,'GroveRights.setOwner(this.value)')}${w.k==='n'||w.k==='c'?inp(w.k==='c'?'Company':'Name',w.n||'','GroveRights.ownName(this.value)',{ph:w.k==='c'?'Company name':'Full name'}):''}</div></div>`;
    // story and screenplay: one card a step
    const ST=steps(o);
    const card=(x,i)=>{const on=k=>x.k==='src'?`GroveRights.sset('${x.id}','${k}',this.value)`:x.k==='wr'?`GroveRights.wset('${x.id}','${k}',this.value)`:`GroveRights.pset('${x.id}','${k}',this.value)`;const K=x.k==='stp'?{f:'f',t:'t',d:'d',p:'p'}:{f:x.k==='src'?'holder':'n',t:'to',d:'signed',p:x.k==='src'?'paper':'pt'};
      const pv=x.k==='src'?(o.src.find(z=>z.id===x.id)||{}).paper||'':x.k==='wr'?(o.wr.find(z=>z.id===x.id)||{}).pt||'cert':(o.stp.find(z=>z.id===x.id)||{}).p||'';
      return `<div class="rt-stp" data-step="${x.key}"><div class="rt-sg3">${fl('From',x.k==='wr'?`<span class="rt-ro">${e(x.f)}</span>`:inp(x.k==='src'?'Rights holder':'From',x.f,on(K.f)))}${fl('To',inp('To',x.t,on(K.t),{cls:x.to?'':'wo'}))}${fl('Signed',inp('Signed',x.d,on(K.d),{type:'date'}))}</div>
        <div class="rt-sg3">${fl('Signed Paper',sel(x.k==='wr'?'Paper type':'Paper',pv,x.k==='wr'?PT.map(([k,l])=>[k,GroveHouse.cap(l)]):SPP,on(K.p)))}${fl('Rights',inp('Rights',x.r,on('rg')))}<div class="rt-f"><span>Paper ${i+1}</span><span>${upCell(x.key,'Paper')}${ed&&x.k==='stp'?`<button type="button" class="rt-btn s rt-rs" aria-label="Remove step" onclick="GroveRights.pdel('${x.id}',this)">Remove Step</button>`:''}</span></div></div></div>`};
    h+=grp('o:stp','Story And Screenplay',ST.length?`${ST.filter(x=>x.d||fileRec(x.key)).length} of ${ST.length} signed`:'',ST.map(card).join('')+(ed?`<div class="rt-add">${btn('+ Step','GroveRights.padd()',{s:1})}</div>`:''),ST.length>0);
    const CW=crewWork(o);
    if(CW.length)h+=grp('o:cw','Other Creative Work',`${CW.filter(x=>x.ok).length} of ${CW.length} signed`,`<table class="rt-t rt-ed"><colgroup><col style="width:26%"><col style="width:22%"><col style="width:150px"><col><col style="width:128px"></colgroup><thead><tr><th>From</th><th>Signed Paper</th><th>Signed</th><th>Rights</th><th></th></tr></thead><tbody>${CW.map(x=>`<tr class="rt-r"><td><b>${e(x.f)}</b>${x.role?', '+e(x.role):''}</td><td>${e(x.p)}</td><td>${x.ok?e(md(x.d)||'Signed'):tagH(x.st===2?'sent':'ns')}</td><td>${inp('Rights from '+x.f,x.r,`GroveRights.cwset(${a(x.id)},this.value)`)}</td><td class="rt-h"><button type="button" class="rt-a" onclick="${e(`GroveClear.open('Releases',${JSON.stringify(x.id)})`)}">${relHome(x.id)}</button></td></tr>`).join('')}</tbody></table>`,false);
    // sources
    const sb=o.st==='Based on'?`<table class="rt-t rt-ed"><colgroup><col style="width:8px"><col><col style="width:28%"><col style="width:140px"><col style="width:36px"></colgroup><thead><tr><th></th><th>What It’s Based On</th><th>Kind</th><th>Ends</th><th></th></tr></thead><tbody>${o.src.map(s=>{const M=model(o);const r=(M.links.find(l=>l.k==='src')||{rows:[]}).rows.find(x=>x.key==='s'+s.id)||{};
        return `<tr class="rt-r"><td class="rt-e${r.gap?' bad':''}"></td><td>${inp('Source',s.what,`GroveRights.sset('${s.id}','what',this.value)`,{ph:'Title or person'})}</td><td>${sel('Kind',s.kind||'',['','A book or story','An article','A real person’s life','An earlier script','Other'],`GroveRights.sset('${s.id}','kind',this.value)`)}</td><td>${inp('Ends',s.exp,`GroveRights.sset('${s.id}','exp',this.value)`,{type:'date'})}</td><td>${ed?`<button type="button" class="rt-x" aria-label="Remove source" onclick="GroveRights.sdel('${s.id}',this)">✕</button>`:''}</td></tr>
          <tr class="rt-sub"><td></td><td colspan="4"><div class="rt-subw">${fl('Limits',inp('Limits',s.lim,`GroveRights.sset('${s.id}','lim',this.value)`,{ph:'e.g. one short film, festivals only'}))}${fl('Credit wording',inp('Credit wording',s.cr,`GroveRights.sset('${s.id}','cr',this.value)`,{ph:'Based on the story by…'}))}${seeMoney()?fl('Option payment',`<input class="rt-in" aria-label="Option payment" value="${num(mny(s.id).fee)==null?'':money(num(mny(s.id).fee))}" ${editMoney()?'':'disabled'} onchange="GroveRights.fee('${s.id}',this.value,'1200')">`):''}</div>${optHTML(s)}</td></tr>`}).join('')}${ed?`<tr><td></td><td colspan="4">${btn('+ Source','GroveRights.sadd()',{s:1})}</td></tr>`:''}</tbody></table>`:'';
    h+=grp('o:src','Sources',o.st==='Based on'?`Based on · ${o.src.length}`:'Original',`<div class="rt-pad">${fl('Based on',sel('Based on',o.st,[['Original','Original (no source)'],['Based on','Based on something']],'GroveRights.setSt(this.value)'))}</div>${sb}`,o.st==='Based on');
    // script
    const W=writers(o);const M=model(o);const sr=(M.links.find(l=>l.k==='script')||{rows:[]}).rows;
    h+=grp('o:wr','Script',`${W.length} writer${W.length===1?'':'s'}${sr.filter(r=>r.gap).length?' · '+sr.filter(r=>r.gap).length+' need'+(sr.filter(r=>r.gap).length===1?'s':'')+' a paper':''}`,
      `<table class="rt-t rt-ed"><colgroup><col style="width:8px"><col style="width:34%"><col><col style="width:160px"><col style="width:36px"></colgroup><thead><tr><th></th><th>Writer</th><th>Drafts</th><th>Paper</th><th></th></tr></thead><tbody>${W.map((w,i)=>{const own=w.auto||same(w.n,owner(o).n);const r=sr[i]||{};
        return `<tr class="rt-r"><td class="rt-e${r.gap?' bad':''}"></td><td>${w.auto?`<b>${e(w.n||'The owner')}</b>`:inp('Writer',w.n,`GroveRights.wset('${w.id}','n',this.value)`,{cls:'b'})}</td><td>${w.auto?`<span>${e(draft()||'Every draft')}</span>`:inp('Drafts',w.dr,`GroveRights.wset('${w.id}','dr',this.value)`,{ph:draft()||'Which drafts'})}</td><td>${own?tagH('none'):tagH(fileRec('w'+w.id)?'up':'miss')}</td><td>${ed&&!w.auto?`<button type="button" class="rt-x" aria-label="Remove writer" onclick="GroveRights.wdel('${w.id}',this)">✕</button>`:''}</td></tr>`}).join('')}
      ${ed?`<tr><td></td><td colspan="4"><input class="rt-in add" aria-label="Add a writer" placeholder="+ Writer" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveRights.wadd(this.value)"></td></tr>`:''}</tbody></table>`,sr.some(r=>r.gap));
    // papers by role
    const RL=roleList();const nR=Object.keys(o.roles||{}).length;
    h+=grp('o:roles','Papers by role',nR?Object.keys(o.roles).join(', '):'none',`<div class="rt-roles">${RL.map(r=>`<label class="rt-cb"><input type="checkbox" ${o.roles[r]?'checked':''} ${ed?'':'disabled'} onchange="GroveRights.role(${a(r)},this.checked)"> ${e(r)}</label>`).join('')}</div>${nR?`<div class="rt-pad"><button type="button" class="rt-a" onclick="GroveClear.open('Releases','')">Their papers are in Releases</button></div>`:''}`,false);
    // marketing
    h+=grp('o:mk','Marketing',o.mk.length?String(o.mk.length):'none',`<table class="rt-t rt-ed"><colgroup><col style="width:8px"><col style="width:30%"><col><col style="width:200px"><col style="width:36px"></colgroup><tbody>${o.mk.map(m=>{const f=fileRec('m'+m.id);return `<tr class="rt-r"><td class="rt-e${f?'':' bad'}"></td><td>${inp('Name',m.n,`GroveRights.mset('${m.id}','n',this.value)`,{cls:'b',ph:'Name'})}</td><td>${inp('Makes',m.what,`GroveRights.mset('${m.id}','what',this.value)`,{ph:'Poster, trailer, website…'})}</td><td>${upCell('m'+m.id)}</td><td>${ed?`<button type="button" class="rt-x" aria-label="Remove" onclick="GroveRights.mdel('${m.id}',this)">✕</button>`:''}</td></tr>`}).join('')}
      ${ed?`<tr><td></td><td colspan="4"><input class="rt-in add" aria-label="Add a marketing person" placeholder="+ Person (poster, trailer, website…)" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveRights.madd(this.value)"></td></tr>`:''}</tbody></table>`,o.mk.length>0);
    // title search
    const ts=o.ts||{};
    h+=grp('o:ts','Title search',ts.res||'',`<div class="rt-g4">${fl('Searched by',inp('Searched by',ts.by,"GroveRights.tset('by',this.value)"))}${fl('Date',inp('Title search date',ts.date,"GroveRights.tset('date',this.value)",{type:'date'}))}${fl('Result',sel('Result',ts.res||'',['','Clear','Similar titles found'],"GroveRights.tset('res',this.value)"))}${fl('Report',upCell('ts','Report'))}</div>`,!!(ts.res||ts.by));
    // first screening (for the © line in Credits)
    h+=grp('o:fy','First public screening',o.fy?md(o.fy):'',`<div class="rt-g4">${fl('Date',inp('First public screening',o.fy,'GroveRights.setFy(this.value)',{type:'date'}))}</div>`,!!o.fy);
    return h}

  // Registrations
  function regHTML(){const o=rec(),ed=canEdit(),mon=seeMoney(),em=editMoney();
    const rows=o.reg.map(r=>`<tr class="rt-r"><td>${sel('Kind',r.k,[['reg','Registration'],['rec','Recorded document']],`GroveRights.rset('${r.id}','k',this.value)`)}</td><td>${sel('Where',r.org||'',['','Copyright Office','WGA East','WGA West','Other'],`GroveRights.rset('${r.id}','org',this.value)`)}</td><td>${inp('What',r.what,`GroveRights.rset('${r.id}','what',this.value)`,{ph:r.k==='rec'?'Document, parties':'Title · kind of work'})}</td><td>${inp('Number',r.no,`GroveRights.rset('${r.id}','no',this.value)`)}</td><td>${inp(r.k==='rec'?'Recorded on':'Date',r.date,`GroveRights.rset('${r.id}','date',this.value)`,{type:'date'})}</td><td>${inp('Expires',r.exp,`GroveRights.rset('${r.id}','exp',this.value)`,{type:'date'})}</td>${mon?`<td><input class="rt-in" aria-label="Fee" value="${num(mny(r.id).fee)==null?'':money(num(mny(r.id).fee))}" ${em?'':'disabled'} onchange="GroveRights.fee('${r.id}',this.value)"></td>`:''}<td>${upCell('r'+r.id,'Certificate')}</td><td>${ed?`<button type="button" class="rt-x" aria-label="Remove" onclick="GroveRights.rdel('${r.id}',this)">✕</button>`:''}</td></tr>`).join('');
    const add=ed?`<div class="rt-add">${btn('+ Registration',"GroveRights.radd('reg')",{s:1})}${btn('+ Recorded document',"GroveRights.radd('rec')",{s:1})}</div>`:'';
    const body=o.reg.length?`<div class="rt-ox"><table class="rt-t rt-ed" style="min-width:${mon?980:880}px"><colgroup><col style="width:140px"><col style="width:130px"><col><col style="width:120px"><col style="width:130px"><col style="width:130px">${mon?'<col style="width:100px">':''}<col style="width:150px"><col style="width:36px"></colgroup><thead><tr><th>Kind</th><th>Where</th><th>What</th><th>Number</th><th>Date</th><th>Expires</th>${mon?'<th>Fee</th>':''}<th>Certificate</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>${add}`:`<div class="rt-empty">No registrations.</div>${add}`;
    return top('Registrations')+grp('g:reg','Registrations',String(o.reg.length),body,true)}

  // Print: who to call, what's still missing, then the prints
  const contactP=o=>{const P=people().filter(p=>p.kind==='crew'&&nameOf(p));return P.find(p=>p.id===o.ct)||P.find(p=>titles(p).some(t=>/^producer$/i.test(t)))||null};
  const cinfo=p=>p?safe(()=>GP().contact(p.id),{})||{}:{};
  const seeC=()=>safe(()=>H().sensCan('contact','v'),false);
  const stepNm=x=>`${x.p||'Paper'}${x.f?' From '+x.f:''}`;
  // everything between this film and "Ready For External View", each with the place it's fixed
  function missing(o){o=o||rec();const M=model(o),out=[];const add=(t,go)=>out.push({t,go});const OS="GroveRights.go('Owner & Sources')";
    if(!M.owner.n)add('No Legal Owner Yet',OS);const c=contactP(o);if(!c)add('No Contact Yet',"GroveShell.tool('people','Roster')");else if(seeC()){const i=cinfo(c);if(!T(i.cell)||!T(i.email))add(`${nameOf(c)}: No ${!T(i.cell)?'Phone':'Email'}${!T(i.cell)&&!T(i.email)?' Or Email':''}`,`GroveShell.tool('people','Roster');GrovePeople.at(${JSON.stringify(c.id)})`)}
    for(const l of M.links){const G=l.rows.filter(x=>x.gap);if(G.length>3)add(`${GroveHouse.cap(l.name)}: ${G.length} Items Open`,"GroveRights.go('Chain')");else G.forEach(x=>add(`${x.w}: ${x.gap}`,x.go||OS))}
    const ST=steps(o);ST.forEach(x=>{const f=fileRec(x.key);if(f&&!x.d)add(`${stepNm(x)}: No Signed Date`,OS);if(!f&&x.d)add(`${stepNm(x)}: Signed Paper Not Uploaded`,OS)});
    if(ST.length&&M.owner.n&&!same(ST.at(-1).t,M.owner.n))add(`The Last Step Goes To ${ST.at(-1).t}, Not ${M.owner.n}`,OS);
    crewWork(o).filter(x=>x.ok&&!cwFile(x.id)).forEach(x=>add(`${stepNm(x)}: Signed Copy Not Uploaded`,`GroveClear.open('Releases',${JSON.stringify(x.id)})`));
    if(!o.reg.some(r=>T(r.no)&&r.k!=='rec'))add('No Registration With A Number Yet',"GroveRights.go('Registrations')");
    o.reg.filter(r=>T(r.no)&&!fileRec('r'+r.id)).forEach(r=>add(`${T(r.org)||'Registration'} ${T(r.no)}: Certificate Not Uploaded`,"GroveRights.go('Registrations')"));return out}
  function printHTML(){const o=rec(),ed=canEdit();const row=(n,d,b)=>`<div class="rt-pi"><div><b>${n}</b>${d?`<div class="rt-d">${d}</div>`:''}</div><div class="rt-pb">${b}</div></div>`;
    const X=missing(o),c=contactP(o);const P=people().filter(p=>p.kind==='crew'&&nameOf(p));
    return top('Print',GroveHouse.toggles([X.length?'rDraft':'rConf','rPap','markH']))+`<div class="rt-card"><div class="rt-ck"><span>Contact</span></div><div class="rt-ca">${sel('Contact',c?c.id:'',(c?[]:[['','']]).concat(P.map(p=>[p.id,[nameOf(p),titles(p)[0]].filter(Boolean).join(', ')])),'GroveRights.setCt(this.value)')}</div></div>
      ${grp('p:rdy','Ready For External View',X.length?`Not Yet · ${X.length}`:'Yes',X.length?`<ul class="rt-miss">${X.map(x=>`<li><button type="button" class="rt-a" onclick="${e(x.go)}">${e(x.t)}</button></li>`).join('')}</ul>`:'<div class="rt-empty">Nothing Missing</div>',true)}
      <div class="rt-card col">${row('Chain Of Title',X.length?'Draft':'Ready For External View',btn('PDF',"GroveRights.print('sum')"))}${row('Document Index','',btn('PDF',"GroveRights.print('idx')"))}${row('Chain Binder','The index and every signed paper',btn('ZIP','GroveRights.binder()',{or:1}))}</div>`}

  // ---------- documents
  const GN={src:'Sources',script:'Script',cast:'Cast Releases',contrib:'Contributors',music:'Music Licenses',screen:'On-Screen Clearances',locs:'Location Agreements',mk:'Marketing'};
  function index(o){o=o||rec();const M=model(o);const out=[];const h=H();
    for(const l of M.links)for(const r of l.rows){if(r.tag==='none')continue;out.push({link:l.name,g:GN[l.k]||l.name,i:Object.assign({p:r.w,who:'',cov:[]},r.i||{}),w:r.w,d:r.d,st:(TAG[r.tag]||TAG.none)[0],home:r.home||'',gap:!!r.gap})}
    if(o.ts&&(o.ts.res||fileRec('ts')))out.push({link:'Title',g:'Title Search',i:{p:'Title Search',who:T(o.ts.by),cov:[o.ts.date?GroveHouse.dy(o.ts.date):'']},w:'Title search',d:[o.ts.by,o.ts.date?md(o.ts.date):''].filter(Boolean).join(' · '),st:o.ts.res||'',home:'Owner & Sources',gap:false});
    for(const r of o.reg)out.push({link:'Registrations',g:'Registrations',i:{p:r.k==='rec'?'Recorded Document':'Registration',who:r.org==='Copyright Office'?'U.S. Copyright Office':T(r.org),cov:[r.what,r.no]},w:r.k==='rec'?'Recorded document':'Registration',d:[r.org,r.what,r.no].filter(Boolean).join(' · '),st:r.date?md(r.date):'',home:'Registrations',gap:false});
    return {M,rows:out}}
  // the Document Index as printed: papers by kind, who each is with, what it covers, how it stands
  const ixRow=r=>{const U=GroveHouse;return {p:U.ttl(U.blank(r.i.p)),l:(r.i.l||[]).filter(Boolean),who:(Array.isArray(r.i.who)?r.i.who:[r.i.who]).map(x=>U.blank(x).replace(/ · /g,', ')).filter(Boolean),cov:(r.i.cov||[]).map(x=>U.blank(x)).filter(Boolean),st:U.ttl(r.st),k:r.gap&&U.stage(U.ttl(r.st))==='s3'?'s0':'',home:r.home}};
  function ixGroups(I){const G=new Map();I.rows.forEach(r=>{if(!G.has(r.g))G.set(r.g,[]);G.get(r.g).push(ixRow(r))});return [...G]}
  const ixOpen=I=>{const n=I.rows.filter(r=>r.gap).length;return n?`${n} Not Signed or Cleared`:''};
  
  // the signed copy kept in Releases or Clearances
  const clFile=(id,pre)=>{const r=H()&&H().get((pre||'clx')+'~'+String(id).slice(4));return r&&r.d&&(r.d.u||r.d.link)?r.d:null};
  const cwFile=id=>clFile(id);
  const recU=f=>f?{u:f.u||'',link:f.link||''}:null;
  // an uploaded paper as page pictures, made once and kept for this visit
  const IMG=new Map();
  async function prep(){if(!GroveHouse.on('rPap'))return;for(const x of facts().files){const u=x.file.u;if(!u||IMG.has(u))continue;if(!/^data:application\/pdf/.test(u)){IMG.set(u,[u]);continue}
      try{const b=GroveForms.fromB64(u);const L=[];let n=1;for(let i=0;i<n&&i<60;i++){const p=await GroveForms.render(b,i,2);n=p.n;L.push(p.c.toDataURL('image/jpeg',.86))}IMG.set(u,L)}catch(x2){console.warn('paper',x2);IMG.set(u,[])}}}
  // the Chain Of Title: a Draft prints only what's signed
  function facts(){const o=rec(),M=model(o),dr=missing(o).length>0,H1=GroveHouse,ow=M.owner.n;let no=0;const files=[];
    const N=(x,f)=>{f=recU(f);if(f){no++;files.push({no,p:x.p,file:f});x.no=no}return x};
    const who=(n,r)=>[n,r].filter(Boolean).join(', ');
    const st=steps(o).filter(x=>!dr||x.d||fileRec(x.key)).map(x=>N({d:H1.dy(x.d),f:who(x.f,x.role),t:x.t,p:x.p,r:x.r},fileRec(x.key)));
    const cw=crewWork(o).filter(x=>x.ok).sort((p,q)=>(p.d||'~').localeCompare(q.d||'~')).map(x=>N({d:H1.dy(x.d),f:who(x.f,x.role),t:x.t,p:x.p,r:x.r},cwFile(x.id)));
    const rg=o.reg.filter(x=>T(x.no)||(!dr&&x.date)).map(x=>N({d:H1.dy(x.date),f:x.org==='Copyright Office'?'U.S. Copyright Office':T(x.org),t:T(x.what),p:x.k==='rec'?'Recorded Document':'Registration',r:T(x.no)},fileRec('r'+x.id)));
    const lim=[];if(!dr){const until=x=>{const u=safe(()=>GroveClear.until(x),null)||{};return u.none?'No End':u.d?H1.dy(u.d):T(x.until)};
      if(o.st==='Based on')o.src.filter(x=>T(x.lim)).forEach(x=>lim.push({d:H1.dy(endOf(x)),f:T(x.what)||'Source',t:T(x.lim),p:sppName(x.paper),r:''}));
      (safe(()=>GroveClear.items(),[])||[]).filter(c=>!c.nn).forEach(c=>{const one=(ok,wh,un,p,f)=>{if(ok&&((wh&&wh!=='All media')||T(un)))lim.push(N({d:un,f:T(c.n),t:wh?H1.cap(wh):'',p,r:''},f))};
        one(c.st1===3,c.where,until(c),c.kind==='Music'?(c.lic?'Sync License':'License'):c.plan||'Permission',clFile(c.id));if(c.lic)one(c.st2===3,(c.m2||{}).where,until(c.m2||{}),'Master License',clFile(c.id,'clm'))})}
    const p=contactP(o),ci=cinfo(p);const W=writers(o).map(w=>T(w.n)).filter(Boolean).join(' And ');
    const based=o.st==='Based on'&&o.src.length?o.src.map(x=>[T(x.what),x.kind&&x.kind!=='Other'?x.kind.replace(/^./,z=>z.toLowerCase()):''].filter(Boolean).join(', ')).join(' · '):`Original screenplay${W?' by '+W:''}`;
    const rt=safe(()=>+H().get('fsp').d.film.rt,0);const film=[H1.cap(safe(()=>GroveDetails.get('genre'),'')||''),rt?Math.max(1,Math.round(rt/60))+' min':'',o.fy?o.fy.slice(0,4):''].filter(Boolean).join(', ');
    return {dr,files,d:{draft:dr,mark:dr?(H1.on('rDraft')?'Draft':''):(H1.on('rConf')?'Confidential':''),
      facts:[['Legal Owner',e(ow),1],['Contact',p?`<b>${e(nameOf(p))}</b>${titles(p)[0]?', '+e(titles(p)[0]):''}`:''],['Based On',e(based)],['Phone',e(ci.cell||'')],['Film',e(film)],['Email',e(ci.email||'')]],
      steps:st,crew:cw,reg:rg,lim,clear:dr?'':'Every performer, location, piece of music and third-party work in the film is cleared by a signed release, agreement or license. Copies are available on request.'}}}
  function summaryHTML(){const F=facts();F.d.pages=GroveHouse.on('rPap')?F.files.flatMap(x=>{const L=x.file.u?IMG.get(x.file.u):null;return L&&L.length?L.map(img=>({no:x.no,img})):[{no:x.no,p:x.p||'Signed Paper',link:x.file.u?'':'The signed copy is kept separately'}]}):[];return GroveHouse.chain(F.d)}
  function indexHTML(){const I=index();
    return GroveHouse.plain({title:'Document Index',right:GroveHouse.cnt(I.rows.length,'Paper')+ixOpen(I),none:'No Papers Yet',secs:[{cols:[['Paper','minmax(0,1.35fr)'],['With','minmax(0,1fr)'],['What It Covers','minmax(0,1.1fr)'],['Status','96px'],['Kept In','112px']],
      g:ixGroups(I).map(([g,L])=>[g,L.map(r=>[{b:r.p,l:r.l},r.who,r.cov,{st:r.st,k:r.k},r.home])])}]})}
  function src(kind){return ()=>{const h=kind==='sum'?summaryHTML():kind==='idx'?indexHTML():summaryHTML()+indexHTML();const lbl=kind==='sum'?'Chain Of Title':kind==='idx'?'Chain Of Title Index':'Chain Of Title';return {h,sel:[['rts',lbl]],opt:{bw:!!wmCfgB().bw,prep:''},file:fname(lbl)}}}

  // ---------- the binder: the index as a PDF plus every linked paper, as its own files
  function papers(o){o=o||rec();const out=[];const h=H();if(!h)return out;
    const own=(key,grp,n)=>{const f=fileRec(key);if(f&&f.u)out.push({grp,n,file:f.n||'',u:f.u})};
    o.src.forEach(s=>own('s'+s.id,'1 Sources',T(s.what)||'Source'));
    writers(o).forEach(w=>own('w'+w.id,'2 Script',T(w.n)||'Writer'));
    o.stp.forEach(x=>own('p'+x.id,'2 Script',[sppName(x.p),T(x.f)].filter(Boolean).join(' · ')||'Step'));
    const F=safe(()=>GroveClear.files(),[])||[];
    const by=g=>F.filter(f=>f.grp===g);
    by('rel').forEach(f=>out.push(Object.assign({},f,{grp:'3 Cast releases'})));
    by('rp').forEach(f=>out.push(Object.assign({},f,{grp:'4 Contributors'})));
    by('mus').forEach(f=>out.push(Object.assign({},f,{grp:'5 Music licenses'})));
    by('clc').forEach(f=>out.push(Object.assign({},f,{grp:'6 On screen'})));
    by('la').forEach(f=>out.push(Object.assign({},f,{grp:'7 Location agreements'})));
    o.mk.forEach(m=>own('m'+m.id,'8 Marketing',T(m.n)||'Marketing'));
    own('ts','9 Title search','Title search');
    o.reg.forEach(r=>own('r'+r.id,'9 Registrations',[r.org,r.no].filter(Boolean).join(' ')||'Registration'));
    return out}
  async function indexPdf(){const L=await GroveForms.lib();const D=await L.PDFDocument.create();let F=null;try{F=GroveForms.fonts?await GroveForms.fonts(D):null}catch(x){F=null}
    const sf=F?(t=>String(t==null?'':t)):GroveForms.safe;const font=F?F.font:await D.embedFont(L.StandardFonts.Helvetica),bold=F?F.bold:await D.embedFont(L.StandardFonts.HelveticaBold),serif=F?F.serif:await D.embedFont(L.StandardFonts.TimesRomanBold),ital=F?F.ital:await D.embedFont(L.StandardFonts.TimesRomanItalic);
    const W=612,Hh=792,M=36,K=L.rgb(0.067,0.067,0.067),LN=L.rgb(0.81,0.77,0.71),CR=L.rgb(0.969,0.945,0.894),SC={s0:L.rgb(.69,0,.07),s1:L.rgb(.27,.27,.27),s2:L.rgb(.56,.415,0),s3:L.rgb(.12,.42,.165),sa:L.rgb(.741,.318,.012),sx:L.rgb(.45,.45,.45)};
    const I=index(),P=papers();let pg,y;
    const fit=(t,f,s,w)=>{t=sf(t);if(f.widthOfTextAtSize(t,s)<=w)return t;while(t.length&&f.widthOfTextAtSize(t+'…',s)>w)t=t.slice(0,-1);return t+'…'};
    const wrapT=(t,f,s,w)=>{const out=[];let l='';for(const z of sf(t).split(/\s+/)){const n=l?l+' '+z:z;if(l&&f.widthOfTextAtSize(n,s)>w){out.push(l);l=z}else l=n}if(l)out.push(fit(l,f,s,w));return out};
    const right=(t,f,s,yy)=>{t=sf(t);pg.drawText(t,{x:W-M-f.widthOfTextAtSize(t,s),y:yy,size:s,font:f,color:K})};
    const page=()=>{const first=!pg;pg=D.addPage([W,Hh]);y=Hh-M;if(first){pg.drawText(sf('Document Index'),{x:M,y:y-26,size:33,font:serif,color:K});pg.drawText(fit(title(),ital,15,300),{x:M,y:y-46,size:15,font:ital,color:K});
        right(`${I.rows.length} Paper${I.rows.length===1?'':'s'}`,serif,18,y-32);if(ixOpen(I))right(ixOpen(I),bold,9.75,y-46);y-=55;pg.drawLine({start:{x:M,y},end:{x:W-M,y},thickness:1.5,color:K});y-=11}
      else{pg.drawText('Document Index',{x:M,y:y-9,size:8.6,font:bold,color:K});right(title(),bold,8.6,y-9);y-=14;pg.drawLine({start:{x:M,y},end:{x:W-M,y},thickness:1.1,color:K});y-=9}};page();
    const C=[[M+7,146,'Paper'],[M+162,110,'With'],[M+281,118,'What It Covers'],[M+408,66,'Status'],[M+479,61,'Kept In']];
    const head=()=>{C.forEach(([x,,t])=>pg.drawText(t,{x,y:y-9,size:9,font:bold,color:K}));y-=14;pg.drawLine({start:{x:M,y},end:{x:W-M,y},thickness:1.5,color:K})};
    const grp=g=>{pg.drawRectangle({x:M,y:y-20,width:W-2*M,height:20,color:CR});pg.drawText(sf(g),{x:M+7,y:y-14.5,size:14,font:serif,color:K});y-=20;pg.drawLine({start:{x:M,y},end:{x:W-M,y},thickness:.75,color:LN})};
    const G=ixGroups(I);if(G.length)head();else pg.drawText('No Papers Yet',{x:M,y:y-14,size:14,font:serif,color:K});
    for(const [g,R] of G){let first=1;for(const r of R){const v=[wrapT(r.p,bold,10.2,146).concat(r.l.map(z=>['s',z])),r.who.flatMap(z=>wrapT(z,font,9.75,110)),r.cov.flatMap(z=>wrapT(z,font,9.75,118)),wrapT(r.st,bold,9.75,54),wrapT(r.home,font,9.75,61)];
        const h=Math.max(1,...v.map(z=>z.length))*13+8;if(y-h-(first?20:0)<M+30){page();head();grp(first?g:g+' · Continued')}else if(first)grp(g);first=0;
        v.forEach((A,i)=>A.forEach((t,n)=>{const sm=Array.isArray(t);pg.drawText(sf(sm?t[1]:t),{x:C[i][0]+(i===3?12:0),y:y-14-n*13,size:sm?9:i===0?10.2:9.75,font:sm?font:i===0||i===3?bold:font,color:i===3?SC[r.k||GroveHouse.stage(r.st)]:K})}));
        if(r.st){const k=r.k||GroveHouse.stage(r.st),c=SC[k];pg.drawRectangle({x:C[3][0],y:y-14.5,width:8,height:8,borderColor:c,borderWidth:1.1,color:k==='s3'?c:k==='s2'?L.rgb(1,.886,.478):L.rgb(1,1,1)});if(k==='sa')pg.drawRectangle({x:C[3][0]+2,y:y-12.5,width:4,height:4,color:c});if(k==='sx')pg.drawLine({start:{x:C[3][0],y:y-14.5},end:{x:C[3][0]+8,y:y-6.5},thickness:1,color:c})}
        y-=h;pg.drawLine({start:{x:M,y},end:{x:W-M,y},thickness:.75,color:LN})}}
    if(P.length){y-=24;if(y<M+80)page();pg.drawText(sf('Signed Papers in This Binder'),{x:M,y:y-14,size:18,font:serif,color:K});y-=26;
      for(const f of P){if(y<M+34)page();pg.drawText(fit(`${f.n}${f.file?', '+f.file:''}`,font,9.75,W-2*M-150),{x:M+150,y:y-11,size:9.75,font,color:K});pg.drawText(fit(GroveHouse.ttl(f.grp.replace(/^\d+ /,'')),bold,9.75,140),{x:M,y:y-11,size:9.75,font:bold,color:K});y-=16}}
    const mark=GroveHouse.on('markH'),dn=new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
    D.getPages().forEach((p,i,A)=>{const s=7.9,r=sf(`${dn}     Page ${i+1} of ${A.length}`);let x=M;if(mark){const t=sf('Clementine Films • The Grove'),w=bold.widthOfTextAtSize(t,s);p.drawRectangle({x:M,y:26,width:w+13,height:15,color:SC.sa});p.drawText(t,{x:M+6.5,y:31,size:s,font:bold,color:L.rgb(1,1,1)});x=M+w+28}
      p.drawText(fit(title()+' · Document Index',bold,s,260),{x,y:31,size:s,font:bold,color:K});p.drawText(r,{x:W-M-bold.widthOfTextAtSize(r,s),y:31,size:s,font:bold,color:K})});
    D.setTitle(sf(title()+' · Chain of Title Index'));return D.save()}
  const clean=s=>String(s||'').replace(/[\\/:*?"<>|#&']/g,' ').replace(/\s+/g,' ').trim().slice(0,90);
  const b64=u=>GroveForms.fromB64(u);
  // files for a ZIP: [{name, data}] under a folder (the Wrap Book puts them in its own numbered folder)
  async function binderFiles(dir){const out=[];const seen=new Set();const pre=dir?dir+'/':'';
    try{out.push({name:pre+'00 Document Index.pdf',data:await indexPdf()})}catch(x){console.warn('index pdf',x)}
    for(const f of papers()){const ext=/^data:application\/pdf/.test(f.u)?'.pdf':/^data:image\/png/.test(f.u)?'.png':'.jpg';let base=clean(f.file?f.file.replace(/\.[a-z0-9]+$/i,''):'')||clean(f.n)||'Paper';let nm=`${pre}${f.grp}/${base}${ext}`;let i=2;while(seen.has(nm))nm=`${pre}${f.grp}/${base} ${i++}${ext}`;seen.add(nm);out.push({name:nm,data:b64(f.u)})}
    return out}
  let binding=false;
  async function binder(){if(binding)return;binding=true;try{toast('Making the binder…');const F=await binderFiles('');const blob=GroveWBook&&GroveWBook.zipOf?GroveWBook.zipOf(F):null;if(!blob){toast('The binder could not be made');return}
      const x=document.createElement('a');x.href=URL.createObjectURL(blob);x.download=fname('Chain of Title Binder')+'.zip';document.body.appendChild(x);x.click();setTimeout(()=>{URL.revokeObjectURL(x.href);x.remove()},800);window._rtLast={k:'binder',n:F.length,names:F.map(f=>f.name)}}
    catch(x){console.error(x);toast('The binder could not be made. Check your connection and try again.')}finally{binding=false}}

  // ---------- uploads (small files kept; anything bigger is linked elsewhere)
  async function take(key,file){if(!file||!canEdit())return;const h=H();const n=String(file.name||'').slice(0,120);let u='';
    try{if(/pdf$/i.test(file.type)||/\.pdf$/i.test(n)){u=await GroveForms.keepPdf(file);if(!u){toast(GroveForms.tooBig);return}}
      else{const o=await GroveImg.shrink(file,'line');if(!o){toast('This image is too detailed to keep.');return}u=o.u}}
    catch(x){toast('This file can’t be opened here. Save it as a PDF, JPG or PNG and try again.');return}
    h.put('rtx~'+key,{t:'rtx',ar:'rights',w:['rights'],d:{u,n,at:Date.now()}});soon();h.flush()}

  function optHTML(s){const ed=canEdit(),em=editMoney(),PM=pmo(s);const ck=(k,l,on)=>`<label class="rt-cb"><input type="checkbox" ${on?'checked':''} ${ed?'':'disabled'} onchange="GroveRights.sset('${s.id}','${k}',this.checked)"> ${l}</label>`;
    const nf=(l,k,ph)=>fl(l,inp(l,s[k]??'',`GroveRights.sset('${s.id}','${k}',this.value)`,{ph:ph||''}));
    const nm=(l,k,ph)=>fl(l,`<input class="rt-in" aria-label="${e(l)}" ${ph?`placeholder="${e(ph)}"`:''} value="${e(PM[k]??'')}" ${em?'':'disabled'} onchange="GroveRights.pmset('${s.id}','${k}',this.value)">`);
    let h='';const opt=s.paper==='Option'||s.paper==='Purchase';
    if(opt){const O=optDates(s);
      h+=`<div class="rt-opt"><b class="rt-oh">Dates</b><div class="rt-subw">${nf('Extension (months)','xm','0')}${seeMoney()?nm('Extension fee','xf','$0'):''}${ck('xp','Extension paid',s.xp)}${seeMoney()?ck('xa','Extension fee applies against the price',s.xa):''}${nf('Price due · business days after Day 1','due','10')}${nf('Reversion (years)','rev','3')}</div>
        ${O.L.length?`<div class="rt-line">${O.L.map(([l,d],i)=>`<span class="rt-pt${l==='Price due'?' due':''}${l.startsWith('Deemed')?' sh':''}"><i></i><b>${e(md(d))}</b><em>${e(l)}</em></span>`).join('')}</div>`:''}
        ${O.late?`<div class="rt-warn">The option ends ${e(md(O.end))}, before the first shoot day.</div>`:''}</div>`;
      if(seeMoney()){const P=priceOf(s);const mo=v=>v==null?'':money(v);
        h+=`<div class="rt-opt"><b class="rt-oh">Purchase price${P.set?` · <span class="rt-price">${money(P.price)}</span>`:''}</b><div class="rt-subw">${fl('Final budget',`<span class="rt-ro">${money(P.bud)}</span>`)}${fl('Less contingency',`<span class="rt-ro">${money(P.cont)}</span>`)}${nm('Less financing costs','fc','$0')}${nm('% of the budget','pp','e.g. 2.5')}${nm('Floor','fl','$0')}${nm('Ceiling','ce','None')}${nm('Bonus at budget level','bl','e.g. $50,000')}${nm('Bonus','ba','$0')}${ck('ap','Option fees apply against the price',s.ap!==false)}</div>
          ${P.set?`<div class="rt-work">${money(P.base)} × ${e(num(PM.pp)||0)}%${num(PM.fl)!=null||num(PM.ce)!=null?` kept between ${mo(num(PM.fl))||'$0'} and ${mo(num(PM.ce))||'no ceiling'}`:''}${P.bon?` + ${money(P.bon)} bonus`:''}${P.opt?` − ${money(P.opt)} option fees paid`:''} = <b>${money(P.price)}</b></div>`:''}</div>`}}
    const ts=s.kind==='A real person’s life'||s.ts;
    h+=`<div class="rt-opt">${s.kind==='A real person’s life'?'':ck('ts','True story',s.ts)}${ts?(()=>{const PP=s.ppl||[];const ST=['Not asked','Sent','Signed'];
      return `<b class="rt-oh">True story</b><table class="rt-t"><thead><tr><th>Real Person Depicted</th><th>Depicted In</th><th>Release</th><th></th></tr></thead><tbody>${PP.map((p,i)=>`<tr><td>${inp('Real person',p.n,`GroveRights.tp('${s.id}',${i},'n',this.value)`,{cls:'b'})}</td><td>${inp('Depicted in',p.sc,`GroveRights.tp('${s.id}',${i},'sc',this.value)`,{ph:'Sc 3, 7'})}</td><td><span class="rt-st">${ST.map((w,k)=>`<button type="button" class="${(+p.st||0)===k?'on s'+k:''}" ${ed?'':'disabled'} onclick="GroveRights.tp('${s.id}',${i},'st',${k})">${w}</button>`).join('')}</span></td><td>${ed?`<button type="button" class="rt-x" aria-label="Remove person" onclick="GroveRights.tp('${s.id}',${i},'del')">✕</button>`:''}</td></tr>`).join('')}
        ${ed?`<tr><td colspan="4"><input class="rt-in add" aria-label="Add a real person" placeholder="+ Real person depicted" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveRights.tp('${s.id}',-1,'add',this.value)"></td></tr>`:''}</tbody></table>
        <div class="rt-subw" style="align-items:center"><b>Annotated script</b><span class="rt-st">${['Not started','In progress','Done'].map((w,k)=>`<button type="button" class="${(+s.as||0)===k?'on s'+k:''}" ${ed?'':'disabled'} onclick="GroveRights.sset('${s.id}','as',${k})">${w}</button>`).join('')}</span>${upCell('a'+s.id,'Annotated script')}</div>`})():''}</div>`;
    return h}
  const rtCss=`.rt-opt{margin-top:10px;display:flex;flex-direction:column;gap:8px}.rt-oh{font:600 16px 'EB Garamond',serif}.rt-price{color:#bd5103}.rt-ro{display:block;padding:6px 0;font-weight:900;font-size:14px}
    .rt-line{display:flex;flex-wrap:wrap;gap:0;border-top:2px solid #111;margin:6px 0 2px;padding-top:0}.rt-pt{position:relative;padding:10px 18px 0 0;display:flex;flex-direction:column;min-width:110px}.rt-pt i{position:absolute;top:-6px;left:0;width:10px;height:10px;background:#111}.rt-pt.sh i{background:#bd5103}.rt-pt.due i{background:#1f3863}.rt-pt b{font-size:13px}.rt-pt em{font-style:normal;font-size:11.5px;font-weight:700}
    .rt-warn{background:#b00012;color:#fff;font-weight:900;padding:6px 10px}.rt-work{font-weight:700}.rt-st{display:inline-flex}.rt-st button{border:1.5px solid #111;margin-left:-1.5px;background:#fff;color:#111;font:700 11.5px Lato,sans-serif;padding:5px 9px;cursor:pointer}.rt-st button.on.s0{background:#f8d9dc;color:#8a0010}.rt-st button.on.s1{background:#fbe7a1;color:#5a4200}.rt-st button.on.s2{background:#d3ecd2;color:#12501a}`;
  {const st=document.createElement('style');st.textContent=rtCss;document.head.appendChild(st)}
  // what Delivery's E&O list shows from here (read only): the annotated script on a true story
  function annotated(){const o=rec();if(o.st!=='Based on')return [];return o.src.filter(s=>s.kind==='A real person’s life'||s.ts).map(s=>({what:T(s.what)||'True story',st:['Not started','In progress','Done'][+s.as||0],file:!!fileRec('a'+s.id)}))}
  // ---------- Budget Incoming: option payments (1200) and registration fees
  const fsig=(x,m,lab)=>[m.acct||'',lab,num(m.fee)??''].join('|');
  function incFacts(){if(!seeMoney())return [];const o=rec();const out=[];
    const add=(id,lab,dflt)=>{const m=mny(id);if(num(m.fee)==null&&!m.bud)return;if(!m.acct&&dflt)m.acct=dflt;const s=fsig(null,m,lab);if(s===m.bud||s===m.den)return;out.push({id,lab,m,s})};
    if(o.st==='Based on')o.src.forEach(s=>add(s.id,`${T(s.what)||'Source'} · ${(s.paper||'option').toLowerCase()} payment`,'1200'));
    if(o.st==='Based on')o.src.forEach(s=>{if(s.paper!=='Option'&&s.paper!=='Purchase')return;
      if(s.xp&&num(pmo(s).xf)){const id=s.id+'_x',m=Object.assign({acct:'1200'},mny(id),{fee:num(pmo(s).xf)});const lab=`${T(s.what)||'Source'} · option extension`;const sg=fsig(null,m,lab);if(sg!==m.bud&&sg!==m.den)out.push({id,lab,m,s:sg})}
      const P=priceOf(s);if(P.set){const id=s.id+'_p',m=Object.assign({acct:'1200'},mny(id),{fee:P.price});const lab=`${T(s.what)||'Source'} · purchase price`;const sg=fsig(null,m,lab);if(sg!==m.bud&&sg!==m.den)out.push({id,lab,m,s:sg})}});
    o.reg.forEach(r=>add(r.id,`${r.k==='rec'?'Recording':'Registration'}${r.org?' · '+r.org:''}${r.what?' · '+T(r.what):''}`));return out}
  
  function incHTML(ed){const F=incFacts();if(!F.length)return '';
    return `<div class="bb-card" style="overflow:visible"><table class="bb-t"><thead><tr>${['From','Paper','Account','Was → Now',''].map(c=>`<th style="background:${GroveBB.theme()}">${c}</th>`).join('')}</tr></thead><tbody>${F.map(({id,lab,m})=>{const was=m.bud?(x=>money(+x[2]||0))(m.bud.split('|')):'—';
      return `<tr><td style="font-weight:900">Rights</td><td>${e(lab)}</td><td>${m.acct?e(safe(()=>GroveBB.acctText(m.acct),'')||m.acct):'<b>No account yet</b>'}</td><td>${was} → <b>${money(num(m.fee)||0)}</b></td><td style="text-align:right;white-space:nowrap">${ed&&m.acct?`<button class="bb-btn s o" onclick="GroveRights.incAcc('${id}')">Accept</button> `:''}${ed?`<button class="bb-btn s" onclick="GroveRights.incDeny('${id}')">Deny</button> `:''}<button class="bb-btn s" onclick="GroveShell.tool('rights','${o2page(id)}')">Review</button></td></tr>`}).join('')}</tbody></table></div>`}
  const o2page=id=>rec().reg.some(r=>r.id===id)?'Registrations':'Owner & Sources';
  function incAcc(id){const f=incFacts().find(x=>x.id===id);if(!f||!f.m.acct)return;const r=num(f.m.fee)||0;let ok=false;
    GroveBB.mutL(L=>{const a=f.m.acct;GroveBB.putRow(L,z=>z.cl===id,a,{d:f.lab,a:1,x:1,r},(M,z)=>(M.A[a]=M.A[a]||[]).push(Object.assign({k:'line',u:'Allow',cl:id},z)));ok=true},1);
    if(ok){const m2=Object.assign({},f.m,{bud:f.s});delete m2.den;H().sensPut('rtm~'+id,'money',m2);GroveBB.render2()}}
  function incDeny(id){const f=incFacts().find(x=>x.id===id);if(!f)return;H().sensPut('rtm~'+id,'money',Object.assign({},f.m,{den:f.s}));GroveBB.render2()}

  // ---------- Producer Role (NYU's "1st Year Spring Narrative Producer Role"), made on the site in Clearances & Releases.
  // "It's just a document": the ticks set nothing else in The Grove.
  const PR=[
    {h:'Pre-production support',L:[{k:'sound',t:'Serve as sounding board for story ideas, development'},{k:'pre',t:'Support with pre-production:',sub:[{k:'cast',t:'Casting'},{k:'loc',t:'Location scouting, paperwork (as agreed)'},{k:'sched',t:'Scheduling'},{k:'bud',t:'Budgeting (as needed)'},{k:'other',t:'Other - specify:',x:1}]},
      {k:'rev',t:'Assist with Production Review paperwork (director remains lead). If producer will assist with this, define which elements they will assist with:',n:3}]},
    {h:'Production support',L:[{k:'set',t:'Discuss with Producer ahead of production what role you’d like them to serve on set. List items you’d like support with:',n:3}]},
    {h:'Post-Production support',L:[{k:'psound',t:'Serve as sounding board during editing process'},{k:'post',t:'Discuss with your Producer ahead what role they will serve during post-production. List items you’d like support with:',n:3}]}];
  const PR_TITLE='1st Year Spring Narrative Producer Guidelines';
  const PR_INTRO=['Directors, it’s important to agree in advance on how your producer can support you and to be realistic about what is possible. The production review process is managed by the director. It may be supported by the producer, but it is the responsibility of the director to complete a successful review.',
    'In both the real world and at NYU, the best producing/directing partnerships lead to the most fulfilled experiences for both the director and the producer. There is no greater gift than the creative and logistical support a producer can give a director which allows them to focus on directing!',
    'A productive collaboration can lead to many years of filmmaking together.',
    'Discuss which of these areas you would like support and ask your producer how they can lend that support from pre-production through post. It is best to agree in advance on the expectations.'];
  const crewName=re=>people().filter(p=>p.kind==='crew'&&titles(p).some(t=>re.test(t))).map(nameOf).filter(Boolean).join(', ');
  function proleHTML(r,ed){const pr=r.pr||{c:{},t:{}};const c=pr.c||{},t=pr.t||{};const dis=ed?'':'disabled';
    const ck=(k,txt)=>`<label class="rt-pck"><input type="checkbox" ${c[k]?'checked':''} ${dis} onchange="GroveRights.pr('c','${k}',this.checked)"><span>${e(txt)}</span></label>`;
    const tx=(k,ph)=>`<input class="rt-pin" aria-label="${e(ph)}" placeholder="${e(ph)}" value="${e(t[k]||'')}" ${dis} onchange="GroveRights.pr('t','${k}',this.value)">`;
    const item=x=>`<div class="rt-pit">${ck(x.k,x.t)}${x.x?tx(x.k+'_x','Specify'):''}${x.sub?`<div class="rt-psub">${x.sub.map(item).join('')}</div>`:''}${x.n?`<ol class="rt-pol">${[1,2,3].map(i=>`<li>${tx(x.k+'_'+i,'Item '+i)}</li>`).join('')}</ol>`:''}</div>`;
    return `<div class="rt-prd"><div class="rt-prt">${e(PR_TITLE)}</div>${PR.map(s=>`<div class="rt-prh">${e(s.h)}</div>${s.L.map(item).join('')}`).join('')}
      <div class="rt-prs"><label><span>Director</span>${tx('dir',crewName(/^director$/i)||'Director')}</label><label><span>Producer</span>${tx('prod',crewName(/^(co-?)?producer$/i)||'Producer')}</label></div></div>`}
  async function prolePdf(r){const L=await GroveForms.lib();const D=await L.PDFDocument.create();let F=null;try{F=GroveForms.fonts?await GroveForms.fonts(D):null}catch(x){F=null}
    const sf=F?(t=>String(t==null?'':t)):GroveForms.safe;const font=F?F.font:await D.embedFont(L.StandardFonts.Helvetica),bold=F?F.bold:await D.embedFont(L.StandardFonts.HelveticaBold),serif=F?F.serif:await D.embedFont(L.StandardFonts.TimesRomanBold),ital=F?F.ital:await D.embedFont(L.StandardFonts.TimesRomanItalic);
    const W=612,Hh=792,M=54,CW=W-2*M,K=L.rgb(0.07,0.07,0.07),O=L.rgb(0.741,0.318,0.012),LN=L.rgb(0.45,0.45,0.45);const pr=r.pr||{c:{},t:{}};const c=pr.c||{},t=pr.t||{};let pg,y;
    const page=()=>{pg=D.addPage([W,Hh]);y=Hh-M};page();const need=h=>{if(y-h<M+30)page()};
    const wrap=(s,f,sz,w)=>{const out=[];let line='';for(const word of sf(s).split(/\s+/)){const tt=line?line+' '+word:word;if(f.widthOfTextAtSize(tt,sz)>w&&line){out.push(line);line=word}else line=tt}if(line)out.push(line);return out};
    const para=(s,f,sz,x,w,gap)=>{for(const l of wrap(s,f,sz,w)){need(sz*1.4);pg.drawText(l,{x,y:y-sz,size:sz,font:f,color:K});y-=sz*1.4}y-=gap||0};
    pg.drawText(sf(PR_TITLE),{x:M,y:y-20,size:20,font:serif,color:K});y-=28;pg.drawText(sf(title()),{x:M,y:y-11,size:11,font:bold,color:O});y-=18;pg.drawRectangle({x:M,y,width:CW,height:1.5,color:K});y-=16;
    PR_INTRO.forEach((p,i)=>para(p,i===2?bold:font,10,M,CW,7));y-=4;
    const box=(x,on)=>{pg.drawRectangle({x,y:y-11,width:10,height:10,borderColor:K,borderWidth:1});if(on){pg.drawLine({start:{x:x+2,y:y-6},end:{x:x+4.5,y:y-9.5},thickness:1.4,color:K});pg.drawLine({start:{x:x+4.5,y:y-9.5},end:{x:x+9,y:y-2.5},thickness:1.4,color:K})}};
    const fill=(x,w,v)=>{pg.drawLine({start:{x,y:y-12},end:{x:x+w,y:y-12},thickness:0.7,color:LN});if(T(v))pg.drawText(wrap(v,font,10,w-4)[0]||'',{x:x+2,y:y-10,size:10,font,color:K})};
    const item=(x0,it)=>{need(16);box(x0,!!c[it.k]);const lines=wrap(it.t,font,10,CW-(x0-M)-18);lines.forEach((l,i)=>{if(i)need(14);pg.drawText(l,{x:x0+16,y:y-10,size:10,font,color:K});if(i<lines.length-1)y-=14});
      if(it.x){const lw=font.widthOfTextAtSize(lines[lines.length-1],10);fill(x0+20+lw,CW-(x0-M)-24-lw,t[it.k+'_x'])}y-=17;
      if(it.sub)it.sub.forEach(s=>item(x0+18,s));
      if(it.n)for(let i=1;i<=3;i++){need(18);pg.drawText(i+'.',{x:x0+18,y:y-10,size:10,font,color:K});fill(x0+32,CW-(x0-M)-32,t[it.k+'_'+i]);y-=18}};
    for(const s of PR){y-=6;need(30);pg.drawText(sf(s.h),{x:M,y:y-12,size:12,font:bold,color:K});y-=20;s.L.forEach(it=>{item(M,it);y-=3})}
    y-=14;need(90);const half=(CW-30)/2;[['Director',t.dir||crewName(/^director$/i)],['Producer',t.prod||crewName(/^(co-?)?producer$/i)]].forEach(([lab,n],i)=>{const x=M+i*(half+30);
      pg.drawLine({start:{x,y:y-34},end:{x:x+half,y:y-34},thickness:0.8,color:K});pg.drawText(sf(`${lab} signature`),{x,y:y-46,size:8.5,font:bold,color:K});
      pg.drawText(sf(T(n)),{x,y:y-60,size:10,font,color:K});pg.drawLine({start:{x,y:y-76},end:{x:x+half,y:y-76},thickness:0.6,color:LN});pg.drawText('Date',{x,y:y-86,size:8.5,font:bold,color:K})});
    const mark=typeof wmCfgB!=='function'||wmCfgB().mark!==false;D.getPages().forEach((p,i,A)=>{if(mark){const s='Clementine Films';p.drawText(s,{x:W-M-ital.widthOfTextAtSize(s,9.5),y:26,size:9.5,font:ital,color:O})}if(A.length>1)p.drawText(`${i+1} of ${A.length}`,{x:M,y:26,size:7.5,font,color:K})});
    D.setTitle(sf(title()+' · Producer Role'));return D.save()}

  // ---------- CSS
  const css=`
  .rt{max-width:1180px;margin:0 auto;display:flex;flex-direction:column;gap:14px;font-size:13.5px;color:#111}
  .rt-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.rt-top h1{font:600 32px "EB Garamond",serif;margin:0}.rt-top .sp{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .rt-btn{border:1.5px solid #111;background:#fff;color:#111;font:900 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;border-radius:0;white-space:nowrap}.rt-btn.o{background:#bd5103;border-color:#bd5103;color:#fff}.rt-btn.s{padding:3px 9px;font-size:11.5px}.rt-btn:disabled{opacity:.5;cursor:default}
  .rt-a{border:0;background:none;font:900 12.5px Lato,sans-serif;color:#bd5103;cursor:pointer;padding:3px 4px;white-space:nowrap}
  .rt-x{border:0;background:none;font:900 13px Lato,sans-serif;cursor:pointer;color:#111;padding:4px 6px}.rt-x:hover,.rt-x[data-sure]{color:#b00012}.rt-x[data-sure]{font-size:11px}
  .rt-cf{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;border:1.5px solid #111;background:#fff;padding:10px 14px}
  .rt-cfl{font:900 11px Lato,sans-serif;text-transform:capitalize}.rt-cf b{font:600 22px "EB Garamond",serif}
  .rt-op{font:900 13.5px Lato,sans-serif;color:#b00012;border:0;background:none;padding:0;cursor:pointer}.rt-ok{font-weight:900;color:#12501a}.rt-lim{margin-left:auto;font-size:12.5px}.rt-lim b{font:900 12.5px Lato,sans-serif}
  .rt-ch{display:flex;flex-direction:column;gap:10px}
  .rt-lk{display:grid;grid-template-columns:34px minmax(0,1fr);gap:10px;align-items:start;position:relative}
  .rt-lk:not(.end)::before{content:"";position:absolute;left:16px;top:30px;bottom:-12px;border-left:2px solid #111}
  .rt-n{width:30px;height:30px;border-radius:50%;background:#12501a;color:#fff;font:900 13px Lato,sans-serif;display:flex;align-items:center;justify-content:center;position:relative;z-index:1;margin-top:5px}
  .rt-n.bad{background:#b00012}.rt-n.own{background:#bd5103}
  .rt-own{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;border:1.5px solid #bd5103;background:#fff;padding:8px 14px}.rt-own>span{font:900 11px Lato,sans-serif;text-transform:capitalize}.rt-own b{font:600 22px "EB Garamond",serif}.rt-own em{font-style:normal}
  .rt-g{background:#fff;border:1px solid #ddd6c9;min-width:0}.rt-g>summary{display:flex;gap:10px;align-items:baseline;padding:11px 16px;cursor:pointer;list-style:none}.rt-g>summary::-webkit-details-marker{display:none}.rt-g>summary b{font-weight:900;font-size:14px}.rt-g>summary .cnt{font-size:12px;font-weight:700}
  .rt-g .car{display:inline-block;transition:transform .15s;font-weight:900}.rt-g[open]>summary .car{transform:rotate(90deg)}
  .rt-t{width:100%;border-collapse:collapse;table-layout:fixed}.rt-t td,.rt-t th{border-top:1px solid #ece4d6;padding:6px 8px;vertical-align:middle;overflow-wrap:anywhere}.rt-t th{font:900 10.5px Lato,sans-serif;text-transform:capitalize;text-align:left;padding:7px 8px;background:#111;color:#fff;border-top:0}
  .rt-e{padding:0!important}.rt-e.bad{box-shadow:inset 6px 0 0 #b00012;cursor:pointer}.rt-e.bad:hover{box-shadow:inset 9px 0 0 #b00012}
  .rt-tg{white-space:nowrap}.rt-h{text-align:right}
  .rt-sc{display:inline-block;font-size:10.5px;font-weight:900;padding:2px 8px;text-transform:capitalize;white-space:nowrap}.rt-sc.s1{background:#f8d9dc;color:#8a0010}.rt-sc.s2{background:#fbe7a1;color:#5a4200}.rt-sc.s3{background:#d3ecd2;color:#12501a}
  .rt-why td{border-top:1px dashed #b00012!important;padding:7px 16px 9px 28px!important}.rt-why td{display:table-cell}.rt-why b{color:#b00012;font-size:10.5px;text-transform:capitalize;margin-right:10px}.rt-why span{margin-right:12px}
  .rt-card{display:flex;align-items:center;gap:16px;border:1.5px solid #111;background:#fff;padding:12px 16px;flex-wrap:wrap}.rt-card.col{flex-direction:column;align-items:stretch;gap:0;padding:0}
  .rt-ck{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.rt-ck span{font:900 11px Lato,sans-serif;text-transform:capitalize}.rt-ck b{font:600 24px "EB Garamond",serif}.rt-ck em{font-style:normal}.rt-ca{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
  .rt-in{font:inherit;font-size:13px;border:1.5px solid #ddd6c9;padding:5px 6px;background:#fff;color:#111;width:100%;box-sizing:border-box;border-radius:0}.rt-in:focus{outline:0;border-color:#bd5103}.rt-in:disabled{border-color:transparent;background:transparent;color:#111;opacity:1}.rt-in.b{font-weight:900}.rt-in.add{max-width:320px}
  .rt-ca .rt-in{width:auto;min-width:220px}
  .rt-f{display:flex;flex-direction:column;gap:4px;min-width:0}.rt-f>span{font:900 10.5px Lato,sans-serif;text-transform:capitalize}
  .rt-pad{padding:4px 16px 12px;max-width:360px}.rt-g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding:4px 16px 14px;align-items:end}.rt-note{grid-column:span 3;font-weight:700}
  .rt-sub td{border-top:0!important;padding-top:0!important}.rt-subw{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:0 0 8px;align-items:end}
  .rt-pp{display:flex;gap:8px;align-items:center}.rt-pp select{width:auto;max-width:190px}.rt-file{display:inline-flex;gap:2px;align-items:center}
  .rt-roles{display:flex;flex-wrap:wrap;gap:8px 20px;padding:4px 16px 14px}.rt-cb{display:inline-flex;gap:6px;align-items:center;font-weight:700;cursor:pointer}.rt-cb input{accent-color:#bd5103;width:16px;height:16px;margin:0}
  .rt-empty{padding:12px 16px;font-weight:700}.rt-add{display:flex;gap:8px;padding:10px 16px;flex-wrap:wrap}.rt-ox{overflow-x:auto}
  .rt-pi{display:flex;gap:16px;align-items:center;padding:14px 16px;border-top:1px solid #ece4d6}.rt-pi:first-child{border-top:0}.rt-pi b{font-size:14px}.rt-d{font-size:12.5px;margin-top:3px}.rt-pb{margin-left:auto;display:flex;gap:6px}
  .rt-ptabs{display:none}
  .rt-prd{border:1.5px solid #111;background:#fff;padding:16px 18px;margin-top:10px;display:flex;flex-direction:column;gap:6px}.rt-prt{font:600 20px "EB Garamond",serif}
  .rt-prh{font:900 11px Lato,sans-serif;text-transform:capitalize;margin-top:10px;border-bottom:1.5px solid #111;padding-bottom:3px}
  .rt-pck{display:flex;gap:8px;align-items:flex-start;cursor:pointer;font-weight:700;line-height:1.35}.rt-pck input,.clp .rt-pck input{accent-color:#bd5103;width:16px;height:16px;margin:1px 0 0;flex:none;padding:0;border:0}
  .clp .rt-pck>span{display:inline;font:700 13.5px Lato,sans-serif;letter-spacing:0;text-transform:none;margin:0}
  .rt-pit{display:flex;flex-direction:column;gap:5px;padding:3px 0}.rt-psub{padding-left:24px;display:flex;flex-direction:column;gap:3px}.rt-pol{margin:0 0 0 24px;padding-left:18px;display:flex;flex-direction:column;gap:4px}
  .rt-pin{font:inherit;font-size:13px;border:0;border-bottom:1.5px solid #c9c0b0;padding:4px 2px;background:transparent;width:100%;max-width:520px;color:#111}.rt-pin:focus{outline:0;border-color:#bd5103}.rt-pit>.rt-pin{margin-left:24px;width:calc(100% - 24px)}
  .rt-prs{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:12px}.rt-prs label{display:flex;flex-direction:column;gap:4px}.rt-prs span{font:900 10.5px Lato,sans-serif;text-transform:capitalize}
  .rt-rs{margin-left:10px}.rt-in.wo{border-style:dashed;border-color:#111}.rt-stp{border-top:1px solid #ece4d6;padding:12px 16px;display:flex;flex-direction:column;gap:10px}.rt-sg3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:end}.rt-miss{list-style:none;margin:0;padding:2px 12px 12px}.rt-miss li{border-top:1px solid #ece4d6;padding:4px 0}.rt-miss li:first-child{border-top:0}.rt-miss .rt-a{color:#111;text-align:left;white-space:normal;font-weight:700}.rt-miss .rt-a:hover{color:#bd5103}
  /* print */
  .rtp{font:10.5pt Lato,sans-serif;color:#111}.rtp-hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #bd5103;padding-bottom:6px;margin-bottom:10px}.rtp-hd b{font:600 22pt "EB Garamond",serif}.rtp-hd span{font-size:9.5pt}
  .rtp-o{margin:6px 0 12px}.rtp-bad{color:#b00012;font-weight:900}.rtp-s{font:600 15pt "EB Garamond",serif;margin:16px 0 6px}
  .rtp-t{width:100%;border-collapse:collapse;font-size:9.5pt}.rtp-t th{background:#bd5103;color:#fff;text-align:left;padding:5px 7px}.rtp-t td{border-bottom:1px solid #ddd;padding:5px 7px;vertical-align:top}
  @media (max-width:760px){.wrap.rt-on{grid-template-columns:0 1fr auto}.wrap.rt-on .side{overflow:hidden;border:0;padding:0}.wrap.rt-on .main{padding:12px 10px 40px}
    .rt-ptabs{display:flex;border-bottom:1.5px solid #111;overflow-x:auto}.rt-ptabs button{border:0;background:none;padding:8px 12px;font:900 13px Lato,sans-serif;color:#111;white-space:nowrap}.rt-ptabs button.on{color:#bd5103;box-shadow:inset 0 -3px 0 #bd5103}
    .rt-top h1{font-size:26px}.rt-top .sp{margin-left:0}.rt-lim{margin-left:0}
    .rt-lk{grid-template-columns:28px minmax(0,1fr);gap:8px}.rt-lk:not(.end)::before{left:13px}.rt-n{width:26px;height:26px;font-size:12px}
    .rt-t,.rt-t tbody{display:block;width:100%}.rt-t colgroup,.rt-t thead{display:none}
    .rt-t tr{display:flex;flex-wrap:wrap;align-items:center;width:100%;position:relative;border-top:1px solid #ece4d6;box-sizing:border-box;padding:4px 0 4px 12px;gap:2px 8px}.rt-t tr>td{border-top:0!important;box-sizing:border-box;padding:3px 4px}
    .rt-t td.rt-e{position:absolute;left:0;top:0;bottom:0;width:8px}.rt-t td.rt-w{flex:1 0 100%}.rt-t td.rt-h{margin-left:auto}
    .rt-ed tr>td{flex:1 1 140px}.rt-ed tr>td:last-child{flex:0 0 auto}.rt-why td{flex:1 0 100%}.rt-why td{padding-left:14px!important}
    .rt-g4,.rt-subw,.rt-sg3{grid-template-columns:minmax(0,1fr)}.rt-note{grid-column:auto}.rt-ca{margin-left:0;width:100%}.rt-ca .rt-in{width:100%;min-width:0}
    .rt-pi{flex-wrap:wrap}.rt-pb{margin-left:0}.rt-prs{grid-template-columns:1fr}}`;
  function addCss(){if(document.getElementById('rtCss'))return;const s=document.createElement('style');s.id='rtCss';s.textContent=css;document.head.appendChild(s)}
  addCss(); // the print classes are needed by the Wrap Book even when Rights isn't open
  const PAGES={'Owner & Sources':ownerHTML,'Chain':chainHTML,'Registrations':regHTML,'Print':printHTML};
  function ptabs(){return `<nav class="rt-ptabs">${Object.keys(PAGES).map(p=>`<button type="button" class="${p===page?'on':''}" onclick="go(${a(p)})">${e(p)}</button>`).join('')}</nav>`}
  {const _r=render;render=function(){
    const ae=document.activeElement;const M0=document.getElementById('main');let keep=null;
    if(ON()&&M0&&ae&&M0.contains(ae)&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&!['checkbox','date'].includes(ae.type)){keep={i:[...M0.querySelectorAll('input')].filter(y=>y.getAttribute('aria-label')===ae.getAttribute('aria-label')).indexOf(ae),l:ae.getAttribute('aria-label'),v:ae.value,s:ae.selectionStart,e:ae.selectionEnd}}
    _r();{const w=document.querySelector('.wrap');if(w)w.classList.toggle('rt-on',ON())}if(!ON())return;addCss();if(!PAGES[page])page='Chain';
    moneyHome();const sy=main.scrollTop;main.innerHTML=`<div class="rt">${ptabs()}${PAGES[page]()}</div>`;panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';main.scrollTop=sy;sureMark();
    if(keep&&keep.l){const x=[...main.querySelectorAll('input')].filter(y=>y.getAttribute('aria-label')===keep.l)[Math.max(0,keep.i)];if(x&&!x.disabled&&x.value===keep.v){x.focus();try{x.setSelectionRange(keep.s,keep.e)}catch(z){}}}}}

  // ---------- Timeline: an option's end date
  if(window.GroveTL)GroveTL.provide(h=>{if(!h.canSee('rights'))return [];const o=rec(h);if(o.st!=='Based on')return [];const out=[];o.src.forEach(s=>{const w=T(s.what)||'source';const go="GroveShell.tool('rights','Owner & Sources')";const add=(name,d,imp,tag)=>{if(d)out.push(Object.assign({name:`${name} · ${w}`,d,stage:'dev',imp:imp||'desk',src:'Rights & Chain of Title',go},tag?{tag}:{}))};
      if(s.exp)add(`${s.paper||'Option'} ends`,s.exp,'firm');if(+s.xm&&!s.xp&&s.exp)add('Extension fee due by',s.exp,'firm');if(+s.xm&&s.xp)add('Extended option ends',addM(s.exp,s.xm),'firm');
      if(s.paper==='Option'||s.paper==='Purchase'){const fs=firstShoot();if(fs&&s.due!=null&&s.due!=='')add('Purchase price due',addBD(fs,s.due),'firm','Counted from a shoot day');if(s.signed&&+s.rev)add('Rights revert if not shot',addY(s.signed,s.rev),'desk')}});return out});

  // ---------- API
  if(window.GroveGo&&GroveGo.view)GroveGo.view('rights','rights',()=>({rid}),o=>{({rid=rid}=o)});
  window.GroveRights={
    go(p){if(ON()){go(p)}else GroveShell.tool('rights',p)},
    fold(k,v){fold[k]=!!v},
    why(k){if(why.has(k))why.delete(k);else why.add(k);render()},
    whyAll(){if(why.has('*'))why.clear();else why.add('*');render()},
    setOwner(v){mut(o=>{if(v==='auto')o.own={k:'auto'};else if(v.startsWith('p:'))o.own={k:'p',pid:v.slice(2)};else o.own={k:v,n:(o.own&&o.own.k===v?o.own.n:'')||''}})},
    ownName(v){mut(o=>{o.own=Object.assign({},o.own,{n:T(v)})})},
    setSt(v){mut(o=>{o.st=v==='Based on'?'Based on':'Original';if(o.st==='Based on'&&!o.src.length)o.src.push({id:nid(),what:'',kind:'',holder:'',paper:'Option'});fold['o:src']=true})},
    sadd(){mut(o=>{o.src.push({id:nid(),what:'',kind:'',holder:'',paper:'Option'})})},
    sset(id,k,v){mut(o=>{const s=o.src.find(x=>x.id===id);if(!s)return false;if(['xp','xa','ap','ts'].includes(k))s[k]=!!v;else if(k==='as')s[k]=+v||0;else if(['xm','due','rev'].includes(k)){const n=parseInt(String(v).replace(/[^0-9]/g,''),10);if(isNaN(n))delete s[k];else s[k]=n}else s[k]=k==='signed'||k==='exp'?v:k==='to'&&same(v,owner(o).n)?'':T(v)})},
    pmset(id,k,v){if(!editMoney()){toast('You can’t change money here');return}const h=H();const s=rec().src.find(x=>x.id===id);if(!s)return;const m=mny(id);m.pm=pmo(s);m.pm[k]=num(v);
      if(s[k]!=null&&canEdit())moneyHome();h.sensPut('rtm~'+id,'money',m);soon()},
    tp(id,i,k,v){mut(o=>{const s=o.src.find(x=>x.id===id);if(!s)return false;const P=(s.ppl||[]).map(x=>Object.assign({},x));if(k==='add')P.push({n:T(v),sc:'',st:0});else if(k==='del')P.splice(i,1);else if(P[i])P[i][k]=k==='st'?+v:T(v);s.ppl=P})},annotated,
    sdel(id,b){if(!conf(b))return;mut(o=>{o.src=o.src.filter(x=>x.id!==id);if(!o.src.length)o.st='Original'});const h=H();if(h&&canEdit())h.remove('rtx~s'+id)},
    wadd(n){mut(o=>{if(!o.wr.length){const ow=owner(o);if(ow.n&&!same(ow.n,n))o.wr.push({id:nid(),n:ow.n,dr:'',pt:''})}o.wr.push({id:nid(),n:T(n),dr:'',pt:'cert'})})},
    wset(id,k,v){mut(o=>{const w=o.wr.find(x=>x.id===id);if(!w)return false;w[k]=k==='signed'?v:k==='to'&&same(v,owner(o).n)?'':T(v)})},
    padd(){mut(o=>{const L=steps(o),z=L.at(-1);o.stp.push({id:nid(),f:z?z.t:owner(o).n,t:'',d:'',p:'Assignment',rg:''})});fold['o:stp']=true},
    pset(id,k,v){mut(o=>{const x=o.stp.find(z=>z.id===id);if(!x)return false;v=k==='d'?v:T(v);x[k]=k==='t'&&same(v,owner(o).n)?'':v})},
    pdel(id,b){if(!conf(b))return;mut(o=>{o.stp=o.stp.filter(x=>x.id!==id)});const h=H();if(h&&canEdit())h.remove('rtx~p'+id)},
    cwset(id,v){mut(o=>{o.cw=Object.assign({},o.cw);if(T(v))o.cw[id]=T(v);else delete o.cw[id]})},setCt(v){mut(o=>{o.ct=v})},
    wdel(id,b){if(!conf(b))return;mut(o=>{o.wr=o.wr.filter(x=>x.id!==id);if(o.wr.length===1&&same(o.wr[0].n,owner(o).n))o.wr=[]});const h=H();if(h&&canEdit())h.remove('rtx~w'+id)},
    role(r,on){mut(o=>{o.roles=Object.assign({},o.roles);if(on)o.roles[r]=1;else delete o.roles[r]})},
    madd(n){mut(o=>{o.mk.push({id:nid(),n:T(n),what:''})});fold['o:mk']=true},
    mset(id,k,v){mut(o=>{const m=o.mk.find(x=>x.id===id);if(!m)return false;m[k]=T(v)})},
    mdel(id,b){if(!conf(b))return;mut(o=>{o.mk=o.mk.filter(x=>x.id!==id)});const h=H();if(h&&canEdit())h.remove('rtx~m'+id)},
    tset(k,v){mut(o=>{o.ts=Object.assign({},o.ts,{[k]:k==='date'?v:T(v)})})},
    setFy(v){mut(o=>{o.fy=v||''})},
    radd(k){mut(o=>{o.reg.push({id:nid(),k,org:'Copyright Office',what:k==='reg'?title():'',no:'',date:'',exp:''})})},
    rset(id,k,v){mut(o=>{const r=o.reg.find(x=>x.id===id);if(!r)return false;r[k]=['date','exp','k'].includes(k)?v:T(v)})},
    rdel(id,b){if(!conf(b))return;mut(o=>{o.reg=o.reg.filter(x=>x.id!==id)});const h=H();if(h&&canEdit())h.remove('rtx~r'+id)},
    fee(id,v,dflt){if(!editMoney())return;const h=H();const m=mny(id);const n=num(v);if(n==null)delete m.fee;else m.fee=n;if(dflt&&!m.acct)m.acct=dflt;h.sensPut('rtm~'+id,'money',m);soon()},
    upload(key){if(!canEdit())return;const i=document.createElement('input');i.type='file';i.accept='application/pdf,.pdf,image/*';i.onchange=()=>take(key,i.files&&i.files[0]);i.click()},
    take,
    // P34: a signed paper kept elsewhere (Drive, email) is linked instead, and clears the gap the same way
    async linkIt(key){if(!canEdit())return;const v=await GroveAsk.text('Link to the Signed Paper','','Paste a Drive or other link');const u=String(v||'').trim();if(!u)return;if(!/^https?:\/\//i.test(u)){toast('Paste a full link that starts with https://');return}H().put('rtx~'+key,{t:'rtx',ar:'rights',w:['rights'],d:{link:u,n:'Signed · kept elsewhere',at:Date.now()}});soon()},
    view(key){const f=fileRec(key);if(!f)return;if(!f.u&&f.link){window.open(f.link,'_blank','noopener');return}const m=(f.u.match(/^data:([^;]+)/)||[])[1]||'application/pdf';GroveForms.show(GroveForms.fromB64(f.u),m)},
    unfile(key,b){if(!conf(b))return;const h=H();if(h&&canEdit()){h.remove('rtx~'+key);soon()}},
    print(k){return GrovePrint.job(()=>k==='idx'?0:prep()).then(()=>GrovePrint.print(src(k)))},prep,_facts:facts,missing:()=>missing(),
    binder,binderFiles,indexPdf,
    // other tools
    model:()=>model(),owner:()=>owner(),clearedLine:()=>clearedLine(model()),
    cleared(){const M=model();return {w:scopeOf(M),scope:M.cleared,none:M.nosc.length,open:M.open,line:clearedLine(M)}},runsOut:()=>runsOut(),
    firstYear(){const o=rec();return o.fy?+o.fy.slice(0,4):null},
    roles(){return Object.keys(rec().roles||{})},
    basedOn(){const o=rec();if(o.st!=='Based on')return [];return o.src.filter(s=>T(s.cr)).map(s=>({id:s.id,who:T(s.what)||'Source',w:T(s.cr)}))},
    summaryHTML,indexHTML,papers,
    sub(h){try{const M=model(rec(h));return clearedLine(M)}catch(x){return 'Owner · chain · registrations'}},
    incN(){try{return incFacts().length}catch(x){return 0}},incHTML,incAcc,incDeny,incList:()=>incFacts().filter(f=>f.m.acct).map(f=>[f.id,f.lab,money(num(f.m.fee)||0)]),
    proleHTML,prolePdf,PR,
    pr(kind,k,v){if(!window.GroveClear)return;GroveClear.prSet(kind,k,v)}};
})();
