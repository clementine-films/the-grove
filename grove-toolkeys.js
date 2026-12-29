/* The Grove · each tool's own keys (Decisions & Keyboard K22–K40, C1–C12). Mac keys only, no number keys.
   Letter keys work only when you aren't typing in a field. Every key here presses the same button a click would,
   so Undo, saving and the screen stay exactly as they are with the mouse. */
(function(){
  'use strict';
  if(!window.GroveKeys)return;
  const K=GroveKeys;
  const vis=el=>!!el&&!el.closest('[hidden]')&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
  const q=(s,root)=>[...(root||document).querySelectorAll(s)].filter(vis);
  const click=b=>{if(b&&!b.disabled){b.click();return true}return false};
  const plain=ev=>!ev.metaKey&&!ev.ctrlKey&&!ev.altKey;
  const letter=(ev,L)=>plain(ev)&&!ev.shiftKey&&ev.key.toLowerCase()===L;
  const pg=()=>{try{return typeof page!=='undefined'?page:''}catch(x){return ''}};
  const byText=(re,root)=>q('button',root).find(b=>re.test(b.textContent.trim()));
  const later=fn=>setTimeout(fn,60);

  // ---------- K32 Day Tracker: R rolls, C cuts, N starts the next shot, B adds a banner
  K.add('live',[
    ['R','Roll',(ev,t)=>!t&&letter(ev,'r')&&click(q('.lv-roll')[0])],
    ['C','Cut',(ev,t)=>!t&&letter(ev,'c')&&click(q('.lv-cut')[0])],
    ['N','Start the next shot (finishes the one running)',(ev,t)=>{if(t||!letter(ev,'n'))return false;
      const st=byText(/^Start$/,document.querySelector('.lv-up')||undefined)||byText(/^Start$/);
      if(st&&!q('.lv-cut').length&&!byText(/^Done$/))return click(st);
      const dn=byText(/^Done$/);if(!dn)return click(st);dn.click();later(()=>{const s=byText(/^Start$/);if(s)s.click()});return true}],
    ['B','Add a banner',(ev,t)=>!t&&letter(ev,'b')&&click(byText(/^\+ Banner$/))]]);

  // ---------- K33 On-Set Paperwork: Return adds the next take row (built in the form); ⌘Return adds a new shot
  K.add('onset',[
    ['Return','Next take row (adds one on the last)',null],['Return in the Sound Report','Next file (adds one on the last, numbered on from it)',null],
    ['⌘Return','A new shot',(ev)=>{if(!(ev.metaKey||ev.ctrlKey)||ev.key!=='Enter')return false;
      const sc=document.querySelector('input[data-k="un:sc"]'),sh=document.querySelector('input[data-k="un:sh"]');if(!sc||!vis(sc))return false;
      if(sc.value.trim()&&sh&&sh.value.trim()){sc.dispatchEvent(new Event('change'));sh.dispatchEvent(new Event('change'));return click(byText(/^Add/,sc.closest('div')||undefined))}
      sc.focus();sc.select&&sc.select();return true}]]);

  // ---------- K34 Producer Hat, an open decision: A B C pick an option, ⌘Return decides, S snoozes
  // the decision open beside the bands, whatever was clicked last; in Tonight's Calls, the card the cursor is in
  const decId=()=>{const a=document.activeElement;const own=a&&a.closest&&a.closest('[data-id]');const has=id=>q('[data-a="opt"][data-id],[data-a="go"][data-id]').some(b=>b.dataset.id===id);
    if(own&&vis(own)&&has(own.dataset.id))return own.dataset.id;const one=q('[data-a="opt"][data-id],[data-a="go"][data-id]')[0];return one?one.dataset.id:null};
  const inDec=(a,id)=>q(`[data-a="${a}"][data-id="${CSS.escape(id)}"]`);
  K.add('hat',[
    ['A · B · C','Pick that option on the open decision',(ev,t)=>{if(t||!plain(ev)||ev.shiftKey||!/^[a-f]$/i.test(ev.key))return false;const id=decId();if(!id)return false;
      const o=inDec('opt',id).find(b=>b.dataset.l===ev.key.toUpperCase());return click(o)}],
    ['⌘Return','Decide',(ev,t)=>{if(!(ev.metaKey||ev.ctrlKey)||ev.key!=='Enter'||ev.shiftKey)return false;const id=decId();if(!id)return false;return click(inDec('go',id)[0])}],
    ['S','Snooze',(ev,t)=>{if(t||!letter(ev,'s'))return false;const id=decId();if(!id)return false;return click(inDec('psz',id)[0])}]]);

  // ---------- K35 Casting (People › Casting): Y M N on the open candidate, F S T set Choice first, second, third
  const clp=()=>q('.clp')[0];
  K.add('people',[
    ['Y · M · N','Yes, Maybe or No on the open candidate',(ev,t)=>{if(t||!plain(ev)||ev.shiftKey)return false;const L={y:'Yes',m:'Maybe',n:'No'}[ev.key.toLowerCase()];const p=clp();if(!L||!p)return false;
      const g=q('.cs-ymn',p).filter(x=>[...x.querySelectorAll('button')].some(b=>b.textContent.trim()==='Yes'&&!b.disabled)).pop();if(!g)return false;
      return click([...g.querySelectorAll('button')].find(b=>b.textContent.trim()===L))}],
    ['F · S · T','Choice first, second or third',(ev,t)=>{if(t||!plain(ev)||ev.shiftKey)return false;const n={f:'1',s:'2',t:'3'}[ev.key.toLowerCase()];const p=clp();if(!n||!p)return false;
      const g=[...p.querySelectorAll('.chips .cs-ymn')][0];if(!g)return false;return click([...g.querySelectorAll('button')].find(b=>b.textContent.trim()===n))}]]);

  // ---------- K36 / K37 Sequencer: N adds a shot in the focused scene; ⇧A adds every shot of the focused scene to this day
  const seqScene=()=>{try{const a=document.activeElement;const tr=a&&a.closest&&a.closest('tr');
      if(tr&&tr.classList.contains('sqsc')){const m=tr.textContent.match(/^Sc\s+(\S+)/);if(m)return m[1]}
      if(typeof seqSel!=='undefined'&&seqSel&&SEQ.shots[seqSel])return String(SEQ.shots[seqSel].sc);
      if(pg()==='Shot List'&&window.GroveShots)return GroveShots.scene()}catch(x){}return null};
  K.add('seq',[
    ['N','A new shot in the focused scene (Shot List)',(ev,t)=>{if(t||!letter(ev,'n')||pg()!=='Shot List')return false;const sc=seqScene();try{seqAdd(sc==null?undefined:sc)}catch(x){return false}return true}],
    ['⇧↑ · ⇧↓','Pick several shots, from a shot’s letter (Shot List)',null],['Return','G&E for the picked shots, from a shot’s letter (Shot List)',null],
    ['Tab · ⇧Tab','From field to field on the Lighting Plan',null],['⌘V','Light IDs copied from a spreadsheet, with their column names (Lighting Plan)',null],
    ['M','Move the shot, or the picked rows, to another day (Day Shooting Order)',(ev,t)=>!t&&letter(ev,'m')&&pg()==='Day Shooting Order'&&!!window.GroveSeqDrag&&GroveSeqDrag.ask()],
    ['⌥← · ⌥→','Move them to the day before or after, with ⇧ a week',(ev,t)=>!t&&ev.altKey&&!ev.metaKey&&!ev.ctrlKey&&/^Arrow(Left|Right)$/.test(ev.key)&&pg()==='Day Shooting Order'&&!!window.GroveSeqDrag&&GroveSeqDrag.step(ev.key==='ArrowRight'?1:-1,ev.shiftKey)],
    ['⇧A','Every shot of the focused scene to this day (Day Shooting Order)',(ev,t)=>{if(t||!plain(ev)||!ev.shiftKey||ev.key.toLowerCase()!=='a'||pg()!=='Day Shooting Order')return false;
      try{const d=seqDay;const sd=seqDayOf(d);let sc=null;const a=document.activeElement;const tr=a&&a.closest&&a.closest('tr');
        if(tr){const rm=tr.querySelector('[onclick^="seqRm("]');const m=rm&&rm.getAttribute('onclick').match(/seqRm\((\d+),(\d+)\)/);if(m){const r=sd.rows[+m[2]];if(r&&r.t==='SHOT'&&SEQ.shots[r.id])sc=String(SEQ.shots[r.id].sc)}}
        if(sc==null)sc=seqScene();if(sc==null)return false;const have=new Set(sd.rows.filter(r=>r.t==='SHOT').map(r=>r.id));
        // the same as All Of Sc in Add Shots: after the cursor, in order, and off any other day
        const add=seqShots().filter(x=>String(x.sc)===sc&&!have.has(x.id)).map(x=>x.id);
        if(!add.length){try{toast(`Every shot of Sc ${sc} is already on this day`)}catch(x){}return true}
        const at=window.GroveSeqDrag&&GroveSeqDrag.cursor(d);GroveShots.saved(()=>{seqPlace(add,d,at);render()});return true}catch(x){return false}}]]);

  // ---------- K24 / K26 Schedule (Board): ⌘↑ ⌘↓ first or last slot of its day; B opens or closes the Boneyard
  K.add('sched',[
    ['Return in the new scene row','Add the scene to the Boneyard (Scene Data)',null],['⌘V in Sc #','Scenes copied from a spreadsheet (Scene Data)',null],
    ['⌘↑ · ⌘↓','Move the scene to the first or last slot of its day',(ev,t)=>{if(t||!(ev.metaKey||ev.ctrlKey)||ev.altKey||ev.shiftKey||!/^Arrow(Up|Down)$/.test(ev.key))return false;
      try{if(pg()!=='Schedule'||typeof selSc==='undefined'||selSc==null)return false;const d=dayOf(BOARD,selSc);if(!d)return false;const R=BOARD[d];
        const i=R.findIndex(r=>r.t==='STRIP'&&r.sc==selSc);if(i<0)return false;const [x]=R.splice(i,1);
        if(ev.key==='ArrowUp'){let j=R.findIndex(r=>r.t==='STRIP');if(j<0){j=R.findIndex(r=>r.t!=='DAY'&&r.t!=='PREP');if(j<0)j=1}R.splice(j,0,x)}
        else{let j=-1;for(let k=R.length-1;k>=0;k--)if(R[k].t==='STRIP'){j=k+1;break}if(j<0){const w=R.findIndex(r=>r.t==='WRAP'||r.t==='END');j=w<0?R.length:w}R.splice(j,0,x)}
        render();requestAnimationFrame(()=>{const el=document.querySelector(`tr.strip[data-sc="${CSS.escape(String(selSc))}"]`);if(el)el.scrollIntoView({block:'nearest'})});return true}catch(x){return false}}],
    ['B','Open or close the Boneyard',(ev,t)=>{if(t||!letter(ev,'b')||pg()!=='Schedule')return false;const h=q('.bonehd')[0];if(!h)return false;h.click();
      later(()=>{const b=document.getElementById('bonebox');if(b)b.scrollIntoView({block:'nearest'})});return true}],
    ['L','Light Calculator',null]]);

  // ---------- K40 Credits: Return on a role adds a name under it
  K.add('credits',[
    ['Return on a role','Add a name under it',(ev,t)=>{if(ev.key!=='Enter'||!plain(ev)||ev.shiftKey)return false;const a=document.activeElement;if(!a||!a.closest('.cr-role'))return false;
      const tr=a.closest('tr[data-id]');if(!tr||!window.GroveCredits||!GroveCredits.plus)return false;const id=tr.dataset.id;a.dispatchEvent(new Event('change',{bubbles:true}));
      later(()=>{GroveCredits.plus(id);setTimeout(()=>{const f=document.getElementById('crAddN');if(f)f.focus()},80)});return true}]]);

  // ---------- K23 Timeline: move the selected item without the mouse
  K.add('tl',[['⌥← · ⌥→','Move the selected item a day',(ev,t)=>!!(window.GroveTL&&GroveTL.nudge(ev,t))],['⇧⌥← · ⇧⌥→','Move the selected item a week',null]]);

  // ---------- K17 Wrap Book: ⌥↑ ⌥↓ moves the section you're on up or down in its group
  K.add('wrap',[['⌥↑ · ⌥↓','Move the section up or down (Wrap Book)',(ev)=>{if(!ev.altKey||ev.metaKey||ev.ctrlKey||ev.shiftKey||!/^Arrow(Up|Down)$/.test(ev.key))return false;const a=document.activeElement;const r=a&&a.closest&&a.closest('.wb-r');
    if(!r||!window.GroveWBook||r.getAttribute('draggable')!=='true')return false;const R=q('.wb-r').filter(x=>x.dataset.g===r.dataset.g);const i=R.indexOf(r),up=ev.key==='ArrowUp';const k=r.dataset.k,box=a!==r;if(up?i<=0:i<0||i>=R.length-1)return true;
    if(up)GroveWBook.move(k,R[i-1].dataset.k);else GroveWBook.move(R[i+1].dataset.k,k);setTimeout(()=>{const n=document.querySelector(`.wb-r[data-k="${k}"]${box?' input':''}`);if(n)n.focus()},80);return true}]],true);

  K.add('postsch',[['⌥← · ⌥→','Move the picked step a day (Timeline)',(ev,t)=>!!(window.GrovePost&&GrovePost.nudge(ev,t))],['⇧⌥← · ⇧⌥→','Move the picked step a week (Timeline)',null]]);

  // ---------- K22 ← → previous or next day where a tool's days are a row of day buttons or a day picker (DPRs, On-Set, Day Shooting Order)
  function dayStep(dir){
    // a select that picks the day (Day Shooting Order)
    const s=q('select').find(x=>/seqDay\s*=|\.day\(|Day\b/.test(x.getAttribute('onchange')||'')&&[...x.options].some(o=>/^Day\s/.test(o.textContent.trim())));
    if(s){const i=s.selectedIndex+dir;if(i<0||i>=s.options.length)return true;s.selectedIndex=i;s.dispatchEvent(new Event('change',{bubbles:true}));return true}
    // a row of day buttons ("Day 3 · Monday …"), the current one marked
    const B=q('button').filter(b=>/^Day\s*\d+/.test(b.textContent.trim()));if(B.length<2)return false;
    const cur=B.findIndex(b=>b.classList.contains('on')||b.classList.contains('sel')||b.classList.contains('cur')||b.getAttribute('aria-pressed')==='true'||b.getAttribute('aria-selected')==='true'||b.getAttribute('aria-current'));
    if(cur<0)return false;const n=B[cur+dir];if(n)n.click();return true}
  for(const t of ['dpr','onset','seq','call']){K.add(t,[['← →','Previous or next day',(ev,ty)=>{if(ty||!plain(ev)||ev.shiftKey||!/^Arrow(Left|Right)$/.test(ev.key))return false;
    if(t==='seq'&&pg()!=='Day Shooting Order')return false;return dayStep(ev.key==='ArrowRight'?1:-1)}]])}
})();
