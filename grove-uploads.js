/* The Grove · Shot List Sequencer · uploads (agreed Dec 4; "upload only for now", 22:23).
   Each shot: a reference image (shot.ref) and a diagram (shot.dia). Each Light ID: an image under its letter
   (SEQ.key[L].img). Nothing is ever attached automatically: only what the person uploads.
   Images are kept on the free Firebase plan as their own shared records (img~id, area 'seq'), shrunk first:
   photos to at most 1600 px, line art (diagrams, PDFs) to at most 2200 px and never below 1200 px, so it stays
   legible at printed size. "From Shot Plot" (grove-spdia.js, Dec 11) adds the linked plans' setup diagrams to the Light ID and Diagram slots. */
(function(){
  'use strict';
  const LIMIT=450000;                  // characters of image data per record (well inside Firestore's 1 MiB)
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const canEdit=()=>{const h=H();return !h||h.canEdit(['seq'])};
  const rec=id=>{const h=H();if(!h||!id)return null;const r=h.get('img~'+id);return r&&r.d&&r.d.u?r:null};
  const urls=new Map();                // record id → {up, url} (a blob: address made once per image version)
  function src(id){const r=rec(id);if(!r)return '';const c=urls.get(id);if(c&&c.up===r.d.at)return c.url;
    try{const [m,b]=r.d.u.split(',');const mime=(m.match(/data:([^;]+)/)||[])[1]||'image/jpeg';const bin=atob(b);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);
      const url=URL.createObjectURL(new Blob([a],{type:mime}));if(c)URL.revokeObjectURL(c.url);urls.set(id,{up:r.d.at,url});return url}catch(e){return r.d.u}}
  const has=id=>!!rec(id);
  // any kept picture (a record with d.u) as a file address made once, so a redraw doesn't read the whole picture again
  const kept=new Map();function urlOf(r){const u=r&&r.d&&r.d.u;if(!u||!/^data:image\//.test(u))return u||'';const c=kept.get(r.id);if(c&&c.u===u)return c.url;
    try{const [m,b]=u.split(',');const bin=atob(b);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);const url=URL.createObjectURL(new Blob([a],{type:(m.match(/data:([^;]+)/)||[])[1]||'image/jpeg'}));if(c)URL.revokeObjectURL(c.url);kept.set(r.id,{u,url});return url}catch(x){return u}}

  // ---- shrinking
  let pdfP=null;
  function loadPdf(){if(window.pdfjsLib)return Promise.resolve();if(pdfP)return pdfP;
    pdfP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='vendor/pdf.min.js';s.onload=()=>{try{pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.worker.min.js'}catch(e){}res()};s.onerror=()=>{pdfP=null;rej(new Error('pdf'))};document.head.appendChild(s)});return pdfP}
  async function source(file){
    if(/pdf$/i.test(file.type)||/\.pdf$/i.test(file.name)){await loadPdf();const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;const pg=await pdf.getPage(1);
      const v0=pg.getViewport({scale:1});const sc=2200/Math.max(v0.width,v0.height);const v=pg.getViewport({scale:sc});const c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);
      const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;return {img:c,w:c.width,h:c.height,line:true}}
    try{const b=await createImageBitmap(file,{imageOrientation:'from-image'});return {img:b,w:b.width,h:b.height}}
    catch(e){const url=URL.createObjectURL(file);try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});return {img:im,w:im.naturalWidth,h:im.naturalHeight}}finally{setTimeout(()=>URL.revokeObjectURL(url),1000)}}}
  async function shrink(file,kind){const s=await source(file);const line=kind!=='photo'||s.line;
    const maxL=line?2200:1600,minL=line?1200:800;let L=Math.min(maxL,Math.max(s.w,s.h));
    for(let guard=0;guard<12;guard++){const k=L/Math.max(s.w,s.h);const c=document.createElement('canvas');c.width=Math.max(1,Math.round(s.w*k));c.height=Math.max(1,Math.round(s.h*k));
      const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(s.img,0,0,c.width,c.height);
      if(line){const p=c.toDataURL('image/png');if(p.length<=LIMIT)return {u:p,w:c.width,h:c.height}}
      for(const q of line?[0.92,0.86,0.8,0.74]:[0.84,0.76,0.68,0.6]){const j=c.toDataURL('image/jpeg',q);if(j.length<=LIMIT)return {u:j,w:c.width,h:c.height}}
      if(L<=minL)break;L=Math.max(minL,Math.round(L*0.82))}
    return null}

  // ---- where an image belongs. t = 'ref' / 'dia' on a shot, or 'lid' on a Light ID
  const KIND={ref:'photo',dia:'line',lid:'any'};
  const NAME={ref:'Reference image',dia:'Diagram',lid:'Light ID image'};
  function getRef(t,o){if(t==='lid'){const k=SEQ.key[o];return k&&k.img||''}const x=SEQ.shots[o];return x&&x[t]||''}
  function setRef(t,o,id){if(t==='lid'){const k=SEQ.key[o];if(k)k.img=id||''}else{const x=SEQ.shots[o];if(x)x[t]=id||''}}
  const label=(t,o)=>t==='lid'?`Light ID ${o}`:(SEQ.shots[o]?`shot ${SEQ.shots[o].sc}${SEQ.shots[o].sh}`:'the shot');
  function drop(id){const h=H();if(h&&id&&h.get('img~'+id))h.remove('img~'+id);const c=urls.get(id);if(c){URL.revokeObjectURL(c.url);urls.delete(id)}}

  let busy={};
  async function take(t,o,file){if(!file)return;if(!canEdit()){toast('You can view this production’s images, not change them');return}
    if(!/^image\//.test(file.type)&&!/pdf$/i.test(file.type)&&!/\.(pdf|jpe?g|png|gif|webp|heic|heif|bmp|tiff?)$/i.test(file.name)){toast('Choose an image (JPG, PNG, WebP) or a PDF');return}
    const key=t+':'+o;busy[key]=true;render();let out=null;
    try{out=await shrink(file,KIND[t])}catch(e){busy[key]=false;render();toast(/pdf/.test(e&&e.message)?'The PDF reader didn’t load. Check your connection and try again.':'This file can’t be opened here. Save it as JPG or PNG and try again.');return}
    busy[key]=false;if(!out){render();toast('This image is too detailed to keep at a readable size. Export a simpler or smaller version and try again.');return}
    const h=H();const id='i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    if(h){h.put('img~'+id,{t:'img',ar:'seq',w:['seq'],d:{u:out.u,w:out.w,h:out.h,n:String(file.name||'').slice(0,120),k:t,at:Date.now()}});h.note('seq',`${NAME[t]} added to ${label(t,o)}`)}
    const old=getRef(t,o);setRef(t,o,id);if(old&&old!==id)drop(old);render();if(h)h.flush()}
  function choose(t,o){if(!canEdit())return;const i=document.createElement('input');i.type='file';i.accept=t==='ref'?'image/*':'image/*,application/pdf,.pdf';
    i.onchange=()=>take(t,o,i.files&&i.files[0]);i.click()}
  function remove(t,o){const id=getRef(t,o);setRef(t,o,'');drop(id);const h=H();if(h)h.note('seq',`${NAME[t]} removed from ${label(t,o)}`);closeModal();render()}
  function view(t,o){const id=getRef(t,o);if(!has(id))return;const r=rec(id);const ed=canEdit();
    const b=modal(`<div class="upv"><div class="hd"><h2>${esc(NAME[t])} · ${esc(label(t,o).replace(/^shot /,'Shot '))}</h2><button type="button" class="x" aria-label="Close" onclick="closeModal()">×</button></div>
      <div class="im"><img data-img="${id}" alt="${esc(NAME[t])}"></div>
      <div class="ft"><span>${esc(r.d.n||'')}${r.d.n?' · ':''}${r.d.w} × ${r.d.h} px</span>${ed?`<button type="button" class="btn" onclick="closeModal();upChoose('${t}','${esc(o)}')">Replace</button><button type="button" class="btn" onclick="if(this.dataset.ok){upRemove('${t}','${esc(o)}')}else{this.dataset.ok=1;this.textContent='Confirm remove'}">Remove</button>`:''}</div></div>`);
    b.classList.add('upbox');fill(b)}

  // a slot: the picture (click to view), or an upload box. Drag a file onto either.
  function slot(t,o,opt){opt=opt||{};const id=getRef(t,o);const on=has(id);const key=t+':'+o;const ed=canEdit();const sm=opt.small;
    const dnd=ed?` ondragover="event.preventDefault();this.classList.add('dr')" ondragleave="this.classList.remove('dr')" ondrop="event.preventDefault();this.classList.remove('dr');upTake('${t}','${esc(o)}',event.dataTransfer.files[0])"`:'';
    if(busy[key])return `<div class="ups${sm?' sm':''} wk"><span>Shrinking…</span></div>`;
    if(on)return `<div class="ups${sm?' sm':''} has"${dnd}><button type="button" class="pic" aria-label="View ${esc(NAME[t])}" onclick="upView('${t}','${esc(o)}')"><img data-img="${id}" alt=""></button>${!sm&&ed?`<div class="act"><button type="button" onclick="upChoose('${t}','${esc(o)}')">Replace</button>${window.GroveSPD?GroveSPD.extra(t,o,true):''}<button type="button" onclick="if(this.dataset.ok){upRemove('${t}','${esc(o)}')}else{this.dataset.ok=1;this.textContent='Confirm remove'}">Remove</button></div>`:''}</div>`;
    if(!ed)return sm?'':`<div class="ups none">No ${esc(NAME[t].toLowerCase())}</div>`;
    const sp=!sm&&window.GroveSPD?GroveSPD.extra(t,o):'';if(sp)return `<div class="ups"><button type="button" class="ups empty"${dnd} onclick="upChoose('${t}','${esc(o)}')"><span class="pl">+</span><span>Upload</span></button>${sp}</div>`;
    if(sm)return `<button type="button" class="add upadd"${dnd} onclick="upChoose('${t}','${esc(o)}')">+ Image</button>`;
    return `<button type="button" class="ups empty"${dnd} onclick="upChoose('${t}','${esc(o)}')"><span class="pl">+</span><span>Upload</span></button>`}
  // the shot panel's Images section
  function shotSec(x){return `<div class="sec"><h3>Images</h3><div class="upg"><div><div class="upl">Reference image</div>${slot('ref',x.id)}</div><div><div class="upl">Diagram</div>${slot('dia',x.id)}</div></div></div>`}

  /* PL33: the pictures of an element, a cast member or a location, on their Schedule panel: ims = [image ids] on its own record. A location
     shows its scouting photos too (added and removed in Scouting) */
  const own=(t,o)=>t==='el'?EL[o]:t==='cast'?CAST[o]:LOCS[o],AREA={el:['sched','seq'],cast:['sched','seq'],loc:['loc','sched']};
  const canPic=t=>{const h=H();return !!h&&h.canEdit(AREA[t])};
  function panelSec(t,o){const x=own(t,o)||{},ed=canPic(t),key=t+':'+o,J=v=>esc(JSON.stringify(String(v)));const L=(x.ims||[]).filter(has);let S0=[];try{if(t==='loc'&&window.GroveScout&&GroveScout.photosOf)S0=GroveScout.photosOf(o).filter(id=>!L.includes(id)&&has(id))}catch(e){}
    if(!ed&&!L.length&&!S0.length)return '';
    const pic=(id,mine)=>`<button type="button" class="pic" aria-label="View image" onclick="GroveImg.picView('${t}',${J(o)},'${id}',${mine?1:0})"><img data-img="${id}" alt=""></button>`;
    return `<div class="sec"><h3>Images</h3>${L.length||S0.length?`<div class="uppg">${L.map(id=>pic(id,1)).join('')}${S0.map(id=>pic(id,0)).join('')}</div>`:''}${ed?`<div style="margin-top:6px"><button class="btn sm" ${busy[key]?'disabled':''} onclick="GroveImg.picAdd('${t}',${J(o)})">${busy[key]?'Shrinking…':'Upload'}</button></div>`:''}</div>`}
  function picAdd(t,o){if(!canPic(t)||!own(t,o))return;const i=document.createElement('input');i.type='file';i.multiple=true;i.accept='image/*,application/pdf,.pdf';i.onchange=()=>picTake(t,o,[...(i.files||[])]);i.click()}
  async function picTake(t,o,files){const key=t+':'+o;let bad='';busy[key]=true;render();const got=[];for(const f of files){try{const p=await shrink(f,'photo');if(p)got.push([p,f]);else bad='This image is too detailed to keep at a readable size. Export a simpler or smaller version and try again.'}catch(e){bad='This file can’t be opened here. Save it as JPG or PNG and try again.'}}
    busy[key]=false;const h=H(),x=own(t,o);if(h&&x&&got.length){const add=()=>{for(const [p,f] of got){const id='i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);h.put('img~'+id,{t:'img',ar:AREA[t][0],w:AREA[t],d:{u:p.u,w:p.w,h:p.h,n:String(f.name||'').slice(0,120),k:'pic',at:Date.now()}});x.ims=(x.ims||[]).concat(id)}saveSoon()};h.joinStep?h.joinStep(add):add()}
    render();if(bad)toast(bad);if(h)h.flush()}
  function picView(t,o,id,mine){if(!has(id))return;const r=rec(id);const ed=mine&&canPic(t);const nm=t==='el'?(EL[o]||{}).name:t==='cast'?castName((CAST[o]||{}).ch||''):o;
    const b=modal(`<div class="upv"><div class="hd"><h2>${esc(nm||'')}</h2><button type="button" class="x" aria-label="Close" onclick="closeModal()">×</button></div><div class="im"><img data-img="${id}" alt=""></div>
      <div class="ft"><span>${esc(r.d.n||'')}${r.d.n?' · ':''}${r.d.w} × ${r.d.h} px</span>${ed?`<button type="button" class="btn" onclick="if(this.dataset.ok){GroveImg.picDel('${t}',${esc(JSON.stringify(String(o)))},'${id}')}else{this.dataset.ok=1;this.textContent='Confirm remove'}">Remove</button>`:''}</div></div>`);b.classList.add('upbox');fill(b)}
  function picDel(t,o,id){const x=own(t,o);if(!x||!canPic(t))return;x.ims=(x.ims||[]).filter(y=>y!==id);if(!x.ims.length)delete x.ims;drop(id);saveSoon();closeModal();render()}

  // fill pictures after each draw
  function fill(root){(root||document).querySelectorAll('img[data-img]').forEach(im=>{const s=src(im.dataset.img);if(s&&im.getAttribute('src')!==s)im.src=s})}
  Object.assign(window,{upTake:take,upChoose:choose,upRemove:remove,upView:view,upSlot:slot,upShotSec:shotSec});
  window.GroveImg={panelSec,picAdd,picTake,picView,picDel,urlOf,src,has,rec,fill,slot,shrink,getRef,setRef,drop,label,NAME};

  // a shot or Light ID that is deleted takes its images with it
  const _sd=window.seqDel;window.seqDel=function(id){const x=SEQ.shots[id];if(x){drop(x.ref);drop(x.dia)}return _sd.apply(this,arguments)};
  const _ld=window.lpDel;window.lpDel=function(L){const k=SEQ.key[L];if(k)drop(k.img);return _ld.apply(this,arguments)};

  const css=`
.uppg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px}.uppg .pic{padding:0;border:1px solid #111;background:#fff;aspect-ratio:4/3;cursor:zoom-in}.uppg .pic img{width:100%;height:100%;object-fit:cover;display:block}
.upg{display:grid;grid-template-columns:1fr 1fr;gap:10px}.upl{font-size:12px;font-weight:700;margin-bottom:4px}
.ups{display:flex;flex-direction:column;width:100%;box-sizing:border-box}
.ups.empty{align-items:center;justify-content:center;gap:2px;aspect-ratio:4/3;border:1.5px dashed #111;background:#fffdf8;color:#111;font:900 12px Lato,sans-serif;cursor:pointer}
.ups.empty:hover,.ups.dr{border-color:#bd5103;color:#bd5103;background:#fdf1e6}.ups.empty .pl{font-size:22px;line-height:1}
.ups.has .pic{display:block;width:100%;aspect-ratio:4/3;padding:0;border:1px solid #111;background:#fff;cursor:zoom-in}
.ups.has .pic img{width:100%;height:100%;object-fit:contain;display:block}
.ups .act{display:flex;gap:12px;margin-top:4px}.ups .act button{background:none;border:0;padding:0;font:900 12px Lato,sans-serif;color:#bd5103;cursor:pointer}
.ups.wk{align-items:center;justify-content:center;aspect-ratio:4/3;border:1.5px solid #bd5103;font:900 12px Lato,sans-serif;color:#bd5103}
.ups.none{aspect-ratio:4/3;align-items:center;justify-content:center;border:1px solid #d6cdbb;font-size:12px}
.ups.sm{width:120px}.ups.sm.empty,.ups.sm.wk{aspect-ratio:auto;height:52px;flex-direction:row;gap:4px;font-size:11px}.ups.sm.empty .pl{font-size:15px}
.ups.sm.has .pic{aspect-ratio:auto;height:80px}
.upbox{max-width:min(1100px,92vw)!important;width:auto!important}
.upv .hd{display:flex;align-items:center;justify-content:space-between;gap:20px}.upv .hd h2{margin:0}.upv .x{background:none;border:0;font-size:26px;line-height:1;cursor:pointer;color:#111}
.upv .im{margin:12px 0;background:#fff;border:1px solid #d6cdbb;display:flex;justify-content:center}.upv .im img{max-width:100%;max-height:72vh;display:block}
.upv .ft{display:flex;align-items:center;gap:8px;font-size:12px}.upv .ft span{flex:1}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const _r=render;render=function(){_r();fill()};
})();
