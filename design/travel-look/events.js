// ---------- maps for the sample's other days: each set from its location, hospital and parking from the location record
for(const d of Object.keys(DAYS0).map(Number))if(!S.map[d])S.map[d]=defMap(d);
function defMap(d){const L=DAYS0[d].locs;const pins=L.map((n,i)=>({k:'s'+(i+1),set:i+1,x:330+i*300,y:260+i*70}));L.forEach((n,i)=>{const b=(LOCS0[n]||{}).backup;if(b)pins.push({k:'b'+(i+1),bk:i+1,x:b.x,y:b.y})});const l0=LOCS0[L[0]];
 return {pins,places:[{id:'hosp',ty:'hosp',name:l0.hosp,addr:HOSPAD,from:'loc',x:1080,y:110},{id:'park',ty:'park',name:l0.parking,addr:l0.address,from:'loc',x:260,y:330}],lunch:'s1',base:'street',size:'auto',z:1,x:0,y:0,lines:[],notes:[],fold:{}}}
const freshAll=m=>{const s=fresh(m);if(!s.blank)for(const d of Object.keys(DAYS0).map(Number))if(d!==1)s.map[d]=defMap(d);return s};
// ---------- actions
const move=(arr,f)=>{const i=arr.findIndex(f);return i<0?null:arr.splice(i,1)[0]};
function toOwn(P,ids){const g=(P.own.in||[]).find(x=>x.to==='set')||(P.own.in=P.own.in||[],P.own.in[P.own.in.push({id:'g'+Date.now().toString(36),mode:'Subway',to:'set',ppl:[]})-1]);for(const id of ids)if(!g.ppl.some(x=>x[0]===id))g.ppl.push([id,null])}
const unAdd=(P,ph,ids)=>{P.un=P.un||{in:[],mv:[],home:[]};const L=P.un[ph]=P.un[ph]||[];for(const id of ids)if(!L.includes(id))L.push(id)};
const unDel=(P,id,ph)=>{for(const k in P.un||{})if(!ph||k===ph)P.un[k]=P.un[k].filter(x=>x!==id)};
function rmRow(id){ed('Row Removed',()=>{const P=P_();const v=move(P.veh,x=>x.id===id);S.rmenu=null;if(v){for(const ph of ['in','mv','home']){const ids=[...new Set((v[ph]||[]).flatMap(s=>s.who||[]))];unAdd(P,ph,ids)}if(S.dock&&S.dock.id===id)S.dock=null;S.sel=null;return}
 if(move(P.err||[],x=>x.id===id)){S.sel=null;return}
 for(const ph in P.own){const g=move(P.own[ph],x=>x.id===id);if(g){unAdd(P,ph,g.ppl.map(p=>p[0]));S.sel=null;return}}return false})}
function unTo(ph,id,to){ed(`${fn(id)} Assigned`,()=>{const P=P_();unDel(P,id,ph);if(to==='own'){const L=P.own[ph]=P.own[ph]||[];let g=L.find(x=>x.to===(ph==='in'?'set':ph==='mv'?'set2':'home'))||L.find(x=>ph!=='in');if(!g){g={id:'g'+Date.now().toString(36),mode:'Subway',to:ph==='in'?'set':ph==='mv'?'set2':'home',ppl:[]};L.push(g)}g.ppl.push([id,null]);return}
 const v=P.veh.find(x=>x.id===to);if(!v||!v[ph])return false;const st=v[ph];if(ph==='in'){const mi=st.findIndex(s=>s.k==='meet');if(mi>=0)st[mi].who=(st[mi].who||[]).concat(id);else st.splice(st.length-1,0,{k:'pick',p:PP[id].home,who:[id],leg:[null,'Drive']})}else{st[0].who=(st[0].who||[]).concat(id);if(ph==='home')st.splice(st.length-1,0,{k:'drop',p:PP[id].home,who:[id],leg:[null,'Drive']})}})}
function pullPerson(P,id){unDel(P,id,'in');for(const ph in P.own)for(const g of P.own[ph]){const i=g.ppl.findIndex(x=>x[0]===id);if(i>=0&&ph==='in')g.ppl.splice(i,1)}P.own.in=P.own.in.filter(g=>g.ppl.length||g.keep)}
function dropOn(pid,rowId){ed(`${fn(pid)} Moved`,()=>{const P=P_();const v=P.veh.find(x=>x.id===rowId);if(v){pullPerson(P,pid);for(const ph of ['in','mv','home'])(v[ph]||[]).forEach(s=>{if(s.who)s.who=s.who.filter(x=>x!==pid)});const st=v.in;const mi=st.findIndex(s=>s.k==='meet');
  if(mi>=0)st[mi].who=(st[mi].who||[]).concat(pid);else st.splice(st.length-1,0,{k:'pick',p:PP[pid].home,who:[pid],leg:[null,'Drive']});return}
 const g=(P.own.in||[]).find(x=>x.id===rowId);if(g){if(g.ppl.some(x=>x[0]===pid))return false;pullPerson(P,pid);P.veh.forEach(v=>['in','mv','home'].forEach(ph=>(v[ph]||[]).forEach(s=>{if(s.who)s.who=s.who.filter(x=>x!==pid)})));g.ppl.push([pid,null]);return}return false})}
