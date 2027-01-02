/* The Grove · Budget & Books · History (Stage C (5) Part 4, Jan 2, 2027). One list of every change to the budget, each with Put Back.
   Read where the budget is saved (sensWrite in grove-data.js), so it holds what any tool did, not only what was typed here.
     bbu~YYYYMM[a..]   money. {e: {id: {at, by, w, v, fr, d, eff, j, sd, hx, ref, bk}}}
       v the version · fr where it was made · d a group's own title · eff what the Grand Total moved · j its changes (JSON, below)
       sd other tools' records an Accept or Deny wrote (what put them back needs) · hx the old Incoming entries it stands for
       ref the change it put back ("id" or "id|i") · bk {all:1} or {i:1}: what has been put back
   A change: {t:'l' a line's fields, 'i' added, 'x' removed, 'm' moved to another account, 'o' order, 'b' anything else in the budget, 'n' a note}.
   Typing waits a moment, so a number is one change, not one per key. A locked version is never written, and its changes have no Put Back.
   act(o, fn): everything fn saves is one change, named by o {d, fr, side, st}. */
(function(){
  'use strict';
  const B=()=>window.GroveBB,H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>B().e(t),money=n=>B().money(n),num=v=>B().num(v),J=v=>e(JSON.stringify(v));
  const clone=o=>o===undefined?undefined:JSON.parse(JSON.stringify(o)),parse=s=>{try{return s?JSON.parse(s):null}catch(x){return null}};
  const same=(a,b)=>stable(a)===stable(b);
  const stable=o=>o===undefined||o===null?'null':Array.isArray(o)?'['+o.map(stable).join()+']':typeof o==='object'?'{'+Object.keys(o).filter(k=>o[k]!==undefined&&o[k]!==null).sort().map(k=>JSON.stringify(k)+':'+stable(o[k])).join()+'}':JSON.stringify(o);
  const r2=n=>Math.round(n*100)/100;
  const WAIT=1300;let BASE=new Map(),SIDE=new Map(),MODE='',HX=null,T=0,ACT=null,ME=0;
  const isBud=id=>id==='bb'||id.startsWith('bbl~');
  /* what I wrote, and only that: a teammate's change can land between two of mine, or before the wait is over, and is theirs to log.
     BASE id → [[before, after]…], one pair for each run of my own writes */
  function saw(h,id,prev,mode,next){if(ME||id.startsWith('bbu~'))return;
    if(!isBud(id)){if(ACT&&ACT.side&&!SIDE.has('s:'+id))SIDE.set('s:'+id,prev);return}
    if(mode==='quiet'&&!ACT)return;if(mode==='quiet')mode='';
    if(HX&&(HX!==h||MODE!==mode)||!ACT&&BASE.size&&tool()!==FROM)flush();
    HX=h;MODE=mode;if(!BASE.size)FROM=tool();{const S=BASE.get(id),z=S&&S[S.length-1];if(z&&z[1]===prev)z[1]=next;else if(S)S.push([prev,next]);else BASE.set(id,[[prev,next]])}clearTimeout(T);if(!ACT)T=setTimeout(flush,WAIT)}
  function sawR(id,cur){if(!ME&&ACT&&ACT.side&&!SIDE.has('r:'+id))SIDE.set('r:'+id,cur&&!cur.x?cur._j||JSON.stringify(cur.d):null)}
  let FROM='';const tool=()=>{try{return GroveBoard.tool()||''}catch(x){return ''}};
  const TOOLN={budget:'Typed',sched:'Schedule',seq:'Shot List Sequencer',needs:'Set Needs',people:'People',loc:'Locations',clear:'Clearances',rights:'Rights',fest:'Festival Plan',hat:'Producer Hat',call:'Call Sheets',post:'Post Schedule',onset:'On-Set Paperwork',dpr:'DPRs'};
  function act(o,fn){if(ACT)return fn();flush();ACT=o||{};const h=H();if(h)h._act=1;try{return fn()}finally{const a=ACT;if(h)h._act=0;try{flush(a)}catch(x){console.error(x)}ACT=null}}

  // ---------- what is different
  const LF=['d','a','u','x','y','r','f','vn','py','pp','bs','note','tg','no','ph','n','sub'];
  function diffL(w,n){const ops=[];const ix=L=>{const m=new Map();for(const a in (L&&L.A)||{})L.A[a].forEach((r,i)=>{if(r&&r.id)m.set(r.id,{r,a,i,af:i?L.A[a].slice(Math.max(0,i-12),i).map(q=>q.id).reverse():''})});return m};const W=ix(w),N=ix(n);
    const per=(M,z)=>z.r.pr&&M.get(z.r.pr)?M.get(z.r.pr).r.d||'':'';const moved=new Set();
    for(const [id,z] of N){const o=W.get(id);if(!o){ops.push({t:'i',a:z.a,id,d:z.r.d||'',pn:per(N,z),row:z.r,af:z.af});moved.add(z.a);continue}
      if(o.a!==z.a){ops.push({t:'m',id,d:z.r.d||'',a:o.a,to:z.a,af:o.af});moved.add(z.a);moved.add(o.a)}
      const f={};for(const k of new Set(Object.keys(o.r).concat(Object.keys(z.r)))){if(k==='id'||k==='k'||/^_/.test(k))continue;if(!same(o.r[k],z.r[k])&&!(blank(o.r[k])&&blank(z.r[k])))f[k]=[o.r[k]??null,z.r[k]??null]}
      if(f.sub&&Array.isArray(f.sub[0])&&Array.isArray(f.sub[1])&&f.sub[0].map(q=>q.id).join()===f.sub[1].map(q=>q.id).join()){const S=f.sub;delete f.sub;S[1].forEach((q,i)=>{const p=S[0][i],g={};for(const k of new Set(Object.keys(p).concat(Object.keys(q))))if(k!=='id'&&!same(p[k],q[k])&&!(blank(p[k])&&blank(q[k])))g[k]=[p[k]??null,q[k]??null];if(Object.keys(g).length)ops.push({t:'l',id,sid:q.id,a:z.a,k:'line',d:(z.r.d||'Line')+' · '+(q.d||'Item'),pn:per(N,z),f:g})})}
      if(Object.keys(f).length)ops.push({t:'l',id,a:z.a,k:z.r.k,d:z.r.d||o.r.d||'',pn:per(N,z),f})}
    for(const [id,z] of W)if(!N.has(id)){ops.push({t:'x',a:z.a,id,d:z.r.d||'',pn:per(W,z),row:z.r,af:z.af});moved.add(z.a)}
    for(const a in (n&&n.A)||{}){if(moved.has(a))continue;const p=((w&&w.A)||{})[a];if(!p)continue;const x=p.map(r=>r.id),y=n.A[a].map(r=>r.id);if(x.join()!==y.join())ops.push({t:'o',a,w:x,n:y})}
    return ops}
  const blank=v=>v==null||v===''||Array.isArray(v)&&!v.length;
  // what each version holds of its own, and what the production shares. The number is how deep its entries go
  const OWN={g:1,gm:1,fr:3,pk:1,cf:1,cg:1,cont:0,cc:0,off:0},SHR={chart:2,setup:1,items:1,units:0,uh:1,tier:1,mark:1,vend:1,gn:1,tags:0};
  const NOSET=new Set(['adv','done','skipped','sched']);
  function walk(ops,base,p,w,n,deep){if(same(w,n)||blank(w)&&blank(n))return;if(deep&&(w==null||typeof w==='object')&&(n==null||typeof n==='object')){for(const k of new Set(Object.keys(w||{}).concat(Object.keys(n||{}))))walk(ops,base,p.concat(k),(w||{})[k],(n||{})[k],deep-1);return}
    ops.push({t:'b',p:base.concat(p),w:w===undefined?null:w,n:n===undefined?null:n})}
  function diffB(w,n){const by={},cv=n.cv||'v1';const put=(v,o)=>{(by[v]=by[v]||[]).push(...o)};const wv=(w&&w.vers)||[];
    for(const x of n.vers||[]){const o=wv.find(z=>z.id===x.id);if(!o){if(w&&wv.length)put(x.id,[{t:'n',d:'Version Created',nw:x.name||''}]);continue}
      if(!!o.locked!==!!x.locked){put(x.id,[{t:'n',d:x.locked?'Version Locked':'Version Unlocked',nw:x.name||''}]);continue}
      if(!!o.orig!==!!x.orig&&x.orig)put(x.id,[{t:'n',d:'Marked as Original',nw:x.name||''}]);
      if(x.locked)continue;const a=B().ownFor(w,o)||{},b=x.own||B().ownFor(n,x)||{},ops=[];for(const k in OWN)walk(ops,['own'],[k],a[k],b[k],OWN[k]);if(ops.length)put(x.id,ops)}
    const sh=[];for(const k in SHR)walk(sh,[],[k],(w||{})[k],n[k],SHR[k]);const S=sh.filter(o=>!(o.p[0]==='setup'&&NOSET.has(o.p[1])));if(S.length)put(cv,S);return by}

  // two runs of my writes read as one: the same field twice is its first Was and its last Now
  function joinOps(L){const m=new Map(),out=[];for(const o of L){const k=o.t==='l'?'l'+o.id+'~'+(o.sid||''):o.t==='b'?'b'+JSON.stringify(o.p):null;const q=k&&m.get(k);if(!q){if(k)m.set(k,o);out.push(o);continue}
      if(o.t==='b'){q.n=o.n;continue}q.d=o.d;q.a=o.a;for(const f in o.f)q.f[f]=q.f[f]?[q.f[f][0],o.f[f][1]]:o.f[f]}
    return out.filter(o=>o.t==='b'?!same(o.w,o.n):o.t!=='l'||(Object.keys(o.f).forEach(f=>{if(same(o.f[f][0],o.f[f][1]))delete o.f[f]}),Object.keys(o.f).length))}

  // ---------- kept
  const chunk=()=>{const h=HX||H(),d=new Date(),k='bbu~'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0');for(let i=0;i<26;i++){const id=k+(i?String.fromCharCode(96+i):'');const r=h._sens.get(id);if(!r||(r._j||'').length<300000)return id}return k+'z'};
  function put(h,id,fn,step){const d=clone(h.sens(id))||{e:{}};d.e=d.e||{};fn(d.e);ME++;try{const go=()=>h.sensPut(id,'money',d);step?go():h.quiet(go)}finally{ME--}}
  function flush(a0){clearTimeout(T);const a=a0&&a0.d!==undefined||a0&&a0.fr?a0:ACT||{};const h=HX,W=BASE,S=SIDE,mode=MODE,from=FROM;BASE=new Map();SIDE=new Map();HX=null;MODE='';if(!h||!W.size||!B())return null;
    const raw1=h.sens('bb')||{},raw0=W.has('bb')?parse(W.get('bb')[0][0]):raw1;const on0=!!((raw0||{}).setup||{}).done,on1=!!(raw1.setup||{}).done;if(!on1)return null;
    // what a budget starts with isn't a list of changes to it
    const by=!on0?{[raw1.cv||'v1']:[{t:'n',d:'Budget Started',nw:((raw1.vers||[]).find(z=>z.id===(raw1.cv||'v1'))||{}).name||''}]}:W.has('bb')?W.get('bb').reduce((o,[p,n])=>{const d=diffB(parse(p),parse(n));for(const v in d)o[v]=joinOps((o[v]||[]).concat(d[v]));return o},{}):{};if(!on0)W.clear();
    for(const [id,sg] of W){if(id==='bb'||sg[0][0]==null)continue;const v=id.slice(4),x=(raw1.vers||[]).find(z=>z.id===v);if(x&&x.locked&&(((raw0||{}).vers||[]).find(z=>z.id===v)||{}).locked)continue;const o=joinOps(sg.flatMap(([p,n])=>diffL(parse(p),parse(n))));if(o.length)by[v]=(by[v]||[]).concat(o)}
    // Incoming's own list keeps what was decided (Schedule's numbers are read from it); its new lines name this change
    const had=new Set(((raw0||{}).hist||[]).map(z=>z.at+'|'+z.what)),hist=(raw1.hist||[]).filter(z=>!had.has(z.at+'|'+z.what));
    const cv=raw1.cv||'v1';const deny=hist.length&&hist.every(z=>z.st==='d');if(hist.length&&!Object.keys(by).length)by[cv]=[];
    const side=[];if(a.side||hist.length){for(const [k,j] of S){const id=k.slice(2),sens=k[0]==='s',w=parse(j)||{},n=(sens?h.sens(id):(h.get(id)||{}).d)||{};const ch={};for(const q of new Set(Object.keys(w).concat(Object.keys(n))))if(!same(w[q],n[q]))ch[q]=[w[q]??null,n[q]??null];if(Object.keys(ch).length)side.push({id,s:sens?1:0,nw:j==null?1:0,ch})}
      const wi=(raw0||{}).inc||{},ni=raw1.inc||{};for(const q of new Set(Object.keys(wi).concat(Object.keys(ni))))if(!same(wi[q],ni[q]))side.push({inc:q,w:wi[q]??null,n:ni[q]??null})}
    const out=[],at=Date.now();let who='';try{who=h.myName()||''}catch(x){}
    const mk=(v,ops,o)=>{const z=Object.assign({at,by:(window.CFAccount&&CFAccount.user&&CFAccount.user()||{}).uid||'',w:who,v,fr:o&&o.fr||a.fr||(mode==='undo'?'Undo':TOOLN[from]||'Typed'),j:JSON.stringify(ops)},o||{});delete z.fr0;if(a.ref)z.ref=a.ref;out.push(z);return z};
    for(const v in by){const ops=by[v],notes=ops.filter(o=>o.t==='n'),R=ops.filter(o=>o.t!=='n');for(const o of notes)if(!a.d||o.d!=='Version Created')mk(v,[o]);if(!R.length&&!(hist.length&&v===cv))continue;
      if(hist.length){const one=hist.length===1;mk(v,R,{fr:one?hist[0].from:'Incoming',d:one?hist[0].what:deny?'Denied':'Accept All',...(one?{st:deny?'d':'a'}:{}),hx:hist.map(z=>z.at+'|'+z.what),...(one?{iw:hist[0].was==null?'—':String(hist[0].was),in:String(hist[0].now??'')}:{}),...(side.length?{sd:JSON.stringify(side)}:{})});continue}
      if(a.d){mk(v,R,Object.assign({d:a.d},side.length?{sd:JSON.stringify(side)}:{}));continue}
      // names of tags and units go with the change that used them
      const weak=R.filter(o=>o.t==='b'&&(o.p[0]==='tags'||o.p[0]==='units')),str=R.filter(o=>!weak.includes(o));if(!str.length){mk(v,weak);continue}
      // a person goes with their lines
      const G=[];const P=new Map();for(const o of str){if((o.t==='i'||o.t==='x')&&o.row){const pid=o.row.k==='person'?o.id:o.row.pr;const key=o.t+pid;if(pid&&str.some(q=>q.t===o.t&&q.id===pid)){if(P.has(key)){P.get(key).push(o);continue}const g=[o];P.set(key,g);G.push(g);continue}}G.push([o])}
      for(const g of P.values())g.sort((x,y)=>(y.row.k==='person')-(x.row.k==='person'));
      if(G.length>6)mk(v,str.concat(weak),{d:`${G.length} Changes`});else G.forEach((g,i)=>mk(v,i?g:g.concat(weak),g.length>1?{d:g[0].d||'Person'}:{}))}
    if(!out.length)return null;
    // what each moved the Grand Total by: the budget with it, less the budget without it
    try{const byV={};for(const z of out)(byV[z.v]=byV[z.v]||[]).push(z);for(const v in byV){if(!(raw1.vers||[]).some(q=>q.id===v&&!q.locked))continue;const L1=h.sens('bbl~'+v);if(!L1)continue;const t1=total(raw1,L1,v);let lim=0;for(const z of byV[v]){const ops=parse(z.j)||[];if(!ops.length||ops.every(o=>o.t==='o'||o.t==='n')||++lim>12)continue;const b=clone(raw1),L=clone(L1);ops.slice().reverse().forEach(o=>inv(b,L,v,o,1));const d=r2(t1-total(b,L,v));if(d)z.eff=d}}}catch(x){console.error(x)}
    const c=(()=>{HX=h;try{return chunk()}finally{HX=null}})();put(h,c,E=>{out.forEach((z,i)=>{E[at.toString(36)+Math.random().toString(36).slice(2,5)+i]=z})});
    try{if(B().tab_==='History')setTimeout(()=>B().render2(),0)}catch(x){}return out}
  const total=(raw,L,v)=>B().withRaw(raw,()=>{const b=B().BB(v);return B().calc(Object.defineProperty(clone(L),'_v',{value:v,enumerable:false}),b).total});

  // ---------- taken back: in a copy of the record (raw) and of the version's lines. false = what it changed is no longer there
  // after the nearest line that was above it and is still there; first when it was first, or when none of them are
  const put1=(R,r,af)=>{for(const id of af||[]){const i=R.findIndex(q=>q.id===id);if(i>=0){R.splice(i+1,0,r);return}}(af||'').length>=12?R.push(r):R.unshift(r)};
  function inv(raw,L,v,o,dry){const at=id=>{for(const a in L.A)for(let i=0;i<L.A[a].length;i++)if(L.A[a][i].id===id)return [a,i,L.A[a][i]];return null};
    if(o.t==='l'){const z=at(o.id);if(!z)return false;let r=z[2];if(o.sid){r=(r.sub||[]).find(q=>q.id===o.sid);if(!r)return false}for(const k in o.f){const w=o.f[k][0];if(w==null)delete r[k];else r[k]=clone(w)}return true}
    if(o.t==='i'){const z=at(o.id);if(!z)return false;L.A[z[0]].splice(z[1],1);if(z[2].k==='person')L.A[z[0]]=L.A[z[0]].filter(r=>r.pr!==o.id);if(!L.A[z[0]].length)delete L.A[z[0]];return true}
    if(o.t==='x'){if(at(o.id))return false;const R=L.A[o.a]=L.A[o.a]||[];const r=clone(o.row);if(r.pr&&!R.some(q=>q.id===r.pr))delete r.pr;put1(R,r,o.af);return true}
    if(o.t==='m'){const z=at(o.id);if(!z||z[0]!==String(o.to))return false;const r=L.A[z[0]].splice(z[1],1)[0];if(!L.A[z[0]].length)delete L.A[z[0]];const R=L.A[o.a]=L.A[o.a]||[];put1(R,r,o.af);return true}
    if(o.t==='o'){const R=L.A[o.a];if(!R)return false;const p=new Map(o.w.map((id,i)=>[id,i]));const K=R.filter(r=>p.has(r.id)).sort((x,y)=>p.get(x.id)-p.get(y.id));let i=0;L.A[o.a]=R.map(r=>p.has(r.id)?K[i++]:r);return true}
    if(o.t==='b'){const set=(root,p)=>{let t=root;for(let i=0;i<p.length-1;i++){if(t[p[i]]==null||typeof t[p[i]]!=='object'){if(o.w==null)return;t[p[i]]={}}t=t[p[i]]}const k=p[p.length-1];if(o.w==null)delete t[k];else t[k]=clone(o.w)};
      if(o.p[0]==='own'){const x=(raw.vers||[]).find(z=>z.id===v);if(!x)return false;if(!x.own)x.own=clone(B().ownFor(raw,x));set(x.own,o.p.slice(1));if(raw.cv===v)set(raw,o.p.slice(1))}else set(raw,o.p);return true}
    return false}

  // ---------- read
  function all(){const h=H();if(!h)return [];const out=[],hx=new Set();for(const [id,r] of h._sens)if(id.startsWith('bbu~')&&r.d&&r.d.e)for(const k in r.d.e){const z=r.d.e[k];out.push(Object.assign({id:k,c:id},z));for(const q of z.hx||[])hx.add(q)}
    // decided in Incoming before this list began: what it was and is, as it was kept then
    for(const z of B().BB().hist||[])if(!hx.has(z.at+'|'+z.what))out.push({id:'o'+z.at+z.what,old:1,at:z.at,fr:z.from,d:z.what,st:z.st,iw:z.was==null?'—':String(z.was),in:String(z.now??''),w:''});
    return out.sort((a,b)=>b.at-a.at)}
  const canEd=()=>B().canEdit()&&!B().locked();
  // is what it changed still there to take back?
  function still(z,i){const h=H();const raw=h.sens('bb'),L=h.sens('bbl~'+z.v);if(!raw||!L)return false;const ops=(parse(z.j)||[]).filter((o,n)=>i==null?!(z.bk||{})[n]:n===i);if(!ops.length)return !!z.sd&&i==null;const ids=new Map();for(const a in L.A)for(const r of L.A[a])ids.set(r.id,[a,r]);const back=new Set(ops.filter(o=>o.t==='x').map(o=>o.id));
    return ops.some(o=>o.t==='l'?ids.has(o.id)&&(!o.sid||((ids.get(o.id)[1].sub)||[]).some(q=>q.id===o.sid)):o.t==='i'?ids.has(o.id):o.t==='x'?!ids.has(o.id):o.t==='m'?ids.has(o.id)&&ids.get(o.id)[0]===String(o.to):o.t==='o'?!!L.A[o.a]:o.t==='b')}
  function back(id,i){const z=all().find(q=>q.id===id);const h=H();if(!z||z.old||!h)return;if(!canEd()||z.v!==B().BB().cv){try{toast('This version is locked. Pick another or unlock it.')}catch(x){}return}
    flush();const ops=parse(z.j)||[];const pick=ops.map((o,n)=>[o,n]).filter(([,n])=>i==null?!(z.bk||{})[n]:n===i);const name=i!=null&&ops[i]?titleOf(ops[i]):nice(z.d||'')||(ops[0]?titleOf(ops[0]):'');
    if(h.undoStep)h.undoStep();h.joinStep(()=>{
      act({fr:'Put Back',d:pick.length>1||z.sd?'Put Back: '+name:undefined,ref:i==null?id:id+'|'+i},()=>{const raw=clone(h.sens('bb')),L=clone(h.sens('bbl~'+z.v));const r0=stable(raw),l0=stable(L);
        // a person before their lines, and the last change first
        pick.slice().reverse().sort((x,y)=>(y[0].t==='x'&&y[0].row&&y[0].row.k==='person')-(x[0].t==='x'&&x[0].row&&x[0].row.k==='person')).forEach(([o])=>inv(raw,L,z.v,o));
        if(i==null&&z.sd)for(const s of parse(z.sd)||[]){if(s.inc){raw.inc=Object.assign({},raw.inc||{});if(s.w==null)delete raw.inc[s.inc];else raw.inc[s.inc]=s.w;continue}
          const cur=s.s?h.sens(s.id):(h.get(s.id)||{}).d;if(!cur)continue;const d=clone(cur);let n=0;for(const k in s.ch)if(same(d[k],s.ch[k][1])){if(s.ch[k][0]==null)delete d[k];else d[k]=s.ch[k][0];n++}if(!n)continue;if(s.s)h.sensPut(s.id,(h._sens.get(s.id)||{}).k||'money',d);else{const q=h.get(s.id);h.put(s.id,{t:q.t,ar:q.ar,w:q.w,d})}}
        if(stable(L)!==l0)h.sensPut('bbl~'+z.v,'money',L);if(stable(raw)!==r0)h.sensPut('bb','money',raw)});
      put(h,z.c,E=>{const q=E[id];if(!q)return;const b=Object.assign({},q.bk||{});if(i==null)b.all=1;else{b[i]=1;if(ops.every((o,n)=>b[n]))b.all=1}q.bk=b},true);
      // putting back a Put Back: the first change stands again
      if(z.ref&&i==null){const [rid,ri]=String(z.ref).split('|');const q=all().find(y=>y.id===rid);if(q)put(h,q.c,E=>{const y=E[rid];if(!y||!y.bk)return;const b=Object.assign({},y.bk);delete b.all;if(ri!=null)delete b[ri];else for(const k in b)delete b[k];if(Object.keys(b).length)y.bk=b;else delete y.bk},true)}});
    if(typeof render==='function')render();else B().render2()}

  // ---------- said
  const FN={d:'Description',a:'Amount',u:'Unit',x:'X',y:'X2',r:'Rate',f:'Fringes',vn:'Vendor',py:'Pays',pp:'Payment Parts',bs:'Basis',note:'Note',tg:'Tags',no:'Still Owed',sub:'Items',ph:'Phase',n:'Group Size',pr:'Person',pid:'Person',nd:'Set Need',src:'Source',cl:'Clearance'};
  const tn=t=>B().tagName(t);
  function val(k,v,o){if(k==='no')return v?'Nothing Owed':'Still Owed';if(blank(v))return '—';if(k==='r')return B().isFx(v)?String(v):num(v)==null?String(v):money(num(v));if(k==='tg')return v.map(tn).join(', ');if(k==='sub')return `${v.length} Item${v.length===1?'':'s'}`;if(k==='f'){const p=B().pkgs().find(z=>z.id===v);return p?p.name:String(v)}if(k==='py'){const p=B().PAYS.find(z=>z[0]===v);return v==='parts'?'In Parts':p?p[1].replace(/\b[a-z]/g,c=>c.toUpperCase()):String(v)}if(k==='pp')return v.map(z=>(z.p||0)+'%').join(' / ');if(k==='bs')return tn(v);if(typeof v==='object')return 'Changed';return String(v)}
  // "Principal cast days (PDAY)", as the other tools send it, is Principal Cast Days here
  const nice=s=>String(s||'').replace(/ \([A-Z0-9]+\)$/,'').split(' ').map((w,i)=>i&&/^(a|an|and|at|by|for|in|of|on|or|per|the|to|with)$/.test(w)?w:w.replace(/^[a-z]/,c=>c.toUpperCase())).join(' ');
  const gName=c=>{for(const d of B().gDefs())for(const r of d.rows)if(r[0]===c)return window.GroveBudX?GroveBudX.nmOf(r,B().BBr()):r[1];const z=(B().BB().hist||[]).find(q=>String(q.what).endsWith(`(${c})`));return z?nice(z.what):c};
  const SETN={cap:'Cap',type:'Production Type',ag:'SAG-AFTRA Agreement',pay:'Payroll Service Fee',py:'Pay Year',theme:'Theme Color',unions:'Unions',spec:'Production Specifics',dep:'Crew Counts',school:'School'};
  function bWord(o){const p=o.p[0]==='own'?o.p.slice(1):o.p,[k,a,b,c]=p;const m=v=>v==null||v===''?'—':Array.isArray(v)?v.join(', ')||'—':typeof v==='object'?v.name||'Changed':String(v);const pc=v=>v==null?'—':B().pctS(v);
    if(k==='g'||k==='gm'){const $=/^(MINW|MILE|PAW)$/.test(a);const f=v=>v==null||v===''?'—':$?money(v):String(v);return [gName(a),'Global',f(o.w),f(o.n)]}
    if(k==='cont')return ['Contingency','',pc(o.w),pc(o.n)];if(k==='off')return ['Tags Off','',(o.w||[]).map(tn).join(', ')||'None',(o.n||[]).map(tn).join(', ')||'None'];
    if(k==='cc'){const f=v=>(v||[]).filter(z=>z.on!==false).map(z=>B().ccLab(z.k==='flat'?{flat:1,name:`${z.name} ${money(num(z.amt))}`}:{name:z.name,pct:z.pct||0})).join(', ')||'None';return ['Charges','',f(o.w),f(o.n)]}
    if(k==='fr'){const R=((B().RATES()||{}).rates||[]).find(z=>z.id===a);return [`${R?R.name:a} ${b||''}`,c==='cutoff'?'Cutoff':c==='v'?'Rate':'Fringe Rate',c==='pct'?pc(o.w):c?m(o.w==null?null:money(o.w)):m(o.w),c==='pct'?pc(o.n):c?m(o.n==null?null:money(o.n)):m(o.n)]}
    if(k==='cg'){const f=v=>v==null?'—':v.f?v.f:v.unit||'In Use';return [(o.n||o.w||{}).name||a,'Global',o.w==null?'—':f(o.w),o.n==null?'Deleted':f(o.n)]}
    if(k==='cf')return [(o.n||o.w||{}).name||'Fringe','Fringe',o.w==null?'—':o.w.flat?money(o.w.amt):pc(o.w.pct),o.n==null?'Deleted':o.n.flat?money(o.n.amt):pc(o.n.pct)];
    if(k==='pk')return [(B().pkgs().find(z=>z.id===a)||o.n||o.w||{}).name||'Package','Fringe Package',o.w==null?'—':'As It Was',o.n==null?'Deleted':'Changed'];
    if(k==='chart'){const q=o.n||o.w||{},nm=a==='accts'?B().acctText(b)||`${b} ${q.name||''}`:`${b} ${((B().chart()[b])||q).name||''}`;const f=v=>v==null?'—':v.hide||v.show===false?'Hidden':v.name||'Shown';return [nm,a==='accts'?'Account':'Category',f(o.w),f(o.n)]}
    if(k==='setup'){const f=v=>a==='cap'?(num(v)==null?'—':money(num(v))):m(v);return [SETN[a]||tn(a),'Setup',f(o.w),f(o.n)]}
    if(k==='tier'||k==='mark')return [B().acctText(a)||a,k==='tier'?'Priority':'Mark',m(o.w),m(o.n)];if(k==='uh')return [a,'Hours in a Unit',m(o.w),m(o.n)];if(k==='vend')return [a,'Vendor Terms','—','Changed'].map((q,i)=>i===2?o.w==null?'—':'As It Was':i===3&&o.n==null?'Deleted':q);
    if(k==='items')return [B().acctText(a)||a,'Account Items',`${(o.w||[]).length} Items`,`${(o.n||[]).length} Items`];if(k==='units')return ['Units','Setup',m(o.w),m(o.n)];if(k==='tags')return ['Tags','Setup',(o.w||[]).map(tn).join(', ')||'—',(o.n||[]).map(tn).join(', ')||'—'];if(k==='gn')return [gName(a),'Name',m(o.w),m(o.n)];return [tn(k),'',m(o.w),m(o.n)]}
  const KIND={person:'Person',group:'Group',sub:'Subtotal'};
  function titleOf(o){if(o.t==='b')return bWord(o)[0];if(o.t==='o')return 'Line Order';if(o.t==='n')return o.d;return (o.pn?o.pn+' · ':'')+(o.d||KIND[(o.row||{}).k||o.k]||'Line')}
  const amtOf=r=>{try{const g=B().G();const t=(r.sub&&r.sub.length?r.sub:[r]).reduce((s,z)=>s+(B().subAmt(z,g)||0),0);return r.k&&r.k!=='line'?'':money(r2(t))}catch(x){return ''}};
  // [where and what, [[was, now]…]]
  function say(o){const wh=a=>B().acctText(a)||a;
    if(o.t==='n')return [o.nw||'',[]];if(o.t==='b'){const w=bWord(o);return [w[1],[[w[2],w[3]]]]}if(o.t==='o')return [wh(o.a),[]];
    if(o.t==='m')return ['Moved',[[wh(o.a),wh(o.to)]]];if(o.t==='i'){const q=amtOf(o.row);return [`${wh(o.a)} · ${KIND[o.row.k]||'Line'} Added`,q?[['—',q]]:[]]}if(o.t==='x'){const q=amtOf(o.row);return [`${wh(o.a)} · ${KIND[o.row.k]||'Line'} Removed`,q?[[q,'—']]:[]]}
    const K=LF.filter(k=>k in o.f).concat(Object.keys(o.f).filter(k=>!LF.includes(k)&&FN[k]));return [`${wh(o.a)}${K.length===1?' · '+FN[K[0]]:''}`,K.map(k=>[val(k,o.f[k][0]),val(k,o.f[k][1]),K.length>1?FN[k]:''])]}
  const acctsOf=(z,ops)=>ops.flatMap(o=>[o.a,o.to].filter(Boolean));

  // ---------- the page
  let q='',fw='',fd='',ff='';const shut=new Map(),open=new Set();
  const sel=(k,l,v,O)=>`<label class="bu-f"><span>${l}</span><select class="bb-fld" data-k="hi.${k}" onchange="GroveHist.set('${k}',this.value)">${O.map(([a,b])=>`<option value="${e(a)}" ${a===v?'selected':''}>${e(b)}</option>`).join('')}</select></label>`;
  const cat=a=>String(Math.floor(+a/100)*100);
  const wn=P=>P.map(([w,n,l])=>`<span class="wn1">${l?`<i>${e(l)}</i> `:''}${e(w)} → <b>${e(n)}</b></span>`).join('');
  function html(){flush();const b=B().BB(),v=b.cv,ed=canEd();const A=all().filter(z=>z.old||z.v===v);const C=B().chart(),L=q.trim().toLowerCase();
    const who=[...new Set(A.map(z=>z.w).filter(Boolean))].sort(),fr=[...new Set(A.map(z=>z.fr).filter(Boolean))].sort(),dp=new Set();
    const X=A.map(z=>{const ops=z.old?[]:parse(z.j)||[];const ac=new Set(acctsOf(z,ops).map(cat));ac.forEach(c=>dp.add(c));return {z,ops,ac}});
    const R=X.filter(({z,ops,ac})=>(!fw||z.w===fw)&&(!ff||z.fr===ff)&&(!fd||ac.has(fd))&&(!L||[z.d,z.iw,z.in,z.w,z.fr].concat(ops.flatMap(o=>[titleOf(o),say(o)[0]].concat(say(o)[1].flat()))).join(' ').toLowerCase().includes(L)));
    let h=B().pageTop('History',B().verPick(),'');if(!A.length)return h+'<p class="bu-big">No Changes Yet</p>';
    h+=`<div class="bu-flt"><label class="bu-f g"><span>Find</span><input type="search" class="bb-fld" data-k="hi.q" value="${e(q)}" oninput="GroveHist.find(this.value)"></label>${sel('fw','Who',fw,[['','Everyone']].concat(who.map(w=>[w,w])))}${sel('fd','Department',fd,[['','Every Department']].concat([...dp].sort((x,y)=>+x-+y).map(c=>[c,(C[c]||{}).name||c])))}${sel('ff','From',ff,[['','Everywhere']].concat(fr.map(w=>[w,w])))}</div>`;
    if(!R.length)return h+'<p class="bu-big">Nothing Found</p>';
    const days=new Map();for(const x of R){const d=new Date(x.z.at);const k=d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();if(!days.has(k))days.set(k,[]);days.get(k).push(x)}
    let n=0;const filt=!!(L||fw||fd||ff);for(const [k,D] of days){const d=new Date(D[0].z.at);const cl=shut.has(k)?shut.get(k):!filt&&n>=2;n++;const net=r2(D.reduce((s,x)=>s+(x.z.eff||0),0));
      h+=`<div class="bb-card bu-sht"><button class="bu-sh bt" data-k="hd.${k}" aria-expanded="${!cl}" onclick="GroveHist.day('${k}',${!cl})"><span class="ar">${cl?'▸':'▾'}</span><h3>${e(d.toLocaleDateString('en-US',Object.assign({weekday:'long',month:'long',day:'numeric'},d.getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})))}</h3><span class="ct">${D.length}</span>${net?`<span class="r">${sg(net)}</span>`:''}</button>${cl?'':`<table class="bb-t bu-his"><thead><tr><th class="h1">Time</th><th class="h2">Who</th><th>Change</th><th class="h4">Was → Now</th><th class="n h5">Grand Total</th><th class="h6"></th></tr></thead><tbody>${D.map(x=>row(x,ed)).join('')}</tbody></table>`}</div>`}
    return h}
  const sg=d=>`<b class="${d>0?'vup':'vdn'}">${d>0?'+':'−'}${money(Math.abs(d))}</b>`;
  function row({z,ops},ed){const tm=new Date(z.at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});const LX=ops.filter(x=>!(x.t==='b'&&(x.p[0]==='tags'||x.p[0]==='units')));if(!LX.length)LX.push(...ops);const grp=LX.length>1&&!(z.st&&z.iw!=null);const kid=!grp&&LX.length===1&&!z.d?LX[0]:null;const S=kid?say(kid):null;const o=open.has(z.id);const J_=J(z.id);
    const st=z.st?`<span class="gz-tag ${z.st==='a'?'ok':'nc'}">${z.st==='a'?'Accepted':'Denied'}</span>`:'';const bk=z.bk&&z.bk.all;
    const from=z.fr&&z.fr!=='Typed'&&!(z.fr==='Put Back'&&z.d)?`From ${e(z.fr)}`:'';const t=kid?titleOf(kid):nice(z.d||'Changes');const sub=[grp?`${LX.length} ${LX.every(x=>x.t!=='b')?'Line':'Change'}${LX.length===1?'':'s'}`:S?S[0]:LX.length===1&&!z.iw?say(LX[0])[0]:'',from].filter(Boolean);
    const vals=z.iw!=null?wn([[z.iw,z.in]]):S?wn(S[1]):LX.length===1?wn(say(LX[0])[1]):'';
    const pb=z.old||kid&&kid.t==='n'?'':bk?'<span class="gz-tag nc">Put Back</span>':!ed?'':still(z)?`<button class="bb-btn s" data-k="hb.${z.id}" aria-label="Put Back ${e(t)}" onclick="GroveHist.back(${J_})">Put Back</button>`:'';
    let h=`<tr><td class="h1">${tm}</td><td class="h2">${e(z.w||'')}</td><td class="t"><span class="ln">${grp?`<button class="bb-more bu-fold" data-k="ho.${z.id}" aria-expanded="${o}" aria-label="${o?'Close':'Open'} ${e(t)}" onclick="GroveHist.open(${J_})">${o?'▾':'▸'}</button>`:''}${e(t)} ${st}</span><span class="sb">${sub.map(x=>x.startsWith('From ')?x:e(x)).join(' · ')}</span></td><td class="h4">${vals}</td><td class="n h5">${z.eff?sg(z.eff):''}</td><td class="h6">${pb}</td></tr>`;
    if(grp&&o)h+=ops.map((x,i)=>{const s=say(x);const b1=bk||(z.bk||{})[i];return `<tr class="sub"><td class="h1"></td><td class="h2"></td><td class="t"><span class="ln">${e(titleOf(x))}</span><span class="sb">${e(s[0])}</span></td><td class="h4">${wn(s[1])}</td><td class="n h5"></td><td class="h6">${b1?'<span class="gz-tag nc">Put Back</span>':ed&&!z.sd&&still(z,i)?`<button class="bb-btn s" data-k="hb.${z.id}.${i}" aria-label="Put Back ${e(titleOf(x))}" onclick="GroveHist.back(${J_},${i})">Put Back</button>`:''}</td></tr>`}).join('');return h}
  const draw=()=>B().render2();
  window.GroveHist={saw,sawR,flush:()=>flush(),act,back,all,html,find(v){q=v;GroveKeep.calm('',draw)},set(k,v){if(k==='fw')fw=v;else if(k==='fd')fd=v;else ff=v;draw()},day(k,c){shut.set(k,c);draw()},open(id){open.has(id)?open.delete(id):open.add(id);draw()},reset(){q=fw=fd=ff='';shut.clear();open.clear()}};
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
  const reg=()=>{if(!window.GroveBBMore){setTimeout(reg,200);return}GroveBBMore.reg('History',{html})};reg();
})();
