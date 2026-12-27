/* The Grove · Shot List Sequencer · Lighting Plan (agreed with Arsh Dec 4, canvas screen 22).
   SEQ.key[L] = {nat, turn, note, rows:[{role:[], fix:[{id,n,q}], grip:[], gel:[], dim, mount, pwr}]}. fix[].id never changes: it is how a
   light placed in Shot Plot finds its row again. The rest a row can hold when it's on the plan is listed in grove-spimp.js
   A shot's Light ID is shot.light; it is set here only (one Light ID per shot). SEQ.lib holds the reusable chips
   (fixtures carry their watts), SEQ.pwr the power sources {name, a (amps), v (volts), loc, set, kind 'house'|'ext'; rm = a circuit of a room, see grove-rooms.js}: a
   source with a location is offered only to Light IDs shooting there (and, with a set, only that set); one with no
   location works everywhere (a generator carried from place to place). Scouting sends a locked location's sources here. SEQ.noL[sc] = the "No Light ID
   yet" row closed for that scene (its shots then work the no-lighting way). */
(function(){
  'use strict';
  let pwOpen=false,pick=null,pickQ='',pickWas=new Set();window.lpSel=null;
  const lib=()=>SEQ.lib||(SEQ.lib=lpLibDefault());
  const keyOK=L=>!!SEQ.key[L];
  const shotsOf=L=>seqShots().filter(x=>x.light===L);
  // story order: by the first shot each Light ID covers; empty ones last
  function order(){const first={};for(const x of seqShots())if(x.light&&keyOK(x.light)&&!(x.light in first))first[x.light]=x;
    const ls=Object.keys(SEQ.key);const idx=x=>x?seqShots().indexOf(x):1e9;
    return ls.sort((a,b)=>idx(first[a])-idx(first[b])||a.localeCompare(b,undefined,{numeric:true}))}
  function nextLetter(){const used=Object.keys(SEQ.key);for(let i=0;i<26*27;i++){const l=i<26?String.fromCharCode(65+i):String.fromCharCode(64+Math.floor(i/26))+String.fromCharCode(65+i%26);if(!used.includes(l))return l}return 'Z'+Date.now()}
  // watts are optional: what was typed, or the number in the name ("LED COB 600 W"); 0 = not known, and the Power panel says so
  const W=(n)=>+((lib().fix||{})[n])||+((String(n).match(/(\d[\d,.]*)\s*W\b/i)||[])[1]||'').replace(/,/g,'')||0;
  // a unit on the plan knows its own draw and its full name
  const fW=f=>f.w!=null?+f.w:W(f.n),fN=f=>f.nm||f.n;window.lpFixW=fW;window.lpFixN=fN;
  const fmtW=w=>w.toLocaleString('en-US')+' W';
  const lidTag=(L,sm)=>`<span class="lid${SEQ.key[L]&&SEQ.key[L].nat?' nat':''}${sm?' sm':''}">${esc(L)}</span>`;
  window.lidTag=lidTag;

  // ---- power: each Light ID is lit on its own, so % is per Light ID against 80% of the circuit
  function power(){const out=[];for(const id in SEQ.pwr||{}){const p=SEQ.pwr[id];const lim=(+p.a||0)*0.8*(+p.v||120);const lines=[];
      for(const L of order()){const k=SEQ.key[L];/* natural light can still have a bounce light or a practical plugged in (SP48) */const fx=[];let w=0;
        for(const r of k.rows||[])if(r.pwr===id)for(const f of r.fix||[]){if(f.bat)continue;const q=+f.q||1;w+=fW(f)*q;fx.push(`${fN(f)} ×${q}${fW(f)?'':' (no watts)'}`)}
        if(fx.length)lines.push({L,w,pct:lim?Math.round(w/lim*100):0,fx})}
      out.push({id,p,lim,lines})}return out}
  // rows still on a source, whatever their Light ID is (SP50)
  const srcUsed=id=>Object.values(SEQ.key).some(k=>(k.rows||[]).some(r=>r.pwr===id));
  const BAT='<svg class="lpbat" viewBox="0 0 20 10" width="18" height="9" role="img" aria-label="Battery-powered"><title>Battery-Powered</title><rect x=".75" y=".75" width="15.5" height="8.5" fill="none" stroke="#111" stroke-width="1.5"/><rect x="3" y="3" width="11" height="4" fill="#111"/><rect x="17" y="3" width="2.5" height="4" fill="#111"/></svg>';
  const onBat=()=>order().map(L=>({L,fx:(SEQ.key[L].rows||[]).flatMap(r=>(r.fix||[]).filter(f=>f.bat).map(f=>`${fN(f)} ×${+f.q||1}`))})).filter(x=>x.fx.length);
  const overCount=()=>power().reduce((a,s)=>a+s.lines.filter(l=>l.pct>100).length,0);
  window.lpPower=power;

  // Role, Fixture, Grip and Gels are typed into (grove-combo.js F.role, F.fix, F.grip, F.gel); a fixture's chip keeps its count, battery mark and edit
  const LBL={role:'Role',fix:'Fixture & Qty',grip:'Grip / Modifiers',gel:'Gels / Diffusion'};
  // a row that is on the plan shows the plan's values: they change in Shot Plot (Q7). Its power source is still picked here
  const onPlan=(L,r)=>!!(r&&r.rid&&window.GroveSPI&&GroveSPI.placed(L,r));const chips=A=>A.map(t=>`<span class="chip">${t}</span>`).join('');
  const still=(r,k)=>k==='fix'?chips((r.fix||[]).map(f=>`${f.bat?BAT:''}${esc(fN(f))} <i>×</i>${+f.q||1}`)):Array.isArray(r[k])?chips(r[k].map(esc)):esc(r[k]||'');
  const cell=(L,i,k,lb)=>{const r=SEQ.key[L].rows[i];return onPlan(L,r)?`<div class="lpst" data-f="${k}">${still(r,k)}</div>`:GroveCombo.html(`lp:${L}:${i}`,k,lb||LBL[k])};
  window.lpFixNewRow=(n,q)=>Object.assign(nf(n),{q});const fid=()=>'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  window.lpFixChips=(r,id)=>{const [,L,i]=id.split(':');return (r.fix||[]).map((f,j)=>`<span class="chip">${f.bat?BAT:''}<button type="button" class="lpfe" tabindex="-1" aria-label="Edit ${esc(f.n)}" onclick="lpFixEdit('${L}',${i},${j})">${esc(fN(f))}</button> <i>×</i><input class="lpq" type="number" min="1" tabindex="-1" value="${+f.q||1}" aria-label="Quantity" onchange="lpFixQ('${L}',${i},${j},this.value)"><button type="button" class="cx" tabindex="-1" aria-label="Remove ${esc(f.n)}" data-cbx="${j}">✕</button></span>`).join('')};
  // where a Light ID shoots: the locations and sets of its shots
  function lidPlace(L){const locs=new Set(),sets=new Set();for(const x of shotsOf(L)){const s=S[x.sc];if(!s)continue;if(s.loc)locs.add(s.loc);if(s.set)sets.add(s.set)}return {locs,sets}}
  const pwrFits=(p,pl)=>!p.loc||!pl.locs.size||(pl.locs.has(p.loc)&&(!p.set||!pl.sets.size||pl.sets.has(p.set)));
  const pwrLabel=p=>`${p.name}${p.kind==='ext'?' · external':''}${+p.a?` · ${p.a} A`:''}`;
  function pwrCell(L,i){const r=SEQ.key[L].rows[i];const P=SEQ.pwr||{};const pl=lidPlace(L);const ids=Object.keys(P).filter(id=>id===r.pwr||pwrFits(P[id],pl));
    return `<select class="lpsrc" aria-label="Power Source" onchange="lpPwr('${L}',${i},this.value)"><option value="">${(r.fix||[]).length&&r.fix.every(f=>f.bat)?'Battery':'—'}</option>${ids.map(id=>`<option value="${id}" ${r.pwr===id?'selected':''}>${esc(pwrLabel(P[id]))}</option>`).join('')}<option value="__new">New Power Source…</option></select>`}
  const used=k=>[...new Set(Object.values(SEQ.key).flatMap(x=>(x.rows||[]).map(r=>r[k]).filter(Boolean)))];

  function idBody(L){const k=SEQ.key[L];const rows=k.rows||[];const span=rows.length?rows.length+1:1;const mine=shotsOf(L);const by={};mine.forEach(x=>(by[x.sc]=by[x.sc]||[]).push(x));
    const scCell=Object.keys(by).sort(scCmp).map(sc=>`<div class="lpsc">Sc ${esc(sc)}</div>${by[sc].map(x=>`<span class="lpsh">${esc(x.sc)}${esc(x.sh)}</span>`).join('')}`).join('')+
      `<div style="margin-top:6px"><button type="button" class="add" onclick="lpPick('${L}')">+ Scenes or shots</button></div>`;
    const lidCell=`<div data-cm="light:${esc(L)}"><div class="lpidw"><button type="button" class="lid${k.nat?' nat':''}${lpSel===L?' sel':''}" title="Open Light ID ${esc(L)} · double-click for natural light" onclick="lpOpen('${L}')" ondblclick="lpNat('${L}')">${esc(L)}${k.img&&GroveImg.has(k.img)?'<i class="lidim" aria-hidden="true"></i>':''}</button>
      <div style="margin-top:6px"><button type="button" class="tn${k.turn?' on':''}" aria-pressed="${k.turn?'true':'false'}" aria-label="Turnaround" onclick="lpTurn('${L}')">${TURNSVG(26)}</button></div></div></div>`;
    const tr=(r,i)=>`<td>${cell(L,i,'role')}</td><td>${cell(L,i,'fix')}</td><td>${cell(L,i,'grip')}</td><td>${cell(L,i,'gel')}</td>
      <td>${cell(L,i,'dim','Dimmer / CCT')}</td><td>${cell(L,i,'mount','Mounting & Location')}</td>
      <td class="lpend">${pwrCell(L,i)}${onPlan(L,r)?'':`<b class="cx row" title="Remove row" onclick="lpRowDel('${L}',${i})">✕</b>`}</td>`;
    let h=`<tbody><tr><td class="lpg" rowspan="${span}">${lidCell}</td><td class="lpg" rowspan="${span}" style="width:140px;min-width:140px">${scCell}</td>`;
    if(rows.length)h+=tr(rows[0],0)+'</tr>'+rows.slice(1).map((r,i)=>`<tr>${tr(r,i+1)}</tr>`).join('')+`<tr><td colspan="7"><button type="button" class="add" onclick="lpRowAdd('${L}')">+ Row</button></td></tr>`;
    else h+=`<td colspan="7"><button type="button" class="add" onclick="lpRowAdd('${L}')">+ Row</button></td></tr>`;
    h+=`<tr class="foot"><td colspan="9"><div class="lpfoot"><b>Notes</b><input class="lpnote" aria-label="Notes for Light ID ${esc(L)}" value="${esc(k.note||'')}" onchange="SEQ.key['${L}'].note=this.value;render()">
      <button type="button" class="lpdup" onclick="lpDup('${L}')">Duplicate</button><button type="button" class="lpdel" onclick="if(this.dataset.ok){lpDel('${L}')}else{this.dataset.ok=1;this.textContent='Confirm: delete Light ID ${esc(L)}'}">Delete Light ID</button></div></td></tr></tbody>`;
    return h}
  // shots of a scene that has Light IDs but not on one yet; closing it (✕) lets those shots work the no-lighting way
  function waiting(){const out={};const byScene={};for(const x of seqShots())(byScene[x.sc]=byScene[x.sc]||[]).push(x);
    for(const sc in byScene){const L=byScene[sc],z=SEQ.noL&&SEQ.noL[sc];/* closed: shots added since then bring the row back */if(z&&!(Array.isArray(z)&&L.some(x=>(!x.light||!keyOK(x.light))&&!z.includes(x.id))))continue;if(!L.some(x=>x.light&&keyOK(x.light)))continue;const w=L.filter(x=>!x.light||!keyOK(x.light));if(w.length)out[sc]=w}return out}
  function waitBody(sc,list){return `<tbody><tr><td colspan="9" class="lpwait"><div><b>Sc ${esc(sc)} · No Light ID yet</b>${list.map(x=>`<span class="lpsh off">${esc(x.sc)}${esc(x.sh)}</span>`).join('')}
    <button type="button" aria-label="Close for Sc ${esc(sc)}" class="lpx" onclick="lpNoL('${esc(sc)}')">✕</button></div></td></tr></tbody>`}

  // scenes whose row was closed, still with shots on no Light ID: one press brings the row back (SP47)
  function shutHTML(){const L=Object.keys(SEQ.noL||{}).filter(sc=>S[sc]&&!waiting()[sc]&&seqShots().some(x=>String(x.sc)===sc&&(!x.light||!keyOK(x.light)))).sort(scCmp);return L.length?`<div class="lpshut"><b>No Light ID</b>${L.map(sc=>`<button type="button" class="btn sm" onclick="delete SEQ.noL['${esc(sc)}'];render()">Show Sc ${esc(sc)}</button>`).join('')}</div>`:''}
  function powerPanel(){const P=power();const locs=[...new Set(Object.keys(LOCS||{}).concat(P.map(s=>s.p.loc).filter(Boolean)))].sort();
    const setsAt=n=>[...new Set(Object.values(S).filter(s=>s.loc===n&&s.set).map(s=>s.set))].sort();
    // grouped by location, then set; sources with no location (usable everywhere) come first
    const ord=P.slice().sort((a,b)=>(a.p.loc||'').localeCompare(b.p.loc||'')||(a.p.set||'').localeCompare(b.p.set||''));let gl=null,gs=null;
    const head=s=>{let h='';const l=s.p.loc||'',st=s.p.set||'';if(l!==gl){gl=l;gs=null;h+=`<div class="lppwg">${esc(l||'Any Location')}</div>`}if(st!==gs){gs=st;if(st)h+=`<div class="lppwg s">${esc(st)}</div>`}return h};
    return `<aside class="lppw" aria-label="Power"><div class="lppwh"><div class="t">Power</div><label><input type="checkbox" ${SEQ.pwrPrint?'checked':''} onchange="SEQ.pwrPrint=this.checked;render()"> In print</label><button type="button" aria-label="Close power" onclick="lpPw(false)">×</button></div>
    ${ord.map(s=>`${head(s)}<div class="lppws${s.p.rm?' rm':''}"><div class="nm">${s.p.rm?`<b class="fx">${esc(s.p.name)}</b><b class="fx">${esc(s.p.a)} A</b></div>`:`<input value="${esc(s.p.name)}" aria-label="Power source name" onchange="SEQ.pwr['${s.id}'].name=this.value;render()">
      <select aria-label="Amps" onchange="SEQ.pwr['${s.id}'].a=+this.value;render()">${[15,20,30,60,100].concat([+s.p.a]).filter((v,i,a)=>a.indexOf(v)===i).sort((a,b)=>a-b).map(a=>`<option value="${a}" ${+s.p.a===a?'selected':''}>${a} A</option>`).join('')}</select></div>`}
      <div class="sub"><input class="v" type="number" min="1" value="${+s.p.v||120}" aria-label="Volts" onchange="SEQ.pwr['${s.id}'].v=+this.value||120;render()"> V · limit ${Math.round((+s.p.a||0)*0.8*10)/10} A (80%)${srcUsed(s.id)||s.p.rm?'':` · <button type="button" class="add" onclick="lpPwrDel('${s.id}')">Remove</button>`}</div>
      ${s.lines.map(l=>`<div class="lpln" title="${fmtW(l.w)} · ${(l.w/(+s.p.v||120)).toFixed(1)} A">${lidTag(l.L,1)}<span class="mt"><span style="width:${Math.min(100,l.pct)}%;background-size:${l.pct?Math.max(100,10000/Math.min(100,l.pct)):100}% 100%"></span></span><b class="pc${l.pct>100?' over':''}">${l.pct}%</b>
        <span></span><span class="fx">${esc(l.fx.join(', '))}${l.w?' · '+fmtW(l.w):''}</span></div>`).join('')||'<div class="sub">Nothing connected yet.</div>'}
      <div class="lppwp">${s.p.rm?`<b class="fx">House Circuit</b><b class="fx">${esc(s.p.loc)}</b>`:`<select aria-label="Kind" onchange="SEQ.pwr['${s.id}'].kind=this.value;render()"><option value="house" ${s.p.kind!=='ext'?'selected':''}>House circuit</option><option value="ext" ${s.p.kind==='ext'?'selected':''}>External</option></select>
        <select aria-label="Location" onchange="SEQ.pwr['${s.id}'].loc=this.value;SEQ.pwr['${s.id}'].set='';render()"><option value="">Any Location</option>${locs.map(n=>`<option value="${esc(n)}" ${s.p.loc===n?'selected':''}>${esc(n)}</option>`).join('')}</select>`}
        ${s.p.loc?`<select aria-label="Set" onchange="SEQ.pwr['${s.id}'].set=this.value;render()"><option value="">All Sets</option>${setsAt(s.p.loc).concat(s.p.set&&!setsAt(s.p.loc).includes(s.p.set)?[s.p.set]:[]).map(n=>`<option value="${esc(n)}" ${s.p.set===n?'selected':''}>${esc(n)}</option>`).join('')}</select>`:''}</div></div>`).join('')}
    ${onBat().length?`<div class="lppwg">Battery-Powered</div><div class="lppws">${onBat().map(x=>`<div class="lpln bat">${lidTag(x.L,1)}<span class="fx">${esc(x.fx.join(', '))}</span></div>`).join('')}</div>`:''}
    <div class="lppws"><button type="button" class="add" onclick="lpPwrNew()">+ Power source</button></div></aside>`}

  window.planHTML=function(){const ls=order();const W8=waiting();const placed=new Set();let body='';
    for(const L of ls){body+=idBody(L);const scs=[...new Set(shotsOf(L).map(x=>String(x.sc)))];
      for(const sc of scs){if(placed.has(sc)||!W8[sc])continue;const later=ls.slice(ls.indexOf(L)+1).some(M=>shotsOf(M).some(x=>String(x.sc)===sc));if(!later){body+=waitBody(sc,W8[sc]);placed.add(sc)}}}
    const over=overCount();
    return `<div class="ph1"><h1>Lighting Plan</h1><span class="hint">Story order · ${ls.length} Light ID${ls.length===1?'':'s'}</span></div>
    ${window.GroveScout&&GroveScout.pwrHTML?GroveScout.pwrHTML():''}
    <div class="sqbar"><button class="btn or" onclick="lpNew()">+ Light ID</button><button class="btn" onclick="lpSendEq()">Send Lighting Plan To Equipment</button><button class="btn${pwOpen?' on':''}" aria-pressed="${pwOpen}" onclick="lpPw(!${pwOpen})">Power${over?` <span class="lpover">${over} over</span>`:''}</button></div>
    <div class="lpwrap"><div class="lptab"><table class="lp"><thead><tr><th>ID#</th><th>Scene / Shot</th><th>Role(s)</th><th>Fixture &amp; Qty</th><th>Grip / Modifiers</th><th>Gels / Diffusion</th><th>Dimmer / CCT</th><th>Mounting &amp; Location</th><th>Power Source</th></tr></thead>
    ${body||'<tbody><tr><td colspan="9">No Light IDs yet.</td></tr></tbody>'}</table>${shutHTML()}</div>
    ${pwOpen?powerPanel():''}</div>`};

  // ---- the Light ID panel (click a letter): its image, natural light, turnaround, shots and notes
  function idPanel(L){const k=SEQ.key[L];if(!k)return '';const mine=shotsOf(L);const by={};mine.forEach(x=>(by[x.sc]=by[x.sc]||[]).push(x));
    const pw=power().flatMap(s=>s.lines.filter(l=>l.L===L).map(l=>({s,l})));
    return `<div class="lpp"><div class="phd"><h2>Light ID ${esc(L)}</h2><div>${mine.length} shot${mine.length===1?'':'s'}${k.nat?' · natural light':''}${k.turn?' · turnaround':''}</div></div>
    <div class="sec"><label class="lpsw"><input type="checkbox" ${k.nat?'checked':''} onchange="lpNat('${L}')"><span class="tg" aria-hidden="true"></span> Natural light</label>
      <label class="lpsw"><input type="checkbox" ${k.turn?'checked':''} onchange="lpTurn('${L}')"><span class="tg" aria-hidden="true"></span> Turnaround (180°)</label></div>
    <div class="sec"><h3>Image</h3>${upSlot('lid',L)}</div>
    <div class="sec"><h3>Scenes And Shots</h3>${Object.keys(by).sort(scCmp).map(sc=>`<div class="lpsc">Sc ${esc(sc)}</div>${by[sc].map(x=>`<span class="lpsh">${esc(x.sc)}${esc(x.sh)}</span>`).join('')}`).join('')||'<div class="why">No shots yet.</div>'}
      <div style="margin-top:8px"><button type="button" class="add" onclick="lpPick('${L}')">+ Scenes or shots</button></div></div>
    <div class="sec"><h3>Notes</h3><textarea rows="3" style="width:100%" aria-label="Notes for Light ID ${esc(L)}" onchange="SEQ.key['${L}'].note=this.value;render()">${esc(k.note||'')}</textarea></div>
    ${pw.length?`<div class="sec"><h3>Power</h3>${pw.map(({s,l})=>`<div class="lppnl"><b class="pc${l.pct>100?' over':''}">${l.pct}%</b> of ${esc(s.p.name)} · ${fmtW(l.w)}</div>`).join('')}</div>`:''}</div>`}
  const _rr=render;render=function(){_rr();if(typeof PROD==='undefined'||!PROD||page!=='Lighting Plan')return;
    if(lpSel&&!SEQ.key[lpSel])lpSel=null;const pp=document.getElementById('pp');
    if(lpSel){panel.classList.add('open');pp.innerHTML=`<div class="pclose" onclick="lpSel=null;render()">✕</div>`+idPanel(lpSel);if(window.GroveImg)GroveImg.fill(pp)}};
  // a Light ID brought onto the screen, the cursor in its first field
  function show(L){const c=document.querySelector(`table.lp [data-cm="light:${CSS.escape(String(L))}"]`),tb=c&&c.closest('tbody');if(!tb)return;tb.scrollIntoView({block:'nearest'});const f=tb.querySelector('.gcbi');if(f&&!matchMedia('(pointer:coarse)').matches)f.focus({preventScroll:true})}
  // ---- G&E that becomes the Light ID's. A Light ID with no gear yet is filled from what all its shots share: each light on its own
  // row, with the grip and gels written after it. Then whatever the Light ID holds comes off those shots, so nothing is entered
  // or counted twice; what is left on a shot is its variation.
  const ng=t=>String(t??'').trim().toLowerCase().replace(/×/g,'x').replace(/[″”“]/g,'"');
  const GRIP=/\b(frame|cloth|box|softbox|flag|floppy|net|silk|bounce|ultrabounce|bead ?board|flexfill|muslin|solid|cutter|stands?|clamp|sandbag|reflector|foam ?core|duvetyne?|card|dimmer|hazer)\b/i;
  const GEL=/\b(ct[obs]|nd|diffusion|opal|gel|hampshire|(plus|minus) ?green|21[67]|25[01])\b/i;
  const LAMP=/\b(aputure|amaran|astera|titan|nova|arri|skypanel|kino|litemat|quasar|nanlite|nanlux|godox|dedo|joker|leko|source ?four|fresnel|par|hmi|leds?|tungsten|lamps?|bulbs?|practicals?|lights?|tubes?|china ball|candles?|rosco dash|dash ?light|panel)\b|\b\d+\s?w\b/i;
  const inL=(L,t)=>(L||[]).find(x=>ng(x)===ng(t));
  function kindGE(t){if(inL(Object.keys(lib().fix||{}),t))return 'fix';if(GRIP.test(t))return 'grip';if(inL(lib().gel,t)||GEL.test(t))return 'gel';return LAMP.test(t)?'fix':'grip'}
  window.lpKindGE=kindGE;
  const gearOf=k=>(k.rows||[]).flatMap(r=>(r.fix||[]).map(f=>f.n).concat(r.grip||[],r.gel||[]));
  function takeGE(L,ids){const k=SEQ.key[L];if(!k)return;const on=ids.map(id=>SEQ.shots[id]).filter(x=>x&&x.light===L);
    if(!gearOf(k).length){const X=Object.values(SEQ.shots).filter(x=>x.light===L),a=on[0]||X[0];const sh=a?(a.gne||[]).filter(g=>X.every(x=>inL(x.gne,g))):[];
      if(sh.length){const F=GroveCombo.F,B=[];let pre=[];const name=(kd,t)=>inL(F[kd].list(),t)||(F[kd].add(t),t);
        for(const t of sh){const kd=kindGE(t);if(kd==='fix'){B.push({fix:name('fix',t),o:pre});pre=[]}else(B.length?B[B.length-1].o:pre).push([kd,name(kd,t)])}if(!B.length)B.push({o:pre});
        k.rows=k.rows||[];B.forEach((b,i)=>{const r=k.rows[i]=Object.assign(row0(),k.rows[i]);if(b.fix)F.fix.push(r,b.fix,1);for(const [kd,t] of b.o)(r[kd]=r[kd]||[]).push(t)})}}
    // gx = what came off this shot, so it can go back when the shot leaves its Light ID
    const have=gearOf(k);for(const x of on){const off=(x.gne||[]).filter(g=>inL(have,g));x.gx=[...(x.gx||[]),...off.filter(g=>!inL(x.gx,g))];if(off.length)x.gne=x.gne.filter(g=>!inL(have,g))}}
  // what a shot's Light ID uses, and what the shot uses altogether. The Shot List and the shooting order show all of it, read from
  // the Light ID, so the gear still has one home
  const uniq=L=>L.reduce((o,g)=>inL(o,g)?o:(o.push(g),o),[]);
  const idGear=x=>x&&x.light&&keyOK(x.light)?uniq(gearOf(SEQ.key[x.light]).filter(Boolean)):[];
  window.lpIdGear=idGear;window.lpSameGE=(a,b)=>ng(a)===ng(b);
  window.lpShown=x=>uniq([...idGear(x),...((x&&x.gne)||[])]);
  window.lpAllGear=()=>uniq(Object.values(SEQ.key).flatMap(gearOf).filter(Boolean));
  // a shot that leaves its Light ID gets back what it gave (one put on before that was kept gets the Light ID's gear)
  function giveBack(x){if(!x||!x.light)return;const L=x.gx||idGear(x);x.gne=uniq([...L,...(x.gne||[])]);delete x.gx}
  window.lpTakeGE=takeGE;window.lpGiveBack=giveBack;
  // shots put on a Light ID ('' = none, '__new' = the next letter); used by the Shot List's bar
  window.lpAssign=(ids,L)=>{ids=ids.filter(id=>SEQ.shots[id]);if(!ids.length)return null;const nw=L==='__new';GroveShots.saved(()=>{if(nw){L=nextLetter();SEQ.key[L]={nat:false,turn:false,note:'',rows:[row0()]}}for(const id of ids){const x=SEQ.shots[id];if(!L||nw)giveBack(x);x.light=L;if(L&&SEQ.noL)delete SEQ.noL[x.sc]}if(L)takeGE(L,ids);render()});return L};
  // ---- New Light ID For Each Setup: picked shots sorted by what they need. The same G&E (in any order) on the same set, I/E and time
  // of day is one setup, whichever scene it's in; CONTINUOUS, LATER and the like take the time of day of the scene before.
  // Shots with no G&E, and shots already on a Light ID, are left as they are. All of it is one Undo step.
  function todOfSc(sc){const ks=Object.keys(S).sort(scCmp);for(let i=ks.indexOf(String(sc));i>=0;i--){const d=String(S[ks[i]].dn||'').trim().toUpperCase();if(d&&!CONT.includes(d))return d}return ''}
  function setupOf(x){const sc=S[x.sc]?String(x.sc):scBase(x.sc),s=S[sc]||{};const set=ng(s.set).replace(/[\s.,–—-]+/g,' ').trim();
    return JSON.stringify([[...new Set((x.gne||[]).map(ng).filter(Boolean))].sort(),set||['Sc '+sc],ng(s.ie).replace(/[\s.]/g,''),todOfSc(sc)])}
  window.lpEachSetup=ids=>{const G=new Map();let none=0,had=0;for(const x of ids.map(id=>SEQ.shots[id]).filter(Boolean)){if(x.light&&keyOK(x.light)){had++;continue}if(!(x.gne||[]).some(g=>ng(g))){none++;continue}const k=setupOf(x);G.has(k)?G.get(k).push(x.id):G.set(k,[x.id])}
    const made=[];if(G.size)GroveShots.saved(()=>{for(const g of G.values()){const L=nextLetter();SEQ.key[L]={nat:false,turn:false,note:'',rows:[row0()]};for(const id of g){const x=SEQ.shots[id];x.light=L;if(SEQ.noL)delete SEQ.noL[x.sc]}takeGE(L,g);made.push(L)}render()});
    return {made,none,had}};
  const row0=()=>({role:[],fix:[],grip:[],gel:[],dim:'',mount:'',pwr:''});
  window.lpChoices=()=>order().map(L=>{const k=SEQ.key[L];const t=k.note||[...new Set((k.rows||[]).flatMap(r=>(r.fix||[]).map(fN).concat(r.grip||[])))].join(', ')||(k.nat?'Natural Light':'');return {L,t:t.length>44?t.slice(0,43)+'…':t}});

  // ---- Light IDs pasted from a spreadsheet: one row per light. A blank Light ID goes with the row above. One that is already here
  // has its lights replaced (a column that wasn't pasted keeps what it had); Shots says which shots are on it. One Undo step.
  const HEAD={id:'lightid id light lightids lightingid',shots:'shots shot sceneshot sceneshots scenesshots scenesandshots',role:'role roles',fix:'fixture fixtures fixtureqty fixturesqty fixtureandqty fixturesandqty',qty:'qty quantity count',grip:'grip gripmodifiers grips modifiers gripandmodifiers',gel:'gel gels gelsdiffusion diffusion gelsanddiffusion',
    dim:'dimmer cct dimmercct dimmerandcct colortemperature',mount:'mounting mountinglocation mountingandlocation mount placement',pwr:'power powersource',note:'note notes',nat:'natural naturallight',turn:'turnaround'};
  const headOf=v=>{const q=v.toLowerCase().replace(/[^a-z]/g,'');return q&&Object.keys(HEAD).find(c=>HEAD[c].split(' ').includes(q))};
  const low=t=>String(t??'').trim().toLowerCase().replace(/×/g,'x').replace(/[″”“]/g,'"');
  const yes=v=>/^(y|yes|x|✓|true|1)$/i.test(v);const some=v=>v.split(/[,;\n]/).map(t=>t.trim().replace(/\.$/,'')).filter(Boolean);
  // "2A, 2D, 2G-2I, Sc 4" → shot ids; miss = what isn't here
  function shotsIn(v,miss){const A=seqShots(),nm=x=>low(String(x.sc)+(x.sh??'')).replace(/\s/g,''),out=[];const at=t=>A.find(x=>nm(x)===low(t).replace(/\s/g,''));
    for(const t of v.split(/[,;\n&]|\band\b/i).map(t=>t.trim()).filter(Boolean)){const one=at(t.replace(/^shots?\s+/i,''));if(one){out.push(one.id);continue}
      const sc=t.replace(/^(all\s+(of\s+)?)?(scenes?|sc)\.?\s*/i,''),W=A.filter(x=>low(x.sc)===low(sc));if(W.length){out.push(...W.map(x=>x.id));continue}
      const m=/^(.+?)\s*(?:-|–|—|to)\s*(.+)$/i.exec(t.replace(/^shots?\s+/i,''));if(m){const a=at(m[1]),b=a&&(at(m[2])||at(String(a.sc)+m[2]));if(a&&b&&String(a.sc)===String(b.sc)){const L=A.filter(x=>String(x.sc)===String(a.sc)),i=L.indexOf(a),j=L.indexOf(b);out.push(...L.slice(Math.min(i,j),Math.max(i,j)+1).map(x=>x.id));continue}}
      miss.push(t)}return [...new Set(out)]}
  function pasteIDs(G){let C=G[0].map(headOf);const cut=[];if(C.filter(Boolean).length>=2&&C.includes('id')){G[0].forEach((v,n)=>{if(v&&(!C[n]||C.indexOf(C[n])!==n))cut.push(v)});C=C.map((c,n)=>c&&C.indexOf(c)===n?c:null);G=G.slice(1)}
    else if(/^[A-Z]{1,2}$/.test(G[0][0])&&G[0].length>2)C=['id','shots','role','fix','grip','gel','dim','mount','pwr','note'];else{toast('Copy the row of column names too, with a Light ID column');return}
    const has=c=>C.includes(c),miss=[],pw=[],J=[],names={},taken=new Set(Object.keys(SEQ.key));let g=null;
    const letter=v=>{const q=v.replace(/^(light|lighting)?\s*(id|setup|build)?\s*#?\s*(?=[A-Z]{1,2}\d{0,2}(\s|[-–—:·]|$))/i,''),m=/^([A-Z]{1,2}\d{0,2})(?:\s*[-–—:·]\s*(.+))?$/.exec(q)||/^([a-z]\d{0,2})$/.exec(q);if(m)return [m[1].toUpperCase(),m[2]||''];if(names[low(v)])return [names[low(v)],v];let L='';for(let i=0;i<702;i++){L=(i<26?'':String.fromCharCode(64+Math.floor(i/26)))+String.fromCharCode(65+i%26);if(!taken.has(L))break}names[low(v)]=L;return [L,v]};
    for(const r of G){if(!r.some(Boolean))continue;const V={};C.forEach((c,n)=>{if(c)V[c]=r[n]||''});if(V.id){const [L,nm]=letter(V.id);taken.add(L);g=J.find(x=>x.L===L);if(!g)J.push(g={L,nm,rows:[],shots:'',note:'',nat:'',turn:''})}if(!g)continue;
      if(V.shots)g.shots+=(g.shots?', ':'')+V.shots;if(V.note)g.note+=(g.note?' ':'')+V.note;if(V.nat)g.nat=V.nat;if(V.turn)g.turn=V.turn;if(['role','fix','grip','gel','dim','mount','pwr'].some(c=>V[c]))g.rows.push(V)}
    if(!J.length)return;const F=GroveCombo.F;
    const put=(k,v,f)=>some(v).map(t=>{const L=F[k].list();const o=L.find(x=>low(x)===low(t));if(o)return o;F[k].add(t);return t}).filter((x,i,a)=>a.indexOf(x)===i);
    GroveShots.saved(()=>{for(const g of J){const was=SEQ.key[g.L],k=was||(SEQ.key[g.L]={nat:false,turn:false,note:'',rows:[]}),put1=(k.rows||[]).filter(r=>onPlan(g.L,r)),old=(k.rows||[]).filter(r=>!put1.includes(r));
        // what is on the plan already stays: a pasted line for that same light is it, not another one
        const pl=new Set(put1.flatMap(r=>r.fix.map(f=>low(f.n)).concat(r.fix.map(f=>low(fN(f))))));if(pl.size)g.rows=g.rows.filter(V=>!V.fix||!some(V.fix).every(t=>pl.has(low(F.fix.qty(t).n))));
        if(g.rows.length||!was)k.rows=(g.rows.length?g.rows:[{}]).map((V,i)=>{const o=old[i]||row0(),r=Object.assign(row0(),{role:o.role||[],fix:o.fix||[],grip:o.grip||[],gel:o.gel||[],dim:o.dim||'',mount:o.mount||'',pwr:o.pwr||''});
          for(const c of ['role','grip','gel'])if(has(c))r[c]=put(c,V[c]||'');
          if(has('fix')){r.fix=[];for(const t of some(V.fix||'')){const Q=F.fix.qty(t),n=F.fix.list().find(x=>low(x)===low(Q.n))||(F.fix.add(Q.n),Q.n);F.fix.push(r,n,Q.q||1)}const q=Math.round(+V.qty||0);if(q>0&&r.fix.length===1)r.fix[0].q=q;for(const f of r.fix){const w=(o.fix||[]).find(x=>x.n===f.n&&x.id);if(w)f.id=w.id}}
          if(has('dim'))r.dim=V.dim?F.dim.norm(V.dim):'';if(has('mount'))r.mount=V.mount||'';
          if(has('pwr')){const t=low(V.pwr);r.pwr='';if(/^batter(y|ies)$/.test(t))r.fix.forEach(f=>{f.bat=1});else if(t){const id=Object.keys(SEQ.pwr||{}).find(p=>low(SEQ.pwr[p].name)===t||low(pwrLabel(SEQ.pwr[p]))===t);if(id)r.pwr=id;else pw.push(V.pwr)}}
          return r}).concat(put1);
        const nt=[g.nm,g.note].filter(Boolean).join('. ');if(nt&&(has('note')&&g.note||!k.note))k.note=nt;if(has('nat'))k.nat=yes(g.nat);if(has('turn'))k.turn=yes(g.turn);
        if(g.shots){const ids=shotsIn(g.shots,miss);if(ids.length){for(const x of Object.values(SEQ.shots))if(x.light===g.L&&!ids.includes(x.id)){if(x.gx)giveBack(x);x.light=''}for(const id of ids){SEQ.shots[id].light=g.L;if(SEQ.noL)delete SEQ.noL[SEQ.shots[id].sc]}takeGE(g.L,ids)}}}
      render()});
    const un=a=>[...new Set(a)].join(', '),T=[];if(miss.length)T.push(`Shots not here: ${un(miss)}`);if(pw.length)T.push(`No power source named ${un(pw)}`);if(cut.length)T.push(`Columns not used: ${un(cut)}`);if(T.length)toast(T.join(' · '));
    const c=document.querySelector(`table.lp [data-cm="light:${J[0].L}"]`);if(c)c.closest('tbody').scrollIntoView({block:'nearest'})}
  window.addEventListener('paste',ev=>{if(typeof PROD==='undefined'||!PROD||!document.querySelector('#main .lptab')||document.querySelector('#mdl,.modal'))return;const t=ev.target,f=t&&t.closest&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);if(f&&!t.closest('table.lp'))return;if(t&&t.isContentEditable)return;
    const s=(ev.clipboardData&&ev.clipboardData.getData('text/plain'))||'';if(!/\t/.test(s))return;const h=window.GroveBoard&&GroveBoard.handle();if(!h||!h.canEdit(['seq']))return;ev.preventDefault();ev.stopImmediatePropagation();GroveCombo.close();pasteIDs(GroveShots.grid(s))},true);
  const nf=n=>Object.assign({id:fid(),n,q:1},(lib().bat||{})[n]?{bat:1}:{});
  function fixForm(t,ok,go,n,w,bat){const g=go.replace(/"/g,'&quot;');modal(`<h2>${t}</h2><form onsubmit="event.preventDefault();${g}"><div class="f"><label>Name</label><input id="lfN" value="${esc(n)}" autocomplete="off"></div><div class="f"><label>Watts (optional)</label><input id="lfW" type="number" min="0" step="any" value="${esc(w)}"></div>
      <label class="chk" style="margin-top:10px"><input type="checkbox" id="lfB" ${bat?'checked':''}> Battery-Powered</label>
      <div style="display:flex;gap:8px;margin-top:12px"><button type="submit" class="btn or">${ok}</button><button type="button" class="btn" onclick="closeModal();render()">Cancel</button></div></form>`);setTimeout(()=>{const e=document.getElementById('lfN');if(e){e.focus();e.select()}},0)}
  // renamed on every Light ID, in the list, and on the Equipment line that came from it (a line renamed by hand there keeps its name)
  function fixRename(a,b){if(a===b)return;for(const k of Object.values(SEQ.key))for(const r of k.rows||[]){const o=(r.fix||[]).find(x=>x.n===a);if(!o)continue;const t=r.fix.find(x=>x.n===b);if(t){t.q=(+t.q||1)+(+o.q||1);r.fix.splice(r.fix.indexOf(o),1)}else{o.n=b;delete o.nm}}
    for(const k of Object.values(SEQ.key))for(const h of Object.values(k.hold||{}))if(h.r.f.n===a)h.r.f.n=b;
    delete lib().fix[a];if(lib().bat&&lib().bat[a]){lib().bat[b]=1;delete lib().bat[a]}const G=SEQ.gear||{},ka='fix:'+a,kb='fix:'+b;eqFixRename(a,b);
    if(G.rej&&G.rej[ka]){G.rej[kb]=G.rej[ka];delete G.rej[ka]}}
  // a copied row is a row of its own: not on the plan, with new ids
  const copyRows=R=>JSON.parse(JSON.stringify(R||[])).map(r=>{for(const f of ['rid','ids','un','fsp'])delete r[f];for(const f of r.fix||[]){f.id=fid();delete f.un}return r});
  // ---- actions
  Object.assign(window,{
    lpOpen(L){lpSel=L;render()},
    lpPw(v){pwOpen=!!v;render()},
    lpNew(){const L=nextLetter();SEQ.key[L]={nat:false,turn:false,note:'',rows:[{role:[],fix:[],grip:[],gel:[],dim:'',mount:'',pwr:''}]};render();lpPick(L)},
    // a separate copy with the same lights, notes and natural light; its shots, image and Shot Plot link stay with the first one
    lpDup(L){const k=SEQ.key[L];if(!k)return;const N=nextLetter();GroveShots.saved(()=>{SEQ.key[N]={nat:!!k.nat,turn:false,note:k.note||'',rows:copyRows(k.rows)};render()});lpPick(N)},
    lpDel(L){if(lpSel===L)lpSel=null;for(const x of Object.values(SEQ.shots))if(x.light===L){giveBack(x);x.light=''}delete SEQ.key[L];render()},
    lpNat(L){const k=SEQ.key[L];k.nat=!k.nat;render()},
    lpTurn(L){const k=SEQ.key[L];k.turn=!k.turn;render()},
    lpRowAdd(L){SEQ.key[L].rows.push({role:[],fix:[],grip:[],gel:[],dim:'',mount:'',pwr:''});render()},
    lpRowDel(L,i){SEQ.key[L].rows.splice(i,1);render()},
    lpSet(L,i,k,v){SEQ.key[L].rows[i][k]=v;render()},
    lpFixAdd(L,i,v){if(!v)return;if(v==='__new'){lpFixNew(L,i);return}const r=SEQ.key[L].rows[i];r.fix=r.fix||[];const f=r.fix.find(x=>x.n===v);if(f)f.q=(+f.q||1)+1;else r.fix.push(nf(v));render()},
    lpFixQ(L,i,j,v){const n=Math.max(1,Math.round(+v||1));SEQ.key[L].rows[i].fix[j].q=n;render()},
    lpFixDel(L,i,j){SEQ.key[L].rows[i].fix.splice(j,1);render()},
    lpFixNew(L,i){fixForm('New Fixture','Add',`lpFixSave('${L}',${i})`,'','',false)},
    // a fixture already on the plan: its name and watts, changed everywhere it's used
    lpFixEdit(L,i,j){const f=((SEQ.key[L].rows[i]||{}).fix||[])[j];if(!f)return;fixForm('Edit Fixture','Save',`lpFixSave('${L}',${i},${j})`,fN(f),(lib().fix||{})[f.n]||fW(f)||'',!!f.bat)},
    lpFixSave(L,i,j){const n=(document.getElementById('lfN').value||'').trim(),w=Math.max(0,+document.getElementById('lfW').value||0);if(!n){toast('Name the fixture');return}
      const bat=document.getElementById('lfB').checked;const r=SEQ.key[L].rows[i];r.fix=r.fix||[];closeModal();const f0=j!=null?r.fix[j]:null,nn=f0&&n===fN(f0)?f0.n:n;if(f0&&nn!==f0.n)fixRename(f0.n,nn);const F=lib().fix;if(j!=null||w||F[nn]==null)F[nn]=w;if(f0)for(const k of Object.values(SEQ.key))for(const r of k.rows||[])for(const x of r.fix||[])if(x.n===nn&&x.w!=null&&!r.rid)x.w=w;if(j==null&&!r.fix.some(x=>x.n===nn))r.fix.push({id:fid(),n:nn,q:1});const f=r.fix.find(x=>x.n===nn);if(bat)f.bat=1;else delete f.bat;lib().bat=lib().bat||{};if(bat)lib().bat[nn]=1;else delete lib().bat[nn];render()},
    lpPwr(L,i,v){if(v==='__new'){lpPwrNew(L,i);return}SEQ.key[L].rows[i].pwr=v;render()},
    lpPwrNew(L,i){modal(`<h2>New Power Source</h2><div class="f"><label>Name</label><input id="lpN" placeholder="e.g. Kitchen circuit 1"></div>
      <div class="g2"><div class="f"><label>Rating</label><select id="lpA"><option value="15">15 A</option><option value="20" selected>20 A</option><option value="30">30 A</option><option value="60">60 A</option><option value="100">100 A</option></select></div><div class="f"><label>Volts</label><input id="lpV" type="number" value="120"></div>
        <div class="f"><label>Kind</label><select id="lpK"><option value="house">House circuit</option><option value="ext">External (generator, battery station, tie-in)</option></select></div>
        <div class="f"><label>Location</label><select id="lpL"><option value="">Any Location</option>${(()=>{const pl=L?lidPlace(L):{locs:new Set()};const one=pl.locs.size===1?[...pl.locs][0]:'';return Object.keys(LOCS||{}).sort().map(n=>`<option value="${esc(n)}" ${n===one?'selected':''}>${esc(n)}</option>`).join('')})()}</select></div></div>
      <div style="display:flex;gap:8px;margin-top:12px"><button class="btn or" onclick="lpPwrSave(${L?`'${L}'`:'null'},${i!=null?i:'null'})">Add</button><button class="btn" onclick="closeModal();render()">Cancel</button></div>`);setTimeout(()=>{const e=document.getElementById('lpN');if(e)e.focus()},0)},
    lpPwrSave(L,i){const n=(document.getElementById('lpN').value||'').trim();if(!n){toast('Name the power source');return}const id='p'+Date.now().toString(36);
      SEQ.pwr=SEQ.pwr||{};SEQ.pwr[id]={name:n,a:+document.getElementById('lpA').value,v:+document.getElementById('lpV').value||120,kind:document.getElementById('lpK').value,loc:document.getElementById('lpL').value,set:''};closeModal();if(L&&i!=null)SEQ.key[L].rows[i].pwr=id;render()},
    lpPwrDel(id){if((SEQ.pwr[id]||{}).rm||srcUsed(id))return;delete SEQ.pwr[id];render()},
    // ---- scenes / shots picker: the shot list in story order; a shot sits on one Light ID at a time
    lpPick(L){pick=L;pickQ='';pickWas=new Set(shotsOf(L).map(x=>x.id));drawPick()},
    lpPickQ(v){pickQ=v;drawPick(true)},
    lpNoL(sc){(SEQ.noL=SEQ.noL||{})[sc]=seqShots().filter(x=>String(x.sc)===String(sc)).map(x=>x.id);render()},
    lpPickShot(id,on){const x=SEQ.shots[id];if(!x)return;if(on){if(x.light&&x.light!==pick&&keyOK(x.light))toast(`${shotNm(x)} moved from Light ID ${x.light}`);x.light=pick}else if(x.light===pick)x.light='';drawPick(true);render()},
    lpPickScene(sc,on){for(const x of Object.values(SEQ.shots))if(String(x.sc)===String(sc)){/* a whole scene takes the shots with no Light ID; one already on another is moved only by its own box (SP45) */if(on){if(!x.light||!keyOK(x.light))x.light=pick}else if(x.light===pick)x.light=''}drawPick(true);render()},
    lpPickDone(){const L=pick;pick=null;closeModal();const nw=L?shotsOf(L).map(x=>x.id).filter(id=>!pickWas.has(id)):[],out=L?[...pickWas].map(id=>SEQ.shots[id]).filter(x=>x&&!x.light):[];if(nw.length||out.length)GroveShots.saved(()=>{for(const x of out){x.light=L;giveBack(x);x.light=''}takeGE(L,nw);render()});else render();show(L)}});
  function drawPick(keep){if(!pick||!SEQ.key[pick])return;const q=pickQ.trim().toLowerCase();const by={};
    for(const x of seqShots()){const s=S[x.sc]||{};const slug=`${s.ie?s.ie+' ':''}${s.set||''}${s.dn?' – '+s.dn:''}`;
      if(q&&!(`${shotNm(x)} ${(x.type||[]).join(' ')} ${x.act||''} sc ${x.sc} ${slug}`.toLowerCase().includes(q)))continue;(by[x.sc]=by[x.sc]||[]).push(x)}
    let h='';for(const sc of Object.keys(by).sort(scCmp)){const L=by[sc],s=S[sc]||{};const all=Object.values(SEQ.shots).filter(x=>String(x.sc)===String(sc));
      const one=all.length&&all.every(x=>x.light&&x.light===all[0].light&&keyOK(x.light))?all[0].light:'';const allMine=all.length&&all.every(x=>x.light===pick);
      h+=`<label class="lpph"><input type="checkbox" ${allMine?'checked':''} onchange="lpPickScene('${esc(sc)}',this.checked)"> Sc ${esc(sc)} · ${esc((s.ie?s.ie+' ':'')+(s.set||''))}${s.dn?' – '+esc(s.dn):''}${one?lidTag(one,1):''}</label>`;
      h+=L.map(x=>`<label class="lppr${x.light===pick?' me':''}"><input type="checkbox" ${x.light===pick?'checked':''} onchange="lpPickShot('${x.id}',this.checked)"><b>${esc(x.sc)}${esc(x.sh)}</b><span>${esc((x.type||[]).join(', '))}</span><span>${esc(x.act||'')}</span><span>${x.light&&keyOK(x.light)?lidTag(x.light,1):''}</span></label>`).join('')}
    const inner=`<div class="lppk"><div class="hd"><b>Add to</b>${lidTag(pick,1)}<input id="lpQ" aria-label="Search shots" placeholder="Search" value="${esc(pickQ)}" oninput="lpPickQ(this.value)"></div>
      <div class="ls">${h||'<div style="padding:10px 12px">No shots yet. Add shots on the Shot List first.</div>'}</div>
      <div class="ft"><button type="button" class="btn or" onclick="lpPickDone()">Done</button></div></div>`;
    const m=document.getElementById('mdl');
    if(keep&&m&&m.querySelector('.lppk')){const ls=m.querySelector('.ls'),top=ls.scrollTop;m.querySelector('.mbox').innerHTML=inner;const nl=m.querySelector('.ls');nl.scrollTop=top;const qi=m.querySelector('#lpQ');if(document.activeElement&&document.activeElement.id!=='lpQ'){}else{qi.focus();qi.setSelectionRange(qi.value.length,qi.value.length)}}
    else{const b=modal(inner);b.classList.add('lpbox');const m2=document.getElementById('mdl');if(m2)m2.onclick=e=>{if(e.target===m2)lpPickDone()}}}

  // ---- G&E chips per shot (same chip library as the plan's grip / modifiers); shown or hidden from the Columns menu
  window.gneCell=(x,big)=>{const have=x.gne||[],on=lpIdGear(x);const opts=(lib().grip||[]).filter(g=>!have.includes(g));
    return `<span class="gne" onclick="event.stopPropagation()">${on.map(g=>`<span class="chip">${esc(g)}</span>`).join('')}${have.map((g,j)=>on.some(o=>lpSameGE(o,g))?'':`<span class="chip">${esc(g)}<b class="cx" onclick="gneDel('${x.id}',${j})">✕</b></span>`).join('')}<select class="lpadd" aria-label="Add G&E" onchange="gneAdd('${x.id}',this.value)"><option value="">+</option>${opts.map(o=>`<option>${esc(o)}</option>`).join('')}<option value="__new">New…</option></select></span>`};
  window.gneAdd=async(id,v)=>{if(!v)return;if(v==='__new'){const n=await GroveAsk.text('New G&E');if(!n||!n.trim())return render();v=n.trim();if(!lib().grip.includes(v))lib().grip.push(v)}const x=SEQ.shots[id];x.gne=x.gne||[];if(!x.gne.includes(v))x.gne.push(v);render()};
  window.gneDel=(id,j)=>{SEQ.shots[id].gne.splice(j,1);render()};
  // ---- Columns menu on the Shot List (sl) and Day Shooting Order (so); hidden columns kept in SEQ.lay[t]
  const COLS={sl:[['bd','Boards'],['type','Type'],['lens','Lens'],['rig','Rig'],['mv','Movement'],['gne','G&amp;E'],['cast','Cast'],['dp','Featured Extras &amp; BG'],['sched','Day'],['blk','Blocking'],['reh','Rehearsal'],['tk','Takes'],['reset','Reset'],['pk','Pickup-Safe']],
    so:[['sc','Sc.'],['slug','Slugline'],['dn','D/N'],['type','Type'],['lens','Lens'],['rig','Rig'],['mv','Movement'],['light','Light'],['gne','G&amp;E'],['act','Action On Screen'],['cast','Cast'],['dp','Featured Extras &amp; BG'],['start','Est. Start'],['tb','Blocking'],['tl','Lighting'],['tr','Rig Change'],['th','Rehearsal'],['tk','Take Time']]};
  const lay=()=>{let L=SEQ.lay;if(!L||Array.isArray(L)||typeof L!=='object')L={};if(L.gne===false){L={sl:['gne'],so:['gne']}}if(!Array.isArray(L.sl))L.sl=[];if(!Array.isArray(L.so))L.so=[];delete L.gne;SEQ.lay=L;return L};
  let colOpen=null;
  window.colOn=(t,k)=>!lay()[t].includes(k);
  window.colTog=(t,k,on)=>{const L=lay();L[t]=L[t].filter(x=>x!==k);if(!on)L[t].push(k);render()};
  window.colBtn=t=>{const L=lay(),n=L[t].length;return `<span class="colw" onclick="event.stopPropagation()"><button class="btn" aria-expanded="${colOpen===t}" onclick="colMenu('${t}')">Columns${n?` · ${n} hidden`:''}</button>${colOpen===t?`<div class="colm">${COLS[t].map(([k,l])=>`<label><input type="checkbox" ${colOn(t,k)?'checked':''} onchange="colTog('${t}','${k}',this.checked)"> ${l}</label>`).join('')}${n?`<button class="colall" onclick="SEQ.lay.${t}=[];render()">Show all</button>`:''}</div>`:''}</span>`};
  window.colMenu=t=>{colOpen=colOpen===t?null:t;render()};
  document.addEventListener('click',()=>{if(colOpen){colOpen=null;render()}});
  // ---- styles
  const st=document.createElement('style');st.textContent=`
  .colw{position:relative;display:inline-block}.colm{position:absolute;top:calc(100% + 4px);left:0;z-index:40;background:#fff;border:1.5px solid #111;box-shadow:0 6px 18px rgba(0,0,0,.14);padding:6px 0;min-width:190px}
  .colm label{display:flex;align-items:center;gap:8px;padding:5px 12px;font-size:12.5px;color:#111;cursor:pointer;white-space:nowrap}.colm label:hover{background:#f6f1e8}.colm input{accent-color:#bd5103;margin:0}
  .colall{display:block;width:calc(100% - 24px);margin:6px 12px 2px;border:1.5px solid #111;background:#fff;font-weight:700;font-size:11.5px;padding:3px 0;cursor:pointer}
  .lpidw{position:relative}.lid{position:relative}.lid.sel{outline:2.5px solid #bd5103;outline-offset:2px}.lid .lidim{position:absolute;right:-5px;top:-5px;width:8px;height:8px;border-radius:50%;background:#bd5103;border:1.5px solid #fff}
  .lpsw{display:flex;align-items:center;gap:10px;font-weight:700;font-size:13px;margin:4px 0 8px;cursor:pointer}.lpsw input{position:absolute;opacity:0;width:1px;height:1px}
  .lpsw .tg{width:34px;height:19px;border:1.5px solid #111;border-radius:12px;position:relative;background:#fff;flex:none}.lpsw .tg::after{content:"";position:absolute;left:2px;top:2px;width:12px;height:12px;border-radius:50%;background:#111;transition:left .12s}
  .lpsw input:checked+.tg{background:#bd5103;border-color:#bd5103}.lpsw input:checked+.tg::after{left:17px;background:#fff}.lpsw input:focus-visible+.tg{outline:2px solid #111;outline-offset:2px}
  .lpp .lpsc{font:900 12px Lato,sans-serif;margin:6px 0 4px}.lpp .lpsh{display:inline-block;background:#111;color:#fff;font:900 11.5px Lato,sans-serif;padding:2px 6px;margin:0 4px 4px 0}
  .lpp .add{background:none;border:0;padding:0;color:#bd5103;font:900 12.5px Lato,sans-serif;cursor:pointer}.lpp textarea{font:400 13px Lato,sans-serif;color:#111;border:1px solid #bdb5a6;padding:6px 8px;box-sizing:border-box}
  .lppnl{font-size:12.5px;margin:3px 0}.lppnl .pc.over{color:#c0392b}.lpwrap{display:block}
  .lptab{overflow-x:auto;border:1px solid var(--line)}
  .lp{border-collapse:collapse;width:100%;background:#fff;font-size:12px;min-width:980px}
  .lp th{background:#3c4650;color:#fff;font-size:10.5px;text-transform:capitalize;text-align:left;padding:6px;white-space:nowrap;vertical-align:bottom}
  .lp td{padding:6px;border-bottom:1px solid #e4ddd0;vertical-align:top}
  .lp tbody{border-top:2px solid #111}
  @media(min-width:701px) and (max-width:1360px){.lp{min-width:0}.lp th,.lp td{padding:6px 4px}.lp th{white-space:normal}table.lp .gcbx.mul.tc{min-width:101px}table.lp .gcbx.mul.tc[data-f=grip]{min-width:107px}table.lp .gcbx.mul.tc[data-f=gel]{min-width:88px}table.lp .gcbx.mul.tc[data-f=fix]{min-width:140px}table.lp .gcbx.wr{width:86px}table.lp .gcbx.wr.wide{width:122px}table.lp select{max-width:118px}}
  .lp td.lpg{background:#fff;border-right:1px solid #e4ddd0}
  @media(min-width:701px){.lp td.lpg:first-child,.lp th:first-child{position:sticky;left:0;z-index:2}.lp th:first-child{z-index:4}}
  .lid{display:inline-block;min-width:26px;text-align:center;font:900 14px Lato,sans-serif;color:#111;border:1.5px solid #111;padding:1px 5px;background:#fff;cursor:pointer;user-select:none}
  .lid.nat{background:#ffe38a}.lid.sm{font-size:11px;min-width:18px;padding:0 3px;cursor:default;margin-left:auto}
  .lp .chip{display:inline-flex;align-items:center;gap:4px;border:1px solid #111;background:#fff;padding:0 5px;margin:0 3px 3px 0;font-size:11.5px;line-height:18px;white-space:nowrap}
  .lpbat{vertical-align:-1px;margin-right:5px}.lpln.bat{display:flex;gap:10px;align-items:baseline}
  .lpst{padding:3px 0;font:400 12px/1.35 Lato,sans-serif;color:#111;white-space:normal;overflow-wrap:break-word}.lpst:has(.chip){display:flex;flex-wrap:wrap;gap:3px;contain:inline-size;min-width:88px}.lpst[data-f=fix]{min-width:130px}.lp .lpst .chip{margin:0;white-space:normal;min-width:0;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere}
  .lp .lpfe{border:0;background:none;padding:0;margin:0;font:inherit;color:#111;cursor:pointer;text-align:left}.lp .lpfe:hover{text-decoration:underline}
  .lp .chip i{font-style:normal;font-weight:900}
  .lp .cx{cursor:pointer;font-size:10px;display:none}.lp .chip:hover .cx{display:inline}.lp .cx.row{display:inline;margin-left:6px;font-size:11px}
  .lpq{width:26px;border:0;border-bottom:1px solid #bdb5a6;font:900 11.5px Lato,sans-serif;color:#111;padding:0}
  .lpadd{appearance:none;-webkit-appearance:none;font:900 13px Lato,sans-serif;color:#bd5103;border:0;background:transparent;padding:0 4px;width:22px;cursor:pointer;opacity:1}@media print{.lpadd{display:none!important}}
  .lpadd,.lp .lpadd,.gne .lpadd{color:#bd5103!important;-webkit-text-fill-color:#bd5103}.lpadd:hover,.lpadd:focus{background:#f6efe3}
  .gne{display:inline-flex;flex-wrap:wrap;align-items:center}
  .lpsrc{font:400 11.5px Lato,sans-serif;color:#111;border:1px solid #bdb5a6;background:#fff;padding:1px 4px;max-width:150px}
  .lp .cx.row{opacity:0}.lp tr:hover .cx.row{opacity:1}
  .lpend{white-space:nowrap}
  .lpsc{font-weight:900;margin:0 0 3px;font-family:Lato,sans-serif;font-style:normal;color:#111}.lp .lpsh{display:inline-block;min-width:30px;text-align:center;font-size:11px;font-weight:900;padding:1px 4px;margin:0 3px 3px 0;border:1.5px solid #111;background:#111;color:#fff}
  .lp .lpsh.off{background:#fff;color:#111}
  .lp .lpg .lpsc:not(:first-child){margin-top:6px}
  .tn{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;background:none;border:0;color:#bd5103;opacity:1;cursor:pointer}.tn:hover{opacity:1}.tn.on{opacity:1}
  .lp .foot td{background:#faf6ef;border-bottom:0}
  .lpfoot{display:flex;gap:8px;align-items:center}.lpnote{flex:1;min-width:0;max-width:520px;font:400 12px Lato,sans-serif;color:#111;border:1px solid #bdb5a6;padding:3px 5px}
  .lpdup{white-space:nowrap;background:#fff;border:1.5px solid #111;font:900 11.5px Lato,sans-serif;color:#111;padding:3px 10px;cursor:pointer}
  .lpdel{background:none;border:0;font:700 11px Lato,sans-serif;color:#111;text-decoration:underline;cursor:pointer}
  .lp .add{background:none;border:0;padding:0;font:900 11.5px Lato,sans-serif;color:#bd5103;cursor:pointer}
  .lpwait{background:#fff}.lpwait>div{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.lpx{margin-left:auto;background:none;border:0;font:900 16px Lato,sans-serif;color:#111;cursor:pointer}
  .lpover{background:#b00012;color:#fff;padding:0 5px;margin-left:4px}
  .lppw{position:fixed;right:0;top:52px;bottom:0;width:340px;max-width:92vw;background:#fff;border-left:1.5px solid #111;box-shadow:-14px 0 40px rgba(0,0,0,.18);overflow:auto;z-index:40;animation:lpin .18s ease-out}
  @keyframes lpin{from{transform:translateX(30px);opacity:0}to{transform:none;opacity:1}}
  .lppwh{display:flex;align-items:center;gap:10px;padding:12px 16px 8px}.lppwh .t{font-family:'EB Garamond',serif;font-size:22px}
  .lppwh label{margin-left:auto;display:inline-flex;gap:5px;align-items:center;font-size:11.5px;font-weight:700}.lppwh button{background:none;border:0;font:900 18px Lato,sans-serif;color:#111;cursor:pointer}
  .lppws{padding:12px 16px;border-top:1px solid #ddd6c9}
.lppwg{padding:8px 16px 6px;border-top:1.5px solid #111;font:900 10.5px Lato,sans-serif;text-transform:capitalize;color:#111}.lppwg.s{border-top:1px solid #ddd6c9;font-weight:700;letter-spacing:.03em;padding-left:24px}
.lppwp{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.lppwp select{font:700 11.5px Lato,sans-serif;color:#111;border:1px solid #bdb5a6;background:#fff;max-width:100%}
  .lppws .nm{display:flex;gap:6px;align-items:center}.lppws .nm input{font:900 13px Lato,sans-serif;color:#111;border:1px solid transparent;padding:1px 3px;flex:1;min-width:0}.lppws .nm input:hover,.lppws .nm input:focus{border-color:#bdb5a6}
  .lppws .nm select{font:700 12px Lato,sans-serif;color:#111;border:1px solid #bdb5a6}
  .lppws .sub{font-size:11.5px;margin:2px 0 8px}.lppws .sub .v{width:44px;font:400 11.5px Lato,sans-serif;color:#111;border:1px solid #bdb5a6;padding:0 2px}
  .lppws .add{background:none;border:0;padding:0;font:900 11.5px Lato,sans-serif;color:#bd5103;cursor:pointer}
  .lpln{display:grid;grid-template-columns:30px 1fr 48px;gap:4px 8px;align-items:center;margin-bottom:8px}.lpln .lid.sm{margin-left:0}
  .lpln .mt{display:block;height:9px;background:#ece6db}.lpln .mt span{display:block;height:100%;background:linear-gradient(90deg,#1f6b2a,#d9a400 70%,#b00012)}
  .lpln .pc{font:900 13px Lato,sans-serif;text-align:right}.lpln .pc.over{color:#b00012}.lpln .fx{grid-column:2/4;font-size:11.5px}
  .gne .chip{display:inline-flex;align-items:center;gap:4px;border:1px solid #111;background:#fff;padding:0 5px;margin:0 3px 3px 0;font-size:11.5px;line-height:18px;white-space:nowrap}.gne .cx{cursor:pointer;font-size:10px;display:none}.gne .chip:hover .cx{display:inline}
  .mbox.lpbox{width:460px;max-width:92vw;padding:0}
  .lppk .hd{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid #ddd6c9}.lppk .hd .lid.sm{margin-left:0}
  .lppk .hd input{margin-left:auto;width:150px;font:400 12px Lato,sans-serif;color:#111;border:1px solid #bdb5a6;padding:3px 6px}
  .lppk .ls{max-height:60vh;overflow:auto;font-size:12px}
  .lpph{display:flex;gap:8px;align-items:center;padding:7px 12px;background:#3c4650;color:#fff;font-weight:900;cursor:pointer}
  .lppr{display:grid;grid-template-columns:18px 44px 70px 1fr 24px;gap:6px;align-items:center;padding:5px 12px;border-bottom:1px solid #e4ddd0;cursor:pointer}.lppr.me{background:#f6ece3}
  .lppk .ft{display:flex;justify-content:flex-end;padding:8px 12px;border-top:1px solid #ddd6c9}`;
  document.head.appendChild(st);
})();
