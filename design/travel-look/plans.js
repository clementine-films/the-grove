// The travel plan itself: the times, and how each person, driver and producer reads them. Travel uses it, and Call Sheets reads the same file for its Travel Plan page.
const clk=m=>{if(m==null||isNaN(m))return '—';m=Math.round(m);m=((m%1440)+1440)%1440;let h=Math.floor(m/60),mm=m%60;const ap=h<12?'AM':'PM';h=h%12||12;return `${h}:${String(mm).padStart(2,'0')} ${ap}`};
const fn=id=>(PP[id]||{n:'Someone'}).n.split(' ')[0],nm=id=>(PP[id]||{n:'Someone'}).n,role=id=>(PP[id]||{}).r||'';
const PHC={in:'#bd5103',lunch:'#8a6d1f',mv:'#2f5d8a',home:'#3c4650'};
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
function sampleDay(d){const D=DAYS0[d],ids=DAYPP[d];const crew=ids.filter(i=>!PP[i].cast),cast=ids.filter(i=>PP[i].cast);
 const P={meet:null,li:15,lo:30,sets:D.locs.map(n=>({name:n})),moveAt:D.move||null,veh:[],err:[],gear:Object.fromEntries(Object.keys(NEEDS[d]||{Props:1}).map(k=>[k,['','']])),un:{in:[],mv:[],home:[]},own:{in:[{id:'s'+d+'a',mode:'Subway',to:'set',ppl:ids.map(i=>[i,null])}],home:[{id:'s'+d+'h',mode:'Subway',to:'home',ppl:ids.map(i=>[i,null])}]}};
 if(D.move)P.own.mv=[{id:'s'+d+'m',mode:'Subway',to:'set2',ppl:ids.map(i=>[i,null]),first:[null,'Subway']}];return P}
// ---------- the engine (works back from the calls, as the live compute() does)
const P_=()=>S.P[S.d],Dd=()=>DAYS0[S.d];
const callOf=(id,d)=>{d=d||S.d;if(S.calls&&S.calls[id]!=null)return S.calls[id];if(d==1&&CALL1[id]!=null)return CALL1[id];const D=DAYS0[d];if(PP[id]&&PP[id].cast&&D.cast){const c=D.cast.find(x=>x.name===nm(id));if(c)return c.call}return D.onset};
const setName=(P,n)=>{const s=P.sets[(n||1)-1];return s?s.name:'Set'},setLab=(P,n)=>`Set${P.sets.length>1?' '+n:''} · ${setName(P,n)}`;
const meetOf=(P,ph)=>ph==='mv'?P.mvMeet:P.meet;
function placeOf(P,s,ph){if(s.k==='meet'){const m=ph==='mv'?P.mvMeet:P.meet;return m?`Crew Meet · ${m.name}`:'Crew Meet'}if(s.k==='rent')return s.p;if(s.set)return setLab(P,s.set);return s.p+(s.near?' · '+s.near:'')}
function wrapLo(P){return Dd().wrap+(+P.lo||0)}
function runRow(v,ph){const P=P_(),st=v[ph];if(!st)return null;const cc=S.cc[S.d],on=Dd().onset;const n=st.length;const t=new Array(n).fill(null);const L=i=>(st[i].leg&&st[i].leg[0]!=null)?st[i].leg[0]:0;let lvMeet=null;
 const mi=st.findIndex(s=>s.k==='meet');const riders=[...new Set(st.flatMap(s=>s.who||[]))];const rs=v.kind==='Rideshare';
 if(ph!=='in'){t[0]=ph==='mv'?P.moveAt:wrapLo(P);for(let i=1;i<n;i++)t[i]=t[i-1]+L(i)}
 else if(v.leave!=null&&mi<0){t[0]=v.leave;for(let i=1;i<n;i++)t[i]=t[i-1]+L(i)}
 else{const target=Math.min(...riders.map(r=>callOf(r)).concat(mi>=0?[on]:[]),on);
  if(mi>=0&&P.meet){t[mi]=cc;if(v.leave!=null){t[0]=v.leave;for(let i=1;i<=mi;i++)t[i]=t[i-1]+L(i)}else for(let i=mi;i>0;i--)t[i-1]=t[i]-L(i);
   if(v.out!=null){t[mi+1]=v.out+L(mi+1);for(let i=mi+2;i<n;i++)t[i]=t[i-1]+L(i)}else{t[n-1]=on;for(let i=n-2;i>mi;i--)t[i]=t[i+1]-L(i+1)}lvMeet=t[mi+1]-L(mi+1)}
  else{t[n-1]=target;for(let i=n-1;i>0;i--)t[i-1]=t[i]-L(i)}}
 const cf=[];const arr=t[n-1];const nm2=s=>s.set?setName(P,s.set):s.k==='meet'?((ph==='mv'?P.mvMeet:P.meet)||{}).name:s.p;
 st.forEach((s,i)=>{if(i>0&&s.leg&&s.leg[0]==null)cf.push({m:`${esc(nm2(st[i-1]))} → ${esc(nm2(s))} has no minutes yet.`,fx:[['Add Minutes','leg',`${v.id}:${ph}:${i}`]]});
  if(s.k==='rent'&&v.rent&&(t[i]<v.rent.open||t[i]>v.rent.close))cf.push({m:`${esc(v.rent.house)} is open ${clk(v.rent.open)} to ${clk(v.rent.close)}. ${esc(v.name)} is there at ${clk(t[i])}.`,fx:[[ph==='home'?'Return the Day After':'Pick Up the Day Before','vset',`${v.id}:${ph==='home'?'ret:after':'pick:before'}`]]})});
 if(mi>=0&&lvMeet!=null&&lvMeet<cc+(+P.li||0))cf.push({m:`${esc(v.name)} leaves the Crew Meet at ${clk(lvMeet)}, before Load-In ends at ${clk(cc+(+P.li||0))}.`,fx:[[`Leave ${clk(cc+(+P.li||0))}`,'vout',`${v.id}:${cc+(+P.li||0)}`]]});
 if(ph==='in')for(const r of riders){const c=callOf(r);if(arr>c){const need=Math.floor((t[0]-(arr-c))/5)*5;cf.unshift({m:`${fn(r)}’s call is ${clk(c)}. ${esc(v.name)} arrives ${clk(arr)}.`,fx:[[`Leave ${clk(need)}`,'fixleave',`${v.id}:${need}`]].concat(r!==v.driver?[[`${fn(r)} Goes Own Way`,'fixown',`${v.id}:${r}`]]:[])})}}
 if(ph==='in'&&v.kind==='Rental'&&v.rent&&(S.d<v.rent.first||S.d>v.rent.last))cf.push({m:`${esc(v.name)} is rented Day ${v.rent.first} to Day ${v.rent.last}, not Day ${S.d}.`,fx:[[`Rent It Through Day ${S.d}`,'vset',`${v.id}:${S.d<v.rent.first?'first':'last'}:${S.d}`]]});
 const cap=rs?(v.xl?6:4):v.seats;if(riders.length>cap)cf.push({m:rs?`${riders.length} riders in one rideshare. A standard car seats ${cap}.`:`${riders.length} aboard. ${esc(v.name)} seats ${cap}.`,fx:rs&&!v.xl?[['Mark As a Large Car','vset',`${v.id}:xl:1`]]:[]});
 return {t,lvMeet,cf,riders,arr,typed:v.leave!=null&&ph==='in',outT:v.out!=null}}
