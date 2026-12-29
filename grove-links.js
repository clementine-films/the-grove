/* The Grove · links that follow a rename, and nothing left behind by a cut or a delete (fix-1 1.5 = P10, 1.6 = P11).
   Most tools point at a place, a role or a day by its name or number. When that name or number changes, every tool's
   saved records are walked here and their links moved with it, in the same Undo step as the change itself.
   - rename(kind, a, b): kind 'loc' (a location), 'dp' (a Featured Extra role), 'bg' (a Background tag).
     A link is: a value that is exactly the old name, an item of a list of names, a key of a map keyed by the name,
     a short key that ends with it ('loc:Orchard', 'F3|ph|Orchard', 'd:Regular'), and a record id that ends with it
     (clr~loc~Orchard, its signed copy clx~loc~Orchard, pbx~F3_ph_Orchard, pp~d<role>). The Schedule's own records
     (scenes, cast, locations, elements, days, shots) are moved by the Schedule itself.
   - days(map): a shoot day deleted on the Board. map[old] = new day number, or null for the day that went.
     Every per-day record (call sheet, travel, DPR, payments, On-Set Paperwork, Day Tracker, map, cash, sends) moves to
     its new number; the deleted day's own records go (Undo brings them back). Per-day marks inside records follow too. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle&&GroveBoard.handle();
  const clone=o=>JSON.parse(JSON.stringify(o));
  // the Schedule's own records: it moves them itself, from its working copy
  const OWN=new Set(['scene','script','day','cast','loc','el','shot','ver','board','sched','seq','gear','link','sdsrc','ppg','ppo','castwas']);

  // ---------- names
  
  // a string that names it: the name itself, or a short key ending in it
  function tok(s,a,b,pre){if(typeof s!=='string')return null;if(s===a)return b;
    for(const p of pre||[]){if(s===p+a)return p+b}
    if(pre&&pre.set&&s.endsWith('@'+a))return s.slice(0,s.length-a.length)+b;
    for(const sep of ['|',':']){if(s.endsWith(sep+a)){const head=s.slice(0,s.length-a.length-1);if(head&&head.length<=40&&!/\s/.test(head.replace(/\|[^|]*$/,'')))return head+sep+b}}
    if(s.includes('|')&&s.endsWith(' · '+a))return s.slice(0,s.length-a.length)+b;
    return null}
  // walk a record's data in place; returns how many links moved
  function walk(o,a,b,pre){let n=0;
    if(Array.isArray(o)){for(let i=0;i<o.length;i++){const v=o[i];const t=tok(v,a,b,pre);if(t!=null){o[i]=t;n++}else if(v&&typeof v==='object')n+=walk(v,a,b,pre)}return n}
    if(!o||typeof o!=='object')return 0;
    const ks=Object.keys(o);let rekey=false;for(const k of ks)if(tok(k,a,b,pre)!=null)rekey=true;
    if(rekey){const tmp={};for(const k of ks){const nk=tok(k,a,b,pre);const key=nk!=null?nk:k;if(nk!=null)n++;
        // a map that already holds the new name keeps what's there, filling in only what it lacks
        if(nk!=null&&Object.prototype.hasOwnProperty.call(tmp,key)&&tmp[key]&&typeof tmp[key]==='object'&&o[k]&&typeof o[k]==='object')tmp[key]=Object.assign({},o[k],tmp[key]);
        else if(!(nk==null&&Object.prototype.hasOwnProperty.call(tmp,key)))tmp[key]=o[k]}
      for(const k of ks)delete o[k];Object.assign(o,tmp)}
    for(const k of Object.keys(o)){const v=o[k];const t=tok(v,a,b,pre);if(t!=null){o[k]=t;n++}else if(v&&typeof v==='object')n+=walk(v,a,b,pre)}
    return n}
  // a record id that ends with the name, written the way that kind of id writes it: after '~' encoded (clr~loc~Farm%20House),
  // after '_' with its spaces and marks as '_' (pbx~F3_ph_Farm_House, pp~d…), after ':' or '|' as typed (nyf~la:Farm House)
  function idTo(id,a,b){const enc=x=>encodeURIComponent(String(x)).replace(/\./g,'%2E'),und=x=>String(x).replace(/[^a-z0-9]+/gi,'_'),undl=x=>String(x).toLowerCase().replace(/[^a-z0-9]+/g,'_'),raw=x=>String(x);
    const ways=[['~',enc],['~',x=>encodeURIComponent(String(x))],['_',und],['_',undl],[':',raw],['|',raw]];
    for(const [sep,f] of ways){const fa=f(a);if(fa&&id.endsWith(sep+fa)&&id.length>fa.length+1)return id.slice(0,id.length-fa.length)+f(b)}return null}
  const asMove=(h,fn)=>h.moving?h.moving(fn):fn();
  // one record to its new id. A file whose contents are still arriving moves when they're here: an empty copy must never take its place
  function mvRec(h,p,q){const r=h.get(p);if(!r||h.get(q))return 0;const go=x=>{if(h.get(q))return;h.put(q,{t:x.t,ar:x.ar,w:x.w,d:clone(x.d)});asMove(h,()=>h.remove(p))};if(r._parts&&h.whenIn)h.whenIn(p,go);else go(r);return 1}
  function moveRec(h,r,nid,d){if(nid&&nid!==r.id){if(h.get(nid))return false;h.put(nid,{t:r.t,ar:r.ar,w:r.w,d});asMove(h,()=>h.remove(r.id))}else h.put(r.id,{t:r.t,ar:r.ar,w:r.w,d});return true}
  // sensitive records (contacts, pay, money) keyed by the same id move with it
  function moveSens(h,from,to){try{const d=h.sens(from);if(d==null||!h._sens.has(from))return;const k=h._sens.get(from).k;if(h.sens(to)==null){h.sensPut(to,k,clone(d));h.sensPut(from,k,{})}}catch(x){}}

  /* rename(kind,a,b): every tool's records follow. Returns the number of records changed. */
  function rename(kind,a,b,opt){a=String(a||'');b=String(b||'');if(!a||!b||a===b)return 0;const h=H();if(!h)return 0;opt=opt||{};
    const pre=kind==='dp'?['d:']:kind==='bg'?['b:']:[];
    let n=0;
    for(const r of h.all()){if(OWN.has(r.t))continue;if(opt.only&&!opt.only(r))continue;
      if(r._parts&&h.whenIn){h.whenIn(r.id,()=>rename(kind,a,b,{only:x=>x.id===r.id}));continue}
      const d=clone(r.d==null?null:r.d);
      let c=d&&typeof d==='object'?walk(d,a,b,pre):0;
      // Featured Extra people, their releases and signed copies are filed under the role
      let nid=null;if(kind==='loc'||kind==='dp'||kind==='bg'){nid=idTo(r.id,a,b)}
      if(kind==='dp'&&r.t==='pp'&&d&&d.kind==='dp'&&d.role===b)nid=nid||('pp~d'+b.toLowerCase().replace(/[^a-z0-9]+/g,'_'));
      if(!c&&!nid)continue;
      if(moveRec(h,r,nid,d)){n++;if(nid&&nid!==r.id)moveSens(h,r.id,nid)}}
    if(kind==='dp'){// the person's id is made from the role: their release and its signed copy go with them
      const from='pp~d'+a.toLowerCase().replace(/[^a-z0-9]+/g,'_'),to='pp~d'+b.toLowerCase().replace(/[^a-z0-9]+/g,'_');
      for(const [p,q] of [['clr~'+from,'clr~'+to],['clx~'+from,'clx~'+to],['clm~'+from,'clm~'+to],['cla~'+from,'cla~'+to]]){n+=mvRec(h,p,q)}
      moveSens(h,from,to);if(window.GroveGone&&!opt.only)GroveGone.moved(from,to)}
    return n}

  /* Board banners name places in their words (COMPANY MOVE: Orchard → Farm Stand) */
  function bannerWords(a,b){if(typeof BOARD==='undefined')return;const re=new RegExp('(^|[\\s:→>,·(])'+a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=$|[\\s,·)→<])','g');
    for(const d in BOARD)for(const r of BOARD[d]||[])if(r.t!=='STRIP'&&typeof r.label==='string'&&/MOVE/i.test(r.label))r.label=r.label.replace(re,(m,p)=>p+b)}
  /* Travel legs are filed by both ends' names, in lower case */
  function legs(a,b){const h=H();const r=h&&h.get('legs');if(!r||!r.d)return;const al=a.toLowerCase(),bl=b.toLowerCase();const d=clone(r.d);let n=0;
    const fix=o=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){const v=o[k];if(typeof k==='string'&&k.includes('→')){const m=/^(.*?)→(.*?)(·.*)?$/.exec(k);if(m&&(m[1]===al||m[2]===al)){const nk=(m[1]===al?bl:m[1])+'→'+(m[2]===al?bl:m[2])+(m[3]||'');delete o[k];if(!o[nk])o[nk]=v;n++;
            if(v&&typeof v==='object'){if(v.a===a)v.a=b;if(v.b===a)v.b=b}continue}}
        if(v&&typeof v==='object')fix(v)}};fix(d);if(n)h.put('legs',{t:r.t,ar:r.ar,w:r.w,d})}

  /* a location renamed (Locations › Name, or the Schedule's location panel) */
  function loc(a,b){const h=H();if(!h)return 0;willMove('loc~'+encodeURIComponent(a).replace(/\./g,'%2E'));let n=rename('loc',a,b);try{if(window.GroveCosts)GroveCosts.renamed(a,b)}catch(x){}
    try{legs(a,b)}catch(x){}
    try{if(typeof SEQ!=='undefined'&&SEQ)walk(SEQ.pwr||{},a,b,[])}catch(x){}
    try{bannerWords(a,b)}catch(x){}
    // the location's own record written by an older path under its plain name would bring the old name back
    for(const r of h.all('loc'))if(r.d&&r.d.k===a&&r.id!=='loc~'+encodeURIComponent(a).replace(/\./g,'%2E'))asMove(h,()=>h.remove(r.id));
    return n}

  /* a set renamed in the script (every scene of it): its Scouting candidates and lock, its element and requirements in the Brief,
     its fit answers and its name on the map follow */
  function set(a,b){a=String(a||'');b=String(b||'');const h=H();if(!h||!a||!b||a===b)return 0;const pre=['set:'];pre.set=1;let n=0;const tc=x=>x.toLowerCase().replace(/(^|[\s(\/&-])([a-z])/g,(m,p,q)=>p+q.toUpperCase());
    for(const r of h.all()){if(!['scand','phb','tmap','tscout','scoutcfg'].includes(r.t))continue;const d=clone(r.d||{});let c=0;
      if(r.t==='phb')for(const x of d.el||[])if(x&&x.src==='set:'+a&&String(x.n||'').toLowerCase()===a.toLowerCase()){x.n=tc(b);c++}
      c+=walk(d,a,b,pre);if(c){h.put(r.id,{t:r.t,ar:r.ar,w:r.w,d});n++}}
    return n}

  // ---------- days
  const DAYREC=['cs','trv','dpr','os','osk','tkl','live','tmap','bbh','phsend'];
  const DAYSENS=['dprpay','bbh'];
  /* map: {oldDay: newDay | null}. Records first gather what they hold, then land on their new numbers (a run of days
     shifting down by one never lands on itself). */
  // "2, 4–6" typed by hand: each day moves; a range keeps its ends (an end that went is its neighbour)
  function mapDayText(t,mv){return String(t).split(/\s*,\s*/).filter(Boolean).map(x=>{const m=/^(\d+)\s*[-–]\s*(\d+)$/.exec(x);if(m){let a=mv(+m[1]),b=mv(+m[2]);if(a==null)a=mv(+m[1]+1);if(b==null)b=mv(+m[2]-1);if(a==null||b==null||a>b)return null;return a===b?String(a):a+'–'+b}
    return /^\d+$/.test(x)?(mv(+x)==null?null:String(mv(+x))):x}).filter(x=>x!=null).join(', ')}
  function days(map){const h=H();if(!h)return 0;const mv=k=>Object.prototype.hasOwnProperty.call(map,k)?map[k]:+k;let n=0;
    const moving=[];for(const r of h.all()){const m=/^([a-z]+)~(\d+)$/.exec(r.id);if(!m||!DAYREC.includes(m[1]))continue;const to=mv(m[2]);if(to===+m[2])continue;moving.push([r,m[1],to])}
    const keep=moving.map(([r,p,to])=>[{t:r.t,ar:r.ar,w:r.w,d:clone(r.d)},p,to,r.id]);
    for(const [,,to,id] of keep){if(to==null)h.remove(id);else asMove(h,()=>h.remove(id));n++}
    for(const [o,p,to] of keep)if(to!=null)h.put(p+'~'+to,o);
    // money kept per day (payments on a DPR, a day's cash)
    for(const p of DAYSENS){const got=[];for(const id of [...(h._sens||new Map()).keys()]){const m=new RegExp('^'+p+'~(\\d+)$').exec(id);if(!m)continue;const to=mv(m[1]);if(to===+m[1])continue;got.push([id,to,h._sens.get(id)])}
      for(const [id,,x] of got)try{h.sensPut(id,x.k,{})}catch(e){}
      for(const [,to,x] of got)if(to!=null)try{h.sensPut(p+'~'+to,x.k,clone(x.d))}catch(e){}}
    // marks inside records that name a day
    for(const r of h.all()){const d=clone(r.d||{});let c=0;
      if(r.t==='nd'&&d.ready&&typeof d.ready==='object'){const o={};for(const k in d.ready){const t=mv(k);if(t==null){c++;continue}if(t!==+k)c++;o[t]=d.ready[k]}if(c)d.ready=o}
      if(r.t==='nd'&&typeof d.days==='string'&&/\d/.test(d.days)&&!/^all$/i.test(d.days.trim())){const s=mapDayText(d.days,mv);if(s!==d.days){d.days=s;c++}}
      if(r.t==='rem'&&d.when&&d.when.k==='days'&&Array.isArray(d.when.v)){const v=d.when.v.map(Number).map(x=>mv(x)).filter(x=>x!=null);if(JSON.stringify(v)!==JSON.stringify(d.when.v)){d.when=Object.assign({},d.when,{v});c++}}
      if(r.t==='clear'){for(const f of ['post','cp'])if(d[f]&&typeof d[f]==='object'){const o={};let cc=0;for(const k in d[f]){const K=/^(\d+)(\|.*)?$/.exec(k);if(!K){o[k]=d[f][k];continue}const t=mv(K[1]);if(t!==+K[1])cc++;if(t!=null)o[t+(K[2]||'')]=d[f][k]}if(cc){d[f]=o;c+=cc}}}
      if((r.t==='clr'||r.t==='clp')&&typeof d.days==='string'&&/\d/.test(d.days)){const s=mapDayText(d.days,mv);if(s!==d.days){d.days=s;c++}}
      if(r.t==='gear'||OWN.has(r.t))continue;
      if(c){h.put(r.id,{t:r.t,ar:r.ar,w:r.w,d});n++}}
    return n}

  /* The Sequencer's own copy (part of the Schedule's state) follows a deleted day: its days, revisions, the order it
     last agreed with the Schedule, rules and accepted results. A shot that sat only on the deleted day goes back to
     unscheduled; its lines in the shooting order go with the day. */
  function seqDays(map){if(typeof SEQ==='undefined'||!SEQ)return;const mv=k=>Object.prototype.hasOwnProperty.call(map,k)?map[k]:+k;
    const rk=o=>{if(!o||typeof o!=='object')return o;const out={};for(const k of Object.keys(o).sort((x,y)=>(+x)-(+y))){if(!/^\d+$/.test(k)){out[k]=o[k];continue}const t=mv(k);if(t!=null)out[t]=o[k]}return out};
    SEQ.days=rk(SEQ.days||{});if(SEQ.rev)SEQ.rev=rk(SEQ.rev);if(SEQ.lastO)SEQ.lastO=rk(SEQ.lastO);if(window.eqDayMap)eqDayMap(rk);
    for(const sc in SEQ.base||{}){const v=SEQ.base[sc];if(/^\d+$/.test(String(v))){const t=mv(v);SEQ.base[sc]=t==null?'bone':String(t)}}
    for(const k in SEQ.bp||{}){const t=mv(SEQ.bp[k]);if(t==null)delete SEQ.bp[k];else SEQ.bp[k]=String(t)}for(const d in SEQ.days)for(const r of SEQ.days[d].rows||[])if(r.mv!=null){const t=mv(r.mv);if(t==null)delete r.mv;else r.mv=t}
    for(const r of SEQ.rules||[])if(r.day!=null&&/^\d+$/.test(String(r.day))){const t=mv(r.day);if(t==null)r.on=false;else r.day=t}
    for(const k in SEQ.acc||{}){SEQ.acc[k]=(SEQ.acc[k]||[]).map(d=>d===0?0:mv(d)).filter(d=>d!=null);if(!SEQ.acc[k].length)delete SEQ.acc[k]}
    for(const k in SEQ.owed||{}){const o=SEQ.owed[k];if(o&&o.d!=null){const t=mv(o.d);if(t==null)delete SEQ.owed[k];else o.d=t}if(o&&o.to!=null&&/^\d+$/.test(String(o.to))){const t=mv(o.to);if(t==null)delete SEQ.owed[k];else o.to=t}}
    for(const k in SEQ.inc||{}){}  // waiting moves are worked out again from where the shots are
    try{if(typeof P!=='undefined'&&P&&P.acc)for(const k in P.acc){P.acc[k]=(P.acc[k]||[]).map(d=>d===0?0:mv(d)).filter(d=>d!=null);if(!P.acc[k].length)delete P.acc[k]}}catch(x){}
    // the cover set names the later day it came from
    try{for(const d in DAYS)for(const c of (DAYS[d]&&DAYS[d].cover)||[])if(c.d0!=null){const t=mv(c.d0);if(t!=null)c.d0=t}}catch(x){}}

  /* ---------- 1.6: a scene leaving the production takes its pieces with it. Called by the Schedule when a scene is removed
     (cut from the script, "Remove scene and its shots", deleted). ids = the scene's shot ids. */
  function sceneGone(sc,ids){sc=String(sc);const h=H();ids=new Set((ids||[]).map(String));
    // its lines in every shooting order and every kept revision
    try{if(typeof SEQ!=='undefined'&&SEQ){for(const d in SEQ.days||{}){const sd=SEQ.days[d];if(sd&&sd.rows)sd.rows=sd.rows.filter(r=>r.t==='BAN'||!ids.has(String(r.id)))}
        for(const k of ['base','inc','wait','pos','lastP'])if(SEQ[k])delete SEQ[k][sc];
        for(const id of ids){if(SEQ.owed)for(const k in SEQ.owed)if(k===id||k.startsWith(id+'|'))delete SEQ.owed[k]}}}catch(x){}
    if(!h)return;const gone=[];
    for(const r of h.all()){const d=clone(r.d||{});let c=0;
      // needs typed against this scene come off it; a need left with no scene, element or day is cut (its cost leaves the budget)
      if(r.t==='nd'&&!d.el&&d.sc!=null){const L=scNums(d.sc);if(L.includes(sc)){const left=L.filter(x=>x!==sc);d.sc=left.join(', ');c++;if(!left.length&&!String(d.days||'').trim()&&!d.cut){d.cut=true;d.cutWhy='sc'}}}
      // a clearance for this scene alone goes, with its money, papers, cues and placement (GroveClear.purge)
      if(r.t==='clc'&&d.sc!=null&&String(d.sc)===sc&&!d.el){gone.push(r.id);continue}
      // a Day Tracker plan that lists its shots, for shots not yet started there (what was shot stays as the day's record)
      if(r.t==='live'){const st=d.st||{};for(const k of ['sh','tk']){if(d[k])for(const id of Object.keys(d[k]))if(ids.has(id)&&!st[id]){delete d[k][id];c++}}
        if(Array.isArray(d.rows)){const L=d.rows.filter(x=>!(x&&typeof x==='object'&&ids.has(String(x.id||''))&&!st[String(x.id)]));if(L.length!==d.rows.length){d.rows=L;c++}}}
      if(c)h.put(r.id,{t:r.t,ar:r.ar,w:r.w,d})}
    for(const id of gone)try{if(window.GroveClear&&GroveClear.purge)GroveClear.purge(id);else h.remove(id)}catch(x){}}

  /* a scene renumbered (Script Desk renumbers, a draft re-numbers): the day's paperwork and the needs and clearances typed
     against its number follow it. The Schedule moves its strip, shots and script itself. */
  function sceneRen(a,b){return sceneMap({[String(a)]:String(b)})}
  // several at once ({old: new}), each from its own old number: 2 → 3 and 3 → 4 never run into each other
  function sceneMap(M){const h=H();if(!h)return 0;for(const k of Object.keys(M))if(M[k]===k)delete M[k];if(!Object.keys(M).length)return 0;let n=0;
    const to=v=>Object.prototype.hasOwnProperty.call(M,String(v))?M[String(v)]:null;const uniq=L=>L.filter((x,j)=>L.findIndex(y=>String(y)===String(x))===j);
    const fixSc=o=>{let c=0;if(Array.isArray(o)){o.forEach(x=>{if(x&&typeof x==='object')c+=fixSc(x)});return c}if(!o||typeof o!=='object')return 0;
      for(const k of Object.keys(o)){const v=o[k];if(k==='sc'&&v!=null&&typeof v!=='object'){const b=to(v);if(b!=null){o[k]=typeof v==='number'&&String(+b)===b?+b:b;c++}}
        // a list of scene numbers (the Brief's elements)
        else if(k==='sc'&&Array.isArray(v)&&v.every(x=>x==null||typeof x!=='object')){if(v.some(x=>to(x)!=null)){o[k]=uniq(v.map(x=>to(x)!=null?to(x):x));c++}}
        else if(v&&typeof v==='object')c+=fixSc(v)}return c};
    // a map keyed by scene (pfx: "scene|something"); a scene the other already has something for keeps its own
    const rk=(m,pfx)=>{if(!m||typeof m!=='object'||Array.isArray(m))return 0;const ks=Object.keys(m);const nk=k=>{if(to(k)!=null)return to(k);if(pfx){const i=k.indexOf('|');if(i>0&&to(k.slice(0,i))!=null)return to(k.slice(0,i))+k.slice(i)}return null};
      const mv=ks.filter(k=>nk(k)!=null);if(!mv.length)return 0;const out={};for(const k of ks)if(nk(k)==null)out[k]=m[k];let c=0;for(const k of mv){const q=nk(k);if(!(q in out)){out[q]=m[k];c++}else out[k]=m[k]}
      for(const k of ks)delete m[k];Object.assign(m,out);return c};
    const T=['os','tkl','dpr','live','nd','clc','phb','prio','sb','sbp','pvfx','pcut','padr'];
    for(const r of h.all()){if(!T.includes(r.t))continue;const d=clone(r.d||{});let c=0;
      if(r.t==='nd'||r.t==='clc'){if(d.sc!=null&&!(r.t==='nd'&&d.el)){const L=scNums(d.sc);if(L.some(x=>to(x)!=null)){d.sc=uniq(L.map(x=>to(x)!=null?to(x):x)).join(', ');c++}}}
      else{c+=fixSc(d);if(r.t==='dpr'||r.t==='sb')c+=rk(d.sc);if(r.t==='phb')c+=rk(d.sw);if(r.t==='prio')c+=rk(d.fb);if(r.t==='os'){c+=rk(d.log)+rk(d.chars,true)}}
      if(c){h.put(r.id,{t:r.t,ar:r.ar,w:r.w,d});n++}}
    return n}

  /* budget lines that came from something deleted (a need's Incoming line, a clearance's allowance), in every version
     that isn't locked; a locked version stays as it was locked */
  async function budgetDrop(test){const h=H();if(!h||!h.sensCan||!h.sensCan('money','e'))return 0;try{await h.sensLoad('money')}catch(x){}
    const b=h.sens('bb');const vers=(b&&b.vers)||[{id:'v1'}];let n=0;
    for(const v of vers){if(v.locked)continue;const L=h.sens('bbl~'+v.id);if(!L||!L.A)continue;const o=clone(L);let c=0;
      for(const a in o.A){const keep=[];for(const r of o.A[a]||[]){if(test(r)){c++;continue}
          if(Array.isArray(r.sub)&&r.sub.length){const s0=r.sub.length;r.sub=r.sub.filter(z=>!test(z));c+=s0-r.sub.length;if(!r.sub.length&&r.ndl){c++;continue}}keep.push(r)}
        o.A[a]=keep}
      if(c){h.sensPut('bbl~'+v.id,'money',o);n+=c}}
    try{if(n&&window.GroveBB&&GroveBB.render2)GroveBB.render2()}catch(x){}
    return n}
  /* the Expenses ledger's entries made from something deleted (a need's purchase, its vendor payment) */
  async function ledgerDrop(exIds,vpIds){const h=H();if(!h||!h.sensCan||!h.sensCan('money','e'))return 0;try{await h.sensLoad('money')}catch(x){}
    const x=h.sens('bbx');if(!x)return 0;const o=clone(x);const E=new Set(exIds.filter(Boolean)),V=new Set(vpIds.filter(Boolean));const n0=(o.ex||[]).length+(o.vp||[]).length;
    o.ex=(o.ex||[]).filter(z=>!E.has(z.id));o.vp=(o.vp||[]).filter(z=>!V.has(z.id));const n=n0-o.ex.length-o.vp.length;if(n)h.sensPut('bbx','money',o);return n}

  /* an element renamed (here, or in Script Desk): the roles made from its words follow */
  const ROLEREC=new Set(['pp','cand','cses','castcfg','clr','ifq','cast']);
  function elRenamed(e,was){if(!e||!was)return;const q=e.qty>1?' ('+e.qty+')':'';const R=(k,a,b)=>rename(k,a,b,{only:r=>ROLEREC.has(r.t)});
    if(e.cat==='Featured Extras'){try{dpRen(was,e.name)}catch(x){}R('dp',was,e.name);if(window.GroveGone)GroveGone.moved(GroveGone.did(was),GroveGone.did(e.name));if(q)R('dp',was+q,e.name+q)}
    if(e.cat==='Background'){const U=x=>String(x).toUpperCase();R('bg',U(was),U(e.name));if(q)R('bg',U(was+q),U(e.name+q));R('bg',was,e.name)}}

  /* a cast member re-tagged as a Featured Extra (Script Desk or a new draft): their person record, contacts, release and its
     signed copy become the Featured Extra's, so Casting, People and Clearances keep them */
  function castToDp(ck,role){const from='pp~c'+String(ck).replace(/[^A-Za-z0-9]/g,'_'),to='pp~d'+String(role).toLowerCase().replace(/[^a-z0-9]+/g,'_');personMove(from,to,{kind:'dp',role},['ck'],'c:'+ck,'d:'+role);
    keyed('cast',ck,'dp',role,'c'+ck,'d'+role,'c:'+ck,'r:'+role)}
  /* and back: a Featured Extras role that is Cast now (Hired As, or a character moved in Script Desk) */
  function dpToCast(role,ck){const from='pp~d'+String(role).toLowerCase().replace(/[^a-z0-9]+/g,'_'),to='pp~c'+String(ck).replace(/[^A-Za-z0-9]/g,'_');personMove(from,to,{kind:'cast',ck:String(ck)},['role'],'d:'+role,'c:'+ck);
    keyed('dp',role,'cast',ck,'d'+role,'c'+ck,'r:'+role,'c:'+ck)}
  // the person record, contacts, release, agreement and signed copies, and everything filed under the person's id or the casting role
  function personMove(from,to,add,drop,ra,rb){const h=H();if(!h)return;
    const p=h.get(from);if(p&&!h.get(to)){const d=Object.assign({},clone(p.d||{}),add);for(const k of drop)delete d[k];h.put(to,{t:p.t,ar:p.ar,w:p.w,d});asMove(h,()=>h.remove(from));moveSens(h,from,to)}
    if(window.GroveGone)GroveGone.moved(from,to);
    for(const x of ['clr~','clx~','clm~','cla~']){mvRec(h,x+from,x+to)}
    rename('id',from,to);rename('id',ra,rb,{only:r=>r.t==='cand'||r.t==='cses'||r.t==='castcfg'})}
  // the call sheet's typed times, the DPR's lines and reminders, each keyed its own way
  function keyed(f0,k0,f1,k1,da,db,ma,mb){const h=H();if(!h)return;
    for(const r of h.all('cs')){const d=clone(r.d||{});const v=(d[f0]||{})[k0];if(v==null)continue;delete d[f0][k0];d[f1]=d[f1]||{};if(d[f1][k1]==null)d[f1][k1]=v;h.put(r.id,{t:r.t,ar:r.ar,w:r.w,d})}
    rename('id',da,db,{only:r=>r.t==='dpr'});rename('id',ma,mb,{only:r=>/^rem/.test(r.t)})}

  // ids the Schedule will drop on its next save because they moved (a renamed location's own record)
  const MOVED=new Map();const willMove=id=>MOVED.set(id,Date.now()+60000);const moved=id=>{const t=MOVED.get(id);if(t&&t>Date.now()){MOVED.delete(id);return true}MOVED.delete(id);return false};

  window.GroveLinks={mvRec,moveSens,asMove,set,moved,willMove,castToDp,dpToCast,elRenamed,budgetDrop,ledgerDrop,sceneRen,sceneMap,rename,loc,days,seqDays,sceneGone,walk,tok,idTo};
})();
