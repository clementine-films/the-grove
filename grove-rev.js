/* The Grove · Shot List Sequencer · Shot List → Revisions (agreed Dec 10, mocks B1–B7 + her answers at 2:47 PM).
   A day's shot list in versions: the Shot List itself (the master, White), revisions made before the shoot (Blue, Pink,
   Yellow… in Script Desk's order, counted per day), and As shot (the next color, from the Day Tracker's As shot rows
   once the day is over). The master is never changed by a revision or by As shot.
   "Current for Day N": that revision is what the day uses everywhere (Day Shooting Order, Day Tracker, call sheets,
   lined script, printouts): seqCalc(d) runs with the revision's values laid over the shots of that day.
   Records: SEQ.rev[d] = {v:[{id, col, at, by, rows:[{k, sc, sh, type[], lens, rig, mv[], light, act, cast[], tk, cut, add, af, o[], ov, tot}]}], cur:id|null}
   o (Dec 26) = the fields the revision itself changed. Everything else is read from the Shot List as it is now, so a later change there reaches
   the day. A shot deleted from the Shot List, or moved to another day, leaves the revision; one put on the day after it joins it.
   Once the day has been shot (As Shot is there) its revisions can be read, compared and printed, not made current, stopped or deleted.
   Page state (tab) survives a refresh in sessionStorage 'g.slTab'. */