function runGroup(g,ph){const P=P_(),cc=S.cc[S.d],on=Dd().onset;const L=g.ppl.map(([id,m,at])=>{let lv=null,ar=null;
  if(ph==='in'){const to=g.to==='meet'?cc:callOf(id);ar=to;lv=m==null?null:to-m}else if(ph==='mv'){lv=P.moveAt;ar=m==null?null:lv+m}else{lv=at!=null?at:relOf(id)??wrapLo(P);ar=m==null?null:lv+m}return {id,m,lv,ar}});
 const miss=L.filter(x=>x.m==null);const cf=[];if(miss.length)cf.push({m:miss.length===1?`${fn(miss[0].id)}: ${esc(PP[miss[0].id].home)} → ${esc(g.to==='meet'?P.meet.name:g.to==='home'?'Home':setName(P,g.to==='set2'?2:1))} has no minutes yet.`:`${miss.length} people have no minutes yet.`,fx:[['Add Minutes','pleg',`${g.id}:${miss[0].id}`]]});
 return {L,cf}}
// rows for a phase: vehicles, then own-way groups
function runErr(e){const t0=e.t,t1=t0!=null&&e.lg1[0]!=null?t0+e.lg1[0]:null,t2=t1!=null&&e.lg2[0]!=null?t1+e.lg2[0]:null;const cf=[];if(e.lg1[0]==null||e.lg2[0]==null)cf.push({m:`${esc(e.what)} has a leg with no minutes yet.`,fx:[['Add Minutes','errand',e.id]]});
 const P=P_();if(e.ph==='in'&&/Crew Meet/.test(e.to)&&t2!=null&&t2>S.cc[S.d])cf.push({m:`${esc(e.what)} reaches the Crew Meet at ${clk(t2)}, after crew call ${clk(S.cc[S.d])}.`,fx:[[`Leave ${clk(e.t-(t2-S.cc[S.d]))}`,'eleave',`${e.id}:${e.t-(t2-S.cc[S.d])}`]]});return {t:[t0,t1,t2],cf,riders:e.who}}
function lunchKey(){const M=S.map[S.d];return M&&M.lunch}
function lunchAway(){const k=lunchKey();return !!k&&!/^s\d/.test(k)}
function lunchPlace(){const k=lunchKey(),M=S.map[S.d],P=P_();if(!k)return null;if(/^s\d/.test(k))return {name:setName(P,+k.slice(1)),addr:(LOCS0[setName(P,+k.slice(1))]||{}).address||''};if(k==='meet'&&P.meet)return {name:P.meet.name,addr:P.meet.addr};const p=M.places.find(x=>'pl:'+x.id===k);return p?{name:p.name||'Unnamed Place',addr:p.addr}:null}
function runLunch(){const [a,b]=MEAL[S.d],L=S.lunchLeg[S.d]||{m:null,mode:'Walk'};const m=L.m;const t=[a,m!=null?a+m:null,m!=null?b-m:null,b];const cf=[];
 if(m==null)cf.push({m:`${esc(setName(P_(),1))} → ${esc((lunchPlace()||{}).name)} has no minutes yet.`,fx:[['Add Minutes','lunchleg','']]});else{const eat=b-a-2*m;if(eat<30)cf.push({m:`Only ${eat} min to eat at ${esc(lunchPlace().name)} once the ${L.mode.toLowerCase()} there and back is taken out of the ${b-a} min meal.`,fx:[['Lunch on Set','lunch','s1']]})}
 return {t,cf,riders:DAYPP[S.d],m,mode:L.mode}}
