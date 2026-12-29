/* The Grove · Sides and the lined script (rebuilt Dec 10 to match Script Desk's own sides and day lined script).
   One page engine, Script Desk's frame: letter pages, Courier 12 at Script Desk's positions (PX: heading / action 108 pt,
   character 266, dialogue 180, parenthetical 223, transition right at 540), header "TITLE · Day N" + page number,
   scene numbers in both margins on the heading, other scenes on a shared page grayed with an X, a cover with
   Sc · Scene · Pages · (Shots ·) Cast and each scene's synopsis.
   - Sides (GroveSides): no shot lines. Full page, or a half-size booklet (two script pages per landscape sheet, each scaled
     like Script Desk's). A Full set for the day plus a set per cast member with only their scenes. Settings live in the
     paperwork setup record (oscfg.sides): {fmt:'full'|'half', cover:bool, rev:'' (= Script Desk's), on:{all, c<castId>} (a Day Player's is off until ticked), n:{set:copies}}.
   - Lined script (GroveLinedPrint): the Sequencer's lining (grove-lined.js) printed: each shot its own color, its exact
     linked words underlined in that color, a lane through the text labeled "B · MCU" (shot letter + first shot type).
     For a day: cover + the day's pages, scaled with Script Desk's ruled Notes column (Sides page, The Day's Packet,
     Day Tracker). For the whole script: every page, full size (Sequencer → Printouts). No line numbers in print.
   The Grove gets scene text + page breaks, not Script Desk's per-line positions, so lines wrap at Script Desk's widths
   here; page breaks match. */
(function(){
'use strict';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=s=>`'${String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'")}'`;
// revision colors: the one list (REVC, index.html). Tan was only ever here: a day that picked it keeps it
const REVS=REVC,TAN=['Tan','#cfae86'];
// shot colors (same set as the Sequencer's printouts)
const PAL=['#bd5103','#1f5fa8','#2e7d32','#7b1fa2','#c62828','#00796b','#6d4c41','#ad1457','#283593','#827717'];
const K=()=>GroveOnset._k;
const title=()=>(typeof PROD!=='undefined'&&PROD&&PROD.title)||'';
const draft=()=>{try{return (PROD&&PROD.sd&&PROD.sd.draft)||''}catch(x){return ''}};

function opts(){const c=K().cfg().sides||{};return {fmt:c.fmt==='half'?'half':'full',cover:c.cover!==false,rev:c.rev||'',on:c.on||{},n:c.n||{}}}
function sdRev(){const d=String(draft()).toLowerCase();return (REVS.find(([n])=>d.includes(n.toLowerCase()))||[''])[0]}
function rev(){const o=opts();const n=o.rev||sdRev();const r=n==='Tan'?TAN:REVS.find(x=>x[0]===n);return r&&r[0]!=='White'?r:null}
/* a revision's color, name and date go on the pages it changed (SP5): a scene whose words the current draft changed carries that draft's name.
   Before any such mark is there (a first import, a script from before Dec 26) every page has them, as before */
const newIn=sc=>{const c=(SCRIPTS[sc]||{}).ch;return !!c&&c.dr===String(draft())};
function pgRev(list,R){if(!R)return null;const all=Object.keys(SCRIPTS).filter(k=>S[k]&&!S[k].cut&&newIn(k));if(!all.length)return R;const on=list.filter(c=>newIn(c.sc));if(!on.length)return null;
  return [R[0],R[1],new Date(Math.max(...on.map(c=>+SCRIPTS[c.sc].ch.at||0))).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})]}

// ---- the script as pages: every scene's text split at its page breaks, in script order; pg -> [chunks]
const cmp=(x,y)=>typeof scCmp==='function'?scCmp(x,y):String(x).localeCompare(String(y),undefined,{numeric:true});
// an intercut's parts (one per set) share the same lines on the page: they print once, under the scene's number, with every part's shots
const icP=sc=>{const s=S[sc];return !!s&&(s.part==='ic'||s.part==='ss')};
function same(sc){sc=String(sc);if(!icP(sc))return [sc];const t=(SCRIPTS[sc]||{}).text;return scSibs(sc).filter(k=>k===sc||icP(k)&&!S[k].cut&&(SCRIPTS[k]||{}).text===t)}
const canon=sc=>same(sc)[0];
const nameOn=sc=>same(sc).length>1&&!scSibs(sc).some(k=>!icP(k))?scBase(sc):String(sc);
// a part that starts in the middle of a scene has its heading written for it: only a part's own heading line ('head') is on the page
const madeHead=sc=>/^(part|beat|own|back)$/.test((S[sc]||{}).part||'');
const hits=(list,f)=>list.some(c=>same(c.sc).some(f));
function chunks(sc){const R=SCRIPTS[sc];if(!R||!R.text)return [];const txt=R.text;const L=GroveLined.lines(sc);
  // a heading typed by hand prints in place of the written one
  if(L[0]&&L[0].k==='slug'&&!(madeHead(sc)&&L.length>1))L[0]=Object.assign({},L[0],{t:GroveLined.headText(sc)||L[0].t});
  const br=(R.brk&&R.brk.length?R.brk:[[0,String((S[sc]||{}).pg||'').split('-')[0]]]).slice().sort((x,y)=>x[0]-y[0]);
  const nb=off=>txt.slice(0,off).split('\n').filter(l=>l.trim()).length;
  return br.map(([o,pg],i)=>{const a0=i===0?(madeHead(sc)&&L.length>1?1:0):nb(o),b0=i+1<br.length?nb(br[i+1][0])-1:L.length-1;return {sc:String(sc),pg:String(pg||''),a:a0,b:b0,L}}).filter(c=>c.b>=c.a)}
