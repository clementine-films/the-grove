const $=i=>document.getElementById(i),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TITLE='Orchard Hours',DIR='Max Reyes',PRINTED='Mon, Dec 21, 2026',IN=96;
const S={id:'set-needs',bw:false,cr:true,hd:'black',z:'fit',d:'band'};
// a cell: *bold  !needs attention  [] box  [x] ticked  ~strip color  #Light ID  a|b lines
const cell=v=>{v=String(v==null?'':v);if(v==='[]')return '<i class="bx"></i>';if(v==='[x]')return '<i class="bx on"></i>';if(v[0]==='#')return `<i class="li">${esc(v.slice(1))}</i>`;
 if(v[0]==='*')return `<b>${esc(v.slice(1))}</b>`;if(v[0]==='!')return `<b class="bad">${esc(v.slice(1))}</b>`;if(v[0]==='_')return `<i>${esc(v.slice(1))}</i>`;if(v[0]==='~')return esc(v.slice(1));return v.split('|').map(esc).join('<br>')};
const info=s=>s.split('|').map((x,i)=>{const k=x.indexOf('!');return k<0?esc(x):esc(x.slice(0,k))+`<b class="bad">${esc(x.slice(k+1))}</b>`}).join('');
const row=(r,b)=>{const n=b.c.length;if(r.g)return `<tr class="gr"><td colspan="${n}"><span>${esc(r.g)}</span><em>${r.n||''}</em></td></tr>`;if(r.k)return `<tr class="bn"><td colspan="${n-2}">${esc(r.k)}</td><td>${r.x[0]}</td><td>${r.x[1]}</td></tr>`;
 return `<tr class="${r.f?'f1':''}" data-l="${esc(r.l||'')}">${r.map((v,i)=>`<td class="${b.ld&&!i?'ld ':''}${(b.rt||[]).includes(i)?'r':''}${String(v)[0]==='~'?' st':''}">${cell(v)}</td>`).join('')}</tr>`};
const shell=b=>{const t=document.createElement('table');t.className=(b.sm?'sm ':'')+(b.sq?'sq ':'')+(b.bl?'bl':'');t.innerHTML=`<colgroup>${b.w.map(w=>`<col style="width:${w}%">`).join('')}</colgroup><thead><tr>${b.c.map((c,i)=>`<th class="${(b.rt||[]).includes(i)?'r':''}">${esc(c)}</th>`).join('')}</tr></thead><tbody></tbody>`;return t};
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const head=p=>{const sub=p.line.split(' · ').slice(1).join(' · '),sh=p.date.replace(/, \d{4}$/,'');
 if(S.d==='band')return `<header class="hb"><div><h1>${esc(p.n)}</h1><p><i>${TITLE}</i>${sub?`<span>${esc(sub)}</span>`:''}</p></div><dl><div><dt>Director</dt><dd>${DIR}</dd></div><div><dt>Date</dt><dd>${esc(sh)}</dd></div></dl></header>`;
 if(S.d==='credits')return `<header class="hc"><h1>${esc(p.n)}</h1><div><i>${TITLE}</i>${sub?`<span>${esc(sub)}</span>`:''}</div><div class="r"><span>Directed By ${DIR}</span><span>${esc(p.date)}</span></div></header>`;
 return `<header class="hs"><h1>${esc(p.n)}</h1><dl><div><dt>Production</dt><dd>${TITLE}</dd></div><div><dt>${/Day/.test(sub)?'Day':'Sheet'}</dt><dd>${esc(sub?sub.replace(/^Day /,''):'All')}</dd></div><div><dt>Date</dt><dd>${esc(sh)}</dd></div><div><dt>Director</dt><dd>${DIR}</dd></div></dl></header>`};
// group counts for every direction; in Credits a group's name (or a section's) hangs in a column of its own
function shape(p){const out=[];let hd='';const any=p.b.some(b=>b.h||(b.r||[]).some(r=>r.g));
 for(const b of p.b){if(b.h){hd=b.h;if(S.d!=='credits')out.push(b);continue}
  const R=b.r.map(r=>Array.isArray(r)?r.slice():Object.assign({},r));let g=null;R.forEach(r=>{if(r.g){g=r;g.n=0}else if(g)g.n++});
  if(S.d!=='credits'||!any){out.push(Object.assign({},b,{r:R}));hd='';continue}
  const L=b.sm?15:21,rows=[];let l=hd,first=true;for(const r of R){if(r.g){l=r.g;first=true;continue}const q=['',...r];q.l=l;if(first){q[0]=l;q.f=1;first=false}rows.push(q)}
  out.push(Object.assign({},b,{ld:1,c:['',...b.c],w:[L,...b.w.map(w=>w*(100-L)/100)],rt:(b.rt||[]).map(i=>i+1),r:rows}));hd=''}
 return out}
