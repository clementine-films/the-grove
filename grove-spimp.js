/* The Grove · Shot Plot setups → Light IDs and fixture rows (Part 5, agreed Dec 4; built Dec 11; link logic G1, Dec 23).
   Shot Plot writes each linked plan's setups into the production (sp~<key>, see grove-spdia.js); since shotplot-v15 every
   setup also carries lt (its lights), sx (its shots) and tn (turnaround).
   - First import only when asked: Lighting Plan › "Import From Shot Plot". Each setup becomes a Light ID (a new letter,
     or one it was built for / named after, or any Light ID picked in the list). Rows already here: Keep (as it opens),
     Add Beside or Replace. After that the plan is LIVE.
   - Shots are never made here. A shot made in Shot Plot waits in the Shot List's Suggested group (grove-suggest.js); one the
     Shot List already has goes on the Light ID and is linked, as Send links it. After the import a shot is known by its
     link or by Shot Plot's id for it (x.spx), never by its letter.
   - Live: a later change in Shot Plot applies by itself, except when it touches a shot already in a day's shooting order,
     fixture rows typed or edited here, or would leave a Light ID with no rows: those wait as one card per Light ID with
     Accept · Deny · Ignore · Review Shot Plot. New setups come in as new Light IDs. A setup removed in Shot Plot always
     waits (Accept takes the Light ID out). Nothing stays marked once decided.
   - Before an import too: a sent shot moved to another Light ID in Shot Plot moves here; in a shooting order it waits.
   - Turnaround is one mark: turning it on or off in Shot Plot sets it here at once, whatever else is waiting.
   - Picking a diagram (grove-spdia.js) never changes fixture rows; rows come only from here. Images are never attached
     unless ticked in the import.
   SEQ.spl[key] = {on, at, out:[setup ids left out]}.
   SEQ.sgo["<key>~<setup>"] = 1: its Light ID was deleted here, so it doesn't come back by itself.
   SEQ.sgt["<key>~<setup>"] = 0 / 1: the setup's Turnaround as last seen.
   SEQ.key[L].sp = {key, su, name, sc, rf, gf, shs, ign, mix, den}
     rf = Shot Plot's fixtures last taken or seen · gf = the rows from Shot Plot right after they were taken (null = rows
     made here, never replaced without a card) · shs = Shot Plot's shots last taken or seen, by its ids (before Dec 23:
     "SC|SH") · mix = Add Beside: the rows from Shot Plot carry fsp, the others are The Grove's own and are never touched ·
     (Dec 24, rec 60: every imported plan is mix now) · pv = Shot Plot's rows as last taken or seen: only a row Shot Plot has
     changed since is asked about · no = lines denied while others of the same change still wait · ign = the change Ignore was
     pressed on (a later change asks again) ·
     den {<Shot Plot shot id>: the Light ID it was on when its move here was denied}. x.spd / x.spi: the same for a plan
     that isn't imported (denied / ignored).
   LIGHTS AND GEAR (G2, Dec 25; every field is in HANDOFF.md, "G2, LIGHTS AND GEAR"). Since shotplot-v23 a light carries its id and,
   when it was placed from a row here, that row's (rid). A setup whose lights have no id was sent before that: it is left alone.
   - A fixture typed here has a lasting id (fix[].id). It waits in Shot Plot's To Place until it's placed. Then the unit on the plan is
     its home: the row here carries rid, shows the plan's values and can't be typed over. No card asks about it. What it held is
     kept in k.hold[id] = {q how many in all, pn how many are placed, un their numbers, o the plan's old name for it, gx, r the row}.
     Take the light off the plan and the row is back as it was.
   - A row from the plan: un its units' numbers, ids their ids, x {df fl fr bn bk cir h att dr bm lns}, fix[].nm the name to show,
     fix[].w the real draw, fix[].bat on battery. These never ask; the plan's rows are compared as before, by the old fields.
   - k.rs what changes from the setup before · k.pre its Pre-Rig units, also on each day it shoots (SEQ.days[d].pre) ·
     SEQ.sgn["<key>~<setup>"] = 1: natural light because the plan says so · x.gsp on a shot = the lights drawn for that shot alone,
     which are its G&E and never the Light ID's. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const canEdit=()=>{const h=H();return !h||h.canEdit(['seq'])};
  const SPD=()=>window.GroveSPD;
  const links=()=>SPD()?SPD().links():[];
  const idx=k=>SPD()?SPD().idx(k):null;
  const spl=()=>SEQ.spl||(SEQ.spl={});
  const hash=s=>{let h=0x811c9dc5;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return (h>>>0).toString(36)};
  const U=v=>String(v==null?'':v).trim().toUpperCase();

  // ---- Shot Plot's lights as fixture rows
  const hasLt=su=>Array.isArray(su.lt);
  // two records are the same whatever order their fields were saved in
  const J=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,q)=>{a[q]=v[q];return a},{}):v),XF=['df','fl','fr','bn','bk','cir','h','att','dr','bm','lns'];
  const nameOf=l=>l.nm||l.ty||l.n;
  // one light as a row, with everything the plan knows about it
  function row1(l){const dim=[l.int!=null&&l.int!==100?Math.round(l.int)+'%':'',l.k?l.k+'K':''].filter(Boolean).join(' · ');
    const f={n:l.n,q:1},r={role:l.role?[l.role]:[],fix:[f],grip:l.mod?[l.mod]:[],gel:l.gel?[l.gel]:[],dim,mount:l.mt||'',pwr:''};
    if(!l.id)return r;if(nameOf(l)!==l.n)f.nm=nameOf(l);if(l.bt)f.bat=1;const w=+(l.dw!=null?l.dw:l.w)||0;if(w)f.w=w;
    const x={};for(const k of XF)if(l[k]!=null&&l[k]!=='')x[k]=l[k];if(Object.keys(x).length)r.x=x;r.un=l.un?[l.un]:[];r.ids=[l.id];return r}
  // lights that are the same in every way are one row, with the list of its units
  const alike=r=>J([r.role,(r.fix||[]).map(f=>[f.n,f.nm,f.bat,f.w]),r.grip,r.gel,r.dim,r.mount,r.pwr||'',r.x]);
  function merge(R){const out=[];for(const r of R){const s=out.find(o=>alike(o)===alike(r));if(s){s.fix[0].q+=r.fix[0].q;if(r.ids){s.ids=(s.ids||[]).concat(r.ids);s.un=(s.un||[]).concat(r.un)}}else out.push(r)}return out}
  // k = the Light ID it is for: a light placed from one of its own rows is that row's (place, below), not a row from the plan
  function rowsOf(su,k,pw){const mine=k?liveIds(k):null;return merge((su.lt||[]).filter(l=>!(mine&&l.rid&&mine.has(l.rid))).map(l=>{const r=row1(l);if(pw)r.pwr=pw(l,r)||'';return r}))}
  // each unit's power source is The Grove's own: it stays with the unit, or with the row of the same light when that had no units yet
  function pwOf(rows){const I={},K={},N={};for(const r of rows||[]){if(r.ids&&r.ids.length)r.ids.forEach(i=>{I[i]=r.pwr||''});else if(r.pwr){K[bare(r)]=r.pwr;N[nm1(r)]=N[nm1(r)]||r.pwr}}return (l,r)=>l.id in I?I[l.id]:K[bare(r)]||N[l.n]||''}
  const empty=r=>!r||(!(r.role||[]).length&&!(r.fix||[]).length&&!(r.grip||[]).length&&!(r.gel||[]).length&&!r.dim&&!r.mount);
  // rows are compared by the fields every version of Shot Plot sends. Rows that differ only in the newer ones count as one here
  const bare=r=>J([r.role||[],(r.fix||[]).map(f=>f.n),r.grip||[],r.gel||[],r.dim||'',r.mount||'']);
  function groups(rows){const out=[];for(const r of rows||[]){if(empty(r))continue;const b=bare(r),g=(r.fix||[]).length===1&&out.find(o=>o.b===b);if(g){g.row.fix[0].q+=+r.fix[0].q||1;g.M.push(r)}
      else out.push({b,M:[r],row:{role:r.role||[],fix:(r.fix||[]).map(f=>Object.assign({n:f.n,q:+f.q||1},f.nm?{nm:f.nm}:{})),grip:r.grip||[],gel:r.gel||[],dim:r.dim||'',mount:r.mount||''}})}return out}
  const norm=rows=>groups(rows).map(({row:r})=>[r.role,r.fix.map(f=>[f.n,f.q]),r.grip,r.gel,r.dim,r.mount]);
  // what Shot Plot's rows are, and the rows from there as they stand here. Older saves mixed the turnaround into both
  const rHash=(su,k)=>hash(JSON.stringify(norm(rowsOf(su,k))));
  const old2=rows=>[true,false].map(t=>hash(JSON.stringify(norm(rows))+'|'+t));
  const seenRows=(su,rf,k)=>rf!=null&&(rf===rHash(su,k)||old2(rowsOf(su,k)).includes(rf));
  const theirs=k=>k.sp&&k.sp.mix?(k.rows||[]).filter(r=>r.fsp):(k.rows||[]).filter(r=>!r.rid);
  const gHash=k=>hash(JSON.stringify(norm(theirs(k))));
  const sameRows=(k,gf)=>gf===gHash(k)||old2(theirs(k)).includes(gf);
  const handRows=k=>norm(k.rows).length>0;
  const drawn=su=>(su.lt||[]).length>0;// Shot Plot has at least one light in this setup
  const fixSum=rows=>{const n=norm(rows);return n.length?n.map(r=>r[1].map(([f,q])=>`${f} ×${q}`).join(', ')).filter(Boolean).join(' · ')||n.length+' row'+(n.length===1?'':'s'):'No fixtures'};

  // ---- scenes: by Script Desk's lasting id (sid here is sdi) first, then by number (GS8). k = the scene here;
  // k null = none of ours, why = the reason, alt = the scene that only shares its number
  const gNum=num=>{const w=U(num);return Object.keys(S).find(k=>U(k)===w)||null};
  const linkedX=(key,s,M)=>{const h=H(),g=s&&s.g;if(g&&h&&g.pid===h.id&&SEQ.shots[g.id])return SEQ.shots[g.id];if(!s||!s.id)return null;
    const x=M?M.get(s.id):Object.values(SEQ.shots).find(z=>z.spx===s.id&&(!z.spk||z.spk===key));return x&&(!x.spk||x.spk===key)?x:null};
  const byX=()=>{const M=new Map();for(const x of Object.values(SEQ.shots))if(x.spx)M.set(x.spx,x);return M};
  const words=t=>new Set(String(t||'').toLowerCase().replace(/['’]s\b/g,'').split(/[^a-z0-9]+/).filter(w=>w.length>2&&!/^(int|ext|the|and|day|night)$/.test(w)));
  const headOf=k=>[S[k].ie?String(S[k].ie).replace(/\.*$/,'.'):'',S[k].set||''].filter(Boolean).join(' ');
  function sameHead(head,k){const h=String(head||'').replace(/^\s*(INT|EXT|I\s*\/\s*E)\b\.?(\s*\/\s*(INT|EXT)\b\.?)?\s*/i,'').replace(/\s+[-–—]\s+[^-–—]*$/,'').trim();if(!h||/^LOCATION$/i.test(h))return true;const A=words(h),B=words((S[k].set||'')+' '+(S[k].loc||''));
    if(!A.size||!B.size)return true;for(const w of A)if(B.has(w))return true;return false}
  function sceneOf(key,sc){const id={};for(const k in S)if(S[k].sdi)id[S[k].sdi]=k;if(sc.sid&&id[sc.sid]!=null)return {k:id[sc.sid]};
    const n=String(sc.num),k=gNum(sc.num);if(k==null)return {k:null,why:`Scene ${n} Isn’t In This Production`};
    // the plan's scenes come from this script, and this one is another scene that has its number now
    const ix=idx(key),other=`Scene ${n} Here Is ${headOf(k)||'Another Scene'}`;if(sc.sid&&S[k].sdi&&ix&&ix.scenes.some(z=>z.sid&&id[z.sid]!=null))return {k:null,alt:k,why:other};
    const h=H(),known=(sc.setups||[]).some(su=>linkedL(key,su.id)||su.g&&h&&su.g.pid===h.id||(su.sx||[]).some(s=>linkedX(key,s)));
    return known||sameHead(sc.head,k)?{k}:{k:null,alt:k,why:other}}
  // a setup's shots as named here: sh = the letter without the scene's number
  function shotKeys(sc,su,g){const list=(su.sx||[]).length?su.sx:[];
    return list.map(s=>{const n=U(s.num),w=U(sc.num),wb=w.replace(/ PT \d+$/,''),gb=g&&typeof scBase==='function'?U(scBase(g)):wb;const b=[w,U(g),wb,gb].find(z=>z&&n.startsWith(z)&&n.length>z.length);return {sc:g||null,sh:b?n.slice(b.length):n,s}})}
  const findShot=(sc,sh)=>sc?Object.values(SEQ.shots).find(x=>String(x.sc)===String(sc)&&U(x.sh)===sh)||null:null;
  const days=x=>typeof seqSched==='function'?seqSched(x.id):[];
  // days a PERSON put the shot in the order. Since Dec 18 the Schedule fills the orders by itself (row.au), and a shot that is only
  // where the Schedule put it isn't a decision of anyone's, so it never holds up a live change. A day already being shot always counts.
  const begun=d=>{const h=H(),r=h&&h.get('live~'+d);return !!(r&&r.d&&Object.keys(r.d.st||{}).length)};
  const held=x=>Object.keys(SEQ.days||{}).filter(d=>(SEQ.days[d].rows||[]).some(r=>r.t==='SHOT'&&r.id===x.id&&(!r.au||begun(d)))).map(Number).sort((a,b)=>a-b);
  const dayTxt=ds=>ds.length?(ds.length>1?'Days ':'Day ')+ds.join(', '):'';
  function libAdd(rows,su){const lb=SEQ.lib||(SEQ.lib=lpLibDefault());lb.fix=lb.fix||{};
    for(const l of su.lt||[])if(l.n&&!(l.n in lb.fix))lb.fix[l.n]=+l.w||0;
    for(const r of rows){for(const k of ['role','grip','gel'])for(const v of r[k]||[])if(v&&!(lb[k]=lb[k]||[]).includes(v))lb[k].push(v)}}
  const seenNow=(k,su)=>{k.sp.rf=rHash(su,k);k.sp.pv=norm(rowsOf(su,k)).map(r=>JSON.stringify(r));delete k.sp.no};
  const some1=k=>{k.rows=(k.rows||[]).filter(r=>!empty(r)||r.pwr);if(!k.rows.length)k.rows=[{role:[],fix:[],grip:[],gel:[],dim:'',mount:'',pwr:''}]};
  // new rows keep the power source of the row they replace (same fixture)
  function setRows(k,su){const old=k.sp.mix?(k.rows||[]).filter(r=>r.fsp):k.rows||[];const rows=rowsOf(su,k,pwOf(old));
    const own=(k.rows||[]).filter(r=>r.rid||k.sp.mix&&!r.fsp&&!empty(r));rows.forEach(r=>{r.fsp=1});k.sp.mix=1;k.rows=own.concat(rows);some1(k);
    libAdd(rows,su);seenNow(k,su);k.sp.gf=gHash(k)}
  /* rec 60: what changed in Shot Plot's lights, row by row: [{id, k:'add'|'chg'|'rem', a: the row here, b: Shot Plot's}]. A row The
     Grove added is never in it, and neither is one that differs only because it was edited here */
  const rowKey=r=>JSON.stringify(norm([r])[0]||[]);function nm1(r){return ((r.fix||[])[0]||{}).n||''}
  function lines(k,su){const sp=k.sp,mem=new Map(),G=R=>groups(R).map(g=>{mem.set(g.row,g.M);return g.row});const pv=sp.pv?new Set(sp.pv):null,no=new Set(sp.no||[]);
    const all=(k.rows||[]).filter(r=>!empty(r)&&!r.rid),mix=!!sp.mix,B=G(rowsOf(su,k,pwOf(all))),A=G(mix?all.filter(r=>r.fsp):all),own=mix?all.filter(r=>!r.fsp):[],typed=!mix&&sp.gf==null;
    const pairs=[],take=(b,t)=>{const i=A.findIndex(x=>t(x,b));if(i<0)return false;pairs.push([A[i],b]);A.splice(i,1);return true};let left=B;
    left=left.filter(b=>!take(b,(x,y)=>rowKey(x)===rowKey(y)));
    left=left.filter(b=>!take(b,(x,y)=>nm1(x)===nm1(y)&&JSON.stringify(x.role||[])===JSON.stringify(y.role||[])));left=left.filter(b=>!take(b,(x,y)=>nm1(x)===nm1(y)));
    const out=[];for(const [a,b] of pairs)if(rowKey(a)!==rowKey(b)&&!(pv&&pv.has(rowKey(b))))out.push({k:'chg',a,b});
    for(const b of left)if(!(pv&&pv.has(rowKey(b)))&&!own.some(o=>rowKey(o)===rowKey(b)))out.push({k:'add',b});
    if(!typed)for(const a of A){if(pv&&![...pv].some(p=>p===rowKey(a)||JSON.parse(p)[1].some(f=>f[0]===nm1(a))))continue;out.push({k:'rem',a})}
    out.forEach(o=>{o.am=mem.get(o.a)||[];o.bm=mem.get(o.b)||[];o.id=hash(o.k+'|'+(o.a?rowKey(o.a):'')+'|'+(o.b?rowKey(o.b):''))});return out.filter(o=>!no.has(o.id))}
  // the rows here get their marks once (from Shot Plot, or The Grove's own), then a line is taken by itself
  function marks(k){if(k.sp.mix)return;if(k.sp.gf!=null)for(const r of k.rows||[])if(!empty(r)&&!r.rid)r.fsp=1;k.sp.mix=1}
  function takeLine(k,o){marks(k);k.rows=k.rows||[];const at=k.rows.indexOf(o.am[0]),pw=o.am.some(r=>(r.ids||[]).length)?'':(o.am.find(r=>r.pwr)||{}).pwr||'',nw=o.bm.map(r=>Object.assign({},r,{pwr:r.pwr||pw,fsp:1}));
    k.rows=k.rows.filter(r=>!o.am.includes(r));if(o.k!=='rem')k.rows.splice(at<0?k.rows.length:at,0,...nw);some1(k)}
  function takeRows(k,su,hand){lines(k,su).forEach(o=>takeLine(k,o));marks(k);libAdd(rowsOf(su,k),su);seenNow(k,su);
    if(!hand||JSON.stringify(norm(theirs(k)).map(String).sort())===JSON.stringify(norm(rowsOf(su,k)).map(String).sort()))k.sp.gf=gHash(k)}
  const rowTxt=r=>{const f=(r.fix||[]).map(f=>`${f.nm||f.n} ×${+f.q||1}`).join(', ');return [(r.role||[]).join(', '),f,(r.grip||[]).join(', '),(r.gel||[]).join(', '),r.dim,r.mount].filter(Boolean).join(' · ')};
  // a shot put on a Light ID, with its G&E sorted out as anywhere else
  const toL=(x,L)=>{if(x.light===L)return;if(!L&&window.lpGiveBack)lpGiveBack(x);x.light=L;if(L){if(SEQ.noL)delete SEQ.noL[x.sc];if(window.lpTakeGE)lpTakeGE(L,[x.id])}};
  const gone=(key,su)=>!!(SEQ.sgo||{})[key+'~'+su];const ungone=(key,su)=>{if(SEQ.sgo)delete SEQ.sgo[key+'~'+su]};

  // ---- where each setup is now
  function setups(key){const ix=idx(key);if(!ix)return [];const out=[];for(const sc of ix.scenes)for(const su of sc.setups)out.push({key,sc,su});return out}
  const linkedL=(key,suId)=>Object.keys(SEQ.key).find(L=>{const s=SEQ.key[L].sp;return s&&s.key===key&&s.su===suId})||null;
  function nextLetters(n,taken){const used=new Set(Object.keys(SEQ.key).concat(taken||[]));const out=[];for(let i=0;i<26*27&&out.length<n;i++){const l=i<26?String.fromCharCode(65+i):String.fromCharCode(64+Math.floor(i/26))+String.fromCharCode(65+i%26);if(!used.has(l)){out.push(l);used.add(l)}}return out}
  // the Light ID a setup belongs with before anyone picks: one it was built for, one it's named after, else a new one
  function guessL(su){const h=H();const g=su.g;if(g&&h&&g.pid===h.id&&g.L&&SEQ.key[g.L]&&!SEQ.key[g.L].sp)return g.L;
    if(g&&h&&g.pid===h.id&&g.L)return null;/* built or sent for a Light ID that is gone here, or that has its setup */
    const m=String(su.name||'').match(/^Light ID ([A-Z]{1,2})$/i);if(m&&SEQ.key[U(m[1])]&&!SEQ.key[U(m[1])].sp)return U(m[1]);return null}

  // ---- what a linked Light ID still has to take from Shot Plot. live = applied now; wait = needs a decision
  // the shots already seen in a setup, by Shot Plot's id (older saves kept "SC|SH")
  function seenOf(sp,sc,su){const out=new Set(),L=sp.shs||[];const old=L.filter(k=>k.includes('|'));L.forEach(k=>{if(!k.includes('|'))out.add(k)});
    if(old.length){const now=shotKeys(sc,su,null);for(const kk of old){const [s1,s2]=kk.split('|');const o=now.find(z=>z.sh===s2);const x=o?null:findShot(s1,s2);if(o&&o.s.id)out.add(o.s.id);else if(x&&x.spx)out.add(x.spx)}}return out}
  // the Light ID a setup stands for here: the one linked to it, or the one it was built or sent for
  const lidOf=(key,su)=>{const h=H(),g=su.g;return linkedL(key,su.id)||(g&&h&&g.pid===h.id&&g.L&&SEQ.key[g.L]?g.L:'')};
  const curL=x=>x.light&&SEQ.key[x.light]?x.light:'';
  function diff(L,M){const k=SEQ.key[L];const sp=k&&k.sp;if(!sp)return null;const ix=idx(sp.key);if(!ix)return null;let f=null;const at={};
    for(const sc of ix.scenes)for(const su of sc.setups){if(su.id===sp.su)f={sc,su};for(const s of su.sx||[])at[s.id]=su}
    if(!f)return {L,gone:true,wait:[{t:'gone'}],live:[]};M=M||byX();
    const {sc,su}=f;const live=[],wait=[];const seqd=Object.values(SEQ.shots).filter(x=>x.light===L&&held(x).length);
    if(hasLt(su)&&!seenRows(su,sp.rf,k)){const hand=sp.gf==null?handRows(k):!sameRows(k,sp.gf);
      const wipe=!drawn(su)&&norm(theirs(k)).length>0&&!(k.rows||[]).some(r=>!empty(r)&&!theirs(k).includes(r));const ln=lines(k,su);if(ln.length&&(hand||seqd.length||wipe))wait.push({t:'rows',su,hand,seqd,wipe,ln});else live.push({t:'rows',su,hand})}
    /* shots, by their link (GS11): one that arrived in this setup goes on this Light ID, one that left it comes off, unless it
       went to another setup that has a Light ID, which takes it. A shot only Shot Plot has waits in the Suggested group */
    const seen=seenOf(sp,sc,su),here=new Set();
    for(const s of su.sx||[]){here.add(s.id);const x=linkedX(sp.key,s,M);if(!x)continue;const was=curL(x);if(was===L){if(!seen.has(s.id))live.push({t:'seen',id:s.id});continue}
      const g=s.g&&s.g.id===x.id?s.g:null,asked=g&&g.p&&g.p.L===L&&String((g.b||{}).L||'')===was;if(seen.has(s.id)&&!asked)continue;if((sp.den||{})[s.id]===was)continue;
      (held(x).length?wait:live).push({t:'on',id:s.id,x,from:was})}
    for(const id of seen){if(here.has(id))continue;const x=M.get(id);if(!x||x.light!==L||at[id]&&lidOf(sp.key,at[id]))live.push({t:'seen',id,drop:true});else (held(x).length?wait:live).push({t:'off',id,x})}
    return {L,sc,su,live,wait,seen}}
  function apply(L,ops,su,seen){const k=SEQ.key[L];const sp=k.sp;const shs=new Set(seen||[]);
    for(const op of ops){
      if(op.t==='rows'){takeRows(k,su,op.hand);continue}
      if(sp.den)delete sp.den[op.id];
      if(op.t==='seen')op.drop?shs.delete(op.id):shs.add(op.id);
      else if(op.t==='off'){if(op.x.light===L)toL(op.x,'');shs.delete(op.id)}
      else if(op.t==='on'){toL(op.x,L);shs.add(op.id)}}
    sp.shs=[...shs]}
  // Deny: Shot Plot's state counts as seen; nothing here changes
  function seeOnly(L,ops,seen){const k=SEQ.key[L];const sp=k.sp;const shs=new Set(seen||[]);
    for(const op of ops){if(op.t==='rows'){marks(k);seenNow(k,op.su)}else if(op.t==='off')shs.delete(op.id);else if(op.t==='on'){shs.add(op.id);(sp.den=sp.den||{})[op.id]=op.from}}sp.shs=[...shs]}
  /* a sent shot moved to another Light ID in Shot Plot while the plan isn't imported, or in a setup with no Light ID of its own
     link here (Q6). Shot Plot says which Light ID (p.L) and what it was told last (b.L); taken only while that is still so here */
  function moves(M){const out=[];if(typeof SEQ==='undefined'||!SEQ||!SEQ.shots)return out;const h=H();
    for(const l of links()){const ix=idx(l.id);if(!ix)continue;const live=!!((SEQ.spl||{})[l.id]||{}).on;for(const sc of ix.scenes)for(const su of sc.setups)for(const s of su.sx||[]){const g=s.g;if(!g||!h||g.pid!==h.id||!g.p||g.p.L==null)continue;
        const x=SEQ.shots[g.id];if(!x||x.spk&&x.spk!==l.id||linkedL(l.id,su.id))continue;const to=String(g.p.L),was=curL(x);if(to===was||String((g.b||{}).L||'')!==was||to&&!SEQ.key[to]||!to&&live)continue;
        const v=to+'|'+was;if(x.spd===v)continue;out.push({x,to,was,v,key:l.id,su,sc,held:held(x),ign:x.spi===v})}}
    return out}
  /* Turnaround (Q4): one mark. What changes in Shot Plot sets it here at once, no card, whatever else is waiting */
  function turns(h){let did=false;const notes=[];for(const l of links())for(const {su} of setups(l.id)){if(!hasLt(su))continue;const L=linkedL(l.id,su.id)||(su.g&&su.g.pid===h.id&&su.g.L&&SEQ.key[su.g.L]&&!gone(l.id,su.id)&&(!SEQ.key[su.g.L].sp||SEQ.key[su.g.L].sp.su===su.id)?su.g.L:null);if(!L)continue;
      const k=SEQ.key[L],id=l.id+'~'+su.id,T=SEQ.sgt||{},now=!!su.tn;let was=id in T?!!T[id]:null;
      // the first look: an older save's fingerprint says what was seen; without one, a mark already on there is on here too
      if(was==null){const o=k.sp&&k.sp.rf!=null?old2(rowsOf(su)):[];was=o.length&&o[0]===k.sp.rf?true:o.length&&o[1]===k.sp.rf?false:now&&!!k.turn}
      if(was!==now&&!!k.turn!==now){k.turn=now;did=true;notes.push(`Light ID ${L} ${now?'marked':'no longer marked'} Turnaround in Shot Plot`)}
      if(id in T?!!T[id]!==now:now){(SEQ.sgt=SEQ.sgt||{})[id]=now?1:0;did=true}}
    notes.forEach(t=>h.note('seq',t));return did}

  /* ---- lights and gear (G2): what comes with a light's id. Everything here follows the plan by itself */
  const liveIds=k=>{const s=new Set(Object.keys(k.hold||{}));for(const r of k.rows||[])if(isOwn(k,r))for(const f of r.fix||[])if(f.id)s.add(f.id);return s};
  // a row typed here, not one that came from the plan
  function isOwn(k,r){return !r.rid&&!r.fsp&&!(k.sp&&!k.sp.mix&&k.sp.gf!=null)}
  const noIds=su=>(su.lt||[]).some(l=>!l.id);
  const ges=su=>(su.sx||[]).flatMap(s=>s.ge||[]);
  // sent before shotplot-v23: it says nothing about gear, rentals or expendables, so what came from it before stays
  const oldPlan=GroveCache.once(()=>{const o={};for(const l of links()){const ix=idx(l.id);if(!ix)continue;let n=0,nw=!!ix.rent;for(const sc of ix.scenes)for(const su of sc.setups||[]){for(const x of (su.lt||[]).concat(ges(su))){n++;if(x.id)nw=true}if(su.gl||su.exp||su.pre||su.rs||su.nat)nw=true}o[l.id]=nw?'new':n?'old':''}return o});
  const isOld=key=>oldPlan()[key]==='old';
  const natOf=(key,su)=>!!su.nat||!(su.lt||[]).length&&!ges(su).length&&oldPlan()[key]!=='new';
  // the setups a Light ID is drawn in: the one it's linked to, else those it was built or sent for
  const left=(key,su)=>(((SEQ.spl||{})[key]||{}).out||[]).includes(su.id);
  function drawnIn(L){const k=SEQ.key[L],out=[];if(!k)return out;for(const l of links())for(const {sc,su} of setups(l.id)){if(!hasLt(su)||gone(l.id,su.id)||left(l.id,su))continue;
      if(k.sp?k.sp.key===l.id&&k.sp.su===su.id:lidOf(l.id,su)===L)out.push({key:l.id,sc,su})}return out}
  // every fixture typed here has a lasting id. One from before gets the same id on every device, so two people opening it agree
  function giveIds(){let did=false;const used=new Set();for(const L in SEQ.key){const k=SEQ.key[L];Object.keys(k.hold||{}).forEach(i=>used.add(i));for(const r of k.rows||[])for(const f of r.fix||[])if(f.id)used.add(f.id)}
    for(const L in SEQ.key){const k=SEQ.key[L];(k.rows||[]).forEach((r,i)=>{if(isOwn(k,r))(r.fix||[]).forEach((f,j)=>{if(f.id)return;let n=0,id;do{id='r'+hash([L,i,j,f.n,n++].join('|'))}while(used.has(id));used.add(id);f.id=id;did=true})})}return did}
  // the words of a row as Shot Plot takes them. What it has no box for goes with the light's notes, and stays on the row here
  const STAND=/\b(stands?|arm|clamps?|floor|handheld|mount|plate|goal ?post|magnet|tape|pigeon|turtle|pipe|overhead|menace)\b/i,DIFF=/diff|opal|frost|hampshire|silk|grid|\b(21[67]|25[01])\b/i;
  function words4(r){const G=r.gel||[],M=String(r.mount||'').split(',').map(t=>t.trim()).filter(Boolean),st=M.find(t=>STAND.test(t)&&!/^bounced/i.test(t))||'',D=String(r.dim||'').split(/[,·]/).map(t=>t.trim()).filter(Boolean),lv=D.find(t=>/%$/.test(t))||'';
    const xg=G.filter(g=>DIFF.test(g)),xm=M.filter(t=>t!==st);return {gel:G.filter(g=>!DIFF.test(g)),xg,mt:st,xm,lvl:lv,note:[...(r.grip||[]),...xg,...D.filter(t=>t!==lv),...xm].join(', ')}}
  // what goes to Shot Plot for a Light ID (grove-spsend.js)
  function toPlace(L){const k=SEQ.key[L],H0=k.hold||{},out=[],seen=new Set();const add=(id,r,f,q)=>{if(seen.has(id))return;seen.add(id);const w=words4(r);out.push(Object.assign({id,n:f.n,q,role:(r.role||[]).join(', '),gel:w.gel.join(', '),lvl:w.lvl,mt:w.mt,note:w.note},f.un?{un:f.un}:{}))};
    const held=id=>{const h=H0[id];if(h&&h.q>0)add(id,h.r,Object.assign({},h.r.f,h.un&&h.un[0]?{un:h.un[0]}:{}),h.q)};
    for(const r of k.rows||[]){if(r.rid)held(r.rid);else if(isOwn(k,r))for(const f of r.fix||[]){if(!f.id||!f.n)continue;const h=H0[f.id];add(f.id,r,f,(+f.q||1)+(h?h.pn:0))}}
    Object.keys(H0).forEach(held);return out}
  const low=t=>String(t||'').trim().toLowerCase().replace('½','1/2').replace('¼','1/4').replace('⅛','1/8').replace('¾','3/4');
  // a row and the lights placed from it. The row's words are the plan's, and what the plan has no box for stays as typed
  function shown(h,l,pw){const r=row1(l),t=h.r,w=words4(t),f=r.fix[0];if(h.o==null)h.o=l.n;
    if(l.n===h.o&&t.f.n!==l.n){f.n=t.f.n;if(nameOf(l)!==f.n)f.nm=nameOf(l);else delete f.nm}
    if(!l.role)r.role=(t.role||[]).slice();
    if(l.gel){if(h.gx)delete h.gx;const g=w.gel.find(g=>low(g)===low(l.gel));if(g)r.gel=[g]}else if(h.gx)r.gel=w.gel.slice();
    if(!l.df)r.gel=r.gel.concat(w.xg);if(!l.fl&&!l.fr&&!l.bn)r.grip=r.grip.concat((t.grip||[]).filter(g=>!r.grip.some(x=>low(x)===low(g))));
    r.mount=[r.mount==='—'?'':low(r.mount)===low(w.mt)?w.mt:r.mount,...w.xm].filter(Boolean).join(', ');r.pwr=pw(l);r.rid=h.id;return r}
  function place(L,k,D){if(D.some(d=>noIds(d.su)))return false;const by={},add=(l,on)=>{if(!l.id||!l.rid)return;const a=by[l.rid]=by[l.rid]||{lt:[],ids:new Set()};if(a.ids.has(l.id))return;a.ids.add(l.id);if(on)a.lt.push(l)};
    for(const {su} of D){(su.lt||[]).forEach(l=>add(l,1));ges(su).forEach(l=>add(l,0))}
    const hold=k.hold||{},was=J([k.rows,k.hold||{}]),own={};k.rows=k.rows||[];for(const r of k.rows)if(isOwn(k,r))for(const f of r.fix||[])if(f.id)own[f.id]={r,f};
    const ids=[...new Set([...Object.keys(hold),...Object.keys(by).filter(i=>own[i])])];if(!ids.length)return false;
    for(const id of ids){const a=by[id],P=a?a.ids.size:0,o=own[id];let h=hold[id];
      const snap=()=>({role:(o.r.role||[]).slice(),grip:(o.r.grip||[]).slice(),gel:(o.r.gel||[]).slice(),dim:o.r.dim||'',mount:o.r.mount||'',pwr:o.r.pwr||'',f:Object.assign({n:o.f.n},o.f.bat?{bat:1}:{}),sib:o.r.fix.filter(f=>f!==o.f&&f.id).map(f=>f.id),i:k.rows.indexOf(o.r)});
      if(!h){h=hold[id]={id,q:+o.f.q||1,pn:0,un:[],r:snap()};const c=words4(h.r).gel;if(c.length&&a.lt.length&&!a.lt.some(l=>l.gel))h.gx=1}
      // the part still waiting here was changed, or deleted
      else if(o){h.q=h.pn+(+o.f.q||1);h.r=Object.assign(snap(),{i:h.r.i,sib:h.r.sib})}else if(h.q>h.pn)h.q=h.pn;
      const left=Math.max(0,h.q-P),mineR=k.rows.filter(r=>r.rid===id),I={};mineR.forEach(r=>(r.ids||[]).forEach(i=>{I[i]=r.pwr||''}));
      const nw=a?merge(a.lt.map(l=>shown(h,l,l=>l.id in I?I[l.id]:h.r.pwr))):[],un=a?a.lt.map(l=>l.un).filter(Boolean):[],free=(h.un||[]).filter(u=>!un.includes(u));
      let at=mineR.length?k.rows.indexOf(mineR[0]):o?k.rows.indexOf(o.r):Math.min(h.r.i,k.rows.length);k.rows=k.rows.filter(r=>r.rid!==id);
      if(o){if(left){o.f.q=left;if(free.length)o.f.un=free[0];else if(o.f.un&&un.includes(o.f.un))delete o.f.un}else{o.r.fix=o.r.fix.filter(f=>f!==o.f);if(!o.r.fix.length)k.rows=k.rows.filter(r=>r!==o.r)}}
      // back as it was, beside the lights it shared a row with
      else if(left){const f=Object.assign({},h.r.f,{id,q:left},free.length?{un:free[0]}:{}),t=h.r,same=r=>J([r.role||[],r.grip||[],r.gel||[],r.dim||'',r.mount||'',r.pwr||''])===J([t.role,t.grip,t.gel,t.dim,t.mount,t.pwr]);
        const r=k.rows.find(r=>isOwn(k,r)&&same(r)&&(r.fix||[]).some(f=>(t.sib||[]).includes(f.id)));if(r)r.fix.push(f);else k.rows.splice(at,0,{role:t.role,fix:[f],grip:t.grip,gel:t.gel,dim:t.dim,mount:t.mount,pwr:t.pwr})}
      k.rows.splice(Math.min(at,k.rows.length),0,...nw);h.pn=P;h.un=un;if(!P)delete hold[id];if(nw.length)libAdd(nw,{lt:a.lt.map((l,i)=>({n:l.n===h.o?h.r.f.n:l.n,w:l.w}))})}
    if(Object.keys(hold).length)k.hold=hold;else delete k.hold;if(!k.rows.length)k.rows=[{role:[],fix:[],grip:[],gel:[],dim:'',mount:'',pwr:''}];
    return J([k.rows,k.hold||{}])!==was}
  // the newer fields of the plan's own rows, kept up to date without asking; a row edited here keeps what was typed
  function refresh(k,su){if(!k.sp||noIds(su)||!(su.lt||[]).length||!k.sp.mix&&(k.sp.gf==null||!sameRows(k,k.sp.gf)))return false;const T=theirs(k);if(!T.length)return false;const was=J(k.rows);
    const B=groups(rowsOf(su,k,pwOf(T))),by={};(su.lt||[]).forEach(l=>{by[l.id]=l});let all=false;
    for(const g of groups(T)){const b=B.find(z=>z.b===g.b&&z.row.fix[0].q===g.row.fix[0].q&&!z.t);
      if(b){b.t=1;const nw=b.M.map(r=>Object.assign({},r,{fsp:1}));if(J(nw)===J(g.M.map(r=>Object.assign({},r,{fsp:1}))))continue;if(!all){marks(k);all=true}const at=k.rows.indexOf(g.M[0]);k.rows=k.rows.filter(r=>!g.M.includes(r));k.rows.splice(at,0,...nw)}
      else for(const r of g.M){const L=(r.ids||[]).map(i=>by[i]);if(!L.length||L.some(l=>!l))continue;const N=merge(L.map(l=>({role:[],fix:[{n:'',q:1,bat:l.bt?1:0}],grip:[],gel:[],dim:'',mount:'',x:row1(l).x})));if(N.length!==1)continue;if(N[0].x)r.x=N[0].x;else delete r.x;r.un=L.map(l=>l.un).filter(Boolean);if(L[0].bt)r.fix[0].bat=1;else delete r.fix[0].bat}}
    return J(k.rows)!==was}
  // a light drawn for one shot alone is that shot's G&E (Q5). Taken off there by hand, it stays off
  function oneShot(M){let did=false;for(const l of links()){if(isOld(l.id))continue;for(const {su} of setups(l.id))for(const s of su.sx||[]){const x=linkedX(l.id,s,M);if(!x)continue;const ge=(s.ge||[]).filter(g=>g.id),was=x.gsp||{};if(!ge.length&&!x.gsp)continue;
        const now={};for(const g of ge)now[g.id]=nameOf(g);if(J(now)===J(was))continue;const N=new Set(Object.values(now)),O=new Set(Object.values(was)),same=(a,b)=>low(a)===low(b);
        const hers=x.gsk||[];// typed on the shot before the plan had it
        x.gne=(x.gne||[]).filter(g=>![...O].some(o=>same(o,g))||[...N].some(o=>same(o,g))||hers.some(o=>same(o,g)));for(const n of N)if(![...O].some(o=>same(o,n))){if(x.gne.some(g=>same(g,n)))(x.gsk=x.gsk||[]).push(n);else x.gne.push(n)}
        const F=(SEQ.lib||(SEQ.lib=lpLibDefault())).fix||(SEQ.lib.fix={});for(const g of ge)if(!(nameOf(g) in F))F[nameOf(g)]=+g.w||0;if(ge.length)x.gsp=now;else{delete x.gsp;delete x.gsk}did=true}}return did}
  // Pre-Rig, on each day its setup shoots. A day already being shot keeps what it had
  function preDays(){let did=false;for(const d in SEQ.days||{}){const sd=SEQ.days[d];if(begun(d))continue;const Ls=[...new Set((sd.rows||[]).filter(r=>r.t==='SHOT'&&SEQ.shots[r.id]).map(r=>SEQ.shots[r.id].light))].filter(L=>L&&SEQ.key[L]&&(SEQ.key[L].pre||[]).length);
      const pre=Ls.map(L=>({L,u:SEQ.key[L].pre}));if(J(sd.pre||[])===J(pre))continue;if(pre.length)sd.pre=JSON.parse(J(pre));else delete sd.pre;did=true}return did}
  function lights(L0,M,notes){let did=giveIds();if(L0.some(l=>!idx(l.id)))return did;
    for(const L of Object.keys(SEQ.key)){const k=SEQ.key[L],D=drawnIn(L);if(!D.length&&(!k.hold||L0.some(l=>setups(l.id).some(({su})=>left(l.id,su)&&lidOf(l.id,su)===L))))continue;/* unlinked by hand: it stays as it is */
      if(L0.length&&place(L,k,D)){did=true;notes.push(`Light ID ${L}: its lights follow Shot Plot`)}
      for(const {key,su} of D){if(k.sp&&refresh(k,su))did=true;if(isOld(key)||noIds(su))continue;
        const id=key+'~'+su.id,g=SEQ.sgn||{};if(su.nat&&!g[id]){(SEQ.sgn=SEQ.sgn||{})[id]=1;did=true;if(!k.nat&&!handRows(k)){k.nat=true;notes.push(`Light ID ${L} is natural light in Shot Plot`)}}
        else if(!su.nat&&g[id]){delete SEQ.sgn[id];did=true;if(k.nat&&drawn(su)){k.nat=false;notes.push(`Light ID ${L} is no longer natural light in Shot Plot`)}}}
      const N=D.filter(d=>!isOld(d.key)&&!noIds(d.su));if(!N.length)continue;
      const rs=(N.find(d=>d.su.rs)||{su:{}}).su.rs,pre=N.flatMap(d=>(d.su.pre||[]).map(un=>({un,n:nameOf((d.su.lt||[]).find(l=>l.un===un)||{n:''})})));
      for(const [f,v] of [['rs',rs],['pre',pre.length?pre:null]])if(J(k[f]||null)!==J(v||null)){if(v)k[f]=JSON.parse(J(v));else delete k[f];did=true}}
    if(oneShot(M))did=true;if(preDays())did=true;return did}
  // gear for Equipment (GS18): each Light ID's, at its heaviest, and that of setups with no Light ID, by their shots
  const topG=L=>{const m={};for(const g of L){const id=g.d+'|'+g.n;if(!m[id]||+g.q>+m[id].q)m[id]=g}return Object.values(m)};
  const gearFor=L=>topG(drawnIn(L).filter(d=>!isOld(d.key)).flatMap(d=>d.su.gl||[]));
  function gearLoose(){const out=[],M=byX();for(const l of links()){if(isOld(l.id))continue;for(const {su} of setups(l.id)){if(!(su.gl||[]).length||lidOf(l.id,su)||gone(l.id,su.id))continue;const X=(su.sx||[]).map(s=>linkedX(l.id,s,M)).filter(Boolean);if(X.length)out.push({shots:X,gl:su.gl})}}return out}

  // ---- live, run after every draw (only for people who can edit the Sequencer)
  let busy=false;
  function sync(){if(busy||!canEdit()||typeof SEQ==='undefined'||!SEQ||!SEQ.key)return false;busy=true;let did=false;const h=H();const notes=[];
    try{const L0=links();const lk=new Set(L0.map(l=>l.id));
      // a plan unlinked in Settings: everything stays, nothing updates any more
      for(const key of Object.keys(SEQ.spl||{}))if(!lk.has(key)){delete SEQ.spl[key];did=true}
      for(const L of Object.keys(SEQ.key)){const s=SEQ.key[L].sp;if(s&&!lk.has(s.key)){delete SEQ.key[L].sp;did=true}}
      if(turns(h))did=true;
      for(const L of Object.keys(SEQ.key)){const s=SEQ.key[L].sp;if(s&&s.ign===true&&idx(s.key)){const d=diff(L);if(d&&d.wait.length){s.ign=sigOf(d);did=true}else{delete s.ign;did=true}}}
      const M=byX();if(lights(L0,M,notes))did=true;for(const m of moves(M)){if(m.held.length)continue;toL(m.x,m.to);did=true;notes.push(m.to?`${shotNm(m.x)} moved to Light ID ${m.to} in Shot Plot`:`${shotNm(m.x)} taken off Light ID ${m.was} in Shot Plot`)}
      for(const l of L0){const st=(SEQ.spl||{})[l.id];if(!st||!st.on||!idx(l.id))continue;
        // new setups come in as new Light IDs, once they hold a light or a shot of the Shot List
        for(const {sc,su} of setups(l.id)){if((st.out||[]).includes(su.id)||linkedL(l.id,su.id)||!hasLt(su))continue;const mineS=(su.sx||[]).map(s=>linkedX(l.id,s,M)).filter(Boolean);
          if(gone(l.id,su.id)){/* deleted here: only back when its shots are on that letter again */if(!(su.g&&su.g.pid===h.id&&su.g.L&&SEQ.key[su.g.L]&&!SEQ.key[su.g.L].sp&&mineS.some(x=>x.light===su.g.L)))continue;ungone(l.id,su.id);did=true}
          const G=guessL(su);if(su.g&&su.g.pid===h.id&&su.g.L&&!G)continue;/* its Light ID is gone here */if(su.g&&su.g.s&&su.g.pid===h.id&&!G)continue;/* sent, with no Light ID */
          if(!G&&!drawn(su)&&!mineS.length)continue;if(sceneOf(l.id,sc).k==null)continue;
          const L=G||nextLetters(1)[0];const isNew=!SEQ.key[L];
          if(isNew)SEQ.key[L]={nat:natOf(l.id,su),turn:!!su.tn,note:'',rows:[]};const k=SEQ.key[L];
          // rows typed here stay as they are, with nothing to answer (GS5): only a later change in Shot Plot asks
          k.sp={key:l.id,su:su.id,name:su.name,sc:String(sc.num),rf:!isNew&&(handRows(k)||!drawn(su))?rHash(su,k):null,gf:null,shs:(su.sx||[]).filter(s=>{const x=linkedX(l.id,s,M);return x&&x.light===L}).map(s=>s.id)};
          if(isNew){setRows(k,su);if(su.tn)(SEQ.sgt=SEQ.sgt||{})[l.id+'~'+su.id]=1}did=true;notes.push(`Light ID ${L} ${isNew?'added from':'linked to'} Shot Plot (Sc ${sc.num} · ${su.name})`)}
        for(const L of Object.keys(SEQ.key)){const s=SEQ.key[L].sp;if(!s||s.key!==l.id)continue;const d=diff(L,M);if(!d||!d.live.length)continue;
          apply(L,d.live,d.su,d.seen);if(d.su)s.name=d.su.name;did=true;
          const n=d.live.filter(o=>o.t!=='seen').length;if(n)notes.push(`Light ID ${L} updated from Shot Plot (${s.name})`)}}
    }catch(e){console.warn('shot plot import',e)}finally{busy=false}
    if(did&&h){notes.forEach(t=>h.note('seq',t))}return did}

  // ---- waiting cards
  const nm=x=>esc(shotNm(x));
  const sigOf=d=>d.gone?'gone':hash(d.wait.map(o=>o.t==='rows'?'r'+rHash(o.su):o.t+o.id).sort().join('|'));
  function pending(){const out=[];if(typeof SEQ==='undefined'||!SEQ||!SEQ.key)return out;const M=byX();for(const m of moves(M))if(m.held.length)out.push({mv:m,ign:m.ign});
    for(const L of Object.keys(SEQ.key)){const s=SEQ.key[L].sp;if(!s||!(SEQ.spl||{})[s.key])continue;const d=diff(L,M);if(d&&d.wait.length)out.push(Object.assign(d,{ign:s.ign===true||!!s.ign&&s.ign===sigOf(d)}))}return out}
  function mvCard(m){const ix=idx(m.key),ed=canEdit(),id=esc(m.x.id);
    return GroveChange.card({cls:'spi-gc',src:'SHOT PLOT · SHOT MOVED',who:[ix&&ix.by||'',ix&&ix.up?GroveChange.when(ix.up):''].filter(Boolean).join(', '),title:`${nm(m.x)} → ${m.to?'Light ID '+esc(m.to):'No Light ID'}`,
      rows:[['SEQUENCER',[`<div><b>${nm(m.x)}</b> ${m.to?`moves onto Light ID ${esc(m.to)}${m.was?` from ${esc(m.was)}`:''}`:`comes off Light ID ${esc(m.was)}`} · ${esc(dayTxt(m.held))}</div>`]]],
      btns:ed?[{l:'Accept',p:1,on:`spiMove('${id}','a')`},{l:'Deny',on:`spiMove('${id}','d')`},m.ign?null:{l:'Ignore',on:`spiMove('${id}','i')`},{l:'Review Shot Plot',on:`spiMove('${id}','r')`}]:[{l:'Review Shot Plot',on:`spiMove('${id}','r')`}]})}
  function decideMove(id,how){const m=moves().find(z=>z.x.id===id);if(!m)return;if(how==='r'){SPD().go({key:m.key,su:m.su.id,shot:id});return}if(!canEdit())return;const h=H();
    if(how==='a'){toL(m.x,m.to);delete m.x.spi;if(h)h.note('seq',`Shot Plot change taken: ${shotNm(m.x)} ${m.to?'on Light ID '+m.to:'off Light ID '+m.was}`)}else if(how==='d'){m.x.spd=m.v;delete m.x.spi;if(h)h.note('seq',`Shot Plot change denied on ${shotNm(m.x)}`)}else m.x.spi=m.v;
    render();if(h)h.flush()}
  function card(d){if(d.mv)return mvCard(d.mv);const s=SEQ.key[d.L].sp;const ed=canEdit();const ix=idx(s.key);const by=ix&&ix.by?ix.by:'';
    const title=`Sc ${esc(s.sc)} · ${esc(d.su?d.su.name:s.name)} → Light ID ${esc(d.L)}`;let rows,many=false;
    if(d.gone)rows=[['LIGHTING PLAN',[`Removed in Shot Plot. Accept takes Light ID ${esc(d.L)} out and its shots off it; Deny keeps it here, no longer linked.`]]];
    else{const lp=[],sq=[];const n=d.wait.reduce((q,o)=>q+(o.t==='rows'?o.ln.length:1),0);many=n>1;
      const line=(id,t)=>ed&&n>1?`<div class="spi-ln"><span>${t}</span><button type="button" aria-label="Accept This Line" onclick="spiLine('${esc(d.L)}','${esc(id)}','a')">Accept</button><button type="button" aria-label="Deny This Line" onclick="spiLine('${esc(d.L)}','${esc(id)}','d')">Deny</button></div>`:`<div>${t}</div>`;
      for(const o of d.wait){
        if(o.t==='rows'){for(const n of o.ln)lp.push(line(n.id,n.k==='add'?`<b>Added</b> ${esc(rowTxt(n.b))}`:n.k==='rem'?`<b>Removed</b> ${esc(rowTxt(n.a))}`:`<b>Changed</b> ${esc(rowTxt(n.a))} <b class="hot">→</b> ${esc(rowTxt(n.b))}`));
          lp.push(`<div>${o.wipe?`Accept empties Light ID ${esc(d.L)}.`:''}${o.hand?(s.gf==null?' These rows were typed here.':' Rows edited here since they came from Shot Plot.'):o.seqd.length?' Its shots are in a shooting order: '+esc([...new Set(o.seqd.map(x=>dayTxt(held(x))))].join(', '))+'.':''}</div>`)}
        else if(o.t==='on')sq.push(line('s:'+o.id,`<b>${nm(o.x)}</b> moves onto Light ID ${esc(d.L)}${o.from?` from ${esc(o.from)}`:''} · ${esc(dayTxt(held(o.x)))}`));
        else if(o.t==='off')sq.push(line('s:'+o.id,`<b>${nm(o.x)}</b> comes off Light ID ${esc(d.L)} · ${esc(dayTxt(held(o.x)))}`))}
      rows=[['LIGHTING PLAN',lp],['SEQUENCER',sq]]}
    const L=esc(d.L);
    return GroveChange.card({cls:'spi-gc',src:d.gone?'SHOT PLOT · SETUP REMOVED':'SHOT PLOT · SETUP CHANGED',who:[by,ix&&ix.up?GroveChange.when(ix.up):''].filter(Boolean).join(', '),title,rows,
      btns:ed?[{l:many?'Accept All':'Accept',p:1,on:`spiDo('${L}','a')`},{l:many?'Deny All':'Deny',on:`spiDo('${L}','d')`},d.ign?null:{l:'Ignore',on:`spiDo('${L}','i')`},d.gone?null:{l:'Review Shot Plot',on:`spiReview('${L}')`}]:(d.gone?[]:[{l:'Review Shot Plot',on:`spiReview('${L}')`}])})}
  function cards(day){let P=pending();if(day!=null)P=P.filter(d=>d.mv?d.mv.held.includes(day):d.gone?Object.values(SEQ.shots).some(x=>x.light===d.L&&held(x).includes(day)):d.wait.some(o=>(o.x&&held(o.x).includes(day))||(o.seqd&&o.seqd.some(x=>held(x).includes(day)))));
    if(!P.length||!window.GroveChange)return '';const now=P.filter(d=>!d.ign),wt=P.filter(d=>d.ign);
    return now.map(card).join('')+(wt.length?`<details class="spk-wait spi-wait"${WO?' open':''} ontoggle="GroveSPI.wo(this.open)"><summary>Waiting · ${wt.length}</summary>${GroveChange.list('IGNORED FOR NOW',wt.map(card))}</details>`:'')}
  let WO=false;
  function decide(L,how){if(!canEdit())return;const d=pending().find(x=>x.L===L);if(!d)return;const k=SEQ.key[L];const h=H();const nmS=k.sp.name;
    if(d.gone){const key=k.sp.key,su=k.sp.su;const st=spl()[key];if(st&&how!=='i'){st.out=(st.out||[]).filter(x=>x!==su).concat(su)}
      if(how==='a'){for(const x of Object.values(SEQ.shots))if(x.light===L){if(window.lpGiveBack)lpGiveBack(x);x.light=''}if(window.lpSel===L)window.lpSel=null;delete SEQ.key[L];if(h)h.note('seq',`Light ID ${L} taken out (setup removed in Shot Plot)`)}
      else if(how==='d'){delete k.sp;if(h)h.note('seq',`Light ID ${L} kept, no longer linked to Shot Plot`)}
      else if(how==='i')k.sp.ign='gone'}
    else if(how==='a'){apply(L,d.wait,d.su,d.seen);delete k.sp.ign;if(h)h.note('seq',`Shot Plot change taken on Light ID ${L} (${nmS})`)}
    else if(how==='d'){seeOnly(L,d.wait,d.seen);delete k.sp.ign;if(h)h.note('seq',`Shot Plot change denied on Light ID ${L} (${nmS})`)}
    else if(how==='i')k.sp.ign=sigOf(d);
    render();if(h)h.flush()}
  // one line of a card decided by itself; when the last one is, the change counts as seen
  function decideLine(L,id,how){if(!canEdit())return;const d=pending().find(x=>x.L===L);if(!d||d.gone)return;const k=SEQ.key[L],h=H(),nmS=k.sp.name;
    if(id.startsWith('s:')){const op=d.wait.find(o=>o.t!=='rows'&&'s:'+o.id===id);if(!op)return;if(how==='a')apply(L,[op],d.su,d.seen);else seeOnly(L,[op],d.seen)}
    else{const op=d.wait.find(o=>o.t==='rows'),o=op&&op.ln.find(x=>x.id===id);if(!o)return;if(how==='a'){takeLine(k,o);libAdd(o.b?[o.b]:[],{lt:(op.su.lt||[]).filter(l=>o.b&&l.n===nm1(o.b))})}else{marks(k);k.sp.no=(k.sp.no||[]).concat(id)}
      if(!lines(k,op.su).length){seenNow(k,op.su);if(!op.hand)k.sp.gf=gHash(k)}else if(!op.hand)k.sp.gf=gHash(k)}
    delete k.sp.ign;if(h)h.note('seq',`Shot Plot change ${how==='a'?'taken':'denied'} on Light ID ${L} (${nmS}), one line`);render();if(h)h.flush()}
  window.spiLine=decideLine;
  function review(L){const k=SEQ.key[L];if(!k||!k.sp)return;SPD().go({key:k.sp.key,su:k.sp.su})}

  // ---- the import list (first import, and later: bring a left-out setup in or take one out)
  let IM=null;
  function openImport(){if(!canEdit())return;const L0=links();if(!L0.length)return;IM={plans:{},pic:false};
    const taken=[];
    for(const l of L0){const st=(SEQ.spl||{})[l.id];const rows=[];
      for(const {sc,su} of setups(l.id)){const cur=linkedL(l.id,su.id);const m=sceneOf(l.id,sc),g=m.k!=null?m.k:m.alt||null;let to,on;
        if(cur){to=cur;on=true}
        else{const del=gone(l.id,su.id),gl=del?null:guessL(su);if(gl&&!taken.includes(gl)){to=gl;taken.push(gl)}else{to='+';}on=m.k!=null&&hasLt(su)&&!del&&!(st&&(st.out||[]).includes(su.id))}
        rows.push({sc,su,g,why:m.k==null?m.why:'',cur,to,on,how:'k'})}/* the rows here stay unless someone picks Replace (GS1) */
      IM.plans[l.id]={l,st,rows}}
    // new letters in story order
    const want=Object.values(IM.plans).flatMap(p=>p.rows.filter(r=>r.to==='+'));const ls=nextLetters(want.length,taken);want.forEach((r,i)=>{r.nl=ls[i]});
    drawImport()}
  function target(r){return r.to==='+'?r.nl:r.to}
  function shotLine(key,r){return shotKeys(r.sc,r.su,r.g).map(o=>{const x=linkedX(key,o.s)||findShot(o.sc,o.sh);const L=target(r);let tag='';
      if(!x)tag=r.g?'Suggested':'';else if(x.light&&x.light!==L)tag='From '+x.light;const ds=x?days(x):[];
      return `<span class="spi-sh">${esc(x?shotNm(x):r.g?String(typeof scBase==='function'?scBase(r.g):r.g)+o.sh:U(o.s.num))}${tag?` <i>${esc(tag)}</i>`:''}${ds.length?` <i class="d">${esc(dayTxt(ds))}</i>`:''}</span>`}).join('')}
  function drawImport(){if(!IM)return;const many=Object.keys(IM.plans).length>1;let n=0,anyPic=false;
    const body=Object.values(IM.plans).map(p=>{const head=many?`<div class="spk-g">${esc(p.l.title||'Untitled plan')}</div>`:'';
      if(!p.rows.length)return head+`<div class="spk-none">${idx(p.l.id)?'No setups in this plan yet.':'Save the plan in Shot Plot first.'}</div>`;
      return head+`<table class="spi-t"><thead><tr><th></th><th>Setup</th><th>Light ID</th><th>Fixtures</th><th>Shots</th></tr></thead><tbody>${p.rows.map((r,i)=>{
        const id=`${esc(p.l.id)}',${i}`;const dis=!hasLt(r.su);if(r.on&&!r.cur)n++;
        const L=target(r);const ex=SEQ.key[L];if(r.on&&!r.cur&&(!ex||!ex.img)&&SPD()&&SPD().pic(p.l.id,r.su.id))anyPic=true;
        const opts=`<option value="+" ${r.to==='+'?'selected':''}>New · ${esc(r.nl||nextLetters(1)[0])}</option>`+Object.keys(SEQ.key).filter(x=>!SEQ.key[x].sp||x===r.cur).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).map(x=>`<option value="${esc(x)}" ${r.to===x?'selected':''}>${esc(x)}</option>`).join('');
        const rowsNote=!r.cur&&ex&&handRows(ex)?`<label class="spi-keep"><select aria-label="Rows Of Light ID ${esc(L)}" onchange="spiKeep('${id},this.value)">${[['k','Keep'],['b','Add Beside'],['r','Replace']].map(([v,t])=>`<option value="${v}" ${r.how===v?'selected':''}>${t}</option>`).join('')}</select></label>${r.how==='r'&&!drawn(r.su)?`<div class="spi-w">Nothing Is Lit In Shot Plot. Replace Empties Light ID ${esc(L)}.</div>`:''}`:'';
        return `<tr class="${r.on?'':'off'}"><td>${dis&&!r.cur?'':`<input type="checkbox" aria-label="Bring in ${esc(r.su.name)}" ${r.on?'checked':''} onchange="spiOn('${id},this.checked)">`}</td>
          <td><b>Sc ${esc(r.sc.num)} · ${esc(r.su.name)}</b>${r.why&&!r.cur?`<div class="spi-w">${esc(r.why)}</div>`:!hasLt(r.su)?'<div class="spi-w">Save the plan once in Shot Plot to bring this setup in.</div>':''}${r.cur&&!r.on?'<div class="spi-w">Unlinks. Light ID '+esc(r.cur)+' stays as it is.</div>':''}</td>
          <td>${r.cur?`${lidTag(r.cur)} <span class="spi-lk">Linked</span>`:dis?'—':`<select class="btn" ${r.on?'':'disabled'} aria-label="Light ID" onchange="spiTo('${id},this.value)">${opts}</select>`}</td>
          <td>${esc(fixSum(rowsOf(r.su)))}${r.su.tn?' · turnaround':''}${rowsNote}</td><td>${shotLine(p.l.id,r)}</td></tr>`}).join('')}</tbody></table>`}).join('');
    const live=Object.values(IM.plans).some(p=>p.st&&p.st.on);const ch=Object.values(IM.plans).some(p=>p.rows.some(r=>r.cur&&!r.on));
    const b=modal(`<div class="spk spi"><div class="hd"><h2>${live?'Shot Plot Setups':'Import From Shot Plot'}</h2><button type="button" class="x" aria-label="Close" onclick="closeModal()">×</button></div>
      <div class="spi-b">${body}</div>
      ${anyPic?`<label class="spi-pic"><input type="checkbox" ${IM.pic?'checked':''} onchange="IMpic(this.checked)"> Add each setup's plan diagram to its Light ID</label>`:''}
      <div class="spk-f"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn or" ${n||ch?'':'disabled'} onclick="spiGo()">${n?`Import ${n} setup${n===1?'':'s'}`:live?'Save':'Import'}</button></div></div>`);
    b.classList.add('spkbox')}
  function go(){if(!IM||!canEdit())return;const h=H();let made=0;
    for(const p of Object.values(IM.plans)){const key=p.l.id;const st=spl()[key]=spl()[key]||{on:true,at:Date.now(),out:[]};st.on=true;st.out=st.out||[];
      for(const r of p.rows){
        if(r.cur){if(!r.on){delete SEQ.key[r.cur].sp;if(!st.out.includes(r.su.id))st.out.push(r.su.id)}continue}
        if(!r.on||!hasLt(r.su)){if(!st.out.includes(r.su.id))st.out.push(r.su.id);continue}
        st.out=st.out.filter(x=>x!==r.su.id);ungone(key,r.su.id);
        const L=target(r);const isNew=!SEQ.key[L];if(isNew)SEQ.key[L]={nat:natOf(key,r.su),turn:!!r.su.tn,note:'',rows:[]};const k=SEQ.key[L];
        k.sp={key,su:r.su.id,name:r.su.name,sc:String(r.sc.num),rf:null,gf:null,shs:[]};if(isNew&&r.su.tn)(SEQ.sgt=SEQ.sgt||{})[key+'~'+r.su.id]=1;
        if(isNew||!handRows(k)||r.how==='r')setRows(k,r.su);else if(r.how==='b'){k.rows.forEach(z=>{delete z.fsp});k.sp.mix=1;setRows(k,r.su)}else k.sp.rf=rHash(r.su,k);
        // her click is the decision: every shot the Shot List has goes on, sequenced or not, and is linked the way Send links it.
        // One it doesn't have waits in the Suggested group
        const shs=[];for(const o of shotKeys(r.sc,r.su,r.g)){const x=linkedX(key,o.s)||findShot(o.sc,o.sh);if(!x)continue;toL(x,L);if(window.GroveSPS)GroveSPS.link(x,key,o.s);else x.spx=o.s.id;shs.push(o.s.id)}k.sp.shs=shs;
        if(IM.pic&&!(k.img&&window.GroveImg&&GroveImg.has(k.img))&&SPD())SPD().attach('lid',L,key,r.su.id,true);
        made++;if(h)h.note('seq',`Light ID ${L} imported from Shot Plot (Sc ${r.sc.num} · ${r.su.name})`)}}
    IM=null;closeModal();render();if(typeof saveNow==='function')saveNow();if(h)h.flush();if(made)toast(`${made} setup${made===1?'':'s'} imported. Changes in Shot Plot now come in by themselves.`)}

  // ---- wiring
  const wrap=(name,fn)=>{const f=window[name];if(typeof f!=='function')return;const g=window[name]=function(){const h=f.apply(this,arguments);let c='';try{c=fn()}catch(e){console.warn(e)}return c?h.replace('<div class="sqbar">',c+'<div class="sqbar">'):h};
    try{if(name==='planHTML')planHTML=g;if(name==='dayOrderHTML')dayOrderHTML=g}catch(e){}};
  // the Lighting Plan's bar: Import From Shot Plot / Shot Plot setups (owners and Sequencer editors with a linked plan)
  const btn=()=>{if(!canEdit()||!links().length)return '';const live=links().some(l=>(SEQ.spl||{})[l.id]);return `<button class="btn" onclick="spiOpen()">${live?'Shot Plot Setups':'Import From Shot Plot'}</button>`};
  {const f=window.planHTML;if(typeof f==='function'){const g=window.planHTML=function(){const h=f.apply(this,arguments);let c='';try{c=cards()}catch(e){console.warn(e)}
    return h.replace(/(<div class="sqbar">[\s\S]*?)(<\/div>)/,(m,a,b)=>a+btn()+b).replace('<div class="sqbar">',c+'<div class="sqbar">')};try{planHTML=g}catch(e){}}}
  wrap('dayOrderHTML',()=>cards(typeof seqDay!=='undefined'?seqDay:null));
  // rentals and expendables (GS19) are Production & Set Needs' own: grove-needs.js takes them in
  const asks=()=>links().some(l=>{const ix=idx(l.id);return ix&&(ix.rent||ix.scenes.some(sc=>(sc.setups||[]).some(su=>su.exp)))})||!!(H()&&[...H().records.keys()].some(i=>i.startsWith('nd~sp')));
  const needs=()=>{const h=H();return !!(h&&links().length&&h.canEdit(['needs'])&&asks()&&window.GroveNeeds&&GroveNeeds.fromPlans())};
  const _r=render;render=function(){_r();try{if(typeof PROD!=='undefined'&&PROD){const a=sync(),b=(window.GroveQ||(f=>f()))(needs);if(a||b)_r()}}catch(e){console.warn(e)}
    // the Light ID panel says where its rows come from
    try{const pp=document.getElementById('pp');const L=window.lpSel;const k=L&&SEQ.key[L];if(page==='Lighting Plan'&&pp&&k&&k.sp&&!pp.querySelector('.spi-src')){const hd=pp.querySelector('.phd');
      if(hd)hd.insertAdjacentHTML('afterend',`<div class="sec spi-src"><h3>Shot Plot</h3><div>Sc ${esc(k.sp.sc)} · ${esc(k.sp.name)}</div><div class="spi-srcb"><button type="button" class="btn" onclick="spiReview('${esc(L)}')">Open in Shot Plot</button>${canEdit()?`<button type="button" class="btn" onclick="spiUnlink('${esc(L)}')">Unlink</button>`:''}</div></div>`)}}catch(e){}};
  // a change from Shot Plot arrives: take it in
  let hooked=null;GroveBoard.opened(()=>{const h=H();if(!h||hooked===h)return;hooked=h;h.on(ids=>{if(ids.some(i=>/^sp~/.test(i))&&typeof PROD!=='undefined'&&PROD){const Q=window.GroveQ||(f=>f());
    // what the person typed is saved first, as their Undo step; what the plan brings is never one, so ⌘Z takes back their own last change
    if(typeof saveNow==='function')saveNow();const a=sync();if(a&&typeof saveNow==='function')Q(saveNow);const b=Q(needs);if(a||b||/Lighting Plan|Day Shooting Order/.test(typeof page!=='undefined'?page:''))GroveKeep.free(render)}})});

  Object.assign(window,{spiOpen:openImport,spiGo:go,spiDo:decide,spiReview:review,
    spiOn(k,i,v){const r=IM&&IM.plans[k]&&IM.plans[k].rows[i];if(!r)return;r.on=!!v;drawImport()},
    spiTo(k,i,v){const r=IM&&IM.plans[k]&&IM.plans[k].rows[i];if(!r)return;r.to=v;if(v==='+'&&!r.nl)r.nl=nextLetters(1)[0];drawImport()},
    spiKeep(k,i,v){const r=IM&&IM.plans[k]&&IM.plans[k].rows[i];if(!r)return;r.how=['b','r'].includes(v)?v:'k';drawImport()},
    spiMove:decideMove,
    IMpic(v){if(IM){IM.pic=!!v}},
    spiUnlink(L){if(!canEdit())return;const k=SEQ.key[L];if(!k||!k.sp)return;const st=spl()[k.sp.key];if(st){st.out=(st.out||[]).filter(x=>x!==k.sp.su).concat(k.sp.su)}delete k.sp;const h=H();if(h)h.note('seq',`Light ID ${L} unlinked from Shot Plot`);render()}});
  // a Light ID deleted here stays deleted (GS5): its setups don't come back by themselves as another letter
  {const f=window.lpDel;if(typeof f==='function')window.lpDel=function(L){const k=SEQ.key[L],h=H();if(k){const no=(key,su)=>{(SEQ.sgo=SEQ.sgo||{})[key+'~'+su]=1};if(k.sp)no(k.sp.key,k.sp.su);for(const l of links())for(const {su} of setups(l.id))if(su.g&&h&&su.g.pid===h.id&&su.g.L===L)no(l.id,su.id)}return f.apply(this,arguments)}}
  // Suggested (grove-suggest.js): the shots drawn in a linked plan that the Shot List doesn't have, scene by scene
  function suggested(){const out=[];if(typeof SEQ==='undefined'||!SEQ||!SEQ.shots)return out;const h=H(),M=byX();if(!h)return out;
    for(const l of links()){const ix=idx(l.id);if(!ix)continue;const st=(SEQ.spl||{})[l.id]||{},rec=(h.get('sps~'+l.id)||{}).d||{},no=rec.delu||{};
      // a scene in Shot Plot starts with a shot nobody made. Until something is written or drawn in it, it isn't suggested
      const own=s=>!s.d&&!s.ln&&!s.rg&&!s.cs&&(!s.sz||s.sz==='MS')&&(!s.mv||s.mv==='Static');
      for(const sc of ix.scenes){const m=sceneOf(l.id,sc);if(m.k==null)continue;for(const su of sc.setups){if((st.out||[]).includes(su.id)||gone(l.id,su.id))continue;
          for(const o of shotKeys(sc,su,m.k)){const s=o.s;if(!s.id||s.g&&s.g.pid===h.id||no[s.id]||linkedX(l.id,s,M)||own(s))continue;
            const L=lidOf(l.id,su);out.push({id:'sp:'+l.id+'~'+s.id,sc:m.k,sh:o.sh,name:String(s.num),key:l.id,s,su,L})}}}}
    return out}
  // a shot taken out of an imported setup: it keeps its link until its Light ID has taken that in, or been told not to
  const leaving=x=>{const sp=x.light&&SEQ.key[x.light]&&SEQ.key[x.light].sp;return !!(sp&&sp.key===x.spk&&((SEQ.spl||{})[sp.key]||{}).on&&(sp.shs||[]).some(k=>k===x.spx||k===x.sc+'|'+x.sh))};
  window.GroveSPI={setups,links,toPlace,gearFor,gearLoose,isOld,placed:(L,r)=>!!(r&&r.rid&&drawnIn(L).length),leaving,sync,pending,diff,rowsOf,sceneOf,suggested,linkedX,toL,gone,ungone,held,openImport,cards,wo(v){WO=!!v}};

  const css=`
.spi-b{border:1.5px solid #111;margin:12px 0;max-height:62vh;overflow:auto}
.spi-t{width:100%;border-collapse:collapse;font:400 12.5px Lato,sans-serif;color:#111}
.spi-t th{background:#111;color:#fff;font:900 11px Lato,sans-serif;letter-spacing:.05em;text-align:left;padding:7px 10px;position:sticky;top:0}
.spi-t td{border-top:1px solid #111;padding:8px 10px;vertical-align:top}.spi-t input[type=checkbox]{width:16px;height:16px;accent-color:#bd5103}.spi-t input:disabled{opacity:1;cursor:default}.spi-t td:first-child{width:28px}
.spi-t select.btn{font-size:12px;padding:3px 6px}
.spi-sh{display:inline-block;border:1.5px solid #111;padding:1px 6px;margin:0 4px 4px 0;font-weight:900;white-space:nowrap}
.spi-sh i{font-style:normal;font-weight:900;font-size:10.5px;color:#bd5103}.spi-sh i.d{color:#111;font-weight:700}
.spi-ln{display:flex;gap:8px;align-items:baseline;padding:4px 0}.spi-ln>span{flex:1;min-width:0}.spi-ln button{font:700 11.5px Lato,sans-serif;padding:3px 9px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer;flex:none}
.spi-w{font-weight:700;font-size:11.5px;margin-top:3px;color:#bd5103}
.spi-lk{font:900 10.5px Lato,sans-serif;letter-spacing:.05em}
.spi-keep{display:block;margin-top:6px}.spi-keep select{font:700 11.5px Lato,sans-serif;border:1.5px solid #111;padding:2px 4px;background:#fff}
.spi-pic{display:flex;gap:8px;align-items:center;font:700 12.5px Lato,sans-serif;margin:0 0 12px}
.spi-srcb{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.spi-srcb .btn{font-size:11.5px}
@media(max-width:700px){.spi-t thead{display:none}.spi-t tr{display:grid;grid-template-columns:28px 1fr;border-top:1.5px solid #111;padding:6px 0}.spi-t td{border:0;padding:3px 8px}.spi-t td:first-child{grid-row:span 4}}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();
