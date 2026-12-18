/* The Grove · Shot List Sequencer · Equipment (Arsh, Dec 4).
   Only gear the crew needs to shoot, by department: Camera, Grip, Electric, Sound, SFX, Video Village (no props).
   GEAR = {items:{id:{dept,name,q,days:{d:n},src:'plan'|'hand',key,conf,ed,hide,review,notes}}} lives in its own shared
   record ('gear'), so Production & Set Needs can reconcile with it later (it keeps its own list).
   Lighting Plan gear is LINKED, not copied: "Send to Equipment" shows what will change, then updates the linked lines.
   Per day it counts the most of each item needed at once (each Light ID is lit on its own). Removing a linked line here
   only hides it here; removing it from the plan removes it here too, unless it was confirmed or edited here, in which
   case it waits under Needs review (Keep / Remove). Once decided, nothing stays marked. */
(function(){
  'use strict';
  const DEPTS=['Camera','Grip','Electric','Sound','SFX','Video Village'];
  window.GEAR_DEPTS=DEPTS;
  const G=()=>{if(!SEQ.gear||!SEQ.gear.items)SEQ.gear={items:{}};if(!SEQ.gear.rej)SEQ.gear.rej={};return SEQ.gear};
  let showHidden=false,showRej=false;
  const gid=()=>'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  const days=()=>Object.keys(SEQ.days).map(Number).filter(d=>DAYS[d]&&SEQ.days[d].rows.some(r=>r.t==='SHOT')).sort((a,b)=>a-b);

  // what the plan and the shots call for: key → {dept,name,days:{d:n},q}
  function wanted(){const out={};const add=(key,dept,name,d,n)=>{const o=out[key]||(out[key]={dept,name,days:{},q:0});if(d!=null)o.days[d]=Math.max(o.days[d]||0,n);o.all=Math.max(o.all||0,n)};
    const perID=L=>{const k=SEQ.key[L];const m={};const bump=(key,dept,name,n)=>{const o=m[key]||(m[key]={dept,name,n:0});o.n+=n};
      for(const r of k.rows||[]){for(const f of r.fix||[])bump('fix:'+f.n,'Electric',f.n,+f.q||1);for(const g of r.grip||[])bump('grip:'+g,'Grip',g,1);for(const g of r.gel||[])bump('gel:'+g,'Electric',g,1)}return m};
    const ids={};for(const L in SEQ.key)ids[L]=perID(L);
    // a light typed in a shot's G&E is the same line as that light on the plan, and comes on top of what the shot's Light ID uses
    const fx=g=>{const q=String(g).trim().toLowerCase();return Object.keys((SEQ.lib||{}).fix||{}).find(n=>n.toLowerCase()===q)};const more=(x,n)=>1+(((ids[x.light]||{})['fix:'+n]||{}).n||0);
    const ds=days();
    for(const d of ds){const C=seqCalc(d);const Ls=new Set(),lens=new Set(),rigs=new Set(),gne={};
      for(const o of C.rows){if(!o.sh)continue;if(o.L)Ls.add(o.L);if(o.sh.lens)lens.add(o.sh.lens);if(o.R)rigs.add(o.R);for(const g of o.sh.gne||[]){const n=fx(g);if(n)add('fix:'+n,'Electric',n,d,more(o.sh,n));else gne[g]=1}}
      for(const L of Ls)for(const key in ids[L]){const x=ids[L][key];add(key,x.dept,x.name,d,x.n)}
      for(const g in gne)add('grip:'+g,'Grip',g,d,1);
      for(const l of lens)add('lens:'+l,'Camera',l,d,1);for(const r of rigs)add('rig:'+r,'Camera',r,d,1)}
    // in the plan but not on a sequenced day yet: still needed, counted at the most one Light ID uses
    for(const L in ids)for(const key in ids[L]){const x=ids[L][key];if(!out[key])add(key,x.dept,x.name,null,x.n)}
    for(const x of Object.values(SEQ.shots))for(const g of x.gne||[])if(fx(g))add('fix:'+fx(g),'Electric',fx(g),null,more(x,fx(g)));else if(!out['grip:'+g])add('grip:'+g,'Grip',g,null,1);
    for(const k in out){const o=out[k];const v=Object.values(o.days);o.q=v.length?Math.max(...v):o.all}
    return out}
  // the differences "Send to Equipment" would make
  function diff(){const W=wanted(),I=G().items;const linked={};for(const id in I)if(I[id].src==='plan')linked[I[id].key]=id;
    const add=[],upd=[],rem=[],rev=[];
    const R=G().rej;for(const k in W){if(R[k])continue;const id=linked[k];if(!id){add.push(k);continue}const it=I[id];if(it.q!==W[k].q||JSON.stringify(it.days||{})!==JSON.stringify(W[k].days))upd.push(k)}
    for(const k in linked)if(!W[k]){const it=I[linked[k]];if(it.review)continue;(it.conf||it.ed?rev:rem).push(k)}
    return {W,linked,add,upd,rem,rev}}
  window.eqDiff=diff;

  // review step: lines to add can be renamed, moved, recounted or rejected (✕). A rejected line stays rejected on
  // later sends, like a rejected tag in Script Desk; restore it from "Rejected" on the Equipment page.
  let rejNow={};
  function sendModal(){rejNow={};drawSend()}
  function drawSend(){const D=diff();const I=G().items;const nm=k=>esc((D.W[k]||I[D.linked[k]]).name);
    const n=D.add.length+D.upd.length+D.rem.length+D.rev.length;
    if(!n){toast('Equipment already matches the Lighting Plan');return}
    const dsel=(k,v)=>`<select id="eqD_${k}">${DEPTS.map(d=>`<option ${d===v?'selected':''}>${d}</option>`).join('')}</select>`;
    const li=(t,a,f)=>a.length?`<h3>${t}</h3><div class="eqd">${a.map(f).join('')}</div>`:'';
    const addRow=k=>{const w=D.W[k],x=rejNow[k];return `<div class="eqdr${x?' rej':''}" data-k="${esc(k)}">${x?`<span class="eqdn"><s>${esc(w.name)}</s></span><button class="eqlink" onclick="eqRejNow('${esc(k)}',false)">Undo</button>`:
      `<input class="eqdn" id="eqN_${esc(k)}" value="${esc(w.name)}" aria-label="Item">${dsel(esc(k),w.dept)}<input class="eqq" type="number" min="0" id="eqQ_${esc(k)}" value="${w.q}" aria-label="Qty"><b class="sqx" title="Reject this line" onclick="eqRejNow('${esc(k)}',true)">✕</b>`}</div>`};
    const m=modal(`<h2>Send to Equipment</h2>
      ${li('Add',D.add,addRow)}
      ${li('Update the count',D.upd,k=>{const it=I[D.linked[k]];return `<div class="eqdr"><span class="eqdn"><b>${esc(it.name)}</b></span><span>${it.ed?`${it.q} (you set this) stays; the plan now needs ${D.W[k].q}`:`${it.q} → ${D.W[k].q}`}</span></div>`})}
      ${li('Remove (no longer in the plan)',D.rem,k=>`<div class="eqdr"><span class="eqdn"><b>${nm(k)}</b></span></div>`)}
      ${li('Needs review (no longer in the plan, but confirmed or edited in Equipment)',D.rev,k=>`<div class="eqdr"><span class="eqdn"><b>${nm(k)}</b></span></div>`)}
      <div style="display:flex;gap:8px;margin-top:12px"><button class="btn or" onclick="eqSend()">Send</button><button class="btn" onclick="closeModal()">Cancel</button></div>`);
    if(m)m.classList.add('eqbox')}
  function keepInputs(){const out={};document.querySelectorAll('.eqdr[data-k]').forEach(r=>{const k=r.dataset.k;const n=document.getElementById('eqN_'+k);if(n)out[k]={n:n.value,d:document.getElementById('eqD_'+k).value,q:document.getElementById('eqQ_'+k).value}});return out}
  let typed={};
  window.eqRejNow=(k,on)=>{Object.assign(typed,keepInputs());rejNow[k]=on;drawSend();for(const kk in typed){const t=typed[kk];const n=document.getElementById('eqN_'+kk);if(n){n.value=t.n;document.getElementById('eqD_'+kk).value=t.d;document.getElementById('eqQ_'+kk).value=t.q}}};
  function send(){const D=diff();const I=G().items;const inp=Object.assign({},typed,keepInputs());typed={};
    for(const k of D.add){if(rejNow[k]){G().rej[k]=D.W[k].name;continue}const w=D.W[k],t=inp[k]||{};const q=t.q!=null&&t.q!==''?Math.max(0,Math.round(+t.q||0)):w.q;
      I[gid()]={dept:t.d||w.dept,name:(t.n||'').trim()||w.name,q,days:w.days,src:'plan',key:k,conf:false,ed:q!==w.q,hide:false,notes:''}}
    for(const k of D.upd){const it=I[D.linked[k]],w=D.W[k];it.days=w.days;if(!it.ed)it.q=w.q;it.pq=w.q}
    for(const k of D.rem)delete I[D.linked[k]];
    for(const k of D.rev){I[D.linked[k]].review=true;I[D.linked[k]].days={}}
    rejNow={};closeModal();toast('Equipment updated');render()}

  // kits (Arsh, Dec 4): tick items in a department → "Group as kit". The kit is a named header row; its items sit
  // indented under it and keep their own qty. It prints / goes to Production & Set Needs as one line listing its contents.
  const sel=new Set();
  function table(dept,ds){const I=G().items,K=G().kits||(G().kits={});const ids=Object.keys(I).filter(id=>I[id].dept===dept&&!I[id].review&&(showHidden||!I[id].hide)).sort((a,b)=>I[a].name.localeCompare(I[b].name,undefined,{numeric:true}));
    const cols=7+ds.length;const NDS=window.GroveNeeds;
    const row=(id,inKit)=>{const it=I[id];const plan=it.src==='plan';
      return `<tr${it.hide?' class="eqhid"':''}><td class="c"><input type="checkbox" aria-label="Select" ${sel.has(id)?'checked':''} onchange="eqSel('${id}',this.checked)"></td><td${inKit?' class="eqin"':''}><input class="eqn" value="${esc(it.name)}" aria-label="Item" onchange="eqSet('${id}','name',this.value)"></td>
        <td class="r"><input class="eqq" type="number" min="0" value="${it.q}" onchange="eqSet('${id}','q',this.value)"></td>
        ${ds.map(d=>`<td class="r">${plan&&it.days&&it.days[d]?it.days[d]:''}</td>`).join('')}
        <td class="c"><input type="checkbox" aria-label="Confirmed" ${it.conf?'checked':''} onchange="eqSet('${id}','conf',this.checked)"></td>
        <td class="eqcov">${NDS?NDS.coverText(Object.assign({id},it)):''}</td>
        <td><input class="eqnote" value="${esc(it.notes||'')}" onchange="eqSet('${id}','notes',this.value)"></td>
        <td>${it.hide?`<button class="eqlink" onclick="eqSet('${id}','hide',false)">Show</button>`:`<b class="sqx" title="${plan?'Hide here (the plan keeps it)':'Remove'}" onclick="eqDel('${id}')">✕</b>`}</td></tr>`};
    const kitIds=Object.keys(K).filter(k=>K[k].dept===dept&&ids.some(id=>I[id].kit===k)).sort((a,b)=>K[a].name.localeCompare(K[b].name));
    let rows='';for(const k of kitIds){rows+=`<tr class="eqkit"><td></td><td colspan="${cols-2}"><input class="eqn" value="${esc(K[k].name)}" aria-label="Kit name" onchange="eqKitName('${k}',this.value)"></td><td><button class="eqlink" onclick="eqUngroup('${k}')">Ungroup</button></td></tr>`;
      rows+=ids.filter(id=>I[id].kit===k).map(id=>row(id,true)).join('')}
    rows+=ids.filter(id=>!I[id].kit||!K[I[id].kit]).map(id=>row(id,false)).join('');
    if(NDS)rows+=NDS.extraGear(dept).map(x=>`<tr><td></td><td><b>${esc(x.name)}</b></td><td class="r">${esc(x.q)}</td>${ds.map(()=>'<td></td>').join('')}<td></td><td class="eqcov">${x.text}</td><td><a style="color:#bd5103;font-weight:700;cursor:pointer" onclick="GroveShell.tool('needs','Gear');GroveNeeds.pick('${x.id}')">Set Needs</a></td><td></td></tr>`).join('');
    const nSel=ids.filter(id=>sel.has(id)).length;
    // an empty department is one line: its name and + Item (no empty table)
    if(!rows)return `<div class="eqhh eqempty"><h3 class="eqh">${dept}</h3><button class="eqlink" onclick="eqAdd('${dept}')">+ Item</button></div>`;
    return `<div class="eqhh"><h3 class="eqh">${dept}</h3>${nSel>=2?`<button class="btn sm or" onclick="eqKit('${dept}')">Group as kit (${nSel})</button>`:nSel&&ids.some(id=>sel.has(id)&&I[id].kit)?`<button class="btn sm" onclick="eqUnkit('${dept}')">Take out of kit</button>`:''}</div><table class="sqt eqt"><colgroup><col style="width:30px"><col style="width:300px"><col style="width:64px">${ds.map(()=>'<col style="width:64px">').join('')}<col style="width:90px"><col style="width:210px"><col><col style="width:44px"></colgroup><thead><tr><th></th><th>Item</th><th class="r">Qty</th>${ds.map(d=>`<th class="r">Day ${d}</th>`).join('')}<th class="c">Confirmed</th><th>Covered</th><th>Notes</th><th></th></tr></thead>
      <tbody>${rows||`<tr><td colspan="${cols}">Nothing yet.</td></tr>`}<tr><td></td><td colspan="${cols-1}"><button class="eqlink" onclick="eqAdd('${dept}')">+ Item</button></td></tr></tbody></table>`}
  Object.assign(window,{eqSel(id,on){on?sel.add(id):sel.delete(id);render()},
    async eqKit(dept){const I=G().items;const ids=[...sel].filter(id=>I[id]&&I[id].dept===dept);if(ids.length<2)return;const n=await GroveAsk.text('Kit Name','','e.g. Lens kit');if(!n||!n.trim())return;
      const k='k'+Date.now().toString(36);G().kits[k]={name:n.trim(),dept};ids.forEach(id=>{I[id].kit=k;sel.delete(id)});render()},
    eqUnkit(dept){const I=G().items;[...sel].forEach(id=>{if(I[id]&&I[id].dept===dept){delete I[id].kit;sel.delete(id)}});render()},
    eqUngroup(k){for(const it of Object.values(G().items))if(it.kit===k)delete it.kit;delete G().kits[k];render()},
    eqKitName(k,v){if(v.trim())G().kits[k].name=v.trim();render()}});
  window.equipHTML=function(){const ds=days();const I=G().items;const rev=Object.keys(I).filter(id=>I[id].review);const hid=Object.values(I).filter(x=>x.hide).length;
    const D=diff();const pend=D.add.length+D.upd.length+D.rem.length+D.rev.length;
    return `<div class="ph1"><h1>Equipment</h1><span class="hint">Gear the crew needs to shoot. Day columns count the most needed at once.</span></div>
    <div class="sqbar"><button class="btn${pend?' or':''}" onclick="eqSendModal()">Send from the Lighting Plan${pend?` (${pend})`:''}</button>${hid?`<label class="chk"><input type="checkbox" ${showHidden?'checked':''} onchange="eqHid(this.checked)"> Show ${hid} hidden</label>`:''}${Object.keys(G().rej).length?`<button class="eqlink" onclick="eqRejShow()">Rejected (${Object.keys(G().rej).length})</button>`:''}</div>
    ${showRej&&Object.keys(G().rej).length?`<div class="eqrev"><h3>Rejected</h3><div class="why">These won't come over from the Lighting Plan again unless you restore them.</div>${Object.keys(G().rej).map(k=>`<div class="eqrr"><b>${esc(G().rej[k])}</b><button class="btn sm" onclick="eqRestore('${esc(k)}')">Restore</button></div>`).join('')}</div>`:''}
    ${rev.length?`<div class="eqrev"><h3>Needs review</h3><div class="why">No longer in the Lighting Plan, but confirmed or edited here.</div>${rev.map(id=>`<div class="eqrr"><b>${esc(I[id].name)}</b> · ${I[id].dept} · ${I[id].q}<button class="btn sm" onclick="eqKeep('${id}')">Keep</button><button class="btn sm" onclick="eqRm('${id}')">Remove</button></div>`).join('')}</div>`:''}
    ${DEPTS.map(d=>table(d,ds)).join('')}`};
  Object.assign(window,{eqSendModal:sendModal,eqSend:send,
    eqHid(v){showHidden=v;render()},eqRejShow(){showRej=!showRej;render()},eqRestore(k){delete G().rej[k];render()},
    eqSet(id,k,v){const it=G().items[id];if(!it)return;if(k==='q'){const n=Math.max(0,Math.round(+v||0));it.q=n;if(it.src==='plan')it.ed=true}else if(k==='name'){if(!String(v).trim())return render();it.name=String(v).trim()}else it[k]=v;render()},
    async eqAdd(dept){const n=await GroveAsk.text(`New ${dept} Item`);if(!n||!n.trim())return;G().items[gid()]={dept,name:n.trim(),q:1,days:{},src:'hand',conf:false,ed:false,hide:false,notes:''};render()},
    eqDel(id){const it=G().items[id];if(!it)return;if(it.src==='plan')it.hide=true;else delete G().items[id];render()},
    eqKeep(id){const it=G().items[id];it.review=false;it.src='hand';delete it.key;render()},
    eqRm(id){delete G().items[id];render()}});
  // the Lighting Plan's button opens the same step
  window.lpSendEq=sendModal;
  const st=document.createElement('style');st.textContent=`
  .eqhh{display:flex;align-items:baseline;gap:10px;margin:18px 0 6px}.eqh{margin:0}
  tr.eqkit td{background:#f6ece3;border-top:2px solid #111}tr.eqkit .eqn{font-weight:900;font-size:12.5px}td.eqin{padding-left:22px}.eqt{max-width:1100px;table-layout:fixed;width:100%}.eqempty{display:flex;align-items:baseline;gap:14px;padding:6px 0 10px;border-bottom:1px solid #d9d2c4;margin-bottom:12px}.eqempty .eqh{margin:0}.eqt td.c,.eqt th.c{text-align:center}
  .eqn{width:100%;min-width:200px;font:700 12px Lato,sans-serif;color:#111;border:1px solid transparent;background:transparent;padding:2px 3px}.eqn:not([readonly]):hover,.eqn:focus{border-color:#bdb5a6;background:#fff}
  .eqq{width:52px;text-align:right;font:400 12px Lato,sans-serif;color:#111;border:1px solid #bdb5a6;padding:1px 3px}
  .eqnote{width:100%;font:400 12px Lato,sans-serif;color:#111;border:1px solid transparent;background:transparent;padding:2px 3px}.eqnote:hover,.eqnote:focus{border-color:#bdb5a6;background:#fff}
  .eqlink{background:none;border:0;padding:0;font:900 11.5px Lato,sans-serif;color:#bd5103;cursor:pointer}
  tr.eqhid td{background:#f4f1ea}
  .eqrev{background:#fff;border:2px solid #bd5103;padding:10px 12px;margin:8px 0;max-width:1100px}.eqrev h3{margin:0 0 2px}
  .eqrr{display:flex;gap:8px;align-items:center;padding:4px 0}.eqrr b{margin-right:4px}
  .eqd{margin:4px 0 10px}.eqdr{display:flex;gap:8px;align-items:center;padding:3px 0}.eqdr.rej s{text-decoration-thickness:2px}
  .eqdr .eqdn{flex:1;min-width:0}input.eqdn{font:700 12px Lato,sans-serif;color:#111;border:1px solid #bdb5a6;padding:2px 4px}
  .eqdr select{font:400 12px Lato,sans-serif;color:#111;border:1px solid #bdb5a6}.mbox.eqbox{width:620px;max-width:94vw}`;document.head.appendChild(st);
})();
