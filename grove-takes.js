/* The Grove · the take log (Dec 24, Stage B 3; Day Tracker Spec 14, "How The Two Merge").
   One log, two sides, each writing only its own record, so nobody's work can replace the other's and no database rule is needed:
     os~D.takes   the Script Supervisor's side: circle, lens / framing, action, direction, notes, cards, and a time typed on paper
     tkl~D        the Day Tracker's side (area 'base', edited by live or onset): tk [{id,s,sc,sh,n,t,len,pc,rm}], dec {take: decision},
                  rel {ns, mv, nm} = what the tracker says about shots (not shot, merged, their names), hist = takes taken out
   Every tool reads the two as one list, through view() (GroveOnset.rec(d).takes is that list). A paper take and a tracked take are the same take
   when they have the same shot and number. The tracker owns time and length; the paper owns the rest. The tracker adds only a circle.
   Where the two say something different the owner's stands and diffs() lists it until someone decides.
   Takes from before (os~ takes with cut:1, live~D.tk) are read as they are and move over the first time they change. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle()||window.GroveShell&&GroveShell.handle&&GroveShell.handle()||null;
  const clone=o=>JSON.parse(JSON.stringify(o));
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const U=v=>String(v??'').trim().toUpperCase();
  const blank=()=>({tk:[],dec:{},rel:{ns:{},mv:{},nm:{}},hist:[]});
  const dat=(h,id)=>{const r=h&&h.get(id);return r&&r.d||null};
  const can=h=>!!h&&h.canEdit(['live','onset']);
  function K(h,d){const o=Object.assign(blank(),clone(dat(h,'tkl~'+d)||{}));o.rel=Object.assign({ns:{},mv:{},nm:{}},o.rel||{});return o}
  const putK0=(h,d,o)=>h.put('tkl~'+d,{t:'tkl',ar:'base',w:['live','onset'],d:o});
  // Script Desk reads the day's takes from os~D itself (s, sc, sh, sd, n, c, note). A tracked take the paper hasn't got yet has a copy there, marked mi:1,
  // so nothing Script Desk reads has changed. The Grove never reads the copies. Whoever may edit On-Set Paperwork writes them with their save
  const paper=os=>(os.takes||[]).filter(p=>!p.mi);
  function copies(h,d,os){const V=view(h,d,null,os);const A=V.takes.concat(V.hid),by=new Map(A.map(m=>[m.id,m]));const k=K(h,d);
    const real=paper(os).map(p=>{const m=by.get(p.id);if(!m)return p;const ci=!(p.cs||m._.pc==null||p.c&&!p.ca),rn=m._.rn&&m._.n0==null&&+p.n!==+m.n;if(!ci&&!rn)return p;const q=clone(p);if(ci){q.c=!!m.c;q.ca=1}if(rn)q.n=m.n;return q});
    return real.concat(A.filter(m=>m._.T&&!m._.P).map(m=>{const t=k.tk.find(t=>t.id===m.id)||{};return Object.assign({id:m.id,s:t.s||m._.s0||m.s||'',sc:String(t.sc||m.sc),sh:String(t.sh||m.sh),n:m._.rn&&m._.n0==null||t.n==null?m.n:t.n,c:!!m.c,t:m.t},m.len!=null?{len:m.len}:{},t.sd?{sd:t.sd}:{},{cut:1,mi:1,fr:'',act:'',dir:'',note:'',cams:[],cm:{}})}))}
  function putK(h,d,o){const r=putK0(h,d,o);if(r!==false&&h.canEdit(['onset'])){const os=clone(dat(h,'os~'+d)||{takes:[]});const L=copies(h,d,os);if(JSON.stringify(L)!==JSON.stringify(os.takes||[])){os.takes=L;h.put('os~'+d,{t:'os',ar:'onset',w:['onset'],d:os})}}return r}
  const me=()=>{const u=window.CFAccount&&CFAccount.user();return u?u.uid:''};

  // what the tracker says about the day's shots: read off its own record, or off the copy here for someone who can't open the tracker
  function relOf(o){const R={ns:{},mv:{},nm:{}};for(const k in o.st||{}){const st=o.st[k]||{};if(st.ns)R.ns[k]=1;const to=st.mrg||st.abs;if(to){const L=(o.sh||{})[to];const i=L&&L.from?L.from.indexOf(k):-1;R.mv[k]=[to,i<0?50:i]}}
    for(const k in o.sh||{})R.nm[k]=[String(o.sh[k].sc),String(o.sh[k].sh||'')];return R}
  const rel=(h,d,k)=>{const L=dat(h,'live~'+d);return L?relOf(L):k.rel};
  // the tracker's day changed: keep the copy in step (called with every save of live~D)
  function sync(h,d,live){if(!can(h))return;const R=relOf(live);const k=K(h,d);let ch=JSON.stringify(R)!==JSON.stringify(k.rel);k.rel=R;
    // takes a tracker without On-Set access used to keep beside its own day
    for(const s in live.tk||{}){for(const t of live.tk[s]||[]){if(k.tk.some(x=>x.id===t.id))continue;const L=(live.sh||{})[s]||(typeof SEQ!=='undefined'&&SEQ.shots[s])||{};k.tk.push({id:t.id,s,sc:String(L.sc||''),sh:String(L.sh||''),n:t.n,t:t.t,len:t.len});ch=true}}
    live.tk={};if(ch)putK(h,d,k)}

  const BODY=['fr','act','dir','note'];
  const bare=()=>({fr:'',act:'',dir:'',note:'',cams:null,cm:null});
  // the day's takes as one list. cams = the production's camera ids (a tracked take nobody has filled in yet starts with all of them)
  function view(h,d,cams,osD){const k=K(h,d);const os=osD||dat(h,'os~'+d)||{};const P=paper(os).map(p=>{const q=clone(p);if(q.len!=null)q.cut=1;return q});/* only a tracker ever gave a take its length */const T=k.tk.filter(t=>!t.rm).map(clone);
    const L=dat(h,'live~'+d);if(L)for(const s in L.tk||{})for(const t of L.tk[s]||[])if(!k.tk.some(x=>x.id===t.id)){const q=(L.sh||{})[s]||(typeof SEQ!=='undefined'&&SEQ.shots[s])||{};T.push({id:t.id,s,sc:String(q.sc||''),sh:String(q.sh||''),n:t.n,t:t.t,len:t.len})}
    const used=new Set();const same=(p,t)=>p.s?p.s===t.s:(String(p.sc)===String(t.sc)&&U(p.sh)===U(t.sh));const pair=new Map();
    for(const t of T){const p=P.find(x=>x.id===t.id);if(p){pair.set(p.id,t);used.add(t.id)}}
    // a tracker who can't open On-Set Paperwork numbers from what it knows: when two tracked takes of a shot have one number, they're numbered in the order they were shot
    const en=new Map();{const g={};for(const t of T)(g[t.s]=g[t.s]||[]).push(t);for(const s in g){const L=g[s].concat(P.filter(p=>p.cut&&p.s===s&&!pair.has(p.id)));if(new Set(L.map(x=>+x.n)).size<L.length)L.sort((a,b)=>(a.t??1e6)-(b.t??1e6)||a.n-b.n).forEach((x,i)=>en.set(x.id,i+1))}}
    const no=t=>en.has(t.id)?en.get(t.id):+t.n;
    for(const t of T){if(used.has(t.id))continue;const p=P.find(x=>!pair.has(x.id)&&!x.cut&&+x.n===no(t)&&same(x,t));if(p){pair.set(p.id,t);used.add(t.id)}}
    const mk=(p,t)=>{const id=p?p.id:t.id,D=k.dec[id]||{};const leg=!!(p&&p.cut&&!t);const tt=t?t.t:leg?p.t:null,pt=p&&!leg&&p.t!=null?p.t:null;const ps=!!(p&&(p.cs||p.c&&!p.ca));
      const m=Object.assign(p?clone(p):Object.assign({id,s:t.s,sc:String(t.sc),sh:String(t.sh),n:t.n},t.sd?{sd:t.sd}:{},bare()));
      if(t&&!m.s)m.s=t.s;const e1=en.get(t?t.id:p.id);if(e1!=null&&+m.n!==e1)m.n=e1;m.t=tt==null||D.t==='pa'&&pt!=null?pt:tt;m.c=D.c!=null?!!D.c:ps?!!p.c:!!(t&&t.pc);
      const len=t?t.len:p.len;if(len!=null)m.len=len;else delete m.len;if(t||leg)m.cut=1;else delete m.cut;delete m.cs;delete m.ca;delete m.ta;delete m.o;
      m._={T:t?1:0,P:p?1:0,leg:leg?1:0,own:p&&p.o?1:0,tt,pt:p&&p.ta?null:pt,pc:t&&t.pc!=null?(t.pc?1:0):null,p:ps?(p.c?1:0):null,tn:t?t.n:null,k:D.k?1:0,dt:D.t||'',dc:D.c!=null?1:0};if(e1!=null&&(p?+p.n:+t.n)!==e1)m._.rn=1;return m};
    let V=P.map(p=>mk(p,pair.get(p.id))).concat(T.filter(t=>!used.has(t.id)).map(t=>mk(null,t)));
    // a tracker who can't open On-Set Paperwork numbers from what it knows: two takes with one number are numbered again, in the order they were shot
    {const g={};for(const m of V)(g[m.s||m.sc+'|'+U(m.sh)]=g[m.s||m.sc+'|'+U(m.sh)]||[]).push(m);for(const q in g){const L=g[q];if(new Set(L.map(m=>+m.n)).size===L.length)continue;const at=m=>m.cut&&m.t!=null?m.t:1e6;L.sort((a,b)=>at(a)-at(b)||a.n-b.n).forEach((m,i)=>{if(+m.n!==i+1){m._.rn=1;m.n=i+1}})}}
    // merged and absorbed shots: their takes are the merged shot's, one after the other
    const R=rel(h,d,k);const home=s=>{let q=s,g=0,i=[];while(R.mv[q]&&g++<9){i.unshift(R.mv[q][1]);q=R.mv[q][0]}return [q,i]};
    const moved=new Set();for(const m of V){if(!m.s||!R.mv[m.s])continue;const [q,i]=home(m.s);m._.s0=m.s;m._.i=i;m._.n0=m.n;m.s=q;moved.add(q);if(R.nm[q]){m.sc=R.nm[q][0];m.sh=R.nm[q][1]}}
    for(const q of moved){const G=V.filter(m=>m.s===q);const key=m=>m._.i||[99];G.sort((a,b)=>{const x=key(a),y=key(b);for(let j=0;j<Math.max(x.length,y.length);j++){const z=(x[j]??-1)-(y[j]??-1);if(z)return z}return a.n-b.n});G.forEach((m,j)=>{if(m._.n0==null)m._.n0=m.n;m.n=j+1})}
    // a tracked take nobody has filled in carries on from the take before it (lens, card), or from the camera's last card of the day
    const by={};for(const m of V)(by[(m.s||m.sc+'|'+m.sh)]=by[(m.s||m.sc+'|'+m.sh)]||[]).push(m);const C=cams||['A'];
    const seq=V.slice().sort((a,b)=>(a.t??1e9)-(b.t??1e9)||a.n-b.n);
    for(const m of seq){if(m.cams)continue;const G=by[(m.s||m.sc+'|'+m.sh)];const prev=G.filter(x=>x.n<m.n&&x.cams).sort((a,b)=>b.n-a.n)[0];m.cams=prev?prev.cams.slice():C.slice();m.cm={};
      for(const c of m.cams){if(prev){const q=(prev.cm||{})[c]||{};m.cm[c]={card:q.card||'',lens:q.lens||'',stop:q.stop||'',filt:q.filt||'',iso:q.iso||'',shut:q.shut||''}}
        else{const i=seq.indexOf(m);let last=null;for(let j=i-1;j>=0&&!last;j--)last=(seq[j].cams||[]).includes(c)&&((seq[j].cm||{})[c]||{}).card||null;m.cm[c]={card:last||''}}}}
    // a take only the paper has, on a day that was tracked: the shot's average length, marked as an estimate
    if(V.some(m=>m.cut))for(const q in by){const G=by[q],L2=G.filter(m=>m.len!=null);if(!L2.length)continue;const av=L2.reduce((s,m)=>s+m.len,0)/L2.length;for(const m of G)if(m.len==null&&m._.P&&!m._.T){m.len=av;m.est=1}}
    const hid=V.filter(m=>m.s&&R.ns[m.s]);if(hid.length)V=V.filter(m=>!(m.s&&R.ns[m.s]));
    return {takes:V,hid}}
  const list=(h,d,cams)=>view(h||H(),d,cams).takes;

  // the Script Supervisor's save: o = the day as GroveOnset.rec gave it (o._v = the list as it was read). Only what changed is written, each part on its own side
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  function split(h,d,o){const was=o._v?JSON.parse(o._v):null;const hid=o._h||[];delete o._v;delete o._h;if(!was)return o;
    const k=K(h,d);let ch=false;const os=dat(h,'os~'+d)||{};const raw=new Map(paper(os).map(p=>[p.id,clone(p)]));const B=new Map(was.map(m=>[m.id,m]));const out=[],seen=new Set();
    const plain=v=>{const p=clone(v);delete p._;delete p.est;return p};
    for(const v of o.takes||[]){seen.add(v.id);const b=B.get(v.id);let p=raw.get(v.id);
      if(!b){const q=plain(v);out.push(q);continue}
      if(eq(b,v)){if(p)out.push(p);continue}
      const x=b._;if(!p){p=plain(v);const t=k.tk.find(t=>t.id===v.id);for(const f of ['t','len','cut','c'])delete p[f];p.c=false;if(t){p.s=t.s;p.sc=t.sc;p.sh=t.sh;p.n=t.n}}
      if(x.leg&&(v.t!==b.t||v.c!==b.c)){k.tk.push({id:p.id,s:p.s,sc:p.sc,sh:p.sh,n:p.n,t:p.t,len:p.len});ch=true;delete p.cut;delete p.len;delete p.t}
      for(const f of BODY)if(v[f]!==b[f])p[f]=v[f];for(const f of ['cams','cm'])if(!eq(v[f],b[f]))p[f]=v[f];
      if(!!v.c!==!!b.c){p.c=!!v.c;p.cs=1;delete p.ca;if(k.dec[v.id]&&k.dec[v.id].c!=null){delete k.dec[v.id].c;ch=true}}
      if(v.t!==b.t){delete p.ta;if(v.t==null)p.t=null;else p.t=v.t;if(k.dec[v.id]&&k.dec[v.id].t){delete k.dec[v.id].t;ch=true}}
      out.push(p)}
    const hs=new Set(hid.map(m=>m.id));
    for(const m of was){if(seen.has(m.id))continue;const t=k.tk.find(t=>t.id===m.id||!raw.has(t.id)&&m._.T&&t.s===(m._.s0||m.s)&&+t.n===+m._.tn&&!t.rm);if(t&&m._.T){t.rm='rm';t.at=Date.now();t.by=me();ch=true}}
    for(const p of paper(os))if(hs.has(p.id)&&!seen.has(p.id))out.push(clone(p));
    o.takes=out;if(ch)putK0(h,d,k);o.takes=copies(h,d,o);return o}

  // ---------- the Day Tracker's side
  const nextN=(k,h,d,s)=>Math.max(0,...k.tk.filter(t=>t.s===s&&!t.rm).map(t=>+t.n||0),...paper(dat(h,'os~'+d)||{}).filter(p=>(p.cut||p.len!=null)&&p.s===s).map(p=>+p.n||0))+1;
  function cut(d,x){const h=H();if(!can(h))return null;const k=K(h,d);const sd=typeof SEQ!=='undefined'&&(SEQ.shots[x.s]||{}).sd;const t={id:nid(),s:x.s,sc:String(x.sc),sh:String(x.sh),...(sd?{sd}:{}),n:nextN(k,h,d,x.s),t:x.t,len:x.len};k.tk.push(t);putK(h,d,k);return t}
  // the tracker's record of one take in the list, made for a take from before when it needs one
  function trk(h,d,k,m){let t=k.tk.find(t=>t.id===m.id&&!t.rm)||k.tk.find(t=>!t.rm&&t.s===(m._.s0||m.s)&&+t.n===+m._.tn&&m._.T);
    if(!t&&m._.leg){const p=paper(dat(h,'os~'+d)||{}).find(p=>p.id===m.id);if(p){t={id:p.id,s:p.s,sc:p.sc,sh:p.sh,n:p.n,t:p.t,len:p.len};k.tk.push(t)}}return t}
  // the one thing the tracker adds to a take: its circle
  function circle(d,id){const h=H();if(!can(h))return false;const m=view(h,d).takes.find(x=>x.id===id);if(!m)return false;const k=K(h,d);const t=trk(h,d,k,m);if(!t)return false;t.pc=!m.c;if(k.dec[id]&&k.dec[id].c!=null)delete k.dec[id].c;return putK(h,d,k)}

  // ---------- Differences. ctx: done(shot key) = the tracker has finished it · over = the day is over
  function diffs(d,ctx,h){h=h||H();if(!h)return {};const V=view(h,d).takes;if(!V.some(m=>m.cut))return {};const c=ctx||{},done=s=>!!(c.over||(c.done&&c.done(s)));const out={};const add=(id,o)=>(out[id]=out[id]||[]).push(o);
    const G={};for(const m of V)(G[m.s||'u:'+m.sc+'|'+m.sh]=G[m.s||'u:'+m.sc+'|'+m.sh]||[]).push(m);const lone={};
    for(const s in G){const L=G[s];const own=L.some(m=>m._.own),trd=L.some(m=>m.cut);const phC=L.some(m=>m._.pc===1),paC=L.some(m=>m._.p===1);
      for(const m of L){const x=m._;
        if(x.T&&!x.P&&!x.k&&own&&done(s))add(m.id,{k:'to'});
        if(x.P&&!m.cut&&!x.k&&(trd?done(s):!!c.over))add(m.id,{k:'po'});
        if(m.cut&&x.pt!=null&&x.tt!=null&&!x.dt&&Math.abs(x.pt-x.tt)>2)add(m.id,{k:'t',tr:x.tt,pa:x.pt});
        if(m.cut&&!x.dc&&(x.pc!=null||x.p!=null)){const a=x.pc!=null?x.pc:phC?0:null,b=x.p!=null?x.p:paC?0:null;if(a!=null&&b!=null&&a!==b)add(m.id,{k:'c',tr:a,pa:b})}}
      const tO=L.filter(m=>m._.T&&!m._.P&&!m._.k),pO=L.filter(m=>m._.P&&!m.cut&&!m._.k);
      if(tO.length&&tO.length===L.length)(lone.t=lone.t||[]).push([s,tO]);if(pO.length&&pO.length===L.length)(lone.p=lone.p||[]).push([s,pO])}
    // the same takes under two shots: one scene, as many takes on each side, and no typed time that says otherwise
    for(const [ps,pL] of lone.p||[]){const C=(lone.t||[]).filter(([ts,tL])=>ts!==ps&&String(tL[0].sc)===String(pL[0].sc)&&tL.length===pL.length&&pL.every((m,i)=>m._.pt==null||Math.abs(m._.pt-tL[i]._.tt)<=2));if(C.length!==1||!done(C[0][0]))continue;
      const [ts,tL]=C[0];for(const m of pL){out[m.id]=[{k:'s',ps,ts,pa:[pL[0].sc,pL[0].sh],tr:[tL[0].sc,tL[0].sh]}]}for(const m of tL)delete out[m.id]}
    return out}
  const count=D=>{const s=new Set();for(const id in D)for(const x of D[id])s.add(x.k==='s'?'s'+x.ps:id+x.k);return s.size};
  // one decision: kind of difference and the answer picked
  function decide(d,id,kind,v){const h=H();if(!h||!h.canEdit(['onset']))return false;const run=()=>{const V=view(h,d).takes;const m=V.find(x=>x.id===id);if(!m)return false;const k=K(h,d);const D=k.dec[id]=Object.assign({},k.dec[id]||{});const os=dat(h,'os~'+d)||{};
      const hist=(m2,w)=>{const p=clone(m2);delete p._;k.hist.push({id:nid(),at:Date.now(),by:me(),w,tk:p})};
      if(kind==='t')D.t=v;else if(kind==='c')D.c=!!v;
      else if(v==='keep')D.k=1;
      else if(kind==='to'){const t=trk(h,d,k,m);if(!t)return false;hist(m,v);t.rm=v;t.at=Date.now();t.by=me();for(const q of k.tk)if(q.s===t.s&&!q.rm&&+q.n>+t.n)q.n=+q.n-1}
      else if(kind==='po'){hist(m,'rm');const o=clone(os);o.takes=(o.takes||[]).filter(p=>p.id!==id);h.put('os~'+d,{t:'os',ar:'onset',w:['onset'],d:o})}
      else if(kind==='s'){const X=(diffs(d,{over:true},h)[id]||[]).find(x=>x.k==='s');if(!X)return false;delete k.dec[id];
        const pL=V.filter(x=>(x.s||'u:'+x.sc+'|'+x.sh)===X.ps).sort((a,b)=>a.n-b.n),tL=V.filter(x=>x.s===X.ts).sort((a,b)=>a.n-b.n);
        if(v==='pa')tL.forEach((q,i)=>{const t=trk(h,d,k,q),p=pL[i];if(!t||!p)return;t.s=p.s||'';t.sc=p.sc;t.sh=p.sh;t.n=p.n});
        else{const o=clone(os);pL.forEach((q,i)=>{const p=(o.takes||[]).find(z=>z.id===q.id),t=tL[i];if(!p||!t)return;p.s=t._.s0||t.s;p.sc=t.sc;p.sh=t.sh;p.n=t._.tn});h.put('os~'+d,{t:'os',ar:'onset',w:['onset'],d:o})}}
      if(k.dec[id]&&!Object.keys(k.dec[id]).length)delete k.dec[id];putK(h,d,k);return true};
    return run()}
  // days that have anything in the log
  const daysOf=h=>[...new Set(h.all('os').concat(h.all('tkl')).map(r=>r.id.split('~')[1]))];
  window.GroveTakes={view,list,split,cut,circle,sync,relOf,diffs,count,decide,days:daysOf,can:()=>can(H()),data:d=>K(H(),d)};
})();
