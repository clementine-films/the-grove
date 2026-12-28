/* The Grove · Budget & Books · Incoming: costs other tools already hold (P14), so nothing is typed twice.
     Schedule    the days each cast member and featured extra works; background, in people-days
     Casting     the rate offered to the actor who was confirmed (on the candidate's Offer)
     Locations   each location's site fee, flat or by the day (days from the Schedule)
     Travel      each rental vehicle, from its pickup to its return (its own dates); rideshares
   Nothing changes the budget until it's accepted. An accepted cost is a line that remembers where it came from (src), so a later
   change shows as Was → Now on that same line. Deny holds until the number changes again.
   Money (sens): locf~<location> {r, per:'Flat'|'Day'} · pay: coff~<candidate> {r, per:'Day'|'Week'|'Flat'} */
(function(){
  'use strict';
  const B=()=>window.GroveBB,H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const enc=k=>encodeURIComponent(String(k)).replace(/\./g,'%2E');
  const num=v=>{if(v==null||v==='')return null;const n=+String(v).replace(/[$,\s]/g,'');return isNaN(n)?null:n};
  const $$=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  const see=k=>{const h=H();return !!h&&h.sensCan(k,'v')},can=k=>{const h=H();return !!h&&h.sensCan(k,'e')};
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const E=()=>dayE();
  const fee=n=>{const h=H();return Object.assign({},h&&h.sens('locf~'+enc(n)))};
  const off=id=>{const h=H();return Object.assign({},h&&h.sens('coff~'+id))};

  // ---------- what the other tools hold now: {key, from, what, acct, a, u, r, go}
  function found(){const out=[];
    try{const L=E().L;let bg=0;for(const d in L)bg+=Math.max(0,...L[d].rows.filter(r=>r.t==='STRIP').map(r=>+(S[r.sc]||{}).bg||0));if(bg)out.push({key:'bg',from:'Schedule',what:'Background',acct:'3901',a:bg,u:'Days',go:"GroveShell.tool('sched','Schedule')"})}catch(x){}
    try{const L=E().L;for(const n in LOCS){const f=fee(n);const r=num(f.r);if(r==null)continue;const ds=Object.keys(L).filter(d=>L[d].rows.some(x=>x.t==='STRIP'&&(S[x.sc]||{}).loc===n)).length;
        out.push({key:'loc:'+n,from:'Locations',what:n+' · Site Fee',acct:'3512',a:f.per==='Day'?ds||1:1,u:f.per==='Day'?'Days':'Flat',r,go:"GroveShell.tool('loc','Shooting Locations')"})}}catch(x){}
    try{if(window.GroveTravel&&GroveTravel.rentals){for(const v of GroveTravel.rentals())out.push({key:'rent:'+(v.key||v.name),from:'Travel',what:v.name,acct:'3609',a:v.n,u:'Days',go:"GroveShell.tool('call','Travel')"});
        const n=GroveTravel.rides().n;if(n)out.push({key:'rides',from:'Travel',what:'Rideshares',acct:'3502',a:n,u:'Each',go:"GroveShell.tool('call','Travel')"})}}catch(x){}
    return out}
  // the person a budget block is for, with the days they work now
  function daysOf(pid){pid=String(pid||'');let ck=null,role=null;const h=H();const r=h&&h.get(pid);if(pid.startsWith('cast:'))ck=pid.slice(5);else if(r&&r.d&&r.d.kind==='cast')ck=r.d.ck;else if(r&&r.d&&r.d.kind!=='crew'&&r.d.role)role=r.d.role;else if(pid.startsWith('pp~d'))role=null;
    try{if(ck!=null)return B().castDays(ck);if(role){return GrovePeople.dpDays(E(),role).length||null}}catch(x){}return null}
  // a location's fee as it reads on its agreement ($500.00 · $250.00 a day), only for someone who can see money
  function feeOf(n){if(!see('money'))return '';load('money');const f=fee(n),v=num(f.r);return v==null?'':$$(v)+(f.per==='Day'?' a day':'')}
  // the same fee as a number, for what a change of place does to the budget (HB45); null when none is typed
  function siteFee(n){if(!see('money'))return null;load('money');const f=fee(n),v=num(f.r);return v==null?null:{v,per:f.per==='Day'?'Day':'Flat'}}
  // the fee typed on its agreement (CR61): "$1,500", "500 a day". True when it was an amount and is saved in Locations
  function setFee(n,v){if(!can('money'))return false;const t=String(v??'').trim();const m=/^\$?\s*([\d,]+(?:\.\d{1,2})?)\s*(flat|a day|per day|\/\s*day)?$/i.exec(t);const h=H();if(!h||t&&!m)return false;if(!h._sensOn.money)return false;
    const o=fee(n);if(!t)delete o.r;else{o.r=num(m[1].replace(/,/g,''));if(m[2])o.per=/flat/i.test(m[2])?'Flat':'Day'}h.sensPut('locf~'+enc(n),'money',o);return true}
  const ready=async()=>{const h=H();if(h&&see('money')&&!h._sensOn.money)try{await h.sensLoad('money')}catch(x){}};
  function offerFor(pid){const h=H();if(!h||!see('pay'))return null;for(const r of h.all('cand')){if(!r.d||r.d.pid!==pid)continue;const o=off(r.id);if(num(o.r)!=null)return Object.assign({cid:r.id,n:r.d.name||''},o)}return null}
  const lineSrc=(L,key)=>{for(const a in L.A||{})for(const r of L.A[a])if(r.src===key)return [a,r];return null};

  // ---------- what's waiting
  function waiting(){const b0=B();if(!b0||!b0.BB().setup.done||!see('money'))return [];const L=b0.LN(),inc=b0.BB().inc||{},out=[];
    const push=o=>{const s=JSON.stringify(o.now);if(inc['cost.'+o.key]&&inc['cost.'+o.key].deny===s)return;out.push(Object.assign(o,{s}))};
    for(const f of found()){const hit=lineSrc(L,f.key);const now={a:f.a,r:f.r??null,u:f.u};
      if(hit){const r=hit[1];const was={a:num(r.a)??r.a,r:num(r.r),u:r.u};if(+was.a===+now.a&&(now.r==null||was.r===now.r)&&(now.r==null||was.u===now.u))continue;push(Object.assign({},f,{acct:hit[0],was,now}))}
      else push(Object.assign({},f,{now}))}
    for(const a in L.A)for(const p of L.A[a]){if(p.k!=='person'||!p.pid)continue;const W=b0.whoIs(p);if(!W||W.gone)continue;const ln=L.A[a].find(r=>r.pr===p.id&&r.k!=='person'&&(r.ph==='Shoot'||/^shoot$/i.test(r.d||'')));if(!ln||(ln.sub&&ln.sub.length))continue;
      const d=daysOf(W.pid),x=num(ln.a);if(d!=null&&x!=null&&x!==d&&/^day/i.test(ln.u||'Days'))push({key:'days:'+p.id,from:'Schedule',what:p.d+' · Shoot',acct:a,was:{a:x,u:'Days'},now:{a:d,u:'Days'},pid:p.id,lid:ln.id,f:'a',go:"GroveShell.tool('sched','Schedule')"});
      const o=offerFor(W.pid);if(o){const r=num(o.r),per=o.per||'Day';const same=num(ln.r)===r;if(!same)push({key:'rate:'+p.id,from:'Casting',what:p.d+' · Offer',acct:a,was:num(ln.r)==null?null:{r:num(ln.r)},now:{r,per},pid:p.id,lid:ln.id,f:'r',go:"GroveShell.tool('people','Casting')"})}}
    return out}
  const n=()=>{try{return waiting().length}catch(x){return 0}};
  const txt=v=>{if(!v)return '—';const P=[];if(v.a!=null)P.push(v.u==='Flat'?'Flat':`${v.a} ${v.u==='Days'?(+v.a===1?'day':'days'):v.u==='Each'?(+v.a===1?'trip':'trips'):String(v.u||'').toLowerCase()}`);if(v.r!=null)P.push($$(v.r)+(v.per?' '+(v.per==='Flat'?'flat':'a '+v.per.toLowerCase()):''));return P.join(' × ')};
  const pick={};
  function html(ed){const W=waiting();if(!W.length)return '';const th=B().theme();const J=k=>e(JSON.stringify(k));
    return `<div class="bb-card" style="overflow:visible"><table class="bb-t"><thead><tr>${['From','Cost','Goes On','Was → Now',''].map(c=>`<th style="background:${th}">${c}</th>`).join('')}</tr></thead><tbody>`+
      W.map(w=>{const to=pick[w.key]??w.acct;const fix=!!(w.was||w.pid);
        return `<tr data-k="${e(w.key)}"><td style="font-weight:900">${e(w.from)}</td><td>${e(w.what)}</td><td>${fix||!ed?e(B().acctText(to)):`<select class="bb-fld" style="width:100%;max-width:340px" aria-label="Account for ${e(w.what)}" onchange="GroveCosts.pick(${J(w.key)},this.value)">${opts(to)}</select>`}</td>
          <td>${e(txt(w.was))} → <b>${e(txt(w.now))}</b></td><td style="text-align:right;white-space:nowrap">${ed?`<button class="bb-btn s o" onclick="GroveCosts.acc(${J(w.key)})">Accept</button> <button class="bb-btn s" onclick="GroveCosts.deny(${J(w.key)})">Deny</button> `:''}<button class="bb-btn s" onclick="${w.go}">Review</button></td></tr>`}).join('')+`</tbody></table></div>`}
  function opts(cur){const C=B().chart();let h='';for(const c in C)h+=`<optgroup label="${e(c+' '+C[c].name)}">${Object.values(C[c].acc).map(a=>`<option value="${a.code}" ${String(a.code)===String(cur)?'selected':''}>${e(B().acctText(a.code))}</option>`).join('')}</optgroup>`;return h}

  // ---------- deciding
  function decide(keys,st){const W=waiting().filter(w=>keys.includes(w.key));if(!W.length)return;if(st==='a'&&B().locked()){toast('This version is locked. Pick another or unlock it.');return}
    if(st==='a'){let k=0;B().mutL(L=>{for(const w of W){if(w.lid){const r=(L.A[w.acct]||[]).find(z=>z.id===w.lid);if(!r)continue;if(w.f==='a')r.a=w.now.a;else{r.r=w.now.r;if(w.now.per==='Flat'){r.a=1;r.u='Flat'}else if(w.now.per==='Week'){r.u='Weeks';if(+r.a>5||num(r.a)==null)r.a='SW'}}k++;continue}
          const hit=lineSrc(L,w.key);if(hit){hit[1].a=w.now.a;hit[1].u=w.now.u;if(w.now.r!=null)hit[1].r=w.now.r}else{const to=pick[w.key]??w.acct;(L.A[to]=L.A[to]||[]).push({id:nid(),k:'line',d:w.what,a:w.now.a,u:w.now.u,x:1,r:w.now.r??'',src:w.key})}k++}if(!k)return false},1)}
    B().mutBB(b=>{b.inc=b.inc||{};b.hist=b.hist||[];for(const w of W){if(st==='d')b.inc['cost.'+w.key]={deny:w.s};else delete b.inc['cost.'+w.key];b.hist.push({at:Date.now(),from:w.from,what:w.what,was:w.was?txt(w.was):null,now:txt(w.now),st});delete pick[w.key]}if(b.hist.length>300)b.hist=b.hist.slice(-300)},1)}

  // ---------- the two places a price is typed: a location's site fee, and an offer's rate
  const PER={loc:['Flat','Day'],off:['Day','Week','Flat']};
  const lab=p=>p==='Flat'?'Flat':'A '+p;
  function load(k){const h=H();if(h&&see(k)&&!h._sensOn[k])h.sensLoad(k).then(()=>{if(H()===h&&typeof render==='function')render()})}
  function feeHTML(name,dis){if(!see('money'))return '';load('money');const f=fee(name),d=can('money')?'':'disabled',N=e(JSON.stringify(name));
    return `<div class="gp-f"><label>Site fee</label><input ${d} inputmode="decimal" value="${num(f.r)!=null?e($$(num(f.r))):''}" onchange="GroveCosts.fee(${N},'r',this.value)"></div><div class="gp-f"><label>Per</label><select ${d} aria-label="Site fee per" onchange="GroveCosts.fee(${N},'per',this.value)">${PER.loc.map(p=>`<option value="${p}" ${(f.per||'Flat')===p?'selected':''}>${lab(p)}</option>`).join('')}</select></div>`}
  function offHTML(id){if(!see('pay'))return '';load('pay');const f=off(id),d=can('pay')?'':'disabled';
    return `<label><span>Rate</span><input ${d} inputmode="decimal" value="${num(f.r)!=null?e($$(num(f.r))):''}" onchange="GroveCosts.offer('${id}','r',this.value)"></label><label><span>Per</span><select ${d} onchange="GroveCosts.offer('${id}','per',this.value)">${PER.off.map(p=>`<option value="${p}" ${(f.per||'Day')===p?'selected':''}>${lab(p)}</option>`).join('')}</select></label>`}
  function set(id,kind,cur,k,v){if(!can(kind))return;const o=Object.assign({},cur);if(k==='r'){const x=num(v);if(x==null)delete o.r;else o.r=x}else o[k]=v;H().sensPut(id,kind,o);if(typeof render==='function')render()}
  // on a phone each waiting change is a card: what it is, where it goes, then its buttons
  const css=document.createElement('style');css.textContent='.bb-incw{display:contents}@media(max-width:700px){.bb-incw table{display:block;width:100%}.bb-incw tbody{display:block}.bb-incw thead{display:none}.bb-incw tbody tr{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:12px;border-bottom:1.5px solid #111}.bb-incw tbody td{border:0!important;padding:0!important;width:auto!important;max-width:100%;text-align:left!important}.bb-incw tbody td:empty{display:none}.bb-incw tbody td:has(select){flex:1 0 100%}.bb-incw tbody td select{max-width:none!important;width:100%}.bb-incw tbody td:last-child:has(button){flex:1 0 100%;white-space:normal!important}}';document.head.appendChild(css);
  window.GroveCosts={setFee,feeOf,siteFee,ready,n,html,waiting,found,pick(k,v){pick[k]=v},acc(k){decide([k],'a')},deny(k){decide([k],'d')},all(){decide(waiting().map(w=>w.key),'a')},
    feeHTML,offHTML,fee(name,k,v){set('locf~'+enc(name),'money',fee(name),k,v)},offer(id,k,v){set('coff~'+id,'pay',off(id),k,v)},
    renamed(a,b){const h=H();if(!h||!h._sens.has('locf~'+enc(a)))return;const d=h.sens('locf~'+enc(a));if(d&&h.sens('locf~'+enc(b))==null){h.sensPut('locf~'+enc(b),'money',Object.assign({},d));h.sensPut('locf~'+enc(a),'money',{})}
      try{const bb=B().BB();for(const v of bb.vers||[]){if(v.locked)continue;const L=h.sens('bbl~'+v.id);if(!L||!L.A)continue;const o=JSON.parse(JSON.stringify(L));const hit=lineSrc(o,'loc:'+a);if(hit){hit[1].src='loc:'+b;if(hit[1].d===a+' · Site Fee')hit[1].d=b+' · Site Fee';h.sensPut('bbl~'+v.id,'money',o)}}}catch(x){}}};
})();
