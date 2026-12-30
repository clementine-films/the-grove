/* The Grove · Clearances & Releases (mocked Dec 8, canvas 49–51a; her feedback the same day).
   Releases   everything that needs a signature, in one list: cast, featured extras, background, crew deal memos (records
              here) and locations (status read from Locations). Status is a colored tag: Not sent red, Sent yellow,
              Signed green. The NYU Media Release goes to everyone, union or not.
   Clearances what is seen or heard on screen that someone else owns. To do → Planned → Cleared / Not cleared.
              A license fee reaches the budget through its Incoming, like a need.
   Forms      her own blank PDFs with fillable fields laid over them (GroveForms). Her wording is never changed.
   SAG-AFTRA  a plain record of the union's forms (only on a production with union cast or an agreement).
     clr~<who>   a release: st 1–3, form, by, on, col, f {field: typed value}, so, kept, note, link, nn (not needed);
                 background adds kind 'bg', n, as, days, minor. Crew deal memos are clr~dm~<person>.
     clx~<id>    a signed copy or a paper (u data address, n file name)
     clc~<id>    a clearance: n, kind, plan, st 1–4, own, el / sc, askedOn, holder, contact, side2, use, len, where,
                 until, then, with, note.   sens clc~<id> (k money): fee, acct, bud / den
     clf~<id>    a blank form: n, kind, nyu, file {u, n, pages, W, H}, crop, flds [{k, p, x, y, w, h}]
     cls~<id>    a SAG-AFTRA form: n, who, st, on, note
     clear       settings: ign {element: 1}, cp {day: {form: copies}}, post {'day|location': {on, img}}
                 (a notice posted before Dec 27, under the day alone, counts for every location of that day until one is changed) */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const KINDS=['Music','Stock & Archival','Brands & Logos','Artwork & Photos','Names & Likenesses','Printed & On Screen'];
  const PLANS=['License','Permission','Replace','Keep out of frame','Remove','Original'];
  const CST=['To do','Planned','Cleared','Not cleared'];
  const RST=['Not sent','Sent','Signed'];
  const FKIND=[['release','Release'],['minor','Release for minors'],['deal','Crew deal memo'],['loc','Location agreement'],['notice','Crowd notice'],['other','Other']];
  const FK=Object.fromEntries(FKIND);
  const USED={release:'Cast · Featured Extras · Background',minor:'Minors',deal:'Crew',loc:'Locked locations',notice:'Posted on set',other:''};
  // a script element that usually needs clearing, by the words in its name
  const WORDS=[['Music',/\b(song|music|radio|record player|album|sings?|singing|hums?|humming|lullaby|jukebox|playlist|karaoke)\b/i],
    ['Brands & Logos',/\b(logo|brand|branded|label|badge|t-?shirt|jersey|billboard|cereal|soda|beer)\b/i],
    ['Artwork & Photos',/\b(photo|photos|photograph|painting|poster|artwork|mural|drawing|sculpture|portrait)\b/i],
    ['Names & Likenesses',/\b(signage|storefront|business card|name ?tag|diploma|letterhead)\b/i],
    ['Printed & On Screen',/\b(book|newspaper|magazine|comic|tv|television|movie|video game|website)\b/i]];
  let rf='All',rq='',rsel=null,cf='All',cq='',csel=null,fsel=null,fview='Fields',fas='',fday=null;const open=new Map();const busy={};

  const css=`
  .cl{max-width:1100px;margin:0 auto;display:flex;flex-direction:column;gap:16px;font-size:13.5px;color:#111}
  .cl-sug{display:flex;flex-direction:column;gap:6px;padding:6px 0}.cl-sr{display:flex;gap:8px;align-items:center;border:1.5px dashed #bd5103;border-radius:6px;padding:6px 8px}.cl-sr span{flex:1}.cl-locs{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:8px}.cl-lk{display:inline-flex;gap:6px;align-items:center;font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap}.cl-lk input{accent-color:#bd5103;width:15px;height:15px;margin:0}
  .cl-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.cl-top h1{font:600 32px "EB Garamond",serif;margin:0}.cl-top .sp{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .cl-top input[type=search]{font:inherit;font-size:13px;border:1.5px solid #c9c0b0;padding:6px 8px;width:180px}
  .cl-btn{font:700 12.5px Lato,sans-serif;padding:6px 12px;cursor:pointer;background:#fff;color:#111;border:1.5px solid #111;white-space:nowrap}.cl-btn.o{background:#bd5103;color:#fff;border-color:#bd5103;font-weight:900}.cl-btn.s{padding:3px 8px;font-size:11.5px}.cl-btn:disabled{opacity:1;cursor:default}
  .cl-a{color:#bd5103;font-weight:700;cursor:pointer;background:none;border:0;padding:0;font-size:inherit;font-family:inherit;white-space:nowrap}
  .cl-seg{display:inline-flex;flex-wrap:wrap}.cl-seg button{font:700 12.5px Lato,sans-serif;padding:6px 12px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer;margin-left:-1.5px}.cl-seg button:first-child{margin-left:0}.cl-seg button.on{background:#111;color:#fff;font-weight:900}
  .cl-sumb{border:0;background:none;padding:0;font:inherit;cursor:pointer;text-align:left;color:#111}.cl-sumb:hover b{text-decoration:underline}
  .cl-sum{display:flex;gap:26px;flex-wrap:wrap;align-items:baseline;font-size:14px}.cl-sum b{font:600 22px "EB Garamond",serif;margin-right:6px}.cl-sum .bad{color:#b00012}
  .cl-g{background:#fff;border:1px solid #ddd6c9}.cl-g>summary{cursor:pointer;list-style:none;padding:11px 16px;display:flex;gap:10px;align-items:baseline}.cl-g>summary::-webkit-details-marker{display:none}
  .cl-g>summary .car{display:inline-block;width:14px;font-weight:900;transition:transform .12s}.cl-g[open]>summary .car{transform:rotate(90deg)}.cl-g>summary b{font-size:14px}.cl-g>summary .cnt{font-size:12px;white-space:nowrap}.cl-g>summary .r{margin-left:auto;display:flex;gap:10px;align-items:center}
  .cl-ox{overflow-x:auto}
  table.cl-t{border-collapse:collapse;width:100%;table-layout:fixed;border:0}
  .cl-t th{background:#fff;color:#111;position:static;font-size:10.5px;font-weight:900;text-align:left;padding:4px 16px 7px;text-transform:capitalize;border-bottom:1.5px solid #111;white-space:nowrap}
  .cl-t td{font-size:13.5px;white-space:normal;padding:10px 16px;border-bottom:1px solid #ece4d6;vertical-align:middle;overflow-wrap:anywhere}.cl-t tr:last-child td{border-bottom:0}
  .cl-t tr.r{cursor:pointer}.cl-t tr.r:hover td{background:#fbf5ec}.cl-t tr.on td{background:#faf3e6}.cl-t tr.nn td{text-decoration:line-through}
  .cl-t .n{text-align:right;font-variant-numeric:tabular-nums}.cl-t td.act{text-align:right;white-space:nowrap}
  .cl-sc{display:inline-block;font-size:10.5px;font-weight:900;padding:2px 8px;text-transform:capitalize;white-space:nowrap}
  .cl-sc.s1{background:#f8d9dc;color:#8a0010}.cl-sc.s2{background:#fbe7a1;color:#5a4200}.cl-sc.s3{background:#d3ecd2;color:#12501a}
  select.cl-scs{appearance:none;-webkit-appearance:none;border:0;border-radius:0;font:900 10.5px Lato,sans-serif;text-transform:capitalize;padding:3px 22px 3px 8px;cursor:pointer;width:auto;background-repeat:no-repeat;background-position:right 7px center;background-size:8px 5px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 5'%3E%3Cpath d='M0 0h8L4 5z' fill='%23111'/%3E%3C/svg%3E")}select.cl-scs:disabled{background-image:none;padding-right:8px;opacity:1;cursor:default}select.cl-scs:focus-visible{outline:2px solid #111;outline-offset:1px}
  select.cl-scs.s1{background-color:#f8d9dc;color:#8a0010}select.cl-scs.s2{background-color:#fbe7a1;color:#5a4200}select.cl-scs.s3{background-color:#d3ecd2;color:#12501a}select.cl-scs option{background:#fff;color:#111;text-transform:none;font-weight:400;letter-spacing:0}
  .cl-chip{display:inline-block;font-size:10.5px;font-weight:900;letter-spacing:.04em;padding:1px 6px;border:1.5px solid #111;white-space:nowrap;background:#fff;margin-left:6px;vertical-align:1px}.cl-chip.nyu{background:#faf3e6}
  .cl-tg{display:inline-block;font-size:9.5px;font-weight:900;letter-spacing:.05em;padding:1px 5px;margin-left:6px;vertical-align:1px;white-space:nowrap;background:#f8d9dc;color:#8a0010}.cl-tg.a{background:#fbe3cf;color:#7a3400}
  .cl-lad{display:inline-flex;align-items:center;gap:3px;white-space:nowrap}.cl-lad i{display:inline-block;width:11px;height:11px;border:1.5px solid #111;box-sizing:border-box;background:#fff}.cl-lad i.on{background:#bd5103;border-color:#bd5103}.cl-lad.done i{background:#111;border-color:#111}.cl-lad.no i{background:#b00012;border-color:#b00012}.cl-lad b{margin-left:6px;font-weight:700}.cl-lad.no b{color:#b00012}
  .cl-add{width:100%;box-sizing:border-box;font:inherit;border:1.5px solid transparent;background:transparent;padding:6px 8px;color:#111}.cl-add:focus{outline:0;border-color:#bd5103;background:#fff}.cl-add::placeholder{color:#111;font-style:italic;opacity:1}
  .cl-lbl{display:block;font:900 10.5px Lato,sans-serif;text-transform:capitalize;margin-bottom:6px}
  .cl-ck{width:16px;height:16px;accent-color:#bd5103;vertical-align:middle;cursor:pointer}
  .cl-fld{font:inherit;font-size:13px;border:1.5px solid #c9c0b0;background:#fff;padding:5px 7px;color:#111;box-sizing:border-box}
  .cl-empty{background:#fff;border:1px solid #ddd6c9;padding:26px;text-align:center}
  .clp{padding:22px;display:flex;flex-direction:column;gap:16px;font-size:13.5px;color:#111}
  .clp .hd{display:flex;gap:8px;align-items:center}.clp h2{font:600 26px "EB Garamond",serif;margin:0;flex:1}.clp h2 small{font:400 14px Lato,sans-serif}
  .clp .nm{font:600 24px "EB Garamond",serif;border:1.5px solid transparent;padding:2px 4px;width:100%;box-sizing:border-box;color:#111}.clp .nm:hover,.clp .nm:focus{border-color:#c9c0b0;outline:0}
  .cl-t .steps{display:flex;padding-left:1.5px;min-width:300px}.cl-t .steps button{flex:1;text-align:center;padding:6px 2px;border:1.5px solid #111;margin-left:-1.5px;font:700 11px Lato,sans-serif;background:#fff;color:#111;cursor:pointer}.cl-t .steps button.r1{background:#f8d9dc;color:#8a0010;font-weight:900}.cl-t .steps button.r2{background:#fbe7a1;color:#5a4200;font-weight:900}.cl-t .steps button.r3{background:#d3ecd2;color:#12501a;font-weight:900}.cl-late input{border-color:#b00012;color:#b00012;font-weight:700}
  .clp .steps{display:flex;padding-left:1.5px}.clp .steps button{flex:1;text-align:center;padding:8px 2px;border:1.5px solid #111;margin-left:-1.5px;font:700 11.5px Lato,sans-serif;background:#fff;color:#111;cursor:pointer}
  .clp .steps button.on{background:#bd5103;border-color:#bd5103;color:#fff;font-weight:900;position:relative;z-index:1}.clp .steps button.past{background:#111;color:#fff}
  .clp .steps button.r1{background:#f8d9dc;color:#8a0010;font-weight:900}.clp .steps button.r2{background:#fbe7a1;color:#5a4200;font-weight:900}.clp .steps button.r3{background:#d3ecd2;color:#12501a;font-weight:900}.clp .steps button.no{background:#b00012;border-color:#b00012;color:#fff;font-weight:900}
  .clp .g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.clp .full{grid-column:1/-1}
  .clp .cl-sg>span{display:block;font-size:10.5px;font-weight:900;text-transform:capitalize;margin-bottom:4px}.clp .cl-sg .bx{display:flex;gap:10px;align-items:center;border:1.5px solid #c9c0b0;background:#fff;min-height:46px;padding:5px 9px;box-sizing:border-box}.clp .cl-sg img{height:34px;max-width:55%;object-fit:contain;object-position:left center}.clp .cl-sg b{font:700 12.5px Lato,sans-serif;color:#111;white-space:nowrap}.clp .cl-sg i{flex:1}
  .clp label>span{display:block;font-size:10.5px;font-weight:900;text-transform:capitalize;margin-bottom:4px}
  .clp label input,.clp label select,.clp textarea{width:100%;box-sizing:border-box;font:400 13.5px Lato,sans-serif;border:1.5px solid #c9c0b0;background:#fff;padding:7px 9px;color:#111}
  .clp details{border-top:1px solid #ddd6c9;padding-top:12px}.clp details>summary{cursor:pointer;list-style:none;font-weight:900;font-size:14px}.clp details>summary::-webkit-details-marker{display:none}.clp details>.g2,.clp details>textarea{margin-top:12px}
  .clp .chips{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.clp .chips span.cc{font-size:11px;font-weight:900;padding:2px 8px;border:1.5px solid #111;background:#faf3e6}
  .clp .ft{display:flex;gap:8px;border-top:1px solid #ddd6c9;padding-top:14px;margin-top:auto}
  .cl-drop{border:1.5px dashed #111;padding:16px 12px;text-align:center;font-weight:700;background:#fbf9f5;cursor:pointer}.cl-drop.dr{border-color:#bd5103;background:#fdf1e6}
  .cl-file{display:flex;gap:10px;align-items:center;border:1.5px solid #111;padding:8px 10px;background:#fff}.cl-file b{flex:1;overflow-wrap:anywhere}
  .cl-fe{display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap}.cl-pgs{display:flex;flex-direction:column;gap:14px;flex:none}
  .cl-pg{position:relative;background:#fff;border:1px solid #ddd6c9;box-shadow:0 2px 0 #ddd6c9;width:620px;overflow:hidden;touch-action:none}.cl-pg canvas{display:block;width:100%;height:auto}
  .cl-pf{position:absolute;border:1.5px solid #bd5103;background:rgba(253,241,231,.92);font:700 11px Lato,sans-serif;box-sizing:border-box;white-space:nowrap;cursor:move;display:flex;align-items:center;padding:0 4px;overflow:visible;user-select:none}
  .cl-pf small{position:absolute;left:-1.5px;top:-14px;background:#bd5103;color:#fff;font-size:8.5px;font-weight:900;padding:1px 4px;text-transform:capitalize;white-space:nowrap;display:none;z-index:3}.cl-pf:hover{z-index:2}.cl-pf:hover small{display:block}.cl-pf .ph{color:#bd5103;font-size:9px;font-weight:900;text-transform:capitalize;overflow:hidden}
  .cl-pf .v{overflow:hidden;text-overflow:clip}.cl-pf .x{position:absolute;right:-9px;top:-9px;width:16px;height:16px;border-radius:50%;border:0;background:#111;color:#fff;font:900 10px Lato,sans-serif;line-height:16px;padding:0;cursor:pointer;display:none}.cl-pf:hover .x{display:block}
  .cl-pf .rz{position:absolute;right:-4px;top:0;bottom:0;width:8px;cursor:ew-resize}
.cl-pf .rz2{position:absolute;right:-5px;bottom:-5px;width:9px;height:9px;background:#bd5103;border:1.5px solid #fff;cursor:nwse-resize;z-index:4;box-sizing:border-box}
.cl-pf .rzb{position:absolute;left:0;right:6px;bottom:-4px;height:8px;cursor:ns-resize}
  .cl-rail{background:#fff;border:1px solid #ddd6c9;flex:1;min-width:260px;padding:18px;display:flex;flex-direction:column;gap:18px}.lbx,.cl-dl>span{display:block;font-size:10.5px;font-weight:900;text-transform:capitalize;margin-bottom:5px}.cl-rail .lb{font-size:10.5px;font-weight:900;text-transform:capitalize;margin-bottom:7px}
  .cl-fc{font:700 12px Lato,sans-serif;padding:4px 9px;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer;margin:0 6px 6px 0}.cl-fc.on{background:#111;color:#fff}
  .cl-pr table{border-collapse:collapse;width:100%;font:11.5px Lato,sans-serif}.cl-pr td,.cl-pr th{padding:6px 8px;border-bottom:1px solid #111;vertical-align:top;text-align:left}.cl-pr th{font-weight:900;font-size:10px;letter-spacing:.06em;text-transform:uppercase}
  .cl-pr .bh{background:#111;color:#fff;font:900 10.5px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:4px 8px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .cl-ins{position:relative;display:inline-block}.cl-insm[hidden]{display:none}
  .cl-insm{position:absolute;z-index:40;top:calc(100% + 4px);left:0;background:#fff;border:1.5px solid #111;box-shadow:0 6px 18px rgba(0,0,0,.18);padding:12px 14px;display:flex;gap:22px;white-space:nowrap}
  .cl-insm b{display:block;font-size:10.5px;font-weight:900;text-transform:capitalize;margin-bottom:6px}.cl-insm button{display:block;font:700 12.5px Lato,sans-serif;color:#111;background:none;border:0;padding:3px 0;cursor:pointer;text-align:left}.cl-insm button:hover{color:#bd5103}
  @media(max-width:760px){.cl-insm{flex-wrap:wrap;white-space:normal;max-width:86vw}}
  .cl-tb{display:flex;flex-wrap:wrap;gap:4px;align-items:center;border:1.5px solid #111;border-bottom:0;padding:6px;background:#fff;margin-top:8px}.cl-tb .dv{width:1px;align-self:stretch;background:#111;margin:0 4px}
  .cl-tb>button{font:700 13px Lato,sans-serif;min-width:30px;height:30px;border:1.5px solid transparent;background:none;color:#111;cursor:pointer;padding:0 7px}.cl-tb>button:hover{border-color:#111}.cl-tb>button.on{background:#111;color:#fff}
  .cl-tb select{font:700 12.5px Lato,sans-serif;height:30px;border:1.5px solid #c9c0b0;background:#fff;color:#111}
  .cl-ed{border:1.5px solid #111;background:#fff;padding:22px 26px;min-height:340px;font:15px/1.55 Lato,sans-serif;color:#111;outline:none;overflow-wrap:anywhere}.cl-ed:focus{box-shadow:0 0 0 3px rgba(189,81,3,.25)}
  .cl-ed p,.cl-ed div:not(.cl-ln){margin:0 0 6px}.cl-ed [data-s=t]{font:600 26px/1.2 'EB Garamond',serif;border-bottom:1.5px solid #111;padding-bottom:6px;margin-bottom:12px}.cl-ed [data-s=h]{font:600 18px/1.3 'EB Garamond',serif;margin-top:10px}
  .cl-ed [data-f=g],.cl-ed font[face*=Garamond]{font-family:'EB Garamond',serif;font-size:1.08em}.cl-ed [data-f=l],.cl-ed font[face*=Lato]{font-family:Lato,sans-serif}
  .cl-ln{display:flex;gap:24px;align-items:flex-start;margin:26px 0 10px;user-select:none}.cl-ln .l{flex:0 0 60%;border-top:1.5px solid #111;padding-top:3px}.cl-ln .r{flex:1;border-top:1.5px solid #111;padding-top:3px;font:900 11px Lato,sans-serif}
  .cl-ln[data-ln=ini] .l{flex:0 0 120px}.cl-ln[data-ln=dt] .l{flex:0 0 180px}.cl-ln input{font:900 11px Lato,sans-serif;border:0;padding:0;background:none;color:#111;width:100%}.cl-ln input:focus{outline:1.5px solid #bd5103}
  .cl-ln .x{border:0;background:none;color:#111;font-size:13px;cursor:pointer;padding:0 2px;margin-left:auto}.cl-ln .x:hover{color:#bd5103}
  .cl-dz.dz>.cl-g{outline:2px dashed #bd5103;outline-offset:-2px}
  .cl-cn{display:inline-grid;grid-template-columns:22px 22px;gap:3px;vertical-align:middle}.cl-cn button{width:22px;height:22px;border:1.5px solid #111;background:#fff;cursor:pointer;padding:0}.cl-cn button.on{background:#bd5103;border-color:#bd5103}`;
  // F3 (Dec 15): on a phone the side nav is a scrolling tab row across the top (like Producer Hat's), not half the screen
  const PHCSS='@media (max-width:700px){.wrap.cl-on{grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto minmax(0,1fr)}.wrap.cl-on .side{grid-column:1/-1;display:flex;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;gap:2px;padding:6px 8px;border-right:0;border-bottom:1.5px solid #111;max-width:100vw}.wrap.cl-on .side .grp{display:none}.wrap.cl-on .side .nav{flex:0 0 auto;width:auto;white-space:nowrap;padding:8px 12px}.wrap.cl-on .side .nav.on{box-shadow:inset 0 -3px 0 #bd5103}}';
  function addCss(){if(document.getElementById('clCss'))return;const s=document.createElement('style');s.id='clCss';s.textContent=css+PHCSS;document.head.appendChild(s)}

  // ---------- helpers
  const e=t=>esc(t);
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const pad=n=>String(n).padStart(2,'0');
  const today=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
  const md=s=>{if(!s)return '';const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-US',{month:'short',day:'numeric'})};
  const long=s=>{if(!s)return '';const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})};
  const money=n=>Number(n).toLocaleString('en-US',{style:'currency',currency:'USD'});
  const num=v=>{if(v===''||v==null)return null;const n=parseFloat(String(v).replace(/[$,\s]/g,''));return isNaN(n)?null:Math.round(n*100)/100};
  const dayKeys=()=>typeof DAYS==='undefined'?[]:Object.keys(DAYS).map(Number).sort((a,b)=>a-b);
  const isoOf=d=>(typeof DAYS!=='undefined'&&DAYS[d]&&DAYS[d].iso)||'';
  const isNYU=()=>{try{return GroveShell.isNYU()}catch(x){return false}};
  const lvl=()=>{const h=H();return h?h.level('clear'):'n'};
  const canEdit=()=>['e','o'].includes(lvl());
  const seeMoney=()=>{const h=H();return !!h&&h.sensCan('money','v')};
  const editMoney=()=>{const h=H();return !!h&&h.sensCan('money','e')};
  const cfg=()=>{const h=H();const r=h&&h.get('clear');return Object.assign({ign:{},cp:{},post:{}},r&&r.d?JSON.parse(JSON.stringify(r.d)):{})};
  const putCfg=c=>{const h=H();if(h&&canEdit())h.put('clear',{t:'clear',ar:'clear',w:['clear'],d:c})};
  const all=t=>{const h=H();if(!h)return [];const out=[];for(const [id,r] of h.records)if(r&&!r.x&&r.t===t&&r.d)out.push(Object.assign({},r.d,{id}));return out.sort((a,b)=>(a.at||0)-(b.at||0))};
  const get=id=>{const h=H();if(/^cl[pi]~(sd|bk|wk)/.test(String(id))){const v=(String(id)[2]==='p'?(typeof permits==='function'?permits():[]):(typeof certs==='function'?certs():[])).find(p=>p.id===id);if(v)return Object.assign({},v)}const r=h&&h.get(id);if(r&&r.d&&!r.x)return Object.assign({},r.d,{id});if(String(id).startsWith('clp~sd')&&typeof permits==='function')return permits().find(p=>p.id===id)||null;if(String(id).startsWith('cli~sd')&&typeof certs==='function')return certs().find(p=>p.id===id)||null;return null};
  function put(t,o){const h=H();if(!h||!canEdit())return;const d=Object.assign({},o);delete d.id;h.put(o.id,{t,ar:'clear',w:['clear'],d})}
  const runs=a=>{const out=[];for(let i=0;i<a.length;i++){let j=i;while(j+1<a.length&&a[j+1]===a[j]+1)j++;out.push(j>i+1?`${a[i]}–${a[j]}`:j>i?`${a[i]}, ${a[j]}`:`${a[i]}`);i=j}return out.join(', ')};
  const daysTxt=d=>d.length?`Day${d.length>1?'s':''} ${runs(d)}`:'';
  const tbl=(w,heads,rows)=>`<div class="cl-ox"><table class="cl-t" style="min-width:${w.reduce((a,x)=>a+(x||180),0)}px"><colgroup>${w.map(x=>x?`<col style="width:${x}px">`:'<col>').join('')}</colgroup><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const grp=(key,title,cnt,body,right,dflt)=>{const op=open.has(key)?open.get(key):!!dflt;return `<details class="cl-g" ${op?'open':''} ontoggle="GroveClear.tog('${e(key)}',this.open)"><summary><span class="car">▸</span><b>${e(title)}</b><span class="cnt">${cnt}</span><span class="r" onclick="event.stopPropagation()">${right||''}</span></summary>${body}</details>`};
  const seg=(opts,cur,fn)=>`<div class="cl-seg" role="group">${opts.map(o=>`<button type="button" class="${o===cur?'on':''}" onclick="GroveClear.${fn}('${e(o)}')">${e(o)}</button>`).join('')}</div>`;
  const ppl=()=>{try{return GrovePeople.all()}catch(x){return []}};
  const pOf=id=>{try{return id?GrovePeople.get(id):null}catch(x){return null}};
  const whoLong=id=>{const p=pOf(id);if(!p)return id?GrovePeople.goneName(id):'';const r=(p.roles||[])[0];return r&&r.title?`${r.title} · ${p.name||''}`:(p.name||'')};
  const title=()=>{const h=H();return (h&&h.doc&&h.doc.title)||(typeof PROD!=='undefined'&&PROD&&PROD.title)||''};
  const crewBy=re=>ppl().filter(p=>p.kind==='crew'&&(p.roles||[]).some(r=>re.test(r.title||''))).map(p=>p.name).filter(Boolean).join(', ');

  // ---------- who works when (from the Schedule)
  const rowsOf=d=>(typeof BOARD!=='undefined'&&dayBoard()[d]||[]).filter(r=>r.sc!=null&&typeof S!=='undefined'&&S[r.sc]);
  function castDays(ck){return dayKeys().filter(d=>rowsOf(d).some(r=>(S[r.sc].cast||[]).map(String).includes(String(ck))))}
  function dpDays(role){return dayKeys().filter(d=>rowsOf(d).some(r=>String((S[r.sc].d||{})['Featured Extras']||'').split(/\s*[,;\n]\s*/).map(x=>x.trim()).includes(role)))}
  function bgByDay(){const out={};for(const d of dayKeys()){let n=0;for(const r of rowsOf(d))n=Math.max(n,+S[r.sc].bg||0);if(n)out[d]=n}return out}
  function locDays(name){return dayKeys().filter(d=>rowsOf(d).some(r=>S[r.sc].loc===name))}
  const parseDays=t=>{const ks=dayKeys();const out=new Set();for(const part of String(t||'').split(/[,;]+/)){const m=part.match(/(\d+)\s*[-–]\s*(\d+)/);if(m){for(let d=+m[1];d<=+m[2];d++)if(ks.includes(d))out.add(d)}else{const d=parseInt(part,10);if(ks.includes(d))out.add(d)}}return [...out].sort((a,b)=>a-b)};

  // recs 86 and 87: what one shoot day needs from here. Items stay in their own lists; this only reads them.
  // {d, rel, clr, per, coi: [{id, n, st, open}], open} · st is that list's own status word; a "4 more background" row counts as 4
  function dayNeeds(d){d=+d;const iso=isoOf(d);const R=relRows().filter(r=>!r.nn&&!r.gone&&(r.days||[]).map(Number).includes(d)&&r.g!=='Producer Role');
    const at=new Set(rowsOf(d).map(r=>S[r.sc].loc).filter(Boolean));const kid=k=>{const r=R.find(x=>x.pid===k||x.id===k);return !!r};
    const on=p=>{if(p.kid)return kid(p.kid);if(String(p.days||'').trim())return parseDays(p.days).includes(d);if(!(p.locs||[]).some(l=>at.has(l)))return false;return !iso||!(p.from||p.to)||(!p.from||p.from<=iso)&&(!p.to||p.to>=iso)};
    const rel=R.map(r=>({id:r.id||'',g:r.g,n:r.n||'',as:r.as||'',st:RST[rst(r)-1],c:r.count||1,open:rst(r)<3&&!r.cov,book:inBook(r)}));
    const clr=needed().filter(c=>cDays(c).includes(d)).map(c=>({id:c.id,n:c.n||'Untitled',kind:c.kind,st:CST[cst(c)-1],c:1,open:cst(c)!==3}));
    const per=permits().filter(on).map(p=>({id:p.id,n:p.n||'',st:PST[pst(p)-1],c:1,open:pst(p)!==3}));
    const coi=certs().filter(x=>at.has(x.ai)||at.has(x.ven)).map(x=>({id:x.id,n:[x.what,x.ven].filter(Boolean).join(' · '),st:IST[(+x.st||1)-1],c:1,open:(+x.st||1)<4}));
    return {d,rel,clr,per,coi,open:[rel,clr,per,coi].reduce((n,L)=>n+L.filter(x=>x.open).reduce((s,x)=>s+x.c,0),0)}}
  // the releases by shoot day, for the grid: each person or place, the days they work and one status
  const relGrid=()=>({days:dayKeys(),rows:relRows().filter(r=>!r.nn).map(r=>({id:r.id||'',g:r.g,n:r.n||'',as:r.as||'',days:(r.days||[]).map(Number),st:rst(r),count:r.count||1,book:inBook(r),gone:!!r.gone}))});

  // ---------- forms
  const forms=()=>all('clf').filter(f=>!f.nyu||isNYU());
  // CR2 (hers, Dec 27): a packet is never a person's form. Someone given one before goes back to their usual form
  const ownForm=k=>forms().find(f=>f.kind===k&&!f.pack)||null;
  // CR35 (hers, Dec 27): until a deal memo of her own is added in Forms, crew start on The Grove's Crew Deal Memo. It isn't a stored form
  const MEMO0={id:'clf~memo0',n:'Crew Deal Memo',kind:'deal',built:1};
  const formOf=k=>ownForm(k)||(k==='deal'&&window.GroveMemo?Object.assign({},MEMO0,{doc:window.GroveMemo}):null);
  // the words in the Form column: the form itself, or the kind of form that's needed
  const FNEED={release:'Release',minor:'Release for Minors',loc:'Location Agreement',deal:'Crew Deal Memo',other:'Rights Paper'};
  const formTxt=r=>{if(r.dk==='prole')return 'Producer Role (NYU)';const f=rForm(r);return f?f.n:FNEED[r.dk]||''};
  

  // rec 86 (Dec 26, hers): the Director and the producers don't sign a Crew Deal Memo. A Line Producer is hired crew and does.
  // One already sent or signed stays listed.
  const noMemo=p=>(p.roles||[]).some(r=>/^director$/i.test(String(r.title||'').trim())||/\bproducers?\b/i.test(r.title||'')&&!/\bline producer\b/i.test(r.title||''));
  const memoHeld=id=>{const h=H(),r=get(id);return !!(r&&(r.nn||(+r.st||1)>1||r.sig)||h&&h.get('clx~'+id.slice(4)))};
  const memoFor=p=>!noMemo(p)||memoHeld('clr~dm~'+p.id);

  // ---------- releases: one row per person or place that signs something
  // CR5: a location's agreement is asked for once the place is Locked. One sent, signed or on file stays listed whatever its stage;
  // allRows() has every place not dropped, for the tools that open an agreement early (Locations, Scouting)
  const locAsk=r=>r.g!=='Locations'||r.as==='Locked'||rst(r)>1||r.nn&&!!get(r.id)||!!relFile(r);
  function relRows(){return allRows().filter(locAsk)}
  function allRows(){const out=[];const R=id=>get(id)||{};
    if(typeof CAST!=='undefined')Object.keys(CAST).sort((a,b)=>(+a||0)-(+b||0)).forEach(k=>{let p;try{p=GrovePeople.castPP(k)}catch(x){return}const nm=GrovePeople.nameOf(p);if(!nm||p.of&&GrovePeople.mainId(p.id)!==p.id)return;const id='clr~'+p.id;const r=R(id);const more=GrovePeople.alsoOf(p.id).map(i=>Object.keys(CAST).find(x=>GroveGone.cid(x)===i)).filter(x=>x!=null);
      out.push(Object.assign({g:'Cast',ha:GroveHire.ofCast(k),id,pid:p.id,n:nm,as:[k,...more].map(x=>(CAST[x]||{}).ch||'').filter(Boolean).join(' / '),days:more.length?[...new Set([k,...more].flatMap(x=>castDays(x)))].sort((a,b)=>a-b):castDays(k),minor:!!p.minor,dk:p.minor?'minor':'release'},r))});
    try{GrovePeople.dpRoles().forEach(role=>{const p=GrovePeople.dpPP(role);if(!p.name)return;const id='clr~'+p.id;out.push(Object.assign({g:GroveHire.ofRole(role)==='Background'?'Background':'Featured Extras',ha:GroveHire.ofRole(role),id,pid:p.id,n:p.name,as:role,days:dpDays(role),minor:!!p.minor,dk:p.minor?'minor':'release'},R(id)))})}catch(x){}
    // 1.8 home 12: the crowd lives in Casting; this list reads it (name, role, days, minor) and keeps only the release
    const named={};const CB=window.GroveCast&&GroveCast.bgConfirmed?GroveCast.bgConfirmed():[];const ins=new Set();
    for(const c of CB){const id='clr~bg'+c.id.slice(5);ins.add(id);const ds=(c.days||[]).map(Number);ds.forEach(d=>named[d]=(named[d]||0)+1);
      out.push(Object.assign({g:'Background',ha:'Background',dk:c.minor?'minor':'release'},R(id),{id,kind:'bg',n:c.name||'',as:c.role||'Background',days:ds,minor:!!c.minor,bg:true,cid:c.id}))}
    for(const r of all('clr').filter(x=>x.kind==='bg')){if(ins.has(r.id))continue;const off=String(r.id).startsWith('clr~bg')&&window.GroveCast&&GroveCast.bgGone('cand~'+String(r.id).slice(6));
      // PL15: passed on or taken out of Casting: a release never sent goes with them, one that was sent or signed stays, marked
      if(off){if((+r.st||1)>1||(+r.as2||1)>1||['clx~','cla~'].some(x=>H()&&H().get(x+String(r.id).slice(4))))out.push(Object.assign({g:'Background',dk:r.minor?'minor':'release'},r,{days:[],bg:true,gone:1}));continue}
      const ds=parseDays(r.days);ds.forEach(d=>named[d]=(named[d]||0)+1);out.push(Object.assign({g:'Background',dk:r.minor?'minor':'release'},r,{days:ds,bg:true,cid:window.GroveCast&&String(r.id).startsWith('clr~bg')?'cand~'+String(r.id).slice(6):''}))}
    const B=bgByDay();for(const d in B){const left=B[d]-(named[d]||0);if(left>0)out.push({g:'Background',id:'',n:`${left} more background · not named in Casting yet`,as:'',days:[+d],st:1,count:left,dk:'release',...(posted(d)?{cov:1}:{})})}
    for(const p of ppl().filter(p=>p.kind==='crew'&&p.name&&memoFor(p))){const id='clr~dm~'+p.id;const r0=(p.roles||[])[0]||{};out.push(Object.assign({g:'Crew Deal Memos',id,pid:p.id,n:p.name,as:r0.title||'',days:dayKeys(),dk:'deal'},R(id)))}
    // a role ticked under Rights › Papers by role: each person in it signs a rights paper (made with "Your own form")
    try{const RL=window.GroveRights?GroveRights.roles():[];if(RL.length)for(const p of ppl().filter(p=>p.kind==='crew'&&p.name)){const t=(p.roles||[]).map(r=>r.title||'').find(x=>RL.some(y=>y.toLowerCase()===String(x).toLowerCase()));if(!t)continue;const id='clr~rp~'+p.id;out.push(Object.assign({g:'Rights Papers',id,pid:p.id,n:p.name,as:t,days:[],dk:'other'},R(id)))}}catch(x){}
    // NYU's Producer Role document: one per production, ticked and filled on the site, signed by director and producer
    if(isNYU()||get('clr~prole'))out.push(Object.assign({g:'Producer Role',id:'clr~prole',n:'Producer Role',as:'Director & Producer',days:[],dk:'prole'},R('clr~prole'),{days:[]}));
    if(typeof LOCS!=='undefined')for(const n of Object.keys(LOCS)){const o=LOCS[n]||{};if(o.stage==='Dropped')continue;const id='clr~loc~'+encodeURIComponent(n).replace(/\./g,'%2E');out.push(Object.assign({g:'Locations',id,loc:n,n,as:o.stage||'',days:locDays(n),dk:'loc'},R(id),{st:locN(n)}))}
    // Dec 24 (hers): anything sent to or signed by someone who left stays listed, marked No Longer In People; it's never waited for
    try{const has=new Set(out.map(r=>r.id));for(const g of GroveGone.list()){const add=(id,o)=>{const r=get(id);const f=x=>!!(H()&&H().get(x+id.slice(4)));if(has.has(id)||!(r||f('clx~'))||!((r&&((+r.st||1)>1||(+r.as2||1)>1))||f('clx~')||f('cla~')))return;
        out.push(Object.assign(o,{id,pid:g.id,n:g.n||(r&&r.n)||'',days:[]},r||{},{gone:1}))};
        const p=GrovePeople.keptOf(g.id)||{};if(g.kind!=='crew')add('clr~'+g.id,{g:g.kind==='dp'?'Featured Extras':'Cast',as:g.as[0]||'',minor:!!p.minor,dk:p.minor?'minor':'release'});
        add('clr~dm~'+g.id,{g:'Crew Deal Memos',as:g.as[0]||'',dk:'deal'});add('clr~rp~'+g.id,{g:'Rights Papers',as:g.as[0]||'',dk:'other'})}}catch(x){console.error(x)}
    return out}
  // a location agreement has one status, whichever tool it was set in: here, Locations' own mark, or the Production Book's Folder 3
  const locN=n=>{const v=((typeof LOCS!=='undefined'&&LOCS[n])||{}).rel;let b=0;try{b=isNYU()&&window.GrovePB&&GrovePB.laSt?GrovePB.laSt(n):0}catch(x){}return v==='Signed'||b>=2?3:v==='Sent'?2:1};
  const relFile=r=>{const h=H();if(!h||!r.id)return null;const x=h.get('clx~'+r.id.slice(4));if(x&&x.d&&x.d.u)return {k:x.id||'clx~'+r.id.slice(4),n:x.d.n||'',u:x.d.u};if(r.loc&&window.GrovePB&&GrovePB.laFile){const y=GrovePB.laFile(r.loc);if(y)return y}return null};
  // CR12: a crowd notice goes up per location, per day. Where it's needed: the places with background that day (every place when none is counted)
  const dayLocs=d=>[...new Set(rowsOf(d).map(r=>S[r.sc].loc||''))];
  const postOf=(d,l,c)=>{const p=(c||cfg()).post||{};return l&&p[d+'|'+l]||p[d]||{}};
  const bgLocs=d=>{const B=[...new Set(rowsOf(d).filter(r=>+S[r.sc].bg>0).map(r=>S[r.sc].loc||''))];return B.length?B:dayLocs(d)};
  const posted=d=>{const c=cfg(),L=bgLocs(d);return L.length?L.every(l=>postOf(d,l,c).on):!!((c.post||{})[d]||{}).on};
  const leftChip=r=>r.gone?'<span class="cl-chip">No Longer In People</span>':'';
  // the performer agreement: its own paper beside the media release. Suggested from Hired As, changeable; {ag, as2 1–3, ao, }, its signed copy cla~<who>
  const AGR=['Performer Agreement','Day Player Agreement','Featured Extra Agreement','Background Agreement','None'];const perf=r=>!!r.id&&['Cast','Featured Extras','Background'].includes(r.g);
  const agOf=r=>r.ag||GroveHire.agreement(r.ha);const ast=r=>Math.max(1,Math.min(3,+r.as2||1));
  const agrs=()=>relRows().filter(perf).filter(r=>r.ag!=='None'||agFile(r)).filter(r=>r.gone?ast(r)>1||agFile(r):r.ag||ast(r)>1||agFile(r)).map(r=>({...(r.gone?{gone:1}:{}),id:r.id,g:r.g,n:r.n||'',as:r.as||'',form:agOf(r)&&agOf(r)!=='None'?agOf(r):AGR[0],st:agFile(r)?3:ast(r),on:r.ao||'',file:agFile(r)}));
  const agFile=r=>!!(r.id&&H()&&H().get('cla~'+r.id.slice(4)));
  const rst=r=>r.nn?0:Math.max(1,Math.min(3,+r.st||1));
  // NYU's own releases and Crew Deal Memos live in the Production Book (one home); a person given another form stays here
  const inBook=r=>isNYU()&&!!window.GrovePB&&(r.g==='Locations'?GrovePB.permOf(r.loc)===GrovePB.PERM[0]&&(LOCS[r.loc]||{}).stage==='Locked':['Cast','Featured Extras','Background','Crew Deal Memos'].includes(r.g)&&!(r.form&&get(r.form)&&!get(r.form).pack&&!get(r.form).nyu));
  const bookOf=id=>{try{const r=allRows().find(x=>x.id===id);return r&&inBook(r)?GrovePB.items().find(x=>x.k==='rel'&&(x.rel||[]).some(q=>q.id===id))||null:null}catch(x){return null}};
  // THE release count (Dec 21, P17): every tool counts releases with this, so Releases, Rights, Delivery, Wrap and the Hub agree.
  // People are counted (a "4 more background" row is 4). n = all that need signing, signed / sent / notSent by status, left = n − signed − posted,
  // posted = background with no name yet, on days whose crowd notice is up everywhere they work (a named person still signs), book = how many of them live in the Production Book (NYU).
  function relCount(G,R){R=(R||relRows()).filter(r=>!r.nn&&!r.gone&&(!G||G.includes(r.g)));const w=r=>r.count||1;const sum=f=>R.filter(f).reduce((s,r)=>s+w(r),0);
    const o={n:sum(()=>true),signed:sum(r=>rst(r)===3),sent:sum(r=>rst(r)===2),notSent:sum(r=>rst(r)===1),posted:sum(r=>!!r.cov),book:sum(r=>inBook(r)),bookSigned:sum(r=>inBook(r)&&rst(r)===3)};o.left=o.n-o.signed-o.posted;return o}
  
  const rForm=r=>{const f=r.form&&get(r.form);return f&&!f.pack?f:formOf(r.dk)};
  function locRows(){return relRows().filter(r=>r.g==='Locations').map(r=>({n:r.loc,days:r.days,st:rst(r),stage:r.as||''}))}
  const sc=(n,W)=>`<span class="cl-sc s${n}">${(W||RST)[n-1]}</span>`;
  const fileBtn=r=>{const h=H();if(r.loc){const f=relFile(r);if(f&&!f.u)return `<a class="cl-a" href="${e(f.link)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Link${window.GROVE_AR||''}</a>`;if(f&&!f.k.startsWith('clx~'))return `<button class="cl-a" onclick="event.stopPropagation();GroveClear.viewFile('${e(f.k)}')">${/\.pdf$/i.test(f.n)?'PDF':'File'}${window.GROVE_AR||''}</button>`}if(r.id&&h&&h.get('clx~'+r.id.slice(4)))return `<button class="cl-a" onclick="event.stopPropagation();GroveClear.viewFile('clx~${e(r.id.slice(4))}')">${/\.pdf$/i.test((h.get('clx~'+r.id.slice(4)).d||{}).n||'')?'PDF':'File'}${window.GROVE_AR||''}</button>`;if(r.link)return `<a class="cl-a" href="${e(r.link)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Link${window.GROVE_AR||''}</a>`;return ''};
  function relShow(r){if(rq&&!JSON.stringify([r.n,r.as]).toLowerCase().includes(rq.toLowerCase()))return false;if(rf==='Not signed')return !r.gone&&rst(r)>0&&rst(r)<3;return true}
  function releasesHTML(){const R=relRows().filter(r=>!inBook(r)),ed=canEdit();const act=R.filter(r=>!r.nn&&!r.gone);const cnt=x=>act.filter(r=>rst(r)===x).reduce((s,r)=>s+(r.count||1),0);
    const tot=act.reduce((s,r)=>s+(r.count||1),0);
    let h=`<div class="cl-top"><h1>Releases</h1>${seg(['All','Not signed'],rf,'rf')}<div class="sp"><input type="search" placeholder="Search" aria-label="Search releases" value="${e(rq)}" oninput="GroveClear.rsearch(this.value)">${forms().length?`<button class="cl-btn" onclick="GroveClear.blanksAll()">Print blanks</button>`:''}${ed?`<button class="cl-btn o" onclick="GroveClear.addBg()">+ Release</button>`:''}</div></div>`;
    if(!tot&&!R.some(r=>r.gone))return h+`<div class="cl-empty">No one named in People yet.</div>`;
    {const B=relCount();h+=`<div class="cl-sum"><span><b>${cnt(3)} of ${tot}</b>signed</span><span><b>${cnt(2)}</b>sent</span><span><b>${cnt(1)}</b>not sent</span>${B.book?`<button type="button" class="cl-sumb" onclick="GroveClear.open('Production Book')"><b>${B.bookSigned} of ${B.book}</b>signed in the Production Book${window.GROVE_AR||''}</button>`:''}</div>`}
    const W=[0,150,230,120,120,110],HD=['Name','As','Form','Works','Status','Signed copy'],WP=[0,130,160,90,100,250,124],HP=['Name','As','Release Form','Works','Release','Agreement','Signed Copy'];
    const row=r=>`<tr class="${r.id?'r':''} ${rsel&&rsel===r.id?'on':''} ${r.nn?'nn':''}" ${r.id?`onclick="GroveClear.rpick('${e(r.id)}')"`:''}><td><b>${e(r.n||'Unnamed')}</b>${r.minor?'<span class="cl-chip">MINOR</span>':''}${leftChip(r)}</td><td>${e(r.as||'')}</td><td>${e(formTxt(r))}</td><td>${e(daysTxt(r.days||[]))}</td><td>${r.nn?'<b>Not needed</b>':r.cov?'<span class="cl-sc s3">Notice posted</span>':sc(rst(r))}</td>${['Cast','Featured Extras','Background'].includes(r.g)?`<td>${!perf(r)?'':agOf(r)==='None'?'None':agOf(r)?`${sc(ast(r))} ${e(agOf(r))}`:'To choose'}</td>`:''}<td>${fileBtn(r)||(r.id&&ed&&!r.nn&&rst(r)<3?`<button class="cl-btn s" onclick="event.stopPropagation();GroveClear.upload('${e(r.id)}')">Upload</button>`:'')}</td></tr>`;
    let first=true;
    for(const g of ['Cast','Featured Extras','Background','Locations','Crew Deal Memos','Rights Papers','Producer Role']){let rows=R.filter(r=>r.g===g);if(!rows.length&&g!=='Background')continue;const shown=rows.filter(relShow);const left=rows.filter(r=>!r.nn&&!r.gone&&rst(r)<3).reduce((s,r)=>s+(r.count||1),0);const n=rows.filter(r=>!r.gone).reduce((s,r)=>s+(r.count||1),0);
      if(g==='Background'&&!rows.length&&!ed)continue;
      const add=g==='Background'&&ed?`<tr><td colspan="7" style="padding:5px 10px"><input class="cl-add" aria-label="Add a background person" placeholder="Add a person…" onkeydown="if(event.key==='Enter'&&this.value.trim()){GroveClear.addBg(this.value)}"></td></tr>`:'';
      if(!shown.length&&!add)continue;
      const cntTxt=n?`${n-left} of ${n} signed`:'0';
      const right=g==='Rights Papers'?`<button class="cl-a" onclick="GroveShell.tool('rights','Owner &amp; Sources')">Rights</button>`:g==='Crew Deal Memos'?`<button class="cl-a" onclick="GroveClear.toCrew()">People</button>`:g==='Locations'?`<button class="cl-a" onclick="GroveShell.tool('loc','Shooting Locations')">Locations</button>`:'';
      const pf=['Cast','Featured Extras','Background'].includes(g);h+=grp('r:'+g,g,cntTxt,tbl(pf?WP:W,pf?HP:HD,shown.map(row).join('')+add),right,g==='Crew Deal Memos'?false:first||left>0);first=false}
    const nf=formOf('notice');if(nf&&dayKeys().length&&rf==='All'){const c=cfg();
      const N=dayKeys().flatMap(d=>{const L=dayLocs(d);return (L.length?L:['']).map(l=>({d,l}))});const J=x=>e(JSON.stringify(x));
      h+=grp('r:notice','Crowd Notice',String(N.length),tbl([0,200,120,150],['Day','Poster','Posted','Photo'],N.map(({d,l})=>{const p=postOf(d,l,c);const at=`${d},${J(l)}`;
        return `<tr><td><b>Day ${d}</b>${isoOf(d)?' · '+e(md(isoOf(d))):''}${l?' · '+e(l):''}</td><td><button class="cl-btn s" onclick="GroveClear.poster(${at})">Download</button></td><td><input type="checkbox" class="cl-ck" aria-label="Posted on day ${d}${l?' at '+e(l):''}" ${p.on?'checked':''} ${ed?'':'disabled'} onchange="GroveClear.post(${d},this.checked,${J(l)})"></td><td>${p.img&&window.GroveImg&&GroveImg.has(p.img)?`<button class="cl-a" onclick="GroveClear.viewImg('${e(p.img)}')">Photo${window.GROVE_AR||''}</button>`:ed?`<button class="cl-btn s" onclick="GroveClear.postPhoto(${at})">${busy['post'+d+'|'+l]?'Adding…':'Add photo'}</button>`:''}</td></tr>`}).join('')),'',false)}
    return h}

  // what goes on a person's form
  function valsFor(r){const p=pOf(r.pid)||{};let c={};try{c=GrovePeople.contact(r.pid)||{}}catch(x){}const ds=(r.days||[]).map(isoOf).filter(Boolean).map(md).join(', ');
    const v={name:r.n||'',role:r.as||'',email:c.email||'',phone:c.cell||'',addr:c.addr||'',guardian:c.gName||r.g2||'',union:p.union||'',credit:p.credit||r.n||'',title:title(),company:((H()&&H().doc&&H().doc.settings)||{}).company||'',producer:crewBy(/^(co-?)?producer$/i),director:crewBy(/^director$/i),dates:ds,today:long(today())};
    // P39 (Dec 21): the fill-ins the releases ask that People now holds (a minor's date of birth and guardian relationship, NYU affiliation and ID)
    {const dob=String(c.dob||'').trim();if(dob)v['x:Date of birth']=/^\d{4}-\d\d-\d\d$/.test(dob)?long(dob):dob;if(c.gRel)v['x:Relationship']=c.gRel;if(p.nyuAff)v['x:NYU affiliation']=p.nyuAff;if(c.nyuId)v['x:NYU ID']=c.nyuId;
      if(r.minor&&c.gCell&&!c.cell)v.phone=c.gCell;if(r.minor&&c.gEmail&&!c.email)v.email=c.gEmail}
    if(r.loc){const o=(typeof LOCS!=='undefined'&&LOCS[r.loc])||{};Object.assign(v,{name:'',role:'',loc:r.loc,locAddr:o.address||'',owner:String(o.contact||'').split(/\s*·\s*/)[0],locDates:ds,credit:''});
      // CR6: the panel's own terms, for the production's own agreement (NYU's keeps NYU's wording). A term never set stays blank
      const T=r.terms||{},own=T.own!==false;Object.assign(v,{signer:own?v.owner:T.sn||'',signerT:own?(v.owner?'Owner':''):T.sr||'',fee:window.GroveCosts&&GroveCosts.feeOf?GroveCosts.feeOf(r.loc):'',
        reshoot:T.rs?(T.rw!=null?`Yes, within ${T.rw} day${T.rw===1?'':'s'} of wrap`:'Yes'):T.rs===false?'No':'',power:T.pw?'Included in the fee':T.pw===false?'Not included in the fee':''})}
    return Object.assign(v,r.f||{})}
  // what the production itself knows, for a blank copy or a preview with nobody chosen
  function prodVals(d){const iso=d!=null?isoOf(d):'';const v={title:title(),company:((H()&&H().doc&&H().doc.settings)||{}).company||'',producer:crewBy(/^(co-?)?producer$/i),director:crewBy(/^director$/i)};if(iso){v.dates=long(iso);v.locDates=long(iso)}return v}
  const fkeys=f=>f.doc?GroveForms.docKeys(f):[...new Set((f.flds||[]).map(x=>x.k))].filter(k=>!['sig','init','sigP','sigD'].includes(k));
  const flab=k=>k.startsWith('x:')?k.slice(2):(GroveForms.LABEL[k]||k);
  // the production's own signature lines on a form made here: a saved signature goes on by its owner's "Sign" click
  // on this person's copy (clr.sig {line:{img,at,by,for,lab}}). The other party's line is never touched.
  const GS=()=>window.GroveSign;const myId=()=>{const u=window.CFAccount&&CFAccount.user();return u?u.uid:null};
  const sigOf=(r,l)=>{const s=(r.sig||{})[l.k]||(l.alt&&(r.sig||{})[l.alt]);return s&&s.img&&(!s.lab||s.lab===l.lab)?s:null};
  function sigRows(id,r,f,ed){const G=GS();if(!G||!f)return '';const me=myId();
    return GroveForms.prodLines(f).map(l=>{const s=sigOf(r,l);const cn=ed?G.open2(l.role,s):null;if(!s&&!cn)return '';const nm=l.lab.replace(/\s*\(signature\)\s*:?\s*$/i,'').replace(/[:\s]+$/,'');
      return `<div class="full cl-sg"><span>${e(nm)}</span><div class="bx">${s?`<img src="${e(s.img)}" alt="${e(nm)}"><b>${e(G.date(s.at))}</b>`:''}<i></i>${cn?`<button class="cl-btn s" onclick="GroveClear.rsign('${e(id)}','${l.k}')">Sign</button>`:''}${s&&ed&&s.by===me?`<button class="cl-btn s" onclick="GroveClear.runsign('${e(id)}','${l.k}')">Remove</button>`:''}</div></div>`}).join('')}
  function rsign(id,k){if(!canEdit()||!GS())return;const r=allRows().find(x=>x.id===id);const f=r&&rForm(r);const l=f&&GroveForms.prodLines(f).find(x=>x.k===k);if(!l)return;const c=GS().open2(l.role,sigOf(r,l));if(!c)return;
    const cur=get(id)||{id,st:1,at:Date.now()};if(id.startsWith('clr~dm~'))cur.kind='deal';if(id.startsWith('clr~loc~'))cur.kind='loc';cur.sig=Object.assign({},cur.sig||{});if(l.alt)delete cur.sig[l.alt];cur.sig[k]=Object.assign(GS().mark(c),{lab:l.lab});put('clr',cur);render()}
  function runsign(id,k){if(!canEdit())return;const cur=get(id);if(cur&&cur.sig&&!cur.sig[k]){const r=allRows().find(x=>x.id===id),f=r&&rForm(r),l=f&&GroveForms.prodLines(f).find(x=>x.k===k);if(l&&l.alt)k=l.alt}if(!cur||!cur.sig||!cur.sig[k]||cur.sig[k].by!==myId())return;cur.sig=Object.assign({},cur.sig);delete cur.sig[k];if(!Object.keys(cur.sig).length)delete cur.sig;put('clr',cur);render()}
  function agrHTML(r,dis){const id=r.id,v=agOf(r),h=H(),file=h&&h.get('cla~'+id.slice(4)),ed=!dis;const fk=id+'cla~';
    return `<details open><summary>Performer Agreement</summary><div class="g2"><label class="full"><span>Agreement</span><select ${dis} aria-label="Agreement" onchange="GroveClear.rset('${e(id)}','ag',this.value)">${v?'':'<option value="" selected>To choose</option>'}${AGR.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('')}</select></label>
      ${v==='None'?'':`<label><span>Status</span><select class="cl-scs s${ast(r)}" aria-label="Agreement status" ${dis} onchange="GroveClear.rset('${e(id)}','as2',this.value)">${RST.map((w,i)=>`<option value="${i+1}" ${ast(r)===i+1?'selected':''}>${w}</option>`).join('')}</select></label><label><span>Signed on</span><input type="date" value="${e(r.ao||'')}" ${dis} onchange="GroveClear.rset('${e(id)}','ao',this.value)"></label>
      <div class="full">${file&&file.d?`<div class="cl-file"><b>${e(file.d.n||'Signed copy')}</b><button class="cl-a" onclick="GroveClear.viewFile('cla~${e(id.slice(4))}')">Open${window.GROVE_AR||''}</button>${ed?`<button class="cl-a" onclick="GroveClear.dropFile('${e(id)}','cla~')">Remove</button>`:''}</div>`:ed?`<div class="cl-drop" ondragover="event.preventDefault();this.classList.add('dr')" ondragleave="this.classList.remove('dr')" ondrop="event.preventDefault();this.classList.remove('dr');GroveClear.take('${e(id)}',event.dataTransfer.files[0],'cla~')" onclick="GroveClear.upload('${e(id)}','cla~')">${busy[fk]?'Adding…':'Drop the signed agreement here, or choose a file'}</div>`:''}</div>`}</div></details>`}
  function relPanel(id){const r=allRows().find(x=>x.id===id);if(!r)return '';if(r.dk==='prole')return prolePanel(r);const ed=canEdit(),dis=ed?'':'disabled',s=rst(r)||1,f=rForm(r),v=valsFor(r),h=H();const file=h&&h.get('clx~'+id.slice(4));
    const F=(l,k,val,o)=>`<label${o&&o.full?' class="full"':''}><span>${l}</span><input ${o&&o.type?`type="${o.type}"`:''} value="${e(val??'')}" ${dis} onchange="GroveClear.rset('${e(id)}','${k}',this.value)"></label>`;
    const fs=forms().filter(x=>!x.pack&&(r.loc?x.kind==='loc'||x.kind==='other':!['loc','notice'].includes(x.kind)));if(f&&f.built)fs.unshift(f);
    // a background person's name, role, days and minor are Casting's: shown here, a click opens them there
    const cg=r.bg&&r.cid&&window.GroveGo&&GroveCast.bgDest?GroveCast.bgDest(r.cid):null;const cf=(t,f)=>cg?GroveGo.fact(e(t),f?Object.assign({},cg,{f:cg.f.replace('input[aria-label="Name"]',f)}):cg):e(t);
    return `<div class="clp"><div class="hd">${cg?`<h2>${cf(r.n||'Unnamed')} <small>${cf(r.as||'')}</small></h2>`:r.bg&&ed?`<input class="nm" aria-label="Name" value="${e(r.n||'')}" onchange="GroveClear.rset('${e(id)}','n',this.value)">`:`<h2>${e(r.n)} <small>${e(r.loc?'':r.as||'')}</small>${leftChip(r)}</h2>`}<button class="cl-btn" aria-label="Close" onclick="GroveClear.rpick(null)">✕</button></div>
      <div class="steps">${RST.map((w,i)=>`<button type="button" class="${!r.nn&&s===i+1?'r'+(i+1):''}" ${dis} onclick="GroveClear.rset('${e(id)}','st',${i+1})">${w}</button>`).join('')}</div>
      ${(r.days||[]).length||r.minor?`<div class="chips">${(r.days||[]).length?`<span class="cc">${cf(daysTxt(r.days),'input[aria-label="Days"]')}</span>`:''}${r.minor?`<span class="cc">${cf('MINOR','input[aria-label="Minor"]')}</span>`:''}</div>`:''}
      <div class="g2">${r.bg&&!cg?F('As','as',r.as)+F('Days','days',(r.days||[]).join(', '))+`<label><span>Minor</span><select ${dis} onchange="GroveClear.rset('${e(id)}','minor',this.value==='y')"><option value="">No</option><option value="y" ${r.minor?'selected':''}>Yes</option></select></label>`:''}
        <label><span>Form</span><select ${dis} onchange="GroveClear.rset('${e(id)}','form',this.value)">${f?'':'<option value=""></option>'}${fs.map(x=>`<option value="${x.id}" ${f&&f.id===x.id?'selected':''}>${e(x.n)}${x.as?' · '+e(x.as):''}</option>`).join('')}</select></label>
        <label><span>Sent by</span><select ${dis} onchange="GroveClear.rset('${e(id)}','by',this.value)">${['','Email','Paper','In person'].map(x=>`<option ${r.by===x?'selected':''}>${x}</option>`).join('')}</select></label>
        ${F('Sent on','on',r.on||'',{type:'date'})}<label><span>Collects it</span><select ${dis} onchange="GroveClear.rset('${e(id)}','col',this.value)"><option value=""></option>${ppl().filter(p=>p.kind==='crew').map(p=>`<option value="${p.id}" ${p.id===r.col?'selected':''}>${e(whoLong(p.id))}</option>`).join('')}</select></label></div>
      ${perf(r)?agrHTML(r,dis):''}
      ${f?`<details open><summary>On The Form</summary><div class="g2">${fkeys(f).map(k=>`<label><span>${e(flab(k))}</span><input value="${e(v[k]??'')}" ${dis} onchange="GroveClear.rf2('${e(id)}','${e(k)}',this.value)"></label>`).join('')}
        ${sigRows(id,r,f,ed)}<div class="full" style="display:flex;gap:8px;flex-wrap:wrap"><button class="cl-btn" onclick="GroveClear.rpdf('${e(id)}',0)">Preview</button><button class="cl-btn" onclick="GroveClear.rpdf('${e(id)}',1)">Download</button></div></div></details>`
        :`<details open><summary>On The Form</summary><div class="g2"><div class="full"><button class="cl-a" onclick="GroveShell.tool('clear','Forms')">Add your blank in Forms</button></div></div></details>`}
      <details open><summary>Signed Copy</summary><div class="g2">${file?`<div class="full cl-file"><b>${e((file.d||{}).n||'Signed copy')}</b><button class="cl-a" onclick="GroveClear.viewFile('clx~${e(id.slice(4))}')">Open${window.GROVE_AR||''}</button>${ed?`<button class="cl-a" onclick="GroveClear.dropFile('${e(id)}')">Remove</button>`:''}</div>`
        :ed?`<div class="full cl-drop" ondragover="event.preventDefault();this.classList.add('dr')" ondragleave="this.classList.remove('dr')" ondrop="event.preventDefault();this.classList.remove('dr');GroveClear.take('${e(id)}',event.dataTransfer.files[0])" onclick="GroveClear.upload('${e(id)}')">${busy[id]?'Adding…':'Drop the signed copy here, or choose a file'}</div>`:''}
        ${F('Or a link to it','link',r.link||'',{full:1})}${F('Signed on','so',r.so||'',{type:'date'})}${F('Kept as','kept',r.kept||'')}</div></details>
      ${r.loc?(()=>{const T=r.terms||{};const own=T.own!==false;const ck=(k,l,on)=>`<label style="display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" class="cl-ck" ${on?'checked':''} ${dis} onchange="GroveClear.lterm('${e(id)}','${k}',this.checked)"> ${l}</label>`;
        return `<details open><summary>Agreement Terms</summary><div class="g2">${ck('rs','Reshoot rights',T.rs)}${T.rs?`<label><span>Reshoot window (days after wrap)</span><input type="number" min="0" value="${e(T.rw??'')}" ${dis} onchange="GroveClear.lterm('${e(id)}','rw',this.value)"></label>`:'<div></div>'}
          ${ck('pw','Power included in fee',T.pw)}<div></div>${ck('own','Owner is the signer',own)}<div></div>
          ${own?'':`<label><span>Signer</span><input value="${e(T.sn||'')}" ${dis} onchange="GroveClear.lterm('${e(id)}','sn',this.value)"></label><label><span>Relation to owner</span><input value="${e(T.sr||'')}" placeholder="e.g. property manager" ${dis} onchange="GroveClear.lterm('${e(id)}','sr',this.value)"></label>`}</div></details>`})():''}
      <details ${r.note?'open':''}><summary>Notes</summary><textarea rows="3" ${dis} onchange="GroveClear.rset('${e(id)}','note',this.value)">${e(r.note||'')}</textarea></details>
      ${ed?`<div class="ft"><button class="cl-btn" onclick="GroveClear.rset('${e(id)}','nn',${r.nn?'false':'true'})">${r.nn?'Needed again':'Not needed'}</button>${r.bg&&!cg?`<button class="cl-btn" style="margin-left:auto" onclick="GroveClear.rdel('${e(id)}',this)">Delete</button>`:''}</div>`:''}</div>`}
  function prolePanel(r){const id=r.id,ed=canEdit(),dis=ed?'':'disabled',s=rst(r)||1,h=H();const file=h&&h.get('clx~'+id.slice(4));
    const F=(l,k,val,o)=>`<label${o&&o.full?' class="full"':''}><span>${l}</span><input ${o&&o.type?`type="${o.type}"`:''} value="${e(val??'')}" ${dis} onchange="GroveClear.rset('${id}','${k}',this.value)"></label>`;
    return `<div class="clp"><div class="hd"><h2>Producer Role <small>Director &amp; Producer</small></h2><button class="cl-btn" aria-label="Close" onclick="GroveClear.rpick(null)">✕</button></div>
      <div class="steps">${RST.map((w,i)=>`<button type="button" class="${!r.nn&&s===i+1?'r'+(i+1):''}" ${dis} onclick="GroveClear.rset('${id}','st',${i+1})">${w}</button>`).join('')}</div>
      <details open><summary>The Document</summary>${window.GroveRights?GroveRights.proleHTML(r,ed):''}<div class="g2"><div class="full" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="cl-btn" onclick="GroveClear.prPdf(0)">Preview</button><button class="cl-btn" onclick="GroveClear.prPdf(1)">Download</button></div></div></details>
      <details open><summary>Signed Copy</summary><div class="g2">${file?`<div class="full cl-file"><b>${e((file.d||{}).n||'Signed copy')}</b><button class="cl-a" onclick="GroveClear.viewFile('clx~${id.slice(4)}')">Open${window.GROVE_AR||''}</button>${ed?`<button class="cl-a" onclick="GroveClear.dropFile('${id}')">Remove</button>`:''}</div>`
        :ed?`<div class="full cl-drop" ondragover="event.preventDefault();this.classList.add('dr')" ondragleave="this.classList.remove('dr')" ondrop="event.preventDefault();this.classList.remove('dr');GroveClear.take('${id}',event.dataTransfer.files[0])" onclick="GroveClear.upload('${id}')">${busy[id]?'Adding…':'Drop the signed copy here, or choose a file'}</div>`:''}
        ${F('Sent on','on',r.on||'',{type:'date'})}${F('Signed on','so',r.so||'',{type:'date'})}</div></details>
      <details ${r.note?'open':''}><summary>Notes</summary><textarea rows="3" ${dis} onchange="GroveClear.rset('${id}','note',this.value)">${e(r.note||'')}</textarea></details>
      ${ed?`<div class="ft"><button class="cl-btn" onclick="GroveClear.rset('${id}','nn',${r.nn?'false':'true'})">${r.nn?'Needed again':'Not needed'}</button></div>`:''}</div>`}
  function prSet(kind,k,v){if(!canEdit())return;const cur=get('clr~prole')||{id:'clr~prole',st:1,at:Date.now(),kind:'prole'};cur.kind='prole';const pr=Object.assign({c:{},t:{}},cur.pr||{});pr[kind]=Object.assign({},pr[kind]||{});if(kind==='c'){if(v)pr.c[k]=1;else delete pr.c[k]}else pr.t[k]=String(v||'').trim();cur.pr=pr;put('clr',cur);render()}
  async function prPdf(dl){const r=allRows().find(x=>x.id==='clr~prole');if(!r||!window.GroveRights)return;try{const b=await GroveRights.prolePdf(r);if(dl)GroveForms.save(b,fileName('Producer Role'));else GroveForms.show(b,'',fileName('Producer Role'))}catch(x){console.error(x);toast('The PDF could not be made. Check your connection and try again.')}}
  const locOf=id=>{const r=id.startsWith('clr~loc~')&&allRows().find(x=>x.id===id);return r?r.loc:''};
  const locRel=(id,st)=>{const n=locOf(id);if(n)try{GrovePeople.locSet(n,'rel',st===3?'Signed':st===2?'Sent':'');if(isNYU()&&window.GrovePB&&GrovePB.laSet)GrovePB.laSet(n,st)}catch(x){console.error(x)}};
  // CR7: the credit a memo was sent with is what was promised, whatever People says later
  const memoCr=(id,o)=>{if(id.startsWith('clr~dm~')&&o.pc==null){const c=String((pOf(id.slice(7))||{}).credit||'').trim();if(c)o.pc=c}};
  function rset(id,k,v){if(!canEdit())return;const cur=get(id)||{id,st:1,at:Date.now()};if(id.startsWith('clr~dm~'))cur.kind='deal';if(id.startsWith('clr~loc~'))cur.kind='loc';if(id==='clr~prole')cur.kind='prole';if(id.startsWith('clr~rp~'))cur.kind='rp';if(k==='st')locRel(id,+v);
    if(k==='st'){cur.st=+v;cur.nn=false;if(+v>=2&&!cur.on)cur.on=today();if(+v===3&&!cur.so)cur.so=today();if(+v<3)delete cur.so;if(+v>=2)memoCr(id,cur);else delete cur.pc}
    else if(k==='as2'){cur.as2=+v;if(+v===3&&!cur.ao)cur.ao=today();if(+v<3)delete cur.ao}
    else if(k==='nn'){cur.nn=!!v}else cur[k]=v;put('clr',cur);render()}
  function rf2(id,k,v){if(!canEdit())return;const cur=get(id)||{id,st:1,at:Date.now()};cur.f=Object.assign({},cur.f||{});cur.f[k]=v;put('clr',cur);render()}
  async function rpdf(id,dl){const r=allRows().find(x=>x.id===id);const f=r&&rForm(r);if(!f)return;try{if(r.loc&&window.GroveCosts&&GroveCosts.ready)await GroveCosts.ready();const b=await GroveForms.make(f,valsFor(r),{sig:r.sig});const nm=fileName(f.n+'_'+r.n);if(dl)GroveForms.save(b,nm);else GroveForms.show(b,'',nm)}catch(x){console.error(x);toast('The PDF could not be made. Check your connection and try again.')}}
  const fileName=l=>{try{return groveFile(l)}catch(x){return (title()?title()+'_':'')+l}};

  // a signed copy (or a clearance's paper): small files are kept; anything bigger is linked
  async function take(id,file,pre){if(!file||!canEdit())return;const key=(pre||'clx~')+id.slice(4);const h=H();const bk=pre&&pre!=='clx~'?id+pre:id;busy[bk]=true;render();let u='',n=String(file.name||'').slice(0,120);
    try{if(/pdf$/i.test(file.type)||/\.pdf$/i.test(n)){u=await GroveForms.keepPdf(file);if(!u){busy[bk]=false;render();toast(GroveForms.tooBig);return}}
      else{const o=await GroveImg.shrink(file,'line');if(!o){busy[bk]=false;render();toast('This image is too detailed to keep. Paste a link to it instead.');return}u=o.u}}
    catch(x){busy[bk]=false;render();toast('This file can’t be opened here. Save it as a PDF, JPG or PNG and try again.');return}
    busy[bk]=false;h.put(key,{t:'clx',ar:'clear',w:['clear'],d:{u,n,at:Date.now()}});
    if(id.startsWith('clr~')){const cur=get(id)||{id,at:Date.now()};if(pre==='cla~'){cur.as2=3;if(!cur.ao)cur.ao=today();put('clr',cur);render();h.flush();return}if(id.startsWith('clr~dm~'))cur.kind='deal';cur.st=3;cur.nn=false;memoCr(id,cur);if(!cur.so)cur.so=today();if(!cur.on)cur.on=today();if(id.startsWith('clr~loc~'))cur.kind='loc';put('clr',cur);locRel(id,3)}render();h.flush()}
  function upload(id,pre){if(!canEdit())return;const i=document.createElement('input');i.type='file';i.accept='application/pdf,.pdf,image/*';i.onchange=()=>take(id,i.files&&i.files[0],pre);i.click()}
  function viewFile(key){const h=H();const r=h&&h.get(key);if(!r||!r.d||!r.d.u)return;const m=(r.d.u.match(/^data:([^;]+)/)||[])[1]||'application/pdf';GroveForms.show(GroveForms.fromB64(r.d.u),m,r.d.n)}

  // ---------- clearances
  // rec 123: a licence's end is a date (untilD) or No End (noEnd). Words typed before it was a date (until) are kept: they count until
  // a date is picked, and as that date when they read as one. {d, none, txt}
  function until(x){x=x||{};if(x.noEnd)return {none:1,d:'',txt:'No End'};if(x.untilD)return {d:x.untilD,txt:long(x.untilD)};const t=String(x.until||'').trim();if(!t)return {d:'',txt:''};
    const iso=(y,m,d)=>{y=+y<100?2000+ +y:+y;const x=new Date(y,m-1,+d);return m&&x.getMonth()===m-1?`${y}-${pad(m)}-${pad(+d)}`:''},mon=s=>['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(String(s).slice(0,3).toLowerCase())+1;
    let m,d=/^\d{4}-\d\d-\d\d$/.test(t)?t:(m=/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4}|\d\d)$/.exec(t))?iso(m[3],+m[1],m[2]):(m=/^(?:[a-z]{3,9}day,? |[a-z]{3},? )?([a-z]{3,9})\.? (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})$/i.exec(t))?iso(m[3],mon(m[1]),m[2]):(m=/^(\d{1,2})(?:st|nd|rd|th)? ([a-z]{3,9})\.?,? (\d{4})$/i.exec(t))?iso(m[3],mon(m[2]),m[1]):'';
    if(/^(none|no end|forever|perpetual|perpetuity|in perpetuity|in perpetuity\.?)$/i.test(t))return {none:1,d:'',txt:t};return {d,txt:t,typed:!d}}
  function untilF(id,pre,o,dis){const u=until(o),p=pre?'m2.':'';return `<div><label><span>Until</span><input type="date" aria-label="${pre?'Master until':'Until'}" value="${e(u.d)}" ${dis||(u.none?'disabled':'')} onchange="GroveClear.cset('${id}','${p}untilD',this.value)"></label><label style="display:flex;gap:6px;align-items:center;margin-top:6px;font-weight:700"><input type="checkbox" class="cl-ck" style="width:16px" aria-label="${pre?'Master no end':'No end'}" ${u.none?'checked':''} ${dis} onchange="GroveClear.cset('${id}','${p}noEnd',this.checked)"> No End</label>${u.typed?`<b style="display:block;margin-top:6px">${e(u.txt)}</b>`:''}</div>`}
  // a licensed song is two licenses: sync (the song, from the publisher: st, holder, where…) and master (the recording,
  // from the label: m2). The list shows the less finished of the two (her answer, Dec 12), so a half-licensed song never looks cleared.
  const isLic=c=>c.kind==='Music'&&(c.src||(c.plan==='License'?'Licensed':''))==='Licensed';
  const st1=c=>Math.max(1,Math.min(4,+c.st||1));const st2=c=>Math.max(1,Math.min(4,+((c.m2||{}).st)||1));
  const cst=c=>{const x=st1(c);if(!isLic(c))return x;const y=st2(c);return x===4||y===4?4:Math.min(x,y)};
  // ---------- Script Desk's own clearance list, as it arrives with the linked script (SCRIPTS[scene].cl = [{id,x,type,plan,status,note}])
  const SDKIND={'Music':'Music','Brand / logo':'Brands & Logos','Artwork':'Artwork & Photos','Screen content':'Printed & On Screen','Print':'Printed & On Screen','Identifier':'Names & Likenesses','Real person / business':'Names & Likenesses'};
  // CR8: a type not in this list goes by the item's own words, then to Brands & Logos (Script Desk's own fallback)
  const sdKind=c=>SDKIND[c.type]||(WORDS.find(([k,re])=>re.test(`${c.type||''} ${c.x||''}`))||['Brands & Logos'])[0];
  const SDPLAN={'Replace / greek it':'Replace','Cut':'Remove'};
  const sdKey=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  function sdFlags(){const out=new Map();if(typeof SCRIPTS==='undefined'||typeof S==='undefined')return out;
    for(const n of Object.keys(SCRIPTS)){if(!S[n]||S[n].cut)continue;for(const c of (SCRIPTS[n]||{}).cl||[]){const k=sdKey(c.x);if(!k)continue;
      const f=out.get(k)||{k,n:c.x,kind:sdKind(c),plan:SDPLAN[c.plan]||'',st:1,note:'',scs:[],ids:[],live:0};if(!out.has(k))out.set(k,f);if(c.id&&!f.ids.includes(c.id))f.ids.push(c.id);
      if(!f.scs.includes(n))f.scs.push(n);if(c.status!=='Not needed')f.live++;if(c.status==='Cleared')f.st=Math.max(f.st,3);else if(c.status==='Requested'||c.status==='Replaced')f.st=Math.max(f.st,2);
      if(c.note&&!f.note.includes(c.note))f.note=(f.note?f.note+' · ':'')+c.note}}
    for(const f of out.values())f.scs.sort((a,b)=>parseFloat(a)-parseFloat(b));return out}
  // GS33: a clearance is Script Desk's item by its id (cids), whatever its words are now; one linked before ids were kept is found by its words
  // once, and its ids are kept from then on. The wording it was added under (sdk) stays, for a Script Desk copy that still asks by words.
  function sdOwn(c,F){F=F||sdFlags();const ids=new Set(c.cids||[]);const L=[...F.values()].filter(f=>f.k===c.sdk||f.ids.some(i=>ids.has(i)));return L}
  const sdScenes=c=>{if(!c.sdk&&!(c.cids||[]).length)return null;const L=sdOwn(c);return L.length?[...new Set(L.flatMap(f=>f.scs))].sort((a,b)=>parseFloat(a)-parseFloat(b)):null};
  /* CR9 (hers, Dec 27). What Script Desk says about an item keeps arriving: its words and note until they're changed here, its status and plan
     until the item is worked on here (ged) or moved on by a placement or a signed paper. sds = what was last taken from there {n, st, nn, plan, note} */
  const sdSays=(c,L)=>{const at=L.find(f=>f.k===sdKey(c.n))||L[0];const live=L.some(f=>f.live);return {n:at.n,st:Math.max(...L.map(f=>f.st)),nn:!live,plan:(L.find(f=>f.plan)||{}).plan||'',note:[...new Set(L.map(f=>f.note).filter(Boolean))].join(' · ')}};
  function sdFollow(c,L){const now=sdSays(c,L),was=c.sds||{n:sdKey(c.n)===c.sdk?c.n:null,st:!c.ged&&st1(c)===1?1:null,nn:c.ged?null:false,plan:c.ged?null:c.plan||'',note:!c.note?'':null};const d={};
    for(const k of ['n','note'])if(was[k]!=null&&String(c[k]||'')===String(was[k])&&now[k]!==was[k])d[k]=now[k];
    if(!c.ged)for(const k of ['st','nn','plan'])if(was[k]!=null&&(k==='st'?st1(c):k==='nn'?!!c.nn:c[k]||'')===was[k]&&now[k]!==was[k])d[k]=now[k];
    if(d.nn)delete d.st;const s=Object.assign({},now);for(const k in s)if(was[k]===null)s[k]=null;
    return Object.keys(d).length||JSON.stringify(s)!==JSON.stringify(c.sds||null)?Object.assign(d,{sds:s}):null}
  // cut from the script in Script Desk: it stays, marked, and nothing waits for it; it counts again when it's back there. One that's in the
  // film's own cut, has a deal, sits on an element still in a scene, or was given its scenes by hand here, is still needed
  function cutTest(){const o=sdo();if(!o||typeof SCRIPTS==='undefined'||!Object.keys(SCRIPTS).length)return ()=>false;const F=sdFlags();
    return c=>{if(!c.sdk&&!(c.cids||[]).length||c.scH||String(c.tc||'').trim()||c.tf||c.pl&&!c.pl.pass)return false;if(c.el&&typeof EL!=='undefined'&&EL[c.el]&&elScenes(c.el).length)return false;
      if(sdOwn(c,F).length)return false;try{if(c.kind==='Music'&&window.GroveMusic&&GroveMusic.cuesFor(c.id).length)return false}catch(x){}return true}}
  const cutSD=c=>!!(c.sdk||(c.cids||[]).length)&&cutTest()(c);
  // the clearances still needed: not marked Not Needed, not cut from the script
  const needed=()=>{const x=cutTest();return all('clc').filter(c=>!c.nn&&!x(c))};
  function sdAdopt(){const h=H();if(!h||!canEdit())return;const F=sdFlags();if(!F.size)return;const C=all('clc').filter(c=>c.sdk||(c.cids||[]).length);const own=new Map();for(const c of C)for(const i of c.cids||[])own.set(i,c.id);
    for(const c of C){const ids=new Set(c.cids||[]);const n=ids.size;const L=sdOwn(c,F);if(!L.length)continue;for(const f of L)for(const i of f.ids)if(!own.has(i)||own.get(i)===c.id){ids.add(i);own.set(i,c.id)}
      const fw=sdFollow(c,L);if(ids.size===n&&!fw)continue;const d=Object.assign({},c,{cids:[...ids].sort()},fw||{});delete d.id;(h.quiet||(f=>f()))(()=>h.put(c.id,{t:'clc',ar:'clear',w:['clear'],d}))}}
  
  function cScenes(c){const sd=sdScenes(c);if(!sd&&cutSD(c))return [];if(sd&&!(c.el&&typeof EL!=='undefined'&&EL[c.el]))return sd;if(c.el&&typeof EL!=='undefined'&&EL[c.el])return elScenes(c.el).sort((a,b)=>parseFloat(a)-parseFloat(b));return scNums(c.sc).filter(x=>x&&typeof S!=='undefined'&&S[x])}
  function cDays(c){const out=new Set();if(typeof BOARD!=='undefined')for(const s of cScenes(c)){const d=dayOf(dayBoard(),s);if(d)out.add(+d)}return [...out].sort((a,b)=>a-b)}
  const cIn=c=>{const d=cDays(c),s=cScenes(c);return [daysTxt(d),s.length?'Sc '+s.join(', '):''].filter(Boolean).join(' · ')};
  function cTags(c){const s=cst(c);if(s===3||c.nn)return [];const d=cDays(c).map(x=>[x,isoOf(x)]).filter(x=>x[1]);const t=today();const past=d.filter(x=>x[1]<t),now=d.find(x=>x[1]===t);
    if(now)return ['SHOOTS TODAY'];if(past.length)return ['SHOT DAY '+past[0][0]];return []}
  const clad=c=>{const s=cst(c);if(c.nn)return '<b>Not needed</b>';return `<span class="cl-lad ${s===3?'done':s===4?'no':''}" role="img" aria-label="${CST[s-1]}">${[0,1,2].map(i=>`<i class="${i<Math.min(s,3)?'on':''}"></i>`).join('')}<b>${CST[s-1]}</b></span>`};
  function sugg(){if(typeof EL==='undefined')return [];const c=cfg();const C=all('clc');const linked=new Set(C.map(x=>x.el).filter(Boolean));const out=[];
    const have=new Set(C.map(x=>x.sdk).filter(Boolean)),hid=new Set(C.flatMap(x=>x.cids||[])),named=new Set(C.map(x=>sdKey(x.n))),took=new Set();
    for(const f of sdFlags().values()){if(!f.live||have.has(f.k)||f.ids.some(i=>hid.has(i)||c.ign['sdi:'+i])||named.has(f.k)||c.ign['sd:'+f.k])continue;const el=Object.values(EL).find(x=>sdKey(x.name)===f.k&&elScenes(x.id).length);if(el){if(linked.has(el.id)||c.ign[el.id])continue;took.add(el.id)}
      out.push({sd:f.k,el:el?el.id:'',n:f.n,kind:f.kind,scs:f.scs})}
    for(const x of Object.values(EL)){if(took.has(x.id)||linked.has(x.id)||c.ign[x.id]||!elScenes(x.id).length)continue;let kind='';if(x.cat==='Sound & music')kind='Music';else if(x.cat==='Vehicles')kind='Brands & Logos';else if(['Props','Set dressing','Wardrobe'].includes(x.cat)){const w=WORDS.find(([k,re])=>re.test(x.name||''));if(w)kind=w[0]}
      if(kind)out.push({el:x.id,n:x.name,kind})}return out}
  function cShow(c){if(cq&&!String(c.n||'').toLowerCase().includes(cq.toLowerCase()))return false;if(cf==='Still open')return !c.nn&&cst(c)<3&&!cutSD(c);if(cf==='Problems')return !cutSD(c)&&(cTags(c).length>0||cst(c)===4);return true}
  const CUTCHIP='<span class="cl-chip">No Longer in Script</span>';
  function clearHTML(){const C=all('clc'),ed=canEdit();const xs=cutTest();const act=C.filter(c=>!c.nn&&!xs(c));const prob=act.filter(c=>cTags(c).length||cst(c)===4).length;
    let h=`<div class="cl-top"><h1>Clearances</h1>${seg(['All','Still open','Problems'],cf,'cf')}<div class="sp"><input type="search" placeholder="Search" aria-label="Search clearances" value="${e(cq)}" oninput="GroveClear.csearch(this.value)">${C.length?`${GroveHouse.toggles()}<button class="cl-btn" onclick="GroveClear.printLog()">Print log</button>`:''}${ed?`<button class="cl-btn o" onclick="GroveClear.cadd('${KINDS[0]}')">+ Item</button>`:''}</div></div>`;
    h+=`<div class="cl-sum"><span><b>${act.length}</b>item${act.length===1?'':'s'}</span><span><b>${act.filter(c=>cst(c)===3).length}</b>cleared</span>${prob?`<span class="bad"><b>${prob}</b>problem${prob===1?'':'s'}</span>`:''}</div>`;
    const SG=sugg();if(SG.length&&ed&&cf==='All'&&!cq)h+=grp('c:sd','From the script',`${SG.length} to review`,tbl([0,200,220,150],['Item','Looks like','In',''],SG.map(x=>{const sc2=x.sd?x.scs:elScenes(x.el).sort((a,b)=>parseFloat(a)-parseFloat(b));const ds=[...new Set(sc2.map(s=>dayOf(dayBoard(),s)).filter(Boolean).map(Number))].sort((a,b)=>a-b);
      return `<tr><td><b>${e(x.n)}</b></td><td>${e(x.kind)}</td><td>${e([daysTxt(ds),'Sc '+sc2.join(', ')].filter(Boolean).join(' · '))}</td><td class="act"><button class="cl-btn s o" data-el="${e(x.el)}" data-k="${e(x.kind)}" data-sd="${e(x.sd||'')}" onclick="GroveClear.sdAdd(this.dataset.el,this.dataset.k,this.dataset.sd)">Add</button> <button class="cl-btn s" data-el="${e(x.el)}" data-sd="${e(x.sd||'')}" onclick="GroveClear.sdIgn(this.dataset.el,this.dataset.sd)">Ignore</button></td></tr>`}).join('')),'',true);
    const W=[0,160,150,150,170,90],HD=['Item','In','Plan','Status','Owner','Paper'];let first=true;
    for(const k of KINDS){const rows=C.filter(c=>c.kind===k);const shown=rows.filter(cShow);if(!shown.length&&(cf!=='All'||cq||!ed))continue;const bad=rows.filter(c=>!c.nn&&!xs(c)&&(cTags(c).length||cst(c)===4)).length;const h0=H();
      const add=ed&&cf==='All'&&!cq?`<tr><td colspan="6" style="padding:5px 10px"><input class="cl-add" aria-label="Add an item to ${e(k)}" placeholder="Add an item…" onkeydown="if(event.key==='Enter'&&this.value.trim()){GroveClear.cadd('${e(k)}',this.value)}"></td></tr>`:'';
      h+=grp('c:'+k,k,String(rows.length),tbl(W,HD,shown.map(c=>`<tr class="r ${csel===c.id?'on':''} ${c.nn?'nn':''}" onclick="GroveClear.cpick('${c.id}')"><td><b>${e(c.n||'Untitled')}</b>${c.pl?`<span class="cl-pltg">PLACEMENT</span>`:''}${xs(c)?CUTCHIP:''}${cTags(c).map(t=>`<span class="cl-tg">${t}</span>`).join('')}</td><td>${e(cIn(c))}</td><td>${e(c.plan||'')}</td><td>${clad(c)}</td><td>${e(whoLong(c.own).split(' · ')[0]||'')}</td><td>${h0&&h0.get('clx~'+c.id.slice(4))?`<button class="cl-a" onclick="event.stopPropagation();GroveClear.viewFile('clx~${c.id.slice(4)}')">File${window.GROVE_AR||''}</button>`:c.link?`<a class="cl-a" href="${e(c.link)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Link${window.GROVE_AR||''}</a>`:''}</td></tr>`).join('')+add),bad?`<span class="cl-tg">${bad}</span>`:'',first||bad>0||rows.some(c=>!c.nn&&!xs(c)&&cst(c)<3));if(rows.length)first=false}
    return h}
  const mny=id=>{const h=H();return (seeMoney()&&h.sens(id))||{}};
  
  // the site's one account picker (grove-budget.js): grouped by department, searchable as you type
  function acctSel(id,cur,em){return GroveBB.acctPick(cur,`(v=>GroveClear.cm('${id}','acct',v))`,em)}
  function clearPanel(id){const c=get(id);if(!c)return '';const ed=canEdit(),dis=ed?'':'disabled',s=cst(c),m=mny(id),mon=seeMoney(),em=editMoney(),h=H();const file=h&&h.get('clx~'+id.slice(4));
    const F=(l,k,o)=>`<label${o&&o.full?' class="full"':''}><span>${l}</span><input ${o&&o.type?`type="${o.type}"`:''} value="${e(c[k]??'')}" ${dis} onchange="GroveClear.cset('${id}','${k}',this.value)"></label>`;
    const Sel=(l,k,opts)=>`<label><span>${l}</span><select ${dis} onchange="GroveClear.cset('${id}','${k}',this.value)">${opts.map(x=>`<option ${c[k]===x?'selected':''}>${e(x)}</option>`).join('')}</select></label>`;
    const ask=['License','Permission'].includes(c.plan);const lic=isLic(c);
    // a licensed song: Sync and Master, each with its own holder, status, scope and signed copy
    const side=(t,pre,o,fileKey)=>{const v=k=>o[k]??'';const on=k=>pre?`GroveClear.cset('${id}','m2.${k}',this.value)`:`GroveClear.cset('${id}','${k}',this.value)`;const st=pre?st2(c):st1(c);const fr=h&&h.get(fileKey+id.slice(4));
      const FF=(l,k,ty)=>`<label><span>${l}</span><input ${ty?`type="${ty}"`:''} value="${e(v(k))}" ${dis} onchange="${on(k)}"></label>`;
      return `<details open><summary>${t}</summary><div class="g2">${FF('Rights holder','holder')}<label><span>Status</span><select class="cl-scs s${st===3?3:st===2?2:1}" aria-label="${pre?'Master status':'Sync status'}" ${dis} onchange="${on('st')}">${CST.map((w,i)=>`<option value="${i+1}" ${st===i+1?'selected':''}>${w}</option>`).join('')}</select></label>
        ${FF('Contact','contact')}<label><span>Where it can show</span><select ${dis} onchange="${on('where')}">${['','Festivals only','Festivals and online','All media'].map(x=>`<option ${v('where')===x?'selected':''}>${x}</option>`).join('')}</select></label>${untilF(id,pre,o,dis)}${FF('Asked on','askedOn','date')}
        <div class="full"><span class="cl-lbl">Signed copy</span>${fr&&fr.d?`<div class="cl-file"><b>${e(fr.d.n||'Signed copy')}</b><button class="cl-a" onclick="GroveClear.viewFile('${fileKey}${id.slice(4)}')">Open${window.GROVE_AR||''}</button>${ed?`<button class="cl-a" onclick="GroveClear.dropFile('${id}','${fileKey}')">Remove</button>`:''}</div>`:ed?`<div class="cl-drop" ondragover="event.preventDefault();this.classList.add('dr')" ondragleave="this.classList.remove('dr')" ondrop="event.preventDefault();this.classList.remove('dr');GroveClear.take('${id}',event.dataTransfer.files[0],'${fileKey}')" onclick="GroveClear.upload('${id}','${fileKey}')">${busy[id+fileKey]?'Adding…':'Drop the signed license here, or choose a file'}</div>`:'<b>None</b>'}</div></div></details>`};
    return `<div class="clp"><div class="hd">${c.pl&&c.kind==='Brands & Logos'&&window.GrovePlace?/* PL38: a placement's brand is named in Placements */`<h2 class="nm cl-nmf">${e(c.n||'')}</h2>`:`<input class="nm" aria-label="Item" value="${e(c.n||'')}" ${dis} onchange="GroveClear.cset('${id}','n',this.value)">`}<button class="cl-btn" aria-label="Close" onclick="GroveClear.cpick(null)">✕</button></div>
      ${lic?`<div class="chips"><span class="cl-sc s${s===3?3:s===2?2:1}">${CST[s-1]}</span><span class="cc">Music · Licensed · sync and master</span></div>`:`<div class="steps">${CST.map((w,i)=>`<button type="button" class="${c.nn?'':s===i+1?(i===3?'no':'on'):(i<s&&s<4&&i<2?'past':'')}" ${dis} onclick="GroveClear.cset('${id}','st',${i+1})">${w}</button>`).join('')}</div>`}
      ${cIn(c)||cTags(c).length||cutSD(c)?`<div class="chips">${cutSD(c)?CUTCHIP:''}${cIn(c)?`<span class="cc">${e(cIn(c))}</span>`:''}${cTags(c).map(t=>`<span class="cl-tg" style="margin:0">${t}</span>`).join('')}</div>`:''}
      <div class="g2">${Sel('Kind','kind',KINDS)}${Sel('Plan','plan',[''].concat(PLANS))}<label><span>Owner</span><select ${dis} onchange="GroveClear.cset('${id}','own',this.value)"><option value=""></option>${ppl().filter(p=>p.kind==='crew').map(p=>`<option value="${p.id}" ${p.id===c.own?'selected':''}>${e(whoLong(p.id))}</option>`).join('')}</select></label>${c.el||sdScenes(c)?'':F('Scenes','sc')}</div>
      ${lic?side('Sync · the song (publisher)','',c,'clx~')+side('Master · the recording (label)','m2',Object.assign({holder:c.side2||''},c.m2||{}),'clm~')+`<details open><summary>What It Covers</summary><div class="g2">${F('Use','use')}${F('Length','len')}</div></details>`:ask?`<details open><summary>Who To Ask</summary><div class="g2">${F('Rights holder','holder')}${F('Contact','contact')}${c.kind==='Music'?F('Second side','side2',{full:1}):''}${F('Asked on','askedOn',{type:'date'})}</div></details>
      <details open><summary>What It Covers</summary><div class="g2">${F('Use','use')}${F('Length','len')}${Sel('Where it can show','where',['','Festivals only','Festivals and online','All media'])}${untilF(id,'',c,dis)}</div></details>`:''}
      ${(()=>{const Q=c.kind==='Music'&&window.GroveMusic?GroveMusic.cuesFor(id):[];if(!Q.length)return `<details ${c.tc||c.tf?'open':''}><summary>In The Cut</summary><div class="g2">${F('In the cut at (min:sec)','tc')}${Sel('Temp or final','tf',['','Temp','Final'])}</div></details>`;
        const t=s=>s==null?'':`${Math.floor(s/3600)}:${pad(Math.floor(s%3600/60))}:${pad(s%60)}`;
        return `<details open><summary>In The Cut</summary><div style="display:flex;flex-direction:column;gap:6px;margin-top:12px;font-weight:700">${Q.map(q=>`<div><b style="display:inline-block;min-width:22px">${q.no}</b>${q.i!=null?`${t(q.i)} → ${t(q.o)} · `:''}${q.l!=null?`${pad(Math.floor(q.l/60))}:${pad(q.l%60)} (min:sec)`:''}</div>`).join('')}</div><div class="g2">${Sel('Temp or final','tf',['','Temp','Final'])}<div style="align-self:end"><button class="cl-a" onclick="GroveShell.tool('clear','Music');GroveMusic.pick('${id}')">Open in Music</button></div></div></details>`})()}
      <details ${c.then||c.with||s===4?'open':''}><summary>If It Doesn’t Clear</summary><div class="g2">${Sel('Then','then',[''].concat(['Replace','Keep out of frame','Remove','Cut the moment']))}${F('With','with')}</div></details>
      ${lic?`<details ${c.link?'open':''}><summary>Paper</summary><div class="g2">${F('Or a link to it','link',{full:1})}</div></details>`:`<details ${file||c.link?'open':''}><summary>Paper</summary><div class="g2">${file?`<div class="full cl-file"><b>${e((file.d||{}).n||'File')}</b><button class="cl-a" onclick="GroveClear.viewFile('clx~${id.slice(4)}')">Open${window.GROVE_AR||''}</button>${ed?`<button class="cl-a" onclick="GroveClear.dropFile('${id}')">Remove</button>`:''}</div>`
        :ed?`<div class="full cl-drop" ondragover="event.preventDefault();this.classList.add('dr')" ondragleave="this.classList.remove('dr')" ondrop="event.preventDefault();this.classList.remove('dr');GroveClear.take('${id}',event.dataTransfer.files[0])" onclick="GroveClear.upload('${id}')">${busy[id]?'Adding…':'Drop the signed paper here, or choose a file'}</div>`:''}${F('Or a link to it','link',{full:1})}</div></details>`}
      ${mon?`<details ${num(m.fee)!=null?'open':''}><summary>Money</summary><div class="g2"><label><span>Fee</span><input class="n" value="${num(m.fee)==null?'':money(num(m.fee))}" ${em?'':'disabled'} onchange="GroveClear.cm('${id}','fee',this.value)"></label><label><span>Account</span>${acctSel(id,m.acct||'',em)}</label>${m.bud?`<div class="full"><button class="cl-a" onclick="GroveShell.tool('budget')">Budget line</button></div>`:''}</div></details>`:''}
      <details ${c.note?'open':''}><summary>Notes</summary><textarea rows="3" ${dis} onchange="GroveClear.cset('${id}','note',this.value)">${e(c.note||'')}</textarea></details>
      ${c.kind==='Brands & Logos'&&window.GrovePlace?`<div class="ft">${c.pl?`<button class="cl-btn" onclick="GrovePlace.open('${id}')">Open in Placements</button>`:ed?`<button class="cl-btn o" onclick="GrovePlace.make('${id}')">Make it a placement</button>`:''}</div>`:''}${ed?`<div class="ft"><button class="cl-btn" onclick="GroveClear.cset('${id}','nn',${c.nn?'false':'true'})">${c.nn?'Needed again':'Not needed'}</button><button class="cl-btn" onclick="GroveClear.cdup('${id}')">Duplicate</button><button class="cl-btn" style="margin-left:auto" onclick="GroveClear.cdel('${id}',this)">Delete</button></div>`:''}</div>`}
  const cEnd=(o,q,v)=>{if(q==='noEnd'){if(v)o.noEnd=true;else{delete o.noEnd;if(!o.untilD&&until(o).none)o.until=''}return true}if(q==='untilD'){if(v)o.untilD=v;else{delete o.untilD;if(until(o).d)o.until=''}return true}return false};
  // GS33: a status changed here goes back to Script Desk as soon as it changes
  const cOut=c=>{if((c.sdk||(c.cids||[]).length)&&window.GroveSD&&GroveSD.out)setTimeout(GroveSD.out,300)};
  function cset(id,k,v){const c=get(id);if(!c||!canEdit())return;c.ged=Date.now();if(k.startsWith('m2.')){const q=k.slice(3);c.m2=Object.assign({holder:c.side2||''},c.m2||{});if(!cEnd(c.m2,q,v))c.m2[q]=q==='st'?+v:v;if(q==='st')c.nn=false;put('clc',c);render();cOut(c);return}
    if(cEnd(c,k,v)){put('clc',c);render();return}if(k==='st'){c.st=+v;c.nn=false;if(+v>=2&&!c.plan)c.plan='';}else if(k==='nn')c.nn=!!v;else c[k]=v;if(k==='sc')c.scH=1;put('clc',c);render();cOut(c)}
  function cm(id,k,v){if(!editMoney())return;const h=H();const m=Object.assign({},mny(id));if(k==='fee'){const n=num(v);if(n==null)delete m.fee;else m.fee=n}else m[k]=v;h.sensPut(id,'money',m);render()}
  function cadd(kind,name,extra){if(!canEdit())return null;const id='clc~'+nid();put('clc',Object.assign({id,n:String(name||'').trim()||'New item',kind,plan:'',st:1,at:Date.now()},extra||{}));open.set('c:'+kind,true);if(!name)csel=id;render();
    if(name)setTimeout(()=>{const i=document.querySelector(`.cl-add[aria-label="Add an item to ${CSS.escape(kind)}"]`);if(i)i.focus()},30);return id}
  function logSrc(){const h0=H(),has=(p,c)=>!!(h0&&h0.get(p+c.id.slice(4)));const nm=id=>{const p=pOf(id);return p?p.name||'':''};
    const items=needed().map(c=>{const lic=isLic(c),m=c.m2||{},A=has('clx~',c)||!!c.link,B=has('clm~',c)||!!c.link;
      return {n:c.n||'Untitled',k:c.kind||'',plan:c.plan||'',lic,st:st1(c),st2:st2(c),holder:c.holder||'',asked:c.askedOn||'',holder2:lic?m.holder||c.side2||'':'',asked2:m.askedOn||'',sc:cScenes(c).map(String),days:cDays(c),own:nm(c.own),note:c.note||'',
        where:[...new Set([c,lic?m:{}].map(x=>[x.where,(u=>u.txt?(u.none?'No End':'until '+(u.d&&x.untilD?md(u.d)+', '+u.d.slice(0,4):u.txt)):'')(until(x))].filter(Boolean).join(', ')).filter(Boolean))].join('; '),then:c.then||'',w:c.with||'',
        copy:lic?(A&&B?'On File':!A&&!B?'Missing':A?'Master Missing':'Sync Missing'):['License','Permission'].includes(c.plan)?(A?'On File':'Missing'):''}});
    items.sort((a,b)=>KINDS.indexOf(a.k)-KINDS.indexOf(b.k));
    return {h:GrovePages.clear({items,iso:isoOf,today:today()}),sel:[['cl','Clearances Log']],opt:{bw:!!wmCfgB().bw,prep:''},file:fileName('Clearances Log')}}

  /* a deleted clearance takes its pieces with it (P11): its signed paper, master license and placement agreement, its music
     cues, its money and its allowance line in the Budget (unlocked versions), and what its placement made: the loan or gift
     in Set Needs, its Delivery proof stills and its Financing Plan entry. One Undo step with the delete. */
  function purge(id){const h=H();if(!h)return;const k=id.slice(4);h.remove(id);for(const p of ['clx~','clm~','clg~'])if(h.get(p+k))h.remove(p+k);
    for(const q of all('clq'))if(q.p===id)h.remove(q.id);
    for(const r of h.all('nd'))if(r.d&&r.d.pl===id){try{if(window.GroveNeeds&&GroveNeeds.purge)GroveNeeds.purge(r.id);else h.remove(r.id)}catch(x){h.remove(r.id)}}
    {const r=h.get('dlv');if(r&&r.d&&Array.isArray(r.d.dl)&&r.d.dl.some(x=>x.pl===id)){const o=JSON.parse(JSON.stringify(r.d));o.dl=o.dl.filter(x=>x.pl!==id);h.put('dlv',{t:r.t,ar:r.ar,w:r.w,d:o})}}
    if(window.GroveLinks)GroveLinks.budgetDrop(r=>r.cl===id);
    (async()=>{try{if(!h.sensCan('money','e'))return;await h.sensLoad('money');const f=h.sens('bbf');if(f&&Array.isArray(f.src)&&f.src.some(s=>String(s.pl||'').startsWith(id))){const o=JSON.parse(JSON.stringify(f));o.src=o.src.filter(s=>!String(s.pl||'').startsWith(id));h.sensPut('bbf','money',o)}
      if(h.sens(id)!=null&&Object.keys(h.sens(id)||{}).length)h.sensPut(id,'money',{})}catch(x){}})()}
  // license fees wait in the budget's Incoming, like needs
  const csig=(c,m)=>[m.acct||'',c.n,c.nn||cst(c)===4||cutSD(c)?0:(num(m.fee)??''),c.nn?1:0].join('|');
  function incFacts(){if(!seeMoney())return [];const out=[];for(const c of all('clc')){const m=mny(c.id);if(num(m.fee)==null&&!m.bud)continue;const s=csig(c,m);if(s===m.bud||s===m.den)continue;out.push({c,m,s})}return out}
  function incHTML(ed){const F=incFacts();const PR=pincFacts();if(!F.length&&!PR.length)return '';
    return `<div class="bb-card" style="overflow:visible"><table class="bb-t"><thead><tr>${['From','Clearance','Account','Was → Now',''].map(c=>`<th style="background:${GroveBB.theme()}">${c}</th>`).join('')}</tr></thead><tbody>${F.map(({c,m})=>{const now=c.nn||cst(c)===4||cutSD(c)?money(0):money(num(m.fee)||0);const was=m.bud?(x=>money(+x[2]||0))(m.bud.split('|')):'—';
      return `<tr><td style="font-weight:900">Clearances</td><td>${e(c.n)} · ${e(c.plan||c.kind)}</td><td>${m.acct?e(GroveBB.acctText(m.acct)||m.acct):'<b>No account yet</b>'}</td><td>${was} → <b>${now}</b></td><td style="text-align:right;white-space:nowrap">${ed&&m.acct?`<button class="bb-btn s o" onclick="GroveClear.incAcc('${c.id}')">Accept</button> `:''}${ed?`<button class="bb-btn s" onclick="GroveClear.incDeny('${c.id}')">Deny</button> `:''}<button class="bb-btn s" onclick="GroveShell.tool('clear','Clearances');GroveClear.cpick('${c.id}')">Review</button></td></tr>`}).join('')}${pincRows(ed)}</tbody></table></div>`}
  function incAcc(id){if(id.startsWith('clp~')){const g=pincFacts().find(x=>x.p.id===id);if(!g)return;const {p,m,s}=g;const a=m.acct||'3505';const r=pst(p)===4?0:(num(m.fee)||0);const d=p.n+' · permit';
      let ok=false;GroveBB.mutL(L=>{GroveBB.putRow(L,z=>z.cl===id,a,{d,a:1,x:1,r},(M,z)=>(M.A[a]=M.A[a]||[]).push(Object.assign({k:'line',u:'Allow',cl:id},z)));ok=true},1);if(!ok)return;
      const m2=Object.assign({},m,{bud:s,acct:a});delete m2.den;H().sensPut(id,'money',m2);GroveBB.render2();return}
    const f=incFacts().find(x=>x.c.id===id);if(!f||!f.m.acct)return;const {c,m,s}=f;const r=c.nn||cst(c)===4||cutSD(c)?0:(num(m.fee)||0);const d=c.n+' · '+(c.plan||'clearance').toLowerCase();let ok=false;
    GroveBB.mutL(L=>{GroveBB.putRow(L,z=>z.cl===id,m.acct,{d,a:1,x:1,r},(M,z)=>(M.A[m.acct]=M.A[m.acct]||[]).push(Object.assign({k:'line',u:'Allow',cl:id},z)));ok=true},1);
    if(ok){const m2=Object.assign({},m,{bud:s});delete m2.den;H().sensPut(id,'money',m2);GroveBB.render2()}}
  function incDeny(id){if(id.startsWith('clp~')){const g=pincFacts().find(x=>x.p.id===id);if(g){H().sensPut(id,'money',Object.assign({},g.m,{den:g.s}));GroveBB.render2()}return}
    const f=incFacts().find(x=>x.c.id===id);if(!f)return;H().sensPut(id,'money',Object.assign({},f.m,{den:f.s}));GroveBB.render2()}

  // ---------- forms
  // ---------- Forms: her own categories (cfg.cats [{id,n}], form.cat; none = Unfiled), packets (form.pack {parts, frozen}),
  //   and the blanks to bring each day (cfg.cp {day:{form:copies}}, cfg.every {form:copies})
  let fTab='all';const fTick=new Set();let fDrag=null;
  const cats=()=>(cfg().cats||[]).filter(c=>c&&c.id);
  function fRow(f,ed){const C=cats();const pk=!!f.pack;
    const used=pk?`Packet · ${(f.pack.parts||[]).length} forms${f.pack.frozen?' · frozen':''}`:(USED[f.kind]||FK[f.kind]||'');
    return `<tr class="r" ${ed?`draggable="true" ondragstart="GroveClear.fdrag('${f.id}',event)" ondragend="GroveClear.fdrag(null)"`:''} onclick="GroveClear.fpick('${f.id}')">
      ${ed?`<td onclick="event.stopPropagation()" style="text-align:center"><input type="checkbox" class="cl-ck" aria-label="Pick ${e(f.n)} to combine" ${fTick.has(f.id)?'checked':''} ${pk&&f.pack.frozen?'':''} onchange="GroveClear.ftick('${f.id}',this.checked)"></td>`:''}
      <td><b>${e(f.n)}</b>${f.nyu?'<span class="cl-chip nyu">NYU</span>':''}</td><td>${e(used)}</td>
      <td>${pk?`<span class="cl-a">Open packet</span>`:f.doc?`<span class="cl-a">Edit text</span>`:(f.flds||[]).length?`<span class="cl-a">${f.flds.length} placed</span>`:`<span class="cl-a">Place fields</span>`}</td>
      <td class="act" onclick="event.stopPropagation()">${ed?`<select class="cl-fld" aria-label="Category" onchange="GroveClear.fcat('${f.id}',this.value)"><option value="">Unfiled</option>${C.map(c=>`<option value="${e(c.id)}" ${f.cat===c.id?'selected':''}>${e(c.n)}</option>`).join('')}</select>${!f.doc&&!pk?` <button class="cl-btn s" onclick="GroveClear.freplace('${f.id}')">Replace file</button>`:''}`:''}</td></tr>`}
  function formsHTML(){if(fsel&&get(fsel)){const f0=get(fsel);return f0.pack?packHTML(fsel):f0.doc?docHTML(fsel):fieldsHTML(fsel)}fsel=null;const F=forms(),ed=canEdit();
    for(const id of [...fTick])if(!F.some(f=>f.id===id))fTick.delete(id);
    let h=`<div class="cl-top"><h1>Forms</h1><div class="sp">${ed&&fTab==='all'?`<button class="cl-btn" onclick="GroveClear.fcatAdd()">+ Category</button><button class="cl-btn" ${fTick.size>=2?'':'disabled'} title="${fTick.size>=2?'':'Tick two or more forms'}" onclick="GroveClear.fcombine()">Combine${fTick.size>=2?` (${fTick.size})`:''}</button><button class="cl-btn o" onclick="GroveClear.fnew()">+ Form</button>`:''}</div></div>`;
    if(!F.length)return h+`<div class="cl-empty">${ed?'<button class="cl-btn o" onclick="GroveClear.fnew()">Add your first blank</button>':'No forms yet.'}</div>`;
    h+=`<div class="cl-seg" role="tablist" style="margin:0 0 14px"><button type="button" role="tab" aria-selected="${fTab==='all'}" class="${fTab==='all'?'on':''}" onclick="GroveClear.ftab('all')">All forms</button><button type="button" role="tab" aria-selected="${fTab==='bring'}" class="${fTab==='bring'?'on':''}" onclick="GroveClear.ftab('bring')">Blank forms to bring</button></div>`;
    if(fTab==='bring')return h+bringPage(ed);
    const C=cats();const W=ed?[40,0,200,120,230]:[0,200,120,0],HD=ed?['','Form','Used for','',''] :['Form','Used for','',''];
    const groups=C.map(c=>({id:c.id,n:c.n,R:F.filter(f=>f.cat===c.id)}));const un=F.filter(f=>!f.cat||!C.some(c=>c.id===f.cat));
    const drop=k=>ed?`ondragover="GroveClear.fover(event)" ondragleave="this.classList.remove('dz')" ondrop="GroveClear.fdrop('${k}',event)"`:'';
    groups.forEach((g,i)=>{const right=ed?`<button class="cl-a" title="Move up" aria-label="Move ${e(g.n)} up" ${i?'':'disabled'} onclick="GroveClear.fcatMove('${g.id}',-1)">↑</button><button class="cl-a" title="Move down" aria-label="Move ${e(g.n)} down" ${i<groups.length-1?'':'disabled'} onclick="GroveClear.fcatMove('${g.id}',1)">↓</button><button class="cl-a" onclick="GroveClear.fcatRen('${g.id}')">Rename</button><button class="cl-a" onclick="GroveClear.fcatDel('${g.id}',this)">Remove</button>`:'';
      h+=`<div class="cl-dz" ${drop(g.id)}>${grp('fc:'+g.id,g.n,String(g.R.length),g.R.length?tbl(W,HD,g.R.map(f=>fRow(f,ed)).join('')):`<div style="padding:4px 16px 16px">${ed?'Drag a form here':'No forms.'}</div>`,right,true)}</div>`});
    h+=`<div class="cl-dz" ${drop('')}>${grp('fc:','Unfiled',String(un.length),un.length?tbl(W,HD,un.map(f=>fRow(f,ed)).join('')):`<div style="padding:4px 16px 16px">Every form is filed.</div>`,'',true)}</div>`;
    return h}
  function bringPage(ed){const ks=dayKeys();if(!ks.length)return `<div class="cl-empty">No shoot days yet.</div>`;
    const d=ks.includes(fday)?fday:(ks.find(k=>isoOf(k)>=today())||ks[0]);fday=d;const B=blanks(d);const c=cfg();const ev=c.every||{};const locs=[...new Set(rowsOf(d).map(r=>S[r.sc].loc).filter(Boolean))].join(' · ');
    const F=forms();const onDay=new Set(B.map(b=>b.form.id));const addable=F.filter(f=>!onDay.has(f.id));
    let h=`<div class="cl-seg" style="margin:0 0 12px;flex-wrap:wrap">${ks.map(k=>`<button type="button" class="${k===d?'on':''}" onclick="GroveClear.fday(${k})">Day ${k}</button>`).join('')}</div>`;
    const row=b=>{const hand=b.hand;return `<tr><td><b>${e(b.form.n)}</b>${b.form.pack?' <span class="cl-chip">Packet</span>':''}</td><td>${e(b.why||(ev[b.form.id]!=null?'Every day':'Added'))}</td>
      <td><input class="cl-fld n" style="width:64px;text-align:right" aria-label="Copies of ${e(b.form.n)}" value="${b.n}" ${ed?'':'disabled'} onchange="GroveClear.copies(${d},'${b.form.id}',this.value)"></td>
      <td>${hand&&ed?`<label style="display:flex;gap:6px;align-items:center;white-space:nowrap"><input type="checkbox" class="cl-ck" ${ev[b.form.id]!=null?'checked':''} onchange="GroveClear.fevery('${b.form.id}',this.checked,${b.n})"> Every day</label>`:''}</td>
      <td class="act">${hand&&ed?`<button class="cl-a" onclick="GroveClear.fbringDel(${d},'${b.form.id}')">Remove</button>`:''}</td></tr>`};
    h+=grp('f:bring','Day '+d+(locs?' · '+locs:''),String(B.length),(B.length?tbl([0,200,90,110,90],['Form','For','Copies','',''],B.map(row).join('')):`<div style="padding:4px 16px 12px">Nothing to bring yet.</div>`)
      +(ed&&addable.length?`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:4px 16px 16px"><select class="cl-fld" id="clBrF" aria-label="Form to add"><option value="">+ Add form…</option>${addable.map(f=>`<option value="${f.id}">${e(f.n)}</option>`).join('')}</select><input class="cl-fld n" id="clBrN" style="width:64px;text-align:right" aria-label="Copies" value="1"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" class="cl-ck" id="clBrE"> Every day</label><button class="cl-btn s" onclick="GroveClear.fbringAdd(${d})">Add</button></div>`:''),
      B.some(b=>b.n>0)?`<button class="cl-btn s" onclick="GroveClear.blanksDay(${d})">Download</button>`:'',true);
    return h}
  // a packet: forms combined into one PDF. Live by default (built from its parts each time); Freeze keeps the copy as it was
  function packHTML(id){const f=get(id),P=f.pack||{},ed=canEdit(),dis=ed?'':'disabled';const parts=(P.parts||[]).map(x=>get(x)).filter(Boolean);const F=forms().filter(x=>x.id!==id&&!x.pack&&!(P.parts||[]).includes(x.id));
    let h=`<div class="cl-top"><button class="cl-a" style="font-weight:900" onclick="GroveClear.fpick(null)">‹ Forms</button>${ed?`<input class="cl-fld" style="font:600 28px 'EB Garamond',serif;border-color:transparent;min-width:240px;flex:1" aria-label="Packet name" value="${e(f.n)}" onchange="GroveClear.fset('${id}','n',this.value)">`:`<h1>${e(f.n)}</h1>`}
      <div class="sp"><button class="cl-btn" onclick="GroveClear.fpack('${id}')">Preview</button><button class="cl-btn o" onclick="GroveClear.fpack('${id}',1)">Download</button>${ed?`<button class="cl-btn" onclick="GroveClear.fremove('${id}',this)">Delete packet</button>`:''}</div></div>`;
    h+=`<div class="cl-g" style="padding:14px 16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">${P.frozen?`<b>Frozen</b><span>${e(new Date(P.frozen.at).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'}))}</span>${ed?`<button class="cl-btn s" onclick="GroveClear.ffreeze('${id}',0)">Unfreeze</button>`:''}`:`<b>Live</b>${ed&&parts.length?`<button class="cl-btn s" onclick="GroveClear.ffreeze('${id}',1)">Freeze a sent copy</button>`:''}`}</div>`;
    h+=grp('pk:'+id,'Forms in this packet',String(parts.length),parts.length?tbl([0,200,140],['Form','Used for',''],parts.map((x,i)=>`<tr><td><b>${i+1}. ${e(x.n)}</b></td><td>${e(USED[x.kind]||FK[x.kind]||'')}</td><td class="act">${ed&&!P.frozen?`<button class="cl-a" aria-label="Move up" ${i?'':'disabled'} onclick="GroveClear.fpart('${id}',${i},-1)">↑</button><button class="cl-a" aria-label="Move down" ${i<parts.length-1?'':'disabled'} onclick="GroveClear.fpart('${id}',${i},1)">↓</button><button class="cl-a" onclick="GroveClear.fpart('${id}',${i},0)">Remove</button>`:''}</td></tr>`).join('')):`<div style="padding:4px 16px 16px">No forms.</div>`,
      ed&&!P.frozen&&F.length?`<select class="cl-fld" aria-label="Add a form" onchange="GroveClear.fpartAdd('${id}',this.value)"><option value="">+ Add form…</option>${F.map(x=>`<option value="${x.id}">${e(x.n)}</option>`).join('')}</select>`:'',true);
    return h}
  // a packet as the list blank() takes: its parts, or its frozen copy
  function expand(list){const out=[];for(const b of list){const f=b.form;if(!f)continue;if(!f.pack){out.push(b);continue}const n=Math.max(0,+b.n||0);if(!n)continue;
      if(f.pack.frozen&&f.pack.frozen.u){out.push({form:{n:f.n,file:{u:f.pack.frozen.u}},n});continue}
      const P=(f.pack.parts||[]).map(x=>get(x)).filter(x=>x&&!x.pack);for(let k=0;k<n;k++)P.forEach(x=>out.push({form:x,n:1}))}
    return out}
  // the blanks a shoot day needs, with how many copies
  function blanks(d){const c=cfg();const out=[];const R=relRows().filter(r=>!r.nn&&rst(r)<3&&(r.days||[]).includes(+d));const cp=(c.cp[d]||{});
    const add=(f,n,why)=>{if(!f)return;const o=cp[f.id];const v=o!=null?+o:n;if(v>0||o!=null)out.push({form:f,n:v,why})};
    const rel=R.filter(r=>r.dk==='release').reduce((s,r)=>s+(r.count||1),0),min=R.filter(r=>r.dk==='minor').length,WK=(()=>{try{return new Set(GroveCall.model(+d).crew.filter(x=>!x.off).map(x=>x.id))}catch(x){return null}})(),dm=R.filter(r=>r.dk==='deal'&&(!WK||WK.has(r.pid))).length;
    if(rel)add(formOf('release'),rel+2,`${rel} not signed`);if(min)add(formOf('minor'),min+1,`${min} not signed`);if(dm)add(ownForm('deal'),dm,`${dm} not signed`);
    const L=locRows().filter(l=>l.st<3&&l.days.includes(+d));if(L.length)add(formOf('loc'),L.length*2,L.map(l=>l.n).join(' · '));
    const nf=formOf('notice');if(nf&&cp[nf.id]!=null)add(nf,0,'Posted on set');
    for(const id in cp){if(!out.some(b=>b.form.id===id)){const f=get(id);if(f&&+cp[id]>0)out.push({form:f,n:+cp[id],why:'',hand:1})}}
    for(const id in (c.every||{})){if(cp[id]==null&&!out.some(b=>b.form.id===id)){const f=get(id);if(f)out.push({form:f,n:+c.every[id]||0,why:'',hand:1})}}
    return out}
  // the same blanks as pages for the day's packet (On-Set Paperwork): letter pictures, in order
  async function blankPages(d){const B=expand(blanks(d).filter(b=>b.n>0));if(!B.length)return [];const by=await GroveForms.blank(B,prodVals(d));const {n}=await GroveForms.pages(by);const out=[];for(let i=0;i<n;i++){const {c}=await GroveForms.render(by,i,2);out.push(c.toDataURL('image/jpeg',.9))}return out}
  async function blanksDay(d){const B=expand(blanks(d).filter(b=>b.n>0));if(!B.length)return;try{GroveForms.save(await GroveForms.blank(B,prodVals(d)),fileName('Blank Forms_D'+d))}catch(x){console.error(x);toast('The PDF could not be made. Check your connection and try again.')}}
  async function blanksAll(){const F=forms().filter(f=>!f.pack);if(!F.length)return;try{GroveForms.save(await GroveForms.blank(F.map(f=>({form:f,n:1})),prodVals()),fileName('Blank Forms'))}catch(x){console.error(x);toast('The PDF could not be made. Check your connection and try again.')}}
  // your forms: every blank you add is also kept in your own account, so a new production takes it in one click
  let mine=null,mineP=null;const saveT={};
  const acct=()=>{try{return CFAccount.collection('grove')}catch(x){return null}};
  function loadMine(){if(mineP)return mineP;const c=acct();if(!c){mine=[];return Promise.resolve()}mineP=c.where('t','==','form').get().then(q=>{mine=q.docs.map(d=>Object.assign({},d.data(),{src:d.id.replace(/^form_/,'')}))}).catch(()=>{mine=[]});return mineP}
  function saveMine(id){const c=acct();if(!c)return;clearTimeout(saveT[id]);saveT[id]=setTimeout(()=>{const f=get(id);if(!f)return;const src=f.src||id.slice(4);const d={t:'form',n:f.n||'',kind:f.kind||'other',nyu:!!f.nyu,at:Date.now()};if(f.wm&&f.wm!=='none')d.wm=f.wm;if(f.wmc)d.wmc=f.wmc;
      if(f.doc)d.doc=f.doc;else{d.file=f.file;d.flds=f.flds||[];if(f.crop)d.crop=f.crop}if(JSON.stringify(d).length>960000)return;
      c.doc('form_'+src).set(d).then(()=>{if(mine){mine=mine.filter(x=>x.src!==src);mine.push(Object.assign({},d,{src}))}}).catch(()=>{})},900)}
  function fnew(rep){if(!canEdit())return;const f=rep&&get(rep);const here=new Set(all('clf').map(x=>x.src||x.id.slice(4)));const M=(mine||[]).filter(x=>!here.has(x.src)&&(!x.nyu||isNYU())).sort((a,b)=>String(a.n).localeCompare(String(b.n)));
    const has=k=>all('clf').some(x=>x.doc&&x.doc.t===k);
    modal(`<h2 style="font:600 24px 'EB Garamond',serif;margin:0 0 14px">${f?'Replace the file':'Add a form'}</h2><div class="clp" style="padding:0;gap:14px">
      ${f?'':`${M.length?`<div><div class="lbx">Your forms</div>${M.map(x=>`<div class="cl-file" style="margin-top:6px"><b>${e(x.n)}</b><button class="cl-a" onclick="GroveClear.fmine('${e(x.src)}')">Add</button><button class="cl-a" onclick="GroveClear.fmineDel('${e(x.src)}',this)">Forget</button></div>`).join('')}</div>`:''}
      <div><div class="lbx">Make it here</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button class="cl-btn" onclick="GroveClear.fmake('text')">Your own form</button>${has('memo')?'':`<button class="cl-btn" onclick="GroveClear.fmake('memo')">Crew Deal Memo</button>`}${has('notice')?'':`<button class="cl-btn" onclick="GroveClear.fmake('notice')">Crowd Notice</button>`}</div></div>
      <div class="lbx" style="margin-bottom:-8px">Upload a PDF</div>`}
      <label><span>Your blank</span><input type="file" id="clFile" accept="application/pdf,.pdf" onchange="const n=document.getElementById('clName');if(n&&!n.value&&this.files[0])n.value=this.files[0].name.replace(/\\.pdf$/i,'').replace(/[_-]+/g,' ')"></label>
      ${f?'':`<label><span>Name</span><input id="clName"></label><label><span>Used for</span><select id="clKind">${FKIND.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label>
      ${isNYU()?`<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="clNyu" style="width:auto"> <b>NYU productions only</b></label>`:''}`}
      <div style="display:flex;gap:8px;justify-content:flex-end"><button class="cl-btn" onclick="closeModal()">Cancel</button><button class="cl-btn o" id="clGo" onclick="GroveClear.fsave('${f?f.id:''}')">${f?'Replace':'Add'}</button></div></div>`);
    if(!f&&mine===null)loadMine().then(()=>{if(document.getElementById('clGo')&&(mine||[]).length)fnew()})}
  let insBound=false;const typeT={};
  function fmake(k){if(!canEdit())return;const id='clf~'+nid();const o=k==='text'?{id,at:Date.now(),n:'New form',kind:'release',doc:{t:'text',text:'',signs:['Signature']}}:k==='memo'?{id,at:Date.now(),n:'Crew Deal Memo',kind:'deal',doc:JSON.parse(JSON.stringify(window.GroveMemo||{t:'memo',title:'Crew Deal Memo',secs:[]}))}:{id,at:Date.now(),n:'Crowd Notice',kind:'notice',doc:{t:'notice',text:''}};
    put('clf',o);closeModal();fsel=id;render();saveMine(id)}
  function fmine(src){if(!canEdit())return;const x=(mine||[]).find(m=>m.src===src);if(!x)return;const o=Object.assign({},x,{id:'clf~'+nid(),at:Date.now(),src});delete o.t;put('clf',o);closeModal();pgCache.clear();render();H().flush()}
  // ---------- the written form's editor: blocks {s:'t'|'h'|'b', r:[{t, b, i, u, s, f:'g'|'l'}]} or lines {ln:'sig'|'ini'|'dt', lab}
  const WMS=[['none','No seal'],['seal','Light seal across the page'],['name','Name in the corner'],['stamp','Stamp · closed can'],['open','Stamp · open can']];
  function cornerPick(id,c,ed){c=c||'tr';return `<span class="cl-cn" role="group" aria-label="Stamp corner">${[['tl','Top left'],['tr','Top right'],['bl','Bottom left'],['br','Bottom right']].map(([k,l])=>`<button type="button" class="${c===k?'on':''}" title="${l}" aria-label="${l}" aria-pressed="${c===k}" ${ed?'':'disabled'} onclick="GroveClear.fset('${id}','wmc','${k}')"></button>`).join('')}</span>`}
  const LNL={sig:'Signature',ini:'Initials',dt:'Date'};
  function runHTML(r){let t=e(r.t||'');if(r.s)t=`<s>${t}</s>`;if(r.u)t=`<u>${t}</u>`;if(r.i)t=`<i>${t}</i>`;if(r.b)t=`<b>${t}</b>`;if(r.f)t=`<span data-f="${r.f==='g'?'g':'l'}">${t}</span>`;return t}
  function lnHTML(b,ed){return `<div class="cl-ln" contenteditable="false" data-ln="${b.ln}"><div class="l"><input aria-label="Line label" value="${e(b.lab||LNL[b.ln])}" ${ed?'':'disabled'} onchange="GroveClear.edSave(this.closest('.cl-ed').dataset.form)"></div>${b.ln==='sig'?'<div class="r">Date</div>':''}${ed?`<button type="button" class="x" title="Remove this line" aria-label="Remove this line" onclick="GroveClear.edUnline(this)">✕</button>`:''}</div>`}
  function edHTML(B,ed){return (B||[]).map(b=>b.ln?lnHTML(b,ed):`<p data-s="${b.s||'b'}">${(b.r||[]).length?(b.r||[]).map(runHTML).join(''):'<br>'}</p>`).join('')||'<p data-s="b"><br></p>'}
  function edParse(root){const out=[];let cur=null;const flush=()=>{if(cur){out.push(cur);cur=null}};
    const same=(a,b)=>['b','i','u','s','f'].every(k=>(a[k]||0)===(b[k]||0));
    const walk=(n,st,bs)=>{if(n.nodeType===3){const t=n.nodeValue.replace(/\u00a0/g,' ').replace(/[\r\n]+/g,' ');if(!t)return;if(!cur)cur={s:bs,r:[]};const l=cur.r[cur.r.length-1];const r=Object.assign({t},st);if(l&&same(l,r))l.t+=t;else cur.r.push(r);return}
      if(n.nodeType!==1)return;if(n.classList&&n.classList.contains('cl-ln')){flush();const i=n.querySelector('input');out.push({ln:n.dataset.ln,lab:(i?i.value:'').trim()||LNL[n.dataset.ln]});return}
      const tg=n.tagName;if(tg==='BR'){if(cur)flush();else out.push({s:bs,r:[]});return}if(tg==='STYLE'||tg==='SCRIPT')return;
      const blk=/^(P|DIV|H[1-6]|LI|UL|OL|BLOCKQUOTE|SECTION)$/.test(tg);const s2=Object.assign({},st);const cs=n.style||{};
      if(/^(B|STRONG)$/.test(tg)||/^(bold|[6-9]00)$/.test(cs.fontWeight||''))s2.b=1;if(/^(I|EM)$/.test(tg)||cs.fontStyle==='italic')s2.i=1;
      if(tg==='U'||/underline/.test(cs.textDecoration||cs.textDecorationLine||''))s2.u=1;if(/^(S|STRIKE|DEL)$/.test(tg)||/line-through/.test(cs.textDecoration||cs.textDecorationLine||''))s2.s=1;
      const fam=(n.dataset&&n.dataset.f)||(tg==='FONT'?((n.getAttribute('face')||'').match(/garamond/i)?'g':(n.getAttribute('face')||'').match(/lato/i)?'l':''):'')||((cs.fontFamily||'').match(/garamond/i)?'g':(cs.fontFamily||'').match(/lato/i)?'l':'');if(fam)s2.f=fam;
      const nbs=blk?((n.dataset&&/^(t|h|b)$/.test(n.dataset.s||'')?n.dataset.s:'')||(tg==='H1'?'t':/^H[2-6]$/.test(tg)?'h':bs)):bs;
      if(blk)flush();for(const c of [...n.childNodes])walk(c,s2,nbs);if(blk)flush()};
    for(const c of [...root.childNodes])walk(c,{},'b');flush();
    while(out.length&&!out[out.length-1].ln&&!out[out.length-1].r.length)out.pop();return out}
  let edRange=null;const edT={};
  document.addEventListener('selectionchange',()=>{const ed=document.getElementById('clEd');const sl=window.getSelection();if(ed&&sl&&sl.rangeCount&&ed.contains(sl.anchorNode)){const x=sl.getRangeAt(0);edRange={startContainer:x.startContainer,so:x.startOffset,ec:x.endContainer,eo:x.endOffset}}});
  function edFocus(){const ed=document.getElementById('clEd');if(!ed||ed.contentEditable!=='true')return null;const sl=window.getSelection();const live=sl&&sl.rangeCount&&ed.contains(sl.anchorNode)?sl.getRangeAt(0).cloneRange():null;ed.focus();edNorm(ed);let r=live;if(!r&&edRange&&ed.contains(edRange.startContainer)&&ed.contains(edRange.ec)){try{r=document.createRange();r.setStart(edRange.startContainer,edRange.so);r.setEnd(edRange.ec,edRange.eo)}catch(x){r=null}}if(r){sl.removeAllRanges();sl.addRange(r)}return ed}
  function edBlocks(ed){const sl=window.getSelection();if(!sl||!sl.rangeCount)return [];const r=sl.getRangeAt(0);const top=n=>{while(n&&n.parentNode!==ed)n=n.parentNode;return n};
    let a=top(r.startContainer),b=top(r.endContainer);if(r.startContainer===ed)a=ed.childNodes[Math.min(r.startOffset,ed.childNodes.length-1)];if(r.endContainer===ed)b=ed.childNodes[Math.max(0,Math.min(r.endOffset,ed.childNodes.length)-1)];if(!a)return [];const out=[];let n=a;while(n){out.push(n);if(n===b)break;n=n.nextSibling}return out}
  // the editor always holds blocks: loose words typed into an emptied editor go into a body paragraph, caret kept at their end
  function edNorm(ed){if(!ed)return;try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(x){}const loose=[...ed.childNodes].filter(n=>n.nodeType===3?n.nodeValue.length>0:n.nodeType===1&&!/^(P|DIV|H[1-6]|UL|OL|BLOCKQUOTE)$/.test(n.tagName));if(!loose.length)return;
    const sl=window.getSelection();let caret=null;if(sl&&sl.rangeCount){const r=sl.getRangeAt(0);caret={n:r.startContainer,o:r.startOffset}}
    let p=null;for(const n of [...ed.childNodes]){const isLoose=loose.includes(n);if(isLoose){if(!p){p=document.createElement('p');p.dataset.s='b';ed.insertBefore(p,n)}p.appendChild(n)}else p=null}
    if(caret&&ed.contains(caret.n)){try{const r=document.createRange();r.setStart(caret.n,Math.min(caret.o,caret.n.nodeType===3?caret.n.nodeValue.length:caret.n.childNodes.length));r.collapse(true);sl.removeAllRanges();sl.addRange(r)}catch(x){}}}
  function edSaveNow(id){const f=get(id),ed=document.getElementById('clEd');if(!f||!f.doc||!ed||ed.dataset.form!==id||!canEdit())return;const B=edParse(ed);const was=JSON.stringify(f.doc.rich||null);if(was===JSON.stringify(B))return;f.doc=Object.assign({},f.doc,{rich:B,text:GroveForms.richText(B)});put('clf',f);saveMine(id)}
  // a form made here: its words
  function docHTML(id){const f=get(id),D=f.doc,ed=canEdit(),dis=ed?'':'disabled';const P=relRows().filter(r=>f.kind==='notice'?false:D.t==='text'?r.id&&(f.kind==='loc'?!!r.loc:!r.loc):r.pid&&r.dk==='deal');
    let h=`<div class="cl-top"><button class="cl-a" style="font-weight:900" onclick="GroveClear.fpick(null)">‹ Forms</button>${ed?`<input class="cl-fld" style="font:600 28px 'EB Garamond',serif;border-color:transparent;min-width:280px;flex:1" aria-label="Form name" value="${e(f.n)}" onchange="GroveClear.fset('${id}','n',this.value)">`:`<h1>${e(f.n)}</h1>`}
      <div class="sp">${P.length?`<select class="cl-fld" aria-label="Show as" onchange="GroveClear.fas(this.value)"><option value="">Show as…</option>${P.map(r=>`<option value="${e(r.id)}" ${r.id===fas?'selected':''}>${e(r.n)}</option>`).join('')}</select>`:''}<select class="cl-fld" aria-label="Seal" ${dis} onchange="GroveClear.fset('${id}','wm',this.value)">${WMS.map(([k,l])=>`<option value="${k}" ${(f.wm||'none')===k?'selected':''}>${l}</option>`).join('')}</select>${f.wm==='stamp'||f.wm==='open'?cornerPick(id,f.wmc,ed):''}<button class="cl-btn" onclick="GroveClear.fprev('${id}')">Preview</button>${ed?`<button class="cl-btn" onclick="GroveClear.fremove('${id}',this)">Delete form</button>`:''}</div></div>`;
    const ta=(v,fn,rows,ph)=>`<textarea class="cl-fld" style="width:100%;line-height:1.5;resize:vertical" rows="${rows}" ${dis} placeholder="${ph||''}" onchange="${fn}">${e(v)}</textarea>`;
    if(D.t==='text'){const T=GroveForms.TOKENS;const B=D.rich||GroveForms.richFrom(f);
      return h+`<div class="cl-g" style="padding:16px;display:flex;flex-direction:column;gap:14px">
        <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end"><label class="cl-dl" style="margin:0"><span>Used for</span><select class="cl-fld" ${dis} onchange="GroveClear.fset('${id}','kind',this.value)">${FKIND.map(([k,l])=>`<option value="${k}" ${f.kind===k?'selected':''}>${l}</option>`).join('')}</select></label>
          ${isNYU()?`<label style="display:flex;gap:8px;align-items:center;padding-bottom:5px"><input type="checkbox" class="cl-ck" ${f.nyu?'checked':''} ${dis} onchange="GroveClear.fset('${id}','nyu',this.checked)"> <b>NYU productions only</b></label>`:''}
          <label style="display:flex;gap:8px;align-items:center;padding-bottom:5px"><input type="checkbox" class="cl-ck" ${D.initAll?'checked':''} ${dis} onchange="GroveClear.dset('${id}','initAll',this.checked)"> <b>Initials on every page</b></label></div>
        <div class="cl-dl"><span>Wording</span>${ed?`<div class="cl-tb" role="toolbar" aria-label="Formatting" onmousedown="if(event.target.tagName==='BUTTON')event.preventDefault()">
            <button type="button" title="Bold (⌘B)" onclick="GroveClear.edCmd('bold')"><b>B</b></button><button type="button" title="Italic (⌘I)" onclick="GroveClear.edCmd('italic')"><i>I</i></button><button type="button" title="Underline (⌘U)" onclick="GroveClear.edCmd('underline')"><u>U</u></button><button type="button" title="Strikethrough" onclick="GroveClear.edCmd('strikeThrough')"><s>S</s></button><span class="dv"></span>
            <select aria-label="Font" onchange="GroveClear.edFont(this.value);this.value=''"><option value="">Font</option><option value="g">EB Garamond</option><option value="l">Lato</option></select>
            <select aria-label="Size" onchange="GroveClear.edSize(this.value);this.value=''"><option value="">Size</option><option value="t">Title</option><option value="h">Heading</option><option value="b">Body</option></select><span class="dv"></span>
            <button type="button" onclick="GroveClear.edLine('sig')">+ Signature</button><button type="button" onclick="GroveClear.edLine('ini')">+ Initials</button><button type="button" onclick="GroveClear.edLine('dt')">+ Date</button><span class="dv"></span>
            <span class="cl-ins" id="clIns"><button type="button" class="cl-btn s" aria-haspopup="true" onmousedown="event.preventDefault()" onclick="GroveClear.dmenu()">Insert ▾</button><div class="cl-insm" hidden onmousedown="event.preventDefault()">${T.map(([g,L])=>`<div><b>${e(g)}</b>${L.map(l=>`<button type="button" onclick="GroveClear.dins('${id}',this.textContent)">${e(l)}</button>`).join('')}</div>`).join('')}<div><b>Fill in</b><button type="button" onclick="GroveClear.dins('${id}','Blank line')">Blank line</button></div></div></span></div>`:''}
          <div id="clEd" class="cl-ed" role="textbox" aria-multiline="true" aria-label="Wording" data-form="${id}" contenteditable="${ed?'true':'false'}" spellcheck="true" oninput="GroveClear.edType('${id}')" onblur="GroveClear.edSave('${id}')" onpaste="GroveClear.edPaste(event)" onkeydown="GroveClear.edKey(event)">${edHTML(B,ed)}</div></div>
        <label class="cl-dl"><span>Signature lines at the end</span><textarea class="cl-fld" style="width:100%;max-width:420px;line-height:1.5;resize:vertical;display:block" rows="${Math.max(2,(D.signs||[]).length+1)}" ${dis} data-keep="${id}:signs" oninput="GroveClear.dtype('${id}','signs',this)" onchange="GroveClear.dkeep('${id}','signs',this.value)">${e((D.signs||[]).join('\n'))}</textarea></label></div>`}
    if(D.t==='notice')return h+`<div class="cl-g" style="padding:16px">${ta(D.text||'',`GroveClear.dset('${id}','text',this.value)`,18,'Paste your notice wording')}</div>`;
    h+=`<div class="cl-g" style="padding:16px"><label class="cl-dl"><span>Title</span><input class="cl-fld" style="width:100%" value="${e(D.title||'')}" ${dis} onchange="GroveClear.dset('${id}','title',this.value)"></label></div>`;
    (D.secs||[]).forEach((S,i)=>{h+=grp('d:'+id+':'+i,S.h||'Section',String((S.items||[]).length),`<div style="padding:4px 16px 16px;display:flex;flex-direction:column;gap:12px"><label class="cl-dl"><span>Heading</span><input class="cl-fld" style="width:100%" value="${e(S.h||'')}" ${dis} onchange="GroveClear.dsec('${id}',${i},'h',this.value)"></label>
      <label class="cl-dl"><span>Items</span>${ta((S.items||[]).join('\n\n'),`GroveClear.dsec('${id}',${i},'items',this.value)`,Math.min(22,Math.max(6,(S.items||[]).length*3)),'One item per paragraph')}</label>
      <label class="cl-dl"><span>Signature line</span><input class="cl-fld" style="width:100%" value="${e(S.sign||'')}" ${dis} onchange="GroveClear.dsec('${id}',${i},'sign',this.value)"></label>
      ${ed?`<div><button class="cl-btn s" onclick="GroveClear.dsecDel('${id}',${i},this)">Remove section</button></div>`:''}</div>`,'',i===0)});
    if(ed)h+=`<div><button class="cl-btn" onclick="GroveClear.dsecAdd('${id}')">+ Section</button></div>`;
    return h}
  async function fsave(rep){const fi=document.getElementById('clFile');const file=fi&&fi.files&&fi.files[0];if(!file){toast('Choose a PDF');return}if(file.size>700000){toast('This PDF is over 700 KB. Export a smaller copy and try again.');return}
    const go=document.getElementById('clGo');if(go){go.disabled=true;go.textContent='Reading…'}
    try{const bytes=new Uint8Array(await file.arrayBuffer());const info=await GroveForms.pages(bytes);const old=rep&&get(rep);
      const kind=old?old.kind:document.getElementById('clKind').value;const o=old||{id:'clf~'+nid(),at:Date.now(),n:(document.getElementById('clName').value||file.name.replace(/\.pdf$/i,'')).trim(),kind,nyu:!!(document.getElementById('clNyu')&&document.getElementById('clNyu').checked)};
      o.file={u:GroveForms.toB64(bytes),n:String(file.name).slice(0,120),pages:info.n,W:info.W,H:info.H};const pre=GroveForms.preset(kind,info.W,info.H);
      if(pre){o.crop=pre.crop;o.flds=pre.flds}else{delete o.crop;if(!old||!(old.flds||[]).length){let fl=[];try{fl=await GroveForms.detect(bytes)}catch(x){console.error(x)}if(kind==='notice')fl=[];if(kind==='loc')fl=fl.map(x=>Object.assign(x,{k:GroveForms.forLoc(x.k)}));o.flds=fl}}
      put('clf',o);closeModal();fsel=o.id;pgCache.clear();render();H().flush();saveMine(o.id)}
    catch(x){console.error(x);if(go){go.disabled=false;go.textContent='Add'}toast('This PDF can’t be read here. Export it again and retry.')}}
  // a form, opened: her page with the fields over it
  const pgCache=new Map();
  function fieldsHTML(id){const f=get(id),ed=canEdit();const used=new Set((f.flds||[]).map(x=>x.k));const P=relRows().filter(r=>f.kind==='loc'?r.loc:r.pid);const who=P.find(r=>r.id===fas)||null;const v=who?valsFor(who):{title:title(),director:crewBy(/^director$/i),producer:crewBy(/^(co-?)?producer$/i),today:long(today())};
    const n=(f.file||{}).pages||1;
    let h=`<div class="cl-top"><button class="cl-a" style="font-weight:900" onclick="GroveClear.fpick(null)">‹ Forms</button>${ed?`<input class="cl-fld" style="font:600 28px 'EB Garamond',serif;border-color:transparent;min-width:280px;flex:1" aria-label="Form name" value="${e(f.n)}" onchange="GroveClear.fset('${id}','n',this.value)">`:`<h1>${e(f.n)}</h1>`}${seg(['Fields','Blank'],fview,'fview')}
      <div class="sp"><select class="cl-fld" aria-label="Show as" onchange="GroveClear.fas(this.value)"><option value="">Show as…</option>${P.map(r=>`<option value="${e(r.id)}" ${r.id===fas?'selected':''}>${e(r.n)}</option>`).join('')}</select><button class="cl-btn" onclick="GroveClear.fprev('${id}')">Preview</button></div></div>`;
    h+=`<div class="cl-fe"><div class="cl-pgs">${Array.from({length:n},(_,p)=>`<div class="cl-pg" data-form="${id}" data-p="${p}"><canvas></canvas>${fview==='Fields'?(f.flds||[]).map((x,i)=>x.p===p?`<div class="cl-pf" data-i="${i}" style="left:${x.x*100}%;top:${x.y*100}%;width:${x.w*100}%;height:${x.h*100}%"><small>${e(flab(x.k))}</small>${(v[x.k]??'')!==''?`<span class="v">${e(v[x.k])}</span>`:`<span class="ph">${e(flab(x.k))}</span>`}${ed?`<span class="rz" data-rz="1"></span><span class="rzb" data-rz="3"></span><span class="rz2" data-rz="2" title="Drag to resize"></span><button class="x" aria-label="Remove field" onclick="GroveClear.fdel('${id}',${i})">×</button>`:''}</div>`:'').join(''):''}</div>`).join('')}</div>`;
    if(ed)h+=`<div class="cl-rail">${GroveForms.FIELDS.map(([g,L])=>`<div><div class="lb">${g}</div>${L.map(([k,l])=>`<button type="button" class="cl-fc ${used.has(k)?'on':''}" onclick="GroveClear.fadd('${id}','${k}')">${e(l)}</button>`).join('')}</div>`).join('')}
      <div><div class="lb">Your Own</div><input class="cl-fld" style="width:100%" aria-label="Your own field" placeholder="Name it and press Return" onkeydown="if(event.key==='Enter'&&this.value.trim()){GroveClear.fadd('${id}','x:'+this.value.trim())}"></div>
      <div><div class="lb">Used For</div><select class="cl-fld" style="width:100%" onchange="GroveClear.fset('${id}','kind',this.value)">${FKIND.map(([k,l])=>`<option value="${k}" ${f.kind===k?'selected':''}>${l}</option>`).join('')}</select>${isNYU()?`<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" class="cl-ck" ${f.nyu?'checked':''} onchange="GroveClear.fset('${id}','nyu',this.checked)"> <b>NYU productions only</b></label>`:''}</div>
      <div><div class="lb">Seal</div><select class="cl-fld" style="width:100%" aria-label="Seal" ${ed?'':'disabled'} onchange="GroveClear.fset('${id}','wm',this.value)">${[['none','None'],['seal','Seal across the page'],['name','Clementine Films in the corner']].map(([k,l])=>`<option value="${k}" ${(f.wm||'none')===k?'selected':''}>${l}</option>`).join('')}</select></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="cl-btn" onclick="GroveClear.freplace('${id}')">Replace file</button><button class="cl-btn" onclick="GroveClear.fremove('${id}',this)">Delete form</button></div></div>`;
    return h+'</div>'}
  // draw the pages and make the fields draggable, after each render
  async function paintForm(){const boxes=document.querySelectorAll('.cl-pg[data-form]');if(!boxes.length)return;const id=boxes[0].dataset.form;const f=get(id);if(!f||!f.file)return;
    for(const b of boxes){const p=+b.dataset.p;const key=id+':'+p+':'+(f.file.n||'')+':'+f.file.u.length;let o=pgCache.get(key);
      if(!o){try{const r=await GroveForms.render(GroveForms.bytesOf(f.file.u),p,1.6);o={c:r.c};pgCache.set(key,o)}catch(x){continue}}
      const cv=b.querySelector('canvas');if(!cv||!b.isConnected)continue;let src=o.c,sx=0,sy=0,sw=src.width,sh=src.height;
      if(f.crop&&p===0){const k=src.width/f.file.W;sx=f.crop[0]*k;sy=f.crop[1]*k;sw=f.crop[2]*k;sh=f.crop[3]*k}
      cv.width=sw;cv.height=sh;cv.getContext('2d').drawImage(src,sx,sy,sw,sh,0,0,sw,sh);
      // with a cropped page the fields keep their place on the whole sheet: shift them to the part shown
      if(f.crop&&p===0)b.querySelectorAll('.cl-pf').forEach(el=>{const x=f.flds[+el.dataset.i];el.style.left=((x.x*f.file.W-f.crop[0])/f.crop[2]*100)+'%';el.style.top=((x.y*f.file.H-f.crop[1])/f.crop[3]*100)+'%';el.style.width=(x.w*f.file.W/f.crop[2]*100)+'%';el.style.height=(x.h*f.file.H/f.crop[3]*100)+'%'})}
    if(!canEdit())return;
    document.querySelectorAll('.cl-pf').forEach(el=>{el.onpointerdown=ev=>{if(ev.target.closest('button'))return;ev.preventDefault();const box=el.parentElement,R=box.getBoundingClientRect();const i=+el.dataset.i;const rz=+(ev.target.dataset.rz||0);const f0=get(id);const x0=f0.flds[i];const p=+box.dataset.p;
        const kx=f0.crop&&p===0?f0.crop[2]/f0.file.W:1,ky=f0.crop&&p===0?f0.crop[3]/f0.file.H:1;const sX=ev.clientX,sY=ev.clientY;let nx=x0.x,ny=x0.y,nw=x0.w,nh=x0.h;
        // listen on the page, not the field: a save coming back can redraw the form mid-drag, and the drag must still land
        const cur=()=>document.querySelector('.cl-pg[data-p="'+p+'"] .cl-pf[data-i="'+i+'"]')||el;const l0=parseFloat(el.style.left),t0=parseFloat(el.style.top);
        const mv=m=>{const dx=(m.clientX-sX)/R.width*kx,dy=(m.clientY-sY)/R.height*ky;const c=cur();if(rz){if(rz!==3){nw=Math.max(0.02,x0.w+dx);c.style.width=(nw/kx*100)+'%'}if(rz!==1){nh=Math.max(0.008,x0.h+dy);c.style.height=(nh/ky*100)+'%'}}else{nx=x0.x+dx;ny=x0.y+dy;c.style.left=(l0+(m.clientX-sX)/R.width*100)+'%';c.style.top=(t0+(m.clientY-sY)/R.height*100)+'%'}};
        const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);const g=get(id);if(!g||!g.flds[i])return;if(nx===x0.x&&ny===x0.y&&nw===x0.w&&nh===x0.h)return;g.flds[i]=Object.assign({},g.flds[i],{x:nx,y:ny,w:nw,h:nh});put('clf',g);saveMine(id);render()};
        document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)}})}
  function fadd(id,k){const f=get(id);if(!f||!canEdit())return;const pg=document.querySelector('.cl-pg');let y=0.3+((f.flds||[]).length%8)*0.07;f.flds=(f.flds||[]).concat([{k,p:0,x:f.crop?(f.crop[0]+f.crop[2]*0.3)/f.file.W:0.3,y:f.crop?(f.crop[1]+f.crop[3]*y)/f.file.H:y,w:(f.crop?f.crop[2]/f.file.W:1)*(k==='init'?0.1:0.3),h:(f.crop?f.crop[3]/f.file.H:1)*(k==='sig'||k==='init'?0.04:0.022)}]);put('clf',f);saveMine(id);fview='Fields';render()}

  // ---------- SAG-AFTRA: a plain record
  const sagOn=()=>{try{const h=H();if(((h.doc&&h.doc.settings)||{}).agreement)return true;const b=h.sens&&h.sens('bb');if(b&&b.setup&&b.setup.ag)return true}catch(x){}return ppl().some(p=>p.kind!=='crew'&&/^SAG-AFTRA Member$/.test(p.union||''))||all('cls').length>0};
  

  // ---------- permits (agreed Dec 11): the record and the paper live here; Locations shows each place's permits.
  //   clp~<id>  n, by (issuer), kind, locs [location names], days, st 1–4, appOn, apprOn, from, to, num, contact, link, note
  //   sens clp~<id> (money): fee, acct (3505 Permits by default)          signed copy: clx~<id> like every paper here
  const PST=['To apply','Applied','Approved','Denied'];
  const ISSUERS=['MOME','NYC Parks','School','Federal agency','State agency','Police','Property owner','Other'];
  const PKINDS=['Permit','Fee waiver','Approval','Other'];
  // what a permit is, in Script Desk's own list (its ids), so a type changed here is that type there
  const PTYPES=[['city','City or County Film Permit'],['state','State or Federal Land'],['parks','Parks Department'],['street','Street, Sidewalk or Lane Closure'],['parking','Parking Permit or No-Parking Signs'],['police','Police or Traffic Control'],['fire','Fire Department'],['drone','Drone or Aviation'],['transit','Transit'],['ports','Ports and Waterways'],
    ['building','Building Management or Board Approval'],['business','Business or Shop Permission'],['neighbors','Neighbor Notification or Sign-Offs'],['school','School Production Approval'],['campus','Campus Location or Facilities Booking']];
  const ptName=k=>(PTYPES.find(x=>x[0]===k)||['',''])[1];const isPt=(n,k)=>!!k&&String(n||'').trim().toLowerCase()===ptName(k).toLowerCase();
  /* A child's work permit (Part 4, Dec 23) is one record, and it lives here on every production. The children come from People, Casting
     and Script Desk (kids). On an NYU production each has a row at once, because the Production Book asks for it and reads this status;
     on any other it is suggested. r.kid = whose it is; r.kn = the child's name as listed. */
  const U=v=>String(v||'').trim().toUpperCase();
  function kids(){const out=[];const seen=new Set();const add=(id,name,who,as,rk)=>{if(seen.has(id))return;seen.add(id);out.push({id,rk,name:U(name),who:who||'',as:U(as||name)})};
    try{Object.keys(CAST).forEach(k=>{const p=GrovePeople.castPP(k);if(p.minor)add(p.id,CAST[k].ch,GrovePeople.nameOf(p))});
      GrovePeople.dpRoles().forEach(r=>{const p=GrovePeople.dpPP(r);if(p.minor)add(p.id,r,p.name)});
      const B=(window.GroveCast?GroveCast.bgConfirmed():[]).filter(c=>c.minor);for(const c of B)add('clr~bg'+c.id.slice(5),c.name||c.role||'Background','',c.role,c.rk);
      for(const r of window.GroveCast&&GroveCast.bgKids?GroveCast.bgKids():[])if(!B.some(c=>c.rk===r.rk))add(r.rk,r.name)}catch(x){}
    return out}
  
  function kidRow(P,k){return P.find(r=>r.kid===k.id)||(k.rk&&P.find(r=>r.kid===k.rk))||P.find(r=>!r.kid&&r.kn&&(r.kn===k.name||r.kn===k.as||r.kn===U(k.who)))||P.find(r=>!r.kid&&!r.kn&&/child work permit|work permit/i.test(r.n||'')&&(r.locs||[]).some(l=>U(l)===k.name||U(l)===U(k.who)))||null}
  function bookKids(out){const K=kids();for(const k of K){const r=kidRow(out,k);if(r){r.kid=k.id;continue}if(!isNYU())continue;
      // what the Production Book held for it before this: To Do, Filled, Submitted
      const b=((((H().get('ssb')||{}).d||{}).it||{})['F5|wk|'+k.id])||{};const g=sdKid(k);
      out.push({id:'clp~wk~'+k.id.replace(/[^A-Za-z0-9]+/g,'_'),n:'Child Work Permit',kind:'Permit',by:'',locs:[k.name],kn:k.name,kid:k.id,st:+b.s===3?3:+b.s>0?2:1,apprOn:+b.s===3?b.d||'':'',at:0,bk:1,...(g?{sdNeed:g.key+'|other'}:{})})}
    return out}
  // Script Desk's list for this child, when it knows of them
  const sdKid=k=>{const o=sdo();return o&&Array.isArray(o.permits)?o.permits.find(g=>/^minor~/.test(g.key)&&[k.name,k.as].includes(U(g.loc)))||null:null};
  const pst=p=>Math.max(1,Math.min(4,+p.st||1));
  /* Script Desk's permits (Dec 16 audit: they never arrived). Its copy (sdsrc) sends, per location, the permits added there
     (status, issuer, dates) and the ones its scenes still suggest. Each shows here as a permit; the first change made here keeps
     a record clp~sd<id> (sdOf) and goes back to Script Desk (GroveSD.out → pm); the newer change wins either way. A suggestion
     added here (sdNeed = location|type) is sent to Script Desk too; "No" here is "No" there (pmNo). */
  const sdo=()=>{try{const h=H();const r=h&&h.get('sdsrc');return (r&&r.d&&r.d.id!=='fd'&&r.d.o)||null}catch(x){return null}};
  const SDST={'Not started':1,'Applied':2,'Approved':3,'Denied':4,'Not needed':0};const STSD=['','Not started','Applied','Approved','Denied'];
  const noK=()=>{const r=get('clpno');return (r&&r.k)||[]};
  /* Each Script Desk type has one home here (Dec 16, Arsh 11:00): permits and approvals → Permits; COI and additional insured →
     Insurance › Certificate requests; location agreement → that location's agreement (Releases › Locations); equipment checkout,
     weapons, stunts / animals / minors and hazardous effects → none (the Production Book's special scenes and Equipment cover them). */
  const PMHOME={city:'p',state:'p',parks:'p',street:'p',parking:'p',police:'p',fire:'p',drone:'p',transit:'p',ports:'p',other:'p',
    building:'a',business:'a',neighbors:'a',school:'a',campus:'a',coi:'i',ai:'i',agreement:'l'};
  const home=t=>PMHOME[t]||'';
  const sdItem=id=>{const o=sdo();if(!o||!Array.isArray(o.permits))return null;for(const g of o.permits)for(const p of g.L||[])if(p.id===id)return {g,p};return null};
  const sdType=r=>r.ty?r.ty:r.sdNeed?String(r.sdNeed).split('|')[1]:r.sdOf?((sdItem(r.sdOf)||{}).p||{}).type||'':'';
  const inPermits=r=>{const t=sdType(r);return !t||['p','a'].includes(home(t))};
  /* records made by the 08:50 build (every Script Desk type in Permits) move to their homes once: certificates → Insurance,
     approvals get kind Approval, agreements and the left-out types leave Permits (Script Desk keeps its own) */
  let migOn=false;
  function mig(){if(migOn||!canEdit())return;const h=H();if(!h)return;const R=all('clp');if(!R.some(r=>(r.sdNeed||r.sdOf||r.kind==='Insurance certificate')))return;migOn=true;
    try{const PI={1:1,2:2,3:4,4:1};for(const r of R){const t=sdType(r);
      if(t&&home(t)==='a'&&r.kind!=='Approval'){const d=Object.assign({},r,{kind:'Approval'});delete d.id;h.put(r.id,{t:'clp',ar:'clear',w:['clear'],d});continue}
      const toCert=t?home(t)==='i':(!r.sd&&!r.sdOf&&r.kind==='Insurance certificate');
      if(toCert){const it=r.sdOf?sdItem(r.sdOf):null;const d={ven:r.by||(r.locs||[])[0]||(it?it.g.loc:''),what:t==='ai'?'Additional insured':t==='coi'?'COI':(r.n||''),ai:t==='ai'?((r.locs||[])[0]||(it?it.g.loc:'')):'',due:r.to||'',st:PI[+r.st||1]||1,at:r.at||Date.now()};
        if(r.sdOf){d.sdOf=r.sdOf;d.ged=r.ged||Date.now()}if(r.sdNeed){d.sdNeed=r.sdNeed;d.ged=r.ged||Date.now()}
        h.put(r.sdOf?'cli~sd'+r.sdOf:'cli~'+r.id.slice(4),{t:'cli',ar:'clear',w:['clear'],d});h.remove(r.id);continue}
      if(t&&!['p','a'].includes(home(t)))h.remove(r.id)}}catch(x){}migOn=false}
  // rec 90: an old permit of the kind "Insurance certificate" is a certificate, listed by Insurance (it moves there when an editor opens
  // Permits or Insurance); Permits never counts it as a permit
  const isOldCert=r=>!sdType(r)&&!r.sd&&!r.sdOf&&r.kind==='Insurance certificate';
  const oldCert=r=>({id:r.id,old:1,ven:r.by||(r.locs||[])[0]||'',what:r.n||'',ai:'',due:r.to||'',st:{1:1,2:2,3:4,4:1}[+r.st||1]||1,at:r.at||0});
  function permits(){const R=all('clp').filter(inPermits).filter(r=>!isOldCert(r));const out=R.filter(r=>!r.sdOf);const o=sdo();for(const r of out)if(/^minor~/.test(String(r.sdNeed||''))&&!r.kn){const g=o&&(o.permits||[]).find(x=>x.key===r.sdNeed.split('|')[0]);r.kn=U(g?g.loc:(r.locs||[])[0])}
    if(!o||!Array.isArray(o.permits))return bookKids(out);
    for(const g of o.permits)for(const p of g.L||[]){if(!['p','a'].includes(home(p.type)))continue;const isK=/^minor~/.test(g.key);const need=out.find(r=>r.sdId===p.id)||out.find(r=>r.sdNeed&&!r.sdId&&(r.ty!=null?r.sdNeed.split('|')[0]+'|'+(r.ty||'other'):r.sdNeed)===g.key+'|'+p.type)||(isK?out.find(r=>r.kid&&!r.sdNeed&&!r.sdId&&(r.kn||U((r.locs||[])[0]))===U(g.loc)):null);
      if(need){need.sdId=p.id;if(isK)need.kn=U(g.loc);else if(need.ty===undefined)need.ty=p.type==='other'?'':p.type;if((p.ed||0)>(need.ged||0)){need.st=SDST[p.status]||need.st;if(p.type!=='other'&&!isK)need.ty=p.type;['by','from','to','contact','note'].forEach(k=>{if(p[k])need[k]=p[k]})}continue}
      const rec=R.find(r=>r.sdOf===p.id);if(SDST[p.status]===0&&!(rec&&(rec.ged||0)>(p.ed||0)))continue;
      const base={id:'clp~sd'+p.id,sd:p.id,ty:isK||p.type==='other'?'':p.type,...(isK?{kn:U(g.loc)}:{}),n:p.name,by:p.by||'',kind:home(p.type)==='a'?'Approval':'Permit',locs:[g.loc],st:SDST[p.status]||1,from:p.from||'',to:p.to||'',contact:p.contact||'',note:p.note||'',at:0};
      out.push(rec&&(rec.ged||0)>(p.ed||0)?Object.assign(base,rec,{id:base.id,sd:p.id}):base)}
    return bookKids(out)}
  function sdNeeds(h0){h0=h0||'pa';const o=sdo()||{permits:[]};if(!Array.isArray(o.permits))o.permits=[];const no=new Set(noK());const nyu=isNYU(),KS=h0.includes('p')?kids():[],KP=KS.length?permits():[];const have=all('clp').concat(all('cli')).filter(r=>r.sdNeed).map(r=>r.sdNeed);
    const out=[];for(const g of o.permits)for(const n of g.need||[]){const k=g.key+'|'+n.type;if(!home(n.type)||!h0.includes(home(n.type))||no.has(k)||have.includes(k))continue;if(/^minor~/.test(g.key)&&(nyu||KP.some(r=>r.kn===U(g.loc)||KS.some(q=>q.id===r.kid&&[q.name,q.as].includes(U(g.loc))))))continue;out.push({k,loc:g.loc,key:g.key,type:n.type,n:n.name})}
    // a child marked only here (People, Casting)
    if(!nyu)for(const q of KS){const k='kid~'+q.id+'|other';if(no.has(k)||kidRow(KP,q)||sdKid(q))continue;out.push({k,loc:q.name,key:'kid~'+q.id,type:'other',n:'Child Work Permit',kid:q.id})}
    return out}
  const pIn=p=>[p.kid?(k=>k&&k.who&&U(k.who)!==k.name?k.name+' · '+k.who:'')(kids().find(k=>k.id===p.kid))||(p.locs||[]).join(' · '):(p.locs||[]).join(' · '),p.days?'Days '+p.days:''].filter(Boolean).join(' · ');
  const pValid=p=>p.from||p.to?[md(p.from),md(p.to)].filter(Boolean).join(' – '):'';
  let psel=null,pq='';
  // the certificates, read from Insurance; a click opens the one there
  function certGrp(){const C=certs().filter(x=>!pq||JSON.stringify([x.ven,x.what,x.ai]).toLowerCase().includes(pq.toLowerCase()));if(!C.length)return '';
    return grp('p:coi','Insurance Certificates',String(C.length),tbl([0,190,190,110,130],['Certificate','Vendor','Additional insured','Due','Status'],C.map(x=>`<tr class="r" onclick="GroveClear.open('Insurance','${e(x.id)}')"><td><b>${e(x.what||'Certificate')}</b></td><td>${e(x.ven||'')}</td><td>${e(x.ai||'')}</td><td>${e(md(x.due))}</td><td><span class="cl-sc s${(+x.st||1)===4?3:(+x.st||1)===1?1:2}">${IST[(+x.st||1)-1]}</span></td></tr>`).join('')),`<button class="cl-a" onclick="GroveShell.tool('clear','Insurance')">Insurance</button>`,true)}
  function permitsHTML(){const P=permits(),ed=canEdit();
    let h=`<div class="cl-top"><h1>Permits</h1><div class="sp"><input type="search" placeholder="Search" aria-label="Search permits" value="${e(pq)}" oninput="GroveClear.psearch(this.value)">${ed?`<button class="cl-btn o" onclick="GroveClear.padd()">+ Permit</button>`:''}</div></div>`;
    if(!P.length){const NS=sdNeeds();return h+`<div class="cl-empty">${ed?'<button class="cl-btn o" onclick="GroveClear.padd()">Add the first permit</button>':'No permits yet.'}</div>`+(NS.length?grp('p:sdneed','Suggested',String(NS.length),`<div class="cl-sug">${NS.map(n=>`<div class="cl-sr"><span><b>${e(n.n)}</b> · ${e(n.loc)}</span>${ed?`<button class="cl-btn s o" onclick="GroveClear.pneed(${e(JSON.stringify(n.k))},1)">Add</button><button class="cl-btn s" onclick="GroveClear.pneed(${e(JSON.stringify(n.k))},0)">No</button>`:''}</div>`).join('')}</div>`,'',false):'')+certGrp()}
    const cnt=x=>P.filter(p=>pst(p)===x).length;
    h+=`<div class="cl-sum"><span><b>${P.length}</b>permit${P.length===1?'':'s'}</span><span><b>${cnt(3)}</b>approved</span><span><b>${cnt(2)}</b>applied</span><span><b>${cnt(1)}</b>to apply</span>${cnt(4)?`<span><b>${cnt(4)}</b>denied</span>`:''}</div>`;
    const show=p=>!pq||JSON.stringify([p.n,p.by,p.kind,p.locs,p.num]).toLowerCase().includes(pq.toLowerCase());
    const W=[0,110,190,100,110,70],HD=['Permit','Issued by','Covers','Status','Valid','Paper'];
    const sc4=n=>`<span class="cl-sc s${n===4?1:n===3?3:n===2?2:1}">${PST[n-1]}</span>`;
    const row=p=>`<tr class="r ${psel===p.id?'on':''}" onclick="GroveClear.ppick('${p.id}')"><td><b>${e(p.n||'Untitled')}</b></td><td>${e(p.by||'')}</td><td>${e(pIn(p))}</td><td>${sc4(pst(p))}</td><td>${e(pValid(p))}</td><td>${fileBtn(p)}</td></tr>`;
    for(const k of PKINDS){const R=P.filter(p=>(PKINDS.includes(p.kind||'Permit')?p.kind||'Permit':'Other')===k).filter(show);if(!R.length)continue;h+=grp('p:'+k,k==='Permit'?'Permits':k==='Fee waiver'?'Fee waivers':k==='Approval'?'Approvals':'Other',String(R.length),tbl(W,HD,R.map(row).join('')),'',true)}
    h+=certGrp();
    const NS=sdNeeds();if(NS.length)h+=grp('p:sdneed','Suggested',String(NS.length),`<div class="cl-sug">${NS.map(n=>`<div class="cl-sr"><span><b>${e(n.n)}</b> · ${e(n.loc)}</span>${ed?`<button class="cl-btn s o" onclick="GroveClear.pneed(${e(JSON.stringify(n.k))},1)">Add</button><button class="cl-btn s" onclick="GroveClear.pneed(${e(JSON.stringify(n.k))},0)">No</button>`:''}</div>`).join('')}</div>`,'',false);
    return h}
  function permitPanel(id){const p=permits().find(x=>x.id===id)||get(id);if(!p)return '';const ed=canEdit(),dis=ed?'':'disabled',s=pst(p),m=mny(id),mon=seeMoney(),em=editMoney(),h=H();const file=h&&h.get('clx~'+id.slice(4));
    const F=(l,k,o)=>`<label${o&&o.full?' class="full"':''}><span>${l}</span><input ${o&&o.type?`type="${o.type}"`:''} value="${e(p[k]??'')}" ${dis} onchange="GroveClear.pset('${id}','${k}',this.value)"></label>`;
    const Sel=(l,k,opts)=>`<label><span>${l}</span><select ${dis} onchange="GroveClear.pset('${id}','${k}',this.value)">${(opts.includes(p[k]||'')?opts:[p[k]].concat(opts)).map(x=>`<option ${(p[k]||'')===x?'selected':''}>${e(x)}</option>`).join('')}</select></label>`;
    const L=typeof LOCS==='undefined'?[]:Object.keys(LOCS).filter(n=>(LOCS[n]||{}).stage!=='Dropped');
    return `<div class="clp"><div class="hd"><input class="nm" aria-label="Permit" value="${e(p.n||'')}" ${dis} onchange="GroveClear.pset('${id}','n',this.value)"><button class="cl-btn" aria-label="Close" onclick="GroveClear.ppick(null)">✕</button></div>
      <div class="steps">${PST.map((w,i)=>`<button type="button" class="${s===i+1?(i===3?'no':'on'):(i<s&&s<4?'past':'')}" ${dis} onclick="GroveClear.pset('${id}','st',${i+1})">${w}</button>`).join('')}</div>
      <div class="g2">${p.kn||p.kid?'':`<label class="full"><span>Type</span><select ${dis} onchange="GroveClear.pset('${id}','ty',this.value)"><option value="">Other</option>${PTYPES.map(([k,n])=>`<option value="${k}" ${p.ty===k?'selected':''}>${e(n)}</option>`).join('')}</select></label>`}<label><span>Issued by</span><input list="clIss" value="${e(p.by||'')}" ${dis} onchange="GroveClear.pset('${id}','by',this.value.trim())"><datalist id="clIss">${ISSUERS.map(x=>`<option value="${e(x)}">`).join('')}</datalist></label>${Sel('Kind','kind',PKINDS)}${F('Permit number','num')}${F('Contact','contact')}</div>
      <details open><summary>Covers</summary>${p.kn||p.kid?`<div><b>${e(pIn(Object.assign({},p,{days:''})))}</b></div>`:''}<div class="cl-locs" ${p.kn||p.kid?'hidden':''}>${L.map(n=>`<label class="cl-lk"><input type="checkbox" ${dis} ${(p.locs||[]).includes(n)?'checked':''} onchange="GroveClear.ploc('${id}',${e(JSON.stringify(n))},this.checked)"> ${e(n)}</label>`).join('')||'No locations yet.'}</div><div class="g2" style="margin-top:10px">${F('Days','days')}</div></details>
      <details open><summary>Dates</summary><div class="g2">${F('Applied','appOn',{type:'date'})}${F('Approved','apprOn',{type:'date'})}${F('Valid from','from',{type:'date'})}${F('Valid to','to',{type:'date'})}</div></details>
      <details open><summary>Paper</summary><div class="g2">${file?`<div class="full cl-file"><b>${e((file.d||{}).n||'File')}</b><button class="cl-a" onclick="GroveClear.viewFile('clx~${id.slice(4)}')">Open${window.GROVE_AR||''}</button>${ed?`<button class="cl-a" onclick="GroveClear.dropFile('${id}')">Remove</button>`:''}</div>`
        :ed?`<div class="full cl-drop" ondragover="event.preventDefault();this.classList.add('dr')" ondragleave="this.classList.remove('dr')" ondrop="event.preventDefault();this.classList.remove('dr');GroveClear.take('${id}',event.dataTransfer.files[0])" onclick="GroveClear.upload('${id}')">${busy[id]?'Adding…':'Drop the permit here, or choose a file'}</div>`:''}${F('Or a link to it','link',{full:1})}</div></details>
      ${mon?`<details ${num(m.fee)!=null?'open':''}><summary>Money</summary><div class="g2"><label><span>Fee</span><input class="n" value="${num(m.fee)==null?'':money(num(m.fee))}" ${em?'':'disabled'} onchange="GroveClear.cm('${id}','fee',this.value)"></label><label><span>Account</span>${acctSel(id,m.acct||'3505',em)}</label>${m.bud?`<div class="full"><button class="cl-a" onclick="GroveShell.tool('budget')">Budget line</button></div>`:''}</div></details>`:''}
      <details ${p.note?'open':''}><summary>Notes</summary><textarea rows="3" ${dis} onchange="GroveClear.pset('${id}','note',this.value)">${e(p.note||'')}</textarea></details>
      ${ed&&!p.sd&&!p.sdOf&&!p.bk?`<div><button class="cl-btn s" onclick="GroveClear.pdel('${id}',this)">Delete</button></div>`:''}</div>`}
  // permit fees wait in the budget's Incoming like license fees (3505 Permits unless she picks another account)
  const psig=(p,m)=>[m.acct||'3505',p.n,pst(p)===4?0:(num(m.fee)??'')].join('|');
  function pincFacts(){if(!seeMoney())return [];const out=[];for(const p of permits()){const m=mny(p.id);if(num(m.fee)==null&&!m.bud)continue;const s=psig(p,m);if(s===m.bud||s===m.den)continue;out.push({p,m,s})}return out}
  function pincRows(ed){return pincFacts().map(({p,m})=>{const a=m.acct||'3505';const now=pst(p)===4?money(0):money(num(m.fee)||0);const was=m.bud?(x=>money(+x[2]||0))(m.bud.split('|')):'—';
    return `<tr><td style="font-weight:900">Permits</td><td>${e(p.n)}${p.by?' · '+e(p.by):''}</td><td>${e(GroveBB.acctText(a)||a)}</td><td>${was} → <b>${now}</b></td><td style="text-align:right;white-space:nowrap">${ed?`<button class="bb-btn s o" onclick="GroveClear.incAcc('${p.id}')">Accept</button> <button class="bb-btn s" onclick="GroveClear.incDeny('${p.id}')">Deny</button> `:''}<button class="bb-btn s" onclick="GroveShell.tool('clear','Permits');GroveClear.ppick('${p.id}')">Review</button></td></tr>`}).join('')}

  // ---------- pages
  // ---------- Insurance: the production's own policies and certificate requests for vendors. Tracks who needs what by
  //   when; never says what a rule requires.   cfg.ins {school, pol:{k:{on, carrier, no, from, to, lim, note}}}
  //   cli~<id> a certificate request {ven, what, ai, due, st 1–4, note}
  const POLS=[['gl','General liability'],['eq','Equipment'],['auto','Hired / non-owned auto'],['wc','Workers’ comp']];
  const IST=['Needed','Requested','Received','Sent to vendor'];
  const insCfg=()=>{const c=cfg();const I=Object.assign({school:isNYU(),pol:{}},c.ins||{});
    // CR55: workers' comp carried by the payroll company (Budget & Books › Setup › Charges)
    const h=H(),p=((h&&h.get('payco'))||{}).d;if(p&&p.n&&p.wc)I.pol=Object.assign({},I.pol,{wc:Object.assign({},I.pol.wc||{},{on:true,sc:false,carrier:p.n,pay:1})});return I};
  // Script Desk's COI / additional insured items as certificate requests (holder = its location); a change here keeps cli~sd<id>
  const ISD={'Not started':1,'Applied':2,'Approved':4,'Denied':1},SDI=['','Not started','Applied','Applied','Approved'];
  // Certificates have one home, here (Dec 15, "1.8 homes"). The Production Book asks for one per location or vendor that needs it
  // (cli~bk<form>~<name> until it is touched); its Marsh and CSI rows show and set this status.
  const same=(a,b)=>String(a||'').trim().toLowerCase()===String(b||'').trim().toLowerCase();
  let cerC=[],cerT=0;const isCSI=r=>/\bcsi\b/i.test(r.what||'');
  const certOf=(R,n,csi)=>R.find(r=>(same(r.ven,n)||same(r.ai,n))&&isCSI(r)===!!csi)||null;
  function bookCerts(out){let L=[];try{L=isNYU()&&window.GrovePB&&GrovePB.coiNeeds?GrovePB.coiNeeds():[]}catch(e){}
    for(const q of L)if(!certOf(out,q.n,q.csi)){const id='cli~bk'+(q.csi?'c':'m')+'~'+q.n.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,40);const was=H()&&H().get(id);if(was&&was.x)continue;out.push({id,ven:q.n,what:q.csi?'CSI COI':'Marsh COI',ai:q.loc?q.n:'',due:q.due||'',st:q.sent?2:1,at:0,bk:1})}
    return out}
  function certs(){const R=all('cli');const out=R.filter(r=>!r.sdOf).concat(all('clp').filter(isOldCert).map(oldCert));const o=sdo();if(!o||!Array.isArray(o.permits))return bookCerts(out);
    for(const g of o.permits)for(const p of g.L||[]){if(home(p.type)!=='i')continue;const need=out.find(r=>r.sdNeed===g.key+'|'+p.type);
      if(need){need.sdId=p.id;if((p.ed||0)>(need.ged||0))need.st=ISD[p.status]||need.st;continue}
      const rec=R.find(r=>r.sdOf===p.id);if(p.status==='Not needed'&&!(rec&&(rec.ged||0)>(p.ed||0)))continue;
      const base={id:'cli~sd'+p.id,sd:p.id,ven:p.by||g.loc,what:p.type==='ai'?'Additional insured':'COI',ai:p.type==='ai'?g.loc:'',due:p.to||'',st:ISD[p.status]||1,at:0};
      out.push(rec&&(rec.ged||0)>(p.ed||0)?Object.assign(base,rec,{id:base.id,sd:p.id}):base)}
    return out}
  // the Budget's vendor list, plus whoever a rental comes from
  function venList(){let V=[];try{V=GroveBBX.vendorList()}catch(e){}const s=new Map(V.map(v=>[v.toLowerCase(),v]));for(const n of all('nd'))if(n.src==='rent'&&n.from){const v=String(n.from).trim();if(v&&!s.has(v.toLowerCase()))s.set(v.toLowerCase(),v)}return [...s.values()].sort((a,b)=>a.localeCompare(b))}
  const coiOpen=()=>certs().filter(x=>(+x.st||1)<4);
  function insHTML(){const I=insCfg(),ed=canEdit(),dis=ed?'':'disabled';const R=certs();const sch=!!I.school;
    let h=`<div class="cl-top"><h1>Insurance</h1><div class="sp">${isNYU()||I.school?`<label style="display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" class="cl-ck" ${sch?'checked':''} ${dis} onchange="GroveClear.ins('school','',this.checked)"> School production${isNYU()?' · NYU':''}</label>`:''}${ed?`<button class="cl-btn o" onclick="GroveClear.coiAdd()">+ Certificate request</button>`:''}</div></div>`;
    const card=([k,l])=>{const P=Object.assign({on:false},(I.pol||{})[k]||{});const sc=sch&&(k==='eq'?P.sc===true:P.sc!==false);const F=(lab,f,o)=>`<label style="display:flex;flex-direction:column;gap:3px"><span class="lbx">${lab}</span><input class="cl-fld" style="width:100%;min-width:0" aria-label="${lab}" ${o&&o.type?`type="${o.type}"`:''} value="${e(P[f]||'')}" ${P.pay&&f==='carrier'?'disabled':dis} onchange="GroveClear.ins('${k}','${f}',this.value)"></label>`;
      return `<div class="cl-g" style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;min-width:260px;flex:1"><div style="display:flex;align-items:center;gap:10px"><b style="font:600 19px 'EB Garamond',serif">${l}</b><label style="margin-left:auto;display:flex;gap:6px;align-items:center;font-weight:700"><input type="checkbox" class="cl-ck" ${P.on?'checked':''} ${P.pay?'disabled':dis} onchange="GroveClear.ins('${k}','on',this.checked)"> Carried</label></div>
        ${P.on?`${sch&&!P.pay?`<label style="display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" class="cl-ck" ${sc?'checked':''} ${dis} onchange="GroveClear.ins('${k}','sc',this.checked)"> School covers it</label>`:''}
          ${sc?'':`<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px">${F('Carrier','carrier')}${F('Policy number','no')}${F('From','from',{type:'date'})}${F('To','to',{type:'date'})}${F('Limit','lim')}</div>`}`:''}</div>`};
    h+=grp('i:pol','Our policies',String(POLS.filter(([k])=>((I.pol||{})[k]||{}).on).length)+' carried',`<div style="display:flex;gap:12px;flex-wrap:wrap;padding:4px 16px 16px">${POLS.map(card).join('')}</div>`,'',true);
    const vens=venList();
    const seg=x=>`<div class="steps" style="margin:0">${IST.map((w,i)=>`<button type="button" class="${(+x.st||1)===i+1?(i===3?'r3':i===0?'r1':'r2'):''}" ${dis} onclick="GroveClear.coiSet('${x.id}','st',${i+1})">${w}</button>`).join('')}</div>`;
    const inp=(x,f,ph,o)=>`<input class="cl-fld" style="width:100%" aria-label="${ph}" ${o&&o.type?`type="${o.type}"`:''} ${o&&o.list?`list="${o.list}"`:''} value="${e(x[f]||'')}" placeholder="${ph}" ${dis} onchange="GroveClear.coiSet('${x.id}','${f}',this.value)">`;
    const late=x=>(+x.st||1)<4&&x.due&&x.due<today();
    h+=grp('i:coi','Certificate requests',`${coiOpen().length} open`,R.length?`<datalist id="clVen">${vens.map(v=>`<option value="${e(v)}">`).join('')}</datalist>`+tbl([170,170,190,130,0,40],['Vendor','For','Additional insured','Due','Status',''],R.map(x=>`<tr data-coi="${e(x.id)}"><td>${inp(x,'ven','Vendor',{list:'clVen'})}</td><td>${inp(x,'what','e.g. Camera package')}</td><td>${inp(x,'ai','Name on the certificate')}</td><td class="${late(x)?'cl-late':''}">${inp(x,'due','Due',{type:'date'})}</td><td>${seg(x)}</td><td class="act">${ed&&!x.sd&&!x.sdOf&&!x.bk?`<button class="cl-a" aria-label="Remove" onclick="GroveClear.coiDel('${x.id}',this)">✕</button>`:''}</td></tr>`).join(''))
      :`<div style="padding:4px 16px 16px">${ed?`No certificates yet. <button class="cl-a" onclick="GroveClear.coiAdd()">+ Certificate request</button>`:'No certificate requests.'}</div>`,'',true);
    const NS=sdNeeds('i');if(NS.length)h+=grp('i:sdneed','Suggested',String(NS.length),`<div class="cl-sug">${NS.map(n=>`<div class="cl-sr"><span><b>${e(n.n)}</b> · ${e(n.loc)}</span>${ed?`<button class="cl-btn s o" onclick="GroveClear.pneed(${e(JSON.stringify(n.k))},1)">Add</button><button class="cl-btn s" onclick="GroveClear.pneed(${e(JSON.stringify(n.k))},0)">No</button>`:''}</div>`).join('')}</div>`,'',false);
    return h}
  const PAGES={'Production Book':()=>window.GroveSpecial?GroveSpecial.html():'','Safety / Hazards':()=>window.GroveSpecial?GroveSpecial.html():'','Releases':releasesHTML,'Clearances':clearHTML,'Placements':()=>window.GrovePlace?GrovePlace.html():'','Music':()=>window.GroveMusic?GroveMusic.html():'','Permits':permitsHTML,'Insurance':insHTML,'Forms':formsHTML};
  let sgAsk=false;
  {const _r=render;render=function(){
    // a redraw (a save coming back, a teammate's change) must not take the words being typed, the cursor or the open menu.
    // Read before _r(): the redraws wrapped inside it empty the page first.
    const M0=document.getElementById('main');const ed0=M0&&M0.querySelector('#clEd');let edK=null;if(ed0&&(ed0.contains(document.activeElement)||document.activeElement===ed0||(()=>{const f=get(ed0.dataset.form);return !!(f&&f.doc&&f.doc.rich)&&JSON.stringify(edParse(ed0))===JSON.stringify(f.doc.rich)})())){const sl=window.getSelection();edK={n:ed0,id:ed0.dataset.form,r:sl&&sl.rangeCount&&ed0.contains(sl.anchorNode)?(x=>({sc:x.startContainer,so:x.startOffset,ec:x.endContainer,eo:x.endOffset}))(sl.getRangeAt(0)):null,a:document.activeElement}}
    const keep=M0?[...M0.querySelectorAll('[data-keep]')].map(el=>({k:el.dataset.keep,v:el.value,a:el.selectionStart,b:el.selectionEnd,f:document.activeElement===el,s:el.scrollTop,t:el.dataset.t})):[];const insOpen=!!(M0&&M0.querySelector('#clIns .cl-insm:not([hidden])'));const sure=M0?[...M0.querySelectorAll('button[data-sure]')].map(b=>[b.getAttribute('onclick'),b.textContent]):[];
    _r();{const wr=document.querySelector('.wrap');if(wr){wr.classList.remove('mu-on');wr.classList.toggle('cl-on',typeof PROD!=='undefined'&&!!PROD&&GroveBoard.tool()==='clear')}}if(typeof PROD==='undefined'||!PROD||GroveBoard.tool()!=='clear')return;if(page==='Permits'||page==='Insurance')mig();const fn=PAGES[page];if(!fn)return;addCss();const h0=H();
    if(h0&&h0.sensCan('money','v')&&!h0._sensOn.money){h0.sensLoad('money').then(()=>render())}
    if(h0&&h0.sensCan('contact','v')&&!h0._sensOn.contact){h0.sensLoad('contact').then(()=>render())}
    if(GS()&&!GS().loaded()&&myId()&&!sgAsk){sgAsk=true;GS().load().then(()=>{sgAsk=false;if(GS().loaded())render()})}
    main.innerHTML=`<div class="cl">${fn()}</div>`;
    for(const o of keep){const el=[...main.querySelectorAll('[data-keep]')].find(x=>x.dataset.keep===o.k);if(!el)continue;if(o.t)el.dataset.t=o.t;if(o.f){if(el.value!==o.v)el.value=o.v;el.focus();try{el.selectionStart=o.a;el.selectionEnd=o.b}catch(x){}}el.scrollTop=o.s}
    if(edK){const nw=main.querySelector('#clEd');if(nw&&nw.dataset.form===edK.id){nw.replaceWith(edK.n);try{edK.a.focus();if(edK.r){const r=document.createRange();r.setStart(edK.r.sc,edK.r.so);r.setEnd(edK.r.ec,edK.r.eo);const sl=window.getSelection();sl.removeAllRanges();sl.addRange(r);edRange={startContainer:r.startContainer,so:r.startOffset,ec:r.endContainer,eo:r.endOffset}}}catch(x){}}}
    if(insOpen){const m=main.querySelector('#clIns .cl-insm');if(m)m.hidden=false}
    // a "click again" button that was already clicked once stays that way
    for(const [oc,tx] of sure){const b=[...main.querySelectorAll('button[onclick]')].find(x=>x.getAttribute('onclick')===oc);if(b){b.dataset.sure=1;b.textContent=tx}}
    const pp=document.getElementById('pp');let ph='';
    if((page==='Releases'||page==='Production Book')&&rsel)ph=relPanel(rsel);else if(page==='Clearances'&&csel)ph=clearPanel(csel);else if(page==='Permits'&&psel){ph=permitPanel(psel);if(!ph)psel=null}else if(page==='Music'&&window.GroveMusic)ph=GroveMusic.panel();else if(page==='Placements'&&window.GrovePlace)ph=GrovePlace.panel();
    if(ph){panel.classList.add('open');pp.innerHTML=ph}else{panel.classList.remove('open');pp.innerHTML=''}
    if(page==='Forms'&&fsel)paintForm();if(page==='Forms'&&mine===null)loadMine()}}

  if(window.GroveGo&&GroveGo.view)GroveGo.view('clear','clear',()=>({rf,cf,rsel,csel,fsel,fview,fday,fTab,psel}),o=>{({rf=rf,cf=cf,rsel=rsel,csel=csel,fsel=fsel,fview=fview,fday=fday,fTab=fTab,psel=psel}=o)});
  // Production Timeline (HB25): the certificates still to come by their due date, and the first day of each permit
  const tlItems=h=>{if(!h.canSee('clear'))return [];const out=[];
    for(const x of certs())if(x.due&&!/^cli~bk/.test(x.id)/* the Production Book lists its own requests */)out.push({id:'x:coi:'+x.id,name:`Certificate Due · ${[x.ven,x.what].filter(Boolean).join(' · ')||'Certificate'}`,d:x.due,stage:'pre',done:(+x.st||1)>=3,src:'Clearances & Releases',go:`GroveClear.open('Insurance','${e(x.id)}')`});
    for(const p of permits())if(p.from&&pst(p)!==4)out.push({id:'x:per:'+p.id,name:`Permit Starts · ${p.n||(p.locs||[])[0]||'Permit'}`,d:p.from,d2:p.to&&p.to>p.from?p.to:null,stage:'phys',done:pst(p)===3,src:'Clearances & Releases',go:`GroveClear.open('Permits','${e(p.id)}')`});
    return out};
  GroveLoad.after('grove-timeline.js',()=>GroveTL.provide(tlItems));
  window.GroveClear={
    _k:{relRows,allRows,relFile,inBook,rst,rsel:()=>rsel,daysTxt,sc,fileBtn,H,e,nid,today,md,long,money,num,isoOf,get,put,all,canEdit,seeMoney,editMoney,mny,cfg,putCfg,ppl,cScenes,cDays,cst,cutSD,needed,grp,tbl,seg,isNYU,sdFlags,title,fileName,busy,open,whoLong,addCss},
    relCount(G){return relCount(G)},dayNeeds,relGrid,until,sdAdopt,
    valsOf(id){const r=allRows().find(x=>x.id===id);return r?valsFor(r):null},
    wrapFacts(){return relRows().filter(r=>!r.nn&&!r.gone&&!r.cov&&rst(r)<3).map(r=>({id:r.id||'',g:r.g,n:r.n||'',as:r.as||'',st:rst(r),count:r.count||1,days:r.days||[]}))},
    sagFor(pid){return all('cls').filter(x=>x.who===pid).map(x=>({id:x.id,n:x.n||'',st:Math.max(1,+x.st||1)}))},sagOn(){return sagOn()},
    addCss,tog(k,on){open.set(k,!!on)},pageOn(p){return p==='Production Book'?isNYU():p==='Safety / Hazards'?!isNYU():p==='Placements'?all('clc').some(c=>c.pl):p!=='SAG-AFTRA'},
    ins(k,f,v){if(!canEdit())return;const c=cfg();const I=Object.assign({school:isNYU(),pol:{}},c.ins||{});if(k==='wc'&&f==='carrier'&&insCfg().pol.wc&&insCfg().pol.wc.pay)return;if(k==='school')I.school=!!v;else{I.pol=Object.assign({},I.pol);I.pol[k]=Object.assign({},I.pol[k]||{});I.pol[k][f]=f==='on'||f==='sc'?!!v:String(v||'').trim()}c.ins=I;putCfg(c);render()},
    coiAdd(ven){if(!canEdit())return;const id='cli~'+nid();put('cli',{id,ven:ven||'',what:'',ai:'',due:'',st:1,at:Date.now()});open.set('i:coi',true);render();setTimeout(()=>{const L=[...document.querySelectorAll('input[aria-label=Vendor]')].filter(i=>!i.value);if(L[0])L[0].focus()},40)},
    // for the Production Book: this location's or vendor's certificate, and its status set from there
    coiFor(n,csi){if(!cerT||Date.now()-cerT>250){cerC=certs();cerT=Date.now()}const c=certOf(cerC,n,csi);return c?{id:c.id,bk:!!c.bk,st:+c.st||1,w:IST[(+c.st||1)-1]}:null},coiHas:n=>all('cli').some(r=>same(r.ven,n)||same(r.ai,n)),
    coiSet(id,k,v){let x=get(id);if(!x||!canEdit())return;if(id.startsWith('clp~')){const o=certs().find(c=>c.id===id);if(!o)return;x=Object.assign({},o);delete x.old;H().remove(id);id='cli~'+id.slice(4);x.id=id}delete x.bk;cerT=0;x[k]=k==='st'?+v:String(v||'').trim();if(x.sd){x.sdOf=x.sd;delete x.sd}x.ged=Date.now();put('cli',Object.assign({},x,{id}));render();if(window.GroveSD&&GroveSD.out)setTimeout(GroveSD.out,300)},
    coiDel(id,btn){if(!canEdit())return;if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove?';return}H().remove(id);render()},
    // a rental from this vendor whose certificate isn't sent yet (Production & Set Needs shows a small amber COI)
    coiPending(ven){const v=String(ven||'').trim().toLowerCase();if(!v)return false;return coiOpen().some(x=>String(x.ven||'').trim().toLowerCase()===v)},
    lterm(id,k,v){if(!canEdit())return;const cur=get(id)||{id,st:1,at:Date.now()};cur.kind='loc';const T=Object.assign({},cur.terms||{});if(k==='rw'){const n=parseInt(v,10);if(isNaN(n))delete T.rw;else T.rw=Math.max(0,n)}else if(k==='sn'||k==='sr')T[k]=String(v||'').trim();else T[k]=!!v;cur.terms=T;put('clr',cur);render()},
    rf(v){rf=v;render()},rsearch(v){rq=v;GroveKeep.calm('.cl-top input[type=search]',render)},
    rpick(id){rsel=id;render()},
    // a location's release, for the tools that only show it (Locations): what it says and the way to its home
    locRel(n){const id='clr~loc~'+encodeURIComponent(n).replace(/\./g,'%2E');const r=allRows().find(x=>x.id===id);const o=(typeof LOCS!=='undefined'&&LOCS[n])||{};
      const st=r?rst(r):(o.rel==='Signed'?3:o.rel==='Sent'?2:1);const c=get(id)||{};const dt=st===3?(c.so||o.relAt):st===2?(c.on||o.relAt):'';
      const txt=[RST[st-1]||'',dt?md(dt):''].filter(Boolean).join(' · ');
      const book=r&&inBook(r);return {txt,dest:book?{t:'clear',p:'Production Book',f:'tr|'+n,title:'Location release · Production Book'}:{t:'clear',p:'Releases',f:'.clp .steps button',o:{run:['GroveClear.rpick',id]},title:'Location release · Clearances'}}},rset,rf2,rpdf,rsign,runsign,take,upload,viewFile,
    // a background person's release, for Skins: 0 not needed, 1 not sent, 2 sent, 3 signed
    bgRel(cid){const h=H();const r=h&&h.get('clr~bg'+String(cid).slice(5));return rst(Object.assign({},r&&r.d||{}))},
    // a cast member's or featured extra's release, for the DPR's Talent Releases Log (1.8, home 7): read here, a click opens it
    talRel(k){let p=null;try{p=k[0]==='c'?GrovePeople.castPP(k.slice(1)):GrovePeople.dpPP(k.slice(1))}catch(x){}if(!p||!p.id)return null;const id='clr~'+(p._g||p.id);
      const r=allRows().find(x=>x.id===id);if(!r)return null;const st=rst(r);const at=st===3?r.so:st===2?r.on:'';
      // rec 107: NYU's own releases live in the Production Book's Folder 5; the click opens that row there
      const bk=bookOf(id);
      const dest=f=>bk?({t:'clear',p:'Production Book',o:{run:['GrovePB.goItem',bk.id]},title:'Release · Production Book, Folder 5'}):({t:'clear',p:'Releases',f,o:{run:['GroveClear.rpick',id]},title:'Release · Clearances'});
      return {st,txt:st===0?'Not needed':[RST[st-1],at?md(at):''].filter(Boolean).join(' · '),kept:r.kept||(bk&&st===3?'Production Book · 5 Personnel':''),link:r.link||'',miss:st===3||st===0?'No':'Yes',
        dest:dest('.clp .steps button'),keptDest:dest(`.clp input[onchange*="'kept'"]`)}},
    viewImg(id){const r=H().get('img~'+id);if(r&&r.d&&r.d.u)GroveForms.show(GroveForms.fromB64(r.d.u),(r.d.u.match(/^data:([^;]+)/)||[])[1]||'image/jpeg',r.d.n)},
    dropFile(id,pre){const h=H();if(!canEdit())return;h.remove((pre||'clx~')+id.slice(4));render()},
    addBg(name){if(!canEdit())return;
      // a walk-on joins Casting's list (on today's shoot day when today is one); the release is kept here
      if(window.GroveCast&&GroveCast.walkOn){const t=today();const d=dayKeys().find(k=>(DAYS[k]||{}).iso===t);const cid=GroveCast.walkOn(name,d!=null?d:null);
        if(cid){open.set('r:Background',true);if(!name)rsel='clr~bg'+cid.slice(5);render();if(name)setTimeout(()=>{const i=document.querySelector('.cl-add[aria-label="Add a background person"]');if(i)i.focus()},30);return}}
      const id='clr~bg'+nid();const B=bgByDay();put('clr',{id,kind:'bg',n:String(name||'').trim(),as:'Background',days:Object.keys(B).join(', '),st:1,at:Date.now()});open.set('r:Background',true);if(!name)rsel=id;render();
      if(name)setTimeout(()=>{const i=document.querySelector('.cl-add[aria-label="Add a background person"]');if(i)i.focus()},30)},
    rdel(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Delete? Click again';return}const h=H();if(h&&canEdit()){h.remove(id);h.remove('clx~'+id.slice(4));rsel=null;render()}},
    post(d,on,l){const c=cfg();c.post[l?d+'|'+l:d]=Object.assign({},postOf(d,l,c),{on:!!on});putCfg(c);render()},
    postPhoto(d,l){if(!canEdit())return;l=l||'';const bk='post'+d+'|'+l;const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>{const file=i.files&&i.files[0];if(!file)return;busy[bk]=true;render();let o=null;try{o=await GroveImg.shrink(file,'photo')}catch(x){}busy[bk]=false;if(!o){render();toast('This image can’t be opened here.');return}
        const id='i'+nid();H().put('img~'+id,{t:'img',ar:'clear',w:['clear'],d:{u:o.u,w:o.w,h:o.h,n:String(file.name||'').slice(0,120),k:'post',at:Date.now()}});const c=cfg();c.post[l?d+'|'+l:d]={on:true,img:id};putCfg(c);render()};i.click()},
    async poster(d,l){const f=formOf('notice');if(!f)return;const iso=isoOf(d);try{GroveForms.save(await GroveForms.make(f,{...(l?{loc:l,locAddr:(LOCS[l]||{}).address||''}:{}),locDates:iso?long(iso):'',dates:iso?long(iso):'',today:iso?long(iso):'',title:title(),company:((H().doc.settings)||{}).company||title()},{cover:true}),fileName('Crowd Notice_D'+d+(l?'_'+l:'')))}catch(x){console.error(x);toast('The PDF could not be made. Check your connection and try again.')}},
    blanksAll,blanksDay,blankPages,
    cf(v){cf=v;render()},csearch(v){cq=v;GroveKeep.calm('.cl-top input[type=search]',render)},
    cpick(id){csel=id;render()},cset,cm,cadd,
    cdup(id){const c=get(id);if(!c||!canEdit())return;const sd=sdScenes(c);const n=Object.assign({},c,{id:'clc~'+nid(),at:Date.now(),st:1},sd&&!c.sc?{sc:sd.join(', ')}:{});delete n.sdk;delete n.cids;delete n.ged;delete n.sds;put('clc',n);csel=n.id;render()},
    cdel(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Delete? Click again';return}const h=H();if(h&&canEdit()){purge(id);csel=null;render()}},
    purge,
    sdAdd(el,kind,sd){if(sd){const f=sdFlags().get(sd);if(!f)return;const o={sdk:sd,cids:f.ids.slice().sort(),sc:f.scs.join(', '),plan:f.plan,st:f.st};if(el&&EL[el])o.el=el;if(f.note)o.note=f.note;cadd(f.kind,f.n,o);return}const x=EL[el];if(!x)return;cadd(kind,x.name,{el})},
    sdIgn(el,sd){const c=cfg();if(sd){c.ign['sd:'+sd]=1;const f=sdFlags().get(sd);if(f)f.ids.forEach(i=>c.ign['sdi:'+i]=1)}if(el)c.ign[el]=1;putCfg(c);render()},
    printLog(){GrovePrint.print(logSrc)},
    // Post Schedule's picture lock: items in the cut (a time or Temp / Final typed) that aren't cleared yet, or are still temp
    inCut(){try{const mc=c=>c.kind==='Music'&&window.GroveMusic&&GroveMusic.cuesFor(c.id).length;return all('clc').filter(c=>!c.nn&&(String(c.tc||'').trim()||c.tf||mc(c))).map(c=>({id:c.id,n:c.n||'Untitled',tc:c.tc||'',temp:c.tf==='Temp',cleared:cst(c)===3}))}catch(x){return []}},
    incN(){try{return incFacts().length+pincFacts().length}catch(x){return 0}},
    psearch(v){pq=v;GroveKeep.calm('.cl-top input[type=search]',render)},
    ppick(id){psel=id;render()},
    padd(){if(!canEdit())return;const id='clp~'+nid();put('clp',{id,n:'New permit',kind:'Permit',st:1,locs:[],at:Date.now()});open.set('p:Permit',true);psel=id;render();setTimeout(()=>{const i=document.querySelector('.clp .nm');if(i){i.focus();i.select()}},40)},
    pset(id,k,v){const p=get(id);if(!p||!canEdit())return;{const w=permits().find(x=>x.id===id);if(w&&w.sdId)p.sdId=w.sdId;if(w&&w.kid)p.kid=w.kid}delete p.bk;delete p.kn;
      // a new type brings its name, unless the permit was given its own
      if(k==='ty'){if(!p.n||isPt(p.n,p.ty)||p.n==='New permit'||p.n==='Other')p.n=ptName(v)||p.n;p.ty=v;if(home(v)==='a')p.kind='Approval';else if(p.kind==='Approval')p.kind='Permit'}else if(k==='st')p.st=+v;else if(k==='n')p.n=String(v).trim()||p.n;else p[k]=v;if(p.sd){p.sdOf=p.sd;delete p.sd}p.ged=Date.now();put('clp',p);render();if(window.GroveSD&&GroveSD.out)setTimeout(GroveSD.out,300)},
    pneed(k,yes){if(!canEdit())return;const n=sdNeeds('pai').find(x=>x.k===k);if(!n)return;if(yes){if(home(n.type)==='i'){put('cli',{id:'cli~'+nid(),ven:n.loc,what:n.type==='ai'?'Additional insured':'COI',ai:n.type==='ai'?n.loc:'',due:'',st:1,sdNeed:k,ged:Date.now(),at:Date.now()})}else put('clp',{id:'clp~'+nid(),n:n.n,kind:home(n.type)==='a'?'Approval':'Permit',st:1,locs:[n.loc],...(n.type==='other'?{}:{ty:n.type}),...(n.kid?{kid:n.kid}:{sdNeed:k}),ged:Date.now(),at:Date.now()})}else put('clpno',{id:'clpno',k:noK().concat(k)});render();if(window.GroveSD&&GroveSD.out)setTimeout(GroveSD.out,300)},
    // what goes back to Script Desk: status changes, permits added from its suggestions, suggestions turned down
    sdOut(){const pm={},add=[],no=[];const P=permits();
      // the type and the name go back too; a child's permit stays a child's permit
      const tn=v=>v.kid||v.kn?{}:{type:v.ty||'other',name:isPt(v.n,v.ty)?'':v.n||''};
      for(const r of all('clp')){
      // a child marked here, once Script Desk knows them: their permit goes under their name there
      if(r.kid&&!r.sdNeed&&!r.sdOf){const v=P.find(x=>x.id===r.id)||r;const q=kids().find(k=>k.id===r.kid),g=q&&sdKid(q);if(v.sdId)pm[v.sdId]={status:STSD[pst(r)],by:r.by||'',from:r.from||'',to:r.to||'',contact:r.contact||'',note:r.note||'',ed:r.ged||0};else if(g)add.push({key:g.key,type:'other',name:r.n,status:STSD[pst(r)],by:r.by||'',ed:r.ged||0});continue}
      if(r.sdOf&&r.ged){const v=P.find(x=>x.sd===r.sdOf||x.id==='clp~sd'+r.sdOf)||r;pm[r.sdOf]={status:STSD[pst(v)],by:v.by||'',from:v.from||'',to:v.to||'',contact:v.contact||'',note:v.note||'',ed:r.ged,...tn(v)}}
      if(r.sdNeed){const [key,type]=r.sdNeed.split('|');const v=P.find(x=>x.id===r.id)||r;if(v.sdId)pm[v.sdId]={status:STSD[pst(r)],by:r.by||'',from:r.from||'',to:r.to||'',contact:r.contact||'',note:r.note||'',ed:r.ged||0,...tn(v)};else add.push({key,type:r.ty!=null?r.ty||'other':type,name:r.n,status:STSD[pst(r)],by:r.by||'',ed:r.ged||0})}}
      for(const r of all('cli')){const v=certs().find(x=>x.id===r.id)||r;if(r.sdOf&&r.ged)pm[r.sdOf]={status:SDI[+r.st||1],ed:r.ged};else if(r.sdNeed){if(v.sdId)pm[v.sdId]={status:SDI[+r.st||1],ed:r.ged||0};else{const [key,type]=r.sdNeed.split('|');add.push({key,type,name:r.what||'',status:SDI[+r.st||1],by:'',ed:r.ged||0})}}}
      // a location's agreement (Releases › Locations) answers Script Desk's "Location agreement" for the scenes shot there
      try{const o=sdo();if(o&&Array.isArray(o.permits)&&typeof LOCS!=='undefined')for(const g of o.permits){const nums=new Set((g.scenes||[]).map(String));const locs=[...new Set(Object.keys(S).filter(k=>nums.has(k)||nums.has(k.split(' pt ')[0])).map(k=>(S[k]||{}).loc).filter(Boolean))];if(!locs.length)continue;
        const rel=locs.map(n=>(LOCS[n]||{}).rel||'');const st=rel.every(x=>x==='Signed')?'Approved':rel.some(x=>x==='Sent'||x==='Signed')?'Applied':'';if(!st)continue;
        const p=(g.L||[]).find(x=>x.type==='agreement');if(p){if(p.status!==st)pm[p.id]={status:st,ed:Date.now()}}else add.push({key:g.key,type:'agreement',name:'',status:st,by:'',ed:Date.now()})}}catch(x){}
      noK().forEach(k=>{if(!/^kid~/.test(k))no.push(k)});
      // clearances worked on here that came from Script Desk's list: their status goes back
      const cl={},cli={};sdAdopt();for(const c of all('clc')){if(!c.ged||!(c.sdk||(c.cids||[]).length))continue;const st=cst(c);const v={status:c.nn?'Not needed':st===3?'Cleared':st===2?'Requested':'Open',ed:c.ged};if(c.sdk)cl[c.sdk]=v;for(const i of c.cids||[])cli[i]=v}
      // everything of Script Desk's that is kept here now: it is read-only there from then on, edited here yet or not
      const have=new Set();{const o=sdo();if(o)for(const g of o.permits||[])for(const p of g.L||[])if(home(p.type))have.add(p.id)}
      for(const k in SCRIPTS)for(const c of (SCRIPTS[k]||{}).cl||[])if(c.id)have.add(c.id);
      return {pm,pmAdd:add,pmNo:no,cl,cli,have:[...have].sort()}},
    // the Production Book's Work Permit row: {id, st 1–4, w, on, file}
    kidPermit(pid){try{const p=permits().find(x=>x.kid===pid);if(!p)return null;const f=H().get('clx~'+p.id.slice(4));return {id:p.id,st:pst(p),w:PST[pst(p)-1],on:p.apprOn||'',file:f&&f.d&&f.d.u?{u:f.d.u,n:f.d.n||''}:p.link?{link:p.link,n:'Kept elsewhere'}:null}}catch(x){return null}},
    ploc(id,n,on){const p=get(id);if(!p||!canEdit())return;const L=new Set(p.locs||[]);if(on)L.add(n);else L.delete(n);p.locs=[...L];put('clp',p);render()},
    pdel(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Delete? Click again';return}const h=H();if(h&&canEdit()){purge(id);psel=null;render()}},
    // other tools read these: Locations (a place's permits), the Timeline, the Wrap Book
    permits(){return permits().map(p=>Object.assign({},p,{st:pst(p),stN:PST[pst(p)-1],file:!!(H()&&H().get('clx~'+p.id.slice(4)))}))},
    // People 63: a place's certificate requests (for its scout report once locked)
    certsFor(loc){try{return certs().filter(x=>x.ven===loc||x.ai===loc).map(x=>({id:x.id,st:IST[(+x.st||1)-1]}))}catch(e){return []}},
    permitsFor(loc){return permits().filter(p=>(p.locs||[]).includes(loc)).map(p=>({id:p.id,n:p.n,by:p.by||'',kind:p.kind||'',st:PST[pst(p)-1]}))},
    // the performer agreements that exist: a type chosen, one sent, or a signed copy on file. A suggested type alone isn't one (hers, Dec 22)
    agrs(){return agrs()},
    relLog(){return relRows().filter(r=>!r.bg||r.id).map(r=>({gone:!!r.gone,id:r.id||'',g:r.g,n:r.n||'',as:r.as||'',st:r.nn?'Not needed':RST[rst(r)-1],on:r.on||r.so||'',file:!!relFile(r),days:r.days||[],count:r.count||1,ag:agrs().find(x=>x.id===r.id)||null}))},
    files(){const h=H();const out=[];if(!h)return out;const R=relRows();
      for(const r of R){const x=relFile(r);if(x&&x.u)out.push({grp:r.g==='Crew Deal Memos'?'dm':r.g==='Locations'?'la':r.g==='Rights Papers'?'rp':r.g==='Producer Role'?'pr':'rel',n:r.n,file:x.n||'',u:x.u})}
      for(const c of needed()){const x=h.get('clx~'+c.id.slice(4));const m=c.kind==='Music';if(x&&x.d&&x.d.u)out.push({grp:m?'mus':'clc',n:c.n+(m&&isLic(c)?' · sync':''),file:x.d.n||'',u:x.d.u});const y=m&&isLic(c)&&h.get('clm~'+c.id.slice(4));if(y&&y.d&&y.d.u)out.push({grp:'mus',n:c.n+' · master',file:y.d.n||'',u:y.d.u})}
      for(const r of relRows().filter(perf)){const x=h.get('cla~'+r.id.slice(4));if(x&&x.d&&x.d.u)out.push({grp:'rel',n:`${r.n} · ${agOf(r)||'Agreement'}`,file:x.d.n||'',u:x.d.u})}
      for(const s of all('cls')){const x=h.get('clx~'+s.id.slice(4));if(x&&x.d&&x.d.u)out.push({grp:'sag',n:s.n||'SAG-AFTRA form',file:x.d.n||'',u:x.d.u})}
      for(const p of permits()){const x=h.get('clx~'+p.id.slice(4));if(x&&x.d&&x.d.u)out.push({grp:'perm',n:p.n,file:x.d.n||'',u:x.d.u})}
      return out},
    logSrc(){return logSrc()},incHTML,incAcc,incDeny,incList:()=>incFacts().filter(f=>f.m.acct).map(f=>[f.c.id,f.c.n+' · '+(f.c.plan||f.c.kind||'clearance'),money(num(f.m.fee)||0)]).concat(pincFacts().map(f=>[f.p.id,f.p.n+' · permit',money(num(f.m.fee)||0)])),
    fnew(){fnew()},freplace(id){fnew(id)},fsave,fpick(id){fsel=id;fas='';render()},fview(v){fview=v;render()},fas(v){fas=v;render()},fday(d){fday=d;render()},fadd,
    fset(id,k,v){const f=get(id);if(!f||!canEdit())return;f[k]=v;put('clf',f);saveMine(id);render()},
    fdel(id,i){const f=get(id);if(!f||!canEdit())return;f.flds=(f.flds||[]).filter((_,j)=>j!==i);put('clf',f);saveMine(id);render()},
    fmake,fmine,fmineDel(src,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Forget? Click again';return}const c=acct();if(c)c.doc('form_'+src).delete().catch(()=>{});mine=(mine||[]).filter(x=>x.src!==src);fnew()},
    // a written form's wording saves as it is typed in, without redrawing the page under the cursor
    edType(id){edNorm(document.getElementById('clEd'));clearTimeout(edT[id]);edT[id]=setTimeout(()=>edSaveNow(id),650)},
    edSave(id){clearTimeout(edT[id]);edSaveNow(id)},
    edKey(ev){if((ev.metaKey||ev.ctrlKey)&&!ev.shiftKey&&/^[biu]$/i.test(ev.key)){ev.preventDefault();document.execCommand({b:'bold',i:'italic',u:'underline'}[ev.key.toLowerCase()])}},
    edPaste(ev){ev.preventDefault();const t=(ev.clipboardData||window.clipboardData).getData('text/plain');document.execCommand('insertText',false,t)},
    edCmd(c){const ed=edFocus();if(!ed)return;document.execCommand('styleWithCSS',false,false);document.execCommand(c);window.GroveClear.edSave(ed.dataset.form)},
    edFont(v){const ed=edFocus();if(!ed||!v)return;const sl=window.getSelection();if(!sl.rangeCount||sl.isCollapsed){edBlocks(ed).forEach(b=>{if(b.classList&&b.classList.contains('cl-ln'))return;b.querySelectorAll('[data-f],font[face]').forEach(x=>{x.removeAttribute('data-f');if(x.tagName==='FONT')x.removeAttribute('face')});const sp=document.createElement('span');sp.dataset.f=v;while(b.firstChild)sp.appendChild(b.firstChild);b.appendChild(sp)})}
      else{document.execCommand('styleWithCSS',false,false);document.execCommand('fontName',false,v==='g'?'EB Garamond':'Lato')}window.GroveClear.edSave(ed.dataset.form)},
    edSize(v){const ed=edFocus();if(!ed||!v)return;edBlocks(ed).forEach(b=>{if(b.nodeType!==1){const p=document.createElement('p');b.parentNode.insertBefore(p,b);p.appendChild(b);b=p}if(!b.classList.contains('cl-ln'))b.dataset.s=v});window.GroveClear.edSave(ed.dataset.form)},
    edLine(k){const ed=edFocus();if(!ed)return;const B=edBlocks(ed);let at=B[B.length-1]||null;const box=document.createElement('div');box.innerHTML=lnHTML({ln:k,lab:LNL[k]},true);const ln=box.firstChild;
      if(at&&at.nodeType===1&&!at.classList.contains('cl-ln')&&!(at.textContent||'').trim()){at.replaceWith(ln);at=null}else if(at)at.after(ln);else ed.appendChild(ln);
      if(!ln.nextSibling||(ln.nextSibling.classList&&ln.nextSibling.classList.contains('cl-ln'))){const p=document.createElement('p');p.dataset.s='b';p.innerHTML='<br>';ln.after(p)}
      const p=ln.nextSibling;const r=document.createRange();r.setStart(p,0);r.collapse(true);const sl=window.getSelection();sl.removeAllRanges();sl.addRange(r);edRange={startContainer:p,so:0,ec:p,eo:0};window.GroveClear.edSave(ed.dataset.form)},
    edUnline(btn){const ln=btn.closest('.cl-ln'),ed=btn.closest('.cl-ed');if(!ln||!ed)return;ln.remove();if(!ed.firstChild)ed.innerHTML='<p data-s="b"><br></p>';window.GroveClear.edSave(ed.dataset.form)},
    dkeep(id,k,v){const f=get(id);if(!f||!f.doc||!canEdit())return;f.doc=Object.assign({},f.doc,{[k]:k==='signs'?String(v).split('\n').map(x=>x.trim()).filter(Boolean):v});put('clf',f);saveMine(id)},
    dtype(id,k){clearTimeout(typeT[k]);typeT[k]=setTimeout(()=>{const el=[...document.querySelectorAll('[data-keep]')].find(x=>x.dataset.keep===id+':'+k);if(el)window.GroveClear.dkeep(id,k,el.value)},700)},
    dmenu(on){const m=document.querySelector('#clIns .cl-insm');if(!m)return;m.hidden=on==null?!m.hidden:!on;
      if(!insBound){insBound=true;document.addEventListener('mousedown',ev=>{const b=document.getElementById('clIns');if(b&&!b.contains(ev.target))window.GroveClear.dmenu(false)});document.addEventListener('keydown',ev=>{if(ev.key==='Escape')window.GroveClear.dmenu(false)})}},
    dins(id,label){if(document.getElementById('clEd')){window.GroveClear.dmenu(false);const ed=edFocus();if(!ed)return;document.execCommand('insertText',false,'['+String(label).trim()+']');window.GroveClear.edSave(id);return}const ta=document.getElementById('clTxt');window.GroveClear.dmenu(false);if(!ta||!canEdit())return;const tok='['+String(label).trim()+']';const v=ta.value;const a=ta.dataset.t?ta.selectionStart:v.length,b=ta.dataset.t?ta.selectionEnd:v.length;
      ta.value=v.slice(0,a)+tok+v.slice(b);ta.dataset.t=1;ta.focus();ta.selectionStart=ta.selectionEnd=a+tok.length;window.GroveClear.dkeep(id,'text',ta.value)},
    dset(id,k,v){const f=get(id);if(!f||!f.doc||!canEdit())return;f.doc=Object.assign({},f.doc,{[k]:v});put('clf',f);saveMine(id);render()},
    dsec(id,i,k,v){const f=get(id);if(!f||!f.doc||!canEdit())return;const S=(f.doc.secs||[]).map(x=>Object.assign({},x));if(!S[i])return;S[i][k]=k==='items'?String(v).split(/\n\s*\n|\n/).map(x=>x.trim()).filter(Boolean):v;f.doc=Object.assign({},f.doc,{secs:S});put('clf',f);saveMine(id);render()},
    dsecAdd(id){const f=get(id);if(!f||!f.doc||!canEdit())return;const S=(f.doc.secs||[]).concat([{h:'New section',items:[],sign:''}]);f.doc=Object.assign({},f.doc,{secs:S});open.set('d:'+id+':'+(S.length-1),true);put('clf',f);saveMine(id);render()},
    dsecDel(id,i,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove? Click again';return}const f=get(id);if(!f||!f.doc||!canEdit())return;f.doc=Object.assign({},f.doc,{secs:(f.doc.secs||[]).filter((_,j)=>j!==i)});put('clf',f);saveMine(id);render()},
    fremove(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Delete? Click again';return}const h=H();if(h&&canEdit()){h.remove(id);fsel=null;render()}},
    async fprev(id){const f=get(id);if(!f)return;const who=allRows().find(r=>r.id===fas);try{GroveForms.show(await GroveForms.make(f,who?valsFor(who):prodVals()),'',fileName(f.n))}catch(x){console.error(x);toast('The PDF could not be made. Check your connection and try again.')}},
    ftab(t){fTab=t==='bring'?'bring':'all';render()},
    ftick(id,on){if(on)fTick.add(id);else fTick.delete(id);render()},
    fcat(id,cat){const f=get(id);if(!f||!canEdit())return;if(cat)f.cat=cat;else delete f.cat;put('clf',f);render()},
    fcatAdd(){if(!canEdit())return;const c=cfg();c.cats=(c.cats||[]).concat([{id:'k'+nid(),n:'New category'}]);putCfg(c);render();setTimeout(()=>window.GroveClear.fcatRen(c.cats[c.cats.length-1].id),30)},
    fcatRen(id){if(!canEdit())return;const c=cfg();const k=(c.cats||[]).find(x=>x.id===id);if(!k)return;modal(`<h2 style="font:600 24px 'EB Garamond',serif;margin:0 0 14px">Category Name</h2><div class="clp" style="padding:0;gap:14px"><label><span>Name</span><input id="clCatN" value="${e(k.n)}" onkeydown="if(event.key==='Enter')GroveClear.fcatSet('${id}',this.value)"></label><div style="display:flex;gap:8px;justify-content:flex-end"><button class="cl-btn" onclick="closeModal()">Cancel</button><button class="cl-btn o" onclick="GroveClear.fcatSet('${id}',document.getElementById('clCatN').value)">Save</button></div></div>`);setTimeout(()=>{const i=document.getElementById('clCatN');if(i){i.focus();i.select()}},20)},
    fcatSet(id,v){const c=cfg();const k=(c.cats||[]).find(x=>x.id===id);if(!k||!canEdit())return;k.n=String(v||'').trim()||k.n;putCfg(c);closeModal();render()},
    fcatMove(id,dir){const c=cfg();const L=c.cats||[];const i=L.findIndex(x=>x.id===id),j=i+dir;if(i<0||j<0||j>=L.length||!canEdit())return;[L[i],L[j]]=[L[j],L[i]];putCfg(c);render()},
    fcatDel(id,btn){if(!canEdit())return;if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Remove? Its forms go to Unfiled';return}const c=cfg();c.cats=(c.cats||[]).filter(x=>x.id!==id);putCfg(c);for(const f of all('clf'))if(f.cat===id){delete f.cat;put('clf',f)}render()},
    fdrag(id,ev){fDrag=id;if(id&&ev&&ev.dataTransfer){ev.dataTransfer.effectAllowed='move';try{ev.dataTransfer.setData('text/plain',id)}catch(x){}}if(!id)document.querySelectorAll('.cl-dz.dz').forEach(x=>x.classList.remove('dz'))},
    fover(ev){if(!fDrag)return;ev.preventDefault();const z=ev.currentTarget;if(z)z.classList.add('dz')},
    fdrop(cat,ev){ev.preventDefault();const id=fDrag||(ev.dataTransfer&&ev.dataTransfer.getData('text/plain'));fDrag=null;document.querySelectorAll('.cl-dz.dz').forEach(x=>x.classList.remove('dz'));if(id)window.GroveClear.fcat(id,cat)},
    fcombine(){if(!canEdit()||fTick.size<2)return;const order=forms().filter(f=>fTick.has(f.id));const parts=order.flatMap(f=>f.pack?(f.pack.parts||[]):[f.id]);const id='clf~'+nid();
      put('clf',{id,at:Date.now(),n:'Packet · '+order.map(f=>f.n).join(' + ').slice(0,60),kind:'other',pack:{parts:[...new Set(parts)]}});fTick.clear();fsel=id;render()},
    fpart(id,i,dir){const f=get(id);if(!f||!f.pack||!canEdit()||f.pack.frozen)return;const L=(f.pack.parts||[]).slice();if(!dir)L.splice(i,1);else{const j=i+dir;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]]}f.pack=Object.assign({},f.pack,{parts:L});put('clf',f);render()},
    fpartAdd(id,v){const f=get(id);if(!f||!f.pack||!v||!canEdit())return;f.pack=Object.assign({},f.pack,{parts:(f.pack.parts||[]).concat([v])});put('clf',f);render()},
    async fpack(id,dl){const f=get(id);if(!f||!f.pack)return;const B=expand([{form:f,n:1}]);if(!B.length){toast('Add forms to this packet first.');return}try{const b=await GroveForms.blank(B,prodVals());if(dl)GroveForms.save(b,fileName(f.n));else GroveForms.show(b,'',fileName(f.n))}catch(x){console.error(x);toast('The PDF could not be made. Check your connection and try again.')}},
    async ffreeze(id,on){const f=get(id);if(!f||!f.pack||!canEdit())return;if(!on){f.pack=Object.assign({},f.pack);delete f.pack.frozen;put('clf',f);render();return}
      try{const b=await GroveForms.blank(expand([{form:Object.assign({},f,{pack:Object.assign({},f.pack,{frozen:null})}),n:1}]),prodVals());if(b.length>700000){toast('This packet is over 700 KB, too big to keep frozen. It stays live.');return}f.pack=Object.assign({},f.pack,{frozen:{u:'data:application/pdf;base64,'+GroveForms.toB64(b),at:Date.now()}});put('clf',f);render()}catch(x){console.error(x);toast('The PDF could not be made. Check your connection and try again.')}},
    fbringAdd(d){if(!canEdit())return;const fid=(document.getElementById('clBrF')||{}).value;if(!fid)return;const n=Math.max(0,parseInt((document.getElementById('clBrN')||{}).value,10)||1);const every=(document.getElementById('clBrE')||{}).checked;const c=cfg();
      if(every){c.every=Object.assign({},c.every||{},{[fid]:n})}else{c.cp[d]=Object.assign({},c.cp[d]||{},{[fid]:n})}putCfg(c);render()},
    fevery(fid,on,n){if(!canEdit())return;const c=cfg();c.every=Object.assign({},c.every||{});if(on)c.every[fid]=Math.max(0,+n||1);else{delete c.every[fid];c.cp[fday]=Object.assign({},c.cp[fday]||{},{[fid]:Math.max(1,+n||1)})}putCfg(c);render()},
    fbringDel(d,fid){if(!canEdit())return;const c=cfg();if((c.every||{})[fid]!=null){c.cp[d]=Object.assign({},c.cp[d]||{},{[fid]:0})}else if(c.cp[d])delete c.cp[d][fid];putCfg(c);render()},
    copies(d,fid,v){const c=cfg();if((c.every||{})[fid]!=null&&(c.cp[d]||{})[fid]==null){const n=parseInt(v,10);if(!isNaN(n)){c.every[fid]=Math.max(0,n);putCfg(c);render();return}}c.cp[d]=Object.assign({},c.cp[d]||{});const n=parseInt(v,10);if(isNaN(n))delete c.cp[d][fid];else c.cp[d][fid]=Math.max(0,n);putCfg(c);render()},
    sadd(name){if(!canEdit())return;put('cls',{id:'cls~'+nid(),n:String(name||'').trim(),who:'',st:1,at:Date.now()});render();setTimeout(()=>{const i=document.querySelector('.cl-add[aria-label="Add a form"]');if(i)i.focus()},30)},
    sset(id,k,v){const r=get(id);if(!r||!canEdit())return;r[k]=v;put('cls',r);render()},
    sdel(id,btn){if(btn&&!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='Delete? Click again';return}const h=H();if(h&&canEdit()){h.remove(id);h.remove('clx~'+id.slice(4));render()}},
    // for the hub, On-Set Paperwork and People
    rows:relRows,blanks,prSet,prPdf,
    // for Rights & Chain of Title
    items(){const h=H();let cut=new Set();try{cut=new Set(this.inCut().map(x=>x.id))}catch(x){}const xs=cutTest(),br=v=>/^\[[^\]]*\]$/.test(String(v||'').trim())?'':v;return all('clc').map(c0=>{const c=Object.assign({},c0,{holder:br(c0.holder),side2:br(c0.side2),contact:br(c0.contact)},c0.m2?{m2:Object.assign({},c0.m2,{holder:br(c0.m2.holder),contact:br(c0.m2.contact)})}:{});let by='';try{by=(c.wr||[]).filter(w=>w.r==='Composer').map(w=>w.n).filter(Boolean).join(', ')}catch(x){}
      return Object.assign({},c,{lic:isLic(c),st1:st1(c),st2:st2(c),stc:cst(c),nn:!!c.nn||xs(c),cut:cut.has(c.id),srcK:c.src||(c.plan==='Original'?'Original score':c.plan==='License'?'Licensed':''),by,file:!!(h&&h.get('clx~'+c.id.slice(4))),mfile:!!(h&&h.get('clm~'+c.id.slice(4)))})})},
    posted,noticeAt:(d,l)=>!!postOf(d,l).on,
    // one status for a location's agreement: '' · Sent · Signed
    locSt:n=>['','Sent','Signed'][locN(n)-1],
    toCrew(){GroveShell.tool('people','Roster');setTimeout(()=>{try{GrovePeople.tab('crew')}catch(x){}},60)},
    formTxt,formName(r){if(r.dk==='prole')return 'Producer Role (NYU)';const f=rForm(r);return f?f.n:''},
    // recs 86 and 124: on an NYU film a person's release lives in the Production Book's Folder 5, so that is where it opens
    relHome:id=>bookOf(id)?'Production Book':'Releases',
    open(pg,id){const bk=pg==='Releases'&&id?bookOf(id):null;
      // the page goes to the row first, then the panel opens: on a phone the panel covers the page, and ✕ comes back to that row
      if(bk){rsel=null;GrovePB.goItem(bk.id);const at=()=>[...document.querySelectorAll('.pbk-rel tr.r')].find(x=>(x.getAttribute('onclick')||'').includes(`'${id}'`));
        const there=n=>{const el=page==='Production Book'?at():null;if(el){el.scrollIntoView({block:'center'});rsel=id;render();if(innerWidth>500){const r=at();if(r)r.scrollIntoView({block:'center'})}return}if(n<16)setTimeout(()=>there(n+1),150)};
        setTimeout(()=>there(0),650);return}
      GroveShell.tool('clear',pg);setTimeout(()=>{try{if(!id)return;if(pg==='Releases')rsel=id;else if(pg==='Clearances')csel=id;else if(pg==='Permits')psel=id;else if(pg==='Insurance'){open.set('i:coi',true);render();const i=document.querySelector(`[data-coi="${CSS.escape(id)}"] input`);if(i){i.scrollIntoView({block:'center'});i.focus({preventScroll:true})}return}else if(pg==='Music'&&window.GroveMusic){GroveMusic.pick(id);return}render()}catch(x){}},60)},
    tile(){try{const R=relRows().filter(r=>!r.nn&&!r.gone);const n=R.reduce((s,r)=>s+(r.count||1),0);if(!n&&!all('clc').length)return '';const sg=R.filter(r=>rst(r)===3).length;const c=needed();return `${sg} of ${n} signed${c.length?` · ${c.filter(x=>cst(x)===3).length} of ${c.length} cleared`:''}`}catch(x){return ''}},
    missing(d){try{return relRows().filter(r=>!r.nn&&!r.gone&&!r.cov&&rst(r)<3&&r.g!=='Crew Deal Memos'&&r.g!=='Locations'&&(r.days||[]).includes(+d)).map(r=>`${r.n}: ${(rForm(r)||{}).n||'release'} not signed`)}catch(x){return []}},
    bringN(d){return blanks(d).filter(b=>b.n>0).reduce((s,b)=>s+b.n,0)},
    bringHTML(d){const B=blanks(d).filter(b=>b.n>0);if(!B.length)return '';return `<table class="os-t"><tbody>${B.map(b=>`<tr><td><b>${e(b.form.n)}</b></td><td>${e(b.why)}</td><td style="text-align:right">× ${b.n}</td></tr>`).join('')}</tbody></table><div class="os-row"><button class="os-b" onclick="GroveClear.blanksDay(${+d})">Download blanks</button><button class="os-b" onclick="GroveShell.tool('clear','Forms')">Forms</button></div>`},
    memo(pid){const r=get('clr~dm~'+pid);{const p=pOf(pid);if(p&&!memoFor(p))return 'Not needed'}return r&&!r.nn?RST[Math.max(1,+r.st||1)-1]:r&&r.nn?'Not needed':RST[0]},
    // the credit a sent or signed memo promises: {w, nm} (nm: the credit is the person's printed name)
    memoCredit(pid){const r=get('clr~dm~'+pid);if(!r||r.nn)return null;const f=String((r.f||{}).credit||'').trim();if(f)return {w:f,nm:0};if((+r.st||1)<2)return null;const w=String(r.pc!=null?r.pc:(pOf(pid)||{}).credit||'').trim();return w?{w,nm:1}:null},
    memoSt(pid){const r=get('clr~dm~'+pid)||{};const p0=pOf(pid);const n=r.nn||(p0&&!memoFor(p0))?0:Math.max(1,Math.min(3,+r.st||1));return {n,label:n?RST[n-1]:'Not needed',on:n===3?(r.so||''):n===2?(r.on||''):''}},
    openMemo(pid){GroveClear.open('Releases','clr~dm~'+pid)},
    seed(h,o){for(const x of o.rel||[]){const d=Object.assign({},x);const id=d.id;delete d.id;h.put(id,{t:'clr',ar:'clear',w:['clear'],d})}
      for(const x of o.items||[]){const d=Object.assign({},x);const id=d.id;const m=d.m;delete d.id;delete d.m;h.put(id,{t:'clc',ar:'clear',w:['clear'],d});if(m)h.sensPut(id,'money',m)}}};
})();
