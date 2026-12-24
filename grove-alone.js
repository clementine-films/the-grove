/* The Grove · pages opened by an address, and pages that open alone (GS13; G1, Dec 23), for Shot Plot's Split View and its links back.
     ?p=<production>&tool=seq&page=<page>            that page, with the whole site around it (the address is then cleaned up)
     ?p=<production>&page=Lighting Plan&alone=1      the page by itself: no header, stages, side menu or Split; a refresh stays on it
   With either: &day=<shoot day> (Day Shooting Order) · &L=<Light ID> · &shot=<this Shot List's shot id>.
   Only the Sequencer's Lighting Plan and Day Shooting Order open alone. A link in them to anywhere else opens the whole site in
   its own tab. The person's own last place is never changed by a page opened alone.
   In a frame, the page and the one around it (same address only) talk with window.postMessage:
     out  {cf:'grove', t:'ready', p, page, day}   drawn, or on another page or day
          {cf:'grove', t:'pick', p, L, su, row, fix:[], role:[], shot, u}   what was just clicked: a Light ID, one of its rows, a shot
          {cf:'grove', t:'go', key, su, shot, sh, build}   Review / Build / Open In Shot Plot was pressed: show it on the plan
          {cf:'grove', t:'none', p, why:'sequencer'|'production'|'offline'}   this person can't see it
     in   {cf:'shotplot', t:'pick', L|su, fix, role, shot|u}   picks it out here (nothing given = nothing picked)
          {cf:'shotplot', t:'page', page, day}   turns to that page */
