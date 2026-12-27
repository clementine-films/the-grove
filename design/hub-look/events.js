let wk0=null,lastF=null;
const win=(h,k)=>{lastF=lastF||document.activeElement;wk0=k;$('mdl').querySelector('.bx').innerHTML=h;$('mdl').querySelector('.bx').style.maxWidth=k==='since'?'700px':'640px';$('mdl').classList.add('on')};
const xm=()=>{wk0=null;$('mdl').classList.remove('on');if(lastF&&lastF.isConnected)lastF.focus({preventScroll:true});lastF=null};
const say=t=>{$('un').querySelector('span').textContent=t;$('un').classList.add('on');$('un').querySelector('button').hidden=true;clearTimeout(undo.t);undo.t=setTimeout(()=>{$('un').classList.remove('on')},2600)};
function draw(o={}){const mn=$('mn'),dk=$('dk');const sc=mn.scrollTop,ds=dk.scrollTop,wy=scrollY,rs=$('rs')?$('rs').scrollLeft:null;const f=document.activeElement;const key=f&&f.id?'#'+f.id:f&&f.dataset&&f.dataset.a?`[data-a="${CSS.escape(f.dataset.a)}"]`:f&&f.dataset&&f.dataset.t?`[data-t="${CSS.escape(f.dataset.t)}"]`:f&&f.dataset&&f.dataset.e?`[data-e="${f.dataset.e}"]`:'';const box=f&&f.closest?['mn','dk','st','menu','hd','pbar','drw','see'].find(i=>f.closest('#'+i)):'';
 header();mn.className=S.v==='hub'?'hub':S.v==='post'?'post':'';mn.innerHTML=S.v==='hub'?hub():S.v==='all'?every():S.v==='tl'?tline():S.v==='tool'?tool():S.v==='search'?search():stage(S.v);
 $('sd').style.display=S.v==='tl'&&!ph()?'':'none';$('sd').innerHTML=S.v==='tl'?`<h4>Production Timeline</h4>${['Roadmap','Month','Plan'].map(p=>`<a href="#" data-a="tp|${p}" class="${S.tp===p?'on':''}">${p}</a>`).join('')}<h4>Share</h4><a href="#" data-a="say|Print stays as it is live">Print</a>`:'';
 const P=S.dk==='ch'?chPanel():S.v==='tl'&&S.sel?edPanel():S.v==='tl'&&S.cday&&S.tp==='Month'?dayPanel():'';dk.innerHTML=P;dk.classList.toggle('on',!!P);
 $('drw').classList.toggle('on',!!S.drawer);if(S.drawer)drawer();see();
 if(!o.top){mn.scrollTop=sc;dk.scrollTop=ds;if(ph())scrollTo(0,wy)}else{mn.scrollTop=0;dk.scrollTop=0;if(ph())scrollTo(0,0)}
 if($('rs')){if(o.today||rs==null)tlTop();else $('rs').scrollLeft=rs;const r=$('rs'),c=r.querySelector('.cv0');const u=()=>c.style.setProperty('--sx',r.scrollLeft+'px');u();r.addEventListener('scroll',u)}
 if(key&&box){const x=$(box).querySelector(key);if(x&&x!==document.activeElement)x.focus({preventScroll:true})}}
