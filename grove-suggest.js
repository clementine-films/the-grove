/* The Grove · suggested shots: from Script Desk (Script Desk link, Part 2; settled with Arsh Dhillon Dec 22) and from a linked
   Shot Plot plan (Q2; G1, Dec 23). One group for both.
   The Shot List is the one home for shots. A shot lined in Script Desk on a linked script is only a suggestion: a folded
   Suggested group under its scene on the Shot List, each with Add and Dismiss. It counts nowhere until it is added.
     Add        a real shot under the scene's next free letter, with its script lines and details. shot.sd = Script Desk's id for it.
     Dismiss    SEQ.sgx[id] = when: hidden here; in Script Desk it stays a suggested line.
     Same Shot / Different Shot   when both tools already had the scene and letter (never matched by letter alone).
                Same Shot sets shot.sd and gives the shot the script lines only where it has none; Different Shot sets SEQ.sgd[id].
   From Shot Plot: every shot drawn in a linked plan that the Shot List doesn't have (GroveSPI.suggested, from the record sp~<plan>);
                its id here is "sp:<plan>~<Shot Plot's shot id>". Add and Same Shot link it (shot.spk, shot.spx), as Send does; Add
                also puts it on the Light ID its setup stands for.
   The suggestions are read from the other tool's copy (the record `sdsrc`), so nothing about them is stored until someone decides.
   x.nw = lined after the script was linked: its letter was given around the Shot List's, so it is never asked about.
   At the end: the list left for teammates on a shared script (shot letters, script lines, take numbers and circles; no notes),
   projects/{p}/drafts/{d}/lk/takes. Only someone who may edit that script can write it. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const can=()=>{const h=H();return !!h&&h.canEdit(['seq'])};
  const U=v=>String(v==null?'':v).trim().toUpperCase();
  const num=v=>U(v).replace(/\s+PT\s+(\d+)$/,' pt $1');
  const hash=s=>{let h=0x811c9dc5;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return (h>>>0).toString(36)};

  // ---- Script Desk's words for a shot → The Grove's
  const SZ={WS:'Wide',MS:'Medium',MCU:'MCU',CU:'CU',ECU:'ECU','2-shot':'Two Shot',Insert:'Insert',POV:'POV',OTS:'OTS'};
  const AN={'Eye level':'Eye Level',High:'High Angle',Low:'Low Angle',OTS:'OTS',Dutch:'Dutch',Overhead:'Overhead'};
  const MV={Static:'Static',Pan:'Pan',Tilt:'Tilt','Push in':'Push In','Pull out':'Pull Out',Dolly:'Tracking'};const RG={Handheld:'Handheld',Gimbal:'Gimbal'};
  // an older copy sends a shot's size, angle and so on as its description when it has none
  const desc=u=>u.dx!=null?u.dx:u.desc===[u.sz,u.ang,u.mv,u.lens].filter(Boolean).join(' · ')?'':u.desc||'';
  const det=u=>({type:[...new Set([SZ[u.sz]||u.sz,AN[u.ang]||u.ang].filter(Boolean))],mv:MV[u.mv]?[MV[u.mv]]:u.mv&&!RG[u.mv]?[u.mv]:[],rig:RG[u.mv]||'',lens:u.lens||'',act:desc(u),notes:u.cont?'Continuity: '+u.cont:''});

  // characters s to e of the scene's text → linked script lines (grove-lined.js)
  function linesOf(sc,s,e){const txt=(SCRIPTS[sc]||{}).text||'';if(!(e>s)||!txt)return [];const at=[];let p=0;
    for(const raw of txt.split('\n')){const l=raw.trim();if(l)at.push([p+raw.indexOf(l),l]);p+=raw.length+1}
    let a=-1,b=-1;at.forEach(([q,l],i)=>{if(q+l.length>s&&a<0)a=i;if(q<e)b=i});if(a<0||b<a)return [];
    return GroveLined.merge([{a,ac:Math.max(0,s-at[a][0]),b,bc:Math.min(at[b][1].length,e-at[b][0])}],GroveLined.lines(sc))}

  // ---- the suggestions, scene by scene
  let memo={h:null,by:null};
  function src(){if(typeof PROD==='undefined'||!PROD||!PROD.sd||PROD.sd.kind==='fd')return null;const h=H(),r=h&&h.get('sdsrc'),d=r&&r.d;return d&&d.o&&d.id===PROD.sd.id?d:null}
  function sdAll(){const d=src();if(!d)return {};const ids=Object.keys(S).map(k=>k+':'+(S[k].sdi||'')).join('|');if(memo.h===d.h&&memo.ids===ids)return memo.by;
    const at={};for(const k in S)if(S[k].sdi)at[S[k].sdi]=k;const by={};
    for(const x of d.o.scenes||[]){const n=num(x.num);const k=x.sid&&at[x.sid]!=null?at[x.sid]:S[n]?n:null;if(k==null||!(x.setups||[]).length)continue;
      const b=U(x.base||x.num).replace(/\s+PT\s+\d+$/,'');by[k]=(by[k]||[]).concat(x.setups.map(u=>({id:u.id,u,sc:k,name:String(u.label||''),sh:U(u.label).startsWith(b)?U(u.label).slice(b.length).trim():U(u.label)})))}
    memo={h:d.h,ids,by};return by}
  // both tools' suggestions, scene by scene; asked for many times in one drawing
  const all=GroveCache.once(()=>{const A=sdAll(),out={};for(const k in A)out[k]=A[k].slice();let L=[];try{L=window.GroveSPI?GroveSPI.suggested():[]}catch(e){console.warn(e)}for(const g of L)(out[g.sc]=out[g.sc]||[]).push(Object.assign({sp:1,u:{}},g));return out});
  const detOf=g=>g.sp?Object.assign({notes:''},GroveSPS.words(g.s)):det(g.u);
  const taken=()=>new Set(Object.values(SEQ.shots).map(x=>x.sd).filter(Boolean));
  const find=id=>{const A=all();for(const k in A){const g=A[k].find(x=>x.id===id);if(g)return g}return null};
  // what is still to decide in a scene
  function open(sc){const L=all()[sc];if(!L)return [];const T=taken(),X=SEQ.sgx||{};return L.filter(g=>!T.has(g.id)&&!X[g.id])}
  // the Shot List's own shot under the same scene and letter, when nobody has said yet whether it is the same one
  function twin(g){if(g.u.nw||(SEQ.sgd||{})[g.id]||!g.sh)return null;const b=scBase(g.sc);return Object.values(SEQ.shots).find(x=>(g.sp?!(x.spk&&x.spx):!x.sd)&&scBase(x.sc)===b&&U(x.sh)===g.sh)||null}

  // ---- deciding
  function make(g){let id='d'+hash(g.id);
    // from Shot Plot: the letter is the Shot List's next one, and Shot Plot takes it
    if(g.sp){if(SEQ.shots[id])id=seqId();const x=SEQ.shots[id]=Object.assign(seqNew(id,g.sc),detOf(g));GroveSPS.link(x,g.key,g.s);if(g.L&&SEQ.key[g.L])GroveSPI.toL(x,g.L);return}
    if(SEQ.shots[id])return;const d=det(g.u);SEQ.shots[id]=Object.assign(seqNew(id,g.sc),d,{sd:g.id});if(!d.notes)SEQ.shots[id].notes='';
    const ln=linesOf(g.sc,g.u.s,g.u.e);if(ln.length)link(SEQ.shots[id],ln)}
  function link(x,ln){x.ln=ln;(SEQ.lnh=SEQ.lnh||{})[x.sc]=x.lh=GroveLined.hash((SCRIPTS[x.sc]||{}).text)}
  function same1(g){const x=twin(g);if(!x)return;if(g.sp){GroveSPS.link(x,g.key,g.s);return}x.sd=g.id;if(!(x.ln||[]).length){const ln=linesOf(String(x.sc),g.u.s,g.u.e);if(ln.length&&String(x.sc)===String(g.sc))link(x,ln)}}
  // the row that was pressed goes: the cursor moves on to the next one in the group, and the page stays where it is
  function act(id,fn){const g=find(id);if(!g||!can())return;const L=open(g.sc),i=L.findIndex(x=>x.id===id);fn(g);render();
    const M=open(g.sc),n=M.find(x=>x.id===id)||M[Math.min(i,M.length-1)];const f=n&&document.querySelector(`.sdq-q[data-su="${CSS.escape(n.id)}"] button`)||document.querySelector(`.sdq-r[data-sg="${CSS.escape(String(g.sc))}"] button`);if(f)f.focus({preventScroll:true})}
  const add=id=>act(id,make);
  const dismiss=id=>act(id,g=>{(SEQ.sgx=SEQ.sgx||{})[g.id]=Date.now()});
  const same=id=>act(id,same1);
  const other=id=>act(id,g=>{(SEQ.sgd=SEQ.sgd||{})[g.id]=1});
  function sameAll(sc){if(!can())return;for(const g of open(sc))if(twin(g))same1(g);render();const f=document.querySelector(`.sdq-r[data-sg="${CSS.escape(String(sc))}"] button`);if(f)f.focus({preventScroll:true})}

  // ---- on the Shot List. Folded until opened; what is open is each person's own view (grove-mine.js)
  const pid=()=>{const h=H();return h&&h.id};
  const opened=()=>(window.GroveMine&&GroveMine.get(pid(),'sdsug'))||{};
  function fold(sc,b){const o=opened();if(o[sc])delete o[sc];else o[sc]=1;if(window.GroveMine)GroveMine.put(pid(),'sdsug',o);const tr=b.closest('tr'),n=+tr.firstChild.colSpan;tr.outerHTML=row(sc,n);
    const f=document.querySelector(`.sdq-r[data-sg="${CSS.escape(String(sc))}"] .sdq-h`);if(f)f.focus({preventScroll:true})}
  const q=v=>esc(String(v)).replace(/'/g,'&#39;');
  function row(sc,n){const L=open(sc);if(!L.length)return '';const on=!!opened()[sc],ed=can();const T=L.map(twin),ask=T.filter(Boolean).length;
    let h=`<tr class="sdq-r" data-sg="${esc(sc)}"><td colspan="${n}"><div class="sdq-b"><div class="sdq-t"><button type="button" class="sdq-h" aria-expanded="${on}" onclick="GroveSuggest.fold(this.closest('tr').dataset.sg,this)"><i aria-hidden="true">${on?'▾':'▸'}</i>Suggested <b>${L.length}</b>${ask?`<span class="sdq-n">${ask} To Confirm</span>`:''}</button>${on&&ask&&ed?`<button type="button" class="btn sm" onclick="GroveSuggest.sameAll(this.closest('tr').dataset.sg)">Same Shot for All</button>`:''}</div>`;
    if(on)h+=L.map((g,i)=>{const d=detOf(g),x=T[i],ln=g.sp?null:linesOf(sc,g.u.s,g.u.e)[0];const w=ln?ln.t[0].slice(ln.ac||0,ln.b===ln.a&&ln.bc!=null?ln.bc:undefined):'',z=ln&&ln.t.length>1?ln.t[ln.t.length-1].slice(0,ln.bc!=null?ln.bc:undefined):'';
        const spec=[...d.type,d.lens,d.rig,...d.mv].filter(Boolean).join(' · ');const b=(f,t,c)=>`<button type="button" class="btn sm${c?' or':''}" onclick="GroveSuggest.${f}(this.closest('.sdq-q').dataset.su)">${t}</button>`;
        return `<div class="sdq-q" data-su="${esc(g.id)}"><b class="sdq-l">${esc(g.name)}</b><div class="sdq-d">${x?`<div class="sdq-w">${esc(shotNm(x))} Is Already on the Shot List${x.act||(x.type||[]).length?' · '+esc([(x.type||[]).join(' / '),x.act].filter(Boolean).join(' · ')):''}</div>`:''}<div>${esc([spec,d.act].filter(Boolean).join(' · ')||'No Details')}</div>${w?`<div class="sdq-x">${esc(w.length>70?w.slice(0,68)+'…':w)}${z?' … '+esc(z.length>50?'…'+z.slice(-48):z):''}</div>`:''}</div>${ed?`<div class="sdq-a">${x?b('same','Same Shot',1)+b('other','Different Shot'):b('add','Add',1)+b('dismiss','Dismiss')}</div>`:''}</div>`}).join('');
    return h+'</div></td></tr>'}
  // the groups brought up to date while the cursor is in the table (grove-shotlist.js patch)
  function patch(tb,n){const seen=new Set();for(const t of [...tb.querySelectorAll('tr.sdq-r')]){const h=row(t.dataset.sg,n);if(!h){t.remove();continue}seen.add(t.dataset.sg);const T=document.createElement('tbody');T.innerHTML=h;if(T.firstChild.outerHTML!==t.outerHTML&&!t.contains(document.activeElement))t.replaceWith(T.firstChild)}
    for(const k in all()){if(seen.has(k))continue;const h=row(k,n);if(!h)continue;const hd=tb.querySelector(`tr.sqsc[data-scn="${CSS.escape(k)}"]`);if(!hd)continue;let t=hd;while(t.nextElementSibling&&!t.nextElementSibling.classList.contains('sqsc'))t=t.nextElementSibling;t.insertAdjacentHTML('afterend',h)}}
  {const st=document.createElement('style');st.textContent=`.sqt.sl .sdq-r>td{padding:0;background:#fff}
    .sdq-b{position:sticky;left:0;width:min(100%,var(--sdqw,100vw));box-sizing:border-box;padding:6px 10px}.sdq-t{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
    .sdq-h{border:0;background:none;padding:4px 0;font:900 13px Lato,sans-serif;color:#111;cursor:pointer;display:flex;align-items:center;gap:7px}.sdq-h i{font-style:normal;width:11px;color:#bd5103}.sdq-n{color:#bd5103;margin-left:5px}
    .sdq-q{display:flex;align-items:flex-start;gap:12px;padding:8px 0 8px 18px;border-top:1px solid #d9d2c5}.sdq-l{border:1.5px dashed #111;border-radius:4px;padding:2px 7px;font:900 13px Lato,sans-serif;white-space:nowrap}
    .sdq-d{font-weight:400;flex:1;min-width:0;max-width:760px;font-size:13px;line-height:1.4;overflow-wrap:anywhere}.sdq-w{font-weight:900;color:#bd5103}.sdq-x{font:12px/1.45 "Courier New",monospace;color:#111}.sdq-a{display:flex;gap:6px;flex-wrap:wrap}
    @media(max-width:700px){.sdq-q{flex-wrap:wrap;padding-left:0}.sdq-d{flex:1 1 60%}.sdq-a{flex:1 1 100%}.sdq-a .btn,.sdq-t .btn,.sdq-h{min-height:40px}}
    @media print{.sdq-r{display:none!important}}`;document.head.appendChild(st);
    // as wide as what's on the screen, not the table, which scrolls sideways on a phone
    const fit=()=>{const m=document.getElementById('main');if(!m)return;const r=m.getBoundingClientRect(),c=getComputedStyle(m);const w=Math.min(r.right,innerWidth)-Math.max(0,r.left)-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight);if(w>120)document.documentElement.style.setProperty('--sdqw',Math.floor(w)+'px')};
    const go=()=>{const m=document.getElementById('main');if(!m)return setTimeout(go,800);if(window.ResizeObserver)new ResizeObserver(fit).observe(m);window.addEventListener('resize',fit);fit()};go()}

  // ---- for teammates on a shared script: this production's shots and takes, left beside the draft in Script Desk
  let tm=0,last='',off={};
  function team(){clearTimeout(tm);tm=setTimeout(teamNow,1500)}
  async function teamNow(){try{const h=H();const lk=h&&h.get('link'),sd=lk&&lk.d&&lk.d.sd,r=h&&h.get('sdsrc'),o=r&&r.d&&r.d.o;const pj=o&&o.pj;
      if(!h||!h.doc||!sd||sd.kind==='fd'||!r.d||r.d.id!==sd.id||!pj||!pj.p||!pj.d)return;
      // only from someone who sees both the shots and the takes here, so a part of the list never replaces the whole of it
      if(!h.canSee('seq')||!h.canSee('onset')||!h.canEdit(['seq','onset']))return;const at=`projects/${pj.p}/drafts/${pj.d}/lk/takes`;if(off[at])return;
      const base={};for(const x of h.all('scene'))if(x.d&&x.d.s&&x.d.s.base)base[x.d.k]=x.d.s.base;const s=[],t=[];
      for(const x of h.all('shot')){const q=x.d&&x.d.s;if(!q||!q.id)continue;s.push({i:q.id,k:String(q.sc),b:String(base[q.sc]||q.sc),n:String(q.sh??''),...(q.sd?{sd:q.sd}:{}),...((q.ln||[]).length?{ln:q.ln.map(l=>({a:l.a,b:l.b,t:l.t,...(l.ac?{ac:l.ac}:{}),...(l.bc!=null?{bc:l.bc}:{})}))}:{})})}
      for(const d of GroveTakes.days(h))for(const q of GroveTakes.list(h,d))t.push({s:q.s||'',sc:String(q.sc||''),sh:String(q.sh||''),n:q.n,c:q.c?1:0,...(q.sd?{sd:q.sd}:{})});
      s.sort((a,b)=>a.i<b.i?-1:1);const j=JSON.stringify({s,t}),k=at+j;if(k===last)return;last=k;
      try{await CFAccount.db().doc(at).set({p:{[h.id]:{j,at:Date.now()}}},{merge:true})}catch(e){if(e&&e.code==='permission-denied')off[at]=1;else last=''}}catch(e){console.warn('takes',e)}}
  // the script unlinked: the list goes too
  async function gone(h){try{const r=h.get('sdsrc'),pj=r&&r.d&&r.d.o&&r.d.o.pj;if(!pj||!pj.p)return;last='';await CFAccount.db().doc(`projects/${pj.p}/drafts/${pj.d}/lk/takes`).set({p:{[h.id]:firebase.firestore.FieldValue.delete()}},{merge:true})}catch(e){}}
  {let on=null;GroveBoard.opened(()=>{const h=H();if(!h||h===on||!h.doc)return;on=h;last='';h.on(ids=>{if(ids.some(i=>/^(shot~|os~|tkl~|link$|sdsrc$)/.test(i)))team();if(ids.includes('link')||ids.includes('sdsrc'))setTimeout(()=>{const T=document.querySelector('#main table.sl tbody');if(T&&T.firstChild)patch(T,T.firstChild.firstChild.colSpan||1)},400)});team()})}

  window.GroveSuggest={row,patch,fold,add,dismiss,same,other,sameAll,open,twin,linesOf,find,team,gone};
})();
