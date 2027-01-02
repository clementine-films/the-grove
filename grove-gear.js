/* The Grove · Shot List Sequencer · Equipment (Arsh, Dec 4).
   Only gear the crew needs to shoot, by department: Camera, Grip, Electric, Sound, SFX, Video Village (no props).
   GEAR = {items:{id:{dept,name,q,days:{d:n},src:'plan'|'hand',key,conf,ed,hide,review,notes}}} lives in its own shared
   record ('gear'), so Production & Set Needs can reconcile with it later (it keeps its own list).
   Lighting Plan gear is LINKED, not copied: "Send to Equipment" shows what will change, then updates the linked lines.
   Per day it counts the most of each item needed at once (each Light ID is lit on its own). Removing a linked line here
   only hides it here; removing it from the plan removes it here too, unless it was confirmed or edited here, in which
   case it waits under Needs review (Keep / Remove). Once decided, nothing stays marked.
   Agreed Dec 20: days = the plan's count per day, pq = the plan's quantity (both as last sent); od = {d:n} typed over a
   day, ed = the quantity was typed. q is always the one in force. Merge: keys = every plan name the line answers to
   (keys[0] = key), was = the ids it took in (Needs resolves its links through them), mg = the lines as they were.
   Every other tool asks eqOn(line, day) how many a day needs.
   G2 (Dec 25): grip, stands, cable and camera support drawn in Shot Plot come by setup, as 'gl:' lines of the plan (GroveSPI.gearFor).
   One typed on the Lighting Plan or a shot under the same name is that same line. pn = the plan's name for a line when it isn't the key's. */
