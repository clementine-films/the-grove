/* The Grove — print pages.
   Every report is laid out into real letter pages (portrait or landscape) before it's shown. The preview shows those
   exact pages and printing sends the same pages, so what you see is where the pages break.
   Rules: nothing is shrunk to fit. A stripboard day and a Day Schedule scene block move whole to the next page; they
   split only when one alone is taller than a page. Long tables carry their headings onto the next page. */
(function(){
  const IN=96, M0=0.4, FOOT=0.34;                       // page margin and footer band, inches
  const SZ={landscape:[11,8.5],portrait:[8.5,11]};
  const KEEP='.sqkeep,.dayblock,.dsblk,.prsum,.prhd,.dsh,.dstl,.dsban,.dseod,.prbx,.prbdh,.calwrap,.cald,img,svg,tr,.prcover,.hk';
  const HEAD='.prhd,.dsh,.dsth,.prcat,.prlink,h1,h2,h3,h4';      // never left alone at the bottom of a page
  const HEADROW='sday,dh';                             // table rows that belong with the row after them

  const css=`
  .pgx{background:#fff;box-sizing:border-box;position:relative;overflow:hidden;padding:${M0}in ${M0}in 0}
  .pgx .pgc{position:relative;overflow:hidden;display:flow-root}
  .pgx .pgf{position:absolute;left:0;right:0;bottom:0;height:${FOOT+M0}in;display:flex;align-items:center;justify-content:space-between;padding:0 ${M0}in ${M0*0.55}in;box-sizing:border-box;font:700 8px Lato,sans-serif}
  .pgx .pgf .mk{background:#bd5103;color:#f6efe3;letter-spacing:.6px;padding:3px 7px;font-size:7.5px}
  .pgx.bw .pgf .mk{background:#111}
  .pgx.bw img,.pgx.bw canvas,.pgx.bw .gbw{filter:grayscale(1)}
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

  // house: a page in the house print style (grove-house.js) has half-inch margins and its own footer
  function blank(ori,bw,house){
    const [w,h]=SZ[ori];const M=house?.5:M0;const p=document.createElement('section');
    p.className=`prpage pgx ${ori}${bw?' bw':''}`;p.style.cssText=`width:${w}in;height:${h}in;min-height:${h}in;padding:${M}in ${M}in 0`;
    const c=document.createElement('div');c.className='pgc';c._lim=(h-M-M-FOOT)*IN;c._h=(h-M-M-FOOT)+'in';p.appendChild(c);if(house){p.classList.add('hs');p.style.setProperty('--hb',house)}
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
    if(matches(node,KEEP)&&!(top&&node.tagName==='DIV'&&node.matches('.dayblock,.dsblk,.calwrap,.hk')))return node;
    if(node.tagName==='TABLE')return fitTable(node,parent,top);
    const ch=kids(node);if(!ch.length)return node;
    const shell=node.cloneNode(false);parent.appendChild(shell);
    for(let i=0;i<ch.length;i++){
      const r=fit(ch[i],shell,top&&!kids(shell).length);
      if(r===null)continue;
      let rest=[r].concat(ch.slice(i+1));
      // a heading never sits alone at the bottom: take it along
      if(r===ch[i])while(kids(shell).length&&matches(kids(shell).at(-1),HEAD)){const hd=kids(shell).at(-1);hd.remove();rest.unshift(hd)}
      if(!kids(shell).length){shell.remove();rest.forEach(x=>node.appendChild(x));return node}   // nothing placed: it moves on whole, with what was tried
      const rem=node.cloneNode(false);rest.forEach(x=>rem.appendChild(x));return rem}
    return null}

  function fitTable(t,parent,top){
    const body=t.tBodies[0];if(!body)return t;
    const rows=[...body.rows];const shell=t.cloneNode(false);
    [...t.children].forEach(c=>{if(c.tagName!=='TBODY')shell.appendChild(c.cloneNode(true))});
    const nb=document.createElement('tbody');shell.appendChild(nb);parent.appendChild(shell);
    const pg=parent.closest('.pgc');rows.forEach(x=>nb.appendChild(x));let i=rows.length;
    if(!fits(pg)){const end=nb.getBoundingClientRect().bottom,z=(pg.getBoundingClientRect().height/pg.offsetHeight)||1,over=pg.offsetHeight-(pg._lim-3);
      const cut=end-over*z;const bot=rows.map(x=>x.getBoundingClientRect().bottom);i=bot.findIndex(b=>b>cut);if(i<0)i=rows.length;
      for(let k=rows.length-1;k>=i;k--)rows[k].remove();
      // the rest of the table can change how wide its columns are: settle on the row that really fits
      while(i>0&&!fits(pg)){i--;rows[i].remove()}
      while(i<rows.length){nb.appendChild(rows[i]);if(fits(pg)){i++;continue}rows[i].remove();break}}
    // a day heading row goes with the rows after it
    while(i<rows.length&&nb.rows.length&&HEADROW.split(',').some(c=>nb.rows[nb.rows.length-1].classList.contains(c))){const r=nb.rows[nb.rows.length-1];r.remove();i--;rows[i]=r}
    if(i>=rows.length)return null;
    if(!nb.rows.length){shell.remove();rows.forEach(r=>body.appendChild(r));return t}   // nothing fits here: the table moves on whole, first row included
    const rem=t.cloneNode(false);[...t.children].forEach(c=>{if(c.tagName!=='TBODY')rem.appendChild(c.cloneNode(true))});
    const rb=document.createElement('tbody');rows.slice(i).forEach(r=>rb.appendChild(r));rem.appendChild(rb);rem.dataset.cont='1';
    return rem}

  // Two columns of groups (.hcols): groups keep their order and stay whole when they can; a group too long for its column carries on
  // in the next one, its heading repeated.
  function fitCols(node,c,top){
    const secs=kids(node);const g=node.cloneNode(false);const A=document.createElement('div'),B=document.createElement('div');g.append(A,B);c.appendChild(g);
    let best=-1,bh=1e9;for(let i=secs.length;i>=1;i--){secs.slice(0,i).forEach(x=>A.appendChild(x));secs.slice(i).forEach(x=>B.appendChild(x));if(fits(c)&&g.offsetHeight<bh-1){bh=g.offsetHeight;best=i}}
    if(best>0){secs.slice(0,best).forEach(x=>A.appendChild(x));secs.slice(best).forEach(x=>B.appendChild(x));return null}
    A.innerHTML='';B.innerHTML='';const back=()=>{g.remove();secs.forEach(x=>node.appendChild(x));return node};
    if(!top&&c.offsetHeight>c._lim*.72)return back();
    const Q=secs.map(x=>({x,hd:x.firstElementChild,it:[...x.children].slice(1),n:0}));let placed=0;
    const shell=q=>{const s=q.x.cloneNode(false);const h=q.hd.cloneNode(true);if(q.n&&!/Continued/.test(h.textContent))(h.querySelector('[data-h]')||h).append(' · Continued');s.appendChild(h);return s};
    for(const col of [A,B]){while(Q.length){const q=Q[0];const s=shell(q);col.appendChild(s);let k=0;
        while(q.it.length){s.appendChild(q.it[0]);if(!fits(c)&&(k||placed||!top)){q.it[0].remove();break}q.it.shift();k++;q.n++;placed++;if(!fits(c))break}
        if(!k&&(q.it.length||!fits(c))){s.remove();break}
        // a total never starts a column by itself
        if(q.it.length&&k>1&&matches(q.it[0],'.hz-tt')){const l=s.lastElementChild;l.remove();q.it.unshift(l);q.n--}
        if(q.it.length)break;Q.shift()}}
    if(!placed){g.remove();secs.forEach((x,i)=>{Q[i].it.forEach(y=>x.appendChild(y));node.appendChild(x)});return node}
    if(!Q.length)return null;
    const rem=node.cloneNode(false);Q.forEach(q=>{const s=shell(q);q.it.forEach(x=>s.appendChild(x));rem.appendChild(s)});return rem}

  // A report section → its pages. .prbreak forces a new page.
  const weight=n=>isEl(n)?Math.max(1,n.getElementsByTagName('tr').length):1;
  async function paginate(sec,bw,tick){
    const ori=sec.classList.contains('portrait')?'portrait':'landscape';const pages=[];
    const house=sec.dataset.house?sec.dataset.hb||'#111':'';
    if(sec.classList.contains('prcover')){const b=blank(ori,bw);b.c.innerHTML=sec.innerHTML;b.p.classList.add('prcover');pages.push(b);return pages}
    let cur=blank(ori,bw,house);pages.push(cur);const run=sec.dataset.run||'';
    const runHd=()=>{if(run){const d=document.createElement('div');d.className='pgcont run';d.innerHTML=run;cur.c.appendChild(d)}};
    const queue=kids(sec);const W=queue.reduce((a,n)=>a+weight(n),0)||1;
    let dayHd='';
    const next=lead=>{const h=cur.c.querySelector('.dsh h2');if(h)dayHd=h.textContent.replace(/\s*—.*$/,'');cur=blank(ori,bw,house);pages.push(cur);runHd();
      if(dayHd&&lead&&!matches(lead,'.dsh,.prbreak')){const d=document.createElement('div');d.className='pgcont';d.textContent=dayHd+' · continued';cur.c.appendChild(d)}};
    while(queue.length){
      const n=queue.shift();
      if(matches(n,'.prbreak')){dayHd='';if(!empty(cur.c)){cur=blank(ori,bw,house);pages.push(cur)}continue}
      const was=empty(cur.c);const r=matches(n,'.hcols')?fitCols(n,cur.c,was):fit(n,cur.c,was);
      if(r===null)continue;
      if(r===n&&was){cur.c.appendChild(n);continue}   // taller than a whole page: place it rather than loop
      const carry=[];
      // an end-of-day bar takes the block before it along (never alone at the top of a page)
      if(r===n&&matches(n,'.dseod,.grand-t')&&kids(cur.c).filter(k=>!matches(k,'.pgcont')).length>1){const pv=kids(cur.c).at(-1);pv.remove();carry.unshift(pv)}
      if(r===n)while(kids(cur.c).length>1&&matches(kids(cur.c).at(-1),HEAD)){const hd=kids(cur.c).at(-1);hd.remove();carry.unshift(hd)}
      next(carry[0]||r);queue.unshift(...carry,r);if(tick)await tick(1-queue.reduce((a,n)=>a+weight(n),0)/W)}
    return pages.filter(b=>!empty(b.c))}

  // Mark continued stripboard days and tables so a reader knows the day carries on.
  function markCont(b){b.c.querySelectorAll('table[data-cont]').forEach(t=>{const dh=t.querySelector('tr.dh .dhin .t');if(dh&&!dh.querySelector('.ct')){const s=document.createElement('small');s.className='ct';s.textContent=' continued';dh.appendChild(s)}})}

  // Main: the sections from prPages() → finished page elements (still in the measuring host; caller moves them).
  // "Preparing Pages" with a progress bar, on screen while any print or preview is being laid out
  let busyN=0,busyT=0;
  function busy(frac,label){let el=document.getElementById('prBusy');if(!el){el=document.createElement('div');el.id='prBusy';el.setAttribute('role','status');el.innerHTML='<span>Preparing Pages</span><div class="tr"><div class="br"></div><div class="sl"></div></div>';document.body.appendChild(el)}
    clearTimeout(busyT);el.hidden=false;const tx=label||'Preparing Pages',sp=el.firstElementChild;if(sp.textContent!==tx)sp.textContent=tx;if(frac!=null)el.querySelector('.br').style.transform=`scaleX(${Math.max(.05,Math.min(1,frac))})`}
  function idle(){clearTimeout(busyT);busyT=setTimeout(()=>{if(busyN>0)return;const el=document.getElementById('prBusy');if(el){el.hidden=true;el.querySelector('.br').style.transform='scaleX(.05)'}},350)}
  const paint=()=>new Promise(r=>{let d=0;const go=()=>{if(!d){d=1;r()}};requestAnimationFrame(()=>setTimeout(go,0));setTimeout(go,150)});   // never waits on a window that isn't being drawn
  const within=(p,ms)=>Promise.race([Promise.resolve(p).catch(()=>{}),new Promise(r=>setTimeout(r,ms))]);
  const escF=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  let line=Promise.resolve();
  async function build(h,opt){const before=line;let done;line=new Promise(r=>done=r);const top=!busyN;busyN++;if(part)busy(part[0]/part[1]);else if(top)busy(null);
    try{await before;await paint();return await build0(h,opt,f=>{if(!jobN||busyN<=2)busy(part?(part[0]+f)/part[1]:f)})}finally{busyN--;done();idle()}}
  async function build0(h,opt,prog){
    if(document.fonts&&document.fonts.status!=='loaded')await within(document.fonts.ready,2500);
    const hs=host();hs.innerHTML='';
    const t=document.createElement('div');t.innerHTML=h;
    const secs=[...t.querySelectorAll(':scope>section.prpage')];
    let out=[],t0=performance.now();for(const s of secs){const bw=s.classList.contains('bw')||opt.bw;
      if(s.classList.contains('prcover')){const first=secs.find(x=>!x.classList.contains('prcover'));if(first&&first.classList.contains('portrait'))s.classList.add('portrait');else s.classList.add('landscape')}
      const at=secs.indexOf(s);const ps=await paginate(s,bw,async f=>{if(performance.now()-t0<70)return;prog((at+Math.max(0,f))/secs.length);await paint();t0=performance.now()});ps.forEach(b=>{b.foot=s.dataset.foot;b.grp=s.dataset.grp;b.house=!!s.dataset.house});out=out.concat(ps);
      if(performance.now()-t0>70){prog((at+1)/secs.length);await paint();t0=performance.now()}}
    out.forEach(b=>{markCont(b);b.c.style.height=b.c._h});
    const N=out.length;
    // page references (e.g. the budget Topsheet's Page column): [data-pgof=k] shows the page where [data-pgcat=k] first lands
    {const pg={};out.forEach((b,i)=>b.c.querySelectorAll('[data-pgcat]').forEach(x=>{if(!pg[x.dataset.pgcat])pg[x.dataset.pgcat]=i+1}));out.forEach(b=>b.c.querySelectorAll('[data-pgof]').forEach(x=>{x.textContent=pg[x.dataset.pgof]||''}))}
    out.forEach((b,i)=>{
      if(opt.light){const im=document.createElement('img');im.className='prlight';im.src=opt.light;b.p.appendChild(im)}
      const f=document.createElement('div');f.className='pgf';
      const noMk=opt.noMark||(typeof wmCfgB==='function'&&wmCfgB().mark===false);f.innerHTML=`${noMk?'<span style="min-width:60px"></span>':'<span class="mk">Clementine Films • The Grove</span>'}<span class="pf">${b.foot!=null?b.foot:(opt.prep||'')}</span><span class="pn">${b.grp?`${out.slice(0,i+1).filter(x=>x.grp===b.grp).length} of ${out.filter(x=>x.grp===b.grp).length}`:`${i+1} of ${N}`}</span>`;
      if(b.house)f.innerHTML=`${noMk?'':'<span class="mk">Clementine Films • The Grove</span>'}<span class="nm">${escF(b.foot||'')}${opt.prep&&/^Prepared/.test(opt.prep)?' · '+opt.prep:''}</span><span>${new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})}</span><span class="pn">Page ${i+1} of ${N}</span>`;
      b.p.appendChild(f)});
    const P=out.map(b=>b.p);if(P.some(p=>p.classList.contains('bw')))gray(P);return P}

  // Black & White: every color is set to its own gray, so the page prints as text and lines. (A gray filter over the page
  // made Chrome turn each page into a picture: up to 30 times slower, and a file 20 times bigger.) Only pictures keep the filter.
  const GP=['color','background-color','border-top-color','border-right-color','border-bottom-color','border-left-color','outline-color','text-decoration-color','box-shadow','background-image'],GS=['fill','stroke','stop-color'];
  const RGB=/rgba?\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)([^)]*)\)/g;
  const toGray=v=>v.replace(RGB,(m,r,g,b,a)=>{if(r===g&&g===b)return m;const y=Math.round(.2126*r+.7152*g+.0722*b);return a?`rgba(${y}, ${y}, ${y}${a})`:`rgb(${y}, ${y}, ${y})`});
  function gray(pages){const todo=[];
    for(const p of pages){if(!p.classList.contains('bw'))continue;for(const n of [p,...p.querySelectorAll('*')]){if(n.tagName==='STYLE'||n.tagName==='IMG')continue;const c=getComputedStyle(n);
      for(const k of (n instanceof SVGElement?GP.slice(0,1).concat(GS):GP)){const v=c.getPropertyValue(k);if(!v||v==='none')continue;const w=toGray(v);if(w!==v)todo.push([n,k,w])}
      for(const x of ['::before','::after']){const q=getComputedStyle(n,x);if(q.content&&q.content!=='none'&&q.content!=='normal'&&GP.slice(0,6).some(k=>{const v=q.getPropertyValue(k);return toGray(v)!==v})){todo.push([n]);break}}}}
    for(const [n,k,w] of todo)if(k)n.style.setProperty(k,w,'important');else n.classList.add('gbw')}

  // ---- the one way out to the printer: the pages go in, everything they need arrives, then the print window opens.
  // The card stays on screen until it does.
  let jobN=0,part=null;
  // a packet made of several builds (call sheets, the Wrap Book) shows one bar for the whole of it
  function step(i,n){part=n?[i,n]:null}
  async function job(fn){jobN++;busyN++;busy(null);try{await paint();return await fn()}finally{jobN--;busyN--;if(!jobN)part=null;idle()}}
  async function send(pages,file,page,prep){if(!pages||!pages.length)return;
    return job(async()=>{busy(1);
      let b=document.getElementById('prbody');if(!b){b=document.createElement('div');b.id='prbody';document.body.appendChild(b)}
      b.innerHTML='';pages.forEach(p=>b.appendChild(p));if(prep)prep(b);host().innerHTML='';
      const im=[...b.querySelectorAll('img')];im.forEach(i=>i.loading='eager');
      if(document.fonts&&document.fonts.status!=='loaded')await within(document.fonts.ready,2500);
      await within(Promise.all(im.map(i=>i.complete?0:new Promise(r=>{i.addEventListener('load',r,{once:true});i.addEventListener('error',r,{once:true})}))),8000);
      busy(1,'Opening The Print Window');await paint();await paint();
      const t=document.title;document.body.style.page=page||(pages[0].classList.contains('portrait')?'port':'land');document.title=file||t;document.body.classList.add('printing');
      let over=false;const done=()=>{if(over)return;over=true;document.body.style.page='';document.body.classList.remove('printing');b.innerHTML='';document.title=t;window.removeEventListener('afterprint',done)};
      window.addEventListener('afterprint',done);window.print()})}

  let seq=0;
  // One switch for every tool's printing (kept on this computer, same as the Schedule's print options)
  function bwToggle(){const w=typeof wmCfgB==='function'?wmCfgB():{};return `<label class="gp-bw"><input type="checkbox" ${w.bw?'checked':''} onchange="GrovePrint.setBW(this.checked)"> Printing in B&amp;W</label><label class="gp-bw"><input type="checkbox" ${w.mark===false?'':'checked'} onchange="GrovePrint.setMark(this.checked)"> Clementine Films credit</label>`}
  function setMark(v){const w=wmCfgB();w.mark=!!v;wmSave(w);render()}
  function setBW(v){const w=wmCfgB();w.bw=!!v;wmSave(w);render()}
  window.GrovePrint={build,send,job,step,gray,bwToggle,setBW,setMark,busy(on){if(on){busyN++;busy(null)}else{busyN=Math.max(0,busyN-1);idle()}},
    // fill the preview area with the real pages
    async preview(el,get){const my=++seq;const {h,sel,opt}=(get||prOpts)();if(!sel.length){el.innerHTML='<div class="hempty">Tick a report to see it here.</div>';return}
      const pages=await build(h,opt);if(my!==seq)return;
      el.innerHTML='';pages.forEach(p=>{const w=document.createElement('div');w.className='pgw';const [a,b]=SZ[p.classList.contains('portrait')?'portrait':'landscape'];w.style.width=`calc(${a}in * var(--z))`;w.style.height=`calc(${b}in * var(--z))`;w.appendChild(p);el.appendChild(w)});
      const n=document.getElementById('prCount');if(n)n.textContent=`${pages.length} page${pages.length===1?'':'s'}`;
      host().innerHTML=''},
    // the Schedule's own prints are read at the click (its buttons choose a report only for that moment); the others once the card is up
    async print(get){const now=get?null:prOpts();if(now&&!now.sel.length)return;return job(async()=>{const {h,sel,opt,file}=now||get();if(!sel.length)return;
      const pages=await build(h,opt);await send(pages,file||prFileName(sel.length>1?'Package':sel[0][1]))})}};

  function prOpts(){const {h,sel}=prPages();const w=wmCfgB(),c=prCfg(),bw=!!(w.bw||c.bw);const d=new Date(),date=`${d.getMonth()+1}/${d.getDate()}/${String(d.getFullYear()).slice(2)}`;
    return {h,sel,opt:{bw,prep:w.prep&&w.name?`Prepared for ${esc(w.name)} · ${date} · CF`:'',light:w.seal==='pages'?(bw?'wm_closed_bw_r14.png':'wm_closed_r14.png'):''}}}
})();