function rows(ph){const P=P_();if(!P)return [];const R=[];
 if(ph==='lunch'){if(lunchAway())R.push({k:'l',id:'lunch',ph,run:runLunch()});return R}
 const U=((P.un||{})[ph]||[]);if(U.length)R.push({k:'u',id:'un',ph,ids:U,run:{L:[],riders:U,cf:[]}});
 for(const e of (P.err||[]))if((e.ph||'in')===ph)R.push({k:'e',id:e.id,e,ph,run:runErr(e)});
 for(const v of P.veh){if(!v[ph])continue;R.push({k:'v',id:v.id,v,ph,run:runRow(v,ph)})}
 for(const g of ((P.own||{})[ph]||[]))R.push({k:'g',id:g.id,g,ph,run:runGroup(g,ph)});return R}
function phases(){const P=P_(),D=Dd();const L=[['in','Getting In',P.meet?'Crew Call '+clk(S.cc[S.d]):'Call '+clk(D.onset)]];if(lunchAway())L.push(['lunch','Lunch',clk(MEAL[S.d][0])]);if(P.moveAt)L.push(['mv','Company Move',clk(P.moveAt)]);L.push(['home','Going Home','Est. Wrap '+clk(D.wrap)]);return L}
const gTo=g=>{const P=P_();return g.to==='meet'?'Crew Meet':g.to==='mvmeet'?'Crew Meet':g.to==='home'?'Home':g.to==='set2'?'Set 2':P.sets.length>1?'Set 1':'Set'};
const atMeetP=id=>{const P=P_();return !!(P.own.in||[]).find(x=>x.to==='meet'&&x.ppl.some(p=>p[0]===id))||P.veh.some(v=>(v.in||[]).some(s=>s.k==='meet')&&(v.in||[]).some(s=>(s.who||[]).includes(id)))};
const holder=(k,ph)=>((P_().gear||{})[k]||['',''])[ph==='home'?1:0],needs=k=>((NEEDS[S.d]||{})[k])||[];
const groupsG=()=>[...new Set(Object.keys(P_().gear||{}).concat(Object.keys(NEEDS[S.d]||{})))];
const inV=(v,ph)=>groupsG().filter(k=>{const o=holder(k,ph);return o&&o!=='loc'&&(v[ph]||[]).some(s=>(s.who||[]).includes(o))});
// ---------- the plan as each reader sees it. One home: Travel's prints and the last page of each call sheet draw from here (spec 24 and its drawing)

// is stop i's time known, given that a leg can still be missing its minutes
function known(r,i){const st=r.v[r.ph],n=st.length,ok=(a,b)=>{for(let j=a+1;j<=b;j++)if(st[j].leg&&st[j].leg[0]==null)return false;return true};if(r.ph!=='in')return ok(0,i);const mi=st.findIndex(s=>s.k==='meet');if(mi<0||!P_().meet)return r.v.leave!=null?ok(0,i):ok(i,n-1);if(i<=mi)return r.v.leave!=null?ok(0,i):ok(i,mi);return r.v.outT||r.v.out!=null?ok(mi+1,i):ok(i,n-1)}
const relOf=id=>{if(S.rels&&S.rels[id]!=null)return S.rels[id];const c=PP[id]&&PP[id].cast&&(Dd().cast||[]).find(x=>x.name===nm(id));return c&&c.rel!=null?c.rel:null};
const setNo=(P,n)=>P.sets.length>1?'Set '+n:'Set',setAd=(P,n)=>(LOCS0[setName(P,n)]||{}).address||'';
const isHomeOf=(s,id)=>s.k==='start'||s.k==='home'||s.p===(PP[id]||{}).home;
const legSum=(st,a,b)=>{let t=0;for(let j=a+1;j<=b;j++){if(!st[j].leg||st[j].leg[0]==null)return null;t+=st[j].leg[0]}return t};
const vN=v=>v.name||'Vehicle',vWith=(v,id)=>v.kind==='Rideshare'?'Rideshare':v.driver===id?`Driving the ${vN(v)}`:`${vN(v)} with ${v.driver?nm(v.driver):'Driver to Choose'}`;
const dot=(...a)=>a.filter(Boolean).join(' · ');
const own1=(ph,id)=>((P_().own||{})[ph]||[]).find(g=>g.ppl.some(p=>p[0]===id)),veh1=(ph,id)=>P_().veh.find(v=>(v[ph]||[]).some((s,i)=>(s.who||[]).includes(id))||v.driver===id&&v[ph]);
const bk=e=>e.back&&P_().veh.find(v=>v.id===e.back);
const errIn=(ph,id)=>(P_().err||[]).filter(e=>(e.ph||'in')===ph&&e.who.includes(id));
const destSet=e=>{const m=String(e.to).match(/^Set (\d)/);return m?+m[1]:0};
function errStops(e){const P=P_(),r=runErr(e),v=bk(e),L=e.lg1;const who=id=>e.who.filter(x=>x!==id).map(nm).join(' and ');
 return id=>[{t:r.t[0],h:`Errand · ${e.what}`,s:dot(who(id)&&'With '+who(id),`From ${/home/.test(e.from)?'Home':e.from}`),e:1},{t:r.t[1],h:e.where||'Pickup Place to Choose',s:dot(L[0]!=null?`${L[0]} min ${L[1].toLowerCase()}`:L[1],v?`The ${vN(v)} Picks You Up`:''),e:1},{t:r.t[2],h:destSet(e)?`${setNo(P,destSet(e))} · ${setName(P,destSet(e))}`:e.to,s:`Bring It Here${e.lg2[0]!=null?` · ${e.lg2[0]} min ${v?'drive':(e.lg2[1]||'Walk').toLowerCase()}`:''}`,e:1,to:e.to}]}
