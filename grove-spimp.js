/* The Grove · Shot Plot setups → Light IDs, fixture rows and shots (Part 5, agreed Dec 4; built Dec 11).
   Shot Plot writes each linked plan's setups into the production (sp~<key>, see grove-spdia.js); since shotplot-v15 every
   setup also carries lt (its lights), sx (its shots: id, num, d, sz, mv) and tn (turnaround).
   - First import only when asked: Lighting Plan › "Import From Shot Plot". Each setup becomes a Light ID (a new letter,
     or one it was built for / named after, or any Light ID picked in the list), its lights become the fixture rows, its
     shots go on that Light ID (missing shots are added to the Shot List). After that the plan is LIVE.
   - Live: a later change in Shot Plot applies by itself, except when it touches a shot already in a day's shooting order,
     or fixture rows edited here since: those wait as one card per Light ID with Accept · Deny · Ignore · Review Shot Plot.
     New setups come in as new Light IDs. A setup removed in Shot Plot always waits (Accept takes the Light ID out).
     Nothing stays marked once decided.
   - Picking a diagram (grove-spdia.js) never changes fixture rows; rows come only from here. Images are never attached
     unless ticked in the import.
   SEQ.spl[key] = {on, at, out:[setup ids left out]}.  SEQ.key[L].sp = {key, su, name, sc, rf, gf, shs, ign}
     rf = Shot Plot's fixtures last taken or seen · gf = this Light ID's rows right after they were taken (null = rows
     made here, never replaced without a card) · shs = Shot Plot's shots last taken or seen ("SC|SH"). */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const canEdit=()=>{const h=H();return !h||h.canEdit(['seq'])};
  const SPD=()=>window.GroveSPD;
  const links=()=>SPD()?SPD().links():[];
  const idx=k=>SPD()?SPD().idx(k):null;
  const spl=()=>SEQ.spl||(SEQ.spl={});
  const hash=s=>{let h=0x811c9dc5;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return (h>>>0).toString(36)};
  const U=v=>String(v==null?'':v).trim().toUpperCase();

  // ---- Shot Plot → The Grove vocabulary
  const SIZE={EWS:'EWS',WS:'Wide',FS:'Full Shot',MWS:'MW',MS:'Medium',MCU:'MCU',CU:'CU',ECU:'ECU',Insert:'Insert',OTS:'OTS','2-Shot':'Two Shot',POV:'POV'};
  const MOVE={Static:'Static',Pan:'Pan',Tilt:'Tilt','Push in':'Push In','Pull out':'Pull Out','Dolly / track':'Tracking',Arc:'Arc','Whip pan':'Whip Pan','Pan left':'Pan','Pan right':'Pan','Tilt up':'Tilt','Tilt down':'Tilt','Crane / jib':'Crane Up','Zoom in':'Zoom In','Zoom out':'Zoom Out',Zoom:'Zoom In',Handheld:'Handheld Float'};
  const hasLt=su=>Array.isArray(su.lt);
  function rowsOf(su){const out=[];for(const l of su.lt||[]){
      const dim=[l.int!=null&&l.int!==100?Math.round(l.int)+'%':'',l.k?l.k+'K':''].filter(Boolean).join(' · ');
      const r={role:l.role?[l.role]:[],fix:[{n:l.n,q:1}],grip:l.mod?[l.mod]:[],gel:l.gel?[l.gel]:[],dim,mount:l.mt||'',pwr:''};
      const same=out.find(o=>JSON.stringify([o.role,o.fix[0].n,o.grip,o.gel,o.dim,o.mount])===JSON.stringify([r.role,r.fix[0].n,r.grip,r.gel,r.dim,r.mount]));
      if(same)same.fix[0].q++;else out.push(r)}
    return out}
  const empty=r=>!r||(!(r.role||[]).length&&!(r.fix||[]).length&&!(r.grip||[]).length&&!(r.gel||[]).length&&!r.dim&&!r.mount);
  const norm=rows=>(rows||[]).filter(r=>!empty(r)).map(r=>[r.role||[],(r.fix||[]).map(f=>[f.n,+f.q||1]),r.grip||[],r.gel||[],r.dim||'',r.mount||'']);
  const tHash=su=>hash(JSON.stringify(norm(rowsOf(su)))+'|'+!!su.tn);
  const gHash=k=>hash(JSON.stringify(norm(k.rows))+'|'+!!k.turn);
  const handRows=k=>norm(k.rows).length>0;
  const drawn=su=>norm(rowsOf(su)).length>0;// Shot Plot has at least one light in this setup
  const fixSum=rows=>{const n=norm(rows);return n.length?n.map(r=>r[1].map(([f,q])=>`${f} ×${q}`).join(', ')).filter(Boolean).join(' · ')||n.length+' row'+(n.length===1?'':'s'):'No fixtures'};

  // ---- scenes and shots
  const gScene=num=>{const w=U(num);return Object.keys(S).find(k=>U(k)===w)||null};
  function shotKeys(sc,su){const g=gScene(sc.num);const list=(su.sx||[]).length?su.sx:(su.shots||[]).map(n=>({num:n}));
    return list.map(s=>{let n=U(s.num);const w=U(sc.num);const wb=g&&typeof scBase==='function'?U(scBase(g)):w.replace(/ PT \d+$/,'');let sh=n.startsWith(w)&&n.length>w.length?n.slice(w.length):n.startsWith(wb)&&n.length>wb.length?n.slice(wb.length):n;return {k:(g||w)+'|'+sh,sc:g,sh,s}})}
  const findShot=(sc,sh)=>sc?Object.values(SEQ.shots).find(x=>String(x.sc)===String(sc)&&U(x.sh)===sh)||null:null;
  const days=x=>typeof seqSched==='function'?seqSched(x.id):[];
  // days a PERSON put the shot in the order. Since Dec 18 the Schedule fills the orders by itself (row.au), and a shot that is only
  // where the Schedule put it isn't a decision of anyone's, so it never holds up a live change. A day already being shot always counts.
  const begun=d=>{const h=H(),r=h&&h.get('live~'+d);return !!(r&&r.d&&Object.keys(r.d.st||{}).length)};
  const held=x=>Object.keys(SEQ.days||{}).filter(d=>(SEQ.days[d].rows||[]).some(r=>r.t==='SHOT'&&r.id===x.id&&(!r.au||begun(d)))).map(Number).sort((a,b)=>a-b);
  const dayTxt=ds=>ds.length?(ds.length>1?'Days ':'Day ')+ds.join(', '):'';
  function newShot(L,key,suId,o){const sp=o.s||{};const id='p'+hash(key+'~'+suId+'~'+(sp.id||o.k));
    if(SEQ.shots[id])return SEQ.shots[id];
    const x=SEQ.shots[id]={id,spx:sp.id||undefined,sc:String(o.sc),sh:o.sh||seqNextShot(o.sc),type:SIZE[sp.sz]?[SIZE[sp.sz]]:[],lens:'',rig:'',mv:String(sp.mv||'').split(' + ').map(m=>MOVE[m]).filter(Boolean),light:L,act:sp.d||'',cast:[],dn:[],blk:null,reh:null,tk:null,reset:'Normal',ov:null,notes:''};return x}

  function libAdd(rows,su){const lb=SEQ.lib||(SEQ.lib=lpLibDefault());lb.fix=lb.fix||{};
    for(const l of su.lt||[])if(l.n&&!(l.n in lb.fix))lb.fix[l.n]=+l.w||0;
    for(const r of rows){for(const k of ['role','grip','gel'])for(const v of r[k]||[])if(v&&!(lb[k]=lb[k]||[]).includes(v))lb[k].push(v)}}
  // new rows keep the power source of the row they replace (same fixture)
  function setRows(k,su){const old=(k.rows||[]).slice();const rows=rowsOf(su);
    for(const r of rows){const i=old.findIndex(o=>o.pwr&&(o.fix||[]).some(f=>f.n===r.fix[0].n));if(i>=0){r.pwr=old[i].pwr;old.splice(i,1)}}
    libAdd(rows,su);k.rows=rows.length?rows:[{role:[],fix:[],grip:[],gel:[],dim:'',mount:'',pwr:''}];k.turn=!!su.tn;k.sp.rf=tHash(su);k.sp.gf=gHash(k)}

  // ---- where each setup is now
  function setups(key){const ix=idx(key);if(!ix)return [];const out=[];for(const sc of ix.scenes)for(const su of sc.setups)out.push({key,sc,su});return out}
  const linkedL=(key,suId)=>Object.keys(SEQ.key).find(L=>{const s=SEQ.key[L].sp;return s&&s.key===key&&s.su===suId})||null;
  function nextLetters(n,taken){const used=new Set(Object.keys(SEQ.key).concat(taken||[]));const out=[];for(let i=0;i<26*27&&out.length<n;i++){const l=i<26?String.fromCharCode(65+i):String.fromCharCode(64+Math.floor(i/26))+String.fromCharCode(65+i%26);if(!used.has(l)){out.push(l);used.add(l)}}return out}
  // the Light ID a setup belongs with before anyone picks: one it was built for, one it's named after, else a new one
  function guessL(su){const h=H();const g=su.g;if(g&&h&&g.pid===h.id&&g.L&&SEQ.key[g.L]&&!SEQ.key[g.L].sp)return g.L;
    const m=String(su.name||'').match(/^Light ID ([A-Z]{1,2})$/i);if(m&&SEQ.key[U(m[1])]&&!SEQ.key[U(m[1])].sp)return U(m[1]);return null}

  // ---- what a linked Light ID still has to take from Shot Plot. live = applied now; wait = needs a decision
  function diff(L){const k=SEQ.key[L];const sp=k&&k.sp;if(!sp)return null;const ix=idx(sp.key);if(!ix)return null;let f=null;
    for(const sc of ix.scenes)for(const su of sc.setups)if(su.id===sp.su)f={sc,su};
    if(!f)return {L,gone:true,wait:[{t:'gone'}],live:[]};
    const {sc,su}=f;const live=[],wait=[];const seqd=Object.values(SEQ.shots).filter(x=>x.light===L&&held(x).length);
    if(hasLt(su)&&tHash(su)!==sp.rf){const hand=sp.gf==null?handRows(k):gHash(k)!==sp.gf;
      const wipe=handRows(k)&&!drawn(su);if(hand||seqd.length||wipe)wait.push({t:'rows',su,hand,seqd,wipe});else live.push({t:'rows',su})}
    const now=shotKeys(sc,su),seen=new Set(sp.shs||[]),tk=new Set(now.map(o=>o.k));
    /* a shot relettered in Shot Plot (P10): the same shot, matched by Shot Plot's own id (spx), or the one shot that left this
       setup when exactly one arrived, takes the new letter and keeps everything typed here (lens, takes, boards, its day) */
    const sids=new Set((su.sx||[]).map(s=>s.id)),mineX=x=>!!x&&x.spk===sp.key&&sids.has(x.spx);const gone0=[...seen].filter(kk=>!tk.has(kk)),new0=now.filter(o=>!seen.has(o.k)&&o.sc);const ren=new Set(),renK=new Set();
    for(const o of new0){const sid=o.s&&o.s.id;let x=sid?Object.values(SEQ.shots).find(z=>z.spx===sid&&String(z.sc)===String(o.sc)):null;let old=x?String(x.sc)+'|'+U(x.sh):null;
      if(!x&&gone0.length===1&&new0.length===1){const [s1,s2]=gone0[0].split('|');const y=findShot(s1,s2);if(y&&y.light===L&&String(y.sc)===String(o.sc)){x=y;old=gone0[0]}}
      if(!x||U(x.sh)===o.sh||mineX(x))continue;const taken=Object.values(SEQ.shots).some(z=>z!==x&&String(z.sc)===String(o.sc)&&U(z.sh)===o.sh);
      live.push({t:'ren',k:o.k,old,x,sh:taken?null:o.sh,sid});ren.add(old);renK.add(o.k)}
    for(const kk of seen){if(tk.has(kk)||ren.has(kk))continue;const [s1,s2]=kk.split('|');const x=findShot(s1,s2);
      if(!x||x.light!==L||mineX(x))live.push({t:'seen',k:kk,drop:true});else if(held(x).length)wait.push({t:'off',k:kk,x});else live.push({t:'off',k:kk,x})}
    for(const o of now){if(seen.has(o.k)||renK.has(o.k))continue;if(!o.sc){live.push({t:'seen',k:o.k});continue}const x=o.s&&o.s.id&&Object.values(SEQ.shots).find(z=>z.spk===sp.key&&z.spx===o.s.id)||findShot(o.sc,o.sh);
      if(!x)live.push({t:'new',k:o.k,o});else if(x.light===L)live.push({t:'seen',k:o.k});else if(held(x).length)wait.push({t:'on',k:o.k,x,from:x.light});else live.push({t:'on',k:o.k,x})}
    return {L,sc,su,live,wait}}
  function apply(L,ops,su){const k=SEQ.key[L];const sp=k.sp;const shs=new Set(sp.shs||[]);
    for(const op of ops){
      if(op.t==='rows')setRows(k,su);
      else if(op.t==='seen'){op.drop?shs.delete(op.k):shs.add(op.k)}
      else if(op.t==='off'){if(op.x.light===L){if(window.lpGiveBack)lpGiveBack(op.x);op.x.light=''}shs.delete(op.k)}
      else if(op.t==='on'){op.x.light=L;shs.add(op.k)}
      else if(op.t==='ren'){if(op.sh)op.x.sh=op.sh;if(op.sid)op.x.spx=op.sid;op.x.light=L;shs.delete(op.old);shs.add(op.k)}
      else if(op.t==='new'){newShot(L,sp.key,sp.su,op.o).light=L;shs.add(op.k)}}
    sp.shs=[...shs]}
  // Deny: Shot Plot's state counts as seen; nothing here changes
  function seeOnly(L,ops){const k=SEQ.key[L];const sp=k.sp;const shs=new Set(sp.shs||[]);
    for(const op of ops){if(op.t==='rows')sp.rf=tHash(op.su);else if(op.t==='off')shs.delete(op.k);else if(op.t==='on')shs.add(op.k);else if(op.t==='ren'){shs.delete(op.old);shs.add(op.k)}}sp.shs=[...shs]}

  // ---- live, run after every draw (only for people who can edit the Sequencer)
  let busy=false;
  function sync(){if(busy||!canEdit()||typeof SEQ==='undefined'||!SEQ||!SEQ.key)return false;busy=true;let did=false;const h=H();const notes=[];
    try{const L0=links();const lk=new Set(L0.map(l=>l.id));
      // a plan unlinked in Settings: everything stays, nothing updates any more
      for(const key of Object.keys(SEQ.spl||{}))if(!lk.has(key)){delete SEQ.spl[key];did=true}
      for(const L of Object.keys(SEQ.key)){const s=SEQ.key[L].sp;if(s&&!lk.has(s.key)){delete SEQ.key[L].sp;did=true}}
      for(const l of L0){const st=(SEQ.spl||{})[l.id];if(!st||!st.on||!idx(l.id))continue;
        // new setups come in as new Light IDs
        for(const {sc,su} of setups(l.id)){if((st.out||[]).includes(su.id)||linkedL(l.id,su.id)||!gScene(sc.num)||!hasLt(su))continue;
          if(su.g&&su.g.s&&su.g.pid===h.id&&!guessL(su))continue;/* sent from the Shot List: its shots have no Light ID, or the Light ID is gone here */
          const L=guessL(su)||nextLetters(1)[0];const isNew=!SEQ.key[L];
          if(isNew)SEQ.key[L]={nat:!(su.lt||[]).length,turn:!!su.tn,note:'',rows:[]};
          const mine=su.g&&su.g.s&&!isNew;SEQ.key[L].sp={key:l.id,su:su.id,name:su.name,sc:String(sc.num),rf:mine?tHash(su):null,gf:isNew?'':null,shs:mine?shotKeys(sc,su).filter(o=>{const x=findShot(o.sc,o.sh);return x&&x.light===L}).map(o=>o.k):[]};
          if(isNew)setRows(SEQ.key[L],su);did=true;notes.push(`Light ID ${L} added from Shot Plot (Sc ${sc.num} · ${su.name})`)}
        for(const L of Object.keys(SEQ.key)){const s=SEQ.key[L].sp;if(!s||s.key!==l.id)continue;const d=diff(L);if(!d||!d.live.length)continue;
          apply(L,d.live,d.su);if(d.su)s.name=d.su.name;did=true;
          const n=d.live.filter(o=>o.t!=='seen').length;if(n)notes.push(`Light ID ${L} updated from Shot Plot (${s.name})`)}}
    }catch(e){console.warn('shot plot import',e)}finally{busy=false}
    if(did&&h){notes.forEach(t=>h.note('seq',t))}return did}

  // ---- waiting cards
  const nm=x=>esc(shotNm(x));
  function pending(){const out=[];if(typeof SEQ==='undefined'||!SEQ||!SEQ.key)return out;
    for(const L of Object.keys(SEQ.key)){const s=SEQ.key[L].sp;if(!s||!(SEQ.spl||{})[s.key])continue;const d=diff(L);if(d&&d.wait.length)out.push(Object.assign(d,{ign:!!s.ign}))}return out}
  function card(d){const s=SEQ.key[d.L].sp;const ed=canEdit();const ix=idx(s.key);const by=ix&&ix.by?ix.by:'';
    const title=`Sc ${esc(s.sc)} · ${esc(d.su?d.su.name:s.name)} → Light ID ${esc(d.L)}`;let rows;
    if(d.gone)rows=[['LIGHTING PLAN',[`Removed in Shot Plot. Accept takes Light ID ${esc(d.L)} out and its shots off it; Deny keeps it here, no longer linked.`]]];
    else{const lp=[],sq=[];
      for(const o of d.wait){
        if(o.t==='rows')lp.push(`<div><b>Fixtures</b> ${esc(fixSum(SEQ.key[d.L].rows))} <b class="hot">→</b> ${esc(fixSum(rowsOf(o.su)))}${o.su.tn!==!!SEQ.key[d.L].turn?(o.su.tn?' · turnaround':' · not a turnaround'):''}</div><div>${o.wipe?`Accept empties Light ID ${esc(d.L)}.`:''}${o.hand?' Rows edited here since they came from Shot Plot.':o.seqd.length?' Its shots are in a shooting order: '+esc([...new Set(o.seqd.map(x=>dayTxt(held(x))))].join(', '))+'.':''}</div>`);
        else if(o.t==='on')sq.push(`<div><b>${nm(o.x)}</b> moves onto Light ID ${esc(d.L)}${o.from?` from ${esc(o.from)}`:''} · ${esc(dayTxt(held(o.x)))}</div>`);
        else if(o.t==='off')sq.push(`<div><b>${nm(o.x)}</b> comes off Light ID ${esc(d.L)} · ${esc(dayTxt(held(o.x)))}</div>`)}
      rows=[['LIGHTING PLAN',lp],['SEQUENCER',sq]]}
    const L=esc(d.L);
    return GroveChange.card({cls:'spi-gc',src:d.gone?'SHOT PLOT · SETUP REMOVED':'SHOT PLOT · SETUP CHANGED',who:[by,ix&&ix.up?GroveChange.when(ix.up):''].filter(Boolean).join(', '),title,rows,
      btns:ed?[{l:'Accept',p:1,on:`spiDo('${L}','a')`},{l:'Deny',on:`spiDo('${L}','d')`},d.ign?null:{l:'Ignore',on:`spiDo('${L}','i')`},d.gone?null:{l:'Review Shot Plot',on:`spiReview('${L}')`}]:(d.gone?[]:[{l:'Review Shot Plot',on:`spiReview('${L}')`}])})}
  function cards(day){let P=pending();if(day!=null)P=P.filter(d=>d.gone?Object.values(SEQ.shots).some(x=>x.light===d.L&&held(x).includes(day)):d.wait.some(o=>(o.x&&held(o.x).includes(day))||(o.seqd&&o.seqd.some(x=>held(x).includes(day)))));
    if(!P.length||!window.GroveChange)return '';const now=P.filter(d=>!d.ign),wt=P.filter(d=>d.ign);
    return now.map(card).join('')+(wt.length?`<details class="spk-wait spi-wait"${WO?' open':''} ontoggle="GroveSPI.wo(this.open)"><summary>Waiting · ${wt.length}</summary>${GroveChange.list('IGNORED FOR NOW',wt.map(card))}</details>`:'')}
  let WO=false;
  function decide(L,how){if(!canEdit())return;const d=pending().find(x=>x.L===L);if(!d)return;const k=SEQ.key[L];const h=H();const nmS=k.sp.name;
    if(d.gone){const key=k.sp.key,su=k.sp.su;const st=spl()[key];if(st&&how!=='i'){st.out=(st.out||[]).filter(x=>x!==su).concat(su)}
      if(how==='a'){for(const x of Object.values(SEQ.shots))if(x.light===L){if(window.lpGiveBack)lpGiveBack(x);x.light=''}if(window.lpSel===L)window.lpSel=null;delete SEQ.key[L];if(h)h.note('seq',`Light ID ${L} taken out (setup removed in Shot Plot)`)}
      else if(how==='d'){delete k.sp;if(h)h.note('seq',`Light ID ${L} kept, no longer linked to Shot Plot`)}
      else if(how==='i')k.sp.ign=true}
    else if(how==='a'){apply(L,d.wait,d.su);delete k.sp.ign;if(h)h.note('seq',`Shot Plot change taken on Light ID ${L} (${nmS})`)}
    else if(how==='d'){seeOnly(L,d.wait);delete k.sp.ign;if(h)h.note('seq',`Shot Plot change denied on Light ID ${L} (${nmS})`)}
    else if(how==='i')k.sp.ign=true;
    render();if(h)h.flush()}
  function review(L){const k=SEQ.key[L];const h=H();if(!k||!k.sp)return;
    window.open(`https://clementine-films.github.io/shot-plot/?grove=${encodeURIComponent(h?h.id:'')}&plot=${encodeURIComponent(k.sp.key)}&su=${encodeURIComponent(k.sp.su)}`,'_blank','noopener')}

  // ---- the import list (first import, and later: bring a left-out setup in or take one out)
  let IM=null;
  function openImport(){if(!canEdit())return;const L0=links();if(!L0.length)return;IM={plans:{},pic:false};
    const taken=[];
    for(const l of L0){const st=(SEQ.spl||{})[l.id];const rows=[];
      for(const {sc,su} of setups(l.id)){const cur=linkedL(l.id,su.id);const g=gScene(sc.num);let to,on;
        if(cur){to=cur;on=true}
        else{const gl=guessL(su);if(gl&&!taken.includes(gl)){to=gl;taken.push(gl)}else{to='+';}on=!!g&&hasLt(su)&&!(st&&(st.out||[]).includes(su.id))}
        rows.push({sc,su,g,cur,to,on,keep:true})}/* the rows here stay unless someone picks Replace (GS1) */
      IM.plans[l.id]={l,st,rows}}
    // new letters in story order
    const want=Object.values(IM.plans).flatMap(p=>p.rows.filter(r=>r.to==='+'));const ls=nextLetters(want.length,taken);want.forEach((r,i)=>{r.nl=ls[i]});
    drawImport()}
  function target(r){return r.to==='+'?r.nl:r.to}
  function shotLine(key,r){if(!r.g)return '';return shotKeys(r.sc,r.su).map(o=>{const x=findShot(o.sc,o.sh);const L=target(r);let tag='';
      if(!x)tag='new';else if(x.light&&x.light!==L)tag='from '+x.light;const ds=x?days(x):[];
      return `<span class="spi-sh">${esc(String(r.g)+o.sh)}${tag?` <i>${esc(tag)}</i>`:''}${ds.length?` <i class="d">${esc(dayTxt(ds))}</i>`:''}</span>`}).join('')}
  function drawImport(){if(!IM)return;const many=Object.keys(IM.plans).length>1;let n=0,anyPic=false;
    const body=Object.values(IM.plans).map(p=>{const head=many?`<div class="spk-g">${esc(p.l.title||'Untitled plan')}</div>`:'';
      if(!p.rows.length)return head+`<div class="spk-none">${idx(p.l.id)?'No setups in this plan yet.':'Save the plan in Shot Plot first.'}</div>`;
      return head+`<table class="spi-t"><thead><tr><th></th><th>Setup</th><th>Light ID</th><th>Fixtures</th><th>Shots</th></tr></thead><tbody>${p.rows.map((r,i)=>{
        const id=`${esc(p.l.id)}',${i}`;const dis=!r.g||!hasLt(r.su);if(r.on&&!r.cur)n++;
        const L=target(r);const ex=SEQ.key[L];if(r.on&&!r.cur&&(!ex||!ex.img)&&SPD()&&SPD().pic(p.l.id,r.su.id))anyPic=true;
        const opts=`<option value="+" ${r.to==='+'?'selected':''}>New · ${esc(r.nl||nextLetters(1)[0])}</option>`+Object.keys(SEQ.key).filter(x=>!SEQ.key[x].sp||x===r.cur).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).map(x=>`<option value="${esc(x)}" ${r.to===x?'selected':''}>${esc(x)}</option>`).join('');
        const rowsNote=!r.cur&&ex&&handRows(ex)?`<label class="spi-keep"><select aria-label="Rows Of Light ID ${esc(L)}" onchange="spiKeep('${id},this.value==='k')"><option value="k" ${r.keep?'selected':''}>Keep ${esc(L)}'s rows</option><option value="r" ${r.keep?'':'selected'}>Replace ${esc(L)}'s rows</option></select></label>${!r.keep&&!drawn(r.su)?`<div class="spi-w">Nothing is lit in Shot Plot. Replace empties Light ID ${esc(L)}.</div>`:''}`:'';
        return `<tr class="${r.on?'':'off'}"><td>${dis&&!r.cur?'':`<input type="checkbox" aria-label="Bring in ${esc(r.su.name)}" ${r.on?'checked':''} onchange="spiOn('${id},this.checked)">`}</td>
          <td><b>Sc ${esc(r.sc.num)} · ${esc(r.su.name)}</b>${!r.g?'<div class="spi-w">This scene isn\'t in the production\'s script.</div>':!hasLt(r.su)?'<div class="spi-w">Save the plan once in Shot Plot to bring this setup in.</div>':''}${r.cur&&!r.on?'<div class="spi-w">Unlinks. Light ID '+esc(r.cur)+' stays as it is.</div>':''}</td>
          <td>${r.cur?`${lidTag(r.cur)} <span class="spi-lk">Linked</span>`:dis?'—':`<select class="btn" ${r.on?'':'disabled'} aria-label="Light ID" onchange="spiTo('${id},this.value)">${opts}</select>`}</td>
          <td>${esc(fixSum(rowsOf(r.su)))}${r.su.tn?' · turnaround':''}${rowsNote}</td><td>${shotLine(p.l.id,r)}</td></tr>`}).join('')}</tbody></table>`}).join('');
    const live=Object.values(IM.plans).some(p=>p.st&&p.st.on);const ch=Object.values(IM.plans).some(p=>p.rows.some(r=>r.cur&&!r.on));
    const b=modal(`<div class="spk spi"><div class="hd"><h2>${live?'Shot Plot Setups':'Import From Shot Plot'}</h2><button type="button" class="x" aria-label="Close" onclick="closeModal()">×</button></div>
      <div class="spi-b">${body}</div>
      ${anyPic?`<label class="spi-pic"><input type="checkbox" ${IM.pic?'checked':''} onchange="IMpic(this.checked)"> Add each setup's plan diagram to its Light ID</label>`:''}
      <div class="spk-f"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn or" ${n||ch?'':'disabled'} onclick="spiGo()">${n?`Import ${n} setup${n===1?'':'s'}`:live?'Save':'Import'}</button></div></div>`);
    b.classList.add('spkbox')}
  function go(){if(!IM||!canEdit())return;const h=H();let made=0;
    for(const p of Object.values(IM.plans)){const key=p.l.id;const st=spl()[key]=spl()[key]||{on:true,at:Date.now(),out:[]};st.on=true;st.out=st.out||[];
      for(const r of p.rows){
        if(r.cur){if(!r.on){delete SEQ.key[r.cur].sp;if(!st.out.includes(r.su.id))st.out.push(r.su.id)}continue}
        if(!r.on||!r.g||!hasLt(r.su)){if(!st.out.includes(r.su.id))st.out.push(r.su.id);continue}
        st.out=st.out.filter(x=>x!==r.su.id);
        const L=target(r);const isNew=!SEQ.key[L];if(isNew)SEQ.key[L]={nat:!(r.su.lt||[]).length,turn:!!r.su.tn,note:'',rows:[]};const k=SEQ.key[L];
        k.sp={key,su:r.su.id,name:r.su.name,sc:String(r.sc.num),rf:null,gf:null,shs:[]};
        if(isNew||!r.keep||!handRows(k))setRows(k,r.su);else k.sp.rf=tHash(r.su);
        // her click is the decision: every shot goes on, sequenced or not
        const all=shotKeys(r.sc,r.su);const shs=[];for(const o of all){if(!o.sc)continue;const x=findShot(o.sc,o.sh);if(x){x.light=L;if(o.s&&o.s.id)x.spx=o.s.id}else newShot(L,key,r.su.id,o);shs.push(o.k)}k.sp.shs=shs;
        if(IM.pic&&!(k.img&&window.GroveImg&&GroveImg.has(k.img))&&SPD())SPD().attach('lid',L,key,r.su.id,true);
        made++;if(h)h.note('seq',`Light ID ${L} imported from Shot Plot (Sc ${r.sc.num} · ${r.su.name})`)}}
    IM=null;closeModal();render();if(typeof saveNow==='function')saveNow();if(h)h.flush();if(made)toast(`${made} setup${made===1?'':'s'} imported. Changes in Shot Plot now come in by themselves.`)}

  // ---- wiring
  const wrap=(name,fn)=>{const f=window[name];if(typeof f!=='function')return;const g=window[name]=function(){const h=f.apply(this,arguments);let c='';try{c=fn()}catch(e){console.warn(e)}return c?h.replace('<div class="sqbar">',c+'<div class="sqbar">'):h};
    try{if(name==='planHTML')planHTML=g;if(name==='dayOrderHTML')dayOrderHTML=g}catch(e){}};
  // the Lighting Plan's bar: Import From Shot Plot / Shot Plot setups (owners and Sequencer editors with a linked plan)
  const btn=()=>{if(!canEdit()||!links().length)return '';const live=links().some(l=>(SEQ.spl||{})[l.id]);return `<button class="btn" onclick="spiOpen()">${live?'Shot Plot Setups':'Import From Shot Plot'}</button>`};
  {const f=window.planHTML;if(typeof f==='function'){const g=window.planHTML=function(){const h=f.apply(this,arguments);let c='';try{c=cards()}catch(e){console.warn(e)}
    return h.replace(/(<div class="sqbar">[\s\S]*?)(<\/div>)/,(m,a,b)=>a+btn()+b).replace('<div class="sqbar">',c+'<div class="sqbar">')};try{planHTML=g}catch(e){}}}
  wrap('dayOrderHTML',()=>cards(typeof seqDay!=='undefined'?seqDay:null));
  const _r=render;render=function(){_r();try{if(typeof PROD!=='undefined'&&PROD&&sync())_r()}catch(e){console.warn(e)}
    // the Light ID panel says where its rows come from
    try{const pp=document.getElementById('pp');const L=window.lpSel;const k=L&&SEQ.key[L];if(page==='Lighting Plan'&&pp&&k&&k.sp&&!pp.querySelector('.spi-src')){const hd=pp.querySelector('.phd');
      if(hd)hd.insertAdjacentHTML('afterend',`<div class="sec spi-src"><h3>Shot Plot</h3><div>Sc ${esc(k.sp.sc)} · ${esc(k.sp.name)}</div><div class="spi-srcb"><button type="button" class="btn" onclick="spiReview('${esc(L)}')">Open in Shot Plot</button>${canEdit()?`<button type="button" class="btn" onclick="spiUnlink('${esc(L)}')">Unlink</button>`:''}</div></div>`)}}catch(e){}};
  // a change from Shot Plot arrives: take it in
  let hooked=null;GroveBoard.opened(()=>{const h=H();if(!h||hooked===h)return;hooked=h;h.on(ids=>{if(ids.some(i=>/^sp~/.test(i))&&typeof PROD!=='undefined'&&PROD){if(sync()||/Lighting Plan|Day Shooting Order/.test(typeof page!=='undefined'?page:''))GroveKeep.free(render)}})});

  Object.assign(window,{spiOpen:openImport,spiGo:go,spiDo:decide,spiReview:review,
    spiOn(k,i,v){const r=IM&&IM.plans[k]&&IM.plans[k].rows[i];if(!r)return;r.on=!!v;drawImport()},
    spiTo(k,i,v){const r=IM&&IM.plans[k]&&IM.plans[k].rows[i];if(!r)return;r.to=v;if(v==='+'&&!r.nl)r.nl=nextLetters(1)[0];drawImport()},
    spiKeep(k,i,v){const r=IM&&IM.plans[k]&&IM.plans[k].rows[i];if(!r)return;r.keep=!!v;drawImport()},
    IMpic(v){if(IM){IM.pic=!!v}},
    spiUnlink(L){if(!canEdit())return;const k=SEQ.key[L];if(!k||!k.sp)return;const st=spl()[k.sp.key];if(st){st.out=(st.out||[]).filter(x=>x!==k.sp.su).concat(k.sp.su)}delete k.sp;const h=H();if(h)h.note('seq',`Light ID ${L} unlinked from Shot Plot`);render()}});
  window.GroveSPI={sync,pending,diff,rowsOf,openImport,cards,wo(v){WO=!!v}};

  const css=`
.spi-b{border:1.5px solid #111;margin:12px 0;max-height:62vh;overflow:auto}
.spi-t{width:100%;border-collapse:collapse;font:400 12.5px Lato,sans-serif;color:#111}
.spi-t th{background:#111;color:#fff;font:900 11px Lato,sans-serif;letter-spacing:.05em;text-align:left;padding:7px 10px;position:sticky;top:0}
.spi-t td{border-top:1px solid #111;padding:8px 10px;vertical-align:top}.spi-t input[type=checkbox]{width:16px;height:16px;accent-color:#bd5103}.spi-t input:disabled{opacity:1;cursor:default}.spi-t td:first-child{width:28px}
.spi-t select.btn{font-size:12px;padding:3px 6px}
.spi-sh{display:inline-block;border:1.5px solid #111;padding:1px 6px;margin:0 4px 4px 0;font-weight:900;white-space:nowrap}
.spi-sh i{font-style:normal;font-weight:900;font-size:10.5px;color:#bd5103}.spi-sh i.d{color:#111;font-weight:700}
.spi-w{font-weight:700;font-size:11.5px;margin-top:3px;color:#bd5103}
.spi-lk{font:900 10.5px Lato,sans-serif;letter-spacing:.05em}
.spi-keep{display:block;margin-top:6px}.spi-keep select{font:700 11.5px Lato,sans-serif;border:1.5px solid #111;padding:2px 4px;background:#fff}
.spi-pic{display:flex;gap:8px;align-items:center;font:700 12.5px Lato,sans-serif;margin:0 0 12px}
.spi-srcb{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.spi-srcb .btn{font-size:11.5px}
@media(max-width:700px){.spi-t thead{display:none}.spi-t tr{display:grid;grid-template-columns:28px 1fr;border-top:1.5px solid #111;padding:6px 0}.spi-t td{border:0;padding:3px 8px}.spi-t td:first-child{grid-row:span 4}}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();
