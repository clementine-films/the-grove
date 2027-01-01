/* The Grove · Physical Production · On-Set Paperwork (agreed Dec 6, 03:36–03:48).
   The day's packet and every on-set form, pre-filled with what The Grove knows, printable blank for set (or as fully
   empty binder blanks), and filled in here; paper typed back in lands in the same place.
   Records (area 'onset'):
     os~D    one shoot day: the take log shared by Continuity and every Camera Report (a take is entered once),
             character continuity, notes, cards / rolls & lab, sound log, equipment ticks + loss & damage,
             location condition walkthroughs, incident reports, skins, the script supervisor's log, who fills each
             form, packet status.
     oscfg   production settings: cameras (each Digital or Film, Simple or Full), blank take rows per planned shot (5),
             extra pages for unplanned shots (1), emergency roles, packet print choices, who fills each form.
     img~id  photos (receipts, location condition), kept small like the Sequencer's images.
   Petty cash (envelopes, receipts) is money: it lives in the sensitive part os~pc (k 'money') so only people
   who can see budget & money read it. It is kept so it flows into Budget & Books expenses once that tool exists.
   "Who fills it" is a label and a print line only (no access control). The DPR reads feed(d) as suggestions only. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const GC=()=>window.GroveCall,GP=()=>window.GrovePeople,GI=()=>window.GroveImg;
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const clk=m=>m==null||m===''||isNaN(m)?'':clock(m);
  const parseT=v=>GroveTime.read(v,GroveTime.callOf(day));
  const plural=(n,w,p)=>`${n} ${n===1?w:(p||w+'s')}`;
  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['onset'])};
  const dis=()=>canEdit()?'':'disabled';
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const days=()=>Object.keys(DAYS).map(Number).sort((x,y)=>x-y);
  const money=n=>(+n||0).toLocaleString('en-US',{style:'currency',currency:'USD'});
  const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
  const isToday=d=>{const iso=(DAYS[d]||{}).iso;if(!iso)return false;const t=new Date();const p=n=>String(n).padStart(2,'0');return iso===`${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}`};

  // ---------- the forms
  const FORMS=[
    ['cont','Continuity','Script Supervisor'],['cam','Camera Report','1st AC'],['snd','Sound Report','Sound Mixer'],['eq','Equipment Checklist','Producer'],
    ['pc','Purchases & Receipts','Producer'],['loc','Location Condition','Producer'],['skins','Skins','2nd AD'],['ct','Contacts & Emergency','2nd AD'],
    ['log',"Script Supervisor's Log",'Script Supervisor'],['inc','Incident Report','1st AD']];
  const FN=k=>(FORMS.find(f=>f[0]===k)||[k,k])[1];
  const PAGE={cont:'Continuity',cam:'Camera Reports',snd:'Sound Report',eq:'Equipment Checklist',pc:'Purchases & Receipts',loc:'Location Condition',skins:'Skins',ct:'Contacts & Emergency',log:'Continuity',inc:'Incident Reports',sides:'Sides'};
  const AD1_={test:t=>GrovePeople.is1stAD(t)};
  const GUESS={cont:[/script\s*sup/i],cam:[/^1st\s*ac$|first\s*ac|1st\s*assistant\s*camera/i,/^dp$|director of photography|cinematographer/i],snd:[/sound\s*mixer|production\s*sound|^sound/i,/boom/i],
    eq:[/^producer$/i,/producer/i],pc:[/^producer$/i,/producer/i],loc:[/location/i,/^producer$/i,/producer/i],skins:[/2nd\s*ad/i,/1st\s*ad/i,AD1_],ct:[/2nd\s*ad/i,/1st\s*ad/i,AD1_],log:[/script\s*sup/i],inc:[/1st\s*ad/i,AD1_,/producer/i]};

  // ---------- records
  const blankDay=()=>({takes:[],chars:{},notes:'',who:{},in:{},printed:{},camh:{},cards:{},rolls:{},snd:{h:{},files:null,wish:[],by:'',t:''},
    eq:{t:{},x:[],by:{},loss:[]},loc:{},inc:[],skins:{},log:{},logNote:'',un:[],cf:{}});
  // takes = the one take log: this side's and the Day Tracker's, as one list (grove-takes.js); saving puts each part back on its own side
  function rec(d){const h=H();const r=h&&h.get('os~'+d);const o=Object.assign(blankDay(),r&&r.d?clone(r.d):{});if(h&&r!==undefined){const V=GroveTakes.view(h,d,camIds());o.takes=V.takes;o._v=JSON.stringify(V.takes);o._h=V.hid}return overlay(+d,o)}
  // the drive ticks of the day's cards (Dec 21, hers): the On-Set record's, ticked on the reports or on Post Schedule's Hand-off, by anyone
  // who may edit either. Kept beside the day (osk~D {cam:{A:{card:{d1:1|0}}}, snd:{card:{d1:1|0}}}); a day's older ticks count until changed
  const tkr=d=>{const h=H();const r=h&&h.get('osk~'+d);return (r&&r.d)||{}};
  const tkCan=()=>{const h=H();return !!h&&h.canEdit(['onset','postsch'])};
  const tkOn=(x,q)=>{const o=Object.assign({},x||{});for(const k in q||{}){if(q[k])o[k]=o[k]||1;else delete o[k]}return o};
  function overlay(d,o){const q=tkr(d).cam||{};for(const c in q)for(const n in q[c]){const X=o.cards[c]||{};if(X[n]||o.takes.some(t=>(t.cams||[]).includes(c)&&String(((t.cm||{})[c]||{}).card||'').trim()===n)){o.cards[c]=o.cards[c]||{};o.cards[c][n]=tkOn(X[n],q[c][n])}}return o}
  function tkPut(d,kind,c,n,k,on){if(!tkCan()||!/^d\d+$/.test(k))return false;const h=H();const o=clone(tkr(d));if(kind==='cam'){o.cam=o.cam||{};o.cam[c]=o.cam[c]||{};o.cam[c][n]=Object.assign({},o.cam[c][n]||{},{[k]:on?1:0})}else{o.snd=o.snd||{};o.snd[n]=Object.assign({},o.snd[n]||{},{[k]:on?1:0})}
    return h.put('osk~'+d,{t:'osk',ar:'base',w:['onset','postsch'],d:o})}
  function put(d,o){const h=H();if(!h||!canEdit())return false;return h.put('os~'+d,{t:'os',ar:'onset',w:['onset'],d:GroveTakes.split(h,d,o)})}
  function mut(d,fn,keep){if(!canEdit()){toast('You can view On-Set Paperwork, not change it');return}const o=rec(d);if(fn(o)===false)return;put(d,o);if(!keep)render()}
  const defCfg=()=>({cams:[{id:'A',fmt:(typeof SEQ!=='undefined'&&SEQ.t&&SEQ.t.fmt==='Film')?'Film':'Digital',lvl:'simple'}],tk:5,xp:0,who:{},er:{steward:'',kit:'',school:''},pk:{},snd:{rec:'',rate:''}});
  // drive columns for the Cards table: the drives named in Post Schedule › Hand-off (each keeps its own key d1, d2, d3…),
  // or Drive 1 · Drive 2 when none are named. need = the copies typed there (2 when nothing is typed, as before).
  function drives(){return window.GrovePost&&GrovePost.cols?GrovePost.cols():[{k:'d1',n:'Drive 1'},{k:'d2',n:'Drive 2'}]}
  const need=()=>window.GrovePost&&GrovePost.need?GrovePost.need():2;
  const onN=x=>drives().filter(D=>x&&x[D.k]).length;
  function cfg(){const h=H();const r=h&&h.get('oscfg');const c=Object.assign(defCfg(),r&&r.d?clone(r.d):{});if(!c.cams.length)c.cams=defCfg().cams;if(!c.xv&&c.xp===1)c.xp=0;return c}
  function putCfg(c){const h=H();if(h&&canEdit())h.put('oscfg',{t:'oscfg',ar:'onset',w:['onset'],d:c})}
  function mutCfg(fn){if(!canEdit())return;const c=cfg();if(fn(c)===false)return;putCfg(c);render()}
  // petty cash (sensitive: budget & money)
  const pcCan=k=>{const h=H();return !!h&&h.sensCan('money',k||'v')};
  function pc(){const h=H();const o=(h&&h.sens('os~pc'))||{};return Object.assign({env:[],rc:[],rate:''},clone(o))}
  

  // ---------- what The Grove knows about the day
  function M(d){try{return GC()?GC().model(d):null}catch(x){return null}}
  const seqd=d=>!!(SEQ.days&&SEQ.days[d]&&(SEQ.days[d].rows||[]).some(r=>r.t==='SHOT'&&SEQ.shots[r.id]));
  // a day being tracked live (Day Tracker) lists its shots as they stand on the day: added, merged and renamed shots
  // under their new names; shots marked Not shot, absorbed or merged away drop out
  function planned(d){try{if(window.GroveLive&&GroveLive.has(d)){const L=GroveLive.planned(d);if(L)return L}}catch(x){}
    if(!seqd(d))return [];let C;try{C=seqCalc(d)}catch(x){return []}
    return C.rows.filter(o=>o.sh&&!o.missing).map(o=>({id:o.r.id,sh:o.sh,start:o.start}))}
  const typeTxt=sh=>(Array.isArray(sh.type)?sh.type:[sh.type]).filter(Boolean).join(' / ');
  
  function crewOn(d){const m=M(d);return m?m.crew.filter(x=>!x.off):[]}
  function people(){return GP()&&GP().crewRoles?GP().crewRoles():[]}
  function guessWho(d,f){const L=crewOn(d).length?crewOn(d):people().map(x=>({id:x.p.id,name:GP().nameOf(x.p),titles:[x.r.title||'']}));
    for(const re of GUESS[f]||[]){const x=L.find(p=>(p.titles||[p.title||'']).some(t=>re.test(String(t||'').trim())));if(x)return x.id}return ''}
  // 1.8 (Shoot 74): who fills a form is set once, in Paperwork Setup (a day's own pick from before is no longer read)
  function whoId(d,f){return cfg().who[f]||guessWho(d,f)}
  function nameOfId(id){if(!id)return '';const h=H();const r=h&&h.get(id);return r&&r.d&&GP()?GP().nameOf(r.d):GP()&&GP().goneName?GP().goneName(id):''}
  function titleOf(d,id){const x=crewOn(d).find(p=>p.id===id);return x?x.title:''}
  const whoLine=(d,f)=>{const id=whoId(d,f);const n=nameOfId(id);return n?`${titleOf(d,id)?titleOf(d,id)+' · ':''}${n}`:''};
  function locsOf(d){const m=M(d);if(m&&m.locs.length)return m.locs.map(x=>x.n);const out=[];for(const p of planned(d)){const n=(S[p.sh.sc]||{}).loc;if(n&&!out.includes(n))out.push(n)}return out}
  function scenesOf(d){const m=M(d);const L=[];if(m)m.scenes.forEach(r=>{if(!L.includes(String(r.sc)))L.push(String(r.sc))});
    planned(d).forEach(p=>{if(!L.includes(String(p.sh.sc)))L.push(String(p.sh.sc))});rec(d).takes.forEach(t=>{if(t.sc&&!L.includes(String(t.sc)))L.push(String(t.sc))});return L}
  const runMult=sc=>{const s=S[sc]||{};const r=s.run&&P.run?P.run[s.run]:null;return r||1};
  const mmss=sec=>{if(sec==null||isNaN(sec))return '';sec=Math.round(sec);return `${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`};
  const parseMS=v=>{v=String(v||'').trim();if(!v)return null;const m=v.match(/^(\d+)(?::(\d{1,2}))?$/);if(!m)return undefined;return (+m[1])*60+(+(m[2]||0))};
  const head=()=>{const h=H();const r=h&&h.get('cslay');const L=(r&&r.d)||{};return {co:String(L.company||'').trim(),prog:String(L.program||'').trim()}};
  const title=()=>(typeof PROD!=='undefined'&&PROD&&PROD.title)||'Untitled production';

  // ---------- takes (one log for Continuity and every Camera Report)
  function blocks(d){const o=rec(d);const out=[];
    for(const p of planned(d))out.push({key:p.id,sid:p.id,sh:p.sh,sc:String(p.sh.sc),name:String(p.sh.sh),takes:o.takes.filter(t=>t.s===p.id).sort((x,y)=>x.n-y.n),plan:true});
    const un=new Map();for(const t of o.takes){if(t.s&&out.some(b=>b.sid===t.s))continue;const k='u:'+t.sc+'|'+t.sh;if(!un.has(k))un.set(k,{key:k,sid:'',sh:null,sc:String(t.sc||''),name:String(t.sh||''),takes:[],plan:false});un.get(k).takes.push(t)}
    for(const x of o.un||[]){const k='u:'+x.sc+'|'+x.sh;if(un.has(k)||out.some(b=>b.sc===String(x.sc)&&b.name===String(x.sh)))continue;un.set(k,{key:k,sid:'',sh:null,sc:String(x.sc),name:String(x.sh),takes:[],plan:false,un:x.id})}
    for(const b of un.values()){b.takes.sort((x,y)=>x.n-y.n);out.push(b)}return out}
  const camIds=()=>cfg().cams.map(c=>c.id);
  function newTake(o,b,n,prev){const c=camIds();const t={id:nid(),s:b.sid||'',sc:b.sc,sh:b.name,...(b.sid&&(SEQ.shots[b.sid]||{}).sd?{sd:SEQ.shots[b.sid].sd}:{}),n,o:1,c:false,t:null,fr:'',act:'',dir:'',note:'',cams:prev?prev.cams.slice():c.slice(),cm:{}};
    if(prev)for(const k of t.cams){const p=(prev.cm||{})[k]||{};t.cm[k]={card:p.card||'',lens:p.lens||'',stop:p.stop||'',filt:p.filt||'',iso:p.iso||'',shut:p.shut||''}}
    else{// a camera's card or roll carries on from its last take of the day
      for(const k of t.cams){const last=o.takes.filter(x=>(x.cams||[]).includes(k)&&(x.cm||{})[k]&&x.cm[k].card).pop();t.cm[k]={card:last?last.cm[k].card:''}}}
    o.takes.push(t);return t}
  function findBlock(d,key){return blocks(d).find(b=>b.key===key)}
  // Differences: where the Day Tracker and the paper log say something different about a take (decided on the take's own row)
  const isoNow=()=>{const t=new Date(),p=n=>String(n).padStart(2,'0');return `${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}`};
  const dayOver=d=>{const i=(DAYS[d]||{}).iso;return !!i&&i<isoNow()};
  function diffsOf(d){try{const F=tracked(d)&&GroveLive.fin?GroveLive.fin(d):null;return GroveTakes.diffs(d,{over:F?F.over:dayOver(d),done:s=>!!(F&&F.done[s])},H())}catch(x){console.error(x);return {}}}

  // ---------- the Script Supervisor's Log: the one place a scene's status is set (1.8, Shoot 65, agreed Dec 20)
  // Complete · Part · Not shot · Omitted, with Why. Until someone sets it, the status is worked out (shown dashed) and counts:
  // the Day Tracker's marks first (every shot of the scene cut from the film = Omitted; shots marked Not shot / done), else the takes.
  // The DPR's Script Progress and Scheduled Scenes only show it (GroveDPR reads logRows).
  const LOGST=['Complete','Part','Not shot','Omitted'];
  function seqShots(d){const sd=SEQ&&SEQ.days&&SEQ.days[d];if(!sd)return [];return window.GroveRev&&GroveRev.rows?GroveRev.rows(d).map(x=>x.sh).filter(Boolean):(sd.rows||[]).filter(r=>r.t==='SHOT'&&SEQ.shots[r.id]).map(r=>SEQ.shots[r.id])}
  function trackSt(d,sc){let L=null;try{L=tracked(d)?GroveLive.facts(d):null}catch(x){}if(!L)return null;const m=(L.by&&L.by[sc])||[];if(!m.length)return null;
    if(m.every(x=>x==='Cut'))return 'Omitted';if(!m.some(Boolean))return null;for(let i=0;i<m.length;i++)if(m[i]==='Cut')m[i]='Not shot';
    if(m.every(x=>x==='Not shot'))return 'Not shot';if(m.every(x=>x==='Shot'))return 'Complete';return m.some(x=>x==='Shot')?'Part':null}
  function logRows(d){const o=rec(d);const P_=planned(d);const B=blocks(d);
    return scenesOf(d).map(sc=>{const pl=P_.filter(p=>String(p.sh.sc)===sc);const bl=B.filter(b=>b.sc===sc);const tk=bl.flatMap(b=>b.takes);
      const setups=bl.filter(b=>b.takes.length).length;const circ=tk.filter(t=>t.c).length;
      const allDone=pl.length&&pl.every(p=>{const b=bl.find(x=>x.sid===p.id);return b&&b.takes.some(t=>t.c)});
      const sug=trackSt(d,sc)||(!tk.length?'Not shot':allDone||(!pl.length&&circ)?'Complete':'Part');const L=o.log[sc]||{};const st=LOGST.includes(L.st)?L.st:sug;
      const e8=(S[sc]||{}).e8||0;const pgS=st==='Complete'?e8:st==='Not shot'||st==='Omitted'?0:null;const pg=L.pg!=null?L.pg:pgS;
      const rtS=Math.round(e8/8*60*runMult(sc));const rt=L.rt!=null?L.rt:(st==='Complete'?rtS:null);
      return {sc,pl:pl.length,setups,takes:tk.length,circ,sug,st,stT:LOGST.includes(L.st),e8,pg,pgT:L.pg!=null,rt,rtS,rtT:L.rt!=null,why:L.why||''}})}
  // where a scene not shot today went (a hint for Why)
  function movedTo(d,sc){for(const k of days()){if(k===+d)continue;const m=M(k);if(m&&m.scenes.some(r=>String(r.sc)===String(sc)))return `e.g. moved to Day ${k}`}return ''}
  // answers the DPR had confirmed before the Log was the home: written in where the Log has nothing set (never over it)
  function carryIn(d,A){const h=H();if(!h||!canEdit())return false;const o=rec(d);let n=0;
    for(const sc in A){const x=A[sc];if(!x||!LOGST.includes(x.st))continue;const L=o.log[sc]||{};if(LOGST.includes(L.st))continue;
      const y=o.log[sc]=Object.assign({},L,{st:x.st});if(x.st==='Part'&&x.pg!=null&&y.pg==null)y.pg=x.pg;if(x.why&&!y.why)y.why=x.why;n++}
    if(n)put(d,o);return true}
  // ---------- feeds
  function feed(d){const o=rec(d);const B=blocks(d);const tk=o.takes;const rows=logRows(d);const c=cfg();
    const cards=[];for(const cm of c.cams)for(const n of usedCards(o,cm.id)){const x=((o.cards[cm.id]||{})[n])||{};cards.push({cam:cm.id,fmt:cm.fmt,n,chk:!!x.chk,d1:!!x.d1,d2:!!x.d2,ds:Object.fromEntries(drives().map(D=>[D.k,!!x[D.k]])),on:onN(x),gb:x.gb||''})}
    const times=tk.map(t=>t.t).filter(t=>t!=null);const snd=sound(d,o);const files=snd.files.filter(f=>String(f.f||'').trim());const rt=snd.files.filter(f=>f.type==='RT');
    const eqI=eqItems(d,o);const ticked=eqI.filter(i=>(o.eq.t[i.k]||{}).w).length;
    return {complete:rows.filter(r=>r.st==='Complete').map(r=>r.sc),part:rows.filter(r=>r.st==='Part').map(r=>r.sc),notShot:rows.filter(r=>r.st==='Not shot').map(r=>r.sc),omit:rows.filter(r=>r.st==='Omitted').map(r=>r.sc),
      rows,setups:B.filter(b=>b.takes.length).length,plannedSetups:B.filter(b=>b.plan).length,takes:tk.length,circled:tk.filter(t=>t.c).length,
      first:times.length?Math.min(...times):null,last:times.length?Math.max(...times):null,cards,files:files.length,
      rtGot:rt.filter(f=>String(f.f||'').trim()).length,rtAll:rt.length,eqTicked:ticked,eqAll:eqI.length,loss:o.eq.loss.filter(x=>String(x.item||'').trim()),
      rolls:c.cams.filter(cm=>cm.fmt==='Film').flatMap(cm=>usedCards(o,cm.id).map(n=>Object.assign({cam:cm.id,n},(o.rolls[cm.id]||{})[n]||{}))),
      screen:rows.reduce((s,r)=>s+(r.rt||0),0),
      fileRange:files.length?`${files[0].f}–${files.at(-1).f}`:''}}
  const onTake=(o,cam,n)=>o.takes.some(t=>(t.cams||[]).includes(cam)&&String(((t.cm||{})[cam]||{}).card||'').trim()===n);
  const cdX=(o,cam,n)=>`<td class="os-x">${canEdit()&&!onTake(o,cam,n)?`<button title="Remove" aria-label="Remove ${e(n)}" onclick="GroveOnset.cardDel('${cam}',${a(n)})">×</button>`:''}</td>`;
  function usedCards(o,cam){const L=[];for(const t of o.takes){if(!(t.cams||[]).includes(cam))continue;const n=String(((t.cm||{})[cam]||{}).card||'').trim();if(n&&!L.includes(n))L.push(n)}
    for(const n of Object.keys(o.cards[cam]||{}).concat(Object.keys(o.rolls[cam]||{})))if(!L.includes(n)&&String(n).trim())L.push(n);return L}

  // the sound card's drive ticks live on the Sound Report (1.8, Shoot 74); before that they were ticked in Post Schedule › Hand-off
  function sdk(d,s){const n=String(((s&&s.h)||{}).card||'').trim();const q=n?(tkr(d).snd||{})[n]:null;if(s&&s.dk)return q?tkOn(s.dk,q):s.dk;if(!n)return {};let b={};try{const R=window.GrovePost?GrovePost.rec():null;b=Object.assign({},((R&&R.sd)||{})[d+':'+n]||{})}catch(x){}return tkOn(b,q)}
  // ---------- sound: room tone pre-listed per set (a scene with no set yet: its location)
  function setsOf(d){const out=[];for(const sc of scenesOf(d)){const s=S[sc]||{};const n=String(s.set||'').trim()||s.loc;if(!n)continue;const k=(s.loc||'')+'|'+n;if(!out.some(x=>x.k===k))out.push({k,n,loc:s.loc||''})}
    for(const x of out)if(x.loc&&out.some(y=>y!==x&&y.n===x.n))x.n+=`, ${x.loc}`;return out.length?out:locsOf(d).map(n=>({k:n,n,loc:n}))}
  function sound(d,o){o=o||rec(d);const s=o.snd||{};let files=Array.isArray(s.files)?s.files:null;
    // SY25: one room tone row per set of the day, built each time; a row someone typed in stays with its set, and so does any row added by hand
    const auto=f=>String(f.id||'').startsWith('rt:'),used=f=>['f','sc','mic','len','note'].some(k=>String(f[k]||'').trim())||f.circ||(f.ed&&String(f.desc||'').trim());
    const no=s.no||[],sets=setsOf(d).filter(x=>!no.includes('rt:'+x.k));const had=files||[];const keep=had.filter(f=>!auto(f)||used(f)||sets.some(x=>'rt:'+x.k===f.id));
    const miss=sets.filter(x=>!keep.some(f=>f.id==='rt:'+x.k)).map(x=>({id:'rt:'+x.k,f:'',sc:'',type:'RT',desc:`Room tone · ${x.n}`,mic:'',len:'',circ:false,note:''}));
    let at=0;while(at<keep.length&&auto(keep[at]))at++;files=keep.slice(0,at).concat(miss,keep.slice(at));
    return Object.assign({h:{},wish:[],by:'',t:''},s,{files:files.map(f=>Object.assign({},f))})}

  // ---------- equipment: the Sequencer's Equipment, in her checklist's groups
  const EQG=['RENTALS','DEPARTMENT GEAR','SHOTS'];const EQN={RENTALS:'Rentals','DEPARTMENT GEAR':'Department Gear',SHOTS:'Shots'};
  const EQP=['CAMERA','LENSES & FILTERS','SUPPORT','GRIP & ELECTRIC','SOUND','POWER','SAFETY','PRODUCTION'];
  function eqItems(d,o){o=o||rec(d);const out=[];const G=(SEQ.gear&&SEQ.gear.items)||{};
    for(const [id,it] of Object.entries(G)){if(it.hide)continue;const onDay=eqOn(it,d);if(!onDay)continue;out.push({k:'g:'+id,name:it.name,q:onDay,g:'SHOTS'})}
    // gear that's only in Production & Set Needs, on the days it's needed (BD57)
    try{if(window.GroveNeeds)for(const n of GroveNeeds.onSet(d))out.push({k:'n:'+n.id,name:n.name,q:n.q,g:n.rent?'RENTALS':'DEPARTMENT GEAR',from:n.rent?n.from:''})}catch(x){console.error(x)}
    for(const x of o.eq.x||[])out.push({k:'x:'+x.id,name:x.name,q:x.q||1,g:EQG.includes(x.g)?x.g:'DEPARTMENT GEAR',x:true});
    return out.sort((p,q)=>EQG.indexOf(p.g)-EQG.indexOf(q.g)||String(p.name).localeCompare(String(q.name)))}

  // ---------- skins: the day's background and stand-ins, grouped by role
  // The names are Casting's: everyone confirmed as background for the day fills the open rows. A name typed here stays.
  function skinGroups(d){const m=M(d);const out=[];
    if(m){for(const b of m.bg||[]){const q=Math.max(0,parseInt(b.qty,10)||0);out.push({k:'bg:'+(b.desc||'Background')+':'+b.i,role:b.desc||'Background',n:q||1,call:b.call,scs:b.scs,bg:1,ppl:[]})}
      const st={};for(const r of m.scenes)for(const id of (S[r.sc]||{}).els||[]){const x=EL[id];if(x&&/stand.?in/i.test(x.name||'')){const s=st[x.name]||(st[x.name]={scs:[],first:r.start});if(!s.scs.includes(r.lab))s.scs.push(r.lab);s.first=Math.min(s.first,r.start)}}
      for(const [nm,s] of Object.entries(st))out.push({k:'si:'+nm,role:nm,si:1,n:1,call:Math.floor((s.first-(P.prep||0))/15)*15,scs:s.scs.join(', '),ppl:[]})}
    let L=[];try{L=window.GroveCast?GroveCast.bgConfirmed().filter(p=>(p.days||[]).map(Number).includes(+d)):[]}catch(x){}
    const lo=t=>bare(t).toLowerCase(),BG=out.filter(g=>g.bg);
    for(const p of L){const rn=lo(p.role);let g=BG.find(x=>lo(x.role)===rn)||BG.find(x=>rn&&String(x.role).split(/\s*[,&\/]\s*/).map(lo).includes(rn));
      if(!g&&BG.length===1&&BG[0].role==='Background')g=BG[0];
      if(!g){const k='cb:'+p.rk;g=out.find(x=>x.k===k);if(!g){g={k,role:p.role?GroveHouse.tc(p.role):'Background',n:+p.need||1,call:null,scs:(p.scs||[]).filter(sc=>onDay(d,sc)).join(', '),bg:1,ppl:[]};const at=out.findIndex(x=>x.si);if(at<0)out.push(g);else out.splice(at,0,g)}}
      g.ppl.push(p)}
    return out}
  // "6 customers" and "CUSTOMERS" are the same group: the count is its own fact
  const bare=t=>String(t||'').trim().replace(/^\d+\s*[x×]?\s+(?=\S)/i,'');
  const onDay=(d,sc)=>(dayBoard()[d]||[]).some(r=>r.t==='STRIP'&&String(r.sc)===String(sc));
  // a group's rows as they show and print: {n, p (Casting's person), and what was ticked or typed}
  function skinRows(d,g,o){const lo=t=>String(t||'').trim().toLowerCase();const used=new Set();for(const k in o.skins)for(const r of (o.skins[k].rows||[]))if(r){if(r.cid)used.add(r.cid);if(r.n)used.add('n:'+lo(r.n))}
    const rows=((o.skins[g.k]||{}).rows||[]).map(r=>Object.assign({},r||{}));while(rows.length<g.n)rows.push({});
    for(const r of rows){const p=g.ppl.find(x=>x.id===r.cid)||(r.n&&!r.cid?g.ppl.find(x=>lo(x.name)===lo(r.n)):null);if(p){r.p=p;r.n=p.name}}
    const todo=g.ppl.filter(p=>!used.has(p.id)&&!used.has('n:'+lo(p.name)));
    for(const p of todo){const e0=rows.find(r=>!r.n&&!r.p&&!r.in&&!r.ward&&r.out==null&&r.call==null);if(e0){e0.p=p;e0.n=p.name}else rows.push({p,n:p.name})}
    return rows}
  // ticking or timing a row keeps that person on it
  function skinRow(o,g,i){const s=o.skins[g]=o.skins[g]||{};const G=skinGroups(day).find(x=>x.k===g);const v=G?skinRows(day,G,o)[i]:null;s.rows=s.rows||[];while(s.rows.length<=i)s.rows.push({});const r=s.rows[i]=Object.assign({},s.rows[i]||{});if(v&&v.p&&!r.cid){r.cid=v.p.id;r.n=v.p.name}return r}

  // ---------- packet status
  function count(d,f,o){o=o||rec(d);switch(f){
    case 'cont':return o.takes.filter(t=>t.t!=null||t.c||t.fr||t.act||t.dir||t.note).length+Object.keys(o.chars).length+(o.notes?1:0);
    case 'cam':return o.takes.filter(t=>Object.values(t.cm||{}).some(v=>Object.values(v||{}).some(Boolean))).length;
    case 'snd':return sound(d,o).files.filter(f=>String(f.f||'').trim()).length+(o.snd.wish||[]).length;
    case 'eq':return Object.keys(o.eq.t).length+o.eq.loss.length;
    case 'pc':{const XX=window.GroveBBX;if(!XX)return 0;try{return XX.dprRows(XX.X()).filter(r=>+r.dpr===+d).length}catch(z){return 0}}
    case 'loc':return Object.values(o.loc).reduce((s,x)=>s+(x.rooms||[]).length,0);
    case 'skins':return Object.values(o.skins).reduce((s,g)=>s+(g.rows||[]).filter(r=>r&&(r.n||r.in)).length,0);
    case 'log':return Object.keys(o.log).length+(o.logNote?1:0);
    case 'inc':return o.inc.length;default:return 0}}
  function status(d,f,o){o=o||rec(d);if(o.in[f])return ['Back in','ok'];const n=count(d,f,o);if(n)return ['In progress','pr'];if(o.printed[f])return ['Printed',''];return ['Blank','']}

  // ---------- focus keeper: typing then tabbing on keeps your place after the page redraws
  let fk=null,remap=null;
  function keepFocus(){const x=document.activeElement;if(x&&x.dataset&&x.dataset.k){fk={k:x.dataset.k,s:x.selectionStart,e:x.selectionEnd};if(remap&&fk.k.startsWith(remap.from+':'))fk.k=remap.to+fk.k.slice(remap.from.length)}remap=null}
  function restoreFocus(){if(!fk)return;const x=document.querySelector(`[data-k="${CSS.escape(fk.k)}"]`);if(x){x.focus();try{if(fk.s!=null)x.setSelectionRange(fk.s,fk.e)}catch(er){}}fk=null}

  // ---------- page shell
  let day=null,contTab='shots',camSel=null,locSel=null,incSel=null,pcAll=false,unSc='',unSh='';
  function dayOk(){const ks=days();if(!ks.includes(day)){const t=ks.find(isToday);day=t!=null?t:ks[0]}return ks.length}
  function chips(){return `<div class="os-days">${days().map(k=>`<button class="${k===day?'on':''}" onclick="GroveOnset.day(${k})">Day ${k}<small>${e((DAYS[k]||{}).date||'')}</small></button>`).join('')}</div>`}
  function whoSel(f){const id=whoId(day,f);const n=nameOfId(id);const t=titleOf(day,id);const txt=n?`${e(n)}${t?' · '+e(t):''}`:'Not set';
    return `<span class="os-who">Who fills it ${window.GroveGo?GroveGo.fact(txt,{t:'onset',p:'Paperwork Setup',f:`select[aria-label="Who fills ${FN(f).replace(/"/g,'')}"]`,title:'Paperwork Setup'}):txt}</span>`}
  function top(name,f,btns){const dt=DAYS[day]||{};const L=locsOf(day);
    return `<div class="os-top"><div><h1>${e(name)} · Day ${day}</h1><div class="os-sub">${e(dt.date||'')}${L.length?' · '+e(L.join(', ')):''}</div></div>${f?whoSel(f):''}<div class="os-sp">${btns?GrovePrint.bwToggle()+btns:''}</div></div>${chips()}`}
  const pbtn=(f,lab,how)=>`<button class="os-b" onclick="GroveOnset.print('${f}','${how||'blank'}')">${lab}</button>`;
  const printBtns=f=>pbtn(f,'Print blank for the day','blank')+pbtn(f,'Print filled in','filled');
  const inp=(k,v,fn,o)=>{o=o||{};return `<input data-k="${e(k)}" class="${o.cls||''}" ${dis()} value="${e(v??'')}" ${o.ph?`placeholder="${e(o.ph)}"`:''} ${o.w?`style="width:${o.w}"`:''} aria-label="${e(o.label||k)}" onchange="${fn}" ${o.key?`onkeydown="${o.key}"`:''}>`};
  const tick=(on,fn,label)=>`<button class="os-tk ${on?'on':''}" ${dis()} aria-label="${e(label||'Tick')}" aria-pressed="${on?'true':'false'}" onclick="${fn}">${on?'✓':''}</button>`;
  const empty=t=>`<div class="os-empty">${t}</div>`;
  const D=()=>day;

  // ---------- The day's packet
  const PRE={cont:d=>{const n=planned(d).length;return n?`${plural(n,'planned shot')} from the Sequencer`:'Not sequenced yet: shots typed in'},
    cam:()=>cfg().cams.map(c=>`${c.id} cam · ${c.fmt}`).join(' · '),snd:d=>{const n=locsOf(d).length;return n?`Room tone for ${plural(n,'location')} pre-listed`:'File log'},
    eq:d=>{const n=eqItems(d).length;return n?`${plural(n,'item')} from the Sequencer's Equipment`:'Blank groups'},pc:()=>{const XX=window.GroveBBX;const n=XX?XX.X().cards.filter(c=>c.kind==='PETTY').length:0;return n?`${plural(n,'envelope')}`:'Envelopes and purchases'},
    loc:d=>locsOf(d).join(', ')||'No location yet',skins:d=>skinGroups(d).map(g=>`${g.n} ${g.role}`).join(' · '),ct:()=>'Built from People + Locations',log:()=>'Built from Continuity',inc:()=>''};
  const GIVES={cont:'Scenes, setups, takes, circled, first shot',cam:'Cards / rolls, backups',snd:'Files, room tone',eq:'Missing / damaged items',pc:'Spent today (not on the DPR)',loc:'Damage noted',skins:'Background in / out',ct:'',log:'Scenes completed, pages, screen time',inc:'Incidents'};
  function packetForms(d){return FORMS.filter(f=>f[0]!=='inc'&&f[0]!=='log'&&(f[0]!=='skins'||skinGroups(d).length)&&(f[0]!=='pc'||pcCan()))}
  function pk(f){const c=cfg();const x=c.pk[f]||{};const on=x.on!=null?x.on:f!=='pc';const n=x.n!=null?x.n:1;return {on,n}}
  function packetHTML(){const d=day;const o=rec(d);const m=M(d);const F=feed(d);const L=locsOf(d);
    const rows=packetForms(d).map(([k,n])=>{const [st,cls]=status(d,k,o);const w=whoLine(d,k);
      return `<tr><td><b><a onclick="GroveOnset.go('${k}')">${e(n)}</a></b>${k==='cont'?'<i class="os-imp">Most important</i>':''}<small>${w?e(w):'Who fills it: not set'}</small></td>
        <td><span class="os-st ${cls}">${st}</span>${k!=='ct'&&k!=='log'?`<button class="os-lk" ${dis()} onclick="GroveOnset.backIn('${k}')">${o.in[k]?'Undo back in':'Mark back in'}</button>`:''}</td><td>${e(PRE[k](d))}</td><td>${e(GIVES[k])}</td>
        <td class="r">${k==='log'?'':pbtn(k,'Print blank')} <button class="os-b o" onclick="GroveOnset.go('${k}')">Open</button></td></tr>`}).join('');
    const SD=window.GroveSides;const sdSc=SD?SD.dayScenes(d):[];const sdOn=pk('sides').on;
    const sdRow=SD?`<tr><td><b><a onclick="GroveOnset.go('sides')">Sides</a></b><small>${sdSc.length?'Sc '+sdSc.map(e).join(', '):'No scenes yet'}</small></td><td></td><td>${sdSc.length?e(plural(SD.sets(d).filter(x=>x.scenes.length).length,'set')):''}</td><td></td>
        <td class="r">${sdSc.length?`<button class="os-b" onclick="GroveSides.print()">Print sides</button>`:''} <button class="os-b o" onclick="GroveOnset.go('sides')">Open</button></td></tr>`:'';
    const LP=window.GroveLinedPrint;const lnN=LP&&sdSc.length?LP.dayShots(d).length:0;
    const lnRow=LP&&sdSc.length?`<tr><td><b>Lined Script</b><small>${lnN?plural(lnN,'shot')+' lined':'No shots lined yet'}</small></td><td></td><td>The Sequencer's lining</td><td></td>
        <td class="r"><button class="os-b" onclick="GroveLinedPrint.print()">Print lined script</button></td></tr>`:'';
    const inc=o.inc.length?`<b>${plural(o.inc.length,'incident')} reported today.</b> <a onclick="GroveOnset.go('inc')">Open</a>`:`<a onclick="GroveOnset.newInc()">Report an Incident</a>`;
    const miss=missing(d,o,F);
    const pr=packetForms(d).filter(f=>f[0]!=='log').map(([k,n])=>{const p=pk(k);const each=k==='cam'?cfg().cams.length:k==='loc'?Math.max(1,L.length):1;
      return `<label class="os-pk"><input type="checkbox" ${p.on?'checked':''} onchange="GroveOnset.pk('${k}','on',this.checked)"> <b>${e(n)}</b><span>×</span><input type="number" min="1" max="20" value="${p.n}" onchange="GroveOnset.pk('${k}','n',this.value)" aria-label="Copies of ${e(n)}">${each>1?`<i>each, ${each} ${k==='cam'?'cameras':'locations'}</i>`:''}${k==='pc'?'<i>producer only</i>':''}</label>`}).join('');
    const prS=SD&&sdSc.length?`<label class="os-pk"><input type="checkbox" ${sdOn?'checked':''} onchange="GroveOnset.pk('sides','on',this.checked)"> <b>Sides</b><i>sets and copies on <a onclick="GroveOnset.go('sides')">Sides</a></i></label>`:'';
    const prL=LP&&sdSc.length?`<label class="os-pk"><input type="checkbox" ${pk('lined').on?'checked':''} onchange="GroveOnset.pk('lined','on',this.checked)"> <b>Lined Script</b><span>×</span><input type="number" min="1" max="20" value="${pk('lined').n}" onchange="GroveOnset.pk('lined','n',this.value)" aria-label="Copies of the lined script"></label>`:'';
    const nB=(()=>{try{return window.GroveClear&&GroveClear.bringN?GroveClear.bringN(d):0}catch(x){return 0}})();
    const prB=nB?`<label class="os-pk"><input type="checkbox" ${pk('blanks').on?'checked':''} onchange="GroveOnset.pk('blanks','on',this.checked)"> <b>Blank Forms To Bring</b><i>${plural(nB,'copy','copies')}</i></label>`:'';
    return `${top("The Day's Packet",'',`<button class="os-b" onclick="GroveOnset.binder()">Blank forms for the binder</button>`)}
      ${m?`<p class="os-lead">Crew call ${e(clk(m.crewCall))}</p>`:''}
      <table class="os-t os-pkt"><thead><tr><th>Form · Who Fills It</th><th>Status</th><th>Pre-Filled With</th><th>Gives The DPR</th><th></th></tr></thead><tbody>${rows}${sdRow}${lnRow}</tbody></table>
        <div class="os-note">${inc}</div>
      <div class="os-grid3"><div class="os-card"><h3>Print The Packet</h3>${pr}${prS}${prL}${prB}<div class="os-row"><button class="os-b o" onclick="GroveOnset.printPacket()">Print packet</button>${GrovePrint.bwToggle()}</div></div>
        <div class="os-card dk"><h3>Feeds the DPR · Day ${d}</h3>${feedHTML(F)}<button class="os-b" onclick="GroveShell.tool('dpr','Daily Reports')">Open the DPR</button></div>
        <div class="os-card"><h3>Still Missing Before Wrap</h3>${miss.length?miss.map(x=>`<div class="os-miss">${e(x)}</div>`).join(''):'<div class="os-ok">Nothing flagged yet.</div>'}</div></div>
      ${(()=>{let b='';try{b=window.GroveClear?GroveClear.bringHTML(d):''}catch(x){}return `<div class="os-card"><h3>Blank Forms To Bring</h3>${b||`<div class="os-row"><button class="os-b" onclick="GroveShell.tool('clear','Forms')">Forms</button></div>`}</div>`})()}`}
  function feedHTML(F){const L=[];
    if(F.complete.length||F.part.length)L.push(`Scenes completed: <b>${e(F.complete.join(', ')||'none')}</b>${F.part.length?` (${e(F.part.join(', '))} in progress)`:''}`);
    L.push(`Setups: <b>${F.setups}</b>${F.plannedSetups?` of ${F.plannedSetups} planned`:''} · Takes <b>${F.takes}</b>, circled <b>${F.circled}</b>`);
    if(F.cards.length)L.push(`${F.cards.some(c=>c.fmt==='Film')?'Rolls / cards':'Cards'}: <b>${e(F.cards.map(c=>c.n).join(', '))}</b> · checked ${F.cards.filter(c=>c.chk).length} of ${F.cards.length}`);
    L.push(`Sound files: <b>${F.files}</b>${F.rtAll?` · room tone ${F.rtGot} of ${F.rtAll}`:''}`);
    if(F.first!=null)L.push(`First take <b>${e(clk(F.first))}</b>`);
    if(F.loss.length)L.push(`Loss &amp; damage: <b>${plural(F.loss.length,'item')}</b>`);
    return L.map(x=>`<div class="os-fd">${x}</div>`).join('')}
  function missing(d,o,F,noRel){const out=[];try{if(window.GroveClear&&!noRel)out.push(...GroveClear.missing(d))}catch(x){}
    for(const f of sound(d,o).files)if(f.type==='RT'&&!String(f.f||'').trim())out.push(`Room tone · ${String(f.desc||'').replace(/^Room tone · /,'')}`);
    for(const n of locsOf(d)){const x=o.loc[n];if(x&&(x.rooms||[]).length&&(x.rooms||[]).some(r=>r.b||r.bp)&&!(x.rooms||[]).some(r=>r.a||r.ap))out.push(`Location Condition · after walkthrough, ${n}`);
      const l=window.GroveClear&&GroveClear.locSt?GroveClear.locSt(n):(LOCS[n]||{}).rel;if(!noRel&&l&&l!=='Signed')out.push(`Location release · ${n} (${l})`)}
    const unchk=F.cards.filter(c=>c.fmt!=='Film'&&!c.chk);if(unchk.length)out.push(`Cards not checked · ${unchk.map(c=>c.n).join(', ')}`);
    const unc=F.rolls.filter(r=>!r.can);if(unc.length)out.push(`Rolls not canned & labeled · ${unc.map(r=>r.n).join(', ')}`);
    if(F.eqAll&&F.eqTicked<F.eqAll&&Object.keys(o.eq.t).length)out.push(`Equipment · ${F.eqAll-F.eqTicked} of ${F.eqAll} not ticked at wrap`);
    if(o.takes.length){const nb=blocks(d).filter(b=>b.plan&&!b.takes.length);if(nb.length)out.push(`${plural(nb.length,'planned shot')} with no takes logged`)}
    for(const g of skinGroups(d)){const s=(o.skins[g.k]||{}).rows||[];const inN=s.filter(r=>r&&r.in).length;const outN=s.filter(r=>r&&r.in&&r.out!=null).length;if(inN&&outN<inN)out.push(`Skins · ${inN-outN} ${g.role} without an out time`)}
    return out}

  // ---------- Continuity
  // a take's difference, with its choices, right under the take
  const shN=(sc,sh)=>e((typeof scBase==='function'?scBase(sc):sc)+String(sh||''));
  function difRow(t,x,n){const b=(v,l)=>`<button class="os-mini" ${dis()} onclick="GroveOnset.decide(${a(t.id)},'${x.k}',${a(v)})">${l}</button>`;
    const D={to:['Tracker Only',b('keep','Keep')+b('fs','False Start')+b('rm','Remove')],po:['Paper Only',b('keep','Keep')+b('rm','Remove')],
      t:['Times Differ',b('tr','Use Tracker · '+e(clk(x.tr)))+b('pa','Use Paper · '+e(clk(x.pa)))],c:['Circle Differs',b(1,'Circled')+b(0,'Not Circled')],
      s:['Shot Differs',x.pa&&x.k==='s'?b('pa','Paper · '+shN(...x.pa))+b('tr','Tracker · '+shN(...x.tr)):'']}[x.k];
    return `<tr class="os-dif" data-dif="${e(t.id)}:${x.k}"><td></td><td colspan="${n-1}"><b>Take ${t.n} · ${D[0]}</b> ${D[1]}</td></tr>`}
  const tracked=d=>{try{return !!(window.GroveLive&&GroveLive.has(d))}catch(x){return false}};
  function contHTML(){const d=day;const o=rec(d);const B=blocks(d);const cams=cfg().cams;const multi=cams.length>1;
    const DF=diffsOf(d);const row=(b,t,i,virt)=>{const key=b.key;const tid=virt?'v:'+key:t.id;const fn=k=>`GroveOnset.tk(${a(key)},${a(tid)},'${k}',this.value)`;const sug=b.sh?[b.sh.lens,typeTxt(b.sh)].filter(Boolean).join(' '):'';
      const kd=`GroveOnset.key(event,${a(key)},${a(tid)})`;
      return `<tr><td class="os-tn"><button class="os-circ ${t&&t.c?'on':''}" data-tk="${e(tid)}" ${dis()} title="Circle this take" onclick="GroveOnset.tk(${a(key)},${a(tid)},'c')">${t?t.n:1}</button></td>
        <td>${inp(tid+':t',t&&t.t!=null?clk(t.t):'',fn('t'),{w:'78px',label:'Time',key:kd,cls:t&&t.cut&&!(t._&&t._.dt==='pa')?'os-sugi':''})}</td>
        ${multi?`<td class="os-cams">${cams.map(c=>`<button class="os-cm ${(t?t.cams:cams.map(x=>x.id)).includes(c.id)?'on':''}" ${dis()} onclick="GroveOnset.tk(${a(key)},${a(tid)},'cam','${c.id}')">${c.id}</button>`).join('')}</td>`:''}
        <td>${inp(tid+':fr',t?t.fr:'',fn('fr'),{ph:sug,label:'Lens / framing',key:kd})}</td><td>${inp(tid+':act',t?t.act:'',fn('act'),{label:'Action covered',key:kd})}</td>
        <td>${inp(tid+':dir',t?t.dir:'',fn('dir'),{w:'110px',label:'Screen direction / eyeline',key:kd})}</td><td>${inp(tid+':note',t?t.note:'',fn('note'),{label:'Continuity notes',key:kd})}</td>
        <td class="os-x">${t&&!virt&&canEdit()?`<button title="Remove this take" aria-label="Remove take" onclick="GroveOnset.tkDel(${a(t.id)})">×</button>`:''}</td></tr>${t&&DF[t.id]?DF[t.id].map(x=>difRow(t,x,multi?8:7)).join(''):''}`};
    let h=top('Continuity','cont',contTab==='daily'?pbtn('log','Print blank for the day','blank')+pbtn('log','Print the daily log','filled'):printBtns('cont'));
    h+=`<div class="os-tabs">${[['shots','Shot Log'],['daily','Daily Log']].map(([k,l])=>`<button class="${contTab===k?'on':''}" onclick="GroveOnset.contTab('${k}')">${l}</button>`).join('')}</div>`;
    if(contTab==='daily')return h+logBody();
    h+=`<p class="os-lead">${B.some(b=>b.plan)?'':'This day isn’t sequenced yet. '}Click a take number to circle it.</p>`;
    h+=`<table class="os-t os-log"><thead><tr><th style="width:54px">Take</th><th style="width:88px">Time</th>${multi?'<th style="width:'+(cams.length*30+10)+'px">Cam</th>':''}<th>Lens / Framing</th><th>Action Covered</th><th style="width:120px">Screen Dir / Eyeline</th><th>Continuity Notes</th><th style="width:26px"></th></tr></thead>`;
    for(const b of B){h+=`<tbody><tr class="os-bh"><td colspan="${multi?8:7}"><b>Sc ${e(b.sc)} / ${e(b.sc+b.name)}</b>${b.sh?` · ${e([typeTxt(b.sh),b.sh.lens,b.sh.act].filter(Boolean).join(' · '))}`:' · <i>unplanned</i>'}<button class="os-add" ${dis()} onclick="GroveOnset.addTake(${a(b.key)})">+ Take</button>${b.un&&canEdit()?`<button class="os-add" style="margin-right:6px" aria-label="Remove shot ${e(b.sc+b.name)}" onclick="GroveOnset.unDel(${a(b.un)})">Remove</button>`:''}</td></tr>`;
      h+=b.takes.length?b.takes.map((t,i)=>row(b,t,i)).join(''):row(b,null,0,true);h+='</tbody>'}
    h+=`</table><div class="os-unpl"><b>Unplanned shot</b> Sc ${inp('un:sc',unSc,"GroveOnset.un('sc',this.value)",{w:'64px',label:'Scene'})} Shot ${inp('un:sh',unSh,"GroveOnset.un('sh',this.value)",{w:'64px',label:'Shot'})}<button class="os-b" ${dis()} onclick="GroveOnset.addUn()">Add shot</button></div>`;
    // character continuity
    const m=M(d);const ch=[];if(m)for(const r of m.scenes)for(const k of r.cast||[]){const c=CAST[k];if(c)ch.push({key:`${r.sc}|${c.ch}`,sc:String(r.sc),ch:c.ch})}
    for(const k of Object.keys(o.chars))if(!ch.some(x=>x.key===k)){const [sc,c]=k.split('|');ch.push({key:k,sc,ch:c})}
    const seen=new Set();const CH=ch.filter(x=>!seen.has(x.key)&&seen.add(x.key));
    h+=`<h2 class="os-h2">Character Continuity</h2><p class="os-lead">Photograph before the company moves.</p>${CH.length?`<table class="os-t"><thead><tr><th style="width:12%">Character</th><th style="width:6%">Sc</th><th>Wardrobe</th><th>Hair / Makeup</th><th style="width:9%">Wet / Dry</th><th>Props In Hand</th><th style="width:9%">Photo #</th></tr></thead><tbody>${CH.map(x=>{const v=o.chars[x.key]||{};const f=k=>`GroveOnset.ch(${a(x.key)},'${k}',this.value)`;
      return `<tr><td><b>${e(x.ch)}</b></td><td>${e(x.sc)}</td><td>${inp(x.key+':w',v.ward,f('ward'),{label:'Wardrobe'})}</td><td>${inp(x.key+':h',v.hair,f('hair'),{label:'Hair and makeup'})}</td><td>${inp(x.key+':wd',v.wet,f('wet'),{label:'Wet or dry'})}</td><td>${inp(x.key+':p',v.props,f('props'),{label:'Props in hand'})}</td><td>${inp(x.key+':ph',v.photo,f('photo'),{label:'Photo number'})}</td></tr>`}).join('')}</tbody></table>`:empty('No cast on this day’s scenes.')}`;
    h+=`<h2 class="os-h2">Notes</h2><textarea class="os-ta" data-k="notes" ${dis()} placeholder="Set dressing, props on set, light / weather changes, notes for the editor" onchange="GroveOnset.set('notes',this.value)">${e(o.notes)}</textarea>`;
    return h}

  // ---------- Camera Reports
  // SY49: a camera's header is set once in Paperwork Setup and carries to every day; a value typed on a day is that day's only
  const HDF=['body','mag','stock','asa','media','codec','fps','op'];
  function camHd(o,cm){const out=Object.assign({},cm.hd||{});const own=o.camh[cm.id]||{};for(const k in own)if(String(own[k]??'').trim())out[k]=own[k];return out}
  function camHTML(){const d=day;const o=rec(d);const C=cfg().cams;if(!C.some(c=>c.id===camSel))camSel=C[0].id;const cm=C.find(c=>c.id===camSel);const film=cm.fmt==='Film',full=cm.lvl==='full';
    const own=o.camh[cm.id]||{},hh=camHd(o,cm);const hf=(k,l,w)=>`<label class="os-f"><span>${l}</span>${inp('ch:'+k,hh[k],`GroveOnset.camH('${cm.id}','${k}',this.value)`,{w,label:l,cls:hh[k]&&!own[k]?'os-sugi':''})}</label>`;
    let h=top('Camera Report','cam',printBtns('cam'));
    h+=`<div class="os-tabs">${C.map(c=>`<button class="${c.id===camSel?'on':''}" onclick="GroveOnset.cam('${c.id}')">${c.id} cam · ${c.fmt}</button>`).join('')}<a onclick="GroveOnset.goPage('Paperwork Setup')">Paperwork Setup</a></div>`;
    h+=`<div class="os-hf">${film?hf('roll','Roll #','80px')+hf('mag','Mag #','80px')+hf('stock','Stock / Emulsion #','150px')+hf('asa','ASA / EI','70px'):''}${hf('body','Camera','140px')}${hf('fps','Frame rate','70px')}${!film?hf('media','Media Type','120px'):''}${!film&&full?hf('codec','Codec / Res.','140px'):''}${hf('op','Operator','140px')}</div>`;
    const ks=['card','lens','stop'].concat(full?(film?['filt','c0','c1','ft']:['filt','iso','shut']):[]).concat(['note']);
    const LB={card:film?'Roll':'Card',lens:'Lens (mm)',stop:'T-Stop',filt:'Filter',iso:'ISO / WB',shut:'FPS / Shutter',c0:'Counter start',c1:'Counter end',ft:'Footage',note:'Notes'};
    const B=blocks(d).map(b=>Object.assign({},b,{takes:b.takes.filter(t=>(t.cams||[]).includes(cm.id))})).filter(b=>b.takes.length);
    h+=B.length?`<table class="os-t os-log"><thead><tr><th style="width:52px">Sc</th><th style="width:60px">Shot</th><th style="width:54px">Take</th>${ks.map(k=>`<th>${LB[k]}</th>`).join('')}</tr></thead><tbody>${B.map(b=>b.takes.map(t=>{const v=(t.cm||{})[cm.id]||{};
      return `<tr><td>${e(b.sc)}</td><td><b>${e(b.sc+b.name)}</b></td><td class="os-tn"><button class="os-circ ${t.c?'on':''}" title="${t.c?'Circled':'Take '+t.n} · Continuity" aria-label="Take ${t.n}${t.c?', circled':''}: open it in Continuity" onclick='GroveOnset.toTake(${a(t.id)})'>${t.n}</button></td>${ks.map(k=>`<td>${inp(t.id+':'+cm.id+':'+k,v[k],`GroveOnset.cm(${a(t.id)},'${cm.id}','${k}',this.value)`,{ph:k==='lens'&&b.sh?b.sh.lens:'',label:LB[k]})}</td>`).join('')}</tr>`}).join('')).join('')}</tbody></table>`
      :empty(`No takes for ${cm.id} cam yet. <a onclick="GroveOnset.goPage('Continuity')">Continuity</a>`);
    // Cards (digital) or Rolls & Lab (film)
    const used=usedCards(o,cm.id);
    if(!film){const X=o.cards[cm.id]||{};h+=`<h2 class="os-h2">Cards</h2>${used.length?`<table class="os-t"><thead><tr><th>Card</th><th style="width:70px">GB</th>${drives().map(D=>`<th style="width:80px">${e(D.n)}</th>`).join('')}<th style="width:70px">Checked</th><th>By</th><th style="width:90px">Time</th><th style="width:90px">Cleared To Reuse</th><th style="width:26px"></th></tr></thead><tbody>${used.map(n=>{const x=X[n]||{};const f=k=>`GroveOnset.card('${cm.id}',${a(n)},'${k}'`;
      return `<tr><td><b>${e(n)}</b></td><td>${inp('cd:'+n+':gb',x.gb,f('gb')+',this.value)',{label:'Gigabytes'})}</td>${drives().map(D=>`<td>${tick(x[D.k],f(D.k)+')',`Card ${n} on ${D.n}`)}</td>`).join('')}<td>${tick(x.chk,f('chk')+')','Checked')}</td><td>${inp('cd:'+n+':by',x.by,f('by')+',this.value)',{label:'Checked by'})}</td><td>${inp('cd:'+n+':t',x.t!=null?clk(x.t):'',f('t')+',this.value)',{label:'Time'})}</td><td>${tick(x.clr,f('clr')+')','Cleared to reuse')}</td>${cdX(o,cm.id,n)}</tr>`}).join('')}</tbody></table>`:empty('No cards yet.')}`}
    else{const X=o.rolls[cm.id]||{};h+=`<h2 class="os-h2">Rolls &amp; Lab</h2>${used.length?`<table class="os-t"><thead><tr><th>Roll</th><th>Mag</th><th>Stock / Emulsion</th><th>Good Ft</th><th>NG Ft</th><th>Waste Ft</th><th>Short End Ft</th><th>Canned &amp; Labeled</th><th>Sent To Lab · When / By</th><th>Lab Received</th><th>Scans Back</th><th style="width:26px"></th></tr></thead><tbody>${used.map(n=>{const x=X[n]||{};const f=k=>`GroveOnset.roll('${cm.id}',${a(n)},'${k}'`;const i=(k,l)=>inp('rl:'+n+':'+k,x[k],f(k)+',this.value)',{label:l});
      return `<tr><td><b>${e(n)}</b></td><td>${i('mag','Mag')}</td><td>${i('stock','Stock')}</td><td>${i('good','Good feet')}</td><td>${i('ng','No good feet')}</td><td>${i('waste','Waste feet')}</td><td>${i('short','Short end feet')}</td><td>${tick(x.can,f('can')+')','Canned and labeled')}</td><td>${i('lab','Sent to lab')}</td><td>${tick(x.rec,f('rec')+')','Lab received')}</td><td>${tick(x.scan,f('scan')+')','Scans back')}</td>${cdX(o,cm.id,n)}</tr>`}).join('')}</tbody></table>`:empty('No rolls yet.')}`}
    return h}

  // ---------- Sound Report
  function sndHTML(){const d=day;const o=rec(d);const s=sound(d,o);const hh=s.h||{};const c=cfg();
    const hf=(k,l,w,ph)=>`<label class="os-f"><span>${l}</span>${inp('sh:'+k,hh[k],`GroveOnset.sndH('${k}',this.value)`,{w,label:l,ph})}</label>`;
    let h=top('Sound Report','snd',printBtns('snd'));
    h+=`<div class="os-hf">${hf('rec','Recorder','150px',c.snd.rec)}${hf('card','Card #','90px')}${hf('rate','Sample rate / Bit','120px',c.snd.rate)}${hf('unit','Unit','90px')}</div><p class="os-lead">WS = wild sound (a specific effect) · AMB = ambience · RT = room tone (30 sec minimum).</p>`;
    h+=`<table class="os-t os-log"><thead><tr><th style="width:80px">File #</th><th style="width:60px">Sc #</th><th style="width:80px">Type</th><th>Description</th><th style="width:110px">Mic / Track</th><th style="width:80px">Length<div class="u">(min:sec)</div></th><th style="width:60px">Circle</th><th>Notes</th><th style="width:26px"></th></tr></thead><tbody>${s.files.map((f,i)=>{const fn=k=>`GroveOnset.file(${i},'${k}',this.value)`;const kd=`GroveOnset.fkey(event,${i})`;
      return `<tr class="${f.type==='RT'&&!String(f.f||'').trim()?'os-todo':''}"><td>${inp('f'+i+':f',f.f,fn('f'),{label:'File number',key:kd})}</td><td>${inp('f'+i+':sc',f.sc,fn('sc'),{label:'Scene',key:kd})}</td><td><select ${dis()} onchange="${fn('type')}">${['','WS','AMB','RT'].map(t=>`<option ${f.type===t?'selected':''}>${t}</option>`).join('')}</select></td><td>${inp('f'+i+':desc',f.desc,fn('desc'),{label:'Description',key:kd})}</td><td>${inp('f'+i+':mic',f.mic,fn('mic'),{label:'Mic or track',key:kd})}</td><td>${inp('f'+i+':len',f.len,fn('len'),{label:'Length',key:kd})}</td><td>${tick(f.circ,`GroveOnset.file(${i},'circ')`,'Circle')}</td><td>${inp('f'+i+':note',f.note,fn('note'),{label:'Notes',key:kd})}</td><td class="os-x">${canEdit()?`<button aria-label="Remove file" onclick="GroveOnset.fileDel(${i})">×</button>`:''}</td></tr>`}).join('')}</tbody></table>
      <div class="os-row"><button class="os-b" ${dis()} onclick="GroveOnset.fileAdd()">+ File</button></div>`;
    h+=`<h2 class="os-h2">Wild Sound Wish List</h2><table class="os-t"><thead><tr><th style="width:70px">Got It</th><th>Sound</th><th style="width:90px">For Sc #</th><th>Notes</th><th style="width:26px"></th></tr></thead><tbody>${(s.wish||[]).map((w,i)=>{const fn=k=>`GroveOnset.wish(${i},'${k}',this.value)`;
      return `<tr><td>${tick(w.got,`GroveOnset.wish(${i},'got')`,'Got it')}</td><td>${inp('w'+i+':s',w.s,fn('s'),{label:'Sound'})}</td><td>${inp('w'+i+':sc',w.sc,fn('sc'),{label:'For scene'})}</td><td>${inp('w'+i+':n',w.n,fn('n'),{label:'Notes'})}</td><td class="os-x">${canEdit()?`<button aria-label="Remove" onclick="GroveOnset.wishDel(${i})">×</button>`:''}</td></tr>`}).join('')}</tbody></table>
      <div class="os-row"><button class="os-b" ${dis()} onclick="GroveOnset.wishAdd()">+ Sound</button></div>
      <div class="os-hf" style="margin-top:14px"><label class="os-f"><span>Copied to drive by</span>${inp('s:by',s.by,"GroveOnset.sndH('$by',this.value)",{w:'180px',label:'Copied to drive by'})}</label><label class="os-f"><span>Time</span>${inp('s:t',s.t!=null&&s.t!==''?clk(s.t):'',"GroveOnset.sndH('$t',this.value)",{w:'90px',label:'Time'})}</label>
        <div class="os-f"><span>On drives</span><span class="os-dk">${drives().map(D=>`<span>${tick(sdk(d,s)[D.k],`GroveOnset.sndDk(${a(D.k)})`,`Sound card on ${D.n}`)} ${e(D.n)}</span>`).join('')}</span></div></div>`;
    return h}

  // ---------- Equipment Checklist + Loss & Damage
  function eqHTML(){const d=day;const o=rec(d);const I=eqItems(d,o);
    let h=top('Equipment Checklist','eq',printBtns('eq'));
    h+=`<table class="os-t"><thead><tr><th>Item</th><th style="width:56px">Qty</th><th style="width:80px">Load-Out</th><th style="width:80px">Wrap</th><th style="width:90px">Unit</th><th>Notes</th><th style="width:26px"></th></tr></thead>`;
    for(const g of EQG){const L=I.filter(i=>i.g===g);const nk=L.filter(i=>(o.eq.t[i.k]||{}).w).length;
      h+=`<tbody data-eq="${g}"><tr class="os-bh"><td colspan="7"><b>${EQN[g]}</b>${L.length?` · ${nk} of ${L.length} checked`:''}<button class="os-add" ${dis()} onclick="GroveOnset.eqAdd('${g}')">+ Item</button></td></tr>${L.map(i=>{const t=o.eq.t[i.k]||{};const f=k=>`GroveOnset.eq(${a(i.k)},'${k}'`;
        return `<tr><td>${i.x?inp('eq:'+i.k+':n',i.name,`GroveOnset.eqX(${a(i.k)},'name',this.value)`,{label:'Item'}):`<b>${e(i.name)}</b>${i.from?` · ${e(i.from)}`:''}`}</td><td>${i.x?inp('eq:'+i.k+':q',i.q,`GroveOnset.eqX(${a(i.k)},'q',this.value)`,{label:'Quantity',w:'44px'}):i.q}</td><td>${tick(t.o,f('o')+')','Loaded out')}</td><td>${tick(t.w,f('w')+')','Back at wrap')}</td><td>${inp('eq:'+i.k+':u',t.u,f('u')+',this.value)',{label:'Unit'})}</td><td>${inp('eq:'+i.k+':nt',t.n,f('n')+',this.value)',{label:'Notes'})}</td><td class="os-x">${i.x&&canEdit()?`<button aria-label="Remove" onclick="GroveOnset.eqDel(${a(i.k)})">×</button>`:''}</td></tr>`}).join('')||`<tr><td colspan="7" class="os-none">Nothing in this group.</td></tr>`}</tbody>`}
    h+=`</table>`;
    const by=o.eq.by||{};h+=`<div class="os-hf" style="margin-top:12px"><b class="os-k">Checked by (initials + time)</b>${['Load-out','Wrap','Return'].map(k=>`<label class="os-f"><span>${k}</span>${inp('eqby:'+k,by[k],`GroveOnset.eqBy('${k}',this.value)`,{w:'120px',label:'Checked by at '+k})}</label>`).join('')}</div>`;
    h+=`<h2 class="os-h2">Loss &amp; Damage</h2><table class="os-t"><thead><tr><th>Item</th><th style="width:120px">Lost / Damaged</th><th>What Happened</th><th style="width:150px">Found By</th><th style="width:90px">Time</th><th style="width:26px"></th></tr></thead><tbody>${o.eq.loss.map((x,i)=>{const f=k=>`GroveOnset.loss(${i},'${k}',this.value)`;
      return `<tr><td>${inp('ls'+i+':i',x.item,f('item'),{label:'Item'})}</td><td><select ${dis()} onchange="${f('kind')}">${['Lost','Damaged'].map(k=>`<option ${x.kind===k?'selected':''}>${k}</option>`).join('')}</select></td><td>${inp('ls'+i+':w',x.what,f('what'),{label:'What happened'})}</td><td>${inp('ls'+i+':b',x.by,f('by'),{label:'Found by'})}</td><td>${inp('ls'+i+':t',x.t!=null&&x.t!==''?clk(x.t):'',f('t'),{label:'Time'})}</td><td class="os-x">${canEdit()?`<button aria-label="Remove" onclick="GroveOnset.lossDel(${i})">×</button>`:''}</td></tr>`}).join('')||`<tr><td colspan="6" class="os-none">Nothing lost or damaged.</td></tr>`}</tbody></table>
      <div class="os-row"><button class="os-b" ${dis()} onclick="GroveOnset.lossAdd()">+ Loss or damage</button></div>`;
    return h}

  // ---------- Purchases & Receipts
  const CATS=['Catering & Craft Services','Transportation','Props','Wardrobe','Set Dressing','Hair & Makeup','Expendables','Equipment Rental','Locations','Office & Admin','Other'];
  
  // One record, two views: every card's purchase made on a shoot day is that day's DPR payment (sens dprpay~D, meta in
  // bbx.dpr) and shows here and in Budget & Books → Expenses. Prep and wrap purchases go straight to the Expenses ledger.
  const X=()=>window.GroveBBX;
  function pcHTML(){const d=day;let h=top('Purchases & Receipts','pc',pcCan()?pbtn('pc','Print envelope sheets','blank'):'');
    if(!pcCan())return h+empty('Purchases are for people who can see budget &amp; money on this production.');
    if(!X()||!window.GroveBB)return h+empty('Opening…');
    const hh=H();if(hh&&!hh._sensOn.money){hh.sensLoad('money').then(()=>render());return h+empty('Opening…')}
    X().migrate();
    const x=X().X();const E=X().entries(x);const ed=pcCan('e');const d2=ed?'':'disabled';const iso_=(DAYS[d]||{}).iso||'';
    // 1.8 (Shoot 74): purchases are edited only in Budget & Books › Expenses › Ledger; this page shows the day's, each a way to its line
    const petty=x.cards.filter(c=>c.kind==='PETTY');const G=window.GroveGo;
    const go=(t,r,f)=>G?G.fact(e(t),{t:'budget',p:null,f:`#pp [data-k="x.${String(r.id).replace(/^dpr:/,'')}.${f}"]`,o:{run:['GroveBBX.at',r.id]},title:'Expenses · Ledger'}):e(t);
    if(petty.length)h+=`<h2 class="os-h2">Petty Cash</h2><table class="os-t"><thead><tr><th>Card</th><th style="width:90px">Envelope #</th><th style="width:120px">Float</th><th style="width:120px">Spent</th><th style="width:120px">Cash Left</th></tr></thead><tbody>${petty.map(c=>{const P=X().pettyState(x,c,E);const fl=c.float!=null&&c.float!=='';
      const nm=`<b>${e(c.name||'Petty cash')}</b>${c.holder?` · ${e(c.holder)}`:''}`;
      return `<tr><td>${G?G.fact(nm,{t:'budget',p:null,f:`[data-k="cd.${c.id}.name"]`,o:{run:['GroveBBX.cardsAt']},title:'Expenses · Cards'}):nm}</td><td>${e(c.num||'')}</td><td>${fl?money(+c.float):'No float'}</td><td>${money(P.spent)}</td><td class="${P.left<0?'os-neg':''}">${fl||P.topped?`<b>${money(P.left)}</b>`:''}</td></tr>`}).join('')}</tbody></table>`;
    const R=E.filter(r=>pcAll?!!r.dpr:(r.dpr?+r.dpr===+d:(iso_&&r.dt===iso_)));
    const md=v=>{if(!v)return '';const t=new Date(v+'T12:00:00');return isNaN(t)?v:t.toLocaleDateString('en-US',{month:'short',day:'numeric'})};
    h+=`<div class="os-hrow"><h2 class="os-h2">Purchases</h2><div class="os-seg"><button class="${pcAll?'':'on'}" onclick="GroveOnset.pcAll(false)">Day ${d}</button><button class="${pcAll?'on':''}" onclick="GroveOnset.pcAll(true)">All shoot days</button></div></div>
      <table class="os-t"><thead><tr>${pcAll?'<th style="width:56px">Day</th>':''}<th style="width:130px">Card</th><th style="width:120px">For</th><th>Vendor · What</th><th style="width:170px">Account</th><th style="width:90px">Amount</th><th style="width:150px">Receipt</th><th style="width:150px">Return By</th></tr></thead><tbody>${R.map(r=>{const c=X().cardOf(x,r.card);
      const vw=[r.ven,r.desc].filter(v=>String(v||'').trim()).join(' · ')||'Purchase';const amt=r.amt===''||r.amt==null?'':(r.ret?'-':'')+money(Math.abs(r.amt));
      return `<tr>${pcAll?`<td>Day ${e(r.dpr)}</td>`:''}<td>${c?e(c.name||'Card'):''}</td><td>${e(X().forName?X().forName(r.for||''):(r.for||''))}</td>
        <td>${go(vw,r,'ven')}</td><td>${r.acct?e(X().acctName(r.acct)||r.acct):''}</td>
        <td>${amt?go(amt,r,'amt'):''}${r.ret?X().tag('RETURN'):''}</td>
        <td>${r.ret?'':r.rc?'Receipt in':'Receipt missing'}</td>
        <td>${r.retBy?e(md(r.retBy))+(r.retDone?' · Returned':''):''}</td></tr>`}).join('')||`<tr><td colspan="${pcAll?8:7}" class="os-none">No purchases ${pcAll?'on shoot days yet':'on Day '+d}.</td></tr>`}</tbody></table>
      ${ed&&iso_?`<div class="os-row"><button class="os-b" onclick='GroveGo.to("budget",null,"",{run:["GroveBBX.addOn",${a(iso_)}]})'>+ Purchase</button><button class="os-b" onclick='GroveGo.to("budget",null,"",{run:["GroveBBX.addOn",${a(iso_)},true]})'>+ Return</button></div>`:''}`;
    setTimeout(()=>{if(window.GroveImg)GroveImg.fill(document.getElementById('main'))},0);
    return h}

  // ---------- Location Condition
  /* rec 96: on an NYU production this walkthrough is the one place a location's condition is recorded, and the Production Book's Location
     Condition Report reads it. What NYU asks beside the rooms is kept per location (osc~loc~<name> {n, a:{…}}); a room ticked Damage gives
     its name, notes and photo to the report. Answers given in Fill before this count until they're changed here. */
  const oid=n=>'osc~loc~'+encodeURIComponent(n).replace(/\./g,'%2E');
  const crOn=n=>{try{return GroveShell.isNYU()&&!!window.GrovePB&&[GrovePB.PERM[0],GrovePB.PERM[1]].includes(GrovePB.permOf(n))}catch(x){return false}};
  const CRQ=['wt','pw','pl','pe','pp','dc','dw','dl','dd','dq'];
  const crWas=n=>{const h=H();const r=h&&h.get('nyf~cr:'+n);const o=(r&&r.d&&r.d.a)||{};const out={};for(const k of CRQ)if(o[k]!=null&&o[k]!==''&&!(Array.isArray(o[k])&&!o[k].some(Boolean)))out[k]=clone(o[k]);return out};
  const crOwn=n=>{const h=H();const r=h&&h.get(oid(n));return clone((r&&r.d&&r.d.a)||{})};
  const crRaw=n=>Object.assign(crWas(n),crOwn(n));
  function cond(n){const h=H();const A=crRaw(n);const R=[];if(h)for(const r of h.all('os').sort((x,y)=>(+x.id.split('~')[1])-(+y.id.split('~')[1]))){const x=((r.d||{}).loc||{})[n];for(const q of (x&&x.rooms)||[])R.push(q)}
    const side=(dm,nt,ph,wh,ds,pics)=>{const L=R.filter(q=>q[dm]);return {[wh]:A[wh]||[...new Set(L.map(q=>String(q.r||'').trim()).filter(Boolean))].join(', '),[ds]:A[ds]||L.filter(q=>String(q[nt]||'').trim()).map(q=>[String(q.r||'').trim(),String(q[nt]).trim()].filter(Boolean).join(': ')).join('\n'),[pics]:[...new Set((A[pics]||[]).concat(L.map(q=>q[ph]?'img~'+q[ph]:'').filter(Boolean)))]}};
    return Object.assign({wt:A.wt||'',pw:A.pw||[false,false],dc:A.dc||'',dw:A.dw||[false,false]},side('bd','b','bp','pl','pe','pp'),side('ad','a','ap','dl','dd','dq'))}
  function condSet(n,k,v){if(!canEdit()){toast('You can view On-Set Paperwork, not change it');return}const o=crOwn(n);if(v==null||v===''||(Array.isArray(v)&&!v.some(Boolean))){if(k in crWas(n))o[k]=Array.isArray(v)?[]:'';else delete o[k]}else o[k]=v;H().put(oid(n),{t:'osc',ar:'base',w:['onset'],d:{n,a:o}});render()}
  function crHTML(n){if(!crOn(n))return '';const C=cond(n),A=crRaw(n),h=H();const q=a(n);
    const sel=(k,l,L)=>`<label class="os-fl"><span>${l}</span><select data-k="cr:${k}" aria-label="${l}" ${dis()} onchange="GroveOnset.cr(${q},'${k}',this.value)"><option value=""></option>${L.map(([v,t])=>`<option value="${v}" ${C[k]===v?'selected':''}>${t}</option>`).join('')}</select></label>`;
    const tk=(k,l,L)=>`<div class="os-fl"><span>${l}</span><div class="os-row" style="margin:4px 0 0;gap:14px">${L.map((t,i)=>`<label style="display:inline-flex;gap:6px;align-items:center">${tick(C[k][i],`GroveOnset.crTk(${q},'${k}',${i})`,t)} ${t}</label>`).join('')}</div></div>`;
    const tx=(k,l,area)=>`<label class="os-fl ${area?'w':''}"><span>${l}</span>${area?`<textarea data-k="cr:${k}" aria-label="${l}" ${dis()} onchange="GroveOnset.cr(${q},'${k}',this.value)">${e(C[k])}</textarea>`:inp('cr:'+k,C[k],`GroveOnset.cr(${q},'${k}',this.value)`,{label:l})}</label>`;
    const pics=(k,l)=>`<div class="os-fl w"><span>${l}</span><div class="os-row" style="margin:4px 0 0">${C[k].map(id=>{const r=h&&h.get(id);const own=(A[k]||[]).includes(id);return r&&r.d&&r.d.u?`<span style="display:inline-flex;align-items:center;gap:2px"><img src="${e(window.GroveImg?GroveImg.urlOf(r):r.d.u)}" alt="Photo" style="height:54px">${own&&canEdit()?`<button class="os-mini" aria-label="Remove photo" onclick="GroveOnset.crPhRm(${q},'${k}',${a(id)})">✕</button>`:''}</span>`:''}).join('')}${canEdit()?`<button class="os-mini" onclick="GroveOnset.crPh(${q},'${k}')">Photo</button>`:''}</div></div>`;
    return `<h2 class="os-h2">NYU Condition Report</h2><div class="os-form">${sel('wt','Excessive Wear and Tear',[['YES','Yes'],['NO','No']])}</div>
      <h2 class="os-h2">Pre-Existing Damage</h2><div class="os-form">${tk('pw','When It Was Identified',['During the Location Scout','On Arrival'])}${tx('pl','Where in the Location')}${tx('pe','Description of the Damage',1)}${pics('pp','Photos of the Damage (at Least 2)')}</div>
      <h2 class="os-h2">Damage During Production</h2><div class="os-form">${sel('dc','Caused by the Production',[['YES','Yes'],['NO','No'],['NOT SURE','Not Sure']])}${tk('dw','When It Was Identified',['During Production','At Wrap'])}${tx('dl','Where in the Location')}${tx('dd','Description of the Damage',1)}${pics('dq','Photos of the Damage (at Least 2)')}</div>`}
  function locHTML(){const d=day;const o=rec(d);const L=locsOf(d);let h=top('Location Condition','loc',printBtns('loc'));
    if(!L.length)return h+empty('No location on this day yet.');
    if(!L.includes(locSel))locSel=L[0];const x=o.loc[locSel]||{rooms:[]};const n=locSel;const lo=LOCS[n]||{};
    h+=L.length>1?`<div class="os-tabs">${L.map(k=>`<button class="${k===locSel?'on':''}" onclick="GroveOnset.locSel(${a(k)})">${e(k)}</button>`).join('')}</div>`:'';
    h+=`<p class="os-lead"><b>${e(n)}</b>${lo.address?' · '+e(lo.address):''}</p>`;
    const ph=(r,k)=>`${r[k]&&GI()&&GI().has(r[k])?`<button class="os-thumb" onclick="GroveOnset.photoView(${a(r[k])})"><img data-osimg="${e(r[k])}" alt="Photo"></button>`:''}${canEdit()?`<button class="os-mini" onclick="GroveOnset.locPhoto(${a(n)},${a(r.id)},'${k}')">${r[k]?'Replace':'Photo'}</button>`:''}`;
    const cr=crOn(n),dm=(r,k,l)=>cr?`<label style="display:inline-flex;gap:6px;align-items:center;margin-top:5px;font-weight:700">${tick(r[k],`GroveOnset.roomDm(${a(n)},${a(r.id)},'${k}')`,l)} Damage</label>`:'';
    h+=`<table class="os-t"><thead><tr><th style="width:16%">Room / Area</th><th>Before · Notes</th><th style="width:120px">Before Photo</th><th>After · Notes</th><th style="width:120px">After Photo</th><th style="width:26px"></th></tr></thead><tbody>${(x.rooms||[]).map(r=>{const f=k=>`GroveOnset.room(${a(n)},${a(r.id)},'${k}',this.value)`;
      return `<tr><td>${inp('rm'+r.id+':r',r.r,f('r'),{label:'Room'})}</td><td>${inp('rm'+r.id+':b',r.b,f('b'),{label:'Before notes'})}${dm(r,'bd','Before damage')}</td><td>${ph(r,'bp')}</td><td>${inp('rm'+r.id+':a',r.a,f('a'),{label:'After notes'})}${dm(r,'ad','After damage')}</td><td>${ph(r,'ap')}</td><td class="os-x">${canEdit()?`<button aria-label="Remove room" onclick="GroveOnset.roomDel(${a(n)},${a(r.id)})">×</button>`:''}</td></tr>`}).join('')||`<tr><td colspan="6" class="os-none">No rooms yet.</td></tr>`}</tbody></table>
      <div class="os-row"><button class="os-b" ${dis()} onclick="GroveOnset.roomAdd(${a(n)})">+ Room</button></div>`;
    const f=k=>`GroveOnset.locF(${a(n)},'${k}',this.value)`;
    h+=`<div class="os-hf" style="margin-top:12px"><b class="os-k">Location contact sign-off</b><label class="os-f"><span>Name</span>${inp('lc:who',x.who!=null?x.who:'',f('who'),{w:'180px',ph:lo.contact||'',label:'Location contact'})}</label><label class="os-f"><span>Before · time</span>${inp('lc:bt',x.bt!=null?clk(x.bt):'',f('bt'),{w:'90px',label:'Before sign-off time'})}</label><label class="os-f"><span>After · time</span>${inp('lc:at',x.at!=null?clk(x.at):'',f('at'),{w:'90px',label:'After sign-off time'})}</label></div>`;
    return h+crHTML(n)}

  // ---------- Incident Reports
  const INCF=[['t','Time','time'],['where','Where it happened'],['who','Who was involved'],['what','What happened','area'],['inj','Injuries','area'],['aid','First aid given · by whom'],['ems','911 / emergency services called?'],['wit','Witnesses'],['rep','Reported to (school, insurance, location) · when'],['fu','Follow-up','area'],['by','Report filled by']];
  function incHTML(){const d=day;const o=rec(d);let h=top('Incident Reports','inc',pbtn('inc','Print blank form','blank'));
    if(!o.inc.length)return h+`<p class="os-lead">No incidents.</p><button class="os-b o" ${dis()} onclick="GroveOnset.newInc()">Report an incident</button>`;
    if(!o.inc.some(x=>x.id===incSel))incSel=o.inc[o.inc.length-1].id;const x=o.inc.find(y=>y.id===incSel);
    h+=`<div class="os-tabs">${o.inc.map((y,i)=>`<button class="${y.id===incSel?'on':''}" onclick="GroveOnset.incSel(${a(y.id)})">Incident ${i+1}${y.t!=null?' · '+e(clk(y.t)):''}</button>`).join('')}<button ${dis()} onclick="GroveOnset.newInc()">+ Incident</button></div>`;
    h+=`<div class="os-form">${INCF.map(([k,l,ty])=>{const fn=`GroveOnset.inc(${a(x.id)},'${k}',this.value)`;return `<label class="os-fl ${ty==='area'?'w':''}"><span>${l}</span>${ty==='area'?`<textarea data-k="inc:${k}" ${dis()} onchange="${fn}">${e(x[k])}</textarea>`:inp('inc:'+k,ty==='time'?(x[k]!=null?clk(x[k]):''):x[k],fn,{label:l})}</label>`}).join('')}</div>
      <div class="os-row"><button class="os-b" onclick="GroveOnset.print('inc','filled')">Print this report</button>${canEdit()?`<button class="os-b" onclick="GroveOnset.incDel(${a(x.id)})">Remove this report</button>`:''}</div>`;
    return h}

  // ---------- Contacts & Emergency
  // a phone number typed in the same box as a name or an address: {t the rest, p the number}
  const phOf=v=>{const s=String(v||'').trim();const m=s.match(/(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}(?:\s*(?:x|ext\.?)\s*\d+)?/i);return m?{t:s.replace(m[0],'').replace(/\s*·\s*(?=·|$)|^\s*·\s*/g,'').replace(/[\s,·]+$/,'').trim(),p:m[0].trim()}:{t:s,p:''}};
  function ctData(d){const h=H();const cc=!!h&&h.sensCan('contact','v');const con=id=>(cc&&h.sens(id))||{};const m=M(d);const out={cc,er:[],crew:[],cast:[],locs:[]};
    const L=locsOf(d);for(const n of L){const l=LOCS[n]||{};const h1=phOf(l.hosp);let [nm,...ad]=h1.t.split(/\s*·\s*/);if(!ad.length){const c=nm.indexOf(',');if(c>0){ad=[nm.slice(c+1).trim()];nm=nm.slice(0,c)}}out.er.push({area:n,er:nm||'',addr:ad.join(' · '),ph:h1.p});
      const w=window.GroveOwner?GroveOwner.of(l):{};out.locs.push({n,addr:l.address||'',contact:[w.n,w.p].filter(Boolean).join(' · ')||l.contact||'',bath:[l.bath,l.holding].filter(Boolean).join(' / ')})}
    if(m){for(const x of m.crew.filter(y=>!y.off))out.crew.push({pos:x.title,name:x.name,cell:con(x.id).cell||'',call:x.call});
      for(const x of m.cast){const c=con(x.id);out.cast.push({ch:x.ch,name:x.name,cell:x.minor&&c.gCell?'':c.cell||'',em:x.minor?[c.gName,c.gCell].filter(Boolean).join(' · ')+(c.gName||c.gCell?' (guardian)':''):[c.emName,c.emRel?'('+c.emRel+')':'',c.emCell].filter(Boolean).join(' ')})}
      for(const x of m.dps){const c=con(x.id);out.cast.push({ch:x.role,name:x.name,cell:c.cell||'',em:[c.emName,c.emCell].filter(Boolean).join(' ')})}}
    return out}
  const erGo=(n,t)=>window.GroveGo?GroveGo.fact(e(t||'Not set'),{t:'loc',p:'Shooting Locations',f:'#gpl-hosp',o:{run:['GrovePeople.pickLoc',n]},title:'Nearest hospital · Locations'}):e(t);
  function ctHTML(){const d=day;const c=cfg();const X=ctData(d);let h=top('Contacts & Emergency','ct',pbtn('ct','Print filled in','filled')+pbtn('ct','Print blank','blank'));
    h+=`<div class="os-alert">EMERGENCY: CALL 911 FIRST, THEN THE PRODUCER.</div>`;
    if(!X.cc)h+=`<div class="os-note">Phone numbers are for production staff. You see names and roles only.</div>`;
    h+=`<h2 class="os-h2">Nearest Emergency Rooms</h2>${X.er.length?`<table class="os-t"><thead><tr><th>Location Area</th><th>Nearest ER</th><th>Address</th><th style="width:150px">Phone</th></tr></thead><tbody>${X.er.map(r=>`<tr><td><b>${e(r.area)}</b></td><td>${erGo(r.area,r.er)}</td><td>${erGo(r.area,r.addr)}</td><td>${e(r.ph)}</td></tr>`).join('')}</tbody></table>`:empty('No location on this day yet.')}`;
    const er=c.er||{};const f=k=>`GroveOnset.er('${k}',this.value)`;
    h+=`<table class="os-t" style="margin-top:12px"><thead><tr><th style="width:40%">Role</th><th>Name · Phone</th></tr></thead><tbody><tr><td>Shop Steward (elected at Day 1 call)</td><td>${inp('er:s',er.steward,f('steward'),{label:'Shop steward'})}</td></tr><tr><td>First aid kit is with</td><td>${inp('er:k',er.kit,f('kit'),{label:'First aid kit is with'})}</td></tr><tr><td>School / studio emergency contact</td><td>${inp('er:sc',er.school,f('school'),{label:'School or studio emergency contact'})}</td></tr></tbody></table>`;
    h+=`<h2 class="os-h2">Crew · Day ${d}</h2>${X.crew.length?`<table class="os-t"><thead><tr><th>Position</th><th>Name</th><th>Cell</th><th style="width:100px">Call</th></tr></thead><tbody>${X.crew.map(r=>`<tr><td>${e(r.pos)}</td><td><b>${e(r.name)}</b></td><td>${e(r.cell)}</td><td>${e(clk(r.call))}</td></tr>`).join('')}</tbody></table>`:empty('No crew yet. Add crew in People.')}`;
    h+=`<h2 class="os-h2">Cast · Day ${d}</h2>${X.cast.length?`<table class="os-t"><thead><tr><th>Character</th><th>Name</th><th>Cell</th><th>Guardian / Emergency Contact</th></tr></thead><tbody>${X.cast.map(r=>`<tr><td><b>${e(r.ch)}</b></td><td>${e(r.name)}</td><td>${e(r.cell)}</td><td>${e(r.em)}</td></tr>`).join('')}</tbody></table>`:empty('No cast working this day.')}`;
    h+=`<h2 class="os-h2">Locations</h2>${X.locs.length?`<table class="os-t"><thead><tr><th>Location</th><th>Address</th><th>Contact</th><th>Bathroom / Holding</th></tr></thead><tbody>${X.locs.map(r=>`<tr><td><b>${e(r.n)}</b></td><td>${e(r.addr)}</td><td>${e(r.contact)}</td><td>${e(r.bath)}</td></tr>`).join('')}</tbody></table>`:empty('No location on this day yet.')}`;
    return h}

  // ---------- Skins
  function skinsHTML(){const d=day;const o=rec(d);const G=skinGroups(d);let h=top('Skins','skins',printBtns('skins'));
    if(!G.length)return h+empty('No background or stand-ins on this day.');
    for(const g of G){const s=o.skins[g.k]||{};const rows=skinRows(d,g,o);
      const f=(i,k)=>`GroveOnset.skin(${a(g.k)},${i},'${k}',this.value)`;
      h+=`<div class="os-card"><div class="os-hrow"><h3>${e(GroveHouse.tc(bare(g.role)))} · ${Math.max(g.n,rows.length)}</h3><span class="os-fine">${[g.scs?'Sc '+e(g.scs):'',g.call!=null?'call '+e(clk(g.call)):''].filter(Boolean).join(' · ')}</span><label class="os-mb">${tick(s.meal,`GroveOnset.skinMeal(${a(g.k)})`,'Meal break')} Meal break ${s.meal&&s.mealT!=null?e(clk(s.mealT)):''}</label></div>
        <table class="os-t"><thead><tr><th style="width:34px">#</th><th>Name</th><th style="width:100px">Call</th><th style="width:150px">Checked In</th><th style="width:100px">Wardrobe OK</th><th style="width:100px">Out</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${r.p?(window.GroveGo&&GroveCast.bgDest?GroveGo.fact(e(r.n||'Not Named'),GroveCast.bgDest(r.p.id)):e(r.n)):inp(g.k+i+':n',r.n,f(i,'n'),{label:'Name'})}${r.p&&r.p.minor?'<small>Under 18</small>':''}</td><td>${inp(g.k+i+':c',r.call!=null?clk(r.call):'',f(i,'call'),{ph:clk(g.call),label:'Call'})}</td>
          <td>${tick(r.in,`GroveOnset.skinIn(${a(g.k)},${i})`,'Checked in')} ${r.in&&r.inT!=null?e(clk(r.inT)):''}</td><td>${tick(r.ward,`GroveOnset.skin(${a(g.k)},${i},'ward')`,'Wardrobe OK')}</td><td>${inp(g.k+i+':o',r.out!=null?clk(r.out):'',f(i,'out'),{label:'Out time'})}</td></tr>`).join('')}</tbody></table>
        <div class="os-row"><button class="os-b" ${dis()} onclick="GroveOnset.skinAdd(${a(g.k)})">+ Row</button></div></div>`}
    return h}

  // ---------- Script Supervisor's Log
  // To Confirm (her yes, Dec 21): what the day changed, listed at the top of the Log until someone has seen it: shots not shot, merged, added,
  // scenes shot that weren't scheduled, scenes put on the day after its Log was started, and takes the two logs disagree on
  let tcOpen=true;
  function toConfirm(d,o){o=o||rec(d);const out=[];const cf=o.cf||{};const add=(k,t,go)=>{if(!cf[k])out.push({k,t,go})};
    try{const L=tracked(d)&&GroveLive.changes?GroveLive.changes(d):null;if(L)for(const x of L)add(x.k,x.t)}catch(x){console.error(x)}
    for(const x of o.un||[])add('un:'+x.sc+'|'+x.sh,`${shNt(x.sc,x.sh)} · Added in Continuity`);
    if(Array.isArray(o.sc0))for(const sc of scenesOf(d))if(!o.sc0.includes(sc))add('sc:'+sc,`Scene ${sc} · Put on the Day Later`);
    const n=GroveTakes.count(diffsOf(d));if(n)out.push({k:'dif',t:`${plural(n,'Difference')} in the Take Log`,go:1});return out}
  const shNt=(sc,sh)=>(typeof scBase==='function'?scBase(sc):sc)+String(sh||'');
  function confirmHTML(d,o){const L=toConfirm(d,o);if(!L.length)return '';
    return `<details class="os-tc" ${tcOpen?'open':''} ontoggle="GroveOnset.cfOpen(this.open)"><summary>To Confirm<b>${L.length}</b></summary>${L.map(x=>`<div class="os-tci" data-cf="${e(x.k)}"><span>${e(x.t)}</span>${x.go?`<button class="os-mini" onclick="GroveOnset.contTab('shots')">Open</button>`:`<button class="os-mini" ${dis()} onclick="GroveOnset.cfOk(${a(x.k)})">Confirm</button>`}</div>`).join('')}${L.filter(x=>!x.go).length>1&&canEdit()?`<div class="os-tci"><span></span><button class="os-mini" onclick="GroveOnset.cfOk('*')">Confirm All</button></div>`:''}</details>`}
  function logHTML(){contTab='daily';return contHTML()}
  function logBody(){const d=day;try{if(window.GroveDPR&&GroveDPR.carry)GroveDPR.carry(d)}catch(x){}const o=rec(d);const R=logRows(d);let h='';
    if(!R.length)return h+empty('No scenes on this day yet.');
    const tot=R.reduce((s,r)=>({pg:s.pg+(+r.pg||0),su:s.su+r.setups,tk:s.tk+r.takes,c:s.c+r.circ,rt:s.rt+(r.rt||0)}),{pg:0,su:0,tk:0,c:0,rt:0});
    h+=confirmHTML(d,o);
    h+=`<table class="os-t"><thead><tr><th style="width:60px">Sc</th><th>Set</th><th style="width:150px">Status</th><th style="width:200px">Why</th><th style="width:96px">Pages</th><th style="width:80px">Setups</th><th style="width:70px">Takes</th><th style="width:70px">Circled</th><th style="width:150px">Screen Time (min:sec)</th></tr></thead><tbody>${R.map(r=>{const s=S[r.sc]||{};const f=k=>`GroveOnset.lg(${a(r.sc)},'${k}',this.value)`;
      return `<tr data-sc="${e(r.sc)}"><td><b>${e(r.sc)}</b></td><td>${e(s.set||'')}</td><td><select ${dis()} style="min-width:112px" data-k="lg${e(r.sc)}:st" aria-label="Status, scene ${e(r.sc)}" class="${r.stT?'':'os-sug'}" onchange="${f('st')}">${LOGST.map(x=>`<option ${r.st===x?'selected':''}>${x}</option>`).join('')}</select></td>
        <td>${r.st==='Complete'&&!r.why?'':inp('lg'+r.sc+':why',r.why,f('why'),{ph:r.st==='Complete'?'':movedTo(d,r.sc),label:'Why, scene '+r.sc,w:'170px'})}</td>
        <td>${inp('lg'+r.sc+':pg',r.pg!=null?pages(r.pg):'',f('pg'),{cls:r.pgT?'':'os-sugi',ph:r.st==='Part'?'e.g. 4/8':'',label:'Pages'})}</td><td>${r.setups}${r.pl?' / '+r.pl:''}</td><td>${r.takes}</td><td>${r.circ}</td><td>${inp('lg'+r.sc+':rt',r.rt!=null?mmss(r.rt):'',f('rt'),{cls:r.rtT?'':'os-sugi',label:'Screen time'})}</td></tr>`}).join('')}
      <tr class="os-tot"><td colspan="4"><b>Total</b></td><td><b>${pages(tot.pg)}</b></td><td><b>${tot.su}</b></td><td><b>${tot.tk}</b></td><td><b>${tot.c}</b></td><td><b>${mmss(tot.rt)}</b></td></tr></tbody></table>
      <h2 class="os-h2">Notes For The Editor</h2><textarea class="os-ta" data-k="lognote" ${dis()} onchange="GroveOnset.set('logNote',this.value)">${e(o.logNote)}</textarea>`;
    return h}

  // ---------- Paperwork Setup
  const HDN=[['body','Camera'],['media','Media Type','Digital'],['mag','Mag #','Film'],['stock','Stock / Emulsion #','Film'],['asa','ASA / EI','Film'],['fps','Frame Rate'],['op','Operator']];
  function setupHTML(){const c=cfg();let h=`<div class="os-top"><div><h1>Paperwork Setup</h1><div class="os-sub">For every day of this production</div></div></div>`;
    h+=`<div class="os-card"><h3>Cameras</h3><p class="os-fine">Simple: card or roll, lens, stop, notes. Full adds filter, ISO / WB and shutter, or counter and footage.</p>
      <table class="os-t"><thead><tr><th style="width:70px">Unit</th><th style="width:150px">Format</th><th style="width:150px">Report</th>${HDN.map(([k,l])=>`<th>${l}</th>`).join('')}<th style="width:26px"></th></tr></thead><tbody>${c.cams.map((m,i)=>`<tr><td><b>${e(m.id)} cam</b></td>
        <td><div class="os-seg">${['Digital','Film'].map(f=>`<button class="${m.fmt===f?'on':''}" ${dis()} onclick="GroveOnset.camSet(${i},'fmt','${f}')">${f}</button>`).join('')}</div></td>
        <td><div class="os-seg">${[['simple','Simple'],['full','Full']].map(([k,l])=>`<button class="${m.lvl===k?'on':''}" ${dis()} onclick="GroveOnset.camSet(${i},'lvl','${k}')">${l}</button>`).join('')}</div></td>${HDN.map(([k,l,fm])=>`<td>${fm&&fm!==m.fmt?'':`<input ${dis()} data-k="sc${m.id}:${k}" value="${e((m.hd||{})[k]||'')}" onchange="GroveOnset.camHd(${i},'${k}',this.value)" aria-label="${l}, ${m.id} cam">`}</td>`).join('')}<td class="os-x">${c.cams.length>1&&canEdit()?`<button aria-label="Remove camera" onclick="GroveOnset.camDel(${i})">×</button>`:''}</td></tr>`).join('')}</tbody></table>
      <div class="os-row"><button class="os-b" ${dis()} onclick="GroveOnset.camAdd()">+ Camera</button></div></div>`;
    h+=`<div class="os-card"><h3>Printing</h3><div class="os-hf"><label class="os-f"><span>Blank take rows per planned shot</span><input type="number" min="1" max="20" ${dis()} value="${c.tk}" onchange="GroveOnset.cfg('tk',this.value)" aria-label="Blank take rows per planned shot"></label>
      <label class="os-f"><span>Extra pages for unplanned shots</span><input type="number" min="0" max="10" ${dis()} value="${c.xp}" onchange="GroveOnset.cfg('xp',this.value)" aria-label="Extra pages for unplanned shots"></label></div></div>`;
    h+=`<div class="os-card"><h3>Sound Defaults</h3><div class="os-hf"><label class="os-f"><span>Recorder</span><input ${dis()} value="${e(c.snd.rec)}" onchange="GroveOnset.cfg('snd.rec',this.value)" aria-label="Recorder"></label><label class="os-f"><span>Sample rate / Bit</span><input ${dis()} value="${e(c.snd.rate)}" onchange="GroveOnset.cfg('snd.rate',this.value)" aria-label="Sample rate and bit depth"></label></div></div>`;
    h+=`<div class="os-card"><h3>Who Fills Each Form</h3><table class="os-t"><tbody>${FORMS.map(([k,n])=>{const id=c.who[k]||'';const P_=people();const seen=new Set();
      return `<tr><td style="width:40%"><b>${e(n)}</b></td><td><select ${dis()} aria-label="Who fills ${e(n)}" onchange="GroveOnset.cfg('who.${k}',this.value)"><option value="">${e('Guess by role')}</option>${P_.filter(x=>!seen.has(x.p.id)&&seen.add(x.p.id)).map(x=>`<option value="${e(x.p.id)}" ${x.p.id===id?'selected':''}>${e(GP().nameOf(x.p)||'Unnamed')}${x.r.title?' · '+e(x.r.title):''}</option>`).join('')}</select></td></tr>`}).join('')}</tbody></table></div>`;
    return h}

  // ---------- printing: her template's look (header band, info grid, ruled tables). Nothing is shrunk.
  const pcss=`<style>
  .osp{font:10.5px Lato,sans-serif;color:#111;padding:0 1px;--th:#bd5103;--lt:#f6e6da;--md:#ecc9b0}
  .pgx.bw .osp{--th:#111!important;--lt:#ececec!important;--md:#d9d9d9!important}
  .osp *{box-sizing:border-box}
  .osp .ph{display:flex;align-items:stretch;border:1.5px solid var(--th);margin-bottom:9px}
  .osp .ph .t{background:var(--th);color:#fff;padding:9px 14px;flex:0 0 52%;display:flex;flex-direction:column;justify-content:center}
  .osp .ph h1{font:900 15px Lato,sans-serif;letter-spacing:.1em;margin:0;color:#fff}.osp .ph small{display:block;font:700 9.5px Lato,sans-serif;margin-top:3px}
  .osp .ph .p{flex:1;padding:7px 14px;text-align:right;display:flex;flex-direction:column;justify-content:center}.osp .ph .p b{font:600 19px "EB Garamond",serif;line-height:1.1}
  .osp table{width:100%;border-collapse:collapse;margin-bottom:9px;table-layout:fixed}.osp th,.osp td{border:1px solid #111;padding:3px 5px;vertical-align:middle;text-align:left;font-size:10.5px;white-space:normal;line-height:1.25;overflow-wrap:anywhere}
  .osp th{position:static;background:var(--th);color:#fff;font-weight:900;font-size:8.5px;text-transform:capitalize;padding:4px 5px}
  .osp .ig td{height:22px}.osp .ig td.k,.osp td.k{background:var(--lt);font-weight:900;font-size:8.5px;text-transform:capitalize}.osp .ig td.k{width:16%}
  .osp tr.bl td{height:24px}.osp tr.tt td{height:19px}.osp tr.dh td{background:var(--md);color:#111;font-weight:900;font-size:9.5px}.osp tr.gh td{background:var(--md);font-weight:900;font-size:9px;letter-spacing:.06em}
  .osp h3{font:900 10.5px Lato,sans-serif;margin:11px 0 4px;text-transform:capitalize;color:var(--th)}.osp p.i{font-size:9.5px;margin:0 0 5px;font-style:italic}
  .osp .bx{border:1px solid #111;min-height:70px;padding:5px;margin-bottom:9px;white-space:pre-wrap}.osp .circ{display:inline-block;border:1.5px solid #111;border-radius:50%;padding:0 4px}
  .osp .em{border:2px solid var(--th);color:var(--th);font:900 12px Lato,sans-serif;padding:7px;text-align:center;margin-bottom:9px;letter-spacing:.04em}
  .osp .ck{font-size:13px}.osp .c{text-align:center}.osp .sqkeep{break-inside:avoid}
  .pgx .pgcont.run{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.5px solid #111;padding:0 1px 4px;margin:0 0 9px;letter-spacing:.08em}
  .pgx .pgcont.run span{font-weight:700;letter-spacing:.02em;text-transform:none;font-size:9.5px}</style>`;
  // the sheet theme color (Call Sheets · Sheet Layout): bars and titles in the color, light blocks a tint of it
  const mix=(hex,p)=>{const m=/^#?([0-9a-f]{6})$/i.exec(String(hex||''));if(!m)return '#f6e6da';const n=parseInt(m[1],16);const c=[n>>16&255,n>>8&255,n&255].map(v=>Math.round(v+(255-v)*p));return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')};
  const theme=()=>{let t='';try{const L=window.GroveSheets&&GroveSheets.lay();t=L&&L.theme}catch(x){}return /^#[0-9a-f]{6}$/i.test(t||'')?t:'#bd5103'};
  let grp=0;
  // one form = one section: its own page numbers, a footer naming it, and a slim heading on every page after the first
  function P1(name,d,gen,same){const th=theme();const when=gen?'':[`Day ${d} of ${days().length}`,(DAYS[d]||{}).date||''].filter(Boolean).join(' · ');const ti=gen?'':title();
    const run=`<b>${e(String(name).toUpperCase())} · continued</b><span>${e([ti,when].filter(Boolean).join(' · '))}</span>`;const foot=e([ti,name,when].filter(Boolean).join('  ·  '));
    return `<section class="prpage portrait" data-grp="os${same?grp:++grp}" data-run="${e(run)}" data-foot="${e(foot)}"><div class="osp" style="--th:${th};--lt:${mix(th,0.86)};--md:${mix(th,0.68)}">`}
  const P2=`</div></section>`;
  const keep=h=>`<div class="sqkeep">${h}</div>`;
  function phead(name,d,gen){const H_=head();const sub=[H_.prog].filter(Boolean).join(' · ');
    return P1(name,d,gen)+`<div class="ph"><div class="t"><h1>${e(name.toUpperCase())}</h1>${sub||gen?`<small>${e(sub||'Program / Exercise · Format')}</small>`:''}</div><div class="p"><b>${gen?'':e(title())}</b><small>${e(H_.co)}</small></div></div>`}
  function igrid(cells){// cells: [[label,value],…] two per row
    let r='';for(let i=0;i<cells.length;i+=2){const p=cells[i],q=cells[i+1]||['',''];r+=`<tr><td class="k">${e(p[0])}</td><td>${p[1]||''}</td><td class="k">${e(q[0])}</td><td>${q[1]||''}</td></tr>`}return `<table class="ig"><tbody>${r}</tbody></table>`}
  const dayOf=(d,gen)=>gen?'Day ___ of ___':`Day ${d} of ${days().length}`;
  const dateOf=(d,gen)=>gen?'':e((DAYS[d]||{}).date||'');
  const blankRows=(n,cols,pre)=>{let h='';for(let i=0;i<n;i++)h+=`<tr class="bl">${(pre?pre(i):[]).concat(Array(cols-(pre?pre(i).length:0)).fill('')).map(x=>`<td>${x}</td>`).join('')}</tr>`;return h};
  const fillT=(th,body,cols,row)=>`<table class="fill" data-cols="${cols}"${row?` data-row="${e(row)}"`:''}><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table>`;
  const sig=rows=>keep(`<table><thead><tr><th>Role</th><th>Name</th><th>Signature</th><th>Time</th></tr></thead><tbody>${rows.map(([r,n])=>`<tr class="bl"><td><b>${e(r)}</b></td><td>${e(n||'')}</td><td></td><td></td></tr>`).join('')}</tbody></table>`);
  const whoName=(d,f,gen)=>gen?'':e(nameOfId(whoId(d,f)));

  function prCont(d,how){const gen=how==='generic';const c=cfg();const o=gen?blankDay():rec(d);const m=gen?null:M(d);
    let h=phead('Continuity Report',d,gen)+igrid([['Date',dateOf(d,gen)],['Shoot day',dayOf(d,gen)],['Location',gen?'':e(locsOf(d).join(', '))],['Unit',''],['Script Supervisor',whoName(d,'cont',gen)],['Director',gen?'':e(dirName(d))],['Camera roll #s',how==='filled'?e(feed(d).cards.map(x=>x.n).join(', ')):''],['Page','____ of ____']]);
    h+=`<h3>Shot Log</h3><p class="i">Circle the takes the director wants printed. Note screen direction (L→R / R→L) and eyelines on every setup.</p>`;
    const th=['Sc #','Shot','Take','Circle','Time','Lens / Framing','Action covered','Screen dir / Eyeline','Continuity notes'].map((x,i)=>`<th style="width:${[6,7,6,7,9,14,18,14,19][i]}%">${x}</th>`).join('');
    let body='';if(!gen)for(const b of blocks(d)){if(!b.plan&&how!=='filled')continue;body+=`<tr class="dh"><td colspan="9">Sc ${e(b.sc)} / ${e(b.sc+b.name)}${b.sh?' · '+e([typeTxt(b.sh),b.sh.lens,b.sh.act].filter(Boolean).join(' · ')):' · unplanned'}</td></tr>`;
      if(how==='filled'&&b.takes.length)body+=b.takes.map(t=>`<tr class="bl"><td>${e(b.sc)}</td><td>${e(b.sc+b.name)}</td><td class="c">${t.n}</td><td class="c">${t.c?'<span class="circ">✓</span>':''}</td><td>${e(clk(t.t))}</td><td>${e(t.fr)}</td><td>${e(t.act)}</td><td>${e(t.dir)}</td><td>${e(t.note)}</td></tr>`).join('');
      else if(b.plan)body+=blankRows(c.tk,9,i=>[e(b.sc),e(b.sc+b.name),String(i+1)])}
    body+=blankRows(1,9);h+=fillT(th,body,9);
    let extra='';for(let i=0;i<(+c.xp||0);i++)extra+=P1('Continuity Report',d,gen,true)+`<h3>Shot log · unplanned shots${gen?'':` · Day ${d}`}</h3>`+fillT(th,blankRows(1,9),9)+P2;
    // character continuity
    const ch=[];if(m)for(const r of m.scenes)for(const k of r.cast||[]){const cc=CAST[k];if(cc&&!ch.some(x=>x.sc==r.sc&&x.ch===cc.ch))ch.push({sc:String(r.sc),ch:cc.ch})}
    h+=`<div class="sqkeep"><h3>Character Continuity</h3><p class="i">Record state at the end of each scene and photograph before the company moves.</p><table><thead><tr><th style="width:14%">Character</th><th style="width:6%">Sc #</th><th>Wardrobe</th><th>Hair / Makeup</th><th style="width:9%">Wet / Dry</th><th>Props In Hand</th><th style="width:9%">Photo #</th></tr></thead><tbody>${ch.map(x=>{const v=how==='filled'?(o.chars[x.sc+'|'+x.ch]||{}):{};return `<tr class="bl"><td><b>${e(x.ch)}</b></td><td>${e(x.sc)}</td><td>${e(v.ward)}</td><td>${e(v.hair)}</td><td>${e(v.wet)}</td><td>${e(v.props)}</td><td>${e(v.photo)}</td></tr>`}).join('')}${blankRows(gen?9:3,7)}</tbody></table></div>`;
    h+=keep(`<h3>Notes</h3><p class="i">Set dressing, props on set, light / weather changes, notes for the editor</p><div class="bx">${how==='filled'?e(o.notes):''}</div>`)+sig([['Script Supervisor',whoName(d,'cont',gen)],['Director',gen?'':dirName(d)]]);
    return h+P2+extra}
  function dirName(d){const m=M(d==null?day:d);if(!m)return '';const x=m.crew.find(y=>(y.titles||[]).some(t=>/^director$/i.test(String(t).trim())));return x?x.name:''}

  function prCam(d,how,camId){const gen=how==='generic';const c=cfg();const cm=c.cams.find(x=>x.id===camId)||c.cams[0];const film=cm.fmt==='Film',full=cm.lvl==='full';const o=gen?blankDay():rec(d);const hh=gen?{}:camHd(o,cm);
    const dp=gen?'':(()=>{const m=M(d);const x=m&&m.crew.find(y=>(y.titles||[]).some(t=>/^dp$|director of photography|cinematographer/i.test(String(t).trim())));return x?x.name:''})();
    let h=phead(`Camera Report · ${cm.id} cam`,d,gen)+igrid([['Date',dateOf(d,gen)],['Shoot day',dayOf(d,gen)]].concat(film?[['Roll #',e(hh.roll)],['Mag #',e(hh.mag)],['Stock / Emulsion #',e(hh.stock)],['ASA / EI',e(hh.asa)]]:[['Format','Digital'],['Card #s',how==='filled'?e(usedCards(o,cm.id).join(', ')):'']])
      .concat([['Camera',e(hh.body)],['Frame rate',e(hh.fps)],['DP',e(dp)],['1st AC',whoName(d,'cam',gen)],['Operator',e(hh.op)],film?['','']:['Media type',e([hh.media,hh.codec].filter(Boolean).join(' · '))]]));
    const K=['Sc #','Shot','Take','Circle',film?'Roll':'Card','Lens (mm)','T-Stop'].concat(full?(film?['Filter','Counter start','Counter end','Footage']:['Filter','ISO / WB','FPS / Shutter']):[]).concat(['Notes']);const n=K.length;
    const W={'Sc #':6,'Shot':7,'Take':6,'Circle':7,'Roll':8,'Card':8,'Lens (mm)':10,'T-Stop':8};const th=K.map(x=>`<th${W[x]?` style="width:${W[x]}%"`:''}>${x}</th>`).join('');
    let body='';if(!gen)for(const b of blocks(d)){const tk=b.takes.filter(t=>(t.cams||[]).includes(cm.id));if(!b.plan&&(!tk.length||how!=='filled'))continue;
      body+=`<tr class="dh"><td colspan="${n}">Sc ${e(b.sc)} / ${e(b.sc+b.name)}${b.sh?' · '+e([typeTxt(b.sh),b.sh.lens].filter(Boolean).join(' · ')):''}</td></tr>`;
      if(how==='filled'&&tk.length)body+=tk.map(t=>{const v=(t.cm||{})[cm.id]||{};return `<tr class="bl"><td>${e(b.sc)}</td><td>${e(b.sc+b.name)}</td><td class="c">${t.n}</td><td class="c">${t.c?'<span class="circ">✓</span>':''}</td><td>${e(v.card)}</td><td>${e(v.lens||(b.sh&&b.sh.lens)||'')}</td><td>${e(v.stop)}</td>${full?(film?`<td>${e(v.filt)}</td><td>${e(v.c0)}</td><td>${e(v.c1)}</td><td>${e(v.ft)}</td>`:`<td>${e(v.filt)}</td><td>${e(v.iso)}</td><td>${e(v.shut)}</td>`):''}<td>${e(v.note)}</td></tr>`}).join('');
      else if(b.plan)body+=blankRows(c.tk,n,i=>[e(b.sc),e(b.sc+b.name),String(i+1),'','',e(b.sh&&b.sh.lens||'')])}
    body+=blankRows(1,n);h+=fillT(th,body,n);
    let extra='';for(let i=0;i<(+c.xp||0);i++)extra+=P1(`Camera Report · ${cm.id} cam`,d,gen,true)+`<h3>${e(cm.id)} cam · unplanned shots${gen?'':' · Day '+d}</h3>`+fillT(th,blankRows(1,n),n)+P2;
    if(film){const X=o.rolls[cm.id]||{};const used=gen?[]:usedCards(o,cm.id);
      h+=`<div class="sqkeep"><h3>Rolls &amp; Lab</h3><table><thead><tr><th>Roll</th><th>Mag</th><th>Stock / Emulsion</th><th>Good (circled) Ft</th><th>No Good Ft</th><th>Waste Ft</th><th>Short End Ft</th><th>Canned &amp; Labeled</th><th>Sent To Lab · When / By</th><th>Lab Received</th><th>Scans Back</th></tr></thead><tbody>${used.map(r=>{const x=how==='filled'?(X[r]||{}):{};return `<tr class="bl"><td><b>${e(r)}</b></td><td>${e(x.mag)}</td><td>${e(x.stock)}</td><td>${e(x.good)}</td><td>${e(x.ng)}</td><td>${e(x.waste)}</td><td>${e(x.short)}</td><td class="c ck">${x.can?'☑':'☐'}</td><td>${e(x.lab)}</td><td class="c ck">${x.rec?'☑':'☐'}</td><td class="c ck">${x.scan?'☑':'☐'}</td></tr>`}).join('')}${blankRows(gen||!used.length?3:1,11,()=>['','','','','','','','<span class="ck">☐</span>','','<span class="ck">☐</span>','<span class="ck">☐</span>'])}</tbody></table></div>
        <div class="sqkeep"><h3>Lab / Processing Notes</h3><div class="bx"></div></div>`}
    else{const X=o.cards[cm.id]||{};const used=gen?[]:usedCards(o,cm.id);const ck=v=>`<span class="ck">${v?'☑':'☐'}</span>`;
      h+=`<div class="sqkeep"><h3>Cards</h3><table><thead><tr><th>Card</th><th>GB</th>${drives().map(D=>`<th>${e(D.n)}</th>`).join('')}<th>Checked</th><th>By</th><th>Time</th><th>Cleared To Reuse</th></tr></thead><tbody>${used.map(r=>{const x=how==='filled'?(X[r]||{}):{};return `<tr class="bl"><td><b>${e(r)}</b></td><td>${e(x.gb)}</td>${drives().map(D=>`<td class="c">${ck(x[D.k])}</td>`).join('')}<td class="c">${ck(x.chk)}</td><td>${e(x.by)}</td><td>${e(clk(x.t))}</td><td class="c">${ck(x.clr)}</td></tr>`}).join('')}${blankRows(gen||!used.length?4:2,6+drives().length,()=>['',''].concat(drives().map(()=>ck()),[ck(),'','',ck()]))}</tbody></table></div>`}
    return h+P2+extra}

  function prSnd(d,how){const gen=how==='generic';const o=gen?blankDay():rec(d);const s=gen?{h:{},files:[],wish:[]}:sound(d,o);const hh=s.h||{};const c=cfg();const fl=how==='filled';
    let h=phead('Sound Report',d,gen)+igrid([['Date',dateOf(d,gen)],['Shoot day',dayOf(d,gen)],['Recorder',e(hh.rec||(gen?'':c.snd.rec))],['Card #',fl?e(hh.card):''],['Sample rate / Bit',e(hh.rate||(gen?'':c.snd.rate))],['Mixer',whoName(d,'snd',gen)],['Location',gen?'':e(locsOf(d).join(', '))],['Unit',fl?e(hh.unit):'']]);
    h+=`<p class="i">Log every file. Files copied to the director's drive at wrap.</p>`;
    const th=['File #','Sc #','Type','Description','Mic / Track','Length (min:sec)','Circle','Notes'].map((x,i)=>`<th${[' style="width:9%"',' style="width:7%"',' style="width:7%"','',' style="width:12%"',' style="width:8%"',' style="width:7%"',''][i]}>${x}</th>`).join('');
    const F=s.files.filter(f=>fl||f.type==='RT');
    let body=F.map(f=>`<tr class="bl"><td>${fl?e(f.f):''}</td><td>${fl?e(f.sc):''}</td><td>${e(f.type)}</td><td>${e(f.desc)}</td><td>${fl?e(f.mic):''}</td><td>${fl?e(f.len):''}</td><td class="c">${fl&&f.circ?'<span class="circ">✓</span>':''}</td><td>${fl?e(f.note):''}</td></tr>`).join('')+blankRows(1,8);
    h+=`<table class="fill" data-cols="8"><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table><p class="i">Type: WS = wild sound (a specific effect) · AMB = ambience · RT = room tone (30 sec minimum)</p>`;
    h+=`<div class="sqkeep"><h3>Wild Sound Wish List</h3><table><thead><tr><th style="width:9%">Got It</th><th>Sound</th><th style="width:12%">For Sc #</th><th>Notes</th></tr></thead><tbody>${(fl||!gen?s.wish:[]).map(w=>`<tr class="bl"><td class="c ck">${fl&&w.got?'☑':'☐'}</td><td>${e(w.s)}</td><td>${e(w.sc)}</td><td>${fl?e(w.n):''}</td></tr>`).join('')}${blankRows(gen?5:3,4,()=>['<span class="ck">☐</span>'])}</tbody></table></div>`;
    h+=`<table><tbody><tr class="bl"><td class="k" style="width:22%">COPIED TO DRIVE BY</td><td>${fl?e(s.by):''}</td><td class="k" style="width:10%">TIME</td><td style="width:18%">${fl&&s.t!=null&&s.t!==''?e(clk(s.t)):''}</td></tr></tbody></table>`;
    return h+P2}

  function prEq(d,how){const gen=how==='generic';const o=gen?blankDay():rec(d);const I=gen?[]:eqItems(d,o);const fl=how==='filled';const ck=v=>`<span class="ck">${v?'☑':'☐'}</span>`;
    let h=phead('Equipment Checklist',d,gen)+igrid([['Date',dateOf(d,gen)],['Shoot day',dayOf(d,gen)],['Checked by',whoName(d,'eq',gen)],['Location',gen?'':e(locsOf(d).join(', '))]]);
    h+=`<p class="i">Tick at load-out and at wrap. For split-unit days, mark which unit each item goes with.</p><table class="fill" data-cols="6" data-row="${e(`<td></td><td></td><td>${ck()}</td><td>${ck()}</td><td></td><td></td>`)}"><thead><tr><th>Item</th><th style="width:7%">Qty</th><th style="width:10%">Load-Out</th><th style="width:10%">Wrap</th><th style="width:10%">Unit</th><th style="width:28%">Notes</th></tr></thead><tbody>`;
    for(const g of gen?EQP:EQG){const L=I.filter(i=>i.g===g);
      h+=`<tr class="gh"><td colspan="6">${e(gen?g:EQN[g].toUpperCase())}</td></tr>${L.map(i=>{const t=fl?(o.eq.t[i.k]||{}):{};return `<tr class="bl"><td>${e(i.name)}${i.from?` · ${e(i.from)}`:''}</td><td class="c">${e(i.q)}</td><td class="c">${ck(t.o)}</td><td class="c">${ck(t.w)}</td><td>${e(t.u)}</td><td>${e(t.n)}</td></tr>`}).join('')}${blankRows(gen?2:!L.length?3:1,6,()=>['','',ck(),ck()])}`}
    h+=`<tr class="gh"><td colspan="6">ADDED ON THE DAY</td></tr>${blankRows(1,6,()=>['','',ck(),ck()])}`;
    const by=fl?(o.eq.by||{}):{};
    h+=`</tbody></table><div class="sqkeep"><table><thead><tr><th>Checked By (initials + time)</th><th>Load-Out</th><th>Wrap</th><th>Return</th></tr></thead><tbody><tr class="bl"><td></td><td>${e(by['Load-out'])}</td><td>${e(by.Wrap)}</td><td>${e(by.Return)}</td></tr></tbody></table>`;
    const LS=fl?o.eq.loss:[];h+=`<h3>Loss &amp; Damage</h3><table><thead><tr><th>Item</th><th style="width:13%">Lost / Damaged</th><th>What Happened</th><th style="width:16%">Found By</th><th style="width:9%">Time</th></tr></thead><tbody>${LS.map(x=>`<tr class="bl"><td>${e(x.item)}</td><td>${e(x.kind||'Lost')}</td><td>${e(x.what)}</td><td>${e(x.by)}</td><td>${e(clk(x.t))}</td></tr>`).join('')}${blankRows(3,5)}</tbody></table></div>`;
    return h+P2}

  function prPC(d,how){const gen=how==='generic';const XX=X();const x=XX&&!gen?XX.X():{cards:[]};const E=XX&&!gen?XX.entries(x):[];
    let env=gen?[{id:'',name:'',holder:'',float:null,num:''}]:x.cards.filter(c=>c.kind==='PETTY');if(!env.length)env=[{id:'',name:'',holder:'',float:null,num:''}];let h='';
    const acct=a=>{const n=XX&&a?XX.acctName(a):'';return n||''};
    for(const v of env){h+=phead('Petty Cash Envelope',d,gen)+igrid([['Held by',gen?'':e(v.holder||'')],['Float',gen?'':e(v.float!=null&&v.float!==''?money(v.float):'')],['Shoot day',dayOf(d,gen)],['Date',dateOf(d,gen)],['Envelope #',e(v.num||'')]]);
      const R=gen||how!=='filled'?[]:E.filter(r=>r.card===v.id&&+r.dpr===+d);
      h+=`<p class="i">One line per purchase; staple each receipt behind this sheet. Returns: money back, with the original receipt.</p><table class="fill" data-cols="6"><thead><tr><th style="width:5%">#</th><th>Vendor · What For</th><th style="width:14%">Amount</th><th style="width:20%">Account</th><th style="width:10%">Receipt</th><th style="width:9%">Return</th></tr></thead><tbody>${R.map((r,i)=>`<tr class="bl"><td>${i+1}</td><td>${e([r.ven,r.desc].filter(Boolean).join(' · '))}</td><td>${e(money(Math.abs(r.amt)))}</td><td>${e(acct(r.acct))}</td><td class="c">${r.rc?'In':'Missing'}</td><td class="c ck">${r.ret?'☑':'☐'}</td></tr>`).join('')}${blankRows(1,6)}</tbody></table>
        <div class="sqkeep"><table><tbody><tr class="bl"><td class="k">FLOAT</td><td></td><td class="k">SPENT</td><td></td><td class="k">CASH RETURNED</td><td></td></tr></tbody></table></div>`+sig([['Held by',gen?'':(v.holder||'')],['Producer','']])+P2}
    return h}

  function prLoc(d,how){const gen=how==='generic';const o=gen?blankDay():rec(d);const L=gen?['']:(locsOf(d).length?locsOf(d):['']);let h='';
    for(const n of L){const x=o.loc[n]||{rooms:[]};const lo=LOCS[n]||{};const fl=how==='filled';
      h+=phead('Location Condition Report',d,gen)+igrid([['Location',e(n)],['Address',e(lo.address||'')],['Date',dateOf(d,gen)],['Shoot day',dayOf(d,gen)],['Location contact',e((fl&&x.who)||lo.contact||'')],['Walkthrough by',whoName(d,'loc',gen)]]);
      h+=`<p class="i">Walk through before load-in and again after load-out. Photograph each room both times and note anything already damaged.</p><table class="fill" data-cols="5"><thead><tr><th style="width:18%">Room / Area</th><th>Before · Condition Notes</th><th style="width:9%">Photo #</th><th>After · Condition Notes</th><th style="width:9%">Photo #</th></tr></thead><tbody>${(x.rooms||[]).map(r=>`<tr class="bl"><td><b>${e(r.r)}</b></td><td>${fl?e(r.b):''}</td><td class="c">${fl&&r.bp?'✓':''}</td><td>${fl?e(r.a):''}</td><td class="c">${fl&&r.ap?'✓':''}</td></tr>`).join('')}${blankRows(1,5)}</tbody></table>`;
      h+=`<div class="sqkeep"><h3>Sign-Off</h3><table><thead><tr><th style="width:10%"></th><th>Location Contact · Name</th><th>Signature</th><th>Time</th><th>Production Rep · Signature</th></tr></thead><tbody><tr class="bl"><td><b>Before</b></td><td>${fl?e(x.who):''}</td><td></td><td>${fl&&x.bt!=null?e(clk(x.bt)):''}</td><td></td></tr><tr class="bl"><td><b>After</b></td><td>${fl?e(x.who):''}</td><td></td><td>${fl&&x.at!=null?e(clk(x.at)):''}</td><td></td></tr></tbody></table></div>`+P2}
    return h}

  function prInc(d,how){const gen=how!=='filled';const o=rec(d);const list=gen?[{}]:o.inc.filter(x=>x.id===incSel);let h='';
    for(const x of list){h+=phead('Incident Report',d,gen&&how==='generic')+igrid([['Production',how==='generic'?'':e(title())],['Shoot day',dayOf(d,how==='generic')],['Date',dateOf(d,how==='generic')],['Time of incident',e(x.t!=null?clk(x.t):'')]]);
      h+=`<div class="em">EMERGENCY: CALL 911 FIRST, THEN THE PRODUCER.</div>`;
      for(const [k,l] of INCF.filter(f=>f[0]!=='t'))h+=keep(`<h3>${e(l)}</h3><div class="bx" style="min-height:${['what','inj','fu'].includes(k)?'74':'26'}px">${e(x[k])}</div>`);
      h+=sig([['Report filled by',x.by||''],['Producer','']])+P2}
    return h}

  function prCt(d,how){const gen=how==='generic';const X=gen?{cc:true,er:[],crew:[],cast:[],locs:[]}:ctData(d);const c=cfg();const fl=how!=='blank'&&!gen;const erP=k=>fl?phOf((c.er||{})[k]):{t:'',p:''};const eS=erP('steward'),eK=erP('kit'),eC=erP('school');
    let h=phead('Contacts & Emergency',d,gen)+`<div class="em">EMERGENCY: CALL 911 FIRST, THEN THE PRODUCER.</div>`;
    h+=`<div class="sqkeep"><h3>Nearest Emergency Rooms</h3><table><thead><tr><th>Location Area</th><th>Nearest ER</th><th>Address</th><th>Phone</th></tr></thead><tbody>${X.er.map(r=>`<tr class="bl"><td><b>${e(r.area)}</b></td><td>${e(r.er)}</td><td>${e(r.addr)}</td><td>${e(r.ph)}</td></tr>`).join('')}${blankRows(gen?2:X.er.length?0:1,4)}</tbody></table></div>`;
    h+=`<table><thead><tr><th style="width:46%">Role</th><th>Name</th><th style="width:22%">Phone</th></tr></thead><tbody><tr class="bl"><td>Shop Steward (elected at Day 1 call)</td><td>${e(eS.t)}</td><td>${e(eS.p)}</td></tr><tr class="bl"><td>First aid kit is with</td><td>${e(eK.t)}</td><td>${e(eK.p)}</td></tr><tr class="bl"><td>School / studio emergency contact</td><td>${e(eC.t)}</td><td>${e(eC.p)}</td></tr></tbody></table>`;
    const cell=v=>fl&&X.cc?e(v):'';
    h+=`<h3>Crew</h3><table${gen?' class="fill" data-cols="4"':''}><thead><tr><th>Position</th><th>Name</th><th>Cell</th><th>Call</th></tr></thead><tbody>${X.crew.map(r=>`<tr class="bl"><td>${e(r.pos)}</td><td><b>${e(r.name)}</b></td><td>${cell(r.cell)}</td><td>${e(clk(r.call))}</td></tr>`).join('')}${blankRows(gen?8:1,4)}</tbody></table>`;
    h+=`<h3>Cast</h3><table><thead><tr><th>Character</th><th>Name</th><th>Cell</th><th>Guardian / Emergency Contact</th></tr></thead><tbody>${X.cast.map(r=>`<tr class="bl"><td><b>${e(r.ch)}</b></td><td>${e(r.name)}</td><td>${cell(r.cell)}</td><td>${cell(r.em)}</td></tr>`).join('')}${blankRows(gen?5:1,4)}</tbody></table>`;
    h+=`<div class="sqkeep"><h3>Locations</h3><table><thead><tr><th>Location</th><th>Address</th><th>Contact</th><th>Bathroom / Holding</th></tr></thead><tbody>${X.locs.map(r=>`<tr class="bl"><td><b>${e(r.n)}</b></td><td>${e(r.addr)}</td><td>${e(r.contact)}</td><td>${e(r.bath)}</td></tr>`).join('')}${blankRows(gen?3:X.locs.length?0:2,4)}</tbody></table></div>`;
    return h.replace(/<tr class="bl">/g,'<tr class="bl tt">')+P2}

  // Skins prints in the shared look (GrovePages.skins, approved Dec 22): blank for the day has the names, filled adds the ticks and times
  function prSkins(d,how){if(how==='generic'||d==null)return GrovePages.skins({groups:[]});const o=rec(d),fl=how==='filled',G=skinGroups(d);const who=whoLine(d,'skins').split(' · ');
    return GrovePages.skins({day:d,date:(DAYS[d]||{}).iso||'',where:locsOf(d).join(', '),by:who.length>1?`${who.slice(1).join(' · ')}, ${who[0]}`:who[0],groups:G.map(g=>{const s=o.skins[g.k]||{};const R=skinRows(d,g,o);
      return {n:GroveHouse.tc(bare(g.role)),si:g.si,count:Math.max(g.n,R.length),call:clk(g.call),scs:g.scs,meal:fl&&s.meal,mealT:fl&&s.meal&&s.mealT!=null?clk(s.mealT):'',rows:R.map(r=>{const p=r.p;return {n:r.n||'',cell:p?p.cell:'',minor:p&&p.minor,gd:p?p.gd:'',call:clk(r.call!=null?r.call:g.call),in:fl&&r.in,inT:fl&&r.in&&r.inT!=null?clk(r.inT):'',ward:fl&&r.ward,out:fl&&r.out!=null?clk(r.out):'',rel:p&&window.GroveClear?GroveClear.bgRel(p.id):null}})}})})}

  function prLog(d,how){const gen=how==='generic';const bl=gen||how==='blank';const R=gen?[]:logRows(d);const o=gen?blankDay():rec(d);
    let h=phead("Script Supervisor's Daily Log",d,gen)+igrid([['Date',dateOf(d,gen)],['Shoot day',dayOf(d,gen)],['Script Supervisor',whoName(d,'log',gen)],['Location',gen?'':e(locsOf(d).join(', '))]]);
    const tot=R.reduce((s,r)=>({pg:s.pg+(+r.pg||0),su:s.su+r.setups,tk:s.tk+r.takes,c:s.c+r.circ,rt:s.rt+(r.rt||0)}),{pg:0,su:0,tk:0,c:0,rt:0});
    h+=`<table${bl?' class="fill" data-cols="9"':''}><thead><tr><th style="width:7%">Sc #</th><th>Set</th><th style="width:11%">Status</th><th style="width:16%">Why</th><th style="width:8%">Pages</th><th style="width:9%">Setups</th><th style="width:8%">Takes</th><th style="width:9%">Circled</th><th style="width:13%">Screen Time (min:sec)</th></tr></thead><tbody>${R.map(r=>`<tr class="bl"><td><b>${e(r.sc)}</b></td><td>${e((S[r.sc]||{}).set||'')}</td>${how==='blank'?'<td></td>'.repeat(7):`<td>${e(r.st)}</td><td>${e(r.why)}</td><td>${r.pg!=null?pages(r.pg):''}</td><td>${r.setups}</td><td>${r.takes}</td><td>${r.circ}</td><td>${mmss(r.rt)}</td>`}</tr>`).join('')}${gen||how==='blank'?blankRows(1,9):`<tr class="bl"><td colspan="4"><b>TOTAL</b></td><td><b>${pages(tot.pg)}</b></td><td><b>${tot.su}</b></td><td><b>${tot.tk}</b></td><td><b>${tot.c}</b></td><td><b>${mmss(tot.rt)}</b></td></tr>`}</tbody></table>
      <div class="sqkeep"><h3>Notes For The Editor</h3><div class="bx" style="min-height:110px">${bl?'':e(o.logNote)}</div></div>`+sig([['Script Supervisor',whoName(d,'log',gen)]]);
    return h+P2}

  const PR={cont:prCont,cam:prCam,snd:prSnd,eq:prEq,pc:prPC,loc:prLoc,inc:prInc,ct:prCt,skins:prSkins,log:prLog};
  function formHTML(f,d,how,copies){let h='';const one=()=>f==='cam'?(how==='generic'?prCam(d,how,cfg().cams[0].id):cfg().cams.map(c=>prCam(d,how,c.id)).join('')):PR[f](d,how);
    for(let i=0;i<Math.max(1,copies||1);i++)h+=one();return h}

  // A ruled table marked "fill" takes up whatever room is left on its page with blank rows (what sits under it stays under it).
  function fillPages(pages){for(const p of pages){const c=p.querySelector('.pgc');if(!c)continue;const t=[...c.querySelectorAll('table.fill')].at(-1);if(!t)continue;
      const tb=t.tBodies[0];if(!tb)continue;const n=+t.dataset.cols||1;const lim=(c._lim||c.clientHeight)-4;const hh=c.style.height;c.style.height='auto';
      const mk=()=>{const r=document.createElement('tr');r.className='bl';if(t.dataset.row)r.innerHTML=t.dataset.row.replace('{n}',tb.rows.length+1);else for(let i=0;i<n;i++)r.appendChild(document.createElement('td'));return r};
      // two blank rows give the height of one; the rest go in together, then settle on what fits
      const add=()=>{const r=mk();tb.appendChild(r);return r};let g=0;add();g++;if(c.offsetHeight>lim){tb.lastElementChild.remove();c.style.height=hh;continue}
      const h1=c.offsetHeight;add();g++;const h2=c.offsetHeight;if(h2>lim){tb.lastElementChild.remove();c.style.height=hh;continue}
      for(let k=Math.min(80-g,Math.floor((lim-h2)/Math.max(1,h2-h1)));k>0;k--){add();g++}
      while(g>2&&c.offsetHeight>lim){tb.lastElementChild.remove();g--}
      while(g<80){add();g++;if(c.offsetHeight>lim){tb.lastElementChild.remove();break}}c.style.height=hh}}
  
  async function out(h,file,preview){const w=wmCfgB();const opt={bw:!!w.bw,prep:'',light:w.seal==='pages'?(w.bw?'wm_closed_bw_r14.png':'wm_closed_r14.png'):''};
    const pages=await GrovePrint.build(h,opt);fillPages(pages);if(w.bw)GrovePrint.gray(pages);if(preview)return pages;
    await GrovePrint.send(pages,file,'port');return pages.length}
  const fname=(label,d)=>typeof groveFile==='function'?groveFile(label,d!=null?[d]:null):label;
  function markPrinted(d,fs){const h=H();if(!h||!canEdit())return;const o=rec(d);let ch=false;for(const f of fs)if(!o.printed[f]){o.printed[f]=Date.now();ch=true}if(ch)put(d,o)}

  // ---------- styles
  const css=`
.os-top{display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:8px}.os-top h1{font:600 30px "EB Garamond",serif;margin:0}.os-sub{font:700 12.5px Lato,sans-serif;margin-top:2px}
.os-sp{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
.os-who{display:flex;flex-direction:column;font:900 10.5px Lato,sans-serif;text-transform:capitalize;gap:3px}.os-who select{font:700 12.5px Lato,sans-serif;text-transform:none;letter-spacing:0;border:1.5px solid #111;padding:4px 6px;background:#fff;color:#111}.os-who .ggo{font:700 12.5px Lato,sans-serif;text-transform:none;letter-spacing:0;align-self:flex-start}
.os-days{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 12px}.os-days button{border:1.5px solid #111;background:#fff;color:#111;font:700 12.5px Lato,sans-serif;padding:4px 10px;cursor:pointer}.os-days button small{font-weight:700;margin-left:6px;font-size:11px}.os-days button.on{background:#111;color:#fff}
.os-b{font:700 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;background:#fff;color:#111;border:1.5px solid #111}.os-b.o{background:#bd5103;color:#fff;border-color:#bd5103;font-weight:900}.os-b:disabled{opacity:.5;cursor:default}
.os-mini{font:700 11px Lato,sans-serif;padding:2px 7px;cursor:pointer;background:#fff;color:#111;border:1.5px solid #111;margin:2px 4px 0 0}
.os-lead{font-size:13px;margin:0 0 12px;max-width:900px;line-height:1.45}.os-fine{font-size:12px;font-weight:700}
.os-t{width:100%;border-collapse:collapse;background:#fff;border:1px solid #ddd6c9;font-size:12.5px}.os-t th{background:#111;color:#fff;font:900 10.5px Lato,sans-serif;text-transform:capitalize;text-align:left;padding:6px 8px}
.os-t td{padding:4px 8px;border-top:1px solid #eee5d6;vertical-align:middle}.os-t td small{display:block;font-size:11.5px;font-weight:700;margin-top:2px}.os-t td.r{text-align:right;white-space:nowrap}
.os-t input,.os-t select,.os-hf input,.os-sum input{font:inherit;font-size:12.5px;border:1px solid #c9c0b0;padding:4px 6px;width:100%;box-sizing:border-box;background:#fff;color:#111}
.os-t input::placeholder,.os-f input::placeholder,.os-fl input::placeholder,.os-ta::placeholder{color:#bd5103;opacity:1;font-style:italic}
.os-t input:disabled,.os-t select:disabled{background:transparent;border-color:transparent}
.os-t a,.os-note a,.os-tabs a{color:#bd5103;font-weight:900;cursor:pointer;text-decoration:underline}
.os-bh td{background:#f3e7d2;font-size:12.5px;padding:6px 8px}.os-add{float:right;font:900 11px Lato,sans-serif;border:1.5px solid #bd5103;color:#bd5103;background:#fff;padding:2px 8px;cursor:pointer}
.os-dif td{background:#fff6df;border-top:0;font-size:12.5px;padding:5px 8px}.os-dif td:first-child{box-shadow:inset 4px 0 0 #c98a00}.os-dif b{margin-right:8px}.os-dif .os-mini{margin:2px 6px 2px 0}
.os-tc{border:1.5px solid #c98a00;background:#fff;margin:0 0 12px}.os-tc summary{cursor:pointer;font:600 18px "EB Garamond",serif;padding:8px 12px;list-style:none}.os-tc summary::-webkit-details-marker{display:none}.os-tc summary b{font:900 11.5px Lato,sans-serif;background:#fbe3a6;color:#5b3d00;padding:2px 8px;margin-left:8px;vertical-align:2px}.os-tc summary:before{content:'▸';display:inline-block;width:18px;font-size:13px}.os-tc[open] summary:before{content:'▾'}.os-tci{display:flex;align-items:center;gap:10px;padding:7px 12px;border-top:1px solid #eee5d6;font-size:13px}.os-tci span{flex:1}
.os-circ{width:30px;height:30px;border-radius:50%;border:1.5px solid transparent;background:none;font:900 13px Lato,sans-serif;color:#111;cursor:pointer}.os-circ.on{border-color:#bd5103;color:#bd5103}
.os-cams{white-space:nowrap}.os-cm{border:1.5px solid #111;background:#fff;color:#111;font:900 11px Lato,sans-serif;width:24px;height:22px;margin-right:3px;cursor:pointer;padding:0}.os-cm.on{background:#111;color:#fff}
.os-x button{border:0;background:none;font-size:17px;color:#111;cursor:pointer}
.os-tk{width:24px;height:24px;border:1.5px solid #111;background:#fff;color:#bd5103;font:900 14px Lato,sans-serif;cursor:pointer;padding:0;vertical-align:middle}.os-tk.on{background:#fff3e8;border-color:#bd5103}
.os-h2{font:600 22px "EB Garamond",serif;margin:22px 0 6px}.os-hrow{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.os-hrow h3{margin:0}
.os-ta{width:100%;min-height:90px;font:inherit;font-size:13px;border:1px solid #c9c0b0;padding:8px;box-sizing:border-box}
.os-empty{background:#fff;border:1px solid #ddd6c9;padding:16px;font-size:13px}
.os-unpl{display:flex;align-items:center;gap:8px;margin:10px 0;font-size:12.5px}.os-unpl input{font:inherit;border:1px solid #c9c0b0;padding:4px 6px}
.os-tabs{display:flex;gap:0;margin:0 0 12px;align-items:center;flex-wrap:wrap}.os-tabs button{border:1.5px solid #111;margin-right:-1.5px;background:#fff;color:#111;font:700 12.5px Lato,sans-serif;padding:6px 14px;cursor:pointer}.os-tabs button.on{background:#111;color:#fff}.os-tabs a{margin-left:16px;font-size:12px}
.os-hf{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;margin-bottom:12px}.os-dk{display:flex;gap:14px;flex-wrap:wrap;align-items:center;min-height:32px}.os-dk>span{display:inline-flex;gap:6px;align-items:center;font-weight:700}.os-f{display:flex;flex-direction:column;gap:3px;font:900 10.5px Lato,sans-serif;text-transform:capitalize}.os-f input{font:700 12.5px Lato,sans-serif;border:1px solid #c9c0b0;padding:5px 7px;text-transform:none;letter-spacing:0}
.os-k{font:900 11px Lato,sans-serif;text-transform:capitalize;align-self:center}
.os-row{display:flex;gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap}
.os-grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-items:start}.os-grid3 .os-card{margin:0}
.os-card{background:#fff;border:1px solid #ddd6c9;padding:12px 14px;margin:12px 0}.os-card h3{font:900 11px Lato,sans-serif;text-transform:capitalize;margin:0 0 8px}.os-card p{font-size:12.5px;margin:0 0 6px}
.os-card.dk{background:#111;color:#fff}.os-card.dk .os-b{background:#fff}.os-fd{font-size:12.5px;padding:3px 0;border-top:1px solid #333}.os-fd:first-of-type{border-top:0}.os-card.dk .os-fine{color:#fff;margin:8px 0}
.os-st{font:900 10.5px Lato,sans-serif;text-transform:capitalize;padding:2px 0;display:block}.os-st.pr{color:#bd5103}.os-st.ok:before{content:"✓ "}
.os-lk{border:0;background:none;padding:0;font:700 11.5px Lato,sans-serif;color:#111;text-decoration:underline;cursor:pointer}
.os-imp{display:inline-block;margin-left:6px;font:900 10px Lato,sans-serif;color:#bd5103;font-style:normal;text-transform:capitalize}
.os-pk{display:flex;align-items:center;gap:6px;font-size:12.5px;padding:4px 0;border-top:1px solid #eee5d6}.os-pk input[type=number]{width:48px;font:inherit;border:1px solid #c9c0b0;padding:2px 4px}.os-pk i{font-style:normal;font-weight:700;font-size:11px}
.os-note{font-size:12.5px;margin:10px 0}.os-miss{font-size:12.5px;font-weight:700;color:#bd5103;padding:3px 0}.os-miss:before{content:"⚠ "}.os-ok{font-size:12.5px;font-weight:700}
.os-none{font-size:12.5px;font-weight:700;padding:8px}
.os-sum{display:flex;gap:0;border:1.5px solid #111;background:#fff;margin-bottom:6px;flex-wrap:wrap}.os-sum>div{padding:8px 16px;border-right:1px solid #ddd6c9;display:flex;flex-direction:column;gap:2px}.os-sum span{font:900 10.5px Lato,sans-serif;text-transform:capitalize}.os-sum b{font:900 20px Lato,sans-serif}
.os-seg{display:inline-flex;border:1.5px solid #111}.os-seg button{border:0;border-left:1.5px solid #111;background:#fff;color:#111;font:700 12.5px Lato,sans-serif;padding:5px 12px;cursor:pointer}.os-seg button:first-child{border-left:0}.os-seg button.on{background:#111;color:#fff}
.os-sug{border-style:dashed!important}.os-sugi{border-style:dashed!important}
.os-neg{color:#bd5103;font-weight:900}.os-mi{display:flex;gap:4px;align-items:center}
.os-todo td{background:#fff9f2}.os-tot td{border-top:2px solid #111}
.os-thumb{border:0;padding:0;background:none;cursor:pointer;vertical-align:middle;margin-right:4px}.os-thumb img{width:40px;height:30px;object-fit:cover;border:1px solid #111}
.os-form{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;max-width:980px}.os-fl{display:flex;flex-direction:column;gap:3px;font:900 10.5px Lato,sans-serif;text-transform:capitalize}.os-fl.w{grid-column:span 2}
.os-fl input,.os-fl textarea{font:400 13px Lato,sans-serif;text-transform:none;letter-spacing:0;border:1px solid #c9c0b0;padding:6px 8px}.os-fl textarea{min-height:70px}
.os-alert{border:2px solid #111;background:#fff;font:900 14px Lato,sans-serif;padding:10px;text-align:center;letter-spacing:.04em;margin-bottom:10px}
.os-mb{display:flex;align-items:center;gap:6px;margin-left:auto;font:700 12.5px Lato,sans-serif}
.os-pkt td{vertical-align:top}
@media (max-width:1200px){.os-grid3{grid-template-columns:1fr}}`;
  function addCss(){if(document.getElementById('osCss'))return;const s=document.createElement('style');s.id='osCss';s.textContent=css;document.head.appendChild(s)}

  // ---------- page hook
  const PAGES={"The Day's Packet":packetHTML,'Sides':()=>window.GroveSides?GroveSides.page():'','Continuity':contHTML,'Camera Reports':camHTML,'Sound Report':sndHTML,'Equipment Checklist':eqHTML,'Purchases & Receipts':pcHTML,'Location Condition':locHTML,'Incident Reports':incHTML,'Contacts & Emergency':ctHTML,'Skins':skinsHTML,"Script Supervisor's Log":logHTML,'Paperwork Setup':setupHTML};
  {const _r=render;render=function(){keepFocus();_r();if(typeof PROD==='undefined'||!PROD)return;if(!window.GroveBoard||GroveBoard.tool()!=='onset'){fk=null;return}addCss();
    const h=H();if(h&&h.sensCan('money','v')&&!h._sensOn.money)h.sensLoad('money').then(()=>render());if(h&&h.sensCan('contact','v')&&!h._sensOn.contact&&page==='Contacts & Emergency')h.sensLoad('contact').then(()=>render());
    if(page==='Paperwork Setup')main.innerHTML=setupHTML();
    else if(!dayOk())main.innerHTML=`<div class="os-top"><h1>On-Set Paperwork</h1></div>${empty('No shoot days yet. Build the Schedule first.')}`;
    else main.innerHTML=(PAGES[page]||packetHTML)();
    panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';
    if(GI())main.querySelectorAll('img[data-osimg]').forEach(im=>{im.src=GI().src(im.dataset.osimg)});
    restoreFocus()}}

  // phones are only there once the contact record is in
  const ctReady=async()=>{const h=H();if(h&&h.sensCan('contact','v'))try{await h.sensLoad('contact')}catch(x){}};
  // ---------- photos
  function photo(cb,ar){if(!canEdit()&&!pcCan('e'))return;const i=document.createElement('input');i.type='file';i.accept='image/*';
    i.onchange=async()=>{const f=i.files&&i.files[0];if(!f||!GI())return;let o=null;try{o=await GI().shrink(f,'photo')}catch(x){toast('This file can’t be opened here. Save it as JPG or PNG and try again.');return}
      if(!o){toast('This image is too detailed to keep. Try a smaller photo.');return}const id='i'+nid();H().put('img~'+id,{t:'img',ar:ar||'onset',w:['onset'],d:{u:o.u,w:o.w,h:o.h,n:String(f.name||'').slice(0,120),k:'os',at:Date.now()}});cb(id);H().flush()};i.click()}

  // ---------- actions
  // Wrap's Close-Out: one entry per day that has anything left (a day not started yet has nothing)
  function wrapFacts(){const h=H();const out=[];const t=(()=>{const x=new Date(),p=n=>String(n).padStart(2,'0');return `${x.getFullYear()}-${p(x.getMonth()+1)}-${p(x.getDate())}`})();for(const d of days()){if(!(h&&h.get('os~'+d)))continue;const iso=(DAYS[d]||{}).iso||'';if(!iso||iso>=t)continue;const o=rec(d);let F;try{F=feed(d)}catch(x){continue}
      const miss=missing(d,o,F,true);for(const c of F.cards)if(c.fmt!=='Film'&&c.chk&&c.on<need())miss.push(`Card ${c.n} · on ${c.on} of ${need()} drives`);
      // the sound card is held to the same number of drives
      {const s=sound(d,o),n=String((s.h||{}).card||'').trim();if(n){const k=onN(sdk(d,s));if(k<need())miss.push(`Sound card ${n} · on ${k} of ${need()} drives`)}}
      const loss=o.eq.loss.map((x,i)=>({k:d+':'+(x.id||i),item:String(x.item||'').trim(),kind:x.kind||'Lost',what:x.what||''})).filter(x=>x.item);
      const inc=o.inc.map((x,i)=>({id:x.id,i:i+1,t:x.t,what:x.what||x.desc||''}));
      if(miss.length||loss.length||inc.length)out.push({d,iso:(DAYS[d]||{}).iso||'',miss,loss,inc})}
    return out}
  const api={
    // the Wrap Book: a day's filled form as letter pages (every incident of the day for 'inc')
    async wrapPages(f,d){const pd=day,pi=incSel;day=+d;try{if(f==='inc'){let P=[];for(const x of rec(d).inc){incSel=x.id;P=P.concat(await out(wrapStyle(formHTML('inc',d,'filled',1)),'x',true))}return P}
      return await out(wrapStyle(formHTML(f,d,'filled',1)),'x',true)}finally{if(day===+d)day=pd;incSel=pi}},
    // Post Schedule › Hand-off: every camera card and sound card, and its drive ticks
    cardsAll(){const h=H();const out=[];const c=cfg();for(const d of days()){const r=h&&h.get('os~'+d);if(!r)continue;const o=rec(d);
        for(const cm of c.cams){if(cm.fmt==='Film')continue;for(const n of usedCards(o,cm.id)){const x=((o.cards[cm.id]||{})[n])||{};out.push({d,kind:'cam',cam:cm.id,n,x})}}
        const sc=String(((o.snd||{}).h||{}).card||'').trim();if(sc)out.push({d,kind:'snd',n:sc,x:sdk(d,o.snd)})}return out},
    tkCan,
    // a tick from Hand-off (cam: which camera; none for a sound card)
    cardSet(d,cam,n,k){if(cam){tkPut(+d,'cam',cam,n,k,!((rec(+d).cards[cam]||{})[n]||{})[k])}else{const s=sound(+d);if(String((s.h||{}).card||'').trim()!==n)return;tkPut(+d,'snd','',n,k,!sdk(+d,s)[k])}render()},
    sndRate(){const c=cfg();return (c.snd&&c.snd.rate)||''},camFmt(){return cfg().cams.map(x=>x.fmt).filter((v,i,A)=>A.indexOf(v)===i).join(' · ')},
    hasDay(d){const h=H();return !!(h&&h.get('os~'+d))},
    wrapFacts,incOpen(d,id){day=+d;incSel=id;GroveShell.tool('onset','Incident Reports')},
    _k:{cfg:()=>cfg(),mutCfg:f=>mutCfg(f),day:()=>day,setDay:k=>{day=+k},top:(n,f,b)=>top(n,f,b),empty:t=>empty(t),canEdit:()=>canEdit(),out:(h,f)=>out(h,f),fname:(l,d)=>fname(l,d)},
    day(k){day=+k;render()},go(f){if(f==='log')contTab='daily';else if(f==='cont')contTab='shots';GroveShell.tool('onset',PAGE[f])},contTab(k){contTab=k;render()},goPage(p){GroveShell.tool('onset',p)},
    open(d,f){day=+d;GroveShell.tool('onset',f?PAGE[f]:"The Day's Packet")},
    who(f,v){mut(day,o=>{o.who[f]=v});const c=cfg();c.who[f]=v;putCfg(c);render()},
    backIn(f){mut(day,o=>{if(o.in[f])delete o.in[f];else o.in[f]=Date.now()})},
    pk(f,k,v){mutCfg(c=>{const x=c.pk[f]=Object.assign({},c.pk[f]||{});if(k==='on')x.on=!!v;else x.n=Math.max(1,Math.min(20,parseInt(v,10)||1))})},
    set(k,v){mut(day,o=>{o[k]=v},true)},
    // takes
    tk(key,tid,k,v){let made=null;mut(day,o=>{const b=findBlock(day,key);if(!b)return false;let t=o.takes.find(x=>x.id===tid);
      if(!t){if(!String(tid).startsWith('v:'))return false;t=made=newTake(o,b,1,null);if(isToday(day)&&k!=='t'&&!tracked(day)){t.t=nowMin();t.ta=1}}
      if(k==='c')t.c=!t.c;else if(k==='cam'){const L=t.cams||[];t.cams=L.includes(v)?L.filter(x=>x!==v):L.concat([v]).sort();if(!t.cm[v])t.cm[v]={}}
      else if(k==='t'){const x=parseT(v);if(x===undefined){toast('Type a time like 7:52 AM');return false}t.t=x;delete t.ta}else t[k]=String(v)},k!=='c'&&k!=='cam');if(made){remap={from:tid,to:made.id};render()}},
    addTake(key,focus){let made=null;const TR=tracked(day)||GroveTakes.data(day).tk.length>0;mut(day,o=>{const b=findBlock(day,key);if(!b)return false;let prev=b.takes.length?o.takes.find(t=>t.id===b.takes.at(-1).id):null;if(!prev&&b.sid)prev=newTake(o,b,1,null);made=newTake(o,b,(prev?prev.n:0)+1,prev);if(isToday(day)&&!TR){made.t=nowMin();made.ta=1}});
      if(made){fk={k:made.id+':'+(focus||'t')};restoreFocus()}},
    key(ev,key,tid){if(ev.key!=='Enter'||ev.shiftKey)return;ev.preventDefault();const el=ev.target;const col=(el.dataset.k||'').split(':').pop();el.blur&&el.dispatchEvent(new Event('change'));
      const b=findBlock(day,key);if(!b)return;const L=b.takes;const i=L.findIndex(t=>t.id===tid);
      if(String(tid).startsWith('v:')||i===L.length-1)api.addTake(key,col);else{fk={k:L[i+1].id+':'+col};restoreFocus()}},
    toTake(id){const d=day;if(window.GroveGo)GroveGo.to('onset','Continuity',`.os-log button[data-tk="${id}"]`,{run:['GroveOnset.at',d,'cont']});else api.at(d,'cont')},
    tkDel(id){mut(day,o=>{o.takes=o.takes.filter(t=>t.id!==id)})},
    un(k,v){if(k==='sc')unSc=v;else unSh=v},
    // SY56: "14Z" typed for scene 14 is shot Z of scene 14. SY57: adding a shot adds the shot, no take
    addUn(){const sc=String(unSc||'').trim();let sh=String(unSh||'').trim().toUpperCase();const pre=[sc,typeof scBase==='function'?scBase(sc):sc].map(x=>String(x).toUpperCase()).find(x=>x&&sh.startsWith(x)&&sh.length>x.length);if(pre)sh=sh.slice(pre.length).replace(/^[\s\/-]+/,'');if(!sc||!sh){toast('Type the scene and the shot, e.g. 4 and C');return}
      if(blocks(day).some(b=>b.sc===sc&&b.name===sh)){toast(`Shot ${sc}${sh} is already in today's log`);return}
      mut(day,o=>{o.un=(o.un||[]).concat([{id:nid(),sc,sh}]);unSc='';unSh=''})},
    unDel(id){mut(day,o=>{o.un=(o.un||[]).filter(x=>x.id!==id)})},
    decide(id,k,v){if(!canEdit()){toast('You can view On-Set Paperwork, not change it');return}GroveTakes.decide(day,id,k,v);render()},
    cfOk(k){mut(day,o=>{const L=k==='*'?toConfirm(day,o).map(x=>x.k):[k];o.cf=Object.assign({},o.cf||{});for(const x of L)o.cf[x]=1})},cfOpen(v){tcOpen=!!v},
    ch(key,k,v){mut(day,o=>{o.chars[key]=Object.assign({},o.chars[key]||{},{[k]:v})},true)},
    // camera report
    cam(id){camSel=id;render()},
    camH(c,k,v){mut(day,o=>{const x=o.camh[c]=Object.assign({},o.camh[c]||{});if(String(v).trim())x[k]=v;else delete x[k]},true);setTimeout(render,0)},
    camHd(i,k,v){mutCfg(c=>{if(!c.cams[i])return false;const x=c.cams[i].hd=Object.assign({},c.cams[i].hd||{});if(String(v).trim())x[k]=String(v).trim();else delete x[k]})},
    cardDel(c,n){mut(day,o=>{for(const K of ['cards','rolls'])if(o[K][c]&&o[K][c][n]){o[K][c]=Object.assign({},o[K][c]);delete o[K][c][n]}})},
    cm(tid,c,k,v){mut(day,o=>{const t=o.takes.find(x=>x.id===tid);if(!t)return false;t.cm=t.cm||{};t.cm[c]=Object.assign({},t.cm[c]||{},{[k]:String(v)})},k!=='card')},
    card(c,n,k,v){if(/^d\d+$/.test(k)&&canEdit()){tkPut(day,'cam',c,n,k,!((rec(day).cards[c]||{})[n]||{})[k]);render();return}mut(day,o=>{const X=o.cards[c]=o.cards[c]||{};const x=X[n]=Object.assign({},X[n]||{});if(/^d\d+$/.test(k)||['chk','clr'].includes(k)){x[k]=!x[k];if(k==='chk'&&x.chk&&x.t==null&&isToday(day))x.t=nowMin()}else if(k==='t'){const t=parseT(v);if(t===undefined){toast('Type a time like 1:30 PM');return false}x.t=t}else x[k]=v})},
    roll(c,n,k,v){mut(day,o=>{const X=o.rolls[c]=o.rolls[c]||{};const x=X[n]=Object.assign({},X[n]||{});if(['can','rec','scan'].includes(k))x[k]=!x[k];else x[k]=v})},
    // sound
    sndH(k,v){mut(day,o=>{const s=sound(day,o);if(k==='$by')s.by=v;else if(k==='$t'){const t=parseT(v);if(t===undefined){toast('Type a time like 7:10 PM');return false}s.t=t}else s.h=Object.assign({},s.h,{[k]:v});o.snd=s},true)},
    sndDk(k){if(!canEdit())return;{const s=sound(day);const n=String((s.h||{}).card||'').trim();if(n){tkPut(day,'snd','',n,k,!sdk(day,s)[k]);render();return}}mut(day,o=>{const s=sound(day,o);const x=Object.assign({},sdk(day,s));if(x[k])delete x[k];else x[k]=1;s.dk=x;o.snd=s})},
    file(i,k,v){mut(day,o=>{const s=sound(day,o);const f=s.files[i];if(!f)return false;if(k==='circ')f.circ=!f.circ;else f[k]=v;if(k==='desc')f.ed=1;o.snd=s},k!=='circ'&&k!=='type'&&k!=='f')},
    fileAdd(focus){mut(day,o=>{const s=sound(day,o);const last=[...s.files].reverse().find(f=>String(f.f||'').trim());let nx='';if(last){const m=String(last.f).match(/^(.*?)(\d+)(\D*)$/);if(m)nx=m[1]+String(+m[2]+1).padStart(m[2].length,'0')+m[3]}
      const pv=s.files.at(-1)||{};s.files.push({id:nid(),f:nx,sc:pv.sc||'',type:'',desc:'',mic:pv.mic||'',len:'',circ:false,note:''});o.snd=s});const n=sound(day).files.length-1;fk={k:'f'+n+':'+(focus||'f')};restoreFocus()},
    fkey(ev,i){if(ev.key!=='Enter'||ev.shiftKey)return;ev.preventDefault();const col=(ev.target.dataset.k||'').split(':').pop();ev.target.dispatchEvent(new Event('change'));const n=sound(day).files.length;if(i>=n-1)api.fileAdd(col);else{fk={k:'f'+(i+1)+':'+col};restoreFocus()}},
    fileDel(i){mut(day,o=>{const s=sound(day,o);const [f]=s.files.splice(i,1);if(f&&String(f.id||'').startsWith('rt:'))s.no=(s.no||[]).concat([f.id]);o.snd=s})},
    wish(i,k,v){mut(day,o=>{const s=sound(day,o);const w=s.wish[i];if(!w)return false;if(k==='got')w.got=!w.got;else w[k]=v;o.snd=s},k!=='got')},
    wishAdd(){mut(day,o=>{const s=sound(day,o);s.wish.push({got:false,s:'',sc:'',n:''});o.snd=s})},wishDel(i){mut(day,o=>{const s=sound(day,o);s.wish.splice(i,1);o.snd=s})},
    // equipment
    eq(k,f,v){mut(day,o=>{const t=o.eq.t[k]=Object.assign({},o.eq.t[k]||{});if(f==='o'||f==='w')t[f]=!t[f];else t[f]=v},f!=='o'&&f!=='w')},
    eqAdd(g){mut(day,o=>{o.eq.x.push({id:nid(),name:'',q:1,g})});const L=rec(day).eq.x;fk={k:'eq:x:'+L.at(-1).id+':n'};restoreFocus()},
    eqX(k,f,v){mut(day,o=>{const x=o.eq.x.find(y=>'x:'+y.id===k);if(!x)return false;x[f]=f==='q'?Math.max(1,parseInt(v,10)||1):v},true)},
    eqDel(k){mut(day,o=>{o.eq.x=o.eq.x.filter(y=>'x:'+y.id!==k);delete o.eq.t[k]})},
    eqBy(k,v){mut(day,o=>{o.eq.by=Object.assign({},o.eq.by||{},{[k]:v})},true)},
    loss(i,k,v){mut(day,o=>{const x=o.eq.loss[i];if(!x)return false;if(k==='t'){const t=parseT(v);if(t===undefined){toast('Type a time like 6:20 PM');return false}x.t=t}else x[k]=v},k!=='t')},
    lossAdd(){mut(day,o=>{o.eq.loss.push({id:nid(),item:'',kind:'Lost',what:'',by:'',t:null})})},lossDel(i){mut(day,o=>{o.eq.loss.splice(i,1)})},
    // petty cash
    pcAll(v){pcAll=!!v;render()},refresh(){render()},
    pset(id,f,v){if(!X())return;X().setField(id,f,f==='retDone'?!!v:v);render()},
    pAdd(kind){if(!X()||!pcCan('e'))return;const x=X().X();const iso_=(DAYS[day]||{}).iso||'';if(!iso_){toast('Give this shoot day a date in the Schedule first');return}
      const c=x.cards.find(z=>z.kind==='PETTY')||x.cards[0];const o={dt:iso_,ven:'',desc:'',acct:'',card:c?c.id:'',amt:'',rc:false};if(kind==='ret')o.ret=true;
      X().addPurchase(o,x);H().sensPut('bbx','money',x);render()},
    photoView(id){if(!GI()||!GI().has(id))return;modal(`<div class="upv"><div class="hd"><h2>Photo</h2><button type="button" class="x" aria-label="Close" onclick="closeModal()">×</button></div><div class="im"><img src="${GI().src(id)}" alt="Photo" style="max-width:100%"></div></div>`)},
    // location condition
    locSel(n){locSel=n;render()},
    roomAdd(n){mut(day,o=>{const x=o.loc[n]=o.loc[n]||{rooms:[]};x.rooms=x.rooms||[];x.rooms.push({id:nid(),r:'',b:'',a:'',bp:'',ap:''})});const r=rec(day).loc[n].rooms.at(-1);fk={k:'rm'+r.id+':r'};restoreFocus()},
    room(n,id,k,v){mut(day,o=>{const r=((o.loc[n]||{}).rooms||[]).find(y=>y.id===id);if(!r)return false;r[k]=v},true)},
    cond,cr:condSet,
    roomDm(n,id,k){mut(day,o=>{const r=((o.loc[n]||{}).rooms||[]).find(y=>y.id===id);if(!r)return false;if(r[k])delete r[k];else r[k]=1})},
    crTk(n,k,i){const v=(crRaw(n)[k]||[false,false]).slice();v[i]=!v[i];condSet(n,k,v)},
    crPh(n,k){photo(id=>condSet(n,k,(crRaw(n)[k]||[]).concat(['img~'+id])),'base')},
    crPhRm(n,k,id){condSet(n,k,(crRaw(n)[k]||[]).filter(x=>x!==id));if(canEdit()&&id.startsWith('img~'))H().remove(id)},
    locAt(n){locSel=n;for(const d of days())if(locsOf(d).includes(n)){day=+d;break}render()},
    roomDel(n,id){mut(day,o=>{const x=o.loc[n];if(x)x.rooms=(x.rooms||[]).filter(y=>y.id!==id)})},
    locPhoto(n,id,k){photo(pid=>mut(day,o=>{const r=((o.loc[n]||{}).rooms||[]).find(y=>y.id===id);if(r)r[k]=pid}))},
    locF(n,k,v){mut(day,o=>{const x=o.loc[n]=o.loc[n]||{rooms:[]};if(k==='bt'||k==='at'){const t=parseT(v);if(t===undefined){toast('Type a time like 8:05 AM');return false}x[k]=t}else x[k]=v},k==='who')},
    // incidents
    newInc(){if(!canEdit())return;let id=nid();mut(day,o=>{o.inc.push({id,t:isToday(day)?nowMin():null})},true);incSel=id;GroveShell.tool('onset','Incident Reports')},
    incSel(id){incSel=id;render()},
    inc(id,k,v){mut(day,o=>{const x=o.inc.find(y=>y.id===id);if(!x)return false;if(k==='t'){const t=parseT(v);if(t===undefined){toast('Type a time like 2:15 PM');return false}x.t=t}else x[k]=v},k!=='t')},
    incDel(id){mut(day,o=>{o.inc=o.inc.filter(y=>y.id!==id)})},
    // contacts
    er(k,v){mutCfg(c=>{c.er=Object.assign({},c.er||{},{[k]:v})})},
    // skins
    skin(g,i,k,v){mut(day,o=>{const r=skinRow(o,g,i);
      if(k==='ward')r.ward=!r.ward;else if(k==='call'||k==='out'){const t=parseT(v);if(t===undefined){toast('Type a time like 6:30 PM');return false}r[k]=t}else r[k]=v},k==='n')},
    skinIn(g,i){mut(day,o=>{const r=skinRow(o,g,i);r.in=!r.in;r.inT=r.in?(isToday(day)?nowMin():null):null})},
    skinMeal(g){mut(day,o=>{const s=o.skins[g]=o.skins[g]||{};s.meal=!s.meal;s.mealT=s.meal&&isToday(day)?nowMin():null})},
    skinAdd(g){mut(day,o=>{const s=o.skins[g]=o.skins[g]||{};s.rows=s.rows||[];const G=skinGroups(day).find(x=>x.k===g);const n=G?skinRows(day,G,o).length:0;while(s.rows.length<n)s.rows.push({});s.rows.push({})})},
    // log
    lg(sc,k,v){mut(day,o=>{if(!Array.isArray(o.sc0))o.sc0=scenesOf(day);const L=o.log[sc]=Object.assign({},o.log[sc]||{});if(k==='st')L.st=v;else if(k==='why'){if(String(v).trim())L.why=String(v).trim();else delete L.why}else if(k==='pg'){if(!String(v).trim())delete L.pg;else{const x=parsePg(v);if(x==null){toast('Type pages like 4/8 or 1 2/8');return false}L.pg=x}}
      else if(k==='rt'){const x=parseMS(v);if(x===undefined){toast('Type screen time as min:sec, e.g. 1:30');return false}if(x==null)delete L.rt;else L.rt=x}},k!=='st');
      // a typed box redraws after Tab has moved the cursor on, so the cursor lands where Tab sent it
      if(k!=='st')setTimeout(render,0)},
    // setup
    cfg(k,v){mutCfg(c=>{if(k==='tk')c.tk=Math.max(1,Math.min(20,parseInt(v,10)||5));else if(k==='xp'){c.xp=Math.max(0,Math.min(10,parseInt(v,10)||0));c.xv=1}else if(k.startsWith('snd.'))c.snd=Object.assign({},c.snd,{[k.slice(4)]:v});else if(k.startsWith('who.'))c.who=Object.assign({},c.who,{[k.slice(4)]:v})})},
    camSet(i,k,v){mutCfg(c=>{if(!c.cams[i])return false;c.cams[i][k]=v})},
    camAdd(){mutCfg(c=>{const used=c.cams.map(x=>x.id);const id='ABCDEFGH'.split('').find(x=>!used.includes(x));if(!id)return false;c.cams.push({id,fmt:c.cams[0].fmt,lvl:c.cams[0].lvl})})},
    camDel(i){const c=cfg();const id=c.cams[i]&&c.cams[i].id;if(!id)return;mutCfg(x=>{x.cams.splice(i,1)})},
    // printing
    async print(f,how){const d=day;if(f==='ct')await ctReady();await out(wrapStyle(formHTML(f,d,how||'blank',1)+(f==='cont'&&how==='filled'?formHTML('log',d,'filled',1):'')),fname(FN(f)+(how==='filled'?'':'_Blank'),d));if(how!=='filled')markPrinted(d,[f])},
    printPacket(){return GrovePrint.job(()=>GroveOnset._packet())},async _packet(){const d=day;await ctReady();let h='';const fs=[];
      for(const [k] of packetForms(d)){if(k==='log')continue;const p=pk(k);if(!p.on)continue;fs.push(k);h+=formHTML(k,d,k==='ct'?'filled':'blank',p.n)}
      h=wrapStyle(h);if(window.GroveSides&&pk('sides').on)h+=GroveSides.build(d);
      if(window.GroveLinedPrint&&pk('lined').on){const ln=GroveLinedPrint.day(d);for(let i=0;i<pk('lined').n;i++)h+=ln.replace(/data-grp="ln(\d+)"/,`data-grp="ln$1_${i}"`)}
      // the day's blank forms (Clearances & Releases › Blank Forms To Bring) go in at the end
      if(window.GroveClear&&GroveClear.blankPages&&pk('blanks').on)try{const P_=await GroveClear.blankPages(d);if(P_.length)h+=`<section class="prpage portrait" data-raw="1" data-grp="blk${d}">${P_.map(u=>`<div class="rawpg"><img src="${u}" alt="" style="display:block;width:8.5in;height:11in;object-fit:contain"></div>`).join('')}</section>`}catch(x){console.error(x);toast('The blank forms could not be added. Check your connection and try again.')}
      if(!h){toast('Tick at least one form to print');return}await out(h,fname('Day Packet',d));markPrinted(d,fs)},
    async binder(){let h='';for(const [k] of FORMS)h+=formHTML(k,day,'generic',1);await out(wrapStyle(h),fname('Blank Set Forms'))},
    // Casting's Background print is this same sheet, one page or more for each of the days
    skinsSrc(days){return (days&&days.length?days:[null]).map(d=>prSkins(d,'blank')).join('')},
    // for the DPR, the hub and tests
    // the Day Tracker's Cut: one take into this day's log (number, start, length); the script supervisor completes it here
    canLog:()=>GroveTakes.can(),diffs:diffsOf,
    // the open Differences in words, in shooting order (the DPR lists them before a signature)
    difList(d){const D=diffsOf(d);const N={to:'Tracker Only',po:'Paper Only',t:'Times Differ',c:'Circle Differs',s:'Shot Differs'};const out=[],s=new Set();for(const t of rec(d).takes)for(const x of D[t.id]||[]){if(x.k==='s'){if(s.has(x.ps))continue;s.add(x.ps)}out.push(`${shotNm(t)} · Take ${t.n} · ${N[x.k]}`)}return out},difCount:d=>GroveTakes.count(diffsOf(d)),toConfirm:d=>toConfirm(d),
    logTake(d,x){return GroveTakes.cut(d,x)},
    tracked:d=>tracked(d),state:()=>({day,contTab,camSel}),restore(s){if(!s)return;if(s.day!=null)day=+s.day;if(s.contTab)contTab=s.contTab;if(s.camSel)camSel=s.camSel},
    at(d,f){day=+d;if(f==='log')contTab='daily';else if(f==='cont')contTab='shots';GroveShell.tool('onset',PAGE[f])},
    feed,rec,getCfg:cfg,blocks,logRows,carryIn,LOGST,sound,eqItems,skinGroups,pcData:pc,
    async pages(f,how,d){if(d!=null)day=+d;return out(wrapStyle(formHTML(f,day,how||'blank',1)),'test',true)}};
  function wrapStyle(h){return h.replace(/<div class="osp"[^>]*>/,m=>m+pcss)}
  function parsePg(v){v=String(v).trim();let m=v.match(/^(\d+)\s+(\d)\/8$/);if(m)return (+m[1])*8+(+m[2]);m=v.match(/^(\d)\/8$/);if(m)return +m[1];if(/^\d+$/.test(v))return (+v)*8;return null}
  if(window.GroveGo&&GroveGo.view)GroveGo.view('onset','onset',()=>({day,contTab,camSel,locSel,incSel,unSc,unSh}),o=>{({day=day,contTab=contTab,camSel=camSel,locSel=locSel,incSel=incSel,unSc=unSc,unSh=unSh}=o)});
  window.GroveOnset=api;
})();