// keep: scenes to print though the new draft cut them (still on the day, SP92). Their pages stand apart from the draft's own
function pageMap(keep){const M=new Map();for(const sc of (keep||[]).filter(k=>S[k]&&S[k].cut).sort(cmp))for(const c of chunks(sc)){const k='sc'+sc+'.'+c.pg;if(!M.has(k))M.set(k,[]);M.get(k).push(c)}for(const sc of Object.keys(SCRIPTS).filter(k=>S[k]&&!S[k].cut&&canon(k)===k).sort(cmp))for(const c of chunks(sc)){const k=c.pg||('sc'+sc);if(!M.has(k))M.set(k,[]);M.get(k).push(c)}return M}

// ---- the day
function dayScenes(d){const out=[];for(const r of (dayBoard()[d]||[]))if(r.t==='STRIP'&&r.sc!=null&&S[r.sc]&&!out.includes(String(r.sc)))out.push(String(r.sc));return out}
function dayShots(d){let L=[];try{if(window.GroveLive&&GroveLive.has(d)){const P=GroveLive.planned(d);if(P)L=P.map(p=>p.sh)}}catch(x){}
  if(!L.length)try{if(SEQ.days&&SEQ.days[d])L=seqCalc(d).rows.filter(o=>o.sh&&!o.missing).map(o=>o.sh)}catch(x){}
  return L.filter(Boolean)}
// the shots lined on a day's script: the day's planned shots that have linked lines; with no shot order, every linked
// shot in the day's scenes
function dayLinedShots(d){const sc=dayScenes(d);let L=[];try{if(SEQ.days&&SEQ.days[d])L=seqCalc(d).rows.filter(o=>o.sh&&!o.missing).map(o=>o.sh)}catch(x){}
  for(const x of dayShots(d))if(x&&!L.some(y=>y.id===x.id))L.push(x);   // the Sequencer's plan + shots added on the Day Tracker
  const P=L.filter(x=>x&&x.ln&&x.ln.length&&sc.includes(String(x.sc)));
  // the day has a shot order: only its own shots are lined, even when none of them is linked yet (SP96)
  if(P.length||L.length)return P;try{return seqShots().filter(x=>x.ln&&x.ln.length&&sc.includes(String(x.sc)))}catch(x){return []}}
function allLinedShots(){try{return seqShots().filter(x=>x.ln&&x.ln.length&&S[x.sc]&&!S[x.sc].cut)}catch(x){return []}}
function sets(d){const sc=dayScenes(d);const out=[{id:'all',name:'Full Set',sub:'',scenes:sc}];const ks=[];
  for(const s of sc)for(const k of (S[s].cast||[]))if(CAST[k]&&!ks.includes(+k))ks.push(+k);
  // Day Players have a set each too, after the cast, off until ticked (SP94)
  const dp=k=>!!(window.GroveHire&&GroveHire.ofCast(k)==='Day Player');ks.sort((x,y)=>dp(x)-dp(y)||x-y).forEach(k=>out.push({id:'c'+k,name:CAST[k].ch,sub:(typeof actorOf==='function'?actorOf(k):CAST[k].actor)||'',off:dp(k),scenes:sc.filter(s=>(S[s].cast||[]).map(Number).includes(k))}));
  return out}
const setOn=(o,s)=>o.on[s.id]!=null?!!o.on[s.id]:!s.off;
const copies=(o,id)=>Math.max(1,Math.min(50,+o.n[id]||1));
const tag=sh=>{const t=(Array.isArray(sh.type)?sh.type:[sh.type]).filter(Boolean)[0];return sh.sh+(t?' · '+t:'')};