function meetStop(P,id,t,s){const m=P.meet;return {t,h:`Crew Meet · ${m.name}`,s:dot(m.addr!==m.name?m.addr:'',s),meet:1}}
// one person's day: the stops they make, the rides they take
function journey(id){const P=P_(),D=Dd(),call=!S.calls&&P.meet&&atMeetP(id)&&!(+S.d===1&&CALL1[id]!=null)?S.cc[S.d]:callOf(id),last=P.sets.length||1,rel=relOf(id);const O=[],K=[];let note='';const mvG=P.moveAt?(veh1('mv',id)||own1('mv',id)):null;const late=P.moveAt&&call>=P.moveAt,gone=P.moveAt&&rel!=null&&rel<=P.moveAt;
 const end=(n,t,s)=>({t,h:`${setNo(P,n)} · ${setName(P,n)}`,s:dot(setAd(P,n),s),set:n});
 // getting in
 {let st=[],v=veh1('in',id),g=own1('in',id),on=null;
  if(v){const r={v,ph:'in',run:runRow(v,'in')},L=v.in,i0=v.driver===id?0:L.findIndex(s=>(s.who||[]).includes(id)),dr=v.driver===id,n=L.length;
   L.forEach((s,i)=>{if(i<i0)return;const T=known(r,i)?r.run.t[i]:null,oth=(s.who||[]).filter(x=>x!==id);
    if(i===i0&&!(s.k==='meet')){const h=dr?'Leave Home':isHomeOf(s,id)?'Picked Up at Home':'Pickup · '+s.p;st.push({t:T,h,s:dot(dr?'':isHomeOf(s,id)?(PP[id].addr||PP[id].home):'',vWith(v,id))});K.push([dr?'Leave Home':'Picked Up',T])}
    else if(s.k==='meet'){st.push(meetStop(P,id,T,dot(i===i0?vWith(v,id):'',`Leaves ${clk(r.run.lvMeet)}`)));K.push(['Be at Crew Meet',T])}
    else if(i===n-1){const m=legSum(L,Math.max(i0,L.findIndex(x=>x.k==='meet')),i);on=T;st.push(end(s.set||1,T,m==null?'Drive Minutes Not Set':m+' min drive'))}
    else if(dr)st.push({t:T,h:s.k==='rent'?s.p:`Pick Up ${oth.map(nm).join(' and ')||s.p}`,s:oth.length&&oth.every(x=>s.p===PP[x].home)?'':s.k==='rent'?'':s.p})})}
  else if(g&&g.to==='meet'&&P.meet){const t=S.cc[S.d],a=g.after||[null,g.mode];on=callOf(id);const s1=Dd().onset;st.push(meetStop(P,id,t,a[0]!=null?`${a[1]} Together · Leaves ${clk(s1-a[0])}`:''));K.push(['Be at Crew Meet',t]);st.push(end(1,s1,a[0]!=null?`${a[0]} min ${a[1].toLowerCase()}`:''));on=s1;note='Getting to the Crew Meet: Your Own Way.'}
  else{on=call;st.push(end(late?last:1,call,'Your Own Way'))}
  for(const e of errIn('in',id)){const x=errStops(e)(id);const m=st.findIndex(s=>s.meet&&/^Crew Meet/.test(e.to)||s.set&&destSet(e)===s.set);if(m>=0){st[m]=Object.assign({},st[m],{s:dot(st[m].s,`Bring the ${e.what}`)});st.splice(m,0,x[0],x[1])}else st=st.concat(x).sort((a,b)=>(a.t??0)-(b.t??0));if(!veh1('in',id))note=''}
  K.push(['On Set',on]);O.push({k:'in',l:'Getting In',st})}
 if(lunchAway()){const r=runLunch(),p=lunchPlace();if(call<=MEAL[S.d][0]&&(rel==null||rel>MEAL[S.d][0]))O.push({k:'lunch',l:'Lunch',st:[{t:r.t[0],h:'Leave Set',s:r.mode},{t:r.t[1],h:p.name,s:dot(p.addr,r.m!=null?r.m+' min '+r.mode.toLowerCase():'')},{t:r.t[3],h:'Back on Set',s:r.t[2]!=null?`Leave There ${clk(r.t[2])}`:''}]})}
 if(P.moveAt&&!late&&!gone&&(mvG||errIn('mv',id).length)){let st=[];const v=veh1('mv',id),g=own1('mv',id);
  if(v){const r={v,ph:'mv',run:runRow(v,'mv')},L=v.mv,n=L.length,dr=v.driver===id;const i0=dr?0:Math.max(0,L.findIndex(s=>(s.who||[]).includes(id)));L.forEach((s,i)=>{if(i<i0||!dr&&i>i0&&i<n-1&&s.k!=='meet')return;const T=known(r,i)?r.run.t[i]:null;st.push(i===i0?{t:T,h:s.set?`Leave ${setNo(P,s.set)}`:'Pickup · '+s.p,s:vWith(v,id)}:s.set?end(s.set,T,(m=>m==null?'Drive Minutes Not Set':m+' min drive')(legSum(L,i0,i))):{t:T,h:s.k==='meet'?`Crew Meet · ${P.mvMeet.name}`:`${s.k==='drop'?'Drop Off':'Pick Up'} ${(s.who||[]).map(nm).join(' and ')}`,s:s.k==='meet'?P.mvMeet.addr:''})})}
  else if(g){const m=(g.ppl.find(p=>p[0]===id)||[])[1];if(g.to==='mvmeet'&&P.mvMeet){const f=g.first,a=g.after;st=[{t:P.moveAt,h:'Leave Set 1',s:`${f[1]} with the Crew`},{t:P.moveAt+f[0],h:`Crew Meet · ${P.mvMeet.name}`,s:dot(P.mvMeet.addr!==P.mvMeet.name?P.mvMeet.addr:'',`${f[0]} min ${f[1].toLowerCase()}`,'Headcount')},end(2,P.moveAt+f[0]+a[0],`${a[0]} min ${a[1].toLowerCase()}`)]}
   else st=[{t:P.moveAt,h:'Leave Set 1',s:`${g.mode} with the Crew`},end(2,m!=null?P.moveAt+m:null,m!=null?`${m} min ${g.mode.toLowerCase()}`:'')]}
  for(const e of errIn('mv',id)){const x=errStops(e)(id);st=destSet(e)===2?x:x.concat(st)}
  O.push({k:'mv',l:'Company Move',st});K.push(['Company Move',P.moveAt])}
 {let st=[];const v=veh1('home',id),g=own1('home',id),n=gone?1:last,un=((P.un||{}).home||[]).includes(id);
  if(v){const r={v,ph:'home',run:runRow(v,'home')},L=v.home,dr=v.driver===id;let e=dr?L.length-1:L.findIndex((s,i)=>i&&(s.who||[]).includes(id));if(e<0)e=L.length-1;
   L.forEach((s,i)=>{if(i>e||!dr&&i&&i<e)return;const T=known(r,i)?r.run.t[i]:null,oth=(s.who||[]).filter(x=>x!==id);if(!i){st.push({t:T,h:`Leave ${setNo(P,s.set||n)}`,s:vWith(v,id)});K.push(['Ride Home',T])}
    else if(i===e&&dr)st.push({t:T,h:s.k==='home'?'Home':s.p,s:s.k==='rent'?'Return':''});else if(i===e){const m=s.k==='meet',hm=s.p===PP[id].home;st.push({t:T,h:m?`Crew Meet · ${P.meet.name}`:hm?'Home':s.p,s:'Your Ride Ends Here'});K.push([m?'Back at Crew Meet':hm?'Home':'Dropped Off',T])}
    else st.push({t:T,h:s.k==='meet'?`Crew Meet · ${P.meet.name}`:s.k==='rent'?s.p:`Drop Off ${oth.map(nm).join(' and ')||s.p}`,s:s.k==='drop'&&oth.length&&!oth.every(x=>s.p===PP[x].home)?s.p:''})});if(dr)K.push(['Home',st.at(-1).t])}
  else{const x=g&&g.ppl.find(p=>p[0]===id),t=x&&x[2]!=null?x[2]:rel??wrapLo(P);st.push({t,h:`Leave ${setNo(P,n)}`,s:un?'Way Home Not Set Yet':'Your Own Way'});K.push(['Release',t])}
  for(const e of errIn('home',id))st=st.concat(errStops(e)(id));O.push({k:'home',l:'Going Home',st})}
 let k3=K.filter(x=>x[1]!=null);if(k3.length>3)k3=k3.filter(x=>x[0]!=='Company Move');if(k3.length>3)k3=k3.filter(x=>x[0]!=='On Set');
 return {phs:O,keys:k3.slice(0,3),note,call}}
