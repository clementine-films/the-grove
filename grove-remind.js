/* The Grove · Call Sheets · Reminders.
   Write a reminder once; it prints only on the sheets of the people it's for.
   Records (area 'call'):
     rem~id  {txt, cat, aud:[...], when:{k:'all'|'days'|'loc', v}, note, o}
             aud codes: all · master · cast · crew · d:DEPT · t:Title · p:personId · c:castKey · r:dayPlayerRole
     remcfg  {all:true}  the Master shows every reminder (her template's "Master shows all reminders")
   The day's Safety Note (Day tab) always prints first. Categories organize this page and set print order
   (category order, then the order you drag them into). Categories never print.
   "Use these for my new productions" keeps a copy in the user's own account storage. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const GP=()=>window.GrovePeople,GC=()=>window.GroveCall;
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const canEdit=()=>{const h=H();return !!h&&h.canEdit(['call'])};
  const dis=()=>canEdit()?'':'disabled';
  const CATS=[['safety','Safety'],['weather','Weather & What to Bring'],['etiq','Location Etiquette'],['logi','Getting There & Parking'],['dept','Department'],['gen','General']];
  const EX={safety:'Closed-toe shoes on set at all times.',weather:'Dress warm and in layers: most of the day is outside.',
    etiq:'We’re in a real apartment building: keep voices low in hallways and on the stairs. Please limit use of the apartment’s bathroom.',
    logi:'No street parking on the set’s block before 11 AM. Use the crew parking listed above.',dept:'Camera: batteries charged and labeled the night before.',gen:'Bring a photo ID.'};
  let catF='all',dayF='all',whoD=null,whoP='',focusId=null,dragId=null,addOpen=null;

  // ---------- records
  const recs=()=>{const h=H();if(!h)return [];const ci=c=>{const i=CATS.findIndex(x=>x[0]===c);return i<0?CATS.length:i};
    return h.all('rem').map(r=>Object.assign({cat:'gen',aud:['all'],when:{k:'all'},txt:'',note:'',o:0},r.d||{},{id:r.id})).sort((x,y)=>ci(x.cat)-ci(y.cat)||(x.o||0)-(y.o||0))};
  const put=(r)=>{const h=H();if(!h||!canEdit())return;const d=Object.assign({},r);delete d.id;h.put(r.id,{t:'rem',ar:'call',w:['call'],d})};
  const get=id=>recs().find(r=>r.id===id);
  const cfg=()=>{const h=H();const r=h&&h.get('remcfg');return Object.assign({all:true},r&&r.d||{})};
  const newId=()=>'rem~'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const days=()=>Object.keys(DAYS).map(Number).sort((x,y)=>x-y);

  // ---------- who it's for
  const castLabel=ck=>{const c=CAST[ck]||{};return `${castNo(ck)} · ${c.ch||''}`};
  function audName(k){if(k==='all')return 'Everyone';if(k==='master')return 'Master only';if(k==='cast')return 'All Cast';if(k==='crew')return 'All Crew';
    const [p,...r]=k.split(':');const v=r.join(':');
    if(p==='d')return v+' (dept)';if(p==='t')return v;if(p==='c')return castLabel(v);if(p==='r')return castName?castName(v)+' (featured extra)':v;
    if(p==='p'){const x=GP()&&GP().get(v);return x?(GP().nameOf(x)||'Unnamed'):'Someone no longer here'}return k}
  function audOptions(){const g=[['Everyone',[['all','Everyone'],['master','Master only'],['cast','All Cast'],['crew','All Crew']]]];
    if(GP()){const dep=GP().deptOrder();if(dep.length)g.push(['Departments',dep.map(d=>['d:'+d,d])]);
      const ts=[...new Set(GP().crewRoles().map(x=>x.r.title).filter(Boolean))].sort();if(ts.length)g.push(['Titles',ts.map(t=>['t:'+t,t])]);
      const ck=castKs();const ch=ck.map(k=>['c:'+k,castLabel(k)]).concat(GP().dpRoles().map(r=>['r:'+r,castName(r)+' (featured extra)']));
      if(ch.length)g.push(['Characters',ch]);
      const ppl=[];ck.forEach(k=>{const p=GP().castPP(k);const n=GP().nameOf(p);if(n)ppl.push(['p:'+p.id,n])});GP().dpRoles().forEach(r=>{const p=GP().dpPP(r);const n=GP().nameOf(p);if(n)ppl.push(['p:'+p.id,n])});
      const seen=new Set();GP().crewRoles().forEach(x=>{if(seen.has(x.p.id))return;seen.add(x.p.id);ppl.push(['p:'+x.p.id,GP().nameOf(x.p)||'Unnamed'])});
      if(ppl.length)g.push(['People',ppl.sort((x,y)=>x[1].localeCompare(y[1]))])}
    return g}
  function onDay(r,M){const w=r.when||{k:'all'};if(w.k==='days')return (w.v||[]).map(Number).includes(+M.d);if(w.k==='loc')return M.locs.some(L=>L.n===w.v);return true}
  function forPerson(r,rc){const A=r.aud||[];if(A.includes('all'))return true;const x=rc.x||{};
    // the Master's own: Everyone and Master only (HB27). All Crew is on it when the Master shows them all
    if(rc.sheet==='Master')return !!cfg().all||A.includes('master');
    if(rc.sheet==='Cast')return A.includes('cast')||A.includes('p:'+rc.id)||(x.ck!=null&&A.includes('c:'+x.ck))||(x.role!=null&&A.includes('r:'+x.role));
    return A.includes('crew')||A.includes('p:'+rc.id)||(x.depts||[]).some(d=>A.includes('d:'+d))||(x.titles||[]).some(t=>A.includes('t:'+t))}
  // what prints on one person's sheet that day, in order (safety note first)
  function forSheet(M,rc,o){const out=[];if(String(M.c.safety||'').trim())out.push({id:'safety',txt:M.c.safety.trim(),safety:true});
    try{if(window.GroveSafety&&!(o&&o.noSafe))GroveSafety.sheetLines(M.d,M.c).on.forEach(l=>out.push({id:'safety:'+l.key,txt:l.txt,safety:true}))}catch(x){}
    recs().forEach(r=>{if(String(r.txt||'').trim()&&onDay(r,M)&&forPerson(r,rc))out.push({id:r.id,txt:r.txt.trim(),cat:r.cat})});return out}
  // lines kept when a sheet is sent (so a changed reminder shows under Changed since sent)
  function lines(M,rc){const o={'_R':'1'};if(rc.sheet==='Master')o._M='1';forSheet(M,rc).forEach(x=>{if(!x.safety)o['R:'+x.id]=x.txt});return o}
  function whenName(w){w=w||{k:'all'};if(w.k==='days')return (w.v||[]).length?'Day '+(w.v||[]).join(', '):'No days picked';if(w.k==='loc')return 'Days at '+w.v;return 'All days'}

  // ---------- actions
  const api={
    cat(k){catF=k;render()},day(v){dayF=v==='all'?'all':+v;render()},
    add(cat,o){if(!canEdit())return;const L=recs().filter(r=>r.cat===cat);const r=Object.assign({id:newId(),txt:'',cat,aud:['all'],when:dayF==='all'?{k:'all'}:{k:'days',v:[dayF]},note:'',o:(L.length?Math.max(...L.map(x=>x.o||0)):0)+1},o||{});
      put(r);if(!o||!o.txt){focusId=r.id;if(catF!=='all'&&catF!==cat)catF=cat}render();return r.id},
    f(id,k,v){const r=get(id);if(!r)return;r[k]=String(v);put(r);render()},
    audAdd(id,v){if(!v)return;const r=get(id);if(!r)return;let A=(r.aud||[]).slice();if(v==='all')A=['all'];else{A=A.filter(x=>x!=='all');if(!A.includes(v))A.push(v)}r.aud=A;put(r);addOpen=null;render()},
    audDel(id,v){const r=get(id);if(!r)return;r.aud=(r.aud||[]).filter(x=>x!==v);if(!r.aud.length)r.aud=['all'];put(r);render()},
    when(id,v){const r=get(id);if(!r)return;if(v==='all')r.when={k:'all'};else if(v==='days')r.when={k:'days',v:dayF==='all'?[]:[dayF]};else if(v.startsWith('loc:'))r.when={k:'loc',v:v.slice(4)};put(r);render()},
    dayT(id,d){const r=get(id);if(!r)return;const v=new Set((r.when&&r.when.v)||[]);v.has(d)?v.delete(d):v.add(d);r.when={k:'days',v:[...v].sort((x,y)=>x-y)};put(r);render()},
    del(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Delete?';btn.style.width='auto';btn.style.padding='0 6px';return}const h=H();if(h)h.remove(id);render()},
    master(v){const h=H();if(h&&canEdit())h.put('remcfg',{t:'remcfg',ar:'call',w:['call'],d:Object.assign(cfg(),{all:!!v})});render()},
    who(k,v){if(k==='d')whoD=+v;else whoP=v;render()},
    drag(id){dragId=id},
    drop(ev,cat,before){ev.preventDefault();document.querySelectorAll('.rm-t tr.drop,.rm-sec.drop').forEach(x=>x.classList.remove('drop'));if(!dragId||dragId===before)return;
      const r=get(dragId);dragId=null;if(!r)return;const L=recs().filter(x=>x.cat===cat&&x.id!==r.id);let i=before?L.findIndex(x=>x.id===before):L.length;if(i<0)i=L.length;L.splice(i,0,r);
      r.cat=cat;L.forEach((x,j)=>{if(x.o!==j+1||x.id===r.id){x.o=j+1;put(x)}});render()},
    open(d){dayF=d==null?'all':+d;catF='all';GroveShell.tool('call','Reminders')},
    // Day tab shortcut: a reminder for that day only
    today(d,txt,aud){if(!String(txt||'').trim())return;api.add('gen',{txt:String(txt).trim(),aud:[aud||'all'],when:{k:'days',v:[+d]}})},
    saveDefaults(){const keep=k=>['all','master','cast','crew'].includes(k)||k.startsWith('d:')||k.startsWith('t:');
      const list=recs().filter(r=>String(r.txt||'').trim()).map(r=>{const A=(r.aud||[]).filter(keep);return {txt:r.txt,cat:r.cat,aud:A.length?A:['all'],note:r.note||'',o:r.o||0}});
      if(window.GroveData)GroveData.setPersonal('_defaults',{rem:list,remAt:Date.now()});render()},
    async seedNew(h){try{if(!window.GroveData)return;await GroveData.personal();const L=(GroveData.getPersonal('_defaults')||{}).rem||[];
      L.forEach((r,i)=>h.put('rem~'+Date.now().toString(36)+i,{t:'rem',ar:'call',w:['call'],d:{txt:r.txt,cat:r.cat||'gen',aud:r.aud||['all'],when:{k:'all'},note:r.note||'',o:r.o||i+1}}))}catch(x){console.warn('reminders',x)}},
    forSheet,lines,audName,whenName,CATS};

  // ---------- drawing
  const css=`
.rm-top h1{font:600 30px "EB Garamond",serif;margin:0 0 4px}.rm-top p{margin:0 0 14px;font-size:13px;font-weight:700;color:#111}
.rm-bar{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap}.rm-bar .schtabs{flex:1;margin:0;flex-wrap:wrap}.rm-bar label{font:900 10.5px Lato,sans-serif;letter-spacing:.06em;display:flex;flex-direction:column;gap:3px;margin-bottom:6px}
.rm-sec{display:flex;align-items:baseline;gap:10px;margin:20px 0 6px;padding:2px 0}.rm-sec h3{margin:0;font:600 20px "EB Garamond",serif}.rm-sec small{font-weight:900;font-size:11.5px}
.rm-sec a{margin-left:auto;font-weight:900;font-size:12.5px;cursor:pointer;color:#bd5103}.rm-sec.drop{box-shadow:inset 0 -3px 0 #bd5103}
.rm-t{width:100%;border-collapse:collapse;background:#fff;table-layout:fixed;font-size:12.5px}
.rm-t th{background:#3c4650;color:#fff;font:900 11px Lato,sans-serif;text-align:left;padding:7px 8px;white-space:normal;vertical-align:bottom}
.rm-t td{padding:7px 8px;border-top:1px solid #ddd6c9;vertical-align:top;color:#111}
.rm-t tr.drop td{box-shadow:inset 0 3px 0 #bd5103}
.rm-t .grip{cursor:grab;font-weight:900;user-select:none;padding-top:10px}
.rm-t textarea{font:400 13px Lato,sans-serif;width:100%;box-sizing:border-box;border:1.5px solid #c9c0b0;padding:5px 7px;color:#111;background:#fff;resize:vertical;min-height:32px;field-sizing:content}
.rm-t tr.pin td{background:#fff3e8}.rm-t tr.pin b{font-weight:900}
.rm-chip{display:inline-flex;align-items:center;gap:5px;border:1.5px solid #111;padding:2px 4px 2px 7px;margin:0 4px 4px 0;font:700 12px Lato,sans-serif;background:#fff;color:#111}
.rm-chip button{border:0;background:none;font:900 11px Lato,sans-serif;cursor:pointer;color:#111;padding:0 2px}
.rm-dn{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}.rm-dn button{border:1.5px solid #111;background:#fff;color:#111;font:900 11px Lato,sans-serif;min-width:26px;padding:2px 5px;cursor:pointer}.rm-dn button.on{background:#bd5103;border-color:#bd5103;color:#fff}
.rm-empty{background:#fff;border:1px solid #ddd6c9;padding:12px 14px;font-size:12.5px;color:#111}.rm-empty i{font-style:normal;font-weight:900}
.rm-card{background:#fff;border:1px solid #ddd6c9;padding:14px 16px;margin-bottom:12px}.rm-card h3{margin:0 0 8px;font:900 11px Lato,sans-serif;letter-spacing:.06em}
.rm-card p{margin:6px 0;font-size:12.5px;font-weight:700;color:#111}.rm-card ol{margin:8px 0 0;padding-left:20px;font-size:12.5px}.rm-card li{padding:3px 0}.rm-card li b{font-weight:900}
.rm-card .row{display:flex;gap:6px;margin-bottom:6px}.rm-card .row select{flex:1;min-width:0}
.rm-btn{font:900 12.5px Lato,sans-serif;border:1.5px solid #111;background:#111;color:#fff;padding:6px 12px;cursor:pointer}
.rm-day{margin-top:6px}.rm-day div.it{font-size:12.5px;padding:4px 0;border-bottom:1px solid #ddd6c9}.rm-day div.it small{font-weight:900;font-size:11px;margin-left:6px}
.rm-day .add{display:grid;grid-template-columns:1fr 170px;gap:6px;margin-top:8px}`;
  function addCss(){if(document.getElementById('rmCss'))return;const s=document.createElement('style');s.id='rmCss';s.textContent=css;document.head.appendChild(s)}

  function audCell(r){const ed=canEdit();const chips=(r.aud||['all']).map(k=>`<span class="rm-chip">${e(audName(k))}${ed&&!(k==='all'&&(r.aud||[]).length===1)?`<button aria-label="Remove" onclick="GroveRemind.audDel(${a(r.id)},${a(k)})">✕</button>`:''}</span>`).join('');
    const sel=ed?`<select class="cs-sel" onchange="GroveRemind.audAdd(${a(r.id)},this.value)" aria-label="Add who it's for"><option value="">+ Who</option>${audOptions().map(([g,L])=>`<optgroup label="${e(g)}">${L.filter(([k])=>!(r.aud||[]).includes(k)).map(([k,l])=>`<option value="${e(k)}">${e(l)}</option>`).join('')}</optgroup>`).join('')}</select>`:'';
    return chips+sel}
  function daysCell(r){const w=r.when||{k:'all'};const locs=Object.keys(typeof LOCS==='object'&&LOCS||{}).sort();
    let h=`<select class="cs-sel" ${dis()} onchange="GroveRemind.when(${a(r.id)},this.value)" aria-label="Days"><option value="all" ${w.k==='all'?'selected':''}>All days</option><option value="days" ${w.k==='days'?'selected':''}>Certain days</option>${locs.map(n=>`<option value="${e('loc:'+n)}" ${w.k==='loc'&&w.v===n?'selected':''}>Days at ${e(n)}</option>`).join('')}${w.k==='loc'&&!locs.includes(w.v)?`<option selected value="${e('loc:'+w.v)}">Days at ${e(w.v)}</option>`:''}</select>`;
    if(w.k==='days')h+=`<div class="rm-dn">${days().map(d=>`<button class="${(w.v||[]).map(Number).includes(d)?'on':''}" ${dis()} title="Day ${d}${DAYS[d]&&DAYS[d].date?' · '+e(DAYS[d].date):''}" onclick="GroveRemind.dayT(${a(r.id)},${d})">${d}</button>`).join('')}</div>`;
    if(w.k==='loc'){const ds=days().filter(d=>(dayBoard()[d]||[]).some(x=>x.t==='STRIP'&&S[x.sc]&&S[x.sc].loc===w.v));h+=`<div style="font-size:11.5px;font-weight:700;margin-top:4px">${ds.length?'Day '+ds.join(', '):'Not on the schedule yet'}</div>`}
    return h}
  function table(cat,L){const ed=canEdit();
    let h=`<div class="rm-sec" ${ed?`ondragover="event.preventDefault();this.classList.add('drop')" ondragleave="this.classList.remove('drop')" ondrop="GroveRemind.drop(event,'${cat}',null)"`:''}><h3>${e(CATS.find(c=>c[0]===cat)[1])}</h3><small>${L.length||''}</small>${ed?`<a onclick="GroveRemind.add('${cat}')">+ Reminder</a>`:''}</div>`;
    const pin=cat==='safety';
    if(!L.length&&!pin)return h+`<div class="rm-empty">For example: <i>${e(EX[cat])}</i></div>`;
    h+=`<table class="rm-t"><colgroup><col style="width:22px"><col style="width:34%"><col style="width:25%"><col style="width:17%"><col><col style="width:34px"></colgroup><thead><tr><th></th><th>Reminder</th><th>Who It’s For</th><th>Days</th><th>Internal Note (never prints)</th><th></th></tr></thead><tbody>`;
    if(pin){let s='';if(dayF!=='all'){const M=GC()&&GC().model(dayF);s=M&&String(M.c.safety||'').trim()?e(M.c.safety):`None typed for Day ${dayF}`}else{const n=days().filter(d=>{try{const M=GC().model(d);return M&&String(M.c.safety||'').trim()}catch(x){return false}});s=n.length?`Typed for Day ${n.join(', ')}`:'None typed yet'}
      h+=`<tr class="pin"><td></td><td><b>Day’s safety note</b><br>${s}</td><td>Everyone</td><td>${dayF==='all'?'Each day':'Day '+dayF}</td><td>Always prints first. Typed on each day’s Day tab in Days.</td><td></td></tr>`}
    h+=L.map(r=>`<tr ${ed?`ondragover="event.preventDefault();this.classList.add('drop')" ondragleave="this.classList.remove('drop')" ondrop="GroveRemind.drop(event,'${cat}',${a(r.id)})"`:''}>
      <td class="grip" ${ed?`draggable="true" ondragstart="GroveRemind.drag(${a(r.id)})" title="Drag to reorder or move to another category"`:''}>${ed?'⋮⋮':''}</td>
      <td><textarea id="rm_${e(r.id)}" ${dis()} rows="1" aria-label="Reminder" onchange="GroveRemind.f(${a(r.id)},'txt',this.value)">${e(r.txt)}</textarea></td>
      <td>${audCell(r)}</td><td>${daysCell(r)}</td>
      <td><textarea ${dis()} rows="1" aria-label="Internal note" onchange="GroveRemind.f(${a(r.id)},'note',this.value)">${e(r.note)}</textarea></td>
      <td>${ed?`<button class="cs-x" aria-label="Delete reminder" onclick="GroveRemind.del(${a(r.id)},this)">✕</button>`:''}</td></tr>`).join('');
    return h+`</tbody></table>`}
  function side(){const ks=days();let h='';
    if(ks.length){if(!ks.includes(whoD))whoD=dayF!=='all'?dayF:ks[0];const M=GC()&&GC().model(whoD);const R=M?GC().recipients(M):[];if(!R.find(x=>x.id===whoP))whoP=R[0]?R[0].id:'';const rc=R.find(x=>x.id===whoP);
      h+=`<div class="rm-card"><h3>Who Sees What</h3><div class="row"><select class="cs-sel" onchange="GroveRemind.who('d',this.value)" aria-label="Day">${ks.map(d=>`<option value="${d}" ${d===whoD?'selected':''}>Day ${d}</option>`).join('')}</select>
        <select class="cs-sel" onchange="GroveRemind.who('p',this.value)" aria-label="Person">${['Master','Cast','Crew'].map(t=>{const L=R.filter(x=>x.sheet===t);return L.length?`<optgroup label="${t}">${L.map(x=>`<option value="${e(x.id)}" ${x.id===whoP?'selected':''}>${e(x.name||'Unnamed')}${x.sub?' · '+e(x.sub):''}</option>`).join('')}</optgroup>`:''}).join('')}</select></div>`;
      if(!rc)h+=`<p>No one is working Day ${whoD} yet. Add people in People.</p>`;
      else{const L=window.GroveSheets&&GroveSheets.remList?GroveSheets.remList(M,rc):forSheet(M,rc);h+=`<p>${e(rc.sheet)} sheet · ${L.length?`${L.length} printed`:'No reminders on this sheet'}</p>${L.length?`<ol>${L.map(x=>`<li>${x.safety?'<b>Safety:</b> ':''}${e(x.txt)}</li>`).join('')}</ol>`:''}`}
      h+=`</div>`}
    const ed=canEdit();const all=cfg().all;
    h+=`<div class="rm-card"><h3>Master Sheet Shows</h3><div class="cs-seg"><button class="${all?'on':''}" ${dis()} onclick="GroveRemind.master(true)">Every reminder</button><button class="${all?'':'on'}" ${dis()} onclick="GroveRemind.master(false)">Only its own</button></div>
      <p>${all?'Producers, the director and the 1st AD see everything everyone was told.':'Producers, the director and the 1st AD see Everyone, Master only, and anything meant for them.'}</p></div>`;
    const dft=window.GroveData?(GroveData.getPersonal('_defaults')||{}):{};
    h+=`<div class="rm-card"><h3>New Productions</h3><p>Start your new productions with these reminders. Names, characters and days aren’t carried over; departments and titles are.</p>
      ${ed?`<button class="rm-btn" onclick="GroveRemind.saveDefaults()">Use these for my new productions</button>`:''}${dft.remAt?`<p>Saved ${e(new Date(dft.remAt).toLocaleDateString('en-US',{month:'short',day:'numeric'}))} · ${(dft.rem||[]).length} reminders</p>`:''}</div>`;
    return h}
  function pageHTML(){const all=recs();const ks=days();
    const vis=all.filter(r=>dayF==='all'||(()=>{const M=GC()&&GC().model(dayF);return M?onDay(r,M):true})());
    const n=k=>vis.filter(r=>r.cat===k).length;
    let h=`<div class="rm-top"><h1>Reminders</h1><p>Write each reminder once. It prints only on the sheets of the people it’s for. Drag ⋮⋮ to set the print order or move one to another category.</p></div>
      <div class="rm-bar"><div class="schtabs" role="tablist"><button role="tab" class="${catF==='all'?'on':''}" onclick="GroveRemind.cat('all')">All · ${vis.length}</button>${CATS.map(([k,l])=>`<button role="tab" class="${catF===k?'on':''}" onclick="GroveRemind.cat('${k}')">${e(l)}${n(k)?' · '+n(k):''}</button>`).join('')}</div>
      <label>Showing<select class="cs-sel" onchange="GroveRemind.day(this.value)"><option value="all">All days</option>${ks.map(d=>`<option value="${d}" ${dayF===d?'selected':''}>Day ${d}${DAYS[d]&&DAYS[d].date?' · '+e(DAYS[d].date):''}</option>`).join('')}</select></label></div>`;
    const cats=catF==='all'?CATS.map(c=>c[0]):[catF];
    h+=cats.map(k=>table(k,vis.filter(r=>r.cat===k))).join('');
    return `<div class="cs-wrap"><div class="cs-mid">${h}</div><div class="cs-side">${side()}</div></div>`}

  // Day tab block (Days → Day): today's reminders and a quick add for today only
  api.dayBlock=function(M){const ed=canEdit();const L=recs().filter(r=>String(r.txt||'').trim()&&onDay(r,M));
    const opts=audOptions().map(([g,O])=>`<optgroup label="${e(g)}">${O.map(([k,l])=>`<option value="${e(k)}">${e(l)}</option>`).join('')}</optgroup>`).join('');
    return `<div class="cs-sec"><h3>Reminders Today</h3><a onclick="GroveRemind.open(${M.d})">Reminders</a></div><div class="rm-day">
      ${L.length?L.map(r=>`<div class="it">${e(r.txt)}<small>${e((r.aud||['all']).map(audName).join(', '))}</small></div>`).join(''):`<div class="it">No reminders for Day ${M.d} yet besides the safety note.</div>`}
      ${ed?`<div class="add"><label class="cs-f"><span>Add One For Today Only</span><input id="rmToday" aria-label="Reminder for today only" onkeydown="if(event.key==='Enter')this.blur()" onchange="GroveRemind.today(${M.d},this.value,document.getElementById('rmTodayA').value)"></label>
        <label class="cs-f"><span>FOR</span><select id="rmTodayA" class="cs-sel">${opts}</select></label></div>`:''}</div>`};

  // ---------- page hook
  {const _r=render;render=function(){_r();if(typeof PROD==='undefined'||!PROD)return;if(!window.GroveBoard||GroveBoard.tool()!=='call'||page!=='Reminders')return;
    addCss();main.innerHTML=pageHTML();panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML='';
    if(focusId){const t=document.getElementById('rm_'+focusId);focusId=null;if(t)t.focus()}}}
  api.css=addCss;
  if(window.GroveGo&&GroveGo.view)GroveGo.view('call','remind',()=>({catF,dayF,whoD,whoP}),o=>{({catF=catF,dayF=dayF,whoD=whoD,whoP=whoP}=o)});
  window.GroveRemind=api;
})();