function go(to){if(PAGEF[to]){S.page=to;S.md=null;S.pm=false;S.mpop=null;draw();if(to==='Days'&&$('ccIn'))$('ccIn').focus({preventScroll:true});return}toast(`Opens ${to}`)}
function legRef(v){const [rid,ph_,i]=v.split(':');const P=P_();if(S.md&&S.md.k==='pleg'){const g=Object.values(P.own).flat().find(x=>x.id===rid);return {get:()=>{const p=g.ppl.find(x=>x[0]===i);return [p[1],g.mode]},set:(m,mode)=>{const p=g.ppl.find(x=>x[0]===i);if(m!==undefined)p[1]=m;if(mode)g.mode=mode}}}
 const veh=P.veh.find(x=>x.id===rid);const s=veh[ph_][+i];return {get:()=>s.leg,set:(m,mode)=>{if(m!==undefined)s.leg[0]=m;if(mode)s.leg[1]=mode}}}
const A={page:v=>{S.page=v;S.mpop=null;S.pm=false;S.tool=null;draw()},
 day:v=>{if(!v||!DAYS0[v])return;S.d=+v;S.dock=null;S.sel=null;S.rs=false;S.mpop=null;S.msel=null;S.rmenu=null;draw()},
 phase:v=>{S.ph=v;S.sel=null;S.rmenu=null;if(S.dock&&S.dock.k==='v')void 0;draw()},
 go,share:()=>{S.pm=false;S.md={k:'share'};draw()},pm:()=>{S.pm=!S.pm;draw()},print:v=>{S.pm=false;S.md={k:'print',v};draw()},keys:()=>{S.md={k:'keys'};draw()},
 reset:v=>{if(v===undefined||v===''){S.rs=true;draw();return}if(v==='0'){S.rs=false;draw();return}S.rs=false;ed(`Day ${S.d} Started Over`,()=>{const P=P_();const ids=DAYPP[S.d];P.veh=[];P.err=[];const crew=ids.filter(i=>!PP[i].cast),cast=ids.filter(i=>PP[i].cast);
  P.own={in:(P.meet?[{id:'r1',mode:'Subway',to:'meet',ppl:crew.map(i=>[i,null]),after:[10,'Drive']}]:[]).concat([{id:'r2',mode:'Subway',to:'set',ppl:(P.meet?cast:ids).map(i=>[i,null])}]),home:[{id:'r3',mode:'Subway',to:'home',ppl:ids.map(i=>[i,null])}]};if(P.moveAt)P.own.mv=[{id:'r4',mode:'Subway',to:'set2',ppl:ids.map(i=>[i,null]),first:[null,'Subway']}];delete P.change;S.dock=null})},
 vpick:v=>{S.dock={k:'v',id:v};S.sel=v;S.rmenu=null;draw()},gpick:v=>{S.sel=v;S.dock=null;draw()},ppick:v=>{S.dock={k:'p',id:v};draw()},dockx:()=>{S.dock=null;draw()},
 reimb:v=>ed('Reimbursed Changed',()=>{const x=P_().veh.find(y=>y.id===v);x.reimb=!x.reimb}),
 unto:v=>{const [ph,id,to]=v.split(':');unTo(ph,id,to)},cgo:v=>{S.cg=S.cg===v?null:v;draw()},gearfix:v=>{S.dock=null;draw();const x=$('gr-'+v.replace(/\W/g,'')+'-0');if(x){x.scrollIntoView({block:'nearest'});x.focus({preventScroll:true})}},rowmenu:v=>{S.rmenu=S.rmenu===v?null:v;S.sel=v;draw()},rmrow:rmRow,gopen:v=>{S.open[v]=!S.open[v];S.rmenu=null;draw()},
 leg:v=>{S.md={k:'leg',v};draw()},pleg:v=>{const [g,p]=v.split(':');if(!g)return;S.md={k:'pleg',v:`${g}:_:${p}`};draw()},
 fixleave:v=>{const [id,t]=v.split(':');ed('Departure Changed',()=>{P_().veh.find(x=>x.id===id).leave=+t;delete P_().change})},
 fixown:v=>{const [id,p]=v.split(':');ed(`${fn(p)} Goes Own Way`,()=>{const P=P_(),x=P.veh.find(y=>y.id===id);for(const ph of ['in','mv','home'])(x[ph]||[]).forEach(s=>{if(s.who)s.who=s.who.filter(w=>w!==p)});x.in=x.in.filter((s,i)=>!(s.k==='pick'&&!(s.who||[]).length));toOwn(P,[p])})},
 addv:()=>ed('Vehicle Added',()=>{const P=P_(),id='v'+Date.now().toString(36);P.veh.push({id,name:'',kind:'Rental',seats:5,color:'#1f6f7a',driver:'',in:[{k:'start',p:'Driver’s home',who:[]},{k:'set',set:1,leg:[null,'Drive']}],home:[{k:'start',set:P.sets.length||1,who:[]},{k:'home',p:'Driver’s home',leg:[null,'Drive']}]});S.dock={k:'v',id};S.sel=id;setTimeout(()=>$('vName')&&$('vName').focus({preventScroll:true}),0)}),
 addride:()=>{S.md={k:'ride'};draw()},rideadd:()=>{const ids=[...document.querySelectorAll('#mdl [data-rw]:checked')].map(x=>x.dataset.rw),re=$('rRe').checked;if(!ids.length){toast('Pick Who Rides');return}S.md=null;ed('Rideshare Added',()=>{const P=P_();ids.forEach(id=>pullPerson(P,id));const [a,...rest]=ids;P.veh.push({id:'r'+Date.now().toString(36),name:'Rideshare',kind:'Rideshare',seats:4,color:'#2f5d8a',reimb:re,driver:null,skip:true,in:[{k:'start',p:fn(a)+'’s home',near:PP[a].home,who:[a]}].concat(rest.map(x=>({k:'pick',p:PP[x].home,who:[x],leg:[null,'Drive']}))).concat([{k:'set',set:1,leg:[null,'Drive']}])})})},
 meetask:v=>{S.mdPick=null;S.md={k:'meet',v};draw()},mdpick:v=>{S.mdPick=v;draw()},mdall:v=>{S.mdAll=v==='1';draw()},
 meetset:v=>{const k=S.mdPick;if(!k){toast('Pick a Place');return}S.md=null;ed('Crew Meet Set',()=>{const o=OPS.find(x=>x[0]===k);const m=o?{name:o[1],addr:o[2]}:{name:fn(k.slice(2))+'’s home',home:k.slice(2),addr:PP[k.slice(2)].addr||PP[k.slice(2)].home};for(const P of (S.mdAll&&v!=='mv'?Object.values(S.P):[P_()]))if(v==='mv')P.mvMeet=m;else{const had=!!P.meet;P.meet=m;if(!had){const g=(P.own.in||[]).find(x=>x.to==='set');if(g){const crew=g.ppl.filter(x=>!PP[x[0]].cast);g.ppl=g.ppl.filter(x=>PP[x[0]].cast);P.own.in.unshift({id:'gm'+Date.now().toString(36),mode:'Subway',to:'meet',ppl:crew,after:[10,'Drive']});P.own.in=P.own.in.filter(x=>x.ppl.length)}}}})},
 meetdel:v=>ed('Crew Meet Removed · Crew Call Kept',()=>{const P=P_();if(v==='mv'){P.mvMeet=null;(P.own.mv||[]).forEach(g=>{if(g.to==='mvmeet')g.to='set2'});return}P.meet=null;for(const x of P.veh){x.in=x.in.filter(s=>s.k!=='meet');x.skip=true}(P.own.in||[]).forEach(g=>{if(g.to==='meet')g.to='set'})}),
 errand:v=>{S.md={k:'errand',v};draw()},errsave:v=>{const t=parseT($('eT').value,600);if(t===undefined){toast('Type a time like 12:10 PM');return}const num=x=>{const n=$(x).value.trim();return n===''?null:Math.max(0,parseInt(n)||0)};const e={what:$('eWhat').value.trim()||'Errand',who:[...document.querySelectorAll('#mdl [data-ew]:checked')].map(x=>x.dataset.ew),from:$('eFrom').value.trim(),t,where:$('eWhere').value.trim(),lg1:[num('eM1'),$('eHow').value],back:$('eBack').value,lg2:[num('eM2'),$('eBack').value.startsWith('v')?'Drive':$('eBack').value],to:$('eTo').value};S.md=null;
  ed(v?'Errand Saved':'Errand Added',()=>{const P=P_();P.err=P.err||[];if(v)Object.assign(P.err.find(x=>x.id===v),e);else P.err.push(Object.assign({id:'e'+Date.now().toString(36),ph:S.ph},e))})},
 errdel:v=>{S.md=null;ed('Errand Removed',()=>{P_().err=P_().err.filter(x=>x.id!==v)})},
 rules:()=>{S.md={k:'rules'};draw()},radd:()=>ed('Rule Added',()=>{const t=$('rNew').value;S.rules.push({t,a:DAYPP[S.d][0],b:DAYPP[S.d][1],on:true})}),rdel:v=>ed('Rule Removed',()=>{S.rules.splice(+v,1)}),
 fadd:()=>{const v=$('fNew').value.trim();if(!v)return;ed('Added',()=>{S.first.push(v)})},fdel:v=>ed('Removed',()=>{S.first.splice(+v,1)}),
 copy:()=>{S.md={k:'copy'};draw()},copygo:v=>{S.md=null;ed(`Copied from Day ${v}`,()=>{const P=P_(),src=S.P[v];P.meet=src.meet?cl(src.meet):P.meet;P.veh=cl(src.veh).map(x=>{x.leave=null;['in','mv','home'].forEach(ph=>{if(!x[ph])return;if(ph==='mv'&&!P.moveAt){delete x.mv;return}x[ph].forEach(s=>{if(s.set)s.set=Math.min(s.set,P.sets.length)})});return x});const moved=new Set(P.veh.flatMap(x=>x.in.flatMap(s=>s.who||[])));P.own.in.forEach(g=>g.ppl=g.ppl.filter(p=>!moved.has(p[0])));P.own.in=P.own.in.filter(g=>g.ppl.length||g.keep)})},
 suggest:()=>{S.md={k:'suggest'};draw()},sguse:()=>{S.md=null;ed('Suggested Plan Used',()=>{P_().veh.forEach(v=>{v.leave=null});delete P_().change})},
 ckopen:()=>{S.ckOpen=!S.ckOpen;draw()},
 chkeep:()=>ed('Kept',()=>{delete P_().change}),chfix:()=>ed('Departure Changed',()=>{const c=P_().change;P_().veh.find(x=>x.id===c.veh).leave=c.fix;delete P_().change}),
 vset:v=>{const [id,f,k]=v.split(':');ed('Changed',()=>vSet(id,f,k))},
 rph:v=>{S.rph=v;draw()},
 rmv:v=>{const [id,ph,i,d]=v.split(':');ed('Stop Moved',()=>{const x=P_().veh.find(y=>y.id===id),st=x[ph],a=+i,b=a+(+d);if(b<1||b>st.length-2)return false;[st[a],st[b]]=[st[b],st[a]];relegs(st,ph)})},
 rdel2:v=>{const [id,ph,i]=v.split(':');ed('Stop Taken Off',()=>{const x=P_().veh.find(y=>y.id===id),st=x[ph];st.splice(+i,1);relegs(st,ph)})},
 radd2:v=>{const [id,ph]=v.split(':');const k=$('rsKind').value,pl=($('rsPlace')||{value:''}).value.trim();const who=[...document.querySelectorAll('[data-rw2]:checked')].map(x=>x.dataset.rw2);if(k==='place'&&!pl){toast('Type Where');$('rsPlace').focus();return}
  if((k==='pick'||k==='drop')&&!who.length){toast(k==='pick'?'Tick Who Gets Picked Up':'Tick Who Gets Dropped Off');return}
  ed(who.length&&pl?`${who.map(fn).join(', ')} · ${k==='pick'?'Picked Up':'Dropped Off'} at ${pl}`:'Stop Added',()=>{const P=P_(),x=P.veh.find(y=>y.id===id),st=x[ph];const ins=s=>st.splice(st.length-1,0,s);const same=(a,b)=>String(a||'').trim().toLowerCase()===String(b||'').trim().toLowerCase();
  if(k==='meet')ins({k:'meet'});else if(k.startsWith('set:'))ins({k:'stop',set:+k.slice(4)});
  else if(k==='pick'||k==='drop'){who.forEach(p=>{st.forEach(s=>{if(s.k===k&&s.who)s.who=s.who.filter(w=>w!==p)});if(k==='pick')pullPerson(P,p)});for(let i=st.length-2;i>0;i--)if(st[i].k===k&&!(st[i].who||[]).length)st.splice(i,1);
   if(pl){const ex=st.find(s=>s.k===k&&same(s.p,pl));if(ex)ex.who=[...new Set(ex.who.concat(who))];else ins({k,p:pl,who})}
   else who.forEach(p=>{const ex=st.find(s=>s.k===k&&same(s.p,PP[p].home));if(ex)ex.who.push(p);else ins({k,p:PP[p].home,who:[p]})})}
  else ins({k:'stop',p:pl});relegs(st,ph)})},
 vout:v=>{const [id,t]=v.split(':');ed('Leaves the Crew Meet Changed',()=>{P_().veh.find(x=>x.id===id).out=+t})},
 eleave:v=>{const [id,t]=v.split(':');ed('Errand Changed',()=>{P_().err.find(x=>x.id===id).t=+t})},
 ridedel:v=>{const [id,p]=v.split(':');ed(`${fn(p)} Taken Off`,()=>{const P=P_(),x=P.veh.find(y=>y.id===id);x.in=x.in.filter(s=>!(s.k==='pick'&&(s.who||[]).includes(p)));x.in.forEach(s=>{if(s.who)s.who=s.who.filter(w=>w!==p)});unAdd(P,'in',[p])})},
 addown:()=>{S.md={k:'own',how:'Walk',to:S.ph==='home'?'home':P_().meet&&S.ph==='in'?'meet':'set'};draw()},
 ownhow:v=>{S.md.how=v;draw()},ownto:v=>{S.md.to=v;draw()},
 ownadd:()=>{const {how,to}=S.md;S.md=null;ed('Own Way Row Added',()=>{const P=P_();P.own[S.ph]=P.own[S.ph]||[];if(P.own[S.ph].some(g=>g.mode===how&&g.to===to))return false;P.own[S.ph].push({id:'o'+Date.now().toString(36),keep:1,mode:how,to,ppl:[],after:to==='meet'?[10,'Drive']:null,first:S.ph==='mv'?[null,how]:null})})},
 pset:v=>{const [id,f,k]=v.split(':');ed('Changed',()=>{const P=P_();P.ppl=P.ppl||{};const p=P.ppl[id]=P.ppl[id]||{};if(p[f]===k)return false;p[f]=k;if(f==='how'&&(k==='set'||k==='meet'))A_fixown(P,id)})},
 mz:v=>{const M=mapM();const z=Math.max(.5,Math.min(3,M.z*(v>0?1.25:.8)));M.x=500-(500-M.x)*z/M.z;M.y=310-(310-M.y)*z/M.z;M.z=z;draw()},
 fit:()=>{const M=mapM();M.z=1;M.x=0;M.y=0;draw()},base:v=>ed('',()=>{const M=mapM();if(M.base===v)return false;M.base=v}),tool:v=>{S.tool=S.tool===v?null:v;S.lineA=null;S.mpop=null;draw()},
 mfold:v=>{S.mfold[v]=!S.mfold[v];draw()},mpick:v=>{S.msel=S.msel===v?null:v;draw()},
 lunch:v=>ed('Lunch Moved',()=>{const M=mapM();if(!v)return false;M.lunch=M.lunch===v?null:v;if(S.ph==='lunch'&&!lunchAway())S.ph='in'}),
 lunchleg:()=>{S.md={k:'lunchleg'};draw()},llmode:v=>ed('',()=>{const L=S.lunchLeg[S.d]=S.lunchLeg[S.d]||{m:null,mode:'Walk'};if(L.mode===v)return false;L.mode=v}),llmin:v=>ed('',()=>{const L=S.lunchLeg[S.d]=S.lunchLeg[S.d]||{m:null,mode:'Walk'};L.m=Math.max(0,(L.m||0)+(+v))}),ptype:v=>{const [id,t]=v.split(':');ed('',()=>{const p=mapM().places.find(x=>x.id===id);if(p.ty===t)return false;p.ty=t})},
 pdel:v=>ed('Place Removed',()=>{const M=mapM();M.places=M.places.filter(x=>x.id!==v);if(S.msel==='pl:'+v)S.msel=null}),
 addplace:()=>{const id='p'+Date.now().toString(36);ed('',()=>{mapM().places.push({id,ty:'park',name:'',addr:'',day:1,x:520,y:300})});S.mfold.Nearby=false;draw();const e=$('plnm-'+id);if(e)e.focus({preventScroll:true})},
 chip:(v,el)=>{const b=$('mapbox');if(!b){S.page='Map'}const r=el&&el.getBoundingClientRect(),br=b?b.getBoundingClientRect():{left:0,top:0,width:600};let x=r?r.left-br.left:40,y=r?r.bottom-br.top+6:40;x=Math.max(4,Math.min(x,br.width-250));S.mpop={k:'chip',v,x,y};draw()},
 cmode:v=>{const k=S.mpop.v;ed('',()=>{S.legOv=S.legOv||{};const cur=S.legOv[k]||curLeg(k);S.legOv[k]={m:cur.m,mode:v}})},
 cmin:v=>{const k=S.mpop.v;ed('',()=>{S.legOv=S.legOv||{};const cur=S.legOv[k]||curLeg(k);S.legOv[k]={m:Math.max(0,(cur.m||0)+(+v)),mode:cur.mode}})},
 mpopx:()=>{S.mpop=null;S.tool=null;draw()},noteok:()=>{const t=$('noteIn').value.trim();const p=S.mpop;S.mpop=null;S.tool=null;if(!t){draw();return}ed('Note Added',()=>{const M=mapM();M.notes.push({id:'n'+Date.now().toString(36),t,x:(p.mx-M.x)/M.z,y:(p.my-M.y)/M.z})})},
 mx:()=>{S.md=null;draw()},
 lmode:v=>ed('',()=>{const L=legRef(S.md.v);if(L.get()[1]===v)return false;L.set(undefined,v)}),lmin:v=>ed('',()=>{const L=legRef(S.md.v);L.set(Math.max(0,(L.get()[0]||0)+(+v)))})};
