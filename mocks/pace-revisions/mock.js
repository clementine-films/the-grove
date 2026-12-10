(()=>{
// ===== shared CSS (new classes prefixed pr- = Pace Record, rv- = Revisions)
const css=`
.pr-wrap{max-width:1280px;margin:0 auto;padding:24px;display:grid;grid-template-columns:280px minmax(0,1fr);gap:24px;align-items:start;color:#111}
.pr-list{background:#fff;border:1px solid #ddd6c9}
.pr-list .ctl{padding:12px 14px;display:flex;flex-direction:column;gap:8px;border-bottom:1px solid #ddd6c9}
.pr-list .ctl label{font:900 10.5px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase}
.pr-row{display:block;width:100%;text-align:left;background:#fff;border:0;border-top:1px solid #ddd6c9;border-left:4px solid transparent;padding:10px 14px;color:#111;font:13px Lato,sans-serif}
.pr-row:first-of-type{border-top:0}
.pr-row.on{background:#f6ece3;border-left-color:#bd5103}
.pr-row b{display:block;font-weight:900;font-size:13.5px}.pr-row span{font-size:12px;display:block}
.pr-row .pr-d{font-weight:900;font-size:12px;margin-top:3px}
.pr-rec{background:#fff;border:1px solid #ddd6c9;padding:22px 26px;min-width:0}
.pr-rec h2{font:600 32px/1.1 "EB Garamond",serif;margin:0}
.pr-top{display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;margin-bottom:6px}
.pr-meta{font-size:13px;font-weight:700;margin-bottom:16px}
.pr-crew{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));border:1.5px solid #111;margin-bottom:18px}
.pr-crew div{padding:8px 12px;border-right:1px solid #e4ddd0;border-bottom:1px solid #e4ddd0}
.pr-crew i{display:block;font:900 10px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase;font-style:normal}
.pr-crew b{font-size:14px}.pr-crew a{font-weight:900}
.pr-days{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 18px}
.pr-day{border:1.5px solid #111;padding:6px 10px;font-size:12px;font-weight:700;min-width:98px}.pr-day b{display:block;font-size:13px}
.pr-day .s{font-weight:900}.pr-day.nt{border-style:dashed}
.pr-red{color:#b00012}.pr-grn{color:#1d6b2a}
.pr-box{background:#fff;border:1.5px solid #111;padding:0 14px 14px}
.pr-tabs{display:flex;border-bottom:1.5px solid #111;margin:0 -14px 4px;padding:0 14px}
.pr-tabs span{font:900 12.5px Lato,sans-serif;padding:9px 14px;color:#111;border:1.5px solid transparent;border-bottom:0;margin-bottom:-1.5px}
.pr-tabs span.on{background:#fff;border-color:#111;border-bottom:1.5px solid #fff;color:#bd5103}
.pr-key{display:flex;gap:16px;font-size:11.5px;font-weight:700;align-items:center;padding:8px 0 2px}.pr-key i{display:inline-block;width:18px;height:9px;margin-right:5px;vertical-align:-1px}
.pr-key i.e{border:1.5px solid #111;box-sizing:border-box;background:#fff}.pr-key i.o{background:#bd5103}.pr-key i.f{background:#1d6b2a}
.pr-sec{font:900 11px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin:14px 0 2px;display:flex;justify-content:space-between}
.pr-cat{display:grid;grid-template-columns:210px minmax(0,1fr) 110px 86px;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid #e4ddd0}
.pr-cat .l b{font-size:13.5px;display:block}.pr-cat .l span{font-size:11.5px;display:block}.pr-cat .n{font-size:12px;text-align:right;font-weight:700;white-space:nowrap}.pr-cat .df{font-weight:900;font-size:14px;text-align:right;white-space:nowrap}
.pr-bar{position:relative;height:22px}.pr-bar .e{position:absolute;left:0;top:0;height:9px;border:1.5px solid #111;box-sizing:border-box;background:#fff}.pr-bar .a{position:absolute;left:0;top:12px;height:10px}.pr-bar .a.o{background:#bd5103}.pr-bar .a.f{background:#1d6b2a}
.pr-t{width:100%;border-collapse:collapse;font-size:12.5px;background:#fff}
.pr-t th{background:#3c4650;color:#fff;font:900 10.5px Lato,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-align:left;padding:8px 9px;vertical-align:bottom}
#gHome .pr-t th.r,.pr-t th.r,.pr-t td.r{text-align:right}
.pr-t td{padding:6px 9px;border-bottom:1px solid #e4ddd0;vertical-align:top}
.pr-t td b{font-size:13.5px}
.pr-t tr.g td{background:#141414;color:#fff;font:900 11px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:7px 9px;cursor:pointer}.pr-t tr.g td:before{content:'▾ ';}.pr-t tr.g.cl td:before{content:'▸ '}
.pr-c{white-space:nowrap}.pr-c b{font-size:14px}.pr-c span{display:block;font-size:11px;font-weight:700}
.pr-c .d{font-weight:900;font-size:11.5px;display:inline;margin-left:4px}
.pr-t td.all{background:#fbf6ee}
.pr-who{display:inline-flex;align-items:center;gap:8px;background:#111;color:#fff;padding:5px 10px;font-weight:900;font-size:12.5px}
.pr-who a{color:#f3e7d2!important;font-weight:900}
.pr-use{border:1.5px solid #111;padding:12px 14px;margin-top:18px;display:flex;justify-content:space-between;align-items:center;gap:14px}
.pr-use b{font-size:13.5px}
.pr-cnt{font-size:12px;font-weight:700}
/* Revisions */
.rv-tabs{display:flex;border-bottom:1.5px solid #111;margin:4px 0 16px}
.rv-tabs span{font:900 13px Lato,sans-serif;padding:9px 16px;color:#111;border:1.5px solid transparent;border-bottom:0;margin-bottom:-1.5px;cursor:pointer}
.rv-tabs span.on{background:#fff;border-color:#111;border-bottom:1.5px solid #fff;color:#bd5103}
.rv-g{display:grid;grid-template-columns:270px minmax(0,1fr);gap:18px;align-items:start}
.rv-side{background:#fff;border:1.5px solid #111}
.rv-side .dsel{padding:10px 12px;border-bottom:1.5px solid #111;display:flex;flex-direction:column;gap:6px}
.rv-side .dsel label{font:900 10.5px Lato,sans-serif;letter-spacing:.08em;text-transform:uppercase}
.rv-side select{font:700 13px Lato,sans-serif;padding:6px 8px;border:1.5px solid #111;background:#fff;color:#111}
.rv-v{display:grid;grid-template-columns:14px minmax(0,1fr);gap:10px;padding:10px 12px;border-bottom:1px solid #e4ddd0;border-left:4px solid transparent;cursor:pointer;align-items:start}
.rv-v:last-child{border-bottom:0}
.rv-v.on{background:#f6ece3;border-left-color:#bd5103}
.rv-v .sw{width:14px;height:34px;border:1.5px solid #111;box-sizing:border-box}
.rv-v b{display:block;font-size:13.5px;font-weight:900}.rv-v span{display:block;font-size:12px}.rv-v span.rv-tag{display:inline-block;font-size:9.5px}
.rv-tag{display:inline-block;font:900 9.5px Lato,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:2px 6px;margin-top:4px;margin-right:4px}
.rv-tag.cur{background:#111;color:#fff}.rv-tag.as{border:1.5px solid #bd5103;color:#bd5103;padding:1px 5px}.rv-tag.add{background:#1d6b2a;color:#fff}.rv-tag.ns{background:#b00012;color:#fff}.rv-tag.om{border:1.5px solid #111;padding:1px 5px}
.rv-side .new{padding:10px 12px;border-top:1.5px solid #111}
.rv-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:11px 14px;border:1.5px solid #111;border-bottom:0}
.rv-head h2{font:600 24px/1.1 "EB Garamond",serif;margin:0}
.rv-head .sp{margin-left:auto;display:flex;gap:8px}
.rv-head .m{font-size:12.5px;font-weight:700}
.rv-t{width:100%;border-collapse:collapse;background:#fff;table-layout:fixed}
.rv-t th{background:#3c4650;color:#fff;font:900 10.5px Lato,sans-serif;letter-spacing:.05em;text-transform:uppercase;text-align:left;padding:7px 6px;vertical-align:bottom}
.rv-t td{white-space:normal;padding:7px 6px;border-bottom:1px solid #e4ddd0;font-size:12px;vertical-align:top;overflow-wrap:anywhere}
.rv-t td.r,.rv-t th.r{text-align:right}
.rv-t tr.sc td{background:#141414;color:#fff;font-weight:700;padding:7px 8px}
.rv-t td.ch{font-weight:900}
.rv-t td.ch s{display:block;font-weight:400;font-size:11px;text-decoration:line-through}
.rv-t td.ast{font:900 16px Lato,sans-serif;text-align:center;color:#111}
.rv-t tr.gone td{background:#fbe9ea}.rv-t tr.gone td.nm,.rv-t tr.gone td.ac{text-decoration:line-through}
.rv-t tr.added td{background:#eef6ec}
.rv-t input,.rv-t select{font:12px Lato,sans-serif;padding:4px 5px;border:1px solid #111;background:#fff;width:100%;box-sizing:border-box;color:#111}
.rv-t td.ed{background:#fff}.rv-t input.chg{border:2px solid #bd5103;font-weight:900}
.rv-chip{display:inline-block;border:1.5px solid #111;font:900 10px Lato,sans-serif;padding:0 5px;margin:0 3px 3px 0;white-space:nowrap}
.rv-lt{display:inline-flex;align-items:center;gap:4px;font-weight:900;color:#bd5103;white-space:nowrap}
.rv-lt i{font-style:normal;color:#111;font-weight:700}
.rv-band{height:10px;border:1.5px solid #111;border-bottom:0}
.rv-cmp{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:11px 14px;border:1.5px solid #111;border-bottom:0;background:#fff}
.rv-cmp h2{font:600 24px/1.1 "EB Garamond",serif;margin:0 8px 0 0}
.rv-cmp select{font:700 13px Lato,sans-serif;padding:6px 8px;border:1.5px solid #111;background:#fff}
.rv-dot{display:inline-block;width:11px;height:11px;border:1.5px solid #111;vertical-align:-1px;margin-right:6px}
.rv-empty{background:#fff;border:1.5px solid #111;padding:18px;font-size:14px}
.rv-pick{display:flex;gap:10px;align-items:center}
.rv-menu{position:absolute;background:#fff;border:1.5px solid #111;box-shadow:0 8px 22px rgba(0,0,0,.18);z-index:5;min-width:250px;font-size:12.5px}
.rv-menu div{padding:8px 12px;font-weight:700;border-bottom:1px solid #eee}
.rv-as td{background:#fbf6ee!important;padding:8px 10px!important}
.rv-as .lab{font:900 12px Lato,sans-serif;margin-right:12px;white-space:nowrap}
.rv-as label{display:inline-flex;align-items:center;gap:6px;margin-right:14px;font:700 12px Lato,sans-serif}
.rv-as select{font:700 12.5px Lato,sans-serif;padding:4px 6px;border:1.5px solid #111;background:#fff;color:#111}
.rv-as select.chg{border-color:#bd5103;box-shadow:inset 0 0 0 1px #bd5103}
.rv-as .st{font-weight:900;color:#bd5103}
`;
if(!document.getElementById('mkcss')){const s=document.createElement('style');s.id='mkcss';s.textContent=css;document.head.appendChild(s)}

const REV={White:'#ffffff',Blue:'#a8c8f5',Pink:'#f6c1d5',Yellow:'#fbe58b',Green:'#bfe3ad',Goldenrod:'#e6b64a'};
const d=(m)=>{const a=Math.abs(m);const h=Math.floor(a/60),mm=Math.round(a%60);return h?`${h} hr${mm?' '+mm+' min':''}`:`${mm} min`};
const pct=(a,e)=>{const p=Math.round((a-e)/e*100);return p===0?'<span class="d">on est.</span>':`<span class="d ${p>0?'pr-red':'pr-grn'}">${p>0?'+':'−'}${Math.abs(p)}%</span>`};

// ===================== PACE RECORD
const PRODS=[
 {k:'oh',t:'Orchard Hours',sub:'NYU · Grad short · Sample',when:'Dec 7–11, 2026',days:'4 of 5 days tracked',avg:+6,
  crew:[['Director','Max Reyes'],['Producers','Arsh · Nell Park'],['1st AD','Leo Marsh'],['DP','Priya Kaur'],['1st AC','Dev Shah'],['Sound Mixer','Omar Haddad'],['Script Supervisor','Ruth Okafor']],
  dl:[['Day 1','Mon, Dec 7','+34 min',1],['Day 2','Tue, Dec 8','+12 min',1],['Day 3','Wed, Dec 9','−18 min',0],['Day 4','Thu, Dec 10','−4 min',0],['Day 5','Fri, Dec 11','not tracked',2]]},
 {k:'ss',t:'Salt Season',sub:'Short · 4 days',when:'Oct 15–18, 2026',days:'4 of 4 days tracked',avg:+22,
  crew:[['Director','Hana Ito'],['Producers','Arsh'],['1st AD','Sam Velez'],['DP','Priya Kaur'],['1st AC','Dev Shah'],['Sound Mixer','June Ade']]},
 {k:'nf',t:'The Night Ferry',sub:'Short · 3 days',when:'Mar 6–8, 2026',days:'3 of 3 days tracked',avg:+41,
  crew:[['Director','Cole Byrne'],['Producers','Arsh · Tomas Lind'],['1st AD','Leo Marsh'],['DP','Abe Mora'],['1st AC','Rin Sato'],['Sound Mixer','Omar Haddad']]}];
// per-unit averages: [actual, est] in minutes (takes: per shot)
const ROWS=[
 ['g','Setups'],
 ['Crew call to first shot','per day',[[52,45],[58,45],[61,45]]],
 ['Blocking','per shot',[[18,20],[22,20],[27,20]]],
 ['Lighting · first setup, full','per scene',[[51,45],[49,45],[63,45]]],
 ['Lighting · first setup, minimal','per scene',[[27,30],[33,30],null]],
 ['Lighting · later setups','per setup',[[14,15],[19,15],[21,15]]],
 ['Rig changes · Sticks to Dolly','per change',[[22,15],null,[26,15]]],
 ['Rig changes · Sticks to Handheld','per change',[[6,5],[8,5],[9,5]]],
 ['Rehearsal','per shot',[[12,20],[16,20],[24,20]]],
 ['g','Rolling'],
 ['Takes','per shot, vs planned',[[5.0,5],[5.6,5],[6.4,5]],1],
 ['Reset between takes','per take',[[3.9,1],[2.2,1],[2.6,1]],2],
 ['g','The day'],
 ['Meal','per day',[[46,45],[52,45],[48,45]]],
 ['Company move','per move',[[38,30],[44,30],null]],
 ['Camera wrap vs planned','per day',[[6,0],[22,0],[41,0]],3]];
const fmtC=(c,kind)=>{if(!c)return '<span style="font-size:12px;font-weight:700">—</span>';const [a,e]=c;
 if(kind===1)return `<b>${a.toFixed(1)}</b> takes ${pct(a,e)}<span>planned ${e.toFixed(1)}</span>`;
 if(kind===2)return `<b>${Math.floor(a)} min${a%1?' '+Math.round(a%1*60)+' sec':''}</b> ${pct(a,e)}<span>est. ${e} min</span>`;
 if(kind===3)return `<b class="${a>0?'pr-red':'pr-grn'}">${a>0?'+':'−'}${d(a)}</b><span>average</span>`;
 return `<b>${d(a)}</b> ${pct(a,e)}<span>est. ${d(e)}</span>`};
const avgC=(cs,kind)=>{const L=cs.filter(Boolean);if(!L.length)return null;const a=L.reduce((s,c)=>s+c[0],0)/L.length,e=L.reduce((s,c)=>s+c[1],0)/L.length;return [kind===1||kind===2?Math.round(a*10)/10:Math.round(a),e]};

function prList(on,who){
 const L=PRODS.filter(p=>!who||p.crew.some(c=>c[1].includes(who)));
 return `<aside class="pr-list"><div class="ctl"><label>Key crew</label><select style="font:700 13px Lato,sans-serif;padding:6px 8px;border:1.5px solid #111;background:#fff"><option>${who?esc2(who)+(who==='Priya Kaur'?' · DP':''):'Anyone'}</option></select></div>
  <button class="pr-row ${on==='all'?'on':''}"><b>All productions</b><span>${who?L.length+' with '+who.split(' ')[0]:'3 productions · 11 days tracked'}</span></button>
  ${L.map(p=>`<button class="pr-row ${on===p.k?'on':''}"><b>${p.t}</b><span>${p.when} · ${p.days}</span><span class="pr-d ${p.avg>0?'pr-red':'pr-grn'}">Camera wrap ${p.avg>0?'+':'−'}${d(p.avg)} on average</span></button>`).join('')}</aside>`}
const esc2=s=>s;
function prAll(who){
 const P=who?PRODS.filter(p=>p.crew.some(c=>c[1].includes(who))):PRODS;
 const idx=P.map(p=>PRODS.indexOf(p));
 const head=`<tr><th style="width:230px"></th>${P.map(p=>`<th class="r">${p.t}<div style="font-weight:700;text-transform:none;letter-spacing:0">${p.when.split(',')[0]}</div></th>`).join('')}<th class="r">${who?'With '+who.split(' ')[0]:'All'} · average</th></tr>`;
 let hid=false;const body=ROWS.map(r=>{if(r[0]==='g'){hid=r[1]==='The day'&&!who;return `<tr class="g${hid?' cl':''}"><td colspan="${P.length+2}">${r[1]}${hid?' <span style="text-transform:none;letter-spacing:0;font-weight:700">· meal, company moves, camera wrap</span>':''}</td></tr>`}if(hid)return '';
   const cs=idx.map(i=>r[2][i]);const av=avgC(cs,r[3]);
   return `<tr><td><b>${r[0]}</b><div style="font-size:11.5px">${r[1]}</div></td>${cs.map(c=>`<td class="r pr-c">${fmtC(c,r[3])}</td>`).join('')}<td class="r pr-c all">${av?fmtC(av,r[3]).replace('<span>est.','<span>est.'):'—'}</td></tr>`}).join('');
 return `<div class="pr-top"><h2>${who?'With '+who:'All productions'}</h2>${who?'<span class="pr-who">DP on 2 productions <a>×</a></span>':''}</div>
  <div class="pr-meta">${who?'Salt Season · Orchard Hours':'3 productions · 11 days tracked · 214 shots'}</div>
  <div style="overflow-x:auto"><table class="pr-t">${head}${body}</table></div>
  <div class="pr-use"><div><b>Start a new production's Timing from these averages</b><div style="font-size:12.5px;margin-top:2px">Only averages from 3 or more of a kind.</div></div><button class="gh-btn">Choose a production…</button></div>`}
function prOne(k){const p=PRODS.find(x=>x.k===k);
 const cats=[['Eating time','+1 hr 8 min',1,[['Resets','14 shots',58,22],['Lighting · first setups','6 scenes, full and minimal',236,225],['Rig changes','4 · Sticks to Dolly, Handheld',57,40],['Crew call to first shot','4 days',208,180]]],
   ['Going faster','−52 min',0,[['Rehearsal','19 shots',228,380],['Blocking','19 shots',342,380]]]];
 const mx=380;
 const catHTML=cats.map(([g,t,o,L])=>`<div class="pr-sec"><span class="${o?'pr-red':'pr-grn'}">${g}</span><span class="${o?'pr-red':'pr-grn'}">${t}</span></div>`+L.map(([n,s,a,e])=>{const df=a-e;return `<div class="pr-cat"><div class="l"><b>${n}</b><span>${s}</span></div><div class="pr-bar"><span class="e" style="width:${e/mx*100}%"></span><span class="a ${df>0?'o':'f'}" style="width:${a/mx*100}%"></span></div><div class="n">${d(a)}<br>est. ${d(e)}</div><div class="df ${df>0?'pr-red':'pr-grn'}">${df>0?'+':'−'}${d(df)}</div></div>`}).join('')).join('');
 return `<div class="pr-top"><h2>${p.t}</h2><span class="gh-nyu">NYU</span></div>
  <div class="pr-meta">${p.sub.replace(' · Sample','')} · ${p.when} · ${p.days}</div>
  <div class="pr-crew">${p.crew.map(([r,n])=>`<div><i>${r}</i><b>${n}</b></div>`).join('')}</div>
  <div class="pr-days">${p.dl.map(([a,b,c,s])=>`<div class="pr-day ${s===2?'nt':''}"><b>${a}</b>${b}<div class="s ${s===1?'pr-red':s===0?'pr-grn':''}">${c}</div></div>`).join('')}</div>
  <div class="pr-box"><div class="pr-tabs"><span class="on">By category</span><span>By shot type</span><span>Rig changes</span><span>Day notes</span></div>
  <div class="pr-key"><span><i class="e"></i>est.</span><span><i class="o"></i>Actual, slower</span><span><i class="f"></i>Actual, faster</span></div>${catHTML}</div>`}
function prEmpty(){return `<div class="pr-wrap" style="grid-template-columns:1fr;max-width:900px"><div class="gh-empty" style="text-align:left">No tracked days yet. Each production's Pace comes here as its days are tracked on the Day Tracker.</div></div>`}
window.PR={
 tabs(){const nav=document.querySelector('#gHome .gh-tabs');if(!nav)return;nav.querySelectorAll('.mkpr').forEach(x=>x.remove());const b=document.createElement('button');b.className='mkpr on';b.textContent='Pace Record';nav.appendChild(b);nav.querySelectorAll('button').forEach(x=>{if(x!==b)x.classList.remove('on')})},
 page(v,who){const body=document.querySelector('#ghBody');const conf=`<div class="gh-conf"><b>CONFIDENTIAL</b>Only you can see your Pace Record.</div>`;
  if(v==='empty'){body.innerHTML=conf+prEmpty();return}
  body.innerHTML=conf+`<div class="pr-wrap">${prList(v,who)}<section class="pr-rec">${v==='all'?prAll(who):prOne(v)}</section></div>`}};

// ===================== REVISIONS (Shot List page → Revisions tab)
const SH=[ // master Day 4 (sample)
 {n:'6A',ty:'Wide',ln:'35mm',rg:'Sticks',mv:'Static',lt:'A · Full',ac:'June on her childhood bed, the sale papers spread around her.',ca:['1 JUNE'],tk:''},
 {n:'6B',ty:'MCU',ln:'50mm',rg:'Sticks',mv:'Push In',lt:'A · Full',ac:'June reads to the last page.',ca:['1 JUNE'],tk:''},
 {n:'6C',ty:'Insert',ln:'85mm',rg:'Sticks',mv:'Static',lt:'A · Full',ac:'The last page: a line waiting for her signature.',ca:['1 JUNE'],tk:''},
 {n:'14A',ty:'Wide, Two Shot',ln:'35mm',rg:'Sticks',mv:'Static',lt:'B · Minimal',ac:'Walt comes out onto the porch. June is on the steps.',ca:['1 JUNE','2 WALT'],tk:''},
 {n:'14B',ty:'MCU, OTS',ln:'50mm',rg:'Sticks',mv:'Static',lt:'B · Minimal',ac:'Walt, over June: he holds out the orchard ledger.',ca:['1 JUNE','2 WALT'],tk:''},
 {n:'14C',ty:'MCU, OTS',ln:'50mm',rg:'Sticks',mv:'Static',lt:'C · Minimal',ac:'June takes the ledger; reverse.',ca:['1 JUNE','2 WALT'],tk:'6'},
 {n:'14D',ty:'Insert',ln:'85mm',rg:'Sticks',mv:'Static',lt:'C · Minimal',ac:'The ledger changes hands.',ca:['1 JUNE','2 WALT'],tk:''},
 {n:'14E',ty:'CU',ln:'85mm',rg:'Handheld',mv:'Handheld Float',lt:'C · Minimal',ac:'June opens the ledger alone.',ca:['1 JUNE'],tk:''}];
const clone=()=>SH.map(x=>Object.assign({},x));
// versions for Day 4 — each lists changes against the version before it
const V={
 master:{nm:'Shot List',col:'White',when:'Master',rows:clone(),ch:{}},
 blue:{nm:'Blue Rev.',col:'Blue',when:'Before the shoot · Dec 8',by:'Leo Marsh · 1st AD',ch:{'14B':{ln:'50mm'},'14D':{rg:'Sticks',mv:'Static'}},rows:(()=>{const r=clone();r[4].ln='40mm';r[6].rg='Slider';r[6].mv='Push In';return r})()},
 pink:{nm:'Pink Rev.',col:'Pink',when:'Before the shoot · Dec 9',by:'Arsh · Producer',cur:1,ch:{'14C':{tk:'6'},'14E':{rg:'Handheld',mv:'Handheld Float'}},rows:(()=>{const r=clone();r[4].ln='40mm';r[6].rg='Slider';r[6].mv='Push In';r[5].tk='5';r[7].rg='Sticks';r[7].mv='Static';return r})()},
 asshot:{nm:'As shot',col:'Yellow',when:'Thu, Dec 10',as:1,
   ch:{'6A':{lt:'A · Full'},'14A':{rg:'Sticks'},'14C':{ty:'MCU, OTS'}},
   rows:(()=>{const r=clone();r[4].ln='40mm';r[6].rg='Slider';r[6].mv='Push In';r[5].tk='5';r[7].rg='Sticks';r[7].mv='Static';
     r[0].lt='A · Minimal';r[3].rg='Handheld';r[5].ty='CU';r[2].ns=1;
     r.push({n:'14F',ty:'Wide',ln:'35mm',rg:'Sticks',mv:'Static',lt:'C · Minimal',ac:'The porch light clicks off behind them.',ca:['1 JUNE','2 WALT'],tk:'',add:1});return r})()}};
const ORDER=['master','blue','pink','asshot'];
const COLS=[['n','Shot','58px'],['ty','Type','100px'],['ln','Lens','60px'],['rg','Rig','82px'],['mv','Movement','104px'],['lt','Light','92px'],['ac','Action on screen',''],['ca','Cast','120px'],['tk','Takes','52px','r']];
function cell(x,k,ch,edit){const v=x[k];
 if(edit&&k!=='n'&&k!=='ca'){const c=ch&&ch[k]!=null?' class="chg"':'';if(k==='ac')return `<td class="ed"><input${c} value="${v}"></td>`;return `<td class="ed ${k==='tk'?'r':''}"><input${c} value="${v}" ${k==='tk'?'style="text-align:right"':''}></td>`}
 if(k==='ca')return `<td>${v.map(c=>`<span class="rv-chip">${c}</span>`).join('')}</td>`;
 if(k==='lt'){const [l,kd]=v.split(' · ');const inner=`<span class="rv-lt">${l} <i>${kd}</i></span>`;return ch&&ch[k]!=null?`<td class="ch">${inner}<s>${ch[k].split(' · ')[1]}</s></td>`:`<td>${inner}</td>`}
 const cls=[k==='tk'?'r':'',k==='n'?'nm':'',k==='ac'?'ac':''].join(' ');
 if(ch&&ch[k]!=null)return `<td class="ch ${cls}">${v||'—'}<s>${ch[k]||'—'}</s></td>`;
 return `<td class="${cls}">${k==='n'?'<b>'+v+'</b>':v}</td>`}
function table(key,edit){const ver=V[key];const L=ver.rows;
 const head=`<tr>${COLS.map(c=>`<th class="${c[3]||''}" ${c[2]?`style="width:${c[2]}"`:''}>${c[1]}</th>`).join('')}<th style="width:22px"></th></tr>`;
 const sc=(n,t)=>`<tr class="sc"><td colspan="${COLS.length+1}">${t}</td></tr>`;
 let body='';let cur='';
 for(const x of L){const s=x.n.replace(/[A-Z]+$/,'');if(s!==cur){cur=s;body+=sc(s,s==='6'?"Sc 6 · FARMHOUSE – JUNE'S ROOM · INT · NIGHT · 4/8 pg":'Sc 14 · FARMHOUSE – PORCH · INT · NIGHT · 1 pg')}
  const ch=ver.ch[x.n];const mark=ch||x.add||x.ns;
  const tag=x.add?'<span class="rv-tag add">Added</span>':x.ns?'<span class="rv-tag ns">Not shot</span>':'';
  body+=`<tr class="${x.add?'added':''} ${x.ns?'gone':''}">${COLS.map(c=>{let h=cell(x,c[0],ch,edit&&!x.ns);if(c[0]==='ac'&&tag)h=h.replace(/<\/td>$/,`<div>${tag}</div></td>`);return h}).join('')}<td class="ast">${mark?'*':''}</td></tr>`}
 if(edit)body+=`<tr><td colspan="${COLS.length+1}" style="padding:9px 8px"><button class="btn">+ Shot in this revision</button></td></tr>`;
 return `<table class="rv-t">${head}${body}</table>`}
function side(on,opts){opts=opts||{};
 const vs=ORDER.map(k=>{const v=V[k];return `<div class="rv-v ${on===k?'on':''}"><span class="sw" style="background:${REV[v.col]}"></span><div><b>${v.nm}</b><span>${v.when}</span>${v.by?`<span>${v.by}</span>`:''}${v.cur?'<span class="rv-tag cur">Current for Day 4</span>':''}${v.as?'<span class="rv-tag as">As shot</span>':''}</div></div>`}).join('');
 return `<aside class="rv-side"><div class="dsel"><label>Day</label><select><option>Day 4 · Thu, Dec 10 · 4 versions</option></select></div>${vs}<div class="new"><button class="btn or" style="width:100%">+ Revise Day 4</button></div></aside>`}
const tabs=on=>`<div class="ph1"><h1>Shot List</h1></div><div class="rv-tabs"><span class="${on==='sl'?'on':''}">Shot List</span><span class="${on==='rv'?'on':''}">Revisions</span></div>`;
function vhead(key,edit){const v=V[key];
 const btns=v.as?`<button class="btn">Compare</button><button class="btn">Print</button>`:
   key==='master'?`<button class="btn">Compare</button><button class="btn">Print</button>`:
   `${v.cur?'':'<button class="btn bk" style="background:#111;color:#fff;border-color:#111">Make current for Day 4</button>'}<button class="btn">Compare</button><button class="btn">Print</button><button class="btn">⋯</button>`;
 return `<div class="rv-band" style="background:${REV[v.col]}"></div><div class="rv-head" style="background:#fff"><h2>Day 4 · ${v.nm}</h2>${v.cur?'<span class="rv-tag cur" style="margin:0">Current for Day 4</span>':''}${v.as?'<span class="rv-tag as" style="margin:0">As shot</span>':''}<span class="m">${v.when}${v.by?' · '+v.by:''}</span><span class="sp">${btns}</span></div>`}
function compare(){const A=V.pink,B=V.asshot;
 const diffs=[['6A','Light','A · Full','A · Minimal'],['6C','','Planned','Not shot · Owed'],['14A','Rig','Sticks','Handheld'],['14C','Type','MCU, OTS','CU'],['14F','','—','Added · The porch light clicks off behind them.']];
 return `<div class="rv-cmp"><h2>Compare</h2><span class="rv-pick"><span class="rv-dot" style="background:${REV.Pink}"></span><select><option>Pink Rev. · Dec 9</option></select></span><b>with</b><span class="rv-pick"><span class="rv-dot" style="background:${REV.Yellow}"></span><select><option>As shot · Dec 10</option></select></span><span style="margin-left:auto;font-size:12.5px;font-weight:900">5 changes</span><button class="btn">Print</button></div>
 <table class="rv-t"><tr><th style="width:70px">Shot</th><th style="width:120px">Changed</th><th><span class="rv-dot" style="background:${REV.Pink}"></span>Pink Rev.</th><th><span class="rv-dot" style="background:${REV.Yellow}"></span>As shot</th></tr>
 <tr class="sc"><td colspan="4">Sc 6 · FARMHOUSE – JUNE'S ROOM · INT · NIGHT</td></tr>
 ${diffs.slice(0,2).map(r=>row(r)).join('')}<tr class="sc"><td colspan="4">Sc 14 · FARMHOUSE – PORCH · INT · NIGHT</td></tr>${diffs.slice(2).map(r=>row(r)).join('')}</table>`;
 function row([s,w,a,b]){return `<tr class="${/Added/.test(b)?'added':/Not shot/.test(b)?'gone':''}"><td><b>${s}</b></td><td>${w}</td><td>${a}</td><td style="font-weight:900">${b}</td></tr>`}}
window.RV={
 page(mode){const main=document.querySelector('#main');
  if(mode==='blank'){main.innerHTML=`<div style="padding:0 0 40px">${tabs('rv')}<div class="rv-empty">Revisions start once shots are on a shooting day.</div></div>`;return}
  let right='';
  if(mode==='asshot')right=vhead('asshot')+table('asshot');
  else if(mode==='pink')right=vhead('pink')+table('pink');
  else if(mode==='edit')right=vhead('pink',1)+table('pink',1);
  else if(mode==='compare')right=compare();
  else if(mode==='master')right=vhead('master')+table('master');
  const on=mode==='edit'?'pink':mode==='compare'?'asshot':mode;
  main.innerHTML=`<div style="padding:0 0 40px">${tabs('rv')}<div class="rv-g">${side(on)}<section style="min-width:0">${right}</section></div></div>`},
 // As shot row on a past day of the Day Tracker (injected under the done shots)
 asShot(){const rows=[...document.querySelectorAll('.lv-t tbody tr')];const span=(rows[0]&&rows[0].children.length)||8;
  const opt=(L,v)=>L.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('');
  const mk=(nm,ty,rg,lt,c)=>`<tr class="rv-as"><td colspan="99"><span class="lab">As shot</span>
   <label>Type<select class="${c.ty?'chg':''}">${opt(['Wide','MCU','CU','Insert','Wide, Two Shot','MCU, OTS'],ty)}</select></label>
   <label>Rig<select class="${c.rg?'chg':''}">${opt(['Sticks','Handheld','Dolly','Slider'],rg)}</select></label>
   <label>Lighting<select class="${c.lt?'chg':''}">${opt(['Full','Minimal','Natural'],lt)}</select></label>
   ${Object.keys(c).length?'<span class="st">* In Revisions · Day 4 · As shot</span>':''}</td></tr>`;
  const find=n=>rows.find(r=>{const s=r.querySelector('.lv-sh');return s&&s.textContent.trim().startsWith(n)});
  const add=(n,h)=>{const r=find(n);if(!r)return;let t=r;while(t.nextElementSibling&&t.nextElementSibling.classList.contains('lv-ntr'))t=t.nextElementSibling;t.insertAdjacentHTML('afterend',h)};
  add('6A',mk('6A','Wide','Sticks','Minimal',{lt:1}));add('6B',mk('6B','MCU','Sticks','Full',{}));
}
};
})();
