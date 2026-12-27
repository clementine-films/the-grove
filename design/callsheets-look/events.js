// ---------- editing values on the sheet
const Y_=()=>S.dy[S.d];
function setVal(id,v){v=String(v??'').trim();const Y=Y_(),M=model(S.d);const T=(x,near)=>{if(x==='')return null;const t=parseT(x,near);if(t===undefined){toast('Type a time like 6:30 AM');return false}return t};
 const p=id.split(':');let ok=true;
 const go=f=>ed('Changed',()=>{if(f()===false){ok=false;return false}});
 if(id==='cc')return go(()=>{const t=T(v,M.cc);if(t===false)return false;if(t===Y.cc)return false;Y.cc=t;Y.ccBy='Arsh Dhillon, now'});
 if(['lab','walk','wx','hi','lo','feel','sun','light','safety','note'].includes(id))return go(()=>{const base=id==='sun'?M.D.sun:id==='light'?M.D.light:'';if((Y[id]||base)===v)return false;Y[id]=v===base?'':v});
 if(p[0]==='hd')return go(()=>{if(S.lay.hdr[p[1]]===v)return false;S.lay.hdr[p[1]]=v});
 if(p[0]==='loc')return go(()=>{const ln=LOCS0[M.loc]||{},base={bath:ln.bath,hosp:ln.hosp,park:ln.parking,trains:ln.trains}[p[1]]||'';const o=Y.locO[M.loc]=Y.locO[M.loc]||{};const cur=o[p[1]]??base;if(cur===v)return false;if(!v||v===base)delete o[p[1]];else o[p[1]]=v});
 if(p[0]==='rt'){const key=id.slice(3);const r=M.rows.find(x=>x.key===key);return go(()=>{const t=T(v,r?r.start:480);if(t===false)return false;if(t==null){if(Y.t[key]==null)return false;delete Y.t[key];return}if(r&&t===r.start&&Y.t[key]!=null)return false;Y.t[key]=t})}
 if(p[0]==='xl'||p[0]==='xm')return go(()=>{const x=Y.extra.find(z=>z.id===p[1]);if(!x)return false;if(p[0]==='xl'){if(x.label===v)return false;x.label=v}else{const n=Math.max(0,parseInt(v)||0);if(x.min===n)return false;x.min=n}});
 if(p[0]==='ca'){const ck=p[1],f=p[2];return go(()=>{const o=Y.cast[ck]=Y.cast[ck]||{};if(f==='rem'){if((o.rem??'')===v)return false;o.rem=v;return}const c=M.cast.find(z=>z.ck===ck);const t=T(v,c?c[f]:480);if(t===false)return false;if(t==null){if(o[f]==null)return false;delete o[f];return}if(o[f]===t||(c&&c[f]===t&&o[f]==null))return false;o[f]=t})}
 if(p[0]==='cx')return go(()=>{const c=M.crew.find(z=>z.id===p[1]);const t=T(v,c?c.call:480);if(t===false)return false;const o=Y.cx[p[1]]=Y.cx[p[1]]||{};if(t==null||t===M.cc){if(o.call==null)return false;delete o.call;if(!Object.keys(o).length)delete Y.cx[p[1]];return}if(o.call===t)return false;o.call=t});
 if(p[0]==='bg')return go(()=>{const B=Y.bg||(Y.bg=M.bg.map(b=>Object.assign({},b)));const b=B[+p[1]];if(!b)return false;if(p[2]==='call'){const t=T(v,b.call);if(t===false)return false;b.call=t;b.callT=t!=null;return}if(String(b[p[2]]??'')===v)return false;b[p[2]]=v});
 if(p[0]==='dp')return go(()=>{Y.dp=Y.dp||{};const k=p[1]+p[2];if((Y.dp[k]||'')===v)return false;Y.dp[k]=v});
 if(p[0]==='sf')return go(()=>{const o=Y.sfx[p[1]]=Y.sfx[p[1]]||{};const base=FILM.safe;if((o.t||base)===v)return false;if(!v||v===base)delete o.t;else o.t=v});
 if(p[0]==='td')return go(()=>{const r=Y.today[+p[1]];if(!r||r.txt===v)return false;if(!v)Y.today.splice(+p[1],1);else r.txt=v});
 if(id==='rm:new'){if(!v)return;return go(()=>{Y.today.push({txt:v,aud:S.rmFor||'all'})})}
 if(p[0]==='txt')return go(()=>{const t=S.lay.txt[p[1]];if(!t||t.body===v)return false;t.body=v});
}
function startEdit(el,keep){if(view()||!el||!el.dataset.v)return;const id=el.dataset.v;S.sel={k:'v',id};S.ed=id;const cur=el.classList.contains('ph')?'':el.textContent;
 if(ph()){const b=$('ebar');b.classList.add('on');b.innerHTML=`<label>${esc(edLabel(id))}</label><input id="ebIn" value="${esc(cur)}" aria-label="${esc(edLabel(id))}"><button id="ebOk">Done</button>`;const i=$('ebIn');
  const done=()=>{b.classList.remove('on');S.ed=null;setVal(id,i.value);if(!H.length||true)draw()};i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();done()}if(e.key==='Escape'){b.classList.remove('on');S.ed=null;draw()}};$('ebOk').onclick=done;if(!keep)i.focus();return}
 const inp=document.createElement('input');inp.className='ved';inp.value=cur;inp.id='ved';inp.setAttribute('aria-label',edLabel(id));el.replaceWith(inp);inp.focus();inp.select();
 let gone=false;const fin=(how)=>{if(gone)return;gone=true;S.ed=null;if(how==='cancel'){draw();return}const v=inp.value;const before=JSON.stringify(S.dy)+JSON.stringify(S.lay);setVal(id,v);if(JSON.stringify(S.dy)+JSON.stringify(S.lay)===before)draw();if(how==='tab'||how==='stab')moveSel(how==='tab'?1:-1,true)};
 inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();fin('enter')}else if(e.key==='Escape'){e.preventDefault();fin('cancel')}else if(e.key==='Tab'){e.preventDefault();fin(e.shiftKey?'stab':'tab')}};inp.onblur=()=>fin('blur')}
