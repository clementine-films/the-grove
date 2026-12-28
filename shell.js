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
  .gnoscr{display:flex;gap:18px;align-items:baseline;flex-wrap:wrap;background:#fff;border:1px solid #d9d2c4;border-left:4px solid #bd5103;padding:12px 16px;margin-bottom:22px;font-size:14px}
  .gnoscr a{font-weight:900;color:#bd5103;cursor:pointer;text-decoration:underline}
  .npfd{display:flex;gap:12px;align-items:baseline;font-size:13px;margin-top:8px}.npfd a{font-weight:900;color:#bd5103;cursor:pointer;text-decoration:underline}
#gShell{position:fixed;inset:0;z-index:140;background:#fbf9f5;color:#111;font:13px/1.45 Lato,sans-serif;overflow:auto}
#gShell[hidden]{display:none}
#gShell a{color:#bd5103;text-decoration:none;cursor:pointer}
#gShell button,#gJump button{font-family:Lato,sans-serif;cursor:pointer}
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
#gJump .g{padding:10px 18px 4px;font-weight:900;font-size:12px}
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
.gnp .go{background:#bd5103;color:#fff;padding:10px 18px;font-weight:900;border:0;font-size:13px}.gnp .go:disabled{opacity:1}
.gnp .cancel{background:none;border:0;color:#111;font-weight:700;font-size:13px}
.gnp .err{color:#b00012;font-weight:700}
.gbusy{padding:60px 24px;text-align:center;font-weight:700}
/* stage pages + hub tiles (every class prefixed sp-) */
#gShell[data-sp]:not([hidden]){display:flex;flex-direction:column}
#gShell main.sp-main{max-width:none;margin:0;padding:0;flex:1 0 auto;display:flex;flex-direction:column}
.sp-pg{flex:1 0 auto;background:#fbf9f5}.sp-pg.sp-post{background:#fff;border:4px solid #111}
.sp-hero{background:#161616;color:#f6efe3;padding:16px 24px;border-top:1px solid #2c2c2c;display:flex;align-items:center;gap:12px 14px;flex-wrap:wrap}
#gShell .sp-hero h1{font:600 32px/1.1 "EB Garamond",serif;margin:0 6px 0 0;color:#f6efe3}#gShell .sp-post .sp-hero h1{font-size:25px}
.sp-hero .gsw{margin:0;border-color:#f6efe3}.sp-hero .gsw button{background:none;color:#f6efe3}.sp-hero .gsw button+button{border-left-color:#f6efe3}
.sp-hero .gsw button.on-a{background:#bd5103;color:#fff}.sp-hero .gsw button.on-n,.sp-hero .gsw button.on-d{background:#f6efe3;color:#111}
.sp-lb{white-space:nowrap;font:700 13px Lato,sans-serif;color:#fff;margin-left:6px}
.sp-stg{display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap}
#gShell .sp-bb{margin-left:auto;background:#f3e7d2;color:#111;border:1.5px solid #f3e7d2;padding:6px 12px 6px 8px;font:900 13px Lato,sans-serif;display:flex;gap:8px;align-items:center;white-space:nowrap;position:relative}
#gShell .sp-hb{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}#gShell .sp-hb .sp-bb{margin-left:0}
#gShell .sp-bb:hover{background:#fff;border-color:#fff}.sp-bb svg{width:40px;height:40px;display:block}
.sp-bd{padding:26px 24px 60px}
.sp-row{display:flex;gap:16px 14px;align-items:flex-start;flex-wrap:wrap}.sp-br{flex-basis:100%;height:4px}
#gShell .sp-t{display:block;width:150px;background:none;border:0;padding:0;text-align:center;font:900 12.5px/1.25 Lato,sans-serif;color:#111!important;position:relative;text-decoration:none}
.sp-i{width:150px;height:128px;box-sizing:border-box;border:1.5px solid #111;background:#f3e7d2;display:flex;align-items:center;justify-content:center;margin-bottom:9px;position:relative;box-shadow:inset 0 0 0 4px #f3e7d2,inset 0 0 0 5px #111,0 5px 12px rgba(0,0,0,.24);transition:transform .12s,box-shadow .12s}
.sp-i svg{width:108px;height:108px;display:block}
.sp-t.sp-new .sp-i{background:#111;box-shadow:inset 0 0 0 4px #111,inset 0 0 0 5px #f3e7d2,0 5px 12px rgba(0,0,0,.3)}
button.sp-t:hover .sp-i,a.sp-t:hover .sp-i,button.sp-t:focus-visible .sp-i{transform:translateY(-2px);box-shadow:inset 0 0 0 4px #f3e7d2,inset 0 0 0 5px #111,0 9px 18px rgba(0,0,0,.3)}
button.sp-t.sp-new:hover .sp-i,button.sp-t.sp-new:focus-visible .sp-i{box-shadow:inset 0 0 0 4px #111,inset 0 0 0 5px #f3e7d2,0 9px 18px rgba(0,0,0,.36)}
.sp-t.sp-dim .sp-i{opacity:1}.sp-t.sp-soon{cursor:default}
.sp-t.sp-ext .sp-i{background:#f3e7d2;border:2px solid #111;box-shadow:inset 0 0 0 4px #f3e7d2,inset 0 0 0 5px #bd5103,0 7px 16px rgba(0,0,0,.34)}
a.sp-t.sp-ext:hover .sp-i{box-shadow:inset 0 0 0 4px #f3e7d2,inset 0 0 0 5px #bd5103,0 10px 20px rgba(0,0,0,.38)}
.sp-n{display:block}.sp-c{display:block;font-weight:700;font-size:11px;margin-top:2px}
.sp-t .sp-vo{display:inline-block;border:1.5px solid #111;font:700 10.5px Lato,sans-serif;padding:0 5px;margin-top:4px}
.sp-bg{position:absolute;top:-9px;right:-9px;min-width:22px;height:22px;border-radius:11px;background:#b00012;color:#fff;font:900 12px/22px Lato,sans-serif;padding:0 6px;box-sizing:border-box;text-align:center}
.sp-sep{width:1px;background:#111;margin:0 6px;height:128px;flex:none}
.sp-art{margin-top:24px}
.sp-pg.sp-onhub{border:1px solid #111}.sp-pg.sp-onhub.sp-post{border:4px solid #111}#gShell .sp-onhub .sp-hero h1 a{color:#f6efe3}#gShell .sp-onhub .sp-hero h1 a:hover{text-decoration:underline}.sp-onhub .sp-bd{padding-bottom:26px}
.sp-hero>span[style]{color:#f6efe3}
.sp-hero.sp-home{border:1px solid #111;gap:14px 26px;padding:18px 22px}#gShell .sp-home h1{font-size:30px}
.sp-facts{display:flex;gap:10px 28px;flex-wrap:wrap;flex:1 1 0;min-width:220px}.sp-fa{font-size:13px;color:#f6efe3}.sp-fa b{display:block;font:900 12px Lato,sans-serif;color:#fff;margin-bottom:2px}#gShell .sp-fa a{color:#f6efe3;text-decoration:underline;font-weight:700;margin-left:8px}
.sp-map{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:14px;align-items:start}
@media(max-width:1180px){.sp-map{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:780px){.sp-map{grid-template-columns:repeat(2,minmax(0,1fr))}}
.sp-st{background:#fff;border:1px solid #111;padding:14px 14px 10px;display:flex;flex-direction:column;gap:10px;align-items:flex-start;min-width:0}.sp-st.sp-cur{border-top:5px solid #bd5103;padding-top:10px}
#gShell a.sp-sn{font:600 22px/1.15 "EB Garamond",serif;color:#111}#gShell a.sp-sn:hover{text-decoration:underline}.sp-st .gsw{margin:0}
.sp-tl{align-self:stretch;border-top:1px solid #111;margin-top:2px;padding-top:6px}
#gShell .sp-r{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;background:none;border:0;padding:5px 4px;text-align:left;font:900 12.5px/1.25 Lato,sans-serif;color:#111;text-decoration:none}
#gShell button.sp-r:hover,#gShell a.sp-r:hover{background:#f6ece3}.sp-r.sp-soon{cursor:default}.sp-r>span:nth-child(2){flex:1;min-width:0}.sp-r i{display:block;font-style:normal;font-weight:700;font-size:11px}
.sp-r em{font-style:normal;min-width:20px;height:20px;border-radius:10px;background:#b00012;color:#fff;font:900 11.5px/20px Lato,sans-serif;padding:0 6px;box-sizing:border-box;text-align:center;flex:none}
.sp-mi{flex:none;width:44px;height:38px;box-sizing:border-box;border:1.5px solid #111;background:#f3e7d2;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 5px rgba(0,0,0,.2)}.sp-mi.sp-new{background:#111}.sp-mi.sp-x{box-shadow:inset 0 0 0 1.5px #bd5103,0 2px 5px rgba(0,0,0,.2)}.sp-mi svg{width:32px;height:32px;display:block}
.sp-stages{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-top:22px}
.sp-stages>div{background:#fff;border:1px solid #111;padding:12px 14px;display:flex;flex-direction:column;gap:9px;align-items:flex-start}.sp-stages>div.sp-cur{border-width:2.5px;padding:10.5px 12.5px}
#gShell .sp-stages a{font:600 20px/1.15 "EB Garamond",serif;color:#111}#gShell .sp-stages a:hover{text-decoration:underline}.sp-stages .gsw{margin:0}
#gShell .sp-row.sp-hub{gap:14px 12px}#gShell .sp-hub .sp-t{width:108px;font-size:11.5px}.sp-hub .sp-i{width:108px;height:92px;margin-bottom:7px;box-shadow:inset 0 0 0 3px #f3e7d2,inset 0 0 0 4px #111,0 4px 9px rgba(0,0,0,.22)}
.sp-hub .sp-t.sp-new .sp-i{box-shadow:inset 0 0 0 3px #111,inset 0 0 0 4px #f3e7d2,0 4px 9px rgba(0,0,0,.28)}.sp-hub .sp-i svg{width:76px;height:76px}
.sp-dev{display:flex;gap:22px;align-items:flex-start;flex-wrap:wrap}
.sp-tp{width:230px;height:212px;background:#fff;border:1px solid #111;box-shadow:0 5px 12px rgba(0,0,0,.18);font:12px/1.5 "Courier Prime",Courier,monospace;text-align:center;padding:56px 14px 0;box-sizing:border-box;position:relative;overflow:hidden}
.sp-tp b{display:block;font-weight:400;text-decoration:underline;font-size:14px;text-transform:capitalize}.sp-tp i{position:absolute;left:16px;right:16px;bottom:14px;font-style:normal;text-align:left}
.sp-brk{flex:1 1 560px;min-width:0;display:grid;grid-template-columns:repeat(4,1fr);border:1px solid #111;background:#fff}
.sp-f{padding:14px 16px;border-right:1px solid #111;border-bottom:1px solid #111}.sp-f:nth-child(4){border-right:0}
.sp-f b{display:block;font:600 40px/1 "EB Garamond",serif}.sp-f span,.sp-split span,.sp-col h6{font:900 10.5px Lato,sans-serif;letter-spacing:.1em}
.sp-split{grid-column:span 2;padding:14px 16px;border-right:1px solid #111}.sp-split+.sp-split{border-right:0}
.sp-split>span{display:flex;justify-content:space-between}.sp-sb{display:flex;height:18px;border:1.5px solid #111;margin:8px 0 2px}.sp-sb u{display:block;background:#111}.sp-sb u+u{border-left:1.5px solid #111}.sp-lg em{font-style:normal;display:inline-flex;align-items:center;gap:5px}.sp-lg i{width:9px;height:9px;border:1.5px solid #111;box-sizing:border-box;display:inline-block}
.sp-brk3{grid-column:span 4;display:grid;grid-template-columns:1fr 1.15fr;border-top:1px solid #111}.sp-brk3.sp-one{grid-template-columns:1fr}
.sp-col{padding:12px 16px 14px;border-right:1px solid #111;min-width:0}.sp-col:last-child{border-right:0}
.sp-col h6{margin:0 0 6px}.sp-col p{display:flex;justify-content:space-between;gap:12px;margin:0;padding:2.5px 0;font-size:12.5px;font-weight:700}.sp-col p span{font-weight:400;white-space:nowrap}
.sp-mb{display:grid;grid-template-columns:repeat(auto-fill,minmax(196px,1fr));gap:12px 8px;background:#fff;border:1px solid #111;padding:12px}
.sp-mc{min-width:0}.sp-mc h5{margin:0 0 6px;font:900 11px Lato,sans-serif;letter-spacing:.06em;background:#111;color:#fff;padding:4px 7px;display:flex;justify-content:space-between;gap:8px;white-space:nowrap}
.sp-mc.sp-un h5{background:#fff;color:#111;border:1.5px solid #111;padding:2.5px 7px}
.sp-s{height:17px;border:1px solid #111;margin-bottom:2px;font:700 9.5px/16px Lato,sans-serif;padding:0 5px;display:flex;gap:6px;white-space:nowrap;overflow:hidden;color:#111}.sp-s b{font-weight:900;min-width:14px}.sp-s span{overflow:hidden;text-overflow:ellipsis}.sp-s em{font-style:normal;margin-left:auto;font-weight:900}
.sp-days{display:grid;grid-template-columns:repeat(auto-fill,minmax(214px,1fr));gap:8px;align-items:start}
#gShell .sp-d{display:block;text-align:left;background:#fff;border:1.5px solid #111;padding:0;color:#111;font:13px/1.4 Lato,sans-serif}
.sp-d h5{margin:0;padding:6px 10px;font:900 12.5px Lato,sans-serif;border-bottom:1.5px solid #111;display:flex;justify-content:space-between;gap:8px;white-space:nowrap}
.sp-d.sp-on h5{background:#111;color:#fff}
.sp-d dl{margin:0;padding:8px 10px 10px;display:grid;grid-template-columns:auto 1fr;gap:3px 10px;font-size:12px}.sp-d dt{font-weight:900}.sp-d dd{margin:0;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sp-d p{margin:0;padding:6px 10px;border-top:1px solid #111;font-size:11.5px;font-weight:700;display:flex;justify-content:space-between;gap:8px}
.sp-box{background:#fff;border:1px solid #111;padding:30px 14px 14px;overflow:hidden}
.sp-ln{display:grid;grid-template-columns:104px 1fr;align-items:center}.sp-ln>b,.sp-nx>b{font:900 10.5px Lato,sans-serif;letter-spacing:.1em}.sp-ln+.sp-ln{border-top:1px solid #111;margin-top:10px;padding-top:24px}
.sp-tr{position:relative;height:58px;margin:0 70px 0 50px}.sp-tr:before{content:"";position:absolute;left:-50px;right:-70px;top:28px;height:2px;background:#111}
.sp-tr span{position:absolute;top:0;transform:translateX(-50%);text-align:center;font-size:11.5px;font-weight:700;white-space:nowrap}.sp-tr span i{display:block;width:10px;height:10px;margin:7px auto 6px;transform:rotate(45deg);background:#fff;border:2px solid #111;box-sizing:border-box}
.sp-tr span.sp-o i{background:#bd5103;border-color:#bd5103}.sp-tr span.sp-lo{top:-17px}.sp-tr span.sp-lo i{margin-top:24px}
.sp-tr u{position:absolute;top:-4px;bottom:-4px;width:0;border-left:2px dashed #bd5103}
.sp-tr u b{position:absolute;top:-16px;left:-1px;transform:translateX(-50%);font:900 10.5px Lato,sans-serif;letter-spacing:.06em;color:#bd5103;white-space:nowrap}
.sp-nx{display:grid;grid-template-columns:104px repeat(auto-fit,minmax(180px,1fr));border-top:1.5px solid #111;margin:14px -14px -14px}.sp-nx>b{padding:12px 14px}
.sp-nx div{padding:10px 14px;border-left:1px solid #111;font-size:12.5px;display:flex;justify-content:space-between;gap:10px}.sp-nx div b{font-weight:900}
@media(max-width:900px){.sp-brk{grid-template-columns:repeat(2,1fr)}.sp-f:nth-child(2){border-right:0}.sp-f:nth-child(4){border-right:0}.sp-split{grid-column:span 2;border-right:0}.sp-split+.sp-split{border-top:1px solid #111}.sp-brk3{grid-column:span 2;grid-template-columns:1fr}.sp-col{border-right:0}.sp-col+.sp-col{border-top:1px solid #111}
 .sp-sep{display:none}.sp-ln{grid-template-columns:1fr;gap:28px}.sp-nx{grid-template-columns:1fr}.sp-nx div{border-left:0;border-top:1px solid #111}#gShell .sp-bb{margin-left:0}#gShell .sp-hb{margin-left:0}}
@media print{.gtop,.gstg,.gsub{display:none!important}}`;

  let H=null,view='hub',stage=null,jumpSel=0,jumpItems=[],prev=null,pin=null,hov=null;
  // where this tab is, so a refresh comes back to the same place (per browser tab)
  // also kept on the device, so closing the window and reopening the site comes back to the same place
  // opened by an address (grove-alone.js): that production and page, and with alone=1 nothing else of the site
  const AL=()=>window.GroveAlone&&GroveAlone.ask();
  function at(o){if(AL()&&AL().alone)return;if(o&&prev)o.prev=prev;for(const S of [sessionStorage,localStorage]){try{if(o)S.setItem('g.at',JSON.stringify(o));else S.removeItem('g.at')}catch(x){}}}
  function atGet(){if(AL())return {pid:AL().p,view:'tool'};for(const S of [sessionStorage,localStorage]){try{const v=JSON.parse(S.getItem('g.at')||'null');if(v&&v.pid)return v}catch(x){}}return null}
  const curPage=()=>{try{return page}catch(x){return ''}};
  const STAGES=()=>D().STAGES;
  const st=k=>((H&&H.doc&&H.doc.stages)||{})[k]||'off';

  function ensure(){if($('gShell'))return;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
    const el=document.createElement('div');el.id='gShell';el.hidden=true;document.body.appendChild(el);
    const j=document.createElement('div');j.id='gJump';j.hidden=true;document.body.appendChild(j);
    document.addEventListener('keydown',ev=>{
      // 2.4 (K1, C1): ⌘K works on the Productions page too (open a production, an account page, + New production, the sample)
      if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'){const home=window.GroveHome&&GroveHome.shown&&GroveHome.shown();if(home||H){ev.preventDefault();if(home)jumpHome();else jump();return}}
      if(!$('gJump').hidden){jumpKey(ev);return}
      // K22: ← → move between the day cards on the Physical Production page
      if(/^Arrow(Left|Right)$/.test(ev.key)&&!ev.metaKey&&!ev.ctrlKey&&!ev.altKey&&!ev.shiftKey&&view==='stage'&&!$('gShell').hidden&&!$('gPrompt')){const a=document.activeElement;const at=a&&a.closest&&a.closest('.sp-d');if(!at&&a&&a!==document.body)return;
        const C=[...document.querySelectorAll('#gShell button.sp-d')];if(!C.length)return;ev.preventDefault();const i=C.indexOf(at),n=i<0?C.find(x=>x.classList.contains('sp-on'))||C[0]:C[i+(ev.key==='ArrowRight'?1:-1)];if(n){n.focus();n.scrollIntoView({block:'nearest'})}}});
    }

  // ---------- header (hub, stage pages and inside a tool)
  // an NYU production: its own switch in Settings; before it's ever set, a Student Short budget still counts as NYU
  function isNYU(){return isNYU0(H||(window.GroveBoard&&GroveBoard.handle?GroveBoard.handle():null))}
  function isNYU0(H){const st=(H&&H.doc&&H.doc.settings)||{};if('school' in st)return st.school==='NYU';try{const b=H.sens&&H.sens('bb');return !!(b&&b.setup&&b.setup.type==='student')}catch(x){return false}}
  // the header's Shot Plot button opens the production's linked plan (the first one, when several are linked)
  const spKey=()=>(((H&&H.doc&&H.doc.settings||{}).sp||[]).find(x=>x&&x.id)||{}).id||'';
  function spHref(){return window.GroveSPD?GroveSPD.href({key:spKey()}):SP_URL}
  const inis=u=>{const w=String(u.displayName||u.email||'?').replace(/@.*/,'').trim().split(/[\s._-]+/).filter(Boolean);return ((w[0]||'?')[0]+(w.length>1?w[w.length-1][0]:'')).toUpperCase()};
  const canShare=()=>H.isOwner()||((H.member()||{}).ow||[]).length>0;
  const acctRows=()=>`<button onclick="GroveShell.acct()">Account Settings</button><button onclick="GroveShell.shut();GroveSign.open()">My Signature</button><button onclick="GroveShell.signOut()">Sign Out</button>`;
  // one header on every page and tool. A laptop shows the names and the buttons; a phone shows ☰, back, the name, Undo, how saving
  // stands and Producer Hat (grove-shared.css), and everything else is in ☰
  function header(crumbs){const u=(CFAccount.user()||{});const L=crumbs.slice(1),last=L[L.length-1],nm=last?last[0]:'',ttl=H.doc.title||'Untitled production';
    const here=(view==='tool'||view==='stage')&&!!curStage();const lv=view==='tool'&&GroveBoard.tool()?H.level(GroveBoard.tool()):'';const lvn=lv==='v'?'View Only':lv==='c'?'Comment Only':'';
    const sh=nm.replace('Post-Production & Distribution','Post & Distribution');
    return `<button class="gmb" aria-label="Menu${CHN()?', '+CHN()+' new':''}" aria-expanded="false" onclick="GroveShell.drawer()">☰${bdg(CHN())}</button>${backChip()}
     <button class="gpn" ${nm?(here?`onclick="GroveShell.here(this)"`:'data-off="1"'):'onclick="GroveShell.hub()"'}><span>${e(nm?ttl:'The Grove')}${lvn?' · '+lvn:''}</span><b>${e(nm?sh:ttl)}${here?' ▾':''}</b></button>
     <a class="mk" onclick="GroveShell.home()" title="Productions"><img src="grove-mark.png" alt="">The Grove</a>
     <span class="gcrs"><span class="gsl">/</span><a class="gcr" onclick="GroveShell.hub()" title="Hub">${e(ttl)}</a><button class="gcv" id="gPm" aria-label="Production menu" aria-haspopup="true" aria-expanded="false" onclick="GroveShell.pop('prod',this)">▾</button>${isNYU()?`<span class="gnyu" title="NYU production. Change it in Settings.">NYU</span>`:''}${L.map(([n,fn],i)=>`<span class="gsl">/</span>${i===L.length-1&&here?`<button class="gcr gcn" onclick="GroveShell.here(this)" aria-haspopup="true" title="${e(n)}">${e(n)} <i class="cv">▾</i></button>`:fn?`<a class="gcr" onclick="${fn}">${e(n)}</a>`:`<span class="gcr">${e(n)}</span>`}`).join('')}${lvn?`<span class="vo">${lvn}</span>`:''}</span>
     <div class="r"><button class="ur" id="undoB" title="Undo (⌘Z)" aria-label="Undo" onclick="undo()">↶</button><button class="ur" id="redoB" title="Redo (⇧⌘Z)" aria-label="Redo" onclick="redo()">↷</button><span class="sv" id="saveSt" role="status"></span>
     <button class="jump" onclick="GroveShell.jump()">Jump To <b>⌘K</b></button><button class="tl gchg" onclick="GroveShell.changes()">Changes${bdg(CHN())}</button>
     <a class="tl" href="${SD_URL}" target="_blank" rel="noopener">Script Desk</a><a class="tl" href="${e(spHref())}" onclick="return GroveSPD.link(event,'${e(spKey())}')" target="_blank" rel="noopener">Shot Plot</a>
     ${canShare()?`<button class="tl gshare" onclick="GroveTeam.members()">Share</button>`:''}
     <button class="av" id="gAv" aria-label="Account menu" aria-haspopup="true" aria-expanded="false" onclick="GroveShell.pop('acct',this)">${e(inis(u))}</button></div>
     ${H.canSee('hat')?`<button class="hat ghat" onclick="GroveShell.tool('hat')"><span class="hpl">Producer </span>Hat</button>`:''}`}
  const bdg=n=>n?`<span class="gz-bdg" aria-label="${n} waiting for you">${n>99?'99+':n}</span>`:'';
  // what's new since the last visit: today's Review Changes list, opened from the header; its count goes once it has been opened
  let CHG=[],CHS=false;const CHN=()=>CHS?0:CHG.length;
  const chKey=()=>'g.chg.'+(H?H.id:'');
  function chPut(L){CHG=L||[];CHS=!CHG.length;try{sessionStorage.setItem(chKey(),JSON.stringify({L:CHG.slice(0,200),s:CHS}))}catch(x){}}
  function chGet(){CHG=[];CHS=false;try{const o=JSON.parse(sessionStorage.getItem(chKey())||'null');if(o){CHG=o.L||[];CHS=!!o.s}}catch(x){}}
  function changes(){if(!H)return;shut();const o=$('gPrompt');if(o)o.remove();const box=document.createElement('div');box.className='gpr';box.id='gPrompt';box.innerHTML=`<div class="bx" role="dialog" aria-label="Changes"></div>`;box.onclick=ev=>{if(ev.target===box)closePrompt()};document.body.appendChild(box);box._changes=CHG;review();
    CHS=true;chPut2();document.querySelectorAll('.gtop .gchg .gz-bdg,.gtop .gmb .gz-bdg').forEach(b=>b.remove());const b=box.querySelector('.gdn')||box.querySelector('button');if(b)b.focus({preventScroll:true})}
  const chPut2=()=>{try{sessionStorage.setItem(chKey(),JSON.stringify({L:CHG.slice(0,200),s:CHS}))}catch(x){}};
  // how saving stands, in the one place it shows: the words on a wide screen, a mark on a narrow one (✓, a turning arrow, or Offline)
  function saveMark(txt){const el=$('saveSt');if(!el)return;if(txt!=null)el.textContent=txt;const t=el.textContent;const off=!navigator.onLine||/device|offline/i.test(t);el.dataset.s=off?'off':/^Saving/.test(t)?'busy':'ok';el.title=t}
  let svT=0;function savePaint(){clearTimeout(svT);if(!H||!$('saveSt'))return;const n=H.pending();saveMark(n?(navigator.onLine?'Saving…':'Saved on this device'):'Saved');if(n)svT=setTimeout(savePaint,700)}
  addEventListener('online',()=>savePaint());addEventListener('offline',()=>savePaint());
  // ---------- the menus: the production's ▾, the account, and each stage's tools
  let mnK='',mnFrom=null;
  function shut(){const m=$('gMenu');if(m)m.hidden=true;const d=$('gDrw');if(d)d.hidden=true;document.querySelectorAll('[aria-expanded="true"][aria-haspopup],.gmb[aria-expanded="true"]').forEach(b=>{if(b.closest('.gtop,.gstg'))b.setAttribute('aria-expanded','false')});mnK=''}
  function menuBox(){let m=$('gMenu');if(!m){m=document.createElement('div');m.id='gMenu';m.hidden=true;m.setAttribute('role','menu');document.body.appendChild(m)}return m}
  function openMenu(k,btn,html,cls,label){const again=mnK===k;shut();if(again)return null;const m=menuBox();mnK=k;mnFrom=btn;m.className='menu '+cls;m.setAttribute('aria-label',label);m.innerHTML=html;m.hidden=false;btn.setAttribute('aria-expanded','true');place();return m}
  function place(){const m=$('gMenu');if(!m||m.hidden||!mnFrom)return;if(!mnFrom.isConnected){const n=[...document.querySelectorAll(mnFrom.id?'#'+mnFrom.id:`[data-stg="${mnK}"]`)].find(x=>x.getClientRects().length);if(!n){shut();return}mnFrom=n;n.setAttribute('aria-expanded','true')}
    const r=mnFrom.getBoundingClientRect(),w=m.offsetWidth;const top=mnFrom.closest('.gstg')?Math.max(r.bottom,50):Math.max(r.bottom+6,50);m.style.top=top+'px';m.style.left=innerWidth<=700?'':Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';m.style.maxHeight=innerHeight-top-12+'px'}
  addEventListener('resize',()=>{if(innerWidth>700){const d=$('gDrw');if(d&&!d.hidden)shut()}place()});
  function pop(k,btn){const u=(CFAccount.user()||{});openMenu(k,btn,k==='prod'?`<button role="menuitem" onclick="GroveShell.hub()">Hub</button>${H.isOwner()?'<button role="menuitem" onclick="GroveTeam.settings()">Settings</button>':''}${canShare()?'<button role="menuitem" onclick="GroveTeam.members()">Members</button>':''}<button role="menuitem" onclick="GroveShell.home()">Productions</button>`:`<div class="who"><b>${e(u.displayName||'Your account')}</b>${e(u.email||'')}</div>${acctRows()}`,'gm-pop',k==='prod'?'Production menu':'Account menu')}
  function toolRow(t,k){if(!t.live)return H.isOwner()?`<span class="gmt gms"><span class="ic">${ic(t.id,false)}</span><span class="x">${e(t.name)}<em>Coming</em></span></span>`:'';if(!H.canSee(t.id))return '';const cur=view==='tool'&&GroveBoard.tool()===t.id,nw=isNew(t,k);
    return `<button role="menuitem" class="gmt ${cur?'on':''}" ${cur?'aria-current="page"':''} onclick="GroveShell.pin('${k}');GroveShell.tool('${t.id}')"><span class="ic ${nw?'k':''}">${ic(t.id,nw)}</span><span class="x">${tnm(t)}</span>${bdg(NEED[t.id]||0)}</button>`}
  const extRow2=(k,n,u)=>`<a role="menuitem" class="gmt" href="${u}"${spGo(k)} target="_blank" rel="noopener"><span class="ic">${ic(k,false)}</span><span class="x">${n} ↗</span></a>`;
  const extOf=k=>k==='dev'?extRow2('sd','Script Desk',SD_URL):k==='pre'?extRow2('sp','Shot Plot',e(spHref())):'';
  const stTools=k=>toolsIn(k).filter(t=>t.id!=='budget'&&!t.hdr);
  const stgName=k=>isDuo(k)?'Post-Production &amp; Distribution':e(D().stageName(k));
  function stgMenu(k){const T=stTools(k),a=T.filter(t=>isNew(t,k)).map(t=>toolRow(t,k)).join(''),b=T.filter(t=>!isNew(t,k)).map(t=>toolRow(t,k)).join('');const bud=D().tool('budget'),tl=D().tool('tl');
    return `${st(k)==='off'?`<div class="gmh">${e(D().stageName(k))}<span class="gz-tag nc">Not Started</span></div>`:''}<div class="gmc">${extOf(k)||a?`<div>${extOf(k)}${a}</div>`:''}${b?`<div>${b}</div>`:''}</div>
     <div class="gmf"><button role="menuitem" class="p" onclick="GroveShell.stage('${k}')">${stgName(k)}</button>${bud&&bud.live&&H.canSee('budget')?`<button role="menuitem" onclick="GroveShell.pin('${k}');GroveShell.tool('budget')">Budget &amp; Books${bdg(NEED.budget||0)}</button>`:''}${tl&&tl.live&&H.canSee('tl')?`<button role="menuitem" onclick="GroveShell.pin('${k}');GroveShell.tool('tl')">Production Timeline</button>`:''}</div>`}
  // the badges are counted once the menu is up, so it opens at once
  let cnT=0;function recount(then){clearTimeout(cnT);cnT=setTimeout(()=>{if(!H)return;const was=JSON.stringify(NEED);counts();if(JSON.stringify(NEED)!==was)then()},30)}
  function stgOpen(k,btn,kb){if(window.GroveIcons)GroveIcons.ensure();const m=openMenu(k,btn,stgMenu(k),'gm-stg',D().stageName(k));if(!m)return;if(kb){const f=m.querySelector('.gmt.on,button,a');if(f)f.focus()}
    recount(()=>{if(mnK!==k||m.hidden)return;const i=[...m.querySelectorAll('button,a')].indexOf(document.activeElement);m.innerHTML=stgMenu(k);if(i>=0){const f=m.querySelectorAll('button,a')[i];if(f)f.focus()}place()})}
  function here(btn){const k=curStage();if(!k)return;const b=[...document.querySelectorAll(`.gstg [data-stg="${k}"]`)].find(x=>x.getClientRects().length)||btn;stgOpen(k,innerWidth<=700?btn:b)}
  // ---------- ☰ on a phone
  let dwK='';
  function drawer(){const m=$('gDrw');if(m&&!m.hidden){shut();return}shut();dwK=curStage()||'';drawDrw();const b=document.querySelector('.gtop .gmb[aria-expanded]');document.querySelectorAll('.gtop .gmb').forEach(x=>x.setAttribute('aria-expanded','true'));$('gDrw').querySelector('.gdx').focus({preventScroll:true});recount(()=>{if(!$('gDrw').hidden)drawDrw()})}
  function drawDrw(){let d=$('gDrw');if(!d){d=document.createElement('div');d.id='gDrw';d.className='menu';document.body.appendChild(d)}const y=d.scrollTop;if(window.GroveIcons)GroveIcons.ensure();const u=(CFAccount.user()||{});const r=$('redoB'),bud=D().tool('budget'),tl=D().tool('tl');
    const big=(n,fn,x,at)=>`<button class="big" onclick="${fn}" ${at||''}>${n}${x||''}</button>`;d.setAttribute('role','dialog');d.setAttribute('aria-label','Menu');
    d.innerHTML=`<div class="dh"><b>${e(H.doc.title||'Untitled production')}</b>${isNYU()?'<span class="gnyu">NYU</span>':''}<button class="gdx" aria-label="Close" onclick="GroveShell.shut()">✕</button></div>
     ${big('Jump To','GroveShell.shut();GroveShell.jump()')}${big('Changes','GroveShell.changes()',bdg(CHN()))}${r&&!r.disabled&&!r.hidden?big('Redo','GroveShell.shut();redo()'):''}${big('Hub','GroveShell.hub()')}
     ${STAGES().filter(([k])=>H.isOwner()||toolsIn(k).length).map(([k,n])=>{const op=dwK===k,s=st(k);return big(`<i class="cv">${op?'▾':'▸'}</i>${e(n)}`,`GroveShell.dstg('${k}')`,`<span class="v">${s==='on'?'Active':s==='done'?'Done':'Not Started'}</span>`,`aria-expanded="${op}"`)+(op?`<div class="in"><button class="gmt" onclick="GroveShell.stage('${k}')"><span class="x">${stgName(k)}</span></button>${extOf(k)}${stTools(k).slice().sort((a,b)=>isNew(b,k)-isNew(a,k)).map(t=>toolRow(t,k)).join('')}</div>`:'')}).join('')}
     ${tl&&tl.live&&H.canSee('tl')?big('Production Timeline',"GroveShell.tool('tl')"):''}${bud&&bud.live&&H.canSee('budget')?big('Budget &amp; Books',"GroveShell.tool('budget')",bdg(NEED.budget||0)):''}${H.isOwner()?big('Settings','GroveTeam.settings()'):''}${canShare()?big('Share','GroveTeam.members()'):''}${big('Productions','GroveShell.home()')}
     <div class="who"><b>${e(u.displayName||'Your account')}</b>${e(u.email||'')}</div>${acctRows().replace(/<button /g,'<button class="big" ')}`;d.hidden=false;d.scrollTop=y}
  // ↑ ↓ in a menu, Esc closes it and goes back to its button; a click elsewhere, or going anywhere, closes it
  document.addEventListener('keydown',ev=>{const m=$('gMenu'),d=$('gDrw');const box=m&&!m.hidden?m:d&&!d.hidden?d:null;if(!box){const b=ev.target&&ev.target.closest&&ev.target.closest('.gstg [data-stg]');if(b&&ev.key==='ArrowDown'){ev.preventDefault();stgOpen(b.dataset.stg,b,1)}return}
    if(ev.key==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();const f=mnFrom;shut();if(f&&f.isConnected)f.focus({preventScroll:true});return}
    if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){const L=[...box.querySelectorAll('button,a')].filter(x=>x.getClientRects().length);if(!L.length)return;ev.preventDefault();ev.stopImmediatePropagation();const i=L.indexOf(document.activeElement);const n=i<0?(ev.key==='ArrowDown'?0:L.length-1):(i+(ev.key==='ArrowDown'?1:-1)+L.length)%L.length;L[n].focus();return}
    if(ev.key==='Tab'&&box===m)setTimeout(()=>{if(!m.hidden&&!m.contains(document.activeElement))shut()},0)},true);
  document.addEventListener('pointerdown',ev=>{const m=$('gMenu');if(m&&!m.hidden&&!ev.target.closest('#gMenu')&&!(mnFrom&&mnFrom.contains(ev.target))&&!(mnK===curStage()&&ev.target.closest('.gcn,.gpn')))shut()},true);
  document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('#gMenu button,#gMenu a,#gDrw a');if(b)setTimeout(()=>{if(!b.isConnected||$('gMenu')&&$('gMenu').contains(b)||$('gDrw')&&$('gDrw').contains(b))shut()},0)});
  // HB8: what the back button goes to: the tool before this one, or the Hub, stage page or Settings this one was opened from
  function prevTo(){if(!prev||!H)return null;
    if(prev.v==='hub')return view==='hub'?null:{n:'Hub',p:''};
    if(prev.v==='stage')return view==='stage'&&stage===prev.stage||!STAGES().some(([k])=>k===prev.stage)?null:{n:isDuo(prev.stage)?'Post-Production & Distribution':D().stageName(prev.stage),p:''};
    if(prev.v==='team')return view==='team'||!window.GroveTeam||!GroveTeam.canGo(prev)?null:{n:GroveTeam.nameOfView(prev),p:''};
    const t=D().tool(prev.tool);if(!t||!t.live||!H.canSee(t.id)||view==='tool'&&GroveBoard.tool()===prev.tool)return null;return {n:t.name,p:prev.page&&prev.page!==t.name?prev.page:''}}
  function backChip(){const gr=window.GroveGo&&GroveGo.ret();if(gr&&gr.set&&H&&view==='tool')return `<button class="gback" title="Back to Settings" aria-label="Back to Settings" onclick="GroveShell.back()">←<span class="bt"> Settings</span></button>`;if(gr&&H&&view==='tool'){const t=D().tool(gr.t);if(t)return `<button class="gback" title="Back to ${e(t.name)}${gr.p&&gr.p!==t.name?' · '+e(gr.p):''}" aria-label="Back to ${e(t.name)}${gr.p&&gr.p!==t.name?' · '+e(gr.p):''}" onclick="GroveShell.back()">←<span class="bt"> ${e(gr.p&&gr.p!==t.name&&GroveBoard.tool()===gr.t?gr.p:t.name)}</span></button>`}
    const b=prevTo();return b?`<button class="gback" title="Back to ${e(b.n)}${b.p?' · '+e(b.p):''} (⌘K, then return)" aria-label="Back to ${e(b.n)}${b.p?' · '+e(b.p):''}" onclick="GroveShell.back()">←<span class="bt"> ${e(b.n)}</span></button>`:''}
  // the stage a screen belongs to: the stage page you're on, or the open tool's stage (the one you last picked if the tool
  // sits in several, otherwise its latest active stage)
  function curStage(){if(view==='stage')return stage;if(view!=='tool')return null;const id=GroveBoard.tool();if(!id)return null;const t=D().tool(id);if(!t||!t.stages.length)return null;
    if(pin&&t.stages.includes(pin))return pin;const on=t.stages.filter(k=>st(k)==='on');return on.length?on[on.length-1]:t.stages[t.stages.length-1]}
  function stageNav(cur){return `<div class="gstgw"><nav class="gstg" aria-label="Stages">${stageRow(cur)}</nav></div>`}
  function stageRow(cur){return STAGES().filter(([k])=>H.isOwner()||toolsIn(k).length).map(([k,n])=>{const s=st(k);
      return `<button data-stg="${k}" class="${s==='on'?'on':s==='done'?'done':''} ${cur===k?'cur':''}" aria-haspopup="true" aria-expanded="false" onclick="GroveShell.stgOpen('${k}',this,event.detail===0)">${s==='on'?'<span class="dot"></span>':''}${e(n)}${s==='done'?' <span class="ck">✓</span>':''} <i class="cv">▾</i></button>`}).join('')+
    (H.canSee('hat')?`<button class="hat ${view==='tool'&&GroveBoard.tool()==='hat'?'cur':''}" onclick="GroveShell.tool('hat')"><span class="hpl">Producer </span>Hat</button>`:'')}

  // ---------- what each tile says
  function sub(t){if(!t.live)return 'Coming';
    if(t.id==='sched'){const days=H.all('day').length,sc=nSc(H.all('scene').map(r=>r.d));return sc?`${sc} scene${sc===1?'':'s'} · ${days} day${days===1?'':'s'}`:'No scenes yet'}
    if(t.id==='seq'){const n=H.all('shot').length;return n?`${n} shot${n===1?'':'s'}`:'No shots yet'}
    if(t.id==='wrap')return window.GroveWrap?GroveWrap.sub(H):'Close-out';
    if(t.id==='postsch')return window.GrovePost?GrovePost.sub(H):'Timeline';
    if(t.id==='credits')return window.GroveCredits?GroveCredits.sub(H):'Credit list';
    if(t.id==='rights')return window.GroveRights?GroveRights.sub(H):'Owner · chain · registrations';
    if(t.id==='deliv')return window.GroveDeliv?GroveDeliv.sub(H):'Deliveries · assets · press kit';
    if(t.id==='fest')return window.GroveFest?GroveFest.sub(H):'Plan · festivals · submissions';
    if(t.id==='sb'){const n=H.all('sbp').length,m=H.all('sbm').length;return n?`${n} panel${n===1?'':'s'}`:m?`${m} moodboard image${m===1?'':'s'}`:'Moodboard · boards · animatic'}
    if(t.id==='people'){const n=H.all('pp').filter(r=>!(r.d&&r.d.kind==='cast'&&!(r.d.roles||[]).length&&!H.get('cast~'+encodeURIComponent(r.d.ck)))).length;return n?`${n} ${n===1?'person':'people'}`:'No one yet'}
    if(t.id==='loc'){const n=H.all('loc').length,o=H.all('op').length;return n||o?`${n} location${n===1?'':'s'}${o?` · ${o} set operation${o===1?'':'s'}`:''}`:'No locations yet'}
    if(t.id==='onset'){const nd=H.all('day').length,n=H.all('os').length;return nd?(n?`${n} of ${nd} days started`:`${nd} day packet${nd===1?'':'s'} ready`):'The day\'s packet'}
    if(t.id==='budget'){const r=H.sens&&H.sens('bb');return r&&r.setup&&r.setup.done?(r.setup.cap?'Cap '+Number(r.setup.cap).toLocaleString('en-US',{style:'currency',currency:'USD'}):'Budget started'):'Topsheet · accounts · detail'}
    if(t.id==='fin'){const f=window.GroveBBCash&&H.sens&&H.sens('bbf');if(!f||!(f.src||[]).length)return 'Sources · pledged · received';let F;try{F=GroveBBCash.finFacts()}catch(x){return 'Sources · pledged · received'}const m=n=>Number(n).toLocaleString('en-US',{style:'currency',currency:'USD'});return `${m(F.pl)} pledged · ${m(F.got)} received`}
    if(t.id==='needs'){const n=H.all('nd').length;let due=0;try{due=window.GroveNeeds?GroveNeeds.due():0}catch(x){}return n?`${n} need${n===1?'':'s'}${due?` · ${due} due this week`:''}`:'Props · wardrobe · set · gear'}
    if(t.id==='clear'){let s='';try{s=window.GroveClear?GroveClear.tile():''}catch(x){}return s||'Releases · clearances · forms'}
    if(t.id==='live'){const n=H.all('live').filter(r=>r.d&&r.d.plan).length;return n?`${n} day${n===1?'':'s'} tracked`:'The shoot day, live'}
    if(t.id==='dpr'){const nd=H.all('day').length,n=H.all('dpr').length;return nd?(n?`${n} of ${nd} days reported`:'No DPRs yet'):'Daily production reports'}
    if(t.id==='call'){const nd=H.all('day').length,ns=H.all('cs').filter(r=>r.d&&Object.keys(r.d.sent||{}).length).length;return nd?(ns?`${ns} of ${nd} days sent`:`${nd} shoot day${nd===1?'':'s'} · none sent yet`):'Call sheets'}return ''}
  // ---------- icon tiles (hub + stage pages)
  const ic=(k,b)=>window.GroveIcons?GroveIcons.svg(k,b):'';
  // Day Tracker (LIVE) carries a red dot beside its name (tile, tools row, lists)
  const tnm=t=>t.id==='live'?`<span class="gdot" aria-hidden="true"></span>${e(t.name)}`:e(t.name);
  const DUO=['post','dist'];const isDuo=k=>DUO.includes(k);
  // a tool is "new" (black tile) in the stage it first appears in, and "carried" (cream) after that
  const isNew=(t,k)=>isDuo(k)?isDuo(t.stages[0]):t.stages[0]===k;
  const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const isoD=x=>{const [y,m,d]=String(x).split('-').map(Number);return new Date(y,m-1,d)};
  const recD=t=>{const r=H.all(t)[0];return (r&&r.d)||null};
  const calOf=()=>GroveDates.calOf(H);
  // the shoot days with their dates: one reading for the whole site (grove-dates.js)
  function shootDays(){return GroveDates.shootDays(H)}
  const keyOf=r=>String((r.d&&r.d.k)!=null?r.d.k:String(r.id).split('~').pop());
  const csSent=()=>{const m={};for(const r of H.all('cs'))if(r.d&&Object.keys(r.d.sent||{}).length)m[keyOf(r)]=1;return m};
  // P17: 2 = signed off (Approved and the Director's and Producer's signatures), the DPR's own test
  const dprOf=()=>{const m={};const S=window.GroveDPR&&GroveDPR.SIGN||['Director','Producer'];for(const r of H.all('dpr'))if(r.d)m[keyOf(r)]=S.every(k=>r.d.sig&&r.d.sig[k]&&r.d.sig[k].img)?2:1;return m};
  // the badge: how many things in a tool are waiting on a decision (never how much is unfinished)
  let NEED={},WRAP={},PDATES={mk:[],xd:[]};
  // every count in one go, with the production's schedule read out of sight
  // the budget's protected data loads the first time it is needed; the page redraws once when it arrives
  function moneyOn(){try{if(!H||!H.sensLoad||H._sensOn.money||!H.sensCan('money','v'))return;const h=H;H.sensLoad('money').then(()=>{if(H!==h||$('gShell').hidden||$('gPrompt'))return;if(view==='stage')stagePage(stage);else if(view==='hub')hub()})}catch(x){}}
  function counts(){moneyOn();NEED={};WRAP={};PDATES={mk:[],xd:[]};const run=()=>{
      // the Post page's dates: Post Schedule's own, each festival deadline still ahead, each delivery not sent yet
      try{if(window.GrovePost&&H.canSee('postsch'))PDATES.mk=GrovePost.marks(H)}catch(x){}try{if(window.GroveFest&&H.canSee('fest'))PDATES.xd.push(...GroveFest.deadlines().map(x=>[x.n+' Deadline',x.d,'']))}catch(x){}try{if(window.GroveDeliv&&H.canSee('deliv'))PDATES.xd.push(...GroveDeliv.dues(H).filter(x=>!x.done).map(x=>[x.n+' Delivery Due',x.d,'']))}catch(x){}
      for(const t of D().TOOLS)if(t.live)NEED[t.id]=need(t.id);const td=iso(new Date());for(const d of shootDays()){try{const T=GroveCall.dayT(+d.k);if(T&&T.wrap!=null)WRAP[String(d.k)]={est:T.wrap}}catch(x){}
      // a day already shot: the camera wrap its DPR or the Day Tracker recorded
      if(d.iso&&d.iso<td)try{const w=GroveDPR.facts(+d.k).tm.T.wrap;if(w&&w.real&&w.v!=null)(WRAP[String(d.k)]=WRAP[String(d.k)]||{}).was=w.v}catch(x){}}};
    try{if(GroveBoard.peek)GroveBoard.peek(H,run);else run()}catch(x){}}
  function need(id){const T=f=>{try{return Math.max(0,+f()||0)}catch(x){return 0}};const today=iso(new Date());
    if(id==='sched')return T(()=>H.all('scene').filter(r=>r.d&&r.d.s&&r.d.s.cut).length);
    if(id==='seq')return T(()=>GroveSeqSync.incoming().length);
    if(id==='needs')return T(()=>GroveNeeds.due());
    if(id==='clear')return T(()=>{const wk=iso(new Date(Date.now()+7*864e5));return shootDays().filter(d=>d.iso&&d.iso>=today&&d.iso<=wk).reduce((n,d)=>n+GroveClear.missing(d.k).length,0)+(window.GroveMusic?GroveMusic.outOfDate():0)});
    if(id==='call')return T(()=>shootDays().reduce((n,d)=>n+((GroveCall.sentImpact(+d.k)||{}).changed||0),0));
    if(id==='live')return T(()=>H.isOwner()?H.all('live').filter(r=>r.d&&r.d.req&&r.d.req.st==='wait').length:0);
    if(id==='dpr')return T(()=>{const R=dprOf();return shootDays().filter(d=>d.iso&&d.iso<today&&R[String(d.k)]!==2).length});
    if(id==='people')return T(()=>Object.values((recD('ifq')||{}).st||{}).filter(x=>x&&x.wait).length);
    if(id==='loc')return T(()=>window.GroveScout&&GroveScout.fixDue?GroveScout.fixDue():0);
    if(id==='fin')return T(()=>((H.sens('bbf')||{}).src||[]).reduce((n,s)=>n+(s.rc||[]).filter(r=>r.exp&&r.dt&&r.dt<today).length,0));
    if(id==='wrap')return T(()=>GroveWrap.due(H));
    if(id==='postsch')return T(()=>GrovePost.due(H));
    if(id==='credits')return T(()=>GroveCredits.due(H));
    if(id==='budget')return T(()=>(window.GroveBBSetup?GroveBBSetup.incoming():0)+(window.GroveBBX&&H.sens('bbx')?GroveBBX.checks(H.sens('bbx')).length:0));
    return 0}
  const badge=n=>n?`<span class="sp-bg" aria-label="${n} waiting for you">${n>99?'99+':n}</span>`:'';
  function tile(t,k,o){o=o||{};if(!t.live&&!H.isOwner()&&!H.canSee(t.id))return '';const nw=isNew(t,k);
    const cls=`sp-t${nw?' sp-new':''}${o.dim?' sp-dim':''}`;const art=n=>`<span class="sp-i">${ic(t.id,nw)}${badge(n)}</span><span class="sp-n">${tnm(t)}</span>`;
    if(!t.live)return `<div class="${cls} sp-soon">${art(0)}<span class="sp-c">Coming</span></div>`;
    if(!H.canSee(t.id))return '';const lv=H.level(t.id);const pk=isDuo(k)?(t.stages.includes(k)?k:t.stages.includes('post')?'post':'dist'):k;
    return `<button class="${cls}" onclick="GroveShell.pin('${pk}');GroveShell.tool('${t.id}')">${art(NEED[t.id]||0)}${lv==='v'?'<span class="sp-vo">View only</span>':lv==='c'?'<span class="sp-vo">Comment only</span>':''}</button>`}
  const spGo=k=>k==='sp'?` onclick="return GroveSPD.link(event,'${e(spKey())}')"`:'';
  const extTile=(k,name,url)=>`<a class="sp-t sp-ext" href="${url}"${spGo(k)} target="_blank" rel="noopener"><span class="sp-i">${ic(k,false)}</span><span class="sp-n">${name} ↗</span></a>`;
  const toolsIn=k=>D().TOOLS.filter(t=>!t.part&&t.stages.includes(k)&&!(t.travelOnly&&!(H.doc.settings||{}).travel)&&(H.isOwner()||H.canSee(t.id)));
  function sw(k){const s=st(k),own=H.isOwner();if(!own)return '';const b=(v,l,c)=>`<button class="${s===v?c:''}" ${own?`onclick="GroveShell.setStage('${k}','${v}')"`:'disabled'} aria-pressed="${s===v}">${l}</button>`;
    return `<span class="gsw" role="group" aria-label="Stage status">${b('off','Not Started','on-n')}${b('on','Active','on-a')}${b('done','Done','on-d')}</span>`}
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

  // HB1: the script as the production has it now: its newest Script Desk copy, not the one from the day it was linked
  function scriptOf(h){if(!h||!h.get)return null;const l=(h.get('link')||{}).d,r=(h.get('sdsrc')||{}).d,set=((h.doc||{}).settings||{}).sd;const sd=l?l.sd:set;if(!sd)return null;const o=r&&r.o&&r.id===sd.id?r.o:null;
    // written by: the script's credit line in Script Desk ("Written by A · Directed by B")
    const cr=o&&/written by\s+([^·•|]+)/i.exec(o.credit||'');
    return {id:sd.id,fd:sd.kind==='fd',title:(o&&o.title)||sd.title||sd.file||'',draft:o?o.draft||'':sd.draft||'',by:cr?cr[1].trim():'',date:(o&&o.draftDate)||''}}

  // ---------- hub
  function hub(){if(H&&H.hold)H.hold();if(window.GroveIcons)GroveIcons.ensure();counts();{const g=$('gShell');if(g)delete g.dataset.sp}if(view==='tool'&&GroveBoard.tool())prev={tool:GroveBoard.tool(),page:curPage()};view='hub';stage=null;at({pid:H.id,view:'hub'});const el=$('gShell');el.hidden=false;hideTool();
    // the production's home page: one line about the whole production, then the five stages with their status and tools
    const mine=STAGES().filter(([k])=>H.isOwner()||toolsIn(k).length);const sd=scriptOf(H);const today=iso(new Date());
    const SD=shootDays(),dts=SD.map(d=>d.iso).filter(Boolean);const dn=dayOf();
    const shoot=dts.length?`${e(dfm(dts[0],{month:'short',day:'numeric'}))}${dts.length>1?' – '+e(dfm(dts[dts.length-1],{month:'short',day:'numeric'})):''}`:SD.length?pl(SD.length,'shoot day'):'';
    const nx=upcoming().filter(x=>x[1]>=today)[0];
    const fact=(l,v)=>v?`<div class="sp-fa"><b>${l}</b><span>${v}</span></div>`:'';
    const script=sd&&sd.title?e(sd.title)+(sd.draft?' · '+e(sd.draft):''):H.isOwner()?`No script yet <a onclick="GroveTeam.settings('script')">Link from Script Desk</a> <a onclick="GroveScript.pick(GroveShell.handle()).then(r=>{if(r)GroveShell.hub()})">Import a file</a>`:'';
    // HB14: someone who isn't an owner sees the title once, with their name and role beside it
    const me=H.member()||{};const role=H.isOwner()?'':[me.n&&H.fullName?H.fullName(me.n):me.n||me.e||'',me.r||''].filter(Boolean).join(' · ');
    const bud=D().tool('budget');const bb=hdrBtns('',bud&&bud.live&&H.canSee('budget')?`<button class="sp-bb" onclick="GroveShell.tool('budget')">${ic('budget',false)}Budget &amp; Books${badge(NEED.budget||0)}</button>`:'');
    const rowOf=(t,k)=>{if(!t.live&&!H.isOwner()&&!H.canSee(t.id))return '';const nw=isNew(t,k);const mi=`<span class="sp-mi ${nw?'sp-new':''}">${ic(t.id,nw)}</span>`;
      if(!t.live)return `<div class="sp-r sp-soon">${mi}<span>${e(t.name)}<i>Coming</i></span></div>`;if(!H.canSee(t.id))return '';const n=NEED[t.id]||0;
      return `<button class="sp-r" onclick="GroveShell.pin('${k}');GroveShell.tool('${t.id}')">${mi}<span>${tnm(t)}</span>${n?`<em aria-label="${n} waiting for you">${n>99?'99+':n}</em>`:''}</button>`};
    const extRow=(k,n,u)=>`<a class="sp-r" href="${u}"${spGo(k)} target="_blank" rel="noopener"><span class="sp-mi sp-x">${ic(k,false)}</span><span>${n} ↗</span></a>`;
    el.innerHTML=`<header class="gtop">${header([[H.doc.title||'Untitled production']])}</header>${stageNav(null)}
     <main><div class="sp-hero sp-home"><h1>${e(H.doc.title||'Untitled production')}</h1>${role?`<span class="sp-me" style="color:#f6efe3">${e(role)}</span>`:''}<div class="sp-facts">${fact('Script',script)}${fact('Shoot',shoot+(dn?' · '+dn.replace(/<[^>]+>/g,''):''))}${fact('Next',nx?`${e(nx[0])} · ${e(dfm(nx[1]))}`:'')}</div>${bb}</div>
      <div class="sp-map">${mine.map(([k,n])=>`<div class="sp-st ${st(k)==='on'?'sp-cur':''}"><a class="sp-sn" onclick="GroveShell.stage('${k}')">${e(n)}</a>${sw(k)}
        <div class="sp-tl">${k==='dev'?extRow('sd','Script Desk',SD_URL):k==='pre'?extRow('sp','Shot Plot',e(spHref())):''}${toolsIn(k).filter(t=>t.id!=='budget'&&!t.hdr).sort((a,b)=>isNew(b,k)-isNew(a,k)).map(t=>rowOf(t,k)).join('')}</div></div>`).join('')}</div>
      ${window.GroveTeam?GroveTeam.sharedHTML():''}
     </main>`;
    el.scrollTop=0;shellMarks();if(window.GroveTeam)GroveTeam.afterHub();if(window.GroveTL)GroveTL.snap(H);try{if(window.GroveHat&&GroveHat.badge)GroveHat.badge()}catch(x){}}
  function dayOf(){const t=GroveDates.today(H);return t?`<span style="font-size:12px;font-weight:700">Day ${t.i} of ${t.n}</span>`:''}

  // ---------- stage page
  const f8=n=>{n=Math.max(0,Math.round(n));const p=Math.floor(n/8),r=n%8;return r?(p?p+' ':'')+r+'/8':String(p)};
  const pl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
  const clk=m=>{m=((Math.round(m)%1440)+1440)%1440;const h=Math.floor(m/60),mm=m%60;return `${h%12||12}:${String(mm).padStart(2,'0')} ${h<12?'AM':'PM'}`};
  const dfm=(x,o)=>isoD(x).toLocaleDateString('en-US',o||{weekday:'short',month:'short',day:'numeric'});
  // GS74: a scene in two parts (a phone call's two sides, a split scene) is one scene, under its own number
  const scNo=d=>String(d&&d.s&&d.s.pt&&d.s.base||(d&&d.k)),nSc=L=>new Set(L.map(scNo)).size;
  const scenes=()=>H.all('scene').map(r=>r.d).filter(d=>d&&d.s&&!d.s.cut);
  // HB9: the title page opens the script in Script Desk, for someone who can open it there
  function titlePage(sd){const body=`<b>${e(sd.title)}</b>${sd.by?`<span style="display:block;margin-top:14px">Written by<br>${e(sd.by)}</span>`:''}${sd.draft||sd.date?`<i>${e([sd.draft,sd.date].filter(Boolean).join(' · '))}</i>`:''}`;
    // the page is the draft's own revision color, when its name says one ("Blue Draft")
    const rc=REVC.find(c=>new RegExp('\\b'+c[0]+'\\b','i').test(sd.draft||''));const bg=rc?`background:${rc[1]};`:'';
    return sd.fd?`<div class="sp-tp" style="${bg}">${body}</div>`:`<a class="sp-tp" style="${bg}color:#111;display:block" href="${SD_URL}?open=${encodeURIComponent(sd.id)}" target="_blank" rel="noopener" aria-label="Open ${e(sd.title)} in Script Desk">${body}</a>`}
  // Development: the script's title page (when a script is linked) beside what the script holds
  function devArt(){const S=scenes();if(!S.length)return '';const sd=scriptOf(H);
    const pg=S.reduce((n,d)=>n+(+d.s.e8||0),0);const cast=H.all('cast').map(r=>r.d).filter(d=>d&&d.s);
    const by=(key)=>{const m=new Map();for(const d of S){const v=String(key(d)||'').trim();if(!v)continue;const o=m.get(v)||{n:0,e:0,s:new Set()};o.s.add(scNo(d));o.n=o.s.size;o.e+=+d.s.e8||0;m.set(v,o)}return [...m].sort((a,b)=>b[1].n-a[1].n||b[1].e-a[1].e)};
    let L=by(d=>d.s.loc),lw='LOCATIONS';if(!L.length){L=by(d=>d.s.set);lw='SETS'}
    const ch=cast.map(c=>[c.s.ch||c.s.actor||('Cast '+c.k),nSc(S.filter(d=>(d.s.cast||[]).map(String).includes(String(c.k))))]).sort((a,b)=>b[1]-a[1]);
    const int=nSc(S.filter(d=>/^INT$/i.test(d.s.ie||''))),ext=nSc(S.filter(d=>d.s.ie&&!/^INT$/i.test(d.s.ie)));
    // light, in the four groups that change how a scene is scheduled (short windows broken out)
    const grp=x=>/DAWN|SUNRISE/i.test(x)?0:/SUNSET|MAGIC|GOLDEN|DUSK/i.test(x)?2:/NIGHT|EVENING/i.test(x)?3:1;const SCc=((recD('sched')||{}).SC||{}).cell||{};const LG=[['DAWN','#f9d3e0'],['DAY','#ffe599'],['SUNSET','#f6b26b'],['NIGHT','#a9c4e6']].map(([n,c])=>({n,c:(SCc['EXT|'+n]||{}).bg||c,v:0}));
    LG.forEach((g,i)=>{g.v=nSc(S.filter(d=>d.s.dn&&grp(d.s.dn)===i))});const lg=LG.filter(g=>g.v),lt=lg.reduce((n,g)=>n+g.v,0);
    const light=lt?`<div class="sp-split"><span class="sp-lg">${lg.map(g=>`<em><i style="background:${g.c}"></i>${g.n} ${g.v}</em>`).join('')}</span><div class="sp-sb">${lg.map(g=>`<u style="width:${(g.v/lt*100).toFixed(1)}%;background:${g.c}"></u>`).join('')}</div></div>`:'<div class="sp-split"></div>';
    const split=(a,an,b,bn)=>a+b?`<div class="sp-split"><span>${an} ${a}<em style="font-style:normal">${bn} ${b}</em></span><div class="sp-sb"><u style="width:${(a/(a+b)*100).toFixed(1)}%"></u></div></div>`:'<div class="sp-split"></div>';
    const col=(h,rows,more)=>`<div class="sp-col"><h6>${h}</h6>${rows.map(([a,b])=>`<p>${e(a)}<span>${e(b)}</span></p>`).join('')}${more>0?`<p><span>and ${more} more</span></p>`:''}</div>`;
    const cols=[ch.length?col('CHARACTERS',ch.slice(0,6).map(([n,c])=>[n,pl(c,'scene')]),ch.length-6):'',L.length?col(lw,L.slice(0,6).map(([n,o])=>[n,`${pl(o.n,'scene')} · ${f8(o.e)}`]),L.length-6):''].filter(Boolean);
    return `<div class="sp-dev">${sd&&sd.title?titlePage(sd):''}
      <div class="sp-brk"><div class="sp-f"><b>${f8(pg)}</b><span>PAGES</span></div><div class="sp-f"><b>${nSc(S)}</b><span>SCENES</span></div><div class="sp-f"><b>${cast.length}</b><span>CHARACTERS</span></div><div class="sp-f"><b>${L.length}</b><span>${lw}</span></div>
      ${split(int,'INT',ext,'EXT')}${light}${cols.length?`<div class="sp-brk3 ${cols.length===1?'sp-one':''}">${cols.join('')}</div>`:''}</div></div>`}
  // the Board as the rest of The Grove has it: a scene whose move still waits on the Sequencer stays on its old day (OD)
  function boardNow(){const b=recD('board')||{},B=b.BOARD||{},W=b.OD||{};if(!Object.keys(W).length)return B;const O={};for(const d in B)O[d]=(B[d]||[]).slice();
    for(const k in W){const f=W[k].f,is=r=>r&&r.t==='STRIP'&&String(r.sc)+(r.pt?'#'+r.pt:'')===k;if(f!=='bone'&&!O[f])continue;let it=null;for(const d in O){const i=O[d].findIndex(is);if(i>=0){it=O[d].splice(i,1)[0];break}}if(f==='bone')continue;
      const a=W[k].a,j=a?O[f].findIndex(r=>r.t==='STRIP'&&String(r.sc)===String(a)):a===''?O[f].findIndex(r=>r.t==='STRIP')-1:-1;let i=a&&j>=0||a===''&&O[f].some(r=>r.t==='STRIP')?j+1:O[f].findIndex(r=>r.t==='WRAP');if(i<0)i=O[f].length;O[f].splice(i,0,it||{t:'STRIP',sc:k})}return O}
  // Pre-Production: the stripboard in miniature (unscheduled strips, then each shoot day filling up)
  function preArt(){const S=scenes();if(!S.length)return '';const B=boardNow();const SC=((recD('sched')||{}).SC||{}).cell||{};const by={};S.forEach(d=>by[String(d.k)]=d);
    const strip=d=>{const s=d.s,c=SC[`${s.ie}|${s.dn}`]||SC[`Other|${s.dn}`]||{};const dn=/^DAY$/i.test(s.dn||'')?'D':/^NIGHT$/i.test(s.dn||'')?'N':(s.dn||'');
      return `<div class="sp-s" style="background:${e(c.bg||'#fff')};color:${e(c.fg||'#111')}"><b>${e(d.k)}</b><span>${e([s.ie,s.set,dn].filter(Boolean).join(' · '))}</span><em>${f8(+s.e8||0)}</em></div>`};
    const used=new Set();const D=shootDays();const cols=D.map(d=>{const L=(B[d.k]||[]).filter(r=>r.t==='STRIP'&&by[String(r.sc)]).map(r=>by[String(r.sc)]);L.forEach(x=>used.add(String(x.k)));
      return `<div class="sp-mc"><h5><span>DAY ${e(d.k)}${d.iso?' · '+e(dfm(d.iso).toUpperCase()):''}</span><span>${f8(L.reduce((n,x)=>n+(+x.s.e8||0),0))}</span></h5>${L.map(strip).join('')}</div>`});
    const un=S.filter(d=>!used.has(String(d.k)));
    return `<div class="sp-mb">${un.length?`<div class="sp-mc sp-un"><h5><span>UNSCHEDULED · ${un.length}</span></h5>${un.map(strip).join('')}</div>`:''}${cols.join('')}</div>`}
  // Physical Production: each shoot day at a glance
  function physArt(){const D=shootDays();if(!D.length)return '';const S=scenes();const by={};S.forEach(d=>by[String(d.k)]=d);const B=boardNow();const sent=csSent(),R=dprOf();const today=iso(new Date());const can=H.canSee('call')&&D_tool('call');
    return `<div class="sp-days">${D.map(d=>{const L=(B[d.k]||[]).filter(r=>r.t==='STRIP'&&by[String(r.sc)]).map(r=>by[String(r.sc)]);const locs=[...new Set(L.map(x=>x.s.loc).filter(Boolean))];
      const W=WRAP[String(d.k)]||{};
      const on=d.iso===today,past=!!d.iso&&d.iso<today,k=String(d.k);const row=(a,b)=>b?`<dt>${a}</dt><dd>${e(b)}</dd>`:'';
      // HB5, HB6: every card's bottom line. Ahead: the call sheet · today: the call sheet and the DPR · shot: its wrap and the DPR
      const dp=`<span>DPR ${R[k]===2?'Filed ✓':R[k]?'Started':'Not Started'}</span>`,cl=`<span>Call Sheet ${sent[k]?'Sent ✓':'Not Sent'}</span>`;
      const foot=`<p>${past?(W.was!=null?`<span>Wrapped ${clk(W.was)}</span>`:'')+dp:on?cl+dp:cl+(R[k]?dp:'')}</p>`;
      const body=`<h5><span>Day ${e(d.k)}${on?' · Today':''}</span><span>${d.iso?e(dfm(d.iso)):''}</span></h5><dl>${row('Crew Call',d.s.call!=null?clk(d.s.call):'')}${row('Est. Wrap',W.est!=null?clk(W.est):'')}${row('Location',locs.length?locs[0]+(locs.length>1?` + ${locs.length-1}`:''):'')}${row('Scenes · Pages',L.length?`${L.length} · ${f8(L.reduce((n,x)=>n+(+x.s.e8||0),0))}`:'')}</dl>${foot}`;
      return can?`<button class="sp-d ${on?'sp-on':''}" data-day="${e(d.k)}" onclick="GroveShell.pin('phys');GroveCall.open(${+d.k})" aria-label="Day ${e(d.k)}: open its call sheet">${body}</button>`:`<div class="sp-d ${on?'sp-on':''}">${body}</div>`}).join('')}</div>`}
  const D_tool=id=>{const t=D().tool(id);return !!(t&&t.live)};
  // Post-Production & Distribution: the dates that exist (Settings' key dates and deadlines) on two lanes, and what is next
  // every dated thing ahead of or behind the production: Settings' key dates and deadlines, soonest first
  // the header row: Production Timeline, then Budget & Books (both are used in every stage)
  function hdrBtns(k,bb){const t=D().tool('tl');const tb=t&&t.live&&H.canSee('tl')?`<button class="sp-bb sp-tlb" onclick="${k?`GroveShell.pin('${k}');`:''}GroveShell.tool('tl')">${ic('tl',false)}Production Timeline</button>`:'';return tb||bb?`<span class="sp-hb">${tb}${bb}</span>`:''}
  // HB2: the lock and delivery dates, read one way for the Hub's NEXT line and the Post page (Post Schedule's lock first, else the typed one)
  const lockD=()=>(window.GrovePost&&GrovePost.lockIso(H))||((H.doc.settings||{}).keyDates||{}).lock||'',delivD=()=>GroveDates.delivery(H);
  function upcoming(){const kd=(H.doc.settings||{}).keyDates||{};const L=[['Prep start',kd.prep],['Picture lock',lockD()],['Delivery',delivD()]].filter(x=>x[1]);
    for(const x of calOf().deadlines||[]){if(!x.name)continue;const w=GroveDates.deadline(x,H);if(w)L.push([x.name,w])}
    if(window.GroveTL){const seen=new Set(L.map(x=>x[0]+'|'+x[1]));for(const x of GroveTL.upcoming(H))if(!seen.has(x[0]+'|'+x[1])){seen.add(x[0]+'|'+x[1]);L.push(x)}}
    return L.sort((a,b)=>a[1]<b[1]?-1:1)}
  function postArt(){const D=shootDays();const last=D.map(d=>d.iso).filter(Boolean).sort().pop()||'';const today=iso(new Date());
    // rec 133: Post Schedule's own dates (each cut, the final screening, the masters) beside the lock and the delivery
    const mk=PDATES.mk;
    const post=[['Picture lock',lockD(),'sp-o',1],['Delivery',delivD(),'',1]].concat(mk.map(x=>[x.n,x.d,'',x.k==='cut'?0:1])).filter(x=>x[1]).sort((a,b)=>a[1]<b[1]?-1:1);
    const xd=PDATES.xd;
    const dl=(calOf().deadlines||[]).map(x=>[x.name,GroveDates.deadline(x,H),'']).concat(xd)
      .filter(x=>x&&x[0]&&x[1]&&(!last||x[1]>last)).sort((a,b)=>a[1]<b[1]?-1:1);
    const all=post.concat(dl);if(!all.length)return '';const ds=all.map(x=>x[1]).concat(today>=all.map(x=>x[1]).sort()[0]||last?[today]:[]).sort();
    let a=isoD(ds[0]).getTime(),b=isoD(ds[ds.length-1]).getTime();if(b-a<864e5*14){a-=864e5*7;b+=864e5*7}const pos=x=>((isoD(x).getTime()-a)/(b-a)*100).toFixed(1);const inR=isoD(today).getTime()>=a&&isoD(today).getTime()<=b;
    // two rows of names over a lane; a date with no room for its name keeps its mark (the name shows on hover)
    const lane=(n,L,lbl)=>{const used={0:[],1:[]},slot=new Map();L.map((x,i)=>i).sort((a,b)=>(L[b][3]||0)-(L[a][3]||0)||a-b).forEach(i=>{const p=+pos(L[i][1]);const r=[0,1].find(k=>used[k].every(q=>Math.abs(q-p)>=16));if(r!=null){used[r].push(p);slot.set(i,r)}});return L.length?`<div class="sp-ln"><b>${n}</b><div class="sp-tr">${inR?`<u style="left:${pos(today)}%">${lbl?`<b>TODAY · ${e(dfm(today,{month:'short',day:'numeric'}).toUpperCase())}</b>`:''}</u>`:''}${L.map(([nm,dt,c],i)=>{const p=+pos(dt),r=slot.get(i),d1=dfm(dt,{month:'short',day:'numeric'});return `<span class="${c} ${r===1?'sp-lo':''}" style="left:${p}%" title="${e(nm)} · ${e(d1)}">${r==null?'&nbsp;<i></i>&nbsp;':`${e(nm)}<i></i>${e(d1)}`}</span>`}).join('')}</div></div>`:''};
    const nx=all.filter(x=>x[1]>=today).sort((x,y)=>x[1]<y[1]?-1:1).slice(0,3);
    return `<div class="sp-box">${lane('POST',post,true)}${lane('DEADLINES',dl,!post.length)}${nx.length?`<div class="sp-nx"><b>NEXT</b>${nx.map(x=>`<div><b>${e(x[0])}</b>${e(dfm(x[1]))}</div>`).join('')}</div>`:''}</div>`}

  // ---------- stage page
  let spT=null;
  // one stage's block: title band (name, status tags, Budget & Books), its tool tiles, its picture. The Hub shows it for the furthest active stage.
  function stageBlock(k,onHub){const duo=isDuo(k);const ks=duo?DUO:[k];const seen=new Set(['budget','tl']);const T=[];for(const s of ks)for(const t of toolsIn(s))if(!seen.has(t.id)){seen.add(t.id);T.push(t)}
    const nw=T.filter(t=>isNew(t,k)),ca=T.filter(t=>!isNew(t,k));
    const tl=t=>tile(t,k,{dim:duo&&t.stages[0]==='dist'&&st('dist')==='off'});
    const ext=k==='dev'?extTile('sd','Script Desk',SD_URL):k==='pre'?extTile('sp','Shot Plot',e(spHref())):'';
    const a=nw.map(tl).filter(Boolean),b=ca.map(tl).filter(Boolean);const wide=a.length+b.length+(ext?1:0)>7;
    const sepH=wide?'<span class="sp-br"></span>':'<span class="sp-sep"></span>';
    const row=[ext,a.join(''),b.join('')].filter(Boolean).join(sepH);
    const bud=D().tool('budget');const bb=hdrBtns(k,bud&&bud.live&&H.canSee('budget')?`<button class="sp-bb" onclick="GroveShell.pin('${k}');GroveShell.tool('budget')">${ic('budget',false)}Budget &amp; Books${badge(NEED.budget||0)}</button>`:'');
    let art='';try{art=k==='dev'?devArt():k==='pre'?preArt():k==='phys'?physArt():postArt()}catch(x){art=''}
    const name=duo?'Post-Production &amp; Distribution':e(D().stageName(k));
    const stat=duo?DUO.map(s=>sw(s)?`<span class="sp-stg"><span class="sp-lb">${e(D().stageName(s))}</span>${sw(s)}</span>`:'').join(''):sw(k);
    return `<div class="sp-pg ${duo?'sp-post':''} ${onHub?'sp-onhub':''}"><div class="sp-hero"><h1>${onHub?`<a onclick="GroveShell.stage('${k}')">${name}</a>`:name}</h1>${onHub&&k==='phys'?dayOf():''}${stat}${bb}</div>
      <div class="sp-bd"><div class="sp-row">${row}</div>${art?`<div class="sp-art">${art}</div>`:''}</div></div>`}

  function stagePage(k){if(H&&H.hold)H.hold();view='stage';stage=k;pin=k;at({pid:H.id,view:'stage',stage:k});const el=$('gShell');const keep=el.dataset.sp===k?el.scrollTop:0;el.dataset.sp=k;el.hidden=false;hideTool();if(window.GroveIcons)GroveIcons.ensure();counts();
    el.innerHTML=`<header class="gtop">${header([[H.doc.title||'Untitled production','GroveShell.hub()'],[isDuo(k)?'Post-Production & Distribution':D().stageName(k)]])}</header>${stageNav(k)}
     <main class="sp-main">${stageBlock(k)}</main>`;el.scrollTop=keep;shellMarks();try{if(window.GroveHat&&GroveHat.badge)GroveHat.badge()}catch(x){}}
  // someone else's change arriving while a stage page is open: redraw it quietly (badges and pictures stay true)
  function spFresh(){clearTimeout(spT);spT=setTimeout(()=>{if(H&&view==='stage'&&!$('gShell').hidden&&!$('gPrompt'))stagePage(stage)},600)}
  // P18 (Dec 21): the Hub redraws too: her own edits in another tab, a teammate's, and the day turning over (scroll kept, nothing typed there)
  let hbT=0;function hubFresh(){clearTimeout(hbT);hbT=setTimeout(()=>{if(H&&view==='hub'&&!$('gShell').hidden&&!$('gPrompt')){const el=$('gShell'),y=el.scrollTop;hub();el.scrollTop=y}},600)}
  {let dk=new Date().toDateString();setInterval(()=>{const n=new Date().toDateString();if(n===dk)return;dk=n;if(view==='hub')hubFresh();else if(view==='stage')spFresh()},60000)}

  // ---------- inside a tool: the Board program draws the page, the shell draws the header and stage row
  function toolChrome(){if(!H||view!=='tool')return;const top=document.querySelector('.top');if(!top)return;const t=D().tool(GroveBoard.tool());if(!t)return;
    const sv0=$('saveSt'),was=sv0?sv0.textContent:'';top.hidden=false;top.className='top gtop';top.innerHTML=header([[H.doc.title||'Untitled production','GroveShell.hub()'],[t.name]]);const lv=H.level(t.id);
    const w=document.querySelector('.wrap');if(w)w.classList.toggle('collapsed',localStorage.getItem('g.side')==='0');
    document.body.classList.toggle('gro',lv==='v'||lv==='c');
    let row=$('gStgRow');if(!row){row=document.createElement('div');row.id='gStgRow';top.after(row)}
    const cs=curStage();const sig=cs+'|'+t.id+'|'+STAGES().map(([k])=>st(k)).join('')+'|'+toolsIn(cs||'pre').length;
    row.hidden=false;if(row.dataset.sig!==sig){row.dataset.sig=sig;row.innerHTML=stageNav(cs)+'<div class="gz-pk" hidden></div>'}try{urBtns()}catch(x){}
    saveMark(was||(H.pending()?'Saving…':'Saved'));if(window.GroveSide)GroveSide.paint();place()}
  // off the tool's page its header is emptied too: Undo, Redo and Saved are only ever on the page once
  function hideTool(){const row=$('gStgRow');if(row)row.hidden=true;const top=document.querySelector('.top');if(top&&$('gShell')&&!$('gShell').hidden)top.innerHTML='';shut()}
  function shellMarks(){{const g=document.querySelector('#gShell:not([hidden]) .gstg'),c=g&&g.querySelector('.cur[data-stg]');if(c&&g.scrollWidth>g.clientWidth)g.scrollLeft+=c.getBoundingClientRect().left-g.getBoundingClientRect().left-(g.clientWidth-c.offsetWidth)/2}try{urBtns()}catch(x){}const u=$('undoB'),r=$('redoB');if(u)u.hidden=false;if(r)r.hidden=false;if(window.GroveKeys)GroveKeys.buttons();savePaint()}

  // ---------- opening
  // the sample is dated from the day it's made (its Day 4 = that day): opened on a later day, it's put away and made fresh for today
  function staleSample(h){if(!h||!h.doc||!/^Sample/.test(h.doc.title||''))return false;const SM=window.GroveSample;const c=h&&h.doc&&h.doc.created;return !!(SM&&h.doc.title===SM.title&&c&&new Date(c).toDateString()!==new Date().toDateString())}
  async function freshSample(h,pid){try{await h.close()}catch(x){}try{await D().archive(pid,true)}catch(x){}at(null);return window.GroveShell.sample()}
  async function open(pid){ensure();if(window.GroveHome)GroveHome.hide();await closeCurrent();
    const el=$('gShell');el.hidden=false;el.innerHTML='<div class="gbusy">Opening…</div>';
    const h=D().open(pid);try{await h.ready;await GroveLoad.ready()}catch(x){el.hidden=true;toast(x&&x.code==='not-found'?'That production no longer exists, or you were removed from it.':'That production couldn’t be opened. Check your connection.');GroveHome.render();return}
    // the sample is dated from the day it's made (its Day 4 = that day): opened on a later day, it's put away and made fresh for today
    if(staleSample(h)){await freshSample(h,pid);return}
    // your own view choices for this production (P13) are read before any tool draws
    try{await D().personal()}catch(x){}if(window.GroveMine)GroveMine.reset(pid);
    H=h;H.dateStart();GroveLoad.prod();
    wire(H);
    const w=GroveBoard.where(pid);const team=(H.doc.memberIds||[]).length>1;
    let changes=[];if(team&&H.lastVisit()){changes=await H.changesSince(H.lastVisit());
      // comments that flag me with @name
      const men=await H.comments.mentions(H.lastVisit());
      changes=changes.concat(men.map(c=>({ar:c.ar,on:c.on||'',men:true,who:c.who,at:c.at,notes:['Mentioned you'+(c.on&&window.GroveComments?' on '+GroveComments.short(c.on):'')+': “'+String(c.text).slice(0,90)+(c.text.length>90?'…':'')+'”']}))).sort((a,b)=>b.at-a.at)}
    chPut(changes);if(!w&&!changes.length){hub();H.markSeen();return}
    hub();prompt(w,changes)}
  function wire(h){GroveBoard.sdWatch(h);h.on(()=>{if(H===h&&view!=='tool')savePaint()});
    // the production itself (members, stages, settings): only a real change redraws, and the page stays where it was
    const face=()=>JSON.stringify(Object.assign({},h.doc,{updated:0,touch:0}));let had='';const keep=fn=>window.GroveKeep?GroveKeep.around(fn):fn();
    h.on(ids=>{if(H!==h)return;if(ids.includes('$gone')){toast('This production was deleted, or you were removed from it.');home();return}
      if(!ids.includes('$prod')&&view==='stage')spFresh();if(!ids.includes('$prod')&&view==='hub')hubFresh();if(ids.includes('$prod')){if(!H.member()&&!H.isOwner()){toast('You were removed from this production.');home();return}{const f=face();if(f===had)return;had=f}GroveKeep.free(()=>{if(H!==h)return;if(view==='team'&&!$('gShell').hidden){if(window.GroveTeam)GroveTeam.redraw()}else if(view==='hub'&&!$('gShell').hidden)keep(hub);else if(view==='stage'&&!$('gShell').hidden)keep(()=>stagePage(stage));else if(GroveBoard.tool())toolChrome()})}});}
  function prompt(w,changes){const t=w&&D().tool(w.tool);
    const box=document.createElement('div');box.className='gpr';box.id='gPrompt';
    box.innerHTML=`<div class="bx" role="dialog" aria-label="Open ${e(H.doc.title)}"><h2>${e(H.doc.title)}</h2><div class="opts">
      ${t?`<button class="op" onclick="GroveShell.resume()">Where you left off<span>${e(t.name)}${w.page&&w.page!==t.name?' · '+e(w.page):''}</span></button>`:''}
      <button class="op" onclick="GroveShell.closePrompt()">Hub<span>Every stage and tool</span></button>
      ${changes.length?`<button class="op" onclick="GroveShell.review()">Review changes<span>${changes.length} change${changes.length===1?'':'s'} since your last visit</span></button>`:''}</div></div>`;
    box.onclick=ev=>{if(ev.target===box)closePrompt()};document.body.appendChild(box);box._changes=changes;box._w=w}
  function closePrompt(){const b=$('gPrompt');if(b)b.remove();if(H)H.markSeen()}
  function resume(){const b=$('gPrompt');const w=b&&b._w;closePrompt();if(w){tool(w.tool,w.page);if(window.GroveGo&&GroveGo.land)GroveGo.land()}}
  function review(){const b=$('gPrompt');if(!b)return;const ch=b._changes||[];CHS=true;chPut2();document.querySelectorAll('.gtop .gchg .gz-bdg,.gtop .gmb .gz-bdg').forEach(b=>b.remove());const by={};
    ch.forEach((c,i)=>{c.i=i;const k=c.men?'Mentions':c.ar==='base'?'Scenes, days, cast & locations':(D().tool(c.ar)||{name:c.ar}).name;(by[k]=by[k]||[]).push(c)});
    b.querySelector('.bx').innerHTML=`<h2>Changes Since Your Last Visit</h2>${ch.length?'':'<p style="margin:0;font-size:14px">None</p>'}${Object.entries(by).map(([k,L])=>`<div class="grp">${e(k)}</div>${L.slice(0,30).map(c=>`<button class="ch" onclick="GroveShell.openChange(${c.i})"><span>${e(c.notes&&c.notes.length?c.notes.join('; '):c.n+' item'+(c.n===1?'':'s')+' changed')}</span><span class="w">${e(c.who||'')} · ${e(when(c.at))}</span></button>`).join('')}`).join('')}
      <div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="op gdn" style="padding:8px 14px;font-size:13px" onclick="GroveShell.closePrompt()">Done</button></div>`}
  function openChange(i){const b=$('gPrompt');const c=b&&(b._changes||[])[i];closePrompt();if(!c)return;const t=c.ar==='seq'?'seq':'sched';tool(t);
    if(c.men&&window.GroveComments)GroveComments.show(t,c.on)}

  function tool(id,pg){shut();if(id==='fin'){if(window.GroveBBCash)GroveBBCash.openFin();if(window.GroveBB)GroveBB.go('Cash Flow & Financing');id='budget'}const t=D().tool(id);if(!t||!t.live||!H)return;if(AL()&&GroveAlone.away(id,pg))return;if(window.GroveSide&&view==='tool'&&GroveBoard.tool()!==id)GroveSide.close();const b=$('gPrompt');if(b)b.remove();
    const was=view==='tool'?GroveBoard.tool():null;if(was){if(was!==id)prev={tool:was,page:curPage()}}
    else if(!landing){if(view==='hub')prev={v:'hub'};else if(view==='stage')prev={v:'stage',stage};else if(view==='team'&&window.GroveTeam&&GroveTeam.here())prev=GroveTeam.here()}
    view='tool';at({pid:H.id,view:'tool'});$('gShell').hidden=true;/* one header at a time, so its marks are never drawn on a hidden one */{const g=$('gShell').querySelector('.gtop');if(g)g.remove()}if(H.hold)H.hold();GroveBoard.show(H,id,pg)}
  function back(){if(window.GroveGo&&GroveGo.back())return;if(!prevTo())return;const p=prev;
    if(p.v==='hub'||p.v==='stage'||p.v==='team'){const go=()=>{if(p.v==='hub')hub();else if(p.v==='stage')stagePage(p.stage);else GroveTeam.again(p)};
      if(GroveBoard.tool()){if(view==='tool')prev={tool:GroveBoard.tool(),page:curPage()};GroveBoard.leave().then(go)}else go();return}
    tool(p.tool,p.page)}
  // after a refresh: straight back to the production and page this tab was on (no prompt)
  // landing: the page is being put back where it was; nothing about where it is gets saved until it's there
  let restored=false,restoring=false,landing=false;
  const landed=()=>{landing=false;if(window.GroveGo&&GroveGo.land)GroveGo.land()};
  function restore(){if(restored)return false;restored=true;const a=atGet();if(!a||!a.pid)return false;restoring=landing=true;let bad='';
    (async()=>{ensure();if(window.GroveHome)GroveHome.hide();const el=$('gShell');el.hidden=false;el.innerHTML='<div class="gbusy">Opening…</div>';
      let h=null;for(let n=0;n<4&&!h;n++){const t=D().open(a.pid);try{await Promise.all([t.ready,GroveLoad.ready()]);h=t}catch(x){bad=x&&x.code||'';try{await t.close()}catch(y){}
          if(x&&(x.code==='not-found'||x.code==='permission-denied')){at(null);break}if(n<3)await new Promise(r=>setTimeout(r,1500))}}
      restoring=false;if(!h||staleSample(h))landing=false;
      if(!h){if(AL()&&GroveAlone.shut(['not-found','permission-denied'].includes(bad)?'production':'offline'))return;el.hidden=true;if(atGet())toast('That production couldn’t be opened. Check your connection.');GroveHome.render();return}
      if(staleSample(h)){await freshSample(h,a.pid);return}
      try{await D().personal()}catch(x){}if(window.GroveMine)GroveMine.reset(a.pid);
      H=h;chGet();H.dateStart();GroveLoad.prod();wire(H);if(AL()){landing=false;GroveAlone.go();return}H.markSeen();prev=a.prev||null;
      if(a.view==='tool'){const w=(window.GroveGo&&GroveGo.last(a.pid))||GroveBoard.where(a.pid);const t=w&&D().tool(w.tool);if(t&&t.live&&H.canSee(t.id)){tool(w.tool,w.page);landed();return}}
      if(a.view==='stage'&&a.stage&&STAGES().some(([k])=>k===a.stage)){stagePage(a.stage);landed();return}
      if(a.view==='team'&&window.GroveTeam&&GroveTeam.canGo(a)){await GroveTeam.again(a);landed();return}
      hub();landed()})().catch(x=>{restoring=landing=false;console.error(x)});return true}
  async function closeCurrent(){prev=null;const b=$('gPrompt');if(b)b.remove();if(GroveBoard.tool()||GroveBoard.handle())await GroveBoard.leave();if(H){await H.close();H=null}}
  async function home(){shut();if(AL()&&GroveAlone.away('',''))return;at(null);prev=null;if(window.GroveGo)GroveGo.clear();pin=null;await closeCurrent();const el=$('gShell');if(el)el.hidden=true;hideTool();const top=document.querySelector('.top');if(top)top.hidden=true;GroveHome.render()}

  // ---------- Jump to (⌘K)
  function jump(){if(!H)return;shut();jHome=false;const j=$('gJump');j.hidden=false;
    j.innerHTML=`<div class="bx" role="dialog" aria-label="Jump to"><label><span>Jump To</span><input id="gJq" autocomplete="off" aria-label="Jump to" oninput="GroveShell.jumpQ(this.value)"></label><div class="res" id="gJr"></div>
     <div class="ft"><span><b>↑ ↓</b> move</span><span><b>return</b> open</span><span><b>esc</b> close</span></div></div>`;
    j.onclick=ev=>{if(ev.target===j)j.hidden=true};jumpQ('');setTimeout(()=>$('gJq').focus(),10)}
  let jHome=false;
  function jumpHome(){ensure();jHome=true;const j=$('gJump');j.hidden=false;
    j.innerHTML=`<div class="bx" role="dialog" aria-label="Jump to"><label><span>Jump To</span><input id="gJq" autocomplete="off" aria-label="Jump to" oninput="GroveShell.jumpQ(this.value)"></label><div class="res" id="gJr"></div>
     <div class="ft"><span><b>↑ ↓</b> move</span><span><b>return</b> open</span><span><b>esc</b> close</span></div></div>`;
    j.onclick=ev=>{if(ev.target===j)j.hidden=true};jumpQ('');setTimeout(()=>$('gJq').focus(),10);
    if(window.GroveHome&&GroveHome.rows&&!GroveHome.rows().length&&GroveHome.fetch)GroveHome.fetch().then(()=>{if(!$('gJump').hidden&&jHome)jumpQ(($('gJq')||{}).value||'')})}
  // the account's productions and pages, for Jump To on the Productions page (and inside a production, other productions by name)
  function homeGroups(q,m,js){const G=[];const R=(window.GroveHome&&GroveHome.rows&&GroveHome.rows())||[];const cur=H&&H.id;
    const P=R.filter(r=>r.id!==cur&&m((r.title||'Untitled production')+' '+((r.settings||{}).school==='NYU'?'nyu':'')));
    if(jHome||q)G.push(['Productions',P.slice(0,jHome?40:6).map(r=>({l:r.title||'Untitled production',w:(r.settings||{}).school==='NYU'?'NYU · Production':'Production',go:jHome?`GroveHome.open(${js(r.id)})`:`GroveShell.home().then(()=>GroveHome.open(${js(r.id)}))`}))]);
    const PG=[['prod','Productions'],['slate','Production Slate'],['pv','People & Vendors'],['rates','Rate Library'],['rules','Rules & Requirements'],['pace','Pace Record']];
    if(jHome)G.push(['Pages',PG.filter(([k,n])=>m(n)).map(([k,n])=>({l:n,w:'Account',n:1,go:`GroveHome.tab('${k}')`}))]);
    else if(q)G.push(['Account',PG.filter(([k,n])=>m(n)).map(([k,n])=>({l:n,w:'Account',n:1,go:`GroveShell.home().then(()=>GroveHome.tab('${k}'))`}))]);
    if(jHome)G.push(['Do',[['+ New Production','GroveHome.newProd()'],['Open the Sample','GroveHome.sample()']].filter(([n])=>m(n)).map(([l,go])=>({l,w:'',n:1,go}))]);
    return G}
  function jumpQ(q){q=q.trim().toLowerCase();if(jHome&&!(window.GroveHome&&GroveHome.shown&&GroveHome.shown()))jHome=false;
    if(jHome){const m=s=>!q||String(s).toLowerCase().includes(q);const js=v=>JSON.stringify(String(v)).replace(/"/g,'&quot;');const G=homeGroups(q,m,js);
      jumpItems=[];const html=G.filter(g=>g[1].length).map(([g,L])=>`<div class="g">${g}</div>`+L.map(x=>{const i=jumpItems.length;jumpItems.push(x);
        return `<button class="it ${i===0?'on':''}" data-i="${i}" onclick="GroveShell.jumpGo(${i})"><b>${e(x.l)}</b><span class="w ${x.n?'n':''}">${e(x.w)}</span></button>`}).join('')).join('');
      jumpSel=jumpItems.length?0:-1;$('gJr').innerHTML=html||'<div class="none">Nothing matches</div>';mark();return}const m=s=>!q||String(s).toLowerCase().includes(q);const G=[];
    const js=v=>JSON.stringify(String(v)).replace(/"/g,'&quot;');
    {const b=!q&&prevTo();if(b)G.push(['Back To',[{l:b.n+(b.p?' · '+b.p:''),w:'Where you just were',n:1,go:'GroveShell.back()'}]])}
    // tools under the stages their menus use (rec 1): the stage name shown is the one the tool is in now
    const tools=D().TOOLS.filter(t=>!t.part&&t.stages.length&&H.canSee(t.id)&&m(t.name)&&!(t.travelOnly&&!(H.doc.settings||{}).travel)).map(t=>({l:t.name,w:t.live?D().stageName(t.stages.filter(k=>st(k)==='on').pop()||t.stages[0]):'Coming',soon:!t.live,go:t.live?`GroveShell.tool('${t.id}')`:''}));
    G.push(['Tools',tools]);
    G.push(['Stages',STAGES().filter(([k,n])=>m(n)).map(([k,n])=>({l:n,w:st(k)==='on'?'Active':st(k)==='done'?'Done':'Not Started',n:1,go:`GroveShell.stage('${k}')`}))]);
    if(q){const recs=t=>H.all(t).map(r=>r.d).filter(Boolean);
      // a scene number with an apostrophe or & still opens: the key goes through as JSON
      G.push(['Scenes',recs('scene').filter(d=>d.s&&m('sc '+d.k+' '+(d.s.ie||'')+' '+(d.s.set||'')+' '+(d.s.syn||''))).slice(0,8).map(d=>({l:`Sc ${d.k} · ${d.s.ie||''} ${d.s.set||''}`,w:'Schedule',go:`GroveShell.scene(${js(d.k)})`}))]);
      const days=recs('day').filter(d=>m('day '+d.k+' '+((d.s||{}).date||''))).slice(0,6);
      G.push(['Days',days.map(d=>({l:`Day ${d.k}${d.s&&d.s.date?' · '+d.s.date:''}`,w:'Schedule',go:`GroveShell.day(${js(d.k)})`}))]);
      if(H.canSee('call'))G.push(['Call Sheets',days.map(d=>({l:`Call Sheet · Day ${d.k}`,w:'Call Sheets',go:`GroveCall.open(${js(d.k)})`}))]);
      if(H.canSee('dpr'))G.push(['DPRs',days.map(d=>({l:`DPR · Day ${d.k}`,w:'DPRs',go:`GroveDPR.open(${js(d.k)})`}))]);
      if(H.canSee('live'))G.push(['Day Tracker',days.map(d=>({l:`Day Tracker · Day ${d.k}`,w:'Day Tracker',go:`GroveShell.tool('live','Today');GroveLive.day(${js(d.k)})`}))]);
      const ppl=H.all('pp').filter(r=>!(r.d&&r.d.kind==='cast'&&!(r.d.roles||[]).length&&!H.get('cast~'+encodeURIComponent(r.d.ck)))).map(r=>({id:r.id,d:r.d||{}})).map(x=>{let n=x.d.name||'';if(!n&&x.d.kind==='cast'){const c=H.get('cast~'+encodeURIComponent(x.d.ck));n=c&&c.d&&c.d.s&&c.d.s.actor||''}return Object.assign(x,{n})}).filter(x=>x.n&&m(x.n+' '+(x.d.title||'')+' '+(x.d.dept||''))).slice(0,8);
      if(H.canSee('people'))G.push(['People',ppl.map(x=>({l:x.n+(x.d.title?' · '+x.d.title:''),w:'People',go:`GroveShell.tool('people','Roster');setTimeout(()=>GrovePeople.pick(${js(x.id)}),400)`}))]);
      const cast=recs('cast').filter(d=>d.s&&m((d.s.ch||'')+' '+(d.s.actor||''))).slice(0,6);
      G.push(['Cast',cast.map(d=>({l:`${d.s.ch}${d.s.actor?' · '+d.s.actor:''}`,w:'People',go:H.canSee('people')?`GroveShell.tool('people','Roster');setTimeout(()=>GrovePeople.pick(GrovePeople.castPP(${js(d.k)}).id),400)`:`GroveShell.cast(${js(d.k)})`}))]);
      if(H.canSee('people'))G.push(['Candidates',H.all('cand').filter(r=>r.d&&m(r.d.name)).slice(0,6).map(r=>({l:r.d.name,w:'Casting',go:`GroveShell.tool('people','Casting');setTimeout(()=>GroveCast.pick(${js(r.id.replace(/^cand~/,''))}),400)`}))]);
      if(H.canSee('loc'))G.push(['Locations',recs('loc').filter(d=>m((d.k||'')+' '+((d.s||{}).address||''))).slice(0,6).map(d=>({l:d.k,w:'Locations',go:`GroveShell.tool('loc','Shooting Locations');setTimeout(()=>GrovePeople.restore({locSel2:${js(d.k)}})||render(),200)`}))
        .concat(H.all('op').filter(r=>r.d&&m((r.d.name||'')+' '+(r.d.type||''))).slice(0,4).map(r=>({l:r.d.name+(r.d.type?' · '+r.d.type:''),w:'Set Operations',go:`GroveShell.tool('loc','Set Operations');setTimeout(()=>GrovePeople.restore({opSel:${js(r.id)}})||render(),200)`})))]);
      try{const b=H.sens&&H.sens('bb');const V=Object.keys((b&&b.vend)||{}).filter(m).slice(0,6);if(V.length&&H.canSee('budget'))G.push(['Vendors',V.map(v=>({l:v,w:'Budget & Books',go:`GroveShell.tool('budget')`}))])}catch(x){}
      if(H.canSee('call')&&m('travel distant location map movement'))G.push(['Travel',[{l:'Travel',w:'Call Sheets',go:`GroveShell.tool('call','Travel')`}]])
      homeGroups(q,m,js).forEach(g=>G.push(g))}
    jumpItems=[];const html=G.filter(g=>g[1].length).map(([g,L])=>`<div class="g">${g}</div>`+L.map(x=>{const i=jumpItems.length;jumpItems.push(x);
      return `<button class="it ${i===0?'on':''}" data-i="${i}" ${x.soon?'disabled':`onclick="GroveShell.jumpGo(${i})"`}>${x.soon?e(x.l):`<b>${e(x.l)}</b>`}<span class="w ${x.n||x.soon?'n':''}">${e(x.w)}</span></button>`}).join('')).join('');
    jumpSel=jumpItems.findIndex(x=>!x.soon);$('gJr').innerHTML=html||'<div class="none">Nothing matches</div>';mark()}
  function mark(){document.querySelectorAll('#gJr .it').forEach(b=>b.classList.toggle('on',+b.dataset.i===jumpSel));const on=document.querySelector('#gJr .it.on');if(on)on.scrollIntoView({block:'nearest'})}
  function jumpKey(ev){if(ev.key==='Escape'){$('gJump').hidden=true;return}
    const nx=d=>{let i=jumpSel;for(let k=0;k<jumpItems.length;k++){i=(i+d+jumpItems.length)%jumpItems.length;if(!jumpItems[i].soon)return i}return jumpSel};
    if(ev.key==='ArrowDown'){ev.preventDefault();jumpSel=nx(1);mark()}else if(ev.key==='ArrowUp'){ev.preventDefault();jumpSel=nx(-1);mark()}
    else if(ev.key==='Enter'){ev.preventDefault();jumpGo(jumpSel)}}
  function jumpGo(i){const x=jumpItems[i];if(!x||x.soon)return;$('gJump').hidden=true;new Function(String(x.go).replace(/&quot;/g,'"'))()}

  // ---------- New production
  let np=null;
  async function newProduction(){ensure();if(window.GroveHome)GroveHome.hide();np={title:'',places:[{country:'United States',state:'',city:''}],start:'pre',sd:'',days:'',first:''};
    const el=$('gShell');el.hidden=false;hideTool();drawNP();
    // the person's Script Desk scripts
    try{const L=await GroveSD.scripts();if(np)np.scripts=L}catch(x){if(np)np.scripts=[]}if(np&&!$('gShell').hidden)drawNP()}
  const US=['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','District of Columbia','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming','Puerto Rico'];
  function drawNP(){const el=$('gShell');const u=(CFAccount.user()||{});const ini=((u.displayName||u.email||'?').trim()[0]||'?').toUpperCase();
    const pl=np.places.map((p,i)=>{const us=p.country.trim().toLowerCase()==='united states';
      return `<div class="box"><label><span>Country</span><input value="${e(p.country)}" oninput="GroveShell.np('places.${i}.country',this.value,1)" aria-label="Country"></label>
       <label><span>${us?'State':'State or region'}</span>${us?`<select onchange="GroveShell.np('places.${i}.state',this.value)"><option value="">—</option>${US.map(s=>`<option ${p.state===s?'selected':''}>${s}</option>`).join('')}</select>`:`<input value="${e(p.state)}" oninput="GroveShell.np('places.${i}.state',this.value)">`}</label>
       <label><span>City</span><input value="${e(p.city)}" oninput="GroveShell.np('places.${i}.city',this.value)"></label>
       ${np.places.length>1?`<button class="x" aria-label="Remove this place" onclick="GroveShell.npDel(${i})">×</button>`:''}</div>`}).join('');
    el.innerHTML=`<header class="gtop gt-np"><a class="mk" onclick="GroveShell.home()"><img src="grove-mark.png" alt="">The Grove</a><span class="gcrs"><span class="gsl">/</span><span class="gcr">New Production</span></span></header>
     <div class="gnp"><h1>New production</h1>
      <label class="f"><span>Title</span><input class="big" id="gnT" value="${e(np.title)}" oninput="GroveShell.np('title',this.value)" onkeydown="if(event.key==='Enter')GroveShell.npCreate()"></label>
      <section class="f"><div class="opt"><span style="font-weight:900">Where are you shooting?</span><span>Optional</span></div>${pl}
       <a style="font-weight:900" onclick="GroveShell.npAdd()">+ Add another place</a></section>
      <section class="f"><span>Starting in</span><div class="gseg">${STAGES().map(([k,n])=>`<button class="${np.start===k?'on':''}" onclick="GroveShell.np('start','${k}',1)">${e(n)}</button>`).join('')}</div></section>
      <section class="f"><div class="opt"><span style="font-weight:900">Script</span><span>Optional</span></div>
       <div class="box" style="grid-template-columns:1fr"><label><span>Link from Script Desk</span><select onchange="GroveShell.np('sd',this.value);if(this.value)GroveShell.np('fd',null,1)"><option value="">None</option>${(np.scripts||[]).map(s=>`<option value="${e(s.id)}" ${np.sd===s.id?'selected':''}>${e(s.title)}${s.draft?' · '+e(s.draft):''}</option>`).join('')}</select></label>
       ${np.scripts&&!np.scripts.length?'<div style="font-size:12.5px">No scripts in your Script Desk account yet.</div>':''}
       <div class="npfd">${np.fd?`<span><b>${e(np.fd.o.file)}</b> · ${np.fd.n} scene${np.fd.n===1?'':'s'}</span><a onclick="GroveShell.np('fd',null,1)">Remove</a>`:`<span>or</span><a onclick="GroveShell.npFd()">Import a Final Draft file (.fdx) or PDF</a>`}</div></div></section>
      <section class="f"><div class="opt"><span style="font-weight:900">Shoot days</span><span>Optional</span></div>
       <div class="box"><label><span>Number of days</span><input inputmode="numeric" value="${e(np.days)}" oninput="GroveShell.np('days',this.value)"></label><label><span>First shoot day</span><input type="date" value="${e(np.first)}" onchange="GroveShell.np('first',this.value)"></label></div></section>
      <div class="foot"><button class="go" id="gnGo" onclick="GroveShell.npCreate()">Create production</button><button class="cancel" onclick="GroveShell.home()">Cancel</button><span class="err" id="gnErr"></span></div></div>`;
    void ini}
  function npSet(path,v,redraw){const ks=path.split('.');let o=np;for(let i=0;i<ks.length-1;i++)o=o[ks[i]];o[ks[ks.length-1]]=v;if(redraw)drawNP()}
  async function npCreate(){const t=(np.title||'').trim();if(!t){$('gnT').focus();$('gnErr').textContent='Type a title first.';return}
    const days=Math.max(0,Math.min(200,parseInt(np.days,10)||0));const go=$('gnGo');go.disabled=true;go.textContent='Creating…';
    const places=np.places.map(p=>({id:'pl'+Math.random().toString(36).slice(2,9),country:p.country.trim(),state:p.state.trim(),city:p.city.trim()})).filter(p=>p.country||p.state||p.city);
    const sdm=np.sd&&(np.scripts||[]).find(s=>s.id===np.sd);const fd=np.fd||null;let pid;
    try{pid=await D().create({title:t,places,start:np.start,days:days||null,first:np.first||''})}
    catch(x){go.disabled=false;go.textContent='Create production';$('gnErr').textContent=x&&x.code==='permission-denied'?'Your account storage refused it. The new security rules may not be published yet.':'Couldn’t create it. Check your connection.';return}
    np=null;ensure();const h=D().open(pid);await h.ready;H=h;GroveLoad.prod();wire(h);
    // starting days, and the first shoot day on the calendar
    if(days||sdm||fd){const st=emptyState();if(days){st.DAYS={};st.BOARD={};for(let k=1;k<=days;k++){st.DAYS[k]={date:'',call:420,sunset:1020,crew:null};st.BOARD[k]=freshDay()}}
      if(np===null&&days&&places)void 0;
      const first=h.doc.settings.first;if(first){st.P.cal=Object.assign({start:'',week:[false,true,true,true,true,true,true],off:[],holidays:[],travel:[],events:[],deadlines:[]},st.P.cal||{},{start:first})}
      await GroveBoard.seed(h,st,{sd:null})}
    if(window.GroveRemind)await GroveRemind.seedNew(h);
    if(window.GroveSheets)GroveSheets.seedNew(h);
    if(window.GroveDPR&&GroveDPR.seedNew)GroveDPR.seedNew(h);
    let bad='';if(sdm){try{await GroveBoard.sdLink(h,sdm.id)}catch(x){console.warn('script desk',x);bad=sdm.title||'The Script Desk script'}}
    if(fd){try{await GroveBoard.fdLink(h,fd.o)}catch(x){console.warn('import',x);bad=fd.o.file||fd.o.title||'The script'}}
    hub();if(bad)GroveScript.failed(bad);else if(fd)GroveScript.done(fd,false)}

  window.GroveShell={fresh(){if(view==='stage')spFresh();else if(view==='hub')hubFresh()},isNYU:h=>h?isNYU0(h):isNYU(),open,hub,stage(k){if(!H)return;if(GroveBoard.tool()){if(view==='tool')prev={tool:GroveBoard.tool(),page:curPage()};GroveBoard.leave().then(()=>stagePage(k))}else stagePage(k)},
    back,restore,busy:()=>!!H||restoring,pin(k){pin=k},pop,here,stgOpen,drawer,dstg(k){dwK=dwK===k?'':k;drawDrw()},shut,changes,saveMark,marks:shellMarks,inis,
    tool,home,jump,jumpHome,jumpQ,jumpGo,toolChrome,resume,review,closePrompt,openChange,newProduction,np:npSet,npCreate,
    async npFd(){const r=await GroveScript.pick(null);if(r&&np){np.fd=r;np.sd='';drawNP()}},
    npAdd(){np.places.push({country:'United States',state:'',city:''});drawNP()},npDel(i){np.places.splice(i,1);drawNP()},
    async setStage(k,v){if(!H||!H.isOwner())return;await H.setStage(k,v);if(view==='hub')hub();else stagePage(stage)},
    scene(k){tool('sched','Scene Data');try{sdSel=k;render()}catch(x){}},
    day(k){tool('sched','Schedule');try{schTab='Board';selDay=+k;selSc=null;selB=null;render();setTimeout(()=>{const el=document.querySelector(`#main [data-cm="day:${+k}"]`);if(el)el.scrollIntoView({block:'start'})},60)}catch(x){}},
    cast(k){tool('sched','Elements');try{elTab='Cast';castSel=k;elSel=null;locSel=null;render()}catch(x){}},
    acct(){shut();GroveHome.settings()},
    async signOut(){shut();at(null);await closeCurrent();const el=$('gShell');if(el)el.hidden=true;GroveHome.signOut()},
    side(){const w=document.querySelector('.wrap');if(!w)return;const c=w.classList.toggle('collapsed');try{localStorage.setItem('g.side',c?'0':'1')}catch(x){}},
    handle:()=>H,view:()=>view,stageOn:()=>view==='stage'?stage:null,landing:()=>landing,mark(o){if(H)at(Object.assign({pid:H.id},o))},script:h=>scriptOf(h||H),header:(c,t)=>header(c,t),stageNav,ensure,setView(v){if(view==='tool'&&v!=='tool'&&GroveBoard.tool())prev={tool:GroveBoard.tool(),page:curPage()};view=v},hideTool,US,
    async leaveTool(){if(GroveBoard.tool()){if(view==='tool')prev={tool:GroveBoard.tool(),page:curPage()};await GroveBoard.leave()}else if(view==='stage'&&!landing)prev={v:'stage',stage};else if(view==='hub'&&!landing)prev={v:'hub'}},
    // the sample, as a production of its own
    async sample(){await GroveLoad.ready();const S=window.GroveSample;const pid=await D().create({title:S?S.title:'Sample · Half Light',start:'pre'});ensure();const h=D().open(pid);await h.ready;H=h;GroveLoad.prod();wire(h);
      if(S){await S.make(h)}else{const s=clone(SAMPLE);await GroveBoard.seed(h,s,{sd:null});if(window.GroveTravel)GroveTravel.sample(h)}
      await h.pay();hub()}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ensure);else ensure();
})();