// how they get in, in a few words: the line on the front of their call sheet
const rideIn=id=>{const v=veh1('in',id),g=own1('in',id);return v?vWith(v,id):g&&g.to==='meet'&&P_().meet?'Own Way to Crew Meet':'Own Way to Set'};
const roleT=id=>{const r=role(id),m=r.match(/^(Cast|Featured Extra) · (.*)$/);return m?`${m[1]} · ${m[2].toLowerCase().replace(/(^|[\s(/\-])[a-z]/g,x=>x.toUpperCase())}`:'Crew · '+r};
const filmHd=()=>FILM.head;
function personHTML(id,o){o=o||{};const J=journey(id),D=Dd(),bw=S.bw;const c=k=>bw?'#111':PHC[k];
 return `<div class="pplan ${bw?'bw':''}"><div class="pph"><div class="ppd">${esc(filmHd())} · Day ${S.d} · ${esc(D.date)}</div><h1>${esc(nm(id))}</h1><div class="ppr"><span>${esc(o.role||roleT(id))}</span><b>Call ${clk(o.call??J.call)}</b></div></div>
 <div class="ppk">${J.keys.map(([l,t])=>`<div><span>${l}</span><b>${clk(t)}</b></div>`).join('')}</div>
 ${J.phs.map(p=>`<div class="ppp" style="--c:${c(p.k)}"><div class="ppl"><span>${p.l}</span></div>${p.st.map((s,i)=>`<div class="pps ${s.e?'ern':''} ${i===p.st.length-1?'z':''}"><b class="t">${s.t==null?'—':clk(s.t)}</b><i></i><div><b>${esc(s.h)}</b>${s.s?`<span>${esc(s.s)}</span>`:''}</div></div>`).join('')}</div>`).join('')}
 ${J.note?`<div class="ppn">${esc(J.note)}</div>`:''}</div>`}
