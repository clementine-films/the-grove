/* The Grove · Safety (Schedule). Agreed Dec 13 (step 2 mock, screen 7, "Agree with all").
   Since the Special scenes build (Dec 13 night) the TAGS live in grove-special.js (Script Desk's RISK on NYU productions,
   SAFE outside, stored as S[sc].risk / S[sc].safe); this file keeps the specialists' names, the officer, load and the
   call-sheet lines, reading GroveSpecial.items(sc).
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
  
  // Script Desk's general hazards list (SAFE, script-desk index.html), same ids and wording, so one tag works in both
  // tools. On NYU productions the Special scenes build swaps in Script Desk's RISK list (levels). key, label, specialist.
  // Specialists: the six agreed on the step 2 mock (Dec 13); the rest have none until she names one.
  const SP=()=>window.GroveSpecial;
  const HZ=(window.GroveSpecial?GroveSpecial.SAFE:[]);
  const HM=Object.fromEntries(HZ.map(h=>[h[0],h]));
  const css=`
.sf-hz{display:flex;flex-wrap:wrap;gap:6px}
.sf-t{display:inline-flex;align-items:center;gap:5px;border:1.5px solid #111;background:#fff;color:#111;padding:3px 9px;font:900 11.5px Lato,sans-serif;cursor:pointer}
.sf-t.on{background:#111;color:#fff}.sf-t .lv{font:900 10px Lato,sans-serif;border:1px solid currentColor;padding:0 4px}
.sf-sp{display:flex;align-items:center;gap:8px;margin-top:7px;font-size:13px;color:#111}.sf-sp b{flex:0 0 150px}
.sf-sp input{flex:1;min-width:0;font:inherit;font-size:13px;border:1.5px solid #c9c0b0;padding:4px 6px;background:#fff;color:#111}
.sf-ln{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}.sf-ln:last-child{margin-bottom:0}
.sf-ln .lb{font:900 11px Lato,sans-serif;text-transform:capitalize;color:#111;flex:0 0 104px}
.sf-ln select{font:inherit;font-size:13px;border:1.5px solid #c9c0b0;padding:4px 6px;background:#fff;color:#111;max-width:100%}
.sf-ld{font:900 11px Lato,sans-serif;letter-spacing:.4px;padding:2px 8px;border:1.5px solid #111;color:#111;background:#fff}
.sf-ld.hv{border-color:#b06a00;color:#7a4a00;background:#fff4dc}.sf-ld.lt{border-color:#2f6b34;color:#2f6b34}
.sf-n{font-size:12.5px;color:#111}`;
  function ensure(){if(document.getElementById('sfCss'))return;const s=document.createElement('style');s.id='sfCss';s.textContent=css;document.head.appendChild(s)}
  const GP=()=>window.GrovePeople;
  const isNYU=()=>{try{return GroveShell.isNYU()}catch(x){return false}};
  const flags=sc=>SP()?SP().items(sc).map(x=>x.k):[];
  const strips=d=>((dayBoard()||{})[d]||[]).filter(r=>r.t==='STRIP'&&S[r.sc]).map(r=>r.sc);
  

  // ---------- people
  function crew(){const out=[];const seen=new Set();try{for(const x of GP()?GP().crewRoles():[]){if(seen.has(x.p.id))continue;seen.add(x.p.id);
      out.push({id:x.p.id,name:GP().nameOf(x.p)||'Unnamed',titles:(x.p.roles||[]).map(r=>r.title||'').filter(Boolean)})}}catch(e){}return out}
  const isAD=t=>!!GP()&&GP().is1stAD(t);
  function officer(d){const D=DAYS[d]||{};const C=crew();let p=D.sOff?C.find(x=>x.id===D.sOff):null;if(!p)p=C.find(x=>x.titles.some(isAD))||null;
    return p?{id:p.id,name:p.name,title:p.titles[0]||'',dflt:!D.sOff||D.sOff!==p.id}:null}

  // ---------- the day: hazards, specialists, load
  const off=(sc,k)=>!!(((S[sc]||{}).hzx||{})[k]);
  /* CR25 (hers, Dec 27): a specialist is a person in People. S[sc].hzp = {key: person id} beside the name in hzw, which stays for a scene already shot
     and for someone who can't change People. who() reads the person, so a name corrected in People is corrected everywhere */
  const isoDay=d=>((typeof DAYS!=='undefined'&&DAYS[d])||{}).iso||'';
  const GPp=()=>window.GrovePeople;
  function who(sc,k,pr){const s=S[sc]||{},t=String((s.hzw||{})[k]||'').trim(),id=(s.hzp||{})[k];if(!id||!GPp())return t;const p=GPp().get(id);
    if(p&&!GPp().passed(p))return (pr?GPp().creditName(p):'')||GPp().nameOf(p)||t;const i=isoDay(typeof dayOf==='function'?dayOf(dayBoard(),sc):null);return i&&i<GroveTime.isoDay()?t:''}
  const tcase=t=>String(t||'').replace(/(^|[\s/])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
  const deptOf=t=>/stunt|pyro/i.test(t)?'STUNTS':/makeup/i.test(t)?'HAIR & MAKEUP':/armorer|tool handler/i.test(t)?'PROPS':/driver|picture car/i.test(t)?'TRANSPORTATION':'PRODUCTION';
  // names typed before they were linked: matched to the person with exactly that name, quietly, with the next change here
  function link(){if(!GPp())return;let M=null;for(const sc in S){const W=S[sc].hzw;if(!W)continue;for(const k in W){if((S[sc].hzp||{})[k]||!String(W[k]||'').trim())continue;
        if(!M){M=new Map();for(const p of GPp().all()){const n=String(GPp().nameOf(p)||'').trim().toLowerCase();if(n)M.set(n,M.has(n)?null:p.id)}}
        const id=M.get(String(W[k]).trim().toLowerCase());if(id)S[sc].hzp=Object.assign({},S[sc].hzp||{},{[k]:id})}}}
  function dayHaz(d){const out=[];for(const sc of strips(d))for(const x of (SP()?SP().items(sc):[]))out.push({sc,k:x.k,lab:x.lab,spec:off(sc,x.k)?'':x.spec,who:who(sc,x.k,1),lv:x.lv?'L'+x.lv:null});return out}
  // one slot per specialist role the day needs (a name typed on any of its scenes fills it)
  function specs(d){const by=new Map();for(const x of dayHaz(d)){if(!x.spec)continue;const o=by.get(x.spec)||{title:x.spec,names:[],scs:[]};if(x.who&&!o.names.includes(x.who))o.names.push(x.who);if(!o.scs.includes(x.sc))o.scs.push(x.sc);by.set(x.spec,o)}
    return [...by.values()].map(o=>({title:o.title,name:o.names.join(', '),scs:o.scs}))}
  function lines(d){return dayHaz(d).map(x=>`Sc ${x.sc} · ${x.lab}${x.lv?` (${x.lv})`:''}${x.spec?` · ${x.spec}${x.who?': '+x.who:''} on set`:''}`)}
  const dayHrs=(E,d)=>{const l=E&&E.L&&E.L[d];if(!l)return 0;return l.rows.filter(r=>r.t==='STRIP').reduce((a,r)=>a+(+r.dur||0),0)};
  function load(E,d){E=E||dayE();if(!E||!E.L)return null;const ks=Object.keys(DAYS).filter(k=>strips(k).length);if(!ks.length||!strips(d).length)return null;
    const avg=ks.reduce((a,k)=>a+dayHrs(E,k),0)/ks.length;const mine=dayHrs(E,d);if(!avg)return null;const r=mine/avg;
    return {lab:ks.length<2?'Average':r<0.85?'Light':r>1.15?'Heavy':'Average',mine,avg}}

  // ---------- the day panel: Load + Safety officer (after "This day", before the Cover set and Issues)
  function daySection(E,d){if(!DAYS[d])return '';ensure();const L=load(E,d);const o=officer(d);const C=crew();const D=DAYS[d];
    let h=`<div class="sec" id="sfDay">`;
    if(L)h+=`<div class="sf-ln"><span class="lb">Load</span><span class="sf-ld ${L.lab==='Heavy'?'hv':L.lab==='Light'?'lt':''}">${L.lab}</span><span class="sf-n">${GroveTime.dur(L.mine)} est. shooting vs ${GroveTime.dur(L.avg)} average day</span></div>`;
    h+=`<div class="sf-ln"><span class="lb">Safety officer</span><select aria-label="Safety officer, Day ${d}" onchange="safOff(${d},this.value)">${C.length?(o?'':'<option value="" selected>Pick one</option>'):'<option value="">No crew in People yet</option>'}${C.map(p=>`<option value="${esc(p.id)}" ${o&&o.id===p.id?'selected':''}>${esc(p.name)}${p.titles.length?' · '+esc(p.titles.join(' / ')):''}</option>`).join('')}</select></div>`;
    const sp=specs(d);if(sp.length)h+=`<div class="sf-ln"><span class="lb">Specialists</span><span class="sf-n">${sp.map(x=>`${esc(x.title)}${x.name?': '+esc(x.name):''}`).join(' · ')}</span></div>`;
    return h+'</div>'}
  window.safOff=function(d,v){if(!DAYS[d])return;const o=crew().find(x=>x.titles.some(isAD));if(!v||(o&&o.id===v))delete DAYS[d].sOff;else DAYS[d].sOff=v;render()};
  // SH26: with no 1st AD in People and nobody picked, the box reads Pick one (it used to show the first crew name, which never printed)
  {const _dp=dayPanel;dayPanel=function(E,d){let h=_dp(E,d);const s=daySection(E,d);if(!s)return h;
    const at=h.indexOf('<div class="sec"><h3>Issues on this day</h3>');const cv=h.indexOf('<div class="sec" id="cvSec">');const i=cv>=0?cv:at;return i>=0?h.slice(0,i)+s+h.slice(i):h+s}}

  // ---------- the scene panel: Special scenes (NYU) / Hazards (outside), drawn by grove-special.js
  function sceneSection(sc){ensure();return SP()?SP().sceneHTML(sc):''}
  window.safHz=function(sc,k){if(SP())SP().safeT(sc,k)};
  window.safNoSpec=function(sc,k){const x=SP()&&SP().items(sc).find(i=>i.k===k);if(x)SP().noSpec(sc,x.spec)};
  const setW=(s,k,v,id)=>{const o=(f,x)=>{s[f]=Object.assign({},s[f]||{});if(x)s[f][k]=x;else delete s[f][k];if(!Object.keys(s[f]).length)delete s[f]};o('hzw',v);o('hzp',v?id:'')};
  window.safWho=function(sc,k,v){const s=S[sc];if(!s)return;v=String(v||'').trim();const h=window.GroveBoard&&GroveBoard.handle();const go=()=>{link();
      const it=SP()&&SP().items(sc).find(i=>i.k===k),sp=it&&it.spec||'';const id=v&&GPp()&&GPp().crewNamed?GPp().crewNamed(v,tcase(sp),deptOf(sp)):'';const p=id&&GPp().get(id);const n=p&&GPp().nameOf(p)||v;setW(s,k,n,id);
      // the other scenes that need the same specialist and name nobody get them too
      if(v&&sp)for(const c in S){if(S[c].cut)continue;for(const x of SP().items(c))if(x.spec===sp&&!off(c,x.k)&&!who(c,x.k)&&!(isoDay(dayOf(dayBoard(),c))&&isoDay(dayOf(dayBoard(),c))<GroveTime.isoDay()))setW(S[c],x.k,n,id)}
      saveNow()};h&&h.joinStep?h.joinStep(go):go();render()};
  {const _rp=renderPanel;renderPanel=function(E){_rp(E);try{if(selB||selDay||!selSc||!S[selSc])return;const pp=document.getElementById('pp');if(!pp||pp.querySelector('#sfSec'))return;
      const grid=[...pp.querySelectorAll(':scope > .sec')].find(x=>x.querySelector('.g3'));const html=sceneSection(selSc);if(grid)grid.insertAdjacentHTML('afterend',html);else pp.insertAdjacentHTML('beforeend',html)}catch(x){}}}

  // the call sheet: the officer first, then one line per hazard (prints with the safety note)
  function sheet(d){const o=officer(d);return {off:o?`${o.name}${o.title?' · '+o.title:''}`:'',lines:lines(d),specs:specs(d)}}
  // one day's sheet lines with that day's call-sheet overrides (c = the Call Sheets day record, c.sfx {key:{x:1}|{t}}).
  // key 'off' = the safety officer, '<sc>|<hazard>' = a hazard line. Removing or rewording touches only that day's sheet.
  function sheetLines(d,c){const X=(c&&c.sfx)||{};const o=officer(d);const L=[];
    if(o)L.push({key:'off',orig:`Safety officer: ${o.name}${o.title?' · '+o.title:''}`});
    for(const x of dayHaz(d))L.push({key:x.sc+'|'+x.k,lab:x.lab,orig:`Sc ${x.sc} · ${x.lab}${x.lv?` (${x.lv})`:''}${x.spec?` · ${x.spec}${x.who?': '+x.who:''} on set`:''}`,spec:x.spec});
    const on=[],off=[];for(const l of L){const v=X[l.key]||{};const t=String(v.t||'').trim();const r=Object.assign({},l,{txt:t||l.orig,ed:!!t});(v.x?off:on).push(r)}return {on,off}}
  // specialist slots for a day's sheet: a slot drops when every hazard line needing it was removed from that day's sheet
  function sheetSpecs(d,c){const S2=sheetLines(d,c);const keep=new Set(S2.on.map(l=>l.spec).filter(Boolean));const gone=new Set(S2.off.map(l=>l.spec).filter(Boolean));return specs(d).filter(x=>keep.has(x.title)||!gone.has(x.title))}
  window.GroveSafety={who,link,HZ,flags,dayHaz,specs,lines,load,officer,sheet,sheetLines,sheetSpecs};
})();