const edLabel=id=>({'hd:company':'Company','hd:program':'Program','hd:office':'Office · safety contacts',cc:'Crew call',lab:'Call label',walk:'Walkies',wx:'Weather',hi:'High',lo:'Low',feel:'Feels like',sun:'Sunrise · sunset',light:'Light notes',safety:'Safety note',note:'Day note','rm:new':'Reminder for today'})[id]||(id.startsWith('rt:')?'Est. time':id.startsWith('ca:')?'Cast '+id.split(':')[2]:id.startsWith('cx:')?'Call':id.startsWith('loc:')?tcase(id.slice(4)):'Value');
function vlist(){return [...document.querySelectorAll('#zoomer .v')].filter(e=>e.offsetParent)}
function moveSel(n,edit){const L=vlist();if(!L.length)return;const cur=S.sel&&S.sel.k==='v'?L.findIndex(e=>e.dataset.v===S.sel.id):-1;const nx=L[Math.max(0,Math.min(L.length-1,cur+n))];if(!nx)return;S.sel={k:'v',id:nx.dataset.v};if(edit){draw();const e=$('v-'+S.sel.id.replace(/[^\w-]/g,'_'));startEdit(e)}else{draw();const e=$('v-'+S.sel.id.replace(/[^\w-]/g,'_'));e&&e.focus({preventScroll:true})}}
function moveVert(dir){const L=vlist();const cur=L.find(e=>S.sel&&S.sel.k==='v'&&e.dataset.v===S.sel.id);if(!cur){moveSel(1);return}const r=cur.getBoundingClientRect();let best=null,bd=1e9;for(const e of L){const q=e.getBoundingClientRect();const dy=(q.top-r.top)*dir;if(dy<4)continue;const d=dy*3+Math.abs(q.left-r.left);if(d<bd){bd=d;best=e}}if(best){S.sel={k:'v',id:best.dataset.v};draw();const e=$('v-'+S.sel.id.replace(/[^\w-]/g,'_'));e&&e.focus({preventScroll:true})}}
// ---------- sections
function normFront(){const F=S.lay.front;const ci=F.indexOf('cast');if(ci<0)return;for(const k of ['loc','rem','sched']){const i=F.indexOf(k);if(i>F.indexOf('cast')){F.splice(i,1);F.splice(F.indexOf('cast'),0,k)}}}
function normBack(){const B=S.lay.back;const a=B.indexOf('adv');if(a>=0&&B.includes('map')&&a<B.indexOf('map')){B.splice(a,1);B.splice(B.indexOf('map')+1,0,'adv')}}
function secMove(k,dir){const L=S.lay,side=L.front.includes(k)?'front':'back',A=L[side],i=A.indexOf(k);
 if(side==='front'&&dir>0&&i===A.length-1){A.splice(i,1);L.back.unshift(k)}else if(side==='back'&&dir<0&&i===0){A.splice(i,1);L.front.push(k)}else{const j=i+dir;if(j<0||j>=A.length)return false;A.splice(i,1);A.splice(j,0,k)}normFront()}
