/* The Grove · Home.
   Account-level tabs: Productions · Production Slate · People & Vendors · Rate Library · Rules & Requirements · Pace Record.
   Rules & Requirements (renamed from Union & Permit Rules, agreed Dec 12): Unions · Permits · Festivals · Awards (festival sheets in grove-festlib.js).
   People & Vendors and Your rates live in the signed-in person's own storage (users/{uid}/grove) and nobody else can read them.
   Verified rates and union rules come from data/sag-aftra-rates-2026.json (read from SAG-AFTRA's official sheets). */
(function(){
  'use strict';
  const css=`
#gHome .pr-wrap{max-width:1280px;margin:0 auto;padding:24px;display:grid;grid-template-columns:280px minmax(0,1fr);gap:24px;align-items:start}
#gHome .pr-list{background:#fff;border:1px solid #ddd6c9;position:sticky;top:110px}
#gHome .pr-list .ctl{padding:12px 14px;display:flex;flex-direction:column;gap:8px;border-bottom:1px solid #ddd6c9}
#gHome .pr-list .ctl label{font:900 10.5px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase}
#gHome .pr-list select{font-weight:700;border-width:1.5px}
#gHome .pr-gone{padding:10px 14px;border-top:1px solid #ddd6c9;font:13px Lato,sans-serif;color:#111}#gHome .pr-gone summary{cursor:pointer;font-weight:700}#gHome .pr-gone>div{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:6px}
#gHome .pr-row,.pr-pick .pr-row{display:block;width:100%;text-align:left;background:#fff;border:0;border-top:1px solid #ddd6c9;border-left:4px solid transparent;padding:10px 14px;color:#111;font:13px Lato,sans-serif}
#gHome .pr-list .pr-row:nth-child(2){border-top:0}
#gHome .pr-row:hover,.pr-pick .pr-row:hover{background:#fbf6ef}
#gHome .pr-row.on{background:#f6ece3;border-left-color:#bd5103}
#gHome .pr-row b,.pr-pick .pr-row b{display:block;font-weight:900;font-size:13.5px}#gHome .pr-row span{font-size:12px;display:block}
#gHome .pr-row .pr-dd{font-weight:900;margin-top:3px}
#gHome .pr-pick,.pr-pick{border:1px solid #ddd6c9;max-height:50vh;overflow:auto}
#gHome .pr-rec,.pr-rec{background:#fff;border:1px solid #ddd6c9;padding:22px 26px;min-width:0}
#gHome .pr-rec h2{font:600 32px/1.1 "EB Garamond",serif;margin:0}
#gHome .pr-top{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:6px}
#gHome .pr-meta{font-size:13px;font-weight:700;margin-bottom:16px}
#gHome .pr-crew{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));border:1.5px solid #111;margin-bottom:18px}
#gHome .pr-crew div{padding:8px 12px;border-right:1px solid #e4ddd0;border-bottom:1px solid #e4ddd0}
#gHome .pr-crew i{display:block;font:900 10px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase;font-style:normal}
#gHome .pr-crew b{font-size:14px}#gHome .pr-crew a{color:#111;cursor:pointer;border-bottom:1px dotted #111}#gHome .pr-crew a:hover{color:#bd5103}
#gHome .pr-days{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 18px}
#gHome .pr-day{border:1.5px solid #111;padding:6px 10px;font-size:12px;font-weight:700;min-width:98px}#gHome .pr-day b{display:block;font-size:13px}#gHome .pr-day .s{font-weight:900}
#gHome .pr-red{color:#b00012}#gHome .pr-grn{color:#1d6b2a}
#gHome .pr-box{background:#fff;border:1.5px solid #111;padding:0 14px 14px}
#gHome .pr-tabs{display:flex;border-bottom:1.5px solid #111;margin:0 -14px 4px;padding:0 14px}
#gHome .pr-tabs span{font:900 12.5px Lato,sans-serif;padding:9px 14px;color:#111;border:1.5px solid transparent;border-bottom:0;margin-bottom:-1.5px;cursor:pointer}
#gHome .pr-tabs span.on{background:#fff;border-color:#111;border-bottom:1.5px solid #fff;color:#bd5103}
#gHome .pr-key{display:flex;gap:16px;font-size:11.5px;font-weight:700;align-items:center;padding:8px 0 2px}#gHome .pr-key i{display:inline-block;width:18px;height:9px;margin-right:5px;vertical-align:-1px}
#gHome .pr-key i.e{border:1.5px solid #111;box-sizing:border-box;background:#fff}#gHome .pr-key i.o{background:#bd5103}#gHome .pr-key i.f{background:#1d6b2a}
#gHome .pr-sec{font:900 11px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin:14px 0 2px;display:flex;justify-content:space-between}
#gHome .pr-cat{display:grid;grid-template-columns:210px minmax(0,1fr) 110px 86px;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid #e4ddd0}
#gHome .pr-cat .l b{font-size:13.5px;display:block}#gHome .pr-cat .l span{font-size:11.5px;display:block}#gHome .pr-cat .n{font-size:12px;text-align:right;font-weight:700;white-space:nowrap}#gHome .pr-cat .df{font-weight:900;font-size:14px;text-align:right;white-space:nowrap}
#gHome .pr-bar{position:relative;height:22px}#gHome .pr-bar .e{position:absolute;left:0;top:0;height:9px;border:1.5px solid #111;box-sizing:border-box;background:#fff}#gHome .pr-bar .a{position:absolute;left:0;top:12px;height:10px}#gHome .pr-bar .a.o{background:#bd5103}#gHome .pr-bar .a.f{background:#1d6b2a}
#gHome .pr-t{width:100%;border-collapse:collapse;font-size:12.5px;background:#fff}
#gHome .pr-t th{background:#3c4650;color:#fff;font:900 10.5px Lato,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-align:left;padding:8px 9px;vertical-align:bottom}
#gHome .pr-t th.r,#gHome .pr-t td.r{text-align:right}
#gHome .pr-t .pr-hd{font-weight:700;text-transform:none;letter-spacing:0}
#gHome .pr-t td{padding:6px 9px;border-bottom:1px solid #e4ddd0;vertical-align:top}
#gHome .pr-t td b{font-size:13.5px}
#gHome .pr-t tr.pr-g td{background:#141414;color:#fff;font:900 11px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:7px 9px;cursor:pointer}
#gHome .pr-c{white-space:nowrap}#gHome .pr-c span{display:block;font-size:11px;font-weight:700}
#gHome .pr-c span.pr-d{display:inline;margin-left:4px;font-weight:900;font-size:11.5px}
#gHome .pr-t td.all{background:#fbf6ee}
#gHome .pr-u{font-size:11.5px}
#gHome .pr-no{font-weight:700}
#gHome .pr-who{display:inline-flex;align-items:center;gap:8px;background:#111;color:#fff;padding:5px 10px;font-weight:900;font-size:12.5px}
#gHome .pr-who a{color:#f3e7d2!important;font-weight:900;font-size:15px;cursor:pointer}
#gHome .pr-use{border:1.5px solid #111;padding:12px 14px;margin-top:18px;display:flex;justify-content:space-between;align-items:center;gap:14px}
#gHome .pr-use b{font-size:13.5px}
#gHome .pr-nt{padding:9px 0;border-bottom:1px solid #e4ddd0;font-size:13px}#gHome .pr-nt b{margin-right:10px}
@media (max-width:900px){#gHome .pr-wrap{grid-template-columns:1fr}#gHome .pr-list{position:static}}
.gh-nyu{font:900 10px Lato,sans-serif;letter-spacing:.08em;color:#57068c;border:1.5px solid #57068c;border-radius:4px;padding:1px 5px;white-space:nowrap;vertical-align:3px;margin-left:4px}
#gHome{position:fixed;inset:0;z-index:150;background:#fbf9f5;color:#111;font:13px/1.45 Lato,sans-serif;overflow:auto}
#gHome[hidden]{display:none}
#gHome a{color:#bd5103;text-decoration:none;cursor:pointer}#gHome a:hover{color:#8a3a02}
#gHome button{font-family:Lato,sans-serif;cursor:pointer}
#gHome .gh-top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:14px;height:50px;padding:0 18px;background:#161616;color:#fff}
#gHome .gh-mark{display:inline-flex;align-items:center;gap:9px;font:600 italic 23px "EB Garamond",serif;color:#f3e7d2}
#gHome .gh-mark img{width:28px;height:28px;border-radius:6px}
#gHome .gh-r{margin-left:auto;display:flex;gap:8px;align-items:center;position:relative}
#gHome .gh-tool{border:1.5px solid #fff;color:#fff!important;padding:5px 11px;font-weight:700}
#gHome .gh-tool:hover{background:#333}
#gHome .gh-av{width:30px;height:30px;border-radius:50%;border:1.5px solid #f3e7d2;background:#bd5103;color:#fff;font:700 11.5px Lato,sans-serif;display:inline-flex;align-items:center;justify-content:center;padding:0}
#gHome .gh-menu{position:absolute;right:0;top:40px;background:#fff;color:#111;border:2px solid #111;min-width:230px;box-shadow:0 10px 26px rgba(0,0,0,.22)}
#gHome .gh-menu[hidden]{display:none}
#gHome .gh-menu .who{padding:10px 14px;border-bottom:1px solid #ddd6c9;font-size:12px}#gHome .gh-menu .who b{display:block;font-size:13px}
#gHome .gh-menu button{display:block;width:100%;text-align:left;background:#fff;border:0;padding:10px 14px;font-weight:700;font-size:13px;color:#111}
#gHome .gh-menu button:hover{background:#f6ece3}
#gHome .gh-tabs{display:flex;background:#fff;border-bottom:1px solid #ddd6c9;padding:0 20px;flex-wrap:wrap}
#gHome .gh-tabs button{display:flex;align-items:center;gap:7px;padding:12px 16px;background:none;border:0;border-bottom:3px solid transparent;font-weight:700;font-size:13px;color:#111}
#gHome .gh-tabs button.on{font-weight:900;border-bottom-color:#bd5103}
#gHome .gh-rv{background:#b00012;color:#fff;font-size:10.5px;font-weight:900;padding:1px 6px}#gHome .gh-wt{border:1.5px solid #bd5103;color:#bd5103;font-size:10px;font-weight:900;padding:0 5px}#gHome .gh-gt{border:1px solid #111;font-size:10px;font-weight:900;padding:0 5px;margin-right:6px}
#gHome .gh-due{background:#b00012;color:#fff;font-size:10.5px;font-weight:900;padding:1px 6px}
#gHome main{max-width:1200px;margin:0 auto;padding:30px 24px 60px}
#gHome h1{font:600 34px/1.1 "EB Garamond",serif;margin:0}
#gHome h2.gh-sec{font:600 italic 22px/1.2 "EB Garamond",serif;color:#bd5103;margin:0}
#gHome .gh-head{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:22px}
#gHome .gh-go{margin-left:auto;background:#bd5103;color:#fff!important;padding:9px 16px;font-weight:900;border:0;font-size:13px}
#gHome .gh-go:hover{background:#d45c06}
.gh-go2{margin-left:auto;background:#fff;color:#111;border:1.5px solid #111;padding:8px 15px;font-weight:900;font-size:13px}
.gh-go2:hover{background:#faf3e6}
#gHome .gh-btn{border:1.5px solid #111;background:#fff;color:#111;padding:5px 12px;font-weight:700;font-size:12.5px}
#gHome .gh-btn:hover{background:#111;color:#fff}
#gHome .gh-btn.on{background:#111;color:#fff}
#gHome .gh-seg{display:inline-flex}#gHome .gh-seg .gh-btn+.gh-btn{border-left:0}
#gHome input,#gHome select,#gHome textarea{font:13px Lato,sans-serif;padding:7px 8px;border:1px solid #111;background:#fff;color:#111;border-radius:0;box-sizing:border-box}
#gHome input:focus,#gHome select:focus,#gHome textarea:focus{outline:2px solid #bd5103;outline-offset:-1px}
#gHome input[type=checkbox]{width:16px;height:16px;padding:0;accent-color:#bd5103}
/* productions */
#gHome .gh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px}
#gHome .gh-card{position:relative;display:flex;flex-direction:column;gap:14px;background:#fff;border:1px solid #ddd6c9;padding:20px;color:#111!important;text-align:left}
#gHome .gh-card:hover{border-color:#111}
#gHome .gh-card .t{font:600 26px/1.1 "EB Garamond",serif;padding-right:28px}
#gHome .gh-bar{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px}#gHome .gh-bar span{height:8px}
#gHome .s-done{background:#111}#gHome .s-on{background:#bd5103}#gHome .s-off{background:#ddd6c9}
#gHome .gh-chips{margin-top:8px;display:flex;gap:6px;flex-wrap:wrap}
#gHome .gh-chip{background:#bd5103;color:#fff;font-weight:700;font-size:11.5px;padding:2px 8px}
#gHome .gh-meta{display:flex;flex-direction:column;gap:5px;font-size:12.5px}
#gHome .gh-owner{border:1.5px solid #111;font-weight:900;font-size:11px;padding:1px 7px}
#gHome .gh-creator{background:#111;color:#f3e7d2;font-weight:900;font-size:11px;padding:2px 8px;align-self:flex-start}
#gHome .gh-dots{position:absolute;top:12px;right:10px;background:none;border:0;font:900 18px/1 Lato,sans-serif;padding:4px 8px;color:#111}
#gHome .gh-dots:hover{background:#f6ece3}
#gHome .gh-cmenu{position:absolute;top:40px;right:10px;background:#fff;border:1.5px solid #111;z-index:3}
#gHome .gh-cmenu button{display:block;background:#fff;border:0;padding:9px 14px;font-weight:700;font-size:12.5px;color:#111;white-space:nowrap}
#gHome .gh-cmenu button:hover{background:#f6ece3}#gHome .gh-cmenu button.bad{color:#b00012}
#gHome .gh-legend{display:flex;gap:18px;align-items:center;margin-top:14px;font-size:12px;flex-wrap:wrap}
#gHome .gh-legend span{display:inline-flex;gap:6px;align-items:center}#gHome .gh-legend i{width:14px;height:8px;display:inline-block}
#gHome .gh-lower{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:24px;margin-top:38px}
#gHome .gh-box{background:#fff;border:1px solid #ddd6c9;padding:6px 20px}
#gHome .gh-empty{background:#fff;border:1px dashed #bdb5a6;padding:28px;text-align:center;font-size:13.5px}
/* people */
#gHome .gh-conf{background:#161616;color:#f3e7d2;padding:9px 20px;font-weight:700;font-size:12.5px;display:flex;gap:10px;align-items:center}
#gHome .gh-conf b{background:#b00012;color:#fff;font-weight:900;font-size:11px;padding:1px 7px}
#gHome .gh-pv{max-width:1240px;margin:0 auto;padding:24px;display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start}
#gHome .gh-list{flex:1 1 280px;background:#fff;border:1px solid #ddd6c9;position:sticky;top:120px;max-height:calc(100vh - 150px);overflow:auto}
#gHome .gh-list .ctl{padding:12px 14px;display:flex;flex-direction:column;gap:10px}
#gHome .gh-list .row{display:block;width:100%;text-align:left;background:#fff;border:0;border-top:1px solid #ddd6c9;border-left:4px solid transparent;padding:10px 14px;color:#111}
#gHome .gh-list .row:hover{background:#fbf6ef}
#gHome .gh-list .row.on{background:#f6ece3;border-left-color:#bd5103}
#gHome .gh-list .row b{display:block;font-weight:900;font-size:13px}#gHome .gh-list .row span{font-size:12px}
#gHome .gh-rec{flex:999 1 620px;min-width:0;background:#fff;border:1px solid #ddd6c9;padding:20px 24px}
#gHome .gh-rec .nm{font:600 32px/1.15 "EB Garamond",serif;border:0;border-bottom:1.5px solid transparent;padding:0;flex:1 1 260px;min-width:0;background:none}
#gHome .gh-rec .nm:hover{border-bottom-color:#ddd6c9}#gHome .gh-rec .nm:focus{outline:0;border-bottom-color:#bd5103}
#gHome .gh-kinds{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#gHome .gh-kind{border:1.5px solid #111;font-weight:900;font-size:11px;padding:2px 8px;background:#fff;color:#111}
#gHome .gh-kind.on{background:#111;color:#fff}
#gHome .gh-h3{margin:20px 0 6px;font:600 italic 20px/1.2 "EB Garamond",serif;color:#bd5103}
#gHome .gh-f{padding:10px 0;border-top:1px solid #ddd6c9;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
#gHome .gh-f>.l{flex:0 0 210px;font-size:12px;font-weight:900;text-transform:capitalize}
#gHome .gh-f>.v{flex:1 1 260px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;min-width:0}
#gHome .gh-f>.v>input[type=text],#gHome .gh-f>.v>input:not([type]),#gHome .gh-f>.v>textarea{flex:1 1 220px;min-width:0}
#gHome .gh-mv{padding:10px 0;border-top:1px solid #ddd6c9}
#gHome .gh-mv .hd{display:flex;align-items:baseline;gap:10px}
#gHome .gh-mv .hd span{font-size:12px;font-weight:900;text-transform:capitalize}
#gHome .gh-mv .hd a{margin-left:auto;font-size:12px;font-weight:900}
#gHome .gh-mvr{display:flex;gap:10px;align-items:center;padding:6px 0;flex-wrap:wrap}
#gHome .gh-mvr+.gh-mvr{border-top:1px dashed #ddd6c9}
#gHome .gh-mvr input{flex:1 1 220px;min-width:0}
#gHome .gh-mvr.rt input{flex:1 1 130px}#gHome .gh-mvr input.num{flex:0 0 110px}#gHome .gh-mvr select{flex:0 0 auto}
#gHome .gh-mvr.cur input{font-weight:700}
#gHome .gh-mvr .d{font-size:12px;white-space:nowrap}
#gHome .gh-mvr a{font-size:12px;font-weight:700;white-space:nowrap}
#gHome .gh-cur{background:#1f6b2a;color:#fff;font-size:11px;font-weight:700;padding:1px 7px;white-space:nowrap}
#gHome .gh-x{color:#b00012!important}
#gHome details.gh-sizes{padding:10px 0;border-top:1px solid #ddd6c9}
#gHome details.gh-sizes summary{cursor:pointer;display:flex;gap:10px;flex-wrap:wrap;list-style:none}
#gHome details.gh-sizes summary::-webkit-details-marker{display:none}
#gHome details.gh-sizes summary .l{flex:0 0 210px;font-size:12px;font-weight:900;text-transform:capitalize}
#gHome .gh-sz{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-top:12px}
#gHome .gh-sz label{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700}
#gHome .gh-pick{display:flex;gap:6px;flex-wrap:wrap}
#gHome .gh-pick label{display:inline-flex;gap:6px;align-items:center;border:1.5px solid #111;padding:4px 9px;font-weight:700;font-size:12px;cursor:pointer}
#gHome .gh-pick label.on{background:#111;color:#fff}
#gHome .gh-pick input{display:none}
#gHome .gh-dz{margin-top:26px;padding-top:14px;border-top:1px solid #ddd6c9;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
#gHome .gh-del{border:1.5px solid #b00012;color:#b00012;background:#fff;padding:5px 12px;font-weight:700;font-size:12.5px}
#gHome .gh-del.ok{background:#b00012;color:#fff}
/* tables */
#gHome table{border-collapse:collapse;width:100%;font-size:12.5px;background:#fff}
#gHome th{position:static;box-shadow:none;background:#3c4650;color:#fff;font-size:11px;text-align:left;padding:6px 10px;white-space:nowrap;font-weight:900}
#gHome th.cur{background:#bd5103}
#gHome td{padding:8px 10px;border-top:1px solid #ddd6c9;vertical-align:top}
#gHome td.n,#gHome th.n{text-align:right;white-space:nowrap}
#gHome td.cur{font-weight:900;background:#fbf6ef}
#gHome tr.gh-grp td{background:#f3efe7;font-weight:900;border-top:1.5px solid #111}
#gHome tr.click{cursor:pointer}#gHome tr.click:hover td{background:#fbf6ef}
#gHome .gh-old{border:1.5px solid #b00012;color:#b00012;font-size:11px;font-weight:900;padding:0 6px;white-space:nowrap}
#gHome .gh-note{font-size:12px;margin-top:6px}
#gHome .gh-rates{display:flex;flex-direction:column;gap:30px}
#gHome .gh-rates section{display:flex;flex-direction:column;gap:8px}
#gHome .gh-sh{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}#gHome .gh-sh>span{font-size:12px;font-weight:700}
#gHome .gh-ag{font:600 18px/1.2 "EB Garamond",serif;margin:10px 0 0}
/* rules */
#gHome .gh-rules{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:20px}
#gHome .gh-rule{background:#fff;border:1px solid #ddd6c9;padding:18px 20px}
#gHome .gh-rule h3{margin:0;font:600 24px/1.1 "EB Garamond",serif}
#gHome .gh-rule .cap{font-weight:900;margin-top:4px}
#gHome .gh-rule dl{margin:12px 0 0;display:grid;grid-template-columns:150px 1fr;gap:0}
#gHome .gh-rule dt{font-size:11.5px;font-weight:900;text-transform:capitalize;padding:7px 10px 7px 0;border-top:1px solid #ddd6c9}
#gHome .gh-rule dd{margin:0;padding:7px 0;border-top:1px solid #ddd6c9;font-size:12.5px}
#gHome .gh-rule .src{margin-top:12px;font-size:11.5px}
#gHome .gh-rbar{background:#fff;border:1px solid #ddd6c9;padding:14px 20px;margin-bottom:20px;display:flex;gap:18px;align-items:center;flex-wrap:wrap}
#gHome details.gh-body{background:#fff;border:1px solid #ddd6c9;margin-bottom:12px}
#gHome details.gh-body>summary,#gHome details.gh-ag2>summary{list-style:none;cursor:pointer;display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
#gHome details.gh-body>summary::-webkit-details-marker,#gHome details.gh-ag2>summary::-webkit-details-marker{display:none}
#gHome details.gh-body>summary{padding:14px 20px}
#gHome details.gh-body>summary .nm{font:600 24px/1.1 "EB Garamond",serif}
#gHome details.gh-body>summary .sm{font-size:12.5px}
#gHome summary .ar{margin-left:auto;font-weight:900;font-size:13px}
#gHome summary .ar::before{content:"▸"}#gHome details[open]>summary .ar::before{content:"▾"}
#gHome details.gh-body>summary:hover,#gHome details.gh-ag2>summary:hover{background:#fbf6ef}
#gHome details.gh-body .in{padding:0 20px 16px}
#gHome details.gh-ag2{border-top:1px solid #ddd6c9}
#gHome details.gh-ag2>summary{padding:12px 4px}
#gHome details.gh-ag2>summary .nm{font:600 19px/1.2 "EB Garamond",serif;flex:0 0 210px}
#gHome details.gh-ag2>summary .sm{font-size:12.5px;font-weight:700}
#gHome details.gh-ag2 dl{margin:0 0 6px;display:grid;grid-template-columns:190px 1fr}
#gHome details.gh-ag2 dt{font-size:11.5px;font-weight:900;text-transform:capitalize;padding:7px 10px 7px 4px;border-top:1px dashed #ddd6c9}
#gHome details.gh-ag2 dd{margin:0;padding:7px 0;border-top:1px dashed #ddd6c9;font-size:12.5px}
#gHome details.gh-ag2 .src{font-size:11.5px;padding:0 4px 14px}
#gHome .gh-vf{display:inline-flex;gap:6px;align-items:center;font-size:12px;font-weight:700;margin-left:auto;cursor:pointer;white-space:nowrap}
#gHome .gh-vf+.ar{margin-left:10px}
#gHome mark{background:#f6d2b0;color:#111;padding:0 1px}
/* rate dialog */
.gh-form{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.gh-form label{display:flex;flex-direction:column;gap:5px;font-weight:700;font-size:12px}
.gh-form label.w{grid-column:1/-1}
.gh-form input,.gh-form select,.gh-form textarea{font:13px Lato,sans-serif;padding:7px 8px;border:1px solid #111;background:#fff;color:#111;border-radius:0}
@media (max-width:700px){#gHome details.gh-ag2 dl{grid-template-columns:1fr}#gHome details.gh-ag2>summary .nm{flex-basis:100%}#gHome .gh-f>.l{flex-basis:100%}.gh-form{grid-template-columns:1fr}#gHome .gh-list{position:static;max-height:none}#gHome .gh-rule dl{grid-template-columns:1fr}}`;

  const STAGES=['Development','Pre-Production','Physical Production','Post-Production','Distribution'];
  const SD_URL='https://clementine-films.github.io/script-desk/',SP_URL='https://clementine-films.github.io/shot-plot/';
  const DATA_URL='data/sag-aftra-rates-2026.json';
  const AG_NAMES={MICRO:'Micro-Budget',STUDENT:'Student',SPA:'Short Project',UPA:'Ultra Low Budget',MPA:'Moderate Low Budget',LBA:'Low Budget'};
  const AG_ORDER=['MICRO','STUDENT','SPA','UPA','MPA','LBA'];
  const CAST_ROLES=['Main Cast','Supporting','Day Player','Featured Extra','Background','Stand-in','Stunt Performer'];
  const CAST_UNION=['','SAG-AFTRA Member','SAG-AFTRA Eligible','EQUITY','Non-Union'];
  const CREW_UNION=['','Non-Union','IATSE','Teamsters','DGA'];
  const UNITS=['Hour','Day','Week','Flat','Per item','Per person'];
  const SIZES=[['height','Height'],['weight','Weight'],['shirt','Shirt'],['jacket','Jacket'],['waist','Pants waist'],['inseam','Pants inseam'],['dress','Dress'],['shoe','Shoe'],['hat','Hat']];
  const VENDOR_TYPES=['Rentals','Grip & Electric','Camera','Catering','Crafty','Props','Wardrobe','Set Dressing','Expendables','Transportation','Locations','Post','Insurance','Payroll','Brand','Agency','Other'];

  let tab=(()=>{try{const t=(sessionStorage.getItem('g.htab')||localStorage.getItem('g.htab'));return ['prod','slate','pv','rates','rules','pace'].includes(t)?t:'prod'}catch(x){return 'prod'}})(),data=null,pv={},rt={},vf={},loaded=false,sel=null,pvFilter='all',pvQ='',rtMode='role',rtQ='',menuFor=null;
  const $=id=>document.getElementById(id);
  const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const fmtDate=s=>{if(!s)return '';const d=new Date(String(s).length===10?s+'T12:00:00':s);return isNaN(d)?'':d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})};
  
  const money=n=>{n=Number(n);if(!isFinite(n)||String(n)==='')return '';return '$'+n.toLocaleString('en-US',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})};
  const ago=s=>{if(!s)return false;return (Date.now()-new Date(s+'T12:00:00'))/864e5>365};
  const lastOpened=t=>{if(!t)return '';const d=new Date(t),n=new Date();const tm=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
    if(d.toDateString()===n.toDateString())return 'today, '+tm;const y=new Date(n);y.setDate(n.getDate()-1);if(d.toDateString()===y.toDateString())return 'yesterday, '+tm;
    return d.toLocaleDateString('en-US',d.getFullYear()===n.getFullYear()?{month:'short',day:'numeric'}:{month:'short',day:'numeric',year:'numeric'})};
  const acct=()=>{try{return ACCT}catch(e){return null}};
  const col=()=>window.CFAccount&&CFAccount.collection('grove');

  // ---------- storage (each record its own document; typing saves itself)
  const timers={};
  function save(kind,id){clearTimeout(timers[kind+id]);timers[kind+id]=setTimeout(()=>{const c=col();if(!c)return;const o=(kind==='pv'?pv:rt)[id];
    if(!o)return;o.updated=Date.now();c.doc(kind+'_'+id).set(JSON.parse(JSON.stringify(Object.assign({},o,{kind})))).catch(()=>toast2('Couldn’t save to your account. Check your connection.'))},450)}
  async function remove(kind,id){const c=col();delete (kind==='pv'?pv:rt)[id];if(c)try{await c.doc(kind+'_'+id).delete()}catch(e){}}
  async function loadAccount(){const c=col();if(!c){loaded=true;return}
    try{const [q0,qv]=await Promise.all([c.where('kind','in',['pv','rt']).get(),c.doc('vf_rules').get()]);const q={docs:q0.docs.concat(qv.exists?[qv]:[])};pv={};rt={};q.docs.forEach(d=>{const o=d.data(),id=d.id.slice(3);if(o.kind==='pv')pv[id]=o;else if(o.kind==='rt')rt[id]=o;else if(d.id==='vf_rules')vf=o.v||{}})}catch(e){}
    loaded=true}
  async function loadData(){if(data)return data;try{const r=await fetch(DATA_URL);data=await r.json()}catch(e){data=null}
    try{const r=await fetch('data/budget-rates.json');PAY=await r.json()}catch(e){PAY=null}return data}
  let PAY=null;
  // payroll, tax and mileage rates (verified, each with source + as-of; empty ones wait for review)
  const pct=v=>v==null?'':(+v).toLocaleString('en-US',{maximumFractionDigits:3})+'%';
  function payRows(r){const L=[];
    if(r.byYear)for(const [y,o] of Object.entries(r.byYear)){const p=o.pct!=null?o.pct:r.pct;const empty=o.review||(p==null&&o.v==null);
      const val=empty?'<span class="gh-rv">NEEDS REVIEW</span>':(o.v!=null?money(o.v)+(r.unit?' / '+r.unit:''):pct(p)+(r.noCutoff?'':o.cutoff?' · up to '+money(o.cutoff):''))+(o.watch?` <span class="gh-wt">WATCH ${esc(fmtDate(o.watch).toUpperCase())}</span>`:'');
      L.push([y+' pay',val])}
    else if(r.periods)for(const o of r.periods)L.push([fmtDate(o.from)+' – '+fmtDate(o.to),o.v==null?'<span class="gh-rv">NEEDS REVIEW</span>':(o.v*100).toLocaleString('en-US',{maximumFractionDigits:1})+'¢ / '+r.unit]);
    else L.push(['Rate',pct(r.pct)+(r.cutoff?' · up to '+money(r.cutoff):'')]);return L}
  function payList(q){if(!PAY)return '';const G={};for(const r of PAY.rates){const L=payRows(r);const text=[r.group,r.name,...L.flat()].join(' ').toLowerCase();if(q&&!text.includes(q))continue;(G[r.group]=G[r.group]||[]).push([r,L])}
    const gs=Object.keys(G);if(!gs.length)return q?'':'';
    const rv=PAY.rates.filter(r=>JSON.stringify(r).includes('"review":true')).length;
    return `<details class="gh-body"${q||ruOpen.pay?' open':''} ontoggle="${q?'':`GroveHome.ruToggle('pay',this)`}"><summary><span class="nm">Payroll, Tax &amp; Mileage</span><span class="sm">${PAY.rates.length} rates · New York</span>${rv?`<span class="gh-due">${rv} to review</span>`:''}<span class="ar"></span></summary><div class="in">`+
      gs.map(g=>G[g].map(([r,L])=>{const key='pay.'+r.id;return `<details class="gh-ag2"${q||ruOpen[key]?' open':''} ontoggle="${q?'':`GroveHome.ruToggle('${key}',this)`}"><summary><span class="nm">${hl(r.name,q)}</span><span class="sm"><span class="gh-gt">${esc(g.toUpperCase())}</span> ${L.map(x=>x[1]).filter(Boolean)[0]||''}</span>${vfBox(key)}<span class="ar"></span></summary>
        <dl>${L.map(([l,v])=>`<dt>${hl(l,q)}</dt><dd>${v}</dd>`).join('')}<dt>As of</dt><dd><a href="${esc(r.url)}" target="_blank" rel="noopener" title="${esc(r.source)}">${esc(fmtDate(r.asOf))}</a></dd></dl></details>`}).join('')).join('')+`</div></details>`}
  function toast2(t){if(typeof toast==='function')toast(t)}

  // ---------- rule sets due for an update (past the dates their rates cover)
  function coverEnd(){if(!data)return null;const e=data.effective;const last=new Date(e[e.length-1]+'T12:00:00');last.setFullYear(last.getFullYear()+1);last.setDate(last.getDate()-1);return last}
  function dueList(){const end=coverEnd();if(!end)return [];return Date.now()>end?[{name:'SAG-AFTRA rules & rates',through:end}]:[]}
  function curCol(){if(!data)return 0;let k=0;data.effective.forEach((d,i)=>{if(new Date(d+'T00:00:00')<=new Date())k=i});return k}

  // ---------- shell
  function ensure(){if($('gHome'))return;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    const el=document.createElement('div');el.id='gHome';el.hidden=true;document.body.appendChild(el);
    document.addEventListener('click',e=>{const m=$('ghMenu');if(m&&!m.hidden&&!e.target.closest('#ghMenu,.gh-av'))m.hidden=true;
      if(menuFor&&!e.target.closest('.gh-cmenu,.gh-dots')){menuFor=null;if(tab==='prod')renderProd()}})}
  function header(){const u=acct()||{};const nm=u.displayName||u.email||'';const ini=window.GroveShell?GroveShell.inis(u):(nm.trim()[0]||'?').toUpperCase();const due=dueList().length;
    return `<header class="gh-top"><span class="gh-mark"><img src="grove-mark.png" alt="">The Grove</span>
    <div class="gh-r"><a class="gh-tool" href="${SD_URL}" target="_blank" rel="noopener">Script Desk</a><a class="gh-tool" href="${SP_URL}" onclick="return GroveSPD.link(event)" target="_blank" rel="noopener">Shot Plot</a>
    <button class="gh-av" aria-label="Account menu" onclick="GroveHome.menu()">${esc(ini)}</button>
    <div class="gh-menu" id="ghMenu" hidden><div class="who"><b>${esc(u.displayName||'Your account')}</b>${esc(u.email||'')}</div><button onclick="GroveHome.settings()">Account Settings</button><button onclick="GroveSign.open()">My Signature</button><button onclick="GroveHome.signOut()">Sign Out</button></div></div></header>
    <nav class="gh-tabs">${[['prod','Productions'],['slate','Production Slate'],['pv','People & Vendors'],['rates','Rate Library'],['rules','Rules & Requirements'],['pace','Pace Record']].map(([k,l])=>`<button class="${tab===k?'on':''}" onclick="GroveHome.tab('${k}')">${l}${k==='rules'&&due?`<span class="gh-due">${due} due</span>`:''}</button>`).join('')}</nav>
    <div id="ghBody"></div>`}
  async function render(){ensure();prLoaded=false;const el=$('gHome');el.hidden=false;el.innerHTML=header();body();
    if(!data){await loadData();if(!$('gHome').hidden){el.innerHTML=header();body()}}
    if(!loaded){await loadAccount();if(!$('gHome').hidden&&tab!=='prod')body()}}
  function body(){if(tab==='slate'){const b=$('ghBody');if(b&&window.GroveSlate)GroveSlate.render(b);return}if(tab==='prod')renderProd();else if(tab==='pv')renderPV();else if(tab==='rates')renderRates();else if(tab==='pace')renderPace();else renderRules()}
  function hide(){const el=$('gHome');if(el)el.hidden=true}

  // ---------- Productions
  let rows=[];
  // GS26: signing out on purpose shows Sign In at once (index.html boot)
  const out=()=>{try{localStorage.removeItem('g.in')}catch(e){}};
  // HB12: rowsBad = the list couldn't be read (not: there are none); it's asked for again by Try Again and when the connection is back
  let rowsBad=false,SDT=null;
  async function fetchRows(){try{rows=await GroveData.list();rowsBad=false;scriptNow()}catch(e){rows=[];rowsBad=true}}
  addEventListener('online',()=>{if(rowsBad&&tab==='prod'&&$('gHome')&&!$('gHome').hidden)renderProd(true)});
  // HB1: this account's own scripts as Script Desk has them now, so a new draft shows here before the production is opened again
  async function scriptNow(){const uid=(acct()||{}).uid;if(!uid||!window.CFAccount||!rows.some(r=>r.settings&&r.settings.sd&&r.settings.sd.kind!=='fd'))return;
    try{const c=CFAccount.collection('scriptdesk');const Q=await Promise.all(['lm','lg'].map(k=>c.where('kind','==',k).get()));const m={};Q.forEach(q=>q.docs.forEach(d=>{const t=d.data().title;if(t)m[d.id.slice(2)]=t}));
      if((acct()||{}).uid!==uid)return;const was=JSON.stringify(SDT);SDT=m;if(JSON.stringify(m)!==was&&tab==='prod'&&$('gHome')&&!$('gHome').hidden&&rows.length&&!menuFor)renderProd(false)}catch(e){}}

  function card(r){const uid=(acct()||{}).uid;const st=r.stages||{};const K=GroveData.STAGES;
    const bar=K.map(([k,n])=>`<span class="${st[k]==='done'?'s-done':st[k]==='on'?'s-on':'s-off'}" title="${n}"></span>`).join('');
    const chips=K.filter(([k])=>st[k]==='on').map(([k,n])=>`<span class="gh-chip">${n}</span>`).join('');
    const m=(r.members||{})[uid]||{};const others=(r.memberIds||[]).length-1;
    const creator=r.creator===uid,owner=(r.owners||[]).includes(uid);
    const badge=creator?'<span class="gh-creator">Creator</span>':owner?'<span class="gh-owner">Owner</span>':'';
    const by=creator?'':'Created by '+esc(((r.members||{})[r.creator]||{}).n||((r.members||{})[r.creator]||{}).e||'someone else');
    const team=others>0?`You + ${others} ${others===1?'person':'people'}`:'Just you';
    const sd=r.settings&&r.settings.sd;const script=sd?(sd.kind==='fd'?'Imported script · '+esc(sd.title||sd.file||''):'Script Desk · '+(SDT&&SDT[sd.id]?esc(SDT[sd.id]):esc(sd.title||'')+(sd.draft?' · '+esc(sd.draft):''))):'';
    return `<div class="gh-card" role="button" tabindex="0" onclick="GroveHome.open('${r.id}',event)" onkeydown="if(event.key==='Enter')GroveHome.open('${r.id}',event)">
     <button class="gh-dots" aria-label="More" onclick="event.stopPropagation();GroveHome.cmenu('${r.id}')">⋯</button>
     ${menuFor===r.id?`<div class="gh-cmenu" onclick="event.stopPropagation()"><button onclick="GroveHome.arch('${r.id}')">${creator?'Archive for everyone':'Hide from my Home'}</button><button class="bad" onclick="GroveHome.del('${r.id}',this)">${creator?'Delete production':'Leave production'}</button></div>`:''}
     <div class="t">${esc(r.title||'Untitled production')}${r.settings&&r.settings.school==='NYU'?' <span class="gh-nyu" title="NYU production">NYU</span>':''}</div>
     <div><div class="gh-bar">${bar}</div><div class="gh-chips">${chips}</div></div>
     <div class="gh-meta"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${badge}<span>${esc(m.r||'')}</span></div><div>${by?by+' · ':''}${team}</div>${script?`<div>${script}</div>`:''}<div>${r.opened?'Last opened '+lastOpened(r.opened):''}</div></div></div>`}
  async function renderProd(refetch){const b=$('ghBody');if(!b)return;if(refetch!==false&&!rows.length||refetch===true)await fetchRows();if(tab!=='prod'||!$('ghBody'))return;
    const due=dueList();
    $('ghBody').innerHTML=`<main><div class="gh-head"><h1>Productions</h1><button class="gh-go2" onclick="GroveHome.sample()">Open the sample</button><button class="gh-go" style="margin-left:0" onclick="GroveHome.newProd()">+ New production</button></div>
     ${rows.length?`<div class="gh-grid">${rows.map(card).join('')}</div>
     <div class="gh-legend"><span><i class="s-done"></i>Done</span><span><i class="s-on"></i>Active</span><span><i class="s-off"></i>Not started</span></div>`
     :rowsBad?`<div class="gh-empty">Your productions couldn’t be loaded. <button class="gh-btn" style="margin-left:10px" onclick="GroveHome.retry(this)">Try Again</button></div>`
     :`<div class="gh-empty">No productions yet. <a onclick="GroveHome.newProd()">Start one</a>.</div>`}
     ${due.length?`<div class="gh-lower"><section><h2 class="gh-sec" style="margin-bottom:12px">Due for an update</h2><div class="gh-box">${due.map(d=>`<div style="display:flex;gap:12px;align-items:center;padding:12px 0;flex-wrap:wrap"><div style="flex:1 1 200px"><div style="font-weight:900">${esc(d.name)}</div><div style="font-size:12px;margin-top:3px">Yours cover through ${fmtDate(d.through.toISOString())}</div></div><button class="gh-btn" onclick="GroveHome.tab('rules')">Review</button></div>`).join('')}</div></section></div>`:''}
     </main>`}
  function openProduction(id,e){if(e&&e.target.closest('.gh-dots,.gh-cmenu'))return;rows=[];hide();GroveShell.open(id)}
  function newProdDialog(){rows=[];hide();GroveShell.newProduction()}
  function create(){newProdDialog()}
  async function delProduction(id,b){const r=rows.find(x=>x.id===id)||{};const creator=r.creator===(acct()||{}).uid;
    if(!b.classList.contains('ok')){b.classList.add('ok');b.textContent=creator?'Confirm: delete for everyone':'Confirm: leave';return}
    try{await GroveData.removeProduction(id)}catch(e){toast2('That didn’t go through. Check your connection.');return}
    menuFor=null;rows=rows.filter(x=>x.id!==id);toast2(creator?'Production deleted':'You left the production');renderProd(false)}
  async function archProduction(id){try{await GroveData.archive(id,true)}catch(e){}menuFor=null;rows=rows.filter(x=>x.id!==id);renderProd(false)}

  // ---------- People & Vendors
  const isVendor=o=>o.type==='vendor';const isInd=o=>o.type==='industry';
  const IND_KINDS=['Programmer','Festival staff','Sales agent','Distributor','Publicist','Mentor','Fellow filmmaker','Other'];
  const label=o=>isVendor(o)?(o.company||o.contact||'New vendor'):(o.name||'New person');
  const subLabel=o=>{if(isVendor(o))return 'Vendor'+(o.vtype?' · '+o.vtype:'');if(isInd(o))return 'Industry'+(o.ik?' · '+o.ik:'')+(o.org?' · '+o.org:'');const k=[];if(o.cast)k.push('Cast');if(o.crew)k.push('Crew');
    const r=o.crew&&o.crewRoles?o.crewRoles.split(',')[0].trim():'';return (k.join(' · ')||'Person')+(r&&!o.cast?' · '+r:'')};
  
  function pvList(){const q=pvQ.trim().toLowerCase();return Object.entries(pv).filter(([id,o])=>{
      if(pvFilter==='cast'&&!o.cast)return false;if(pvFilter==='crew'&&!o.crew)return false;if(pvFilter==='vendor'&&!isVendor(o))return false;if(pvFilter==='industry'&&!isInd(o))return false;
      if(!q)return true;return JSON.stringify(o).toLowerCase().includes(q)}).sort((a,b)=>label(a[1]).localeCompare(label(b[1])))}
  function renderPVList(){const L=$('ghPVL');if(!L)return;const ls=pvList();
    L.innerHTML=ls.map(([id,o])=>`<button class="row ${sel===id?'on':''}" onclick="GroveHome.pick('${id}')"><b>${esc(label(o))}</b><span>${esc(subLabel(o))}</span></button>`).join('')||
      `<div style="padding:14px;border-top:1px solid #ddd6c9;font-size:12.5px">${Object.keys(pv).length?'No matches.':'No one here yet.'}</div>`}
  function renderPV(){const b=$('ghBody');if(!b)return;if(!loaded){b.innerHTML='<main>Loading…</main>';return}
    if(sel&&!pv[sel])sel=null;
    b.innerHTML=`<div class="gh-conf"><b>CONFIDENTIAL</b>Only you can see People &amp; Vendors.</div>
    <div class="gh-pv"><aside class="gh-list"><div class="ctl"><input type="search" placeholder="Search" aria-label="Search people and vendors" value="${esc(pvQ)}" oninput="GroveHome.pvSearch(this.value)">
     <div class="gh-seg">${[['all','All'],['cast','Cast'],['crew','Crew'],['vendor','Vendors'],['industry','Industry']].map(([k,l])=>`<button class="gh-btn ${pvFilter===k?'on':''}" onclick="GroveHome.pvFilter('${k}')">${l}</button>`).join('')}</div>
     <a style="font-weight:900" onclick="GroveHome.newPV()">+ New person or vendor</a></div><div id="ghPVL"></div></aside>
     <section class="gh-rec" id="ghRec">${sel?recordHTML(sel):`<div style="padding:30px 0;text-align:center;font-size:13.5px">${Object.keys(pv).length?'Choose someone on the left.':'No one here yet. <a onclick="GroveHome.newPV()">+ New person or vendor</a>'}</div>`}</section></div>`;
    renderPVList()}
  // field builders. Every input saves itself as you type.
  const P=(id,path)=>`data-id="${id}" data-p="${path}"`;
  function txt(id,o,path,ph,type){return `<input ${type?`type="${type}"`:''} ${P(id,path)} value="${esc(o[path]||'')}" placeholder="${esc(ph||'')}" oninput="GroveHome.set(this)">`}
  function fld(l,inner){return `<div class="gh-f"><span class="l">${l}</span><div class="v">${inner}</div></div>`}
  function sel_(id,o,path,opts,aria){return `<select ${P(id,path)} aria-label="${esc(aria)}" onchange="GroveHome.set(this)">${opts.map(v=>`<option value="${esc(v)}" ${(o[path]||'')===v?'selected':''}>${v||'Not set'}</option>`).join('')}</select>`}
  function mv(id,o,key,l,kind){const a=o[key]||[];const rate=kind==='rate'||kind==='vrate';
    const rowsH=a.map((x,i)=>{const cur=kind!=='vrate'&&(a.length===1||x.cur);
      const inner=rate?`${kind==='vrate'?`<input data-id="${id}" data-mv="${key}" data-i="${i}" data-k="what" value="${esc(x.what||'')}" placeholder="What it's for" oninput="GroveHome.mvSet(this)">`:`<input data-id="${id}" data-mv="${key}" data-i="${i}" data-k="what" value="${esc(x.what||'')}" placeholder="Role" oninput="GroveHome.mvSet(this)">`}
        <input class="num" type="number" min="0" step="any" data-id="${id}" data-mv="${key}" data-i="${i}" data-k="amount" value="${esc(x.amount??'')}" placeholder="Amount ($)" oninput="GroveHome.mvSet(this)">
        <select data-id="${id}" data-mv="${key}" data-i="${i}" data-k="unit" onchange="GroveHome.mvSet(this)">${UNITS.map(u=>`<option ${(x.unit||(kind==='rate'?'Day':''))===u?'selected':''}>${u}</option>`).join('')}</select>
        <input data-id="${id}" data-mv="${key}" data-i="${i}" data-k="source" value="${esc(x.source||'')}" placeholder="Source (deal memo, quote…)" oninput="GroveHome.mvSet(this)">`
        :`<input data-id="${id}" data-mv="${key}" data-i="${i}" data-k="v" value="${esc(x.v||'')}" ${kind?`type="${kind}"`:''} oninput="GroveHome.mvSet(this)">`;
      return `<div class="gh-mvr ${cur?'cur':''} ${rate?'rt':''}">${inner}<span class="d">Added ${fmtDate(x.added)}</span>${kind==='vrate'?'':cur?'<span class="gh-cur">Current</span>':`<a onclick="GroveHome.mvCur('${id}','${key}',${i})">Make current</a>`}<a class="gh-x" onclick="GroveHome.mvDel('${id}','${key}',${i})" aria-label="Remove">Remove</a></div>`}).join('');
    return `<div class="gh-mv"><div class="hd"><span>${l}</span><a onclick="GroveHome.mvAdd('${id}','${key}')">+ Add</a></div>${rowsH}</div>`}
  function lastWorked(id,o){const [y,m]=(o.lastMonth||'-').split('-');const yr=new Date().getFullYear();const ys=[];for(let k=yr+2;k>=yr-25;k--)ys.push(String(k));
    const MO=['January','February','March','April','May','June','July','August','September','October','November','December'];
    return fld('Last worked with',`<select aria-label="Month" data-id="${id}" data-lw="m" onchange="GroveHome.lw(this)"><option value="">Month</option>${MO.map((n,i)=>`<option value="${String(i+1).padStart(2,'0')}" ${m===String(i+1).padStart(2,'0')?'selected':''}>${n}</option>`).join('')}</select><select aria-label="Year" data-id="${id}" data-lw="y" onchange="GroveHome.lw(this)"><option value="">Year</option>${ys.map(v=>`<option ${y===v?'selected':''}>${v}</option>`).join('')}</select><input ${P(id,'lastProd')} value="${esc(o.lastProd||'')}" placeholder="Production" oninput="GroveHome.set(this)">`)}
  function indHTML(id,o){const lst=(k,cols)=>(o[k]||[]).map((x,i)=>`<div class="gh-mvr">${cols.map(([f,ph,t])=>`<input ${t?`type="${t}"`:''} aria-label="${esc(ph)}" placeholder="${esc(ph)}" value="${esc(x[f]||'')}" onchange="GroveHome.ind('${id}','${k}',${i},'${f}',this.value)">`).join('')}<a class="gh-x" onclick="GroveHome.ind('${id}','${k}','del',${i})">Remove</a></div>`).join('');
    return `<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><input class="nm" ${P(id,'name')} value="${esc(o.name||'')}" placeholder="Name" oninput="GroveHome.set(this,1)" aria-label="Name"><span class="gh-kinds"><span class="gh-kind on">Industry</span></span>
      <label style="display:flex;gap:6px;align-items:center;font-weight:900"><input type="checkbox" ${P(id,'champ')} ${o.champ?'checked':''} onchange="GroveHome.set(this)">Champion</label></div>
      <div class="gh-h3">Who</div>${fld('Kind',`<select ${P(id,'ik')} aria-label="Industry kind" onchange="GroveHome.set(this,1)">${['',...IND_KINDS].map(v=>`<option value="${esc(v)}" ${(o.ik||'')===v?'selected':''}>${v||'Not set'}</option>`).join('')}</select>`)}
      ${fld('Company or festival',txt(id,o,'org'))}${fld('Festivals',txt(id,o,'fests','Festivals they’re linked to, separated by commas'))}
      <div class="gh-h3">Contact</div>${mv(id,o,'cell','Cell','tel')}${mv(id,o,'email','Email','email')}
      <div class="gh-mv"><div class="hd"><span>Waiver codes</span><a onclick="GroveHome.ind('${id}','waiv','add')">+ Add</a></div>${lst('waiv',[['f','Festival'],['code','Code'],['until','Good until','date']])}</div>
      <div class="gh-mv"><div class="hd"><span>Contact history</span><a onclick="GroveHome.ind('${id}','hist','add')">+ Add</a></div>${lst('hist',[['d','When','date'],['t','What was said or sent']])}</div>
      ${fld('Notes',`<textarea ${P(id,'notes')} rows="2" oninput="GroveHome.set(this)">${esc(o.notes||'')}</textarea>`)}
      <div class="gh-dz"><button class="gh-del" onclick="GroveHome.pvDel('${id}',this)">Delete person</button></div>`}
  function recordHTML(id){const o=pv[id];if(!o)return '';if(isInd(o))return indHTML(id,o);const V=isVendor(o);
    let h=`<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
      <input class="nm" ${P(id,V?'company':'name')} value="${esc(V?o.company:o.name)}" placeholder="${V?'Company':'Name'}" oninput="GroveHome.set(this,1)" aria-label="${V?'Company':'Name'}">
      <span class="gh-kinds">${V?'<span class="gh-kind on">Vendor</span>':`<button class="gh-kind ${o.cast?'on':''}" onclick="GroveHome.kind('${id}','cast')">Cast</button><button class="gh-kind ${o.crew?'on':''}" onclick="GroveHome.kind('${id}','crew')">Crew</button>`}</span></div>`;
    if(V){h+=`<div class="gh-h3">Vendor</div>`+fld('Type',`<input list="ghVT" ${P(id,'vtype')} value="${esc(o.vtype||'')}" oninput="GroveHome.set(this,1)"><datalist id="ghVT">${VENDOR_TYPES.map(v=>`<option>${v}</option>`).join('')}</datalist>`)
      +fld('Contact',txt(id,o,'contact'))+fld('Hours of operation',txt(id,o,'hours'))+fld('Lead time (days)',`<input inputmode="numeric" ${P(id,'lead')} value="${esc(o.lead??'')}" oninput="GroveHome.set(this)" aria-label="Lead time (days)" style="max-width:120px">`)
      +mv(id,o,'address','Address')+mv(id,o,'phone','Phone','tel')+mv(id,o,'email','Email','email')
      +fld('After-hours contact',txt(id,o,'after'))+fld('Pick-up / drop-off schedule',txt(id,o,'pickup'))
      +fld('Paperwork',`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" ${P(id,'w9')} ${o.w9?'checked':''} onchange="GroveHome.set(this)">W-9</label><label style="display:flex;gap:6px;align-items:center;margin-left:14px"><input type="checkbox" ${P(id,'coi')} ${o.coi?'checked':''} onchange="GroveHome.set(this)">Insurance certificate</label>`)
      +`<div class="gh-h3">Money</div>`+mv(id,o,'rates','Rates','vrate')+fld('Deposit required',txt(id,o,'deposit'))
      +fld('Payment type',`<input list="ghPT" ${P(id,'payment')} value="${esc(o.payment||'')}" oninput="GroveHome.set(this)"><datalist id="ghPT">${['Card','Check','Cash','Invoice','ACH','Venmo','Zelle','PayPal'].map(v=>`<option>${v}</option>`).join('')}</datalist>`)
      +`<div class="gh-h3">History</div>`+lastWorked(id,o)}
    else{h+=`<div class="gh-h3">Contact</div>`+mv(id,o,'cell','Cell','tel')+mv(id,o,'email','Email','email')+mv(id,o,'address','Address')
      +fld('Emergency contact',`<input ${P(id,'emName')} value="${esc(o.emName||'')}" placeholder="Name" oninput="GroveHome.set(this)"><input ${P(id,'emRel')} value="${esc(o.emRel||'')}" placeholder="Relation" oninput="GroveHome.set(this)" style="flex:0 1 160px">`)
      +mv(id,o,'emCell','Emergency contact cell','tel');
      if(o.cast){const s=o.sizes||{};const sum=SIZES.filter(([k])=>s[k]).map(([k,l])=>l+' '+s[k]).join(' · ');
        h+=`<div class="gh-h3">Cast</div>`+fld('Roles',`<div class="gh-pick">${CAST_ROLES.map(r=>`<label class="${(o.castRoles||[]).includes(r)?'on':''}"><input type="checkbox" ${(o.castRoles||[]).includes(r)?'checked':''} onchange="GroveHome.role('${id}','${r}',this)">${r}</label>`).join('')}</div>`)
        +fld('Union status',sel_(id,o,'castUnion',CAST_UNION,'Cast union status'))
        +`<details class="gh-sizes"${window._ghSz===id?' open':''} ontoggle="window._ghSz=this.open?'${id}':null"><summary><span class="l">Sizes ${window._ghSz===id?'▾':'▸'}</span><span id="ghSzSum">${esc(sum)}</span></summary><div class="gh-sz">${SIZES.map(([k,l])=>`<label>${l}<input data-id="${id}" data-sz="${k}" value="${esc(s[k]||'')}" oninput="GroveHome.size(this)"></label>`).join('')}</div></details>`}
      if(o.crew){h+=`<div class="gh-h3">Crew</div>`+fld('Crew roles',txt(id,o,'crewRoles','e.g. Gaffer, Script Supervisor'))
        +fld('Union status',sel_(id,o,'crewUnion',CREW_UNION,'Crew union status'))
        +fld('Driver’s license',`<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" ${P(id,'license')} ${o.license?'checked':''} onchange="GroveHome.set(this)">Has one</label>${sel_(id,o,'driving',['','Comfortable driving','Prefers not to drive','Not comfortable'],'Comfort driving')}`)
        +mv(id,o,'dayRate','Day rate','rate')}
      h+=fld('Notes',`<textarea ${P(id,'notes')} rows="2" placeholder="Dietary, allergies, anything to remember" oninput="GroveHome.set(this)">${esc(o.notes||'')}</textarea>`)
      +`<div class="gh-h3">History</div>`+lastWorked(id,o)}
    h+=`<div class="gh-dz"><button class="gh-del" onclick="GroveHome.pvDel('${id}',this)">Delete ${V?'vendor':'person'}</button></div>`;
    return h}
  function newPVDialog(){modal(`<h2 style="font:600 26px 'EB Garamond',serif;margin:0 0 12px">New person or vendor</h2>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" style="padding:8px 14px;font-size:13px" onclick="GroveHome.mkPV('cast')">Cast</button><button class="btn" style="padding:8px 14px;font-size:13px" onclick="GroveHome.mkPV('crew')">Crew</button><button class="btn" style="padding:8px 14px;font-size:13px" onclick="GroveHome.mkPV('vendor')">Vendor</button><button class="btn" style="padding:8px 14px;font-size:13px" onclick="GroveHome.mkPV('industry')">Industry</button></div>
    <div class="mf"><button class="btn" onclick="closeModal()">Cancel</button></div>`)}
  function mkPV(k){closeModal();const id=uid();pv[id]=k==='vendor'?{type:'vendor',created:Date.now()}:k==='industry'?{type:'industry',created:Date.now()}:{type:'person',cast:k==='cast',crew:k==='crew',created:Date.now()};
    sel=id;pvFilter='all';pvQ='';save('pv',id);renderPV();setTimeout(()=>{const n=document.querySelector('#ghRec .nm');if(n)n.focus()},20)}
  function setField(el,relist){const o=pv[el.dataset.id];if(!o)return;o[el.dataset.p]=el.type==='checkbox'?el.checked:el.value;save('pv',el.dataset.id);if(relist)renderPVList()}
  const dated=(extra)=>Object.assign({added:today()},extra||{});

  // ---------- Rate Library
  function personRates(){const out=[];for(const [id,o] of Object.entries(pv)){const who=label(o);
      (o.dayRate||[]).forEach((x,i)=>{if(x.amount===''||x.amount==null)return;out.push({from:id,what:x.what||(o.crewRoles||'').split(',')[0].trim()||'Day rate',who,amount:+x.amount,unit:x.unit||'Day',terms:'',prod:'',source:x.source||'',asof:x.added,notes:''})});
      (o.rates||[]).forEach(x=>{if(x.amount===''||x.amount==null)return;out.push({from:id,what:x.what||'Rate',who,amount:+x.amount,unit:x.unit||'',terms:'',prod:'',source:x.source||'',asof:x.added,notes:''})})}
    return out}
  function allYourRates(){const m=Object.entries(rt).map(([id,x])=>Object.assign({id},x,{who:x.pvId&&pv[x.pvId]?label(pv[x.pvId]):(x.who||'')}));return m.concat(personRates())}
  function verifiedTable(q){if(!data)return '<div>Loading…</div>';const k=curCol();const eff=data.effective;
    const head=`<tr><th>For</th><th>Unit</th>${eff.map((d,i)=>`<th class="n ${i===k?'cur':''}">From ${fmtDate(d)}</th>`).join('')}</tr>`;
    let out='';
    for(const a of ['SPA','UPA','MPA','LBA']){const A=data.agreements[a];if(!A)continue;
      const rs=A.rows.filter(r=>!q||(r.label+' '+r.group+' '+AG_NAMES[a]).toLowerCase().includes(q));if(!rs.length)continue;
      let grp='';const body=rs.map(r=>{const g=r.group!==grp?`<tr class="gh-grp"><td colspan="${2+eff.length}">${esc(r.group)}</td></tr>`:'';grp=r.group;
        return g+`<tr><td><b>${esc(r.label)}</b></td><td>${esc(r.unit[0].toUpperCase()+r.unit.slice(1))}</td>${r.rates.map((v,i)=>`<td class="n ${i===k?'cur':''}">${money(v)}</td>`).join('')}</tr>`}).join('');
      out+=`<div class="gh-ag">${AG_NAMES[a]} Agreement</div><div style="overflow-x:auto"><table>${head}${body}</table></div>
      <div class="gh-note">${A.note?esc(A.note)+' ':''}P&amp;H ${A.ph.performers_pct}% performers${A.ph.background_pct?' · '+A.ph.background_pct+'% background':''} from ${fmtDate(A.ph.effective)}</div>`}
    if(!q||'micro-budget student'.includes(q)||q.includes('micro')||q.includes('student'))
      out+=`<div class="gh-ag">Micro-Budget and Student Agreements</div><div style="overflow-x:auto"><table><tr><th>Agreement</th><th>Pay</th></tr>
      <tr><td><b>Micro-Budget</b></td><td>${esc(data.rules.MICRO.pay)}</td></tr>
      <tr><td><b>Student</b></td><td>${esc(data.rules.STUDENT.pay)} If released beyond the allowed markets: ${money(data.rules.STUDENT.subsequent_use_rate.amount)} per day worked, plus overtime.</td></tr></table></div>`;
    return out||'<div class="gh-note">No verified rates match.</div>'}
  function yourTable(q){const L=allYourRates().filter(x=>!q||[x.what,x.who,x.prod,x.source,x.terms,x.notes].join(' ').toLowerCase().includes(q))
      .sort((a,b)=>(b.asof||'').localeCompare(a.asof||''));
    if(!L.length)return `<div class="gh-empty">${allYourRates().length?'No rates match.':'No rates yet.'}</div>`;
    const key=x=>rtMode==='role'?(x.what||'Other'):(x.who||'No person or vendor');
    const groups={};L.forEach(x=>(groups[key(x)]=groups[key(x)]||[]).push(x));
    const names=Object.keys(groups).sort((a,b)=>a==='No person or vendor'?1:b==='No person or vendor'?-1:a.localeCompare(b));
    const head=`<tr><th>${rtMode==='role'?'Person or vendor':'For'}</th><th class="n">Amount</th><th>Unit</th><th>Agreement or terms</th><th>Production</th><th>As of</th><th>Source</th><th>Quoted by</th><th>In writing</th><th></th></tr>`;
    const body=names.map(n=>{const g=groups[n];const by={};g.forEach(x=>{const u=x.unit||'';(by[u]=by[u]||[]).push(x.amount)});
      const sum=Object.entries(by).map(([u,v])=>{const lo=Math.min(...v),hi=Math.max(...v);return (lo===hi?money(lo):money(lo)+'–'+money(hi))+(u?' / '+u.toLowerCase():'')}).join(' · ');
      return `<tr class="gh-grp"><td colspan="10">${esc(n)}<span style="font-weight:700;margin-left:12px">${sum}</span></td></tr>`+g.map((x,i)=>{
        const click=x.id?`class="click" onclick="GroveHome.rate('${x.id}')"`:x.from?`class="click" onclick="GroveHome.tab('pv');GroveHome.pick('${x.from}')"`:'';
        return `<tr ${click}><td>${esc(rtMode==='role'?(x.who||''):x.what)}${x.from?'<div style="font-size:11.5px">From People &amp; Vendors</div>':''}${x.notes?`<div style="font-size:11.5px">${esc(x.notes)}</div>`:''}</td>
        <td class="n">${i===0?'<b>'+money(x.amount)+'</b>':money(x.amount)}</td><td>${esc(x.unit||'')}</td><td>${esc(x.terms||'')}</td><td>${esc(x.prod||'')}</td><td style="white-space:nowrap">${fmtDate(x.asof)}</td><td>${esc(x.source||'')}</td><td>${esc(x.qb||'')}</td><td>${x.id?(x.cw?'<b>✓</b>':'<span class="gh-old" style="background:#b86e00">Not yet</span>'):''}</td>
        <td>${ago(x.asof)?'<span class="gh-old">Over a year old · check</span>':''}</td></tr>`}).join('')}).join('');
    return `<div style="overflow-x:auto"><table>${head}${body}</table></div>`}
  function renderRates(){const b=$('ghBody');if(!b)return;const q=rtQ.trim().toLowerCase();
    b.innerHTML=`<main><div class="gh-head" style="margin-bottom:18px"><h1>Rate Library</h1>
      <span class="gh-seg" role="group" aria-label="Group rates"><button class="gh-btn ${rtMode==='role'?'on':''}" onclick="GroveHome.rtMode('role')">By role or item</button><button class="gh-btn ${rtMode==='who'?'on':''}" onclick="GroveHome.rtMode('who')">By person or vendor</button></span>
      <input type="search" placeholder="Search" aria-label="Search rates" value="${esc(rtQ)}" oninput="GroveHome.rtSearch(this.value)" style="width:200px">
      <button class="gh-go" onclick="GroveHome.rate()">+ Add a rate</button></div>
      <div class="gh-rates"><section><div class="gh-sh"><h2 class="gh-sec">Your rates</h2><span>What you paid or negotiated · newest first</span></div><div id="ghYour">${loaded?yourTable(q):'Loading…'}</div></section>
      <section><div class="gh-sh"><h2 class="gh-sec">Verified rates</h2><span>SAG-AFTRA scale minimums</span></div><div id="ghVer">${verifiedTable(q)}</div></section></div></main>`}
  function rateDialog(id){const x=id?rt[id]:{unit:'Day',asof:today()};if(!x)return;const prods=(rows.length?rows:[]).map(r=>r.title);
    const people=Object.entries(pv).sort((a,b)=>label(a[1]).localeCompare(label(b[1])));
    modal(`<h2 style="font:600 26px 'EB Garamond',serif;margin:0 0 12px">${id?'Edit rate':'Add a rate'}</h2>
    <div class="gh-form">
     <label>For (role or item)<input id="rW" value="${esc(x.what||'')}" placeholder="e.g. Gaffer, grip truck, crafty per person"></label>
     <label>Person or vendor<select id="rP"><option value="">None</option>${people.map(([pid,o])=>`<option value="${pid}" ${x.pvId===pid?'selected':''}>${esc(label(o))}</option>`).join('')}</select></label>
     <label>Amount ($)<input id="rA" type="number" min="0" step="any" value="${esc(x.amount??'')}"></label>
     <label>Unit<select id="rU">${UNITS.map(u=>`<option ${x.unit===u?'selected':''}>${u}</option>`).join('')}</select></label>
     <label>Agreement or terms<input id="rT" value="${esc(x.terms||'')}" placeholder="e.g. 10-hr day, kit fee included"></label>
     <label>Production<input id="rPr" list="rPL" value="${esc(x.prod||'')}"><datalist id="rPL">${prods.map(p=>`<option>${esc(p)}</option>`).join('')}</datalist></label>
     <label>Source<input id="rS" value="${esc(x.source||'')}" placeholder="Deal memo, quote, receipt…"></label>
     <label>Quoted by<input id="rQ" value="${esc(x.qb||'')}" placeholder="Who gave you this number"></label>
     <label style="flex-direction:row;align-items:center;gap:8px;align-self:end;padding-bottom:6px"><input id="rC" type="checkbox" ${x.cw?'checked':''} style="width:auto"> Confirmed in writing</label>
     <label>As of<input id="rD" type="date" value="${esc(x.asof||today())}"></label>
     <label class="w">Notes<textarea id="rN" rows="2">${esc(x.notes||'')}</textarea></label></div><div class="aerr" id="rErr" style="color:#b00012;font-weight:700;margin-top:8px"></div>
    <div class="mf">${id?`<button class="btn" style="margin-right:auto;color:#b00012;border-color:#b00012" onclick="GroveHome.rateDel('${id}',this)">Delete</button>`:''}<button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GroveHome.rateSave('${id||''}')">${id?'Save':'Add'}</button></div>`)}
  function rateSave(id){const g=k=>document.getElementById(k).value;const w=g('rW').trim(),a=g('rA');
    if(!w||a===''){document.getElementById('rErr').textContent='Add what the rate is for and the amount.';return}
    const o={what:w,pvId:g('rP'),amount:+a,unit:g('rU'),terms:g('rT').trim(),prod:g('rPr').trim(),source:g('rS').trim(),qb:g('rQ').trim(),cw:!!document.getElementById('rC').checked,asof:g('rD')||today(),notes:g('rN').trim()};
    // a changed amount keeps the old one as its own dated row
    if(id&&rt[id]&&(rt[id].amount!==o.amount||rt[id].asof!==o.asof)&&rt[id].amount!=null){const nid=uid();rt[nid]=Object.assign({},o,{created:Date.now()});save('rt',nid)}
    else{const k=id||uid();rt[k]=Object.assign(rt[k]||{created:Date.now()},o);save('rt',k)}
    closeModal();renderRates()}

  // ---------- Union & Permit Rules
  const yes=v=>v===true?'Yes':v===false?'No':v;
  function ruleRows(r){const L=[];const add=(k,v)=>{if(v!=null&&v!==''&&v!=='None')L.push([k,v])};
    add('Runtime',r.runtime_max_min?'Up to '+r.runtime_max_min+' min':r.runtime_min_min?'At least '+r.runtime_min_min+' min':r.runtime);
    add('Filming days',r.filming_days_max?'Up to '+r.filming_days_max:r.filming_days);
    add('Production period',r.production_period_max_weeks?'Up to '+r.production_period_max_weeks+' weeks':r.production_period);
    add('Where it can be shown',Array.isArray(r.exhibition)?r.exhibition.join(' · '):r.exhibition);add('Online posting',r.online_posting);
    add('Principal performers',r.principals);add('Background',r.background);add('Stunts',r.stunts);add('Nudity / simulated sex',yes(r.nudity_simulated_sex));
    add('Pay',r.pay);add('Paperwork',r.paperwork);add('Path to membership',yes(r.membership_path));
    if(r.incentives)add('Incentives',typeof r.incentives==='string'?r.incentives:[r.incentives.diversity_in_casting_max?'Diversity in casting: cap rises to '+money(r.incentives.diversity_in_casting_max):'',r.incentives.background_actor_incentive_add?'Background actor incentive: adds '+money(r.incentives.background_actor_incentive_add):''].filter(Boolean).join(' · '));
    if(r.subsequent_use_rate){const s=r.subsequent_use_rate;const dot=t=>{t=String(t||'').trim();return t&&!/[.!?]$/.test(t)?t+'.':t};
      add('If released further',[`${money(s.amount)} per ${s.unit} worked, plus ${String(s.plus).replace(/^plus\s+/,'')}.`,dot(s.covers),dot(s.applies),'P&H: '+dot(s.ph),dot(s.employer),'Due '+dot(s.due.charAt(0).toLowerCase()+s.due.slice(1))].join(' '))}
    add('Not covered',Array.isArray(r.excluded)?r.excluded.join(' · '):null);
    return L}
  let ruQ='';const ruOpen=(()=>{try{return JSON.parse(localStorage.getItem('g.rulesOpen')||'{}')}catch(e){return {}}})();
  function verify(k,el){if(el.checked)vf[k]={at:today()};else delete vf[k];const c=col();if(c)c.doc('vf_rules').set({kind:'vf',v:vf}).catch(()=>toast2('Couldn’t save to your account. Check your connection.'));
    const t=el.closest('.gh-vf');if(t)t.querySelector('span').textContent=el.checked?'Verified '+fmtDate(vf[k].at):'Verify'}
  function vfBox(k){const v=vf[k];return `<label class="gh-vf" onclick="event.stopPropagation()"><input type="checkbox" ${v?'checked':''} onchange="GroveHome.verify('${k}',this)"><span>${v?'Verified '+fmtDate(v.at):'Verify'}</span></label>`}
  function ruToggle(k,el){ruOpen[k]=el.open;try{localStorage.setItem('g.rulesOpen',JSON.stringify(ruOpen))}catch(e){}}
  function agSummary(r){const L=['up to '+money(r.budget_max)];
    if(r.runtime_max_min)L.push('up to '+r.runtime_max_min+' min');else if(r.runtime_min_min)L.push('at least '+r.runtime_min_min+' min');
    if(r.filming_days_max)L.push('up to '+r.filming_days_max+' filming days');return L.join(' · ')}
  function hl(t,q){t=esc(t);if(!q)return t;const e=esc(q).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return t.replace(new RegExp(e,'gi'),m=>'<mark>'+m+'</mark>')}
  function rulesList(){const q=ruQ.trim().toLowerCase();const end=coverEnd();const due=dueList().length;
    const ags=AG_ORDER.filter(k=>data.rules[k]).map(k=>{const r=data.rules[k];
      const rowsL=ruleRows(r);const text=[AG_NAMES[k],'SAG-AFTRA',agSummary(r),...rowsL.flat()].join(' ').toLowerCase();
      if(q&&!text.includes(q))return '';const key='sag.'+k;
      return `<details class="gh-ag2"${q||ruOpen[key]?' open':''} ontoggle="${q?'':`GroveHome.ruToggle('${key}',this)`}"><summary><span class="nm">${hl(AG_NAMES[k],q)}</span><span class="sm">${hl(agSummary(r),q)}</span>${vfBox(key)}<span class="ar"></span></summary>
        <dl>${rowsL.map(([l,v])=>`<dt>${hl(l,q)}</dt><dd>${hl(v,q)}</dd>`).join('')}</dl></details>`}).join('');
    const sagMatch=!q||ags||'sag-aftra screen actors guild'.includes(q);
    const unions=sagMatch?`<details class="gh-body"${q||ruOpen.sag?' open':''} ontoggle="${q?'':`GroveHome.ruToggle('sag',this)`}"><summary><span class="nm">SAG-AFTRA</span>
      <span class="sm">Rates effective ${fmtDate(data.effective[0])} through ${fmtDate(end.toISOString())} · ${AG_ORDER.length} agreements</span>${due?'<span class="gh-due">Due for an update</span>':''}<span class="ar"></span></summary>
      <div class="in"><div class="gh-note" style="margin:0 0 10px">${esc(data.rules.ALL.filming)} on every agreement. <a onclick="GroveHome.tab('rates')">See the rates</a></div>${ags||'<div class="gh-note">No agreements match.</div>'}</div></details>`:'';
    const pay=payList(q);
    if(ruSeg==='Permits'){const PR=window.GROVE_PERMITS||{};const L=Object.keys(PR).map(k=>{const r=PR[k];const text=[r.name,r.agency,...r.cond.map(c=>c.t+' '+c.full)].join(' ').toLowerCase();if(q&&!text.includes(q))return '';const key='permit.'+k;
        return `<details class="gh-ag2"${q||ruOpen[key]?' open':''} ontoggle="${q?'':`GroveHome.ruToggle('${key}',this)`}"><summary><span class="nm">${hl(r.name,q)}</span><span class="sm">${hl(r.agency,q)} · read ${fmtDate(r.read)}</span>${vfBox(key)}<span class="ar"></span></summary>
        <dl>${r.cond.map(c=>`<dt>${hl(c.t,q)}</dt><dd>${hl(c.full,q)}</dd>`).join('')}<dt>Letter</dt><dd>${hl(r.letter,q)}</dd><dt>Source</dt><dd><a href="${esc(r.src)}" target="_blank" rel="noopener">${esc(r.src)}</a></dd></dl></details>`}).join('');
      return L||`<div class="gh-empty" style="text-align:left">${q?'No permit rules match.':'None recorded yet.'}</div>`}
    return `${unions||'<div class="gh-empty" style="text-align:left">No unions match.</div>'}
      ${pay?`<h2 class="gh-sec" style="margin:30px 0 10px">Payroll &amp; Taxes</h2>${pay}`:''}`}
  let ruSeg=(()=>{try{const v=(sessionStorage.getItem('g.ruSeg')||localStorage.getItem('g.ruSeg'));return ['Unions','Permits','Festivals','Awards','Schools'].includes(v)?v:'Unions'}catch(x){return 'Unions'}})();
  const ruSegH=()=>`<div class="gh-seg gh-ruseg" role="tablist">${['Unions','Permits','Festivals','Awards','Schools'].map(k=>`<button class="gh-btn ${ruSeg===k?'on':''}" role="tab" onclick="GroveHome.ruSeg('${k}')">${k}</button>`).join('')}</div>`;
  function renderRules(){const b=$('ghBody');if(!b)return;
    if(ruSeg==='Schools'){b.innerHTML=`<main>${ruSegH()}<div id="ghFest" style="margin-top:18px"></div></main>`;if(window.GroveSpecial)GroveSpecial.schools($('ghFest'));return}
    if(ruSeg==='Festivals'||ruSeg==='Awards'){b.innerHTML=`<main>${ruSegH()}<div id="ghFest" style="margin-top:18px"></div></main>`;if(window.GroveFestLib)GroveFestLib.render($('ghFest'),ruSeg);return}
    if(!data){b.innerHTML='<main>Loading…</main>';return}
    b.innerHTML=`<main>${ruSegH()}<div class="gh-head" style="margin:18px 0"><h1>${ruSeg}</h1>
      <input type="search" placeholder="Search" aria-label="Search ${ruSeg==='Unions'?'union':'permit'} rules" value="${esc(ruQ)}" oninput="GroveHome.ruSearch(this.value)" style="width:240px"></div>
      <div id="ghRules">${rulesList()}</div></main>`}

  // ---------- Pace Record (agreed Dec 10): each production's Day Tracker pace, saved into the account of each of its Owners.
  // Only the signed-in person can read it (users/{uid}/grove, docs pace_<production>). A removed production keeps a {gone:true} stub so it doesn't come back.
  let pr={},prGone={},prLoaded=false,prSel='all',prWho='',prTab='cat',prShut={day:true};
  async function loadPace(){const c=col();if(!c){prLoaded=true;return}try{const q=await c.where('kind','==','pace').get();pr={};prGone={};q.docs.forEach(d=>{const o=d.data();if(!o.pid)return;if(o.gone)prGone[o.pid]=o;else pr[o.pid]=o})}catch(e){}prLoaded=true}
  const prDur=m=>{m=Math.round(Math.abs(m));const h=Math.floor(m/60),n=m%60;return h?`${h} hr${n?' '+n+' min':''}`:`${n} min`};
  const prMS=m=>{const s=Math.max(0,Math.round(m*60));const a=Math.floor(s/60),b=s%60;return a?`${a} min${b?' '+b+' sec':''}`:`${b} sec`};
  const prSigned=m=>(Math.round(m)>0?'+':Math.round(m)<0?'−':'')+prDur(m);
  const prWhen=o=>{const f=o.first,l=o.last;if(!f)return '';const F=new Date(f+'T12:00:00'),L=new Date((l||f)+'T12:00:00');const md=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric'});
    return f===l?fmtDate(f):F.getFullYear()===L.getFullYear()?(F.getMonth()===L.getMonth()?`${md(F)}–${L.getDate()}, ${L.getFullYear()}`:`${md(F)} – ${md(L)}, ${L.getFullYear()}`):`${fmtDate(f)} – ${fmtDate(l)}`};
  const prTracked=o=>(o.days||[]).length;
  const prList=()=>Object.values(pr).filter(o=>!prWho||(o.crew||[]).some(c=>(c.n||[]).includes(prWho))).sort((a,b)=>(b.first||'').localeCompare(a.first||''));
  const prPeople=()=>{const m={};for(const o of Object.values(pr))for(const {r,n:ns} of o.crew||[])for(const n of ns||[]){m[n]=m[n]||new Set();m[n].add(r)}return Object.keys(m).sort().map(n=>[n,[...m[n]].join(', ')])};
  const prRoleOf=n=>{const s=new Set();for(const o of Object.values(pr))for(const {r,n:ns} of o.crew||[])if((ns||[]).includes(n))s.add(r);return [...s].join(', ')};
  const LK2={newL:'first setup',natNew:'first setup · natural',turn:'turnaround',natTurn:'turnaround · natural',relight:'re-light',reframe:'reframe',natReframe:'reframe · natural',insert:'insert',natInsert:'insert · natural'};
  function prRows(L){const keys=new Set();L.forEach(o=>Object.keys(o.u||{}).forEach(k=>keys.add(k)));const has=k=>keys.has(k);const out=[];
    const grp=(g,lab,items)=>{const it=items.filter(x=>has(x[0]));if(it.length)out.push([g,lab,it])};
    const LO=['newL','natNew','turn','natTurn','relight','reframe','natReframe','insert','natInsert'];
    grp('set','Setups',[['call','Crew call to first shot','per day'],['block','Blocking','per shot'],...LO.map(k=>['light:'+k,'Lighting · '+LK2[k],'per setup']),
      ...[...keys].filter(k=>k.startsWith('rig:')).sort().map(k=>[k,'Rig change · '+k.slice(4),'per change']),['reh','Rehearsal','per shot']]);
    grp('roll','Rolling',[['takes','Takes','per shot, vs planned'],['reset','Reset Between Takes','per take']]);
    grp('day','The day',[['meal','Meal','per meal'],['move','Company move','per move'],['wrap','Camera wrap vs planned','per finished day']]);return out}
  function prCell(k,z){if(!z||!z.n)return '<span class="pr-no">—</span>';const a=z.a/z.n,e=z.e/z.n;
    const pc=e>0?Math.round((a-e)/e*100):null;const P=pc==null?'':pc===0?'<span class="pr-d">on est.</span>':`<span class="pr-d ${pc>0?'pr-red':'pr-grn'}">${pc>0?'+':'−'}${Math.abs(pc)}%</span>`;
    if(k==='wrap')return `<b class="${Math.round(a)>0?'pr-red':Math.round(a)<0?'pr-grn':''}">${Math.abs(Math.round(a))<1?'on time':prSigned(a)}</b><span>${z.n} ${z.n===1?'day':'days'}</span>`;
    if(k==='takes')return `<b>${a.toFixed(1)}</b> takes ${P}<span>planned ${e.toFixed(1)}</span>`;
    if(k==='reset')return `<b>${prMS(a)}</b> ${P}<span>est. ${prMS(e)}</span>`;
    return `<b>${prDur(a)}</b> ${P}<span>est. ${prDur(e)}</span>`}
  const prPool=(L,k)=>{const z={a:0,e:0,n:0};for(const o of L){const x=(o.u||{})[k];if(x){z.a+=x.a;z.e+=x.e;z.n+=x.n}}return z};
  function prAll(){const L=prList();if(!L.length)return `<div class="gh-empty" style="text-align:left">No production with ${esc(prWho)} has tracked days yet.</div>`;
    const G=prRows(L);const nD=L.reduce((s,o)=>s+prTracked(o),0);const nS=L.reduce((s,o)=>s+((o.u||{}).takes?o.u.takes.n:0),0);
    const head=`<tr><th style="width:230px"></th>${L.map(o=>`<th class="r">${esc(o.title)}<div class="pr-hd">${esc(prWhen(o))}</div></th>`).join('')}${L.length>1?`<th class="r">${prWho?'With '+esc(prWho.split(' ')[0]):'All'} · average</th>`:''}</tr>`;
    const body=G.map(([g,lab,items])=>{const cl=!!prShut[g];return `<tr class="pr-g${cl?' cl':''}" onclick="GroveHome.prShut('${g}')"><td colspan="${L.length+2}"><span class="pr-car">${cl?'▸':'▾'}</span> ${lab}</td></tr>`+(cl?'':items.map(([k,l,u])=>
      `<tr><td><b>${esc(l)}</b><div class="pr-u">${u}</div></td>${L.map(o=>`<td class="r pr-c">${prCell(k,(o.u||{})[k])}</td>`).join('')}${L.length>1?`<td class="r pr-c all">${prCell(k,prPool(L,k))}</td>`:''}</tr>`).join(''))}).join('');
    return `<div class="pr-top"><h2>${prWho?'With '+esc(prWho):'All productions'}</h2>${prWho?`<span class="pr-who">${esc(prRoleOf(prWho))} on ${L.length} ${L.length===1?'production':'productions'} <a onclick="GroveHome.prWho('')" aria-label="Show everyone">×</a></span>`:''}</div>
      <div class="pr-meta">${L.length} ${L.length===1?'production':'productions'} · ${nD} ${nD===1?'day':'days'} tracked · ${nS} ${nS===1?'shot':'shots'}</div>
      <div style="overflow-x:auto"><table class="pr-t">${head}${body}</table></div>
      <div class="pr-use"><div><b>Start a new production's Timing from these averages</b><div class="pr-u">Only averages from 3 or more of a kind.</div></div><button class="gh-btn" onclick="GroveHome.prUse()">Choose a production…</button></div>`}
  function prOne(o){const crew=(o.crew||[]).map(({r,n})=>`<div><i>${esc(r)}</i><b>${n.map(x=>`<a onclick="GroveHome.prWho(${esc(JSON.stringify(x))})">${esc(x)}</a>`).join(' · ')}</b></div>`).join('');
    const days=(o.days||[]).map(x=>`<div class="pr-day"><b>Day ${x.n}</b>${esc(x.iso?new Date(x.iso+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):'')}<div class="s ${x.w==null?'':x.w>0?'pr-red':x.w<0?'pr-grn':''}">${x.w==null?'In progress':Math.abs(x.w)<1?'On time':prSigned(x.w)}</div></div>`).join('');
    const tabs=[['cat','By category'],['type','By shot type'],['rig','Rig changes'],['notes','Day notes']];let b='';
    if(prTab==='cat'){const C=(o.cat||[]).filter(c=>!c.noE&&Math.abs(c.a-c.e)>=0.5);const mx=Math.max(1,...(o.cat||[]).map(c=>Math.max(c.a,c.e)));
      const sec=(t,L,cls)=>L.length?`<div class="pr-sec"><span class="${cls}">${t}</span><span class="${cls}">${prSigned(L.reduce((s,c)=>s+c.a-c.e,0))}</span></div>`+L.map(c=>{const df=c.a-c.e;return `<div class="pr-cat"><div class="l"><b>${esc(c.n)}</b><span>${c.cnt} ${c.cnt===1?'time':'times'}</span></div><div class="pr-bar"><span class="e" style="width:${c.e/mx*100}%"></span><span class="a ${df>0?'o':'f'}" style="width:${c.a/mx*100}%"></span></div><div class="n">${prDur(c.a)}<br>est. ${prDur(c.e)}</div><div class="df ${df>0?'pr-red':'pr-grn'}">${prSigned(df)}</div></div>`}).join(''):'';
      const sl=C.filter(c=>c.a>c.e).sort((x,y)=>(y.a-y.e)-(x.a-x.e)),fs=C.filter(c=>c.a<c.e).sort((x,y)=>(x.a-x.e)-(y.a-y.e));
      b=(sl.length||fs.length)?`<div class="pr-key"><span><i class="e"></i>est.</span><span><i class="o"></i>Actual, slower</span><span><i class="f"></i>Actual, faster</span></div>${sec('Eating time',sl,'pr-red')}${sec('Going faster',fs,'pr-grn')}`:'<div class="pr-u" style="padding:12px 0">Everything ran on its estimate.</div>'}
    else if(prTab==='type'){const T=Object.entries(o.typ||{}).sort((x,y)=>y[1].n-x[1].n);
      b=T.length?`<table class="pr-t" style="margin-top:10px"><tr><th>Shot type</th><th class="r">Shots</th><th class="r">Setup, average</th><th class="r">est.</th><th class="r">Takes, average</th><th class="r">planned</th></tr>${T.map(([t,y])=>`<tr><td><b>${esc(t)}</b></td><td class="r">${y.n}</td><td class="r">${y.su!=null?prDur(y.su):'—'}</td><td class="r">${y.sue!=null?prDur(y.sue):'—'}</td><td class="r">${y.tk!=null?y.tk.toFixed(1):'—'}</td><td class="r">${y.tke!=null?y.tke.toFixed(1):'—'}</td></tr>`).join('')}</table>`:'<div class="pr-u" style="padding:12px 0">No finished shots.</div>'}
    else if(prTab==='rig'){const L=Object.entries(o.u||{}).filter(([k])=>k.startsWith('rig:'));
      b=L.length?`<table class="pr-t" style="margin-top:10px"><tr><th>Rig change</th><th class="r">Times</th><th class="r">Average</th><th class="r">est.</th></tr>${L.map(([k,z])=>`<tr><td><b>${esc(k.slice(4))}</b></td><td class="r">${z.n}</td><td class="r">${prCell(k,z).replace(/<span>est\.[^<]*<\/span>/,'')}</td><td class="r">${prDur(z.e/z.n)}</td></tr>`).join('')}</table>`:'<div class="pr-u" style="padding:12px 0">No rig changes were tapped.</div>'}
    else b=(o.notes||[]).length?(o.notes||[]).map(x=>`<div class="pr-nt"><b>Day ${x.n}</b>${esc(x.t)}</div>`).join(''):'<div class="pr-u" style="padding:12px 0">No day notes.</div>';
    return `<div class="pr-top"><h2>${esc(o.title)}</h2>${o.school==='NYU'?'<span class="gh-nyu">NYU</span>':''}<button class="gh-btn" style="margin-left:auto" onclick="GroveHome.prRemove('${esc(o.pid)}')">Remove from Pace Record</button></div>
      <div class="pr-meta">${esc(prWhen(o))} · ${prTracked(o)} of ${o.nDays||prTracked(o)} days tracked</div>
      ${crew?`<div class="pr-crew">${crew}</div>`:''}<div class="pr-days">${days}</div>
      <div class="pr-box"><div class="pr-tabs">${tabs.map(([k,l])=>`<span class="${prTab===k?'on':''}" onclick="GroveHome.prTab('${k}')">${l}</span>`).join('')}</div>${b}</div>`}
  function renderPace(){const b=$('ghBody');if(!b)return;const conf=`<div class="gh-conf"><b>CONFIDENTIAL</b>Only you can see your Pace Record.</div>`;
    if(!prLoaded){b.innerHTML=conf+'<main>Loading…</main>';loadPace().then(()=>{if(tab==='pace'&&!$('gHome').hidden)renderPace()});return}
    if(!Object.keys(pr).length){b.innerHTML=conf+`<main style="max-width:900px"><div class="gh-empty" style="text-align:left">No tracked days yet.</div>${prGoneHTML()}</main>`;return}
    if(prWho&&!prPeople().some(([n])=>n===prWho))prWho='';if(prSel!=='all'&&!pr[prSel])prSel='all';const L=prList();if(prSel!=='all'&&!L.some(o=>o.pid===prSel))prSel='all';
    const people=prPeople();
    const list=`<aside class="pr-list"><div class="ctl"><label for="prWho">Key crew</label><select id="prWho" onchange="GroveHome.prWho(this.value)"><option value="">Anyone</option>${people.map(([n,r])=>`<option value="${esc(n)}" ${n===prWho?'selected':''}>${esc(n)} · ${esc(r)}</option>`).join('')}</select></div>
      <button class="pr-row ${prSel==='all'?'on':''}" onclick="GroveHome.prSel('all')"><b>All productions</b><span>${L.length} ${L.length===1?'production':'productions'} · ${(t=>t+' '+(t===1?'day':'days'))(L.reduce((s,o)=>s+prTracked(o),0))} tracked</span></button>
      ${L.map(o=>{const w=(o.u||{}).wrap;const av=w&&w.n?w.a/w.n:null;return `<button class="pr-row ${prSel===o.pid?'on':''}" onclick="GroveHome.prSel('${esc(o.pid)}')"><b>${esc(o.title)}</b><span>${esc(prWhen(o))} · ${prTracked(o)} of ${o.nDays||prTracked(o)} days tracked</span>${av!=null?`<span class="pr-dd ${Math.round(av)>0?'pr-red':Math.round(av)<0?'pr-grn':''}">Camera wrap ${Math.abs(av)<1?'on time':prSigned(av)+' on average'}</span>`:''}</button>`}).join('')}${prGoneHTML()}</aside>`;
    b.innerHTML=conf+`<div class="pr-wrap">${list}<section class="pr-rec">${prSel==='all'?prAll():prOne(pr[prSel])}</section></div>`}
  // averages a new production's Timing can start from: pooled over the productions shown, 3 or more of a kind
  function prFits(){const L=prList();const S={};for(const o of L)for(const [id,[s,n]] of Object.entries(o.fit||{})){const z=S[id]||(S[id]=[0,0]);z[0]+=s;z[1]+=n}
    return Object.entries(S).filter(([,z])=>z[1]>=3).map(([id,z])=>({id,v:z[0]/z[1],n:z[1]}))}
  function prUse(){const uid=(acct()||{}).uid;const mine=rows.length?rows:[];
    const go=()=>{const L=(rows||[]).filter(r=>(r.owners||[]).includes(uid)&&!r.arch);
      modal(`<h2 style="font:600 26px 'EB Garamond',serif;margin:0 0 6px">Start a production's Timing from these averages</h2><div style="font-weight:700;margin-bottom:12px">${prFits().length} averages · ${prWho?'with '+esc(prWho):'all productions'}</div>
      <div class="pr-pick">${L.map(r=>`<button class="pr-row" onclick="GroveHome.prApply('${esc(r.id)}')"><b>${esc(r.title||'Untitled production')}</b></button>`).join('')||'<div class="gh-empty">You don’t own a production yet.</div>'}</div>
      <div class="mf"><button class="btn" onclick="closeModal()">Cancel</button></div>`)};
    if(!mine.length)fetchRows().then(go);else go()}
  async function prApply(id){const L=prFits();const from=prWho?'Averages with '+prWho:'Averages across '+prList().length+' '+(prList().length===1?'production':'productions');closeModal();rows=[];hide();
    await GroveShell.open(id);for(let i=0;i<80;i++){if(window.GroveLive&&typeof SEQ!=='undefined'&&SEQ&&SEQ.t&&window.GroveBoard&&GroveBoard.handle())break;await new Promise(r=>setTimeout(r,250))}
    try{GroveShell.tool('seq','Timing')}catch(e){}setTimeout(()=>GroveLive.fromRecord(L,from),900)}
  function prRemove(pid){const o=pr[pid];if(!o)return;modal(`<h2 style="font:600 26px 'EB Garamond',serif;margin:0 0 10px">Remove ${esc(o.title)} from your Pace Record?</h2><div>Its averages leave your record. The production itself and its Day Tracker don’t change.</div>
    <div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn or" onclick="GroveHome.prRemoveGo('${esc(pid)}')">Remove</button></div>`)}
  // SY39: Remove keeps the production's averages (only marked gone), so Put Back brings them straight back
  async function prRemoveGo(pid){const c=col();const o=pr[pid];closeModal();delete pr[pid];prGone[pid]=Object.assign({},o||{},{pid,gone:true});prSel='all';renderPace();if(c)try{await c.doc('pace_'+pid).set({kind:'pace',pid,gone:true,title:o?o.title:''},{merge:true})}catch(e){toast2('Couldn’t save to your account. Check your connection.')}}
  async function prBack(pid){const c=col();const o=prGone[pid];if(!o)return;delete prGone[pid];const back=Object.assign({},o,{gone:false});if(back.u||back.days)pr[pid]=back;renderPace();if(c)try{await c.doc('pace_'+pid).set({gone:false},{merge:true})}catch(e){toast2('Couldn’t save to your account. Check your connection.')}}
  function prGoneHTML(){const G=Object.values(prGone);if(!G.length)return '';return `<details class="pr-gone"><summary>Removed (${G.length})</summary>${G.map(o=>`<div><span>${esc(o.title||'Untitled production')}</span><button class="gh-btn" onclick="GroveHome.prBack('${esc(o.pid)}')">Put Back</button></div>`).join('')}</details>`}

  // ---------- public
  window.GroveHome={retry(b){if(b){b.disabled=true;b.textContent='Trying…'}return renderProd(true)},out,render:()=>{rows=[];return render()},hide,rows:()=>rows,fetch:fetchRows,
    shown:()=>!!$('gHome')&&!$('gHome').hidden,
    prSel(k){prSel=k;prTab='cat';renderPace()},prWho(n){prWho=n||'';prSel='all';renderPace()},prTab(k){prTab=k;renderPace()},prShut(g){prShut[g]=!prShut[g];renderPace()},prUse,prApply,prRemove,prRemoveGo,prBack,
    tab(k){tab=k;if(k==='pace')prLoaded=false;try{sessionStorage.setItem('g.htab',k);localStorage.setItem('g.htab',k)}catch(x){}menuFor=null;const el=$('gHome');el.innerHTML=header();body();el.scrollTop=0},
    menu(){const m=$('ghMenu');m.hidden=!m.hidden},
    settings(){$('ghMenu').hidden=true;const u=acct()||{};modal(`<h2 style="font:600 26px 'EB Garamond',serif;margin:0 0 12px">Account settings</h2>
      <div class="gh-form"><label class="w">Name<input id="ghAN" value="${esc(u.displayName||'')}" oninput="GroveHome.name(this.value)"></label><label class="w">Email<input value="${esc(u.email||'')}" disabled></label></div>
      <p style="font-size:12.5px;margin:12px 0 0">One account for The Grove, Script Desk and Shot Plot.</p>
      <div class="mf"><button class="btn" onclick="GroveHome.signOut()">Sign out</button><button class="btn or" onclick="closeModal()">Done</button></div>`)},
    name(v){clearTimeout(timers.nm);timers.nm=setTimeout(async()=>{try{await CFAccount.setName(v)}catch(e){}
      const av=document.querySelector('#gHome .gh-av');if(av)av.textContent=((v||(acct()||{}).email||'?').trim()[0]||'?').toUpperCase();const w=document.querySelector('#gHome .gh-menu .who b');if(w)w.textContent=v||'Your account'},500)},
    async signOut(){closeModal();try{GroveData.reset()}catch(e){}pv={};rt={};loaded=false;sel=null;rows=[];hide();out();await CFAccount.signOut()},
    open:openProduction,newProd:newProdDialog,create,
    fromSD(){rows=[];hide();GroveShell.newProduction()},
    sample(){rows=[];hide();GroveShell.sample()},arch:archProduction,
    cmenu(id){menuFor=menuFor===id?null:id;renderProd(false)},
    del:delProduction,
    // people
    pvSearch(v){pvQ=v;GroveKeep.calm('',renderPVList)},pvFilter(k){pvFilter=k;renderPV()},newPV:newPVDialog,mkPV,
    pick(id){sel=id;if(tab==='pv'){renderPVList();const r=$('ghRec');if(r)r.innerHTML=recordHTML(id)}},
    set:setField,
    lw(el){const o=pv[el.dataset.id];let [y,m]=(o.lastMonth||'-').split('-');if(el.dataset.lw==='m')m=el.value;else y=el.value;o.lastMonth=(y||'')+'-'+(m||'');if(o.lastMonth==='-')o.lastMonth='';save('pv',el.dataset.id)},
    kind(id,k){const o=pv[id];o[k]=!o[k];if(!o.cast&&!o.crew)o[k]=true;save('pv',id);renderPV()},
    role(id,r,el){const o=pv[id];o.castRoles=o.castRoles||[];if(el.checked){if(!o.castRoles.includes(r))o.castRoles.push(r)}else o.castRoles=o.castRoles.filter(x=>x!==r);el.parentNode.classList.toggle('on',el.checked);save('pv',id)},
    size(el){const o=pv[el.dataset.id];o.sizes=o.sizes||{};o.sizes[el.dataset.sz]=el.value;save('pv',el.dataset.id);
      const s=$('ghSzSum');if(s)s.textContent=SIZES.filter(([k])=>o.sizes[k]).map(([k,l])=>l+' '+o.sizes[k]).join(' · ')},
    mvAdd(id,key){const o=pv[id];o[key]=o[key]||[];o[key].forEach(x=>x.cur=false);o[key].unshift(dated(key==='dayRate'?{cur:true,unit:'Day'}:key==='rates'?{unit:'Day'}:{cur:true,v:''}));save('pv',id);
      $('ghRec').innerHTML=recordHTML(id);const f=document.querySelector(`#ghRec [data-mv="${key}"][data-i="0"]`);if(f)f.focus()},
    mvSet(el){const o=pv[el.dataset.id];const x=o[el.dataset.mv][+el.dataset.i];x[el.dataset.k]=el.type==='number'?(el.value===''?'':+el.value):el.value;save('pv',el.dataset.id);
      if(el.dataset.mv==='email'||el.dataset.mv==='phone')renderPVList()},
    mvCur(id,key,i){const a=pv[id][key];a.forEach((x,j)=>x.cur=j===i);const [x]=a.splice(i,1);a.unshift(x);save('pv',id);$('ghRec').innerHTML=recordHTML(id)},
    mvDel(id,key,i){const a=pv[id][key];const was=a[i]&&a[i].cur;a.splice(i,1);if(was&&a[0])a[0].cur=true;save('pv',id);$('ghRec').innerHTML=recordHTML(id)},
    async pvDel(id,b){if(!b.classList.contains('ok')){b.classList.add('ok');b.textContent='Confirm: delete for good';return}
      for(const k in rt)if(rt[k].pvId===id){rt[k].who=label(pv[id]);rt[k].pvId='';save('rt',k)}
      await remove('pv',id);sel=null;renderPV()},
    // rates
    rtMode(m){rtMode=m;renderRates()},
    ruToggle,ruSearch(v){ruQ=v;const r=$('ghRules');if(r)r.innerHTML=rulesList()},
    ruSeg(k){ruSeg=k;try{sessionStorage.setItem('g.ruSeg',k);localStorage.setItem('g.ruSeg',k)}catch(x){}renderRules()},
    // Industry people for Festival Plan (contacts, recommended-by, attending, waiver codes)
    industry(){return Object.entries(pv).filter(([,o])=>o.type==='industry').map(([id,o])=>({id,name:o.name||'',org:o.org||'',ik:o.ik||'',champ:!!o.champ,email:((o.email||[])[0]||{}).v||'',cell:((o.cell||[])[0]||{}).v||'',
      fests:String(o.fests||'').split(',').map(x=>x.trim()).filter(Boolean),waiv:o.waiv||[],hist:o.hist||[]}))},
    loadAccount:()=>loaded?Promise.resolve():loadAccount(),
    ind(id,k,i,f,v){const o=pv[id];if(!o)return;const L=o[k]=o[k]||[];if(i==='add'){L.push(k==='hist'?{d:today(),t:''}:{f:'',code:'',until:''})}else if(i==='del'){L.splice(f,1)}else{if(!L[i])return;L[i][f]=v}save('pv',id);if(i==='add'||i==='del'){const r=$('ghRec');if(r)r.innerHTML=recordHTML(id)}},
    rtSearch(v){rtQ=v;const q=v.trim().toLowerCase();const a=$('ghYour'),b=$('ghVer');if(a)a.innerHTML=yourTable(q);if(b)b.innerHTML=verifiedTable(q)},
    rate:rateDialog,rateSave,
    async rateDel(id,b){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Confirm: delete';return}await remove('rt',id);closeModal();renderRates()},
    verify,reset(){pv={};rt={};vf={};loaded=false;sel=null;rows=[]}
  };
})();
