/* The Grove · Shot List Sequencer · Printouts (agreed Dec 4).
   Reports, laid out into real letter pages by GrovePrint (nothing shrunk to fit):
   - Shooting days: each day in portrait by default (landscape offered), in shooting order or story order, with or
     without department notes. Columns follow Arsh's "Day N Print" template (Shotlist Sequencer sheet); portrait
     stacks the same fields into fewer columns so nothing is squeezed, landscape is the template's own row.
   - Lined script: the whole script with the Sequencer's lining (GroveLinedPrint in grove-sides.js, Script Desk's page
     frame). Portrait. Replaced "Lined shots" Dec 10.
   - Lighting Plan: one block per Light ID (portrait by default, landscape offered), Light ID images optional, and
     the Power panel when "In print" is ticked there.
   Settings live in SEQ.pr. */
(function(){
  'use strict';
  const REP=[['days','Shotlist Sequence'],['lined','Lined Script'],['lp','Lighting Plan'],['tot','Scene Totals']];
  function cfg(){SEQ.pr=Object.assign({sel:['days'],from:null,to:null,order:'shoot',dn:true,dayOri:'portrait',lpOri:'portrait',lpOrd:'story',plots:true,ver:''},SEQ.pr||{});return SEQ.pr}
  const seqDays=()=>Object.keys(SEQ.days).map(Number).filter(d=>DAYS[d]&&(SEQ.days[d].rows||[]).some(r=>r.t==='SHOT'&&SEQ.shots[r.id])).sort((a,b)=>a-b);
  function pDays(){const c=cfg(),ks=seqDays();if(!ks.length)return [];const f=c.from!=null&&ks.includes(c.from)?c.from:ks[0],t=c.to!=null&&ks.includes(c.to)?c.to:ks.at(-1);return ks.filter(k=>k>=Math.min(f,t)&&k<=Math.max(f,t))}
  const today=()=>new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
  const ver=()=>cfg().ver||'';
  // key crew from the production's People roles, in this order, each only when someone holds it (team sign-ins fill
  // Director / Producer(s) only when People has no one there)
  const KEY=[['Director',/^director$/i,'Director'],['Producer',/^(co-)?producer$/i,'Producer'],['DP',/^(dp|director of photography|cinematographer)$/i],['1st AD',/^1st (ad|assistant director)$/i],['Gaffer',/^gaffer$/i]];
  function crew(){const h=window.GroveBoard&&GroveBoard.handle();if(!h)return [];const M=(h.doc&&h.doc.members)||{};
    const L=(h.all?h.all('pp'):[]).map(x=>x.d||{}).filter(p=>p.name);
    return KEY.map(([k,re,mr])=>{let v=[...new Set(L.filter(p=>(p.roles||[]).some(r=>re.test(String(r.title||'').trim()))).map(p=>p.name))];
      if(!v.length&&mr)v=[...new Set(Object.values(M).filter(m=>m.r===mr).map(m=>m.n||m.e).filter(Boolean))];
      return [k==='Producer'&&v.length>1?'Producers':k,v]}).filter(x=>x[1].length).map(([k,v])=>`${k}: ${esc(v.join(', '))}`)}
  const head=(t,sub,info)=>`<div class="dsh sqph"><div><h2>${t}</h2>${sub?`<span>${sub}</span>`:''}</div><div>${ver()?esc(ver())+' · ':''}${today()}</div></div>${info?`<div class="sqinfo">${info}</div>`:''}`;
  const slug=s=>`${s.ie?esc(s.ie)+' ':''}${esc(s.set||'')}`;
  // Dept. = the shot's key department item (starred in the shot panel), optional
  const dnTxt=x=>{const n=(x.dn||[]).find(n=>n[2]&&String(n[1]||'').trim());return n?`<b>${esc(n[0])}:</b> ${esc(n[1])}`:''};
  const castTxt=x=>(x.cast||[]).slice().sort(castCmp).map(c=>`${castNo(c)}${CAST[c]?'-'+esc(CAST[c].ch):''}`).join(', ')+(dpTxt(x)?((x.cast||[]).length?', ':'')+esc(dpTxt(x)):'');

  // ---- shooting days. One table for both pages, in the order of her template's "Day N Print" tab; portrait puts
  // Cast, Dept. and Notes under the description so the rest keep their own columns. Rows are middle-aligned.
  // order: 'shoot' (each day) · 'story' (each day, by scene then shot) · 'storyall' (every chosen day in one list)
  function rowsOf(d,story){const C=seqCalc(d);let rows=C.rows.filter(o=>!o.missing&&(!story||o.sh)).map(o=>Object.assign({d},o));
    if(story)rows.sort(storyCmp);return {C,rows}}
  const storyCmp=(a,b)=>scCmp(a.sh.sc,b.sh.sc)||shCmp(a.sh.sh,b.sh.sh)||a.d-b.d;
  const PREP=/CREW CALL|WRAP/i;
  const ARROW=w=>`<svg width="${w}" height="${w}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 28V14a10 10 0 0 1 20 0v14"></path><path d="M21 23l5 5 5-5"></path></svg>`;
  function seqTable(rows,m){const c=cfg(),land=m.land,story=m.story,all=m.all;
    const K=(all?['Day']:[]).concat(['#','Slugline','D/N','Sc / Shot','Type','Lens','Rig','Light','Mvmt.','Action on Screen'])
      .concat(land?['Cast']:[]).concat(land&&c.dn?['Dept.']:[]).concat(story?[]:['Est. Start']).concat([story?'Est. Dur.':'Dur.']).concat(land?['Notes']:[]);
    const W=land?{'Day':3.5,'#':3,'Slugline':11.5,'D/N':7.5,'Sc / Shot':5.5,'Type':7,'Lens':5,'Rig':7,'Light':5,'Mvmt.':7,'Cast':8,'Dept.':10.5,'Est. Start':6.5,'Dur.':4.5,'Est. Dur.':5,'Notes':10}
      :{'Day':4,'#':3,'Slugline':11,'D/N':9.5,'Sc / Shot':6,'Type':7.5,'Lens':5.5,'Rig':7.5,'Light':6.5,'Mvmt.':8,'Est. Start':8,'Dur.':5.5,'Est. Dur.':6};
    const used=K.reduce((a,k)=>a+(W[k]||0),0);const di=K.indexOf('Action on Screen');
    let b='';for(const o of rows){
      if(o.stale)continue;if(o.r.t==='BAN'){const tail=(story?0:1)+1+(land?1:0);b+=`<tr class="sqban${PREP.test(o.r.label)?' prep':''}"><td colspan="${K.length-tail}"${o.r.scn&&S[o.r.scn]?` style="background:${stripColor(S[o.r.scn])};color:#000"`:''}>${o.r.scn&&S[o.r.scn]?esc(['Sc '+o.r.scn,S[o.r.scn].ie,S[o.r.scn].set,S[o.r.scn].dn].filter(Boolean).join(' · ')):esc(o.r.label)}</td>${story?'':`<td class="r"><b>${clock(o.start)}</b></td>`}<td class="r"><b>${hm(o.dt)}</b></td>${land?'<td></td>':''}</tr>`;continue}
      const x=o.sh,s=S[x.sc]||{};const col=S[x.sc]?`background:${stripColor(s)};color:#000`:'';
      const dn=c.dn?dnTxt(x):'',nt=String(x.notes||'').trim();
      const lt=`${o.L?`<span class="sqlid${SEQ.key[o.L]&&SEQ.key[o.L].nat?' nat':''}">${esc(o.L)}</span>`:''}${o.kind==='turn'?`<span class="sqtn" title="Turnaround">${ARROW(15)}</span>`:''}`;
      const desc=`${esc(x.act||'')}${land?'':`${x.cast&&x.cast.length?`<div class="cs">${castTxt(x)}</div>`:''}${dn?`<div class="dn">${dn}</div>`:''}${nt?`<div class="dn"><b>Notes:</b> ${esc(nt)}</div>`:''}`}`;
      const cell={'Day':`<td><b>${o.d}</b></td>`,'#':`<td>${o.num}</td>`,'Slugline':`<td style="${col}">${slug(s)}</td>`,'D/N':`<td style="${col}">${esc(s.dn||'')}</td>`,'Sc / Shot':`<td style="${col}"><b>${esc(x.sc)}${esc(x.sh)}</b></td>`,
        'Type':`<td class="k">${esc((x.type||[]).join(', '))}</td>`,'Lens':`<td class="k">${esc(x.lens||'')}</td>`,'Rig':`<td class="k">${esc(o.R||'')}</td>`,'Light':`<td class="k lt2">${lt}</td>`,'Mvmt.':`<td class="k">${esc((x.mv||[]).join(', '))}</td>`,
        'Action on Screen':`<td class="ds">${desc}</td>`,'Cast':`<td>${castTxt(x)}</td>`,'Dept.':`<td class="dn">${dn}</td>`,'Est. Start':`<td class="r"><b>${clock(o.start)}</b></td>`,'Dur.':`<td class="r"><b>${hm(o.dt)}</b></td>`,'Est. Dur.':`<td class="r"><b>${hm(o.dt)}</b></td>`,'Notes':`<td>${esc(nt)}</td>`};
      b+=`<tr class="sqshot">${K.map(k=>cell[k]).join('')}</tr>`}
    return `<table class="sqpt ${land?'land':'port'}"><colgroup>${K.map(k=>`<col style="width:${W[k]!=null?W[k]:Math.max(12,100-used)}%">`).join('')}</colgroup><thead><tr>${K.map(k=>`<th${/Start|Dur/.test(k)?' class="r"':''}>${k==='Action on Screen'&&!land?'Action on Screen<span class="sub">Cast · Dept. · Notes</span>':k}</th>`).join('')}</tr></thead><tbody>${b}</tbody></table>`}
  function daysRep(){const c=cfg(),ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b),land=c.dayOri==='landscape',ds=pDays();
    if(c.order==='storyall'){let rows=[];for(const d of ds)rows=rows.concat(rowsOf(d,true).rows);rows.sort(storyCmp);
      const info=crew().concat([`${ds.length===1?'Day':'Days'}: ${ds.length?(ds.length===1?ds[0]:ds[0]+'–'+ds.at(-1)):'—'}`,`Shots: ${rows.length}`]).join('   ·   ');
      return head(`${esc(PROD.title)} · Shotlist Sequence`,'Story Order · every day',info)+seqTable(rows,{land,story:true,all:true})}
    const story=c.order==='story',tl=story?'Story Order':'Shooting Order';
    return ds.map((d,i)=>{const {C,rows}=rowsOf(d,story),D=DAYS[d]||{};
      const info=crew().concat([`Crew Call: <b>${clock(C.call)}</b>`,`Shots: ${C.n}`,`Day ends: <b>${clock(C.end)}</b>`,`Turnarounds: ${C.turns}`,`Rig changes: ${C.rigs}`]).join('   ·   ');
      return (i?'<div class="prbreak"></div>':'')+head(`${esc(PROD.title)} · Day ${d} of ${ks.length}${D.date?' — '+esc(D.date):''}`,`Shotlist Sequence (${tl})${window.GroveRev&&GroveRev.name(d)?' · '+GroveRev.name(d):''}`,info)+seqTable(rows,{land,story})}).join('')}

  // ---- lined script: the whole script, every page, in Script Desk's frame with each shot's color, underlined words and lane
  function linedRep(){const h=window.GroveLinedPrint?GroveLinedPrint.all():'';
    return h||head(`${esc(PROD.title)} · Lined script`,'')+'<p class="sqnone">No script yet. Link a script from Script Desk or import one.</p>'}

  // ---- Lighting Plan
  // order: story (Light IDs as they first come up in the Shot List) or shooting order (as they first come up in each
  // printed day's shooting order; one group per day when several days print, with that day's shots only)
  function lpRep(){const c=cfg();const all=seqShots();const F=(SEQ.lib&&SEQ.lib.fix)||{},P=SEQ.pwr||{};
    const blk=(L,mine)=>{const k=SEQ.key[L];const by={};mine.forEach(x=>(by[x.sc]=by[x.sc]||[]).push(x));
      const rows=(k.rows||[]).map(r=>`<tr><td>${esc((r.role||[]).join(', '))}</td><td>${(r.fix||[]).map(f=>`${esc(lpFixN(f))} ×${+f.q||1}${f.bat?' (battery)':''}`).join('<br>')}</td><td>${esc((r.grip||[]).join(', '))}</td><td>${esc((r.gel||[]).join(', '))}</td><td>${esc(r.dim||'')}</td><td>${esc(r.mount||'')}</td><td>${r.pwr&&P[r.pwr]?esc(P[r.pwr].name):''}</td></tr>`).join('');
      return `<div class="dsblk sqlpb"><div class="sqlph"><div class="id"><div class="idr"><span class="sqlid big${k.nat?' nat':''}">${esc(L)}</span>${k.turn?`<span class="arr">${ARROW(22)}</span>`:''}</div>${k.turn?'<div class="sqtn">Turnaround</div>':''}${k.nat?'<div class="sqtn nt">Natural light</div>':''}</div>
        <div class="sc">${Object.keys(by).sort(scCmp).map(sc=>`<div><b>Sc ${esc(sc)}</b> · ${by[sc].map(x=>esc(shotNm(x))).join(', ')}</div>`).join('')||'<div>No shots yet</div>'}${k.note?`<div class="nt2"><b>Notes:</b> ${esc(k.note)}</div>`:''}</div></div>
        ${rows?`<table class="sqpt lpt"><thead><tr><th>Role(s)</th><th>Fixture &amp; Qty</th><th>Grip / Modifiers</th><th>Gels / Diffusion</th><th>Dimmer / CCT</th><th>Mounting &amp; Location</th><th>Power Source</th></tr></thead><tbody>${rows}</tbody></table>`:''}</div>`};
    const ds=c.lpOrd==='shoot'?pDays():[];
    let h;
    if(ds.length){const grp=ds.map(d=>{const seen=[],sh={};for(const {sh:x} of (window.GroveRev?GroveRev.rows(d):(seqDayOf(d).rows||[]).map(r=>({sh:r.t==='SHOT'?SEQ.shots[r.id]:null})))){if(!x||!x.light||!SEQ.key[x.light])continue;if(!seen.includes(x.light))seen.push(x.light);(sh[x.light]=sh[x.light]||[]).push(x)}return {d,seen,sh}});
      const n=new Set(grp.flatMap(g=>g.seen)).size;
      h=head(`${esc(PROD.title)} · Lighting Plan`,`Shooting order · ${ds.length===1?'Day '+ds[0]:'Days '+ds[0]+'–'+ds.at(-1)} · ${n} Light ID${n===1?'':'s'}`);
      if(!n)h+='<p class="sqnone">No Light IDs in these days’ shooting order yet.</p>';
      for(const g of grp){if(!g.seen.length)continue;if(ds.length>1)h+=`<h3 class="sqpw">Day ${g.d}</h3>`;for(const L of g.seen)h+=blk(L,g.sh[L])}}
    else{const ls=Object.keys(SEQ.key);const first={};for(const x of all)if(x.light&&SEQ.key[x.light]&&!(x.light in first))first[x.light]=all.indexOf(x);
      ls.sort((a,b)=>(first[a]??1e9)-(first[b]??1e9)||a.localeCompare(b,undefined,{numeric:true}));
      h=head(`${esc(PROD.title)} · Lighting Plan`,`Story order · ${ls.length} Light ID${ls.length===1?'':'s'}`);
      if(!ls.length)h+='<p class="sqnone">No Light IDs yet.</p>';
      for(const L of ls)h+=blk(L,all.filter(x=>x.light===L))}
    if(SEQ.pwrPrint&&window.lpPower){const PW=lpPower();if(PW.length){h+=`<h3 class="sqpw">Power</h3>`;
      for(const s of PW){h+=`<div class="dsblk sqpws"><div class="hd"><b>${esc(s.p.name)}</b> · ${+s.p.v||120} V · ${s.p.a} A · limit ${Math.round((+s.p.a||0)*0.8*10)/10} A (80%)</div>
        ${s.lines.length?`<table class="sqpt pwt"><colgroup><col style="width:11%"><col style="width:38%"><col style="width:11%"><col></colgroup><thead><tr><th>Light ID</th><th>Load</th><th class="r">Of Limit</th><th>Connected</th></tr></thead><tbody>${s.lines.map(l=>`<tr><td><span class="sqlid${SEQ.key[l.L]&&SEQ.key[l.L].nat?' nat':''}">${esc(l.L)}</span></td><td><span class="bar"><span style="width:${Math.min(100,l.pct)}%;background:${l.pct>100?'#c0392b':l.pct>80?'#d98a1c':'#3a8d3f'}"></span></span> ${l.w.toLocaleString('en-US')} W · ${(l.w/(+s.p.v||120)).toFixed(1)} A</td><td class="r"><b${l.pct>100?' class="over"':''}>${l.pct}%</b></td><td>${esc(l.fx.join(', '))}</td></tr>`).join('')}</tbody></table>`:'<div class="nt2">Nothing connected.</div>'}</div>`}}}
    return h}

  // ---- lighting plots: each Light ID's image on its own page, after the Lighting Plan (one packet)
  function plotSecs(bw){const ls=Object.keys(SEQ.key).filter(L=>SEQ.key[L].img&&GroveImg.has(SEQ.key[L].img));const first={};seqShots().forEach((x,i)=>{if(x.light&&!(x.light in first))first[x.light]=i});
    ls.sort((a,b)=>(first[a]??1e9)-(first[b]??1e9)||a.localeCompare(b,undefined,{numeric:true}));
    return ls.map(L=>{const k=SEQ.key[L],r=GroveImg.rec(k.img);const land=r.d.w>=r.d.h;const mine=seqShots().filter(x=>x.light===L);
      const sub=`Lighting plot${k.nat?' · natural light':''}${k.turn?' · turnaround':''}${mine.length?' · '+mine.map(x=>esc(shotNm(x))).join(', '):''}`;
      return `<section class="prpage ${land?'landscape':'portrait'} ${bw?'bw':''} sqpr">${head(`${esc(PROD.title)} · Light ID ${esc(L)}`,sub,k.note?`Notes: ${esc(k.note)}`:'')}<div class="sqplot ${land?'l':'p'}"><img src="${GroveImg.src(k.img)}" alt="Lighting plot, Light ID ${esc(L)}"></div></section>`}).join('')}
  // ---- Scene Totals: landscape (many columns), same numbers as the Scene Totals page
  function totRep(){const {rows,T}=sceneTotData();const K=['Sc.','Slugline'].concat(totCols.map(c=>c[1])).concat(['Sequenced','Schedule est.','Difference','Shot on','Not sched.']);
    const W=[4,13].concat(totCols.map(c=>c[0]==='turn'?8:6.2)).concat([6.8,6.8,6.8,8,6.2]);const sw=W.reduce((a,b)=>a+b,0);
    let b=rows.map(r=>`<tr><td><b>${esc(r.sc)}</b></td><td>${slug(r.s)}</td>${totCols.map(([k])=>`<td class="r">${r[k]||0}</td>`).join('')}<td class="r"><b>${r.t!=null?hm(r.t):'—'}</b></td><td class="r">${r.sch!=null?hm(r.sch):'—'}</td><td class="r"><b>${totDiff(r)}</b></td><td>${r.days.length?r.days.map(d=>'Day '+d).join(', '):'Not scheduled'}</td><td class="r">${r.un}</td></tr>`).join('');
    if(rows.length)b+=`<tr class="sqtot"><td colspan="2"><b>Total</b></td>${totCols.map(([k])=>`<td class="r"><b>${T[k]}</b></td>`).join('')}<td class="r"><b>${hm(T.t)}</b></td><td class="r"><b>${hm(T.sch)}</b></td><td></td><td></td><td class="r"><b>${T.un}</b></td></tr>`;
    return head(`${esc(PROD.title)} · Scene Totals`,'Sequenced time and the Schedule’s estimate, per scene (hh:mm)')+`<table class="sqpt sqtotp"><colgroup>${W.map(w=>`<col style="width:${(w/sw*100).toFixed(2)}%">`).join('')}</colgroup><thead><tr>${K.map((k,i)=>`<th${i>1&&i!==K.length-2?' class="r"':''}>${k}</th>`).join('')}</tr></thead><tbody>${b||`<tr><td colspan="${K.length}">No shots yet.</td></tr>`}</tbody></table>`}
  function pagesSrc(){const c=cfg(),w=wmCfgB();const sel=REP.filter(r=>c.sel.includes(r[0]));const bw=!!w.bw;
    const seal=w.seal==='open'?(bw?'wm_open_bw.png':'wm_open.png'):(bw?'wm_closed_bw_r11.png':'wm_closed_r11.png');
    let h='';sel.forEach((r,i)=>{const ori=r[0]==='days'?c.dayOri:r[0]==='lp'?c.lpOri:r[0]==='tot'?'landscape':'portrait';let body=r[0]==='days'?daysRep():r[0]==='lined'?linedRep():r[0]==='tot'?totRep():lpRep();
      if(i===0&&(w.seal==='stamp'||w.seal==='open'))body=body.replace('<div class="dsh sqph">',`<div class="dsh sqph"><img class="prseal" src="${seal}">`);
      h+=`<section class="prpage ${ori} ${bw?'bw':''} sqpr">${body}</section>`;if(r[0]==='lp'&&c.plots)h+=plotSecs(bw)});
    const d=new Date(),date=`${d.getMonth()+1}/${d.getDate()}/${String(d.getFullYear()).slice(2)}`;
    const label=sel.length>1?'Sequencer':(sel[0]||['',''])[1];
    const file=groveFile(label,sel.length===1&&sel[0][0]==='days'?pDays():null,ver());
    return {h,sel,file,opt:{bw,prep:w.prep&&w.name?`Prepared for ${esc(w.name)} · ${date} · CF`:'',light:w.seal==='pages'?(bw?'wm_closed_bw_r14.png':'wm_closed_r14.png'):''}}}

  // ---- the page
  let zoom=0.6;
  window.seqPrintHTML=function(){const c=cfg(),w=wmCfgB(),ks=seqDays();const {sel,file}=pagesSrc();
    const days=ks.length?`<div class="f"><label>Days</label><span style="display:flex;gap:6px;align-items:center"><select onchange="SEQ.pr.from=+this.value;render()">${ks.map(k=>`<option value="${k}" ${k===(pDays()[0])?'selected':''}>Day ${k}</option>`).join('')}</select> to <select onchange="SEQ.pr.to=+this.value;render()">${ks.map(k=>`<option value="${k}" ${k===pDays().at(-1)?'selected':''}>Day ${k}</option>`).join('')}</select></span></div>`:'<div class="why">No day has shots in its shooting order yet.</div>';
    const ori=(k)=>`<select onchange="SEQ.pr.${k}=this.value;render()"><option value="portrait" ${c[k]!=='landscape'?'selected':''}>Portrait</option><option value="landscape" ${c[k]==='landscape'?'selected':''}>Landscape</option></select>`;
    return `<div class="ph1"><h1>Printouts</h1></div><div class="prwrap"><div class="prctl">
    <div class="sec"><h3>Reports</h3>${REP.map(([k,n])=>`<div class="prr ${c.sel.includes(k)?'on':''}"><label><input type="checkbox" ${c.sel.includes(k)?'checked':''} onchange="sqPrTog('${k}',this.checked)"> ${n}</label></div>`).join('')}</div>
    ${c.sel.includes('days')?`<div class="sec"><h3>Shotlist Sequence</h3>${days}
      <div class="f"><label>Order</label><select onchange="SEQ.pr.order=this.value;render()"><option value="shoot" ${c.order==='shoot'?'selected':''}>Shooting order, each day</option><option value="story" ${c.order==='story'?'selected':''}>Story order, each day</option><option value="storyall" ${c.order==='storyall'?'selected':''}>Story order, all days in one list</option></select></div>
      <div class="f"><label>Page</label>${ori('dayOri')}</div>
      <label class="chk"><input type="checkbox" ${c.dn?'checked':''} onchange="SEQ.pr.dn=this.checked;render()"> Dept. (key department item)</label></div>`:''}
    ${c.sel.includes('lp')?`<div class="sec"><h3>Lighting Plan</h3><div class="f"><label>Order</label><select onchange="SEQ.pr.lpOrd=this.value;render()"><option value="story" ${c.lpOrd!=='shoot'?'selected':''}>Story order</option><option value="shoot" ${c.lpOrd==='shoot'?'selected':''}>Shooting order</option></select></div>${c.lpOrd==='shoot'&&!c.sel.includes('days')?days:''}<div class="f"><label>Page</label>${ori('lpOri')}</div>
      <label class="chk"><input type="checkbox" ${c.plots?'checked':''} onchange="SEQ.pr.plots=this.checked;render()"> Lighting plots after the plan</label>
      <label class="chk"><input type="checkbox" ${SEQ.pwrPrint?'checked':''} onchange="SEQ.pwrPrint=this.checked;render()"> Power</label></div>`:''}
    <div class="sec"><div class="f"><label>Version</label><input value="${esc(c.ver||'')}" placeholder="e.g. v2" onchange="SEQ.pr.ver=this.value.trim();render()"></div></div>
    <div class="sec"><h3>Watermark</h3><div class="f"><label>Seal</label><select onchange="const w=wmCfgB();w.seal=this.value;wmSave(w);render()">${[['off','Off'],['stamp','Stamp · closed can'],['open','Stamp · open can'],['pages','Light seal across every page']].map(([k,l])=>`<option value="${k}" ${w.seal===k?'selected':''}>${l}</option>`).join('')}</select></div>
      <label class="chk"><input type="checkbox" ${w.prep?'checked':''} onchange="const w=wmCfgB();w.prep=this.checked;wmSave(w);render()"> “Prepared for … · date · CF”</label>
      ${w.prep?`<div class="f"><label>Name</label><input value="${esc(w.name)}" placeholder="Who it’s for" onchange="const w=wmCfgB();w.name=this.value;wmSave(w);render()"></div>`:''}
      <label class="chk"><input type="checkbox" ${w.bw?'checked':''} onchange="const w=wmCfgB();w.bw=this.checked;wmSave(w);render()"> Printing in black and white</label><label class="chk"><input type="checkbox" ${w.mark===false?'':'checked'} onchange="const w=wmCfgB();w.mark=this.checked;wmSave(w);render()"> Clementine Films • The Grove</label></div>
    <div class="sec prgo"><div class="why">File: <b>${esc(file)}.pdf</b></div><button class="btn or" ${sel.length?'':'disabled'} onclick="GrovePrint.print(sqPrSrc)">Print or save as PDF</button></div></div>
    <div class="prprev"><div class="przoom"><span id="prCount" style="margin-right:auto"></span><button class="lnk" onclick="sqPrZoom(-.1)">−</button><span id="sqZl">${Math.round(zoom*100)}%</span><button class="lnk" onclick="sqPrZoom(.1)">+</button></div><div class="prpages" id="sqPages" style="--z:${zoom}">${sel.length?'':'<div class="hempty">Tick a report to see it here.</div>'}</div></div></div>`};
  window.sqPrSrc=pagesSrc;
  window.sqPrTog=(k,on)=>{const c=cfg();c.sel=on?REP.map(r=>r[0]).filter(x=>x===k||c.sel.includes(x)):c.sel.filter(x=>x!==k);render()};
  window.sqPrZoom=dz=>{zoom=Math.round(Math.min(1,Math.max(.35,zoom+dz))*100)/100;const e=document.getElementById('sqPages');if(e)e.style.setProperty('--z',zoom);const l=document.getElementById('sqZl');if(l)l.textContent=Math.round(zoom*100)+'%'};

  const css=`
.sqph{position:relative}.sqph .prseal{position:absolute;right:0;bottom:4px;width:.5in;opacity:.85}.sqph:has(.prseal)>div:last-child{margin-right:.65in}.sqph:has(.prseal){min-height:.45in}
.sqinfo{font:700 9.5px Lato,sans-serif;margin:-4px 0 8px}
.sqpt{width:100%;border-collapse:collapse;font:10px/1.3 Lato,sans-serif;color:#000}
.sqpt th{white-space:normal;overflow-wrap:break-word;background:#2e3a44;color:#fff;font:900 8.5px Lato,sans-serif;letter-spacing:.5px;text-transform:uppercase;text-align:left;padding:4px 5px;vertical-align:bottom}
.sqpt td{font-size:inherit;border-bottom:1px solid #9a9488;padding:4px 5px;vertical-align:middle;white-space:normal;overflow-wrap:break-word}.sqpt{table-layout:fixed}.sqpt.sqtotp th{letter-spacing:0;white-space:normal!important;overflow-wrap:normal;word-break:normal}.sqpt tr.sqtot td{border-top:1.5px solid #000;border-bottom:0}.sqpt th .sub{display:block;margin-top:2px;font-weight:700;text-transform:none;letter-spacing:0}.sqpt .r{text-align:right;white-space:nowrap}
.sqpt.port{font-size:9px}.sqpt.port td.k{font-weight:900}.sqpt td.r b,.sqpt td b{font-weight:900}.sqpt.port td.ds{font-size:9.5px}.sqpt td.lt2 .sqtn{color:#bd5103;vertical-align:middle;margin-left:3px;display:inline-block}.sqpt td.lt2{white-space:nowrap}.sqpt.port td.n{width:.25in;font-weight:900}.sqpt.port td.sh{width:1.3in}.sqpt.port td.sh b{font-size:12px}.sqpt.port td.sh div{font-size:9px}
.sqpt.port td.cam{width:1.25in;font-weight:900}.sqpt.port td.sqplt{width:.45in;text-align:center}.sqpt.port td.ds{font-size:10.5px}
.sqpt .cs{margin-top:3px}.sqpt .dn{margin-top:3px;font-size:9.5px}.sqpt .sqtn{font:900 8px Lato,sans-serif;color:#bd5103;margin-top:2px}
.sqpt tr.sqban td{background:#e9e2d4;font:900 10px Lato,sans-serif;letter-spacing:.5px;text-align:left}.sqpt tr.sqban td.r{text-align:right}.sqpt tr.sqban.prep td{background:#111;color:#fff}.sqpt tr.sqsch td{font-size:10.5px;padding:5px 6px;border-bottom:1.5px solid #111}
.sqpt.land{font-size:9px;table-layout:fixed}.sqpt.land td,.sqpt.land th{white-space:normal;overflow-wrap:break-word;padding:4px 3px}.sqpt.land td.r,.sqpt.land th.r{white-space:nowrap}.sqpt.land td.k{font-weight:900}.sqpt.land th{font-size:7.5px}
.sqlid{display:inline-block;min-width:18px;text-align:center;border:1.5px solid #111;font:900 10px/16px Lato,sans-serif;padding:0 3px;background:#fff}.sqlid.nat{background:#f6d36b}.sqlid.big{font-size:16px;line-height:26px;min-width:30px}
.sqpr tr{break-inside:avoid}
.sqnone{font-size:11px}.sqplot{display:flex;justify-content:center;align-items:center}.sqplot img{max-width:100%;object-fit:contain;border:1px solid #111}.sqplot.l img{max-height:6.4in}.sqplot.p img{max-height:8.9in}
.sqpr .lnd.pr{margin:4px 0 10px}
.sqpt.key{margin-top:10px}
.sqlpb{border:1px solid #111;margin:0 0 10px;padding:0}.sqlph{display:flex;gap:14px;padding:8px 10px;align-items:flex-start}
.sqlph .id{width:1in;flex:none}.sqlph .idr{display:flex;align-items:center;gap:6px}.sqlph .arr{color:#bd5103;display:inline-flex}.sqlph .sqtn{font:900 9px Lato,sans-serif;color:#bd5103;margin-top:4px}.sqlph .sqtn.nt{color:#000}
.sqlph .sc{flex:1;font-size:10.5px;line-height:1.45}.sqlph .nt2,.sqpws .nt2{margin-top:4px;font-size:10.5px}
.sqlph .lpi{width:2.3in;max-height:1.7in;object-fit:contain;border:1px solid #111;flex:none;background:#fff}
.sqpt.lpt th{background:#fff;color:#000;border-top:1px solid #111;border-bottom:1.5px solid #111}.sqpt.lpt tr:last-child td{border-bottom:0}
h3.sqpw{font:600 16px "EB Garamond",serif;margin:14px 0 6px;border-bottom:1.5px solid #111}
.sqpws{border:1px solid #111;margin:0 0 10px}.sqpws .hd{padding:6px 8px;font-size:11px}.sqpws .bar{display:inline-block;width:1.2in;height:8px;border:1px solid #111;vertical-align:middle;margin-right:6px}.sqpws .bar span{display:block;height:100%}
.sqpws .over{color:#c0392b}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const _r=render;render=function(){_r();if(typeof PROD==='undefined'||!PROD||page!=='Printouts'||!(window.GroveBoard&&GroveBoard.tool&&GroveBoard.tool()==='seq'))return;
    main.innerHTML=seqPrintHTML();panel.classList.remove('open');const e=document.getElementById('sqPages');if(e&&cfg().sel.length)GrovePrint.preview(e,pagesSrc)};
  // the Wrap Book asks for one report with its own settings; the person's own print settings are put back
  window.GroveSeqPrint={srcFor(o){const keep=SEQ.pr;SEQ.pr=Object.assign({},keep||{},{from:null,to:null,ver:''},o);try{return pagesSrc()}finally{SEQ.pr=keep}},has(){return seqDays().length>0}};
})();
