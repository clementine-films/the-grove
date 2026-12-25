/* The Grove · Schedule · Break Into Days.
   A first pass at the Board when all there is is the script: type a number of days, or a pages-per-day target,
   and the scenes are dealt onto days. Scenes always stay whole. Two orders: Script Order (scenes stay in sequence)
   and Even (scenes move so every day's page count is as close to equal as it can be).
   The result IS the Board's day breaks (no second copy). The bar shows only while nothing has been scheduled by hand:
   either no strip sits on a day, or the Board is still exactly what the last break made. Move a strip and it goes away;
   put every scene back in the boneyard and it comes back.
   State: P.brk = {n, ppd (eighths), src:'n'|'ppd', mode:'script'|'even', sig}. */
(function(){
  'use strict';
  if(typeof schedHTML!=='function')return;
  const num=k=>{const f=parseFloat(k);return isNaN(f)?1e9:f};
  const byScript=(a,b)=>num(a)-num(b)||String(a).localeCompare(String(b),undefined,{numeric:true});
  const e8=sc=>(S[sc]&&+S[sc].e8)||0;
  const dayKeys=()=>Object.keys(DAYS).map(Number).sort((a,b)=>a-b);
  const stripsOf=d=>(BOARD[d]||[]).filter(r=>r.t==='STRIP');
  const placed=()=>dayKeys().reduce((n,d)=>n+stripsOf(d).length,0);
  const sig=()=>dayKeys().map(d=>stripsOf(d).map(r=>r.sc+(r.pt?'~'+r.pt:'')).join(',')).join('|')+'#'+BONE.length;
  const ORIG={};
  function scenes(){const seen=new Set(),out=[];const add=sc=>{const k=String(sc);if(S[k]&&!seen.has(k)){seen.add(k);out.push(k);ORIG[k]=sc}};
    for(const d of dayKeys())for(const r of stripsOf(d))add(r.sc);for(const sc of BONE)add(sc);return out.sort(byScript)}
  function canEdit(){try{const h=window.GroveBoard&&GroveBoard.handle&&GroveBoard.handle();return !h||!h.canEdit||h.canEdit(['sched'])}catch(x){return true}}
  function shows(){if(typeof page==='undefined'||page!=='Schedule'||schTab!=='Board'||!canEdit())return false;
    if(!scenes().length)return false;if(!placed())return true;return !!(P.brk&&P.brk.sig&&P.brk.sig===sig())}
  // the bar lives behind a button next to "Try a scenario"; open or tucked away is remembered with the schedule
  function toggle(){commit();P.brkOpen=!P.brkOpen;raw.n=raw.ppd=null;render()}

  // ---- Board zoom: − and + beside Layout shrink the strips and day headers only (kept on this device)
  const ZS=[100,85,70,55];
  function zGet(){let v=100;try{v=+localStorage.getItem('g.bzoom')||100}catch(x){}return ZS.includes(v)?v:100}
  function zoom(dir){const i=Math.max(0,Math.min(ZS.length-1,ZS.indexOf(zGet())+(dir<0?1:-1)));try{localStorage.setItem('g.bzoom',String(ZS[i]))}catch(x){}zApply();
    const b=document.querySelector('.bzoom');if(b)b.outerHTML=zHTML()}
  function zApply(){const m=document.getElementById('main');if(!m)return;if(typeof page!=='undefined'&&page==='Schedule'&&schTab==='Board')m.style.setProperty('--bz',String(zGet()/100));else m.style.removeProperty('--bz')}
  function zHTML(){const z=zGet();return `<span class="bzoom"><button type="button" class="btn sm" title="Zoom out" ${z===ZS.at(-1)?'disabled':''} onclick="GroveBreak.zoom(-1)">−</button><b>${z}%</b><button type="button" class="btn sm" title="Zoom in" ${z===ZS[0]?'disabled':''} onclick="GroveBreak.zoom(1)">+</button></span>`}

  // ---- the two ways to deal scenes onto n days (every day gets at least one scene; n is never more than the scenes)
  // Script Order: cut the sequence into n runs, each as close to the average as whole scenes allow
  function inOrder(L,n){const m=L.length,pre=[0];for(const sc of L)pre.push(pre.at(-1)+e8(sc));const avg=pre[m]/n;
    const cost=(i,j)=>{const v=pre[j]-pre[i]-avg;return v*v};
    const D=[],C=[];for(let k=0;k<=n;k++){D.push(new Array(m+1).fill(Infinity));C.push(new Array(m+1).fill(0))}D[0][0]=0;
    for(let k=1;k<=n;k++)for(let j=k;j<=m-(n-k);j++)for(let i=k-1;i<j;i++){const v=D[k-1][i]+cost(i,j);if(v<D[k][j]){D[k][j]=v;C[k][j]=i}}
    const out=[];let j=m;for(let k=n;k>=1;k--){const i=C[k][j];out.unshift(L.slice(i,j));j=i}return out}
  // Even: longest scenes first into the lightest day, then trade scenes between days while that evens them out
  function evenly(L,n){const G=[];for(let i=0;i<n;i++)G.push([]);const sum=g=>g.reduce((a,sc)=>a+e8(sc),0);
    const sorted=[...L].sort((a,b)=>e8(b)-e8(a)||byScript(a,b));
    for(const sc of sorted){let best=0;for(let i=1;i<n;i++){const a=sum(G[i]),b=sum(G[best]);if(a<b||(a===b&&G[i].length<G[best].length))best=i}G[best].push(sc)}
    const avg=sum(L)/n,sq=()=>G.reduce((a,g)=>a+(sum(g)-avg)**2,0);
    for(let pass=0;pass<60;pass++){let better=false;
      for(let a=0;a<n;a++)for(let b=0;b<n;b++){if(a===b)continue;const sa=sum(G[a]),sb=sum(G[b]);if(sa<=sb)continue;const base=(sa-avg)**2+(sb-avg)**2;
        let done=false;
        if(G[a].length>1)for(let i=0;i<G[a].length&&!done;i++){const w=e8(G[a][i]);if((sa-w-avg)**2+(sb+w-avg)**2<base-1e-9){G[b].push(G[a].splice(i,1)[0]);done=true}}
        for(let i=0;i<G[a].length&&!done;i++)for(let k=0;k<G[b].length&&!done;k++){const w=e8(G[a][i])-e8(G[b][k]);if(w>0&&(sa-w-avg)**2+(sb+w-avg)**2<base-1e-9){const t=G[a][i];G[a][i]=G[b][k];G[b][k]=t;done=true}}
        if(done)better=true}
      if(!better)break}
    void sq;const first=g=>Math.min(...g.map(sc=>L.indexOf(sc)));
    return G.map(g=>g.sort(byScript)).sort((x,y)=>first(x)-first(y))}

  // ---- put the result on the Board
  // SH9: while she's still typing a count (1 on the way to 12), the days past it are set aside with their date, call, banners
  // and rules, and come back as the count goes up; they're only dropped once she leaves the field
  const aside={};
  function setDays(n){let ks=dayKeys();
    while(ks.length<n){const k=(ks.length?ks.at(-1):0)+1,pr=DAYS[k-1];const A=aside[k];delete aside[k];
      if(A){DAYS[k]=A.D;BOARD[k]=A.B;for(const [i,q] of A.R){const r=RULES.find(r=>r.id===q.id);if(r)r.on=q.on;else RULES.splice(Math.min(i,RULES.length),0,q)}}
      else{DAYS[k]={date:'',call:pr?pr.call:420,sunset:pr?pr.sunset:1020,crew:null};BOARD[k]=freshDay()}ks.push(k)}
    while(ks.length>n){const d=ks.pop();const A=aside[d]={D:DAYS[d],B:(BOARD[d]||freshDay()).filter(r=>r.t!=='STRIP'),R:[]};delete BOARD[d];delete DAYS[d];
      RULES.forEach((r,i)=>{if(r.on!==false&&(r.type==='Cast released by'&&+r.day===d||r.type==='Day wraps by'&&+r.subj===d||(r.type==='Location on day'||r.type==='Scene on day')&&r.val===d)){A.R.push([i,Object.assign({},r)]);r.on=false}})}
    if(typeof selDay!=='undefined'&&selDay!=null&&!DAYS[selDay])selDay=null}
  function fill(d,list){const rows=(BOARD[d]||freshDay()).filter(r=>r.t!=='STRIP');const tot=list.reduce((a,sc)=>a+e8(sc),0);
    let cut=list.length,run=0;const meal=rows.findIndex(r=>r.t==='MEAL');
    if(meal>=0&&list.length>1){cut=list.length-1;for(let i=0;i<list.length;i++){run+=e8(list[i]);if(run>=tot/2){cut=Math.min(i+1,list.length-1);break}}}
    const mk=sc=>({t:'STRIP',sc:sc in ORIG?ORIG[sc]:sc});
    const am=list.slice(0,cut).map(mk),pm=list.slice(cut).map(mk);
    if(meal>=0)rows.splice(meal,0,...am);else pm.unshift(...am);
    let w=rows.findIndex(r=>r.t==='WRAP');if(w<0)w=rows.findIndex(r=>r.t==='END');if(w<0)w=rows.length;rows.splice(w,0,...pm);BOARD[d]=rows}
  function run(){const b=P.brk;if(!b||!shows())return false;const L=scenes(),total=L.reduce((a,sc)=>a+e8(sc),0);if(!L.length)return false;
    let n=b.src==='ppd'?(b.ppd>0?Math.round(total/b.ppd):0):+b.n;if(!n||n<1)n=b.src==='ppd'?1:0;if(!n)return false;n=Math.min(200,n);
    const g=Math.min(n,L.length);const G=(b.mode==='even'?evenly:inOrder)(L,g);
    setDays(n);const ks=dayKeys();ks.forEach((d,i)=>fill(d,G[i]||[]));BONE=[];
    b.n=n;if(b.src!=='ppd')b.ppd=Math.max(1,Math.round(total/n));b.sig=sig();return true}

  // ---- typing: the Board follows as she types; the field keeps its focus and what was typed
  const raw={n:null,ppd:null};let timer=0,pending=null;
  const parseN=v=>{v=String(v).trim();return /^\d{1,3}$/.test(v)&&+v>=1?+v:null};
  function parseP(v){v=String(v).trim();if(!v)return null;const e=parsePages(v);if(e!=null)return e>0?e:null;
    if(/^\d*\.\d+$/.test(v)||/^\d+\.\d*$/.test(v)){const f=Math.round(parseFloat(v)*8);return f>0?f:null}return null}
  function commit(){clearTimeout(timer);if(!pending)return false;const [k,v]=pending;pending=null;const val=k==='n'?parseN(v):parseP(v);if(val==null)return false;
    const b=P.brk=P.brk||{mode:'script'};if(!b.mode)b.mode='script';b.src=k;b[k]=val;
    if(!run())return false;render();return true}
  function type(k,v){raw[k]=v;pending=[k,v];clearTimeout(timer);timer=setTimeout(commit,350)}
  function leave(k){if(drawing)return;if(pending&&pending[0]===k)commit();for(const d in aside)delete aside[d];raw[k]=null;const f=document.getElementById('brk'+k);if(f&&document.activeElement!==f)f.value=shown(k)}
  function mode(m){commit();const b=P.brk=P.brk||{};b.mode=m;
    if(!b.src){const n=dayKeys().length;if(n){b.src='n';b.n=n}}
    raw.n=raw.ppd=null;if(b.src)run();render()}
  function shown(k){const b=P.brk||{};const L=scenes(),total=L.reduce((a,sc)=>a+e8(sc),0),n=b.sig?b.n:dayKeys().length;
    if(k==='n')return n?String(n):'';
    if(b.sig&&b.src==='ppd')return pages(b.ppd);return n&&total?pages(Math.max(1,Math.round(total/n))):''}
  function bar(){const b=P.brk||{};const live=!!(b.sig&&b.sig===sig()&&placed());const val=k=>esc(raw[k]!=null?raw[k]:shown(k));
    const seg=(m,t)=>`<button type="button" class="${live&&b.mode===m?'on':''}" onmousedown="event.preventDefault();GroveBreak.mode('${m}')" onclick="if(!event.detail)GroveBreak.mode('${m}')">${t}</button>`;
    const days=live?dayKeys().map(d=>{const s=stripsOf(d);return `<span class="brkd">Day ${d}<b>${pages(s.reduce((a,r)=>a+e8(r.sc),0))}</b></span>`}).join(''):'';
    return `<div class="boardbar brk" id="brkbar">
      <label>Days<input id="brkn" inputmode="numeric" autocomplete="off" value="${val('n')}" oninput="GroveBreak.type('n',this.value)" onblur="GroveBreak.leave('n')" onkeydown="if(event.key==='Enter')this.blur()"></label>
      <label>Pages Per Day<input id="brkppd" autocomplete="off" value="${val('ppd')}" oninput="GroveBreak.type('ppd',this.value)" onblur="GroveBreak.leave('ppd')" onkeydown="if(event.key==='Enter')this.blur()"></label>
      <span class="seg">${seg('script','Script Order')}${seg('even','Even')}</span>${days?`<span class="brkds">${days}</span>`:''}</div>`}

  // any redraw (her typing, or a save coming back) leaves the cursor where it was in the bar's fields
  let drawing=false;
  {const _r=render;render=function(){const el=document.activeElement,k=el&&el.id==='brkn'?'n':el&&el.id==='brkppd'?'ppd':null,sel=k?[el.selectionStart,el.selectionEnd]:null;
    drawing=true;try{_r.apply(this,arguments)}finally{drawing=false}zApply();
    try{if(page==='Schedule'&&schTab==='Board'&&selDay!=null){const h=document.querySelector('#main tr.dh[data-day="'+selDay+'"]');if(h)h.classList.add('ksel')}}catch(x){}
    if(k){const f=document.getElementById('brk'+k);if(f){if(document.activeElement!==f)f.focus({preventScroll:true});try{f.setSelectionRange(sel[0],sel[1])}catch(x){}}else raw[k]=null}}}
  // the Cap Solver asked for fewer shoot days or company moves: the Schedule's card for it, under the tabs (BD3). Read only when there's an ask
  const capAsk=()=>{try{const g=window.GroveBoard&&GroveBoard.handle();const r=g&&g.get('capcut');if(!r||!r.d||!Object.keys(r.d.q||{}).length)return '';const c=GroveBBCap.schedCard();return c?`<div class="gsq-in capask">${c}</div>`:''}catch(x){console.error(x);return ''}};
  const f0=schedHTML;schedHTML=function(E){let h=f0(E);if(typeof page==='undefined'||page!=='Schedule'||schTab!=='Board')return h;
    {const c=capAsk();if(c)h=h.replace(/(<div class="schtabs">[\s\S]*?<\/div>)/,(m,a)=>a+c)}
    h=h.replace('<span class="lysel">','<span class="lysel">'+zHTML());if(!shows())return h;
    const btn=`<button type="button" class="btn brkbtn ${P.brkOpen?'on':''}" onclick="GroveBreak.toggle()">Break Into Days</button>`;
    const t=h.indexOf('Try a scenario</button>');if(t>=0)h=h.slice(0,t+23)+btn+h.slice(t+23);else h=h.replace('</h1>','</h1>'+btn);
    if(!P.brkOpen)return h;const i=h.indexOf('<div class="bonebox');return i<0?h:h.slice(0,i)+bar()+h.slice(i)};
  const st=document.createElement('style');st.textContent=`.boardbar.brk{flex-wrap:wrap;gap:10px 16px;padding:9px 12px;border:1.5px solid #111;background:#fff;margin:0 0 14px;color:#111}
.brk .brkt{font-size:12.5px;font-weight:900}.brk label{display:inline-flex;align-items:center;gap:7px;font-weight:700;font-size:12.5px}
.brk input{width:58px;font:inherit;font-weight:700;padding:4px 6px;border:1.5px solid #111;background:#fff;text-align:center}.brk #brkppd{width:72px}
.brk .brkds{display:flex;flex-wrap:wrap;gap:6px 14px;flex-basis:100%;font-size:12.5px}.brk .brkd b{margin-left:6px}
.ph1 .brkbtn{cursor:pointer}.ph1 .brkbtn.on{background:#111;color:#fff}.ph1 h1+.brkbtn{margin-left:auto}
.bzoom{display:inline-flex;align-items:center;gap:6px;margin-right:16px}.bzoom b{min-width:40px;text-align:center;font-size:12.5px}.schtabs .bzoom button.btn{min-width:26px;font-size:14px;line-height:1.2;cursor:pointer;border:1.5px solid #111;background:#fff;color:#111;padding:1px 7px;margin:0;font-weight:900}.schtabs .bzoom button.btn:disabled{border-style:dashed;cursor:default;color:#111}
tr.dh.ksel th{box-shadow:inset 0 0 0 3px #bd5103}.boardbar[hidden]{display:none}
@media print{.boardbar.brk{display:none!important}}`;document.head.appendChild(st);
  window.GroveBreak={type,leave,mode,shows,run,toggle,zoom,_parts:{inOrder,evenly}};
})();