function dropSec(k,before){const L=S.lay;if(k===before)return false;L.front=L.front.filter(x=>x!==k);L.back=L.back.filter(x=>x!==k);const side=L.front.includes(before)?'front':'back';const A=L[side];A.splice(A.indexOf(before),0,k);normFront()}
// ---------- clicks
const A={
 page:v=>{S.page=v;S.sel=null;S.pop=null},day:v=>{if(!v)return;S.d=+v;S.sel=null;S.pop=null;const R=recips(S.d,S);if(!['_m','_tc'].includes(S.who)&&!R.some(r=>r.id===S.who))S.who='_m'},svday:v=>{if(v)S.svd=+v},
 who:v=>{S.who=v;S.sel=null;S.pop=null;if(S.side==='plan')S.side='front'},side:v=>{S.side=v;document.querySelectorAll('.thumb').forEach(b=>b.classList.toggle('on',b.dataset.v===v));if(!ph()){const e=$(v==='front'?'pgF':v==='plan'?'pgT':'pgB');if(e){e.scrollIntoView({block:'start'});return 'nodraw'}}},
 pop:v=>{S.pop=S.pop===v?null:v;if(v==='split'){S.pop=null;S.md={k:'split'}}},md:v=>{S.md={k:v};S.pop=null},mx:()=>{S.md=null},
 fx:v=>{const p=tgt();if(!p)return;ed(v==='b'?'Bold':'Italic',()=>{const F=fm(p);F[v]=!F[v]});return 'nodraw'},al:v=>{const p=tgt();if(!p)return;ed('Aligned',()=>{const F=fm(p);F.al=F.al===v?'':v});return 'nodraw'},
 tcol:v=>{const p=tgt();if(!p)return;S.pop=null;ed('Text color',()=>{fm(p).c=v});return 'nodraw'},fill:v=>{const p=tgt();if(!p)return;S.pop=null;ed('Fill',()=>{fm(p).f=v});return 'nodraw'},
 theme:v=>{ed('Theme',()=>{S.theme=v});return 'nodraw'},hi:v=>{ed('Highlight',()=>{S.hi=v});return 'nodraw'},wm:v=>{ed('Watermark',()=>{S.wm=v});return 'nodraw'},newp:()=>{ed('Saved for new productions',()=>{S.newp=!S.newp});return 'nodraw'},
 bw:()=>{S.bw=!S.bw},pdfs:v=>{const R=recips(S.d,S),ch=new Set(changes(S.d).flatMap(g=>g.ids));S.md={k:'pdfs',v,L:(v==='chg'?R.filter(r=>ch.has(r.id)):R).map(r=>r.id)}},print:v=>{S.pop=null;if(v==='sides'){S.md={k:'sides'};return}if(v==='tc'){S.who='_tc';return}S.md={k:'printed',t:v==='all'?`Every sheet for Day ${S.d}, each starting on a front,`:`${S.who==='_m'?'The Master':'This'} sheet`}},
 sec:v=>{S.sel=S.sel&&S.sel.k==='sec'&&S.sel.key===v?null:{k:'sec',key:v};S.pop=null},
 secon:(v,x)=>{ed('Shown on sheets',()=>{const o=S.lay.on[v]=Object.assign({M:1,C:1,X:1},S.lay.on[v]);o[x]=o[x]?0:1});return 'nodraw'},
 secmv:v=>{const k=S.sel&&S.sel.key;if(!k)return;ed('Section moved',()=>secMove(k,+v));return 'nodraw'},
 sechide:()=>{const k=S.sel&&S.sel.key;if(!k||k==='cast')return;ed(`${secTitle(k)} hidden`,()=>{S.lay.front=S.lay.front.filter(x=>x!==k);S.lay.back=S.lay.back.filter(x=>x!==k);if(!S.lay.txt[k])S.lay.hidden.push(k);else delete S.lay.txt[k];S.sel=null});return 'nodraw'},
 secsz:()=>{const k=S.sel&&S.sel.key;ed('Size reset',()=>{delete S.lay.w[k];delete S.lay.h[k]});return 'nodraw'},
 phones:v=>{ed('Phone numbers',()=>{S.lay.phones[v]=S.lay.phones[v]?0:1});return 'nodraw'},letters:v=>{ed('Shot letters',()=>{S.lay.letters[v]=S.lay.letters[v]?0:1});return 'nodraw'},
 syn:v=>{ed('Synopsis lines',()=>{S.lay.synL=+v});return 'nodraw'},tog:v=>{ed('Changed',()=>{S.lay[v]=S.lay[v]?0:1});return 'nodraw'},
 opadd:v=>{S.opOpen=S.opOpen||{};S.opOpen[S.d+':'+v]=1;draw();setTimeout(()=>{const el=document.getElementById('op-'+v.replace(/\W/g,''));el&&el.focus({preventScroll:true})},0);return 'nodraw'},castrep:v=>{ed('Cast report to',()=>{if(Y_().castRep===v)return false;Y_().castRep=v});return 'nodraw'},rep:v=>{ed('Report to',()=>{const o=Y_().cast[v]=Y_().cast[v]||{};o.rep=(o.rep||Y_().castRep)==='meet'?'set':'meet'});return 'nodraw'},
 blk:v=>{S.sel=S.sel&&S.sel.k==='blk'&&S.sel.i===+v?null:{k:'blk',i:+v}},blkadd:()=>{ed('Time added',()=>{S.lay.strip.push({k:'onset',label:'On-Set Call',under:'place',on:{M:1,C:1,X:1}});S.sel={k:'blk',i:S.lay.strip.length-1}});return 'nodraw'},
 blkon:(v,x)=>{ed('Shown on sheets',()=>{const b=S.lay.strip[+v];b.on[x]=b.on[x]===0?1:0});return 'nodraw'},blkdel:v=>{ed('Time removed',()=>{S.lay.strip.splice(+v,1);S.sel=null});return 'nodraw'},
 col:(v,x)=>{S.sel=S.sel&&S.sel.k==='col'&&S.sel.sec===v&&S.sel.col===x?null:{k:'col',sec:v,col:x}},
 cut:(v,x)=>{ed('Column removed',()=>{(S.lay.cut[v]=S.lay.cut[v]||{})[x]=1;S.sel=null});return 'nodraw'},cols:v=>{S.pop=S.pop==='cols:'+v?null:'cols:'+v},
 uncut:(v,x)=>{ed('Column back',()=>{delete S.lay.cut[v][x];S.pop=null});return 'nodraw'},newcol:v=>{ed('Column added',()=>{const n='n'+Date.now()%1e5;COLS[v].push([n,'New Column',.7]);S.pop=null});return 'nodraw'},
 today:v=>{ed('Back to Locations',()=>{const o=Y_().locO[model(S.d).loc];if(o)delete o[v]});return 'nodraw'},
 addrow:v=>{ed('Row added',()=>{const t=ROWTYPES.find(x=>x[0]===v);Y_().extra.push({id:'x'+(Date.now()%1e6),type:v,label:t[1],min:t[2]});S.pop=null});return 'nodraw'},xdel:v=>{ed('Row removed',()=>{Y_().extra=Y_().extra.filter(x=>x.id!==v)});return 'nodraw'},
 bgadd:()=>{ed('Background added',()=>{const M=model(S.d);const B=Y_().bg||(Y_().bg=M.bg.map(b=>Object.assign({},b)));const f=M.sc[0];B.push({qty:'',desc:'',scs:'',call:f?Math.floor((f.start-45)/15)*15:M.cc})});return 'nodraw'},
 bgdel:v=>{ed('Background removed',()=>{const M=model(S.d);const B=Y_().bg||(Y_().bg=M.bg.map(b=>Object.assign({},b)));B.splice(+v,1)});return 'nodraw'},
 cxrep:(v,x)=>{ed('Report to',()=>{const o=Y_().cx[v]=Y_().cx[v]||{};if(x==='set')delete o.rep;else o.rep=x;if(!Object.keys(o).length)delete Y_().cx[v]});return 'nodraw'},
 cxoff:v=>{ed('Changed',()=>{const o=Y_().cx[v]=Y_().cx[v]||{};if(o.off)delete o.off;else o.off=1;if(!Object.keys(o).length)delete Y_().cx[v];S.pop=null});return 'nodraw'},cxclear:v=>{ed("Back to the day's call",()=>{delete Y_().cx[v];S.pop=null});return 'nodraw'},
 addsec:v=>{S.pop=S.pop==='addsec:'+v?null:'addsec:'+v},
 unhide:(v,x)=>{ed(`${SEC[v]} back`,()=>{S.lay.hidden=S.lay.hidden.filter(k=>k!==v);S.lay[x].push(v);normFront();normBack();S.pop=null});return 'nodraw'},
 moveup:v=>{ed('Moved to the front',()=>{S.lay.back=S.lay.back.filter(k=>k!==v);S.lay.front.push(v);S.pop=null});return 'nodraw'},
 newtxt:v=>{ed('Text block added',()=>{const k='t'+(Date.now()%1e6);S.lay.txt[k]={title:'Notes',body:''};S.lay[v].push(k);normBack();S.pop=null});return 'nodraw'},
 newpic:v=>{ed('Picture added',()=>{const k='p'+(Date.now()%1e6);S.lay.txt[k]={title:'Image',body:'Drop a picture here'};S.lay[v].push(k);normBack();S.pop=null});return 'nodraw'},
 sfx:v=>{ed('Off this day',()=>{(Y_().sfx[v]=Y_().sfx[v]||{}).x=1});return 'nodraw'},sfput:v=>{ed('Put back',()=>{delete Y_().sfx[v].x});return 'nodraw'},sfback:v=>{ed('Back to the Schedule’s wording',()=>{delete Y_().sfx[v].t});return 'nodraw'},
 resend:()=>{ed('Unticked for Rev '+((Y_().pend||Y_().rev+1)),()=>{const G=changes(S.d);if(G[0])Y_().ccWas=G[0].was;Y_().pend=Y_().pend||Y_().rev+1;G.forEach(g=>g.ids.forEach(id=>delete S.sent[S.d][id]))});return 'nodraw'},
 undochg:()=>{ed('Crew call back',()=>{const g=changes(S.d)[0];if(g)Y_().cc=g.was})|| 0;return 'nodraw'},
 reviewed:()=>{ed('Reviewed',()=>{const M=model(S.d);for(const id in S.sent[S.d])S.sent[S.d][id].cc=M.cc});return 'nodraw'},
 go:v=>{toast(v==='AccuWeather'?`Opens AccuWeather for Day ${S.d}`:`Opens ${v} at that field · ← comes back`)},pin:()=>{toast('Opens Day '+S.d+' on the Map page')},
 mz:v=>{S.map.z=Math.max(.5,Math.min(3,S.map.z*(+v>0?1.25:.8)))},mall:()=>{S.map.z=1;S.map.x=0;S.map.y=0},
 rtab:v=>{S.rtab=v},radd:v=>{ed('Reminder added',()=>{const id='r'+(Date.now()%1e6);S.rems.push({id,cat:v,txt:'',aud:['all'],days:'all',note:''});S.focus='rtx-'+id});return 'nodraw'},
 rdel:v=>{ed('Reminder removed',()=>{S.rems=S.rems.filter(r=>r.id!==v)});return 'nodraw'},'raud-x':(v,x)=>{ed('Changed',()=>{const r=S.rems.find(z=>z.id===v);r.aud.splice(+x,1);if(!r.aud.length)r.aud=['all']});return 'nodraw'},
 rday:(v,x)=>{ed('Changed',()=>{const r=S.rems.find(z=>z.id===v);let L=r.days.startsWith('d:')?r.days.slice(2).split(',').filter(Boolean):[];L=L.includes(x)?L.filter(y=>y!==x):L.concat([x]).sort();r.days='d:'+L.join(',')});return 'nodraw'},
 mall2:v=>{ed('Master sheet',()=>{S.mall=v==='1'});return 'nodraw'},rseed:()=>{ed('Saved for new productions',()=>{S.rseed=!S.rseed});return 'nodraw'},
 svopen:v=>{S.page='Days';S.d=S.svd;S.who=v},svfold:v=>{S.svOpen[v]=!S.svOpen[v]},
 cwreset:()=>{ed('Crew layout reset',()=>{S.lay.cw={left:LEFT0.slice(),right:RIGHT0.slice(),ppl:{},staff:'PRODUCTION STAFF'}});return 'nodraw'},
 fit:v=>{S.fit=v==='1'},rnscope:v=>{S.rnScope=v},rnclear:v=>{ed('Every-day label',()=>{delete S.lay.dayT[S.d][v];S.pop=null});return 'nodraw'}};
