/* The Grove · Cover set (Schedule). Agreed Dec 13 (producing books digest, item 1).
   Optional per day, only on days with an EXT scene. Nothing shows unless set: no column, no badge, no warning when empty.
   DAYS[d].cover = [{sc, d0}]  (d0 = the later day the scene sat on when picked)
   - The day panel (click the day's black header) has one "Cover set" line. Picking lists INT scenes from LATER days,
     ranked only on facts the Board has: cast already called that day / available, same location that day / location
     available, no time-of-day rule broken. Never assigned for her.
   - "Swap to cover set" swaps the day's EXT scenes with the cover scenes through the normal day move, so the Sequencer
     gets its usual Accept · Deny · Ignore · Review card.
   - Mark: thin orange umbrella outline at the right end of the day header. Hover names the scenes; click opens the panel.
   - A cover scene removed, moved or omitted simply drops off (no lingering marks). */
(function(){
  'use strict';
  const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const css=`
.cvmk{margin-left:auto;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;cursor:pointer;flex:0 0 auto}
.cvmk svg{display:block}.cvmk:hover svg{stroke-width:2.2}
.cv-ln{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.cv-ln .lb{font:900 11px Lato,sans-serif;text-transform:capitalize;color:#111;flex:0 0 auto}
.cv-ln .v{flex:1;min-width:0;font-size:13px;color:#111}
.cv-sc{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #eee5d6;font-size:13px;color:#111}
.cv-sc:last-child{border-bottom:0}.cv-sc>span{flex:1;min-width:0}
.cv-x{background:none;border:0;color:#111;font-size:14px;cursor:pointer;padding:0 4px}
.cv-a{background:none;border:0;padding:0;color:#bd5103;font:900 12.5px Lato,sans-serif;cursor:pointer}
.cv-go{margin-top:10px;display:flex;gap:10px;align-items:center}
.cv-pk{margin-top:8px;border:1px solid #d9d2c4;background:#fff;max-height:340px;overflow:auto}
.cv-pk label{display:flex;gap:9px;align-items:flex-start;padding:8px 10px;border-bottom:1px solid #eee5d6;cursor:pointer;color:#111}
.cv-pk label:last-child{border-bottom:0}.cv-pk input{margin-top:2px}
.cv-pk .t{font-size:13px;font-weight:700}.cv-pk .f{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px}
.cv-tg{font:900 10px Lato,sans-serif;letter-spacing:.3px;padding:1px 5px;border:1px solid #111;color:#111;background:#fff}
.cv-tg.ok{border-color:#2f6b34;color:#2f6b34}.cv-tg.no{border-color:#b3261e;color:#b3261e}
.cv-none{padding:10px;font-size:13px;color:#111}
@media (max-width:700px){.dhin>*{order:2}.dhin>.t,.dhin>.dt{order:0}.dhin>.cvmk{order:1;margin-left:4px;margin-right:auto}.dhin>.dt{margin-right:0!important}}
@media print{.cvmk{display:none!important}}`;
  function ensure(){if(document.getElementById('cvCss'))return;const s=document.createElement('style');s.id='cvCss';s.textContent=css;document.head.appendChild(s)}
  const isExt=s=>/EXT/i.test(String((s||{}).ie||''));
  const isInt=s=>{const ie=String((s||{}).ie||'');return /^INT/i.test(ie)&&!/EXT/i.test(ie)};
  const strips=(B,d)=>((B||BOARD)[d]||[]).filter(r=>r.t==='STRIP'&&S[r.sc]).map(r=>r.sc);
  const slug=sc=>{const s=S[sc]||{};return `${s.ie?s.ie+'. ':''}${s.set||''}`.trim()};
  const hasExt=d=>strips(BOARD,d).some(sc=>isExt(S[sc]));

  // the day's cover set, with anything no longer valid dropped (kept in the saved day, so nothing lingers)
  function coverOf(d){const D=DAYS[d];if(!D||!D.cover)return [];
    let L=(D.cover||[]).filter(x=>x&&S[x.sc]&&isInt(S[x.sc])&&dayOf(BOARD,x.sc)===x.d0&&x.d0>+d);
    if(!hasExt(d))L=[];
    if(L.length!==D.cover.length){if(L.length)D.cover=L;else delete D.cover}
    return L}

  const UMB=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#bd5103" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12.5a9.5 9.5 0 0 1 19 0c-1.1-1.1-2.3-1.6-3.2-1.6s-2.1.5-3.2 1.6c-1.1-1.1-2.2-1.6-3.1-1.6s-2 .5-3.1 1.6c-1.1-1.1-2.3-1.6-3.2-1.6s-2.1.5-3.2 1.6z"/><path d="M12 12.4v6.6a2 2 0 0 1-4 0"/><path d="M12 3v-.6"/></svg>`;
  window.coverMark=function(d){const L=coverOf(d);if(!L.length)return '';ensure();
    const t='Cover set · '+L.map(x=>`Sc ${x.sc} ${slug(x.sc)}`).join(', ');
    return `<span class="cvmk" title="${esc(t)}" aria-label="${esc(t)}" onclick="event.stopPropagation();coverOpen(${d})">${UMB}</span>`};
  // the call sheet's line ("Cover set: Sc 12 · INT. KITCHEN")
  window.coverLine=function(d){const L=coverOf(d);return L.length?'Cover set: '+L.map(x=>`Sc ${x.sc} · ${slug(x.sc)}`).join(', '):''};

  let pickFor=null;   // the day whose picker is open
  window.coverOpen=function(d){pickFor=null;pickDay(d);setTimeout(()=>{const e=document.getElementById('cvSec');if(e)e.scrollIntoView({block:'nearest'})},60)};

  // candidates: INT scenes on later days, ranked on what the Board knows
  function trialFails(d,sc){const ext=strips(BOARD,d).filter(x=>isExt(S[x]));const from=dayOf(BOARD,sc);if(from==null)return [];
    const B=clone(BOARD);const iE=B[d].findIndex(r=>r.t==='STRIP'&&r.sc==ext[0]);const iC=B[from].findIndex(r=>r.t==='STRIP'&&r.sc==sc);
    const cItem=B[from].splice(iC,1)[0];const eItems=[];for(const x of ext){const k=B[d].findIndex(r=>r.t==='STRIP'&&r.sc==x);eItems.push(B[d].splice(k,1)[0])}
    B[d].splice(Math.min(iE,B[d].length),0,cItem);B[from].splice(Math.min(iC,B[from].length),0,...eItems);
    const keep=window._E;let E;try{E=evaluate(B)}catch(x){return []}finally{window._E=keep}
    const mine=x=>String(x)===String(sc)||ext.map(String).includes(String(x));
    return (E.res||[]).filter(r=>r.st==='FAIL'&&((r.rule&&(r.rule.type==='Scene during'||r.rule.type==='Scene between'||r.rule.type==='Scene on day')&&mine(r.rule.subj))||(r.k==='light'&&r.sc!=null&&mine(r.sc))))}
  // SH27: each candidate's trial run is a whole check of the Board; worked out once per Board, rules and days, not on every click
  let TF={key:null,m:{}};
  function trialMemo(d,sc){const key=JSON.stringify([BOARD,RULES,Object.keys(DAYS).map(k=>[k,DAYS[k].iso,DAYS[k].call]),Object.keys(S).map(k=>[k,S[k].rl,S[k].dn,S[k].ie,S[k].loc])]);
    if(TF.key!==key)TF={key,m:{}};const id=d+'|'+sc;if(!(id in TF.m))TF.m[id]=trialFails(d,sc).length;return TF.m[id]}
  function cands(d){const D=DAYS[d]||{};const iso=D.iso||'';const here=strips(BOARD,d);const castHere=new Set(here.flatMap(x=>(S[x].cast||[]).map(Number)));
    const locHere=new Set(here.map(x=>S[x].loc).filter(Boolean));const out=[];
    for(const k of Object.keys(BOARD).map(Number).filter(k=>k>+d&&DAYS[k]).sort((a,b)=>a-b))for(const sc of strips(BOARD,k)){const s=S[sc];if(!isInt(s))continue;
      const cast=(s.cast||[]).map(Number);const off=cast.filter(c=>CAST[c]&&(((CAST[c].off||[]).map(Number).includes(+d))||(window.avOn&&iso&&avOn(CAST[c].av,iso))));
      const called=cast.length>0&&cast.every(c=>castHere.has(c));const sameLoc=!!s.loc&&locHere.has(s.loc);
      const locOut=!!s.loc&&!sameLoc&&window.avOn&&iso&&LOCS&&LOCS[s.loc]&&avOn(LOCS[s.loc].av,iso);
      const tf=trialMemo(d,sc);
      const score=(off.length?-100:0)+(locOut?-100:0)+(tf?-100:0)+(called?3:cast.length?1:2)+(sameLoc?3:s.loc?1:0);
      out.push({sc,k,s,off,called,sameLoc,locOut:!!locOut,tf,score})}
    return out.sort((a,b)=>b.score-a.score||a.k-b.k||String(a.sc).localeCompare(String(b.sc),undefined,{numeric:true}))}

  function section(d){if(!hasExt(d))return '';ensure();const L=coverOf(d);
    let h=`<div class="sec" id="cvSec"><div class="cv-ln"><span class="lb">Cover set</span><span class="v">${L.length?'':'None'}</span>${pickFor===d?`<button class="cv-a" onclick="coverPick(null)">Done</button>`:`<button class="cv-a" onclick="coverPick(${d})">${L.length?'Change':'Pick scenes'}</button>`}</div>`;
    if(L.length){h+=`<div style="margin-top:4px">${L.map(x=>`<div class="cv-sc"><span><b>Sc ${esc(x.sc)}</b> · ${esc(slug(x.sc))} · Day ${x.d0}</span><button class="cv-x" title="Remove" aria-label="Remove Sc ${esc(x.sc)}" onclick="coverDrop(${d},${JSON.stringify(String(x.sc)).replace(/"/g,'&quot;')})">✕</button></div>`).join('')}</div>`;
      if(pickFor!==d)h+=`<div class="cv-go"><button class="btn or" onclick="coverSwap(${d})">Swap to cover set</button></div>`}
    if(pickFor===d){const C=cands(d);const on=new Set(L.map(x=>String(x.sc)));
      h+=`<div class="cv-pk">${C.length?C.map(c=>{const tg=[];if(c.called)tg.push(['ok','Cast already called']);else if(c.off.length)tg.push(['no',c.off.map(n=>(CAST[n]&&CAST[n].ch)||('Cast #'+n)).join(', ')+' unavailable']);else if((c.s.cast||[]).length)tg.push(['','Cast available']);
          if(c.sameLoc)tg.push(['ok','Same location']);else if(c.locOut)tg.push(['no','Location unavailable']);else if(c.s.loc)tg.push(['',c.s.loc]);
          if(c.tf)tg.push(['no','Breaks a time rule']);
          return `<label><input type="checkbox" ${on.has(String(c.sc))?'checked':''} onchange="coverTog(${d},${JSON.stringify(String(c.sc)).replace(/"/g,'&quot;')},${c.k},this.checked)"><div><div class="t">Sc ${esc(c.sc)} · ${esc(slug(c.sc))} · Day ${c.k}</div><div class="f">${tg.map(([k,t])=>`<span class="cv-tg ${k}">${esc(t)}</span>`).join('')}</div></div></label>`}).join(''):'<div class="cv-none">No INT scenes on later days.</div>'}</div>`}
    return h+'</div>'}

  window.coverPick=function(d){pickFor=d;render();setTimeout(()=>{const e=document.getElementById('cvSec');if(e)e.scrollIntoView({block:'nearest'})},40)};
  window.coverTog=function(d,sc,k,on){const D=DAYS[d];if(!D)return;let L=(D.cover||[]).filter(x=>String(x.sc)!==String(sc));if(on&&S[sc])L.push({sc:String(sc),d0:+k});
    L.sort((a,b)=>a.d0-b.d0||String(a.sc).localeCompare(String(b.sc),undefined,{numeric:true}));if(L.length)D.cover=L;else delete D.cover;render()};
  window.coverDrop=function(d,sc){const D=DAYS[d];if(!D||!D.cover)return;D.cover=D.cover.filter(x=>String(x.sc)!==String(sc));if(!D.cover.length)delete D.cover;render()};
  // the day's EXT scenes go where the (first) cover scene sat; the cover scenes take the EXT scenes' place on this day
  window.coverSwap=function(d){const L=coverOf(d);const ext=strips(BOARD,d).filter(x=>isExt(S[x]));if(!L.length||!ext.length)return;
    const cov=L.map(x=>x.sc);const cd=L[0].d0;const ci=BOARD[cd].findIndex(r=>r.t==='STRIP'&&r.sc==cov[0]);const ei=BOARD[d].findIndex(r=>r.t==='STRIP'&&r.sc==ext[0]);
    moveMany(ext,cd,null,ci);
    const ei2=Math.min(ei,BOARD[d].length);moveMany(cov,d,null,ei2);
    delete DAYS[d].cover;pickFor=null;render();
    toast(`Day ${d} now shoots the cover set. The EXT scene${ext.length===1?'':'s'} moved to Day ${cd}. ⌘Z undoes it.`)};

  // hook the day panel: the Cover set line sits after "This day"
  {const _dp=dayPanel;dayPanel=function(E,d){let h=_dp(E,d);if(pickFor!=null&&pickFor!==d)pickFor=null;const s=section(d);if(!s)return h;
    const at=h.indexOf('<div class="sec"><h3>Issues On This Day</h3>');return at>=0?h.slice(0,at)+s+h.slice(at):h+s}}
  window.GroveCover={coverOf,cands};
})();