function pages(p){const [W,H]=p.o==='l'?[11,8.5]:[8.5,11],lim=(H-1-0.34)*IN,ms=$('ms');ms.innerHTML='';const out=[];let c;
 const next=()=>{const s=el(`<section class="pg"><div class="ct"></div></section>`);s.style.cssText=`width:${W}in;height:${H}in`;ms.appendChild(s);out.push(s);c=s.firstElementChild};
 const over=()=>c.offsetHeight>lim;next();
 c.appendChild(el(head(p)));const B=shape(p);
 if(p.info)c.appendChild(el(`<p class="inf">${info(p.info)}</p>`));
 let hd=null;
 for(const b of B){if(b.h){hd=el(`<h2>${esc(b.h)}</h2>`);c.appendChild(hd);continue}
  let t=shell(b);c.appendChild(t);let tb=t.tBodies[0],n=0;
  for(let i=0;i<b.r.length;i++){tb.insertAdjacentHTML('beforeend',row(b.r[i],b));n++;
   if(over()){let back=[tb.lastElementChild];back[0].remove();n--;
    while(tb.lastElementChild&&tb.lastElementChild.classList.contains('gr')){back.unshift(tb.lastElementChild);tb.lastElementChild.remove();n--}
    if(!n){t.remove();if(hd)hd.remove()}
    next();if(!n&&hd)c.appendChild(hd);t=shell(b);tb=t.tBodies[0];back.forEach(x=>tb.appendChild(x));if(b.ld){const f=back[0],q=f.querySelector('.ld');q.textContent=f.dataset.l;f.classList.add('f1')}n=back.length;c.appendChild(t)}}
  hd=null}
 out.forEach((s,i)=>s.appendChild(el(`<footer>${S.cr?'<span class="mk">Clementine Films • The Grove</span>':''}<span class="nm">${TITLE} · ${esc(p.n)}</span><span>${PRINTED}</span><span class="pn">Page ${i+1} of ${out.length}</span></footer>`)));
 return out}
function menu(){let g='',h='',o='';PR.forEach(p=>{if(p.g!==g){if(g)o+='</optgroup>';g=p.g;h+=`<h4>${esc(g)}</h4>`;o+=`<optgroup label="${esc(g)}">`}h+=`<a href="#${p.id}" class="${p.id===S.id?'on':''}"${p.id===S.id?' aria-current="page"':''}>${esc(p.n)}</a>`;o+=`<option value="${p.id}" ${p.id===S.id?'selected':''}>${esc(p.n)}</option>`});$('sd').innerHTML=h;$('pick').innerHTML=o+'</optgroup>'}
function draw(top){const p=PR.find(x=>x.id===S.id)||PR[0];$('ms').className='d-'+S.d;const L=pages(p),v=$('pv');v.className='d-'+S.d+(S.bw?' bw':'')+(S.hd==='theme'?' th':'');v.innerHTML='';
 const W=(p.o==='l'?11:8.5)*IN,av=$('mn').clientWidth-(innerWidth<760?20:56),z=S.z==='fit'?Math.min(1,av/W):1;
 L.forEach(s=>{const w=document.createElement('div');w.className='wp';w.style.cssText=`width:${W*z}px;height:${parseFloat(s.style.height)*IN*z}px`;s.style.transform=`scale(${z})`;w.appendChild(s);v.appendChild(w)});$('ms').innerHTML='';
 $('ttl').textContent=p.n;$('n').textContent=L.length+(L.length===1?' Page':' Pages');if(top)$('mn').scrollTop=0;
 for(const [k,a] of [['d',['band','credits','slate']],['hd',['black','theme']],['z',['fit','full']]])a.forEach(x=>{const b=$(k+'-'+x);b.classList.toggle('on',S[k]===x);b.setAttribute('aria-pressed',S[k]===x)});$('bw').checked=S.bw;$('cr').checked=S.cr}
function hash(){const h=location.hash.slice(1);if(PR.some(p=>p.id===h))S.id=h;menu();draw(true)}
$('pick').onchange=e=>{location.hash=e.target.value};
$('bw').onchange=e=>{S.bw=e.target.checked;draw()};$('cr').onchange=e=>{S.cr=e.target.checked;draw()};
for(const x of ['band','credits','slate'])$('d-'+x).onclick=()=>{S.d=x;draw()};for(const x of ['black','theme'])$('hd-'+x).onclick=()=>{S.hd=x;draw()};for(const x of ['fit','full'])$('z-'+x).onclick=()=>{S.z=x;draw()};
let run=0;$('go').onclick=()=>{const N=Math.max(1,$('pv').children.length),b=$('busy'),bar=$('bar'),me=++run;b.hidden=false;let k=0;bar.style.width='4%';
 const step=()=>{if(me!==run)return;k++;bar.style.width=(k/N*100)+'%';k<N?setTimeout(step,600):setTimeout(()=>{if(me===run)b.hidden=true},700)};setTimeout(step,600)};
addEventListener('hashchange',hash);let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>draw(),120)});
hash();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>draw());