// a line of stops with the minutes between them; each part of the day in its color
function strip2(L){return `<div class="rs2">${L.map((s,i)=>`<div class="r2 ${i?'':'a'}">${i?`<i style="background:${s.c}"></i><em style="color:${s.c}">${s.leg||''}</em>`:''}<u></u><b>${esc(s.l)}</b>${s.s?`<span>${esc(s.s)}</span>`:''}</div>`).join('')}</div>`}
const homeAd=(id,ok)=>!PP[id]?'':ok&&PP[id].addr||PP[id].home;
function driverStops(v,ph,ok){const P=P_(),L=v[ph],r={v,ph,run:runRow(v,ph)},n=L.length;const G=inV(v,ph);const at=k=>L.findIndex(s=>(s.who||[]).includes(holder(k,ph)));
 const out=L.map((s,i)=>{const T=known(r,i)?r.run.t[i]:null,oth=(s.who||[]).filter(x=>x!==v.driver),N=[],nms=oth.map(nm).join(' and ');let h,sub='',who='',sh;const m=s.leg?(s.leg[0]==null?'Drive Minutes Not Set':`${s.leg[0]} min drive`):'';
  if(s.set){h=i?`${setNo(P,s.set)} · ${setName(P,s.set)}`:`Leave ${setNo(P,s.set)}`;sub=i?dot(setAd(P,s.set),m):setName(P,s.set);sh=setNo(P,s.set);if(!i&&ph==='home'&&nms)who=`${nms} ${oth.length>1?'Ride':'Rides'}`;else if(!i&&nms)who=`${nms} ${oth.length>1?'Board':'Boards'}`}
  else if(s.k==='meet'){const mm=ph==='mv'?P.mvMeet:P.meet;h=`Crew Meet · ${mm.name}`;sub=dot(!mm.home||ok?(mm.addr!==mm.name?mm.addr:''):'',m);sh='Crew Meet';if(ph==='in'){N.push(`Load-In · Leaves ${clk(r.run.lvMeet)}`)}if(nms)who=`${nms} ${ph==='home'?(oth.length>1?'Get Off':'Gets Off'):(oth.length>1?'Board':'Boards')}`}
  else if(s.k==='rent'){h=ph==='home'?`Return the ${vN(v)}`:`Pick Up the ${vN(v)}`;sub=dot(s.p,m);sh='Rental'}
  else if(s.k==='start'){h='Leave Home';sub=homeAd(v.driver,ok);sh='Home'}
  else if(s.k==='home'){h='Home';sub=dot(homeAd(v.driver,ok),m);sh='Home'}
  else{h=`${s.k==='drop'?'Drop Off':'Pick Up'} ${nms||'No One Yet'}`;const hm=oth.length===1&&s.p===PP[oth[0]].home;sub=dot(hm?homeAd(oth[0],ok):s.p,m);sh=oth.map(fn).join(', ')||s.p}
  for(const k of G)if(at(k)===i){if(ph==='in')N.push(`Loads ${k}${needs(k).length?': '+needs(k).join(', '):''}`)}
  if(ph==='home')for(const k of G){const o=holder(k,'home');const off=o===v.driver?n-1:L.findIndex((x,j)=>j&&(x.who||[]).includes(o));if(off===i)N.push(`${k} Stays with ${nm(o)} Tonight`)}
  if(i){const key=[L[i-1],s].map(q=>q.set?setName(P,q.set):q.k==='meet'?((ph==='mv'?P.mvMeet:P.meet)||{}).name:q.p).join('→');if(S.notes[key])N.push(S.notes[key])}
  return {t:T,h,s:sub,who,N,sh,leg:s.leg?(s.leg[0]==null?'?':s.leg[0]):''}});
 for(const e of (P.err||[]))if((e.ph||'in')===ph&&e.back===v.id){const x=runErr(e);const o={t:x.t[1],h:`Errand · ${e.what}`,s:e.where,who:`${e.who.map(nm).join(' and ')} ${e.who.length>1?'Board':'Boards'}`,N:[`Bring It to ${e.to}`],sh:e.what,e:1,leg:''};let j=out.findIndex(q=>q.t!=null&&o.t!=null&&q.t>o.t);if(j<0)j=out.length;out.splice(Math.max(1,j),0,o)}
 return out}
