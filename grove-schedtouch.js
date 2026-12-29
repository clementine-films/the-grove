/* The Grove · dragging on the Schedule with a finger (Stage C 2.3, Arsh Dhillon, Dec 29).
   Press and hold a scene or a banner, then drag: between two scenes, onto another day, into the Boneyard. A swipe still scrolls.
   It is the mouse's own drag (startDrag, moveDrag, endDrag in index.html, with everything that adds to them): the finger's moves
   are passed on as the mouse's, so the line, the rules, Undo and what waits in the Sequencer are the same ones. What is the
   finger's is here, and works as it does on the Day Shooting Order (grove-seqdrag.js): the label above the finger, scrolling only
   once the finger heads for an edge, no redraw until the drop, and nothing moved when the touch is taken away.
   Touch events, not pointer events: a hold and a swipe start alike, so the page can only be kept still after the hold, and only a
   touchmove that was listened for before the touch began can do that. It is listened for on the Board and nowhere else. */
(function(){
  'use strict';
  const HOLD=380,SLOP=9;
  const NOT='button:not(.ins),a,input,select,textarea,label,.hdsym,.gcm-m';
  let T=null;
  const ro=()=>document.body.classList.contains('gro');
  // a row the mouse can drag: its handle has the mouse's own start on it (crew call, wrap and drafts have none)
  const rowOf=t=>{const r=t.closest&&t.closest('tr.strip,tr.ban');return r&&r.querySelector(':scope>td.hd[onmousedown]')?r:null};
  const mine=ev=>[...ev.changedTouches].find(t=>t.identifier===T.id);
  function drop(){if(T){clearTimeout(T.tm);T=null}}

  function start(ev){if(T){if(T.on)ev.preventDefault();else drop();return}
    if(ev.touches.length!==1||ro()||ev.target.closest(NOT))return;const row=rowOf(ev.target);if(!row)return;const t=ev.touches[0];
    T={id:t.identifier,x:t.clientX,y:t.clientY,x0:t.clientX,y0:t.clientY,row,on:false,tm:setTimeout(lift,HOLD)}}
  function lift(){const t=T;if(!t||!t.row.isConnected||typeof dg!=='undefined'&&dg)return drop();
    const d=+t.row.dataset.d||0,i=+t.row.dataset.i,sc=t.row.dataset.sc||0,h=t.row.querySelector(':scope>td.hd'),none=()=>{};
    const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)){a.blur();if(!t.row.isConnected)return drop()}
    startDrag({button:0,target:h,clientX:t.x,clientY:t.y,preventDefault:none,stopPropagation:none},d,i,sc);if(!dg)return drop();
    t.on=true;t.item=d?BOARD[d][i]:null;t.d=d;t.i=i;t.sc=sc;document.body.classList.add('sk-drg');still();label()}
  const still=()=>{dg.vy=0;clearInterval(dg.timer);dg.timer=null};
  function label(){const g=dg.g,w=g.offsetWidth,h=g.offsetHeight;g.style.transform=`translate(${Math.max(4,Math.min(T.x+14,innerWidth-w-4))}px,${Math.max(4,T.y-h-26)}px)`}
  function aim(){const el=document.elementFromPoint(T.x,T.y)||document.body;el.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,clientX:T.x,clientY:T.y,buttons:1}));if(!dg)return;
    // picked up near an edge: nothing scrolls until the finger heads for that edge or has been away from it
    if(!dg.vy)T.free=true;else if(!T.free&&(T.y-T.y0)*dg.vy<12)still();label()}
  function move(ev){if(!T)return;const t=mine(ev);if(T.on)if(ev.cancelable)ev.preventDefault();else return end(false);if(!t)return;T.x=t.clientX;T.y=t.clientY;
    const far=Math.hypot(T.x-T.x0,T.y-T.y0);if(!T.on){if(far>SLOP)drop();return}if(far>5)T.gone=true;if(T.gone)aim()}
  function up(ev){if(!T||!mine(ev))return;if(!T.on)return drop();if(ev.cancelable)ev.preventDefault();end(true)}
  function end(ok){const t=T;T=null;if(!t)return;clearTimeout(t.tm);if(!t.on)return;document.body.classList.remove('sk-drg');if(!dg)return;
    // let go where it was, taken away, or the Board under it is no longer the one it was picked up from: nothing moves
    if(!ok||!t.gone||(t.d?(BOARD[t.d]||[])[t.i]!==t.item:!BONE.some(x=>String(x)===String(t.sc))))dg.target=null;
    const go=()=>{document.body.dispatchEvent(new MouseEvent('mouseup',{bubbles:true,clientX:t.x,clientY:t.y}));if(dg)endDrag()};if(dg.target)GroveSched.own(go);else go()}
  const off=()=>{if(T&&T.on)end(false);else drop()};

  // the page moving under a finger that is waiting is a scroll, not a hold; under one that is dragging, the line follows
  document.addEventListener('scroll',()=>{if(!T)return;if(!T.on)drop();else if(T.gone)aim()},true);
  document.addEventListener('contextmenu',ev=>{if(T||rowOf(ev.target)&&ev.pointerType==='touch')ev.preventDefault()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)off()});
  window.addEventListener('blur',off);
  window.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&T&&T.on){ev.preventDefault();ev.stopImmediatePropagation();end(false)}},true);
  // a redraw asked for during a drag waits: the drop draws the page
  {const _r=render;render=function(){if(T&&T.on)return;return _r.apply(this,arguments)}}

  const P1={passive:false},seen=new WeakSet();
  function listen(){for(const b of document.querySelectorAll('#main .dayblock,#main #bonebox')){if(seen.has(b)||b.closest('.prpage,.lyscope'))continue;seen.add(b);b.addEventListener('touchstart',start,P1);b.addEventListener('touchmove',move,P1);b.addEventListener('touchend',up,P1);b.addEventListener('touchcancel',ev=>{if(T&&mine(ev))off()})}}
  if(navigator.maxTouchPoints||'ontouchstart' in window){const go=()=>{const m=document.getElementById('main');if(m)new MutationObserver(listen).observe(m,{childList:true,subtree:true});listen()};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()}
})();
