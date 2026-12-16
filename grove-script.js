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
function headEl(s,raw){const m=s.match(HEAD);if(!m)return null;let x=(m[2]+' '+m[3]).replace(/\s+/g,' ').trim(),num=m[1]||'';
  const t=x.match(/^(.*?)\s+(\d+[A-Z]{0,2})\.?$/);if(t&&(t[2]===num||(raw&&/\s{3,}\d+[A-Z]{0,2}\.?\s*$/.test(raw)))){x=t[1].trim();num=num||t[2];}
  return {t:'h',x,num};}
function parseSlug(x){const p=GroveSlug.parseHead(x);return {ie:p.ie,set:p.set,tod:p.tod,rel:p.rel,mods:p.mods};}

/* ---- scenes, as Script Desk's computeScenes measures them (no splits, merges or overrides: those live in Script Desk) */
function fmt8(e){e=Math.max(0,Math.round(e));const p=Math.floor(e/8),r=e%8;return r?(p?p+' ':'')+r+'/8':String(p);}
function scenesOf(doc){const E=doc.els,R=doc.R||54;const SC=[];let auto=0;const hs=E.filter(e=>e.t==='h');const useNum=hs.length>0&&hs.filter(e=>e.num).length>=hs.length*.6;let prevNum='';
  E.forEach((e,i)=>{if(e.t==='h'){auto++;const p=parseSlug(e.x);const num=useNum?(e.num||prevNum+'+'):String(auto);prevNum=num;SC.push({i,num,slug:e.x,ie:p.ie,set:p.set,tod:p.tod,rel:p.rel,mods:p.mods,pg:e.pg,end:i});}
    if(SC.length)SC[SC.length-1].end=i;});
  const abs=e=>(e.pg-1)*R+e.row;
  SC.forEach((s,k)=>{const first=E[s.i],last=E[s.end];let end=abs(last)+last.n+1;if(SC[k+1])end=abs(E[SC[k+1].i]);s.a0=abs(first);s.a1=Math.max(s.a0+1,end);
    const cast=new Map();for(let i=s.i;i<=s.end;i++)if(E[i].t==='c'){let n=cueName(E[i].x);if(n&&NOTCUE.test(n))n='';if(n&&!cast.has(n.toLowerCase()))cast.set(n.toLowerCase(),n);}s.cast=[...cast.values()];});
  const byP={};SC.forEach((s,k)=>{s.meas=0;for(let p=Math.floor(s.a0/R);p*R<s.a1;p++){const lo=Math.max(s.a0,p*R),hi=Math.min(s.a1,(p+1)*R);if(hi>lo)(byP[p]||(byP[p]=[])).push({k,r:hi-lo,start:lo===s.a0});}});
  Object.values(byP).forEach(F=>{const occ=F.reduce((t,f)=>t+f.r,0);const T=Math.min(8,Math.max(1,Math.round(occ*8/R)));const raw=F.map(f=>f.r*T/occ);const got=raw.map(Math.floor);let left=T-got.reduce((a,b)=>a+b,0);
    F.forEach((f,j)=>{if(f.start&&!got[j]&&left>0){got[j]=1;left--;}});
    const ord=F.map((f,j)=>j).sort((a,b)=>(raw[b]-got[b])-(raw[a]-got[a]));for(let j=0;left>0&&j<ord.length;j++,left--)got[ord[j]]++;
    F.forEach((f,j)=>SC[f.k].meas+=got[j]);});
  // no time of day in the heading: the scene before's (marked so it can be checked)
  SC.forEach((s,k)=>{s.inh=!s.tod;s.todR=s.tod;if(s.inh)for(let j=k-1;j>=0;j--)if(SC[j].todR){s.todR=SC[j].todR;break}});
  const IE={'INT':'INT.','EXT':'EXT.','INT/EXT':'INT./EXT.','EXT/INT':'INT./EXT.','EST':'EXT.'};
  const seen={};
  return SC.filter(s=>!/^OMITTED$/i.test(String(s.slug).trim())).map(s=>{let num=s.num;if(seen[num]){seen[num]++;num=num+'.'+seen[num]}else seen[num]=1;
    let t=s.slug,off={};for(let i=s.i;i<=s.end;i++){const e=E[i];if(i===s.i&&e.t==='h'){t=e.x;off[i]=[0,t.length];continue}t+=(e.t==='d'||e.t==='p')?'\n':'\n\n';const a=t.length;t+=e.x;off[i]=[a,t.length];}
    const br=[];let last=null;for(let i=s.i;i<=s.end;i++){const pg=E[i].pg;if(off[i]&&pg!=null&&pg!==last){br.push([off[i][0],String(pg)]);last=pg;}}
    return {key:'h'+s.i,num,ie:IE[s.ie]||'',loc:s.set,tod:s.todR||'',rel:s.rel||'',mods:s.mods||[],inh:s.inh,ask:s.inh,slug:s.slug,syn:'',pages:fmt8(Math.max(1,s.meas)),cast:s.cast,pg:String(s.pg??''),pgEnd:String((E[s.end]||{}).pg??s.pg??''),bd:[],text:t,pgBreaks:br};});}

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
  const m=box(`<h3>${update?'New draft imported':'Script imported'}</h3><p><b>${r.n} scene${r.n===1?'':'s'}</b> · ${pg} page${r.e8>8?'s':''}. Speaking characters are added as cast.</p>
   <p>To tag props, wardrobe and the rest of the breakdown, import the same file into Script Desk and link it here. Until then, each scene’s text is in its Script view.</p>
   <div class="gsi-ft"><button class="gsi-no">Not now</button><a class="gsi-go" href="https://clementine-films.github.io/script-desk/" target="_blank" rel="noopener">Open Script Desk</a></div>`);
  m.querySelector('.gsi-no').onclick=close;m.querySelector('a.gsi-go').addEventListener('click',()=>setTimeout(close,50))}

const st=document.createElement('style');st.textContent=`#gsImp{position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center}#gsImp[hidden]{display:none}
 #gsImp .gsi-bg{position:absolute;inset:0;background:rgba(17,17,17,.45)}#gsImp .gsi{position:relative;background:#fbf9f5;color:#111;max-width:460px;width:calc(100% - 40px);padding:22px 24px;border-top:4px solid #bd5103;font:14px/1.45 Lato,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.35)}
 #gsImp h3{font:600 22px "EB Garamond",serif;margin:0 0 8px}#gsImp p{margin:0 0 8px}#gsImp .gsi-ft{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}
 #gsImp button,#gsImp a.gsi-go{font:700 13px Lato,sans-serif;padding:8px 14px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer;text-decoration:none}#gsImp .gsi-go{background:#bd5103!important;border-color:#bd5103!important;color:#fff!important}`;document.head.appendChild(st);

window.GroveScript={read,pick,close,done,current,fmt8,ask};
})();