function driverHTML(v,ok){const D=Dd(),bw=S.bw,PH=phases().filter(p=>p[0]!=='lunch'&&v[p[0]]);const c=k=>bw?'#111':PHC[k];const ALL=PH.map(([k,l])=>[k,l,driverStops(v,k,ok)]);const ln=[];ALL.forEach(([k,,L],j)=>L.forEach((s,i)=>{if(!i&&ln.length&&ln.at(-1).l===s.sh)return;ln.push({l:s.sh,leg:s.leg,c:c(k)})}));
 const rid=[...new Set(['in','mv','home'].flatMap(k=>(v[k]||[]).flatMap(s=>s.who||[])))].filter(x=>x!==v.driver),inn=v.in?runRow(v,'in').riders.length:rid.length+(v.driver?1:0),gr=[...new Set(['in','mv','home'].flatMap(k=>inV(v,k)))];
 return `<div class="dsheet" id="ds-${v.id}"><div class="dst"><span>${esc(filmHd())}</span><b>Day ${S.d} · ${esc(D.date)}</b></div><h1>${esc(vN(v))}</h1><div class="dsw">${v.driver?`${esc(nm(v.driver))} Driving`:'No Driver Yet'} · ${inn} of ${v.seats} Seats${gr.length?' · '+esc(gr.join(', ')):''}</div>${strip2(ln)}
 ${ALL.map(([k,l,L])=>`<div class="dsb" style="background:${c(k)}">${l}</div>${L.map(s=>`<div class="dss ${s.e?'ern':''}"><b class="t">${s.t==null?'—':clk(s.t)}</b><div><b>${esc(s.h)}</b>${s.s?`<span>${esc(s.s)}</span>`:''}${s.who?`<span class="w">${esc(s.who)}</span>`:''}${s.N.map(x=>`<p>${esc(x)}</p>`).join('')}</div></div>`).join('')}`).join('')}
 ${rid.length?`<div class="dsr2"><b>Riders</b><span>${esc(rid.map(nm).join(', '))}</span></div>`:''}</div>`}