// ---- page engine (points, Script Desk's numbers)
const PX={h:108,a:108,c:266,d:180,p:223,tr:540};
const WRAP={h:60,a:60,c:38,d:35,p:26,tr:60};
const KT={slug:'h',act:'a',chr:'c',dlg:'d',par:'p'};
const BOT=732;                       // last baseline on a page (The Grove's footer sits below)
const kindOf=l=>l.k==='act'&&/^[A-Z][A-Z .'’\-]*(TO:|OUT\.|IN:|OUT:)$/.test(l.t)?'tr':(KT[l.k]||'a');
// wrap at Script Desk's widths; each token keeps its offset in the line so linked characters can be found
function wrapTok(text,w){const lines=[];let cur=null;const re=/\S+/g;let m;
  while((m=re.exec(text))){let wd=m[0],o=m.index;
    while(wd.length>w){if(cur){lines.push(cur);cur=null}lines.push({len:w,toks:[{o,l:w,col:0}]});wd=wd.slice(w);o+=w}
    if(cur&&cur.len+1+wd.length<=w){cur.toks.push({o,l:wd.length,col:cur.len+1});cur.len+=1+wd.length}
    else{if(cur)lines.push(cur);cur={len:wd.length,toks:[{o,l:wd.length,col:0}]}}}
  if(cur)lines.push(cur);return lines.length?lines:[{len:0,toks:[]}]}
// a page's elements with their rows (a blank row before headings, action, characters and transitions)
function layout(list){const els=[];let row=0;
  for(const c of list)for(let i=c.a;i<=c.b;i++){const l=c.L[i];if(!l)continue;const t=kindOf(l);
    if(els.length&&(t==='h'||t==='a'||t==='c'||t==='tr'))row++;
    const lines=wrapTok(l.t,WRAP[t]||60);els.push({sc:c.sc,i,t,l,lines,row,first:i===(madeHead(c.sc)&&c.L.length>1?1:0)});row+=lines.length}
  return els}
/* SY26: a page with more on it than fits (no page breaks came with the script, or its lines wrap longer here) runs on to another page
   at full size, never squeezed. A heading or a character's name is never left alone at the bottom */
const MAXR=Math.floor((BOT-72)/12);
function split(els){const last=els[els.length-1];if(!last||last.row+last.lines.length<=MAXR)return [els];const out=[];let cur=[],base=0;
  const units=[];for(const el of els){const p=units[units.length-1];if(p&&(el.t==='d'||el.t==='p'||p[p.length-1].t==='h'))p.push(el);else units.push([el])}
  const flush=()=>{if(cur.length)out.push(cur);cur=[]};
  for(const u of units){const end=u[u.length-1].row+u[u.length-1].lines.length;if(cur.length&&end-base>MAXR){flush()}if(!cur.length)base=u[0].row;
    for(const el of u){let ln=el.lines,r=el.row,first=el.first;
      while(r+ln.length-base>MAXR){const n=MAXR-(r-base);if(n>0)cur.push(Object.assign({},el,{lines:ln.slice(0,n),row:r-base,first}));flush();if(n>0){ln=ln.slice(n);r+=n;first=false}base=r}
      cur.push(Object.assign({},el,{lines:ln,row:r-base,first}))}}
  flush();return out}
// which shot underlines each character of a scene line (the shot covering the fewest lines wins)
function covOf(shots,sc,i,len){const all=new Set(same(sc));const cov=new Array(len).fill(-1);let best=new Array(len).fill(1e9);
  shots.forEach((x,j)=>{if(!all.has(String(x.sc)))return;const span=x.ln.reduce((s,r)=>s+(r.b-r.a+1),0);
    for(const r of x.ln){if(i<r.a||i>r.b)continue;const f=i===r.a?(r.ac||0):0,t=i===r.b&&r.bc!=null?Math.min(r.bc,len):len;for(let k=f;k<t;k++)if(span<best[k]){best[k]=span;cov[k]=j}}});
  return cov}
function lineHTML(text,ln,cov,col,pat){if(!cov){return e(ln.toks.map((tk,k)=>(k?' ':'')+text.substr(tk.o,tk.l)).join(''))}
  const ch=[];ln.toks.forEach((tk,k)=>{if(k){const p=cov[tk.o-1];ch.push([' ',p>=0&&p===cov[tk.o]&&p===cov[ln.toks[k-1].o+ln.toks[k-1].l-1]?p:-1])}for(let q=0;q<tk.l;q++)ch.push([text[tk.o+q],cov[tk.o+q]])});
  let h='',run='',rc=-2;const flush=()=>{if(!run)return;h+=rc>=0?`<u class="lp${pat?pat(rc):0}" style="text-decoration-color:${col(rc)}">${e(run)}</u>`:e(run);run=''};
  for(const [c,v] of ch){if(v!==rc){flush();rc=v}run+=c}flush();return h}

// one script page, 612 × 792 pt. o: {inSet(sc), shots (lined), label, pg, rev, notes (day lined: scaled + Notes column)}
// (scriptPages: every sheet it takes; scriptPage: them all as one piece of HTML)
function scriptPages(pg,list,o){const P=split(layout(list));return P.map((els,i)=>pageOf(pg,els,o,i,P.length))}
const scriptPage=(pg,list,o)=>scriptPages(pg,list,o).join('');
function pageOf(pg,els,o,part,parts){const lh=12;const Y=r=>72+r*lh;const R=o.rev;
  const IN=sc=>same(sc).some(o.inSet);const shots=o.shots||[];const laneOf={},nL={},colOf={},patOf={};const pat=j=>patOf[shots[j].id]||0;
  // lanes: within each scene, shots left to right in shot order; each shot its own color (o.hi: that shot strong, the rest faded)
  const byScene={};shots.forEach(x=>{const q=canon(x.sc);(byScene[q]=byScene[q]||[]).push(x)});
  Object.values(byScene).forEach(L=>{L.sort((p,q)=>shCmp(p.sh,q.sh));L.forEach((x,j)=>{laneOf[x.id]=j;patOf[x.id]=j%4;colOf[x.id]=PAL[j%PAL.length]+(o.hi&&o.hi!==x.id?'59':'')});nL[canon(L[0].sc)]=L.length});
  const col=j=>colOf[shots[j].id];
  let t='';const runs=[];let run=null;
  for(const el of els){const sel=IN(el.sc);const cov=sel&&shots.length?covOf(shots,el.sc,el.i,el.l.t.length):null;
    if(!sel){if(!run){run={r0:el.row,r1:el.row+el.lines.length};runs.push(run)}else run.r1=el.row+el.lines.length}else run=null;
    const cls=`sl${sel?'':' xo'}${el.t==='h'&&sel?' b':''}`;
    el.lines.forEach((ln,j)=>{const pos=el.t==='tr'?`right:${612-PX.tr}pt`:`left:${PX[el.t]||108}pt`;t+=`<div class="${cls}" style="${pos};top:${Y(el.row+j)}pt">${lineHTML(el.l.t,ln,cov,col,pat)}</div>`});
    if(el.first){const nm=e(nameOn(el.sc));const sz=el.t==='h'?'':' sm';t+=`<div class="sl sn${sz}${sel?'':' xo'}" style="right:${612-96}pt;top:${Y(el.row)}pt">${nm}</div>`;if(el.t==='h')t+=`<div class="sl sn${sel?'':' xo'}" style="left:552pt;top:${Y(el.row)}pt">${nm}</div>`}}
  let svg='';
  runs.forEach(r=>{if(r.r1-r.r0<1)return;const y0=72+r.r0*lh-2,y1=72+r.r1*lh+1;svg+=`<path d="M104 ${y0}L544 ${y1}M104 ${y1}L544 ${y0}" stroke="#5f5f5f" stroke-width="1.6" fill="none"/>`});
  // lanes through the text: a bar where the shot starts and ends, an arrow where it carries on to the next page,
  // the shot's label on top of its line ("B · MCU"), nudged up when another label is in the way
  const tags=[];const TOP=70;
  for(const x of shots){const q=canon(x.sc);const mine=els.filter(el=>el.sc===q&&IN(el.sc));if(!mine.length)continue;const c=colOf[x.id];
    const n=Math.max(1,nL[q]||1),sp=Math.min(20,300/n),lx=124+laneOf[x.id]*sp;
    x.ln.forEach(r=>{const rows=mine.filter(el=>el.i>=r.a&&el.i<=r.b);if(!rows.length)return;const fr=rows[0],lr=rows[rows.length-1];
      const starts=fr.i===r.a,ends=lr.i===r.b;let r0=fr.row,r1=lr.row+lr.lines.length;
      if(starts&&r.ac){const j=fr.lines.findIndex(ln=>ln.toks.length&&ln.toks[ln.toks.length-1].o+ln.toks[ln.toks.length-1].l>r.ac);if(j>0)r0=fr.row+j}
      if(ends&&r.bc!=null){let j=-1;lr.lines.forEach((ln,q)=>{if(ln.toks.length&&ln.toks[0].o<r.bc)j=q});if(j>=0)r1=lr.row+j+1}
      if(r1<=r0)r1=r0+1;const y0=starts?72+r0*lh-2:TOP+4,y1=ends?72+r1*lh+2:BOT-2;
      svg+=`<g class="lp${patOf[x.id]||0}" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"><path class="ln" d="M${lx} ${y0}V${y1}"/><path class="in" d="M${lx} ${y0+1}V${y1-1}"/>${starts?`<path d="M${lx-6} ${y0}H${lx+6}"/>`:''}${ends?`<path d="M${lx-6} ${y1}H${lx+6}"/>`:`<path d="M${lx-4} ${y1-6}L${lx} ${y1}L${lx+4} ${y1-6}"/>`}</g>`;
      const lab=tag(x)+(starts?'':' cont.');const tw=lab.length*4.7+8;let ty=y0-11.5;
      for(let g=0;g<6;g++){const hit=tags.find(q=>Math.abs(q.x-lx)<(q.w+tw)/2+1&&Math.abs(q.y-ty)<11);if(!hit)break;ty=hit.y-12}tags.push({x:lx,y:ty,w:tw});
      svg+=`<g class="tg"><rect x="${lx-tw/2}" y="${ty}" width="${tw}" height="10.5" rx="2" fill="${c}"/><text x="${lx}" y="${ty+7.7}" text-anchor="middle" fill="#fff">${e(lab)}</text></g>`})}
  const body=`${t}<svg class="smk" viewBox="0 0 612 792" aria-hidden="true">${svg}</svg>`;
  const pgT=`${R?e(R[0])+' Rev.'+(R[2]?' '+e(R[2]):'')+'&nbsp;&nbsp;&nbsp;&nbsp; ':''}${/^sc/.test(pg)?'':e(pg)+(part?' cont.':'.')}`;
  const band=R?`<div class="srv" style="background:${R[1]};${o.notes?'left:40pt;right:40pt;top:47pt':'left:72pt;right:60pt;top:46pt'}"></div>`:'';
  // day lined script: Script Desk's margin layout (page scaled .78, ruled Notes column), header kept inside The Grove's margin
  if(o.notes){let rules='';for(let ry=80;ry<=728;ry+=14)rules+=`<path d="M482 ${ry}H592"/>`;
    return `<div class="spg">${band}<div class="sh" style="left:40pt;top:${40-9}pt">${e(o.label)}</div><div class="sh" style="right:${612-572}pt;top:${40-9}pt">${pgT}</div>
      <svg class="smk" viewBox="0 0 612 792" aria-hidden="true"><path d="M40 46H572" stroke="#000" stroke-width=".6"/><path d="M476 52V732" stroke="#000" stroke-width=".6"/><g stroke="#8a8a8a" stroke-width=".35">${rules}</g></svg>
      <div class="snt" style="left:482pt;top:56pt">Notes</div><div class="sgrp">${body}</div></div>`}
  return `<div class="spg">${band}<div class="sh" style="left:108pt;top:31pt">${e(o.label)}</div><div class="sh" style="right:${612-540}pt;top:31pt">${pgT}</div>${body}</div>`}

// the cover: title, "Sides · Day N" / "Lined Script · Day N", scenes · pages · script pages, then the scene table
function coverPage(kind,d,scs,pages,o){const shots=o.shots;const part={};{let m=null;try{m=window.GroveCall&&GroveCall.model(d)}catch(x){}for(const r of (m&&m.scenes)||[])if(r.pt){const q=part[r.sc]||(part[r.sc]={lab:[],e8:0});q.lab.push(r.lab);q.e8+=r.e8||0}}
  // a split scene is listed as the call sheet lists it, with the pages of the parts shot that day (SP93)
  const pgOf=s=>part[s]?Math.min(part[s].e8,(S[s]||{}).e8||part[s].e8):(S[s]||{}).e8||0;const e8=scs.reduce((t,s)=>t+pgOf(s),0);
  const slugOf=sc=>{const L=GroveLined.lines(sc);if(L[0]&&L[0].k==='slug'&&canon(sc)===String(sc))return GroveLined.headText(sc)||L[0].t;const s=S[sc]||{};return [s.ie?s.ie+'.':'',s.set||'',s.dn?'- '+s.dn:''].filter(Boolean).join(' ')};
  const rows=scs.map(sc=>{const s=S[sc]||{};const cast=(s.cast||[]).map(k=>CAST[k]&&CAST[k].ch).filter(Boolean).join(', ')||'-';
    return `<tr><td class="n">${e(part[sc]?part[sc].lab.join(', '):sc)}</td><td><div class="cs">${e(slugOf(sc))}</div>${s.syn?`<div class="sy">${e(s.syn)}</div>`:''}</td><td>${pg8(pgOf(sc))}</td>${shots?`<td>${shots.filter(x=>String(x.sc)===sc).length||'-'}</td>`:''}<td>${e(cast)}</td></tr>`}).join('');
  const sub=`${kind} · Day ${d}${(DAYS[d]||{}).date?' · '+e(DAYS[d].date):''}${o.set?' · '+e(o.set):''}`;
  return `<div class="spg scov"><div class="ct">${e(title()||'Untitled')}</div><div class="cst">${sub}</div>
    <div class="cm">${scs.length} scene${scs.length===1?'':'s'} · ${pg8(e8)} page${e8>8?'s':''} · script page${pages.length===1?'':'s'} ${pages.map(p=>/^sc/.test(p)?'':e(p)).filter(Boolean).join(', ')}</div>
    <table class="ctb"><colgroup><col style="width:34pt"><col${shots?' style="width:256pt"':' style="width:266pt"'}><col style="width:${shots?40:48}pt">${shots?'<col style="width:38pt">':''}<col></colgroup>
    <thead><tr><th>Sc</th><th>Scene</th><th>Pages</th>${shots?'<th>Shots</th>':''}<th>Cast</th></tr></thead><tbody>${rows}</tbody></table></div>`}
const pg8=e8=>typeof pages==='function'?pages(e8):String(Math.round(e8/8*100)/100);

// page boxes for GrovePrint: full size (portrait, the page's own margins) or half (two per landscape sheet)
const fullBox=p=>`<div class="rawpg sfull">${p}</div>`;
const HS=Math.min(576/738,384/500);// a half page is 396 × 612 pt
const halfBox=(p,q)=>`<div class="rawpg shalf">${[p,q].map(x=>`<div class="scell">${x?`<div class="sin${/class="spg scov"/.test(x)?' cv':''}">${x}</div>`:''}</div>`).join('')}</div>`;
// GS50: half size prints as a booklet, the way Script Desk's does: padded to whole sheets, page r on side i, so it reads in order once folded
function sheets(list,half){if(!half)return list.map(fullBox).join('');const N=Math.max(1,Math.ceil(list.length/4))*4,sides=N/2;const at=Array.from({length:sides},()=>['','']);
  list.forEach((p,r)=>{const i=r<sides?r:N-1-r;at[i][(r<sides)===(i%2===0)?1:0]=p});return at.map(x=>halfBox(x[0],x[1])).join('')}

// ---- Sides: the printable sections for a day (every chosen set, its copies, in order); only = one set for the preview
function setPages(d,set,o,M){M=M||pageMap(set.scenes);const R=rev();const label=`${title()} · Day ${d}${set.id==='all'?'':' · '+set.name}`;const P=[];const pgs=[];
  for(const [pg,list] of M)if(hits(list,k=>set.scenes.includes(k))){pgs.push(pg);P.push(...scriptPages(pg,list,{inSet:sc=>set.scenes.includes(sc),label,rev:pgRev(list,R)}))}
  if(o.cover&&P.length)P.unshift(coverPage('Sides',d,set.scenes,pgs,{set:set.id==='all'?'':set.name+(set.sub?' ('+set.sub+')':'')}));
  return P}
function build(d,only){const o=opts();const M=pageMap(dayScenes(d));const half=o.fmt==='half';let h='';
  for(const set of sets(d)){if(only?only!==set.id:!setOn(o,set))continue;if(!set.scenes.length)continue;
    const P=setPages(d,set,o,M);if(!P.length)continue;const n=only?1:copies(o,set.id);
    for(let i=0;i<n;i++)h+=`<section class="prpage ${half?'landscape':'portrait'}" data-raw="1" data-grp="sd${set.id}${i}">${css}${sheets(P,half)}</section>`}
  return h}
const missingTxt=d=>dayScenes(d).filter(sc=>!chunks(sc).length);

// ---- the lined script: a day (cover + the day's pages with the Notes column) or the whole script (every page, full size)
function linedDay(d,o){o=o||{};const sc=dayScenes(d);if(!sc.length)return '';const M=pageMap(sc);const shots=dayLinedShots(d);
  const label=`${title()}${draft()?' · '+draft():''} · Day ${d}`;const P=[],pgs=[];
  for(const [pg,list] of M)if(hits(list,k=>sc.includes(k))){pgs.push(pg);P.push(...scriptPages(pg,list,{inSet:s=>sc.includes(s),shots,label,rev:pgRev(list,rev()),notes:true,lined:true}))}
  if(!P.length)return '';if(o.cover!==false)P.unshift(coverPage('Lined Script',d,sc,pgs,{shots}));
  return `<section class="prpage portrait" data-raw="1" data-grp="ln${d}">${css}${sheets(P,false)}</section>`}
function linedAll(){const M=pageMap();const shots=allLinedShots();const v=typeof SEQ!=='undefined'&&SEQ&&SEQ.pr&&SEQ.pr.ver;const label=`${title()}${draft()?' · '+draft():''}${v?' · '+v:''}`;const P=[];
  for(const [pg,list] of M)P.push(...scriptPages(pg,list,{inSet:()=>true,shots,label,lined:true,rev:pgRev(list,rev())}));
  return P.length?css+sheets(P,false):''}
// the printed file says which revision it is
const fileOf=n=>{const R=rev();return n+(R?' '+R[0]+' Rev':'')};

// ---- the page in On-Set Paperwork
let pv=0,pick='all';
function page(){const k=K();const d=k.day();const o=opts();const sc=dayScenes(d);const ed=k.canEdit();const dis=ed?'':'disabled';
  const T=k.top('Sides','',`<button class="os-b" ${sc.length?'':'disabled'} onclick="GroveLinedPrint.print()">Lined Script</button><button class="os-b o" ${sc.length?'':'disabled'} onclick="GroveSides.print()">Print sides</button>`);
  if(!sc.length)return T+k.empty('No scenes on this day yet.');
  const miss=missingTxt(d);const all=sets(d);const sdN=sdRev();
  const seg=(v,l)=>`<button class="${o.fmt===v?'on':''}" ${dis} onclick="GroveSides.set('fmt','${v}')">${l}</button>`;
  const rows=all.map(s=>`<label class="sd-set${s.scenes.length?'':' off'}"><input type="checkbox" ${dis} ${setOn(o,s)&&s.scenes.length?'checked':''} ${s.scenes.length?'':'disabled'} onchange="GroveSides.on(${a(s.id)},this.checked)">
      <b>${e(s.name)}</b>${s.sub?`<span>${e(s.sub)}</span>`:''}<i>${s.scenes.length?'Sc '+s.scenes.map(e).join(', '):'No scenes'}</i>
      <span class="sd-n">×<input type="number" min="1" max="50" ${dis} value="${copies(o,s.id)}" onchange="GroveSides.n(${a(s.id)},this.value)" aria-label="Copies of ${e(s.name)}"></span></label>`).join('');
  if(pick!=='lined'&&!all.some(s=>s.id===pick&&s.scenes.length))pick='all';
  setTimeout(fill,0);
  return `${T}<div class="sd-grid"><div class="os-card sd-opts"><h3>Sets</h3>${rows}
      <h3>Pages</h3><div class="sd-seg">${seg('full','Full page')}${seg('half','Half-size booklet')}</div>
      <label class="sd-ck"><input type="checkbox" ${dis} ${o.cover?'checked':''} onchange="GroveSides.set('cover',this.checked)"> Cover</label>
      <label class="sd-rv">Revision color<select ${dis} onchange="GroveSides.set('rev',this.value)"><option value="">${sdN?`Script Desk · ${e(sdN)}`:'None'}</option>${(o.rev==='Tan'?REVS.concat([TAN]):REVS).map(([n])=>`<option value="${n}" ${o.rev===n?'selected':''}>${n}</option>`).join('')}</select></label>
      ${miss.length?`<div class="sd-miss">No script text for Sc ${miss.map(e).join(', ')}.</div>`:''}</div>
    <div class="sd-pv"><div class="sd-pvh"><b id="sdCount"></b><select id="sdPick" onchange="GroveSides.fill()" aria-label="Preview">${all.filter(s=>s.scenes.length).map(s=>`<option value="${e(s.id)}" ${pick===s.id?'selected':''}>Sides · ${e(s.name)}</option>`).join('')}<option value="lined" ${pick==='lined'?'selected':''}>Lined Script</option></select></div><div class="prpages" id="sdPrev" style="--z:.7"></div></div></div>`}
async function fill(){const el=document.getElementById('sdPrev');if(!el)return;const my=++pv;const s=document.getElementById('sdPick');if(s&&s.value)pick=s.value;
  const d=K().day();const h=pick==='lined'?linedDay(d):build(d,pick);if(!h){el.innerHTML='';return}
  const pages=await GrovePrint.build(h,{bw:!!(typeof wmCfgB==='function'&&wmCfgB().bw),prep:''});if(my!==pv||!document.body.contains(el))return;
  el.innerHTML='';const SZ={landscape:[11,8.5],portrait:[8.5,11]};
  pages.forEach(p=>{const w=document.createElement('div');w.className='pgw';const [x,y]=SZ[p.classList.contains('portrait')?'portrait':'landscape'];w.style.width=`calc(${x}in * var(--z))`;w.style.height=`calc(${y}in * var(--z))`;w.appendChild(p);el.appendChild(w)});
  const c=document.getElementById('sdCount');if(c)c.textContent=`${pages.length} sheet${pages.length===1?'':'s'}${pick==='lined'?'':' per copy'}`}

// print styles (inside each section so they travel with the pages)
const css=`<style>
.sfull{position:relative;width:8.5in;height:11in;overflow:hidden}
.shalf{display:flex;justify-content:space-around;align-items:center;width:11in;height:8.5in;overflow:hidden}
.shalf .scell{position:relative;width:${(500*HS).toFixed(2)}pt;height:${(738*HS).toFixed(2)}pt;overflow:hidden}
.shalf .sin{position:absolute;left:0;top:0;transform:scale(${HS.toFixed(4)}) translate(-66pt,-24pt);transform-origin:0 0}
.shalf .sin.cv{transform:scale(${HS.toFixed(4)}) translate(-56pt,-24pt)}
.spg{position:relative;width:612pt;height:792pt;background:#fff;color:#000;overflow:hidden}
.spg .sgrp{position:absolute;left:0;top:0;width:612pt;height:792pt;transform-origin:20pt 58pt;transform:scale(.78)}
.spg .sl,.spg .sh{position:absolute;font:400 12pt/12pt "Courier New",Courier,"Liberation Mono",monospace;white-space:pre;color:#000}
.spg .sh{font-size:9pt;line-height:9pt}
.spg .sl.b{font-weight:700}.spg .sl.xo{color:#6b6b6b}.spg .sl.sn.sm{font-size:9pt}
.spg .sl u{text-decoration:underline;text-decoration-thickness:1.3pt;text-underline-offset:2.2pt;text-decoration-skip-ink:none}
.spg .smk{position:absolute;left:0;top:0;width:612pt;height:792pt;overflow:visible;pointer-events:none}
.spg .tg text{font:900 7.6px Lato,sans-serif;letter-spacing:.2px}
.spg .snt{position:absolute;font:900 7.5pt Lato,sans-serif}
.spg .srv{position:absolute;height:6pt}
.spg .in{display:none}
.pgx.bw .spg svg .lp1 .ln{stroke-dasharray:8 5}.pgx.bw .spg svg .lp2 .ln{stroke-dasharray:.1 4;stroke-width:2.4}.pgx.bw .spg svg .lp3 .ln{stroke-width:4.4}.pgx.bw .spg svg .lp3 .in{display:inline;stroke:#fff!important;stroke-width:1.7}
.pgx.bw .spg u.lp1{text-decoration-style:dashed}.pgx.bw .spg u.lp2{text-decoration-style:dotted}.pgx.bw .spg u.lp3{text-decoration-style:double;text-decoration-thickness:.8pt}
.scov{font-family:Lato,sans-serif}
.scov .ct{position:absolute;left:72pt;top:74pt;font:700 24pt/1 "EB Garamond",Garamond,serif}
.scov .cst{position:absolute;left:72pt;top:106pt;font:400 15pt/1 "EB Garamond",Garamond,serif}
.scov .cm{position:absolute;left:72pt;top:132pt;font:400 9pt/1 Lato,sans-serif}
.scov .ctb{position:absolute;left:72pt;top:162pt;width:468pt;border-collapse:collapse;table-layout:fixed;font:400 9.5pt/12pt Lato,sans-serif;color:#000}
.scov .ctb th{text-align:left;font:900 8.5pt Lato,sans-serif;padding:0 6pt 4pt 0;border-bottom:.8pt solid #000;background:none;color:#000}
.scov .ctb td{vertical-align:top;padding:8pt 6pt 8pt 0;border-bottom:.4pt solid #9a9a9a}
.scov .ctb td.n{font-weight:900}.scov .ctb .cs{font:400 9.5pt/12pt "Courier New",Courier,monospace;text-transform:uppercase}.scov .ctb .sy{font-size:8.5pt;line-height:11pt;margin-top:2pt}
</style>`;
const ui=`
.sd-grid{display:grid;grid-template-columns:minmax(280px,360px) minmax(0,1fr);gap:16px;align-items:start}
@media(max-width:900px){.sd-grid{grid-template-columns:1fr}}
.sd-opts h3{margin:4px 0 8px}.sd-opts h3:not(:first-child){margin-top:16px}
.sd-set{display:grid;grid-template-columns:auto 1fr auto;column-gap:8px;align-items:center;padding:7px 0;border-bottom:1px solid #e6dccb;font:700 13px Lato,sans-serif;color:#111;cursor:pointer}
.sd-set input[type=checkbox]{accent-color:#bd5103;width:15px;height:15px;margin:0;grid-row:1/3}.sd-set b{grid-column:2}.sd-set>span:not(.sd-n){grid-column:2;font-weight:400;font-size:12px}
.sd-set i{grid-column:2;font-style:normal;font-weight:400;font-size:12px}.sd-set .sd-n{grid-column:3;grid-row:1/3;font-weight:700}
.sd-set .sd-n input{width:46px;margin-left:4px;font:700 12.5px Lato,sans-serif;border:1.5px solid #111;padding:3px 4px}
.sd-set.off{cursor:default}
.sd-seg{display:flex;flex-wrap:wrap}.sd-seg button{border:1.5px solid #111;background:#fff;color:#111;font:700 12.5px Lato,sans-serif;padding:6px 10px;cursor:pointer;margin-right:-1.5px}.sd-seg button.on{background:#111;color:#fff}
.sd-ck,.sd-rv{display:flex;align-items:center;gap:8px;font:700 12.5px Lato,sans-serif;color:#111;margin-top:12px}.sd-ck input{accent-color:#bd5103;width:15px;height:15px;margin:0}
.sd-rv select{font:700 12.5px Lato,sans-serif;border:1.5px solid #111;padding:4px 6px;background:#fff;color:#111}
.sd-miss{margin-top:12px;font:700 12.5px Lato,sans-serif;color:#b3261e}
.sd-pvh{display:flex;align-items:center;gap:10px;margin-bottom:10px;font:700 13px Lato,sans-serif}.sd-pvh select{font:700 12.5px Lato,sans-serif;border:1.5px solid #111;padding:4px 6px;background:#fff;color:#111;margin-left:auto}
.sd-pv{min-width:0;overflow:auto}`;
{const st=document.createElement('style');st.textContent=ui;document.head.appendChild(st)}

const mut=f=>K().mutCfg(c=>{c.sides=Object.assign({},c.sides||{});f(c.sides)});
/* CR40: the whole script as a PDF of real text, for NYU's Production Book: a dated cover, then Script Desk's pages at its positions, scene numbers in
   both margins. Null when no script is held */
async function scriptPdf(){const TT=title().replace(/^Sample · /,'');const M=pageMap();const all=Object.keys(S).filter(k=>S[k]).sort(cmp),live=all.filter(k=>!S[k].cut);
  // an omitted scene keeps its number, after the scene before it
  for(const k of all.filter(k=>S[k].cut&&!live.some(x=>scBase(x)===scBase(k)))){const pv=all.slice(0,all.indexOf(k)).reverse().map(canon).find(x=>[...M.values()].some(l=>l.some(c=>c.sc===x)));const ls=[...M.values()].filter(l=>l.some(c=>c.sc===pv)).pop();if(!ls)continue;ls.splice(ls.map(c=>c.sc).lastIndexOf(pv)+1,0,{sc:k,pg:'',a:0,b:0,L:[{k:'slug',t:'OMITTED'}]})}
  const L=await GroveForms.lib();const keys=[...M.keys()];if(!keys.length)return null;const doc=await L.PDFDocument.create();
  const fr=await doc.embedFont(L.StandardFonts.Courier),fb=await doc.embedFont(L.StandardFonts.CourierBold);const blk=L.rgb(0,0,0);
  const okCh=new Map();const clean=s=>[...String(s).replace(/[\u00a0\u2000-\u200a]/g,' ').replace(/[\u200b-\u200d\ufeff\u0000-\u001f]/g,'').replace(/[\u2010\u2011]/g,'-').normalize('NFC')].map(c=>{if(!okCh.has(c)){let v=c;try{fr.encodeText(c)}catch(x){v=c.normalize('NFD').replace(/[\u0300-\u036f]/g,'');try{fr.encodeText(v)}catch(z){v='?'}}okCh.set(c,v)}return okCh.get(c)}).join('');
  const put=(pg,t,x,y,o)=>{o=o||{};t=clean(t);const f=o.b?fb:fr,sz=o.sz||12,w=f.widthOfTextAtSize(t,sz);pg.drawText(t,{x:o.r?x-w:o.c?x-w/2:x,y:792-y,size:sz,font:f,color:blk})};
  // the cover: title, writer, draft and the date it was last revised
  const cv=doc.addPage([612,792]);const T=wrapTok(TT.toUpperCase(),44);let y=300;for(const ln of T){put(cv,ln.toks.map(k=>TT.toUpperCase().substr(k.o,k.l)).join(' '),306,y,{c:1,b:1,sz:14});y+=20}
  let wr=[];try{wr=[...new Set(GrovePeople.crewRoles().filter(x=>/\bwriter\b|screenplay/i.test(x.r.title||'')).map(x=>GrovePeople.creditName(x.p)).filter(Boolean))]}catch(x){}
  if(wr.length){y+=24;put(cv,'Written by',306,y,{c:1});y+=24;put(cv,wr.join(' & '),306,y,{c:1})}
  const d=GrovePB.scriptDate();const df=draft();y=690;if(df){put(cv,df,72,y);y+=16}if(d)put(cv,'Last Revised '+GroveDates.D0(d).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}),72,y);
  const seen=new Set();for(const k of keys)split(layout(M.get(k))).forEach((els,part)=>{const pg=doc.addPage([612,792]);if(!/^sc/.test(k))put(pg,k+(part?' cont.':'.'),540,46,{r:1});
    for(const el of els){el.lines.forEach((ln,j)=>{const t=ln.toks.map(tk=>el.l.t.substr(tk.o,tk.l)).join(' ');if(!t)return;const yy=72+(el.row+j)*12+10;if(el.t==='tr')put(pg,t,PX.tr,yy,{r:1});else put(pg,t,PX[el.t]||108,yy,{b:el.t==='h'})});
      // the script's own number, once: a scene kept here in parts is one scene on NYU's copy
      const nm=typeof scBase==='function'?scBase(el.sc):nameOn(el.sc);if(el.first&&!seen.has(nm)){seen.add(nm);const yy=72+el.row*12+10;put(pg,nm,96,yy,{r:1,b:1});if(el.t==='h')put(pg,nm,552,yy,{b:1})}}});
  doc.setTitle(clean(TT+' · Final Script'));return new Uint8Array(await doc.save())}
