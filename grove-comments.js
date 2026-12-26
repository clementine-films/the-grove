/* The Grove · comments in the Schedule and the Shot List Sequencer.
   A Comments button (with the open count) opens a side panel. Strips, day bars, DOOD cast rows, shots and Lighting Key
   letters show an orange count when they have open comments; hovering one shows + to start a comment.
   The panel follows the selected item and widens to the day (Sequencer) or the whole tool. @name flags a teammate
   (it shows in their Review changes). Resolved threads leave the board and appear only under Resolved.
   Comments never print. View can read; Comment, Edit and Owner can write and resolve. People edit and delete their
   own comments; owners delete anyone's. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const BUB='<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>';
  const BUBL='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>';
  const css=`
body.gcm .main{padding-left:46px}
.gcm-c{position:relative!important}
.gcm-m{position:absolute;left:-40px;top:50%;transform:translateY(-50%);z-index:3;display:flex;justify-content:center;width:34px}
.sqdh .gcm-m,tr.dh .gcm-m{left:-41px}
.gcm-n{display:inline-flex;align-items:center;gap:2px;background:#bd5103;color:#fff;font:900 11px Lato,sans-serif;padding:1px 5px;border:0;cursor:pointer;line-height:16px}
.gcm-n:hover{background:#8a3a02}
.gcm-a{display:none;align-items:center;justify-content:center;width:22px;height:20px;padding:0;background:#fff;color:#111;border:1.5px solid #111;cursor:pointer;font:900 13px Lato,sans-serif}
[data-cm]:hover>.gcm-c>.gcm-m>.gcm-a,.sqdh[data-cm]:hover>.gcm-m>.gcm-a,tr.dh:hover .gcm-a{display:inline-flex}
.gcm-on>td,.gcm-on>th{box-shadow:inset 0 2.5px 0 #111,inset 0 -2.5px 0 #111}.sqdh.gcm-on{outline:2.5px solid #bd5103;outline-offset:-2.5px}
.gstg .gcmB{align-self:center;margin-left:auto;margin-right:10px;display:inline-flex;align-items:center;gap:7px;font:900 12.5px Lato,sans-serif;padding:5px 12px;cursor:pointer;background:#fff;color:#111;border:1.5px solid #111}
.gstg .gcmB.on{background:#111;color:#fff}.gstg .gcmB span{background:#bd5103;color:#fff;padding:0 6px}
.gstg .gcmB+.hat{margin-left:0!important}
body.gcmopen .wrap{grid-template-columns:184px 1fr auto 420px}
body.gcmopen .wrap.collapsed{grid-template-columns:0 1fr auto 420px}
body.gcmopen .panel{right:420px}
#gcmP{grid-column:4;grid-row:1;display:none;background:#fff;border-left:1.5px solid #111;flex-direction:column;min-height:0;overflow:auto;font:13px/1.45 Lato,sans-serif;color:#111}
body.gcmopen #gcmP{display:flex}
#gcmP button{font-family:Lato,sans-serif;cursor:pointer}
#gcmP .q-hd{display:flex;align-items:center;gap:10px;padding:14px 18px 10px}
#gcmP .q-hd h2{font:600 24px "EB Garamond",serif;margin:0}
#gcmP .q-x{margin-left:auto;background:none;border:0;font:900 18px Lato,sans-serif;color:#111}
#gcmP .q-chips{display:flex;gap:6px;padding:0 18px 12px;flex-wrap:wrap;border-bottom:1px solid #ddd6c9}
#gcmP .q-chip{font:700 12px Lato,sans-serif;padding:5px 11px;background:#fff;color:#111;border:1.5px solid #111}
#gcmP .q-chip.q-on{background:#111;color:#fff;font-weight:900}#gcmP .q-chip.q-res{margin-left:auto}
#gcmP .q-new{padding:14px 18px;border-bottom:1px solid #ddd6c9;position:relative}
#gcmP .q-new label{display:block;font-weight:900;font-size:12px;margin-bottom:6px}
#gcmP textarea,#gcmP input.rp{width:100%;box-sizing:border-box;font:400 13px Lato,sans-serif;color:#111;border:1.5px solid #111;padding:8px;resize:vertical;border-radius:0;background:#fff}
#gcmP input.rp{padding:6px 8px;flex:1;width:auto}
#gcmP textarea:focus,#gcmP input.rp:focus{outline:2px solid #bd5103;outline-offset:-1px}
#gcmP .q-post{display:flex;justify-content:flex-end;margin-top:8px}
#gcmP .q-go{font:900 12.5px Lato,sans-serif;padding:6px 14px;background:#bd5103;color:#fff;border:1.5px solid #bd5103}
#gcmP .q-go:disabled{opacity:.55;cursor:default}
#gcmP .q-wb{font:700 12.5px Lato,sans-serif;padding:6px 12px;background:#fff;color:#111;border:1.5px solid #111}
#gcmP .q-th{padding:14px 18px;border-bottom:1px solid #ddd6c9;display:flex;flex-direction:column;gap:10px}
#gcmP .q-it{font-weight:900;font-size:12px;background:none;border:0;padding:0;text-align:left;color:#bd5103}
#gcmP .q-c{display:flex;gap:10px}#gcmP .q-c.q-r{margin-left:38px}
#gcmP .q-av{flex:none;width:28px;height:28px;border-radius:50%;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:12px}
#gcmP .q-c.q-r .q-av{width:26px;height:26px}
#gcmP .q-c>div{flex:1;min-width:0}
#gcmP .q-meta{font-size:12px}#gcmP .q-tx{margin-top:3px;white-space:pre-wrap;overflow-wrap:anywhere}
#gcmP .q-tx b.at{color:#bd5103}#gcmP .q-tx i{font-style:italic}
#gcmP .q-lk{display:flex;gap:14px;margin-top:8px;font-size:12px;font-weight:900;flex-wrap:wrap}
#gcmP .q-lk button{background:none;border:0;padding:0;color:#bd5103;font-weight:900;font-size:12px}
#gcmP .q-lk button.q-dl{color:#111}
#gcmP .q-rrow{display:flex;gap:8px;margin-left:38px;align-items:center}
#gcmP .q-ed textarea{margin-top:4px}#gcmP .q-ed .q-post{gap:8px}
#gcmP .q-else{padding:14px 18px;display:flex;flex-direction:column;gap:6px}
#gcmP .q-else .q-k{font-weight:900;font-size:12px}
#gcmP .q-else button{display:flex;gap:10px;align-items:baseline;padding:8px 10px;border:1px solid #ddd6c9;background:#fff;color:#111;text-align:left;font-size:13px}
#gcmP .q-else button:hover{border-color:#111}#gcmP .q-else button span.q-t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#gcmP .q-else button span.q-w{font-size:12px;font-weight:700;white-space:nowrap}
#gcmP .q-none{padding:16px 18px}
.gcm-at{position:absolute;z-index:500;background:#fff;border:1.5px solid #111;box-shadow:0 8px 22px rgba(0,0,0,.18);min-width:220px;font:13px Lato,sans-serif;color:#111}
.gcm-at button{display:flex;gap:8px;align-items:baseline;width:100%;text-align:left;background:#fff;border:0;padding:8px 12px;font:13px Lato,sans-serif;color:#111;cursor:pointer}
.gcm-at button.on,.gcm-at button:hover{background:#f6ece3}.gcm-at button span{font-size:12px}
@media print{.gcm-m,#gcmP,.gcmB,.gcm-at{display:none!important}body.gcm .main{padding-left:0}}`;

  let H=null,ar=null,unsub=null,list=[],sel=null,mode='all',open=false,editing=null,replying=new Set();
  try{open=localStorage.getItem('g.cmOpen')==='1'}catch(x){}
  const me=()=>{const u=CFAccount.user();return u?u.uid:''};
  const PAL=['#3c4650','#bd5103','#1f6b2a','#6b3fa0','#1c5d99','#8a3a02','#7a1f3d'];
  const color=u=>{let h=0;for(const c of String(u))h=(h*31+c.charCodeAt(0))>>>0;return PAL[h%PAL.length]};
  const toolName=()=>ar==='seq'?'Sequencer':ar==='sb'?'Storyboard':'Schedule';

  function ensure(){if($('gcmCss'))return;const s=document.createElement('style');s.id='gcmCss';s.textContent=css;document.head.appendChild(s);
    // markers sit inside drag handles: keep a press on them from starting a drag
    document.addEventListener('mousedown',ev=>{if(ev.target.closest('.gcm-m'))ev.stopPropagation()},true);
    document.addEventListener('click',ev=>{const m=ev.target.closest('.gcm-n,.gcm-a');if(m&&m.closest('#main')){ev.stopPropagation();ev.preventDefault();
        const it=m.closest('[data-cm]');if(it){
          // the comments panel takes the side: close the tool's own panel
          if(ar==='sched'){selSc=null;selDay=null;selB=null}else seqSel=null;lastToolSel=null;openOn(it.dataset.cm,m.classList.contains('gcm-a'));render()}return}
      // with the panel open, picking an item shows its comments
      if(open&&ar&&!ev.target.closest('input,select,textarea,button,.gcm-m')){const it=ev.target.closest('#main [data-cm]');if(it&&!it.closest('.prprev')){sel=it.dataset.cm;mode='item';setTimeout(draw,0)}}
      if(!ev.target.closest('.gcm-at'))closeAt()},true)}

  // ---------- what each item is called
  function dayOfScene(k){const L=(dayE()||{}).L||{};for(const d in L)if(L[d].rows.some(r=>r.t==='STRIP'&&String(r.sc)===String(k)))return d;return null}
  function shotOf(id){return (typeof SEQ!=='undefined'&&SEQ.shots&&SEQ.shots[id])||null}
  function short(on){if(!on)return 'All';const i=on.indexOf(':'),t=on.slice(0,i),k=on.slice(i+1);
    if(t==='sc')return 'Sc '+k;if(t==='day')return 'Day '+k;if(t==='light')return 'Light '+k;
    if(t==='cast')return k+(CAST[k]?' '+CAST[k].ch:'');if(t==='shot'){const x=shotOf(k);return x?shotNm(x):'Removed shot'}
    if(t==='sbp'){const p=window.GroveSB&&GroveSB.P(k);return p?'Panel '+GroveSB.label(p):'Removed panel'}return on}
  function long(on){if(!on)return 'the '+toolName();const i=on.indexOf(':'),t=on.slice(0,i),k=on.slice(i+1);
    if(t==='sc'){const s=S[k]||{};const d=dayOfScene(k);return `Sc ${k}${s.ie||s.set?' · '+[s.ie?s.ie+'.':'',s.set||''].join(' ').trim():''}${d?' · Day '+d:''}`}
    if(t==='day'){const D=DAYS[k]||{};return `Day ${k}${D.date?' · '+D.date:''}`}
    if(t==='cast'){const c=CAST[k]||{};return `Cast ${k}${c.ch?' · '+c.ch:''}${(typeof actorOf==='function'?actorOf(k):c.actor)?' · '+(typeof actorOf==='function'?actorOf(k):c.actor):''}`}
    if(t==='shot'){const x=shotOf(k);return x?`${shotNm(x)}${x.act?' · '+x.act:''}`:'Removed shot'}
    if(t==='sbp'){const p=window.GroveSB&&GroveSB.P(k);return p?`Panel ${GroveSB.label(p)}${p.cap?' · '+p.cap:''}`:'Removed panel'}
    if(t==='light')return `Light ${k}`+((SEQ.key[k]||{}).note?' · '+SEQ.key[k].note:'');return on}
  // the shooting day an item sits on (Sequencer)
  function dayOfItem(on){if(!on)return null;const i=on.indexOf(':'),t=on.slice(0,i),k=on.slice(i+1);
    if(t==='day')return +k;if(t==='shot'){const ds=seqSched(k);if(page==='Day Shooting Order'&&ds.includes(seqDay))return seqDay;return ds[0]||null}return null}
  function curDay(){if(ar!=='seq')return null;if(sel){const d=dayOfItem(sel);if(d)return d}return page==='Day Shooting Order'?seqDay:null}

  // ---------- threads
  const tops=()=>list.filter(c=>!c.parent);
  const repliesOf=id=>list.filter(c=>c.parent===id).sort((a,b)=>a.at-b.at);
  const live=c=>!c.res&&!(c.del&&!repliesOf(c.id).length);
  function openCounts(){const n={};let all=0;for(const c of tops())if(live(c)){n[c.on||'']=(n[c.on||'']||0)+1;all++}return {n,all}}

  // ---------- after every render of the tool
  function after(){ensure();const t=window.GroveBoard&&GroveBoard.tool();const h=t&&GroveBoard.handle();
    if(!t||!h||(t!=='sched'&&t!=='seq'&&t!=='sb')){stop();return}
    if(h!==H||t!==ar){stop();H=h;ar=t;sel=null;mode='all';list=[];unsub=H.comments.listen(ar,L=>{list=L.filter(c=>!c.doc);decorate();button();draw()})}
    document.body.classList.add('gcm');document.body.classList.toggle('gcmopen',open);
    if(!$('gcmP')){const a=document.createElement('aside');a.id='gcmP';a.setAttribute('aria-label','Comments');document.querySelector('.wrap').appendChild(a);
      a.addEventListener('click',onPanel);a.addEventListener('input',onInput);a.addEventListener('keydown',onKey)}
    // follow the selection in the tool
    if(open){const s=ar==='sb'?(window.GroveSB&&GroveSB.cur()?'sbp:'+GroveSB.cur():null):ar==='sched'?(selSc!=null?'sc:'+selSc:selDay!=null?'day:'+selDay:null):(seqSel&&(page==='Shot List'||page==='Day Shooting Order')?'shot:'+seqSel:null);
      if(s&&s!==sel&&s!==lastToolSel){sel=s;mode='item'}lastToolSel=s}
    decorate();button();draw()}
  let lastToolSel=null;
  function stop(){if(unsub){try{unsub()}catch(x){}unsub=null}H=null;ar=null;list=[];document.body.classList.remove('gcm','gcmopen');const p=$('gcmP');if(p)p.remove()}

  function button(){const row=$('gStgRow');if(!row||!ar)return;let b=row.querySelector('.gcmB');
    if(!b){b=document.createElement('button');b.type='button';b.className='gcmB';b.onclick=()=>toggle();const hat=row.querySelector('.hat');if(hat)hat.parentNode.insertBefore(b,hat);else row.appendChild(b)}
    const n=openCounts().all;b.classList.toggle('on',open);b.setAttribute('aria-pressed',open);b.innerHTML=`${BUBL}Comments${n?` <span>${n}</span>`:''}`}

  function decorate(){const main=$('main');if(!main||!ar)return;const {n}=openCounts();const talk=H.canTalk(ar);
    main.querySelectorAll('[data-cm]').forEach(el=>{if(el.closest('.prprev,#prbody'))return;const on=el.dataset.cm;
      // Schedule items live in the Schedule; Sequencer items in the Sequencer
      const t=on.slice(0,on.indexOf(':'));if(ar==='sched'&&!['sc','day','cast'].includes(t))return;if(ar==='seq'&&!['shot','day','light'].includes(t))return;if(ar==='sb'&&t!=='sbp')return;
      let host=el.classList.contains('sqdh')?el:el.firstElementChild;if(!host)return;host.classList.add('gcm-c');
      let m=host.querySelector(':scope>.gcm-m');if(!m){m=document.createElement('span');m.className='gcm-m';host.insertBefore(m,host.firstChild)}
      const k=n[on]||0;
      m.innerHTML=k?`<button type="button" class="gcm-n" aria-label="${k} comment${k===1?'':'s'} on ${e(short(on))}">${BUB}${k}</button>`:talk?`<button type="button" class="gcm-a" aria-label="Comment on ${e(short(on))}">+</button>`:'';
      el.classList.toggle('gcm-on',open&&mode==='item'&&sel===on)})}

  function toggle(v){open=v==null?!open:!!v;try{localStorage.setItem('g.cmOpen',open?'1':'0')}catch(x){}
    document.body.classList.toggle('gcmopen',open);if(open&&!sel)mode='all';decorate();button();draw()}
  function openOn(on,focus){sel=on;mode='item';if(!open)toggle(true);else{decorate();draw()}if(focus)setTimeout(()=>{const t=$('gcmNew');if(t)t.focus()},30)}

  // ---------- the panel
  function who(c){const m=H.doc.members&&H.doc.members[c.by];return (m&&(m.n||m.e))||c.who||'Former member'}
  function roleOf(c){const m=H.doc.members&&H.doc.members[c.by];return (m&&m.r)||c.role||''}
  function when(t){const d=new Date(t),n=new Date();const y=new Date(n);y.setDate(n.getDate()-1);const tm=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
    if(Date.now()-t<60000)return 'just now';
    return d.toDateString()===n.toDateString()?'today, '+tm:d.toDateString()===y.toDateString()?'yesterday, '+tm:d.toLocaleDateString('en-US',{month:'short',day:'numeric'})+', '+tm}
  function people(){const M=H.doc.members||{};return Object.entries(M).filter(([u,m])=>(H.doc.owners||[]).includes(u)||(m.b&&['v','c','e','o'].includes((m.a||{})[ar]))).map(([u,m])=>({u,n:m.n||m.e||'',r:m.r||''})).filter(p=>p.n)}
  // the names flagged in a text: at each @, the longest whole name that stands there ("@Ana Lee" is never also Ana)
  function ats(t){t=String(t||'');const N=[...new Set(people().map(p=>p.n))].sort((a,b)=>b.length-a.length),out=[];
    for(let i=t.indexOf('@');i>=0;i=t.indexOf('@',i+1)){if(i&&/[\p{L}\p{N}_]/u.test(t[i-1]))continue;
      const n=N.find(n=>t.startsWith(n,i+1)&&!/^(?:[\p{L}\p{N}_]|-\p{L}|\.\p{L})/u.test(t.slice(i+1+n.length)));if(n){out.push({i,n});i+=n.length}}return out}
  function body(c){if(c.del)return '<i>Comment deleted.</i>';const t=String(c.text||'');let h='',k=0;
    for(const a of ats(t)){h+=e(t.slice(k,a.i))+`<b class="at">@${e(a.n)}</b>`;k=a.i+1+a.n.length}return h+e(t.slice(k))}
  // who is flagged. Two people with one name: the one picked from the list (picks), else whoever it already flagged (was), else both
  let picks={};const pkey=t=>t?t.dataset.k+(t.dataset.id||''):'';
  function mentionsIn(t,key,was){const P=people(),out=new Set(),K=picks[key]||[];
    for(const n of new Set(ats(t).map(a=>a.n))){const L=P.filter(p=>p.n===n).map(p=>p.u);let S=L.length>1?L.filter(u=>K.includes(u)):L;if(!S.length)S=L.filter(u=>(was||[]).includes(u));(S.length?S:L).forEach(u=>out.add(u))}
    delete picks[key];return [...out]}
  function canDel(c){return c.by===me()||H.isOwner()||((H.member()||{}).ow||[]).includes(ar)}
  function one(c,reply){const mine=c.by===me();const nm=who(c);
    const ed=editing===c.id?`<div class="q-ed" data-id="${c.id}"><textarea rows="2" data-k="edit" data-id="${c.id}" aria-label="Edit comment">${e(c.text)}</textarea><div class="q-post"><button type="button" class="q-wb" data-a="cancel">Cancel</button><button type="button" class="q-go" data-a="save" data-id="${c.id}">Save</button></div></div>`:'';
    return `<div class="q-c${reply?' q-r':''}"><span class="q-av" style="background:${color(c.by)}">${e((nm.trim()[0]||'?').toUpperCase())}</span><div>
      <div class="q-meta"><b>${e(nm)}</b>${roleOf(c)?' · '+e(roleOf(c)):''} · ${e(when(c.at))}${c.edited&&!c.del?' · edited':''}</div>
      ${ed||`<div class="q-tx">${body(c)}</div>`}
      ${!ed&&!c.del&&(mine||canDel(c))?`<div class="q-lk">${mine?`<button type="button" data-a="edit" data-id="${c.id}">Edit</button>`:''}${canDel(c)?`<button type="button" class="q-dl" data-a="del" data-id="${c.id}">Delete</button>`:''}</div>`:''}</div></div>`}
  function thread(c,label){const R=repliesOf(c.id);const talk=H.canTalk(ar);const res=c.res;
    const act=res?(talk?`<div class="q-lk"><button type="button" data-a="reopen" data-id="${c.id}">Reopen</button></div>`:''):
      !talk?'':(R.length||replying.has(c.id))?`<div class="q-rrow"><label for="rp_${c.id}" style="position:absolute;left:-9999px">Reply</label><input class="rp" id="rp_${c.id}" data-k="reply" data-id="${c.id}" placeholder="Reply" autocomplete="off"><button type="button" class="q-wb" data-a="resolve" data-id="${c.id}">Resolve</button></div>`:
      `<div class="q-lk" style="margin-left:38px"><button type="button" data-a="reply" data-id="${c.id}">Reply</button><button type="button" data-a="resolve" data-id="${c.id}">Resolve</button></div>`;
    return `<div class="q-th">${label?`<button type="button" class="q-it" data-a="go" data-on="${e(c.on||'')}">${e(long(c.on))}</button>`:''}${one(c,false)}${R.map(r=>one(r,true)).join('')}${act}</div>`}

  function draw(){const P=$('gcmP');if(!P||!H||!ar)return;if(!open){P.innerHTML='';return}
    // keep what's being typed
    const keep={};P.querySelectorAll('textarea,input.rp').forEach(t=>{const k=t.dataset.k+(t.dataset.id||'');keep[k]=t.value});
    const f=document.activeElement&&P.contains(document.activeElement)?{k:document.activeElement.dataset.k+(document.activeElement.dataset.id||''),s:document.activeElement.selectionStart}:null;
    const talk=H.canTalk(ar);const T=tops();const {n,all}=openCounts();const resN=T.filter(c=>c.res).length;
    const day=curDay();const onDay=c=>day!=null&&dayOfItem(c.on)===day;
    if(mode==='item'&&!sel)mode='all';if(mode==='day'&&day==null)mode=sel?'item':'all';
    const chips=[sel?`<button type="button" class="q-chip ${mode==='item'?'q-on':''}" data-a="mode" data-m="item">${e(short(sel))}</button>`:'',
      day!=null?`<button type="button" class="q-chip ${mode==='day'?'q-on':''}" data-a="mode" data-m="day">Day ${day} · ${T.filter(c=>live(c)&&onDay(c)).length}</button>`:'',
      `<button type="button" class="q-chip ${mode==='all'?'q-on':''}" data-a="mode" data-m="all">All in ${toolName()} · ${all}</button>`,
      `<button type="button" class="q-chip q-res ${mode==='res'?'q-on':''}" data-a="mode" data-m="res">Resolved · ${resN}</button>`].join('');
    const target=mode==='item'?sel:mode==='day'?'day:'+day:'';
    const newBox=talk&&mode!=='res'?`<div class="q-new"><label for="gcmNew">Comment on ${e(long(target))}</label><textarea id="gcmNew" rows="2" data-k="new" data-on="${e(target)}" placeholder="Write a comment. Type @ to flag someone."></textarea><div class="q-post"><button type="button" class="q-go" data-a="post">Post</button></div></div>`:'';
    let shown,elseL=[],elseTitle='';const byNew=(a,b)=>b.at-a.at;
    if(mode==='res')shown=T.filter(c=>c.res).sort(byNew);
    else if(mode==='item'){shown=T.filter(c=>live(c)&&(c.on||'')===sel).sort(byNew);
      if(ar==='seq'&&day!=null){elseTitle='Elsewhere On Day '+day;elseL=T.filter(c=>live(c)&&c.on!==sel&&onDay(c))}
      else{elseTitle='Elsewhere In '+toolName();elseL=T.filter(c=>live(c)&&(c.on||'')!==sel)}}
    else if(mode==='day')shown=T.filter(c=>live(c)&&onDay(c)).sort(byNew);
    else shown=T.filter(live).sort(byNew);
    const lab=mode!=='item';
    P.innerHTML=`<div class="q-hd"><h2>Comments</h2><button type="button" class="q-x" data-a="close" aria-label="Close comments">×</button></div><div class="q-chips">${chips}</div>${newBox}
      ${shown.map(c=>thread(c,lab)).join('')||`<div class="q-none">${mode==='res'?'No resolved comments.':talk?'No comments yet.':'No comments yet. You can read comments here; your access doesn’t include writing them.'}</div>`}
      ${elseL.length?`<div class="q-else"><div class="q-k">${e(elseTitle)}</div>${elseL.sort(byNew).slice(0,12).map(c=>`<button type="button" data-a="pick" data-on="${e(c.on||'')}"><b>${e(short(c.on))}</b><span class="q-t">${e(c.del?'Comment deleted':c.text)}</span><span class="q-w">${e(who(c))}</span></button>`).join('')}</div>`:''}`;
    P.querySelectorAll('textarea,input.rp').forEach(t=>{const k=t.dataset.k+(t.dataset.id||'');if(k in keep)t.value=keep[k]});
    if(f){const t=[...P.querySelectorAll('textarea,input.rp')].find(t=>t.dataset.k+(t.dataset.id||'')===f.k);if(t){t.focus();try{t.setSelectionRange(f.s,f.s)}catch(x){}}}}

  // ---------- actions
  function post(text,on,parent){text=String(text||'').trim();if(!text||!H)return false;H.comments.add(ar,on,text,parent,mentionsIn(text,parent?'reply'+parent:'new'));return true}
  function onPanel(ev){const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
    if(a==='close')toggle(false);
    else if(a==='mode'){mode=b.dataset.m;draw();decorate()}
    else if(a==='post'){const t=$('gcmNew');if(post(t.value,t.dataset.on,'')){t.value='';draw()}}
    else if(a==='reply'){replying.add(id);draw();setTimeout(()=>{const i=$('rp_'+id);if(i)i.focus()},10)}
    else if(a==='resolve'){const i=$('rp_'+id);if(i&&i.value.trim())post(i.value,(list.find(c=>c.id===id)||{}).on,id);H.comments.resolve(id,true)}
    else if(a==='reopen')H.comments.resolve(id,false);
    else if(a==='edit'){editing=id;draw();setTimeout(()=>{const t=document.querySelector('#gcmP .q-ed textarea');if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}},10)}
    else if(a==='cancel'){editing=null;draw()}
    else if(a==='save'){const t=document.querySelector('#gcmP .q-ed textarea');const v=(t&&t.value||'').trim();if(v)H.comments.edit(id,v,mentionsIn(v,'edit'+id,(list.find(c=>c.id===id)||{}).men));editing=null;draw()}
    else if(a==='del')del(id);
    else if(a==='go'||a==='pick'){const on=b.dataset.on;if(on){sel=on;mode='item'}else mode='all';reveal(on);draw();decorate()}}
  function del(id){const c=list.find(x=>x.id===id);if(!c)return;const R=c.parent?[]:repliesOf(id);
    if(!confirmDel(id))return;
    if(R.length&&!R.every(r=>r.by===me())&&!H.isOwner()&&!((H.member()||{}).ow||[]).includes(ar)){H.comments.blank(id);return}
    R.forEach(r=>H.comments.remove(r.id).catch(()=>{}));H.comments.remove(id).catch(()=>{})}
  // two clicks: the first turns Delete into "Delete?"
  let armed=null;function confirmDel(id){if(armed===id){armed=null;return true}armed=id;
    const b=document.querySelector(`#gcmP [data-a="del"][data-id="${id}"]`);if(b){b.textContent='Delete? Click again';b.style.color='#b00012'}
    setTimeout(()=>{if(armed===id){armed=null;draw()}},4000);return false}
  function onKey(ev){const t=ev.target;if(atMenu&&atMenu.t===t){if(atKey(ev))return}
    if(ev.key==='Enter'&&t.dataset.k==='reply'&&!ev.shiftKey){ev.preventDefault();const c=list.find(x=>x.id===t.dataset.id);if(post(t.value,c&&c.on,t.dataset.id))t.value=''}
    else if(ev.key==='Enter'&&(ev.metaKey||ev.ctrlKey)&&t.dataset.k==='new'){ev.preventDefault();if(post(t.value,t.dataset.on,''))t.value='',draw()}
    else if(ev.key==='Escape'&&editing){editing=null;draw()}}

  // ---------- @name
  let atMenu=null;
  function onInput(ev){const t=ev.target;if(!t.dataset||!t.dataset.k)return;const pos=t.selectionStart;const m=/(^|\s)@([^\s@]*)$/.exec(t.value.slice(0,pos));
    if(!m){closeAt();return}const q=m[2].toLowerCase();const L=people().filter(p=>p.u!==me()&&p.n.toLowerCase().includes(q)).slice(0,8);if(!L.length){closeAt();return}
    closeAt();const box=document.createElement('div');box.className='gcm-at';box.setAttribute('role','listbox');
    box.innerHTML=L.map((p,i)=>`<button type="button" class="${i===0?'on':''}" data-i="${i}">${e(p.n)}${p.r?`<span>${e(p.r)}</span>`:''}</button>`).join('');
    const r=t.getBoundingClientRect();box.style.left=(r.left+window.scrollX)+'px';box.style.top=(r.bottom+window.scrollY+2)+'px';document.body.appendChild(box);
    atMenu={t,L,i:0,start:pos-m[2].length-1,box};box.addEventListener('mousedown',x=>{const b=x.target.closest('button');if(b){x.preventDefault();pickAt(+b.dataset.i)}})}
  function atKey(ev){const A=atMenu;if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();A.i=(A.i+(ev.key==='ArrowDown'?1:-1)+A.L.length)%A.L.length;
      A.box.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',i===A.i));return true}
    if(ev.key==='Enter'||ev.key==='Tab'){ev.preventDefault();pickAt(A.i);return true}if(ev.key==='Escape'){closeAt();return true}return false}
  function pickAt(i){const A=atMenu;if(!A)return;const p=A.L[i];const t=A.t;const end=t.selectionStart;(picks[pkey(t)]=picks[pkey(t)]||[]).push(p.u);
    t.value=t.value.slice(0,A.start)+'@'+p.n+' '+t.value.slice(end);const c=A.start+p.n.length+2;closeAt();t.focus();t.setSelectionRange(c,c)}
  function closeAt(){if(atMenu){atMenu.box.remove();atMenu=null}}

  // ---------- show an item in the tool
  function reveal(on){if(!on)return;const i=on.indexOf(':'),t=on.slice(0,i),k=on.slice(i+1);
    if(ar==='sched'){if(t==='cast'){schTab='DOOD';doodCat='Cast';page='Schedule'}else{schTab='Board';page='Schedule';if(t==='sc'){selSc=k;selDay=null;selB=null}else{selDay=+k;selSc=null;selB=null}}}
    else if(ar==='sb'){if(t==='sbp'&&window.GroveSB&&GroveSB.P(k)){GroveSB.edit(k);return}}
    else{if(t==='light')page='Lighting Plan';else if(t==='day'){page='Day Shooting Order';seqDay=+k}else if(t==='shot'){const d=seqSched(k);if(page==='Day Shooting Order'&&d.length){if(!d.includes(seqDay))seqDay=d[0]}else page='Shot List';seqSel=k}}
    lastToolSel=null;render();
    setTimeout(()=>{const el=[...document.querySelectorAll('#main [data-cm]')].find(x=>x.dataset.cm===on&&!x.closest('.prprev'));if(el)el.scrollIntoView({block:'center',behavior:'smooth'})},60)}

  // ---------- from Review changes: open a tool on a comment
  function show(tool,on){if(!on){sel=null;mode='all'}else{sel=on;mode='item'}if(!open)toggle(true);setTimeout(()=>{if(on)reveal(on);draw();decorate()},50)}

  {const _r=render;render=function(){_r();try{after()}catch(x){console.error(x)}}}
  {const _l=GroveBoard.leave;GroveBoard.leave=async function(){const r=await _l.apply(this,arguments);stop();return r}}
  window.GroveComments={after,show,toggle,short,long,count:on=>ar?(openCounts().n[on]||0):0};
})();
