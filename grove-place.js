/* The Grove · Placements (Clearances & Releases). Agreed Dec 11 ("### Placements tab") + the Dec 13 step 2 mock (screen 1,
   "Agree with all"): both book terms ticked ON by default, untickable per deal; each ticked approval term makes its own
   dated checkpoint; Director's view hides deal, money, agreement upload and brand contact (keeps promises, checkpoints,
   credit wording).
   A placement = a Brands & Logos clearance with a deal (clc~<id>.pl). One row per brand. Signing marks the clearance Cleared.
   The tab appears only after "Make it a placement" on a clearance.
     clc~<id>.pl  {prod, deal Loan|Gift|Paid|Mix, st 1–5, pass, ret (loan return ISO), terms {dig,pub,scr,rc,fc},
                   prom [{id, sc, how, min, note}], cat, ex, avoid, credit, cut, cp {key:{d, done}}, sch (school rules checked)}
     sens clc~<id> (money): pf fee, ph held back, pk in-kind value, pays [{d, a, paid}], ct {n, who, ph, em},
                   pli {key: sig} accepted in Budget Incoming, pln {key: sig} denied
     clg~<id>     the signed agreement (uploaded like every paper here)
     clear.plo    {sc: note} scenes she marked Open to placement;  clear.plp {tone, aud, rel, lead}  pitch sheet facts
   Flags only (never blocks): a promised scene omitted or Not shot on a DPR; a competing brand in the same category when
   exclusive; a school production → check the agreement against the school's rules.
   Feeds (never automatic): Production & Set Needs (loan = Borrowed with return date, gift = ends in Wrap as Kept),
   Budget & Books Incoming (fee = Financing Plan income, in-kind = cost avoided), Credits (wording as a suggestion),
   Delivery (proof stills, brand as recipient), Production Timeline (outreach start, approvals, payments, return),
   call sheet Elements (signed promises on that day). Prints: Pitch sheet and Obligations sheet. */
