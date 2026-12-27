/* The Grove · Call Sheets · Sent Versions (Dec 6).
   For each shoot day: every version of the call sheet that went out (Original, Rev 1, Rev 2 …), who was sent it and
   when, what changed from the version before, and who is still on an older version or hasn't been sent anything.
   Read-only. Built from the day's send log (cs~D.hist, one entry per Sent tick with what that person's sheet said),
   plus any Sent ticks made before the log existed. Named "Sent Versions" so it never clashes with the Schedule's
   "Versions & History". */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const GC=()=>window.GroveCall,GX=()=>window.GroveChange;
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const days=()=>Object.keys(DAYS).map(Number).sort((x,y)=>x-y);
  const plural=(n,w,p)=>`${n} ${n===1?w:(p||w+'s')}`;
  let day=null;

  function rec(d){const h=H();const r=h&&h.get('cs~'+d);return r&&r.d?r.d:{}}
  const when=t=>GX()?GX().when(t):new Date(t).toLocaleString();
  const who=u=>{const h=H();return (u&&h&&h.nameOf&&h.nameOf(u))||''};
  const revName=n=>n?`Rev ${n}`:'Original';

  // every send for the day, oldest first
  function log(d){const c=rec(d);const L=Array.isArray(c.hist)?c.hist.slice():[];const seen=new Set(L.map(x=>x.id+'@'+x.at));
    for(const [id,s] of Object.entries(c.sent||{}))if(s&&!seen.has(id+'@'+s.at))L.push({id,at:s.at,rev:s.rev||0,by:s.by,snap:s.snap||{},name:'',sheet:''});
    return L.sort((x,y)=>x.at-y.at)}

  function model(d){const c=rec(d);let M=null,R=[];try{M=GC().model(d);R=M?GC().recipients(M):[]}catch(x){}
    const L=log(d);const nm={};L.forEach(x=>{if(x.name)nm[x.id]=x.name});R.forEach(r=>{nm[r.id]=r.name||nm[r.id]||'Unnamed'});
    const sh={};L.forEach(x=>{if(x.sheet)sh[x.id]=x.sheet});R.forEach(r=>{sh[r.id]=r.sheet});
    const revs=[...new Set(L.map(x=>x.rev))].sort((x,y)=>y-x);
    const V=revs.map(rv=>{const ent=L.filter(x=>x.rev===rv);
      // what changed: each person's sheet in this version against the last one they were sent before it
      const ch=new Map();
      for(const x of ent){const prev=L.filter(y=>y.id===x.id&&y.at<x.at&&y.rev<rv).pop();if(!prev)continue;
        const A=GC().snapNow(prev.snap),B=GC().snapNow(x.snap);const ks=new Set([...Object.keys(A),...Object.keys(B)]);
        for(const k of ks){if(GC().skipK(k,A,B))continue;const was=A[k]??'',now=B[k]??'';if(String(was)===String(now)||k==='Est. wrap'&&!('Est. wrap' in A))continue;
          const key=k+'\u0001'+was+'\u0001'+now;if(!ch.has(key))ch.set(key,{k,was,now,ppl:new Set()});ch.get(key).ppl.add(x.id)}}
      // a person's line that only follows a day-wide change (e.g. their call moving with Crew call) isn't listed twice
      const all=[...ch.values()];const day=all.filter(x=>!x.k.startsWith('P:'));
      return {rev:rv,ent,first:ent[0],ch:all.filter(x=>!x.k.startsWith('P:')||!day.some(y=>String(y.was)===String(x.was)&&String(y.now)===String(x.now)))}});
    const cur=c.rev||0;const latest={};L.forEach(x=>{latest[x.id]=x});
    const older=R.filter(r=>latest[r.id]&&latest[r.id].rev<cur&&!(c.sent||{})[r.id]);
    const never=R.filter(r=>!latest[r.id]&&!(c.sent||{})[r.id]);
    return {c,M,R,V,nm,sh,cur,older,never}}

  const label=(k,nm)=>{if(!k.startsWith('P:'))return e(k);const p=k.split(':');return `${e(nm[p[1]]||'Someone')} · ${e(p.slice(2).join(':'))}`};

  const css=`
.sv-wrap{display:flex;gap:20px;align-items:flex-start}
.sv-rail{flex:0 0 190px;border-top:1px solid #ddd6c9}
.sv-rail button{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #ddd6c9;padding:8px 12px;font:400 12px Lato,sans-serif;color:#111;cursor:pointer}
.sv-rail button b{display:block;font-size:13.5px}.sv-rail button i{display:block;font-style:normal;font-weight:900;font-size:11.5px;margin-top:2px}
.sv-rail button.on{background:#fff3e8;box-shadow:inset 3px 0 0 #bd5103}
.sv-main{flex:1;min-width:0;max-width:980px}
.sv-top{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;margin-bottom:12px}.sv-top h1{font:600 30px "EB Garamond",serif;margin:0}
.sv-now{font:900 12.5px Lato,sans-serif}.sv-now span{background:#111;color:#fff;padding:3px 8px;margin-right:6px}
.sv-card{background:#fff;border:1px solid #ddd6c9;margin-bottom:14px}
.sv-hd{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;padding:12px 16px 8px}.sv-hd h2{margin:0;font:600 22px "EB Garamond",serif}
.sv-hd small{font:700 12.5px Lato,sans-serif}.sv-hd .tg{background:#bd5103;color:#fff;font:900 10.5px Lato,sans-serif;padding:2px 7px;letter-spacing:.04em}
.sv-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);border-top:1px solid #ddd6c9}
.sv-cols>div{padding:10px 16px 14px;min-width:0}.sv-cols>div+div{border-left:1px solid #ddd6c9}
.sv-k{font:900 10.5px Lato,sans-serif;letter-spacing:.06em;margin:0 0 6px}
.sv-t{width:100%;border-collapse:collapse;font-size:12.5px}.sv-t td{padding:5px 0;border-top:1px solid #eee5d6;vertical-align:top}.sv-t tr:first-child td{border-top:0}
.sv-t td small{display:block;font-size:11px;font-weight:700}
.sv-ch{font-size:12.5px;padding:5px 0;border-top:1px solid #eee5d6;line-height:1.45}.sv-ch:first-of-type{border-top:0}
.sv-ch s{text-decoration-thickness:1.5px}.sv-ch b{color:#bd5103}.sv-ch em{font-style:normal;font-weight:700;font-size:11.5px;display:block}
.sv-none{font-size:12.5px;font-weight:700}
.sv-pv{border:1.5px solid #111;background:#fff;color:#111;font:700 11px Lato,sans-serif;padding:2px 7px;cursor:pointer;margin-left:6px}
.sv-empty{background:#fff;border:1px solid #ddd6c9;padding:16px;font-size:13px}
@media (max-width:1100px){.sv-cols{grid-template-columns:1fr}.sv-cols>div+div{border-left:0;border-top:1px solid #ddd6c9}}`;
  function addCss(){if(document.getElementById('svCss'))return;const s=document.createElement('style');s.id='svCss';s.textContent=css;document.head.appendChild(s)}

  function pageHTML(){const ks=days();if(!ks.length)return `<div class="sv-empty">No shoot days yet. Build the Schedule first.</div>`;if(!ks.includes(day))day=ks[0];
    const X=model(day);const {c,V,nm,sh,cur,older,never,R}=X;
    const rail=`<div class="sv-rail">${ks.map(k=>{const L=log(k);const r=rec(k).rev||0;const st=L.length?`${revName(r)} · ${new Set(L.map(x=>x.id)).size} sent`:'Nothing sent';
      return `<button class="${k===day?'on':''}" onclick="GroveCSVer.day(${k})"><b>Day ${k}</b>${e((DAYS[k]||{}).date||'')}<i>${e(st)}</i></button>`}).join('')}</div>`;
    let h=`<div class="sv-top"><h1>Sent Versions · Day ${day}</h1><div class="sv-now"><span>${V.length?'NOW':'NOT SENT'}</span>${V.length?`${revName(cur)} is the current version${c.pend?` · ${revName(c.pend)} goes out with the next Sent tick`:''}`:'No one has been sent a sheet for this day yet'}</div></div>`;
    const pv=id=>`<button class="sv-pv" onclick="GroveSheets.preview(${day},${a(id)})">Preview</button>`;
    if(older.length||never.length){h+=`<div class="sv-card"><div class="sv-hd"><h2>Still to send</h2><small>Preview shows the sheet as it reads now</small></div><div class="sv-cols">
      <div><p class="sv-k">ON AN OLDER VERSION · ${older.length}</p>${older.length?`<table class="sv-t">${older.map(r=>{const l=log(day).filter(x=>x.id===r.id).pop();return `<tr><td><b>${e(r.name||'Unnamed')}</b><small>${e(r.sheet)} · has ${revName(l.rev)}, sent ${e(when(l.at))}</small></td><td style="text-align:right">${pv(r.id)}</td></tr>`}).join('')}</table>`:'<div class="sv-none">Everyone who was sent a sheet has the current version.</div>'}</div>
      <div><p class="sv-k">NOT SENT ANYTHING YET · ${never.length}</p>${never.length?`<table class="sv-t">${never.map(r=>`<tr><td><b>${e(r.name||'Unnamed')}</b><small>${e(r.sheet)}${r.sub?' · '+e(r.sub):''}</small></td><td style="text-align:right">${pv(r.id)}</td></tr>`).join('')}</table>`:'<div class="sv-none">Everyone working this day has been sent a sheet.</div>'}</div></div></div>`}
    if(!V.length)return `<div class="sv-wrap">${rail}<div class="sv-main">${h}<div class="sv-empty">Tick Sent on the Days page when you send someone their sheet. Each version, who got it and what changed will show here.</div></div></div>`;
    for(const v of V){const by=who(v.first.by);const ids=[...new Set(v.ent.map(x=>x.id))];
      const sent=ids.map(id=>v.ent.filter(x=>x.id===id).pop());
      const prevRev=V.find(w=>w.rev<v.rev);
      h+=`<div class="sv-card"><div class="sv-hd"><h2>${revName(v.rev)}</h2>${v.rev===cur?'<span class="tg">CURRENT</span>':''}<small>First sent ${e(when(v.first.at))}${by?' by '+e(by):''}  ·  ${plural(ids.length,'person','people')}</small></div>
        <div class="sv-cols"><div><p class="sv-k">SENT TO</p><table class="sv-t">${sent.map(x=>`<tr><td><b>${e(nm[x.id]||x.name||'Unnamed')}</b><small>${e(sh[x.id]||x.sheet||'')} · ${e(when(x.at))}${who(x.by)&&who(x.by)!==by?' · by '+e(who(x.by)):''}</small></td></tr>`).join('')}</table></div>
        <div><p class="sv-k">${v.rev&&prevRev?`WHAT CHANGED FROM ${revName(prevRev.rev).toUpperCase()}`:'WHAT IT SAID'}</p>${v.rev&&prevRev?(v.ch.length?v.ch.sort((p,q)=>p.k.localeCompare(q.k)).slice(0,60).map(x=>`<div class="sv-ch">${label(x.k,nm)}: <s>${e(x.was||'blank')}</s> → <b>${e(x.now||'blank')}</b>${x.k.startsWith('P:')?'':`<em>On ${plural(x.ppl.size,'sheet')}</em>`}</div>`).join('')+(v.ch.length>60?`<div class="sv-ch">and ${v.ch.length-60} more</div>`:''):'<div class="sv-none">Nothing on the sheets changed for the people sent this version.</div>'):summary(v)}</div></div></div>`}
    return `<div class="sv-wrap">${rail}<div class="sv-main">${h}</div></div>`}
  // the Original: the day's main times as they went out
  function summary(v){const s=GC().snapNow((v.ent.find(x=>x.sheet==='Master')||v.ent[0]).snap);
    const ks=['Crew call','Crew meet','On-set crew call','Shooting call','Meal','Est. wrap','Est. release','Set','Weather'].filter(k=>String(s[k]||'').trim());
    return ks.length?`<table class="sv-t">${ks.map(k=>`<tr><td style="width:42%"><b>${e(k)}</b></td><td>${e(s[k])}</td></tr>`).join('')}</table>`:'<div class="sv-none">No times were on the sheet yet.</div>'}

  if(window.GroveGo&&GroveGo.view)GroveGo.view('call','csver',()=>({day}),o=>{({day=day}=o)});
  window.GroveCSVer={day(k){day=+k;render()},open(d){day=+d;GroveShell.tool('call','Sent Versions')}};
  {const _r=render;render=function(){_r();if(typeof PROD==='undefined'||!PROD)return;if(!window.GroveBoard||GroveBoard.tool()!=='call'||page!=='Sent Versions')return;addCss();
    main.innerHTML=pageHTML();panel.classList.remove('open');const pp=document.getElementById('pp');if(pp)pp.innerHTML=''}}
})();