const see=()=>{const b=(a,n,on)=>`<button data-a="as|${a}" class="${on?'on':''}">${n}</button>`;$('see').innerHTML='<b>See This Mock As</b>'+b('me','The Sample',S.who==='me'&&!S.long&&S.v!=='all')+b('team','A Team, With News',S.who==='team')+b('view','View Only (DP)',S.who==='view')+b('blank','Blank Production',S.who==='blank')+b('long','A 24-Day Shoot',S.long)+b('all','Every Stage, With Data and Blank',S.v==='all')};
const nav=(v,x)=>{if(S.v!==v||v==='tool'){if(!['all','search'].includes(S.v)&&!nav.b){S.bk={v:S.v,tn:S.tn,tsub:S.tsub,pin:S.pin,pstg:S.pstg};S.bkT=S.v==='hub'?'Hub':pgName()}}Object.assign(S,{v,menu:null,pop:null,drawer:0,sel:null,cday:null},x||{});if(S.dk==='ch'&&ph())S.dk=null;draw({top:1,today:1})};
const closeCh=()=>{if(S.dk==='ch'){S.dk=null;S.chNew=0}};
const setE=(k,v)=>{undo('Milestone Changed');const id='e:'+S.sel;S[id]=Object.assign({},S[id],{[k]:v})};
const A={
 go(v,p){xmIf();if(v==='hub'&&S.v==='hub'){S.menu=S.pop=null;S.drawer=0;draw({top:1});return}nav(v,{pstg:p||''})},tool(t,sub,pin){xmIf();if(t==='tl')return A.go('tl');nav('tool',{tn:t,tsub:sub||'',pin:pin||''})},
 back(){const b=S.bk;if(!b)return;nav.b=1;const cur={v:S.v,tn:S.tn,tsub:S.tsub,pin:S.pin,pstg:S.pstg},ct=S.v==='hub'?'Hub':pgName();nav(b.v,b);nav.b=0;S.bk=cur;S.bkT=ct;draw({top:1})},
 menu(k){S.menu=S.menu===k?null:k;S.pop=null;header();if(S.menu&&A.kb){const f=$('menu').querySelector('.t');f&&f.focus()}},here(){const k=curStage()||'phys';A.menu(k);if(ph()&&S.menu){const s=$('menu');s.scrollTop=0}},pop(k){S.pop=S.pop===k?null:k;S.menu=null;header()},
 undo(){if(!H.length)return;const u=H.pop();S=JSON.parse(u);$('un').classList.remove('on');draw()},redo(){},
 stat(k,v){if(S.st[k]===v)return;undo(`${SN[k]}: ${{off:'Not Started',on:'Active',done:'Done'}[v]}`);S.st[k]=v;draw()},
 fold(k){S.fold[k]=S.fold[k]?0:1;draw()},wk(k,v){S.fold[k]=+v;draw()},stf(k){const o=S.stf[k]!=null?S.stf[k]:S.st[k]==='on';S.stf[k]=o?0:1;draw()},mday(k){S.days[k]=S.days[k]?0:1;draw()},dst(k){S.dst=S.dst===k?null:k;draw()},drawer(){S.drawer=S.drawer?0:1;S.menu=S.pop=null;draw()},
 jump(){S.menu=S.pop=null;S.drawer=0;draw();openJump()},changes(){S.menu=S.pop=null;S.drawer=0;if(S.dk==='ch')closeCh();else{S.dk='ch';S.chNew=S.ch?0:1;S.ch=1;S.at=null;S.sel=null;S.cday=null}draw()},
 chat(id){xm();S.dk='ch';S.chNew=S.ch?0:1;S.ch=1;S.at=id;S.fold['dk:For You']=S.fold['dk:Changed']=1;draw();const x=$('cl-'+id);if(x){x.scrollIntoView({block:'center'});x.focus({preventScroll:true})}},
 open(id){const c=CH();const x=c.you.concat(...c.mate.map(m=>m[2])).find(x=>x.id===id);S.read[id]=1;S.at=null;const keep=S.dk;nav('tool',{tn:x.go,tsub:x.sub,pin:''});if(!ph())S.dk=keep;draw()},
 close(){closeCh();S.sel=null;S.cday=null;draw()},xm(){xm()},ext(n){say(`${n} opens in its own window`)},say,
 link(){win(`<div class="syw"><h2>Link a Script</h2><div class="bts" style="margin-top:0"><button class="btn o" id="lkA" data-a="linkd|sd">From Script Desk</button><button class="btn" data-a="linkd|f">Import a File</button></div></div>`,'link');$('lkA').focus()},linkd(){xm();undo('Script Linked');S.bScript=1;draw()},addDays(){undo('Shoot Days Added');S.bShoot=1;draw()},
 as(w){xmIf();const v=S.v,t=S.tp;S=FRESH();H=[];if(w==='all'){S.v='all'}else{S.who=w==='long'?'me':w;S.long=w==='long'?1:0;if(S.long)S.v='phys';if(w==='blank')S.st={dev:'off',pre:'on',phys:'off',post:'off',dist:'off'}}draw({top:1});if(w==='team'||w==='view')win(since(),'since')},
 tp(p){S.tp=p;S.sel=null;S.cday=null;draw({top:1,today:1})},zoom(z){S.zoom=z;draw({today:1})},today(){if(S.tp==='Month'){S.mon=T0.slice(0,7);draw()}else{tlTop()}},lane(k){S.lane[k]=lopen(k)?0:1;draw()},
 item(id){closeCh();const m=S.tp==='Month';S.sel=S.sel===id?null:id;if(m)S.cday=null;draw()},tlopen(id){xmIf();S.tp='Roadmap';const x=items().find(x=>x.id===id);if(x)S.lane[laneOf(x)]=1;closeCh();nav('tl',{sel:id});seeIt()},
 src(s,n){A.tool(SRC[s]||'sched',tc(n))},mon(m){S.mon=m;S.cday=null;draw()},cday(s){closeCh();S.sel=null;S.cday=S.cday===s?null:s;draw()},
 addM(d){closeCh();undo('Milestone Added');const id='ms'+Date.now();S.ms.push({id,name:'New Milestone',d:d||add(T0,7),stage:'pre',imp:'desk',firm:false,own:[],done:false});S.tp='Roadmap';S.lane.pre=1;S.sel=id;S.cday=null;S.fold['ed:Date']=1;draw();seeIt();const i=$('edN');if(i){i.focus();i.select()}},
 delM(){undo('Milestone Deleted');const id=S.sel;S['e:'+id]=Object.assign({},S['e:'+id],{gone:1});S.ms=S.ms.filter(m=>m.id!==id);S.sel=null;draw()},
 es(k,v){if(k==='firm')setE('firm',v==='Firm');else if(k==='imp')setE('imp',IMP.find(i=>i[1]===v)[0]);else setE(k,v);draw()},eown(o){const x=items().find(x=>x.id===S.sel);const L=(x.own||[]).slice();setE('own',L.includes(o)?L.filter(z=>z!==o):L.concat(o));draw()},putback(){undo('Put Back');delete S.hand[S.sel];draw()},
 pacc(i){undo('Accepted');const p=S.pen.splice(+i,1)[0];const d=add(F.days[p[1]>0?F.days.length-1:0].iso,p[1]);S.ms.push({id:'ms'+Date.now(),name:p[0],d,stage:p[1]>0?'phys':'pre',imp:p[2],firm:false,own:[],done:false});draw()},pskip(i){undo('Skipped');S.pen.splice(+i,1);draw()},
 pencil(){S.pop=null;S.fold.pen=1;if(!S.pen.length)S.pen=[['Table Read',-14,'meet']];S.tp='Roadmap';draw()},ics(){S.pop=null;header();say('Downloads the calendar file')},search(){}};
