/* The Grove · Shot Plot diagrams on the Lighting Plan (agreed Dec 11, 9:46–9:50 AM).
   A production links Shot Plot plans in Settings. Shot Plot then writes into the production, for each linked plan:
     sp~<key>          the plan's scenes and setups {id,title,up,by,scenes:[{id,num,head,setups:[{id,name,h,shots,g}]}]}
     spi~<key>~<setup> a picture of that setup's PLAN DIAGRAM {u,w,h,hh} (hh = the setup's fingerprint when drawn)
   Here:
     - From Shot Plot on a Light ID's image slot and a shot's Diagram slot: a picker of the linked plans by scene → setup.
       Never automatic. The Grove keeps its own copy (an img~ record, same size rules as uploads) so teammates without
       Shot Plot see it, and it prints with the Lighting Plan. The copy remembers where it came from (d.sp {key,su,hh}).
     - A setup redrawn in Shot Plot waits as a card: Accept · Deny · Ignore · Review Shot Plot. Ignore parks it under
       Waiting. Nothing stays marked once decided.
     - Build In Shot Plot on a Light ID, with or without a picture: every shot on it is sent the way Send sends it, so the
       shots of all its scenes arrive linked, and Shot Plot opens on its setup (the fixture rows as the setup's notes). The
       first picture comes back by itself while that Light ID has none; after that a redraw waits as a card.
     - One Shot Plot tab (GS9): Review, Build, Send and Open all go through go(). The tab The Grove opened is used again and
       comes forward. A Shot Plot opened by hand can't be brought forward by another page (browsers don't allow it), so it is
       asked first: {t:'go', key, grove, su, sh, shot, build} on the channel cf-shotplot; if it answers {t:'went', key} it has
       gone there itself and no second tab opens. A link can name a shot: &sh = Shot Plot's id for it, &shot = this one's.
   Picking a diagram never changes the Lighting Plan's rows. */