function vSet(id,f,k){const P=P_(),x=P.veh.find(y=>y.id===id);const home0=()=>({k:'start',p:x.driver?fn(x.driver)+'’s home':'Driver’s home',near:x.driver?PP[x.driver].home:'',who:x.driver?[x.driver]:[],tags:(x.in[0]||{}).tags});
 if(f==='kind'){if(x.kind===k)return false;x.kind=k;if(k==='Rental'&&!x.rent)x.rent={house:'',addr:'',open:480,close:1080,pick:'before',ret:'after'};return}
 if(f==='reimb'){x.reimb=k==='1';return}if(f==='xl'){x.xl=k==='1';return}
 if(f==='skip'){const mi=x.in.findIndex(s=>s.k==='meet');if(k==='1'){if(mi<0)return false;const m=x.in.splice(mi,1)[0];if(m.who&&m.who.length)x.in.splice(mi,0,{k:'pick',p:P.meet.addr,who:m.who,leg:m.leg});x.skip=true;x.out=null}else{if(mi>=0)return false;x.in.splice(x.in.length-1,0,{k:'meet',leg:[null,'Drive']});x.skip=false}return}
 if(f==='start'){if((x.start||'home')===k)return false;x.start=k;const mi=x.in.findIndex(s=>s.k==='meet');
  if(k==='meet'){if(mi>0)x.in.splice(mi,1);x.in[0]={k:'meet',who:x.in[0].who,tags:x.in[0].tags};x.skip=false}else if(k==='last'){if(x.in[0].k==='meet')x.in[0]=home0();const ln=lastNight(x);x.in[0].p=ln.split(' · ')[0].replace(/^At /,'');x.in[0].near=''}else{x.in[0]=Object.assign(home0(),{who:x.in[0].who,tags:x.in[0].tags})}return}
 if(f==='first'||f==='last'){x.rent[f]=+k;if(x.rent.first>x.rent.last){if(f==='first')x.rent.last=+k;else x.rent.first=+k}vSet(id,'pick',x.rent.pick);vSet(id,'ret',x.rent.ret);return}
 if(f==='pick'){x.rent.pick=k;x.in=x.in.filter(s=>s.k!=='rent');if(k==='morning'&&S.d===x.rent.first)x.in.splice(1,0,{k:'rent',p:x.rent.house||'Rental House',leg:[null,'Drive']});return}
 if(f==='ret'){x.rent.ret=k;if(k!=='wrap'&&x.tonight==='rent')x.tonight='home';if(!x.home)return;x.home=x.home.filter(s=>s.k!=='rent');if(k==='wrap'&&S.d===x.rent.last)x.home.splice(x.home.length-1,0,{k:'rent',p:x.rent.house||'Rental House',leg:[null,'Drive']});return}
 if(f==='hret'){if((x.hret||'straight')===k)return false;x.hret=k;if(!x.home)return;x.home=x.home.filter(s=>s.k!=='meet');if(k==='meetfirst')x.home.splice(1,0,{k:'meet',leg:[null,'Drive']});if(k==='dropfirst')x.home.splice(x.home.length-1,0,{k:'meet',leg:[null,'Drive']});return}
 if(f==='tonight'){if((x.tonight||'home')===k)return false;x.tonight=k;if(!x.home)return;const L=x.home[x.home.length-1];if(k==='home'){L.p=x.driver?fn(x.driver)+'’s home':'Driver’s home';L.near=x.driver?PP[x.driver].home:''}else{L.p=tonightOf(x);L.near=''}return}
 x[f]=k}
