/* The Grove · Rooms from Shot Plot (G3, Dec 26: GS23, GS24, GS25).
   Shot Plot owns the rooms of a place. A linked plan writes them into the production (sp~<plan>.rooms: rooms and places in one list, every
   name in HANDOFF.md, "SHOT PLOT 7, SCOUT"). This file only reads them, and says which of them are whose:
     - whose a room is: the name its place has (at), else the place it was tied to before (spl, below), so a rename here keeps its rooms
       even while Shot Plot is closed.
     - a place typed in Shot Plot's scout (nw) becomes a Scouting candidate, once, by whoever may edit Locations: scand~sp-<place id>.
     - the scout report's lines a room answers (ANS), in words. At Lock they are kept with the report as they read that day (rsnap).
     - a locked place's House Panel is its house circuits in SEQ.pwr. One already typed for a circuit becomes that circuit.
   Stored here:
     scand~<id>.spl, LOCS[name].spl   {<plan>: [ids of the places and rooms that are this place's]}
     scand~<id>.rsnap                 {l: {<line id>: [{n room, t words}]}, o: [other noise, the same], ph: [{p plan, k picture, cap}], hp: [{b, r, a, g}]}
     SEQ.pwr[id].rm                   {pl place id, b breaker}: this source is that circuit. was {name, a} what had been typed for it
     spr~<plan> (area loc)            the same rooms, for people who may see Locations and not the Sequencer. Written only while the
                                      production has somebody like that
   Sent to Shot Plot with sps~<plan> (grove-spsend.js): cand, sets with sc[].set, qs. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const low=t=>String(t??'').trim().toLowerCase().replace(/\s+/g,' ');
  const links=()=>window.GroveSPD?GroveSPD.links():[];
  const sees=ar=>{const h=H();return !!h&&(h.isOwner()||h.canSee(ar))};
  const canOpen=()=>links().length>0&&sees('seq');
  const L_=()=>typeof LOCS!=='undefined'&&LOCS?LOCS:{};
  const nameOf=c=>String((c&&(c.loc||c.name))||'').trim();
  const cands=()=>{const h=H();return h?h.all('scand').map(r=>Object.assign({},r.d||{},{id:r.id})):[]};

  // ---------- the lists as they came, room by room
  function recOf(key){const h=H();if(!h)return null;const a=sees('seq')?h.get('sp~'+key):null;if(a&&a.d&&a.d.scenes)return a.d;const b=h.get('spr~'+key);return b&&b.d||null}
  function names(){const m=new Map();const put=(n,c)=>{const k=low(n);if(k&&(!m.has(k)||c&&!m.get(k).c))m.set(k,{name:String(n).trim(),c:c||null})};
    const C=cands().filter(c=>nameOf(c)).sort((a,b)=>(a.stage==='Dropped')-(b.stage==='Dropped')||(b.stage==='Locked')-(a.stage==='Locked'));for(const c of C)put(nameOf(c),c);
    for(const n in L_())put(n);if(typeof S!=='undefined')for(const k in S)if(S[k]&&S[k].loc)put(S[k].loc);return m}
  function bound(){const m={};const add=(spl,n)=>{for(const p in spl||{})for(const id of spl[p]||[])m[p+'|'+id]=n};for(const n in L_())add((L_()[n]||{}).spl,n);for(const c of cands())add(c.spl,nameOf(c));return m}
  // every place with its rooms: [{p plan, id, name here or '', e its own entry, rooms, nw}]
  function places(){const h=H();if(!h||!links().length)return [];const N=names(),B=bound(),out=[];
    for(const l of links()){const d=recOf(l.id);if(!d)continue;const R=(d.rooms||[]).filter(r=>r&&r.id&&(!r.pid||r.pid===h.id)),by=new Map();
      const at=(id,e,r)=>{let q=by.get(id);if(!q)by.set(id,q={p:l.id,id,e:null,rooms:[],at:'',n:'',nw:false});if(e){q.e=e;q.n=e.n||'';q.nw=!!e.nw&&!e.at}const a=(e&&e.at)||(r&&r.at)||'';if(a&&!q.at)q.at=a;return q};
      for(const r of R)if(r.k==='place')at(r.id,r);
      for(const r of R)if(r.k!=='place'){const q=at(r.pl||(r.at?'at:'+low(r.at):r.id),null,r);if((r.areas||[]).length>1)for(const a of r.areas)q.rooms.push(Object.assign({},a,{id:r.id,ar:a.id,loc:r.loc,p:l.id,ct:a.ct||r.ct,ch:a.ch!=null?a.ch:r.ch,pcs:a.pcs||r.pcs}));else q.rooms.push(Object.assign({},r,{p:l.id}))}
      for(const q of by.values()){const o=N.get(low(q.at))||q.rooms.concat([{id:q.id}]).map(r=>B[l.id+'|'+r.id]).map(n=>n&&N.get(low(n))).find(Boolean)||(q.nw?N.get(low(q.n)):null);q.name=o?o.name:'';q.c=o?o.c:null;out.push(q)}}
    return out}
  const memo=f=>{let k='',v;return ()=>{const h=H(),n=(h&&h.id)+'|'+(window.GroveCache?GroveCache.rev+'.'+GroveCache.gen:Math.random());if(n!==k){k=n;v=f()}return v}};
  const all=memo(places);
  const mine=c=>{const k=low(typeof c==='string'?c:nameOf(c));return k?all().filter(q=>low(q.name)===k):[]};
  const rooms=c=>mine(c).flatMap(q=>q.rooms);
  const roomN=(r,i,n)=>r.n||(n>1?'Room '+(i+1):'Room');

  // ---------- in words
  const ft=v=>{if(v==null||!isFinite(+v))return '';let i=Math.round(+v*12);const f=Math.floor(i/12);i-=f*12;return f&&i?`${f}′ ${i}″`:f?`${f}′`:`${i}″`};
  const inch=v=>+v?`${Math.round(+v*10)/10}″`:'';
  const DIR=['North','Northeast','East','Southeast','South','Southwest','West','Northwest'],dir=f=>f==null?'':DIR[Math.round((((+f%360)+360)%360)/45)%8];
  const pl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
  const J=(...a)=>a.filter(Boolean).join(' · ');
  const MISS={walls:'Walls',ceil:'Ceiling',win:'Windows',door:'Doors',out:'Outlets',photo:'Wall Photos',cmp:'Compass',fix:'Fixed Things',noise:'Noise',load:'Load-In'};
  const missing=r=>(r.miss||[]).map(k=>MISS[k]||k);
  function size(r){const w=(r.walls||[]).map(x=>+x.l).filter(x=>x>0);if(!w.length)return '';if(w.length===4&&Math.abs(w[0]-w[2])<.5&&Math.abs(w[1]-w[3])<.5)return `${ft(w[0])} × ${ft(w[1])}`;return w.map(ft).join(', ')}
  const ceiling=r=>J([ft(r.ch),r.ct&&r.ct!=='none'?String(r.ct).replace(/\b[a-z]/g,m=>m.toUpperCase()):''].filter(Boolean).join(' '),...(r.pcs||[]).filter(p=>/^(cbeam|soffit|cdrop)$/.test(p.k)).map(p=>`${p.n||{cbeam:'Beam',soffit:'Soffit',cdrop:'Drop'}[p.k]}${+p.z?' at '+ft(p.z):''}`));
  const none=(r,k)=>!!(r.no&&r.no[k]);
  const winLine=w=>J([w.wl?'Wall '+w.wl:'',w.w?ft(w.w)+' Wide':''].filter(Boolean).join(': '),w.sill!=null?'Sill '+ft(w.sill):'',w.head!=null?'Head '+ft(w.head):'',w.f!=null?'Faces '+dir(w.f):'');
  const count=(r,k,A,w)=>(A||[]).length?pl(A.length,w):none(r,k)?'None':'';
  const outlet=r=>{const O=r.outs||[],b=[...new Set(O.map(o=>String(o.b||'').trim()).filter(Boolean))].sort((x,y)=>x.localeCompare(y,undefined,{numeric:true}));return O.length?J(pl(O.length,'Outlet'),b.length?`Breaker${b.length>1?'s':''} ${b.join(', ')}`:''):none(r,'out')?'None':''};
  // where a noise goes: the three sound lines it can answer, else a line of its own
  const NOISE={sound0:/street|road|traffic|highway|plane|aircraft|airport|train|subway|siren|helicopter/i,sound1:/fridge|refrigerat|freezer|heat|hvac|radiator|boiler|furnace|\ba\/?c\b|air condition|vent|compressor/i,sound2:/neighbou?r|dog|cat\b|bird|rooster|animal|upstairs|downstairs/i};
  const noiseAt=n=>Object.keys(NOISE).find(k=>NOISE[k].test(n))||'other';
  const stop=s=>{const d=[s.w?inch(s.w)+' Wide':'',s.d?inch(s.d)+' Deep':'',s.h?inch(s.h)+' High':'',s.turn?'Turn':''].filter(Boolean).join(', ');return [s.n||s.k,d].filter(Boolean).join(': ')};
  function loads(Q){const L=[];let noel=false;const fit=[];for(const q of Q){const e=q.e;if(!e)continue;const a=Array.isArray(e.load)?e.load:(e.load&&e.load.st)||[];L.push(...a);if(e.noel)noel=true;for(const f of e.fit||[])if(f&&f.t&&f.t!=='—')fit.push(f)}return {L,noel,fit}}
  // the House Panel: one line a breaker, whichever plan it came from
  function panel(Q){const out=[];for(const q of Q)for(const h of (q.e&&q.e.hp)||[]){const b=String(h.b||'').trim(),r=String(h.r||'').trim();if(!b&&!r)continue;if(out.some(o=>low(o.b)===low(b)&&(b||low(o.r)===low(r))))continue;out.push({b,r,a:+h.a||20,g:h.g?1:0,pl:q.id,p:q.p})}return out.sort((x,y)=>x.b.localeCompare(y.b,undefined,{numeric:true}))}
  const cName=h=>J(h.b,h.r);
  const ANS=['frame2','frame3','sound0','sound1','sound2','power0','power1','park1','park2'];
  const LAB={frame2:'Ceiling',frame3:'Windows & mirrors',sound0:'Road & aircraft',sound1:'Refrigerator & heat',sound2:'Neighbors & animals',power0:'Breaker box',power1:'Outlets tested',park1:'Load-in path',park2:'Stairs & doors'};
  /* every line the rooms of a place answer: {<line id>: [{n room, t words}]}; a line nobody answered says Missing, never blank */
  function live(c){const Q=mine(c),R=Q.flatMap(q=>q.rooms);if(!R.length)return null;const many=R.length>1,l={},o=[];const each=f=>{const A=[];R.forEach((r,i)=>[].concat(f(r)).forEach(t=>A.push({n:many?roomN(r,i,R.length):'',t:t||'Missing'})));return A};
    l.frame2=each(ceiling);l.frame3=each(r=>(r.wins||[]).length?r.wins.map((w,i)=>winLine(w)||'Window '+(i+1)):none(r,'win')?'None':'');
    for(const k of ['sound0','sound1','sound2'])l[k]=[];
    R.forEach((r,i)=>{const n=many?roomN(r,i,R.length):'';for(const x of r.noise||[]){const k=noiseAt(x);(k==='other'?o:l[k]).push({n,t:x})}for(const k of ['sound0','sound1','sound2'])if(!(r.noise||[]).length)l[k].push({n,t:none(r,'noise')?'None':'Missing'});else if(!r.noise.some(x=>noiseAt(x)===k))l[k].push({n,t:'None'})});
    const hp=panel(Q);l.power0=hp.length?hp.map(h=>({n:'',t:J(cName(h),h.a+' A',h.g?'GFCI':'')})):[{n:'',t:'Missing'}];R.forEach((r,i)=>{if((r.pcs||[]).some(p=>p.k==='brkpanel'))l.power0.unshift({n:'',t:'Panel in '+roomN(r,i,R.length)})});
    l.power1=each(outlet);const D=loads(Q),isSt=s=>/^(Door|Stairs)$/.test(s.k),path=D.L.filter(s=>!isSt(s)),st=D.L.filter(isSt);
    l.park1=path.map(s=>({n:'',t:stop(s)})).concat(D.noel?[{n:'',t:'No Elevator'}]:[],D.fit.map(f=>({n:f.n,t:J(f.t,f.at)})));if(!l.park1.length)l.park1=[{n:'',t:D.L.length?'Doors and Stairs Only':'Missing'}];
    l.park2=st.length?st.map(s=>({n:'',t:stop(s)})):[{n:'',t:D.L.length?'None':'Missing'}];return {l,o}}
  const FZ=c=>!!c&&c.stage==='Locked';
  // what the report shows: live until Lock, then what it said that day. Nothing for a place without rooms, or locked before it had any
  const answers=c=>FZ(c)?c.rsnap||null:live(c);
  const lineOf=(c,l,A)=>{A=A===undefined?answers(c):A;return A&&ANS.includes(l.id)&&l.l===LAB[l.id]?A.l[l.id]||null:null};
  const say=a=>(a||[]).map(x=>[x.n,x.t].filter(Boolean).join(': ')).join('; ');
  function pics(c){if(FZ(c))return (c.rsnap&&c.rsnap.ph)||[];const R=rooms(c),out=[];R.forEach((r,i)=>{const n=roomN(r,i,R.length);for(const w of r.walls||[])if(w.img)out.push({p:r.p,k:w.img,cap:J(n,'Wall '+w.n,w.f!=null?'Faces '+dir(w.f):'')});(r.wins||[]).forEach((w,j)=>{if(w.img)out.push({p:r.p,k:w.img,cap:J(n,`Window ${j+1}`,'View Outside')})})});return out}
  function snap(c){const A=live(c);return A?{l:A.l,o:A.o,ph:pics(Object.assign({},c,{stage:''})),hp:panel(mine(c)).map(({b,r,a,g})=>({b,r,a,g}))}:null}

  // ---------- a room's photos: the plan's own pictures, read when they are looked at
  const PIC=new Map();
  function pic(p,k){const id=p+'|'+k;let x=PIC.get(id);if(x&&!x.bad)return x;const l=links().find(z=>z.id===p);const t=/^t(?:eam)?_(.+)$/.exec(p);x={src:'',bad:false};PIC.set(id,x);if(!l||!t&&!l.by){x.bad=true;return x}
    const root=t?'projects/'+t[1]:`users/${l.by}/shotplot/${p}`;x.p=CFAccount.db().doc(`${root}/img/${k}`).get().then(s=>{const v=s.exists&&s.data();if(v&&v.data)x.src=v.data;else x.bad=true},()=>{x.bad=true});return x}
  function fill(root){(root||document).querySelectorAll('img[data-rpic]').forEach(im=>{const [p,k]=im.dataset.rpic.split('|');const x=pic(p,k);const put=()=>{if(x.src){if(im.getAttribute('src')!==x.src)im.src=x.src}else im.alt='Photo Not Available'};if(x.src)put();else if(x.p)x.p.then(put);else put()})}

  // ---------- GS24: circuits, and what was already typed for them
  const toks=n=>low(n).replace(/\b\d+(\.\d+)?\s*(a|amps?|v|volts?|w|watts?)\b/g,' ').split(/[^a-z0-9]+/).filter(Boolean);
  const words=t=>low(t).split(/\s*(?:,|&|\/|\+|·|\band\b)\s*/).filter(Boolean);
  const inName=(n,r)=>(' '+toks(n).join(' ')+' ').includes(' '+toks(r).join(' ')+' ');
  const isB=(n,b)=>{const T=toks(n),B=toks(b);if(!B.length)return false;if((' '+T.join(' ')+' ').includes(' '+B.join(' ')+' '))return true;const num=/^(?:b|br|breaker|c|ckt|circuit|cb)?\s*(\d+)$/.exec(B.join(' '));if(!num)return false;const s=' '+T.join(' ')+' ';return new RegExp(` (?:b|br|breaker|c|ckt|circuit|cb) ?${num[1]} `).test(s)||T.length===1&&T[0]===num[1]};
  /* which typed house source is which circuit: by its breaker first, unless it names another room; then by its room, when only one of each could be meant */
  function pair(T,C){const got=new Map(),other=(t,h)=>C.some(o=>o!==h&&words(o.r).some(r=>inName(t.name,r)))&&!words(h.r).some(r=>inName(t.name,r));
    for(const t of T){const h=C.filter(h=>h.b&&isB(t.name,h.b)&&!other(t,h));if(h.length===1)got.set(t,h[0])}
    const taken=new Set(got.values()),fits=(t,h)=>!got.has(t)&&!taken.has(h)&&words(h.r).some(r=>inName(t.name,r))&&(!+t.a||+t.a===h.a);
    const left=T.filter(t=>!got.has(t)).map(t=>[t,C.filter(h=>fits(t,h))]).filter(x=>x[1].length===1);for(const [t,[h]] of left)if(left.filter(x=>x[1][0]===h).length===1)got.set(t,h);return got}
  const panelOf=c=>FZ(c)?(c.rsnap&&c.rsnap.hp)||[]:panel(mine(c));
  // a candidate's own list without the circuits its rooms already have
  function typed(c,C){C=C||panelOf(c);const P=(c&&c.pwr)||[];if(!C.length)return P;const g=pair(P.filter(p=>p.kind!=='ext'&&p.name),C);return P.filter(p=>!g.has(p))}
  // everything a scouted place can give, for the Squeeze's checks
  function power(c){const C=panel(mine(c));return C.map(h=>({name:cName(h),kind:'house',a:h.a,v:120,set:''})).concat(typed(c,C))}
  const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
  /* SEQ.pwr follows the House Panel of every locked place. Nothing a fixture is on is ever taken away: when its circuit is gone it goes back to a typed source */
  function syncPwr(){const h=H();/* which places are locked is Locations': somebody who can't see it leaves the circuits as they are */if(!h||!h.canEdit(['seq'])||!sees('loc')||typeof SEQ==='undefined'||!SEQ||!SEQ.key)return false;const PW=SEQ.pwr||{};const has=Object.values(PW).some(p=>p&&p.rm);if(!links().length&&!has)return false;
    if(links().some(l=>!recOf(l.id)))return false;// a plan that isn't here yet says nothing about its circuits
    const locked=new Set(cands().filter(FZ).map(c=>low(nameOf(c))));for(const n in L_())if((L_()[n]||{}).stage==='Locked')locked.add(low(n));
    const by=new Map();for(const q of all())if(q.name&&!by.has(low(q.name)))by.set(low(q.name),{name:q.name,C:panel(mine(q.name))});
    const used=new Set();for(const L in SEQ.key)for(const r of SEQ.key[L].rows||[])if(r.pwr)used.add(r.pwr);
    let did=false;const free=p=>{delete p.rm;if(p.was){Object.assign(p,p.was);delete p.was}did=true};
    const live_=[...by.values()].filter(x=>x.C.length),only=live_.filter(x=>locked.has(low(x.name))).length===1;
    // circuits that went, or whose place isn't locked any more
    for(const id in PW){const p=PW[id];if(!p.rm)continue;const x=live_.find(x=>x.C.some(c=>c.pl===p.rm.pl&&low(c.b||c.r)===low(p.rm.b)));if(x&&(locked.has(low(x.name))||used.has(id)))continue;if(!p.was&&!used.has(id)){delete PW[id];did=true}else free(p)}
    for(const x of live_){const on=locked.has(low(x.name));const T=on?Object.keys(PW).filter(id=>PW[id].kind!=='ext'&&!PW[id].rm&&PW[id].name&&(low(PW[id].loc)===low(x.name)||!PW[id].loc&&only)).map(id=>Object.assign({},PW[id],{id})):[],G=pair(T,x.C);
      for(const c of x.C){const k=c.b||c.r;let id=Object.keys(PW).find(i=>PW[i].rm&&PW[i].rm.pl===c.pl&&low(PW[i].rm.b)===low(k));const M=T.filter(t=>G.get(t)===c);
        if(!id&&M.length){const t=M.find(t=>used.has(t.id))||M[0];id=t.id;PW[id].was={name:PW[id].name,a:PW[id].a};PW[id].rm={pl:c.pl,b:k};did=true}
        if(!id){if(!on)continue;id='ph'+hash(c.pl+'|'+low(k));PW[id]={v:120,set:''};did=true;SEQ.pwr=PW}
        // typed twice: its fixtures move to the one that stays
        for(const t of M)if(t.id!==id){for(const L in SEQ.key)for(const r of SEQ.key[L].rows||[])if(r.pwr===t.id)r.pwr=id;delete PW[t.id];did=true}
        const w={name:cName(c),a:c.a,kind:'house',loc:x.name},p=PW[id];if(p.rm===undefined||p.rm.b!==k)p.rm={pl:c.pl,b:k};for(const f in w)if(p[f]!==w[f]){p[f]=w[f];did=true}}}
    // what waits in the Lighting Plan from Scouting and is one of these circuits needs no answer
    const r=h.get('pwrq'),q=(r&&r.d&&r.d.q)||[],keep=q.filter(y=>!waitDup(y));if(keep.length!==q.length)h.put('pwrq',{t:'pwrq',ar:'base',w:['loc','seq'],d:{q:keep}});
    return did}
  const waitDup=y=>{if(y.kind==='ext')return false;const C=panel(mine(y.loc||''));return !!C.length&&pair([y],C).size>0};

  // ---------- GS23: places typed in the scout, and which rooms are whose
  function sync(){const h=H();if(!h||!links().length||!h.canEdit(['loc'])||!sees('seq'))return false;let did=false;const P=all();
    // a place typed in the scout: one candidate, under an id made from the place's, so two people here at once make the same one
    for(const q of P){if(q.name||!q.nw||!String(q.n).trim())continue;const id='scand~sp-'+q.id,was=h.records&&h.records.get(id);if(was)continue;const low1=new Set(q.rooms.map(r=>low(r.loc)).filter(Boolean)),sets=[];
      for(const k in S){const s=String((S[k]||{}).set||'').trim();if(s&&low1.has(low(s))&&!sets.includes(s))sets.push(s)}
      if(h.put(id,{t:'scand',ar:'loc',w:['loc'],d:{name:String(q.n).trim(),stage:'Scouting',address:'',owner:'',sets,free:{},rep:GroveScout.newRep(),pwr:[],ph:[],spl:{[q.p]:[q.id]}}}))did=true}
    const A=did?all():P,want=new Map();for(const q of A)if(q.name){const k=low(q.name);const o=want.get(k)||want.set(k,{q,spl:{}}).get(k);const L=o.spl[q.p]=o.spl[q.p]||[];for(const id of [q.id.startsWith('at:')?'':q.id,...q.rooms.map(r=>r.id)])if(id&&!L.includes(id))L.push(id)}
    const here=new Set(links().filter(l=>recOf(l.id)).map(l=>l.id));
    // ids a plan no longer sends stay as they are; one that is somebody else's now goes
    const merge=(old,w)=>{const o={};const mineNow=new Set([].concat(...Object.values(w||{})));const else_=(p,id)=>[...want.values()].some(x=>x.spl!==w&&(x.spl[p]||[]).includes(id));for(const p in old||{}){const L=(old[p]||[]).filter(id=>mineNow.has(id)||!here.has(p)||!else_(p,id));if(L.length)o[p]=L}for(const p in w||{})o[p]=[...new Set((o[p]||[]).concat(w[p]))].sort();for(const p in o)o[p]=o[p].slice().sort();return o};
    const eq=(a,b)=>JSON.stringify(a||{})===JSON.stringify(b||{});
    for(const r of h.all('scand')){const d=r.d||{},w=want.get(low(nameOf(d)));const own=w&&w.q.c&&w.q.c.id===r.id;if(!own&&!d.spl)continue;const n=merge(d.spl,own?w.spl:null);if(eq(n,d.spl))continue;const x=JSON.parse(JSON.stringify(d));if(Object.keys(n).length)x.spl=n;else delete x.spl;h.put(r.id,{t:'scand',ar:'loc',w:['loc'],d:x})}
    let locs=false;for(const [k,w] of want){if(w.q.c)continue;const n=Object.keys(L_()).find(z=>low(z)===k)||w.q.name;const o=L_()[n]||{},m=merge(o.spl,w.spl);if(!eq(m,o.spl)){L_()[n]=Object.assign({},o,{spl:m});locs=true}}
    // for somebody who may see Locations and not the Sequencer
    const mem=Object.values((h.doc&&h.doc.members)||{}),need=mem.some(m=>m&&m.b!==false&&m.a&&(m.a.loc||'n')!=='n'&&(m.a.seq||'n')==='n');
    for(const l of links()){const d=recOf(l.id),id='spr~'+l.id,o=h.get(id);if(!need){if(o)h.remove(id);continue}if(!d)continue;const v={rooms:d.rooms||[]};if(!o&&!v.rooms.length)continue;h.put(id,{t:'sprooms',ar:'loc',w:['loc'],d:v})}
    for(const r of h.all('sprooms'))if(!links().some(l=>'spr~'+l.id===r.id))h.remove(r.id);
    return did||locs}

  // ---------- what Shot Plot is told (called from grove-spsend.js for each plan)
  /* cand {place id: its name here} · sets {set id: name}, and the same id on each scene: a set renamed on its scenes keeps its id · qs the tech
     scouts' notes with no answer yet [{id, at the place, set its set id or '', d department, n words}] */
  function tell(key,sc,old){const o={};
    if(!sees('loc')){if(old.cand)o.cand=old.cand}
    else{const Q=recOf(key)?all().filter(q=>q.p===key&&q.name&&!q.id.startsWith('at:')&&(q.e||q.rooms.some(r=>r.pl))):null;if(!Q){if(old.cand)o.cand=old.cand}else if(Q.length){o.cand={};for(const q of Q)o.cand[q.id]=q.name}}
    const G=new Map();for(const k in sc){const n=String(sc[k].loc||'').trim();if(n)(G.get(low(n))||G.set(low(n),{n,k:[]}).get(low(n))).k.push(k)}
    const was=old.sets||{},ids=new Map(),taken=new Set();for(const [g] of G)for(const id in was)if(low(was[id])===g&&!taken.has(id)){ids.set(g,id);taken.add(id);break}
    const osc=old.sc||{},bySid={};for(const k in osc)if(osc[k].sid&&osc[k].set)bySid[osc[k].sid]=osc[k].set;
    for(const [g,x] of G){if(ids.has(g))continue;const t={};for(const k of x.k){const id=sc[k].sid?bySid[sc[k].sid]:(osc[k]||{}).set;if(id&&!taken.has(id))t[id]=(t[id]||0)+1}let id=Object.keys(t).sort((a,b)=>t[b]-t[a])[0];if(!id){id='gs'+hash(g);while(taken.has(id))id+='x'}ids.set(g,id);taken.add(id)}
    if(G.size){o.sets={};for(const [g,x] of G){o.sets[ids.get(g)]=x.n;for(const k of x.k)sc[k].set=ids.get(g)}}
    if(sees('loc')){const h=H(),qs=[];for(const r of h.all('tscout').slice().sort((a,b)=>String((a.d||{}).date||'9').localeCompare(String((b.d||{}).date||'9'))||a.id.localeCompare(b.id))){const t=r.d||{};if(!t.loc)continue;for(const n of t.notes||[]){if(!String(n.n||'').trim()||String(n.a||'').trim()||n.done)continue;qs.push({id:n.id,at:t.loc,set:n.set?ids.get(low(n.set))||'':'',d:n.dept||'',n:String(n.n).trim()})}}if(qs.length)o.qs=qs}else if(old.qs)o.qs=old.qs;// always in this order: the same words in another order would be saved again, back and forth
    return o}

  // ---------- when
  const ready=()=>typeof PROD!=='undefined'&&PROD&&!(typeof SCN!=='undefined'&&SCN)&&!!H();
  let busy=false;function tick(){if(busy||!ready())return false;busy=true;try{const a=sync();const b=syncPwr();return a||b}catch(x){console.warn('rooms',x);return false}finally{busy=false}}
  const keep=()=>{if(typeof saveNow==='function')GroveQ(saveNow)};
  const _r=render;render=function(){let did=false;try{did=GroveQ(tick)}catch(x){console.warn('rooms',x)}const r=_r.apply(this,arguments);if(did)keep();return r};
  // wherever the pictures of a page are put in, the rooms' are too
  if(window.GroveImg){const f=GroveImg.fill;GroveImg.fill=function(root){const v=f.apply(this,arguments);try{fill(root)}catch(x){}return v}}
  let hooked=null;GroveBoard.opened(()=>{const h=H();if(!h||hooked===h)return;hooked=h;PIC.clear();const go=()=>{if(H()!==h||!ready())return;const did=GroveQ(tick);if(did)keep();
      const p=typeof page!=='undefined'?page:'';if(p==='Scouting'||did&&p==='Lighting Plan')GroveKeep.free(render);else if(window.GroveSPS&&links().length)GroveSPS.write()};
    let t=0;h.on(ids=>{if(!links().length&&!ids.includes('$prod'))return;if(ids.some(i=>/^(sp~|spr~|scand~|loc~)/.test(i)||i==='$prod')){clearTimeout(t);t=setTimeout(go,60)}});if(links().length)go()});

  window.GroveRooms={rooms,live,answers,lineOf,say,pics,snap,panelOf,typed,power,tell,waitDup,cName,canOpen,missing,size,ceiling,count,outlet,roomN,fill,pair,tick,on:()=>links().length>0,
    open(name,key,room){const q=mine(name)[0];if(window.GroveSPD)GroveSPD.go({key:key||(q&&q.p)||(links()[0]||{}).id,scout:name,room:room||''})}};
})();