const tgt=()=>{const s=S.sel;if(!s)return null;return s.k==='part'?s.p:s.k==='sec'?'xb:'+s.key:s.k==='col'?'th:'+s.sec:s.k==='blk'?'strip':null};
const fm=p=>{const T=S.bw?S.fmtBW:S.fmt;return T[p]=T[p]||{}};
document.addEventListener('click',e=>{if(e.target.matches('input,select,textarea,option'))return;const a=e.target.closest('[data-a]');
 if(!a){const v=e.target.closest('#zoomer .v');if(v){startEdit(v);return}const p=e.target.closest('[data-p]');if(p&&e.target.closest('#zoomer')&&!e.target.closest('input,select,button')){S.sel={k:'part',p:p.dataset.p};S.pop=null;draw();return}
  if(S.pop&&!e.target.closest('.pop,.smenu,select,input')){S.pop=null;draw()}return}
 if(a.tagName==='A')e.preventDefault();const f=A[a.dataset.a];if(!f)return;e.stopPropagation();const r=f(a.dataset.v,a.dataset.x);if(r!=='nodraw')draw()});
// the second click of a double-click (the first one redraws the sheet, so the browser's own dblclick can miss it)
document.addEventListener('click',e=>{if(e.detail!==2)return;const th=e.target.closest('th[data-x]');if(th&&!view()&&!e.target.closest('.x,.rz')){S.sel={k:'col',sec:th.dataset.v,col:th.dataset.x};S.pop='rencol:'+th.dataset.v+'|'+th.dataset.x;draw();const i=$('rnIn');i&&i.focus();e.stopImmediatePropagation();return}const b=e.target.closest('.xb');if(b&&!view()){S.sel={k:'sec',key:b.dataset.v};S.pop='rename:'+b.dataset.v;S.rnScope='all';draw();const i=$('rnIn');i&&i.focus();e.stopImmediatePropagation()}},true);
document.addEventListener('change',e=>{const c=e.target.dataset.c;if(!c)return;const t=e.target,v=t.value,k=t.dataset.v;
 if(c==='see'){S=fresh(v);H=[];RD=[];hist();draw();return}
 if(c==='page'){S.page=v;draw();return}if(c==='who'){A.who(v);draw();return}if(c==='ptp'){S.ptp=t.checked?1:0;if(S.side==='plan')S.side='front';draw();return}
 if(c==='sent'){if(view())return;ed(t.checked?'Sent':'Sent taken back',()=>{const sn=S.sent[S.d]=S.sent[S.d]||{};const Y=Y_();if(t.checked){if(Y.pend){Y.rev=Y.pend;Y.pend=0}sn[k]={at:'now',cc:model(S.d).cc,rev:Y.rev}}else delete sn[k]});return}
 if(c==='font'){const p=tgt();if(p)ed('Font',()=>{fm(p).font=v});return}if(c==='sz'){const p=tgt();if(p)ed('Size',()=>{fm(p).sz=+v||''});return}
 if(c==='colw'){const s=S.sel;if(s&&s.k==='col')ed('Column width',()=>setW(s.sec,s.col,+v));return}
 if(c==='hgt'){const s=S.sel;if(s)ed('Height',()=>{const n=Math.max(0,+v||0);if(s.k==='col'){const h=S.lay.rowH=S.lay.rowH||{};if(n)h[s.sec]=n;else delete h[s.sec]}else if(n)S.lay.h[s.key]=n;else delete S.lay.h[s.key]});return}
 if(c==='rencol'){const [k1,c1]=k.split('|');ed('Renamed',()=>{const o=S.lay.colT=S.lay.colT||{};if(v.trim())o[k]=v.trim();else delete o[k];S.pop=null});return}
 if(c==='hex'){if(/^#?[0-9a-f]{6}$/i.test(v))ed('Theme',()=>{S.theme=(v[0]==='#'?v:'#'+v).toLowerCase()});else toast('Type a color like #BD5103');return}
 if(c==='credit'){ed('Credit',()=>{S.credit=t.checked});return}
 if(c==='blkT'){ed('Time',()=>{const b=S.lay.strip[+k];b.k=v;b.label={call:'Crew Call',onset:'On-Set Call',shoot:'Shooting Call',meal:'Meal',wrap:'Est. Wrap',meet:'Crew Meet'}[v]});return}
 if(c==='blkU'){ed('Line under',()=>{S.lay.strip[+k].under=v});return}
 if(c==='rename'){ed('Renamed',()=>{if(S.rnScope==='day'){(S.lay.dayT[S.d]=S.lay.dayT[S.d]||{})[k]=v}else if(S.lay.txt[k])S.lay.txt[k].title=v;else S.lay.title[k]=v;S.pop=null});return}
 if(c==='staff'){ed('Renamed',()=>{S.lay.cw.staff=v.toUpperCase()||'PRODUCTION STAFF'});return}
 if(c==='rmFor'){S.rmFor=v;return}if(c==='op'){ed(k,()=>{Y_().ops[k]=v;if(!v&&S.opOpen)delete S.opOpen[S.d+':'+k]});return}
 if(c==='wrapE'){const tt=parseT(v,840);if(tt===undefined){toast('Type a time like 3:00 PM');return}ed('Wraps early',()=>{const o=Y_().cx[k]=Y_().cx[k]||{};if(tt==null)delete o.wrapE;else o.wrapE=tt;if(!Object.keys(o).length)delete Y_().cx[k]});return}
 if(c==='rtxt'||c==='rnote'){const r=S.rems.find(z=>z.id===k);if(r)ed('Saved',()=>{r[c==='rtxt'?'txt':'note']=v});return}
 if(c==='raud'){if(!v)return;ed('Changed',()=>{const r=S.rems.find(z=>z.id===k);r.aud=r.aud.filter(a=>a!=='all'||v==='all');r.aud.push(v)});return}
 if(c==='rdays'){ed('Days',()=>{const r=S.rems.find(z=>z.id===k);r.days=v==='some'?'d:':v});return}
 if(c==='rshow'){S.rshow=v;draw();return}if(c==='wsd'){S.wsd=+v;draw();return}if(c==='wsp'){S.wsp=v;draw();return}});
function setW(sec,col,inches){const C=colsOf(sec),W=S.lay.colW[sec]=S.lay.colW[sec]||{};const i=C.findIndex(c=>c[0]===col);if(i<0)return false;const cur=W[col]||C[i][2];const nb=C[i+1]||C[i-1];if(!nb)return false;
 const nbw=W[nb[0]]||nb[2];const d=Math.max(.3,inches)-cur;if(nbw-d<.3)return false;W[col]=Math.round((cur+d)*100)/100;W[nb[0]]=Math.round((nbw-d)*100)/100}
// ---------- keys
document.addEventListener('keydown',e=>{if(e.target.id==='ved'||e.target.id==='ebIn')return;const inF=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);const mod=e.metaKey||e.ctrlKey;
 if(mod&&e.key.toLowerCase()==='z'&&!inF){e.preventDefault();if(e.shiftKey)redo();else undo();return}
 if(S.page!=='Days'||S.md){if(e.key==='Escape'&&S.md){S.md=null;draw()}return}if(inF)return;
 if(mod&&e.key.toLowerCase()==='p'){e.preventDefault();A.print('this');draw();return}
 if(mod&&(e.key.toLowerCase()==='b'||e.key.toLowerCase()==='i')){e.preventDefault();A.fx(e.key.toLowerCase());return}
 if(e.key==='Escape'){S.sel=null;S.pop=null;draw();return}
 if(e.key==='['||e.key===']'){const ks=Object.keys(DAYS0),i=ks.indexOf(String(S.d)),n=ks[i+(e.key===']'?1:-1)];if(n){A.day(n);draw()}return}
 if(e.altKey&&S.sel){if(S.sel.k==='col'&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();const s=S.sel.sec;ed('Row Height',()=>{const h=S.lay.rowH=S.lay.rowH||{};const n=Math.round(((h[s]||.2)+(e.key==='ArrowDown'?.05:-.05))*100)/100;if(n<=.2)delete h[s];else h[s]=n});return}if(S.sel.k==='col'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();const s=S.sel,C=colsOf(s.sec),c=C.find(x=>x[0]===s.col);const cur=(S.lay.colW[s.sec]||{})[s.col]||c[2];ed('Column width',()=>setW(s.sec,s.col,cur+(e.key==='ArrowRight'?.05:-.05)));return}
  if(S.sel.k==='sec'&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();const k=S.sel.key;ed('Height',()=>{const h=(S.lay.h[k]||0)+(e.key==='ArrowDown'?.25:-.25);if(h<=0)delete S.lay.h[k];else S.lay.h[k]=h});return}}
 if(e.key==='Enter'&&S.sel&&S.sel.k==='v'){e.preventDefault();startEdit($('v-'+S.sel.id.replace(/[^\w-]/g,'_')));return}
 if(e.key==='Tab'&&$('zoomer')){e.preventDefault();moveSel(e.shiftKey?-1:1,false);return}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){if(!$('zoomer'))return;e.preventDefault();moveSel(e.key==='ArrowRight'?1:-1,false);return}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!$('zoomer')||!S.sel||S.sel.k!=='v')return;e.preventDefault();moveVert(e.key==='ArrowDown'?1:-1);return}});
