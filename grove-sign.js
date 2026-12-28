/* The Grove · stored signatures (agreed Dec 9, 8:19 / 8:26 PM).
   Optional. A person saves their own signature on their OWN account (drawn or uploaded), and an owner may also hold
   a director's signature, one per person from her People & Vendors, saved with that director's OK.
   Nothing is ever placed by itself: a "Sign" click in your own box on a DPR, or on the production's own line of a
   form made on the site, puts the image there with the date.
   Own storage (users/{uid}/grove):  sig_me {kind:'sig', img, at}     sig_d_<pv> {kind:'sig', pv, name, img, at, ok:true}
   Never kept in a production as a file; a placed signature is a copy on that one report or form. */
(function(){
  'use strict';
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const col=()=>window.CFAccount&&CFAccount.collection('grove');
  const uid=()=>{const u=window.CFAccount&&CFAccount.user();return u?u.uid:null};
  // a title holds a role when that role is one of its parts: "Producer & Director" is both. Line, Executive and Associate Producer are
  // other jobs, so they don't sign a Producer's box (HB36, hers Dec 27)
  const holds=(t,role)=>String(t||'').split(/\s*(?:[&+,/·]|\band\b)\s*/i).some(x=>(role==='Producer'?/^(co-?\s?)?producer$/i:/^director$/i).test(x.trim()));
  // PD41 (hers, Dec 27): when nobody on the production's team has Producer in their title, its creator signs as Producer, whatever theirs is
  const noProd=h=>{const M=(h&&h.doc&&h.doc.members)||{};const own=h&&h.doc&&h.doc.memberIds;return !Object.keys(M).some(u=>(!own||own.includes(u))&&M[u]&&holds(M[u].r,'Producer'))};
  const asProd=h=>{h=h||(window.GroveShell&&GroveShell.handle&&GroveShell.handle());if(!h)return false;const m=h.member&&h.member();return holds(m&&m.r,'Producer')||!!(h.isCreator&&h.isCreator())&&noProd(h)};
  const norm=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();
  let ME=null,HELD={},DIR=null,loadedFor=null,loadP=null;

  // ---------- storage
  function load(){const u=uid();if(!u){ME=null;HELD={};loadedFor=null;return Promise.resolve()}
    if(loadedFor===u)return Promise.resolve();if(loadP&&loadP.u===u)return loadP;
    const p=(async()=>{const c=col();let me=null,held={};
      try{const q=await c.where('kind','==','sig').get();q.docs.forEach(d=>{const o=d.data();if(!o.img)return;if(d.id==='sig_me')me=o;else if(o.pv)held[o.pv]=o})}catch(x){}
      if(uid()===u){ME=me;HELD=held;loadedFor=u}})();
    p.u=u;loadP=p;return p}
  const loaded=()=>!!uid()&&loadedFor===uid();
  async function loadDir(){const c=col();DIR={};if(!c)return;try{const q=await c.where('kind','==','pv').get();q.docs.forEach(d=>{const o=d.data();if(o.type!=='vendor'&&String(o.name||'').trim())DIR[d.id.slice(3)]=o})}catch(x){}}
  async function saveMe(img){const c=col();if(!c)return;ME={kind:'sig',img,at:Date.now()};try{await c.doc('sig_me').set(ME)}catch(x){fail()}}
  async function dropMe(){const c=col();ME=null;if(c)try{await c.doc('sig_me').delete()}catch(x){fail()}}
  async function saveDir(pv,name,img){const c=col();if(!c)return;HELD[pv]={kind:'sig',pv,name,img,at:Date.now(),ok:true};try{await c.doc('sig_d_'+pv).set(HELD[pv])}catch(x){fail()}}
  async function dropDir(pv){const c=col();delete HELD[pv];if(c)try{await c.doc('sig_d_'+pv).delete()}catch(x){fail()}}
  const fail=()=>{if(typeof toast==='function')toast('Couldn’t save to your account. Check your connection.')};
  const redraw=()=>{try{if(typeof render==='function'&&window.GroveShell&&GroveShell.handle&&GroveShell.handle())render()}catch(x){}};

  // ---------- who may place what on this production
  // The production's Director, as People lists them: linked to my People & Vendors, or the same name.
  function heldFor(h){if(!h||!h.isOwner()||!Object.keys(HELD).length)return null;let L=[];try{L=GrovePeople.all()}catch(x){return null}
    const dirs=L.filter(p=>p&&p.kind==='crew'&&(p.roles||[]).some(r=>holds(r.title,'Director')));
    for(const p of dirs){if(p.pv&&p.pvBy===uid()&&HELD[p.pv])return HELD[p.pv]}
    for(const p of dirs){const s=Object.values(HELD).find(o=>norm(o.name)&&norm(o.name)===norm(p.name));if(s)return s}
    return null}
  // role: 'Producer' | 'Director'. Returns {img} for my own, {img, for} for a director's I hold, or null.
  function can(role,h){h=h||(window.GroveShell&&GroveShell.handle&&GroveShell.handle());if(!h||!loaded())return null;const m=h.member&&h.member();const r=m?String(m.r||''):'';
    if(role==='Producer')return ME&&asProd(h)?{img:ME.img}:null;
    if(role==='Director'){if(ME&&holds(r,'Director'))return {img:ME.img};const s=heldFor(h);return s?{img:s.img,for:s.name}:null}
    // her answer (Dec 21, 3:50 AM): the 1st AD can sign the DPR on screen with their own saved signature (signing off still needs Director + Producer)
    if(role==='1st AD')return ME&&GrovePeople.is1stAD(r)?{img:ME.img}:null;
    return null}
  // what a new mark looks like on a record
  const mark=c=>Object.assign({img:c.img,at:Date.now(),by:uid()},c.for?{for:c.for}:{});
  // may I place one over what's there? (blank, or the Director putting their own over one placed for them)
  const open2=(role,cur,h)=>{const c=can(role,h);if(!c)return null;if(!cur)return c;if(cur.for&&!c.for&&cur.by!==uid())return c;return null};
  const date=at=>at?new Date(at).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'}):'';

  // ---------- pictures
  // a drawn or uploaded picture → ink only, cropped, on nothing, small but never below legible
  const MAXW=520,MAXH=180;
  function crop(cv){const w=cv.width,h=cv.height,x=cv.getContext('2d');const d=x.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>40){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}
    if(x1<0||(x1-x0<6&&y1-y0<6))return null;const p=6;x0=Math.max(0,x0-p);y0=Math.max(0,y0-p);x1=Math.min(w-1,x1+p);y1=Math.min(h-1,y1+p);
    const cw=x1-x0+1,ch=y1-y0+1;const k=Math.min(1,MAXW/cw,MAXH/ch);const o=document.createElement('canvas');o.width=Math.max(1,Math.round(cw*k));o.height=Math.max(1,Math.round(ch*k));
    const ox=o.getContext('2d');ox.imageSmoothingQuality='high';ox.drawImage(cv,x0,y0,cw,ch,0,0,o.width,o.height);return o.toDataURL('image/png')}
  // a photo or scan: the paper is dropped (judged against the paper around each spot, so shadows don't matter)
  function lift(img){const k=Math.min(1,1400/Math.max(img.naturalWidth||img.width,img.naturalHeight||img.height));const w=Math.max(1,Math.round((img.naturalWidth||img.width)*k)),h=Math.max(1,Math.round((img.naturalHeight||img.height)*k));
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.drawImage(img,0,0,w,h);const I=x.getImageData(0,0,w,h),d=I.data;
    let clear=0;for(let i=3;i<d.length;i+=4)if(d[i]<250)clear++;
    if(clear>w*h*0.05){x.putImageData(I,0,0);return crop(cv)}                                   // already on nothing: keep it as it is
    const B=24,bw=Math.ceil(w/B),bh=Math.ceil(h/B);const mx=new Float32Array(bw*bh);
    const L=new Float32Array(w*h);for(let i=0,p=0;i<d.length;i+=4,p++)L[p]=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const b=((j/B)|0)*bw+((i/B)|0);if(L[j*w+i]>mx[b])mx[b]=L[j*w+i]}
    const sm=new Float32Array(bw*bh);for(let j=0;j<bh;j++)for(let i=0;i<bw;i++){let s=0,m=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const jj=j+a,ii=i+b;if(jj<0||ii<0||jj>=bh||ii>=bw)continue;s=Math.max(s,mx[jj*bw+ii]);m++}sm[j*bw+i]=s}
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const fx=Math.min(bw-1,Math.max(0,i/B-0.5)),fy=Math.min(bh-1,Math.max(0,j/B-0.5));const i0=fx|0,j0=fy|0,i1=Math.min(bw-1,i0+1),j1=Math.min(bh-1,j0+1),tx=fx-i0,ty=fy-j0;
      const bg=(sm[j0*bw+i0]*(1-tx)+sm[j0*bw+i1]*tx)*(1-ty)+(sm[j1*bw+i0]*(1-tx)+sm[j1*bw+i1]*tx)*ty;const p=(j*w+i)*4;const dk=bg-L[j*w+i];let al=(dk-bg*0.12)/(bg*0.28);al=al<0?0:al>1?1:al;
      if(al>0){for(let c=0;c<3;c++){const v=(d[p+c]-(1-al)*bg)/al;d[p+c]=v<0?0:v>255?255:v}}d[p+3]=Math.round(al*255)}
    x.putImageData(I,0,0);return crop(cv)}
  const readImg=file=>new Promise((res,rej)=>{if(!file||!/^image\/(png|jpe?g)$/i.test(file.type||'')&&!/\.(png|jpe?g)$/i.test(file.name||''))return rej(new Error('type'));const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>{URL.revokeObjectURL(u);res(im)};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('read'))};im.src=u});

  // ---------- "My signature" (account menu)
  // ed = what is being made right now: null | {who:'me'|'dir', pv, how:'draw'|'up', strokes:[[x,y]…], up:dataURL, ok}
  let ed=null,dirOpen=false;
  const PW=500,PH=170;
  function paint(){const cv=document.getElementById('gsPad');if(!cv||!ed)return;const r=window.devicePixelRatio||1;if(cv.width!==PW*2){cv.width=PW*2;cv.height=PH*2}const x=cv.getContext('2d');x.setTransform(2,0,0,2,0,0);x.clearRect(0,0,PW,PH);
    x.lineCap='round';x.lineJoin='round';x.strokeStyle='#111';x.fillStyle='#111';x.lineWidth=2.6;
    for(const s of ed.strokes){if(s.length===1){x.beginPath();x.arc(s[0][0],s[0][1],1.5,0,Math.PI*2);x.fill();continue}
      x.beginPath();x.moveTo(s[0][0],s[0][1]);for(let i=1;i<s.length-1;i++){const mx=(s[i][0]+s[i+1][0])/2,my=(s[i][1]+s[i+1][1])/2;x.quadraticCurveTo(s[i][0],s[i][1],mx,my)}const l=s[s.length-1];x.lineTo(l[0],l[1]);x.stroke()}}
  const inked=()=>!!ed&&(ed.how==='draw'?ed.strokes.length>0:!!ed.up);
  const ready=()=>inked()&&(ed.who==='me'||ed.who==='ip'||(!!ed.pv&&ed.ok));
  function sync(){const b=document.getElementById('gsSave');if(b)b.disabled=!ready();const c=document.getElementById('gsClear');if(c)c.disabled=!(ed&&ed.strokes.length)}
  // drawing listens on the document, so a redraw or the pointer leaving the pad never drops a stroke
  let cur=null;
  function down(ev){const cv=ev.target.closest&&ev.target.closest('#gsPad');if(!cv||!ed||ed.how!=='draw'||(ev.button!=null&&ev.button>0))return;ev.preventDefault();const b=cv.getBoundingClientRect();
    cur=[[(ev.clientX-b.left)*PW/b.width,(ev.clientY-b.top)*PH/b.height]];ed.strokes.push(cur);paint();sync()}
  function move(ev){if(!cur)return;const cv=document.getElementById('gsPad');if(!cv)return;const b=cv.getBoundingClientRect();const p=[(ev.clientX-b.left)*PW/b.width,(ev.clientY-b.top)*PH/b.height];const l=cur[cur.length-1];if(Math.abs(p[0]-l[0])+Math.abs(p[1]-l[1])<0.8)return;cur.push(p);paint()}
  function up(){cur=null}
  document.addEventListener('pointerdown',down,true);document.addEventListener('pointermove',move,true);document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);

  const css=`.gs h2{font:600 26px "EB Garamond",serif;margin:0 0 12px}
.gs-box{border:1.5px solid #111;background:#fff;height:112px;display:flex;align-items:center;justify-content:center;padding:10px;box-sizing:border-box}
.gs-box img{max-width:100%;max-height:100%;display:block}
.gs-row{display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap}.gs-row .sp{margin-left:auto;display:flex;gap:8px}
.gs .btn{padding:5px 12px;font-size:12px;cursor:pointer}.gs .btn:disabled{opacity:.4;cursor:default}
.gs-seg{display:inline-flex;border:1.5px solid #111}.gs-seg button{border:0;background:#fff;color:#111;font:700 12px Lato,sans-serif;padding:5px 14px;cursor:pointer}.gs-seg button.on{background:#111;color:#fff}
.gs-pad{display:block;width:100%;aspect-ratio:${PW}/${PH};border:1.5px solid #111;background:#fff linear-gradient(#111,#111) no-repeat 6% 78%/88% 1px;touch-action:none;cursor:crosshair;box-sizing:border-box;margin-top:8px}
.gs-drop{margin-top:8px;border:1.5px dashed #111;height:112px;display:flex;align-items:center;justify-content:center;font:700 12.5px Lato,sans-serif;color:#111;cursor:pointer;background:#fff;width:100%;box-sizing:border-box}.gs-drop.dr{background:#fbe9dc}
.gs-dir{margin-top:18px;border-top:1.5px solid #111;padding-top:10px}.gs-dir>summary{font:700 13px Lato,sans-serif;cursor:pointer;color:#111}
.gs-held{display:grid;grid-template-columns:1fr 150px auto;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #111}.gs-held b{font:700 13px Lato,sans-serif;color:#111}.gs-held .im{height:44px;display:flex;align-items:center}.gs-held img{max-width:100%;max-height:44px}.gs-held .bt{display:flex;gap:6px}
.gs-new{margin-top:10px}.gs-new select{font:inherit;font-size:13px;padding:5px 8px;border:1.5px solid #111;background:#fff;color:#111;width:100%;box-sizing:border-box;margin-bottom:8px}
.gs-ok{display:flex;gap:7px;align-items:center;font:700 12.5px Lato,sans-serif;color:#111;margin-top:8px;cursor:pointer}.gs-ok input{accent-color:#bd5103;margin:0;width:14px;height:14px}
.gs-none{font:400 12.5px Lato,sans-serif;color:#111;padding:8px 0}.gs-none a{color:#bd5103;font-weight:700;cursor:pointer;text-decoration:underline}`;
  function editor(){const d=ed.how==='draw';
    return `<div class="gs-seg" role="tablist"><button class="${d?'on':''}" onclick="GroveSign.how('draw')">Draw</button><button class="${d?'':'on'}" onclick="GroveSign.how('up')">Upload</button></div>
      ${d?`<canvas class="gs-pad" id="gsPad" aria-label="Draw the signature here"></canvas>`
        :ed.up?`<div class="gs-box" style="margin-top:8px"><img src="${ed.up}" alt="Signature"></div>`
        :`<button class="gs-drop" id="gsDrop" onclick="GroveSign.choose()" ondragover="event.preventDefault();this.classList.add('dr')" ondragleave="this.classList.remove('dr')" ondrop="event.preventDefault();this.classList.remove('dr');GroveSign.file(event.dataTransfer.files[0])">Drop a photo here, or choose a file</button>`}`}
  function buttons(back){const d=ed.how==='draw';return `<div class="gs-row">${d?`<button class="btn" id="gsClear" onclick="GroveSign.clear()">Clear</button>`:ed.up?`<button class="btn" onclick="GroveSign.choose()">Choose another</button>`:''}<span class="sp">${back?`<button class="btn" onclick="GroveSign.cancel()">Cancel</button>`:''}<button class="btn or" id="gsSave" onclick="GroveSign.save()">Save</button></span></div>`}
  function html(){const held=Object.values(HELD).sort((a,b)=>String(a.name).localeCompare(String(b.name)));const edMe=ed&&ed.who==='me',edD=ed&&ed.who==='dir';
    let me='';
    if(edMe)me=editor()+buttons(!!ME||false);
    else if(ME)me=`<div class="gs-box"><img src="${ME.img}" alt="My signature"></div><div class="gs-row"><button class="btn" onclick="GroveSign.edit('me')">Replace</button><button class="btn" onclick="GroveSign.remove('me',this)">Remove</button></div>`;
    else me=`<div class="gs-row" style="margin-top:0"><button class="btn" onclick="GroveSign.edit('me')">+ Add</button></div>`;
    let dir=held.map(o=>edD&&ed.pv===o.pv&&ed.rep?'':`<div class="gs-held"><b>${e(o.name)}</b><span class="im"><img src="${o.img}" alt="${e(o.name)}’s signature"></span><span class="bt"><button class="btn" onclick="GroveSign.edit('dir','${e(o.pv)}')">Replace</button><button class="btn" onclick="GroveSign.remove('${e(o.pv)}',this)">Remove</button></span></div>`).join('');
    if(edD){const free=Object.entries(DIR||{}).filter(([id])=>!HELD[id]).sort((a,b)=>String(a[1].name).localeCompare(String(b[1].name)));const nm=ed.pv?(ed.rep?(HELD[ed.pv]||{}).name:((DIR||{})[ed.pv]||{}).name)||'':'';
      if(!ed.rep&&!free.length)dir+=`<div class="gs-none">${Object.keys(DIR||{}).length?'Everyone in People &amp; Vendors has one.':`Add the director to <a onclick="GroveSign.toPV()">People &amp; Vendors</a> first.`}</div><div class="gs-row"><span class="sp"><button class="btn" onclick="GroveSign.cancel()">Cancel</button></span></div>`;
      else dir+=`<div class="gs-new">${ed.rep?`<div class="gs-held" style="grid-template-columns:1fr;border:0;padding-top:0"><b>${e(nm)}</b></div>`:`<select id="gsWho" aria-label="Whose signature" onchange="GroveSign.who(this.value)"><option value="">Choose from People &amp; Vendors</option>${free.map(([id,o])=>`<option value="${e(id)}" ${ed.pv===id?'selected':''}>${e(o.name)}</option>`).join('')}</select>`}
        ${editor()}<label class="gs-ok"><input type="checkbox" id="gsOk" ${ed.ok?'checked':''} ${ed.pv?'':'disabled'} onchange="GroveSign.ok(this.checked)"> Saved with ${nm?e(nm)+'’s':'their'} OK</label>${buttons(true)}</div>`}
    else dir+=`<div class="gs-row"${held.length?'':' style="margin-top:6px"'}><button class="btn" onclick="GroveSign.edit('dir')">+ Add</button></div>`;
    return `<div class="gs"><h2>My Signature</h2>${me}
      <details class="gs-dir" ${dirOpen||edD?'open':''} ontoggle="GroveSign.dirTog(this.open)"><summary>A Director’s Signature</summary>${dir}</details>
      <div class="mf"><button class="btn or" onclick="GroveSign.done()">Done</button></div></div>`}
  function draw(){let b=document.querySelector('#mdl .mbox');if(!b||!b.querySelector('.gs')){if(typeof modal!=='function')return;b=modal('')}
    if(!document.getElementById('gsCss')){const s=document.createElement('style');s.id='gsCss';s.textContent=css;document.head.appendChild(s)}
    const sy=b.scrollTop;b.innerHTML=html();b.scrollTop=sy;paint();sync()}
  const fresh=(who,pv)=>({who,pv:pv||'',rep:!!pv,how:'draw',strokes:[],up:null,ok:false});
  let pickEl=null;
  function dirName(h){let L=[];try{L=GrovePeople.all()}catch(x){return ''}const p=L.find(p=>p&&p.kind==='crew'&&(p.roles||[]).some(r=>holds(r.title,'Director')));return p?p.name||'':''}
  // the production's person in a role, as People lists them ('Director', '1st AD')
  function roleName(role){let L=[];try{L=GrovePeople.all()}catch(x){return ''}const is=t=>role==='1st AD'?GrovePeople.AD1.test(t):holds(t,'Director');const p=L.find(p=>p&&p.kind==='crew'&&(p.roles||[]).some(r=>is(String(r.title||'').trim())));return p?p.name||'':''}
  let ipCb=null;
  function ipDraw(){const b=document.querySelector('#mdl .mbox');if(!b)return;b.innerHTML=`<div class="gs"><h2>${e(ed.label)}</h2><canvas class="gs-pad" id="gsPad" aria-label="Sign here"></canvas>
      <div class="gs-row"><button class="btn" id="gsClear" disabled onclick="GroveSign.clear()">Clear</button><span class="sp"><button class="btn" onclick="GroveSign.ipCancel()">Cancel</button><button class="btn or" id="gsSave" disabled onclick="GroveSign.ipPlace()">Place</button></span></div></div>`;paint()}
  const api={
    load,loaded,can,holds,asProd,open2,mark,date,heldFor,dirName,roleName,
    // the Director signs in person on an owner's computer: drawn here, placed once on this one report, saved nowhere
    inPerson(role,name,cb){const h=window.GroveShell&&GroveShell.handle&&GroveShell.handle();if(!h||!h.isOwner()||typeof modal!=='function')return;if(!document.getElementById('gsCss')){const s=document.createElement('style');s.id='gsCss';s.textContent=css;document.head.appendChild(s)}ipCb=cb;
      ed={who:'ip',how:'draw',strokes:[],ok:true,label:`${role} signs${name?' · '+name:''}`};modal('<div class="gs"></div>');ipDraw()},
    ipCancel(){ed=null;ipCb=null;if(typeof closeModal==='function')closeModal()},
    ipPlace(){const cv=document.getElementById('gsPad');const img=cv?crop(cv):null;if(!img)return;const cb=ipCb,nm=ed&&ed.label;ed=null;ipCb=null;if(typeof closeModal==='function')closeModal();if(cb)cb(img)},
    mine:()=>ME,held:()=>HELD,
    async open(){document.querySelectorAll('.gtop .menu,#ghMenu').forEach(m=>m.hidden=true);if(typeof modal!=='function')return;modal(`<div class="gs"><h2 style="font:600 26px 'EB Garamond',serif;margin:0 0 12px">My Signature</h2></div>`);
      await load();ed=ME?null:fresh('me');dirOpen=Object.keys(HELD).length>0;if(document.querySelector('#mdl .gs'))draw()},
    edit(who,pv){ed=fresh(who,pv);if(who==='dir'){dirOpen=true;if(!DIR){loadDir().then(()=>{if(ed&&ed.who==='dir'&&document.querySelector('#mdl .gs'))draw()});DIR=DIR||{}}else loadDir().then(()=>{if(ed&&ed.who==='dir'&&!inked()&&document.querySelector('#mdl .gs'))draw()})}draw()},
    cancel(){ed=null;draw()},
    how(k){if(!ed||ed.how===k)return;ed.how=k;draw()},
    clear(){if(!ed)return;ed.strokes=[];cur=null;paint();sync()},
    who(v){if(!ed)return;ed.pv=v;ed.ok=false;draw()},
    ok(v){if(!ed)return;ed.ok=!!v;sync()},
    choose(){if(!pickEl){pickEl=document.createElement('input');pickEl.type='file';pickEl.accept='image/png,image/jpeg';pickEl.id='gsFile';pickEl.style.display='none';document.body.appendChild(pickEl);pickEl.onchange=()=>{const f=pickEl.files[0];pickEl.value='';api.file(f)}}pickEl.click()},
    async file(f){if(!f||!ed)return;const mine=ed;try{const im=await readImg(f);const u=lift(im);if(ed!==mine)return;if(!u){if(typeof toast==='function')toast('No signature found in that picture');return}ed.up=u;ed.how='up';draw()}
      catch(x){if(typeof toast==='function')toast(x&&x.message==='type'?'Choose a PNG or JPG picture':'That picture could not be opened')}},
    async save(){if(!ready())return;const E=ed;let img=E.up;if(E.how==='draw'){const cv=document.getElementById('gsPad');img=cv?crop(cv):null}if(!img)return;
      ed=null;if(E.who==='me'){ME={kind:'sig',img,at:Date.now()};draw();await saveMe(img)}
      else{const name=E.rep?(HELD[E.pv]||{}).name:((DIR||{})[E.pv]||{}).name;if(!name){ed=E;return}HELD[E.pv]={kind:'sig',pv:E.pv,name,img,at:Date.now(),ok:true};dirOpen=true;draw();await saveDir(E.pv,name,img)}
      redraw()},
    async remove(k,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove? Click again';return}
      if(k==='me'){ME=null;ed=null;draw();await dropMe()}else{delete HELD[k];if(ed&&ed.pv===k)ed=null;draw();await dropDir(k)}redraw()},
    dirTog(o){dirOpen=!!o},
    async toPV(){ed=null;closeModal();try{if(window.GroveHome&&!GroveHome.shown()&&window.GroveShell)await GroveShell.home();if(window.GroveHome)GroveHome.tab('pv')}catch(x){}},
    done(){ed=null;cur=null;closeModal()},
    // tests
    _lift:lift,_crop:crop};
  window.GroveSign=api;
  // a different person signed in on this device: nothing of the last person's stays in memory
  const watch=()=>{if(window.CFAccount&&CFAccount.onChange)CFAccount.onChange(()=>{if(uid()!==loadedFor){ME=null;HELD={};DIR=null;loadedFor=null;loadP=null;ed=null;if(uid())load().then(redraw)}}).catch(()=>{})};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
})();
