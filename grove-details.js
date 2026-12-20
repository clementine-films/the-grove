/* The Grove · Production Details: facts with one home that several tools show (Arsh Dhillon, Dec 15, "1.8 homes").
   Logline and Genre = Settings › Production Details. The faculty (Production) advisor = the Production Book.
   All of them sit in the production's settings (logline, genre, nyuPA, nyuPAe). A production from before keeps what it had:
   until the one home is filled in, get() gives the first older copy (Casting's project info, the Press Kit, the Festival Plan). */
(function(){
  'use strict';
  const H=()=>(window.GroveShell&&GroveShell.handle&&GroveShell.handle())||(window.GroveBoard&&GroveBoard.handle());
  const rec=id=>{const h=H(),r=h&&h.get(id);return (r&&r.d)||{}};
  const T=v=>String(v==null?'':v).trim();
  const OLD={logline:()=>T((rec('castcfg').proj||{}).logline)||T(((rec('dlv').pk||{}).t||{}).log)||T(((rec('bbf').pp||{}).tx||{}).log),
    genre:()=>T((rec('castcfg').proj||{}).genre)||T((rec('fsp').film||{}).genre),advisor:()=>T((rec('fsp').film||{}).advisor),advisorEmail:()=>''};
  const KEY={logline:'logline',genre:'genre',advisor:'nyuPA',advisorEmail:'nyuPAe'};
  const sets=()=>{const h=H();return (h&&h.doc&&h.doc.settings)||{}};
  const get=k=>{const v=sets()[KEY[k]];if(v!=null)return T(v);try{return OLD[k]()}catch(e){return ''}};
  // owners change the production's settings; everyone else reads them
  const can=()=>{const h=H();return !!(h&&h.isOwner&&h.isOwner())};
  function set(k,v){const h=H();if(!h||!can())return;const s=Object.assign({},h.doc.settings||{},{[KEY[k]]:T(v)});h.doc.settings=s;h.update({settings:s});if(typeof render==='function'&&typeof PROD!=='undefined'&&PROD)render()}
  // goes to Settings with the card in view
  function open(){GroveTeam.settings();setTimeout(()=>{const c=document.getElementById('gs_details');if(c)c.scrollIntoView({block:'start'});const i=c&&c.querySelector('textarea,input');if(i)i.focus({preventScroll:true})},120)}
  // another tool's line for it: the words, and the way to its home
  const line=(k,esc)=>`<span class="gdl"><span>${esc(get(k))}</span>${can()?`<button type="button" class="gdl-b" onclick="event.preventDefault();GroveDetails.open()">Settings</button>`:''}</span>`;
  const st=document.createElement('style');st.textContent='.gdl{display:flex;gap:12px;align-items:baseline;font:400 13.5px/1.45 Lato,sans-serif;color:#111;text-transform:none;letter-spacing:0}.gdl>span{flex:0 1 auto;min-width:0;overflow-wrap:anywhere}.gdl-b{background:none;border:0;padding:0;color:#bd5103;font:900 12.5px Lato,sans-serif;cursor:pointer;text-decoration:underline}@media(max-width:700px){.gt .gt-sw{display:block!important}.gt .gt-snav{position:static!important;flex-direction:row!important;flex-wrap:wrap;margin:0 0 14px}.gt .gt-sw .gt-f,.gt .gt-sw .gt-row>*{max-width:none!important;flex:1 1 100%;min-width:0}.gt .gt-sw input:not([type=checkbox]),.gt .gt-sw select,.gt .gt-sw textarea{width:100%;box-sizing:border-box}.gt .gt-place{grid-template-columns:minmax(0,1fr)!important}}';document.head.appendChild(st);
  window.GroveDetails={get,set,can,open,line};
})();
