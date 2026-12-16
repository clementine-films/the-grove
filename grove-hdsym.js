/* Heading tag symbols (Dec 16): strips and rows show a small symbol per heading tag instead of words.
   The words live only in the Scene panel's Heading tags. Hover (or press and hold on a phone) names the symbol. */
(function(root){
  const P={
    'FLASHBACK':'<path d="M6 3 2.5 6.5 6 10"/><path d="M2.5 6.5H10a3.5 3.5 0 0 1 0 7H7"/>',
    'FLASH FORWARD':'<path d="M10 3l3.5 3.5L10 10"/><path d="M13.5 6.5H6a3.5 3.5 0 0 0 0 7h3"/>',
    'DREAM':'<path d="M11 2.3a6 6 0 1 0 2.8 9.2A4.7 4.7 0 0 1 11 2.3z"/>',
    'NIGHTMARE':'<path class="f" d="M11 2.3a6 6 0 1 0 2.8 9.2A4.7 4.7 0 0 1 11 2.3z"/>',
    'FANTASY':'<path d="M8 1.6c.5 4.3 2 5.8 6.4 6.4-4.4.6-5.9 2.1-6.4 6.4-.5-4.3-2-5.8-6.4-6.4C6 7.4 7.5 5.9 8 1.6z"/>',
    'MEMORY':'<circle cx="8" cy="8" r="5.6" stroke-dasharray="2.2 2"/><circle class="f" cx="8" cy="8" r="1.5"/>',
    'PRESENT DAY':'<circle cx="8" cy="8" r="5.6"/><circle class="f" cx="8" cy="8" r="2.4"/>',
    'MONTAGE':'<rect class="w" x="6.5" y="2" width="7.5" height="5.5"/><rect class="w" x="4.2" y="4.6" width="7.5" height="5.5"/><rect class="w" x="2" y="7.6" width="7.5" height="5.5"/>',
    'SERIES OF SHOTS':'<rect x="1.4" y="6" width="3.6" height="4"/><rect x="6.2" y="6" width="3.6" height="4"/><rect x="11" y="6" width="3.6" height="4"/>',
    'INTERCUT':'<path d="M2 5.2h11M10 2.4l3 2.8-3 2.8"/><path d="M14 10.8H3M6 8l-3 2.8L6 13.6"/>',
    'INTERCUT · PHONE':'<path d="M4.3 2.4h2.2l1 3-1.5 1c.8 1.7 1.8 2.7 3.5 3.5l1-1.5 3 1v2.2c0 1-.8 1.7-1.8 1.6C6.9 12.8 3.2 9.1 2.8 4.3c-.1-1 .5-1.9 1.5-1.9z"/>',
    'SPLIT SCREEN':'<rect x="1.8" y="3" width="12.4" height="10"/><path d="M8 3v10"/>',
    'SLOW MOTION':'<path d="M4.3 2h7.4M4.3 14h7.4M5.3 2c0 4 5.4 4 5.4 6s-5.4 2-5.4 6M10.7 2c0 4-5.4 4-5.4 6s5.4 2 5.4 6"/>',
    'UNDERWATER':'<path d="M1.5 6c1.5-1.5 3-1.5 4.3 0s2.9 1.5 4.3 0 2.9-1.5 4.4 0M1.5 10.8c1.5-1.5 3-1.5 4.3 0s2.9 1.5 4.3 0 2.9-1.5 4.4 0"/>',
    'MOVING':'<path d="M7 8h7M11 5l3 3-3 3M1.8 5.4h3.6M1.2 8h3.4M1.8 10.6h3.6"/>',
    'DRIVING':'<circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="1.6"/><path d="M2.2 7h4.2M9.6 7h4.2M8 9.6V14"/>',
    'RAIN':'<path d="M5 2.5 3.6 6.5M9 2.5 7.6 6.5M13 2.5l-1.4 4M7 9l-1.4 4M11 9l-1.4 4"/>',
    'SNOW':'<path d="M8 2v12M2.8 5l10.4 6M2.8 11l10.4-6"/>',
    'POV':'<path d="M1.4 8C3.4 4.6 5.6 3.6 8 3.6s4.6 1 6.6 4.4c-2 3.4-4.2 4.4-6.6 4.4S3.4 11.4 1.4 8z"/><circle class="f" cx="8" cy="8" r="2.1"/>',
    'INSERT':'<path d="M2 5.6V2h3.6M10.4 2H14v3.6M14 10.4V14h-3.6M5.6 14H2v-3.6"/><circle class="f" cx="8" cy="8" r="1.7"/>',
    '~TIME':'<circle cx="8" cy="8" r="6"/><path d="M8 4.4V8l2.6 1.6"/>',
    '~OTHER':'<path d="M8 2.4 13.6 8 8 13.6 2.4 8z"/>'};
  // a year ("1985"), "10 YEARS EARLIER", "LATER THAT YEAR"… = a time jump; anything typed that we don't know = the plain mark
  const kind=m=>{m=String(m||'').toUpperCase().trim();if(P[m])return m;if(/\b(1[89]|20)\d\d\b|\b(YEARS?|MONTHS?|WEEKS?|DAYS?|DECADES?)\b.*\b(EARLIER|LATER|AGO|BEFORE|AFTER)\b|^(EARLIER|LATER) THAT/.test(m))return '~TIME';return '~OTHER'};
  const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const name=m=>root.GroveSlug?GroveSlug.modLabel(m):String(m);
  const svg=m=>`<svg viewBox="0 0 16 16" aria-hidden="true">${P[kind(m)]}</svg>`;
  const one=m=>`<span class="hdsym" role="img" tabindex="-1" aria-label="${esc(name(m))}" data-n="${esc(name(m))}">${svg(m)}</span>`;
  const row=mods=>(mods||[]).length?`<span class="hdsyms">${mods.map(one).join('')}</span>`:'';
  const CSS=`.hdsyms{display:inline-flex;gap:3px;margin-right:6px;vertical-align:-3px}
.hdsym{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;box-sizing:border-box;background:#fff;border:1px solid #111;border-radius:3px;flex:none;cursor:default}
.hdsym svg{width:12px;height:12px;fill:none;stroke:#111;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.hdsym svg .f{fill:#111;stroke:none}.hdsym svg .w{fill:#fff}
.hdtip{position:fixed;z-index:99999;background:#111;color:#fff;font:600 12px/1.2 system-ui,sans-serif;padding:5px 8px;border-radius:4px;pointer-events:none;white-space:nowrap}
@media print{.hdsym{-webkit-print-color-adjust:exact;print-color-adjust:exact}}`;
  // hover names it; press and hold names it on a phone (no tap is taken from the strip underneath)
  let tip=null,tmr=0;const hide=()=>{clearTimeout(tmr);if(tip){tip.remove();tip=null}};
  const show=el=>{hide();const b=el.getBoundingClientRect();tip=document.createElement('div');tip.className='hdtip';tip.textContent=el.dataset.n;document.body.appendChild(tip);
    const w=tip.offsetWidth;tip.style.left=Math.max(6,Math.min(innerWidth-w-6,b.left+b.width/2-w/2))+'px';tip.style.top=(b.top>34?b.top-tip.offsetHeight-6:b.bottom+6)+'px'};
  if(typeof document!=='undefined'){
    const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    document.addEventListener('mouseover',e=>{const s=e.target.closest&&e.target.closest('.hdsym');if(s){clearTimeout(tmr);tmr=setTimeout(()=>show(s),250)}},true);
    document.addEventListener('mouseout',e=>{if(e.target.closest&&e.target.closest('.hdsym'))hide()},true);
    document.addEventListener('touchstart',e=>{const s=e.target.closest&&e.target.closest('.hdsym');if(!s)return;clearTimeout(tmr);tmr=setTimeout(()=>show(s),420)},{capture:true,passive:true});
    ['touchend','touchcancel','scroll'].forEach(k=>document.addEventListener(k,()=>{clearTimeout(tmr);setTimeout(hide,k==='scroll'?0:900)},{capture:true,passive:true}));
  }
  root.GroveHdSym={row,one,svg,kind,KINDS:Object.keys(P),CSS};
})(typeof window!=='undefined'?window:globalThis);