const xmIf=()=>{if(wk0)xm()};
const seeIt=()=>{const r=$('rs'),i=r&&r.querySelector('.it.sel');if(i)r.scrollLeft=Math.max(0,i.offsetLeft-r.clientWidth/3)};
const act=s=>{const[a,...x]=s.split('|');if(A[a])A[a](...x)};
let drag=null,dragged=false;
document.addEventListener('click',ev=>{if(dragged){dragged=false;ev.preventDefault();ev.stopPropagation();return}const js=ev.target.closest('[data-js]');if(js){jSub(+js.dataset.js);return}const j=ev.target.closest('[data-ji]');if(j){jGo(+j.dataset.ji);return}
 const b=ev.target.closest('[data-a]');if(b){ev.preventDefault();A.kb=ev.detail===0;act(b.dataset.a);return}
 if(ev.target===$('mdl')){xm();return}if((S.menu||S.pop)&&!ev.target.closest('#menu,#pop')){S.menu=S.pop=null;header()}});
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.t){undo(t.checked?'Done':'Not Done');S.tick[t.dataset.t]=t.checked;draw();return}if(t.id==='edD'&&t.value){undo('Date Moved');S.hand[S.sel]=t.value;draw();return}if(t.dataset.c){setE(t.dataset.c,t.checked?1:0);draw();return}if(t.dataset.e){const k=t.dataset.e;setE(k,k==='stage'?STG.find(s=>s[1]===t.value)[0]:t.value);if(k==='stage')S.lane[S['e:'+S.sel].stage]=1;draw()}});
document.addEventListener('input',ev=>{if(ev.target.id==='jq'){J.q=ev.target.value;J.i=0;J.sub=null;jump()}});
$('un').querySelector('button').onclick=()=>A.undo();
/* drag a milestone along the roadmap */
document.addEventListener('pointerdown',ev=>{const b=ev.target.closest('.it.mv0');if(!b||ph())return;drag={id:b.dataset.it,x:ev.clientX,n:0,b,l:parseFloat(b.style.left)}});
document.addEventListener('pointermove',ev=>{if(!drag)return;const px=PXD();const n=Math.round((ev.clientX-drag.x)/px);if(n!==drag.n){drag.n=n;drag.b.style.left=drag.l+n*px+'px'}});
document.addEventListener('pointerup',()=>{if(!drag)return;const d=drag;drag=null;if(!d.n)return;dragged=true;setTimeout(()=>dragged=false,50);move(d.id,d.n)});
const move=(id,n)=>{const x=items().find(x=>x.id===id);if(!x||x.ro||!own())return;undo(`${tc(x.name)}: ${fd(add(x.d,n))}`);S.hand[id]=add(x.d,n);draw()};
/* keys: Mac only, no number keys */
let g=0;
document.addEventListener('keydown',ev=>{const k=ev.key,t=ev.target,typing=/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&t.type!=='checkbox';
 if(ev.metaKey&&k.toLowerCase()==='k'){ev.preventDefault();wk0==='jump'?xm():(xmIf(),A.jump());return}if(ev.metaKey&&k.toLowerCase()==='z'&&!typing){ev.preventDefault();A.undo();return}
 if(wk0==='jump'&&$('mdl').classList.contains('on')){const end=t.id!=='jq'||t.selectionStart===t.value.length;if(k==='ArrowDown'||k==='ArrowUp'){ev.preventDefault();const n=J.A.length;J.i=(J.i+(k==='ArrowDown'?1:n-1))%n;jump()}else if(k==='ArrowRight'&&end){if(jSub(J.i))ev.preventDefault()}else if(k==='ArrowLeft'&&J.sub&&end){ev.preventDefault();J.i=J.sub.i;J.sub=null;jump()}else if(k==='Enter'){ev.preventDefault();jGo(J.i)}else if(k==='Escape'){ev.preventDefault();xm()}return}
 if(k==='Escape'){if(wk0){xm();return}if(S.menu||S.pop){const m=S.menu;S.menu=S.pop=null;header();if(m){const b=document.querySelector(`[data-stg="${m}"]`);b&&b.focus()}return}if(S.drawer){S.drawer=0;draw();return}if(S.dk||S.sel||S.cday)A.close();return}
 if(wk0&&k==='Tab'){const L=[...$('mdl').querySelectorAll('button,input')].filter(x=>x.getClientRects().length);const i=L.indexOf(document.activeElement);if(ev.shiftKey?i<=0:i===L.length-1){ev.preventDefault();L[ev.shiftKey?L.length-1:0].focus()}return}
 if(typing)return;const dc=t.closest&&t.closest('.dc');if(dc&&t===dc&&(k==='Enter'||k===' ')){ev.preventDefault();act(dc.dataset.a);return}
 if(ev.altKey&&/^Arrow(Left|Right)$/.test(k)&&S.v==='tl'){const id=t.dataset&&t.dataset.it||S.sel;if(id){ev.preventDefault();move(id,(k==='ArrowRight'?1:-1)*(ev.shiftKey?7:1))}return}
 if(S.menu&&(k==='ArrowDown'||k==='ArrowUp')){const L=[...$('menu').querySelectorAll('button')];const i=L.indexOf(document.activeElement);ev.preventDefault();L[(i+(k==='ArrowDown'?1:L.length-1)+(i<0&&k==='ArrowUp'?1:0))%L.length].focus();return}
 if(/^Arrow(Left|Right)$/.test(k)&&!ev.altKey&&!ev.metaKey&&S.v==='phys'){const L=[...document.querySelectorAll('.dc')];if(!L.length)return;const i=L.indexOf(document.activeElement);ev.preventDefault();(i<0?L.find(x=>x.classList.contains('now'))||L[0]:L[Math.max(0,Math.min(L.length-1,i+(k==='ArrowRight'?1:-1)))]).focus();return}
 if(ev.metaKey||ev.ctrlKey||ev.altKey)return;if(k.toLowerCase()==='g'){g=Date.now();return}if(Date.now()-g<1200){const x=k.toLowerCase();g=0;if(x==='h'){ev.preventDefault();A.go('hub')}else if(x==='p'&&own()){ev.preventDefault();A.tool('hat')}else if(x==='b'){ev.preventDefault();A.back()}}});
let pw=ph();addEventListener('resize',()=>{if(S.menu||S.pop){S.menu=S.pop=null}if(pw!==ph()||S.v==='tl'){pw=ph();draw({today:1})}});
window._m={get S(){return S},set S(v){S=v},A,act,draw,items,late,newN,FRESH,get H(){return H},tc,F};
draw({top:1,today:1});