(function(){
  'use strict';
  const PG=['Lighting Plan','Day Shooting Order'];
  let Q=null;try{const q=new URLSearchParams(location.search),p=q.get('p');if(p&&/^[\w-]+$/.test(p)){const al=q.get('alone')==='1';Q={p,alone:al,tool:al?'seq':q.get('tool')||'seq',page:q.get('page')||'',day:q.get('day'),L:q.get('L')||'',shot:q.get('shot')||''};if(al&&!PG.includes(Q.page))Q.page=PG[0]}}catch(e){}
  const on=()=>!!(Q&&Q.alone),framed=()=>window.parent!==window;
  const say=(t,o)=>{if(framed())window.parent.postMessage(Object.assign({cf:'grove',t},o),location.origin)};
  // inside Shot Plot, what would open Shot Plot is shown on the plan beside it instead
  const tell=(t,o)=>{if(!on()||!framed())return false;say(t,o);return true};
  const H=()=>window.GroveShell&&GroveShell.handle();
  let pick=null,sig='';

  // the production is open: go to the page asked for
  function go(){const h=H(),q=Object.assign({},Q),t=GroveData.tool(q.tool);if(!t||!t.live||!h.canSee(t.id)){if(!shut('sequencer')){done();GroveShell.hub()}return}
    if(!q.alone)done();GroveShell.tool(t.id,q.page||undefined);if(q.day&&DAYS[q.day]&&seqDay!==+q.day){seqDay=+q.day;render()}
    pick=q.L||q.shot?{L:q.L,shot:q.shot}:null;if(pick){show(true);if(!q.alone){pick=null;setTimeout(()=>document.querySelectorAll('.gv-pick').forEach(e=>e.classList.remove('gv-pick')),2500)}}}
  function done(){Q=null;try{history.replaceState(null,'',location.pathname)}catch(e){}}
  // can't be shown to this person: said on the page when it is alone, true = handled
  function shut(why){if(!on())return false;document.body.classList.add('galone');const el=document.getElementById('gShell');if(el){el.hidden=false;el.innerHTML=`<div class="gbusy">${why==='sequencer'?'You Don’t Have Access To The Shot List Sequencer':why==='offline'?'This Production Couldn’t Be Opened. Check Your Connection.':'You Don’t Have Access To This Production'}</div>`}say('none',{p:Q.p,why:why||'production'});return true}
  // from a page alone, anywhere else is the whole site in its own tab
  function away(id,pg){if(!on()||id==='seq'&&(!pg||PG.includes(pg)))return false;window.open(location.pathname+`?p=${encodeURIComponent(Q.p)}`+(id?`&tool=${encodeURIComponent(id)}`:'')+(pg?`&page=${encodeURIComponent(pg)}`:''),'cf-grove');return true}
  window.GroveAlone={ask:()=>Q,on,go,shut,away,tell};
  if(!Q)return;

  // ---------- picking a unit out from either side
  const CM=(t,id)=>document.querySelector(`#main [data-cm="${t}:${CSS.escape(String(id))}"]`);
  // the Light ID's rows as they are drawn: its first row shares the line with the letter
  const rowEl=(L,i)=>{const c=CM('light',L),tb=c&&c.closest('tbody');return tb?tb.rows[i]||null:null};
  function find(o){let L=o.L||'';if(!L&&o.su)L=Object.keys(SEQ.key).find(k=>SEQ.key[k].sp&&SEQ.key[k].sp.su===o.su)||'';let shot=o.shot&&SEQ.shots[o.shot]?o.shot:'';if(!shot&&o.u){const x=Object.values(SEQ.shots).find(x=>x.spx===o.u);if(x)shot=x.id}
    if(!L&&shot)L=SEQ.shots[shot].light||'';let row=o.row!=null?o.row:-1;const f=[].concat(o.fix||[])[0],ro=[].concat(o.role||[])[0];
    if(row<0&&L&&SEQ.key[L]&&f){const R=SEQ.key[L].rows||[];row=R.findIndex(r=>(r.fix||[]).some(z=>z.n===f)&&(!ro||(r.role||[]).includes(ro)));if(row<0)row=R.findIndex(r=>(r.fix||[]).some(z=>z.n===f))}
    return {L:SEQ.key[L]?L:'',row,shot}}
  function show(scroll){if(typeof SEQ==='undefined'||!SEQ||!SEQ.key||!PG.includes(page))return;document.querySelectorAll('.gv-pick').forEach(e=>e.classList.remove('gv-pick'));if(!pick)return;const p=find(pick);let E=[];
    if(page==='Lighting Plan'){const c=p.L&&CM('light',p.L);if(c)E=p.row>=0&&rowEl(p.L,p.row)?[rowEl(p.L,p.row)]:[c.closest('tbody')]}
    else{const one=p.shot&&!pick.byL&&document.querySelector(`#main tr[data-cm="shot:${CSS.escape(p.shot)}"]`);E=one?[one]:p.L?[...document.querySelectorAll('#main tr[data-cm^="shot:"]')].filter(t=>(SEQ.shots[t.dataset.cm.slice(5)]||{}).light===p.L):[]}
    E.forEach(e=>e.classList.add('gv-pick'));if(scroll&&E[0])E[0].scrollIntoView({block:'nearest'})}
  document.addEventListener('click',ev=>{if(!on()||typeof SEQ==='undefined'||!SEQ||!SEQ.key)return;const m=ev.target.closest&&ev.target.closest('#main');if(!m)return;
    if(page==='Lighting Plan'){const tb=ev.target.closest('tbody'),c=tb&&tb.querySelector('[data-cm^="light:"]');if(!c)return;const L=c.dataset.cm.slice(6),k=SEQ.key[L];if(!k)return;const tr=ev.target.closest('tr'),i=tr?[...tb.rows].indexOf(tr):-1,R=k.rows||[];const inL=ev.target.closest('.lpg'),row=!inL&&i>=0&&i<R.length?i:-1,r=R[row]||{};
      pick={L,row};say('pick',{p:Q.p,L,su:(k.sp||{}).su||'',row,fix:(r.fix||[]).map(f=>f.n),role:r.role||[],shot:'',u:''})}
    else if(page==='Day Shooting Order'){const tr=ev.target.closest('tr[data-cm^="shot:"]'),x=tr&&SEQ.shots[tr.dataset.cm.slice(5)];if(!x)return;pick={shot:x.id};say('pick',{p:Q.p,L:x.light||'',su:((SEQ.key[x.light]||{}).sp||{}).su||'',row:-1,fix:[],role:[],shot:x.id,u:x.spx||''})}
    else return;setTimeout(()=>show(false),0)},true);
  window.addEventListener('message',ev=>{if(!on()||ev.origin!==location.origin||ev.source!==window.parent)return;const d=ev.data;if(!d||d.cf!=='shotplot'||typeof SEQ==='undefined'||!SEQ||!SEQ.key)return;
    if(d.t==='pick'){pick=d.L||d.su||d.shot||d.u?{L:d.L||'',su:d.su||'',fix:d.fix,role:d.role,shot:d.shot||'',u:d.u||''}:null;show(true)}
    else if(d.t==='page'&&PG.includes(d.page)){if(d.day!=null&&DAYS[d.day])seqDay=+d.day;if(page!==d.page)window.go(d.page);else render()}});
  // after every draw: the pick stays picked out, and the page around hears where this one is
  document.addEventListener('DOMContentLoaded',()=>{const r0=window.render;if(typeof r0!=='function')return;window.render=function(){const r=r0.apply(this,arguments);if(on()&&typeof PROD!=='undefined'&&PROD){document.body.classList.add('galone');show(false);const s=page+'|'+seqDay;if(s!==sig){sig=s;say('ready',{p:Q.p,page,day:page===PG[1]?seqDay:null})}}return r};try{render=window.render}catch(e){}});
  const st=document.createElement('style');st.textContent=`
body.galone .top,body.galone #gStgRow,body.galone .side,body.galone .spl-w,body.galone #scnband{display:none!important}
body.galone .wrap{grid-template-columns:minmax(0,1fr) auto!important;grid-template-rows:minmax(0,1fr)!important;height:100dvh!important}body.galone .main{padding:14px 16px 40px}
tbody.gv-pick,tr.gv-pick{position:relative}tbody.gv-pick::after,tr.gv-pick::after{content:'';position:absolute;inset:0;border:3px solid #bd5103;pointer-events:none;z-index:3}@media print{.gv-pick::after{display:none}}`;document.head.appendChild(st);
})();
