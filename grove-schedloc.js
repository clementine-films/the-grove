/* The Grove · the Schedule's Locations component (Dec 16, agreed with Arsh 07:13 / 07:21).
   The production's locations live in the Locations tool (one home: locking a place there ties its sets to it).
   This component only READS: every set in the script, and every shooting location (locked places in the Locations tool,
   plus shooting locations typed on scenes), each location with the sets it plays. Sets with no location yet show too.
   Shoot Together suggests groupings that work well together, time of day included: the same location's scenes in the same
   light (day / sunrise-sunset-dusk windows / night), and sets of one place that could share a location. "Select" picks
   those scenes on the Board; nothing is moved or written. */
(function(){
  'use strict';
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const LIGHT={MORNING:'Day',DAY:'Day',AFTERNOON:'Day','LATE AFTERNOON':'Day',SUNRISE:'Sunrise & Dawn',DAWN:'Sunrise & Dawn',SUNSET:'Sunset & Dusk',DUSK:'Sunset & Dusk','MAGIC HOUR':'Sunset & Dusk',EVENING:'Sunset & Dusk',NIGHT:'Night'};
  const ORD=['Day','Sunrise & Dawn','Sunset & Dusk','Night','Any Time'];
  const lightOf=s=>{let d=String(s.dn||'').toUpperCase();try{d=rowOf(d,Object.keys(S).find(k=>S[k]===s))}catch(x){}return LIGHT[d]||'Any Time'};
  const placeOf=set=>String(set||'').split(/\s+[–—-]\s+|\s*\/\s*/)[0].trim().toUpperCase();
  const scSort=(a,b)=>parseFloat(a)-parseFloat(b)||String(a).localeCompare(String(b),undefined,{numeric:true});
  const locked=()=>{try{const h=window.GroveBoard&&GroveBoard.handle&&GroveBoard.handle();if(!h||!h.all)return [];return h.all('scand').map(r=>r.d||{}).filter(c=>c.stage==='Locked')}catch(x){return []}};
  const pg=n=>{try{return pages(n)}catch(x){return String(n/8)}};
  const dayL=scs=>{const ds=[...new Set(scs.map(sc=>dayOf(dayBoard(),sc)).filter(Boolean))].sort((a,b)=>a-b);return ds.length?(ds.length===1?'Day ':'Days ')+ds.join(', '):''};
  const dnMix=scs=>{const c={};scs.forEach(sc=>{const s=S[sc];new Set(s.tods?s.tods.map(d=>LIGHT[d]||'Any Time'):[lightOf(s)]).forEach(l=>{c[l]=(c[l]||0)+1})});return ORD.filter(k=>c[k]).map(k=>`${k} ${c[k]}`).join(' · ')};

  function model(){const L=locked();const setLoc={};
    for(const c of L){const nm=c.loc||c.name;for(const st of (c.lockSets&&c.lockSets.length?c.lockSets:c.sets||[]))setLoc[st]=nm}
    const locs={};const sets={};
    for(const sc of Object.keys(S).sort(scSort)){const s=S[sc];const set=String(s.set||'').trim()||'(No set)';const loc=s.loc||setLoc[set]||'';
      const x=sets[set]=sets[set]||{set,scs:[],e8:0,ie:new Set(),locs:new Set()};x.scs.push(sc);x.e8+=+s.e8||0;if(s.ie)x.ie.add(s.ie);if(loc)x.locs.add(loc);
      if(loc){const l=locs[loc]=locs[loc]||{name:loc,scs:[],e8:0,sets:new Set()};l.scs.push(sc);l.e8+=+s.e8||0;l.sets.add(set)}}
    for(const c of L){const nm=c.loc||c.name;if(nm&&!locs[nm])locs[nm]={name:nm,scs:[],e8:0,sets:new Set(c.lockSets||c.sets||[]),addr:c.address||''};else if(nm&&c.address&&!locs[nm].addr)locs[nm].addr=c.address}
    return {locs:Object.values(locs).sort((a,b)=>a.name.localeCompare(b.name)),sets:Object.values(sets),unplaced:Object.values(sets).filter(x=>!x.locs.size)}}

  // groupings: same location + same light; then sets of one place, not yet at a location, in the same light
  function groups(M){const out=[];
    for(const l of M.locs){const by={};l.scs.forEach(sc=>{const k=lightOf(S[sc]);(by[k]=by[k]||[]).push(sc)});
      for(const k of ORD){const scs=by[k]||[];if(scs.length<2)continue;const ds=new Set(scs.map(sc=>dayOf(dayBoard(),sc)||0));if(ds.size===1&&!ds.has(0))continue;
        out.push({t:l.name,light:k,scs,why:[...new Set(scs.map(sc=>S[sc].set))]})}}
    const byP={};for(const x of M.unplaced){const p=placeOf(x.set);(byP[p]=byP[p]||[]).push(x)}
    for(const p in byP){const X=byP[p];if(X.length<2)continue;const by={};X.forEach(x=>x.scs.forEach(sc=>{const k=lightOf(S[sc]);(by[k]=by[k]||[]).push(sc)}));
      for(const k of ORD){const scs=by[k]||[];const st=new Set(scs.map(sc=>S[sc].set));if(st.size<2)continue;out.push({t:p,light:k,scs,why:[...st],place:1})}}
    return out}

  window.locTable=function(){const M=model();const G=groups(M);
    const row=l=>{const L=LOCS[l.name]||{};const sel=locSel===l.name;return `<tr class="elr ${sel?'sel':''}" onclick="locSel=this.dataset.n;render()" data-n="${e(l.name)}"><td><b>${e(l.name)}</b></td><td>${e(L.address||l.addr||'')}</td><td>${[...l.sets].map(st=>e(st)).join('<br>')}</td><td>${l.scs.join(', ')}</td><td>${dnMix(l.scs)}</td><td class="r">${l.scs.length?pg(l.e8):''}</td><td>${dayL(l.scs)}</td></tr>`};
    const srow=x=>`<tr><td><b>${e(x.set)}</b></td><td>${[...x.ie].join(', ')}</td><td>${x.scs.join(', ')}</td><td>${dnMix(x.scs)}</td><td class="r">${pg(x.e8)}</td><td>${dayL(x.scs)}</td></tr>`;
    let h=`<div class="elhead"><b style="border-left:5px solid #3c4650;padding-left:8px">Locations</b></div>`;
    if(G.length)h+=`<details class="sl-sec" open><summary><b>Shoot Together</b> <span class="sl-n">${G.length}</span></summary><div class="sl-gs">${G.map(g=>`<div class="sl-g"><div><b>${e(g.t)}</b> <span class="sl-l">${e(g.light)}</span><div class="sl-w">${g.why.map(e).join(' · ')}</div><div class="sl-m">Sc ${g.scs.join(', ')} · ${pg(g.scs.reduce((t,sc)=>t+(+S[sc].e8||0),0))} pgs</div></div><button class="btn sm" onclick='GroveSchedLoc.pick(${JSON.stringify(g.scs.map(String))})'>Select on Board</button></div>`).join('')}</div></details>`;
    h+=`<details class="sl-sec" open><summary><b>Shooting Locations</b> <span class="sl-n">${M.locs.length}</span></summary><div class="sl-tw"><table class="sdt"><colgroup><col style="width:190px"><col style="width:220px"><col style="width:240px"><col style="width:140px"><col style="width:150px"><col style="width:64px"><col style="width:120px"></colgroup><thead><tr><th>Location</th><th>Address</th><th>Sets</th><th>Scenes</th><th>Time of Day</th><th class="r">Pages</th><th>Shoot Days</th></tr></thead><tbody>${M.locs.map(row).join('')||'<tr><td colspan="7">No shooting locations yet.</td></tr>'}</tbody></table></div></details>`;
    if(M.unplaced.length)h+=`<details class="sl-sec" open><summary><b>Sets Without a Location</b> <span class="sl-n">${M.unplaced.length}</span></summary><div class="sl-tw"><table class="sdt"><colgroup><col style="width:260px"><col style="width:90px"><col style="width:160px"><col style="width:170px"><col style="width:64px"><col style="width:120px"></colgroup><thead><tr><th>Set</th><th>I/E</th><th>Scenes</th><th>Time of Day</th><th class="r">Pages</th><th>Shoot Days</th></tr></thead><tbody>${M.unplaced.map(srow).join('')}</tbody></table></div></details>`;
    return h};
  window.GroveSchedLoc={model,groups,pick(scs){MSEL=scs.filter(sc=>S[sc]);selSc=null;page='Schedule';schTab='Board';render()}};
  {const st=document.createElement('style');st.textContent=`.sl-sec{margin:0 0 16px}.sl-tw{overflow-x:auto;max-width:100%}.sl-sec>summary{cursor:pointer;padding:6px 0;font-size:14px;list-style-position:inside}.sl-n{display:inline-block;min-width:18px;text-align:center;background:#111;color:#fff;border-radius:9px;font-size:11px;padding:0 6px;margin-left:4px}
    .sl-gs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px}.sl-g{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;border:1px solid #d9d3c7;border-left:4px solid #bd5103;border-radius:6px;padding:8px 10px;background:#fff}
    .sl-l{display:inline-block;border:1px solid #111;border-radius:3px;font-size:10.5px;font-weight:700;padding:0 5px;margin-left:4px}.sl-w{margin-top:3px;font-size:12.5px}.sl-m{margin-top:2px;font-size:12px;color:#111}`;document.head.appendChild(st)}
})();
