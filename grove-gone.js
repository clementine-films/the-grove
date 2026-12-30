/* The Grove · people who left (Stage A (8), Dec 24, Arsh Dhillon). Someone taken out of People leaves things behind: budget lines, papers,
   days they worked. This file says who has gone, for every tool; grove-people.js does the leaving and the coming back.
     ppg       (area base) {m:{<id>:{at, on, n, as:[titles], of, back, lv, same, mv, role}}}
                 at / on = when they left (ms, and the day); n = their name then; as = the titles or character they had
                 of   = the role's own id (pp~c2, pp~dwaiter) an actor was replaced in: <id> is the replaced actor's own id
                 back = they are in that role again (the entry still says which lines were theirs); lv = when they last left
                 same = this stretch in the role was by the person of that other entry
                 from / mv = an id that moved (a role renamed, or moved between Cast and Featured Extras), not a person leaving
                 role = one job of several was dropped: <id> is '<person>|<job>'
     ppo~<id>  (area people) everything their People record held; the contact, papers and lines stay under <id>
     castwas   (area base) {c:{<cast number>:{ch,n,out}}, d:{<role>:{n,out}}}: every number and role ever used. A number is never given to a
                 new character, and a character who comes back gets their own again
                 .s = {<date>:{'<scene>|<part>':{at, w:[role ids]}}}: who was in each scene of a day already shot (GS38, Dec 27)
   Budget lines are never rewritten when someone leaves. A person row keeps its pid and pt (when it was made), and of() works out whose
   it is, so someone without budget access can still remove or recast, and Undo has nothing to put back in the Budget.
   A line's r.no = the key of the leaving it was marked Nothing Owed for: it stops counting for that leaving only. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle&&GroveBoard.handle();
  const HC=()=>H()||(window.GroveShell&&GroveShell.handle&&GroveShell.handle());
  const low=x=>String(x==null?'':x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.,'’"]/g,'').replace(/\s+/g,' ').trim();
  const chKey=x=>String(x||'').toUpperCase().replace(/\s*\(.*?\)\s*/g,'').trim();
  const cid=k=>'pp~c'+String(k).replace(/[^A-Za-z0-9]/g,'_'),did=r=>'pp~d'+String(r).toLowerCase().replace(/[^a-z0-9]+/g,'_');
  const today=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`};
  const memo=f=>window.GroveCache&&GroveCache.once?GroveCache.once(f):f;
  const M=()=>{const h=HC();const r=h&&h.get('ppg');return (r&&r.d&&r.d.m)||{}};
  const reg=()=>{const h=HC();const r=h&&h.get('castwas');const d=(r&&r.d)||{};return {c:Object.assign({},d.c||{}),d:Object.assign({},d.d||{}),s:JSON.parse(JSON.stringify(d.s||{}))}};
  const roles=()=>{const s=new Set();if(typeof EL!=='undefined')for(const e of Object.values(EL))if(e&&e.nis&&e.cat==='Featured Extras')s.add(e.name);for(const k in (typeof S==='undefined'?{}:S))String((S[k].d||{})['Featured Extras']||'').split(/\s*[,;\n]\s*/).map(x=>x.trim()).filter(Boolean).forEach(x=>s.add(x));return s};

  // ---------- who has gone
  const X=memo(()=>{const m=M(),seg={},txt=new Map(),jobs={};const R=reg();const live=new Set();
    for(const k in (typeof CAST==='undefined'?{}:CAST))live.add(cid(k));for(const r of roles())live.add(did(r));
    const wasOf={};for(const k in R.c)wasOf[cid(k)]=Object.assign({as:[R.c[k].ch]},R.c[k]);for(const r in R.d)wasOf[did(r)]=Object.assign({as:[r]},R.d[r]);
    for(const id in m){const s=m[id];if(!s)continue;
      if(s.role){(jobs[s.role]=jobs[s.role]||[]).push(Object.assign({key:String(s.at)},s));continue}
      if(s.mv)(seg[s.from]=seg[s.from]||[]).push({at:s.at,mv:s.mv});else if(s.of)(seg[s.of]=seg[s.of]||[]).push({at:s.at,id:s.same||id})}
    for(const k in seg)seg[k].sort((a,b)=>a.at-b.at);
    const one=(id,s)=>({id,key:String(s.lv||s.at),n:s.n||'',as:s.as||[],on:s.on||'',of:s.of||''});
    const out={m,seg,jobs,live,wasOf,txt,one};
    // a block typed by hand for them ("Gaffer · Jo Kim") is theirs too
    const say=(g)=>{for(const a of g.as)if(a&&g.n)txt.set(low(a+' · '+g.n),g)};
    if(H())for(const id in wasOf)if(!live.has(id)&&wasOf[id].n)say({id,key:String(wasOf[id].out||'c'),n:wasOf[id].n,as:wasOf[id].as});
    for(const id in m){const s=m[id];if(s&&!s.role&&!s.mv&&!s.same&&!s.back)say(one(id,s))}
    for(const p in jobs)for(const s of jobs[p])say({id:p,key:s.key,n:s.n||'',as:s.as||[]});
    return out});
  const isRole=id=>/^pp~[cd]/.test(id)&&!/^pp~x/.test(id);
  // a role's or person's id that has gone: its entry, or null
  function byId(id){id=String(id||'');const x=X();const s=x.m[id];if(s&&!s.mv&&!s.role&&!s.of&&!s.back)return x.one(id,s);if(s&&s.of)return s.back||s.same?null:x.one(id,s);
    if(isRole(id)&&H()&&!x.live.has(id)){const w=x.wasOf[id]||{};return {id,key:String(w.out||'c'),n:w.n||'',as:w.as||[],on:'',of:'',role:true}}return null}
  // whose a budget block is: {pid} while they're here (pid may have moved), {pid, gone} once they've left. norm = how the Budget compares titles
  function of(r,norm){if(!r||r.k!=='person')return null;const x=X();if(!r.pid){const g=x.txt.get(low(r.d));return g?{pid:g.id,gone:g}:null}
    let id=String(r.pid),pt=+r.pt||0;
    for(let i=0;i<12;i++){const e=(x.seg[id]||[]).find(s=>s.at>pt);if(!e)break;if(e.mv){id=e.mv;pt=e.at;continue}
      const s=x.m[e.id]||{};if(s.back)break;return {pid:e.id,gone:x.one(e.id,s)}}
    const g=byId(id);if(g)return {pid:id,gone:g};
    if(r.prl&&x.jobs[id]&&norm){const j=x.jobs[id].find(s=>norm(s.as&&s.as[0])===r.prl);if(j)return {pid:id,gone:{id,key:j.key,n:j.n||'',as:j.as||[],on:j.on||'',job:true}}}
    return {pid:id}}
  // everyone who left, one entry each (crew, replaced actors, and roles no longer in the script that had someone in them)
  function list(){const x=X(),out=[];for(const id in x.m){const s=x.m[id];if(s&&!s.role&&!s.mv&&!s.same&&!s.back)out.push(Object.assign({kind:!s.of?'crew':s.of.startsWith('pp~d')?'dp':'cast'},x.one(id,s)))}
    const h=HC();if(h)for(const r of h.all('pp')){if(H()&&isRole(r.id)&&!x.live.has(r.id)){const g=byId(r.id);const p=r.d||{};out.push(Object.assign(g,{kind:p.kind==='dp'?'dp':'cast',n:p.name||g.n,as:g.as.length?g.as:[p.role||''].filter(Boolean)}))}}
    return out}

  // the id a role someone left has today: it may have moved between Cast and Featured Extras, or been renamed, since they left it (GS41)
  function roleNow(s){const L=Object.values(M()).filter(x=>x&&x.mv);let id=s.of,pt=+s.at||0;for(let i=0;i<12;i++){const n=L.filter(x=>x.from===id&&x.at>pt).sort((a,b)=>a.at-b.at)[0];if(!n)break;id=n.mv;pt=n.at}return id}

  // ---------- writing (the leaving itself is grove-people.js)
  function put(fn){const h=H();if(!h)return false;const m=JSON.parse(JSON.stringify(M()));fn(m);return h.put('ppg',{t:'ppg',ar:'base',w:['people'],d:{m}})}
  // a role's id became another's (renamed, or moved between Cast and Featured Extras): lines made before now follow it
  function moved(a,b){if(a===b||!a||!b)return;const h=H();if(!h||!h.canEdit(['people']))return;const now=Date.now();put(m=>{m['mv~'+a+'~'+now.toString(36)]={at:now,mv:b,from:a}})}

  // ---------- cast numbers
  function sync(){const h=H();if(!h||typeof CAST==='undefined'||typeof PROD==='undefined'||!PROD||!h.canEdit(['sched','seq','people']))return;// a role added in Casting that a scene has now is the script's own
    {const inS=new Set(),els=new Set();for(const k in S){for(const c of S[k].cast||[])inS.add(String(c));for(const i of S[k].els||[])els.add(i)}for(const k in CAST)if(CAST[k].nis&&inS.has(String(k)))delete CAST[k].nis;for(const i in EL)if(EL[i].nis&&els.has(i))delete EL[i].nis}
    const o=reg(),was=JSON.stringify(o);const rs=roles();
    const nm=id=>{const r=h.get(id);return (r&&r.d&&r.d.name)||''};
    for(const k in CAST){const c=CAST[k];const n=nm(cid(k))||c.actor||'';o.c[k]=Object.assign({ch:c.ch||''},n?{n}:{})}
    for(const k in o.c)if(!CAST[k]&&!o.c[k].out)o.c[k]=Object.assign({},o.c[k],{out:Date.now()});
    for(const r of rs){const n=nm(did(r));if(n)o.d[r]={n};else if(o.d[r]&&o.d[r].out)o.d[r]={}}
    for(const r in o.d)if(!rs.has(r)&&!o.d[r].out)o.d[r]=Object.assign({},o.d[r],{out:Date.now()});
    try{shotDays(o)}catch(x){console.error(x)}
    if(JSON.stringify(o)!==was)h.quiet(()=>h.put('castwas',{t:'castwas',ar:'base',w:['sched','seq','people'],d:o}))}
  /* GS38: a day already shot keeps who was in its scenes. Each scene of the day is kept once, the first time the day is seen as shot; kept() is
     who has been untagged since. A role that moved between Cast and Featured Extras is followed */
  const isoD=d=>{const i=String((typeof DAYS!=='undefined'&&DAYS[d]&&DAYS[d].iso)||'').slice(0,10);return /^\d{4}-\d\d-\d\d$/.test(i)?i:''};
  const feOf=sc=>String((((typeof S==='undefined'?{}:S)[sc]||{}).d||{})['Featured Extras']||'').split(/\s*[,;\n]\s*/).map(x=>x.trim()).filter(Boolean);
  function shotDays(o){const T=today(),h=H();let L=null;for(const i in o.s)if(i>=T)delete o.s[i];
    for(const d in DAYS){const i=isoD(d);if(!i||i>=T)continue;if(!L)L=schedE().L;const e=o.s[i]=o.s[i]||{};const one=(sc,pt,c)=>{const k=sc+'|'+(pt||'');if(!e[k]&&S[sc])e[k]={at:Date.now(),w:c.map(x=>cid(x)).concat(feOf(sc).map(did))}};
      for(const r of (L[d]||{}).rows||[])if(r.t==='STRIP')one(r.sc,r.pt,rowCast(r));
      for(const a of ((h.get('dpr~'+d)||{}).d||{}).add||[])if(a&&a.sc!=null&&S[a.sc])one(a.sc,'',S[a.sc].cast||[]);
      if(!Object.keys(e).length)delete o.s[i]}}
  function kept(d,sc,pt){const h=HC(),i=isoD(d);const D=h&&(h.get('castwas')||{}).d;const e=i&&i<today()&&D&&D.s&&D.s[i]&&D.s[i][sc+'|'+(pt||'')];const out={cast:[],dps:[]};if(!e)return out;
    const has=new Set(((S[sc]||{}).cast||[]).map(cid).concat(feOf(sc).map(did)));const ch=D.c||{},dp=D.d||{};
    for(const w of e.w){const id=roleNow({of:w,at:e.at});if(has.has(id))continue;has.add(id);
      if(id.startsWith('pp~c')){const k=Object.keys(CAST).find(k=>cid(k)===id)||Object.keys(ch).find(k=>cid(k)===id);if(k!=null)out.cast.push(isNaN(+k)?k:+k)}
      else{const r=[...roles()].find(r=>did(r)===id)||Object.keys(dp).find(r=>did(r)===id);if(r)out.dps.push(r)}}return out}
  // a character's name and actor, one no longer in the script included
  const wasCh=k=>(((HC()&&HC().get('castwas'))||{}).d||{}).c?.[k]||{};
  // a scene's new number (Script Desk, a draft from a file)
  function sceneMoved(a,b){const h=H();if(!h)return;const o=reg();let n=0;for(const i in o.s)for(const k of Object.keys(o.s[i]))if(k.startsWith(a+'|')){const q=b+k.slice(String(a).length);if(!o.s[i][q]){o.s[i][q]=o.s[i][k];delete o.s[i][k];n++}}if(n)h.put('castwas',{t:'castwas',ar:'base',w:['sched','seq','people'],d:o})}
  // the number a character had before, when they come back
  function castBack(ch){const c=reg().c,key=chKey(ch);if(!key)return null;const L=Object.keys(c).filter(k=>!CAST[k]&&chKey(c[k].ch)===key);if(!L.length)return null;
    const k=L.sort((a,b)=>(+c[b].out||0)-(+c[a].out||0))[0];
    // someone else shows that number now: this one shows the next free
    try{const no=castNoMap();const shown=no[k]!=null?no[k]:+k;if(Object.keys(CAST).some(x=>String(castNo(x))===String(shown))){const h=H();const free=Math.max(0,...Object.keys(c).map(Number),...Object.keys(CAST).map(x=>+castNo(x)||0))+1;
        if(h)h.quiet(()=>h.put('castno',{t:'castno',ar:'base',w:['sched','seq','people'],d:{n:Object.assign({},no,{[k]:free})}}))}}catch(x){}
    return k}
  // every number that has had someone in it, a production saved before castwas included
  function castUsed(){const out=Object.keys(reg().c).map(Number);const h=H();if(h)for(const r of h.all('pp')){const m=/^pp~c(\d+)$/.exec(r.id);if(m)out.push(+m[1])}return out.filter(n=>!isNaN(n))}

  {const _r=render;render=function(){_r();try{sync()}catch(x){console.error(x)}}}
  window.GroveGone={kept,wasCh,sceneMoved,of,byId,roleNow,list,put,moved,sync,castBack,castUsed,low,today,map:M,cid,did,live:id=>!byId(id)};
})();
