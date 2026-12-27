/* The Grove · the Sequencer's own saved versions (rec 49, SP24, SP26; Dec 26).
   A version of the Schedule is the Board, scenes, cast, elements and rules. Restoring one leaves the Sequencer alone unless its Sequencer box
   is ticked. A version of the Sequencer is the shots, shooting orders, Lighting Plan, timing, revisions and Equipment (SEQ), on its own page
   in the Sequencer. Both save what they replace first.
   Records: ver~<id> with q:1, area 'seq' (the Schedule's are area 'sched'): {id, name, at, auto, q:1, by, st:{SEQ}}. In memory PROD.qver. */
(function(){
  'use strict';
  const L=()=>PROD.qver=PROD.qver||[],can=()=>{const h=GroveBoard.handle();return !!h&&h.canEdit(['seq'])};
  const J=o=>JSON.parse(JSON.stringify(o));
  function save(name,auto){if(!can())return null;const u=window.CFAccount&&CFAccount.user();const v={id:'q'+Date.now().toString(36),q:1,name:name||'Version '+(L().filter(x=>!x.auto).length+1),at:Date.now(),auto:!!auto,by:u&&(u.displayName||u.email)||'',st:{SEQ:J(SEQ)}};L().unshift(v);
    // the newest ten automatic copies are kept
    let n=0;PROD.qver=L().filter(x=>!x.auto||++n<=10);if(!auto)toast('Saved as “'+v.name+'”');saveNow();return v}
  function restore(id){const v=L().find(x=>x.id===id);if(!v||!can())return;closeModal();const o=J(v.st.SEQ);save('Before restoring “'+v.name+'”',true);const keep={};for(const k of VIEW)if(SEQ[k]!==undefined)keep[k]=SEQ[k];
    SEQ=seqFix(Object.assign(o,keep));if(typeof seqSel!=='undefined'&&seqSel&&!SEQ.shots[seqSel])seqSel=null;GroveCache.gen++;render();saveNow();toast('Restored “'+v.name+'”')}
  const VIEW=['pr','pwrPrint'];
  const ask=id=>{const v=L().find(x=>x.id===id);if(v)modal(`<h2>Restore “${esc(v.name)}”?</h2><div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GroveSeqVer.restore('${id}')">Restore</button></div>`)};
  const sum=q=>{const n=Object.keys(q.shots||{}).length,d=Object.keys(q.days||{}).filter(k=>(q.days[k].rows||[]).some(r=>r.t==='SHOT')).length,l=Object.keys(q.key||{}).length;return `${n} Shot${n===1?'':'s'} · ${d} Day${d===1?'':'s'} · ${l} Light ID${l===1?'':'s'}`};
  // what is different between a version and now, shot by shot
  let cmp=null;
  function diff(v){const A=v.st.SEQ,B=SEQ,a=A.shots||{},b=B.shots||{},nm=x=>shotNm(x),dy=(q,id)=>{for(const d in q.days||{})if((q.days[d].rows||[]).some(r=>r.t==='SHOT'&&r.id===id))return 'Day '+d;return 'No Day'};
    const F=[['type','Type'],['lens','Lens'],['rig','Rig'],['mv','Movement'],['light','Light ID'],['act','Action'],['cast','Cast'],['tk','Takes'],['gne','G&E']];const t=(x,f)=>f==='cast'?castNos(x.cast).join(', '):Array.isArray(x[f])?x[f].join(', '):String(x[f]??'');
    const add=[],gone=[],mov=[],chg=[];for(const id in b){if(!a[id]){add.push(nm(b[id]));continue}const p=dy(A,id),q=dy(B,id);if(p!==q)mov.push(`${nm(b[id])}: ${p} → ${q}`);const c=F.filter(([f])=>t(a[id],f)!==t(b[id],f)).map(([f,l])=>`${l} ${t(a[id],f)||'None'} → ${t(b[id],f)||'None'}`);if(nm(a[id])!==nm(b[id]))c.unshift(`${nm(a[id])} → ${nm(b[id])}`);if(c.length)chg.push(`${nm(b[id])}: ${c.join(', ')}`)}
    for(const id in a)if(!b[id])gone.push(nm(a[id]));return [['Added Since',add],['Deleted Since',gone],['Moved Since',mov],['Changed Since',chg]].filter(x=>x[1].length)}
  function html(){const V=L(),ed=can();const c=cmp&&V.find(v=>v.id===cmp);
    return `<div class="ph1"><h1>Versions &amp; History</h1></div>${ed?`<div class="hnew"><input id="qvN" placeholder="Name this version" onkeydown="if(event.key==='Enter'){GroveSeqVer.save(this.value.trim());render()}"><button class="btn or" onclick="GroveSeqVer.save(qvN.value.trim());render()">Save the Sequencer as a Version</button></div>`:''}
    <div class="vlist">${V.map(v=>`<div class="vrow"><div><b>${esc(v.name)}</b>${v.auto?' <span class="vauto">automatic</span>':''}<div class="vsub">${new Date(v.at).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})}${v.by?' · '+esc(v.by):''} · ${sum(v.st.SEQ)}</div></div>
      <span><button class="btn sm" aria-pressed="${cmp===v.id}" onclick="GroveSeqVer.compare('${v.id}')">Compare with current</button>${ed?` <button class="btn sm" onclick="GroveSeqVer.ask('${v.id}')">Restore</button> <button class="btn sm" onclick="GroveSeqVer.rename('${v.id}')">Rename</button> <button class="btn sm danger" onclick="GroveSeqVer.del('${v.id}',this)">Delete</button>`:''}</span></div>${c===v?`<div class="qvc">${diff(v).map(([t,l])=>`<div><b>${t}</b><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')||'<div>No Differences</div>'}</div>`:''}`).join('')||'<div class="hempty">No versions yet.</div>'}</div>`}
  const st=document.createElement('style');st.textContent='.qvc{border:1px solid #d9d2c4;border-top:0;background:#fff;padding:10px 14px;font-size:13px;margin:-6px 0 10px}.qvc ul{margin:3px 0 9px;padding-left:18px}.qvc li{overflow-wrap:anywhere}';document.head.appendChild(st);
  window.GroveSeqVer={html,save,restore,ask,compare(id){cmp=cmp===id?null:id;render()},
    rename(id){const v=L().find(x=>x.id===id);if(v)modal(`<h2>Rename Version</h2><form onsubmit="event.preventDefault();GroveSeqVer.named('${id}',qrN.value)"><div class="f"><input id="qrN" value="${esc(v.name)}"></div><div class="mf"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="submit" class="btn or">Save</button></div></form>`)},
    named(id,t){const v=L().find(x=>x.id===id);if(v){v.name=String(t).trim()||'Untitled';v.auto=false}closeModal();saveNow();render()},
    del(id,b){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirm delete';return}PROD.qver=L().filter(x=>x.id!==id);if(cmp===id)cmp=null;saveNow();render()}};
})();
