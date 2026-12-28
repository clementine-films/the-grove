/* The Grove · Shot List Sequencer · linked script lines (lined script).
   A shot's linked lines: shot.ln = [{a, ac, b, bc, t:[...]}]: a..b index the scene's script lines (non-blank lines of
   SCRIPTS[sc].text, slugline = 0); ac = first character linked on line a, bc = character the link stops before on
   line b (Dec 6: links follow the exact text selected, even mid-line). Links made before then have no ac/bc and
   cover whole lines. t keeps the lines' text so the link can be found again after a script revision.
   pv, nx = the line just before and after the link, so a cue said twice in a scene is found again by what stands around it (SP89).
   shot.lh = the script text the shot's own links were last matched against (SP90); before Dec 26, and for any shot without it:
   SEQ.lnh[sc] = the script text the scene's links were last matched against (a short hash).
   In the shot panel: click a line (Shift-click to extend) or drag across lines, then "Link selected lines".
   Brackets show every shot's coverage of the scene; the open shot's is orange. Links feed split-strip eighths. */
(function(){
  'use strict';
  let pick=null;          // {id, sc, a, b} lines picked in the open shot's script, not linked yet
  let lastSel=null;       // the shot whose script was last drawn (scroll to its lines when a new shot opens)
  const hash=s=>{let h=5381;s=String(s||'');for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)+'.'+s.length};
  const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();

  // the scene's script as lines, each with its screenplay role (slug, character, parenthetical, dialogue, action)
  function lines(sc){const txt=(SCRIPTS[sc]||{}).text||'';const out=[];let dlg=false;
    for(const raw of txt.split('\n')){const l=raw.trim();if(!l){dlg=false;continue}
      let k='act';
      if(!out.length)k='slug';
      else if(/^[A-Z][A-Z0-9 .'’()\-#]+$/.test(l)&&l.length<34&&!/^(INT|EXT)[.\s]/.test(l)){k='chr';dlg=true}
      else if(dlg&&/^\(.*\)$/.test(l))k='par';
      else if(dlg){k='dlg'}
      else if(/^(INT|EXT|I\/E)[.\s]/.test(l))k='slug';
      out.push({t:l,k})}
    return out}
  /* A scene's heading as it prints on its script page (the Final Script, Sides, the lined script). One typed by hand, here or in Script Desk
     (s.gEd, s.sdHd; s.hdG once a script is unlinked), takes the written line's place, only in the parts that differ: I/E, set, time of day, tags.
     A heading nobody changed is the writer's own line, letter for letter. '' = the scene has no pages. The tags a scene gets from its body
     (intercut, split screen, montage, series of shots) are never added to the line. s.hdn = its time of day was typed, where the line has none
     (CONTINUOUS, LATER) */
  const BODY=/^(INTERCUT.*|SPLIT SCREEN|(END )?MONTAGE|SERIES OF SHOTS)$/;
  const plainQ=v=>String(v||'').replace(/[‘’]/g,"'").replace(/\s*[–—]\s*|\s+-+\s+/g,' - ').replace(/\s+/g,' ').trim().toUpperCase();
  function headEd(s){return Math.max(+s.gEd||0,+s.sdHd||0,+s.hdG||0)}
  function headText(sc){const L0=lines(sc)[0],s=typeof S!=='undefined'&&S[sc];if(!L0)return '';const raw=L0.t;if(!s||!headEd(s)||!window.GroveSlug)return raw;
    const p=GroveSlug.parseHead(raw);if(!p.ie&&!p.set)return raw;const X=v=>String(v||'').toUpperCase().replace(/[.\s]/g,'').replace('EXT/INT','INT/EXT').replace(/^I\/E$/,'INT/EXT');
    const ieC=!!s.ie&&X(s.ie)!==X(p.ie),setC=!!s.set&&plainQ(s.set)!==plainQ(p.set);
    const dnC=!!s.dn&&!(s.tods&&s.tods.length>1)&&(p.tod?s.dn!==p.tod:(!!s.hdn||!!(s.sdv&&s.sdv.dn&&s.sdv.dn!==s.dn))&&s.dn!=='CONTINUOUS');
    const tg=M=>(M||[]).filter(m=>!BODY.test(m)),m0=tg(p.mods),m1=tg(s.mods),mC=m0.some(m=>!m1.includes(m))||m1.some(m=>!m0.includes(m));
    if(!ieC&&!setC&&!dnC&&!mC)return raw;
    // the written line in three: INT. | the set | the rest (time of day, tags), each kept as written unless it changed
    const pm=/^(\s*(?:INT\.?\s*\/\s*EXT\.?|EXT\.?\s*\/\s*INT\.?|I\s*\/\s*E\.?|INT\.?|EXT\.?|EST\.?)(?=[\s.:-])\s*[-.:]?\s*)/i.exec(raw);let pre=pm?pm[1]:'',rest=raw.slice(pre.length),cut=rest.length;
    for(const m of rest.matchAll(/\s+[-–—]+\s+|\s*[–—]+\s*|--+|\s*\(|\s*\/\s*|,\s+/g)){if(!m.index)continue;const q=GroveSlug.parseHead('INT. X'+(/^\s*[\/(]/.test(m[0])?'':' - ')+rest.slice(m.index).replace(/^[\s\-–—,]+/,''));if(q.set==='X'){cut=m.index;break}}
    let mid=rest.slice(0,cut),tail=rest.slice(cut);const ds=/\s–\s/.test(raw)?' – ':/\s—\s/.test(raw)?' — ':' - ';// the script's own dash
    if(ieC)pre=(X(s.ie)==='INT/EXT'?'INT./EXT.':X(s.ie)+'.')+' ';
    if(setC){const nw=String(s.set).replace(/\s+[–—-]+\s+/g,ds).toUpperCase();
      // a heading that names an intercut's other set keeps it
      const at=p.other&&p.other.set?mid.toUpperCase().indexOf(p.set):-1;mid=at>=0?mid.slice(0,at)+nw+mid.slice(at+p.set.length):nw}
    // its time of day is swapped where it stands; a tag is added at the end; only a tag taken off, or a time where none stood, writes the end again
    const todAt=()=>{const re=/[^()\/,–—-]+/g;let m;while((m=re.exec(tail))){const w=m[0].trim();if(!w)continue;const q=GroveSlug.parseHead('INT. X - '+w);if(q.set==='X'&&(q.tod||q.rel)&&!q.mods.length)return [m.index+m[0].indexOf(w),w.length]}return null};
    const z=dnC?todAt():null;if(z)tail=tail.slice(0,z[0])+String(s.dn).toUpperCase()+tail.slice(z[0]+z[1]);
    const off1=m0.some(m=>!m1.includes(m)),add=m1.filter(m=>!m0.includes(m));
    if(mC&&!off1&&(!dnC||z))tail+=add.map(m=>` (${m.replace(' · ',' - ')})`).join('');
    else if(off1||dnC&&!z){const day=/\s*\((?:DAY|NIGHT|D|N)\s*\d+\)/i.exec(tail);const tod=dnC&&!z?s.dn:(tail.split(/\s+[-–—]+\s+|\s*[–—]+\s*|--+|[()\/,]/).map(x=>x.trim()).find(x=>{if(!x)return false;const q=GroveSlug.parseHead('INT. X - '+x);return q.set==='X'&&(q.tod||q.rel)&&!q.mods.length})||p.rel||p.tod);
      const kept=(p.mods||[]).filter(m=>BODY.test(m)||m1.includes(m)),M=kept.concat(m1.filter(m=>!kept.includes(m)));tail=(tod?ds+tod.toUpperCase():'')+M.map(m=>` (${m.replace(' · ',' - ')})`).join('')+(day?day[0]:'')}
    return (pre+mid+tail).replace(/\s+/g,' ').trim()}
  // when a heading that prints differently was typed (0: it prints as written)
  const headAt=sc=>{const s=typeof S!=='undefined'&&S[sc],L=lines(sc)[0];return s&&L&&headEd(s)&&headText(sc)!==L.t?headEd(s):0};
  // printed weight of each line, for dividing a scene's eighths (wrapped lines at screenplay widths)
  function weights(sc){return lines(sc).map(L=>{const w=L.k==='dlg'?35:L.k==='par'?25:L.k==='chr'?99:60;return Math.max(1,Math.ceil(L.t.length/w))+(L.k==='chr'||L.k==='par'?0:1)})}

  // find a link again after the script changed: each stored line is matched to the new script (same words, or
  // mostly the same words), in order and near where it was; the link spans what was found. Nothing found = gone.
  function sim(a,b){const A=new Set(norm(a).split(' ')),B=new Set(norm(b).split(' '));if(!A.size||!B.size)return 0;let n=0;A.forEach(w=>{if(B.has(w))n++});return n/Math.max(A.size,B.size)}
  function refind(r,L){const N=L.map(x=>norm(x.t));
    const T=(r.t||[]).map(norm),pv=r.pv!=null?norm(r.pv):null,nx=r.nx!=null?norm(r.nx):null;
    // how much of what stood around line j of the link stands around line i
    const ctx=(i,j)=>{const p=j?T[j-1]:pv,n=j<T.length-1?T[j+1]:nx;return (p!=null&&(N[i-1]??'')===p?1:0)+(n!=null&&(N[i+1]??'')===n?1:0)};
    if(r.t&&r.b<L.length&&T.every((t,j)=>N[r.a+j]===t)&&(pv==null||ctx(r.a,0)+ctx(r.b,T.length-1)>0||T.length>1&&T.join(' ').length>40))return {a:r.a,b:r.b};
    const found=[];let from=0;
    for(let j=0;j<(r.t||[]).length;j++){const want=T[j];if(!want)continue;let best=-1,bd=1e9,bc=-1;
      for(let i=from;i<N.length;i++){if(N[i]!==want)continue;const d=Math.abs(i-(r.a+j)),c=ctx(i,j);if(c>bc||c===bc&&d<bd){bd=d;bc=c;best=i}}
      if(best<0){let bs=0.6;for(let i=from;i<N.length;i++){const s=sim(r.t[j],L[i].t);if(s>bs||(s===bs&&best>=0&&Math.abs(i-(r.a+j))<Math.abs(best-(r.a+j)))){bs=s;best=i}}}
      if(best>=0){found.push(best);from=best}}
    if(!found.length)return null;
    // keep the run of found lines that sits together (a stray match far away isn't part of this link)
    const span=Math.max(3,(r.t||[]).length*2);let g=[found[0]],bestG=g;
    for(let i=1;i<found.length;i++){if(found[i]-found[i-1]<=span)g.push(found[i]);else{if(g.length>bestG.length)bestG=g;g=[found[i]]}}
    if(g.length>bestG.length)bestG=g;
    return {a:Math.min(...bestG),b:Math.max(...bestG)}}
  const A0=r=>r.ac||0,B0=(r,L)=>r.bc!=null?r.bc:((L&&L[r.b]?L[r.b].t:(r.t||[])[r.b-r.a])||'').length;
  // where a link's mid-line start (or end) falls once the line has been edited (SP84): with the first (or last) of its own words still in the
  // line, wherever the edits around it are; none of them left = nothing to hold on to (0), and the link takes whole lines
  function moveCut(o,t,n,end){if(t===n)return o;const W=v=>[...v.matchAll(/\S+/g)].map(m=>({w:norm(m[0])||m[0],a:m.index,b:m.index+m[0].length})),A=W(t),B=W(n);
    const M=Array.from({length:A.length+1},()=>new Uint16Array(B.length+1));for(let i=A.length-1;i>=0;i--)for(let j=B.length-1;j>=0;j--)M[i][j]=A[i].w===B[j].w?M[i+1][j+1]+1:Math.max(M[i+1][j],M[i][j+1]);
    const P=[];for(let i=0,j=0;i<A.length&&j<B.length;){if(A[i].w===B[j].w)P.push([A[i++],B[j++]]);else if(M[i+1][j]>=M[i][j+1])i++;else j++}
    if(end){const p=P.filter(x=>x[0].a<o).pop();return !p?0:p[0].b<=o?p[1].b:Math.min(p[1].b,p[1].a+o-p[0].a)}
    const p=P.find(x=>x[0].b>o);return !p?0:p[0].a>=o?p[1].a:Math.min(p[1].b-1,p[1].a+o-p[0].a)}
  // a link's exact start/end stays with its words; a first or last line that is gone gives whole lines
  function keepCut(r,f,L){const o={a:f.a,b:f.b};const T=r.t||[],t0=T[0]||'',t1=T[T.length-1]||'';const ok=(t,n)=>t===n||norm(t)===norm(n)||sim(t,n)>=0.6;
    if(r.ac&&L[f.a]&&ok(t0,L[f.a].t)){const c=moveCut(r.ac,t0,L[f.a].t,false);if(c>0&&c<L[f.a].t.length)o.ac=c}
    if(r.bc!=null&&L[f.b]&&ok(t1,L[f.b].t)){const c=moveCut(r.bc,t1,L[f.b].t,true);if(c>0&&c<=L[f.b].t.length&&!(o.a===o.b&&c<=(o.ac||0)))o.bc=c}return o}
  function sync(){if(!SEQ)return false;SEQ.lnh=SEQ.lnh||{};let changed=false;
    for(const sh of Object.values(SEQ.shots)){if(!sh.ln||!sh.ln.length)continue;const sc=sh.sc;const h=hash((SCRIPTS[sc]||{}).text);
      const L=lines(sc);if(!L.length)continue;// no text for the scene right now: its links wait
      if((sh.lh||SEQ.lnh[sc])===h){if(!sh.lh){sh.lh=h;sh.ln=merge(sh.ln,L);changed=true}continue}
      const keep=[],lost=[];for(const r of sh.ln){const f=refind(r,L);if(!f){lost.push({t:(r.t||[]).slice(),a:r.a,b:r.b,at:Date.now()});continue}keep.push(keepCut(r,f,L))}
      // words a new draft took out: the shot is marked Reline until it's lined again or told it's fine (rec 61)
      if(lost.length)sh.rl=(sh.rl||[]).concat(lost);sh.ln=merge(keep,L);sh.lh=h;changed=true}
    for(const sc in SCRIPTS){if(!lines(sc).length)continue;const h=hash(SCRIPTS[sc].text);if(SEQ.lnh[sc]!==h&&Object.values(SEQ.shots).some(x=>String(x.sc)===String(sc)&&x.ln&&x.ln.length)){SEQ.lnh[sc]=h;changed=true}}
    for(const sc in SEQ.lnh)if(!SCRIPTS[sc]){delete SEQ.lnh[sc];changed=true}
    return changed}
  // overlapping or touching links join; t is rebuilt from the script lines (L)
  function merge(rs,L){const s=rs.map(r=>({a:r.a,ac:A0(r),b:r.b,bc:B0(r,L)})).sort((x,y)=>x.a-y.a||x.ac-y.ac);const out=[];
    const len=i=>(L[i]||{t:''}).t.length;
    for(const r of s){const p=out[out.length-1];
      const touch=p&&(r.a<p.b||(r.a===p.b&&r.ac<=p.bc)||(r.a===p.b+1&&p.bc>=len(p.b)&&r.ac===0));
      if(touch){if(r.b>p.b||(r.b===p.b&&r.bc>p.bc)){p.b=r.b;p.bc=r.bc}}else out.push(Object.assign({},r))}
    return out.map(r=>{const o={a:r.a,b:r.b,t:L.slice(r.a,r.b+1).map(x=>x.t)};if(r.ac)o.ac=r.ac;if(r.bc<len(r.b))o.bc=r.bc;o.pv=(L[r.a-1]||{t:''}).t;o.nx=(L[r.b+1]||{t:''}).t;return o})}
  // a link's characters on line i: [from, to) or null
  function cut(r,i,len){if(i<r.a||i>r.b)return null;const f=i===r.a?A0(r):0,t=i===r.b&&r.bc!=null?Math.min(r.bc,len):len;return t>f?[f,t]:null}
  // a line's text with the covered characters underlined: segs = [{f, t, c (color), cls}]
  function segHTML(txt,segs){if(!segs.length)return esc(txt);const cuts=new Set([0,txt.length]);segs.forEach(g=>{cuts.add(g.f);cuts.add(g.t)});
    const P=[...cuts].sort((x,y)=>x-y);let h='';
    for(let j=0;j<P.length-1;j++){const f=P[j],t=P[j+1];if(t<=f)continue;const piece=esc(txt.slice(f,t));const on=segs.filter(g=>g.f<=f&&g.t>=t);
      if(!on.length){h+=piece;continue}const g=on.reduce((m,x)=>x.w<m.w?x:m,on[0]);const cls=[...new Set(on.map(x=>x.cls).filter(Boolean))].join(' ');
      h+=`<span class="lnu ${cls}"${g.c?` style="text-decoration-color:${g.c}"`:''}>${piece}</span>`}
    return h}
  // the lines a shot covers (a Set of line numbers)
  function covers(sh){const S0=new Set();for(const r of sh.ln||[])for(let i=r.a;i<=r.b;i++)S0.add(i);return S0}

  // bracket lanes: each shot with links in the scene gets a lane; shots whose lines don't overlap share one
  function lanes(sc){const shots=seqShots().filter(x=>String(x.sc)===String(sc)&&x.ln&&x.ln.length);const lane=[];const items=[];
    for(const x of shots){const lo=Math.min(...x.ln.map(r=>r.a)),hi=Math.max(...x.ln.map(r=>r.b));let k=0;
      while(lane[k]&&lane[k].some(([a,b])=>!(hi<a-1||lo>b+1)))k++;(lane[k]=lane[k]||[]).push([lo,hi]);items.push({x,k})}
    return {items,n:lane.length}}

  // the scene's script with lined-script brackets. o.cur = the open shot, o.inter = clickable lines (shot panel)
  // o.from / o.to: only those lines (a printed page); brackets running past the window stay open at that edge
  function linedHTML(sc,o){o=o||{};const L=lines(sc);if(!L.length)return '';const {items,n}=lanes(sc);
    const pk=o.inter&&pick&&pick.id===o.cur&&String(pick.sc)===String(sc)?pick:null;const f=o.from||0,t=o.to!=null?o.to:L.length-1;
    // o.colors: each shot its own color, shared by its bracket and the numbers of the lines it covers
    // (a line covered by several shots takes the color of the shot covering the fewest lines)
    const PAL=['#bd5103','#1f5fa8','#2e7d32','#7b1fa2','#c62828','#00796b','#6d4c41','#ad1457','#283593','#827717'];
    const colOf={};if(o.colors)items.forEach(({x},j)=>colOf[x.id]=PAL[j%PAL.length]);
    const numCol=i=>{if(!o.colors)return '';let best=null,bl=1e9;for(const {x} of items)for(const r of x.ln)if(i>=r.a&&i<=r.b&&r.b-r.a<bl){bl=r.b-r.a;best=x}return best?`;color:${colOf[best.id]}`:''};
    let h=`<div class="lnd${o.print?' pr':''}" style="grid-template-columns:${o.print?'44px':'24px'} minmax(0,1fr)${n?` repeat(${n},${o.print?'34px':'22px'})`:''}">`;
    const span=x=>x.ln.reduce((s,r)=>s+(r.b-r.a+1),0);
    L.forEach((ln,i)=>{if(i<f||i>t)return;const row=i-f+1;const segs=[];const len=ln.t.length;
      // exact coverage: the open shot's (panel) or every shot's in its color (printed); the picked text is shaded
      for(const {x} of items){if(o.inter&&x.id!==o.cur)continue;if(!o.inter&&!o.colors)continue;for(const r of x.ln){const c=cut(r,i,len);if(c)segs.push({f:c[0],t:c[1],c:o.inter?'':colOf[x.id],w:span(x),cls:o.inter?'on':''})}}
      if(pk){const c=cut(pk,i,len);if(c)segs.push({f:c[0],t:c[1],w:1e9,cls:'pk'})}
      h+=`<div class="lnn" style="grid-row:${row}${numCol(i)}">${i+1}</div><div class="lnt k-${ln.k}"${o.inter?` data-ln="${i}"`:''} style="grid-row:${row}">${segHTML(ln.t,segs)}</div>`});
    for(const {x,k} of items)for(const r of x.ln){if(r.b<f||r.a>t)continue;const cur=x.id===o.cur;const lab=o.label?o.label(x):x.sh;
      const a=Math.max(r.a,f)-f+1,b=Math.min(r.b,t)-f+2;const cls=`lnb${cur?' on':''}${r.a<f?' ot':''}${r.b>t?' ob':''}`;
      h+=o.inter?`<button type="button" class="${cls}" style="grid-row:${a}/${b};grid-column:${3+k}" onclick="seqSel='${x.id}';render()" aria-label="Shot ${esc(x.sc)}${esc(x.sh)}, lines ${r.a+1} to ${r.b+1}"><span>${esc(lab)}</span></button>`
        :`<div class="${cls}" style="grid-row:${a}/${b};grid-column:${3+k}${colOf[x.id]?`;--lc:${colOf[x.id]}`:''}"><span>${esc(lab)}</span></div>`}
    return h+`</div>`}
  window.linedHTML=linedHTML;

  const rangeTxt=r=>r.a===r.b?`Line ${r.a+1}`:`Lines ${r.a+1}–${r.b+1}`;
  // the linked words themselves: from where the link starts to where it stops
  const firstTxt=r=>String((r.t||[])[0]||'').slice(r.ac||0,r.a===r.b&&r.bc!=null?r.bc:undefined);
  const lastTxt=r=>{const l=String((r.t||[])[(r.t||[]).length-1]||'');return r.bc!=null?l.slice(0,r.bc):l};
  // the Script section of the shot panel
  function panelHTML(x){const L=lines(x.sc);if(!L.length)return '';const pk=pick&&pick.id===x.id&&String(pick.sc)===String(x.sc)?pick:null;
    const mine=(x.ln||[]);
    return `<div class="sec lnsec"><div class="lnhd"><h3>Script</h3>
      <button type="button" class="btn sm ${pk?'or':'idle'}" onclick="lnLink()">Link selected lines</button></div>
      ${pk?`<div class="lnpk">${(pk.ac||pk.bc<(L[pk.b]||{t:''}).t.length)?`“${esc(firstTxt(Object.assign({t:L.slice(pk.a,pk.b+1).map(l=>l.t)},pk)))}${pk.b>pk.a?' … '+esc(lastTxt(Object.assign({t:L.slice(pk.a,pk.b+1).map(l=>l.t)},pk))):''}” · `:''}${rangeTxt(pk)} selected<button type="button" onclick="lnClear()">Clear</button></div>`:''}
      <div class="lnbox" id="lnbox" tabindex="0" role="listbox" aria-label="Script lines · ↑ ↓ pick a line, ⇧ to add lines, Return links, Delete unlinks" onmousedown="lnDown(event)" onmouseup="lnUp(event)">${linedHTML(x.sc,{cur:x.id,inter:true})}</div>
      ${mine.length?`<div class="lnlist">${mine.map((r,i)=>`<div class="lnli"><b>${rangeTxt(r)}</b><span>${esc(firstTxt(r))}${r.t.length>1?' … '+esc(lastTxt(r)):''}</span><button type="button" onclick="lnUnlink('${x.id}',${i})">Unlink</button></div>`).join('')}</div>`:''}</div>`}
  window.lnPanelHTML=panelHTML;
  const can=()=>{const h=window.GroveBoard&&GroveBoard.handle();return !h||h.canEdit(['seq'])};
  const lostTxt=r=>{const t=(r.t||[]).filter(Boolean);return t.length>1?`${t[0]} … ${t[t.length-1]}`:t[0]||''};
  window.lnRelined=id=>{const L=id?[SEQ.shots[id]]:Object.values(SEQ.shots);for(const x of L)if(x)delete x.rl;render()};
  window.lnGo=id=>{const x=SEQ.shots[id];if(!x)return;seqSel=id;render();setTimeout(()=>{const b=document.getElementById('lnbox');if(b)b.scrollIntoView({block:'center'})},60)};
  // the mark on the shot (Shot List and Day Shooting Order), its old words in the panel, and one card at the top of both
  function relineUI(){if(typeof page==='undefined'||!GroveBoard.tool||GroveBoard.tool()!=='seq')return;const m=document.getElementById('main');if(!m)return;m.querySelectorAll('.lnrl').forEach(x=>x.remove());
    const on=typeof PROD!=='undefined'&&PROD&&(page==='Shot List'||page==='Day Shooting Order');const L=on?(typeof seqShots==='function'?seqShots():Object.values(SEQ.shots)).filter(x=>x.rl&&x.rl.length):[];
    for(const x of L)for(const r of m.querySelectorAll(`tr[data-shot="${CSS.escape(x.id)}"],tr[data-id="${CSS.escape(x.id)}"]`)){const c=r.querySelector('td[data-col="act"],td.act')||r.cells[r.cells.length>3?3:0];if(c)c.insertAdjacentHTML('beforeend','<span class="lnrl lnrt">Reline</span>')}
    if(L.length&&window.GroveChange){const T=x=>`<div class="spi-ln"><span><b>${esc(shotNm(x))}</b> ${x.rl.map(r=>'“'+esc(lostTxt(r))+'”').join(', ')}</span><button type="button" onclick="lnGo('${x.id}')">Reline</button>${can()?`<button type="button" onclick="lnRelined('${x.id}')">Dismiss</button>`:''}</div>`;
      const c=document.createElement('div');c.className='lnrl';c.innerHTML=GroveChange.card({src:'SCRIPT · LINES NO LONGER IN THE SCENE',title:'Shots To Reline',rows:[['SEQUENCER',L.map(T)]],btns:can()&&L.length>1?[{l:'Dismiss All',on:'lnRelined()'}]:[]});const h=m.querySelector('.ph1');h?h.after(c):m.prepend(c)}
    const x=seqSel&&SEQ.shots[seqSel],s=document.querySelector('#pp .lnsec .lnhd');document.querySelectorAll('#pp .lnrl').forEach(z=>z.remove());
    if(s&&x&&x.rl&&x.rl.length)s.insertAdjacentHTML('afterend',`<div class="lnrl lnrp"><span class="lnrt">Reline</span>${x.rl.map(r=>`<span>“${esc(lostTxt(r))}”</span>`).join('')}${can()?`<button type="button" onclick="lnRelined('${x.id}')">Dismiss</button>`:''}</div>`)}

  // picking lines: click, Shift-click, or drag across lines
  let downAt=null;
  const lineOf=n=>{while(n&&n!==document.body){if(n.dataset&&n.dataset.ln!=null)return +n.dataset.ln;n=n.parentNode}return null};
  window.lnDown=e=>{downAt=lineOf(e.target)};
  // character position of (node, offset) inside its script line
  const lineEl=n=>{while(n&&n!==document.body){if(n.dataset&&n.dataset.ln!=null)return n;n=n.parentNode}return null};
  const offIn=(el,node,off)=>{try{const r=document.createRange();r.setStart(el,0);r.setEnd(node,off);return r.toString().length}catch(_){return 0}};
  window.lnUp=e=>{const x=SEQ.shots[seqSel];if(!x)return;const sel=window.getSelection();const L=lines(x.sc);const len=i=>(L[i]||{t:''}).t.length;let P=null;
    if(sel&&!sel.isCollapsed){const ea=lineEl(sel.anchorNode),eb=lineEl(sel.focusNode);
      // a drag that starts or ends off the text (line numbers, brackets) takes whole lines at that end
      let p1=ea?{i:+ea.dataset.ln,c:offIn(ea,sel.anchorNode,sel.anchorOffset)}:downAt!=null?{i:downAt,c:null}:null;
      let p2=eb?{i:+eb.dataset.ln,c:offIn(eb,sel.focusNode,sel.focusOffset)}:(()=>{const i=lineOf(e.target);return i!=null?{i,c:null}:null})();
      if(!p1||!p2)return;if(p2.i<p1.i||(p2.i===p1.i&&p2.c!=null&&p1.c!=null&&p2.c<p1.c))[p1,p2]=[p2,p1];
      P={a:p1.i,ac:p1.c==null?0:p1.c,b:p2.i,bc:p2.c==null?len(p2.i):p2.c};
      // a drag ending at the very start of a line stops at the end of the line above
      if(P.bc===0&&P.b>P.a){P.b--;P.bc=len(P.b)}
      // skip spaces at either end of the selection
      const t0=(L[P.a]||{t:''}).t,t1=(L[P.b]||{t:''}).t;while(P.ac<t0.length&&t0[P.ac]===' ')P.ac++;while(P.bc>0&&t1[P.bc-1]===' ')P.bc--;
      if(P.a===P.b&&P.bc<=P.ac)return}
    else{const i=lineOf(e.target);if(i==null)return;
      if(e.shiftKey&&pick&&pick.id===x.id){P=i<pick.a?{a:i,ac:0,b:pick.b,bc:pick.bc}:i>pick.b?{a:pick.a,ac:pick.ac,b:i,bc:len(i)}:{a:pick.a,ac:pick.ac,b:pick.b,bc:pick.bc}}
      else if(pick&&pick.id===x.id&&pick.a===i&&pick.b===i&&!pick.ac&&pick.bc===len(i)){pick=null;render();return}
      else P={a:i,ac:0,b:i,bc:len(i)}}
    if(sel)try{sel.removeAllRanges()}catch(_){}
    pick=Object.assign({id:x.id,sc:x.sc},P);render()};
  window.lnClear=()=>{pick=null;render()};
  window.lnLink=()=>{const x=SEQ.shots[seqSel];if(!x)return;if(!pick||pick.id!==x.id){toast('Click a line in the script, or drag across lines, then link them');return}const L=lines(x.sc);
    delete x.rl;x.ln=merge((x.ln||[]).concat([{a:pick.a,ac:pick.ac,b:pick.b,bc:pick.bc}]),L);
    SEQ.lnh=SEQ.lnh||{};SEQ.lnh[x.sc]=x.lh=hash((SCRIPTS[x.sc]||{}).text);pick=null;render()};
  window.lnUnlink=(id,i)=>{const x=SEQ.shots[id];if(!x||!x.ln)return;x.ln.splice(i,1);render()};
  // keys in the Script box (K38): ↑ ↓ pick the line above or below, ⇧↑ ⇧↓ add lines, Return links them, Delete unlinks
  // the links on the picked lines (or the shot's last link when nothing is picked). Undo takes back a link or an unlink.
  let kAt=null;
  function lnKey(ev,typing){if(typing||ev.metaKey||ev.ctrlKey||ev.altKey)return false;const box=document.getElementById('lnbox');const a=document.activeElement;
    if(!box||!a||!(a===box||box.contains(a)))return false;const x=SEQ&&SEQ.shots[seqSel];if(!x)return false;const L=lines(x.sc);if(!L.length)return false;const len=i=>(L[i]||{t:''}).t.length;
    const pk=pick&&pick.id===x.id&&String(pick.sc)===String(x.sc)?pick:null;const k=ev.key;
    const refocus=()=>setTimeout(()=>{const b=document.getElementById('lnbox');if(b){b.focus({preventScroll:true});const r=b.querySelector(`[data-ln="${pick?(pick.end??pick.b):0}"]`);if(r&&r.scrollIntoView)r.scrollIntoView({block:'nearest'})}},0);
    if(k==='ArrowDown'||k==='ArrowUp'){const dir=k==='ArrowDown'?1:-1;
      // nothing picked: start next to where the keys last were in this shot (after a link, the line below it)
      if(!pk){const c=kAt&&kAt.id===x.id?kAt.i+dir:(dir>0?0:L.length-1);const i=Math.max(0,Math.min(L.length-1,c));kAt={id:x.id,i};pick={id:x.id,sc:x.sc,a:i,ac:0,b:i,bc:len(i),end:i};render();refocus();return true}
      const end=pk.end??(dir>0?pk.b:pk.a);const n=Math.max(0,Math.min(L.length-1,end+dir));
      if(ev.shiftKey){const anc=pk.anc??(end===pk.b?pk.a:pk.b);const a0=Math.min(anc,n),b0=Math.max(anc,n);pick={id:x.id,sc:x.sc,a:a0,ac:0,b:b0,bc:len(b0),end:n,anc}}
      else pick={id:x.id,sc:x.sc,a:n,ac:0,b:n,bc:len(n),end:n};
      kAt={id:x.id,i:n};render();refocus();return true}
    if(k==='Enter'&&!ev.shiftKey){if(!pk)return true;kAt={id:x.id,i:pk.b};window.lnLink();refocus();return true}
    if(k==='Delete'||k==='Backspace'){const ln=x.ln||[];if(!ln.length)return true;
      if(pk){const keep=ln.filter(r=>r.b<pk.a||r.a>pk.b);if(keep.length===ln.length)return true;x.ln=keep;pick=null;render()}
      else{ln.pop();render()}refocus();return true}
    // K72: I marks the shot's first line, O its last (like In and Out in Premiere); O after I links the lines between them
    if(!ev.shiftKey&&/^[io]$/i.test(k)){const cur=pk?(pk.end??pk.b):(kAt&&kAt.id===x.id?Math.max(0,Math.min(L.length-1,kAt.i)):0);
      if(k.toLowerCase()==='i'){inAt={id:x.id,i:cur};kAt={id:x.id,i:cur};pick={id:x.id,sc:x.sc,a:cur,ac:0,b:cur,bc:len(cur),end:cur};render();refocus();return true}
      const s0=inAt&&inAt.id===x.id?inAt.i:(pk?pk.a:cur);const a0=Math.min(s0,cur),b0=Math.max(s0,cur);inAt=null;kAt={id:x.id,i:b0};
      pick={id:x.id,sc:x.sc,a:a0,ac:0,b:b0,bc:len(b0),end:cur};render();window.lnLink();refocus();return true}
    return false}
  let inAt=null;
  if(window.GroveKeys)GroveKeys.add('seq',[['I · O in Script','Mark the shot’s first line, then its last (O links them)',null],['↑ ↓ in Script','Pick the line above or below (⇧ adds lines)',lnKey],['Return in Script','Link the picked lines to the shot',null],['Delete in Script','Unlink the picked lines',null]]);
  else document.addEventListener('DOMContentLoaded',()=>{if(window.GroveKeys)GroveKeys.add('seq',[['↑ ↓ in Script','Pick the line above or below (⇧ adds lines)',lnKey],['Return in Script','Link the picked lines to the shot',null],['Delete in Script','Unlink the picked lines',null]])});
  window.GroveLined={headText,headAt,lines,weights,covers,sync,hash,merge};

  const css=`
.lnrt{display:inline-block;margin-left:6px;font:900 10px Lato,sans-serif;border:1.5px solid #bd5103;color:#bd5103;background:#fff;padding:0 4px;white-space:nowrap}.lnrp{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;font-size:12px;margin-bottom:8px}.lnrp .lnrt{margin-left:0}.lnrp button{background:none;border:0;padding:0;font:900 12px Lato,sans-serif;color:#bd5103;cursor:pointer}@media print{.lnrl{display:none!important}}
.lnsec .lnhd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}.lnsec .lnhd h3{margin:0}
.lnsec .lnhd .btn.idle{background:#fff;color:#111;border:1.5px solid #111}
.lnpk{display:flex;align-items:center;gap:10px;font:900 12px Lato,sans-serif;color:#bd5103;margin:-2px 0 6px}
.lnpk button,.lnli button{background:none;border:0;padding:0;font:900 12px Lato,sans-serif;color:#bd5103;cursor:pointer}
.lnbox{position:relative;background:#fffdf8;border:1px solid #d6cdbb;padding:10px 8px 10px 4px;max-height:420px;overflow:auto;user-select:text}
.lnd{display:grid;column-gap:6px;row-gap:0;align-items:start;font:12px/1.45 "Courier New",monospace;color:#000}
.lnn{grid-column:1;text-align:right;font:700 10px Lato,sans-serif;line-height:calc(12px * 1.45);padding-top:1px;color:#111;user-select:none}
.lnt{grid-column:2;padding:1px 4px 5px;cursor:text;white-space:pre-wrap;word-break:break-word}
.lnsec .lnt{cursor:pointer}.lnsec .lnt:hover{background:#fbefe2}
.lnt.k-slug{font-weight:700;text-transform:uppercase}.lnt.k-chr{padding-left:34%;padding-bottom:0}.lnt.k-par{padding-left:26%;padding-bottom:0}.lnt.k-dlg{padding-left:16%;padding-right:10%}
.lnu{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px;text-decoration-color:#111}
.lnu.on{text-decoration-color:#bd5103}.lnu.pk{background:#fbd9bc}
.lnb{position:relative;margin:0;padding:0;border:0;background:none;cursor:pointer;justify-self:center;width:18px;min-height:18px;display:block;align-self:stretch}
.lnb::before{content:"";position:absolute;left:50%;top:15px;bottom:2px;border-left:2.5px solid #111;transform:translateX(-50%)}
.lnb::after{content:"";position:absolute;left:3px;right:3px;bottom:0;border-bottom:2.5px solid #111}
.lnb span{position:absolute;top:0;left:50%;transform:translateX(-50%);font:900 10.5px/14px Lato,sans-serif;color:#111;white-space:nowrap;background:#fffdf8;padding:0 1px}
.lnb.on::before,.lnb.on::after{border-color:#bd5103}.lnb.on span{color:#bd5103}
.lnb:hover::before,.lnb:hover::after{border-color:#bd5103}
.lnlist{margin-top:8px;display:flex;flex-direction:column;gap:4px}
.lnli{display:flex;gap:8px;align-items:baseline;font-size:12px}.lnli b{white-space:nowrap}.lnli span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lnd.pr{font-size:11pt;line-height:1.35}.lnd.pr .lnn{font-size:8pt;line-height:calc(11pt * 1.35)}.lnd.pr .lnb{width:32px}.lnd.pr .lnb span{font-size:8.5pt;background:#fff}
.lnd.pr{column-gap:10px}.lnd.pr .lnn{padding-right:6px}.lnd.pr .lnb::before,.lnd.pr .lnb::after{border-color:var(--lc,#111)}.lnd.pr .lnb span{color:var(--lc,#111)}.lnd.pr .lnb.ob::after{display:none}.lnd.pr .lnb.ob::before{bottom:0}.lnd.pr .lnb.ot span::after{content:" ↓"}
@media print{.lnbox{max-height:none;overflow:visible;border:0;background:none}}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  // keep the script box where it was across redraws; scroll to the open shot's lines when a shot is opened.
  // Links are matched again whenever a scene's script changes (a new revision from Script Desk or an import).
  const _r=render;render=function(){const box=document.getElementById('lnbox');const top=box?box.scrollTop:null;
    if(typeof PROD!=='undefined'&&PROD&&!SCN&&sync()){}
    if(pick&&(!SEQ.shots[pick.id]||pick.id!==seqSel))pick=null;
    _r();try{relineUI()}catch(x){console.error(x)}const nb=document.getElementById('lnbox');if(!nb)return;
    if(lastSel!==seqSel){lastSel=seqSel;const on=nb.querySelector('.lnb.on');if(on)nb.scrollTop=Math.max(0,on.offsetTop-30);else nb.scrollTop=0}
    else if(top!=null)nb.scrollTop=top};
})();
