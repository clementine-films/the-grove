/* The Grove — print pages.
   Every report is laid out into real letter pages (portrait or landscape) before it's shown. The preview shows those
   exact pages and printing sends the same pages, so what you see is where the pages break.
   Rules: nothing is shrunk to fit. A stripboard day and a Day Schedule scene block move whole to the next page; they
   split only when one alone is taller than a page. Long tables carry their headings onto the next page. */
(function(){
  const IN=96, M=0.4, FOOT=0.34;                       // page margin and footer band, inches
  const SZ={landscape:[11,8.5],portrait:[8.5,11]};
  const KEEP='.sqkeep,.dayblock,.dsblk,.prsum,.prhd,.dsh,.dstl,.dsban,.dseod,.prbx,.prbdh,.calwrap,.cald,img,svg,tr,.prcover';
  const HEAD='.prhd,.dsh,.dsth,.prcat,h1,h2,h3,h4';      // never left alone at the bottom of a page
  const HEADROW='sday,dh';                             // table rows that belong with the row after them

  const css=`
  .pgx{background:#fff;box-sizing:border-box;position:relative;overflow:hidden;padding:${M}in ${M}in 0}
  .pgx .pgc{position:relative;overflow:hidden;display:flow-root}
  .pgx .pgf{position:absolute;left:0;right:0;bottom:0;height:${FOOT+M}in;display:flex;align-items:center;justify-content:space-between;padding:0 ${M}in ${M*0.55}in;box-sizing:border-box;font:700 8px Lato,sans-serif}
  .pgx .pgf .mk{background:#bd5103;color:#f6efe3;letter-spacing:.6px;padding:3px 7px;font-size:7.5px}
  .pgx.bw .pgf .mk{background:#111}
  .pgx .pgf .pf{color:#bd5103;flex:1;text-align:center}.pgx.bw .pgf .pf{color:#111}
  .pgx .pgf .pn{color:#111;min-width:60px;text-align:right}
  .pgx .prlight{position:absolute;left:50%;top:50%;width:5in;transform:translate(-50%,-50%);opacity:.12;pointer-events:none}
  .pgx .prbreak{display:none}
  .gp-bw{display:inline-flex;align-items:center;gap:6px;font:700 12.5px Lato,sans-serif;color:#111;cursor:pointer;white-space:nowrap;align-self:center}.gp-bw input{accent-color:#bd5103;margin:0;width:15px;height:15px}
  .pgx table.bd{width:100%!important;table-layout:auto!important}
  .pgx .bd td:has(>.set){min-width:2.4in!important}
  .pgx .bd thead th{white-space:normal}
  .pgx .pgcont{font:700 9px Lato,sans-serif;letter-spacing:.6px;text-transform:uppercase;margin:0 0 6px;color:#111}
  .prpages .pgw{margin:0 auto 18px;box-shadow:0 4px 14px rgba(0,0,0,.2);background:#fff;overflow:hidden;position:relative}.prpages .pgw .pgx{transform:scale(var(--z));transform-origin:0 0;zoom:1!important;margin:0!important;box-shadow:none!important;position:absolute;left:0;top:0}
  .prpages .pgnum{text-align:center;font:700 11px Lato,sans-serif;color:#111;margin:-10px 0 14px}
  #prMeasure{position:absolute;left:-20000px;top:0;visibility:hidden;pointer-events:none}
  #prBusy{position:fixed;left:50%;top:118px;transform:translateX(-50%);z-index:5000;background:#fff;border:1.5px solid #111;box-shadow:0 10px 30px rgba(0,0,0,.25);padding:12px 16px 14px;width:260px;font:700 12.5px Lato,sans-serif;color:#111}
  #prBusy[hidden]{display:none}#prBusy .tr{height:6px;background:#eadfce;margin-top:9px;overflow:hidden;position:relative}
  #prBusy .br{position:absolute;inset:0;background:#bd5103;transform-origin:0 50%;transform:scaleX(.05);transition:transform .15s linear}
  #prBusy .sl{position:absolute;top:0;bottom:0;left:0;width:40%;background:rgba(255,255,255,.45);animation:prsl 1.1s linear infinite;will-change:transform}
  @keyframes prsl{from{transform:translateX(-100%)}to{transform:translateX(250%)}}
  @media print{#prBusy{display:none!important}}
  @page land{size:letter landscape;margin:0}
  @page port{size:letter portrait;margin:0}
  @media print{
    @page{margin:0}
    html,body,body.printing{background:#fff!important;display:block!important;height:auto!important;width:auto!important;max-width:none!important;overflow:visible!important;border:0!important;margin:0!important;padding:0!important}
    body.printing>*:not(#prbody){display:none!important}
    #prbody{display:block!important;width:auto!important}
    #prbody .pgx{box-shadow:none;margin:0;zoom:1;break-after:page;page-break-after:always}
    #prbody .pgx:last-child{break-after:auto;page-break-after:auto}
    #prbody .pgx.landscape{page:land}#prbody .pgx.portrait{page:port}
    #prbody *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  }`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  const isEl=n=>n&&n.nodeType===1;
  const kids=n=>[...n.childNodes].filter(c=>isEl(c)||(c.nodeType===3&&c.textContent.trim()));
  const matches=(n,s)=>isEl(n)&&n.matches(s);

  function host(){let h=document.getElementById('prMeasure');if(!h){h=document.createElement('div');h.id='prMeasure';document.body.appendChild(h)}return h}

  function blank(ori,bw){
    const [w,h]=SZ[ori];const p=document.createElement('section');
    p.className=`prpage pgx ${ori}${bw?' bw':''}`;p.style.cssText=`width:${w}in;height:${h}in;min-height:${h}in;padding:${M}in ${M}in 0`;
    const c=document.createElement('div');c.className='pgc';c._lim=(h-M-M-FOOT)*IN;c._h=(h-M-M-FOOT)+'in';p.appendChild(c);
    host().appendChild(p);return {p,c,ori}}
  const fits=c=>c.offsetHeight<=c._lim-3;   // a little slack for printer rounding
  const empty=c=>!kids(c).filter(k=>!matches(k,'.pgcont')).length;

  // Place node into parent. Returns null (all placed), the node itself (nothing placed) or a remainder to carry on.
  function fit(node,parent,top){
    const pg=parent.closest('.pgc');parent.appendChild(node);if(fits(pg))return null;
    const tall=isEl(node)&&node.offsetHeight>pg._lim-3;   // can't fit on any page: split it where it stands
    node.remove();if(tall)top=true;
    if(!isEl(node))return node;
    // keep-together blocks move whole, unless they start the page and still don't fit
    if(matches(node,KEEP)&&!(top&&node.tagName==='DIV'&&node.matches('.dayblock,.dsblk,.calwrap')))return node;
    if(node.tagName==='TABLE')return fitTable(node,parent,top);
    const ch=kids(node);if(!ch.length)return node;
    const shell=node.cloneNode(false);parent.appendChild(shell);
    for(let i=0;i<ch.length;i++){
      const r=fit(ch[i],shell,top&&!kids(shell).length);
      if(r===null)continue;
      let rest=[r].concat(ch.slice(i+1));
      // a heading never sits alone at the bottom: take it along
      if(r===ch[i])while(kids(shell).length&&matches(kids(shell).at(-1),HEAD)){const hd=kids(shell).at(-1);hd.remove();rest.unshift(hd)}
      if(!kids(shell).length){shell.remove();return node}
      const rem=node.cloneNode(false);rest.forEach(x=>rem.appendChild(x));return rem}
    return null}

  function fitTable(t,parent,top){
    const body=t.tBodies[0];if(!body)return t;
    const rows=[...body.rows];const shell=t.cloneNode(false);
    [...t.children].forEach(c=>{if(c.tagName!=='TBODY')shell.appendChild(c.cloneNode(true))});
    const nb=document.createElement('tbody');shell.appendChild(nb);parent.appendChild(shell);
    let i=0;
    for(;i<rows.length;i++){nb.appendChild(rows[i]);if(!fits(parent.closest('.pgc'))){rows[i].remove();break}}
    // a day heading row goes with the rows after it
    while(i<rows.length&&nb.rows.length&&HEADROW.split(',').some(c=>nb.rows[nb.rows.length-1].classList.contains(c))){const r=nb.rows[nb.rows.length-1];r.remove();i--;rows[i]=r}
    if(i>=rows.length)return null;
    if(!nb.rows.length){shell.remove();return t}
    const rem=t.cloneNode(false);[...t.children].forEach(c=>{if(c.tagName!=='TBODY')rem.appendChild(c.cloneNode(true))});
    const rb=document.createElement('tbody');rows.slice(i).forEach(r=>rb.appendChild(r));rem.appendChild(rb);rem.dataset.cont='1';
    return rem}

  // A report section → its pages. .prbreak forces a new page.
  function paginate(sec,bw){
    const ori=sec.classList.contains('portrait')?'portrait':'landscape';const pages=[];
    if(sec.classList.contains('prcover')){const b=blank(ori,bw);b.c.innerHTML=sec.innerHTML;b.p.classList.add('prcover');pages.push(b);return pages}
    let cur=blank(ori,bw);pages.push(cur);const run=sec.dataset.run||'';
    const runHd=()=>{if(run){const d=document.createElement('div');d.className='pgcont run';d.innerHTML=run;cur.c.appendChild(d)}};
    const queue=kids(sec);
    let dayHd='';
    const next=lead=>{const h=cur.c.querySelector('.dsh h2');if(h)dayHd=h.textContent.replace(/\s*—.*$/,'');cur=blank(ori,bw);pages.push(cur);runHd();
      if(dayHd&&lead&&!matches(lead,'.dsh,.prbreak')){const d=document.createElement('div');d.className='pgcont';d.textContent=dayHd+' · continued';cur.c.appendChild(d)}};
    while(queue.length){
      const n=queue.shift();
      if(matches(n,'.prbreak')){dayHd='';if(!empty(cur.c)){cur=blank(ori,bw);pages.push(cur)}continue}
      const was=empty(cur.c);const r=fit(n,cur.c,was);
      if(r===null)continue;
      if(r===n&&was){cur.c.appendChild(n);continue}   // taller than a whole page: place it rather than loop
      const carry=[];
      // an end-of-day bar takes the block before it along (never alone at the top of a page)
      if(r===n&&matches(n,'.dseod,.grand-t')&&kids(cur.c).filter(k=>!matches(k,'.pgcont')).length>1){const pv=kids(cur.c).at(-1);pv.remove();carry.unshift(pv)}
      if(r===n)while(kids(cur.c).length>1&&matches(kids(cur.c).at(-1),HEAD)){const hd=kids(cur.c).at(-1);hd.remove();carry.unshift(hd)}
      next(carry[0]||r);queue.unshift(...carry,r)}
    return pages.filter(b=>!empty(b.c))}

  // Mark continued stripboard days and tables so a reader knows the day carries on.
  function markCont(b){b.c.querySelectorAll('table[data-cont]').forEach(t=>{const dh=t.querySelector('tr.dh .dhin .t');if(dh&&!dh.querySelector('.ct')){const s=document.createElement('small');s.className='ct';s.textContent=' continued';dh.appendChild(s)}})}

  // Main: the sections from prPages() → finished page elements (still in the measuring host; caller moves them).
  // "Preparing pages" with a progress bar, on screen while any print or preview is being laid out
  let busyN=0,busyT=0;
  function busy(frac){let el=document.getElementById('prBusy');if(!el){el=document.createElement('div');el.id='prBusy';el.setAttribute('role','status');el.innerHTML='<span>Preparing pages…</span><div class="tr"><div class="br"></div><div class="sl"></div></div>';document.body.appendChild(el)}
    clearTimeout(busyT);el.hidden=false;if(frac!=null)el.querySelector('.br').style.transform=`scaleX(${Math.max(.05,Math.min(1,frac))})`}
  function idle(){clearTimeout(busyT);busyT=setTimeout(()=>{if(busyN>0)return;const el=document.getElementById('prBusy');if(el){el.hidden=true;el.querySelector('.br').style.transform='scaleX(.05)'}},350)}
  const paint=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
  async function build(h,opt){busyN++;if(busyN===1)busy(null);try{await paint();return await build0(h,opt,f=>{if(busyN===1)busy(f)})}finally{busyN--;idle()}}
  async function build0(h,opt,prog){
    if(document.fonts&&document.fonts.ready)try{await document.fonts.ready}catch(e){}
    const hs=host();hs.innerHTML='';
    const t=document.createElement('div');t.innerHTML=h;
    const secs=[...t.querySelectorAll(':scope>section.prpage')];
    let out=[];for(const s of secs){const bw=s.classList.contains('bw')||opt.bw;
      if(s.classList.contains('prcover')){const first=secs.find(x=>!x.classList.contains('prcover'));if(first&&first.classList.contains('portrait'))s.classList.add('portrait');else s.classList.add('landscape')}
      const ps=paginate(s,bw);ps.forEach(b=>{b.foot=s.dataset.foot;b.grp=s.dataset.grp});out=out.concat(ps);
      if(secs.length>1){prog((secs.indexOf(s)+1)/secs.length);await paint()}}
    out.forEach(b=>{markCont(b);b.c.style.height=b.c._h});
    const N=out.length;
    // page references (e.g. the budget Topsheet's Page column): [data-pgof=k] shows the page where [data-pgcat=k] first lands
    {const pg={};out.forEach((b,i)=>b.c.querySelectorAll('[data-pgcat]').forEach(x=>{if(!pg[x.dataset.pgcat])pg[x.dataset.pgcat]=i+1}));out.forEach(b=>b.c.querySelectorAll('[data-pgof]').forEach(x=>{x.textContent=pg[x.dataset.pgof]||''}))}
    out.forEach((b,i)=>{
      if(opt.light){const im=document.createElement('img');im.className='prlight';im.src=opt.light;b.p.appendChild(im)}
      const f=document.createElement('div');f.className='pgf';
      const noMk=opt.noMark||(typeof wmCfgB==='function'&&wmCfgB().mark===false);f.innerHTML=`${noMk?'<span style="min-width:60px"></span>':'<span class="mk">Clementine Films • The Grove</span>'}<span class="pf">${b.foot!=null?b.foot:(opt.prep||'')}</span><span class="pn">${b.grp?`${out.slice(0,i+1).filter(x=>x.grp===b.grp).length} of ${out.filter(x=>x.grp===b.grp).length}`:`${i+1} of ${N}`}</span>`;
      b.p.appendChild(f)});
    return out.map(b=>b.p)}

  let seq=0;
  // One switch for every tool's printing (kept on this computer, same as the Schedule's print options)
  function bwToggle(){const w=typeof wmCfgB==='function'?wmCfgB():{};return `<label class="gp-bw"><input type="checkbox" ${w.bw?'checked':''} onchange="GrovePrint.setBW(this.checked)"> Printing in B&amp;W</label><label class="gp-bw"><input type="checkbox" ${w.mark===false?'':'checked'} onchange="GrovePrint.setMark(this.checked)"> Clementine Films credit</label>`}
  function setMark(v){const w=wmCfgB();w.mark=!!v;wmSave(w);render()}
  function setBW(v){const w=wmCfgB();w.bw=!!v;wmSave(w);render()}
  window.GrovePrint={build,bwToggle,setBW,setMark,busy(on){if(on){busyN++;busy(null)}else{busyN=Math.max(0,busyN-1);idle()}},
    // fill the preview area with the real pages
    async preview(el,get){const my=++seq;const {h,sel,opt}=(get||prOpts)();if(!sel.length){el.innerHTML='<div class="hempty">Tick a report to see it here.</div>';return}
      const pages=await build(h,opt);if(my!==seq)return;
      el.innerHTML='';pages.forEach(p=>{const w=document.createElement('div');w.className='pgw';const [a,b]=SZ[p.classList.contains('portrait')?'portrait':'landscape'];w.style.width=`calc(${a}in * var(--z))`;w.style.height=`calc(${b}in * var(--z))`;w.appendChild(p);el.appendChild(w)});
      const n=document.getElementById('prCount');if(n)n.textContent=`${pages.length} page${pages.length===1?'':'s'}`;
      host().innerHTML=''},
    async print(get){const {h,sel,opt,file}=(get||prOpts)();if(!sel.length)return;
      const pages=await build(h,opt);
      let b=document.getElementById('prbody');if(!b){b=document.createElement('div');b.id='prbody';document.body.appendChild(b)}
      b.innerHTML='';pages.forEach(p=>b.appendChild(p));host().innerHTML='';
      const first=pages[0]&&pages[0].classList.contains('portrait')?'port':'land';
      document.body.style.page=first;
      const t=document.title;document.title=file||prFileName(sel.length>1?'Package':sel[0][1]);
      document.body.classList.add('printing');
      const done=()=>{document.body.style.page='';document.body.classList.remove('printing');b.innerHTML='';document.title=t;window.removeEventListener('afterprint',done)};
      window.addEventListener('afterprint',done);setTimeout(()=>window.print(),80)}};

  function prOpts(){const {h,sel}=prPages();const w=wmCfgB(),c=prCfg(),bw=!!(w.bw||c.bw);const d=new Date(),date=`${d.getMonth()+1}/${d.getDate()}/${String(d.getFullYear()).slice(2)}`;
    return {h,sel,opt:{bw,prep:w.prep&&w.name?`Prepared for ${esc(w.name)} · ${date} · CF`:'',light:w.seal==='pages'?(bw?'wm_closed_bw_r14.png':'wm_closed_r14.png'):''}}}
})();
