/* The Grove · the prints in one look: Chain Of Title, Set Needs, Contact List, Scene Breakdown;
   To Do, Returns, Post Milestones, Editor Hand-Off (approved Dec 21, 10:03 PM; design/print-group2);
   Festival Plan, Screening Plan, Delivery Requirements (approved Dec 22, 1:05 AM; design/print-group4);
   the plain lists (Document Index, Drive Log, Submissions Log and the others) and the Decision Brief (approved Dec 22,
   3:50 AM; design/print-group6). Prints that keep their own layout take this header and footer through GroveHouse.wrap.
   Approved by Arsh Dhillon Dec 21, 2026 (8:09 PM); the mock design/print-four is the spec.
   White header with one line under it, half-inch margins, black and cream until a theme color is applied for the
   production's sheets (then the color takes over), one small line on later pages, and the footer. The Clementine Films tag
   in these prints' footer has its own switch and starts off (wm.markH); every other print keeps wm.mark.
   A tool hands over its data; GroveHouse.sec(doc) returns a <section> GrovePrint lays out through GroveHouse.lay, so a
   preview, a package, the Wrap Book and Delivery Paper all get the same pages.
     doc {run, foot, soft, land (a sideways page), b:[{k:'bar'|'sub'|'ch'|'row'|'end'|'page'|'', h}], fill(page)}
   Kinds: bar = a section, sub = a group, ch = column heads. They come along onto the next page ("Continued") and never sit
   alone at the foot of one. */
