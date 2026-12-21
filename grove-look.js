/* The Grove · site-wide look rules (Design Language), loaded last so they hold in every tool.
   - Nothing is faded: a control that can't be used yet keeps full black text and shows a dashed outline (rec 4).
   - Every control a key reaches shows a 2 px orange focus ring.
   - The side panel docks beside the page and the page narrows, so nothing is covered (rec 2 / P4); it is 390 px wide,
     limited to the window's height and scrolls on its own. On a phone it takes the screen and closes with ✕ or Esc.
   - Hover-only marks show on touch screens (P32). */
(function(){
  'use strict';
  const css=`
  button:disabled,input[type=button]:disabled,.btn:disabled,[aria-disabled="true"]{opacity:1!important;color:#111!important;border-style:dashed!important;cursor:default!important;filter:none!important}
  button:disabled:not([class*="x"]){border-width:1.5px;border-color:#111}
  .gtop button:disabled,.gk-undo button:disabled{color:#f6efe3!important;border-color:#f6efe3!important}
  input:disabled,select:disabled,textarea:disabled{opacity:1!important;color:#111!important;-webkit-text-fill-color:#111}
  ::placeholder{color:#111!important;opacity:1!important;font-style:italic}
  :focus-visible{outline:2px solid #bd5103!important;outline-offset:1px}
  tr[onclick]:focus-visible,.gk-row:focus-visible{outline:2px solid #bd5103!important;outline-offset:-2px}
  @media(min-width:700px){
    .wrap .panel{position:relative!important;box-shadow:none!important;top:auto;right:auto;bottom:auto;height:auto;max-height:100%;align-self:stretch}
    /* the panel sits beside the page here, so the page keeps its own margin only */
    .wrap:has(.panel.open) .main{padding-right:28px}
    .wrap .panel.open{width:390px!important;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain}
    .wrap .panel .pp{width:390px!important;max-width:390px;box-sizing:border-box}
    .wrap .panel .pp table{max-width:100%}
    /* a closed panel is nothing at all: its edge showed as a line down the page with Comments open */
    .wrap .panel:not(.open){border:0}
  }
  @media(hover:none){.mu-x,.tn,.lp-x,.cr-plus,.dp-h,.dp-rs,[class*="-x"]{opacity:1!important;visibility:visible!important}}
  `;
  function add(){if(document.getElementById('gLook'))return;const s=document.createElement('style');s.id='gLook';s.textContent=css;document.head.appendChild(s)}
  if(document.head)add();else document.addEventListener('DOMContentLoaded',add);
})();

// 4.11 (rec 17, Budget 83): one money format. A money box shows $25,000.00 as soon as the typing is done (Return, Tab or
// leaving the box), before the tool reads it; a box that's emptied stays empty. Tools read it back with their own num().
document.addEventListener('change',ev=>{const t=ev.target;if(!t||!t.dataset||t.dataset.money===undefined)return;const v=String(t.value||'').trim();if(!v)return;
  const n=parseFloat(v.replace(/[$,\s]/g,''));if(isFinite(n))t.value=n.toLocaleString('en-US',{style:'currency',currency:'USD'})},true);
// 4.13 (P32: Shoot Day 68, Script 150, Travel & Post 156): controls that only showed on hover are there on a touch screen.
// Lighting Plan ✕ on chips and fixture rows, Credits' + under a role, the DPR's collapse marks (grown to a finger's size) and resize handles.
(function(){const st=document.createElement('style');st.textContent=`@media (hover:none),(pointer:coarse){
  .lp .chip .cx{display:inline!important;padding:0 4px}.lp .cx.row{opacity:1!important}
  .cr-pl{opacity:1!important}
  .dq-col{opacity:1!important;font-size:12px!important;padding:6px 4px!important}
  .rz{opacity:.35!important}}
  .lp .chip .cx:focus-visible,.lp .cx.row:focus-visible{display:inline!important;opacity:1!important}`;document.head.appendChild(st)})();
