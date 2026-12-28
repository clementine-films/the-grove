/* The Grove · Production settings, Members & access, one person's access, sharing one document,
   invites (and joining from one), and what a teammate with limited access sees.
   Access levels: n None · v View · c Comment · e Edit · o Owner (of that tool or part: can also decide who sees and uses it).
   Owners of the production can do everything. Roles give starting access; any person can be changed on their own. */
(function(){
  'use strict';
  const D=()=>window.GroveData;
  const S=()=>window.GroveShell;
  const $=id=>document.getElementById(id);
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const LV=[['n','None'],['v','View'],['c','Comment'],['e','Edit'],['o','Owner']];
  const LVN=k=>(LV.find(x=>x[0]===k)||LV[0])[1];
  const RANK={n:0,v:1,c:2,e:3,o:4};
  const css=`
.gnyu2{font:900 10px Lato,sans-serif;letter-spacing:.08em;color:#57068c;border:1.5px solid #57068c;border-radius:4px;padding:1px 5px}
.gt{max-width:1180px;margin:0 auto;padding:30px 24px 80px}
.gt h1{font:600 36px/1.2 "EB Garamond",serif;margin:0 0 22px}
.gt h2{font:600 26px "EB Garamond",serif;margin:0}
.gt .gt-box{background:#fff;border:1px solid #ddd6c9;padding:20px 22px;margin-bottom:18px;display:flex;flex-direction:column;gap:14px}
.gt .gt-bh{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}.gt .gt-bh .gt-r{margin-left:auto}
.gt .gt-bh small{font-size:12.5px;font-weight:700}
.gt-pkw{position:relative}.gt-pk{position:absolute;top:100%;left:0;right:0;z-index:30;background:#fff;border:1.5px solid #111;margin-top:2px;max-height:280px;overflow:auto}
.gt-pk .o{display:grid;grid-template-columns:1fr 1fr 1.3fr;gap:8px;padding:7px 9px;font-weight:400;font-size:13px;color:#111;cursor:pointer}.gt-pk .o b{font-weight:700}.gt-pk .o.hi{background:#fff4ea;outline:1.5px solid #bd5103;outline-offset:-1.5px}
@media(max-width:700px){.gt-pk .o{grid-template-columns:1fr}}
.gt label.gt-f{display:flex;flex-direction:column;gap:5px;font-weight:700;font-size:12px;flex:1;min-width:160px}
.gt input,.gt select,.gt textarea{font:13px Lato,sans-serif;padding:8px;border:1.5px solid #111;background:#fff;color:#111;border-radius:0;box-sizing:border-box}
.gt input:focus,.gt select:focus{outline:2px solid #bd5103;outline-offset:-1px}
.gt select.gt-lv{padding:5px 6px;font-weight:700;font-size:12.5px;min-width:96px}
.gt select:disabled,.gt input:disabled{border-color:#bdb5a6;background:#f6f3ee}
.gt .gt-kl{display:flex;gap:10px;align-items:center;padding:5px 0}.gt .gt-kl a{font-weight:900;text-decoration:underline;cursor:pointer}
.gt .gt-row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end}
.gt .gt-k{font-weight:900;font-size:12px}.gt .gt-k span{font-weight:700}
.gt a,.gt .gt-lk{color:#bd5103;font-weight:900;cursor:pointer;background:none;border:0;padding:0;font:900 13px Lato,sans-serif;text-decoration:none}
.gt .gt-lk.gt-u{color:#111;text-decoration:underline;font-weight:700}
.gt .gt-go{background:#bd5103;color:#fff;border:1.5px solid #bd5103;padding:8px 16px;font:900 13px Lato,sans-serif;cursor:pointer}
.gt .gt-go:disabled{opacity:1;cursor:default}
.gt .gt-wb{background:#fff;color:#111;border:1.5px solid #111;padding:8px 14px;font:700 13px Lato,sans-serif;cursor:pointer}
.gt .gt-rd{background:#fff;color:#b00012;border:1.5px solid #b00012;padding:8px 14px;font:700 13px Lato,sans-serif;cursor:pointer}
.gt .gt-tag{display:inline-block;font:900 11px Lato,sans-serif;padding:1px 7px;border:1.5px solid #111;vertical-align:2px}
.gt .gt-tag.gt-b{background:#111;color:#fff}.gt .gt-tag.gt-ch{border-color:#bd5103;color:#bd5103}
.gt .gt-note{font-size:12.5px}
.gt .gt-err{color:#b00012;font-weight:700;font-size:12.5px}
.gt .gt-ok{color:#1f6b2a;font-weight:900;font-size:12.5px}
.gt .gt-lr{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #ddd6c9;flex-wrap:wrap}
.gt .gt-lr .gt-gr{flex:1;min-width:180px}
.gt .gt-av{flex:none;width:36px;height:36px;border-radius:50%;border:1.5px solid #111;background:#f3e7d2;display:inline-flex;align-items:center;justify-content:center;font:900 14px Lato,sans-serif}
.gt .gt-nm{font-weight:900}.gt .gt-nm button{font:900 13px Lato,sans-serif;background:none;border:0;padding:0;color:#111;cursor:pointer;text-decoration:underline;text-decoration-color:#ddd6c9}
.gt table.gt-ac{border-collapse:collapse;width:auto!important}
.gt table.gt-ac th{background:none;color:#111;position:static;box-shadow:none;font-weight:900;font-size:12px;text-align:left;padding:6px 10px;white-space:nowrap}
.gt table.gt-ac td{border-top:1px solid #ddd6c9;padding:6px 10px}.gt table.gt-ac td:first-child{font-weight:700;white-space:nowrap}
.gt table.gt-ac tr.gt-sg td{border:0;padding-top:14px;color:#bd5103;font:900 11px Lato,sans-serif;letter-spacing:.8px}
.gt table.gt-ac tr.gt-sg.gt-sens td{color:#b00012}
.gt .gt-grid2{display:grid;grid-template-columns:1fr 1fr;gap:0 40px}
.gt .gt-grid2 .gt-sg{grid-column:1/-1;color:#bd5103;font:900 11px Lato,sans-serif;letter-spacing:.8px;border-bottom:1px solid #ddd6c9;padding:14px 0 4px}
.gt .gt-grid2 .gt-cell{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #ddd6c9}.gt .gt-grid2 .gt-cell span.gt-n{flex:1}
.gt .gt-snav{position:sticky;top:76px;display:flex;flex-direction:column;gap:2px;align-self:flex-start;min-width:190px}
#gShell .gt .gt-snav a{color:#111;font-weight:700;padding:6px 12px;border-left:3px solid transparent}.gt .gt-snav a:hover{border-left-color:#bd5103}
.gt .gt-sw{display:flex;gap:40px;align-items:flex-start}.gt .gt-sw>div{flex:1;min-width:0}
.gt .gt-place{display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:10px;align-items:end}
.gt .gt-x{background:none;border:0;font:900 16px Lato,sans-serif;color:#111;padding:6px;cursor:pointer}
.gt .gt-days{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px 18px}
.gt .gt-dfx span{display:flex;align-items:baseline;gap:10px;font-size:12.5px}.gt .gt-days label{display:flex;align-items:center;gap:10px;font-weight:900;font-size:12.5px}.gt .gt-days label input{flex:1}
.gt .gt-dl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 0;border-top:1px solid #ddd6c9}
.gt .gt-dl .gt-nm2{flex:1;min-width:200px}.gt .gt-dl .gt-when{font-size:12px;font-weight:700;min-width:120px}
.gt .gt-stg{display:flex;align-items:center;gap:12px;padding:8px 0;border-top:1px solid #ddd6c9}.gt .gt-stg b{flex:1}
.gt .gt-linked{display:flex;align-items:center;gap:14px;border:1.5px solid #111;padding:12px 14px;flex-wrap:wrap}.gt .gt-linked>div{flex:1}
.gt .gt-back{font-size:13px}
.gt .gt-doc{background:#fff;border:1px solid #ddd6c9;padding:20px}
.gtm{position:fixed;inset:0;z-index:320;background:rgba(17,17,17,.5);display:flex;justify-content:center;align-items:flex-start;padding-top:80px;overflow:auto}
.gtm .gt-mb{width:820px;max-width:94%;background:#fff;border:1.5px solid #111;box-shadow:0 18px 50px rgba(0,0,0,.35);padding:22px 26px;font:13px Lato,sans-serif;color:#111;margin-bottom:40px}
.gtm h2{font:600 26px "EB Garamond",serif;margin:0}
.gtm .gt-mh{display:flex;align-items:center;margin-bottom:14px}.gtm .gt-mh .gt-x{margin-left:auto;background:none;border:0;font:900 18px Lato,sans-serif;cursor:pointer}
.gtm .gt-cols{display:grid;grid-template-columns:1fr 1fr;gap:26px}
.gtm input,.gtm select{font:13px Lato,sans-serif;padding:8px;border:1.5px solid #111;background:#fff;color:#111;border-radius:0;width:100%;box-sizing:border-box}
.gtm .gt-g{color:#bd5103;font:900 11px Lato,sans-serif;letter-spacing:.8px;border-bottom:1px solid #ddd6c9;padding:12px 0 4px}
.gtm .gt-dr{display:flex;gap:10px;align-items:center;padding:7px 10px;border-bottom:1px solid #ddd6c9;cursor:pointer}.gtm .gt-dr.on{background:#f6ece3}
.gtm .gt-chips{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
.gtm .gt-chip{border:1.5px solid #111;padding:3px 8px;font-weight:900;font-size:12.5px}.gtm .gt-chip button{background:none;border:0;font:900 13px Lato,sans-serif;cursor:pointer;padding:0 0 0 4px}
.gtm .gt-sug{border:1.5px solid #111;border-top:0}.gtm .gt-sug button{display:flex;gap:8px;width:100%;text-align:left;background:#fff;border:0;padding:7px 10px;font:13px Lato,sans-serif;cursor:pointer}.gtm .gt-sug button:hover{background:#f6ece3}
.gtm .gt-foot{display:flex;gap:10px;margin-top:18px}
.gtm .gt-go{background:#bd5103;color:#fff;border:1.5px solid #bd5103;padding:8px 16px;font:900 13px Lato,sans-serif;cursor:pointer}
.gtm .gt-wb{background:#fff;color:#111;border:1.5px solid #111;padding:8px 14px;font:700 13px Lato,sans-serif;cursor:pointer}
.gtm label.gt-k{display:block;font-weight:900;font-size:12px;margin:0 0 6px}
#gJoin{position:fixed;inset:0;z-index:600;background:#fbf9f5;display:flex;align-items:flex-start;justify-content:center;padding-top:110px;font:13px/1.45 Lato,sans-serif;color:#111}
#gJoin .gt-jb{width:520px;max-width:92%;background:#fff;border:1.5px solid #111;padding:26px 28px;display:flex;flex-direction:column;gap:12px}
#gJoin .gt-jk{color:#bd5103;font:900 11px Lato,sans-serif;letter-spacing:.8px}
#gJoin h2{font:600 italic 30px "EB Garamond",serif;margin:0}
#gJoin p{margin:0;font-size:15px}
#gJoin button{font:900 13px Lato,sans-serif;padding:10px 14px;cursor:pointer}
#gJoin .gt-go{background:#bd5103;color:#fff;border:1.5px solid #bd5103}#gJoin .gt-wb{background:#fff;color:#111;border:1.5px solid #111}
.gshared{background:#fff;border:1px solid #ddd6c9;padding:16px 22px;margin-top:24px}
.gshared .gt-k{color:#bd5103;font:900 11px Lato,sans-serif;border-bottom:1px solid #ddd6c9;padding-bottom:6px}
.gshared button{display:flex;gap:10px;width:100%;text-align:left;background:#fff;border:0;border-bottom:1px solid #ddd6c9;padding:10px 0;font:13px Lato,sans-serif;color:#111;cursor:pointer}
.gshared button b{flex:1}.gshared button:hover b{text-decoration:underline}
body.gro .main input,body.gro .main select,body.gro .main textarea,body.gro .panel input,body.gro .panel select,body.gro .panel textarea{pointer-events:none}
body.gro .main .scbtn,body.gro .main .ins,body.gro .main .sqadd,body.gro .main .sqbar,body.gro .main .sqx,body.gro #undoB,body.gro #redoB,body.gro #msbar,body.gro .main .lnk,body.gro .main .boardbar .btn+.btn{display:none!important}
body.gro .main .hd,body.gro .main .hdl,body.gro .main .adjb{pointer-events:none}
body.gro .main .gcm-m{pointer-events:auto}
body.gro .panel button:not(.pclose):not(.gt-x):not([aria-label*="lose"]){pointer-events:none;opacity:1}`;

  let H=null,view=null,who=null,docs=[],invites=[],requests=[],unDocs=null,unInv=null,unReq=null,saveT=0,watchFor=null;
  const me=()=>{const u=CFAccount.user();return u?u.uid:''};
  const DB=()=>CFAccount.db();
  const FV=()=>firebase.firestore.FieldValue;
  const PR=()=>DB().collection('productions').doc(H.id);
  const ts=()=>FV().serverTimestamp();
  function ensure(){if($('gtCss'))return;const s=document.createElement('style');s.id='gtCss';s.textContent=css;document.head.appendChild(s)}
  const mine=()=>H.isOwner()?null:((H.member()||{}).ow||[]); // null = everything
  const may=k=>{const m=mine();return m===null||m.includes(k)};
  const toolKeys=()=>D().TOOLS.map(t=>t.id);
  const sensKeys=()=>D().SENS.map(x=>x[0]);

  // ---------- access by role
  const home_=t=>t.stages.includes('pre')?'pre':t.stages[0];
  const OWNER_ROLES=['Producer','Co-producer'];
  function roleAccess(r){const R=(H.doc.roles||{})[r];if(R)return {owner:!!R.owner,a:Object.assign({},R.a||{}),s:Object.assign({},R.s||{})};
    const d=D().roleDefaults(r);return {owner:!!d.owner,a:Object.assign({},d.a),s:Object.assign({},d.s)}}
  // what the security rules check: b (can open tools), ed (can edit), ow (owner of)
  function derive(m){const a=m.a||{},s=m.s||{};m.b=Object.values(a).some(v=>v&&v!=='n');
    m.ed=Object.keys(a).filter(k=>a[k]==='e'||a[k]==='o').sort();m.ow=Object.keys(a).concat(Object.keys(s)).filter(k=>(a[k]||s[k])==='o').sort();return m}
  function clean(o){const r={};for(const k in o)if(o[k]&&o[k]!=='n')r[k]=o[k];return r}
  async function writeMember(uid,m){const patch={['members.'+uid]:m,updated:ts()};if(!H.isOwner())patch.touch=uid;
    try{await PR().update(patch);return true}catch(x){console.warn(x);flash('That change didn’t go through. Check your connection.');return false}}
  function flash(t){if(typeof toast==='function')toast(t)}
  const people=()=>Object.entries(H.doc.members||{}).map(([u,m])=>Object.assign({u},m)).sort((a,b)=>(a.u===H.doc.creator?-1:b.u===H.doc.creator?1:0)||((H.doc.owners||[]).includes(b.u)-(H.doc.owners||[]).includes(a.u))||String(a.n||a.e).localeCompare(b.n||b.e));
  const nameOf=m=>(m.n&&H&&H.fullName?H.fullName(m.n):m.n)||m.e||'Someone';
  const ini=t=>(String(t||'?').trim()[0]||'?').toUpperCase();
  const isOwnerU=u=>(H.doc.owners||[]).includes(u);
  function custom(m){if(isOwnerU(m.u))return false;const R=roleAccess(m.r);const A=Object.assign({},m.a),RA=R.a;
    return toolKeys().some(k=>(A[k]||'n')!==(RA[k]||'n'))||sensKeys().some(k=>((m.s||{})[k]||'n')!==(R.s[k]||'n'))}
  function topLevel(m){let best='n';for(const k of toolKeys()){const v=(m.a||{})[k]||'n';if(RANK[v]>RANK[best])best=v}return best}

  // ---------- page frame
  function frame(crumbs,body){const el=$('gShell');el.hidden=false;S().hideTool();S().setView('team');
    el.innerHTML=`<header class="gtop">${S().header([[H.doc.title||'Untitled production','GroveShell.hub()']].concat(crumbs))}</header>${S().stageNav(null)}<main class="gt">${body}</main>`;el.scrollTop=0;S().marks();mark()}
  async function enter(fn){ensure();H=S().handle();if(!H)return;await S().leaveTool();const p=$('gPrompt');if(p)p.remove();listenAll();fn()}

  // =====================================================================
  // Production settings (owners)
  // HB8, HB10: which of these pages is open, and opening it again (the back button, a refresh)
  const VIEWS={settings:'Settings',members:'Members & Access'};
  const here=()=>S().view()==='team'&&H===S().handle()&&H&&view&&view!=='hub'?{v:'team',view:'team',tv:view,who:view==='person'?who:null,doc:view==='doc'?docId:null}:null;
  function canGo(x){const h=S().handle();if(!h||!x)return false;if(x.tv==='settings')return h.isOwner();if(x.tv==='members')return h.isOwner()||((h.member()||{}).ow||[]).length>0;if(x.tv==='person')return !!(h.doc.members||{})[x.who]&&(h.isOwner()||((h.member()||{}).ow||[]).length>0);return x.tv==='doc'&&!!x.doc}
  const nameOfView=x=>VIEWS[x.tv]||(x.tv==='person'?(m=>{H=S().handle();return nameOf(m)})((S().handle().doc.members||{})[x.who]||{}):((docs.find(d=>d.id===x.doc)||{}).title||'Document'));
  async function again(x){if(x.tv==='person'){H=S().handle();person(x.who)}else if(x.tv==='members')members();else if(x.tv==='doc'){H=S().handle();ensure();if(watchFor!==H)listenAll();for(let i=0;i<40&&!docs.some(d=>d.id===x.doc);i++)await new Promise(r=>setTimeout(r,100));if(S().handle()===H)doc(x.doc)}else settings()}
  const mark=()=>{const h=here();if(h)S().mark({view:'team',tv:h.tv,who:h.who,doc:h.doc})};
  function settings(at){enter(()=>{view='settings';drawSettings();if(at)setTimeout(()=>{const x=document.getElementById('gs_'+at);if(x)x.scrollIntoView({block:'start'})},60)})}
  function drawSettings(){if(!H.isOwner()){S().hub();return}const st=H.doc.settings||{};const sd=(x=>{const n=x&&S().script(H);return n?Object.assign({},x,{title:n.title,draft:n.draft}):x})(linkSd());
    const places=(H.doc.places&&H.doc.places.length?H.doc.places:[{country:'United States',state:'',city:''}]);
    const days=dayInfo();const cal=calOf();const kd=st.keyDates||{};
    const creator=H.isCreator();const cName=nameOf((H.doc.members||{})[H.doc.creator]||{});
    const sec=(id,t,b,sub)=>`<section class="gt-box" id="gs_${id}"><div class="gt-bh"><h2>${t}</h2>${sub?`<small>${sub}</small>`:''}</div>${b}</section>`;
    frame([['Settings']],`<div class="gt-sw"><nav class="gt-snav" aria-label="Settings sections">${[['general','General'],['details','Production Details'],['where','Where You’re Shooting'],['days','Days & Dates'],['script','Script'],['shotplot','Shot Plot'],['stages','Stages']].map(([k,t])=>`<a onclick="document.getElementById('gs_${k}').scrollIntoView({behavior:'smooth'})">${t}</a>`).join('')}<a onclick="GroveTeam.members()">Members &amp; Access</a><a onclick="document.getElementById('gs_arch').scrollIntoView({behavior:'smooth'})">Archive or Delete</a></nav><div>
     <h1>Production Settings</h1>
     ${sec('general','General',`<div class="gt-row"><label class="gt-f">Title<input value="${e(H.doc.title||'')}" oninput="GroveTeam.set('title',this.value)"></label><label class="gt-f">Company<input value="${e(st.company||'')}" oninput="GroveTeam.set('company',this.value)"></label><label class="gt-f" style="max-width:200px">Aspect ratio<select onchange="GroveTeam.set('ar',this.value)">${[['1.33','1.33 : 1 (4:3)'],['1.66','1.66 : 1'],['1.78','1.78 : 1 (16:9)'],['1.85','1.85 : 1'],['2','2.00 : 1'],['2.39','2.39 : 1']].map(([v,l])=>`<option value="${v}" ${String(st.ar||'1.78')===v?'selected':''}>${l}</option>`).join('')}</select></label></div>
        <label style="display:flex;gap:8px;align-items:center;margin-top:12px;font-weight:900;cursor:pointer"><input type="checkbox" style="accent-color:#bd5103;width:16px;height:16px" ${S().isNYU()?'checked':''} onchange="GroveTeam.set('school',this.checked?'NYU':'');GroveTeam.settings()"> NYU production <span class="gnyu2">NYU</span></label>`)}
     ${sec('details','Production Details',`<label class="gt-f">Logline<textarea rows="2" style="resize:vertical;font:400 13.5px/1.45 Lato,sans-serif" onchange="GroveDetails.set('logline',this.value)">${e(GroveDetails.get('logline'))}</textarea></label><div class="gt-row" style="margin-top:12px"><label class="gt-f" style="max-width:320px">Genre<input value="${e(GroveDetails.get('genre'))}" onchange="GroveDetails.set('genre',this.value)"></label><label class="gt-f" style="max-width:320px">Union agreement<select data-f="agreement" onchange="GroveDetails.set('agreement',this.value)"><option value="">Non-union</option>${GroveDetails.AGS.map(([k,n])=>`<option value="${k}" ${GroveDetails.get('agreement')===k?'selected':''}>SAG-AFTRA · ${e(n)}</option>`).join('')}</select></label></div>`)}
     ${sec('where','Where You’re Shooting',places.map((p,i)=>{const us=String(p.country||'').trim().toLowerCase()==='united states';
        return `<div class="gt-place"><label class="gt-f">Country<input value="${e(p.country)}" onchange="GroveTeam.place(${i},'country',this.value,1)"></label>
          <label class="gt-f">${us?'State':'State or region'}${us?`<select onchange="GroveTeam.place(${i},'state',this.value)"><option value="">—</option>${S().US.map(x=>`<option ${p.state===x?'selected':''}>${x}</option>`).join('')}</select>`:`<input value="${e(p.state)}" oninput="GroveTeam.place(${i},'state',this.value)">`}</label>
          <label class="gt-f">City<input value="${e(p.city)}" oninput="GroveTeam.place(${i},'city',this.value)"></label>${places.length>1?`<button class="gt-x" aria-label="Remove this place" onclick="GroveTeam.placeDel(${i})">×</button>`:'<span></span>'}</div>`}).join('')+
        `<div><a onclick="GroveTeam.placeAdd()">+ Add another place</a></div>`)}
     ${sec('days','Days &amp; Dates',`<div class="gt-row"><label class="gt-f" style="max-width:220px">Number of shoot days<input inputmode="numeric" value="${days.length||''}" onchange="GroveTeam.dayCount(this.value)"></label></div>
        ${days.length?`<div class="gt-k">Shoot Dates</div><div class="gt-days gt-dfx">${days.map(d=>`<span><b>Day ${e(d.k)}</b>${GroveGo.fact(d.iso?e(fmt(d.iso)):'Set in the Calendar',GroveDates.cal(d.iso||''))}</span>`).join('')}</div>`:''}
        ${window.GroveShell&&GroveShell.isNYU()?`<div class="gt-k">NYU</div><div class="gt-row">${[['nyuCourse','Course / semester / year'],['nyuDir','Directing instructor'],['nyuWri','Writing instructor']].map(([k,t])=>`<label class="gt-f">${t}<input value="${e(st[k]||'')}" onchange="GroveTeam.set('${k}',this.value)"></label>`).join('')}</div>`:''}<div class="gt-k">Key Dates</div><div class="gt-row">${[['prep','Prep start'],...(window.GroveShell&&GroveShell.isNYU()?[['co','Equipment checkout'],['ret','Equipment return']]:[]),['lock','Picture lock'],['deliv','Delivery']].map(([k,t])=>`<label class="gt-f">${t}${k==='lock'&&window.GrovePost&&GrovePost.lockIso(H)?`<span class="gt-kl"><b>${e(new Date(GrovePost.lockIso(H)+'T12:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}))}</b><a onclick="GroveShell.tool('postsch','Timeline')">Post Schedule</a></span>`:`<input type="date" data-kd="${k}" aria-label="${t}" value="${e(kd[k]||'')}" onchange="GroveTeam.keyDate('${k}',this.value)">`}</label>`).join('')}</div>
        <div class="gt-bh"><span class="gt-k">Deadlines</span>${GroveGo.fact('+ Add a deadline',{t:'sched',p:'Schedule',f:cal.start?'.calside button.btn.sm|+ Deadline':'.calset input[type=date]',o:{schTab:'Calendar',calSel:null},title:'Schedule · Calendar'},'gt-r')}</div>
        <div class="gt-days gt-dfx">${(cal.deadlines||[]).filter(x=>x.name).map(x=>{const w=GroveDates.deadline(x,H);return `<span><b>${e(x.name)}</b>${GroveGo.fact(w?'Due '+e(fmt(w)):'Set in the Calendar',{t:'sched',p:'Schedule',f:'.dlrow input|'+x.name,o:{schTab:'Calendar',calSel:null},title:'Schedule · Calendar'})}</span>`}).join('')}</div>`)}
     ${sec('script','Script Draft',sd&&sd.kind==='fd'?`<div class="gt-linked"><div><b>Imported · ${e(sd.title||sd.file||'Script')}</b><div>${e([sd.file,sd.at?'imported '+new Date(sd.at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):''].filter(Boolean).join(' · '))}</div></div>
        <button class="gt-wb" onclick="GroveTeam.importFd()">Import A New Draft</button><button class="gt-lk gt-u" onclick="GroveTeam.unlink(this)">Unlink</button></div>
        <label class="gt-f" style="max-width:520px;margin-top:12px">Switch to a Script Desk script<select id="gtSd" onchange="GroveTeam.link(this.value)"><option value="">Choose a script…</option></select></label><div class="gt-note" id="gtSdN"></div>`:
        sd?`<div class="gt-linked"><div><b>Script Desk · ${e(sd.title||'Untitled')}</b><div>${e([sd.draft,sd.at?'updated '+new Date(sd.at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):''].filter(Boolean).join(' · '))}</div></div>
        <a class="gt-wb" style="color:#111;font-weight:700" href="https://clementine-films.github.io/script-desk/" target="_blank" rel="noopener">Open in Script Desk</a><button class="gt-lk gt-u" onclick="GroveTeam.unlink(this)">Unlink</button></div>
        <div class="gt-row" style="margin-top:12px"><button class="gt-wb" onclick="GroveTeam.importFd()">Import a Final Draft file or PDF instead</button></div>`:
        `<label class="gt-f" style="max-width:520px">Link from Script Desk<select id="gtSd" onchange="GroveTeam.link(this.value)"><option value="">Choose a script…</option></select></label><div class="gt-note" id="gtSdN"></div>
        <div class="gt-row" style="margin-top:12px;align-items:center"><span class="gt-note" style="margin:0">or</span><button class="gt-wb" onclick="GroveTeam.importFd()">Import a Final Draft file (.fdx) or PDF</button></div>`)}
     ${sec('shotplot','Shot Plot',spSec())}
     ${sec('stages','Stages',D().STAGES.map(([k,n])=>{const s=(H.doc.stages||{})[k]||'off';const b=(v,l,c)=>`<button class="${s===v?c:''}" aria-pressed="${s===v}" onclick="GroveTeam.stage('${k}','${v}')">${l}</button>`;
        return `<div class="gt-stg"><b>${e(n)}</b><span class="gsw" role="group" aria-label="${e(n)} status">${b('off','Not started','on-n')}${b('on','Active','on-a')}${b('done','Done','on-d')}</span></div>`}).join(''))}
     <section class="gt-box" id="gs_arch"><div class="gt-bh"><h2>Archive or Delete</h2></div>
      ${creator?`<div><span class="gt-tag gt-b">Creator</span> You created this production. Archiving or deleting applies to everyone on it.</div>
        <div class="gt-row"><button class="gt-wb" onclick="GroveTeam.archive()">${H.doc.arch?'Bring back for everyone':'Archive for everyone'}</button><button class="gt-rd" id="gtDel" onclick="GroveTeam.del()">Delete for everyone</button></div>`:
        `<div><span class="gt-tag">Owner</span> ${e(cName)} created this production. These only affect you.</div>
        <div class="gt-row"><button class="gt-wb" onclick="GroveTeam.hide()">Hide from my Home</button><button class="gt-rd" id="gtDel" onclick="GroveTeam.leave()">Leave production</button></div>`}</section>
    </div></div>`);
    if(!sd||sd.kind==='fd')fillScripts();fillPlots()}
  // ---- Shot Plot plans linked to this production (agreed Dec 4, Part 5; built Dec 11). Linking only lets the
  // plan's setup diagrams reach this production; nothing is attached until someone picks it on a Light ID or shot.
  /* who can open a linked plan (Q17): the plan's owner says which productions may, and the database rules check that against the
     production's own list of plans and each person's Sequencer access. A personal plan: users/{owner}/shotplot-link/{plan} {grove:[ids]},
     beside the plan, so saving the plan never touches it. A team plan: projects/{p}.grove, which only an Owner of it can write.
     Kept right whenever the person who linked it opens the production */
  async function spLet(h,x,on){const u=CFAccount.user(),FV=firebase.firestore.FieldValue;if(!u||!x||x.by!==u.uid)return;const v=on?FV.arrayUnion(h.id):FV.arrayRemove(h.id);
    try{if(!x.team){await CFAccount.collection('shotplot-link').doc(x.id).set({grove:v},{merge:true});return}
      const ref=DB().collection('projects').doc(String(x.id).replace(/^t_/,''));const s=await ref.get(),d=s.exists&&s.data();if(!d||!(d.owners||[]).includes(u.uid)||(d.grove||[]).includes(h.id)===on)return;await ref.update({grove:v})}catch(x){}}
  {let seen=null;GroveBoard.opened(()=>{const h=GroveBoard.handle();if(!h||seen===h||!h.doc)return;seen=h;const u=CFAccount.user();
      for(const x of ((h.doc.settings||{}).sp||[]).filter(x=>x&&x.id&&u&&x.by===u.uid)){if(x.team)spLet(h,x,true);else CFAccount.collection('shotplot-link').doc(x.id).get().then(s=>{if(!s.exists||!((s.data()||{}).grove||[]).includes(h.id))spLet(h,x,true)}).catch(()=>{})}})}
  const spLinks=()=>((H.doc.settings||{}).sp||[]).filter(x=>x&&x.id);
  function spSec(){const L=spLinks();
    return `${L.map(x=>`<div class="gt-linked"><div><b>${e(x.title||'Untitled plan')}</b><div>${e([x.team?'Team project':'Your plan',x.by&&x.by!==CFAccount.user().uid?'linked by '+nameOf((H.doc.members||{})[x.by]||{}):'',x.at?'linked '+new Date(x.at).toLocaleDateString('en-US',{month:'short',day:'numeric'}):''].filter(Boolean).join(' · '))}</div></div>
      <a class="gt-wb" style="color:#111;font-weight:700" href="${e(GroveSPD.href({key:x.id}))}" onclick="return GroveSPD.link(event,'${e(x.id)}')" target="_blank" rel="noopener">Open In Shot Plot</a><button class="gt-lk gt-u" onclick="GroveTeam.spUnlink('${e(x.id)}')">Unlink</button></div>`).join('')}
      <label class="gt-f" style="max-width:520px${L.length?';margin-top:12px':''}">${L.length?'Link another plan':'Link a Shot Plot plan'}<select id="gtSp" onchange="GroveTeam.spLink(this.value)"><option value="">Choose a plan…</option></select></label><div class="gt-note" id="gtSpN"></div>`}
  async function plotList(){const u=CFAccount.user();if(!u)return [];const out=[];
    try{const q=await CFAccount.collection('shotplot').get();q.docs.forEach(d=>{const v=d.data();if(v&&typeof v.json==='string')out.push({id:d.id,title:v.title||'Untitled',up:v.updated||0})})}catch(x){}
    try{const q=await DB().collection('projects').where('memberIds','array-contains',u.uid).get();q.docs.forEach(d=>{const v=d.data();const m=(v.members||{})[u.uid]||{};if((v.owners||[]).includes(u.uid)||(m.sp&&m.sp!=='n'))out.push({id:'t_'+d.id,title:v.title||'Untitled',team:true,up:(v.updated&&v.updated.toMillis)?v.updated.toMillis():0})})}catch(x){}
    return out.sort((a,b)=>(b.up||0)-(a.up||0))}
  async function fillPlots(){const sel=$('gtSp');if(!sel)return;const have=new Set(spLinks().map(x=>x.id));const L=(await plotList()).filter(x=>!have.has(x.id));
    if(!$('gtSp'))return;sel.innerHTML='<option value="">Choose a plan…</option>'+L.map(x=>`<option value="${e(x.id)}">${e(x.title)}${x.team?' · team project':''}</option>`).join('');
    if(!L.length)$('gtSpN').textContent=have.size?'Every plan in your account is linked.':'No plans in your Shot Plot account yet.'}
  async function spLink(id){if(!id||!H.isOwner())return;const x=(await plotList()).find(p=>p.id===id);if(!x)return;
    const L=spLinks().concat([{id:x.id,title:x.title,team:!!x.team,by:CFAccount.user().uid,at:Date.now()}]);const st=Object.assign({},H.doc.settings||{},{sp:L});H.doc.settings=st;await H.update({settings:st});spLet(H,L[L.length-1],true);
    flash('Linked. Save the plan in Shot Plot to bring in its diagrams.');drawSettings()}
  async function spUnlink(id){if(!H.isOwner())return;const was=spLinks().find(x=>x.id===id);const L=spLinks().filter(x=>x.id!==id);const st=Object.assign({},H.doc.settings||{},{sp:L});H.doc.settings=st;await H.update({settings:st});spLet(H,was,false);drawSettings()}
  async function fillScripts(){const sel=$('gtSd');if(!sel)return;try{const L=await GroveSD.scripts();
      if(!$('gtSd'))return;sel.innerHTML='<option value="">Choose a script…</option>'+L.map(m=>`<option value="${e(m.id)}">${e(m.title||'Untitled')}${m.draft?' · '+e(m.draft):''}</option>`).join('');
      if(!L.length)$('gtSdN').textContent='No scripts in your Script Desk account yet.'}catch(x){}}
  const linkSd=()=>{const r=H.get('link');return r&&r.d&&r.d.sd||null};
  // records the Schedule keeps: days, the board, its settings (with the calendar)
  const B=['sched','seq'];
  function rec(id){const r=H.get(id);return r&&r.d?JSON.parse(JSON.stringify(r.d)):null}
  function schedRec(){return rec('sched')||{P:emptyState().P,RULES:[],SC:null,ECATS:null}}
  function calOf(){const P=schedRec().P||{};const c=P.cal||{};return Object.assign({start:'',week:[false,true,true,true,true,true,true],off:[],holidays:[],travel:[],events:[],deadlines:[]},c)}
  
  // the shoot days with their dates worked out the way the Schedule does
  function dayInfo(){return GroveDates.shootDays(H).map(d=>({k:d.k,iso:d.iso}))}
  const fmt=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})};
  function soon(fn){clearTimeout(saveT);saveT=setTimeout(fn,500)}
  function setField(k,v){if(k==='title'){H.doc.title=v;soon(()=>H.update({title:String(v).trim().slice(0,140)||'Untitled production'}))}
    else{const st=Object.assign({},H.doc.settings||{},{[k]:v});H.doc.settings=st;soon(()=>H.update({settings:st}))}}
  const plId=()=>'pl'+Math.random().toString(36).slice(2,9);// a location with no address keeps its city by this, so a city can be renamed
  function place(i,k,v,redraw){const P=JSON.parse(JSON.stringify(H.doc.places&&H.doc.places.length?H.doc.places:[{country:'United States',state:'',city:''}]));P.forEach(x=>{if(!x.id)x.id=plId()});P[i][k]=v;if(k==='country')P[i].state='';H.doc.places=P;soon(()=>H.update({places:P}));if(redraw)drawSettings()}
  function placeAdd(){const P=(H.doc.places||[]).slice();if(!P.length)P.push({id:plId(),country:'United States',state:'',city:''});P.push({id:plId(),country:'United States',state:'',city:''});H.doc.places=P;H.update({places:P});drawSettings()}
  function placeDel(i){const P=(H.doc.places||[]).slice();P.splice(i,1);H.doc.places=P;H.update({places:P});drawSettings()}
  // the number of shoot days: adding puts empty days at the end; removing takes days off the end, their scenes go back to unscheduled
  function dayCount(v){const n=Math.max(0,Math.min(200,parseInt(v,10)||0));const have=H.all('day').map(r=>r.d.k).sort((a,b)=>+a-+b);
    const board=rec('board')||{BOARD:{},BONE:[]};board.BOARD=board.BOARD||{};board.BONE=board.BONE||[];
    let k=have.length?Math.max(...have.map(Number)):0;
    while(have.length<n){k++;H.put('day~'+k,{t:'day',ar:'base',w:B,d:{k,s:{date:'',call:420,sunset:1020,crew:null}}});board.BOARD[k]=freshDay();have.push(k)}
    while(have.length>n){const d=have.pop();(board.BOARD[d]||[]).forEach(r=>{if(r.t==='STRIP')board.BONE.push(r.sc)});delete board.BOARD[d];H.remove('day~'+encodeURIComponent(String(d)).replace(/\./g,'%2E'))}
    H.put('board',{t:'board',ar:'base',w:B,d:board});const st=Object.assign({},H.doc.settings||{},{days:n||null});H.update({settings:st});setTimeout(drawSettings,30)}
  function keyDate(k,v){const st=Object.assign({},H.doc.settings||{});st.keyDates=Object.assign({},st.keyDates||{},{[k]:v});H.update({settings:st})}
  // asks once: every scene becomes a plain Grove scene (rec 53)
  function unlink(b){if(b&&!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirm: Unlink Script';setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;b.textContent='Unlink'}},5000);return}GroveBoard.sdUnlink(H);setTimeout(drawSettings,30)}
  async function importFd(){const r=await GroveScript.pick(H);if(r)setTimeout(drawSettings,60)}
  async function link(id){if(!id)return;const cur=linkSd();if(cur&&cur.kind==='fd'&&!(await GroveScript.ask('<h3>Switch To Script Desk?</h3><p>This Script Desk script replaces the imported file. Scenes, schedule and shots stay; scenes are updated from Script Desk.</p>','Switch','Cancel'))){const s=$('gtSd');if(s)s.value='';return}const n=$('gtSdN');if(n)n.textContent='Linking…';try{let D=null;if(H.all('scene').length&&!(cur&&cur.id===id)){const L=await GroveSD.fetchLink(id);const was=cur&&cur.kind!=='fd'?{was:cur.id}:{};D=await GroveDraft.review(H,L.o,{title:[L.o.title,L.o.draft].filter(Boolean).join(' · '),sd:Object.assign({id,title:L.o.title||'',draft:L.o.draft||'',by:CFAccount.user().uid},was)});if(!D){drawSettings();return}D.L=L}await GroveBoard.sdLink(H,id,D)}catch(x){if(n)n.textContent='That script couldn’t be loaded. Open it in Script Desk, then try again.';return}drawSettings()}
  async function stage(k,v){await H.setStage(k,v);drawSettings()}
  async function archive(){await D().archive(H.id,!H.doc.arch);if(!H.doc.arch)S().home();else drawSettings()}
  let armed=0;function arm(id,t){if(Date.now()-armed<4000){armed=0;return true}armed=Date.now();const b=$(id);if(b)b.textContent=t;return false}
  async function del(){if(!arm('gtDel','Click again to delete for everyone'))return;await D().removeProduction(H.id);S().home()}
  async function leaveProd(){if(!arm('gtDel','Click again to leave'))return;await D().removeProduction(H.id);S().home()}
  async function hideMe(){await D().archive(H.id,true);S().home()}

  // =====================================================================
  // Members & access
  function members(){enter(()=>{view='members';drawMembers()})}
  function listenAll(){stopListen();const P=PR();const own=H.isOwner();const canInv=own||(mine()||[]).length;
    const dq=own?P.collection('docs'):P.collection('docs').where('see','array-contains',me());
    unDocs=dq.onSnapshot(s=>{docs=s.docs.map(d=>Object.assign({id:d.id},d.data()));if(own&&planChk!==P.path&&docs.some(d=>d.kind==='tp')){planChk=P.path;setTimeout(()=>changed(H),1500)}redraw()},()=>{docs=[]});
    if(canInv)unInv=(own?P.collection('invites'):P.collection('invites').where('by','==',me())).onSnapshot(s=>{invites=s.docs.map(d=>Object.assign({id:d.id},d.data()));redraw()},()=>{invites=[]});
    if(own)unReq=P.collection('requests').onSnapshot(s=>{requests=s.docs.map(d=>Object.assign({id:d.id},d.data()));redraw()},()=>{requests=[]});
    watchFor=H}
  function stopListen(){[unDocs,unInv,unReq].forEach(u=>{if(u)try{u()}catch(x){}});unDocs=unInv=unReq=null;docs=[];invites=[];requests=[];watchFor=null}
  const keep=fn=>window.GroveKeep?GroveKeep.around(fn):fn();
  function redraw(){if(window.GroveKeep&&GroveKeep.pressed()){GroveKeep.free(redraw);return}if(!H||$('gShell').hidden)return;if(view==='hub'){if(S().handle()===H&&S().view()==='hub'&&!$('gPrompt'))keep(()=>S().hub());return}const a=document.activeElement;if(a&&a.closest&&a.closest('.gt')&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'))return;
    if(S().view()!=='team')return;keep(()=>{if(view==='members')drawMembers();else if(view==='person')drawPerson();else if(view==='settings')drawSettings();else if(view==='doc')drawDoc()})}
  const roleNames=()=>{const set=new Set(D().ROLES);Object.keys(H.doc.roles||{}).forEach(r=>set.add(r));return [...set]};
  function drawMembers(){const own=H.isOwner(),creator=H.isCreator();const P=people();const open=invites.filter(i=>i.status==='open'&&i.exp>Date.now());
    const tableRoles=[...new Set(P.filter(m=>!isOwnerU(m.u)&&m.b!==false&&m.r).map(m=>m.r).concat(Object.keys(H.doc.roles||{})))].filter(r=>!OWNER_ROLES.includes(r));
    const lvSel=(val,on,dis,opts)=>`<select class="gt-lv" ${dis?'disabled':''} onchange="${on}">${(opts||LV).map(([k,n])=>`<option value="${k}" ${val===k?'selected':''}>${n}</option>`).join('')}</select>`;
    const roleRows=()=>{let h='';for(const [sk,sn] of D().STAGES.concat([['hat','Above all stages']])){const T=D().TOOLS.filter(t=>sk==='hat'?!t.stages.length:home_(t)===sk);if(!T.length)continue;
        h+=`<tr class="gt-sg"><td colspan="${tableRoles.length+1}">${e(sn.toUpperCase())}</td></tr>`+T.map(t=>`<tr><td>${e(t.name)}</td>${tableRoles.map(r=>`<td>${lvSel(roleAccess(r).a[t.id]||'n',`GroveTeam.roleSet('${e(r)}','a','${t.id}',this.value)`,!own)}</td>`).join('')}</tr>`).join('')}
      h+=`<tr class="gt-sg gt-sens"><td colspan="${tableRoles.length+1}">Sensitive</td></tr>`+D().SENS.map(([k,n])=>`<tr><td>${e(n)}</td>${tableRoles.map(r=>`<td>${lvSel(roleAccess(r).s[k]||'n',`GroveTeam.roleSet('${e(r)}','s','${k}',this.value)`,!own)}</td>`).join('')}</tr>`).join('');return h};
    frame([['Members & Access']],`<h1>Members &amp; Access</h1>
     <section class="gt-box"><div class="gt-row"><label class="gt-f gt-pkw" style="flex:3">Invite<input id="gtE" type="text" autocomplete="off" spellcheck="false" placeholder="A name from People, or an email" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="gtPk" oninput="GroveTeam.pk(this)" onfocus="GroveTeam.pk(this)" onblur="setTimeout(()=>GroveTeam.pkClose(),150)" onkeydown="GroveTeam.pkKey(event)"><div id="gtPk" class="gt-pk" role="listbox" hidden></div></label>
       <label class="gt-f" style="flex:0 0 auto;min-width:0">Role<select id="gtR">${roleNames().filter(r=>own||!OWNER_ROLES.includes(r)).map(r=>`<option ${r==='Other'?'selected':''}>${e(r)}</option>`).join('')}</select></label>
       <button class="gt-go" onclick="GroveTeam.invite('mail')">Invite</button><button class="gt-wb" onclick="GroveTeam.invite('copy')">Copy invite link</button></div>
       <div class="gt-note" id="gtIN">${own?'':'Your invites give access only to what you own.'}</div></section>
     ${requests.length?`<section class="gt-box"><div class="gt-bh"><h2>Asking To Join</h2></div>${requests.map(q=>{const inv=invites.find(i=>i.id===q.inv)||{};return `<div class="gt-lr"><div class="gt-gr"><div class="gt-nm">${e(q.name?q.name+' · ':'')}${e(q.email)}</div><div class="gt-note">Opened the invite sent to ${e(inv.email||'someone else')}${inv.r?' · '+e(inv.r):''}</div></div><button class="gt-go" onclick="GroveTeam.letIn('${e(q.id)}')">Let in</button><button class="gt-wb" onclick="GroveTeam.decline('${e(q.id)}')">Decline</button></div>`}).join('')}</section>`:''}
     ${open.length?`<section class="gt-box"><div class="gt-bh"><h2>Invited, Not Joined Yet</h2></div>${open.sort((a,b)=>b.at-a.at).map(i=>`<div class="gt-lr"><div class="gt-gr">${e(i.email)} · ${e(i.r||'Shared documents')} · expires ${new Date(i.exp).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</div><button class="gt-lk" onclick="GroveTeam.copyInv('${e(i.id)}')">Copy link</button><button class="gt-lk gt-u" onclick="GroveTeam.cancelInv('${e(i.id)}')">Cancel</button></div>`).join('')}</section>`:''}
     <section class="gt-box"><div class="gt-bh"><h2>Members</h2></div><div>${P.map(m=>{const ow=isOwnerU(m.u),cr=m.u===H.doc.creator,self=m.u===me();const mayEdit=own||(!ow&&(mine()||[]).length);
        const sum=ow?'<b>Owner</b>':m.b===false?'<span class="gt-note">Single documents only</span>':own?lvSel(topLevel(m),`GroveTeam.level('${m.u}',this.value)`,false,LV.slice(0,4).concat([['O','Owner']])):`<b>${LVN(topLevel(m))}</b>`;
        return `<div class="gt-lr"><span class="gt-av">${e(ini(nameOf(m)))}</span><div class="gt-gr"><div class="gt-nm">${mayEdit&&!ow?`<button onclick="GroveTeam.person('${m.u}')">${e(nameOf(m))}</button>`:e(nameOf(m))}${self?' (you)':''} ${cr?'<span class="gt-tag gt-b">Creator</span>':ow?'<span class="gt-tag">Owner</span>':''}</div><div>${e(m.r||'')}</div></div>
          <div style="min-width:130px">${sum}</div><div style="min-width:120px">${!ow&&custom(m)&&mayEdit?`<a onclick="GroveTeam.person('${m.u}')">Custom access</a>`:creator&&ow&&!cr?`<a onclick="GroveTeam.passCreator('${m.u}')">Pass Creator role</a>`:''}</div>
          <div style="min-width:60px;text-align:right">${own&&!cr&&!self?`<button class="gt-lk gt-u" id="gtRm_${m.u}" onclick="GroveTeam.remove('${m.u}')">Remove</button>`:''}</div></div>`}).join('')}</div></section>
     ${own&&tableRoles.length?`<section class="gt-box"><div class="gt-bh"><h2>Access By Role</h2><small>Change one person under People</small><a class="gt-r" onclick="GroveTeam.addRole()">+ Add a role</a></div>
       <div style="overflow-x:auto"><table class="gt-ac"><thead><tr><th></th>${tableRoles.map(r=>`<th>${e(r)}</th>`).join('')}</tr></thead><tbody>${roleRows()}</tbody></table></div></section>`:own?`<section class="gt-box"><div class="gt-bh"><h2>Access By Role</h2><a class="gt-r" onclick="GroveTeam.addRole()">+ Add a role</a></div><div class="gt-note">No roles yet.</div></section>`:''}
     ${docsBox(null)}`)}
  function docsBox(uid){const L=docs.filter(d=>(d.see||[]).length&&(!uid||(d.see||[]).includes(uid)));const canShare=H.isOwner()||may('sched');
    const rows=[];for(const d of L)for(const u of (d.see||[])){if(uid&&u!==uid)continue;const m=(H.doc.members||{})[u];if(!m)continue;
      const lv=(d.ed||[]).includes(u)?'e':(d.cm||[]).includes(u)?'c':'v';rows.push(`<div class="gt-lr"><b class="gt-gr">${e(d.title||'Document')}</b><span style="flex:1">${uid?`Open to ${e(nameOf(m))} only`:e(nameOf(m))+(m.r?' · '+e(m.r):'')}</span>
        <select class="gt-lv" ${canShare?'':'disabled'} onchange="GroveTeam.docLevel('${e(d.id)}','${u}',this.value)">${[['v','View'],['c','Comment'],['n','None']].map(([k,n])=>`<option value="${k}" ${lv===k?'selected':''}>${n}</option>`).join('')}</select></div>`)}
    for(const i of invites.filter(i=>i.status==='open'&&i.exp>Date.now()&&!uid))for(const id of (i.dv||[]).concat(i.dc||[])){const d=docs.find(x=>x.id===id);rows.push(`<div class="gt-lr"><b class="gt-gr">${e(d?d.title:'Document')}</b><span style="flex:1">${e(i.email)} (invited)</span><span class="gt-note">${(i.dc||[]).includes(id)?'Comment':'View'}</span></div>`)}
    return `<section class="gt-box"><div class="gt-bh"><h2>Single Documents</h2>${canShare?`<a class="gt-r" onclick="GroveTeam.shareDoc(${uid?`'${uid}'`:''})">+ Share one document</a>`:''}</div><div>${rows.join('')||'<div class="gt-note">Nothing shared on its own yet.</div>'}</div></section>`}

  // a whole role changes: everyone with that role who still has the role's setting follows it
  async function roleSet(r,kind,k,v){if(!H.isOwner())return;const old=roleAccess(r);const R=Object.assign({},H.doc.roles||{});const nr={owner:false,a:Object.assign({},old.a),s:Object.assign({},old.s)};
    nr[kind][k]=v;nr.a=clean(nr.a);nr.s=clean(nr.s);R[r]=nr;const patch={roles:R,updated:ts()};
    for(const m of people()){if(isOwnerU(m.u)||m.r!==r||m.b===false&&!Object.keys(m.a||{}).length)continue;const cur=(m[kind]||{})[k]||'n';if(cur!==((old[kind]||{})[k]||'n'))continue;
      const nm=Object.assign({},m);delete nm.u;nm[kind]=clean(Object.assign({},m[kind]||{},{[k]:v}));derive(nm);patch['members.'+m.u]=nm}
    H.doc.roles=R;try{await PR().update(patch)}catch(x){flash('That change didn’t go through. Check your connection.')}}
  function addRole(){const box=document.createElement('div');box.className='gtm';box.innerHTML=`<div class="gt-mb" style="width:460px"><div class="gt-mh"><h2>Add A Role</h2><button class="gt-x" aria-label="Close" onclick="this.closest('.gtm').remove()">×</button></div>
      <label class="gt-k" for="gtNR">Role name</label><input id="gtNR" autocomplete="off"><div class="gt-foot"><button class="gt-go" id="gtNRgo">Add</button><button class="gt-wb" onclick="this.closest('.gtm').remove()">Cancel</button></div></div>`;
    document.body.appendChild(box);const go=async()=>{const n=$('gtNR').value.trim().slice(0,40);if(!n)return;box.remove();const R=Object.assign({},H.doc.roles||{});if(!R[n]){const d=D().roleDefaults(n);R[n]={owner:false,a:d.a,s:d.s}}H.doc.roles=R;await PR().update({roles:R,updated:ts()});drawMembers()};
    $('gtNRgo').onclick=go;$('gtNR').onkeydown=x=>{if(x.key==='Enter')go()};setTimeout(()=>$('gtNR').focus(),20)}
  // one person, every tool at once (or Owner of the whole production)
  async function level(uid,v){const m=Object.assign({},(H.doc.members||{})[uid]);if(!m||!H.isOwner())return;
    if(v==='O'){m.a={};m.s={};derive(m);m.b=true;await PR().update({['members.'+uid]:m,owners:FV().arrayUnion(uid),updated:ts()});return}
    const a={};if(v!=='n')toolKeys().forEach(k=>a[k]=v);m.a=a;derive(m);await writeMember(uid,m)}
  async function remove(uid){if(!arm('gtRm_'+uid,'Click again'))return;try{await PR().update({['members.'+uid]:FV().delete(),memberIds:FV().arrayRemove(uid),owners:FV().arrayRemove(uid),updated:ts()})}catch(x){flash('That change didn’t go through.')}
    if(view==='person')drawMembers(),view='members'}
  function passCreator(uid){const m=(H.doc.members||{})[uid];if(!m)return;const n=nameOf(m);const first=n.split(' ')[0];const box=document.createElement('div');box.className='gtm';
    box.innerHTML=`<div class="gt-mb" style="width:560px"><div class="gt-mh"><h2>Make ${e(n)} the creator?</h2><button class="gt-x" aria-label="Close" onclick="this.closest('.gtm').remove()">×</button></div>
      <p style="margin:0">${e(first)} will be the only one who can archive or delete ${e(H.doc.title)} for everyone. You stay an owner.</p>
      <div class="gt-foot"><button class="gt-go" id="gtPC">Make ${e(first)} the creator</button><button class="gt-wb" onclick="this.closest('.gtm').remove()">Cancel</button></div></div>`;
    document.body.appendChild(box);$('gtPC').onclick=async()=>{box.remove();try{if(window.GroveFestLib&&GroveFestLib.handover)await GroveFestLib.handover(H);await PR().update({creator:uid,updated:ts()})}catch(x){flash('That change didn’t go through.')}}}

  // ---------- one person's access
  function person(uid){enter(()=>{view='person';who=uid;drawPerson()})}
  function drawPerson(){const m=(H.doc.members||{})[who];if(!m){view='members';drawMembers();return}const own=H.isOwner();const R=roleAccess(m.r);const ow=isOwnerU(who);
    const sel=(kind,k)=>{const v=(m[kind]||{})[k]||'n';const rv=(R[kind]||{})[k]||'n';const dis=ow||!may(k);
      return `<select class="gt-lv" ${dis?'disabled':''} aria-label="${e(k)}" onchange="GroveTeam.personSet('${kind}','${k}',this.value)">${LV.map(([a,n])=>`<option value="${a}" ${v===a?'selected':''}>${n}</option>`).join('')}</select>${!ow&&v!==rv?'<span class="gt-tag gt-ch">Changed</span>':''}`};
    const changed=toolKeys().filter(k=>((m.a||{})[k]||'n')!==(R.a[k]||'n')).length+sensKeys().filter(k=>((m.s||{})[k]||'n')!==(R.s[k]||'n')).length;
    let grid='';for(const [sk,sn] of D().STAGES.concat([['hat','Above all stages']])){const T=D().TOOLS.filter(t=>sk==='hat'?!t.stages.length:home_(t)===sk);if(!T.length)continue;
      grid+=`<div class="gt-sg">${e(sn.toUpperCase())}</div>`+T.map(t=>`<div class="gt-cell"><span class="gt-n">${e(t.name)}</span>${sel('a',t.id)}</div>`).join('')}
    const first=nameOf(m).split(' ')[0];
    frame([['Members & Access','GroveTeam.members()'],[nameOf(m)]],`<div style="max-width:980px;margin:0 auto">
      <a class="gt-back" onclick="GroveTeam.members()">← Members &amp; Access</a>
      <div class="gt-row" style="margin:14px 0 18px;align-items:center"><span class="gt-av" style="width:46px;height:46px;font-size:18px">${e(ini(nameOf(m)))}</span><div style="flex:1"><h1 style="margin:0">${e(nameOf(m))}</h1><div>${e(m.e||'')}</div></div>
        <label class="gt-f" style="flex:0 0 240px">Role<select ${own&&!ow?'':'disabled'} onchange="GroveTeam.personRole(this.value)">${roleNames().filter(r=>!OWNER_ROLES.includes(r)||r===m.r).map(r=>`<option ${m.r===r?'selected':''}>${e(r)}</option>`).join('')}${roleNames().includes(m.r)?'':`<option selected>${e(m.r)}</option>`}</select></label></div>
      ${ow?`<section class="gt-box"><div class="gt-bh"><h2>Owner</h2></div><div>${e(first)} is an owner of this production and can see and change everything.</div></section>`:`
      <section class="gt-box"><div class="gt-bh"><h2>Tools</h2>${changed?`<small>${changed} changed for ${e(first)} only.</small>`:''}${own&&changed?`<a class="gt-r" onclick="GroveTeam.backToRole()">Back to role access</a>`:''}</div><div class="gt-grid2">${grid}</div></section>
      <section class="gt-box"><div class="gt-bh"><h2>Sensitive</h2></div><div class="gt-grid2">${D().SENS.map(([k,n])=>`<div class="gt-cell"><span class="gt-n">${e(n)}</span>${sel('s',k)}</div>`).join('')}</div></section>`}
      ${docsBox(who)}
      ${own&&who!==H.doc.creator&&who!==me()?`<button class="gt-wb" id="gtRm_${who}" onclick="GroveTeam.remove('${who}')">Remove from production</button>`:''}</div>`)}
  async function personSet(kind,k,v){const m=JSON.parse(JSON.stringify((H.doc.members||{})[who]));if(!m||!may(k))return;m[kind]=clean(Object.assign({},m[kind]||{},{[k]:v}));derive(m);
    if(m.b===false&&!Object.keys(m.a).length)m.b=false;await writeMember(who,m)}
  async function personRole(r){const m=JSON.parse(JSON.stringify((H.doc.members||{})[who]));const R=roleAccess(r);m.r=r;m.a=clean(R.a);m.s=clean(R.s);derive(m);await writeMember(who,m)}
  async function backToRole(){const m=JSON.parse(JSON.stringify((H.doc.members||{})[who]));const R=roleAccess(m.r);m.a=clean(R.a);m.s=clean(R.s);derive(m);await writeMember(who,m)}

  // ---------- invites
  function token(){const a=new Uint8Array(16);crypto.getRandomValues(a);return [...a].map(x=>x.toString(16).padStart(2,'0')).join('')}
  const linkOf=t=>location.origin+location.pathname+'?join='+H.id+'.'+t;
  function accessForInvite(r){const R=roleAccess(r);if(R.owner&&H.isOwner())return {own:true,a:{},s:{},b:true,ed:[],ow:[]};
    let a=clean(R.a),s=clean(R.s);const M=mine();if(M){a=Object.fromEntries(Object.entries(a).filter(([k])=>M.includes(k)));s=Object.fromEntries(Object.entries(s).filter(([k])=>M.includes(k)))}
    const m=derive({a,s});return {own:false,a,s,b:m.b,ed:m.ed,ow:m.ow}}
  async function makeInvite(email,r,docsGrant){const t=token();const me_=CFAccount.user();const acc=docsGrant?{own:false,a:{},s:{},b:false,ed:[],ow:[]}:accessForInvite(r);
    const inv=Object.assign({by:me(),byName:me_.displayName||me_.email||'',byEmail:String(me_.email||'').toLowerCase(),pname:H.doc.title||'',email:String(email).trim().toLowerCase(),r:docsGrant?'Shared documents':r,status:'open',at:Date.now(),exp:Date.now()+14*864e5},acc,docsGrant||{});
    await PR().collection('invites').doc(t).set(inv);return t}
  // 1.8 home 11: invite someone from People (their email is People's), or type any email (an advisor isn't crew)
  let pkL=[],pkHi=0;
  function pkRows(q){let R=[];try{R=window.GrovePeople&&GrovePeople.contacts?GrovePeople.contacts():[]}catch(x){}const M=people().map(m=>(m.e||'').toLowerCase());q=String(q||'').trim().toLowerCase();
    return R.filter(r=>r.email&&!M.includes(r.email.toLowerCase())&&(!q||(r.n+' '+r.email+' '+r.a).toLowerCase().includes(q))).slice(0,8)}
  function pkDraw(i){const B=$('gtPk');if(!B)return;{const h=H;try{if(h&&h.sensCan&&h.sensCan('contact','v')&&!(h._sensOn||{}).contact)h.sensLoad('contact').then(()=>{if(document.activeElement===i)pkDraw(i)})}catch(x){}}pkL=pkRows(i.value);pkHi=Math.min(pkHi,Math.max(0,pkL.length-1));if(!pkL.length||/@/.test(i.value)&&!pkL.some(r=>r.email.toLowerCase().startsWith(i.value.trim().toLowerCase()))){B.hidden=true;i.setAttribute('aria-expanded','false');return}
    B.innerHTML=pkL.map((r,n)=>`<div class="o${n===pkHi?' hi':''}" role="option" aria-selected="${n===pkHi}" onmousedown="event.preventDefault();GroveTeam.pkTake(${n})"><b>${e(r.n)}</b><span>${e(r.a||r.g||'')}</span><span>${e(r.email)}</span></div>`).join('');B.hidden=false;i.setAttribute('aria-expanded','true')}
  function pkClose(){const B=$('gtPk');if(B)B.hidden=true;const i=$('gtE');if(i)i.setAttribute('aria-expanded','false')}
  function pkTake(n){const r=pkL[n];const i=$('gtE');if(!r||!i)return;i.value=r.email;const R=$('gtR');if(R){const t=String(r.a||'').toLowerCase();const o=[...R.options].find(o=>o.value.toLowerCase()===t||t.split(' · ').pop()===o.value.toLowerCase());if(o)R.value=o.value}pkClose();i.focus()}
  function pkKey(ev){const B=$('gtPk');const open=B&&!B.hidden;if(ev.key==='ArrowDown'&&open){ev.preventDefault();pkHi=Math.min(pkL.length-1,pkHi+1);pkDraw(ev.target)}else if(ev.key==='ArrowUp'&&open){ev.preventDefault();pkHi=Math.max(0,pkHi-1);pkDraw(ev.target)}
    else if(ev.key==='Escape'&&open){ev.preventDefault();pkClose()}else if(ev.key==='Enter'){ev.preventDefault();if(open&&pkL[pkHi])pkTake(pkHi);else invite('mail')}else if(ev.key==='Tab'&&open&&pkL[pkHi]&&ev.target.value.trim()&&!/@/.test(ev.target.value))pkTake(pkHi)}
  async function invite(how){const em=$('gtE').value.trim().toLowerCase();const r=$('gtR').value;const N=$('gtIN');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){N.innerHTML='<span class="gt-err">Type their email address first.</span>';$('gtE').focus();return}
    if(people().some(m=>(m.e||'').toLowerCase()===em)){N.innerHTML='<span class="gt-err">That person is already on this production.</span>';return}
    let t;try{t=await makeInvite(em,r)}catch(x){N.innerHTML='<span class="gt-err">The invite couldn’t be made. Check your connection.</span>';return}
    const url=linkOf(t);
    if(how==='copy'){try{await navigator.clipboard.writeText(url);N.innerHTML=`<span class="gt-ok">Invite link copied. Send it to ${e(em)}; it works for 14 days.</span>`}catch(x){N.innerHTML=`Invite link for ${e(em)}: <input readonly value="${e(url)}" style="width:100%" onclick="this.select()">`}}
    else{const me_=CFAccount.user();const sub=`${me_.displayName||'You'}’re invited to ${H.doc.title} on The Grove`;
      location.href=`mailto:${encodeURIComponent(em)}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(`${me_.displayName||''} invited you to ${H.doc.title} as ${r}.\n\nOpen this link and sign in with ${em}:\n${url}\n\nThe link works for 14 days.`)}`;
      N.innerHTML=`<span class="gt-ok">Invite made for ${e(em)}. Your email app opens with the link ready to send.</span>`}
    $('gtE').value=''}
  async function copyInv(id){try{await navigator.clipboard.writeText(linkOf(id))}catch(x){}flash('Invite link copied.')}
  async function cancelInv(id){try{await PR().collection('invites').doc(id).delete()}catch(x){}}
  async function letIn(uid){const q=requests.find(x=>x.id===uid);if(!q)return;const inv=invites.find(i=>i.id===q.inv);if(!inv){flash('That invite is gone. Send a new one.');return}
    const m={n:q.name||'',e:q.email,r:inv.r,a:inv.a||{},s:inv.s||{},b:!!inv.b,ed:inv.ed||[],ow:inv.ow||[],inv:q.inv};
    const patch={['members.'+uid]:m,memberIds:FV().arrayUnion(uid),updated:ts()};if(inv.own)patch.owners=FV().arrayUnion(uid);
    try{await PR().update(patch);for(const id of (inv.dv||[]).concat(inv.dc||[],inv.de||[]))await PR().collection('docs').doc(id).update({see:FV().arrayUnion(uid),...((inv.dc||[]).includes(id)?{cm:FV().arrayUnion(uid)}:{}),...((inv.de||[]).includes(id)?{ed:FV().arrayUnion(uid)}:{})}).catch(()=>{});
      await PR().collection('invites').doc(q.inv).update({status:'claimed',claimedBy:uid,claimedAt:Date.now()}).catch(()=>{});await PR().collection('requests').doc(uid).delete()}catch(x){flash('That didn’t go through. Check your connection.')}}
  async function decline(uid){try{await PR().collection('requests').doc(uid).delete()}catch(x){}}

  // ---------- single documents (a shoot day's Day Schedule, for now)
  
  // a pick is 'ds|<day>' (Day Schedule) or 'tm|<day>' (Travel map); a bare day is a Day Schedule
  const pk=x=>{x=String(x);return x.includes('|')?x:'ds|'+x};
  const docIdOf=x=>{const [kd,k]=pk(x).split('|');return (kd==='tm'?'tm_':kd==='tp'?'tp_':'ds_')+String(k).replace(/[^\w-]/g,'_')};
  function shareDoc(forUid,preset){ensure();H=S().handle();if(watchFor!==H)listenAll();const box=document.createElement('div');box.className='gtm';box.id='gtShare';
    const days=H.all('day').map(r=>r.d).filter(Boolean).sort((a,b)=>+a.k-+b.k);const st={pick:preset?pk(preset):null,chips:[],lv:'v'};
    if(forUid){const m=(H.doc.members||{})[forUid];if(m)st.chips.push({u:forUid,l:nameOf(m)})}
    const status=k=>{const d=docs.find(x=>x.id===docIdOf(k));return d&&d.status?' · '+d.status[0].toUpperCase()+d.status.slice(1):''};
    const maps=days.filter(d=>H.get('tmap~'+d.k));const plans=days.filter(d=>H.get('trv~'+d.k));
    const draw=()=>{const q=(($('gtSq')||{}).value||'').toLowerCase();const L=days.filter(d=>!q||('day schedule day '+d.k+' '+((d.s||{}).date||'')).toLowerCase().includes(q));
      box.innerHTML=`<div class="gt-mb"><div class="gt-mh"><h2>Share One Document</h2><button class="gt-x" aria-label="Close" data-a="x">×</button></div><div class="gt-cols">
        <div><input id="gtSq" placeholder="Find a document" aria-label="Find a document" value="${e(q)}"><div class="gt-g">SCHEDULE</div>${L.map(d=>`<div class="gt-dr ${st.pick==='ds|'+d.k?'on':''}" data-k="ds|${e(d.k)}"><input type="radio" name="gtDoc" ${st.pick==='ds|'+d.k?'checked':''} style="width:auto" aria-label="Day Schedule · Day ${e(d.k)}"><span>Day Schedule · Day ${e(d.k)}${status('ds|'+d.k)}</span></div>`).join('')||'<div class="gt-note" style="padding:8px 0">No shoot days yet.</div>'}
          ${(()=>{const M=maps.filter(d=>!q||('travel map day '+d.k+' '+((d.s||{}).date||'')).toLowerCase().includes(q));const TP=plans.filter(d=>!q||('travel plan day '+d.k+' '+((d.s||{}).date||'')).toLowerCase().includes(q));return M.length||TP.length?`<div class="gt-g">TRAVEL</div>${TP.map(d=>`<div class="gt-dr ${st.pick==='tp|'+d.k?'on':''}" data-k="tp|${e(d.k)}"><input type="radio" name="gtDoc" ${st.pick==='tp|'+d.k?'checked':''} style="width:auto" aria-label="Travel plan · Day ${e(d.k)}"><span>Travel plan · Day ${e(d.k)}${status('tp|'+d.k)}</span></div>`).join('')}${M.map(d=>`<div class="gt-dr ${st.pick==='tm|'+d.k?'on':''}" data-k="tm|${e(d.k)}"><input type="radio" name="gtDoc" ${st.pick==='tm|'+d.k?'checked':''} style="width:auto" aria-label="Travel map · Day ${e(d.k)}"><span>Travel map · Day ${e(d.k)}${status('tm|'+d.k)}</span></div>`).join('')}`:''})()}</div>
        <div><label class="gt-k" for="gtWith">With</label><input id="gtWith" autocomplete="off" placeholder="A person, a role, or an email"><div class="gt-sug" id="gtSug"></div>
          <div class="gt-chips">${st.chips.map((c,i)=>`<span class="gt-chip">${e(c.l)}<button data-rm="${i}" aria-label="Remove">×</button></span>`).join('')}</div>
          <label class="gt-k" for="gtLv">Access</label><select id="gtLv"><option value="v" ${st.lv==='v'?'selected':''}>View</option><option value="c" ${st.lv==='c'?'selected':''}>Comment</option></select>
          <p class="gt-note">They see this document only.</p><div class="gt-err" id="gtSErr"></div>
          <div class="gt-foot"><button class="gt-go" data-a="go">Share</button><button class="gt-wb" data-a="x">Cancel</button></div></div></div></div>`;
      const qi=$('gtSq');qi.oninput=()=>{const p=qi.selectionStart;draw();const n=$('gtSq');n.focus();n.setSelectionRange(p,p)};
      $('gtWith').oninput=sug;$('gtWith').onkeydown=x=>{if(x.key==='Enter'){x.preventDefault();const v=x.target.value.trim();if(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){addChip(v);}}};
      $('gtLv').onchange=x=>st.lv=x.target.value};
    const addChip=v=>{const em=v.toLowerCase();const m=people().find(p=>(p.e||'').toLowerCase()===em);st.chips.push(m?{u:m.u,l:nameOf(m)}:{email:em,l:em});draw();$('gtWith').focus()};
    const sug=()=>{const v=$('gtWith').value.trim().toLowerCase();const S=$('gtSug');if(!v){S.innerHTML='';return}
      const P=people().filter(m=>m.u!==me()&&(nameOf(m)+' '+(m.e||'')+' '+(m.r||'')).toLowerCase().includes(v)).slice(0,6);
      const R=[...new Set(people().map(m=>m.r).filter(Boolean))].filter(r=>r.toLowerCase().includes(v)).slice(0,4);
      S.innerHTML=P.map(m=>`<button data-u="${m.u}">${e(nameOf(m))} <span class="gt-note">${e(m.r||'')}</span></button>`).join('')+R.map(r=>`<button data-r="${e(r)}">Role: ${e(r)}</button>`).join('')+(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)?`<button data-em="${e(v)}">Invite ${e(v)}</button>`:'')};
    box.addEventListener('click',async x=>{const t=x.target;const a=t.closest('[data-a]');
      if(t===box||(a&&a.dataset.a==='x')){box.remove();return}
      const row=t.closest('.gt-dr');if(row){st.pick=row.dataset.k;draw();return}
      const rm=t.closest('[data-rm]');if(rm){st.chips.splice(+rm.dataset.rm,1);draw();return}
      const sb=t.closest('#gtSug button');if(sb){if(sb.dataset.u){const m=(H.doc.members||{})[sb.dataset.u];st.chips.push({u:sb.dataset.u,l:nameOf(m)})}else if(sb.dataset.r)st.chips.push({role:sb.dataset.r,l:'Role: '+sb.dataset.r});else addChip(sb.dataset.em);draw();return}
      if(a&&a.dataset.a==='go'){const err=$('gtSErr');if(st.pick==null){err.textContent='Pick a document.';return}if(!st.chips.length){err.textContent='Add who it’s for.';return}
        a.disabled=true;a.textContent='Sharing…';try{await doShare(st.pick,st.chips,st.lv);box.remove()}catch(y){console.warn(y);err.textContent='That didn’t go through. Check your connection.';a.disabled=false;a.textContent='Share'}}});
    document.body.appendChild(box);draw()}
  async function ensureDoc(x){const [kd,k]=pk(x).split('|');const id=docIdOf(x);const ref=PR().collection('docs').doc(id);let d=docs.find(y=>y.id===id);
    if(!d){try{const sn=await ref.get();if(sn.exists){d=Object.assign({id},sn.data());docs.push(d)}}catch(x){}}
    if(!d){const tm=kd==='tm',tp=kd==='tp';const html=tp?GroveTravel.docHTML(H,k):tm?GroveTMap.docHTML(H,k):GroveBoard.dayHTML(H,k);const o={ar:tm||tp?'call':'sched',cl:false,kind:kd,day:String(k),title:(tp?'Travel plan':tm?'Travel map':'Day Schedule')+' · Day '+k,status:tm||tp?'':'draft',html,see:[],cm:[],ed:[],own:[],by:me(),at:Date.now(),up:Date.now()};
      await ref.set(o);d=Object.assign({id},o);docs.push(d)}return id}
  async function doShare(k,chips,lv){const id=await ensureDoc(k);const ref=PR().collection('docs').doc(id);const uids=new Set();const emails=[];
    for(const c of chips){if(c.u)uids.add(c.u);else if(c.role)people().filter(m=>m.r===c.role).forEach(m=>uids.add(m.u));else if(c.email)emails.push(c.email)}
    uids.delete(me());if(uids.size){const U=[...uids];await ref.update({see:FV().arrayUnion(...U),...(lv==='c'?{cm:FV().arrayUnion(...U)}:{})})}
    for(const em of emails){const t=await makeInvite(em,'',lv==='c'?{dv:[],dc:[id],de:[]}:{dv:[id],dc:[],de:[]});
      try{await navigator.clipboard.writeText(linkOf(t));flash('Invite link for '+em+' copied. Send it to them; it works for 14 days.')}catch(x){flash('Invite made for '+em+'. Copy its link under Invited, not joined yet.')}}}
  async function docLevel(id,uid,v){const ref=PR().collection('docs').doc(id);
    try{if(v==='n')await ref.update({see:FV().arrayRemove(uid),cm:FV().arrayRemove(uid),ed:FV().arrayRemove(uid)});
      else if(v==='c')await ref.update({see:FV().arrayUnion(uid),cm:FV().arrayUnion(uid)});else await ref.update({see:FV().arrayUnion(uid),cm:FV().arrayRemove(uid)})}catch(x){flash('That change didn’t go through.')}}
  // a shared Day Schedule follows the Schedule by itself (it isn't sent or signed)
  // a Travel Plan shared before Dec 26 could hold home addresses: the owner's first look at the production makes it again, without them
  let planChk='';
  let docT=0;function changed(h){if(!h||!docs.length||watchFor!==h)return;clearTimeout(docT);docT=setTimeout(()=>{for(const d of docs.filter(x=>(x.kind==='ds'||x.kind==='tm'||x.kind==='tp')&&!['sent','signed','filed'].includes(x.status))){
      let html='';try{html=d.kind==='tp'?(window.GroveTravel?GroveTravel.docHTML(h,d.day):''):d.kind==='tm'?(window.GroveTMap?GroveTMap.docHTML(h,d.day):''):GroveBoard.dayHTML(h,d.day)}catch(x){continue}if(html&&html!==d.html){d.html=html;PR().collection('docs').doc(d.id).update({html,up:Date.now()}).catch(()=>{})}}},2500)}

  // ---------- what a teammate sees: their documents on the hub, and one document on its own page
  function sharedHTML(){H=S().handle();if(!H)return '';if(watchFor!==H)listenAll();if(H.isOwner())return '';const L=docs.filter(d=>(d.see||[]).includes(me()));
    return L.length?`<div class="gshared"><div class="gt-k">SHARED WITH YOU</div>${L.map(d=>`<button onclick="GroveTeam.doc('${e(d.id)}')"><b>${e(d.title||'Document')}</b><span>${e(d.status?d.status[0].toUpperCase()+d.status.slice(1):'')}${d.status?' · ':''}${(d.cm||[]).includes(me())?'Comment':'View'}</span></button>`).join('')}</div>`:''}
  function afterHub(){view='hub'}
  let docId=null,docCom=[],unCom=null;
  function doc(id){ensure();H=S().handle();view='doc';docId=id;if(unCom)unCom();docCom=[];unCom=H.comments.listenDoc(id,L=>{docCom=L;if(view==='doc')drawDoc()});drawDoc()}
  function drawDoc(){const d=docs.find(x=>x.id===docId);if(!d){S().hub();return}const talk=(d.cm||[]).includes(me())||(d.ed||[]).includes(me())||H.isOwner()||H.canTalk(d.ar);
    const tops=docCom.filter(c=>!c.parent&&!c.del).sort((a,b)=>b.at-a.at);
    frame([[d.title||'Document']],`<div class="gt-bh" style="margin-bottom:14px"><h1 style="margin:0">${e(d.title||'Document')}</h1><span class="gt-tag">${talk?'Comment':'View only'}</span></div>
      <div class="gt-doc">${d.html||''}</div>
      <section class="gt-box" style="margin-top:18px"><div class="gt-bh"><h2>Comments</h2></div>
       ${talk?`<div><textarea id="gtDC" rows="2" style="width:100%" placeholder="Write a comment"></textarea><div class="gt-row" style="justify-content:flex-end;margin-top:8px"><button class="gt-go" onclick="GroveTeam.docPost()">Post</button></div></div>`:''}
       ${tops.map(c=>`<div class="gt-lr" style="align-items:flex-start"><span class="gt-av">${e(ini(c.who))}</span><div class="gt-gr"><div><b>${e(c.who||'')}</b>${c.role?' · '+e(c.role):''} · ${new Date(c.at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</div><div style="white-space:pre-wrap">${e(c.text)}</div>
         ${docCom.filter(r=>r.parent===c.id).sort((a,b)=>a.at-b.at).map(r=>`<div style="margin:8px 0 0 18px"><b>${e(r.who||'')}</b> · ${e(r.text)}</div>`).join('')}</div></div>`).join('')||'<div class="gt-note">No comments yet.</div>'}</section>`)}
  function docPost(){const t=$('gtDC');const v=t.value.trim();if(!v)return;const d=docs.find(x=>x.id===docId);H.comments.add(d.ar,'doc',v,'',[],d.id);t.value=''}

  // =====================================================================
  // joining from an invite link: ?join=<production>.<invite>
  const JK='g.join';
  try{const q=new URLSearchParams(location.search).get('join');if(q){sessionStorage.setItem(JK,q);history.replaceState(null,'',location.pathname)}}catch(x){}
  const pending=()=>{try{return sessionStorage.getItem(JK)}catch(x){return null}};
  const done=()=>{try{sessionStorage.removeItem(JK)}catch(x){}const j=$('gJoin');if(j)j.remove()};
  async function readInvite(){const q=pending();if(!q)return null;const i=q.indexOf('.');if(i<0)return null;const pid=q.slice(0,i),t=q.slice(i+1);
    await CFAccount.init();try{const s=await DB().collection('productions').doc(pid).collection('invites').doc(t).get();return s.exists?Object.assign({pid,t},s.data()):{pid,t,gone:true}}catch(x){return {pid,t,gone:true,bad:true}}}
  // signed out: say who invited them on the log-in page
  if(window.GroveLogin){const _s=GroveLogin.show.bind(GroveLogin);GroveLogin.show=function(){_s();if(pending())readInvite().then(inv=>{if(inv&&!inv.gone&&inv.status==='open')
      GroveLogin.invite(`<b>${e(inv.byName||'Someone')}</b> invited you to <b>${e(inv.pname||'a production')}</b>${inv.r&&inv.r!=='Shared documents'?' as '+e(inv.r):''}.`,inv.email)})}}
  // signed in: join before Home
  if(window.GroveHome){const _r=GroveHome.render.bind(GroveHome);GroveHome.render=function(){if(pending()&&CFAccount.user()){join();return}return _r.apply(null,arguments)}}
  function joinBox(k,html){ensure();let j=$('gJoin');if(!j){j=document.createElement('div');j.id='gJoin';document.body.appendChild(j)}j.innerHTML=`<div class="gt-jb"><div class="gt-jk">${k}</div>${html}</div>`;return j}
  async function join(){const u=CFAccount.user();joinBox('INVITE','<p>Opening your invite…</p>');const inv=await readInvite();
    const home=()=>{done();GroveHome.render()};window.__gtHome=home;
    if(!inv||inv.gone||inv.status!=='open'||inv.exp<Date.now()){
      // already on it? just open it
      try{const s=await DB().collection('productions').doc(inv.pid).get();if(s.exists){done();S().open(inv.pid);return}}catch(x){}
      const back='<button class="gt-wb" onclick="__gtHome()">Go to my productions</button>';
      if(inv&&inv.bad){joinBox('INVITE',`<p>This invite couldn’t be opened. Check your connection.</p><button class="gt-go" id="gjTry">Try Again</button>${back}`);$('gjTry').onclick=()=>join();return}
      if(!inv||inv.gone){joinBox('INVITE',`<p>This invite was canceled. Ask whoever invited you for a new link.</p>${back}`);return}
      // the rules take a request only while the invite is open, so asking goes to the person who sent it, by email
      const from=inv.byName||'whoever invited you',pn=inv.pname||'the production';const late=inv.status==='open';
      const url=`mailto:${encodeURIComponent(inv.byEmail||'')}?subject=${encodeURIComponent(`New invite to ${pn} on The Grove`)}&body=${encodeURIComponent(`Hi${inv.byName?' '+String(inv.byName).split(' ')[0]:''},\n\nMy invite to ${pn} ${late?'expired before I opened it':'is no longer open'}. Could you send me a new one?\n\nI sign in with ${(u.email||'').toLowerCase()}.${u.displayName?'\n\n'+u.displayName:''}`)}`;
      joinBox('INVITE',`<p>${late?`This invite to <b>${e(pn)}</b> expired on ${new Date(inv.exp).toLocaleDateString('en-US',{month:'long',day:'numeric'})}.`:`This invite to <b>${e(pn)}</b> was already used.`}${inv.byEmail?'':` Ask ${e(from)} for a new link.`}</p>${inv.byEmail?`<a class="gt-go" id="gjMail" style="display:block;text-align:center;text-decoration:none;font:900 13px Lato,sans-serif;padding:10px 14px" href="${e(url)}">Ask To Join</a>`:''}${back}`);return}
    const email=(u.email||'').toLowerCase();
    if(email!==inv.email){let asked=false;try{asked=(await DB().collection('productions').doc(inv.pid).collection('requests').doc(u.uid).get()).exists}catch(x){}
      joinBox('SIGNED IN WITH A DIFFERENT EMAIL',`<p>This invite was sent to <b>${e(inv.email)}</b>. You’re signed in as <b>${e(email)}</b>.</p>
        ${asked?'<p><b>Your request was sent to the production’s owners.</b></p><button class="gt-wb" onclick="__gtHome()">Go to my productions</button>':
        `<button class="gt-go" id="gjAsk">Ask to join as ${e(email)}</button><button class="gt-wb" id="gjOther">Sign in with another account</button>`}`);
      if(!asked){$('gjAsk').onclick=async()=>{try{await DB().collection('productions').doc(inv.pid).collection('requests').doc(u.uid).set({email,inv:inv.t,name:u.displayName||'',at:Date.now()});
          joinBox('SIGNED IN WITH A DIFFERENT EMAIL',`<p><b>Your request was sent to the production’s owners.</b></p><button class="gt-wb" onclick="__gtHome()">Go to my productions</button>`)}catch(x){joinBox('INVITE','<p>That didn’t go through. Check your connection and open the link again.</p>')}};
        $('gjOther').onclick=async()=>{const j=$('gJoin');if(j)j.remove();GroveHome.out();await CFAccount.signOut()}}return}
    if(!u.emailVerified){joinBox('EMAIL NOT CONFIRMED YET',`<p>Confirm your email to join <b>${e(inv.pname)}</b>. We sent a link to <b>${e(email)}</b>.</p><button class="gt-wb" id="gjRe">Send the link again</button><button class="gt-go" id="gjOk">I’ve confirmed it</button><p class="gt-note" id="gjN"></p>`);
      $('gjRe').onclick=async()=>{try{await CFAccount.resend();$('gjN').textContent='Sent. Check your inbox.'}catch(x){$('gjN').textContent='Wait a minute, then try again.'}};
      $('gjOk').onclick=async()=>{await CFAccount.reload();await CFAccount.user().getIdToken(true);if(CFAccount.user().emailVerified)join();else $('gjN').textContent='Not confirmed yet. Open the link in the email first.'};return}
    const m={n:u.displayName||'',e:email,r:inv.r,a:inv.a||{},s:inv.s||{},b:!!inv.b,ed:inv.ed||[],ow:inv.ow||[],inv:inv.t};
    const ref=DB().collection('productions').doc(inv.pid);const patch={['members.'+u.uid]:m,memberIds:FV().arrayUnion(u.uid),updated:ts()};if(inv.own)patch.owners=FV().arrayUnion(u.uid);
    try{await ref.update(patch)}catch(x){console.warn(x);joinBox('INVITE','<p>Joining didn’t go through. Check your connection and open the link again.</p><button class="gt-wb" onclick="__gtHome()">Go to my productions</button>');return}
    for(const id of (inv.dv||[]).concat(inv.dc||[],inv.de||[]))await ref.collection('docs').doc(id).update({see:FV().arrayUnion(u.uid),...((inv.dc||[]).includes(id)?{cm:FV().arrayUnion(u.uid)}:{}),...((inv.de||[]).includes(id)?{ed:FV().arrayUnion(u.uid)}:{})}).catch(x=>console.warn('doc',x));
    await ref.collection('invites').doc(inv.t).update({status:'claimed',claimedBy:u.uid,claimedAt:Date.now()}).catch(()=>{});
    done();D().reset();S().open(inv.pid)}

  // a teammate who can only view (or comment) in a tool: drags off
  {const _r=render;render=function(){_r();if(document.body.classList.contains('gro'))document.querySelectorAll('#main [draggable="true"]').forEach(x=>x.draggable=false)}}
  {const _sd=window.startDrag;if(typeof _sd==='function')startDrag=function(){if(document.body.classList.contains('gro'))return;return _sd.apply(this,arguments)}}

  {const _o=GroveShell.open,_h=GroveShell.home;GroveShell.open=function(){stopListen();view=null;return _o.apply(this,arguments)};GroveShell.home=function(){stopListen();view=null;return _h.apply(this,arguments)}}
  window.GroveTeam={here,canGo,nameOfView,again,spLink,spUnlink,importFd,settings,members,person,set:setField,place,placeAdd,placeDel,dayCount,keyDate,unlink,link,stage,archive,del,leave:leaveProd,hide:hideMe,
    roleSet,addRole,level,remove,passCreator,personSet,personRole,backToRole,invite,pk:pkDraw,pkClose,pkTake,pkKey,copyInv,cancelInv,letIn,decline,shareDoc,docLevel,changed,sharedHTML,afterHub,doc,docPost,redraw,join};
})();
