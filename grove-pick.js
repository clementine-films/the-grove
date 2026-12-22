/* The Grove · type-and-pick fields (Dec 22): a real dropdown under a field you type into. Used By (a scene's elements) and the ADR
   lines use it. A field is <input class="gpk" data-src="name" data-arg="…" data-k="…">; the source says what it offers and what a
   pick does: {opts(arg,q,input) → [{t, s, head, v}], pick(arg,o,input), back(arg) (Backspace in an empty field)}.
   Keys: ↓ ↑ move, Return picks, Esc closes, Tab leaves. A pick redraws the tool, and typing carries on in the same field. */
(function(){
  'use strict';
  const SRC={};let box=null,cur=null,O=[],at=0;
  const isF=t=>t&&t.classList&&t.classList.contains('gpk')&&!t.disabled&&!t.readOnly;
  function mount(){if(box&&box.isConnected)return box;box=document.createElement('div');box.className='gpk-l';box.id='gpkList';box.setAttribute('role','listbox');box.hidden=true;box.onmousedown=e=>{e.preventDefault();const d=e.target.closest('[data-n]');if(d)pick(+d.dataset.n)};document.body.appendChild(box);return box}
  function place(){if(!cur||!cur.isConnected||box.hidden)return;const f=cur.closest('.gpk-b')||cur,r=f.getBoundingClientRect(),h=innerHeight,w=Math.min(innerWidth-16,Math.max(r.width,260));box.style.width=w+'px';box.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';
    const below=h-r.bottom-10,above=r.top-10,up=below<170&&above>below;box.style.maxHeight=Math.min(280,Math.max(110,up?above:below))+'px';box.style.top=up?'auto':(r.bottom+2)+'px';box.style.bottom=up?(h-r.top+2)+'px':'auto'}
  function show(f,keep){const S=SRC[f.dataset.src];if(!S)return;cur=f;O=S.opts(f.dataset.arg,f.value.trim(),f)||[];if(!keep)at=S.none&&!f.value.trim()?-1:0;at=Math.min(at,O.length-1);const b=mount();b.textContent='';let h='';
    O.forEach((o,n)=>{if((o.head||'')!==h){h=o.head||'';if(h){const s=document.createElement('small');s.textContent=h;b.appendChild(s)}}const d=document.createElement('div');d.setAttribute('role','option');d.id='gpkO'+n;d.dataset.n=n;d.className=n===at?'on':'';d.setAttribute('aria-selected',String(n===at));const t=document.createElement('b');t.textContent=o.t;d.appendChild(t);if(o.s){const s=document.createElement('span');s.textContent=o.s;d.appendChild(s)}b.appendChild(d)});
    b.hidden=!O.length;f.setAttribute('aria-expanded',String(!b.hidden));f.setAttribute('aria-controls','gpkList');if(at>=0&&!b.hidden)f.setAttribute('aria-activedescendant','gpkO'+at);else f.removeAttribute('aria-activedescendant');place();if(!keep){setTimeout(place,160);setTimeout(place,360)}
    const on=b.querySelector('.on');if(on){if(on.offsetTop<b.scrollTop)b.scrollTop=on.offsetTop;else if(on.offsetTop+on.offsetHeight>b.scrollTop+b.clientHeight)b.scrollTop=on.offsetTop+on.offsetHeight-b.clientHeight}}
  function hide(){if(box)box.hidden=true;if(cur){cur.setAttribute('aria-expanded','false');cur.removeAttribute('aria-activedescendant')}}
  function again(k,ms){if(!k)return;setTimeout(()=>{const f=[...document.querySelectorAll('.gpk,input[data-k]')].find(x=>x.dataset.k===k);if(f&&document.activeElement!==f){f.focus({preventScroll:true});f.scrollIntoView({block:'nearest'})}},ms||0)}
  function pick(n){const o=O[n],f=cur;if(!o||!f)return;const S=SRC[f.dataset.src];hide();const nx=S.pick(f.dataset.arg,o,f);if(nx!==false)again(typeof nx==='string'?nx:f.dataset.k,20)}
  document.addEventListener('focusin',e=>{if(isF(e.target))show(e.target);else if(box&&!box.hidden)hide()});
  document.addEventListener('focusout',e=>{if(e.target===cur)hide()});
  document.addEventListener('click',e=>{if(isF(e.target)&&document.activeElement===e.target&&(!box||box.hidden))show(e.target)});
  document.addEventListener('input',e=>{if(isF(e.target))show(e.target)});
  addEventListener('keydown',e=>{const f=e.target;if(!isF(f)||e.isComposing)return;const open=box&&!box.hidden&&cur===f;const S=SRC[f.dataset.src];
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(e.metaKey||e.altKey||e.ctrlKey)return;e.preventDefault();e.stopImmediatePropagation();if(!open)return show(f);if(!O.length)return;at=e.key==='ArrowDown'?(at+1)%O.length:(at<=0?O.length:at)-1;show(f,true)}
    else if(e.key==='Enter'&&!e.metaKey&&!e.shiftKey){if(open&&at>=0&&O[at]){e.preventDefault();e.stopImmediatePropagation();pick(at)}else if(!open&&S&&S.only){e.preventDefault();e.stopImmediatePropagation();show(f)}}
    else if(e.key==='Escape'&&open){e.preventDefault();e.stopImmediatePropagation();hide()}
    else if(e.key==='Backspace'&&!f.value&&S&&S.back&&S.back(f.dataset.arg)!==false){e.preventDefault();e.stopImmediatePropagation();again(f.dataset.k,20)}},true);
  addEventListener('scroll',e=>{if(box&&!box.hidden&&e.target!==box)place()},true);addEventListener('resize',place);
  {const s=document.createElement('style');s.textContent=`.gpk-l{position:fixed;z-index:9000;background:#fff;border:1.5px solid #111;overflow:auto;overscroll-behavior:contain;color:#111;box-shadow:0 6px 18px rgba(0,0,0,.18)}.gpk-l small{display:block;padding:9px 10px 3px;font:900 12px Lato,sans-serif}.gpk-l div{padding:8px 10px;cursor:pointer;display:flex;justify-content:space-between;gap:12px;align-items:baseline;font:14px/1.3 Lato,sans-serif;border-top:1px solid #ece4d6}.gpk-l div:first-child,.gpk-l small+div{border-top:0}.gpk-l div b{font-weight:700;min-width:0;overflow-wrap:anywhere}.gpk-l div span{flex:none;max-width:45%;font-size:12.5px}.gpk-l .on,.gpk-l div:hover{background:#f6ebe3}
.gpk-b{display:flex;flex-wrap:wrap;gap:5px;border:1px solid #c9c0b0;background:#fff;padding:4px 5px;margin-top:3px}.gpk-b:focus-within{outline:2px solid #111;outline-offset:1px}.gpk-b input{border:0!important;margin:0!important;padding:4px!important;flex:1;min-width:90px;width:auto!important;outline:0!important;box-shadow:none!important;background:none!important;font:400 13px Lato,sans-serif}.gpk-c{display:inline-flex;align-items:center;border:1px solid #111;padding:1px 0 1px 8px;font:700 13px Lato,sans-serif;color:#111}.gpk-c button{border:0;background:none;color:#111;font:700 12px Lato,sans-serif;padding:5px 7px;cursor:pointer}
.gpk-n{display:flex;flex-wrap:wrap;gap:8px;align-items:center;border:1.5px solid #111;background:#fff;padding:9px 10px;margin-top:5px;font:13px Lato,sans-serif;color:#111}.gpk-n b{flex-basis:100%;overflow-wrap:anywhere}@media(max-width:700px){.gpk-b input{font-size:16px}}`;document.head.appendChild(s)}
  window.GrovePick={reg(n,o){SRC[n]=o},focus:again,hide};
})();
