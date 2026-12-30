/* The Grove · Hired As (Dec 22, Arsh Dhillon). What each role is hired as: Principal, Supporting, Day Player (they speak: Cast) or
   Featured Extra, Background (they don't: a tag on the scene, category 'Featured Extras'). Set in Casting › Roles, read everywhere.
     CAST[k].sup / .hire 'dp'      Principal, Supporting, Day Player
     EL[id].hire 'b'               a Featured Extras role hired as Background; none = Featured Extra
     EL[id].hs                     saved under "Day Players" before Dec 22 and not sorted yet: shown to sort, its budget lines stay put
     CAST[k].hs                    a new character nobody has chosen for yet (Dec 30): listed first in Casting › Roles; counts as Principal until then
     CAST[k].nis / EL[id].nis      added in Casting, not in the script yet. The mark goes once a scene has it (grove-gone.js sync)
     CAST[k].gmv / EL[id].gmv {at} moved between Cast and Featured Extras here; Script Desk's copy is read that way until it has moved
                                   it too (grove-sdsync.js out / merge)
   Changing it moves the scenes, shots, person, contacts, release, agreement, candidates, call times and budget lines with the role. */
(function(){
  'use strict';
  const FE='Featured Extras',OLD='Day Players';const OPTS=['Principal','Supporting','Day Player','Featured Extra','Background'];const SPEAKS=new Set(OPTS.slice(0,3));
  const H=()=>window.GroveBoard&&GroveBoard.handle&&GroveBoard.handle();
  const low=x=>String(x||'').trim().toLowerCase();const bare=x=>String(x||'').replace(/\s*\(\d+\)\s*$/,'').trim();
  const list=t=>String(t||'').split(/\s*[,;\n]\s*/).map(x=>x.trim()).filter(Boolean);

  // ---------- "Day Players" as saved before Dec 22: the category is Featured Extras now; each role in it waits to be sorted
  function fold(){if(typeof ECATS==='undefined'||typeof EL==='undefined')return;const old=ECATS.find(c=>c.name===OLD),cur=ECATS.find(c=>c.name===FE);
    if(old){if(cur){cur.sdn=[...new Set((cur.sdn||[]).concat(old.sdn||[],OLD))];ECATS.splice(ECATS.indexOf(old),1)}else{old.name=FE;old.sdn=[...new Set((old.sdn||[]).concat(OLD))].filter(x=>x!==FE)}
      try{if(typeof P!=='undefined'&&P&&P.elem&&P.elem[OLD]!=null){if(P.elem[FE]==null)P.elem[FE]=P.elem[OLD];delete P.elem[OLD]}delete CATCOL[OLD]}catch(x){}}
    for(const e of Object.values(EL)){if(!e)continue;for(const l of e.links||[])if(l.cat===OLD)l.cat=FE;if(e.cat===OLD){e.cat=FE;e.hs=1}}
    if(typeof S==='undefined')return;const none=!Object.keys(EL).length;
    for(const k in S){const s=S[k];const d=s&&s.d;if(d&&d[OLD]!=null){const t=d[OLD];delete d[OLD];if(!String(d[FE]||'').trim())d[FE]=t;
        // a scene from before elements: its roles are made here, marked, and put on the scene as the page opens
        if(s.els===undefined||none)for(const n of list(t))if(!Object.values(EL).some(e=>e.cat===FE&&low(e.name)===low(n)))elFind(FE,n,true).hs=1}
      for(const f of ['dnote','qs']){const q=s&&s[f];if(q&&typeof q==='object'&&q[OLD]!=null){if(q[FE]==null)q[FE]=q[OLD];delete q[OLD]}}
      for(const t of ((typeof SCRIPTS!=='undefined'&&SCRIPTS[k])||{}).tags||[])if(t[1]===OLD)t[1]=FE}}

  // ---------- reading
  const elOf=role=>{const n=low(role),b=low(bare(role));const L=Object.values(EL).filter(e=>e&&e.cat===FE);return L.find(e=>low(e.name)===n)||L.find(e=>low(e.name)===b)||null};
  const ofCast=k=>{const c=CAST[k];if(!c)return '';return c.hire==='dp'?'Day Player':castSup(k)?'Supporting':'Principal'};
  const open=k=>!!(CAST[k]&&CAST[k].hs);
  const ofRole=role=>{const e=elOf(role);return e&&e.hs?'':e&&e.hire==='b'?'Background':'Featured Extra'};
  // a People record, or a {kind, ck, role}
  const of=p=>!p?'':p.kind==='cast'?ofCast(p.ck):p.kind==='dp'?ofRole(p.role):'';
  const scenesOf=role=>Object.keys(S).filter(k=>list((S[k].d||{})[FE]).some(x=>low(x)===low(role)));
  // the scenes where the role has a line: its name alone on a line, with words under it
  function speaks(role){const n=bare(role).toUpperCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+');if(!n)return [];const re=new RegExp('(^|\\n)[ \\t]*'+n+'[ \\t]*(\\([^)\\n]*\\)[ \\t]*)*\\n\\s*\\S');
    return scenesOf(role).filter(k=>re.test(String((SCRIPTS[k]||{}).text||'')))}
  function suggest(role){let z='';try{z=((((H().get('castcfg')||{}).d||{}).roles||{})['d:'+role]||{}).size||''}catch(x){}if(z==='Lead')return 'Principal';if(z==='Supporting')return 'Supporting';return speaks(role).length?'Day Player':'Featured Extra'}
  const toSort=()=>{try{return GrovePeople.dpRoles().filter(r=>!ofRole(r))}catch(x){return []}};
  // the performer agreement that goes with it (the media release is its own thing)
  const agreement=h=>({Principal:'Performer Agreement',Supporting:'Performer Agreement','Day Player':'Day Player Agreement','Featured Extra':'Background Agreement',Background:'Background Agreement'})[h]||'';

  // ---------- setting
  const can=()=>{const h=H();return !!h&&h.canEdit(['people'])};
  const linked=()=>typeof PROD!=='undefined'&&PROD&&PROD.sd&&PROD.sd.kind!=='fd',fd=()=>typeof PROD!=='undefined'&&PROD&&PROD.sd&&PROD.sd.kind==='fd';
  const names=(role,who)=>who?[role+' · '+who,role]:[role];
  function set(rk,v){if(!can()||!OPTS.includes(v))return;const cast=rk.startsWith('c:'),id=rk.slice(2);
    if(cast){if(!CAST[id]||ofCast(id)===v&&!open(id))return;delete CAST[id].hs;if(SPEAKS.has(v)){CAST[id].sup=v==='Supporting'?1:0;if(v==='Day Player')CAST[id].hire='dp';else delete CAST[id].hire;const p=GrovePeople.castPP(id);money(['cast:'+id,p.id],names(CAST[id].ch,GrovePeople.nameOf(p)),v)}else toExtra(id,v)}
    else{const e=elOf(id);if(!e||ofRole(id)===v)return;if(SPEAKS.has(v))toCast(id,e,v);else{delete e.hs;if(v==='Background')e.hire='b';else delete e.hire;const p=GrovePeople.dpPP(id);money([p.id],names(id,p.name),v)}}
    elMerges=null;saveSoon();render()}
  function money(ids,nm,v,to){try{if(window.GroveBB&&GroveBB.hireMove)GroveBB.hireMove(ids,nm,v,to)}catch(x){console.error(x)}}

  // a move that came with Script Desk's copy: the budget lines go with the person
  function budget(from,k,was,now,who){const h=H();setTimeout(()=>{if(H()!==h)return;if(from==='c')money(['cast:'+k,GrovePeople.castId(k)],names(was,who),'Featured Extra',{pid:GrovePeople.dpId(now),role:now});else money([GrovePeople.dpId(was)],names(was,who),'Day Player',{pid:GrovePeople.castId(k),role:now})},0)}

  // it moved, it wasn't deleted: no "Deleted" bar when the Schedule drops its old record
  const gone=id=>{const i=id.indexOf('~')+1;GroveLinks.willMove(id.slice(0,i)+encodeURIComponent(id.slice(i)).replace(/\./g,'%2E'))};

  // Cast → Featured Extras (or hired as Background)
  function toExtra(k,v){const c=CAST[k];const role=castName(c.ch);const p=GrovePeople.castPP(k),who=GrovePeople.nameOf(p);const scs=castScenes(k);const e=elFind(FE,role,true);delete e.hs;if(!scs.length)e.nis=1;if(v==='Background')e.hire='b';else delete e.hire;
    if(linked()&&c.sd){if(c.gmv)delete e.gmv;else e.gmv={at:Date.now()}}if(fd()&&c.sd)PROD.fdc=Object.assign({},PROD.fdc||{},{[GroveBoard.fdKey(c.ch)]:'dp'});
    for(const sc of scs){const s=S[sc];s.cast=(s.cast||[]).filter(x=>String(x)!==String(k));elAttach(sc,e);if(e.gmv&&s.src==='sd'&&s.sdEls&&!s.sdEls.includes(e.id))s.sdEls.push(e.id);syncD(sc)}
    const nm=e.name;for(const x of Object.values((SEQ&&SEQ.shots)||{}))if((x.cast||[]).some(y=>String(y)===String(k))){x.cast=x.cast.filter(y=>String(y)!==String(k));x.dp=[...new Set((x.dp||[]).concat(nm))]}
    const av=GrovePeople.avOf(p);if(p._new&&(who||av.length||c.agent))H().put(p.id,{t:'pp',ar:'people',w:['people','call'],d:Object.assign({kind:'cast',ck:String(k),name:who},av.length?{av:av.map(a=>Object.assign({},a))}:{},c.agent?{agent:c.agent}:{})});
    GroveSD.exPerson('c:'+k,'e:'+e.id);GroveLinks.castToDp(k,nm);gone('cast~'+k);delete CAST[k];if(String(castSel)===String(k))castSel=null;
    money(['cast:'+k,p.id],names(c.ch,who),v,{pid:GrovePeople.dpId(nm),role:nm,was:c.ch})}

  // Featured Extras → Cast
  function toCast(role,e,v){const ch=bare(e.name).toUpperCase();const p=GrovePeople.dpPP(role);let k=Object.keys(CAST).find(x=>low(CAST[x].ch)===low(ch));if(k==null){k=String(castNext(ch));CAST[k]={ch,actor:p.name||''}}
    const c=CAST[k];delete c.hs;if(!elScenes(e.id).length)c.nis=1;if(!c.actor)c.actor=p.name||'';c.sup=v==='Supporting'?1:0;if(v==='Day Player')c.hire='dp';else delete c.hire;if((e.av||[]).length&&!(c.av||[]).length)c.av=e.av;
    const scs=elScenes(e.id);const own=scs.some(sc=>S[sc].src==='sd'&&(S[sc].sdEls||[]).includes(e.id));if(own)c.sd=true;if(linked()&&own){if(e.gmv)delete c.gmv;else c.gmv={at:Date.now()}}if(fd()&&own&&PROD.fdc){PROD.fdc=Object.assign({},PROD.fdc);delete PROD.fdc[GroveBoard.fdKey(ch)]}
    for(const sc of scs){const s=S[sc];s.els=(s.els||[]).filter(x=>x!==e.id);if(s.sdEls)s.sdEls=s.sdEls.filter(x=>x!==e.id);if(!s.cast.map(String).includes(k))s.cast=s.cast.concat(+k).sort((a,b)=>a-b);syncD(sc)}
    for(const x of Object.values((SEQ&&SEQ.shots)||{}))if((x.dp||[]).some(y=>low(y)===low(role))){x.dp=x.dp.filter(y=>low(y)!==low(role));if(!(x.cast||[]).map(String).includes(k))x.cast=(x.cast||[]).concat(+k).sort((a,b)=>a-b)}
    GroveSD.exPerson('e:'+e.id,'c:'+k);GroveLinks.dpToCast(role,k);gone('el~'+e.id);delete EL[e.id];if(elSel===e.id)elSel=null;
    money([p.id],names(role,p.name),v,{pid:GrovePeople.castId(k),role:ch,was:role})}

  // a role added in Casting before the script has it (+ Role): a character of the cast list, or a Featured Extras tag, found by its name when a scene gets it
  function add(kind,name,hire){if(!can())return '';const n=bare(name);if(!n)return '';const U=n.toUpperCase();
    const k0=Object.keys(CAST).find(k=>low(CAST[k].ch)===low(U)),e0=elOf(n);if(k0!=null)return 'c:'+k0;if(e0&&(scenesOf(e0.name).length||e0.nis))return 'd:'+(GrovePeople.dpRoles().find(r=>low(r)===low(e0.name))||e0.name);
    let rk;if(kind==='Cast'){const k=String(castNext(U));CAST[k]={ch:U,actor:'',nis:1};if(hire&&SPEAKS.has(hire)){CAST[k].sup=hire==='Supporting'?1:0;if(hire==='Day Player')CAST[k].hire='dp'}else CAST[k].hs=1;rk='c:'+k}
    else{const e=elFind(FE,n,true);e.nis=1;delete e.hs;rk='d:'+e.name}
    elMerges=null;saveSoon();return rk}

  /* Script Desk's copy, read with the moves made here that it hasn't taken in yet. A move made there after ours wins. */
  function applyMoves(o){const key=x=>String(x||'').toUpperCase().replace(/\s*\(.*?\)\s*/g,'').trim();const isFE=c=>/^(day players?|featured extras?)$/i.test(String(c||'').trim());
    const C=new Map(),F=new Map();for(const k in CAST)if(CAST[k].gmv)C.set(key(CAST[k].ch),CAST[k]);for(const id in EL)if(EL[id].gmv&&EL[id].cat===FE)F.set(key(EL[id].name),EL[id]);if(!C.size&&!F.size)return o;
    for(const r of o.ren||[]){if(!r||!r.tc||r.tc===r.c)continue;const n=key(r.to);const c=C.get(n),f=F.get(n);if(c&&isFE(r.tc)&&(r.at||0)>c.gmv.at){delete c.gmv;C.delete(n)}if(f&&r.tc==='cast'&&(r.at||0)>f.gmv.at){delete f.gmv;F.delete(n)}}
    const inF=new Set(),inC=new Set();for(const x of o.scenes||[]){for(const n of x.cast||[])inC.add(key(n));for(const [c,L] of x.bd||[])if(isFE(c))for(const n of L||[])inF.add(key(n))}
    for(const [n,c] of [...C])if(!inF.has(n)){delete c.gmv;C.delete(n)}for(const [n,e] of [...F])if(!inC.has(n)){delete e.gmv;F.delete(n)}if(!C.size&&!F.size)return o;
    return Object.assign({},o,{scenes:(o.scenes||[]).map(x=>{const cast=(x.cast||[]).slice(),bd=(x.bd||[]).map(([c,L])=>[c,(L||[]).slice()]);const up=[],dn=[];
      for(const b of bd)if(isFE(b[0]))b[1]=b[1].filter(n=>C.has(key(n))?(up.push(n),false):true);const keep=cast.filter(n=>F.has(key(n))?(dn.push(F.get(key(n)).name),false):true);
      for(const n of up)if(!keep.some(y=>key(y)===key(n)))keep.push(n);if(dn.length){const b=bd.find(z=>isFE(z[0]));if(b)b[1].push(...dn);else bd.push([FE,dn])}return Object.assign({},x,{cast:keep,bd:bd.filter(b=>b[1].length)})})})}
  // what goes back to Script Desk: the characters moved here
  function movesOut(){const out=[];for(const k in CAST)if(CAST[k].gmv)out.push({c:FE,tc:'cast',from:CAST[k].ch,to:CAST[k].ch,at:CAST[k].gmv.at||0});for(const id in EL)if(EL[id].gmv)out.push({c:'cast',tc:FE,from:EL[id].name,to:EL[id].name,at:EL[id].gmv.at||0});return out}

  window.GroveHire={OPTS,FE,open,add,fold,of,ofCast,ofRole,elOf,speaks,suggest,toSort,agreement,set,applyMoves,movesOut,budget,can};
})();
