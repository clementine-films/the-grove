{const $=s=>document.querySelector(s);
const TABS=[['rev','Shot List Revision'],['plans','Festival Plans Compared'],['diff','What Changes']];
const O={color:'#111111',bw:false,mark:false};
let tab=TABS.some(t=>t[0]===location.hash.slice(1))?location.hash.slice(1):'rev',at=0;
function opts(){const c=tab!=='diff';let h='';if(c)h+=`<label>Color <select data-g="color">${[['#111111','Black &amp; Cream'],['#bd5103','Burnt Orange'],['#1f3a5f','Navy']].map(([v,n])=>`<option value="${v}" ${O.color===v?'selected':''}>${n}</option>`).join('')}</select></label><label><input type="checkbox" data-g="bw" ${O.bw?'checked':''}> Black &amp; White</label><label><input type="checkbox" data-g="mark" ${O.mark?'checked':''}> Clementine Films Credit</label><span class="nav"><button type="button" data-n="-1" aria-label="Previous page">‹</button><span id="cnt"></span><button type="button" data-n="1" aria-label="Next page">›</button></span>`;
 $('#opt').innerHTML=h;$('#opt').hidden=!c;$('#opt').style.display=c?'':'none'}
const PW=()=>1056;
const zoom=()=>{const w=innerWidth,L=PW()>816;return w<760?(w-24)/PW():L?Math.min(1.05,(w-70)/PW()):w<1180?Math.min(.95,(w-60)/PW()):Math.min(.95,(w-70)/(PW()*2+18))};
function show(keep){const v=$('.view');const x=keep&&v?v.scrollLeft:0;
 [...$('#tabs').querySelectorAll('button')].forEach(b=>{b.classList.toggle('on',b.dataset.t===tab);b.setAttribute('aria-current',b.dataset.t===tab?'page':'false')});opts();const m=$('#main');
 if(tab==='diff'){m.innerHTML=diffHTML();return}
 const P=lay(D[tab](O),{t:O.color,bw:O.bw,mark:O.mark});m.innerHTML='<div class="view" tabindex="0" aria-label="Pages"></div>';const V=$('.view');V.style.setProperty('--z',zoom());P.forEach(p=>{const w=document.createElement('div');w.className='w'+(p.classList.contains('land')?' l':'');w.appendChild(p);V.appendChild(w)});V.scrollLeft=x;
 const c=()=>{const W=[...V.children];const l=V.getBoundingClientRect().left;at=W.reduce((b,w,i)=>Math.abs(w.getBoundingClientRect().left-l-40)<Math.abs(W[b].getBoundingClientRect().left-l-40)?i:b,0);if(V.scrollLeft+V.clientWidth>=V.scrollWidth-4&&V.scrollWidth>V.clientWidth+4)at=W.length-1;$('#cnt').textContent=`Page ${at+1} of ${W.length}`};V.addEventListener('scroll',c);c()}
const turn=n=>{const W=$('.view')?.children;if(!W)return;const i=Math.max(0,Math.min(W.length-1,at+n));W[i].scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',inline:'start',block:'nearest'})};
$('#tabs').insertAdjacentHTML('beforeend',TABS.map(([k,n])=>`<button type="button" data-t="${k}">${n}</button>`).join(''));
$('#tabs').onclick=ev=>{const b=ev.target.closest('[data-t]');if(b){tab=b.dataset.t;history.replaceState(null,'','#'+tab);show()}};
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(TABS.some(t=>t[0]===h)&&h!==tab){tab=h;show()}});
$('#opt').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;if(d.n)return turn(+d.n);};
$('#opt').onchange=ev=>{const x=ev.target,d=x.dataset;if(d.g)O[d.g]=x.type==='checkbox'?x.checked:x.value;show();$(`[data-g=${d.g}]`)?.focus()};
addEventListener('keydown',ev=>{if(/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)||ev.target.isContentEditable)return;if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){if(ev.target.closest?.('.view')||ev.target===document.body){ev.preventDefault();turn(ev.key==='ArrowRight'?1:-1)}}});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{const v=$('.view');if(v)v.style.setProperty('--z',zoom())},120)});

function diffHTML(){const T=[
 ['Shot List Revision',[['Added','Added, Omitted and Changed at the top, by shot.'],['Changed','A changed cell takes the revision’s color, with the old value struck through under it.'],['Changed','Scenes are cream rows and the lines are light. The dark header and the full grid are gone.'],['Changed','The revision’s name is beside the title.'],['Changed','An omitted shot is gray with one line through the whole row.'],['Removed','The Added and Omitted tags on the shots.'],['Same','Every column, and the asterisk at the end of a changed shot. Not Shot prints the same way on the As Shot version.']]],
 ['Festival Plans Compared',[['Added','Every festival in each plan by round, with its deadline. A festival only one plan has is underlined.'],['Added','Which plan is current, and what each one is for.'],['Changed','Best Case and Worst Case are dated steps, not a line with arrows.'],['Renamed','Targets is Festivals. Months Waiting (Worst Case) is Longest Wait for an Answer. Premieres Spent is Premiere Used. Award Routes is Award Eligibility.'],['Removed','Closed by the Online Date is no longer a count. The date itself prints as Planned Online Release.']]]];
 return `<div class="wrap"><p class="key">The dates, shots and festivals are made up to fill the pages.</p>${T.map(([n,R])=>`<h2>${n}</h2><table class="dif" style="margin-bottom:26px"><tbody>${R.map(r=>`<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</tbody></table>`).join('')}</div>`}
document.fonts.ready.then(()=>Promise.all(['600 20px "EB Garamond"','italic 600 20px "EB Garamond"','italic 400 18px "EB Garamond"','400 13px Lato','700 13px Lato','900 13px Lato'].map(f=>document.fonts.load(f)))).then(()=>show())}