window.GroveSides={
  // the current draft changed this scene's words: {c, name, at}; c = its revision color, black when the draft isn't named for one
  changed(sc){if(!newIn(sc))return null;const r=rev();return {c:r?r[1]:'#111',name:draft(),at:+SCRIPTS[sc].ch.at||0}},scriptPdf,page,fill,build,sets,dayScenes,pageMap,REVS,
  set(k,v){mut(s=>{s[k]=v})},
  on(id,v){mut(s=>{s.on=Object.assign({},s.on||{},{[id]:!!v})})},
  n(id,v){mut(s=>{s.n=Object.assign({},s.n||{},{[id]:Math.max(1,Math.min(50,parseInt(v,10)||1))})})},
  // print every chosen set (or open the page from elsewhere first)
  async print(d){const k=K();if(d!=null)k.setDay(+d);const h=build(k.day());if(!h){toast('Tick a set that has scenes');return}await k.out(h,k.fname(fileOf('Sides'),k.day()))},
  open(d){GroveOnset.open(d,'sides')}};
// on screen (the Day Tracker): a page cropped to its text and scene numbers (76–572 × 24–762 pt), scaled to its box's width
function fitScreen(root){(root||document).querySelectorAll('.lv-scp').forEach(el=>{const w=el.clientWidth;if(!w)return;const z=w/(496*4/3);el.style.height=(738*4/3*z)+'px';const i=el.querySelector('.spg');if(i){i.style.transform=`scale(${z}) translate(-76pt,-24pt)`;i.style.transformOrigin='0 0'}})}
window.GroveLinedPrint={canon,scriptPages,fileOf,day:linedDay,all:linedAll,dayShots:dayLinedShots,scriptPage,pageMap,css,fitScreen,
  async print(d){const k=K();if(d!=null)k.setDay(+d);const h=linedDay(k.day());if(!h){toast('No scenes on this day yet');return}await k.out(h,k.fname(fileOf('Lined Script'),k.day()))}};
})();
