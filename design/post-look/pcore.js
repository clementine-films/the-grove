/* state: everything Post keeps, one copy each */
const J2=o=>JSON.parse(JSON.stringify(o));
const PF=(k)=>{const b=k==='blank',late=k==='later';const steps=b?[]:POST.steps.map((s,i)=>({id:'s'+i,n:s[0],lane:s[1],d:s[2],af:s[3].map(x=>'s'+x),who:s[4],lock:!!s[5],fix:'',wk:0,ms:null,note:''}));
 const cuts=b?[]:J2(POST.cuts);if(late)for(const c of J2(POST.later)){if(c.scale){c.sp=POST.cuts[0].sp.filter(x=>x[0]!==POST.cuts[0].sp[5][0]).reduce((L,x)=>{const s=L.length?L[L.length-1][2]:0;return L.concat([[x[0],s,s+Math.round((x[2]-x[1])*.9)]])},[]);c.sp[c.sp.length-1][2]=c.rt}cuts.push(c)}
 return {type:b?'':'Grad Film Short',wrapT:'',scr:b?'':POST.scr,target:b?null:POST.target,steps,lock:late?{on:1,iso:POST.lockIso||'2027-03-01',by:NAME}:{on:0},was:null,ask:0,aff:0,wi:null,
 drives:b?[]:J2(POST.drives),copies:b?null:POST.copies,cards:b?[]:J2(POST.cards),rx:b?{}:J2(POST.rx),specs:b?{}:J2(POST.specs),cuts,screens:b?[]:J2(POST.screens),pick:b?[]:J2(POST.pick),pcs:{},adr:b?[]:J2(POST.adr),vfx:b?[]:J2(POST.vfx),
 pieces:b?[]:J2(POST.pieces),cues:b?[]:J2(POST.cues),sheet:b?Object.assign({},POST.sheet,{title:'Untitled Short',date:''}):J2(POST.sheet),sent:late?[{d:POST.sheet.date,to:'Composer',cut:'Assembly',as:'Original'}]:[],exp:late?1:0,
 fest:b?[]:J2(POST.fest),fl:b?[]:POST.deliv,online:'',fw:{k:'lock',v:''},plans:['Plan 1'],pln:0,fcount:'',keys:0,awr:0,
 pg:'Steps',step:null,road:1,sf:{VFX:1,Color:1,Sound:1,Music:1,Finish:1},df:{},hf:{specs:1},ctab:'cuts',cv:'List',cut:late?'c3':'c1',scn:'s1',nv:'Person',no:0,note:null,ned:null,bring:0,ft:'Pickups',pk:null,cs:null,pu:null,mt:'Cues',pc:null,why:{},cur:null,z:'Fit',mf:{},fsel:null,setT:null,clip:null,bw:0,cr:1,adrF:''}};
