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
const css2=`
.dt-t tr.cur td{background:#fff4ea;border-bottom:0}
.dt-t tr.cur td:first-child,.dt-t tr.curx td:first-child{box-shadow:inset 4px 0 0 #bd5103}
.dt-t tr.cur{border-top:2px solid #bd5103}
.dt-t tr.curx td{background:#fff4ea;border-bottom:2px solid #bd5103;padding:4px 10px 12px 26px}
.dt-steps{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.dt-st{border:1.5px solid #111;background:#fff;font:700 11.5px Lato,sans-serif;padding:4px 9px;white-space:nowrap;color:#111}
.dt-st.d{background:#111;color:#fff}.dt-st.d:before{content:'✓ ';color:#9fe0a6}
.dt-st.o{border-style:dashed}
.dt-st.n{background:#bd5103;border-color:#bd5103;color:#fff}
.dt-arr{font-weight:900;font-size:12px}
.dt-roll{display:flex;align-items:center;gap:12px;margin-top:10px;flex-wrap:wrap}
.dt-cut{background:#c8102e;color:#fff;border:0;font:900 16px Lato,sans-serif;letter-spacing:.06em;padding:11px 22px;display:inline-flex;align-items:center;gap:9px;cursor:pointer}
.dt-cut i{width:12px;height:12px;background:#fff;display:inline-block}
.dt-rollb{background:#111;color:#fff;border:0;font:900 16px Lato,sans-serif;letter-spacing:.06em;padding:11px 22px;display:inline-flex;align-items:center;gap:9px}
.dt-rollb i{width:12px;height:12px;border-radius:50%;background:#e0141e;display:inline-block}
.dt-tl{font-size:12px;font-weight:700;display:flex;gap:6px;flex-wrap:wrap}
.dt-tl span{background:#fff;border:1px solid #d9cfbf;padding:3px 7px}
.dt-tl span.r{border:1.5px solid #c8102e;color:#b00012;font-weight:900}
.dt-lnk{font-size:12px;font-weight:700;text-decoration:underline;color:#111;cursor:pointer}
.dt-chev{display:inline-block;font-size:11px;margin-right:8px;width:10px}
.dt-ban2 td{background:#e7e2d8;font-weight:900;font-size:11.5px;letter-spacing:.04em}
.dt-ban2.bnow td{background:#fff4ea}
.dt-modal{position:fixed;inset:0;background:rgba(17,17,17,.45);z-index:9000;display:flex;align-items:center;justify-content:center}
.dt-dlg{background:#fff;border:1.5px solid #111;width:470px;box-shadow:0 14px 40px rgba(0,0,0,.3)}
.dt-dlg h3{margin:0;background:#111;color:#fff;font:600 20px 'EB Garamond',serif;padding:12px 16px}
.dt-opt{display:flex;gap:12px;border:1.5px solid #111;padding:12px 14px;margin:12px 16px 0;cursor:pointer;align-items:flex-start}
.dt-opt.on{border:2.5px solid #bd5103;background:#fff4ea}
.dt-rad{width:16px;height:16px;border-radius:50%;border:2px solid #111;flex:none;margin-top:2px;box-sizing:border-box}
.dt-opt.on .dt-rad{border:5px solid #bd5103}
.dt-opt b{font-size:15px;display:block;margin-bottom:2px}
.dt-opt span{font-size:12.5px}
.dt-pop{position:absolute;background:#fff;border:1.5px solid #111;box-shadow:0 8px 22px rgba(0,0,0,.18);z-index:6;width:400px;font-size:12.5px}
.dt-pop .dt-ph{background:#111;color:#fff;font:900 11px Lato,sans-serif;letter-spacing:.07em;text-transform:uppercase;padding:7px 12px}
.dt-pop .dt-pr{display:flex;align-items:center;gap:10px;padding:8px 12px;border-bottom:1px solid #eee}
.dt-pace-bar{position:relative;height:22px}
.dt-pb-e{position:absolute;left:0;top:0;height:9px;border:1.5px solid #111;box-sizing:border-box;background:#fff}
.dt-pb-a{position:absolute;left:0;top:12px;height:10px}
.dt-cat{display:grid;grid-template-columns:200px minmax(0,1fr) 92px 86px;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid #e4ddd0}
.dt-cat .l b{font-size:13.5px;display:block}.dt-cat .l span{font-size:11.5px}
.dt-cat .n{font-size:12px;text-align:right;font-weight:700;white-space:nowrap}
.dt-cat .d{font-weight:900;font-size:14px;text-align:right;white-space:nowrap}
.dt-over{color:#b00012}.dt-fast{color:#1d6b2a}
.dt-sec{font:900 11px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin:14px 0 2px;display:flex;justify-content:space-between}
.dt-tabs{display:flex;border-bottom:1.5px solid #111;margin:0 -14px 4px;padding:0 14px}
.dt-tabs span{font:900 12.5px Lato,sans-serif;padding:9px 14px;cursor:pointer;color:#111;border:1.5px solid transparent;border-bottom:0;margin-bottom:-1.5px}
.dt-tabs span.on{background:#fff;border-color:#111;border-bottom:1.5px solid #fff;color:#bd5103}
.dt-app{border-bottom:1px solid #e4ddd0;padding:10px 0}.dt-app:last-child{border:0}
.dt-app .h{font-weight:900;font-size:13px}
.dt-app .v{display:flex;justify-content:space-between;align-items:center;margin-top:4px;font-size:12.5px}
.dt-app .v b{font-size:15px}
.dt-key{display:flex;gap:16px;font-size:11.5px;font-weight:700;align-items:center}
.dt-key i{display:inline-block;width:18px;height:9px;margin-right:5px;vertical-align:-1px}

.dt-rt .dt-n{flex:1}.dt-ontime{white-space:nowrap}
`;
const st2=document.createElement('style');st2.textContent=css2;document.head.appendChild(st2);
const P=p=>`<span class="dt-p ${p[0].toLowerCase()}">${p}</span>`;
const SW=c=>`<span class="dt-sw" style="background:${c}"></span>`;
const K='#fff8e7';
// [kind, shot, color, priority, action, cast, start, planStart, finish, planFinish, takes, cont, tag]
const rows=[
['ban','CREW CALL &amp; SET UP','7:00 AM','plan 7:00 AM','8:04 AM','plan 8:00 AM','d'],
['done','4A',K,'Essential','Wide master: June comes down, finds the letter','1, 2','8:04 AM','8:00 AM','9:02 AM','8:50 AM','6',1],
['done','4B',K,'Essential','MS June at the kettle','1','9:03 AM','8:50 AM','9:38 AM','9:20 AM','4',1],
['done','4C',K,'Wanted','OTS Walt watching','2','9:39 AM','9:20 AM','10:09 AM','9:50 AM','5',1],
['done','4E',K,'Wanted','Insert: the letter in her hands','1','10:10 AM','—','10:17 AM','—','2',1,'Added'],
['done','4D',K,'Essential','CU June reading','1','10:18 AM','9:50 AM','11:03 AM','10:50 AM','7',1],
['ban','MEAL','11:03 AM','plan 10:50 AM','11:33 AM','plan 11:20 AM','d'],
['done','10A',K,'Essential','Wide: breakfast, all three at the table','1, 2, 3','11:34 AM','11:20 AM','12:36 PM','12:25 PM','5',1],
['cur','10BC',K,'Wanted','Two-shot Walt and Marisol','2, 3','12:40 PM','12:25 PM','1:20 PM','1:00 PM','2',0,'Merged'],
['next','10D',K,'Essential','CU Marisol','3','1:24 PM','1:00 PM','1:58 PM','1:33 PM','5'],
['next','10E',K,'If time','Insert: coffee pour','—','2:01 PM','1:36 PM','2:16 PM','1:51 PM','3'],
['next','4F',K,'Wanted','Reverse on Walt (pickup)','2','2:19 PM','1:54 PM','2:58 PM','2:33 PM','4'],
['next','10F',K,'If time','Insert: Marisol\'s hands, cups set down','3','3:01 PM','2:36 PM','3:20 PM','2:55 PM','2'],
['ban','WRAP','3:20 PM','plan 2:55 PM','3:50 PM','plan 3:25 PM','e']];
const steps=()=>`<div class="dt-steps"><span class="dt-st d">Blocking 6 min</span><span class="dt-arr">→</span><span class="dt-st d">Lighting 12 min</span><span class="dt-arr">→</span><span class="dt-st o">Rig change</span><span class="dt-arr">→</span><span class="dt-st d">Rehearsal 5 min</span><span class="dt-arr">→</span><span class="dt-st n">Takes</span></div>`;
const takeLog=()=>`<div class="dt-tl"><span>T1 · 1 min 20 sec</span><span>T2 · 1 min 5 sec</span><span class="r">T3 · rolling 48 sec</span></div>`;
function table(o={}){let h=`<table class="dt-t"><thead><tr><th style="width:108px">Shot</th><th style="width:86px">Priority</th><th>Action on screen</th><th style="width:58px">Cast</th><th class="r" style="width:92px">Start</th><th class="r" style="width:96px">Finish</th><th class="r" style="width:72px">Takes</th><th style="width:28px"></th></tr></thead><tbody>`;
 for(const r of rows){
  if(r[0]==='ban'){const d=r[6]==='d';h+=`<tr class="dt-ban2"><td colspan="4">${r[1]}</td><td class="r">${d?`<span class="dt-ok">${r[2]}</span>`:`<span class="dt-late">${r[2]}</span>`}<div class="dt-pl" style="font-weight:700">${r[3]}</div></td><td class="r">${d?`<span class="dt-ok">${r[4]}</span>`:`<span class="dt-late">${r[4]}</span>`}<div class="dt-pl" style="font-weight:700">${r[5]}</div></td><td colspan="2" class="r" style="font-weight:700;font-size:10.5px">${r[1]==='WRAP'?'est.':''}</td></tr>`;continue}
  const tag=r[12]==='Added'?'<span class="dt-tag">Added</span>':r[12]==='Merged'?'<br><span class="dt-tag m" style="margin:3px 0 0 16px">10B + 10C</span>':'';
  const done=r[0]==='done',cur=r[0]==='cur',nx=r[0]==='next';
  const pl=(v)=>v!=='—'?`<div class="dt-pl" style="font-weight:700">plan ${v}</div>`:'';
  const start=done||cur?`<span class="dt-ok">${r[6]}</span>${pl(r[7])}`:(r[1]==='10D'&&!o.started?`<button class="dt-btn">Start</button>`:`<span class="dt-late">${r[6]}</span>${pl(r[7])}`);
  const fin=done?`<span class="dt-ok">${r[8]}</span>${pl(r[9])}`:`<span class="dt-late">${r[8]}</span>${pl(r[9])}`;
  const tk=done?`<span class="dt-tk">${r[10]}</span><span class="dt-src">Continuity</span>`:cur?`<span class="dt-tk">2</span> <span class="dt-pl">of 4</span>`:`<span class="dt-pl">${r[10]} planned</span>`;
  const menu=o.menuAt===r[1]?`<div class="dt-menu" style="right:0;top:30px">${['Rename','Add a shot after '+r[1],'Absorb another shot into '+r[1]+'…','Merge with another shot…','Not shot…'].map((x,i)=>`<div class="${i===4?'on':''}">${x}</div>`).join('')}</div>`:'';
  h+=`<tr class="${cur?'cur':r[0]}"><td>${SW(r[2])}<span class="dt-sh">${r[1]}</span>${tag}</td><td>${P(r[3])}</td><td>${r[4]}${cur?'<div style="font-size:11px;font-weight:900;color:#bd5103;margin-top:2px">Shooting now</div>':''}</td><td>${r[5]}</td><td class="r">${start}</td><td class="r">${fin}</td><td class="r">${tk}</td><td style="position:relative"><span class="dt-more">⋯</span>${menu}</td></tr>`;
  if(cur)h+=`<tr class="curx"><td colspan="8">${steps()}<div class="dt-roll"><button class="dt-cut"><i></i>CUT</button>${takeLog()}<span style="flex:1"></span><span class="dt-lnk">Type takes instead</span><button class="dt-btn or big">Done</button></div></td></tr>`}
 return h+'</tbody></table>'}