(function(){
  'use strict';
  const col=i=>revCol(i);// the one list (index.html)
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const can=()=>{const h=H();return !!h&&h.canEdit(['seq'])};
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  const clone=o=>JSON.parse(JSON.stringify(o));
  const KIND={light:'New light',turn:'Turnaround',relight:'Re-light',reframe:'Reframe',insert:'Insert'};
  const kindL=(k,nat)=>k?(KIND[k]||k)+(nat&&k!=='relight'?' · natural':''):'';
  const today=()=>{const t=new Date(),p=n=>String(n).padStart(2,'0');return `${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}`};
  const md=iso=>iso?new Date(iso+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}):'';
  let tab=(()=>{try{return sessionStorage.getItem('g.slTab')==='rv'?'rv':'sl'}catch(x){return 'sl'}})();
  let rDay=null,rSel='master',cmp=null,menuOpen=false;

  // ---------- data
  const R=d=>{SEQ.rev=SEQ.rev||{};return SEQ.rev[d]||null};
  const RW=d=>{SEQ.rev=SEQ.rev||{};return SEQ.rev[d]||(SEQ.rev[d]={v:[],cur:null})};
  const dayShots=d=>{const sd=SEQ.days&&SEQ.days[d];return sd?(sd.rows||[]).filter(r=>r.t==='SHOT'&&SEQ.shots[r.id]).map(r=>r.id):[]};
  const shotDays=()=>Object.keys(DAYS||{}).map(Number).filter(d=>dayShots(d).length).sort((x,y)=>x-y);
  const dayN=d=>Object.keys(DAYS).map(Number).sort((x,y)=>x-y).indexOf(+d)+1;
  const rowOf=(id,x)=>/* one shot's fields */({k:id,sc:String(x.sc),sh:x.sh,type:(x.type||[]).slice(),lens:x.lens||'',rig:x.rig||'',mv:(x.mv||[]).slice(),light:x.light||'',act:x.act||'',cast:(x.cast||[]).slice(),tk:x.tk??''});
  function masterRows(d){return dayShots(d).map(id=>rowOf(id,SEQ.shots[id]))}
  const REVF=['type','lens','rig','mv','light','act','cast','tk'];
  const same=(x,y)=>JSON.stringify(x??'')===JSON.stringify(y??'');
  // before Dec 26 a revision kept a whole copy of each shot: what differs from the Shot List now is taken as what it changed
  function fix(q){for(const d in (q&&q.rev)||{})for(const v of q.rev[d].v||[])for(const x of v.rows||[])if(!x.o){const b=(q.shots||{})[x.k];x.o=b&&!x.add?REVF.filter(f=>!same(rowOf(x.k,b)[f],f==='cast'&&!x.cast?rowOf(x.k,b)[f]:x[f])):REVF.slice()}}
  const shotDay=d=>{const i=(DAYS[d]||{}).iso;try{return !!i&&i<today()&&!!(window.GroveLive&&GroveLive.has(+d))}catch(z){return false}};
  // a revision's rows as they stand: its own changes over the Shot List
  function live(d,v){const ids=dayShots(d),out=[],past=shotDay(d);
    for(const x of v.rows){const b=SEQ.shots[x.k];if(!b){if(x.add||past)out.push(x);continue}if(!ids.includes(x.k)&&!x.cut&&!past)continue;
      const y=rowOf(x.k,b);for(const f of x.o||[])y[f]=x[f];for(const f of ['cut','add','af','ov','tot'])if(x[f]!=null)y[f]=x[f];y.o=x.o||[];out.push(y)}
    for(const id of ids)if(!v.rows.some(x=>x.k===id))out.push(Object.assign(rowOf(id,SEQ.shots[id]),{o:[]}));return out}
  const curOf=d=>{const r=R(d);return r&&r.cur?(r.v.find(v=>v.id===r.cur)||null):null};
  function asShot(d){try{return window.GroveLive&&GroveLive.asShot?GroveLive.asShot(d):null}catch(x){return null}}
  const locked=d=>!!asShot(d);
  // every version of a day, in order, each with its color and what it is compared against
  function versions(d){const r=R(d);const L=[{id:'master',name:'Shot List',c:col(0),kind:'master'}];
    for(const v of (r&&r.v)||[])L.push({id:v.id,name:col(v.col)[0]+' Rev.',c:col(v.col),kind:'pre',v,cur:r.cur===v.id});
    const A=asShot(d);if(A){const n=Math.max(0,...((r&&r.v)||[]).map(v=>v.col))+1;L.push({id:'as',name:'As Shot',c:col(n),kind:'as',rows:A})}
    return L}

  // ---------- seqCalc with a revision laid over the day's shots (the revision current for the day, or one being viewed)
  const _calc=window.seqCalc;
  function overlay(d,ver,fn){if(!ver)return fn();const sd=SEQ.days&&SEQ.days[d];if(!sd)return fn();const saved={},had={};const rows0=sd.rows;
    const VR=live(d,ver);
    try{const cut=new Set(),added=[];
      for(const x of VR){if(x.cut){cut.add(x.k);continue}const base=SEQ.shots[x.k];had[x.k]=x.k in SEQ.shots;saved[x.k]=base;
        SEQ.shots[x.k]=Object.assign({},base||{id:x.k,blk:null,reh:null,reset:'Normal',ov:null,notes:'',dn:[]},{id:x.k,sc:x.sc,sh:x.sh,type:x.type,lens:x.lens,rig:x.rig,mv:x.mv,light:x.light,act:x.act,cast:x.cast,tk:x.tk});
        if(!base)added.push(x.k)}
      let rows=rows0.filter(r=>!(r.t==='SHOT'&&cut.has(r.id)));
      const add=added.filter(k=>!rows.some(r=>r.id===k)),at=Object.fromEntries(VR.map(x=>[x.k,x.af])),X=Object.fromEntries(VR.map(x=>[x.k,x]));rows=rows.slice();
      // rec 58: after the shot it was added under; one with no place (added before this, or that shot is gone) goes after its
      // scene's last shot of the day, or before Wrap when the scene has none
      for(const k of add){const n={t:'SHOT',id:k,ov:X[k].ov||{},tot:X[k].tot??null};let i=at[k]?rows.findIndex(r=>r.t==='SHOT'&&r.id===at[k]):-1;if(i<0)for(let j=rows.length-1;j>=0;j--)if(rows[j].t==='SHOT'&&SEQ.shots[rows[j].id]&&String(SEQ.shots[rows[j].id].sc)===String(X[k].sc)){i=j;break}if(i>=0)i++;else{i=rows.findIndex(r=>r.t==='BAN'&&/^WRAP/i.test(r.label||''));if(i<0)i=rows.length}rows.splice(i,0,n)}
      sd.rows=rows;return fn()}
    finally{sd.rows=rows0;for(const k in saved){if(had[k])SEQ.shots[k]=saved[k];else delete SEQ.shots[k]}}}
  if(typeof _calc==='function')window.seqCalc=seqCalc=function(d){const v=curOf(d);if(!v)return _calc.apply(this,arguments);const C=overlay(d,v,()=>_calc.apply(this,arguments));
    // ri: the row a change typed on this page belongs to. The day's own row, or (from 100000) the revision's own shot (SP65)
    const R0=(SEQ.days[d]||{}).rows||[];for(const o of C.rows)if(o.r){const j=R0.indexOf(o.r);o.ri=j>=0?j:1e5+v.rows.findIndex(x=>x.k===o.r.id)}return C};
  // the day as it is really shot: fn runs with the current revision's shots and order in place
  const on=(d,fn)=>overlay(d,curOf(d),fn);
  const dayRows=d=>on(d,()=>((SEQ.days&&SEQ.days[d]&&SEQ.days[d].rows)||[]).map(q=>({r:q,sh:q.t==='SHOT'?SEQ.shots[q.id]||null:null})));
  const rowAt=(d,i)=>{const v=curOf(d);const x=v&&v.rows[i-1e5];if(x&&!x.ov)x.ov={};return x||null};
  // every letter a scene's shots have in any revision of any day (SP79)
  const letters=sc=>{const b=scBase(sc),L=[];for(const d in SEQ.rev||{})for(const v of SEQ.rev[d].v||[])for(const x of v.rows)if(x.add&&scBase(x.sc)===b)L.push(x.sh);return L};
  // lighting kind per shot for one version (As shot carries its own)
  function kinds(d,ver){const out={};try{const C=overlay(d,ver&&ver.kind==='pre'?ver.v:null,()=>_calc(d));for(const o of C.rows)if(o.sh)out[o.sh.id]={k:o.kind,nat:!!o.nat}}catch(x){}return out}

  // ---------- one version's rows in display form
  function rowsOf(d,ver){const K=ver.kind==='as'?null:kinds(d,ver);
    if(ver.kind==='as')return ver.rows.map(x=>{const [lk,n]=String(x.lk||'').split('|');return {k:x.k,name:x.name,sc:x.sc,ty:x.ty,lens:x.lens,rg:x.rg,mv:x.mv,light:x.light,lk:kindL(lk,!!n),act:x.act,cast:x.cast,tk:x.tk==null?'':String(x.tk),ns:x.ns,add:x.add,mg:x.mg||'',from:x.from||null}});
    const L=ver.kind==='master'?masterRows(d):live(d,ver.v);
    return L.map(x=>({k:x.k,name:shotNm(x),sc:x.sc,ty:(x.type||[]).join(', '),lens:x.lens,rg:x.rig,mv:(x.mv||[]).join(', '),light:x.light,cs:(x.cast||[]).map(Number).sort((p,q)=>p-q).join(','),lk:K[x.k]?kindL(K[x.k].k,K[x.k].nat):'',act:x.act,cast:x.cast,tk:x.tk===''||x.tk==null?'':String(x.tk),cut:!!x.cut,add:!!x.add}))}
  const FIELDS=[['ty','Type'],['lens','Lens'],['rg','Rig'],['mv','Movement'],['light','Light'],['lk','Lighting'],['act','Action'],['cs','Cast'],['tk','Takes']];
  const castT=L=>(L||[]).slice().sort(castCmp).map(n=>CAST[n]?CAST[n].ch:castNo(n)).join(', ');
  // what changed in a version against the one before it (As shot: against the version the day was shot from)
  function baseOf(d,L,i){const v=L[i];if(v.kind==='master')return null;if(v.kind==='as'){const r=R(d);const c=L.find(x=>x.cur);return c||L[0]}return L[i-1]}
  function diff(d,A,B,noTk){const a={},b={};rowsOf(d,A).forEach(x=>a[x.k]=x);rowsOf(d,B).forEach(x=>b[x.k]=x);const out={};
    for(const k in b){const x=b[k],y=a[k];if(!y){if(!x.cut)out[k]=x.mg?{mg:1}:{add:1};continue}const ch={};for(const [f] of FIELDS){if(noTk&&f==='tk'||f==='cs'&&(x.cs==null||y.cs==null))continue;if(String(y[f]??'')!==String(x[f]??''))ch[f]=y[f]}
      if(x.cut&&!y.cut)ch.cut=1;if(x.ns)ch.ns=1;if(x.mg)ch.mg=1;if(Object.keys(ch).length)out[k]=ch}
    for(const k in a)if(!b[k]&&!a[k].cut)out[k]={gone:1};return out}

  // ---------- page
  const css=`
.rv-tabs{display:flex;border-bottom:1.5px solid #111;margin:4px 0 16px}
.rv-tabs span{font:900 13px Lato,sans-serif;padding:9px 16px;color:#111;border:1.5px solid transparent;border-bottom:0;margin-bottom:-1.5px;cursor:pointer}
.rv-tabs span.on{background:#fff;border-color:#111;border-bottom:1.5px solid #fff;color:#bd5103}
.rv-g{display:grid;grid-template-columns:260px minmax(0,1fr);gap:18px;align-items:start}
@media (max-width:1500px){.rv-g{grid-template-columns:minmax(0,1fr)}.rv-g .rv-side{display:flex;flex-wrap:wrap;align-items:stretch}.rv-g .rv-side .dsel{border-bottom:0;border-right:1.5px solid #111;min-width:220px}.rv-g .rv-side .rv-v{width:auto;border-bottom:0;border-right:1px solid #e4ddd0;padding-right:18px}.rv-g .rv-side .new{align-self:center;margin-left:auto}}
.rv-sc{overflow-x:auto}.rv-sc .rv-t.ed{min-width:960px}
.rv-side{background:#fff;border:1.5px solid #111}
.rv-side .dsel{padding:10px 12px;border-bottom:1.5px solid #111;display:flex;flex-direction:column;gap:6px}
.rv-side .dsel label{font:900 10.5px Lato,sans-serif;text-transform:capitalize}
.rv-side select,.rv-cmp select{font:700 13px Lato,sans-serif;padding:6px 8px;border:1.5px solid #111;background:#fff;color:#111}
.rv-v{display:grid;grid-template-columns:14px minmax(0,1fr);gap:10px;padding:10px 12px;border-bottom:1px solid #e4ddd0;border-left:4px solid transparent;cursor:pointer;align-items:start;background:#fff;width:100%;text-align:left;font:13px Lato,sans-serif;color:#111;border-top:0;border-right:0}
.rv-v:hover{background:#fbf6ef}.rv-v.on{background:#f6ece3;border-left-color:#bd5103}
.rv-v .sw{width:14px;height:34px;border:1.5px solid #111;box-sizing:border-box;display:block}
.rv-v b{display:block;font-size:13.5px;font-weight:900}.rv-v span{display:block;font-size:12px}
.rv-tag{display:inline-block!important;font:900 9.5px Lato,sans-serif!important;text-transform:capitalize;padding:2px 6px;margin-top:4px;margin-right:4px}
.rv-tag.cur{background:#111;color:#fff}.rv-tag.as{border:1.5px solid #bd5103;color:#bd5103;padding:1px 5px}.rv-tag.add{background:#1d6b2a;color:#fff}.rv-tag.ns{background:#b00012;color:#fff}.rv-tag.om{border:1.5px solid #111;padding:1px 5px}
.rv-side .new{padding:10px 12px}
.rv-band{height:10px;border:1.5px solid #111;border-bottom:0}
.rv-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:11px 14px;border:1.5px solid #111;border-bottom:0;background:#fff;position:relative}
.rv-head h2{font:600 24px/1.1 "EB Garamond",serif;margin:0}
.rv-head .m{font-size:12.5px;font-weight:700}
.rv-head .sp{margin-left:auto;display:flex;gap:8px;position:relative}
.rv-t{width:100%;border-collapse:collapse;background:#fff;table-layout:fixed}
.rv-t th{background:#3c4650;color:#fff;font:900 10.5px Lato,sans-serif;text-transform:capitalize;text-align:left;padding:7px 6px;vertical-align:bottom;position:static}
.rv-t td{padding:7px 6px;border-bottom:1px solid #e4ddd0;font-size:12px;vertical-align:top;overflow-wrap:anywhere;white-space:normal;color:#111}
.rv-t td.r,.rv-t th.r{text-align:right}
.rv-t tr.sc td{background:#141414;color:#fff;font-weight:700;padding:7px 8px}
.rv-t td.ch{font-weight:900}.rv-t td.ch s{display:block;font-weight:400;font-size:11px}
.rv-t td.ast{font:900 16px Lato,sans-serif;text-align:center}
.rv-t tr.gone td{background:#fbe9ea}.rv-t tr.gone td.nm,.rv-t tr.gone td.ac{text-decoration:line-through}
.rv-t tr.added td{background:#eef6ec}
.rv-t input,.rv-t select{font:12px Lato,sans-serif;padding:4px 5px;border:1px solid #111;background:#fff;width:100%;box-sizing:border-box;color:#111}
.rv-t input.chg,.rv-t select.chg{border:2px solid #bd5103;font-weight:900}
.rv-chip{display:inline-block;border:1.5px solid #111;font:900 10px Lato,sans-serif;padding:0 5px;margin:0 3px 3px 0;white-space:nowrap}
.rv-chip .rv-x{font-size:12px;padding:0 0 0 4px}.rv-pk.chg{border:2px solid #bd5103;padding:3px}
.rv-lt{font-weight:900;color:#bd5103;margin-right:4px}
.rv-x{border:0;background:none;font:900 14px Lato,sans-serif;cursor:pointer;color:#111;padding:0 4px}
.rv-cmp{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:11px 14px;border:1.5px solid #111;border-bottom:0;background:#fff}
.rv-cmp h2{font:600 24px/1.1 "EB Garamond",serif;margin:0 8px 0 0}
.rv-dot{display:inline-block;width:11px;height:11px;border:1.5px solid #111;vertical-align:-1px;margin-right:6px}
.rv-empty{background:#fff;border:1.5px solid #111;padding:18px;font-size:14px}
.rv-menu{position:absolute;right:0;top:34px;background:#fff;border:1.5px solid #111;box-shadow:0 8px 22px rgba(0,0,0,.18);z-index:20;min-width:220px}
.rv-menu button{display:block;width:100%;text-align:left;border:0;background:#fff;padding:9px 12px;font:700 12.5px Lato,sans-serif;color:#111;cursor:pointer;border-bottom:1px solid #eee}
.rv-menu button:hover{background:#f6ece3}.rv-menu button.bad{color:#b00012}
.rv-add{padding:9px 8px;display:flex;gap:8px;align-items:center}
.rv-t .rv-add select{font:700 12px Lato,sans-serif;padding:4px 6px;border:1.5px solid #111;background:#fff;width:auto}.rv-t .rv-add .btn{white-space:nowrap}
.sqbar .rv-on{font:900 11px Lato,sans-serif;text-transform:capitalize;display:inline-flex;align-items:center;gap:6px}`;
  {const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)}

  const tabsHTML=()=>`<div class="rv-tabs" role="tablist"><span role="tab" class="${tab==='sl'?'on':''}" onclick="GroveRev.tab('sl')">Shot List</span><span role="tab" class="${tab==='rv'?'on':''}" onclick="GroveRev.tab('rv')">Revisions</span></div>`;
  const scHead=sc=>{const s=S[sc]||{};return `Sc ${e(sc)}${s.set?' · '+e(s.set):''}${s.ie?' · '+e(s.ie):''}${s.dn?' · '+e(s.dn):''}${s.e8!=null&&typeof pages==='function'?' · '+pages(s.e8)+' pg':''}`};
  const scCmp_=(x,y)=>typeof scCmp==='function'?scCmp(x,y):String(x).localeCompare(String(y),undefined,{numeric:true});
  function lightCell(x){return x.light||x.lk?`<span class="rv-lt">${e(x.light)}</span>${e(x.lk)}`:''}
  function tableHTML(d,L,i,edit){const ver=L[i];const rows=rowsOf(d,ver);const base=baseOf(d,L,i);const D=base?diff(d,base,ver,ver.kind==='as'):{};const B={};if(base)rowsOf(d,base).forEach(x=>B[x.k]=x);
    const C=[['name','Shot','56px'],['ty','Type','104px'],['lens','Lens',edit?'86px':'62px'],['rg','Rig',edit?'100px':'86px'],['mv','Movement',edit?'122px':'104px'],['light','Light','112px'],['act','Action on screen',''],['cast','Cast','112px'],['tk',ver.kind==='as'?'Taken':'Takes','56px','r']];
    const opt=(L2,v)=>{const ks=[...new Set([v].concat(L2))];return ks.map(o=>`<option value="${e(o)}" ${o===v?'selected':''}>${e(o)||'—'}</option>`).join('')};
    const pre=ver.kind==='pre'?ver.v:null;
    // what a shot has of a list, each with its own ×, and the rest of the list to add from
    const many=(x,f,lab,vals,list,nm,cg)=>`<div class="rv-pk${cg}">${vals.map(v=>`<span class="rv-chip">${e(nm(v))}<button class="rv-x" aria-label="Remove ${e(nm(v))}, ${e(x.name)}" onclick="GroveRev.tog(${d},${a(pre.id)},${a(x.k)},'${f}',${a(v)})">×</button></span>`).join('')}<select aria-label="${lab} ${e(x.name)}" onchange="if(this.value)GroveRev.tog(${d},${a(pre.id)},${a(x.k)},'${f}',this.value)"><option value="">+ ${lab}</option>${list.filter(v=>!vals.map(String).includes(String(v))).map(v=>`<option value="${e(v)}">${e(nm(v))}</option>`).join('')}</select></div>`;
    const R1={};if(pre)live(d,pre).forEach(x=>R1[x.k]=x);const lenses=()=>[...new Set((window.GroveCombo?GroveCombo.F.lens.list():[]).concat(Object.values(SEQ.shots).map(x=>x.lens)).filter(Boolean))];
    const cell=(x,c)=>{const f=c[0];const ch=D[x.k]&&!D[x.k].add?D[x.k]:null;
      if(f==='name')return `<td class="nm"><b>${e(x.name)}</b></td>`;
      if(f==='cast'&&edit&&!x.cut)return `<td>${many(x,'cast','Cast',(x.cast||[]).slice().sort(castCmp),Object.keys(CAST).sort(castCmp),n=>`${castNo(n)}${CAST[n]?' '+CAST[n].ch:''}`,ch&&ch.cs!==undefined?' chg':'')}</td>`;
      if(f==='cast')return `<td>${(x.cast||[]).slice().sort(castCmp).map(n=>`<span class="rv-chip">${e(castNo(n))}${CAST[n]?' '+e(CAST[n].ch):''}</span>`).join('')}</td>`;
      if(edit&&!x.cut){const cg=k=>ch&&ch[k]!==undefined?' chg':'';const on=(k,v)=>`onchange="GroveRev.set(${d},${a(pre.id)},${a(x.k)},'${k}',this.value)"`;
        if(f==='ty')return `<td>${many(x,'type','Type',(R1[x.k]||{}).type||[],Object.keys(SEQ.types||{}),v=>v,cg('ty'))}</td>`;
        if(f==='lens')return `<td><select class="${cg('lens')}" aria-label="Lens ${e(x.name)}" ${on('lens')}>${opt(['',...lenses()],x.lens)}</select></td>`;
        if(f==='rg')return `<td><select class="${cg('rg')}" aria-label="Rig ${e(x.name)}" ${on('rig')}>${opt(Object.keys(SEQ.rigs||{}),x.rg)}</select></td>`;
        if(f==='mv')return `<td>${many(x,'mv','Movement',(R1[x.k]||{}).mv||[],Object.keys(SEQ.mv||{}),v=>v,cg('mv'))}</td>`;
        if(f==='light')return `<td><select class="${cg('light')}" aria-label="Light ${e(x.name)}" ${on('light')}>${opt(['',...Object.keys(SEQ.key||{})],x.light)}</select>${x.lk?`<div style="font-size:11px;margin-top:2px">${e(x.lk)}</div>`:''}</td>`;
        if(f==='act')return `<td class="ac"><input class="${cg('act')}" value="${e(x.act)}" aria-label="Action ${e(x.name)}" ${on('act')}>${x.add?'<span class="rv-tag add">Added</span>':''}</td>`;
        if(f==='tk')return `<td class="r"><input class="${cg('tk')}" style="text-align:right" type="number" min="0" value="${e(x.tk)}" aria-label="Takes ${e(x.name)}" ${on('tk')}></td>`}
      let v=f==='light'?lightCell(x):e(x[f]||'');const old=ch&&(f==='light'?(ch.light!==undefined||ch.lk!==undefined):ch[f]!==undefined);
      if(f==='act'){const tag=x.add?'<span class="rv-tag add">Added</span>':x.ns?'<span class="rv-tag ns">Not shot</span>':x.cut?'<span class="rv-tag om">Omitted</span>':x.mg?`<span class="rv-tag om">Merged Into ${e(x.mg)}</span>`:'';if(x.from&&x.from.length)v+=`<div><span class="rv-tag om">Merged ${e(x.from.join(', '))}</span></div>`;v+=tag?`<div>${tag}</div>`:''}
      if(old&&B[x.k]){const b=B[x.k];const ov=f==='light'?[b.light,b.lk].filter(Boolean).join(' · '):b[f];return `<td class="ch ${c[3]||''}">${v||'—'}<s>${e(ov)||'—'}</s></td>`}
      return `<td class="${c[3]||''} ${f==='act'?'ac':''}">${v}</td>`};
    let h=`<div class="rv-sc"><table class="rv-t${edit?' ed':''}"><colgroup>${C.map(c=>`<col ${c[2]?`style="width:${c[2]}"`:''}>`).join('')}<col style="width:26px"></colgroup><thead><tr>${C.map(c=>`<th class="${c[3]||''}">${c[1]}</th>`).join('')}<th></th></tr></thead><tbody>`;
    const by={};rows.forEach(x=>(by[x.sc]=by[x.sc]||[]).push(x));for(const k in by)by[k].sort((p,q)=>shCmp(p.sh??p.name,q.sh??q.name));
    for(const sc of Object.keys(by).sort(scCmp_)){h+=`<tr class="sc"><td colspan="${C.length+1}">${scHead(sc)}</td></tr>`;
      for(const x of by[sc]){const mk=!!D[x.k];h+=`<tr data-k="${e(x.k)}" class="${x.add?'added':''} ${x.ns||x.cut||x.mg?'gone':''}">${C.map(c=>cell(x,c)).join('')}<td class="ast">${edit?`<button class="rv-x" title="${x.add?'Remove':x.cut?'Put back':'Omit'}" aria-label="${x.add?'Remove':x.cut?'Put back':'Omit'} ${e(x.name)}" onclick="GroveRev.cut(${d},${a(pre.id)},${a(x.k)})">${x.cut?'↺':'×'}</button>`:''}${mk?'*':''}</td></tr>`}}
    const gone=Object.keys(D).filter(k=>D[k].gone);for(const k of gone){const b=B[k];if(!b)continue;h+=`<tr class="gone"><td class="nm"><b>${e(b.name)}</b></td><td colspan="${C.length-1}"><span class="rv-tag om">Not in this version</span></td><td class="ast">*</td></tr>`}
    if(edit){const scs=[...new Set(dayShots(d).map(id=>String(SEQ.shots[id].sc)).concat(rows.map(x=>String(x.sc))))].sort(scCmp_);
      h+=`<tr><td colspan="${C.length+1}"><div class="rv-add"><select id="rvAddSc" aria-label="Scene for the new shot">${scs.map(s=>`<option>${e(s)}</option>`).join('')}</select><button class="btn" onclick="GroveRev.add(${d},${a(pre.id)},document.getElementById('rvAddSc').value)">+ Shot In This Revision</button></div></td></tr>`}
    return h+`</tbody></table></div>`}
  function headHTML(d,ver){const ed=can();const v=ver.v;const who=v?[md(v.at),v.by].filter(Boolean).join(' · '):ver.kind==='as'?md((DAYS[d]||{}).iso):'';
    const lk=locked(d);const menu=ver.kind==='pre'&&ed&&!lk?`<button class="btn" aria-haspopup="true" aria-label="More" onclick="GroveRev.menu(event)">⋯</button>${menuOpen?`<div class="rv-menu"><button onclick="GroveRev.main(${d},${a(v.id)})">Make This the Shot List</button>${ver.cur?`<button onclick="GroveRev.cur(${d},null)">Stop using it for Day ${dayN(d)}</button>`:''}<button class="bad" onclick="GroveRev.del(${d},${a(v.id)})">Delete This Revision</button></div>`:''}`:'';
    return `<div class="rv-band" style="background:${ver.c[1]}"></div><div class="rv-head"><h2>Day ${dayN(d)} · ${e(ver.name)}</h2>${ver.cur?`<span class="rv-tag cur" style="margin:0">Current for Day ${dayN(d)}</span>`:''}${ver.kind==='as'?'<span class="rv-tag as" style="margin:0">As shot</span>':''}<span class="m">${e(who)}</span>
      <span class="sp">${ver.kind==='pre'&&ed&&!lk&&!ver.cur?`<button class="btn" style="background:#111;color:#fff;border-color:#111" onclick="GroveRev.cur(${d},${a(v.id)})">Make current for Day ${dayN(d)}</button>`:''}<button class="btn" onclick="GroveRev.compare(${d},${a(ver.id)})">Compare</button><button class="btn" onclick="GroveRev.print(${d},${a(ver.id)})">Print</button>${menu}</span></div>`}
  function cmpHTML(d,L){const A=L.find(v=>v.id===cmp.a)||L[0],B=L.find(v=>v.id===cmp.b)||L[L.length-1];
    const sel=(k,v)=>`<span><span class="rv-dot" style="background:${v.c[1]}"></span><select aria-label="${k==='a'?'Compare':'With'}" onchange="GroveRev.cmpSet('${k}',this.value)">${L.map(x=>`<option value="${e(x.id)}" ${x.id===v.id?'selected':''}>${e(x.name)}${x.v?' · '+e(md(x.v.at)):x.kind==='as'?' · '+e(md((DAYS[d]||{}).iso)):''}</option>`).join('')}</select></span>`;
    const D=diff(d,A,B,A.kind==='as'||B.kind==='as');const ra={},rb={};rowsOf(d,A).forEach(x=>ra[x.k]=x);rowsOf(d,B).forEach(x=>rb[x.k]=x);const lab=Object.fromEntries(FIELDS);
    const items=[];for(const k in D){const x=rb[k]||ra[k];const c=D[k];
      if(c.add)items.push([x.sc,x.name,'','—','Added · '+(x.act||''),'added']);else if(c.mg)items.push([x.sc,x.name,'','Planned','Merged Into '+x.mg,'gone']);else if(c.gone)items.push([x.sc,x.name,'',(ra[k].act||'Planned'),'Not in this version','gone']);
      else{if(c.ns)items.push([x.sc,x.name,'','Planned','Not shot','gone']);if(c.cut)items.push([x.sc,x.name,'','In','Omitted','gone']);
        for(const f in c)if(lab[f])items.push(f==='cs'?[x.sc,x.name,'Cast',castT(ra[k].cast)||'—',castT(rb[k].cast)||'—','']:[x.sc,x.name,lab[f],String(ra[k][f]??'')||'—',String(rb[k][f]??'')||'—',''])}}
    items.sort((p,q)=>scCmp_(p[0],q[0]));let h='',cur=null;
    for(const it of items){if(it[0]!==cur){cur=it[0];h+=`<tr class="sc"><td colspan="4">${scHead(cur)}</td></tr>`}h+=`<tr class="${it[5]}"><td><b>${e(it[1])}</b></td><td>${e(it[2])}</td><td>${e(it[3])}</td><td style="font-weight:900">${e(it[4])}</td></tr>`}
    return `<div class="rv-cmp"><h2>Compare</h2>${sel('a',A)}<b>with</b>${sel('b',B)}<span style="margin-left:auto;font:900 12.5px Lato,sans-serif">${items.length} ${items.length===1?'change':'changes'}</span><button class="btn" onclick="GroveRev.cmpClose()">Close</button></div>
      <table class="rv-t"><colgroup><col style="width:72px"><col style="width:110px"><col><col></colgroup><thead><tr><th>Shot</th><th>Changed</th><th><span class="rv-dot" style="background:${A.c[1]}"></span>${e(A.name)}</th><th><span class="rv-dot" style="background:${B.c[1]}"></span>${e(B.name)}</th></tr></thead><tbody>${h||`<tr><td colspan="4">No changes.</td></tr>`}</tbody></table>`}
  function revHTML(){const ks=shotDays();if(!ks.length)return `<div class="rv-empty">No shots on a shooting day yet.</div>`;
    if(!ks.includes(rDay))rDay=ks.find(k=>(R(k)||{}).cur)||ks[0];const d=rDay;const L=versions(d);let i=L.findIndex(v=>v.id===rSel);if(i<0){i=0;rSel='master'}const ver=L[i];
    const side=`<aside class="rv-side"><div class="dsel"><label for="rvDay">Day</label><select id="rvDay" onchange="GroveRev.day(this.value)">${ks.map(k=>{const n=versions(k).length;return `<option value="${k}" ${k===d?'selected':''}>Day ${dayN(k)}${DAYS[k]&&DAYS[k].iso?' · '+e(new Date(DAYS[k].iso+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})):''}</option>`}).join('')}</select></div>
      ${L.map(v=>`<button class="rv-v ${!cmp&&v.id===ver.id?'on':''}" onclick="GroveRev.pick(${a(v.id)})"><span class="sw" style="background:${v.c[1]}"></span><span><b>${e(v.name)}</b>${v.kind==='master'?'<span>Master</span>':v.kind==='as'?`<span>${e(md((DAYS[d]||{}).iso))}</span>`:`<span>${e(md(v.v.at))}</span>${v.v.by?`<span>${e(v.v.by)}</span>`:''}`}${v.cur?`<span class="rv-tag cur">Current for Day ${dayN(d)}</span>`:''}${v.kind==='as'?'<span class="rv-tag as">As shot</span>':''}</span></button>`).join('')}
      ${can()&&!L.some(v=>v.kind==='as')?`<div class="new"><button class="btn or" style="width:100%" onclick="GroveRev.revise(${d})">+ Revise Day ${dayN(d)}</button></div>`:''}</aside>`;
    const right=cmp?cmpHTML(d,L):headHTML(d,ver)+tableHTML(d,L,i,ver.kind==='pre'&&can()&&!L.some(v=>v.kind==='as'));
    return `<div class="rv-g">${side}<section style="min-width:0">${right}</section></div>`}

  // the Shot List page gets its two tabs; the Shot List tab says which days use a revision
  const _sl=window.shotListHTML;
  if(typeof _sl==='function')window.shotListHTML=shotListHTML=function(){const h=_sl.apply(this,arguments);
    if(tab==='rv')return `<div class="ph1"><h1>Shot List</h1></div>${tabsHTML()}${revHTML()}`;
    const used=shotDays().filter(d=>curOf(d)).map(d=>{const v=versions(d).find(x=>x.cur);return `<span class="rv-on"><span class="rv-dot" style="background:${v.c[1]}"></span>Day ${dayN(d)}: ${e(v.name)}</span>`}).join('');
    return h.replace('<div class="sqbar">',tabsHTML()+(used?`<div style="display:flex;gap:14px;margin:-6px 0 10px">${used}</div>`:'')+'<div class="sqbar">')};
  // Day Shooting Order: show which version the day is using
  const _do=window.dayOrderHTML;
  if(typeof _do==='function')window.dayOrderHTML=dayOrderHTML=function(){const h=_do.apply(this,arguments);const d=seqDay;const v=d!=null&&curOf(d)?versions(d).find(x=>x.cur):null;
    return v?h.replace('<div class="sqbar">',`<div class="sqbar"><span class="rv-on"><span class="rv-dot" style="background:${v.c[1]}"></span>${e(v.name)} · current for this day</span>`):h};

  // ---------- printing
  // the day's version as she approved it (Dec 22): shot numbers of what changed at the top, scenes in black, and in a changed
  // cell the new value on the revision's color with the old one small under it. An omitted shot is one gray crossed-out row
  function printDoc(d,ver,th){const T=s=>String(s??'').trim(),L=versions(d),i=L.findIndex(v=>v.id===ver.id),as=ver.kind==='as',base=baseOf(d,L,i),D=base?diff(d,base,ver,as):{},B={},rows=rowsOf(d,ver),K=SEQ.key||{};if(base)rowsOf(d,base).forEach(x=>B[x.k]=x);
    for(const k in D)if(D[k].gone&&B[k]&&!B[k].cut)rows.push(Object.assign({},B[k],{out:1}));
    const F=[['name','Shot'],['ty','Type'],['lens','Lens'],['rg','Rig'],['mv','Movement'],['light','Light'],['act','Action'],['cast','Cast'],['tk',as?'Taken':'Takes']];
    const turn=x=>/^Turnaround/.test(x.lk||''),lit=x=>x.light?`<i class="lid${K[x.light]&&K[x.light].nat?' nat':''}">${e(x.light)}</i>${turn(x)?'<svg class="tnr" viewBox="0 0 32 32" aria-label="Turnaround"><path d="M6 28V14a10 10 0 0 1 20 0v14M21 23l5 5 5-5"/></svg>':''}`:'';
    const val=(x,f)=>f==='light'?lit(x):f==='cast'?(x.cast||[]).slice().sort(castCmp).map(n=>e(CAST[n]?GroveHouse.ttl(String(CAST[n].ch).toLowerCase()):castNo(n))).join('<br>'):e(x[f]||'');
    const isCh=(x,f)=>{const c=D[x.k];if(!c||c.add||c.gone||!B[x.k])return false;if(f==='cast')return c.cs!==undefined;if(f==='light')return x.light!==B[x.k].light||turn(x)!==turn(B[x.k]);return c[f]!==undefined};
    const off=x=>x.cut||x.ns||x.out||x.mg,num=L2=>L2.map(x=>`<span>${e(x.name)}</span>`).join(' '),nm=(p,q)=>scCmp_(p.sc,q.sc)||shCmp(p.sh??p.name,q.sh??q.name);
    rows.sort(nm);const isNew=x=>!off(x)&&!!(D[x.k]||{}).add,chg=x=>!off(x)&&!isNew(x)&&F.some(c=>isCh(x,c[0]));
    // a shot omitted in an earlier revision stays off this one's list
    const now=x=>!(x.cut&&B[x.k]&&B[x.k].cut);
    const sum=[['Added',rows.filter(isNew)],['Omitted',rows.filter(x=>(x.cut||x.out)&&now(x))],['Not Shot',rows.filter(x=>x.ns)],['Merged',rows.filter(x=>x.mg)],['Changed',rows.filter(chg)]].filter(x=>x[1].length);
    const who=v=>{const p=T(v.by).split(' · ');return [v.at?'Revised '+md(v.at):'',p[0]?'by '+p.join(', '):''].filter(Boolean).join(' ')};
    const day=DAYS[d]&&DAYS[d].iso?new Date(DAYS[d].iso+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):'';
    const name=ver.kind==='master'?'':ver.name.replace(/ Rev\.$/,' Revision');
    const b=[{h:`<header class="hd"><div><h1>Shot List${name?`<i class="rvc" style="background:${ver.c[1]}">${e(name)}</i>`:''}</h1><div class="s">${e((typeof PROD!=='undefined'&&PROD&&PROD.title)||'Untitled')}</div></div><div class="r"><b>Day ${dayN(d)}</b>${[e(day),ver.v?e(who(ver.v)):''].filter(Boolean).join('<br>')}</div></header>`}];
    if(sum.length)b.push({h:`<div class="rvs">${sum.map(([n,x])=>`<h3>${n}</h3><p>${num(x)}</p>`).join('')}</div>`});
    b.push({k:'ch',h:`<div class="rvt rvh">${F.map(c=>`<span>${c[1]}</span>`).join('')}<span></span></div>`});let sc=null;
    for(const x of rows){if(!now(x))continue;if(x.sc!==sc){sc=x.sc;const s=S[sc]||{},pg=s.e8!=null&&typeof pages==='function'?pages(s.e8):'';
        b.push({k:'sub',h:`<div class="rvsc"><b>Scene ${e(sc)}${s.set?', '+e(GroveHouse.ttl(String(s.set).toLowerCase())):''}</b><span>${[s.ie?e(s.ie):'',s.dn?e(GroveHouse.ttl(String(s.dn).toLowerCase())):'',pg?`${e(pg)} ${s.e8>8?'pages':'page'}`:''].filter(Boolean).join(', ')}</span></div>`})}
      b.push({k:'row',h:`<div class="rvt${off(x)?' cut':isNew(x)?' add':''}">${F.map(c=>{const f=c[0];if(f==='name')return `<div><b>${e(x.name)}</b></div>`;if(f==='cast'&&!(!off(x)&&isCh(x,f)))return `<div>${(x.cast||[]).slice().sort(castCmp).map(n=>e(CAST[n]?GroveHouse.ttl(String(CAST[n].ch).toLowerCase()):castNo(n))).join('<br>')}</div>`;
          if(!off(x)&&isCh(x,f))return `<div class="cg"><b>${val(x,f)||'None'}</b><small>${val(B[x.k],f)||'None'}</small></div>`;return `<div>${val(x,f)}</div>`}).join('')}<div class="as">${off(x)||isNew(x)||chg(x)?'*':''}</div></div>`})}
    const run=`Shot List, Day ${dayN(d)}${name?', '+name:''}`;
    return {run,foot:run,land:1,b,fill:p=>{p.style.setProperty('--r',p.classList.contains('bw')?'#cfcfcf':ver.c[1]);if(th)p.style.setProperty('--t',th)}}}
  const pcss=`.hz-hd h1 .hz-rvc{font:600 24px/1 "EB Garamond",serif;letter-spacing:0;display:inline-block;vertical-align:6px;padding:4px 11px 6px;margin-left:16px}
.hz-rvs{display:grid;grid-template-columns:auto minmax(0,1fr);gap:3px 16px;align-items:baseline;margin:-3px 0 14px;padding-left:9px}.hz-rvs h3{font:900 12px/1.5 Lato,sans-serif;margin:0;color:#111;text-transform:none;letter-spacing:0}.hz-rvs p{margin:0;font-size:13px;line-height:1.5}.hz-rvs span{display:inline-block;margin-right:11px}
.hz-rvt{display:grid;grid-template-columns:46px 80px 70px 78px 86px 62px minmax(0,1fr) 62px 52px 14px;gap:0 6px;border-bottom:1px solid #77716a;font-size:13px;line-height:1.35;padding:0 0 0 9px}.hz-rvt>div{padding:6px 5px 7px 0;min-width:0;overflow-wrap:break-word}.hz-rvt>div:first-child b{font-size:14.5px}
.hz-rvt small{display:block;font-size:10.5px;line-height:1.3;margin-top:2px;color:#5b6067!important;text-decoration:line-through}.hz-rvt .hz-cg{background:color-mix(in srgb,var(--r) 85%,#fff);padding-left:6px;margin-left:-6px}.hz-rvt .hz-cg>b{font-weight:900;font-size:13.5px;line-height:1.3}.hz-rvt .hz-cg+.hz-cg{border-left:1px solid #77716a}
.hz-rvh{border-bottom:2px solid var(--t);font:900 12px/1.3 Lato,sans-serif;padding-bottom:5px}.hz-rvt .hz-as{font:900 18px/1.2 Lato,sans-serif;text-align:center;padding-right:0}
.hz-rvsc{background:#141414;color:#fff;padding:5px 9px 6px;font:600 19px/1.1 "EB Garamond",serif}.hz-rvsc b{font-weight:600}.hz-rvsc span{font:700 12.5px Lato,sans-serif;margin-left:10px}
.hz-rvt .hz-lid{display:inline-block;text-align:center;border:1.5px solid #111;background:#fff;color:#111;font:900 11.5px/17px Lato,sans-serif;padding:0 3px;min-width:19px}.hz-rvt .hz-lid.hz-nat{background:#f6d36b}.hz-rvt .hz-tnr{width:17px;height:17px;margin-left:5px;vertical-align:-4px;fill:none;stroke:#bd5103;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round}
.hz-rvt small .hz-lid{border-width:1px;border-color:#5b6067;color:#5b6067;font-size:9px;line-height:12px;min-width:13px;padding:0 2px;background:linear-gradient(#5b6067,#5b6067) 0 50%/100% 1px no-repeat #fff}.hz-rvt small .hz-tnr{width:11px;height:11px;margin-left:3px;vertical-align:-2px;stroke:#5b6067}
.hz-rvt.hz-add{background:color-mix(in srgb,var(--r) 85%,#fff);font-weight:900;font-size:13.5px}.hz-rvt.hz-cut{position:relative;align-items:center;background:color-mix(in srgb,var(--r) 9%,#ececec);color:#5b6067}.hz-rvt.hz-cut .hz-lid{border-color:#5b6067;color:#5b6067;background:none}.hz-rvt.hz-cut .hz-tnr{stroke:#5b6067}.hz-rvt.hz-cut::after{content:"";position:absolute;left:0;right:0;top:50%;border-top:1.5px solid #5b6067}
.hz-rvt,.hz-rvsc,.hz-rvc,.hz-rvt .hz-cg,.hz-rvt .hz-lid{-webkit-print-color-adjust:exact;print-color-adjust:exact}
.prpage.bw .hz-rvt .hz-lid.hz-nat{background:#e2e2e2}.prpage.bw .hz-rvt .hz-tnr{stroke:#111}`;
  function printItem(d,ver){const nm=ver.kind==='master'?'':ver.name.replace(/ Rev\.$/,' Revision');
    return {k:'rev',house:1,l:['Shot List','Day '+dayN(d),nm].filter(Boolean).join(' · '),foot:['Shot List','Day '+dayN(d),nm].filter(Boolean).join('  ·  '),file:['Shot List','D'+dayN(d),nm].filter(Boolean).join('_'),
      fn:th=>{if(!document.getElementById('rvpCss')){const x=document.createElement('style');x.id='rvpCss';x.textContent=pcss;document.head.appendChild(x)}return GroveHouse.sec(printDoc(d,ver,th))}}}

  // ---------- actions
  const save=()=>{if(typeof saveNow==='function')saveNow()};
  const need=()=>{if(!can()){toast('Revisions need Edit on the Sequencer');return false}return true};
  const verRec=(d,id)=>{const r=R(d);return r&&r.v.find(v=>v.id===id)};
  const draw=()=>render();
  const open_=d=>{if(!need())return false;if(locked(d)){toast(`Day ${dayN(d)} has been shot, so its revisions stay as they are`);draw();return false}return true};
  const put=(x,f,val)=>{const b=SEQ.shots[x.k];x[f]=val;x.o=(x.o||[]).filter(z=>z!==f);if(!b||x.add&&!b||!same(rowOf(x.k,b)[f],val))x.o.push(f)};
  // the revision's own row for a shot, made the first time a shot that joined the day later is changed in it
  const mine=(d,v,k)=>{let x=v.rows.find(y=>y.k===k);if(!x&&SEQ.shots[k]&&dayShots(d).includes(k))v.rows.push(x=Object.assign(rowOf(k,SEQ.shots[k]),{o:[]}));return x};
  document.addEventListener('pointerdown',ev=>{if(menuOpen&&!(ev.target.closest&&ev.target.closest('.rv-menu,[aria-label="More"]'))){menuOpen=false;setTimeout(draw,0)}},true);
  // a shot that only exists in a revision (added there), for the Day Tracker
  function find(k){for(const d in (SEQ.rev||{}))for(const v of SEQ.rev[d].v||[]){const x=v.rows.find(y=>y.k===k);if(x)return Object.assign({id:k,blk:null,reh:null,reset:'Normal',dn:[]},x)}return null}
  // a shot as the day uses it: the current revision's values over the Shot List's
  function shotFor(d,k){const v=curOf(d);const x=v&&live(d,v).find(y=>y.k===k);if(!x||x.cut)return null;
    return Object.assign({},SEQ.shots[k]||{id:k,blk:null,reh:null,reset:'Normal',ov:null,notes:'',dn:[]},{id:k,sc:x.sc,sh:x.sh,type:x.type,lens:x.lens,rig:x.rig,mv:x.mv,light:x.light,act:x.act,cast:x.cast,tk:x.tk})}
  // the row the cursor was last in, for a shot added there: its own scene's; else the scene's last shot of the day
  let lastRow=null;document.addEventListener('focusin',ev=>{const t=ev.target,tr=t&&t.closest&&t.closest('.rv-t tr[data-k]');if(tr)lastRow=tr.dataset.k});
  function under(d,v,sc){const on=live(d,v).filter(x=>!x.cut);const x=on.find(y=>y.k===lastRow);if(x&&String(x.sc)===sc)return x.k;
    const ord=dayShots(d);const L=on.filter(y=>String(y.sc)===sc&&ord.includes(y.k)).sort((p,q)=>ord.indexOf(p.k)-ord.indexOf(q.k));const add=on.filter(y=>String(y.sc)===sc&&y.add);return add.length?add[add.length-1].k:L.length?L[L.length-1].k:''}
  if(window.GroveGo&&GroveGo.view)GroveGo.view('seq','rev',()=>({tab,rDay,rSel}),o=>{({tab=tab,rDay=rDay,rSel=rSel}=o)});
  window.GroveRev={versions,REVC,find,shotFor,fix,on,rows:dayRows,rowAt,letters,locked,name:d=>{const v=curOf(d);return v?col(v.col)[0]+' Revision':''},cur1:d=>(curOf(d)||{}).id||null,
    tab(t){tab=t==='rv'?'rv':'sl';try{sessionStorage.setItem('g.slTab',tab)}catch(x){}cmp=null;menuOpen=false;if(typeof seqSel!=='undefined')seqSel=null;draw()},
    day(v){rDay=+v;rSel='master';cmp=null;menuOpen=false;draw()},
    pick(id){rSel=id;cmp=null;menuOpen=false;draw()},
    menu(ev){if(ev)ev.stopPropagation();menuOpen=!menuOpen;draw()},
    revise(d){if(!open_(d))return;const r=RW(d);const base=curOf(d);const rows=clone(base?live(d,base):masterRows(d).map(x=>Object.assign(x,{o:[]})));const n=Math.max(0,...r.v.map(v=>v.col))+1;
      const u=window.CFAccount&&CFAccount.user();const h=H();const role=h&&h.member&&h.member()&&h.member().r;const by=[(u&&(u.displayName||u.email))||'',role||''].filter(Boolean).join(' · ');
      const id='v'+nid();r.v.push({id,col:n,at:today(),by,rows});rSel=id;cmp=null;save();draw()},
    set(d,vid,k,f,val){if(!open_(d))return;const v=verRec(d,vid);if(!v)return;const x=mine(d,v,k);if(!x)return;val=String(val??'');
      put(x,f,f==='tk'?(val.trim()===''?'':Math.max(0,Math.round(+val||0))):f==='type'||f==='mv'?val.split(',').map(z=>z.trim()).filter(Boolean):val.trim());save();draw()},
    // one of a list put on or taken off a shot: Type, Movement, Cast
    tog(d,vid,k,f,val){if(!open_(d))return;const v=verRec(d,vid);if(!v)return;const x=mine(d,v,k);if(!x)return;const now=(live(d,v).find(y=>y.k===k)||x)[f]||[];const w=f==='cast'?+val:String(val);
      const L=now.some(y=>String(y)===String(w))?now.filter(y=>String(y)!==String(w)):now.concat([w]);put(x,f,f==='cast'?L.map(Number).sort((p,q)=>p-q):L);save();draw()},
    add(d,vid,sc){if(!open_(d))return;const v=verRec(d,vid);if(!v)return;sc=String(sc);const af=under(d,v,sc);const sh=seqNextShot(sc);
      v.rows.push({k:'rv'+nid(),...(af?{af}:{}),sc,sh,type:[],lens:'',rig:'',mv:[],light:'',act:'',cast:((S[sc]||{}).cast||[]).slice(),tk:'',add:1,o:REVF.slice()});save();draw();setTimeout(()=>{const L=document.querySelectorAll('.rv-t td.ac input');if(L.length)L[L.length-1].focus()},40)},
    cut(d,vid,k){if(!open_(d))return;const v=verRec(d,vid);if(!v)return;const x=mine(d,v,k);if(!x)return;if(x.add&&!SEQ.shots[k])v.rows=v.rows.filter(y=>y.k!==k);else if(x.cut)delete x.cut;else x.cut=1;save();draw()},
    cur(d,vid){if(!open_(d))return;const r=RW(d);r.cur=vid||null;menuOpen=false;save();draw()},
    /* the revision becomes the Shot List (D2): its changes are written onto the shots, an added shot joins the list and the day, and an omitted
       one comes off the day and waits with the shots that have none. The revision stays in the list, no longer needed to hold the day */
    main(d,vid){if(!open_(d))return;menuOpen=false;const v=verRec(d,vid);if(!v)return;const L=live(d,v),nm=X=>X.map(x=>e(shotNm(x))).join(', '),A=L.filter(x=>!x.cut&&!SEQ.shots[x.k]),O=L.filter(x=>x.cut&&dayShots(d).includes(x.k)),C=L.filter(x=>!x.cut&&SEQ.shots[x.k]&&x.o.length);
      modal(`<h2>Make ${e(col(v.col)[0])} Revision the Shot List?</h2><ul style="margin:6px 0 14px;padding-left:20px">${[['Changed',C],['Added',A],['Taken Off Day '+dayN(d),O]].filter(x=>x[1].length).map(([t,X])=>`<li><b>${t}</b> ${nm(X)}</li>`).join('')||'<li>No Changes</li>'}</ul><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GroveRev.mainGo(${d},${a(vid)})">Make It the Shot List</button></div>`)},
    mainGo(d,vid){closeModal();if(!open_(d))return;const v=verRec(d,vid);if(!v)return;const L=live(d,v),sd=seqDayOf(d);
      // where each added shot sits is read before anything moves
      const ord=overlay(d,v,()=>SEQ.days[d].rows.slice());const cutK=new Set(L.filter(x=>x.cut).map(x=>x.k));
      for(const x of L){if(x.cut)continue;const b=SEQ.shots[x.k];if(b){for(const f of x.o)b[f]=clone(x[f]??'');const r0=v.rows.find(y=>y.k===x.k);if(r0)r0.o=[]}
        else{SEQ.shots[x.k]=Object.assign(seqNew(x.k,x.sc),{sh:x.sh},Object.fromEntries(REVF.map(f=>[f,clone(x[f]??(f==='tk'?null:''))])));if(x.tk==='')SEQ.shots[x.k].tk=null;const r0=v.rows.find(y=>y.k===x.k);if(r0){r0.o=[];delete r0.ov;delete r0.tot}}}
      for(const k of cutK)if(SEQ.shots[k])SEQ.shots[k].off=1;
      sd.rows=ord;const g=R(d);if(g.cur)g.cur=null;rSel='master';cmp=null;save();draw()},
    del(d,vid){if(!open_(d))return;menuOpen=false;const v=verRec(d,vid);if(!v)return;const nm=col(v.col)[0]+' Rev.';
      modal(`<h2>Delete ${e(nm)} for Day ${dayN(d)}?</h2><div style="margin:6px 0 14px">The Shot List and the other versions stay as they are.</div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GroveRev.delGo(${d},${a(vid)})">Delete</button></div>`)},
    delGo(d,vid){const r=R(d);closeModal();if(!r||!open_(d))return;r.v=r.v.filter(v=>v.id!==vid);if(r.cur===vid)r.cur=null;if(rSel===vid)rSel='master';save();draw()},
    compare(d,id){const L=versions(d);const i=L.findIndex(v=>v.id===id);const b=L[i];const base=baseOf(d,L,i)||L[Math.min(1,L.length-1)];cmp={a:base.id===b.id?L[0].id:base.id,b:b.id};menuOpen=false;draw()},
    cmpSet(k,v){if(cmp){cmp[k]=v;draw()}},cmpClose(){cmp=null;draw()},
    print(d,id){const ver=versions(d).find(v=>v.id===id);if(!ver||!window.GroveLook)return;menuOpen=false;GroveLook.open([printItem(d,ver)],['rev'],'Shot List')},
    _state:()=>({tab,rDay,rSel,cmp})};
})();
