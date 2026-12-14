/* The Grove · keeping a production in step with its linked Script Desk script.
   Script Desk keeps a ready-made copy of each script in the person's account (l_<id>, in pieces), and also writes it
   into every production linked to that script as the record `sdsrc` {h, id, o} (h = fingerprint of the copy).
   Whenever that copy differs from what the production last took in (`link.applied`), merge() brings the Schedule's
   scenes, cast and elements in line with it — adding, changing AND removing:
     - scenes: Script Desk fields are replaced; a scene cut from the script is removed if it was never placed on a day
       or shot; otherwise it stays, marked "Cut in Script Desk" until someone removes or keeps it.
     - cast: each scene's cast is replaced; a cast member Script Desk no longer tags anywhere is removed
       (e.g. re-tagged as a Day Player — their actor carries over to the Day Player's notes).
     - elements (every category, Day Players included): what Script Desk attached to a scene and no longer tags comes
       off; an element left in no scene is removed. Re-categorized (Props → Set dressing) carries its details over.
       Elements added by hand on a breakdown sheet are never touched.
   IDs for anything created from Script Desk are worked out from the script itself, so two teammates taking in the
   same update at once produce the same records. */
(function(){
  'use strict';
  // FNV-1a, 32-bit, as text. Script Desk computes the same over the same text.
  function hash(str){let h=0x811c9dc5;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)}return (h>>>0).toString(36)+'.'+str.length.toString(36)}

  // the person's own copy of a Script Desk script: {str, o, up}
  async function fetchLink(id){const col=CFAccount.collection('scriptdesk');if(!col)throw {code:'auth/required'};
    const lm=await col.doc('l_'+id).get();if(!lm.exists)throw {code:'not-found'};const m=lm.data();let j='';
    for(let k=0;k<(m.n||0);k++){const c=await col.doc('l_'+id+'_'+k).get();j+=c.data().json}
    return {str:j,o:JSON.parse(j),up:m.updated||0}}
  // tell Script Desk which productions this script feeds (kept in the person's own Script Desk storage)
  function feeds(id,pid,on){const col=CFAccount.collection('scriptdesk');if(!col||!id)return;
    return col.doc('g_'+id).set({kind:'g',p:{[pid]:on?true:firebase.firestore.FieldValue.delete()}},{merge:true}).catch(()=>{})}

  const cat=c=>DEPTS.includes(c)?c:'Production notes';
  const castKey=nm=>String(nm).toUpperCase().replace(/\s*\(.*?\)\s*/g,'').trim();
  // find, or create with an id worked out from its category and name
  function sdEl(c,name){name=String(name).trim();if(!name)return null;let e=elFind(c,name,false);if(e)return e;
    const C=ECATS.find(x=>x.name===c)||{};const id='sd'+hash(c+'|'+name.toLowerCase()).replace('.','_');
    if(EL[id])return EL[id];
    return EL[id]={id,cat:c,name:name[0].toUpperCase()+name.slice(1),num:C.auto?Math.max(0,...Object.values(EL).filter(x=>x.cat===c).map(x=>x.num||0))+1:null,lock:false,f:{},links:[],cont:{},rej:{},qty:1,sd:true}}
  const onDay=k=>{for(const d in BOARD)if((BOARD[d]||[]).some(r=>r.t==='STRIP'&&String(r.sc)===String(k)))return +d;return 0};
  const hasShots=k=>Object.values((SEQ&&SEQ.shots)||{}).some(x=>String(x.sc)===String(k));
  const list=a=>a.length>6?a.slice(0,6).join(', ')+' and '+(a.length-6)+' more':a.join(', ');

  function merge(o,lbl){lbl=lbl||'Script Desk';const out={notes:[],removed:false};const added=[],upd=[],cut=[],held=[],castGone=[],moved=[],elGone=[];
    const names={};for(const k in CAST)names[castKey(CAST[k].ch)]=+k;
    const nextId=()=>Object.keys(CAST).length?Math.max(...Object.keys(CAST).map(Number))+1:1;
    const seen=new Set(),off=new Set(),fresh=new Set();
    for(const x of o.scenes||[]){const n=String(x.num||'').trim().toUpperCase();if(!n)continue;seen.add(n);
      const ie=((x.ie||'INT').replace(/\./g,'').replace(/\s/g,'')||'INT').replace('EXT/INT','INT/EXT');
      const cast=[...new Set((x.cast||[]).map(nm=>{const k=castKey(nm);if(!k)return null;if(!names[k]){const id=nextId();CAST[id]={ch:k,actor:''};names[k]=id}CAST[names[k]].sd=true;return names[k]}).filter(Boolean))].sort((a,b)=>a-b);
      const pgS=String(x.pg||'').trim(),pgE=String(x.pgEnd||'').trim();
      const base={pg:pgS?(pgE&&pgE!==pgS?pgS+'-'+pgE:pgS):(S[n]?S[n].pg:''),src:'sd',ie,dn:String(x.tod||'DAY').toUpperCase(),set:String(x.loc||'').toUpperCase(),syn:x.syn||'',e8:parsePages(String(x.pages||''))||1,cast};
      let s=S[n],prev=[];
      if(s){prev=s.sdEls||(s.src==='sd'?(s.els||[]).slice():[]);const was=JSON.stringify([s.pg,s.ie,s.dn,s.set,s.syn,s.e8,s.cast]);
        Object.assign(s,base);delete s.cut;if(was!==JSON.stringify([s.pg,s.ie,s.dn,s.set,s.syn,s.e8,s.cast]))upd.push(n)}
      else{s=S[n]=mk(Object.assign(base,{loc:'',d:{}}));BONE.push(n);added.push(n)}
      // special scenes / safety flags: Script Desk's list as sent (theirs from now on); tags made in The Grove that
      // Script Desk hasn't taken in yet stay (src 'g', see grove-special.js)
      if(Array.isArray(x.risk)||Array.isArray(x.safe)){const gone=new Set(s.ssx||[]);const sdIds=new Set();
        for(const f of ['risk','safe']){const sdL=(x[f]||[]).map(t=>Object.assign({},t,{src:'sd'}));sdL.forEach(t=>sdIds.add(t.id));const pend=(s[f]||[]).filter(t=>t.src==='g');const out=[];
          for(const t of sdL){if(gone.has(t.id))continue;const p=pend.find(y=>y.id===t.id);out.push(p&&(p.ed||0)>(t.gEd||0)?p:t)}
          for(const p of pend)if(!sdL.some(t=>t.id===p.id))out.push(p);
          const was=JSON.stringify(s[f]||[]);if(out.length)s[f]=out;else delete s[f];if(was!==JSON.stringify(s[f]||[])&&!upd.includes(n)&&!added.includes(n))upd.push(n)}
        if(s.ssx){s.ssx=s.ssx.filter(id=>sdIds.has(id));if(!s.ssx.length)delete s.ssx}}
      // what Script Desk tags in this scene now, with each element's linked elements
      const now=[];const take=e=>{if(e&&!now.includes(e.id)){now.push(e.id);fresh.add(e.id)}return e};
      for(const [c,items] of (x.bd||[]))for(const it of (items||[])){const e=take(sdEl(cat(c),it));if(e)for(const l of e.links||[])take(sdEl(l.cat,l.name))}
      const before=(s.els||[]).join('|');
      s.els=(s.els||[]).filter(id=>!prev.includes(id)||now.includes(id));for(const id of now)if(!s.els.includes(id))s.els.push(id);
      for(const id of prev)if(!now.includes(id))off.add(id);s.sdEls=now;syncD(n);
      if(before!==s.els.join('|')&&!upd.includes(n)&&!added.includes(n))upd.push(n);
      SCRIPTS[n]={brk:x.pgBreaks||null,text:x.text||'',tags:(x.bd||[]).flatMap(([c,items])=>(items||[]).map(it=>[it,cat(c)]))};if((x.cl||[]).length)SCRIPTS[n].cl=x.cl}
    // scenes no longer in the script
    for(const k of Object.keys(S)){const s=S[k];if(s.src!=='sd'||seen.has(String(k).toUpperCase())||s.cut)continue;
      if(!onDay(k)&&!hasShots(k)){for(const id of s.sdEls||s.els||[])off.add(id);removeScene(k);cut.push(k)}else{s.cut=true;held.push(k)}}
    tidy(off,fresh,castGone,moved,elGone);
    for(const k in SUGC)delete SUGC[k];elMerges=null;
    if(added.length)out.notes.push(lbl+': new scene'+(added.length>1?'s ':' ')+list(added));
    if(upd.length)out.notes.push(lbl+': scene'+(upd.length>1?'s ':' ')+list(upd)+' updated');
    if(cut.length)out.notes.push(lbl+': scene'+(cut.length>1?'s ':' ')+list(cut)+' cut');
    if(held.length)out.notes.push(lbl+': scene'+(held.length>1?'s ':' ')+list(held)+' cut, still on the schedule');
    if(moved.length)out.notes.push(lbl+': moved '+list(moved));
    if(castGone.length)out.notes.push(lbl+': cast removed: '+list(castGone));
    if(elGone.length)out.notes.push(lbl+': elements removed: '+list(elGone));
    out.removed=!!(cut.length||castGone.length||moved.length||elGone.length);return out}

  // cast and elements Script Desk no longer tags anywhere. off = elements that just came off scenes,
  // fresh = elements Script Desk tags now (a re-categorized element hands its details to its new self)
  function tidy(off,fresh,castGone,moved,elGone){
    const used=new Set();for(const k in S)for(const c of S[k].cast||[])used.add(String(c));
    for(const k of Object.keys(CAST)){const c=CAST[k];if(!c.sd||used.has(String(k)))continue;
      const dp=Object.values(EL).find(e=>e.cat==='Day Players'&&castKey(e.name)===castKey(c.ch));
      if(dp){const t=[c.actor&&'Actor: '+c.actor,c.agent&&'Agent: '+c.agent].filter(Boolean).join(' · ');if(t&&!String(dp.notes||'').includes(t))dp.notes=(dp.notes?dp.notes+'\n':'')+t;
        if(c.av&&c.av.length&&!(dp.av&&dp.av.length))dp.av=c.av;moved.push(c.ch+' to Day Players')}
      else castGone.push(c.ch);
      delete CAST[k];if(String(castSel)===String(k))castSel=null}
    // elements left in no scene
    for(const id of off){const e=EL[id];if(!e||elScenes(id).length)continue;
      const to=[...fresh].map(x=>EL[x]).find(t=>t&&t.id!==id&&t.cat!==e.cat&&t.name.toLowerCase()===e.name.toLowerCase());
      if(to){if((to.qty||1)===1&&(e.qty||1)>1)to.qty=e.qty;to.f=Object.assign({},e.f||{},to.f||{});to.cont=Object.assign({},e.cont||{},to.cont||{});
        if(e.notes&&!to.notes)to.notes=e.notes;if(e.av&&e.av.length&&!(to.av&&to.av.length))to.av=e.av;if((e.links||[]).length&&!(to.links||[]).length)to.links=e.links;
        if(e.cat!=='Day Players')moved.push(e.name+' to '+to.cat)}
      else elGone.push(e.name);
      delete EL[id];if(elSel===id)elSel=null}
  }

  // take a scene out of the production entirely (schedule, boneyard, script, its shots)
  function removeScene(k){k=String(k);for(const d in BOARD){const L=BOARD[d]||[];for(let i=L.length-1;i>=0;i--)if(L[i].t==='STRIP'&&String(L[i].sc)===k)L.splice(i,1)}
    for(let i=BONE.length-1;i>=0;i--)if(String(BONE[i])===k)BONE.splice(i,1);
    for(const id in (SEQ&&SEQ.shots)||{})if(String(SEQ.shots[id].sc)===k)delete SEQ.shots[id];
    delete S[k];delete SCRIPTS[k];if(String(selSc)===k)selSc=null;MSEL.splice(0,MSEL.length,...MSEL.filter(x=>String(x)!==k))}

  // ---- a scene cut in Script Desk that was already scheduled or shot: remove it, or keep it as entered by hand
  const cutLbl=()=>typeof PROD!=='undefined'&&PROD&&PROD.sd&&PROD.sd.kind==='fd'?'Cut from the new draft':'Cut in Script Desk';
  function cutRemove(k){const s=S[k];const off=new Set(s?(s.sdEls||s.els||[]):[]);removeScene(k);const n=[[],[],[]];tidy(off,new Set(),...n);elMerges=null;render();saveSoon()}
  function cutKeep(k){const s=S[k];if(!s)return;delete s.cut;s.src='hand';delete s.sdEls;render();saveSoon()}
  {const _sr=stripRow;stripRow=function(r,d,f,i){const h=_sr(r,d,f,i);const s=S[r.sc];return s&&s.cut?h.replace('<div class="set">','<div class="set"><span class="cutmk">'+cutLbl()+'</span>'):h}}
  {const _rp=renderPanel;renderPanel=function(E){_rp(E);const s=selSc&&S[selSc];if(!s||!s.cut||selB||selDay)return;const pp=document.getElementById('pp');const hd=pp&&pp.querySelector('.phd');if(!hd)return;
    const K=String(selSc).replace(/'/g,"\\'");const sh=hasShots(selSc);const box=document.createElement('div');box.className='sec cutsec';
    box.innerHTML=`<b>${cutLbl()}</b><div class="cutb"><button class="btn danger" onclick="GroveSD.cutRemove('${K}')">${sh?'Remove scene and its shots':'Remove scene'}</button><button class="btn" onclick="GroveSD.cutKeep('${K}')">Keep</button></div>`;hd.after(box)}}
  // ---- cast members can be deleted here unless Script Desk tags them (then they're untagged in Script Desk)
  function delCast(k){for(const sc in S){const s=S[sc];if((s.cast||[]).includes(+k))s.cast=s.cast.filter(x=>x!==+k)}delete CAST[k];castSel=null;render()}
  const fdOn=()=>typeof PROD!=='undefined'&&PROD&&PROD.sd&&PROD.sd.kind==='fd';
  {const _cp=castPanel;castPanel=function(){const h=_cp();const k=castSel;if(!h||!CAST[k])return h;
    if(fdOn()&&CAST[k].sd)return h+`<div class="sec"><b>From the imported script</b><div class="cutb"><button class="btn sm" onclick="GroveBoard.castAs('${k}','dp')">Make Day Player</button><button class="btn sm" onclick="if(this.dataset.ok){GroveBoard.castAs('${k}','x')}else{this.dataset.ok=1;this.textContent='Confirm: not a character'}">Not a character</button></div></div>`;
    if(castScenes(k).some(sc=>S[sc].src==='sd'))return h;
    return h+`<div class="sec"><button class="btn sm danger" onclick="if(this.dataset.ok){GroveSD.delCast('${k}')}else{this.dataset.ok=1;this.textContent='Confirm: remove from every scene'}">Delete cast member</button></div>`}}
  {const st=document.createElement('style');st.textContent=`.cutmk{display:inline-block;background:#111;color:#fff;font-size:9.5px;font-weight:700;letter-spacing:.4px;text-transform:uppercase;padding:1px 5px;border-radius:3px;margin-right:6px;vertical-align:1px}
    .cutsec{background:#fff4ec;border-left:4px solid #bd5103}.cutb{display:flex;gap:8px;margin-top:8px}`;document.head.appendChild(st)}

  // a Day Player made from imported cast can go back to Cast
  {const _ep=elPanel;elPanel=function(){const h=_ep();const e=EL[elSel];if(!h||!e||e.cat!=='Day Players'||!fdOn())return h;
    const key=GroveBoard.fdKey(e.name);if(((PROD.fdc||{})[key])!=='dp')return h;
    return h+`<div class="sec"><button class="btn sm" onclick="GroveBoard.castAs('${key.replace(/'/g,"\\'")}',null)">Move back to Cast</button></div>`}}
  window.GroveSD={hash,fetchLink,feeds,merge,removeScene,cutRemove,cutKeep,delCast};
})();
