/* The Grove · Safety (Schedule). Agreed Dec 13 (step 2 mock, screen 7, "Agree with all").
   - Scene hazard flags: S[sc].hz = [Script Desk SAFE ids]. The SAME tags as special scenes: on an NYU production each
     flag shows its level once the special-scenes rule set exists (GroveSpecial.level(key, sc)). Levels are never invented.
   - Each flag that needs one names its specialist: S[sc].hzw = {key: name}. ✕ removes the specialist from that scene
     (S[sc].hzx = {key:1}); it comes back only when the flag is turned off and on again (her answer, Dec 13 8:19 PM). The specialist goes on that day's call-sheet
     safety lines AND as a slot on the day's crew list (empty until a name is typed).
   - Safety officer per day: DAYS[d].sOff = person id (default: the 1st AD in People). Printed with the safety note.
   - Day load: Light / Average / Heavy on the day's ESTIMATED shooting hours vs the production's average day.
     Day panel only, quiet. */
(function(){
  'use strict';
  const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const q=s=>JSON.stringify(String(s)).replace(/"/g,'&quot;');
  // Script Desk's general hazards list (SAFE, script-desk index.html), same ids and wording, so one tag works in both
  // tools. On NYU productions the Special scenes build swaps in Script Desk's RISK list (levels). key, label, specialist.
  // Specialists: the six agreed on the step 2 mock (Dec 13); the rest have none until she names one.
  const HZ=[['stunts','Stunts, fights & falls','Stunt coordinator'],['weapons','Weapons & prop firearms','Armorer'],['vehicles','Moving vehicles & picture cars','Picture car coordinator'],
    ['heights','Heights, rooftops & ladders',''],['water','Water',''],['fire','Fire, smoke, haze & effects','Fire safety officer'],['animals','Animals','Wrangler'],
    ['minors','Minors on set','Studio teacher'],['intimacy','Intimacy & nudity',''],['public','Public space, crowds & uniforms',''],['night','Night exteriors & weather',''],
    ['rigging','Rigging, electrical & heavy gear',''],['air','Drones & aircraft',''],['other','Other','']];
  const HM=Object.fromEntries(HZ.map(h=>[h[0],h]));
  const css=`
.sf-hz{display:flex;flex-wrap:wrap;gap:6px}
.sf-t{display:inline-flex;align-items:center;gap:5px;border:1.5px solid #111;background:#fff;color:#111;padding:3px 9px;font:900 11.5px Lato,sans-serif;cursor:pointer}
.sf-t.on{background:#111;color:#fff}.sf-t .lv{font:900 10px Lato,sans-serif;border:1px solid currentColor;padding:0 4px}
.sf-sp{display:flex;align-items:center;gap:8px;margin-top:7px;font-size:13px;color:#111}.sf-sp b{flex:0 0 150px}
.sf-sp input{flex:1;min-width:0;font:inherit;font-size:13px;border:1.5px solid #c9c0b0;padding:4px 6px;background:#fff;color:#111}
.sf-ln{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}.sf-ln:last-child{margin-bottom:0}
.sf-ln .lb{font:900 11px Lato,sans-serif;letter-spacing:.8px;text-transform:uppercase;color:#111;flex:0 0 104px}
.sf-ln select{font:inherit;font-size:13px;border:1.5px solid #c9c0b0;padding:4px 6px;background:#fff;color:#111;max-width:100%}
.sf-ld{font:900 11px Lato,sans-serif;letter-spacing:.4px;padding:2px 8px;border:1.5px solid #111;color:#111;background:#fff}
.sf-ld.hv{border-color:#b06a00;color:#7a4a00;background:#fff4dc}.sf-ld.lt{border-color:#2f6b34;color:#2f6b34}
.sf-n{font-size:12.5px;color:#111}`;
  function ensure(){if(document.getElementById('sfCss'))return;const s=document.createElement('style');s.id='sfCss';s.textContent=css;document.head.appendChild(s)}
  const GP=()=>window.GrovePeople;
  const isNYU=()=>{try{return GroveShell.isNYU()}catch(x){return false}};
  const level=(k,sc)=>{try{return isNYU()&&window.GroveSpecial&&GroveSpecial.level?GroveSpecial.level(k,sc):null}catch(x){return null}};
  const flags=sc=>{const s=S[sc];if(!s||!Array.isArray(s.hz))return [];return s.hz.filter(k=>HM[k])};
  const strips=d=>((BOARD||{})[d]||[]).filter(r=>r.t==='STRIP'&&S[r.sc]).map(r=>r.sc);
  const slug=sc=>{const s=S[sc]||{};return `${s.ie?s.ie+'. ':''}${s.set||''}`.trim()};

  // ---------- people
  function crew(){const out=[];const seen=new Set();try{for(const x of GP()?GP().crewRoles():[]){if(seen.has(x.p.id))continue;seen.add(x.p.id);
      out.push({id:x.p.id,name:GP().nameOf(x.p)||'Unnamed',titles:(x.p.roles||[]).map(r=>r.title||'').filter(Boolean)})}}catch(e){}return out}
  const isAD=t=>/^(1st\s*ad|first assistant director|1st assistant director)$/i.test(String(t).trim());
  function officer(d){const D=DAYS[d]||{};const C=crew();let p=D.sOff?C.find(x=>x.id===D.sOff):null;if(!p)p=C.find(x=>x.titles.some(isAD))||null;
    return p?{id:p.id,name:p.name,title:p.titles[0]||'',dflt:!D.sOff||D.sOff!==p.id}:null}

  // ---------- the day: hazards, specialists, load
  const off=(sc,k)=>!!(((S[sc]||{}).hzx||{})[k]);
  function dayHaz(d){const out=[];for(const sc of strips(d))for(const k of flags(sc)){const h=HM[k];out.push({sc,k,lab:h[1],spec:off(sc,k)?'':h[2],who:String(((S[sc]||{}).hzw||{})[k]||'').trim(),lv:level(k,sc)})}return out}
  // one slot per specialist role the day needs (a name typed on any of its scenes fills it)
  function specs(d){const by=new Map();for(const x of dayHaz(d)){if(!x.spec)continue;const o=by.get(x.spec)||{title:x.spec,names:[],scs:[]};if(x.who&&!o.names.includes(x.who))o.names.push(x.who);if(!o.scs.includes(x.sc))o.scs.push(x.sc);by.set(x.spec,o)}
    return [...by.values()].map(o=>({title:o.title,name:o.names.join(', '),scs:o.scs}))}
  function lines(d){return dayHaz(d).map(x=>`Sc ${x.sc} · ${x.lab}${x.lv?` (${x.lv})`:''}${x.spec?` · ${x.spec}${x.who?': '+x.who:''} on set`:''}`)}
  const dayHrs=(E,d)=>{const l=E&&E.L&&E.L[d];if(!l)return 0;return l.rows.filter(r=>r.t==='STRIP').reduce((a,r)=>a+(+r.dur||0),0)};
  function load(E,d){E=E||window._E;if(!E||!E.L)return null;const ks=Object.keys(DAYS).filter(k=>strips(k).length);if(!ks.length||!strips(d).length)return null;
    const avg=ks.reduce((a,k)=>a+dayHrs(E,k),0)/ks.length;const mine=dayHrs(E,d);if(!avg)return null;const r=mine/avg;
    return {lab:ks.length<2?'Average':r<0.85?'Light':r>1.15?'Heavy':'Average',mine,avg}}

  // ---------- the day panel: Load + Safety officer (after "This day", before the Cover set and Issues)
  function daySection(E,d){if(!DAYS[d])return '';ensure();const L=load(E,d);const o=officer(d);const C=crew();const D=DAYS[d];
    let h=`<div class="sec" id="sfDay">`;
    if(L)h+=`<div class="sf-ln"><span class="lb">Load</span><span class="sf-ld ${L.lab==='Heavy'?'hv':L.lab==='Light'?'lt':''}">${L.lab}</span><span class="sf-n">${hm(L.mine)} est. shooting vs ${hm(L.avg)} average day</span></div>`;
    h+=`<div class="sf-ln"><span class="lb">Safety officer</span><select aria-label="Safety officer, Day ${d}" onchange="safOff(${d},this.value)">${C.length?'':'<option value="">No crew in People yet</option>'}${C.map(p=>`<option value="${esc(p.id)}" ${o&&o.id===p.id?'selected':''}>${esc(p.name)}${p.titles.length?' · '+esc(p.titles.join(' / ')):''}</option>`).join('')}</select></div>`;
    const sp=specs(d);if(sp.length)h+=`<div class="sf-ln"><span class="lb">Specialists</span><span class="sf-n">${sp.map(x=>`${esc(x.title)}${x.name?': '+esc(x.name):''}`).join(' · ')}</span></div>`;
    return h+'</div>'}
  window.safOff=function(d,v){if(!DAYS[d])return;const o=crew().find(x=>x.titles.some(isAD));if(!v||(o&&o.id===v))delete DAYS[d].sOff;else DAYS[d].sOff=v;render()};
  {const _dp=dayPanel;dayPanel=function(E,d){let h=_dp(E,d);const s=daySection(E,d);if(!s)return h;
    const at=h.indexOf('<div class="sec"><h3>Issues on this day</h3>');const cv=h.indexOf('<div class="sec" id="cvSec">');const i=cv>=0?cv:at;return i>=0?h.slice(0,i)+s+h.slice(i):h+s}}

  // ---------- the scene panel: Hazards (after the scene's I/E grid)
  function sceneSection(sc){ensure();const on=new Set(flags(sc));const W=(S[sc]||{}).hzw||{};
    const names=crew().map(p=>p.name);
    let h=`<div class="sec" id="sfSec"><h3>Hazards</h3><div class="sf-hz">${HZ.map(([k,l])=>{const lv=on.has(k)?level(k,sc):null;return `<button type="button" class="sf-t ${on.has(k)?'on':''}" aria-pressed="${on.has(k)}" onclick="safHz(${q(sc)},'${k}')">${esc(l)}${lv?`<span class="lv">${esc(lv)}</span>`:''}</button>`}).join('')}</div>`;
    const sp=HZ.filter(x=>on.has(x[0])&&x[2]&&!off(sc,x[0]));
    if(sp.length)h+=`<datalist id="sfPpl">${names.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`+sp.map(([k,l,t])=>`<div class="sf-sp"><b>${esc(t)}</b><input list="sfPpl" aria-label="${esc(t)} for Sc ${esc(sc)}" placeholder="Name" value="${esc(W[k]||'')}" onchange="safWho(${q(sc)},'${k}',this.value)"><button type="button" class="cv-x" style="background:none;border:0;color:#111;font-size:14px;cursor:pointer;padding:0 4px" aria-label="Remove ${esc(t)} from Sc ${esc(sc)}" onclick="safNoSpec(${q(sc)},'${k}')">✕</button></div>`).join('');
    return h+'</div>'}
  window.safHz=function(sc,k){const s=S[sc];if(!s||!HM[k])return;const L=flags(sc);const i=L.indexOf(k);if(i>=0)L.splice(i,1);else L.push(k);
    L.sort((a,b)=>HZ.findIndex(h=>h[0]===a)-HZ.findIndex(h=>h[0]===b));if(L.length)s.hz=L;else delete s.hz;if(!L.includes(k)){if(s.hzw){delete s.hzw[k];if(!Object.keys(s.hzw).length)delete s.hzw}if(s.hzx){delete s.hzx[k];if(!Object.keys(s.hzx).length)delete s.hzx}}render()};
  window.safNoSpec=function(sc,k){const s=S[sc];if(!s)return;s.hzx=Object.assign({},s.hzx||{},{[k]:1});if(s.hzw){delete s.hzw[k];if(!Object.keys(s.hzw).length)delete s.hzw}render()};
  window.safWho=function(sc,k,v){const s=S[sc];if(!s)return;v=String(v||'').trim();s.hzw=Object.assign({},s.hzw||{});if(v)s.hzw[k]=v;else delete s.hzw[k];if(!Object.keys(s.hzw).length)delete s.hzw;render()};
  {const _rp=renderPanel;renderPanel=function(E){_rp(E);try{if(selB||selDay||!selSc||!S[selSc])return;const pp=document.getElementById('pp');if(!pp||pp.querySelector('#sfSec'))return;
      const grid=[...pp.querySelectorAll(':scope > .sec')].find(x=>x.querySelector('.g3'));const html=sceneSection(selSc);if(grid)grid.insertAdjacentHTML('afterend',html);else pp.insertAdjacentHTML('beforeend',html)}catch(x){}}}

  // the call sheet: the officer first, then one line per hazard (prints with the safety note)
  function sheet(d){const o=officer(d);return {off:o?`${o.name}${o.title?' · '+o.title:''}`:'',lines:lines(d),specs:specs(d)}}
  // one day's sheet lines with that day's call-sheet overrides (c = the Call Sheets day record, c.sfx {key:{x:1}|{t}}).
  // key 'off' = the safety officer, '<sc>|<hazard>' = a hazard line. Removing or rewording touches only that day's sheet.
  function sheetLines(d,c){const X=(c&&c.sfx)||{};const o=officer(d);const L=[];
    if(o)L.push({key:'off',orig:`Safety officer: ${o.name}${o.title?' · '+o.title:''}`});
    for(const x of dayHaz(d))L.push({key:x.sc+'|'+x.k,orig:`Sc ${x.sc} · ${x.lab}${x.lv?` (${x.lv})`:''}${x.spec?` · ${x.spec}${x.who?': '+x.who:''} on set`:''}`,spec:x.spec});
    const on=[],off=[];for(const l of L){const v=X[l.key]||{};const t=String(v.t||'').trim();const r=Object.assign({},l,{txt:t||l.orig,ed:!!t});(v.x?off:on).push(r)}return {on,off}}
  // specialist slots for a day's sheet: a slot drops when every hazard line needing it was removed from that day's sheet
  function sheetSpecs(d,c){const S2=sheetLines(d,c);const keep=new Set(S2.on.map(l=>l.spec).filter(Boolean));const gone=new Set(S2.off.map(l=>l.spec).filter(Boolean));return specs(d).filter(x=>keep.has(x.title)||!gone.has(x.title))}
  window.GroveSafety={HZ,flags,dayHaz,specs,lines,load,officer,sheet,sheetLines,sheetSpecs};
})();