(function(){
  'use strict';
  const SPURL='https://clementine-films.github.io/shot-plot/';
  // the production open in a tool, or on the Hub and in Settings
  const H=()=>window.GroveBoard&&GroveBoard.handle()||window.GroveShell&&GroveShell.handle&&GroveShell.handle()||null;
  const canEdit=()=>{const h=H();return !h||h.canEdit(['seq'])};
  const links=()=>{const h=H();return (((h&&h.doc&&h.doc.settings)||{}).sp||[]).filter(x=>x&&x.id)};
  const idx=key=>{const h=H();const r=h&&h.get('sp~'+key);return r&&r.d&&r.d.scenes?r.d:null};
  const pic=(key,su)=>{const h=H();const r=h&&h.get('spi~'+key+'~'+su);return r&&r.d&&r.d.u?r:null};
  const isLine=t=>t==='lid'||t==='dia';
  function findSu(key,su){const ix=idx(key);if(!ix)return null;for(const sc of ix.scenes)for(const s of sc.setups)if(s.id===su)return {ix,sc,s};return null}
  const suName=(f)=>f?`Sc ${f.sc.num} · ${f.s.name}`:'A Shot Plot setup';
  // pictures in use here that came from Shot Plot
  function uses(){const out=[];if(!window.GroveImg)return out;
    for(const L in SEQ.key){const k=SEQ.key[L];if(k&&k.img){const r=GroveImg.rec(k.img);if(r&&r.d.sp)out.push({t:'lid',o:L,id:k.img,r})}}
    for(const x of Object.values(SEQ.shots)){if(x.dia){const r=GroveImg.rec(x.dia);if(r&&r.d.sp)out.push({t:'dia',o:x.id,id:x.dia,r})}}return out}
  const usedOn=(key,su)=>uses().filter(u=>u.r.d.sp.key===key&&u.r.d.sp.su===su).map(u=>u.t==='lid'?'Light ID '+u.o:'Shot '+GroveImg.label('dia',u.o).replace(/^shot /,''));

  // blob addresses for Shot Plot's pictures, made once per version
  const urls=new Map();
  function url(r){if(!r)return '';const c=urls.get(r.id);if(c&&c.at===r.d.at)return c.url;
    try{const [m,b]=r.d.u.split(',');const mime=(m.match(/data:([^;]+)/)||[])[1]||'image/png';const bin=atob(b);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);
      const u=URL.createObjectURL(new Blob([a],{type:mime}));if(c)URL.revokeObjectURL(c.url);urls.set(r.id,{at:r.d.at,url:u});return u}catch(e){return r.d.u}}
  function fillSp(root){(root||document).querySelectorAll('img[data-spi]').forEach(im=>{const h=H();const r=h&&h.get(im.dataset.spi);const s=url(r&&r.d&&r.d.u?r:null);if(s&&im.getAttribute('src')!==s)im.src=s})}

  // ---- putting a Shot Plot picture on a Light ID or a shot (The Grove's own copy)
  function attach(t,o,key,su,quiet){const h=H();const p=pic(key,su);if(!h||!p||!canEdit())return false;const f=findSu(key,su);
    const id='i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    h.put('img~'+id,{t:'img',ar:'seq',w:['seq'],d:{u:p.d.u,w:p.d.w,h:p.d.h,n:'Shot Plot · '+suName(f),k:t,at:Date.now(),sp:{key,su,hh:p.d.hh}}});
    const old=GroveImg.getRef(t,o);GroveImg.setRef(t,o,id);if(old&&old!==id)GroveImg.drop(old);
    h.note('seq',`${GroveImg.NAME[t]} from Shot Plot (${suName(f)}) added to ${GroveImg.label(t,o)}`);if(!quiet)render();h.flush();return true}

  // ---- opening Shot Plot: one tab
  const TAB='cf-shotplot',mine=()=>{try{return sessionStorage.getItem('cf.sptab')==='1'}catch(e){return false}};
  const chan='BroadcastChannel' in window?new BroadcastChannel('cf-shotplot'):null;
  function href(o){const h=H(),q=[];const add=(k,v)=>{if(v)q.push(k+'='+encodeURIComponent(v))};if(o&&o.key){add('grove',h&&h.id);add('plot',o.key);
      // a personal plan is kept under its owner, who linked it
      const l=links().find(x=>x.id===o.key);if(l&&!l.team&&l.by)add('by',l.by);add('su',o.su);const x=o.shot&&SEQ.shots[o.shot];add('sh',o.sh||x&&x.spk===o.key&&x.spx);add('shot',o.shot);if(o.build)add('build',b64(o.build));add('scout',o.scout);add('room',o.room)}return SPURL+(q.length?'?'+q.join('&'):'')}
  // asks an open Shot Plot: here = it has this plan open · went = it took itself to what was asked for
  function ask(o,fn){if(!chan||!o.key){fn({});return}const r={},h=H(),x=o.shot&&SEQ.shots[o.shot];const on=ev=>{const d=ev.data;if(d&&d.key===o.key&&(d.t==='here'||d.t==='went'))r[d.t]=true};chan.addEventListener('message',on);
    chan.postMessage({t:'who',key:o.key});if(!o.quiet)chan.postMessage({t:'go',key:o.key,grove:h&&h.id,su:o.su||'',sh:o.sh||x&&x.spx||'',shot:o.shot||'',build:o.build||null});setTimeout(()=>{chan.removeEventListener('message',on);fn(r)},180)}
  function openTab(o,r){const u=href(o);let w=null,had=false;try{w=window.open('',TAB)}catch(e){}if(!w){window.open(u,TAB);return}
    try{had=w.location.href!=='about:blank'}catch(e){had=true}if(r.went&&!had){w.close();toast('Open In Your Shot Plot Tab');return}try{sessionStorage.setItem('cf.sptab','1')}catch(e){}
    // already there with this plan and nothing in it to show, or it has gone there itself: only brought forward
    if(!(had&&(r.went||r.here&&!o.su&&!o.shot&&!o.build)))w.location.href=u;try{w.focus()}catch(e){}}
  function go(o){o=o||{};
    // inside Shot Plot's Split View the plan is on the other side already
    if(window.GroveAlone&&GroveAlone.tell('go',{key:o.key||'',su:o.su||'',shot:o.shot||'',sh:o.sh||((o.shot&&SEQ.shots[o.shot])||{}).spx||'',build:o.build||null}))return;
    // the scout is opened by its address: a Shot Plot that is open already can't be asked to go to a room
    if(o.scout||o.room){openTab(o,{});return}
    ask(o,r=>{if(r.went&&!mine()){toast('Open In Your Shot Plot Tab');return}openTab(o,r)})}
  // a plain link to Shot Plot (the header, Settings): the same tab, unless a new one is asked for with ⌘ or the middle button
  function link(ev,key){if(ev&&(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button))return true;if(ev)ev.preventDefault();go({key:key||''});return false}

  // ---- the picker
  let pk=null;
  function defaultScene(t,o){const sc=t==='lid'?((Object.values(SEQ.shots).find(x=>x.light===o)||{}).sc):(SEQ.shots[o]||{}).sc;return sc!=null?String(sc).toUpperCase():null}
  function pick(t,o){if(!canEdit())return;const L=links();if(!L.length)return;pk={t,o,sel:null,sc:null};const want=defaultScene(t,o);
    for(const l of L){const ix=idx(l.id);if(!ix)continue;const sc=ix.scenes.find(s=>String(s.num).toUpperCase()===want&&s.setups.length)||null;if(sc){pk.sc=l.id+'|'+sc.id;break}}
    if(!pk.sc)for(const l of L){const ix=idx(l.id);const sc=ix&&ix.scenes.find(s=>s.setups.length);if(sc){pk.sc=l.id+'|'+sc.id;break}}
    draw()}
  function draw(){if(!pk)return;const L=links();const many=L.length>1;const what=pk.t==='lid'?'Light ID '+pk.o:GroveImg.label(pk.t,pk.o).replace(/^shot /,'Shot ');
    const left=L.map(l=>{const ix=idx(l.id);const head=many?`<div class="spk-g">${esc(l.title||'Untitled plan')}</div>`:'';
      if(!ix)return head+`<div class="spk-none">Save the plan in Shot Plot first.</div>`;
      const scs=ix.scenes.filter(s=>s.setups.length);if(!scs.length)return head+`<div class="spk-none">No setups in this plan yet.</div>`;
      return head+scs.map(s=>{const k=l.id+'|'+s.id;return `<button type="button" class="spk-sc${pk.sc===k?' on':''}" onclick="spkSc('${esc(k)}')">Sc ${esc(s.num)}<i>${esc(s.head||'')} · ${s.setups.length} setup${s.setups.length===1?'':'s'}</i></button>`}).join('')}).join('');
    let right='';if(pk.sc){const [key,scid]=pk.sc.split('|');const ix=idx(key);const sc=ix&&ix.scenes.find(s=>s.id===scid);
      if(sc)right=sc.setups.map(s=>{const p=pic(key,s.id);const on=pk.sel===key+'|'+s.id;const u=usedOn(key,s.id);
        return `<button type="button" class="spk-su${on?' on':''}" ${p?'':'disabled'} onclick="spkSel('${esc(key+'|'+s.id)}')" ondblclick="spkUse()"><span class="dg">${p?`<img data-spi="spi~${esc(key)}~${esc(s.id)}" alt="Plan diagram, ${esc(s.name)}">`:'<span>No picture yet.</span>'}</span>
          <b>${esc(s.name)}</b><i>${u.length?'On '+esc(u.join(', ')):s.shots&&s.shots.length?esc(s.shots.join(', ')):''}</i></button>`}).join('')}
    const selName=pk.sel?(()=>{const [k,su]=pk.sel.split('|');const f=findSu(k,su);return f?f.s.name:''})():'';
    const b=modal(`<div class="spk"><div class="hd"><h2>From Shot Plot · ${esc(what)}</h2><button type="button" class="x" aria-label="Close" onclick="closeModal()">×</button></div>
      <div class="spk-b"><div class="spk-l">${left}</div><div class="spk-r">${right||'<div class="spk-none">Pick a scene.</div>'}</div></div>
      <div class="spk-f"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn or" ${pk.sel?'':'disabled'} onclick="spkUse()">${pk.sel?'Use '+esc(selName):'Use this setup'}</button></div></div>`);
    b.classList.add('spkbox');fillSp(b)}
  function use(){if(!pk||!pk.sel)return;const [key,su]=pk.sel.split('|');const {t,o}=pk;pk=null;closeModal();attach(t,o,key,su)}

  // ---- Build in Shot Plot (a Light ID with no picture)
  function b64(o){return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
  function build(L,key){const h=H();const k=SEQ.key[L];if(!h||!k)return;const ls=links();if(!ls.length)return;
    if(!key&&ls.length>1){const b=modal(`<div class="spk"><div class="hd"><h2>Build Light ID ${esc(L)} In Which Plan?</h2><button type="button" class="x" aria-label="Close" onclick="closeModal()">×</button></div>
      <div class="spk-pl">${ls.map(l=>`<button type="button" class="btn" onclick="closeModal();spkBuild('${esc(L)}','${esc(l.id)}')">${esc(l.title||'Untitled plan')}</button>`).join('')}</div></div>`);b.classList.add('spkbox');return}
    key=key||ls[0].id;const X=Object.values(SEQ.shots).filter(x=>x.light===L).sort((a,b)=>scCmp(a.sc,b.sc)||String(a.sh).localeCompare(String(b.sh),undefined,{numeric:true}));
    const headOf=sc=>{const s=S[sc];return s?`${s.ie||'INT'}. ${s.set||''}${s.dn?' - '+s.dn:''}`:''};const by=new Map();for(const x of X){const k=String(x.sc);by.has(k)?by.get(k).push(x):by.set(k,[x])}
    const scs=[...by].map(([sc,Y])=>({sc,sid:(S[sc]||{}).sdi||'',head:headOf(sc),shots:Y.map(x=>({id:x.id,num:shotNm(x)}))}));
    // no shots yet: a scene the plan already has, so an older Shot Plot doesn't make another Scene 1 (none says there are none)
    const ix=idx(key),sc=scs.length?scs[0].sc:ix&&ix.scenes.length?String(ix.scenes[0].num):'';
    const o={pid:h.id,L,sc,head:scs.length?scs[0].head:'',shots:scs.length?scs[0].shots.map(z=>z.num):[],scs,act:{},note:k.note||'',
      rows:(k.rows||[]).map(r=>({role:(r.role||[]).join(' / '),fix:(r.fix||[]).map(f=>`${f.n} ×${+f.q||1}`),grip:(r.grip||[]).join(', '),gel:(r.gel||[]).join(', '),dim:r.dim||'',mount:r.mount||''}))};
    if(!scs.length)o.none=1;(scs[0]?by.get(scs[0].sc):[]).forEach(x=>{if(x.act)o.act[shotNm(x)]=x.act});
    (SEQ.spb=SEQ.spb||{})[L]={key,at:Date.now()};
    // its setup may have been let go when an earlier Light ID with this letter was deleted
    if(ix&&window.GroveSPI)for(const z of ix.scenes)for(const su of z.setups)if(su.g&&su.g.pid===h.id&&su.g.L===L)GroveSPI.ungone(key,su.id);
    if(X.length&&window.GroveSPS)GroveSPS.mark(X,key);render();const ex=k.sp&&k.sp.key===key?k.sp.su:'';go({key,su:ex,build:o})}
  // a setup built for a Light ID comes back by itself, once, while that Light ID still has no picture
  function takeBuilt(){if(!canEdit())return false;let did=false;const h=H();if(!h)return false;
    for(const l of links()){const ix=idx(l.id);if(!ix)continue;for(const sc of ix.scenes)for(const s of sc.setups){const g=s.g;if(!g||g.pid!==h.id||!g.L||g.s&&!(SEQ.spb||{})[g.L]||window.GroveSPI&&GroveSPI.gone(l.id,s.id))continue;const k=SEQ.key[g.L];
      if(!k||(k.img&&GroveImg.has(k.img))||!pic(l.id,s.id))continue;if(attach('lid',g.L,l.id,s.id,true)){did=true;if(SEQ.spb)delete SEQ.spb[g.L]}}}
    return did}

  // ---- the slot buttons (added by grove-uploads.js). has = the slot already holds a picture (shown beside Replace)
  function extra(t,o,has){if(!isLine(t)||!canEdit()||!links().length)return '';
    const wait=t==='lid'&&SEQ.spb&&SEQ.spb[o],B=wait?'Open In Shot Plot Again':'Build In Shot Plot';
    if(has)return `<button type="button" onclick="spkPick('${t}','${esc(o)}')">From Shot Plot</button>${t==='lid'?`<button type="button" onclick="spkBuild('${esc(o)}')">${B}</button>`:''}`;
    return `<div class="spk-act"><button type="button" class="btn" onclick="spkPick('${t}','${esc(o)}')">From Shot Plot</button>${t==='lid'?`<button type="button" class="btn" onclick="spkBuild('${esc(o)}')">${B}</button>`:''}</div>`}

  // ---- redrawn in Shot Plot: waiting decisions
  function pending(){const out=[];for(const u of uses()){const sp=u.r.d.sp;const p=pic(sp.key,sp.su);if(!p||!p.d.hh||p.d.hh===sp.hh||sp.den===p.d.hh)continue;
    out.push(Object.assign({},u,{p,ign:sp.ign===p.d.hh}))}return out}
  function setSp(u,patch,newPic){const h=H();if(!h||!canEdit())return;const d=Object.assign({},u.r.d,newPic||{},{sp:Object.assign({},u.r.d.sp,patch),at:Date.now()});h.put('img~'+u.id,{t:'img',ar:'seq',w:['seq'],d});h.flush()}
  function decide(id,how){const u=pending().find(x=>x.id===id);if(!u)return;const f=findSu(u.r.d.sp.key,u.r.d.sp.su);const h=H();
    if(how==='a'){setSp(u,{hh:u.p.d.hh,den:null,ign:null},{u:u.p.d.u,w:u.p.d.w,h:u.p.d.h,n:'Shot Plot · '+suName(f)});if(h)h.note('seq',`Redrawn diagram from Shot Plot (${suName(f)}) taken on ${GroveImg.label(u.t,u.o)}`)}
    else if(how==='d')setSp(u,{den:u.p.d.hh,ign:null});
    else if(how==='i')setSp(u,{ign:u.p.d.hh});
    render()}
  function review(id){const u=pending().find(x=>x.id===id)||uses().find(x=>x.id===id);if(!u)return;const sp=u.r.d.sp;go({key:sp.key,su:sp.su,shot:u.t==='dia'?u.o:''})}
  function card(u){const f=findSu(u.r.d.sp.key,u.r.d.sp.su);const h=H();const by=u.p.by&&h?h.nameOf(u.p.by):'';const where=u.t==='lid'?'Light ID '+esc(u.o):'Shot '+esc(GroveImg.label('dia',u.o).replace(/^shot /,''));
    const ed=canEdit();
    return GroveChange.card({cls:'spk-gc',src:'SHOT PLOT · DIAGRAM REDRAWN',who:[by,GroveChange.when(u.p.up)].filter(Boolean).join(', '),title:`${esc(suName(f))} → ${where}`,
      rows:[[u.t==='lid'?'LIGHTING PLAN':'SHOT LIST',[`<div class="spk-cmp"><figure><img data-img="${esc(u.id)}" alt="Now"><figcaption>Now</figcaption></figure><b aria-hidden="true">→</b><figure><img data-spi="${esc(u.p.id)}" alt="Redrawn"><figcaption>Redrawn in Shot Plot</figcaption></figure></div>`]]],
      btns:ed?[{l:'Accept',p:1,on:`spkDo('${esc(u.id)}','a')`},{l:'Deny',on:`spkDo('${esc(u.id)}','d')`},u.ign?null:{l:'Ignore',on:`spkDo('${esc(u.id)}','i')`},{l:'Review Shot Plot',on:`spkReview('${esc(u.id)}')`}]:[{l:'Review Shot Plot',on:`spkReview('${esc(u.id)}')`}]})}
  function cards(kind){const P=pending().filter(u=>!kind||u.t===kind);if(!P.length||!window.GroveChange)return '';
    const now=P.filter(u=>!u.ign),wt=P.filter(u=>u.ign);
    return now.map(card).join('')+(wt.length?`<details class="spk-wait"><summary>Waiting · ${wt.length}</summary>${GroveChange.list('IGNORED FOR NOW',wt.map(card))}</details>`:'')}

  // ---- wiring: the Lighting Plan shows every redraw; the Shot List shows shot diagrams
  const wrap=(name,kind)=>{const f=window[name];if(typeof f!=='function')return;const g=window[name]=function(){const h=f.apply(this,arguments);const c=cards(kind);return c?h.replace('<div class="sqbar">',c+'<div class="sqbar">'):h};try{if(name==='planHTML')planHTML=g;if(name==='shotListHTML')shotListHTML=g}catch(e){}};
  wrap('planHTML',null);wrap('shotListHTML','dia');
  const _r=render;render=function(){_r();try{if(typeof PROD!=='undefined'&&PROD&&takeBuilt())_r()}catch(e){console.warn(e)}fillSp();if(window.GroveImg)GroveImg.fill()};
  // a change from Shot Plot arrives: draw again if it matters here
  let hooked=null;GroveBoard.opened(()=>{const h=H();if(!h||hooked===h)return;hooked=h;h.on(ids=>{if(ids.some(i=>/^spi?~/.test(i))&&typeof page!=='undefined'&&/Lighting Plan|Shot List|Day Shooting Order/.test(page))GroveKeep.free(render)})});

  Object.assign(window,{spkPick:pick,spkSc(k){if(!pk)return;pk.sc=k;pk.sel=null;draw()},spkSel(k){if(!pk)return;pk.sel=k;draw()},spkUse:use,spkBuild:build,spkDo:decide,spkReview:review});
  window.GroveSPD={extra,pending,uses,links,idx,pic,attach,cards,go,link,href,ask};

  const css=`
.spkbox{width:min(980px,94vw)!important;max-width:none!important}
.spk .hd{display:flex;align-items:center;justify-content:space-between;gap:20px}.spk .hd h2{margin:0}.spk .x{background:none;border:0;font-size:26px;line-height:1;cursor:pointer;color:#111}
.spk-b{display:grid;grid-template-columns:230px minmax(0,1fr);border:1.5px solid #111;margin:12px 0;min-height:340px;max-height:64vh}
.spk-l{border-right:1.5px solid #111;overflow:auto}.spk-r{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px;padding:14px;overflow:auto;align-content:start}
.spk-g{padding:8px 12px;font:900 11px Lato,sans-serif;letter-spacing:.06em;color:#bd5103;border-bottom:1px solid #111}
.spk-sc{display:block;width:100%;text-align:left;background:#fff;border:0;border-bottom:1px solid #111;padding:9px 12px;font:900 12.5px Lato,sans-serif;color:#111;cursor:pointer}
.spk-sc i{display:block;font-style:normal;font-weight:700;font-size:11px}.spk-sc.on{background:#111;color:#fff}.spk-sc:hover:not(.on){background:#f6ece3}
.spk-su{display:block;text-align:left;background:#fff;border:1.5px solid #111;padding:0;cursor:pointer;font:400 12px Lato,sans-serif;color:#111}
.spk-su .dg{display:flex;align-items:center;justify-content:center;aspect-ratio:1650/1275;border-bottom:1.5px solid #111;background:#fff;padding:0}.spk-su .dg img{width:100%;height:100%;object-fit:contain;display:block}
.spk-su .dg span{padding:10px;font-weight:700;font-size:11.5px;text-align:center}
.spk-su b{display:block;padding:6px 8px 0;font-weight:900}.spk-su i{display:block;font-style:normal;font-weight:700;font-size:11px;padding:2px 8px 7px}
.spk-su.on{outline:3px solid #bd5103;outline-offset:2px}.spk-su:disabled{cursor:default}
.spk-none{padding:12px;font-size:12.5px}
.spk-f{display:flex;justify-content:flex-end;gap:8px}.spk-f .btn:disabled{opacity:.5;cursor:default}
.spk-pl{display:flex;flex-direction:column;gap:8px;margin-top:12px;align-items:flex-start}
.spk-act{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.spk-act .btn{font-size:11.5px}
.spk-wt{font-size:11.5px;font-weight:700;margin-top:4px}
.spk-cmp{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.spk-cmp figure{margin:0;width:220px}.spk-cmp img{width:100%;aspect-ratio:1650/1275;object-fit:contain;border:1.5px solid #111;background:#fff;display:block}
.spk-cmp figcaption{font:900 11px Lato,sans-serif;margin-top:3px}.spk-cmp b{font-size:20px}
.spk-gc{max-width:780px}.spk-wait{margin:0 0 14px;max-width:780px}.spk-wait>summary{cursor:pointer;font:900 12px Lato,sans-serif;padding:4px 0}
@media(max-width:700px){.spk-b{grid-template-columns:1fr;max-height:none}.spk-l{border-right:0;border-bottom:1.5px solid #111;max-height:180px}.spk-r{grid-template-columns:1fr 1fr}.spk-cmp figure{width:140px}}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();
