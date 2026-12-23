{const $=s=>document.querySelector(s);
const TABS=[['scr','Festival Path on Screen'],['path','Festival Path Print'],['diff','What Changes'],['rev','Shot List Revision']];
const O={color:'#111111',bw:false,mark:false};
let tab=TABS.some(t=>t[0]===location.hash.slice(1))?location.hash.slice(1):'scr',at=0;
function opts(){const c=tab!=='diff'&&tab!=='scr';let h='';if(c)h+=`<label>Color <select data-g="color">${[['#111111','Black &amp; Cream'],['#bd5103','Burnt Orange'],['#1f3a5f','Navy']].map(([v,n])=>`<option value="${v}" ${O.color===v?'selected':''}>${n}</option>`).join('')}</select></label><label><input type="checkbox" data-g="bw" ${O.bw?'checked':''}> Black &amp; White</label><label><input type="checkbox" data-g="mark" ${O.mark?'checked':''}> Clementine Films Credit</label><span class="nav"><button type="button" data-n="-1" aria-label="Previous page">‹</button><span id="cnt"></span><button type="button" data-n="1" aria-label="Next page">›</button></span>`;
 $('#opt').innerHTML=h;$('#opt').hidden=!c;$('#opt').style.display=c?'':'none'}
const PW=()=>tab==='path'?816:1056;
const zoom=()=>{const w=innerWidth,L=PW()>816;return w<760?(w-24)/PW():L?Math.min(1.05,(w-70)/PW()):tab==='path'?Math.min(1.1,(w-60)/816):w<1180?Math.min(.95,(w-60)/PW()):Math.min(.95,(w-70)/(PW()*2+18))};
function show(keep){const v=$('.view');const x=keep&&v?v.scrollLeft:0;
 [...$('#tabs').querySelectorAll('button')].forEach(b=>{b.classList.toggle('on',b.dataset.t===tab);b.setAttribute('aria-current',b.dataset.t===tab?'page':'false')});opts();const m=$('#main');
 if(tab==='scr'){m.innerHTML=scrHTML();return}
 if(tab==='diff'){m.innerHTML=diffHTML();return}
 const P=lay(D[tab](O),{t:O.color,bw:O.bw,mark:O.mark});m.innerHTML='<div class="view" tabindex="0" aria-label="Pages"></div>';const V=$('.view');V.classList.toggle('one',P.length===1&&!P[0].classList.contains('land'));V.style.setProperty('--z',zoom());P.forEach(p=>{const w=document.createElement('div');w.className='w'+(p.classList.contains('land')?' l':'');w.appendChild(p);V.appendChild(w)});V.scrollLeft=x;
 const c=()=>{const W=[...V.children];const l=V.getBoundingClientRect().left;at=W.reduce((b,w,i)=>Math.abs(w.getBoundingClientRect().left-l-40)<Math.abs(W[b].getBoundingClientRect().left-l-40)?i:b,0);if(V.scrollLeft+V.clientWidth>=V.scrollWidth-4&&V.scrollWidth>V.clientWidth+4)at=W.length-1;$('#cnt').textContent=`Page ${at+1} of ${W.length}`};V.addEventListener('scroll',c);c()}
const turn=n=>{const W=$('.view')?.children;if(!W)return;const i=Math.max(0,Math.min(W.length-1,at+n));W[i].scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',inline:'start',block:'nearest'})};
$('#tabs').insertAdjacentHTML('beforeend',TABS.map(([k,n])=>`<button type="button" data-t="${k}">${n}</button>`).join(''));
$('#tabs').onclick=ev=>{const b=ev.target.closest('[data-t]');if(b){tab=b.dataset.t;history.replaceState(null,'','#'+tab);show()}};
const scrGo=ev=>{if(tab!=='scr')return;const b=ev.target.closest('button'),k=scrOn(ev);if(!k)return;const y=scrollY;$('#main').innerHTML=scrHTML();scrollTo(0,y);$(`[data-s=${k}]`)?.focus({preventScroll:true})};$('#main').addEventListener('click',scrGo);$('#main').addEventListener('change',scrGo);$('#main').addEventListener('toggle',ev=>window.scrFold(ev),true);
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(TABS.some(t=>t[0]===h)&&h!==tab){tab=h;show()}});
$('#opt').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;if(d.n)return turn(+d.n);};
$('#opt').onchange=ev=>{const x=ev.target,d=x.dataset;if(d.g)O[d.g]=x.type==='checkbox'?x.checked:x.value;show();$(`[data-g=${d.g}]`)?.focus()};
addEventListener('keydown',ev=>{if(/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)||ev.target.isContentEditable)return;if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){if(ev.target.closest?.('.view')||ev.target===document.body){ev.preventDefault();turn(ev.key==='ArrowRight'?1:-1)}}});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{const v=$('.view');if(v)v.style.setProperty('--z',zoom())},120)});