const R=[
 ['Drop the If time shots','10E and 10F','saves 34 min','2:46 PM','Not shot: <b style="color:#111">Cut from the film</b> <span class="dt-lnk">change</span>',1],
 ['Fewer takes','10D 5 → 3 · 4F 4 → 2','saves 14 min','3:06 PM','10D stays at the director\'s minimum of 3.'],
 ['Drop 10E + fewer takes on 10D','','saves 26 min','2:54 PM','10E not shot: <b style="color:#111">Cut from the film</b> <span class="dt-lnk">change</span>',1],
 ['Sc 10 fallback','10D + 10E as one slow push-in on Marisol','saves 22 min','2:58 PM','The director\'s fallback for Sc 10.'],
 ['Go later','Keep every shot','needs approval','3:20 PM','<b>MARISOL past her 3:00 PM limit.</b>']];
function route(r,open){if(!open)return `<div class="dt-rt" style="display:flex;justify-content:space-between;align-items:center"><span class="dt-n"><span class="dt-chev">▸</span>${r[0]}</span><span class="dt-s" style="${r[2]==='needs approval'?'color:#bd5103':''}">${r[2]}</span></div>`;
 return `<div class="dt-rt"><div class="dt-t"><span class="dt-n"><span class="dt-chev">▾</span>${r[0]}</span>${r[5]?'<span class="dt-ontime">Back on time</span>':''}<span class="dt-s" style="${r[2]==='needs approval'?'color:#bd5103':''}">${r[2]}</span></div><div class="dt-d" style="margin-left:18px">${r[1]?r[1]+' · ':''}est. wrap <b>${r[3]}</b></div><div class="dt-f" style="gap:10px;margin-left:18px"><span class="dt-c" style="margin:0">${r[4]}</span><button class="dt-btn ${r[0]==='Go later'?'':'bk'}">${r[0]==='Go later'?'Request':'Use'}</button></div></div>`}