const P=()=>S.P;const ed=()=>own();const lead=()=>own();
/* small helpers */
const ms=s=>s==null||s===''?'':`${Math.floor(s/60)}:${String(Math.round(s%60)).padStart(2,'0')}`;
const hm=s=>s==null?'':`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
const mP=v=>{v=String(v||'').trim();if(!v)return null;let m=/^(?:(\d+):)?(\d+):([0-5]?\d)$/.exec(v);if(m)return (+(m[1]||0))*3600+(+m[2])*60+(+m[3]);m=/^\d+(\.\d+)?$/.exec(v);return m?Math.round(+v*60):undefined};
const tP=v=>{const m=/^(\d{1,2})(?::(\d\d))?\s*(a|p)?m?$/i.exec(String(v||'').trim());if(!m||+m[1]>12||+m[1]<1)return undefined;const h=+m[1],p=(m[3]||(h<7||h===12?'p':'a')).toLowerCase();return `${h}:${m[2]||'00'} ${p.toUpperCase()}M`};
const cp=(n,a,b)=>`${n} ${n===1?a:(b||a+'s')}`;
const inp=(f,v,o={})=>ed()&&!o.ro?`<input class="fi ${o.c||''}" id="i:${e(f)}" data-f="${e(f)}" ${o.col?`data-col="${o.col}"`:''} type="${o.t||'text'}" value="${e(v==null?'':v)}" aria-label="${e(o.l||'')}" ${(o.ph=o.ph||(o.col&&o.none))?`placeholder="${e(o.ph)}"`:''} ${o.list?`list="${o.list}"`:''} autocomplete="off">`:`<span class="ro ${o.c||''}">${e(o.t==='date'?(v?fd(v):'None'):v==null||v===''?(o.none||'None'):v)}</span>`;
const sel=(f,v,L,o={})=>ed()&&!o.ro?`<select class="fi ${o.c||''}" id="i:${e(f)}" data-f="${e(f)}" aria-label="${e(o.l||'')}">${L.map(x=>{const[k,n]=Array.isArray(x)?x:[x,x];return `<option value="${e(k)}" ${String(k)===String(v==null?'':v)?'selected':''}>${e(n)}</option>`}).join('')}</select>`:`<span class="ro">${e((L.map(x=>Array.isArray(x)?x:[x,x]).find(x=>String(x[0])===String(v))||[0,v||'None'])[1])}</span>`;
const fld=(l,h,c)=>`<label class="f0 ${c||''}"><span>${l}</span>${h}</label>`;
const chk=(f,on,l,o={})=>`<label class="ck1 ${o.c||''}"><input type="checkbox" id="k:${e(f)}" data-f="${e(f)}" ${on?'checked':''} ${ed()?'':'disabled'} aria-label="${e(o.l||l)}">${o.hide?'':`<span>${l}</span>`}</label>`;
const lk=(a,t,c)=>`<button class="lkm ${c||''}" data-a="${e(a)}">${t} <span aria-hidden="true">↗</span></button>`;
const xb=(a,l)=>ed()?`<button class="x0" data-a="${e(a)}" aria-label="${e(l)}">✕</button>`:'';
const sw2=(k,v,L)=>`<span class="sw" role="group">${L.map(x=>`<button class="${v===x?'on':''}" aria-pressed="${v===x}" data-a="pset|${k}|${x}">${x}</button>`).join('')}</span>`;
const fold1=(k,open,t,v,body,o={})=>`<section class="fold ${o.bad?'bad':''}"><button class="fh" data-a="${k}" aria-expanded="${open}">${car(open)}<b>${t}</b><span class="v">${v}</span></button>${open?`<div class="fb">${body}</div>`:''}</section>`;
/* working days, as the live tool counts them */
const HOL=y=>{const o=(4-new Date(y,10,1).getDay()+7)%7;return [`${y}-12-24`,`${y}-12-25`,`${y}-12-31`,`${y}-01-01`,I(new Date(y,10,22+o))]};
const work=(s,wk)=>!HOL(+s.slice(0,4)).includes(s)&&(wk||![0,6].includes(D0(s).getDay()));
const nxt=(s,wk)=>{while(!work(s,wk))s=add(s,1);return s},prv=(s,wk)=>{while(!work(s,wk))s=add(s,-1);return s};
const addW=(s,n,wk)=>{s=nxt(s,wk);while(n>0){s=add(s,1);if(work(s,wk))n--}return s},subW=(s,n,wk)=>{s=prv(s,wk);while(n>0){s=add(s,-1);if(work(s,wk))n--}return s};
const cntW=(a,b)=>{let g=1;if(b<a){[a,b]=[b,a];g=-1}let n=0;while(a<b){a=add(a,1);if(work(a))n++}return n*g};
const wrapOf=()=>blank()?P().wrapT:POST.wrap;
function plan(wi){const R=P(),W=wrapOf(),by=new Map(R.steps.map(s=>[s.id,s])),out=new Map(),busy=new Set();
 const calc=s=>{if(out.has(s.id))return out.get(s.id);if(busy.has(s.id))return null;busy.add(s.id);let from=W?add(W,1):T0;for(const id of s.af){const p=by.get(id),c=p&&calc(p);if(c&&c.next>from)from=c.next}
  const counted=nxt(from,s.wk);let es=counted;if(s.lock&&wi)es=wi;else if(s.lock&&R.lock.on)es=R.lock.iso;else if(s.fix)es=s.fix;const d=s.lock?0:s.d;const ef=d?addW(es,d-1,s.wk):es;const o={es,ef,next:d?add(ef,1):es,counted,d,none:d==null};out.set(s.id,o);busy.delete(s.id);return o};
 R.steps.forEach(calc);let fin=null;out.forEach(o=>{if(!fin||o.next>fin)fin=o.next});const suc=new Map(R.steps.map(s=>[s.id,R.steps.filter(x=>x.af.includes(s.id))])),late=new Map(),lb=new Set();
 const lf=s=>{if(late.has(s.id))return late.get(s.id);if(!R.scr||lb.has(s.id))return null;lb.add(s.id);let f=prv(add(R.scr,-1),s.wk);for(const q of suc.get(s.id)){const L=lf(q);if(L){const x=prv(add(L.ls,-1),s.wk);if(x<f)f=x}}const o=out.get(s.id);const r={lf:f,ls:o.d?subW(f,o.d-1,s.wk):f};late.set(s.id,r);return r};R.steps.forEach(lf);
 const lock=R.steps.find(s=>s.lock),m=R.steps.find(s=>/^masters?$/i.test(s.n))||R.steps[R.steps.length-1];
 return {W,out,late,fin,spare:R.scr&&fin?cntW(fin,R.scr):null,lock:lock?out.get(lock.id).es:'',lk:lock,mast:m?out.get(m.id).ef:''}}
const isLate=(s,p)=>{const o=p.out.get(s.id),l=p.late.get(s.id);return !(s.lock&&P().lock.on)&&!!(l&&o.es>l.ls)};
/* what each deadline waits on: a festival on picture lock, a delivery on the masters */
const festMiss=(f,p)=>f[8]==='open'&&p.lock&&f[3]<p.lock,delMiss=(d,p)=>p.mast&&d[1]<p.mast;
const need2=()=>P().copies||0,short=c=>need2()&&c[3].filter(k=>P().drives.some(d=>d[0]===k)).length<need2();
const curCut=()=>P().cuts.find(c=>c.id===P().cut)||P().cuts[P().cuts.length-1];const newest=()=>P().cuts[P().cuts.length-1];
const openN=()=>{if(blank())return 0;const p=plan();const c=newest();return P().steps.filter(s=>isLate(s,p)).length+(c?c.notes.filter(n=>!n.ad).length:0)+P().pick.filter(x=>!x.st).length+P().cards.filter(short).length};
const piece=id=>P().pieces.find(p=>p.id===id);const cueL=q=>q.i!=null&&q.o!=null?q.o-q.i:q.d;
const cuesS=()=>P().cues.slice().sort((a,b)=>(a.i==null?9e9:a.i)-(b.i==null?9e9:b.i));
const pIss=p=>{const out=[];if(!P().cues.some(q=>q.p===p.id))return P().cues.length?['Not in the Cut']:[];if(!p.st)out.push(p.lic||'License Not Cleared Yet');if(p.tf==='Temp')out.push('Temp Music Still in the Cut');const C=p.wr.filter(w=>w[0]!=='Publisher'),B=p.wr.filter(w=>w[0]==='Publisher');if(!C.some(w=>w[1]))out.push('No Composer Yet');const sm=L=>L.reduce((a,w)=>a+(+w[4]||0),0);if(p.src!=='Licensed'){if(C.length&&sm(C)!==100)out.push(`Composers at ${sm(C)}%`);if(B.length&&sm(B)!==100)out.push(`Publishers at ${sm(B)}%`)}return out};
const qIss=q=>{const o=[];if(!q.u)o.push('Usage Missing');if(q.i!=null&&q.o!=null&&q.o<=q.i)o.push('Out Is Before In');else if(cueL(q)==null)o.push('Length Missing');const c=newest();if(c&&q.o>c.rt)o.push(`Runs Past the End of ${c.n}`);return o.concat(pIss(piece(q.p)))};
const musN=()=>P().cues.filter(q=>qIss(q).length).length+P().pieces.filter(p=>pIss(p).length).length+(P().cues.length&&!P().sheet.co?1:0);
/* set against an older cut: Changed after a new lock, until someone checks it */
const chg=x=>P().lock.on&&x.on&&x.on!==newest().id&&(x.at!=null||x.i!=null);
const nchg=n=>P().lock.on&&n.from&&n.tc!=null&&!n.ok&&!n.ad;
const SB=()=>{const m={};F.days.forEach(d=>d.st.forEach(s=>m[s.k]=s));F.un.forEach(s=>m[s.k]=s);return m};
const scAt=(c,t)=>c.sp&&t!=null?c.sp.find(x=>t>=x[1]&&t<x[2]):null;
const PT=[['Steps','Hand-Off','Cuts','Finishing'],['Print']];
const SIDE={postsch:[['Post Schedule',PT[0]],['Share',PT[1]]],clear:[['Clearances & Releases',['Releases','Clearances','Placements','Music','Permits','Insurance','Forms','Production Book']]],fest:[['Festival Plan',['Plan','Festivals','Submissions','Screenings']],['Share',['Print']]]};
const curPg=()=>S.tn==='postsch'?P().pg:S.tn==='clear'?(P().clp||'Music'):(P().fp||'Plan');
const KEYS=[['Step a Day Earlier or Later','⌥← ⌥→'],['A Week','⇧⌥← ⇧⌥→'],['Next or Previous Row','↑ ↓'],['Open the Row','Return'],['Save and Move Down','Return'],['New Step','⌘Return'],['Delete Step','⌘Delete'],['Close the Panel','Esc'],['Undo','⌘Z'],['Redo','⇧⌘Z'],['Jump To','⌘K'],['Steps','G then S'],['Hand-Off','G then A'],['Cuts','G then C'],['Finishing','G then F'],['Print','G then R']];
const title=(t,r='')=>`<div class="tp"><h1>${t}</h1><span class="sp"></span>${r}${ph()?'':`<button class="btn" data-a="split" id="splitB">Split ▾</button>${S.tn==='postsch'?`<span class="mw"><button class="btn" data-a="ptog|keys" id="keysB" aria-expanded="${!!P().keys}">⌘ Keys</button>${P().keys?`<span class="mnu kys">${KEYS.map(k=>`<span><b>${k[0]}</b>${k[1]}</span>`).join('')}</span>`:''}</span>`:''}`}</div>`;
const pager=()=>`<label class="pgr"><span>Page</span><select id="pgS">${SIDE[S.tn].flatMap(g=>g[1]).map(p=>`<option ${p===curPg()?'selected':''}>${p}</option>`).join('')}</select></label>`;
const other=t=>`<div class="wrapw">${title(e(t))}<p>This page isn’t part of this mock.</p></div>`;
/* picture unlocked: the same bar on every Post page */
const affL=()=>{const p=plan(),A=new Set();const w=id=>P().steps.forEach(s=>{if(s.af.includes(id)&&!A.has(s.id)){A.add(s.id);w(s.id)}});if(p.lk)w(p.lk.id);const L=P().steps.filter(s=>A.has(s.id));return [L.filter(s=>p.out.get(s.id).es<=T0),L.filter(s=>p.out.get(s.id).es>T0)]};
const affH=()=>{const[a,b]=affL();return `<div class="aff"><dl class="kv">${a.length?`<dt>Already Started</dt><dd>${a.map(s=>e(s.n)).join(' · ')}</dd>`:''}<dt>Built on the Locked Cut</dt><dd>${b.map(s=>e(s.n)).join(' · ')||'None'}</dd><dt>Timed to the Locked Cut</dt><dd>${cp(P().cues.length,'Music Cue')} · Credits Length</dd></dl></div>`};
const lockBar=()=>{const R=P();if(R.ask)return `<div class="bar r"><div class="b0"><b>Unlock Picture?</b><span class="sp"></span><button class="btn o" id="ulY" data-a="unlock|1">Unlock</button><button class="btn" data-a="unlock|0">Keep Locked</button></div>${affH()}</div>`;if(R.lock.on||!R.was)return '';return `<div class="bar r"><div class="b0"><b>Picture Unlocked</b><span>Was Locked ${fd(R.was.iso)} by ${e(R.was.by)}</span><span class="sp"></span>${lead()?'<button class="btn o" data-a="lock">Lock Again</button>':''}<button class="btn" data-a="ptog|aff">What’s Affected</button></div>${R.aff?affH():''}</div>`};