const dayS=d=>DAYS0[d]?DAYS0[d].short:'Day '+d;
function moveHTML(ok){const P=P_(),D=Dd(),bw=S.bw,c=k=>bw?'#111':PHC[k];const VR=rows('in').filter(r=>r.k==='v'),tr=a=>{a=a.filter(x=>x!=null);if(!a.length)return '—';const lo=Math.min(...a),hi=Math.max(...a);return lo===hi?clk(lo):`${clk(lo)} to ${clk(hi)}`},mr=a=>{a=a.filter(x=>x!=null);if(!a.length)return '';const lo=Math.min(...a),hi=Math.max(...a);return lo===hi?`${lo} min`:`${lo} to ${hi} min`};
 const last=P.sets.length||1,L1=FILM.legs||{},mvm=rows('mv').flatMap(r=>r.k==='v'?[legSum(r.v.mv,0,r.v.mv.length-1)]:r.k==='g'?r.run.L.map(x=>r.g.to==='mvmeet'?r.g.first[0]+r.g.after[0]:x.m):[]);
 const pk=VR.filter(r=>r.v.in[0].k==='start'),toM=P.meet?VR.filter(r=>r.v.in.some(s=>s.k==='meet')).map(r=>legSum(r.v.in,0,r.v.in.findIndex(s=>s.k==='meet'))).concat(rows('in').filter(r=>r.k==='g'&&r.g.to==='meet').flatMap(r=>r.run.L.map(x=>x.m))):[],fromM=P.meet?VR.filter(r=>r.v.in.some(s=>s.k==='meet')).map(r=>legSum(r.v.in,r.v.in.findIndex(s=>s.k==='meet'),r.v.in.length-1)).concat(rows('in').filter(r=>r.k==='g'&&r.g.to==='meet'&&r.g.after).map(r=>r.g.after[0])):VR.map(r=>legSum(r.v.in,0,r.v.in.length-1)).concat(rows('in').filter(r=>r.k==='g').flatMap(r=>r.run.L.map(x=>x.m)));
 const homes=rows('home').flatMap(r=>r.k==='v'?[legSum(r.v.home,0,r.v.home.length-1)]:r.k==='g'?r.run.L.map(x=>x.m):[]);
 const line=[{l:'Leave Home',s:tr(rows('in').flatMap(r=>r.k==='v'?[known(r,0)?r.run.t[0]:null]:r.k==='g'?r.run.L.map(x=>x.lv):[]))}].concat(P.meet?[{l:'Crew Meet',s:P.meet.home?P.meet.name:P.meet.name,c:c('in'),leg:mr(toM)}]:[],P.sets.map((s,i)=>({l:setNo(P,i+1),s:s.name,c:c(i?'mv':'in'),leg:i?dot('Company Move',mr(mvm)):mr(fromM)})),[{l:'Home',s:`Release ${clk(D.wrap+(+P.lo||0))}`,c:c('home'),leg:mr(homes)}]);
 const outs=VR.map(r=>r.run.lvMeet).concat(rows('in').filter(r=>r.k==='g'&&r.g.to==='meet'&&r.g.after&&r.g.after[0]!=null).map(r=>D.onset-r.g.after[0]));
 const two=(a,b,o)=>`<b>${a}</b>${b?`<span${o?' class="o"':''}>${b}</span>`:''}`,td=(l,h)=>`<td data-l="${l}">${h}</td>`;
 const pcount=ids=>{const cr=ids.filter(i=>!PP[i].cast).length,ca=ids.length-cr;return [cr?`${cr} Crew`:'',ca?`${ca} Cast`:''].filter(Boolean).join(' and ')};
 const HD=['Vehicle or Group','Leaves','On the Way','Leaves Crew Meet','Arrives','Riders'];
 const row=(k,r)=>{if(r.k==='u')return `<tr class="unp">${td(HD[0],two('Unassigned',pcount(r.ids)))}${td(HD[1],'')}${td(HD[2],'')}${td(HD[3],'')}${td(HD[4],'')}${td(HD[5],r.ids.map(x=>esc(nm(x))).join(', '))}</tr>`;
  if(r.k==='l'){const p=lunchPlace();return `<tr>${td(HD[0],two('Everyone',r.run.mode))}${td(HD[1],two(clk(r.run.t[0]),esc(setNo(P,1))))}${td(HD[2],r.run.m!=null?r.run.m+' min':'—')}${td(HD[3],'Skips')}${td(HD[4],two(clk(r.run.t[1]),esc(p.name)))}${td(HD[5],pcount(r.run.riders))}</tr>`}
  if(r.k==='e'){const e=r.e,v=bk(e);return `<tr class="ern">${td(HD[0],two('Errand · '+esc(e.what),e.who.map(x=>esc(nm(x))).join(', ')))}${td(HD[1],two(clk(e.t),esc(e.from)))}${td(HD[2],two(`${clk(r.run.t[1])} ${esc(e.where)}`,e.lg1[0]!=null?`${e.lg1[1]} ${e.lg1[0]} min`:'Minutes Not Set'))}${td(HD[3],'Skips')}${td(HD[4],two(clk(r.run.t[2]),esc(e.to)))}${td(HD[5],v?`Back in ${esc(vN(v))}`:e.who.map(x=>esc(fn(x))).join(', '))}</tr>`}
  if(r.k==='v'){const v=r.v,st=v[k],n=st.length,mi=st.findIndex(s=>s.k==='meet'),S_=driverStops(v,k,ok).filter(s=>!s.e),rid=r.run.riders.filter(x=>x!==v.driver),mid=S_.map((s,i)=>[s,i]).slice(1,-1).filter(([,i])=>i!==mi);const en=st[n-1],m=legSum(st,n-2,n-1);
   return `<tr>${td(HD[0],two(esc(vN(v)),esc(v.driver?dot(nm(v.driver),`${r.run.riders.length} of ${v.seats}`):v.reimb?'Reimbursed':'Not Reimbursed'),1))}${td(HD[1],two(S_[0].t==null?'—':clk(S_[0].t),esc(st[0].set?setNo(P,st[0].set):st[0].k==='start'&&v.driver?homeAd(v.driver,ok):st[0].p)))}${td(HD[2],mid.length?mid.map(([s])=>`<div><b>${s.t==null?'—':clk(s.t)} ${esc(s.sh)}</b> ${esc(s.s.split(' · ')[0])}</div>`).join(''):'—')}${td(HD[3],mi>=0?(k==='home'?`Stops ${clk(r.run.t[mi])}`:two(clk(k==='in'?r.run.lvMeet:r.run.t[mi]),esc(inV(v,k).join(', ')))):'Skips')}${td(HD[4],two(S_[n-1].t==null?'—':clk(S_[n-1].t),esc(dot(en.set?setNo(P,en.set):en.k==='home'?'Home':en.p,m==null?'Minutes Not Set':m+' min'))))}${td(HD[5],rid.map(x=>esc(fn(x))).join(', ')||'—')}</tr>`}
  const g=r.g,L=r.run.L,ids=L.map(x=>x.id),toMeet=k==='in'&&g.to==='meet',mvM=g.to==='mvmeet';const ar=toMeet?clk(D.onset):mvM?clk(P.moveAt+g.first[0]+g.after[0]):tr(L.map(x=>x.ar));
  return `<tr>${td(HD[0],two(`Own Way · ${pcount(ids)}`,esc(g.mode),1))}${td(HD[1],two(tr(L.map(x=>x.lv)),k==='in'?'Home':k==='mv'?'Set 1':P.moveAt&&ids.some(x=>(relOf(x)??9999)<=P.moveAt)?'Set 1 and Set 2':esc(setNo(P,last))))}${td(HD[2],mr(L.map(x=>x.m))||'Minutes Not Set')}${td(HD[3],toMeet?two(g.after&&g.after[0]!=null?clk(D.onset-g.after[0]):'—',`By ${clk(S.cc[S.d])}`):mvM?two(clk(P.moveAt+g.first[0]),esc(P.mvMeet.name)):k==='home'?'—':'Skips')}${td(HD[4],two(ar,g.to==='home'?'Home':esc(setNo(P,g.to==='set2'||mvM?2:1))))}${td(HD[5],ids.length>12?pcount(ids):ids.map(x=>esc(fn(x))).join(', '))}</tr>`};
 const BT={in:`Report to Set ${clk(D.onset)}`,lunch:clk((MEAL[S.d]||[])[0]),mv:P.moveAt?`Set 1 to Set 2 · ${clk(P.moveAt)}`:'',home:`Est. Wrap ${clk(D.wrap)}`};const rent=P.veh.filter(v=>v.kind==='Rental'&&v.rent);
 return `<div class="mph1"><h1>Movement Plan</h1><b>${esc(filmHd())}</b><div><b>Day ${S.d} · ${esc(D.date)}</b><span>${P.meet?`Crew Meet Out ${tr(outs)} · `:''}Est. Wrap ${clk(D.wrap)}</span></div></div>${strip2(line)}
 <table class="mpt"><thead><tr>${HD.map(h=>`<th>${h}</th>`).join('')}</tr></thead>${phases().map(([k,l])=>`<tbody style="--c:${c(k)}" class="k-${k}"><tr class="bnd"><td colspan="6"><b>${l}</b><span>${BT[k]}</span></td></tr>${rows(k).map(r=>row(k,r)).join('')}</tbody>`).join('')}</table>
 ${rent.length?`<div class="mprt">Rentals: ${rent.map(v=>`${esc(vN(v))} ${dayS(v.rent.first)} to ${dayS(v.rent.last)}`).join(', ')}</div>`:''}`}