function regroup(P,id,mode){const all=Object.values(P.own).flat();const g=(P.own.in||[]).find(x=>x.ppl.some(p=>p[0]===id));if(!g){toOwn(P,[id]);return regroup(P,id,mode)}if(g.mode===mode)return false;const pp=g.ppl.find(p=>p[0]===id);g.ppl=g.ppl.filter(p=>p[0]!==id);
 let t=P.own.in.find(x=>x.mode===mode&&x.to===g.to);if(!t){t={id:'o'+Date.now().toString(36),mode,to:g.to,ppl:[],after:g.after};P.own.in.push(t)}t.ppl.push([id,null]);P.own.in=P.own.in.filter(x=>x.ppl.length)}
function legMem(){const m={};const P=P_();const nm2=(s,ph)=>s.set?'set'+s.set:s.k==='meet'?'meet':s.p;for(const v of P.veh)for(const ph of ['in','mv','home'])(v[ph]||[]).forEach((s,i)=>{if(i&&s.leg&&s.leg[0]!=null)m[nm2(v[ph][i-1])+'→'+nm2(s)]=s.leg});return [m,nm2]}
function relegs(st,ph){const [m,nm2]=legMem();st.forEach((s,i)=>{if(!i){delete s.leg;return}const k=nm2(st[i-1])+'→'+nm2(s);s.leg=m[k]?[...m[k]]:[null,'Drive']})}
function A_fixown(P,id){for(const v of P.veh)['in','mv','home'].forEach(ph=>(v[ph]||[]).forEach(s=>{if(s.who&&v.driver!==id)s.who=s.who.filter(w=>w!==id)}));toOwn(P,[id])}
const curLeg=k=>{const b=baseL().find(x=>x.k===k);if(b)return {m:b.m,mode:b.mode};const l=mapM().lines.find(x=>x.k===k);return {m:l?l.m:null,mode:l?l.mode:'Walk'}};
document.addEventListener('click',e=>{if(e.target.matches('input,select,textarea,option,label'))return;const a=e.target.closest('[data-a]');
 if(!a){if(S.pm&&!e.target.closest('.pm')){S.pm=false;draw();return}if(S.rmenu&&!e.target.closest('.rm')){S.rmenu=null;draw();return}const r=e.target.closest('[data-row]');if(r&&!e.target.closest('a')&&S.page==='Travel'){S.sel=r.dataset.row;draw()}return}
 e.preventDefault();if(a.disabled)return;const f=A[a.dataset.a];if(f)f(a.dataset.v,a)});
