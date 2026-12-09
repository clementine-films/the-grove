/* The Grove · production shell.
   Opening a production, the hub, stage pages, Jump to (⌘K), the header inside a tool, and New production.
   Stages organize; they never lock anything. Every tool is reachable from any screen. */
(function(){
  'use strict';
  const D=()=>window.GroveData;
  const $=id=>document.getElementById(id);
  const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const SD_URL='https://clementine-films.github.io/script-desk/',SP_URL='https://clementine-films.github.io/shot-plot/';
  const css=`
  .gtop .sbt{background:none;border:0;color:#f6efe3;font-size:20px;line-height:1;padding:4px 10px 4px 0;cursor:pointer}
  .gnoscr{display:flex;gap:18px;align-items:baseline;flex-wrap:wrap;background:#fff;border:1px solid #d9d2c4;border-left:4px solid #bd5103;padding:12px 16px;margin-bottom:22px;font-size:14px}
  .gnoscr a{font-weight:900;color:#bd5103;cursor:pointer;text-decoration:underline}
  .npfd{display:flex;gap:12px;align-items:baseline;font-size:13px;margin-top:8px}.npfd a{font-weight:900;color:#bd5103;cursor:pointer;text-decoration:underline}
#gShell{position:fixed;inset:0;z-index:140;background:#fbf9f5;color:#111;font:13px/1.45 Lato,sans-serif;overflow:auto}
#gShell[hidden]{display:none}
#gShell a,.gtop a{color:#bd5103;text-decoration:none;cursor:pointer}
#gShell button,.gtop button,#gJump button{font-family:Lato,sans-serif;cursor:pointer}
.gtop{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:12px;min-height:52px;padding:0 20px;background:#161616;color:#fff;flex-wrap:wrap;flex:none}
.top.gtop{height:auto;row-gap:6px;padding-top:7px;padding-bottom:7px}.gtop .r{row-gap:6px}
@media(max-width:1320px){.gtop .jump{min-width:0;gap:10px}.gtop{gap:8px}.gtop .r{gap:6px}}
.gtop .mk{display:inline-flex;align-items:center;gap:9px;font:600 italic 21px "EB Garamond",serif;color:#f3e7d2!important}
.gtop .mk img{width:30px;height:30px;border-radius:6px}
.gtop .gnyu{font:900 10px Lato,sans-serif;letter-spacing:.08em;color:#c9a7ff;border:1.5px solid #c9a7ff;border-radius:4px;padding:1px 5px;white-space:nowrap;margin-left:-4px;flex:none}
.gtop .gsl{color:#f3e7d2}.gtop .gcr{font-weight:900;color:#fff!important}.gtop .gcr2{font-weight:700;color:#f3e7d2!important}
.gtop .r{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap;position:relative}
.gtop .jump{display:inline-flex;gap:22px;align-items:center;background:#2a2a2a;color:#f3e7d2;padding:6px 10px;min-width:180px;border:0;font-size:13px}
.gtop .jump b{margin-left:auto}
.gtop .tl{border:1.5px solid #fff;color:#fff!important;padding:5px 11px;font-weight:700;background:none;font-size:13px}
.gtop .tl:hover{background:#fff;color:#111!important}
.gtop .tl.gset{border-color:#f3e7d2;color:#f3e7d2!important}.gtop .tl.gshare{background:#bd5103;border-color:#bd5103}.gtop .tl.gshare:hover{background:#8a3a02;color:#fff!important}
.gtop .vo{border:1.5px solid #f3e7d2;color:#f3e7d2;font:700 11px Lato,sans-serif;padding:1px 6px;margin-left:8px}
.gtile .vo{display:inline-block;border:1.5px solid #111;font:700 11px Lato,sans-serif;padding:0 5px;margin-top:5px}
.gtop .ur{border:1.5px solid #f3e7d2;color:#f3e7d2;background:none;padding:3px 9px;font-weight:900;font-size:14px}.gtop .ur:disabled{opacity:.45;cursor:default}
.gtop .sv{font-size:12px;color:#f3e7d2;min-width:60px}
.gtop .av{width:30px;height:30px;border-radius:50%;border:2px solid #f3e7d2;background:#bd5103;color:#fff;font:900 13px Lato,sans-serif;padding:0}
.gtop .menu{position:absolute;right:0;top:40px;background:#fff;color:#111;border:1.5px solid #111;min-width:230px;box-shadow:0 6px 18px rgba(0,0,0,.18);z-index:40}
.gtop .menu[hidden]{display:none}.gtop .menu .who{padding:10px 14px;border-bottom:1px solid #ddd6c9;font-size:12px}.gtop .menu .who b{display:block;font-size:13px}
.gtop .menu button{display:block;width:100%;text-align:left;background:#fff;border:0;padding:10px 14px;font-weight:700;font-size:13px;color:#111}.gtop .menu button:hover{background:#f6ece3}
.gstg{display:flex;align-items:stretch;background:#fff;border-bottom:1px solid #ddd6c9;padding:0 20px;flex-wrap:wrap;flex:none}
.gstg button{display:flex;align-items:center;gap:7px;padding:12px 16px;background:none;border:0;border-bottom:3px solid transparent;font-size:13px;color:#111;font-weight:400}
.gstg button.on{font-weight:900;border-bottom-color:#bd5103}.gstg button.done{font-weight:700}.gstg button.cur{background:#f6ece3}
.gstg button.cur{font-weight:900}
.gsub{position:relative;display:flex;align-items:center;gap:4px;flex-wrap:wrap;background:#f6ece3;border-bottom:1px solid #ddd6c9;padding:5px 20px;flex:none;min-height:36px;box-sizing:border-box}
.gsub[hidden]{display:none}
.gsub[data-cur=""]{position:absolute;left:0;right:0;top:100%;z-index:25;box-shadow:0 6px 14px rgba(0,0,0,.12)}
.gsub button.sx{margin-right:8px;background:none;border:1.5px solid #111;width:24px;height:24px;padding:0;font:900 12px/1 Lato,sans-serif;color:#111;flex:none}.gsub button.sx:hover{background:#fff}
.gsub button.tb{background:none;border:0;border-bottom:2px solid transparent;padding:5px 9px;font:700 12.5px Lato,sans-serif;color:#111;white-space:nowrap}
.gsub button.tb:hover{background:#fff}.gsub button.tb.on{background:#111;color:#fff}
.gsub span.tb{border:0;background:none;padding:5px 9px;font:400 12.5px Lato,sans-serif;color:#111;white-space:nowrap}
.gstgw{position:relative;flex:none}
.gtop .gback{display:inline-flex;align-items:center;gap:6px;border:1.5px solid #f3e7d2;background:none;color:#f3e7d2;font:700 12px Lato,sans-serif;padding:4px 9px;white-space:nowrap;max-width:210px;overflow:hidden;text-overflow:ellipsis}
.gtop .gback:hover{background:#f3e7d2;color:#111}
.gstg button:hover{background:#f6ece3}
.gstg .dot{width:8px;height:8px;border-radius:50%;background:#bd5103}.gstg .ck{color:#1f6b2a;font-weight:900}
#gShell .gstg .hat,.gstg .hat{margin-left:auto;align-self:center;display:flex;align-items:center;gap:8px;height:30px;padding:0 12px;background:#bd5103;color:#fff;font:600 italic 16px "EB Garamond",serif;border:0}
#gShell .gstg .hat span,.gstg .hat span{font:700 10px Lato,sans-serif;font-style:normal;border:1px solid #fff;padding:0 5px}
#gShell main{max-width:1240px;margin:0 auto;padding:26px 24px 60px}
#gShell h1{font:600 34px/1.1 "EB Garamond",serif;margin:0}
.gsec{background:#fff;border:1px solid #ddd6c9;padding:20px 22px;display:flex;flex-direction:column;gap:16px}
.gsec .h{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}.gsec .h a.t,.gsec .h h1{white-space:nowrap}
.gsec .h a.t{font:600 26px "EB Garamond",serif;color:#111!important}
.gsw{margin-left:auto;display:inline-flex;border:1.5px solid #111;white-space:nowrap}
.gsw button{border:0;background:#fff;color:#111;font:700 11.5px Lato,sans-serif;padding:4px 9px}.gsw button+button{border-left:1px solid #111}
.gsw button.on-a{background:#bd5103;color:#fff}.gsw button.on-d,.gsw button.on-n{background:#111;color:#fff}.gsw button:disabled{cursor:default}
.gtiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}
.gtile{display:block;border:1.5px solid #111;padding:10px 12px;color:#111!important;font-weight:900;background:#fff;text-align:left;font-size:13px}
.gtile:hover{background:#f6ece3}.gtile .s{font-weight:400;font-size:11.5px;margin-top:3px}
.gtile.soon{border:1px dashed #111;font-weight:700;cursor:default}.gtile.soon:hover{background:#fff}
.gtile.soon .s{font-weight:700}
.glist .k{font-weight:900;font-size:12px;margin-bottom:6px}.glist .k.bad{color:#b00012}
.glist a,.glist div.i{display:block;padding:8px 0;border-top:1px solid #ddd6c9;color:#111!important}
.gother{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}
.gother>div{border:1px solid #ddd6c9;background:#fff;padding:14px 16px}
.gother .l{margin-top:8px;line-height:1.8}.gother .l a{color:#111!important;text-decoration:underline}.gother .l span.soon{font-weight:700}
.ghero{background:#161616;color:#f6efe3;padding:26px 24px 24px;border-top:1px solid #2c2c2c}
.ghero .in{max-width:1400px;margin:0 auto;display:flex;align-items:flex-end;gap:24px;flex-wrap:wrap}
.ghero h1{font:600 44px/1.05 "EB Garamond",serif;margin:0;color:#f6efe3}
.ghero .facts{display:flex;gap:22px;flex-wrap:wrap;margin-top:10px;font-size:13px}.ghero .facts b{display:block;font:900 10px Lato,sans-serif;letter-spacing:.1em;color:#e8915a;margin-bottom:2px}
.ghero .go{margin-left:auto;display:flex;flex-direction:column;align-items:flex-start;gap:2px;background:#bd5103;color:#fff!important;border:0;padding:10px 16px;font:900 14px Lato,sans-serif;text-align:left}
.ghero .go span{font:700 10px Lato,sans-serif;letter-spacing:.1em}.ghero .go:hover{background:#8a3a02}
#gShell main.glanesw{max-width:1400px}
.glanes{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px;align-items:start}
@media(max-width:1180px){.glanes{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:760px){.glanes{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:520px){.glanes{grid-template-columns:1fr}}
.glane{background:#fff;border:1px solid #ddd6c9;border-top:5px solid #111;display:flex;flex-direction:column;min-width:0}
.glane.on{border-top-color:#bd5103}.glane.off{border-top-color:#c9c0b0}
.glane .glh{display:block;padding:12px 14px 12px;border-bottom:1px solid #ddd6c9}
.glane .glh .gln{font:900 10px Lato,sans-serif;letter-spacing:.12em;color:#bd5103}
.glane .glh a.t{display:block;font:600 22px/1.15 "EB Garamond",serif;color:#111!important;margin-top:2px}
.glane .glh .glst{display:flex;align-items:center;gap:6px;margin-top:8px;font:900 11px Lato,sans-serif}
.glane .glh select{font:900 11px Lato,sans-serif;border:1.5px solid #111;background:#fff;color:#111;padding:2px 4px;border-radius:0}
.glane.on .lh select{background:#bd5103;border-color:#bd5103;color:#fff}.glane.done .lh select{background:#111;color:#fff}
.grow{display:block;width:100%;text-align:left;background:#fff;border:0;border-bottom:1px solid #eee6d8;padding:10px 14px;color:#111;font:900 13px Lato,sans-serif}
.grow:last-child{border-bottom:0}button.grow:hover{background:#f6ece3;box-shadow:inset 3px 0 0 #bd5103}
.grow .s{display:block;font-weight:400;font-size:11.5px;margin-top:2px}.grow.soon{font-weight:700}.grow .vo{display:inline-block;border:1.5px solid #111;font:700 10px Lato,sans-serif;padding:0 5px;margin-top:4px}
.gstage{display:grid;grid-template-columns:minmax(0,2fr) minmax(240px,1fr);gap:20px;align-items:start}@media(max-width:900px){.gstage{grid-template-columns:1fr}}
.gstage .card{background:#fff;border:1px solid #ddd6c9}.gstage .card h3{font:900 11px Lato,sans-serif;letter-spacing:.1em;margin:0;padding:12px 16px;border-bottom:1px solid #ddd6c9}
.gstage .also{padding:10px 16px 14px;line-height:2;display:flex;flex-wrap:wrap}.gstage .also a{color:#111!important;font-weight:700;text-decoration:underline;white-space:nowrap;margin-right:14px}
.gh2{font:600 italic 20px "EB Garamond",serif;color:#bd5103;margin:30px 0 10px}
.gpr{position:fixed;inset:0;z-index:300;background:rgba(17,17,17,.5);display:flex;justify-content:center;align-items:flex-start;padding-top:110px}
.gpr .bx{width:560px;max-width:92%;background:#fff;border:1.5px solid #111;box-shadow:0 18px 50px rgba(0,0,0,.35);padding:22px 24px}
.gpr h2{font:600 26px "EB Garamond",serif;margin:0 0 14px}
.gpr .opts{display:grid;gap:10px}
.gpr .op{display:flex;flex-direction:column;gap:3px;text-align:left;border:1.5px solid #111;background:#fff;padding:12px 14px;font-size:14px;font-weight:900;color:#111}
.gpr .op span{font-weight:400;font-size:12.5px}.gpr .op:hover{background:#f6ece3}
.gpr .grp{font-weight:900;font-size:12px;margin:14px 0 4px}
.gpr .ch{display:flex;gap:10px;align-items:baseline;padding:8px 10px;border:1px solid #ddd6c9;margin-top:6px;background:#fff;width:100%;text-align:left;font-size:13px;color:#111}
.gpr .ch:hover{border-color:#111}.gpr .ch .w{margin-left:auto;font-size:12px;font-weight:700;white-space:nowrap}
#gJump{position:fixed;inset:0;z-index:400;background:rgba(17,17,17,.5);display:flex;justify-content:center;align-items:flex-start;padding-top:100px}
#gJump[hidden]{display:none}
#gJump .bx{width:660px;max-width:92%;background:#fff;border:1.5px solid #111;box-shadow:0 18px 50px rgba(0,0,0,.35);font:13px Lato,sans-serif;color:#111}
#gJump label{display:flex;align-items:center;gap:12px;padding:14px 18px;border-bottom:1px solid #ddd6c9}
#gJump label span{font-weight:900;font-size:12px;color:#bd5103}
#gJump input{flex:1;border:0;outline:none;font:700 17px Lato,sans-serif;color:#111;background:transparent}
#gJump .res{max-height:420px;overflow:auto;padding:8px 0}
#gJump .g{padding:10px 18px 4px;font-weight:900;font-size:11px}
#gJump .it{display:flex;gap:10px;align-items:baseline;width:100%;padding:9px 18px;border:0;border-left:4px solid transparent;background:#fff;text-align:left;font-size:13px;color:#111}
#gJump .it.on{background:#f6ece3;border-left-color:#bd5103}#gJump .it .w{margin-left:auto;font-size:12px;font-weight:700;color:#bd5103;white-space:nowrap}
#gJump .it .w.n{color:#111}
#gJump .ft{display:flex;gap:18px;padding:10px 18px;border-top:1px solid #ddd6c9;font-size:12px;background:#fbf9f5}
#gJump .none{padding:14px 18px}
.gnp{max-width:760px;margin:0 auto;padding:32px 24px 60px;display:flex;flex-direction:column;gap:26px}
.gnp .f{display:flex;flex-direction:column;gap:6px}.gnp .f>span{font-weight:900}
.gnp .opt{display:flex;align-items:baseline;gap:10px}.gnp .opt span:last-child{font-size:12px}
.gnp input,.gnp select{font:13px Lato,sans-serif;padding:8px;border:1px solid #111;background:#fff;color:#111;border-radius:0;box-sizing:border-box}
.gnp input:focus,.gnp select:focus{outline:2px solid #bd5103;outline-offset:-1px}
.gnp .big{font:700 16px Lato,sans-serif;padding:10px 12px;border-width:1.5px}
.gnp .box{background:#fff;border:1px solid #ddd6c9;padding:14px 16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;align-items:end}
.gnp .box label{display:flex;flex-direction:column;gap:4px}.gnp .box label span{font-size:12px;font-weight:700}
.gnp .gseg{display:flex;gap:8px;flex-wrap:wrap}
.gnp .gseg button{font:700 12.5px Lato,sans-serif;padding:7px 12px;border:1.5px solid #111;background:#fff;color:#111}
.gnp .gseg button.on{border-color:#bd5103;background:#bd5103;color:#fff}
.gnp .x{background:none;border:0;font:900 16px Lato,sans-serif;color:#111;padding:6px}
.gnp .foot{display:flex;gap:12px;align-items:center;border-top:1px solid #ddd6c9;padding-top:20px}
.gnp .go{background:#bd5103;color:#fff;padding:10px 18px;font-weight:900;border:0;font-size:13px}.gnp .go:disabled{opacity:.6}
.gnp .cancel{background:none;border:0;color:#111;font-weight:700;font-size:13px}
.gnp .err{color:#b00012;font-weight:700}
.gbusy{padding:60px 24px;text-align:center;font-weight:700}
@media print{.gtop,.gstg,.gsub{display:none!important}}`;

  let H=null,view='hub',stage=null,jumpSel=0,jumpItems=[],prev=null,pin=null,hov=null;
  // where this tab is, so a refresh comes back to the same place (per browser tab)
  // also kept on the device, so closing the window and reopening the site comes back to the same place
  function at(o){for(const S of [sessionStorage,localStorage]){try{if(o)S.setItem('g.at',JSON.stringify(o));else S.removeItem('g.at')}catch(x){}}}
  function atGet(){for(const S of [sessionStorage,localStorage]){try{const v=JSON.parse(S.getItem('g.at')||'null');if(v&&v.pid)return v}catch(x){}}return null}
  const curPage=()=>{try{return page}catch(x){return ''}};
  const STAGES=()=>D().STAGES;
  const st=k=>((H&&H.doc&&H.doc.stages)||{})[k]||'off';

  function ensure(){if($('gShell'))return;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
    const el=document.createElement('div');el.id='gShell';el.hidden=true;document.body.appendChild(el);
    const j=document.createElement('div');j.id='gJump';j.hidden=true;document.body.appendChild(j);
    document.addEventListener('keydown',ev=>{
      if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'&&H){ev.preventDefault();jump();return}
      if(!$('gJump').hidden)jumpKey(ev)});
    document.addEventListener('click',ev=>{document.querySelectorAll('.gtop .menu').forEach(m=>{if(!m.hidden&&!ev.target.closest('.menu,.av'))m.hidden=true})})}

  // ---------- header (hub, stage pages and inside a tool)
  // an NYU production: its own switch in Settings; before it's ever set, a Student Short budget still counts as NYU
  function isNYU(){const st=(H&&H.doc&&H.doc.settings)||{};if('school' in st)return st.school==='NYU';try{const b=H.sens&&H.sens('bb');return !!(b&&b.setup&&b.setup.type==='student')}catch(x){return false}}
  function header(crumbs,inTool){const u=(CFAccount.user()||{});const nm=u.displayName||u.email||'';const ini=(nm.trim()[0]||'?').toUpperCase();
    const sd=H.doc.settings&&H.doc.settings.sd;
    return `<a class="mk" onclick="GroveShell.home()"><img src="grove-mark.png" alt="">The Grove</a>`+crumbs.map(([t,fn,cls],i)=>`<span class="gsl">/</span>${fn?`<a class="${cls||'gcr'}" onclick="${fn}">${e(t)}</a>`:`<span class="gcr">${e(t)}</span>`}${i===0&&isNYU()?`<span class="gnyu" title="NYU production. Change it in Settings.">NYU</span>`:''}`).join('')+
    `<div class="r">${backChip()}${inTool?`<button class="ur" id="undoB" title="Undo (⌘Z)" aria-label="Undo" onclick="undo()">↶</button><button class="ur" id="redoB" title="Redo (⇧⌘Z)" aria-label="Redo" onclick="redo()">↷</button><span class="sv" id="saveSt"></span>`:''}
     <button class="jump" onclick="GroveShell.jump()">Jump to… <b>⌘K</b></button>
     <a class="tl" href="${SD_URL}" target="_blank" rel="noopener">Script Desk</a>
     <a class="tl" href="${SP_URL}" target="_blank" rel="noopener">Shot Plot</a>
     ${H.isOwner()?`<button class="tl gset" onclick="GroveTeam.settings()">Settings</button>`:''}${H.isOwner()||((H.member()||{}).ow||[]).length?`<button class="tl gshare" onclick="GroveTeam.members()">Share</button>`:''}
     <button class="av" aria-label="Account menu" onclick="this.nextElementSibling.hidden=!this.nextElementSibling.hidden">${e(ini)}</button>
     <div class="menu" hidden><div class="who"><b>${e(u.displayName||'Your account')}</b>${e(u.email||'')}</div><button onclick="GroveShell.acct()">Account settings</button><button onclick="GroveShell.signOut()">Sign out</button></div></div>`}
  function backChip(){if(!prev||!H)return '';const t=D().tool(prev.tool);if(!t||!t.live||!H.canSee(t.id)||(view==='tool'&&GroveBoard.tool()===prev.tool))return '';
    return `<button class="gback" title="Back to ${e(t.name)}${prev.page&&prev.page!==t.name?' · '+e(prev.page):''} (⌘K, then return)" onclick="GroveShell.back()">← ${e(t.name)}</button>`}
  // the stage a screen belongs to: the stage page you're on, or the open tool's stage (the one you last picked if the tool
  // sits in several, otherwise its latest active stage)
  function curStage(){if(view==='stage')return stage;if(view!=='tool')return null;const id=GroveBoard.tool();if(!id)return null;const t=D().tool(id);if(!t||!t.stages.length)return null;
    if(pin&&t.stages.includes(pin))return pin;const on=t.stages.filter(k=>st(k)==='on');return on.length?on[on.length-1]:t.stages[t.stages.length-1]}
  function subRow(k){if(!k)return '';const cur=view==='tool'?GroveBoard.tool():null;
    return (inStage()?`<button class="sx" title="${subShut()?'Keep the tools row open':'Close the tools row'}" aria-label="${subShut()?'Keep the tools row open':'Close the tools row'}" onclick="GroveShell.subToggle()">${subShut()?'▾':'▴'}</button>`:'')+toolsIn(k).map(t=>!t.live?`<span class="tb">${e(t.name)} · Coming</span>`:H.canSee(t.id)?`<button class="tb ${cur===t.id?'on':''}" onclick="GroveShell.pin('${k}');GroveShell.tool('${t.id}')">${e(t.name)}</button>`:'').join('')}
  // the tools row can be closed: then it only drops down while a stage is pointed at, and never pushes the page
  const subShut=()=>{try{return localStorage.getItem('g.sub')==='0'}catch(x){return false}};
  // two rows can exist at once (the hub's and the open tool's): always the one on screen
  const subEl=()=>[...document.querySelectorAll('#gSub')].find(x=>!x.closest('[hidden]:not(#gSub)'))||null;
  const inStage=()=>{const el=subEl();return !!(el&&el.dataset.stage)||navStage!=null};
  let navStage=null;
  function subToggle(){const shut=!subShut();try{localStorage.setItem('g.sub',shut?'0':'1')}catch(x){}
    const el=subEl();if(!el)return;const k=el.dataset.stage||'';el.dataset.cur=shut?'':k;el.dataset.show=shut?'':k;el.hidden=shut||!k;navStage=k||null;el.innerHTML=subRow(k);navStage=null}
  // the row under the stages: the tools of the stage you're in; pointing at another stage shows that stage's tools
  function stageNav(cur){const open=cur&&!subShut();navStage=cur||null;const h=`<div class="gstgw" onmouseleave="GroveShell.hover(null)"><nav class="gstg">${stageRow(cur)}</nav><nav class="gsub" id="gSub" data-stage="${cur||''}" data-cur="${open?cur:''}" ${open?'':'hidden'}>${subRow(cur)}</nav></div>`;navStage=null;return h}
  function hover(k){const el=subEl();if(!el)return;const c=el.dataset.cur||'';const show=k||c;if(el.dataset.show===show)return;el.dataset.show=show;el.hidden=!show;el.innerHTML=subRow(show)}
  function stageRow(cur){return STAGES().filter(([k])=>H.isOwner()||toolsIn(k).length).map(([k,n])=>{const s=st(k);
      return `<button class="${s==='on'?'on':s==='done'?'done':''} ${cur===k?'cur':''}" onmouseenter="GroveShell.hover('${k}')" onfocus="GroveShell.hover('${k}')" onclick="GroveShell.stage('${k}')">${s==='on'?'<span class="dot"></span>':''}${e(n)}${s==='done'?' <span class="ck">✓</span>':''}</button>`}).join('')+
    `<button class="hat" disabled title="Coming">Producer Hat <span>Coming</span></button>`}

  // ---------- what each tile says
  function sub(t){if(!t.live)return 'Coming';
    if(t.id==='sched'){const days=H.all('day').length,sc=H.all('scene').length;return sc?`${sc} scene${sc===1?'':'s'} · ${days} day${days===1?'':'s'}`:'No scenes yet'}
    if(t.id==='seq'){const n=H.all('shot').length;return n?`${n} shot${n===1?'':'s'}`:'No shots yet'}
    if(t.id==='people'){const n=H.all('pp').length;return n?`${n} ${n===1?'person':'people'}`:'No one yet'}
    if(t.id==='loc'){const n=H.all('loc').length,o=H.all('op').length;return n||o?`${n} location${n===1?'':'s'}${o?` · ${o} set operation${o===1?'':'s'}`:''}`:'No locations yet'}
    if(t.id==='onset'){const nd=H.all('day').length,n=H.all('os').length;return nd?(n?`${n} of ${nd} days started`:`${nd} day packet${nd===1?'':'s'} ready`):'The day\'s packet'}
    if(t.id==='budget'){const r=H.sens&&H.sens('bb');return r&&r.setup&&r.setup.done?(r.setup.cap?'Cap '+Number(r.setup.cap).toLocaleString('en-US',{style:'currency',currency:'USD'}):'Budget started'):'Topsheet · accounts · detail'}
    if(t.id==='fin'){const f=window.GroveBBCash&&H.sens&&H.sens('bbf');if(!f||!(f.src||[]).length)return 'Sources · pledged · received';let F;try{F=GroveBBCash.finFacts()}catch(x){return 'Sources · pledged · received'}const m=n=>Number(n).toLocaleString('en-US',{style:'currency',currency:'USD'});return `${m(F.pl)} pledged · ${m(F.got)} received`}
    if(t.id==='needs'){const n=H.all('nd').length;let due=0;try{due=window.GroveNeeds?GroveNeeds.due():0}catch(x){}return n?`${n} need${n===1?'':'s'}${due?` · ${due} due this week`:''}`:'Props · wardrobe · set · gear'}
    if(t.id==='clear'){let s='';try{s=window.GroveClear?GroveClear.tile():''}catch(x){}return s||'Releases · clearances · forms'}
    if(t.id==='dpr'){const nd=H.all('day').length,n=H.all('dpr').length;return nd?(n?`${n} of ${nd} days reported`:'No DPRs yet'):'Daily production reports'}
    if(t.id==='call'){const nd=H.all('day').length,ns=H.all('cs').filter(r=>r.d&&Object.keys(r.d.sent||{}).length).length;return nd?(ns?`${ns} of ${nd} days sent`:`${nd} shoot day${nd===1?'':'s'} · none sent yet`):'Call sheets'}return ''}
  function tile(t){if(!t.live&&!H.isOwner()&&!H.canSee(t.id))return '';if(!t.live)return `<div class="gtile soon">${e(t.name)}<div class="s">Coming</div></div>`;
    if(!H.canSee(t.id))return '';
    const lv=H.level(t.id);return `<button class="gtile" onclick="GroveShell.tool('${t.id}')">${e(t.name)}<div class="s">${e(sub(t))}</div>${lv==='v'?'<span class="vo">View only</span>':lv==='c'?'<span class="vo">Comment only</span>':''}</button>`}
  const HOME={sched:'pre',seq:'pre',budget:'pre',people:'pre',loc:'pre',clear:'pre',rights:'dev',fin:'dev',call:'phys',dpr:'phys',onset:'phys',needs:'phys',travel:'phys',wrap:'phys',postsch:'post',credits:'post',cues:'post',deliv:'dist',fest:'dist'};
  const homeIn=k=>toolsIn(k).filter(t=>(HOME[t.id]||t.stages[0])===k);
  const row=t=>{if(!t.live)return H.isOwner()||H.canSee(t.id)?`<div class="grow soon">${e(t.name)}<span class="s">Coming</span></div>`:'';if(!H.canSee(t.id))return '';const lv=H.level(t.id);
    return `<button class="grow" onclick="GroveShell.tool('${t.id}')">${e(t.name)}<span class="s">${e(sub(t))}</span>${lv==='v'?'<span class="vo">View only</span>':lv==='c'?'<span class="vo">Comment only</span>':''}</button>`};
  const stSel=k=>{const s=st(k);return H.isOwner()?`<select aria-label="Stage status" onchange="GroveShell.setStage('${k}',this.value)">${[['off','Not started'],['on','Active'],['done','Done']].map(([v,l])=>`<option value="${v}" ${s===v?'selected':''}>${l}</option>`).join('')}</select>`:`<span>${s==='on'?'Active':s==='done'?'Done':'Not started'}</span>`};
  const toolsIn=k=>D().TOOLS.filter(t=>t.stages.includes(k)&&!(t.travelOnly&&!(H.doc.settings||{}).travel)&&(H.isOwner()||H.canSee(t.id)));
  function sw(k){const s=st(k),own=H.isOwner();if(!own)return '';const b=(v,l,c)=>`<button class="${s===v?c:''}" ${own?`onclick="GroveShell.setStage('${k}','${v}')"`:'disabled'} aria-pressed="${s===v}">${l}</button>`;
    return `<span class="gsw" role="group" aria-label="Stage status">${b('off','Not started','on-n')}${b('on','Active','on-a')}${b('done','Done','on-d')}</span>`}
  function progress(k){const L=[];const tools=toolsIn(k).map(t=>t.id);
    if(tools.includes('sched')){const r=H.all().filter(x=>['scene','day','board','sched'].includes(x.t)).sort((a,b)=>b.up-a.up)[0];
      if(r&&H.all('scene').length)L.push([`Schedule · ${sub(D().tool('sched'))}, updated ${when(r.up)}`,"GroveShell.tool('sched')"])}
    if(tools.includes('seq')){const r=H.all().filter(x=>['shot','seq'].includes(x.t)).sort((a,b)=>b.up-a.up)[0];
      if(r&&H.all('shot').length)L.push([`Shot List · ${sub(D().tool('seq'))}, updated ${when(r.up)}`,"GroveShell.tool('seq')"])}
    return L}
  function lists(k){const p=progress(k);
    return p.length?`<div class="glist"><div class="k">IN PROGRESS</div>${p.map(([t,fn])=>`<a onclick="${fn}">${e(t)}</a>`).join('')}</div>`:''}
  function when(t){if(!t)return '';const d=new Date(t),n=new Date();const sameDay=d.toDateString()===n.toDateString();
    const y=new Date(n);y.setDate(n.getDate()-1);
    return sameDay?'today, '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):d.toDateString()===y.toDateString()?'yesterday':d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}

  // ---------- hub
  function hub(){if(view==='tool'&&GroveBoard.tool())prev={tool:GroveBoard.tool(),page:curPage()};view='hub';stage=null;at({pid:H.id,view:'hub'});const el=$('gShell');el.hidden=false;hideTool();
    const SS=STAGES().filter(([k])=>H.isOwner()||toolsIn(k).length);const w=GroveBoard.where(H.id);const wt=w&&D().tool(w.tool);const stg=H.doc.settings||{};
    const dts=H.all('day').map(r=>r.d&&r.d.s&&r.d.s.date).filter(Boolean);
    const facts=[['STAGE',SS.filter(([k])=>st(k)==='on').map(([k,n])=>n).join(' · ')||'Not started'],H.all('day').length?['SHOOT',`${H.all('day').length} day${H.all('day').length===1?'':'s'}${dts.length?' · '+e(dts[0])+(dts.length>1?' to '+e(dts[dts.length-1]):''):''}`]:null,dayOf()?['TODAY',dayOf().replace(/<[^>]+>/g,'')]:null,stg.sd?['SCRIPT',e(stg.sd.title||stg.sd.file||'Linked')]:null].filter(Boolean);
    el.innerHTML=`<header class="gtop">${header([[H.doc.title||'Untitled production']])}</header>${stageNav(null)}
     <div class="ghero"><div class="in"><div><h1>${e(H.doc.title||'Untitled production')}</h1><div class="facts">${facts.map(([k,v])=>`<div><b>${k}</b>${v}</div>`).join('')}</div></div>
       ${wt&&wt.live&&H.canSee(wt.id)?`<button class="go" onclick="GroveShell.tool('${wt.id}',${JSON.stringify(w.page||'').replace(/"/g,'&quot;')})"><span>WHERE YOU LEFT OFF</span>${e(wt.name)}${w.page&&w.page!==wt.name?' · '+e(w.page):''}</button>`:''}</div></div>
     <main class="glanesw">${H.isOwner()&&!stg.sd?`<div class="gnoscr"><b>No script yet</b><a onclick="GroveTeam.settings('script')">Link from Script Desk</a><a onclick="GroveScript.pick(GroveShell.handle()).then(r=>{if(r)GroveShell.hub()})">Import a Final Draft file or PDF</a></div>`:''}
      <div class="glanes">${SS.map(([k,n],i)=>{const s=st(k);return `<section class="glane ${s==='on'?'on':s==='done'?'done':'off'}"><div class="glh"><div class="gln">${String(STAGES().findIndex(x=>x[0]===k)+1).padStart(2,'0')}</div><a class="t" onclick="GroveShell.stage('${k}')">${e(n)}</a><div class="glst">${stSel(k)}</div></div>${homeIn(k).map(row).join('')}</section>`}).join('')}</div>
      ${window.GroveTeam?GroveTeam.sharedHTML():''}
     </main>`;
    el.scrollTop=0;if(window.GroveTeam)GroveTeam.afterHub()}
  function dayOf(){const f=(H.doc.settings||{}).first;const n=H.all('day').length;if(!f||!n)return '';const d0=new Date(f+'T00:00:00');const k=Math.floor((Date.now()-d0)/864e5)+1;
    return k>=1&&k<=n?`<span style="font-size:12px;font-weight:700">Day ${k} of ${n}</span>`:''}

  // ---------- stage page
  function stagePage(k){view='stage';stage=k;pin=k;at({pid:H.id,view:'stage',stage:k});const el=$('gShell');el.hidden=false;hideTool();
    el.innerHTML=`<header class="gtop">${header([[H.doc.title||'Untitled production','GroveShell.hub()'],[D().stageName(k)]])}</header>${stageNav(k)}
     <div class="ghero"><div class="in"><div><h1>${e(D().stageName(k))}</h1><div class="facts"><div><b>PRODUCTION</b>${e(H.doc.title||'')}</div><div class="glane ${st(k)==='on'?'on':st(k)==='done'?'done':'off'}" style="border:0;background:none"><div class="glh" style="padding:0;border:0"><b style="display:block;font:900 10px Lato,sans-serif;letter-spacing:.1em;color:#e8915a;margin-bottom:2px">STATUS</b>${stSel(k)}</div></div></div></div></div></div>
     <main class="glanesw"><div class="gstage"><div class="card"><h3>TOOLS</h3>${homeIn(k).map(row).join('')||'<div class="grow soon">Nothing here yet</div>'}</div>
      <div style="display:flex;flex-direction:column;gap:20px">${(()=>{const o=toolsIn(k).filter(t=>t.live&&H.canSee(t.id)&&(HOME[t.id]||t.stages[0])!==k);return o.length?`<div class="card"><h3>ALSO USED IN THIS STAGE</h3><div class="also">${o.map(t=>`<a onclick="GroveShell.tool('${t.id}')">${e(t.name)}</a>`).join('')}</div></div>`:''})()}
      ${progress(k).length?`<div class="card"><h3>IN PROGRESS</h3>${progress(k).map(([t,fn])=>`<button class="grow" style="font-weight:400" onclick="${fn}">${e(t)}</button>`).join('')}</div>`:''}</div></div></main>`;el.scrollTop=0}

  // ---------- inside a tool: the Board program draws the page, the shell draws the header and stage row
  function toolChrome(){if(!H)return;const top=document.querySelector('.top');if(!top)return;const t=D().tool(GroveBoard.tool());if(!t)return;
    top.hidden=false;top.className='top gtop';
    top.innerHTML=`<button class="sbt" title="Show or hide the menu" aria-label="Show or hide the menu" onclick="GroveShell.side()">☰</button>`+header([[H.doc.title||'Untitled production','GroveShell.hub()'],[t.name]],true);const lv=H.level(t.id);
    const w=document.querySelector('.wrap');if(w)w.classList.toggle('collapsed',localStorage.getItem('g.side')==='0');
    if(lv==='v'||lv==='c'){const c=top.querySelectorAll('.gcr');const last=c[c.length-1];if(last)last.insertAdjacentHTML('afterend',`<span class="vo">${lv==='v'?'View only':'Comment only'}</span>`)}
    document.body.classList.toggle('gro',lv==='v'||lv==='c');
    let row=$('gStgRow');if(!row){row=document.createElement('div');row.id='gStgRow';top.after(row)}
    const cs=curStage();const sig=cs+'|'+t.id+'|'+STAGES().map(([k])=>st(k)).join('')+'|'+toolsIn(cs||'pre').length;
    row.hidden=false;if(row.dataset.sig!==sig){row.dataset.sig=sig;row.innerHTML=stageNav(cs)}try{urBtns()}catch(x){}
    const sv=$('saveSt');if(sv&&!sv.textContent)sv.textContent=H.pending()?'Saving…':'Saved'}
  function hideTool(){const row=$('gStgRow');if(row)row.hidden=true}

  // ---------- opening
  async function open(pid){ensure();if(window.GroveHome)GroveHome.hide();await closeCurrent();
    const el=$('gShell');el.hidden=false;el.innerHTML='<div class="gbusy">Opening…</div>';
    const h=D().open(pid);try{await h.ready}catch(x){el.hidden=true;toast(x&&x.code==='not-found'?'That production no longer exists, or you were removed from it.':'That production couldn’t be opened. Check your connection.');GroveHome.render();return}
    H=h;H.dateStart();
    wire(H);
    const w=GroveBoard.where(pid);const team=(H.doc.memberIds||[]).length>1;
    let changes=[];if(team&&H.lastVisit()){changes=await H.changesSince(H.lastVisit());
      // comments that flag me with @name
      const men=await H.comments.mentions(H.lastVisit());
      changes=changes.concat(men.map(c=>({ar:c.ar,on:c.on||'',men:true,who:c.who,at:c.at,notes:['Mentioned you'+(c.on&&window.GroveComments?' on '+GroveComments.short(c.on):'')+': “'+String(c.text).slice(0,90)+(c.text.length>90?'…':'')+'”']}))).sort((a,b)=>b.at-a.at)}
    if(!w&&!changes.length){hub();H.markSeen();return}
    hub();prompt(w,changes)}
  function wire(h){GroveBoard.sdWatch(h);h.on(ids=>{if(H!==h)return;if(ids.includes('$gone')){toast('This production was deleted, or you were removed from it.');home();return}
      if(ids.includes('$prod')){if(!H.member()&&!H.isOwner()){toast('You were removed from this production.');home();return}if(view==='team'&&!$('gShell').hidden){if(window.GroveTeam)GroveTeam.redraw()}else if(view==='hub'&&!$('gShell').hidden)hub();else if(view==='stage'&&!$('gShell').hidden)stagePage(stage);else if(GroveBoard.tool())toolChrome()}});}
  function prompt(w,changes){const t=w&&D().tool(w.tool);
    const box=document.createElement('div');box.className='gpr';box.id='gPrompt';
    box.innerHTML=`<div class="bx" role="dialog" aria-label="Open ${e(H.doc.title)}"><h2>${e(H.doc.title)}</h2><div class="opts">
      ${t?`<button class="op" onclick="GroveShell.resume()">Where you left off<span>${e(t.name)}${w.page&&w.page!==t.name?' · '+e(w.page):''}</span></button>`:''}
      <button class="op" onclick="GroveShell.closePrompt()">Hub<span>Every stage and tool</span></button>
      ${changes.length?`<button class="op" onclick="GroveShell.review()">Review changes<span>${changes.length} change${changes.length===1?'':'s'} since your last visit</span></button>`:''}</div></div>`;
    box.onclick=ev=>{if(ev.target===box)closePrompt()};document.body.appendChild(box);box._changes=changes;box._w=w}
  function closePrompt(){const b=$('gPrompt');if(b)b.remove();if(H)H.markSeen()}
  function resume(){const b=$('gPrompt');const w=b&&b._w;closePrompt();if(w)tool(w.tool,w.page)}
  function review(){const b=$('gPrompt');if(!b)return;const ch=b._changes||[];const by={};
    ch.forEach((c,i)=>{c.i=i;const k=c.men?'Mentions':c.ar==='base'?'Scenes, days, cast & locations':(D().tool(c.ar)||{name:c.ar}).name;(by[k]=by[k]||[]).push(c)});
    b.querySelector('.bx').innerHTML=`<h2>Changes since your last visit</h2>${Object.entries(by).map(([k,L])=>`<div class="grp">${e(k)}</div>${L.slice(0,30).map(c=>`<button class="ch" onclick="GroveShell.openChange(${c.i})"><span>${e(c.notes&&c.notes.length?c.notes.join('; '):c.n+' item'+(c.n===1?'':'s')+' changed')}</span><span class="w">${e(c.who||'')} · ${e(when(c.at))}</span></button>`).join('')}`).join('')}
      <div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="op" style="padding:8px 14px;font-size:13px" onclick="GroveShell.closePrompt()">Done</button></div>`}
  function openChange(i){const b=$('gPrompt');const c=b&&(b._changes||[])[i];closePrompt();if(!c)return;const t=c.ar==='seq'?'seq':'sched';tool(t);
    if(c.men&&window.GroveComments)GroveComments.show(t,c.on)}

  function tool(id,pg){if(id==='fin'){if(window.GroveBBCash)GroveBBCash.openFin();if(window.GroveBB)GroveBB.go('Cash Flow & Financing');id='budget'}const t=D().tool(id);if(!t||!t.live||!H)return;const b=$('gPrompt');if(b)b.remove();
    const was=view==='tool'?GroveBoard.tool():null;if(was&&was!==id)prev={tool:was,page:curPage()};
    view='tool';at({pid:H.id,view:'tool'});$('gShell').hidden=true;GroveBoard.show(H,id,pg)}
  function back(){if(!prev||!H)return;const p=prev;tool(p.tool,p.page)}
  // after a refresh: straight back to the production and page this tab was on (no prompt)
  let restored=false,restoring=false;
  function restore(){if(restored)return false;restored=true;const a=atGet();if(!a||!a.pid)return false;restoring=true;
    (async()=>{ensure();if(window.GroveHome)GroveHome.hide();const el=$('gShell');el.hidden=false;el.innerHTML='<div class="gbusy">Opening…</div>';
      let h=null;for(let n=0;n<4&&!h;n++){const t=D().open(a.pid);try{await t.ready;h=t}catch(x){try{await t.close()}catch(y){}
          if(x&&(x.code==='not-found'||x.code==='permission-denied')){at(null);break}if(n<3)await new Promise(r=>setTimeout(r,1500))}}
      restoring=false;
      if(!h){el.hidden=true;if(atGet())toast('That production couldn’t be opened. Check your connection.');GroveHome.render();return}
      H=h;H.dateStart();wire(H);H.markSeen();
      if(a.view==='tool'){const w=GroveBoard.where(a.pid);const t=w&&D().tool(w.tool);if(t&&t.live&&H.canSee(t.id)){tool(w.tool,w.page);return}}
      if(a.view==='stage'&&a.stage&&STAGES().some(([k])=>k===a.stage)){stagePage(a.stage);return}
      hub()})();return true}
  async function closeCurrent(){prev=null;const b=$('gPrompt');if(b)b.remove();if(GroveBoard.tool()||GroveBoard.handle())await GroveBoard.leave();if(H){await H.close();H=null}}
  async function home(){at(null);prev=null;pin=null;await closeCurrent();const el=$('gShell');if(el)el.hidden=true;hideTool();const top=document.querySelector('.top');if(top)top.hidden=true;GroveHome.render()}

  // ---------- Jump to (⌘K)
  function jump(){if(!H)return;const j=$('gJump');j.hidden=false;
    j.innerHTML=`<div class="bx" role="dialog" aria-label="Jump to"><label><span>JUMP TO</span><input id="gJq" autocomplete="off" aria-label="Jump to" oninput="GroveShell.jumpQ(this.value)"></label><div class="res" id="gJr"></div>
     <div class="ft"><span><b>↑ ↓</b> move</span><span><b>return</b> open</span><span><b>esc</b> close</span></div></div>`;
    j.onclick=ev=>{if(ev.target===j)j.hidden=true};jumpQ('');setTimeout(()=>$('gJq').focus(),10)}
  function jumpQ(q){q=q.trim().toLowerCase();const m=s=>!q||String(s).toLowerCase().includes(q);const G=[];
    if(!q&&prev&&D().tool(prev.tool)&&!(view==='tool'&&GroveBoard.tool()===prev.tool))G.push(['BACK TO',[{l:D().tool(prev.tool).name+(prev.page&&prev.page!==D().tool(prev.tool).name?' · '+prev.page:''),w:'Where you just were',n:1,go:'GroveShell.back()'}]]);
    const tools=D().TOOLS.filter(t=>t.stages.length&&m(t.name)&&!(t.travelOnly&&!(H.doc.settings||{}).travel)).map(t=>({l:t.name,w:t.live?D().stageName(t.stages[t.stages.length-1]):'Coming',soon:!t.live,go:t.live?`GroveShell.tool('${t.id}')`:''}));
    G.push(['TOOLS',tools]);
    G.push(['STAGES',STAGES().filter(([k,n])=>m(n)).map(([k,n])=>({l:n,w:st(k)==='on'?'Active':st(k)==='done'?'Done':'Not started',n:1,go:`GroveShell.stage('${k}')`}))]);
    if(q){const sc=H.all('scene').map(r=>r.d).filter(d=>d&&d.s&&m('sc '+d.k+' '+(d.s.ie||'')+' '+(d.s.set||'')+' '+(d.s.syn||''))).slice(0,8)
        .map(d=>({l:`Sc ${d.k} · ${d.s.ie||''} ${d.s.set||''}`,w:'Schedule',go:`GroveShell.scene('${e(String(d.k).replace(/'/g,"\\'"))}')`}));
      G.push(['SCENES',sc]);
      const days=H.all('day').map(r=>r.d).filter(d=>d&&m('day '+d.k+' '+((d.s||{}).date||''))).slice(0,6).map(d=>({l:`Day ${d.k}${d.s&&d.s.date?' · '+d.s.date:''}`,w:'Schedule',go:`GroveShell.tool('sched','Schedule')`}));
      G.push(['DAYS',days]);
      const cast=H.all('cast').map(r=>r.d).filter(d=>d&&d.s&&m((d.s.ch||'')+' '+(d.s.actor||''))).slice(0,6).map(d=>({l:`${d.s.ch}${d.s.actor?' · '+d.s.actor:''}`,w:'Schedule',go:`GroveShell.tool('sched','Setup')`}));
      G.push(['CAST',cast])}
    jumpItems=[];const html=G.filter(g=>g[1].length).map(([g,L])=>`<div class="g">${g}</div>`+L.map(x=>{const i=jumpItems.length;jumpItems.push(x);
      return `<button class="it ${i===0?'on':''}" data-i="${i}" ${x.soon?'disabled':`onclick="GroveShell.jumpGo(${i})"`}>${x.soon?e(x.l):`<b>${e(x.l)}</b>`}<span class="w ${x.n||x.soon?'n':''}">${e(x.w)}</span></button>`}).join('')).join('');
    jumpSel=jumpItems.findIndex(x=>!x.soon);$('gJr').innerHTML=html||'<div class="none">Nothing matches.</div>';mark()}
  function mark(){document.querySelectorAll('#gJr .it').forEach(b=>b.classList.toggle('on',+b.dataset.i===jumpSel));const on=document.querySelector('#gJr .it.on');if(on)on.scrollIntoView({block:'nearest'})}
  function jumpKey(ev){if(ev.key==='Escape'){$('gJump').hidden=true;return}
    const nx=d=>{let i=jumpSel;for(let k=0;k<jumpItems.length;k++){i=(i+d+jumpItems.length)%jumpItems.length;if(!jumpItems[i].soon)return i}return jumpSel};
    if(ev.key==='ArrowDown'){ev.preventDefault();jumpSel=nx(1);mark()}else if(ev.key==='ArrowUp'){ev.preventDefault();jumpSel=nx(-1);mark()}
    else if(ev.key==='Enter'){ev.preventDefault();jumpGo(jumpSel)}}
  function jumpGo(i){const x=jumpItems[i];if(!x||x.soon)return;$('gJump').hidden=true;new Function(x.go)()}

  // ---------- New production
  let np=null;
  async function newProduction(){ensure();if(window.GroveHome)GroveHome.hide();np={title:'',places:[{country:'United States',state:'',city:''}],start:'pre',sd:'',days:'',first:''};
    const el=$('gShell');el.hidden=false;hideTool();drawNP();
    // the person's Script Desk scripts
    try{const col=CFAccount.collection('scriptdesk');const [a,b]=await Promise.all([col.where('kind','==','m').get(),col.where('kind','==','lm').get()]);const ls={};b.docs.forEach(d=>ls[d.id.slice(2)]=d.data());
      np.scripts=a.docs.map(d=>Object.assign({id:d.id.replace(/^m_/,'')},d.data())).filter(m=>ls[m.id]).sort((x,y)=>(y.updated||0)-(x.updated||0)).map(m=>({id:m.id,title:m.title||'Untitled',draft:(ls[m.id]||{}).draft||''}))}
    catch(x){np.scripts=[]}if(np&&!$('gShell').hidden)drawNP()}
  const US=['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','District of Columbia','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming','Puerto Rico'];
  function drawNP(){const el=$('gShell');const u=(CFAccount.user()||{});const ini=((u.displayName||u.email||'?').trim()[0]||'?').toUpperCase();
    const pl=np.places.map((p,i)=>{const us=p.country.trim().toLowerCase()==='united states';
      return `<div class="box"><label><span>Country</span><input value="${e(p.country)}" oninput="GroveShell.np('places.${i}.country',this.value,1)" aria-label="Country"></label>
       <label><span>${us?'State':'State or region'}</span>${us?`<select onchange="GroveShell.np('places.${i}.state',this.value)"><option value="">—</option>${US.map(s=>`<option ${p.state===s?'selected':''}>${s}</option>`).join('')}</select>`:`<input value="${e(p.state)}" oninput="GroveShell.np('places.${i}.state',this.value)">`}</label>
       <label><span>City</span><input value="${e(p.city)}" oninput="GroveShell.np('places.${i}.city',this.value)"></label>
       ${np.places.length>1?`<button class="x" aria-label="Remove this place" onclick="GroveShell.npDel(${i})">×</button>`:''}</div>`}).join('');
    el.innerHTML=`<header class="gtop"><a class="mk" onclick="GroveShell.home()"><img src="grove-mark.png" alt="">The Grove</a><span class="gsl">/</span><span class="gcr">New production</span></header>
     <div class="gnp"><h1>New production</h1>
      <label class="f"><span>Title</span><input class="big" id="gnT" value="${e(np.title)}" oninput="GroveShell.np('title',this.value)" onkeydown="if(event.key==='Enter')GroveShell.npCreate()"></label>
      <section class="f"><div class="opt"><span style="font-weight:900">Where are you shooting?</span><span>Optional</span></div>${pl}
       <a style="font-weight:900" onclick="GroveShell.npAdd()">+ Add another place</a></section>
      <section class="f"><span>Starting in</span><div class="gseg">${STAGES().map(([k,n])=>`<button class="${np.start===k?'on':''}" onclick="GroveShell.np('start','${k}',1)">${e(n)}</button>`).join('')}</div></section>
      <section class="f"><div class="opt"><span style="font-weight:900">Script</span><span>Optional</span></div>
       <div class="box" style="grid-template-columns:1fr"><label><span>Link from Script Desk</span><select onchange="GroveShell.np('sd',this.value);if(this.value)GroveShell.np('fd',null,1)"><option value="">None</option>${(np.scripts||[]).map(s=>`<option value="${e(s.id)}" ${np.sd===s.id?'selected':''}>${e(s.title)}${s.draft?' · '+e(s.draft):''}</option>`).join('')}</select></label>
       ${np.scripts&&!np.scripts.length?'<div style="font-size:12.5px">No scripts in your Script Desk account yet.</div>':''}
       <div class="npfd">${np.fd?`<span><b>${e(np.fd.o.file)}</b> · ${np.fd.n} scene${np.fd.n===1?'':'s'}</span><a onclick="GroveShell.np('fd',null,1)">Remove</a>`:`<span>or</span><a onclick="GroveShell.npFd()">Import a Final Draft file (.fdx) or PDF</a>`}</div></div></section>
      <section class="f"><div class="opt"><span style="font-weight:900">Shoot days</span><span>Optional · add later here or in the Schedule</span></div>
       <div class="box"><label><span>Number of days</span><input inputmode="numeric" value="${e(np.days)}" oninput="GroveShell.np('days',this.value)"></label><label><span>First shoot day</span><input type="date" value="${e(np.first)}" onchange="GroveShell.np('first',this.value)"></label></div></section>
      <div class="foot"><button class="go" id="gnGo" onclick="GroveShell.npCreate()">Create production</button><button class="cancel" onclick="GroveShell.home()">Cancel</button><span class="err" id="gnErr"></span></div></div>`;
    void ini}
  function npSet(path,v,redraw){const ks=path.split('.');let o=np;for(let i=0;i<ks.length-1;i++)o=o[ks[i]];o[ks[ks.length-1]]=v;if(redraw)drawNP()}
  async function npCreate(){const t=(np.title||'').trim();if(!t){$('gnT').focus();$('gnErr').textContent='Type a title first.';return}
    const days=Math.max(0,Math.min(200,parseInt(np.days,10)||0));const go=$('gnGo');go.disabled=true;go.textContent='Creating…';
    const places=np.places.map(p=>({country:p.country.trim(),state:p.state.trim(),city:p.city.trim()})).filter(p=>p.country||p.state||p.city);
    const sdm=np.sd&&(np.scripts||[]).find(s=>s.id===np.sd);const fd=np.fd||null;let pid;
    try{pid=await D().create({title:t,places,start:np.start,days:days||null,first:np.first||''})}
    catch(x){go.disabled=false;go.textContent='Create production';$('gnErr').textContent=x&&x.code==='permission-denied'?'Your account storage refused it. The new security rules may not be published yet.':'Couldn’t create it. Check your connection.';return}
    np=null;ensure();const h=D().open(pid);await h.ready;H=h;wire(h);
    // starting days, and the first shoot day on the calendar
    if(days||sdm||fd){const st=emptyState();if(days){st.DAYS={};st.BOARD={};for(let k=1;k<=days;k++){st.DAYS[k]={date:'',call:420,sunset:1020,crew:null};st.BOARD[k]=freshDay()}}
      if(np===null&&days&&places)void 0;
      const first=h.doc.settings.first;if(first){st.P.cal=Object.assign({start:'',week:[false,true,true,true,true,true,true],off:[],holidays:[],travel:[],city:'New York, NY',lat:40.7128,lng:-74.006,events:[],deadlines:[]},st.P.cal||{},{start:first})}
      await GroveBoard.seed(h,st,{sd:null})}
    if(window.GroveRemind)await GroveRemind.seedNew(h);
    if(window.GroveSheets)GroveSheets.seedNew(h);
    if(sdm){try{await GroveBoard.sdLink(h,sdm.id)}catch(x){console.warn('script desk',x)}}
    if(fd){try{await GroveBoard.fdLink(h,fd.o)}catch(x){console.warn('import',x)}}
    hub();if(fd)GroveScript.done(fd,false)}

  window.GroveShell={isNYU:()=>isNYU(),open,hub,stage(k){if(!H)return;if(GroveBoard.tool()){if(view==='tool')prev={tool:GroveBoard.tool(),page:curPage()};GroveBoard.leave().then(()=>stagePage(k))}else stagePage(k)},
    back,restore,busy:()=>!!H||restoring,subToggle,hover,pin(k){pin=k},
    tool,home,jump,jumpQ,jumpGo,toolChrome,resume,review,closePrompt,openChange,newProduction,np:npSet,npCreate,
    async npFd(){const r=await GroveScript.pick(null);if(r&&np){np.fd=r;np.sd='';drawNP()}},
    npAdd(){np.places.push({country:'United States',state:'',city:''});drawNP()},npDel(i){np.places.splice(i,1);drawNP()},
    async setStage(k,v){if(!H||!H.isOwner())return;await H.setStage(k,v);if(view==='hub')hub();else stagePage(stage)},
    scene(k){tool('sched','Scene Data');try{sdSel=k;render()}catch(x){}},
    acct(){document.querySelectorAll('.gtop .menu').forEach(m=>m.hidden=true);GroveHome.settings()},
    async signOut(){at(null);await closeCurrent();const el=$('gShell');if(el)el.hidden=true;GroveHome.signOut()},
    side(){const w=document.querySelector('.wrap');if(!w)return;const c=w.classList.toggle('collapsed');try{localStorage.setItem('g.side',c?'0':'1')}catch(x){}},
    handle:()=>H,header:(c,t)=>header(c,t),stageRowHTML:c=>stageRow(c),ensure,setView(v){if(view==='tool'&&v!=='tool'&&GroveBoard.tool())prev={tool:GroveBoard.tool(),page:curPage()};view=v},hideTool,US,
    async leaveTool(){if(GroveBoard.tool())await GroveBoard.leave()},
    // the sample, as a production of its own
    async sample(){const S=window.GroveSample;const pid=await D().create({title:S?S.title:'Sample · Half Light',start:'pre'});ensure();const h=D().open(pid);await h.ready;H=h;wire(h);
      if(S){await S.make(h)}else{const s=clone(SAMPLE);await GroveBoard.seed(h,s,{sd:null});if(window.GroveTravel)GroveTravel.sample(h)}
      await h.flush();hub()}};
})();
