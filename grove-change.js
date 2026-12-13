/* The Grove · one change card, everywhere.
   Every change that waits for a decision (a Schedule move the Sequencer hasn't taken, a scene moved in Locations, a call
   sheet time overlapped by the row before it, anything changed since a call sheet was sent) is drawn by card():
     header   SOURCE · WHAT · who, when
     title    the change itself
     rows     what it does, grouped by tool (Sequencer, Timing, Cast, Call Sheets, Travel, Schedule…)
     buttons  the decision
   A decided card is simply not drawn again: nothing stays marked.
   effects() works out those rows by trying the change on a copy of the Schedule and Sequencer data (sandbox), so the
   card says what will happen before anyone decides. */
(function(){
  'use strict';
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const css=`
.gc{background:#fff;border:1.5px solid #111;font:400 13px Lato,sans-serif;color:#111;margin:0 0 14px}
.gc .gc-h{padding:12px 16px 10px;border-bottom:1px solid #ddd6c9}
.gc .gc-k{font:900 11px Lato,sans-serif;letter-spacing:.06em}
.gc .gc-t{font-weight:900;font-size:15px;margin-top:3px}
.gc .gc-r{display:grid;grid-template-columns:96px 1fr;gap:10px;padding:10px 16px;border-bottom:1px solid #ddd6c9}
.gc .gc-r>span{font:900 11px Lato,sans-serif;letter-spacing:.06em;padding-top:2px}
.gc .gc-r>div>div{line-height:1.5}
.gc .gc-r.gc-r1{grid-template-columns:1fr}
.gc .gc-b{display:flex;gap:8px;flex-wrap:wrap;padding:12px 16px}
.gc .gc-b button{font:700 12.5px Lato,sans-serif;padding:6px 13px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer}
.gc .gc-b button.p{background:#bd5103;border-color:#bd5103;color:#fff;font-weight:900}
.gc .gc-b button:disabled{opacity:.5;cursor:default}
.gc .hot{color:#bd5103;font-weight:900}
.gc.lift{box-shadow:8px 8px 0 #111}
.gc-list{background:#fff;border:1.5px solid #111;margin:0 0 14px}
.gc-list>.gc-k{display:block;padding:12px 16px 4px;color:#bd5103;font:900 11px Lato,sans-serif;letter-spacing:.06em}
.gc-list .gc{border:0;border-top:1px solid #ddd6c9;margin:0}
.gc-list .gc:first-of-type{border-top:0}
.gc-list .gc .gc-h{border-bottom:0;padding-bottom:4px}
.gc-list .gc .gc-r{border-bottom:0;padding-top:4px;padding-bottom:4px}
#gcModal{position:fixed;inset:0;z-index:80;background:rgba(22,22,22,.35);display:flex;align-items:flex-start;justify-content:center;padding-top:9vh;overflow:auto}
#gcModal .gc{width:560px;max-width:calc(100vw - 40px)}
@media print{.gc,.gc-list,#gcModal{display:none!important}}`;
  function ensure(){if(document.getElementById('gcCss'))return;const s=document.createElement('style');s.id='gcCss';s.textContent=css;document.head.appendChild(s)}

  // header + title + grouped rows + buttons. Lines and the title are HTML the caller has already escaped.
  function card(o){ensure();const rows=(o.rows||[]).filter(r=>r&&r[1]&&r[1].length);
    const b=(o.btns||[]).filter(Boolean).map(x=>`<button type="button" class="${x.p?'p':''}" ${x.on?`onclick="${e(x.on)}"`:''} ${x.attrs||''} ${x.dis?'disabled':''}>${e(x.l)}</button>`).join('');
    return `<div class="gc ${o.cls||''}" ${o.id?`id="${e(o.id)}"`:''}><div class="gc-h"><div class="gc-k">${e([o.src,o.who].filter(Boolean).join(' · '))}</div>${o.title?`<div class="gc-t">${o.title}</div>`:''}</div>`
      +rows.map(([g,L])=>g?`<div class="gc-r"><span>${e(g)}</span><div>${L.map(l=>`<div>${l}</div>`).join('')}</div></div>`:`<div class="gc-r gc-r1"><div>${L.map(l=>`<div>${l}</div>`).join('')}</div></div>`).join('')
      +(b?`<div class="gc-b">${b}</div>`:'')+`</div>`}
  // several cards under one heading (e.g. CHANGED SINCE SENT · 3)
  function list(head,cards){ensure();if(!cards.length)return '';return `<div class="gc-list"><span class="gc-k">${e(head)}</span>${cards.join('')}</div>`}
  function modal(html){ensure();close();const m=document.createElement('div');m.id='gcModal';m.innerHTML=html;document.body.appendChild(m);
    const first=m.querySelector('.gc-b button');if(first)first.focus();
    m.addEventListener('keydown',ev=>{if(ev.key==='Escape'){const c=m.querySelector('[data-cancel]');if(c)c.click()}})}
  function close(){const m=document.getElementById('gcModal');if(m)m.remove()}
  // "9:52 PM" today, "Fri 9:52 PM" this week, "Jan 13" otherwise
  function when(t){if(!t)return '';const d=new Date(t),n=new Date();const tm=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
    if(d.toDateString()===n.toDateString())return tm;if(n-d<6*864e5)return d.toLocaleDateString('en-US',{weekday:'short'})+' '+tm;return d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}
  const short=n=>{const p=String(n||'').trim().split(/\s+/);return p.length>1?p[0]+' '+p[p.length-1][0]+'.':p[0]||''};

  // ---------- trying a change on a copy of the Schedule and Sequencer data
  // fn works on a detached copy: the open data can share objects with the saved records, so changing it in place
  // would leak the tried change into them (a waiting Schedule move was silently put back when its card was drawn)
  function sandbox(fn){const keep=dataSnap(),u=undoBusy,E0=window._E,sel=[selSc,selDay,selB];undoBusy=true;
    try{setData(JSON.parse(keep));return fn()}finally{setData(JSON.parse(keep));undoBusy=u;window._E=E0;[selSc,selDay,selB]=sel}}
  const seqd=d=>!!(SEQ.days&&SEQ.days[d]&&(SEQ.days[d].rows||[]).some(r=>r.t!=='BAN'));
  // what the cards compare, for the days a change touches
  function metrics(ds){applyCal();const E=evaluate(BOARD);window._E=E;const out={end:{},call:{},code:{},rel:{},turns:{},sent:{},late:{},has:{}};
    let dood=[];try{dood=doodRows(E,'Cast').items||[]}catch(x){}
    const ct=castTimes(E.L);
    for(const d of ds){if(d==null||d==='bone'||!E.L[d])continue;out.has[d]=true;
      out.sq=out.sq||{};out.bend=out.bend||{};out.bcall=out.bcall||{};out.bend[d]=E.L[d].wrap;out.bcall[d]=E.L[d].call;
      if(seqd(d)){out.sq[d]=true;try{const C=seqCalc(d);out.end[d]=C.end;out.call[d]=C.call;out.turns[d]=C.turns}catch(x){}}
      else{out.end[d]=E.L[d].wrap;out.call[d]=E.L[d].call;out.turns[d]=null}
      out.code[d]={};for(const it of dood){const c=(it.code[d]||'').split('/')[0].replace(/^P/,'').replace(/D$/,'');if(c)out.code[d][it.ck]=c}
      out.rel[d]={};for(const k in ct[d]||{})out.rel[d][k]=ct[d][k].last;
      if(window.GroveCall)try{out.sent[d]=GroveCall.sentImpact(d)}catch(x){out.sent[d]=null}
      if(window.GroveTravel)try{const F=GroveTravel.facts(+d);if(F.plan.veh.length||Object.keys(F.plan.ppl).length)out.late[d]=GroveTravel.compute(F).late.length}catch(x){}}
    return out}
  // the rows of a card: what changes between two states, day by day
  function effects(A,B,ds,seqLines){const rows=[];ds=[...new Set(ds.filter(d=>d!=null&&d!=='bone').map(String))].sort((a,b)=>a-b);
    const sq=(seqLines||[]).slice();
    for(const d of ds){const a=A.turns[d],b=B.turns[d];if(a!=null&&b!=null&&a!==b)sq.push(b<a?`Day ${d} skips ${a-b===1?'a turnaround':(a-b)+' turnarounds'}`:`Day ${d} adds ${b-a===1?'a turnaround':(b-a)+' turnarounds'}`)}
    rows.push(['SEQUENCER',sq]);
    for(const d of ds)if(B.sq&&B.sq[d]&&!(A.sq&&A.sq[d])&&B.bend[d]!=null){B.end[d]=B.bend[d];B.call[d]=B.bcall[d];B.turns[d]=null}
    const tm=[];for(const d of ds){const a=A.end[d],b=B.end[d];if(b==null){if(a!=null)tm.push(`Day ${d} has nothing left to shoot`);continue}if(a!=null&&Math.round(a)===Math.round(b))continue;
      const over=B.call[d]!=null&&b-B.call[d]>P.maxDay*60;
      tm.push(`Day ${d} ends ${over?`<span class="hot">${e(clock(b))} · over the ${P.maxDay}-hour day</span>`:`<b>${e(clock(b))}</b>`}${a!=null?` (was ${e(clock(a))})`:''}`)}
    rows.push(['TIMING',tm]);
    const cs=[];const keys=new Set();ds.forEach(d=>{Object.keys(A.code[d]||{}).forEach(k=>keys.add(k));Object.keys(B.code[d]||{}).forEach(k=>keys.add(k))});
    for(const k of [...keys].sort((x,y)=>x-y)){const nm=castName((CAST[k]||{}).ch||('Cast #'+k));const ch=[];
      for(const d of ds){const a=(A.code[d]||{})[k]||'',b=(B.code[d]||{})[k]||'';if(a!==b)ch.push(`Day ${d} ${a?`<b>${a}</b> → `:''}<b>${b||'off'}</b>`)}
      if(ch.length)cs.push(`${e(nm)}: ${ch.join(', ')}`);
      for(const d of ds){const a=(A.rel[d]||{})[k],b=(B.rel[d]||{})[k];if(a!=null&&b!=null&&Math.round(a)!==Math.round(b))cs.push(`${e(nm)}’s Day ${d} release ${e(clock(a+P.release))} → <b>${e(clock(b+P.release))}</b>`)}}
    rows.push(['CAST',cs]);
    const sh=[];for(const d of ds){const s=B.sent[d];if(!s)continue;if(!s.sent){if(B.has[d])sh.push(`Day ${d} · not sent yet`);continue}if(s.changed)sh.push(`Day ${d} · ${s.changed} sent sheet${s.changed===1?'':'s'} change`)}
    rows.push(['CALL SHEETS',sh]);
    const tv=[];for(const d of ds){const b=B.late[d];if(b==null)continue;tv.push(b?`<span class="hot">Day ${d} · ${b} would miss their call</span>`:`Day ${d} · everyone still makes their call`)}
    rows.push(['TRAVEL',tv]);
    return rows}

  window.GroveChange={card,list,modal,close,when,short,sandbox,metrics,effects,seqd,esc:e};
})();
