  // ---------- the film, its plan and the library, read into the engine
  const I=()=>GroveFest._in,L=()=>window.GroveFestLib;
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const SAAID='student-academy-awards',AWARDS=[SAAID,'bafta-student-film-awards'];
  // her ten majors and her two renowned (Dec 22). The library's other Elite festivals keep that word (her answer, Dec 22)
  const MAJOR=['sundance-film-festival','toronto-international-film-festival','sxsw-film-tv-festival','berlinale','quinzaine-des-cineastes','venice-film-festival','tribeca-festival','international-film-festival-rotterdam','telluride-film-festival','locarno-film-festival'];
  const RENOWNED=['palm-springs-shortfest','hamptons-international-film-festival'];
  const kindOf=S=>MAJOR.includes(S.id)?'Major':RENOWNED.includes(S.id)?'Renowned':({elite:'Elite',shorts:'Shorts Festival','not rated':'Not Rated'})[S.category]||'Regional';
  const TAG={Reach:'Long Shot',Realistic:'Possible',Safety:'Likely'},GAT={'Long Shot':'Reach',Possible:'Realistic',Likely:'Safety'},RD={dreams:'A',regs:'B',later:'C'},LS={A:'dreams',B:'regs',C:'later'};
  const NA=['USA','Canada','Mexico'];
  // ---- sections: the general one a film enters by default, and the student one beside it
  const local=(n,F,S)=>L().fit(S.id,n,Object.assign({},F,{rt:null}),{}).mark==='no';
  function genSec(S,F){const N=(S.sections||[]).map(x=>x.name).filter(n=>!L().STUDENT_SEC.test(n)&&!L().LOCAL_SEC.some(([re])=>re.test(n)));const f=form(F);
    const w=f==='doc'?/doc|non-?fiction/i:f==='anim'?/anim/i:/narr|live action|fiction|drama/i;return N.find(n=>w.test(n)&&!/non-?fiction/i.test(f==='doc'?'':n))||N.find(n=>/short|international competition|competition/i.test(n)&&!(f!=='doc'&&/^doc/i.test(n)))||N[0]||''}
  const stuSec=(S,F)=>{const N=(S.sections||[]).map(x=>x.name).filter(n=>/student/i.test(n)&&!/high school|nyu/i.test(n)&&!local(n,F,S));return N.find(n=>/fiction|narr|short/i.test(n))||N[0]||''};
  const form=F=>/documentary|non-?fiction/i.test(F.genre||'')?'doc':/anima/i.test(F.genre||'')?'anim':'narr';
  // the prize that qualifies, for this kind of film
  function prizeOf(S,F){const o=S.oscar;if(!o||!o.qualifies)return '';const f=form(F),P=String(o.awards||'').split(/\s*[;,]\s*/).filter(Boolean);if(!P.length)return 'a qualifying prize';
    const doc=/doc|non-?fiction/i,an=/anim/i,ok=P.filter(x=>f==='doc'?doc.test(x)||!an.test(x)&&!/narr|fiction|live/i.test(x):f==='anim'?an.test(x)||!doc.test(x)&&!/narr|fiction|live/i.test(x):!doc.test(x)&&!an.test(x)||/narr|live|fiction/i.test(x));
    if(!ok.length)return '';if(P.length===1)return 'its '+P[0].replace(/\s*[–-]\s*Short Film$/,'').replace(/^(the|its) /i,'');
    const b=ok.find(x=>f==='doc'?doc.test(x):f==='anim'?an.test(x):/narr|live|fiction/i.test(x));
    return b?(f==='doc'?'the documentary prize':f==='anim'?'the animation prize':/narr/i.test(b)?'the narrative prize':/live/i.test(b)?'the live action prize':'the fiction prize'):ok.length>1?'one of its qualifying prizes':'its '+ok[0]}
  const mon2=m=>['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(m.slice(0,3).toLowerCase());
  const MD=x=>new Date(x+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
  // one festival, from its sheet and this film's record. t is the target, or a stand-in for a festival that isn't on the list
  function facts(o,p,F,t,lib){const S=I().sh(t.fid);if(!S)return null;const x=L(),w=I().work(o,p,t,null),pr=x.premiere(t.fid,t.sec),pt=x.text(t.fid,'premiere',t.sec),on=x.online(t.fid,t.sec),rt=x.runtime(t.fid,t.sec);
    const f={fid:t.fid,sec:t.sec||'',n:x.short(S.name),full:S.name,kind:kindOf(S),major:MAJOR.includes(t.fid)?1:0,pl:{city:S.city||'',co:S.country||''}};
    const home=/usa|united states/i.test(F.country||'USA')?'USA':F.country;f.abroad=f.pl.co!==home;f.na=NA.includes(f.pl.co);f.eu=I().EU.includes(f.pl.co);
    // premiere: what closes it, what only counts toward a prize, what it likes
    const compete=/to compete\b|for competition \(not for selection\)|compete for awards/i.test(pt)&&!/Rotterdam/.test(pt),reg=(pr&&pr.reg)||x.regionOf(t.fid,t.sec);if(reg){f.regM=reg;f.reg=reg.n}
    if(compete)f.prizeReg=1;else if(pr&&!pr.none&&!pr.unk){const lv=pr.reg?'reg':pr.lvl;if(pr.soft)f.soft=lv;else f.need=lv}
    const all=/all (\d+) in (20\d\d)/.exec(pt);if(all)f.worldSoft=`all ${all[1]} of its ${all[2]} shorts were world premieres`;if(/important factor/i.test(pt))f.factor=1;if(/takes at its discretion/i.test(pt))f.disc=1;
    if(on&&on.no)f.off=on.soft?'weakens':'closes';
    if(rt&&!rt.none)f.cap=rt.under?(rt.max-1)/60:rt.max/60;
    const fit=x.fit(t.fid,t.sec,Object.assign({},F,{rt:null}),{});if(S.status!=='active')f.no='Not running this cycle';else if(fit.mark==='no')f.no=fit.why[0]||'Not eligible';f.fits=['strong','possible'].includes(fit.mark);
    const osc=prizeOf(S,F);if(osc)f.osc=osc;if(S.rate)f.rate=[S.rate.t,S.rate.v,S.rate.k,S.rate.y];
    // deadlines, general and student
    const dl=W=>{const D=(W.dls||[]).map(d=>[d.d,d.fee||'',d.ref?1:0]);if(t.dl&&!D.some(d=>d[0]===t.dl))D.push([t.dl,W.fee||'',0]);return D.sort((a,b)=>a[0].localeCompare(b[0]))};
    f.dl=dl(w);if(F.student){const g=genSec(S,F),s=stuSec(S,F);if(g&&s){const is=t.sec===s||/student/i.test(t.sec||''),W=I().work(o,p,Object.assign({},t,{sec:is?g:s}),null),D=dl(W);
      if(D.some((d,i)=>d[1]&&(f.dl[i]||[])[1]!==d[1])){if(is){f.dlS=f.dl;f.dl=D}else f.dlS=D;f.gen=is?g:t.sec;f.stuS=is?t.sec:s;if(/competes only for|enter at the general rate/i.test(x.text(t.fid,'student',f.stuS)))f.stuNo=1}}}
    const op=x.opens(t.fid,t.sec);if(op&&f.dl.length){const z=f.dl[f.dl.length-1][0];let d=`${op.y||z.slice(0,4)}-${String(op.mo+1).padStart(2,'0')}-${String(op.da).padStart(2,'0')}`;while(d>z)d=I().addY(d,-1);while(I().addY(d,1)<=f.dl[0][0])d=I().addY(d,1);f.opens=d}
    // festival dates. A month the sheet names only sets its place in the order
    const nt=(S.dates||{}).note||'';if(w.fs){f.sc=w.fs;f.se=w.fe||w.fs;f.slc=w.fsRef?1:0}
    else{f.nd=1;const m=/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/.exec(nt)||(/Labor Day/.test(nt)?[0,'September']:null),z=f.dl.length?f.dl[f.dl.length-1][0]:I().today();
      if(m){let y=+z.slice(0,4);const mm=String(mon2(m[1])+1).padStart(2,'0');f.sc=`${y}-${mm}-15`;if(f.sc<z)f.sc=`${y+1}-${mm}-15`}else f.sc=I().addY(z,1)>z?I().addY(z,1):z;f.se=f.sc}
    if(w.nt){f.ad=w.nt;f.an=t.nt?MD(w.nt):w.ntLab||(w.ntAbout?'Around ':'')+MD(w.nt);f.alc=!t.nt&&w.ntRef?1:0;if(w.ntLab||w.ntAbout)f.vague=1}else{f.ad=f.sc;f.an='';f.na0=1}
    f.lib=lib?1:0;f.ey=w.ey;f.by=w.by;f.w=w;return f}
  // the festival she has marked an answer for is the edition still ahead of us, not next year's, when its deadlines passed after the lock
  function edition(f,lock){const w=f.w;if(!w||!f.by||w.ent)return f.ey;const t=I().today(),se=f.se,dl=f.dl.length?f.dl[f.dl.length-1][0]:'';const p1=I().addY(se,-1),d1=dl?I().addY(dl,-1):'';return !f.nd&&p1>=t&&d1&&d1<t&&(!lock||d1>=lock)?f.ey-1:f.ey}
  let C=null;const MEMO={k:'',v:null};
  function build(){const x=I(),o=x.rec(),p=x.plan(o),F=x.film(o),lock=x.plock(p)||'',FEST={},T={},q={n:p.n,dreams:[],regs:[],later:[],prem:{},tag:{},stu:{},dl:{},res:{},sent:{},paid:{},prize:{},ask:{},inv:{},rules:{},real:{},done:[]};
    const fp=p.fp||{},seen={};
    for(const t of p.t){if(AWARDS.includes(t.fid))continue;seen[t.fid]=(seen[t.fid]||0)+1;const k=seen[t.fid]>1?`${t.fid}~${seen[t.fid]}`:t.fid,f=facts(o,p,F,t);if(!f)continue;FEST[k]=f;T[k]=t;q[LS[t.rd]||'regs'].push(k);
      if(fp.prem&&fp.prem[k])q.prem[k]=fp.prem[k].slice();else if(t.rd==='A')q.prem[k]=['World'];if(TAG[t.tag])q.tag[k]=TAG[t.tag];if(f.stuS&&t.sec===f.stuS)q.stu[k]=1;if(t.dl)q.dl[k]=t.dl;
      const ov=(x.sh(t.fid)||{}).ov;if((ov&&ov.own||[]).some(r=>r.chg)||t.rc)q.rules[k]=1;
      const s=x.subOf(o,p,t);if(s){const st=s.st||'Planned';if(st!=='Planned'){q.sent[k]=1;q.paid[k]=x.T(s.fee)||''}const r={Offer:'yes',Accepted:'in',Declined:'pass',Rejected:'no',Withdrawn:'wd'}[st];if(r){q.res[k]=r;q.real[k]=1}if(s.kind==='Invitation')q.inv[k]=1;if(s.ask)q.ask[k]=JSON.parse(JSON.stringify(s.ask));
        if(r==='in'){const A=o.aw.filter(a=>a.fid===t.fid);if(A.some(x.qualif))q.prize[k]='won';else if(A.some(a=>!/mention|nomination|selection/i.test(a.kind||'')))q.prize[k]='other';else if(s.np)q.prize[k]='lost';if(q.prize[k])q.real['z_'+k]=1}}}
    // festivals that aren't on the list: read once, until the film, the library or the day changes
    const mk=JSON.stringify([x.today(),F,lock,(L()._data()||{}).built,L().all().length]);if(MEMO.k!==mk||MEMO.D!==L()._data()){MEMO.k=mk;MEMO.D=L()._data();MEMO.v={}}
    const LIB=[];for(const S of L().all()){if(S.status!=='active'||AWARDS.includes(S.id)||seen[S.id])continue;const own=S.ov&&S.ov.snap;let f=own?null:MEMO.v[S.id];if(!f){const sec=genSec(S,F)||((S.sections||[]).find(z=>!local(z.name,F,S))||(S.sections||[])[0]||{}).name||'';f=facts({subs:[],film:o.film},Object.assign({},p,{t:[]}),F,{id:'',fid:S.id,sec},1);if(!own)MEMO.v[S.id]=f}if(f){FEST[S.id]=f;LIB.push(S.id)}}
    // what the public has already seen, outside the festivals on this list
    o.scr.forEach(s=>{if(!s.d||s.pub==='Invite-only'||s.kind==='School'||s.kind==='Online')return;if(s.fid&&Object.keys(T).some(k=>T[k].fid===s.fid&&q.res[k]==='in'))return;const c=s.fid?x.place(s.fid):{city:s.city||s.where||'',co:/,\s*[A-Z]{2}$/.test(s.city||'')?'USA':(s.co||'USA'),n:s.where||s.city||'An earlier screening'};
      const k='scr:'+s.id,home=/usa|united states/i.test(F.country||'USA')?'USA':F.country;FEST[k]={fid:k,n:c.n,pl:{city:c.city,co:c.co},abroad:c.co!==home,na:NA.includes(c.co),eu:x.EU.includes(c.co),sc:s.d,se:s.d,dl:[],an:'',ad:s.d,na0:1,kind:'',done:1};q.done.push(k)});
    // the Student Academy Awards: entered once, on the same submissions list
    let SAA=null;const S=x.sh(SAAID);if(S){const w=x.work({subs:o.subs,film:o.film},Object.assign({},p,{t:[]}),{id:'saa',fid:SAAID,sec:((S.sections||[])[0]||{}).name||''},null),d=(w.dls||[]).slice(-1)[0],op=L().opens(SAAID,'');
      SAA={n:'Student Academy Award',by:d?d.d:'',fee:d&&d.fee||'',lc:d&&d.ref?1:0,an:w.nt||'',alc:w.ntRef?1:0,open:d&&op?`${d.d.slice(0,4)}-${String(op.mo+1).padStart(2,'0')}-${String(op.da).padStart(2,'0')}`:'',rate:S.rate?[S.rate.t,S.rate.v,S.rate.k,S.rate.y]:null,ey:w.ey};
      const s=o.subs.filter(z=>z.fid===SAAID).slice(-1)[0],won=o.aw.some(a=>a.fid===SAAID&&x.qualif(a));q.saa=won?'won':!s||(s.st||'Planned')==='Planned'?'':['Rejected','Declined','Withdrawn'].includes(s.st)?'lost':'sent';if(q.saa)q.real.saa=1}
    if(q.saa==null)q.saa='';
    const G=x.goalsOf(p);q.goals=G.g;q.extra=G.x;q.q1=fp.q1||'';q.q2=fp.q2||'';q.q3=fp.q3||'';q.save=fp.save&&q.dreams.includes(fp.save)?fp.save:'all';q.hold=+fp.hold||0;q.camp=fp.camp?1:0;q.nosub=fp.nosub?1:0;q.budget=x.cap();
    q.film={lock,rt:F.rt?F.rt/60:0,online:p.online||'',student:F.student?1:0};
    const la=o.last||{},lk=la.k&&Object.keys(T).find(k=>T[k].fid===la.k);q.lastK=lk||'';q.lastS=lk&&(q.res[lk]===la.s||/won|lost/.test(la.s))?la.s:'';
    return {o,p,F,q,FEST,T,LIB,SAA,P:engine({FEST,SAA,TODAY:x.today()})}}
  let FQ=null;const cx=()=>{if(!C){C=build();if(FQ)C.q=FQ}return C};