(function(){
  'use strict';
  const e=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const T=s=>String(s==null?'':s).replace(/\s+/g,' ').trim();
  const cap=s=>String(s||'').replace(/(^|[\s(/–-])([a-zà-ÿ])/g,(m,a,b)=>a+b.toUpperCase());
  // title case as Arsh Dhillon writes it: small words stay lowercase, words with their own capitals are left alone
  const SMALL=/^(a|an|and|as|at|but|by|for|from|if|in|nor|of|on|or|the|to|vs|with)$/;
  const ttl=s=>T(s).split(' ').map((w,i)=>i&&SMALL.test(w.toLowerCase())&&(w===w.toLowerCase()||w===w[0].toUpperCase()+w.slice(1).toLowerCase())?w.toLowerCase():cap(w)).join(' ');
  // set names and statuses typed in capitals read in Title Case; words with their own capitals are left alone
  const tc=s=>{s=String(s||'');return s===s.toUpperCase()?cap(s.toLowerCase()):cap(s)};
  const D0=s=>/^\d{4}-\d\d-\d\d/.test(s||'')?new Date(String(s).slice(0,10)+'T12:00'):null;
  const fd=(s,o)=>{const d=D0(s);return d?d.toLocaleDateString('en-US',o):''};
  const md=s=>fd(s,{month:'short',day:'numeric'}),wd=s=>fd(s,{weekday:'short',month:'short',day:'numeric'}),dy=s=>fd(s,{month:'short',day:'numeric',year:'numeric'});
  const nowD=()=>new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
  const film=()=>(typeof PROD!=='undefined'&&PROD&&PROD.title)||'Untitled';
  const wm=()=>{try{return wmCfgB()}catch(x){return {}}};
  // black and cream until a color is picked for the production's sheets
  function theme(){try{const h=GroveShell.handle(),r=h&&h.get('cslay'),d=r&&r.d;if(d&&/^#[0-9a-f]{6}$/i.test(d.theme||'')&&(d.themeOn||d.theme.toLowerCase()!=='#bd5103'))return d.theme.toLowerCase()}catch(x){}return '#111111'}

  // ---------- options kept on this computer: the credit tag, the watermarks, the signed papers
  const DEF={markH:false,conf:true,rDraft:true,rConf:false,rPap:true};
  const on=k=>{const v=wm()[k];return v==null?DEF[k]:!!v};
  function opt(k,v){const w=wm();w[k]=!!v;wmSave(w);render()}
  const LAB={markH:'Clementine Films Credit',conf:'Confidential Watermark',rDraft:'Draft Watermark',rConf:'Confidential Watermark',rPap:'Signed Papers Behind It'};
  const ck=k=>`<label class="gp-bw"><input type="checkbox" ${on(k)?'checked':''} onchange="GroveHouse.opt('${k}',this.checked)"> ${LAB[k]}</label>`;
  const toggles=ks=>`<label class="gp-bw"><input type="checkbox" ${wm().bw?'checked':''} onchange="GrovePrint.setBW(this.checked)"> Black &amp; White</label>`+(ks||['markH']).map(ck).join('');

  // ---------- the person's own vendor list (their account only): address, phone and email for the lists that need them
  let DIR=null;
  const cur=a=>{if(!Array.isArray(a))return T(a);const x=a.find(y=>y&&y.cur)||a[0];return x?T(x.v!=null?x.v:x):''};
  async function loadDir(){try{const c=window.CFAccount&&CFAccount.collection('grove');if(!c){DIR=DIR||{};return DIR}const q=await Promise.race([c.where('kind','==','pv').get(),new Promise((r,j)=>setTimeout(()=>j(new Error('slow')),4000))]);const M={};
      q.docs.forEach(d=>{const o=d.data();if(o.type!=='vendor')return;const n=T(o.company||o.contact);if(n)M[n.toLowerCase()]={n,type:T(o.vtype),contact:T(o.contact),phone:cur(o.phone),email:cur(o.email),addr:cur(o.address)}});DIR=M}catch(x){DIR=DIR||{}}return DIR}
  const vendor=n=>(DIR||{})[T(n).toLowerCase()]||null;

  // ---------- look: every class is prefixed so no screen style reaches a page
  const css=`.G{font-family:"EB Garamond",Garamond,serif;font-weight:600}
.hd{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;border-bottom:2px solid var(--t);padding-bottom:10px;margin-bottom:14px}
.hd h1{font:600 44px/1 "EB Garamond",serif;margin:0;letter-spacing:-.2px}.hd .s{font:italic 600 20px/1.2 "EB Garamond",serif;margin-top:5px}
.hd .r{text-align:right;font:700 13px/1.45 Lato,sans-serif;flex:none}.hd .r b{display:block;font:600 24px/1.15 "EB Garamond",serif}
.draft{color:#b00012;font:italic 600 38px/1 "EB Garamond",serif}
.run{display:flex;justify-content:space-between;font:700 11.5px Lato,sans-serif;border-bottom:1.5px solid var(--t);padding-bottom:6px;margin-bottom:12px}
.bar{background:var(--t);color:#fff;display:flex;justify-content:space-between;align-items:center;padding:4px 9px;font:600 18.5px/1.15 "EB Garamond",serif;margin-top:11px}.bar span{font:700 12px Lato,sans-serif}.pgc>.bar:first-child,.hd+.bar,.run+.bar{margin-top:0}
.sub{background:var(--t2);padding:4px 9px;font:900 12px/1.3 Lato,sans-serif;display:flex;justify-content:space-between;gap:12px}.sub span{font-weight:700}
.ch{background:var(--t1);font:700 11px/1.3 Lato,sans-serif;padding:4px 9px}.row{border-bottom:1px solid var(--ln);padding:6px 9px;align-items:start}.row small{display:block;font-size:11.5px}
.ch,.row{display:grid;gap:10px}
.facts{display:grid;grid-template-columns:118px 1fr 90px 1fr;border:1px solid #111;border-width:1px 0 0 1px;margin-bottom:14px}.facts>*{border:1px solid #111;border-width:0 1px 1px 0;padding:4px 9px}.facts dt{background:var(--t);color:#fff;border-bottom-color:var(--ln);font:700 11.5px/1.4 Lato,sans-serif}.facts dt:nth-last-of-type(-n+2){border-bottom-color:#111}.facts dd{margin:0;font-size:13px}.facts dd.big{font:600 18px/1.1 "EB Garamond",serif}
/* chain */
.soft .bar{background:var(--t2);color:#111;border-top:1.5px solid var(--t)}
.cg{grid-template-columns:36px 74px 142px 132px 116px 1fr;gap:8px}.cg .no{font:600 21px/1 "EB Garamond",serif}.row.cg{padding:3.5px 9px;font-size:12px}
.say{border:1px solid #111;padding:7px 11px;font:600 15.5px/1.3 "EB Garamond",serif}
.stamp{position:absolute;right:0;top:0;background:var(--t);color:#fff;padding:8px 16px;font:600 24px/1 "EB Garamond",serif}.papr{position:relative;height:914px}.papr img{display:block;max-width:100%;max-height:914px;margin:0 auto}.papr p{margin:0;padding-top:120px;text-align:center;font-size:15px;overflow-wrap:anywhere}.papr p b{display:block;font:600 26px/1.2 "EB Garamond",serif;margin-bottom:14px}
/* needs */
.ng{grid-template-columns:20px 38px 1fr 92px 150px;align-items:center}.row.ng{padding:4.5px 9px;font-size:13px}.ng .n{font-weight:700;font-size:14.5px}.ng .q{font:600 20px/1 "EB Garamond",serif;text-align:right}.bx{width:17px;height:17px;border:1.5px solid #111;display:block}
.back{border:1.5px solid #111;margin-top:10px}.back>b{display:block;padding:5px 9px;font:900 12px Lato,sans-serif;border-bottom:1.5px solid #111}.back .row{padding:4.5px 9px}.back .row:last-child{border:0}.bg2{grid-template-columns:20px 38px 1fr 252px;align-items:center}
/* contacts */
.lg{grid-template-columns:216px 160px 116px 1fr}.row.lg{padding:3.1px 9px;font-size:13px}.lg .k{font-weight:700}
/* breakdown */
.tl{display:flex;justify-content:space-between;align-items:baseline;gap:24px;margin-bottom:9px;font:600 21px/1.1 "EB Garamond",serif}.tl i{display:inline-block;width:13px;height:13px;margin-right:8px}.tl em{font-style:italic}
.sh{display:grid;grid-template-columns:auto minmax(0,1fr) 184px;gap:18px;align-items:center;border-bottom:2px solid var(--t);padding-bottom:12px;margin-bottom:12px}.sh .no{min-width:104px;height:88px;border:1.5px solid #111;padding:0 14px;display:grid;place-items:center;font:600 66px/1 "EB Garamond",serif}.sh h1{font:600 29px/1.05 "EB Garamond",serif;margin:0;text-wrap:balance}.sh h1.long{font-size:24px}.sh h1 span{display:inline-block;max-width:100%;overflow-wrap:anywhere}.sh .s{font:700 14px/1.4 Lato,sans-serif;margin-top:7px;display:flex;flex-wrap:wrap;gap:2px 24px}.sh .s span{white-space:nowrap}.sh .s i{font-style:normal;font-weight:400}
.f5{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;border:1px solid #111;margin-bottom:12px}.f5 div{padding:5px 9px;border-left:1px solid #111;font-size:13.5px;font-weight:700}.f5 div:first-child{border:0}.f5 span{display:block;font:700 11px Lato,sans-serif;font-weight:400}
.sh .ct{align-self:stretch;border-left:1px solid #111;padding-left:14px;font-size:13.5px}.sh .ct span{display:block;font-size:11px}.sh .ct b{display:block}.sh .ct.two{columns:2;column-gap:8px;font-size:12px}.sh .ct.two span{column-span:all}
/* typed by hand on the page */
.f5>div{min-width:0}.f5 p{margin:0;min-height:18px;font-weight:400;white-space:pre-wrap;overflow-wrap:anywhere}
.nyu p{margin:0;min-height:18px;font-size:13.5px;white-space:pre-wrap;overflow-wrap:anywhere}
/* safety, its own full-width section under the departments */
.ft{margin-top:6px}.ft .dc{margin:0}.nyu{padding:6px 8px 0}.nyu.big{display:grid;grid-template-columns:48px minmax(0,1fr) minmax(0,1.4fr);gap:14px}.nyu span{display:block;font-size:11px}
.lv{font:700 15px/1.3 Lato,sans-serif}
.dn{font-weight:700}
.syn{font:600 20px/1.3 "EB Garamond",serif;margin:0 0 14px}
.qq{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:12px;align-items:end;padding-top:7px}.qq b{font:600 19.5px/1.2 "EB Garamond",serif}.qq i{border-bottom:1px solid #111;height:22px}
.tb{display:grid;grid-template-columns:150px 74px 104px 98px 112px 1fr;border:1px solid #111;border-width:1px 0 0 1px}.tb>*{border:1px solid #111;border-width:0 1px 1px 0;padding:9px 8px;min-height:48px;font-size:14px}.tb .nt2{grid-column:1/-1;min-height:0;padding:6px 8px}.tb .h{background:var(--t);color:#fff;font:700 12.5px Lato,sans-serif;min-height:0;padding:5px 8px}.tb .i{font-weight:700;font-size:15.5px}.tb .i small{display:block;font:400 12px Lato,sans-serif}
.h3{color:var(--t);font:600 21px/1 "EB Garamond",serif;margin:17px 0 7px}
.wl i{display:block;border-bottom:1px solid #111;height:27px}
.sumline{font:700 13px Lato,sans-serif;margin:10px 0 0}.nt.at{position:absolute;left:0;right:0;bottom:0;margin:0}
/* to do */
.td{grid-template-columns:20px 74px 38px minmax(0,1fr) 190px 116px;align-items:baseline}.td.me{grid-template-columns:20px 74px 38px minmax(0,1fr) 150px}.row.td{padding:5px 9px;font-size:13px}.td .bx,.rt .bx{align-self:start;margin-top:2px}.rr{text-align:right}.cd .bx,.dv .bx,.rp .bx{align-self:center}.td .n{font-weight:700;font-size:14.5px}.td .n small{font-weight:400;font-size:12.5px;margin-top:1px}.td .q,.rt .q{font:600 20px/1 "EB Garamond",serif;text-align:right}
/* returns: one place, one signature, never split */
.stop{border:1px solid #111;margin-top:9px}.bar+.stop{margin-top:0;border-top:0}.stop .sub{border-bottom:1px solid var(--ln)}.stop .sub b{font:600 17px/1.2 "EB Garamond",serif}.stop .sub{align-items:baseline;padding:5px 9px}
.rt{grid-template-columns:20px 38px minmax(0,1fr) 150px;align-items:baseline}.row.rt{padding:5px 9px;font-size:13px}.rt .n{font-weight:700;font-size:14.5px}.rt .n small{font-weight:400;font-size:12.5px}.stop .row.rt:last-of-type{border-bottom:0}
.sign{display:grid;grid-template-columns:minmax(0,1fr) 170px;gap:22px;padding:30px 9px 7px}.sign span{border-top:1px solid #111;padding-top:3px;font:700 11px Lato,sans-serif}
/* hand-off */
.facts.spx{grid-template-columns:142px minmax(0,1fr) 142px minmax(0,1fr)}.facts.spx dd{min-height:26px;font-weight:700}
.dv{grid-template-columns:20px minmax(0,1.3fr) 150px minmax(0,1fr) 130px;align-items:center}.cd{grid-template-columns:20px 70px 118px 66px repeat(var(--n),minmax(0,1fr));align-items:center}.rp{grid-template-columns:20px minmax(0,1fr) 220px 150px;align-items:center}.row.dv,.row.cd,.row.rp{padding:4px 9px;font-size:13px}.dv b,.cd b,.rp b{font-size:14px}.not{color:#b00012;font-weight:700}
/* close-out. When: closed boxes. Kind of job: sections with their name in the margin */
.clk{display:flex;border:2.5px solid #111;margin-bottom:26px}.clk section{flex:1;min-width:0}.clk section+section{border-left:2.5px solid #111}.clk h2{font:600 25px/1.1 "EB Garamond",serif;margin:0;padding:9px 15px 11px;background:var(--t);color:#fff}.clk .lt h2{background:#b00012}.clk .lt h4{color:#b00012}.clk section>div{padding:4px 15px 12px}.dg{padding-top:9px}
.jc h4,.dg h4,.bt4 h4{font:900 12.5px/1.3 Lato,sans-serif;margin:0}
.ji{display:grid;grid-template-columns:17px minmax(0,1fr) auto;gap:10px;padding:6px 0 5px;font-size:13px;align-items:start;overflow-wrap:break-word}.ji b{display:block;font-size:14.5px;line-height:1.25}.ji .bx{margin-top:1px}.ji>span{font-weight:700;font-size:14px}
.js{display:grid;grid-template-columns:142px minmax(0,1fr);gap:18px}.js.a{border-top:2px solid var(--t);padding-top:11px}.js.z{padding-bottom:16px}.js h3{font:600 23px/1.05 "EB Garamond",serif;margin:0}.js h3 small{display:block;font:700 12px/1.4 Lato,sans-serif}.jc{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:0 26px}.jc h4,.bt4 h4{padding-bottom:3px}.js.m .jc{padding-top:9px}
.bt4{display:grid;grid-template-columns:minmax(0,1fr) 62px 62px 62px;justify-items:center;align-items:center;font-size:13px;border-bottom:1px solid var(--ln)}.bt4>div{justify-self:start;padding:5px 0;display:flex;gap:10px;align-items:baseline}.bt4 b{font-size:14.5px}.js.z .bt4{border:0}
/* post milestones: a strip of film down the page, a frame for each milestone in its stage's color */
.ml{position:relative}.ml>svg{position:absolute;left:138px;top:0}
.mi{position:absolute;left:0;right:0;display:grid;grid-template-columns:126px 110px minmax(0,1fr) 180px;align-items:center}.mi .d{text-align:right;font:600 20px/1 "EB Garamond",serif;white-space:nowrap}.mi .n{grid-column:3;font:600 22px/1.1 "EB Garamond",serif}.mi .n small{font:700 12.5px/1.3 Lato,sans-serif;margin-left:10px;white-space:nowrap}.mi .p{font-size:13.5px;text-align:right;padding-right:12px}
.mi.big .d{font-size:22px}.mi.big .n{align-self:stretch;display:flex;align-items:center;grid-column:3/5;background:var(--t);color:#fff;font-size:28px;padding:0 14px}
/* departments, three across */
.c3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 21px;align-items:start}.dc{margin-bottom:16px}.dc h3{margin:0;border-bottom:2px solid var(--t);padding:0 8px 5px;font:600 21px/1.1 "EB Garamond",serif;display:flex;align-items:center;gap:8px}.dc h3 i{width:11px;height:11px;flex:none}
.dc .it{padding:8px 8px 0;font-size:14px;line-height:1.35}.dc .it b{font-size:15px}.dc .it p{margin:2px 0 0;font-size:13.5px}.dc .it.s{padding-top:5px}.dc .im{display:grid;grid-template-columns:20px minmax(0,1fr);gap:6px;padding-top:7px}.dc .im>span{font-weight:700;font-size:15px;text-align:right}.dc .im p{font-size:13px;margin-top:1px}.dc h4{margin:8px 8px 0;padding-bottom:2px;border-bottom:1px solid var(--ln);font:900 12px/1.3 Lato,sans-serif}.dc h4+.im{padding-top:4px}.dc .dn{margin:8px 8px 0;font-size:13.5px}
/* questions for every department, last on the page, each with a full line under it */
.qr{display:grid;grid-template-columns:112px minmax(0,1fr);gap:0 12px;align-items:baseline;padding-top:8px}.qr span{font-weight:700;font-size:13px}.qr b{font:600 18px/1.2 "EB Garamond",serif}.qr i{grid-column:1/-1;border-bottom:1px solid #111;height:27px}
/* festival plan. A conflict is a sentence in a closed box; a round is a run of deadlines with its name in the margin */
.fx{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;border:1px solid #111;margin-bottom:16px}.fx>div{padding:6px 10px 7px;border-left:1px solid #111;font-size:13.5px;font-weight:700}.fx>div:first-child{border:0}.fx span{display:block;font:400 11.5px Lato,sans-serif}.fx small{display:block;font:400 11.5px/1.3 Lato,sans-serif}
.cfl{border:solid #111;border-width:0 2.5px}.cfl.a{border-top-width:2.5px}.cfl.z{border-bottom-width:2.5px;margin-bottom:20px}.cfl:not(.a)>div{border-top:1px solid var(--ln)}.cfl h2{font:600 23px/1.1 "EB Garamond",serif;margin:0;padding:7px 14px 9px;background:var(--t);color:#fff}
.cfl>div{display:grid;grid-template-columns:142px minmax(0,1fr);gap:16px;padding:9px 14px;font-size:13.5px;line-height:1.4}.cfl>div>b:first-child{font-weight:900}
.fg{display:grid;grid-template-columns:142px 92px minmax(0,1fr) 98px 112px 74px;gap:0;font-size:13.5px}.fg>*{padding-right:14px}.fg>.fe{padding-right:0}.fhd{font:900 12px/1.3 Lato,sans-serif;padding-bottom:6px}
.frd h3{padding-right:14px;font:600 23px/1.05 "EB Garamond",serif;margin:0}.frd h3 small{display:block;font:400 12.5px/1.35 Lato,sans-serif;margin-top:4px}.frd>div{padding-top:8px;padding-bottom:9px;border-top:1px solid var(--ln)}.frd.a{border-top:2px solid var(--t)}.frd.a>div{border-top:0}.frd.a h3{padding-top:8px}.frd.z{padding-bottom:14px}
.frd b{font-size:14.5px;display:block;line-height:1.25}.frd small{display:block;font-size:12px;line-height:1.35}.frd .dl{font-weight:900;font-size:14.5px}.frd .dl small{font-weight:400}.frd .fe{text-align:right}.fhd .fe{text-align:right}
.oute{border-top:2px solid var(--t);padding-top:9px;font-size:13px;line-height:1.5}
/* screening plan: what's committed, by day; what could be added; what's arranged. What to say has its own page */
.r:has(.fn),.r:has(.wr){flex:0 1 auto;max-width:372px}.fn{background:var(--t);color:#fff!important;padding:4px 12px 6px;margin-bottom:6px;text-wrap:balance}
.prm{display:flex;align-items:center;gap:10px;font:600 27px/1.1 "EB Garamond",serif;margin:2px 0 14px}.prm svg{width:26px;height:26px;flex:none;fill:none;stroke:var(--t);stroke-width:1.6}
.dyy{display:grid;grid-template-columns:142px minmax(0,1fr);gap:18px;padding-bottom:7px;border-top:2px solid var(--t);padding-top:11px}.dyy h3{font:600 23px/1.05 "EB Garamond",serif;margin:0}.dyy h3 small{display:block;font:700 12px/1.4 Lato,sans-serif}
.itn>b{white-space:nowrap}.itn{display:grid;grid-template-columns:106px minmax(0,1fr);gap:14px;align-items:baseline;padding:5px 0 6px;border-top:1px solid var(--ln);font-size:13.5px}.itn:first-child{border-top:0;padding-top:2px}.itn b{font-size:14.5px}.itn span{display:block}.itn>div{overflow-wrap:anywhere}.itn.bgs b{font:600 23px/1.15 "EB Garamond",serif}.itn.bgs span{font-weight:700;font-size:15px}.itn.bgs{background:var(--t1);margin-left:-10px;padding:5px 10px 8px}
.itn em{font-style:normal;font-size:13px;text-align:right}.itn em b{font:700 13px Lato,sans-serif}.itn.who{grid-template-columns:106px minmax(0,1fr) auto}
.tw{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:28px}.tw.a{border-top:2px solid var(--t);padding-top:11px}.tw.z{padding-bottom:9px}.tw h3{font:600 23px/1.05 "EB Garamond",serif;margin:0 0 5px}.tw h3 em{font:italic 400 17px/1 "EB Garamond",serif;white-space:nowrap;margin-left:4px}
.onn{display:grid;grid-template-columns:74px 62px minmax(0,1fr);gap:8px;padding:4px 0 5px;font-size:13px;line-height:1.35}.onn>div{overflow-wrap:anywhere}.onn div b{display:block;font-size:14px}.onn div span{display:block}
.lgs{border-top:2px solid var(--t);padding-top:11px}.lgs h3{font:600 23px/1.05 "EB Garamond",serif;margin:0 0 6px}
.bks{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));padding:2px 0 0;font-size:13px;line-height:1.4}.bks>div{padding:0 9px 0 11px;border-left:1px solid var(--ln);overflow-wrap:anywhere}.bks>div:first-child{padding-left:0;border-left:0}.bks>div:last-child{padding-right:0}.bks section+section{margin-top:9px}.bks p{font-size:13px;margin:0}.bks p.sm{font-size:11.5px;line-height:1.35}.bks p.cv{font:italic 400 15px/1.25 "EB Garamond",serif;margin-top:2px}
.emb{border:1.5px solid #111;padding:10px 14px 12px;margin-bottom:24px;font-size:14px}.emb h3{font:600 21px/1.15 "EB Garamond",serif;margin:0 0 4px}.emb p{margin:0 0 4px}.emb ul{margin:0;padding:0 0 0 16px;list-style:disc}.emb li{padding:1px 0}
.tkh{font:600 30px/1.1 "EB Garamond",serif;margin:2px 0 14px}.sy{display:grid;grid-template-columns:214px minmax(0,1fr);gap:24px}.sy .tkh{margin:0}.sy .ld{border-top:1px solid var(--ln);padding:11px 0 13px;overflow-wrap:anywhere}.sy.a .ld{border-top:0;padding-top:2px}.sy.z{margin-bottom:16px}.ld p{font:600 22px/1.2 "EB Garamond",serif;margin:0;text-wrap:pretty}.ld span{display:block;font-size:15.5px;line-height:1.4;margin-top:4px}
.qh{border-top:2px solid var(--t);padding-top:14px;margin-top:16px}.sy.qa{border-top:1px solid var(--ln)}.sy.qa .ld{border-top:0}.sy.qa>b{font-size:15.5px;line-height:1.35;padding-top:14px;text-wrap:pretty}
/* delivery requirements: one chart, a column for each recipient; only the category rows are cream */
.dt{display:grid;grid-template-columns:var(--c)}.dt>*{padding:7px 11px;border-left:1px solid var(--ln);min-width:0;overflow-wrap:break-word}.dt>:first-child{border-left:0}
.dth{border-bottom:2px solid var(--t);align-items:end}.dth>*{border-color:transparent}.dth b{display:block;font:600 19px/1.12 "EB Garamond",serif}.dth small{display:block;font-size:12.5px;margin-top:3px;font-weight:700}
.dtg{font:600 20px/1.1 "EB Garamond",serif;background:var(--t1);border-bottom:1px solid var(--ln)}.dtg>span{grid-column:1/-1;padding-top:6px;padding-bottom:8px}
.dtr{border-bottom:1px solid var(--ln);font-size:13px}.dtr b{font-size:14px;line-height:1.25;display:block}.dtr u{text-decoration:underline 2px #bd5103;text-underline-offset:3px;text-decoration-skip-ink:none}
/* a department's tag: its color, or its mark */
.cattag{width:11px;height:11px;flex:none;display:inline-block;overflow:visible;vertical-align:-1px;margin-right:8px;color:#111}.dc h3 .cattag{margin-right:0}.tl .cattag{width:13px;height:13px}
/* ADR List (approved Dec 22, design/print-group5). One session a page: three facts across, then each line large in script type with room under it */
.rses{display:grid;grid-template-columns:170px minmax(0,1.5fr) minmax(0,1fr);border:1px solid #111;margin-bottom:22px}.rses>div{padding:7px 12px 9px;border-left:1px solid #111;min-height:62px;position:relative}.rses>div:first-child{border:0}.rses span{display:block;font-size:11.5px;margin-bottom:1px}.rses b{font-size:15px}.rses p{margin:0;font-size:15px;font-weight:700;line-height:1.3;overflow-wrap:anywhere}.rses i{position:absolute;left:12px;right:12px;bottom:12px;border-bottom:1px solid #111}
.ral{display:grid;grid-template-columns:142px minmax(0,1fr);gap:18px;padding-bottom:20px}.ral>div{border-top:1px solid var(--ln);padding-top:12px}.ral.a{border-top:2px solid var(--t)}.ral.a>div{border-top:0}.ral h3{font:600 21px/1.05 "EB Garamond",serif;margin:0;padding-top:11px}.ral h3 small{display:block;font:400 12.5px/1.35 Lato,sans-serif;margin-top:4px}
.run+.ral.a{border-top:0}.run+.ral.a h3{padding-top:0}.run+.ral.a>div{padding-top:0}.hd .r .ras{font:italic 600 20px/1.2 "EB Garamond",serif}
.ral q{quotes:none;display:block;font:700 21px/1.3 "Courier New",Courier,"Liberation Mono",monospace;overflow-wrap:anywhere}.rwy{display:flex;justify-content:space-between;gap:20px;font-size:13px;margin-top:6px}.rwy span:last-child{white-space:nowrap}
.rgt{display:grid;grid-template-columns:120px minmax(0,1fr);gap:18px;margin-top:40px}.rgt span{border-top:1px solid #111;padding-top:3px;font-size:11.5px}
/* Elements List (approved Dec 22). The Production Summary by shoot day; each department's elements A to Z with every scene; what works more than one day; what has no day yet */
.lwk{margin-top:22px;border-top:2px solid var(--t);padding-top:11px}.lwk h3{font:600 23px/1.05 "EB Garamond",serif;margin:0 0 5px}.run+.lwk{border-top:0;padding-top:0;margin-top:0}
.lwr{display:grid;grid-template-columns:190px minmax(0,1fr) 170px;gap:16px;align-items:baseline;padding:5px 0 6px;border-bottom:1px solid var(--ln);font-size:14px}.lwr>*{overflow-wrap:anywhere;min-width:0}.lwr b{font-size:14.5px}.lwr.lwh{font-weight:900;font-size:12.5px;border-bottom:2px solid var(--t)}
.ldpt{display:flex;align-items:center;gap:10px;border-bottom:2px solid var(--t);padding:16px 0 5px}.ldpt b{font:600 27px/1.05 "EB Garamond",serif}.ldpt .cattag{width:13px;height:13px;margin-right:0}.ldpt span{margin-left:auto;font-weight:700;font-size:13px}.pgc>.ldpt:first-child,.run+.ldpt{padding-top:0}
.len .lqn{font-size:15.5px;line-height:1.25;white-space:nowrap}.lus .lfw{grid-column:2/-1}.lus{grid-column:1/-1;display:grid;grid-template-columns:50px 116px 36px minmax(0,1fr);gap:2px 10px;align-items:baseline;font-size:13.5px;margin-top:3px}.lus>span{overflow-wrap:anywhere;min-width:0}.lus small{font-size:11.5px}.les>div:first-child{font-weight:700}.les+.les{border-top:1px solid var(--ln);margin-top:5px;padding-top:6px}
.ler{display:grid;grid-template-columns:230px minmax(0,1fr);gap:18px;padding:8px 0 9px;border-bottom:1px solid var(--ln)}.ler.m{padding-top:0}.len{overflow-wrap:anywhere}.len b{font-size:15.5px;line-height:1.25}.len b em{font:400 12px Lato,sans-serif}.len p,.les p{margin:1px 0 0;font-size:13px}
.les{display:grid;grid-template-columns:minmax(0,1fr) 132px;gap:0 14px;font-size:13.5px;padding:1px 0 3px}.les b{font-weight:700}.les>span{text-align:right}.les>.lno{color:#b00012;font-weight:700}
.lsm{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid var(--t)}.lsm h2{font:600 30px/1.1 "EB Garamond",serif;margin:2px 0 6px}.lsm span{font-weight:700;font-size:13px}
.ldy{display:grid;grid-template-columns:138px minmax(0,1fr);gap:18px;padding:9px 0 7px;border-bottom:1px solid var(--ln);font-size:13px;line-height:1.3}.ldy h3{font:600 27px/1 "EB Garamond",serif;margin:0 0 3px}.ldy p{margin:0}.ldy .n{margin-top:4px}
.ldg{columns:3;column-gap:16px}.ldg>div{break-inside:avoid;padding-bottom:6px}.ldg .ldt{display:block;font-size:12.5px}.ldg p{padding-left:19px;text-indent:-8px;margin-left:8px;overflow-wrap:anywhere}.ldg .bu{padding-left:29px;text-indent:-10px;margin-left:0}.ldg .bu::before{content:"•";display:inline-block;width:10px;text-indent:0}
.lun{border:1.5px dotted #111;padding:9px 12px 5px;margin-top:24px}.run+.lun{margin-top:0}.lun h3{font:600 17px/1.1 "EB Garamond",serif;margin:0 0 3px}.lun .lwr{font-size:12.5px;padding:4px 0}.lun .lwr b{font-size:12.5px}.lun .lwr.lwh{font-size:11.5px;border-bottom:1px solid var(--t)}.lun .lwr:last-child{border-bottom:0}
.lwr.lmd{grid-template-columns:142px 168px 68px 122px minmax(0,1fr);gap:12px;font-size:13px}.lwr.lmd b{font-size:13px}.lwr.lmd>:nth-child(2) b{font-size:14px}.lwr.lmd.lwh{font-size:12.5px}.lwr p{margin:0}.lwr p+p{margin-top:2px}
/* a plain list: column names over one line, a cream row for each group */
.plr{display:grid;grid-template-columns:var(--c);gap:0 12px;padding:6px 9px 7px;border-bottom:1px solid var(--ln);font-size:13px;line-height:1.35}.plr>*{min-width:0;overflow-wrap:break-word}.plr b{font-size:14px;line-height:1.28}.plr small{display:block;font-size:12px}.plr ul{margin:0;padding:0 0 0 13px;list-style:disc}.plr a{color:#111;overflow-wrap:anywhere}
.plr .st{display:flex;gap:5px;align-items:flex-start;font-weight:700}.plr .st i{flex:none;width:12px;height:12px;margin-top:3px;border:1.5px solid currentColor}
.plr .s0{color:#b00012}.plr .s1{color:#111}.plr .s2{color:#8f6a00}.plr .s3{color:#1f6b2a}.plr .sa{color:#bd5103}.plr .sx{color:#111}
.plr .s1 i{border-style:dashed}.plr .s2 i{background:repeating-linear-gradient(135deg,currentColor 0 1.5px,#ffe27a 1.5px 3.5px)}.plr .s3 i{background:currentColor}.plr .sa i{background:currentColor;box-shadow:inset 0 0 0 2px #fff}.plr .sx i{background:linear-gradient(135deg,transparent 42%,currentColor 42% 58%,transparent 58%)}
.plh{border-bottom:2px solid var(--t);font:900 12px/1.3 Lato,sans-serif;padding:0 9px 5px;align-items:end}
.plg{background:var(--t1);border-bottom:1px solid var(--ln);padding:5px 9px 6px;font:600 19px/1.1 "EB Garamond",serif}.plg b{font-weight:600}.plg span{font:700 12.5px Lato,sans-serif;margin-left:10px}
.plt{font:600 27px/1.1 "EB Garamond",serif;padding:20px 0 9px}.plt b{font-weight:600}.hd+.plt,.run+.plt{padding-top:0}
`;
  const pre=c=>c.replace(/\/\*[\s\S]*?\*\//g,'').split('}').map(r=>{const i=r.indexOf('{');if(i<0)return '';const sel=r.slice(0,i).trim();if(!sel)return '';
    return sel.split(',').map(s=>{s=s.trim().replace(/\.(?!pgc\b)([a-zA-Z][\w-]*)/g,'.hz-$1');return s.startsWith('.hz-soft ')?'.pgx.hz'+s:'.pgx.hz '+s}).join(',')+r.slice(i)+'}'}).join('\n').replace(/\.pgx\.hz\.hz-soft/g,'.pgx.hz.hz-soft');
  const RESET=`.pgx.hz{--ln:#cfc4b4;color:#111;font:400 12.5px/1.35 Lato,sans-serif;font-variant-numeric:lining-nums tabular-nums;padding:0!important}
.pgx.hz.ink{--t1:#f7f1e4;--t2:#e9dfca}
.pgx.hz .pgc{position:absolute;left:48px;right:48px;top:48px;height:918px;overflow:visible;display:block}
.pgx.hz .pgc *{box-sizing:border-box;letter-spacing:0;text-transform:none}
.pgx.hz .pgc :where(h1,h2,h3,h4,p,dl,dt,dd,header,section){background:none;border:0;padding:0;margin:0;color:inherit;min-width:0;max-width:none;box-shadow:none;position:static;height:auto}
.pgx.hz .pgc :where(b,i,em,span,small){color:inherit}
.pgx.hz .pgf{left:48px;right:48px;bottom:36px;height:auto;padding:0;display:flex;align-items:center;gap:16px;font:700 10.5px Lato,sans-serif;color:#111}
.pgx.hz .pgf .mk{background:var(--t);color:#fff;padding:4px 9px;font:700 10.5px Lato,sans-serif;letter-spacing:0}.pgx.hz.ink .pgf .mk{background:#bd5103}.pgx.hz.bw .pgf .mk{background:#111}
.pgx.hz.ink .hz-fn{background:#bd5103}.pgx.hz.ink .hz-prm svg{stroke:#bd5103}.pgx.hz.bw .hz-fn{background:#111}.pgx.hz.bw .hz-prm svg{stroke:#111}
.pgx.hz.landscape .pgc{height:678px}
.pgx.hz .pgf .nm{flex:1;text-align:center;color:#111}.pgx.hz .pgf .nm:first-child{text-align:left}
.pgx.hw{--ln:#cfc4b4}.pgx.hw.ink{--t1:#f7f1e4;--t2:#e9dfca}
.pgx.hw .pgf{left:48px;right:48px;bottom:36px;height:auto;padding:0;display:flex;align-items:center;gap:16px;font:700 10.5px Lato,sans-serif;color:#111}
.pgx.hw .pgf .mk{background:var(--t);color:#fff;padding:4px 9px;font:700 10.5px Lato,sans-serif;letter-spacing:0}.pgx.hw.ink .pgf .mk{background:#bd5103}.pgx.hw.bw .pgf .mk{background:#111}
.pgx.hw .pgf .nm{flex:1;text-align:center;color:#111}.pgx.hw .pgf .nm:first-child{text-align:left}
.pgx .hw-h{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;border-bottom:2px solid var(--t);padding:0 0 10px;margin:0 0 14px;background:none;color:#111;text-transform:none;letter-spacing:0;font-variant-numeric:lining-nums tabular-nums}
.pgx .hw-h h1{font:600 44px/1 "EB Garamond",serif;margin:0;padding:0;border:0;letter-spacing:-.2px;color:#111;text-transform:none}.pgx .hw-h .s{font:italic 600 20px/1.2 "EB Garamond",serif;margin-top:5px}
.pgx .hw-h .r{text-align:right;font:700 13px/1.45 Lato,sans-serif;margin:0;flex:0 1 auto;max-width:430px;text-wrap:balance}.pgx .hw-h .r b{display:block;font:600 24px/1.15 "EB Garamond",serif}.pgx .hw-h .prseal{position:static;width:.62in;opacity:.85;margin-left:auto}
.pgx .hw-r{display:flex;justify-content:space-between;font:700 11.5px Lato,sans-serif;border-bottom:1.5px solid var(--t);padding-bottom:6px;margin-bottom:12px;color:#111}`;
  {const s=document.createElement('style');s.textContent=RESET+'\n'+pre(css);document.head.appendChild(s)}
  const px=h=>String(h).replace(/(<[a-z][^>]*?\sclass=")([^"]*)"/g,(m,a,c)=>a+c.split(/\s+/).filter(Boolean).map(k=>/^hz-/.test(k)?k:'hz-'+k).join(' ')+'"');

  // ---------- pages
  const DOCS=new Map();let dn=0;
  function sec(doc){const id='h'+(++dn);DOCS.set(id,doc);if(DOCS.size>60)DOCS.delete(DOCS.keys().next().value);return `<section class="prpage ${doc.land?'landscape':'portrait'}" data-hs="${id}"></section>`}
  const LIM=918;
  // the color's two lighter tints, as plain colors so Black & White can turn them gray
  const mix=(h,f)=>'#'+[1,3,5].map(i=>Math.round(255+(parseInt(h.slice(i,i+2),16)-255)*f).toString(16).padStart(2,'0')).join('');
  function newPage(host,bw,soft,land,th){const t=th||theme();const p=document.createElement('section');p.className='prpage pgx '+(land?'landscape':'portrait')+' hz'+(bw?' bw':'')+(t==='#111111'?' ink':'')+(soft?' hz-soft':'');p.style.cssText=`width:${land?11:8.5}in;height:${land?8.5:11}in;min-height:${land?8.5:11}in;--t:${t}${t==='#111111'?'':`;--t1:${mix(t,.13)};--t2:${mix(t,.32)}`}`;
    const c=document.createElement('div');c.className='pgc';c._h=(land?678:LIM)+'px';p.appendChild(c);host.appendChild(p);return {p,c,ori:land?'landscape':'portrait'}}
  async function lay(id,host,bw,tick){const doc=DOCS.get(id);if(!doc)return [];const out=[],LM=doc.land?678:LIM;let pg,pc,bar='',sub='',ch='',barA='',part=0;
    const fresh=first=>{pg=newPage(host,bw,doc.soft,doc.land,doc.th);pc=pg.c;pg.part=part;out.push(pg);if(!first)add(`<div class="run"><span>${e(doc.run)}</span><span>${e(film())}</span></div>`)};
    const add=h=>{pc.insertAdjacentHTML('beforeend',px(h));return pc.lastElementChild};
    const H=()=>{const l=pc.lastElementChild;return l?l.offsetTop+l.offsetHeight:0};
    const more=z=>{const n=[...z.childNodes].find(x=>x.textContent.trim());if(n)n.textContent+=' · Continued'};
    // departments in columns: as many as fit here, the rest on the next page
    const place=L=>{L=L.flatMap(short);while(L.length){let n=L.length;while(n){add(cols(L.slice(0,n)));if(H()<=LIM+14)break;pc.lastElementChild.remove();n--}
        if(!n){const c=pc.children;if(c.length===0||(c.length===1&&c[0].classList.contains('hz-run'))){add(cols(L.slice(0,1)));n=1}else{const hd=pc.lastElementChild,own=hd&&hd.classList.contains('hz-h3');if(own)hd.remove();fresh(false);if(own)pc.appendChild(hd);continue}}
        L=L.slice(n);if(L.length)fresh(false)}};
    fresh(true);
    for(let i=0;i<doc.b.length;i++){const b=doc.b[i];if(b.k==='page'){if(b.part)part++;if(pc.children.length)fresh(!b.run);bar=sub=ch='';if(tick)await tick(i/doc.b.length);continue}
      if(b.cols){place(b.cols);continue}
      // a heading needs the row after it on the same page
      const test=[];let x=i;do{test.push(doc.b[x].cols?{h:cols(doc.b[x].cols.slice(0,3))}:doc.b[x]);x++}while(x<doc.b.length&&['bar','sub','ch'].includes(doc.b[x-1].k)&&doc.b[x].k!=='page');
      const n0=pc.children.length;test.forEach(z=>add(z.h));const over=H()>LM;while(pc.children.length>n0)pc.lastElementChild.remove();
      if(b.k==='bar'){bar=b.h;barA=b.again||'';sub=ch=''}if(b.k==='box')bar=sub=ch='';
      if(over&&n0>=1&&!(n0===1&&pc.firstElementChild.classList.contains('hz-run'))){fresh(false);if(b.rn)pc.firstElementChild.firstElementChild.textContent=b.rn;if(b.k!=='bar'&&bar){if(barA)add(barA);else more(add(bar))}if(b.k!=='bar'&&b.k!=='ch'&&ch)add(ch);if(b.k==='row'&&sub)more(add(sub));if(b.cont){add(b.cont);continue}}
      if(b.k==='sub')sub=b.h;if(b.k==='ch')ch=b.again||b.h;if(b.k==='end')sub='';
      add(b.h);if(tick&&i%25===24)await tick(i/doc.b.length)}
    // blank lines to the foot of the last page, for people who weren't on the list
    if(doc.lines){let k=0;do{add(doc.lines);k++}while(H()<=LM&&k<80);if(H()>LM&&k>1)pc.lastElementChild.remove()}
    if(doc.own)out.forEach(o=>{const L=out.filter(x=>x.part===o.part);o.own=[L.indexOf(o)+1,L.length]});
    out.forEach(o=>{if(doc.fill)doc.fill(o.p);o.foot=doc.foot||doc.run;o.house=1});return out}
  const foot=(b,i,n,prep)=>`${on('markH')?'<span class="mk">Clementine Films • The Grove</span>':''}<span class="nm">${e(film())} · ${e(b.foot)}${prep&&/^Prepared/.test(prep)?' · '+prep:''}</span><span>${nowD()}</span>${b.own?`<span>Page ${b.own[0]} of ${b.own[1]}</span>`:`<span data-pn="1">Page ${i+1} of ${n}</span>`}`;
  const head=(t,s,r)=>`<header class="hd"><div><h1>${e(t)}</h1><div class="s">${e(s)}</div></div><div class="r">${r||''}</div></header>`;

  // a detail nobody has filled in yet ([PUBLISHER]) prints blank, with whatever joined it to the next one
  const PH=/\[[A-Z][A-Z0-9 ·&’'\/().,-]*\]/g;
  const blank=s=>{s=String(s==null?'':s);return PH.test(s)?(PH.lastIndex=0,s.replace(PH,'').split(' · ').map(T).filter(Boolean).join(' · ')):s};
  // ---------- a plain list {title, right, sub, land, run, foot, none, secs:[{t, cols:[[name,width]], g:[[group|note, rows]]}]}
  // a cell: text · [bullets] · {b, q, l:[small lines]} · {st, k} a status · {u} a link
  // each stage has its own color and its own box, so it still reads in Black & White: empty, dashed outline, hatched, full; a dot needs an answer, a slash is over
  const stage=s=>/^(Not |No |To Do$|Needed$|Still )/.test(s)?'s0':/^(Planned|To Apply|Last Year)/.test(s)?'s1':/^(Sent|Submitted|Applied|Read)$/.test(s)?'s2':s==='Offer'?'sa':/^(Rejected|Withdrawn|Declined|Denied|Option Ended|Not Cleared)$/.test(s)?'sx':'s3';
  const br=s=>e(blank(s)).replace(/\n+/g,'<br>');
  const cell=x=>{if(x==null||x==='')return '';if(Array.isArray(x)){const L=x.map(blank).filter(y=>T(y));return L.length>1?`<ul>${L.map(y=>`<li>${e(y)}</li>`).join('')}</ul>`:br(L[0]||'')}
    if(typeof x!=='object')return br(x);if(x.st!=null)return x.st===''?'':`<span class="st ${x.k||stage(x.st)}"><i></i>${e(x.st)}</span>`;
    if(x.u!=null)return /^https?:/i.test(x.u)?`<a href="${e(x.u)}">${e(x.u)}</a>`:br(x.u);
    return `<b>${br(x.b)}</b>${x.q?` ${e(x.q)}`:''}${(x.l||[]).filter(y=>T(blank(y))).map(y=>`<small>${br(y)}</small>`).join('')}`};
  function plainB(d){const b=[{h:head(d.title,d.sub||film(),d.right||'')}];let n=0;
    for(const s of d.secs){const G=s.g.filter(x=>x[1].length);if(!G.length)continue;n++;const st=` style="--c:${s.cols.map(c=>c[1]).join(' ')}"`;if(s.t)b.push({k:'bar',h:`<div class="plt"><b>${e(s.t)}</b></div>`});
      b.push({k:'ch',h:`<div class="plr plh"${st}>${s.cols.map(c=>`<span>${e(c[0])}</span>`).join('')}</div>`});let sub=0;
      for(const [g,R] of G){if(g){const [a,c]=g.split('|');sub=1;b.push({k:'sub',h:`<div class="plg"><b>${e(a)}</b>${c?`<span>${e(c)}</span>`:''}</div>`})}else if(sub){sub=0;b.push({k:'end',h:''})}
        R.forEach(r=>b.push({k:'row',h:`<div class="plr"${st}>${r.map(x=>`<div>${cell(x)}</div>`).join('')}</div>`}))}
      if(sub)b.push({k:'end',h:''})}
    if(!n)b.push({h:`<p class="syn">${e(d.none||'Nothing Here Yet')}</p>`});return b}
  const plain=d=>sec({run:d.run||d.title,foot:d.foot||d.run||d.title,land:d.land,b:plainB(d)});
  const plur=(n,w,p)=>`${n} ${n===1?w:p||w+'s'}`;
  const cnt=(n,w,p)=>`<b>${plur(n,w,p)}</b>`;

  // ---------- this header and footer around a print that keeps its own layout. GrovePrint breaks its pages as before.
  // {t, r, run, foot, land} and the pages' own HTML; cls = the classes its styles hang on
  const WR=new Map();let wn=0;
  function wrap(d,inner,cls){const id='w'+(++wn);WR.set(id,d);if(WR.size>60)WR.delete(WR.keys().next().value);return `<section class="prpage ${d.land?'landscape':'portrait'}${cls?' '+cls:''}" data-hw="${id}">${inner}</section>`}
  const wrapOf=id=>WR.get(id)||null;
  // the color and its tints for a page drawn on screen
  const vars=()=>{const t=theme();return `--t:${t};--t1:${t==='#111111'?'#f7f1e4':mix(t,.13)};--t2:${t==='#111111'?'#e9dfca':mix(t,.32)}`};
  function wrapPage(d,host,bw,first,cls){const t=d.th||theme(),L=d.land,p=document.createElement('section');p.className=`prpage pgx ${L?'landscape':'portrait'} hw${bw?' bw':''}${t==='#111111'?' ink':''}${cls?' '+cls:''}`;
    p.style.cssText=`width:${L?11:8.5}in;height:${L?8.5:11}in;min-height:${L?8.5:11}in;padding:.5in .5in 0;--t:${t}${t==='#111111'?'':`;--t1:${mix(t,.13)};--t2:${mix(t,.32)}`}`;
    const c=document.createElement('div');c.className='pgc';c._lim=(L?678:LIM);c._h=c._lim+'px';p.appendChild(c);host.appendChild(p);
    c.insertAdjacentHTML('beforeend',first&&!d.norun?`<div class="hw-h pgcx"><div><h1>${e(d.t)}</h1><div class="s">${e(d.s||film())}</div></div><div class="r">${d.r||''}</div></div>`:`<div class="hw-r pgcx"><span>${e(d.run||d.t)}</span><span>${e(film())}</span></div>`);
    return {p,c,ori:L?'landscape':'portrait',house:1,foot:d.foot||d.run||d.t}}

  // ---------- Contact List {conf, secs:[{n, first, r:[{g, a, sm, n, cell, email}]}]}
  function contact(d){const b=[{h:head('Contact List',film(),(on('conf')?'<b>Confidential</b>':'')+nowD())}];
    for(const s of d.secs){if(!s.r.length)continue;b.push({k:'bar',h:`<div class="bar">${e(s.n)}</div>`},{k:'ch',h:`<div class="ch lg"><span>${e(s.first||'Role')}</span><span>Name</span><span>Cell</span><span>Email</span></div>`});let g='';
      for(const r of s.r){if((r.g||'')!==g){g=r.g||'';if(g)b.push({k:'sub',h:`<div class="sub"><b>${e(g)}</b></div>`})}
        b.push({k:'row',h:`<div class="row lg"><span class="k">${e(r.a)}${r.sm?`<small style="font-weight:400">${e(r.sm)}</small>`:''}</span><span>${e(r.n)}</span><span>${e(r.cell)}</span><span style="overflow-wrap:anywhere">${e(r.email)}</span></div>`})}}
    if(b.length===1)b.push({h:'<p class="syn">No One With A Name Yet</p>'});
    return sec({run:'Contact List'+(on('conf')?' · Confidential':''),b})}

  // ---------- Set Needs {title, sub, dates:[big, small], run, days:[{t, info, groups:[{g, info, r:[{q,n,sc,who}]}], back:{t, r:[{q,n,w}]}}]}
  function needs(d){const b=[{h:head(d.title,d.sub,`<b>${e(d.dates[0])}</b>${e(d.dates[1])}`)}];
    const row=r=>({k:'row',h:`<div class="row ng"><i class="bx"></i><span class="q">${e(r.q)}</span><span class="n">${e(r.n)}${r.ph?`<img src="${r.ph}" alt="" style="height:54px;width:54px;object-fit:cover;border:1px solid #111;vertical-align:middle;margin-left:10px">`:''}</span><span>${r.sc?'Sc '+e(r.sc):''}</span><span>${e(r.who)}</span></div>`});
    for(const y of d.days){if(!y.groups.length&&!(y.back&&y.back.r.length))continue;b.push({k:'bar',h:`<div class="bar">${e(y.t)}<span>${e(y.info||'')}</span></div>`});
      for(const g of y.groups){b.push({k:'sub',h:`<div class="sub"><b>${e(g.g)}</b><span>${e(g.info||'')}</span></div>`});g.r.forEach(r=>b.push(row(r)))}
      if(y.back&&y.back.r.length){const R=y.back.r;for(let i=0;i<R.length;i+=12)b.push({k:'end',h:`<div class="back"><b>${e(y.back.t)}${i?' · Continued':''}</b>${R.slice(i,i+12).map(r=>`<div class="row bg2"><i class="bx"></i><span class="G" style="font-size:20px;line-height:1;text-align:right">${e(r.q)}</span><span style="font-weight:700;font-size:14px">${e(r.n)}</span><span>${e(r.w)}</span></div>`).join('')}</div>`})}}
    if(b.length===1)b.push({h:'<p class="syn">Nothing Is Needed On Set Yet</p>'});
    return sec({run:d.run,b})}

  // ---------- Chain Of Title {mark, draft, facts:[[l,v,big]], steps, crew, reg, lim:[{no,d,f,t,p,r}], clear, pages:[{no,p,img|link}]}
  function chain(d){const col=x=>({k:'ch',h:`<div class="ch cg">${x.map(y=>`<span>${y}</span>`).join('')}</div>`});
    const row=x=>({k:'row',h:`<div class="row cg"><span class="no">${x.no||''}</span><span>${e(x.d)}</span><b>${e(x.f)}</b><span>${e(x.t)}</span><span>${e(x.p)}</span><span>${e(x.r)}</span></div>`});
    const b=[{h:head(film(),'Chain Of Title',d.mark==='Draft'?'<div class="draft">Draft</div>':d.mark?`<b>${e(d.mark)}</b>`:'')},
      {h:`<dl class="facts">${d.facts.map(([l,v,big])=>`<dt>${e(l)}</dt><dd${big?' class="big"':''}>${v}</dd>`).join('')}</dl>`}];
    const S=(n,h,R)=>{if(R.length)b.push({k:'bar',h:`<div class="bar">${n}</div>`},col(h),...R.map(row))};
    const H=['Paper','Signed','From','To','Signed Paper','Rights'];S('Story And Screenplay',H,d.steps);S('Other Creative Work',H,d.crew);
    S('Registrations',['Paper','Date','Registered With','Work','Kind','Number'],d.reg);S('Limits On Use',['Paper','Ends','What','Limit','Signed Paper',''],d.lim);
    if(d.clear)b.push({k:'bar',h:'<div class="bar">Clearances</div>'},{h:`<div class="say">${e(d.clear)}</div>`});
    for(const x of d.pages||[])b.push({k:'page'},{h:`<div class="papr">${x.img?`<img src="${x.img}" alt="">`:`<p><b>${e(x.p)}</b>${e(x.link||'')}</p>`}<div class="stamp">Paper ${x.no}</div></div>`});
    return sec({soft:1,run:'Chain Of Title'+(d.mark?' · '+d.mark:''),b})}

  // ---------- Scene Breakdown: meeting pages (dep '') or one department's packet
  // a department with more items than a column holds carries on in another
  function short(x){const d=document.createElement('div');d.innerHTML=x.h;const K=[...d.children];if(K.length<=16)return [x];const out=[];let c=null,n=0,g=null;
    for(const k of K){if(k.tagName==='H4')g=k;if(!c||n>=16){c=document.createElement('div');out.push(c);if(n>=16&&g&&k!==g)c.appendChild(g.cloneNode(true));n=0}c.appendChild(k);n++}
    return out.map((c2,i)=>({c:x.c,n:x.n+(i?' · Continued':''),h:c2.innerHTML}))}
  // departments as Script Desk's breakdown sheet sets them: the name on top, its items under it, three across, each into the shortest column
  function cols(L){const Hh=[0,0,0],C=['','',''];let h=document.getElementById('prMeasure');const own=!h;if(own){h=document.createElement('div');h.style.cssText='position:absolute;left:-20000px;top:0;visibility:hidden';document.body.appendChild(h)}
    const m=document.createElement('section');m.className='pgx hz ink';m.style.cssText='--t:#111;width:816px;height:1056px';m.innerHTML='<div class="pgc"></div>';h.appendChild(m);
    L.forEach(x=>{const s=`<section class="dc"><h3>${x.c?catTag(x.c):''}${e(x.n)}</h3>${x.h}</section>`;m.firstChild.innerHTML=`<div style="width:226px">${px(s)}</div>`;const t=m.firstChild.firstChild.offsetHeight,i=Hh.indexOf(Math.min(...Hh));C[i]+=s;Hh[i]+=t+16});m.remove();if(own)h.remove();
    return `<div class="c3">${C.map(c=>`<div>${c}</div>`).join('')}</div>`}
  // ---------- To Do {who, now, secs:[{t, late, groups:[{g, info, r:[{v,q,n,note,at,who,due}]}]}]}
  const BX='<i class="bx"></i>',barH=(t,i)=>({k:'bar',h:`<div class="bar">${e(t)}<span>${e(i||'')}</span></div>`}),subH=(t,i)=>({k:'sub',h:`<div class="sub"><b>${e(t)}</b><span>${e(i||'')}</span></div>`});
  function todo(d){const me=d.who;const b=[{h:head(me||'To Do',me?`To Do · ${film()}`:film(),`<b>${e(wd(d.now))}</b>`)}];
    const row=r=>({k:'row',h:`<div class="row td${me?' me':''}">${BX}<span>${e(r.v)}</span><span class="q">${e(r.q)}</span><span class="n">${e(r.n)}${r.note?`<small>${e(r.note)}</small>`:''}</span>${me?`<span class="rr">${r.due?'Was Due '+e(md(r.due)):''}</span>`:`<span>${e(r.at)}</span><span>${e(r.who||'No One Yet')}</span>`}</div>`});
    for(const x of d.secs){b.push(barH(x.t));for(const g of x.groups){if(g.g)b.push(subH(g.g,g.info));g.r.forEach(r=>b.push(row(r)))}}
    if(b.length===1)b.push({h:'<p class="syn">Nothing To Do Right Now</p>'});
    return sec({run:'To Do'+(me?' · '+me:''),b})}

  // ---------- Returns {who, range, days:[{t, stops:[{g, info, r:[{q,n,lost,who}]}]}]}: one place, one signature
  function returns(d){const me=d.who;const b=[{h:head(me||'Returns',me?`Returns · ${film()}`:film(),`<b>${e(d.range||nowD())}</b>`)}];
    for(const y of d.days){b.push(barH(y.t));for(const s of y.stops)for(let i=0;i<s.r.length;i+=22)b.push({k:'row',h:`<section class="stop"><div class="sub"><b>${e(s.g)}${i?' · Continued':''}</b><span>${e(s.info||'')}</span></div>${s.r.slice(i,i+22).map(r=>`<div class="row rt">${BX}<span class="q">${e(r.q)}</span><span class="n">${e(r.n)}${r.lost?`<small>Lost Or Damaged: ${e(r.lost)}</small>`:''}</span><span>${me?'':e(r.who)}</span></div>`).join('')}${i+22>=s.r.length?'<div class="sign"><span>Received By</span><span>Date</span></div>':''}</section>`})}
    if(b.length===1)b.push({h:'<p class="syn">Nothing Is Out</p>'});
    return sec({run:'Returns'+(me?' · '+me:''),b})}

  // ---------- Close-Out {close, last, over, clk:[{t, late, g:[[label,[{n,d}]]]}], secs:[{t, bands:[{h,c:[[{n,d,r}]],n}]} | {t, pick:[{n,d}]}]}
  function closeout(d){const it=x=>x?`<div class="ji">${BX}<div><b>${e(x.n)}</b>${x.d?e(x.d):''}</div>${x.r?`<span>${e(x.r)}</span>`:''}</div>`:'<div></div>';
    const b=[{h:head('Close-Out',film(),d.close?`<b>Close By ${e(wd(d.close))}</b>${d.last?`${d.over?'Wrapped':'Last Shoot Day'} ${e(wd(d.last))}`:''}`:d.last?`<b>${d.over?'Wrapped':'Last Shoot Day'} ${e(wd(d.last))}</b>`:'')}];
    // the dated box: a long one carries on as another closed box
    const PER=12,cut=d.clk.map(c=>{const P=[[]];let n=0;for(const [l,L] of c.g)for(const x of L){if(n===PER){P.push([]);n=0}const p=P[P.length-1];if(!p.length||p[p.length-1][0]!==l)p.push([l,[]]);p[p.length-1][1].push(x);n++}return {t:c.t,late:c.late,P}});
    for(let i=0;i<Math.max(0,...cut.map(c=>c.P.length));i++)b.push({k:'row',h:`<div class="clk">${cut.filter(c=>c.P[i]).map(c=>`<section class="${c.late?'lt':''}"><h2>${e(c.t)}${i?' · Continued':''}</h2><div>${c.P[i].map(([l,L])=>`<div class="dg"><h4>${e(l)}</h4>${L.map(it).join('')}</div>`).join('')}</div></section>`).join('')}</div>`});
    const row=(t,i,n,cls,f)=>{const mk=(first,c)=>`<div class="js${first?' a':''}${i===n-1?' z':''}${cls||''}"><h3>${first?e(t)+(c?'<small>Continued</small>':''):''}</h3>${f(first||c)}</div>`;b.push(i?{k:'row',h:mk(0),cont:mk(1,1)}:{k:'row',h:mk(1)})};
    for(const s of d.secs){if(s.pick){s.pick.forEach((x,i)=>row(s.t,i,s.pick.length,'',hd=>`<div class="bt4">${hd?'<h4></h4><h4>Kept</h4><h4>Returned</h4><h4>Sold</h4>':''}<div><b>${e(x.n)}</b>${e(x.d)}</div>${BX}${BX}${BX}</div>`));continue}
      const N=s.bands.reduce((n,y)=>n+Math.max(...y.c.map(c=>c.length)),0);let k=0;
      s.bands.forEach((y,bi)=>{const n=Math.max(...y.c.map(c=>c.length));for(let i=0;i<n;i++)row(s.t,k++,N,bi&&!i?' m':'',hd=>`<div class="jc" style="--c:${y.n||y.c.length}">${hd||!i?y.h.concat(Array((y.n||y.c.length)-y.c.length).fill('')).map(h=>`<h4>${e(h)}</h4>`).join(''):''}${y.c.concat(Array((y.n||y.c.length)-y.c.length).fill([])).map(c=>it(c[i])).join('')}</div>`)})}
    if(b.length===1)b.push({h:'<p class="syn">Nothing Open</p>'});
    return sec({run:'Close-Out',b})}

  // ---------- Festival Plan {name, n, lock, online, next:{d,n:[]}, fees, feeNote:[], cfee, conf:[[label,[parts]]], rounds:[[rd,[{d,dn,n,sec,why:[],nt,dates,yr,fee}]]], out:[[n,why]]}
  // a conflict's parts: plain text, or {b} for a festival's name
  const rich=P=>P.map(x=>x&&x.b!=null?`<b>${e(x.b)}</b>`:e(x)).join('');
  const RND={A:['First Choice',''],B:['Second Choice',''],C:['Later','']};
  function festival(d){const b=[{h:head('Festival Plan',film()+(d.name?' · '+d.name:''),`<b>${plur(d.n,'Festival')}</b>${d.lock?'Picture Lock '+e(wd(d.lock))+(d.lock.slice(0,4)!==String(new Date().getFullYear())?', '+d.lock.slice(0,4):''):''}`)}];
    const yr=s=>s&&s.slice(0,4)!==String(new Date().getFullYear())?', '+s.slice(0,4):'';
    const F=[['Next Deadline',d.next?e(wd(d.next.d))+yr(d.next.d):'None',d.next?d.next.n:[]],['Entry Fees, First and Second Choices',e(d.fees),d.feeNote]];if(d.cfee)F.push(['Later, if Needed',e(d.cfee),d.cNote]);if(d.online)F.push(['Planned Online Release',e(wd(d.online))+', '+d.online.slice(0,4),[]]);
    b.push({h:`<div class="fx">${F.map(([l,v,s])=>`<div><span>${l}</span>${v}${(s||[]).map(x=>`<small>${e(x)}</small>`).join('')}</div>`).join('')}</div>`});
    d.conf.forEach((c,i)=>{const mk=(a,z)=>`<section class="cfl${a?' a':''}${z?' z':''}">${a?`<h2>Conflicts to Settle${i?' · Continued':''}</h2>`:''}<div><b>${e(c[0])}</b><span>${rich(c[1])}</span></div></section>`;b.push({k:'row',h:mk(!i,i===d.conf.length-1),cont:mk(1,i===d.conf.length-1)})});
    if(d.rounds.length)b.push({k:'ch',h:'<div class="fg fhd"><span></span><span>Deadline</span><span>Festival</span><span>Notification</span><span>Festival Dates</span><span class="fe">Fee</span></div>'});
    for(const [r,L] of d.rounds)L.forEach((x,i)=>{const mk=(a,c)=>`<div class="fg frd${a?' a':''}${i===L.length-1?' z':''}"><h3>${a?`${RND[r][0]}<small>${c?'Continued':RND[r][1]}</small>`:''}</h3><div class="dl">${e(x.d)}${x.dn.map(n=>`<small>${e(n)}</small>`).join('')}</div><div><b>${e(x.n)}</b>${x.sec?`<small>${e(x.sec)}</small>`:''}${x.why.map(w=>`<small>${e(w)}</small>`).join('')}</div><div>${e(x.nt)}</div><div>${e(x.dates)}${x.yr?`<small>${e(x.yr)}</small>`:''}</div><div class="fe">${e(x.fee)}</div></div>`;b.push({k:'row',h:mk(!i),cont:mk(1,i>0)})});
    if(d.out.length)b.push({h:`<div class="oute"><b>No longer entering:</b> ${d.out.map(([n,w])=>`${e(n)}${w?` (${e(w)})`:''}`).join(', ')}.</div>`});
    if(!d.n&&!d.out.length)b.push({h:'<p class="syn">No Festivals Yet</p>'});
    return sec({run:'Festival Plan'+(d.name?' · '+d.name:''),b})}

  // ---------- Screening Plan {fest, short, where, label, days:[{d, r:[{t,n,s,big,who}]}], lists:[[title, note, [{d,t,n,s}]]], book:[[{n,pl,l:[],sm:[],cv}]], talk:[], emb:{d,by,l:[]}, qa:[[q,a]]}
  const GLOBE='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.4" ry="10"/><path d="M2 12h20M3.6 6.8h16.8M3.6 17.2h16.8"/></svg>';
  // the first sentence is the line to remember, the rest is the detail behind it
  const lead=s=>{const m=T(s).match(/^(.{12,}?[.!?])\s+(.+)$/);return `<div class="ld"><p>${e(m?m[1]:T(s))}</p>${m?`<span>${e(m[2])}</span>`:''}</div>`};
  function screening(d){const run=`Screening Plan, ${d.short}`,b=[{h:head('Screening Plan',film(),`<b class="fn">${e(d.fest)}</b>${e(d.where)}`)}];
    if(d.label)b.push({h:`<div class="prm">${/^world\b/i.test(d.label)?GLOBE:''}${e(d.label)}</div>`});
    // a day longer than a page carries on as the same day
    for(const y of d.days)for(let i=0;i<y.r.length;i+=12)b.push({k:'row',h:`<div class="dyy"><h3>${y.d?e(wd(y.d)):'Date Not Set'}${i?'<small>Continued</small>':''}</h3><div>${y.r.slice(i,i+12).map(r=>`<div class="itn${r.big?' bgs':''}${r.who?' who':''}"><b>${e(r.t)}</b><div><b>${e(r.n)}</b>${r.s?`<span>${e(r.s)}</span>`:''}</div>${r.who?`<em>Attending: <b>${e(r.who)}</b></em>`:''}</div>`).join('')}</div></div>`});
    const LS=d.lists.filter(x=>x[2].length),n=Math.max(0,...LS.map(x=>x[2].length));
    for(let i=0;i<n;i++){const mk=c=>`<div class="tw${!i||c?' a':''}${i===n-1?' z':''}">${LS.map(([t,note,L])=>{const x=L[i];return `<section>${i&&!c?'':`<h3>${t}${c?'':note?` <em>${e(note)}</em>`:''}</h3>`}${x?`<div class="onn"><span>${!c&&i&&L[i-1].d===x.d?'':`<b>${e(wd(x.d))}</b>`}</span><span>${e(x.t)}</span><div><b>${e(x.n)}</b>${x.s?`<span>${e(x.s)}</span>`:''}</div></div>`:''}</section>`}).join('')}</div>`;b.push({k:'row',h:mk(0),cont:mk(1)})}
    if(d.book.length)b.push({k:'row',h:`<div class="lgs"><h3>Bookings</h3><div class="bks" style="--n:${d.book.length}">${d.book.map(a=>`<div>${a.map(x=>`<section><b>${e(x.n)}</b>${x.pl?` (${e(x.pl)})`:''}${x.l.map(t=>`<p>${e(t)}</p>`).join('')}${x.sm.map(t=>`<p class="sm">${e(t)}</p>`).join('')}${x.cv?`<p class="cv">(${e(x.cv)})</p>`:''}</section>`).join('')}</div>`).join('')}</div></div>`});
    if(b.length===(d.label?2:1))b.push({h:'<p class="syn">Nothing Planned Yet</p>'});
    if(d.talk.length||d.qa.length||d.emb){b.push({k:'page',run:1});
      d.talk.forEach((t,i)=>{const mk=(a,c)=>`<div class="sy${a?' a':''}${i===d.talk.length-1?' z':''}">${a?`<h2 class="tkh">Talking Points${c?' · Continued':''}</h2>`:'<span></span>'}${lead(t)}</div>`;b.push({k:'row',h:mk(!i),cont:mk(1,i>0)})});
      if(d.emb)b.push({k:'row',h:`<section class="emb"><h3>Don’t Share Until ${e(wd(d.emb.d))}</h3><p>${d.emb.by?`The ${e(d.emb.by)} asks the team to keep this news private until then`:'Keep this news private until then'}, even if someone asks in the Q&amp;A${d.emb.l.length?':':'.'}</p>${d.emb.l.length?`<ul>${d.emb.l.map(x=>`<li>${e(x)}</li>`).join('')}</ul>`:''}</section>`});
      if(d.qa.length)b.push({k:'sub',h:`<h2 class="tkh${d.talk.length||d.emb?' qh':''}">Anticipated Questions</h2>`},...d.qa.map(q=>({k:'row',h:`<div class="sy qa"><b>${e(q[0])}</b>${lead(q[1])}</div>`})))}
    return sec({run,b})}

  // ---------- Delivery Requirements {now, R:[{n,due}], G:[[group,[[item,[spec|'*'|'']]]]]}
  // underline what differs from the most common requirement; with no single most common one, the difference in each
  const TK=/\d[\d.]*\w*(?:\s×\s\d+)*(?:[ -][a-z]+)?|[^\s,]+/g,toks=s=>s.toLowerCase().match(TK)||[];
  function differ(V){const M=new Map();V.filter(x=>x&&x!=='*').forEach(x=>{const k=T(x).toLowerCase();M.set(k,(M.get(k)||0)+1)});const G=[...M];if(G.length<2)return e;
    const m=Math.max(...G.map(g=>g[1])),top=G.filter(g=>g[1]===m),ref=top.length===1?top[0][0]:'',base=ref?toks(ref):toks(G[0][0]).filter(t=>G.every(g=>toks(g[0]).includes(t)));const u=s=>`<u>${e(s)}</u>`;
    return v=>{v=T(v);if(v.toLowerCase()===ref)return e(v);let hit=false;
      const h=v.split(', ').map(p=>{const x=toks(p).filter(t=>!base.includes(t));if(!x.length)return e(p);hit=true;if(x.some(t=>!/^\d/.test(t)))return u(p);
        return p.replace(/\d[\d.]*\w*(?:\s×\s\d+)*(?:[ -][a-z]+)?|[^\d]+|\d/gi,t=>x.includes(t.toLowerCase())?u(t):e(t))}).join(', ');
      return hit?h:u(v)}}
  function requirements(d){const R=d.R.map((r,i)=>Object.assign({i},r)).sort((a,z)=>(a.due||'9').localeCompare(z.due||'9')),n=R.length,land=n>4,per=land?6:4;
    const yr=s=>s&&s.slice(0,4)!==String(d.now).slice(0,4)?', '+s.slice(0,4):'',up=R.filter(r=>r.due&&r.due>=d.now),first=R[0]||{};
    const b=[{h:head('Delivery Requirements',film(),n===1?`<b class="wr">${e(first.n)}</b>${first.due?`Due ${e(wd(first.due))}${yr(first.due)}`:''}`:`<b>${plur(n,'Recipient')}</b>${up.length?`Next Delivery Due:<br>${e(wd(up[0].due))}${yr(up[0].due)} - ${e(up.filter(r=>r.due===up[0].due).map(r=>r.n).join(', '))}`:''}`)}];
    for(let s=0;s<n;s+=per){const C=R.slice(s,s+per);if(s)b.push({k:'page',run:1});const st=` style="--c:${n===1?'230px minmax(0,1fr)':`${land?140:152}px repeat(${C.length},minmax(0,1fr))`}"`;
      const G=d.G.map(([g,I])=>[g,I.filter(x=>C.some(r=>x[1][r.i]))]).filter(x=>x[1].length);if(!G.length)continue;
      b.push({k:'ch',h:`<div class="dt dth"${st}><span><b>Deliverable</b></span>${n===1?'<span><b>Specification</b></span>':C.map(r=>`<span><b>${e(r.n)}</b>${r.due?`<small>Due ${e(md(r.due))}${yr(r.due)}</small>`:''}</span>`).join('')}</div>`});
      for(const [g,I] of G){const gh=c=>`<div class="dt dtg"${st}><span>${e(g)}${c?' · Continued':''}</span></div>`;
        I.forEach(([it,V],i)=>{const mark=differ(V);const row=`<div class="dt dtr"${st}><span><b>${e(it)}</b></span>${C.map(r=>{const x=V[r.i];return `<span>${x==='*'?'Required':x?mark(x):'—'}</span>`}).join('')}</div>`;b.push({k:'row',h:(i?'':gh())+row,cont:gh(i>0)+row})})}}
    if(b.length===1)b.push({h:'<p class="syn">No Requirements Yet</p>'});
    return sec({land,run:'Delivery Requirements',b})}

  // ---------- Editor Hand-Off {specs:[[l,v]], drives:[{n,who,where,chk}], reps:[{n,c,sent}], cards:[{n,from,day,on:[]}], cols:[]}
  function handoff(d){const pl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;const st=` style="--n:${d.cols.length}"`;const chH=(c,L,x)=>({k:'ch',h:`<div class="ch ${c}"${x||''}>${L.map(y=>`<span>${e(y)}</span>`).join('')}</div>`});
    const b=[{h:head('Editor Hand-Off',film(),`<b>${pl(d.drives.length,'Drive')}</b>${pl(d.cards.length,'Card')}`)},{h:`<dl class="facts spx">${d.specs.map(([l,v])=>`<dt>${e(l)}</dt><dd>${e(v)}</dd>`).join('')}</dl>`}];
    if(d.drives.length)b.push(barH('Drives'),chH('dv',['','Drive','Who Has It','Where','Last Checked']),...d.drives.map(x=>({k:'row',h:`<div class="row dv">${BX}<b>${e(x.n)}</b><span>${e(x.who)}</span><span>${e(x.where)}</span><span>${e(x.chk)}</span></div>`})));
    b.push(barH('Reports'),chH('rp',['','Report','Covers','Sent']),...d.reps.map(x=>({k:'row',h:`<div class="row rp">${BX}<b>${e(x.n)}</b><span>${e(x.c)}</span>${x.sent?`<span>${e(x.sent)}</span>`:'<span class="not">Not Sent Yet</span>'}</div>`})));
    if(d.cards.length)b.push(barH('Cards'),chH('cd',['','Card','From','Shot On',...d.cols],st),...d.cards.map(x=>({k:'row',h:`<div class="row cd"${st}>${BX}<b>${e(x.n)}</b><span>${e(x.from)}</span><span>Day ${e(x.day)}</span>${x.on.map(o=>o?'<span>Copied</span>':'<span class="not">Not Copied</span>').join('')}</div>`})));
    return sec({run:'Editor Hand-Off',b})}

  // ---------- Post Milestones [{n, d, w, stage, big, open}]: each milestone is a frame on a strip of film
  const STG={Picture:'#9c2f2a',VFX:'#6a2f6b',Color:'#137a80',Sound:'#27508f',Music:'#39703f',Finish:'#a8650a'};
  // drawn on a 48 x 34 frame, in the page's cream (C) on the stage's color (B)
  const C='#fffaf0';const ART={
    clap:B=>`<path d="M9 14h30v15H9z" fill="${C}"/><path d="M8 11 37 4l1.3 4.6L9.3 15.6z" fill="${C}"/><path d="m13 9.9 4 3.8m3.500-5.600 4 3.800m3.500-5.600 4 3.800" stroke="${B}" stroke-width="2.600"/><path d="M12 20h24M20 20v6M28 20v6" stroke="${B}" stroke-width="1.500"/>`,
    splice:B=>`<path d="M5 8h17l-5 18H5zM26 8h17v18H21z" fill="${C}"/><path d="M8 11h2m3 0h2m-7 12h2m3 0h2M29 11h2m3 0h2m3 0h2M26 23h2m3 0h2m3 0h2" stroke="${B}" stroke-width="2.400"/><path d="M25.500 4 18.500 30" stroke="${C}" stroke-width="1.600" stroke-dasharray="3 2"/>`,
    chair:B=>`<path d="M14 5h20v7H14zM13 17h22v4H13z" fill="${C}"/><path d="M15 5v16M33 5v16M15 21l18 9M33 21 15 30M12 30h7m10 0h7" stroke="${C}" stroke-width="2" fill="none"/>`,
    edit:B=>`<path d="M4 8h13v6H4zM19 8h16v6H19zM37 8h7v6h-7zM4 17h21v5H4zM27 17h17v5H27zM10 25h24v4H10z" fill="${C}"/><path d="M26 4v27" stroke="${B}" stroke-width="4"/><path d="M26 4v27M22.500 3h7L26 7.500z" stroke="${C}" stroke-width="1.500" fill="${C}"/>`,
    seats:B=>`<path d="M9 4h30v12H9z" fill="${C}"/><path d="M7 29v-5a3.500 3.500 0 0 1 7 0v5zM17 29v-5a3.500 3.500 0 0 1 7 0v5zM27 29v-5a3.500 3.500 0 0 1 7 0v5zM37 29v-5a3.500 3.500 0 0 1 7 0v5z" fill="${C}" transform="translate(-1.500 1)"/>`,
    lock:B=>`<path d="M14 15h20v15H14z" fill="${C}"/><path d="M18 15v-4a6 6 0 0 1 12 0v4" stroke="${C}" stroke-width="3" fill="none"/><path d="M24 20v5" stroke="${B}" stroke-width="3"/>`,
    drive:B=>`<path d="M5 10h15v15H5zM31 8h12v19H31z" fill="${C}"/><path d="M8 21h5M35 12h4" stroke="${B}" stroke-width="2"/><path d="M21 17.500h7m-3-3.500 3.500 3.500-3.500 3.500" stroke="${C}" stroke-width="2" fill="none"/>`,
    wheels:B=>`<g fill="none" stroke="${C}" stroke-width="2"><circle cx="11" cy="17" r="7"/><circle cx="24" cy="17" r="7"/><circle cx="37" cy="17" r="7"/></g><g fill="${C}"><circle cx="13.500" cy="14.500" r="2"/><circle cx="22" cy="18.500" r="2"/><circle cx="37" cy="20.500" r="2"/></g>`,
    track:B=>`<path d="M7 11V5h7M34 5h7v6M41 23v6h-7M14 29H7v-6" stroke="${C}" stroke-width="2.200" fill="none"/><path d="M24 9v5m0 6v5m-8-8h5m6 0h5" stroke="${C}" stroke-width="2"/><circle cx="24" cy="17" r="2" fill="${C}"/>`,
    wave:B=>`<path d="M6 15v4m4-7v10m4-14v18m4-12v6m4-13v20m4-24v28m4-22v16m4-11v6m4-9v12m4-8v4" stroke="${C}" stroke-width="2.200"/>`,
    mic:B=>`<rect x="19" y="4" width="10" height="16" rx="5" fill="${C}"/><path d="M15 15a9 9 0 0 0 18 0M24 24v5m-6 1h12" stroke="${C}" stroke-width="2.200" fill="none"/>`,
    note:B=>`<path d="M5 8h38M5 13h38M5 18h38M5 23h38M5 28h38" stroke="${C}" stroke-width=".8"/><g fill="${C}"><ellipse cx="18" cy="25" rx="4" ry="3"/><ellipse cx="32" cy="22" rx="4" ry="3"/><path d="M20 7.500 36 4.500v4.500L20 12z"/></g><path d="M21 25V8m14 14V5" stroke="${C}" stroke-width="2"/>`,
    mixer:B=>`<path d="M9 5v24M19 5v24M29 5v24M39 5v24" stroke="${C}" stroke-width="1.600"/><path d="M5 18h8v5H5zM15 9h8v5h-8zM25 14h8v5h-8zM35 7h8v5h-8z" fill="${C}"/>`,
    reel:B=>`<circle cx="22" cy="17" r="13" fill="${C}"/><g fill="${B}"><circle cx="22" cy="9.500" r="3"/><circle cx="29" cy="14.700" r="3"/><circle cx="26.400" cy="23" r="3"/><circle cx="17.600" cy="23" r="3"/><circle cx="15" cy="14.700" r="3"/><circle cx="22" cy="17" r="1.500"/></g><path d="M22 29h21" stroke="${C}" stroke-width="2.400"/>`,
    title:B=>`<path d="M6 5h36v24H6z" fill="none" stroke="${C}" stroke-width="2"/><path d="M15 12h18M12 17h24M18 22h12" stroke="${C}" stroke-width="2.400"/>`,
    caps:B=>`<path d="M6 5h36v24H6z" fill="${C}"/><path d="M11 21h14m3 0h9M15 25h18" stroke="${B}" stroke-width="2.200"/>`,
    check:B=>`<path d="M6 5h36v24H6z" fill="none" stroke="${C}" stroke-width="2"/><path d="m16 17 6 6 11-12" stroke="${C}" stroke-width="3" fill="none"/>`,
    screen:B=>`<path d="M4 14h11v9H4z" fill="${C}"/><circle cx="7" cy="9.500" r="3.500" fill="${C}"/><circle cx="14" cy="10.500" r="2.500" fill="${C}"/><path d="M16 17 35 5v24L16 20z" fill="${C}" opacity=".5"/><path d="M37 3h6v28h-6z" fill="${C}"/><path d="m6 23-2 7m9-7 2 7" stroke="${C}" stroke-width="2"/>`};
  function artOf(x){const n=x.n.toLowerCase();const R=[[/^wrap$/,'clap'],[/picture lock/,'lock'],[/final screening/,'screen'],[/screening/,'seats'],[/director.s cut/,'chair'],[/rough|assembly/,'splice'],[/turnover|ingest|deliver|hand-?off/,'drive'],[/vfx|visual effect|graphic/,'track'],[/title|credit/,'title'],[/caption|subtitle/,'caps'],[/\bqc\b|quality/,'check'],[/adr|voice|loop/,'mic'],[/mix|m&e/,'mixer'],[/score|music|compos/,'note'],[/master|dcp/,'reel'],[/color|conform|grade/,'wheels'],[/sound|dialogue|foley|spotting/,'wave']];
    for(const [r,k] of R)if(r.test(n))return k;return {Picture:'edit',VFX:'track',Color:'wheels',Sound:'wave',Music:'note',Finish:'reel'}[x.stage]||'edit'}
  function milestones(L){const D=(a,b)=>Math.round((D0(b)-D0(a))/864e5),FR=x=>x.big?58:44,ROOM=812;const b=[];
    const yr=x=>String(x.d).slice(0,4);b.push({h:head('Post Milestones',film(),L.length?`<b>${e(md(L[0].d))} – ${e(md(L.at(-1).d))}</b>${yr(L[0])===yr(L.at(-1))?yr(L[0]):yr(L[0])+' – '+yr(L.at(-1))}`:'')});
    if(!L.length){b.push({h:'<p class="syn">No Dates Yet</p>'});return sec({run:'Post Milestones',b})}
    // as many as a page holds; on one page a longer gap means a longer stretch of time
    const pages=[[]];let u=0;L.forEach(x=>{const h=FR(x)+4;if(u+h>ROOM&&pages.at(-1).length){pages.push([]);u=0}pages.at(-1).push(x);u+=h});
    pages.forEach(P=>{const G=P.length-1,used=P.reduce((a,x)=>a+FR(x),0),ex=pages.length>1?0:Math.max(0,ROOM-used-G*4),span=Math.max(1,D(P[0].d,P.at(-1).d));let y=0;const Y=P.map((x,i)=>{if(i)y+=FR(P[i-1])+4+ex*Math.max(0,D(P[i-1].d,x.d))/span;return y});const H=Math.ceil(y+FR(P.at(-1)));
      const col=x=>STG[x.stage]||'#111111';let g=`<rect width="86" height="${H}" fill="#111"/>`;
      // the film between two milestones carries the color of the work that leads to the next one
      P.forEach((x,i)=>{if(!i)return;const a=Y[i-1]+FR(P[i-1]),z=Y[i];for(let q=a+2;q<z-3;q+=(z-a-2)/Math.max(1,Math.round((z-a)/34))){const n=Math.max(1,Math.round((z-a)/34));g+=`<rect x="14" y="${(q).toFixed(1)}" width="58" height="${Math.max(1,(z-a-2)/n-2).toFixed(1)}" fill="${col(x.big?P[i-1]:x)}"/>`}});
      for(let q=5;q<H-6;q+=11)g+=`<rect x="4" y="${q}" width="6" height="6" rx="1.500" fill="${C}"/><rect x="76" y="${q}" width="6" height="6" rx="1.500" fill="${C}"/>`;
      P.forEach((x,i)=>{const h=FR(x),k=(h-4)/34,w=48*k,B=x.big?'#111111':col(x);g+=`<rect x="${x.big?0:13}" y="${(Y[i]+1).toFixed(1)}" width="${x.big?86:60}" height="${h-2}" fill="${x.big?'#111':B}"/><g transform="translate(${(43-w/2).toFixed(1)} ${(Y[i]+2).toFixed(1)}) scale(${k.toFixed(3)})">${ART[artOf(x)](B)}</g>`});
      const rows=P.map((x,i)=>`<div class="mi${x.big?' big':''}" style="top:${Y[i].toFixed(1)}px;height:${FR(x)}px"><span class="d">${e(wd(x.d))}</span><span class="n">${e(x.n)}${x.big?'':`<small style="color:${col(x)}">${e(x.stage)}${x.open?' · Starts':''}</small>`}</span>${x.big?'':`<span class="p">${e(x.w||'')}</span>`}</div>`).join('');
      b.push({h:`<div class="ml" style="height:${H}px"><svg width="86" height="${H}" viewBox="0 0 86 ${H}" aria-hidden="true">${g}</svg>${rows}</div>`})});
    return sec({run:'Post Milestones',b})}
  const NONE=['Props','Wardrobe','Makeup & hair','Set dressing','Vehicles','Special equipment','Sound & music'];
  const SAFE='Safety / NYU level';
  const elsOf=sc=>((S[sc]||{}).els||[]).map(i=>EL[i]).filter(Boolean);
  const cats=()=>ECATS.map(c=>c.name);
  // which departments have something tagged anywhere, for the packet list
  function packets(){const u=new Set();for(const sc in S)elsOf(sc).forEach(x=>u.add(x.cat));return cats().filter(c=>u.has(c)&&!['Background','Featured Extras',SAFE].includes(c))}
  const detOf=(sc,id)=>((S[sc]||{}).eld||{})[id]||{};
  // Print & Reports › Item Notes
  const itN=()=>{try{return prCfg().itn!==false}catch(x){return true}};
  // the Note as it prints beside what is already printed for the item: a sentence that is there word for word is left out
  const bare1=v=>String(v||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim(),sents=v=>String(v||'').split(/\n|(?<=[.!?])\s+/).map(T).filter(Boolean);
  const noteOf=(t,more)=>{const has=new Set([t.a,t.c,t.s,t.k,t.w].concat(more||[]).flatMap(v=>[T(v),...sents(v)]).map(bare1).filter(Boolean));return (!itN()?'':String(t.n||'')).split('\n').filter(l=>!has.has(bare1(l))).map(l=>sents(l).filter(q=>!has.has(bare1(q))).join(' ')).filter(Boolean)};
  const counted=x=>{const c=ECATS.find(y=>y.name===x.cat)||{};return (+x.qty>1)||!!c.auto&&!['Production notes','Light / weather','Permit / insurance','Minors','Intimacy'].includes(x.cat)};
  const lowFirst=(t,i)=>i&&/^[A-Z][a-z]/.test(t)?t[0].toLowerCase()+t.slice(1):t;
  const pgT=n=>{n=+n||0;return ((n>=8?Math.floor(n/8)+' ':'')+(n%8?n%8+'/8':'')).trim()||'0'};
  function bgText(s,sc){const names=elsOf(sc).filter(x=>x.cat==='Background').map(x=>x.name).join(', ')||T((s.d||{}).Background);const n=+s.bg||0;return names?(/^\d/.test(names)||!n?names:n+' '+names):n?n+' Background':''}
  // NYU Special Scene Risk: the scene's own special scene tags (level, risk, note); a plain level typed as an element counts too
  function risks(sc){let ny=false;try{ny=GroveShell.isNYU()}catch(x){}if(!ny)return [];let R=[];try{R=GroveSpecial.items(sc).filter(x=>x.lv).map(x=>({lv:x.lv,risk:x.lab.replace(' — ',': '),note:x.note}))}catch(x){}
    for(const x of elsOf(sc).filter(y=>y.cat===SAFE)){const m=/(?:level|l)\s*([123])/i.exec(x.name)||/^([123])$/.exec(x.name.trim());const lv=m?+m[1]:0;const t=T(x.name.replace(/(?:nyu\s*)?(?:level|\bl)\s*[123]\s*[:·–—-]?\s*/i,''));if(!R.length||t)R.push({lv,risk:t,note:T(((S[sc]||{}).dnote||{})[SAFE])})}
    return R.sort((a,b)=>b.lv-a.lv)}
  function scenes(o){const dep=o.dep||'';const b=[];const day=sc=>{try{return dayOf(dayBoard(),sc)}catch(x){return null}};
    const depN=cap(dep);
    o.scs.forEach((sc,i)=>{const s=S[sc];const by={};elsOf(sc).forEach(x=>(by[x.cat]=by[x.cat]||[]).push(x));const bg=bgText(s,sc);const DN=s.dnote||{},Q=s.qs||{};
      const cast=(s.cast||[]).slice().sort(castCmp).filter(c=>CAST[c]).map(c=>castNo(c)+' - '+String(CAST[c].ch||'').toUpperCase()).concat((by['Featured Extras']||[]).map(x=>x.name.toUpperCase()));
      const slug=[`${T(s.ie)}. ${tc(T(s.set))}`.replace(/\s+[–-]\s+/g,' – '),tc(T(s.dn))].filter(Boolean).join(' – ');const st=T(s.story);const d=day(sc);const iso=d&&DAYS[d]&&DAYS[d].iso;
      const facts=[`<span>${pgT(s.e8)} ${+s.e8===8?'pg':'pgs'}</span>`,st?`<span><i>Story Day</i> ${e(st.replace(/^(day|night)\s*(?=\d)/i,'').replace(/\d+/g,m=>(/NIGHT/i.test(s.dn)?'N':'D')+m))}</span>`:'',s.pg?`<span><i>Script Page${/[-–]/.test(s.pg)?'s':''}</i> ${e(String(s.pg).replace(/\s*[-–]\s*/,' – '))}</span>`:'',s.loc&&!String(s.set).toLowerCase().includes(String(s.loc).toLowerCase())?`<span><i>Location</i> ${e(s.loc)}</span>`:'',o.shoot&&d?`<span><i>Shoot Day</i> ${d}${iso?', '+e(md(iso)):''}</span>`:''].join('');
      if(i)b.push({k:'page'});
      b.push({h:`<div class="tl"><span>${dep?catTag(dep):''}Scene Breakdown${dep?' · '+e(depN):''}</span><em>${e(film())}</em></div>`},
        {h:`<header class="sh"><div class="no" style="background:${stripColor(s)};color:${stripFg(s)}${String(sc).length>3?';font-size:44px':''}">${e(sc)}</div><div><h1${slug.length>52?' class="long"':''}>${slug.split(' – ').map((x,j,a)=>`<span>${e(x)}${j<a.length-1?' –':''}</span>`).join(' ')}</h1><div class="s">${facts}</div></div><div class="ct${cast.length>4?' two':''}">${cast.length?`<span>Cast</span>${cast.map(c=>`<b>${e(c)}</b>`).join('')}`:''}</div></header>`});
      if(T(s.syn))b.push({h:`<p class="syn">${e(T(s.syn))}</p>`});
      if(T(s.setg)||T(s.kreq))b.push({h:`<div class="f5"><div><span>Setting</span><p>${e(s.setg||'')}</p></div><div><span>Key Requirements</span><p>${e(s.kreq||'')}</p></div></div>`});
      const R=risks(sc);const rb=R.length?`<div class="ft"><section class="dc"><h3>${catTag(SAFE)}NYU Special Scene Risk</h3>${R.map(r=>`<div class="nyu${r.lv!==1||r.risk?' big':''}"><div><b class="lv">${r.lv?'L'+r.lv:''}</b></div>${r.lv!==1||r.risk?`<div><span>Risk</span><p>${e(r.risk)}</p></div><div><span>Note</span><p>${e(r.note)}</p></div>`:''}</div>`).join('')}</section></div>`:'';
      const nm=c=>cats().filter(x=>by[x]&&!['Background','Featured Extras',SAFE].includes(x)&&x!==c);
      if(!dep){const cs=nm('');const who=(s.cast||[]).filter(c=>CAST[c]).map(c=>String(CAST[c].ch||'')).filter(Boolean).sort((x,y)=>y.length-x.length);
        const its=c=>{let L=by[c].map(x=>{let w='',n=x.name;if(c==='Wardrobe'){const m=/^(.+?)[’']s\s+(.+)$/.exec(n)||/^(.+?)\s+·\s+(.+)$/.exec(n);if(m){w=m[1];n=m[2]}else{const k=who.find(z=>n.toLowerCase().startsWith(z.toLowerCase()+' '));if(k){w=tc(k);n=n.slice(k.length+1)}}}return {x,w:tc(w),n:n?n[0].toUpperCase()+n.slice(1):n}});
          if(c==='Wardrobe'){const G=[...new Set(L.map(y=>y.w))].sort((p,q)=>(p?0:1)-(q?0:1));L=G.flatMap(g=>L.filter(y=>y.w===g))}
          let wr='';return L.map(({x,w,n})=>{const t=detOf(sc,x.id);const look=[t.a,t.c,t.s,t.k].map(T).filter(Boolean).map(lowFirst).join(', ');const hw=w&&w!==wr?`<h4>${e(w)}</h4>`:'';wr=w;return `${hw}<div class="it im"><span>${counted(x)?x.qty||1:''}</span><div><b>${e(n)}</b>${look?`<p>${e(look)}</p>`:''}${T(t.w)?`<p>${e(T(t.w))}</p>`:''}${noteOf(t).map(l=>`<p>${e(l)}</p>`).join('')}</div></div>`}).join('')};
        const note=c=>T(DN[c])?`<p class="dn">Note: ${e(T(DN[c]))}</p>`:'';
        // a department note with nothing tagged still prints, under its department
        const all=cats().filter(c=>!['Background','Featured Extras',SAFE].includes(c)&&(by[c]||T(DN[c])));
        const L=all.map(c=>({c,n:cap(c),h:(by[c]?its(c):'')+note(c)}));
        // a Featured Extra is named under Cast; one with a note for this scene is listed with it
        const fx=(by['Featured Extras']||[]).filter(x=>noteOf(detOf(sc,x.id)).length);if(fx.length)L.push({c:'Featured Extras',n:'Featured Extras',h:fx.map(x=>`<div class="it im"><span></span><div><b>${e(x.name)}</b>${noteOf(detOf(sc,x.id)).map(l=>`<p>${e(l)}</p>`).join('')}</div></div>`).join('')});
        if(bg){const m=/^(\d+) (.+)$/.exec(bg);const t=m?m[2]:bg;L.push({c:'Background',n:'Background',h:`<div class="it im"><span>${m?m[1]:''}</span><div><b>${e(t[0].toUpperCase()+t.slice(1))}</b>${(by.Background||[]).flatMap((x,i,A)=>noteOf(detOf(sc,x.id)).map(l=>`<p>${A.length>1?e(x.name)+': ':''}${e(l)}</p>`)).join('')}</div></div>`+note('Background')})}
        if(L.length)b.push({cols:L});
        if(T(s.snote))b.push({h:`<p class="sumline">Scene Note: ${e(T(s.snote))}</p>`});if(rb)b.push({h:rb});
        const none=NONE.filter(c=>cats().includes(c)&&!cs.includes(c));if(none.length)b.push({h:`<p class="sumline nt">Nothing Tagged Yet: ${none.map(c=>e(cap(c))).join(', ')}</p>`});
        const ql=cats().concat(Object.keys(Q).filter(c=>!cats().includes(c))).flatMap(c=>(Q[c]||[]).map(T).filter(Boolean).map((q,j)=>`<div class="qr"><span>${j?'':e(cap(c))}</span><b>${e(q)}</b><i></i></div>`)).join('');
        b.push({k:'sub',h:`<div class="qs" data-k="${e(sc)}"><h2 class="h3">Questions</h2>${ql}</div>`},{h:`<div class="wl">${'<i></i>'.repeat(4)}</div>`})}
      else{const it=by[dep]||[];const HD=`<div class="tb">${['Item','Age','Color','Size','Condition','Action'].map(x=>`<div class="h">${x}</div>`).join('')}`;
        const cell=x=>{const t=detOf(sc,x.id);return `<div class="i">${e(x.name)}${counted(x)?`<small>Quantity ${x.qty||1}</small>`:''}</div>${['a','c','s','k','w'].map(f=>`<div>${e(T(t[f]))}</div>`).join('')}${(N=>N.length?`<div class="nt2"><b>Note</b> ${N.map(e).join('<br>')}</div>`:'')(noteOf(t))}`};
        const bl='<div></div>'.repeat(6);const RW=it.map(cell).concat(Array.from({length:it.length?2:4},()=>bl));for(let j=0;j<RW.length;j+=7)b.push({h:HD+RW.slice(j,j+7).join('')+'</div>'});
        if(T(DN[dep]))b.push({h:`<p class="sumline">Note: ${e(T(DN[dep]))}</p>`});
        const q=(Q[dep]||[]).map(T).filter(Boolean);b.push({k:'sub',h:'<h2 class="h3">Questions</h2>'},{h:`<div>${q.map(z=>`<div class="qq"><b>${e(z)}</b><i></i></div>`).join('')}<div class="wl"><i></i><i></i></div></div>`});
        const ot=nm(dep).map(c=>({c,n:cap(c),h:by[c].map(x=>`<div class="it s">${e(x.name)}</div>`).join('')}));if(bg)ot.push({c:'Background',n:'Background',h:`<div class="it s">${e(bg)}</div>`});if(T(s.snote))ot.push({n:'Scene Note',h:`<div class="it s">${e(T(s.snote))}</div>`});
        if(ot.length)b.push({k:'sub',h:'<h2 class="h3">Other Departments</h2>'},{cols:ot});if(rb)b.push({h:rb});
        b.push({k:'sub',h:`<div class="qs" data-k="${e(sc)}"><h2 class="h3">Notes</h2></div>`},{h:'<div class="wl"><i></i></div>'})}});
    if(!b.length)b.push({h:head('Scene Breakdown',film(),'')},{h:'<p class="syn">No Scenes Yet</p>'});
    return sec({run:'Scene Breakdown'+(dep?' · '+depN:''),b,
      // the last line stays at the foot of the page; blank lines fill the room above it
      fill(p){const c=p.querySelector('.pgc');const rn=c.querySelector('.hz-run span'),no=c.querySelector('.hz-sh .hz-no');if(no)this.at=no.textContent;if(rn&&this.at)rn.textContent+=' · Scene '+this.at;
        const nt=c.querySelector('.hz-nt'),lim=916-(nt?nt.offsetHeight+10:0);if(nt)nt.remove();const w=c.lastElementChild&&c.lastElementChild.classList.contains('hz-wl')?c.lastElementChild:null;
        if(w)while(w.offsetTop+w.offsetHeight+27<=lim)w.insertAdjacentHTML('beforeend','<i></i>');if(nt){nt.classList.add('hz-at');c.appendChild(nt)}}})}

  // ---------- ADR List [{who, as, date, time, at, by, L:[{sc, l, why, at}]}]: a page for each session, for the room
  function adr(A){if(!A.length)return '';const plus=s=>{try{const x=S[s]||S[String(s).toUpperCase()];return x?tc(T(x.set)):''}catch(z){return ''}};
    return A.map(x=>{const b=[{h:head('ADR List',film(),`<b class="fn">${e(x.who||'Actor')}</b>${x.as?`<span class="ras">as ${e(tc(x.as))}</span>`:''}`)},
      {h:`<div class="rses"><div><span>Recording Session</span>${x.date?`<b>${e(wd(x.date))}</b>${x.time?`<p>${e(x.time)}</p>`:''}`:'<i></i>'}</div><div><span>Where</span>${T(x.at)?`<p>${e(x.at)}</p>`:'<i></i>'}</div><div><span>Recorded By</span>${T(x.by)?`<p>${e(x.by)}</p>`:'<i></i>'}</div></div>`}];
      const L=x.L.filter(l=>T(l.l)).map((l,i)=>[l,i]).sort((p,q)=>(T(p[0].sc)?0:1)-(T(q[0].sc)?0:1)||scCmp(T(p[0].sc)||'0',T(q[0].sc)||'0')||p[1]-q[1]).map(y=>y[0]);let was=null;
      L.forEach(l=>{const sc=T(l.sc),first=was===null||sc!==was;was=sc;const h=(a,c)=>`<div class="ral${a?' a':''}"><h3>${a&&sc?`Scene ${e(sc)}<small>${e(plus(sc))}${c?', Continued':''}</small>`:''}</h3><div><q>${e(l.l)}</q>${T(l.why)||T(l.at)?`<div class="rwy"><span>${T(l.why)?`<b>Why:</b> ${e(l.why)}`:''}</span><span>${T(l.at)?`<b>In the Cut (min:sec):</b> ${e(l.at)}`:''}</span></div>`:''}<div class="rgt"><span>Good Take</span><span>Notes</span></div></div></div>`;b.push({k:'row',h:h(first),cont:h(1,!first)})});
      return sec({run:'ADR List, '+(x.who||'Actor'),b})}).join('')}

  // ---------- Elements List {dep}: '' = every department, with the summary first; a department prints only its own list
  const place=sc=>tc(T((S[sc]||{}).set)).split(/\s+[–-]\s+/)[0];const slugN=sc=>tc(T((S[sc]||{}).set)).replace(/\s+[–-]\s+/g,' – ');
  const usedBy=(sc,id)=>(detOf(sc,id).ub||[]).map(ubName).filter(Boolean);
  function elements(o){const dep=o.dep||'';const b=[],tail=[],plur=(n,w)=>`${n} ${w}${n===1?'':'s'}`;const scs=Object.keys(S).filter(k=>!S[k].cut).sort(scCmp),ds=Object.keys(DAYS).map(Number).sort((p,q)=>p-q);
    const on={};for(const d of ds)for(const y of dayBoard()[d]||[])if(y.t==='STRIP'){const k=String(y.sc);(on[k]=on[k]||[]).includes(d)||on[k].push(d)}
    const iso=d=>DAYS[d]&&DAYS[d].iso,all=Object.values(EL).map(x=>({x,id:x.id,n:x.name,q:+x.qty||1,cat:x.cat,sc:scs.filter(k=>(S[k].els||[]).includes(x.id))}));all.forEach(x=>x.days=[...new Set(x.sc.flatMap(k=>on[k]||[]))].sort((p,q)=>p-q));
    const cs=cats().filter(c=>all.some(x=>x.cat===c)&&(!dep||c===dep)),of=c=>all.filter(x=>x.cat===c).sort((p,q)=>p.n.localeCompare(q.n,undefined,{numeric:true}));const qn=x=>x.q>1?` (${x.q}x)`:'';
    const I=ds.map(iso).filter(Boolean),yr=s=>s.slice(0,4),span=I.length?`Shooting ${md(I[0])}${yr(I[0])===yr(I.at(-1))?'':', '+yr(I[0])}${I.length>1?' to '+md(I.at(-1)):''}, ${yr(I.at(-1))}`:'';
    b.push({h:head('Elements List',film(),`<b${dep?' class="fn"':''}>${e(dep?cap(dep):'All Departments')}</b>${e(span)}`)});
    if(!dep&&all.length){
      // one block a shoot day: when and where, then what it needs by name, the busiest department first
      const top=c=>`<div class="lsm"><h2>Production Summary${c}</h2><span>${plur(all.length,'Element')}, ${plur(ds.length,'Shoot Day')}</span></div>`;b.push({k:'ch',h:top(''),again:top(' · Continued')});
      ds.forEach(d=>{const X=all.filter(x=>x.days.includes(d)),at=[...new Set(scs.filter(k=>(on[k]||[]).includes(d)).map(place))].filter(Boolean),G=cs.map(k=>[k,of(k).filter(x=>x.days.includes(d))]).filter(g=>g[1].length).sort((p,q)=>q[1].length-p[1].length);
        // a very full day carries onto the next page with its name
        const CH=[];let n=0,cur=[];G.forEach(g=>{for(let i=0;i<g[1].length;i+=36){const part=g[1].slice(i,i+36);if(n+part.length+1>100){CH.push(cur);cur=[];n=0}cur.push([g[0],part,g[1].length]);n+=part.length+1.6}});CH.push(cur);
        CH.forEach((g0,i)=>b.push({k:'row',h:`<div class="ldy"><div><h3>Day ${d}</h3>${i?'<p>Continued</p>':`${iso(d)?`<b>${e(wd(iso(d)))}</b>`:''}${at.map(p=>`<p>${e(p)}</p>`).join('')}<p class="n">${plur(X.length,'Element')}</p>`}</div><div class="ldg">${g0.map(([k,L,N])=>`<div><b class="ldt">${catTag(k)}${e(cap(k))}</b>${L.map(x=>`<p${N>1?' class="bu"':''}>${e(x.n)}${qn(x)}</p>`).join('')}</div>`).join('')}</div></div>`}))});
      const m=all.filter(x=>x.days.length>1).sort((p,q)=>q.days.length-p.days.length||p.n.localeCompare(q.n)),z=all.filter(x=>!x.days.length);
      const tag=x=>`<span>${catTag(x.cat)}${e(cap(x.cat))}</span><span><b>${e(x.n)}</b>${qn(x)}</span>`;
      const places=x=>[...new Set(x.sc.filter(k=>on[k]).sort((p,q)=>Math.min(...on[p])-Math.min(...on[q])||scCmp(p,q)).map(place))].filter(Boolean);
      const cond=x=>{const D=new Map();x.sc.forEach(k=>{const c=T(detOf(k,x.id).k);if(c)(on[k]||[]).forEach(d=>{D.has(d)||D.set(d,new Set());D.get(d).add(c)})});return [...D].sort((p,q)=>p[0]-q[0]).flatMap(([d,c])=>[...c].map(t=>`<p><b>Day ${d}</b> ${e(t)}</p>`)).join('')};
      if(m.length){const hd=c=>`<div class="lwk"><h3>Multi-Day Elements${c}</h3><div class="lwr lwh lmd">${['Department','Item','Days','Locations','Condition by Day'].map(h=>`<span>${h}</span>`).join('')}</div></div>`;tail.push({k:'page',run:1},{k:'ch',h:hd(''),again:hd(' · Continued')});m.forEach(x=>tail.push({k:'row',h:`<div class="lwr lmd">${tag(x)}<span>${x.days.join(', ')}</span><span>${places(x).map(p=>`<p>${e(p)}</p>`).join('')}</span><span>${cond(x)}</span></div>`}))}
      // nothing here has a shoot day, so it waits at the very back, in its own small box
      for(let i=0;i<z.length;i+=20)tail.push({k:'box',h:`<div class="lun"><h3>Unscheduled Elements${i?' · Continued':''}</h3><div class="lwr lwh"><span>Department</span><span>Item</span><span>Scenes</span></div>${z.slice(i,i+20).map(x=>`<div class="lwr">${tag(x)}<span>${x.sc.length?e(x.sc.join(', ')):'Not in a Scene Yet'}</span></div>`).join('')}</div>`});
      b.push({k:'page',run:1})}
    cs.forEach(k=>{const L=of(k);if(!dep)b.push({k:'bar',h:`<div class="ldpt">${catTag(k)}<b>${e(cap(k))}</b><span>${plur(L.length,'Element')}</span></div>`});
      L.forEach(x=>{const nt=(itN()?String(x.x.notes||''):'').split('\n').map(T).filter(Boolean),f=Object.entries(x.x.f||{}).filter(q=>T(q[1])),go=(x.x.links||[]).map(l=>l.name).filter(g=>g&&!nt.join(' ').toLowerCase().includes(String(g).toLowerCase()));
        const nm=c=>`<div class="len"><b>${e(x.n)}${c?' <em>Continued</em>':''}</b>${!c&&x.q>1?` <span class="lqn">(${x.q}x)</span>`:''}${c?'':nt.map(t=>`<p>${e(t)}</p>`).join('')+f.map(q=>`<p>${e(cap(q[0]))}: ${e(q[1])}</p>`).join('')+(go.length?`<p>Goes with: ${go.map(e).join(', ')}</p>`:'')}</div>`;
        const us=sc=>{const t=detOf(sc,x.id),u=usedBy(sc,x.id),look=[t.a,t.c,t.s,t.k].map(T).filter(Boolean).map(lowFirst).join(', '),R=[['Used By',u.join(', ')],['Action',T(t.w)],['Details',look],['Note',noteOf(t,String(x.x.notes||'').split('\n')).join(' ')]].filter(q=>q[1]),two=u.length&&T(t.w)&&u.join(', ').length<34;return R.length?`<div class="lus">${R.map(q=>`<small>${q[0]}</small><span${two&&!['Details','Note'].includes(q[0])?'':' class="lfw"'}>${e(q[1])}</span>`).join('')}</div>`:''};
        const ln=sc=>sc==null?'<div class="les"><span class="lno">Not in a Scene Yet</span></div>':`<div class="les"><div>Scene ${e(sc)}, ${e(slugN(sc))}</div>${on[sc]?`<span>${on[sc].map(d=>`<b>Day ${d}</b>${iso(d)?' '+e(wd(iso(d))):''}`).join('<br>')}</span>`:'<span class="lno">No Shoot Day Yet</span>'}${us(sc)}</div>`;
        const R=x.sc.length?x.sc:[null];for(let i=0;i<R.length;i+=6){const inr=R.slice(i,i+6).map(ln).join('');b.push({k:'row',h:`<div class="ler${i?' m':''}">${i?'<div></div>':nm()}<div>${inr}</div></div>`,cont:`<div class="ler">${nm(i>0)}<div>${inr}</div></div>`})}})});
    b.push(...tail);if(!cs.length)b.push({h:`<p class="syn">${dep?'Nothing in This Department Yet':'No Elements Yet'}</p>`});
    return sec({run:'Elements List'+(dep?', '+cap(dep):''),b})}

  // ---------- the scene panel's typed parts (Schedule › a scene › Elements)
  const FLD=[['a','Age'],['c','Color'],['s','Size'],['k','Condition'],['w','Action']];
  const q1=v=>e(JSON.stringify(v));
  const openS={};
  const save=()=>{try{saveSoon()}catch(x){}};
  function setBox(sc){const s=S[sc];return `<div class="shsec"><div class="f"><label>Setting</label><textarea rows="2" onchange="GroveHouse.put(${q1(sc)},'setg',this.value)">${e(s.setg||'')}</textarea></div><div class="f" style="margin-top:8px"><label>Key Requirements</label><textarea rows="2" onchange="GroveHouse.put(${q1(sc)},'kreq',this.value)">${e(s.kreq||'')}</textarea></div></div>`}
  const dt=(sc,k,t,n,body)=>`<details class="ngrp" ${openS[k]?'open':''} ontoggle="GroveHouse.fold(${q1(k)},this.open)"><summary><b>${t}</b>${n?' · '+n:''}</summary>${body}</details>`;
  const sumOf=t=>FLD.map(([k])=>T(t[k])).filter(Boolean).concat((t.ub||[]).map(ubName).filter(Boolean),T(t.n)||[]).join(', ');
  /* Used By: who handles the item in this scene, picked from the production's own people (a cast member 'c:<key>', a Featured Extra,
     Background or Stunts element 'e:<id>'), so a rename shows everywhere. A name nobody has asks first, then makes the element and adds
     it to this scene only. It never makes a link: a linked element joins every scene the first one is in. */
  const PEOPLE=()=>cats().filter(c=>['Featured Extras','Background','Stunts'].includes(CATKEY[c]));
  function ubName(r){const [k,v]=[String(r).slice(0,1),String(r).slice(2)];if(k==='c')return CAST[v]?tc(T(CAST[v].ch)):'';return EL[v]?EL[v].name:''}
  let ubNew=null;
  function ubOpts(sc,id,q){const lo=q.toLowerCase(),has=new Set(detOf(sc,id).ub||[]),s=S[sc]||{};const C=Object.keys(CAST).sort(castCmp).map(k=>({v:'c:'+k,t:tc(T(CAST[k].ch)),s:'Cast',here:(s.cast||[]).map(String).includes(String(k))})),P=PEOPLE().flatMap(c=>Object.values(EL).filter(x=>x.cat===c&&x.id!==id).sort((a,b)=>a.name.localeCompare(b.name)).map(x=>({v:'e:'+x.id,t:x.name,s:cap(c),here:(s.els||[]).includes(x.id)})));
    const A=C.concat(P).filter(o=>o.t),L=A.filter(o=>!has.has(o.v)&&o.t.toLowerCase().includes(lo));const out=L.filter(o=>o.here).map(o=>({...o,head:'In This Scene'})).concat(L.filter(o=>!o.here).map(o=>({...o,head:'Everyone Else'})));
    if(q&&!A.some(o=>o.t.toLowerCase()===lo))out.push({mk:q,t:`+ Create “${q}”`,head:''});return out}
  const ubSet=(sc,id,f)=>{const s=S[sc];if(!s)return;s.eld=s.eld||{};const t=s.eld[id]=s.eld[id]||{};const L=f((t.ub||[]).slice());if(L.length)t.ub=L;else delete t.ub;if(!Object.keys(t).length)delete s.eld[id];if(!Object.keys(s.eld).length)delete s.eld};
  const arg2=a=>{const i=a.indexOf('|');return [a.slice(0,i),a.slice(i+1)]};
  if(window.GrovePick)GrovePick.reg('usedby',{only:1,opts:(a,q)=>ubOpts(...arg2(a),q),
    pick(a,o){const [sc,id]=arg2(a);if(o.mk){ubNew={sc,id,n:o.mk};render();setTimeout(()=>{const x=document.getElementById('ubCat');if(x){x.focus({preventScroll:true});x.scrollIntoView({block:'nearest'})}},30);return false}ubSet(sc,id,L=>L.includes(o.v)?L:L.concat(o.v));render()},
    back(a){const [sc,id]=arg2(a);if(!(detOf(sc,id).ub||[]).length)return false;ubSet(sc,id,L=>L.slice(0,-1));render()}});
  function ubBox(sc,x){const a=sc+'|'+x.id,L=(detOf(sc,x.id).ub||[]).map(r=>[r,ubName(r)]).filter(y=>y[1]);const mk=ubNew&&ubNew.sc===String(sc)&&ubNew.id===x.id?ubNew:null;
    return `<div class="all hz-ub"><label for="ub${e(a)}">Used By</label>${GroveSD.exBox(sc,x.id,'ub')}<div class="gpk-b">${L.map(([r,n])=>`<span class="gpk-c">${e(n)}<button type="button" aria-label="Remove ${e(n)}" onclick="GroveHouse.ubDel(${q1(sc)},${q1(x.id)},${q1(r)})">✕</button></span>`).join('')}<input id="ub${e(a)}" class="gpk" role="combobox" aria-expanded="false" autocomplete="off" data-src="usedby" data-arg="${e(a)}" data-k="ub|${e(a)}" value="${mk?e(mk.n):''}"></div>${mk?`<div class="gpk-n"><b>Create “${e(mk.n)}”?</b><select id="ubCat" aria-label="Department for the new element">${PEOPLE().map(c=>`<option value="${e(c)}">${e(cap(c))}</option>`).join('')}</select><button type="button" class="btn sm or" onclick="GroveHouse.ubMake()">Create and Add to Scene ${e(sc)}</button><button type="button" class="btn sm" onclick="GroveHouse.ubMake(1)">Cancel</button></div>`:''}</div>`}
  function detBox(sc){const L=elsOf(sc).filter(x=>x.cat!==SAFE),who=x=>['Background','Featured Extras'].includes(x.cat);const Q=S[sc].qs||{};const nQ=Object.values(Q).flat().filter(x=>T(x)).length;const nD=L.filter(x=>sumOf(detOf(sc,x.id))).length,wt=x=>{const t=detOf(sc,x.id);return t.nN||t.ubN?GroveSD.exMark:''};
    const items=cats().filter(c=>L.some(x=>x.cat===c)).map(c=>`<div class="hz-sg">${e(cap(c))}</div>`+L.filter(x=>x.cat===c).map(x=>{const t=detOf(sc,x.id);const k=sc+'|'+x.id;return `<details class="hz-si" ${openS[k]?'open':''} ontoggle="GroveHouse.fold(${q1(k)},this.open)"><summary><b>${e(x.name)}${wt(x)}</b><span>${e(sumOf(t))}</span></summary><div class="hz-sf">${(who(x)?[]:FLD).map(([f,l])=>`<label class="${f==='w'?'all':''}">${l}<input value="${e(t[f]||'')}" data-k="${e(k)}" data-f="${f}" onchange="GroveHouse.det(${q1(sc)},${q1(x.id)},'${f}',this.value)"></label>`).map((h,i)=>FLD[i][0]==='w'?ubBox(sc,x)+h:h).join('')}<div class="all hz-nt1"><label for="nt${e(k)}">Note</label>${GroveSD.exBox(sc,x.id,'n')}<textarea id="nt${e(k)}" rows="2" data-k="${e(k)}" data-f="n" onchange="GroveHouse.det(${q1(sc)},${q1(x.id)},'n',this.value)">${e(t.n||'')}</textarea></div></div></details>`}).join('')).join('');
    const DQ=cats().filter(c=>!['Background','Featured Extras',SAFE].includes(c));const uQ=DQ.filter(c=>(Q[c]||[]).length);
    const qs=uQ.map(c=>`<div class="hz-sg">${e(cap(c))}</div>`+Q[c].map((t,i)=>`<div class="hz-sq"><textarea rows="2" aria-label="Question ${i+1} for ${e(cap(c))}" data-k="${e(sc+c)}" data-f="${i}" onchange="GroveHouse.ask(${q1(sc)},${q1(c)},${i},this.value)">${e(t)}</textarea><button type="button" aria-label="Remove question ${i+1} for ${e(cap(c))}" onclick="GroveHouse.unask(${q1(sc)},${q1(c)},${i})">✕</button></div>`).join('')).join('');
    return `<div class="shsec hz-sp">${L.length?dt(sc,'det','Item Details',(nD?`${nD} of ${L.length}`:'')+(L.some(wt)?GroveSD.exMark:''),items):''}${dt(sc,'qs','Questions',nQ||'',qs+`<select class="adddept" aria-label="Add a question" onchange="if(this.value)GroveHouse.addQ(${q1(sc)},this.value)"><option value="">+ Question For…</option>${DQ.map(c=>`<option value="${e(c)}">${e(cap(c))}</option>`).join('')}</select>`)}</div>`}
  {const s=document.createElement('style');s.textContent=`.hz-sp{display:flex;flex-direction:column;gap:8px}.hz-sg{font:900 12px Lato,sans-serif;margin:10px 0 4px;color:#111}.hz-si{border:1px solid #ddd6c9;background:#fff;margin-bottom:4px}.hz-si>summary{cursor:pointer;padding:7px 9px;display:flex;gap:10px;align-items:baseline;font-size:13px;color:#111;list-style:none}.hz-si>summary::-webkit-details-marker{display:none}.hz-si>summary b{flex:none;max-width:60%}.hz-si>summary span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px}
.hz-sf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:2px 9px 10px}.hz-sf label{font:700 11.5px Lato,sans-serif;color:#111;min-width:0}.hz-sf .all{grid-column:1/-1}.hz-sf input,.hz-sf textarea,.hz-sq textarea{display:block;width:100%;box-sizing:border-box;margin-top:3px;border:1px solid #c9c0b0;background:#fff;padding:5px 7px;font:400 13px Lato,sans-serif;color:#111}
.hz-sq{display:flex;gap:6px;align-items:flex-start;margin-bottom:6px}.hz-sq textarea{margin:0;flex:1;min-width:0}.hz-sq button{border:0;background:none;color:#111;font-size:14px;cursor:pointer;padding:6px}.hz-sp .ngrp>summary{cursor:pointer}
.hz-sf .csug{margin:3px 0 0}@media(max-width:700px){.hz-sf input,.hz-sf textarea,.hz-sq textarea{font-size:16px}.hz-sf{grid-template-columns:minmax(0,1fr)}.hz-si>summary{flex-wrap:wrap}.hz-si>summary b{max-width:100%}
#main:has(.sheetv){padding:12px 10px 40px}.sheetv{display:block!important}.sheetv .slist{position:static!important;max-height:190px;overflow:auto;margin-bottom:12px}.sheetv .sheet{min-width:0}.sheetv .shb,.sheetv .shh{padding:12px 10px}.hz-sp .adddept{max-width:100%}.sheetv .shmeta{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}.sheetv .shh>div:first-child{flex-wrap:wrap;gap:4px}}`;document.head.appendChild(s)}
  // the Elements tab: Setting under the synopsis, item details and questions under the departments
  if(typeof sheetTab==='function'){const _st=sheetTab;sheetTab=function(sc,E){let h=_st(sc,E);if(curTab(sc)!=='Breakdown'||!S[sc])return h;
    const k='<div class="shsec"><h3>Cast, Featured Extras and Background';const i=h.indexOf(k);h=i<0?h+setBox(sc):h.slice(0,i)+setBox(sc)+h.slice(i);return h+detBox(sc)}}
  // two elements merged into one: the details typed on either are kept, the people and notes together
  const moved=(from,to)=>GroveSD.exMoved(from,to);
  if(typeof elMerge==='function'){const _m=elMerge;elMerge=function(a,b){const r=_m(a,b);if(EL[a]&&!EL[b])moved(b,a);else if(EL[b]&&!EL[a])moved(a,b);save();return r}}

  window.GroveHouse={css(c,raw){const s=document.createElement('style');s.textContent=pre(c)+(raw||'');document.head.appendChild(s)},elements,adr,usedBy,ubName,
    ubDel(sc,id,r){ubSet(sc,id,L=>L.filter(x=>x!==r));render();GrovePick.focus('ub|'+sc+'|'+id,20)},
    ubMake(no){const m=ubNew;if(!m)return;const c=document.getElementById('ubCat');ubNew=null;if(!no&&c){const x=elFind(c.value,m.n,true);if(x){const s=S[m.sc];s.els=s.els||[];if(!s.els.includes(x.id))s.els.push(x.id);syncD(m.sc);elMerges=null;ubSet(m.sc,m.id,L=>L.includes('e:'+x.id)?L:L.concat('e:'+x.id))}}render();GrovePick.focus('ub|'+m.sc+'|'+m.id,20)},
    vars,plain,wrap,wrapOf,wrapPage,cnt,plur,blank,stage,festival,screening,requirements,ttl,sec,lay,foot,opt,on,toggles,theme,contact,needs,chain,scenes,todo,returns,closeout,handoff,milestones,packets,risks,loadDir,vendor,moved,film,tc,cap,md,wd,dy,e,_docs:DOCS,
    fold(k,v){openS[k]=!!v},
    put(sc,k,v){if(!S[sc])return;v=String(v).replace(/\s+$/,'');if(v)S[sc][k]=v;else delete S[sc][k];render()},
    det(sc,id,f,v){const s=S[sc];if(!s)return;s.eld=s.eld||{};const t=s.eld[id]=s.eld[id]||{};v=f==='n'?String(v).trim():T(v);if(v)t[f]=v;else delete t[f];if(!Object.keys(t).length)delete s.eld[id];if(!Object.keys(s.eld).length)delete s.eld;render()},
    addQ(sc,c){const s=S[sc];if(!s)return;s.qs=s.qs||{};(s.qs[c]=s.qs[c]||[]).push('');openS.qs=true;render();setTimeout(()=>{const L=document.querySelectorAll('.hz-sq textarea');for(const x of L)if(x.dataset.k===sc+c&&+x.dataset.f===s.qs[c].length-1){x.focus();break}},30)},
    ask(sc,c,i,v){const s=S[sc];if(!s||!s.qs||!s.qs[c])return;s.qs[c][i]=T(v);render()},
    unask(sc,c,i){const s=S[sc];if(!s||!s.qs||!s.qs[c])return;s.qs[c].splice(i,1);if(!s.qs[c].length)delete s.qs[c];if(!Object.keys(s.qs).length)delete s.qs;render()}};
})();