(function(){
  'use strict';
  const K=()=>GroveClear._k;
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const a=v=>e(JSON.stringify(v));
  const ST=['Prospect','Pitched','In talks','Signed','Proof sent'];
  const HOW=['Background','Seen','Handled','Mentioned in dialogue'];
  const DEAL=['Loan','Gift','Paid','Mix'];
  // key, wording, on by default, checkpoint it creates ('' = none)
  const TERMS=[['dig','Digital changes to the product need the brand’s approval',1,'Any digital change approved'],
    ['pub','The brand can’t publicize the placement without our consent',1,''],
    ['scr','The brand approves the script pages',0,'Script pages approved'],
    ['rc','The brand sees the rough cut',0,'Rough cut seen'],
    ['fc','The brand approves the final cut',0,'Final cut approved']];
  let sel=null,dirV=false,dirPick=null;
  const css=`
  .cl-pltg{display:inline-block;font-size:9.5px;font-weight:900;letter-spacing:.05em;padding:1px 5px;margin-left:6px;vertical-align:1px;white-space:nowrap;border:1px solid #111;color:#111;background:#fff}
  .pl-st{display:inline-block;font:900 11px Lato,sans-serif;padding:2px 8px;border:1.5px solid #111;color:#111;background:#fff;white-space:nowrap}
  .pl-st.sg{background:#111;color:#fff}.pl-st.ps{border-color:#6b6b6b;border-style:dashed}
  .pl-fl{display:inline-block;font-size:9.5px;font-weight:900;letter-spacing:.05em;padding:1px 5px;margin:3px 6px 0 0;white-space:nowrap;background:#fbe3cf;color:#7a3400}
  .pl-fl.r{background:#f8d9dc;color:#8a0010}
  .pl-fls{display:flex;flex-direction:column;gap:5px;margin-top:10px}.pl-fls div{font-size:12.5px;font-weight:700;padding:6px 9px;background:#fbe3cf;color:#5a2600}.pl-fls div.r{background:#f8d9dc;color:#8a0010}
  .pl-terms label{display:flex;gap:8px;align-items:flex-start;margin:7px 0;font-weight:700;font-size:13px;color:#111}.pl-terms input{accent-color:#bd5103;width:15px;height:15px;margin:1px 0 0;flex:0 0 auto}
  .pl-pr{width:100%;border-collapse:collapse;margin-top:10px;font-size:12.5px}.pl-pr th{background:#bd5103;color:#fff;text-align:left;font:900 10.5px Lato,sans-serif;letter-spacing:.5px;text-transform:uppercase;padding:5px 6px}
  .pl-cf{display:block;padding:7px 0;font-size:13.5px;color:#111}
  .pl-pr td{border-bottom:1px solid #e6dccb;padding:4px 4px;vertical-align:top}.pl-pr select,.pl-pr input{font:inherit;font-size:12.5px;border:1.5px solid #c9c0b0;padding:3px 4px;width:100%;min-width:0;background:#fff;color:#111}
  .pl-pr .x{border:0;background:none;color:#111;font-size:14px;cursor:pointer}
  .pl-cp{display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid #eee5d6;font-size:13px;color:#111}.pl-cp:last-child{border-bottom:0}
  .pl-cp label{display:flex;gap:8px;align-items:center;font-weight:700;flex:1;min-width:0}.pl-cp input[type=checkbox]{accent-color:#bd5103;width:15px;height:15px;margin:0}
  .pl-cp input[type=date]{font:inherit;font-size:12.5px;border:1.5px solid #c9c0b0;padding:3px 4px;background:#fff;color:#111}.pl-cp .dn{text-decoration:line-through}
  .pl-pay{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto auto;gap:6px;align-items:center;margin-top:6px}
  .pl-pay input{font:inherit;font-size:12.5px;border:1.5px solid #c9c0b0;padding:4px 5px;min-width:0;width:100%;background:#fff;color:#111}
  .pl-ro{font-size:13px;color:#111;padding:2px 0}.pl-ro b{display:block;font:900 10.5px Lato,sans-serif;text-transform:capitalize;margin-bottom:2px}
  .pl-open td input{font:inherit;font-size:13px;border:1.5px solid #c9c0b0;padding:4px 6px;width:100%;background:#fff;color:#111}
  .pl-dir{font:900 11px Lato,sans-serif;letter-spacing:.5px;padding:4px 9px;background:#111;color:#fff}
  .pl-pick{border:1px solid #d9d2c4;background:#fff;max-height:240px;overflow:auto;margin-top:6px}.pl-pick button{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid #eee5d6;background:#fff;padding:7px 9px;font:inherit;font-size:13px;color:#111;cursor:pointer}.pl-pick button:hover{background:#fbf3e7}
  .clp label.pl-ck{display:flex;flex-direction:row;gap:8px;align-items:flex-start;font-weight:700;font-size:13px;color:#111}.clp label.pl-ck input{width:15px;height:15px;padding:0;margin:1px 0 0;flex:0 0 auto;accent-color:#bd5103}
  .clp label.pl-ck>span{display:inline;font:700 13px Lato,sans-serif;letter-spacing:0;text-transform:none;margin:0}
  @media (max-width:700px){.pl-pay{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}`;
  (function(){const s=document.createElement('style');s.id='plCss';s.textContent=css;document.head.appendChild(s)})();

  // ---------- data
  const all=()=>{try{return K().all('clc').filter(c=>c.pl)}catch(x){return []}};
  const get=id=>{const c=K().get(id);return c&&c.pl?c:null};
  const P=c=>Object.assign({prod:'',deal:'Gift',st:1,terms:{},prom:[],cp:{}},c.pl||{});
  const ed=()=>K().canEdit();
  const mon=()=>K().seeMoney();
  const emon=()=>K().editMoney();
  const dirView=()=>!mon()||dirV;
  const m=id=>K().mny(id);
  const num=v=>K().num(v);const money=n=>K().money(n);
  const cfg=()=>K().cfg();
  const term=(p,k)=>{const t=(p.terms||{})[k];if(t===undefined){const d=TERMS.find(x=>x[0]===k);return !!(d&&d[2])}return !!t};
  const scList=()=>typeof S==='undefined'?[]:Object.keys(S).sort((x,y)=>parseFloat(x)-parseFloat(y)||String(x).localeCompare(String(y)));
  const slug=sc=>{const s=(typeof S!=='undefined'&&S[sc])||{};return `${s.ie?s.ie+'. ':''}${s.set||''}`.trim()};
  const dayOfSc=sc=>{try{return typeof BOARD!=='undefined'&&S[sc]?dayOf(BOARD,sc):null}catch(x){return null}};
  const promScs=p=>[...new Set((p.prom||[]).map(r=>String(r.sc||'')).filter(Boolean))].sort((x,y)=>parseFloat(x)-parseFloat(y));
  const firstShoot=()=>{try{const ks=Object.keys(DAYS).map(Number).sort((x,y)=>x-y);const L=ks.map(k=>DAYS[k].iso).filter(Boolean);return L.length?{a:L[0],b:L[L.length-1]}:null}catch(x){return null}};
  const addDays=(s,n)=>{const [y,mo,d]=s.split('-').map(Number);const t=new Date(y,mo-1,d+n);return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`};
  function put(c,p){const x=Object.assign({},c);x.pl=p;K().put('clc',x)}
  function mut(id,fn){const c=get(id);if(!c||!ed())return;const p=JSON.parse(JSON.stringify(P(c)));if(fn(p,c)===false)return;put(c,p);render()}
  function mutM(id,fn){if(!emon())return;const h=K().H();const o=JSON.parse(JSON.stringify(m(id)||{}));if(fn(o)===false)return;h.sensPut(id,'money',o);render()}

  // checkpoints: each ticked approval term + proof stills after lock + a loan's return
  function checkpoints(p){const L=[];for(const [k,,,lab] of TERMS)if(lab&&term(p,k))L.push({k,lab});L.push({k:'proof',lab:'Proof stills sent'});if(p.deal==='Loan'||p.deal==='Mix'&&p.ret)L.push({k:'ret',lab:'Loan returned'});
    return L.map(x=>{const c=(p.cp||{})[x.k]||{};return Object.assign(x,{d:x.k==='ret'?(c.d||p.ret||''):(c.d||''),done:!!c.done})})}

  // ---------- flags
  // a scene's status is the Script Supervisor's Log's (1.8, Shoot 65); counted once set there or the day's DPR is filed
  function dprMiss(sc){const out=[];if(!(window.GroveDPR&&GroveDPR.scStat))return out;let ks=[];try{ks=Object.keys(DAYS).map(Number).sort((x,y)=>x-y)}catch(z){}
    for(const d of ks){let L=[];try{L=GroveDPR.scStat(d)}catch(z){continue}const x=L.find(r=>String(r.sc)===String(sc));if(x&&x.counted&&(x.st==='Not shot'||x.st==='Omitted'))out.push({d,st:x.st})}return out}
  function flags(c){const p=P(c);if(p.pass)return [];const out=[];
    for(const sc of promScs(p)){if(typeof S!=='undefined'&&!S[sc])out.push({t:`SC ${sc} OMITTED`,l:`Sc ${sc} is promised but no longer in the script.`,r:1});
      else for(const x of dprMiss(sc))out.push({t:`SC ${sc} ${x.st.toUpperCase()} · DAY ${x.d}`,l:`Sc ${sc} is promised and Day ${x.d}'s Script Supervisor's Log marks it ${x.st}.`,r:1})}
    if(p.ex&&String(p.cat||'').trim()){const cat=String(p.cat).trim().toLowerCase();const re=new RegExp('\\b'+cat.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'s?\\b','i');
      for(const o of K().all('clc')){if(o.id===c.id||o.nn)continue;const op=o.pl?P(o):null;if(op&&op.pass)continue;
        const same=op?String(op.cat||'').trim().toLowerCase()===cat:o.kind==='Brands & Logos'&&re.test(o.n||'');if(same)out.push({t:'COMPETING BRAND',l:`${o.n||'Another brand'} is also on screen in ${p.cat} (this deal is exclusive).`})}}
    if(K().isNYU()&&p.st>=3&&!p.sch)out.push({t:'CHECK NYU RULES',l:'School production: check the agreement against NYU’s rules (educational use).'});
    return out}

  // ---------- page
  function html(){const L=all();const E=ed();const dv=dirView();const C=cfg();const open=C.plo||{};
    if(sel&&!get(sel))sel=null;
    const nF=L.reduce((n,c)=>n+flags(c).length,0);
    let h=`<div class="cl-top"><h1>Placements</h1><div class="sp">${mon()?K().seg(["Producer’s view","Director’s view"],dirV?"Director’s view":"Producer’s view",'_plView'):'<span class="pl-dir">Director’s view</span>'}
      ${L.length||Object.keys(open).length?`<button class="cl-btn" onclick="GrovePlace.print('pitch')">Pitch sheet</button><button class="cl-btn" onclick="GrovePlace.print('obl')">Obligations sheet</button>`:''}${E?`<button class="cl-btn o" onclick="GrovePlace.add()">+ Placement</button>`:''}</div></div>`;
    h+=`<div class="cl-sum"><span><b>${L.filter(c=>!P(c).pass).length}</b>placement${L.length===1?'':'s'}</span><span><b>${L.filter(c=>!P(c).pass&&P(c).st>=4).length}</b>signed</span>${nF?`<span class="bad"><b>${nF}</b>flag${nF===1?'':'s'}</span>`:''}</div>`;
    const W=dv?[0,190,130,150]:[0,120,56,150,76,92],HD=dv?['Brand','Product','Scenes','Status']:['Brand','Product','Deal','Value','Scenes','Status'];
    const rows=L.map(c=>{const p=P(c);const F=flags(c);const mm=dv?{}:m(c.id);
      const val=[];if(!dv){const f=num(mm.pf),hb=num(mm.ph),k=num(mm.pk);if(f!=null)val.push(money(f)+(hb?` · ${money(hb)} held`:''));if(k!=null)val.push(money(k)+' in-kind');if(p.ret&&(p.deal==='Loan'||p.deal==='Mix'))val.push('return '+K().md(p.ret))}
      const st=p.pass?`<span class="pl-st ps">Passed</span>`:`<span class="pl-st ${p.st>=4?'sg':''}">${ST[p.st-1]}</span>`;
      return `<tr class="r ${sel===c.id?'on':''}" onclick="GrovePlace.pick('${c.id}')"><td><b>${e(c.n||'Untitled')}</b>${F.length?`<div>${F.map(f=>`<span class="pl-fl ${f.r?'r':''}">${e(f.t)}</span>`).join('')}</div>`:''}</td><td>${e(p.prod)}</td>${dv?'':`<td>${e(p.deal)}</td><td>${e(val.join(' · '))}</td>`}<td>${e(promScs(p).map(s=>'Sc '+s).join(', '))}</td><td>${st}</td></tr>`}).join('');
    h+=K().grp('p:list','Placements',String(L.length),L.length?K().tbl(W,HD,rows):`<div style="padding:4px 16px 16px">${E?'Make a Brands & Logos clearance a placement, or add one here.':'No placements yet.'}</div>`,'',true);
    // scenes open to placement (hers) + the script's brand flags as suggestions
    const ids=Object.keys(open).filter(sc=>typeof S==='undefined'||S[sc]).sort((x,y)=>parseFloat(x)-parseFloat(y));
    const sug=[];try{const pl=new Set(L.flatMap(c=>promScs(P(c))));for(const c of K().all('clc')){if(c.pl||c.nn||c.kind!=='Brands & Logos')continue;for(const sc of K().cScenes(c))if(!open[sc]&&!sug.some(x=>x.sc===sc))sug.push({sc,n:c.n,id:c.id,pl:pl.has(sc)})}}catch(x){}
    const orow=sc=>`<tr><td><b>Sc ${e(sc)}</b> · ${e(slug(sc))}${dayOfSc(sc)?` · Day ${dayOfSc(sc)}`:''}</td><td>${E?`<input aria-label="What could go in Sc ${e(sc)}" placeholder="What could go here" value="${e(open[sc]||'')}" onchange="GrovePlace.openNote(${a(sc)},this.value)">`:e(open[sc]||'')}</td><td class="act">${E?`<button class="cl-a" aria-label="Remove Sc ${e(sc)}" onclick="GrovePlace.openTog(${a(sc)},false)">✕</button>`:''}</td></tr>`;
    let ob=ids.length?K().tbl([0,280,40],['Scene','Could go here',''],ids.map(orow).join('')).replace('<table class="cl-t"','<table class="cl-t pl-open"'):'';
    if(E){const rest=scList().filter(sc=>!open[sc]);ob+=`<div style="padding:8px 16px 4px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><select class="cl-fld" aria-label="Mark a scene open to placement" onchange="if(this.value)GrovePlace.openTog(this.value,true)"><option value="">+ Scene open to placement</option>${rest.map(sc=>`<option value="${e(sc)}">Sc ${e(sc)} · ${e(slug(sc))}</option>`).join('')}</select></div>`}
    if(E&&sug.length)ob+=`<div style="padding:6px 16px 14px"><div class="lbx" style="margin-bottom:4px">From the script’s brand flags</div>${sug.map(x=>`<div class="pl-cp"><span style="flex:1"><b>Sc ${e(x.sc)}</b> · ${e(x.n)}</span><button class="cl-btn s" onclick="GrovePlace.openTog(${a(x.sc)},true)">Open to placement</button></div>`).join('')}</div>`;
    if(!ob)ob=`<div style="padding:4px 16px 16px">No scenes marked yet.</div>`;
    h+=K().grp('p:open','Open to placement',String(ids.length),ob,'',!!ids.length||!!sug.length);
    // pitch sheet facts
    const pp=Object.assign({tone:'',aud:'',rel:'',lead:8},C.plp||{});const fs=firstShoot();
    const F=(k,l,ph)=>`<label style="display:flex;flex-direction:column;gap:3px"><span class="lbx">${l}</span><input class="cl-fld" style="width:100%;min-width:0" aria-label="${l}" placeholder="${ph||''}" value="${e(pp[k]??'')}" ${E?'':'disabled'} onchange="GrovePlace.pp('${k}',this.value)"></label>`;
    h+=K().grp('p:pitch','Pitch sheet',fs?`Shoot ${K().md(fs.a)}${fs.b!==fs.a?' – '+K().md(fs.b):''}`:'',`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;padding:4px 16px 16px">${F('tone','Tone','e.g. warm, rural, bittersweet')}${F('aud','Audience','e.g. festival audiences, 25–45')}${F('rel','Release','e.g. festival run from fall 2027')}${F('lead','Outreach starts (weeks before the shoot)','')}</div>`,'',false);
    return h}

  // ---------- the side panel
  function panel(){const c=sel&&get(sel);if(!c)return '';const id=c.id,p=P(c),E=ed(),dis=E?'':'disabled',dv=dirView(),mm=dv?{}:m(id),EM=emon()&&!dv,dm=EM?'':'disabled';const F=flags(c);const h=K().H();
    const inp=(l,k,o)=>`<label${o&&o.full?' class="full"':''}><span>${l}</span><input ${o&&o.type?`type="${o.type}"`:''} aria-label="${l}" value="${e(p[k]??'')}" ${dis} onchange="GrovePlace.set('${id}','${k}',this.value)"></label>`;
    const mi=(l,k)=>`<label><span>${l}</span><input class="n" aria-label="${l}" value="${num(mm[k])==null?'':money(num(mm[k]))}" ${dm} onchange="GrovePlace.money('${id}','${k}',this.value)"></label>`;
    let b=`<div class="clp"><div class="hd"><input class="nm" aria-label="Brand" value="${e(c.n||'')}" ${dis} onchange="GrovePlace.name('${id}',this.value)"><button class="cl-btn" aria-label="Close" onclick="GrovePlace.pick(null)">✕</button></div>`;
    b+=p.pass?`<div class="chips"><span class="pl-st ps">Passed</span>${E?`<button class="cl-a" onclick="GrovePlace.set('${id}','pass',false)">Reopen</button>`:''}</div>`
      :`<div class="steps" role="group" aria-label="Status">${ST.map((w,i)=>`<button type="button" class="${p.st===i+1?'on':i+1<p.st?'past':''}" ${dis} onclick="GrovePlace.set('${id}','st',${i+1})">${w}</button>`).join('')}</div>`;
    if(F.length)b+=`<div class="pl-fls">${F.map(f=>`<div class="${f.r?'r':''}">${e(f.l)}</div>`).join('')}</div>`;
    b+=`<div class="g2">${inp('Product','prod',{full:1})}</div>`;
    if(!dv){b+=`<details open><summary>Deal</summary><div class="g2"><label><span>Deal</span><select aria-label="Deal" ${dis} onchange="GrovePlace.set('${id}','deal',this.value)">${DEAL.map(x=>`<option ${p.deal===x?'selected':''}>${x}</option>`).join('')}</select></label>
        ${p.deal==='Loan'||p.deal==='Mix'?inp('Return by','ret',{type:'date'}):'<span></span>'}
        ${p.deal==='Paid'||p.deal==='Mix'?mi('Fee','pf')+mi('Held back until proof','ph'):''}${p.deal!=='Paid'?mi('In-kind value','pk'):''}</div>
        <div style="margin-top:10px"><span class="cl-lbl">Payments</span>${(mm.pays||[]).map((x,i)=>`<div class="pl-pay"><input type="date" aria-label="Payment date" value="${e(x.d||'')}" ${dm} onchange="GrovePlace.pay('${id}',${i},'d',this.value)"><input aria-label="Payment amount" placeholder="Amount" value="${num(x.a)==null?'':money(num(x.a))}" ${dm} onchange="GrovePlace.pay('${id}',${i},'a',this.value)"><label class="pl-ck" style="align-items:center"><input type="checkbox" ${x.paid?'checked':''} ${dm} onchange="GrovePlace.pay('${id}',${i},'paid',this.checked)"><span>Paid</span></label>${EM?`<button class="cl-a" aria-label="Remove payment" onclick="GrovePlace.pay('${id}',${i},'del')">✕</button>`:'<span></span>'}</div>`).join('')}
        ${EM?`<button class="cl-a" style="margin-top:6px" onclick="GrovePlace.pay('${id}',-1,'add')">+ Payment</button>`:''}</div>
        ${K().isNYU()?`<div class="pl-terms pl-sch"><label class="pl-ck"><input type="checkbox" ${p.sch?'checked':''} ${dis} onchange="GrovePlace.set('${id}','sch',this.checked)"><span>Agreement checked against NYU’s rules (educational use)</span></label></div>`:''}</details>`;
      const ct=mm.ct||{};const ci=(l,k)=>`<label><span>${l}</span><input aria-label="${l}" value="${e(ct[k]||'')}" ${dm} onchange="GrovePlace.ct('${id}','${k}',this.value)"></label>`;
      // 1.8 home 9 (agreed Dec 20): a brand picked from People & Vendors only shows here; its home is People & Vendors (private to its
      // owner), so the placement keeps a shared copy that follows the vendor the next time the owner opens this placement
      if(ct.pv)follow(id,ct);
      const cf=(l,k)=>`<label><span>${l}</span><span class="pl-cf">${ct[k]?`<button type="button" class="ggo" onclick="GrovePlace.toPV('${e(ct.pv)}')">${e(ct[k])}</button>`:''}</span></label>`;
      b+=`<details ${ct.n||ct.who||dirPick===id?'open':''}><summary>Brand contact</summary><div class="g2">${ct.pv?cf('Brand or agency','n')+cf('Contact','who')+cf('Phone','ph')+cf('Email','em'):ci('Brand or agency','n')+ci('Contact','who')+ci('Phone','ph')+ci('Email','em')}</div>${EM?`<div style="margin-top:8px;display:flex;gap:10px;flex-wrap:wrap"><button class="cl-a" onclick="GrovePlace.dir('${id}')">${dirPick===id?'Close':ct.pv?'Change':'From People & Vendors'}</button>${ct.pv?`<button class="cl-a" onclick="GrovePlace.unlink('${id}')">Type it here instead</button>`:''}${dirPick===id?dirList(id):''}</div>`:''}</details>`;
      const file=h&&h.get('clg~'+id.slice(4));
      b+=`<details ${file?'open':''}><summary>Signed agreement</summary><div class="g2">${file&&file.d?`<div class="full cl-file"><b>${e(file.d.n||'Agreement')}</b><button class="cl-a" onclick="GroveClear.viewFile('clg~${id.slice(4)}')">Open${window.GROVE_AR||''}</button>${E?`<button class="cl-a" onclick="GroveClear.dropFile('${id}','clg~')">Remove</button>`:''}</div>`
        :E?`<div class="full cl-drop" ondragover="event.preventDefault();this.classList.add('dr')" ondragleave="this.classList.remove('dr')" ondrop="event.preventDefault();this.classList.remove('dr');GroveClear.take('${id}',event.dataTransfer.files[0],'clg~')" onclick="GroveClear.upload('${id}','clg~')">${K().busy[id+'clg~']?'Adding…':'Drop the signed agreement here, or choose a file'}</div>`:'<b>None</b>'}</div></details>`}
    b+=`<details open><summary>Terms</summary><div class="pl-terms">${TERMS.map(([k,l])=>`<label class="pl-ck"><input type="checkbox" ${term(p,k)?'checked':''} ${dv||!E?'disabled':''} onchange="GrovePlace.term('${id}','${k}',this.checked)"><span>${e(l)}</span></label>`).join('')}</div></details>`;
    const sco=sc=>scList().map(x=>`<option value="${e(x)}" ${String(x)===String(sc)?'selected':''}>Sc ${e(x)}</option>`).join('');
    b+=`<details open><summary>Promises</summary>${(p.prom||[]).length?`<table class="pl-pr"><colgroup><col style="width:72px"><col style="width:116px"><col style="width:78px"><col></colgroup><thead><tr><th>Scene</th><th>How</th><th>Min. time</th><th>Note</th>${E?'<th style="width:22px"></th>':''}</tr></thead><tbody>${p.prom.map(r=>`<tr>
        <td><select aria-label="Scene" ${dis} onchange="GrovePlace.prom('${id}','${r.id}','sc',this.value)">${S&&S[r.sc]?'':`<option value="${e(r.sc)}" selected>Sc ${e(r.sc)} (gone)</option>`}${sco(r.sc)}</select></td>
        <td><select aria-label="How" ${dis} onchange="GrovePlace.prom('${id}','${r.id}','how',this.value)">${HOW.map(x=>`<option ${r.how===x?'selected':''}>${x}</option>`).join('')}</select></td>
        <td><input aria-label="Minimum screen time" placeholder="e.g. 3 sec" value="${e(r.min||'')}" ${dis} onchange="GrovePlace.prom('${id}','${r.id}','min',this.value)"></td>
        <td><input aria-label="Note" value="${e(r.note||'')}" ${dis} onchange="GrovePlace.prom('${id}','${r.id}','note',this.value)"></td>${E?`<td><button class="x" aria-label="Remove promise" onclick="GrovePlace.prom('${id}','${r.id}','del')">✕</button></td>`:''}</tr>`).join('')}</tbody></table>`:''}
      ${E?`<button class="cl-a" style="margin-top:8px" onclick="GrovePlace.prom('${id}','','add')">+ Promise</button>`:(p.prom||[]).length?'':'<div class="pl-ro">None yet.</div>'}
      <div class="g2" style="margin-top:6px">${inp('Exclusive in (category)','cat')}<label class="pl-ck" style="align-items:center;align-self:end;padding-bottom:9px"><input type="checkbox" ${p.ex?'checked':''} ${dis} onchange="GrovePlace.set('${id}','ex',this.checked)"><span>Exclusive</span></label>
        ${inp('Contexts to avoid','avoid',{full:1})}${inp('Credit wording','credit',{full:1})}${inp('If it’s cut','cut',{full:1})}</div></details>`;
    b+=`<details open><summary>Checkpoints</summary>${checkpoints(p).map(x=>`<div class="pl-cp"><label class="pl-ck" style="align-items:center"><input type="checkbox" ${x.done?'checked':''} ${dis} onchange="GrovePlace.cp('${id}','${x.k}','done',this.checked)"><span class="${x.done?'dn':''}">${e(x.lab)}</span></label><input type="date" aria-label="${e(x.lab)} date" value="${e(x.d)}" ${dis} onchange="GrovePlace.cp('${id}','${x.k}','d',this.value)"></div>`).join('')}</details>`;
    if(E&&!p.pass){const hasN=needOf(id);const send=[];if(p.deal!=='Paid')send.push(`<button class="cl-btn" onclick="GrovePlace.toNeeds('${id}')">${hasN?'Update in Needs':'Send to Needs'}</button>`);if(p.st>=4)send.push(`<button class="cl-btn" onclick="GrovePlace.toDeliv('${id}')">${delivOf(id)?'Open in Delivery':'Send to Delivery'}</button>`);
      b+=`<div class="ft">${send.join('')}${!dv?`<button class="cl-btn" onclick="GrovePlace.set('${id}','pass',true)">Passed</button>`:''}<button class="cl-btn" style="margin-left:auto" onclick="GrovePlace.unmake('${id}',this)">Not a placement</button></div>`}
    return b+'</div>'}
  // People & Vendors (the signed-in person's own directory): Brand or Agency vendors
  let DIR=null;
  // the shared copy follows the vendor: only the owner's own directory can be read, so it updates when they open the placement
  const pvCopy=o=>({n:String(o.company||'').trim(),who:cur(o.contact),ph:cur(o.phone),em:cur(o.email)});
  let following=false;
  function follow(id,ct){if(DIR===null){if(!following){following=true;loadDir().then(d=>{DIR=d;following=false;render()})}return}
    const o=DIR[ct.pv];if(!o)return;const x=pvCopy(o);if(['n','who','ph','em'].every(k=>(ct[k]||'')===x[k]))return;
    setTimeout(()=>{try{mutM(id,m=>{m.ct=Object.assign({},m.ct||{},x,{pv:ct.pv})})}catch(z){}},0)}
  async function loadDir(){const col=window.CFAccount&&CFAccount.collection('grove');if(!col)return {};try{const s=await col.where('kind','==','pv').get();const o={};s.docs.forEach(d=>o[d.id.slice(3)]=d.data());return o}catch(x){return {}}}
  const cur=v=>Array.isArray(v)?String(((v.find(x=>x&&x.cur)||v[0])||{}).v||''):String(v||'');
  function dirList(id){if(DIR===null)return `<div class="pl-pick"><button disabled>Loading…</button></div>`;const L=Object.entries(DIR).filter(([k,o])=>o.type==='vendor'&&/^(brand|agency)$/i.test(String(o.vtype||'').trim()));
    return `<div class="pl-pick">${L.length?L.map(([k,o])=>`<button onclick="GrovePlace.dirTake('${id}','${e(k)}')"><b>${e(o.company||o.contact||'Vendor')}</b> · ${e(o.vtype)}${cur(o.contact)?' · '+e(cur(o.contact)):''}</button>`).join(''):'<button disabled>No Brand or Agency vendors in your People &amp; Vendors.</button>'}</div>`}

  // ---------- feeds
  const needOf=id=>{const h=K().H();if(!h)return null;for(const [k,r] of h.records)if(r&&!r.x&&r.t==='nd'&&r.d&&r.d.pl===id)return Object.assign({},r.d,{id:k});return null};
  const delivOf=id=>{const h=K().H();const r=h&&h.get('dlv');return r&&r.d&&(r.d.dl||[]).find(x=>x.pl===id)};
  function toNeeds(id){const c=get(id);if(!c||!ed())return;const h=K().H();if(!['e','o'].includes(h.level('needs'))){toast('You can’t change Production & Set Needs.');return}const p=P(c);const ex=needOf(id);
    const scs=promScs(p).filter(sc=>S[sc]).join(', ');const base={n:p.prod||c.n,q:1,dept:'Props',from:c.n,sc:scs,note:`Placement · ${c.n}`,pl:id};
    const d=p.deal==='Gift'?Object.assign(base,{src:'buy',gift:1}):Object.assign(base,{src:'borrow',ret:p.ret||''});
    const nd=ex?Object.assign({},ex,{n:d.n,from:d.from,sc:d.sc,src:d.src,ret:d.ret,gift:d.gift}):Object.assign({st:p.st>=4?3:2,at:Date.now()},d);if(!d.gift)delete nd.gift;if(d.gift)delete nd.ret;
    const nid=ex?ex.id:'nd~'+K().nid();const o=Object.assign({},nd);delete o.id;h.put(nid,{t:'nd',ar:'needs',w:['needs'],d:o});toast(ex?'Updated in Production & Set Needs.':`${p.deal==='Gift'?'Gift':'Loan'} added to Production & Set Needs.`);render()}
  function toDeliv(id){const c=get(id);if(!c)return;const ex=delivOf(id);if(ex){GroveShell.tool('deliv','Deliveries');return}const h=K().H();if(!['e','o'].includes(h.level('deliv'))){toast('You can’t change Delivery.');return}
    const r=h.get('dlv');const o=JSON.parse(JSON.stringify((r&&r.d)||{}));o.dl=o.dl||[];const p=P(c);const pr=checkpoints(p).find(x=>x.k==='proof');
    o.dl.push({id:K().nid(),n:c.n||'Brand',due:(pr&&pr.d)||'',pl:id,items:[{id:K().nid(),k:'',n:'Proof stills',spec:promScs(p).length?'Promised scenes: '+promScs(p).map(s=>'Sc '+s).join(', '):'',src:'',st:'need'}]});
    h.put('dlv',{t:'dlv',ar:'deliv',w:['deliv'],d:o});toast(`${c.n} added to Delivery with proof stills.`);render()}
  // Budget & Books › Incoming: fee → Financing Plan income; in-kind → Financing Plan, cost avoided
  function incFacts(){if(!mon())return [];const out=[];for(const c of all()){const p=P(c),mm=m(c.id);const li=mm.pli||{},ln=mm.pln||{};
      const add=(key,kind,name,amt)=>{const s=`${kind}|${name}|${amt}`;if(!amt&&!li[key])return;if(li[key]===s||ln[key]===s)return;out.push({c,key,kind,name,amt,s,was:li[key]?+(li[key].split('|')[2]||0):null})};
      const fee=p.pass||!(p.deal==='Paid'||p.deal==='Mix')?0:(num(mm.pf)||0);const kind=p.pass||p.deal==='Paid'?0:(num(mm.pk)||0);
      add(c.id+':fee','SPONSOR',`${c.n} · placement fee`,fee);add(c.id+':kind','IN-KIND',`${c.n} · ${p.prod||'product'} (in-kind)`,kind)}return out}
  function incHTML(E){const F=incFacts();if(!F.length)return '';const th=GroveBB.theme();
    return `<div class="bb-card" style="overflow:visible"><table class="bb-t"><thead><tr>${['From','What','Goes to','Was → Now',''].map(x=>`<th style="background:${th}">${x}</th>`).join('')}</tr></thead><tbody>${F.map(f=>`<tr><td style="font-weight:900">Placements</td><td>${e(f.name)}</td><td>Financing Plan · ${f.kind==='IN-KIND'?'In-kind (cost avoided)':'Income'}</td><td>${f.was==null?'—':money(f.was)} → <b>${money(f.amt)}</b></td>
      <td style="text-align:right;white-space:nowrap">${E?`<button class="bb-btn s o" onclick="GrovePlace.incAcc(${a(f.key)})">Accept</button> <button class="bb-btn s" onclick="GrovePlace.incDeny(${a(f.key)})">Deny</button> `:''}<button class="bb-btn s" onclick="GrovePlace.open('${f.c.id}')">Review</button></td></tr>`).join('')}</tbody></table></div>`}
  function incAcc(key){const f=incFacts().find(x=>x.key===key);if(!f)return;const h=K().H();if(!h.sensCan('money','e'))return;const fin=JSON.parse(JSON.stringify(h.sens('bbf')||{}));fin.src=fin.src||[];
    const i=fin.src.findIndex(s=>s.pl===key);if(!f.amt){if(i>=0)fin.src.splice(i,1)}else if(i>=0){fin.src[i].name=f.name;fin.src[i].pledged=f.amt;fin.src[i].kind=f.kind}else fin.src.push({id:K().nid(),name:f.name,kind:f.kind,pledged:f.amt,rc:[],pl:key});
    h.sensPut('bbf','money',fin);const o=JSON.parse(JSON.stringify(m(f.c.id)||{}));o.pli=Object.assign({},o.pli||{},{[key]:f.s});if(o.pln)delete o.pln[key];h.sensPut(f.c.id,'money',o);try{GroveBB.render2()}catch(x){}}
  function incDeny(key){const f=incFacts().find(x=>x.key===key);if(!f)return;const h=K().H();if(!h.sensCan('money','e'))return;const o=JSON.parse(JSON.stringify(m(f.c.id)||{}));o.pln=Object.assign({},o.pln||{},{[key]:f.s});h.sensPut(f.c.id,'money',o);try{GroveBB.render2()}catch(x){}}
  // Credits › Promised: a signed placement's credit wording, as a suggestion
  function credits(){return all().map(c=>({c,p:P(c)})).filter(x=>!x.p.pass&&x.p.st>=4&&String(x.p.credit||'').trim()).map(x=>({id:x.c.id,who:x.c.n,w:String(x.p.credit).trim()}))}
  // call sheet Elements: a signed placement's promises in that day's scenes
  function elements(M){const out=[];for(const c of all()){const p=P(c);if(p.pass||p.st<4)continue;
      for(const r of p.prom||[]){const row=(M.scenes||[]).find(x=>String(x.sc)===String(r.sc));if(!row)continue;
        out.push({k:c.id+'|'+r.id,cat:'Placements',name:`${c.n}${p.prod?' · '+p.prod:''} — ${r.how||'Seen'}${r.min?', '+r.min:''}${r.note?': '+r.note:''}`,scs:[row.lab],qty:'',notes:p.avoid?'Avoid: '+p.avoid:'',for:'',at:row.start})}}return out}
  // Production Timeline
  const tlReg=(n)=>{if(!window.GroveTL){if((n||0)<50)setTimeout(()=>tlReg((n||0)+1),100);return}GroveTL.provide(tlItems)};setTimeout(tlReg,0);
  function tlItems(h){if(!h.canSee('clear'))return [];const L=all().filter(c=>!P(c).pass);const C=cfg();const out=[];const go=id=>`GrovePlace.open('${id}')`;
    const fs=firstShoot();const lead=Math.max(0,parseInt((C.plp||{}).lead??8,10)||0);
    if(fs&&(L.some(c=>P(c).st<4)||Object.keys(C.plo||{}).length))out.push({name:'Placement outreach starts',d:addDays(fs.a,-7*lead),stage:'pre',imp:'desk',src:'Placements',go:"GroveShell.tool('clear','Placements')"});
    for(const c of L){const p=P(c);for(const x of checkpoints(p))if(x.d&&!x.done)out.push({name:`${c.n} · ${x.lab}`,d:x.d,stage:x.k==='ret'?'phys':['rc','fc','dig','proof'].includes(x.k)?'post':'pre',imp:'meet',src:'Placements',go:go(c.id)});
      if(h.sensCan&&h.sensCan('money','v'))for(const y of (h.sens(c.id)||{}).pays||[])if(y.d&&!y.paid)out.push({name:`${c.n} · payment${num(y.a)?' '+money(num(y.a)):''}`,d:y.d,stage:'pre',imp:'meet',src:'Placements',go:go(c.id)})}
    return out}

  // ---------- prints
  function printSrc(kind){const fs=firstShoot();const C=cfg();const pp=Object.assign({tone:'',aud:'',rel:''},C.plp||{});const T=K().title();
    const head=sub=>`<div style="display:flex;align-items:flex-end;gap:16px;border-bottom:2.5px solid #111;padding-bottom:10px;margin-bottom:14px"><div style="flex:1"><h1 style="font:600 28px 'EB Garamond',serif;margin:0;line-height:1.1">${e(T)}</h1><div style="font:700 13px Lato,sans-serif;margin-top:3px">${sub}</div></div><div style="text-align:right;font:12px Lato,sans-serif">${e(K().long(K().today()))}</div></div>`;
    const tb=(heads,rows,w)=>`<table><thead><tr>${heads.map((x,i)=>`<th${w&&w[i]?` style="width:${w[i]}px"`:''}>${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
    let b='';
    if(kind==='pitch'){const log=GroveDetails.get('logline');
      const prod=[];try{for(const x of GrovePeople.crewRoles())if(/producer/i.test(x.r.title||'')){const n=GrovePeople.nameOf(x.p);if(n&&!prod.includes(n))prod.push(n)}}catch(x){}
      const facts=[['Logline',log],['Tone',pp.tone],['Audience',pp.aud],['Shoot',fs?`${K().long(fs.a)}${fs.b!==fs.a?' – '+K().long(fs.b):''}`:''],['Release',pp.rel],['Contact',prod.join(', ')]].filter(x=>String(x[1]||'').trim());
      b+=`<div style="display:grid;grid-template-columns:120px 1fr;gap:6px 14px;font:13px Lato,sans-serif;margin-bottom:16px">${facts.map(([k,v])=>`<b style="font:900 11px Lato,sans-serif;letter-spacing:.6px;text-transform:uppercase;padding-top:2px">${k}</b><div>${e(v)}</div>`).join('')}</div>`;
      const open=C.plo||{};const ids=Object.keys(open).filter(sc=>S[sc]).sort((x,y)=>parseFloat(x)-parseFloat(y));
      b+=`<div class="bh">Open to placement</div>`+(ids.length?tb(['Scene','Set','What happens','Could go here'],ids.map(sc=>`<tr><td><b>${e(sc)}</b></td><td>${e(slug(sc))}</td><td>${e(S[sc].syn||'')}</td><td>${e(open[sc]||'')}</td></tr>`).join(''),[54,170,0,170]):'<p>No scenes marked yet.</p>')}
    else{const rows=[];for(const c of all()){const p=P(c);if(p.pass||p.st<4)continue;for(const r of p.prom||[]){if(!S[r.sc])continue;rows.push({d:dayOfSc(r.sc),sc:r.sc,c,p,r})}}
      rows.sort((x,y)=>(x.d||999)-(y.d||999)||parseFloat(x.sc)-parseFloat(y.sc));const byD=new Map();rows.forEach(x=>{const k=x.d||0;if(!byD.has(k))byD.set(k,[]);byD.get(k).push(x)});
      if(!rows.length)b+='<p>No signed placements with promises yet.</p>';
      for(const [d,L] of byD){b+=`<div style="break-inside:avoid;margin-bottom:12px"><div class="bh">${d?`Day ${d}${DAYS[d]&&DAYS[d].date?' · '+e(DAYS[d].date):''}`:'Not scheduled'}</div>${tb(['Sc','Brand · product','How','Min. time','Note','Avoid'],L.map(x=>`<tr><td><b>${e(x.sc)}</b></td><td><b>${e(x.c.n)}</b>${x.p.prod?' · '+e(x.p.prod):''}</td><td>${e(x.r.how||'Seen')}</td><td>${e(x.r.min||'')}</td><td>${e(x.r.note||'')}</td><td>${e(x.p.avoid||'')}</td></tr>`).join(''),[34,170,90,70,0,150])}</div>`}}
    const h=`<section class="prpage portrait cl-pr">${head(kind==='pitch'?'Placement pitch sheet':'Placement obligations · props, wardrobe, 1st AD')}${b}</section>`;
    return {h,sel:[['pl',kind==='pitch'?'Pitch sheet':'Obligations']],opt:{bw:!!wmCfgB().bw,prep:''},file:K().fileName(kind==='pitch'?'Placement Pitch Sheet':'Placement Obligations')}}

  // ---------- actions
  function newPl(){return {prod:'',deal:'Gift',st:1,terms:{dig:1,pub:1,scr:0,rc:0,fc:0},prom:[],cp:{}}}
  const api={html,panel,flags,checkpoints,credits,elements,incFacts,incHTML,incAcc,incDeny,printSrc,toNeeds,toDeliv,
    incN(){return incFacts().length},
    pick(id){sel=id;dirPick=null;render()},
    open(id){GroveShell.tool('clear','Placements');setTimeout(()=>{sel=id;render()},60)},
    make(id){const c=K().get(id);if(!c||!ed())return;if(!c.pl){const x=Object.assign({},c,{pl:newPl()});K().put('clc',x)}api.open(id)},
    add(){if(!ed())return;const id='clc~'+K().nid();K().put('clc',{id,n:'New brand',kind:'Brands & Logos',plan:'Permission',st:1,at:Date.now(),pl:newPl()});sel=id;render();setTimeout(()=>{const i=document.querySelector('.clp .nm');if(i){i.focus();i.select()}},60)},
    unmake(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Not a placement? Click again';return}const c=K().get(id);if(!c||!ed())return;const x=Object.assign({},c);delete x.pl;K().put('clc',x);sel=null;render()},
    name(id,v){const c=get(id);if(!c||!ed())return;const x=Object.assign({},c,{n:String(v||'').trim()||'Untitled'});K().put('clc',x);render()},
    set(id,k,v){mut(id,(p,c)=>{if(k==='st'){p.st=+v;p.pass=false;if(+v>=4&&K().cst(c)<3){c.st=3;c.nn=false}}else if(k==='pass')p.pass=!!v;else if(k==='ex'||k==='sch')p[k]=!!v;else p[k]=String(v??'').trim();
      if(k==='ret'){p.cp=Object.assign({},p.cp);if(p.cp.ret)delete p.cp.ret.d}})},
    term(id,k,on){mut(id,p=>{p.terms=Object.assign({},p.terms||{});p.terms[k]=on?1:0;if(!on&&p.cp&&p.cp[k])delete p.cp[k]})},
    cp(id,k,f,v){mut(id,p=>{p.cp=Object.assign({},p.cp||{});const x=Object.assign({},p.cp[k]||{});if(f==='done')x.done=!!v;else x.d=String(v||'');if(k==='ret'&&f==='d')p.ret=x.d;p.cp[k]=x;if(k==='proof'&&f==='done'&&v&&p.st===4)p.st=5})},
    prom(id,rid,f,v){mut(id,p=>{p.prom=(p.prom||[]).slice();if(f==='add'){const used=new Set(p.prom.map(r=>String(r.sc)));const open=Object.keys(cfg().plo||{}).find(sc=>!used.has(sc));p.prom.push({id:K().nid(),sc:open||scList()[0]||'',how:'Seen',min:'',note:''});return}
      const i=p.prom.findIndex(r=>r.id===rid);if(i<0)return false;if(f==='del'){p.prom.splice(i,1);return}p.prom[i]=Object.assign({},p.prom[i],{[f]:String(v??'').trim()})})},
    money(id,k,v){mutM(id,o=>{const n=num(v);if(n==null)delete o[k];else o[k]=n})},
    pay(id,i,f,v){mutM(id,o=>{o.pays=(o.pays||[]).slice();if(f==='add'){o.pays.push({d:'',a:null,paid:false});return}if(!o.pays[i])return false;if(f==='del'){o.pays.splice(i,1);return}o.pays[i]=Object.assign({},o.pays[i],{[f]:f==='a'?num(v):f==='paid'?!!v:String(v||'')})})},
    ct(id,k,v){mutM(id,o=>{o.ct=Object.assign({},o.ct||{},{[k]:String(v||'').trim()})})},
    async dir(id){if(dirPick===id){dirPick=null;render();return}dirPick=id;render();if(DIR===null){DIR=await loadDir();render()}},
    unlink(id){mutM(id,m=>{m.ct=Object.assign({},m.ct||{});delete m.ct.pv});render()},
    async toPV(k){try{if(window.GroveHome&&!GroveHome.shown()&&window.GroveShell)await GroveShell.home();GroveHome.tab('pv');setTimeout(()=>GroveHome.pick(k),120)}catch(x){}},
    dirTake(id,k){const o=(DIR||{})[k];if(!o)return;mutM(id,m2=>{m2.ct={n:String(o.company||'').trim(),who:cur(o.contact),ph:cur(o.phone),em:cur(o.email),pv:k}});dirPick=null;render()},
    openTog(sc,on){if(!ed())return;const c=cfg();c.plo=Object.assign({},c.plo||{});if(on)c.plo[sc]=c.plo[sc]||'';else delete c.plo[sc];K().putCfg(c);K().open.set('p:open',true);render()},
    openNote(sc,v){if(!ed())return;const c=cfg();c.plo=Object.assign({},c.plo||{});c.plo[sc]=String(v||'').trim();K().putCfg(c);render()},
    pp(k,v){if(!ed())return;const c=cfg();c.plp=Object.assign({},c.plp||{});c.plp[k]=k==='lead'?Math.max(0,parseInt(v,10)||0):String(v||'').trim();K().putCfg(c);render()},
    print(kind){GrovePrint.print(()=>printSrc(kind))}};
  window._plView=v=>{dirV=/Director/.test(v);render()};GroveClear._plView=window._plView;
  window.GrovePlace=api;
})();
