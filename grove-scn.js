/* The Grove · Producer Hat · Scenarios (part 4, Dec 14). Mock: design/producer-hat/mock.html screen 9 ("One Scenarios",
   approved Dec 14, 9:25 AM). ONE pane, two ways in:
     - from a tool: Split ▾ → last entry "Producer Hat · Scenarios" (always orange, italic). The pane opens beside the
       real tool, which keeps working on the left. Split ▾ is added to every tool page that has none.
     - Producer Hat side nav "Scenarios": the same pane, with a tool picker (Schedule · Budget & Books) for the left.
   Every move is a DRAFT until Apply. On the Schedule, strips drag across days exactly as on the Board: the drop is
   caught, put back, and kept as a numbered, hatched draft. In Budget & Books each line has a Test button.
   What a scenario does is worked out by trying the whole stack on a copy of the production (GroveChange.sandbox):
   the Schedule's own evaluate(), the budget's own calc() with the changed lines, the call sheet / travel checks,
   The Squeeze's catches (GroveHat._x.CATCHES) and, per move, the option engine (runRecipe). Nothing is saved.
   Tabs: Moves · Effects (lenses Effects · Who's Affected · What's Fragile, Against a lock) · Finish. Compare = full width.
   APPLY RULE (her words): held only when the scenario breaks something Fixed or a rule (creates it or makes it worse).
   A break it reduces without clearing can be applied ("20 min left to cut"). Everything else is Needs Attention.
   Part 3 (Dec 29): a scenario opened from a decision (did) marks it applied, and what Apply changed is kept with the decision, field by
   field, so Reopen and Undo put back only what nobody has changed since (takeBack). A split scene's part moves alone (fr = its day).
   Kept: drafts on this device per production (localStorage grove-scn~<id>); saved plans in record phn (area hat)
   {v:1, plans:[{id,name,moves,adj,at}]}; an ask is record phsend~scn:<scenario id>:<uid> {scn,did,to,uid,by,at,name,mv}.
   Move M = {u,on,t,src} + mv {sc,to (day key | 'bone'),ref (scene it lands before),fr (the day of the one part that moves),pl (that part's name)} · rx {sc,k,n,blk,ml} (a scene
   change, the engine's recipe) · ln {key,to} (a budget line's amount; 0 = drop) · lv {lv (a Cap Solver lever)} · pb {el}. */