// ---------- drag: sections, crew groups and people, column edges, map
let DG=null;
document.addEventListener('dragstart',e=>{const b=e.target.closest&&e.target.closest('.xb,[data-dg],[data-dp],[data-rid]');if(!b||view()){return}DG=b.classList.contains('xb')?{k:'sec',v:b.dataset.v}:b.dataset.dg?{k:'grp',v:b.dataset.dg}:b.dataset.dp?{k:'ppl',v:b.dataset.dp}:{k:'rem',v:b.dataset.rid};try{e.dataTransfer.setData('text/plain',DG.v);e.dataTransfer.effectAllowed='move'}catch(x){}});
document.addEventListener('dragover',e=>{if(!DG)return;const t=DG.k==='sec'?e.target.closest('.xs'):DG.k==='rem'?e.target.closest('[data-rid],.sht'):e.target.closest('.cg,[data-side]');if(t){e.preventDefault();document.querySelectorAll('.drop').forEach(x=>x.classList.remove('drop'));t.classList.add('drop')}});
document.addEventListener('drop',e=>{if(!DG)return;e.preventDefault();const d=DG;DG=null;document.querySelectorAll('.drop').forEach(x=>x.classList.remove('drop'));
 if(d.k==='sec'){const t=e.target.closest('.xs');if(t)ed('Section moved',()=>dropSec(d.v,t.dataset.sec))}
 if(d.k==='grp'){const t=e.target.closest('.cg'),side=e.target.closest('[data-side]');ed('Group moved',()=>{const C=S.lay.cw;C.left=C.left.filter(g=>g!==d.v);C.right=C.right.filter(g=>g!==d.v);const sd=t?t.dataset.side:side?side.dataset.side:'left';const A=C[sd];const i=t?A.indexOf(t.dataset.g):-1;A.splice(i<0?A.length:i,0,d.v)})}
 if(d.k==='ppl'){const t=e.target.closest('.cg');if(t)ed('Moved',()=>{const c=CREW0.find(x=>x.id===d.v);const def=c.dept==='PRODUCTION'&&STAFF.test(c.title)?'STAFF':c.dept;if(t.dataset.g===def)delete S.lay.cw.ppl[d.v];else S.lay.cw.ppl[d.v]=t.dataset.g})}
 if(d.k==='rem'){const t=e.target.closest('[data-rid]');ed('Reminder moved',()=>{const r=S.rems.find(z=>z.id===d.v);const i=S.rems.indexOf(r);S.rems.splice(i,1);if(t){const o=S.rems.find(z=>z.id===t.dataset.rid);r.cat=o.cat;S.rems.splice(S.rems.indexOf(o),0,r)}else{const h=e.target.closest('.sht');const nm=h&&h.querySelector('.g');if(nm)r.cat=nm.textContent;S.rems.push(r)}})}});
