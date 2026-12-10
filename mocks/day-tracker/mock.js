(()=>{
const css=`
.dt-wrap{padding:24px 30px 60px;max-width:1340px;box-sizing:border-box}.dt-t td{overflow-wrap:anywhere;white-space:normal}
.dt-wrap h1{font-family:'EB Garamond',serif;font-size:34px;margin:0 0 12px;color:#111}
.dt-live{display:inline-flex;align-items:center;gap:7px;font:900 12px Lato,sans-serif;letter-spacing:.08em;color:#fff;background:#111;padding:4px 10px;margin-left:10px;vertical-align:middle}
.dt-dot{width:9px;height:9px;border-radius:50%;background:#e0141e;display:inline-block;box-shadow:0 0 0 3px rgba(224,20,30,.25)}
.dt-bar{display:flex;gap:8px;align-items:center;margin-bottom:12px;flex-wrap:wrap}
.dt-head{background:#111;color:#fff;display:flex;align-items:center;gap:26px;padding:12px 16px;flex-wrap:wrap}
.dt-head h2{font-family:'EB Garamond',serif;font-size:22px;margin:0;color:#fff}
.dt-k{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;margin-right:6px;color:#fff}
.dt-v{font-weight:900;font-size:14px;color:#fff}
.dt-behind{background:#c8102e;color:#fff;font-weight:900;padding:4px 10px;font-size:13px}
.dt-sub{font-size:11px;color:#f3e7d2;margin-left:4px}
.dt-grid{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:18px;margin-top:14px;align-items:start}
.dt-t{width:100%;table-layout:fixed;border-collapse:collapse;background:#fff;font-size:12.5px;color:#111}
.dt-t th{background:#3c4650;color:#fff;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;text-align:left;padding:7px 8px;font-weight:900;position:static}
.dt-t td{padding:7px 8px;border-bottom:1px solid #e4ddd0;vertical-align:middle}
.dt-t td.r,.dt-t th.r{text-align:right}
.dt-t tr.done td{background:#f7f4ee}
.dt-t tr.now td{background:#fff4ea;border-top:2px solid #bd5103;border-bottom:2px solid #bd5103}
.dt-t tr.now td:first-child{box-shadow:inset 4px 0 0 #bd5103}
.dt-t tr.ban td{background:#e7e2d8;font-weight:900;font-size:11.5px;letter-spacing:.04em}
.dt-t tr.drop td{color:#111;text-decoration:line-through;background:#fbe9ea}
.dt-sh{font-weight:900;font-size:14px;white-space:nowrap}
.dt-sw{display:inline-block;width:9px;height:24px;vertical-align:middle;margin-right:7px}
.dt-p{display:inline-block;font-size:10px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;padding:2px 7px;white-space:nowrap;border:1.5px solid #111}
.dt-p.e{background:#111;color:#fff}.dt-p.w{background:#fff;color:#111}.dt-p.i{background:#fff;color:#111;border-style:dashed}
.dt-tag{display:inline-block;font-size:9.5px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;padding:1px 6px;margin-left:6px;background:#dfe9f3;color:#123a5e}
.dt-tag.m{background:#efe3f5;color:#4b1a63}
.dt-ok{font-weight:900;white-space:nowrap}.dt-ok:before{content:'✓ ';color:#1d6b2a}
.dt-pl{font-size:11px;color:#111;opacity:1;white-space:nowrap}
.dt-late{color:#b00012;font-weight:900}
.dt-tk{white-space:nowrap;font-weight:900}
.dt-src{display:block;font-size:10px;font-weight:700;color:#123a5e}
.dt-btn{border:1.5px solid #111;background:#fff;font:700 12px Lato,sans-serif;padding:4px 10px;cursor:pointer;color:#111;white-space:nowrap}
.dt-btn.or{background:#bd5103;border-color:#bd5103;color:#fff}.dt-btn.bk{background:#111;color:#fff}
.dt-btn.big{font-size:15px;padding:10px 16px}
.dt-more{font-weight:900;font-size:16px;cursor:pointer;padding:0 4px}
.dt-card{background:#fff;border:1.5px solid #111;margin-bottom:14px}
.dt-card h3{margin:0;background:#111;color:#fff;font:900 12px Lato,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:8px 12px;display:flex;justify-content:space-between;align-items:center}
.dt-card .dt-b{padding:10px 12px}
.dt-warn{border:2px solid #c8102e;background:#fff;padding:9px 12px;margin-top:12px;font-size:13px;font-weight:700;display:flex;gap:10px;align-items:center}
.dt-warn b{color:#b00012}
.dt-rt{border-bottom:1px solid #e4ddd0;padding:8px 0}
.dt-rt:last-child{border-bottom:0}
.dt-rt .dt-t{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.dt-rt .dt-n{font-weight:900;font-size:13.5px}
.dt-rt .dt-s{font-weight:900;color:#1d6b2a;white-space:nowrap}
.dt-rt .dt-d{font-size:12px;margin:2px 0 4px;line-height:1.35}
.dt-rt .dt-c{font-size:11.5px;line-height:1.4;margin-bottom:6px}.dt-rt .dt-c b{color:#b00012}
.dt-rt .dt-f{display:flex;justify-content:space-between;align-items:center}
.dt-ontime{font-size:10px;font-weight:900;background:#d3ecd2;color:#12501a;padding:2px 7px;letter-spacing:.05em;text-transform:uppercase}
.dt-appr{border:2px solid #bd5103;background:#fff;padding:10px 12px;margin-bottom:14px}
.dt-appr .dt-h{font-weight:900;font-size:13.5px;margin-bottom:3px}
.dt-pace td{font-size:12px;padding:4px 0}.dt-pace td.r{text-align:right;font-weight:900}
.dt-menu{position:absolute;background:#fff;border:1.5px solid #111;box-shadow:0 8px 22px rgba(0,0,0,.18);z-index:5;min-width:230px;font-size:12.5px}
.dt-menu div{padding:7px 12px;font-weight:700;border-bottom:1px solid #eee}.dt-menu div:last-child{border:0}
.dt-menu div.on{background:#111;color:#fff}
.dt-seg{display:inline-flex;border:1.5px solid #111}.dt-seg span{font-size:11px;font-weight:900;padding:4px 9px;cursor:pointer;border-right:1.5px solid #111;background:#fff;color:#111}.dt-seg span:last-child{border-right:0}
.dt-seg span.on{background:#111;color:#fff}
.dt-in{border:1px solid #b9b2a5;padding:4px 6px;font:13px Lato,sans-serif;width:44px;color:#111}
.dt-fb{border:1px solid #b9b2a5;padding:5px 7px;font:13px Lato,sans-serif;width:100%;box-sizing:border-box;color:#111}
.dt-sc td{font-weight:900;font-size:12px}
.dt-cnt{display:flex;gap:16px;font-size:13px;font-weight:700;margin:0 0 12px}
.dt-x td{background:#fffaf0}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const P=p=>`<span class="dt-p ${p[0].toLowerCase()}">${p}</span>`;
const SW=c=>`<span class="dt-sw" style="background:${c}"></span>`;
const K='#fff8e7';
const rows=[
['ban','CREW CALL &amp; SET UP','7:00 AM','✓ 8:04 AM'],
['done','4A',K,'Essential','Wide master: June comes down, finds the letter','1, 2','8:00 AM','8:45 AM','6','9:02 AM',1],
['done','4B',K,'Essential','MS June at the kettle','1','9:02 AM','9:20 AM','4','9:38 AM',1],
['done','4C',K,'Wanted','OTS Walt watching','2','9:38 AM','9:50 AM','5','10:09 AM',1],
['done','4E',K,'Essential','Insert: the letter in her hands','1','10:09 AM','—','2','10:17 AM',1,'Added'],
['done','4D',K,'Essential','CU June reading','1','10:17 AM','10:15 AM','7','11:03 AM',1],
['ban','MEAL','11:03 AM','✓ in 11:03 · out 11:48 AM'],
['done','10A',K,'Essential','Wide: breakfast, all three at the table','1, 2, 3','11:48 AM','11:45 AM','5','12:40 PM',1],
['now','10BC',K,'Wanted','Two-shot Walt and Marisol','2, 3','12:40 PM','12:25 PM','3','',0,'Merged'],
['next','10D',K,'Essential','CU Marisol','3','1:24 PM','1:00 PM','5 planned'],
['next','10E',K,'If time','Insert: coffee pour','—','1:51 PM','1:26 PM','3 planned'],
['next','4F',K,'Wanted','Reverse on Walt (pickup)','2','2:02 PM','1:37 PM','4 planned'],
['next','10F',K,'If time','Insert: hands, cups set down','—','2:31 PM','2:06 PM','2 planned'],
['ban','WRAP','3:53 PM','est. camera wrap 4:23 PM']];
function table(menuAt){let h=`<table class="dt-t"><thead><tr><th style="width:118px">Shot</th><th style="width:86px">Priority</th><th>Action on screen</th><th style="width:64px">Cast</th><th class="r" style="width:84px">Est. start</th><th class="r" style="width:90px">Takes</th><th class="r" style="width:132px">Done</th><th style="width:28px"></th></tr></thead><tbody>`;let n=0;
 for(const r of rows){if(r[0]==='ban'){h+=`<tr class="ban"><td colspan="4">${r[1]}</td><td class="r">${r[2]}</td><td class="r" colspan="3">${r[3]}</td></tr>`;continue}n++;
  const tag=r[11]==='Added'?'<span class="dt-tag">Added</span>':r[11]==='Merged'?'<br><span class="dt-tag m" style="margin:3px 0 0 16px">10B + 10C</span>':'';
  const tk=r[0]==='done'?`<span class="dt-tk">${r[8]}</span>${r[10]?'<span class="dt-src">Continuity</span>':''}`:r[0]==='now'?`<span class="dt-tk">${r[8]}</span> <span class="dt-pl">of 4</span>`:`<span class="dt-pl">${r[8]}</span>`;
  const done=r[0]==='done'?`<span class="dt-ok">${r[9]}</span>`:r[0]==='now'?`<button class="dt-btn">+ Take</button> <button class="dt-btn or">Done</button>`:'';
  const late=r[0]!=='done'&&r[0]!=='now';
  h+=`<tr class="${r[0]}"><td>${SW(r[2])}<span class="dt-sh">${r[1]}</span>${tag}</td><td>${P(r[3])}</td><td>${r[4]}${r[0]==='now'?'<div style="font-size:11px;font-weight:900;color:#bd5103;margin-top:2px">Shooting now · started 12:40 PM</div>':''}</td><td>${r[5]}</td><td class="r ${late?'dt-late':''}" style="font-weight:${late?900:700}">${r[6]}${r[7]!=='—'?`<div class="dt-pl" style="font-weight:700">plan ${r[7]}</div>`:''}</td><td class="r">${tk}</td><td class="r" style="white-space:nowrap">${done}</td><td style="position:relative"><span class="dt-more">⋯</span>${menuAt===r[1]?`<div class="dt-menu" style="right:0;top:30px">${['Rename','Add a shot after 10D','Absorb another shot into 10D…','Merge with another shot…','Drop (Not shot)','Move to another day'].map(x=>`<div>${x}</div>`).join('')}</div>`:''}</td></tr>`}
 return h+'</tbody></table>'}
function routes(){const R=[
 ['Drop the If time shots','10E and 10F','saves 19 min','4:04 PM','Two inserts not shot.'],
 ['Fewer takes','10D 5 → 3 · 4F 4 → 2','saves 14 min','4:09 PM','10D stays at the director\'s minimum of 3.'],
 ['Both','Drop 10E and 10F, fewer takes on 10D and 4F','saves 33 min','3:50 PM','Two inserts not shot.',1],
 ['Sc 10 fallback','10D + 10E as one slow push-in on Marisol','saves 22 min','4:01 PM','The director\'s fallback for Sc 10.'],
 ['Go later','Keep every shot','needs approval','4:23 PM','<b>MARISOL is released 4:30 PM; she is unavailable after 4:00 PM.</b>']];
 return R.map(r=>`<div class="dt-rt"><div class="dt-t"><span class="dt-n">${r[0]}</span>${r[5]?'<span class="dt-ontime">Back on time</span>':''}<span class="dt-s" style="${r[2]==='needs approval'?'color:#bd5103':''}">${r[2]}</span></div><div class="dt-d">${r[1]} · est. wrap <b>${r[3]}</b></div><div class="dt-f" style="gap:10px"><span class="dt-c" style="margin:0">${r[4]}</span><button class="dt-btn ${r[0]==='Go later'?'':'bk'}">${r[0]==='Go later'?'Request':'Use'}</button></div></div>`).join('')}
function head(){return `<div class="dt-head"><h2>Day 4 of 5 · Thursday, Dec 10</h2><span><span class="dt-k">Crew call</span><span class="dt-v">7:00 AM</span></span><span><span class="dt-k">Shots</span><span class="dt-v">6 of 11</span></span><span class="dt-behind">25 min behind</span><span><span class="dt-k">Est. camera wrap</span><span class="dt-v">4:23 PM</span><span class="dt-sub">planned 3:58 PM</span></span></div>`}
window.DT={
live(menuAt){return `<div class="dt-wrap"><h1>Today<span class="dt-live"><span class="dt-dot"></span>LIVE</span></h1>
<div class="dt-bar"><select class="btn"><option>Day 4 · Thursday, Dec 10</option></select><button class="dt-btn or">+ Shot</button></div>${head()}
<div class="dt-warn"><span class="dt-dot"></span><span>At this pace Sc 10 ends <b>4:23 PM</b>, after MARISOL's 4:00 PM limit.</span></div>
<div class="dt-grid"><div>${table(menuAt)}</div><div>
<div class="dt-appr"><div class="dt-h">Later wrap requested · 4:30 PM</div><div style="font-size:12px;margin-bottom:8px">By the 1st AD · keeps every shot · MARISOL past her 4:00 PM limit</div><div style="display:flex;gap:8px"><button class="dt-btn or">Approve</button><button class="dt-btn">Deny</button></div></div>
<div class="dt-card"><h3>Get back on time<span style="font-size:10.5px">25 min</span></h3><div class="dt-b">${routes()}</div></div>
</div></div></div>`},
ahead(){return `<div class="dt-card" style="max-width:380px"><h3>12 min ahead · If time</h3><div class="dt-b"><div class="dt-rt"><div class="dt-t"><span class="dt-n">10G · Steam off the mugs</span><span class="dt-s">8 min</span></div><div class="dt-d">The director's extra · not on the Shot List</div><div class="dt-f"><span></span><button class="dt-btn bk">Add after 10F</button></div></div></div></div>`},
phone(){return `<div style="position:fixed;inset:0;background:#fbf9f5;z-index:9999;overflow:auto;font-family:Lato,sans-serif;color:#111">
<div style="background:#111;color:#fff;padding:12px 14px;display:flex;align-items:center;justify-content:space-between"><span style="font:600 19px 'EB Garamond',serif;color:#fff">Day Tracker</span><span class="dt-live" style="margin:0;background:#000"><span class="dt-dot"></span>LIVE</span></div>
<div style="background:#111;color:#fff;padding:0 14px 12px;display:flex;gap:12px;flex-wrap:wrap;align-items:center"><span class="dt-behind">25 min behind</span><span><span class="dt-k">Est. wrap</span><span class="dt-v">4:23 PM</span></span><span><span class="dt-k">Shots</span><span class="dt-v">6/11</span></span></div>
<div class="dt-warn" style="margin:10px 12px 0;font-size:12.5px"><span class="dt-dot"></span><span>Sc 10 ends <b>4:23 PM</b>, after MARISOL's 4:00 PM limit.</span></div>
<div style="margin:12px;border:2px solid #bd5103;background:#fff;padding:14px">
<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-weight:900;font-size:26px">${SW(K)}10BC<span class="dt-tag m">10B + 10C</span></span>${P('Wanted')}</div>
<div style="font-size:14px;margin:6px 0 2px">Two-shot Walt and Marisol</div><div style="font-size:12.5px;font-weight:700;color:#bd5103">Shooting now · started 12:40 PM</div>
<div style="display:flex;align-items:center;justify-content:space-between;margin:16px 0 6px"><span><span style="font-size:42px;font-weight:900">3</span><span style="font-size:14px;font-weight:700"> takes · of 4</span></span><button class="dt-btn big">+ Take</button></div>
<button class="dt-btn or big" style="width:100%;margin-top:8px">Done</button>
<div style="display:flex;justify-content:space-between;margin-top:12px;font-size:13px;font-weight:700"><span>Type takes instead</span><span>⋯ More</span></div></div>
<div style="margin:0 12px"><button class="dt-btn bk big" style="width:100%">Get back on time · 5 routes</button></div>
<div style="margin:14px 12px 4px;font-weight:900;font-size:11px;letter-spacing:.08em;text-transform:uppercase">Up next</div>
${[['10D','Essential','CU Marisol','1:24 PM'],['10E','If time','Insert: coffee pour','1:51 PM'],['4F','Wanted','Reverse on Walt (pickup)','2:02 PM'],['10F','If time','Insert: hands, cups set down','2:31 PM']].map(r=>`<div style="margin:0 12px;background:#fff;border-bottom:1px solid #e4ddd0;padding:10px 12px;display:flex;align-items:center;gap:10px">${SW(K)}<span style="font-weight:900;font-size:16px;width:40px">${r[0]}</span><span style="flex:1;font-size:13px">${r[2]}<br>${P(r[1])}</span><span class="dt-late" style="font-size:13px">${r[3]}</span></div>`).join('')}
<div style="margin:6px 12px 30px;background:#e7e2d8;padding:9px 12px;font-weight:900;font-size:12px;display:flex;justify-content:space-between"><span>WRAP</span><span>est. camera wrap 4:23 PM</span></div></div>`},
phoneRoutes(){return `<div style="position:fixed;inset:0;background:#fbf9f5;z-index:9999;overflow:auto;font-family:Lato,sans-serif;color:#111"><div style="background:#111;color:#fff;padding:12px 14px;display:flex;align-items:center;justify-content:space-between"><span style="font-weight:900;color:#fff">‹ Back</span><span style="font:600 19px 'EB Garamond',serif;color:#fff">Get back on time</span><span class="dt-behind" style="padding:3px 8px">25 min</span></div><div style="padding:4px 14px;background:#fff;margin:12px;border:1.5px solid #111">${routes()}</div></div>`},
prio(){const sc=(n,set,c,rows,fb,ex)=>`<tr class="dt-sc"><td colspan="5" style="background:${c}">Sc ${n} · ${set}</td></tr>`+rows.map(r=>`<tr class="${r[4]?'dt-x':''}"><td><span class="dt-sh">${r[0]}</span>${r[4]?'<span class="dt-tag">Extra</span>':''}</td><td>${r[1]}</td><td>${r[4]?'<span class="dt-seg"><span class="on">If time</span></span>':`<span class="dt-seg">${['Essential','Wanted','If time'].map(x=>`<span class="${x===r[2]?'on':''}">${x}</span>`).join('')}</span>`}</td><td class="r">${r[3]!=null?`<input class="dt-in" value="${r[3]}">`:'<input class="dt-in" value="">'}</td><td class="r">${r[4]?'<button class="dt-btn">Move to Shot List</button>':''}</td></tr>`).join('')+`<tr><td colspan="2" style="font-weight:700;font-size:12px">Fallback if behind</td><td colspan="3"><input class="dt-fb" value="${fb}" placeholder="e.g. the scene as one handheld oner"></td></tr><tr><td colspan="5"><button class="dt-btn">+ Extra shot</button></td></tr>`;
 return `<div class="dt-wrap" style="max-width:1060px"><h1>Priorities</h1><div class="dt-cnt"><span>${P('Essential')} 9</span><span>${P('Wanted')} 6</span><span>${P('If time')} 5</span></div>
<table class="dt-t"><thead><tr><th style="width:90px">Shot</th><th>Action on screen</th><th style="width:250px">Priority</th><th class="r" style="width:90px">Min. takes</th><th class="r" style="width:150px"></th></tr></thead><tbody>
${sc(4,'INT FARMHOUSE – KITCHEN · DAY','#fff8e7',[['4A','Wide master: June comes down, finds the letter','Essential',null],['4B','MS June at the kettle','Essential',null],['4C','OTS Walt watching','Wanted',null],['4D','CU June reading','Essential',4],['4F','Reverse on Walt (pickup)','Wanted',null]],'')}
${sc(10,'INT FARMHOUSE – KITCHEN · MORNING','#fff8e7',[['10A','Wide: breakfast, all three at the table','Essential',null],['10B','Two-shot Walt and Marisol','Wanted',null],['10C','Single Walt','Wanted',null],['10D','CU Marisol','Essential',3],['10E','Insert: coffee pour','If time',null],['10F','Insert: hands, cups set down','If time',null],['10G','Steam off the mugs','If time',null,1]],'10D + 10E as one slow push-in on Marisol')}
</tbody></table></div>`}};
window.DT_ICON_SVG=(dark)=>`<svg viewBox="0 0 100 100" style="--ink:${dark?'#f3e7d2':'#111'};--pap:${dark?'#111':'#f3e7d2'};--acc:#bd5103">${window.DT_ICON}</svg>`;
})();