document.addEventListener('input',e=>{if(e.target.dataset.c==='find'){S.find=e.target.value;draw()}});
document.addEventListener('change',e=>{const c=e.target.dataset.c;if(!c||c==='find')return;const t=e.target,v=t.value,k=t.dataset.v;const P=S.P[S.d];
 const T=(x,near)=>{const r=parseT(x,near);if(r===undefined){toast('Type a time like 6:30 AM');draw();return false}return r};
 if(c==='see'){S=freshAll(v);H=[];RD=[];hist();draw();return}
 if(c==='unto'){if(v){const [ph,id]=k.split(':');unTo(ph,id,v)}return}if(c==='page'){A.page(v);return}if(c==='day'){A.day(v);return}
 if(c==='pers'){S.persId=v;S.md={k:'print',v:'pers'};draw();return}
 if(c==='bw'){S.bw=t.checked;draw();return}if(c==='credit'){S.credit=t.checked;draw();return}
 const E=(m,f)=>ed(m,f);
 if(c==='li'||c==='lo')return E('Changed',()=>{const n=Math.max(0,parseInt(v)||0);if(P[c]===n)return false;P[c]=n});
 if(c==='ccIn')return E('Crew Call Changed',()=>{const r=T(v,S.cc[S.d]);if(r===false||r==null)return false;if(S.cc[S.d]===r)return false;S.cc[S.d]=r});
 if(c==='gear')return E('Gear Changed',()=>{const f=+t.dataset.f;P.gear[k]=P.gear[k]||['',''];if(P.gear[k][f]===v)return false;P.gear[k][f]=v});
 const veh=()=>P.veh.find(x=>x.id===k);
 if(c==='vname')return E('',()=>{if(veh().name===v.trim())return false;veh().name=v.trim()});
 if(c==='vseats')return E('',()=>{veh().seats=Math.max(1,parseInt(v)||1)});if(c==='vcolor')return E('',()=>{veh().color=v});if(c==='vsec')return E('',()=>{veh().sec=v});if(c==='vpark')return E('',()=>{veh().park=v});
 if(c==='vdrv')return E('Driver Changed',()=>{const x=veh();x.driver=v;if(x.in[0]){x.in[0].who=v?[v]:[];x.in[0].p=v?fn(v)+'’s home':'Driver’s home';x.in[0].near=v?PP[v].home:''}pullPerson(P,v)});
 if(c==='vleave')return E('Departure Changed',()=>{const r=T(v,360);if(r===false)return false;veh().leave=r});
 const pp=()=>{P.ppl=P.ppl||{};return P.ppl[k]=P.ppl[k]||{}};
 if(c==='rskind'){S.rk=v;draw();return}
 if(c==='llmin')return E('Minutes Changed',()=>{const L=S.lunchLeg[S.d]=S.lunchLeg[S.d]||{m:null,mode:'Walk'};L.m=v===''?null:Math.max(0,parseInt(v)||0)});
 if(c==='vxl')return E('',()=>{veh().xl=t.checked});
 if(c==='rfirst'||c==='rlast')return E('Rental Days Changed',()=>vSet(k,c.slice(1),v));
 if(c==='vtonp')return E('',()=>{const x=veh();x.tonightP=v.trim();if(x.home&&x.tonight==='place')x.home[x.home.length-1].p=tonightOf(x)});
 if(c==='vstartp')return E('',()=>{const x=veh();x.startP=v.trim();if(x.start==='place')x.in[0].p=x.startP||x.sec||'Pacific St Lot'});
 if(c==='rhouse'||c==='raddr')return E('',()=>{const x=veh();x.rent[c==='rhouse'?'house':'addr']=v.trim();['in','home'].forEach(ph=>(x[ph]||[]).forEach(s=>{if(s.k==='rent')s.p=x.rent.house}))});
 if(c==='ropen'||c==='rclose')return E('Hours Changed',()=>{const r=T(v,600);if(r===false||r==null)return false;veh().rent[c==='ropen'?'open':'close']=r});
 if(c==='vout')return E('Leaves the Crew Meet Changed',()=>{const r=T(v,360);if(r===false)return false;veh().out=r});
 if(c==='pfrom')return E('',()=>{pp().from=v});if(c==='ppick')return E('Pickup Spot Changed',()=>{const spot=v.trim();pp().pick=spot;const x=P.veh.find(y=>(y.in||[]).some(s=>s.k==='pick'&&(s.who||[]).includes(k)));if(!x)return;const st=x.in,same=(a,b)=>String(a||'').trim().toLowerCase()===String(b||'').trim().toLowerCase();const i=st.findIndex(s=>s.k==='pick'&&(s.who||[]).includes(k));const to=spot||PP[k].home;if(same(st[i].p,to))return false;
  st[i].who=st[i].who.filter(w=>w!==k);const ex=st.find(s=>s.k==='pick'&&same(s.p,to));if(ex)ex.who.push(k);else st.splice(i+1,0,{k:'pick',p:to,who:[k]});for(let j=st.length-2;j>0;j--)if(st[j].k==='pick'&&!(st[j].who||[]).length)st.splice(j,1);relegs(st,'in')});if(c==='pmode')return E(`${fn(k)} Moved to ${v}`,()=>{pp().mode=v;return regroup(P,k,v)});if(c==='pkeep')return E('',()=>{pp().keep=t.checked});if(c==='poff')return E('',()=>{pp().off=t.checked});
 if(c==='pcall')return E('Call Changed',()=>{const r=T(v,420);if(r===false)return false;pp().call=r});
 if(c==='pveh'){if(!v)return;dropOn(k,v);return}
 if(c==='msize')return E('Print Size Changed',()=>{mapM().size=v});
 if(c==='pinname')return E('',()=>{const s=P.sets[+k.slice(1)-1];s.mapName=v.trim()});
 if(c==='plname'||c==='pladdr')return E('',()=>{const p=mapM().places.find(x=>x.id===k);p[c==='plname'?'name':'addr']=v.trim()});
 if(c==='cmin')return E('',()=>{S.legOv=S.legOv||{};const cur=S.legOv[S.mpop.v]||curLeg(S.mpop.v);S.legOv[S.mpop.v]={m:v===''?null:Math.max(0,parseInt(v)||0),mode:cur.mode}});
 if(c==='lmin')return E('Minutes Changed',()=>{legRef(S.md.v).set(v===''?null:Math.max(0,parseInt(v)||0))});
 if(c==='lnote')return E('Route Note Saved',()=>{S.notes[k]=v});if(c==='lopt'){const m=S.md,key=document.querySelector('#lNote')?.dataset.v;E('',()=>{const o=S.legOpt[key]=S.legOpt[key]||{drv:1,map:1};o[k]=t.checked?1:0});return}
 if(c==='ron')return E('',()=>{S.rules[+k].on=t.checked});if(c==='ra')return E('',()=>{S.rules[+k].a=v});if(c==='rb')return E('',()=>{S.rules[+k].b=v});if(c==='rwhy')return E('',()=>{S.rules[+k].why=v});
 if(c==='goal')return E('Goal Changed',()=>{S.goal=v})});
