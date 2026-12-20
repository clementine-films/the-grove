/* The Grove · type-to-pick fields on a shot (Type, Lens, Rig, Movement) and on the Lighting Plan (Dimmer / CCT, Mounting & Location).
   Type in the box: the list under it narrows to what matches; ↑ ↓ move, Return (or Tab, or clicking away) takes the
   highlighted one, and anything the list doesn't have is offered as Create. Type and Movement hold several (Backspace in
   the empty box takes the last one off); Lens and Rig hold one (clear the box to empty it). A created entry joins that
   list for the whole production, with the Timing page's starting minutes. ✕ on a lens takes it off the list. */
(function(){
  'use strict';
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const F={type:{multi:1,n:'type',list:()=>Object.keys(SEQ.types),add:v=>{SEQ.types[v]=SEQ.t.blank}},
    mv:{multi:1,n:'movement',list:()=>Object.keys(SEQ.mv),add:v=>{SEQ.mv[v]=0}},
    lens:{n:'lens',list:()=>SEQ.lens.slice(),add:v=>{SEQ.lens.push(v)},rm:1},
    rig:{n:'rig',list:()=>Object.keys(SEQ.rigs),add:v=>{SEQ.rigs[v]=5},ph:'Same as before'}};
  // G&E per shot: the production's grip list, and anything a shot already has
  const grip=()=>(SEQ.lib||(SEQ.lib=lpLibDefault())).grip;
  F.gne={multi:1,n:'G&E',pre:x=>x.pre||(window.lpIdGear?lpIdGear(x):[]),list:()=>both(grip(),[...new Set(Object.values(SEQ.shots).flatMap(x=>x.gne||[]).concat(window.lpAllGear?lpAllGear():[]))]),add:v=>{grip().push(v)}};
  // Lighting Plan: what is already on the plan first, then the standard ones
  const onPlan=k=>[...new Set(Object.values(SEQ.key||{}).flatMap(x=>(x.rows||[]).map(r=>r[k]).filter(Boolean)))];const both=(a,b)=>a.concat(b.filter(v=>!a.includes(v)));
  const DIM=['100%','90%','80%','70%','60%','50%','40%','30%','20%','10%','2700K','3000K','3200K','4000K','4300K','5000K','5600K','6500K'];
  const MOUNT=['C-Stand','Light Stand','Combo Stand','Boom Arm','Goal Post','Ceiling Mount','Wall Plate','Clamp','Suction Mount','Floor','Tabletop','Handheld','Through the Window','Bounced off the Ceiling','Bounced off the Wall'];
  const isP=t=>/^\d+(\.\d+)?\s*%$/.test(t),isK=t=>/^\d+\s*K$/i.test(t);
  // a level and a color temperature sit side by side: picking one keeps the other. 60 typed = 60%, 3200 = 3200K.
  F.dim={n:'dimmer or CCT',list:()=>both(onPlan('dim'),DIM),add(){},wrap:1,
    put:(was,v)=>{if(!isP(v)&&!isK(v))return v;const P=String(was||'').split(',').map(t=>t.trim()).filter(Boolean);if(!P.length||!P.every(t=>isP(t)||isK(t)))return v;const o=P.filter(t=>isP(t)!==isP(v));return (isP(v)?[v,...o]:[...o,v]).join(', ')},
    norm:v=>v.split(',').map(t=>{t=t.trim();return /^\d+$/.test(t)?(+t<=100?t+'%':+t>=1000?t+'K':t):t}).join(', ')};
  F.mount={n:'mounting',list:()=>both(onPlan('mount'),MOUNT),add(){},wrap:1};
  // the Lighting Plan's chip cells (tc): the production's own lists, typed into, with commas between several
  const libOf=()=>SEQ.lib||(SEQ.lib=lpLibDefault());
  for(const [k,n] of [['role','role'],['grip','grip'],['gel','gel']])F[k]={multi:1,tc:1,wrap:1,n,list:()=>libOf()[k],add:v=>{libOf()[k].push(v)}};
  // a fixture carries how many: "Titan tube x2" or "2 Titan tubes"
  const qty=t=>{t=String(t).trim();let m=/^(.*[^\d\s])\s+[x×]\s*(\d{1,2})$/i.exec(t);if(m&&+m[2])return {n:m[1].trim(),q:+m[2]};m=/^(\d{1,2})\s*(?:[x×]\s+|\s)\s*(?!(?:w|k|kw|ft|in|x|×)\b)([a-z].*)$/i.exec(t);
    if(m&&+m[1]){const L=Object.keys(libOf().fix||{}),one=m[2].replace(/s$/i,'');return {n:L.some(v=>low(v)===low(one))?one:m[2],q:+m[1]}}return {n:t,q:0}};
  F.fix={multi:1,tc:1,wrap:1,n:'fixture',list:()=>Object.keys(libOf().fix||{}),add:v=>{libOf().fix=libOf().fix||{};libOf().fix[v]=0},get:x=>(x.fix||[]).map(f=>f.n),qty,chip:(x,id)=>lpFixChips(x,id),
    push:(x,v,q)=>{x.fix=x.fix||[];const f=x.fix.find(y=>y.n===v);if(f)f.q=q||f.q;else x.fix.push(lpFixNewRow(v,q||1))}};
  const css=`
.gcbx.wr{display:grid;width:104px}.gcbx.wr.wide{width:144px}.gcbx.wr>*{grid-area:1/1;font:400 12px/1.35 Lato,sans-serif!important;padding:3px 20px 3px 5px;margin:0;border:1px solid #bdb5a6;box-sizing:border-box;white-space:pre-wrap;overflow-wrap:anywhere;width:100%;min-width:0;color:#111;text-align:left}
.gcbx.wr .gh{visibility:hidden}.gcbx.wr textarea{background:#fff;resize:none;overflow:hidden;border-radius:0;height:100%;cursor:pointer;display:block}.gcbx.wr textarea:focus{cursor:text;border-color:#111}
.gcbx.wr::after{content:'';position:absolute;right:7px;top:10px;border:4px solid transparent;border-top:5px solid #111;border-bottom:0;pointer-events:none}
.gcbx{position:relative}.gcbx.mul{margin-bottom:8px;display:flex;flex-wrap:wrap;gap:4px;align-items:center;border:1px solid #111;background:#fff;padding:4px 6px;min-height:32px;box-sizing:border-box;cursor:text}
.gcbx.mul .sqchip{margin:0}.gcbx .sqchip button{border:0;background:none;padding:0 0 0 4px;font:inherit;font-weight:900;color:#111;cursor:pointer}
.gcbx input.gcbi{font:13px Lato,sans-serif!important;color:#111;background:#fff;border:1px solid #111;padding:6px 8px;width:100%;box-sizing:border-box;border-radius:0}
.gcbx.mul input.gcbi{border:0!important;padding:3px 2px;flex:1 1 90px;width:auto;min-width:90px}.gcbx.mul input.gcbi:focus,.gcbx.mul input.gcbi:focus-visible{outline:0!important;box-shadow:none!important}.gcbx.mul:focus-within{outline:2px solid #bd5103;outline-offset:1px}
.gcbx input.gcbi::placeholder{color:#111;opacity:1;font-style:italic}
.gcbl{position:fixed;z-index:96;background:#fff;border:1.5px solid #111;box-shadow:0 8px 24px rgba(0,0,0,.2);max-height:264px;overflow:auto;font:13px Lato,sans-serif;color:#111;box-sizing:border-box}
.gcbl .o{display:flex;align-items:center;cursor:pointer}.gcbl .o>span{flex:1;padding:7px 10px;min-width:0;overflow-wrap:anywhere}.gcbl .o.cur>span{font-weight:900}.gcbl .o.hi{background:#f6e3d4}.gcbl .o.nw{border-top:1px solid #111}.gcbl .o.nw:first-child{border-top:0}
.gcbl .o button{border:0;background:none;color:#111;font:900 12px Lato,sans-serif;padding:7px 10px;cursor:pointer;white-space:nowrap}.gcbl .o button:hover{color:#b00012}.gcbl .o button.ask{background:#b00012;color:#fff}
@media screen{.lp .gcbx.mul.tc{display:flex;flex-wrap:wrap;gap:3px;margin:0;border:1px solid #bdb5a6;padding:3px 16px 3px 3px;min-height:25px;width:100%;contain:inline-size;min-width:104px}.lp .gcbx.mul.tc[data-f=fix]{min-width:162px}.lp .gcbx.mul.tc[data-f=grip]{min-width:118px}.lp .gcbx.mul.tc[data-f=gel]{min-width:96px}.gcbx.mul.tc::after{content:'';position:absolute;right:7px;top:10px;border:4px solid transparent;border-top:5px solid #111;border-bottom:0;pointer-events:none}}
.gcbx.mul.tc .chip{margin:0;white-space:normal;min-width:0;max-width:calc(100% - 5px);box-sizing:border-box;overflow-wrap:anywhere}.gcbx.mul.tc .lpfe{min-width:0;overflow-wrap:anywhere}.gcbx.mul.tc .cx{display:inline;border:0;background:none;padding:0 0 0 2px;color:#111}.gcbx.mul.tc input.gcbi{font-size:12px!important;flex:1 1 0;width:0;min-width:1px;padding:0;height:18px;background:transparent}.gcbx.mul.tc input.gcbi:focus{min-width:44px}.gcbx.mul.tc .lpq{width:20px;appearance:textfield;-moz-appearance:textfield}.gcbx.mul.tc .lpq::-webkit-inner-spin-button,.gcbx.mul.tc .lpq::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}.gcbx.mul.tc:focus-within{outline-offset:-1px}
@media print{.gcbx.wr::after,.gcbx.mul.tc input.gcbi{display:none}.gcbx.mul.tc{border:0;padding:0}.gcbx.mul.tc .cx{display:none}.gcbx.wr::after{display:none}.gcbx.wr>*{border-color:transparent}}
@media (max-width:700px){.lp .gcbx.mul.tc{min-width:150px}.gcbx.mul.tc input.gcbi{font-size:16px!important;height:24px}.gcbx.wr{width:150px}.gcbx.wr.wide{width:210px}.gcbx.wr>*{font-size:16px!important}.gcbx input.gcbi{font-size:16px!important}.gcbl .o>span,.gcbl .o button{padding-top:10px;padding-bottom:10px}}`;
  {const s=document.createElement('style');s.id='cbCss';s.textContent=css;document.head.appendChild(s)}
  let op=null,box=null,down=false;
  // typed in and not settled yet. The page can redraw under the box (a save landing): GroveKeep puts the words and the cursor
  // back in the new box and marks it, and the open list moves over to it (live).
  const TY=new Set(),ky=i=>i.dataset.id+'|'+i.dataset.cb;const typed={has:i=>TY.has(ky(i)),add(i){TY.add(ky(i))},delete(i){TY.delete(ky(i));i.__dirty=false}};
  const twin=i=>document.querySelector(`.gcbi[data-cb="${i.dataset.cb}"][data-id="${CSS.escape(i.dataset.id)}"]`);
  function live(){if(op&&!document.contains(op.i)){const n=twin(op.i);if(n&&document.activeElement===n){op.i=n;n.setAttribute('aria-expanded',String(!!box))}else close()}return op}
  // what a box writes to: a shot, or ('lp:A:0') a row of a Light ID on the Lighting Plan
  // a box on something that isn't a shot (Production & Set Needs' From): GroveCombo.ext(id, k, value, save) draws it
  const EXT={};
  const sh=id=>{if(EXT[id])return EXT[id].o;if(typeof SEQ==='undefined'||!SEQ)return null;if(id==='pick')return window.GroveShots?GroveShots.many:null;if(!String(id).startsWith('lp:'))return SEQ.shots[id];const p=id.split(':');return ((SEQ.key[p[1]]||{}).rows||[])[+p[2]]||null};const cur=(x,k)=>F[k].get?F[k].get(x):F[k].multi?(x[k]||[]):(x[k]||'');
  const low=t=>String(t).trim().toLowerCase().replace(/×/g,'x').replace(/[″”“]/g,'"');

  function html(id,k,label){const x=sh(id);if(!x)return '';const f=F[k];const at=`class="gcbi" data-cb="${k}" data-id="${e(id)}" data-k="cb:${e(id)}:${k}" aria-label="${e(label)}" role="combobox" aria-autocomplete="list" aria-expanded="false" autocomplete="off" autocapitalize="words" spellcheck="false" data-1p-ignore data-lpignore="true"`;
    if(f.tc)return `<div class="gcbx mul tc" data-f="${k}">${f.chip?f.chip(x,id):cur(x,k).map((v,i)=>`<span class="chip">${e(v)}<button type="button" class="cx" tabindex="-1" aria-label="Remove ${e(v)}" data-cbx="${i}">✕</button></span>`).join('')}<input ${at} value=""></div>`;
    if(f.wrap)return `<div class="gcbx wr${k==='mount'?' wide':''}"><span class="gh" aria-hidden="true">${e(cur(x,k))}\u200b</span><textarea rows="1" ${at}>${e(cur(x,k))}</textarea></div>`;
    return f.multi?`<div class="gcbx mul">${f.pre?f.pre(x).map(v=>`<span class="sqchip">${e(v)}</span>`).join(''):''}${cur(x,k).map((v,i)=>`<span class="sqchip">${e(v)}<button type="button" tabindex="-1" aria-label="Remove ${e(v)}" data-cbx="${i}">✕</button></span>`).join('')}<input ${at} value="" placeholder="${cur(x,k).length?'':'Type or pick'}"></div>`
      :`<div class="gcbx"><input ${at} value="${e(cur(x,k))}" placeholder="${e(f.ph||'Type or pick')}"></div>`}

  // what the list shows for what's typed: an exact name first, then names that start with it, then names with it inside
  function opts(i){const k=i.dataset.cb,f=F[k],x=sh(i.dataset.id);if(!x)return [];const Q=f.qty&&typed.has(i)?f.qty(i.value):null,txt=Q?Q.n:i.value.trim();const q=typed.has(i)?low(txt):'';const has=(f.multi&&!(Q&&Q.q)?cur(x,k):[]).concat(f.pre?f.pre(x):[]);
    const L=f.list().filter(v=>!has.includes(v));if(!q)return L.map(v=>({v}));
    const rank=v=>{const t=low(v);return t===q?0:t.startsWith(q)?1:new RegExp('(^|[\\s/(+&-])'+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(t)?2:t.includes(q)?3:9};
    const out=L.map((v,n)=>({v,r:rank(v),n})).filter(o=>o.r<9).sort((a,b)=>a.r-b.r||a.n-b.n);
    const nv=f.norm&&f.norm(i.value.trim());if(nv&&low(nv)!==q){const n=out.findIndex(o=>o.v===nv);if(n>=0)out.unshift(out.splice(n,1)[0]);else out.unshift(f.list().includes(nv)?{v:nv}:{v:nv,nw:1});return out}
    if(!f.list().some(v=>low(v)===q))out.push({v:txt,nw:1});return Q&&Q.q?out.map(o=>({...o,q:Q.q})):out}
  // on the Lighting Plan each choice is its own Undo step
  const put=(f,fn)=>{const go=()=>{fn();if(f.ext)for(const id in EXT){const x=EXT[id];if(x.k&&F[x.k]===f&&x.o[x.k]!==x.was){x.was=x.o[x.k];x.save(x.o[x.k])}}render()};f.wrap&&window.GroveShots?GroveShots.saved(go):go()};
  function place(){if(!live()||!box)return;const a=(op.i.closest('.gcbx')||op.i).getBoundingClientRect();if(a.bottom<0||a.top>innerHeight){close();return}
    box.style.width=Math.max(200,a.width)+'px';box.style.left=Math.max(6,Math.min(a.left,innerWidth-Math.max(200,a.width)-6))+'px';const V=window.visualViewport,top=V?V.offsetTop:0,bot=V?Math.min(innerHeight,V.offsetTop+V.height):innerHeight;
    // under the box when it fits there (or there's more room there than above); never past the edge of the screen or a phone's keyboard
    const dn=bot-a.bottom-8,up=a.top-top-8;box.style.maxHeight='264px';const h=box.offsetHeight;const below=h<=dn||dn>=up;box.style.maxHeight=Math.max(90,Math.min(264,below?dn:up))+'px';box.style.top=(below?a.bottom+2:a.top-box.offsetHeight-2)+'px'}
  function draw(){if(!op)return;const i=op.i,k=i.dataset.cb,f=F[k],x=sh(i.dataset.id);op.L=opts(i);if(!op.L.length){if(box){box.remove();box=null}i.setAttribute('aria-expanded','false');return}
    if(!box){box=document.createElement('div');box.className='gcbl';box.setAttribute('role','listbox');document.body.appendChild(box);
      box.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse')ev.preventDefault();op&&(op.hold=true)});box.addEventListener('mousedown',ev=>ev.preventDefault());
      box.addEventListener('click',ev=>{const o=ev.target.closest('.o');if(!o||!live())return;op.hold=false;const b=ev.target.closest('button');if(b){drop(b);return}take(op.i,op.L[+o.dataset.n])})}
    op.hi=Math.max(0,Math.min(op.hi,op.L.length-1));const now=f.multi?null:cur(x,k);
    box.innerHTML=op.L.map((o,n)=>`<div class="o${n===op.hi?' hi':''}${o.nw?' nw':''}${!f.multi&&o.v===now?' cur':''}" role="option" aria-selected="${n===op.hi}" data-n="${n}"><span>${o.nw?`Create “${e(o.v)}”`:e(o.v)}${o.q?` × ${o.q}`:''}</span>${f.rm&&!o.nw?`<button type="button" tabindex="-1" aria-label="Remove ${e(o.v)} from the list">✕</button>`:''}</div>`).join('');
    i.setAttribute('aria-expanded','true');place();const h=box.children[op.hi];if(h)h.scrollIntoView({block:'nearest'})}
  const closeOf=i=>{if(op&&op.i.dataset.cb===i.dataset.cb&&op.i.dataset.id===i.dataset.id)close()};
  function open(i){live();if(op&&op.i===i){draw();return}close();op={i,hi:0,L:[]};const x=sh(i.dataset.id);if(x&&!F[i.dataset.cb].multi&&!typed.has(i)){const n=F[i.dataset.cb].list().indexOf(cur(x,i.dataset.cb));if(n>0)op.hi=n}draw()}
  function close(){if(box){box.remove();box=null}if(op){op.i.setAttribute('aria-expanded','false');op=null}}
  // a lens off the list; one in use asks first, then comes off those shots too
  function drop(b){const v=op.L[+b.closest('.o').dataset.n].v;const on=Object.values(SEQ.shots).filter(s=>s.lens===v);if(on.length&&!b.dataset.ok){b.dataset.ok=1;b.className='ask';b.textContent=`Remove · on ${on.length} shot${on.length===1?'':'s'}`;return}
    SEQ.lens=SEQ.lens.filter(l=>l!==v);on.forEach(s=>{s.lens=''});const i=op.i;typed.delete(i);close();i.__dirty=false;render()}
  // put a choice on the shot. stay = the cursor stays in the box for the next one
  // another box's list, open while this one saved: it stays open over the redrawn page
  function draw2(){if(live())draw()}
  function take(i,o,stay){const k=i.dataset.cb,id=i.dataset.id,f=F[k],x=sh(id),ty=typed.has(i);closeOf(i);typed.delete(i);i.__dirty=false;if(!x||!o)return;let v=o.v;if(o.nw&&f.norm)v=f.norm(v);else if(f.put&&!ty)v=f.put(cur(x,k),v);
    if(o.nw&&v&&!f.list().includes(v))f.add(v);
    if(id==='pick'){i.value='';GroveShots.manyPut(v)}else put(f,()=>{if(f.multi){i.value='';if(f.push)f.push(x,v,o.q);else{x[k]=x[k]||[];if(!x[k].includes(v))x[k].push(v)}}else{i.value=v;x[k]=v}});if(op)draw2();
    if(stay!==false){const n=twin(i);if(n){n.focus({preventScroll:true});if(!f.multi)n.select()}}}
  // leaving the box: what was typed counts (the highlighted choice); an emptied Lens or Rig is cleared
  function settle(i,stay){if(!typed.has(i)){closeOf(i);return false}const k=i.dataset.cb,f=F[k],x=sh(i.dataset.id);const q=i.value.trim();
    if(!q){typed.delete(i);i.__dirty=false;closeOf(i);if(!f.multi&&x&&x[k]){put(f,()=>{x[k]=''});if(op)draw2();return true}return false}
    if(f.multi&&!f.push&&x&&(x[k]||[]).concat(f.pre?f.pre(x):[]).some(v=>low(v)===low(q))){typed.delete(i);i.__dirty=false;i.value='';closeOf(i);return false}
    const hi=op&&op.i===i?op.hi:0;const L=opts(i);take(i,L[Math.min(hi,L.length-1)],stay);return true}

  // a comma takes what is before it, like Return; a whole list can be pasted in
  function commas(i){const P=i.value.split(',').map(t=>t.trim()),rest=P.pop(),L=P.filter(Boolean),one=L.length===1&&!rest;const k=i.dataset.cb,f=F[k];
    for(const t of L){i.value=t;typed.add(i);const hi=one&&op&&op.i===i?op.hi:0,x=sh(i.dataset.id);if(!x)return;const O=opts(i),q=low(f.qty?f.qty(t).n:t);const o=one?O[Math.min(hi,O.length-1)]:O.find(o=>low(o.v)===q);if(o)take(i,o);else{i.value='';typed.delete(i)}i=twin(i)||i}
    i.value=rest;if(rest)typed.add(i);else typed.delete(i);if(document.activeElement!==i)i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length);if(op&&op.i===i)op.hi=0;if(rest)open(i);else closeOf(i)}
  // Tab on the Lighting Plan goes from field to field, saving on the way
  const FLD='.gcbi,.lpsrc,.lpnote';
  function tab(i,d){const T=i.closest('table.lp');if(!T)return false;const n=[...T.querySelectorAll(FLD)].indexOf(i)+d;settle(i,false);const b=document.querySelector('table.lp');const t=b&&[...b.querySelectorAll(FLD)][n];if(!t)return false;t.focus({preventScroll:true});if(t.select&&!F[t.dataset.cb]?.tc)t.select();(t.closest('td')||t).scrollIntoView({block:'nearest',inline:'nearest'});return true}
  const isCb=t=>t&&t.classList&&t.classList.contains('gcbi');
  document.addEventListener('pointerdown',()=>{down=true},true);
  for(const n of ['pointerup','pointercancel'])document.addEventListener(n,()=>{setTimeout(()=>{down=false},30)},true);
  document.addEventListener('click',ev=>{const t=ev.target;if(isCb(t)){if(!op||op.i!==t)open(t);if(!F[t.dataset.cb].multi&&!typed.has(t)){t.select();setTimeout(()=>{if(document.activeElement===t&&!typed.has(t))t.select()},0)}return}
    const b=t.closest&&t.closest('[data-cbx]');if(b){const i=b.closest('.gcbx').querySelector('.gcbi');const x=sh(i.dataset.id);if(x&&i.dataset.id==='pick'){GroveShots.manyPut(null,x.gne[+b.dataset.cbx]);return}if(x)put(F[i.dataset.cb],()=>{x[i.dataset.cb].splice(+b.dataset.cbx,1)});return}
    const m=t.closest&&t.closest('.gcbx.mul');if(m&&!t.closest('button,input')){const i=m.querySelector('.gcbi');i.focus();open(i)}});
  document.addEventListener('input',ev=>{if(!isCb(ev.target))return;typed.add(ev.target);{const g=ev.target.previousElementSibling;if(g&&g.classList.contains('gh'))g.textContent=ev.target.value+'\u200b'}if(F[ev.target.dataset.cb].multi&&ev.target.value.includes(',')){commas(ev.target);return}if(op&&op.i===ev.target)op.hi=0;open(ev.target)});
  document.addEventListener('focusout',ev=>{const i=ev.target;if(!isCb(i))return;const go=()=>{if(op&&op.i===i&&op.hold){op.hold=false;return}if(document.activeElement===i)return;if(!document.contains(i)){const n=twin(i);if(n&&document.activeElement===n){live();return}if(op&&op.i===i)close();if(!n||!typed.has(i))return;n.value=i.value;settle(n,false);return}settle(i,false)};
    // a click that leaves the box is let through before the page redraws under it
    const wait=()=>{if(down)setTimeout(wait,20);else go()};setTimeout(wait,0)});
  addEventListener('scroll',ev=>{if(op&&!(box&&box.contains(ev.target)))place()},true);addEventListener('resize',place);if(window.visualViewport)visualViewport.addEventListener('resize',place);
  window.addEventListener('keydown',ev=>{const i=ev.target;if(!isCb(i)||ev.isComposing)return;const k=ev.key,f=F[i.dataset.cb];live();const eat=()=>{ev.preventDefault();ev.stopImmediatePropagation()};
    if((ev.metaKey||ev.ctrlKey)&&!ev.altKey&&k.toLowerCase()==='z'&&!typed.has(i)&&i.closest('table.lp')){eat();close();ev.shiftKey?GroveKeys.redo():GroveKeys.undo();return}
    if(ev.metaKey||ev.ctrlKey||ev.altKey)return;
    if(k==='ArrowDown'||k==='ArrowUp'){eat();if(!op||op.i!==i){open(i);return}if(op.L.length){op.hi=(op.hi+(k==='ArrowDown'?1:op.L.length-1))%op.L.length;draw()}return}
    if(k==='Enter'){eat();if(op&&op.i===i&&op.L.length&&(typed.has(i)?i.value.trim():true))take(i,op.L[op.hi]);else if(typed.has(i))settle(i);else open(i);return}
    if(k==='Escape'){if((op&&op.i===i)||typed.has(i)){eat();const x=sh(i.dataset.id);typed.delete(i);i.__dirty=false;i.value=f.multi||!x?'':cur(x,i.dataset.cb);{const g=i.previousElementSibling;if(g&&g.classList.contains('gh'))g.textContent=i.value+'\u200b'}close()}return}
    if(k==='Backspace'&&f.multi&&!i.value){const x=sh(i.dataset.id);if(x&&i.dataset.id==='pick'&&x.gne.length){eat();close();GroveShots.manyPut(null,x.gne[x.gne.length-1]);return}if(x&&i.dataset.id!=='pick'&&(x[i.dataset.cb]||[]).length){eat();close();put(f,()=>{x[i.dataset.cb].pop()});const n=twin(i);if(n&&f.tc)n.focus({preventScroll:true})}return}
    if(k==='Tab'){if(tab(i,ev.shiftKey?-1:1))eat();return}ev.stopImmediatePropagation()},true);
  // vendors (1.8 home 9): the Budget's list; a new name typed here joins it
  F.ven={n:'vendor',ext:1,list:()=>{try{return window.GroveBB?GroveBB.vendorNames():[]}catch(x){return []}},add:v=>{try{GroveBB.saveVend(v,{})}catch(x){}}};
  function ext(id,k,v,save,label){EXT[id]={k,o:{[k]:v||''},was:v||'',save};return html(id,k,label)}
  window.GroveCombo={html,close,F,ext};
})();
