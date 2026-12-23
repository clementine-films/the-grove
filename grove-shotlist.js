/* The Grove · the Shot List, typed straight into the table (Arsh Dhillon, Dec 18).
   Every field is its own cell. Tab moves across, Return moves down; Type, Lens, Rig, Movement, G&E, Cast, Featured Extras, Day and
   Reset suggest as you type, and Type, Lens, Rig, Movement and G&E offer Create for anything new. Each scene ends in a blank row:
   typing in it makes the next shot, which the Schedule puts on its day. Clicking a shot's letter opens its panel.
   Each cell saves in place, as its own Undo step. The table is never redrawn while the cursor is in it (soft): a redraw asked
   for meanwhile (a teammate's change, an Undo) updates the other cells one by one, so a letter can't be lost and nothing moves.
   A row's cells are plain text until the row is on the screen or the cursor is headed for it (wake), so a long list stays quick.
   Text in a cell: several values are separated by commas; a shot's cast by Cast ID. defaultValue = what is saved. */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const can=()=>{const h=H();return !!h&&h.canEdit(['seq'])};
  // × and x, ″ and " are the same thing typed two ways
  const low=t=>String(t??'').trim().toLowerCase().replace(/×/g,'x').replace(/[″”“]/g,'"');const $m=()=>document.getElementById('main');
  const touch=()=>matchMedia('(pointer:coarse)').matches;
  const NAME={sh:'Shot',type:'Type',lens:'Lens',rig:'Rig',mv:'Movement',gne:'G&E',act:'Action',cast:'Cast',dp:'Featured Extras & BG',sched:'Day',blk:'Blocking (min)',reh:'Rehearsal (min)',tk:'Takes',reset:'Reset'};
  const MANY=['type','mv','gne','cast','dp'],NUM=['blk','reh','tk'],MAKE=['type','lens','rig','mv','gne'],LIST=['type','lens','rig','mv','gne','cast','dp','sched','reset'];

  // ---------- what a cell says
  const castOf=sc=>{const s=S[sc]||{};const L=(s.cast||[]).filter(k=>CAST[k]);return (L.length?L.slice().sort(castCmp):castKs().map(k=>isNaN(k)?k:+k))};
  function text(x,c){if(!x)return '';switch(c){case 'sh':return String(x.sc)+(x.sh??'');case 'type':case 'mv':return (x[c]||[]).join(', ');case 'gne':return lpShown(x).join(', ');case 'cast':return castNos(x.cast).join(', ');
    case 'dp':return dpTxt(x);case 'sched':return seqSched(x.id).join(', ');case 'reset':return x.reset||'Normal';default:return x[c]==null?'':String(x[c])}}
  // ---------- what a cell offers: v = the value, l = what the list says, t = what the cell says
  function offers(sc,c){const F=GroveCombo.F;if(F[c])return F[c].list().map(v=>({v,l:v,t:v}));
    if(c==='cast')return castOf(sc).map(k=>({v:k,id:1/* the permanent link, never what she types: after a reorder it can equal someone else's Cast ID */,l:`${castNo(k)}${(CAST[k]||{}).ch?' · '+CAST[k].ch:''}`,t:String(castNo(k))}));
    if(c==='dp')return dpOpts(sc).map(o=>({v:o.v,l:o.l,t:o.l}));
    if(c==='sched')return Object.keys(DAYS).map(Number).sort((a,b)=>a-b).map(d=>({v:d,l:`Day ${d}${DAYS[d].date?' · '+DAYS[d].date:''}`,t:String(d)}));
    if(c==='reset')return Object.keys(SEQ.reset).map(v=>({v,l:v,t:v}));return []}
  const rank=(o,q)=>{const t=low(o.l);if(t===q||low(o.t)===q||!o.id&&low(o.v)===q)return 0;if(t.startsWith(q))return 1;return new RegExp('(^|[\\s/(+&·-])'+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(t)?2:t.includes(q)?3:9};
  const find=(L,q)=>L.map((o,n)=>({o,n,r:rank(o,q)})).filter(x=>x.r<9).sort((a,b)=>a.r-b.r||a.n-b.n).map(x=>x.o);

  // ---------- drawing
  let ctxNow='',stale=false;
  const sbOn=()=>!!(window.GroveSB&&GroveSB.anyBd());
  const dpCol=()=>seqShots().some(x=>dpTxt(x))||Object.keys(S).some(k=>dpOpts(k).length);
  const fid=(row,c)=>'slc-'+row+'-'+c;
  // one typed cell, asleep: the words alone, which also give the cell its height. row = the shot's id, or 'new:'+scene for the blank row
  // (a span, not a div: a print rule re-checks every div on the page at each change, which made long lists slow to type in)
  const field=(row,c,v,ph)=>`<span class="slg${NUM.includes(c)?' r':''}" data-c="${c}"><span class="slt${!v&&ph?' ph':''}">${esc(v||ph||'')}\u200b</span></span>`;
  const words=(g,v,ph)=>{const t=g.firstChild;t.classList.toggle('ph',!v&&!!ph);t.textContent=(v||ph||'')+'\u200b'};
  const rowId=tr=>tr.dataset.shot||'new:'+tr.dataset.new;
  function wake(tr){if(!tr||tr.__w||!tr.classList.contains('slr'))return tr;tr.__w=1;tr.classList.add('aw');const row=rowId(tr),x=SEQ.shots[row],ed=can();if(io)io.unobserve(tr);
    for(const g of tr.querySelectorAll('.slg')){const c=g.dataset.c,i=document.createElement('textarea'),set=(k,v)=>i.setAttribute(k,v);i.rows=1;i.className='slf';i.id=fid(row,c);i.dataset.row=row;i.dataset.c=c;
      set('aria-label',x?`Shot ${text(x,'sh')} ${NAME[c]}`:`New Shot, scene ${tr.dataset.new}, ${NAME[c]}`);if(LIST.includes(c)){set('role','combobox');set('aria-autocomplete','list');set('aria-expanded','false')}if(NUM.includes(c))set('inputmode','numeric');
      if(!x&&c==='sh')i.placeholder=tr.dataset.new+seqNextShot(tr.dataset.new);if(!ed){i.readOnly=true;i.tabIndex=-1}set('autocomplete','off');set('autocapitalize',c==='act'?'sentences':'words');i.spellcheck=c==='act';set('data-1p-ignore','');set('data-lpignore','true');
      i.defaultValue=x?text(x,c):'';g.appendChild(i);g.classList.add('on')}return tr}
  let io=null;
  function watch(){const tb=$m()&&$m().querySelector('table.sl tbody');if(io)io.disconnect();if(!tb)return;io=new IntersectionObserver(L=>{for(const e of L)if(e.isIntersecting)wake(e.target)},{rootMargin:'300px 0px'});for(const tr of tb.querySelectorAll('.slr'))if(!tr.__w)io.observe(tr)}
  const rowOf=row=>$m().querySelector(row.startsWith('new:')?`tr[data-new="${CSS.escape(row.slice(4))}"]`:`tr[data-shot="${CSS.escape(row)}"]`);
  document.addEventListener('pointerover',ev=>{const tr=ev.target.closest&&ev.target.closest('.slr');if(tr)wake(tr)},true);
  const CLICK={bd:x=>window.GroveSB?GroveSB.cell(x):'',pk:x=>pkCell(x)};
  function cols(){const C=[['sh','Shot',50],['bd','Boards',62],['type','Type',76],['lens','Lens',56],['rig','Rig',64],['mv','Movement',72],['gne','G&amp;E',92],['act','Action On Screen',0],['cast','Cast',44],['dp','Featured Extras &amp; BG',84],
      ['sched','Day',36],['blk','Blocking<div class="u">(min)</div>',52],['reh','Rehearsal<div class="u">(min)</div>',58],['tk','Takes<div class="u">(no.)</div>',42],['reset','Reset',56],['pk','Pickup-Safe',92]];
    const b=sbOn(),d=dpCol();return C.filter(c=>c[0]==='sh'||c[0]==='act'||(colOn('sl',c[0])&&(c[0]!=='bd'||b)&&(c[0]!=='dp'||d)))}
  const dragOn=()=>!!(window.GroveSplit&&GroveSplit.active()&&innerWidth>700&&can()&&[GroveSplit.state().a,GroveSplit.state().b].some(p=>p==='Day Shooting Order'||p==='Lighting Plan'));
  const HT=new Map();const click=(x,c)=>{const h=CLICK[c](x);HT.set(x.id+'|'+c,h);return h};
  const inner=(row,x,c,sc)=>CLICK[c]?(x?click(x,c):''):(c==='sh'&&x&&dragOn()?`<span class="hdl slgr" data-shot="${x.id}" aria-hidden="true">⋮⋮</span>`:'')+field(row,c,text(x,c),c==='sh'&&!x?sc+seqNextShot(sc):'');
  const td=(row,x,c,sc)=>`<td data-col="${c}"${NUM.includes(c)?' class="r"':''}>${inner(row,x,c,sc)}</td>`;
  const rowHTML=(x,C)=>`<tr data-cm="shot:${x.id}" data-shot="${x.id}" class="sqr slr${seqSel===x.id?' sel':''}">${C.map(c=>td(x.id,x,c[0],x.sc)).join('')}</tr>`;
  const newHTML=(sc,C)=>can()?`<tr class="slr new" data-new="${esc(sc)}">${C.map(c=>td('new:'+sc,null,c[0],sc)).join('')}</tr>`:'';
  const head=(sc,s)=>`Sc ${esc(sc)}${s.set?' · '+esc(s.set):''}${s.ie?' · '+esc(s.ie):''}${s.dn?' · '+esc(s.dn):''}${s.e8!=null?' · '+pages(s.e8)+' pg':''}`;
  const scenes=()=>[...new Set([...Object.keys(S),...Object.values(SEQ.shots).map(x=>String(x.sc))])].sort(scCmp);
  // anything that would change the page around the cells: when it differs, the page is drawn whole
  const ctx=()=>JSON.stringify([page,GroveBoard.tool(),seqSel,cols().map(c=>c[0]),dragOn(),window.GroveSplit&&GroveSplit.active()?GroveSplit.state():0,scenes().map(k=>head(k,S[k]||{})),can()]);
  function html(){const by={};seqShots().forEach(x=>(by[x.sc]=by[x.sc]||[]).push(x));const C=cols();const fix=C.reduce((a,c)=>a+c[2],0);ctxNow=ctx();stale=false;
    let h=`<div class="ph1"><h1>Shot List</h1></div><div class="sqbar"><button class="btn or" onclick="seqAdd()">+ Shot</button>${colBtn('sl')}${window.GroveSPS?GroveSPS.btn():''}</div>
    <div class="slw"><table class="sqt sl" style="--fix:${fix}"><colgroup>${C.map(c=>c[2]?`<col style="width:calc(${c[2]}px*var(--k))">`:'<col>').join('')}</colgroup><thead><tr>${C.map(c=>`<th${NUM.includes(c[0])?' class="r"':''}>${c[1]}</th>`).join('')}</tr></thead><tbody>`;
    for(const sc of scenes())h+=`<tr class="sqsc" data-scn="${esc(sc)}"><td colspan="${C.length}"><button type="button" class="slhd">${head(sc,S[sc]||{})}</button><button class="sqadd" onclick="seqAdd('${esc(sc)}')">+ Shot</button></td></tr>`+(by[sc]||[]).map(x=>rowHTML(x,C)).join('')+newHTML(sc,C)+(window.GroveSuggest?GroveSuggest.row(sc,C.length):'')+(window.GroveSB?GroveSB.dropRow(sc,C.length):'');
    return h+'</tbody></table></div>'}

  // ---------- the table brought up to date in place
  const isF=t=>!!(t&&t.classList&&t.classList.contains('slf'));
  const active=()=>{const a=document.activeElement;return isF(a)&&document.contains(a)?a:null};
  const dirty=i=>i.value!==i.defaultValue;
  const put=(i,v)=>{i.defaultValue=v;if(i.value!==v)i.value=v;words(i.parentNode,v,i.placeholder);i.__dirty=false};
  function patchRow(tr,x){for(const t of tr.children){const c=t.dataset.col;if(!c)continue;
      if(CLICK[c]){const h=CLICK[c](x),k=x.id+'|'+c;if((HT.get(k)!==h||h&&!t.firstChild)&&!t.contains(document.activeElement)){t.innerHTML=h;HT.set(k,h);if(c==='bd'&&window.GroveSB)GroveSB.fill(t)}continue}
      const i=t.querySelector('.slf'),v=text(x,c);if(!i){const g=t.querySelector('.slg');if(g&&g.firstChild.textContent!==v+'\u200b')words(g,v);continue}if(i===document.activeElement&&dirty(i)){i.defaultValue=v;continue}if(i.defaultValue!==v||!dirty(i)&&i.value!==v){const on=i===document.activeElement;put(i,v);if(on)i.select()}}}
  function patch(){const tb=$m().querySelector('table.sl tbody');if(!tb)return false;const C=cols();let lost=null;
    for(const tr of [...tb.querySelectorAll('tr[data-shot]')]){const x=SEQ.shots[tr.dataset.shot];if(x){patchRow(tr,x);continue}
      if(tr.contains(document.activeElement)){let n=tr;while(n&&!n.dataset.new)n=n.nextElementSibling;lost=[n&&n.dataset.new,document.activeElement.dataset.c]}tr.remove()}
    const have=new Set([...tb.querySelectorAll('tr[data-shot]')].map(t=>t.dataset.shot));
    for(const x of seqShots())if(!have.has(x.id)){const n=tb.querySelector(`tr[data-new="${CSS.escape(String(x.sc))}"]`);if(n){n.insertAdjacentHTML('beforebegin',rowHTML(x,C));if(io)io.observe(n.previousElementSibling)}}
    for(const n of tb.querySelectorAll('tr[data-new]')){const g=n.querySelector('.slg[data-c="sh"]'),i=g.querySelector('.slf'),ph=n.dataset.new+seqNextShot(n.dataset.new);if(i)i.placeholder=ph;words(g,i?i.value:'',ph)}
    if(window.GroveSuggest)GroveSuggest.patch(tb,C.length);
    if(lost&&lost[0]!=null){wake(rowOf('new:'+lost[0]));const f=document.getElementById(fid('new:'+lost[0],lost[1]));if(f)go(f)}return true}
  function panel2(){const pp=document.getElementById('pp');if(!pp||!seqSel||!SEQ.shots[seqSel]||!pp.firstChild||pp.contains(document.activeElement))return;const P=document.getElementById('panel'),y=P.scrollTop,ln=document.getElementById('lnbox'),ly=ln?ln.scrollTop:0;
    pp.innerHTML=`<div class="pclose" onclick="seqSel=null;render()">✕</div>`+seqPanel();if(window.GroveImg)GroveImg.fill(pp);if(window.GroveSB)GroveSB.fill(pp);P.scrollTop=y;const l2=document.getElementById('lnbox');if(l2)l2.scrollTop=ly}
  // the Schedule and the shooting orders follow (a new shot onto its day, a shot moved to another day)
  function flow(){let E=window._E=evaluate(BOARD);if(window.seqFlow&&seqFlow(E)){window._flowed=1;E=window._E=evaluate(BOARD)}if(window.GroveSeqSync)GroveSeqSync.sync();window._E=evaluate(BOARD)}
  function after(one){if(one)patchRow(one.closest('tr'),SEQ.shots[one.dataset.row]);else patch();panel2();if(window.GroveSplit&&GroveSplit.others)GroveSplit.others('Shot List');stale=true;paint()}
  // a redraw asked for while a cell has the cursor
  function soft(){flow();after();saveSoon()}
  let drawing=0;
  {const _r=render;render=function(){if(typeof PROD!=='undefined'&&PROD&&SEQ&&!drawing){const a=active();if(a&&$m().contains(a)&&ctx()===ctxNow){soft();return}}
      drawing++;const a0=active(),k0=a0&&a0.dataset.row;try{return _r.apply(this,arguments)}finally{drawing--;if($m())$m().classList.toggle('sqpg',!!$m().querySelector('table.sl,table.so'));if(typeof PROD!=='undefined'&&PROD&&SEQ&&$m()&&$m().querySelector('table.sl')){watch();if(k0)wake(rowOf(k0))}if(op&&!document.contains(op.i))close();if(!drawing)paint()}}}
  // the whole page (the order of renamed shots, the badges) once the cursor has left the table
  let lt=0,down=false;
  for(const n of ['pointerdown','pointerup','pointercancel'])document.addEventListener(n,()=>{down=n==='pointerdown'},true);
  function settle(){clearTimeout(lt);lt=setTimeout(()=>{if(!stale||active())return;const a=document.activeElement;if(down||a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)){settle();return}
      const m=$m();if(typeof PROD==='undefined'||!PROD||!m||!m.querySelector('table.sl')){stale=false;return}render()},300)}

  // ---------- saving a cell
  let say=t=>{if(typeof toast==='function')toast(t)};
  // what was typed, as values. pick = the highlighted choice, which stands for the last thing typed
  function read(sc,c,v,x,pick,whole){v=v.replace(/\s*\n\s*/g,c==='act'?'\n':MANY.includes(c)?', ':' ').trim();if(c==='gne'&&whole)v=v.replace(/;/g,',');
    if(c==='act')return {set:y=>{y.act=v}};
    if(NUM.includes(c)){if(!v)return {set:y=>{y[c]=null}};const n=/^=/.test(v)&&window.GroveKeys?GroveKeys.math(v):+v.replace(/\s*min$/i,'');return n==null||isNaN(n)||n<0?{bad:''}:{set:y=>{y[c]=n}}}
    if(c==='sh'){let n=v.toUpperCase();const p=String(sc).toUpperCase();n=n.startsWith(p)&&n.length>p.length?n.slice(p.length):n.replace(/^\d+(?=[A-Z])/,'');n=n.trim();if(!n||n===p)return {bad:''};
      if(Object.values(SEQ.shots).some(y=>y!==x&&scBase(y.sc)===scBase(sc)&&String(y.sh)===n))return {bad:`Sc ${scBase(sc)} already has a shot ${scBase(sc)}${n}`};return {set:y=>{y.sh=n}}}
    const L=offers(sc,c),F=GroveCombo.F[c],made=[];const bad=t=>c==='cast'?`“${t}” isn’t in Sc ${sc}’s cast`:c==='dp'?`Sc ${sc} has no featured extra “${t}”`:c==='sched'?`There is no Day ${t.replace(/^day\s*/i,'')}`:'';
    const one=t=>{const q=low(t);const own=x&&MAKE.includes(c)&&[].concat(x[c]||[]).find(y=>low(y)===q);if(own)return own;
      if(chosen&&chosen.c===c&&chosen.s.some(y=>low(y)===q)){const y=chosen.s.find(y=>low(y)===q);if(!L.some(o=>o.v===y))made.push(y);return y}
      const m=c==='sched'?L.filter(o=>o.t===q.replace(/^day\s*/,'')||low(o.l)===q):whole&&F&&c!=='lens'?L.filter(o=>low(o.v)===q):find(L,q);if(m.length)return m[0].v;if(F){made.push(t);return t}return undefined};
    const parts=MANY.includes(c)?v.split(c==='cast'&&/^[\d\s,&]+$/.test(v)?/[\s,&]+/:',').map(t=>t.trim()).filter(Boolean):v?[v]:[];const out=[],miss=[];const idg=c==='gne'&&x?lpIdGear(x):[],seen=[];
    for(let i=0;i<parts.length;i++){if(idg.length){const t=pick&&i===parts.length-1?pick.v:parts[i],g=idg.find(g=>lpSameGE(g,t));if(g){seen.push(g);continue}}if(c==='gne'&&!(pick&&i===parts.length-1)){const g=same(parts[i]);if(g){g.forEach(v=>{if(!out.includes(v)&&!idg.some(g=>lpSameGE(g,v)))out.push(v)});continue}if(whole)parts[i]=parts[i].replace(/\.$/,'')}
      const val=pick&&i===parts.length-1?(pick.nw&&made.push(pick.v),pick.v):one(parts[i]);if(val===undefined){miss.push(parts[i]);continue}if(!out.some(o=>String(o)===String(val)))out.push(val)}
    // one that isn't in the scene doesn't cost the others
    if(miss.length){if(!out.length)return {bad:bad(miss[0])};say(miss.map(bad).join(' · '))}
    {const gone=idg.filter(g=>!seen.includes(g));if(gone.length&&!whole)say(`${gone.join(', ')}: on Light ID ${x.light}`)}
    return {set:y=>{made.forEach(m=>{if(F&&!F.list().includes(m))F.add(m)});
      if(c==='type'||c==='mv'||c==='gne'||c==='dp')y[c]=out;else if(c==='cast')y.cast=out.sort((a,b)=>a-b);else if(c==='reset')y.reset=out[0]||'Normal';else if(c==='sched')seqPlace([y.id],out[0]);else y[c]=out[0]||''}}}
  // "Same as 2A" takes what 2A has
  const same=t=>{const m=/^same\s+(?:g&e\s+)?as\s+(?:shot\s+)?(\S+?)\.?$/i.exec(t),y=m&&Object.values(SEQ.shots).find(s=>low(String(s.sc)+(s.sh??''))===low(m[1]));return y?lpShown(y):null};
  let chosen=null;
  function saved(fn){const h=H();saveNow();if(h&&h.undoStep)h.undoStep();fn();saveNow();if(h&&h.undoStep)h.undoStep()}
  // put a value on a shot; a blank row becomes the shot. Returns false when it couldn't be used.
  function set(i,v,pick){const row=i.dataset.row,c=i.dataset.c,isNew=row.startsWith('new:'),x=isNew?null:SEQ.shots[row];if(!isNew&&!x||!can())return false;const sc=isNew?row.slice(4):String(x.sc);
    const r=read(sc,c,v,x,pick);if(r.bad!=null){if(r.bad)say(r.bad);put(i,text(x,c));return false}
    saved(()=>{let y=x;if(isNew){y=seqNew(seqId(),sc);while(SEQ.shots[y.id])y.id=seqId();SEQ.shots[y.id]=y;turn(i.closest('tr'),y)}
      r.set(y);put(i,text(y,c));const all=isNew||c==='sched'||c==='sh';if(all&&c!=='sh'||isNew)flow();after(all?null:i)});return true}
  // the blank row turned into its shot, with a new blank row under it: the cells stay the same ones, so the cursor does too
  function turn(tr,y){const sc=tr.dataset.new;delete tr.dataset.new;tr.dataset.shot=y.id;tr.dataset.cm='shot:'+y.id;tr.className='sqr slr aw';
    for(const i of tr.querySelectorAll('.slf')){i.dataset.row=y.id;i.id=fid(y.id,i.dataset.c);i.removeAttribute('placeholder');i.setAttribute('aria-label',`Shot ${text(y,'sh')} ${NAME[i.dataset.c]}`)}
    if(dragOn()){const t=tr.querySelector('td[data-col="sh"]');if(t&&!t.querySelector('.slgr'))t.insertAdjacentHTML('afterbegin',`<span class="hdl slgr" data-shot="${y.id}" aria-hidden="true">⋮⋮</span>`)}
    tr.insertAdjacentHTML('afterend',newHTML(sc,cols()));wake(tr.nextElementSibling)}
  // leaving a cell (or a choice clicked in its list): what was typed counts
  function commit(i){const was=op&&op.i===i?op:null,pick=was&&was.hi>=0?was.L[was.hi]:null,key=!!was&&was.by==='key';if(was)close();
    if(!dirty(i)&&!(pick&&key))return;
    if(!i.value.trim()&&!pick&&i.dataset.row.startsWith('new:')){put(i,'');return}
    set(i,pick&&key&&!was.typed?add(i,pick):i.value,pick);chosen=null}
  // a choice added to what the cell already says
  const add=(i,o)=>{if(!MANY.includes(i.dataset.c))return o.t;const P=i.value.split(',').map(t=>t.trim()).filter(Boolean);if(op&&op.typed&&P.length&&!/,\s*$/.test(i.value))P.pop();return P.concat(o.t).join(', ')};

  // ---------- the list under a cell
  let op=null,box=null;
  function close(){if(box){box.remove();box=null}if(op){op.i.setAttribute('aria-expanded','false');op=null}}
  function open(i,typed){const c=i.dataset.c;if(!LIST.includes(c)||i.readOnly){close();return}const row=i.dataset.row,sc=row.startsWith('new:')?row.slice(4):String((SEQ.shots[row]||{}).sc);
    let L=offers(sc,c);const many=MANY.includes(c),parts=i.value.split(',').map(low);const q=typed?(many?parts[parts.length-1]:low(i.value)):'';const had=many?(typed?parts.slice(0,-1):parts):[];
    L=L.filter(o=>!had.includes(low(o.t))&&!had.includes(low(o.l)));if(q){const all=L;L=c==='sched'?all.filter(o=>o.t.startsWith(q.replace(/^day\s*/,''))):find(all,q);if(MAKE.includes(c)&&!offers(sc,c).some(o=>low(o.v)===q)){const v=(many?i.value.split(',').pop():i.value).trim();L.push({v,l:v,t:v,nw:1})}}
    if(!L.length){close();if(LIST.includes(c))op=null;return}
    if(!op||op.i!==i){close();op={i}}op.L=L;op.typed=!!typed;op.by='';op.hi=q?0:-1;if(!typed&&!many&&i.value){const n=L.findIndex(o=>low(o.t)===low(i.value));op.cur=n}else op.cur=-1;draw()}
  function draw(){if(!box){box=document.createElement('div');box.className='gcbl sll';box.setAttribute('role','listbox');document.body.appendChild(box);
      box.addEventListener('mousedown',ev=>ev.preventDefault());box.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse')ev.preventDefault()});
      box.addEventListener('click',ev=>{const o=ev.target.closest('.o');if(!o||!op)return;const i=op.i,p=op.L[+o.dataset.n];if(p.nw)(chosen=chosen&&chosen.c===i.dataset.c?chosen:{c:i.dataset.c,s:[]}).s.push(p.v);
        const v=add(i,p);close();if(document.activeElement!==i)i.focus({preventScroll:true});set(i,v,p);if(MANY.includes(i.dataset.c)){open(i);i.setSelectionRange(i.value.length,i.value.length)}})}
    box.innerHTML=op.L.map((o,n)=>`<div class="o${n===op.hi?' hi':''}${o.nw?' nw':''}${n===op.cur?' cur':''}" role="option" aria-selected="${n===op.hi}" data-n="${n}"><span>${o.nw?`Create “${esc(o.v)}”`:esc(o.l)}</span></div>`).join('');op.i.setAttribute('aria-expanded','true');place();
    const h=box.children[op.hi>=0?op.hi:op.cur];if(h){const b=box;b.scrollTop=Math.max(0,h.offsetTop-b.clientHeight/2)}}
  function place(){if(!op||!box)return;const a=op.i.getBoundingClientRect();if(a.bottom<0||a.top>innerHeight){box.style.visibility='hidden';return}box.style.visibility='';
    const w=Math.max(170,a.width);box.style.width=w+'px';box.style.left=Math.max(6,Math.min(a.left,innerWidth-w-6))+'px';const V=window.visualViewport,top=V?V.offsetTop:0,bot=V?Math.min(innerHeight,V.offsetTop+V.height):innerHeight;
    const dn=bot-a.bottom-8,up=a.top-top-8;box.style.maxHeight='232px';const h=box.offsetHeight,below=h<=dn||dn>=up;box.style.maxHeight=Math.max(80,Math.min(232,below?dn:up))+'px';box.style.top=(below?a.bottom:a.top-box.offsetHeight)+'px'}
  addEventListener('scroll',ev=>{if(op&&!(box&&box.contains(ev.target)))place()},true);addEventListener('resize',place);if(window.visualViewport)visualViewport.addEventListener('resize',place);

  // ---------- moving between cells
  function go(i,end){if(!i)return false;i.focus({preventScroll:true});if(end)i.setSelectionRange(i.value.length,i.value.length);else i.select();i.closest('td').scrollIntoView({block:'nearest',inline:'nearest'});place();return true}
  const fs=tr=>[...wake(tr).querySelectorAll('.slf')];
  const step=(tr,d)=>{do{tr=d>0?tr.nextElementSibling:tr.previousElementSibling}while(tr&&!tr.classList.contains('slr'));return tr};
  function across(i,d){const tr=i.closest('tr'),L=fs(tr),n=L.indexOf(i)+d;if(L[n])return L[n];const t=step(tr,d);if(!t)return null;const M=fs(t);return d>0?M[0]:M[M.length-1]}
  const under=(i,d)=>{const t=step(i.closest('tr'),d);return t&&fs(t).find(f=>f.dataset.c===i.dataset.c)};

  // the scene last typed in (N adds the next shot to it)
  let lastSc=null;const scene=()=>{const a=document.activeElement,tr=a&&a.closest&&a.closest('.slr');const sc=tr?(tr.dataset.shot?(SEQ.shots[tr.dataset.shot]||{}).sc:tr.dataset.new):lastSc;return sc!=null&&(S[sc]||seqShots().some(x=>String(x.sc)===String(sc)))?String(sc):null};
  let byMouse=null;
  document.addEventListener('pointerdown',ev=>{const t=ev.target;byMouse=isF(t)&&t!==document.activeElement?t:null},true);
  document.addEventListener('focusin',ev=>{const t=ev.target;if(!isF(t))return;if(!document.getElementById('main').contains(t))return;open(t,dirty(t));const tr=t.closest('tr');if(tr)lastSc=tr.dataset.shot?String((SEQ.shots[tr.dataset.shot]||{}).sc):tr.dataset.new;if(tr)GroveKeys._g&&GroveKeys._g.setStart(tr,GroveKeys._g.colIndex(t))});
  document.addEventListener('focusout',ev=>{const t=ev.target;if(!isF(t)||drawing||!document.contains(t))return;commit(t);if(op&&op.i===t)close();settle()});
  document.addEventListener('input',ev=>{const t=ev.target;if(!isF(t))return;words(t.parentNode,t.value,t.placeholder);if(LIST.includes(t.dataset.c))open(t,true)});
  // a first click picks the whole value, so typing replaces it; in Action it puts the cursor where it was clicked
  document.addEventListener('click',ev=>{const t=ev.target;if(!isF(t)||ev.button)return;const first=byMouse===t;byMouse=null;if(first&&t.dataset.c!=='act'&&t.selectionStart===t.selectionEnd)t.select();if(!first&&!op)open(t,dirty(t));
    const id=t.dataset.row;if(t.dataset.c==='sh'&&SEQ.shots[id]&&seqSel!==id&&!ev.shiftKey&&!ev.metaKey&&!ev.ctrlKey)panelOf(id,t.id)});
  // the shot's panel, with the row kept where it was on the screen
  function panelOf(id,k){const a=document.getElementById(k);const y=a?a.getBoundingClientRect().top:null;if(a&&dirty(a))commit(a);seqSel=id;if(page!=='Shot List'&&window.GroveSplit&&GroveSplit.active())page='Shot List';render();wake(rowOf(id));hold(k,y)}
  function hold(k,y){const fix=()=>{const b=document.getElementById(k);if(!b||y==null)return;const d=b.getBoundingClientRect().top-y;if(Math.abs(d)<1)return;let p=b.parentElement;while(p&&!(p.scrollHeight>p.clientHeight+1&&/(auto|scroll)/.test(getComputedStyle(p).overflowY)))p=p.parentElement;(p||document.scrollingElement).scrollTop+=d};
    const b=document.getElementById(k);if(b&&document.activeElement!==b){b.focus({preventScroll:true});b.select()}fix();requestAnimationFrame(fix)}

  window.addEventListener('keydown',ev=>{const i=ev.target;if(!isF(i)||ev.isComposing||i.readOnly)return;const k=ev.key,cmd=ev.metaKey||ev.ctrlKey;const eat=()=>{ev.preventDefault();ev.stopImmediatePropagation()};
    if(cmd){if(ev.altKey)return;
      if(k.toLowerCase()==='z'&&!dirty(i)){eat();ev.shiftKey?GroveKeys.redo():GroveKeys.undo();const a=active();if(a)open(a,dirty(a))}
      else if(k==='Enter'&&!ev.shiftKey){eat();commit(i);let t=i.closest('tr');while(t&&!t.dataset.new)t=step(t,1);if(t)go(fs(t).find(f=>f.dataset.c===(i.dataset.c==='sh'?'sh':'type'))||fs(t)[0])}
      else if(k.toLowerCase()==='i'&&!ev.shiftKey){const id=i.dataset.row;if(SEQ.shots[id]){eat();panelOf(id,i.id)}}
      return}
    if(k==='Tab'){const n0=across(i,ev.shiftKey?-1:1);commit(i);const n=across(i,ev.shiftKey?-1:1)||n0;if(n){eat();go(n)}return}
    if((k==='ArrowDown'||k==='ArrowUp')&&ev.shiftKey&&!ev.altKey&&i.dataset.c==='sh'){eat();commit(i);const O=shown(),n=O.indexOf(i.dataset.row)+(k==='ArrowDown'?1:-1);if(O.includes(i.dataset.row)&&O[n]){if(!SEL.length)anchor=i.dataset.row;pick(O[n],'run');at(O[n],'sh')}return}
    if(k==='Enter'&&SEL.length&&i.dataset.c==='sh'&&!dirty(i)&&!ev.shiftKey&&!ev.altKey){const f=document.querySelector('#slbar .gcbi');if(f){eat();f.focus({preventScroll:true});f.click();return}}
    if(k==='Enter'){if(ev.altKey){if(i.dataset.c==='act'){eat();i.setRangeText('\n',i.selectionStart,i.selectionEnd,'end');i.dispatchEvent(new Event('input',{bubbles:true}))}return}eat();commit(i);const n=under(i,ev.shiftKey?-1:1);if(n)go(n);else{close();i.select()}return}
    if(k==='Escape'){if(op||dirty(i)){eat();put(i,i.defaultValue);chosen=null;close();i.select()}return}
    if((k==='ArrowDown'||k==='ArrowUp')&&!ev.shiftKey&&!ev.altKey){const d=k==='ArrowDown'?1:-1;
      if(op&&op.i===i&&box){eat();op.by='key';op.hi=op.hi<0?(op.cur>=0?(op.cur+d+op.L.length)%op.L.length:d>0?0:op.L.length-1):(op.hi+d+op.L.length)%op.L.length;[...box.children].forEach((o,n)=>{o.classList.toggle('hi',n===op.hi);o.setAttribute('aria-selected',n===op.hi)});box.children[op.hi].scrollIntoView({block:'nearest'});return}
      if(i.dataset.c==='act'){const s=i.selectionStart,e=i.selectionEnd;if(s!==e&&!(s===0&&e===i.value.length))return;if(i.offsetHeight>34&&s===e)return}
      const n=under(i,d);if(n){eat();commit(i);go(n)}return}
    if((k==='ArrowLeft'||k==='ArrowRight')&&!ev.shiftKey&&!ev.altKey){const d=k==='ArrowRight'?1:-1;if(i.selectionStart!==i.selectionEnd||i.selectionStart!==(d>0?i.value.length:0))return ev.stopImmediatePropagation();commit(i);const n=across(i,d);if(n){eat();go(n)}return}
    ev.stopImmediatePropagation()},true);

  // ---------- cells copied from a spreadsheet
  // a cell with a line break (or a tab) in it comes in quotes; any other quote mark is the words' own (a 4" lens)
  function grid(t){const out=[[]];let p=0;t=t.replace(/\r\n?/g,'\n').replace(/\n+$/,'');
    while(p<=t.length){const r=out[out.length-1];let m=t[p]==='"'&&/^"((?:[^"]|"")*)"(?=[\t\n]|$)/.exec(t.slice(p,p+40000));if(m&&/[\t\n]/.test(m[1])){r.push(m[1].replace(/""/g,'"'));p+=m[0].length}
      else{let e=p;while(e<t.length&&t[e]!=='\t'&&t[e]!=='\n')e++;r.push(t.slice(p,e));p=e}
      if(p>=t.length)break;if(t[p]==='\n')out.push([]);p++}
    return out.map(r=>r.map(v=>v.trim()))}
  // a first row of column names: each column goes where its name says, in any order
  const HEAD={sc:'scene sc scenenumber sceneno',sh:'shot shotnumber shotno',type:'type shottype size shotsize',lens:'lens lenses',rig:'rig rigs support camerasupport',mv:'movement move cameramovement cameramove',gne:'ge gande gripelectric gripandelectric griplighting',
    act:'action actiononscreen description shotdescription whatitcovers',cast:'cast castids',dp:'featuredextras featuredextrasbg featuredextrasandbg dayplayers dayplayersbg dayplayersandbg',sched:'day shootday shootingday',blk:'blocking blockingmin',reh:'rehearsal rehearsalmin',tk:'takes',reset:'reset'};
  const headOf=v=>{const q=v.toLowerCase().replace(/[^a-z]/g,'');return q&&Object.keys(HEAD).find(c=>HEAD[c].split(' ').includes(q))};
  function header(r){const C=r.map(headOf);if(C.filter(Boolean).length<2||C.filter(Boolean).length*3<r.filter(Boolean).length)return null;return C.map((c,n)=>c&&C.indexOf(c)===n?c:null)}
  // "2A" → scene 2, shot A. null = no scene in it, 0 = a scene that isn't here
  function nameOf(v,K){const q=v.toUpperCase().replace(/\s+/g,'');if(!/^\d/.test(q))return null;const k=K.filter(k=>{const u=k.toUpperCase();return q.startsWith(u)&&/^[A-Z]/.test(q.slice(u.length))}).sort((a,b)=>b.length-a.length)[0];return k?{sc:k,sh:q.slice(k.length)}:0}
  // Rows that name their shot go to that shot, or make it in its scene. Rows that don't fill down from the cursor, and past the
  // scene's last shot they make new ones. All of it is one Undo step.
  function fill(i,G){const tr=i.closest('tr'),K=scenes(),home=tr.dataset.new!=null?tr.dataset.new:String(SEQ.shots[tr.dataset.shot].sc);const hd=header(G[0]),cut=hd?G[0].filter((v,n)=>v&&!hd[n]):[];const L=fs(tr).map(f=>f.dataset.c);
    const C=hd||L.slice(L.indexOf(i.dataset.c));if(hd)G=G.slice(1);const wide=C.slice(0,Math.max(0,...G.map(r=>r.length))).filter(Boolean).length>1;
    const ids=sc=>[...$m().querySelectorAll('tr[data-shot]')].map(t=>t.dataset.shot).filter(id=>SEQ.shots[id]&&String(SEQ.shots[id].sc)===sc);let sc=home,at=hd?null:tr.dataset.shot||null,first=null;const gone=[],was=say;const told=[];say=t=>{if(t)told.push(t)};
    const look=(sc,n)=>Object.values(SEQ.shots).find(y=>String(y.sc)===sc&&String(y.sh).toUpperCase()===n);
    try{saved(()=>{const days=[];for(const r of G){if(!r.some(Boolean)){if(at){const M=ids(sc);at=M[M.indexOf(at)+1]||null}continue}
        const V={};C.forEach((c,n)=>{if(c&&r[n]!=null)V[c]=r[n]});let named=false;
        if(V.sc){const q=V.sc.replace(/^(sc|scene)\.?\s*/i,'').toUpperCase().replace(/\.0$/,'');const k=K.find(k=>k.toUpperCase()===q);if(!k){sc=null;gone.push(q);continue}if(k!==sc){sc=k;at=null}}
        let y=null;if(V.sh){const n=nameOf(V.sh,V.sc?[sc]:K);if(n===0&&!V.sc&&!/^\d+$/.test(V.sh)){gone.push(V.sh.toUpperCase().replace(/[A-Z]+$/,''));continue}
          if(n&&(wide||n.sc!==sc)||!n&&wide&&sc!=null&&/^[A-Z]/i.test(V.sh)){const t=n||{sc,sh:V.sh.toUpperCase()};named=true;sc=t.sc;y=look(sc,t.sh)||null}}
        if(sc==null){continue}
        if(!named&&at)y=SEQ.shots[at];const nw=!y;if(nw){y=seqNew(seqId(),sc);while(SEQ.shots[y.id])y.id=seqId();SEQ.shots[y.id]=y}
        for(const c of C){if(!c||c==='sc'||V[c]==null)continue;const v=V[c];if(!v&&(nw||named||hd))continue;if(v===text(y,c))continue;const q=read(sc,c,v,y,null,true);if(q.bad!=null){if(q.bad)told.push(q.bad);continue}if(c==='sched')days.push([y,q]);else q.set(y)}
        first=first||y.id;if(nw)at=null;else{const M=ids(sc);at=M[M.indexOf(y.id)+1]||null}}
      flow();if(days.length){days.forEach(([y,q])=>q.set(y));flow()}after(null)})}finally{say=was}
    const un=a=>[...new Set(a)];const T=[];if(gone.length)T.push(`Not here: ${un(gone).map(k=>'Sc '+k).join(', ')}`);T.push(...un(told).slice(0,3));if(cut.length)T.push(`Columns not used: ${un(cut).join(', ')}`);if(T.length)say(T.join(' · '));
    return first}
  window.addEventListener('paste',ev=>{const i=ev.target;if(!isF(i)||i.readOnly)return;const D=ev.clipboardData,t=(D&&D.getData('text/plain'))||'',sheet=/<t[dr][\s>]/i.test((D&&D.getData('text/html'))||'');const G=grid(t);
    // words from anywhere else go in as words
    if(G.length===1&&G[0].length===1&&!/^"[^]*\n/.test(t)||!/\t/.test(t)&&i.dataset.c==='act'&&!sheet){ev.stopImmediatePropagation();return}
    ev.preventDefault();ev.stopImmediatePropagation();close();put(i,i.defaultValue);const c=i.dataset.c,id=fill(i,G);if(id){const tr=wake(rowOf(id)),f=tr&&(fs(tr).find(f=>f.dataset.c===c)||fs(tr)[0]);if(f)go(f)}else if(document.contains(i))go(i)},true);

  // ---------- picking several shots: ⇧click or ⌘click a shot's letter, ⇧↑ ⇧↓ from it, or a scene's heading. What they all share in
  // G&E is in the bar at the bottom: adding there adds it to every one of them, ✕ takes it off every one
  let SEL=[],anchor=null,base=[],first=null;
  const shown=()=>[...$m().querySelectorAll('table.sl tr[data-shot]')].map(t=>t.dataset.shot);
  const letter=t=>{const g=t.closest&&t.closest('table.sl tr[data-shot] td[data-col=sh]');return g&&g.parentNode.dataset.shot};
  // ⌘click works anywhere in the row
  const rowAt=t=>{const r=t.closest&&!t.closest('button,select,a,.slgr,td[data-col=bd]')&&t.closest('table.sl tr[data-shot]');return r&&r.dataset.shot};
  function pick(id,how){const O=shown();if(window.GroveSeqDrag&&GroveSeqDrag.picked().length)GroveSeqDrag.clear();
    if(how==='run'){if(!anchor||!O.includes(anchor)){const a=document.activeElement,r=isF(a)&&SEQ.shots[a.dataset.row]?a.dataset.row:seqSel;anchor=r&&O.includes(r)?r:id}let a=O.indexOf(anchor),b=O.indexOf(id);if(a>b)[a,b]=[b,a];const run=O.slice(a,b+1);SEL=O.filter(x=>run.includes(x)||base.includes(x))}
    // the shot clicked first, anywhere in its row, counts as the first one picked, as in Finder
    else{if(how==='one'&&!SEL.length&&first&&first!==id&&O.includes(first)&&!touch())SEL=[first];SEL=O.filter(x=>x===id?!SEL.includes(id):SEL.includes(x));anchor=id;base=SEL.slice()}first=null;paint()}
  function pickScene(sc){const O=shown(),M=O.filter(id=>String(SEQ.shots[id].sc)===sc);if(!M.length)return;if(window.GroveSeqDrag&&GroveSeqDrag.picked().length)GroveSeqDrag.clear();const all=M.every(id=>SEL.includes(id));SEL=O.filter(id=>M.includes(id)?!all:SEL.includes(id));anchor=M[0];base=SEL.slice();first=null;paint()}
  const unpick=()=>{if(!SEL.length)return;SEL=[];anchor=null;base=[];first=null;paint()};
  const shared=()=>{const L=SEL.map(id=>SEQ.shots[id]).filter(Boolean);return L.length?(L[0].gne||[]).filter(g=>L.every(x=>(x.gne||[]).includes(g))):[]};
  // the bar's field reads and writes this (grove-combo.js, id 'pick')
  const many={get gne(){return shared()},get pre(){const L=SEL.map(id=>SEQ.shots[id]).filter(Boolean),o=shared();return L.length?lpShown(L[0]).filter(g=>!o.includes(g)&&L.every(x=>lpShown(x).some(v=>lpSameGE(v,g)))):[]}};
  function manyPut(add,del){const L=SEL.map(id=>SEQ.shots[id]).filter(Boolean);if(!L.length||!can())return;saved(()=>{for(const x of L){x.gne=(x.gne||[]).filter(g=>g!==del);if(add&&!lpShown(x).some(g=>lpSameGE(g,add)))x.gne.push(add)}flow();after(null)});settle()}
  function each(){const r=lpEachSetup(SEL.slice()),M=r.made,left=[r.none&&`${r.none} with no G&E`,r.had&&`${r.had} already on a Light ID`].filter(Boolean).join(', ');
    say([M.length>3?`${M.length} new Light IDs`:M.length?`New Light ID${M.length>1?'s':''} ${M.join(', ')}`:'No new Light IDs',left&&`Skipped ${left}`].filter(Boolean).join(' · '));paint()}
  function paint(){const t=typeof PROD!=='undefined'&&PROD&&SEQ&&$m()&&$m().querySelector('table.sl');if(!t){SEL=[];anchor=null;base=[];first=null}else if(SEL.length){const O=shown();SEL=O.filter(id=>SEL.includes(id))}
    if(t)for(const tr of t.querySelectorAll('tr[data-shot]'))tr.classList.toggle('pkd',SEL.includes(tr.dataset.shot));
    let b=document.getElementById('slbar');const on=SEL.length&&can();document.body.classList.toggle('slpk',!!on);if(!on){if(b){GroveCombo.close();b.remove()}return}
    if(!b){b=document.createElement('div');b.id='slbar';b.setAttribute('role','group');b.setAttribute('aria-label','Picked shots');document.body.appendChild(b);b.innerHTML='<b></b><span class="nm"></span><label class="ge">G&amp;E</label><div class="fd"></div><select class="lt" aria-label="Light ID for the picked shots"></select><button type="button" class="btn sps">Send To Shot Plot</button><button type="button" class="btn">Clear</button>';b.lastChild.onclick=unpick;b.querySelector('.sps').onclick=()=>GroveSPS.open('pick',SEL.slice());b.querySelector('.lt').onchange=ev=>{const v=ev.target.value,n=SEL.length;if(v==='-')return;if(v==='__each'){each();return}const L=lpAssign(SEL.slice(),v==='none'?'':v);if(v==='__new')say(`${n} shot${n===1?'':'s'} on Light ID ${L}`)}}
    b.querySelector('.sps').hidden=!(window.GroveSPS&&GroveSPS.on());
    b.children[0].textContent=`${SEL.length} shot${SEL.length===1?'':'s'} selected`;b.children[1].textContent=SEL.map(id=>shotNm(SEQ.shots[id])).join(', ');
    {const X=SEL.map(id=>SEQ.shots[id].light||'').map(l=>SEQ.key[l]?l:''),one=X.every(l=>l===X[0])?X[0]:null,lt=b.querySelector('.lt');const lh=`<option value="-">Light ID…</option>${lpChoices().map(c=>`<option value="${esc(c.L)}">Light ID ${esc(c.L)}${c.t?' · '+esc(c.t):''}</option>`).join('')}<option value="__new">New Light ID</option>${SEL.length>1?'<option value="__each">New Light ID For Each Setup</option>':''}${X.some(Boolean)?'<option value="none">No Light ID</option>':''}`;if(lt.__h!==lh){lt.innerHTML=lh;lt.__h=lh}lt.value=one||'-'}
    const h=GroveCombo.html('pick','gne','G&E for the picked shots'),fd=b.children[3],a=fd.querySelector('.gcbi');if(fd.__h!==h&&!(a&&a===document.activeElement&&a.value)){const had=a&&a===document.activeElement;fd.innerHTML=h;fd.__h=h;if(had)fd.querySelector('.gcbi').focus({preventScroll:true})}
    // a message shows above the bar, not behind it
    document.body.style.setProperty('--slh',b.offsetHeight+'px')}
  document.addEventListener('mousedown',ev=>{const id=letter(ev.target)||(ev.metaKey||ev.ctrlKey)&&rowAt(ev.target);if(id&&can()&&!ev.target.closest('.slgr')&&(ev.shiftKey||ev.metaKey||ev.ctrlKey||SEL.length))ev.preventDefault()},true);
  window.addEventListener('click',ev=>{if(ev.button||!ev.target.closest||!can())return;const t=ev.target,h=t.closest('.slhd');if(h){pickScene(h.closest('tr').dataset.scn);return}
    const id=letter(t)||(ev.metaKey||ev.ctrlKey)&&rowAt(t);if(!id)return;const mod=ev.shiftKey?'run':ev.metaKey||ev.ctrlKey?'one':'';if(mod||SEL.length){ev.preventDefault();ev.stopImmediatePropagation();const a=active();if(a){byMouse=null;a.blur()}pick(id,mod||'one');return}anchor=first=id;base=[]},true);
  // the row last clicked, until something is typed
  window.addEventListener('click',ev=>{if(ev.button||ev.shiftKey||ev.metaKey||ev.ctrlKey||SEL.length)return;const r=ev.target.closest&&ev.target.closest('table.sl tr[data-shot]');first=r?r.dataset.shot:null;if(r){anchor=first;base=[]}},true);
  document.addEventListener('input',()=>{first=null},true);
  // ⌘ or ⇧ held to pick: the open list gets out of the way of the rows under it
  window.addEventListener('keydown',ev=>{if(/^(Meta|Control|Shift)$/.test(ev.key)&&op&&box&&!dirty(op.i)&&op.by!=='key')close()},true);
  window.addEventListener('keydown',ev=>{if(ev.key!=='Escape'||!SEL.length)return;const a=document.activeElement;if(isF(a)&&(op||dirty(a))||document.querySelector('#gkHelp,#gkAsk,.modal,#mdl,.gs2p.on'))return;const c=a&&a.closest&&a.closest('#slbar');if(c&&(a.value||a.getAttribute('aria-expanded')==='true'))return;ev.preventDefault();ev.stopImmediatePropagation();const id=SEL[0];unpick();if(c)at(id,'sh')},true);

  // closing or hiding the page with something half typed keeps it
  const bye=()=>{const a=active();if(a&&dirty(a)){try{commit(a)}catch(x){}}};addEventListener('pagehide',bye,true);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')bye()},true);

  const css=`
  .slw{overflow-x:auto;margin:0 0 35vh -40px;padding-left:40px}
  .sqt.sl{--k:1;table-layout:fixed;margin:0;min-width:calc((var(--fix) + 138)*1px*var(--k))}.sqt.sl th{white-space:normal;line-height:1.2;padding:6px 4px}.sqt.sl .slr.aw td{height:1px}.sqt.sl .slr td{padding:0;vertical-align:top;position:relative}
  .sqt.sl td[data-col=bd]{padding:5px 4px}.sqt.sl td[data-col=pk]{padding:6px 4px}.sqt.sl td[data-col=bd] .sb-th{flex-wrap:wrap}.sqt.sl td[data-col=pk] .sqpk{white-space:normal;text-align:left;line-height:1.2}
  .sqt.sl .slr{cursor:default}.sqt.sl .sqr:hover td{background:#fbf6ef}.sqt.sl .sqr.sel td{background:#fff8f1}
  .slg{display:block;min-height:33px}.slg.on{display:grid;height:100%}.slt,.slf{grid-area:1/1;font:12.5px/17px Lato,sans-serif;padding:8px 5px;margin:0;border:0;white-space:pre-wrap;overflow-wrap:anywhere;box-sizing:border-box;min-width:0;width:100%;color:#111;text-align:left}
  .slt{display:block;pointer-events:none}.slt.ph{font-style:italic;font-weight:400!important}.slg.on .slt{visibility:hidden}.slf{background:transparent;resize:none;overflow:hidden;height:100%;border-radius:0;display:block;-webkit-appearance:none;appearance:none}
  .slf:focus,.slf:focus-visible{outline:0!important;background:#fff;box-shadow:inset 0 0 0 2px #bd5103}.slf::placeholder{color:#111;opacity:1;font-style:italic;font-weight:400}
  .slg.r .slt,.slg.r .slf{text-align:right}td[data-col=sh] .slt,td[data-col=sh] .slf{font-weight:900}.sqr td[data-col=sh] .slf{cursor:pointer}.sqr td[data-col=sh] .slf:focus{cursor:text}
  .slgr{position:absolute;right:0;top:0;width:17px;height:33px;display:flex;align-items:center;justify-content:center;z-index:2;font-size:12px}
  .sll{z-index:97}.sll .o>span{padding:6px 9px}
  @media(min-width:701px){.sqt.sl .slr td[data-col=sh]{position:sticky;left:0;z-index:3}.sl td[data-col=sh]{background:#fff}.sl .slr td[data-col=sh]::before{content:'';position:absolute;left:-40px;width:40px;top:0;bottom:0;background:#f4f1ea;z-index:-1}.slhd{position:sticky;left:8px}}
  @media(min-width:701px) and (max-width:1360px){.sqt.sl{--k:.95}}
  @media(max-width:700px){.sqt.sl{--k:1.45}.slt,.slf{font-size:16px;line-height:21px;padding:9px 6px}.slg{min-height:39px}.main.sqpg{padding-right:10px!important}}
  
  .sl .sqsc .slhd{border:0;background:none;padding:0;margin:0;font:inherit;color:inherit;text-align:left;letter-spacing:inherit;text-transform:inherit;cursor:pointer}
  .sqt.sl .slr.pkd td,.sqt.sl .slr.pkd:hover td{background:#f6e3d4}.sqt.sl .slr.pkd td[data-col=sh]{box-shadow:inset 4px 0 0 #bd5103}
  #slbar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:60;background:#111;color:#fff;display:flex;gap:10px;align-items:center;padding:10px 14px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:13px Lato,sans-serif;width:max-content;max-width:min(92vw,900px);box-sizing:border-box}
  #slbar>b{white-space:nowrap}#slbar .nm{flex:0 1 auto;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:100px}#slbar .ge{font-weight:900;color:#fff;margin:0;white-space:nowrap}#slbar .fd{flex:1 1 240px;min-width:200px;color:#111}#slbar .gcbx.mul{margin:0;max-height:96px;overflow:auto}#slbar .btn{background:#fff;color:#111}#slbar .lt{font:700 13px Lato,sans-serif;color:#111;background:#fff;border:0;padding:6px;width:130px;flex:0 0 auto}
  body.slpk .slw{padding-bottom:90px}body.slpk #toast{bottom:calc(var(--slh,52px) + 30px);z-index:61}
  @media(max-width:700px){#slbar{left:8px;right:8px;bottom:8px;transform:none;width:auto;max-width:none;flex-wrap:wrap}#slbar .nm{flex:1 1 60px;max-width:none}#slbar .ge{display:none}#slbar .fd{order:5;flex:1 1 100%}#slbar .lt{order:6;flex:1 1 100%;font-size:16px;padding:9px 8px}#slbar .btn{padding:8px 14px}}
  @media print{.slr.new,.slgr,#slbar{display:none!important}.sqt.sl .slr.pkd td{background:none;box-shadow:none!important}}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  // the cursor in one shot's cell (+ Shot, N)
  function at(id,c){wake(rowOf(id));const i=document.getElementById(fid(id,c))||document.getElementById(fid(id,'sh'));if(i)go(i)}
  window.GroveShots={grid,many,manyPut,picked:()=>SEL.slice(),unpick,html,at,saved,scene,wake:row=>{const L=row?[rowOf(row)]:$m().querySelectorAll('.slr');for(const t of L)wake(t)}};
})();