// people drag onto a vehicle or a group
document.addEventListener('dragstart',e=>{const d=e.target.closest&&e.target.closest('[data-drag]');if(!d)return;e.dataTransfer.setData('text/plain',d.dataset.drag);e.dataTransfer.effectAllowed='move'});
document.addEventListener('dragover',e=>{const z=e.target.closest&&e.target.closest('[data-drop]');if(z){e.preventDefault();document.querySelectorAll('.dropon').forEach(x=>x.classList.remove('dropon'));z.classList.add('dropon')}});
document.addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('[data-drop]');document.querySelectorAll('.dropon').forEach(x=>x.classList.remove('dropon'));if(!z)return;e.preventDefault();const [,pid]=(e.dataTransfer.getData('text/plain')||'').split(':');if(pid)dropOn(pid,z.dataset.drop)});
// the map: drag a pin (moves only the pin), pan, Line and Note tools
let MD=null;const svgPt=(ev)=>{const s=$('msvg');const p=s.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;return p.matrixTransform(s.getScreenCTM().inverse())};
document.addEventListener('pointerdown',e=>{const s=e.target.closest&&e.target.closest('#msvg');if(!s||e.target.closest('.chip'))return;const M=mapM();const g=e.target.closest('[data-pin]');const p=svgPt(e);
 const lb=e.target.closest('[data-lab]');MD={g:g&&g.dataset.pin,lab:lb&&!view()?lb.dataset.lab:null,sx:p.x,sy:p.y,moved:false,snap:JSON.stringify(S),x0:M.x,y0:M.y};if(MD.lab){M.lab=M.lab||{};const o=M.lab[MD.lab]||{dx:0,dy:0};MD.lx=o.dx;MD.ly=o.dy}if(g){const it=pinObj(g.dataset.pin);if(it){MD.ox=it.x;MD.oy=it.y}}});