(function(){
  'use strict';
  const X=()=>window.GroveHat&&GroveHat._x;
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const safe=(f,d)=>{try{const v=f();return v===undefined?d:v}catch(x){return d}};
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const tool=()=>window.GroveBoard?GroveBoard.tool():null;
  const hasProd=()=>typeof PROD!=='undefined'&&!!PROD&&!!H()&&!!X();
  const sees=()=>{const h=H();return !!h&&(h.isOwner()||h.canSee('hat'))};
  const canHat=()=>safe(()=>X().canEdit(),false);
  const phone=()=>window.innerWidth<=700;
  const say=t=>{if(typeof toast==='function')toast(t)};
  const usd=n=>(n<0?'−':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US');
  const sgn=n=>(n>0?'+':n<0?'−':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US');
  const hm=m=>X().hmS(m);
  const ck=m=>X().mClk(((Math.round(m)%1440)+1440)%1440);
  const ini=n=>String(n||'').split(/\s+/).filter(Boolean).map(w=>w[0]).join('').slice(0,2).toUpperCase();
  const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
  const TOOLN={sched:'Schedule',budget:'Budget & Books'};
  const AREAS=()=>X().AREAS.concat(['Sent & Signed','Deadlines']);
  const LN={Story:'story','Schedule & Shots':'sch',Budget:'bud',Cast:'ppl',Crew:'ppl','Sent & Signed':'sent',Deadlines:'due'};
  const KO={'Change the scene':0,Structure:1,'Gives first':2,Flex:3,Money:4,'Plan B':5};

  // ---------- state (drafts stay on this device, per production)
  const KEY=()=>'grove-scn~'+(safe(()=>H().id,'')||'');
  let V=null,VK='';
  const newScn=n=>({id:nid(),name:n,moves:[],adj:{},view:{},asked:{}});
  function st(){const k=KEY();if(V&&VK===k)return V;let s=null;try{s=JSON.parse(localStorage.getItem(k)||'null')}catch(x){}
    V=Object.assign({open:false,tool:'sched',tab:'mv',lens:'fx',base:'now',cur:0,cmp:false,scn:[newScn('Scenario A')],box:{},goal:{k:'day',d:'',h:12,amt:''},add:{},tile:null,fixes:null,form:null,ftxt:'',peek:false,made:null,done:null,rcv:null},s||{});
    if(!Array.isArray(V.scn)||!V.scn.length)V.scn=[newScn('Scenario A')];V.scn.forEach(s2=>{s2.moves=s2.moves||[];s2.adj=s2.adj||{};s2.view=s2.view||{};s2.asked=s2.asked||{}});
    V.cur=Math.max(0,Math.min(V.cur||0,V.scn.length-1));V.closing=false;V.form=null;V.menu=false;V.cmp=V.cmp&&V.scn.length>1;VK=k;return V}
  const save=()=>{try{const o=Object.assign({},V);delete o.closing;delete o.menu;localStorage.setItem(KEY(),JSON.stringify(o))}catch(x){}};
  const cur=()=>{const v=st();return v.scn[v.cur]};
  const drafts=()=>st().scn.reduce((a,s)=>a+s.moves.length,0);
  function nrec(){const r=safe(()=>H().get('phn'),null);return Object.assign({v:1,plans:[]},r&&r.d?clone(r.d):{})}
  function nmut(fn){if(!canHat()){say('You can view Scenarios, not change them');return false}const o=nrec();if(fn(o)===false)return false;H().put('phn',{t:'phn',ar:'hat',w:['hat'],d:o});return true}

  // ---------- where it shows
  const onPage=()=>tool()==='hat'&&safe(()=>X().page(),'')==='Scenarios';
  const reading=()=>onPage()&&!!st().rcv&&safe(()=>myAsks().some(z=>z.scn===st().rcv),false);   // someone answering an ask sees only the ask
  const live=()=>hasProd()&&sees()&&!reading()&&(onPage()||(st().open&&tool()!=='hat'));
  const leftTool=()=>onPage()?st().tool:tool();
  const boardLive=()=>live()&&leftTool()==='sched'&&!(typeof SCN!=='undefined'&&SCN);

  // ---------- facts about a move
  const dn=d=>d==='bone'?'the Boneyard':X().dayName(d);
  const lineOf=key=>safe(()=>X().allLines().find(l=>l.key===key),null);
  const lineName=l=>l?`${X().acctFull(l.a)} · ${X().lineLabel(l)}`:'A line that was removed';
  const liveRows=()=>safe(()=>GroveBB.calc().rows,{})||{};
  const lineNow=l=>{if(!l)return 0;if(l.sub)return Math.round((safe(()=>X().lineAmt(l).t,0)||0)*100)/100;const z=liveRows()[l.id];return z?Math.round((z.s||0)*100)/100:0};
  const holder=key=>safe(()=>GroveHat.holds()[key],null)||null;
  const elN=id=>safe(()=>X().elOf(X().rec(),id),null);
  const scN=m=>m.pl||m.sc;
  function title(m){const x=X();
    if(m.t==='mv'){const from=m.fr||x.scDay(m.sc);return m.to==='bone'?`Sc ${scN(m)} off the Board`:String(from)===String(m.to)?`Sc ${scN(m)} reordered on ${dn(m.to)}`:`Sc ${scN(m)} to ${dn(m.to)}`}
    if(m.t==='rx')return `${m.n} · sc ${m.sc}`;
    if(m.t==='ln'){const l=lineOf(m.key);const nm=l?x.lineLabel(l):'a line that was removed';return +m.to>0?`${nm} at ${usd(m.to)}`:`Drop ${nm}`}
    if(m.t==='lv')return m.lv.label||'A Cap Solver move';
    if(m.t==='pb'){const y=elN(m.el);return y?`Plan B for ${y.n}: ${(y.pb||{}).v||''}`:'A Plan B that was removed'}
    return ''}
  // a budget line's account, with its department, and then its own words: neither is printed twice
  const lvT=lv=>{const f=String(X().acctFull(lv.a)||''),T=String(lv.label||'').split(' · '),i=T.lastIndexOf(f.split(' · ').pop(),2);return i>=0&&i<T.length-1?[T.slice(0,i+1).join(' · '),T.slice(i+1).join(' · ')]:[f,T.join(' · ')]};
  const mtool=m=>m.t==='mv'||m.t==='rx'?'Schedule':m.t==='pb'?'Producer’s Brief':'Budget & Books';
  function mkind(m){if(m.t==='rx')return 'Change the scene';if(m.t==='mv')return 'Structure';if(m.t==='pb')return 'Plan B';
    if(m.t==='ln'){const h=holder(m.key);return h&&h.tier==='Gives first'?'Gives first':h&&h.tier==='Flex'?'Flex':'Money'}
    const t=m.tier||'';return t==='Gives first'?'Gives first':m.str?'Structure':t==='Flex'?'Flex':'Money'}
  function mels(m){const x=X(),o=x.rec();if(m.t==='mv'||m.t==='rx')return x.elsFor(o,{sc:[String(m.sc)]});if(m.t==='ln'){const h=holder(m.key);return h?[h.id]:[]}if(m.t==='lv')return m.lv.el?[m.lv.el]:[];if(m.t==='pb')return [m.el];return []}
  // who decides, from Check with on the elements a move touches (strongest wins); a change agreed ahead counts as checked
  function owner(m){const x=X(),o=x.rec();
    if(m.t==='rx'){const c=((o.sw[m.sc]||{}).ch||[]).find(z=>z.k===m.k);if(c)return {k:'ok',p:x.dirFull()||'the director',note:'Agreed ahead'+(c.at?' · '+x.dLong(c.at):'')}}
    return x.ownerOf(o,{els:mels(m).filter(id=>x.elOf(o,id))})}
  const blkOf=m=>m.t==='rx'?(m.blk||[]):m.t==='mv'&&m.to!=='bone'?[Object.assign({k:'day',v:String(m.to)},m.fr?{fr:String(m.fr)}:{})]:[];
  // Dec 15 (call 11): a scene change can be added with empty values; they open inline in the stack, and it counts once they're filled
  const NEEDV=new Set(['room','ie','tod','day','castout','bg','double','add','rem','setups','e8','light','tagadd','tagrem']);
  const blanksB=blk=>(blk||[]).map((b,i)=>[b,i]).filter(([b])=>NEEDV.has(b.k)&&(b.v===''||b.v==null)).map(([,i])=>i);
  const blanks=m=>m.t==='rx'?blanksB(m.blk):[];
  // never onto a day that has been shot; a scene staying on its own day is not a move onto it
  const ontoShot=m=>{const x=X();const to=m.t==='mv'?(m.to==='bone'||String(m.fr||x.scDay(m.sc)||'')===String(m.to)?'':m.to):((m.blk||[]).find(b=>b.k==='day'&&b.v)||{}).v;return to&&x.shotD(to)?to:''};
  const missing=m=>{const x=X();if(m.t==='rx'&&x.SCN()[m.sc]&&blanks(m).length)return 'Fill in '+(blanks(m).length===1?'its blank':'its '+blanks(m).length+' blanks')+' to try it';if(m.t==='mv'||m.t==='rx')return !x.SCN()[m.sc]?`Sc ${m.sc} is no longer in the script`:m.t==='mv'&&m.to!=='bone'&&!x.dayKeys().includes(String(m.to))?'That shoot day is gone':ontoShot(m)?`${dn(ontoShot(m))} has been shot`:'';if(m.t==='ln')return lineOf(m.key)?'':'That budget line is gone';if(m.t==='pb'){const y=elN(m.el);return y&&(y.pb||{}).v?'':'That Plan B is gone'}return ''};

  // ---------- Dec 15 (call 9): facts behind the dashed numbers a new call brings (meals, a rideshare, notice, the drive back)
  const isoL=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const onDayN=(n,d)=>{const t=String(n.days||'').toLowerCase().trim();if(!t)return false;if(t==='all')return true;return t.split(/[,\s]+/).some(p=>{const m=/^(\d+)\s*[–-]\s*(\d+)$/.exec(p);return m?(+d>=+m[1]&&+d<=+m[2]):p===String(d)})};
  const mealNd=d=>X().needs().find(n=>!n.cut&&n.dept==='Craft Service & Catering'&&onDayN(n,d)&&+n.q>0)||null;
  // a need's estimate is for the quantity it has now (GS68 in grove-needs.js): written with that quantity, after it
  const GS68=(m,est,id)=>{const o=Object.assign({},m,{est,eq:Math.max(1,+((H().get(id)||{}).d||{}).q||1)});delete o.ea;return o};
  const ndEst=id=>safe(()=>{const v=GroveBB.num(((window.GroveNeeds&&GroveNeeds.mny?GroveNeeds.mny(id):H().sens(id))||{}).est);return v==null?null:+v},null);
  // a rideshare is only brought up where the person already rides one in a Travel plan (a Rideshare vehicle, or rideshare / car service as their way)
  function ridesOf(c){const pp=safe(()=>GrovePeople.castPP(c),null);if(!pp||!pp.id)return false;
    return X().dayKeys().some(d=>{const r=safe(()=>H().get('trv~'+d),null);const p=r&&r.d;if(!p)return false;const me=(p.ppl||{})[pp.id]||{};const v=(p.veh||[]).find(z=>z.id===me.veh);return (v&&v.kind==='Rideshare')||/rideshare|car service/i.test(String(me.mode||(me.home||{}).mode||''))})}
  // what a rideshare costs: a budget line for rideshares (its rate), else the rideshares paid in Expenses (their average). Nothing held → null.
  function rideCost(){const x=X();const RE=/\b(rideshares?|car service|uber|lyft|taxi|cab)\b/i;
    if(x.BBready()){const l=x.allLines().find(z=>RE.test(x.lineLabel(z)));if(l){const r=+((l.r||{}).r);const v=r>0?r:x.lineAmt(l).t;if(v>0)return {v:Math.round(v),why:`From Budget & Books · ${x.acctFull(l.a)} · ${x.lineLabel(l)}`}}}
    const E=safe(()=>GroveBBX.entries(GroveBBX.X()).filter(r=>RE.test((r.desc||'')+' '+(r.ven||''))&&+r.amt>0),[])||[];if(E.length){const v=Math.round(E.reduce((s,r)=>s+(+r.amt),0)/E.length);return {v,why:`From Expenses · the ${E.length===1?'rideshare':E.length+' rideshares'} paid so far${E.length>1?', on average':''}`}}return null}
  // notice: how long before call this production's call sheets have gone out (the median of every sent day), else my assumption
  function noticeProp(){const x=X();const F=x.sqFacts();const L=[];x.dayKeys().forEach(d=>{const r=safe(()=>H().get('cs~'+d),null);const hs=((r&&r.d&&r.d.hist)||[]).map(z=>+z.at).filter(Boolean);const ts=F.dCall(d);if(hs.length&&ts!=null){const h=(ts-Math.min(...hs))/36e5;if(h>0)L.push(h)}});
    if(L.length){L.sort((p,q)=>p-q);const v=Math.round(L[Math.floor(L.length/2)]);return {v,why:`From Call Sheets · this production’s call sheets have gone out about ${v} hr before call`}}return {v:24,why:'Type the notice from their deal memo'}}
  // each vehicle's first leg home from set, from the Travel plan (its own leg minutes)
  function homeLegs(d){if(!window.GroveTravel||!safe(()=>H().get('trv~'+d),null))return [];const R=safe(()=>GroveTravel.compute(GroveTravel.facts(+d)),null);const p=safe(()=>GroveTravel.facts(+d).plan,null);if(!R||!p)return [];
    return (p.veh||[]).filter(v=>v.kind!=='Rideshare').map(v=>{const V=R.V[v.id];if(!V||!V.hStops||V.hStops.length<2||V.hDep==null)return null;const m=V.hTimes[1]-V.hTimes[0];const a2=V.hStops[0].at,b2=V.hStops[1].at;return {id:v.id,n:v.name||'Vehicle',a:a2,b:b2,dep:V.hDep,m:isNaN(m)||(m===0&&String(a2||'').trim().toLowerCase()!==String(b2||'').trim().toLowerCase())?null:m,home:V.hTimes[V.hTimes.length-1]}}).filter(Boolean)}
  // ---------- trying a stack on a copy of the production
  // fr: only the part on that day moves (a split scene has one part to a day); without it, or for a whole scene, every strip of it does
  const stripsOf=sc=>{const o=[];sc=String(sc);for(const d in BOARD)(BOARD[d]||[]).forEach((r,i)=>{if(r&&r.t==='STRIP'&&String(r.sc)===sc)o.push({d:String(d),i,r})});return o};
  const nextOf=q=>{const n=(BOARD[q.d]||[]).slice(q.i+1).find(r=>r&&r.t==='STRIP'&&String(r.sc)!==String(q.r.sc));return n?String(n.sc):''};
  const renum=sc=>{if(stripsOf(sc).filter(q=>q.r.pt).length)safe(()=>GroveFix.renum(sc))};
  function putIn(d,items,ref){const D=BOARD[d];let i=ref?D.findIndex(r=>r&&r.t==='STRIP'&&String(r.sc)===String(ref)):-1;if(i<0)i=D.findIndex(r=>r&&r.t==='WRAP');if(i<0)i=D.findIndex(r=>r&&r.t==='END');if(i<0)i=D.length;D.splice(i,0,...items)}
  function place(sc,to,ref,fr){sc=String(sc);const all=stripsOf(sc);const one=fr&&to!=='bone'&&all.length>1&&all.some(q=>q.d===String(fr))?String(fr):'';const rows=[];for(const d in BOARD){if(one&&String(d)!==one)continue;const keep=[];for(const r of BOARD[d]){if(r&&r.t==='STRIP'&&String(r.sc)===sc)rows.push(r);else keep.push(r)}BOARD[d]=keep}
    const inBone=BONE.some(z=>String(z)===sc);BONE=BONE.filter(z=>String(z)!==sc);if(!rows.length&&!inBone&&!S[sc])return;const items=rows.length?rows:[{t:'STRIP',sc:isNaN(+sc)||String(+sc)!==sc?sc:+sc}];
    if(to==='bone'||!BOARD[to]){BONE.push(items[0].sc);return}putIn(to,items,ref);renum(sc)}
  const pairsOf=()=>{const o={};for(const d in BOARD){let p=null;o[d]=new Set();(BOARD[d]||[]).forEach(r=>{if(!r||r.t!=='STRIP')return;const sc=String(r.sc);if(p&&p!==sc)o[d].add(p+'|'+sc);p=sc})}return o};
  function addBanners(adj,pairs0,stamp){let n=0;for(const d in BOARD){const rows=BOARD[d];let prev=null,gap=false;for(let i=0;i<rows.length;i++){const r=rows[i];if(!r)continue;if(r.t==='MOVE'){gap=true;continue}if(r.t!=='STRIP')continue;const sc=String(r.sc);const lc=(S[sc]||{}).loc||'';
        if(prev&&prev.sc!==sc&&lc&&prev.lc&&lc!==prev.lc&&!gap&&!(pairs0[d]&&pairs0[d].has(prev.sc+'|'+sc))){rows.splice(i,0,Object.assign({t:'MOVE',label:'COMPANY MOVE'},adj&&adj['g.move']!=null?{ovr:+adj['g.move']}:{},stamp?{sv:stamp}:{}));i++;n++}prev={sc,lc};gap=false}}return n}
  function applySched(mv,adj,pairs0){const set=(sc,k,v)=>{if(S[sc])S[sc][k]=v};
    mv.forEach(m=>{if(m.t==='mv')place(m.sc,m.to,m.ref,m.fr);
      else if(m.t==='rx')(m.blk||[]).forEach(b=>{const v=b.v;if(v===''||v==null){if(b.k==='cutsc')place(m.sc,'bone');return}
        if(b.k==='day')place(m.sc,v,'',b.fr);else if(b.k==='setups'){const n=parseInt(v,10);if(!isNaN(n))set(m.sc,'setups',n)}else if(b.k==='e8'){const n=parseFloat(v);if(n>0)set(m.sc,'e8',n)}
        else if(b.k==='light')set(m.sc,'light',v);else if(b.k==='castout'){if(S[m.sc])S[m.sc].cast=(S[m.sc].cast||[]).filter(c=>String(c)!==String(v))}
        else if(b.k==='room'){const mm=/^loc:([^@]+)/.exec(String(v));if(mm&&LOCS[mm[1]])set(m.sc,'loc',mm[1])}})});
    addBanners(adj,pairs0||{},0);
    mv.forEach(m=>{const v=adj[m.u+'.min'];if(v==null||m.fr||!S[m.sc]||typeof est!=='function')return;const s=S[m.sc];s.adj='';const t0=safe(()=>est(m.sc).total,null);if(t0==null)return;const d=Math.round(v-t0);s.adj=d?(d>0?'+':'')+d:''})}
  const amtOf=(m,adj)=>adj[m.u+'.to']!=null?+adj[m.u+'.to']:+m.to||0;
  function setLine(L,key,to){const [id,sub]=String(key).split('~');for(const a in L.A){const rows=L.A[a]||[];const i=rows.findIndex(r=>r.id===id);if(i<0)continue;let r=rows[i];
      if(sub){const q=(r.sub||[]).find(z=>z.id===sub);if(!q)return;if(!(to>0)){r.sub=r.sub.filter(z=>z.id!==sub);if(!r.sub.length)rows.splice(i,1);return}r=q}
      else if(!(to>0)){rows.splice(i,1);return}
      if(r.sub&&r.sub.length){r.sub=[{id:nid(),d:r.d||'',a:1,u:'Flat',x:1,r:to}];return}
      const g=safe(()=>GroveBB.G(),{});const A=r.a===''||r.a==null?1:safe(()=>GroveBB.ev(r.a,g),1),Xm=r.x===''||r.x==null?1:safe(()=>GroveBB.ev(r.x,g),1),Ym=r.y===''||r.y==null?1:safe(()=>GroveBB.ev(r.y,g),1);const q=(+A||0)*(+Xm||0)*(+Ym||0);
      if(r.u==='%'||!(q>0)){r.a=1;r.x=1;delete r.y;r.u='Flat';r.r=to}else r.r=Math.round(to/q*100)/100;return}}
  function budPatch(mv,adj){if(!X().BBready())return null;const lm=mv.filter(m=>m.t==='ln'||m.t==='lv');if(!lm.length)return null;let L=GroveBB.LN(),b=GroveBB.BB();
    const lev=lm.filter(m=>m.t==='lv').map(m=>Object.assign({},m.lv,adj[m.u+'.to']!=null?{to:adj[m.u+'.to']}:{}));if(lev.length&&window.GroveBBCap){const A=safe(()=>GroveBBCap.applied(lev),null);if(A){L=A.L;b=A.b}}
    lm.filter(m=>m.t==='ln').forEach(m=>setLine(L,m.key,amtOf(m,adj)));return {L,b}}
  const moveCount=d=>{const out=[];(BOARD[d]||[]).forEach(r=>{if(!r||r.t!=='STRIP')return;const n=(S[r.sc]||{}).loc||'';if(n&&out[out.length-1]!==n)out.push(n)});return Math.max(0,out.length-1)};
  // one state of the production, measured. Runs inside the sandbox; puts the Board back itself so several can be tried in a row.
  function measure(mv,adj,full){const x=X();const keepB=JSON.stringify(BOARD),keepO=JSON.stringify(BONE),keepS={};
    const touch=new Set(mv.filter(m=>m.t==='mv'||m.t==='rx').map(m=>String(m.sc)));touch.forEach(sc=>{if(S[sc])keepS[sc]=JSON.stringify({setups:S[sc].setups,e8:S[sc].e8,light:S[sc].light,cast:S[sc].cast,loc:S[sc].loc,adj:S[sc].adj})});
    const bud=budPatch(mv,adj);const c0=window.GroveBB&&GroveBB.calc,l0=window.GroveBB&&GroveBB.LN;
    const pairs0=pairsOf();
    try{applySched(mv,adj||{},pairs0);if(typeof applyCal==='function')applyCal();const E=evaluate(BOARD);window._E=E;const dk=x.dayKeys();
      const W={dk,day:{},call:{},wrap:{},ct:{},mv:{},scd:{},dur:{},dp:{},bone:BONE.length,res:(E.res||[]).map(r=>({k:r.k,day:r.day==null?'':r.day,st:r.st,text:r.text,reason:r.reason||''})),mvMin:adj&&adj['g.move']!=null?+adj['g.move']:(P.rows?P.rows.MOVE:30),est:null,cap:null,acc:{},D:[],Q:[],M:null};
      dk.forEach(d=>{const L=E.L[d];W.day[d]=L&&L.wrap!=null&&L.call!=null?Math.round(L.wrap-L.call):0;W.call[d]=L?L.call:null;W.wrap[d]=L?L.wrap:null;W.ct[d]=Object.keys((E.ct||{})[d]||{}).map(String);W.mv[d]=moveCount(d);
        ((L||{}).rows||[]).forEach(r=>{if(r.t==='STRIP'){W.dur[r.sc]=(W.dur[r.sc]||0)+(r.dur||0);W.dp[r.sc+'@'+d]=(W.dp[r.sc+'@'+d]||0)+(r.dur||0);W.scd[r.sc]=String(d)}})});
      if(x.BBready()){if(bud){GroveBB.calc=(Lx,b0)=>c0(Lx||bud.L,b0||bud.b);GroveBB.LN=v=>v?l0(v):clone(bud.L)}
        const Xc=safe(()=>GroveBB.calc(),null);if(Xc){W.est=Math.round(Xc.total*100)/100;for(const a in Xc.acc)W.acc[a]=Math.round((Xc.acc[a].t||0)*100)/100}W.cap=safe(()=>GroveBB.num((bud?bud.b:GroveBB.BB()).setup.cap),null)}
      if(full){const o=x.rec();const F=x.sqFacts();F.s=x.srec();const out={d:[],q:[]};x.CATCHES.forEach(fn=>{try{fn(o,F,out)}catch(z){}});
        W.D=out.d.map(d=>({id:d.id,k:d.k,t:d.t,cell:d.cell||null,lanes:d.lanes||[],by:d.by==null?null:d.by,need:d.goal&&d.goal.need!=null?+d.goal.need:null,fx:(d.els||[]).some(id=>(x.elOf(o,id)||{}).tier==='Fixed')}));
        W.Q=out.q.map(q=>({id:q.id,t:q.t,f:q.f||''}));W.M=safe(()=>GroveChange.metrics(dk),null)}
      return W}
    finally{if(c0){GroveBB.calc=c0;GroveBB.LN=l0}BOARD=JSON.parse(keepB);BONE=JSON.parse(keepO);for(const sc in keepS)if(S[sc])Object.assign(S[sc],JSON.parse(keepS[sc]));}}
  let WC=new Map();
  const wkey=(mv,adj,full)=>JSON.stringify([mv.map(m=>[m.t,m.sc,m.to,m.ref,m.fr,m.k,m.blk,m.key,m.lv,m.el,m.u]),adj,full?1:0]);
  function world(mv,adj,full){mv=mv.filter(m=>m.on!==false&&!missing(m));const k=wkey(mv,adj||{},full);const now=Date.now();const c=WC.get(k);if(c&&now-c.at<600)return c.W;
    const W=GroveChange.sandbox(()=>measure(mv,adj||{},full));if(WC.size>60)WC=new Map();WC.set(k,{at:now,W});return W}
  const worlds=sets=>GroveChange.sandbox(()=>sets.map(s=>measure(s.filter(m=>!missing(m)),{},false)));
  const flush=()=>{WC=new Map();WAYS=null};

  // ---------- "Against": today, or the plan as it stood at a lock (the newest saved version from before it)
  const LOCKS=[['sch','sched','Schedule Lock'],['loc','loc','Location Lock'],['scr','script','Script Lock']];
  function lockOf(k){const L=LOCKS.find(z=>z[0]===k);if(!L)return null;const iso=(X().locksOf?X().locksOf(X().rec()):(X().rec().locks||{}))[L[1]];if(!iso)return null;const end=new Date(iso+'T23:59:59').getTime();
    const ver=((typeof PROD!=='undefined'&&PROD&&PROD.versions)||[]).filter(v=>v.st&&v.at<=end).sort((p,q)=>q.at-p.at)[0]||null;
    const bv=X().BBready()?(safe(()=>GroveBB.BB().vers,[])||[]).filter(v=>v.at&&v.at<=end).sort((p,q)=>q.at-p.at)[0]||null:null;return {k,n:L[2],iso,ver,bv}}
  let LBC={};
  function baseOf(k){if(k==='now')return null;const L=lockOf(k);if(!L||(!L.ver&&!L.bv))return null;const ck2=k+':'+(L.ver?L.ver.id:'')+':'+(L.bv?L.bv.id:'');if(LBC.k===ck2&&Date.now()-LBC.at<5000)return LBC.v;
    let day=null;if(L.ver)day=safe(()=>GroveChange.sandbox(()=>{setData(clone(L.ver.st));if(typeof applyCal==='function')applyCal();const E=evaluate(BOARD);const o={};for(const d in E.L){const l=E.L[d];o[d]=l&&l.wrap!=null&&l.call!=null?Math.round(l.wrap-l.call):0}return o}),null);
    const est=L.bv?safe(()=>Math.round(GroveBB.calc(GroveBB.LN(L.bv.id)).total*100)/100,null):null;const v={L,day,est};LBC={k:ck2,at:Date.now(),v};return v}

  // ---------- effects: one tile per area of the production
  function build(scn,opt){opt=opt||{};const x=X(),v=st(),o=x.rec();const mv=scn.moves.filter(m=>m.on!==false&&!missing(m));const adj=scn.adj||{};const MX=x.maxDay();
    const B=world([],{},true),A=world(mv,adj,true);const base=opt.noBase?null:baseOf(v.base);const bday=d=>base&&base.day&&base.day[d]!=null?base.day[d]:B.day[d];const best=base&&base.est!=null?base.est:B.est;
    const num=m=>scn.moves.indexOf(m)+1;const T={},who={},resend=[],write=new Set();
    const row=(area,s,html,cap,m,xo)=>{const t=T[area]=T[area]||{a:area,rows:[],mv:new Set(),ask:new Set(),els:new Set(),sc:new Set()};t.rows.push({st:s,html,cap:cap||''});if(m){t.mv.add(num(m));mels(m).forEach(id=>t.els.add(id));if(m.sc!=null)t.sc.add(String(m.sc))}if(xo&&xo.ask)t.ask.add(xo.ask);if(xo&&xo.sc)xo.sc.forEach(n=>t.sc.add(String(n)))};
    const W=(p,r,txt)=>{if(!p)return;(who[p]=who[p]||{r:r||'',l:[]}).l.push(txt)};
    // pr = a number The Grove proposes (dotted until she confirms it with ✓ or types her own; its source on hover / tap)
    const inp=(key,val,unit,pre,pr)=>{const mine=adj[key]!=null;const sg=pr&&!mine;return `<span class="vinw${sg?' sg':''}"${sg&&pr.why?` data-why="${e(pr.why)}" title="${e(pr.why)}"`:''}>${pre||''}<input class="vin${mine?' mine':''}${sg?' sg':''}" data-adj="${e(key)}" data-fk="${e(key)}" inputmode="decimal" value="${e(val??'')}" placeholder="${sg&&(val==null||val==='')?'?':''}" aria-label="${e(unit==='$'?'Amount':unit)}">${unit==='$'?'':' '+unit}${sg&&val!=null&&val!==''?`<button type="button" class="vcf" data-cfm="${e(key)}" data-v="${e(val)}" title="Confirm this number" aria-label="Confirm this number">✓</button>`:''}${mine?`<button type="button" class="vrs" data-rst="${e(key)}" title="Back to the suggested number" aria-label="Back to the suggested number">↺</button>`:''}</span>`};
    const scl=(n,sc)=>`<b>Sc ${e(n)}</b> ${x.zpips(x.scW(o,sc||n))||''}`;
    const actor=c=>{const C=(typeof CAST!=='undefined'&&CAST[c])||{};const cn=x.castNow(c);return String(C.actor||(cn&&cn.name)||'').trim()};
    const person=c=>actor(c)?`<b>${e(actor(c))}</b> (${e(x.roleName(c))})`:`<b>${e(x.roleName(c))}</b>`;
    mv.forEach(m=>{if(m.t==='mv')write.add('Schedule');else if(m.t==='ln'||m.t==='lv')write.add('Budget & Books');else if(m.t==='pb')write.add('Producer’s Brief');else{const S1=new Set(['day','cutsc','setups','light']);(m.blk||[]).forEach(b=>write.add(S1.has(b.k)?'Schedule':'Producer’s Brief'))}});
    // schedule: every day whose length changes, against the day limit
    const chg=A.dk.filter(d=>A.day[d]!==bday(d));
    chg.forEach(d=>{const a=A.day[d],b=bday(d),over=a>MX,worse=over&&a>(B.day[d]||0);const s=over?(worse?'r':'a'):(MX-a<30&&a>b?'a':'k');
      row('Schedule & Shots',s,`<b>${dn(d)}</b> ${hm(b)} → <b>${hm(a)}</b>${over?'':' <span class="ok">✓</span>'}`,over?(worse?`${dn(d)} is ${hm(a)} · over the ${MX%60?hm(MX):MX/60+'-hour'} day`:`${dn(d)} · ${hm(a-MX)} left to cut`):s==='a'?`${dn(d)} · ${hm(MX-a)} under the ${MX%60?hm(MX):MX/60+'-hour'} day`:`${dn(d)} · ${hm(a)}`)});
    mv.forEach(m=>{if(m.t==='rx'&&A.scd[m.sc]&&A.dur[m.sc]!=null)row('Schedule & Shots','k',`${scl(m.sc)} ${e(m.n)} ${inp(m.u+'.min',Math.round(A.dur[m.sc]||0),'min')}`,'',m);if(m.t!=='mv')return;if(m.to==='bone'){row('Schedule & Shots','a',`${scl(m.sc)} off the Board · no shoot day`,`Sc ${m.sc} has no shoot day`,m);return}
      row('Schedule & Shots','k',`${scl(m.pl||m.sc,m.sc)} on ${dn(m.to)} ${m.fr?`<b>${hm(Math.round(A.dp[m.sc+'@'+m.to]||0))}</b>`:inp(m.u+'.min',Math.round(A.dur[m.sc]||0),'min')}`,'',m)});
    {const fk=r=>r.k+'|'+r.day;const was=new Map(B.res.map(r=>[fk(r),r.st]));
      A.res.forEach(r=>{if(r.k==='len'||r.k==='once')return;const b4=was.get(fk(r));const f=r.st==='FAIL',w=r.st==='WARN';const tx=String(r.text||'').trim();
        if((f||w)&&b4!=='FAIL'&&b4!=='WARN'&&b4!=='ACC')row('Schedule & Shots',f?'r':'a',`<b>${f?'A rule breaks':'A rule warns'}</b> · ${e(tx)}`,tx);
        else if(r.st==='PASS'&&(b4==='FAIL'||b4==='WARN'))row('Schedule & Shots','k',`<b>A rule clears</b> · ${e(tx)} <span class="ok">✓</span>`,'A rule clears')})}
    // per move, the option engine: story, requirements, place, paperwork, gear, tags
    const SKIP=/^(Day length|Shoot day|Cast calls|Company moves|A rule)/;
    mv.forEach(m=>{const blk=blkOf(m);if(!blk.length||(m.t!=='mv'&&m.t!=='rx'))return;const R=safe(()=>x.runRecipe(o,String(m.sc),blk,{ml:m.ml||{}}),null);if(!R)return;
      R.T.forEach(t=>{if(SKIP.test(t.w))return;const area=AREAS().includes(t.area)?t.area:'Story';const s=t.amb||t.bad?'a':'k';row(area,s,`<b>${e(t.w)}</b>${t.req?'':` · sc ${e(m.sc)}`} · ${e(t.cap||t.af||'')}`,t.req?t.cap:`${t.w} · sc ${m.sc}: ${t.cap||''}`,m)});
      const land=((o.sw[m.sc]||{}).land||[]).filter(Boolean);land.forEach((t,i)=>{const mk=(m.ml||{})[i];row('Story',mk===0?'a':'k',`${scl(m.sc)} must land “${e(t)}” <button type="button" class="vml ${mk===1?'y':mk===0?'n':''}" data-ml="${e(m.u)}:${i}" aria-label="Must land: ${mk===1?'keeps it':mk===0?'loses it':'not marked'}">${mk===1?'✓ Keeps it':mk===0?'✕ Loses it':'Keeps it?'}</button>`,mk===0?`Sc ${m.sc} loses what must land`:mk===1?`Sc ${m.sc} keeps what must land`:`Sc ${m.sc} · must land to mark`,m)});
      if(m.t==='mv'&&!land.length&&!R.T.some(t=>t.area==='Story'&&!SKIP.test(t.w)))row('Story','k',`${scl(m.pl||m.sc,m.sc)} ${dn(m.fr||B.scd[m.sc]||'bone')} → ${dn(m.to)}`,`Sc ${m.sc} moves`,m)});
    mv.forEach(m=>{if(m.t!=='pb')return;const y=x.elOf(o,m.el);if(!y)return;const area=y.home==='CAST'?'Cast':y.home==='LOCATIONS'?'Locations':['CAMERA','ELECTRIC','GRIP','SOUND','PROPS','SET DRESSING','WARDROBE','ART DEPARTMENT'].includes(y.home)?'Gear & Needs':'Story';
      row(area,'a',`<b>${e(y.n)}</b> → its Plan B: <b>${e(y.pb.v)}</b>`,`${y.n} goes to its Plan B`,m,y.cw&&!x.isMe(y.cw)?{ask:y.cw}:null);W(y.cw&&!x.isMe(y.cw)?y.cw:'',x.memberFor(y.cw)?'':'',`${y.n} goes to its Plan B`)});
    // cast: who is called on which day, and the day's times
    A.dk.forEach(d=>{const a0=B.ct[d]||[],a1=A.ct[d]||[];
      a1.filter(c=>!a0.includes(c)).forEach(c=>{const cn=x.castNow(c);const fr=cn&&(cn.days||{})[d];const src=mv.find(m=>(m.t==='mv'||m.t==='rx')&&((x.SCN()[m.sc]||{}).cast||[]).map(String).includes(c)&&String(A.scd[m.sc])===String(d));
        row('Cast',fr==='free'?'k':'a',`${person(c)} also called ${dn(d)} · ${fr==='no'?'marked not free in Casting':fr==='free'?'free that day ✓':'not marked in Casting yet'}`,fr==='no'?`${actor(c)||x.roleName(c)} is marked not free ${dn(d)}`:`${actor(c)||x.roleName(c)} also called ${dn(d)}`,src);W(actor(c)||x.roleName(c),actor(c)?x.roleName(c):'Role',`Also called ${dn(d)}`)});
      a0.filter(c=>!a1.includes(c)).forEach(c=>{row('Cast','k',`${person(c)} not called ${dn(d)}`,`${actor(c)||x.roleName(c)} not called ${dn(d)}`);W(actor(c)||x.roleName(c),actor(c)?x.roleName(c):'Role',`Not called ${dn(d)}`)})});
    // Dec 15 (call 9): what a person called on a new day brings with them, as dashed fields that read and write their one home
    const extra=[],homes=[];// money these add through Needs (it reaches the budget through Incoming, as every Need does) · what Apply writes to their homes
    A.dk.forEach(d=>{const a0=B.ct[d]||[],a1=A.ct[d]||[];const add=a1.filter(c=>!a0.includes(c)),rem=a0.filter(c=>!a1.includes(c));if(!add.length&&!rem.length)return;
      const src=mv.find(m=>(m.t==='mv'||m.t==='rx')&&String(A.scd[m.sc])===String(d))||mv.find(m=>(m.t==='mv'||m.t==='rx')&&String(B.scd[m.sc])===String(d));
      // meals: the day's catering Need, its headcount and its estimate
      const n=mealNd(d);if(n&&x.canMoney()){const q0=+n.q,e0=ndEst(n.id);const qK='nd:'+n.id+':q',eK='nd:'+n.id+':est';const q1=adj[qK]!=null?+adj[qK]:Math.max(0,q0+add.length-rem.length);const e1=adj[eK]!=null?+adj[eK]:e0!=null&&q0>0?Math.round(e0/q0*q1*100)/100:null;
        if(q1!==q0||(e1!=null&&e0!=null&&Math.abs(e1-e0)>0.5)){if(e1!=null&&e0!=null)extra.push(e1-e0);homes.push({k:'nd',id:n.id,q:q1,est:e1});row('Budget','k',`<b>${e(n.n)}</b>${new RegExp('\\b'+dn(d)+'\\b').test(n.n)?'':' · '+dn(d)} · ${q0} → ${inp(qK,q1,'people')} · ${e0!=null?usd(e0)+' → ':''}${inp(eK,e1,'$','$')}`,`${n.n} · ${x.plural(q1,'person','people')}${e1!=null&&e0!=null?' · '+sgn(e1-e0):''}`,src)}}
      add.forEach(c=>{const nm=actor(c)||x.roleName(c);
        // a rideshare, where they already ride one on another day; its cost proposed from what The Grove holds
        if(ridesOf(c)&&x.canMoney()){const rk='rd:'+c+':'+d;const pr=rideCost();const v=adj[rk]!=null?+adj[rk]:pr?pr.v:null;if(v!=null)extra.push(v);homes.push({k:'rd',c,d,n:nm,v:adj[rk]!=null?+adj[rk]:null});row('Budget',v==null?'a':'k',`<b>Rideshare</b> · ${e(nm)}, ${dn(d)} ${inp(rk,v,'$','+$',{why:pr?pr.why:'Type the cost'})}`,v==null?`${nm}’s rideshare ${dn(d)} · what it costs to type`:`${nm}’s rideshare ${dn(d)} · +${usd(v)}`,src)}
        // notice: proposed from how long before call this production's call sheets have gone out
        const ts=x.sqFacts().dCall(d);if(ts!=null){const nk='nt:'+c+':'+d;const pr=noticeProp();const h=adj[nk]!=null?+adj[nk]:pr.v;const by=ts-h*36e5;const late=by<Date.now();
          row('Deadlines',late?'a':'k',`<b>${e(nm)}</b> · ${dn(d)} · ${inp(nk,h,'hr','',{why:pr.why})} notice · ${late?'that time has passed':`tell them by <b>${e(x.dS(isoL(by)))} · ${e(x.clk(by))}</b>`}`,late?`${nm}’s notice for ${dn(d)} has passed`:`Tell ${nm} by ${x.dS(isoL(by))} · ${x.clk(by)}`,src)}})});
    // the drive back: each vehicle's first leg home from set (the Travel plan's own leg minutes), against the day's new wrap
    A.dk.forEach(d=>{if(A.wrap[d]==null||B.wrap[d]==null||Math.round(A.wrap[d])===Math.round(B.wrap[d]))return;const V=homeLegs(d);const dw=A.wrap[d]-B.wrap[d];
      V.forEach(v=>{const k='lg:'+d+':'+v.id;const m=adj[k]!=null?+adj[k]:v.m;if(adj[k]!=null)homes.push({k:'lg',a:v.a,b:v.b,t:v.dep+dw,m:+adj[k]});row('Travel','k',`<b>${dn(d)}</b> ${e(v.n)} back ${v.home!=null?ck(v.home)+' → ':''}<b>${v.home!=null&&m!=null?ck(v.dep+dw+m+(v.home-v.dep-(v.m||0))):'?'}</b> · drive back ${inp(k,m,'min')}`,`${dn(d)} ${v.n} back${v.home!=null&&m!=null?' '+ck(v.dep+dw+m+(v.home-v.dep-(v.m||0))):''}`)})});
    if(!base)A.dk.filter(d=>A.day[d]!==B.day[d]&&A.call[d]!=null&&B.call[d]!=null&&A.day[d]>0&&B.day[d]>0).forEach(d=>{const tx=[Math.round(B.call[d])!==Math.round(A.call[d])?`call ${ck(B.call[d])} → ${ck(A.call[d])}`:'',Math.round(B.wrap[d])!==Math.round(A.wrap[d])?`wrap ${ck(B.wrap[d])} → ${ck(A.wrap[d])}`:''].filter(Boolean).join(' · ');if(!tx)return;
      const names=(A.ct[d]||[]).filter(c=>(B.ct[d]||[]).includes(c));const cp=`${dn(d)} wrap ${ck(A.wrap[d])}`;
      if(names.length)row('Cast','k',`<b>${dn(d)}</b> ${tx} · ${e(list(names.map(c=>actor(c)||x.roleName(c))))}`,cp);row('Crew','k',`<b>${dn(d)}</b> crew ${tx}`,cp);
      names.forEach(c=>W(actor(c)||x.roleName(c),actor(c)?x.roleName(c):'Role',`${dn(d)} ${tx}`));W(x.ad1(),'1st AD',`${dn(d)} schedule · ${hm(B.day[d])} → ${hm(A.day[d])}`)});
    {const sx=extra.reduce((s,v)=>s+v,0);if(Math.abs(sx)>0.5)row('Budget','k',`<b>Needs</b> ${sgn(sx)} · meals and rideshares, through the budget’s Incoming`,`Needs ${sgn(sx)}`)}
    // the people asked
    mv.forEach(m=>{const w=owner(m),vw=(scn.view||{})[m.u];if((w.k==='joint'||w.k==='their')&&vw==='no')row(m.t==='ln'||m.t==='lv'?'Budget':m.t==='pb'?'Story':'Crew','a',`<b>${e(w.p)}</b> is not OK with “${e(title(m))}”`,`${w.p} is not OK with it`,m,{ask:w.p});
      if(w.k==='joint'||w.k==='their'||w.k==='ok')W(w.p,'',w.k==='ok'?`${title(m)} · ${w.note}`:title(m))});
    // locations, gear and travel
    mv.forEach(m=>{if(m.t!=='mv'||m.to==='bone')return;const s=x.SCN()[m.sc]||{};const lc=s.loc||'';if(lc&&String(m.fr||B.scd[m.sc]||'')!==String(m.to)){const others=x.dayScs(m.to).some(k=>k!==String(m.sc)&&(x.SCN()[k]||{}).loc===lc);if(!others)row('Locations','a',`<b>${e(lc)}</b> also needed ${dn(m.to)} · its owner and permit to check`,`${lc} also needed ${dn(m.to)}`,m)}
      x.needs().forEach(n=>{if(n.cut)return;const scs=scNums(n.sc);if(!scs.includes(String(m.sc)))return;const t=String(n.days||'').toLowerCase().trim();if(!t||t==='all')return;const on=t.split(/[,\s]+/).some(p=>{const r=/^(\d+)\s*[–-]\s*(\d+)$/.exec(p);return r?(+m.to>=+r[1]&&+m.to<=+r[2]):p===String(m.to)});
        if(!on)row('Gear & Needs','a',`<b>${e(n.n)}</b> is set for Day ${e(n.days)} · sc ${e(m.sc)} moves to ${dn(m.to)}`,`${n.n} isn’t booked for ${dn(m.to)}`,m)})});
    A.dk.forEach(d=>{const b=B.mv[d]||0,a=A.mv[d]||0;if(a!==b)row('Travel',a>b?'a':'k',`<b>${dn(d)}</b> company moves ${b} → <b>${a}</b> · ${inp('g.move',A.mvMin,'min')} each`,a>b?`${dn(d)} adds ${x.plural(a-b,'company move')}`:`${dn(d)} saves ${x.plural(b-a,'company move')}`);
      const l0=B.M&&B.M.late[d],l1=A.M&&A.M.late[d];if(l1!=null&&l1!==(l0||0))row('Travel',l1>(l0||0)?'a':'k',l1?`<b>${dn(d)}</b> · ${x.plural(l1,'person','people')} would miss their call`:`<b>${dn(d)}</b> · everyone still makes their call`,l1?`${dn(d)} · ${x.plural(l1,'person','people')} would miss their call`:`${dn(d)} travel still works`)});
    // budget
    if(A.est!=null&&(Math.abs(A.est-(best==null?A.est:best))>0.5||mv.some(m=>m.t==='ln'||m.t==='lv'))){const fixed=(x.limEl(o,'lim:cap',/\bcap$/i)||{}).tier==='Fixed';const b=best==null?B.est:best;
      if(A.cap!=null){const over=A.est-A.cap,ob=(B.est||0)-A.cap;const s=over>0.5?(over>ob+0.5?(fixed?'r':'a'):'a'):'k';
        row('Budget',s,`Estimate ${usd(b)} → <b>${usd(A.est)}</b> · ${over>0.5?usd(over)+' over the cap':Math.abs(over)<=0.5?'at the cap ✓':usd(-over)+' under the cap ✓'}`,over>0.5?(over>ob+0.5?`${usd(over)} over the cap · ${usd(over-Math.max(0,ob))} more`:`${usd(over)} left to cover`):Math.abs(over)<=0.5?'At the cap':`${usd(-over)} under the cap`)}
      else row('Budget','k',`Estimate ${usd(b)} → <b>${usd(A.est)}</b>`,`Estimate ${usd(A.est)} · ${sgn(A.est-b)}`);
      mv.forEach(m=>{if(m.t==='ln'){const l=lineOf(m.key);const h=holder(m.key);const s=h&&h.tier==='Fixed'?'r':h&&h.tier==='Protect'?'a':'k';
          row('Budget',s,`<b>${e(l?x.acctFull(l.a):'')}</b> · ${e(l?x.lineLabel(l):'')} ${usd(lineNow(l))} → ${inp(m.u+'.to',amtOf(m,adj),'$','$')}${h&&(s!=='k')?` · ${e(h.tier)} in the Brief`:''}`,s==='r'?`${h.n} is Fixed in the Brief`:s==='a'?`${h.n} is Protect in the Brief`:'',m,h&&h.cw&&!x.isMe(h.cw)?{ask:h.cw}:null)}
        else if(m.t==='lv'){const lv=m.lv;row('Budget','k',`<b>${e(lvT(lv)[0])}</b> · ${e(lvT(lv)[1])}${lv.from!=null&&lv.to!=null&&typeof lv.to==='number'?` ${lv.kind==='allow'||lv.kind==='rate'?usd(lv.from):e(lv.from)} → ${inp(m.u+'.to',adj[m.u+'.to']!=null?adj[m.u+'.to']:lv.to,'','')}`:''}`,'',m)}});
      Object.keys(A.acc).filter(a=>Math.abs((A.acc[a]||0)-(B.acc[a]||0))>0.5).sort((p,q)=>Math.abs(A.acc[q]-(B.acc[q]||0))-Math.abs(A.acc[p]-(B.acc[p]||0))).slice(0,5).forEach(a=>row('Budget','k',`<b>${e(x.acctFull(a))}</b> ${usd(B.acc[a]||0)} → <b>${usd(A.acc[a])}</b>`,''))}
    // sent call sheets
    if(A.M&&!base)A.dk.forEach(d=>{const s1=A.M.sent[d],s0=B.M&&B.M.sent[d];if(!s1||!s1.sent||!s1.changed||(s0&&s0.changed>=s1.changed))return;
      row('Sent & Signed','a',`<b>${dn(d)} call sheet</b> · sent to ${s1.sent} · ${s1.changed===1?'1 person’s sheet changes':s1.changed+' people’s sheets change'}`,`${dn(d)} call sheet to re-send`);resend.push([`${dn(d)} call sheet`,d]);
      const c=A.call[d];const iso=(DAYS[d]||{}).iso;if(iso)row('Deadlines','k',`${dn(d)} call sheet re-send · before <b>${e(x.dS(iso))}${c!=null?' · '+ck(c):''}</b>`,`Re-send before ${dn(d)}`)});
    // what The Squeeze would catch
    {const ids0=new Map(B.D.map(d=>[d.id,d])),ids1=new Map(A.D.map(d=>[d.id,d]));const areaOf=d=>d.cell&&AREAS().includes(d.cell[0])?d.cell[0]:d.lanes.includes('due')?'Deadlines':d.lanes.includes('bud')?'Budget':d.lanes.includes('sch')?'Schedule & Shots':'Story';const skip=id=>/^len:/.test(id)||id==='cap';
      A.D.forEach(d=>{if(skip(d.id))return;const b=ids0.get(d.id);if(!b)row(areaOf(d),d.k==='gate'||d.fx?'r':'a',`<b>${d.k==='gate'?'Hard stop':'New on The Squeeze'}</b> · ${e(d.t)}`,d.t);else if(d.need!=null&&b.need!=null&&d.need>b.need+0.5)row(areaOf(d),d.k==='gate'||d.fx?'r':'a',`<b>Gets worse</b> · ${e(d.t)}`,d.t);else if(d.need!=null&&b.need!=null&&d.need<b.need-0.5)row(areaOf(d),'k',`<b>Gets better</b> · ${e(d.t)}`,d.t)});
      B.D.forEach(d=>{if(skip(d.id)||ids1.has(d.id))return;row(areaOf(d),'k',`<b>Clears</b> · ${e(d.t)} <span class="ok">✓</span>`,`Clears: ${d.t}`)});
      const q0=new Set(B.Q.map(q=>q.id));const q1=new Set(A.Q.map(q=>q.id));const qa=q=>/^(cast|one)/.test(q.id)?'Cast':/^(nd|gear|ret|nov)/.test(q.id)?'Gear & Needs':/^(permit)/.test(q.id)?'Paperwork & NYU':/^trv/.test(q.id)?'Travel':/^cap/.test(q.id)?'Budget':/^(sch|ms)/.test(q.id)?'Deadlines':'Schedule & Shots';
      A.Q.forEach(q=>{if(!q0.has(q.id)&&q.id!=='cap')row(qa(q),'a',`<b>New quick fix</b> · ${e(q.t)}${q.f?' → '+e(q.f):''}`,q.t)});B.Q.forEach(q=>{if(!q1.has(q.id)&&q.id!=='cap')row(qa(q),'k',`<b>Clears</b> · ${e(q.t)} <span class="ok">✓</span>`,`Clears: ${q.t}`)})}
    if(base&&base.day){const g=A.dk.filter(d=>base.day[d]!=null&&base.day[d]!==B.day[d]);if(g.length&&T['Schedule & Shots'])T['Schedule & Shots'].rows.push({st:'k',html:`Since the lock: ${g.map(d=>`${dn(d)} ${B.day[d]>base.day[d]?'+':'−'}${hm(Math.abs(B.day[d]-base.day[d]))}`).join(' · ')}`,cap:''})}
    if(base&&base.est!=null&&B.est!=null&&Math.abs(B.est-base.est)>0.5&&T.Budget)T.Budget.rows.push({st:'k',html:`Since the lock: ${sgn(B.est-base.est)}`,cap:''});
    const rank={r:0,a:1,k:2};
    const tiles=AREAS().filter(a=>T[a]).map(a=>{const t=T[a];t.st=t.rows.reduce((s,r)=>rank[r.st]<rank[s]?r.st:s,'k');const h=t.rows.find(r=>r.st===t.st&&r.cap)||t.rows.find(r=>r.cap);t.cap=h?h.cap:'';
      t.bad=a==='Schedule & Shots'?A.dk.reduce((s,d)=>s+Math.max(0,A.day[d]-MX)*10+(A.day[d]!==bday(d)&&A.day[d]<=MX&&MX-A.day[d]<30?1:0),0)+t.rows.filter(r=>r.st==='r'&&/rule/.test(r.html)).length*1000:a==='Budget'&&A.cap!=null?Math.max(0,A.est-A.cap)+t.rows.filter(r=>r.st==='r').length*1e6:t.rows.reduce((s,r)=>s+(r.st==='r'?10:r.st==='a'?1:0),0);return t});
    const asks={};mv.forEach(m=>{const w=owner(m);if(w.k==='joint'||w.k==='their')(asks[w.p]=asks[w.p]||[]).push(m)});
    return {A,B,MX,bday,best:best==null?B.est:best,homes,extra:extra.reduce((s,v)=>s+v,0),tiles,unch:mv.length?AREAS().filter(a=>!T[a]&&(a!=='Budget'||A.est!=null)):[],who,resend,write:[...write],asks,n:mv.length,red:tiles.filter(t=>t.st==='r').length,amb:tiles.filter(t=>t.st==='a').length}}
  const applyHold=R=>R.red>0||!R.n;

  // ---------- candidates: single moves in the Brief's order (change the scene → structure → Gives first → Flex → money)
  let uq=0;const mk=o=>Object.assign({u:'m'+Date.now().toString(36)+(++uq),on:true},o);
  function cands(W,want){const x=X(),o=x.rec();const out=[];const MX=x.maxDay();const days=want&&want.day?[String(want.day)]:W.dk.filter(d=>W.day[d]>MX);
    days.forEach(d=>{const scs=W.dk.includes(d)?Object.keys(W.scd).filter(sc=>W.dp[sc+'@'+d]!=null).sort((p,q)=>(x.scW(o,p)||0)-(x.scW(o,q)||0)):[];
      scs.slice(0,6).forEach(sc=>{((o.sw[sc]||{}).ch||[]).slice(0,2).forEach(c=>{const K=x.kindOf(c.k)||{};out.push({t:'rx',sc,k:c.k,n:K.n||'A change',blk:clone(x.chBlk(c,sc)),ml:Object.assign({},c.ml||{})})});
        (safe(()=>x.suggest(sc,o),[])||[]).filter(s=>!((o.sw[sc]||{}).sug||{})[s.key]).slice(0,1).forEach(s=>{const blk=x.kindBlk(s.k,sc,s.det||'');if(blk.some(b=>b.v!==''||b.k==='cutsc'))out.push({t:'rx',sc,k:s.k,n:(x.kindOf(s.k)||{}).n||'A change',blk})})});
      scs.slice(0,3).forEach(sc=>{const pt=!!x.partOn(sc,d);const to=W.dk.filter(k=>k!==String(d)&&!x.shotD(k)&&!(pt&&x.dayScs(k).includes(sc))).map(k=>[k,MX-W.day[k]-(pt?W.dp[sc+'@'+d]||0:W.dur[sc]||0)]).filter(r=>r[1]>=0).sort((p,q)=>q[1]-p[1])[0];if(to)out.push(Object.assign({t:'mv',sc,to:to[0],ref:''},pt?{fr:String(d),pl:x.scP(sc,d)}:{}))})});
    if(W.est!=null&&((want&&want.amt)||(W.cap!=null&&W.est>W.cap+0.5))){const hk=safe(()=>GroveHat.holds(),{})||{};
      Object.keys(hk).filter(k=>hk[k].tier==='Gives first').slice(0,4).forEach(k=>{if(lineNow(lineOf(k))>0)out.push({t:'ln',key:k,to:0})});
      const Mv=safe(()=>GroveBBCap.moves(),[])||[],Lv=safe(()=>GroveBBCap.levers(),[])||[];Mv.map((m,i)=>[m,Lv[i],m.o&&m.o.money&&m.o.from!=null&&m.o.to!=null?m.o.from-m.o.to:0]).filter(z=>z[1]&&z[2]>0.5&&z[1].kind!=='cap'&&z[1].kind!=='g'&&z[0].tier!=='Protect'&&!z[0].ask).sort((p,q)=>(p[0].tier==='Gives first'?0:1)-(q[0].tier==='Gives first'?0:1)||q[2]-p[2]).slice(0,4).forEach(([m,l])=>out.push({t:'lv',tier:m.tier||'',str:m.o.k==='days'||m.o.k==='step'?1:0,lv:{id:l.id,kind:l.kind,a:l.a,line:l.line||null,sub:l.sub||null,g:l.g||null,from:l.from??null,to:l.to??null,label:l.label,el:m.el||''}}))}
    const seen=new Set();return out.filter(c=>{const k=ckey(c);if(seen.has(k))return false;seen.add(k);return true}).slice(0,9)}
  const ckey=c=>c.t==='mv'?`mv:${c.sc}${c.fr?'@'+c.fr:''}`:c.t==='rx'?`rx:${c.sc}:${c.k}`:c.t==='ln'?`ln:${c.key}`:c.t==='lv'?`lv:${c.lv.id}`:`pb:${c.el}`;
  const hasMove=(scn,c)=>scn.moves.some(m=>ckey(m)===ckey(c));
  // ways to fix a tile: offered only if it makes that tile better and blocks nothing new (worked out after the page draws)
  let WAYS=null;
  function waysKey(scn){return wkey(scn.moves.filter(m=>m.on!==false),scn.adj||{},0)+st().base}
  function waysCalc(scn,R){const out={};const C=cands(R.A).filter(c=>!hasMove(scn,c));C.forEach(c=>{const m=mk(c);m.u='x'+ckey(c);const R2=safe(()=>build({moves:[...scn.moves,m],adj:scn.adj,view:scn.view},{}),null);if(!R2||R2.red>R.red)return;
      R.tiles.forEach(t=>{if(t.st==='k')return;const t2=R2.tiles.find(z=>z.a===t.a);const bad=t2?t2.bad:0;if(bad<t.bad)(out[t.a]=out[t.a]||[]).push({c,m,cap:t2&&t2.st!=='k'?t2.cap:'Clears it',bad})})});
    for(const a in out)out[a]=out[a].sort((p,q)=>KO[mkind(p.m)]-KO[mkind(q.m)]||p.bad-q.bad).slice(0,4);return out}
  let waysT=0;
  function waysSoon(){const scn=cur();const k=waysKey(scn);if(WAYS&&WAYS.k===k)return;clearTimeout(waysT);waysT=setTimeout(()=>{if(!live())return;const s2=cur();const k2=waysKey(s2);if(WAYS&&WAYS.k===k2)return;const R=safe(()=>build(s2),null);if(!R)return;WAYS={k:k2,by:R.tiles.some(t=>t.st!=='k')?waysCalc(s2,R):{}};if(st().tab==='fx'&&st().lens==='fx'&&!st().cmp)draw()},120)}
  const waysOf=(scn,t)=>WAYS&&WAYS.k===waysKey(scn)?(WAYS.by[t.a]||[]):null;

  // ---------- work backward from a goal
  let GOAL=null;
  function solve(){const x=X(),v=st(),g=v.goal;const B=world([],{},false);const d=g.d&&B.dk.includes(String(g.d))?String(g.d):B.dk.slice().sort((p,q)=>B.day[q]-B.day[p])[0];const MX=x.maxDay();
    const k=JSON.stringify([g.k,d,g.h,g.amt,B.day,B.est]);if(GOAL&&GOAL.k===k)return GOAL.r;
    const pool=(g.k==='day'?cands(B,{day:d}):cands(B,{amt:1}).filter(c=>c.t==='ln'||c.t==='lv')).slice(0,6).map(mk);const subs=[];
    for(let i=0;i<pool.length;i++){subs.push([pool[i]]);for(let j=i+1;j<pool.length;j++){subs.push([pool[i],pool[j]]);for(let n=j+1;n<pool.length;n++)subs.push([pool[i],pool[j],pool[n]])}}
    const Ws=subs.length?safe(()=>worlds(subs),[]):[];const ok=c=>g.k==='day'?c.day[d]<=(+g.h||12)*60:(B.est||0)-(c.est||0)>=(+g.amt||0)-0.5;
    const fine=c=>c.dk.every(k2=>c.day[k2]<=MX||c.day[k2]<=B.day[k2])&&(c.est==null||c.cap==null||c.est<=c.cap+0.5||c.est<=B.est+0.5)&&!c.res.some(r=>r.st==='FAIL'&&r.k!=='len'&&!B.res.some(z=>z.k===r.k&&String(z.day)===String(r.day)&&z.st==='FAIL'));
    const good=subs.map((s,i)=>({s,c:Ws[i]})).filter(z=>z.c&&ok(z.c)&&fine(z.c));const keyOf=s=>s.map(m=>m.u).sort().join('|');const gk=new Set(good.map(z=>keyOf(z.s)));
    const out=good.filter(z=>z.s.length===1||!z.s.some(m=>gk.has(keyOf(z.s.filter(y=>y!==m))))).map(z=>Object.assign(z,{score:Math.max(...z.s.map(m=>KO[mkind(m)]))*100+z.s.length*10+Math.max(0,(z.c.est||0)-(B.est||0))/100}))
      .sort((p,q)=>p.score-q.score).slice(0,3).map(z=>Object.assign(z,{B,d}));GOAL={k,r:out};return out}

  // ---------- saved plans re-check themselves
  function planSt(p){const bad=p.moves.map(missing).find(Boolean);if(bad)return ['a','Needs a look · '+bad];const x=X(),MX=x.maxDay();const Ws=safe(()=>worlds([[],p.moves.map(m=>Object.assign({},m,{on:true}))]),null);if(!Ws)return ['a','Needs a look'];const B=Ws[0],A=Ws[1];
    const d=A.dk.find(k=>A.day[k]>MX&&A.day[k]>B.day[k]);if(d)return ['a',`Needs a look · ${dn(d)} would be ${hm(A.day[d])}`];const f=A.res.find(r=>r.st==='FAIL'&&r.k!=='len'&&!B.res.some(z=>z.k===r.k&&String(z.day)===String(r.day)&&z.st==='FAIL'));if(f)return ['a','Needs a look · '+String(f.text||'a rule breaks')];
    if(A.est!=null&&A.cap!=null&&A.est>A.cap+0.5&&A.est>B.est+0.5)return ['a',`Needs a look · ${usd(A.est-A.cap)} over the cap`];return ['k','Re-checked today · still works']}

  // ---------- pieces of the pane
  const AV=(k,p)=>`<span class="zav zav-${k}" title="${e(p||'')}" aria-hidden="true">${e(ini(p))}</span>`;
  const kindTag=m=>{const k=mkind(m);return `<span class="vtag${k==='Change the scene'?' k':k==='Gives first'?' d':''}">${k}</span>`};
  const tmark=t=>`<span class="zk zk-${e(X().tierK(t))}" title="${e(t||'To place')}"><i></i></span>`;
  function ownHTML(scn,m){const w=owner(m);if(w.k==='you')return '';if(w.k==='ok')return `<div class="vown">${AV('their',w.p)}${e(w.note)}</div>`;const vw=(scn.view||{})[m.u]||'',as=(scn.asked||{})[m.u];
    return `<div class="vown">${AV('joint',w.p)}${as?`Sent to ${e(w.p)} · ${e(X().dLong(as))} ${e(X().clk(as))}`:`Check with ${e(w.p)}`}<select data-view="${e(m.u)}" data-fk="vw${e(m.u)}" title="Entered by ${e(X().meN())} after talking" aria-label="${e(w.p)}’s view"><option value=""${vw?'':' selected'}>View not in</option><option value="ok"${vw==='ok'?' selected':''}>Fine with it</option><option value="no"${vw==='no'?' selected':''}>Not OK</option></select></div>`}
  const toAsk=(scn,R,p)=>(R.asks[p]||[]).filter(m=>!(scn.asked||{})[m.u]&&!(scn.view||{})[m.u]);
  // the blocks a change was added with empty: the Brief's own inputs, inline in the stack (they stay here to change once filled)
  function fillHTML(m){const x=X();const B_=x.BLK||{};return `<div class="vfill">${(m.bl||[]).map(i=>{const b=(m.blk||[])[i];if(!b)return '';const h=String(x.blkInput(i,b,String(m.sc))||'').replace(/\son[a-z]+="[^"]*"/g,'').replace(/^<(select|input)/,`<$1 data-blk="${e(m.u)}:${i}" data-fk="bk${e(m.u)}${i}"`);
    return `<label class="vfl2${b.v===''||b.v==null?' bl':''}"><span>${e((B_[b.k]||{}).n||b.k)}</span>${h}</label>`}).join('')}</div>`}
  function stackHTML(scn,R){const ms=scn.moves;const ps=Object.keys(R.asks).filter(p=>toAsk(scn,R,p).length);
    return `<div class="vstk">${ms.length?ms.map((m,i)=>{const gone=missing(m);return `<div class="vmv${m.on===false||gone?' off':''}"><span class="vnum">${i+1}</span><input type="checkbox" data-tog="${e(m.u)}" data-fk="tg${e(m.u)}"${m.on!==false&&!gone?' checked':''}${gone?' disabled':''} aria-label="Include move ${i+1}"><span class="vmt">${e(title(m))}<small>${e(gone||mtool(m))}${m.src?' · from '+e(m.src):''} ${kindTag(m)}</small></span><button type="button" class="vmx" data-del="${e(m.u)}" aria-label="Remove move ${i+1}">✕</button>${m.t==='rx'&&(m.bl||[]).length?fillHTML(m):''}${gone?'':ownHTML(scn,m)}</div>`}).join(''):`<div class="vempty">No moves yet</div>`}</div>
    ${ps.length?`<div class="vasks">${ps.map(p=>`<button type="button" class="b" data-ask="${e(p)}">${AV('joint',p)}Ask ${e(p)} · ${toAsk(scn,R,p).length}</button>`).join('')}</div>`:''}`}
  const tabsHTML=()=>{const v=st();return `<div class="vsct">${v.scn.map((s,i)=>`<button type="button" class="b${i===v.cur&&!v.cmp?' on':''}" data-scn="${i}"><span>${e(s.name)}</span> <span class="vnum">${s.moves.filter(m=>m.on!==false).length}</span></button>`).join('')}${v.scn.length<3?`<button type="button" class="b" data-act="addscn" aria-label="Add a scenario">+</button>`:''}<span class="sp">${v.scn.length>1?`<button type="button" class="b${v.cmp?' on':''}" data-act="cmp">Compare</button>`:''}</span></div>`};
  const dDays=R=>`<div class="vdb2">${R.A.dk.map(d=>{const a=R.A.day[d],b=R.bday(d),chg=a!==b,sc=Math.max(R.MX*1.17,a,b)||1;const cls=a>R.MX?(a>(R.B.day[d]||0)?'r':'a'):chg&&R.MX-a<30?'a':'';
    return `<span>${dn(d)}</span><span class="vbar"><i class="${cls}" style="width:${Math.min(100,a/sc*100)}%"></i>${chg?`<i class="gh" style="width:${Math.min(100,b/sc*100)}%"></i>`:''}<u style="left:${R.MX/sc*100}%" title="${e(hm(R.MX))}"></u></span><span class="t">${hm(a)}</span>`}).join('')}</div>`;
  const dMoney=R=>{const a=R.A.est,b=R.best==null?a:R.best,cap=R.A.cap;const mx=Math.max(a,b,cap||0)*1.03,lo=Math.min(a,b,cap||a)*0.9,p=v=>Math.max(0,Math.min(100,(v-lo)/((mx-lo)||1)*100));
    // D (Dec 15): beside the estimate, the money not committed yet and what this scenario takes from it (estimate change + what it adds in Needs)
    const x=X();const U=x.uncom();const c=Math.round((a-b)+(R.extra||0));
    return `<div class="vbar"><i class="${cap!=null&&a>cap+0.5?'r':'m'}" style="width:${p(a)}%"></i>${Math.abs(a-b)>0.5?`<i class="gh" style="width:${p(b)}%"></i>`:''}${cap!=null?`<u style="left:${p(cap)}%" title="Cap"></u>`:''}</div><div class="vmn"><span>${usd(a)}</span>${cap!=null?`<span>Cap ${usd(cap)}</span>`:''}</div>${U?`<div class="vdm"><b>Uncommitted Money</b>${x.DRmoney(U.left,c,x.tierFor(x.rec(),c))}</div>`:''}`};
  function detHTML(scn,t){const x=X(),o=x.rec();const AT=x.AREATOOL[t.a];const tn=t.a==='Sent & Signed'?'Call Sheets':t.a==='Deadlines'?'Production Timeline':AT?AT[2].replace(/^the /,''):t.a;
    return `<h5>From</h5>${[...t.mv].map(n=>`<div class="vwl"><span class="vnum">${n}</span>${e(title(scn.moves[n-1]))}</div>`).join('')||`<div class="vwl"><span>The whole stack together</span></div>`}
    ${t.ask.size?`<h5>Who It Asks</h5>${[...t.ask].map(p=>`<div class="vwl">${AV('joint',p)}${e(p)}</div>`).join('')}`:''}
    ${t.els.size||t.sc.size?`<h5>Touches</h5><div class="vtch">${[...t.els].map(id=>x.elOf(o,id)).filter(Boolean).slice(0,8).map(y=>`<span class="zel">${tmark(y.tier)}${e(y.n)}</span>`).join('')}${[...t.sc].map(n=>`<span class="zsc">Sc ${e(n)} ${x.zpips(x.scW(o,n))||''}</span>`).join('')}</div>`:''}
    <h5>On Apply</h5><div class="vwl">${t.a==='Sent & Signed'?'Nothing is sent from here':'Follows in '+e(tn)}</div>`}
  function tileHTML(scn,t,R){const v=st();const ln=LN[t.a],open=v.tile===t.a,w=t.st==='k'?[]:waysOf(scn,t),wo=v.fixes===t.a;
    return `<div class="vt ${t.st}${open?' sel':''}" data-area="${e(t.a)}"><button type="button" class="vth" data-tile="${e(t.a)}" aria-expanded="${open}">${ln?`<span class="zln L-${ln}">${e(t.a)}</span>`:`<b class="ta">${e(t.a)}</b>`}<span class="nums">${[...t.mv].map(n=>`<span class="vnum">${n}</span>`).join('')}</span><span class="car">${open?'▾':'›'}</span></button>
    <div class="vcap">${e(t.cap)}</div>${t.a==='Schedule & Shots'?`<div class="vdr">${dDays(R)}</div>`:t.a==='Budget'&&R.A.est!=null?`<div class="vdr">${dMoney(R)}</div>`:''}
    ${t.st!=='k'||open?`<div class="vrows">${t.rows.map(r=>`<div class="vr ${r.st}">${r.html}</div>`).join('')}</div>`:'<div class="vgap"></div>'}
    ${w&&w.length?`<div class="vwf"><button type="button" class="vfix" data-fixes="${e(t.a)}" aria-expanded="${wo}">Ways to Fix <span class="vnum wh">${w.length}</span> ${wo?'▾':'›'}</button>${wo?w.map(z=>`<div class="vwy"><span><b>${e(title(z.m))}</b> ${kindTag(z.m)}${['joint','their'].includes(owner(z.m).k)?' '+AV('joint',owner(z.m).p):''}<small>→ ${e(z.cap)}</small></span><button type="button" class="b" data-fix="${e(t.a)}:${e(ckey(z.c))}">Add</button></div>`).join(''):''}</div>`:''}
    ${open?`<div class="vdet">${detHTML(scn,t)}</div>`:''}</div>`}
  function effectsHTML(scn,R){if(!R.n)return `<div class="vempty">No moves yet</div>`;const g=(k,nm)=>{const l=R.tiles.filter(t=>t.st===k);return l.length?`<div class="vgrp">${nm}<span class="c">${l.length}</span></div><div class="vtiles">${l.map(t=>tileHTML(scn,t,R)).join('')}</div>`:''};
    return `${g('r','Blocked')}${g('a','Needs Attention')}${g('k','Changes, Fine')}${R.unch.length?`<div class="vun"><b>Checked · No Change</b>${R.unch.map(e).join(' · ')}</div>`:''}`}
  function whoHTML(R){const k=Object.keys(R.who);if(!k.length)return `<div class="vempty">No one’s day changes</div>`;
    return `<div class="vnote">Nothing is sent from here.</div>`+k.map(p=>`<div class="vwho"><div class="vwhh">${AV('joint',p)}${e(p)} <span>${e(R.who[p].r)}</span></div><ul>${[...new Set(R.who[p].l)].map(l=>`<li>${e(l)}</li>`).join('')}</ul></div>`).join('')}
  function fragHTML(R){const x=X(),o=x.rec(),A=R.A;const days=A.dk.map(d=>[d,R.MX-A.day[d]]).filter(r=>A.day[r[0]]>0).sort((p,q)=>p[1]-q[1]);
    const lines=x.BBready()?x.allLines().filter(l=>!l.sub&&l.r&&l.r.u==='Allow').map(l=>{const nd=x.needs().filter(n=>!n.cut&&(n.ln===l.id||n.line===l.id||(Array.isArray(l.nd)?l.nd.includes(n.id):l.nd===n.id)));if(!nd.length)return null;const sum=nd.reduce((s,n)=>s+(safe(()=>GroveBB.num((H().sens(n.id)||{}).est),0)||0),0);return [lineName(l),lineNow(l)-sum]}).filter(Boolean).sort((p,q)=>p[1]-q[1]).slice(0,6):[];
    const nob=o.el.filter(y=>(y.tier==='Protect'||(y.req||[]).some(r=>r.lv==='E'))&&!(y.pb||{}).k).slice(0,8);const now=Date.now();
    const dl=A.D.filter(d=>d.by!=null&&d.by-now<48*36e5).sort((p,q)=>p.by-q.by).slice(0,6).map(d=>[d.t,d.by-now<0?'Past':x.dLong(d.by)+' · '+x.clk(d.by),d.by-now<12*36e5]);
    (safe(()=>GroveTL.items(),[])||[]).filter(i=>i&&i.d&&!i.done&&!/^x:nd:/.test(i.id)).forEach(i=>{const ts=new Date(i.d+'T23:59:00').getTime();if(ts-now<48*36e5&&ts-now>-864e5&&dl.length<8)dl.push([String(i.name||''),x.dS(i.d),ts-now<24*36e5])});
    return `<div class="vfr"><div class="vfc"><h4>Days Near 12 Hours</h4>${days.map(([d,s])=>`<div class="vfl ${s<0?'r':s<=30?'a':''}"><span>${dn(d)} · ${hm(A.day[d])}</span><b>${s<0?hm(-s)+' over':hm(s)+' left'}</b></div>`).join('')||'<div class="vfl"><span>No shoot days yet</span></div>'}</div>
    <div class="vfc"><h4>Lines at Their Allow</h4>${lines.map(l=>`<div class="vfl ${l[1]<0?'r':l[1]<=10?'a':''}"><span>${e(l[0])}</span><b>${l[1]<0?usd(-l[1])+' over':Math.abs(l[1])<0.5?'At its Allow':usd(l[1])+' left'}</b></div>`).join('')||'<div class="vfl"><span>No Allow line has Needs priced against it</span></div>'}</div>
    <div class="vfc"><h4>No Plan B</h4>${nob.map(y=>`<div class="vfl a"><span>${tmark(y.tier)} ${e(y.n)}</span><b>None</b></div>`).join('')||'<div class="vfl"><span>Every Protect element has one</span></div>'}</div>
    <div class="vfc"><h4>Deadlines Inside 48 Hours</h4>${dl.map(z=>`<div class="vfl ${z[2]?'a':''}"><span>${e(z[0])}</span><b>${e(z[1])}</b></div>`).join('')||'<div class="vfl"><span>None</span></div>'}</div></div>`}
  function cmpHTML(){const v=st();const Rs=v.scn.map(s=>build(s));const areas=AREAS().filter(a=>Rs.some(R=>R.tiles.some(t=>t.a===a)));const x=X();const over=Rs[0].A.dk.filter(d=>Rs.some(R=>R.A.day[d]!==R.B.day[d]||R.A.day[d]>R.MX));
    return `<div class="vcw"><table class="vcmp"><thead><tr><th>Area</th>${v.scn.map((s,i)=>`<th>${e(s.name)}<small>${x.plural(Rs[i].n,'move')}${Rs[i].red?' · '+Rs[i].red+' blocked':''}${Rs[i].amb?' · '+Rs[i].amb+' to look at':''}</small></th>`).join('')}</tr></thead><tbody>
    ${areas.map(a=>`<tr><td>${e(a)}</td>${Rs.map(R=>{const t=R.tiles.find(z=>z.a===a);return t?`<td class="${t.st}">${e(t.cap)}</td>`:'<td>No change</td>'}).join('')}</tr>`).join('')||`<tr><td colspan="${v.scn.length+1}">No moves yet</td></tr>`}
    ${over.map(d=>`<tr><td>${dn(d)}</td>${Rs.map(R=>`<td class="${R.A.day[d]>R.MX?(R.A.day[d]>R.B.day[d]?'r':'a'):'k'}">${hm(R.A.day[d])}</td>`).join('')}</tr>`).join('')}
    ${Rs[0].A.est!=null?`<tr><td>Estimate</td>${Rs.map(R=>`<td class="${R.A.cap!=null&&R.A.est>R.A.cap+0.5?'a':'k'}">${usd(R.A.est)}</td>`).join('')}</tr>`:''}</tbody></table></div>`}
  function lensHTML(){const v=st();const x=X();const opts=[['now','Today',true]].concat(LOCKS.map(([k,,n])=>{const L=lockOf(k);return L?[k,`${n} · ${x.dS(L.iso)}${L.ver||L.bv?'':' · nothing saved by then'}`,!!(L.ver||L.bv)]:null}).filter(Boolean));if(!opts.some(z=>z[0]===v.base&&z[2]))v.base='now';
    return `<div class="vlens">${[['fx','Effects'],['who','Who’s Affected'],['frag','What’s Fragile']].map(([k,n])=>`<button type="button" class="${v.lens===k&&!v.cmp?'on':''}" data-lens="${k}">${n}</button>`).join('')}<label>Against<select data-base data-fk="base">${opts.map(z=>`<option value="${z[0]}"${v.base===z[0]?' selected':''}${z[2]?'':' disabled'}>${e(z[1])}</option>`).join('')}</select></label></div>`}
  function actHTML(scn,R){const v=st(),f=v.form;const nc=Object.keys(R.asks).filter(p=>R.asks[p].some(m=>!(scn.view||{})[m.u]));const ed=canHat();
    return `<div class="vsum">${R.red?`<span class="r">${R.red} blocked</span>`:''}${R.amb?`<span class="a">${R.amb} need${R.amb>1?'':'s'} attention</span>`:''}<span>${R.tiles.length-R.red-R.amb} fine</span><span>${R.unch.length} unchanged</span>${nc.map(p=>`<span class="a">Not checked · ${e(p)}</span>`).join('')}</div>
    ${R.red?`<div class="vheld">Apply is held: ${R.tiles.filter(t=>t.st==='r').map(t=>e(t.cap)).join(' · ')}</div>`:''}
    <div class="vact"><button type="button" class="b or" data-act="apply"${applyHold(R)||!ed?' disabled':''}>Apply</button><button type="button" class="b${f==='plan'?' bk':''}" data-act="fplan"${R.n&&ed?'':' disabled'}>Save as plan</button><button type="button" class="b${f==='dec'?' bk':''}" data-act="fdec"${R.n&&ed?'':' disabled'}>Make it a decision</button><span class="sp"><button type="button" class="b" data-act="discard"${scn.moves.length||v.scn.length>1?'':' disabled'}>Discard</button></span></div>
    ${R.n&&R.write.length?`<div class="vnote">Apply writes to ${e(list(R.write))} and the Decision Log.</div>`:''}
    ${f==='plan'?`<div class="vform"><b>Plan name</b><input type="text" data-ftxt data-fk="ftxt" value="${e(v.ftxt)}" aria-label="Plan name"><div class="row"><button type="button" class="b bk" data-act="saveplan">Save</button><button type="button" class="b" data-act="fclose">Cancel</button></div></div>`:''}
    ${f==='dec'?`<div class="vform"><b>The call</b><input type="text" data-ftxt data-fk="ftxt" value="${e(v.ftxt)}" aria-label="The call">${decOpts().map((t,i)=>`<div class="vopt"><b>${'ABCD'[i]}</b><span>${e(t)}</span></div>`).join('')}<div class="row"><button type="button" class="b bk" data-act="savedec">Add to The Squeeze</button><button type="button" class="b" data-act="fclose">Cancel</button></div></div>`:''}`}
  const decOpts=()=>{const L=st().scn.filter(s=>s.moves.some(m=>m.on!==false&&!missing(m))).map(s=>s.moves.filter(m=>m.on!==false&&!missing(m)).map(title).join(' + '));return L.length===1?L.concat(['Leave the plan as it is']):L};
  function doneHTML(){const v0=st();const d=v0.done;const lf=v0.left&&v0.left.l.length?`<div class="vlft"><button type="button" class="vmx" data-act="hideleft" aria-label="Close">✕</button><b>Changed Since, Left as It Is · ${e(v0.left.t)}</b><ul>${v0.left.l.map(t=>`<li>${e(t)}</li>`).join('')}</ul></div>`:'';if(!d||d.hide)return lf;const gone=!!d.did&&(z=>!z||!z.ap||z.ap.at!==d.at)(X().decOf(d.did));const sentN=Object.keys(d.sent||{}).length;const x=X();
    return `${lf}<div class="vapl"><div class="vaph"><span>Applied · ${e(d.name)} · ${e(x.dLong(d.at))} · ${e(x.clk(d.at))}</span><span class="sp"><button type="button" class="b" data-act="undo"${sentN||d.undone||gone?' disabled':''}>Undo</button><button type="button" class="x" data-act="hidedone" aria-label="Close">✕</button></span></div><div class="vapb">
    <div class="vapr"><b>Written to</b>${d.write.map(w=>`<span class="vtag">${e(w)}</span>`).join('')}<button type="button" class="vlnk" data-act="golog">Decision Log ›</button></div>
    ${(d.resend||[]).map((r,i)=>`<div class="vapr"><b>${d.sent[i]?'Opened':'To re-send'}</b>${e(r[0])}<button type="button" class="b" data-sent="${i}">${d.sent[i]?'Open again':'Re-send'}</button></div>`).join('')}
    ${sentN?`<div class="vapr"><b>Can’t be undone</b>${(d.resend||[]).filter((r,i)=>d.sent[i]).map(r=>e(r[0])+' went to Call Sheets to re-send').join(' · ')}</div>`:''}</div></div>`}
  const madeHTML=()=>{const m=st().made;return m?`<div class="vcard"><div class="vch"><span class="vtag k">On The Squeeze</span><b>${m.own&&m.own.k!=='you'?'Check with '+e(m.own.p):'You decide'}</b><button type="button" class="vmx" data-act="hidemade" aria-label="Close">✕</button></div><h3>${e(m.t)}</h3>${m.opts.map((o,i)=>`<div class="vopt"><b>${'ABCD'[i]}</b><span>${e(o)}</span></div>`).join('')}<button type="button" class="vlnk" data-act="gosq">Open The Squeeze ›</button></div>`:''};
  const box=(k,ttl,body,n)=>{const v=st();return `<div class="vbx${v.box[k]?' op':''}"><button type="button" class="vbxh" data-box="${k}" aria-expanded="${!!v.box[k]}">${ttl}${n!=null?`<span class="vnum bk">${n}</span>`:''}<span class="car">${v.box[k]?'▾':'›'}</span></button><div class="vbxb">${v.box[k]?body():''}</div></div>`};
  function addHTML(){const x=X(),o=x.rec(),v=st(),a=v.add,scn=cur();const scs=x.scKeys();const sc=a.sc&&x.SCN()[String(a.sc).split('@')[0]]?a.sc:'';const dk=x.dayKeys();const at=sc?String(sc).split('@')[1]||x.scDay(sc)||'':'';
    const mvOpt=scs.flatMap(k=>{const P2=stripsOf(k);return P2.length>1?P2.map(q=>[`${k}@${q.d}`,`${x.scP(k,q.d)} · ${dn(q.d)}`]):[[String(k),`${k} · ${x.scSet2(k)}`]]}).map(([v2,n])=>`<option value="${e(v2)}"${String(sc)===v2?' selected':''}>Sc ${e(n)}</option>`).join('');
    const scOpt=sel=>scs.map(k=>`<option value="${e(k)}"${String(sel)===String(k)?' selected':''}>Sc ${e(k)} · ${e(x.scSet2(k))}</option>`).join('');
    const sc2=a.sc2&&x.SCN()[a.sc2]?a.sc2:'';const kinds=sc2?[...((o.sw[sc2]||{}).ch||[]).map(c=>({v:'ch:'+c.id,n:((x.kindOf(c.k)||{}).n||'A change')+(c.det?' · '+c.det:''),g:'Agreed Ahead'})),...x.kinds().map(K=>({K,blk:safe(()=>x.kindBlk(K.k,sc2,''),[])})).filter(z=>z.blk.length).map(z=>({v:'k:'+z.K.k,n:z.K.n+(blanksB(z.blk).length?' · fill in':''),g:z.K.cat||'Changes'}))]:[];
    const groups=[...new Set(kinds.map(z=>z.g))];const lines=x.BBready()?x.allLines().filter(l=>!l.hasSub&&lineNow(l)>0&&!scn.moves.some(m=>m.t==='ln'&&m.key===l.key)):[];const pbs=o.el.filter(y=>(y.pb||{}).k==='2nd'&&(y.pb||{}).v&&!scn.moves.some(m=>m.t==='pb'&&m.el===y.id));
    return `<div class="vgh">Schedule</div>
      <div class="vadd"><select data-addk="sc" data-fk="asc" aria-label="Scene to move"><option value="">Move a scene…</option>${mvOpt}</select><select data-addk="day" data-fk="aday" aria-label="To day"${sc?'':' disabled'}><option value="">to…</option>${dk.filter(d=>String(d)!==String(at)&&!x.shotD(d)&&!(/@/.test(sc)&&x.dayScs(d).includes(String(sc).split('@')[0]))).map(d=>`<option value="${e(d)}"${String(a.day)===String(d)?' selected':''}>${dn(d)}</option>`).join('')}</select><button type="button" class="b" data-act="addmv"${sc&&a.day?'':' disabled'}>Add</button></div>
      <div class="vadd"><select data-addk="sc2" data-fk="asc2" aria-label="Scene to change"><option value="">Change a scene…</option>${scOpt(sc2)}</select><select data-addk="kind" data-fk="akind" aria-label="Kind of change"${sc2&&kinds.length?'':' disabled'}><option value="">${sc2&&!kinds.length?'Build it in the Brief':'how…'}</option>${groups.map(g=>`<optgroup label="${e(g)}">${kinds.filter(z=>z.g===g).map(z=>`<option value="${e(z.v)}"${a.kind===z.v?' selected':''}>${e(z.n)}</option>`).join('')}</optgroup>`).join('')}</select><button type="button" class="b" data-act="addrx"${sc2&&a.kind?'':' disabled'}>Add</button></div>
      ${x.BBready()?`<div class="vgh">Budget & Books</div><div class="vadd"><select data-addk="ln" data-fk="aln" aria-label="Budget line"><option value="">A line…</option>${lines.map(l=>`<option value="${e(l.key)}"${a.ln===l.key?' selected':''}>${e(lineName(l))} · ${usd(lineNow(l))}</option>`).join('')}</select><button type="button" class="b" data-act="addln"${a.ln?'':' disabled'}>Drop</button><button type="button" class="b" data-act="addlnc"${a.ln?'':' disabled'}>Change</button></div>`:''}
      ${pbs.length?`<div class="vgh">Producer’s Brief</div><div class="vadd"><select data-addk="el" data-fk="ael" aria-label="Plan B"><option value="">Go to a Plan B…</option>${pbs.map(y=>`<option value="${e(y.id)}"${a.el===y.id?' selected':''}>${e(y.n)} → ${e(y.pb.v)}</option>`).join('')}</select><button type="button" class="b" data-act="addpb"${a.el?'':' disabled'}>Add</button></div>`:''}`}
  // a tool's own scenario as a starting point: a saved Board version (what moved against today), a Cap Solver scenario
  function verMoves(v){const x=X();const out=[];const B2=(v.st||{}).BOARD||{};const now={};x.scKeys().forEach(sc=>now[sc]=x.scDay(sc)||'');for(const d in B2){if(!x.dayKeys().includes(String(d)))continue;const rows=(B2[d]||[]).filter(r=>r&&r.t==='STRIP');rows.forEach((r,i)=>{const sc=String(r.sc);if(!(sc in now)||String(now[sc])===String(d)||out.some(m=>m.sc===sc))return;const nx=rows.slice(i+1).find(z=>String(now[String(z.sc)])===String(d));out.push({t:'mv',sc,to:String(d),ref:nx?String(nx.sc):''})})}return out}
  function impHTML(){const x=X();const vs=((typeof PROD!=='undefined'&&PROD&&PROD.versions)||[]).filter(v=>v.st&&!v.auto).slice(0,6).map(v=>[v,verMoves(v)]);const sc=x.BBready()?(safe(()=>GroveBB.BB().scen,[])||[]).slice(-6).reverse():[];
    return (vs.map(([v,M])=>`<button type="button" class="vpick" data-imp="v:${e(v.id)}"${M.length?'':' disabled'}>Board version · ${e(v.name||'Version')}<small>Schedule · ${M.length?x.plural(M.length,'move'):'same as today'}</small></button>`).join('')+sc.map(s=>`<button type="button" class="vpick" data-imp="c:${e(s.id)}"${(s.levers||[]).length?'':' disabled'}>Cap Solver scenario · ${e(s.name)}<small>Budget & Books · ${x.plural((s.levers||[]).length,'move')}</small></button>`).join(''))||`<div class="vempty">No saved Board version or Cap Solver scenario yet</div>`}
  function goalHTML(){const x=X(),v=st(),g=v.goal;const dk=x.dayKeys();const money=x.BBready();if(g.k==='amt'&&!money)g.k='day';const ready=g.k==='day'?(+g.h>0&&dk.length):+g.amt>0;const res=ready?safe(()=>solve(),[]):[];const d=res[0]?res[0].d:(g.d||'');
    return `<div class="vgf"><select data-goal="k" data-fk="gk" aria-label="Goal"><option value="day"${g.k==='day'?' selected':''}>Get a day under</option>${money?`<option value="amt"${g.k==='amt'?' selected':''}>Free money</option>`:''}</select>
    ${g.k==='day'?`<select data-goal="d" data-fk="gd" aria-label="Day"><option value="">The longest day</option>${dk.map(k=>`<option value="${e(k)}"${String(g.d)===String(k)?' selected':''}>${dn(k)}</option>`).join('')}</select>under<input data-goal="h" data-fk="gh" inputmode="decimal" value="${e(g.h)}" aria-label="Hours">hr`:`$<input data-goal="amt" data-fk="ga" inputmode="numeric" value="${e(g.amt)}" aria-label="Amount">`}</div>
    ${res.length?res.map((o,i)=>`<div class="vgs"><div class="vgr"><span class="vnum">${i+1}</span>${g.k==='day'?`${dn(o.d)} · ${hm(o.c.day[o.d])}`:`Frees ${usd((o.B.est||0)-(o.c.est||0))}`}${g.k==='day'&&o.c.est!=null&&Math.abs(o.c.est-o.B.est)>0.5?`<span class="vtag">${sgn(o.c.est-o.B.est)}</span>`:''}<button type="button" class="b" data-use="${i}">Use</button></div><ol>${o.s.map(m=>`<li>${e(title(m))} ${kindTag(m)}${['joint','their'].includes(owner(m).k)?' '+AV('joint',owner(m).p):''}</li>`).join('')}</ol></div>`).join(''):ready?`<div class="vempty">Nothing in the Brief’s order reaches it</div>`:''}`}
  function plansHTML(){const P2=nrec().plans;return P2.length?P2.map(p=>{const s=planSt(p);return `<div class="vpl"><button type="button" class="nm" data-plan="${e(p.id)}">${e(p.name)}</button><span class="vtag${s[0]==='a'?' a':''}">${s[0]==='a'?'Needs a look':'Still works'}</span><button type="button" class="vmx" data-delplan="${e(p.id)}" aria-label="Delete the plan">✕</button><small>${e(s[1])} · saved ${e(X().dLong(p.at))}</small></div>`}).join(''):`<div class="vempty">No saved plans</div>`}
  const builderHTML=(scn,R)=>`${stackHTML(scn,R)}${box('add','+ Add a move',addHTML)}${box('imp','Start From a Tool’s Scenario',impHTML)}${box('goal','Work Backward From a Goal',goalHTML)}${box('plans','Saved Plans',plansHTML,nrec().plans.length)}`;
  function closeHTML(R){const n=drafts();return `<div class="vcl"><b>${n} draft${n===1?'':'s'} still open</b><div class="row"><button type="button" class="b or" data-act="clapply"${applyHold(R)||!canHat()?' disabled':''}>Apply</button><button type="button" class="b" data-act="clplan"${canHat()?'':' disabled'}>Save as plan</button><button type="button" class="b" data-act="cldiscard">Discard</button><button type="button" class="b" data-act="clkeep">Keep testing</button></div></div>`}
  function paneHTML(){const v=st(),scn=cur();safe(()=>X().respListen());respIn();const head=`${doneHTML()}${madeHTML()}${tabsHTML()}`;if(v.cmp)return head+cmpHTML();const R=build(scn);
    return `${v.closing?closeHTML(R):''}${head}<input class="vname" data-name data-fk="name" value="${e(scn.name)}" aria-label="Scenario name">
    <div class="vpt" role="tablist">${[['mv','Moves',`<span class="zpn">${R.n}</span>`],['fx','Effects',`${R.red?`<span class="zpn r">${R.red}</span>`:''}${R.amb?`<span class="zpn a">${R.amb}</span>`:''}`],['fin','Finish','']].map(([k,n,b])=>`<button type="button" class="${v.tab===k?'on':''}" data-tab="${k}" role="tab" aria-selected="${v.tab===k}">${n}${b}</button>`).join('')}</div>
    <div class="vtb">${v.tab==='mv'?builderHTML(scn,R):v.tab==='fx'?`${lensHTML()}${v.lens==='fx'?effectsHTML(scn,R):v.lens==='who'?whoHTML(R):fragHTML(R)}`:actHTML(scn,R)}</div>`}

  // ---------- asking someone inside a scenario (they sign in; Producer Hat at Comment, as with Send)
  const askId=(scn,uid)=>'phsend~scn:'+scn.id+':'+uid;
  function ask(scn,p){const x=X();if(!canHat())return;const m=x.memberFor(p);if(!m){say(`${p} isn’t a member of this production`);return}if(!x.canAnswer(m)){say(`${p} needs Producer Hat set to Comment to open it`);return}
    const R=build(scn);const L=toAsk(scn,R,p);if(!L.length)return;const at=Date.now();
    H().put(askId(scn,m.uid),{t:'phsend',ar:'hat',w:['hat'],d:{scn:scn.id,did:'scn:'+scn.id,to:m.n||p,uid:m.uid,by:x.meN(),at,name:scn.name,mv:L.map(z=>({u:z.u,t:title(z),k:mkind(z),fx:R.tiles.filter(t=>t.mv.has(scn.moves.indexOf(z)+1)&&t.cap).map(t=>[t.a,t.cap,t.st]).slice(0,6)}))}});
    L.forEach(z=>{scn.asked[z.u]=at});save();say(`Sent to ${x.first(p)||p}`)}
  const myAsks=()=>{const h=H();if(!h||!X())return [];const x=X();const me=x.meN().toLowerCase(),uid=x.myUid();return (safe(()=>h.all('phsend'),[])||[]).filter(r=>r.d&&r.d.scn&&!r.x&&((uid&&r.d.uid===uid)||String(r.d.to||'').trim().toLowerCase()===me)).map(r=>r.d).sort((p,q)=>(q.at||0)-(p.at||0))};
  const myResp=S2=>{const x=X();const uid=x.myUid();return x.resp().map(c=>c.resp).filter(r=>r.did===S2.did&&r.uid===uid&&(r.at||0)>=(S2.at||0)).sort((p,q)=>(q.at||0)-(p.at||0))[0]||null};
  function inboxHTML(){if(!hasProd())return '';const L=myAsks();if(!L.length)return '';return `<div class="zf-inbox sv-inbox"><h4>Scenarios Sent to You <span>${L.length}</span></h4>${L.map(S2=>{const done=!!myResp(S2);return `<div class="zf-inr"><b>${e(S2.name)}</b><span>from ${e(S2.by)} · ${X().plural(S2.mv.length,'move')} to check</span><span class="${done?'zf-ok':'zst'}">${done?'✓ Answered':'Waiting on you'}</span><button type="button" class="zb" onclick="GroveScn.openAsk('${e(S2.scn)}')">Open ›</button></div>`}).join('')}</div>`}
  let RCV={};
  function rcvHTML(){const v=st();const S2=myAsks().find(z=>z.scn===v.rcv);if(!S2){v.rcv=null;return ''}const R=myResp(S2);const pick=RCV[S2.scn]=RCV[S2.scn]||Object.assign({},R?R.views:{});const all=S2.mv.every(m=>pick[m.u]);
    return `<div class="sv-rcv"><button type="button" class="vlnk" data-sv="rcvx">‹ Scenarios</button><h2>${e(S2.name)}</h2><div class="vnote"><b>${e(S2.by)}</b> is testing ${X().plural(S2.mv.length,'move')} and wants your view. Nothing changes until it’s applied.</div>
      ${S2.mv.map(m=>`<div class="sv-rm"><b>${e(m.t)}</b> <span class="vtag">${e(m.k||'')}</span>${(m.fx||[]).map(f=>`<div class="sv-rf ${e(f[2])}"><span>${e(f[0])}</span>${e(f[1])}</div>`).join('')}<div class="sv-rb" role="group" aria-label="${e(m.t)}"><button type="button" class="b${pick[m.u]==='ok'?' bk':''}" data-sv="rv" data-u="${e(m.u)}" data-v="ok" aria-pressed="${pick[m.u]==='ok'}">Fine with it</button><button type="button" class="b${pick[m.u]==='no'?' bk':''}" data-sv="rv" data-u="${e(m.u)}" data-v="no" aria-pressed="${pick[m.u]==='no'}">Not OK</button></div></div>`).join('')}
      <div class="sv-rs"><button type="button" class="b or" data-sv="rsend"${all?'':' disabled'}>${R?'Send My Answer Again':'Send My Response'}</button>${R?`<span class="zf-ok">✓ Answered ${e(X().dLong(R.at))}</span>`:''}</div></div>`}
  // their answers land on the moves once (a newer view typed by hand afterwards stays)
  function respIn(){const x=X();if(!x)return;const L=x.resp().map(c=>c.resp).filter(r=>r&&/^scn:/.test(r.did||'')&&r.views);if(!L.length)return;let ch=false;st().scn.forEach(scn=>{scn.rsp=scn.rsp||{};L.filter(r=>r.did==='scn:'+scn.id).sort((p,q)=>(p.at||0)-(q.at||0)).forEach(r=>{const k=r.uid||r.by;if((scn.rsp[k]||0)>=(r.at||0))return;scn.rsp[k]=r.at||Date.now();for(const u in r.views)if(scn.moves.some(m=>m.u===u)){scn.view[u]=r.views[u];ch=true}})});if(ch)save()}

  // ---------- apply, undo
  // What Apply changed, as it was and as it left it. u (kept with the decision, read by everyone in Producer Hat):
  //   {v:2, stamp, mv:[a scene's strips: {sc, n, was:[{d,ref,row}], now:[days], nb it went to the Boneyard} or {sc, n, o:{d,ref,nx} its place in the day}],
  //    sf:[{sc,k,a,b}] setups and light · bn:[{d,l,o}] company moves put in · ch:[{t:'ch',sc,id,j}] changes agreed in the Brief ·
  //    nd:[{id,a,b,n}] a Need's quantity · rd:[{id,j,n}] Needs added · lg:[{k,a,b}] leg times}
  // m (money, protected): {cv, rows, g, nd:[{id,a,b,n}] a Need's estimate}
  const eqJ=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
  const snapSc=scs=>scs.map(sc=>({sc,bone:BONE.some(z=>String(z)===sc),at:stripsOf(sc).map(q=>({d:q.d,ref:nextOf(q),row:clone(q.r)}))}));
  function movedOf(b4){const out=[];b4.forEach(z=>{const now=stripsOf(z.sc),nb=BONE.some(q=>String(q)===z.sc);const n=z.at.length===1||!z.at[0]||!z.at[0].row.pt?z.sc:'';
      const D1=now.map(q=>q.d),was=z.at.filter(q=>!D1.includes(q.d)),D2=now.filter(q=>!z.at.some(w=>w.d===q.d));
      if(was.length||D2.length||nb!==z.bone){out.push({sc:z.sc,n:n||(was[0]?z.sc+(was[0].row.lb?' pt '+was[0].row.lb:''):z.sc),was,now:D2.map(q=>q.d),nb:nb&&!z.bone?1:0});return}
      now.forEach(q=>{const w=z.at.find(y=>y.d===q.d);const nx=nextOf(q);if(w&&w.ref!==nx)out.push({sc:z.sc,n:z.sc,o:{d:q.d,ref:w.ref,nx}})})});return out}
  // the budget, line by line and field by field: a line taken out, put in, or changed. A sub-line is followed on its own
  const mapA=A=>{const M=new Map();for(const a in A||{})(A[a]||[]).forEach((r,i,L)=>{if(r&&r.id)M.set(r.id,{a,r,pv:i?L[i-1].id:''})});return M};
  const fieldsOf=(p,q)=>{const f={};new Set([...Object.keys(p),...Object.keys(q)]).forEach(k=>{if(k!=='sub'&&!eqJ(p[k],q[k]))f[k]=[p[k]??null,q[k]??null]});return f};
  function budDiff(A0,A1){const p=mapA(A0),q=mapA(A1),out=[];const nm=(a,r)=>`${X().acctFull(a)} · ${r.d||'a line'}`;
    p.forEach((z,id)=>{const y=q.get(id);if(!y){out.push({id,a:z.a,pv:z.pv,row:z.r,n:nm(z.a,z.r)});return}if(eqJ(z.r,y.r)&&z.a===y.a)return;const o={id,n:nm(z.a,z.r),f:fieldsOf(z.r,y.r)};if(z.a!==y.a){o.mv=[z.a,y.a];o.pv=z.pv}
      const s0=z.r.sub||[],s1=y.r.sub||[];if(!eqJ(s0,s1)){if(s1.some(k=>!s0.some(w=>w.id===k.id)))o.sub=[z.r.sub??null,y.r.sub??null];else o.sb=s0.map((w,i)=>{const k=s1.find(t=>t.id===w.id);return !k?{id:w.id,i,row:w}:eqJ(w,k)?null:{id:w.id,f:fieldsOf(w,k)}}).filter(Boolean)}out.push(o)});
    q.forEach((y,id)=>{if(!p.has(id))out.push({id,a:y.a,add:y.r,n:nm(y.a,y.r)})});return out}
  const setF=(r,f)=>{for(const k in f)if(f[k][0]==null)delete r[k];else r[k]=clone(f[k][0])};
  const isF=(r,f)=>Object.keys(f).every(k=>eqJ(r[k],f[k][1]));
  function budBack(A,rows,left){rows.slice().reverse().forEach(z=>{const M=mapA(A),y=M.get(z.id);
      if(z.row){if(y)return;const L=A[z.a]=A[z.a]||[];const i=z.pv?L.findIndex(r=>r.id===z.pv):-1;L.splice(z.pv&&i<0?L.length:i+1,0,clone(z.row));return}
      if(z.add){if(!y)return;if(!eqJ(y.r,z.add)){left.push(z.n);return}A[y.a]=A[y.a].filter(r=>r.id!==z.id);return}
      if(!y||(z.mv&&y.a!==z.mv[1])||!isF(y.r,z.f)||(z.sub&&!eqJ(y.r.sub,z.sub[1]))){left.push(z.n);return}
      setF(y.r,z.f);if(z.sub){if(z.sub[0]==null)delete y.r.sub;else y.r.sub=clone(z.sub[0])}
      (z.sb||[]).forEach(k=>{const S0=y.r.sub=y.r.sub||[];const t=S0.find(w=>w.id===k.id);if(k.row){if(!t)S0.splice(Math.min(k.i,S0.length),0,clone(k.row))}else if(!t||!isF(t,k.f))left.push(`${z.n} · ${(t&&t.d)||'a sub-line'}`);else setF(t,k.f)});
      if(z.mv){A[z.mv[1]]=A[z.mv[1]].filter(r=>r.id!==z.id);const L=A[z.mv[0]]=A[z.mv[0]]||[];const i=z.pv?L.findIndex(r=>r.id===z.pv):-1;L.splice(z.pv&&i<0?L.length:i+1,0,y.r)}})}
  const budShut=()=>safe(()=>GroveBB.locked(),false);
  // Reopen and Undo ask first: the same access Apply asked for
  function cantBack(ap){const h=H();if(ap.s&&!h.canEdit(['sched']))return 'Reopening this needs edit access to the Schedule';if(ap.m&&!safe(()=>GroveBB.canEdit(),false))return 'Reopening this needs edit access to Budget & Books';if(ap.m&&!X().BBready())return 'Budget & Books is still loading';return ''}
  // put back what is still as Apply left it; what was changed since stays, and is named
  function takeBack(u,m){const left=[],x=X(),h=H();if(!u)return left;const lab=n=>`Schedule · Sc ${n}`;
    (u.bn||[]).forEach(b=>{const D=BOARD[b.d]||[];const i=D.findIndex(r=>r&&r.t==='MOVE'&&r.sv===u.stamp);if(i<0)return;if(!eqJ(D[i].label,b.l)||!eqJ(D[i].ovr,b.o)){left.push(`Schedule · Company move on ${dn(b.d)}`);return}D.splice(i,1)});
    (u.mv||[]).slice().reverse().forEach(z=>{const at=stripsOf(z.sc);
      if(z.o){const q=at.find(w=>w.d===z.o.d);if(!q||nextOf(q)!==z.o.nx){left.push(`${lab(z.n)}, its place in the day`);return}if(x.shotD(z.o.d)){left.push(`${lab(z.n)}, ${dn(z.o.d)} has been shot`);return}BOARD[z.o.d].splice(q.i,1);putIn(z.o.d,[q.r],z.o.ref);return}
      const inB=BONE.some(q=>String(q)===z.sc);const here=z.nb?inB&&!at.some(q=>!z.was.length||z.was.some(w=>w.d===q.d)):z.now.length>0&&z.now.every(d=>at.some(q=>q.d===d));
      if(!here){const n=at.map(q=>dn(q.d));left.push(`${lab(z.n)}, ${n.length?'now on '+list(n):inB?'now in the Boneyard':'no longer in the script'}`);return}
      const gone=z.was.find(w=>!BOARD[w.d]);if(gone){left.push(`${lab(z.n)}, ${dn(gone.d)} is gone`);return}
      const sh=z.now.concat(z.was.map(w=>w.d)).find(d=>x.shotD(d));if(sh){left.push(`${lab(z.n)}, ${dn(sh)} has been shot`);return}
      const cur=at.filter(q=>z.now.includes(q.d)).map(q=>q.r);z.now.forEach(d=>{BOARD[d]=BOARD[d].filter(r=>!cur.includes(r))});if(z.nb)BONE=BONE.filter(q=>String(q)!==z.sc);
      z.was.forEach((w,i)=>putIn(w.d,[cur.length===z.was.length?cur[i]:clone(w.row)],w.ref));if(!z.was.length)BONE.push(cur[0]?cur[0].sc:z.sc);renum(z.sc)});
    (u.sf||[]).forEach(z=>{const s=S[z.sc];if(!s)return;if(!eqJ(s[z.k],z.b)){left.push(`Schedule · Sc ${z.sc}, its ${z.k==='light'?'light':'setups'}`);return}if(z.a==null)delete s[z.k];else s[z.k]=z.a});
    if(m){const bl=[];if(budShut())bl.push('this version is locked');else if((m.rows||[]).length&&m.cv&&safe(()=>GroveBB.BB().cv,'')!==m.cv)bl.push('another version is open');
      if(bl.length&&((m.rows||[]).length||(m.g||[]).length))left.push(`Budget & Books · ${bl[0]}`);
      else{if((m.rows||[]).length)GroveBB.mutL(L=>{budBack(L.A,m.rows,left)},1);
        if((m.g||[]).length)GroveBB.mutBB(b=>{b.g=b.g||{};m.g.forEach(z=>{if(!eqJ(b.g[z.k],z.b))left.push(`Budget & Books · ${z.k}`);else if(z.a==null)delete b.g[z.k];else b.g[z.k]=z.a})},1)}}
    const nds=h.canEdit(['needs']);const ndLeft=n=>left.push(`Needs · ${n}`);
    (u.nd||[]).forEach(z=>{const r=h.get(z.id);if(!r||!r.d)return;if(!nds||!eqJ(r.d.q,z.b)){ndLeft(z.n+', how many');return}h.put(z.id,{t:'nd',ar:'needs',w:['needs'],d:Object.assign({},r.d,{q:z.a})})});
    ((m&&m.nd)||[]).forEach(z=>{const s=h.sens(z.id)||{};if(!eqJ(s.est,z.b)){ndLeft(z.n+', its estimate');return}h.sensPut(z.id,'money',GS68(s,z.a,z.id))});
    (u.rd||[]).forEach(z=>{const r=h.get(z.id);if(!r||r.x||!r.d)return;if(!nds||z.j!==JSON.stringify(r.d)){ndLeft(z.n);return}h.remove(z.id)});
    if((u.lg||[]).length){const r=h.get('legs');const d=clone((r&&r.d)||{m:{}});d.m=d.m||{};let n=0;u.lg.forEach(z=>{if(!eqJ(d.m[z.k],z.b)){left.push('Travel · '+String(z.k).split('·')[0]);return}if(z.a==null)delete d.m[z.k];else d.m[z.k]=z.a;n++});if(n&&h.canEdit(['call']))h.put('legs',{t:'legs',ar:'call',w:['call'],d})}
    if((u.ch||[]).length)left.push(...x.notesBack(u.ch,''));
    flush();return [...new Set(left)]}
  // a scenario or an Undo that belonged to a decision that has been reopened
  function unlink(did){const v=st();v.scn.forEach(s=>{if(s.did===did){delete s.did;s.moves.forEach(m=>delete m.dm)}});if(v.done&&v.done.did===did)v.done=null;save()}
  const settle=()=>{flush();if(typeof render==='function')render();if(typeof saveNow==='function')saveNow()};
  function apply(){const v=st(),scn=cur(),x=X();if(!canHat())return;const R=build(scn);if(applyHold(R))return;const mv=scn.moves.filter(m=>m.on!==false&&!missing(m));const h=H();
    const needS=mv.some(m=>m.t==='mv'||(m.t==='rx'&&(m.blk||[]).some(b=>['day','cutsc','setups','light'].includes(b.k)))),needB=mv.some(m=>m.t==='ln'||m.t==='lv');
    if(needS&&!h.canEdit(['sched'])){say('Applying this needs edit access to the Schedule');return}if(needB&&!safe(()=>GroveBB.canEdit(),false)){say('Applying this needs edit access to Budget & Books');return}
    if(needB&&budShut()){say('This budget version is locked. Pick another or unlock it');return}
    // the decision it carries out: still decided, and nobody else has applied it
    let did=scn.did&&mv.some(m=>m.dm)?scn.did:'';const dz=did?x.decOf(did):null;if(did&&(!dz||!dz.na))did='';
    if(did&&dz.ap){say(`${dz.ap.by||'Someone'} has already applied this decision`);if(mv.every(m=>m.dm)){clearScn();flush();rerender();return}did=''}
    const titles=mv.map(title);const pairs0=pairsOf();const stamp=Date.now();const u={v:2,stamp},M={};
    const scs=[...new Set(mv.filter(m=>m.t==='mv'||m.t==='rx').map(m=>String(m.sc)))];const b4=snapSc(scs),f4=scs.filter(sc=>S[sc]).map(sc=>[sc,S[sc].setups??null,S[sc].light??null]);
    // the Schedule's part
    mv.forEach(m=>{if(m.t==='mv')place(m.sc,m.to,m.ref,m.fr);else if(m.t==='rx')(m.blk||[]).forEach(b=>{if(b.k==='cutsc')place(m.sc,'bone');else if(b.v===''||b.v==null)return;else if(b.k==='day')place(m.sc,b.v,'',b.fr);else if(b.k==='setups'){const n=parseInt(b.v,10);if(!isNaN(n)&&S[m.sc])S[m.sc].setups=n}else if(b.k==='light'&&S[m.sc])S[m.sc].light=b.v})});
    if(needS)addBanners(scn.adj||{},pairs0,stamp);
    u.mv=movedOf(b4);u.sf=f4.flatMap(([sc,a,b])=>[['setups',a],['light',b]].filter(([k,o])=>!eqJ(S[sc][k],o)).map(([k,o])=>({sc,k,a:o,b:S[sc][k]??null})));
    u.bn=[];for(const d in BOARD)(BOARD[d]||[]).forEach(r=>{if(r&&r.t==='MOVE'&&r.sv===stamp)u.bn.push({d:String(d),l:r.label??null,o:r.ovr??null})});
    // the budget's part
    if(needB){const A0=clone(GroveBB.LN().A),g0=clone(GroveBB.BB().g||{});const P2=budPatch(mv,scn.adj||{});if(P2){const wr=()=>{GroveBB.mutL(L=>{L.A=P2.L.A},1);const g1=JSON.stringify(P2.b.g||{});if(g1!==JSON.stringify(GroveBB.BB().g||{}))GroveBB.mutBB(b=>{b.g=P2.b.g},1)};window.GroveHist?GroveHist.act({d:scn.name,fr:'Scenarios'},wr):wr()}
      M.cv=safe(()=>GroveBB.BB().cv,'')||'';M.rows=budDiff(A0,GroveBB.LN().A);const g2=GroveBB.BB().g||{};M.g=[...new Set([...Object.keys(g0),...Object.keys(g2)])].filter(k=>!eqJ(g0[k],g2[k])).map(k=>({k,a:g0[k]??null,b:g2[k]??null}))}
    // Dec 15 (call 9): the dashed numbers that have a home are written there (the day's catering Need, a rideshare as a Need, a leg home)
    u.nd=[];u.rd=[];u.lg=[];M.nd=[];const lg0=clone((safe(()=>h.get('legs').d.m,{}))||{});let ndW=false;(R.homes||[]).forEach(z=>{try{
      if(z.k==='nd'){const r=h.get(z.id);if(!r||!r.d||!h.canEdit(['needs']))return;const m0=h.sens(z.id)||{};ndW=true;u.nd.push({id:z.id,a:r.d.q??null,b:z.q,n:r.d.n||'A Need'});h.put(z.id,{t:'nd',ar:'needs',w:['needs'],d:Object.assign({},r.d,{q:z.q})});if(z.est!=null&&x.canMoney()){M.nd.push({id:z.id,a:m0.est??null,b:z.est,n:r.d.n||'A Need'});h.sensPut(z.id,'money',GS68(m0,z.est,z.id))}}
      else if(z.k==='rd'){if(!h.canEdit(['needs']))return;ndW=true;const id='nd~'+x.nid();h.put(id,{t:'nd',ar:'needs',w:['needs'],d:{n:`Rideshare · ${z.n} · ${dn(z.d)}`,q:1,dept:'Vehicles',src:'buy',st:1,days:String(z.d)}});if(z.v!=null&&x.canMoney())h.sensPut(id,'money',{est:z.v});u.rd.push({id,j:JSON.stringify(h.get(id).d),n:`Rideshare · ${z.n}`})}
      else if(z.k==='lg'&&window.GroveTravel&&h.canEdit(['call']))GroveTravel.leg([z.a,z.b,'Car',z.t],z.m)}catch(err){}});
    {const l2=safe(()=>h.get('legs').d.m,{})||{};for(const k of new Set([...Object.keys(lg0),...Object.keys(l2)]))if(!eqJ(lg0[k],l2[k]))u.lg.push({k,a:lg0[k]??null,b:l2[k]??null})}
    if(ndW)R.write.push('Needs');if(u.lg.length)R.write.push('Travel');
    // the Brief's part: a scene change is agreed on its scene; the rest is logged
    u.ch=[];const rx=mv.filter(m=>m.t==='rx');if(rx.length)x.mut(z=>{rx.forEach(m=>{const SW=z.sw[m.sc]=z.sw[m.sc]||{};SW.ch=SW.ch||[];if(!SW.ch.some(c=>c.k===m.k)){const c={id:x.nid(),k:m.k,det:'',blk:clone(m.blk||[]),ml:Object.assign({},m.ml||{}),src:'scenario',at:Date.now()};SW.ch.push(c);u.ch.push({t:'ch',sc:String(m.sc),id:c.id,j:x.chKey(c)})}x.logIt(z,`Sc ${m.sc} · applied ${m.n} from Scenarios`,scn.name)})},true);
    const nc=Object.keys(R.asks).filter(p=>R.asks[p].some(m=>!(scn.view||{})[m.u]));const els=[...new Set(mv.flatMap(mels))];
    x.sqLog(did?dz.q||scn.name:`Applied · ${scn.name}`,(did?'Applied · ':'')+titles.join(' + '),[R.tiles.filter(t=>t.st==='a').map(t=>t.cap).join(' · '),nc.length?'Not checked · '+nc.join(', '):''].filter(Boolean).join(' · '),els,mv.filter(m=>m.sc!=null).map(m=>m.sc),did);
    const mon=needB||M.nd.length?M:null;if(did)x.setAp(did,{at:stamp,by:x.meN(),s:needS?1:0,m:mon?1:0,u:JSON.stringify(u)},mon);
    v.left=null;v.done={name:scn.name,at:stamp,did,write:R.write.concat(['Decision Log']),resend:R.resend,sent:{},ap:{s:needS?1:0,m:mon?1:0},U:u,M:mon,back:{id:scn.id,name:scn.name,did,moves:clone(scn.moves),adj:clone(scn.adj),view:clone(scn.view),asked:clone(scn.asked)}};
    clearScn();v.closing=false;flush();save();if(typeof render==='function')render();if(typeof saveNow==='function'&&needS)saveNow()}
  // applied by the version before this one: everything as it was at Apply
  function undoOld(U){if(U.stamp)for(const d2 in BOARD)BOARD[d2]=BOARD[d2].filter(r=>!(r&&r.t==='MOVE'&&r.sv===U.stamp));
    (U.mv||[]).slice().reverse().forEach(z=>place(z.sc,z.d,z.ref));(U.sf||[]).forEach(z=>{if(S[z.sc])Object.assign(S[z.sc],z.v)});
    if(U.ln&&safe(()=>GroveBB.canEdit(),false)){GroveBB.mutL(L=>{L.A=U.ln},1);if(U.g&&JSON.stringify(U.g)!==JSON.stringify(GroveBB.BB().g||{}))GroveBB.mutBB(b=>{b.g=U.g},1)}
    (U.homes||[]).forEach(z=>{try{const h=H();if(z.k==='nd'){const r=h.get(z.id);if(r&&r.d)h.put(z.id,{t:'nd',ar:'needs',w:['needs'],d:Object.assign({},r.d,{q:z.q})});if(X().canMoney())h.sensPut(z.id,'money',GS68(h.sens(z.id)||{},z.est,z.id))}else if(z.k==='rd')h.remove(z.id);else if(z.k==='lg')h.put('legs',{t:'legs',ar:'call',w:['call'],d:z.d||{m:{}}})}catch(err){}})}
  function undo(){const v=st(),d=v.done;if(!d||d.undone||Object.keys(d.sent||{}).length||!canHat())return;const x=X(),U=d.U||{};let left=[];
    if(d.did){const z=x.decOf(d.did);if(!z||!z.ap||z.ap.at!==d.at)return}
    if(U.v){const no=cantBack(d.ap||{});if(no){say(no.replace('Reopening','Undoing'));return}left=takeBack(U,d.M);if(d.did)x.clearAp(d.did)}else undoOld(U);
    x.sqLog(d.did?(x.decOf(d.did)||{}).q||d.name:`Undone · ${d.name}`,d.did?'Undone, no longer applied':'Put back as it was','',[],[],d.did,left);const back=Object.assign(newScn(d.name),d.back||{});if(v.scn.length===1&&!cur().moves.length)v.scn=[back];else if(v.scn.length<3){v.scn.push(back);v.cur=v.scn.length-1}else v.scn[v.cur]=back;
    v.left=left.length?{t:d.name,l:left}:null;v.done=null;flush();save();if(typeof render==='function')render();if(typeof saveNow==='function')saveNow()}
  function clearScn(){const v=st();if(v.scn.length>1){v.scn.splice(v.cur,1);v.cur=Math.max(0,v.cur-1)}else v.scn=[newScn('Scenario A')];v.cmp=v.cmp&&v.scn.length>1;v.tile=null;v.form=null;v.fixes=null}
  function resetAll(){const v=st();v.scn=[newScn('Scenario A')];v.cur=0;v.cmp=false;v.tile=null;v.form=null;v.fixes=null}
  const nextName=()=>{const v=st();const used=new Set(v.scn.map(s=>s.name));return ['Scenario A','Scenario B','Scenario C'].find(n=>!used.has(n))||'Scenario '+(v.scn.length+1)};
  function addMove(scn,o){const m=mk(o);const i=scn.moves.findIndex(z=>ckey(z)===ckey(m));if(i>=0){m.u=scn.moves[i].u;scn.moves[i]=Object.assign(m,{on:true})}else scn.moves.push(m);return m}
  function target(name,fresh){const v=st();let s=cur();if(s.moves.length&&v.scn.length<3){s=newScn(name||nextName());v.scn.push(s);v.cur=v.scn.length-1}else{if(name&&(fresh||/^Scenario [ABC]$/.test(s.name)))s.name=name;if(fresh){s.moves=[];s.adj={};s.view={};s.asked={}}if(!s.moves.length)delete s.did}v.cmp=false;v.tile=null;return s}

  // ---------- the pane beside the tool (one fixed column; the tool keeps the rest of the window)
  let dock=null,pk=null;
  function ensureDock(){if(dock&&document.body.contains(dock))return dock;dock=document.createElement('aside');dock.id='gScn';dock.className='gsn';dock.setAttribute('aria-label','Scenarios');document.body.appendChild(dock);
    pk=document.createElement('button');pk.type='button';pk.id='gScnPk';pk.className='gsn-pk';document.body.appendChild(pk);pk.addEventListener('click',()=>{st().peek=false;save();draw()});
    dock.addEventListener('click',onClick);dock.addEventListener('input',onInput);dock.addEventListener('change',onChange);return dock}
  function draw(){if(!live()){hide();return}const v=st();ensureDock();const ae=document.activeElement,fk=ae&&dock.contains(ae)&&ae.dataset&&ae.dataset.fk,ss=fk&&ae.selectionStart,raw=fk&&ae.tagName==='INPUT'&&ae.type!=='checkbox'?ae.value:null;const sy=dock.scrollTop;
    const page=onPage();const w=document.querySelector('.wrap');const top=w?Math.max(0,Math.round(w.getBoundingClientRect().top)):46;dock.style.top=top+'px';
    const m=document.getElementById('main');const left=v.cmp&&m&&!phone()?Math.round(m.getBoundingClientRect().left):null;dock.style.left=left!=null?left+'px':'';dock.style.width=left!=null?'auto':'';
    dock.className='gsn'+(page?' pg':'')+(v.cmp?' cmp':'');document.body.classList.add('gsn-on');document.body.classList.toggle('gsn-peek',!!v.peek&&phone());
    const tn=TOOLN[leftTool()]||safe(()=>(GroveData.TOOLS||[]).find(t=>t.id===leftTool()).name,'')||'the tool';
    let body;try{body=paneHTML()}catch(x){if(window.console)console.warn('Scenarios',x);body=`<div class="vempty">Scenarios couldn’t read this production just now.</div>`}
    dock.innerHTML=`<button type="button" class="vbk" data-act="peek">‹ ${e(tn)}</button>${page?'':`<div class="vdh"><h3><em>Scenarios</em></h3><button type="button" class="x" data-act="sv" aria-label="Close this side">✕</button></div>`}<div class="vdb">${body}</div>`;
    pk.innerHTML=`<em>Scenarios</em> <span class="vnum">${cur().moves.filter(z=>z.on!==false).length}</span> ›`;dock.scrollTop=sy;
    if(fk){const el=dock.querySelector(`[data-fk="${CSS.escape(fk)}"]`);if(el){if(raw!=null&&parseFloat(raw)===parseFloat(el.value))el.value=raw;el.focus({preventScroll:true});try{if(ss!=null)el.setSelectionRange(ss,ss)}catch(x){}}}
    if(v.tab==='fx'&&v.lens==='fx'&&!v.cmp)waysSoon()}
  function hide(){if(dock){dock.remove();dock=null}if(pk){pk.remove();pk=null}document.body.classList.remove('gsn-on','gsn-peek')}
  const redraw=()=>{save();draw();deco()};
  const rerender=()=>{save();if(typeof render==='function')render();else draw()};

  // ---------- actions
  const act={
    sv(){const v=st();v.menu=false;v.tile=null;if(v.open&&drafts()){v.closing=true;v.peek=false;redraw();return}v.open=!v.open;v.peek=false;v.closing=false;rerender()},
    clkeep(){st().closing=false;redraw()},
    clapply(){apply();const v=st();if(!drafts()){v.open=false;v.closing=false}rerender()},
    clplan(){const v=st();const L=v.scn.filter(s=>s.moves.some(m=>m.on!==false));if(!nmut(o=>{L.forEach(s=>o.plans.unshift({id:nid(),name:s.name,moves:clone(s.moves.filter(m=>m.on!==false)),adj:clone(s.adj),at:Date.now()}));o.plans=o.plans.slice(0,30)}))return;resetAll();v.open=false;v.closing=false;rerender()},
    cldiscard(){const v=st();resetAll();v.open=false;v.closing=false;rerender()},
    peek(){const v=st();v.peek=!v.peek;redraw()},
    addscn(){const v=st();if(v.scn.length<3){v.scn.push(newScn(nextName()));v.cur=v.scn.length-1;v.cmp=false;v.tile=null;v.form=null}rerender()},
    cmp(){const v=st();v.cmp=!v.cmp;v.tile=null;v.form=null;rerender()},
    fplan(){const v=st();v.form=v.form==='plan'?null:'plan';v.ftxt=cur().name;redraw()},
    fdec(){const v=st();v.form=v.form==='dec'?null:'dec';v.ftxt=cur().name;redraw()},
    fclose(){st().form=null;redraw()},
    saveplan(){const v=st(),s=cur();if(!nmut(o=>{o.plans.unshift({id:nid(),name:String(v.ftxt||'').trim()||s.name,moves:clone(s.moves.filter(m=>m.on!==false)),adj:clone(s.adj),at:Date.now()});o.plans=o.plans.slice(0,30)}))return;v.tab='mv';v.box.plans=true;clearScn();rerender()},
    savedec(){const v=st(),x=X();if(!canHat())return;const all=v.scn.flatMap(s=>s.moves.filter(m=>m.on!==false&&!missing(m)));if(!all.length)return;let own={k:'you'};all.forEach(m=>{const w=owner(m);if((w.k==='joint'||w.k==='their')&&own.k==='you')own=w});const opts=decOpts();const t=String(v.ftxt||'').trim()||cur().name;
      const B=world([],{},false);const now=Date.now();const by=[...new Set(all.filter(m=>m.sc!=null).flatMap(m=>[m.fr||x.scDay(m.sc),m.t==='mv'?m.to:null]).filter(d=>d&&d!=='bone'&&DAYS[d]&&DAYS[d].iso))].map(d=>new Date(DAYS[d].iso+'T00:00:00').getTime()+(B.call[d]||0)*6e4).filter(ts=>ts>now).sort((p,q)=>p-q)[0]||null;
      const id=x.addOwn(t,opts,[...new Set(all.flatMap(mels))],'auto',by);v.made={id,t,opts,own};resetAll();rerender()},
    hidemade(){st().made=null;redraw()},
    discard(){clearScn();rerender()},
    apply(){apply()},undo(){undo()},
    hideleft(){delete st().left;redraw()},
    hidedone(){const d=st().done;if(d)d.hide=true;redraw()},
    golog(){st().peek=false;save();GroveShell.tool('hat','Decision Log')},
    gosq(){save();if(window.GroveHat)GroveHat.openSqueeze()},
    addmv(){const v=st(),a=v.add;if(!a.sc||!a.day)return;{const [k,fr]=String(a.sc).split('@');addMove(cur(),Object.assign({t:'mv',sc:k,to:String(a.day),ref:''},fr?{fr,pl:X().scP(k,fr)}:{}))}v.add={};rerender()},
    addrx(){const v=st(),a=v.add,x=X(),o=x.rec();if(!a.sc2||!a.kind)return;const sc=String(a.sc2);let M=null;const mc=/^ch:(.+)$/.exec(a.kind);
      if(mc){const c=((o.sw[sc]||{}).ch||[]).find(z=>z.id===mc[1]);if(c)M={t:'rx',sc,k:c.k,n:(x.kindOf(c.k)||{}).n||'A change',blk:clone(x.chBlk(c,sc)),ml:Object.assign({},c.ml||{})}}
      else{const k=a.kind.slice(2);M={t:'rx',sc,k,n:(x.kindOf(k)||{}).n||'A change',blk:clone(x.kindBlk(k,sc,''))};const bl=blanksB(M.blk);if(bl.length)M.bl=bl}if(M)addMove(cur(),M);v.add={};rerender()},
    addln(){const v=st();if(!v.add.ln)return;addMove(cur(),{t:'ln',key:v.add.ln,to:0});v.add={};rerender()},
    addlnc(){const v=st();if(!v.add.ln)return;const m=addMove(cur(),{t:'ln',key:v.add.ln,to:lineNow(lineOf(v.add.ln))});v.add={};v.tab='fx';v.lens='fx';v.tile=null;rerender();setTimeout(()=>{const i=dock&&dock.querySelector(`[data-adj="${CSS.escape(m.u+'.to')}"]`);if(i){i.focus();i.select()}},60)},
    addpb(){const v=st();if(!v.add.el)return;addMove(cur(),{t:'pb',el:v.add.el});v.add={};rerender()}};
  function onClick(ev){const t=ev.target.closest('button,[data-act]');if(!t||!dock.contains(t)||t.disabled)return;const d=t.dataset,v=st(),scn=cur();
    if(d.act&&act[d.act]){act[d.act]();return}
    if(d.tab){v.tab=d.tab;v.tile=null;v.form=null}
    else if(d.fixes){v.fixes=v.fixes===d.fixes?null:d.fixes}
    else if(d.fix){const i=d.fix.indexOf(':');const a=d.fix.slice(0,i),k=d.fix.slice(i+1);const w=(WAYS&&WAYS.by[a]||[]).find(z=>ckey(z.c)===k);if(w)addMove(scn,Object.assign({},w.c,{src:'Ways to Fix'}));v.fixes=null;rerender();return}
    else if(d.del){scn.moves=scn.moves.filter(m=>m.u!==d.del);Object.keys(scn.adj).forEach(k=>{if(k.startsWith(d.del+'.'))delete scn.adj[k]});delete scn.view[d.del];delete scn.asked[d.del];rerender();return}
    else if(d.rst){delete scn.adj[d.rst]}
    else if(d.cfm){const n=parseFloat(d.v);if(!isNaN(n))scn.adj[d.cfm]=n}
    else if(d.ml){const [u,i]=d.ml.split(':');const m=scn.moves.find(z=>z.u===u);if(m){m.ml=m.ml||{};if(m.ml[i]===1)m.ml[i]=0;else if(m.ml[i]===0)delete m.ml[i];else m.ml[i]=1}}
    else if(d.scn!=null){v.cur=+d.scn;v.cmp=false;v.tile=null;v.form=null;rerender();return}
    else if(d.lens){v.lens=d.lens;v.cmp=false;v.tile=null}
    else if(d.tile){v.tile=v.tile===d.tile?null:d.tile}
    else if(d.box){v.box[d.box]=!v.box[d.box]}
    else if(d.ask){ask(scn,d.ask)}
    else if(d.imp){const [k,id]=[d.imp[0],d.imp.slice(2)];if(k==='v'){const ver=(PROD.versions||[]).find(z=>z.id===id);if(!ver)return;const s=target(ver.name||'Board version');verMoves(ver).forEach(m=>addMove(s,Object.assign(m,{src:'Board '+(ver.name||'version')})))}
      else{const sc=(safe(()=>GroveBB.BB().scen,[])||[]).find(z=>z.id===id);if(!sc)return;const s=target(sc.name);(sc.levers||[]).forEach(l=>addMove(s,{t:'lv',lv:clone(l),src:'Cap Solver'}))}rerender();return}
    else if(d.use!=null){const o=(GOAL&&GOAL.r||[])[+d.use];if(!o)return;const s=target(null,!cur().moves.length?false:st().scn.length>=3);o.s.forEach(m=>{const c=Object.assign({},m);delete c.u;addMove(s,Object.assign(c,{src:'the goal'}))});rerender();return}
    else if(d.plan){const p=nrec().plans.find(z=>z.id===d.plan);if(!p)return;const s=target(p.name,st().scn.length>=3&&cur().moves.length>0);s.adj=clone(p.adj||{});p.moves.forEach(m=>{const c=clone(m);delete c.u;const nm=addMove(s,Object.assign(c,{src:'a saved plan'}));for(const k in p.adj||{})if(k.startsWith(m.u+'.')){s.adj[nm.u+k.slice(m.u.length)]=p.adj[k];delete s.adj[k]}});rerender();return}
    else if(d.delplan){nmut(o=>{o.plans=o.plans.filter(z=>z.id!==d.delplan)})}
    else if(d.sent!=null){const dn2=v.done;if(dn2&&dn2.resend[+d.sent]){dn2.sent[d.sent]=true;const day=dn2.resend[+d.sent][1];v.peek=false;save();safe(()=>GroveCall.day(+day));GroveShell.tool('call','Days');return}}
    else return;
    redraw()}
  function onInput(ev){const t=ev.target,d=t.dataset,scn=cur(),v=st();
    if(d.adj!=null){const n=parseFloat(String(t.value).replace(/[$,]/g,''));if(String(t.value).trim()===''||isNaN(n)||n<0)return;scn.adj[d.adj]=n;clearTimeout(onInput.t);onInput.t=setTimeout(redraw,250)}
    else if(d.name!=null){scn.name=t.value;save();const b=dock.querySelectorAll('[data-scn]')[v.cur];if(b&&b.firstElementChild)b.firstElementChild.textContent=t.value}
    else if(d.ftxt!=null){v.ftxt=t.value}
    else if(d.goal&&t.tagName==='INPUT'){const n=parseFloat(t.value);if(isNaN(n)||n<=0)return;v.goal[d.goal]=n;clearTimeout(onInput.g);onInput.g=setTimeout(redraw,350)}}
  function onChange(ev){const t=ev.target,d=t.dataset,scn=cur(),v=st();
    if(d.blk){const [u,i]=d.blk.split(':');const m=scn.moves.find(z=>z.u===u);const b=m&&(m.blk||[])[+i];if(!b)return;
      if(t.value==='__new'){b.nw=1;b.v='';rerender();setTimeout(()=>{const f=dock&&dock.querySelector(`[data-blk="${CSS.escape(d.blk)}"]`);if(f)f.focus()},40);return}
      b.v=t.tagName==='INPUT'&&/^(bg|setups|e8)$/.test(b.k)?t.value.trim():t.value;delete b.nw;flush();rerender();return}
    if(d.tog){const m=scn.moves.find(z=>z.u===d.tog);if(m)m.on=t.checked;rerender();return}
    else if(d.view){if(t.value)scn.view[d.view]=t.value;else delete scn.view[d.view]}
    else if(d.base!=null){v.base=t.value}
    else if(d.goal&&t.tagName==='SELECT'){v.goal[d.goal]=t.value}
    else if(d.addk){v.add[d.addk]=t.value;if(d.addk==='sc')v.add.day='';if(d.addk==='sc2')v.add.kind=''}
    else if(d.adj!=null){if(String(t.value).trim()===''||isNaN(parseFloat(t.value)))delete scn.adj[d.adj]}
    else return;redraw()}
  document.addEventListener('keydown',ev=>{if(ev.key!=='Escape'||!dock||!live())return;const v=st();if(v.closing){v.closing=false;redraw()}else if(dock.contains(document.activeElement)&&(v.tile||v.fixes||v.form)){v.tile=null;v.fixes=null;v.form=null;redraw()}});

  // ---------- Split ▾: Producer Hat is the last entry of every tool's menu (always orange, italic)
  function entry(){if(!hasProd()||!sees()||tool()==='hat')return '';const on=st().open;return `<button type="button" role="menuitem" class="sv-phe" aria-pressed="${on}" onclick="event.stopPropagation();GroveScn.toggle()">${on?'✓ ':''}Producer Hat · Scenarios</button>`}
  function toggle(){safe(()=>GroveSplit.menuOff());st().menu=false;act.sv()}
  // a tool with no Split ▾ of its own gets one (holding only this entry). The Schedule, Sequencer, Storyboard and Call Sheets
  // keep theirs exactly where it was agreed (their pages that pair), so nothing is added to their other pages.
  function splitBtn(){const m=document.getElementById('main');if(!m||!hasProd()||!sees()||['hat','sched','seq','sb','call'].includes(tool())||m.querySelector('.spl-w')||m.querySelector('.spl'))return;const kbtn=tool()==='budget'?m.querySelector('.bb-keys'):null;const h1=kbtn?null:m.querySelector('h1');if((!h1||!h1.parentElement)&&!kbtn)return;const v=st();
    const w=document.createElement('span');w.className='spl-w sv-own';w.innerHTML=`<button type="button" class="btn spl-b${v.menu?' on':''}" aria-haspopup="true" aria-expanded="${!!v.menu}">Split ▾</button>${v.menu?`<span class="spl-m" role="menu">${entry()}</span>`:''}`;
    if(kbtn){w.classList.add('sv-bb');kbtn.parentElement.insertBefore(w,kbtn)}else{const row=h1.closest('.os-top,.dp-top')||h1.parentElement;const flex=getComputedStyle(row).display.includes('flex');if(flex)row.appendChild(w);else{w.classList.add('abs');row.style.position=row.style.position||'relative';row.appendChild(w)}}
    w.querySelector('.spl-b').addEventListener('click',ev=>{ev.stopPropagation();st().menu=!st().menu;const o=m.querySelector('.sv-own');if(o)o.remove();splitBtn()})}
  document.addEventListener('click',ev=>{if(V&&V.menu&&!ev.target.closest('.sv-own')){V.menu=false;const o=document.querySelector('#main .sv-own');if(o){o.remove();splitBtn()}}});

  // ---------- the real tool on the left: drafts drawn on the Board and in the budget
  function decoBoard(){const m=document.getElementById('main');if(!m||!boardLive())return;const scn=cur();const mv=scn.moves.filter(z=>z.on!==false&&(z.t==='mv'||z.t==='rx')&&!missing(z));m.querySelectorAll('.sv-dh').forEach(n=>n.remove());if(!mv.length)return;const fresh=!m.querySelector('tr.strip.sv-dr,tr.strip.sv-gh');
    if(fresh)mv.forEach(z=>{const n=scn.moves.indexOf(z)+1;const rows=[...m.querySelectorAll(`tr.strip[data-sc="${CSS.escape(String(z.sc))}"]`)].filter(r=>!r.classList.contains('sv-gh')&&(!z.fr||String(r.dataset.d)===String(z.fr)));if(!rows.length)return;
      rows.forEach(tr=>{tr.classList.add('sv-dr');const c=tr.cells[1]||tr.cells[0];if(c&&!c.querySelector('.sv-n')){const b=document.createElement('span');b.className='vnum sv-n';b.textContent=n;c.style.whiteSpace='nowrap';c.insertBefore(b,c.firstChild)}});
      if(z.t!=='mv'||z.to==='bone')return;const dh=m.querySelector(`tr.dh[data-day="${CSS.escape(String(z.to))}"]`);const tb=dh&&dh.closest('table');if(!tb||rows[0].closest('table')===tb&&!z.ref&&String(rows[0].dataset.d)===String(z.to))return;
      rows.forEach(tr=>{const g=tr.cloneNode(true);g.classList.remove('sv-dr','sel','msel');g.classList.add('sv-gh');g.removeAttribute('onclick');g.removeAttribute('data-sc');g.removeAttribute('data-cm');g.querySelectorAll('[onclick],[onmousedown]').forEach(q=>{q.removeAttribute('onclick');q.removeAttribute('onmousedown')});g.querySelectorAll('.sv-n').forEach(q=>q.remove());g.setAttribute('aria-hidden','true');tr.parentNode.insertBefore(g,tr)});
      const ref=z.ref?[...tb.querySelectorAll(`tr.strip[data-sc="${CSS.escape(String(z.ref))}"]`)].find(r=>!r.classList.contains('sv-gh')):null;const wi=(BOARD[z.to]||[]).findIndex(r=>r&&r.t==='WRAP');const before=ref||tb.querySelector(`tr[data-d="${CSS.escape(String(z.to))}"][data-i="${wi}"]`);
      rows.forEach(tr=>{if(before&&before.parentNode)before.parentNode.insertBefore(tr,before);else (tb.tBodies[tb.tBodies.length-1]||tb).appendChild(tr)})});
    const R=safe(()=>build(scn,{noBase:1}),null);if(R)R.A.dk.forEach(d=>{if(R.A.day[d]===R.B.day[d])return;const dh=m.querySelector(`tr.dh[data-day="${CSS.escape(String(d))}"] .dhin`);if(!dh)return;const s=document.createElement('span');s.className='sv-dh'+(R.A.day[d]>R.MX?' r':'');s.textContent='→ '+hm(R.A.day[d]);dh.appendChild(s)})}
  function decoBud(){const m=document.getElementById('main');if(!m||!live()||leftTool()!=='budget')return;const scn=cur();m.querySelectorAll('.bb-t [data-k$=".d"]').forEach(inp=>{const id=String(inp.dataset.k).split('.')[0];const td=inp.closest('td'),tr=inp.closest('tr');if(!td||!tr||td.querySelector('.sv-lnb,.sv-n'))return;if(!lineOf(id))return;
      const mv=scn.moves.find(z=>z.t==='ln'&&z.key===id&&z.on!==false);td.classList.add('sv-td');
      if(mv){tr.classList.add('sv-dr');const b=document.createElement('span');b.className='vnum sv-n';b.textContent=scn.moves.indexOf(mv)+1;b.title=title(mv);td.appendChild(b)}
      else{const h=holder(id);const b=document.createElement('button');b.type='button';b.className='sv-lnb';b.textContent=h&&h.tier==='Gives first'?'Drop':'Test';b.title='Test this line in Scenarios';b.setAttribute('aria-label',`Test ${inp.value||'this line'} in Scenarios`);b.addEventListener('click',ev=>{ev.stopPropagation();const gf=h&&h.tier==='Gives first';const mm=addMove(cur(),{t:'ln',key:id,to:gf?0:lineNow(lineOf(id))});const v=st();if(!gf){v.tab='fx';v.lens='fx';v.tile=null}rerender();if(!gf)setTimeout(()=>{const i=dock&&dock.querySelector(`[data-adj="${CSS.escape(mm.u+'.to')}"]`);if(i){i.focus();i.select()}},80)});td.appendChild(b)}})}
  function deco(){try{splitBtn()}catch(x){}if(!hasProd()||!live())return;try{decoBoard()}catch(x){if(window.console)console.warn('Scenarios board',x)}try{decoBud()}catch(x){}}
  function after(){if(!hasProd()){hide();return}st();if(!live()){hide();try{splitBtn()}catch(x){}return}draw();boardFit();deco()}
  // on the Scenarios page the Board keeps every column in the room beside the pane, as it does beside a panel in the Schedule
  function boardFit(){const L=onPage()&&document.querySelector('#main .sv-sched');if(!L||L.dataset.ly||typeof bdLive!=='function'||!bdLive())return;L.dataset.ly=1;try{applyLayout(document.getElementById('main'))}catch(x){if(window.console)console.warn('Scenarios layout',x)}}

  // a strip dropped on the Board while Scenarios is open is a draft: the move is read, then the Board is put back
  function catcher(name){const orig=window[name];if(typeof orig!=='function')return;const g=function(){if(!boardLive())return orig.apply(this,arguments);const x=X();
      const ky=r=>String(r.sc)+(r.pt?'#'+(r.lb||r.pt):'');const where=()=>{const o={};x.scKeys().forEach(sc=>{if(stripsOf(sc).filter(q=>q.r.pt).length<2)o[sc]=''});for(const d in BOARD)(BOARD[d]||[]).forEach((r,i)=>{if(r&&r.t==='STRIP')o[stripsOf(r.sc).length>1?ky(r):String(r.sc)]=d+':'+i});return o};
      const hint=(typeof dg!=='undefined'&&dg&&dg.sc!=null?[String(dg.sc)]:[]).concat(typeof MSEL!=='undefined'?MSEL.map(String):[]).concat(name==='moveTo'||name==='moveToBone'||name==='moveStep'?[String(arguments[0])]:[]);
      const b4=where(),kB=JSON.stringify(BOARD),kO=JSON.stringify(BONE),nd=Object.keys(DAYS).length,nb=Object.values(BOARD).reduce((s,r)=>s+r.filter(z=>z&&z.t!=='STRIP').length,0);
      const r0=render,t0=window.toast;let called=false,ret;render=function(){called=true};try{window.toast=function(){}}catch(z){}
      try{ret=orig.apply(this,arguments)}finally{render=r0;try{window.toast=t0}catch(z){}}
      const af=where();const moved=Object.keys(af).filter(sc=>{const p=String(b4[sc]||'').split(':')[0],q=String(af[sc]||'').split(':')[0];return p!==q||(hint.includes(sc.split('#')[0])&&b4[sc]!==af[sc]&&(!/#/.test(sc)||(typeof dg==='undefined'||!dg||dg.d==null||String(dg.d)===p)))});
      const other=Object.keys(DAYS).length!==nd||Object.values(BOARD).reduce((s,r)=>s+r.filter(z=>z&&z.t!=='STRIP').length,0)!==nb;
      if(moved.length&&!other){const scn=cur();const dr=moved.map(sc=>{const d=String(af[sc]||'').split(':')[0];if(!d)return {sc,to:'bone',ref:''};const rows=BOARD[d];const i=+af[sc].split(':')[1];const nx=rows.slice(i+1).find(r=>r&&r.t==='STRIP'&&!moved.includes(String(r.sc))&&!moved.includes(ky(r)));return {sc,to:d,ref:nx?String(nx.sc):''}});
        BOARD=JSON.parse(kB);BONE=JSON.parse(kO);dr.forEach(z=>{const home=String(b4[z.sc]||'').split(':')[0]||'bone';const pt=/#/.test(z.sc)&&home!=='bone';const k=z.sc.split('#')[0];const ex=scn.moves.find(q=>q.t==='mv'&&String(q.sc)===k&&(!pt||String(q.fr)===home));
          if(String(home)===String(z.to)&&name!=='endDrag'&&name!=='moveStep'){if(ex)scn.moves.splice(scn.moves.indexOf(ex),1);return}addMove(scn,Object.assign({t:'mv',sc:k,to:z.to,ref:z.ref},pt&&z.to!=='bone'?{fr:home,pl:x.scP(k,home)}:{}))});
        if(typeof MSEL!=='undefined')MSEL=[];flush();save()}
      if(called||moved.length)render();return ret};
    window[name]=g;try{if(name==='endDrag')endDrag=g;else if(name==='msMove')msMove=g;else if(name==='moveTo')moveTo=g;else if(name==='moveToBone')moveToBone=g;else if(name==='moveStep')moveStep=g}catch(z){}}
  ['endDrag','msMove','moveTo','moveToBone','moveStep'].forEach(catcher);

  // ---------- the Scenarios page inside Producer Hat: the same pane, with a tool picker for the left
  function pageHTML(){const v=st();const x=X();if(v.rcv){const h=rcvHTML();if(h)return `<div class="sv-page">${h}</div>`}
    const tl=`<div class="vtl" role="tablist">${[['sched','Schedule'],['budget','Budget & Books']].filter(([k])=>{const h=H();return k==='sched'?(h.isOwner()||h.canSee('sched')):x.canMoney()}).map(([k,n])=>`<button type="button" role="tab" aria-selected="${v.tool===k}" class="${v.tool===k?'on':''}" data-sv="tool" data-k="${k}">${n}</button>`).join('')}</div>`;
    let left='';if(v.tool==='budget'&&x.canMoney())left=safe(()=>GroveBB.pane(),'')||'<p class="vempty">The budget hasn’t been started yet.</p>';
    else{v.tool='sched';const keep=page;try{if(typeof schTab!=='undefined'&&!['Board','Calendar','DOOD'].includes(schTab))schTab='Board';page='Schedule';left=schedHTML(window._E||evaluate(BOARD)).replace(/<button class="btn or scbtn"[^>]*>[^<]*<\/button>/,'')}catch(z){left='<p class="vempty">The Schedule couldn’t be drawn here.</p>'}finally{page=keep}}
    return `<div class="sv-page"><div class="hb-top"><h1>Scenarios</h1></div>${tl}<div class="sv-left sv-${v.tool}">${left}</div></div>`}
  document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('[data-sv]');if(!t||!hasProd())return;const v=st(),k=t.dataset.sv;
    if(k==='tool'){v.tool=t.dataset.k;if(phone())v.peek=true;rerender()}
    else if(k==='rcvx'){v.rcv=null;rerender()}
    else if(k==='rv'){const S2=myAsks().find(z=>z.scn===v.rcv);if(!S2)return;const p=RCV[S2.scn]=RCV[S2.scn]||{};if(p[t.dataset.u]===t.dataset.v)delete p[t.dataset.u];else p[t.dataset.u]=t.dataset.v;rerender()}
    else if(k==='rsend'){const x=X();const S2=myAsks().find(z=>z.scn===v.rcv);if(!S2)return;const p=RCV[S2.scn]||{};const r={did:S2.did,views:Object.assign({},p),by:x.meN(),uid:x.myUid(),at:Date.now()};
      const ok=safe(()=>H().comments.add('hat','scn:'+S2.scn,S2.mv.map(m=>`${m.t}: ${p[m.u]==='no'?'Not OK':'Fine with it'}`).join(' · '),'',[],'',{resp:r}),null);if(!ok){say('Answering needs Producer Hat set to Comment');return}say('Sent');setTimeout(rerender,400)}});
  // a Squeeze option with a recipe, opened as a scenario so its numbers can be changed
  // a scene goes where the option was judged to fit. Scenarios counts more (a company move put in, a meal pushed late): if that place
  // breaks a rule and another on the same day doesn't, it goes there
  function bestRef(s){const L=s.moves.filter(m=>m.t==='mv'&&m.to!=='bone'&&BOARD[m.to]&&!missing(m));if(!L.length||L.length>3)return;const red=()=>safe(()=>build(s,{noBase:1}).red,0);let n=red();
    for(const m of L){if(!n)return;const r0=m.ref;let best=r0;for(const r of ['',...X().dayScs(m.to)].filter((z,i,A)=>z!==r0&&z!==String(m.sc)&&A.indexOf(z)===i).slice(0,9)){m.ref=r;const k=red();if(k<n){n=k;best=r;if(!n)break}}m.ref=best}}
  // L = the moves, ready made by Producer Hat; did = the decision they come from (Apply then marks it applied)
  function fromOption(t,L,did){const x=X();L=(L||[]).filter(m=>!missing(m)||m.t==='mv'||m.t==='rx');if(!L.length||(did&&L.every(m=>missing(m)&&(m.t==='ln'||m.t==='lv'))))return false;const nm=String(t||'').length>44?String(t).slice(0,42).trim()+'…':String(t||'');const v=st();const onS=L.some(m=>m.t==='mv'||m.t==='rx');if(onS||X().canMoney())v.tool=onS?'sched':'budget';
    const at=did?v.scn.findIndex(s=>s.did===did&&s.moves.length):-1;
    if(at>=0){v.cur=at;v.cmp=false}
    else if(did&&v.scn.length>=3&&cur().moves.length){say('Three scenarios are open. Apply or discard one first')}
    else{const s=target(nm,false);if(did)s.did=did;L.forEach(m=>{const c=clone(m);delete c.u;addMove(s,Object.assign(c,{src:'The Squeeze'},did?{dm:1}:{}))});bestRef(s)}
    v.tab='fx';v.lens='fx';v.tile=L.some(m=>m.t==='mv'||m.t==='rx')?'Schedule & Shots':'Budget';v.peek=false;v.rcv=null;flush();save();if(onPage())render();else x.goPage('Scenarios');return true}
  function readyHTML(){const x=X();return `<div class="zbox">${nrec().plans.map(p=>{const s=planSt(p);return `<div class="zrp"><b>${e(p.name)}</b><span class="tg${s[0]==='a'?' a':''}">${s[0]==='a'?'Needs a look':'Still works'}</span><button type="button" class="zb" data-a="rpopen" data-id="${e(p.id)}">Open in Scenarios ›</button><small>${e(p.moves.map(m=>title(m)).join(' + '))} · ${e(s[1])} · saved ${e(x.dLong(p.at))}</small></div>`}).join('')}</div>`}
  function usePlan(id,risk){const p=nrec().plans.find(z=>z.id===id);if(!p)return;const x=X();const s=target(p.name,st().scn.length>=3&&cur().moves.length>0);s.adj={};p.moves.forEach(m=>{const c=clone(m);delete c.u;const nm=addMove(s,Object.assign(c,{src:'a saved plan'}));for(const k in p.adj||{})if(k.startsWith(m.u+'.'))s.adj[nm.u+k.slice(m.u.length)]=p.adj[k]});
    const v=st();v.tab='fin';v.peek=false;v.rcv=null;flush();save();if(risk&&canHat())x.sqLog(`Ready plan opened · ${p.name}`,`For the risk “${risk}”, now Likely`,'',[],[]);x.goPage('Scenarios')}
  function openAsk(id){const v=st();v.rcv=id;save();if(onPage())render();else GroveShell.tool('hat','Scenarios')}

  // every redraw of the site: the pane, the drafts on the tool, Split ▾
  {const _r=render;render=function(){_r.apply(this,arguments);try{after()}catch(x){if(window.console)console.warn('Scenarios',x)}}}
  {const m=document.getElementById('main');if(m&&window.MutationObserver)new MutationObserver(()=>{clearTimeout(deco.t);deco.t=setTimeout(()=>{if(hasProd())deco()},0)}).observe(m,{childList:true})}
  addEventListener('resize',()=>{clearTimeout(draw.t);draw.t=setTimeout(()=>{if(hasProd()&&live())draw()},150)});

  const css=`
:root{--gsn-w:clamp(430px,36vw,540px)}
@media (max-width:1300px){:root{--gsn-w:400px}}
body.gsn-on .wrap{margin-right:var(--gsn-w)}
.spl-m .sv-phe,.spl-m .sv-phe:hover{background:#bd5103;color:#fff;font:italic 600 17px "EB Garamond",serif;border-bottom:0;border-top:1.5px solid #111;padding:8px 12px;text-align:left;cursor:pointer;white-space:nowrap}
.spl-w.sv-own.abs{position:absolute;right:0;top:0}.spl-w.sv-own.sv-bb{order:0;margin-right:8px}.spl-w.sv-own.sv-bb .spl-b{border:1.5px solid #111;background:#fff;color:#111;padding:3px 10px;font:900 12px Lato,sans-serif;cursor:pointer}.spl-w.sv-own.sv-bb .spl-b.on{background:#111;color:#fff}.spl-w.sv-own.sv-bb+*{margin-left:0!important}
.sv-left .spl-w,.sv-left .ph1>h1,.sv-left .scbtn{display:none!important}
.gsn{position:fixed;right:0;bottom:0;top:46px;width:var(--gsn-w);z-index:35;background:#fff;border-left:3px solid #bd5103;overflow:auto;display:flex;flex-direction:column;font:400 13px Lato,sans-serif;color:#111;
  --or:#bd5103;--tint:#f6ece3;--ln:#d9cfc2;--story:#bd5103;--sch:#14666b;--bud:#2c5e34;--ppl:#6d2d62;--sent:#111;--due:#6b4a2b;--amb:#e3a400;--ambt:#fcecc0;--ambk:#5c4200;--red:#c0000f;--clem:#f28c28;--clemt:#fff3e6}
.gsn.pg{border-left:1.5px solid #111}.gsn.cmp{border-left:0}
.gsn *{box-sizing:border-box}.gsn button{font-family:Lato,sans-serif;cursor:pointer;color:#111}.gsn button:disabled{opacity:1;cursor:not-allowed}
.gsn h3,.gsn h4{margin:0;font-family:"EB Garamond",serif;font-weight:600}
.gsn .b{border:1.5px solid #111;background:#fff;font-weight:900;font-size:12px;padding:5px 10px}.gsn .b.bk,.gsn .b.on{background:#111;color:#fff}.gsn .b.or{background:var(--or);border-color:var(--or);color:#fff}
.gsn .vlnk,.sv-page .vlnk{border:0;background:none;padding:0;font-weight:900;text-decoration:underline;text-underline-offset:2px;margin-left:auto;cursor:pointer;color:inherit}
.gsn .vdh{background:#111;color:#fff;padding:9px 12px;display:flex;gap:10px;align-items:center;position:sticky;top:0;z-index:4}
.gsn .vdh h3{font-size:22px;flex:1;color:#fff}.gsn .vdh h3 em,.gsn-pk em{font:italic 600 1em "EB Garamond",serif}
.gsn .vdh .x{border:1.5px solid #fff;background:none;color:#fff;font-weight:900;width:28px;height:28px;flex:none}
.gsn .vdb{padding:12px 14px 40px;flex:1}
.gsn .vbk{display:none;border:0;background:none;font-weight:900;padding:10px 12px 0;text-decoration:underline;text-underline-offset:2px;text-align:left}
.gsn-pk{display:none;position:fixed;right:12px;bottom:14px;z-index:36;background:#111;color:#fff;border:0;padding:9px 14px;font:900 13px Lato,sans-serif;gap:8px;align-items:center;box-shadow:0 6px 18px rgba(0,0,0,.3)}.gsn-pk em{font-size:17px}
.gsn .vnum,.gsn-pk .vnum,.sv-n{display:inline-grid;place-items:center;min-width:18px;height:18px;padding:0 4px;background:#bd5103;color:#fff;font:900 10.5px Lato,sans-serif;border-radius:9px;flex:none}
.gsn .vnum.bk{background:#111}.gsn .vnum.wh{background:#fff;color:#111}
.gsn .vsct{display:flex;gap:4px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.gsn .vsct .b{display:inline-flex;gap:6px;align-items:center}.gsn .vsct .sp{margin-left:auto;display:flex;gap:4px}
.gsn .vname{font:600 21px "EB Garamond",serif;border:0;border-bottom:1.5px dashed #111;background:none;color:#111;width:100%;padding:0 0 2px;margin-bottom:8px}
.gsn .vpt{display:flex;border-bottom:1.5px solid #111;margin-bottom:12px;overflow-x:auto}
.gsn .vpt button{border:0;background:none;padding:8px 10px;font-weight:900;font-size:13px;border-bottom:3px solid transparent;margin-bottom:-1.5px;white-space:nowrap;display:flex;gap:6px;align-items:center}.gsn .vpt button.on{border-bottom-color:var(--or);color:var(--or)}
.gsn .zpn{font-size:10.5px;border:1.5px solid currentColor;border-radius:9px;padding:0 6px;line-height:15px}.gsn .zpn.a{background:var(--ambt);color:var(--ambk);border-color:var(--amb)}.gsn .zpn.r{background:var(--red);color:#fff;border-color:var(--red)}
.gsn .vstk{border:1.5px solid #111;margin-bottom:10px}
.gsn .vmv{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;gap:8px;align-items:center;padding:7px 9px;border-top:1px solid var(--ln);background-image:repeating-linear-gradient(45deg,rgba(17,17,17,.07) 0 3px,transparent 3px 9px)}
.gsn .vmv:first-child{border-top:0}.gsn .vmv.off{background:#fff}.gsn .vmv.off .vmt{text-decoration:line-through}
.gsn .vmv input[type=checkbox]{accent-color:#111;width:15px;height:15px}
.gsn .vmt{font-weight:900}.gsn .vmt small{display:block;font-weight:700;font-size:11px}
.gsn .vmx{border:1.5px solid #111;background:#fff;font-weight:900;width:22px;height:22px;line-height:1;padding:0;margin-left:auto;flex:none}
.gsn .vown{grid-column:3/-1;display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:11.5px;font-weight:900}
.gsn select,.gsn .vgf input{font:900 11.5px Lato,sans-serif;border:1.5px solid #111;background:#fff;color:#111;padding:3px 4px;max-width:100%}
.gsn .vempty,.sv-page .vempty{padding:14px;font:italic 500 18px "EB Garamond",serif}
.gsn .vnote,.sv-page .vnote{font-weight:700;font-size:12px;margin:8px 0}
.gsn .vlft{position:relative;border-left:7px solid #e0a100;background:#fff8e4;padding:8px 36px 8px 12px;margin-bottom:10px}.gsn .vlft ul{margin:3px 0 0;padding-left:18px}.gsn .vlft .vmx{position:absolute;right:7px;top:7px}
.gsn .vheld{border:2.5px solid var(--red);color:var(--red);font-weight:900;padding:7px 10px;margin-bottom:10px}
.gsn .vasks{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.gsn .vasks .b{display:inline-flex;gap:6px;align-items:center}
.gsn .vbx{border:1.5px solid #111;margin-bottom:10px}
.gsn .vbxh{display:flex;gap:8px;align-items:center;width:100%;border:0;background:#fff;padding:8px 10px;font-weight:900;font-size:13px;text-align:left}.gsn .vbxh .car{margin-left:auto}.gsn .vbx.op .vbxh{border-bottom:1px solid var(--ln)}
.gsn .vbxb{display:none;padding:9px 10px}.gsn .vbx.op .vbxb{display:block}
.gsn .vadd{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:4px 0 8px}.gsn .vadd select{flex:1 1 130px;min-width:0}
.gsn .vpick{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid var(--ln);background:#fff;padding:7px 2px;font-weight:900;font-size:12.5px}.gsn .vpick:last-child{border-bottom:0}.gsn .vpick:hover{background:var(--tint)}.gsn .vpick small{display:block;font-weight:700;font-size:11px}
.gsn .vgh{font:900 10.5px Lato,sans-serif;text-transform:capitalize;margin:8px 0 2px}.gsn .vgh:first-child{margin-top:0}
.gsn .vgf{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-weight:900;margin:0 0 8px}.gsn .vgf input{width:64px;font-size:12.5px}
.gsn .vgs{border:1.5px solid #111;padding:8px 10px;margin-top:8px}.gsn .vgs ol{margin:4px 0 2px;padding-left:18px}.gsn .vgs li{margin:2px 0;font-weight:700}
.gsn .vgr{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-weight:900;font-size:12px}.gsn .vgr .b{margin-left:auto}
.gsn .vtag,.sv-page .vtag{display:inline-block;font-weight:900;font-size:10.5px;padding:0 6px;line-height:16px;border:1.5px solid #111;white-space:nowrap;background:#fff;color:#111}
.gsn .vtag.k{background:#111;color:#fff}.gsn .vtag.d{border-style:dotted;border-width:2px;line-height:15px}.gsn .vtag.a{background:var(--ambt);color:var(--ambk);border-color:var(--amb)}
.gsn .vlens{display:flex;border-bottom:1.5px solid #111;margin:4px 0 10px;gap:2px;flex-wrap:wrap;align-items:flex-end}
.gsn .vlens button{border:1.5px solid transparent;border-bottom:0;background:none;padding:7px 9px;font-weight:900;font-size:12.5px;margin-bottom:-1.5px;white-space:nowrap}.gsn .vlens button.on{border-color:#111;background:#fff;color:var(--or)}
.gsn .vlens label{margin-left:auto;display:flex;gap:6px;align-items:center;font-weight:900;font-size:11.5px;padding:4px 0}.gsn .vlens select{max-width:190px}
.gsn .vsum{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.gsn .vsum span{font-weight:900;font-size:11.5px;border:1.5px solid #111;padding:1px 8px}
.gsn .vsum .r{background:var(--red);border-color:var(--red);color:#fff}.gsn .vsum .a{background:var(--ambt);border-color:var(--amb);color:var(--ambk)}
.gsn .vgrp{font:600 19px "EB Garamond",serif;margin:12px 0 6px;display:flex;gap:8px;align-items:baseline}.gsn .vgrp .c{font:900 12px Lato,sans-serif}
.gsn .vtiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;align-items:start}
.gsn .vt{border:1.5px solid #111;background:#fff;min-width:0}.gsn .vt.r{border:2.5px solid var(--red)}.gsn .vt.a{border:2.5px solid var(--amb)}.gsn .vt.sel{box-shadow:5px 5px 0 #111}
.gsn .vth{display:flex;gap:8px;align-items:center;width:100%;border:0;border-bottom:1px solid var(--ln);background:#fff;padding:7px 9px;text-align:left}.gsn .vth:hover{background:var(--tint)}.gsn .vth .ta{font-weight:900;font-size:11.5px}.gsn .vth .car{margin-left:auto;font-weight:900}.gsn .vth .nums{display:flex;gap:3px;flex-wrap:wrap;min-width:0}
.gsn .zln{display:inline-flex;align-items:center;gap:5px;font-weight:900;font-size:11px;white-space:nowrap}.gsn .zln:before{content:"";width:10px;height:10px;background:var(--c)}
.gsn .L-story{--c:var(--story)}.gsn .L-sch{--c:var(--sch)}.gsn .L-bud{--c:var(--bud)}.gsn .L-ppl{--c:var(--ppl)}.gsn .L-sent{--c:var(--sent)}.gsn .L-due{--c:var(--due)}
.gsn .vcap{padding:7px 9px 0;font:600 17px/1.2 "EB Garamond",serif}.gsn .vt.r .vcap{color:var(--red)}.gsn .vt.a .vcap{color:var(--ambk)}
.gsn .vdr{padding:8px 9px 2px}.gsn .vrows{padding:4px 9px 8px}.gsn .vgap{height:8px}
.gsn .vr{padding:5px 0;border-top:1px solid var(--ln);font-size:12px;font-weight:700;line-height:1.7}.gsn .vr:first-child{border-top:0}.gsn .vr b{font-weight:900}.gsn .vr.r{color:var(--red)}.gsn .vr .ok{font-weight:900}
.gsn .vin{font:900 12px Lato,sans-serif;border:0;border-bottom:1.5px dashed #111;background:var(--tint);color:#111;width:52px;text-align:right;padding:1px 3px}.gsn .vin.mine{background:var(--clemt);border-bottom:2px solid var(--clem)}.gsn .vfill{display:flex;flex-direction:column;gap:6px;grid-column:1/-1;margin:2px 0 2px 30px;min-width:0}.gsn .vfl2{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font:900 11.5px Lato,sans-serif}.gsn .vfl2 select,.gsn .vfl2 input{font:12px Lato,sans-serif;border:1.5px solid #111;padding:3px 6px;max-width:100%;background:#fff;color:#111}.gsn .vfl2.bl select,.gsn .vfl2.bl input{border:2px dashed #e3a400}.gsn .vin.sg{border-bottom:2px dotted #111;background:#fff}.gsn .vinw.sg{border-radius:0}.gsn .vcf{font:900 11px Lato,sans-serif;border:1.5px solid #111;background:#fff;color:#111;margin-left:4px;padding:0 5px;cursor:pointer}.gsn .vdm{margin-top:8px}.gsn .vdm>b{display:block;font:900 11px Lato,sans-serif;margin-bottom:2px}.gsn .et-dm{display:flex;height:16px;border:1.5px solid #111;background:#fff;margin-top:2px}.gsn .et-dm i{display:block;background:#2c5e34}.gsn .et-dm i.cut{background:repeating-linear-gradient(45deg,#2c5e34 0 2px,#fff 2px 6px)}.gsn .et-dm i.bk{background:#fff;box-shadow:inset 0 0 0 2px #2c5e34}.gsn .et-dm.ovr{border-color:#c0000f}.gsn .et-dm.ovr i.cut{background:repeating-linear-gradient(45deg,#c0000f 0 2px,#fff 2px 6px)}.gsn .et-dmx{display:flex;justify-content:space-between;gap:8px;font:900 11px Lato,sans-serif;margin-top:3px}
.gsn .vrs{border:0;background:none;font-weight:900;padding:0 2px;font-size:13px;line-height:1}.gsn .vinw{white-space:nowrap}
.gsn .vml{border:1.5px solid #111;background:#fff;font-weight:900;font-size:10.5px;padding:0 6px;line-height:16px}.gsn .vml.y{background:#111;color:#fff}.gsn .vml.n{background:var(--ambt);border-color:var(--amb);color:var(--ambk)}
.gsn .vfix{border:1.5px solid #111;background:#111;color:#fff!important;font-weight:900;font-size:11.5px;padding:2px 8px;display:inline-flex;gap:6px;align-items:center}
.gsn .vwf{padding:0 9px 9px}.gsn .vwy{display:flex;gap:8px;align-items:center;justify-content:space-between;border:1.5px solid #111;border-top:0;padding:6px 8px;font-size:12px}.gsn .vwf .vfix+.vwy{border-top:1.5px solid #111;margin-top:6px}.gsn .vwy small{display:block;font-weight:700}
.gsn .vdb2{display:grid;grid-template-columns:44px minmax(0,1fr) 92px;gap:3px 8px;align-items:center;font-size:11px;font-weight:900}
.gsn .vbar{position:relative;height:13px;border:1.5px solid #111;background:#fff}.gsn .vbar i{position:absolute;left:0;top:0;bottom:0;background:var(--sch)}.gsn .vbar i.gh{background:none;border-right:2px dashed #111}
.gsn .vbar i.r{background:var(--red)}.gsn .vbar i.a{background:var(--amb)}.gsn .vbar i.m{background:var(--bud)}.gsn .vbar u{position:absolute;top:-4px;bottom:-4px;width:2.5px;background:#111;text-decoration:none}
.gsn .vdb2 .t{text-align:right;white-space:nowrap}.gsn .vmn{display:flex;justify-content:space-between;gap:8px;font-size:11px;font-weight:900;margin-top:3px;flex-wrap:wrap}
.gsn .vun{border:1.5px dashed #111;padding:7px 10px;margin-top:12px;font-size:12px;font-weight:700}.gsn .vun b{font-weight:900;margin-right:6px}
.gsn .vdet{border-top:1.5px solid #111;padding:9px}.gsn .vdet h5{margin:10px 0 5px;font:900 10.5px Lato,sans-serif;text-transform:capitalize}.gsn .vdet h5:first-child{margin-top:0}
.gsn .vwl{display:flex;gap:8px;align-items:center;padding:4px 0;font-weight:900;font-size:12px}.gsn .vwl span{font-weight:700}
.gsn .vtch{display:flex;gap:5px;flex-wrap:wrap}.gsn .zel,.gsn .zsc{display:inline-flex;gap:5px;align-items:center;border:1.5px solid #111;padding:1px 7px;font-weight:900;font-size:11.5px}
.gsn .zp{display:inline-flex;gap:2px;vertical-align:middle}.gsn .zp i{width:5px;height:5px;border-radius:50%;border:1px solid #111;display:inline-block}.gsn .zp i.f{background:#111}
.gsn .zk{display:inline-grid;place-items:center;width:13px;height:13px;border:1.5px solid #111;flex:none}.gsn .zk i{width:5px;height:5px;display:block}
.gsn .zk-fx{background:#111}.gsn .zk-pr i{background:#111}.gsn .zk-fl{border-style:dashed}.gsn .zk-gf{border-style:dotted;border-width:2px}.gsn .zk-ud{border-color:var(--amb)}
.gsn .zav{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;font:900 8.5px Lato,sans-serif;flex:none;border:1.5px solid #111;background:#fff;color:#111}.gsn .zav-their{background:#111;color:#fff}
.gsn .vwho{border:1.5px solid #111;margin-bottom:8px}.gsn .vwhh{display:flex;gap:8px;align-items:center;padding:7px 10px;border-bottom:1px solid var(--ln);font-weight:900}.gsn .vwhh span{font-weight:700}.gsn .vwho ul{margin:0;padding:6px 10px 8px 26px}.gsn .vwho li{margin:2px 0;font-weight:700}
.gsn .vfr{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;align-items:start}.gsn .vfc{border:1.5px solid #111;padding:9px 10px}.gsn .vfc h4{font-size:18px;margin:0 0 8px}
.gsn .vfl{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-top:1px solid var(--ln);font-weight:700;font-size:12px;align-items:center}.gsn .vfl:first-of-type{border-top:0}
.gsn .vfl b{font-weight:900;white-space:nowrap}.gsn .vfl.a b{background:var(--ambt);color:var(--ambk);border:1.5px solid var(--amb);padding:0 6px}.gsn .vfl.r b{background:var(--red);color:#fff;padding:0 6px}
.gsn .vcw{overflow-x:auto;border:1.5px solid #111}.gsn .vcmp{width:100%;border-collapse:collapse;min-width:420px}
.gsn .vcmp th{background:#111;color:#fff;text-align:left;padding:7px 9px;font-size:12px;vertical-align:top}.gsn .vcmp th small{display:block;font-weight:700}
.gsn .vcmp td{padding:7px 9px;border-top:1px solid var(--ln);vertical-align:top;font-size:12px;font-weight:700;border-left:1px solid var(--ln)}.gsn .vcmp td:first-child{font-weight:900;border-left:0;white-space:nowrap}
.gsn .vcmp td.r{box-shadow:inset 5px 0 0 var(--red);color:var(--red);font-weight:900}.gsn .vcmp td.a{box-shadow:inset 5px 0 0 var(--amb);background:var(--ambt)}.gsn .vcmp td.k{box-shadow:inset 5px 0 0 #111}
.gsn .vact{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.gsn .vact .sp{margin-left:auto}
.gsn .vform{border:1.5px solid #111;padding:10px 12px;margin-top:10px}.gsn .vform input[type=text]{font:13px Lato,sans-serif;border:1.5px solid #111;padding:6px 8px;background:#fff;color:#111;width:100%;margin:4px 0 8px}.gsn .vform .row,.gsn .vcl .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px}
.gsn .vopt{display:flex;gap:8px;align-items:baseline;padding:4px 0;font-weight:700}.gsn .vopt b{display:inline-grid;place-items:center;width:20px;height:20px;border:1.5px solid #111;border-radius:50%;font-size:11px;flex:none}
.gsn .vcl{border:2.5px solid #111;padding:10px 12px;margin-bottom:12px}
.gsn .vapl{border:2.5px solid #111;margin-bottom:12px}.gsn .vaph{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#111;color:#fff;padding:8px 12px;font-weight:900}.gsn .vaph .sp{margin-left:auto;display:flex;gap:6px}
.gsn .vaph .x{border:1.5px solid #fff;background:none;color:#fff;font-weight:900;width:26px;height:26px}.gsn .vapb{padding:8px 12px}
.gsn .vapr{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:5px 0;border-top:1px solid var(--ln);font-weight:700}.gsn .vapr:first-child{border-top:0}.gsn .vapr .b{margin-left:auto}
.gsn .vpl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:7px 0;border-top:1px solid var(--ln)}.gsn .vpl:first-child{border-top:0}.gsn .vpl .nm{border:0;background:none;padding:0;font-weight:900;text-decoration:underline;text-underline-offset:2px;text-align:left}.gsn .vpl small{flex-basis:100%;font-weight:700;font-size:11px}
.gsn .vcard{border:1.5px solid #111;border-left:8px solid var(--or);padding:10px 12px;margin-bottom:12px}.gsn .vcard h3{font-size:20px;margin:4px 0}.gsn .vch{display:flex;gap:8px;align-items:center}
.sv-page .vtl{display:flex;border-bottom:1.5px solid #111;gap:2px;overflow-x:auto;margin-bottom:12px}
.sv-page .vtl button{border:0;background:none;padding:9px 14px;font:900 13px Lato,sans-serif;border-bottom:3px solid transparent;margin-bottom:-1.5px;white-space:nowrap;cursor:pointer;color:#111}.sv-page .vtl button.on{border-bottom-color:#bd5103;color:#bd5103}
.sv-left{min-width:0}@media (max-width:700px){.sv-left.sv-budget{overflow-x:auto}}.sv-left .ph1 h1,.sv-left .bb-h1{font-size:22px}
tr.strip.sv-dr>td,.bb-t tr.sv-dr>td{background-image:repeating-linear-gradient(45deg,rgba(17,17,17,.16) 0 3px,transparent 3px 9px)}
tr.strip.sv-gh>td{opacity:1;border-style:dashed}tr.strip.sv-gh{pointer-events:none}
.sv-n{margin-right:5px;vertical-align:middle}.sv-dh{margin-left:8px;font:900 11.5px Lato,sans-serif;background:#bd5103;color:#fff;padding:1px 7px}.sv-dh.r{background:#c0000f}
.bb-t td.sv-td{position:relative}.sv-lnb{position:absolute;right:4px;top:50%;transform:translateY(-50%);border:1.5px solid #bd5103;background:#fff;color:#bd5103;font:italic 600 13px "EB Garamond",serif;padding:0 7px;line-height:18px;cursor:pointer}.sv-lnb:hover{background:#bd5103;color:#fff}.bb-t td.sv-td .sv-n{position:absolute;right:6px;top:50%;transform:translateY(-50%)}
.sv-rcv{max-width:640px}.sv-rcv h2{font:600 26px "EB Garamond",serif;margin:8px 0}.sv-rm{border:1.5px solid #111;padding:10px 12px;margin:10px 0}.sv-rf{font-weight:700;font-size:12px;padding:3px 0}.sv-rf span{font-weight:900;margin-right:8px}.sv-rf.a{color:#5c4200}.sv-rf.r{color:#c0000f}
.sv-rb,.sv-rs{display:flex;gap:6px;margin-top:8px;align-items:center}.sv-page .b{border:1.5px solid #111;background:#fff;font:900 12px Lato,sans-serif;padding:5px 10px;cursor:pointer;color:#111}.sv-page .b.bk{background:#111;color:#fff}.sv-page .b.or{background:#bd5103;border-color:#bd5103;color:#fff}.sv-page .b:disabled{opacity:1}
@media (max-width:700px){body.gsn-on .wrap{margin-right:0}.gsn{left:0!important;top:0!important;width:auto!important;border-left:0;z-index:70}.gsn-pk{z-index:70}.gsn .vbk{display:block}body.gsn-peek .gsn{display:none}body.gsn-peek .gsn-pk{display:inline-flex}
  .gsn .vdh{position:static}.gsn .vlens label{margin-left:0;flex-basis:100%}.gsn .vtiles,.gsn .vfr{grid-template-columns:minmax(0,1fr)}.gsn .vact .sp{margin-left:0}}
@media print{.gsn,.gsn-pk,.sv-lnb,.sv-n,.sv-dh,.sv-gh{display:none!important}body.gsn-on .wrap{margin-right:0}}`;
  const sty=document.createElement('style');sty.id='gScnCss';sty.textContent=css;document.head.appendChild(sty);

  window.GroveScn={cantBack,takeBack,unlink,settle,pageHTML,after,entry,toggle,inboxHTML,openAsk,fromOption,readyHTML,usePlan,plans:()=>hasProd()?nrec().plans:[],embeds:()=>hasProd()&&onPage()?st().tool:'',
    open(){const v=st();v.open=true;v.closing=false;rerender()},state:()=>st(),build:()=>build(cur()),world,add:(o)=>{const m=addMove(cur(),o);flush();rerender();return m},clear(){resetAll();st().done=null;st().made=null;flush();rerender()},title,solve,flush};
})();
