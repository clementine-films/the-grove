/* The Grove · a new draft shows what changes before it lands (rec 54, agreed Dec 21: per-change Accept or Ignore).
   Used when a Final Draft file or PDF is imported, and when a production is linked to another Script Desk script, once there are scenes
   here to compare with. The draft is taken in for real on a copy of the production (GroveBoard.dry), and what came out different is
   listed: scenes added, cut, renumbered and changed, with the days and shots each one touches. Nothing applies until Import.
   Each change is Accept (as it opens) or Ignore. Ignored: an added scene doesn't come in; a cut scene stays, as this production's own; a
   changed heading, synopsis, length, cast or wording stays as it is here (see GroveSD.decide). Ignoring the numbers keeps every
   scene's old one, and a scene that is new takes a letter after the scene before it (12A).
   An imported file has no lasting ids, so match() works out which scene is which (number, heading, words) and gives each one the id its
   scene here has; the merge then follows ids as it does for Script Desk. */
(function(){
  'use strict';
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clone=o=>JSON.parse(JSON.stringify(o)),U=v=>String(v||'').toUpperCase().replace(/\s+/g,' ').trim();
  const nid=()=>'fd'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const words=t=>new Set(String(t||'').toLowerCase().split(/[^a-z0-9']+/).filter(w=>w.length>2));
  const like=(A,B)=>{if(!A.size||!B.size)return 0;let n=0;for(const w of A)if(B.has(w))n++;return n/Math.max(A.size,B.size)};

  // each imported scene paired with the scene here it is. Runs inside dry(). Returns {sid: number here} and puts the ids on o's scenes
  function match(o){const N=GroveSD.sdNum,X=o.scenes||[],K=Object.keys(S).filter(k=>!S[k].cut),pair={},pairK=new Map(),usedX=new Set();
    const W=new Map(K.map(k=>[k,words((SCRIPTS[k]||{}).text)])),V=X.map(x=>words(x.text));
    const set=k=>U((S[k].sdv||{}).set||S[k].set),sameSet=(x,k)=>U(x.loc)===set(k)||U(x.loc)===U(S[k].set);
    const take=(i,k)=>{usedX.add(i);pairK.set(k,i)};const P=[];
    X.forEach((x,i)=>{const n=N(x.num);for(const k of K){const w=like(V[i],W.get(k)),st=sameSet(x,k),nm=n===N(k);const none=!V[i].size||!W.get(k).size;
        // the same words somewhere else in the script are the same scene moved; the same number alone needs its set or some of its words
        const p=w*.6+(st?.25:0)+(nm?.2:0)+(U(x.tod)===U(S[k].dn)?.05:0);if(w>=.5||st&&(w>=.2||nm||none)||nm&&(w>=.2||none))P.push([p,i,k])}});
    P.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);for(const [,i,k] of P)if(!usedX.has(i)&&!pairK.has(k))take(i,k);
    X.forEach(x=>{if(!x.sid)x.sid=nid()});for(const [k,i] of pairK){if(S[k].sdi)X[i].sid=S[k].sdi;pair[X[i].sid]=k}
    return pair}

  const slug=s=>[s.ie,s.set].filter(Boolean).join('. ')+(s.dn?' - '+s.dn:'');
  const nm=k=>CAST[k]?castName(CAST[k].ch||''):'';
  /* IM1: a role that is gone and one that is new, in scenes they share, may be one role renamed. Each is asked about once, before the review.
     Yes = the draft carries it as a rename (o.ren), the way Script Desk sends one, so the number, actor, days and paperwork stay */
  const FE='Featured Extras';
  function rolesNow(){const R=new Map();for(const k in CAST){const scs=Object.keys(S).filter(n=>(S[n].cast||[]).some(x=>String(x)===String(k)));if(scs.length)R.set('cast|'+GroveBoard.fdKey(CAST[k].ch),{c:'cast',n:CAST[k].ch,no:castNo(k),scs})}
    for(const e of Object.values(EL))if(e.cat===FE){const scs=elScenes(e.id).map(String);if(scs.length)R.set(FE+'|'+GroveBoard.fdKey(e.name),{c:FE,n:e.name,no:1e6,scs})}return R}
  function asksOf(A,B,at){const names=X=>new Set([...X.values()].map(r=>GroveBoard.fdKey(r.n)));const a=names(A),b=names(B);const gone=[...A.values()].filter(r=>!b.has(GroveBoard.fdKey(r.n))).sort((x,y)=>x.no-y.no),nw=[...B.values()].filter(r=>!a.has(GroveBoard.fdKey(r.n)));
    return gone.map(g=>{const was=new Set(g.scs.map(k=>at[k]).filter(Boolean));return {c:g.c,from:g.n,L:nw.map(r=>({n:r.n,k:r.scs.filter(k=>was.has(k)).length})).filter(x=>x.k).sort((x,y)=>y.k-x.k)}}).filter(x=>x.L.length)}
  async function askRoles(asks,o){const took=new Set(),ren=[];for(const q of asks){const L=q.L.filter(x=>!took.has(x.n));if(!L.length)continue;const F=castName(q.from),T=n=>castName(n);
      const a=await GroveAsk.pick('Same Role?',L.length===1?`${F} isn’t in this draft. ${T(L[0].n)} is new.`:`${F} isn’t in this draft.`,L.length===1?[['0','Same Role'],['','New Role']]:L.slice(0,4).map((x,i)=>[String(i),'Now '+T(x.n)]).concat([['','None of These']]));
      if(a==null)return false;if(a==='')continue;took.add(L[+a].n);ren.push({c:q.c,tc:q.c,from:q.from,to:L[+a].n,at:Date.now()})}
    if(ren.length)o.ren=(o.ren||[]).concat(ren);return true}
  // what the draft does here: {added, cut, ren, chg}. fd = an imported file
  function work(h,o,sd,fd){return GroveBoard.dry(h,sd,()=>{const pair=fd?match(o):{};const B={},C0={},RL0=rolesNow();for(const k in CAST)C0[k]=nm(k);
      const day=k=>{const L=[];for(const d in BOARD)if((BOARD[d]||[]).some(r=>r.t==='STRIP'&&String(r.sc)===String(k)))L.push(+d);return L.sort((a,b)=>a-b)};
      const ks=k=>({n:k,slug:slug(S[k]),day:day(k),shots:Object.values(SEQ.shots||{}).filter(x=>String(x.sc)===String(k)).length});
      for(const k in S)B[k]=Object.assign({s:clone(S[k]),t:(SCRIPTS[k]||{}).text||'',cast:(S[k].cast||[]).map(String)},ks(k));
      const len={};for(const k in S)len[k]=+((S[k].sdv||{}).e8)||+S[k].e8||0;
      const out={pair,len,added:[],cut:[],ren:[],chg:[],same:[],roles:(o.ren||[]).map(r=>[castName(r.from),castName(r.to)])};
      GroveSD.decide({pair,keep:[],f:{},look:out},()=>GroveSD.merge(fd?GroveBoard.fdChoices(o,(PROD&&PROD.fdc)||{}):o,fd?'Script':'Script Desk'));
      const at=out.at||{},now={};for(const k in at)now[at[k]]=k;
      out.asks=asksOf(RL0,rolesNow(),at);
      for(const k of Object.keys(S).sort(scCmp))if(now[k]==null)out.added.push({id:S[k].sdi||'',n:k,slug:slug(S[k])});
      for(const k of Object.keys(B).sort(scCmp)){const b=B[k],n=at[k],s=n!=null?S[n]:null;
        if(!s){if(b.s.src==='sd'||pair)out.cut.push(b);continue}if(s.cut&&!b.s.cut){out.cut.push(b);continue}if(s.cut)continue;
        if(n!==k)out.ren.push([k,n]);const L=[];
        if(slug(s)!==b.slug||JSON.stringify(s.mods||[])!==JSON.stringify(b.s.mods||[]))L.push({f:'head',l:'Heading',a:b.slug+((b.s.mods||[]).length?' ('+b.s.mods.join(', ')+')':''),b:slug(s)+((s.mods||[]).length?' ('+s.mods.join(', ')+')':'')});
        if((s.syn||'')!==(b.s.syn||''))L.push({f:'syn',l:'Synopsis',a:b.s.syn||'None',b:s.syn||'None'});
        const t=(SCRIPTS[n]||{}).text||'',flat=x=>x.replace(/\s+/g,' ').trim(),re=!(b.t&&t)||flat(t)!==flat(b.t);
        // nobody rewrote it: another length only says the page breaks moved (IM4)
        if(+s.e8!==+b.s.e8&&!re&&(s.pts||0)===(b.s.pts||0))out.same.push(k);else if(+s.e8!==+b.s.e8)L.push({f:'e8',l:'Pages',a:pages(b.s.e8),b:pages(s.e8)});
        {const c=(s.cast||[]).map(String),gone=b.cast.filter(x=>!c.includes(x)).map(x=>C0[x]).filter(Boolean),nw=c.filter(x=>!b.cast.includes(x)).map(nm).filter(Boolean);if(gone.length||nw.length)L.push({f:'cast',l:'Cast',a:gone.join(', '),b:nw.join(', '),pm:1})}
        if(b.t&&t&&re)L.push({f:'text',l:'Script',a:'',b:'Lines Changed'});
        if(L.length)out.chg.push(Object.assign({},b,{to:n,L}))}
      return out})}

  // ---- the page itself
  let ST=null;
  const seg=(k,on)=>`<span class="gdr-s" role="group"><button type="button" class="${on?'on':''}" aria-pressed="${on}" data-k="${e(k)}" data-v="1">Accept</button><button type="button" class="${on?'':'on'}" aria-pressed="${!on}" data-k="${e(k)}" data-v="0">Ignore</button></span>`;
  const on=k=>!ST.no.has(k);
  const where=b=>[b.day.length?'Day '+b.day.join(', '):'',b.shots?`${b.shots} Shot${b.shots===1?'':'s'}`:''].filter(Boolean).join(' · ');
  function rows(){const W=ST.W,fd=ST.fd;const G=[];
    const row=(k,a,b,own)=>`<div class="gdr-r${on(k)?'':' off'}"><div>${a}${b?`<small>${b}</small>`:''}</div>${own?'':seg(k,on(k))}</div>`;
    if(W.added.length)G.push(['add','Added',W.added.length,W.added.map(x=>row('add:'+x.id,`<b>${e(x.n)}</b> ${e(x.slug)}`)).join('')]);
    if(W.cut.length)G.push(['cut','Cut',W.cut.length,W.cut.map(x=>row('cut:'+x.n,`<b>${e(x.n)}</b> ${e(x.slug)}`,e(where(x)))).join('')]);
    if(W.roles.length)G.push(['role','Renamed Roles',W.roles.length,W.roles.map(([a,b])=>row('role:'+a,`<span class="gdr-n">${e(a)} → <b>${e(b)}</b></span>`,'',1)).join('')]);
    if(W.ren.length)G.push(['ren','Renumbered',W.ren.length,row('ren:all',W.ren.map(([a,b])=>`<span class="gdr-n">${e(a)} → <b>${e(b)}</b></span>`).join(' '),'',!fd)]);
    if(W.chg.length)G.push(['chg','Changed',W.chg.length,W.chg.map(x=>`<div class="gdr-c"><div class="gdr-h"><b>${e(x.n)}</b> ${e(x.slug)}<small>${e(where(x))}</small></div>${x.L.map(l=>row(`chg:${x.n}:${l.f}`,l.pm?`<i>${l.l}</i> ${[l.b?`<b>+ ${e(l.b)}</b>`:'',l.a?`<s>${e(l.a)}</s>`:''].filter(Boolean).join(' ')}`:`<i>${l.l}</i> ${l.a?`<s>${e(l.a)}</s> `:''}<b>${e(l.b)}</b>`,'',!fd&&['cast','e8','text'].includes(l.f))).join('')}</div>`).join('')]);
    return G}
  const keysOf=g=>{const W=ST.W;return g==='add'?W.added.map(x=>'add:'+x.id):g==='cut'?W.cut.map(x=>'cut:'+x.n):g==='ren'?['ren:all']:g==='role'?[]:W.chg.flatMap(x=>x.L.filter(l=>ST.fd||!['cast','e8','text'].includes(l.f)).map(l=>`chg:${x.n}:${l.f}`))};
  function draw(){const m=document.getElementById('gDraft');if(!m)return;const G=rows();const b=m.querySelector('.gdr-b'),y=b?b.scrollTop:0,a=document.activeElement,ak=a&&m.contains(a)&&a.dataset?[a.dataset.k,a.dataset.v,a.dataset.g]:null;
    m.innerHTML=`<div class="gdr-bg"></div><div class="gdr" role="dialog" aria-modal="true" aria-labelledby="gdrT"><h3 id="gdrT">Review New Draft</h3><div class="gdr-t">${e(ST.title)}</div>
      <div class="gdr-b">${G.length?G.map(([k,l,n,h])=>{const K=keysOf(k),many=K.length>1;const f=!!ST.fold[k];return `<section><div class="gdr-g"><button type="button" class="gdr-f" data-f="${k}" aria-expanded="${!f}"><i aria-hidden="true">${f?'▸':'▾'}</i>${l} <b>${n}</b></button>${many?`<span class="gdr-all"><button type="button" data-g="${k}" data-v="1">Accept All</button><button type="button" data-g="${k}" data-v="0">Ignore All</button></span>`:''}</div>${f?'':h}</section>`}).join(''):'<p>No changes.</p>'}</div>
      <div class="gdr-ft"><button type="button" class="gdr-no">Cancel</button><button type="button" class="gdr-go">Import</button></div></div>`;
    m.querySelector('.gdr-b').scrollTop=y;if(ak){const f=ak[0]?m.querySelector(`[data-k="${CSS.escape(ak[0])}"][data-v="${ak[1]}"]`):ak[2]?m.querySelector(`[data-g="${ak[2]}"][data-v="${ak[1]}"]`):null;if(f)f.focus({preventScroll:true})}}
  // the length the last draft gave a scene here (one typed over it stays typed)
  const S_=k=>{const b=ST.W.len[k];return b||0};
  function decided(){const W=ST.W,D={pair:W.pair,keep:[],f:{},no:[]},off=ST.no;const o=ST.o;
    for(const x of W.cut)if(off.has('cut:'+x.n))D.keep.push(x.n);
    for(const x of W.chg)for(const l of x.L)if(off.has(`chg:${x.n}:${l.f}`))(D.f[x.n]=D.f[x.n]||[]).push(l.f);
    const drop=new Set(W.added.filter(x=>off.has('add:'+x.id)).map(x=>x.id));
    // a scene nobody rewrote keeps the length it had: the draft carries it, so it isn't asked again (IM4)
    if(ST.fd){for(const x of o.scenes){const k=W.pair[x.sid];if(k!=null&&W.same.includes(k)&&S_(k))x.pages=GroveScript.fmt8(S_(k))}o.scenes=o.scenes.filter(x=>!drop.has(x.sid));if(off.has('ren:all'))oldNums(o,W)}else D.no=[...drop];
    return D}
  // the numbers here stay: each scene goes by its old one, and a new scene takes a letter after the scene before it
  function oldNums(o,W){const N=GroveSD.sdNum,used=new Set(Object.values(W.pair).map(N));let prev='';const L=k=>k<26?String.fromCharCode(65+k):String.fromCharCode(64+Math.floor(k/26))+String.fromCharCode(65+k%26);
    for(const x of o.scenes){const k=W.pair[x.sid];if(k!=null){x.num=k;prev=String(k).replace(/\s+pt\s+\d+$/i,'');continue}
      const n=N(x.num);if(!used.has(n)&&!prev){used.add(n);prev=n;continue}const b=(prev||n).replace(/[A-Z]+$/,'')||n;let i=0,v;do{v=b+L(i++)}while(used.has(v));used.add(v);x.num=v;x.base=v;x.of='';x.pt=0;x.pts=0;x.part='';prev=v}}
  /* review(h, o, {title, sd, fd}) → what was decided (for fdLink / sdLink), null when cancelled, or an empty decision when there is
     nothing here yet to compare with. o is the draft; an ignored scene is taken out of it */
  async function review(h,o,opt){let W=work(h,o,opt.sd,opt.fd);if(!h.all('scene').length)return {pair:W.pair,keep:[],f:{},no:[]};
    if(opt.fd&&W.asks.length){if(!await askRoles(W.asks,o))return null;if((o.ren||[]).length)W=work(h,o,opt.sd,opt.fd)}
    ST={W,o,fd:!!opt.fd,title:opt.title||'',no:new Set(),fold:{}};let m=document.getElementById('gDraft');if(!m){m=document.createElement('div');m.id='gDraft';document.body.appendChild(m)}m.hidden=false;draw();const back=document.activeElement;
    return new Promise(res=>{const end=v=>{m.onclick=null;document.removeEventListener('keydown',key,true);m.hidden=true;m.innerHTML='';if(back&&back.isConnected&&back.focus)back.focus({preventScroll:true});ST=null;res(v)};
      const key=ev=>{if(ev.key==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();end(null);return}
        if(ev.key==='Tab'){const F=[...m.querySelectorAll('button')];const i=F.indexOf(document.activeElement);if(i<0||ev.shiftKey&&!i||!ev.shiftKey&&i===F.length-1){ev.preventDefault();F[ev.shiftKey?F.length-1:0].focus()}}else if(!/^(Enter| )$/.test(ev.key))ev.stopPropagation()};
      document.addEventListener('keydown',key,true);
      m.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.classList.contains('gdr-no'))return end(null);if(b.classList.contains('gdr-go'))return end(decided());
        if(b.dataset.f){ST.fold[b.dataset.f]=!ST.fold[b.dataset.f];draw();const f=m.querySelector(`[data-f="${b.dataset.f}"]`);if(f)f.focus({preventScroll:true});return}
        for(const k of b.dataset.g?keysOf(b.dataset.g):[b.dataset.k])b.dataset.v==='1'?ST.no.delete(k):ST.no.add(k);draw()};
      const g=m.querySelector('.gdr-go');if(g)g.focus({preventScroll:true})})}
  const st=document.createElement('style');st.textContent=`#gDraft{position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center}#gDraft[hidden]{display:none}
 #gDraft .gdr-bg{position:absolute;inset:0;background:rgba(17,17,17,.45)}.gdr{position:relative;display:flex;flex-direction:column;background:#fbf9f5;color:#111;width:min(760px,calc(100% - 32px));max-height:calc(100% - 48px);padding:20px 24px;border-top:4px solid #bd5103;font:14px/1.45 Lato,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.35);box-sizing:border-box}
 .gdr h3{font:600 24px "EB Garamond",serif;margin:0}.gdr-t{font-weight:700;margin:2px 0 10px;overflow-wrap:anywhere}.gdr-b{overflow:auto;overscroll-behavior:contain;min-height:0;border-top:1.5px solid #111}
 .gdr-g{display:flex;align-items:center;justify-content:space-between;gap:10px;position:sticky;top:0;background:#fbf9f5;padding:9px 0 6px;z-index:1}.gdr button{font:700 12.5px Lato,sans-serif;color:#111;background:#fff;border:1.5px solid #111;padding:5px 11px;cursor:pointer}
 .gdr .gdr-f{border:0;background:none;padding:0;font-size:15px;font-weight:900}.gdr-f i{font-style:normal;color:#bd5103;display:inline-block;width:16px}.gdr-f b{color:#bd5103;margin-left:3px}.gdr .gdr-all button{border:0;background:none;padding:3px 0 3px 12px;color:#bd5103;font-weight:900}
 .gdr-r{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:7px 0;border-top:1px solid #ddd6c9}.gdr-r>div{min-width:0;overflow-wrap:anywhere}.gdr small{display:block;font-size:12px;font-weight:700}.gdr-r i{font-style:normal;display:inline-block;min-width:74px;font-weight:700}.gdr-r.off>div{opacity:.6;text-decoration:line-through}
 .gdr-c{border-top:1px solid #111;padding:7px 0 2px}.gdr-h{font-weight:700}.gdr-c .gdr-r{padding:5px 0 5px 14px}.gdr-n{display:inline-block;margin:0 12px 2px 0;white-space:nowrap}.gdr-s{display:inline-flex;flex:none}.gdr-s button+button{border-left:0}.gdr-s button.on{background:#111;color:#fff}
 .gdr-ft{display:flex;gap:8px;justify-content:flex-end;padding-top:14px}.gdr .gdr-go{background:#bd5103;border-color:#bd5103;color:#fff;padding:8px 18px}.gdr .gdr-no{padding:8px 14px}
 @media(max-width:700px){.gdr{padding:16px;max-height:calc(100% - 20px);width:calc(100% - 16px)}.gdr-r{flex-wrap:wrap}.gdr-s{margin-left:auto}.gdr button{min-height:38px}.gdr .gdr-f{min-height:32px}}`;document.head.appendChild(st);
  window.GroveDraft={review,match,_work:work};
})();
