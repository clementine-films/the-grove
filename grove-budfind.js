/* The Grove · Budget & Books · Find (Stage C (5) Part 4, Jan 2, 2027): words, rates and units across every account, replaced together,
   or a tag added to or taken off every line found. Nothing changes before the button: every match is listed with its account and department,
   each with a tick. What it does is one change in History and one Undo. Opened by Find beside View, and ⇧⌘F. */
(function(){
  'use strict';
  const B=()=>window.GroveBB,H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>B().e(t),money=n=>B().money(n),num=v=>B().num(v),J=v=>e(JSON.stringify(v)),r2=n=>Math.round(n*100)/100;
  let q='',inn='All',dep='',mode='Replace',w='',doo='Add',tg='';let un=new Set();
  const ed=()=>B().canEdit()&&!B().locked();
  const BASE=['DEFERRED','SAG-AFTRA','OUTSIDE CREW','IN-KIND'];
  function tagList(){const b=B().BB(),S=new Set(BASE.concat(b.tags||[]));const L=B().LN();for(const a in L.A)for(const r of L.A[a])(r.tg||[]).forEach(t=>S.add(t));try{for(const n of Object.keys(LOCS))if(n)S.add(n.toUpperCase())}catch(x){}return [...S]}
  const isNum=s=>/^[$\d.,\s]+$/.test(s)&&num(s)!=null;
  const units=()=>B().UNITS.concat(B().BB().units||[]);
  /* every match: {k the key, a account, r the row, z the row or its item, f the field, n its name}. A person in People keeps the name People has */
  function hits(){const s=q.trim(),l=s.toLowerCase(),out=[],C=B().chart(),L=B().LN(),all=inn==='All',tag=mode==='Tag';if(!s&&!(tag&&dep))return out;
    for(const c of Object.keys(C).sort((x,y)=>+x-+y)){if(dep&&c!==dep)continue;for(const a of Object.keys(C[c].acc).sort((x,y)=>+x-+y)){const R=L.A[a]||[],per={};R.forEach(r=>{if(r.k==='person')per[r.id]=r});
        for(const r of R){const one=(z,key,d)=>{const M=[];if(s){if(all||inn==='Words')for(const [f,n] of z===r?[['d',r.k==='person'?'Person':r.k==='group'?'Group':r.k==='sub'?'Subtotal':'Description'],['vn','Vendor'],['note','Note']]:[['d','Item']]){if(f==='d'&&r.k==='person'&&r.pid&&!tag)continue;if(typeof z[f]==='string'&&z[f].toLowerCase().includes(l))M.push([f,n])}
              if(r.k==='line'&&!(z===r&&r.sub&&r.sub.length)){if((all||inn==='Rates')&&isNum(s)&&num(z.r)===num(s)&&!B().isFx(z.r)&&z.r!==''&&z.r!=null)M.push(['r','Rate']);if((all||inn==='Units')&&String(z.u||'').toLowerCase()===l)M.push(['u','Unit'])}}
            else if(r.k==='line')M.push(['','']);
            for(const [f,n] of M)out.push({k:key+'.'+f,a,c,r,z,f,n,d})};
          const nm=(r.pr&&per[r.pr]?per[r.pr].d+' · ':'')+(r.d||(r.k==='sub'?'Subtotal':'Line'));one(r,r.id,nm);if(r.sub)r.sub.forEach(z=>one(z,r.id+'~'+z.id,nm+' · '+(z.d||'Item')))}}}
    if(!tag)return out;const seen=new Set();return out.filter(h=>{if(h.r.k==='group'||h.r.k==='sub'||seen.has(h.r.id))return false;seen.add(h.r.id);h.k=h.r.id;return true})}
  const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  // what a match would read: null when what was typed can't go there (a rate that isn't one, a unit there isn't)
  function becomes(h){if(w==='')return null;if(h.f==='r'){const v=w.trim().replace(/^=\s*/,'');if(isNum(v))return num(v);return B().ev(v,B().G())==null?null:v.toUpperCase()}
    if(h.f==='u')return units().find(u=>u.toLowerCase()===w.trim().toLowerCase())||null;return String(h.z[h.f]).replace(new RegExp(esc(q.trim()),'gi'),()=>w)}
  const mark=(v,s)=>{s=s.trim().toLowerCase();v=String(v??'');if(!s)return e(v);let o='',i;while((i=v.toLowerCase().indexOf(s))>=0){o+=e(v.slice(0,i))+'<mark>'+e(v.slice(i,i+s.length))+'</mark>';v=v.slice(i+s.length)}return o+e(v)};
  const ticked=Q=>Q.filter(h=>!un.has(h.k)&&(mode==='Tag'?!!tg&&((h.r.tg||[]).includes(tg)?doo==='Remove':doo==='Add'):becomes(h)!=null&&String(becomes(h))!==String(h.z[h.f])));
  function doIt(L,T){const ix={};for(const a in L.A)for(const r of L.A[a])ix[r.id]=r;for(const h of T){const r=ix[h.r.id];if(!r)continue;if(mode==='Tag'){const s=new Set(r.tg||[]);doo==='Add'?s.add(tg):s.delete(tg);r.tg=[...s]}else{const z=h.z===h.r?r:(r.sub||[]).find(x=>x.id===h.z.id);const v=becomes(h);if(z&&v!=null)z[h.f]=v}}}
  const show=(f,v)=>f==='r'?B().isFx(v)?String(v):money(num(v)):String(v);
  const tn=t=>B().tagName(t);
  function html(X){const E=ed(),tag=mode==='Tag',Q=hits(),T=E?ticked(Q):[],C=B().chart(),L=B().LN();const f=(l,x,c)=>`<label class="bu-f ${c||''}"><span>${l}</span>${x}</label>`,se=(k,v,O,fn)=>`<select class="bb-fld" data-k="fi.${k}" onchange="GroveBudFind.set('${k}',this.value)">${O.map(([a,b])=>`<option value="${e(a)}" ${a===v?'selected':''}>${e(b)}</option>`).join('')}</select>`;
    const deps=Object.keys(C).sort((x,y)=>+x-+y).filter(c=>Object.keys(C[c].acc).some(a=>(L.A[a]||[]).length));if(!tg)tg='';
    let h=`<div class="bu-fd"><div class="rw">${f('Find',`<input type="search" class="bb-fld" data-k="fi.q" value="${e(q)}" placeholder="Words, a Rate or a Unit" autocomplete="off" oninput="GroveBudFind.type('q',this.value)">`,'g w')}${f('Look In',se('inn',inn,['All','Words','Rates','Units'].map(x=>[x,x])))}${f('Department',se('dep',dep,[['','Every Department']].concat(deps.map(c=>[c,C[c].name]))))}</div>
      <div class="rw"><div class="gz-sw" role="group" aria-label="Replace or Tag">${['Replace','Tag'].map(m=>`<button type="button" class="${m===mode?'on':''}" aria-pressed="${m===mode}" data-k="fi.m${m}" onclick="GroveBudFind.set('mode','${m}')">${m}</button>`).join('')}</div>${tag?f('Do',se('doo',doo,[['Add','Add'],['Remove','Remove']]))+f('Tag',se('tg',tg,[['','Tag…']].concat(tagList().map(t=>[t,tn(t)]),E&&doo==='Add'?[['+','New Tag…']]:[]))):f('Replace With',`<input class="bb-fld" data-k="fi.w" value="${e(w)}" ${E?'':'disabled'} autocomplete="off" oninput="GroveBudFind.type('w',this.value)">`,'g')}</div></div>`;
    if(!Q.length)return h+(q.trim()||tag&&dep?'<p class="bu-big">Nothing Found</p>':'');
    const on=new Set(T.map(x=>x.k)),by=new Map();for(const x of Q){if(!by.has(x.c))by.set(x.c,[]);by.get(x.c).push(x)}
    for(const [c,R] of by)h+=`<div class="bb-card bu-sht"><div class="bu-sh"><h3>${e(C[c].name)}</h3><span class="ct">${R.length}</span></div><table class="bb-t bu-fdt"><thead><tr><th class="k"></th><th>Line</th><th class="a">Account</th><th class="wn">${tag?'Tags':'Was → Now'}</th><th class="n c">Total</th></tr></thead><tbody>${R.map(x=>{const v=tag||w===''?null:becomes(x),t=on.has(x.k),off=un.has(x.k);const Tg=x.r.tg||[];
        const wn=tag?[Tg.map(y=>doo==='Remove'&&y===tg&&t?`<s>${e(tn(y))}</s>`:e(tn(y))).join(', '),doo==='Add'&&t?`<b>+ ${e(tn(tg))}</b>`:''].filter(Boolean).join(', ')||'—':`${x.f==='r'||x.f==='u'?`<mark>${e(show(x.f,x.z[x.f]))}</mark>`:mark(x.z[x.f],q)}${v!=null?` → <b>${e(show(x.f,v))}</b>`:w!==''?` <span class="gz-tag nc">${x.f==='r'?'Not a Rate':'Not a Unit'}</span>`:''}`;
        const am=x.z===x.r?x.r.k==='line'?amt(X,x.r):x.r.k==='person'?(R0=>R0.length===1?amt(X,R0[0]):money(r2(R0.reduce((s,r)=>s+((X.rows[r.id]||{}).t||0),0))))((L.A[x.a]||[]).filter(r=>r.k==='line'&&r.pr===x.r.id)):'':money(B().subAmt(x.z)||0);
        return `<tr class="${off?'un':''}"><td class="k"><input type="checkbox" data-k="fx.${e(x.k)}" aria-label="${e(x.d)}" ${off?'':'checked'} ${E?'':'disabled'} onchange="GroveBudFind.tick(${J(x.k)},this.checked)"></td><td class="t"><button type="button" class="bu-lk" data-k="fo.${e(x.k)}" onclick="GroveBudFind.open(${J(x.k)})">${x.f==='d'&&!tag?mark(x.d,q):e(x.d)}</button>${!tag&&x.n?`<span class="sb">${x.n}</span>`:x.r.vn?`<span class="sb">${e(x.r.vn)}</span>`:''}</td><td class="a">${x.a} ${e((B().acctOf(x.a)||{}).name||'')}</td><td class="wn">${wn}</td><td class="n c">${am}</td></tr>`}).join('')}</tbody></table></div>`;
    if(!E)return h;let Z=null;if(T.length){const L2=B().clone(L);doIt(L2,T);Object.defineProperty(L2,'_v',{value:L._v,enumerable:false});Z=B().calc(L2).total}const d=Z==null?0:r2(Z-X.total);const pos=Q.filter(x=>!un.has(x.k)).length;
    return h+`<div class="bu-stk"><div class="fg"><span>Ticked</span><b>${pos} of ${Q.length}</b></div><div class="fg"><span>Grand Total</span><b>${d?money(X.total)+' → '+money(Z):money(X.total)}</b></div>${d?`<div class="fg"><span>Change</span><b class="${d>0?'vup':'vdn'}">${d>0?'+':'−'}${money(Math.abs(d))}</b></div>`:''}<div class="r"><button type="button" class="bb-btn" data-k="fi.all" onclick="GroveBudFind.all()">${pos===Q.length?'Untick All':'Tick All'}</button><button type="button" class="bb-btn o" data-k="fi.go" ${T.length?'':'disabled'} onclick="GroveBudFind.go()">${tag?(doo==='Add'?'Add Tag to ':'Remove Tag From '):'Replace '}${T.length}</button></div></div>`}
  function go(){if(!ed())return;const T=ticked(hits());if(!T.length)return;const tag=mode==='Tag',h=H();const d=tag?`${doo==='Add'?'Tag Added':'Tag Removed'}: ${tn(tg)}`:`Replaced “${q.trim()}” With “${w}”`;
    if(h.undoStep)h.undoStep();h.joinStep(()=>GroveHist.act({d,fr:'Find'},()=>{B().mutL(L=>doIt(L,T),1);if(tag&&doo==='Add'&&!BASE.includes(tg)&&!(B().BB().tags||[]).includes(tg)){let loc=false;try{loc=Object.keys(LOCS).some(n=>n.toUpperCase()===tg)}catch(x){}if(!loc)B().mutBB(b=>{b.tags=(b.tags||[]).concat([tg])},1)}}));
    un=new Set();const n=new Set(T.map(x=>x.a+x.r.id)).size;if(!tag){q=w;w=''}B().render2();try{GroveKeys._g.undoBar(`${d} · ${n} Line${n===1?'':'s'}`)}catch(x){}}
  const amt=(X,r)=>{const z=X.rows[r.id]||{};return z.def?`${money(z.s)}<span class="sb">Deferred</span>`:z.off?`${money(0)} <span class="offt">Off</span>`:money(z.t||0)};
  const draw=()=>B().render2();
  const api={html,go,type(k,v){if(k==='q'){q=v;un=new Set()}else w=v;GroveKeep.calm('',draw)},
    set(k,v){if(k==='tg'&&v==='+'){draw();B().ask('New Tag','',n=>{tg=n.trim().toUpperCase().slice(0,40);draw()});return}if(k==='inn')inn=v;else if(k==='dep')dep=v;else if(k==='mode')mode=v;else if(k==='doo')doo=v;else if(k==='tg')tg=v;if(k!=='tg'&&k!=='doo')un=new Set();draw()},
    tick(k,on){on?un.delete(k):un.add(k);draw()},all(){const Q=hits();un=Q.some(x=>un.has(x.k))?new Set():new Set(Q.map(x=>x.k));draw()},
    open(k){const x=hits().find(z=>z.k===k);if(x)B().openLine(x.a,x.r.id,x.z!==x.r?x.z.id:undefined)},reset(){q=w=dep='';inn='All';mode='Replace';doo='Add';tg='';un=new Set()}};
  // ⇧⌘F opens it from anywhere in the Budget; Esc goes back to the Topsheet
  window.addEventListener('keydown',ev=>{try{if(GroveBoard.tool()!=='budget')return}catch(x){return}if(document.querySelector('.bb-ask,.bb-kp,#gkHelp,#gkAsk'))return;if((ev.metaKey||ev.ctrlKey)&&ev.shiftKey&&!ev.altKey&&ev.key.toLowerCase()==='f'){ev.preventDefault();ev.stopPropagation();if(B().tab_!=='Budget')B().tab('Budget');if(B().lvl_!=='find')B().find();else{const i=document.querySelector('#main [data-k="fi.q"]');if(i){i.focus();i.select()}}return}
    if(ev.key==='Escape'&&B().tab_==='Budget'&&B().lvl_==='find'){ev.preventDefault();ev.stopPropagation();B().find()}},true);
  const reg=()=>{if(!window.GroveKeys||!GroveKeys.add){setTimeout(reg,300);return}GroveKeys.add('budget',[['⇧ ⌘ F','Find, replace and tag across every account',null]])};reg();
  window.GroveBudFind=api;
})();
