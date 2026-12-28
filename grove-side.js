/* The Grove · the side menu, the same in every tool (Shared Pieces, Dec 28, 2026).
   On a laptop: ‹ at its top closes it to a thin edge with ›; how it was left is kept on this device (g.side).
   On a phone (700 px and under) it takes no width: its pages are a Page picker at the top of the page, under the stage row, and
   both scroll away with the page. The picker presses the side menu's own buttons, so every page opens as it always has.
   A tool that lists more in its side menu (Call Sheets' days) gets a second picker, named by data-pick on that button's group. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const MQ=window.matchMedia('(max-width:700px)');
  const words=b=>[...b.childNodes].map(n=>n.nodeType===3?n.textContent:n.nodeType===1&&!n.matches('.badge,.cnt,.sqn+*')?n.textContent:'').join(' ').replace(/\s+/g,' ').trim();
  const count=b=>{const c=b.querySelector('.badge,.cnt');return c?c.textContent.trim():''};
  let sig='';
  function toggleBtn(side,w){let b=side.querySelector(':scope>.gsd-t');const shut=w.classList.contains('collapsed');
    if(!b){b=document.createElement('button');b.type='button';b.className='gsd-t';b.onclick=()=>{if(auto){auto=false;kept=true;document.querySelector('.wrap').classList.remove('collapsed')}else GroveShell.side()};side.prepend(b)}
    const t=shut?'›':'‹';if(b.textContent!==t){b.textContent=t;b.title=shut?'Show the Menu':'Hide the Menu';b.setAttribute('aria-label',b.title);b.setAttribute('aria-expanded',String(!shut))}}
  // the Page picker, drawn from the side menu as it stands
  function picker(side){const box=document.querySelector('#gStgRow .gz-pk');if(!box)return;const navs=[...side.querySelectorAll('.nav')];
    if(!MQ.matches||navs.length<2||getComputedStyle(side).getPropertyValue('--nopick').trim()){if(!box.hidden){box.hidden=true;box.innerHTML='';sig='';room()}return}
    const G=[];let g=null;const X=[];for(const n of side.children){if(n.classList.contains('grp')){g=[n.textContent.trim(),[]];G.push(g)}else if(n.classList.contains('nav')){if(!g){g=['',[]];G.push(g)}g[1].push(n)}else if(!n.classList.contains('gsd-t')){const L=n.matches('button')?[n]:[...n.querySelectorAll('button')];X.push(...L)}}
    const on=navs.findIndex(n=>n.classList.contains('on'));const xon=X.findIndex(n=>n.classList.contains('on'));const xt=n=>[...n.querySelectorAll('b,span,div,i')].filter(x=>!x.children.length).map(x=>x.textContent.trim()).filter(Boolean).join(' · ')||n.textContent.trim();
    let h=`<label class="gz-pk-l"><b>Page</b><select class="gz-pk-s" aria-label="Page">${G.map(([n,L])=>{const o=L.map(b=>{const c=count(b);return `<option value="${navs.indexOf(b)}">${e(words(b))}${c?` (${e(c)})`:''}</option>`}).join('');return G.length>1&&n?`<optgroup label="${e(n)}">${o}</optgroup>`:o}).join('')}</select></label>`;
    if(X.length>1)h+=`<label class="gz-pk-l"><b>${e(side.dataset.more||'Day')}</b><select class="gz-pk-x" aria-label="${e(side.dataset.more||'Day')}">${xon<0?'<option value="">Choose…</option>':''}${X.map((b,i)=>`<option value="${i}">${e(xt(b))}</option>`).join('')}</select></label>`;
    const s=h+'|'+on+'|'+xon;if(s!==sig||!box.firstChild){sig=s;box.innerHTML=h}
    const a=box.querySelector('.gz-pk-s'),x=box.querySelector('.gz-pk-x');if(on>=0)a.value=String(on);if(x)x.value=xon>=0?String(xon):'';
    a.onchange=()=>{const b=[...side.querySelectorAll('.nav')][+a.value];if(b)b.click();const m=$('main');if(m)m.scrollTop=0;setTimeout(()=>{const f=document.querySelector('#gStgRow .gz-pk-s');if(f)f.focus({preventScroll:true})},0)};
    if(x)x.onchange=()=>{const L=[];for(const n of side.children)if(!n.matches('.nav,.grp,.gsd-t'))L.push(...(n.matches('button')?[n]:n.querySelectorAll('button')));const b=L[+x.value];if(b)b.click()};
    if(box.hidden)box.hidden=false;room()}
  // on a phone the stage row and the picker lie over the top of the page, which leaves room for them and carries them up as it scrolls
  let H0=-1;
  function room(){const r=$('gStgRow'),m=$('main');if(!r||!m)return;const h=MQ.matches&&!r.hidden&&r.getClientRects().length?r.offsetHeight:0;if(h!==H0){H0=h;document.documentElement.style.setProperty('--gtop',h+'px')}follow()}
  function follow(){const r=$('gStgRow'),m=$('main');if(!r||!m)return;r.style.transform=MQ.matches&&m.scrollTop>0?`translateY(${-Math.min(m.scrollTop,H0+4)}px)`:''}
  function paint(){const side=$('side'),w=document.querySelector('.wrap');if(!side||!w)return;if(side.querySelector('.nav'))toggleBtn(side,w);picker(side);room()}
  // ---- a panel never covers the page: tables wider than what is left tighten to fit (print previews and day grids keep their own box)
  const KEEP='.prprev,.prpage,.page,.dq-stage,.sd-pv,.pgw,.cl-pg,.wbp,#prbody,.dood,.gcal,.bd,.bn,.scgrid';
  const pan=()=>{const p=$('panel');return !!(p&&p.classList.contains('open'))||document.body.classList.contains('gcmopen')};
  // the last step, for the widest tables on a small laptop: the side menu closes to its edge while the panel is open, and comes back with it
  let auto=false,kept=false;const wr=()=>document.querySelector('.wrap');
  function tuck(on){const w=wr();if(!w)return false;if(on){if(kept||w.classList.contains('collapsed'))return false;auto=true;w.classList.add('collapsed');return true}if(auto&&w.classList.contains('collapsed')&&localStorage.getItem('g.side')!=='0')w.classList.remove('collapsed');auto=false;kept=false}
  function fit(again){const m=$('main');if(!m)return;const T=[...m.querySelectorAll('table')].filter(t=>!t.closest(KEEP)&&!t.parentElement.closest('table'));
    if(MQ.matches||!pan()){for(const t of T)if(t.classList.contains('gz-fit'))t.classList.remove('gz-fit','gz-fit2');if(auto||kept)tuck(false);return}
    let left=false;
    const c=getComputedStyle(m),room=m.getBoundingClientRect().left+m.clientWidth-parseFloat(c.paddingRight)+1;
    for(const t of T){if(!t.getClientRects().length)continue;const over=()=>{let b=room;for(let x=t.parentElement;x&&x!==m;x=x.parentElement){if(/auto|scroll|hidden/.test(getComputedStyle(x).overflowX)){b=Math.min(b,x.getBoundingClientRect().left+x.clientLeft+x.clientWidth+1);break}}return t.getBoundingClientRect().right>b};
      t.classList.remove('gz-fit','gz-fit2');if(over()){t.classList.add('gz-fit');if(over()){t.classList.add('gz-fit2');if(over())left=true}}}
    if(left&&again!==1&&tuck(true))fit(1)}
  // the Board draws its own columns; drawn again only when the room for it has changed
  let bw=0;function board(){if(MQ.matches||typeof bdRoom!=='function'||typeof schTab==='undefined'||page!=='Schedule'||schTab!=='Board'||!document.querySelector('#main .dayblock'))return;const r=bdRoom();if(r&&Math.abs(r-bdAvail)>1&&r!==bw){bw=r;if(window.GroveKeep&&GroveKeep.pressed&&GroveKeep.pressed())return void setTimeout(()=>{bw=0;board()},120);render();bw=0}}
  const refit=()=>{fit();board()};
  // ---- leaving a page or tool closes its panel, by the panel's own ✕ (Esc: closeTop in grove-keys.js)
  const xOf=()=>{const p=$('panel');return p&&p.classList.contains('open')?[...p.querySelectorAll('.pclose,.x,[aria-label="Close"]')].find(b=>b.getClientRects().length&&/^\s*[✕×✖]\s*$/.test(b.textContent)):null};
  function close(){const x=xOf();if(x)x.click();return !!x}
  document.addEventListener('click',ev=>{const n=ev.target.closest&&ev.target.closest('#side .nav');if(n&&!n.classList.contains('on'))close()},true);
  function start(){const side=$('side'),m=$('main'),w=document.querySelector('.wrap');if(!side||!m)return;
    new MutationObserver(()=>paint()).observe(side,{childList:true,subtree:true,characterData:true});
    new MutationObserver(()=>paint()).observe(w,{attributes:true,attributeFilter:['class']});
    new MutationObserver(()=>fit()).observe(m,{childList:true,subtree:true});new MutationObserver(refit).observe($('panel'),{attributes:true,attributeFilter:['class']});new MutationObserver(refit).observe(document.body,{attributes:true,attributeFilter:['class']});new MutationObserver(refit).observe(w,{attributes:true,attributeFilter:['class']});let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(refit,120)});
    m.addEventListener('scroll',follow,{passive:true});MQ.addEventListener('change',()=>{H0=-1;sig='';paint()});addEventListener('resize',()=>room());
    // a finger that starts on the stage row or the picker still scrolls the page
    let y0=null;document.addEventListener('touchstart',ev=>{y0=MQ.matches&&ev.touches.length===1&&ev.target.closest&&ev.target.closest('#gStgRow')?ev.touches[0].clientY:null},{passive:true});
    document.addEventListener('touchmove',ev=>{if(y0==null)return;const y=ev.touches[0].clientY;m.scrollTop+=y0-y;y0=y},{passive:true});
    if(window.ResizeObserver)new MutationObserver(()=>{const r=$('gStgRow');if(r&&!r._gso){r._gso=new ResizeObserver(()=>room());r._gso.observe(r)}}).observe(document.body,{childList:true});
    paint()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  window.GroveSide={paint,room,fit,close};
})();
