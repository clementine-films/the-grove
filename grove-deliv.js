/* The Grove · Distribution · Delivery Checklist
   (agreed with Arsh Dec 8, 7:55 PM; Pocket Lawyer legal list Dec 12, 1:45 PM; mock design/delivery answered Dec 12, 5:39–5:42 PM).
   For each recipient, one list of everything they ask for, where each item comes from, and whether it is ready, sent
   and accepted. It assembles and tracks; it makes nothing and sends nothing.
   The Grove holds NOTHING made in editing or design software: assets carry their facts and a typed link or location.
   Papers made on the site are read, never retyped (Rights, Credits, Music, Clearances, People). Small issued PDFs with no
   other home (QC report, E&O certificate, title report…) upload here.
   Pages: Deliveries · Assets · Paperwork · Press Kit · Archive · Print.
   Her mock answers: recipients as cards · status dropdown · Compare kept · checks per asset · bios start with the
   director, producers and leads · Archive offers Post Schedule's named drives · the delivery paper also goes in the
   Wrap Book ZIP · every built-in item has an "i" saying what it is.
   Records (area deliv):
     dlv   {dl:[{id,n,due,fold,items:[{id,k,n,spec,src,st,rr,sub}]}], sel, tpl:[{id,n,items:[{k,n,spec}]}],
            sent:[{id,dl,d,what,how,sub,re}], as:[{id,n,cut,fmt,size,fps,au,rt,link,chk:{n,d},ck:[{id,t,on}]}],
            pw:{<key>:'need'|'hand'|'nn'}, own:[{id,n,st}], eo:{…}, pk:{…}, ar:{it:[{id,n,what,w:[],chk}]}, clr:{flag:sig}}
       item.k = built-in name key or '' (her own row); item.src = 'a:<asset id>' | 'p:<paper key>' | 'k:<press kit part>' | ''
       item.st = need | ready | sent | acc | rej (paper items read Ready by themselves once the paper is done)
     dlx~<key>  an uploaded paper {u, n, at}
   Copies to keep = Post Schedule's copies field (one number, agreed Dec 8). */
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
  const md=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):''};
  const mdS=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{month:'short',day:'numeric'}):''};
  const T=s=>String(s||'').replace(/\s+/g,' ').trim();
  const words=s=>{const t=T(s);return t?t.split(' ').length:0};
  const ms=s=>s==null||s===''?'':`${Math.floor(s/60)}:${p2(Math.round(s%60))}`;
  const ON=()=>typeof PROD!=='undefined'&&!!PROD&&!!window.GroveBoard&&GroveBoard.tool()==='deliv';
  const lvl=()=>{const h=H();return h?h.level('deliv'):'n'};
  const canEdit=()=>['e','o'].includes(lvl());
  const safe=(f,d)=>{try{const v=f();return v===undefined?d:v}catch(x){return d}};
  const doc=()=>(H()&&H().doc)||{};
  const title=()=>doc().title||(typeof PROD!=='undefined'&&PROD&&PROD.title)||'Untitled';
  const fname=l=>typeof groveFile==='function'?groveFile(l):(title()+'_'+l);
  const meName=()=>safe(()=>CFAccount.user().displayName,'')||'Me';
  let sure=null;
  function conf(b){if(!b)return true;const k=b.getAttribute('onclick');if(sure&&sure.k===k&&Date.now()-sure.at<5000){sure=null;return true}sure={k,at:Date.now()};document.querySelectorAll('.dv [data-sure]').forEach(x=>{delete x.dataset.sure;x.textContent=x.dataset.txt||x.textContent});b.dataset.txt=b.textContent;b.dataset.sure='1';b.textContent=b.classList.contains('dv-x')?'Remove?':'Remove? Click again';return false}
  function sureMark(){if(!sure||Date.now()-sure.at>=5000)return;const b=[...main.querySelectorAll('button[onclick]')].find(x=>x.getAttribute('onclick')===sure.k);if(b){b.dataset.txt=b.textContent;b.dataset.sure='1';b.textContent=b.classList.contains('dv-x')?'Remove?':'Remove? Click again'}}

  // ---------- the built-in item names (names only, no specs), each with what it is
  const G=[
    ['Picture',[['master','Screening master','The finished film file the recipient plays at a screening, made to the format they ask for.'],
      ['mezz','Mezzanine file','A high-quality master file a platform converts into its own streaming versions. Usually ProRes.'],
      ['dcp','DCP','Digital Cinema Package: the folder of files that cinemas and most festivals project from.'],
      ['textless','Textless master','The film with no titles, subtitles or other text over picture, so others can add their own.'],
      ['trailer','Trailer','A short promotional cut of the film.']]],
    ['Sound',[['stereo','Stereo mix','The final two-channel sound mix.'],
      ['m51','5.1 mix','The final surround mix (six channels) for theaters.'],
      ['me','M&E','Music and effects tracks with no dialogue, so the film can be dubbed into another language. Cheapest to make during the final mix.'],
      ['stems','Stems','The final mix split into separate dialogue, music and effects tracks.']]],
    ['Text on screen',[['sdh','SDH captions','Subtitles for the deaf and hard of hearing: the dialogue plus who is speaking and important sounds.'],
      ['cc','Closed captions','Captions a viewer can turn on or off, kept in a separate file rather than burned into the picture.'],
      ['subs','Subtitles','The dialogue translated into another language, shown on screen.'],
      ['dial','Dialogue list','Every line of dialogue with its timecode, used for subtitling and dubbing.']]],
    ['Publicity',[['poster','Poster','The film’s poster.'],
      ['keyart','Key art','The main image used across the poster, thumbnails and ads.'],
      ['stills','Stills','Photos from the film, approved for press.'],
      ['bts','Behind-the-scenes stills','Photos of the production at work, approved for press.'],
      ['syn','Synopsis','A summary of the story. Recipients often ask for set lengths.'],
      ['stmt','Director’s statement','The director’s note on why they made the film and how.'],
      ['bios','Bios','Short biographies of the director, producers and key cast and crew.'],
      ['tech','Technical sheet','The film’s facts: runtime, aspect ratio, sound, language, country, year, shooting format.'],
      ['pk','Press kit','The whole press package: text, technical sheet, credits and links to stills, poster and trailer.']]],
    ['Paper',[['credits','Final credits','The complete credit list as text.'],
      ['cue','Music cue sheet','Every piece of music in the film with its timings, writers and publishers, so performing-rights societies can pay royalties.'],
      ['mlic','Music licences','The signed sync and master licences for music the production didn’t write.'],
      ['chain','Chain of title','The papers that prove who owns the film and every right in it.'],
      ['rel','Releases & licences','Signed releases from cast and locations, and permissions for what appears on screen.'],
      ['prole','Producer Role (NYU)','NYU’s agreement between director and producer on the producer’s role.'],
      ['crew','Cast & crew list','The names and roles of everyone who worked on the film.'],
      ['qc','QC report','A technical check of the master, by a lab or the editor, listing any picture or sound faults.'],
      ['eo','E&O certificate','Proof of errors & omissions insurance, which covers claims such as copyright or defamation. Issued by the insurance broker.'],
      ['title','Title report','A search showing whether other works use the same or a similar title.'],
      ['reg','Copyright registration','The U.S. Copyright Office certificate registering the film.'],
      ['lab','Lab access letter','A letter giving the recipient access to the film’s masters held at a lab or post house.'],
      ['spot','Continuity & spotting list','A shot-by-shot record of the finished film with timecodes, dialogue and on-screen text.'],
      ['cobl','Statement of credit obligations','Every credit the production is bound by contract to give, with its wording and placement.'],
      ['ccc','Cast & crew contracts','The signed deal memos and agreements for cast and crew.'],
      ['comp','Composer agreement','The signed agreement with the composer for the score.'],
      ['rating','Rating certificate','The film’s official rating (for example from the MPA) for a release.'],
      ['origin','Certificate of origin','A document stating the film’s country of production, for festivals and foreign distribution.'],
      ['resid','Residuals statement','What is owed to union cast or crew when the film earns money from later uses.']]]];
  const NAMES=new Map();G.forEach(([g,L])=>L.forEach(([k,n,i])=>NAMES.set(k,{k,n,i,g})));
  const byName=n=>{const t=T(n).toLowerCase();for(const x of NAMES.values())if(x.n.toLowerCase()===t)return x;return null};
  const info=k=>(NAMES.get(k)||{}).i||'';

  // papers: made on the site (read) and uploaded here
  const SITE=['chain','cue','credits','rel','la','prole','crew'];
  const UP=['qc','eo','title','reg','dial','lab','spot','cobl','ccc','comp','rating','origin','resid','mlic'];
  const PNAME={la:'Location agreements'};
  const pname=k=>PNAME[k]||(NAMES.get(k)||{}).n||k;
  // the check-before-sending list each new asset starts with (recipients' published rejection reasons + always-checks)
  const CHECKS=['No burn-ins, bars, slates or watermarks','Frame rate never converted or mixed','Picture and sound in sync start to end','Not upscaled from a smaller source','Captions in sync, SDH, spelled right','Title identical on the title card, metadata and artwork','Runtime within every limit that applies','Made from the current picture lock','Audio channels mapped as the recipient asks'];
  const ARCH=[['Final master',''],['DCP','Unencrypted'],['Final mix',''],['Captions',''],['Project files',''],['Paperwork','Delivery paper']];
  const ST=[['need','Needed'],['ready','Ready'],['sent','Sent'],['acc','Accepted'],['rej','Rejected']];
  const stName=k=>(ST.find(x=>x[0]===k)||ST[0])[1];

  // ---------- record
  const BLANK=()=>({dl:[],sel:'',tpl:[],sent:[],as:[],pw:{},own:[],eo:{},pk:{},ar:{it:null},clr:{}});
  function rec(h){h=h||H();const r=h&&h.get('dlv');const o=Object.assign(BLANK(),r&&r.d?clone(r.d):{});
    if(!Array.isArray(o.ar.it))o.ar.it=ARCH.map(([n,w])=>({id:'k'+n.replace(/\W/g,''),n,what:w,w:[],chk:''}));
    o.pk=Object.assign({t:{},bios:null,tech:{},scr:[],files:[],ct:{}},o.pk);return o}
  function put(o){const h=H();if(!h||!canEdit())return false;return h.put('dlv',{t:'dlv',ar:'deliv',w:['deliv'],d:o})}
  let soonT=0;const soon=()=>{clearTimeout(soonT);soonT=setTimeout(()=>{if(ON())render()},0)};
  function mut(fn,quiet){if(!canEdit()){toast('You can view Delivery, not change it');return}const o=rec();if(fn(o)===false)return;put(o);if(!quiet)soon()}
  const fileRec=k=>{const h=H();const r=h&&h.get('dlx~'+k);return r&&r.d&&r.d.u?r.d:null};

  // ---------- what the other tools hold
  const GP=()=>window.GrovePeople;
  const people=()=>safe(()=>GP().all(),[]);
  const nameOf=p=>p?safe(()=>GP().nameOf(p),p.name||'')||p.name||'':'';
  const titles=p=>(p.roles||[]).map(r=>T(r.title)).filter(Boolean);
  const cuts=()=>{const h=H();if(!h)return [];return h.all('pcut').map(r=>Object.assign({id:r.id},r.d||{})).filter(c=>!c.x).sort((x,y)=>(x.date||'').localeCompare(y.date||'')||(x.ord||0)-(y.ord||0))};
  const locked=()=>safe(()=>GrovePost.rec().lock.on,false);
  // the current cut: the newest cut once picture is locked
  const curCut=()=>{const C=cuts();return locked()&&C.length?C[C.length-1]:null};
  const lockRt=()=>{const c=curCut()||cuts().slice(-1)[0];return c&&c.rt!=null?c.rt:null};
  const isNYU=()=>safe(()=>GroveClear.rows().some(r=>r.g==='Producer Role'),false);
  function sitePaper(k){
    if(k==='chain'){const c=safe(()=>GroveRights.cleared(),null);if(!c)return {ok:false,d:'Rights & Chain of Title',go:"GroveShell.tool('rights','Chain')",home:'Rights & Chain of Title'};return {ok:c.open===0,d:c.line,go:"GroveShell.tool('rights','Chain')",home:'Rights & Chain of Title'}}
    if(k==='cue'){const F=safe(()=>GroveMusic.facts(),[])||[];const s=F.find(x=>x.cues>0);const go="GroveShell.tool('clear','Music')";if(!s)return {ok:false,d:'No cues yet',go,home:'Clearances › Music'};return {ok:!s.stale&&!s.gaps,d:`${s.cues} cue${s.cues===1?'':'s'}${s.stale?' · out of date':''}${s.gaps?' · '+s.gaps+' missing a length or use':''}${s.sent?' · sent':''}`,go,home:'Clearances › Music'}}
    if(k==='credits'){const f=safe(()=>GroveCredits.facts(),null);const go="GroveShell.tool('credits','Sign-Off')";if(!f||!f.lines)return {ok:false,d:'No credit list yet',go,home:'Credits'};return {ok:!!f.locked,d:f.locked?`v${f.version} signed by producer and director`:'Not signed yet',go,home:'Credits'}}
    if(k==='rel'||k==='la'||k==='prole'){const R=(safe(()=>GroveClear.rows(),[])||[]).filter(r=>!r.nn);const go=k==='la'?"GroveShell.tool('loc','Shooting Locations')":"GroveShell.tool('clear','Releases')";
      if(k==='prole'){const r=R.find(x=>x.g==='Producer Role');if(!r)return null;return {ok:(+r.st||1)>=3,d:(+r.st||1)>=3?'Signed':(+r.st||1)===2?'Sent':'Not sent',go,home:'Clearances & Releases'}}
      const L=k==='la'?R.filter(r=>r.g==='Locations'):R.filter(r=>['Cast','Day Players','Background'].includes(r.g));
      const I=k==='rel'?(safe(()=>GroveClear.items(),[])||[]).filter(c=>!c.nn&&c.kind!=='Music'):[];
      const n=L.length+I.length,done=L.filter(r=>(+r.st||1)>=3).length+I.filter(c=>c.st1>=3).length;
      if(!n)return {ok:false,d:k==='la'?'No location agreements':'Nothing yet',go,home:k==='la'?'Locations':'Clearances & Releases'};
      return {ok:done===n,d:`${done} of ${n} ${k==='la'?'signed':'signed or cleared'}`,go,home:k==='la'?'Locations':'Clearances & Releases'}}
    if(k==='crew'){const n=people().filter(p=>nameOf(p)).length;return {ok:n>0,d:n?`${n} people`:'No one in People',go:"GroveShell.tool('people','Roster')",home:'People'}}
    return null}
  const regOn=()=>{const h=H();const r=h&&h.get('rts');return !!(r&&r.d&&(r.d.reg||[]).some(x=>x.k==='reg'&&T(x.no)))};
  function upPaper(o,k){const f=fileRec(k);let s=o.pw[k]||'nn';if(f)s='hand';if(k==='reg'&&regOn())s='hand';return {st:s,f,ok:s==='hand'}}
  function paperOf(o,k){if(SITE.includes(k))return sitePaper(k);if(UP.includes(k)){const u=upPaper(o,k);return {ok:u.ok,d:u.st==='hand'?'In hand':u.st==='need'?'Needed':'Not needed',home:'Paperwork',go:"GroveDeliv.go('Paperwork')"}}
    const w=o.own.find(x=>'o'+x.id===k);if(w){const f=fileRec('o'+w.id);return {ok:!!f,d:f?'In hand':'Not in hand',home:'Paperwork',go:"GroveDeliv.go('Paperwork')"}}return null}
  // press kit parts
  const PKP=[['log','Logline'],['syS','Short synopsis'],['syL','Long synopsis'],['stmt','Director’s statement'],['bios','Bios'],['tech','Technical sheet'],['cred','Credit block'],['files','Stills & files'],['pk','Whole press kit']];
  function pkOk(o,k){const t=o.pk.t||{};if(['log','syS','syL','stmt'].includes(k))return !!T(t[k]);if(k==='bios')return bios(o).some(b=>T(b.t));if(k==='tech')return Object.values(techVals(o)).filter(Boolean).length>=4;if(k==='cred')return !!safe(()=>GroveCredits.facts().lines,0);if(k==='files')return (o.pk.files||[]).some(f=>T(f.link));return !!T(t.log)&&!!T(t.syS)}
  const asset=(o,id)=>o.as.find(x=>x.id===id)||null;
  function srcInfo(o,src){if(!src)return null;const [t,id]=[src[0],src.slice(2)];
    if(t==='a'){const x=asset(o,id);return x?{t,n:x.n||'Asset',d:[x.cut?cutName(x.cut):'',x.fmt].filter(Boolean).join(' · '),x,go:`GroveDeliv.asel(${a(id)})`}:null}
    if(t==='p'){const p=paperOf(o,id);return p?{t,n:pname(id)==='Releases & licences'?'Releases & licences':pname(id),d:p.d,ok:p.ok,go:p.go,home:p.home}:null}
    if(t==='k'){const p=PKP.find(x=>x[0]===id);return p?{t,n:'Press Kit · '+p[1],ok:pkOk(o,id),go:"GroveDeliv.go('Press Kit')"}:null}return null}
  const cutName=id=>{const c=cuts().find(x=>x.id===id);return c?c.n:(String(id).startsWith('t:')?id.slice(2):'')};
  // a new item's starting source
  const AS_RE={master:/master/i,mezz:/mezz|master/i,dcp:/dcp/i,textless:/textless/i,trailer:/trailer/i,stereo:/stereo|mix/i,m51:/5\.1/i,me:/m ?& ?e|m&e/i,stems:/stem/i,sdh:/caption|sdh/i,cc:/caption/i,subs:/subtitle/i,poster:/poster/i,keyart:/key art|poster/i,stills:/still/i,bts:/behind/i};
  const PK_OF={syn:'k:syS',stmt:'k:stmt',bios:'k:bios',tech:'k:tech',pk:'k:pk'};
  function guess(o,k){if(PK_OF[k])return PK_OF[k];if(SITE.includes(k)||UP.includes(k)){if(k==='prole'&&!isNYU())return '';return 'p:'+k}
    if(AS_RE[k]){const x=o.as.find(z=>AS_RE[k].test(z.n||''));return x?'a:'+x.id:''}return ''}
  // what an item's status reads as: papers and press kit parts show Ready by themselves once done
  function stOf(o,it){if(it.st&&it.st!=='need')return it.st;const s=srcInfo(o,it.src);if(s&&(s.t==='p'||s.t==='k')&&s.ok)return 'ready';return 'need'}

  // ---------- problems (red edge): reason, fix, clear
  function assetFlags(o,x){const F=[];const cc=curCut();
    if(!T(x.link))F.push({key:'nl:'+x.id,sig:'1',t:'Link or location missing',fix:'Assets',go:`GroveDeliv.asel(${a(x.id)})`});
    if(cc&&x.cut&&x.cut!==cc.id&&!String(x.cut).startsWith('t:'))F.push({key:'old:'+x.id,sig:cc.id,t:`Made from ${cutName(x.cut)||'an older cut'} · the lock is now ${cc.n}`,fix:'Assets',go:`GroveDeliv.asel(${a(x.id)})`});
    if(/caption|sdh|subtitle/i.test(x.n||'')&&T(x.fps)){const m=o.as.find(z=>/master|dcp|mezz/i.test(z.n||'')&&T(z.fps)&&(!x.cut||z.cut===x.cut));if(m&&T(m.fps)!==T(x.fps))F.push({key:'fps:'+x.id,sig:m.fps+'|'+x.fps,t:`Frame rate ${x.fps} differs from ${m.n} (${m.fps})`,fix:'Assets',go:`GroveDeliv.asel(${a(x.id)})`})}
    return F.filter(f=>o.clr[f.key]!==f.sig)}
  function itemFlags(o,it){const F=[];const s=srcInfo(o,it.src);
    if(s&&s.t==='a')assetFlags(o,s.x).forEach(f=>F.push(Object.assign({},f,{key:it.id+':'+f.key})));
    if(!it.src&&['me','textless','stems'].includes(it.k)&&stOf(o,it)==='need')F.push({key:it.id+':none',sig:'1',t:'Nobody has made this yet. It’s cheapest during the final mix and color.',fix:'Assets',go:"GroveDeliv.go('Assets')"});
    if(it.src&&!s)F.push({key:it.id+':gone',sig:it.src,t:'What this came from was removed',fix:'',go:''});
    return F.filter(f=>o.clr[f.key]!==f.sig)}

  // ---------- page state
  let selLocal='';
  let why=new Set(),fold={},newOn=false,newSel={},newOwn=[],newTpl='',newN='',newDue='',tip='',aSel=null,cmp=false,dlMenu=false,bioEd=null;
  const btn=(l,on,o)=>`<button type="button" class="dv-btn${o&&o.or?' o':''}${o&&o.s?' s':''}" ${o&&o.dis?'disabled':''} ${o&&o.al?`aria-label="${e(o.al)}"`:''} onclick="${on}">${l}</button>`;
  const top=(h1,right)=>`<div class="dv-top"><h1>${h1}</h1><div class="sp">${right||''}</div></div>`;
  const grp=(key,t,cnt,body,dflt)=>{const op=key in fold?fold[key]:dflt;return `<details class="dv-g" ${op?'open':''} ontoggle="GroveDeliv.fold(${a(key)},this.open)"><summary><span class="car">›</span><b>${t}</b><span class="cnt">${e(cnt)}</span></summary>${body}</details>`};
  const dis=()=>canEdit()?'':'disabled';
  const inp=(al,v,on,o)=>`<input class="dv-in${o&&o.cls?' '+o.cls:''}" aria-label="${e(al)}" ${o&&o.type?`type="${o.type}"`:''} ${o&&o.list?`list="${o.list}"`:''} ${o&&o.ph?`placeholder="${e(o.ph)}"`:''} value="${e(v??'')}" ${dis()} onchange="${on}">`;
  const sel=(al,v,opts,on,cls)=>`<select class="dv-in${cls?' '+cls:''}" aria-label="${e(al)}" ${dis()} onchange="${on}">${opts.map(x=>{const [k,l]=Array.isArray(x)?x:[x,x];return `<option value="${e(k)}" ${k===v?'selected':''}>${e(l)}</option>`}).join('')}</select>`;
  const fl=(l,c)=>`<label class="dv-f"><span>${l}</span>${c}</label>`;
  const iBtn=(k,n)=>info(k)?`<button type="button" class="dv-i${tip===k?' on':''}" aria-label="What is ${e(n)}" onclick="event.preventDefault();event.stopPropagation();GroveDeliv.tip(${a(k)})">i</button>`:'';
  const tipBox=k=>tip===k&&info(k)?`<div class="dv-tip">${e(info(k))}</div>`:'';
  const clearedH=()=>{const c=safe(()=>GroveRights.cleared(),null);if(!c)return '';return `<div class="dv-cf"><span class="dv-cfl">Cleared for</span><button type="button" class="dv-cfb" onclick="GroveShell.tool('rights','Chain')">${e(c.w)}</button>${c.open?`<span class="dv-op">${c.open} item${c.open===1?'':'s'} open</span>`:''}</div>`};
  const stSel=(o,it)=>{const s=stOf(o,it);return `<select class="dv-st ${s}" aria-label="Status" ${dis()} onchange="GroveDeliv.iset(${a(it.id)},'st',this.value)">${ST.map(([k,l])=>`<option value="${k}" ${k===s?'selected':''}>${l}</option>`).join('')}</select>`};
  function srcOpts(o){const out=[['','—']];
    o.as.forEach(x=>out.push(['a:'+x.id,'Asset · '+(x.n||'Asset')]));
    SITE.forEach(k=>{if(sitePaper(k))out.push(['p:'+k,pname(k)])});UP.forEach(k=>out.push(['p:'+k,pname(k)]));o.own.forEach(w=>out.push(['p:o'+w.id,T(w.n)||'Paper']));
    PKP.forEach(([k,n])=>out.push(['k:'+k,'Press Kit · '+n]));return out}

  // ---------- Deliveries
  function delivHTML(){const o=rec(),ed=canEdit();if(newOn)return newHTML(o);
    const D=o.dl.find(x=>x.id===selId(o))||o.dl[0];
    const card=d=>{const its=d.items;const rd=its.filter(it=>['ready','sent','acc'].includes(stOf(o,it))).length;const fx=its.reduce((s,it)=>s+itemFlags(o,it).length,0);
      return `<button type="button" class="dv-card${D&&d.id===D.id?' on':''}" onclick="GroveDeliv.pick(${a(d.id)})"><b>${e(d.n||'Delivery')}</b>${d.due?`<span>Due ${e(md(d.due))}</span>`:''}<span>${rd} of ${its.length} ready</span>${fx?`<em>${fx} to fix</em>`:''}</button>`};
    let h=top('Deliveries',o.dl.length>1||cmp?btn(cmp?'Close compare':'Compare','GroveDeliv.cmp()'):'')+clearedH();
    if(cmp&&o.dl.length)return h+compareHTML(o);
    h+=`<div class="dv-list">${o.dl.map(card).join('')}${ed?`<button type="button" class="dv-card add" onclick="GroveDeliv.newOpen()">+ Delivery</button>`:''}</div>`;
    h+=`<select class="dv-in dv-dpick" aria-label="Delivery" onchange="GroveDeliv.pick(this.value)">${o.dl.map(d=>`<option value="${e(d.id)}" ${D&&d.id===D.id?'selected':''}>${e(d.n||'Delivery')}${d.due?' · due '+e(mdS(d.due)):''}</option>`).join('')}</select>`;
    if(!D)return h+`<div class="dv-empty">No deliveries yet.</div>`;
    h+=`<div class="dv-hd"><div class="dv-ht"><input class="dv-nm" aria-label="Recipient" value="${e(D.n)}" ${dis()} onchange="GroveDeliv.dset(${a(D.id)},'n',this.value)"><div class="dv-meta"><label>Due ${inp('Due',D.due,`GroveDeliv.dset(${a(D.id)},'due',this.value)`,{type:'date'})}</label><label>Recipient folder ${inp('Recipient folder',D.fold,`GroveDeliv.dset(${a(D.id)},'fold',this.value)`,{ph:'Link or location',cls:'w'})}</label>${T(D.fold)&&/^https?:/i.test(T(D.fold))?`<a class="dv-a" href="${e(T(D.fold))}" target="_blank" rel="noopener">Open</a>`:''}</div></div>
      <div class="dv-ha">${ed?btn('Save as template',`GroveDeliv.tplSave(${a(D.id)})`):''}<div class="dv-dd">${btn('Download ▾','GroveDeliv.dlm()',{or:1})}${dlMenu?`<div class="dv-ddm">${btn('Checklist · PDF',`GroveDeliv.print('list',${a(D.id)})`)}${btn('Delivery paper · PDF',`GroveDeliv.print('paper',${a(D.id)})`)}${btn('Delivery paper · ZIP',`GroveDeliv.zip(${a(D.id)})`)}</div>`:''}</div>${ed?`<button type="button" class="dv-x" aria-label="Remove delivery" onclick="GroveDeliv.ddel(${a(D.id)},this)">✕</button>`:''}</div></div>`;
    const opts=srcOpts(o);
    const rows=D.items.map(it=>{const F=itemFlags(o,it);const s=srcInfo(o,it.src);const op=why.has(it.id);const st=stOf(o,it);
      let r=`<tr class="dv-r"><td class="dv-e${F.length?' bad':''}" ${F.length?`onclick="GroveDeliv.why(${a(it.id)})" title="What’s wrong"`:''}></td><td class="dv-w"><span class="dv-wn">${it.k?`<b>${e(it.n)}</b>${iBtn(it.k,it.n)}`:inp('Item',it.n,`GroveDeliv.iset(${a(it.id)},'n',this.value)`,{cls:'b'})}</span>${tipBox(it.k)}</td>
        <td>${inp('Their requirement',it.spec,`GroveDeliv.iset(${a(it.id)},'spec',this.value)`,{ph:'Requirement',cls:'rq'})}</td>
        <td class="dv-src">${sel('Comes from',it.src||'',opts,`GroveDeliv.iset(${a(it.id)},'src',this.value)`)}${s&&s.d?`<button type="button" class="dv-sd" onclick="${e(s.go)}">${e(s.d)}</button>`:''}</td>
        <td>${stSel(o,it)}</td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove item" onclick="GroveDeliv.idel(${a(it.id)},this)">✕</button>`:''}</td></tr>`;
      if(st==='rej')r+=`<tr class="dv-rj"><td></td><td colspan="5"><div class="dv-rjw">${fl('Reason',inp('Rejection reason',it.rr,`GroveDeliv.iset(${a(it.id)},'rr',this.value)`))}${fl('Submission',inp('Submission',it.sub,`GroveDeliv.iset(${a(it.id)},'sub',this.value)`,{ph:'1'}))}</div></td></tr>`;
      if(F.length&&(op||why.has('*')))r+=F.map(f=>`<tr class="dv-why"><td colspan="6"><b>Check</b><span>${e(f.t)}</span>${f.go?btn('Open in '+e(f.fix),e(f.go),{s:1}):''}${ed?btn('Clear',`GroveDeliv.clear(${a(f.key)},${a(f.sig)})`,{s:1}):''}</td></tr>`).join('');
      return r}).join('');
    const nm=[...NAMES.values()].filter(x=>!D.items.some(it=>it.k===x.k));
    h+=`<table class="dv-t"><colgroup><col style="width:8px"><col style="width:22%"><col><col style="width:27%"><col style="width:118px"><col style="width:34px"></colgroup><thead><tr><th></th><th>Item</th><th>Their requirement</th><th>Comes from</th><th>Status</th><th></th></tr></thead><tbody>${rows||''}
      ${ed?`<tr class="dv-addr"><td></td><td colspan="5"><input class="dv-in add" list="dvNames" aria-label="Add an item" placeholder="+ Item" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.iadd(${a(D.id)},this.value)"><datalist id="dvNames">${nm.map(x=>`<option value="${e(x.n)}">`).join('')}</datalist></td></tr>`:''}</tbody></table>`;
    // sent log
    const S=o.sent.filter(x=>x.dl===D.id);
    h+=grp('sent:'+D.id,'Sent log',String(S.length),`<table class="dv-t dv-ed"><colgroup><col style="width:140px"><col><col style="width:22%"><col style="width:90px"><col style="width:22%"><col style="width:34px"></colgroup><thead><tr><th>Date</th><th>What</th><th>How</th><th>Submission</th><th>Reply</th><th></th></tr></thead><tbody>${S.map(x=>`<tr class="dv-r"><td>${inp('Sent on',x.d,`GroveDeliv.sset(${a(x.id)},'d',this.value)`,{type:'date'})}</td><td>${inp('What was sent',x.what,`GroveDeliv.sset(${a(x.id)},'what',this.value)`,{cls:'b'})}</td><td>${inp('How',x.how,`GroveDeliv.sset(${a(x.id)},'how',this.value)`,{ph:'Folder, email, portal…'})}</td><td>${inp('Submission number',x.sub,`GroveDeliv.sset(${a(x.id)},'sub',this.value)`)}</td><td>${inp('Reply',x.re,`GroveDeliv.sset(${a(x.id)},'re',this.value)`)}</td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove send" onclick="GroveDeliv.sdel(${a(x.id)},this)">✕</button>`:''}</td></tr>`).join('')}
      ${ed?`<tr class="dv-addr"><td colspan="6"><input class="dv-in add" aria-label="Log a send" placeholder="+ Log a send" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.sadd(${a(D.id)},this.value)"></td></tr>`:''}</tbody></table>`,S.length>0);
    return h}
  function newHTML(o){const tp=o.tpl.find(x=>x.id===newTpl);
    let h=top('New delivery',btn('Cancel','GroveDeliv.newClose()'))+`<div class="dv-new"><div class="dv-g3">${fl('Recipient',`<input class="dv-in" id="dvNewN" aria-label="Recipient" placeholder="Festival, school, distributor…" value="${e(newN)}" oninput="GroveDeliv.newSet('n',this.value)">`)}${fl('Due',`<input class="dv-in" type="date" aria-label="Due" value="${e(newDue)}" onchange="GroveDeliv.newSet('due',this.value)">`)}${fl('Start from',`<span class="dv-sf"><select class="dv-in" aria-label="Start from" onchange="GroveDeliv.newTpl(this.value)"><option value="">Blank</option>${o.tpl.map(t=>`<option value="${e(t.id)}" ${t.id===newTpl?'selected':''}>${e(t.n)}</option>`).join('')}</select>${tp?`<button type="button" class="dv-x" aria-label="Delete template" onclick="GroveDeliv.tplDel(${a(tp.id)},this)">✕</button>`:''}</span>`)}</div>`;
    for(const [g,L] of G){const vis=L.filter(([k])=>k!=='prole'||isNYU());h+=`<div class="dv-grp"><h5>${e(g)}</h5><div class="dv-cks">${vis.map(([k,n])=>`<span class="dv-ck"><label><input type="checkbox" ${newSel[k]?'checked':''} onchange="GroveDeliv.newTick(${a(k)},this.checked)"> ${e(n)}</label>${iBtn(k,n)}</span>`).join('')}</div>${vis.some(([k])=>tip===k)?tipBox(tip):''}</div>`}
    h+=`<div class="dv-grp"><div class="dv-cks">${newOwn.map((n,i)=>`<span class="dv-chip">${e(n)}<button type="button" class="dv-x" aria-label="Remove ${e(n)}" onclick="GroveDeliv.newOwnDel(${i})">✕</button></span>`).join('')}<input class="dv-in add" aria-label="Your own item" placeholder="+ Your own item" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.newOwn(this.value)"></div></div>
      <div class="dv-add">${btn('Create delivery','GroveDeliv.create()',{or:1})}</div></div>`;
    return h}
  function compareHTML(o){const D=o.dl;const keys=[];const seen=new Set();D.forEach(d=>d.items.forEach(it=>{const k=it.k||'own:'+T(it.n).toLowerCase();if(!seen.has(k)){seen.add(k);keys.push({k,n:it.n})}}));
    const cell=(d,k)=>{const it=d.items.find(x=>(x.k||'own:'+T(x.n).toLowerCase())===k);return it?(T(it.spec)||'Asked'):''};
    return `<div class="dv-ox"><table class="dv-t dv-cmp" style="min-width:${300+D.length*200}px"><thead><tr><th>Item</th>${D.map(d=>`<th>${e(d.n)}</th>`).join('')}<th>Versions</th></tr></thead><tbody>${keys.map(x=>{const v=new Set(D.map(d=>cell(d,x.k)).filter(Boolean).map(s=>s.toLowerCase()));const n=v.size;
      return `<tr class="dv-r"><td><b>${e(x.n)}</b></td>${D.map(d=>`<td>${e(cell(d,x.k))||'—'}</td>`).join('')}<td class="dv-v${n>1?' hi':''}">${n}</td></tr>`}).join('')}</tbody></table></div>`}

  // ---------- Assets
  function assetsHTML(){const o=rec(),ed=canEdit();const C=cuts();const x=o.as.find(z=>z.id===aSel);
    const facts=z=>[z.fmt,z.size,T(z.fps)?z.fps+' fps':'',z.au,z.rt!=null&&z.rt!==''?ms(z.rt):''].filter(Boolean).join(' · ');
    const rows=o.as.map(z=>{const F=assetFlags(o,z);return `<tr class="dv-r${z.id===aSel?' on':''}" onclick="GroveDeliv.asel(${a(z.id)},event)"><td class="dv-e${F.length?' bad':''}"></td><td><b>${e(z.n||'Asset')}</b><div class="dv-d">${e(z.cut?cutName(z.cut):'')}</div></td><td>${e(facts(z))}</td><td class="dv-lk">${T(z.link)?(/^https?:/i.test(T(z.link))?`<a class="dv-a" href="${e(T(z.link))}" target="_blank" rel="noopener">${e(T(z.link))}</a>`:e(T(z.link))):''}</td><td>${z.chk&&z.chk.d?`${e(z.chk.n)} · ${e(mdS(z.chk.d))}`:''}</td></tr>`}).join('');
    let h=top('Assets');
    const list=`<table class="dv-t dv-as"><colgroup><col style="width:8px"><col style="width:22%"><col><col style="width:30%"><col style="width:120px"></colgroup><thead><tr><th></th><th>Asset · cut</th><th>Facts</th><th>Where it lives</th><th>Checked</th></tr></thead><tbody>${rows||`<tr><td></td><td colspan="4" class="dv-empty">No assets yet.</td></tr>`}
      ${ed?`<tr class="dv-addr"><td></td><td colspan="4"><input class="dv-in add" aria-label="Add an asset" placeholder="+ Asset" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.aadd(this.value)"></td></tr>`:''}</tbody></table>`;
    let pn='';if(x){const F=assetFlags(o,x);const used=o.dl.flatMap(d=>d.items.filter(it=>it.src==='a:'+x.id).map(it=>`${d.n} · ${it.n}`));const nOk=x.ck.filter(c=>c.on).length;
      pn=`<div class="dv-p"><div class="dv-ph"><input class="dv-nm s" aria-label="Asset name" value="${e(x.n)}" ${dis()} onchange="GroveDeliv.aset(${a(x.id)},'n',this.value)"><button type="button" class="dv-x" aria-label="Close" onclick="GroveDeliv.asel(null)">✕</button></div>
        ${F.length?`<div class="dv-pf">${F.map(f=>`<div><b>Check</b> ${e(f.t)}${ed?` ${btn('Clear',`GroveDeliv.clear(${a(f.key)},${a(f.sig)})`,{s:1})}`:''}</div>`).join('')}</div>`:''}
        <div class="dv-g2">${fl('Cut',sel('Cut',x.cut||'',[['','—'],...C.map(c=>[c.id,c.n+(c.date?' · '+mdS(c.date):'')])],`GroveDeliv.aset(${a(x.id)},'cut',this.value)`))}${fl('Format',inp('Format',x.fmt,`GroveDeliv.aset(${a(x.id)},'fmt',this.value)`,{}))}
          ${fl('Size',inp('Size',x.size,`GroveDeliv.aset(${a(x.id)},'size',this.value)`,{}))}${fl('Frame rate',inp('Frame rate',x.fps,`GroveDeliv.aset(${a(x.id)},'fps',this.value)`,{}))}
          ${fl('Audio',inp('Audio',x.au,`GroveDeliv.aset(${a(x.id)},'au',this.value)`,{}))}${fl('Runtime (min:sec)',inp('Runtime',ms(x.rt),`GroveDeliv.aset(${a(x.id)},'rt',this.value)`,{}))}
          <div class="full">${fl('Where it lives',inp('Where it lives',x.link,`GroveDeliv.aset(${a(x.id)},'link',this.value)`,{ph:'Link or location'}))}</div>
          <div class="full dv-chkr">${x.chk&&x.chk.d?`<span>Checked by <b>${e(x.chk.n)}</b> · ${e(md(x.chk.d))}</span>`:''}${ed?btn(x.chk&&x.chk.d?'Checked again':'Mark checked',`GroveDeliv.achk(${a(x.id)})`,{s:1}):''}</div></div>
        <details class="dv-pd" open><summary>Check before sending · ${nOk} of ${x.ck.length}</summary><div class="dv-cl">${x.ck.map(c=>`<span class="dv-clr"><label><input type="checkbox" ${c.on?'checked':''} ${dis()} onchange="GroveDeliv.ck(${a(x.id)},${a(c.id)},this.checked)"> <span>${e(c.t)}${/runtime/i.test(c.t)&&x.rt!=null&&x.rt!==''?` (${ms(x.rt)})`:''}</span></label>${ed?`<button type="button" class="dv-x" aria-label="Remove check" onclick="GroveDeliv.ckdel(${a(x.id)},${a(c.id)})">✕</button>`:''}</span>`).join('')}
          ${ed?`<input class="dv-in add" aria-label="Add a check" placeholder="+ Check" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.ckadd(${a(x.id)},this.value)">`:''}</div></details>
        ${used.length?`<details class="dv-pd"><summary>Used in · ${used.length}</summary><div class="dv-cl">${used.map(u=>`<span>${e(u)}</span>`).join('')}</div></details>`:''}
        ${ed?`<div class="dv-pa"><button type="button" class="dv-btn s" onclick="GroveDeliv.adel(${a(x.id)},this)">Remove asset</button></div>`:''}</div>`}
    return h+`<div class="dv-two${x?' has':''}"><div class="dv-tw">${list}</div>${pn}</div>`}

  // ---------- Paperwork
  function paperHTML(){const o=rec(),ed=canEdit();
    const site=SITE.map(k=>[k,sitePaper(k)]).filter(x=>x[1]);
    const sRows=site.map(([k,p])=>`<tr class="dv-r"><td class="dv-e"></td><td><b>${e(pname(k))}</b>${iBtn(k,pname(k))}${tipBox(k)}</td><td><button type="button" class="dv-a" onclick="${e(p.go)}">${e(p.home)}</button></td><td><span class="dv-tag ${p.ok?'ok':'no'}">${p.ok?'Ready':'Not ready'}</span></td><td>${e(p.d)}</td></tr>`).join('');
    const upCell=k=>{const f=fileRec(k);if(f)return `<span class="dv-file"><button type="button" class="dv-a" onclick="GroveDeliv.view(${a(k)})">${e(f.n||'Paper')}</button>${ed?`<button type="button" class="dv-x" aria-label="Remove the paper" onclick="GroveDeliv.unfile(${a(k)},this)">✕</button>`:''}</span>`;return ed?btn('Upload',`GroveDeliv.upload(${a(k)})`,{s:1}):''};
    const order=[...UP].sort((x,y)=>{const r=s=>s==='need'?0:s==='hand'?1:2;return r(upPaper(o,x).st)-r(upPaper(o,y).st)});
    const uRows=order.map(k=>{const u=upPaper(o,k);const regC=k==='reg'&&regOn();return `<tr class="dv-r"><td class="dv-e"></td><td><b>${e(pname(k))}</b>${iBtn(k,pname(k))}${tipBox(k)}</td><td>${regC?`<button type="button" class="dv-a" onclick="GroveShell.tool('rights','Registrations')">Rights › Registrations</button>`:upCell(k)}</td><td>${u.f||regC?`<span class="dv-tag ok">In hand</span>`:`<select class="dv-in dv-ps ${u.st}" aria-label="${e(pname(k))} status" ${dis()} onchange="GroveDeliv.pw(${a(k)},this.value)"><option value="need" ${u.st==='need'?'selected':''}>Needed</option><option value="hand" ${u.st==='hand'?'selected':''}>In hand</option><option value="nn" ${u.st==='nn'?'selected':''}>Not needed</option></select>`}</td><td></td></tr>`}).join('');
    const ownRows=o.own.map(w=>`<tr class="dv-r"><td class="dv-e"></td><td>${inp('Paper',w.n,`GroveDeliv.oset(${a(w.id)},this.value)`,{cls:'b'})}</td><td>${upCell('o'+w.id)}</td><td>${fileRec('o'+w.id)?'<span class="dv-tag ok">In hand</span>':'<span class="dv-tag no">Not in hand</span>'}</td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove paper" onclick="GroveDeliv.odel(${a(w.id)},this)">✕</button>`:''}</td></tr>`).join('');
    const COLS='<colgroup><col style="width:8px"><col style="width:28%"><col style="width:26%"><col style="width:140px"><col></colgroup>';
    const nNeed=UP.filter(k=>upPaper(o,k).st==='need').length;
    let h=top('Paperwork',btn('Paperwork index · PDF',"GroveDeliv.print('pw')"));
    h+=grp('pw:site','From the site',String(site.length),`<table class="dv-t">${COLS}<tbody>${sRows}</tbody></table>`,true);
    h+=grp('pw:up','Uploaded here',nNeed?`${nNeed} needed`:String(UP.filter(k=>upPaper(o,k).st==='hand').length+o.own.length),`<table class="dv-t">${COLS}<tbody>${uRows}${ownRows}${ed?`<tr class="dv-addr"><td></td><td colspan="4"><input class="dv-in add" aria-label="Add a paper" placeholder="+ Paper" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.oadd(this.value)"></td></tr>`:''}</tbody></table>`,true);
    const eoS=upPaper(o,'eo').st;
    if(eoS!=='nn'){const E=o.eo||{};const f=(k,l)=>fl(l,inp(l,E[k],`GroveDeliv.eo('${k}',this.value)`));
      h+=grp('pw:eo','E&amp;O',eoS==='hand'?'In hand':'Needed',`<div class="dv-g4">${f('ins','Insurer')}${f('nmd','Named insured')}${f('add','Additional insureds')}${f('lim','Limit per claim / aggregate')}${f('ded','Deductible')}${f('term','Term')}${f('terr','Territory')}${fl('Certificate',upCell('eo'))}</div>`,true)}
    return h}

  // ---------- Press Kit
  const TECH=[['rt','Runtime'],['ar','Aspect ratio'],['snd','Sound'],['lang','Language'],['ctry','Country'],['yr','Year'],['fmt','Shot on']];
  function techAuto(k){if(k==='rt'){const r=lockRt();const c=safe(()=>GroveCredits.length(),null);return r!=null?ms(r):''}if(k==='yr'){const y=safe(()=>GroveRights.firstYear(),null);return String(y||new Date().getFullYear())}return ''}
  function techVals(o){const t=o.pk.tech||{};const out={};TECH.forEach(([k])=>out[k]=k in t?t[k]:techAuto(k));return out}
  function bios(o){if(Array.isArray(o.pk.bios))return o.pk.bios;const P=people();const out=[];const add=(p,r)=>{if(p&&nameOf(p)&&!out.some(b=>b.pid===p.id))out.push({id:'b'+p.id,pid:p.id,n:nameOf(p),r,t:''})};
    P.filter(p=>p.kind==='crew'&&titles(p).some(t=>/^director$/i.test(t))).forEach(p=>add(p,'Director'));
    P.filter(p=>p.kind==='crew'&&titles(p).some(t=>/^(co-?)?producer$/i.test(t))).forEach(p=>add(p,titles(p).find(t=>/producer/i.test(t))));
    P.filter(p=>p.kind==='cast'&&nameOf(p)).slice(0,2).forEach(p=>add(p,safe(()=>{const c=CAST[p.ck]||{};return T(c.ch||c.name||'').toLowerCase().replace(/(^|[\s\-'(])([a-z])/g,(m,b,c2)=>b+c2.toUpperCase())},'')||'Cast'));return out}
  function pkHTML(){const o=rec(),ed=canEdit();const t=o.pk.t||{};const B=bios(o);const tv=techVals(o);
    const tx=(k,l,rows)=>`<div class="dv-tx"><label for="dvT${k}">${l}</label><textarea id="dvT${k}" rows="${rows}" aria-label="${e(l)}" ${dis()} oninput="this.nextElementSibling.textContent=GroveDeliv.wc(this.value)" onchange="GroveDeliv.pkt('${k}',this.value)">${e(t[k]||'')}</textarea><span class="dv-wc">${words(t[k])} words</span></div>`;
    const TX=[['log','Logline',2],['syS','Short synopsis',3],['syL','Long synopsis',6],['stmt','Director’s statement',5]];
    let h=top('Press Kit',btn('PDF',"GroveDeliv.print('pk')")+btn('Word','GroveDeliv.pkWord()'));
    h+=grp('pk:t','Text',`${TX.filter(x=>T(t[x[0]])).length} of 4`,TX.map(x=>tx(...x)).join(''),true);
    h+=grp('pk:b','Bios',`${B.filter(b=>T(b.t)).length} of ${B.length}`,`<table class="dv-t dv-ed"><colgroup><col style="width:8px"><col style="width:22%"><col style="width:18%"><col><col style="width:34px"></colgroup><tbody>${B.map(b=>`<tr class="dv-r"><td class="dv-e"></td><td><b>${e(b.n)}</b></td><td>${inp('Role',b.r,`GroveDeliv.bset(${a(b.id)},'r',this.value)`)}</td><td><textarea class="dv-in" rows="${T(b.t)?3:1}" aria-label="Bio of ${e(b.n)}" placeholder="Bio" ${dis()} onchange="GroveDeliv.bset(${a(b.id)},'t',this.value)">${e(b.t||'')}</textarea></td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove bio" onclick="GroveDeliv.bdel(${a(b.id)},this)">✕</button>`:''}</td></tr>`).join('')}
      ${ed?`<tr class="dv-addr"><td></td><td colspan="4"><input class="dv-in add" list="dvPeople" aria-label="Add a bio" placeholder="+ Person from People" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.badd(this.value)"><datalist id="dvPeople">${people().filter(p=>nameOf(p)&&!B.some(b=>b.pid===p.id)).map(p=>`<option value="${e(nameOf(p))}">`).join('')}</datalist></td></tr>`:''}</tbody></table>`,true);
    h+=grp('pk:tech','Technical sheet',String(Object.values(tv).filter(Boolean).length),`<div class="dv-g4">${TECH.map(([k,l])=>fl(l,inp(l,tv[k],`GroveDeliv.tech('${k}',this.value)`))).join('')}</div>`,false);
    const ct=safe(()=>GroveCredits.plainText(),'')||'';
    h+=grp('pk:cr','Credit block',ct?'from Credits':'none',ct?`<pre class="dv-pre">${e(ct.split('\n').slice(0,40).join('\n'))}${ct.split('\n').length>40?'\n…':''}</pre>`:`<div class="dv-pad"><button type="button" class="dv-a" onclick="GroveShell.tool('credits','Credit List')">Credits</button></div>`,false);
    const S=o.pk.scr||[];
    h+=grp('pk:scr','Screenings &amp; awards',String(S.length),`<table class="dv-t dv-ed"><colgroup><col style="width:150px"><col><col style="width:130px"><col style="width:150px"><col style="width:34px"></colgroup><tbody>${S.map(x=>`<tr class="dv-r"><td>${inp('Date',x.d,`GroveDeliv.scset(${a(x.id)},'d',this.value)`,{type:'date'})}</td><td>${inp('Screening or award',x.n,`GroveDeliv.scset(${a(x.id)},'n',this.value)`,{cls:'b'})}</td><td>${sel('Kind',x.k||'Screening',['Screening','Award','Laurel'],`GroveDeliv.scset(${a(x.id)},'k',this.value)`)}</td><td>${sel('Public or invite-only',x.pub||'Public',['Public','Invite-only'],`GroveDeliv.scset(${a(x.id)},'pub',this.value)`)}</td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove screening" onclick="GroveDeliv.scdel(${a(x.id)},this)">✕</button>`:''}</td></tr>`).join('')}
      ${ed?`<tr class="dv-addr"><td colspan="5"><input class="dv-in add" aria-label="Add a screening or award" placeholder="+ Screening or award" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.scadd(this.value)"></td></tr>`:''}</tbody></table>`,S.length>0);
    const F=o.pk.files||[];
    h+=grp('pk:f','Files',`${F.filter(f=>T(f.link)).length} linked`,`<table class="dv-t dv-ed"><colgroup><col style="width:8px"><col style="width:20%"><col><col style="width:32%"><col style="width:34px"></colgroup><tbody>${F.map(f=>`<tr class="dv-r"><td class="dv-e${T(f.link)?'':' bad'}"></td><td>${inp('File',f.n,`GroveDeliv.fset(${a(f.id)},'n',this.value)`,{cls:'b'})}</td><td>${inp('Caption and credit',f.cap,`GroveDeliv.fset(${a(f.id)},'cap',this.value)`,{ph:'Caption · Photo: name'})}</td><td>${inp('Link',f.link,`GroveDeliv.fset(${a(f.id)},'link',this.value)`,{ph:'Link'})}</td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove file" onclick="GroveDeliv.fdel(${a(f.id)},this)">✕</button>`:''}</td></tr>`).join('')}
      ${ed?`<tr class="dv-addr"><td></td><td colspan="4"><input class="dv-in add" aria-label="Add a file" placeholder="+ File by link" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.fadd(this.value)"></td></tr>`:''}</tbody></table>`,F.length>0);
    const C=o.pk.ct||{};
    h+=grp('pk:ct','Contact',T(C.n)||'',`<div class="dv-g4">${fl('Name',inp('Contact name',C.n,"GroveDeliv.ct('n',this.value)"))}${fl('Email',inp('Contact email',C.e,"GroveDeliv.ct('e',this.value)"))}${fl('Phone',inp('Contact phone',C.p,"GroveDeliv.ct('p',this.value)"))}</div>`,false);
    return h}

  // ---------- Archive
  function archHTML(){const o=rec(),ed=canEdit();const N=safe(()=>GrovePost.copies(),null);const DR=safe(()=>GrovePost.drives(),[])||[];
    const rows=o.ar.it.map(x=>{const short=N&&x.w.length<N;return `<tr class="dv-r"><td class="dv-e${short?' bad':''}" ${short?`title="Fewer copies than ${N}"`:''}></td><td>${inp('Kept item',x.n,`GroveDeliv.arset(${a(x.id)},'n',this.value)`,{cls:'b'})}</td><td>${inp('What',x.what,`GroveDeliv.arset(${a(x.id)},'what',this.value)`)}</td>
      <td><div class="dv-ws">${x.w.map((w,i)=>`<span class="dv-chip">${e(w)}${ed?`<button type="button" class="dv-x" aria-label="Remove copy ${e(w)}" onclick="GroveDeliv.arw(${a(x.id)},${i})">✕</button>`:''}</span>`).join('')}${ed?`<input class="dv-in add s" list="dvDrives" aria-label="Add where a copy is of ${e(x.n)}" placeholder="+ Where" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.arw(${a(x.id)},this.value)">`:''}</div></td>
      <td class="${short?'dv-bad':''}">${x.w.length}${N?' of '+N:''}</td><td>${x.chk?e(mdS(x.chk)):'—'}</td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove kept item" onclick="GroveDeliv.ardel(${a(x.id)},this)">✕</button>`:''}</td></tr>`}).join('');
    return top('Archive',canEdit()?btn('Check copies','GroveDeliv.archk()'):'')+`<div class="dv-card2"><span class="dv-cfl">Copies to keep</span><input class="dv-n" aria-label="Copies to keep" value="${N||''}" ${safe(()=>GroveBoard.handle().canEdit(['postsch']),false)?'':'disabled'} onchange="GroveDeliv.copies(this.value)"></div>
      <datalist id="dvDrives">${DR.map(d=>`<option value="${e(d.n)}">`).join('')}</datalist>
      <table class="dv-t dv-ed"><colgroup><col style="width:8px"><col style="width:17%"><col style="width:20%"><col><col style="width:76px"><col style="width:120px"><col style="width:34px"></colgroup><thead><tr><th></th><th>Kept</th><th>What</th><th>Where each copy is</th><th>Copies</th><th>Last checked</th><th></th></tr></thead><tbody>${rows}
      ${ed?`<tr class="dv-addr"><td></td><td colspan="6"><input class="dv-in add" aria-label="Add a kept item" placeholder="+ Kept item" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.aradd(this.value)"></td></tr>`:''}</tbody></table>`}

  // ---------- Print
  function printHTML(){const o=rec();const D=o.dl.find(x=>x.id===selId(o))||o.dl[0];
    const row=(n,d,b)=>`<div class="dv-pi"><div><b>${n}</b><div class="dv-d">${d}</div></div><div class="dv-pb">${b}</div></div>`;
    const pick=o.dl.length>1?`<select class="dv-in dv-psel" aria-label="Which delivery" onchange="GroveDeliv.pick(this.value,1)">${o.dl.map(d=>`<option value="${e(d.id)}" ${D&&d.id===D.id?'selected':''}>${e(d.n)}</option>`).join('')}</select>`:'';
    const dd=D?`<b>${e(D.n)}</b>`:'No delivery yet';
    return top('Print',pick)+`<div class="dv-card2 col">${row('Delivery checklist',`${dd}: every item, its requirement, where it comes from, status`,btn('PDF',D?`GroveDeliv.print('list',${a(D.id)})`:'',{dis:!D}))}
      ${row('Delivery paper',`${dd}: the checklist, credits, chain of title and paperwork index. The ZIP adds every signed and uploaded paper.`,btn('PDF',D?`GroveDeliv.print('paper',${a(D.id)})`:'',{dis:!D})+btn('ZIP',D?`GroveDeliv.zip(${a(D.id)})`:'',{dis:!D,or:1}))}
      ${row('Asset list','Every asset with its facts and where it lives',btn('PDF',"GroveDeliv.print('as')"))}
      ${row('Paperwork index','Every paper, where it comes from, status',btn('PDF',"GroveDeliv.print('pw')"))}
      ${row('Press kit','Text, bios, technical sheet, credit block, screenings, file links',btn('PDF',"GroveDeliv.print('pk')")+btn('Word','GroveDeliv.pkWord()'))}</div>`}

  // ---------- printed documents
  const phd=t=>`<div class="prhd dvp-hd"><b>${e(title())}</b><span>${e(t)} · ${e(new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}))}</span></div>`;
  const lk=s=>{s=T(s);return /^https?:/i.test(s)?`<a href="${e(s)}">${e(s)}</a>`:e(s)};
  function listRows(o,D){return D.items.map(it=>{const s=srcInfo(o,it.src);const st=stOf(o,it);let where='';if(s&&s.t==='a')where=T(s.x.link)?lk(s.x.link):'<span class="dvp-bad">No link</span>';else if(s&&s.t==='p')where=e(s.home||'')+(s.d?' · '+e(s.d):'');else if(s)where=e(s.n);
    return `<tr class="sqkeep"><td><b>${e(it.n)}</b></td><td>${e(it.spec)}</td><td>${where}</td><td class="${st==='need'||st==='rej'?'dvp-bad':''}">${e(stName(st))}${st==='rej'&&it.rr?' · '+e(it.rr):''}</td></tr>`}).join('')}
  function listHTML(D){const o=rec();const c=safe(()=>GroveRights.cleared(),null);const rd=D.items.filter(it=>['ready','sent','acc'].includes(stOf(o,it))).length;const nd=D.items.filter(it=>stOf(o,it)==='need').length;
    return `<section class="prpage portrait dvp">${phd('Delivery · '+D.n+(D.due?' · due '+md(D.due):''))}<div class="dvp-o">${c?`Cleared for: <b>${e(c.w)}</b> · `:''}<b>${rd} of ${D.items.length} ready</b>${nd?` · <span class="dvp-bad">${nd} needed</span>`:''}${T(D.fold)?` · Recipient folder: ${lk(D.fold)}`:''}</div>
      <table class="dvp-t"><thead><tr><th>Item</th><th>Requirement</th><th>Where</th><th>Status</th></tr></thead><tbody>${listRows(o,D)||'<tr><td colspan="4">No items</td></tr>'}</tbody></table></section>`}
  function pwRows(o){const out=[];SITE.forEach(k=>{const p=sitePaper(k);if(p)out.push([pname(k),p.home,p.ok?'Ready':'Not ready',p.d])});UP.forEach(k=>{const u=upPaper(o,k);if(u.st!=='nn')out.push([pname(k),'Uploaded here',u.st==='hand'?'In hand':'Needed',u.f?u.f.n:''])});o.own.forEach(w=>out.push([T(w.n)||'Paper','Uploaded here',fileRec('o'+w.id)?'In hand':'Not in hand','']));return out}
  function pwHTML(){const o=rec();return `<section class="prpage portrait dvp">${phd('Paperwork Index')}<table class="dvp-t"><thead><tr><th>Paper</th><th>Comes from</th><th>Status</th><th>Detail</th></tr></thead><tbody>${pwRows(o).map(r=>`<tr class="sqkeep"><td><b>${e(r[0])}</b></td><td>${e(r[1])}</td><td class="${/Not|Needed/.test(r[2])?'dvp-bad':''}">${e(r[2])}</td><td>${e(r[3])}</td></tr>`).join('')}</tbody></table></section>`}
  function asHTML(){const o=rec();return `<section class="prpage portrait dvp">${phd('Asset List')}<table class="dvp-t"><thead><tr><th>Asset</th><th>Cut</th><th>Facts</th><th>Where it lives</th><th>Checked</th></tr></thead><tbody>${o.as.map(x=>`<tr class="sqkeep"><td><b>${e(x.n)}</b></td><td>${e(x.cut?cutName(x.cut):'')}</td><td>${e([x.fmt,x.size,T(x.fps)?x.fps+' fps':'',x.au,x.rt!=null&&x.rt!==''?ms(x.rt):''].filter(Boolean).join(' · '))}</td><td>${T(x.link)?lk(x.link):'<span class="dvp-bad">No link</span>'}</td><td>${x.chk&&x.chk.d?e(x.chk.n+' · '+mdS(x.chk.d)):''}</td></tr>`).join('')||'<tr><td colspan="5">No assets</td></tr>'}</tbody></table></section>`}
  function pkHTMLp(){const o=rec();const t=o.pk.t||{};const tv=techVals(o);const B=bios(o).filter(b=>T(b.t));const ct=safe(()=>GroveCredits.plainText(),'')||'';const S=o.pk.scr||[];const F=(o.pk.files||[]).filter(f=>T(f.link));const C=o.pk.ct||{};
    const sec=(h,b)=>b?`<h2 class="dvp-s">${h}</h2>${b}`:'';const para=s=>T(s)?String(s).split(/\n\s*\n/).map(p=>`<p>${e(p.trim())}</p>`).join(''):'';
    return `<section class="prpage portrait dvp dvp-pk"><div class="dvp-tt">${e(title())}</div><div class="dvp-sub">Press Kit</div>${T(t.log)?`<p class="dvp-log">${e(t.log)}</p>`:''}
      ${sec('Synopsis',para(t.syS))}${sec('Long synopsis',para(t.syL))}${sec('Director’s statement',para(t.stmt))}
      ${sec('Technical sheet',Object.values(tv).some(Boolean)?`<table class="dvp-kv">${TECH.filter(([k])=>tv[k]).map(([k,l])=>`<tr><td>${l}</td><td>${e(tv[k])}</td></tr>`).join('')}</table>`:'')}
      ${sec('Bios',B.map(b=>`<p><b>${e(b.n)}</b>${b.r?' · '+e(b.r):''}<br>${e(b.t)}</p>`).join(''))}
      ${sec('Screenings &amp; awards',S.length?`<table class="dvp-kv">${S.map(x=>`<tr><td>${e(md(x.d))}</td><td>${e(x.n)}${x.k&&x.k!=='Screening'?' · '+e(x.k):''}</td></tr>`).join('')}</table>`:'')}
      ${sec('Stills &amp; files',F.length?`<table class="dvp-kv">${F.map(f=>`<tr><td>${e(f.n)}</td><td>${e(f.cap)}<br>${lk(f.link)}</td></tr>`).join('')}</table>`:'')}
      ${sec('Credits',ct?`<pre class="dvp-pre">${e(ct)}</pre>`:'')}
      ${sec('Contact',T(C.n)||T(C.e)?`<p>${[C.n,C.e,C.p].filter(T).map(e).join(' · ')}</p>`:'')}</section>`}
  function paperHTMLp(D){const ct=safe(()=>GroveCredits.plainText(),'')||'';let h=listHTML(D);
    if(D.items.some(it=>it.src==='p:credits')&&ct)h+=`<section class="prpage portrait dvp">${phd('Final Credits')}<pre class="dvp-pre">${e(ct)}</pre></section>`;
    if(D.items.some(it=>it.src==='p:chain')&&window.GroveRights)h+=safe(()=>GroveRights.summaryHTML()+GroveRights.indexHTML(),'');
    return h+pwHTML()}
  function src(kind,id){return ()=>{const o=rec();const D=o.dl.find(x=>x.id===id);let h='',lbl='Delivery';
    if(kind==='list'&&D){h=listHTML(D);lbl='Delivery_'+D.n}else if(kind==='paper'&&D){h=paperHTMLp(D);lbl='Delivery Paper_'+D.n}else if(kind==='pw'){h=pwHTML();lbl='Paperwork Index'}else if(kind==='as'){h=asHTML();lbl='Asset List'}else if(kind==='pk'){h=pkHTMLp();lbl='Press Kit'}
    return {h,sel:h?[['dlv',lbl]]:[],opt:{bw:false,prep:''},file:fname(lbl)}}}

  // ---------- ZIP: checklist PDF, credits text, chain of title folder, signed and uploaded papers
  async function listPdf(D){const L=await GroveForms.lib();const P=await L.PDFDocument.create();let F=null;try{F=GroveForms.fonts?await GroveForms.fonts(P):null}catch(x){F=null}
    const sf=F?(t=>String(t==null?'':t)):GroveForms.safe;const font=F?F.font:await P.embedFont(L.StandardFonts.Helvetica),bold=F?F.bold:await P.embedFont(L.StandardFonts.HelveticaBold),serif=F?F.serif:await P.embedFont(L.StandardFonts.TimesRomanBold),ital=F?F.ital:await P.embedFont(L.StandardFonts.TimesRomanItalic);
    const W=612,Hh=792,M=43,K=L.rgb(0.07,0.07,0.07),O=L.rgb(0.741,0.318,0.012),RED=L.rgb(0.69,0,0.07),LN=L.rgb(0.85,0.82,0.77),WH=L.rgb(1,1,1);const o=rec();let pg,y;const page=()=>{pg=P.addPage([W,Hh]);y=Hh-M};page();
    const fit=(t,f,s,w)=>{t=sf(t);if(f.widthOfTextAtSize(t,s)<=w)return t;while(t.length&&f.widthOfTextAtSize(t+'…',s)>w)t=t.slice(0,-1);return t+'…'};
    pg.drawText(fit(title(),serif,24,W-2*M),{x:M,y:y-24,size:24,font:serif,color:K});y-=32;pg.drawText(fit(`Delivery · ${D.n}${D.due?' · due '+md(D.due):''}`,font,11,W-2*M),{x:M,y:y-11,size:11,font,color:K});y-=22;
    const c=safe(()=>GroveRights.cleared(),null);if(c){pg.drawText(fit(c.line,bold,10,W-2*M),{x:M,y:y-10,size:10,font:bold,color:K});y-=20}
    const C=[[M,130,'Item'],[M+130,150,'Requirement'],[M+280,170,'Where'],[M+450,W-M-(M+450),'Status']];
    const head=()=>{pg.drawRectangle({x:M,y:y-18,width:W-2*M,height:18,color:O});C.forEach(([x,w,t])=>pg.drawText(sf(t),{x:x+4,y:y-13,size:8.5,font:bold,color:WH}));y-=18};head();
    for(const it of D.items){if(y<M+40){page();head()}const s=srcInfo(o,it.src);const st=stOf(o,it);const where=s?(s.t==='a'?(T(s.x.link)||'No link'):s.t==='p'?[s.home,s.d].filter(Boolean).join(' · '):s.n):'';
      const vals=[it.n,it.spec,where,stName(st)];C.forEach(([x,w],i)=>pg.drawText(fit(vals[i],i===0?bold:font,9,w-8),{x:x+4,y:y-13,size:9,font:i===0?bold:font,color:i===3&&(st==='need'||st==='rej')?RED:K}));pg.drawLine({start:{x:M,y:y-18},end:{x:W-M,y:y-18},thickness:0.6,color:LN});y-=18}
    const mark=typeof wmCfgB!=='function'||wmCfgB().mark!==false;P.getPages().forEach((p,i,A)=>{if(mark){const t='Clementine Films';p.drawText(t,{x:W-M-ital.widthOfTextAtSize(t,9.5),y:26,size:9.5,font:ital,color:O})}if(A.length>1)p.drawText(`${i+1} of ${A.length}`,{x:M,y:26,size:7.5,font,color:K})});
    P.setTitle(sf(title()+' · Delivery · '+D.n));return P.save()}
  const clean=s=>String(s||'').replace(/[\\/:*?"<>|#&']/g,' ').replace(/\s+/g,' ').trim().slice(0,90);
  const ext=u=>/^data:application\/pdf/.test(u)?'.pdf':/^data:image\/png/.test(u)?'.png':'.jpg';
  async function paperFiles(D,dir){const out=[];const seen=new Set();const pre=dir?dir+'/':'';const o=rec();
    const add=(sub,n,u)=>{let base=clean(n.replace(/\.[a-z0-9]+$/i,''))||'Paper';let nm=`${pre}${sub?sub+'/':''}${base}${ext(u)}`;let i=2;while(seen.has(nm))nm=`${pre}${sub?sub+'/':''}${base} ${i++}${ext(u)}`;seen.add(nm);out.push({name:nm,data:GroveForms.fromB64(u)})};
    try{out.push({name:pre+'00 Delivery Checklist.pdf',data:await listPdf(D)})}catch(x){console.warn('delivery pdf',x)}
    const want=k=>D.items.some(it=>it.src==='p:'+k);
    if(want('credits')){const ct=safe(()=>GroveCredits.plainText(),'');if(ct)out.push({name:pre+'01 Final Credits.txt',data:new TextEncoder().encode(ct)})}
    if(want('chain')&&window.GroveRights){try{(await GroveRights.binderFiles(pre+'02 Chain of title')).forEach(x=>out.push(x))}catch(x){console.warn('binder',x)}}
    const CF=safe(()=>GroveClear.files(),[])||[];
    if(want('rel'))CF.filter(f=>['rel','clc','mus'].includes(f.grp)).forEach(f=>add('03 Releases and licences',f.file||f.n,f.u));
    if(want('la'))CF.filter(f=>f.grp==='la').forEach(f=>add('04 Location agreements',f.file||f.n,f.u));
    if(want('prole'))CF.filter(f=>f.grp==='pr').forEach(f=>add('05 Producer Role',f.file||f.n,f.u));
    UP.forEach(k=>{const f=fileRec(k);if(f&&want(k))add('06 Papers',pname(k)+' '+(f.n||''),f.u)});
    o.own.forEach(w=>{const f=fileRec('o'+w.id);if(f&&want('o'+w.id))add('06 Papers',(T(w.n)||'Paper')+' '+(f.n||''),f.u)});
    return out}
  // every delivery's paper, for the Wrap Book ZIP
  async function allPaperFiles(dir){const o=rec();let out=[];for(const D of o.dl){try{out=out.concat(await paperFiles(D,(dir?dir+'/':'')+clean(D.n||'Delivery')))}catch(x){console.warn('delivery zip',x)}}return out}
  let zipping=false;
  async function zip(id){if(zipping)return;const o=rec();const D=o.dl.find(x=>x.id===id);if(!D)return;zipping=true;dlMenu=false;
    try{toast('Making the ZIP…');const F=await paperFiles(D,'');const blob=GroveWBook&&GroveWBook.zipOf?GroveWBook.zipOf(F):null;if(!blob){toast('The ZIP could not be made');return}
      const x=document.createElement('a');x.href=URL.createObjectURL(blob);x.download=fname('Delivery Paper_'+D.n)+'.zip';document.body.appendChild(x);x.click();setTimeout(()=>{URL.revokeObjectURL(x.href);x.remove()},800);window._dvLast={k:'zip',n:F.length,names:F.map(f=>f.name)}}
    catch(x){console.error(x);toast('The ZIP could not be made. Check your connection and try again.')}finally{zipping=false;if(ON())render()}}
  // Word (.docx) press kit
  function pkWord(){const o=rec();const t=o.pk.t||{};const tv=techVals(o);const X=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const P=(s,f)=>{f=f||{};return `<w:p><w:pPr><w:spacing w:before="${f.bf||0}" w:after="${f.af??120}"/></w:pPr>${String(s).split('\n').map((x,i)=>`${i?'<w:r><w:br/></w:r>':''}<w:r><w:rPr><w:rFonts w:ascii="${f.g?'EB Garamond':'Lato'}" w:hAnsi="${f.g?'EB Garamond':'Lato'}"/>${f.b?'<w:b/>':''}<w:sz w:val="${(f.sz||11)*2}"/></w:rPr><w:t xml:space="preserve">${X(x)}</w:t></w:r>`).join('')}</w:p>`};
    const S=h=>P(h,{g:1,sz:16,bf:240,af:80});let b=P(title(),{g:1,sz:28,af:40})+P('Press Kit',{sz:10,af:240});
    if(T(t.log))b+=P(t.log,{sz:12});if(T(t.syS))b+=S('Synopsis')+P(t.syS);if(T(t.syL))b+=S('Long synopsis')+P(t.syL);if(T(t.stmt))b+=S('Director’s statement')+P(t.stmt);
    if(Object.values(tv).some(Boolean))b+=S('Technical sheet')+TECH.filter(([k])=>tv[k]).map(([k,l])=>P(`${l}: ${tv[k]}`,{af:20})).join('');
    const B=bios(o).filter(x=>T(x.t));if(B.length)b+=S('Bios')+B.map(x=>P(`${x.n}${x.r?' · '+x.r:''}`,{b:1,af:20})+P(x.t)).join('');
    const SC=o.pk.scr||[];if(SC.length)b+=S('Screenings & awards')+SC.map(x=>P(`${md(x.d)}  ${x.n}${x.k&&x.k!=='Screening'?' · '+x.k:''}`,{af:20})).join('');
    const F=(o.pk.files||[]).filter(f=>T(f.link));if(F.length)b+=S('Stills & files')+F.map(f=>P(`${f.n}${f.cap?' · '+f.cap:''}\n${f.link}`,{af:60})).join('');
    const ct=safe(()=>GroveCredits.plainText(),'');if(ct)b+=S('Credits')+P(ct,{sz:10});const C=o.pk.ct||{};if(T(C.n)||T(C.e))b+=S('Contact')+P([C.n,C.e,C.p].filter(T).join(' · '));
    const d=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${b}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const en=s=>new TextEncoder().encode(s);
    const Z=GroveWBook.zipOf([{name:'[Content_Types].xml',data:en('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')},
      {name:'_rels/.rels',data:en('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')},
      {name:'word/_rels/document.xml.rels',data:en('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>')},{name:'word/document.xml',data:en(d)}]);
    const blob=new Blob([Z],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});const x=document.createElement('a');x.href=URL.createObjectURL(blob);x.download=fname('Press Kit')+'.docx';document.body.appendChild(x);x.click();setTimeout(()=>{URL.revokeObjectURL(x.href);x.remove()},800);window._dvLast={k:'docx',size:blob.size};return blob}

  // ---------- uploads (small PDFs and images kept; anything bigger lives in the team's own Drive)
  async function take(key,file){if(!file||!canEdit())return;const h=H();const n=String(file.name||'').slice(0,120);let u='';
    try{if(/pdf$/i.test(file.type)||/\.pdf$/i.test(n)){if(file.size>600000){toast('This PDF is over 600 KB. Keep it in your Drive and link it from the asset or paper.');return}u='data:application/pdf;base64,'+GroveForms.toB64(new Uint8Array(await file.arrayBuffer()))}
      else{const o=await GroveImg.shrink(file,'line');if(!o){toast('This image is too detailed to keep.');return}u=o.u}}
    catch(x){toast('This file can’t be opened here. Save it as a PDF, JPG or PNG and try again.');return}
    h.put('dlx~'+key,{t:'dlx',ar:'deliv',w:['deliv'],d:{u,n,at:Date.now()}});if(UP.includes(key)){const o=rec();o.pw[key]='hand';put(o)}soon();h.flush()}

  // ---------- CSS
  const css=`
  .dv{max-width:1180px;margin:0 auto;display:flex;flex-direction:column;gap:14px;font-size:13.5px;color:#111}
  .dv-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.dv-top h1{font:600 32px "EB Garamond",serif;margin:0}.dv-top .sp{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .dv-btn{border:1.5px solid #111;background:#fff;color:#111;font:900 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;border-radius:0;white-space:nowrap}.dv-btn.o{background:#bd5103;border-color:#bd5103;color:#fff}.dv-btn.s{padding:3px 9px;font-size:11.5px}.dv-btn:disabled{opacity:.5;cursor:default}
  .dv-a{border:0;background:none;font:900 12.5px Lato,sans-serif;color:#bd5103;cursor:pointer;padding:3px 0;text-align:left;text-decoration:none}
  .dv-x{border:0;background:none;font:900 13px Lato,sans-serif;cursor:pointer;color:#111;padding:4px 6px}.dv-x:hover,.dv-x[data-sure]{color:#b00012}.dv-x[data-sure]{font-size:11px}
  .dv-i{display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;border-radius:50%;border:1.5px solid #bd5103;background:#fff;color:#bd5103;font:italic 900 11px Georgia,serif;cursor:pointer;margin-left:6px;padding:0;vertical-align:1px;flex:none}.dv-i.on{background:#bd5103;color:#fff}
  .dv-tip{background:#111;color:#fff;font-size:12.5px;line-height:1.4;padding:7px 10px;margin:6px 0 2px;max-width:520px}
  .dv-cf{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;border:1.5px solid #111;background:#fff;padding:10px 14px}
  .dv-cfl{font:900 11px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase}.dv-cfb{border:0;background:none;padding:0;cursor:pointer;font:600 22px "EB Garamond",serif;color:#111}.dv-op{font-weight:900;color:#b00012}
  .dv-list{display:flex;gap:10px;flex-wrap:wrap}
  .dv-card{border:1.5px solid #111;background:#fff;padding:10px 14px;display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:200px;font:13px Lato,sans-serif;color:#111;cursor:pointer;text-align:left}
  .dv-card b{font:600 19px "EB Garamond",serif}.dv-card em{font-style:normal;font-weight:900;color:#b00012}.dv-card.on{border-color:#bd5103;box-shadow:4px 4px 0 #bd5103}.dv-card.add{justify-content:center;font-weight:900;border-style:dashed;min-height:70px}
  .dv-dpick{display:none}
  .dv-hd{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;border-bottom:2px solid #111;padding-bottom:8px}.dv-ht{flex:1 1 380px;min-width:0}
  .dv-nm{font:600 26px "EB Garamond",serif;border:1.5px solid transparent;background:transparent;padding:0 2px;width:100%;color:#111}.dv-nm:focus{outline:0;border-color:#bd5103;background:#fff}.dv-nm.s{font-size:22px}
  .dv-meta{display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:13px;font-weight:700}.dv-meta label{display:flex;gap:6px;align-items:center}.dv-meta .dv-in{width:auto}.dv-meta .dv-in.w{min-width:240px}
  .dv-ha{margin-left:auto;display:flex;gap:8px;align-items:center}.dv-dd{position:relative}.dv-ddm{position:absolute;right:0;top:calc(100% + 4px);background:#fff;border:1.5px solid #111;display:flex;flex-direction:column;z-index:20;min-width:200px}.dv-ddm .dv-btn{border:0;text-align:left;border-bottom:1px solid #ece4d6}
  .dv-in{font:inherit;font-size:13px;border:1.5px solid #ddd6c9;padding:5px 6px;background:#fff;color:#111;width:100%;box-sizing:border-box;border-radius:0}.dv-in:focus{outline:0;border-color:#bd5103}.dv-in:disabled{border-color:transparent;background:transparent;color:#111;opacity:1}.dv-in.b{font-weight:900}.dv-in.add{max-width:320px}.dv-in.add.s{max-width:180px;padding:3px 6px}
  .dv-t{width:100%;border-collapse:collapse;table-layout:fixed;background:#fff}.dv-t td,.dv-t th{border-top:1px solid #ece4d6;padding:6px 8px;vertical-align:middle;overflow-wrap:anywhere}.dv-t th{font:900 10.5px Lato,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-align:left;padding:7px 8px;background:#111;color:#fff;border-top:0}
  .dv-r.on td{background:#fdf1e6}.dv-as .dv-r{cursor:pointer}
  .dv-e{padding:0!important}.dv-e.bad{box-shadow:inset 6px 0 0 #b00012;cursor:pointer}.dv-e.bad:hover{box-shadow:inset 9px 0 0 #b00012}
  .dv-wn{display:inline-flex;align-items:center;gap:2px;width:100%}.dv-wn .dv-in{flex:1}
  .dv-src .dv-in{font-size:12.5px}.dv-sd{display:block;border:0;background:none;padding:3px 2px 0;font:700 12px Lato,sans-serif;color:#111;cursor:pointer;text-align:left}
  .dv-st{font:900 11.5px Lato,sans-serif;border:1.5px solid #111;padding:4px 4px;background:#fff;color:#111;width:100%;border-radius:0}.dv-st.ready{background:#fde7c8}.dv-st.sent{background:#bd5103;color:#fff;border-color:#bd5103}.dv-st.acc{background:#12501a;color:#fff;border-color:#12501a}.dv-st.rej{background:#b00012;color:#fff;border-color:#b00012}.dv-st:disabled{opacity:1}
  .dv-why td{border-top:1px dashed #b00012!important;padding:7px 16px 9px 28px!important}.dv-why b{color:#b00012;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;margin-right:10px}.dv-why span{margin-right:12px}.dv-why .dv-btn{margin-right:6px}
  .dv-rj td{border-top:0!important}.dv-rjw{display:grid;grid-template-columns:2fr 1fr;gap:10px;padding-bottom:6px;max-width:620px}
  .dv-addr td{padding:8px}
  .dv-g{background:#fff;border:1px solid #ddd6c9;min-width:0}.dv-g>summary{display:flex;gap:10px;align-items:baseline;padding:11px 16px;cursor:pointer;list-style:none}.dv-g>summary::-webkit-details-marker{display:none}.dv-g>summary b{font-weight:900;font-size:14px}.dv-g>summary .cnt{font-size:12px;font-weight:700}
  .dv-g .car{display:inline-block;transition:transform .15s;font-weight:900}.dv-g[open]>summary .car{transform:rotate(90deg)}
  .dv-f{display:flex;flex-direction:column;gap:4px;min-width:0}.dv-f>span{font:900 10.5px Lato,sans-serif;letter-spacing:.06em;text-transform:uppercase}
  .dv-new{border:1.5px solid #111;background:#fff;padding:14px 16px;display:flex;flex-direction:column;gap:10px}.dv-g3{display:grid;grid-template-columns:2fr 1fr 1.5fr;gap:12px}.dv-sf{display:flex;gap:4px;align-items:center}
  .dv-grp h5{font:900 11px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin:6px 0 6px}.dv-cks{display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center}
  .dv-ck{display:inline-flex;align-items:center}.dv-ck label{display:inline-flex;gap:6px;align-items:center;font-weight:700;cursor:pointer}.dv-ck input,.dv-clr input{accent-color:#bd5103;width:16px;height:16px;margin:0;flex:none}
  .dv-chip{display:inline-flex;align-items:center;gap:2px;border:1.5px solid #111;padding:1px 2px 1px 8px;font-weight:700;font-size:12.5px;background:#fff}
  .dv-add{display:flex;gap:8px;flex-wrap:wrap}.dv-empty{padding:12px 4px;font-weight:700}.dv-pad{padding:4px 16px 12px}.dv-ox{overflow-x:auto}
  .dv-cmp td{padding:8px 10px}.dv-v{font:900 15px Lato,sans-serif;text-align:center}.dv-v.hi{color:#b00012}
  .dv-two{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-items:start}.dv-two.has{grid-template-columns:minmax(0,1fr) 360px}.dv-tw{min-width:0}
  .dv-d{font-size:12px;margin-top:2px}.dv-lk a{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .dv-p{border:1.5px solid #111;background:#fff;padding:12px 14px;display:flex;flex-direction:column;gap:10px;position:sticky;top:8px}.dv-ph{display:flex;gap:6px;align-items:center}
  .dv-pf{border-left:6px solid #b00012;padding:4px 10px;display:flex;flex-direction:column;gap:4px}.dv-pf b{color:#b00012;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase}
  .dv-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.dv-g2 .full{grid-column:1/-1}.dv-chkr{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .dv-pd>summary{font-weight:900;cursor:pointer;padding:6px 0;border-top:1px solid #ece4d6}.dv-cl{display:flex;flex-direction:column;gap:6px;padding:4px 0 8px}
  .dv-clr{display:flex;align-items:flex-start;gap:4px}.dv-clr label{display:flex;gap:8px;align-items:flex-start;flex:1;cursor:pointer;line-height:1.35}.dv-clr label input{margin-top:1px}.dv-pa{border-top:1px solid #ece4d6;padding-top:10px}
  .dv-tag{display:inline-block;font-size:10.5px;font-weight:900;letter-spacing:.05em;padding:2px 8px;text-transform:uppercase;white-space:nowrap}.dv-tag.ok{background:#d3ecd2;color:#12501a}.dv-tag.no{background:#f8d9dc;color:#8a0010}
  .dv-ps{font-weight:900;font-size:12px;width:auto}.dv-ps.need{border-color:#b00012}.dv-ps.nn{border-style:dashed}.dv-file{display:inline-flex;align-items:center;gap:2px}
  .dv-g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding:4px 16px 14px;align-items:end}
  .dv-tx{padding:8px 16px;display:grid;grid-template-columns:160px minmax(0,1fr) 70px;gap:10px;align-items:start}.dv-tx label{font-weight:900;padding-top:6px}.dv-tx textarea{font:inherit;font-size:13.5px;border:1.5px solid #ddd6c9;padding:6px;resize:vertical;color:#111;background:#fff}.dv-tx textarea:focus{outline:0;border-color:#bd5103}.dv-wc{font-size:12px;font-weight:700;padding-top:6px}
  .dv-ed textarea.dv-in{resize:vertical}
  .dv-in.rq::placeholder{color:transparent}
  .dv-pre{white-space:pre-wrap;font:12.5px/1.45 Lato,sans-serif;margin:0;padding:4px 16px 14px;max-height:340px;overflow:auto}
  .dv-card2{display:flex;align-items:center;gap:14px;border:1.5px solid #111;background:#fff;padding:12px 16px;flex-wrap:wrap}.dv-card2.col{flex-direction:column;align-items:stretch;gap:0;padding:0}
  .dv-n{font:600 22px "EB Garamond",serif;width:60px;border:1.5px solid #ddd6c9;padding:0 6px;color:#111;background:#fff}.dv-n:disabled{border-color:transparent}
  .dv-ws{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.dv-bad{color:#b00012;font-weight:900}
  .dv-pi{display:flex;gap:16px;align-items:center;padding:14px 16px;border-top:1px solid #ece4d6}.dv-pi:first-child{border-top:0}.dv-pi b{font-size:14px}.dv-pb{margin-left:auto;display:flex;gap:6px}.dv-psel{width:auto;min-width:220px}
  .dv-ptabs{display:none}
  .dvp{font:10.5pt Lato,sans-serif;color:#111}.dvp-hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #bd5103;padding-bottom:6px;margin-bottom:10px;gap:12px}.dvp-hd b{font:600 22pt "EB Garamond",serif}.dvp-hd span{font-size:9.5pt;text-align:right}
  .dvp-o{margin:6px 0 12px}.dvp-bad{color:#b00012;font-weight:900}.dvp-s{font:600 15pt "EB Garamond",serif;margin:16px 0 6px;border-bottom:1px solid #111;padding-bottom:2px}
  .dvp-t{width:100%;border-collapse:collapse;font-size:9.5pt}.dvp-t th{background:#bd5103;color:#fff;text-align:left;padding:5px 7px}.dvp-t td{border-bottom:1px solid #ddd;padding:5px 7px;vertical-align:top;overflow-wrap:anywhere}.dvp a{color:#111}
  .dvp-tt{font:600 30pt "EB Garamond",serif}.dvp-sub{font:900 9pt Lato,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#bd5103;margin-bottom:10px}.dvp-log{font:italic 500 14pt "EB Garamond",serif}
  .dvp-kv{border-collapse:collapse;font-size:10pt}.dvp-kv td{padding:3px 12px 3px 0;vertical-align:top}.dvp-kv td:first-child{font-weight:900;white-space:nowrap}.dvp-pre{white-space:pre-wrap;font:9.5pt/1.4 Lato,sans-serif;margin:0}
  @media (max-width:900px){.dv-two.has{grid-template-columns:minmax(0,1fr)}.dv-p{position:static}}
  @media (max-width:760px){.wrap.dv-on{grid-template-columns:0 1fr auto}.wrap.dv-on .side{overflow:hidden;border:0;padding:0}.wrap.dv-on .main{padding:12px 10px 40px}
    .dv-ptabs{display:flex;border-bottom:1.5px solid #111;overflow-x:auto}.dv-ptabs button{border:0;background:none;padding:8px 12px;font:900 13px Lato,sans-serif;color:#111;white-space:nowrap}.dv-ptabs button.on{color:#bd5103;box-shadow:inset 0 -3px 0 #bd5103}
    .dv-top h1{font-size:26px}.dv-top .sp{margin-left:0}.dv-list{display:none}.dv-dpick{display:block}.dv-ha{margin-left:0;flex-wrap:wrap}.dv-meta .dv-in.w{min-width:0}
    .dv-t,.dv-t tbody{display:block;width:100%}.dv-t colgroup,.dv-t thead{display:none}
    .dv-t tr{display:flex;flex-wrap:wrap;align-items:center;width:100%;position:relative;border-top:1px solid #ece4d6;box-sizing:border-box;padding:4px 0 4px 12px;gap:2px 8px}.dv-t tr>td{border-top:0!important;box-sizing:border-box;padding:3px 4px;flex:1 1 140px}.dv-t tr>td:last-child{flex:0 0 auto}
    .dv-t td.dv-e{position:absolute;left:0;top:0;bottom:0;width:8px;flex:none}.dv-t td.dv-w{flex:1 0 100%}.dv-why td,.dv-rj td,.dv-addr td{flex:1 0 100%!important}.dv-why td{padding-left:14px!important}
    .dv-cmp tr>td{flex:1 1 100px}.dv-g3,.dv-g4,.dv-g2,.dv-rjw{grid-template-columns:minmax(0,1fr)}.dv-tx{grid-template-columns:minmax(0,1fr)}.dv-tx label{padding-top:0}
    .dv-in.rq::placeholder{color:#111;font-style:italic}
    .dv-pi{flex-wrap:wrap}.dv-pb{margin-left:0}.dv-psel{min-width:0;width:100%}}`;
  function addCss(){if(document.getElementById('dvCss'))return;const s=document.createElement('style');s.id='dvCss';s.textContent=css;document.head.appendChild(s)}
  addCss();
  const PAGES={'Deliveries':delivHTML,'Assets':assetsHTML,'Paperwork':paperHTML,'Press Kit':pkHTML,'Archive':archHTML,'Print':printHTML};
  function ptabs(){return `<nav class="dv-ptabs">${Object.keys(PAGES).map(p=>`<button type="button" class="${p===page?'on':''}" onclick="go(${a(p)})">${e(p)}</button>`).join('')}</nav>`}
  {const _r=render;render=function(){
    const ae=document.activeElement;const M0=document.getElementById('main');let keep=null;
    if(ON()&&M0&&ae&&M0.contains(ae)&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&!['checkbox','date'].includes(ae.type)){keep={l:ae.getAttribute('aria-label'),v:ae.value,s:ae.selectionStart,e:ae.selectionEnd}}
    _r();{const w=document.querySelector('.wrap');if(w)w.classList.toggle('dv-on',ON())}if(!ON())return;addCss();if(!PAGES[page])page='Deliveries';
    const sy=main.scrollTop;main.innerHTML=`<div class="dv">${ptabs()}${PAGES[page]()}</div>`;panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';main.scrollTop=sy;sureMark();
    if(keep&&keep.l){const x=[...main.querySelectorAll('input,textarea')].find(y=>y.getAttribute('aria-label')===keep.l);if(x&&!x.disabled&&x.value===keep.v){x.focus();try{x.setSelectionRange(keep.s,keep.e)}catch(z){}}}}}

  // ---------- Timeline: each delivery's due date
  if(window.GroveTL)GroveTL.provide(h=>{if(!h.canSee('deliv'))return [];const o=rec(h);return o.dl.filter(d=>d.due).map(d=>({name:`Delivery due · ${T(d.n)||'Delivery'}`,d:d.due,stage:'dist',imp:'firm',src:'Delivery Checklist',go:"GroveShell.tool('deliv','Deliveries')"}))});

  const selId=o=>canEdit()?o.sel:(selLocal||o.sel);
  const findD=(o,id)=>o.dl.find(x=>x.id===id);
  const findI=(o,id)=>{for(const d of o.dl){const it=d.items.find(x=>x.id===id);if(it)return it}return null};
  const mkItem=(o,k,n,spec)=>{const it={id:nid(),k:k||'',n:T(n),spec:T(spec),src:'',st:'need'};it.src=k?guess(o,k):'';return it};
  // ticking an uploaded paper a recipient asks for turns it from Not needed to Needed (the E&O log shows once it's Needed)
  const needPapers=(o,items)=>items.forEach(it=>{if(it.src&&it.src.startsWith('p:')){const k=it.src.slice(2);if(UP.includes(k)&&(o.pw[k]||'nn')==='nn'&&!fileRec(k))o.pw[k]='need'}});

  // ---------- API
  window.GroveDeliv={
    go(p){if(ON()){go(p)}else GroveShell.tool('deliv',p)},
    fold(k,v){fold[k]=!!v},
    tip(k){tip=tip===k?'':k;render()},
    why(k){why.has(k)?why.delete(k):why.add(k);render()},
    clear(k,sig){mut(o=>{o.clr[k]=sig})},
    pick(id,stay){cmp=false;dlMenu=false;const o=rec();if(o.sel===id){render();return}if(canEdit())mut(o2=>{o2.sel=id});else{selLocal=id;render()}},
    cmp(){cmp=!cmp;render()},dlm(){dlMenu=!dlMenu;render()},
    // new delivery
    newOpen(){newOn=true;newSel={};newOwn=[];newTpl='';newN='';newDue='';tip='';render();setTimeout(()=>{const x=document.getElementById('dvNewN');if(x)x.focus()},40)},
    newClose(){newOn=false;render()},
    newSet(k,v){if(k==='n')newN=v;else newDue=v},
    newTick(k,on){if(on)newSel[k]=1;else delete newSel[k]},
    newOwn(v){newOwn.push(T(v));render();setTimeout(()=>{const x=main.querySelector('input[aria-label="Your own item"]');if(x)x.focus()},30)},
    newOwnDel(i){newOwn.splice(i,1);render()},
    newTpl(id){newTpl=id;const t=rec().tpl.find(x=>x.id===id);newSel={};newOwn=[];if(t){t.items.forEach(x=>{if(x.k)newSel[x.k]=1;else newOwn.push(x.n)});if(!T(newN))newN=t.n}render()},
    create(){const n=T(newN)||'New delivery';const t=rec().tpl.find(x=>x.id===newTpl);const id=nid();
      mut(o=>{const items=[];for(const [,L] of G)for(const [k,nm] of L)if(newSel[k]){const ts=t&&t.items.find(x=>x.k===k);items.push(mkItem(o,k,nm,ts?ts.spec:''))}
        newOwn.forEach(nm=>{const ts=t&&t.items.find(x=>!x.k&&x.n===nm);items.push(mkItem(o,'',nm,ts?ts.spec:''))});needPapers(o,items);o.dl.push({id,n,due:newDue||'',fold:'',items});o.sel=id});newOn=false;render()},
    tplSave(id){const o0=rec();const D=findD(o0,id);if(!D)return;mut(o=>{const ex=o.tpl.find(x=>x.n===D.n);const items=D.items.map(it=>({k:it.k,n:it.n,spec:it.spec}));if(ex)ex.items=items;else o.tpl.push({id:nid(),n:D.n,items})});toast(`Saved as the template “${D.n}”`)},
    tplDel(id,b){if(!conf(b))return;mut(o=>{o.tpl=o.tpl.filter(x=>x.id!==id)});newTpl='';newSel={};newOwn=[]},
    dset(id,k,v){mut(o=>{const d=findD(o,id);if(!d)return false;d[k]=k==='due'?v:T(v);if(k==='n'&&!d.n)d.n='Delivery'})},
    ddel(id,b){if(!conf(b))return;mut(o=>{o.dl=o.dl.filter(x=>x.id!==id);o.sent=o.sent.filter(x=>x.dl!==id);if(o.sel===id)o.sel=(o.dl[0]||{}).id||''})},
    iadd(dl,v){const b=byName(v);mut(o=>{const d=findD(o,dl);if(!d)return false;if(b&&d.items.some(x=>x.k===b.k))return false;const it=mkItem(o,b?b.k:'',b?b.n:v,'');d.items.push(it);needPapers(o,[it])});setTimeout(()=>{const x=main.querySelector('input[aria-label="Add an item"]');if(x)x.focus()},40)},
    iset(id,k,v){mut(o=>{const it=findI(o,id);if(!it)return false;if(k==='st'){it.st=v;if(v!=='rej'){delete it.rr;delete it.sub}}else if(k==='src'){it.src=v;needPapers(o,[it])}else{it[k]=T(v);if(k==='n'&&!it.n)return false}})},
    idel(id,b){if(!conf(b))return;mut(o=>{o.dl.forEach(d=>d.items=d.items.filter(x=>x.id!==id))})},
    sadd(dl,v){mut(o=>{o.sent.push({id:nid(),dl,d:today(),what:T(v),how:'',sub:'',re:''})})},
    sset(id,k,v){mut(o=>{const x=o.sent.find(y=>y.id===id);if(!x)return false;x[k]=k==='d'?v:T(v)})},
    sdel(id,b){if(!conf(b))return;mut(o=>{o.sent=o.sent.filter(x=>x.id!==id)})},
    // assets
    asel(id,ev){if(ev&&ev.target&&ev.target.closest&&ev.target.closest('a,button,input,select'))return;aSel=aSel===id&&ev?null:id;if(!ON()){GroveShell.tool('deliv','Assets');setTimeout(()=>{aSel=id;render()},80);return}if(page!=='Assets'){go('Assets');aSel=id}render()},
    aadd(v){const id=nid();mut(o=>{o.as.push({id,n:T(v),cut:(curCut()||{}).id||'',fmt:'',size:'',fps:'',au:'',rt:null,link:'',chk:null,ck:CHECKS.map(t=>({id:nid(),t,on:false}))})});aSel=id},
    aset(id,k,v){mut(o=>{const x=asset(o,id);if(!x)return false;if(k==='rt'){const s=T(v);if(!s){x.rt=null;return}const m=/^(\d+):(\d{1,2})$/.exec(s);const n=/^\d+$/.test(s)?+s*60:null;if(!m&&n==null){toast('Type a runtime like 12:48 (min:sec)');return false}x.rt=m?+m[1]*60+ +m[2]:n}else{x[k]=k==='cut'?v:T(v);if(k==='n'&&!x.n)return false}})},
    achk(id){mut(o=>{const x=asset(o,id);if(!x)return false;x.chk={n:meName(),d:today()}})},
    adel(id,b){if(!conf(b))return;mut(o=>{o.as=o.as.filter(x=>x.id!==id);o.dl.forEach(d=>d.items.forEach(it=>{if(it.src==='a:'+id)it.src=''}))});aSel=null},
    ck(id,cid,on){mut(o=>{const x=asset(o,id);const c=x&&x.ck.find(y=>y.id===cid);if(!c)return false;c.on=!!on})},
    ckadd(id,v){mut(o=>{const x=asset(o,id);if(!x)return false;x.ck.push({id:nid(),t:T(v),on:false})});setTimeout(()=>{const i=main.querySelector('input[aria-label="Add a check"]');if(i)i.focus()},40)},
    ckdel(id,cid){mut(o=>{const x=asset(o,id);if(!x)return false;x.ck=x.ck.filter(y=>y.id!==cid)})},
    // paperwork
    pw(k,v){mut(o=>{o.pw[k]=v})},
    oadd(v){mut(o=>{o.own.push({id:nid(),n:T(v)})})},
    oset(id,v){mut(o=>{const w=o.own.find(x=>x.id===id);if(!w||!T(v))return false;w.n=T(v)})},
    odel(id,b){if(!conf(b))return;mut(o=>{o.own=o.own.filter(x=>x.id!==id);o.dl.forEach(d=>d.items.forEach(it=>{if(it.src==='p:o'+id)it.src=''}))});const h=H();if(h&&canEdit())h.remove('dlx~o'+id)},
    eo(k,v){mut(o=>{o.eo=Object.assign({},o.eo,{[k]:T(v)})})},
    upload(k){if(!canEdit())return;const i=document.createElement('input');i.type='file';i.accept='application/pdf,.pdf,image/*';i.onchange=()=>take(k,i.files&&i.files[0]);i.click()},
    take,
    view(k){const f=fileRec(k);if(!f)return;const m=(f.u.match(/^data:([^;]+)/)||[])[1]||'application/pdf';GroveForms.show(GroveForms.fromB64(f.u),m)},
    unfile(k,b){if(!conf(b))return;const h=H();if(h&&canEdit()){h.remove('dlx~'+k);if(UP.includes(k))mut(o=>{o.pw[k]='need'});soon()}},
    // press kit
    wc:v=>`${words(v)} words`,
    pkt(k,v){mut(o=>{o.pk.t=Object.assign({},o.pk.t,{[k]:String(v||'').trim()})},true)},
    bset(id,k,v){mut(o=>{const B=clone(bios(o));const b=B.find(x=>x.id===id);if(!b)return false;b[k]=k==='t'?String(v||'').trim():T(v);o.pk.bios=B})},
    badd(v){const p=people().find(x=>nameOf(x).toLowerCase()===T(v).toLowerCase());mut(o=>{const B=clone(bios(o));B.push(p?{id:'b'+p.id,pid:p.id,n:nameOf(p),r:titles(p)[0]||(p.kind==='cast'?'Cast':''),t:''}:{id:'b'+nid(),pid:'',n:T(v),r:'',t:''});o.pk.bios=B})},
    bdel(id,b){if(!conf(b))return;mut(o=>{o.pk.bios=clone(bios(o)).filter(x=>x.id!==id)})},
    tech(k,v){mut(o=>{o.pk.tech=Object.assign({},o.pk.tech);const s=T(v);if(s===techAuto(k))delete o.pk.tech[k];else o.pk.tech[k]=s})},
    scadd(v){mut(o=>{o.pk.scr=(o.pk.scr||[]).concat([{id:nid(),d:'',n:T(v),k:'Screening',pub:'Public'}])})},
    scset(id,k,v){mut(o=>{const x=(o.pk.scr||[]).find(y=>y.id===id);if(!x)return false;x[k]=k==='d'?v:T(v)})},
    scdel(id,b){if(!conf(b))return;mut(o=>{o.pk.scr=(o.pk.scr||[]).filter(x=>x.id!==id)})},
    fadd(v){mut(o=>{o.pk.files=(o.pk.files||[]).concat([{id:nid(),n:T(v),cap:'',link:''}])})},
    fset(id,k,v){mut(o=>{const x=(o.pk.files||[]).find(y=>y.id===id);if(!x)return false;x[k]=T(v)})},
    fdel(id,b){if(!conf(b))return;mut(o=>{o.pk.files=(o.pk.files||[]).filter(x=>x.id!==id)})},
    ct(k,v){mut(o=>{o.pk.ct=Object.assign({},o.pk.ct,{[k]:T(v)})})},
    // archive
    copies(v){if(window.GrovePost)GrovePost.set('copies',v);soon()},
    aradd(v){mut(o=>{o.ar.it.push({id:nid(),n:T(v),what:'',w:[],chk:''})})},
    arset(id,k,v){mut(o=>{const x=o.ar.it.find(y=>y.id===id);if(!x)return false;x[k]=T(v);if(k==='n'&&!x.n)return false})},
    arw(id,v){mut(o=>{const x=o.ar.it.find(y=>y.id===id);if(!x)return false;if(typeof v==='number')x.w.splice(v,1);else{const s=T(v);if(!s||x.w.includes(s))return false;x.w.push(s)}})},
    ardel(id,b){if(!conf(b))return;mut(o=>{o.ar.it=o.ar.it.filter(x=>x.id!==id)})},
    archk(){const t=today();mut(o=>{o.ar.it.forEach(x=>{if(x.w.length)x.chk=t})})},
    // print and downloads
    print(k,id){dlMenu=false;const s=src(k,id);if(!s().sel.length){toast('Nothing to print yet');return}GrovePrint.print(s);if(ON())render()},
    zip,pkWord,paperFiles,allPaperFiles,
    wbHTML(){const o=rec();return o.dl.map(listHTML).join('')+pwHTML()},
    binderFiles:allPaperFiles,
    // other tools
    sub(h){try{const o=rec(h);if(!o.dl.length)return 'Deliveries · assets · press kit';const n=o.dl.reduce((s,d)=>s+d.items.filter(it=>stOf(o,it)==='need').length,0);return `${o.dl.length} deliver${o.dl.length===1?'y':'ies'}${n?` · ${n} needed`:''}`}catch(x){return 'Deliveries · assets · press kit'}},
    due(h){try{const o=rec(h);return o.dl.reduce((s,d)=>s+d.items.reduce((t,it)=>t+itemFlags(o,it).length,0),0)}catch(x){return 0}},
    has(){try{return rec().dl.length>0}catch(x){return false}},
    // Festival Plan (later): draft a delivery from a festival's rule rows; read the press kit and screening history
    draft(n,due,rows){const id=nid();mut(o=>{const items=(rows||[]).map(r=>{const b=byName(r.n);return mkItem(o,b?b.k:'',b?b.n:r.n,r.spec||'')});needPapers(o,items);o.dl.push({id,n:T(n)||'Festival',due:due||'',fold:'',items});o.sel=id},true);return id},
    pressKit(){const o=rec();return {t:clone(o.pk.t||{}),tech:techVals(o),bios:clone(bios(o)),scr:clone(o.pk.scr||[]),files:clone(o.pk.files||[])}},
    NAMES:()=>[...NAMES.values()],
    _rec:()=>rec(),_flags:()=>{const o=rec();return o.dl.map(d=>d.items.map(it=>[it.n,itemFlags(o,it).map(f=>f.t)]))},_st:()=>{const o=rec();return o.dl.map(d=>d.items.map(it=>[it.n,stOf(o,it),it.src]))},_src:(k,id)=>src(k,id)()};
})();