document.addEventListener('dragend',()=>{DG=null;document.querySelectorAll('.drop').forEach(x=>x.classList.remove('drop'))});
document.addEventListener('pointerdown',e=>{if(view())return;const tdr=e.target.closest('#zoomer table.xt tbody td');if(tdr&&!e.target.closest('button,input,select,.v,.lk')){const q=tdr.getBoundingClientRect();if(q.bottom-e.clientY<5){const sec=((tdr.closest('table').querySelector('th[data-v]')||{}).dataset||{}).v;if(sec){e.preventDefault();const z=+$('zoomer').style.zoom||1,y0=e.clientY,h0=q.height/z/96,b=JSON.stringify(S);let mv0=false;const mv=ev=>{mv0=true;const h=S.lay.rowH=S.lay.rowH||{};h[sec]=Math.max(.2,Math.round((h0+(ev.clientY-y0)/z/96)*100)/100);draw()};const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(mv0){H.push(b);RD=[];toast('Row Height',1)}};addEventListener('pointermove',mv);addEventListener('pointerup',up);return}}}
 const rz=e.target.closest('[data-rz]'),mp=e.target.closest('#mapx'),mh=e.target.closest('[data-mh]');if(!rz&&!mp)return;if(e.target.closest('button'))return;
 e.preventDefault();const z=+(($('zoomer')||{}).style||{}).zoom||1,x0=e.clientX,y0=e.clientY,b=JSON.stringify(S);let moved=false;
 if(rz){const [sec,col]=rz.dataset.rz.split('|');const C=colsOf(sec),c=C.find(q=>q[0]===col),w0=(S.lay.colW[sec]||{})[col]||c[2];const W0=JSON.stringify(S.lay.colW);
  const mv=ev=>{moved=true;S.lay.colW=JSON.parse(W0);setW(sec,col,w0+(ev.clientX-x0)/z/96);draw()};const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(moved){H.push(b);toast('Column width',1)}};addEventListener('pointermove',mv);addEventListener('pointerup',up);return}
 const m0=cl(S.map);const mv=ev=>{moved=true;if(mh)S.map.h=Math.max(140,Math.min(520,m0.h+(ev.clientY-y0)/z));else{S.map.x=m0.x+(ev.clientX-x0)/z;S.map.y=m0.y+(ev.clientY-y0)/z}const m=$('mapx');if(m){m.style.height=S.map.h+'px';const g=m.querySelector('svg g');g.style.transform=`translate(${S.map.x}px,${S.map.y}px) scale(${S.map.z})`}};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(moved){H.push(b);draw()}};addEventListener('pointermove',mv);addEventListener('pointerup',up)});
addEventListener('resize',()=>{if($('zoomer'))$('zoomer').style.zoom=zoomOf()});
document.addEventListener('focusin',e=>{if(e.target.classList&&e.target.classList.contains('v')&&S.page==='Days'){S.sel={k:'v',id:e.target.dataset.v}}});
S=fresh('s');draw();if(S.focus){}