document.addEventListener('pointermove',e=>{if(!MD)return;const M=mapM();const p=svgPt(e);const dx=p.x-MD.sx,dy=p.y-MD.sy;if(Math.abs(dx)+Math.abs(dy)>3)MD.moved=true;if(!MD.moved)return;
 if(MD.lab&&!S.tool){M.lab[MD.lab]={dx:MD.lx+dx,dy:MD.ly+dy};const t=$('lab-'+MD.lab);if(t){t.setAttribute('x',((MD.lab.startsWith('s')&&!MD.lab.startsWith('pl')?18:16)+M.lab[MD.lab].dx));t.setAttribute('y',5+M.lab[MD.lab].dy)}return}
 if(MD.g&&!view()&&!S.tool){const it=pinObj(MD.g);if(!it)return;it.x=MD.ox+dx/M.z;it.y=MD.oy+dy/M.z;const el=$('pin-'+MD.g);const q=scr(M,it);if(el)el.setAttribute('transform',`translate(${q.x} ${q.y})`)}
 else if(!MD.g&&!S.tool){M.x=MD.x0+dx;M.y=MD.y0+dy;$('mpan').setAttribute('transform',`translate(${M.x} ${M.y}) scale(${M.z})`)}});
document.addEventListener('pointerup',e=>{if(!MD)return;const d=MD;MD=null;const M=mapM();
 if(d.moved&&d.lab){H.push(d.snap);RD=[];hist();toast('Label Moved',1);draw();return}
 if(d.moved&&d.g&&!view()&&!S.tool){H.push(d.snap);RD=[];hist();toast('Pin Moved · The Address Stays',1);draw();return}
 if(d.moved){draw();return}
 if(S.tool==='line'&&d.g){if(!S.lineA){S.lineA=d.g;draw();return}if(S.lineA===d.g)return;const a=S.lineA,b=d.g;S.lineA=null;S.tool=null;const nmOf=k=>{const it=pinObj(k);return it?(it.name||(it.set?setName(P_(),it.set):k==='meet'?P_().meet.name:k==='mvmeet'?P_().mvMeet.name:'Pickup')):k};
  ed('Line Added',()=>{M.lines.push({k:a+'>'+b+'>'+Date.now().toString(36),a,b,m:null,mode:'Walk',lab:nmOf(a)+' → '+nmOf(b)})});return}
 if(S.tool==='note'&&!d.g){const br=$('mapbox').getBoundingClientRect();S.mpop={k:'note',x:Math.min(e.clientX-br.left,br.width-260),y:e.clientY-br.top+8,mx:d.sx,my:d.sy};draw();setTimeout(()=>$('noteIn')&&$('noteIn').focus(),0);return}
 if(d.g){S.msel=S.msel===d.g?null:d.g;draw();const r=$('mr-'+d.g.replace(/\W/g,'_'));if(r&&$('mlist')){const L=$('mlist');L.scrollTop+=r.getBoundingClientRect().top-L.getBoundingClientRect().top-20}}});
