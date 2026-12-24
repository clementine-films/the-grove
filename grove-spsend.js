/* The Grove · Send To Shot Plot (approved as mocked by Arsh Dhillon, Dec 20: design/send-to-shot-plot).
   A button on the Shot List beside Columns, and in the picked-shots bar. The window picks shots by scene, by day or the picked ones.
   For each linked plan The Grove keeps one record, sps~<plan>, that Shot Plot reads while the plan is open:
     shots {<shot id>: {sc, f:{num, act, type, mv, lens, rig, cast, L}, u: Shot Plot's shot id, o: 1 = sent to another plan}}  (the whole Shot List,
       so "From The Grove…" in Shot Plot can offer it) · send {<shot id>: when} · del {<shot id>: when removed here} ·
     sc {<scene>: {ie, loc, tod, cast}} · su {<Light ID>: the setup it came from}
   A sent shot: x.spk = the plan, x.spt = when, x.spx = Shot Plot's id for it (known once Shot Plot has it).
   In step, field by field. Shot Plot's copy of the plan (sp~<plan>) carries, for each linked shot, sx.g = {pid, id, b, p}:
     b = what Shot Plot last took from here, p = what was changed there since. A change made there is taken only while b is
     still what this shot says; when both sides changed, nothing is taken and Shot Plot's card asks. So every conflict is
     decided in one place. Day, times, takes, reset, pickup-safe, notes and G&E never go. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const can=()=>{const h=H();return !!h&&h.canEdit(['seq'])};
  const links=()=>window.GroveSPD?GroveSPD.links():[];
  const idx=k=>window.GroveSPD?GroveSPD.idx(k):null;
  const low=t=>String(t??'').trim().toLowerCase();const U=t=>String(t??'').trim().toUpperCase();
  const LAB={num:'Shot',act:'Action',type:'Type',mv:'Movement',lens:'Lens',rig:'Rig',cast:'Cast',L:'Light ID'};

  // ---------- one shot's fields as words
  const names=L=>(L||[]).filter(k=>CAST[k]).slice().sort(castCmp).map(k=>CAST[k].ch||String(castNo(k)));
  const tok=x=>({num:shotNm(x),act:x.act||'',type:(x.type||[]).join(', '),mv:(x.mv||[]).join(', '),lens:x.lens||'',rig:x.rig||'',cast:names(x.cast).join(', '),L:x.light&&SEQ.key[x.light]?x.light:''});
  // Shot Plot's words → this Shot List's
  const SIZE={EWS:'EWS',WS:'Wide',FS:'Full Shot',MWS:'MW',MS:'Medium',MCU:'MCU',CU:'CU',ECU:'ECU',Insert:'Insert',OTS:'OTS','2-Shot':'Two Shot',POV:'POV'};
  const MOVE={Static:'Static','Pan left':'Pan','Pan right':'Pan',Pan:'Pan','Tilt up':'Tilt','Tilt down':'Tilt',Tilt:'Tilt','Push in':'Push In','Pull out':'Pull Out','Dolly / track':'Tracking',Arc:'Arc','Crane / jib':'Crane Up',Handheld:'Handheld Float',Zoom:'Zoom In','Zoom in':'Zoom In','Zoom out':'Zoom Out','Whip pan':'Whip Pan'};
  const RIG={'Baby legs (100mm)':'Baby Legs','Sticks (tripod)':'Sticks',Dolly:'Dolly (Track)',Shoulder:'Shoulder Rig','Jib / crane':'Jib','Hi-hat':'Hi-Hat','Ladder + hi-hat':'Ladder + Hi-Hat','Car mount':'Car Mount'};
  const word=(M,f,v)=>{const t=M[v]||v;const F=window.GroveCombo&&GroveCombo.F[f];if(F&&t){const o=F.list().find(y=>low(y)===low(t));if(o)return o;F.add(t)}return t};
  // what came from Shot Plot put on the shot; false = it can't be used here
  function set(x,f,v){v=String(v??'').trim();
    if(f==='act'){x.act=v;return true}
    if(f==='type'){x.type=v?[word(SIZE,'type',v)]:[];return true}
    if(f==='mv'){x.mv=v.split(' + ').filter(Boolean).map(m=>word(MOVE,'mv',m));return true}
    if(f==='lens'||f==='rig'){x[f]=v?word(f==='rig'?RIG:{},f,v):'';return true}
    if(f==='num'){const b=U(scBase(x.sc)),n=U(v);const sh=n.startsWith(b)&&n.length>b.length?n.slice(b.length):n;if(!sh||Object.values(SEQ.shots).some(y=>y!==x&&scBase(y.sc)===scBase(x.sc)&&U(y.sh)===sh))return false;x.sh=sh;return true}
    if(f==='cast'){const N=v.split(',').map(low).filter(Boolean),K=castKs().filter(k=>N.includes(low((CAST[k]||{}).ch)));if(N.length&&!K.length)return false;x.cast=K.map(k=>isNaN(k)?k:+k).sort((a,b)=>a-b);return true}
    if(f==='L'){if(v&&!SEQ.key[v])return false;if(v)lpAssignQuiet(x,v);else{if(window.lpGiveBack)lpGiveBack(x);x.light=''}return true}
    return false}
  const lpAssignQuiet=(x,L)=>{x.light=L;if(SEQ.noL)delete SEQ.noL[x.sc];if(window.lpTakeGE)lpTakeGE(L,[x.id])};

  // ---------- Shot Plot's shots: by id, and by name in a scene
  function plan(key){const ix=idx(key);const by={},nm={},g={};if(ix){const h=H();for(const sc of ix.scenes)for(const su of sc.setups)for(const s of su.sx||[]){const o={s,su,sc};by[s.id]=o;nm[U(sc.num)+'|'+U(s.num)]=o;if(s.g&&h&&s.g.pid===h.id)g[s.g.id]=o}}return {ix,by,nm,g}}
  const FW={'Static':'Static'};for(const k in MOVE)FW[low(MOVE[k])]=k;
  const FS={wide:'WS','wide zoom':'WS',master:'WS',establishing:'EWS','mw zoom':'MWS',cowboy:'MWS','three shot / group':'MS','mcu zoom':'MCU',single:'MCU','clean single':'MCU','dirty single':'OTS',reverse:'OTS','cu zoom':'CU',reaction:'CU',cutaway:'Insert'};for(const k in SIZE)FS[low(SIZE[k])]=k;
  const FM={truck:'Dolly / track',follow:'Dolly / track',lead:'Dolly / track','dolly in':'Push in','dolly out':'Pull out','pan & tilt':'Pan','boom up':'Crane / jib','boom down':'Crane / jib','crane up':'Crane / jib','crane down':'Crane / jib','dolly zoom':'Zoom'};
  // what Send would change on a shot Shot Plot already has
  function changed(x,o,key){const t=tok(x),s=o.s;
    if(x.spk===key&&s.g&&s.g.id===x.id)return Object.keys(LAB).filter(f=>t[f]!==String((s.g.b||{})[f]??''));
    const out=[];if(t.num&&U(t.num)!==U(s.num))out.push('num');if(t.act&&t.act!==(s.d||''))out.push('act');
    if(x.type&&x.type.length&&!x.type.some(v=>(FS[low(v)]||v)===s.sz))out.push('type');if(x.mv&&x.mv.length&&!x.mv.some(v=>(FM[low(v)]||FW[low(v)]||v)===String(s.mv||'').split(' + ')[0]))out.push('mv');
    const mm=v=>(String(v||'').match(/\d+(\.\d+)?/)||[''])[0];if(t.lens&&s.ln!=null&&mm(t.lens)!==mm(s.ln))out.push('lens');if(t.rig&&s.rg!=null&&low(RIG[s.rg]||s.rg)!==low(t.rig))out.push('rig');if(t.cast&&s.cs!=null&&low(t.cast)!==low(s.cs))out.push('cast');return out}
  const there=(x,P)=>P.g[x.id]||(x.spx&&P.by[x.spx])||P.nm[U(x.sc)+'|'+U(shotNm(x))]||P.nm[U(scBase(x.sc))+'|'+U(shotNm(x))]||null;
  function state(x,key,P){const o=there(x,P);if(!o)return x.spk===key&&!x.spx?{t:'Sent',c:'',go:false}:{t:'New',c:'n',go:true};
    const C=changed(x,o,key);return C.length?{t:C.map(f=>LAB[f]).join(', '),c:'c',go:true}:x.spk===key?{t:'Up To Date',c:'',go:false}:{t:'Up To Date',c:'',go:false,link:true}}

  // ---------- the record Shot Plot reads
  function build(key){const h=H(),shots={},send={},sc={},su={};const old=(h.get('sps~'+key)||{}).d||{};
    for(const x of seqShots()){const e=shots[x.id]={sc:String(x.sc),f:tok(x)};if(x.spx)e.u=x.spx;if(x.spk===key)send[x.id]=x.spt||1;else if(x.spk)e.o=1;
      const k=String(x.sc);if(!sc[k]){const s=S[k]||{};sc[k]={ie:s.ie||'',loc:s.set||'',tod:s.dn||'',cast:names(s.cast).join(', ')}}}
    for(const L in SEQ.key){const s=SEQ.key[L].sp;if(s&&s.key===key)su[L]=s.su}
    // a sent shot that isn't here any more was removed; one that is back (Undo) wasn't
    const del={};for(const id in old.del||{})if(!shots[id])del[id]=old.del[id];if(Object.keys(shots).length||Object.keys(SEQ.shots).length===0)for(const id in old.send||{})if(!shots[id]&&!del[id])del[id]=Date.now();
    return {v:1,title:(h.doc&&h.doc.title)||'',shots,send,sc,su,del}}
  let wt=0;
  function write(now){clearTimeout(wt);const go=()=>{const h=H();if(!h||!can()||typeof PROD==='undefined'||!PROD||!SEQ||!SEQ.shots||typeof SCN!=='undefined'&&SCN)return;
      for(const l of links()){const r=h.get('sps~'+l.id),d=build(l.id),o=(r&&r.d)||null;if(!o&&!Object.keys(d.shots).length)continue;if(o&&JSON.stringify(Object.assign({},o,{at:0}))===JSON.stringify(Object.assign({},d,{at:0})))continue;
        GroveQ(()=>h.put('sps~'+l.id,{t:'spsend',ar:'seq',w:['seq'],d:Object.assign(d,{at:Date.now()})}));if(now)h.flush()}};
    if(now)go();else wt=setTimeout(go,1200)}

  // ---------- what was changed in Shot Plot since (run before every draw's import check)
  let busy=false;
  function take(){if(busy||!can()||typeof SEQ==='undefined'||!SEQ||!SEQ.shots)return false;busy=true;let did=false;const note={};
    try{for(const l of links()){const P=plan(l.id);if(!P.ix)continue;const live=!!((SEQ.spl||{})[l.id]||{}).on;
        for(const id in P.g){const x=SEQ.shots[id],o=P.g[id],s=o.s;if(!x||x.spk&&x.spk!==l.id)continue;
          if(!x.spk){x.spk=l.id;x.spt=s.g.at||1;did=true}if(x.spx!==s.id){x.spx=s.id;did=true}
          const p=s.g.p||{},b=s.g.b||{},t=tok(x);for(const f in p){if(!LAB[f]||t[f]!==String(b[f]??''))continue;if(f==='L'&&live)continue;const was=t[f];if(set(x,f,p[f])&&tok(x)[f]!==was){did=true;(note[shotNm(x)]=note[shotNm(x)]||[]).push(LAB[f])}}}
        // taken out of the plan: the shot stays here, no longer linked
        for(const x of Object.values(SEQ.shots))if(x.spk===l.id&&x.spx&&!P.by[x.spx]&&!P.g[x.id]){delete x.spk;delete x.spx;delete x.spt;did=true}}
      const lk=new Set(links().map(l=>l.id));if(links().length||H().doc)for(const x of Object.values(SEQ.shots))if(x.spk&&!lk.has(x.spk)){delete x.spk;delete x.spt;did=true}
    }catch(e){console.warn('shot plot',e)}finally{busy=false}
    const N=Object.keys(note),h=H();if(N.length&&h)h.note('seq',`${N.map(n=>`${n} (${note[n].join(', ')})`).join(' · ')} changed in Shot Plot`);return did}

  // ---------- the window
  let W=null,box=null,from=null;
  const picks=()=>window.GroveShots&&GroveShots.picked?GroveShots.picked():[];
  const dayList=()=>Object.keys(SEQ.days||{}).map(Number).filter(d=>(SEQ.days[d].rows||[]).some(r=>r.t==='SHOT')).sort((a,b)=>a-b);
  function open(mode,ids){if(!can()||!links().length)return;const D=dayList();from=document.activeElement;W={mode:mode||'sc',picked:ids||picks(),off:new Set(),day:D.includes(+seqDay)?+seqDay:D[0],key:(links()[0]||{}).id};
    if(!box){box=document.createElement('div');box.className='gs2p';document.body.appendChild(box);box.addEventListener('click',click);box.addEventListener('change',change)}box.classList.add('on');draw();const f=box.querySelector('.go:not(:disabled)')||box.querySelector('.hd button');if(f)f.focus()}
  function close(){if(!W)return;W=null;box.classList.remove('on');box.innerHTML='';if(from&&document.contains(from)&&from.focus)from.focus({preventScroll:true});from=null}
  function list(){const L=seqShots();return W.mode==='pick'?L.filter(x=>W.picked.includes(x.id)):W.mode==='day'?L.filter(x=>seqSched(x.id).includes(W.day)):L}
  function draw(){if(!W)return;const P=plan(W.key),L=list(),by=new Map();for(const x of L){const k=String(x.sc);by.has(k)?by.get(k).push(x):by.set(k,[x])}
    const st=new Map(L.map(x=>[x.id,state(x,W.key,P)]));const go=L.filter(x=>!W.off.has(x.id)&&st.get(x.id).go);let h='';
    for(const [sc,X] of by){const s=S[sc]||{};const G=new Map();for(const x of X){const l=x.light&&SEQ.key[x.light]?x.light:'';G.has(l)?G.get(l).push(x):G.set(l,[x])}const on=X.filter(x=>!W.off.has(x.id)).length;
      h+=`<label class="sc"><input type="checkbox" data-sc="${esc(sc)}" ${on?'checked':''} ${on&&on<X.length?'data-some':''}>Sc ${esc(sc)}${s.set?' · '+esc(s.set):''}</label>`;
      for(const [l,Y] of G){h+=`<div class="li">${l?'Light ID '+esc(l):'No Light ID'}</div>`;for(const x of Y){const q=st.get(x.id);h+=`<label class="sh"><input type="checkbox" data-id="${esc(x.id)}" ${W.off.has(x.id)?'':'checked'}><b>${esc(shotNm(x))}</b><span>${esc(x.act||'')}</span><span class="st ${q.c}">${esc(q.t)}</span></label>`}}}
    const D=dayList(),K=links(),ls=box.querySelector('.ls'),top=ls&&W.was===W.mode+W.day?ls.scrollTop:0;W.was=W.mode+W.day;const a=document.activeElement,k=a&&box.contains(a)&&['id','sc','m','k'].map(n=>a.dataset[n]!=null?`[data-${n}="${CSS.escape(a.dataset[n])}"]`:'').find(Boolean);
    box.innerHTML=`<div class="bx" role="dialog" aria-modal="true" aria-label="Send To Shot Plot"><div class="hd"><h2>Send To Shot Plot</h2><button type="button" data-k="x" aria-label="Close">✕</button></div>
      <div class="tb"><button type="button" class="b ${W.mode==='sc'?'on':''}" aria-pressed="${W.mode==='sc'}" data-m="sc">Scenes</button>${D.length?`<button type="button" class="b ${W.mode==='day'?'on':''}" aria-pressed="${W.mode==='day'}" data-m="day">A Day</button>${W.mode==='day'?`<select data-k="day" aria-label="Day">${D.map(d=>`<option value="${d}" ${d===W.day?'selected':''}>Day ${d}</option>`).join('')}</select>`:''}`:''}${W.picked.length?`<button type="button" class="b ${W.mode==='pick'?'on':''}" aria-pressed="${W.mode==='pick'}" data-m="pick">Picked Shots · ${W.picked.length}</button>`:''}${K.length>1?`<select class="sp" data-k="plan" aria-label="Plan">${K.map(l=>`<option value="${esc(l.id)}" ${l.id===W.key?'selected':''}>${esc(l.title||'Untitled Plan')}</option>`).join('')}</select>`:''}</div>
      <div class="ls">${h||'<div class="no">No shots yet.</div>'}</div><div class="ft"><button type="button" class="go" data-k="go" ${go.length?'':'disabled'}>${go.length?`Send ${go.length} Shot${go.length===1?'':'s'}`:L.length?'Up To Date':'Send'}</button></div></div>`;
    box.querySelectorAll('[data-some]').forEach(i=>{i.indeterminate=true});box.querySelector('.ls').scrollTop=top;if(k){const f=box.querySelector(k);if(f&&!f.disabled)f.focus({preventScroll:true});else box.querySelector('.hd button').focus()}}
  function click(ev){const t=ev.target;if(t===box||t.closest('[data-k=x]')){close();return}const m=t.closest('[data-m]');if(m){W.mode=m.dataset.m;draw();return}if(t.closest('[data-k=go]'))send()}
  function change(ev){const t=ev.target;if(t.dataset.k==='day')W.day=+t.value;else if(t.dataset.k==='plan')W.key=t.value;else if(t.dataset.id)t.checked?W.off.delete(t.dataset.id):W.off.add(t.dataset.id);
    else if(t.dataset.sc)for(const x of list())if(String(x.sc)===t.dataset.sc)t.checked?W.off.delete(x.id):W.off.add(x.id);draw()}
  function send(){if(!W||!can())return;const key=W.key,P=plan(key),h=H();const L=list().filter(x=>!W.off.has(x.id)),go=L.filter(x=>state(x,key,P).go),lk=L.filter(x=>state(x,key,P).link);if(!go.length)return;const at=Date.now();
    // one that is already the same there is linked with the rest, so it stays in step too
    GroveQ(()=>{for(const x of go.concat(lk)){const o=there(x,P);if(x.spk!==key)delete x.spx;x.spk=key;x.spt=at;if(o)x.spx=o.s.id}saveNow()});write(true);h.note('seq',`${go.length} shot${go.length===1?'':'s'} sent to Shot Plot`);h.flush();close();show(key)}
  // Shot Plot already open on this plan takes it by itself; otherwise it opens there
  const ch='BroadcastChannel' in window?new BroadcastChannel('cf-shotplot'):null;
  function show(key){const h=H(),u=`https://clementine-films.github.io/shot-plot/?grove=${encodeURIComponent(h.id)}&plot=${encodeURIComponent(key)}`;let here=false;const go=()=>{if(here)toast('Sent To Shot Plot');else window.open(u,'_blank','noopener')};
    if(!ch){go();return}const on=ev=>{if(ev.data&&ev.data.t==='here'&&ev.data.key===key)here=true};ch.addEventListener('message',on);ch.postMessage({t:'who',key});setTimeout(()=>{ch.removeEventListener('message',on);go()},180)}
  // keys while it's open: Esc closes, ↑ ↓ move through the list, ⌘Return sends, Tab stays inside
  window.addEventListener('keydown',ev=>{if(!W)return;const k=ev.key,a=document.activeElement,F=[...box.querySelectorAll('button:not(:disabled),select,input')];const eat=()=>{ev.preventDefault();ev.stopImmediatePropagation()};
    if(k==='Escape'){eat();close();return}if(k==='Enter'&&(ev.metaKey||ev.ctrlKey)){eat();send();return}
    if(k==='Tab'){eat();const n=F.indexOf(a)+(ev.shiftKey?-1:1);F[(n+F.length)%F.length].focus();return}
    if((k==='ArrowDown'||k==='ArrowUp')&&!(a&&a.tagName==='SELECT')){eat();const B=F.filter(i=>i.type==='checkbox');if(!B.length)return;const n=B.indexOf(a);const t=n<0?B[0]:B[n+(k==='ArrowDown'?1:-1)];if(t){t.focus();t.scrollIntoView({block:'nearest'})}return}
    if(k==='Enter'&&a&&a.type==='checkbox'){eat();a.click();return}
    ev.stopImmediatePropagation()},true);

  // ---------- wiring
  const btn=()=>can()&&links().length?'<button type="button" class="btn" data-k="sps" onclick="GroveSPS.open()">Send To Shot Plot</button>':'';
  const _r=render;render=function(){if(typeof PROD!=='undefined'&&PROD)try{GroveQ(take)}catch(e){console.warn(e)}const r=_r.apply(this,arguments);if(typeof PROD!=='undefined'&&PROD&&links().length)write();return r};
  let hooked=null;GroveBoard.opened(()=>{const h=H();if(!h||hooked===h)return;hooked=h;h.on(ids=>{if(ids.some(i=>/^sp~/.test(i))&&typeof PROD!=='undefined'&&PROD){if(GroveQ(take)){if(typeof saveNow==='function')GroveQ(saveNow);GroveKeep.free(render)}if(W)draw()}})});
  // the Shot List saves its cells without drawing the page (soft), so the record follows saves as well as draws
  {const f=window.saveSoon;if(typeof f==='function')window.saveSoon=function(){const r=f.apply(this,arguments);if(links().length)write();return r}}
  window.GroveSPS={open,take,state:(x,key)=>state(x,key,plan(key)),btn,on:()=>can()&&links().length>0,write,tok};

  const st=document.createElement('style');st.textContent=`
.gs2p{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:7000;display:none;align-items:flex-start;justify-content:center;padding:60px 16px 40px}.gs2p.on{display:flex}
.gs2p .bx{background:#fff;width:720px;max-width:100%;max-height:100%;display:flex;flex-direction:column;border:1.5px solid #111;font:14px/1.4 Lato,sans-serif;color:#111}
.gs2p .hd{background:#111;color:#fff;display:flex;align-items:center;gap:12px;padding:12px 18px}.gs2p .hd h2{font:600 24px "EB Garamond",serif;margin:0;flex:1;color:#fff}.gs2p .hd button{background:none;border:0;color:#fff;font:900 18px Lato,sans-serif;cursor:pointer}
.gs2p .tb{display:flex;gap:8px;align-items:center;padding:12px 18px;border-bottom:1.5px solid #111;flex-wrap:wrap}
.gs2p button.b,.gs2p select{font:700 13px Lato,sans-serif;background:#fff;color:#111;border:1.5px solid #111;padding:7px 12px;cursor:pointer;border-radius:0}.gs2p button.b.on{background:#111;color:#fff}.gs2p .sp{margin-left:auto;max-width:100%}
.gs2p .ls{overflow:auto;flex:1;min-height:0;overscroll-behavior:contain}.gs2p .no{padding:14px 18px}
.gs2p label.sc{display:flex;gap:10px;align-items:center;padding:9px 18px;background:#fff;border-top:1.5px solid #111;font:600 17px "EB Garamond",serif;cursor:pointer;color:#111}.gs2p label.sc:first-child{border-top:0}
.gs2p .li{padding:4px 18px 2px 46px;font:900 12.5px Lato,sans-serif;color:#bd5103}
.gs2p label.sh{display:grid;grid-template-columns:18px 44px 1fr auto;gap:10px;align-items:center;padding:6px 18px 6px 46px;cursor:pointer;border-bottom:1px solid #e6ded0;color:#111}.gs2p label.sh b{font-weight:900}
.gs2p input[type=checkbox]{width:16px;height:16px;accent-color:#bd5103;margin:0}
.gs2p .st{color:#111;font:700 12.5px Lato,sans-serif;text-align:right;padding:0;margin:0;background:none;border:0}.gs2p .st.n{color:#1f6b2a}.gs2p .st.c{color:#bd5103}
.gs2p .ft{display:flex;gap:10px;align-items:center;padding:12px 18px;border-top:1.5px solid #111}.gs2p .go{font:900 14px Lato,sans-serif;background:#bd5103;color:#fff;border:1.5px solid #bd5103;padding:9px 18px;cursor:pointer}.gs2p .go:disabled{background:#fff;color:#111;border:1.5px dashed #111;cursor:default}
@media(max-width:700px){.gs2p{padding:12px 8px 24px}.gs2p label.sh{grid-template-columns:18px 40px 1fr;padding-left:24px}.gs2p .st{grid-column:3;text-align:left}.gs2p .li{padding-left:24px}.gs2p label.sc{padding:11px 14px}.gs2p .tb{padding:10px 14px}.gs2p select{font-size:16px}.gs2p .go{width:100%}}
@media print{.gs2p{display:none!important}}`;document.head.appendChild(st);
})();
