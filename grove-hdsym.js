/* Heading tag symbols (Dec 16): six tags get a small symbol after the slugline on strips and rows —
   Fantasy, Flashback, Montage, Intercut (phone too), Split Screen, Series of Shots. Every other tag shows nothing there;
   all tags, with their words, live in The Grove's Scene panel. Hover (or press and hold on a phone) names a symbol. */
(function(root){
  const P={
    'FLASHBACK':'<path d="M4.6 15v-2.9C2.9 11 2 9.2 2 7.3 2 4 4.6 1.5 8 1.5c3.2 0 5.8 2.3 5.8 5.4l1.2 2.5-1.2.5v2a1.3 1.3 0 0 1-1.3 1.3h-1.8V15"/><path class="f" d="M8.1 4.9v4.4L5.2 7.1zM11.1 4.9v4.4L8.2 7.1z"/>',
    'FANTASY':'<path d="M8 1.6c.5 4.3 2 5.8 6.4 6.4-4.4.6-5.9 2.1-6.4 6.4-.5-4.3-2-5.8-6.4-6.4C6 7.4 7.5 5.9 8 1.6z"/>',
    'MONTAGE':'<rect class="w" x="6.5" y="2" width="7.5" height="5.5"/><rect class="w" x="4.2" y="4.6" width="7.5" height="5.5"/><rect class="w" x="2" y="7.6" width="7.5" height="5.5"/>',
    'INTERCUT':'<path d="M1.6 4.2h1.9a3.8 3.8 0 0 1 0 7.6H1.6M14.4 4.2h-1.9a3.8 3.8 0 0 0 0 7.6h1.9M7.3 8h1.4"/>',
    'SPLIT SCREEN':'<rect x="1.8" y="3" width="12.4" height="10"/><path d="M8 3v10"/>',
    'SERIES OF SHOTS':'<rect x="1.4" y="6" width="3.6" height="4"/><rect x="6.2" y="6" width="3.6" height="4"/><rect x="11" y="6" width="3.6" height="4"/>'};
  const kind=m=>{m=String(m||'').toUpperCase().replace(/\s+/g,' ').trim();if(m==='INTERCUT · PHONE'||/^INTERCUT\b/.test(m))return 'INTERCUT';return P[m]?m:''};
  const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const name=m=>root.GroveSlug?GroveSlug.modLabel(m):String(m);
  const one=m=>{const k=kind(m);return k?`<span class="hdsym" role="img" aria-label="${esc(name(m))}" data-n="${esc(name(m))}"><svg viewBox="0 0 16 16" aria-hidden="true">${P[k]}</svg></span>`:''};
  const row=mods=>{const h=(mods||[]).map(one).join('');return h?`<span class="hdsyms">${h}</span>`:''};
  const CSS=`.hdsyms{display:inline-flex;gap:3px;margin-left:7px;vertical-align:-3px;white-space:nowrap}
.hdsym{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;box-sizing:border-box;background:#fff;border:1px solid #111;border-radius:3px;flex:none;cursor:default}
.hdsym svg{width:12px;height:12px;fill:none;stroke:#111;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.hdsym svg .f{fill:#111;stroke:none}.hdsym svg .w{fill:#fff}
.hdtip{position:fixed;z-index:99999;background:#111;color:#fff;font:600 12px/1.2 system-ui,sans-serif;padding:5px 8px;border-radius:4px;pointer-events:none;white-space:nowrap}
@media print{.hdsym{-webkit-print-color-adjust:exact;print-color-adjust:exact}.hdtip{display:none}}`;
  let tip=null,tmr=0;const hide=()=>{clearTimeout(tmr);if(tip){tip.remove();tip=null}};
  const show=el=>{hide();if(!el.isConnected)return;const b=el.getBoundingClientRect();tip=document.createElement('div');tip.className='hdtip';tip.textContent=el.dataset.n;document.body.appendChild(tip);
    const w=tip.offsetWidth;tip.style.left=Math.max(6,Math.min(innerWidth-w-6,b.left+b.width/2-w/2))+'px';tip.style.top=(b.top>34?b.top-tip.offsetHeight-6:b.bottom+6)+'px'};
  if(typeof document!=='undefined'){
    const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    document.addEventListener('mouseover',e=>{const s=e.target.closest&&e.target.closest('.hdsym');if(s){clearTimeout(tmr);tmr=setTimeout(()=>show(s),250)}},true);
    document.addEventListener('mouseout',e=>{if(e.target.closest&&e.target.closest('.hdsym'))hide()},true);
    document.addEventListener('touchstart',e=>{const s=e.target.closest&&e.target.closest('.hdsym');if(!s)return;clearTimeout(tmr);tmr=setTimeout(()=>show(s),420)},{capture:true,passive:true});
    ['touchend','touchcancel'].forEach(k=>document.addEventListener(k,()=>{clearTimeout(tmr);setTimeout(hide,900)},{capture:true,passive:true}));
    document.addEventListener('scroll',hide,{capture:true,passive:true});
  }
  root.GroveHdSym={row,one,kind,KINDS:Object.keys(P),CSS};
})(typeof window!=='undefined'?window:globalThis);
