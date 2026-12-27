/* The Grove · Storyboard (agreed Dec 11, 8:51–9:07 AM; mock design/storyboard/mock.html; her answers 11:27 + 11:30 AM).
   One tool in Development and Pre-Production. Pages: Moodboard · Storyboard · Animatic · Key Frames · Print.
   Records (area 'sb'):
     sb        {sc:{<scene>:{st:''|'dr'|'rv'|'ap', due:'YYYY-MM-DD', nob:bool, ord:[panelId], fp}}, kf:[{id, p|m|img, cap}],
                cats:[name], an:{film:audioId, sc:{<scene>:audioId}}}
     sbp~<id>  a panel {id, sc, cap, arrow, len (sec, 3), cam ('', in, out, l, r, u, d), layers (grove-sbdraw.js), img, v, num, at, by}
               num = its number once the scene is Approved or sent to the Shot List ("3", later inserts "3A")
     sbh~<id>  earlier drawings of a panel {v:[{at, by, img (small picture), layers, arrow}]}, newest first, 12 kept
     sbi~<id>  a picture {u, w, h, at}: the panel picture is sbi~p_<panel id>; uploads, moodboard images, key frames
     sbm~<id>  a moodboard item {id, img, cap, tags:[], cat, at}
     sba~<id>  a scratch track {name, dur, mime, k (pieces), peaks, at}; the sound itself sits in the record's parts and is
               fetched only when the animatic plays (so opening a production never downloads it)
   Panels linked to shots: shot.bd = [panelId] on the Shot List (the shot's board thumbnails). Deleting either side never
   deletes the other. Scene due dates feed the Production Timeline; "Boards approved" ticks itself there.
   Camera specs live only in the Shot List. The animatic plays on the site only and never feeds the Schedule. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  const D=()=>window.GroveSBDraw;
  const SC=()=>typeof S!=='undefined'?S:null;
  const isTool=()=>!!(window.GroveBoard&&GroveBoard.tool()==='sb');
  const canEd=h=>{h=h||H();return !!h&&(h.isOwner()||h.canEdit(['sb']))};
  const canSeq=()=>{const h=H();return !!h&&(h.isOwner()||h.canEdit(['seq']))};
  
  const noEdit=()=>toast('You can view the storyboard, not change it');
  const pref=(k,d)=>{try{const v=localStorage.getItem('g.sb.'+k);return v==null?d:JSON.parse(v)}catch(x){return d}};
  const setPref=(k,v)=>{try{localStorage.setItem('g.sb.'+k,JSON.stringify(v))}catch(x){}};
  const ST=[['','Not started'],['dr','Drafting'],['rv','Review'],['ap','Approved']];
  const CAM=[['','None'],['in','Push in'],['out','Pull out'],['l','Pan left'],['r','Pan right'],['u','Tilt up'],['d','Tilt down']];
  const LET=i=>i<26?String.fromCharCode(65+i):String.fromCharCode(64+Math.floor(i/26))+String.fromCharCode(65+i%26);
  const letIdx=s=>s.length===1?s.charCodeAt(0)-65:(s.charCodeAt(0)-64)*26+(s.charCodeAt(1)-65);
  const mmss=s=>{s=Math.max(0,Math.round(+s||0));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};

  // ---------- the production's aspect ratio (Production settings)
  const ar=h=>{h=h||H();const v=+(((h&&h.doc&&h.doc.settings)||{}).ar||0);return v>0.5&&v<4?v:1.78};

  // ---------- records
  function base(h){h=h||H();const r=h&&h.get('sb');const o=Object.assign({sc:{},kf:[],cats:[],an:{}},r&&r.d?clone(r.d):{});o.an=Object.assign({film:'',sc:{}},o.an||{});o.an.sc=o.an.sc||{};return o}
  function putBase(o){const h=H();if(!h)return false;return h.put('sb',{t:'sb',ar:'sb',w:['sb'],d:o})}
  function mutB(fn,quiet){if(!canEd())return noEdit();const o=base();if(fn(o)===false)return;putBase(o);if(!quiet)render()}
  const P=(id,h)=>{h=h||H();const r=h&&h.get('sbp~'+id);return r&&r.d?r.d:null};
  function putP(p){const h=H();if(!h)return false;p.up=Date.now();return h.put('sbp~'+p.id,{t:'sbp',ar:'sb',w:['sb'],d:p})}
  const allP=h=>{h=h||H();return h?h.all('sbp').map(r=>r.d).filter(Boolean):[]};
  const ent=(B,k)=>{B.sc[k]=B.sc[k]||{st:'',ord:[]};B.sc[k].ord=B.sc[k].ord||[];if(SC()&&S[k])B.sc[k].fp=fp(S[k]);return B.sc[k]};
  const fp=s=>[s.ie,s.set,s.dn,String(s.syn||'').slice(0,60)].join('|').toUpperCase();

  // ---------- pictures (sbi~)
  const urls=new Map();
  function src(id){const h=H();const r=h&&h.get('sbi~'+id);if(!r||!r.d||!r.d.u)return '';const c=urls.get(id);if(c&&c.at===r.d.at)return c.url;
    try{const [m,b]=r.d.u.split(',');const mime=(m.match(/data:([^;]+)/)||[])[1]||'image/jpeg';const bin=atob(b);const u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
      const url=URL.createObjectURL(new Blob([u8],{type:mime}));if(c)URL.revokeObjectURL(c.url);urls.set(id,{at:r.d.at,url});return url}catch(x){return r.d.u}}
  const hasImg=id=>{const h=H();const r=id&&h&&h.get('sbi~'+id);return !!(r&&r.d&&r.d.u)};
  function putImg(o,id){const h=H();id=id||'i'+nid();h.put('sbi~'+id,{t:'sbi',ar:'sb',w:['sb'],d:{u:o.u,w:o.w,h:o.h,n:String(o.n||'').slice(0,120),at:Date.now()}});return id}
  function dropImg(id){const h=H();if(h&&id&&h.get('sbi~'+id))h.remove('sbi~'+id);const c=urls.get(id);if(c){URL.revokeObjectURL(c.url);urls.delete(id)}}
  function fill(root){(root||document).querySelectorAll('img[data-sbi]').forEach(im=>{const s=src(im.dataset.sbi);if(s&&im.getAttribute('src')!==s)im.src=s})}
  async function shrinkFile(f){const o=await GroveImg.shrink(f,'photo');if(!o)return null;o.n=f.name;return o}
  const natural=(x,y)=>String(x.name).localeCompare(String(y.name),undefined,{numeric:true,sensitivity:'base'});
  const imgOnly=fs=>[...(fs||[])].filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|gif|webp|heic|heif|bmp)$/i.test(f.name));

  // ---------- scenes and their panels
  const hasSc=k=>!!(SC()&&S[k]&&!S[k].cut);
  function sceneKeys(){return Object.keys(SC()||{}).filter(hasSc).sort(typeof scCmp==='function'?scCmp:undefined)}
  function panelsRaw(k,h){return allP(h).filter(p=>String(p.sc)===String(k))}
  function panels(k,B){B=B||base();const ord=((B.sc[k]||{}).ord)||[];const L=panelsRaw(k);const by=new Map(L.map(p=>[p.id,p]));const out=[];
    for(const id of ord)if(by.has(id)){out.push(by.get(id));by.delete(id)}
    return out.concat([...by.values()].sort((x,y)=>(x.at||0)-(y.at||0)))}
  const omitted=()=>allP().filter(p=>!hasSc(p.sc));
  const locked=(k,B)=>{B=B||base();return (B.sc[k]||{}).st==='ap'||panelsRaw(k).some(p=>p.num)};
  function labels(k,B){B=B||base();const ps=panels(k,B);const out={};if(!locked(k,B)){ps.forEach((p,i)=>out[p.id]=`${k}-${i+1}`);return out}
    let n=0,li=-1;for(const p of ps){if(p.num){out[p.id]=`${k}-${p.num}`;const m=/^(\d+)([A-Z]*)$/.exec(p.num);if(m){n=+m[1];li=m[2]?letIdx(m[2]):-1}}else{li++;out[p.id]=`${k}-${n}${LET(li)}`}}return out}
  const label=p=>p?(hasSc(p.sc)?labels(p.sc)[p.id]:`${p.sc}-${p.num||'?'}`)||'':'';
  // approved or sent: every panel keeps the number it has now, so a panel added later becomes 12-3A
  function lock(k){const L=labels(k);for(const p of panelsRaw(k))if(!p.num){const q=clone(p);q.num=String(L[p.id]||'').slice(String(k).length+1);if(q.num)putP(q)}}
  function unlockIfFree(k){if(panelsRaw(k).some(p=>shotsOf(p.id).length))return;for(const p of panelsRaw(k))if(p.num){const q=clone(p);delete q.num;putP(q)}}
  const SH=()=>(typeof SEQ!=='undefined'&&SEQ&&SEQ.shots)||{};
  const shotsOf=pid=>Object.values(SH()).filter(x=>(x.bd||[]).includes(pid));
  const shotName=x=>`${shotNm(x)}`;
  const slug=k=>{const s=(SC()||{})[k]||{};return [s.set,s.ie,s.dn].filter(Boolean).join(' · ')};

  // a scene renumbered in the script takes its boards with it (matched by heading and synopsis); a scene that's gone
  // leaves its panels in the Omitted group, never deleted
  function reconcile(){if(!canEd()||!SC())return;const B=base();let ch=false;const byFp={};
    for(const k of sceneKeys()){const f=fp(S[k]);(byFp[f]=byFp[f]||[]).push(k)}
    for(const k of Object.keys(B.sc)){const x=B.sc[k];if(hasSc(k)){const f=fp(S[k]);if(x.fp!==f){x.fp=f;ch=true}continue}
      const c=((x.fp&&byFp[x.fp])||[]).filter(k2=>!B.sc[k2]&&!panelsRaw(k2).length);if(c.length!==1)continue;const k2=c[0];
      B.sc[k2]=x;delete B.sc[k];if(B.an.sc[k]){B.an.sc[k2]=B.an.sc[k];delete B.an.sc[k]}for(const p of panelsRaw(k)){const q=clone(p);q.sc=k2;putP(q)}ch=true}
    if(ch)putBase(B)}

  // ---------- page state
  let sel=new Set(),sbEdit=null,focus=null,menuSc=null,busyUp={},collapsed=null,dragIds=null,kfDrag=null,moodSel=new Set(),moodTag='',moodMenu=null;
  const colKey=()=>{const h=H();return 'col.'+(h?h.id:'x')};
  const isCol=k=>{if(!collapsed)collapsed=new Set(pref(colKey(),[]));return collapsed.has(String(k))};
  function setCol(k,v){if(!collapsed)collapsed=new Set(pref(colKey(),[]));v?collapsed.add(String(k)):collapsed.delete(String(k));setPref(colKey(),[...collapsed]);render()}
  const SZ=()=>pref('size','M');

  // ---------- writing panels
  function newPanel(k,after,B){const h=H();const p={id:'p'+nid(),sc:String(k),cap:'',arrow:null,len:3,cam:'',layers:D().blankLayers(),img:'',v:0,at:Date.now(),by:(CFAccount.user()||{}).uid||''};
    const x=ent(B,k);if(after&&x.ord.includes(after))x.ord.splice(x.ord.indexOf(after)+1,0,p.id);else{const have=panels(k,B).map(q=>q.id);x.ord=have.concat(p.id)}
    if(!x.st)x.st='dr';return p}
  async function savePic(p){delete p.stale;const cv=await D().flatten(p,ar(),{max:1200});const u=D().jpeg(cv);putImg({u,w:cv.width,h:cv.height},'p_'+p.id);p.img='p_'+p.id;p.v=Date.now();putP(p)}
  function addBlank(k){if(!canEd())return noEdit();const B=base();const p=newPanel(k,null,B);putP(p);putBase(B);openEd(p.id)}
  async function upload(k,files,after){if(!canEd())return noEdit();const fs=imgOnly(files).sort(natural);if(!fs.length){toast('Choose images (JPG, PNG, WebP)');return}
    busyUp[k]=(busyUp[k]||0)+fs.length;render();let prev=after||null;
    for(const f of fs){let o=null;try{o=await shrinkFile(f)}catch(x){}busyUp[k]--;if(!o){render();continue}const id=putImg(o);const im=await D().loadImg(id);
      const B=base();const p=newPanel(k,prev,B);const {w,h}=D().size(ar());if(im){p.layers.find(l=>l.k==='sketch').ops=[{k:'img',id,r:D().cover(im,w,h)}]}
      putBase(B);await savePic(p);prev=p.id;render()}
    busyUp[k]=0;render();H().flush()}
  function pickFiles(cb,multi,accept){const i=document.createElement('input');i.type='file';i.accept=accept||'image/*';i.multiple=multi!==false;i.onchange=()=>cb(i.files);i.click()}
  function delPanels(ids){if(!canEd())return noEdit();const h=H();const B=base();for(const id of ids){const p=P(id);if(!p)continue;h.remove('sbp~'+id);dropImg('p_'+id);if(h.get('sbh~'+id))h.remove('sbh~'+id);
      const x=B.sc[p.sc];if(x)x.ord=(x.ord||[]).filter(q=>q!==id);B.kf=B.kf.filter(f=>f.p!==id);
      if(canSeq())for(const s of shotsOf(id))s.bd=s.bd.filter(q=>q!==id);sel.delete(id)}
    putBase(B);if(sbEdit&&ids.includes(sbEdit))closeEd(true);if(canSeq()){render();if(typeof saveNow==='function')saveNow()}else render()}
  async function dupPanel(id,open){if(!canEd())return noEdit();const p=P(id);if(!p)return;const B=base();const q=newPanel(p.sc,id,B);Object.assign(q,clone(p),{id:q.id,at:Date.now(),img:''});delete q.num;
    const r=H().get('sbi~p_'+id);if(r&&r.d){putImg(r.d,'p_'+q.id);q.img='p_'+q.id;q.v=Date.now()}putP(q);putBase(B);if(open)openEd(q.id);else render();return q.id}
  function move(id,dir){if(!canEd())return noEdit();const p=P(id);if(!p)return;mutB(B=>{const x=ent(B,p.sc);const ids=panels(p.sc,B).map(q=>q.id);const i=ids.indexOf(id),j=i+dir;if(i<0||j<0||j>=ids.length)return false;[ids[i],ids[j]]=[ids[j],ids[i]];x.ord=ids})}
  function reorder(k,ids,before,after){mutB(B=>{const x=ent(B,k);let L=panels(k,B).map(q=>q.id).filter(q=>!ids.includes(q));let at=before?L.indexOf(before):after?L.indexOf(after)+1:L.length;if(at<0)at=L.length;L.splice(at,0,...ids);x.ord=L})}
  function toScene(id,k){if(!canEd())return noEdit();const p=P(id);if(!p)return;const q=clone(p);const B=base();const o=B.sc[p.sc];if(o)o.ord=(o.ord||[]).filter(x=>x!==id);q.sc=String(k);delete q.num;const x=ent(B,k);x.ord=panels(k,B).map(z=>z.id).concat(id);if(!x.st)x.st='dr';putP(q);putBase(B);
    // a shot of the scene it left no longer shows it (SP61); a shot of the same scene's other part keeps it
    {const L=canSeq()?Object.values(SH()).filter(y=>(y.bd||[]).includes(id)&&scBase(y.sc)!==scBase(k)):[];for(const y of L)y.bd=y.bd.filter(z=>z!==id);if(L.length)toast(`Taken off ${L.map(shotName).join(', ')}`)}
    render()}
  function setStatus(k,v){mutB(B=>{const x=ent(B,k);const was=x.st;x.st=v;if(v==='ap')setTimeout(()=>lock(k),0);else if(was==='ap')setTimeout(()=>unlockIfFree(k),0)})}

  // =================================================================== Storyboard (the boards grid)
  function summary(){const B=base();const ks=sceneKeys();let ap=0,rv=0,n=0;for(const k of ks){const x=B.sc[k]||{};if(x.nob)continue;const c=panelsRaw(k).length;n+=c;if(x.st==='ap')ap++;if(x.st==='rv')rv++}
    return `${ks.length} scene${ks.length===1?'':'s'} · ${ap} approved · ${rv} in review · ${n} panel${n===1?'':'s'}`}
  function boardsHTML(o){o=o||{};const B=base();const ks=sceneKeys();const ed=canEd();const z=SZ();const side=o.side;
    const head=`<div class="ph1 sb-h1"><h1>Storyboard</h1>${side?'':`<span class="sb-sum">${e(summary())}</span>`}${side&&window.GroveSplit?GroveSplit.head('Storyboard',side):''}
      ${side?'':`<span class="sb-hr"><span class="sb-seg" role="group" aria-label="Panel size">${['S','M','L'].map(s=>`<button type="button" class="${z===s?'on':''}" aria-pressed="${z===s}" onclick="GroveSB.size('${s}')">${s}</button>`).join('')}</span>
      <button type="button" class="btn" onclick="GroveSB.colAll(${ks.every(isCol)?0:1})">${ks.length&&ks.every(isCol)?'Expand all':'Collapse all'}</button>${window.GroveSplit?GroveSplit.head('Storyboard',null):''}</span>`}</div>`;
    if(!ks.length&&!omitted().length)return head+`<div class="hempty">Link a script in <a onclick="GroveTeam.settings('script')">Production Settings</a></div>`;
    let h=head+`<div class="sb-wrap sz-${z}${side?' sb-side':''}">`;
    for(const k of ks){const x=B.sc[k]||{};const ps=panels(k,B);const s=S[k];const col=isCol(k)||x.nob;const L=labels(k,B);
      const stSw=`<span class="sb-st" role="group" aria-label="Status of Sc ${e(k)}">${ST.map(([v,n])=>`<button type="button" class="${(x.st||'')===v?'on':''} ${v==='ap'&&(x.st||'')===v?'ap':''}" aria-pressed="${(x.st||'')===v}" ${ed?`onclick="GroveSB.status(${a(k)},'${v}')"`:'disabled'}>${n}</button>`).join('')}</span>`;
      const due=x.due?`<label class="sb-due"><span>Due</span><input type="date" value="${e(x.due)}" ${ed?`onchange="GroveSB.due(${a(k)},this.value)"`:'disabled'} aria-label="Boards due for Sc ${e(k)}"></label>`:ed?`<button type="button" class="sb-bb" onclick="GroveSB.due(${a(k)},'+')">+ Due date</button>`:'';
      h+=`<section class="sb-sc${x.nob?' nob':''}" data-sc="${e(k)}"><div class="sb-bar">${x.nob||!ps.length?'<span class="sb-tw"></span>':`<button type="button" class="sb-tw" aria-expanded="${!col}" aria-label="${col?'Show':'Hide'} Sc ${e(k)}" onclick="GroveSB.col(${a(k)})">${col?'▸':'▾'}</button>`}
        <b class="sb-slug">Sc ${e(k)} · ${e(slug(k))}${s.e8!=null?` · ${e(pages(s.e8))} pg`:''}</b>
        ${x.nob?`<span class="sb-tag">No boards</span>${ed?`<button type="button" class="sb-bb" onclick="GroveSB.nob(${a(k)},false)">Board this scene</button>`:''}`:
          `${side?'':stSw+due}<span class="sb-n">${busyUp[k]?`Adding ${busyUp[k]}…`:`${ps.length} panel${ps.length===1?'':'s'}`}</span>${ed&&!side?`<button type="button" class="sb-bb" onclick="GroveSB.add(${a(k)})">+ Panel</button><button type="button" class="sb-bb" onclick="GroveSB.upload(${a(k)})">Upload</button>`:''}
          ${side?'':`<span class="sb-mw"><button type="button" class="sb-bb" aria-label="More for Sc ${e(k)}" aria-expanded="${menuSc===String(k)}" onclick="event.stopPropagation();GroveSB.menu(${a(k)})">⋯</button>${menuSc===String(k)?`<span class="sb-menu" role="menu">
            ${ps.length?`<button type="button" role="menuitem" onclick="GroveSB.selScene(${a(k)})">Select every panel</button>`:''}${ps.length&&canSeq()?`<button type="button" role="menuitem" onclick="GroveSB.selScene(${a(k)});GroveSB.send()">Send the scene to the Shot List</button>`:''}
            ${ed?`<button type="button" role="menuitem" onclick="GroveSB.nob(${a(k)},true)">No boards for this scene</button>`:''}</span>`:''}</span>`}`}</div>`;
      if(!col&&ps.length)h+=`<div class="sb-grid" data-sc="${e(k)}">${ps.map(p=>card(p,L[p.id],o)).join('')}${ed&&!side?`<button type="button" class="sb-add" onclick="GroveSB.add(${a(k)})"><span>+</span>Draw or drop images</button>`:''}${!ps.length&&side?'<div class="sb-none">No panels yet</div>':''}</div>`;
      h+=`</section>`}
    const om=omitted();if(om.length){const col=isCol('$om');
      h+=`<section class="sb-sc sb-om"><div class="sb-bar"><button type="button" class="sb-tw" aria-expanded="${!col}" onclick="GroveSB.col('$om')">${col?'▸':'▾'}</button><b class="sb-slug">Omitted · ${om.length} panel${om.length===1?'':'s'}</b><span class="sb-n">${e([...new Set(om.map(p=>'Sc '+p.sc))].join(', '))}</span></div>
        ${col?'':`<div class="sb-grid">${om.map(p=>card(p,label(p),Object.assign({om:true},o))).join('')}</div>`}</section>`}
    h+=`</div>`;
    if(sel.size&&!side)h+=selBar();
    return h}
  function card(p,lab,o){const S0=shotsOf(p.id);const on=sel.has(p.id);const ed=canEd();const ks=o.om?sceneKeys():null;
    return `<div class="sb-card${on?' sel':''}${focus===p.id?' foc':''}" data-pid="${p.id}" data-cm="sbp:${p.id}" ${ed||o.side?'draggable="true"':''}>
      <div class="sb-pic" style="aspect-ratio:${ar()}"><div role="button" tabindex="0" class="sb-open" aria-label="Open panel ${e(lab)}" onclick="GroveSB.cardClick('${p.id}',event)" ondblclick="GroveSB.edit('${p.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();GroveSB.cardClick('${p.id}',event)}">${p.img?`<img data-sbi="${e(p.img)}" alt="" draggable="false">`:''}</div>
        <label class="sb-ck" title="Select"><input type="checkbox" ${on?'checked':''} onchange="GroveSB.pick('${p.id}',this.checked,event)" aria-label="Select panel ${e(lab)}"></label></div>
      <div class="sb-meta"><b>${e(lab)}</b><span class="sb-chips">${S0.map(x=>`<button type="button" class="sb-chip" onclick="GroveSB.openShot('${x.id}')" aria-label="Shot ${e(shotName(x))}">${e(shotName(x))}</button>`).join('')}</span></div>
      ${p.cap?`<div class="sb-cap">${e(p.cap)}</div>`:''}
      ${o.om&&ed?`<select class="sb-mv" aria-label="Move to a scene" onchange="if(this.value)GroveSB.toScene('${p.id}',this.value)"><option value="">Move to a scene…</option>${ks.map(k=>`<option value="${e(k)}">Sc ${e(k)}</option>`).join('')}</select>`:''}</div>`}
  function selBar(){const ids=[...sel].filter(id=>P(id));if(!ids.length){sel.clear();return ''}const scs=[...new Set(ids.map(id=>P(id).sc))];const ed=canEd();
    return `<div class="sb-selbar" role="region" aria-label="Selected panels"><b>${ids.length} panel${ids.length===1?'':'s'} selected</b><span>${e(scs.map(k=>'Sc '+k).join(', '))}</span>
      ${canSeq()&&scs.every(hasSc)?`<button type="button" class="btn or" onclick="GroveSB.send()">Send to Shot List</button>`:''}${ed?`<button type="button" class="btn" onclick="GroveSB.toKF()">Add to Key Frames</button><button type="button" class="btn" onclick="GroveSB.dupSel()">Duplicate</button><button type="button" class="btn" onclick="if(this.dataset.ok){GroveSB.delSel()}else{this.dataset.ok=1;this.textContent='Confirm delete'}">Delete</button>`:''}<button type="button" class="btn" onclick="GroveSB.clear()">Clear</button></div>`}

  // =================================================================== the panel (full page inside the tool)
  let restored=false,edEl=null,saveT=0,openSt=null,openPic=null,histOpen=null,pending=false;
  const edKey=()=>{const h=H();return 'edit.'+(h?h.id:'x')};
  function openEd(id){const p=P(id);if(!p)return;if(sbEdit&&sbEdit!==id)closeEd();sbEdit=id;setPref(edKey(),id);focus=null;histOpen=null;if(!isTool()){GroveShell.tool('sb','Storyboard');return}if(page!=='Storyboard'){page='Storyboard'}render();window.scrollTo(0,0);main.scrollTop=0}
  function closeEd(gone,keep){if(!keep)setPref(edKey(),null);clearTimeout(saveT);if(!gone&&sbEdit){flushSave();pushHist()}if(D())D().destroy();edEl=null;sbEdit=null;openSt=null;openPic=null;histOpen=null}
  function flushSave(){clearTimeout(saveT);if(!sbEdit||!D().dirty())return;const st=D().state();if(!st)return;const p=P(sbEdit);if(!p)return;const q=clone(p);q.layers=st.layers;q.arrow=st.arrow;D().clean();savePic(q)}
  function saveSoon(){clearTimeout(saveT);saveT=setTimeout(flushSave,900)}
  // earlier drawings: when the panel is left after a change, the drawing as it was when opened is kept
  function pushHist(){if(!openSt||!sbEdit)return;const p=P(sbEdit);if(!p)return;if(!(openSt.layers||[]).some(l=>(l.ops||[]).length)&&!openSt.arrow)return;const now=JSON.stringify({l:p.layers,a:p.arrow||null});if(now===JSON.stringify({l:openSt.layers,a:openSt.arrow||null}))return;
    const id=sbEdit,st=openSt,pic=openPic;openSt=null;(async()=>{const h=H();let img=pic;try{if(!img){const cv=await D().flatten(st,ar(),{max:360});img=D().jpeg(cv,90000)}}catch(x){}
      const r=h.get('sbh~'+id);const v=(r&&r.d&&r.d.v)||[];v.unshift({at:st.at||Date.now(),by:st.by||'',img,layers:st.layers,arrow:st.arrow||null});h.put('sbh~'+id,{t:'sbh',ar:'sb',w:['sb'],d:{v:v.slice(0,12)}})})()}
  function edTop(p){const ps=panels(p.sc);const i=ps.findIndex(q=>q.id===p.id);const L=labels(p.sc);const pv=ps[i-1],nx=ps[i+1];const ed=canEd();
    return `<button type="button" class="btn" onclick="GroveSB.back()">← Back to Storyboard</button><h1>Panel ${e(L[p.id]||label(p))}</h1><span class="sbe-sl">Sc ${e(p.sc)} · ${e(slug(p.sc))}</span>
      <span class="sbe-tr">${pv?`<button type="button" class="btn" onclick="GroveSB.edit('${pv.id}')">← ${e(L[pv.id])}</button>`:''}${nx?`<button type="button" class="btn" onclick="GroveSB.edit('${nx.id}')">${e(L[nx.id])} →</button>`:''}
      ${ed?`<button type="button" class="btn" onclick="GroveSB.dup('${p.id}',1)">⌘D Duplicate</button><button type="button" class="btn" onclick="GroveSB.uploadInstead()">Upload instead</button>`:''}</span>`}
  function edRightHTML(p){const ed=canEd();const st=D().state()||{layers:p.layers,arrow:p.arrow};const am=st.arrow?st.arrow.k:'none';const S0=shotsOf(p.id);
    const hr=H().get('sbh~'+p.id);const V=(hr&&hr.d&&hr.d.v)||[];const n=window.GroveSB_cm?GroveSB_cm(p.id):0;const ED=D().cur();
    const when=t=>new Date(t).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
    return `<div class="sbe-s"><h3>Caption</h3><input class="sbe-in" value="${e(p.cap||'')}" placeholder="Action or a line of dialogue" ${ed?'':'disabled'} oninput="GroveSB.cap(this.value)" aria-label="Caption"></div>
      <div class="sbe-s"><h3>Movement Arrow</h3><span class="sb-seg">${[['none','None'],['subj','Subject'],['cam','Camera']].map(([k,l])=>`<button type="button" class="${am===k?'on':''}" aria-pressed="${am===k}" ${ed?`onclick="GroveSB.arrow('${k}')"`:'disabled'}>${l}</button>`).join('')}</span></div>
      ${ED?`<div class="sbe-s"><h3>Layers</h3>${ED.layers.slice().reverse().map(l=>{const i=ED.layers.indexOf(l);const nm=D().LAYERS[i][1];return `<div class="sbe-ly${ED.act===i?' on':''}"><label class="sbe-eye" title="Show or hide"><input type="checkbox" ${l.vis!==false?'checked':''} onchange="GroveSBDraw.layerSet(${i},'vis',this.checked)" aria-label="Show ${nm}"></label>
        <button type="button" class="sbe-ln" ${i===0?'':`onclick="GroveSBDraw.layerSet(${i},'act');GroveSB.edRight()"`} aria-pressed="${ED.act===i}">${nm}</button><input type="range" min="0" max="100" value="${Math.round((l.op==null?1:l.op)*100)}" aria-label="${nm} opacity" onchange="GroveSBDraw.layerSet(${i},'op',this.value/100)"></div>`}).join('')}</div>`:''}
      <div class="sbe-s"><h3>Linked Shot</h3>${S0.length?`<div class="sbe-shots">${S0.map(x=>`<button type="button" class="sb-chip" onclick="GroveSB.openShot('${x.id}')">${e(shotName(x))}</button>`).join('')}<button type="button" class="btn sm" onclick="GroveSB.openShot('${S0[0].id}')">Open in Shot List</button></div>`:canSeq()?`<button type="button" class="btn sm" onclick="GroveSB.sendOne('${p.id}')">Send to Shot List</button>`:'<div>None</div>'}</div>
      ${ed?`<div class="sbe-s"><h3>Order</h3><span class="sb-seg"><button type="button" onclick="GroveSB.move('${p.id}',-1)">Move earlier</button><button type="button" onclick="GroveSB.move('${p.id}',1)">Move later</button></span></div>`:''}
      <div class="sbe-s"><h3>Earlier Drawings</h3>${V.length?`<div class="sbe-hist"><button type="button" class="${histOpen==null?'on':''}" onclick="GroveSB.hist(null)"><img data-sbi="${e(p.img||'')}" alt=""><span>Now</span></button>${V.map((v,i)=>`<button type="button" class="${histOpen===i?'on':''}" onclick="GroveSB.hist(${i})"><img src="${e(v.img||'')}" alt=""><span>${e(when(v.at))}</span></button>`).join('')}</div>
        ${histOpen!=null&&V[histOpen]&&ed?`<button type="button" class="btn sm" onclick="GroveSB.restore(${histOpen})">Restore this one</button>`:''}`:'<div>None yet</div>'}</div>
      <div class="sbe-s"><button type="button" class="btn" onclick="GroveSB.comments('${p.id}')">Comments${n?` · ${n}`:''}</button></div>
      ${ed?`<div class="sbe-s"><button type="button" class="btn danger" onclick="if(this.dataset.ok){GroveSB.delOne('${p.id}')}else{this.dataset.ok=1;this.textContent='Confirm: delete this panel'}">Delete this panel</button></div>`:''}`}
  function edHTML(){const p=P(sbEdit);if(!p){sbEdit=null;return null}
    const fresh=!edEl||edEl.dataset.id!==p.id;
    if(fresh){if(D())D().destroy();edEl=document.createElement('div');edEl.className='sbe';edEl.dataset.id=p.id;edEl.innerHTML=`<div class="sbe-top"></div><div class="sbe-body"><div class="sbe-draw"></div><aside class="sbe-r" aria-label="Panel"></aside></div>`;
      openSt={layers:clone(p.layers||D().blankLayers()),arrow:p.arrow?clone(p.arrow):null,at:p.v||p.at,by:p.by};openPic=p.img&&hasImg(p.img)?(H().get('sbi~'+p.img).d.u):null;
      if(openPic&&openPic.length>120000){openPic=null}
      const host=edEl.querySelector('.sbe-draw');
      if(canEd()){D().mount(host,{panel:p,ar:ar(),onion:onionSrc(p),save:()=>saveSoon()});if(p.stale){const q=clone(p);delete q.stale;savePic(q)}}
      else host.innerHTML=`<div class="sbe-view"><div class="sbe-vf" style="aspect-ratio:${ar()}">${p.img?`<img data-sbi="${e(p.img)}" alt="">`:''}</div></div>`}
    // redrawn only when something on them changed (a save coming back must not swap a button mid-click)
    const t=edEl.querySelector('.sbe-top');const th=edTop(p);if(t._h!==th){t.innerHTML=th;t._h=th}
    const r=edEl.querySelector('.sbe-r');if(!r.contains(document.activeElement)||fresh){const rh=edRightHTML(p);if(r._h!==rh){r.innerHTML=rh;r._h=rh}}
    return edEl}
  function onionSrc(p){const ps=panels(p.sc);const i=ps.findIndex(q=>q.id===p.id);const pv=ps[i-1];return pv&&pv.img?src(pv.img):''}
  function edRight(){if(!edEl)return;const p=P(sbEdit);if(!p)return;const r=edEl.querySelector('.sbe-r');const rh=edRightHTML(p);if(r._h!==rh){r.innerHTML=rh;r._h=rh}fill(r)}
  let capT=0;function setCap(v){const p=P(sbEdit);if(!p||!canEd())return;clearTimeout(capT);capT=setTimeout(()=>{const q=clone(P(sbEdit)||p);q.cap=String(v).slice(0,300);putP(q)},500)}
  function setArrow(k){if(!canEd())return;const ED=D().cur();if(!ED)return;if(k==='none'){if(ED.arrow){const st=D().state();st.arrow=null;D().setState(st)}edRight();return}ED.am=k;D().tool('arrow');edRight()}
  function photoPick(){const h=H();const scout=h&&h.canSee('loc')?h.all('img').filter(r=>r.d&&r.d.k==='scout'&&r.d.u):[];
    const take=async o=>{const id=putImg(o);await D().placeImage(id,'photo')};
    if(!scout.length){pickFiles(async fs=>{const f=fs&&fs[0];if(!f)return;const o=await shrinkFile(f);if(o)take(o)},false);return}
    const b=modal(`<div class="sb-pk"><h2>Photo Underneath</h2><div class="sb-pkg">${scout.map(r=>`<button type="button" onclick="GroveSB._scout('${r.id}')"><img data-img="${e(r.id.slice(4))}" alt=""></button>`).join('')}</div>
      <div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="closeModal();GroveSB._photoFile()">Upload a photo</button></div></div>`);b.classList.add('sb-pkbox');if(window.GroveImg)GroveImg.fill(b)}
  function hist(i){histOpen=i;edRight();if(i==null)return;const r=H().get('sbh~'+sbEdit);const v=r&&r.d&&r.d.v[i];if(!v)return;
    const b=modal(`<div class="sb-hv"><h2>Earlier drawing · ${e(new Date(v.at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}</h2><div class="sb-hvf" style="aspect-ratio:${ar()}"><img src="${e(v.img||'')}" alt=""></div>
      <div class="mf"><button class="btn" onclick="closeModal()">Close</button>${canEd()?`<button class="btn or" onclick="closeModal();GroveSB.restore(${i})">Restore this one</button>`:''}</div></div>`);b.classList.add('sb-hvbox')}
  function restore(i){const r=H().get('sbh~'+sbEdit);const v=r&&r.d&&r.d.v[i];if(!v||!canEd())return;D().setState({layers:clone(v.layers),arrow:v.arrow?clone(v.arrow):null});histOpen=null;edRight()}

  // =================================================================== Send to Shot List
  let SND=null;
  function sendOpen(ids){if(!canSeq()){toast('Sending needs edit access to the Shot List');return}ids=(ids||[...sel]).filter(id=>P(id)&&hasSc(P(id).sc));if(!ids.length)return;
    const order=[];for(const k of sceneKeys()){const L=panels(k).map(p=>p.id);for(const id of L)if(ids.includes(id))order.push(id)}
    SND={lines:order.map(id=>({sc:P(id).sc,ids:[id],on:!shotsOf(id).length}))};sendDraw()}
  function sendDraw(){if(!SND)return;const lt={};const used={};for(const k in SH()){}/* the same letters seqNextShot gives: one run of letters for a scene and all its parts */const nextFor=sc=>{const b=scBase(sc);used[b]=used[b]||new Set(Object.values(SH()).filter(x=>scBase(x.sc)===b).map(x=>x.sh).concat(window.GroveRev?GroveRev.letters(sc):[]));const l=nextShotLetter(used[b]);used[b].add(l);return l};
    SND.lines.forEach((l,i)=>{if(l.on)lt[i]=nextFor(l.sc)});const n=SND.lines.filter(l=>l.on).length;const np=SND.lines.reduce((s,l)=>s+l.ids.length,0);const scs=[...new Set(SND.lines.map(l=>l.sc))];
    const act=l=>l.ids.map(id=>(P(id)||{}).cap).filter(Boolean).join('; ');
    const inner=`<div class="sb-snd"><h2>Send to Shot List · ${e(scs.map(k=>'Sc '+k).join(', '))}</h2><div class="sb-sub">${np} panel${np===1?'':'s'} → ${n} new shot${n===1?'':'s'}</div>
      <table class="sb-st2"><thead><tr><th></th><th>Panels</th><th>New Shot</th><th>Action On Screen</th><th></th></tr></thead><tbody>${SND.lines.map((l,i)=>{const was=l.ids.flatMap(id=>shotsOf(id)).map(shotName);
        return `<tr class="${l.on?'':'off'}"><td><input type="checkbox" ${l.on?'checked':''} aria-label="Make this shot" onchange="GroveSB._sndTick(${i},this.checked)"></td><td><div class="sb-sth">${l.ids.map(id=>{const p=P(id);return `<span style="aspect-ratio:${ar()}">${p&&p.img?`<img data-sbi="${e(p.img)}" alt="">`:''}</span>`}).join('')}</div><b class="sb-stl">${e(l.ids.map(id=>label(P(id))).join(' + '))}${l.ids.length>1?' · grouped':''}</b></td>
          <td><b>${l.on?e(scBase(l.sc)+lt[i]):'—'}</b></td><td>${e(act(l))}</td><td>${was.length?`Already shot ${e([...new Set(was)].join(', '))}`:''}</td></tr>`}).join('')}</tbody></table>
      <div class="mf"><button class="btn" onclick="GroveSB._sndGroup()">Group into one shot</button><button class="btn" onclick="GroveSB._sndSplit()">One panel = one shot</button><span style="flex:1"></span><button class="btn" onclick="GroveSB._sndClose()">Cancel</button><button class="btn or" ${n?'':'disabled'} onclick="GroveSB._sndGo()">Create ${n} shot${n===1?'':'s'}</button></div></div>`;
    const m=document.getElementById('mdl');if(m&&m.querySelector('.sb-snd'))m.querySelector('.mbox').innerHTML=inner;else{const b=modal(inner);b.classList.add('sb-sndbox')}fill(document.getElementById('mdl'))}
  function sndGroup(){const on=SND.lines.filter(l=>l.on);if(on.length<2)return;const by={};const out=[];for(const l of SND.lines){if(!l.on){out.push(l);continue}const g=by[l.sc];if(g){g.ids.push(...l.ids)}else{const n={sc:l.sc,ids:l.ids.slice(),on:true};by[l.sc]=n;out.push(n)}}SND.lines=out;sendDraw()}
  function sndSplit(){SND.lines=SND.lines.flatMap(l=>l.ids.map(id=>({sc:l.sc,ids:[id],on:l.on})));sendDraw()}
  function sndGo(){if(!SND||!canSeq())return;const made=[];const scs=new Set();
    for(const l of SND.lines){if(!l.on)continue;const id=seqId();const act=l.ids.map(x=>(P(x)||{}).cap).filter(Boolean).join('; ');
      SEQ.shots[id]={id,sc:String(l.sc),sh:seqNextShot(l.sc),type:[],lens:'',rig:'',mv:[],light:'',act,cast:[],dn:[],blk:null,reh:null,tk:null,reset:'Normal',ov:null,notes:'',bd:l.ids.slice()};made.push(id);scs.add(String(l.sc))}
    SND=null;closeModal();sel.clear();scs.forEach(k=>lock(k));render();if(typeof saveNow==='function')saveNow();
    if(made.length)toast(`${made.length} shot${made.length===1?'':'s'} added: ${made.map(id=>shotName(SEQ.shots[id])).join(', ')}`)}
  // linking from a split (drop panels on a shot) or the shot panel
  function linkTo(shotId,ids){if(!canSeq())return;const x=SH()[shotId];if(!x)return;x.bd=[...new Set((x.bd||[]).concat(ids))];lock(String(x.sc));render();if(typeof saveNow==='function')saveNow()}
  function unlinkFrom(shotId,pid){if(!canSeq())return;const x=SH()[shotId];if(!x||!x.bd)return;x.bd=x.bd.filter(q=>q!==pid);render()}
  function newShotFrom(sc,ids){if(!canSeq())return;ids=ids.filter(id=>P(id)&&String(P(id).sc)===String(sc));if(!ids.length){toast('Drop panels from the same scene');return}
    const id=seqId();SEQ.shots[id]={id,sc:String(sc),sh:seqNextShot(sc),type:[],lens:'',rig:'',mv:[],light:'',act:ids.map(x=>P(x).cap).filter(Boolean).join('; '),cast:[],dn:[],blk:null,reh:null,tk:null,reset:'Normal',ov:null,notes:'',bd:ids};
    seqSel=id;lock(String(sc));render();if(typeof saveNow==='function')saveNow()}

  // the Shot List's Boards column and the shot panel's Boards row
  function thumbs(x,n){const L=(x.bd||[]).map(id=>P(id)).filter(Boolean);if(!L.length)return '';const more=L.length-n;
    return `<span class="sb-th">${L.slice(0,n).map(p=>`<span style="aspect-ratio:${ar()}" title="${e(label(p))}">${p.img?`<img data-sbi="${e(p.img)}" alt="">`:''}</span>`).join('')}${more>0?`<i>+${more}</i>`:''}</span>`}
  const anyBd=()=>Object.values(SH()).some(x=>(x.bd||[]).some(id=>P(id)));
  function shotSec(x){const h=H();if(!h||!h.canSee('sb'))return '';const L=(x.bd||[]).map(id=>P(id)).filter(Boolean);const free=panels(x.sc).filter(p=>!(x.bd||[]).includes(p.id));const ed=canSeq();
    if(!L.length&&!free.length)return '';
    return `<div class="sec"><h3>Boards</h3>${L.length?`<div class="sb-sb">${L.map(p=>`<figure><button type="button" style="aspect-ratio:${ar()}" onclick="GroveSB.edit('${p.id}')" aria-label="Open panel ${e(label(p))}">${p.img?`<img data-sbi="${e(p.img)}" alt="">`:''}</button><figcaption><b>${e(label(p))}</b>${ed?`<button type="button" onclick="GroveSB.unlink('${x.id}','${p.id}')">Unlink</button>`:''}</figcaption></figure>`).join('')}</div>`:''}
      ${ed&&free.length?`<select class="sb-addb" aria-label="Add a panel" onchange="if(this.value)GroveSB.link('${x.id}',[this.value])"><option value="">+ Add a panel from Sc ${e(x.sc)}</option>${free.map(p=>`<option value="${p.id}">${e(label(p))}${p.cap?' · '+e(p.cap.slice(0,40)):''}</option>`).join('')}</select>`:''}</div>`}
  // a drop row under each scene of the Shot List, shown while panels are dragged in a split
  function dropRow(sc,n){if(!window.GroveSplit||!GroveSplit.withSB())return '';return `<tr class="sbdrop" data-sc="${e(sc)}"><td colspan="${n}">Drop panels here for a new shot</td></tr>`}
  function marks(root){if(!root)return;const sq=typeof seqSel!=='undefined'&&seqSel&&SH()[seqSel]?SH()[seqSel]:null;
    if(sq)(sq.bd||[]).forEach(id=>root.querySelectorAll(`.sb-card[data-pid="${id}"]`).forEach(c=>c.classList.add('hl')));
    if(focus)shotsOf(focus).forEach(x=>root.querySelectorAll(`tr[data-cm="shot:${x.id}"]`).forEach(tr=>tr.classList.add('spl-hl')))}

  // =================================================================== Moodboard
  function moods(){const h=H();return h?h.all('sbm').map(r=>r.d).filter(Boolean).sort((x,y)=>(x.at||0)-(y.at||0)):[]}
  function putM(m){H().put('sbm~'+m.id,{t:'sbm',ar:'sb',w:['sb'],d:m})}
  function moodHTML(){const B=base();const M=moods();const ed=canEd();const tags=[...new Set(M.flatMap(m=>m.tags||[]))].sort((x,y)=>x.localeCompare(y));if(moodTag&&!tags.includes(moodTag))moodTag='';
    const vis=M.filter(m=>!moodTag||(m.tags||[]).includes(moodTag));const groups=B.cats.map(c=>[c,vis.filter(m=>m.cat===c)]);const un=vis.filter(m=>!m.cat||!B.cats.includes(m.cat));
    let h=`<div class="ph1 sb-h1"><h1>Moodboard</h1><span class="sb-sum">${M.length} image${M.length===1?'':'s'}</span><span class="sb-hr">${ed?`<button type="button" class="btn" onclick="GroveSB.catAdd()">+ Category</button><button type="button" class="btn or" onclick="GroveSB.moodUp('')">Upload</button>`:''}</span></div>`;
    if(tags.length)h+=`<div class="sb-tags" role="group" aria-label="Show by label"><button type="button" class="${moodTag?'':'on'}" onclick="GroveSB.moodTag('')">All</button>${tags.map(t=>`<button type="button" class="${moodTag===t?'on':''}" onclick="GroveSB.moodTag(${a(t)})">${e(t)}</button>`).join('')}</div>`;
    if(!M.length)return h+(ed?`<button type="button" class="sb-drop0" data-mcat="" onclick="GroveSB.moodUp('')"><span>+</span>Drop images here, or upload</button>`:'<div class="hempty">No images yet.</div>');
    const grp=(c,L,key)=>{const col=isCol('$m:'+key);return `<section class="sb-sc sb-mg" data-mcat="${e(c)}"><div class="sb-bar"><button type="button" class="sb-tw" aria-expanded="${!col}" onclick="GroveSB.col(${a('$m:'+key)})">${col?'▸':'▾'}</button>
      ${c&&ed?`<input class="sb-catn" value="${e(c)}" aria-label="Category name" onchange="GroveSB.catRen(${a(c)},this.value)">`:`<b class="sb-slug">${c?e(c):'No Category'}</b>`}<span class="sb-n">${L.length}</span>
      ${ed?`<button type="button" class="sb-bb" onclick="GroveSB.moodUp(${a(c)})">Upload</button>${c?`<button type="button" class="sb-bb" onclick="if(this.dataset.ok){GroveSB.catDel(${a(c)})}else{this.dataset.ok=1;this.textContent='Confirm: remove category'}">Remove category</button>`:''}`:''}</div>
      ${col?'':`<div class="sb-grid sb-mgrid">${L.map(m=>moodCard(m,B)).join('')}</div>`}</section>`};
    h+=`<div class="sb-wrap sz-${SZ()}">${groups.map(([c,L],i)=>grp(c,L,c)).join('')}${un.length||!B.cats.length?grp('',un,''):''}</div>`;
    if(moodSel.size)h+=`<div class="sb-selbar"><b>${moodSel.size} selected</b>${ed?`<button type="button" class="btn or" onclick="GroveSB.moodKF()">Add to Key Frames</button>${B.cats.length?`<select aria-label="Move to category" onchange="GroveSB.moodCat(null,this.value)"><option value="">Move to…</option><option value="$none">No Category</option>${B.cats.map(c=>`<option>${e(c)}</option>`).join('')}</select>`:''}<button type="button" class="btn" onclick="if(this.dataset.ok){GroveSB.moodDel()}else{this.dataset.ok=1;this.textContent='Confirm remove'}">Remove</button>`:''}<button type="button" class="btn" onclick="GroveSB.moodClear()">Clear</button></div>`;
    return h}
  function moodCard(m,B){const ed=canEd();const on=moodSel.has(m.id);const all=[...new Set(moods().flatMap(x=>x.tags||[]))];
    return `<div class="sb-card sb-mc${on?' sel':''}"><div class="sb-pic sb-mpic"><button type="button" class="sb-open" aria-label="View" onclick="GroveSB.moodView('${m.id}')">${m.img?`<img data-sbi="${e(m.img)}" alt="">`:''}</button><label class="sb-ck"><input type="checkbox" ${on?'checked':''} onchange="GroveSB.moodPick('${m.id}',this.checked)" aria-label="Select"></label></div>
      ${ed?`<input class="sb-mcap" value="${e(m.cap||'')}" placeholder="Caption" aria-label="Caption" onchange="GroveSB.moodSet('${m.id}','cap',this.value)">`:m.cap?`<div class="sb-cap">${e(m.cap)}</div>`:''}
      <div class="sb-mtags">${(m.tags||[]).map((t,i)=>`<span class="sb-tg">${e(t)}${ed?`<button type="button" aria-label="Remove ${e(t)}" onclick="GroveSB.moodTagDel('${m.id}',${i})">✕</button>`:''}</span>`).join('')}${ed?`<input class="sb-tgin" list="sbTagL" placeholder="+ Label" aria-label="Add a label" onkeydown="if(event.key==='Enter'&&this.value.trim()){GroveSB.moodTagAdd('${m.id}',this.value)}" onchange="if(this.value.trim())GroveSB.moodTagAdd('${m.id}',this.value)">`:''}</div>
      ${ed&&B.cats.length?`<select class="sb-mv" aria-label="Category" onchange="GroveSB.moodCat('${m.id}',this.value)"><option value="$none" ${!m.cat?'selected':''}>No Category</option>${B.cats.map(c=>`<option ${m.cat===c?'selected':''}>${e(c)}</option>`).join('')}</select>`:''}
      ${all.length?`<datalist id="sbTagL">${all.map(t=>`<option value="${e(t)}">`).join('')}</datalist>`:''}</div>`}
  async function moodUp(cat,files){if(!canEd())return noEdit();if(!files){pickFiles(fs=>moodUp(cat,fs));return}const fs=imgOnly(files).sort(natural);if(!fs.length)return;
    busyUp['$m']=fs.length;toast(`Adding ${fs.length} image${fs.length===1?'':'s'}…`);for(const f of fs){let o=null;try{o=await shrinkFile(f)}catch(x){}if(!o)continue;const id=putImg(o);putM({id:'m'+nid(),img:id,cap:'',tags:[],cat:cat||'',at:Date.now()});render()}busyUp['$m']=0;render();H().flush()}
  function moodSet(id,k,v){if(!canEd())return;const r=H().get('sbm~'+id);if(!r)return;const m=clone(r.d);if(k==='cap')m.cap=String(v).slice(0,200);if(k==='cat')m.cat=v==='$none'?'':v;putM(m);render()}
  function moodView(id){const r=H().get('sbm~'+id);if(!r)return;const m=r.d;const b=modal(`<div class="sb-hv"><h2>${e(m.cap||'Moodboard')}</h2><div class="sb-hvf sb-hvm"><img data-sbi="${e(m.img)}" alt=""></div><div class="mf"><button class="btn" onclick="closeModal()">Close</button></div></div>`);b.classList.add('sb-hvbox');fill(b)}

  // =================================================================== Key Frames
  function kfSrc(f){if(f.p){const p=P(f.p);return p&&p.img?p.img:''}if(f.m){const r=H().get('sbm~'+f.m);return r&&r.d?r.d.img:''}return f.img||''}
  function kfCap(f){if(f.cap)return f.cap;if(f.p){const p=P(f.p);return p?(p.cap||label(p)):''}if(f.m){const r=H().get('sbm~'+f.m);return r&&r.d?r.d.cap||'':''}return ''}
  function kfHTML(){const B=base();const ed=canEd();const L=B.kf.filter(f=>kfSrc(f));
    let h=`<div class="ph1 sb-h1"><h1>Key Frames</h1><span class="sb-sum">${L.length} frame${L.length===1?'':'s'} · pitch order</span><span class="sb-hr">${ed?`<button type="button" class="btn" onclick="GroveSB.kfUp()">Upload a frame</button>`:''}${L.length?`<button type="button" class="btn or" onclick="GroveSB.pitch()">Print pitch</button>`:''}</span></div>`;
    if(!L.length)return h+`<div class="hempty">No key frames yet.</div>`;
    return h+`<div class="sb-kf">${L.map((f,i)=>{const pid=f.p?P(f.p):null;return `<div class="sb-kfc" data-kf="${f.id}" ${ed?'draggable="true"':''}><span class="sb-kfn">${i+1}</span><div class="sb-kfp" style="aspect-ratio:${f.p?ar():'auto'}"><img data-sbi="${e(kfSrc(f))}" alt=""></div>
      ${ed?`<input class="sb-kfcap" value="${e(f.cap||'')}" placeholder="${e(kfCap(Object.assign({},f,{cap:''}))||'Title')}" aria-label="Title for frame ${i+1}" onchange="GroveSB.kfSet('${f.id}',this.value)">`:`<b class="sb-kfcap">${e(kfCap(f))}</b>`}
      <div class="sb-kfa">${pid?`<span>${e(label(pid))}</span>`:f.m?'<span>Moodboard</span>':''}${ed?`<button type="button" ${i?'':'disabled'} onclick="GroveSB.kfMove('${f.id}',-1)" aria-label="Earlier">←</button><button type="button" ${i<L.length-1?'':'disabled'} onclick="GroveSB.kfMove('${f.id}',1)" aria-label="Later">→</button><button type="button" onclick="GroveSB.kfDel('${f.id}')" aria-label="Take out of Key Frames">✕</button>`:''}</div></div>`}).join('')}</div>`}
  function addKF(items){mutB(B=>{let n=0;for(const it of items){if(B.kf.some(f=>(it.p&&f.p===it.p)||(it.m&&f.m===it.m)))continue;B.kf.push(Object.assign({id:'k'+nid(),cap:''},it));n++}if(!n){toast('Already in Key Frames');return false}toast(`${n} added to Key Frames`)})}

  // =================================================================== Animatic
  const A={range:pref('anr','film'),sc:null,t:0,play:false,last:0,raf:0,sel:null,info:false,hideEst:pref('noest',false),pxs:30};
  function animModel(){const B=base();const items=[];const scs=[];let t=0;
    for(const k of sceneKeys()){const x=B.sc[k]||{};if(x.nob)continue;const ps=panels(k,B);if(!ps.length)continue;const s0=t;const L=labels(k,B);
      for(const p of ps){const len=Math.max(0.5,+p.len||3);items.push({p,sc:k,lab:L[p.id],start:t,len});t+=len}scs.push({k,start:s0,end:t})}
    return {items,scs,total:t}}
  function rangeOf(M){if(A.range==='scene'){let s=M.scs.find(x=>x.k===A.sc)||M.scs[0];if(!s)return {a:0,b:0,scs:[],items:[]};A.sc=s.k;return {a:s.start,b:s.end,scs:[s],items:M.items.filter(i=>i.sc===s.k)}}return {a:0,b:M.total,scs:M.scs,items:M.items}}
  function animHTML(){const M=animModel();const R=rangeOf(M);const B=base();
    if(A.t<R.a||A.t>R.b)A.t=R.a;const cur=itemAt(R,A.t)||R.items[0];if(cur&&!A.sel)A.sel=cur.p.id;const selIt=R.items.find(i=>i.p.id===A.sel)||cur;
    const ed=canEd();const est=k=>{const s=S[k];return s&&s.e8!=null?pages(s.e8):''};const e8=R.scs.reduce((n,s)=>n+((S[s.k]||{}).e8||0),0);
    let h=`<div class="ph1 sb-h1"><h1>Animatic</h1><span class="sb-seg" role="group" aria-label="What plays"><button type="button" class="${A.range==='film'?'on':''}" onclick="GroveSB.an('range','film')">Whole film</button><button type="button" class="${A.range==='scene'?'on':''}" onclick="GroveSB.an('range','scene')">One scene</button></span>
      ${A.range==='scene'&&M.scs.length?`<select class="sb-ansc" aria-label="Scene" onchange="GroveSB.an('sc',this.value)">${M.scs.map(s=>`<option value="${e(s.k)}" ${s.k===A.sc?'selected':''}>Sc ${e(s.k)}</option>`).join('')}</select>`:''}
      <span class="sb-hr">${ed&&M.items.length?`<span class="sb-mw"><button type="button" class="btn" aria-expanded="${moodMenu==='trk'}" onclick="event.stopPropagation();GroveSB.trkMenu()">+ Scratch track</button>${moodMenu==='trk'?`<span class="sb-menu" role="menu"><button type="button" role="menuitem" onclick="GroveSB.trk('film')">For the whole film</button>${(A.range==='scene'?R.scs:M.scs).map(s=>`<button type="button" role="menuitem" onclick="GroveSB.trk(${a(s.k)})">For Sc ${e(s.k)}</button>`).join('')}</span>`:''}</span>`:''}</span></div>`;
    if(!M.items.length)return h+`<div class="hempty">No panels yet.</div>`;
    const tot=R.b-R.a;
    h+=`<div class="sba"><div class="sba-l"><div class="sba-v"><div class="sba-fr" style="aspect-ratio:${ar()}"><img id="sbaImg" alt=""></div><div class="sba-cap" id="sbaCap"></div>
        <div class="sba-ctl"><button type="button" aria-label="Back to the start" onclick="GroveSB.anGo('start')">⏮</button><button type="button" class="sba-pl" id="sbaPl" aria-label="${A.play?'Pause':'Play'}" onclick="GroveSB.anPlay()">${A.play?'❚❚':'▶'}</button><button type="button" aria-label="Next panel" onclick="GroveSB.anGo(1)">⏭</button>
          <span id="sbaT" class="sba-t"></span><span class="sba-sp"></span>${!A.play&&selIt?`<button type="button" class="sba-cm" onclick="GroveSB.comments('${selIt.p.id}')">Comment on ${e(selIt.lab)}</button>`:''}
          <span class="sb-mw"><button type="button" class="sba-i${A.info?' on':''}" aria-label="Keys" aria-expanded="${A.info}" onclick="event.stopPropagation();GroveSB.an('info',${!A.info})">i</button>${A.info?`<span class="sba-info" role="note"><span><b>Space</b> Play or pause</span><span><b>← →</b> Step through panels</span></span>`:''}</span></div></div>
      <div class="sba-strip" id="sbaStrip"><div class="sba-lanes" style="width:${Math.max(200,tot*A.pxs)+150}px">
        <div class="sba-ln"><span class="sba-lb">Panels</span><div class="sba-row" style="width:${tot*A.pxs}px">${R.scs.map(s=>`<span class="sba-scl" style="left:${(s.start-R.a)*A.pxs}px">Sc ${e(s.k)}</span>`).join('')}${R.items.map(i=>`<div class="sba-pn${i.p.id===A.sel?' on':''}" data-pid="${i.p.id}" style="left:${(i.start-R.a)*A.pxs}px;width:${i.len*A.pxs}px" onclick="GroveSB.anPick('${i.p.id}')">${i.p.img?`<img data-sbi="${e(i.p.img)}" alt="">`:''}<b>${e(i.lab)} · ${+i.len.toFixed(1)}s</b>${ed?`<span class="sba-h" data-h="${i.p.id}" title="Drag to change the length"></span>`:''}</div>`).join('')}<span class="sba-ph" id="sbaPh"></span></div></div>
        ${trackLanes(R,M,B)}</div></div></div>
      <div class="sba-r"><table class="sba-tb"><thead><tr><th colspan="${A.hideEst?2:3}">Running Time · Estimate</th></tr><tr><th>Sc</th><th class="r">Boards (min:sec)</th>${A.hideEst?'':'<th class="r">Script Est. (8ths)</th>'}</tr></thead><tbody>
        ${R.scs.map(s=>`<tr><td>${e(s.k)}</td><td class="r">${mmss(s.end-s.start)}</td>${A.hideEst?'':`<td class="r">${e(est(s.k))}</td>`}</tr>`).join('')}</tbody>
        <tfoot><tr><td>${A.range==='film'?'Film':'Sc '+e(A.sc)}</td><td class="r">${mmss(tot)}</td>${A.hideEst?'':`<td class="r">${e(pages(e8))}</td>`}</tr></tfoot></table>
        <label class="sba-ck"><input type="checkbox" ${A.hideEst?'':'checked'} onchange="GroveSB.an('noest',!this.checked)"> Script Est. (8ths)</label>
        ${selIt?`<div class="sba-sel"><h3>Panel ${e(selIt.lab)}</h3><div class="sba-f"><label>Length<span><input type="number" min="0.5" step="0.5" value="${+(+selIt.p.len||3).toFixed(1)}" ${ed?'':'disabled'} onchange="GroveSB.anSet('${selIt.p.id}','len',this.value)"> sec</span></label>
          <label>Camera move<select ${ed?'':'disabled'} onchange="GroveSB.anSet('${selIt.p.id}','cam',this.value)">${CAM.map(([k,n])=>`<option value="${k}" ${(selIt.p.cam||'')===k?'selected':''}>${n}</option>`).join('')}</select></label></div></div>`:''}</div></div>`;
    return h}
  function trackLanes(R,M,B){let h='';const lane=(id,lab,from,to,key)=>{const r=H().get('sba~'+id);const d=r&&r.d;if(!d)return '';const L=Math.max(0,Math.min(d.dur,to-from));
      return `<div class="sba-ln"><span class="sba-lb">${e(lab)}<small>${e(d.name||'')}</small>${canEd()?`<button type="button" aria-label="Remove ${e(lab)}" onclick="if(this.dataset.ok){GroveSB.trkDel(${a(key)})}else{this.dataset.ok=1;this.textContent='Remove?'}">✕</button>`:''}</span><div class="sba-row sba-tr" style="width:${(R.b-R.a)*A.pxs}px"><canvas data-wave="${id}" data-from="${from}" data-len="${L}" style="left:${(from-R.a)*A.pxs}px;width:${L*A.pxs}px" height="38"></canvas></div></div>`};
    for(const s of R.scs){const id=B.an.sc[s.k];if(id)h+=lane(id,`Sc ${s.k} track`,s.start,s.end,s.k)}
    if(B.an.film)h+=lane(B.an.film,'Film track',0,M.total,'film');return h}
  function waves(){document.querySelectorAll('canvas[data-wave]').forEach(c=>{const r=H().get('sba~'+c.dataset.wave);const d=r&&r.d;if(!d)return;const w=Math.max(1,Math.round(parseFloat(c.style.width)));c.width=w;const x=c.getContext('2d');x.clearRect(0,0,w,38);x.fillStyle='#111';
    const pk=d.peaks||[];const per=pk.length/(d.dur||1);const L=+c.dataset.len;for(let i=0;i<w;i+=2){const t=i/w*L;const v=pk[Math.min(pk.length-1,Math.floor(t*per))]||0;const hh=Math.max(1,v/255*34);x.fillRect(i,19-hh/2,1.4,hh)}})}
  const itemAt=(R,t)=>{let c=null;for(const i of R.items)if(i.start<=t+1e-6)c=i;return c};
  function paint(){const M=animModel();const R=rangeOf(M);const it=itemAt(R,A.t);const im=document.getElementById('sbaImg');if(!im||!it)return;
    const s=it.p.img?src(it.p.img):'';if(s&&im.getAttribute('src')!==s)im.src=s;if(!s)im.removeAttribute('src');
    const u=Math.max(0,Math.min(1,(A.t-it.start)/it.len));const k=it.p.cam||'';const z=1.18;let tf='none';
    if(k==='in')tf=`scale(${1+(z-1)*u})`;else if(k==='out')tf=`scale(${z-(z-1)*u})`;else if(k==='l')tf=`scale(1.16) translateX(${6-12*u}%)`;else if(k==='r')tf=`scale(1.16) translateX(${-6+12*u}%)`;else if(k==='u')tf=`scale(1.16) translateY(${6-12*u}%)`;else if(k==='d')tf=`scale(1.16) translateY(${-6+12*u}%)`;
    im.style.transform=tf;const c=document.getElementById('sbaCap');if(c)c.textContent=`${it.lab}${it.p.cap?' · '+it.p.cap:''}`;
    const t=document.getElementById('sbaT');if(t)t.textContent=`${mmss(A.t-R.a)} / ${mmss(R.b-R.a)} (min:sec)`;
    const ph=document.getElementById('sbaPh');if(ph)ph.style.left=((A.t-R.a)*A.pxs)+'px';
    document.querySelectorAll('.sba-pn').forEach(el=>el.classList.toggle('cur',el.dataset.pid===it.p.id))}
  // while it plays the panels are read once, until something changes
  const animNow=GroveCache.still(()=>animModel());
  function tick(now){if(!A.play)return;const M=animNow();const R=rangeOf(M);A.t+=Math.min(0.25,(now-A.last)/1000);A.last=now;if(A.t>=R.b){A.t=R.b;stop();paint();return}paint();syncAudio(M);A.raf=requestAnimationFrame(tick)}
  function play(){const M=animModel();const R=rangeOf(M);if(!R.items.length)return;if(A.t>=R.b-0.01)A.t=R.a;A.play=true;A.last=performance.now();cancelAnimationFrame(A.raf);A.raf=requestAnimationFrame(tick);const b=document.getElementById('sbaPl');if(b){b.textContent='❚❚';b.setAttribute('aria-label','Pause')}syncAudio(M,true);render()}
  function stop(){A.play=false;cancelAnimationFrame(A.raf);for(const el of AUD.values())if(el&&el.pause)el.pause();if(isTool()&&page==='Animatic')render()}
  // ---- scratch tracks: the sound is fetched once, when the animatic first plays it
  const AUD=new Map(),AUDP=new Map();
  function audio(id){if(AUD.has(id))return AUD.get(id);if(AUDP.has(id))return null;const h=H();const r=h.get('sba~'+id);if(!r||!r.d)return null;
    AUDP.set(id,(async()=>{try{const q=await CFAccount.db().collection('productions').doc(h.id).collection('rec').doc('sba~'+id).collection('parts').get();let j='';q.docs.sort((x,y)=>+x.id-+y.id).forEach(d=>j+=d.data().j);
      const bin=atob(j.split(',')[1]||'');const u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);const el=new Audio(URL.createObjectURL(new Blob([u8],{type:r.d.mime||'audio/mpeg'})));el.preload='auto';AUD.set(id,el);if(A.play)syncAudio(animModel(),true)}catch(x){AUD.set(id,null)}})());return null}
  function syncAudio(M,force){const B=base();const want=[];if(B.an.film)want.push([B.an.film,A.t,0,M.total]);for(const s of M.scs){const id=B.an.sc[s.k];if(id)want.push([id,A.t-s.start,s.start,s.end])}
    const on=new Set();for(const [id,tt,from,to] of want){const el=audio(id);if(!el)continue;on.add(id);const inside=A.t>=from&&A.t<to&&tt<(el.duration||1e9);
      if(!A.play||!inside){if(!el.paused)el.pause();continue}if(force||Math.abs(el.currentTime-tt)>0.3)try{el.currentTime=tt}catch(x){}if(el.paused)el.play().catch(()=>{})}
    for(const [id,el] of AUD)if(el&&!on.has(id)&&!el.paused)el.pause()}
  async function addTrack(key){if(!canEd())return noEdit();moodMenu=null;render();pickFiles(async fs=>{const f=fs&&fs[0];if(!f)return;if(f.size>10*1024*1024){toast('Choose a sound file under 10 MB (an m4a or mp3 export works)');return}
      toast('Adding the scratch track…');let dur=0,peaks=[];try{const ab=await f.arrayBuffer();const ac=new (window.AudioContext||window.webkitAudioContext)();const buf=await ac.decodeAudioData(ab.slice(0));dur=buf.duration;const ch=buf.getChannelData(0);const n=Math.min(4000,Math.max(50,Math.round(dur*20)));const step=Math.floor(ch.length/n)||1;
        for(let i=0;i<n;i++){let m=0;for(let j=i*step;j<(i+1)*step&&j<ch.length;j+=4)m=Math.max(m,Math.abs(ch[j]));peaks.push(Math.round(Math.min(1,m)*255))}try{ac.close()}catch(x){}}catch(x){toast('That sound file can’t be read here. Export it as m4a, mp3 or wav and try again.');return}
      const data=await new Promise(res=>{const r=new FileReader();r.onload=()=>res(r.result);r.readAsDataURL(f)});const h=H();const id='a'+nid();const N=Math.ceil(data.length/700000);
      h.put('sba~'+id,{t:'sba',ar:'sb',w:['sb'],d:{name:f.name.slice(0,120),dur,mime:f.type||'audio/mpeg',k:N,peaks,at:Date.now()}});await h.flush();
      try{const ref=CFAccount.db().collection('productions').doc(h.id).collection('rec').doc('sba~'+id);for(let k=0;k<N;k++)await ref.collection('parts').doc(String(k)).set({j:data.slice(k*700000,(k+1)*700000)})}catch(x){toast('The scratch track couldn’t be saved. Check your connection and try again.');h.remove('sba~'+id);return}
      mutB(B=>{const old=key==='film'?B.an.film:B.an.sc[key];if(old)binTrack(B,old);if(old)setTimeout(()=>{if(H().get('sba~'+old))H().remove('sba~'+old)},0);if(key==='film')B.an.film=id;else B.an.sc[key]=id})},false,'audio/*,.m4a,.mp3,.wav,.aac,.aif,.aiff')}
  /* a scratch track taken out or replaced: its sound is thrown away a day later (SP113), so Undo and a teammate mid-play still have it until
     then. an.bin = [{id, k pieces, at}]; whoever can edit and opens the Storyboard after that empties it, once, without reading it */
  function binTrack(B,id){const r=H().get('sba~'+id);if(r&&r.d)B.an.bin=(B.an.bin||[]).filter(x=>x.id!==id).concat({id,k:+r.d.k||0,at:Date.now()})}
  let emptied='';
  async function emptyBin(){const h=H();if(!h||!canEd()||emptied===h.id)return;emptied=h.id;const B0=base(),L=(B0.an.bin||[]).filter(x=>Date.now()-x.at>864e5);if(!L.length)return;const used=new Set([B0.an.film,...Object.values(B0.an.sc||{})]);const gone=[];
    for(const x of L){if(used.has(x.id)){gone.push(x.id);continue}try{const P=CFAccount.db().collection('productions').doc(h.id).collection('rec').doc('sba~'+x.id).collection('parts');for(let k=0;k<x.k;k++)await P.doc(String(k)).delete();gone.push(x.id)}catch(e){}}
    if(gone.length&&H()===h)h.quiet(()=>{const B=clone(base());B.an.bin=(B.an.bin||[]).filter(x=>!gone.includes(x.id));if(!B.an.bin.length)delete B.an.bin;putBase(B)})}
  function delTrack(key){mutB(B=>{const id=key==='film'?B.an.film:B.an.sc[key];if(!id)return false;binTrack(B,id);if(H().get('sba~'+id))H().remove('sba~'+id);const el=AUD.get(id);if(el)el.pause();AUD.delete(id);if(key==='film')B.an.film='';else delete B.an.sc[key]})}
  // dragging a panel's right edge sets its length (listeners on the document)
  let lenDrag=null;
  document.addEventListener('pointerdown',ev=>{const hd=ev.target.closest&&ev.target.closest('.sba-h');if(!hd||!canEd())return;ev.preventDefault();ev.stopPropagation();const pn=hd.parentElement;lenDrag={id:hd.dataset.h,x0:ev.clientX,w0:pn.offsetWidth,el:pn}},true);
  document.addEventListener('pointermove',ev=>{if(!lenDrag)return;const el=document.querySelector(`.sba-pn[data-pid="${lenDrag.id}"]`)||lenDrag.el;const w=Math.max(A.pxs*0.5,lenDrag.w0+ev.clientX-lenDrag.x0);const len=Math.max(0.5,Math.round(w/A.pxs*2)/2);el.style.width=(len*A.pxs)+'px';const b=el.querySelector('b');if(b)b.textContent=b.textContent.replace(/· [\d.]+s$/,`· ${len}s`);lenDrag.len=len});
  document.addEventListener('pointerup',()=>{if(!lenDrag)return;const g=lenDrag;lenDrag=null;if(g.len)anSet(g.id,'len',g.len);else api.afterDraw()});
  function anSet(id,k,v){if(!canEd())return;const p=P(id);if(!p)return;const q=clone(p);if(k==='len')q.len=Math.max(0.5,Math.round((+v||3)*2)/2);if(k==='cam')q.cam=v;putP(q);render()}
  function anGo(d){const M=animModel();const R=rangeOf(M);if(d==='start'){A.t=R.a}else{const it=itemAt(R,A.t);const i=R.items.indexOf(it);const n=R.items[Math.max(0,Math.min(R.items.length-1,i+d))];if(n){A.t=n.start;A.sel=n.p.id}}paint();if(A.play)syncAudio(M,true);else render()}
  document.addEventListener('keydown',ev=>{if(!isTool()||page!=='Animatic'||typeof PROD==='undefined'||!PROD)return;const t=ev.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;
    if(ev.key===' '){ev.preventDefault();A.play?stop():play();return}if(ev.key==='ArrowRight'){ev.preventDefault();anGo(1)}if(ev.key==='ArrowLeft'){ev.preventDefault();anGo(-1)}});

  // =================================================================== Print
  const REP=[['p3','Panels · 3 A Page','portrait'],['p6','Panels · 6 a page','portrait'],['kf','Key Frames Pitch','landscape']];
  const PR={sel:['p3'],scope:'all',sc:null,newPage:false,per:1,wm:false,pz:0.6};
  function prPanels(){const B=base();const out=[];const ks=sceneKeys();const want=PR.scope==='sel'?[...sel]:null;
    for(const k of ks){if(PR.scope==='sc'&&String(k)!==String(PR.sc))continue;if((B.sc[k]||{}).nob)continue;const L=labels(k,B);const ps=panels(k,B).filter(p=>!want||want.includes(p.id));if(ps.length)out.push({k,ps:ps.map(p=>({p,lab:L[p.id]}))})}return out}
  const lines=n=>Array.from({length:n},()=>'<i></i>').join('');
  function prSrc(){const ttl=e((PROD&&PROD.title)||'');const bw=(typeof wmCfgB==='function'?wmCfgB().bw:false);let out='';const groups=prPanels();const R=ar();
    const head=g=>`<div class="prhd sb-prh"><h1>Scene ${e(g.k)}</h1><span>${e(slug(g.k))}</span></div>`;
    const im=p=>p.img?`<img src="${src(p.img)}" alt="">`:'';
    if(PR.sel.includes('p3')&&groups.length){const iw=Math.min(4.3,2.45*R);const body=g=>head(g)+g.ps.map(({p,lab})=>`<div class="sqkeep sb-p3"><div class="sb-p3i" style="width:${iw}in;height:${(iw/R).toFixed(3)}in">${im(p)}</div><div class="sb-p3t"><b>${e(lab)}</b><div>${e(p.cap||'')}</div><div class="sb-pl">${lines(5)}</div></div></div>`).join('');
      out+=GroveHouse.wrap({t:'Storyboard'},groups.map(body).join(PR.newPage?'<div class="prbreak"></div>':''))}
    if(PR.sel.includes('p6')&&groups.length){const iw=Math.min(3.62,2.2*R);const body=g=>{let h=head(g);for(let i=0;i<g.ps.length;i+=2)h+=`<div class="sqkeep sb-p6">${g.ps.slice(i,i+2).map(({p,lab})=>`<div><div class="sb-p6i" style="width:${iw}in;height:${(iw/R).toFixed(3)}in">${im(p)}</div><b>${e(lab)}</b><div class="sb-p6c">${e(p.cap||'')}</div></div>`).join('')}</div>`;return h};
      out+=GroveHouse.wrap({t:'Storyboard'},groups.map(body).join(PR.newPage?'<div class="prbreak"></div>':''))}
    if(PR.sel.includes('kf')){const B=base();const L=B.kf.filter(f=>kfSrc(f));if(L.length){const seal=bw?'wm_closed_bw_r11.png':'wm_closed_r11.png';
      out+=`<section class="prpage landscape prcover sb-cov ${bw?'bw':''}" data-hcov="Key Frames"><div class="sb-covt"><h1>${ttl}</h1><div>Key Frames</div><div>${e(new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'}))}</div></div>${PR.wm?`<img class="prseal big" src="${seal}" alt="">`:''}</section>`;
      for(let i=0;i<L.length;i+=PR.per){const g=L.slice(i,i+PR.per);out+=GroveHouse.wrap({t:'Key Frames',land:1,norun:1},`<div class="sb-kfpg n${g.length}">${g.map(f=>`<figure><div class="sb-kfi"><img src="${src(kfSrc(f))}" alt=""></div><figcaption>${e(kfCap(f))}</figcaption></figure>`).join('')}</div>`)}}}
    const sel=REP.filter(r=>PR.sel.includes(r[0])).map(r=>[r[0],r[1]]);const only=sel.length===1?sel[0][0]:'';
    const file=typeof groveFile==='function'?(only==='kf'?groveFile('Key Frames'):groveFile('Storyboard',null,PR.scope==='sc'&&PR.sc!=null?'Sc '+PR.sc:'')):'Storyboard';
    const wm=PR.wm&&PR.sel.includes('kf');return {h:out,sel:out?sel:[],opt:{bw,prep:'',light:wm?(bw?'wm_closed_bw_r14.png':'wm_closed_r14.png'):''},file}}
  function printHTML(){const ks=sceneKeys().filter(k=>panelsRaw(k).length);if(PR.scope==='sc'&&!ks.includes(String(PR.sc)))PR.sc=ks[0]||null;if(PR.scope==='sel'&&!sel.size)PR.scope='all';const {sel:S0,file}=prSrc();
    return `<div class="ph1"><h1>Print</h1></div><div class="prwrap"><div class="prctl"><div class="sec"><h3>Reports</h3>${REP.map(([k,n,o])=>`<div class="prr"><label><input type="checkbox" ${PR.sel.includes(k)?'checked':''} onchange="GroveSB.pr('sel','${k}',this.checked)"> ${n} <small>· ${o}</small></label></div>`).join('')}</div>
      ${PR.sel.some(k=>k!=='kf')?`<div class="sec"><h3>Panels</h3><div class="f"><label>Print</label><select onchange="GroveSB.pr('scope',this.value)"><option value="all" ${PR.scope==='all'?'selected':''}>Every scene</option><option value="sc" ${PR.scope==='sc'?'selected':''}>One scene</option>${sel.size?`<option value="sel" ${PR.scope==='sel'?'selected':''}>Selected panels (${sel.size})</option>`:''}</select></div>
        ${PR.scope==='sc'?`<div class="f"><label>Scene</label><select onchange="GroveSB.pr('sc',this.value)">${ks.map(k=>`<option value="${e(k)}" ${String(PR.sc)===k?'selected':''}>Sc ${e(k)}</option>`).join('')}</select></div>`:''}
        <label class="chk"><input type="checkbox" ${PR.newPage?'checked':''} onchange="GroveSB.pr('newPage',this.checked)"> Each scene on a new page</label></div>`:''}
      ${PR.sel.includes('kf')?`<div class="sec"><h3>Key Frames Pitch</h3><div class="f"><label>Frames a page</label><select onchange="GroveSB.pr('per',+this.value)"><option value="1" ${PR.per===1?'selected':''}>1</option><option value="2" ${PR.per===2?'selected':''}>2</option></select></div><label class="chk"><input type="checkbox" ${PR.wm?'checked':''} onchange="GroveSB.pr('wm',this.checked)"> Watermark</label></div>`:''}
      <div class="sec" style="display:flex;gap:8px 16px;flex-wrap:wrap">${window.GrovePrint?GroveHouse.toggles():''}</div>
      <div class="sec prgo"><div class="why">File: <b>${e(file)}.pdf</b></div><button class="btn or" ${S0.length?'':'disabled'} onclick="GrovePrint.print(GroveSB._src)">Print or save as PDF</button></div></div>
      <div class="prprev"><div class="przoom"><span id="prCount" style="margin-right:auto"></span><button class="lnk" onclick="GroveSB.pr('pz',-.1)">−</button><span>${Math.round(PR.pz*100)}%</span><button class="lnk" onclick="GroveSB.pr('pz',.1)">+</button></div><div class="prpages" id="sbPages" style="--z:${PR.pz}">${S0.length?'':'<div class="hempty">Tick a report to see it here.</div>'}</div></div></div>`}

  // =================================================================== Production Timeline: due dates, "Boards approved"
  function boardedOn(h){const B=base(h);const scs=new Map(h.all('scene').map(r=>[String(r.d&&r.d.k),r.d&&r.d.s]));const P0=h.all('sbp').map(r=>r.d).filter(Boolean);
    return Object.keys(B.sc).filter(k=>{const s=scs.get(String(k));return s&&!s.cut&&!B.sc[k].nob&&P0.some(p=>String(p.sc)===String(k))}).map(k=>[k,B.sc[k]])}
  function approved(h){if(!h||!h.canSee('sb'))return false;const L=boardedOn(h);return L.length>0&&L.every(([k,x])=>x.st==='ap')}
  if(window.GroveTL)GroveTL.provide(h=>{if(!h.canSee('sb'))return [];const B=base(h);return Object.keys(B.sc).filter(k=>B.sc[k].due&&!B.sc[k].nob).map(k=>({name:`Boards due · Sc ${k}`,d:B.sc[k].due,stage:'pre',imp:'desk',src:'Storyboard',go:"GroveShell.tool('sb','Storyboard')"}))});

  // =================================================================== the page hook
  {const _r=render;render=function(){
    const on=typeof PROD!=='undefined'&&!!PROD&&isTool();
    if(edEl&&(!on||page!=='Storyboard'||!sbEdit))closeEd();
    // after a refresh: back on the panel that was open
    if(on&&page==='Storyboard'&&!sbEdit&&!restored){restored=true;const id=pref(edKey(),null);if(id&&P(id)){sbEdit=id}}
    _r();const w=document.querySelector('.wrap');if(w){w.classList.toggle('sb-on',on);w.classList.toggle('sb-ed',on&&page==='Storyboard'&&!!sbEdit)}
    if(!on)return;addCss();try{reconcile()}catch(x){console.error(x)}setTimeout(emptyBin,4000);
    const sy=main.scrollTop;
    if(page==='Storyboard'&&sbEdit){const el=edHTML();if(el){if(el.parentNode!==main||main.children.length!==1){main.innerHTML='';main.appendChild(el)}el.style.height=innerWidth>900?Math.max(520,main.clientHeight||innerHeight-main.getBoundingClientRect().top-2)+'px':'';if(innerWidth>900)main.scrollTop=0}else main.innerHTML=boardsHTML()}
    else main.innerHTML=page==='Storyboard'?boardsHTML():page==='Animatic'?animHTML():page==='Key Frames'?kfHTML():page==='Print'?printHTML():moodHTML();
    panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';main.scrollTop=sy;fill(main);if(window.GroveImg)GroveImg.fill(main);
    if(page==='Animatic'){waves();paint()}
    if(page==='Print'){const el=document.getElementById('sbPages');if(el&&prSrc().sel.length)GrovePrint.preview(el,prSrc)}
    if(window.GroveComments)try{GroveComments.after()}catch(x){}}}
  // the Shot List and shot panel show board thumbnails too
  {const _r=render;render=function(){_r();if(typeof PROD!=='undefined'&&PROD)fill(document.getElementById('main'));const pp=document.getElementById('pp');if(pp)fill(pp)}}
  document.addEventListener('click',ev=>{if(menuSc!=null&&!ev.target.closest('.sb-mw')){menuSc=null;render()}if(moodMenu&&!ev.target.closest('.sb-mw')){moodMenu=null;render()}if(A.info&&!ev.target.closest('.sb-mw')){A.info=false;render()}});
  document.addEventListener('keydown',ev=>{if(!isTool()||typeof PROD==='undefined'||!PROD)return;const t=ev.target;const typing=t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName);
    // the Storyboard has no Schedule undo: ⌘Z here belongs to the drawing only
    if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='z'&&!typing){ev.stopImmediatePropagation();return}
    if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='d'&&!typing&&page==='Storyboard'){const id=sbEdit||(sel.size===1?[...sel][0]:null);if(id&&canEd()){ev.preventDefault();ev.stopImmediatePropagation();dupPanel(id,!!sbEdit)}return}
    if(ev.key==='Escape'&&!typing&&page==='Storyboard'&&!sbEdit&&sel.size){sel.clear();render()}},true);

  // ---------- drag and drop: reorder panels, drop image files, drag panels onto the Shot List (split), reorder key frames
  let insEl=null;const unIns=()=>{if(insEl){insEl.classList.remove('ins-l','ins-r','dr');insEl=null}};
  const dropOff=()=>document.querySelectorAll('tr.sbdrop.on').forEach(r=>r.classList.remove('on'));
  document.addEventListener('dragstart',ev=>{const c=ev.target.closest&&ev.target.closest('.sb-card[data-pid]');const k=ev.target.closest&&ev.target.closest('.sb-kfc[data-kf]');
    if(k){kfDrag=k.dataset.kf;try{ev.dataTransfer.setData('text/x-grove-kf',kfDrag);ev.dataTransfer.effectAllowed='move'}catch(x){}return}
    if(!c)return;const id=c.dataset.pid;const p=P(id);if(!p)return;dragIds=sel.has(id)?[...sel].filter(x=>P(x)&&P(x).sc===p.sc):[id];document.body.classList.add('sb-dragging');
    // only the dragged scene's drop row opens (under its own shots), so nothing above it moves mid-drag
    document.querySelectorAll('tr.sbdrop').forEach(r=>r.classList.toggle('on',r.dataset.sc===String(p.sc)));
    try{ev.dataTransfer.setData('text/x-grove-panels',JSON.stringify(dragIds));ev.dataTransfer.effectAllowed='copyMove'}catch(x){}});
  document.addEventListener('dragend',()=>{dragIds=null;kfDrag=null;document.body.classList.remove('sb-dragging');dropOff();unIns();api.afterDraw()});
  // a save that redraws the page mid-drag takes the dragged card with it (its dragend never reaches here): any drop or press ends it
  const endDrag=()=>{if(dragIds||kfDrag||document.body.classList.contains('sb-dragging')){setTimeout(()=>{dragIds=null;kfDrag=null;document.body.classList.remove('sb-dragging');dropOff();unIns();api.afterDraw()},0)}};
  document.addEventListener('drop',endDrag);document.addEventListener('pointerdown',endDrag);
  function dropTarget(ev){const files=ev.dataTransfer&&[...(ev.dataTransfer.types||[])].includes('Files');
    if(files){const g=ev.target.closest&&ev.target.closest('.sb-grid[data-sc],.sb-sc[data-sc],.sb-mg[data-mcat],.sb-drop0');if(g&&canEd())return {files:true,el:g};return null}
    if(kfDrag){const k=ev.target.closest&&ev.target.closest('.sb-kfc[data-kf]');return k&&k.dataset.kf!==kfDrag?{kf:k.dataset.kf,el:k,right:ev.clientX>k.getBoundingClientRect().left+k.offsetWidth/2}:null}
    if(!dragIds)return null;
    const tr=ev.target.closest&&ev.target.closest('.spl-p tr[data-cm^="shot:"],.spl-p tr.sbdrop');if(tr&&canSeq())return {shot:tr.classList.contains('sbdrop')?null:tr.dataset.cm.slice(5),sc:tr.dataset.sc,el:tr};
    const c=ev.target.closest&&ev.target.closest('.sb-card[data-pid]');if(c&&canEd()&&!dragIds.includes(c.dataset.pid)){const p=P(c.dataset.pid);const q=P(dragIds[0]);if(p&&q&&p.sc===q.sc)return {card:p.id,sc:p.sc,el:c,right:ev.clientX>c.getBoundingClientRect().left+c.offsetWidth/2}}return null}
  document.addEventListener('dragover',ev=>{const t=dropTarget(ev);unIns();if(!t)return;ev.preventDefault();insEl=t.el;t.el.classList.add(t.card||t.kf?(t.right?'ins-r':'ins-l'):'dr')});
  document.addEventListener('dragleave',ev=>{if(insEl&&!insEl.contains(ev.relatedTarget))unIns()});
  document.addEventListener('drop',ev=>{const t=dropTarget(ev);unIns();if(!t)return;ev.preventDefault();ev.stopPropagation();const ids=dragIds;dragIds=null;document.body.classList.remove('sb-dragging');dropOff();pending=false;
    if(t.files){const fs=ev.dataTransfer.files;const mc=t.el.closest('[data-mcat]');if(mc||t.el.classList.contains('sb-drop0')){moodUp(mc?mc.dataset.mcat:'',fs);return}const sc=t.el.closest('[data-sc]').dataset.sc;upload(sc,fs);return}
    if(t.kf){const id=kfDrag;kfDrag=null;mutB(B=>{const f=B.kf.find(x=>x.id===id);if(!f)return false;B.kf=B.kf.filter(x=>x.id!==id);let i=B.kf.findIndex(x=>x.id===t.kf);if(t.right)i++;B.kf.splice(i,0,f)});return}
    if(!ids)return;if(t.card){reorder(t.sc,ids,t.right?null:t.card,t.right?t.card:null);return}
    if(t.shot){linkTo(t.shot,ids);seqSel=t.shot;render();return}if(t.sc!=null)newShotFrom(t.sc,ids)},true);

  // the page going away (refresh, closing the tab): the drawing's steps are saved at once; its picture is redrawn
  // from them the next time the panel opens
  const bye=()=>{if(!sbEdit||!D()||!D().dirty())return;const st=D().state();const p=P(sbEdit);if(!st||!p)return;const q=clone(p);q.layers=st.layers;q.arrow=st.arrow;q.stale=true;D().clean();putP(q)};
  window.addEventListener('pagehide',bye);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')bye()});
  // ---------- comments on a panel ('sbp:<id>')
  window.GroveSB_cm=id=>window.GroveComments&&GroveComments.count?GroveComments.count('sbp:'+id):0;

  // ---------- styles
  let cssOn=false;function addCss(){if(cssOn)return;cssOn=true;const s=document.createElement('style');s.textContent=SBCSS;document.head.appendChild(s)}
  const SBCSS=`
.sb-h1{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.sb-h1 h1{margin:0}.sb-sum{font:700 13px Lato,sans-serif;color:#111}.sb-hr{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.sb-seg{display:inline-flex}.sb-seg button{border:1.5px solid #111;background:#fff;color:#111;font:900 12px Lato,sans-serif;padding:5px 10px;cursor:pointer;margin-left:-1.5px}.sb-seg button:first-child{margin-left:0}.sb-seg button.on{background:#111;color:#fff}.sb-seg button:disabled{cursor:default}
.sb-wrap{display:flex;flex-direction:column;gap:14px;padding-bottom:70px}
.sb-sc{border:1.5px solid #111;background:#fff}
.sb-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#111;color:#fff;padding:8px 12px;font:900 12.5px Lato,sans-serif}
.sb-tw{background:none;border:0;color:#fff;font:900 13px Lato,sans-serif;cursor:pointer;padding:0 4px;width:20px;flex:none}span.sb-tw{display:inline-block;height:1px}
.sb-slug{letter-spacing:.02em;text-transform:uppercase}.sb-n{margin-left:auto;font-weight:900}
.sb-st{display:inline-flex}.sb-st button{border:1px solid #fff;background:#111;color:#fff;font:900 11px Lato,sans-serif;padding:3px 8px;cursor:pointer;margin-left:-1px}.sb-st button.on{background:#fff;color:#111}.sb-st button.on.ap{background:#bd5103;color:#fff;border-color:#bd5103}.sb-st button:disabled{cursor:default}
.sb-due{display:inline-flex;align-items:center;gap:5px;border:1px solid #fff;padding:1px 6px}.sb-due span{font:900 11px Lato,sans-serif}.sb-due input{background:#111;color:#fff;border:0;font:900 11.5px Lato,sans-serif;color-scheme:dark}
.sb-bb{border:1px solid #fff;background:#111;color:#fff;font:900 11.5px Lato,sans-serif;padding:4px 9px;cursor:pointer}.sb-bb:hover{background:#fff;color:#111}
.sb-tag{background:#fff;color:#111;font:900 10.5px Lato,sans-serif;text-transform:capitalize;padding:2px 7px}
.sb-sc.nob .sb-bar{background:#333}
.sb-mw{position:relative;display:inline-block}.sb-menu{position:absolute;right:0;top:calc(100% + 4px);z-index:45;background:#fff;border:1.5px solid #111;box-shadow:0 10px 24px rgba(0,0,0,.25);min-width:240px;display:flex;flex-direction:column}
.sb-menu button{background:#fff;border:0;border-bottom:1px solid #111;text-align:left;padding:9px 12px;font:900 12.5px Lato,sans-serif;color:#111;cursor:pointer}.sb-menu button:last-child{border-bottom:0}.sb-menu button:hover{background:#f6ece3}
.sb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--cw,220px),1fr));gap:16px;padding:14px}
.sz-S{--cw:150px}.sz-M{--cw:220px}.sz-L{--cw:320px}.sb-side .sb-grid{--cw:170px;gap:12px;padding:10px}
.sb-card{position:relative;display:flex;flex-direction:column;gap:3px;min-width:0}
.sb-pic{position:relative;border:1.5px solid #111;background:#fff}.sb-card.sel .sb-pic{outline:3px solid #bd5103;outline-offset:2px}.sb-card.foc .sb-pic,.sb-card.hl .sb-pic{outline:3px solid #bd5103;outline-offset:2px}
.sb-open{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;background:#fff;cursor:pointer;display:block}.sb-open:focus-visible{outline:3px solid #bd5103;outline-offset:2px}.sb-open img{width:100%;height:100%;object-fit:cover;display:block}
.sb-ck{position:absolute;left:6px;top:6px;width:20px;height:20px;display:flex;align-items:center;justify-content:center;background:#fff;border:1.5px solid #111;cursor:pointer;opacity:0}.sb-card:hover .sb-ck,.sb-card.sel .sb-ck,body.sb-touch .sb-ck{opacity:1}.sb-ck input{accent-color:#bd5103;margin:0;width:14px;height:14px}
.sb-meta{display:flex;align-items:center;gap:6px;font:900 12px Lato,sans-serif;color:#111}.sb-chips{margin-left:auto;display:flex;gap:4px;flex-wrap:wrap}
.sb-chip{background:#111;color:#fff;border:0;font:900 11px Lato,sans-serif;padding:2px 6px;cursor:pointer}.sb-chip:hover{background:#bd5103}
.sb-cap{font:400 12.5px/1.35 Lato,sans-serif;color:#111;overflow-wrap:anywhere}
.sb-add{border:1.5px dashed #111;background:#fffdf8;color:#111;font:900 12.5px Lato,sans-serif;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:120px;aspect-ratio:var(--sbar,1.78)}.sb-add span{font-size:24px;color:#bd5103;line-height:1}.sb-add:hover,.sb-grid.dr .sb-add{border-color:#bd5103;color:#bd5103}
.sb-grid.dr,.sb-sc.dr,.sb-mg.dr{outline:3px dashed #bd5103;outline-offset:-3px}
.sb-card.ins-l::before,.sb-card.ins-r::after,.sb-kfc.ins-l::before,.sb-kfc.ins-r::after{content:"";position:absolute;top:0;bottom:0;width:4px;background:#bd5103}.sb-card.ins-l::before,.sb-kfc.ins-l::before{left:-10px}.sb-card.ins-r::after,.sb-kfc.ins-r::after{right:-10px}
.sb-none{font:700 12.5px Lato,sans-serif;color:#111;padding:4px 2px}
.sb-mv{font:700 12px Lato,sans-serif;border:1.5px solid #111;background:#fff;padding:3px 4px;margin-top:3px}
.sb-selbar{position:sticky;bottom:10px;z-index:30;display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#111;color:#fff;padding:10px 14px;box-shadow:0 8px 24px rgba(0,0,0,.3);font:900 12.5px Lato,sans-serif}
.sb-selbar span{font-weight:700}.sb-selbar .btn{background:#fff;color:#111;border-color:#fff}.sb-selbar .btn.or{background:#bd5103;color:#fff;border-color:#bd5103}.sb-selbar select{font:900 12px Lato,sans-serif;padding:5px}
.sb-card .gcm-m{left:auto!important;right:6px;top:6px!important;transform:none!important;width:auto}
/* the panel page */
.wrap.sb-ed .main{padding:0!important}
.sbe{display:flex;flex-direction:column;height:calc(100vh - var(--sbe-top,150px));min-height:520px}
.sbe-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 16px;border-bottom:1.5px solid #111;background:#fff}.sbe-top h1{font:600 24px "EB Garamond",serif;margin:0}.sbe-sl{font:700 12.5px Lato,sans-serif;text-transform:capitalize}.sbe-tr{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}
.sbe-body{flex:1;display:grid;grid-template-columns:minmax(0,1fr) 300px;min-height:0}.sbe-draw{display:flex;min-width:0;min-height:0}
.sbe-r{border-left:1.5px solid #111;background:#fff;overflow:auto;padding:12px 14px 30px}
.sbe-s{margin-bottom:16px}.sbe-s h3{font:900 11px Lato,sans-serif;text-transform:capitalize;margin:0 0 6px}
.sbe-in{width:100%;box-sizing:border-box;border:1.5px solid #111;padding:7px 9px;font:400 13px Lato,sans-serif}
.sbe-ly{display:grid;grid-template-columns:22px 1fr 84px;gap:6px;align-items:center;padding:4px 6px;border:1.5px solid transparent}.sbe-ly.on{border-color:#bd5103;background:#fdf1e6}
.sbe-eye input{accent-color:#bd5103;margin:0}.sbe-ln{background:none;border:0;text-align:left;font:900 12.5px Lato,sans-serif;color:#111;cursor:pointer;padding:3px 0}.sbe-ly input[type=range]{width:84px;accent-color:#bd5103}
.sbe-shots{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.sbe-hist{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:6px}.sbe-hist button{border:1.5px solid #111;background:#fff;padding:0;cursor:pointer;text-align:left}.sbe-hist button.on{outline:2.5px solid #bd5103;outline-offset:1px}
.sbe-hist img{width:100%;aspect-ratio:${'1.78'};object-fit:cover;display:block;background:#fff}.sbe-hist span{display:block;font:900 10px Lato,sans-serif;padding:2px 4px;border-top:1px solid #111}
.sbe-view{flex:1;display:flex;align-items:center;justify-content:center;padding:18px;background:#ece7df}.sbe-vf{width:min(100%,1100px);background:#fff;border:1.5px solid #111}.sbe-vf img{width:100%;height:100%;object-fit:contain;display:block}
.sb-pkbox,.sb-hvbox{max-width:min(980px,94vw)!important;width:auto!important}.sb-pkg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;max-height:60vh;overflow:auto}.sb-pkg button{border:1.5px solid #111;padding:0;background:#fff;cursor:pointer;aspect-ratio:4/3}.sb-pkg img{width:100%;height:100%;object-fit:cover;display:block}.sb-pkg button:hover{outline:3px solid #bd5103}
.sb-hvf{width:min(860px,88vw);border:1.5px solid #111;background:#fff;margin:10px 0}.sb-hvf img{width:100%;height:100%;object-fit:contain;display:block}.sb-hvm{aspect-ratio:auto}.sb-hvm img{max-height:70vh}
.mf{display:flex;gap:8px;justify-content:flex-end;align-items:center;margin-top:12px}
/* send to shot list */
.sb-sndbox{max-width:min(940px,95vw)!important;width:auto!important}.sb-snd h2{margin:0}.sb-sub{font:700 13px Lato,sans-serif;margin:4px 0 12px}
.sb-st2{width:100%;border-collapse:collapse}.sb-st2 th{background:#111;color:#fff;font:900 11px Lato,sans-serif;text-transform:capitalize;text-align:left;padding:7px 10px}.sb-st2 td{border-bottom:1.5px solid #111;padding:10px;vertical-align:middle;font:400 13px Lato,sans-serif}
.sb-st2 tr.off td{text-decoration:line-through}.sb-st2 tr.off td:first-child,.sb-st2 tr.off td:last-child{text-decoration:none}.sb-st2 input{accent-color:#bd5103;width:16px;height:16px}
.sb-sth{display:flex;gap:4px}.sb-sth span{width:92px;border:1.5px solid #111;background:#fff;display:block}.sb-sth img{width:100%;height:100%;object-fit:cover;display:block}.sb-stl{display:block;font:900 11.5px Lato,sans-serif;margin-top:3px}
/* Shot List thumbnails */
.sb-th{display:inline-flex;gap:3px;align-items:center}.sb-th span{width:52px;border:1px solid #111;background:#fff;display:block}.sb-th img{width:100%;height:100%;object-fit:cover;display:block}.sb-th i{font:900 11px Lato,sans-serif;font-style:normal}
.sb-sb{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:8px}.sb-sb figure{margin:0}.sb-sb button{display:block;width:100%;border:1.5px solid #111;padding:0;background:#fff;cursor:pointer}.sb-sb img{width:100%;height:100%;object-fit:cover;display:block}
.sb-sb figcaption{display:flex;justify-content:space-between;font:900 11.5px Lato,sans-serif;margin-top:2px}.sb-sb figcaption button{width:auto;border:0;background:none;color:#bd5103;font:900 11.5px Lato,sans-serif}
.sb-addb{font:700 12.5px Lato,sans-serif;border:1.5px solid #111;padding:5px;width:100%}
tr.sbdrop{display:none}body.sb-dragging tr.sbdrop.on{display:table-row}tr.sbdrop td{border:2px dashed #bd5103!important;color:#bd5103;font:900 12px Lato,sans-serif;padding:10px!important}tr.sbdrop.dr td{background:#fdf1e6}
.spl-p tr[data-cm^="shot:"].dr td{background:#fdf1e6;box-shadow:inset 0 2px 0 #bd5103,inset 0 -2px 0 #bd5103}
/* moodboard */
.sb-tags{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}.sb-tags button{border:1.5px solid #111;background:#fff;color:#111;font:900 12px Lato,sans-serif;padding:4px 10px;cursor:pointer}.sb-tags button.on{background:#bd5103;border-color:#bd5103;color:#fff}
.sb-mpic{aspect-ratio:4/3}.sb-mpic .sb-open img{object-fit:cover}
.sb-bar .sb-catn{background:#111!important;color:#fff!important;-webkit-text-fill-color:#fff;border:0!important;border-bottom:1px solid #fff!important;font:900 12.5px Lato,sans-serif;text-transform:capitalize;padding:2px 0;min-width:120px}
.sb-mcap{border:0;border-bottom:1.5px solid #111;font:700 12.5px Lato,sans-serif;padding:4px 0;background:transparent;width:100%}
.sb-mtags{display:flex;gap:4px;flex-wrap:wrap;align-items:center}.sb-tg{display:inline-flex;align-items:center;gap:3px;background:#111;color:#fff;font:900 11px Lato,sans-serif;padding:2px 6px}.sb-tg button{background:none;border:0;color:#fff;cursor:pointer;padding:0;font-size:10px}
.sb-tgin{border:1.5px dashed #111;font:700 11.5px Lato,sans-serif;padding:2px 6px;width:80px;background:#fff}
.sb-drop0{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:100%;min-height:240px;border:1.5px dashed #111;background:#fffdf8;font:900 14px Lato,sans-serif;color:#111;cursor:pointer}.sb-drop0 span{font-size:30px;color:#bd5103}.sb-drop0.dr{border-color:#bd5103;background:#fdf1e6}
/* key frames */
.sb-kf{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:22px 18px;padding:6px 0 40px}
.sb-kfc{position:relative;display:flex;flex-direction:column;gap:6px}.sb-kfn{position:absolute;left:-10px;top:-10px;z-index:2;width:26px;height:26px;border-radius:50%;background:#111;color:#fff;font:900 12px/26px Lato,sans-serif;text-align:center}
.sb-kfp{border:1.5px solid #111;background:#fff;cursor:grab}.sb-kfp img{width:100%;height:100%;object-fit:cover;display:block}
.sb-kfcap{border:0;border-bottom:1.5px solid #111;font:600 18px "EB Garamond",serif;padding:2px 0;background:transparent;color:#111}
.sb-kfa{display:flex;gap:6px;align-items:center;font:900 11.5px Lato,sans-serif}.sb-kfa span{margin-right:auto}.sb-kfa button{border:1.5px solid #111;background:#fff;font:900 12px Lato,sans-serif;width:28px;height:26px;cursor:pointer}.sb-kfa button:disabled{border-style:dashed;cursor:default;color:#111}
/* animatic */
.sba{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:18px}
.sba-v{background:#111;padding:16px 18px 12px}.sba-fr{background:#fff;overflow:hidden;width:min(100%,calc((100vh - 400px) * ${1.78}));margin:0 auto}.sba-fr img{width:100%;height:100%;object-fit:contain;display:block;transform-origin:50% 50%}
.sba-cap{color:#fff;font:900 14px Lato,sans-serif;text-align:center;margin:10px 0 6px;min-height:19px}
.sba-ctl{display:flex;align-items:center;gap:10px;color:#fff}.sba-ctl>button{background:none;border:0;color:#fff;font-size:16px;cursor:pointer;padding:4px}
.sba-ctl .sba-pl{width:38px;height:38px;border-radius:50%;background:#bd5103;font:900 14px Lato,sans-serif}.sba-t{font:900 13px Lato,sans-serif}.sba-sp{flex:1}
.sba-cm{background:#fff!important;color:#111!important;border:0;font:900 12px Lato,sans-serif!important;padding:5px 10px!important}
.sba-i{width:24px;height:24px;border-radius:50%;border:1.5px solid #fff;background:#111;color:#fff;font:italic 900 13px Georgia,serif;cursor:pointer;padding:0}.sba-i.on{background:#fff;color:#111}
.sba-info{position:absolute;right:0;bottom:calc(100% + 8px);z-index:20;background:#fff;color:#111;border:1.5px solid #111;padding:8px 12px;display:flex;flex-direction:column;gap:4px;white-space:nowrap;font:700 12.5px Lato,sans-serif;box-shadow:0 8px 20px rgba(0,0,0,.3)}.sba-info b{display:inline-block;min-width:44px}
.sba-strip{border:1.5px solid #111;border-top:0;overflow-x:auto;background:#fff}
.sba-ln{display:flex;border-top:1.5px solid #111;min-height:60px}.sba-lb{flex:none;width:140px;background:#f3e7d2;border-right:1.5px solid #111;padding:8px;font:900 12px Lato,sans-serif;position:sticky;left:0;z-index:3;display:flex;flex-direction:column;gap:2px}
.sba-lb small{font:700 11px Lato,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sba-lb button{align-self:flex-start;border:0;background:none;color:#bd5103;font:900 11.5px Lato,sans-serif;cursor:pointer;padding:0;margin-top:2px}
.sba-row{position:relative;height:64px;margin-left:6px}.sba-tr{height:44px}.sba-tr canvas{position:absolute;top:3px;height:38px}
.sba-scl{position:absolute;top:0;font:900 10px Lato,sans-serif;background:#111;color:#fff;padding:0 4px;z-index:2;transform:translateY(-1px)}
.sba-pn{position:absolute;top:10px;height:50px;border:1.5px solid #111;background:#fff;box-sizing:border-box;overflow:hidden;cursor:pointer}.sba-pn img{width:100%;height:100%;object-fit:cover;display:block}
.sba-pn b{position:absolute;left:0;bottom:0;background:#fff;font:900 10px Lato,sans-serif;padding:0 3px;white-space:nowrap}.sba-pn.on{outline:3px solid #bd5103;outline-offset:-3px;z-index:1}.sba-pn.cur{box-shadow:inset 0 -4px 0 #bd5103}
.sba-h{position:absolute;right:-2px;top:0;bottom:0;width:10px;cursor:ew-resize;background:linear-gradient(90deg,transparent 3px,#bd5103 3px,#bd5103 6px,transparent 6px)}
.sba-ph{position:absolute;top:0;bottom:-200px;width:2px;background:#bd5103;z-index:4;pointer-events:none}
.sba-tb{width:100%;border-collapse:collapse;border:1.5px solid #111}.sba-tb th{background:#111;color:#fff;font:900 11.5px Lato,sans-serif;text-align:left;padding:7px 9px}.sba-tb thead tr+tr th{background:#fff;color:#111;border-bottom:1.5px solid #111}
.sba-tb td{padding:7px 9px;border-bottom:1px solid #111;font:700 12.5px Lato,sans-serif}.sba-tb .r{text-align:right}.sba-tb tfoot td{font-weight:900;border-top:1.5px solid #111;border-bottom:0}
.sba-ck{display:flex;align-items:center;gap:6px;font:700 12px Lato,sans-serif;margin:8px 0 14px;cursor:pointer}.sba-ck input{accent-color:#bd5103;margin:0}
.sba-sel{border:1.5px solid #111;padding:12px}.sba-sel h3{font:900 11px Lato,sans-serif;text-transform:capitalize;margin:0 0 8px}.sba-f{display:flex;flex-direction:column;gap:10px}
.sba-f label{display:flex;flex-direction:column;gap:4px;font:900 12px Lato,sans-serif}.sba-f label span{display:flex;align-items:center;gap:6px;font-weight:700}.sba-f input{width:80px;border:1.5px solid #111;padding:5px}.sba-f select{border:1.5px solid #111;padding:5px;font:700 12.5px Lato,sans-serif}
.sb-ansc{border:1.5px solid #111;padding:5px;font:900 12px Lato,sans-serif}
/* print */
.sb-prh{display:flex;align-items:baseline;gap:12px;margin-bottom:10px}.sb-prh h1{font:600 22px "EB Garamond",serif;margin:0}.sb-prh b{font:900 11px Lato,sans-serif;text-transform:capitalize}.sb-prh span{font:700 11px Lato,sans-serif;margin-left:auto;text-transform:capitalize}
.sb-p3{display:flex;gap:.22in;margin:0 0 .2in;align-items:flex-start}.sb-p3i,.sb-p6i{border:1px solid #111;background:#fff;flex:none}.sb-p3i img,.sb-p6i img{width:100%;height:100%;object-fit:cover;display:block}
.sb-p3t{flex:1;font:10.5pt/1.35 Lato,sans-serif}.sb-p3t b{display:block;font:900 10pt Lato,sans-serif;margin-bottom:3px}.sb-pl i{display:block;border-bottom:1px solid #111;height:.3in}
.sb-p6{display:flex;gap:.22in;margin:0 0 .18in}.sb-p6>div{flex:1}.sb-p6 b{display:block;font:900 9.5pt Lato,sans-serif;margin-top:3px}.sb-p6c{font:9.5pt/1.3 Lato,sans-serif}
.sb-cov{display:flex;align-items:center;justify-content:center}.sb-covt{text-align:center;padding-top:2.2in}.sb-covt h1{font:600 44pt "EB Garamond",serif;margin:0 0 10px}.sb-covt div{font:600 18pt "EB Garamond",serif}
.sb-kfpg{display:flex;gap:.3in;align-items:center;justify-content:center;height:7.2in}.sb-kfpg figure{margin:0;flex:1;display:flex;flex-direction:column;align-items:center}
.hw .sb-kfpg{height:6.6in}.hw .sb-kfpg.n1 .sb-kfi{height:5.95in}.sb-kfpg.n1 .sb-kfi{width:9.4in;height:6.1in}.sb-kfpg.n2 .sb-kfi{width:4.85in;height:4.2in}.sb-kfi{display:flex;align-items:center;justify-content:center}.sb-kfi img{max-width:100%;max-height:100%;object-fit:contain;display:block;border:1px solid #111}
.sb-kfpg figcaption{font:600 18pt "EB Garamond",serif;margin-top:.12in;text-align:center}.sb-kfpg.n2 figcaption{font-size:14pt}
@media(max-width:900px){.sbe-body{grid-template-columns:1fr;display:block}.sbe-draw{display:block}.sbe-r{border-left:0;border-top:1.5px solid #111}.sbe{height:auto;min-height:0;display:block}.sba{grid-template-columns:minmax(0,1fr)}}
@media(max-width:700px){.sb-grid{--cw:140px;gap:10px;padding:10px}.sz-L{--cw:220px}.sb-bar{gap:6px;padding:7px 9px}.sb-n{margin-left:0}.sb-hr{margin-left:0}.sb-ck{opacity:1}.sbe-top{padding:8px 10px}.sbe-top h1{font-size:20px}.sbe-tr{margin-left:0}.sba-lb{width:96px}.sb-kf{grid-template-columns:1fr}
 .wrap.sb-on{grid-template-columns:0 1fr auto}.wrap.sb-on .side{overflow:hidden;border:0;padding:0}.wrap.sb-on .main{padding:12px 10px 40px}.wrap.sb-on .sb-ptabs{display:flex}}
.sb-ptabs{display:none;border-bottom:2px solid #111;margin-bottom:10px;overflow-x:auto}.sb-ptabs button{flex:1;border:0;background:none;font:700 13px Lato,sans-serif;padding:9px 6px;border-bottom:4px solid transparent;margin-bottom:-2px;color:#111;white-space:nowrap}.sb-ptabs button.on{border-bottom-color:#bd5103}`;

  // ---------- on phones the side menu folds away and the pages become tabs at the top
  const PAGES=['Moodboard','Storyboard','Animatic','Key Frames','Print'];
  {const _r=render;render=function(){_r();if(typeof PROD==='undefined'||!PROD||!isTool())return;if(page==='Storyboard'&&sbEdit)return;const m=document.getElementById('main');if(!m||m.querySelector('.spl'))return;
    m.insertAdjacentHTML('afterbegin',`<nav class="sb-ptabs" role="tablist">${PAGES.map(p=>`<button type="button" role="tab" class="${page===p?'on':''}" aria-selected="${page===p}" onclick="GroveSB.go(${a(p)})">${p}</button>`).join('')}</nav>`)}}
  if('ontouchstart' in window)document.addEventListener('DOMContentLoaded',()=>document.body.classList.add('sb-touch'));

  // =================================================================== the API used by the pages
  const api={cur:()=>sbEdit||focus,src,fill,hasImg,ar,base,P,label,labels,panels,approved,thumbs,anyBd,shotSec,dropRow,marks,editing:()=>!!(sbEdit&&isTool()&&page==='Storyboard'),
    cell:x=>thumbs(x,3),paneHTML:side=>boardsHTML({side}),clearFocus(){if(focus){focus=null;return true}return false},afterDraw(){if(pending){pending=false;render()}},
    // the outermost render (grove-split.js) asks first: nothing redraws under a drag or a pen stroke; it catches up after
    hold(){if((sbEdit&&D()&&D().busy())||dragIds||kfDrag||lenDrag){pending=true;return true}return false},
    _src:()=>prSrc(),_audio:()=>[...AUD.values()].filter(Boolean).map(el=>({paused:el.paused,t:el.currentTime})),
    // the sample production's boards (data/sample-orchard-hours.js): panels drawn from their steps, pictures made here
    async seed(h,o){const R=ar(h);for(const p0 of o.panels||[]){const p=Object.assign({v:0,at:Date.now(),by:'',img:''},p0);if(p.num==null)delete p.num;
        const cv=await D().flatten(p,R,{max:1200});h.put('sbi~p_'+p.id,{t:'sbi',ar:'sb',w:['sb'],d:{u:D().jpeg(cv),w:cv.width,h:cv.height,at:Date.now()}});p.img='p_'+p.id;p.v=Date.now();
        h.put('sbp~'+p.id,{t:'sbp',ar:'sb',w:['sb'],d:p})}
      if(o.sb)h.put('sb',{t:'sb',ar:'sb',w:['sb'],d:o.sb})},
    go(p){if(sbEdit)closeEd();go(p)},size(s){setPref('size',s);render()},col(k){setCol(k,!isCol(k))},colAll(v){sceneKeys().forEach(k=>{if(!collapsed)collapsed=new Set(pref(colKey(),[]));v?collapsed.add(String(k)):collapsed.delete(String(k))});setPref(colKey(),[...collapsed]);render()},
    status:setStatus,due(k,v){if(v==='+'){mutB(B=>{ent(B,k).due=GroveTime.isoDay(Date.now()+7*864e5)});setTimeout(()=>{const i=document.querySelector(`.sb-sc[data-sc="${CSS.escape(String(k))}"] .sb-due input`);if(i){i.focus();try{i.showPicker()}catch(x){}}},80);return}mutB(B=>{const x=ent(B,k);if(v)x.due=v;else delete x.due})},
    nob(k,v){menuSc=null;mutB(B=>{const x=ent(B,k);if(v)x.nob=true;else delete x.nob})},menu(k){menuSc=menuSc===String(k)?null:String(k);render()},
    add:addBlank,upload(k){pickFiles(fs=>upload(k,fs))},selScene(k){menuSc=null;panels(k).forEach(p=>sel.add(p.id));render()},
    pick(id,v,ev){if(v)sel.add(id);else sel.delete(id);render()},clear(){sel.clear();render()},
    cardClick(id,ev){if(window.GroveSplit&&GroveSplit.withSB()){focus=focus===id?null:id;if(focus){const s=shotsOf(id)[0];if(s)seqSel=s.id}render();return}if(ev&&(ev.metaKey||ev.shiftKey)){sel.has(id)?sel.delete(id):sel.add(id);render();return}openEd(id)},
    edit:openEd,back(){closeEd();render()},dup:(id,o)=>dupPanel(id,o),dupSel(){const ids=[...sel];sel.clear();(async()=>{for(const id of ids)await dupPanel(id,false);render()})()},
    delSel(){delPanels([...sel])},delOne(id){delPanels([id])},move,toScene,
    openShot(id){const x=SH()[id];if(!x)return;GroveShell.tool('seq','Shot List');setTimeout(()=>{seqSel=id;page='Shot List';render();setTimeout(()=>{const r=document.querySelector(`#main tr[data-cm="shot:${id}"]`);if(r)r.scrollIntoView({block:'center'})},60)},40)},
    send(){sendOpen()},sendOne(id){sendOpen([id])},_sndTick(i,v){SND.lines[i].on=v;sendDraw()},_sndGroup:sndGroup,_sndSplit:sndSplit,_sndGo:sndGo,_sndClose(){SND=null;closeModal()},
    link:linkTo,unlink:unlinkFrom,toKF(){addKF([...sel].filter(id=>P(id)).map(id=>({p:id})));sel.clear();render()},
    cap:setCap,arrow:setArrow,edRight,photoPick,_scout(id){closeModal();const r=H().get(id);if(!r||!r.d)return;const pid=putImg({u:r.d.u,w:r.d.w,h:r.d.h,n:r.d.n});D().placeImage(pid,'photo')},
    _photoFile(){pickFiles(async fs=>{const f=fs&&fs[0];if(!f)return;const o=await shrinkFile(f);if(!o)return;D().placeImage(putImg(o),'photo')},false)},
    uploadInstead(){pickFiles(async fs=>{const f=fs&&fs[0];if(!f)return;const o=await shrinkFile(f);if(!o){toast('This image can’t be opened here. Save it as JPG or PNG and try again.');return}D().placeImage(putImg(o),'sketch')},false)},
    hist,restore,comments(id){if(window.GroveComments)GroveComments.show('sb','sbp:'+id)},
    // moodboard
    moodUp(cat){moodUp(cat)},moodTag(t){moodTag=t;render()},moodPick(id,v){v?moodSel.add(id):moodSel.delete(id);render()},moodClear(){moodSel.clear();render()},moodSet,moodView,
    moodTagAdd(id,t){t=String(t).trim().slice(0,40);if(!t)return;const r=H().get('sbm~'+id);if(!r||!canEd())return;const m=clone(r.d);m.tags=[...new Set((m.tags||[]).concat(t))];putM(m);render();setTimeout(()=>{const i=document.querySelector(`.sb-mc input.sb-tgin`);},0)},
    moodTagDel(id,i){const r=H().get('sbm~'+id);if(!r||!canEd())return;const m=clone(r.d);m.tags.splice(i,1);putM(m);render()},
    moodCat(id,v){if(!v)return;const ids=id?[id]:[...moodSel];for(const x of ids)moodSet(x,'cat',v);if(!id){moodSel.clear();render()}},
    moodKF(){addKF([...moodSel].map(id=>({m:id})));moodSel.clear();render()},moodDel(){if(!canEd())return;const h=H();for(const id of moodSel){const r=h.get('sbm~'+id);if(r){dropImg(r.d.img);h.remove('sbm~'+id)}}mutB(B=>{B.kf=B.kf.filter(f=>!moodSel.has(f.m))},true);moodSel.clear();render()},
    catAdd(){mutB(B=>{let n='New category',i=2;while(B.cats.includes(n))n='New category '+i++;B.cats.push(n)});setTimeout(()=>{const L=[...document.querySelectorAll('.sb-catn')];const x=L[L.length-1];if(x){x.focus();x.select()}},60)},
    catRen(o,n){n=String(n).trim().slice(0,60);if(!n||n===o){render();return}const B=base();if(B.cats.includes(n)){toast('There’s already a category called '+n);render();return}B.cats=B.cats.map(c=>c===o?n:c);putBase(B);for(const m of moods())if(m.cat===o){const q=clone(m);q.cat=n;putM(q)}render()},
    catDel(c){mutB(B=>{B.cats=B.cats.filter(x=>x!==c)});for(const m of moods())if(m.cat===c){const q=clone(m);q.cat='';putM(q)}render()},
    // key frames
    kfUp(){if(!canEd())return noEdit();pickFiles(async fs=>{for(const f of imgOnly(fs).sort(natural)){const o=await shrinkFile(f);if(!o)continue;const id=putImg(o);mutB(B=>{B.kf.push({id:'k'+nid(),img:id,cap:''})})}})},
    kfSet(id,v){mutB(B=>{const f=B.kf.find(x=>x.id===id);if(!f)return false;f.cap=String(v).slice(0,140)})},kfMove(id,d){mutB(B=>{const L=B.kf.filter(f=>kfSrc(f));const i=L.findIndex(f=>f.id===id),j=i+d;if(i<0||j<0||j>=L.length)return false;[L[i],L[j]]=[L[j],L[i]];B.kf=L})},
    kfDel(id){mutB(B=>{const f=B.kf.find(x=>x.id===id);if(f&&f.img&&!f.p&&!f.m)setTimeout(()=>dropImg(f.img),0);B.kf=B.kf.filter(x=>x.id!==id)})},pitch(){PR.sel=['kf'];go('Print')},
    // animatic
    an(k,v){if(k==='range'){A.range=v;setPref('anr',v);A.t=0;A.sel=null;if(A.play)stop()}if(k==='sc'){A.sc=v;A.t=-1;A.sel=null;if(A.play)stop()}if(k==='info')A.info=v;if(k==='noest'){A.hideEst=v;setPref('noest',v)}render()},
    anPlay(){A.play?stop():play()},anGo,anPick(id){const M=animModel();const R=rangeOf(M);const it=R.items.find(i=>i.p.id===id);if(!it)return;A.sel=id;A.t=it.start;if(A.play)syncAudio(M,true);render()},anSet,
    trkMenu(){moodMenu=moodMenu==='trk'?null:'trk';render()},trk:addTrack,trkDel:delTrack,
    // print
    pr(k,v,w){if(k==='sel'){PR.sel=w?REP.map(r=>r[0]).filter(x=>x===v||PR.sel.includes(x)):PR.sel.filter(x=>x!==v)}else if(k==='pz')PR.pz=Math.min(1.2,Math.max(0.3,Math.round((PR.pz+v)*10)/10));else PR[k]=v;render()}};
  api.wrapSrc=sel=>{const k=PR.sel;PR.sel=sel;try{return prSrc()}finally{PR.sel=k}};
  api.kfN=()=>{try{return base().kf.filter(f=>kfSrc(f)).length}catch(x){return 0}};
  window.GroveSB=api;
  // its styles are needed wherever its pieces show (the Shot List's Boards column, the shot panel, split views), not only on its own pages
  addCss();
})();
