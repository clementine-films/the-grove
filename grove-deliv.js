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
   Press Kit (Festival Plan proposal, approved Dec 12, 7:41 PM; made Dec 12): synopses in four lengths, production notes,
   bios + the filmmaker's story, journalist FAQs, captioned stills with one lead image, EPK, press clips held back until the
   first public screening (only cleared ones print), a cover sheet per recipient with the attending contact + cell, and the
   "capture during production" list. Sections: Text · Bios · Media · Press · Facts.
   Records (area deliv):
     dlv   {dl:[{id,n,due,fold,items:[{id,k,n,spec,src,st,rr,sub}]}], sel, tpl:[{id,n,items:[{k,n,spec}]}],
            sent:[{id,dl,d,what,how,sub,re}], as:[{id,n,cut,fmt,size,fps,au,rt,link,chk:{n,d},ck:[{id,t,on}]}],
            pw:{<key>:'need'|'hand'|'nn'}, own:[{id,n,st}], eo:{…}, pk:{t:{log,sum,syS,syL,stmt,notes,story},bios,tech,scr,files:[{id,n,cap,ph,cr,link}],lead,ct,
            epk:{tr,split,logo,use,from,to,sc:[{id,n,rt,link}]},clips:[{id,o,q,d,link,ok}],cov:{<delivery id>:{n,c}},
            faq:[{id,q,a}]|null, cap:[{id,k,n,who,when,done}]|null}, ar:{it:[{id,n,what,w:[],chk}]}, clr:{flag:sig}}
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
  const md=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'}):''};
  const mdS=s=>{const d=D0(s);return d?d.toLocaleDateString('en-US',{month:'short',day:'numeric'}):''};
  const T=s=>String(s||'').replace(/\s+/g,' ').trim();
  const words=s=>{const t=T(s);return t?t.split(' ').length:0};
  // a length with its units said: 14 min 5 sec
  const msU=s=>{const m=Math.floor(s/60),x=Math.round(s%60);return [m?m+' min':'',x||!m?x+' sec':''].filter(Boolean).join(' ')};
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
      ['screener','Screener','A file or private link the recipient watches on their own, before or instead of a screening.'],
      ['mezz','Mezzanine file','A high-quality master file a platform converts into its own streaming versions. Usually ProRes.'],
      ['dcp','DCP','Digital Cinema Package: the folder of files that cinemas and most festivals project from.'],
      ['textless','Textless master','The film with no titles, subtitles or other text over picture, so others can add their own.'],
      ['trailer','Trailer','A short promotional cut of the film.']]],
    ['Sound',[['stereo','Stereo mix','The final two-channel sound mix.'],
      ['m51','5.1 mix','The final surround mix (six channels) for theaters.'],
      ['me','M&E','Music and effects tracks with no dialogue, so the film can be dubbed into another language. Cheapest to make during the final mix.'],
      ['stems','Stems','The final mix split into separate dialogue, music and effects tracks.']]],
    ['Text on Screen',[['sdh','SDH captions','Subtitles for the deaf and hard of hearing: the dialogue plus who is speaking and important sounds.'],
      ['cc','Closed captions','Captions a viewer can turn on or off, kept in a separate file rather than burned into the picture.'],
      ['subs','Subtitles','The dialogue translated into another language, shown on screen.'],
      ['dial','Dialogue list','Every line of dialogue with its timecode, used for subtitling and dubbing.']]],
    ['Publicity',[['poster','Poster','The film’s poster.'],
      ['keyart','Key art','The main image used across the poster, thumbnails and ads.'],
      ['stills','Stills','Photos from the film, approved for press.'],
      ['bts','Behind-the-scenes stills','Photos of the production at work, approved for press.'],
      ['syn','Synopsis','A summary of the story. Recipients often ask for set lengths.'],
      ['stmt','Director’s statement','The director’s note on why they made the film and how.'],
      ['pnotes','Production notes','The story of making the film, 500–1,000+ words, with quotes from cast and crew and the production’s facts and numbers.'],
      ['epk','EPK','Electronic press kit: the trailer, a split-track trailer, selected scenes under a minute each, a title-logo still and the terms for using them.'],
      ['bios','Bios','Short biographies of the director, producers and key cast and crew.'],
      ['tech','Technical sheet','The film’s facts: runtime, aspect ratio, sound, language, country, year, shooting format.'],
      ['pk','Press kit','The whole press package: text, technical sheet, credits and links to stills, poster and trailer.']]],
    ['Paperwork',[['credits','Final credits','The complete credit list as text.'],
      ['cue','Music cue sheet','Every piece of music in the film with its timings, writers and publishers, so performing-rights societies can pay royalties.'],
      ['mlic','Music licenses','The signed sync and master licenses for music the production didn’t write.'],
      ['chain','Chain of title','The papers that prove who owns the film and every right in it.'],
      ['rel','Releases & licenses','Signed releases from cast and locations, and permissions for what appears on screen.'],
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
  // a festival's rule sheet says Captions; the item is Closed Captions
  const ALSO={captions:'cc',caption:'cc','screening file':'master','online screener':'screener'};
  const byName=n=>{const t=T(n).toLowerCase();if(ALSO[t])return NAMES.get(ALSO[t]);for(const x of NAMES.values())if(x.n.toLowerCase()===t)return x;return null};
  const PKI={
    'pk:log':'One sentence that sells the story: who, what they want, what stands in the way.',
    'pk:sum':'A 25–50-word summary, for program guides and listings with little room.',
    'pk:syS':'About 100–250 words. The length most festival program copy asks for.',
    'pk:syL':'500–1,000 words. Tells the story in full but never gives away the ending.',
    'pk:notes':'The story of making the film, 500–1,000+ words: how it came together, quotes from cast and crew, and the production’s facts and numbers.',
    'pk:story':'The filmmaker’s own story: where they come from and what brought them to this film. Journalists often lead with it.',
    'pk:bio':'100–500 words each.',
    'pk:faq':'The questions journalists ask most, answered ahead so every interview starts from the same facts. Only answered questions print.',
    'pk:lead':'The one image that represents the film. It goes first and on the cover sheet.',
    'pk:split':'The trailer with dialogue and effects on separate tracks from the music, and no narration, so a broadcaster can re-cut or translate it.',
    'pk:sc':'Clips under one minute each, with their running times, for broadcasters and online press.',
    'pk:logo':'The film’s title treatment as a still image, for press and broadcasters to use.',
    'pk:use':'The terms for using the EPK and stills: who may use them, for what, and for how long.',
    'pk:clips':'Reviews, articles and quotes about the film. They stay out of the press kit until the film’s first public screening, and only cleared ones print.',
    'pk:cov':'The first page of the press kit sent to each recipient, with the person attending that festival and their cell.',
    'pk:cap':'What the press kit needs that can only be made while shooting. Hand this list to the people who will capture it.',
    'cap:stills':'Photos of key scenes taken on the day, with the actors and characters noted for captions.',
    'cap:bts':'Photos of the cast and crew at work.',
    'cap:epk':'Short interviews with cast and crew recorded on set, answered in 10–15-second sound bites.'};
  const info=k=>PKI[k]||(NAMES.get(k)||{}).i||'';

  // papers: made on the site (read) and uploaded here
  const SITE=['chain','cue','credits','rel','la','prole','crew'];
  const UP=['qc','eo','title','reg','dial','lab','spot','cobl','ccc','comp','rating','origin','resid','mlic'];
  const PNAME={la:'Location agreements'};
  const pname=k=>PNAME[k]||(NAMES.get(k)||{}).n||k;
  // the check-before-sending list each new asset starts with (recipients' published rejection reasons + always-checks)
  const CHECKS=['No burn-ins, bars, slates or watermarks','Frame rate never converted or mixed','Picture and sound in sync start to end','Not upscaled from a smaller source','Captions in sync, SDH, spelled right','Title identical on the title card, metadata and artwork','Runtime within every limit that applies','Made from the current picture lock','Audio channels mapped as the recipient asks'];
  const ARCH=[['Final master',''],['DCP','Unencrypted'],['Final mix',''],['Captions',''],['Project files',''],['Paperwork','Delivery paper']];
  const ST=[['need','Needed'],['ready','Ready'],['sent','Sent'],['acc','Accepted'],['rej','Rejected']];
  

  // ---------- record
  const BLANK=()=>({dl:[],sel:'',tpl:[],sent:[],as:[],pw:{},own:[],eo:{},pk:{},ar:{it:null},clr:{}});
  function rec(h){h=h||H();const r=h&&h.get('dlv');const o=Object.assign(BLANK(),r&&r.d?clone(r.d):{});
    // rec 126: items a Festival Plan draft named in its own words read as the built-in item, so each keeps its source and its "i"
    for(const d of o.dl)for(const it of d.items||[])if(!it.k&&/^(captions|screener)$/i.test(T(it.n))){const b=byName(it.n);if(b&&!d.items.some(x=>x.k===b.k)){it.k=b.k;it.n=b.n}}
    if(!Array.isArray(o.ar.it))o.ar.it=ARCH.map(([n,w])=>({id:'k'+n.replace(/\W/g,''),n,what:w,w:[],chk:''}));
    o.pk=Object.assign({t:{},bios:null,tech:{},scr:[],files:[],ct:{},lead:'',epk:{},clips:[],cov:{},faq:null,cap:null},o.pk);o.pk.epk=Object.assign({sc:[]},o.pk.epk);return o}
  function put(o){const h=H();if(!h||!canEdit())return false;return h.put('dlv',{t:'dlv',ar:'deliv',w:['deliv'],d:o})}
  let soonT=0;const soon=()=>{clearTimeout(soonT);soonT=setTimeout(()=>{if(ON())render()},0)};
  function mut(fn,quiet){if(!canEdit()){toast('You can view Delivery, not change it');return}const o=rec();if(fn(o)===false)return;put(o);if(!quiet)soon()}
  const fileRec=k=>{const h=H();const r=h&&h.get('dlx~'+k);return r&&r.d&&(r.d.u||r.d.link)?r.d:null};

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
  // PD65: one rule for the whole site: Settings › School (GroveShell.isNYU)
  const isNYU=()=>safe(()=>GroveShell.isNYU(H()),false);
  function sitePaper(k){
    if(k==='chain'){const c=safe(()=>GroveRights.cleared(),null);if(!c)return {ok:false,d:'Rights & Chain of Title',go:"GroveShell.tool('rights','Chain')",home:'Rights & Chain of Title'};return {ok:c.open===0,d:c.line,go:"GroveShell.tool('rights','Chain')",home:'Rights & Chain of Title'}}
    if(k==='cue'){// every sheet with cues, read together
      const F=(safe(()=>GroveMusic.facts(),[])||[]).filter(x=>x.cues>0);const s=F.length?{cues:F.reduce((n,x)=>n+x.cues,0),stale:F.some(x=>x.stale),sent:F.every(x=>x.sent)}:null;const go="GroveShell.tool('clear','Music')";if(!s)return {ok:false,d:'No cues yet',go,home:'Clearances › Music'};const nd=safe(()=>GroveMusic.needs(),0),ex=safe(()=>GroveMusic.exported(),false);return {ok:!nd&&ex&&!s.stale,d:`${s.cues} cue${s.cues===1?'':'s'}${nd?` · ${nd} need${nd===1?'s':''} something`:''}${s.stale?' · out of date':ex?'':' · not exported yet'}${s.sent?' · sent':''}`,go,home:'Clearances › Music'}}
    if(k==='credits'){const f=safe(()=>GroveCredits.facts(),null);const go="GroveShell.tool('credits','Sign-Off')";if(!f||!f.lines)return {ok:false,d:'No credit list yet',go,home:'Credits'};return {ok:!!f.locked,d:f.locked?`v${f.version} signed by producer and director`:'Not signed yet',go,home:'Credits'}}
    if(k==='rel'||k==='la'||k==='prole'){const R=(safe(()=>GroveClear.rows(),[])||[]).filter(r=>!r.nn);const go=k==='la'?"GroveShell.tool('loc','Shooting Locations')":"GroveShell.tool('clear','Releases')";
      if(k==='prole'){const r=R.find(x=>x.g==='Producer Role');if(!r)return null;return {ok:(+r.st||1)>=3,d:(+r.st||1)>=3?'Signed':(+r.st||1)===2?'Sent':'Not sent',go,home:'Clearances & Releases'}}
      const L=k==='la'?R.filter(r=>r.g==='Locations'):R.filter(r=>['Cast','Featured Extras','Background'].includes(r.g));
      const I=k==='rel'?(safe(()=>GroveClear.items(),[])||[]).filter(c=>!c.nn&&c.kind!=='Music'):[];
      // the one release count (P17): people, not rows; releases and clearances said apart
      const K=safe(()=>GroveClear.relCount(k==='la'?['Locations']:['Cast','Featured Extras','Background']),null)||{n:0,signed:0,posted:0};// CR4: Not Cleared is not done, and unnamed background is covered by a crowd notice posted everywhere they work
      const ni=I.length,ci=I.filter(c=>c.stc===3).length,cv=K.posted||0;
      if(!K.n&&!ni)return {ok:false,d:k==='la'?'No location agreements':'Nothing yet',go,home:k==='la'?'Locations':'Clearances & Releases'};
      const parts=[];if(K.n)parts.push(`${K.signed} of ${K.n} ${k==='la'?'signed':'releases signed'}${cv?`, ${cv} covered by a posted crowd notice`:''}`);if(ni)parts.push(`${ci} of ${ni} clearances cleared`);
      return {ok:K.signed+cv===K.n&&ci===ni,d:parts.join(' · '),go,home:k==='la'?'Locations':'Clearances & Releases'}}
    if(k==='crew'){const n=people().filter(p=>nameOf(p)).length;return {ok:n>0,d:n?`${n} people`:'No one in People',go:"GroveShell.tool('people','Roster')",home:'People'}}
    return null}
  const regOn=()=>{const h=H();const r=h&&h.get('rts');return !!(r&&r.d&&(r.d.reg||[]).some(x=>x.k==='reg'&&T(x.no)))};
  function upPaper(o,k){const f=fileRec(k);let s=o.pw[k]||'nn';if(f)s='hand';if(k==='reg'&&regOn())s='hand';return {st:s,f,ok:s==='hand'}}
  function paperOf(o,k){if(SITE.includes(k))return sitePaper(k);if(UP.includes(k)){const u=upPaper(o,k);return {ok:u.ok,d:u.st==='hand'?'In hand':u.st==='need'?'Needed':'Not needed',home:'Paperwork',go:"GroveDeliv.go('Paperwork')"}}
    const w=o.own.find(x=>'o'+x.id===k);if(w){const f=fileRec('o'+w.id);return {ok:!!f,d:f?'In hand':'Not in hand',home:'Paperwork',go:"GroveDeliv.go('Paperwork')"}}return null}
  // press kit parts
  const PKP=[['log','Logline'],['sum','Summary'],['syS','Short synopsis'],['syL','Long synopsis'],['stmt','Director’s statement'],['notes','Production notes'],['bios','Bios'],['faq','Journalist FAQs'],['tech','Technical sheet'],['cred','Credit block'],['files','Stills & files'],['epk','EPK'],['pk','Whole press kit']];
  function pkOk(o,k){const t=o.pk.t||{};if(k==='log')return !!GroveDetails.get('logline');if(['sum','syS','syL','stmt','notes'].includes(k))return !!T(t[k]);if(k==='faq')return faqs(o).some(f=>T(f.q)&&T(f.a));if(k==='epk'){const x=o.pk.epk||{};return !!T(x.tr)}if(k==='bios')return bios(o).some(b=>T(b.t));if(k==='tech')return Object.values(techVals(o)).filter(Boolean).length>=4;if(k==='cred')return !!safe(()=>GroveCredits.facts().lines,0);if(k==='files')return (o.pk.files||[]).some(f=>T(f.link));return !!GroveDetails.get('logline')&&!!T(t.syS)}
  const asset=(o,id)=>o.as.find(x=>x.id===id)||null;
  function srcInfo(o,src){if(!src)return null;const [t,id]=[src[0],src.slice(2)];
    if(t==='a'){const x=asset(o,id);return x?{t,n:x.n||'Asset',d:[x.cut?cutName(x.cut):'',x.fmt].filter(Boolean).join(' · '),x,go:`GroveDeliv.asel(${a(id)})`}:null}
    if(t==='p'){const p=paperOf(o,id);return p?{t,n:pname(id)==='Releases & licenses'?'Releases & licenses':pname(id),d:p.d,ok:p.ok,go:p.go,home:p.home}:null}
    if(t==='k'){const p=PKP.find(x=>x[0]===id);return p?{t,n:'Press Kit · '+p[1],ok:pkOk(o,id),go:"GroveDeliv.go('Press Kit')"}:null}return null}
  const cutName=id=>{const c=cuts().find(x=>x.id===id);return c?c.n:(String(id).startsWith('t:')?id.slice(2):'')};
  // a new item's starting source
  const AS_RE={screener:/screener/i,master:/master/i,mezz:/mezz|master/i,dcp:/dcp/i,textless:/textless/i,trailer:/trailer/i,stereo:/stereo|mix/i,m51:/5\.1/i,me:/m ?& ?e|m&e/i,stems:/stem/i,sdh:/caption|sdh/i,cc:/caption/i,subs:/subtitle/i,poster:/poster/i,keyart:/key art|poster/i,stills:/still/i,bts:/behind/i};
  const PK_OF={syn:'k:syS',stmt:'k:stmt',pnotes:'k:notes',bios:'k:bios',tech:'k:tech',epk:'k:epk',pk:'k:pk'};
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
    if(!it.src&&['me','textless','stems'].includes(it.k)&&stOf(o,it)==='need')F.push({key:it.id+':none',sig:'1',t:'Nobody has made this yet.',fix:'Assets',go:"GroveDeliv.go('Assets')"});
    if(it.src&&!s)F.push({key:it.id+':gone',sig:it.src,t:'What this came from was removed',fix:'',go:''});
    return F.filter(f=>o.clr[f.key]!==f.sig)}

  // ---------- page state
  let selLocal='';
  let pkSeg='Text';let why=new Set(),fold={},newOn=false,newSel={},newOwn=[],newTpl='',newN='',newDue='',tip='',aSel=null,cmp=false,dlMenu=false,bioEd=null;
  const btn=(l,on,o)=>`<button type="button" class="dv-btn${o&&o.or?' o':''}${o&&o.s?' s':''}" ${o&&o.dis?'disabled':''} ${o&&o.al?`aria-label="${e(o.al)}"`:''} onclick="${on}">${l}</button>`;
  const top=(h1,right)=>`<div class="dv-top"><h1>${h1}</h1><div class="sp">${right||''}</div></div>`;
  const grp=(key,t,cnt,body,dflt)=>{const op=key in fold?fold[key]:dflt;return `<details class="dv-g" ${op?'open':''} ontoggle="GroveDeliv.fold(${a(key)},this.open)"><summary><span class="car">›</span><b>${t}</b><span class="cnt">${e(cnt)}</span></summary>${body}</details>`};
  const dis=()=>canEdit()?'':'disabled';
  const inp=(al,v,on,o)=>`<input class="dv-in${o&&o.cls?' '+o.cls:''}" aria-label="${e(al)}" ${o&&o.type?`type="${o.type}"`:''} ${o&&o.list?`list="${o.list}"`:''} ${o&&o.ph?`placeholder="${e(o.ph)}"`:''} value="${e(v??'')}" ${dis()} onchange="${on}">`;
  // a delivery's due date: its own typed date (a festival's deadline), else counted back from Settings' Delivery date (bk days, business days when bb)
  const dueOf=d=>d.due||(window.GroveDates?GroveDates.back(d.bk||0,!!d.bb,H()):'');
  const sel=(al,v,opts,on,cls)=>`<select class="dv-in${cls?' '+cls:''}" aria-label="${e(al)}" ${dis()} onchange="${on}">${opts.map(x=>{const [k,l]=Array.isArray(x)?x:[x,x];return `<option value="${e(k)}" ${k===v?'selected':''}>${e(l)}</option>`}).join('')}</select>`;
  const fl=(l,c)=>`<label class="dv-f"><span>${l}</span>${c}</label>`;
  const iBtn=(k,n)=>info(k)?`<button type="button" class="dv-i${tip===k?' on':''}" aria-label="What is ${e(n)}" onclick="event.preventDefault();event.stopPropagation();GroveDeliv.tip(${a(k)})">i</button>`:'';
  const tipBox=k=>tip===k&&info(k)?`<div class="dv-tip">${e(info(k))}</div>`:'';
  // rec 122: how far the film is cleared is Rights' own line; Delivery shows it as a link to it
  const clearedH=()=>{const c=safe(()=>GroveRights.cleared(),null);if(!c||!window.GroveGo)return '';return `<div class="dv-meta"><span class="dv-cfl">Rights</span>${GroveGo.fact(e(c.line.replace(/^./,x=>x.toUpperCase())),{t:'rights',p:'Chain',f:'.rt-cf',title:'Rights & Chain of Title'})}</div>`};
  // the festival a delivery is for (kept when Festival Plan drafted it; an older one is matched by its name), and its rule sheet
  let libOn=false;function festOf(d){const L=window.GroveFestLib;if(!L)return null;if(!L.ready()){if(!libOn&&(d.fid||window.GroveFest)){libOn=true;L.load().then(()=>{if(ON())render()}).catch(()=>{})}return null}
    try{return L.using(H(),()=>d.fid?L.sheet(d.fid):L.all().find(S=>T(S.name).toLowerCase()===T(d.n).toLowerCase()))||null}catch(x){return null}}
  const FK={'exhibition format':'master','screener format':'screener',subtitles:'cc','credit cap':'credits'};
  function sheetRow(S,it){if(!S||!T(it.spec))return null;return (S.rows||[]).find(r=>FK[r.kind]===it.k&&T(r.value)===T(it.spec))||null}
  // rec 128: a festival whose sheet keeps laurels off the film
  const noLaurels=S=>!!S&&(S.rows||[]).some(r=>/\bno\b[^.;]*laurels?/i.test(r.value||''));
  const isLate=(o,d)=>{const x=dueOf(d);return !!x&&x<today()&&d.items.some(it=>!['sent','acc'].includes(stOf(o,it)))};
  const stSel=(o,it)=>{const s=stOf(o,it);return `<select class="dv-st ${s}" aria-label="Status" ${dis()} onchange="GroveDeliv.iset(${a(it.id)},'st',this.value)">${ST.map(([k,l])=>`<option value="${k}" ${k===s?'selected':''}>${l}</option>`).join('')}</select>`};
  function srcOpts(o){const out=[['','—']];
    o.as.forEach(x=>out.push(['a:'+x.id,'Asset · '+(x.n||'Asset')]));
    SITE.forEach(k=>{if(sitePaper(k))out.push(['p:'+k,pname(k)])});UP.forEach(k=>out.push(['p:'+k,pname(k)]));o.own.forEach(w=>out.push(['p:o'+w.id,T(w.n)||'Paper']));
    PKP.forEach(([k,n])=>out.push(['k:'+k,'Press Kit · '+n]));return out}

  // ---------- Deliveries
  // deliveries Festival Plan drafted when a festival accepted the film, waiting here for someone who can edit Delivery (PD55, PD56)
  const waiting=h=>{h=h||H();return h?h.all('dvd').filter(r=>r.d&&!r.d.st&&r.d.fid).sort((x,y)=>(x.d.at||0)-(y.d.at||0)):[]};
  const waitH=()=>{const W=waiting(),ed=canEdit();return W.map(r=>`<div class="dv-card dv-wt"><b>${e(r.d.n||'Festival')}</b><em>Draft</em>${r.d.due?`<span>Due ${e(md(r.d.due))}</span>`:''}<span>${(r.d.rows||[]).map(x=>e((byName(x.n)||x).n)).join(', ')}</span>${ed?`<span class="dv-wb">${btn('Confirm',`GroveDeliv.draftOk(${a(r.id)})`,{or:1,s:1})}${btn('Dismiss',`GroveDeliv.draftNo(${a(r.id)})`,{s:1})}</span>`:''}</div>`).join('')};
  function delivHTML(){const o=rec(),ed=canEdit();if(newOn)return newHTML(o);
    const D=o.dl.find(x=>x.id===selId(o))||o.dl[0];
    const card=d=>{const its=d.items;const rd=its.filter(it=>['ready','sent','acc'].includes(stOf(o,it))).length;const fx=its.reduce((s,it)=>s+itemFlags(o,it).length,0);
      return `<button type="button" class="dv-card${D&&d.id===D.id?' on':''}" onclick="GroveDeliv.pick(${a(d.id)})"><b>${e(d.n||'Delivery')}</b>${dueOf(d)?`<span${isLate(o,d)?' class="dv-op"':''}>Due ${e(md(dueOf(d)))}${isLate(o,d)?' · Late':''}</span>`:''}<span>${rd} of ${its.length} Ready</span>${fx?`<em>${fx} to fix</em>`:''}${noLaurels(festOf(d))?'<em>No Laurels Allowed</em>':''}</button>`};
    let h=top('Deliveries',o.dl.length>1||cmp?btn(cmp?'Close compare':'Compare','GroveDeliv.cmp()'):'')+clearedH();
    if(cmp&&o.dl.length)return h+compareHTML(o);
    const wt=waitH();if(wt)h+=`<div class="dv-list dv-wl">${wt}</div>`;
    h+=`<div class="dv-list${o.dl.length?'':' dv-wl'}">${o.dl.map(card).join('')}${ed?`<button type="button" class="dv-card add" onclick="GroveDeliv.newOpen()">+ Delivery</button>`:''}</div>`;
    if(o.dl.length)h+=`<select class="dv-in dv-dpick" aria-label="Delivery" onchange="GroveDeliv.pick(this.value)">${o.dl.map(d=>`<option value="${e(d.id)}" ${D&&d.id===D.id?'selected':''}>${e(d.n||'Delivery')}${dueOf(d)?' · due '+e(mdS(dueOf(d))):''}</option>`).join('')}</select>`;
    if(!D)return h+(wt?'':`<div class="dv-empty">No deliveries yet.</div>`);
    h+=`<div class="dv-hd"><div class="dv-ht"><input class="dv-nm" aria-label="Recipient" value="${e(D.n)}" ${dis()} onchange="GroveDeliv.dset(${a(D.id)},'n',this.value)"><div class="dv-meta"><label>Due <select class="dv-in" aria-label="Due" ${dis()} onchange="GroveDeliv.dueKind(${a(D.id)},this.value)"><option value="b" ${D.due?'':'selected'}>From the delivery date</option><option value="o" ${D.due?'selected':''}>Its own date</option></select></label>${D.due?inp('Due date',D.due,`GroveDeliv.dset(${a(D.id)},'due',this.value)`,{type:'date'}):`<span class="dv-bk">${inp('Days before',D.bk||0,`GroveDeliv.dset(${a(D.id)},'bk',this.value)`,{cls:'n'})}<select class="dv-in" aria-label="Kind of days" ${dis()} onchange="GroveDeliv.dset(${a(D.id)},'bb',this.value)"><option value="" ${D.bb?'':'selected'}>days before</option><option value="1" ${D.bb?'selected':''}>business days before</option></select>${GroveDates.keyFact(GroveDates.delivery(H())?(dueOf(D)?md(dueOf(D)):''):'Set the delivery date','deliv')}</span>`}<label>Recipient folder ${inp('Recipient folder',D.fold,`GroveDeliv.dset(${a(D.id)},'fold',this.value)`,{ph:'Link or location',cls:'w'})}</label>${T(D.fold)&&/^https?:/i.test(T(D.fold))?`<a class="dv-a" href="${e(T(D.fold))}" target="_blank" rel="noopener">Open</a>`:''}</div></div>
      <div class="dv-ha">${ed?btn('Save as template',`GroveDeliv.tplSave(${a(D.id)})`):''}<div class="dv-dd">${btn('Download ▾','GroveDeliv.dlm()',{or:1})}${dlMenu?`<div class="dv-ddm">${btn('Delivery requirements · PDF',`GroveDeliv.print('list',${a(D.id)})`)}${btn('Delivery paper · PDF',`GroveDeliv.print('paper',${a(D.id)})`)}${btn('Delivery paper · ZIP',`GroveDeliv.zip(${a(D.id)})`)}</div>`:''}</div>${ed?`<button type="button" class="dv-x" aria-label="Remove delivery" onclick="GroveDeliv.ddel(${a(D.id)},this)">✕</button>`:''}</div></div>`;
    const opts=srcOpts(o),FS=festOf(D);
    const rows=D.items.map(it=>{const F=itemFlags(o,it);const s=srcInfo(o,it.src);const op=why.has(it.id);const st=stOf(o,it);
      let r=`<tr class="dv-r"><td class="dv-e${F.length?' bad':''}" ${F.length?`onclick="GroveDeliv.why(${a(it.id)})" title="What’s wrong"`:''}></td><td class="dv-w"><span class="dv-wn">${it.k?`<b>${e(it.n)}</b>${iBtn(it.k,it.n)}`:inp('Item',it.n,`GroveDeliv.iset(${a(it.id)},'n',this.value)`,{cls:'b'})}</span>${tipBox(it.k)}</td>
        <td>${inp('Their requirement',it.spec,`GroveDeliv.iset(${a(it.id)},'spec',this.value)`,{ph:'Requirement',cls:'rq'})}${(()=>{const r=sheetRow(FS,it);return r&&window.GroveGo?`<div class="dv-meta">${safe(()=>GroveFestLib.chip(GroveFestLib.kChip(r)),'')} ${GroveGo.fact('Rule Sheet',{t:'fest',p:'Festivals',f:'.fl-rw',o:{run:['GroveFest.sheet',FS.id]},title:'Rule Sheet · Festival Plan'})}</div>`:''})()}</td>
        <td class="dv-src">${sel('Comes from',it.src||'',opts,`GroveDeliv.iset(${a(it.id)},'src',this.value)`)}${s&&s.d?`<button type="button" class="dv-sd" onclick="${e(s.go)}">${e(s.d)}</button>`:''}</td>
        <td>${stSel(o,it)}</td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove item" onclick="GroveDeliv.idel(${a(it.id)},this)">✕</button>`:''}</td></tr>`;
      if(st==='rej')r+=`<tr class="dv-rj"><td></td><td colspan="5"><div class="dv-rjw">${fl('Reason',inp('Rejection reason',it.rr,`GroveDeliv.iset(${a(it.id)},'rr',this.value)`))}${fl('Submission',inp('Submission',it.sub,`GroveDeliv.iset(${a(it.id)},'sub',this.value)`,{ph:'1'}))}</div></td></tr>`;
      if(F.length&&(op||why.has('*')))r+=F.map(f=>`<tr class="dv-why"><td colspan="6"><b>Check</b><span>${e(f.t)}</span>${f.go?btn('Open in '+e(f.fix),e(f.go),{s:1}):''}${ed?btn('Clear',`GroveDeliv.clear(${a(f.key)},${a(f.sig)})`,{s:1}):''}</td></tr>`).join('');
      return r}).join('');
    const nm=[...NAMES.values()].filter(x=>!D.items.some(it=>it.k===x.k));
    h+=`<table class="dv-t"><colgroup><col style="width:8px"><col style="width:22%"><col><col style="width:27%"><col style="width:118px"><col style="width:34px"></colgroup><thead><tr><th></th><th>Item</th><th>Their Requirement</th><th>Comes From</th><th>Status</th><th></th></tr></thead><tbody>${rows||''}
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
    const list=`<table class="dv-t dv-as"><colgroup><col style="width:8px"><col style="width:22%"><col><col style="width:30%"><col style="width:120px"></colgroup><thead><tr><th></th><th>Asset · Cut</th><th>Facts</th><th>Where It Lives</th><th>Checked</th></tr></thead><tbody>${rows||`<tr><td></td><td colspan="4" class="dv-empty">No assets yet.</td></tr>`}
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
          ${ed?`<input class="dv-in add" aria-label="Add A Check" placeholder="+ Check" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.ckadd(${a(x.id)},this.value)">`:''}</div></details>
        ${used.length?`<details class="dv-pd"><summary>Used in · ${used.length}</summary><div class="dv-cl">${used.map(u=>`<span>${e(u)}</span>`).join('')}</div></details>`:''}
        ${ed?`<div class="dv-pa"><button type="button" class="dv-btn s" onclick="GroveDeliv.adel(${a(x.id)},this)">Remove asset</button></div>`:''}</div>`}
    return h+`<div class="dv-two${x?' has':''}"><div class="dv-tw">${list}</div>${pn}</div>`}

  // ---------- Paperwork
  function paperHTML(){const o=rec(),ed=canEdit();
    const site=SITE.map(k=>[k,sitePaper(k)]).filter(x=>x[1]);
    const sRows=site.map(([k,p])=>`<tr class="dv-r"><td class="dv-e"></td><td><b>${e(pname(k))}</b>${iBtn(k,pname(k))}${tipBox(k)}</td><td><button type="button" class="dv-a" onclick="${e(p.go)}">${e(p.home)}</button></td><td><span class="dv-tag ${p.ok?'ok':'no'}">${p.ok?'Ready':'Not ready'}</span></td><td>${e(p.d)}</td></tr>`).join('');
    const upCell=k=>{const f=fileRec(k);if(f)return `<span class="dv-file">${f.link&&!f.u?`<a class="dv-a" href="${e(f.link)}" target="_blank" rel="noopener">${e(f.n||'Kept elsewhere')}${window.GROVE_AR||''}</a>`:`<button type="button" class="dv-a" onclick="GroveDeliv.view(${a(k)})">${e(f.n||'Paper')}</button>`}${ed?`<button type="button" class="dv-x" aria-label="Remove the paper" onclick="GroveDeliv.unfile(${a(k)},this)">✕</button>`:''}</span>`;return ed?btn('Upload',`GroveDeliv.upload(${a(k)})`,{s:1})+' '+btn('Link',`GroveDeliv.linkIt(${a(k)})`,{s:1}):''};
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
      h+=grp('pw:eo','E&amp;O',eoS==='hand'?'In hand':'Needed',`<div class="dv-g4">${f('ins','Insurer')}${f('nmd','Named insured')}${f('add','Additional insureds')}${f('lim','Limit per claim / aggregate')}${f('ded','Deductible')}${f('term','Term')}${f('terr','Territory')}${fl('Certificate',upCell('eo'))}</div>${(()=>{let A=[];try{A=window.GroveRights&&GroveRights.annotated?GroveRights.annotated():[]}catch(x){}return A.length?`<div style="padding:0 16px 14px"><b>Annotated script</b> <span style="font-weight:400">from Rights &amp; Chain of Title</span>${A.map(a=>`<div style="display:flex;gap:10px;align-items:center;margin-top:6px"><span>${e(a.what)}</span><span class="dv-chip" style="font-weight:900">${e(a.st)}${a.file?' · uploaded':''}</span><button type="button" class="dv-a" onclick="GroveShell.tool('rights','Owner & Sources')">Open in Rights</button></div>`).join('')}</div>`:''})()}`,true)}
    return h}

  // ---------- Press Kit
  const TECH=[['rt','Runtime (min:sec)'],['ar','Aspect ratio'],['snd','Sound'],['lang','Language'],['ctry','Country'],['yr','Year'],['fmt','Shot on']];
  function techAuto(k){if(k==='rt'){const r=lockRt();return r!=null?ms(r):''}if(k==='yr'){const y=safe(()=>GroveRights.firstYear(),null);return String(y||new Date().getFullYear())}return ''}
  function techVals(o){const t=o.pk.tech||{};const out={};TECH.forEach(([k])=>out[k]=k in t?t[k]:techAuto(k));return out}
  function bios(o){if(Array.isArray(o.pk.bios))return o.pk.bios;const P=people();const out=[];const add=(p,r)=>{if(p&&nameOf(p)&&!out.some(b=>b.pid===p.id))out.push({id:'b'+p.id,pid:p.id,n:nameOf(p),r,t:''})};
    P.filter(p=>p.kind==='crew'&&titles(p).some(t=>/^director$/i.test(t))).forEach(p=>add(p,'Director'));
    P.filter(p=>p.kind==='crew'&&titles(p).some(t=>/^(co-?)?producer$/i.test(t))).forEach(p=>add(p,titles(p).find(t=>/producer/i.test(t))));
    P.filter(p=>p.kind==='cast'&&nameOf(p)).slice(0,2).forEach(p=>add(p,safe(()=>{const c=CAST[p.ck]||{};return T(c.ch||c.name||'').toLowerCase().replace(/(^|[\s\-'(])([a-z])/g,(m,b,c2)=>b+c2.toUpperCase())},'')||'Cast'));return out}
  // starting journalist questions and capture list (hers to change; unanswered questions never print)
  const FAQ0=['Where did the idea for the film come from?','Why did you want to tell this story now?','How did you find your cast?','Where did you shoot, and for how long?','What was the hardest part of making it?','What do you hope audiences take from it?','What are you working on next?'];
  const CAP0=[['stills','Stills from the film'],['bts','Behind-the-scenes stills'],['epk','EPK interviews']];
  const faqs=o=>Array.isArray(o.pk.faq)?o.pk.faq:FAQ0.map((q,i)=>({id:'q'+i,q,a:''}));
  const caps=o=>Array.isArray(o.pk.cap)?o.pk.cap:CAP0.map(([k,n])=>({id:'c'+k,k,n,who:'',when:'',done:false}));
  // word targets: [min,max]
  const WT={sum:[25,50],syS:[100,250],syL:[500,1000],notes:[500,null],bio:[100,500]};
  const wcH=(v,k)=>{const n=words(v);const r=WT[k];const bad=r&&n&&((r[0]&&n<r[0])||(r[1]&&n>r[1]));return `<span class="dv-wc${bad?' dv-bad':''}">${n} word${n===1?'':'s'}</span>`};
  const rng=k=>{const r=WT[k];return r?`${r[0].toLocaleString()}${r[1]?'–'+r[1].toLocaleString():'+'} words`:''};
  // press clips wait for the first public screening that has happened
  // Festival Plan owns screening and award history once it has any (agreed Dec 8); the press kit reads it
  // an award without Use Laurel stays out of the kit (hers, Dec 27)
  const fpScr=()=>safe(()=>{const F=window.GroveFest?GroveFest.screenings():null;return F?F.filter(x=>x.k!=='Award'||x.laurel):null},null);// Festival Plan's, and any typed here before it held them (rec 128): never listed twice
  const typedScr=(o,F)=>(o.pk.scr||[]).filter(x=>!(F||[]).some(y=>y.d===x.d&&(T(y.n).toLowerCase().includes(T(x.n).toLowerCase())||T(x.n).toLowerCase().includes(T(y.n).toLowerCase()))));
  const scrOf=o=>{const F=fpScr();return F?F.concat(typedScr(o,F)):o.pk.scr||[]};
  // only what has happened prints: a screening from its date on, an award once its date (if it has one) has passed
  const played=x=>x.k==='Award'||x.k==='Laurel'?!x.d||x.d<=today():!!x.d&&x.d<=today();
  function firstPublic(o){const L=scrOf(o).filter(x=>x.pub!=='Invite-only'&&(x.k||'Screening')==='Screening'&&x.d&&x.d<=today()).map(x=>x.d).sort();return L[0]||''}
  const clipsOut=o=>firstPublic(o)?(o.pk.clips||[]).filter(c=>c.ok&&(T(c.q)||T(c.o))):[];
  const leadOf=o=>{const F=o.pk.files||[];return F.find(f=>f.id===o.pk.lead)||null};
  const msP=v=>{v=T(v);if(!v)return null;const m=/^(\d+):(\d{1,2})$/.exec(v);if(m&&+m[2]<60)return +m[1]*60+ +m[2];if(/^\d+$/.test(v))return +v;return undefined};
  const SEGS=['Text','Bios','Media','Press','Facts'];
  function pkHTML(){const o=rec(),ed=canEdit();const t=o.pk.t||{};
    const ib=k=>`<button type="button" class="dv-i${tip===k?' on':''}" aria-label="What this is" onclick="event.preventDefault();event.stopPropagation();GroveDeliv.tip(${a(k)})">i</button>`;
    const tx=(k,l,rows)=>`<div class="dv-tx"><div class="dv-txl"><span class="dv-txn">${l}${ib('pk:'+k)}</span>${WT[k]?`<span class="dv-rg">${rng(k)}</span>`:''}</div><textarea id="dvT${k}" rows="${rows}" aria-label="${e(l)}" ${dis()} oninput="this.nextElementSibling.outerHTML=GroveDeliv.wc(this.value,'${k}')" onchange="GroveDeliv.pkt('${k}',this.value)">${e(t[k]||'')}</textarea>${wcH(t[k],k)}${tip==='pk:'+k?`<div class="dv-txt">${tipBox('pk:'+k)}</div>`:''}</div>`;
    let h=top('Press Kit',btn('PDF',"GroveDeliv.print('pk')")+btn('Word','GroveDeliv.pkWord()'));
    if(!SEGS.includes(pkSeg))pkSeg='Text';
    h+=`<div class="dv-seg" role="tablist">${SEGS.map(s=>`<button type="button" role="tab" class="${s===pkSeg?'on':''}" onclick="GroveDeliv.pkSeg(${a(s)})">${s}</button>`).join('')}</div>`;
    if(pkSeg==='Text'){
      const SY=[['sum','Summary',3],['syS','Short synopsis',5],['syL','Long synopsis',10]];
      h+=grp('pk:t','Synopses',`${SY.filter(x=>T(t[x[0]])).length+(GroveDetails.get('logline')?1:0)} of 4`,`<div class="dv-tx"><div class="dv-txl"><span class="dv-txn">Logline${ib('pk:log')}</span></div>${GroveDetails.line('logline',e)}${tip==='pk:log'?`<div class="dv-txt">${tipBox('pk:log')}</div>`:''}</div>`+SY.map(x=>tx(...x)).join(''),true);
      const NT=[['stmt','Director’s statement',6],['notes','Production notes',10]];
      h+=grp('pk:n','Statement &amp; production notes',`${NT.filter(x=>T(t[x[0]])).length} of 2`,NT.map(x=>tx(...x)).join(''),true);
      const Q=faqs(o);
      h+=grp('pk:faq','Journalist FAQs'+ib('pk:faq'),`${Q.filter(f=>T(f.q)&&T(f.a)).length} answered`,`${tip==='pk:faq'?`<div class="dv-pad">${tipBox('pk:faq')}</div>`:''}<table class="dv-t dv-ed"><colgroup><col style="width:36%"><col><col style="width:34px"></colgroup><tbody>${Q.map(f=>`<tr class="dv-r"><td><textarea class="dv-in b" rows="2" aria-label="Question" ${dis()} onchange="GroveDeliv.qset(${a(f.id)},'q',this.value)">${e(f.q)}</textarea></td><td><textarea class="dv-in" rows="${T(f.a)?3:2}" aria-label="Answer to ${e(f.q)}" placeholder="Answer" ${dis()} onchange="GroveDeliv.qset(${a(f.id)},'a',this.value)">${e(f.a||'')}</textarea></td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove question" onclick="GroveDeliv.qdel(${a(f.id)},this)">✕</button>`:''}</td></tr>`).join('')}
        ${ed?`<tr class="dv-addr"><td colspan="3"><input class="dv-in add" aria-label="Add a question" placeholder="+ Question" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.qadd(this.value)"></td></tr>`:''}</tbody></table>`,false)}
    else if(pkSeg==='Bios'){const B=bios(o);
      h+=grp('pk:st','The filmmaker’s story',T(t.story)?wcH(t.story).replace(/<[^>]+>/g,''):'',tx('story','The filmmaker’s story',6),true);
      h+=grp('pk:b','Bios',`${B.filter(b=>T(b.t)).length} of ${B.length} · ${rng('bio')} each`,`<table class="dv-t dv-ed dv-bio"><colgroup><col style="width:8px"><col style="width:20%"><col style="width:17%"><col><col style="width:78px"><col style="width:34px"></colgroup><tbody>${B.map(b=>`<tr class="dv-r"><td class="dv-e"></td><td><b>${e(b.n)}</b></td><td>${inp('Role',b.r,`GroveDeliv.bset(${a(b.id)},'r',this.value)`)}</td><td><textarea class="dv-in" rows="${T(b.t)?4:1}" aria-label="Bio of ${e(b.n)}" placeholder="Bio" ${dis()} oninput="this.closest('tr').querySelector('.dv-wc').outerHTML=GroveDeliv.wc(this.value,'bio')" onchange="GroveDeliv.bset(${a(b.id)},'t',this.value)">${e(b.t||'')}</textarea></td><td>${wcH(b.t,'bio')}</td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove bio" onclick="GroveDeliv.bdel(${a(b.id)},this)">✕</button>`:''}</td></tr>`).join('')}
        ${ed?`<tr class="dv-addr"><td></td><td colspan="5"><input class="dv-in add" list="dvPeople" aria-label="Add a bio" placeholder="+ Person from People" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.badd(this.value)"><datalist id="dvPeople">${people().filter(p=>nameOf(p)&&!B.some(b=>b.pid===p.id)).map(p=>`<option value="${e(nameOf(p))}">`).join('')}</datalist></td></tr>`:''}</tbody></table>`,true);
      const C=o.pk.ct||{};
      h+=grp('pk:ct','Press contact',T(C.n)||'',`<div class="dv-g4">${fl('Name',inp('Contact name',C.n,"GroveDeliv.ct('n',this.value)"))}${fl('Email',inp('Contact email',C.e,"GroveDeliv.ct('e',this.value)"))}${fl('Phone',inp('Contact phone',C.p,"GroveDeliv.ct('p',this.value)"))}</div>`,false)}
    else if(pkSeg==='Media'){const F=o.pk.files||[];const L=leadOf(o);
      h+=grp('pk:f','Stills &amp; files'+ib('pk:lead'),`${F.filter(f=>T(f.link)).length} linked${L?' · lead: '+T(L.n):''}`,`${tip==='pk:lead'?`<div class="dv-pad">${tipBox('pk:lead')}</div>`:''}<table class="dv-t dv-ed dv-stl"><colgroup><col style="width:8px"><col style="width:78px"><col style="width:15%"><col><col style="width:15%"><col style="width:13%"><col style="width:22%"><col style="width:34px"></colgroup><thead><tr><th></th><th>Lead</th><th>File</th><th>Actors &amp; Characters</th><th>Photographer</th><th>Copyright</th><th>Link</th><th></th></tr></thead><tbody>${F.map(f=>`<tr class="dv-r"><td class="dv-e${T(f.link)?'':' bad'}"></td><td class="dv-ld"><label><input type="radio" name="dvLead" aria-label="Lead image ${e(f.n)}" ${o.pk.lead===f.id?'checked':''} ${dis()} onclick="GroveDeliv.lead(${a(f.id)})"><span class="dv-lbm">Lead image</span></label></td><td>${inp('File',f.n,`GroveDeliv.fset(${a(f.id)},'n',this.value)`,{cls:'b'})}</td><td>${inp('Actors and characters',f.cap,`GroveDeliv.fset(${a(f.id)},'cap',this.value)`,{ph:'Actor as Character'})}</td><td>${inp('Photographer',f.ph,`GroveDeliv.fset(${a(f.id)},'ph',this.value)`,{ph:'Photo: name'})}</td><td>${inp('Copyright',f.cr,`GroveDeliv.fset(${a(f.id)},'cr',this.value)`,{ph:'© year owner'})}</td><td>${inp('Link',f.link,`GroveDeliv.fset(${a(f.id)},'link',this.value)`,{ph:'Link'})}</td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove file" onclick="GroveDeliv.fdel(${a(f.id)},this)">✕</button>`:''}</td></tr>`).join('')}
        ${ed?`<tr class="dv-addr"><td></td><td colspan="7"><input class="dv-in add" aria-label="Add a file" placeholder="+ Still or file by link" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.fadd(this.value)"></td></tr>`:''}</tbody></table>`,true);
      const X=o.pk.epk||{};const SC=X.sc||[];const nE=['tr','split','logo'].filter(k=>T(X[k])).length+SC.filter(z=>T(z.link)).length;
      const lnk=(k,l)=>`<tr class="dv-r"><td class="dv-e"></td><td><b>${l}</b>${['split','logo'].includes(k)?ib('pk:'+k):''}${tipBox('pk:'+k)}</td><td colspan="2">${inp(l+' link',X[k],`GroveDeliv.epk('${k}',this.value)`,{ph:'Link'})}</td><td></td></tr>`;
      h+=grp('pk:epk','EPK',nE?`${nE} linked`:'',`<table class="dv-t dv-ed"><colgroup><col style="width:8px"><col style="width:26%"><col><col style="width:110px"><col style="width:34px"></colgroup><tbody>${lnk('tr','Trailer')}${lnk('split','Split-track trailer')}${lnk('logo','Title-logo still')}
        <tr class="dv-sh"><td></td><td colspan="4"><b>Selected scenes</b>${ib('pk:sc')}${tipBox('pk:sc')}</td></tr>
        ${SC.map(z=>`<tr class="dv-r"><td class="dv-e${z.rt>60?' bad':''}" ${z.rt>60?'title="Over one minute"':''}></td><td>${inp('Scene',z.n,`GroveDeliv.scn(${a(z.id)},'n',this.value)`,{cls:'b'})}</td><td>${inp('Scene link',z.link,`GroveDeliv.scn(${a(z.id)},'link',this.value)`,{ph:'Link'})}</td><td>${inp('Running time (min:sec)',z.rt!=null?ms(z.rt):'',`GroveDeliv.scn(${a(z.id)},'rt',this.value)`,{ph:'0:45 (min:sec)',cls:z.rt>60?'dv-over':''})}</td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove scene" onclick="GroveDeliv.scdl(${a(z.id)},this)">✕</button>`:''}</td></tr>`).join('')}
        ${ed?`<tr class="dv-addr"><td></td><td colspan="4"><input class="dv-in add" aria-label="Add a selected scene" placeholder="+ Scene" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.scnadd(this.value)"></td></tr>`:''}
        <tr class="dv-sh"><td></td><td colspan="4"><b>Usage terms</b>${ib('pk:use')}${tipBox('pk:use')}</td></tr>
        <tr class="dv-r"><td></td><td colspan="3"><textarea class="dv-in" rows="2" aria-label="Usage terms" placeholder="For press and festival promotion of the film only." ${dis()} onchange="GroveDeliv.epk('use',this.value)">${e(X.use||'')}</textarea></td><td></td></tr>
        <tr class="dv-r"><td></td><td colspan="3"><div class="dv-win">${fl('From',inp('Usage from',X.from,"GroveDeliv.epk('from',this.value)",{type:'date'}))}${fl('Until',inp('Usage until',X.to,"GroveDeliv.epk('to',this.value)",{type:'date'}))}</div></td><td></td></tr></tbody></table>`,false);
      const CP=caps(o);
      h+=grp('pk:cap','Capture during production'+ib('pk:cap'),`${CP.filter(c=>c.done).length} of ${CP.length} done`,`${tip==='pk:cap'?`<div class="dv-pad">${tipBox('pk:cap')}</div>`:''}<table class="dv-t dv-ed"><colgroup><col style="width:44px"><col style="width:30%"><col><col style="width:26%"><col style="width:34px"></colgroup><thead><tr><th>Done</th><th>What</th><th>Who</th><th>When</th><th></th></tr></thead><tbody>${CP.map(c=>`<tr class="dv-r${c.done?' dv-dn':''}"><td class="dv-ld"><label><input type="checkbox" aria-label="Done: ${e(c.n)}" ${c.done?'checked':''} ${dis()} onchange="GroveDeliv.cset(${a(c.id)},'done',this.checked)"><span class="dv-lbm">Done</span></label></td><td><span class="dv-wn">${inp('What to capture',c.n,`GroveDeliv.cset(${a(c.id)},'n',this.value)`,{cls:'b'})}${c.k?ib('cap:'+c.k):''}</span>${c.k?tipBox('cap:'+c.k):''}</td><td>${inp('Who captures '+c.n,c.who,`GroveDeliv.cset(${a(c.id)},'who',this.value)`,{ph:'Who',list:'dvPeople2'})}</td><td>${inp('When '+c.n,c.when,`GroveDeliv.cset(${a(c.id)},'when',this.value)`,{ph:'Shoot days'})}</td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove capture item" onclick="GroveDeliv.cdel(${a(c.id)},this)">✕</button>`:''}</td></tr>`).join('')}
        ${ed?`<tr class="dv-addr"><td colspan="5"><input class="dv-in add" aria-label="Add something to capture" placeholder="+ Something to capture" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.cadd(this.value)"></td></tr>`:''}</tbody></table><datalist id="dvPeople2">${people().filter(p=>nameOf(p)).map(p=>`<option value="${e(nameOf(p))}">`).join('')}</datalist>`,true)}
    else if(pkSeg==='Press'){const S=o.pk.scr||[];const FS=fpScr();
      const S1=FS?typedScr(o,FS):S;const row1=x=>`<tr class="dv-r"><td>${e(md(x.d))}</td><td><b>${e(x.n)}</b></td><td>${e(x.k)}${x.laurel?' · Laurel':''}</td><td>${e(x.pub)}</td></tr>`;const PL=(FS||[]).filter(played),UPC=(FS||[]).filter(x=>!played(x));const hd=(t,L)=>L.length?`<tr class="dv-r"><td colspan="4"><b>${t}</b> · ${L.length}</td></tr>${L.map(row1).join('')}`:'';
      if(FS)h+=grp('pk:scr','Screenings &amp; awards',[PL.length?`${PL.length} Played`:'',UPC.length?`${UPC.length} Upcoming`:''].filter(Boolean).join(' · '),`<table class="dv-t"><tbody>${hd('Played',PL)}${hd('Upcoming',UPC)}<tr class="dv-addr"><td colspan="4"><button type="button" class="dv-sd" onclick="GroveShell.tool('fest','Screenings')">From Festival Plan › Screenings</button></td></tr></tbody></table>`,true);
      if(!FS||S1.length)h+=grp('pk:scr2',FS?'Typed Here':'Screenings &amp; awards',String(S1.length),`<table class="dv-t dv-ed"><colgroup><col style="width:150px"><col><col style="width:130px"><col style="width:150px"><col style="width:34px"></colgroup><tbody>${S1.map(x=>`<tr class="dv-r"><td>${inp('Date',x.d,`GroveDeliv.scset(${a(x.id)},'d',this.value)`,{type:'date'})}</td><td>${inp('Screening or award',x.n,`GroveDeliv.scset(${a(x.id)},'n',this.value)`,{cls:'b'})}</td><td>${sel('Kind',x.k||'Screening',['Screening','Award','Laurel'],`GroveDeliv.scset(${a(x.id)},'k',this.value)`)}</td><td>${sel('Public or invite-only',x.pub||'Public',['Public','Invite-only'],`GroveDeliv.scset(${a(x.id)},'pub',this.value)`)}</td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove screening" onclick="GroveDeliv.scdel(${a(x.id)},this)">✕</button>`:''}</td></tr>`).join('')}
        ${ed?`<tr class="dv-addr"><td colspan="5"><input class="dv-in add" aria-label="Add a screening or award" placeholder="+ Screening or award" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.scadd(this.value)"></td></tr>`:''}</tbody></table>`,true);
      const CL=o.pk.clips||[];const fp=firstPublic(o);
      h+=grp('pk:cl','Press clips'+ib('pk:clips'),`${CL.length} clip${CL.length===1?'':'s'}${CL.length?fp?` · ${CL.filter(c=>c.ok).length} cleared`:' · held back until the first public screening':''}`,`${tip==='pk:clips'?`<div class="dv-pad">${tipBox('pk:clips')}</div>`:''}<table class="dv-t dv-ed"><colgroup><col style="width:92px"><col style="width:18%"><col><col style="width:150px"><col style="width:20%"><col style="width:34px"></colgroup><thead><tr><th>Cleared</th><th>Outlet</th><th>Quote Or Headline</th><th>Date</th><th>Link</th><th></th></tr></thead><tbody>${CL.map(c=>`<tr class="dv-r"><td class="dv-ld"><label><input type="checkbox" data-clid="${e(c.id)}" aria-label="Cleared to use: ${e(c.o)}" ${c.ok?'checked':''} ${dis()} onchange="GroveDeliv.clset(${a(c.id)},'ok',this.checked)"><span class="dv-lbm">Cleared to use</span></label></td><td>${inp('Outlet',c.o,`GroveDeliv.clset(${a(c.id)},'o',this.value)`,{cls:'b'})}</td><td><textarea class="dv-in" rows="${T(c.q)?2:1}" aria-label="Quote or headline" ${dis()} onchange="GroveDeliv.clset(${a(c.id)},'q',this.value)">${e(c.q||'')}</textarea></td><td>${inp('Clip date',c.d,`GroveDeliv.clset(${a(c.id)},'d',this.value)`,{type:'date'})}</td><td>${inp('Clip link',c.link,`GroveDeliv.clset(${a(c.id)},'link',this.value)`,{ph:'Link'})}</td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove clip" onclick="GroveDeliv.cldel(${a(c.id)},this)">✕</button>`:''}</td></tr>`).join('')}
        ${ed?`<tr class="dv-addr"><td colspan="6"><input class="dv-in add" aria-label="Add a press clip" placeholder="+ Clip (outlet)" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.cladd(this.value)"></td></tr>`:''}</tbody></table>`,CL.length>0);
      const D=o.dl;const CV=o.pk.cov||{};
      h+=grp('pk:cov','Cover sheets'+ib('pk:cov'),D.length?`${D.filter(d=>T((CV[d.id]||{}).n)).length} of ${D.length}`:'',`${tip==='pk:cov'?`<div class="dv-pad">${tipBox('pk:cov')}</div>`:''}${D.length?`<table class="dv-t dv-ed"><colgroup><col style="width:28%"><col><col style="width:22%"><col style="width:84px"></colgroup><thead><tr><th>Recipient</th><th>Attending Contact</th><th>Cell</th><th></th></tr></thead><tbody>${D.map(d=>{const c=CV[d.id]||{};return `<tr class="dv-r"><td><b>${e(d.n||'Delivery')}</b></td><td>${inp('Attending contact for '+(d.n||'Delivery'),c.n,`GroveDeliv.cov(${a(d.id)},'n',this.value)`,{ph:'Name',list:'dvPeople2'})}</td><td>${inp('Cell for '+(d.n||'Delivery'),c.c,`GroveDeliv.cov(${a(d.id)},'c',this.value)`,{ph:'Cell'})}</td><td>${btn('PDF',`GroveDeliv.print('pkc',${a(d.id)})`,{s:1,al:'Press kit with cover sheet for '+(d.n||'Delivery')})}</td></tr>`}).join('')}</tbody></table><datalist id="dvPeople2">${people().filter(p=>nameOf(p)).map(p=>`<option value="${e(nameOf(p))}">`).join('')}</datalist>`:`<div class="dv-empty dv-pad">No deliveries yet.</div>`}`,D.length>0)}
    else{const tv=techVals(o);
      h+=grp('pk:tech','Technical sheet',String(Object.values(tv).filter(Boolean).length),`<div class="dv-g4">${TECH.map(([k,l])=>fl(l,inp(l,tv[k],`GroveDeliv.tech('${k}',this.value)`))).join('')}</div>`,true);
      const ct=safe(()=>GroveCredits.plainText(),'')||'';
      h+=grp('pk:cr','Credit block',ct?'from Credits':'none',ct?`<pre class="dv-pre">${e(ct.split('\n').slice(0,40).join('\n'))}${ct.split('\n').length>40?'\n…':''}</pre>`:`<div class="dv-pad"><button type="button" class="dv-a" onclick="GroveShell.tool('credits','Credit List')">Credits</button></div>`,true)}
    return h}

  // ---------- Archive
  function archHTML(){const o=rec(),ed=canEdit();const N=safe(()=>GrovePost.copies(),null);const DR=safe(()=>GrovePost.drives(),[])||[];
    const rows=o.ar.it.map(x=>{const short=N&&x.w.length<N;return `<tr class="dv-r"><td class="dv-e${short?' bad':''}" ${short?`title="Fewer copies than ${N}"`:''}></td><td>${inp('Kept item',x.n,`GroveDeliv.arset(${a(x.id)},'n',this.value)`,{cls:'b'})}</td><td>${inp('What',x.what,`GroveDeliv.arset(${a(x.id)},'what',this.value)`)}</td>
      <td><div class="dv-ws">${x.w.map((w,i)=>`<span class="dv-chip">${e(w)}${ed?`<button type="button" class="dv-x" aria-label="Remove copy ${e(w)}" onclick="GroveDeliv.arw(${a(x.id)},${i})">✕</button>`:''}</span>`).join('')}${ed?`<input class="dv-in add s" list="dvDrives" aria-label="Add where a copy is of ${e(x.n)}" placeholder="+ Where" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.arw(${a(x.id)},this.value)">`:''}</div></td>
      <td class="${short?'dv-bad':''}">${x.w.length}${N?' of '+N:''}</td><td>${x.chk?e(mdS(x.chk)):'—'}</td><td>${ed?`<button type="button" class="dv-x" aria-label="Remove kept item" onclick="GroveDeliv.ardel(${a(x.id)},this)">✕</button>`:''}</td></tr>`}).join('');
    return top('Archive',canEdit()?btn('Check copies','GroveDeliv.archk()'):'')+`<div class="dv-card2"><span class="dv-cfl">Copies to keep</span>${window.GroveGo?GroveGo.fact(N?String(N):'Set in Post Schedule',{t:'postsch',p:'Hand-off',f:'.ps-cpy input',title:'Copies of the footage · Post Schedule'}):e(N||'')}</div>
      <datalist id="dvDrives">${DR.map(d=>`<option value="${e(d.n)}">`).join('')}</datalist>
      <table class="dv-t dv-ed"><colgroup><col style="width:8px"><col style="width:17%"><col style="width:20%"><col><col style="width:76px"><col style="width:120px"><col style="width:34px"></colgroup><thead><tr><th></th><th>Kept</th><th>What</th><th>Where Each Copy Is</th><th>Copies</th><th>Last Checked</th><th></th></tr></thead><tbody>${rows}
      ${ed?`<tr class="dv-addr"><td></td><td colspan="6"><input class="dv-in add" aria-label="Add a kept item" placeholder="+ Kept item" onkeydown="if(event.key==='Enter')this.blur()" onchange="if(this.value.trim())GroveDeliv.aradd(this.value)"></td></tr>`:''}</tbody></table>`}

  // ---------- Print
  function printHTML(){const o=rec();const D=o.dl.find(x=>x.id===selId(o))||o.dl[0];
    const row=(n,d,b)=>`<div class="dv-pi"><div><b>${n}</b><div class="dv-d">${d}</div></div><div class="dv-pb">${b}</div></div>`;
    const pick=o.dl.length>1?`<select class="dv-in dv-psel" aria-label="Which delivery" onchange="GroveDeliv.pick(this.value,1)">${o.dl.map(d=>`<option value="${e(d.id)}" ${D&&d.id===D.id?'selected':''}>${e(d.n)}</option>`).join('')}</select>`:'';
    const dd=D?`<b>${e(D.n)}</b>`:'No delivery yet';
    return top('Print',GroveHouse.toggles()+pick)+`<div class="dv-card2 col">${row('Delivery Requirements',o.dl.length>1?'What every recipient requires, side by side':dd,btn('PDF',"GroveDeliv.print('list')",{dis:!o.dl.length}))}
      ${row('Delivery paper',`${dd}<br>Requirements, credits, chain of title, paperwork index. ZIP: every signed and uploaded paper too.`,btn('PDF',D?`GroveDeliv.print('paper',${a(D.id)})`:'',{dis:!D})+btn('ZIP',D?`GroveDeliv.zip(${a(D.id)})`:'',{dis:!D,or:1}))}
      ${row('Asset list','Every asset and where it is',btn('PDF',"GroveDeliv.print('as')"))}
      ${row('Paperwork index','Every paper, where it comes from, status',btn('PDF',"GroveDeliv.print('pw')"))}
      ${row('Press kit','Text, bios, technical sheet, credit block, screenings, file links',btn('PDF',"GroveDeliv.print('pk')")+btn('Word','GroveDeliv.pkWord()'))}</div>`}

  // ---------- printed documents
  const phd=t=>`<div class="prhd dvp-hd"><b>${e(title())}</b><span>${e(t)} · ${e(new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'}))}</span></div>`;
  const lk=s=>{s=T(s);return /^https?:/i.test(s)?`<a href="${e(s)}">${e(s)}</a>`:e(s)};
  // what each recipient requires, side by side; how far along each item is stays on the Deliveries page
  function reqData(L4){const GN=[...G.map(x=>x[0]),'Other'],rows=new Map();
    L4.forEach((d,i)=>d.items.forEach(it=>{const n=T(it.n);if(!n)return;const nm=it.k&&NAMES.get(it.k)||byName(n);const key=nm?'k:'+nm.k:'n:'+n.toLowerCase();if(!rows.has(key))rows.set(key,{n:GroveHouse.ttl(nm?nm.n:n),g:nm?nm.g:grpOf(n),V:L4.map(()=>'')});
      const r=rows.get(key),v=T(it.spec);r.V[i]=r.V[i]&&r.V[i]!=='*'?(v&&v!==r.V[i]?r.V[i]+'; '+v:r.V[i]):v||'*'}));
    const ord=[...NAMES.keys()].map(k=>'k:'+k),at=k=>{const x=ord.indexOf(k);return x<0?999:x};
    return {now:today(),R:L4.map(d=>({n:L4.length>1&&T(d.n).length>28?safe(()=>GroveFestLib.short(T(d.n)),T(d.n)):T(d.n)||'Delivery',due:dueOf(d)})),G:GN.map(g=>[g,[...rows].filter(([,r])=>r.g===g).sort((x,y)=>at(x[0])-at(y[0])).map(([,r])=>[r.n,r.V])]).filter(x=>x[1].length)}}
  // an item that isn't on the standard list still goes with its kind
  const grpOf=n=>(/screener|master|dcp|prores|textless/i.test(n)?'Picture':/\bmix|m&e|stereo|5\.1|surround|stems/i.test(n)?'Sound':/caption|subtitle/i.test(n)?'Text on Screen':/still|poster|synops|trailer|press|headshot|bio\b/i.test(n)?'Publicity':/credit|licen[cs]e|agreement|certificate|cue sheet|contract|release/i.test(n)?'Paperwork':'Other');
  const reqHTML=L4=>GroveHouse.requirements(reqData(L4));
  function pwRows(o){const out=[];SITE.forEach(k=>{const p=sitePaper(k);if(p)out.push([pname(k),p.home,p.ok?'Ready':'Not ready',p.d])});UP.forEach(k=>{const u=upPaper(o,k);if(u.st!=='nn')out.push([pname(k),'Uploaded here',u.st==='hand'?'In hand':'Needed',u.f?u.f.n:''])});o.own.forEach(w=>out.push([T(w.n)||'Paper','Uploaded here',fileRec('o'+w.id)?'In hand':'Not in hand','']));return out}
  function pwHTML(){const L=pwRows(rec()),U=GroveHouse,n=L.filter(r=>/^Not|Needed/.test(r[2])).length;return U.plain({title:'Paperwork Index',right:U.cnt(L.length,'Paper')+(n?`${n} Not Ready`:''),none:'No Papers Yet',secs:[{cols:[['Paper','minmax(0,1.25fr)'],['Comes From','minmax(0,1.05fr)'],['Status','104px'],['Detail','minmax(0,1.4fr)']],g:[['',L.map(r=>[{b:U.ttl(r[0])},U.ttl(r[1].replace(/ › /g,', ')),{st:U.ttl(r[2])},String(r[3]||'').split(' · ')])]]}]})}
  function asHTML(){const o=rec(),U=GroveHouse,n=o.as.filter(x=>!T(x.link)).length;return U.plain({title:'Asset List',right:U.cnt(o.as.length,'Asset')+(n?`${n} With No Link`:''),none:'No Assets Yet',secs:[{cols:[['Asset','minmax(0,1.15fr)'],['Cut','86px'],['Facts','minmax(0,1fr)'],['Kept In','minmax(0,1.5fr)'],['Last Checked','104px']],
    g:[['',o.as.map(x=>[{b:x.n},x.cut?cutName(x.cut):'',[x.fmt,x.size,T(x.fps)?x.fps+' fps':'',x.au,x.rt!=null&&x.rt!==''?msU(x.rt):''].filter(Boolean),T(x.link)?{u:T(x.link)}:{st:'No Link'},x.chk&&x.chk.d?{st:mdS(x.chk.d)+(x.chk.n?', '+x.chk.n:'')}:{st:'Not Checked Yet'}])]]}]})}
  // the press kit as printed / Word: one list of parts so both read the same
  function pkParts(o){const t=o.pk.t||{};const tv=techVals(o);const X=o.pk.epk||{};
    const P=[];const add=(h,k,v)=>{if(v&&(!Array.isArray(v)||v.length))P.push({h,k,v})};
    add('Summary','p',T(t.sum));add('Synopsis','p',t.syS);add('Long synopsis','p',t.syL);add('Director’s statement','p',t.stmt);add('Production notes','p',t.notes);
    add('Technical sheet','kv',TECH.filter(([k])=>tv[k]).map(([k,l])=>[l,tv[k]]));
    add('The filmmaker’s story','p',t.story);
    add('Bios','bio',bios(o).filter(b=>T(b.t)).map(b=>[b.n+(b.r?' · '+b.r:''),b.t]));
    add('Journalist FAQs','faq',faqs(o).filter(f=>T(f.q)&&T(f.a)).map(f=>[f.q,f.a]));
    add('Screenings & awards','kv',scrOf(o).filter(played).sort((x,y)=>(x.d||'').localeCompare(y.d||'')).map(x=>[md(x.d),x.n+(x.k&&x.k!=='Screening'?' · '+x.k:'')+(x.laurel?' · Laurel':'')]));
    add('Press','faq',clipsOut(o).map(c=>[[c.o,mdS(c.d)].filter(Boolean).join(' · '),[T(c.q)?'“'+T(c.q).replace(/^["“]|["”]$/g,'')+'”':'',T(c.link)].filter(Boolean).join('\n')]));
    const F=(o.pk.files||[]).filter(f=>T(f.link));const L=leadOf(o);if(L&&T(L.link))F.sort((x,y)=>(y.id===L.id)-(x.id===L.id));
    add('Stills & files','still',F.map(f=>({n:f.n+(L&&f.id===L.id?' · Lead image':''),cap:[T(f.cap),T(f.ph)?(/^photo/i.test(T(f.ph))?T(f.ph):'Photo: '+T(f.ph)):'',T(f.cr)].filter(Boolean).join(' · '),link:f.link})));
    const ep=[['Trailer',X.tr],['Split-track trailer',X.split],['Title-logo still',X.logo]].filter(x=>T(x[1])).map(x=>[x[0],T(x[1])]).concat((X.sc||[]).filter(z=>T(z.link)).map(z=>[(z.n||'Scene')+(z.rt!=null?' · '+ms(z.rt):''),T(z.link)]));
    if(T(X.use)||X.from||X.to)ep.push(['Usage',[T(X.use),X.from||X.to?[X.from?'from '+md(X.from):'',X.to?'until '+md(X.to):''].filter(Boolean).join(' '):''].filter(Boolean).join(' · ')]);
    add('EPK','kv',ep);
    add('Credits','pre',safe(()=>GroveCredits.plainText(),'')||'');
    const C=o.pk.ct||{};add('Press contact','p',[C.n,C.e,C.p].filter(T).join(' · '));
    return P}
  function pkHTMLp(D){const o=rec();const t=o.pk.t||{};const tv=techVals(o);
    const para=s=>T(s)?String(s).split(/\n\s*\n/).map(p=>`<p>${e(p.trim())}</p>`).join(''):'';
    const body=pkParts(o).map(x=>`<h2 class="dvp-s">${e(x.h)}</h2>`+(x.k==='p'?para(x.v):x.k==='pre'?`<pre class="dvp-pre">${e(x.v)}</pre>`:x.k==='kv'?`<table class="dvp-kv">${x.v.map(([k,v])=>`<tr><td>${e(k)}</td><td>${/^https?:/i.test(v)?lk(v):e(v)}</td></tr>`).join('')}</table>`:x.k==='still'?`<table class="dvp-kv">${x.v.map(f=>`<tr><td>${e(f.n)}</td><td>${e(f.cap)}${f.cap?'<br>':''}${lk(f.link)}</td></tr>`).join('')}</table>`:x.v.map(([a1,b1])=>`<p><b>${e(a1)}</b><br>${String(b1).split('\n').map(z=>/^https?:/i.test(z)?lk(z):e(z)).join('<br>')}</p>`).join(''))).join('');
    let cov='';if(D){const c=(o.pk.cov||{})[D.id]||{};const L=leadOf(o);const C=o.pk.ct||{};
      cov=`<section class="prpage portrait dvp dvp-cov"><div class="dvp-cb">${e(D.n||'')}</div><div class="dvp-tt">${e(title())}</div><div class="dvp-sub">Press Kit</div>${GroveDetails.get('logline')?`<p class="dvp-log">${e(GroveDetails.get('logline'))}</p>`:''}
        <table class="dvp-kv">${[['Runtime',tv.rt],['Year',tv.yr],['Country',tv.ctry],['Language',tv.lang]].filter(x=>T(x[1])).map(([k,v])=>`<tr><td>${k}</td><td>${e(v)}</td></tr>`).join('')}</table>
        ${T(c.n)||T(c.c)?`<div class="dvp-att"><span>Attending</span><b>${e(T(c.n))}</b>${T(c.c)?`<em>${e(T(c.c))}</em>`:''}</div>`:''}
        ${T(C.n)||T(C.e)?`<div class="dvp-att"><span>Press contact</span><b>${e(T(C.n))}</b><em>${[C.e,C.p].filter(T).map(e).join(' · ')}</em></div>`:''}
        ${L&&T(L.link)?`<div class="dvp-ld"><span>Lead image</span>${e(L.n)}${T(L.cap)?' · '+e(L.cap):''}<br>${lk(L.link)}</div>`:''}</section>`}
    return cov+`<section class="prpage portrait dvp dvp-pk"><div class="dvp-tt">${e(title())}</div><div class="dvp-sub">Press Kit</div>${GroveDetails.get('logline')?`<p class="dvp-log">${e(GroveDetails.get('logline'))}</p>`:''}${body}</section>`}
  function paperHTMLp(D){const ct=safe(()=>GroveCredits.plainText(),'')||'';let h=reqHTML([D]);
    if(D.items.some(it=>it.src==='p:credits')&&ct)h+=`<section class="prpage portrait dvp">${phd('Final Credits')}${ct.split('\n').map(l=>`<div class="dvp-pre dvp-cl">${e(l)}</div>`).join('')}</section>`;
    if(D.items.some(it=>it.src==='p:chain')&&window.GroveRights)h+=safe(()=>GroveRights.summaryHTML()+GroveRights.indexHTML(),'');
    return h+pwHTML()}
  function src(kind,id){return ()=>{const o=rec();const D=o.dl.find(x=>x.id===id);let h='',lbl='Delivery';
    if(kind==='list'&&o.dl.length){h=reqHTML(D?[D]:o.dl);lbl='Delivery Requirements'+(D?'_'+D.n:'')}else if(kind==='paper'&&D){h=paperHTMLp(D);lbl='Delivery Paper_'+D.n}else if(kind==='pw'){h=pwHTML();lbl='Paperwork Index'}else if(kind==='as'){h=asHTML();lbl='Asset List'}else if(kind==='pk'){h=pkHTMLp();lbl='Press Kit'}else if(kind==='pkc'&&D){h=pkHTMLp(D);lbl='Press Kit_'+D.n}
    return {h,sel:h?[['dlv',lbl]]:[],opt:{bw:!!wmCfgB().bw,prep:''},file:fname(lbl)}}}

  // ---------- ZIP: requirements PDF, credits text, chain of title folder, signed and uploaded papers
  async function listPdf(D){const L=await GroveForms.lib();const P=await L.PDFDocument.create();let F=null;try{F=GroveForms.fonts?await GroveForms.fonts(P):null}catch(x){F=null}
    const sf=F?(t=>String(t==null?'':t)):GroveForms.safe;const font=F?F.font:await P.embedFont(L.StandardFonts.Helvetica),bold=F?F.bold:await P.embedFont(L.StandardFonts.HelveticaBold),serif=F?F.serif:await P.embedFont(L.StandardFonts.TimesRomanBold),ital=F?F.ital:await P.embedFont(L.StandardFonts.TimesRomanItalic);
    const W=612,Hh=792,M=43,K=L.rgb(0.07,0.07,0.07),O=L.rgb(0.741,0.318,0.012),LN=L.rgb(0.85,0.82,0.77);let pg,y;const page=()=>{pg=P.addPage([W,Hh]);y=Hh-M};page();
    const fit=(t,f,s,w)=>{t=sf(t);if(f.widthOfTextAtSize(t,s)<=w)return t;while(t.length&&f.widthOfTextAtSize(t+'…',s)>w)t=t.slice(0,-1);return t+'…'};
    pg.drawText(fit(title(),serif,24,W-2*M),{x:M,y:y-24,size:24,font:serif,color:K});y-=32;for(const t of [`Delivery Requirements · ${D.n}`,dueOf(D)?'Due '+md(dueOf(D)):''].filter(Boolean)){pg.drawText(fit(t,font,11,W-2*M),{x:M,y:y-11,size:11,font,color:K});y-=15}y-=7;
    const X1=M+170,wrap=(t,f1,s,w)=>{const out=[];let ln='';for(let z of sf(t).split(/\s+/)){while(f1.widthOfTextAtSize(z,s)>w&&z.length>1){let k=z.length;while(k>1&&f1.widthOfTextAtSize(z.slice(0,k),s)>w)k--;if(ln){out.push(ln);ln=''}out.push(z.slice(0,k));z=z.slice(k)}const q=ln?ln+' '+z:z;if(ln&&f1.widthOfTextAtSize(q,s)>w){out.push(ln);ln=z}else ln=q}if(ln)out.push(ln);return out};
    const head=()=>{pg.drawText('Deliverable',{x:M+4,y:y-14,size:13,font:serif,color:K});pg.drawText('Specification',{x:X1+4,y:y-14,size:13,font:serif,color:K});y-=21;pg.drawLine({start:{x:M,y},end:{x:W-M,y},thickness:1.5,color:K})};y-=6;head();
    const group=(g,c)=>{pg.drawRectangle({x:M,y:y-21,width:W-2*M,height:21,color:L.rgb(0.965,0.945,0.9)});pg.drawText(g+(c?' · Continued':''),{x:M+4,y:y-15,size:13,font:serif,color:K});y-=21};
    for(const [g,I] of reqData([D]).G){let first=true;for(const [n,V] of I){const A1=wrap(n,bold,10,160),B1=wrap(V[0]==='*'?'Required':V[0],font,9.5,W-M-X1-8),h=Math.max(A1.length,B1.length)*13+8;if(y-h-(first?21:0)<M+14){page();head();group(g,!first);first=false}else if(first){group(g);first=false}
      A1.forEach((t,i)=>pg.drawText(t,{x:M+4,y:y-14-i*13,size:10,font:bold,color:K}));B1.forEach((t,i)=>pg.drawText(t,{x:X1+4,y:y-14-i*13,size:9.5,font,color:K}));y-=h;pg.drawLine({start:{x:M,y},end:{x:W-M,y},thickness:0.6,color:LN})}}
    const mark=typeof wmCfgB!=='function'||wmCfgB().mark!==false;P.getPages().forEach((p,i,A)=>{if(mark){const t='Clementine Films';p.drawText(t,{x:W-M-ital.widthOfTextAtSize(t,9.5),y:26,size:9.5,font:ital,color:O})}if(A.length>1)p.drawText(`${i+1} of ${A.length}`,{x:M,y:26,size:7.5,font,color:K})});
    P.setTitle(sf(title()+' · Delivery · '+D.n));return P.save()}
  const clean=s=>String(s||'').replace(/[\\/:*?"<>|#&']/g,' ').replace(/\s+/g,' ').trim().slice(0,90);
  const ext=u=>/^data:application\/pdf/.test(u)?'.pdf':/^data:image\/png/.test(u)?'.png':'.jpg';
  // names and roles only: no phone, email or address leaves with it
  function crewText(){const P=people().filter(p=>nameOf(p));if(!P.length)return '';const cast=P.filter(p=>p.kind==='cast'||p.kind==='dp'),crew=P.filter(p=>p.kind!=='cast'&&p.kind!=='dp');
    const part=p=>p.kind==='cast'?T((typeof CAST!=='undefined'&&CAST[p.ck]||{}).ch):T(p.role);const L=[title(),'Cast and Crew List','','CAST',...cast.map(p=>`${nameOf(p)}\t${part(p)}`),'','CREW',...crew.map(p=>`${nameOf(p)}\t${titles(p).join(', ')}`)];return L.join('\n')+'\n'}
  // which of a delivery's papers the ZIP will hold: {k, n, in}
  function zipHolds(id){const o=rec();const D=o.dl.find(x=>x.id===id);if(!D)return [];const CF=safe(()=>GroveClear.files(),[])||[];const has={credits:()=>!!safe(()=>GroveCredits.plainText(),''),chain:()=>!!window.GroveRights,cue:()=>!!safe(()=>GroveMusic.facts().some(x=>x.cues),false),crew:()=>!!crewText(),rel:()=>CF.some(f=>['rel','clc','mus'].includes(f.grp)),la:()=>CF.some(f=>f.grp==='la'),prole:()=>CF.some(f=>f.grp==='pr')};
    return D.items.filter(it=>/^p:/.test(it.src||'')).map(it=>{const k=it.src.slice(2);const f=has[k]?null:fileRec(k);return {id:it.id,k,n:it.n,in:has[k]?has[k]():!!(f&&f.u)}})}
  async function paperFiles(D,dir){const out=[];const seen=new Set();const pre=dir?dir+'/':'';const o=rec();
    const add=(sub,n,u)=>{let base=clean(n.replace(/\.[a-z0-9]+$/i,''))||'Paper';let nm=`${pre}${sub?sub+'/':''}${base}${ext(u)}`;let i=2;while(seen.has(nm))nm=`${pre}${sub?sub+'/':''}${base} ${i++}${ext(u)}`;seen.add(nm);out.push({name:nm,data:GroveForms.fromB64(u)})};
    try{out.push({name:pre+'00 Delivery Requirements.pdf',data:await listPdf(D)})}catch(x){console.warn('delivery pdf',x)}
    const want=k=>D.items.some(it=>it.src==='p:'+k);
    if(want('credits')){const ct=safe(()=>GroveCredits.plainText(),''),lk=safe(()=>GroveCredits.facts().locked,false);if(ct)out.push({name:pre+(lk?'01 Final Credits.txt':'01 Draft Credits.txt'),data:new TextEncoder().encode(ct)})}
    if(want('cue')&&window.GroveMusic){try{for(const x of await GroveMusic.xlsx())out.push({name:pre+'01 '+clean(x.n)+'.xlsx',data:x.data})}catch(x){console.warn('cue sheet',x)}}
    if(want('crew')){const t=crewText();if(t)out.push({name:pre+'01 Cast And Crew List.txt',data:new TextEncoder().encode(t)})}
    if(want('chain')&&window.GroveRights){try{(await GroveRights.binderFiles(pre+'02 Chain of title')).forEach(x=>out.push(x))}catch(x){console.warn('binder',x)}}
    const CF=safe(()=>GroveClear.files(),[])||[];
    if(want('rel'))CF.filter(f=>['rel','clc','mus'].includes(f.grp)).forEach(f=>add('03 Releases and licenses',f.file||f.n,f.u));
    if(want('la'))CF.filter(f=>f.grp==='la').forEach(f=>add('04 Location agreements',f.file||f.n,f.u));
    if(want('prole'))CF.filter(f=>f.grp==='pr').forEach(f=>add('05 Producer Role',f.file||f.n,f.u));
    UP.forEach(k=>{const f=fileRec(k);if(f&&f.u&&want(k))add('06 Papers',pname(k)+' '+(f.n||''),f.u)});
    o.own.forEach(w=>{const f=fileRec('o'+w.id);if(f&&f.u&&want('o'+w.id))add('06 Papers',(T(w.n)||'Paper')+' '+(f.n||''),f.u)});
    return out}
  // every delivery's paper, for the Wrap Book ZIP
  async function allPaperFiles(dir){const o=rec();let out=[];for(const D of o.dl){try{out=out.concat(await paperFiles(D,(dir?dir+'/':'')+clean(D.n||'Delivery')))}catch(x){console.warn('delivery zip',x)}}return out}
  let zipping=false;
  async function zip(id){if(zipping)return;const o=rec();const D=o.dl.find(x=>x.id===id);if(!D)return;zipping=true;dlMenu=false;
    try{toast('Making the ZIP…');await GrovePrint.filesHere();const F=await paperFiles(D,'');const blob=GroveWBook&&GroveWBook.zipOf?GroveWBook.zipOf(F):null;if(!blob){toast('The ZIP could not be made');return}
      const x=document.createElement('a');x.href=URL.createObjectURL(blob);x.download=fname('Delivery Paper_'+D.n)+'.zip';document.body.appendChild(x);x.click();setTimeout(()=>{URL.revokeObjectURL(x.href);x.remove()},800);window._dvLast={k:'zip',n:F.length,names:F.map(f=>f.name)}}
    catch(x){console.error(x);toast('The ZIP could not be made. Check your connection and try again.')}finally{zipping=false;if(ON())render()}}
  // Word (.docx) press kit
  function pkWord(){const o=rec();const t=o.pk.t||{};const X=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const P=(s,f)=>{f=f||{};return `<w:p><w:pPr><w:spacing w:before="${f.bf||0}" w:after="${f.af??120}"/></w:pPr>${String(s).split('\n').map((x,i)=>`${i?'<w:r><w:br/></w:r>':''}<w:r><w:rPr><w:rFonts w:ascii="${f.g?'EB Garamond':'Lato'}" w:hAnsi="${f.g?'EB Garamond':'Lato'}"/>${f.b?'<w:b/>':''}${f.i?'<w:i/>':''}<w:sz w:val="${(f.sz||11)*2}"/></w:rPr><w:t xml:space="preserve">${X(x)}</w:t></w:r>`).join('')}</w:p>`};
    const S=h=>P(h,{g:1,sz:16,bf:240,af:80});let b=P(title(),{g:1,sz:28,af:40})+P('Press Kit',{sz:10,af:240});
    if(GroveDetails.get('logline'))b+=P(GroveDetails.get('logline'),{g:1,i:1,sz:13});
    for(const x of pkParts(o)){b+=S(x.h);
      if(x.k==='p')b+=String(x.v).split(/\n\s*\n/).map(z=>P(z.trim())).join('');else if(x.k==='pre')b+=P(x.v,{sz:10});
      else if(x.k==='kv')b+=x.v.map(([k,v])=>P(`${k}: ${v}`,{af:20})).join('');else if(x.k==='still')b+=x.v.map(f=>P(`${f.n}${f.cap?'\n'+f.cap:''}\n${f.link}`,{af:80})).join('');
      else b+=x.v.map(([a1,b1])=>P(a1,{b:1,af:20})+P(b1)).join('')}
    const d=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${b}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const en=s=>new TextEncoder().encode(s);
    const Z=GroveWBook.zipOf([{name:'[Content_Types].xml',data:en('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')},
      {name:'_rels/.rels',data:en('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')},
      {name:'word/_rels/document.xml.rels',data:en('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>')},{name:'word/document.xml',data:en(d)}]);
    const blob=new Blob([Z],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});const x=document.createElement('a');x.href=URL.createObjectURL(blob);x.download=fname('Press Kit')+'.docx';document.body.appendChild(x);x.click();setTimeout(()=>{URL.revokeObjectURL(x.href);x.remove()},800);window._dvLast={k:'docx',size:blob.size};return blob}

  // ---------- uploads (small PDFs and images kept; anything bigger lives in the team's own Drive)
  async function take(key,file){if(!file||!canEdit())return;const h=H();const n=String(file.name||'').slice(0,120);let u='';
    try{if(/pdf$/i.test(file.type)||/\.pdf$/i.test(n)){u=await GroveForms.keepPdf(file);if(!u){toast(GroveForms.tooBig);return}}
      else{const o=await GroveImg.shrink(file,'line');if(!o){toast('This image is too detailed to keep.');return}u=o.u}}
    catch(x){toast('This file can’t be opened here. Save it as a PDF, JPG or PNG and try again.');return}
    h.put('dlx~'+key,{t:'dlx',ar:'deliv',w:['deliv'],d:{u,n,at:Date.now()}});if(UP.includes(key)){const o=rec();o.pw[key]='hand';put(o)}soon();h.flush()}

  // ---------- CSS
  const css=`
  .dv{max-width:1180px;margin:0 auto;display:flex;flex-direction:column;gap:14px;font-size:13.5px;color:#111}
  .dv-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.dv-top h1{font:600 32px "EB Garamond",serif;margin:0}.dv-top .sp{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .dv-btn{border:1.5px solid #111;background:#fff;color:#111;font:900 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;border-radius:0;white-space:nowrap}.dv-btn.o{background:#bd5103;border-color:#bd5103;color:#fff}.dv-btn.s{padding:3px 9px;font-size:11.5px}.dv-btn:disabled{opacity:1;cursor:default}
  .dv-a{border:0;background:none;font:900 12.5px Lato,sans-serif;color:#bd5103;cursor:pointer;padding:3px 0;text-align:left;text-decoration:none}
  .dv-x{border:0;background:none;font:900 13px Lato,sans-serif;cursor:pointer;color:#111;padding:4px 6px}.dv-x:hover,.dv-x[data-sure]{color:#b00012}.dv-x[data-sure]{font-size:11px}
  .dv-i{display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;border-radius:50%;border:1.5px solid #bd5103;background:#fff;color:#bd5103;font:italic 900 11px Georgia,serif;cursor:pointer;margin-left:6px;padding:0;vertical-align:1px;flex:none}.dv-i.on{background:#bd5103;color:#fff}
  .dv-tip{background:#111;color:#fff;font-size:12.5px;line-height:1.4;padding:7px 10px;margin:6px 0 2px;max-width:520px}
  .dv-cf{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;border:1.5px solid #111;background:#fff;padding:10px 14px}
  .dv-cfl{font:900 11px Lato,sans-serif;text-transform:capitalize}.dv-cfb{border:0;background:none;padding:0;cursor:pointer;font:600 22px "EB Garamond",serif;color:#111}.dv-op{font-weight:900;color:#b00012}
  .dv-list{display:flex;gap:10px;flex-wrap:wrap}
  .dv-card{border:1.5px solid #111;background:#fff;padding:10px 14px;display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:200px;font:13px Lato,sans-serif;color:#111;cursor:pointer;text-align:left}
  .dv-card b{font:600 19px "EB Garamond",serif}.dv-card em{font-style:normal;font-weight:900;color:#b00012}.dv-card.on{border-color:#bd5103;box-shadow:4px 4px 0 #bd5103}.dv-card.dv-wt{cursor:default;border-style:dashed;max-width:340px}.dv-card.dv-wt em{color:#8a3a00}.dv-list.dv-wl{display:flex!important}.dv-wb{display:flex;gap:8px;margin-top:6px}.dv-card.add{justify-content:center;font-weight:900;border-style:dashed;min-height:70px}
  .dv-dpick{display:none}
  .dv-hd{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;border-bottom:2px solid #111;padding-bottom:8px}.dv-ht{flex:1 1 380px;min-width:0}
  .dv-nm{font:600 26px "EB Garamond",serif;border:1.5px solid transparent;background:transparent;padding:0 2px;width:100%;color:#111}.dv-nm:focus{outline:0;border-color:#bd5103;background:#fff}.dv-nm.s{font-size:22px}
  .dv-meta{display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:13px;font-weight:700}.dv-meta label{display:flex;gap:6px;align-items:center}.dv-meta .dv-in{width:auto}.dv-meta .dv-in.w{min-width:240px}.dv-bk{display:inline-flex;gap:6px;align-items:center}.dv-meta .dv-in.n{width:52px}
  .dv-ha{margin-left:auto;display:flex;gap:8px;align-items:center}.dv-dd{position:relative}.dv-ddm{position:absolute;right:0;top:calc(100% + 4px);background:#fff;border:1.5px solid #111;display:flex;flex-direction:column;z-index:20;min-width:200px}.dv-ddm .dv-btn{border:0;text-align:left;border-bottom:1px solid #ece4d6}
  .dv-in{font:inherit;font-size:13px;border:1.5px solid #ddd6c9;padding:5px 6px;background:#fff;color:#111;width:100%;box-sizing:border-box;border-radius:0}.dv-in:focus{outline:0;border-color:#bd5103}.dv-in:disabled{border-color:transparent;background:transparent;color:#111;opacity:1}.dv-in.b{font-weight:900}.dv-in.add{max-width:320px}.dv-in.add.s{max-width:180px;padding:3px 6px}
  .dv-t{width:100%;border-collapse:collapse;table-layout:fixed;background:#fff}.dv-t td,.dv-t th{border-top:1px solid #ece4d6;padding:6px 8px;vertical-align:middle;overflow-wrap:anywhere}.dv-t th{font:900 10.5px Lato,sans-serif;text-transform:capitalize;text-align:left;padding:7px 8px;background:#111;color:#fff;border-top:0}
  .dv-r.on td{background:#fdf1e6}.dv-as .dv-r{cursor:pointer}
  .dv-e{padding:0!important}.dv-e.bad{box-shadow:inset 6px 0 0 #b00012;cursor:pointer}.dv-e.bad:hover{box-shadow:inset 9px 0 0 #b00012}
  .dv-wn{display:inline-flex;align-items:center;gap:2px;width:100%}.dv-wn .dv-in{flex:1}
  .dv-src .dv-in{font-size:12.5px}.dv-sd{display:block;border:0;background:none;padding:3px 2px 0;font:700 12px Lato,sans-serif;color:#111;cursor:pointer;text-align:left}
  .dv-st{font:900 11.5px Lato,sans-serif;border:1.5px solid #111;padding:4px 4px;background:#fff;color:#111;width:100%;border-radius:0}.dv-st.ready{background:#fde7c8}.dv-st.sent{background:#bd5103;color:#fff;border-color:#bd5103}.dv-st.acc{background:#12501a;color:#fff;border-color:#12501a}.dv-st.rej{background:#b00012;color:#fff;border-color:#b00012}.dv-st:disabled{opacity:1}
  .dv-why td{border-top:1px dashed #b00012!important;padding:7px 16px 9px 28px!important}.dv-why b{color:#b00012;font-size:10.5px;text-transform:capitalize;margin-right:10px}.dv-why span{margin-right:12px}.dv-why .dv-btn{margin-right:6px}
  .dv-rj td{border-top:0!important}.dv-rjw{display:grid;grid-template-columns:2fr 1fr;gap:10px;padding-bottom:6px;max-width:620px}
  .dv-addr td{padding:8px}
  .dv-g{background:#fff;border:1px solid #ddd6c9;min-width:0}.dv-g>summary{display:flex;gap:10px;align-items:baseline;padding:11px 16px;cursor:pointer;list-style:none}.dv-g>summary::-webkit-details-marker{display:none}.dv-g>summary b{font-weight:900;font-size:14px}.dv-g>summary .cnt{font-size:12px;font-weight:700}
  .dv-g .car{display:inline-block;transition:transform .15s;font-weight:900}.dv-g[open]>summary .car{transform:rotate(90deg)}
  .dv-f{display:flex;flex-direction:column;gap:4px;min-width:0}.dv-f>span{font:900 10.5px Lato,sans-serif;text-transform:capitalize}
  .dv-new{border:1.5px solid #111;background:#fff;padding:14px 16px;display:flex;flex-direction:column;gap:10px}.dv-g3{display:grid;grid-template-columns:2fr 1fr 1.5fr;gap:12px}.dv-sf{display:flex;gap:4px;align-items:center}
  .dv-grp h5{font:900 11px Lato,sans-serif;text-transform:capitalize;margin:6px 0 6px}.dv-cks{display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center}
  .dv-ck{display:inline-flex;align-items:center}.dv-ck label{display:inline-flex;gap:6px;align-items:center;font-weight:700;cursor:pointer}.dv-ck input,.dv-clr input{accent-color:#bd5103;width:16px;height:16px;margin:0;flex:none}
  .dv-chip{display:inline-flex;align-items:center;gap:2px;border:1.5px solid #111;padding:1px 2px 1px 8px;font-weight:700;font-size:12.5px;background:#fff}
  .dv-add{display:flex;gap:8px;flex-wrap:wrap}.dv-empty{padding:12px 4px;font-weight:700}.dv-pad{padding:4px 16px 12px}.dv-ox{overflow-x:auto}
  .dv-cmp td{padding:8px 10px}.dv-v{font:900 15px Lato,sans-serif;text-align:center}.dv-v.hi{color:#b00012}
  .dv-two{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-items:start}.dv-two.has{grid-template-columns:minmax(0,1fr) 360px}.dv-tw{min-width:0}
  .dv-d{font-size:12px;margin-top:2px}.dv-lk a{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .dv-p{border:1.5px solid #111;background:#fff;padding:12px 14px;display:flex;flex-direction:column;gap:10px;position:sticky;top:8px}.dv-ph{display:flex;gap:6px;align-items:center}
  .dv-pf{border-left:6px solid #b00012;padding:4px 10px;display:flex;flex-direction:column;gap:4px}.dv-pf b{color:#b00012;font-size:10.5px;text-transform:capitalize}
  .dv-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.dv-g2 .full{grid-column:1/-1}.dv-chkr{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .dv-pd>summary{font-weight:900;cursor:pointer;padding:6px 0;border-top:1px solid #ece4d6}.dv-cl{display:flex;flex-direction:column;gap:6px;padding:4px 0 8px}
  .dv-clr{display:flex;align-items:flex-start;gap:4px}.dv-clr label{display:flex;gap:8px;align-items:flex-start;flex:1;cursor:pointer;line-height:1.35}.dv-clr label input{margin-top:1px}.dv-pa{border-top:1px solid #ece4d6;padding-top:10px}
  .dv-tag{display:inline-block;font-size:10.5px;font-weight:900;padding:2px 8px;text-transform:capitalize;white-space:nowrap}.dv-tag.ok{background:#d3ecd2;color:#12501a}.dv-tag.no{background:#f8d9dc;color:#8a0010}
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
  .dv-seg{display:flex;border:1.5px solid #111;background:#fff;overflow-x:auto}.dv-seg button{flex:1;border:0;background:#fff;padding:8px 12px;font:900 13px Lato,sans-serif;color:#111;cursor:pointer;white-space:nowrap}.dv-seg button+button{border-left:1.5px solid #111}.dv-seg button.on{background:#111;color:#fff}
  .dv-txl{display:flex;flex-direction:column;gap:2px;padding-top:6px}.dv-txn{display:inline-flex;align-items:center;font-weight:900}.dv-rg{font-size:12px;font-weight:700;color:#111}.dv-txt{grid-column:1/-1;margin-top:-4px}
  .dv-g>summary .dv-i{align-self:center}.dv-tipr td{border-top:0!important;padding:0 16px 6px!important}
  .dv-ld{text-align:center}.dv-ld label{display:inline-flex;gap:6px;align-items:center;cursor:pointer;font-weight:900;font-size:12.5px}.dv-lbm{display:none}.dv-stl th{white-space:nowrap}.dv-stl th .dv-i{vertical-align:-3px}.dv-ld input{accent-color:#bd5103;width:17px;height:17px;margin:0;cursor:pointer}
  .dv-sh td{background:#fbf7f0;padding-top:9px!important}.dv-sh b{font-size:12.5px}
  .dv-win{display:grid;grid-template-columns:repeat(2,180px);gap:12px}.dv-in.dv-over{border-color:#b00012;color:#b00012;font-weight:900}
  .dv-dn .dv-in.b{text-decoration:line-through}
  .dvp-cov{display:flex;flex-direction:column;gap:12px}.dvp-cov .dvp-kv{width:auto!important}.dvp-cov .dvp-kv td{padding-right:28px}.dvp-cov .dvp-tt{font-size:40pt;margin-top:70px}.dvp-cb{font:900 10pt Lato,sans-serif;letter-spacing:.1em;text-transform:uppercase;border-bottom:2px solid #bd5103;padding-bottom:6px}
  .dvp-att{display:flex;flex-direction:column;border-left:5px solid #bd5103;padding:4px 12px;margin-top:6px}.dvp-att span,.dvp-ld span{font:900 8.5pt Lato,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#bd5103}.dvp-att b{font:600 17pt "EB Garamond",serif}.dvp-att em{font-style:normal;font-weight:900;font-size:12pt}.dvp-ld{font-size:9.5pt;margin-top:10px}.dvp-ld span{display:block}
  .dvp{font:10.5pt Lato,sans-serif;color:#111}.dvp-hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #bd5103;padding-bottom:6px;margin-bottom:10px;gap:12px}.dvp-hd b{font:600 22pt "EB Garamond",serif}.dvp-hd span{font-size:9.5pt;text-align:right}
  .dvp-o{margin:6px 0 12px}.dvp-bad{color:#b00012;font-weight:900}.dvp-s{font:600 15pt "EB Garamond",serif;margin:16px 0 6px;border-bottom:1px solid #111;padding-bottom:2px}
  .dvp-t{width:100%;border-collapse:collapse;font-size:9.5pt}.dvp-t th{background:#bd5103;color:#fff;text-align:left;padding:5px 7px}.dvp-t td{border-bottom:1px solid #ddd;padding:5px 7px;vertical-align:top;overflow-wrap:anywhere}.dvp a{color:#111}
  .dvp-tt{font:600 30pt "EB Garamond",serif}.dvp-sub{font:900 9pt Lato,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#bd5103;margin-bottom:10px}.dvp-log{font:italic 500 14pt "EB Garamond",serif}
  .dvp-kv{border-collapse:collapse;font-size:10pt}.dvp-kv td{padding:3px 12px 3px 0;vertical-align:top}.dvp-kv td:first-child{font-weight:900;white-space:nowrap}.dvp-pre{white-space:pre-wrap;font:9.5pt/1.4 Lato,sans-serif;margin:0}.dvp-cl{min-height:1.4em}
  @media (max-width:900px){.dv-two.has{grid-template-columns:minmax(0,1fr)}.dv-p{position:static}}
  @media (max-width:760px){.wrap.dv-on{grid-template-columns:0 1fr auto}.wrap.dv-on .side{overflow:hidden;border:0;padding:0}.wrap.dv-on .main{padding:12px 10px 40px}
    .dv-ptabs{display:flex;border-bottom:1.5px solid #111;overflow-x:auto}.dv-ptabs button{border:0;background:none;padding:8px 12px;font:900 13px Lato,sans-serif;color:#111;white-space:nowrap}.dv-ptabs button.on{color:#bd5103;box-shadow:inset 0 -3px 0 #bd5103}
    .dv-top h1{font-size:26px}.dv-top .sp{margin-left:0}.dv-list{display:none}.dv-dpick{display:block}.dv-ha{margin-left:0;flex-wrap:wrap}.dv-meta .dv-in.w{min-width:0}
    .dv-t,.dv-t tbody{display:block;width:100%}.dv-t colgroup,.dv-t thead{display:none}
    .dv-t tr{display:flex;flex-wrap:wrap;align-items:center;width:100%;position:relative;border-top:1px solid #ece4d6;box-sizing:border-box;padding:4px 0 4px 12px;gap:2px 8px}.dv-t tr>td{border-top:0!important;box-sizing:border-box;padding:3px 4px;flex:1 1 140px}.dv-t tr>td:last-child{flex:0 0 auto}
    .dv-t td.dv-e{position:absolute;left:0;top:0;bottom:0;width:8px;flex:none}.dv-t td.dv-w{flex:1 0 100%}.dv-why td,.dv-rj td,.dv-addr td{flex:1 0 100%!important}.dv-why td{padding-left:14px!important}
    .dv-cmp tr>td{flex:1 1 100px}.dv-g3,.dv-g4,.dv-g2,.dv-rjw{grid-template-columns:minmax(0,1fr)}.dv-tx{grid-template-columns:minmax(0,1fr)}.dv-txl{padding-top:0;flex-direction:row;gap:10px;align-items:baseline}.dv-win{grid-template-columns:1fr 1fr}.dv-lbm{display:inline}.dv-t td.dv-ld{flex:1 0 100%;text-align:left}.dv-seg button{flex:0 0 auto}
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
  if(window.GroveTL)GroveTL.provide(h=>{if(!h.canSee('deliv'))return [];const o=rec(h);return o.dl.filter(d=>dueOf(d)).map(d=>({name:`Delivery due · ${T(d.n)||'Delivery'}`,d:dueOf(d),stage:'dist',firm:true,done:d.items.length>0&&d.items.every(it=>['sent','acc'].includes(stOf(o,it))),src:'Delivery Checklist',go:"GroveShell.tool('deliv','Deliveries')"}))});

  // T&P 212 (P13, Dec 21): the card you're looking at is your own view (GroveMine 'deliv'), never saved for everyone
  const mySel=()=>{const h=H();return h&&window.GroveMine?((GroveMine.get(h.id,'deliv')||{}).sel||''):selLocal};
  const setMySel=id=>{const h=H();if(h&&window.GroveMine)GroveMine.put(h.id,'deliv',{sel:id});else selLocal=id};
  const selId=o=>{const m=mySel();return m&&o.dl.some(x=>x.id===m)?m:o.sel};
  const findD=(o,id)=>o.dl.find(x=>x.id===id);
  const findI=(o,id)=>{for(const d of o.dl){const it=d.items.find(x=>x.id===id);if(it)return it}return null};
  const mkItem=(o,k,n,spec)=>{const it={id:nid(),k:k||'',n:T(n),spec:T(spec),src:'',st:'need'};it.src=k?guess(o,k):'';return it};
  // ticking an uploaded paper a recipient asks for turns it from Not needed to Needed (the E&O log shows once it's Needed)
  const needPapers=(o,items)=>items.forEach(it=>{if(it.src&&it.src.startsWith('p:')){const k=it.src.slice(2);if(UP.includes(k)&&(o.pw[k]||'nn')==='nn'&&!fileRec(k))o.pw[k]='need'}});

  // ---------- API
  if(window.GroveGo&&GroveGo.view)GroveGo.view('deliv','deliv',()=>({pkSeg,aSel}),o=>{({pkSeg=pkSeg,aSel=aSel}=o)});
  window.GroveDeliv={
    go(p){if(ON()){go(p)}else GroveShell.tool('deliv',p)},
    fold(k,v){fold[k]=!!v},
    tip(k){tip=tip===k?'':k;render()},
    why(k){why.has(k)?why.delete(k):why.add(k);render()},
    clear(k,sig){mut(o=>{o.clr[k]=sig})},
    pick(id,stay){cmp=false;dlMenu=false;setMySel(id);render()},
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
        newOwn.forEach(nm=>{const ts=t&&t.items.find(x=>!x.k&&x.n===nm);items.push(mkItem(o,'',nm,ts?ts.spec:''))});needPapers(o,items);o.dl.push({id,n,due:newDue||'',fold:'',items})});setMySel(id);newOn=false;render()},
    tplSave(id){const o0=rec();const D=findD(o0,id);if(!D)return;mut(o=>{const ex=o.tpl.find(x=>x.n===D.n);const items=D.items.map(it=>({k:it.k,n:it.n,spec:it.spec}));if(ex)ex.items=items;else o.tpl.push({id:nid(),n:D.n,items})});toast(`Saved as the template “${D.n}”`)},
    tplDel(id,b){if(!conf(b))return;mut(o=>{o.tpl=o.tpl.filter(x=>x.id!==id)});newTpl='';newSel={};newOwn=[]},
    dset(id,k,v){mut(o=>{const d=findD(o,id);if(!d)return false;if(k==='bk'){const n=Math.max(0,parseInt(v,10)||0);if(n)d.bk=n;else delete d.bk}else if(k==='bb'){if(v)d.bb=1;else delete d.bb}else d[k]=k==='due'?v:T(v);if(k==='n'&&!d.n)d.n='Delivery'})},
    dueKind(id,v){mut(o=>{const d=findD(o,id);if(!d)return false;if(v==='o')d.due=dueOf(d)||(window.GroveTime?GroveTime.isoDay():'');else{d.due='';delete d.due}})},
    ddel(id,b){if(!conf(b))return;mut(o=>{o.dl=o.dl.filter(x=>x.id!==id);o.sent=o.sent.filter(x=>x.dl!==id);if(o.pk.cov&&o.pk.cov[id]){o.pk.cov=Object.assign({},o.pk.cov);delete o.pk.cov[id]}if(o.sel===id)o.sel=(o.dl[0]||{}).id||''})},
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
    ckadd(id,v){mut(o=>{const x=asset(o,id);if(!x)return false;x.ck.push({id:nid(),t:T(v),on:false})});setTimeout(()=>{const i=main.querySelector('input[aria-label="Add A Check"]');if(i)i.focus()},40)},
    ckdel(id,cid){mut(o=>{const x=asset(o,id);if(!x)return false;x.ck=x.ck.filter(y=>y.id!==cid)})},
    // paperwork
    pw(k,v){mut(o=>{o.pw[k]=v})},
    oadd(v){mut(o=>{o.own.push({id:nid(),n:T(v)})})},
    oset(id,v){mut(o=>{const w=o.own.find(x=>x.id===id);if(!w||!T(v))return false;w.n=T(v)})},
    odel(id,b){if(!conf(b))return;mut(o=>{o.own=o.own.filter(x=>x.id!==id);o.dl.forEach(d=>d.items.forEach(it=>{if(it.src==='p:o'+id)it.src=''}))});const h=H();if(h&&canEdit())h.remove('dlx~o'+id)},
    eo(k,v){mut(o=>{o.eo=Object.assign({},o.eo,{[k]:T(v)})})},
    upload(k){if(!canEdit())return;const i=document.createElement('input');i.type='file';i.accept='application/pdf,.pdf,image/*';i.onchange=()=>take(k,i.files&&i.files[0]);i.click()},
    take,
    async linkIt(k){if(!canEdit())return;const u=await GroveForms.askLink();if(!u)return;const h=H();h.put('dlx~'+k,{t:'dlx',ar:'deliv',w:['deliv'],d:{link:u,n:'Kept elsewhere',at:Date.now()}});if(UP.includes(k)){const o=rec();o.pw[k]='hand';put(o)}soon()},
    view(k){const f=fileRec(k);if(!f)return;if(!f.u){if(f.link)window.open(f.link,'_blank','noopener');return}const m=(f.u.match(/^data:([^;]+)/)||[])[1]||'application/pdf';GroveForms.show(GroveForms.fromB64(f.u),m,f.n)},
    unfile(k,b){if(!conf(b))return;const h=H();if(h&&canEdit()){h.remove('dlx~'+k);if(UP.includes(k))mut(o=>{o.pw[k]='need'});soon()}},
    // press kit
    wc:(v,k)=>wcH(v,k),
    pkSeg(sg){pkSeg=sg;tip='';render()},
    qset(id,k,v){mut(o=>{const Q=clone(faqs(o));const f=Q.find(x=>x.id===id);if(!f)return false;f[k]=String(v||'').trim();if(k==='q'&&!f.q)return false;o.pk.faq=Q})},
    qadd(v){mut(o=>{o.pk.faq=clone(faqs(o)).concat([{id:'q'+nid(),q:T(v),a:''}])});setTimeout(()=>{const x=main.querySelector('input[aria-label="Add a question"]');if(x)x.focus()},40)},
    qdel(id,b){if(!conf(b))return;mut(o=>{o.pk.faq=clone(faqs(o)).filter(x=>x.id!==id)})},
    lead(id){mut(o=>{o.pk.lead=id})},
    epk(k,v){mut(o=>{o.pk.epk=Object.assign({sc:[]},o.pk.epk,{[k]:['from','to'].includes(k)?v:(k==='use'?String(v||'').trim():T(v))})})},
    scnadd(v){mut(o=>{o.pk.epk.sc=(o.pk.epk.sc||[]).concat([{id:nid(),n:T(v),rt:null,link:''}])});setTimeout(()=>{const x=main.querySelector('input[aria-label="Add a selected scene"]');if(x)x.focus()},40)},
    scn(id,k,v){mut(o=>{const z=(o.pk.epk.sc||[]).find(y=>y.id===id);if(!z)return false;if(k==='rt'){const r=msP(v);if(r===undefined){toast('Type a running time like 0:45 (min:sec)');return false}z.rt=r}else{z[k]=T(v);if(k==='n'&&!z.n)return false}})},
    scdl(id,b){if(!conf(b))return;mut(o=>{o.pk.epk.sc=(o.pk.epk.sc||[]).filter(x=>x.id!==id)})},
    cset(id,k,v){mut(o=>{const C=clone(caps(o));const c=C.find(x=>x.id===id);if(!c)return false;c[k]=k==='done'?!!v:T(v);if(k==='n'&&!c.n)return false;o.pk.cap=C})},
    cadd(v){mut(o=>{o.pk.cap=clone(caps(o)).concat([{id:'c'+nid(),k:'',n:T(v),who:'',when:'',done:false}])});setTimeout(()=>{const x=main.querySelector('input[aria-label="Add something to capture"]');if(x)x.focus()},40)},
    cdel(id,b){if(!conf(b))return;mut(o=>{o.pk.cap=clone(caps(o)).filter(x=>x.id!==id)})},
    cladd(v){mut(o=>{o.pk.clips=(o.pk.clips||[]).concat([{id:nid(),o:T(v),q:'',d:'',link:'',ok:false}])});setTimeout(()=>{const x=main.querySelector('input[aria-label="Add a press clip"]');if(x)x.focus()},40)},
    clset(id,k,v){mut(o=>{const c=(o.pk.clips||[]).find(y=>y.id===id);if(!c)return false;c[k]=k==='ok'?!!v:k==='d'?v:k==='q'?String(v||'').trim():T(v)})},
    cldel(id,b){if(!conf(b))return;mut(o=>{o.pk.clips=(o.pk.clips||[]).filter(x=>x.id!==id)})},
    cov(id,k,v){const p=k==='n'?people().find(x=>nameOf(x).toLowerCase()===T(v).toLowerCase()):null;mut(o=>{o.pk.cov=Object.assign({},o.pk.cov);const c=Object.assign({},o.pk.cov[id]);c[k]=T(v);if(p&&!T(c.c)){const cell=safe(()=>T(p.cell||p.phone||''),'');if(cell)c.c=cell}o.pk.cov[id]=c})},
    pkt(k,v){mut(o=>{o.pk.t=Object.assign({},o.pk.t,{[k]:String(v||'').trim()})},true)},
    bset(id,k,v){mut(o=>{const B=clone(bios(o));const b=B.find(x=>x.id===id);if(!b)return false;b[k]=k==='t'?String(v||'').trim():T(v);o.pk.bios=B})},
    badd(v){const p=people().find(x=>nameOf(x).toLowerCase()===T(v).toLowerCase());mut(o=>{const B=clone(bios(o));B.push(p?{id:'b'+p.id,pid:p.id,n:nameOf(p),r:titles(p)[0]||(p.kind==='cast'?'Cast':''),t:''}:{id:'b'+nid(),pid:'',n:T(v),r:'',t:''});o.pk.bios=B})},
    bdel(id,b){if(!conf(b))return;mut(o=>{o.pk.bios=clone(bios(o)).filter(x=>x.id!==id)})},
    tech(k,v){mut(o=>{o.pk.tech=Object.assign({},o.pk.tech);const s=T(v);if(s===techAuto(k))delete o.pk.tech[k];else o.pk.tech[k]=s})},
    scadd(v){mut(o=>{o.pk.scr=(o.pk.scr||[]).concat([{id:nid(),d:'',n:T(v),k:'Screening',pub:'Public'}])})},
    scset(id,k,v){mut(o=>{const x=(o.pk.scr||[]).find(y=>y.id===id);if(!x)return false;x[k]=k==='d'?v:T(v)})},
    scdel(id,b){if(!conf(b))return;mut(o=>{o.pk.scr=(o.pk.scr||[]).filter(x=>x.id!==id)})},
    fadd(v){const id=nid();mut(o=>{o.pk.files=(o.pk.files||[]).concat([{id,n:T(v),cap:'',ph:'',cr:'',link:''}]);if(!o.pk.lead)o.pk.lead=id});setTimeout(()=>{const x=main.querySelector('input[aria-label="Add a file"]');if(x)x.focus()},40)},
    fset(id,k,v){mut(o=>{const x=(o.pk.files||[]).find(y=>y.id===id);if(!x)return false;x[k]=T(v)})},
    fdel(id,b){if(!conf(b))return;mut(o=>{o.pk.files=(o.pk.files||[]).filter(x=>x.id!==id);if(o.pk.lead===id)o.pk.lead=(o.pk.files[0]||{}).id||''})},
    ct(k,v){mut(o=>{o.pk.ct=Object.assign({},o.pk.ct,{[k]:T(v)})})},
    // archive
    copies(v){if(window.GrovePost)GrovePost.set('copies',v);soon()},
    aradd(v){mut(o=>{o.ar.it.push({id:nid(),n:T(v),what:'',w:[],chk:''})})},
    arset(id,k,v){mut(o=>{const x=o.ar.it.find(y=>y.id===id);if(!x)return false;x[k]=T(v);if(k==='n'&&!x.n)return false})},
    arw(id,v){mut(o=>{const x=o.ar.it.find(y=>y.id===id);if(!x)return false;if(typeof v==='number')x.w.splice(v,1);else{const s=T(v);if(!s||x.w.includes(s))return false;x.w.push(s)}})},
    ardel(id,b){if(!conf(b))return;mut(o=>{o.ar.it=o.ar.it.filter(x=>x.id!==id)})},
    archk(){const t=today();mut(o=>{o.ar.it.forEach(x=>{if(x.w.length)x.chk=t})})},
    // print and downloads
    print(k,id){dlMenu=false;const s=src(k,id);if(!s().sel.length){toast('Nothing to print yet');return}if(k==='paper'&&window.GroveRights)GroveRights.prep().then(()=>GrovePrint.print(s));else GrovePrint.print(s);if(ON())render()},
    dues(h){try{const o=rec(h);return o.dl.filter(d=>dueOf(d)).map(d=>({n:T(d.n)||'Delivery',d:dueOf(d),done:!isLate(o,d)&&d.items.length>0&&d.items.every(it=>['sent','acc'].includes(stOf(o,it)))}))}catch(x){return []}},zipHolds,
    zip,pkWord,paperFiles,allPaperFiles,
    wbHTML(){const o=rec();return (o.dl.length?reqHTML(o.dl):'')+pwHTML()},
    binderFiles:allPaperFiles,
    // other tools
    sub(h){try{const o=rec(h);const W=waiting(h).length;if(W)return `${W} draft${W===1?'':'s'} to confirm`;if(!o.dl.length)return 'Deliveries · assets · press kit';const n=o.dl.reduce((s,d)=>s+d.items.filter(it=>stOf(o,it)==='need').length,0);return `${o.dl.length} deliver${o.dl.length===1?'y':'ies'}${n?` · ${n} needed`:''}`}catch(x){return 'Deliveries · assets · press kit'}},
    due(h){try{const o=rec(h);return o.dl.reduce((s,d)=>s+d.items.reduce((t,it)=>t+itemFlags(o,it).length,0),0)}catch(x){return 0}},
    has(){try{return rec().dl.length>0}catch(x){return false}},
    draftOk(id){const h=H(),r=h&&h.get(id);if(!canEdit()||!r||!r.d||r.d.st)return;const d=r.d;const go=()=>{const nd=GroveDeliv.draft(d.n,d.due,d.rows,d.fid);if(!nd)return;h.put(id,{t:'dvd',ar:'base',w:['fest','deliv'],d:Object.assign({},d,{st:'ok'})})};h.joinStep?h.joinStep(go):go();render()},
    draftNo(id){const h=H(),r=h&&h.get(id);if(!canEdit()||!r||!r.d||r.d.st)return;h.put(id,{t:'dvd',ar:'base',w:['fest','deliv'],d:Object.assign({},r.d,{st:'no'})});render()},
    waiting:h=>waiting(h).length,
    // what this film has ready for one festival, in Festival Plan's panel: the press kit's parts, the synopsis that fits its limit, the screener and master
    forFest(S){const o=rec();const t=o.pk.t||{},out=[];const pk=(sg,f)=>({t:'deliv',p:'Press Kit',f,o:{run:['GroveDeliv.pkSeg',sg]},title:'Press Kit · Delivery'});
      const miss=[['log','Logline'],['syS','Short Synopsis'],['stmt','Director’s Statement'],['bios','Bios'],['files','Stills']].filter(([k])=>!pkOk(o,k)).map(x=>x[1]);out.push({n:'Press Kit',t:miss.length?miss.join(', ')+' to add':'Ready',go:pk('Text','textarea')});
      const W=(S.rows||[]).filter(r=>r.state!=='un').map(r=>String(r.value||'')).join(' · ');const lim=re=>{const m=new RegExp(re+'[^.;·\\d]{0,40}?(\\d[\\d,]*)[\\s-]*(words?|characters?)','i').exec(W)||new RegExp('(\\d[\\d,]*)[\\s-]*(words?|characters?)[^.;·\\d]{0,20}?'+re,'i').exec(W);if(!m)return null;return {n:+m[1].replace(/,/g,''),ch:/^char/i.test(m[2])}};
      const len=(v,L4)=>L4.ch?T(v).length:words(v);
      {const L4=lim('synopsis');if(L4){const u=L4.ch?'characters':'words';const f=[['syL','Long Synopsis'],['syS','Short Synopsis'],['sum','Summary'],['log','Logline']].map(([k,n])=>[k,n,k==='log'?GroveDetails.get('logline'):t[k]]).filter(x=>T(x[2]));const ok=f.find(x=>len(x[2],L4)<=L4.n);
        out.push({n:'Synopsis',t:ok?`${ok[1]}, ${len(ok[2],L4)} of ${L4.n} ${u}`:f.length?`None fits ${L4.n} ${u}`:'Not written yet',go:pk('Text','#dvTsyS')})}}
      for(const [re,k,n,seg] of [['statement','stmt','Director’s Statement','Text']]){const L4=lim(re);if(L4&&T(t[k]))out.push({n,t:`${len(t[k],L4)} of ${L4.n} ${L4.ch?'characters':'words'}`,go:pk(seg,'#dvT'+k)})}
      for(const [k,n] of [['screener','Screener'],['master','Screening Master']]){const x=o.as.find(z=>AS_RE[k].test(z.n||''));const F=x?assetFlags(o,x):[];out.push({n,t:x?(F.length?F[0].t:'Ready'):'Not made yet',go:{t:'deliv',p:'Assets',f:'.dv-as',title:'Assets · Delivery',...(x?{o:{run:['GroveDeliv.asel',x.id]}}:{})}})}
      return out},
    // Festival Plan (later): draft a delivery from a festival's rule rows; read the press kit and screening history
    draft(n,due,rows,fid){if(!canEdit())return '';const id=nid(),o=rec();const seen=new Set();const items=(rows||[]).map(r=>{const b=byName(r.n);if(b&&seen.has(b.k))return null;if(b)seen.add(b.k);return mkItem(o,b?b.k:'',b?b.n:r.n,r.spec||'')}).filter(Boolean);
      needPapers(o,items);o.dl.push(Object.assign({id,n:T(n)||'Festival',due:due||'',fold:'',items,dr:1},fid?{fid}:{}));if(put(o)===false||!rec().dl.some(d=>d.id===id))return '';setMySel(id);return id},
    pressKit(){const o=rec();return {t:clone(o.pk.t||{}),tech:techVals(o),bios:clone(bios(o)),scr:clone(scrOf(o)),files:clone(o.pk.files||[]),lead:o.pk.lead||'',epk:clone(o.pk.epk||{}),faq:clone(faqs(o)),clips:clone(o.pk.clips||[]),clipsOut:clone(clipsOut(o)),firstPublic:firstPublic(o),cov:clone(o.pk.cov||{}),capture:clone(caps(o))}},
    _pkParts:()=>pkParts(rec()),_pkSeg:()=>pkSeg,
    NAMES:()=>[...NAMES.values()],
    _rec:()=>rec(),_paper:k=>sitePaper(k),_flags:()=>{const o=rec();return o.dl.map(d=>d.items.map(it=>[it.n,itemFlags(o,it).map(f=>f.t)]))},_st:()=>{const o=rec();return o.dl.map(d=>d.items.map(it=>[it.n,stOf(o,it),it.src]))},_src:(k,id)=>src(k,id)()};
})();
