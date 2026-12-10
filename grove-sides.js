/* The Grove · On-Set Paperwork · Sides.
   The day's scenes as script pages for set: half-page (two to a landscape sheet) or full page; scene numbers in both
   margins; scenes on a shared page that aren't in the set are crossed out; optional lined brackets of the day's shots
   ("B · MCU"); revision color from the linked Script Desk draft (or picked here). A Full set for the day plus a set per
   cast member with only their scenes. Settings live in the paperwork setup record (oscfg.sides):
   {fmt:'half'|'full', lined:bool, rev:'' (= Script Desk's), on:{all:bool, c<castId>:bool}, n:{set:copies}}.
   Opened from On-Set Paperwork → Sides, The Day's Packet (printed with the packet) and each Call Sheets day. */
(function(){
'use strict';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=s=>`'${String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'")}'`;
// revision colors in Script Desk's order (industry order)
const REVS=[['White','#ffffff'],['Blue','#a9c8ec'],['Pink','#f5b8cb'],['Yellow','#f6e27a'],['Green','#b4dcab'],['Goldenrod','#e3b24f'],['Buff','#efdcb4'],['Salmon','#f4a98f'],['Cherry','#e0556b'],['Tan','#cfae86']];
const K=()=>GroveOnset._k;

function opts(){const c=K().cfg().sides||{};return {fmt:c.fmt||'half',lined:!!c.lined,rev:c.rev||'',on:c.on||{},n:c.n||{}}}
function sdRev(){try{const d=String((typeof PROD!=='undefined'&&PROD&&PROD.sd&&PROD.sd.draft)||'').toLowerCase();return (REVS.find(([n])=>d.includes(n.toLowerCase()))||[''])[0]}catch(x){return ''}}
function rev(){const o=opts();const n=o.rev||sdRev();const r=REVS.find(x=>x[0]===n);return r&&r[0]!=='White'?r:null}

// ---- the script as pages: every scene's text split at its page breaks, in script order; pg -> [chunks]
const cmp=(x,y)=>typeof scCmp==='function'?scCmp(x,y):String(x).localeCompare(String(y),undefined,{numeric:true});
function chunks(sc){const R=SCRIPTS[sc];if(!R||!R.text)return [];const txt=R.text;const L=GroveLined.lines(sc);
  const br=(R.brk&&R.brk.length?R.brk:[[0,String((S[sc]||{}).pg||'').split('-')[0]]]).slice().sort((x,y)=>x[0]-y[0]);
  const nb=off=>txt.slice(0,off).split('\n').filter(l=>l.trim()).length;
  return br.map(([o,pg],i)=>{const a0=i===0?0:nb(o),b0=i+1<br.length?nb(br[i+1][0])-1:L.length-1;return {sc:String(sc),pg:String(pg||''),a:a0,b:b0,L}}).filter(c=>c.b>=c.a)}
function pageMap(){const M=new Map();for(const sc of Object.keys(SCRIPTS).filter(k=>S[k]&&!S[k].cut).sort(cmp))for(const c of chunks(sc)){const k=c.pg||('sc'+sc);if(!M.has(k))M.set(k,[]);M.get(k).push(c)}return M}

// ---- the day
function dayScenes(d){const out=[];for(const r of (BOARD[d]||[]))if(r.t==='STRIP'&&r.sc!=null&&S[r.sc]&&!out.includes(String(r.sc)))out.push(String(r.sc));return out}
function dayShots(d){let L=[];try{if(window.GroveLive&&GroveLive.has(d)){const P=GroveLive.planned(d);if(P)L=P.map(p=>p.sh)}}catch(x){}
  if(!L.length)try{if(SEQ.days&&SEQ.days[d])L=seqCalc(d).rows.filter(o=>o.sh&&!o.missing).map(o=>o.sh)}catch(x){}
  return L.filter(Boolean)}
function sets(d){const sc=dayScenes(d);const out=[{id:'all',name:'Full set',sub:'',scenes:sc}];const ks=[];
  for(const s of sc)for(const k of (S[s].cast||[]))if(CAST[k]&&!ks.includes(+k))ks.push(+k);
  ks.sort((x,y)=>x-y).forEach(k=>out.push({id:'c'+k,name:CAST[k].ch,sub:CAST[k].actor||'',scenes:sc.filter(s=>(S[s].cast||[]).map(Number).includes(k))}));
  return out}
const setOn=(o,id)=>o.on[id]!=null?!!o.on[id]:true;
const copies=(o,id)=>Math.max(1,Math.min(50,+o.n[id]||1));
const tag=sh=>{const t=(Array.isArray(sh.type)?sh.type:[sh.type]).filter(Boolean)[0];return sh.sh+(t?' · '+t:'')};

// ---- one script page
function chunkHTML(c,inSet,shots){const sl=c.L.slice(c.a,c.b+1);
  const mine=inSet?shots.filter(x=>String(x.sc)===c.sc&&x.ln&&x.ln.length):[];
  // bracket lanes: shots whose lines don't overlap share one
  const lane=[],items=[];for(const x of mine){const rs=x.ln.filter(r=>!(r.b<c.a||r.a>c.b));if(!rs.length)continue;const lo=Math.min(...rs.map(r=>r.a)),hi=Math.max(...rs.map(r=>r.b));let k=0;
    while(lane[k]&&lane[k].some(([p,q])=>!(hi<p-1||lo>q+1)))k++;(lane[k]=lane[k]||[]).push([lo,hi]);items.push({x,k,rs})}
  let h=`<div class="sxc${inSet?'':' xo'}" style="grid-template-columns:3.2em minmax(0,1fr) 3.2em${lane.length?` repeat(${lane.length},3.4em)`:''}">`;
  sl.forEach((l,j)=>{const i=c.a+j;const row=j+1;const sp=j>0&&!(l.k==='dlg'||l.k==='par')?' sp':'';
    const num=l.k==='slug'&&i===0?`<b>${e(c.sc)}</b>`:'';
    h+=`<div class="sxn" style="grid-row:${row};grid-column:1">${num}</div><div class="sxl k-${l.k}${sp}" style="grid-row:${row};grid-column:2">${e(l.t)}</div><div class="sxn r" style="grid-row:${row};grid-column:3">${num}</div>`});
  for(const {x,k,rs} of items)for(const r of rs){const f=Math.max(r.a,c.a)-c.a+1,t=Math.min(r.b,c.b)-c.a+2;
    h+=`<div class="sxb${r.a<c.a?' ot':''}${r.b>c.b?' ob':''}" style="grid-row:${f}/${t};grid-column:${4+k}" title="${e(x.sc+x.sh)}"><span>${e(tag(x))}</span></div>`}
  if(!inSet)h+=`<svg class="sxx" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0L100 100M100 0L0 100" stroke="#111" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>`;
  return h+'</div>'}
function pageHTML(pg,list,set,d,o,shots){const R=rev();const dt=(DAYS[d]||{}).date||'';const title=(typeof PROD!=='undefined'&&PROD&&PROD.title)||'';
  return `<div class="sxp${R?' rv':''}"${R?` style="--rc:${R[1]}"`:''}><div class="sxh"><span>${e(title)}</span><span>Sides · Day ${d}${dt?' · '+e(dt):''}</span><span>${e(set.name)}${set.sub?' · '+e(set.sub):''}</span></div>
    <div class="sxtop">${R?`<span class="sxrv">${e(R[0])} rev.</span>`:'<span></span>'}<span class="sxpg">${/^sc/.test(pg)?'':e(pg)+'.'}</span></div>
    ${list.map(c=>chunkHTML(c,set.scenes.includes(c.sc),o.lined?shots:[])).join('')}</div>`}

// the printable sections for a day: every chosen set, its copies, in order
function build(d,only){const o=opts();const M=pageMap();const shots=dayShots(d);const half=o.fmt!=='full';let h='';
  for(const set of sets(d)){if(only?only!==set.id:!setOn(o,set.id))continue;if(!set.scenes.length)continue;
    const pages=[];for(const [pg,list] of M)if(list.some(c=>set.scenes.includes(c.sc)))pages.push(pageHTML(pg,list,set,d,o,shots));
    if(!pages.length)continue;
    const n=only?1:copies(o,set.id);
    for(let i=0;i<n;i++){
      if(half){let b='';for(let j=0;j<pages.length;j+=2)b+=(j?'<div class="prbreak"></div>':'')+`<div class="sqkeep sxpair">${pages[j]}${pages[j+1]||'<div class="sxp sxblank"></div>'}</div>`;
        h+=`<section class="prpage landscape" data-grp="sd${set.id}${i}" data-foot="Sides · ${e(set.name)}">${css}${b}</section>`}
      else h+=`<section class="prpage portrait" data-grp="sd${set.id}${i}" data-foot="Sides · ${e(set.name)}">${css}${pages.map(p=>`<div class="sqkeep sxfull">${p}</div>`).join('<div class="prbreak"></div>')}</section>`}}
  return h}
const missingTxt=d=>dayScenes(d).filter(sc=>!chunks(sc).length);

// ---- the page in On-Set Paperwork
let pv=0;
function page(){const k=K();const d=k.day();const o=opts();const sc=dayScenes(d);const ed=k.canEdit();const dis=ed?'':'disabled';
  const T=k.top('Sides','',`<button class="os-b o" ${sc.length?'':'disabled'} onclick="GroveSides.print()">Print sides</button>`);
  if(!sc.length)return T+k.empty('No scenes on this day yet.');
  const miss=missingTxt(d);const all=sets(d);const sdN=sdRev();
  const seg=(v,l)=>`<button class="${o.fmt===v?'on':''}" ${dis} onclick="GroveSides.set('fmt','${v}')">${l}</button>`;
  const rows=all.map(s=>`<label class="sd-set${s.scenes.length?'':' off'}"><input type="checkbox" ${dis} ${setOn(o,s.id)&&s.scenes.length?'checked':''} ${s.scenes.length?'':'disabled'} onchange="GroveSides.on(${a(s.id)},this.checked)">
      <b>${e(s.name)}</b>${s.sub?`<span>${e(s.sub)}</span>`:''}<i>${s.scenes.length?'Sc '+s.scenes.map(e).join(', '):'No scenes'}</i>
      <span class="sd-n">×<input type="number" min="1" max="50" ${dis} value="${copies(o,s.id)}" onchange="GroveSides.n(${a(s.id)},this.value)" aria-label="Copies of ${e(s.name)}"></span></label>`).join('');
  setTimeout(fill,0);
  return `${T}<div class="sd-grid"><div class="os-card sd-opts"><h3>Sets</h3>${rows}
      <h3>Pages</h3><div class="sd-seg">${seg('half','Half page · two to a sheet')}${seg('full','Full page')}</div>
      <label class="sd-ck"><input type="checkbox" ${dis} ${o.lined?'checked':''} onchange="GroveSides.set('lined',this.checked)"> Lined: today's shots</label>
      <label class="sd-rv">Revision color<select ${dis} onchange="GroveSides.set('rev',this.value)"><option value="">${sdN?`Script Desk · ${e(sdN)}`:'None'}</option>${REVS.map(([n,c])=>`<option value="${n}" ${o.rev===n?'selected':''}>${n}</option>`).join('')}</select></label>
      ${miss.length?`<div class="sd-miss">No script text for Sc ${miss.map(e).join(', ')}.</div>`:''}</div>
    <div class="sd-pv"><div class="sd-pvh"><b id="sdCount"></b><select id="sdPick" onchange="GroveSides.fill()" aria-label="Set to preview">${all.filter(s=>s.scenes.length).map(s=>`<option value="${e(s.id)}" ${pick===s.id?'selected':''}>${e(s.name)}</option>`).join('')}</select></div><div class="prpages" id="sdPrev" style="--z:.62"></div></div></div>`}
let pick='all';
async function fill(){const el=document.getElementById('sdPrev');if(!el)return;const my=++pv;const s=document.getElementById('sdPick');if(s&&s.value)pick=s.value;
  const d=K().day();const h=build(d,pick);if(!h){el.innerHTML='';return}
  const pages=await GrovePrint.build(h,{bw:false,prep:''});if(my!==pv||!document.body.contains(el))return;
  el.innerHTML='';const SZ={landscape:[11,8.5],portrait:[8.5,11]};
  pages.forEach(p=>{const w=document.createElement('div');w.className='pgw';const [x,y]=SZ[p.classList.contains('portrait')?'portrait':'landscape'];w.style.width=`calc(${x}in * var(--z))`;w.style.height=`calc(${y}in * var(--z))`;w.appendChild(p);el.appendChild(w)});
  const c=document.getElementById('sdCount');if(c)c.textContent=`${pages.length} sheet${pages.length===1?'':'s'} per copy`}

const css=`<style>
.sxfull{--fs:12pt}.sxpair{--fs:9pt;display:flex;gap:.35in;align-items:flex-start}
.sxpair .sxp{width:4.85in}.sxfull .sxp{width:100%}
.sxp{font:400 var(--fs)/1 "Courier New",Courier,monospace;color:#111;position:relative;box-sizing:border-box}
.sxp.rv{border-top:.5em solid var(--rc)}
.sxh{display:flex;justify-content:space-between;gap:1em;font:900 calc(var(--fs)*.62)/1.2 Lato,sans-serif;letter-spacing:.06em;text-transform:uppercase;border-bottom:1px solid #111;padding:.35em 0 .3em}
.sxh span:nth-child(2){text-align:center}.sxh span:last-child{text-align:right}
.sxtop{display:flex;justify-content:space-between;align-items:center;margin:.6em 0 .8em}
.sxrv{font:900 calc(var(--fs)*.7) Lato,sans-serif;text-transform:uppercase;letter-spacing:.06em;background:var(--rc);padding:.15em .5em;border:1px solid #111}
.sxpg{font:400 var(--fs) "Courier New",Courier,monospace}
.sxc{display:grid;position:relative;margin-bottom:1em;column-gap:.2em}
.sxl{white-space:pre-wrap;padding-right:1.5em}.sxl.sp{margin-top:1em}
.sxl.k-slug{font-weight:700;text-transform:uppercase}.sxl.k-chr{padding-left:38%}.sxl.k-dlg{padding-left:17%;padding-right:20%}.sxl.k-par{padding-left:28%;padding-right:26%}
.sxn{font-weight:700}.sxn.r{text-align:right}
.sxb{border-left:1.5px solid #111;margin-left:.5em;position:relative;min-height:1em}
.sxb:not(.ot)::before,.sxb:not(.ob)::after{content:"";position:absolute;left:-.35em;width:.7em;border-top:1.5px solid #111}
.sxb:not(.ot)::before{top:0}.sxb:not(.ob)::after{bottom:0}
.sxb span{position:absolute;top:.15em;left:.15em;font:900 calc(var(--fs)*.62)/1 Lato,sans-serif;white-space:nowrap;writing-mode:vertical-rl;color:#bd5103}
.pgx.bw .sxb span{color:#111}
.sxx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.sxblank{visibility:hidden}
</style>`;
const ui=`
.sd-grid{display:grid;grid-template-columns:minmax(280px,360px) minmax(0,1fr);gap:16px;align-items:start}
@media(max-width:900px){.sd-grid{grid-template-columns:1fr}}
.sd-opts h3{margin:4px 0 8px}.sd-opts h3:not(:first-child){margin-top:16px}
.sd-set{display:grid;grid-template-columns:auto 1fr auto;column-gap:8px;align-items:center;padding:7px 0;border-bottom:1px solid #e6dccb;font:700 13px Lato,sans-serif;color:#111;cursor:pointer}
.sd-set input[type=checkbox]{accent-color:#bd5103;width:15px;height:15px;margin:0;grid-row:1/3}.sd-set b{grid-column:2}.sd-set>span:not(.sd-n){grid-column:2;font-weight:400;font-size:12px}
.sd-set i{grid-column:2;font-style:normal;font-weight:400;font-size:12px}.sd-set .sd-n{grid-column:3;grid-row:1/3;font-weight:700}
.sd-set .sd-n input{width:46px;margin-left:4px;font:700 12.5px Lato,sans-serif;border:1.5px solid #111;padding:3px 4px}
.sd-set.off{cursor:default}
.sd-seg{display:flex;flex-wrap:wrap}.sd-seg button{border:1.5px solid #111;background:#fff;color:#111;font:700 12.5px Lato,sans-serif;padding:6px 10px;cursor:pointer;margin-right:-1.5px}.sd-seg button.on{background:#111;color:#fff}
.sd-ck,.sd-rv{display:flex;align-items:center;gap:8px;font:700 12.5px Lato,sans-serif;color:#111;margin-top:12px}.sd-ck input{accent-color:#bd5103;width:15px;height:15px;margin:0}
.sd-rv select{font:700 12.5px Lato,sans-serif;border:1.5px solid #111;padding:4px 6px;background:#fff;color:#111}
.sd-miss{margin-top:12px;font:700 12.5px Lato,sans-serif;color:#b3261e}
.sd-pvh{display:flex;align-items:center;gap:10px;margin-bottom:10px;font:700 13px Lato,sans-serif}.sd-pvh select{font:700 12.5px Lato,sans-serif;border:1.5px solid #111;padding:4px 6px;background:#fff;color:#111;margin-left:auto}
.sd-pv{min-width:0;overflow:auto}`;
{const st=document.createElement('style');st.textContent=ui;document.head.appendChild(st)}

window.GroveSides={page,fill,build,sets,dayScenes,pageMap,REVS,
  set(k,v){K().mutCfg(c=>{c.sides=Object.assign({},c.sides||{});c.sides[k]=v})},
  on(id,v){K().mutCfg(c=>{c.sides=Object.assign({},c.sides||{});c.sides.on=Object.assign({},c.sides.on||{},{[id]:!!v})})},
  n(id,v){K().mutCfg(c=>{c.sides=Object.assign({},c.sides||{});c.sides.n=Object.assign({},c.sides.n||{},{[id]:Math.max(1,Math.min(50,parseInt(v,10)||1))})})},
  // print every chosen set (or open the page from elsewhere first)
  async print(d){const k=K();if(d!=null)k.setDay(+d);const h=build(k.day());if(!h){toast('Tick a set that has scenes');return}await k.out(h,k.fname('Sides',k.day()))},
  open(d){GroveOnset.open(d,'sides')}};
})();