function routes(openIdx){return R.map((r,i)=>route(r,openIdx==null||openIdx.includes(i))).join('')}
function rcard(collapsed,openIdx){return `<div class="dt-card"><h3><span><span class="dt-chev">${collapsed?'▸':'▾'}</span>Get back on time</span><span style="font-size:10.5px">25 min · 5 routes</span></h3>${collapsed?'':`<div class="dt-b">${routes(openIdx)}</div>`}</div>`}
function head(){return `<div class="dt-head"><h2>Day 4 of 5 · Thursday, Dec 10</h2><span><span class="dt-k">Crew call</span><span class="dt-v">7:00 AM</span></span><span><span class="dt-k">Shots</span><span class="dt-v">6 of 11</span></span><span class="dt-behind">25 min behind</span><span><span class="dt-k">Est. camera wrap</span><span class="dt-v">3:20 PM</span><span class="dt-sub">planned 2:55 PM</span></span></div>`}
const warn=`<div class="dt-warn"><span class="dt-dot"></span><span>At this pace 10F ends <b>3:20 PM</b>, after MARISOL's 3:00 PM limit.</span></div>`;
function owedPop(){return `<div class="dt-pop" style="left:0;top:40px"><div class="dt-ph">Owed · still needed</div>
${[['7C','CU Walt at the fence','Wanted','Day 3'],['12B','Insert: the truck keys','Essential','Day 2']].map(r=>`<div class="dt-pr">${SW('#dfe9f3')}<b style="width:34px">${r[0]}</b><span style="flex:1">${r[1]}<br><span style="font-size:11px;font-weight:700">Not shot ${r[3]}</span></span>${P(r[2])}<button class="dt-btn bk">Add</button></div>`).join('')}
<div class="dt-ph" style="margin-top:0">New shot</div><div class="dt-pr"><span style="flex:1;font-weight:700">Sc 10 · next letter 10G</span><button class="dt-btn">Add</button></div><div class="dt-pr"><span style="flex:1;font-weight:700">Another scene…</span></div></div>`}
window.DT={
live(o={}){return `<div class="dt-wrap"><h1>Today<span class="dt-live"><span class="dt-dot"></span>LIVE</span></h1>
<div class="dt-bar" style="position:relative"><select class="btn"><option>Day 4 · Thursday, Dec 10</option></select><span style="position:relative"><button class="dt-btn or">+ Shot</button>${o.pop?owedPop():''}</span><button class="dt-btn">+ Banner</button></div>${head()}${warn}
<div class="dt-grid"><div>${table(o)}</div><div>
<div class="dt-appr"><div class="dt-h">Later wrap requested · 3:20 PM</div><div style="font-size:12px;margin-bottom:8px">By the 1st AD · keeps every shot · MARISOL past her 3:00 PM limit</div><div style="display:flex;gap:8px"><button class="dt-btn or">Approve</button><button class="dt-btn">Deny</button></div></div>
${rcard(o.collapsed,o.open)}
</div></div></div>`},
notShot(){return `<div class="dt-modal"><div class="dt-dlg"><h3>10E not shot</h3>
<div class="dt-opt"><span class="dt-rad"></span><div><b>Still needed</b><span>Goes on the Owed list · DPR: Not shot</span></div></div>
<div class="dt-opt on"><span class="dt-rad"></span><div><b>Cut from the film</b><span>DPR: Omitted</span></div></div>
<div style="display:flex;justify-content:flex-end;gap:8px;padding:14px 16px"><button class="dt-btn">Cancel</button><button class="dt-btn or">Not shot</button></div></div></div>`},
owed(){return `<div class="dt-wrap" style="max-width:1100px"><h1>Owed</h1>
<table class="dt-t"><thead><tr><th style="width:80px">Shot</th><th>Action on screen</th><th style="width:96px">Priority</th><th style="width:76px">Cast</th><th style="width:150px">Not shot</th><th style="width:290px">Decide</th></tr></thead><tbody>
<tr class="dt-sc"><td colspan="6" style="background:#dfe9f3">Sc 7 · EXT FARMHOUSE – FENCE LINE · DAY</td></tr>
<tr><td><span class="dt-sh">7C</span></td><td>CU Walt at the fence</td><td>${P('Wanted')}</td><td>2</td><td style="font-weight:700">Day 3 · Wed, Dec 9</td><td><select class="btn"><option>Add to Day 5 · Fri, Dec 11</option></select> <button class="dt-btn">Cut from the film</button></td></tr>
<tr class="dt-sc"><td colspan="6" style="background:#d3ecd2">Sc 12 · EXT DRIVEWAY · DUSK</td></tr>
<tr><td><span class="dt-sh">12B</span></td><td>Insert: the truck keys</td><td>${P('Essential')}</td><td>—</td><td style="font-weight:700">Day 2 · Tue, Dec 8</td><td><select class="btn"><option>Add to a day…</option></select> <button class="dt-btn">Cut from the film</button></td></tr>
<tr><td><span class="dt-sh">12D</span></td><td>Wide: truck pulls away</td><td>${P('Wanted')}</td><td>1, 2</td><td style="font-weight:700">Day 2 · Tue, Dec 8</td><td style="font-weight:900">Added to Day 5</td></tr>
</tbody></table></div>`},
phone(o={}){const rt=o.routes;return `<div style="position:fixed;inset:0;background:#fbf9f5;z-index:9999;overflow:auto;font-family:Lato,sans-serif;color:#111">
<div style="background:#111;color:#fff;padding:12px 14px;display:flex;align-items:center;justify-content:space-between"><span style="font:600 19px 'EB Garamond',serif;color:#fff">Day Tracker</span><span class="dt-live" style="margin:0;background:#000"><span class="dt-dot"></span>LIVE</span></div>
<div style="background:#111;color:#fff;padding:0 14px 12px;display:flex;gap:12px;flex-wrap:wrap;align-items:center"><span class="dt-behind">25 min behind</span><span><span class="dt-k">Est. wrap</span><span class="dt-v">3:20 PM</span></span><span><span class="dt-k">Shots</span><span class="dt-v">6/11</span></span></div>
${rt?'':`<div class="dt-warn" style="margin:10px 12px 0;font-size:12.5px"><span class="dt-dot"></span><span>10F ends <b>3:20 PM</b>, after MARISOL's 3:00 PM limit.</span></div>`}
${rt?'':`<div style="margin:12px;border:2px solid #bd5103;background:#fff;padding:14px">
<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-weight:900;font-size:26px">${SW(K)}10BC<span class="dt-tag m">10B + 10C</span></span>${P('Wanted')}</div>
<div style="font-size:14px;margin:6px 0 2px">Two-shot Walt and Marisol</div><div style="font-size:12.5px;font-weight:700;color:#bd5103">Started 12:40 PM</div>
<div class="dt-steps" style="margin-top:12px;gap:5px"><span class="dt-st d">Blocking</span><span class="dt-st d">Lighting</span><span class="dt-st o">Rig change</span><span class="dt-st d">Rehearsal</span><span class="dt-st n">Takes</span></div>
<div style="display:flex;align-items:flex-end;justify-content:space-between;margin:14px 0 8px"><span><span style="font-size:42px;font-weight:900;line-height:1">2</span><span style="font-size:14px;font-weight:700"> takes · of 4</span></span><span style="font-weight:900;color:#b00012;font-size:14px">Take 3 · rolling 48 sec</span></div>
<button class="dt-cut" style="width:100%;justify-content:center;font-size:20px;padding:18px"><i style="width:15px;height:15px"></i>CUT</button>
<button class="dt-btn or big" style="width:100%;margin-top:10px">Done</button>
<div style="display:flex;justify-content:space-between;margin-top:12px;font-size:13px;font-weight:700"><span style="text-decoration:underline">Type takes instead</span><span>⋯ More</span></div></div>`}
<div style="margin:${rt?'12px':'0 12px'};background:#fff;border:1.5px solid #111"><div style="background:#111;color:#fff;padding:12px 14px;font-weight:900;font-size:15px;display:flex;justify-content:space-between"><span><span class="dt-chev">${rt?'▾':'▸'}</span>Get back on time</span><span>5 routes</span></div>${rt?`<div style="padding:2px 12px">${routes([0])}</div>`:''}</div>
${rt?'':`<div style="margin:14px 12px 4px;font-weight:900;font-size:11px;letter-spacing:.08em;text-transform:uppercase">Up next</div>
${[['10D','Essential','CU Marisol','1:24 PM',1],['10E','If time','Insert: coffee pour','2:01 PM'],['4F','Wanted','Reverse on Walt (pickup)','2:19 PM'],['10F','If time','Insert: Marisol\'s hands','3:01 PM']].map(r=>`<div style="margin:0 12px;background:#fff;border-bottom:1px solid #e4ddd0;padding:10px 12px;display:flex;align-items:center;gap:10px">${SW(K)}<span style="font-weight:900;font-size:16px;width:40px">${r[0]}</span><span style="flex:1;font-size:13px">${r[2]}<br>${P(r[1])}</span>${r[4]?'<button class="dt-btn" style="padding:7px 12px;font-size:13px">Start</button>':''}<span class="dt-late" style="font-size:13px">${r[3]}</span></div>`).join('')}
<div style="margin:6px 12px 30px;background:#e7e2d8;padding:9px 12px;font-weight:900;font-size:12px;display:flex;justify-content:space-between"><span>WRAP</span><span>3:20 PM → 3:50 PM</span></div>`}</div>`},
prio(){const sc=(n,set,c,rs,fb,open)=>`<tr class="dt-sc"><td colspan="5" style="background:${c}"><span class="dt-chev">${open?'▾':'▸'}</span>Sc ${n} · ${set}<span style="float:right">${rs.length} shots${open?'':' · '+rs.filter(r=>r[2]==='Essential').length+' Essential'}</span></td></tr>`+(open?rs.map(r=>`<tr class="${r[4]?'dt-x':''}"><td><span class="dt-sh">${r[0]}</span>${r[4]?'<span class="dt-tag">Extra</span>':''}</td><td>${r[1]}</td><td>${r[4]?'<span class="dt-seg"><span class="on">If time</span></span>':`<span class="dt-seg">${['Essential','Wanted','If time'].map(x=>`<span class="${x===r[2]?'on':''}">${x}</span>`).join('')}</span>`}</td><td class="r"><input class="dt-in" value="${r[3]??''}"></td><td class="r">${r[4]?'<button class="dt-btn">Move to Shot List</button>':''}</td></tr>`).join('')+`<tr><td colspan="2" style="font-weight:700;font-size:12px">Fallback if behind</td><td colspan="3"><input class="dt-fb" value="${fb}" placeholder="e.g. the scene as one handheld oner"></td></tr><tr><td colspan="5"><button class="dt-btn">+ Extra shot</button></td></tr>`:'');
 return `<div class="dt-wrap" style="max-width:1060px"><h1>Priorities</h1><div class="dt-cnt"><span>${P('Essential')} 11</span><span>${P('Wanted')} 9</span><span>${P('If time')} 6</span><span style="flex:1"></span><span class="dt-lnk">Open all</span><span class="dt-lnk">Close all</span></div>
<table class="dt-t"><thead><tr><th style="width:90px">Shot</th><th>Action on screen</th><th style="width:250px">Priority</th><th class="r" style="width:90px">Min. takes</th><th class="r" style="width:150px"></th></tr></thead><tbody>
${sc(4,'INT FARMHOUSE – KITCHEN · DAY','#fff8e7',[['4A','','Essential'],['4B','','Essential'],['4C','','Wanted'],['4D','','Essential'],['4F','','Wanted']],'',false)}
${sc(7,'EXT FARMHOUSE – FENCE LINE · DAY','#dfe9f3',[['7A','','Essential'],['7B','','Wanted'],['7C','','Wanted']],'',false)}
${sc(10,'INT FARMHOUSE – KITCHEN · MORNING','#fff8e7',[['10A','Wide: breakfast, all three at the table','Essential',null],['10B','Two-shot Walt and Marisol','Wanted',null],['10C','Single Walt','Wanted',null],['10D','CU Marisol','Essential',3],['10E','Insert: coffee pour','If time',null],['10F','Insert: Marisol\'s hands, cups set down','If time',null],['10G','Steam off the mugs','If time',null,1]],'10D + 10E as one slow push-in on Marisol',true)}
${sc(12,'EXT DRIVEWAY · DUSK','#d3ecd2',[['12A','','Essential'],['12B','','Essential'],['12C','','If time'],['12D','','Wanted']],'',false)}
</tbody></table></div>`},
pace(tab){const mx=70;const bar=(e,a,over)=>`<div class="dt-pace-bar">${e!=null?`<div class="dt-pb-e" style="width:${e/mx*100}%"></div>`:''}<div class="dt-pb-a" style="width:${a/mx*100}%;background:${over?'#bd5103':'#1d6b2a'}"></div></div>`;
 const fm=m=>m>=60?`${Math.floor(m/60)} hr ${m%60?m%60+' min':''}`:m+' min';
 const cats=[['Lighting','tapped on 4 shots',40,45],['Takes','27 takes · 18 planned',26,31],['Between shots','6 gaps · not in Timing',null,9],['Added shot','4E',null,5],['Crew call &amp; set up','',60,64],['Setup, steps not tapped','2 shots',15,17],['Meals','',30,30],['Moves','none today',null,0],['Blocking &amp; rehearsal','tapped on 4 shots',40,34],['Resets','between takes',36,27]];
 const catRow=c=>{const d=c[3]-(c[2]??0);const cls=d>0?'dt-over':d<0?'dt-fast':'';return `<div class="dt-cat"><div class="l"><b>${c[0]}</b><span>${c[1]}</span></div>${bar(c[2],c[3],d>=0)}<div class="n">${fm(c[3])}<br>${c[2]!=null?'est. '+fm(c[2]):'no est.'}</div><div class="d ${cls}">${d>0?'+'+d+' min':d<0?'−'+(-d)+' min':'on time'}</div></div>`};
 const over=cats.filter(c=>c[3]-(c[2]??0)>0),fast=cats.filter(c=>c[3]-(c[2]??0)<0),even=cats.filter(c=>c[3]-(c[2]??0)===0);
 let body;
 if(tab==='type'){const T=[['Wide / master',7,'31 min','30 min','5.4','3','1 min 50 sec','1 min 45 sec'],['Close-up',11,'21 min','17 min','6.2','3','1 min 10 sec','1 min 40 sec'],['OTS',5,'18 min','17 min','4.6','3','1 min 15 sec','1 min 35 sec'],['Two-shot',4,'19 min','17 min','4.0','3','1 min 30 sec','1 min 40 sec'],['Medium',9,'15 min','17 min','4.1','3','1 min 5 sec','1 min 30 sec'],['Insert',8,'9 min','17 min','2.4','3','25 sec','1 min 10 sec']];
  body=`<table class="dt-t" style="margin-top:8px"><thead><tr><th>Shot type</th><th class="r">Shots</th><th class="r">Setup · avg.</th><th class="r">est.</th><th class="r">Takes · avg.</th><th class="r">est.</th><th class="r">Take length · avg.</th><th class="r">Reset · avg.</th></tr></thead><tbody>${T.map(t=>{const o=parseInt(t[2])>parseInt(t[3]);return `<tr><td style="font-weight:900">${t[0]}</td><td class="r">${t[1]}</td><td class="r ${o?'dt-over':'dt-fast'}" style="font-weight:900">${t[2]}</td><td class="r">${t[3]}</td><td class="r ${parseFloat(t[4])>3?'dt-over':'dt-fast'}" style="font-weight:900">${t[4]}</td><td class="r">${t[5]}</td><td class="r">${t[6]}</td><td class="r">${t[7]}</td></tr>`}).join('')}</tbody></table>`}
 else if(tab==='scene'){body=`<table class="dt-t" style="margin-top:8px"><thead><tr><th>Scene</th><th class="r">Shots done</th><th class="r">Actual</th><th class="r">est.</th><th class="r"></th></tr></thead><tbody><tr><td style="font-weight:900">Sc 4 · Kitchen · Day</td><td class="r">5 of 6</td><td class="r">2 hr 59 min</td><td class="r">2 hr 50 min</td><td class="r dt-over" style="font-weight:900">+9 min</td></tr><tr><td style="font-weight:900">Sc 10 · Kitchen · Morning</td><td class="r">1 of 5</td><td class="r">1 hr 2 min</td><td class="r">1 hr 5 min</td><td class="r dt-fast" style="font-weight:900">−3 min</td></tr></tbody></table>`}
 else body=`<div class="dt-sec dt-over"><span>Eating time</span><span>+30 min</span></div>${over.map(catRow).join('')}<div class="dt-sec dt-fast" style="margin-top:18px"><span>Going faster</span><span>−15 min</span></div>${fast.map(catRow).join('')}<div class="dt-sec" style="margin-top:18px"><span>On time</span><span></span></div><div style="font-size:13px;font-weight:700;padding:6px 0">${even.map(c=>c[0]+' · '+(c[3]?fm(c[3]):c[1])).join('&nbsp;&nbsp;&nbsp;')}</div>`;
 const tabs=`<div class="dt-tabs">${[['cat','By category'],['scene','By scene'],['type','By shot type']].map(t=>`<span class="${t[0]===(tab||'cat')?'on':''}">${t[1]}</span>`).join('')}</div>`;
 const scope=tab==='type'?'All days':'Day 4 · today';
 return `<div class="dt-wrap"><h1>Pace</h1>
<div class="dt-bar"><span class="dt-seg">${['Day 4 · today','All days'].map(x=>`<span class="${x===scope?'on':''}">${x}</span>`).join('')}</span></div>
<div class="dt-head">${tab==='type'?`<h2>Days 1–4 · 44 shots</h2><span><span class="dt-k">Takes per setup · avg.</span><span class="dt-v">4.6</span><span class="dt-sub">est. 3</span></span><span><span class="dt-k">Days on time</span><span class="dt-v">1 of 4</span></span>`:`<h2>Day 4 · so far</h2><span class="dt-behind">15 min behind at 12:40 PM</span><span><span class="dt-k">Eating time</span><span class="dt-v">+30 min</span></span><span><span class="dt-k">Going faster</span><span class="dt-v">−15 min</span></span>`}</div>
<div class="dt-grid" style="grid-template-columns:minmax(0,1fr) 360px"><div style="background:#fff;border:1.5px solid #111;padding:0 14px 14px">${tabs}${tab==='type'||tab==='scene'?'':`<div class="dt-key" style="padding:8px 0 2px"><span><i style="border:1.5px solid #111;box-sizing:border-box;background:#fff"></i>est.</span><span><i style="background:#bd5103"></i>Actual, slower</span><span><i style="background:#1d6b2a"></i>Actual, faster</span></div>`}${body}</div>
<div><div class="dt-card"><h3>Apply to Timing<span style="font-size:10.5px">Days 1–4 · 38 setups</span></h3><div class="dt-b">
${[['Takes per setup','3','4.6 average'],['Reset between takes','2 min','1 min 40 sec average'],['Lighting adjustment · Minimal','7.5 min','10 min average'],['Block &amp; Rehearse · Moderate','20 min','16 min average']].map(a=>`<div class="dt-app"><div class="h">${a[0]}</div><div class="v"><span>est. ${a[1]} → <b>${a[2]}</b></span><button class="dt-btn bk">Apply</button></div></div>`).join('')}
</div></div></div></div></div>`}};
window.DT_ICON_SVG=(dark)=>`<svg viewBox="0 0 100 100" style="--ink:${dark?'#f3e7d2':'#111'};--pap:${dark?'#111':'#f3e7d2'};--acc:#bd5103">${window.DT_ICON}</svg>`;
})();
