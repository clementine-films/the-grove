/* The Grove · importing a script when Script Desk isn't used: Final Draft (.fdx) or a text PDF.
   The reader below is Script Desk's own (copied as is), so scenes, scene numbers and eighths come out exactly as Script
   Desk would measure them, and a production can later switch to a Script Desk link without its scenes shifting.
   The imported script becomes the production's script source (link.sd = {kind:'fd', ...}) and goes through the same
   merge as a Script Desk link: re-importing a new draft updates, adds and cuts scenes like a revision. */
(function(){
'use strict';
const HEAD=/^(?:(\d+[A-Z]{0,2})\.?\s+)?((?:INT|EXT|EST|I\/E)(?:\.|(?=[\s\/]))(?:\s*\/\s*(?:INT|EXT)\.?)?)\s*(.*?)\s*$/;
const isUpper=s=>s===s.toUpperCase()&&/[A-Z]/.test(s);
const isCue=s=>isUpper(s)&&s.length<=42&&!/[.!?,:;]$/.test(s.replace(/\(.*?\)\s*\^?$/,'').trim())&&!HEAD.test(s);
const JUNK=/^(\(?CONTINUED\)?:?(\s*\(\d+\))?|\(MORE\)|\(CONT(INUED|'D)\))$/i;
function headEl(s,raw){const m=s.match(HEAD);if(!m){const mh=GroveSlug.montageHead(s);return mh?{t:'h',x:mh.x,num:mh.num}:null}let x=(m[2]+' '+m[3]).replace(/\s+/g,' ').trim(),num=m[1]||'';
  const t=x.match(/^(.*?)\s+(\d+[A-Z]{0,2})\.?$/);if(t&&(t[2]===num||(raw&&/\s{3,}\d+[A-Z]{0,2}\.?\s*$/.test(raw)))){x=t[1].trim();num=num||t[2];}
  return {t:'h',x,num};}
function parseSlug(x){const p=GroveSlug.parseHead(x);return {ie:p.ie,set:p.set,tod:p.tod,rel:p.rel,mods:p.mods,other:p.other};}

const cueName=x=>x.replace(/\s*\([^)]*\)\s*/g,' ').replace(/\^\s*$/,'').replace(/\s+CONT['’]?D\.?\s*$/i,'').replace(/\s+/g,' ').trim();
const NOTCUE=/^(CONTINUED|CONT['’]?D|MORE|(SMASH |MATCH |JUMP )?CUT TO|FADE (IN|OUT|TO)( BLACK)?|DISSOLVE TO|BACK TO( SCENE)?|INTERCUT|SUPER|TITLE( CARD)?|INSERT|MONTAGE|END (OF )?MONTAGE|SERIES OF SHOTS|THE END|END|LATER|CONTINUOUS|FLASHBACK|END (OF )?FLASHBACK|OMITTED|BLACK|CREDITS?)\b/i;
const WRAP={h:60,a:60,c:38,d:35,p:26,tr:60};
function wrapCount(text,w){let lines=1,len=0;text.split(/\s+/).forEach(wd=>{if(!wd)return;if(!len)len=wd.length;else if(len+1+wd.length<=w)len+=1+wd.length;else{lines++;len=wd.length;}});return lines;}
function paginate(els,R){R=R||54;let abs=0;els.forEach((e,i)=>{const gap=!i?0:e.t==='h'?2:(e.t==='d'||e.t==='p')?0:1;abs+=gap;e.n=wrapCount(e.x,WRAP[e.t]||60);
    const row=abs%R;if((e.t==='h'&&row>=R-2)||(e.t==='c'&&row>=R-1))abs+=R-row;if(abs%R<gap&&i)abs-=abs%R;
    e.pg=Math.floor(abs/R)+1;e.row=abs%R;abs+=e.n;});}
function parseFDX(txt){const doc=new DOMParser().parseFromString(txt,'text/xml');const root=doc.documentElement;if(!root||root.nodeName!=='FinalDraft')throw new Error('That file is not a Final Draft script.');
  const content=[...root.children].find(c=>c.nodeName==='Content');if(!content)throw new Error('That Final Draft file has no script content.');
  const MAP={'Scene Heading':'h','Action':'a','Character':'c','Dialogue':'d','Parenthetical':'p','Transition':'tr','Shot':'a','General':'a','Cast List':null};const els=[];
  content.querySelectorAll('Paragraph').forEach(p=>{const type=p.getAttribute('Type')||'Action';const t=type in MAP?MAP[type]:'a';if(!t)return;const x=[...p.children].filter(c=>c.nodeName==='Text').map(c=>c.textContent).join('').replace(/\s+/g,' ').trim();if(!x)return;
    const e={t,x};if(t==='h'){e.num=p.getAttribute('Number')||'';}els.push(e);});
  let title='';const tp=[...root.children].find(c=>c.nodeName==='TitlePage');if(tp){const first=[...tp.querySelectorAll('Paragraph')].map(p=>p.textContent.replace(/\s+/g,' ').trim()).find(Boolean);if(first)title=first;}
  paginate(els);return {els,title,R:54};}
async function parsePDF(buf,onProgress){
  if(!window.pdfjsLib)throw new Error('The PDF reader did not load. Check your connection and reload the page.');
  const pdf=await pdfjsLib.getDocument({data:buf}).promise;const pages=[];let textItems=0;
  for(let p=1;p<=pdf.numPages;p++){const page=await pdf.getPage(p);const vp=page.getViewport({scale:1});const tc=await page.getTextContent();
    const items=tc.items.filter(it=>it.str&&it.str.trim()).map(it=>({s:it.str,x:it.transform[4],y:it.transform[5],w:it.width||0,h:it.height||Math.abs(it.transform[3])||12}));textItems+=items.length;
    items.sort((a,b)=>b.y-a.y||a.x-b.x);const lines=[];items.forEach(it=>{const ln=lines[lines.length-1];if(ln&&Math.abs(ln.y-it.y)<3)ln.items.push(it);else lines.push({y:it.y,items:[it]});});
    lines.forEach(ln=>ln.items.sort((a,b)=>a.x-b.x));pages.push({H:vp.height,lines});if(onProgress)onProgress(p,pdf.numPages);}
  if(textItems<20)throw new Error('This PDF has no readable text. It is probably a scan (page images). Export a text-based PDF from the screenwriting app, or import the .fdx or Fountain file instead.');
  // left margin of action lines
  const hist={};let total=0;pages.forEach(pg=>pg.lines.forEach(ln=>{const f=ln.items[0];if(/^\d+[A-Z]?\.?$/.test(f.s.trim())||/^\*+$/.test(f.s.trim()))return;const k=Math.round(f.x/2)*2;hist[k]=(hist[k]||0)+1;total++;}));
  const need=Math.max(3,total*.03);let L=1e9;Object.keys(hist).forEach(k=>{k=+k;const c=hist[k]+(hist[k-2]||0)+(hist[k+2]||0);if(c>=need&&k>=36&&k<L)L=k;});if(L===1e9)L=108;
  // line pitch
  const diffs=[];pages.forEach(pg=>{for(let i=1;i<pg.lines.length;i++){const d=pg.lines[i-1].y-pg.lines[i].y;if(d>8&&d<16)diffs.push(d);}});diffs.sort((a,b)=>a-b);const LH=diffs.length?diffs[diffs.length>>1]:12;
  // build lines
  const out=[];pages.forEach((pg,pi)=>{const pl=[];pg.lines.forEach(ln=>{if(ln.y>pg.H-58||ln.y<34)return;let s='',prev=null,lx=null;
      ln.items.forEach(it=>{if(prev){const gap=it.x-(prev.x+prev.w);if(gap>it.h*.22&&!/\s$/.test(s)&&!/^\s/.test(it.s))s+=gap>it.h*2.4?'   ':' ';}s+=it.s;prev=it;if(lx===null&&it.x>=L-10&&!/^\*+$/.test(it.s.trim()))lx=it.x;});
      s=s.replace(/\s+\*+\s*$/,'').replace(/^\*+\s+/,'');const raw=s;s=s.replace(/\s+/g,' ').trim();if(!s||JUNK.test(s))return;if(lx===null)lx=ln.items[0].x;pl.push({s,raw,x:lx,y:ln.y});});
    out.push(pl);});
  // skip front matter (title pages)
  let first=0;for(let i=0;i<Math.min(out.length,4);i++){if(out[i].some(l=>HEAD.test(l.s)||/^FADE IN/.test(l.s))){first=i;break;}}
  let title='';if(first>0&&out[0].length)title=out[0][0].s;
  const tops=out.slice(first).filter(pl=>pl.length>8).map(pl=>pl[0].y).sort((a,b)=>a-b);const TOP=tops.length?tops[Math.min(tops.length-1,Math.floor(tops.length*.9))]:(pages[0].H-72);
  const els=[];let maxRows=[];
  out.slice(first).forEach((pl,pi)=>{let prevT=null,prevRow=-9,mr=0;pl.forEach(ln=>{const row=Math.max(0,Math.round((TOP-ln.y)/LH));mr=Math.max(mr,row);const dx=ln.x-L;const s=ln.s;let t,num='';let x=s;const last=els[els.length-1];const adj=last&&last.pg===pi+1&&row-prevRow===1;
      const h=dx<60&&(dx<24||isUpper(s))?headEl(s,ln.raw):null;
      if(h){t='h';x=h.x;num=h.num;}
      else if(dx<24){t=isUpper(s)&&/(TO:|FADE OUT\.?|FADE IN:|CUT TO BLACK\.?)$/.test(s)&&s.length<32?'tr':'a';}
      else if(/^\(/.test(s)&&dx<210&&dx>30)t='p';
      else if(adj&&prevT==='p'&&!/\)\s*$/.test(last.x)&&dx>30)t='p';
      else if(dx>=225||(isUpper(s)&&/TO:$/.test(s)&&dx>150))t='tr';
      else if(dx>=115&&isCue(s))t='c';
      else if(dx>=36)t='d';
      else t='a';
      if(adj&&t===prevT&&(t==='a'||t==='d'||t==='p')&&!(t==='a'&&/^(--|–|—|•|\*\s)/.test(s))){last.x+=' '+x;last.n++;}
      else els.push({t,x,pg:pi+1,row,n:1,num});
      prevT=t;prevRow=row;});maxRows.push(mr+1);});
  maxRows=maxRows.filter(m=>m>30).sort((a,b)=>a-b);const R=Math.min(64,Math.max(54,maxRows.length?maxRows[Math.floor(maxRows.length*.9)]:54));
  return {els,title,R,pages:out.length-first};}

/* ---- scenes, as Script Desk's computeScenes measures them (no splits, merges or overrides: those live in Script Desk) */
function fmt8(e){e=Math.max(0,Math.round(e));const p=Math.floor(e/8),r=e%8;return r?(p?p+' ':'')+r+'/8':String(p);}
// the times of day a montage's beats name, in order (Script Desk's beatsOf): a beat's own heading, else the words in it
function beatTods(E,s){let from=s.i+1;for(let i=s.i+1;i<=s.end;i++)if(/^(MONTAGE|SERIES OF SHOTS|QUICK CUTS)\b/i.test(E[i].x)){from=i+1;break}
  const B=[];for(let i=from;i<=s.end;i++){const x=E[i].x;if(/^END (OF )?(MONTAGE|SERIES OF SHOTS)\b/i.test(x))break;const m=x.match(/^\s*(?:--|–|—|-|•|\*|[A-Z]\)|\d+[.)])\s*(.+)$/);if(!m)continue;
    const t=m[1].trim(),hd=/^(INT|EXT|I\/E)\b/i.test(t)?GroveSlug.parseHead(t.split(/:\s+|\s+[–—]\s+(?=[a-z])/)[0]):null,w=t.match(/\b(dawn|sunrise|morning|noon|daytime|afternoon|sunset|dusk|twilight|evening|night|midnight|nighttime)\b/i);B.push(hd&&hd.tod?hd.tod:w?GroveSlug.todOf(w[1]):'')}
  return B.length<2?[]:B.filter(Boolean)}
// Parts (a heading with no number in a numbered script) are "12 pt 1", "12 pt 2", as Script Desk numbers them: never "12+".
// A scene is measured once, all its parts together, and its length is shared out to them by their own lines.
function scenesOf(doc){const E=doc.els,R=doc.R||54;const SC=[];let auto=0;const hs=E.filter(e=>e.t==='h');const useNum=hs.length>0&&hs.filter(e=>e.num).length>=hs.length*.6;
  E.forEach((e,i)=>{if(e.t==='h'){const p=parseSlug(e.x);const o={i,slug:e.x,ie:p.ie,set:p.set,tod:p.tod,rel:p.rel,mods:p.mods,other:p.other,pg:e.pg,end:i};
      if(useNum&&!e.num&&SC.length)Object.assign(o,{cont:true,num:SC[SC.length-1].base,base:SC[SC.length-1].base});
      else{auto++;o.num=o.base=useNum&&e.num?e.num:String(auto)}
      SC.push(o);}
    if(SC.length)SC[SC.length-1].end=i;});
  const U=[];SC.forEach((s,k)=>{if(!s.cont||!U.length)U.push([k]);else U[U.length-1].push(k)});
  U.forEach(g=>{if(g.length>1)g.forEach((k,j)=>{const s=SC[k];s.pt=j+1;s.pts=g.length;s.num=s.base+' pt '+s.pt;s.part=j?'head':'first'})});
  const abs=e=>(e.pg-1)*R+e.row;const w=E.map((e,i)=>E[i+1]?Math.max(0,abs(E[i+1])-abs(e)):e.n+1);
  SC.forEach(s=>{s.rows=0;for(let i=s.i;i<=s.end;i++)s.rows+=w[i];
    const cast=new Map();for(let i=s.i;i<=s.end;i++)if(E[i].t==='c'){let n=cueName(E[i].x);if(n&&NOTCUE.test(n))n='';if(n&&!cast.has(n.toLowerCase()))cast.set(n.toLowerCase(),n);}s.cast=[...cast.values()];
    if((s.mods||[]).some(m=>/^(MONTAGE|SERIES OF SHOTS)$/.test(m))){const T=[...new Set(beatTods(E,s))];if(T.length){s.tods=T;if(!s.tod)s.tod=T[0]}}});
  const M=U.map((g,j)=>{const a0=abs(E[SC[g[0]].i]),nx=U[j+1],last=E[SC[g[g.length-1]].end];return {a0,a1:Math.max(a0+1,nx?abs(E[SC[nx[0]].i]):abs(last)+last.n+1),meas:0}});
  const byP={};M.forEach((s,k)=>{for(let p=Math.floor(s.a0/R);p*R<s.a1;p++){const lo=Math.max(s.a0,p*R),hi=Math.min(s.a1,(p+1)*R);if(hi>lo)(byP[p]||(byP[p]=[])).push({k,r:hi-lo,start:lo===s.a0});}});
  Object.values(byP).forEach(F=>{const occ=F.reduce((t,f)=>t+f.r,0);const T=Math.min(8,Math.max(1,Math.round(occ*8/R)));const raw=F.map(f=>f.r*T/occ);const got=raw.map(Math.floor);let left=T-got.reduce((a,b)=>a+b,0);
    F.forEach((f,j)=>{if(f.start&&!got[j]&&left>0){got[j]=1;left--;}});
    const ord=F.map((f,j)=>j).sort((a,b)=>(raw[b]-got[b])-(raw[a]-got[a]));for(let j=0;left>0&&j<ord.length;j++,left--)got[ord[j]]++;
    F.forEach((f,j)=>M[f.k].meas+=got[j]);});
  U.forEach((g,j)=>{const T=Math.max(1,M[j].meas);if(g.length===1){SC[g[0]].meas=T;return}const tot=g.reduce((t,k)=>t+SC[k].rows,0)||1;const raw=g.map(k=>SC[k].rows*T/tot),got=raw.map(Math.floor);
    if(T>=g.length)got.forEach((v,q)=>{if(!v)got[q]=1});let left=T-got.reduce((a,b)=>a+b,0);
    while(left<0){let b=-1;got.forEach((v,q)=>{if(v>1&&(b<0||raw[q]-got[q]<raw[b]-got[b]))b=q});if(b<0)break;got[b]--;left++}
    const ord=g.map((x,q)=>q).sort((a,b)=>(raw[b]-got[b])-(raw[a]-got[a]));for(let q=0;left>0&&q<ord.length;q++,left--)got[ord[q]]++;
    g.forEach((k,q)=>{SC[k].meas=got[q]})});
  // no time of day in the heading: the scene before's (marked so it can be checked)
  SC.forEach((s,k)=>{s.inh=!s.tod;s.todR=s.tod;if(s.inh)for(let j=k-1;j>=0;j--)if(SC[j].todR){s.todR=SC[j].todR;break}});
  const IE={'INT':'INT.','EXT':'EXT.','INT/EXT':'INT./EXT.','EXT/INT':'INT./EXT.','EST':'EXT.'};
  const seen={};
  return SC.filter(s=>!/^OMITTED$/i.test(String(s.slug).trim())).map(s=>{let num=s.num;if(seen[num]){seen[num]++;num=num+'.'+seen[num]}else seen[num]=1;
    let t=s.slug,off={};for(let i=s.i;i<=s.end;i++){const e=E[i];if(i===s.i&&e.t==='h'){t=e.x;off[i]=[0,t.length];continue}t+=(e.t==='d'||e.t==='p')?'\n':'\n\n';const a=t.length;t+=e.x;off[i]=[a,t.length];}
    const br=[];let last=null;for(let i=s.i;i<=s.end;i++){const pg=E[i].pg;if(off[i]&&pg!=null&&pg!==last){br.push([off[i][0],String(pg)]);last=pg;}}
    return {key:'h'+s.i,num,of:s.pt?s.base:'',base:s.base,pt:s.pt||0,pts:s.pts||0,part:s.part||'',tods:s.tods||[],ie:IE[s.ie]||'',loc:s.set,tod:s.todR||'',rel:s.rel||'',mods:s.mods||[],inh:s.inh,ask:s.inh,slug:s.slug,syn:'',pages:fmt8(s.pt?s.meas:Math.max(1,s.meas)),cast:s.cast,pg:String(s.pg??''),pgEnd:String((E[s.end]||{}).pg??s.pg??''),bd:[],text:t,pgBreaks:br};});}

let pdfP=null;
function loadPdf(){if(window.pdfjsLib)return Promise.resolve();if(pdfP)return pdfP;
  pdfP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='vendor/pdf.min.js';s.onload=()=>{try{pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.worker.min.js'}catch(e){}res()};s.onerror=()=>{pdfP=null;rej(new Error('The PDF reader didn’t load. Check your connection and try again.'))};document.head.appendChild(s)});return pdfP}

// a file → {o, n scenes, e8 total}
async function read(file){const ext=(file.name.split('.').pop()||'').toLowerCase();let doc;
  if(ext==='fdx')doc=parseFDX(await file.text());
  else if(ext==='pdf'){await loadPdf();doc=await parsePDF(await file.arrayBuffer())}
  else throw new Error('Choose a Final Draft file (.fdx) or a PDF.');
  const scenes=scenesOf(doc);if(!scenes.length)throw new Error('No scene headings (INT. / EXT.) were found in that file.');
  const title=(doc.title||'').trim()||file.name.replace(/\.[^.]+$/,'');
  return {o:{kind:'fd-import',v:1,title,draft:'',file:file.name,scenes},n:scenes.length,e8:scenes.reduce((t,s)=>t+parse8(s.pages),0)}}
function parse8(s){s=String(s).trim();let m=s.match(/^(\d+)\s+(\d)\s*\/\s*8$/);if(m)return +m[1]*8+ +m[2];m=s.match(/^(\d)\s*\/\s*8$/);if(m)return +m[1];m=s.match(/^\d+$/);return m?+s*8:0}

// ---- the file picker and the messages around it
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function box(html){let m=document.getElementById('gsImp');if(!m){m=document.createElement('div');m.id='gsImp';document.body.appendChild(m)}
  m.innerHTML=`<div class="gsi-bg"></div><div class="gsi" role="dialog" aria-modal="true">${html}</div>`;m.hidden=false;return m}
function close(){const m=document.getElementById('gsImp');if(m){m.hidden=true;m.innerHTML=''}}
function choose(){return new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept='.fdx,.pdf,application/pdf';i.onchange=()=>res(i.files[0]||null);i.click()})}
// what's linked now: {kind:'fd'|'sd', title, file} or null
function current(h){const lk=h.get('link');return lk&&lk.d&&lk.d.sd||null}
function ask(html,yes,no){return new Promise(res=>{const m=box(html+`<div class="gsi-ft"><button class="gsi-no">${no}</button><button class="gsi-go">${yes}</button></div>`);
  m.querySelector('.gsi-go').onclick=()=>{close();res(true)};m.querySelector('.gsi-no').onclick=()=>{close();res(false)}})}

// pick a file, read it, then import it into production h (or hand it back when there's no production yet)
async function pick(h,opt){opt=opt||{};const f=await choose();if(!f)return null;
  box(`<h3>Reading ${esc(f.name)}…</h3>`);let r;
  try{r=await read(f)}catch(x){box(`<h3>That file couldn’t be read</h3><p>${esc(x&&x.message||'Try a Final Draft file (.fdx) or a PDF exported from your screenwriting app.')}</p><div class="gsi-ft"><button class="gsi-go" onclick="GroveScript.close()">OK</button></div>`);return null}
  close();
  if(!h)return r;   // New production: kept until the production is created
  const was=current(h);
  if(was&&was.kind!=='fd'&&!(await ask(`<h3>Replace the Script Desk link?</h3><p>This production follows <b>${esc(was.title||'a Script Desk script')}</b>. Importing ${esc(f.name)} replaces it. Scenes, schedule and shots stay; scenes are updated from the new file.</p>`,'Replace','Cancel')))return null;
  await GroveBoard.fdLink(h,r.o);
  done(r,!!was);return r}
function done(r,update){const pg=fmt8(r.e8);
  const m=box(`<h3>${update?'New Draft Imported':'Script Imported'}</h3><p><b>${r.n} scene${r.n===1?'':'s'}</b> · ${pg} page${r.e8>8?'s':''}. Speaking characters are added as cast.</p>
   <p>To tag props, wardrobe and the rest of the breakdown, import the same file into Script Desk and link it here. Until then, each scene’s text is in its Script view.</p>
   <div class="gsi-ft"><button class="gsi-no">Not now</button><a class="gsi-go" href="https://clementine-films.github.io/script-desk/" target="_blank" rel="noopener">Open Script Desk</a></div>`);
  m.querySelector('.gsi-no').onclick=close;m.querySelector('a.gsi-go').addEventListener('click',()=>setTimeout(close,50))}

const st=document.createElement('style');st.textContent=`#gsImp{position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center}#gsImp[hidden]{display:none}
 #gsImp .gsi-bg{position:absolute;inset:0;background:rgba(17,17,17,.45)}#gsImp .gsi{position:relative;background:#fbf9f5;color:#111;max-width:460px;width:calc(100% - 40px);padding:22px 24px;border-top:4px solid #bd5103;font:14px/1.45 Lato,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.35)}
 #gsImp h3{font:600 22px "EB Garamond",serif;margin:0 0 8px}#gsImp p{margin:0 0 8px}#gsImp .gsi-ft{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}
 #gsImp button,#gsImp a.gsi-go{font:700 13px Lato,sans-serif;padding:8px 14px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer;text-decoration:none}#gsImp .gsi-go{background:#bd5103!important;border-color:#bd5103!important;color:#fff!important}`;document.head.appendChild(st);

window.GroveScript={read,pick,close,done,current,fmt8,ask};
})();