function pinObj(k){const M=mapM();if(k.startsWith('pl:'))return M.places.find(x=>x.id===k.slice(3));return M.pins.find(x=>x.k===k)}
// keys (Mac)
document.addEventListener('keydown',e=>{const inF=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);const mod=e.metaKey||e.ctrlKey;
 if(mod&&e.key.toLowerCase()==='z'&&!inF){e.preventDefault();e.shiftKey?redo():undo();return}
 if(mod&&e.key.toLowerCase()==='p'){e.preventDefault();A.print(S.page==='Map'?'map':'move');return}
 if(e.key==='Escape'){if(S.md){S.md=null}else if(S.mpop||S.tool){S.mpop=null;S.tool=null;S.lineA=null}else if(S.pm||S.rmenu){S.pm=false;S.rmenu=null}else if(S.dock){S.dock=null}else S.sel=null;draw();return}
 if(inF||S.md)return;
 if(e.key==='['||e.key==='{'||e.key===']'||e.key==='}'){e.preventDefault();if(e.shiftKey||e.key==='{'||e.key==='}'){if(S.page!=='Travel')return;const L=phases().map(x=>x[0]);const i=L.indexOf(S.ph)+(e.key===']'||e.key==='}'?1:-1);if(L[i]){S.ph=L[i];draw()}return}const ks=Object.keys(DAYS0),i=ks.indexOf(String(S.d))+(e.key===']'?1:-1);if(ks[i])A.day(ks[i]);return}
 if((e.key==='Backspace'||e.key==='Delete')&&S.sel&&S.page==='Travel'&&!view()){e.preventDefault();rmRow(S.sel);return}
 const st=e.target.closest&&e.target.closest('.stp[data-stop]');
 if(st&&(e.key===' '||e.key==='Enter')){e.preventDefault();const [rid,i]=st.dataset.stop.split(':');if(e.key===' '){const b=st.previousElementSibling;if(b&&b.dataset.a==='leg')b.click();return}
  const col=st.closest('.c');const row=st.closest('.row');const ci=[...row.querySelectorAll(':scope>.c')].indexOf(col);let nx=row.nextElementSibling;while(nx&&!nx.classList.contains('row'))nx=nx.nextElementSibling;if(nx){const c2=nx.querySelectorAll(':scope>.c')[ci];const t=c2&&c2.querySelector('.stp[data-stop]');if(t)t.focus()}return}
 const pg=e.target.closest&&e.target.closest('[data-pin]');
 if(pg&&/^Arrow/.test(e.key)&&!view()){e.preventDefault();const it=pinObj(pg.dataset.pin);if(!it)return;const d=e.shiftKey?25:5;ed('',()=>{if(e.key==='ArrowLeft')it.x-=d;if(e.key==='ArrowRight')it.x+=d;if(e.key==='ArrowUp')it.y-=d;if(e.key==='ArrowDown')it.y+=d});const n=$('pin-'+pg.dataset.pin);if(n)n.focus();return}
 if(pg&&e.key==='Enter'){S.msel=pg.dataset.pin;draw();const n=$('pin-'+S.msel);if(n)n.focus();return}
 if(mod&&(e.key==='='||e.key==='+'||e.key==='-')&&S.page==='Map'){e.preventDefault();A.mz(e.key==='-'?-1:1)}});
let RW=innerWidth;addEventListener('resize',()=>{if((RW<=900)!==(innerWidth<=900)||(RW<=1100)!==(innerWidth<=1100)){RW=innerWidth;draw()}});
draw();