(function(){
  'use strict';
  const DEPTS=['Camera','Grip','Electric','Sound','SFX','Video Village'];
  window.GEAR_DEPTS=DEPTS;
  const G=()=>{if(!SEQ.gear||!SEQ.gear.items)SEQ.gear={items:{}};if(!SEQ.gear.rej)SEQ.gear.rej={};return SEQ.gear};
  const gid=()=>'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  const days=()=>Object.keys(SEQ.days).map(Number).filter(d=>DAYS[d]&&SEQ.days[d].rows.some(r=>r.t==='SHOT')).sort((a,b)=>a-b);
  const allDays=()=>Object.keys(DAYS).map(Number).sort((a,b)=>a-b);
  const num=v=>Math.max(0,Math.round(+v||0)),has=(o,d)=>!!o&&Object.prototype.hasOwnProperty.call(o,d);
  // how many of a line a day needs: what was typed, else the plan's count. With no days known at all it goes every day.
  function on(it,d){if(has(it.od,d))return num(it.od[d]);const D=it.days||{};if(Object.keys(D).length)return num(D[d]);return it.src==='plan'&&Object.keys(it.od||{}).length?0:num(it.src!=='plan'&&it.base!=null?it.base:it.q)}
  window.eqOn=on;
  const planQ=it=>{const v=Object.values(it.days||{}).map(num);return it.pq!=null?it.pq:v.length?Math.max(...v):num(it.q)};
  // the quantity that follows the days until one is typed
  function recalc(it){if(it.src!=='plan'){if(it.base==null)it.base=num(it.q);const m=Math.max(0,...allDays().map(d=>on(it,d)));it.q=it.ed?Math.max(num(it.q),m):allDays().length?m:num(it.base);return}if(it.ed)return;if(!Object.keys(it.od||{}).length){it.q=planQ(it);return}const ks=new Set([...Object.keys(it.days||{}),...Object.keys(it.od)]);it.q=Math.max(0,...[...ks].map(d=>on(it,d)))}
  const keysOf=it=>it.keys&&it.keys.length?it.keys:it.key?[it.key]:[];
  // anything changed here by hand: the plan may not take it away without asking
  const touched=it=>!!(it.conf||it.ed||it.dt||it.mg||it.kit||String(it.notes||'').trim()||Object.keys(it.od||{}).length||it.name!==(it.pn||String(it.key||'').replace(/^[a-z]+:/,'')));
  // one item written two ways: case, plurals, spaces, dashes, × for x, or one letter off with the same numbers
  const norm=t=>String(t).toLowerCase().replace(/×/g,'x').replace(/["'’′″]/g,'').split(/[^a-z0-9/.]+/).map(w=>w.replace(/\.$/,'')).map(w=>w.length>3&&/[^s]s$/.test(w)?w.slice(0,-1):w).join('');
  const nums=t=>(t.match(/\d+/g)||[]).join();
  function near(a,b){a=norm(a);b=norm(b);if(!a||!b)return false;if(a===b)return true;if(nums(a)!==nums(b)||Math.min(a.length,b.length)<6||Math.abs(a.length-b.length)>1)return false;
    let i=0,j=a.length-1,k=b.length-1;while(i<a.length&&i<b.length&&a[i]===b[i])i++;while(j>=i&&k>=i&&a[j]===b[k]){j--;k--}return j-i<1&&k-i<1}

  // what the plan and the shots call for: key → {dept,name,days:{d:n},q}
  function wanted(){const al={};for(const it of Object.values(G().items))if(it.src==='plan')for(const k of keysOf(it))al[k]=it.key;const cn=k=>al[k]||k;const out={};const add=(key,dept,name,d,n)=>{key=cn(key);const o=out[key]||(out[key]={dept,name,days:{},q:0});if(d!=null)o.days[d]=Math.max(o.days[d]||0,n);o.all=Math.max(o.all||0,n)};
    const perID=L=>{const k=SEQ.key[L];const m={};const bump=(key,dept,name,n)=>{key=cn(key);const o=m[key]||(m[key]={dept,name,n:0});o.n+=n};
      for(const r of k.rows||[]){for(const f of r.fix||[])bump('fix:'+f.n,'Electric',lpFixN(f),+f.q||1);for(const g of r.grip||[])bump('grip:'+g,'Grip',g,1);for(const g of r.gel||[])bump('gel:'+g,'Electric',g,1)}return m};
    const ids={};for(const L in SEQ.key)ids[L]=perID(L);
    // drawn in Shot Plot: the line it already has when the same thing is typed here, else one of its own
    const SP=window.GroveSPI,same={};for(const L in ids)for(const k in ids[L])if(k.startsWith('grip:'))same[norm(k.slice(5))]=same[norm(k.slice(5))]||k;
    for(const x of Object.values(SEQ.shots)){for(const g of x.gne||[])same[norm(g)]=same[norm(g)]||'grip:'+g;if(x.rig)same[norm(x.rig)]=same[norm(x.rig)]||'rig:'+x.rig}
    const glOf=g=>{const t=same[norm(g.n)],k=cn(t||'gl:'+g.n);return {k,dept:DEPTS.includes(g.d)?g.d:g.k==='support'?'Camera':g.k==='cable'?'Electric':'Grip',name:g.n,n:+g.q||1}};
    if(SP)for(const L in ids)for(const g of SP.gearFor(L).map(glOf)){const o=ids[L][g.k];if(o)o.n=Math.max(o.n,g.n);else ids[L][g.k]={dept:g.dept,name:g.name,n:g.n}}
    const loose=SP?SP.gearLoose():[];
    // a light typed in a shot's G&E is the same line as that light on the plan, and comes on top of what the shot's Light ID uses
    const fx=g=>{const q=String(g).trim().toLowerCase();const n=Object.keys((SEQ.lib||{}).fix||{}).find(n=>n.toLowerCase()===q);if(n)return n;const c=cn('grip:'+g);return c.startsWith('fix:')?c.slice(4):undefined};// several of one light drawn for a shot count as several
    const more=(x,n)=>(Object.values(x.gsp||{}).filter(g=>g===n).length||1)+(((ids[x.light]||{})[cn('fix:'+n)]||{}).n||0);
    const ds=days();
    for(const d of ds){const C=seqCalc(d);const Ls=new Set(),lens=new Set(),rigs=new Set(),gne={};
      for(const o of C.rows){if(!o.sh)continue;if(o.L)Ls.add(o.L);if(o.sh.lens)lens.add(o.sh.lens);if(o.R)rigs.add(o.R);for(const g of o.sh.gne||[]){const n=fx(g);if(n)add('fix:'+n,'Electric',n,d,more(o.sh,n));else gne[g]=1}}
      for(const L of Ls)for(const key in ids[L]){const x=ids[L][key];add(key,x.dept,x.name,d,x.n)}
      for(const g in gne)add('grip:'+g,'Grip',g,d,1);const on=new Set(C.rows.map(o=>o.sh&&o.sh.id));for(const z of loose)if(z.shots.some(x=>on.has(x.id)))for(const g of z.gl.map(glOf))add(g.k,g.dept,g.name,d,g.n);
      for(const l of lens)add('lens:'+l,'Camera',l,d,1);for(const r of rigs)add('rig:'+r,'Camera',r,d,1)}
    // in the plan but not on a sequenced day yet: still needed, counted at the most one Light ID uses
    for(const L in ids)for(const key in ids[L]){const x=ids[L][key];if(!out[key])add(key,x.dept,x.name,null,x.n)}
    for(const z of loose)for(const g of z.gl.map(glOf))if(!out[g.k])add(g.k,g.dept,g.name,null,g.n);
    // a plan last sent before it could say so: what came from it stays as it is
    if(SP&&SP.links().some(l=>SP.isOld(l.id)))for(const it of Object.values(G().items))if(it.src==='plan'&&!it.review&&String(it.key).startsWith('gl:')&&!out[it.key])out[it.key]={dept:it.dept,name:it.pn||it.name,days:JSON.parse(JSON.stringify(it.days||{})),q:0,all:planQ(it)};
    for(const x of Object.values(SEQ.shots))for(const g of x.gne||[])if(fx(g))add('fix:'+fx(g),'Electric',fx(g),null,more(x,fx(g)));else if(!out[cn('grip:'+g)])add('grip:'+g,'Grip',g,null,1);
    for(const k in out){const o=out[k];const v=Object.values(o.days);o.q=v.length?Math.max(...v):o.all}
    return out}
  // the differences "Send to Equipment" would make
  // a count denied line by line isn't owed again until the plan calls for something else
  const wsig=w=>JSON.stringify([w.q,w.days]);
  function diff(){const W=wanted(),I=G().items;const linked={};for(const id in I)if(I[id].src==='plan')linked[I[id].key]=id;
    const add=[],upd=[],rem=[],rev=[];
    const R=G().rej;for(const k in W){if(R[k])continue;const id=linked[k];if(!id){add.push(k);continue}const it=I[id];if((it.pq!=null?it.pq:it.ed?null:it.q)!==W[k].q||JSON.stringify(it.days||{})!==JSON.stringify(W[k].days))if(it.skip!==wsig(W[k]))upd.push(k)}
    for(const k in linked)if(!W[k]){const it=I[linked[k]];if(it.review)continue;(touched(it)&&!it.hide?rev:rem).push(k)}
    return {W,linked,add,upd,rem,rev}}
  window.eqDiff=diff;

  // review step: lines to add can be renamed, moved, recounted or rejected (✕). A rejected line stays rejected on
  // later sends, like a rejected tag in Script Desk; restore it from "Rejected" on the Equipment page.
  let rejNow={},mgNow={};
  function keep(id){const it=G().items[id];const o={};if(Object.keys(it.days||{}).length||Object.keys(it.od||{}).length)for(const d of allDays())o[d]=on(it,d);it.review=false;it.src='hand';it.od=o;it.days={};it.base=num(it.q);for(const k of ['key','keys','mg','pq','skip'])delete it[k]}
  function sendModal(){rejNow={};mgNow={};typed={};drawSend()}
  // what a new line looks like: one already in Equipment, or one above it in this list
  function twin(k,D){const I=G().items,n=D.W[k].name;const id=Object.keys(I).find(i=>!I[i].hide&&!I[i].review&&(near(I[i].name,n)||keysOf(I[i]).some(x=>near(x.replace(/^[a-z]+:/,''),n))));if(id)return {id,name:I[id].name};
    const a=D.add.slice(0,D.add.indexOf(k)).find(x=>!rejNow[x]&&!mgNow[x]&&near(D.W[x].name,n));return a?{k:a,name:D.W[a].name}:null}
  function drawSend(){const D=diff();const I=G().items;const nm=k=>esc((D.W[k]||I[D.linked[k]]).name);
    const n=D.add.length+D.upd.length+D.rem.length+D.rev.length;
    if(!n){toast('Equipment already matches the Lighting Plan');return}
    const dsel=(k,v)=>`<select id="eqD_${k}">${DEPTS.map(d=>`<option ${d===v?'selected':''}>${d}</option>`).join('')}</select>`;
    const li=(t,a,f)=>a.length?`<h3>${t}</h3><div class="eqd">${a.map(f).join('')}</div>`:'';
    const addRow=k=>{const w=D.W[k],x=rejNow[k],t=x?null:twin(k,D);if(t&&mgNow[k])return `<div class="eqdr" data-k="${esc(k)}"><span class="eqdn">${esc(w.name)} → <b>${esc(t.name)}</b></span><button class="eqlink" onclick="eqMgNow('${esc(k)}',false)">Undo</button></div>`;return `<div class="eqdr${x?' rej':''}" data-k="${esc(k)}">${x?`<span class="eqdn"><s>${esc(w.name)}</s></span><button class="eqlink" onclick="eqRejNow('${esc(k)}',false)">Undo</button>`:
      `<input class="eqdn" id="eqN_${esc(k)}" value="${esc(w.name)}" aria-label="Item">${dsel(esc(k),w.dept)}<input class="eqq" type="number" min="0" id="eqQ_${esc(k)}" value="${w.q}" aria-label="Qty"><b class="sqx" title="Reject this line" onclick="eqRejNow('${esc(k)}',true)">✕</b>`}</div>${t?`<div class="eqtw"><span>Same As <b>${esc(t.name)}</b>?</span><button class="btn sm or" onclick="eqMgNow('${esc(k)}',true)">Merge</button></div>`:''}`};
    const updTxt=(it,w)=>{const a=[],p=planQ(it);if(it.ed)a.push(`Yours ${it.q} Stays · Plan ${p===w.q?w.q:p+' → '+w.q}`);else if(p!==w.q)a.push(`Qty: ${p} → ${w.q}`);for(const d of allDays()){const x=num((it.days||{})[d]),y=num(w.days[d]);if(x!==y)a.push(`Day ${d}: ${x} → ${y}${has(it.od,d)?` (Yours ${num(it.od[d])} Stays)`:''}`)}return a.join('<br>')};
    // every line can be turned down by itself, as the new ones can
    const noX=k=>`<b class="sqx" title="Reject this line" onclick="eqRejNow('${esc(k)}',true)">✕</b>`,noRow=(k,t)=>`<div class="eqdr rej"><span class="eqdn"><s>${esc(t)}</s></span><button class="eqlink" onclick="eqRejNow('${esc(k)}',false)">Undo</button></div>`;
    const m=modal(`<h2>Send to Equipment</h2>
      ${li('Add',D.add,addRow)}
      ${li('Update the Count',D.upd,k=>{const it=I[D.linked[k]];return rejNow[k]?noRow(k,it.name):`<div class="eqdr"><span class="eqdn"><b>${esc(it.name)}</b></span><span style="text-align:right">${updTxt(it,D.W[k])}</span>${noX(k)}</div>`})}
      ${li('Remove',D.rem,k=>rejNow[k]?noRow(k,I[D.linked[k]].name):`<div class="eqdr"><span class="eqdn"><b>${nm(k)}</b></span>${noX(k)}</div>`)}
      ${li('Needs Review',D.rev,k=>rejNow[k]?noRow(k,I[D.linked[k]].name):`<div class="eqdr"><span class="eqdn"><b>${nm(k)}</b></span>${noX(k)}</div>`)}
      <div style="display:flex;gap:8px;margin-top:12px"><button class="btn or" onclick="eqSend()">Send</button><button class="btn" onclick="closeModal()">Cancel</button></div>`);
    if(m)m.classList.add('eqbox','nx-mb','s')}
  function keepInputs(){const out={};document.querySelectorAll('.eqdr[data-k]').forEach(r=>{const k=r.dataset.k;const n=document.getElementById('eqN_'+k);if(n)out[k]={n:n.value,d:document.getElementById('eqD_'+k).value,q:document.getElementById('eqQ_'+k).value}});return out}
  let typed={};
  window.eqRejNow=(k,on)=>{rejNow[k]=on;redrawSend()};
  window.eqMgNow=(k,on)=>{mgNow[k]=on;redrawSend()};
  function redrawSend(){Object.assign(typed,keepInputs());const b=document.querySelector('#mdl .mbox'),y=b?b.scrollTop:0;drawSend();const b2=document.querySelector('#mdl .mbox');if(b2)b2.scrollTop=y;for(const kk in typed){const t=typed[kk];const n=document.getElementById('eqN_'+kk);if(n){n.value=t.n;document.getElementById('eqD_'+kk).value=t.d;document.getElementById('eqQ_'+kk).value=t.q}}}
  const pnOf=(k,w)=>w.name!==k.replace(/^[a-z]+:/,'')?{pn:w.name}:{};
  function send(){const D=diff();const I=G().items;const inp=Object.assign({},typed,keepInputs());typed={};const made={},join=[];
    for(const k of D.add){if(rejNow[k]){G().rej[k]=D.W[k].name;continue}if(mgNow[k]){const t=twin(k,D);if(t){const id=gid();I[id]={dept:D.W[k].dept,name:D.W[k].name,q:D.W[k].q,pq:D.W[k].q,days:D.W[k].days,src:'plan',key:k,...pnOf(k,D.W[k]),conf:false,ed:false,hide:false,notes:''};join.push([t,id]);continue}}const w=D.W[k],t=inp[k]||{};const q=t.q!=null&&t.q!==''?Math.max(0,Math.round(+t.q||0)):w.q;
      const id=made[k]=gid();I[id]={dept:t.d||w.dept,name:(t.n||'').trim()||w.name,q,pq:w.q,days:w.days,src:'plan',key:k,...pnOf(k,w),conf:false,ed:q!==w.q,hide:false,notes:''};if(t.d&&t.d!==w.dept)I[id].dt=true}
    for(const k of D.upd){const it=I[D.linked[k]],w=D.W[k];if(rejNow[k]){it.skip=wsig(w);continue}delete it.skip;it.days=w.days;it.pq=w.q;recalc(it)}
    // a removal turned down: the line stays, as Equipment's own (the same as Keep under Needs Review)
    for(const k of D.rem)if(rejNow[k])keep(D.linked[k]);else delete I[D.linked[k]];
    for(const k of D.rev)if(rejNow[k])keep(D.linked[k]);else I[D.linked[k]].review=true;
    for(const [t,id] of join){const a=t.id||made[t.k];if(I[a])join2([a,id])}
    rejNow={};mgNow={};closeModal();toast('Equipment updated');render()}

  // ---------- merge: two or more lines become one that answers to every one of their plan names
  const lead=ids=>{const I=G().items;return ids.slice().sort((a,b)=>rank(I[a])-rank(I[b]))[0]},rank=it=>it.src!=='plan'?2:keysOf(it).some(k=>k.startsWith('fix:'))?0:1;
  // what the plan needs of these names counted together, and the quantity to start from
  function together(ids){const I=G().items;const ks=ids.flatMap(id=>I[id].src==='plan'?keysOf(I[id]):[]).filter((k,i,a)=>a.indexOf(k)===i).sort((a,b)=>b.startsWith('fix:')-a.startsWith('fix:'));
    let w=null;if(ks.length){const keep=ids.map(id=>[I[id],I[id].key,I[id].keys]);for(const id of ids)if(I[id].src==='plan'){I[id].key=ks[0];I[id].keys=ks}w=wanted()[ks[0]]||null;for(const [it,k,K] of keep){if(k===undefined)delete it.key;else it.key=k;if(K===undefined)delete it.keys;else it.keys=K}}
    const days={};if(!w)for(const id of ids)for(const d in I[id].days||{})days[d]=Math.max(days[d]||0,num(I[id].days[d]));
    const p=!ks.length?null:w?w.q:Math.max(...ids.filter(id=>I[id].src==='plan').map(id=>planQ(I[id])));
    const ty=ids.filter(id=>I[id].src!=='plan'||I[id].ed).map(id=>num(I[id].q));return {ks,days:w?w.days:days,p,q:Math.max(p||0,...ty,0)}}
  function join2(ids,o){o=o||{};const I=G().items,T=together(ids),a=o.lead||ids[0],was=[],mg=ids.map(id=>({id,it:JSON.parse(JSON.stringify(I[id]))}));
    for(const id of ids)for(const x of [id,...(I[id].was||[])])if(!was.includes(x))was.push(x);
    const A=I[a],od={};if(T.ks.length)for(const id of ids)for(const d in I[id].od||{})od[d]=Math.max(od[d]||0,num(I[id].od[d]));else if(ids.some(id=>Object.keys(I[id].od||{}).length))for(const d of allDays())od[d]=Math.max(...ids.map(id=>on(I[id],d)));
    const q=o.q==null?T.q:o.q;const n={dept:o.dept||A.dept,name:o.name||A.name,q,days:T.days,od,src:T.ks.length?'plan':'hand',conf:ids.every(id=>I[id].conf),ed:T.ks.length?q!==T.p:q!==Math.max(0,...ids.map(id=>num(I[id].q)))||ids.some(id=>I[id].ed),hide:false,notes:ids.map(id=>String(I[id].notes||'').trim()).filter((x,i,L)=>x&&L.indexOf(x)===i).join(' · '),was,mg};
    if(T.ks.length){n.key=T.ks[0];n.keys=T.ks;n.pq=T.p}if(A.kit&&G().kits&&G().kits[A.kit]&&G().kits[A.kit].dept===n.dept)n.kit=A.kit;
    for(const id of ids){delete I[id];sel.delete(id)}I[a]=n;recalc(n);return a}
  function unmerge(id){const I=G().items,it=I[id];if(!it||!it.mg)return;const L=it.mg;delete I[id];for(const x of L){I[x.id]=JSON.parse(JSON.stringify(x.it));if(I[x.id].kit&&!(G().kits||{})[I[x.id].kit])delete I[x.id].kit}
    const W=wanted();for(const x of L){const y=I[x.id];if(y.src==='plan'&&W[y.key]){y.days=W[y.key].days;y.pq=W[y.key].q;recalc(y)}}}
  function mergeModal(){const I=G().items,ids=picked();if(ids.length<2)return;const a=lead(ids),T=together(ids);
    const m=modal(`<h2>Merge</h2><form onsubmit="event.preventDefault();eqMergeGo()"><div class="eqd">${ids.map(id=>`<div class="eqdr"><span class="eqdn"><b>${esc(I[id].name)}</b></span><span>${I[id].dept} · ${num(I[id].q)}</span><button type="button" class="eqlink" onclick="document.getElementById('eqmN').value=this.closest('.eqdr').querySelector('b').textContent">Use This Name</button></div>`).join('')}</div>
      <div class="f"><label for="eqmN">Name</label><input id="eqmN" value="${esc(I[a].name)}" autocomplete="off"></div><div class="eqm2"><div class="f"><label for="eqmD">Department</label><select id="eqmD">${DEPTS.map(d=>`<option ${d===I[a].dept?'selected':''}>${d}</option>`).join('')}</select></div><div class="f"><label for="eqmQ">Qty</label><input id="eqmQ" inputmode="numeric" value="${T.q}" autocomplete="off"></div></div>
      <div style="display:flex;gap:8px;margin-top:14px"><button type="submit" class="btn or">Merge</button><button type="button" class="btn" onclick="closeModal()">Cancel</button></div></form>`);if(m)m.classList.add('eqbox','nx-mb','s');setTimeout(()=>{const i=document.getElementById('eqmN');if(i){i.focus();i.select()}},0)}
  function mergeGo(){const ids=picked(),v=x=>document.getElementById(x).value.trim();if(ids.length<2)return closeModal();const a=lead(ids),q=v('eqmQ');join2(ids,{lead:a,name:v('eqmN')||G().items[a].name,dept:v('eqmD'),q:q===''?null:num(q)});closeModal();toast('Merged');render()}
  // a fixture renamed on the Lighting Plan takes its line with it, merged or not
  window.eqFixRename=(a,b)=>{const I=G().items,ka='fix:'+a,kb='fix:'+b;const clash=Object.values(I).some(x=>keysOf(x).includes(kb)&&!keysOf(x).includes(ka));if(clash)return;
    const one=x=>{if(!keysOf(x).includes(ka))return;if(x.key===ka)x.key=kb;if(x.keys)x.keys=x.keys.map(k=>k===ka?kb:k).filter((k,i,L)=>L.indexOf(k)===i);if(x.name===a)x.name=b;for(const y of x.mg||[])one(y.it)};for(const x of Object.values(I))one(x)};
  // a shoot day deleted or moved: the gear's days follow (the same map the Sequencer's days use)
  window.eqDayMap=rk=>{const one=x=>{if(x.days)x.days=rk(x.days);if(x.od)x.od=rk(x.od);for(const y of x.mg||[])one(y.it)};for(const x of Object.values(G().items))one(x)};
  const picked=()=>{const I=G().items;for(const id of [...sel])if(!I[id]||I[id].review||I[id].hide)sel.delete(id);return [...sel]};

  // kits (Arsh, Dec 4): tick items in a department → "Group as kit". The kit is a named header row; its items sit
  // indented under it and keep their own qty. It prints / goes to Production & Set Needs as one line listing its contents.
  /* ---------- the page (Stage C (6) Part 2, Jan 1): the approved mock's rows under .nx (grove-nd.css), borrowed from Production & Set
     Needs. Each department is a real table, so every table key works in it. Each day takes a count, not only a tick. */
  const sel=new Set(),openG=new Map();
  const canE=()=>{const h=window.GroveBoard&&GroveBoard.handle();return !h||h.canEdit(['seq'])};
  const TT=s=>GroveHouse.ttl(String(s||'')).replace(/\bW\//g,'w/');
  const LM='<svg class="nx-lm" aria-hidden="true" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 7a2.5 2.5 0 0 0 3.5 0l2-2a2.5 2.5 0 0 0-3.5-3.5l-.8.8M7 5a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 5 10.5l.8-.8"/></svg>';
  const gk=s=>String(s).replace(/\W/g,'');
  const fold=(k,t,right,body,d)=>{const o=openG.has(k)?openG.get(k):d;return `<section class="nx-g${o?'':' shut'}" data-dept="${esc(k)}"><div class="nx-gh"><button type="button" class="nx-gb" data-k="eg.${gk(k)}" aria-expanded="${o}" onclick="eqFold('${esc(k)}',${!o})"><span class="nx-car">${o?'▾':'▸'}</span><span class="nx-gt">${esc(t)}</span></button><span class="nx-cnt">${right}</span></div>${o?body():''}</section>`};
  const b1=(t,on,k,c)=>`<button type="button" class="gz-btn s ${c||''}" data-k="${esc(k)}" onclick="${on}">${t}</button>`;
  function dept(dp,ds,ed){const I=G().items,K=G().kits||(G().kits={}),ND=window.GroveNeeds,h=window.GroveBoard&&GroveBoard.handle(),go=!!(ND&&h&&h.canSee('needs')),see=go||!!(ND&&h&&(h.get('needs')||h.all('nd').length));/* someone without Set Needs still reads what covers a line, without the link */
    const ids=Object.keys(I).filter(id=>I[id].dept===dp&&!I[id].review&&!I[id].hide).sort((a,b)=>I[a].name.localeCompare(I[b].name,undefined,{numeric:true})),X=ND?ND.extraGear(dp):[];
    const sh=see?ids.reduce((s,id)=>s+ND.shortOf(Object.assign({id},I[id])),0)+X.reduce((s,x)=>s+x.short,0):0,n=ids.length+X.length;
    const day=(d,c,x)=>`<td class="xdc${x||''}"><small>Day ${d}</small>${c}</td>`;
    const row=(id,inKit)=>{const it=I[id],plan=it.src==='plan',nm=esc(TT(it.name)),cov=see?ND.coverText(Object.assign({id},it)):'',s=see?ND.shortOf(Object.assign({id},it)):0;
      const cnt=d=>{const n=on(it,d),ty=has(it.od,d),un=plan&&!ty&&!Object.keys(it.days||{}).length;return ed?`<input class="eqq${ty?'':' wo'}" id="eqc_${id}_${d}" inputmode="numeric" autocomplete="off" aria-label="Day ${d}" value="${un?'':n||(ty?0:'')}" onfocus="this.select()" onchange="eqDay('${id}',${d},this.value)">`:un||!n?'':n};
      return `<tr class="nx-rw still${inKit?' xkin':''}" data-eq="${id}"><td class="xit">${ed?`<span class="xe1"><input type="checkbox" aria-label="Select" data-k="es.${id}" ${sel.has(id)?'checked':''} onchange="eqSel('${id}',this.checked)"><input class="eqn" data-k="en.${id}" value="${nm}" aria-label="Item" onchange="eqSet('${id}','name',this.value)"></span><span class="xe2"><select class="eqdp" data-k="ed.${id}" aria-label="Department" onchange="eqSet('${id}','dept',this.value)">${DEPTS.map(d=>`<option ${d===it.dept?'selected':''}>${d}</option>`).join('')}</select><input class="eqnote" data-k="et.${id}" value="${esc(it.notes||'')}" placeholder="Notes" aria-label="Notes" onchange="eqSet('${id}','notes',this.value)"></span>${it.mg?`<button type="button" class="nx-lk eqmg" data-k="eu.${id}" onclick="eqUnmerge('${id}')">Unmerge ${it.mg.length}</button>`:''}`:`<span class="xnm">${nm}</span>${it.notes?`<span class="xsl">${esc(it.notes)}</span>`:''}`}</td>
        <td class="xqy"><small>Quantity</small>${ed?`<input class="eqq${it.ed?'':' wo'}" id="eqc_${id}_q" inputmode="numeric" autocomplete="off" aria-label="Quantity" value="${num(it.q)}" onfocus="this.select()" onchange="eqSet('${id}','q',this.value)">`:num(it.q)}</td>
        ${ds.map(d=>day(d,cnt(d))).join('')}<td class="xdc xcf"><small>Confirmed</small><input type="checkbox" aria-label="Confirmed" data-k="ec.${id}" ${it.conf?'checked':''} ${ed?'':'disabled'} onchange="eqSet('${id}','conf',this.checked)"></td>
        <td class="eqcov">${go?`<button type="button" class="nx-lk" data-k="eg.${id}" onclick="GroveNeeds.toLine('${id}')">${esc(cov)||'Nothing Yet'} ${LM}</button>`:see?esc(cov)||'Nothing Yet':''}</td><td class="xsh${s?' nx-rd xb':''}">${see?`<small>Short</small>${s}`:''}</td>
        <td class="xxx">${ed?`<button type="button" class="nx-xb" data-k="ex.${id}" aria-label="${plan?'Hide':'Remove'} ${nm}" title="${plan?'Hide':'Remove'}" onclick="eqDel('${id}')">✕</button>`:''}</td></tr>`};
    const only=x=>`<tr class="nx-rw still"><td class="xit"><span class="xnm">${esc(TT(x.name))}</span><span class="xsl">Only in Gear</span></td><td class="xqy"><small>Quantity</small>${esc(x.q)}</td>${ds.map(d=>day(d,x.days.includes(d)?'<b aria-label="Needed">✓</b>':'',x.days.includes(d)?'':' xno')).join('')}<td class="xdc xcf xno"></td><td class="eqcov">${go?`<button type="button" class="nx-lk" data-k="eg.${x.id}" onclick="GroveShell.tool('needs','Gear');GroveNeeds.toGear('${x.id}')">${esc(x.cov)} ${LM}</button>`:esc(x.cov)}</td><td class="xsh${x.short?' nx-rd xb':''}"><small>Short</small>${x.short}</td><td class="xxx"></td></tr>`;
    const kits=Object.keys(K).filter(k=>K[k].dept===dp&&ids.some(id=>I[id].kit===k)).sort((a,b)=>K[a].name.localeCompare(K[b].name)),span=ds.length+6;
    const body=()=>`<table class="nx-l xeq eqt${ds.length>9?' xmany':''}" style="--d:${ds.length}">${n?`<thead><tr class="nx-hr"><th>Item</th><th class="xr">Quantity</th>${ds.map(d=>`<th class="xdc">Day ${d}</th>`).join('')}<th class="xdc">Confirmed</th><th>${see?'Covered By':''}</th><th class="xr">${see?'Short':''}</th><th></th></tr></thead>`:''}<tbody>${kits.map(k=>`<tr class="nx-rw still eqkit"><td class="xit" colspan="${span-1}">${ed?`<input class="eqn" data-k="ek.${k}" value="${esc(K[k].name)}" aria-label="Kit Name" onchange="eqKitName('${k}',this.value)">`:`<span class="xnm">${esc(K[k].name)}</span>`}</td><td>${ed?b1('Ungroup',`eqUngroup('${k}')`,'eug.'+k):''}</td></tr>${ids.filter(id=>I[id].kit===k).map(id=>row(id,true)).join('')}`).join('')}${ids.filter(id=>!I[id].kit||!K[I[id].kit]).map(id=>row(id,false)).join('')}${X.map(only).join('')}
      ${ed?`<tr class="nx-add"><td colspan="${span}"><input class="nx-bare eqadd" data-k="ea.${gk(dp)}" placeholder="Add an Item" aria-label="Add an Item to ${dp}" autocomplete="off" onkeydown="if(event.key==='Enter'&&this.value.trim()){event.preventDefault();const v=this.value;this.value='';eqAdd('${dp}',v)}"></td></tr>`:''}</tbody></table>`;
    return fold(dp,dp,!n?'None Yet':!see?`${n} Item${n===1?'':'s'}`:sh?`<b class="nx-rd">${sh} Short</b>`:'Covered',body,n>0)}
  Object.assign(window,{eqSel(id,on){on?sel.add(id):sel.delete(id);render()},eqMerge:mergeModal,eqMergeGo:mergeGo,eqUnmerge(id){unmerge(id);render()},eqClear(){sel.clear();render()},
    async eqKit(){const I=G().items;const ids=picked(),dept=ids.length?I[ids[0]].dept:'';if(ids.length<2||ids.some(id=>I[id].dept!==dept))return;const n=await GroveAsk.text('Kit Name','','e.g. Lens kit');if(!n||!n.trim())return;
      const k='k'+Date.now().toString(36);G().kits[k]={name:n.trim(),dept};ids.forEach(id=>{I[id].kit=k;sel.delete(id)});render()},
    eqUnkit(){const I=G().items;for(const id of picked())delete I[id].kit;sel.clear();render()},
    eqUngroup(k){for(const it of Object.values(G().items))if(it.kit===k)delete it.kit;delete G().kits[k];render()},
    eqKitName(k,v){if(v.trim())G().kits[k].name=v.trim();render()}});
  // the ticked lines' actions, at the bottom of the window while any are ticked
  function bar(){const I=G().items,p=picked();if(!p.length)return '';const dep=p.every(id=>I[id].dept===I[p[0]].dept);
    return `<div class="eqpad"></div><div id="eqbar" role="group" aria-label="Ticked items"><b>${p.length} Ticked</b>${p.length>1?`<button class="btn or" onclick="eqMerge()">Merge</button>${dep?`<button class="btn" onclick="eqKit()">Group As Kit</button>`:''}`:''}${p.some(id=>I[id].kit)?`<button class="btn" onclick="eqUnkit()">Take Out Of Kit</button>`:''}<button class="btn" onclick="eqClear()">Clear</button></div>`}
  window.addEventListener('keydown',ev=>{if(ev.key!=='Escape'||!document.getElementById('eqbar')||[...document.querySelectorAll('#mdl,#gkHelp,#gkAsk,.modal,.gk-ov,[role=dialog]')].some(x=>x.getClientRects().length))return;const a=document.activeElement;if(a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)&&a.type!=='checkbox')return;ev.preventDefault();eqClear()});
  // keys in the table: Tab and Shift-Tab step through the fields; in the numbers, Return, up and down go to the line below or above
  window.addEventListener('keydown',ev=>{const a=document.activeElement;if(!a||!a.closest||!a.closest('.eqt')||ev.altKey||ev.metaKey||ev.ctrlKey||!/^(INPUT|SELECT)$/.test(a.tagName))return;
    const S='.eqt input,.eqt select',L=[...document.querySelectorAll(S)],i=L.indexOf(a);let to=-1;
    if(ev.key==='Tab')to=i+(ev.shiftKey?-1:1);
    // Return on a name or a note goes to the same field of the line below
    else if(ev.key==='Enter'&&/eqn|eqnote/.test(a.className)){const c=a.classList.contains('eqn')?'eqn':'eqnote',C=L.filter(x=>x.classList.contains(c)),t=C[C.indexOf(a)+(ev.shiftKey?-1:1)];ev.preventDefault();ev.stopPropagation();if(!t){a.blur();return}to=L.indexOf(t)}
    else if(a.classList.contains('eqq')&&(ev.key==='Enter'||ev.key==='ArrowDown'||ev.key==='ArrowUp')){const f=a.id.split('_').pop(),C=L.filter(x=>x.id&&x.classList.contains('eqq')&&x.id.split('_').pop()===f),t=C[C.indexOf(a)+(ev.key==='ArrowUp'||ev.key==='Enter'&&ev.shiftKey?-1:1)];ev.preventDefault();ev.stopPropagation();if(!t){if(ev.key==='Enter')a.blur();return}to=L.indexOf(t)}
    else return;
    if(to<0||to>=L.length)return;ev.preventDefault();ev.stopPropagation();const id=L[to].id,dk=L[to].dataset.k;a.blur();const n=(id&&document.getElementById(id))||(dk&&[...document.querySelectorAll(S)].find(x=>x.dataset.k===dk))||document.querySelectorAll(S)[to];if(n){n.focus();n.scrollIntoView({block:'nearest',inline:'nearest'})}},true);
  window.equipHTML=function(){const ds=allDays(),I=G().items,ed=canE(),rev=Object.keys(I).filter(id=>I[id].review),hid=Object.keys(I).filter(id=>I[id].hide&&!I[id].review),rej=G().rej;
    const D=diff(),pend=D.add.length+D.upd.length+D.rem.length+D.rev.length,sp=window.GroveSplit&&GroveSplit.btn?GroveSplit.btn('Equipment'):'';
    const line=(t,sub,acts)=>`<div class="nx-rw still eqrr"><span class="xit"><span class="xnm">${esc(TT(t))}</span>${sub?`<span class="xsl">${sub}</span>`:''}</span><span class="xac">${ed?acts:''}</span></div>`;
    return `<div class="nx"><div class="nx-tp eqtp"><h1>Equipment</h1><span class="nx-bt">${ed?`<button type="button" class="gz-btn eqsend" data-k="eqsend" onclick="eqSendModal()">Send Lighting Plan to Equipment${pend?` <b class="eqpn">${pend}</b>`:''}</button>`:''}<button type="button" class="gz-btn nx-keys" data-k="keys" onclick="GroveKeys.help()">⌘ Keys</button></span>${sp}</div>
    ${rev.length?fold('rev','Needs Review',rev.length,()=>`<div class="nx-l xea">${rev.map(id=>line(I[id].name,`${I[id].dept} · ${num(I[id].q)}</span><span class="xsl"><span class="nx-pr">No Longer on the Lighting Plan</span>`,b1('Remove',`eqRm('${id}')`,'erm.'+id,'k')+b1('Keep',`eqKeep('${id}')`,'ekp.'+id))).join('')}</div>`,true):''}
    ${DEPTS.map(d=>dept(d,ds,ed)).join('')}
    ${hid.length?fold('hid','Hidden',hid.length,()=>`<div class="nx-l xea">${hid.map(id=>line(I[id].name,`${I[id].dept} · ${num(I[id].q)}`,b1('Show',`eqSet('${id}','hide',false)`,'esh.'+id))).join('')}</div>`,false):''}
    ${Object.keys(rej).length?fold('rej','Rejected',Object.keys(rej).length,()=>`<div class="nx-l xea">${Object.keys(rej).map(k=>line(rej[k],'',b1('Restore',`eqRestore('${esc(k)}')`,'ers.'+k))).join('')}</div>`,false):''}${bar()}</div>`};
  if(window.GroveGo&&GroveGo.view)GroveGo.view('seq','eq',()=>({op:[...openG]}),o=>{for(const [k,v] of o.op||[])openG.set(k,!!v)});
  Object.assign(window,{eqSendModal:sendModal,eqSend:send,
    eqFold(k,v){openG.set(k,v);render()},eqRestore(k){delete G().rej[k];render()},
    eqSet(id,k,v){const it=G().items[id];if(!it)return;if(k==='q'){const t=String(v).trim();if(t===''||!isFinite(+t)){if(it.src==='plan'){it.ed=false;recalc(it)}else if(t===''){it.ed=false;it.base=1;recalc(it)}}else{it.q=num(t);it.ed=true;if(it.src!=='plan')it.base=it.q}}
      else if(k==='dept'){if(it.dept===v)return;it.dept=v;it.dt=true;if(it.kit&&((G().kits||{})[it.kit]||{}).dept!==v)delete it.kit}else if(k==='name'){if(!String(v).trim())return render();it.name=String(v).trim()}else it[k]=v;render()},
    // a day typed here holds when the plan changes; cleared, the plan's count comes back (an item added by hand has no plan: cleared = not that day)
    eqDay(id,d,v){const it=G().items[id];if(!it)return;const t=String(v).trim();if(t!==''&&!isFinite(+t))return render();if(it.src!=='plan'&&it.base==null)it.base=num(it.q);it.od=Object.assign({},it.od);if(t===''&&it.src==='plan')delete it.od[d];else it.od[d]=num(t);
      if(it.src!=='plan'||!it.ed)recalc(it);else if(num(it.od[d])>num(it.q))it.q=num(it.od[d]);render()},
    eqAdd(dept,n){n=String(n||'').trim();if(!n)return;G().items[gid()]={dept,name:n,q:1,days:{},src:'hand',conf:false,ed:false,hide:false,notes:''};render()},
    eqDel(id){const it=G().items[id];if(!it)return;if(it.src==='plan')it.hide=true;else delete G().items[id];render()},
    eqKeep(id){keep(id);render()},
    eqRm(id){delete G().items[id];render()}});
  // the Lighting Plan's button opens the same step
  window.lpSendEq=sendModal;
  const st=document.createElement('style');st.textContent=`
  .eqtw{display:flex;gap:8px;align-items:center;padding:0 0 6px 5px}.eqm2{display:flex;gap:12px}.eqm2 .f{flex:1}.eqbox .eqd .eqq{width:56px}
  #eqbar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:60;background:#111;color:#fff;display:flex;gap:10px;align-items:center;padding:10px 14px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:13px Lato,sans-serif;width:max-content;max-width:94vw;box-sizing:border-box}#eqbar .btn:not(.or){background:#fff;color:#111}#eqbar .btn{margin:0}.eqpad{height:80px}body:has(#eqbar) #toast{bottom:86px;z-index:61}
  @media(max-width:700px){#eqbar{left:8px;right:8px;bottom:8px;transform:none;width:auto;max-width:none;flex-wrap:wrap}#eqbar .btn{min-height:44px}}@media print{#eqbar{display:none!important}}
  .eqlink{background:none;border:0;padding:0;font:900 11.5px Lato,sans-serif;color:#bd5103;cursor:pointer}
  .eqd{margin:4px 0 10px}.eqdr{display:flex;gap:8px;align-items:center;padding:3px 0}.eqdr.rej s{text-decoration-thickness:2px}
  .eqdr .eqdn{flex:1;min-width:0}input.eqdn{font:700 12px Lato,sans-serif;color:#111;border:1px solid #bdb5a6;padding:2px 4px}
  .eqdr select{font:400 12px Lato,sans-serif;color:#111;border:1px solid #bdb5a6}.mbox.eqbox{width:620px;max-width:94vw}`;document.head.appendChild(st);
})();