function diffHTML(){const T=[
 ['From the Last Mock',[
  ['Changed','The path no longer lists every festival as the plan. It shows one next move, why, and what would change it.'],
  ['Removed','“If Yes, Accept” as a single column. Each of the next two festivals now has its own If Yes and If No.'],
  ['Removed','“If You Choose Another Plan Instead.” The dates under Trade-Offs now compare the strategies.'],
  ['Removed','The Goal menu with one goal.'],
  ['Renamed','“Do This Next” is Next Move. “Stop Holding” is Stop Saving the World Premiere. “First Screening” is First Screening Saved For. “In” and “Not In” are Accepted and Rejected.'],
  ['Moved','The full list of festivals is folded under Every Festival. Deadlines, + Festival and Skip (now Take Off the List) are on the List tab.'],
  ['Moved','Telluride and SXSW wait in Later. Hamptons, deadCenter and New Hampshire join the sample.'],
  ['Added','Tabs: Path, List, Goals and Trade-Offs, List Test.'],
  ['Added','The premieres you’d count, marked for each first choice.'],
  ['Renamed','The process labels are Not Submitted, Submitted, Accepted, Screening, Won Prize, Won Prize (Awards Qualifying), Rejected, Turned Down and Closed.'],
  ['Renamed','Reach, Realistic and Safety are Long Shot, Possible and Likely, in rose.'],
  ['Changed','Every tag is black text on a light fill. Orange only marks something you need to do. The status boxes are gone from this screen and its print.'],
  ['Moved','Every Festival is grouped by what happens next: Your Move, Waiting to Hear, Screening and Out. Your choice shows under each festival’s name.'],
  ['Replaced','Asking for more time and asking where the film stands. A yes now brings up to five plays: Split the Premiere, Accept With an Exit, Bet on a First Choice, Trade the Premiere and Go All In on the Oscars.'],
  ['Added','Plays for before you submit, after a no, once the film is screening, and after a win.'],
  ['Changed','The first and third trade-off questions are answered with plays.'],
  ['Added','Invitations, rule changes, the Student Academy Award, and money held back for Later.'],
  ['Same','More than one plan, What If with Keep It and Discard, Undo, Picture Lock and Planned Online Release.']]],
 ['From the Live Page',[
  ['Added','A Path view, first on the Plan page. Timeline, Compare, Map and Early Plan stay.'],
  ['Renamed','Round A is First Choice, Round B is Second Choice and Round C is Later, everywhere the rounds appear: Timeline, Compare, Festivals, a festival’s own panel and the Festival Plan print.'],
  ['Replaced','The Goal menu becomes a ranking. Big Premiere becomes Premiere at an Indie Darling, and Awards becomes Oscar-Qualifying. Screen at More Than One Major is new.'],
  ['Same','Buyers and Sales, Audiences, Home City, and School and Grading can be added under the ranking. They don’t change the next move.'],
  ['Renamed','Reach, Realistic and Safety are Long Shot, Possible and Likely, and mark your chances only.'],
  ['Added','The kind of festival: Major or Renowned from your lists, Shorts Festival or Not Rated from the library, and Regional for the rest.'],
  ['Added','What If gains You Get Into and You Don’t Get Into. Lock Date, Runtime, Online Date and Drop a Target stay.'],
  ['Changed','The fee total and the budget cap move to the List tab, beside the money you hold back.'],
  ['Replaced','The Festival Plans Compared print becomes Festival Path, one page.']]],
 ['Festival Path Print',[
  ['Same','One page, for the plan that’s open.'],
  ['Changed','It shows the next move, where the three goals and the premiere stand, and what to do after a yes or a no from the next two festivals.'],
  ['Removed','The list of every festival, and the two lines on the other plan.']]]];
 return `<div class="wrap"><p class="key">The film, its budget and its own dates are made up. The festivals, rules, dates and fees are real, and a date from the last cycle says so.</p>${T.map(([n,R])=>`<h2>${n}</h2><table class="dif" style="margin-bottom:26px"><tbody>${R.map(r=>`<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</tbody></table>`).join('')}</div>`}
document.fonts.ready.then(()=>Promise.all(['600 20px "EB Garamond"','italic 600 20px "EB Garamond"','italic 400 18px "EB Garamond"','400 13px Lato','700 13px Lato','900 13px Lato'].map(f=>document.fonts.load(f)))).then(()=>show())}
